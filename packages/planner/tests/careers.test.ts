import { expect, test } from "vite-plus/test";
import { toCourses } from "../src/careers.ts";

const row = {
  code: "M01",
  name: "Materia",
  year: 1,
  term: 2,
  weeklyHours: 4,
  hours: 64,
  enrollRegular: [],
  enrollApproved: [],
  finalApproved: [],
} as const;

test("keeps a published year, term, load and correlatives", () => {
  const [course] = toCourses([{ ...row, enrollRegular: ["M00"] }]);
  expect(course).toMatchObject({ year: 1, terms: [2], weeklyHours: 4, hours: 64 });
  expect(course!.schedule).toBeUndefined();
  expect(course!.correlatives.enrollRegular).toEqual(["M00"]);
});

test("does not invent missing data", () => {
  const [course] = toCourses([{ ...row, year: null, term: null, hours: null }]);
  expect(course).toMatchObject({ year: 0, terms: [1, 2], hours: null, schedule: "unspecified" });
});

test("an annual course starts in the first cuatrimestre", () => {
  const [course] = toCourses([{ ...row, term: "annual" }]);
  expect(course).toMatchObject({ terms: [1], schedule: "annual" });
});
