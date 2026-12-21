import { AnimatePresence, motion } from "motion/react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  APPROVED_SLOT,
  addTo,
  clearSlot,
  goTo,
  moveCourse,
  planProblems,
  problemsFor,
  rearrange,
  removeCourse,
  removeTerm,
  slotCourses,
  toggleFailed,
} from "planner";
import type { CourseCode, PlanProblem, StudyPlan } from "planner";
import { CURRICULUM } from "../career.ts";
import { byCode, nameOf, plural } from "../courses.ts";
import { describeProblem, slotLabel } from "../labels.ts";
import type { Trace, TraceLink } from "../trace.ts";
import { useConfirm } from "./Confirm.tsx";
import { useDrag } from "./Drag.tsx";
import { Menu } from "./Menu.tsx";
import type { MenuItem } from "./Menu.tsx";
import { StartSelect } from "./StartSelect.tsx";
import { useTrace, useTraceTarget } from "./Trace.tsx";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CircleX,
  Close,
  Eraser,
  More,
  Plus,
  Shuffle,
  Warning,
} from "./icons.tsx";
import { Button, IconButton, columnWidthClass } from "./ui.tsx";

const ease = [0.16, 1, 0.3, 1] as const;

interface Props {
  plan: StudyPlan;
  onChange: (plan: StudyPlan) => void;
  /** Called when a cuatrimestre asks for courses, so the list can come forward. */
  onPick: () => void;
}

/** The whole plan: one column per cuatrimestre, with the correlatives of a course drawn over it. */
export function Board({ plan, onChange, onPick }: Props) {
  const problems = planProblems(plan, CURRICULUM);
  const { trace } = useTrace();
  const { dragging } = useDrag();
  const scroller = useRef<HTMLDivElement>(null);
  const slots = [APPROVED_SLOT, ...plan.terms.keys()];

  // The cuatrimestre that receives courses is always in view.
  useEffect(() => {
    const column = scroller.current?.querySelector(`[data-slot="${plan.active}"]`);
    if (matchMedia("(min-width: 768px)").matches) {
      column?.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "smooth" });
    }
  }, [plan.active, plan.id]);

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col">
      <Summary plan={plan} problems={problems} onChange={onChange} />
      <div ref={scroller} data-board className="min-h-0 flex-1 p-4 md:overflow-auto md:p-6">
        <div className="relative flex min-h-full gap-6 max-md:flex-col md:w-max">
          {slots.map((slot) => (
            <Column
              key={slot}
              plan={plan}
              slot={slot}
              problems={problems}
              onChange={onChange}
              onPick={onPick}
            />
          ))}
          <button
            type="button"
            data-slot={plan.terms.length}
            onClick={() => {
              onChange(addTo(plan, [], plan.terms.length));
              onPick();
            }}
            className={`${columnWidthClass} flex h-14 items-center justify-center gap-2 rounded-control border border-dashed border-line-strong md:w-48 ${
              dragging?.over === plan.terms.length
                ? "border-solid border-garnet bg-garnet-tint"
                : "hover:border-solid hover:border-ink hover:bg-sheet"
            }`}
          >
            <Plus /> Cuatrimestre
          </button>
          {trace && !dragging && <Ribbon trace={trace} plan={plan} />}
        </div>
      </div>
    </div>
  );
}

