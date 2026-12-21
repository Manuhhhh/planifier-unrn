import { careerTitle } from "../career.ts";
import { APPROVED_SLOT, planProblems, termOf } from "planner";
import type { Course, CourseCode, StudyPlan } from "planner";
import { ordinal } from "../labels.ts";
import { arrangeColumns } from "./arrange.ts";
import type { Edge } from "./arrange.ts";
import { routePath, routeThroughGaps } from "./gapRoutes.ts";
import { impliedEdges } from "./implied.ts";
import { placeVertically } from "./place.ts";
import {
  PALETTES,
  arrow,
  arrowDefs,
  cardState,
  courseCard,
  escape,
  keyArrow,
  text,
} from "./parts.ts";
import {
  BUILD_UP,
  CARD_DELAY,
  EDGE_DELAY,
  LEGEND_ROW_H,
  STAGGER,
  columnsOf,
  forwardEdges,
  plural,
} from "./planGraph.ts";
import type { CardBox, GraphOptions, KindEdge, PlanGraph } from "./planGraph.ts";

const PAD = 24;
const TITLE_H = 76;
/** Year name and the cuatrimestre names under it. */
const YEAR_HEAD = 56;
/** Width of one cuatrimestre inside a year box, and the free space between boxes. */
const SUB_W = 238;
const YEAR_INSET = 8;
const YEAR_GAP = 48;
/** Half the size of a course. */
const NODE_RX = 90;
const NODE_RY = 25;
const ROW_STEP = 70;
const LINE_CHARS = 27;
const MIN_WIDTH = 560;
/** Room kept between an arrow and the courses it passes, and under the last one for arrows. */
const ROUTE_MARGIN = 5;
const ROUTE_ROOM = 18;

/**
 * Orders and heights of the courses, by the columns and arrows they were worked out for. Working
 * them out is the slow part, and hovering a course changes neither, so it is done once per plan.
 */
const layouts = new Map<string, { arranged: CourseCode[][]; offset: Map<CourseCode, number> }>();
const LAYOUTS_KEPT = 8;

function layoutOf(columns: CourseCode[][], edges: readonly Edge[]) {
  const key = JSON.stringify([columns, edges.map((edge) => [edge.from, edge.to])]);
  let layout = layouts.get(key);
  if (layout === undefined) {
    // Display order only: the plan keeps the order the student gave, the picture avoids tangles.
    const arranged = arrangeColumns(columns, edges, {
      columnStep: SUB_W + YEAR_GAP / 2,
      rowStep: ROW_STEP,
      cardW: 2 * NODE_RX,
      cardH: 2 * NODE_RY,
    });
    layout = { arranged, offset: placeVertically(arranged, edges, ROW_STEP) };
    layouts.set(key, layout);
    if (layouts.size > LAYOUTS_KEPT) layouts.delete(layouts.keys().next().value!);
  }
  return layout;
}

interface Group {
  label: string;
  /** Columns of the drawing (indexes into `slots`) inside this box. */
  columns: number[];
}

/**
 * Draws the plan as a compact map, like the official chart of the plan of studies: one box per
 * year with its cuatrimestres side by side, and every correlative an arrow straight from one
 * course to the other (solid: cursada aprobada, dashed: final aprobado). Arrows implied by a chain
 * of others are left out. With a `focus` course, everything not joined to it fades. `only`,
 * `root`, `title` and `animate` work as in the cards drawing.
 */
