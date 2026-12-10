-- Automatically create a profile for every new auth user.
-- The role is taken from user metadata but strictly validated, so a user can
-- never grant themselves anything other than client/professional.

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_role text;
  v_name text;
begin
  v_role := case
    when new.raw_user_meta_data ->> 'role' = 'professional' then 'professional'
    else 'client'
  end;

  v_name := nullif(trim(new.raw_user_meta_data ->> 'full_name'), '');
  if v_name is null or char_length(v_name) < 2 then
    v_name := split_part(coalesce(new.email, 'usuario'), '@', 1);
  end if;

  insert into public.profiles (id, full_name, email, role)
  values (new.id, left(v_name, 120), lower(coalesce(new.email, '')), v_role)
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Defense in depth: role can only be changed by the platform (service_role / owner),
-- never by the user through a regular update.
create or replace function public.guard_profile_role()
returns trigger
language plpgsql
as $$
begin
  if new.role is distinct from old.role and auth.uid() is not null then
    raise exception 'role cannot be changed by the user' using errcode = '42501';
  end if;
  if new.email is distinct from old.email and auth.uid() is not null then
    raise exception 'email cannot be changed by the user' using errcode = '42501';
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_guard_role on public.profiles;
create trigger profiles_guard_role
  before update on public.profiles
  for each row execute function public.guard_profile_role();
