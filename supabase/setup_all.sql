-- ¿CuántoMeCuesta? — setup completo (idempotente)
-- Pega todo este archivo en el SQL Editor de Supabase y ejecuta.


-- ==========================================================
-- 20261210120000_init_schema.sql
-- ==========================================================
-- Â¿CuÃ¡ntoMeCuesta? â€” initial schema
-- tables: profiles, service_requests, quotes

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- profiles
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null check (char_length(trim(full_name)) between 2 and 120),
  email text not null,
  role text not null default 'client' check (role in ('client', 'professional')),
  avatar_url text,
  bio text check (char_length(bio) <= 600),
  location text check (char_length(location) <= 120),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists profiles_role_idx on public.profiles (role);

-- ---------------------------------------------------------------------------
-- service_requests
-- ---------------------------------------------------------------------------
create table if not exists public.service_requests (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.profiles (id) on delete cascade,
  title text not null check (char_length(trim(title)) between 6 and 140),
  description text not null check (char_length(trim(description)) between 10 and 4000),
  category text not null default 'other'
    check (category in ('web', 'design', 'marketing', 'home', 'tech', 'writing', 'events', 'other')),
  budget_min numeric(12, 2) check (budget_min is null or budget_min >= 0),
  budget_max numeric(12, 2) check (budget_max is null or budget_max >= 0),
  status text not null default 'open'
    check (status in ('open', 'in_progress', 'completed', 'cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint service_requests_budget_range check (
    budget_min is null or budget_max is null or budget_max >= budget_min
  )
);

create index if not exists service_requests_status_created_idx
  on public.service_requests (status, created_at desc);
create index if not exists service_requests_client_idx
  on public.service_requests (client_id, created_at desc);
create index if not exists service_requests_category_idx
  on public.service_requests (category);

-- ---------------------------------------------------------------------------
-- quotes
-- ---------------------------------------------------------------------------
create table if not exists public.quotes (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.service_requests (id) on delete cascade,
  professional_id uuid not null references public.profiles (id) on delete cascade,
  price numeric(12, 2) not null check (price > 0),
  description text not null check (char_length(trim(description)) between 10 and 2000),
  delivery_time integer not null check (delivery_time between 1 and 365), -- days
  status text not null default 'pending'
    check (status in ('pending', 'accepted', 'rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint quotes_one_per_professional unique (request_id, professional_id)
);

create index if not exists quotes_request_idx on public.quotes (request_id, created_at desc);
create index if not exists quotes_professional_idx on public.quotes (professional_id, created_at desc);
create index if not exists quotes_status_idx on public.quotes (status);

-- ---------------------------------------------------------------------------
-- updated_at helper
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists service_requests_set_updated_at on public.service_requests;
create trigger service_requests_set_updated_at
  before update on public.service_requests
  for each row execute function public.set_updated_at();

drop trigger if exists quotes_set_updated_at on public.quotes;
create trigger quotes_set_updated_at
  before update on public.quotes
  for each row execute function public.set_updated_at();

-- ==========================================================
-- 20261210120100_profile_trigger.sql
-- ==========================================================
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

-- ==========================================================
-- 20261210120200_rls_policies.sql
-- ==========================================================
-- Row Level Security + privileges

-- ---------------------------------------------------------------------------
-- Helper functions (SECURITY DEFINER: read the tables without re-triggering RLS)
-- ---------------------------------------------------------------------------
create or replace function public.is_professional()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role = 'professional'
  );
$$;

create or replace function public.owns_request(p_request_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.service_requests r
    where r.id = p_request_id and r.client_id = auth.uid()
  );
$$;

create or replace function public.has_quoted(p_request_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.quotes q
    where q.request_id = p_request_id and q.professional_id = auth.uid()
  );
$$;

create or replace function public.request_is_open(p_request_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.service_requests r
    where r.id = p_request_id
      and r.status = 'open'
      and r.client_id <> auth.uid()
  );
$$;

grant execute on function public.is_professional() to authenticated;
grant execute on function public.owns_request(uuid) to authenticated;
grant execute on function public.has_quoted(uuid) to authenticated;
grant execute on function public.request_is_open(uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- Privileges (column level, so a user can never touch role/email/status)
-- ---------------------------------------------------------------------------
revoke all on public.profiles from anon, authenticated;
grant select (id, full_name, role, avatar_url, bio, location, created_at, updated_at)
  on public.profiles to authenticated;
grant update (full_name, avatar_url, bio, location)
  on public.profiles to authenticated;

revoke all on public.service_requests from anon, authenticated;
grant select, insert, update, delete on public.service_requests to authenticated;

revoke all on public.quotes from anon, authenticated;
grant select, insert on public.quotes to authenticated;
grant update (price, description, delivery_time) on public.quotes to authenticated;
grant delete on public.quotes to authenticated;

-- ---------------------------------------------------------------------------
-- Enable RLS
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.service_requests enable row level security;
alter table public.quotes enable row level security;

-- ---------------------------------------------------------------------------
-- profiles policies
-- ---------------------------------------------------------------------------
drop policy if exists "profiles_select_authenticated" on public.profiles;
create policy "profiles_select_authenticated"
  on public.profiles for select
  to authenticated
  using (true);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles for update
  to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
  on public.profiles for insert
  to authenticated
  with check (id = auth.uid());

-- ---------------------------------------------------------------------------
-- service_requests policies
-- ---------------------------------------------------------------------------
drop policy if exists "requests_select_own" on public.service_requests;
create policy "requests_select_own"
  on public.service_requests for select
  to authenticated
  using (client_id = auth.uid());

drop policy if exists "requests_select_open_for_professionals" on public.service_requests;
create policy "requests_select_open_for_professionals"
  on public.service_requests for select
  to authenticated
  using (status = 'open' and public.is_professional());

drop policy if exists "requests_select_quoted" on public.service_requests;
create policy "requests_select_quoted"
  on public.service_requests for select
  to authenticated
  using (public.has_quoted(id));

drop policy if exists "requests_insert_own" on public.service_requests;
create policy "requests_insert_own"
  on public.service_requests for insert
  to authenticated
  with check (client_id = auth.uid());

drop policy if exists "requests_update_own" on public.service_requests;
create policy "requests_update_own"
  on public.service_requests for update
  to authenticated
  using (client_id = auth.uid())
  with check (client_id = auth.uid());

drop policy if exists "requests_delete_own" on public.service_requests;
create policy "requests_delete_own"
  on public.service_requests for delete
  to authenticated
  using (client_id = auth.uid());

-- ---------------------------------------------------------------------------
-- quotes policies
-- ---------------------------------------------------------------------------
drop policy if exists "quotes_select_professional" on public.quotes;
create policy "quotes_select_professional"
  on public.quotes for select
  to authenticated
  using (professional_id = auth.uid());

drop policy if exists "quotes_select_client" on public.quotes;
create policy "quotes_select_client"
  on public.quotes for select
  to authenticated
  using (public.owns_request(request_id));

drop policy if exists "quotes_insert_professional" on public.quotes;
create policy "quotes_insert_professional"
  on public.quotes for insert
  to authenticated
  with check (
    professional_id = auth.uid()
    and public.is_professional()
    and public.request_is_open(request_id)
  );

drop policy if exists "quotes_update_professional" on public.quotes;
create policy "quotes_update_professional"
  on public.quotes for update
  to authenticated
  using (professional_id = auth.uid() and status = 'pending')
  with check (professional_id = auth.uid() and status = 'pending');

drop policy if exists "quotes_delete_professional" on public.quotes;
create policy "quotes_delete_professional"
  on public.quotes for delete
  to authenticated
  using (professional_id = auth.uid() and status = 'pending');

-- ==========================================================
-- 20261210120300_accept_quote.sql
-- ==========================================================
-- Accepting a quote is the only operation that changes quote status.
-- It runs as SECURITY DEFINER so column privileges stay locked down, and it
-- verifies that the caller is the owner of the request before doing anything.

create or replace function public.accept_quote(p_quote_id uuid)
returns public.service_requests
language plpgsql
security definer
set search_path = public
as $$
declare
  v_quote public.quotes;
  v_request public.service_requests;
begin
  if auth.uid() is null then
    raise exception 'not authenticated' using errcode = '42501';
  end if;

  select * into v_quote from public.quotes where id = p_quote_id;
  if not found then
    raise exception 'quote not found' using errcode = 'P0002';
  end if;

  select * into v_request from public.service_requests where id = v_quote.request_id;
  if not found then
    raise exception 'request not found' using errcode = 'P0002';
  end if;

  if v_request.client_id <> auth.uid() then
    raise exception 'only the request owner can accept a quote' using errcode = '42501';
  end if;

  if v_request.status not in ('open', 'in_progress') then
    raise exception 'request is no longer open' using errcode = '22023';
  end if;

  if v_quote.status <> 'pending' then
    raise exception 'quote already resolved' using errcode = '22023';
  end if;

  update public.quotes
     set status = 'accepted', updated_at = now()
   where id = p_quote_id;

  update public.quotes
     set status = 'rejected', updated_at = now()
   where request_id = v_quote.request_id
     and id <> p_quote_id
     and status = 'pending';

  update public.service_requests
     set status = 'in_progress', updated_at = now()
   where id = v_quote.request_id
  returning * into v_request;

  return v_request;
end;
$$;

revoke all on function public.accept_quote(uuid) from public, anon;
grant execute on function public.accept_quote(uuid) to authenticated;

