import Link from "next/link";
import { notFound } from "next/navigation";
import Picture from "@/components/Picture";
import ProjectCard from "@/components/ProjectCard";
import SiteFrame, { Breadcrumbs } from "@/components/SiteFrame";
import { ARTICLE_SLUGS, projectBySlug, type ArticleSlug } from "@/data/projects";
import { LOCALES, isLocale } from "@/i18n/content";
import { site } from "@/i18n/site";
import { pageMeta } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALES.flatMap((locale) => ARTICLE_SLUGS.map((slug) => ({ locale, slug })));
}

const isArticle = (s: string): s is ArticleSlug => (ARTICLE_SLUGS as readonly string[]).includes(s);

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  if (!isLocale(locale) || !isArticle(slug)) return {};
  const a = site[locale].journal.articles[slug];
  return pageMeta(locale, `/journal/${slug}/`, `${a.title} — ${site[locale].nav.journal}`, a.dek, a.lead, a.leadAlt);
}

export default async function Article({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  if (!isLocale(locale) || !isArticle(slug)) notFound();
  const s = site[locale];
  const a = s.journal.articles[slug];
  const other = ARTICLE_SLUGS.find((x) => x !== slug)!;
  const oa = s.journal.articles[other];
  return (
    <SiteFrame locale={locale}>
      <Breadcrumbs locale={locale} trail={[{ label: s.nav.journal, href: `/${locale}/journal/` }, { label: a.title }]} />
      <article className="article" aria-labelledby="page-title">
        <header className="article-head wrap">
          <p className="eyebrow">
            {a.kicker} · {a.readTime} {s.common.min}
          </p>
          <h1 id="page-title" className="page-title">
            {a.title}
          </h1>
          <p className="page-lede">{a.dek}</p>
        </header>
        <figure className="wrap-wide article-lead">
          <Picture id={a.lead} alt={a.leadAlt} sizes="100vw" priority />
          <figcaption className="caption">{a.figCaptions[a.lead]}</figcaption>
        </figure>
        <div className="prose">
          {a.body.map((b, i) => {
            if (b.t === "h") return <h2 key={i}>{b.text}</h2>;
            if (b.t === "q")
              return (
                <blockquote key={i}>
                  <p>{b.text}</p>
                </blockquote>
              );
            if (b.t === "img" && b.img)
              return b.img === a.lead ? null : (
                <figure key={i} className="prose-fig">
                  <Picture id={b.img} alt={a.figCaptions[b.img] ?? ""} sizes="(max-width: 860px) 100vw, 760px" />
                  <figcaption className="caption">{a.figCaptions[b.img]}</figcaption>
                </figure>
              );
            return <p key={i}>{b.text}</p>;
          })}
          <p className="caption article-note">{s.journal.intro}</p>
        </div>
      </article>
      <section className="section related" aria-labelledby="related-title">
        <div className="wrap-wide section-head">
          <h2 id="related-title" className="h2">
            {s.common.related}
          </h2>
        </div>
        <div className="wrap-wide related-grid">
          <div className="reveal">
            <ProjectCard locale={locale} p={projectBySlug(a.relatedProject)!} />
          </div>
          <article className="article-card reveal">
            <Link href={`/${locale}/journal/${other}/`} className="card-media" tabIndex={-1} aria-hidden="true">
              <Picture id={oa.lead} alt="" sizes="(max-width: 860px) 100vw, 45vw" />
            </Link>
            <p className="card-tags">
              <span>{oa.kicker}</span>
            </p>
            <h3 className="card-title">
              <Link href={`/${locale}/journal/${other}/`}>{oa.title}</Link>
            </h3>
            <p className="card-summary">{oa.dek}</p>
          </article>
        </div>
        <p className="wrap-wide">
          <Link className="link-arrow" href={`/${locale}/journal/`}>
            {s.journal.back}
          </Link>
        </p>
      </section>
    </SiteFrame>
  );
}
