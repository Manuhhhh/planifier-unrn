import { CURRICULUM, emptyPlan } from "planner";
import type { StudyPlan } from "planner";
import { expect, test } from "vite-plus/test";
import { buildMapGraph } from "./mapGraph.ts";
import { PALETTES } from "./parts.ts";

const blank = emptyPlan("p", "Mi plan", { year: 2027, term: 1 });
// V1281 is needed by V1283 (next cuatrimestre); V1282 by V1284, two cuatrimestres later.
const plan: StudyPlan = {
  ...blank,
  terms: [["V1281", "V1282"], ["V1283"], ["V1284"], []],
};
const count = (svg: string, needle: string) => svg.split(needle).length - 1;

test("is a self-contained SVG with one card per planned course, inside the picture", () => {
  const { svg, cards, width, height } = buildMapGraph(plan, CURRICULUM);
  expect(svg).toContain('xmlns="http://www.w3.org/2000/svg"');
  expect(svg).toContain(`viewBox="0 0 ${width} ${height}"`);
  expect(count(svg, 'class="card')).toBe(4);
  expect(cards.map((card) => card.code).toSorted()).toEqual(["V1281", "V1282", "V1283", "V1284"]);
  for (const card of cards) {
    expect(card.x + card.width).toBeLessThanOrEqual(width);
    expect(card.y + card.height).toBeLessThanOrEqual(height);
  }
});

test("groups the cuatrimestres of each year in one box, later years to the right", () => {
  const { svg, cards } = buildMapGraph(plan, CURRICULUM);
  // 2027 and 2028: one box each.
  expect(count(svg, 'class="year ')).toBe(2);
  expect(svg).toContain(">2027<");
  expect(svg).toContain(">2028<");
  const x = (code: string) => cards.find((card) => card.code === code)!.x;
  expect(x("V1283")).toBeGreaterThan(x("V1281"));
  expect(x("V1284")).toBeGreaterThan(x("V1283"));
  expect(x("V1282")).toBe(x("V1281"));
});

test("draws every correlative straight from course to course, neutral until a course is in focus", () => {
  const { svg } = buildMapGraph(plan, CURRICULUM);
  expect(svg).toContain('data-from="V1281" data-to="V1283"');
  // Two cuatrimestres apart, still a single direct arrow.
  expect(svg).toContain('data-from="V1282" data-to="V1284"');
  const strokes = (drawing: string) =>
    new Set(
      [...drawing.matchAll(/data-from="[^>]*? stroke="(#[0-9a-f]{6})"/g)].map((match) => match[1]),
    );
  expect(strokes(svg)).toEqual(new Set([PALETTES.light.edge]));
  expect(strokes(buildMapGraph(plan, CURRICULUM, { focus: "V1281" }).svg)).toContain(
    PALETTES.light.accent,
  );
});

test("each course shows its name and its code", () => {
  const { svg } = buildMapGraph(plan, CURRICULUM);
  expect(svg).toContain("Matemática I");
  expect(svg).toContain("Organización y");
  expect(svg).toMatch(/>V1283 · \d+ h</);
});

test("a focused course keeps its arrows and fades the rest", () => {
  const { svg } = buildMapGraph(plan, CURRICULUM, { focus: "V1281" });
  expect(svg).toMatch(/data-code="V1282"[^>]*opacity="0.3"/);
  expect(svg).not.toMatch(/data-code="V1283"[^>]*opacity="0.3"/);
});

test("no arrow ever crosses a course, even when it skips several cuatrimestres", () => {
  // The whole curriculum, each course in the cuatrimestre it is given in.
  const full: StudyPlan = { ...blank, terms: Array.from({ length: 10 }, () => []) };
  for (const course of CURRICULUM) {
    full.terms[(course.year - 1) * 2 + (course.terms[0]! - 1)]!.push(course.code);
  }
  const { svg, cards } = buildMapGraph(full, CURRICULUM);
  const paths = [...svg.matchAll(/data-from="[^"]+" data-to="[^"]+" d="([^"]+)"/g)].map((match) =>
    match[1]!.match(/-?[\d.]+/g)!.map(Number),
  );
  expect(paths.length).toBeGreaterThan(30);
  for (const numbers of paths) {
    let [x0, y0] = numbers as [number, number];
    for (let i = 2; i + 5 < numbers.length + 1; i += 6) {
      const [x1, y1, x2, y2, x3, y3] = numbers.slice(i, i + 6) as number[];
      for (let step = 1; step < 20; step++) {
        const t = step / 20;
        const u = 1 - t;
        const x = u ** 3 * x0 + 3 * u * u * t * x1! + 3 * u * t * t * x2! + t ** 3 * x3!;
        const y = u ** 3 * y0 + 3 * u * u * t * y1! + 3 * u * t * t * y2! + t ** 3 * y3!;
        const crossed = cards.find(
          (card) =>
            x > card.x + 0.5 &&
            x < card.x + card.width - 0.5 &&
            y > card.y + 0.5 &&
            y < card.y + card.height - 0.5,
        );
        expect(crossed).toBeUndefined();
      }
      [x0, y0] = [x3!, y3!];
    }
  }
});

test("draws only some courses, marks the root and builds up when animated", () => {
  const { svg, cards } = buildMapGraph(plan, CURRICULUM, {
    only: new Set(["V1281", "V1283"]),
    root: "V1281",
    animate: true,
  });
  expect(cards.map((card) => card.code).toSorted()).toEqual(["V1281", "V1283"]);
  expect(svg).toContain("@keyframes");
  expect(svg).toMatch(/class="card root"/);
});
