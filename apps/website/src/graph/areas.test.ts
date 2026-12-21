import { CURRICULUM } from "planner";
import { expect, test } from "vite-plus/test";
import { AREAS, areaOf, hasArea } from "./areas.ts";

test("every course of the curriculum has an area chosen on purpose", () => {
  expect(CURRICULUM.filter((course) => !hasArea(course.code))).toEqual([]);
});

test("areas have distinct names", () => {
  const names = Object.values(AREAS);
  expect(new Set(names).size).toBe(names.length);
});

test("an unknown code falls back to general training", () => {
  expect(areaOf("X0000")).toBe("general");
  expect(areaOf("V1281")).toBe("math");
});
