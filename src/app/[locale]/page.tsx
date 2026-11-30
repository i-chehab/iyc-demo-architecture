import { notFound } from "next/navigation";
import Header from "@/components/Header";
import Explorer from "@/components/Explorer";
import FloorPlan from "@/components/FloorPlan";
import Gallery from "@/components/Gallery";
import Reveal from "@/components/Reveal";
import { ExperienceProvider } from "@/components/ExperienceProvider";
import { IYC_URL, dictionaries, formatNumber, isLocale } from "@/i18n/content";
import { interiorArea, poolSize, villa } from "@/lib/villa";
import { renderSrc, renderSrcSet } from "@/lib/renders";

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = dictionaries[locale];
  const pool = poolSize();
  const f = (n: number, d = 0) => formatNumber(locale, n, d);

  return (
    <>
      <a className="skip" href="#main">
        {t.skip}
      </a>
      <Header locale={locale} />

      <main id="main" tabIndex={-1}>
        {/* ---------------------------------------------------------- hero */}
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-media">
            <img
              src={renderSrc("hero_day", 1600)}
              srcSet={renderSrcSet("hero_day")}
              sizes="100vw"
              alt={t.hero.alt}
              width={1920}
              height={1200}
              fetchPriority="high"
              decoding="async"
            />
          </div>
          <div className="hero-copy wrap-wide">
            <p className="eyebrow hero-kicker">{t.hero.kicker}</p>
            <h1 id="hero-title" className="display">
              {t.hero.title}
            </h1>
            <p className="hero-lede">{t.hero.lede}</p>
            <div className="hero-ctas">
              <a className="btn btn-dark" href="#explore">
                {t.hero.ctaExplore}
              </a>
              <a className="btn btn-outline" href="#plan">
                {t.hero.ctaPlan}
              </a>
            </div>
          </div>
          <p className="hero-caption wrap-wide caption">{t.hero.caption}</p>
        </section>

        <aside className="disclaimer" aria-label={t.badge}>
          <div className="wrap-wide disclaimer-row">
            <span className="badge">{t.badge}</span>
            <p>{t.disclaimer}</p>
          </div>
        </aside>

        {/* ---------------------------------------------------------- project */}
        <section id="project" className="section project" aria-labelledby="project-title">
          <div className="wrap project-grid">
            <div className="project-head reveal">
              <p className="eyebrow">{t.project.label}</p>
              <h2 id="project-title" className="h2">
                {t.project.heading}
              </h2>
            </div>
            <p className="project-intro reveal">{t.project.intro}</p>
            <ol className="principles">
              {t.project.principles.map((p, i) => (
                <li key={p.title} className="reveal">
                  <span className="principle-num" aria-hidden="true">
                    {f(i + 1)}
                  </span>
                  <h3 className="h3">{p.title}</h3>
                  <p>{p.body}</p>
                </li>
              ))}
            </ol>
            <div className="facts-block reveal">
              <dl className="facts">
                <div>
                  <dt>{t.project.facts.area}</dt>
                  <dd>
                    ≈ {f(interiorArea())}
                    <small> {t.project.facts.unit}</small>
                  </dd>
                </div>
                <div>
                  <dt>{t.project.facts.levels}</dt>
                  <dd>{t.project.facts.levelsValue}</dd>
                </div>
                <div>
                  <dt>{t.project.facts.spaces}</dt>
                  <dd>{f(villa.rooms.length)}</dd>
                </div>
                <div>
                  <dt>{t.project.facts.pool}</dt>
                  <dd>
                    {f(pool.length)} × {f(pool.width, 1)}
                    <small> {locale === "ar" ? "م" : "m"}</small>
                  </dd>
                </div>
              </dl>
              <p className="caption">{t.project.factsNote}</p>
            </div>
          </div>
        </section>

        {/* ---------------------------------------------------------- explore + plan */}
        <ExperienceProvider>
          <Explorer locale={locale} />
          <FloorPlan locale={locale} />
        </ExperienceProvider>

        {/* ---------------------------------------------------------- materials */}
        <section id="materials" className="section materials" aria-labelledby="materials-title">
          <div className="wrap materials-grid">
            <div className="reveal">
              <p className="eyebrow">{t.materials.label}</p>
              <h2 id="materials-title" className="h2">
                {t.materials.heading}
              </h2>
              <p className="lede-sm">{t.materials.intro}</p>
            </div>
            <ul className="swatches">
              {t.materials.items.map((m, i) => (
                <li key={m.name} className="swatch reveal" style={{ "--sw": m.color } as React.CSSProperties}>
                  <span className="swatch-chip" aria-hidden="true" data-i={i} />
                  <span className="swatch-name">{m.name}</span>
                  <span className="swatch-note">{m.note}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <Gallery locale={locale} />

        {/* ---------------------------------------------------------- studio */}
        <section id="studio" className="section studio" aria-labelledby="studio-title">
          <div className="wrap studio-grid">
            <div className="reveal">
              <p className="eyebrow">{t.studio.label}</p>
              <h2 id="studio-title" className="h2">
                {t.studio.heading}
              </h2>
            </div>
            <div className="studio-body reveal">
              {t.studio.body.map((p) => (
                <p key={p}>{p}</p>
              ))}
              <dl className="studio-values">
                {t.studio.values.map((v) => (
                  <div key={v.k}>
                    <dt>{v.k}</dt>
                    <dd>{v.v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        {/* ---------------------------------------------------------- inquiry */}
        <section id="inquire" className="section inquire" aria-labelledby="inquire-title">
          <div className="wrap inquire-inner reveal">
            <p className="eyebrow">{t.inquiry.label}</p>
            <h2 id="inquire-title" className="h2 inquire-title">
              {t.inquiry.heading}
            </h2>
            <p className="lede-sm">{t.inquiry.body}</p>
            <a className="btn btn-light btn-lg" href={IYC_URL} target="_blank" rel="noopener noreferrer">
              {t.inquiry.cta}
              <span aria-hidden="true" className="ext">
                ↗
              </span>
            </a>
            <p className="caption caption-light">{t.inquiry.note}</p>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="wrap-wide footer-grid">
          <p className="footer-line">{t.footer.line}</p>
          <p className="caption">{t.footer.credits}</p>
          <p className="caption">{t.footer.licenses}</p>
          <a href="#main" className="link-arrow up">
            {t.footer.top}
          </a>
        </div>
      </footer>
      <Reveal />
    </>
  );
}
