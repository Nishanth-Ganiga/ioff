-- Run once in Supabase → SQL Editor (after migration_004_create_users.sql).
-- Lets the IOFF admin create and edit MANAGER and REFEREE logins (email + password) from the website.
-- Every function checks that the caller is an admin. Admin accounts cannot be edited from the website.

create or replace function public.admin_list_logins()
returns table (user_id uuid, user_role public.app_role, display_name text, email text, club_id uuid, club_name text, ioff_id text)
language plpgsql security definer stable set search_path = public, auth as $$
begin
  if not public.is_admin() then raise exception 'Admin only.'; end if;
  return query
    select p.id, p.role, p.display_name, u.email::text, p.club_id, c.name, coalesce(c.uid, p.uid)
    from public.profiles p
    join auth.users u on u.id = p.id
    left join public.clubs c on c.id = p.club_id
    where p.role in ('manager', 'referee')
    order by p.role, c.uid, p.uid;
end $$;

create or replace function public.admin_create_login(p_email text, p_password text, p_role public.app_role, p_name text, p_club uuid default null)
returns text language plpgsql security definer set search_path = public, auth, extensions as $$
declare v_club_uid text;
begin
  if not public.is_admin() then raise exception 'Admin only.'; end if;
  if p_role not in ('manager', 'referee') then raise exception 'Only manager and referee logins can be created here.'; end if;
  if coalesce(trim(p_name), '') = '' then raise exception 'Please enter a name.'; end if;
  if p_role = 'manager' then
    select c.uid into v_club_uid from public.clubs c where c.id = p_club;
    if v_club_uid is null then raise exception 'Please choose a club.'; end if;
  end if;
  return public.ioff_create_user(p_email, p_password, p_role, trim(p_name), v_club_uid);
end $$;

create or replace function public.admin_update_login(p_user uuid, p_email text, p_password text default null, p_name text default null)
returns text language plpgsql security definer set search_path = public, auth, extensions as $$
declare v_email text := lower(trim(p_email)); v_role public.app_role;
begin
  if not public.is_admin() then raise exception 'Admin only.'; end if;
  select pr.role into v_role from public.profiles pr where pr.id = p_user;
  if v_role is null or v_role = 'admin' then raise exception 'Only manager and referee logins can be edited here.'; end if;
  if v_email is null or v_email !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' then raise exception 'Enter a valid email address.'; end if;
  if exists (select 1 from auth.users x where lower(x.email) = v_email and x.id <> p_user) then
    raise exception 'That email is already used by another login.';
  end if;

  update auth.users set email = v_email, updated_at = now() where id = p_user;
  update auth.identities set identity_data = identity_data || jsonb_build_object('email', v_email), updated_at = now()
    where user_id = p_user and provider = 'email';

  if coalesce(p_password, '') <> '' then
    if length(p_password) < 8 then raise exception 'Password must be at least 8 characters.'; end if;
    update auth.users set encrypted_password = crypt(p_password, gen_salt('bf')), updated_at = now() where id = p_user;
  end if;
  if coalesce(trim(p_name), '') <> '' then
    update public.profiles set display_name = trim(p_name) where id = p_user;
  end if;

  delete from auth.sessions where user_id = p_user;   -- signs them out everywhere so the new details apply
  return 'Saved.';
end $$;

grant execute on function public.admin_list_logins()                                                       to authenticated;
grant execute on function public.admin_create_login(text, text, public.app_role, text, uuid)               to authenticated;
grant execute on function public.admin_update_login(uuid, text, text, text)                                to authenticated;
