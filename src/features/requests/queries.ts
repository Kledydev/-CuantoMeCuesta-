import { createClient } from "@/lib/supabase/server";
import {
  QUOTE_COLUMNS,
  REQUEST_COLUMNS,
  type Quote,
  type ServiceRequest,
} from "@/types";

const REQUEST_WITH_CLIENT = `${REQUEST_COLUMNS}, client:profiles(id, full_name, avatar_url)`;

const QUOTE_WITH_PROFESSIONAL = `${QUOTE_COLUMNS}, professional:profiles(id, full_name, avatar_url, bio, location, role)`;

export async function listOpenRequests(category?: string) {
  const supabase = await createClient();
  let query = supabase
    .from("service_requests")
    .select(REQUEST_WITH_CLIENT)
    .eq("status", "open")
    .order("created_at", { ascending: false })
    .limit(60);

  if (category && category !== "all") query = query.eq("category", category);

  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []) as unknown as ServiceRequest[];
}

export async function listMyRequests(clientId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("service_requests")
    .select(REQUEST_WITH_CLIENT)
    .eq("client_id", clientId)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return (data ?? []) as unknown as ServiceRequest[];
}

export async function listQuotesForRequests(requestIds: string[]) {
  if (requestIds.length === 0) return [] as Quote[];
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("quotes")
    .select(QUOTE_WITH_PROFESSIONAL)
    .in("request_id", requestIds)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return (data ?? []) as unknown as Quote[];
}

export async function getRequestDetail(id: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("service_requests")
    .select(
      `${REQUEST_WITH_CLIENT}, quotes(${QUOTE_COLUMNS}, professional:profiles(id, full_name, avatar_url, bio, location, role))`,
    )
    .eq("id", id)
    .maybeSingle();

  if (error) throw error;
  return (data ?? null) as unknown as ServiceRequest | null;
}

export async function getMyQuoteForRequest(requestId: string, professionalId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("quotes")
    .select(QUOTE_COLUMNS)
    .eq("request_id", requestId)
    .eq("professional_id", professionalId)
    .maybeSingle();

  if (error) throw error;
  return (data ?? null) as unknown as Quote | null;
}

export async function listMyQuotes(professionalId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("quotes")
    .select(
      `${QUOTE_COLUMNS}, request:service_requests(id, title, status, category, client_id, created_at, budget_min, budget_max)`,
    )
    .eq("professional_id", professionalId)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return (data ?? []) as unknown as Array<
    Quote & {
      request: Pick<
        ServiceRequest,
        | "id"
        | "title"
        | "status"
        | "category"
        | "client_id"
        | "created_at"
        | "budget_min"
        | "budget_max"
      > | null;
    }
  >;
}

export async function listReceivedQuotes(clientId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("quotes")
    .select(
      `${QUOTE_WITH_PROFESSIONAL}, request:service_requests!inner(id, title, status, client_id)`,
    )
    .eq("request.client_id", clientId)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return (data ?? []) as unknown as Array<
    Quote & {
      request: Pick<ServiceRequest, "id" | "title" | "status" | "client_id"> | null;
    }
  >;
}
