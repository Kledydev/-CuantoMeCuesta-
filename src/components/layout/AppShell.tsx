"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  CheckCircle2,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareQuote,
  PlusCircle,
  Search,
  UserRound,
  X,
} from "lucide-react";
import { useI18n } from "@/i18n/provider";
import { useAuth } from "@/features/auth/AuthProvider";
import { createClient } from "@/lib/supabase/client";
import { LocaleSwitcher } from "@/components/LocaleSwitcher";
import { Logo } from "@/components/ui/Logo";
import { Avatar } from "@/components/ui/Avatar";
import { cn } from "@/lib/utils";

export function AppShell({ children }: { children: React.ReactNode }) {
  const { t } = useI18n();
  const { profile } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const isProfessional = profile?.role === "professional";

  const items = isProfessional
    ? [
        { href: "/dashboard", label: "nav.dashboard", icon: LayoutDashboard },
        { href: "/explore", label: "nav.explore", icon: Search },
        { href: "/quotes", label: "nav.myQuotes", icon: MessageSquareQuote },
        { href: "/profile", label: "nav.profile", icon: UserRound },
      ]
    : [
        { href: "/dashboard", label: "nav.dashboard", icon: LayoutDashboard },
        { href: "/requests/new", label: "nav.newRequest", icon: PlusCircle },
        { href: "/quotes", label: "nav.myQuotes", icon: MessageSquareQuote },
        { href: "/profile", label: "nav.profile", icon: UserRound },
      ];

  async function signOut() {
    setSigningOut(true);
    const supabase = createClient();
    await supabase.auth.signOut();
    router.replace("/");
    router.refresh();
  }

  const initials = profile?.full_name ?? "U";

  const nav = (
    <nav className="flex flex-col gap-1">
      {items.map((item) => {
        const active =
          pathname === item.href ||
          (item.href !== "/dashboard" && pathname.startsWith(item.href));
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setOpen(false)}
            className={cn(
              "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
              active
                ? "bg-brand-50 text-brand-700"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
            )}
          >
            <item.icon className={cn("size-4.5", active ? "text-brand-600" : "text-slate-400")} />
            {t(item.label)}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Mobile top bar */}
      <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur lg:hidden">
        <Logo />
        <div className="flex items-center gap-2">
          <LocaleSwitcher />
          <button
            type="button"
            aria-label={open ? t("common.close") : t("nav.dashboard")}
            onClick={() => setOpen((v) => !v)}
            className="grid size-9 place-items-center rounded-xl border border-slate-200 text-slate-600 focus-ring"
          >
            {open ? <X className="size-4.5" /> : <Menu className="size-4.5" />}
          </button>
        </div>
      </header>

      {open && (
        <div className="border-b border-slate-200 bg-white p-4 lg:hidden">
          {nav}
          <button
            type="button"
            onClick={signOut}
            disabled={signingOut}
            className="mt-2 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100"
          >
            <LogOut className="size-4.5 text-slate-400" />
            {t("common.signOut")}
          </button>
        </div>
      )}

      <div className="mx-auto flex w-full max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:py-8">
        {/* Desktop sidebar */}
        <aside className="sticky top-8 hidden h-[calc(100vh-4rem)] w-60 shrink-0 flex-col lg:flex">
          <div className="card flex flex-1 flex-col p-4">
            <div className="px-1 pb-4">
              <Logo />
            </div>
            {nav}
            <div className="mt-auto space-y-3 border-t border-slate-100 pt-4">
              <div className="flex items-center gap-2.5 px-1">
                <Avatar name={initials} src={profile?.avatar_url} size={34} />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-900">
                    {profile?.full_name}
                  </p>
                  <p className="text-[11px] font-medium uppercase tracking-wide text-brand-600">
                    {t(`common.${profile?.role ?? "client"}`)}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={signOut}
                disabled={signingOut}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
              >
                <LogOut className="size-4 text-slate-400" />
                {t("common.signOut")}
              </button>
            </div>
          </div>
        </aside>

        <main className="min-w-0 flex-1">
          <div className="mb-4 hidden items-center justify-end lg:flex">
            <LocaleSwitcher />
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}

export function VerifiedPill() {
  return (
    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600">
      <CheckCircle2 className="size-3.5" /> Verified
    </span>
  );
}
