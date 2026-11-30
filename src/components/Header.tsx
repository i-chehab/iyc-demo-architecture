"use client";

import { useEffect, useState } from "react";
import { dictionaries, type Locale } from "@/i18n/content";

export default function Header({ locale }: { locale: Locale }) {
  const t = dictionaries[locale];
  const [open, setOpen] = useState(false);
  const links = [
    ["#project", t.nav.project],
    ["#explore", t.nav.explore],
    ["#plan", t.nav.plan],
    ["#gallery", t.nav.gallery],
    ["#studio", t.nav.studio],
  ] as const;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="site-header">
      <div className="wrap-wide header-row">
        <a className="wordmark" href={`/${locale}/`} aria-label={`${t.brand.name} — ${t.hero.title}`}>
          <Mark />
          <span className="wordmark-text">
            <span className="wordmark-name">{t.brand.name}</span>
            <span className="wordmark-sub">{t.badge}</span>
          </span>
        </a>

        <nav aria-label={t.nav.label} className="nav" data-open={open || undefined} id="site-nav">
          <ul>
            {links.map(([href, label]) => (
              <li key={href}>
                <a href={href} onClick={() => setOpen(false)}>
                  {label}
                </a>
              </li>
            ))}
            <li>
              <a className="nav-cta" href="#inquire" onClick={() => setOpen(false)}>
                {t.nav.inquire}
              </a>
            </li>
          </ul>
        </nav>

        <div className="header-tools">
          <a className="lang" href={t.switchTo.href} hrefLang={t.switchTo.lang} lang={t.switchTo.lang}>
            {t.switchTo.label}
          </a>
          <button
            type="button"
            className="menu-btn"
            aria-expanded={open}
            aria-controls="site-nav"
            onClick={() => setOpen((v) => !v)}
          >
            <span className="sr-only">{t.nav.label}</span>
            <span aria-hidden="true" className="menu-icon" />
          </button>
        </div>
      </div>
    </header>
  );
}

function Mark() {
  // abstract plan glyph: three wings around a court
  return (
    <svg className="mark" viewBox="0 0 32 32" aria-hidden="true">
      <path d="M4 6h24v8h-6v-2H10v2H4z M4 14h6v12H4z M22 14h6v12h-6z" fill="currentColor" />
      <rect x="12.5" y="17" width="7" height="2" fill="currentColor" opacity=".45" />
    </svg>
  );
}
