import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { FocusEvent, PointerEvent, ReactNode } from "react";
import type { CourseCode, StudyPlan } from "planner";
import { CURRICULUM } from "../career.ts";
import { traceOf } from "../trace.ts";
import type { Trace } from "../trace.ts";

interface TraceState {
  /** Courses pointed at: one, or all of a cuatrimestre. */
  codes: readonly CourseCode[] | undefined;
  trace: Trace | undefined;
  show: (codes: readonly CourseCode[]) => void;
  hide: () => void;
}

const TraceContext = createContext<TraceState | null>(null);

/** Sweeping the pointer across the page must not light up every course on its way. */
const SHOW_DELAY = 90;

/** Holds which courses are pointed at, so the list, the board and the bar under it all agree. */
export function TraceProvider({ plan, children }: { plan: StudyPlan; children: ReactNode }) {
  // Kept with the plan it was shown for: any change to the plan clears it.
  const [shown, setShown] = useState<{ codes: readonly CourseCode[]; plan: StudyPlan }>();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const codes = shown?.plan === plan ? shown.codes : undefined;
  const value = useMemo<TraceState>(
    () => ({
      codes,
      trace: codes && traceOf(codes, CURRICULUM),
      show: (next) => {
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setShown({ codes: next, plan }), SHOW_DELAY);
      },
      hide: () => {
        clearTimeout(timer.current);
        setShown(undefined);
      },
    }),
    [codes, plan],
  );
  return <TraceContext.Provider value={value}>{children}</TraceContext.Provider>;
}

export function useTrace(): TraceState {
  const state = useContext(TraceContext);
  if (!state) throw new Error("useTrace needs a TraceProvider");
  return state;
}

/** Props that trace `codes` while the pointer or the keyboard focus is on the element. */
export function useTraceTarget(codes: readonly CourseCode[]) {
  const { show, hide } = useTrace();
  return {
    onPointerEnter: (event: PointerEvent) => {
      if (event.pointerType !== "touch") show(codes);
    },
    // A finger leaves as soon as it lifts; what it tapped stays shown until something else is.
    onPointerLeave: (event: PointerEvent) => {
      if (event.pointerType !== "touch") hide();
    },
    // Only the keyboard: a press focuses a button too.
    onFocus: (event: FocusEvent<Element>) => {
      if (event.target.matches(":focus-visible")) show(codes);
    },
    onBlur: hide,
  };
}
