import Link from "next/link";
import { notFound } from "next/navigation";
import EditorialPicture, { AiBadge } from "@/components/EditorialPicture";
import Picture from "@/components/Picture";
import ProjectCard from "@/components/ProjectCard";
import SiteFrame, { InquiryBand } from "@/components/SiteFrame";
import { ARTICLE_SLUGS, PROJECTS } from "@/data/projects";
import { dictionaries, formatNumber, isLocale } from "@/i18n/content";
import { site } from "@/i18n/site";
import { localeParams, pageMeta } from "@/lib/site";

export const generateStaticParams = localeParams;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const m = site[locale].meta.home;
  return pageMeta(locale, "/", m.title, m.description, "terrace", site[locale].home.heroAlt);
}

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = dictionaries[locale];
  const s = site[locale];
  const h = s.home;
  const f = (n: number) => formatNumber(locale, n);
  const L = (p: string) => `/${locale}${p}`;
  const [lead, ...rest] = PROJECTS;

  return (
    <SiteFrame locale={locale} disclosure={false}>
      {/* ---------------------------------------------------------- hero */}
      <section className="hero home-hero" aria-labelledby="hero-title">
        <div className="hero-media">
          <EditorialPicture id="hero_day_inspiration" alt={s.editorial.alt.hero_day_inspiration} sizes="100vw" priority />
          <AiBadge label={s.common.aiLabel} />
        </div>
        <div className="hero-copy wrap-wide">
          <p className="eyebrow hero-kicker">{h.kicker}</p>
          <h1 id="hero-title" className="display display-home">
            {h.title}
          </h1>
          <p className="hero-lede">{h.lede}</p>
          <div className="hero-ctas">
            <Link className="btn btn-dark" href={L("/projects/villa-rawda/")}>
              {s.common.viewProject}: {s.projects["villa-rawda"].name}
            </Link>
            <Link className="btn btn-outline" href={L("/projects/")}>
              {s.common.allProjects}
            </Link>
          </div>
        </div>
        <p className="hero-caption wrap-wide caption">{s.editorial.homeCaption}</p>
      </section>

      <aside className="disclaimer" aria-label={t.badge}>
        <div className="wrap-wide disclaimer-row">
          <span className="badge">{t.badge}</span>
          <p>{t.disclaimer}</p>
        </div>
      </aside>

      {/* ---------------------------------------------------------- intro */}
      <section className="section intro" aria-label={t.brand.name}>
        <div className="wrap intro-grid reveal">
          <p className="intro-statement">{h.intro}</p>
          <Link className="link-arrow" href={L("/studio/")}>
            {h.introLink}
          </Link>
        </div>
      </section>

      {/* ---------------------------------------------------------- works */}
      <section className="section works" aria-labelledby="works-title">
        <div className="wrap-wide section-head head-row">
          <div>
            <p className="eyebrow">{h.worksLabel}</p>
            <h2 id="works-title" className="h2">
              {h.worksHeading}
            </h2>
          </div>
          <Link className="link-arrow" href={L("/projects/")}>
            {s.common.allProjects}
          </Link>
        </div>
        <div className="wrap-wide works-grid">
          <div className="reveal">
            <ProjectCard locale={locale} p={lead} size="lg" />
          </div>
          <div className="works-side">
            {rest.map((p) => (
              <div key={p.slug} className="reveal">
                <ProjectCard locale={locale} p={p} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------- signature: the explorable model */}
      <section className="section signature" aria-labelledby="sig-title">
        <div className="wrap-wide sig-grid">
          <Link href={L("/projects/villa-rawda/#explore")} className="sig-media reveal" aria-label={h.signatureCta}>
            <Picture id="aerial" alt="" sizes="(max-width: 860px) 100vw, 58vw" />
            <span className="sig-badge" aria-hidden="true">
              3D
            </span>
          </Link>
          <div className="sig-copy reveal">
            <p className="eyebrow">{h.signatureLabel}</p>
            <h2 id="sig-title" className="h2">
              {h.signatureHeading}
            </h2>
            <p className="lede-sm">{h.signatureBody}</p>
            <ul className="sig-points">
              {h.signaturePoints.map((pt) => (
                <li key={pt}>{pt}</li>
              ))}
            </ul>
            <Link className="btn btn-light" href={L("/projects/villa-rawda/#explore")}>
              {h.signatureCta}
            </Link>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------- approach */}
      <section className="section approach" aria-labelledby="approach-title">
        <div className="wrap">
          <div className="section-head head-row">
            <div>
              <p className="eyebrow">{h.approachLabel}</p>
              <h2 id="approach-title" className="h2">
                {h.approachHeading}
              </h2>
            </div>
            <Link className="link-arrow" href={L("/process/")}>
              {h.approachLink}
            </Link>
          </div>
          <ol className="principles">
            {h.approach.map((p, i) => (
              <li key={p.title} className="reveal">
                <span className="principle-num" aria-hidden="true">
                  {f(i + 1)}
                </span>
                <h3 className="h3">{p.title}</h3>
                <p>{p.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ---------------------------------------------------------- services */}
      <section className="section services-band" aria-labelledby="services-title">
        <div className="wrap">
          <div className="section-head head-row">
            <div>
              <p className="eyebrow">{h.servicesLabel}</p>
              <h2 id="services-title" className="h2">
                {h.servicesHeading}
              </h2>
            </div>
            <Link className="link-arrow" href={L("/services/")}>
              {h.servicesLink}
            </Link>
          </div>
          <ul className="svc-list">
            {s.services.items.map((it, i) => (
              <li key={it.id} className="reveal">
                <Link href={L(`/services/#${it.id}`)} className="svc-link">
                  <span className="svc-num" aria-hidden="true">
                    {f(i + 1)}
                  </span>
                  <span className="svc-title">{it.title}</span>
                  <span className="svc-line">{it.line}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------------------------------------------------------- materials */}
      <section className="section materials" aria-labelledby="materials-title">
        <div className="wrap-wide mat-grid">
          <div className="mat-media reveal">
            <Picture id="detail" alt={t.gallery.items.detail.caption} sizes="(max-width: 860px) 100vw, 50vw" />
          </div>
          <div className="mat-copy reveal">
            <p className="eyebrow">{h.materialsLabel}</p>
            <h2 id="materials-title" className="h2">
              {h.materialsHeading}
            </h2>
            <p className="lede-sm">{h.materialsBody}</p>
            <ul className="swatches swatches-compact">
              {t.materials.items.map((m) => (
                <li key={m.name} className="swatch" style={{ "--sw": m.color } as React.CSSProperties}>
                  <span className="swatch-chip" aria-hidden="true" />
                  <span className="swatch-name">{m.name}</span>
                  <span className="swatch-note">{m.note}</span>
                </li>
              ))}
            </ul>
            <Link className="link-arrow" href={L("/journal/five-materials/")}>
              {h.materialsLink}
            </Link>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------- journal */}
      <section className="section journal-band" aria-labelledby="journal-title">
        <div className="wrap-wide">
          <div className="section-head head-row">
            <div>
              <p className="eyebrow">{h.journalLabel}</p>
              <h2 id="journal-title" className="h2">
                {h.journalHeading}
              </h2>
            </div>
            <Link className="link-arrow" href={L("/journal/")}>
              {s.journal.back}
            </Link>
          </div>
          <div className="article-grid">
            {ARTICLE_SLUGS.map((a) => {
              const ar = s.journal.articles[a];
              return (
                <article key={a} className="article-card reveal">
                  <Link href={L(`/journal/${a}/`)} className="card-media" tabIndex={-1} aria-hidden="true">
                    <Picture id={ar.lead} alt="" sizes="(max-width: 860px) 100vw, 45vw" />
                  </Link>
                  <p className="card-tags">
                    <span>{ar.kicker}</span>
                    <span>
                      {ar.readTime} {s.common.min}
                    </span>
                  </p>
                  <h3 className="card-title">
                    <Link href={L(`/journal/${a}/`)}>{ar.title}</Link>
                  </h3>
                  <p className="card-summary">{ar.dek}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <InquiryBand locale={locale} />
    </SiteFrame>
  );
}
