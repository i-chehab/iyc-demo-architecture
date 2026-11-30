import { notFound } from "next/navigation";
import SiteFrame, { Breadcrumbs, InquiryBand, PageIntro } from "@/components/SiteFrame";
import { isLocale } from "@/i18n/content";
import { site } from "@/i18n/site";
import { localeParams, pageMeta } from "@/lib/site";

export const generateStaticParams = localeParams;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const m = site[locale].meta.demo;
  return pageMeta(locale, "/about-this-demo/", m.title, m.description);
}

export default async function AboutDemo({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const s = site[locale];
  const d = s.demo;
  return (
    <SiteFrame locale={locale} disclosure={false}>
      <Breadcrumbs locale={locale} trail={[{ label: d.label }]} />
      <PageIntro label={d.label} heading={d.heading} intro={d.intro} />
      <section className="section-tight" aria-labelledby="page-title">
        <dl className="wrap demo-list">
          {d.sections.map((x) => (
            <div key={x.title}>
              <dt className="h3">{x.title}</dt>
              <dd>{x.body}</dd>
            </div>
          ))}
        </dl>
      </section>
      <InquiryBand locale={locale} />
    </SiteFrame>
  );
}
