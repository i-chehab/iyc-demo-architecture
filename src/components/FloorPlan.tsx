"use client";

import { useState } from "react";
import { dictionaries, formatNumber, type Locale } from "@/i18n/content";
import { ROOM_ORDER, levelOf, rectArea, villa, type LevelId, type Rect, type RoomId, type Wall } from "@/lib/villa";
import { useExperience } from "./ExperienceProvider";

const VB = { x: -18.5, y: -15, w: 37, h: 32 };

const r2 = (n: number) => Math.round(n * 1000) / 1000;

function RectEl({ box, ...rest }: { box: Rect } & Omit<React.SVGProps<SVGRectElement>, "r">) {
  const [x0, y0, x1, y1] = box;
  return <rect x={r2(Math.min(x0, x1))} y={r2(Math.min(y0, y1))} width={r2(Math.abs(x1 - x0))} height={r2(Math.abs(y1 - y0))} {...rest} />;
}

/** Wall poche with gaps, glazing lines and door swings — same geometry rules as the Blender generator. */
function WallShape({ w, ghost }: { w: Wall; ghost?: boolean }) {
  const [ax, ay] = w.a;
  const [bx, by] = w.b;
  const horiz = Math.abs(ay - by) < 1e-6;
  const len = horiz ? bx - ax : by - ay;
  const ext = w.mat === "plaster" ? 0 : w.t / 2;
  const t = w.t;
  const seg = (s0: number, s1: number): Rect =>
    horiz ? [ax + s0, ay - t / 2, ax + s1, ay + t / 2] : [ax - t / 2, ay + s0, ax + t / 2, ay + s1];
  const solids: Rect[] = [];
  const marks: React.ReactNode[] = [];
  let cursor = -ext;
  const openings = [...w.openings].sort((a, b) => a.at - b.at);
  openings.forEach((o, i) => {
    const s0 = o.at - o.w / 2;
    const s1 = o.at + o.w / 2;
    solids.push(seg(cursor, s0));
    if (o.sill > 0.05) {
      // window above a sill: draw the sill as a lighter band
      marks.push(<RectEl key={`s${i}`} box={seg(s0, s1)} className="plan-sill" />);
    }
    if (o.type === "glass") {
      const [x0, y0, x1, y1] = seg(s0, s1);
      marks.push(
        horiz ? (
          <line key={`g${i}`} x1={x0} y1={ay} x2={x1} y2={ay} className="plan-glass" />
        ) : (
          <line key={`g${i}`} x1={ax} y1={y0} x2={ax} y2={y1} className="plan-glass" />
        ),
      );
    } else if (o.type === "door") {
      // quarter swing drawn to the inside (east for the west entrance)
      const hx = horiz ? ax + s0 : ax + t / 2;
      const hy = horiz ? ay + t / 2 : ay + s0;
      const r = o.w;
      marks.push(
        <g key={`d${i}`} className="plan-door">
          <line x1={hx} y1={hy} x2={horiz ? hx : hx + r} y2={horiz ? hy + r : hy} />
          <path d={horiz ? `M ${hx} ${hy + r} A ${r} ${r} 0 0 0 ${hx + r} ${hy}` : `M ${hx + r} ${hy} A ${r} ${r} 0 0 1 ${hx} ${hy + r}`} />
        </g>,
      );
    }
    cursor = s1;
  });
  solids.push(seg(cursor, len + ext));
  return (
    <g className={ghost ? "plan-wall ghost" : "plan-wall"}>
      {solids.map((r, i) => (
        <RectEl key={i} box={r} />
      ))}
      {!ghost && marks}
    </g>
  );
}

function Tree({ x, y, r, kind }: { x: number; y: number; r: number; kind: string }) {
  return (
    <g className="plan-tree">
      <circle cx={x} cy={y} r={kind === "cypress" ? 0.7 : r} />
      <circle cx={x} cy={y} r={0.12} className="dot" />
    </g>
  );
}

