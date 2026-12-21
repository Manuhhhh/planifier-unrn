import { CAREER, SISTEMAS_ID } from "./career.ts";
import { emptyPlan, withFailed } from "planner";
import type { Course, CourseCode, StudyPlan, Term } from "planner";

const BASE_KEY = "planifier-unrn:plans:v1";
/** Sistemas keeps the original key, so plans saved before careers existed are still there. */
const keyOf = (careerId: number) =>
  careerId === SISTEMAS_ID ? BASE_KEY : `${BASE_KEY}:${careerId}`;

export interface Store {
  plans: StudyPlan[];
  selectedId: string;
}

export const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

/** First cuatrimestre that has not begun yet. */
export function defaultStart(now = new Date()): { year: number; term: Term } {
  const year = now.getFullYear();
  const month = now.getMonth();
  if (month < 2) return { year, term: 1 };
  return month < 7 ? { year, term: 2 } : { year: year + 1, term: 1 };
}

export function initialStore(): Store {
  const plan = emptyPlan(newId(), "Plan 1", defaultStart());
  return { plans: [plan], selectedId: plan.id };
}

const isTerm = (value: unknown): value is Term => value === 1 || value === 2;

/**
 * Rebuilds a plan from untrusted JSON, dropping anything that is not valid. Without `known` any
 * course code is taken, for when the career's courses are not loaded.
 */
export function sanitizePlan(value: unknown, known?: Set<CourseCode>): StudyPlan | undefined {
  if (value === null || typeof value !== "object") return undefined;
  const raw = value as Record<string, unknown>;
  if (typeof raw.id !== "string" || !isTerm(raw.startTerm) || !Number.isInteger(raw.startYear)) {
    return undefined;
  }

  const seen = new Set<CourseCode>();
  const codes = (list: unknown): CourseCode[] =>
    (Array.isArray(list) ? list : []).filter((code): code is CourseCode => {
      if (typeof code !== "string" || (known && !known.has(code)) || seen.has(code)) return false;
      seen.add(code);
      return true;
    });

  const approved = codes(raw.approved);
  const terms = (Array.isArray(raw.terms) ? raw.terms : []).map(codes);
  if (terms.length === 0) terms.push([]);
  const active = Number.isInteger(raw.active) ? (raw.active as number) : 0;

  // Plans saved before failed courses existed have no such list; a mark needs a planned course.
  const failed = [...new Set(Array.isArray(raw.failed) ? raw.failed : [])].filter(
    (code): code is CourseCode => typeof code === "string" && terms.some((t) => t.includes(code)),
  );

  return withFailed(
    {
      id: raw.id,
      name: typeof raw.name === "string" && raw.name.trim() ? raw.name : "Plan",
      startYear: raw.startYear as number,
      startTerm: raw.startTerm,
      approved,
      terms,
      active: Math.min(Math.max(active, -1), terms.length - 1),
    },
    failed,
  );
}

/** The saved plans of a career; undefined when it has none. */
export function readStore(careerId: number, curriculum?: readonly Course[]): Store | undefined {
  try {
    const saved = JSON.parse(localStorage.getItem(keyOf(careerId)) ?? "null");
    const known = curriculum && new Set(curriculum.map((course) => course.code));
    const plans = (Array.isArray(saved?.plans) ? saved.plans : [])
      .map((plan: unknown) => sanitizePlan(plan, known))
      .filter((plan: StudyPlan | undefined): plan is StudyPlan => plan !== undefined);
    if (plans.length === 0) return undefined;
    const selected = plans.find((plan: StudyPlan) => plan.id === saved.selectedId) ?? plans[0];
    return { plans, selectedId: selected.id };
  } catch {
    return undefined;
  }
}

/** Saves the plans of a career; one left without plans leaves nothing behind. */
export function writeStore(careerId: number, store: Store): void {
  try {
    if (store.plans.length === 0) localStorage.removeItem(keyOf(careerId));
    else localStorage.setItem(keyOf(careerId), JSON.stringify(store));
  } catch {
    // Storage can be unavailable (private mode, quota); the planner still works without it.
  }
}

export const load = (curriculum: readonly Course[]): Store =>
  readStore(CAREER.id, curriculum) ?? initialStore();

export const save = (store: Store): void => writeStore(CAREER.id, store);

/** Adds a plan to its career and leaves it as the one that opens. */
export function addPlan(careerId: number, plan: StudyPlan): void {
  const plans = readStore(careerId)?.plans ?? [];
  writeStore(careerId, { plans: [...plans, plan], selectedId: plan.id });
}

/** A copy of the plan, with its own id and lists. */
export const duplicatePlan = (plan: StudyPlan): StudyPlan => ({
  ...plan,
  id: newId(),
  name: `${plan.name} (copia)`,
  approved: [...plan.approved],
  terms: plan.terms.map((courses) => [...courses]),
});
