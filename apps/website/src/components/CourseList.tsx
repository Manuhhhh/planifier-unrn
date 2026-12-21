import { AnimatePresence } from "motion/react";
import { useDeferredValue, useEffect, useEffectEvent, useMemo, useRef, useState } from "react";
import {
  APPROVED_SLOT,
  addCourse,
  addTo,
  canRetake,
  goTo,
  locate,
  problemsFor,
  searchCourses,
  stepSlot,
} from "planner";
import type { Course, CourseCode, StudyPlan } from "planner";
import { CAREER, CURRICULUM, SISTEMAS_ID } from "../career.ts";
import { byCode, nameOf } from "../courses.ts";
import { useCoarsePointer } from "../hooks/useCoarsePointer.ts";
import { courseMeta, summarizeProblems, slotLabel, yearLabel } from "../labels.ts";
import { useDrag } from "./Drag.tsx";
import { SELECTION_SHEET_ROOM, SelectionSheet } from "./SelectionSheet.tsx";
import { useTraceTarget } from "./Trace.tsx";
import { ArrowRight, ChevronDown, Plus } from "./icons.tsx";
import { Button, fieldClass, selectClass } from "./ui.tsx";

interface Props {
  plan: StudyPlan;
  query: string;
  onlyEnabled: boolean;
  onQueryChange: (query: string) => void;
  onOnlyEnabledChange: (value: boolean) => void;
  onChange: (plan: StudyPlan) => void;
}

