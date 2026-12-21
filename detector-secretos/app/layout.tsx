import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import Link from "next/link";
import { config } from "@/site.config";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#4f46e5" };

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: config.title,
  description: config.description,
  keywords: config.keywords,
  alternates: { canonical: "/" },
  openGraph: {
    title: config.title,
    description: config.description,
    url: SITE_URL,
    siteName: config.siteName,
    locale: "es_AR",
    type: "website",
  },
  twitter: { card: "summary", title: config.title, description: config.description },
  verification: process.env.NEXT_PUBLIC_GSC_VERIFICATION
    ? { google: process.env.NEXT_PUBLIC_GSC_VERIFICATION }
    : undefined,
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-AR">
      <body>
        <header className="border-b border-slate-200 bg-white">
          <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3">
            <Link href="/" className="font-semibold text-slate-900">
              {config.siteName}
            </Link>
            <span className="text-xs text-slate-500">Gratis · sin registro</span>
          </div>
        </header>
        <main className="mx-auto max-w-3xl px-4 py-8">{children}</main>
        <footer className="mx-auto max-w-3xl px-4 pb-10 pt-4 text-xs text-slate-500">
          <p>{config.disclaimer}</p>
          <p className="mt-2">
            <Link href="/privacidad" className="underline">
              Política de privacidad
            </Link>
          </p>
        </footer>
        <Analytics />
      </body>
    </html>
  );
}
