import Link from "next/link";
import { notFound } from "next/navigation";
import EditorialPicture, { AiBadge } from "@/components/EditorialPicture";
import Picture from "@/components/Picture";
import SiteFrame, { Breadcrumbs, InquiryBand, PageIntro } from "@/components/SiteFrame";
import { formatNumber, isLocale } from "@/i18n/content";
import { site } from "@/i18n/site";
import { projectBySlug } from "@/data/projects";
import { localeParams, pageMeta } from "@/lib/site";

export const generateStaticParams = localeParams;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const m = site[locale].meta.services;
  return pageMeta(locale, "/services/", m.title, m.description, "living");
}

const IMG = { architecture: "hero_day", landscape: "bustan_hero" } as const;

export default async function Services({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const s = site[locale];
  const sv = s.services;
  return (
    <SiteFrame locale={locale}>
      <Breadcrumbs locale={locale} trail={[{ label: s.nav.services }]} />
      <PageIntro label={sv.label} heading={sv.heading} intro={sv.intro} />
      <nav className="wrap jump" aria-label={sv.label}>
        <ul>
          {sv.items.map((it) => (
            <li key={it.id}>
              <a href={`#${it.id}`}>{it.title}</a>
            </li>
          ))}
        </ul>
      </nav>
      {sv.items.map((it, i) => {
        const p = projectBySlug(it.project)!;
        return (
          <section key={it.id} id={it.id} className="section svc" aria-labelledby={`${it.id}-title`}>
            <div className="wrap-wide svc-grid">
              <div className="svc-media reveal">
                {it.id === "interiors" ? (
                  <figure className="svc-figure">
                    <div className="svc-frame">
                      <EditorialPicture id="living_inspiration" alt={s.editorial.alt.living_inspiration} sizes="(max-width: 860px) 100vw, 45vw" />
                      <AiBadge label={s.common.aiLabel} />
                    </div>
                    <figcaption className="caption">{s.editorial.servicesCaption}</figcaption>
                  </figure>
                ) : (
                  <Picture id={IMG[it.id]} alt="" sizes="(max-width: 860px) 100vw, 45vw" />
                )}
              </div>
              <div className="svc-copy reveal">
                <p className="eyebrow">
                  {formatNumber(locale, i + 1)} — {it.line}
                </p>
                <h2 id={`${it.id}-title`} className="h2">
                  {it.title}
                </h2>
                <p className="lede-sm">{it.body}</p>
                <div className="svc-cols">
                  <div>
                    <h3 className="svc-h">{sv.covers}</h3>
                    <ul className="plain-list">
                      {it.covers.map((c) => (
                        <li key={c}>{c}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h3 className="svc-h">{sv.receive}</h3>
                    <ul className="plain-list">
                      {it.receive.map((c) => (
                        <li key={c}>{c}</li>
                      ))}
                    </ul>
                  </div>
                </div>
                <p>
                  {sv.seeAlso}{" "}
                  <Link className="link-arrow" href={`/${locale}/projects/${p.slug}/`}>
                    {s.projects[p.slug].name}
                  </Link>
                </p>
              </div>
            </div>
          </section>
        );
      })}
      <p className="wrap caption svc-note">{sv.note} {s.common.renderNote}</p>
      <InquiryBand locale={locale} />
    </SiteFrame>
  );
}
