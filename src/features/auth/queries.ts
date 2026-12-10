import { createClient } from "@/lib/supabase/server";
import { PROFILE_PUBLIC_COLUMNS, type Profile } from "@/types";

export interface Account {
  user: { id: string; email: string | null };
  profile: Profile;
}

export async function getAccount(): Promise<Account | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data: profile, error } = await supabase
    .from("profiles")
    .select(PROFILE_PUBLIC_COLUMNS)
    .eq("id", user.id)
    .maybeSingle<Profile>();

  if (error || !profile) {
    // Profile may not exist yet if the trigger ran late; retry once via upsert.
    const { data: created } = await supabase
      .from("profiles")
      .upsert(
        {
          id: user.id,
          full_name:
            (user.user_metadata?.full_name as string | undefined) ??
            user.email?.split("@")[0] ??
            "Usuario",
          email: user.email ?? "",
          role: "client",
        },
        { onConflict: "id", ignoreDuplicates: true },
      )
      .select(PROFILE_PUBLIC_COLUMNS)
      .maybeSingle<Profile>();

    if (!created) return null;
    return { user: { id: user.id, email: user.email ?? null }, profile: created };
  }

  return { user: { id: user.id, email: user.email ?? null }, profile };
}

export async function requireAccount(): Promise<Account> {
  const account = await getAccount();
  if (!account) throw new Error("UNAUTHENTICATED");
  return account;
}
