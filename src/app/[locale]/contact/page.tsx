import { notFound } from "next/navigation";
import BriefPlanner from "@/components/BriefPlanner";
import SiteFrame, { Breadcrumbs, PageIntro } from "@/components/SiteFrame";
import { IYC_URL, isLocale } from "@/i18n/content";
import { site } from "@/i18n/site";
import { localeParams, pageMeta } from "@/lib/site";

export const generateStaticParams = localeParams;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const m = site[locale].meta.contact;
  return pageMeta(locale, "/contact/", m.title, m.description, "terrace");
}

export default async function Contact({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const s = site[locale];
  const c = s.contact;
  return (
    <SiteFrame locale={locale}>
      <Breadcrumbs locale={locale} trail={[{ label: s.nav.contact }]} />
      <PageIntro label={c.label} heading={c.heading} intro={c.intro} />
      <section className="section-tight" aria-labelledby="planner-title">
        <div className="wrap">
          <p className="eyebrow">{c.plannerLabel}</p>
          <h2 id="planner-title" className="h2">
            {c.plannerHeading}
          </h2>
          <p className="lede-sm">{c.plannerIntro}</p>
          <BriefPlanner locale={locale} copy={c} />
        </div>
      </section>
      <section className="section contact-cols" aria-labelledby="prepare-title">
        <div className="wrap studio-grid">
          <div>
            <h2 id="prepare-title" className="h3">
              {c.prepareLabel}
            </h2>
            <ul className="plain-list">
              {c.prepare.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </div>
          <div className="iyc-box">
            <h2 className="h3">{c.demoTitle}</h2>
            <p>{c.demoBody}</p>
            <a className="btn btn-dark btn-lg" href={IYC_URL} target="_blank" rel="noopener noreferrer">
              {s.common.iycCta}
              <span aria-hidden="true" className="ext">
                ↗
              </span>
            </a>
            <p className="caption">{s.common.iycNote}</p>
          </div>
        </div>
      </section>
    </SiteFrame>
  );
}
