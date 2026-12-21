import { locate, relationsOf } from "planner";
import type { Relation, StudyPlan } from "planner";
import { CAREER, CURRICULUM, SISTEMAS_ID } from "../career.ts";
import { nameOf, plural } from "../courses.ts";
import { slotLabel } from "../labels.ts";
import { useTrace } from "./Trace.tsx";

/** What the pointed course needs and enables, in words. Says how to use it while nothing is. */
export function TraceBar({ plan }: { plan: StudyPlan }) {
  const { codes } = useTrace();
  return (
    <div
      data-guide="trace-bar"
      data-testid="relations"
      className="flex h-22 shrink-0 items-center gap-x-8 overflow-hidden border-t border-line bg-sheet px-6 text-sm max-md:hidden"
    >
      {codes === undefined ? (
        <p className="max-w-[90ch] text-muted">
          <strong className="font-semibold text-ink">
            Señalá una materia para ver qué necesita y qué habilita.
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
    </div>
  );
}

/** The relations of one course as two short lists; shared with the phone's selection sheet. */
export function CourseRelations({ code, plan }: { code: string; plan: StudyPlan }) {
  const { requires, enables } = relationsOf(code, CURRICULUM);
  const afterYear = CURRICULUM.find((course) => course.code === code)?.plannedAfterYear;
  return (
    <div className="grid w-full gap-x-8 gap-y-2 md:grid-cols-[minmax(10rem,16rem)_1fr_1fr]">
      <p className="line-clamp-3 font-semibold text-garnet max-md:hidden">{nameOf(code)}</p>
      <Relations
        title="Necesita"
        relations={requires}
        none={
          afterYear === undefined
            ? "Ninguna materia previa."
            : `Las materias hasta ${afterYear}.º año, aprobadas.`
        }
        plan={plan}
        showKind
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
  showKind = false,
}: {
  title: string;
  relations: Relation[];
  none: string;
  plan: StudyPlan;
  showKind?: boolean;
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
            {showKind && (
              <span className="text-muted">
                {relation.kind === "approved" ? " (final)" : " (cursada)"}
              </span>
            )}
            {showKind && locate(plan, relation.code) === undefined && (
              <span className="text-ochre"> sin planificar</span>
            )}
          </span>
        ))
      )}
    </p>
  );
}
