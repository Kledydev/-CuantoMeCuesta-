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
