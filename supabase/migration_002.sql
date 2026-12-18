-- Run once in Supabase → SQL Editor (after schema.sql).
-- Lets every manager see how full each country is (10 max), without exposing other clubs' players.
create or replace function public.country_counts()
returns table (country text, total integer)
language sql stable security definer set search_path = public as
$$ select country, count(*)::integer from public.players group by country $$;

grant execute on function public.country_counts() to authenticated;