export function buildMapGraph(
  plan: StudyPlan,
  curriculum: readonly Course[],
  { focus, only, root, title, animate = false, theme = "light" }: Omit<GraphOptions, "rows"> = {},
): PlanGraph {
  const c = PALETTES[theme];
  const byCode = new Map(curriculum.map((course) => [course.code, course]));
  const warned = new Set(
    planProblems(plan, curriculum).map((entry) => `${entry.slot}:${entry.code}`),
  );
  const { slots, coursesIn, columnOf } = columnsOf(plan, only);

  const edges = forwardEdges(columnOf, byCode);
  const implied = impliedEdges(edges);
  const touchesFocus = (edge: Edge) => edge.from === focus || edge.to === focus;
  // Implied arrows only show for the focused course, so its whole reach is visible.
  const drawn = edges.filter((edge, index) => !implied[index] || touchesFocus(edge));
  const kept = edges.filter((_, index) => !implied[index]);

  // Cuatrimestres of one calendar year share a box; the approved courses get one of their own.
  const groups: Group[] = [];
  slots.forEach((slot, column) => {
    const label = slot === APPROVED_SLOT ? "Ya aprobadas" : String(termOf(plan, slot).year);
    const last = groups.at(-1);
    if (last && last.label === label && slot !== APPROVED_SLOT) last.columns.push(column);
    else groups.push({ label, columns: [column] });
  });
  const subLabel = (slot: number) =>
    slot === APPROVED_SLOT ? "" : `${ordinal(termOf(plan, slot).term)} cuatri`;

  const centreX: number[] = [];
  const groupX: number[] = [];
  let cursor = PAD;
  for (const group of groups) {
    groupX.push(cursor);
    group.columns.forEach((column, index) => {
      centreX[column] = cursor + YEAR_INSET + index * SUB_W + SUB_W / 2;
    });
    cursor += 2 * YEAR_INSET + group.columns.length * SUB_W + YEAR_GAP;
  }
  const groupW = (group: Group) => 2 * YEAR_INSET + group.columns.length * SUB_W;
  const mapW = cursor - YEAR_GAP - PAD;
  const width = Math.max(MIN_WIDTH, PAD * 2 + mapW);

  const { arranged, offset } = layoutOf(slots.map(coursesIn), kept);
  const nodesH = Math.max(2 * NODE_RY, ...[...offset.values()].map((value) => value + 2 * NODE_RY));

  const boardTop = PAD + TITLE_H;
  const nodesTop = boardTop + YEAR_HEAD + 14;
  const boardH = YEAR_HEAD + 14 + nodesH + ROUTE_ROOM + 12;
  const centre = (code: CourseCode) => ({
    x: centreX[columnOf.get(code)!]!,
    y: nodesTop + offset.get(code)! + NODE_RY,
  });

  const related = new Set(
    focus === undefined
      ? []
      : [focus, ...edges.filter(touchesFocus).flatMap((edge) => [edge.from, edge.to])],
  );

  const delay = (seconds: number) =>
    animate ? ` style="animation-delay:${seconds.toFixed(2)}s"` : "";

  const parts: string[] = [
    ...(animate ? [BUILD_UP] : []),
    `<rect width="${width}" height="HEIGHT" fill="${c.page}"/>`,
    text(PAD, PAD + 24, title ?? plan.name, 24, c.ink, 'font-weight="700"'),
    text(
      PAD,
      PAD + 48,
      `${careerTitle()} · ${plural(columnOf.size)} · ${[...columnOf.keys()].reduce((sum, code) => sum + (byCode.get(code)?.hours ?? 0), 0)} h`,
      13,
      c.muted,
    ),
  ];

  groups.forEach((group, index) => {
    const x = groupX[index]!;
    const w = groupW(group);
    parts.push(
      `<g class="year column"${delay(group.columns[0]! * STAGGER)}>`,
      `<rect x="${x}" y="${boardTop}" width="${w}" height="${boardH}" rx="2" fill="${c.column}" stroke="${c.line}"/>`,
      text(
        x + w / 2,
        boardTop + 22,
        group.label,
        14,
        c.ink,
        'font-weight="600" text-anchor="middle"',
      ),
      ...group.columns.map((column) =>
        text(
          centreX[column]!,
          boardTop + YEAR_HEAD - 12,
          subLabel(slots[column]!),
          11,
          c.muted,
          'text-anchor="middle"',
        ),
      ),
      `<line x1="${x}" y1="${boardTop + YEAR_HEAD}" x2="${x + w}" y2="${boardTop + YEAR_HEAD}" stroke="${c.line}"/>`,
      `</g>`,
    );
  });

  // Arrows go under the courses, so one that passes behind a course disappears there.
  // An arrow that skips cuatrimestres threads through the gaps between courses, never across one.
  const boxOf = (code: CourseCode) => ({ column: columnOf.get(code)!, ...centre(code) });
  const routes = routeThroughGaps(
    drawn.map((edge) => ({ from: boxOf(edge.from), to: boxOf(edge.to) })),
    [...columnOf.keys()].map(boxOf),
    {
      columnX: centreX,
      rx: NODE_RX,
      ry: NODE_RY,
      margin: ROUTE_MARGIN,
      top: nodesTop - 8,
      bottom: nodesTop + nodesH + ROUTE_ROOM,
    },
  );
  const arrows = drawn.map((edge: KindEdge, index) => {
    const front = focus !== undefined && touchesFocus(edge);
    return {
      front,
      svg: arrow({
        edge,
        d: routePath(routes[index]!),
        state: focus === undefined ? "" : front ? "focused" : "dimmed",
        // A solid arrow is traced along once its target column is in; pathLength makes its length 1.
        attributes: animate
          ? `${edge.kind === "regular" ? ' pathLength="1"' : ""}${delay(EDGE_DELAY + columnOf.get(edge.to)! * STAGGER)}`
          : "",
        c,
      }),
    };
  });
  // The focused arrows go last so the faded ones never cover them.
  arrows.sort((a, b) => Number(a.front) - Number(b.front));
  parts.push(...arrows.map((arrow) => arrow.svg));

  const cards: CardBox[] = [];
  slots.forEach((slot, column) => {
    for (const code of arranged[column]!) {
      const { x, y } = centre(code);
      const course = byCode.get(code);
      const box = { x: x - NODE_RX, y: y - NODE_RY, width: 2 * NODE_RX, height: 2 * NODE_RY };
      cards.push({ code, name: course?.name ?? code, ...box });
      parts.push(
        courseCard({
          code,
          course,
          box,
          lineChars: LINE_CHARS,
          small: true,
          warning: warned.has(`${slot}:${code}`),
          state: cardState(code, { focus, root, related }),
          attributes: delay(CARD_DELAY + column * STAGGER),
          c,
        }),
      );
    }
  });

  const boardBottom = boardTop + boardH;
  const legend = [
    ...(kept.some((edge) => edge.kind === "regular")
      ? [{ dash: false, label: "Requiere la cursada aprobada", warning: false }]
      : []),
    ...(kept.some((edge) => edge.kind === "approved")
      ? [{ dash: true, label: "Requiere el final aprobado", warning: false }]
      : []),
    ...(implied.some(Boolean)
      ? [
          {
            dash: undefined,
            label: "Se omiten las correlativas implícitas en otra cadena",
            warning: false,
          },
        ]
      : []),
    ...(warned.size > 0
      ? [
          {
            dash: undefined,
            label: "No cumple correlatividades o cuatrimestre de dictado",
            warning: true,
          },
        ]
      : []),
  ];
  const y = boardBottom + 28;
  if (legend.length > 0) {
    parts.push(text(PAD, y, "Referencias", 11, c.ink, 'font-weight="600"'));
    legend.forEach((entry, index) => {
      const rowY = y + (index + 1) * LEGEND_ROW_H;
      if (entry.warning) {
        parts.push(
          text(PAD + 17, rowY, "!", 13, c.amber, 'font-weight="700" text-anchor="middle"'),
        );
      } else if (entry.dash !== undefined) {
        parts.push(keyArrow(PAD, rowY, entry.dash, c));
      }
      parts.push(text(PAD + 48, rowY, entry.label, 11, entry.warning ? c.amber : c.muted));
    });
  }
  const height = legend.length > 0 ? y + legend.length * LEGEND_ROW_H + PAD : boardBottom + PAD;

  const body = parts.join("").replace('height="HEIGHT"', `height="${height}"`);
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escape(title ?? plan.name)}">` +
    arrowDefs(c) +
    body +
    `</svg>`;
  return { svg, width, height, cards };
}
