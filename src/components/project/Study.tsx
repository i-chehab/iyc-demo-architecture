import EditorialPicture, { AiBadge } from "@/components/EditorialPicture";
import Gallery from "@/components/Gallery";
import Picture from "@/components/Picture";
import { formatNumber } from "@/i18n/format";
import type { Locale } from "@/i18n/content";
import { site } from "@/i18n/site";
import type { ProjectMeta } from "@/data/projects";
import { galleryLabels } from "./Related";

/** Concept study page body (Dar Sahel, Bustan Pavilion): no 3D, no plan. */
export default function Study({ locale, p }: { locale: Locale; p: ProjectMeta }) {
  const s = site[locale];
  const c = s.projects[p.slug];
  const lead = c.captions[p.lead]!;
  return (
    <>
      <section className={`hero study-hero${p.editorial ? " study-hero--editorial" : ""}`} aria-labelledby="hero-title">
        <div className="hero-media">
          {p.editorial ? (
            <>
              <EditorialPicture id={p.editorial} alt={s.editorial.alt[p.editorial]} sizes="100vw" priority />
              <AiBadge label={s.common.aiLabel} />
            </>
          ) : (
            <Picture id={p.lead} alt={lead.caption} sizes="100vw" priority />
          )}
        </div>
        <div className="hero-copy wrap-wide">
          <p className="eyebrow hero-kicker">{c.kicker}</p>
          <h1 id="hero-title" className="display display-study">
            {c.name}
          </h1>
          <p className="hero-lede">{c.summary}</p>
          <p className="hero-tags">
            <span>{s.types[p.type]}</span>
            <span className={`tag tag-${p.status}`}>{s.statuses[p.status]}</span>
          </p>
        </div>
        <p className="hero-caption wrap-wide caption">
          {p.editorial ? (
            s.editorial.studyCaption
          ) : (
            <>
              {s.common.figure} 01 — {lead.title}. {s.common.renderNote}
            </>
          )}
        </p>
      </section>

      <section className="section project" aria-labelledby="context-title">
        <div className="wrap study-grid">
          <div className="reveal">
            <p className="eyebrow">{s.project.context}</p>
            <h2 id="context-title" className="h2">
              {c.setting}
            </h2>
          </div>
          <div className="study-body reveal">
            {c.context.map((t) => (
              <p key={t}>{t}</p>
            ))}
          </div>
        </div>
        <div className="wrap">
          <h2 className="eyebrow intent-label">{s.project.intent}</h2>
          <ol className="principles">
            {c.intent.map((it, i) => (
              <li key={it.title} className="reveal">
                <span className="principle-num" aria-hidden="true">
                  {formatNumber(locale, i + 1)}
                </span>
                <h3 className="h3">{it.title}</h3>
                <p>{it.body}</p>
              </li>
            ))}
          </ol>
          <div className="facts-block reveal">
            <h2 className="eyebrow">{s.project.figures}</h2>
            <dl className="facts">
              {c.figures.map((fg) => (
                <div key={fg.k}>
                  <dt>{fg.k}</dt>
                  <dd>
                    <bdi>{fg.v}</bdi>
                  </dd>
                </div>
              ))}
            </dl>
            <p className="caption">
              {c.figuresNote} {s.project.noPlan}
            </p>
          </div>
        </div>
      </section>

      <Gallery
        locale={locale}
        label={s.project.gallery}
        heading={c.name}
        intro={s.project.galleryIntro}
        note={s.common.renderNote}
        labels={galleryLabels(locale)}
        items={p.images.map((id) => ({ id, ...c.captions[id]! }))}
      />
    </>
  );
}

