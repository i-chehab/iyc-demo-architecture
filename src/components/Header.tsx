"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import type { Locale } from "@/i18n/content";

export interface HeaderLabels {
  brand: string;
  badge: string;
  switchLabel: string;
  switchLang: Locale;
  nav: { home: string; projects: string; studio: string; services: string; process: string; journal: string; inquire: string; primary: string; menu: string; close: string };
}

/** Site header: primary navigation with active state, mobile menu, and a language switch that
 * keeps the current page (and hash) when changing locale. */
export default function Header({ locale, labels }: { locale: Locale; labels: HeaderLabels }) {
  const s = labels.nav;
  const pathname = usePathname() || `/${locale}/`;
  const [open, setOpen] = useState(false);
  const [hash, setHash] = useState("");
  // path inside the locale, e.g. "/projects/dar-sahel/"
  const sub = pathname.replace(/^\/(en|ar)(?=\/|$)/, "") || "/";
  const subPath = sub.endsWith("/") ? sub : `${sub}/`;

  const links = [
    ["/projects/", s.projects],
    ["/studio/", s.studio],
    ["/services/", s.services],
    ["/process/", s.process],
    ["/journal/", s.journal],
  ] as const;

  useEffect(() => {
    // close the mobile menu after navigation
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    const read = () => setHash(window.location.hash);
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const isActive = (p: string) => subPath === p || subPath.startsWith(p);
  const other = labels.switchLang;

  return (
    <header className="site-header">
      <div className="wrap-wide header-row">
        <Link className="wordmark" href={`/${locale}/`} aria-label={`${labels.brand} — ${s.home}`}>
          <Mark />
          <span className="wordmark-text">
            <span className="wordmark-name">{labels.brand}</span>
            <span className="wordmark-sub">{labels.badge}</span>
          </span>
        </Link>

        <nav aria-label={s.primary} className="nav" data-open={open || undefined} id="site-nav">
          <ul>
            {links.map(([p, label]) => (
              <li key={p}>
                <Link href={`/${locale}${p}`} aria-current={isActive(p) ? "page" : undefined} onClick={() => setOpen(false)}>
                  {label}
                </Link>
              </li>
            ))}
            <li>
              <Link
                className="nav-cta"
                href={`/${locale}/contact/`}
                aria-current={isActive("/contact/") ? "page" : undefined}
                onClick={() => setOpen(false)}
              >
                {s.inquire}
              </Link>
            </li>
          </ul>
        </nav>

        <div className="header-tools">
          {/* plain link: switching locale reloads the document so <html lang/dir> change */}
          <a className="lang" href={`/${other}${subPath}${hash}`} hrefLang={other} lang={other}>
            {labels.switchLabel}
          </a>
          <button type="button" className="menu-btn" aria-expanded={open} aria-controls="site-nav" onClick={() => setOpen((v) => !v)}>
            <span className="sr-only">{open ? s.close : s.menu}</span>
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
