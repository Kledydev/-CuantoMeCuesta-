"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Inbox, Search, SlidersHorizontal } from "lucide-react";
import { useI18n } from "@/i18n/provider";
import { PageHeader } from "@/components/ui/StatCard";
import { RequestCard } from "@/features/requests/RequestCard";
import { CATEGORIES, type ServiceRequest } from "@/types";
import { cn } from "@/lib/utils";

export function ExploreView({ requests }: { requests: ServiceRequest[] }) {
  const { t } = useI18n();
  const [category, setCategory] = useState<string>("all");
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return requests.filter((request) => {
      const matchCategory = category === "all" || request.category === category;
      const matchTerm =
        !term ||
        request.title.toLowerCase().includes(term) ||
        request.description.toLowerCase().includes(term);
      return matchCategory && matchTerm;
    });
  }, [requests, category, search]);

  return (
    <div>
      <PageHeader title={t("requests.exploreTitle")} subtitle={t("requests.exploreSubtitle")} />

      <div className="card mb-5 flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t("common.search")}
            aria-label={t("common.search")}
            className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3 text-sm placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-500/10"
          />
        </div>
        <div className="flex items-center gap-2 overflow-x-auto">
          <SlidersHorizontal className="size-4 shrink-0 text-slate-400" />
          <button
            type="button"
            onClick={() => setCategory("all")}
            className={cn(
              "shrink-0 rounded-full border px-3 py-1.5 text-xs font-semibold transition",
              category === "all"
                ? "border-brand-600 bg-brand-600 text-white"
                : "border-slate-200 bg-white text-slate-600 hover:border-slate-300",
            )}
          >
            {t("common.allCategories")}
          </button>
          {CATEGORIES.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setCategory(item)}
              className={cn(
                "shrink-0 rounded-full border px-3 py-1.5 text-xs font-semibold transition",
                category === item
                  ? "border-brand-600 bg-brand-600 text-white"
                  : "border-slate-200 bg-white text-slate-600 hover:border-slate-300",
              )}
            >
              {t(`categories.${item}`)}
            </button>
          ))}
        </div>
      </div>

      <p className="mb-3 text-xs font-medium text-slate-500">
        {filtered.length} {t("common.results")}
      </p>

      {filtered.length === 0 ? (
        <div className="card flex flex-col items-center px-6 py-14 text-center">
          <span className="grid size-12 place-items-center rounded-2xl bg-slate-100 text-slate-400">
            <Inbox className="size-6" />
          </span>
          <p className="mt-4 text-sm font-medium text-slate-600">{t("common.noResults")}</p>
          <Link href="/requests/new" className="mt-4 text-sm font-semibold text-brand-600">
            {t("landing.ctaPrimary")}
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {filtered.map((request) => (
            <RequestCard
              key={request.id}
              request={request}
              href={`/requests/${request.id}`}
              showClient
            />
          ))}
        </div>
      )}
    </div>
  );
}
