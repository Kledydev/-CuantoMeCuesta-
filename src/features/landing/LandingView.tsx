"use client";

import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Briefcase,
  Check,
  FileText,
  MessagesSquare,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
  Zap,
} from "lucide-react";
import { useI18n } from "@/i18n/provider";
import { useAuth } from "@/features/auth/AuthProvider";
import { LocaleSwitcher } from "@/components/LocaleSwitcher";
import { Logo } from "@/components/ui/Logo";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Avatar } from "@/components/ui/Avatar";

function HeroCard() {
  const { t } = useI18n();

  const quotes = [
    { name: "Carlos M.", price: 450, days: 2, initials: "CM" },
    { name: "Ana Torres", price: 500, days: 1, initials: "AT", recommended: true },
    { name: "Diego R.", price: 550, days: 2, initials: "DR" },
  ];

  return (
    <div className="relative">
      <div className="blob absolute -inset-10 -z-10 rounded-full" />
      <div className="card w-full max-w-md p-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-bold text-slate-900">{t("requests.compareQuotes")}</p>
            <p className="text-xs text-slate-500">{t("requests.quotesSubtitle")}</p>
          </div>
          <Badge tone="blue">
            <Sparkles className="size-3" /> 3
          </Badge>
        </div>

        <div className="mt-4 grid gap-3">
          {quotes.map((quote) => (
            <div
              key={quote.name}
              className={`rounded-xl border p-3 ${
                quote.recommended
                  ? "border-brand-500 bg-brand-50/40 ring-1 ring-brand-500/20"
                  : "border-slate-200 bg-white"
              }`}
            >
              <div className="flex items-center gap-3">
                <Avatar name={quote.name} size={34} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-slate-900">
                    {quote.name}
                  </p>
                  <p className="text-xs text-slate-500">
                    {t("quotes.deliveryLabel")}:{" "}
                    {t(quote.days === 1 ? "quotes.day" : "quotes.days", {
                      count: quote.days,
                    })}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-extrabold text-slate-900">${quote.price}</p>
                  {quote.recommended && (
                    <span className="text-[10px] font-bold uppercase tracking-wide text-brand-600">
                      {t("quotes.recommended")}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        <Button className="mt-4 w-full" size="md">
          {t("quotes.accept")}
          <Check className="size-4" />
        </Button>
      </div>

      <div className="card absolute -left-6 -top-6 hidden items-center gap-2 px-4 py-3 sm:flex">
        <span className="grid size-8 place-items-center rounded-full bg-emerald-50 text-emerald-600">
          <Check className="size-4" />
        </span>
        <div>
          <p className="text-xs font-bold text-slate-900">$50 – $1,000</p>
          <p className="text-[10px] text-slate-500">{t("common.budget")}</p>
        </div>
      </div>
    </div>
  );
}

export function LandingView() {
  const { t } = useI18n();
  const { user, profile } = useAuth();

  const steps = [
    { icon: FileText, title: "landing.step1Title", desc: "landing.step1Desc" },
    { icon: MessagesSquare, title: "landing.step2Title", desc: "landing.step2Desc" },
    { icon: BarChart3, title: "landing.step3Title", desc: "landing.step3Desc" },
    { icon: Check, title: "landing.step4Title", desc: "landing.step4Desc" },
  ];

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/85 backdrop-blur">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Logo />
          <nav className="hidden items-center gap-7 text-sm font-medium text-slate-600 md:flex">
            <a href="#how" className="hover:text-slate-900">
              {t("landing.howTitle")}
            </a>
            <Link href="/explore" className="hover:text-slate-900">
              {t("nav.explore")}
            </Link>
            <a href="#audiences" className="hover:text-slate-900">
              {t("landing.forProfessionals")}
            </a>
          </nav>
          <div className="flex items-center gap-2">
            <LocaleSwitcher />
            {user ? (
              <>
                <span className="hidden items-center gap-2 sm:flex">
                  <Avatar name={profile?.full_name ?? user.email ?? "U"} size={28} />
                </span>
                <ButtonLink href="/dashboard" size="sm">
                  {t("nav.dashboard")}
                  <ArrowRight className="size-4" />
                </ButtonLink>
              </>
            ) : (
              <>
                <ButtonLink href="/login" variant="ghost" size="sm" className="hidden sm:inline-flex">
                  {t("common.signIn")}
                </ButtonLink>
                <ButtonLink href="/register" size="sm">
                  {t("common.signUp")}
                </ButtonLink>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden">
          <div className="mx-auto grid w-full max-w-6xl items-center gap-12 px-4 py-14 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:py-20">
            <div className="animate-rise">
              <span className="inline-flex items-center gap-2 rounded-full border border-brand-100 bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
                <Sparkles className="size-3.5" />
                {t("landing.badge")}
              </span>
              <h1 className="mt-5 text-4xl font-extrabold leading-[1.08] tracking-tight text-slate-900 sm:text-5xl">
                <span className="block text-brand-600">{t("landing.title1")}</span>
                {t("landing.title2")}
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
                {t("landing.subtitle")}
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <ButtonLink href={user ? "/requests/new" : "/register"} size="lg">
                  {t("landing.ctaPrimary")}
                  <ArrowRight className="size-4" />
                </ButtonLink>
                <ButtonLink href="/explore" variant="secondary" size="lg">
                  <Search className="size-4" />
                  {t("landing.ctaSecondary")}
                </ButtonLink>
              </div>

              <div className="mt-10 grid gap-4 sm:grid-cols-3">
                {[
                  { icon: Zap, title: "landing.feature1Title", desc: "landing.feature1Desc" },
                  { icon: ShieldCheck, title: "landing.feature2Title", desc: "landing.feature2Desc" },
                  { icon: BarChart3, title: "landing.feature3Title", desc: "landing.feature3Desc" },
                ].map((feature) => (
                  <div key={feature.title} className="flex items-start gap-2.5">
                    <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg bg-brand-50 text-brand-600">
                      <feature.icon className="size-4" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{t(feature.title)}</p>
                      <p className="text-xs leading-snug text-slate-500">{t(feature.desc)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-center lg:justify-end">
              <HeroCard />
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="how" className="border-y border-slate-200 bg-white">
          <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6">
            <div className="max-w-2xl">
              <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">
                {t("landing.howTitle")}
              </h2>
              <p className="mt-2 text-slate-600">{t("landing.howSubtitle")}</p>
            </div>
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {steps.map((step, index) => (
                <div key={step.title} className="relative rounded-2xl border border-slate-200 bg-slate-50/60 p-5">
                  <span className="absolute right-4 top-4 text-4xl font-black text-slate-200">
                    {index + 1}
                  </span>
                  <span className="grid size-10 place-items-center rounded-xl bg-white text-brand-600 ring-1 ring-slate-200">
                    <step.icon className="size-5" />
                  </span>
                  <h3 className="mt-4 text-sm font-bold text-slate-900">{t(step.title)}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{t(step.desc)}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Audiences */}
        <section id="audiences" className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6">
          <div className="grid gap-6 lg:grid-cols-2">
            {[
              {
                icon: Users,
                title: "landing.forClients",
                desc: "landing.forClientsDesc",
                bullets: ["landing.clientsBullet1", "landing.clientsBullet2", "landing.clientsBullet3"],
                href: "/register",
                cta: "landing.ctaPrimary",
              },
              {
                icon: Briefcase,
                title: "landing.forProfessionals",
                desc: "landing.forProfessionalsDesc",
                bullets: [
                  "landing.professionalsBullet1",
                  "landing.professionalsBullet2",
                  "landing.professionalsBullet3",
                ],
                href: "/explore",
                cta: "nav.explore",
              },
            ].map((block) => (
              <div key={block.title} className="card p-7">
                <span className="grid size-11 place-items-center rounded-xl bg-brand-50 text-brand-600">
                  <block.icon className="size-5" />
                </span>
                <h3 className="mt-4 text-xl font-bold text-slate-900">{t(block.title)}</h3>
                <p className="mt-2 text-slate-600">{t(block.desc)}</p>
                <ul className="mt-5 space-y-2.5">
                  {block.bullets.map((bullet) => (
                    <li key={bullet} className="flex items-start gap-2 text-sm text-slate-600">
                      <Check className="mt-0.5 size-4 shrink-0 text-brand-600" />
                      {t(bullet)}
                    </li>
                  ))}
                </ul>
                <ButtonLink href={block.href} variant="secondary" size="sm" className="mt-6">
                  {t(block.cta)}
                  <ArrowRight className="size-3.5" />
                </ButtonLink>
              </div>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="mx-auto w-full max-w-6xl px-4 pb-16 sm:px-6">
          <div className="relative overflow-hidden rounded-3xl bg-brand-600 px-6 py-12 text-white sm:px-12">
            <div className="absolute -right-16 -top-16 size-64 rounded-full bg-white/10" />
            <div className="absolute -bottom-24 left-1/3 size-72 rounded-full bg-white/5" />
            <div className="relative max-w-xl">
              <h2 className="text-3xl font-extrabold tracking-tight">{t("landing.ctaTitle")}</h2>
              <p className="mt-2 text-brand-100">{t("landing.ctaSubtitle")}</p>
              <ButtonLink
                href="/register"
                size="lg"
                variant="secondary"
                className="mt-6 bg-white text-brand-700 hover:bg-brand-50"
              >
                {t("landing.ctaButton")}
                <ArrowRight className="size-4" />
              </ButtonLink>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-3 px-4 py-6 text-xs text-slate-500 sm:flex-row sm:px-6">
          <Logo />
          <p>
            © {new Date().getFullYear()} · {t("landing.footerRights")}
          </p>
          <div className="flex items-center gap-3">
            <LocaleSwitcher />
          </div>
        </div>
      </footer>
    </div>
  );
}
