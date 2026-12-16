-- Tests for supabase/portal-handover.sql: who can read, edit, sign and reopen a handover.
-- Run on a throwaway local Postgres (never on the real project), on a fresh database each time:
--   createdb m2d_test
--   psql -d m2d_test -f supabase/tests/local-supabase-stub.sql
--   for f in schema portal portal-checklists portal-checklist-templates portal-handover; do psql -q -d m2d_test -f supabase/$f.sql; done
--   psql -d m2d_test -f supabase/tests/handover.test.sql      (every line should start with PASS)
\set QUIET on
\pset format unaligned
\pset tuples_only on
insert into auth.users (id, email) values
 ('00000000-0000-0000-0000-0000000000a1','boss@test.local'), ('00000000-0000-0000-0000-0000000000d1','alicia@test.local'),
 ('00000000-0000-0000-0000-0000000000d2','other@test.local'), ('00000000-0000-0000-0000-0000000000c1','tan@test.local'),
 ('00000000-0000-0000-0000-0000000000c2','stranger@test.local');
insert into cms_users (email, name, role) values ('boss@test.local','Boss','owner');
insert into portal_users (user_id, email, name, role) values
 ('00000000-0000-0000-0000-0000000000d1','alicia@test.local','Alicia','designer'),
 ('00000000-0000-0000-0000-0000000000d2','other@test.local','Other','designer');
insert into projects (id, name, client_name, client_email, designer_id, designer_name) values
 ('11111111-1111-1111-1111-111111111111','Tampines','Mr Tan','tan@test.local','00000000-0000-0000-0000-0000000000d1','Alicia'),
 ('22222222-2222-2222-2222-222222222222','Bishan','Ms Lim','lim@test.local','00000000-0000-0000-0000-0000000000d2','Other');

create or replace function pg_temp.as_user(uid text, mail text) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claim.sub', uid, false);
  perform set_config('request.jwt.claims', json_build_object('email', mail, 'sub', uid, 'role', 'authenticated')::text, false);
  perform set_config('request.jwt.claim.role', 'authenticated', false);
end $$;
-- run a statement as the signed-in user; print PASS/FAIL against what we expect
create or replace function pg_temp.expect(label text, stmt text, want text) returns text language plpgsql as $$
declare got text;
begin
  begin
    execute 'set local role authenticated';
    execute stmt into got;
    execute 'reset role';
  exception when others then
    execute 'reset role';
    got := 'ERROR: ' || sqlerrm;
  end;
  return case when coalesce(got,'<null>') like want then 'PASS  ' else 'FAIL  ' end || label || '  =>  ' || left(coalesce(got,'<null>'), 110);
end $$;
\set P1 '''11111111-1111-1111-1111-111111111111'''
\set SIG '''data:image/png;base64,iVBORw0KGgo='''

select pg_temp.as_user('00000000-0000-0000-0000-0000000000c1','tan@test.local');
select pg_temp.expect('homeowner cannot sign before the form is marked ready', $$select (portal_sign_handover('11111111-1111-1111-1111-111111111111','homeowner','Mr Tan','data:image/png;base64,iVBORw0KGgo=')).name$$, 'ERROR:%');
select pg_temp.expect('homeowner cannot edit the handover form', $$with u as (update projects set handover = '{"ready":true}' where id = '11111111-1111-1111-1111-111111111111' returning 1) select count(*)::text from u$$, '0');
select pg_temp.expect('homeowner sees their own project', $$select count(*)::text from projects$$, '1');

select pg_temp.as_user('00000000-0000-0000-0000-0000000000d2','other@test.local');
select pg_temp.expect('another designer cannot edit this handover form', $$with u as (update projects set handover = '{"ready":true}' where id = '11111111-1111-1111-1111-111111111111' returning 1) select count(*)::text from u$$, '0');
select pg_temp.expect('another designer cannot sign for M2D', $$select (portal_sign_handover('11111111-1111-1111-1111-111111111111','m2d','Other','data:image/png;base64,iVBORw0KGgo=')).name$$, 'ERROR:%');

select pg_temp.as_user('00000000-0000-0000-0000-0000000000d1','alicia@test.local');
select pg_temp.expect('assigned designer saves the form and marks it ready', $$with u as (update projects set handover = '{"ready":true,"date":"2026-12-21","checks":{"living_main-door":true},"defects":[{"id":"a","text":"Scratch","by":"Carpentry","done":false}]}' where id = '11111111-1111-1111-1111-111111111111' returning 1) select count(*)::text from u$$, '1');
select pg_temp.expect('designer cannot record a homeowner signature as if online', $$select (portal_sign_handover('11111111-1111-1111-1111-111111111111','homeowner','Mr Tan','data:image/png;base64,iVBORw0KGgo=')).name$$, 'ERROR:%');
select pg_temp.expect('a signature that is not a PNG drawing is refused', $$select (portal_sign_handover('11111111-1111-1111-1111-111111111111','m2d','Alicia','<script>')).name$$, 'ERROR:%');
select pg_temp.expect('assigned designer signs for M2D', $$select (portal_sign_handover('11111111-1111-1111-1111-111111111111','m2d','Alicia','data:image/png;base64,iVBORw0KGgo=')).name$$, 'Alicia');
select pg_temp.expect('M2D cannot sign twice', $$select (portal_sign_handover('11111111-1111-1111-1111-111111111111','m2d','Alicia','data:image/png;base64,iVBORw0KGgo=')).name$$, 'ERROR:%');
select pg_temp.expect('designer cannot insert a sign-off row directly', $$with i as (insert into portal_handover_signoffs (project_id, party, name, signature) values ('11111111-1111-1111-1111-111111111111','homeowner','Fake','data:image/png;base64,AAAA') returning 1) select count(*)::text from i$$, 'ERROR:%');

