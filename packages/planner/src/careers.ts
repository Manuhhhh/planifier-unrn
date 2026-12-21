import type { Course, CourseCode, Term } from "./types.ts";

export type Sede = "andina" | "atlantica" | "alto-valle" | "rectorado";
export type Level = "pregrado" | "grado" | "ciclo" | "posgrado";

export interface Career {
  id: number;
  name: string;
  /** A career taught in several sedes is listed in each one and shares its plan. */
  sedes: readonly Sede[];
  level: Level;
  url: string;
  /** Number of courses loaded; 0 when the plan has not been extracted yet. */
  courses: number;
  /** Whether any correlative was extracted. They are not reviewed by hand. */
  correlatives: boolean;
}

/** A course as stored in `data/plans`; null means the source does not say. */
export interface PlanRow {
  code: CourseCode;
  name: string;
  year: number | null;
  term: Term | "annual" | null;
  weeklyHours: number | null;
  hours: number | null;
  enrollRegular: readonly CourseCode[];
  enrollApproved: readonly CourseCode[];
  finalApproved: readonly CourseCode[];
}

export function toCourses(rows: readonly PlanRow[]): Course[] {
  return rows.map(({ term, year, enrollRegular, enrollApproved, finalApproved, ...row }) => ({
    ...row,
    year: year ?? 0,
    terms: term === null ? [1, 2] : [term === "annual" ? 1 : term],
    ...(term === null && { schedule: "unspecified" as const }),
    ...(term === "annual" && { schedule: "annual" as const }),
    correlatives: { enrollRegular, enrollApproved, finalApproved },
  }));
}
