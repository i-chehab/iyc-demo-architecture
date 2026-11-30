"use client";

import dynamic from "next/dynamic";
import { Component, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { dictionaries, formatNumber, type Locale, type RenderId } from "@/i18n/content";
import { ROOM_ORDER, cutawayFor, levelOf, roomArea, roomById, type RoomId, type ViewId } from "@/lib/villa";
import { useCoarsePointer, useCompact, useReducedMotion } from "@/lib/hooks";
import { renderSrc, renderSrcSet } from "@/lib/renders";
import { useExperience } from "./ExperienceProvider";
import type { SceneApi } from "./three/Scene";

const Scene = dynamic(() => import("./three/Scene"), { ssr: false });

type GLState = "unknown" | "yes" | "no";

function detectWebGL(): boolean {
  if (new URLSearchParams(window.location.search).has("no3d")) return false;
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

class SceneBoundary extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/** Still image that best represents a view when WebGL is unavailable or still loading. */
export function stillFor(view: ViewId, night: boolean): RenderId {
  if (view === "courtyard") return "courtyard";
  if (view === "living" || view === "study" || view === "kitchen") return "living";
  if (view === "suite") return "suite";
  if (view === "entry" || view === "guest") return "aerial";
  return night ? "hero_night" : "hero_day";
}

export default function Explorer({ locale }: { locale: Locale }) {
  const t = dictionaries[locale];
  const tx = t.explore;
  const { view, setView, time, setTime } = useExperience();
  const reducedMotion = useReducedMotion();
  const coarse = useCoarsePointer();
  const compact = useCompact();
  const lowPower = coarse || compact;

  const [gl, setGl] = useState<GLState>("unknown");
  const [near, setNear] = useState(false);
  const [inView, setInView] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [engaged, setEngaged] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const apiRef = useRef<SceneApi | null>(null);

  // touch devices start in "preview" so the canvas never traps page scrolling
  const interactive = !coarse || engaged;
  const night = time === "night";

  useEffect(() => {
    // feature detection must run in the browser after hydration
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setGl(detectWebGL() ? "yes" : "no");
  }, []);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const lazy = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "600px 0px" });
    const vis = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.01 });
    lazy.observe(el);
    vis.observe(el);
    return () => {
      lazy.disconnect();
      vis.disconnect();
    };
  }, []);

  const onReady = useCallback(() => setReady(true), []);
  const onSelect = useCallback((id: RoomId) => setView(id), [setView]);
  const onUserOrbit = useCallback(() => {}, []);

  const onKeyDown = (e: React.KeyboardEvent) => {
    const api = apiRef.current;
    const step = Math.PI / 18;
    const rtl = locale === "ar";
    let handled = true;
    // layout-independent: physical keys work on Arabic keyboards too
    const key = e.code === "KeyN" ? "n" : /^(Digit|Numpad)\d$/.test(e.code) ? e.code.slice(-1) : e.key;
    switch (key) {
      case "ArrowLeft":
        api?.orbit(rtl ? -step : step, 0);
        break;
      case "ArrowRight":
        api?.orbit(rtl ? step : -step, 0);
        break;
      case "ArrowUp":
        api?.orbit(0, -step / 2);
        break;
      case "ArrowDown":
        api?.orbit(0, step / 2);
        break;
      case "+":
      case "=":
        api?.zoom(0.85);
        break;
      case "-":
      case "_":
        api?.zoom(1.18);
        break;
      case "n":
      case "N":
        setTime(night ? "day" : "night");
        break;
      case "0":
      case "Escape":
        if (coarse && engaged && e.key === "Escape") setEngaged(false);
        setView("exterior");
        break;
      default: {
        const n = Number(key);
        if (n >= 1 && n <= ROOM_ORDER.length) setView(ROOM_ORDER[n - 1]);
        else handled = false;
      }
    }
    if (handled) e.preventDefault();
  };

  const showScene = gl === "yes" && near && !failed;
  const fallback = gl === "no" || failed;
  const still = stillFor(view, night);
  const current = view === "exterior" ? null : roomById(view);
  const copy = current ? t.rooms[current.id] : null;
  const labels = Object.fromEntries(ROOM_ORDER.map((id) => [id, t.rooms[id].name])) as Record<RoomId, string>;

  return (
    <section id="explore" className="section explore" aria-labelledby="explore-title">
      <div className="explore-head wrap">
        <p className="eyebrow">{tx.label}</p>
        <h2 id="explore-title" className="h2">
          {tx.heading}
        </h2>
        <p className="lede-sm">{tx.intro}</p>
      </div>

      <div className="explorer wrap-wide">
        <div
          ref={stageRef}
          className="stage"
          data-night={night || undefined}
          data-ready={ready || undefined}
          data-fallback={fallback || undefined}
          data-engaged={interactive || undefined}
        >
          {/* still poster: first paint, loading state and non-WebGL experience */}
          <img
            key={still}
            className="stage-still"
            src={renderSrc(still, 1600)}
            srcSet={renderSrcSet(still)}
            sizes="(max-width: 860px) 100vw, 70vw"
            alt={t.gallery.items[still].caption}
            width={1920}
            height={1200}
            loading="lazy"
            decoding="async"
          />

          {showScene && (
            <div
              className="stage-canvas"
              tabIndex={0}
              role="group"
              aria-roledescription={locale === "ar" ? "نموذج ثلاثي الأبعاد" : "3D model"}
              aria-label={tx.canvasLabel}
              aria-describedby="explore-keys explore-textalt"
              onKeyDown={onKeyDown}
            >
              <SceneBoundary key={attempt} onError={() => setFailed(true)}>
                <Scene
                  view={view}
                  night={night}
                  reducedMotion={reducedMotion}
                  interactive={interactive}
                  lowPower={lowPower}
                  active={inView}
                  labels={labels}
                  apiRef={apiRef}
                  onSelect={onSelect}
                  onReady={onReady}
                  onUserOrbit={onUserOrbit}
                />
              </SceneBoundary>
            </div>
          )}

          {gl === "yes" && !ready && !failed && (
            <p className="stage-status" role="status">
              <span className="spinner" aria-hidden="true" /> {tx.loading}
            </p>
          )}

          {fallback && (
            <div className="stage-fallback" role="status">
              <strong>{failed ? tx.loadFailed : tx.fallbackTitle}</strong>
              <span>{tx.fallbackBody}</span>
              {failed && (
                <button
                  type="button"
                  className="btn btn-ghost-light"
                  onClick={() => {
                    setFailed(false);
                    setReady(false);
                    setAttempt((a) => a + 1);
                  }}
                >
                  {tx.retry}
                </button>
              )}
            </div>
          )}

          {showScene && ready && (
            <p className="stage-hud" aria-hidden="true">
              <span>{current ? tx.level[current.level] : tx.exterior}</span>
              {cutawayFor(view).length > 0 && <span>{tx.cutaway}</span>}
              <span>{night ? tx.night : tx.day}</span>
            </p>
          )}

          {coarse && showScene && (
            <button
              type="button"
              className="chip chip-strong stage-engage"
              aria-pressed={engaged}
              onClick={() => setEngaged((v) => !v)}
            >
              {engaged ? tx.release : tx.interact}
            </button>
          )}

          <div className="stage-bar">
            <div className="stage-group">
              <div className="seg" role="group" aria-label={tx.timeLabel}>
                <button type="button" aria-pressed={!night} onClick={() => setTime("day")}>
                  <SunIcon /> <span className="seg-label">{tx.day}</span>
                </button>
                <button type="button" aria-pressed={night} onClick={() => setTime("night")}>
                  <MoonIcon /> <span className="seg-label">{tx.night}</span>
                </button>
              </div>
              <button type="button" className="chip" aria-pressed={view === "exterior"} onClick={() => setView("exterior")}>
                <OrbitIcon /> <span className="chip-label">{tx.exterior}</span>
              </button>
            </div>
            {showScene && (
              <div className="seg seg-zoom" role="group" aria-label={tx.zoomLabel}>
                <button type="button" aria-label={tx.zoomOut} onClick={() => apiRef.current?.zoom(1.25)}>
                  <MinusIcon />
                </button>
                <button type="button" aria-label={tx.zoomIn} onClick={() => apiRef.current?.zoom(0.8)}>
                  <PlusIcon />
                </button>
              </div>
            )}
          </div>
        </div>

        <aside className="panel" aria-label={tx.roomsLabel}>
          <h3 className="panel-title">{tx.roomsLabel}</h3>
          <ol className="room-list">
            {ROOM_ORDER.map((id, i) => (
              <li key={id}>
                <button type="button" className="room-btn" aria-pressed={view === id} onClick={() => setView(id)}>
                  <span className="room-num" aria-hidden="true">
                    {formatNumber(locale, i + 1)}
                  </span>
                  <span>{t.rooms[id].name}</span>
                </button>
              </li>
            ))}
          </ol>

          <div className="room-card" aria-live="polite">
            {copy && current ? (
              <>
                <p className="eyebrow">{tx.level[current.level]}</p>
                <h4 className="room-name">{copy.name}</h4>
                <p className="room-line">{copy.line}</p>
                <p className="room-body">{copy.body}</p>
                <dl className="room-facts">
                  <div>
                    <dt>{tx.area}</dt>
                    <dd>
                      ≈ {formatNumber(locale, roomArea(current.id))} {t.project.facts.unit}
                    </dd>
                  </div>
                  <div>
                    <dt>{tx.orientation}</dt>
                    <dd>{copy.orientation}</dd>
                  </div>
                  <div>
                    <dt>{tx.palette}</dt>
                    <dd>{copy.palette}</dd>
                  </div>
                </dl>
                <a className="link-arrow" href="#plan">
                  {tx.showPlan}
                </a>
              </>
            ) : (
              <>
                <p className="eyebrow">{tx.exterior}</p>
                <h4 className="room-name">{tx.exteriorLine}</h4>
                <p className="room-body">{tx.exteriorBody}</p>
              </>
            )}
          </div>

          <details className="help">
            <summary>{tx.controlsTitle}</summary>
            <ul id="explore-keys">
              {tx.controls.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </details>
          <details className="help">
            <summary>{tx.textAltTitle}</summary>
            <p id="explore-textalt">{tx.textAlt}</p>
          </details>
        </aside>
      </div>
      <p className="sr-only" aria-live="polite">
        {current ? `${t.rooms[current.id].name} — ${tx.level[levelOf(view)]}` : tx.exterior}
      </p>
    </section>
  );
}

function SunIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

function MinusIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M5 12h14" />
    </svg>
  );
}

function OrbitIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5">
      <ellipse cx="12" cy="12" rx="10" ry="4.5" />
      <path d="M9 9.5 12 7l3 2.5V15H9z" />
    </svg>
  );
}
