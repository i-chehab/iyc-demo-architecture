import Explorer from "@/components/Explorer";
import FloorPlan from "@/components/FloorPlan";
import Gallery from "@/components/Gallery";
import Picture from "@/components/Picture";
import { ExperienceProvider } from "@/components/ExperienceProvider";
import { dictionaries, formatNumber, type Locale, type RenderId } from "@/i18n/content";
import { projectBySlug } from "@/data/projects";
import { interiorArea, poolSize, villa } from "@/lib/villa";
import { galleryLabels } from "./Related";

/** Flagship page body: the v2 Villa Rawda experience (explorer, plan, materials, gallery). */
export default function VillaRawda({ locale }: { locale: Locale }) {
  const t = dictionaries[locale];
  const pool = poolSize();
  const f = (n: number, d = 0) => formatNumber(locale, n, d);
  const order = projectBySlug("villa-rawda")!.images as RenderId[];
  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-media">
          <Picture id="hero_day" alt={t.hero.alt} sizes="100vw" priority />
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
                  <bdi>
                    ≈ {f(interiorArea())}
                    <small> {t.project.facts.unit}</small>
                  </bdi>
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
                  <bdi>
                    {f(pool.length)} × {f(pool.width, 1)}
                    <small> {locale === "ar" ? "م" : "m"}</small>
                  </bdi>
                </dd>
              </div>
            </dl>
            <p className="caption">{t.project.factsNote}</p>
          </div>
        </div>
      </section>

      <ExperienceProvider>
        <Explorer locale={locale} />
        <FloorPlan locale={locale} />
      </ExperienceProvider>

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

      <Gallery
        locale={locale}
        label={t.gallery.label}
        heading={t.gallery.heading}
        intro={t.gallery.intro}
        note={t.gallery.note}
        labels={galleryLabels(locale)}
        items={order.map((id) => ({ id, ...t.gallery.items[id] }))}
      />
    </>
  );
}