/** How far the plan is, what is wrong with it, and when it starts. */
function Summary({
  plan,
  problems,
  onChange,
}: {
  plan: StudyPlan;
  problems: PlanProblem[];
  onChange: (plan: StudyPlan) => void;
}) {
  const planned = [...plan.approved, ...plan.terms.flat()];
  const failed = plan.failed?.length ?? 0;
  const { show } = useTrace();
  const [note, setNote] = useState<string>();
  useEffect(() => {
    if (note === undefined) return;
    const timer = setTimeout(() => setNote(undefined), 8000);
    return () => clearTimeout(timer);
  }, [note]);

  // Each press goes to the next conflict, wherever it is on the board.
  const next = useRef(0);
  const showProblem = () => {
    const entry = problems[next.current++ % problems.length]!;
    const card = document.querySelector<HTMLElement>(`[data-planned="${entry.code}"]`);
    card?.scrollIntoView({ block: "center", inline: "center", behavior: "smooth" });
    card?.focus({ preventScroll: true });
    // Lights it up with its correlatives, so the eye finds it.
    show([entry.code]);
  };

  const rearrangePlan = () => {
    const { plan: changed, moved } = rearrange(plan, CURRICULUM);
    onChange(changed);
    setNote(
      `Se reacomodaron ${plural(moved.length)}. El plan termina en ${slotLabel(changed, changed.terms.length - 1)}.`,
    );
  };

  return (
    <div className="border-b border-line px-4 py-3 md:px-6">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
        <h2 className="text-lg font-semibold">Tu plan</h2>
        <p>
          <strong className="font-semibold">{planned.length}</strong> de {CURRICULUM.length}{" "}
          materias
        </p>
        <div data-testid="status" role="status">
          {problems.length > 0 ? (
            <Button
              variant="quiet"
              onClick={showProblem}
              className="-mx-3 font-semibold text-ochre underline decoration-1 underline-offset-4"
            >
              <Warning />
              {problems.length === 1
                ? "1 materia con conflictos"
                : `${problems.length} materias con conflictos`}
            </Button>
          ) : (
            planned.length > 0 && (
              <span className="inline-flex items-center gap-2 text-ok">
                <Check /> Sin conflictos
              </span>
            )
          )}
        </div>
        <StartSelect plan={plan} onChange={onChange} />
      </div>
      {failed > 0 && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 bg-ochre-tint px-4 py-3">
          <p className="max-w-[70ch] text-sm">
            <strong className="font-semibold">
              Marcaste {failed === 1 ? "1 materia desaprobada" : `${failed} materias desaprobadas`}.
            </strong>{" "}
            Reacomodar vuelve a ubicarlas, junto con las que dependen de ellas, lo antes posible y
            sin sobrecargar ningún cuatrimestre.
          </p>
          <Button variant="primary" onClick={rearrangePlan}>
            <Shuffle /> Reacomodar
          </Button>
        </div>
      )}
      {note && (
        <p role="status" className="mt-2 text-sm text-ok">
          {note}
        </p>
      )}
    </div>
  );
}

function Column({
  plan,
  slot,
  problems,
  onChange,
  onPick,
}: Props & {
  slot: number;
  problems: PlanProblem[];
}) {
  const confirm = useConfirm();
  const { dragging } = useDrag();
  const courses = slotCourses(plan, slot);
  const hours = courses.reduce((sum, code) => sum + (byCode.get(code)?.hours ?? 0), 0);
  const label = slotLabel(plan, slot);
  const active = slot === plan.active;
  const over = dragging?.over === slot;
  const trace = useTraceTarget(courses);

  const choose = () => {
    onChange(goTo(plan, slot));
    onPick();
  };

  const items: MenuItem[] = [
    {
      label: "Vaciar",
      icon: <Eraser />,
      disabled: courses.length === 0,
      onSelect: async () => {
        const confirmed = await confirm({
          title: `¿Vaciar ${label}?`,
          message: `Se quitan sus ${plural(courses.length)} del plan. El cuatrimestre queda vacío.`,
          confirmLabel: "Vaciar",
        });
        if (confirmed) onChange(clearSlot(plan, slot));
      },
    },
  ];
  if (slot !== APPROVED_SLOT) {
    items.push({
      label: "Quitar cuatrimestre",
      icon: <Close />,
      disabled: plan.terms.length === 1,
      onSelect: async () => {
        const confirmed =
          courses.length === 0 ||
          (await confirm({
            title: `¿Quitar ${label}?`,
            message: `Se quitan también sus ${plural(courses.length)} del plan.`,
            confirmLabel: "Quitar cuatrimestre",
          }));
        if (confirmed) onChange(removeTerm(plan, slot));
      },
    });
  }

  return (
    <section
      data-slot={slot}
      data-testid="slot"
      aria-label={label}
      aria-current={active || undefined}
      className={`${columnWidthClass} flex scroll-m-6 flex-col rounded-control border bg-sheet transition-colors duration-150 ${
        over ? "border-garnet bg-garnet-tint" : active ? "border-target" : "border-line"
      }`}
    >
      <div
        className={`flex items-start gap-1 border-b py-1.5 pr-1.5 ${
          active ? "on-cloth border-target bg-target text-cloth-ink" : "border-line"
        }`}
        {...(courses.length > 0 ? trace : {})}
      >
        <button
          type="button"
          aria-label={`Agregar materias en ${label}`}
          onClick={choose}
          className="min-w-0 flex-1 px-3 py-1 text-left -outline-offset-2"
        >
          <span className="block font-semibold">{label}</span>
          <span className={`block text-sm ${active ? "text-cloth-muted" : "text-muted"}`}>
            {plural(courses.length)}
            {slot !== APPROVED_SLOT && hours > 0 && ` · ${hours} h`}
          </span>
        </button>
        {(courses.length > 0 || items.length > 1) && (
          <Menu
            label={`Opciones de ${label}`}
            items={items}
            className={`flex size-8 items-center justify-center rounded-control max-md:size-11 ${
              active ? "hover:bg-cloth-line" : "text-muted hover:bg-tint hover:text-ink"
            }`}
          >
            <More />
          </Menu>
        )}
      </div>

      <ul className="flex flex-col gap-2 p-2">
        <AnimatePresence initial={false}>
          {courses.map((code) => (
            <PlannedCourse
              key={code}
              code={code}
              slot={slot}
              issues={problems.find((entry) => entry.slot === slot && entry.code === code)}
              plan={plan}
              onChange={onChange}
            />
          ))}
        </AnimatePresence>
      </ul>

      {/* The bottom of a column says what can be done with it, in place of a separate guide. */}
      <div className="p-2 pt-0">
        {dragging ? (
          <DropHint plan={plan} slot={slot} codes={dragging.codes} />
        ) : active ? (
          <p className="border border-dashed border-line-strong px-3 py-3 text-sm text-muted">
            {slot === APPROVED_SLOT
              ? "Elegí en la lista las materias que ya aprobaste."
              : courses.length === 0
                ? "Elegí una materia de la lista, o arrastrala hasta acá."
                : "Las materias que elijas en la lista se agregan acá."}
          </p>
        ) : (
          <button
            type="button"
            onClick={choose}
            className="flex h-10 w-full items-center gap-2 rounded-control px-3 text-muted hover:bg-tint hover:text-ink max-md:h-11"
          >
            <Plus /> {slot === APPROVED_SLOT ? "Agregar aprobadas" : "Agregar materias"}
          </button>
        )}
      </div>
    </section>
  );
}

