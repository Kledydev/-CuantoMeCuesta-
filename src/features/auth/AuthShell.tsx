"use client";

import Link from "next/link";
import { BarChart3, Check, ShieldCheck, Zap } from "lucide-react";
import { useI18n } from "@/i18n/provider";
import { LocaleSwitcher } from "@/components/LocaleSwitcher";
import { Logo } from "@/components/ui/Logo";

export function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer: React.ReactNode;
}) {
  const { t } = useI18n();

  const highlights = [
    { icon: Zap, text: "landing.feature1Title" },
    { icon: ShieldCheck, text: "landing.feature2Title" },
    { icon: BarChart3, text: "landing.feature3Title" },
  ];

  return (
    <div className="grid min-h-screen lg:grid-cols-[0.9fr_1.1fr]">
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-brand-600 p-10 text-white lg:flex">
        <div className="absolute -right-24 top-10 size-80 rounded-full bg-white/10" />
        <div className="absolute -bottom-28 -left-16 size-80 rounded-full bg-white/5" />
        <div className="relative">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <span className="grid size-9 place-items-center rounded-full bg-white/15">
              <Check className="size-5" />
            </span>
            <span className="text-lg font-extrabold tracking-tight">
              ¿CuántoMeCuesta?
            </span>
          </Link>
        </div>

        <div className="relative max-w-sm">
          <h2 className="text-3xl font-extrabold leading-tight tracking-tight">
            {t("landing.title2")}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-brand-100">
            {t("landing.subtitle")}
          </p>
          <ul className="mt-8 space-y-3">
            {highlights.map((item) => (
              <li key={item.text} className="flex items-center gap-3 text-sm font-medium">
                <span className="grid size-8 place-items-center rounded-lg bg-white/15">
                  <item.icon className="size-4" />
                </span>
                {t(item.text)}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-xs text-brand-200">{t("landing.footerRights")}</p>
      </aside>

      <main className="flex flex-col px-5 py-6 sm:px-8">
        <div className="flex items-center justify-between lg:justify-end">
          <div className="lg:hidden">
            <Logo />
          </div>
          <LocaleSwitcher />
        </div>

        <div className="flex flex-1 items-center justify-center py-8">
          <div className="w-full max-w-md animate-rise">
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
              {title}
            </h1>
            <p className="mt-1.5 text-sm text-slate-600">{subtitle}</p>
            <div className="mt-7">{children}</div>
            <div className="mt-6 text-center text-sm text-slate-600">{footer}</div>
          </div>
        </div>
      </main>
    </div>
  );
}
