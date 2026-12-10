"use client";

import Link from "next/link";
import { ArrowRight, MessageSquareQuote, Timer, Wallet } from "lucide-react";
import { useI18n } from "@/i18n/provider";
import { formatMoney, formatRelative } from "@/i18n";
import { PageHeader } from "@/components/ui/StatCard";
import { Avatar } from "@/components/ui/Avatar";
import { ButtonLink } from "@/components/ui/Button";
import { QuoteStatusBadge, RequestStatusBadge } from "@/components/ui/StatusBadge";
import type { Profile, Quote, ServiceRequest } from "@/types";

type SentQuote = Quote & {
  request: Pick<
    ServiceRequest,
    "id" | "title" | "status" | "category" | "client_id" | "created_at"
  > | null;
};

type ReceivedQuote = Quote & {
  request: Pick<ServiceRequest, "id" | "title" | "status" | "client_id"> | null;
};

export function ReceivedQuotesView({ quotes }: { quotes: ReceivedQuote[] }) {
  const { t, locale } = useI18n();

  return (
    <div>
      <PageHeader
        title={t("requests.quotesTitle")}
        subtitle={t("requests.quotesSubtitle")}
      />

      {quotes.length === 0 ? (
        <div className="card flex flex-col items-center px-6 py-14 text-center">
          <span className="grid size-12 place-items-center rounded-2xl bg-brand-50 text-brand-600">
            <MessageSquareQuote className="size-6" />
          </span>
          <p className="mt-4 max-w-sm text-sm text-slate-600">{t("requests.noQuotes")}</p>
          <ButtonLink href="/requests/new" size="sm" className="mt-5">
            {t("landing.ctaPrimary")}
          </ButtonLink>
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {quotes.map((quote) => (
            <Link
              key={quote.id}
              href={`/requests/${quote.request_id}`}
              className="card group p-5 transition hover:border-brand-200"
            >
              <div className="flex items-start justify-between gap-3">
                <p className="text-sm font-bold text-slate-900 group-hover:text-brand-700">
                  {quote.request?.title}
                </p>
                <QuoteStatusBadge status={quote.status} />
              </div>

              <div className="mt-3 flex items-center gap-2.5">
                <Avatar
                  name={quote.professional?.full_name ?? "Profesional"}
                  src={quote.professional?.avatar_url}
                  size={32}
                />
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-slate-800">
                    {quote.professional?.full_name}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {formatRelative(quote.created_at, locale)}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex items-center gap-4 text-sm">
                <span className="inline-flex items-center gap-1.5 font-extrabold text-slate-900">
                  <Wallet className="size-4 text-slate-400" />
                  {formatMoney(Number(quote.price), locale)}
                </span>
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
                  <Timer className="size-3.5 text-slate-400" />
                  {t(quote.delivery_time === 1 ? "quotes.day" : "quotes.days", {
                    count: quote.delivery_time,
                  })}
                </span>
              </div>

              <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-brand-600">
                {t("common.viewDetails")}
                <ArrowRight className="size-4" />
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export function SentQuotesView({ quotes }: { quotes: SentQuote[] }) {
  const { t, locale } = useI18n();

  return (
    <div>
      <PageHeader title={t("quotes.sentTitle")} subtitle={t("quotes.sentSubtitle")} />

      {quotes.length === 0 ? (
        <div className="card flex flex-col items-center px-6 py-14 text-center">
          <span className="grid size-12 place-items-center rounded-2xl bg-brand-50 text-brand-600">
            <MessageSquareQuote className="size-6" />
          </span>
          <p className="mt-4 max-w-sm text-sm text-slate-600">{t("quotes.empty")}</p>
          <ButtonLink href="/explore" size="sm" className="mt-5">
            {t("dashboard.exploreRequests")}
          </ButtonLink>
        </div>
      ) : (
        <div className="grid gap-3">
          {quotes.map((quote) => (
            <Link
              key={quote.id}
              href={`/requests/${quote.request_id}`}
              className="card flex flex-wrap items-center justify-between gap-3 p-5 transition hover:border-brand-200"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  {quote.request && <RequestStatusBadge status={quote.request.status} />}
                  <span className="text-[11px] text-slate-500">
                    {formatRelative(quote.created_at, locale)}
                  </span>
                </div>
                <p className="mt-1.5 truncate text-sm font-bold text-slate-900">
                  {quote.request?.title ?? t("quotes.forRequest")}
                </p>
                <p className="mt-2 line-clamp-2 max-w-xl text-xs leading-relaxed text-slate-500">
                  {quote.description}
                </p>
              </div>

              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="text-base font-extrabold text-slate-900">
                    {formatMoney(Number(quote.price), locale)}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {t(quote.delivery_time === 1 ? "quotes.day" : "quotes.days", {
                      count: quote.delivery_time,
                    })}
                  </p>
                </div>
                <QuoteStatusBadge status={quote.status} />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