/** The courses left to plan: first the ones that fit the chosen cuatrimestre, then the rest. */
export function CourseList({
  plan,
  query,
  onlyEnabled,
  onQueryChange,
  onOnlyEnabledChange,
  onChange,
}: Props) {
  // The input follows every keystroke; the list catches up when the browser has a moment.
  const listedQuery = useDeferredValue(query);
  const searching = listedQuery.trim() !== "";

  const { enabled, locked } = useMemo(() => {
    const listed = searchCourses(listedQuery, CURRICULUM).filter(
      (code) => locate(plan, code) === undefined || canRetake(plan, code),
    );
    const fits = (code: CourseCode) =>
      problemsFor(byCode.get(code)!, plan, plan.active, CURRICULUM).length === 0;
    return { enabled: listed.filter(fits), locked: listed.filter((code) => !fits(code)) };
  }, [plan, listedQuery]);

  // With nothing to add here the rest shows by itself: an empty list would explain nothing.
  const showLocked = !onlyEnabled || enabled.length === 0 || searching;
  const order = showLocked ? [...enabled, ...locked] : enabled;

  // With a finger a tap only selects; a sheet shows the courses' relations and asks to confirm.
  const touch = useCoarsePointer();
  const [selected, setSelected] = useState<string[]>([]);
  const chosen = selected.filter((code) => order.includes(code));
  // The selection belongs to the cuatrimestre it was made for.
  useEffect(() => setSelected([]), [plan.active]);

  const root = useRef<HTMLDivElement>(null);
  const advance = () => {
    onChange(stepSlot(plan, 1));
    // The list is another one now, so it starts from its top; a phone scrolls the whole page.
    root.current?.parentElement?.scrollTo({ top: 0 });
  };

  // Enter moves on too, unless it belongs to something: a focused control, a dialog or a search.
  const onEnter = useEffectEvent((event: KeyboardEvent) => {
    if (event.key !== "Enter" || event.repeat || event.defaultPrevented) return;
    if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    if (document.querySelector("[aria-modal=true], [role=menu]")) return;
    const target = event.target as HTMLElement;
    // The input itself, not the deferred list: Enter can arrive before the list has caught up.
    if (target === document.body || (target.id === "course-search" && !query.trim())) advance();
  });
  useEffect(() => {
    const listener = (event: KeyboardEvent) => onEnter(event);
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, []);

  const { dragging, begin, justDragged } = useDrag();
  const covered = new Set(dragging?.source.order ? dragging.codes : []);

  const add = (code: string) => {
    if (justDragged()) return;
    if (!touch) return onChange(addCourse(plan, code));
    setSelected((codes) =>
      codes.includes(code) ? codes.filter((entry) => entry !== code) : [...codes, code],
    );
  };

  const rows = (codes: readonly CourseCode[]) =>
    codes.map((code, index) => {
      const course = byCode.get(code)!;
      const newYear = !searching && course.year !== byCode.get(codes[index - 1] ?? "")?.year;
      return (
        <li key={code}>
          {newYear && (
            <h3 className="px-4 pt-5 pb-1.5 font-semibold text-muted md:px-6">
              {yearLabel(course.year)}
            </h3>
          )}
          <CourseRow
            course={course}
            plan={plan}
            withYear={searching}
            covered={covered.has(code) || chosen.includes(code)}
            onPress={(event) => begin(event, { code, order })}
            onAdd={() => add(code)}
          />
        </li>
      );
    });

  // The room for the sheet is kept whether or not something is selected, so selecting never moves the list.
  return (
    <div ref={root} className={touch ? SELECTION_SHEET_ROOM : "pb-6"}>
      <div className="z-10 border-b border-line bg-sheet px-4 py-4 md:sticky md:top-0 md:px-6">
        <label className="mb-3 flex items-center justify-between gap-3" data-guide="destination">
          <span className="font-semibold whitespace-nowrap">Agregar en</span>
          <select
            value={plan.active}
            onChange={(event) => onChange(goToSlot(plan, Number(event.target.value)))}
            className={`${selectClass} min-w-0 flex-1 max-md:h-11`}
          >
            {[APPROVED_SLOT, ...plan.terms.keys()].map((slot) => (
              <option key={slot} value={slot}>
                {slotLabel(plan, slot)}
              </option>
            ))}
            <option value={plan.terms.length}>Un cuatrimestre nuevo</option>
          </select>
        </label>
        <Button
          data-guide="next-slot"
          aria-keyshortcuts="Enter"
          onClick={advance}
          className="mb-3 w-full"
        >
          Siguiente cuatrimestre <ArrowRight />
          <kbd className="ml-auto font-sans text-sm text-muted max-md:hidden">Enter</kbd>
        </Button>
        <input
          id="course-search"
          data-guide="course-search"
          type="search"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="Buscar por nombre o tema"
          aria-label="Buscar materias"
          className={`${fieldClass} w-full max-md:h-11`}
        />
      </div>

      {(!CAREER.correlatives || CAREER.id !== SISTEMAS_ID) && (
        <p role="note" className="border-b border-line bg-ochre-tint px-4 py-3 text-sm md:px-6">
          <strong className="font-semibold text-ochre">
            {CAREER.correlatives ? "Plan sin revisar." : "Correlativas no verificadas."}
          </strong>{" "}
          {CAREER.correlatives
            ? "Se extrajo automáticamente. Confirmá las correlativas en el plan oficial."
            : "Este plan no las tiene cargadas y todas las materias aparecen habilitadas. Consultá el plan oficial."}
        </p>
      )}

      <div data-guide="course-list" className="select-none">
        {enabled.length > 0 && (
          <section aria-labelledby="enabled-title">
            <h2 id="enabled-title" className="px-4 pt-5 text-lg font-semibold md:px-6">
              {plan.active === APPROVED_SLOT ? "Podés marcarlas" : "Podés cursarlas"}{" "}
              <span className="font-normal text-muted">{enabled.length}</span>
            </h2>
            <ul>{rows(enabled)}</ul>
          </section>
        )}

        {order.length === 0 && locked.length === 0 && (
          <p className="px-4 py-6 text-muted md:px-6">
            {searching
              ? "Ninguna materia sin planificar coincide con la búsqueda."
              : "Ya ubicaste todas las materias de la carrera."}
          </p>
        )}

        {locked.length > 0 && (
          <section
            aria-labelledby="locked-title"
            className={enabled.length > 0 ? "mt-6 border-t border-line" : ""}
          >
            <h2 id="locked-title" className="text-lg font-semibold">
              {enabled.length === 0 || searching ? (
                <span className="block px-4 pt-5 md:px-6">
                  Todavía no podés cursarlas{" "}
                  <span className="font-normal text-muted">{locked.length}</span>
                </span>
              ) : (
                <button
                  type="button"
                  aria-expanded={showLocked}
                  onClick={() => onOnlyEnabledChange(!onlyEnabled)}
                  className="flex w-full items-center justify-between gap-2 px-4 py-4 text-left -outline-offset-2 hover:bg-tint md:px-6"
                >
                  <span>
                    Todavía no podés cursarlas{" "}
                    <span className="font-normal text-muted">{locked.length}</span>
                  </span>
                  <ChevronDown
                    className={`text-muted transition-transform duration-200 ${showLocked ? "rotate-180" : ""}`}
                  />
                </button>
              )}
            </h2>
            {showLocked && <ul>{rows(locked)}</ul>}
          </section>
        )}
      </div>

      <AnimatePresence>
        {touch && chosen.length > 0 && (
          <SelectionSheet
            plan={plan}
            codes={chosen}
            onCancel={() => setSelected([])}
            onConfirm={() => {
              onChange(chosen.reduce(addCourse, plan));
              setSelected([]);
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

/** Chooses the slot that receives courses, opening a new cuatrimestre when it is past the last. */
const goToSlot = (plan: StudyPlan, slot: number) =>
  slot < plan.terms.length ? goTo(plan, slot) : addTo(plan, [], slot);

function CourseRow({
  course,
  plan,
  withYear,
  covered,
  onPress,
  onAdd,
}: {
  course: Course;
  plan: StudyPlan;
  withYear: boolean;
  /** Inside the run being dragged over, or picked with a finger. */
  covered: boolean;
  onPress: (event: React.PointerEvent) => void;
  onAdd: () => void;
}) {
  const trace = useTraceTarget([course.code]);
  const problems = problemsFor(course, plan, plan.active, CURRICULUM);

  return (
    <button
      type="button"
      {...trace}
      data-testid="card"
      data-course={course.code}
      aria-pressed={covered || undefined}
      onPointerDown={onPress}
      onClick={onAdd}
      className={`group flex w-full items-start gap-3 border-b border-line px-4 py-2.5 text-left -outline-offset-2 md:px-6 ${
        covered ? "bg-garnet-tint" : "hover:bg-tint"
      }`}
    >
      <span className="min-w-0 flex-1">
        <span className={`block ${problems.length > 0 ? "" : "font-medium"}`}>{course.name}</span>
        <span className="block text-sm text-muted">{courseMeta(course, withYear)}</span>
        {canRetake(plan, course.code) && (
          <span className="block text-sm font-semibold text-ochre">
            Desaprobada: agregala para volver a cursarla.
          </span>
        )}
        {problems.length > 0 && (
          <span className="block text-sm text-muted">{summarizeProblems(problems, nameOf)}</span>
        )}
      </span>
      <Plus className="mt-0.5 size-5 text-line-strong group-hover:text-garnet group-focus-visible:text-garnet" />
    </button>
  );
}
