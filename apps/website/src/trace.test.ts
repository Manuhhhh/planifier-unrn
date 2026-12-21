import { CURRICULUM } from "planner";
import { expect, test } from "vite-plus/test";
import { traceOf } from "./trace.ts";

test("traces what a course needs and what it enables, with the kind of each link", () => {
  const trace = traceOf(["V1283"], CURRICULUM);
  expect(trace.roleOf.get("V1283")).toBe("focus");
  expect(trace.roleOf.get("V1281")).toBe("needs");
  expect(trace.roleOf.get("V1288")).toBe("enables");
  expect(trace.links).toContainEqual({ from: "V1281", to: "V1283", kind: "regular" });
  expect(trace.links.every((link) => link.from === "V1283" || link.to === "V1283")).toBe(true);
});

test("tracing several courses keeps each one in focus and repeats no link", () => {
  const trace = traceOf(["V1281", "V1283"], CURRICULUM);
  expect(trace.roleOf.get("V1281")).toBe("focus");
  expect(trace.roleOf.get("V1283")).toBe("focus");
  const keys = trace.links.map((link) => `${link.from}>${link.to}`);
  expect(new Set(keys).size).toBe(keys.length);
});
