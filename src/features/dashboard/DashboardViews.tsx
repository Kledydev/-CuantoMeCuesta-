"use client";

import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  FileText,
  MessageSquareQuote,
  PlusCircle,
  Search,
  TrendingUp,
} from "lucide-react";
import { useI18n } from "@/i18n/provider";
import { StatCard, PageHeader } from "@/components/ui/StatCard";
import { RequestCard } from "@/features/requests/RequestCard";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { formatMoney, formatRelative } from "@/i18n";
import type { Profile, Quote, ServiceRequest } from "@/types";

type ReceivedQuote = Quote & {
  request: Pick<ServiceRequest, "id" | "title" | "status" | "client_id"> | null;
};

export function ClientDashboard({
  profile,
  requests,
  quotes,
}: {
  profile: Profile;
  requests: ServiceRequest[];
  quotes: Quote[];
}) {
  const { t, locale } = useI18n();
  const inProgress = requests.filter((r) => r.status === "in_progress").length;
  const firstName = profile.full_name.split(" ")[0];

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("dashboard.hello", { name: firstName })}
        subtitle={t("dashboard.subtitleClient")}
        action={
          <ButtonLink href="/requests/new" size="sm">
            <PlusCircle className="size-4" />
            {t("dashboard.newRequest")}
          </ButtonLink>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label={t("dashboard.publishedRequests")}
          value={requests.length}
          icon={FileText}
        />
        <StatCard
          label={t("dashboard.quotesReceived")}
          value={quotes.length}
          icon={MessageSquareQuote}
          tone="amber"
        />
        <StatCard
          label={t("dashboard.inProgress")}
          value={inProgress}
          icon={TrendingUp}
          tone="green"
        />
      </div>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">{t("dashboard.myRequests")}</h2>
          {requests.length > 0 && (
            <Link
              href="/quotes"
              className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:text-brand-700"
            >
              {t("dashboard.quotesReceived")}
              <ArrowRight className="size-3.5" />
            </Link>
          )}
        </div>

        {requests.length === 0 ? (
          <div className="card flex flex-col items-center px-6 py-12 text-center">
            <span className="grid size-12 place-items-center rounded-2xl bg-brand-50 text-brand-600">
              <FileText className="size-6" />
            </span>
            <p className="mt-4 max-w-sm text-sm text-slate-600">{t("requests.empty")}</p>
            <ButtonLink href="/requests/new" size="sm" className="mt-5">
              <PlusCircle className="size-4" />
              {t("requests.submit")}
            </ButtonLink>
          </div>
        ) : (
          <div className="grid gap-4">
            {requests.slice(0, 5).map((request) => (
              <RequestCard
                key={request.id}
                request={request}
                href={`/requests/${request.id}`}
                quotesCount={quotes.filter((q) => q.request_id === request.id).length}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export function ProfessionalDashboard({
  profile,
  quotes,
  openRequests,
}: {
  profile: Profile;
  quotes: ReceivedQuote[];
  openRequests: number;
}) {
  const { t, locale } = useI18n();
  const accepted = quotes.filter((q) => q.status === "accepted").length;
  const firstName = profile.full_name.split(" ")[0];

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("dashboard.hello", { name: firstName })}
        subtitle={t("dashboard.subtitleProfessional")}
        action={
          <ButtonLink href="/explore" size="sm">
            <Search className="size-4" />
            {t("dashboard.viewExplore")}
          </ButtonLink>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label={t("dashboard.quotesSent")}
          value={quotes.length}
          icon={MessageSquareQuote}
        />
        <StatCard
          label={t("dashboard.acceptedQuotes")}
          value={accepted}
          icon={BadgeCheck}
          tone="green"
        />
        <StatCard
          label={t("dashboard.openRequests")}
          value={openRequests}
          icon={FileText}
          tone="amber"
        />
      </div>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">{t("dashboard.recentQuotes")}</h2>
          <Link
            href="/quotes"
            className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:text-brand-700"
          >
            {t("common.viewAll")}
            <ArrowRight className="size-3.5" />
          </Link>
        </div>

        {quotes.length === 0 ? (
          <div className="card flex flex-col items-center px-6 py-12 text-center">
            <span className="grid size-12 place-items-center rounded-2xl bg-brand-50 text-brand-600">
              <Search className="size-6" />
            </span>
            <p className="mt-4 max-w-sm text-sm text-slate-600">
              {t("dashboard.emptyProfessional")}
            </p>
            <ButtonLink href="/explore" size="sm" className="mt-5">
              <Search className="size-4" />
              {t("dashboard.exploreRequests")}
            </ButtonLink>
          </div>
        ) : (
          <div className="grid gap-3">
            {quotes.slice(0, 5).map((quote) => (
              <Link
                key={quote.id}
                href={`/requests/${quote.request_id}`}
                className="card flex flex-wrap items-center justify-between gap-3 p-4 transition hover:border-brand-200"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-900">
                    {quote.request?.title ?? t("quotes.forRequest")}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {formatRelative(quote.created_at, locale)} ·{" "}
                    {t("quotes.deliveryLabel")}:{" "}
                    {t(quote.delivery_time === 1 ? "quotes.day" : "quotes.days", {
                      count: quote.delivery_time,
                    })}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-extrabold text-slate-900">
                    {formatMoney(Number(quote.price), locale)}
                  </span>
                  <Badge
                    tone={
                      quote.status === "accepted"
                        ? "green"
                        : quote.status === "rejected"
                          ? "slate"
                          : "amber"
                    }
                  >
                    {t(`quotes.${quote.status}`)}
                  </Badge>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
