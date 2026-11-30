import Link from "next/link";
import Header from "@/components/Header";
import Reveal from "@/components/Reveal";
import { IYC_URL, dictionaries, type Locale } from "@/i18n/content";
import { site } from "@/i18n/site";
import { PROJECTS, ARTICLE_SLUGS } from "@/data/projects";

/** Common page chrome: skip link, header, disclosure strip, <main>, footer. */
export default function SiteFrame({
  locale,
  children,
  disclosure = true,
}: {
  locale: Locale;
  children: React.ReactNode;
  disclosure?: boolean;
}) {
  const t = dictionaries[locale];
  const s = site[locale];
  const h = (p: string) => `/${locale}${p}`;
  return (
    <>
      <a className="skip" href="#main">
        {t.skip}
      </a>
      <Header
        locale={locale}
        labels={{ brand: t.brand.name, badge: t.badge, switchLabel: t.switchTo.label, switchLang: t.switchTo.lang, nav: s.nav }}
      />
      <main id="main" tabIndex={-1}>
        {children}
      </main>
      {disclosure && (
        <aside className="disclaimer" aria-label={t.badge}>
          <div className="wrap-wide disclaimer-row">
            <span className="badge">{t.badge}</span>
            <p>
              {t.disclaimer} <Link href={h("/about-this-demo/")}>{s.footer.demo}</Link>
            </p>
          </div>
        </aside>
      )}
      <footer className="site-footer">
        <div className="wrap-wide footer-top">
          <div className="footer-brand">
            <p className="footer-name">{t.brand.name}</p>
            <p className="footer-line">{s.footer.tagline}</p>
            <a className="btn btn-ghost-light" href={IYC_URL} target="_blank" rel="noopener noreferrer">
              {s.common.iycCta}
              <span aria-hidden="true" className="ext">
                ↗
              </span>
            </a>
          </div>
          <nav className="footer-nav" aria-label={s.footer.navLabel}>
            <div>
              <h2 className="footer-h">{s.footer.work}</h2>
              <ul>
                <li>
                  <Link href={h("/projects/")}>{s.common.allProjects}</Link>
                </li>
                {PROJECTS.map((p) => (
                  <li key={p.slug}>
                    <Link href={h(`/projects/${p.slug}/`)}>{s.projects[p.slug].name}</Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="footer-h">{s.footer.studioCol}</h2>
              <ul>
                <li>
                  <Link href={h("/studio/")}>{s.nav.studio}</Link>
                </li>
                <li>
                  <Link href={h("/services/")}>{s.nav.services}</Link>
                </li>
                <li>
                  <Link href={h("/process/")}>{s.nav.process}</Link>
                </li>
                <li>
                  <Link href={h("/about-this-demo/")}>{s.footer.demo}</Link>
                </li>
              </ul>
            </div>
            <div>
              <h2 className="footer-h">{s.footer.journalCol}</h2>
              <ul>
                <li>
                  <Link href={h("/journal/")}>{s.journal.back}</Link>
                </li>
                {ARTICLE_SLUGS.map((a) => (
                  <li key={a}>
                    <Link href={h(`/journal/${a}/`)}>{s.journal.articles[a].title}</Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="footer-h">{s.footer.contactCol}</h2>
              <ul>
                <li>
                  <Link href={h("/contact/")}>{s.common.contactCta}</Link>
                </li>
                <li>
                  <a href={`/${t.switchTo.lang}/`} hrefLang={t.switchTo.lang} lang={t.switchTo.lang}>
                    {t.switchTo.label}
                  </a>
                </li>
              </ul>
            </div>
          </nav>
        </div>
        <div className="wrap-wide footer-bottom">
          <p className="caption">{s.footer.legal}</p>
          <p className="caption">{s.footer.privacy}</p>
          <a href="#main" className="link-arrow up">
            {s.footer.top}
          </a>
        </div>
      </footer>
      <Reveal />
    </>
  );
}

export function Breadcrumbs({ locale, trail }: { locale: Locale; trail: { label: string; href?: string }[] }) {
  const s = site[locale];
  return (
    <nav aria-label={s.nav.breadcrumb} className="crumbs wrap-wide">
      <ol>
        <li>
          <Link href={`/${locale}/`}>{s.nav.home}</Link>
        </li>
        {trail.map((c, i) => (
          <li key={i}>
            {c.href ? (
              <Link href={c.href}>{c.label}</Link>
            ) : (
              <span aria-current="page">{c.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function PageIntro({ label, heading, intro, id = "page-title" }: { label: string; heading: string; intro?: string | string[]; id?: string }) {
  const paras = intro === undefined ? [] : Array.isArray(intro) ? intro : [intro];
  return (
    <header className="page-intro wrap">
      <p className="eyebrow">{label}</p>
      <h1 id={id} className="page-title">
        {heading}
      </h1>
      {paras.map((p) => (
        <p key={p} className="page-lede">
          {p}
        </p>
      ))}
    </header>
  );
}

export function InquiryBand({ locale }: { locale: Locale }) {
  const s = site[locale];
  return (
    <section className="section inquire" aria-labelledby="inquire-title">
      <div className="wrap inquire-inner reveal">
        <p className="eyebrow">{s.home.inquiryLabel}</p>
        <h2 id="inquire-title" className="h2 inquire-title">
          {s.home.inquiryHeading}
        </h2>
        <p className="lede-sm">{s.home.inquiryBody}</p>
        <div className="inquire-ctas">
          <Link className="btn btn-light btn-lg" href={`/${locale}/contact/`}>
            {s.common.contactCta}
          </Link>
          <a className="btn btn-ghost-light btn-lg" href={IYC_URL} target="_blank" rel="noopener noreferrer">
            {s.common.iycCta}
            <span aria-hidden="true" className="ext">
              ↗
            </span>
          </a>
        </div>
        <p className="caption caption-light">{s.common.iycNote}</p>
      </div>
    </section>
  );
}
