"use client";

import { useRef, useState } from "react";
import type { Locale } from "@/i18n/content";
import { formatNumber } from "@/i18n/format";
import { IMG_H, IMG_W, imgSrc, imgSrcSet, type ImageId } from "@/lib/images";

export interface GalleryItem {
  id: ImageId;
  title: string;
  caption: string;
}

/** Image grid + <dialog> lightbox (keyboard: arrows step, Esc closes and returns focus). */
export default function Gallery({
  locale,
  items,
  label,
  heading,
  intro,
  note,
  labels: g,
  id = "gallery",
}: {
  locale: Locale;
  items: GalleryItem[];
  label: string;
  heading: string;
  intro?: string;
  note: string;
  /** button labels (passed in so this client component does not bundle the copy dictionaries) */
  labels: { open: string; close: string; prev: string; next: string };
  id?: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const triggers = useRef<(HTMLButtonElement | null)[]>([]);
  const [index, setIndex] = useState(0);
  const openedFrom = useRef(0);
  const rtl = locale === "ar";
  const n = items.length;

  const open = (i: number) => {
    openedFrom.current = i;
    setIndex(i);
    dialog.current?.showModal();
  };
  const step = (d: number) => setIndex((i) => (i + d + n) % n);
  const cur = items[index];

  return (
    <section id={id} className="section gallery" aria-labelledby={`${id}-title`}>
      <div className="wrap section-head">
        <p className="eyebrow">{label}</p>
        <h2 id={`${id}-title`} className="h2">
          {heading}
        </h2>
        {intro && <p className="lede-sm">{intro}</p>}
      </div>
      <ul className="wrap-wide gallery-grid" data-count={n}>
        {items.map((it, i) => (
          <li key={it.id} className={`g-item g-${i} reveal`}>
            <figure>
              <button
                type="button"
                className="g-btn"
                ref={(el) => {
                  triggers.current[i] = el;
                }}
                onClick={() => open(i)}
                aria-label={`${g.open}: ${it.title}`}
              >
                <picture>
                  <source type="image/avif" srcSet={imgSrcSet(it.id, "avif")} sizes={i === 0 ? "(max-width: 860px) 100vw, 66vw" : "(max-width: 860px) 50vw, 33vw"} />
                  <img
                    src={imgSrc(it.id, 800)}
                    srcSet={imgSrcSet(it.id)}
                    sizes={i === 0 ? "(max-width: 860px) 100vw, 66vw" : "(max-width: 860px) 50vw, 33vw"}
                    alt={it.caption}
                    width={IMG_W}
                    height={IMG_H}
                    loading="lazy"
                    decoding="async"
                  />
                </picture>
              </button>
              <figcaption>
                <span className="g-num">{formatNumber(locale, i + 1).padStart(2, locale === "ar" ? "٠" : "0")}</span>
                <span className="g-title">{it.title}</span>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
      <p className="wrap-wide caption">{note}</p>

      <dialog
        ref={dialog}
        className="lightbox"
        aria-label={cur.title}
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
          <picture>
            <source type="image/avif" srcSet={imgSrc(cur.id, 1600, "avif")} />
            {/* lazy: a closed <dialog> is not rendered, so nothing is fetched until the lightbox opens */}
            <img src={imgSrc(cur.id, 1600)} alt={cur.caption} width={IMG_W} height={IMG_H} loading="lazy" />
          </picture>
          <figcaption>
            <strong>{cur.title}</strong> — {cur.caption}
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
