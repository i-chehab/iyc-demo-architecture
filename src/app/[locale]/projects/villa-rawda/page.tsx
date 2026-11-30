import { notFound } from "next/navigation";
import SiteFrame, { Breadcrumbs, InquiryBand } from "@/components/SiteFrame";
import VillaRawda from "@/components/project/VillaRawda";
import { Related } from "@/components/project/Related";
import { dictionaries, isLocale } from "@/i18n/content";
import { site } from "@/i18n/site";
import { projectBySlug } from "@/data/projects";
import { localeParams, pageMeta } from "@/lib/site";

export const generateStaticParams = localeParams;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = dictionaries[locale];
  return pageMeta(locale, "/projects/villa-rawda/", t.meta.title, t.meta.description, "hero_day", t.meta.ogAlt);
}

export default async function VillaRawdaPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const s = site[locale];
  return (
    <SiteFrame locale={locale} disclosure={false}>
      <Breadcrumbs locale={locale} trail={[{ label: s.nav.projects, href: `/${locale}/projects/` }, { label: s.projects["villa-rawda"].name }]} />
      <VillaRawda locale={locale} />
      <Related locale={locale} p={projectBySlug("villa-rawda")!} />
      <InquiryBand locale={locale} />
    </SiteFrame>
  );
}
