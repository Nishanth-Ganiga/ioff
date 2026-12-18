-- Run once in Supabase → SQL Editor.
-- Creates a login AND links it to a role in a single step (admin / manager / referee).
-- Only usable from the SQL Editor — never callable from the website.

create or replace function public.ioff_create_user(
  p_email text, p_password text, p_role public.app_role, p_name text, p_club_uid text default null)
returns text language plpgsql security definer set search_path = public, auth, extensions as $$
declare v_id uuid := gen_random_uuid(); v_email text := lower(trim(p_email));
begin
  if length(p_password) < 8 then raise exception 'Password must be at least 8 characters.'; end if;
  if exists (select 1 from auth.users where lower(email) = v_email) then
    raise exception 'A login with % already exists. Use ioff_make_profile() to change its role.', v_email;
  end if;
  if p_role = 'manager' and p_club_uid is null then raise exception 'A manager needs a club ID, e.g. IOFF-C-001.'; end if;

  insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
    confirmation_token, recovery_token, email_change_token_new, email_change, email_change_token_current,
    phone_change, phone_change_token, reauthentication_token)
  values ('00000000-0000-0000-0000-000000000000', v_id, 'authenticated', 'authenticated', v_email,
    crypt(p_password, gen_salt('bf')), now(),
    '{"provider":"email","providers":["email"]}', '{}', now(), now(),
    '', '', '', '', '', '', '', '');

  insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
  values (gen_random_uuid(), v_id, v_id::text,
    jsonb_build_object('sub', v_id::text, 'email', v_email, 'email_verified', true), 'email', now(), now(), now());

  perform public.ioff_make_profile(v_email, p_role, p_name, p_club_uid);
  return 'Created ' || p_role || ' login for ' || v_email;
end $$;

revoke all on function public.ioff_create_user(text, text, public.app_role, text, text) from public, anon, authenticated;

-- ---------------- Examples (edit, then run one line at a time) ----------------
-- Club manager (club ID from:  select uid, name from public.clubs;)
-- select public.ioff_create_user('manager@realmadrid.com', 'TempPass#2026', 'manager', 'Manager Name', 'IOFF-C-001');
-- Referee
-- select public.ioff_create_user('referee1@example.com', 'TempPass#2026', 'referee', 'Referee Name');
