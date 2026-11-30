import type { Metadata } from "next";
import { LOCALES, type Locale } from "@/i18n/content";
import { site } from "@/i18n/site";
import { ogImage, type ImageId } from "@/lib/images";

/** Absolute origin used for canonical, hreflang and Open Graph URLs (build-time env). */
export const SITE_URL = process.env.SITE_URL ?? "http://127.0.0.1:4173";

/** Locale-prefixed href for a site path ("/" or "/projects/" …, always with trailing slash). */
export const href = (locale: Locale, path = "/") => `/${locale}${path}`;

export const otherLocale = (l: Locale): Locale => (l === "en" ? "ar" : "en");

export const localeParams = () => LOCALES.map((locale) => ({ locale }));

/** Shared metadata for every page: title, description, canonical + hreflang, OG, noindex. */
export function pageMeta(
  locale: Locale,
  path: string,
  title: string,
  description: string,
  image: ImageId = "hero_day",
  imageAlt?: string,
): Metadata {
  const og = ogImage(image);
  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    alternates: {
      canonical: href(locale, path),
      languages: { en: href("en", path), ar: href("ar", path), "x-default": href("en", path) },
    },
    openGraph: {
      type: "website",
      siteName: site[locale].nav.home === "Home" ? "Atelier Nawra" : "أتيليه نَوْرة",
      title,
      description,
      url: href(locale, path),
      locale: locale === "ar" ? "ar" : "en",
      images: [{ url: og, width: 1200, height: 630, alt: imageAlt ?? title }],
    },
    twitter: { card: "summary_large_image", title, description, images: [og] },
    icons: { icon: "/favicon.svg" },
    // concept demo: keep out of search indexes until the owner approves publication
    robots: { index: false, follow: false },
  };
}
