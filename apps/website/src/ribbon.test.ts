import { expect, test } from "vite-plus/test";
import { freeHeight, ribbonPath } from "./ribbon.ts";
import type { Box } from "./ribbon.ts";

const box = (left: number, top: number, height = 40): Box => ({
  left,
  right: left + 200,
  top,
  bottom: top + height,
});

test("takes the space between two cards nearest to where the band was going", () => {
  const blocks = [box(0, 0), box(0, 48), box(0, 96)];
  expect(freeHeight(blocks, 50)).toBe(44);
  expect(freeHeight(blocks, 90)).toBe(92);
});

test("goes under the last card when that is nearer", () => {
  expect(freeHeight([box(0, 0), box(0, 48)], 400)).toBe(400);
  expect(freeHeight([box(0, 0)], 10)).toBe(52);
});

test("crosses a column in between at a free height, never through its cards", () => {
  const blocks = [box(230, 0), box(230, 48)];
  const { d, lanes } = ribbonPath(box(0, 0), box(460, 0), [{ left: 222, right: 438, blocks }]);
  expect(d).toMatch(/^M200 20C/);
  expect(d).toContain(" 222 44H438C");
  expect(d).toMatch(/ 460 20$/);
  expect(lanes).toEqual([44]);
});

test("a space another band has taken is too narrow for a second one", () => {
  const blocks = [box(0, 0), box(0, 48), box(0, 96), box(0, 41, 6)];
  expect(freeHeight(blocks, 44)).toBe(92);
});

test("a course planned after the one that needs it is reached backwards", () => {
  expect(ribbonPath(box(460, 0), box(230, 0), []).d).toMatch(/^M460 20C.* 430 20$/);
});

test("two courses of the same cuatrimestre are joined by the side", () => {
  expect(ribbonPath(box(0, 0), box(0, 100), []).d).toBe("M200 20C224 20 224 120 200 120");
});
