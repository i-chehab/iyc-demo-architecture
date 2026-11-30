"use client";

import { createContext, useContext, useMemo, useState } from "react";
import type { ViewId } from "@/lib/villa";

export type TimeOfDay = "day" | "night";

interface ExperienceState {
  view: ViewId;
  setView: (v: ViewId) => void;
  time: TimeOfDay;
  setTime: (t: TimeOfDay) => void;
}

const Ctx = createContext<ExperienceState | null>(null);

export function ExperienceProvider({ children }: { children: React.ReactNode }) {
  const [view, setView] = useState<ViewId>("exterior");
  const [time, setTime] = useState<TimeOfDay>("day");
  const value = useMemo(() => ({ view, setView, time, setTime }), [view, time]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useExperience() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useExperience outside ExperienceProvider");
  return v;
}