/** Whether what is being dragged fits a cuatrimestre, said on the cuatrimestre itself. */
function DropHint({
  plan,
  slot,
  codes,
}: {
  plan: StudyPlan;
  slot: number;
  codes: readonly CourseCode[];
}) {
  const rest = codes.reduce(removeCourse, plan);
  const conflicts = codes.flatMap((code) =>
    problemsFor(byCode.get(code)!, rest, slot, CURRICULUM).slice(0, 1),
  );
  const [first] = conflicts;
  return first === undefined ? (
    <p className="flex items-center gap-2 px-3 py-2.5 text-sm font-semibold text-ok">
      <Check /> {codes.length === 1 ? "Va bien acá" : "Van bien acá"}
    </p>
  ) : (
    <p className="px-3 py-2.5 text-sm text-ochre">
      {conflicts.length === 1
        ? describeProblem(first, rest, nameOf)
        : `${conflicts.length} de ${codes.length} tendrían conflictos.`}
    </p>
  );
}

const ROLE_CLASS = {
  focus: "border-garnet bg-garnet text-garnet-ink",
  needs: "border-garnet bg-garnet-tint",
  enables: "border-garnet bg-garnet-tint",
} as const;

function PlannedCourse({
  code,
  slot,
  issues,
  plan,
  onChange,
}: {
  code: CourseCode;
  slot: number;
  issues: PlanProblem | undefined;
  plan: StudyPlan;
  onChange: (plan: StudyPlan) => void;
}) {
  const { trace } = useTrace();
  const target = useTraceTarget([code]);
  const { dragging, begin, justDragged } = useDrag();
  const failed = plan.failed?.includes(code) ?? false;
  const role = trace?.roleOf.get(code);
  const held = dragging?.source.code === code && !dragging.source.order;
  // With a course being traced, the ones not joined to it step back.
  const faded = trace !== undefined && !role;
  const name = nameOf(code);

  const move = (to: number): MenuItem => ({
    label:
      to === plan.terms.length ? "Mover a un cuatrimestre nuevo" : `Mover a ${slotLabel(plan, to)}`,
    icon: to < slot ? <ArrowLeft /> : <ArrowRight />,
    onSelect: () => onChange(moveCourse(plan, code, to)),
  });
  const items: MenuItem[] = [
    ...(slot === APPROVED_SLOT ? [] : [move(slot - 1)]),
    move(slot + 1),
    ...(slot === APPROVED_SLOT
      ? []
      : [
          {
            label: failed ? "Quitar la marca de desaprobada" : "Marcar como desaprobada",
            icon: <CircleX />,
            onSelect: () => onChange(toggleFailed(plan, code)),
          },
        ]),
    {
      label: "Quitar del plan",
      icon: <Close />,
      onSelect: () => onChange(removeCourse(plan, code)),
    },
  ];

  return (
    <motion.li
      layout="position"
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: held ? 0.4 : 1, y: 0 }}
      exit={{ opacity: 0, transition: { duration: 0.1 } }}
      transition={{ duration: 0.22, ease }}
      {...target}
      data-planned={code}
      data-testid="planned"
      data-warning={issues ? "" : undefined}
      tabIndex={-1}
      onPointerDown={(event) => {
        if (!(event.target as Element).closest("button")) begin(event, { code });
      }}
      onClickCapture={(event) => justDragged() && event.stopPropagation()}
      className={`relative z-2 cursor-grab rounded-control border transition-[background-color,border-color,color] duration-150 ${
        role
          ? ROLE_CLASS[role]
          : faded
            ? "border-line bg-sheet text-muted"
            : issues
              ? "border-ochre bg-ochre-tint"
              : "border-line bg-sheet"
      }`}
    >
      <div className="flex items-start">
        <p className="min-w-0 flex-1 py-2 pl-3 leading-snug font-medium text-balance">
          <span className={failed ? "line-through" : ""}>{name}</span>
          {failed && <span className="block text-sm font-semibold">Desaprobada</span>}
        </p>
        <Menu
          label={`Opciones de ${name}`}
          items={items}
          className="flex h-9 w-7 shrink-0 items-center justify-center rounded-control opacity-70 hover:opacity-100 max-md:size-11"
        >
          <More />
        </Menu>
        <IconButton
          aria-label={`Quitar ${name}`}
          title="Quitar del plan"
          onClick={() => onChange(removeCourse(plan, code))}
          className={`h-9! w-7! max-md:size-11! ${role === "focus" ? "text-inherit!" : ""}`}
        >
          <Close />
        </IconButton>
      </div>
      {issues && (
        <ul
          className={`flex flex-col gap-1 px-3 pb-2 text-sm leading-snug ${role === "focus" || faded ? "" : "text-ochre"}`}
        >
          {issues.problems.map((problem) => (
            <li key={JSON.stringify(problem)}>{describeProblem(problem, plan, nameOf)}</li>
          ))}
        </ul>
      )}
    </motion.li>
  );
}