select pg_temp.as_user('00000000-0000-0000-0000-0000000000c2','stranger@test.local');
select pg_temp.expect('a stranger with an account sees no projects', $$select count(*)::text from projects$$, '0');
select pg_temp.expect('a stranger sees no sign-offs', $$select count(*)::text from portal_handover_signoffs$$, '0');
select pg_temp.expect('a stranger cannot sign', $$select (portal_sign_handover('11111111-1111-1111-1111-111111111111','homeowner','X','data:image/png;base64,iVBORw0KGgo=')).name$$, 'ERROR:%');

select pg_temp.as_user('00000000-0000-0000-0000-0000000000c1','tan@test.local');
select pg_temp.expect('homeowner signs online once the form is ready', $$select (portal_sign_handover('11111111-1111-1111-1111-111111111111','homeowner','Mr Tan','data:image/png;base64,iVBORw0KGgo=')).method$$, 'online');
select pg_temp.expect('homeowner signature records their email', $$select signed_email from portal_handover_signoffs where party = 'homeowner'$$, 'tan@test.local');
select pg_temp.expect('the signed copy keeps the checklist and defects', $$select (snapshot -> 'defects' -> 0 ->> 'text') || '/' || (snapshot -> 'checks' ->> 'living_main-door') from portal_handover_signoffs where party = 'homeowner'$$, 'Scratch/true');
select pg_temp.expect('homeowner cannot sign twice', $$select (portal_sign_handover('11111111-1111-1111-1111-111111111111','homeowner','Mr Tan','data:image/png;base64,iVBORw0KGgo=')).name$$, 'ERROR:%');
select pg_temp.expect('homeowner cannot delete a sign-off', $$with d as (delete from portal_handover_signoffs returning 1) select count(*)::text from d$$, 'ERROR:%');
select pg_temp.expect('homeowner cannot reopen', $$select portal_reopen_handover('11111111-1111-1111-1111-111111111111')::text$$, 'ERROR:%');

select pg_temp.as_user('00000000-0000-0000-0000-0000000000d1','alicia@test.local');
select pg_temp.expect('designer sees both sign-offs on her project', $$select count(*)::text from portal_handover_signoffs$$, '2');
select pg_temp.expect('designer cannot reopen (admin only)', $$select portal_reopen_handover('11111111-1111-1111-1111-111111111111')::text$$, 'ERROR:%');
select pg_temp.expect('designer sees only her project', $$select count(*)::text from projects$$, '1');
select pg_temp.expect('checklist summary view is readable', $$select count(*)::text from portal_checklist_latest$$, '0');

select pg_temp.as_user('00000000-0000-0000-0000-0000000000d2','other@test.local');
select pg_temp.expect('another designer sees none of these sign-offs', $$select count(*)::text from portal_handover_signoffs$$, '0');
select pg_temp.expect('in-person homeowner signature by the assigned designer (other project)', $$select (portal_sign_handover('22222222-2222-2222-2222-222222222222','homeowner','Ms Lim','data:image/png;base64,iVBORw0KGgo=', true)).method$$, 'in_person');
select pg_temp.expect('the in-person signature names the staff witness', $$select witness from portal_handover_signoffs where project_id = '22222222-2222-2222-2222-222222222222'$$, 'Other%');

select pg_temp.as_user('00000000-0000-0000-0000-0000000000a1','boss@test.local');
select pg_temp.expect('admin (website owner) sees every project', $$select count(*)::text from projects$$, '2');
select pg_temp.expect('admin sees every sign-off', $$select count(*)::text from portal_handover_signoffs$$, '3');
select pg_temp.expect('admin reassigns a project to another designer', $$with u as (update projects set designer_id = '00000000-0000-0000-0000-0000000000d2', designer_name = 'Other' where id = '11111111-1111-1111-1111-111111111111' returning 1) select count(*)::text from u$$, '1');
select pg_temp.expect('admin reopens the handover', $$select coalesce(portal_reopen_handover('11111111-1111-1111-1111-111111111111')::text, 'done')$$, '%');
select pg_temp.expect('reopening clears the signatures and the ready flag', $$select (select count(*) from portal_handover_signoffs where project_id = '11111111-1111-1111-1111-111111111111')::text || '/' || coalesce((select handover ->> 'ready' from projects where id = '11111111-1111-1111-1111-111111111111'), 'unset')$$, '0/unset');
select pg_temp.as_user('00000000-0000-0000-0000-0000000000d1','alicia@test.local');
select pg_temp.expect('after reassignment the old designer no longer sees the project', $$select count(*)::text from projects$$, '0');
