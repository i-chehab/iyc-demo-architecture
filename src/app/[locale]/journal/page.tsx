import Link from "next/link";
import { notFound } from "next/navigation";
import Picture from "@/components/Picture";
import SiteFrame, { Breadcrumbs, PageIntro } from "@/components/SiteFrame";
import { ARTICLE_SLUGS } from "@/data/projects";
import { isLocale } from "@/i18n/content";
import { site } from "@/i18n/site";
import { localeParams, pageMeta } from "@/lib/site";

export const generateStaticParams = localeParams;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const m = site[locale].meta.journal;
  return pageMeta(locale, "/journal/", m.title, m.description, "courtyard");
}

export default async function Journal({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const s = site[locale];
  const j = s.journal;
  return (
    <SiteFrame locale={locale}>
      <Breadcrumbs locale={locale} trail={[{ label: s.nav.journal }]} />
      <PageIntro label={j.label} heading={j.heading} intro={j.intro} />
      <section className="section-tight" aria-labelledby="page-title">
        <ul className="wrap-wide journal-list">
          {ARTICLE_SLUGS.map((a, i) => {
            const ar = j.articles[a];
            const hrefA = `/${locale}/journal/${a}/`;
            return (
              <li key={a} className="journal-item reveal">
                <Link href={hrefA} className="card-media" tabIndex={-1} aria-hidden="true">
                  <Picture id={ar.lead} alt="" sizes="(max-width: 860px) 100vw, 50vw" priority={i === 0} />
                </Link>
                <div>
                  <p className="card-tags">
                    <span>{ar.kicker}</span>
                    <span>
                      {ar.readTime} {s.common.min}
                    </span>
                  </p>
                  <h2 className="h2">
                    <Link href={hrefA}>{ar.title}</Link>
                  </h2>
                  <p className="lede-sm">{ar.dek}</p>
                  <Link className="link-arrow" href={hrefA} aria-label={`${s.common.readArticle}: ${ar.title}`}>
                    {s.common.readArticle}
                  </Link>
                </div>
              </li>
            );
          })}
        </ul>
      </section>
    </SiteFrame>
  );
}
