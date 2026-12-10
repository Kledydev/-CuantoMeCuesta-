import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import { getLocale } from "@/i18n/server";
import { I18nProvider } from "@/i18n/provider";
import { AuthProvider } from "@/features/auth/AuthProvider";
import { getAccount } from "@/features/auth/queries";

const geist = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://cuantomecuesta-mvp.vercel.app";
const siteName = "¿CuántoMeCuesta?";
const siteDescription =
  "Publica tu necesidad, recibe cotizaciones de profesionales y compara precios, propuestas y tiempos de entrega en un solo lugar.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${siteName} — Encuentra el mejor precio para tus servicios`,
    template: `%s · ${siteName}`,
  },
  description: siteDescription,
  applicationName: siteName,
  category: "business",
  keywords: [
    "marketplace de servicios",
    "cotizaciones",
    "presupuestos",
    "profesionales",
    "Manta",
    "Ecuador",
    "freelancers",
    "servicios locales",
  ],
  authors: [{ name: "¿CuántoMeCuesta?" }],
  openGraph: {
    type: "website",
    locale: "es_EC",
    alternateLocale: ["en_US"],
    url: "/",
    siteName,
    title: `${siteName} — Encuentra el mejor precio para tus servicios`,
    description: siteDescription,
  },
  twitter: {
    card: "summary",
    title: `${siteName} — Encuentra el mejor precio para tus servicios`,
    description: siteDescription,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const locale = await getLocale();
  const account = await getAccount().catch(() => null);

  return (
    <html lang={locale} className={`${geist.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-slate-50 text-slate-900">
        <I18nProvider initialLocale={locale}>
          <AuthProvider user={account?.user ?? null} profile={account?.profile ?? null}>
            {children}
          </AuthProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
