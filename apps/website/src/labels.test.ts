import { expect, test } from "vite-plus/test";
import { summarizeProblems } from "./labels.ts";

const nameOf = (code: string) => `Materia ${code}`;

test("sums up what a course is missing in one line", () => {
  expect(
    summarizeProblems(
      [
        { kind: "regular", code: "A" },
        { kind: "approved", code: "B" },
        { kind: "term", offeredIn: [2] },
      ],
      nameOf,
    ),
  ).toBe("Falta cursar Materia A y\u00a01\u00a0más. Se dicta en el 2.º cuatrimestre.");
  expect(summarizeProblems([{ kind: "approved", code: "B" }], nameOf)).toBe(
    "Falta el final de Materia B.",
  );
  expect(summarizeProblems([{ kind: "term", offeredIn: [2] }], nameOf)).toBe(
    "Se dicta en el 2.º cuatrimestre.",
  );
  expect(summarizeProblems([], nameOf)).toBe("");
});
