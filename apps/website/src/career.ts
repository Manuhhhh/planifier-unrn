import { CURRICULUM as SISTEMAS, toCourses } from "planner";
import type { Career, Course, PlanRow } from "planner";
import catalog from "../../../packages/planner/data/catalog.json";

/** Licenciatura en Sistemas: curated in the planner package, and the default. */
export const SISTEMAS_ID = 16;
const KEY = "planifier-unrn:career";

const files = import.meta.glob<{ courses: PlanRow[] }>(
  "../../../packages/planner/data/plans/*.json",
  { import: "default" },
);

export const CATALOG = (catalog as Career[]).map((career) =>
  career.id === SISTEMAS_ID ? { ...career, courses: SISTEMAS.length, correlatives: true } : career,
);

const find = (id: number) => CATALOG.find((career) => career.id === id)!;

export async function coursesOf(id: number): Promise<readonly Course[]> {
  if (id === SISTEMAS_ID) return SISTEMAS;
  const file = files[`../../../packages/planner/data/plans/${id}.json`]!;
  return toCourses((await file()).courses);
}

/** The career on screen. Set by `loadCareer` before the app is imported. */
export let CAREER: Career = find(SISTEMAS_ID);
export let CURRICULUM: readonly Course[] = SISTEMAS;

export async function loadCareer(): Promise<void> {
  try {
    const saved = find(Number(localStorage.getItem(KEY)));
    if (!saved || saved.courses === 0) return;
    CURRICULUM = await coursesOf(saved.id);
    CAREER = saved;
  } catch {
    // No storage or the plan failed to load: stay on the default career.
  }
}

/** Address of the planner; without it the page is the home screen. */
export const PLAN_HASH = "#plan";

/**
 * Opens the planner on a career, with the plan its store has selected. The page reloads when the
 * hash changes (main.tsx), because the app reads the curriculum once, when it loads.
 */
export function openCareer(id: number): void {
  try {
    localStorage.setItem(KEY, String(id));
  } catch {
    // Storage unavailable: the default career opens.
  }
  location.hash = PLAN_HASH;
}

export const careerTitle = (career = CAREER) =>
  career.id === SISTEMAS_ID ? "Licenciatura en Sistemas · Plan 2022" : career.name;
