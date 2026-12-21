import { locate, relationsOf } from "planner";
import type { Relation, StudyPlan } from "planner";
import { CAREER, CURRICULUM, SISTEMAS_ID } from "../career.ts";
import { nameOf, plural } from "../courses.ts";
import { useCoarsePointer } from "../hooks/useCoarsePointer.ts";
import { slotLabel } from "../labels.ts";
import { useTrace } from "./Trace.tsx";

/** What the pointed course needs and enables, in words. Says how to use it while nothing is. */
export function TraceBar({ plan }: { plan: StudyPlan }) {
  const { codes } = useTrace();
  const touch = useCoarsePointer();
  return (
    <div
      data-guide="trace-bar"
      data-testid="relations"
      className={`flex shrink-0 items-center gap-x-8 overflow-hidden border-t bg-sheet px-6 text-sm max-md:fixed max-md:inset-x-0 max-md:bottom-0 max-md:z-20 max-md:border-t-2 max-md:border-garnet max-md:px-4 max-md:py-4 md:h-22 md:border-line ${codes === undefined ? "max-md:hidden" : ""}`}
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
    </div>
  );
}

/** What a solid and a dashed band stand for. */
function Key() {
  return (
    <ul className="ml-auto shrink-0 text-muted max-lg:hidden">
      {[
        { text: "Cursada aprobada", dash: undefined },
        { text: "Final aprobado", dash: "7 4" },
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
  const afterYear = CURRICULUM.find((course) => course.code === code)?.plannedAfterYear;
  return (
    <div className="grid w-full gap-x-8 gap-y-2 md:grid-cols-[minmax(10rem,16rem)_1fr_1fr]">
      <p className="line-clamp-3 font-semibold text-garnet max-md:line-clamp-1">{nameOf(code)}</p>
      <Relations
        title="Necesita"
        relations={requires}
        none={
          afterYear === undefined
            ? "Ninguna materia previa."
            : `Las materias hasta ${afterYear}.º año, aprobadas.`
        }
        plan={plan}
        showMissing
      />
      <Relations title="Habilita" relations={enables} none="Ninguna materia." plan={plan} />
    </div>
  );
}

function Relations({
  title,
  relations,
  none,
  plan,
  showMissing = false,
}: {
  title: string;
  relations: Relation[];
  none: string;
  plan: StudyPlan;
  /** Says which ones are not in the plan; only matters for what is needed. */
  showMissing?: boolean;
}) {
  return (
    <p className="line-clamp-3 min-w-0">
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
            {showMissing && locate(plan, relation.code) === undefined && (
              <span className="text-ochre"> sin planificar</span>
            )}
          </span>
        ))
      )}
    </p>
  );
}
