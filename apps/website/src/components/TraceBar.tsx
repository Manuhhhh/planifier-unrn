import { locate, problemsFor, relationsOf } from "planner";
import type { Problem, Relation, StudyPlan } from "planner";
import { CAREER, CURRICULUM, SISTEMAS_ID } from "../career.ts";
import { byCode, nameOf, plural } from "../courses.ts";
import { useCoarsePointer } from "../hooks/useCoarsePointer.ts";
import { describeProblem, slotLabel } from "../labels.ts";
import { useTrace } from "./Trace.tsx";
import { Close } from "./icons.tsx";
import { IconButton } from "./ui.tsx";

/** What the pointed course needs and enables, in words. Says how to use it while nothing is. */
export function TraceBar({ plan }: { plan: StudyPlan }) {
  const { codes, hide } = useTrace();
  const touch = useCoarsePointer();
  // It grows upwards over the board when there is a lot to say, so nothing is cut or pushed.
  return (
    <div data-guide="trace-bar" className="relative z-5 shrink-0 md:h-22">
      <div
        data-testid="relations"
        className={`flex items-center gap-x-8 border-t bg-sheet px-6 py-3 text-sm max-md:fixed max-md:inset-x-0 max-md:bottom-0 max-md:z-20 max-md:items-start max-md:border-t-2 max-md:border-garnet max-md:px-4 max-md:py-4 md:pointer-events-none md:absolute md:inset-x-0 md:bottom-0 md:min-h-full md:border-line ${codes === undefined ? "max-md:hidden" : ""}`}
      >
        {codes === undefined ? (
          <p className="max-w-[90ch] text-muted">
            <strong className="font-semibold text-ink">
              {touch ? "Tocá" : "Señalá"} una materia para ver qué necesita y qué habilita.
            </strong>{" "}
            Se asume que aprobás los finales de cada cuatrimestre antes de empezar el siguiente.
            {CAREER.id === SISTEMAS_ID && " Correlatividades según la Res. CSDEyVE 015/22."}
          </p>
        ) : codes.length > 1 ? (
          <p className="text-muted">
            Correlativas de las {plural(codes.length)} de{" "}
            <strong className="font-semibold text-ink">
              {slotLabel(plan, locate(plan, codes[0]!) ?? plan.active)}
            </strong>
            .
          </p>
        ) : (
          <CourseRelations code={codes[0]!} plan={plan} />
        )}
        <Key />
        <IconButton aria-label="Cerrar" onClick={hide} className="-mt-2 -mr-2 md:hidden">
          <Close />
        </IconButton>
      </div>
    </div>
  );
}

/** What a solid and a dashed band stand for. */
function Key() {
  return (
    <ul className="ml-auto shrink-0 text-muted max-lg:hidden">
      {[
        { text: "Cursada aprobada", dash: undefined },
        { text: "Final aprobado", dash: "10 5" },
      ].map(({ text, dash }) => (
        <li key={text} className="flex items-center gap-2">
          <svg aria-hidden="true" width="29" height="5" className="shrink-0">
            <path d="M0 2.5H29" strokeWidth="4" strokeDasharray={dash} className="stroke-garnet" />
          </svg>
          {text}
        </li>
      ))}
    </ul>
  );
}

/** The relations of one course as two short lists; shared with the phone's selection sheet. */
export function CourseRelations({ code, plan }: { code: string; plan: StudyPlan }) {
  const { requires, enables } = relationsOf(code, CURRICULUM);
  const course = byCode.get(code)!;
  const afterYear = course.plannedAfterYear;
  // Judged where it is planned or, from the list, where it would go.
  const problems = problemsFor(course, plan, locate(plan, code) ?? plan.active, CURRICULUM);
  return (
    <div className="grid w-full gap-x-8 gap-y-2 md:grid-cols-[minmax(8rem,12rem)_1fr_1fr]">
      <p className="font-semibold text-garnet">{nameOf(code)}</p>
      <Relations
        title="Necesita"
        relations={requires}
        none={
          afterYear === undefined
            ? "Ninguna materia previa."
            : `Las materias hasta ${afterYear}.º año, aprobadas.`
        }
        plan={plan}
        problems={problems}
      />
      <Relations title="Habilita" relations={enables} none="Ninguna materia." plan={plan} />
    </div>
  );
}

/** Why a correlative does not count yet: not planned, failed, or planned too late. */
function whereIs(code: string, plan: StudyPlan): string {
  const slot = locate(plan, code);
  if (slot === undefined) return "sin planificar";
  if (plan.failed?.includes(code)) return "desaprobada";
  return `está en ${slotLabel(plan, slot)}`;
}

function Relations({
  title,
  relations,
  none,
  plan,
  problems = [],
}: {
  title: string;
  relations: Relation[];
  none: string;
  plan: StudyPlan;
  /** What is wrong with the course, told next to the correlative it is about. */
  problems?: readonly Problem[];
}) {
  return (
    <p className="min-w-0">
      <strong className="font-semibold">{title}: </strong>
      {relations.length === 0 ? (
        <span className="text-muted">{none}</span>
      ) : (
        relations.map((relation, index) => (
          <span key={relation.code}>
            {index > 0 && ", "}
            {nameOf(relation.code)}
            <span className="text-muted">
              {relation.kind === "approved" ? " (final)" : " (cursada)"}
            </span>
            {problems.some((problem) => "code" in problem && problem.code === relation.code) && (
              <span className="text-ochre"> {whereIs(relation.code, plan)}</span>
            )}
          </span>
        ))
      )}
      {problems
        .filter((problem) => problem.kind === "term")
        .map((problem) => (
          <span key={problem.kind} className="block text-ochre">
            {describeProblem(problem, plan, nameOf)}
          </span>
        ))}
    </p>
  );
}
