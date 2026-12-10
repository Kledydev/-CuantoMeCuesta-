import Link from "next/link";
import { Compass, Home } from "lucide-react";
import { getLocale } from "@/i18n/server";
import { translate } from "@/i18n";
import { Logo } from "@/components/ui/Logo";
import { ButtonLink } from "@/components/ui/Button";

export default async function NotFound() {
  const locale = await getLocale();
  const t = (key: string) => translate(locale, key);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center px-4 sm:px-6">
          <Logo />
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-16">
        <div className="w-full max-w-lg text-center">
          <p className="text-7xl font-black tracking-tight text-brand-600">404</p>
          <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-slate-900">
            {t("notFound.title")}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            {t("notFound.subtitle")}
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <ButtonLink href="/" size="md">
              <Home className="size-4" />
              {t("notFound.home")}
            </ButtonLink>
            <ButtonLink href="/explore" variant="secondary" size="md">
              <Compass className="size-4" />
              {t("notFound.explore")}
            </ButtonLink>
          </div>
          <p className="mt-8 text-xs text-slate-400">
            <Link href="/login" className="font-medium text-slate-500 hover:text-slate-700">
              {t("common.signIn")}
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
