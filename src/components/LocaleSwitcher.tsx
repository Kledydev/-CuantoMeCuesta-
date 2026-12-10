"use client";

import { useState } from "react";
import { useI18n } from "@/i18n/provider";
import { LOCALES, type Locale } from "@/i18n";
import { cn } from "@/lib/utils";

export function LocaleSwitcher({ className }: { className?: string }) {
  const { locale, setLocale, t } = useI18n();
  const [value, setValue] = useState<Locale>(locale);

  function change(next: Locale) {
    setValue(next);
    setLocale(next);
  }

  return (
    <div
      role="group"
      aria-label={t("common.language")}
      className={cn(
        "inline-flex items-center gap-0.5 rounded-full border border-slate-200 bg-white p-0.5",
        className,
      )}
    >
      {LOCALES.map((code) => (
        <button
          key={code}
          type="button"
          onClick={() => change(code)}
          aria-pressed={value === code}
          className={cn(
            "min-w-8 rounded-full px-2.5 py-1 text-xs font-bold uppercase transition-colors focus-ring",
            value === code
              ? "bg-brand-600 text-white"
              : "text-slate-500 hover:text-slate-900",
          )}
        >
          {code}
        </button>
      ))}
    </div>
  );
}
