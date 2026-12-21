import { APPROVED_SLOT, locate, termOf } from "planner";
import type { Course, CourseCode, Problem, StudyPlan } from "planner";

export const ordinal = (n: number) => (n === 1 || n === 3 ? `${n}.er` : `${n}.º`);

export const yearLabel = (year: number) => (year === 0 ? "Sin año" : `${ordinal(year)} año`);

/** " · 96 h", or nothing when the plan gives no total load. */
export const hoursSuffix = (hours: number | null | undefined) =>
  hours == null ? "" : ` · ${hours} h`;

export function slotLabel(plan: StudyPlan, slot: number): string {
  if (slot === APPROVED_SLOT) return "Ya aprobadas";
  const { year, term } = termOf(plan, slot);
  return `${year} · ${ordinal(term)} cuatrimestre`;
}

/** Code, load and when it is given; `withYear` when nothing around the course says its year. */
export function courseMeta(course: Course, withYear = false): string {
  const when =
    course.schedule === "annual"
      ? "anual"
      : course.schedule === "unspecified"
        ? "cuatrimestre sin especificar"
        : `${course.terms.map(ordinal).join(" o ")} cuatrimestre`;
  const year = withYear ? `${yearLabel(course.year)}, ` : "";
  return `${year}${when}${hoursSuffix(course.hours)} · ${course.code}`;
}

/** Spanish explanation of why a course does not fit where it is (or would be) placed. */
export function describeProblem(
  problem: Problem,
  plan: StudyPlan,
  nameOf: (code: CourseCode) => string,
): string {
  switch (problem.kind) {
    case "term":
      return `Se dicta solo en el ${problem.offeredIn.map(ordinal).join(" o ")} cuatrimestre.`;
    case "year":
      return `Requiere tener aprobadas las materias hasta ${ordinal(problem.year)} año.`;
    case "regular":
    case "approved": {
      const what = problem.kind === "regular" ? "la cursada de" : "el final de";
      const where = locate(plan, problem.code);
      const detail =
        where === undefined
          ? "todavía no está en tu plan"
          : plan.failed?.includes(problem.code)
            ? `desaprobada en ${slotLabel(plan, where)}`
            : `está en ${slotLabel(plan, where)}, tiene que ir antes`;
      return `Falta ${what} ${nameOf(problem.code)}: ${detail}.`;
    }
  }
}

/** The same in one line, for the courses of the list: what is missing first, and how much more. */
export function summarizeProblems(
  problems: readonly Problem[],
  nameOf: (code: CourseCode) => string,
): string {
  const missing = problems.flatMap((problem) => ("code" in problem ? [problem] : []));
  const [first] = missing;
  const year = problems.find((problem) => problem.kind === "year");
  const term = problems.find((problem) => problem.kind === "term");
  const parts: string[] = [];
  if (first) {
    const what = first.kind === "regular" ? "Falta cursar" : "Falta el final de";
    const more = missing.length > 1 ? ` y\u00a0${missing.length - 1}\u00a0más` : "";
    parts.push(`${what} ${nameOf(first.code)}${more}.`);
  }
  if (year) parts.push(`Requiere las materias hasta ${ordinal(year.year)} año.`);
  if (term) parts.push(`Se dicta en el ${term.offeredIn.map(ordinal).join(" o ")} cuatrimestre.`);
  return parts.join(" ");
}
