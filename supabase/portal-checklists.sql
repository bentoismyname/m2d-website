-- Apply after portal.sql. Each accepted change writes an immutable revision.
create table if not exists public.portal_checklist_revisions (
  project_id uuid not null references public.projects(id) on delete cascade,
  checklist text not null,
  revision integer not null check (revision > 0),
  status text not null check (status in ('draft', 'submitted', 'changes_requested', 'verified')),
  answers jsonb not null check (jsonb_typeof(answers) = 'object'),
  review_note text not null default '',
  created_at timestamptz not null default now(),
  created_by uuid,
  primary key (project_id, checklist, revision)
);

alter table public.portal_checklist_revisions enable row level security;
revoke all on public.portal_checklist_revisions from anon, authenticated;
grant select on public.portal_checklist_revisions to authenticated;
drop policy if exists "read project checklist revisions" on public.portal_checklist_revisions;
create policy "read project checklist revisions" on public.portal_checklist_revisions
  for select to authenticated using (
    exists (select 1 from public.projects p where p.id = project_id and public.portal_can_view(p))
  );

create or replace function public.portal_write_checklist(
  project uuid, checklist_code text, expected integer, operation text,
  next_answers jsonb default null, note text default ''
) returns public.portal_checklist_revisions
language plpgsql security definer set search_path = '' as $$
declare
  p public.projects;
  previous public.portal_checklist_revisions;
  result public.portal_checklist_revisions;
  next_status text;
begin
  select * into p from public.projects where id = project for update;
  if auth.uid() is null or p.id is null or public.portal_can_view(p) is not true then
    raise exception 'Project access required' using errcode = '42501';
  end if;
  if checklist_code is distinct from 'CL-02' then raise exception 'Unknown checklist'; end if;

  select * into previous from public.portal_checklist_revisions
    where project_id = project and checklist = checklist_code order by revision desc limit 1;
  if expected is distinct from coalesce(previous.revision, 0) then
    raise exception 'The checklist changed in another session. Reload it before saving.';
  end if;

  case operation
    when 'assign' then
      if previous.revision is not null or public.portal_can_edit(p) is not true then
        raise exception 'Only assigned staff can assign a new checklist' using errcode = '42501';
      end if;
      next_status := 'draft';
    when 'save', 'submit' then
      if previous.status is null or previous.status not in ('draft', 'changes_requested') then
        raise exception 'This checklist is not open for editing';
      end if;
      if operation = 'submit' then
        if jsonb_typeof(next_answers->'rooms') is distinct from 'array' then
          raise exception 'Add a room before submitting';
        end if;
        if jsonb_array_length(next_answers->'rooms') = 0 then
          raise exception 'Add a room before submitting';
        end if;
        next_status := 'submitted';
      else
        next_status := previous.status;
      end if;
    when 'request_changes', 'verify' then
      if previous.status is distinct from 'submitted' or public.portal_can_edit(p) is not true then
        raise exception 'Only assigned staff can review a submitted checklist' using errcode = '42501';
      end if;
      if operation = 'request_changes' and coalesce(btrim(note), '') = '' then
        raise exception 'Enter a review note explaining the requested changes';
      end if;
      next_answers := previous.answers;
      next_status := case when operation = 'verify' then 'verified' else 'changes_requested' end;
    else
      raise exception 'Unknown checklist operation';
  end case;

  if jsonb_typeof(next_answers) is distinct from 'object'
    or jsonb_typeof(next_answers->'rooms') is distinct from 'array'
    or octet_length(next_answers::text) > 524288
    or length(coalesce(note, '')) > 4000 then
    raise exception 'Invalid checklist content';
  end if;

  if jsonb_array_length(next_answers->'rooms') > 100
    or exists (
      select 1 from jsonb_array_elements(next_answers->'rooms') as room
      where jsonb_typeof(room) is distinct from 'object'
        or coalesce(room->>'id', '') !~ '^[0-9a-f-]{36}$'
        or coalesce(room->>'type', '') not in ('kitchen', 'living', 'dining', 'master', 'bedroom', 'other')
        or length(coalesce(room->>'name', '')) not between 1 and 100
        or jsonb_typeof(room->'items') is distinct from 'object'
    ) then
    raise exception 'Invalid checklist rooms';
  end if;

  insert into public.portal_checklist_revisions
    (project_id, checklist, revision, status, answers, review_note, created_by)
  values
    (project, checklist_code, coalesce(previous.revision, 0) + 1, next_status,
     next_answers, case when operation in ('request_changes', 'verify')
       then coalesce(note, '') else coalesce(previous.review_note, '') end, auth.uid())
  returning * into result;
  return result;
end;
$$;
revoke all on function public.portal_write_checklist(uuid, text, integer, text, jsonb, text) from public;
grant execute on function public.portal_write_checklist(uuid, text, integer, text, jsonb, text) to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('checklist-files', 'checklist-files', false, 10485760,
  array['application/pdf', 'image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

drop policy if exists "view checklist attachments" on storage.objects;
create policy "view checklist attachments" on storage.objects for select to authenticated
  using (bucket_id = 'checklist-files' and exists (
    select 1 from public.projects p
    where p.id::text = (storage.foldername(storage.objects.name))[1] and public.portal_can_view(p)
  ));

drop policy if exists "attach to editable checklist" on storage.objects;
create policy "attach to editable checklist" on storage.objects for insert to authenticated
  with check (bucket_id = 'checklist-files' and exists (
    select 1 from public.portal_checklist_revisions r
    where r.project_id::text = (storage.foldername(storage.objects.name))[1]
      and r.checklist = 'CL-02'
      and r.status in ('draft', 'changes_requested')
      and r.revision = (
        select max(latest.revision) from public.portal_checklist_revisions latest
        where latest.project_id = r.project_id and latest.checklist = r.checklist
      )
  ));

-- Additional homeowners use individual accounts. The primary project email
-- remains supported for existing projects.
create table if not exists public.portal_homeowners (
  project_id uuid not null references public.projects(id) on delete cascade,
  email text not null check (email <> '' and email = lower(btrim(email))),
  created_at timestamptz not null default now(),
  primary key (project_id, email)
);
alter table public.portal_homeowners enable row level security;
revoke all on public.portal_homeowners from anon, authenticated;
grant select, insert, delete on public.portal_homeowners to authenticated;
grant select, insert on public.portal_homeowners to service_role;
drop policy if exists "administrators manage homeowners" on public.portal_homeowners;
create policy "administrators manage homeowners" on public.portal_homeowners
  for all to authenticated using (public.portal_is_admin()) with check (public.portal_is_admin());

create or replace function public.portal_can_view(p public.projects) returns boolean
language sql stable security definer set search_path = '' as $$
  select auth.uid() is not null and (
    public.portal_can_edit(p)
    or lower(p.client_email) = lower(auth.email())
    or exists (
      select 1 from public.portal_homeowners h
      where h.project_id = p.id and h.email = lower(auth.email())
    )
  );
$$;
