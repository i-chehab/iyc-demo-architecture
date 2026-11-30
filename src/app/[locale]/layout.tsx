import type { Viewport } from "next";
import { notFound } from "next/navigation";
import "../globals.css";
import { fontVars } from "@/lib/fonts";
import { dirOf, isLocale } from "@/i18n/content";
import { localeParams } from "@/lib/site";

export const generateStaticParams = localeParams;

export const dynamicParams = false;

export const viewport: Viewport = {
  themeColor: "#f3eee6",
  width: "device-width",
  initialScale: 1,
};

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return (
    <html lang={locale} dir={dirOf(locale)} className={fontVars}>
      <body>{children}</body>
    </html>
  );
}
