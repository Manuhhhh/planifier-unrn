import type { CourseCode } from "planner";
import { CURRICULUM } from "./career.ts";

/** The career's courses by code. */
export const byCode = new Map(CURRICULUM.map((course) => [course.code, course]));

export const nameOf = (code: CourseCode) => byCode.get(code)?.name ?? code;

export const plural = (count: number) => `${count} ${count === 1 ? "materia" : "materias"}`;
