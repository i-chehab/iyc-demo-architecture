import Link from "next/link";
import ProjectCard from "@/components/ProjectCard";
import { dictionaries, type Locale } from "@/i18n/content";
import { site } from "@/i18n/site";
import { projectBySlug, type ProjectMeta } from "@/data/projects";

export const galleryLabels = (locale: Locale) => {
  const { open, close, prev, next } = dictionaries[locale].gallery;
  return { open, close, prev, next };
};

export function Related({ locale, p }: { locale: Locale; p: ProjectMeta }) {
  const s = site[locale];
  return (
    <section className="section related" aria-labelledby="related-title">
      <div className="wrap-wide section-head head-row">
        <h2 id="related-title" className="h2">
          {s.common.relatedWorks}
        </h2>
        <Link className="link-arrow" href={`/${locale}/projects/`}>
          {s.common.allProjects}
        </Link>
      </div>
      <div className="wrap-wide related-grid">
        {p.related.map((r) => (
          <div key={r} className="reveal">
            <ProjectCard locale={locale} p={projectBySlug(r)!} />
          </div>
        ))}
      </div>
    </section>
  );
}

