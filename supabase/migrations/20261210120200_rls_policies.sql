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
