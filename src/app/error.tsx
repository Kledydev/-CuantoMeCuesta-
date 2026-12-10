"use client";

import { useEffect } from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { useI18n } from "@/i18n/provider";
import { Button } from "@/components/ui/Button";
import { Logo } from "@/components/ui/Logo";

export default function ErrorState({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { t } = useI18n();

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center px-4 sm:px-6">
          <Logo />
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-16">
        <div className="w-full max-w-lg text-center">
          <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-amber-50 text-amber-600">
            <AlertTriangle className="size-7" />
          </span>
          <h1 className="mt-5 text-2xl font-extrabold tracking-tight text-slate-900">
            {t("errorState.title")}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            {t("errorState.subtitle")}
          </p>
          {error.digest && (
            <p className="mt-2 text-[11px] font-mono text-slate-400">
              {t("errorState.reference")}: {error.digest}
            </p>
          )}
          <Button className="mt-8" onClick={reset}>
            <RotateCcw className="size-4" />
            {t("common.retry")}
          </Button>
        </div>
      </main>
    </div>
  );
}
