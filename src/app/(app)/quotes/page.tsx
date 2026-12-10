import { redirect } from "next/navigation";
import { getAccount } from "@/features/auth/queries";
import { listMyQuotes, listReceivedQuotes } from "@/features/requests/queries";
import { ReceivedQuotesView, SentQuotesView } from "@/features/quotes/QuotesViews";

export default async function QuotesPage() {
  const account = await getAccount();
  if (!account) redirect("/login");

  if (account.profile.role === "professional") {
    const quotes = await listMyQuotes(account.profile.id);
    return <SentQuotesView quotes={quotes} />;
  }

  const quotes = await listReceivedQuotes(account.profile.id);
  return <ReceivedQuotesView quotes={quotes} />;
}
