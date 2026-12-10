-- ¿CuántoMeCuesta? — initial schema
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
