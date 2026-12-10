import { redirect } from "next/navigation";
import { getAccount } from "@/features/auth/queries";
import { createClient } from "@/lib/supabase/server";
import { listMyQuotes, listMyRequests, listQuotesForRequests } from "@/features/requests/queries";
import { ClientDashboard, ProfessionalDashboard } from "@/features/dashboard/DashboardViews";

export default async function DashboardPage() {
  const account = await getAccount();
  if (!account) redirect("/login");

  if (account.profile.role === "professional") {
    const supabase = await createClient();
    const [quotes, openCount] = await Promise.all([
      listMyQuotes(account.profile.id),
      supabase
        .from("service_requests")
        .select("id", { count: "exact", head: true })
        .eq("status", "open"),
    ]);

    return (
      <ProfessionalDashboard
        profile={account.profile}
        quotes={quotes}
        openRequests={openCount.count ?? 0}
      />
    );
  }

  const requests = await listMyRequests(account.profile.id);
  const quotes = await listQuotesForRequests(requests.map((r) => r.id));

  return (
    <ClientDashboard profile={account.profile} requests={requests} quotes={quotes} />
  );
}
