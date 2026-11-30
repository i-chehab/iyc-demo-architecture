import { notFound } from "next/navigation";
import SiteFrame, { Breadcrumbs, InquiryBand } from "@/components/SiteFrame";
import Study from "@/components/project/Study";
import { Related } from "@/components/project/Related";
import { LOCALES, dictionaries, isLocale } from "@/i18n/content";
import { site } from "@/i18n/site";
import { PROJECTS, projectBySlug } from "@/data/projects";
import { pageMeta } from "@/lib/site";

/** Concept study pages. Villa Rawda has its own route (projects/villa-rawda/) so that the 3D
 * explorer code is only bundled there. */
export const dynamicParams = false;

const STUDIES = PROJECTS.filter((p) => p.status === "study");

export function generateStaticParams() {
  return LOCALES.flatMap((locale) => STUDIES.map((p) => ({ locale, slug: p.slug })));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  const p = projectBySlug(slug);
  if (!isLocale(locale) || !p || p.status !== "study") return {};
  const c = site[locale].projects[p.slug];
  const brand = dictionaries[locale].brand.name;
  return pageMeta(locale, `/projects/${p.slug}/`, `${c.name} — ${brand}`, `${c.summary} ${site[locale].common.renderNote}`, p.lead, c.captions[p.lead]?.caption);
}

export default async function StudyPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  const p = projectBySlug(slug);
  if (!isLocale(locale) || !p || p.status !== "study") notFound();
  const s = site[locale];
  return (
    <SiteFrame locale={locale}>
      <Breadcrumbs locale={locale} trail={[{ label: s.nav.projects, href: `/${locale}/projects/` }, { label: s.projects[p.slug].name }]} />
      <Study locale={locale} p={p} />
      <Related locale={locale} p={p} />
      <InquiryBand locale={locale} />
    </SiteFrame>
  );
}
