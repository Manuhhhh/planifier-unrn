export { CURRICULUM } from "./curriculum.ts";
export { toCourses } from "./careers.ts";
export type { Career, Level, PlanRow, Sede } from "./careers.ts";
export {
  APPROVED_SLOT,
  addCourse,
  addTo,
  clearPlan,
  clearSlot,
  emptyPlan,
  goTo,
  locate,
  moveCourse,
  planProblems,
  problemsFor,
  removeCourse,
  removeTerm,
  slotCourses,
  stepSlot,
  termOf,
  toggleFailed,
  canRetake,
  withFailed,
} from "./plan.ts";
export type { PlanProblem, Problem, StudyPlan } from "./plan.ts";
export { rearrange } from "./rearrange.ts";
export type { Rearranged } from "./rearrange.ts";
export { relationsOf } from "./relations.ts";
export type { Relation } from "./relations.ts";
export { canEnroll, enrollBlockers } from "./rules.ts";
export { searchCourses } from "./search.ts";
export type {
  Blocker,
  Correlatives,
  Course,
  CourseCode,
  CourseStatus,
  Progress,
  Term,
  Year,
} from "./types.ts";
