import { notFound } from "next/navigation";
import ProjectCard from "@/components/ProjectCard";
import ProjectFilter from "@/components/ProjectFilter";
import SiteFrame, { Breadcrumbs, InquiryBand, PageIntro } from "@/components/SiteFrame";
import { PROJECTS } from "@/data/projects";
import { isLocale } from "@/i18n/content";
import { site } from "@/i18n/site";
import { localeParams, pageMeta } from "@/lib/site";

export const generateStaticParams = localeParams;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const m = site[locale].meta.projects;
  return pageMeta(locale, "/projects/", m.title, m.description, "hero_day");
}

export default async function ProjectsIndex({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const s = site[locale];
  const sp = s.projectsPage;
  return (
    <SiteFrame locale={locale}>
      <Breadcrumbs locale={locale} trail={[{ label: s.nav.projects }]} />
      <PageIntro label={sp.label} heading={sp.heading} intro={sp.intro} />
      <section className="section-tight" aria-labelledby="page-title">
        <ProjectFilter locale={locale} labels={{ ...sp, types: s.types, statuses: s.statuses }}>
          <ul className="project-list wrap-wide">
            {PROJECTS.map((p, i) => (
              <li key={p.slug} data-slug={p.slug}>
                <ProjectCard locale={locale} p={p} size={i === 0 ? "lg" : "md"} headingLevel={2} priority={i === 0} />
              </li>
            ))}
          </ul>
        </ProjectFilter>
        <p className="wrap-wide caption">
          {sp.note} {s.common.renderNote}
        </p>
      </section>
      <InquiryBand locale={locale} />
    </SiteFrame>
  );
}
