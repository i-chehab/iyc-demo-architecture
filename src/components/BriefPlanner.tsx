"use client";

import { useId, useState } from "react";
import type { Locale } from "@/i18n/content";
import type { SiteDict } from "@/i18n/site";

/**
 * A local, no-submit brief planner. Answers live only in component state; the summary can be
 * copied to the clipboard. Nothing is sent, stored or tracked.
 */
export default function BriefPlanner({ locale, copy: c }: { locale: Locale; copy: SiteDict["contact"] }) {
  const uid = useId();
  const [type, setType] = useState<number | null>(null);
  const [stage, setStage] = useState<number | null>(null);
  const [setting, setSetting] = useState<number | null>(null);
  const [prio, setPrio] = useState<number[]>([]);
  const [copyState, setCopyState] = useState<"idle" | "ok" | "fail">("idle");

  const any = type !== null || stage !== null || setting !== null || prio.length > 0;
  const b = c.briefLines;
  const sep = locale === "ar" ? "، " : ", ";
  const lines = [
    [b.type, type !== null ? c.types[type] : b.none],
    [b.stage, stage !== null ? c.stages[stage] : b.none],
    [b.setting, setting !== null ? c.settings[setting] : b.none],
    [b.priorities, prio.length ? prio.map((i) => c.priorities[i]).join(sep) : b.none],
  ] as const;
  const text = lines.map(([k, v]) => `${k}: ${v}`).join("\n");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopyState("ok");
    } catch {
      setCopyState("fail");
    }
  };
  const reset = () => {
    setType(null);
    setStage(null);
    setSetting(null);
    setPrio([]);
    setCopyState("idle");
  };

  const radio = (name: string, q: string, opts: string[], value: number | null, set: (n: number) => void) => (
    <fieldset className="bp-q">
      <legend>{q}</legend>
      <div className="bp-opts">
        {opts.map((o, i) => (
          <label key={o} className="chip-radio">
            <input
              type="radio"
              name={`${uid}-${name}`}
              checked={value === i}
              onChange={() => {
                set(i);
                setCopyState("idle");
              }}
            />
            <span>{o}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );

  return (
    <div className="bp">
      <form className="bp-form" onSubmit={(e) => e.preventDefault()} aria-describedby={`${uid}-privacy`}>
        {radio("type", c.qType, c.types, type, setType)}
        {radio("stage", c.qStage, c.stages, stage, setStage)}
        {radio("setting", c.qSetting, c.settings, setting, setSetting)}
        <fieldset className="bp-q">
          <legend>{c.qPriorities}</legend>
          <div className="bp-opts">
            {c.priorities.map((o, i) => (
              <label key={o} className="chip-radio chip-check">
                <input
                  type="checkbox"
                  checked={prio.includes(i)}
                  onChange={(e) => {
                    setPrio((p) => (e.target.checked ? [...p, i].sort((a, z) => a - z) : p.filter((x) => x !== i)));
                    setCopyState("idle");
                  }}
                />
                <span>{o}</span>
              </label>
            ))}
          </div>
        </fieldset>
      </form>
      <div className="bp-summary" aria-live="polite">
        <h3 className="h3">{c.summary}</h3>
        {any ? (
          <dl className="bp-lines">
            {lines.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <p className="bp-empty">{c.summaryEmpty}</p>
        )}
        <div className="bp-actions">
          <button type="button" className="btn btn-dark" onClick={copy} disabled={!any}>
            {c.copy}
          </button>
          <button type="button" className="btn btn-outline" onClick={reset} disabled={!any}>
            {c.clear}
          </button>
        </div>
        <p className="caption" role="status">
          {copyState === "ok" ? c.copied : copyState === "fail" ? c.copyFailed : ""}
        </p>
        <p className="caption" id={`${uid}-privacy`}>
          {c.privacy}
        </p>
      </div>
    </div>
  );
}
