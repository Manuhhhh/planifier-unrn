import { expect, test } from "vite-plus/test";
import { CATALOG } from "./career.ts";
import { searchCareers } from "./careerSearch.ts";

const names = (query: string, sede: Parameters<typeof searchCareers>[2] = "all") =>
  searchCareers(CATALOG, query, sede).map((career) => career.name);

test("finds careers by name, whatever the accents, case and order of the words", () => {
  expect(names("SISTEMAS licenciatura")).toContain("Licenciatura en sistemas");
  expect(names("abogacia")).toEqual(["Abogacía"]);
  expect(names("no existe")).toEqual([]);
});

test("a sede leaves only the careers taught there", () => {
  const found = searchCareers(CATALOG, "", "alto-valle");
  expect(found.length).toBeGreaterThan(0);
  expect(found.every((career) => career.sedes.includes("alto-valle"))).toBe(true);
  expect(names("abogacia", "andina")).toEqual([]);
});

test("without a query or a sede every career is listed", () => {
  expect(names("")).toHaveLength(CATALOG.length);
});
