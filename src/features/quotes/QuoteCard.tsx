"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Star, Timer, Wallet } from "lucide-react";
import { useI18n } from "@/i18n/provider";
import { formatMoney, formatRelative } from "@/i18n";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { QuoteStatusBadge } from "@/components/ui/StatusBadge";
import { createClient } from "@/lib/supabase/client";
import { cn, errorKey } from "@/lib/utils";
import type { Quote, RequestStatus } from "@/types";

export function QuoteCard({
  quote,
  canAccept,
  requestStatus,
  isBestPrice,
  isFastest,
  onAccepted,
}: {
  quote: Quote;
  canAccept: boolean;
  requestStatus: RequestStatus;
  isBestPrice?: boolean;
  isFastest?: boolean;
  onAccepted?: () => void;
}) {
  const { t, locale } = useI18n();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);

  const recommended = quote.status === "accepted";

  async function accept() {
    setLoading(true);
    setError(null);
    const supabase = createClient();
    const { error } = await supabase.rpc("accept_quote", { p_quote_id: quote.id });
    if (error) {
      setError(t(errorKey(error.message)));
      setLoading(false);
      return;
    }
    onAccepted?.();
    router.refresh();
    setLoading(false);
    setConfirming(false);
  }

  return (
    <div
      className={cn(
        "card relative flex flex-col p-5 transition",
        recommended && "border-brand-500 ring-1 ring-brand-500/25",
      )}
    >
      {(recommended || isBestPrice) && (
        <span className="absolute -top-2.5 left-4">
          <Badge tone={recommended ? "blue" : "green"}>
            <Star className="size-3" />
            {recommended ? t("quotes.recommended") : t("quotes.bestPrice")}
          </Badge>
        </span>
      )}

      <div className="flex items-start gap-3">
        <Avatar
          name={quote.professional?.full_name ?? "Profesional"}
          src={quote.professional?.avatar_url}
          size={44}
        />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold text-slate-900">
            {quote.professional?.full_name ?? t("common.professional")}
          </p>
          <p className="text-xs text-slate-500">
            {quote.professional?.location ?? formatRelative(quote.created_at, locale)}
          </p>
        </div>
        <QuoteStatusBadge status={quote.status} />
      </div>

      <div className="mt-4 flex items-baseline justify-between gap-3">
        <p className="text-2xl font-extrabold tracking-tight text-slate-900">
          {formatMoney(Number(quote.price), locale)}
        </p>
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500">
          <Timer className="size-3.5 text-slate-400" />
          {t(quote.delivery_time === 1 ? "quotes.day" : "quotes.days", {
            count: quote.delivery_time,
          })}
        </span>
      </div>

      {isFastest && !isBestPrice && !recommended && (
        <p className="mt-1 text-[11px] font-bold uppercase tracking-wide text-emerald-600">
          {t("quotes.fastest")}
        </p>
      )}

      <p className="mt-3 line-clamp-5 flex-1 whitespace-pre-line text-sm leading-relaxed text-slate-600">
        {quote.description}
      </p>

      {error && <p className="mt-3 text-xs font-medium text-red-600">{error}</p>}

      {canAccept && requestStatus === "open" && quote.status === "pending" && (
        <div className="mt-4">
          {confirming ? (
            <div className="space-y-2">
              <p className="text-xs text-slate-600">{t("quotes.acceptConfirm")}</p>
              <div className="flex gap-2">
                <Button size="sm" onClick={accept} disabled={loading} className="flex-1">
                  {loading ? t("quotes.accepting") : t("common.confirm")}
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => setConfirming(false)}
                  disabled={loading}
                >
                  {t("common.cancel")}
                </Button>
              </div>
            </div>
          ) : (
            <Button size="sm" className="w-full" onClick={() => setConfirming(true)}>
              <Check className="size-4" />
              {t("quotes.accept")}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

export function QuoteSummary({ quote }: { quote: Quote }) {
  const { t, locale } = useI18n();
  return (
    <div className="card p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-bold text-slate-900">{t("requests.editYourQuote")}</p>
        <QuoteStatusBadge status={quote.status} />
      </div>
      <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm">
        <span className="inline-flex items-center gap-1.5 font-semibold text-slate-900">
          <Wallet className="size-4 text-slate-400" />
          {formatMoney(Number(quote.price), locale)}
        </span>
        <span className="inline-flex items-center gap-1.5 text-slate-600">
          <Timer className="size-4 text-slate-400" />
          {t(quote.delivery_time === 1 ? "quotes.day" : "quotes.days", {
            count: quote.delivery_time,
          })}
        </span>
      </div>
      <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-600">
        {quote.description}
      </p>
    </div>
  );
}
