import Link from "next/link";
import { notFound } from "next/navigation";
import Picture from "@/components/Picture";
import SiteFrame, { Breadcrumbs, InquiryBand, PageIntro } from "@/components/SiteFrame";
import { formatNumber, isLocale } from "@/i18n/content";
import { site } from "@/i18n/site";
import { localeParams, pageMeta } from "@/lib/site";

export const generateStaticParams = localeParams;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const m = site[locale].meta.studio;
  return pageMeta(locale, "/studio/", m.title, m.description, "detail", site[locale].studio.imageAlt);
}

export default async function Studio({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const s = site[locale];
  const st = s.studio;
  const L = (p: string) => `/${locale}${p}`;
  return (
    <SiteFrame locale={locale}>
      <Breadcrumbs locale={locale} trail={[{ label: s.nav.studio }]} />
      <PageIntro label={st.label} heading={st.heading} intro={st.intro} />
      <div className="wrap-wide page-figure reveal">
        <Picture id="detail" alt={st.imageAlt} sizes="100vw" priority />
        <p className="caption">{s.common.renderNote}</p>
      </div>
      <section className="section" aria-labelledby="principles-title">
        <div className="wrap">
          <h2 id="principles-title" className="h2">
            {st.principlesLabel}
          </h2>
          <ol className="principles principles-4">
            {st.principles.map((p, i) => (
              <li key={p.title} className="reveal">
                <span className="principle-num" aria-hidden="true">
                  {formatNumber(locale, i + 1)}
                </span>
                <h3 className="h3">{p.title}</h3>
                <p>{p.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <section className="section studio" aria-labelledby="name-title">
        <div className="wrap studio-grid">
          <div className="reveal">
            <p className="eyebrow">{st.nameLabel}</p>
            <h2 id="name-title" className="h2">
              {s.nav.home === "Home" ? "Nawra" : "نَوْرة"}
            </h2>
            <p className="lede-sm">{st.name}</p>
          </div>
          <div className="reveal">
            <h2 className="eyebrow">{st.notLabel}</h2>
            <ul className="plain-list">
              {st.not.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
            <p className="studio-links">
              <Link className="link-arrow" href={L("/process/")}>
                {s.nav.process}
              </Link>
              <Link className="link-arrow" href={L("/services/")}>
                {s.nav.services}
              </Link>
            </p>
          </div>
        </div>
      </section>
      <InquiryBand locale={locale} />
    </SiteFrame>
  );
}