export default function FloorPlan({ locale }: { locale: Locale }) {
  const t = dictionaries[locale];
  const tp = t.plan;
  const { view, setView } = useExperience();
  const [levelChoice, setLevelChoice] = useState<LevelId | null>(null);
  const [lastView, setLastView] = useState(view);
  // follow the 3D selection to its level; manual toggles stick until the next selection
  if (view !== lastView) {
    setLastView(view);
    setLevelChoice(null);
  }
  const level: LevelId = levelChoice ?? (view === "exterior" ? "L0" : levelOf(view));

  const rooms = villa.rooms.filter((r) => r.level === level);
  const walls = villa.walls.filter((w) => w.level === level);
  const furniture = villa.furniture.filter((f) => f.level === level);
  const [sx0, sy0, sx1, sy1] = villa.stair.rect;
  const steps = villa.stair.steps;

  const select = (id: RoomId) => setView(id);
  const keySelect = (e: React.KeyboardEvent, id: RoomId) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      select(id);
    }
  };

  return (
    <section id="plan" className="section plan" aria-labelledby="plan-title">
      <div className="wrap plan-grid">
        <div className="plan-copy">
          <p className="eyebrow">{tp.label}</p>
          <h2 id="plan-title" className="h2">
            {tp.heading}
          </h2>
          <p className="lede-sm">{tp.intro}</p>

          <div className="seg seg-light" role="group" aria-label={tp.levelsLabel}>
            <button type="button" aria-pressed={level === "L0"} onClick={() => setLevelChoice("L0")}>
              {tp.ground}
            </button>
            <button type="button" aria-pressed={level === "L1"} onClick={() => setLevelChoice("L1")}>
              {tp.upper}
            </button>
          </div>

          <ul className="plan-rooms">
            {ROOM_ORDER.filter((id) => villa.rooms.find((r) => r.id === id)?.level === level).map((id) => (
              <li key={id}>
                <button type="button" className="room-btn" aria-pressed={view === id} onClick={() => select(id)}>
                  <span>{t.rooms[id].name}</span>
                  <span className="room-area">
                    {formatNumber(locale, rectArea(villa.rooms.find((r) => r.id === id)!.rect))} {t.project.facts.unit}
                  </span>
                </button>
              </li>
            ))}
          </ul>
          {view !== "exterior" && (
            <a className="link-arrow" href="#explore">
              {tp.showIn3d}
            </a>
          )}
          <dl className="legend">
            <div>
              <dt>
                <svg viewBox="0 0 24 8" aria-hidden="true">
                  <line x1="0" y1="4" x2="24" y2="4" className="plan-glass" style={{ strokeWidth: 2 }} />
                </svg>
              </dt>
              <dd>{tp.legend.glass}</dd>
            </div>
            <div>
              <dt>
                <svg viewBox="0 0 24 24" aria-hidden="true" className="plan-door">
                  <line x1="2" y1="22" x2="2" y2="2" style={{ strokeWidth: 1.5 }} />
                  <path d="M 2 2 A 20 20 0 0 1 22 22" style={{ strokeWidth: 1.2 }} />
                </svg>
              </dt>
              <dd>{tp.legend.door}</dd>
            </div>
            <div>
              <dt>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <circle cx="12" cy="12" r="10" className="plan-tree-legend" />
                </svg>
              </dt>
              <dd>{tp.legend.tree}</dd>
            </div>
            <div>
              <dt>
                <svg viewBox="0 0 24 12" aria-hidden="true">
                  <rect x="0" y="1" width="24" height="10" className="plan-water" />
                </svg>
              </dt>
              <dd>{tp.legend.water}</dd>
            </div>
          </dl>
        </div>

        <figure className="plan-figure">
          <svg
            className="plan-svg"
            viewBox={`${VB.x} ${VB.y} ${VB.w} ${VB.h}`}
            role="group"
            aria-label={`${tp.planLabel} — ${level === "L0" ? tp.ground : tp.upper}`}
            data-level={level}
          >
            {/* site and plinth */}
            <rect x={VB.x} y={VB.y} width={VB.w} height={VB.h} className="plan-bg" />
            <RectEl box={[villa.plinth.x0, villa.plinth.y0, villa.plinth.x1, villa.plinth.y1]} className="plan-plinth" />

            {level === "L0" && (
              <g>
                <RectEl box={villa.pool.rect} className="plan-water" />
                <RectEl box={villa.rill.rect} className="plan-water" />
                {villa.beds.map((b, i) => (
                  <RectEl key={i} box={b.rect} className="plan-bed" />
                ))}
                {villa.trees
                  .filter((tr) => tr.x > VB.x && tr.x < VB.x + VB.w && tr.y > VB.y && tr.y < VB.y + VB.h)
                  .map((tr, i) => (
                    <Tree key={i} {...tr} />
                  ))}
                <g className="plan-pergola">
                  <RectEl box={villa.pergola.rect} />
                </g>
              </g>
            )}

            {/* rooms (interactive) */}
            {rooms.map((room) => {
              const active = view === room.id;
              const name = t.rooms[room.id].name;
              const area = rectArea(room.rect);
              const [x0, y0, x1, y1] = room.rect;
              const cx = (x0 + x1) / 2;
              const cy = (y0 + y1) / 2;
              const labelY = room.id === "terrace" ? y1 - 1.1 : room.id === "courtyard" ? cy - 0.3 : cy;
              return (
                <g
                  key={room.id}
                  className="plan-room"
                  data-active={active || undefined}
                  data-kind={room.kind}
                  role="button"
                  tabIndex={0}
                  aria-pressed={active}
                  aria-label={`${name}, ${formatNumber(locale, area)} ${t.project.facts.unit}`}
                  onClick={() => select(room.id)}
                  onKeyDown={(e) => keySelect(e, room.id)}
                >
                  <RectEl box={room.rect} className="plan-room-fill" />
                  <text x={cx} y={labelY} className="plan-label" textAnchor="middle">
                    {name}
                  </text>
                  <text x={cx} y={labelY + 0.85} className="plan-area" textAnchor="middle">
                    {formatNumber(locale, area)} {t.project.facts.unit}
                  </text>
                </g>
              );
            })}

            {/* furniture & stair */}
            <g className="plan-furniture" aria-hidden="true">
              {furniture
                .filter((f) => f.id !== "rug")
                .map((f) => (
                  <RectEl key={f.id} box={f.rect} />
                ))}
            </g>
            {level === "L0" && (
              <g className="plan-stair" aria-hidden="true">
                <RectEl box={villa.stair.rect} />
                {Array.from({ length: steps - 1 }, (_, i) => {
                  const y = sy0 + ((sy1 - sy0) * (i + 1)) / steps;
                  return <line key={i} x1={sx0} y1={y} x2={sx1} y2={y} />;
                })}
                <path d={`M ${(sx0 + sx1) / 2} ${sy0 + 0.4} L ${(sx0 + sx1) / 2} ${sy1 - 0.5} m -0.3 -0.45 l 0.3 0.45 l 0.3 -0.45`} className="arrow" />
              </g>
            )}

            {/* walls */}
            {level === "L1" && villa.walls.filter((w) => w.level === "L0").map((w, i) => <WallShape key={`g${i}`} w={w} ghost />)}
            {walls.map((w, i) => (
              <WallShape key={i} w={w} />
            ))}
            {level === "L1" && (
              <g className="plan-louvre" aria-hidden="true">
                <RectEl box={villa.stair.rect} className="plan-void" />
                {villa.louvres.map((l, i) => (
                  <line key={i} x1={l.a[0]} y1={l.a[1]} x2={l.b[0]} y2={l.b[1]} />
                ))}
              </g>
            )}

            {/* north arrow + scale bar */}
            <g className="plan-north" transform={`translate(${VB.x + VB.w - 2.2} ${VB.y + 2.4})`} aria-hidden="true">
              <circle r="1.1" />
              <path d="M 0 -0.85 L 0.42 0.55 L 0 0.25 L -0.42 0.55 Z" />
              <text y="-1.45" textAnchor="middle">
                {tp.north}
              </text>
            </g>
            <g className="plan-scale" transform={`translate(${VB.x + 1.4} ${VB.y + VB.h - 1.4})`} aria-hidden="true">
              <rect x="0" y="-0.18" width="2.5" height="0.36" />
              <rect x="2.5" y="-0.18" width="2.5" height="0.36" className="alt" />
              <text x="2.5" y="-0.6" textAnchor="middle">
                {tp.scale}
              </text>
            </g>
            {level === "L1" && (
              <text x={0} y={VB.y + VB.h - 1.2} className="plan-note" textAnchor="middle">
                {tp.footprint}
              </text>
            )}
          </svg>
          <figcaption className="caption">{tp.disclaimer}</figcaption>
        </figure>
      </div>
    </section>
  );
}
