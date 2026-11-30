"use client";

import { useRef, useState } from "react";
import { dictionaries, formatNumber, type Locale } from "@/i18n/content";
import { GALLERY_ORDER, renderSrc, renderSrcSet } from "@/lib/renders";

export default function Gallery({ locale }: { locale: Locale }) {
  const t = dictionaries[locale];
  const g = t.gallery;
  const dialog = useRef<HTMLDialogElement>(null);
  const triggers = useRef<(HTMLButtonElement | null)[]>([]);
  const [index, setIndex] = useState(0);
  const openedFrom = useRef(0);
  const rtl = locale === "ar";
  const n = GALLERY_ORDER.length;

  const open = (i: number) => {
    openedFrom.current = i;
    setIndex(i);
    dialog.current?.showModal();
  };
  const step = (d: number) => setIndex((i) => (i + d + n) % n);
  const id = GALLERY_ORDER[index];

  return (
    <section id="gallery" className="section gallery" aria-labelledby="gallery-title">
      <div className="wrap section-head">
        <p className="eyebrow">{g.label}</p>
        <h2 id="gallery-title" className="h2">
          {g.heading}
        </h2>
        <p className="lede-sm">{g.intro}</p>
      </div>
      <ul className="wrap-wide gallery-grid">
        {GALLERY_ORDER.map((rid, i) => (
          <li key={rid} className={`g-item g-${i} reveal`}>
            <figure>
              <button
                type="button"
                className="g-btn"
                ref={(el) => {
                  triggers.current[i] = el;
                }}
                onClick={() => open(i)}
                aria-label={`${g.open}: ${g.items[rid].title}`}
              >
                <img
                  src={renderSrc(rid, 800)}
                  srcSet={renderSrcSet(rid)}
                  sizes={i === 0 ? "(max-width: 860px) 100vw, 66vw" : "(max-width: 860px) 100vw, 33vw"}
                  alt={g.items[rid].caption}
                  width={1920}
                  height={1200}
                  loading="lazy"
                  decoding="async"
                />
              </button>
              <figcaption>
                <span className="g-num">{String(i + 2).padStart(2, "0")}</span>
                <span className="g-title">{g.items[rid].title}</span>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
      <p className="wrap-wide caption">{g.note}</p>

      <dialog
        ref={dialog}
        className="lightbox"
        aria-label={g.items[id].title}
        onClose={() => triggers.current[openedFrom.current]?.focus()}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") step(rtl ? -1 : 1);
          if (e.key === "ArrowLeft") step(rtl ? 1 : -1);
        }}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current?.close();
        }}
      >
        <figure className="lightbox-fig">
          <img src={renderSrc(id, 1600)} alt={g.items[id].caption} width={1920} height={1200} />
          <figcaption>
            <strong>{g.items[id].title}</strong> — {g.items[id].caption}
          </figcaption>
        </figure>
        <div className="lightbox-bar">
          <button type="button" className="btn btn-ghost-light" onClick={() => step(-1)}>
            {g.prev}
          </button>
          <span aria-live="polite" className="lightbox-count">
            {formatNumber(locale, index + 1)} / {formatNumber(locale, n)}
          </span>
          <button type="button" className="btn btn-ghost-light" onClick={() => step(1)}>
            {g.next}
          </button>
          <button type="button" className="btn btn-light" onClick={() => dialog.current?.close()} autoFocus>
            {g.close}
          </button>
        </div>
      </dialog>
    </section>
  );
}
