-- Hard Hat Estimator: local subs marketplace (the "Pros" tab).
--
-- A business signs in and makes ONE listing for itself. New listings wait for
-- an admin (sub_admins) to approve them; only approved listings are shown to
-- the public. Signed-in people can leave one review per listing, and report
-- listings. Like the projects migration: RLS on, no table policies; every read
-- and write goes through the SECURITY DEFINER functions below.

create table if not exists public.sub_admins (
  email text primary key                        -- lower-case; added by the owner in the Supabase SQL editor
);

create table if not exists public.sub_listings (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null unique,                   -- one listing per account
  account_email text not null default '',       -- private: shown to admins only
  status text not null default 'pending' check (status in ('pending','approved','rejected','hidden')),
  admin_note text not null default '',          -- why it was rejected or hidden (the business sees it)
  business text not null,
  contact text not null default '',
  trades text[] not null default '{}',
  city text not null,
  state text not null default '',
  zip text not null default '',
  radius int not null default 25,               -- miles they'll travel
  phone text not null default '',
  email text not null default '',               -- public contact email
  web text not null default '',
  license text not null default '',
  insured boolean not null default false,
  crew int not null default 0,
  years int not null default 0,
  open_to text[] not null default '{}',
  about text not null default '',
  availability text not null default 'now' check (availability in ('now','soon','booked')),
  available_from date,
  rate text not null default '',
  photos text[] not null default '{}',          -- paths in the public sub-photos bucket
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  approved_at timestamptz
);
create index if not exists sub_listings_status on public.sub_listings(status);

create table if not exists public.sub_reviews (
  listing uuid not null references public.sub_listings(id) on delete cascade,
  author uuid not null,
  name text not null,
  stars int not null check (stars between 1 and 5),
  body text not null default '',
  hidden boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (listing, author)
);

create table if not exists public.sub_reports (
  listing uuid not null references public.sub_listings(id) on delete cascade,
  reporter uuid not null,
  reason text not null,
  created_at timestamptz not null default now(),
  primary key (listing, reporter)
);

alter table public.sub_admins enable row level security;
alter table public.sub_listings enable row level security;
alter table public.sub_reviews enable row level security;
alter table public.sub_reports enable row level security;

create or replace function public.sub_is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.sub_admins where email = lower(coalesce(auth.jwt() ->> 'email', '')));
$$;

/** What anyone may see of a listing: no account email, no admin fields. */
create or replace function public.sub_public(l public.sub_listings) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'id', l.id, 'business', l.business, 'contact', l.contact, 'trades', to_jsonb(l.trades), 'city', l.city, 'state', l.state,
    'zip', l.zip, 'radius', l.radius, 'phone', l.phone, 'email', l.email, 'web', l.web, 'license', l.license, 'insured', l.insured,
    'crew', l.crew, 'years', l.years, 'openTo', to_jsonb(l.open_to), 'about', l.about, 'availability', l.availability,
    'availableFrom', l.available_from, 'rate', l.rate, 'photos', to_jsonb(l.photos), 'since', l.approved_at,
    'rating', (select round(avg(r.stars)::numeric, 2) from public.sub_reviews r where r.listing = l.id and not r.hidden),
    'reviews', (select count(*) from public.sub_reviews r where r.listing = l.id and not r.hidden));
$$;

/** Every approved listing (the browse page filters and sorts on the device). */
create or replace function public.sub_browse() returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(public.sub_public(l) order by l.approved_at), '[]'::jsonb)
  from public.sub_listings l where l.status = 'approved';
$$;

