import { beforeEach, expect, test, vi } from "vite-plus/test";
import { readRecentCareers, rememberCareer } from "./recentCareers.ts";

const data = new Map<string, string>();
vi.stubGlobal("localStorage", {
  getItem: (key: string) => data.get(key) ?? null,
  setItem: (key: string, value: string) => void data.set(key, value),
});
beforeEach(() => data.clear());

test("keeps the last three careers chosen, newest first and without repeats", () => {
  expect(readRecentCareers()).toEqual([]);
  for (const id of [1, 2, 3, 2, 4]) rememberCareer(id);
  expect(readRecentCareers()).toEqual([4, 2, 3]);
});

test("unreadable storage counts as nothing chosen", () => {
  data.set("planifier-unrn:recent-careers", "{oops");
  expect(readRecentCareers()).toEqual([]);
});
