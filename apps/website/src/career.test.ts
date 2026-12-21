import { emptyPlan } from "planner";
import type { Course } from "planner";
import { expect, test } from "vite-plus/test";
import { CATALOG, coursesOf } from "./career.ts";
import { buildGraph } from "./graph/buildGraph.ts";

const loaded = CATALOG.filter((career) => career.courses > 0);

/** A correlative loop would make a course impossible to take. */
function hasCycle(courses: readonly Course[]): boolean {
  let pending = [...courses];
  const done = new Set<string>();
  while (pending.length > 0) {
    const ready = pending.filter(({ correlatives }) =>
      [...correlatives.enrollRegular, ...correlatives.enrollApproved].every((c) => done.has(c)),
    );
    if (ready.length === 0) return true;
    for (const course of ready) done.add(course.code);
    pending = pending.filter((course) => !done.has(course.code));
  }
  return false;
}

test.each(loaded)("$name has a usable plan", async (career) => {
  const courses = await coursesOf(career.id);
  expect(courses).toHaveLength(career.courses);
  expect(new Set(courses.map((course) => course.code)).size).toBe(courses.length);
  expect(hasCycle(courses)).toBe(false);
  const plan = emptyPlan("a", "Plan", { year: 2027, term: 1 });
  plan.approved = courses.map((course) => course.code);
  expect(() => buildGraph(plan, courses, {})).not.toThrow();
});
