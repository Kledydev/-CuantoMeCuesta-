"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, CheckCircle2, MessageSquareQuote, Trash2, XCircle } from "lucide-react";
import Link from "next/link";
import { useI18n } from "@/i18n/provider";
import { formatMoney, formatRelative } from "@/i18n";
import { Badge } from "@/components/ui/Badge";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Avatar } from "@/components/ui/Avatar";
import { RequestStatusBadge } from "@/components/ui/StatusBadge";
import { QuoteCard } from "@/features/quotes/QuoteCard";
import { QuoteForm } from "@/features/quotes/QuoteForm";
import { QuoteSummary } from "@/features/quotes/QuoteCard";
import { createClient } from "@/lib/supabase/client";
import type { Profile, Quote, ServiceRequest } from "@/types";
import { cn } from "@/lib/utils";

export function RequestDetailView({
  request,
  account,
  isOwner,
  myQuote,
}: {
  request: ServiceRequest;
  account: Profile;
  isOwner: boolean;
  myQuote: Quote | null;
}) {
  const { t, locale } = useI18n();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const quotes = [...(request.quotes ?? [])].sort(
    (a, b) => Number(a.price) - Number(b.price),
  );
  const pending = quotes.filter((q) => q.status === "pending");
  const bestPriceId = pending[0]?.id;
  const fastestId = pending
    .slice()
    .sort((a, b) => a.delivery_time - b.delivery_time)[0]?.id;

  const budget =
    request.budget_min || request.budget_max
      ? `${request.budget_min ? formatMoney(Number(request.budget_min), locale) : "–"} – ${
          request.budget_max ? formatMoney(Number(request.budget_max), locale) : "–"
        }`
      : t("requests.noBudget");

  async function setStatus(status: "cancelled" | "completed") {
    setBusy(true);
    const supabase = createClient();
    await supabase.from("service_requests").update({ status }).eq("id", request.id);
    setBusy(false);
    router.refresh();
  }

  async function removeRequest() {
    setBusy(true);
    const supabase = createClient();
    await supabase.from("service_requests").delete().eq("id", request.id);
    setBusy(false);
    router.replace("/dashboard");
    router.refresh();
  }

  return (
    <div className="space-y-5">
      <Link
        href={isOwner ? "/dashboard" : "/explore"}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 transition hover:text-slate-900"
      >
        <ArrowLeft className="size-4" />
        {isOwner ? t("nav.dashboard") : t("requests.backToExplore")}
      </Link>

      <div className="card p-6">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="blue">{t(`categories.${request.category}`)}</Badge>
          <RequestStatusBadge status={request.status} />
          <span className="text-xs text-slate-500">
            {formatRelative(request.created_at, locale)}
          </span>
        </div>

        <h1 className="mt-3 text-2xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-3xl">
          {request.title}
        </h1>

        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <span className="font-semibold text-slate-900">{t("common.budget")}:</span>
            {budget}
          </span>
          {request.client && (
            <span className="inline-flex items-center gap-2">
              <Avatar
                name={request.client.full_name}
                src={request.client.avatar_url}
                size={22}
              />
              {request.client.full_name}
            </span>
          )}
        </div>

        <p className="mt-5 whitespace-pre-line text-[15px] leading-relaxed text-slate-700">
          {request.description}
        </p>

        {isOwner && (
          <div className="mt-6 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
            {request.status === "open" && (
              <Button
                variant="secondary"
                size="sm"
                disabled={busy}
                onClick={() => setStatus("cancelled")}
              >
                <XCircle className="size-4" />
                {t("requests.cancel")}
              </Button>
            )}
            {request.status === "in_progress" && (
              <Button
                variant="secondary"
                size="sm"
                disabled={busy}
                onClick={() => setStatus("completed")}
              >
                <CheckCircle2 className="size-4" />
                {t("requests.markCompleted")}
              </Button>
            )}
            {confirmDelete ? (
              <span className="flex items-center gap-2">
                <Button variant="danger" size="sm" disabled={busy} onClick={removeRequest}>
                  {t("common.confirm")}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setConfirmDelete(false)}
                  disabled={busy}
                >
                  {t("common.cancel")}
                </Button>
              </span>
            ) : (
              <Button variant="ghost" size="sm" onClick={() => setConfirmDelete(true)}>
                <Trash2 className="size-4" />
                {t("requests.delete")}
              </Button>
            )}
          </div>
        )}
      </div>

      {isOwner ? (
        <section>
          <div className="mb-3 flex items-end justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                {t("requests.quotesTitle")}{" "}
                <span className="text-slate-400">({quotes.length})</span>
              </h2>
              <p className="text-sm text-slate-600">{t("requests.quotesSubtitle")}</p>
            </div>
          </div>

          {quotes.length === 0 ? (
            <div className="card flex flex-col items-center px-6 py-12 text-center">
              <span className="grid size-12 place-items-center rounded-2xl bg-slate-100 text-slate-400">
                <MessageSquareQuote className="size-6" />
              </span>
              <p className="mt-4 max-w-sm text-sm text-slate-600">{t("requests.noQuotes")}</p>
            </div>
          ) : (
            <div
              className={cn(
                "grid gap-4",
                quotes.length > 1 && "sm:grid-cols-2 xl:grid-cols-3",
              )}
            >
              {quotes.map((quote) => (
                <QuoteCard
                  key={quote.id}
                  quote={quote}
                  canAccept={isOwner}
                  requestStatus={request.status}
                  isBestPrice={quote.id === bestPriceId}
                  isFastest={quote.id === fastestId}
                />
              ))}
            </div>
          )}
        </section>
      ) : (
        <section className="space-y-4">
          {myQuote ? (
            <>
              <QuoteSummary quote={myQuote} />
              {myQuote.status === "pending" && request.status === "open" && (
                <div className="card p-6">
                  {editing ? (
                    <>
                      <h2 className="mb-4 text-sm font-bold text-slate-900">
                        {t("quotes.editQuote")}
                      </h2>
                      <QuoteForm requestId={request.id} existing={myQuote} />
                    </>
                  ) : (
                    <Button variant="secondary" size="sm" onClick={() => setEditing(true)}>
                      {t("quotes.editQuote")}
                    </Button>
                  )}
                </div>
              )}
            </>
          ) : request.status === "open" && account.role === "professional" ? (
            <div className="card p-6">
              <h2 className="text-lg font-bold text-slate-900">
                {t("requests.quoteFormTitle")}
              </h2>
              <p className="mt-1 text-sm text-slate-600">{t("requests.quoteFormSubtitle")}</p>
              <div className="mt-5">
                <QuoteForm requestId={request.id} />
              </div>
            </div>
          ) : (
            <div className="card p-6">
              <p className="text-sm text-slate-600">{t("requests.closedMessage")}</p>
              <ButtonLink href="/explore" size="sm" variant="secondary" className="mt-4">
                {t("requests.backToExplore")}
              </ButtonLink>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
