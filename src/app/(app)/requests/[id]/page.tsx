import { notFound, redirect } from "next/navigation";
import { getAccount } from "@/features/auth/queries";
import { getMyQuoteForRequest, getRequestDetail } from "@/features/requests/queries";
import { RequestDetailView } from "@/features/requests/RequestDetailView";

export default async function RequestDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const account = await getAccount();
  if (!account) redirect("/login");

  const request = await getRequestDetail(id);
  if (!request) notFound();

  const isOwner = request.client_id === account.profile.id;
  const myQuote = isOwner
    ? null
    : await getMyQuoteForRequest(request.id, account.profile.id);

  return (
    <RequestDetailView
      request={request}
      account={account.profile}
      isOwner={isOwner}
      myQuote={myQuote}
    />
  );
}
