"use client";

import Link from "next/link";
import { ArrowRight, CalendarClock, MapPin, Wallet } from "lucide-react";
import { useI18n } from "@/i18n/provider";
import { Badge } from "@/components/ui/Badge";
import { RequestStatusBadge } from "@/components/ui/StatusBadge";
import { Avatar } from "@/components/ui/Avatar";
import { formatMoney, formatRelative } from "@/i18n";
import type { ServiceRequest } from "@/types";

export function RequestCard({
  request,
  href,
  quotesCount,
  showClient = false,
}: {
  request: ServiceRequest;
  href: string;
  quotesCount?: number;
  showClient?: boolean;
}) {
  const { t, locale } = useI18n();

  return (
    <Link
      href={href}
      className="card group block p-5 transition hover:border-brand-200 hover:shadow-[0_8px_24px_-12px_rgba(37,99,235,0.35)]"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="blue">{t(`categories.${request.category}`)}</Badge>
          <RequestStatusBadge status={request.status} />
        </div>
        {quotesCount !== undefined && quotesCount > 0 && (
          <span className="text-xs font-semibold text-slate-500">
            {quotesCount === 1
              ? t("quotes.oneQuote")
              : t("quotes.count", { count: quotesCount })}
          </span>
        )}
      </div>

      <h3 className="mt-3 text-base font-bold leading-snug text-slate-900 group-hover:text-brand-700">
        {request.title}
      </h3>
      <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-slate-600">
        {request.description}
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500">
        <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
          <Wallet className="size-3.5 text-slate-400" />
          {request.budget_min || request.budget_max
            ? `${request.budget_min ? formatMoney(Number(request.budget_min), locale) : "–"} – ${
                request.budget_max ? formatMoney(Number(request.budget_max), locale) : "–"
              }`
            : t("requests.noBudget")}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <CalendarClock className="size-3.5 text-slate-400" />
          {formatRelative(request.created_at, locale)}
        </span>
        {showClient && request.client && (
          <span className="inline-flex items-center gap-1.5">
            <Avatar name={request.client.full_name} src={request.client.avatar_url} size={18} />
            {request.client.full_name}
          </span>
        )}
      </div>

      <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-600">
        {t("common.viewDetails")}
        <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
      </span>
    </Link>
  );
}
