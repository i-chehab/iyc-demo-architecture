import Link from "next/link";
import EditorialPicture, { AiBadge } from "@/components/EditorialPicture";
import Picture from "@/components/Picture";
import type { Locale } from "@/i18n/content";
import { site } from "@/i18n/site";
import type { ProjectMeta } from "@/data/projects";

export default function ProjectCard({
  locale,
  p,
  size = "md",
  headingLevel = 3,
  priority = false,
}: {
  locale: Locale;
  p: ProjectMeta;
  size?: "lg" | "md";
  headingLevel?: 2 | 3;
  priority?: boolean;
}) {
  const s = site[locale];
  const c = s.projects[p.slug];
  const H = headingLevel === 2 ? "h2" : "h3";
  const hrefP = `/${locale}/projects/${p.slug}/`;
  const sizes = size === "lg" ? "(max-width: 860px) 100vw, 60vw" : "(max-width: 860px) 100vw, 40vw";
  return (
    <article className={`card card-${size}`} data-type={p.type} data-status={p.status}>
      <Link href={hrefP} className="card-media" tabIndex={-1} aria-hidden="true">
        {p.editorial ? (
          <EditorialPicture id={p.editorial} alt="" sizes={sizes} priority={priority} />
        ) : (
          <Picture id={p.lead} alt="" sizes={sizes} priority={priority} />
        )}
      </Link>
      {p.editorial && <AiBadge label={s.common.aiLabel} />}
      <div className="card-body">
        <p className="card-tags">
          <span>{s.types[p.type]}</span>
          <span className={`tag tag-${p.status}`}>{s.statuses[p.status]}</span>
        </p>
        <H className="card-title">
          <Link href={hrefP}>{c.name}</Link>
        </H>
        <p className="card-kicker">{c.kicker}</p>
        <p className="card-summary">{c.summary}</p>
        <span className="card-more" aria-hidden="true">
          {s.common.viewProject}
        </span>
      </div>
    </article>
  );
}
