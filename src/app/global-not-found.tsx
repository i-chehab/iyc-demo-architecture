import type { Metadata } from "next";
import "./globals.css";
import { fontVars } from "@/lib/fonts";
import { site } from "@/i18n/site";

export const metadata: Metadata = {
  title: `${site.en.meta.notFound.title} · ${site.ar.meta.notFound.title}`,
  description: site.en.meta.notFound.description,
  robots: { index: false, follow: false },
};

/** Bilingual 404 for the static export (served as 404.html for any unknown path). */
export default function GlobalNotFound() {
  const blocks = [
    { l: "en" as const, dir: "ltr", home: "/en/", projects: "/en/projects/", journal: "/en/journal/" },
    { l: "ar" as const, dir: "rtl", home: "/ar/", projects: "/ar/projects/", journal: "/ar/journal/" },
  ];
  return (
    <html lang="en" dir="ltr" className={fontVars}>
      <body>
        <main className="gate nf">
          <p className="eyebrow">404 · Atelier Nawra · IYC concept demo</p>
          {blocks.map((b) => {
            const s = site[b.l];
            return (
              <section key={b.l} lang={b.l} dir={b.dir} className="nf-block">
                <h1 className="gate-title nf-title">{s.notFound.heading}</h1>
                <p>{s.notFound.body}</p>
                <p className="gate-links">
                  <a href={b.home}>{s.notFound.home}</a>
                  <span aria-hidden="true">·</span>
                  <a href={b.projects}>{s.nav.projects}</a>
                  <span aria-hidden="true">·</span>
                  <a href={b.journal}>{s.nav.journal}</a>
                </p>
              </section>
            );
          })}
        </main>
      </body>
    </html>
  );
}
