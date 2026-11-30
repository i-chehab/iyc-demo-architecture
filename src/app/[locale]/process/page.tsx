import Link from "next/link";
import { notFound } from "next/navigation";
import SiteFrame, { Breadcrumbs, InquiryBand, PageIntro } from "@/components/SiteFrame";
import { formatNumber, isLocale } from "@/i18n/content";
import { site } from "@/i18n/site";
import { localeParams, pageMeta } from "@/lib/site";

export const generateStaticParams = localeParams;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const m = site[locale].meta.process;
  return pageMeta(locale, "/process/", m.title, m.description, "aerial");
}

export default async function Process({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const s = site[locale];
  const pr = s.process;
  return (
    <SiteFrame locale={locale}>
      <Breadcrumbs locale={locale} trail={[{ label: s.nav.process }]} />
      <PageIntro label={pr.label} heading={pr.heading} intro={pr.intro} />
      <section className="section-tight" aria-labelledby="page-title">
        <ol className="wrap stages">
          {pr.stages.map((st, i) => (
            <li key={st.title} className="stage-item reveal">
              <span className="stage-num" aria-hidden="true">
                {formatNumber(locale, i + 1).padStart(2, locale === "ar" ? "٠" : "0")}
              </span>
              <div className="stage-main">
                <h2 className="h3">{st.title}</h2>
                <p>{st.body}</p>
              </div>
              <div className="stage-out">
                <h3 className="svc-h">{pr.outputsLabel}</h3>
                <ul className="plain-list">
                  {st.outputs.map((o) => (
                    <li key={o}>{o}</li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ol>
      </section>
      <section className="section faq" aria-labelledby="faq-title">
        <div className="wrap faq-grid">
          <h2 id="faq-title" className="h2">
            {pr.faqLabel}
          </h2>
          <div>
            {pr.faq.map((q) => (
              <details key={q.q} className="faq-item">
                <summary>{q.q}</summary>
                <p>{q.a}</p>
              </details>
            ))}
            <p className="studio-links">
              <Link className="link-arrow" href={`/${locale}/services/`}>
                {s.nav.services}
              </Link>
              <Link className="link-arrow" href={`/${locale}/projects/villa-rawda/#explore`}>
                {s.project.exploreCta}
              </Link>
            </p>
          </div>
        </div>
      </section>
      <InquiryBand locale={locale} />
    </SiteFrame>
  );
}
