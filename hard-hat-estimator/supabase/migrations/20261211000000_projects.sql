-- Hard Hat Estimator: shared projects (System 1 cloud).
--
-- Tables have row-level security ON and NO policies, so nobody can read or write
-- them directly through the API. Every read and write goes through the
-- SECURITY DEFINER functions below, which check the caller's role on the project
-- with pm_can() — the same matrix as src/lib/pm/permissions.ts (a test keeps the
-- two in step). Money fields are removed for roles that can't see money.

create table if not exists public.pm_projects (
  id text primary key,
  name text not null,
  client text not null default '',
  address text not null default '',
  job jsonb,                                   -- the estimate / quote: money roles only
  created_by uuid not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.pm_members (
  project_id text not null references public.pm_projects(id) on delete cascade,
  user_id uuid not null,
  email text not null default '',
  member_id text not null,                     -- the person's "member" record in the project
  role text not null check (role in ('owner','admin','pm','super','sub','field')),
  company_id text not null default '',
  primary key (project_id, user_id)
);
create index if not exists pm_members_user on public.pm_members(user_id);

create table if not exists public.pm_invites (
  project_id text not null references public.pm_projects(id) on delete cascade,
  email text not null,
  role text not null check (role in ('owner','admin','pm','super','sub','field')),
  member_id text not null,
  company_id text not null default '',
  invited_by uuid not null,
  created_at timestamptz not null default now(),
  primary key (project_id, email)
);
create index if not exists pm_invites_email on public.pm_invites(email);

create sequence if not exists public.pm_seq;

create table if not exists public.pm_records (
  project_id text not null references public.pm_projects(id) on delete cascade,
  id text not null,
  type text not null check (type in ('member','company','drawing','document','rfi','submittal','task','dailylog','punch','meeting','photo')),
  data jsonb not null,
  version int not null check (version > 0),
  deleted boolean not null default false,
  created_by uuid not null,
  updated_by uuid not null,
  updated_at timestamptz not null default now(),
  seq bigint not null default nextval('public.pm_seq'),
  primary key (project_id, id)
);
create index if not exists pm_records_seq on public.pm_records(project_id, seq);

create table if not exists public.pm_history (
  project_id text not null references public.pm_projects(id) on delete cascade,
  id text not null,
  version int not null,
  data jsonb not null,
  deleted boolean not null,
  saved_by uuid not null,
  saved_at timestamptz not null default now()
);
create index if not exists pm_history_rec on public.pm_history(project_id, id);

create table if not exists public.pm_activity (
  project_id text not null references public.pm_projects(id) on delete cascade,
  id text not null,
  at timestamptz not null,
  by_name text not null,
  by_user uuid not null,
  action text not null,
  ref_type text not null,
  ref_id text not null,
  title text not null,
  changes jsonb not null default '[]',
  seq bigint not null default nextval('public.pm_seq'),
  primary key (project_id, id)
);
create index if not exists pm_activity_seq on public.pm_activity(project_id, seq);

alter table public.pm_projects enable row level security;
alter table public.pm_members enable row level security;
alter table public.pm_invites enable row level security;
alter table public.pm_records enable row level security;
alter table public.pm_history enable row level security;
alter table public.pm_activity enable row level security;

-- ---------- permissions ----------

create or replace function public.pm_can(p_role text, p_action text, p_type text, p_own boolean)
returns boolean language sql immutable set search_path = '' as $$
  select coalesce(case
    when p_role is null then false
    when p_action in ('manageTeam', 'viewMoney') then p_role in ('owner', 'admin', 'pm')
    when p_role in ('owner', 'admin', 'pm') then true
    when p_role = 'super' then case
      when p_type in ('member', 'company') then p_action = 'view'
      when p_type in ('drawing', 'document') then p_action in ('view', 'create') or (p_action = 'edit' and p_own)
      when p_type = 'submittal' then p_action = 'view'
      else p_action in ('view', 'create', 'edit') or (p_action = 'delete' and p_own) end
    when p_role = 'sub' then case
      when p_type in ('rfi', 'submittal', 'dailylog', 'photo', 'punch', 'task') then p_action in ('view', 'create') or (p_action = 'edit' and p_own)
      else p_action = 'view' end
    when p_role = 'field' then case
      when p_type in ('dailylog', 'photo') then p_action in ('view', 'create') or (p_action = 'edit' and p_own)
      when p_type in ('punch', 'task') then p_action = 'view' or (p_action = 'edit' and p_own)
      when p_type in ('drawing', 'rfi', 'meeting', 'member') then p_action = 'view'
      else false end
    else false end, false)
$$;

create or replace function public.pm_role(p_project text)
returns text language sql stable security definer set search_path = '' as $$
  select role from public.pm_members where project_id = p_project and user_id = auth.uid()
$$;

-- The caller's membership, or an error if they aren't on the project.
create or replace function public.pm_membership(p_project text)
returns public.pm_members language plpgsql stable security definer set search_path = '' as $$
declare m public.pm_members;
begin
  if auth.uid() is null then raise exception 'Sign in first' using errcode = '28000'; end if;
  select * into m from public.pm_members where project_id = p_project and user_id = auth.uid();
  if m is null then raise exception 'You are not on this project' using errcode = '42501'; end if;
  return m;
end $$;

-- ---------- projects and team ----------

-- Put a device project in the cloud. The caller becomes its owner.
create or replace function public.pm_share_project(p_id text, p_name text, p_client text, p_address text, p_member_id text, p_job jsonb)
returns void language plpgsql security definer set search_path = '' as $$
declare v_email text := lower(coalesce(auth.jwt() ->> 'email', ''));
begin
  if auth.uid() is null then raise exception 'Sign in first' using errcode = '28000'; end if;
  if exists (select 1 from public.pm_projects where id = p_id) then
    if public.pm_role(p_id) is null then raise exception 'That project id is already taken' using errcode = '42501'; end if;
    return;
  end if;
  insert into public.pm_projects (id, name, client, address, job, created_by) values (p_id, left(p_name, 300), left(coalesce(p_client, ''), 300), left(coalesce(p_address, ''), 500), p_job, auth.uid());
  insert into public.pm_members (project_id, user_id, email, member_id, role) values (p_id, auth.uid(), v_email, p_member_id, 'owner');
end $$;

create or replace function public.pm_my_projects()
returns table (id text, name text, client text, address text, role text, member_id text, company_id text, updated_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select p.id, p.name, p.client, p.address, m.role, m.member_id, m.company_id, p.updated_at
  from public.pm_members m join public.pm_projects p on p.id = m.project_id
  where m.user_id = auth.uid() order by p.updated_at desc
$$;

-- Join every project the caller's email was invited to. Returns how many.
create or replace function public.pm_accept_invites()
returns int language plpgsql security definer set search_path = '' as $$
declare v_email text := lower(coalesce(auth.jwt() ->> 'email', '')); n int;
begin
  if auth.uid() is null or v_email = '' then return 0; end if;
  if coalesce((auth.jwt() ->> 'email_verified')::boolean, true) is false then return 0; end if;
  insert into public.pm_members (project_id, user_id, email, member_id, role, company_id)
    select i.project_id, auth.uid(), v_email, i.member_id, i.role, i.company_id from public.pm_invites i where i.email = v_email
    on conflict (project_id, user_id) do update set role = excluded.role, member_id = excluded.member_id, company_id = excluded.company_id;
  get diagnostics n = row_count;
  delete from public.pm_invites i where i.email = v_email;
  return n;
end $$;

create or replace function public.pm_invite(p_project text, p_email text, p_role text, p_member_id text, p_company_id text)
returns void language plpgsql security definer set search_path = '' as $$
declare me public.pm_members := public.pm_membership(p_project); e text := lower(trim(p_email)); uid uuid;
begin
  if not public.pm_can(me.role, 'manageTeam', null, false) then raise exception 'Your role can''t change the team' using errcode = '42501'; end if;
  if p_role = 'owner' and me.role <> 'owner' then raise exception 'Only an owner can add an owner' using errcode = '42501'; end if;
  if e !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception 'That email doesn''t look right' using errcode = '22023'; end if;
  -- Already a member: change their role in place.
  select user_id into uid from public.pm_members where project_id = p_project and email = e;
  if uid is not null then
    if uid = auth.uid() and me.role = 'owner' and p_role <> 'owner' and (select count(*) from public.pm_members where project_id = p_project and role = 'owner') = 1 then
      raise exception 'A project needs at least one owner' using errcode = '42501';
    end if;
    update public.pm_members set role = p_role, member_id = p_member_id, company_id = coalesce(p_company_id, '') where project_id = p_project and user_id = uid;
    return;
  end if;
  insert into public.pm_invites (project_id, email, role, member_id, company_id, invited_by) values (p_project, e, p_role, p_member_id, coalesce(p_company_id, ''), auth.uid())
    on conflict (project_id, email) do update set role = excluded.role, member_id = excluded.member_id, company_id = excluded.company_id;
end $$;

create or replace function public.pm_team(p_project text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare me public.pm_members := public.pm_membership(p_project);
begin
  if not public.pm_can(me.role, 'manageTeam', null, false) then
    return jsonb_build_object('members', '[]'::jsonb, 'invites', '[]'::jsonb);
  end if;
  return jsonb_build_object(
    'members', coalesce((select jsonb_agg(jsonb_build_object('userId', user_id, 'email', email, 'memberId', member_id, 'role', role)) from public.pm_members where project_id = p_project), '[]'),
    'invites', coalesce((select jsonb_agg(jsonb_build_object('email', email, 'memberId', member_id, 'role', role)) from public.pm_invites where project_id = p_project), '[]'));
end $$;

create or replace function public.pm_remove_access(p_project text, p_email text)
returns void language plpgsql security definer set search_path = '' as $$
declare me public.pm_members := public.pm_membership(p_project); e text := lower(trim(p_email));
begin
  if not public.pm_can(me.role, 'manageTeam', null, false) then raise exception 'Your role can''t change the team' using errcode = '42501'; end if;
  if exists (select 1 from public.pm_members where project_id = p_project and email = e and role = 'owner')
     and (select count(*) from public.pm_members where project_id = p_project and role = 'owner') = 1 then
    raise exception 'A project needs at least one owner' using errcode = '42501';
  end if;
  delete from public.pm_invites where project_id = p_project and email = e;
  delete from public.pm_members where project_id = p_project and email = e;
end $$;

-- ---------- the estimate (money roles only) ----------

create or replace function public.pm_set_job(p_project text, p_job jsonb)
returns void language plpgsql security definer set search_path = '' as $$
declare me public.pm_members := public.pm_membership(p_project);
begin
  if not public.pm_can(me.role, 'viewMoney', null, false) then raise exception 'Your role can''t change the estimate' using errcode = '42501'; end if;
  update public.pm_projects set job = p_job, name = left(coalesce(p_job ->> 'name', name), 300), client = left(coalesce(p_job ->> 'client', client), 300),
    address = left(coalesce(p_job ->> 'address', address), 500), updated_at = now() where id = p_project;
end $$;

create or replace function public.pm_get_job(p_project text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare me public.pm_members := public.pm_membership(p_project);
begin
  if public.pm_can(me.role, 'viewMoney', null, false) then return (select job from public.pm_projects where id = p_project); end if;
  -- Everyone else gets the job's name and address only.
  return (select jsonb_build_object('id', id, 'name', name, 'client', client, 'address', address) from public.pm_projects where id = p_project);
end $$;

-- ---------- records ----------

create or replace function public.pm_is_own(r public.pm_records, me public.pm_members)
returns boolean language sql stable set search_path = '' as $$
  select r.created_by = me.user_id
    or (r.data ->> 'assigneeId') = me.member_id
    or (r.type <> 'member' and me.company_id <> '' and (r.data ->> 'companyId') = me.company_id)
$$;

-- Everything changed since `p_since` (a cursor from the last pull) that the caller may see.
create or replace function public.pm_pull(p_project text, p_since bigint default 0)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare me public.pm_members := public.pm_membership(p_project); money boolean := public.pm_can(me.role, 'viewMoney', null, false);
begin
  return jsonb_build_object(
    'role', me.role, 'memberId', me.member_id, 'companyId', me.company_id,
    'cursor', greatest(p_since, coalesce((select max(seq) from public.pm_records where project_id = p_project), 0), coalesce((select max(seq) from public.pm_activity where project_id = p_project), 0)),
    'records', coalesce((select jsonb_agg(jsonb_build_object('id', r.id, 'type', r.type, 'version', r.version, 'deleted', r.deleted,
        'data', case when money then r.data else r.data - 'costImpact' end) order by r.seq)
      from public.pm_records r where r.project_id = p_project and r.seq > p_since and public.pm_can(me.role, 'view', r.type, public.pm_is_own(r, me))), '[]'),
    'activity', coalesce((select jsonb_agg(jsonb_build_object('id', a.id, 'at', a.at, 'by', a.by_name, 'action', a.action, 'ref', jsonb_build_object('type', a.ref_type, 'id', a.ref_id), 'title', a.title, 'changes', a.changes) order by a.seq)
      from public.pm_activity a where a.project_id = p_project and a.seq > p_since and public.pm_can(me.role, 'view', a.ref_type, false)), '[]'));
end $$;

-- Save records. Each row is {id, type, version, deleted, data}. A row is refused
-- (and reported, the rest still saved) when it's older than the cloud copy or the
-- caller's role may not make that change.
create or replace function public.pm_push(p_project text, p_rows jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  me public.pm_members := public.pm_membership(p_project);
  money boolean := public.pm_can(me.role, 'viewMoney', null, false);
  row jsonb; old public.pm_records; t text; d jsonb; v int; del boolean; own boolean;
  accepted jsonb := '[]'; refused jsonb := '[]'; why text;
begin
  if jsonb_typeof(p_rows) <> 'array' or jsonb_array_length(p_rows) > 500 then raise exception 'Send up to 500 rows at a time' using errcode = '22023'; end if;
  for row in select * from jsonb_array_elements(p_rows) loop
    t := row ->> 'type'; d := row -> 'data'; v := (row ->> 'version')::int; del := coalesce((row ->> 'deleted')::boolean, false); why := null;
    select * into old from public.pm_records where project_id = p_project and id = row ->> 'id' for update;
    if old.id is null then
      if del then accepted := accepted || jsonb_build_object('id', row ->> 'id', 'version', v); continue; end if;
      if not public.pm_can(me.role, 'create', t, false) then why := 'forbidden';
      elsif d is null or jsonb_typeof(d) <> 'object' or v is null or v < 1 then why := 'invalid';
      elsif t = 'rfi' and (d -> 'responses') @> '[{"official": true}]' and not public.pm_can(me.role, 'answer', t, false) then why := 'forbidden';
      end if;
      if why is null then
        if not money and d ? 'costImpact' then d := d || '{"costImpact": 0}'; end if;
        insert into public.pm_records (project_id, id, type, data, version, created_by, updated_by) values (p_project, row ->> 'id', t, d, v, auth.uid(), auth.uid());
      end if;
    else
      own := public.pm_is_own(old, me);
      -- A retry of a save the cloud already has (the answer got lost on the way back).
      if v = old.version and del = old.deleted and (d - 'costImpact') = (old.data - 'costImpact') then
        accepted := accepted || jsonb_build_object('id', row ->> 'id', 'version', v); continue;
      end if;
      if v is null or v <= old.version then why := 'stale';
      elsif t <> old.type then why := 'invalid';
      elsif del and not old.deleted and not public.pm_can(me.role, 'delete', t, own) then why := 'forbidden';
      elsif not del and not public.pm_can(me.role, 'edit', t, own) then why := 'forbidden';
      elsif not del and t = 'drawing' and (d -> 'revisions') is distinct from (old.data -> 'revisions') and not public.pm_can(me.role, 'revise', t, own) then why := 'forbidden';
      elsif not del and t = 'document' and (d ->> 'status') is distinct from (old.data ->> 'status') and d ->> 'status' in ('approved', 'rejected') and not public.pm_can(me.role, 'approve', t, own) then why := 'forbidden';
      elsif not del and t = 'submittal' and (d ->> 'status') is distinct from (old.data ->> 'status') and d ->> 'status' in ('approved', 'noted', 'revise', 'rejected') and not public.pm_can(me.role, 'answer', t, own) then why := 'forbidden';
      elsif not del and t = 'rfi' and jsonb_array_length(jsonb_path_query_array(d, '$.responses[*] ? (@.official == true)')) > jsonb_array_length(jsonb_path_query_array(old.data, '$.responses[*] ? (@.official == true)'))
            and not public.pm_can(me.role, 'answer', t, own) then why := 'forbidden';
      elsif not del and t = 'member' and (d ->> 'role') is distinct from (old.data ->> 'role') and not public.pm_can(me.role, 'manageTeam', null, false) then why := 'forbidden';
      end if;
      if why is null then
        if del then d := old.data; end if;
        -- Someone who can't see money can't change it either: keep the cloud's amount.
        if not money and old.data ? 'costImpact' then d := d || jsonb_build_object('costImpact', old.data -> 'costImpact'); end if;
        insert into public.pm_history (project_id, id, version, data, deleted, saved_by) values (p_project, old.id, old.version, old.data, old.deleted, old.updated_by);
        update public.pm_records set data = d, version = v, deleted = del, updated_by = auth.uid(), updated_at = now(), seq = nextval('public.pm_seq')
          where project_id = p_project and id = old.id;
      end if;
    end if;
    if why is null then accepted := accepted || jsonb_build_object('id', row ->> 'id', 'version', v);
    else refused := refused || jsonb_build_object('id', row ->> 'id', 'reason', why, 'version', old.version); end if;
  end loop;
  update public.pm_projects set updated_at = now() where id = p_project;
  return jsonb_build_object('accepted', accepted, 'refused', refused);
end $$;

-- Add activity lines (the audit trail). The signed-in user is recorded with each.
create or replace function public.pm_log(p_project text, p_rows jsonb)
returns int language plpgsql security definer set search_path = '' as $$
declare me public.pm_members := public.pm_membership(p_project); n int;
begin
  if jsonb_typeof(p_rows) <> 'array' or jsonb_array_length(p_rows) > 1000 then raise exception 'Send up to 1000 lines at a time' using errcode = '22023'; end if;
  insert into public.pm_activity (project_id, id, at, by_name, by_user, action, ref_type, ref_id, title, changes)
    select p_project, x ->> 'id', coalesce((x ->> 'at')::timestamptz, now()), left(coalesce(x ->> 'by', ''), 200), auth.uid(), left(x ->> 'action', 40),
      left(x -> 'ref' ->> 'type', 40), left(x -> 'ref' ->> 'id', 200), left(coalesce(x ->> 'title', ''), 500), coalesce(x -> 'changes', '[]')
    from jsonb_array_elements(p_rows) x
    on conflict (project_id, id) do nothing;
  get diagnostics n = row_count;
  return n;
end $$;

-- Only signed-in users call these; nobody touches the tables directly.
revoke all on all tables in schema public from anon, authenticated;
revoke execute on all functions in schema public from public, anon;
grant execute on function public.pm_share_project(text, text, text, text, text, jsonb), public.pm_my_projects(), public.pm_accept_invites(),
  public.pm_invite(text, text, text, text, text), public.pm_team(text), public.pm_remove_access(text, text), public.pm_set_job(text, jsonb),
  public.pm_get_job(text), public.pm_pull(text, bigint), public.pm_push(text, jsonb), public.pm_log(text, jsonb), public.pm_role(text), public.pm_can(text, text, text, boolean)
  to authenticated;

-- ---------- files (Supabase Storage) ----------
-- Private bucket; a file's path starts with its project id. Members can read and
-- add files; nobody can overwrite or delete one through the API.
do $$
begin
  if exists (select 1 from pg_namespace where nspname = 'storage') then
    insert into storage.buckets (id, name, public, file_size_limit) values ('pm-files', 'pm-files', false, 104857600) on conflict (id) do nothing;
    drop policy if exists "pm files read" on storage.objects;
    drop policy if exists "pm files add" on storage.objects;
    create policy "pm files read" on storage.objects for select to authenticated
      using (bucket_id = 'pm-files' and public.pm_role(split_part(name, '/', 1)) is not null);
    create policy "pm files add" on storage.objects for insert to authenticated
      with check (bucket_id = 'pm-files' and public.pm_role(split_part(name, '/', 1)) is not null);
  end if;
end $$;
