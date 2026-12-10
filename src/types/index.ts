export type Role = "client" | "professional";

export type RequestStatus = "open" | "in_progress" | "completed" | "cancelled";
export type QuoteStatus = "pending" | "accepted" | "rejected";

export const CATEGORIES = [
  "web",
  "design",
  "marketing",
  "home",
  "tech",
  "writing",
  "events",
  "other",
] as const;

export type Category = (typeof CATEGORIES)[number];

export interface Profile {
  id: string;
  full_name: string;
  role: Role;
  avatar_url: string | null;
  bio: string | null;
  location: string | null;
  created_at: string;
  updated_at: string;
}

export interface Quote {
  id: string;
  request_id: string;
  professional_id: string;
  price: number;
  description: string;
  delivery_time: number;
  status: QuoteStatus;
  created_at: string;
  updated_at: string;
  professional?: Pick<
    Profile,
    "id" | "full_name" | "avatar_url" | "bio" | "location" | "role"
  > | null;
}

export interface ServiceRequest {
  id: string;
  client_id: string;
  title: string;
  description: string;
  category: Category;
  budget_min: number | null;
  budget_max: number | null;
  status: RequestStatus;
  created_at: string;
  updated_at: string;
  client?: Pick<Profile, "id" | "full_name" | "avatar_url"> | null;
  quotes?: Quote[];
}

export const PROFILE_PUBLIC_COLUMNS =
  "id, full_name, role, avatar_url, bio, location, created_at, updated_at" as const;

export const QUOTE_COLUMNS =
  "id, request_id, professional_id, price, description, delivery_time, status, created_at, updated_at" as const;

export const REQUEST_COLUMNS =
  "id, client_id, title, description, category, budget_min, budget_max, status, created_at, updated_at" as const;
