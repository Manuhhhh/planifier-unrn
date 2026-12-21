import { emptyPlan } from "planner";
import { beforeEach, expect, test, vi } from "vite-plus/test";
import { SISTEMAS_ID } from "./career.ts";
import { addPlan, duplicatePlan, readStore, writeStore } from "./storage.ts";

const data = new Map<string, string>();
vi.stubGlobal("localStorage", {
  getItem: (key: string) => data.get(key) ?? null,
  setItem: (key: string, value: string) => void data.set(key, value),
  removeItem: (key: string) => void data.delete(key),
});
beforeEach(() => data.clear());

const plan = (id: string) => emptyPlan(id, `Plan ${id}`, { year: 2027, term: 1 });

test("a new plan joins those of its career and is the one that opens", () => {
  addPlan(41, plan("a"));
  addPlan(41, plan("b"));
  addPlan(SISTEMAS_ID, plan("c"));
  expect(readStore(41)).toEqual({ plans: [plan("a"), plan("b")], selectedId: "b" });
  expect(readStore(SISTEMAS_ID)?.plans).toEqual([plan("c")]);
});

test("Sistemas keeps the key used before there were careers", () => {
  addPlan(SISTEMAS_ID, plan("a"));
  expect([...data.keys()]).toEqual(["planifier-unrn:plans:v1"]);
});

test("a career left without plans leaves nothing saved", () => {
  addPlan(41, plan("a"));
  writeStore(41, { plans: [], selectedId: "" });
  expect(readStore(41)).toBeUndefined();
  expect(data.size).toBe(0);
});

test("a copy has its own id and shares no list with the original", () => {
  const original = { ...plan("a"), terms: [["V1281"]] };
  const copy = duplicatePlan(original);
  expect(copy.id).not.toBe("a");
  expect(copy.name).toBe("Plan a (copia)");
  expect(copy.terms).toEqual(original.terms);
  expect(copy.terms[0]).not.toBe(original.terms[0]);
});
