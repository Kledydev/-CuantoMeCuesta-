"use client";

import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Briefcase,
  Check,
  Clock,
  ClipboardList,
  FileText,
  Gift,
  HelpCircle,
  MessagesSquare,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
  Wallet,
  X,
  Zap,
} from "lucide-react";
import { useI18n } from "@/i18n/provider";
import { useAuth } from "@/features/auth/AuthProvider";
import { LocaleSwitcher } from "@/components/LocaleSwitcher";
import { Logo } from "@/components/ui/Logo";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Avatar } from "@/components/ui/Avatar";

const CATEGORIES = ["web", "design", "marketing", "home", "tech", "writing", "events", "other"];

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
                  <p className="truncate text-sm font-semibold text-slate-900">{quote.name}</p>
                  <p className="text-xs text-slate-500">
                    {t("quotes.deliveryLabel")}:{" "}
                    {t(quote.days === 1 ? "quotes.day" : "quotes.days", { count: quote.days })}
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

  const aboutPoints = [
    { icon: FileText, title: "landing.aboutPoint1Title", desc: "landing.aboutPoint1Desc" },
    { icon: MessagesSquare, title: "landing.aboutPoint2Title", desc: "landing.aboutPoint2Desc" },
    { icon: BarChart3, title: "landing.aboutPoint3Title", desc: "landing.aboutPoint3Desc" },
  ];

  const benefits = [
    { icon: Clock, title: "landing.benefit1Title", desc: "landing.benefit1Desc" },
    { icon: BarChart3, title: "landing.benefit2Title", desc: "landing.benefit2Desc" },
    { icon: Wallet, title: "landing.benefit3Title", desc: "landing.benefit3Desc" },
    { icon: Users, title: "landing.benefit4Title", desc: "landing.benefit4Desc" },
    { icon: ClipboardList, title: "landing.benefit5Title", desc: "landing.benefit5Desc" },
    { icon: Gift, title: "landing.benefit6Title", desc: "landing.benefit6Desc" },
  ];

  const faqs = [
    { q: "landing.faq1Q", a: "landing.faq1A" },
    { q: "landing.faq2Q", a: "landing.faq2A" },
    { q: "landing.faq3Q", a: "landing.faq3A" },
    { q: "landing.faq4Q", a: "landing.faq4A" },
    { q: "landing.faq5Q", a: "landing.faq5A" },
  ];

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/85 backdrop-blur">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Logo />
          <nav className="hidden items-center gap-7 text-sm font-medium text-slate-600 lg:flex">
            <a href="#about" className="hover:text-slate-900">
              {t("landing.navAbout")}
            </a>
            <a href="#benefits" className="hover:text-slate-900">
              {t("landing.navBenefits")}
            </a>
            <a href="#how" className="hover:text-slate-900">
              {t("landing.howTitle")}
            </a>
            <Link href="/explore" className="hover:text-slate-900">
              {t("nav.explore")}
            </Link>
            <a href="#faq" className="hover:text-slate-900">
              {t("landing.navFaq")}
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
                <ButtonLink
                  href="/login"
                  variant="ghost"
                  size="sm"
                  className="hidden sm:inline-flex"
                >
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
                  {
                    icon: ShieldCheck,
                    title: "landing.feature2Title",
                    desc: "landing.feature2Desc",
                  },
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

        {/* What it is */}
        <section id="about" className="border-y border-slate-200 bg-white">
          <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6">
            <div className="grid items-start gap-12 lg:grid-cols-[1fr_0.95fr]">
              <div className="max-w-xl">
                <p className="text-xs font-bold uppercase tracking-widest text-brand-600">
                  {t("landing.aboutEyebrow")}
                </p>
                <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                  {t("landing.aboutTitle")}
                </h2>
                <p className="mt-4 text-base leading-relaxed text-slate-600">
                  {t("landing.aboutText")}
                </p>
                <p className="mt-3 text-base leading-relaxed text-slate-600">
                  {t("landing.aboutText2")}
                </p>

                <div className="mt-8 grid gap-4">
                  {aboutPoints.map((point) => (
                    <div key={point.title} className="flex items-start gap-3">
                      <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-lg bg-brand-50 text-brand-600">
                        <point.icon className="size-4" />
                      </span>
                      <div>
                        <p className="text-sm font-bold text-slate-900">{t(point.title)}</p>
                        <p className="mt-0.5 text-sm leading-relaxed text-slate-600">
                          {t(point.desc)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid gap-4">
                <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5">
                  <p className="flex items-center gap-2 text-sm font-bold text-slate-700">
                    <span className="grid size-7 place-items-center rounded-full bg-slate-200 text-slate-600">
                      <X className="size-3.5" />
                    </span>
                    {t("landing.problemTitle")}
                  </p>
                  <ul className="mt-4 space-y-3">
                    {["landing.problem1", "landing.problem2", "landing.problem3"].map((key) => (
                      <li
                        key={key}
                        className="flex items-start gap-2 text-sm leading-relaxed text-slate-500"
                      >
                        <span className="mt-0.5 size-1.5 shrink-0 rounded-full bg-slate-300" />
                        {t(key)}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-2xl border border-brand-200 bg-brand-50/50 p-5">
                  <p className="flex items-center gap-2 text-sm font-bold text-brand-800">
                    <span className="grid size-7 place-items-center rounded-full bg-brand-600 text-white">
                      <Check className="size-3.5" />
                    </span>
                    {t("landing.solutionTitle")}
                  </p>
                  <ul className="mt-4 space-y-3">
                    {["landing.solution1", "landing.solution2", "landing.solution3"].map((key) => (
                      <li
                        key={key}
                        className="flex items-start gap-2 text-sm font-medium leading-relaxed text-slate-700"
                      >
                        <Check className="mt-0.5 size-4 shrink-0 text-brand-600" />
                        {t(key)}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Benefits */}
        <section id="benefits" className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-widest text-brand-600">
              {t("landing.benefitsEyebrow")}
            </p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              {t("landing.benefitsTitle")}
            </h2>
            <p className="mt-3 text-base text-slate-600">{t("landing.benefitsSubtitle")}</p>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {benefits.map((benefit) => (
              <div key={benefit.title} className="card p-6 transition-shadow hover:shadow-md">
                <span className="grid size-11 place-items-center rounded-xl bg-brand-50 text-brand-600">
                  <benefit.icon className="size-5" />
                </span>
                <h3 className="mt-4 text-base font-bold text-slate-900">{t(benefit.title)}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{t(benefit.desc)}</p>
              </div>
            ))}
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
                <div
                  key={step.title}
                  className="relative rounded-2xl border border-slate-200 bg-slate-50/60 p-5"
                >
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
                bullets: [
                  "landing.clientsBullet1",
                  "landing.clientsBullet2",
                  "landing.clientsBullet3",
                ],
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

        {/* Categories */}
        <section className="border-y border-slate-200 bg-white">
          <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-xl">
                <p className="text-xs font-bold uppercase tracking-widest text-brand-600">
                  {t("landing.categoriesEyebrow")}
                </p>
                <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900">
                  {t("landing.categoriesTitle")}
                </h2>
                <p className="mt-2 text-slate-600">{t("landing.categoriesSubtitle")}</p>
              </div>
              <ButtonLink href="/explore" variant="secondary" size="md">
                {t("landing.ctaSecondary")}
                <ArrowRight className="size-4" />
              </ButtonLink>
            </div>
            <div className="mt-8 flex flex-wrap gap-2.5">
              {CATEGORIES.map((category) => (
                <span
                  key={category}
                  className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-700"
                >
                  {t(`categories.${category}`)}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6">
          <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-brand-600">
                {t("landing.faqEyebrow")}
              </p>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900">
                {t("landing.faqTitle")}
              </h2>
              <p className="mt-3 flex items-start gap-2 text-sm text-slate-500">
                <HelpCircle className="mt-0.5 size-4 shrink-0 text-brand-600" />
                {t("landing.faqHelp")}
              </p>
            </div>

            <div className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
              {faqs.map((faq) => (
                <details key={faq.q} className="group p-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left">
                    <span className="text-sm font-semibold text-slate-900">{t(faq.q)}</span>
                    <span className="grid size-6 shrink-0 place-items-center rounded-full border border-slate-200 text-slate-500 transition-transform group-open:rotate-45">
                      <span className="text-base leading-none">+</span>
                    </span>
                  </summary>
                  <p className="mt-3 pr-8 text-sm leading-relaxed text-slate-600">{t(faq.a)}</p>
                </details>
              ))}
            </div>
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
        <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
          <div className="flex flex-col items-center justify-between gap-6 md:flex-row">
            <div className="flex flex-col items-center gap-2 md:items-start">
              <Logo />
              <p className="text-xs text-slate-500">{t("landing.footerRights")}</p>
            </div>

            <nav className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm font-medium text-slate-600">
              <a href="#about" className="hover:text-slate-900">
                {t("landing.navAbout")}
              </a>
              <a href="#benefits" className="hover:text-slate-900">
                {t("landing.navBenefits")}
              </a>
              <Link href="/explore" className="hover:text-slate-900">
                {t("nav.explore")}
              </Link>
              <a href="#faq" className="hover:text-slate-900">
                {t("landing.navFaq")}
              </a>
            </nav>

            <LocaleSwitcher />
          </div>
        </div>
      </footer>
    </div>
  );
}
