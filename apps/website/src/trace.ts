import { relationsOf } from "planner";
import type { Course, CourseCode, Relation } from "planner";

/** Part a course plays in a trace: the one pointed at, one it needs, or one it helps unlock. */
export type TraceRole = "focus" | "needs" | "enables";

export interface TraceLink {
  from: CourseCode;
  to: CourseCode;
  kind: Relation["kind"];
}

export interface Trace {
  roleOf: ReadonlyMap<CourseCode, TraceRole>;
  links: TraceLink[];
}

/** Everything one step away from `codes`, and the links that join them, earlier course first. */
export function traceOf(codes: readonly CourseCode[], curriculum: readonly Course[]): Trace {
  const roleOf = new Map<CourseCode, TraceRole>(codes.map((code) => [code, "focus"]));
  const links = new Map<string, TraceLink>();
  const join = (from: CourseCode, to: CourseCode, kind: Relation["kind"]) =>
    links.set(`${from}>${to}`, { from, to, kind });

  for (const code of codes) {
    const { requires, enables } = relationsOf(code, curriculum);
    for (const relation of requires) {
      if (!roleOf.has(relation.code)) roleOf.set(relation.code, "needs");
      join(relation.code, code, relation.kind);
    }
    for (const relation of enables) {
      if (!roleOf.has(relation.code)) roleOf.set(relation.code, "enables");
      join(code, relation.code, relation.kind);
    }
  }
  return { roleOf, links: [...links.values()] };
}