/** One listing with its reviews. Unapproved ones only for their owner or an admin. */
create or replace function public.sub_get(p_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare l public.sub_listings; v_admin boolean := public.sub_is_admin();
begin
  select * into l from public.sub_listings where id = p_id;
  if not found or (l.status <> 'approved' and l.owner is distinct from auth.uid() and not v_admin) then return null; end if;
  return public.sub_public(l) || jsonb_build_object(
    'status', case when l.owner = auth.uid() or v_admin then l.status end,
    'mine', l.owner = auth.uid(),
    'reviewList', coalesce((select jsonb_agg(jsonb_build_object('name', r.name, 'stars', r.stars, 'body', r.body, 'at', r.created_at,
        'mine', r.author = auth.uid(), 'author', case when v_admin then r.author end, 'hidden', r.hidden) order by r.created_at desc)
      from public.sub_reviews r where r.listing = l.id and (not r.hidden or v_admin or r.author = auth.uid())), '[]'::jsonb));
end $$;

/** The caller's own listing, whatever its status. */
create or replace function public.sub_mine() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare l public.sub_listings;
begin
  if auth.uid() is null then raise exception 'Sign in first.'; end if;
  select * into l from public.sub_listings where owner = auth.uid();
  if not found then return null; end if;
  return public.sub_public(l) || jsonb_build_object('status', l.status, 'adminNote', l.admin_note);
end $$;

create or replace function public.sub_text(p jsonb, k text, max int) returns text
language sql immutable set search_path = '' as $$
  select left(regexp_replace(btrim(coalesce(p ->> k, '')), '\s+', ' ', 'g'), max);
$$;
drop function if exists public.sub_list(jsonb, text, int);
create or replace function public.sub_list(p jsonb, k text, max_items int, max_len int default 40) returns text[]
language sql immutable set search_path = '' as $$
  select coalesce(array(select left(btrim(x), max_len) from jsonb_array_elements_text(case when jsonb_typeof(p -> k) = 'array' then p -> k else '[]'::jsonb end) x
    where btrim(x) <> '' limit max_items), '{}');
$$;

/**
 * Create or update the caller's listing. A new listing, or a rejected one that
 * is edited, goes (back) to the review queue. An approved one stays live; a
 * hidden one stays hidden until an admin shows it again.
 */
create or replace function public.sub_save(p jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := auth.uid();
  v_business text := public.sub_text(p, 'business', 80);
  v_city text := public.sub_text(p, 'city', 60);
  v_trades text[] := public.sub_list(p, 'trades', 8);
  v_photos text[] := public.sub_list(p, 'photos', 8, 200);
  v_avail text := coalesce(nullif(p ->> 'availability', ''), 'now');
  v_from date;
  l public.sub_listings;
begin
  if v_uid is null then raise exception 'Sign in first.'; end if;
  if v_business = '' then raise exception 'Add your business name.'; end if;
  if v_city = '' then raise exception 'Add your city.'; end if;
  if cardinality(v_trades) = 0 then raise exception 'Pick at least one trade.'; end if;
  if v_avail not in ('now','soon','booked') then raise exception 'Unknown availability.'; end if;
  if exists (select 1 from unnest(v_photos) ph where ph !~ ('^' || v_uid::text || '/[A-Za-z0-9._-]+$')) then raise exception 'Bad photo.'; end if;
  begin v_from := nullif(p ->> 'availableFrom', '')::date; exception when others then v_from := null; end;
  if public.sub_text(p, 'phone', 30) = '' and public.sub_text(p, 'email', 100) = '' then raise exception 'Add a phone number or email so people can reach you.'; end if;

  insert into public.sub_listings as s (owner, account_email, business, contact, trades, city, state, zip, radius, phone, email, web, license,
    insured, crew, years, open_to, about, availability, available_from, rate, photos)
  values (v_uid, lower(coalesce(auth.jwt() ->> 'email', '')), v_business, public.sub_text(p, 'contact', 60), v_trades, v_city,
    upper(public.sub_text(p, 'state', 2)), left(regexp_replace(coalesce(p ->> 'zip', ''), '[^0-9]', '', 'g'), 5),
    least(greatest(coalesce((p ->> 'radius')::int, 25), 1), 500), public.sub_text(p, 'phone', 30), public.sub_text(p, 'email', 100),
    public.sub_text(p, 'web', 200), public.sub_text(p, 'license', 40), coalesce((p ->> 'insured')::boolean, false),
    least(greatest(coalesce((p ->> 'crew')::int, 0), 0), 9999), least(greatest(coalesce((p ->> 'years')::int, 0), 0), 100),
    public.sub_list(p, 'openTo', 6), left(btrim(coalesce(p ->> 'about', '')), 600), v_avail, v_from, public.sub_text(p, 'rate', 40), v_photos)
  on conflict (owner) do update set
    business = excluded.business, contact = excluded.contact, trades = excluded.trades, city = excluded.city, state = excluded.state,
    zip = excluded.zip, radius = excluded.radius, phone = excluded.phone, email = excluded.email, web = excluded.web,
    license = excluded.license, insured = excluded.insured, crew = excluded.crew, years = excluded.years, open_to = excluded.open_to,
    about = excluded.about, availability = excluded.availability, available_from = excluded.available_from, rate = excluded.rate,
    photos = excluded.photos, account_email = excluded.account_email, updated_at = now(),
    status = case when s.status = 'rejected' then 'pending' else s.status end
  returning * into l;
  return public.sub_public(l) || jsonb_build_object('status', l.status, 'adminNote', l.admin_note);
end $$;

create or replace function public.sub_delete() returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'Sign in first.'; end if;
  delete from public.sub_listings where owner = auth.uid();
end $$;

/** One review per person per listing (editing replaces it). Not on your own listing. */
create or replace function public.sub_review(p_listing uuid, p_stars int, p_body text, p_name text) returns void
language plpgsql security definer set search_path = '' as $$
declare l public.sub_listings; v_name text := left(regexp_replace(btrim(coalesce(p_name, '')), '\s+', ' ', 'g'), 40);
begin
  if auth.uid() is null then raise exception 'Sign in to leave a review.'; end if;
  select * into l from public.sub_listings where id = p_listing and status = 'approved';
  if not found then raise exception 'That listing isn''t available.'; end if;
  if l.owner = auth.uid() then raise exception 'You can''t review your own business.'; end if;
  if p_stars is null or p_stars not between 1 and 5 then raise exception 'Pick 1 to 5 stars.'; end if;
  if v_name = '' then raise exception 'Add your name.'; end if;
  insert into public.sub_reviews (listing, author, name, stars, body) values (p_listing, auth.uid(), v_name, p_stars, left(btrim(coalesce(p_body, '')), 1000))
  on conflict (listing, author) do update set name = excluded.name, stars = excluded.stars, body = excluded.body, updated_at = now();
end $$;

create or replace function public.sub_delete_review(p_listing uuid) returns void
language sql security definer set search_path = '' as $$
  delete from public.sub_reviews where listing = p_listing and author = auth.uid();
$$;

create or replace function public.sub_report(p_listing uuid, p_reason text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'Sign in to report a listing.'; end if;
  if btrim(coalesce(p_reason, '')) = '' then raise exception 'Say what''s wrong.'; end if;
  insert into public.sub_reports (listing, reporter, reason) values (p_listing, auth.uid(), left(btrim(p_reason), 500))
  on conflict (listing, reporter) do update set reason = excluded.reason, created_at = now();
exception when foreign_key_violation then raise exception 'That listing isn''t available.';
end $$;

/** Admin: every listing with its private email and reports, newest first. */
create or replace function public.sub_admin_list() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.sub_is_admin() then raise exception 'Admins only.'; end if;
  return coalesce((select jsonb_agg(public.sub_public(l) || jsonb_build_object('status', l.status, 'adminNote', l.admin_note,
      'accountEmail', l.account_email, 'updatedAt', l.updated_at, 'createdAt', l.created_at,
      'reports', coalesce((select jsonb_agg(jsonb_build_object('reason', r.reason, 'at', r.created_at) order by r.created_at desc)
        from public.sub_reports r where r.listing = l.id), '[]'::jsonb))
    order by (l.status = 'pending') desc, l.updated_at desc) from public.sub_listings l), '[]'::jsonb);
end $$;

create or replace function public.sub_admin_set(p_id uuid, p_status text, p_note text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.sub_is_admin() then raise exception 'Admins only.'; end if;
  if p_status not in ('pending','approved','rejected','hidden') then raise exception 'Unknown status.'; end if;
  update public.sub_listings set status = p_status, admin_note = left(coalesce(p_note, ''), 300),
    approved_at = case when p_status = 'approved' then coalesce(approved_at, now()) else approved_at end
  where id = p_id;
  if p_status = 'approved' then delete from public.sub_reports where listing = p_id; end if;
end $$;

create or replace function public.sub_admin_review(p_listing uuid, p_author uuid, p_hidden boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.sub_is_admin() then raise exception 'Admins only.'; end if;
  update public.sub_reviews set hidden = p_hidden where listing = p_listing and author = p_author;
end $$;

revoke all on public.sub_admins, public.sub_listings, public.sub_reviews, public.sub_reports from anon, authenticated;
revoke execute on function public.sub_is_admin(), public.sub_public(public.sub_listings), public.sub_browse(), public.sub_get(uuid),
  public.sub_mine(), public.sub_text(jsonb, text, int), public.sub_list(jsonb, text, int, int), public.sub_save(jsonb), public.sub_delete(),
  public.sub_review(uuid, int, text, text), public.sub_delete_review(uuid), public.sub_report(uuid, text), public.sub_admin_list(),
  public.sub_admin_set(uuid, text, text), public.sub_admin_review(uuid, uuid, boolean) from public, anon, authenticated;
grant execute on function public.sub_browse(), public.sub_get(uuid) to anon, authenticated;
grant execute on function public.sub_is_admin(), public.sub_mine(), public.sub_save(jsonb), public.sub_delete(), public.sub_review(uuid, int, text, text),
  public.sub_delete_review(uuid), public.sub_report(uuid, text), public.sub_admin_list(), public.sub_admin_set(uuid, text, text),
  public.sub_admin_review(uuid, uuid, boolean) to authenticated;

-- ---------- photos (Supabase Storage) ----------
-- Public bucket (listing photos are meant to be seen). A file's path starts with
-- the uploader's user id; people can only add or delete files in their own folder.
do $$
begin
  if exists (select 1 from pg_namespace where nspname = 'storage') then
    insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
      values ('sub-photos', 'sub-photos', true, 5242880, array['image/jpeg','image/png','image/webp'])
      on conflict (id) do update set public = true, file_size_limit = 5242880, allowed_mime_types = array['image/jpeg','image/png','image/webp'];
    drop policy if exists "sub photos add" on storage.objects;
    drop policy if exists "sub photos remove" on storage.objects;
    drop policy if exists "sub photos own" on storage.objects;
    -- Deleting through the API needs the row to be visible to its uploader.
    create policy "sub photos own" on storage.objects for select to authenticated
      using (bucket_id = 'sub-photos' and split_part(name, '/', 1) = auth.uid()::text);
    create policy "sub photos add" on storage.objects for insert to authenticated
      with check (bucket_id = 'sub-photos' and split_part(name, '/', 1) = auth.uid()::text);
    create policy "sub photos remove" on storage.objects for delete to authenticated
      using (bucket_id = 'sub-photos' and split_part(name, '/', 1) = auth.uid()::text);
  end if;
end $$;