interface Band extends TraceLink {
  d: string;
  /** The course it leaves is not before the one that needs it. */
  conflict: boolean;
}

/**
 * The ribbon: a band from each course to the one that needs it, over the board. Solid when the
 * cursada is enough, dashed when it takes the final, ochre when the order is wrong.
 */
function Ribbon({ trace, plan }: { trace: Trace; plan: StudyPlan }) {
  const svg = useRef<SVGSVGElement>(null);
  const [bands, setBands] = useState<Band[]>([]);

  useLayoutEffect(() => {
    const board = svg.current?.parentElement;
    if (!board || matchMedia("(max-width: 767px)").matches) return;
    const origin = board.getBoundingClientRect();
    const boxOf = (code: CourseCode) =>
      board.querySelector(`[data-planned="${code}"]`)?.getBoundingClientRect();
    setBands(
      trace.links.flatMap((link) => {
        const from = boxOf(link.from);
        const to = boxOf(link.to);
        if (!from || !to) return [];
        const conflict = to.left <= from.left;
        const x1 = from.right - origin.left;
        const y1 = from.top + Math.min(from.height / 2, 20) - origin.top;
        const y2 = to.top + Math.min(to.height / 2, 20) - origin.top;
        // Out of order, it turns back on the right side of both instead of crossing them.
        const x2 = (conflict ? to.right : to.left) - origin.left;
        const bend = conflict ? 26 : Math.max(18, (x2 - x1) / 2);
        const d = conflict
          ? `M${x1} ${y1}C${Math.max(x1, x2) + bend} ${y1} ${Math.max(x1, x2) + bend} ${y2} ${x2} ${y2}`
          : `M${x1} ${y1}C${x1 + bend} ${y1} ${x2 - bend} ${y2} ${x2} ${y2}`;
        return [{ ...link, d, conflict }];
      }),
    );
  }, [trace, plan]);

  return (
    <svg
      ref={svg}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-1 size-full overflow-visible max-md:hidden"
    >
      {bands.map((band) => (
        <motion.path
          key={`${band.from}>${band.to}`}
          d={band.d}
          fill="none"
          strokeWidth={5}
          className={band.conflict ? "stroke-ochre" : "stroke-garnet"}
          {...(band.kind === "approved"
            ? { strokeDasharray: "10 5", initial: { opacity: 0 }, animate: { opacity: 1 } }
            : { initial: { pathLength: 0 }, animate: { pathLength: 1 } })}
          transition={{ duration: 0.28, ease }}
        />
      ))}
    </svg>
  );
}
