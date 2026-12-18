-- Run once in Supabase → SQL Editor.
-- Gives logged-in users (role "authenticated") access to IOFF tables/functions.
-- Row Level Security policies (schema.sql) still decide WHICH rows each person can see or change.

grant usage on schema public to anon, authenticated;

-- tables
grant select                         on public.profiles       to authenticated;
grant select, insert, update, delete on public.clubs          to authenticated;
grant select, insert, update, delete on public.players        to authenticated;
grant select                         on public.credit_ledger  to authenticated;   -- changes only via functions
grant select                         on public.stadiums       to authenticated;   -- changes only via functions
grant select                         on public.stadium_rules  to anon, authenticated;

-- views
grant select on public.club_balances to authenticated;
grant select on public.public_clubs  to anon, authenticated;

-- club IDs (IOFF-C-001 ...) come from this sequence when an admin creates a club
grant usage on sequence public.club_uid_seq to authenticated;

-- helper functions used inside the security policies
grant execute on function public.is_admin()   to anon, authenticated;
grant execute on function public.is_referee() to anon, authenticated;
grant execute on function public.my_club()    to anon, authenticated;

-- actions called by the website
grant execute on function public.build_or_upgrade_stadium(text, text, text) to authenticated;
grant execute on function public.update_stadium_details(text, text, text)   to authenticated;
grant execute on function public.set_club_manager(uuid, uuid)               to authenticated;
grant execute on function public.record_match(uuid)                         to authenticated;
grant execute on function public.admin_set_stadium_matches(uuid, integer)   to authenticated;
grant execute on function public.country_counts()                           to authenticated;
