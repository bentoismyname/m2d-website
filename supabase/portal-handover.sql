-- M2D renovation portal: handover form with sign-off, and the figures behind the "All projects" tracker.
-- Apply after portal.sql, portal-checklists.sql and portal-checklist-templates.sql
-- (Supabase > SQL Editor > New query > paste > Run). Safe to run again.

-- 1. The handover form lives on the project ---------------------------------------------------
-- handover = { "date": "2026-12-21", "ready": true, "checks": { "living_main-door": true },
--              "defects": [ { "id": "...", "text": "...", "by": "...", "done": false } ] }
alter table public.projects add column if not exists handover jsonb not null default '{}'::jsonb;
alter table public.projects drop constraint if exists projects_handover_is_object;
alter table public.projects add constraint projects_handover_is_object
  check (jsonb_typeof(handover) = 'object' and octet_length(handover::text) <= 262144);

-- 2. Sign-offs are kept apart from the form, so nobody can edit one after the fact ---------------
create table if not exists public.portal_handover_signoffs (
  project_id   uuid not null references public.projects(id) on delete cascade,
  party        text not null check (party in ('homeowner', 'm2d')),
  name         text not null check (length(btrim(name)) between 1 and 120),
  signature    text not null check (signature like 'data:image/png;base64,%' and length(signature) <= 400000),
  method       text not null default 'online' check (method in ('online', 'in_person')),
  witness      text not null default '',      -- the staff member present when a homeowner signs on a staff device
  signed_email text not null default '',
  signed_by    uuid,
  signed_at    timestamptz not null default now(),
  snapshot     jsonb not null default '{}'::jsonb,   -- the checklist and defects exactly as they stood when signed
  primary key (project_id, party)
);
alter table public.portal_handover_signoffs enable row level security;
revoke all on public.portal_handover_signoffs from anon, authenticated;
grant select on public.portal_handover_signoffs to authenticated;
drop policy if exists "read project handover sign-offs" on public.portal_handover_signoffs;
create policy "read project handover sign-offs" on public.portal_handover_signoffs
  for select to authenticated using (
    exists (select 1 from public.projects p where p.id = project_id and public.portal_can_view(p))
  );

-- Signing goes through this function only.
--   party 'm2d'        assigned staff sign as the M2D representative
--   party 'homeowner'  the homeowner signs from their own login once staff have marked the form ready,
--                      or signs on a staff device at the walkthrough (in_person = true; the staff member is recorded as witness)
create or replace function public.portal_sign_handover(
  project uuid, signing_party text, signer_name text, signature_png text, in_person boolean default false
) returns public.portal_handover_signoffs
language plpgsql security definer set search_path = '' as $$
declare
  p public.projects;
  staff boolean;
  staff_name text;
  result public.portal_handover_signoffs;
begin
  select * into p from public.projects where id = project for update;
  if auth.uid() is null or p.id is null or public.portal_can_view(p) is not true then
    raise exception 'Project access required' using errcode = '42501';
  end if;
  if signing_party not in ('homeowner', 'm2d') then raise exception 'Unknown signing party'; end if;
  if length(btrim(coalesce(signer_name, ''))) not between 1 and 120 then raise exception 'Enter the name of the person signing'; end if;
  if coalesce(signature_png, '') not like 'data:image/png;base64,%' or length(signature_png) > 400000 then
    raise exception 'Draw a signature before signing';
  end if;
  if exists (select 1 from public.portal_handover_signoffs s where s.project_id = project and s.party = signing_party) then
    raise exception 'This handover has already been signed';
  end if;

  staff := public.portal_can_edit(p) is true;
  select coalesce(nullif(u.name, ''), u.email) into staff_name from public.portal_users u where u.user_id = auth.uid();

  if signing_party = 'm2d' and not staff then
    raise exception 'Only assigned M2D staff can sign for M2D' using errcode = '42501';
  end if;
  if signing_party = 'homeowner' and staff and coalesce(in_person, false) is not true then
    raise exception 'Staff can record a homeowner signature only when the homeowner signs in person';
  end if;
  if signing_party = 'homeowner' and not staff and coalesce((p.handover->>'ready')::boolean, false) is not true then
    raise exception 'Your designer has not opened the handover for sign-off yet';
  end if;

  insert into public.portal_handover_signoffs
    (project_id, party, name, signature, method, witness, signed_email, signed_by, snapshot)
  values (
    project, signing_party, btrim(signer_name), signature_png,
    case when signing_party = 'homeowner' and staff then 'in_person' else 'online' end,
    case when signing_party = 'homeowner' and staff then coalesce(staff_name, auth.email(), '') else '' end,
    coalesce(auth.email(), ''), auth.uid(),
    jsonb_build_object('date', p.handover->'date', 'checks', coalesce(p.handover->'checks', '{}'::jsonb),
                       'defects', coalesce(p.handover->'defects', '[]'::jsonb))
  ) returning * into result;

  update public.projects set updated_at = now() where id = project;   -- wakes the other party's open page
  return result;
end;
$$;
revoke all on function public.portal_sign_handover(uuid, text, text, text, boolean) from public;
grant execute on function public.portal_sign_handover(uuid, text, text, text, boolean) to authenticated;

-- The admin can clear the sign-offs (for example, signed against the wrong project).
create or replace function public.portal_reopen_handover(project uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if public.portal_is_admin() is not true then
    raise exception 'Only the admin can reopen a signed handover' using errcode = '42501';
  end if;
  delete from public.portal_handover_signoffs where project_id = project;
  -- back to a working draft: staff tick "ready" again before the homeowner can sign a second time
  update public.projects set handover = handover - 'ready', updated_at = now() where id = project;
end;
$$;
revoke all on function public.portal_reopen_handover(uuid) from public;
grant execute on function public.portal_reopen_handover(uuid) to authenticated;

-- 3. "All projects" tracker: the latest state of every homeowner checklist, one row each -----------
-- security_invoker keeps the usual rule: you only see checklists of projects you can open.
create or replace view public.portal_checklist_latest with (security_invoker = true) as
  select distinct on (project_id, checklist) project_id, checklist, revision, status, created_at
  from public.portal_checklist_revisions
  order by project_id, checklist, revision desc;
revoke all on public.portal_checklist_latest from anon;
grant select on public.portal_checklist_latest to authenticated;

-- 4. Designers may read the homeowner emails on their own projects (the admin already can) --------
drop policy if exists "staff read homeowners on their projects" on public.portal_homeowners;
create policy "staff read homeowners on their projects" on public.portal_homeowners
  for select to authenticated using (
    exists (select 1 from public.projects p where p.id = project_id and public.portal_can_edit(p))
  );
