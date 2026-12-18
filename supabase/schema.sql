-- =====================================================================
-- IOFF database schema  (run ONCE in Supabase → SQL Editor → New query)
-- Enforces every IOFF rule on the server so it can't be bypassed from the browser:
--   • max 10 players per club, max 10 per country across IOFF
--   • credits ledger (50,000 opening credits, never overdrawn)
--   • stadium build/upgrade rules (cost + matches required)
--   • who can see/change what (Row Level Security)
-- =====================================================================

create extension if not exists pgcrypto;

create type public.app_role as enum ('admin', 'manager', 'referee');

create sequence public.club_uid_seq start 1;
create sequence public.referee_uid_seq start 1;

-- ---------- Tables ----------
create table public.clubs (
  id uuid primary key default gen_random_uuid(),
  uid text unique not null default ('IOFF-C-' || lpad(nextval('public.club_uid_seq')::text, 3, '0')),
  name text not null check (char_length(trim(name)) between 1 and 50),
  logo_url text,
  manager_player_id uuid,
  created_at timestamptz not null default now()
);
create unique index clubs_name_unique on public.clubs (lower(name));

create table public.players (
  id uuid primary key default gen_random_uuid(),
  club_id uuid not null references public.clubs(id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 60),
  country text not null check (country ~ '^[a-z]{2}(-[a-z]{2,3})?$'),
  jersey_name text not null check (char_length(trim(jersey_name)) between 1 and 20),
  jersey_number smallint not null check (jersey_number between 0 and 99),
  photo_url text not null,
  created_at timestamptz not null default now(),
  unique (club_id, jersey_number)
);
create index players_country_idx on public.players (country);

alter table public.clubs
  add constraint clubs_manager_fk foreign key (manager_player_id)
  references public.players(id) on delete set null;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role public.app_role not null,
  display_name text not null,
  club_id uuid references public.clubs(id) on delete set null,
  uid text unique,                      -- referees: IOFF-R-001 ...
  created_at timestamptz not null default now(),
  constraint manager_needs_club check (role <> 'manager' or club_id is not null)
);
create unique index one_manager_login_per_club on public.profiles (club_id) where role = 'manager';

create table public.credit_ledger (
  id uuid primary key default gen_random_uuid(),
  club_id uuid not null references public.clubs(id) on delete cascade,
  amount integer not null,
  note text not null,
  created_at timestamptz not null default now(),
  created_by uuid default auth.uid()
);
create index credit_ledger_club_idx on public.credit_ledger (club_id);

create view public.club_balances with (security_invoker = true) as
  select club_id, coalesce(sum(amount), 0)::integer as balance from public.credit_ledger group by club_id;

create table public.stadium_rules (
  level smallint primary key,
  cost integer not null,
  req_matches integer not null
);
insert into public.stadium_rules values (1, 20000, 0), (2, 100000, 100), (3, 300000, 300), (4, 500000, 500), (5, 0, 10000);

create table public.stadiums (
  club_id uuid primary key references public.clubs(id) on delete cascade,
  level smallint not null default 0 check (level between 0 and 5),
  matches integer not null default 0 check (matches >= 0),
  name text,
  venue text,
  photo_url text,
  updated_at timestamptz not null default now()
);

-- ---------- Helper functions ----------
create function public.is_admin() returns boolean language sql stable security definer set search_path = public as
$$ select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin') $$;

create function public.is_referee() returns boolean language sql stable security definer set search_path = public as
$$ select exists (select 1 from public.profiles where id = auth.uid() and role = 'referee') $$;

create function public.my_club() returns uuid language sql stable security definer set search_path = public as
$$ select club_id from public.profiles where id = auth.uid() and role = 'manager' $$;

