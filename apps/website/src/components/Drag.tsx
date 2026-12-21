import { createContext, useContext, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { createPortal } from "react-dom";
import { addCourse, addTo, moveCourse } from "planner";
import type { CourseCode, StudyPlan } from "planner";
import { nameOf, plural } from "../courses.ts";
import { rangeBetween } from "../dragRange.ts";

interface Source {
  code: CourseCode;
  /** Courses of the list in display order; absent when the course is dragged out of the plan. */
  order?: readonly CourseCode[];
}

interface Dragging {
  source: Source;
  codes: CourseCode[];
  x: number;
  y: number;
  /** Slot under the pointer, if any. */
  over: number | undefined;
}

interface DragState {
  dragging: Dragging | undefined;
  /** Starts following a press; it becomes a drag once the pointer moves. */
  begin: (event: React.PointerEvent, source: Source) => void;
  /** True for the click that ends a drag, which must not count as a click. */
  justDragged: () => boolean;
}

const DragContext = createContext<DragState | null>(null);

/** Pointer travel that turns a press into a drag. */
const THRESHOLD = 6;
/** The board scrolls while something is dragged this close to its sides. */
const EDGE = 56;

/**
 * Drag and drop of courses. A drag that starts down or up the list takes the whole run it covers;
 * one that heads anywhere else carries only its course, whatever it passes over. Dropping on a
 * cuatrimestre adds (or, from the plan, moves) there. Elements take part through attributes:
 * `data-slot` marks a place to drop, `data-course` a course of the list.
 */
export function DragProvider({
  plan,
  onChange,
  children,
}: {
  plan: StudyPlan;
  onChange: (plan: StudyPlan) => void;
  children: ReactNode;
}) {
  const [press, setPress] = useState<{ source: Source; x: number; y: number }>();
  const [dragging, setDragging] = useState<Dragging>();
  const ended = useRef(false);
  // The listeners read the latest drag and plan without being set up again on every move.
  const latest = useRef({ dragging, plan, onChange });
  latest.current = { dragging, plan, onChange };

  useEffect(() => {
    if (press === undefined) return;
    const { source } = press;
    const root = document.documentElement;
    const board = document.querySelector<HTMLElement>("[data-board]");
    let sideways = 0;
    let sweeping = false;

    const move = (event: PointerEvent) => {
      const { clientX: x, clientY: y } = event;
      const now = latest.current.dragging;
      if (!now && Math.hypot(x - press.x, y - press.y) < THRESHOLD) return;
      if (!now) sweeping = Math.abs(y - press.y) > 3 * Math.abs(x - press.x);
      root.dataset.dragging = "";
      const under = document.elementFromPoint(x, y);
      const slot = under?.closest<HTMLElement>("[data-slot]")?.dataset.slot;
      const course = under?.closest<HTMLElement>("[data-course]")?.dataset.course;
      const codes =
        sweeping && source.order && course !== undefined
          ? rangeBetween(source.order, source.code, course)
          : (now?.codes ?? [source.code]);
      const box = board?.getBoundingClientRect();
      const inside = box && y > box.top && y < box.bottom;
      sideways = !inside
        ? 0
        : x > box.right - EDGE
          ? 1
          : x > box.left && x < box.left + EDGE
            ? -1
            : 0;
      setDragging({ source, codes, x, y, over: slot === undefined ? undefined : Number(slot) });
    };
    const scroll = setInterval(() => {
      if (sideways !== 0) board?.scrollBy({ left: sideways * 14 });
    }, 16);

    const stop = () => {
      delete root.dataset.dragging;
      setPress(undefined);
      setDragging(undefined);
    };
    const drop = (event: PointerEvent) => {
      const { dragging: now, plan, onChange } = latest.current;
      if (now) {
        ended.current = true;
        // The click, if any, follows this pointerup right away; after it, clicks count again.
        setTimeout(() => (ended.current = false));
        const overList = document
          .elementFromPoint(event.clientX, event.clientY)
          ?.closest("[data-course]");
        if (now.over !== undefined) {
          const next = source.order
            ? addTo(plan, now.codes, now.over)
            : moveCourse(plan, source.code, now.over);
          if (next !== plan) onChange(next);
        } else if (source.order && overList && now.codes.length > 1) {
          onChange(now.codes.reduce(addCourse, plan));
        }
      }
      stop();
    };
    const cancel = (event: KeyboardEvent) => {
      if (event.key === "Escape") stop();
    };

    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", drop);
    window.addEventListener("pointercancel", stop);
    window.addEventListener("keydown", cancel);
    return () => {
      clearInterval(scroll);
      delete root.dataset.dragging;
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", drop);
      window.removeEventListener("pointercancel", stop);
      window.removeEventListener("keydown", cancel);
    };
  }, [press]);

  const begin: DragState["begin"] = (event, source) => {
    // Touch keeps scrolling the page; only a mouse or pen starts a drag.
    if (event.pointerType === "touch" || event.button !== 0) return;
    setPress({ source, x: event.clientX, y: event.clientY });
  };

  return (
    <DragContext.Provider value={{ dragging, begin, justDragged: () => ended.current }}>
      {children}
      {dragging &&
        createPortal(
          <div
            aria-hidden="true"
            className="pointer-events-none fixed z-50 max-w-64 truncate rounded-control bg-garnet-fill px-3 py-2 font-semibold text-garnet-ink shadow-[0_8px_24px_rgb(10_25_20/0.25)]"
            style={{ left: dragging.x + 14, top: dragging.y + 10 }}
          >
            {dragging.codes.length === 1
              ? nameOf(dragging.codes[0]!)
              : plural(dragging.codes.length)}
          </div>,
          document.body,
        )}
    </DragContext.Provider>
  );
}

export function useDrag(): DragState {
  const state = useContext(DragContext);
  if (!state) throw new Error("useDrag needs a DragProvider");
  return state;
}
