"use client";

import { useEffect, useState } from "react";
import { formatNumber } from "@/i18n/format";
import type { Locale } from "@/i18n/content";
import { PROJECTS, type Status, type Typology } from "@/data/projects";

type F<T> = T | "all";
const TYPES: F<Typology>[] = ["all", "house", "pavilion"];
const STATUSES: F<Status>[] = ["all", "model", "study"];

const parse = <T extends string>(v: string | null, allowed: readonly string[]): T | "all" =>
  v && allowed.includes(v) ? (v as T) : "all";

/**
 * Typology / status filters for the projects index. The cards are server-rendered (all visible
 * without JavaScript); this component hides non-matching ones and keeps the choice in the URL
 * (?type=…&status=…) so filtered views can be linked to directly.
 */
export interface FilterLabels {
  filterType: string;
  filterStatus: string;
  all: string;
  /** "Showing {n} of {total} projects" */
  showing: string;
  empty: string;
  reset: string;
  types: Record<Typology, string>;
  statuses: Record<Status, string>;
}

export default function ProjectFilter({ locale, labels: sp, children }: { locale: Locale; labels: FilterLabels; children: React.ReactNode }) {
  const s = sp;
  const [type, setType] = useState<F<Typology>>("all");
  const [status, setStatus] = useState<F<Status>>("all");

  useEffect(() => {
    const read = () => {
      const q = new URLSearchParams(window.location.search);
      setType(parse<Typology>(q.get("type"), TYPES));
      setStatus(parse<Status>(q.get("status"), STATUSES));
    };
    read();
    window.addEventListener("popstate", read);
    return () => window.removeEventListener("popstate", read);
  }, []);

  const update = (nt: F<Typology>, ns: F<Status>) => {
    setType(nt);
    setStatus(ns);
    const q = new URLSearchParams();
    if (nt !== "all") q.set("type", nt);
    if (ns !== "all") q.set("status", ns);
    const qs = q.toString();
    window.history.replaceState(null, "", `${window.location.pathname}${qs ? `?${qs}` : ""}`);
  };

  const visible = PROJECTS.filter((p) => (type === "all" || p.type === type) && (status === "all" || p.status === status));
  const vis = new Set(visible.map((p) => p.slug));

  return (
    <div className="filter-wrap" data-type={type} data-status={status}>
      <div className="filters wrap-wide" role="group" aria-label={`${sp.filterType} / ${sp.filterStatus}`}>
        <fieldset className="filter-group">
          <legend>{sp.filterType}</legend>
          {TYPES.map((v) => (
            <label key={v} className="chip-radio">
              <input type="radio" name="type" value={v} checked={type === v} onChange={() => update(v, status)} />
              <span>{v === "all" ? sp.all : s.types[v]}</span>
            </label>
          ))}
        </fieldset>
        <fieldset className="filter-group">
          <legend>{sp.filterStatus}</legend>
          {STATUSES.map((v) => (
            <label key={v} className="chip-radio">
              <input type="radio" name="status" value={v} checked={status === v} onChange={() => update(type, v)} />
              <span>{v === "all" ? sp.all : s.statuses[v]}</span>
            </label>
          ))}
        </fieldset>
        <p className="filter-count" aria-live="polite">
          {sp.showing.replace("{n}", formatNumber(locale, visible.length)).replace("{total}", formatNumber(locale, PROJECTS.length))}
        </p>
      </div>
      {/* hide filtered-out cards via a generated stylesheet, so server-rendered markup stays intact */}
      <style>{PROJECTS.filter((p) => !vis.has(p.slug))
        .map((p) => `.project-list > li[data-slug="${p.slug}"]{display:none}`)
        .join("")}</style>
      {children}
      {visible.length === 0 && (
        <div className="filter-empty wrap-wide">
          <p>{sp.empty}</p>
          <button type="button" className="btn btn-outline" onClick={() => update("all", "all")}>
            {sp.reset}
          </button>
        </div>
      )}
    </div>
  );
}