-- ---------- Rule enforcement (triggers) ----------
-- 10 players per club + 10 per country across ALL clubs (security definer so it sees every club's players).
create function public.enforce_player_limits() returns trigger language plpgsql security definer set search_path = public as $$
begin
  perform pg_advisory_xact_lock(hashtext('club:' || new.club_id::text));
  perform pg_advisory_xact_lock(hashtext('country:' || new.country));
  if (select count(*) from public.players where club_id = new.club_id and id <> new.id) >= 10 then
    raise exception 'A club can have at most 10 registered players.';
  end if;
  if (select count(*) from public.players where country = new.country and id <> new.id) >= 10 then
    raise exception 'This country already has 10 players registered in IOFF (maximum per country).';
  end if;
  return new;
end $$;
create trigger players_limits before insert or update of club_id, country on public.players
  for each row execute function public.enforce_player_limits();

-- the manager must be a player of the same club
create function public.enforce_manager_in_club() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.manager_player_id is not null and not exists
     (select 1 from public.players where id = new.manager_player_id and club_id = new.id) then
    raise exception 'The manager must be one of the club''s registered players.';
  end if;
  return new;
end $$;
create trigger clubs_manager_check before update of manager_player_id on public.clubs
  for each row execute function public.enforce_manager_in_club();

-- a new club gets 50,000 opening credits and an empty stadium plot
create function public.on_club_created() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.credit_ledger (club_id, amount, note, created_by) values (new.id, 50000, 'IOFF opening credits', null);
  insert into public.stadiums (club_id) values (new.id);
  return new;
end $$;
create trigger clubs_after_insert after insert on public.clubs
  for each row execute function public.on_club_created();

-- balance can never go below zero
create function public.ledger_no_overdraw() returns trigger language plpgsql security definer set search_path = public as $$
begin
  perform pg_advisory_xact_lock(hashtext('credits:' || new.club_id::text));
  if new.amount < 0 and (select coalesce(sum(amount), 0) from public.credit_ledger where club_id = new.club_id) + new.amount < 0 then
    raise exception 'Not enough credits.';
  end if;
  return new;
end $$;
create trigger ledger_check before insert on public.credit_ledger
  for each row execute function public.ledger_no_overdraw();

-- ---------- Actions (called from the website) ----------
-- Build Level 1 / upgrade the stadium. Costs and match requirements come from stadium_rules.
create function public.build_or_upgrade_stadium(p_name text default null, p_venue text default null, p_photo text default null)
returns smallint language plpgsql security definer set search_path = public as $$
declare v_club uuid := public.my_club(); s public.stadiums; v_next smallint; r public.stadium_rules;
begin
  if v_club is null then raise exception 'Only club managers can build stadiums.'; end if;
  perform pg_advisory_xact_lock(hashtext('credits:' || v_club::text));
  select * into s from public.stadiums where club_id = v_club for update;
  if s.level >= 5 then raise exception 'Maximum level reached.'; end if;
  v_next := s.level + 1;
  select * into r from public.stadium_rules where level = v_next;
  if s.level = 0 then
    if coalesce(trim(p_name), '') = '' or coalesce(trim(p_venue), '') = '' or coalesce(p_photo, '') = '' then
      raise exception 'Stadium picture, name and venue are required.';
    end if;
  elsif s.matches < r.req_matches then
    raise exception 'Needs % matches (% to go).', r.req_matches, r.req_matches - s.matches;
  end if;
  if r.cost > 0 then
    insert into public.credit_ledger (club_id, amount, note)
      values (v_club, -r.cost, case when s.level = 0 then 'Built Level 1 stadium' else 'Upgraded stadium to Level ' || v_next end);
  end if;
  update public.stadiums set level = v_next, updated_at = now(),
    name = case when s.level = 0 then trim(p_name) else name end,
    venue = case when s.level = 0 then trim(p_venue) else venue end,
    photo_url = case when s.level = 0 then p_photo else photo_url end
  where club_id = v_club;
  return v_next;
end $$;

create function public.update_stadium_details(p_name text, p_venue text, p_photo text) returns void
language plpgsql security definer set search_path = public as $$
declare v_club uuid := public.my_club();
begin
  if v_club is null then raise exception 'Only club managers can edit the stadium.'; end if;
  if coalesce(trim(p_name), '') = '' or coalesce(trim(p_venue), '') = '' or coalesce(p_photo, '') = '' then
    raise exception 'Stadium picture, name and venue are required.';
  end if;
  update public.stadiums set name = trim(p_name), venue = trim(p_venue), photo_url = p_photo, updated_at = now()
  where club_id = v_club and level > 0;
end $$;

-- Set / change a club's manager. Admin: anything. Manager: can claim when none is set, or release.
create function public.set_club_manager(p_club uuid, p_player uuid) returns void
language plpgsql security definer set search_path = public as $$
declare cur uuid;
begin
  select manager_player_id into cur from public.clubs where id = p_club;
  if public.is_admin() then
    update public.clubs set manager_player_id = p_player where id = p_club;
  elsif public.my_club() = p_club and (cur is null or p_player is null) then
    update public.clubs set manager_player_id = p_player where id = p_club;
  else
    raise exception 'Only IOFF admin can change an existing manager.';
  end if;
end $$;

-- Referees/admin record a match played at a club's stadium (call once per match).
create function public.record_match(p_club uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not (public.is_admin() or public.is_referee()) then raise exception 'Not allowed.'; end if;
  update public.stadiums set matches = matches + 1, updated_at = now() where club_id = p_club and level > 0;
end $$;

-- Admin correction of a stadium's match count.
create function public.admin_set_stadium_matches(p_club uuid, p_matches integer) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Admin only.'; end if;
  update public.stadiums set matches = greatest(0, p_matches), updated_at = now() where club_id = p_club and level > 0;
end $$;

-- Public "Clubs" page data (no login needed; exposes only what the page shows).
create view public.public_clubs as
  select c.id, c.uid, c.name, c.logo_url,
         p.name as manager_name, p.photo_url as manager_photo,
         s.level as stadium_level, s.name as stadium_name, s.venue as stadium_venue, s.photo_url as stadium_photo
  from public.clubs c
  left join public.players p on p.id = c.manager_player_id
  left join public.stadiums s on s.club_id = c.id;
grant select on public.public_clubs to anon, authenticated;

-- ---------- Row Level Security ----------
alter table public.profiles      enable row level security;
alter table public.clubs         enable row level security;
alter table public.players       enable row level security;
alter table public.credit_ledger enable row level security;
alter table public.stadiums      enable row level security;
alter table public.stadium_rules enable row level security;

create policy profiles_read on public.profiles for select using (id = auth.uid() or public.is_admin());

create policy clubs_read   on public.clubs for select using (public.is_admin() or public.is_referee() or id = public.my_club());
create policy clubs_admin  on public.clubs for all    using (public.is_admin()) with check (public.is_admin());

create policy players_read   on public.players for select using (public.is_admin() or public.is_referee() or club_id = public.my_club());
create policy players_insert on public.players for insert with check (public.is_admin() or club_id = public.my_club());
create policy players_update on public.players for update using (public.is_admin() or club_id = public.my_club())
                                                         with check (public.is_admin() or club_id = public.my_club());
create policy players_delete on public.players for delete using (public.is_admin() or club_id = public.my_club());

-- credits & stadiums: read-only for users; all changes go through the functions above
create policy ledger_read   on public.credit_ledger for select using (public.is_admin() or club_id = public.my_club());
create policy stadiums_read on public.stadiums       for select using (public.is_admin() or public.is_referee() or club_id = public.my_club());
create policy rules_read    on public.stadium_rules  for select using (true);

-- ---------- Photo storage ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('club-logos',      'club-logos',      true, 2097152, array['image/png','image/jpeg','image/webp']),
  ('player-photos',   'player-photos',   true, 2097152, array['image/png','image/jpeg','image/webp']),
  ('stadium-photos',  'stadium-photos',  true, 3145728, array['image/png','image/jpeg','image/webp'])
on conflict (id) do nothing;

create policy "public read ioff images" on storage.objects for select
  using (bucket_id in ('club-logos','player-photos','stadium-photos'));
-- club logos: admin only
create policy "admin writes logos" on storage.objects for all
  using (bucket_id = 'club-logos' and public.is_admin()) with check (bucket_id = 'club-logos' and public.is_admin());
-- player + stadium photos: stored under a folder named after the club id
create policy "club writes own photos" on storage.objects for all
  using (bucket_id in ('player-photos','stadium-photos') and (public.is_admin() or (storage.foldername(name))[1] = public.my_club()::text))
  with check (bucket_id in ('player-photos','stadium-photos') and (public.is_admin() or (storage.foldername(name))[1] = public.my_club()::text));

-- ---------- Admin helper: link a login to a role (run in SQL Editor only) ----------
create function public.ioff_make_profile(p_email text, p_role public.app_role, p_name text, p_club_uid text default null)
returns void language plpgsql security definer set search_path = public, auth as $$
declare v_user uuid; v_club uuid; v_uid text;
begin
  select id into v_user from auth.users where lower(email) = lower(p_email);
  if v_user is null then raise exception 'Create this user first in Authentication → Users: %', p_email; end if;
  if p_club_uid is not null then
    select id into v_club from public.clubs where uid = p_club_uid;
    if v_club is null then raise exception 'No club with ID %', p_club_uid; end if;
  end if;
  if p_role = 'referee' then v_uid := 'IOFF-R-' || lpad(nextval('public.referee_uid_seq')::text, 3, '0'); end if;
  insert into public.profiles (id, role, display_name, club_id, uid) values (v_user, p_role, p_name, v_club, v_uid)
  on conflict (id) do update set role = excluded.role, display_name = excluded.display_name, club_id = excluded.club_id;
end $$;
revoke all on function public.ioff_make_profile(text, public.app_role, text, text) from public, anon, authenticated;
