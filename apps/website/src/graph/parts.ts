import type { Course, CourseCode, Relation } from "planner";
import { hoursSuffix } from "../labels.ts";
import { AREAS, areaOf, hasArea } from "./areas.ts";

/** Pieces every drawing of the plan shares: colours, text, course cards and arrows. */

export type GraphTheme = "light" | "dark";

/** Colours of the drawing, the same as the app's (style.css). The layout never depends on them. */
export const PALETTES = {
  light: {
    page: "#ffffff",
    column: "#f3f6f4",
    card: "#ffffff",
    ink: "#16211d",
    muted: "#52625b",
    line: "#cdd6d0",
    amber: "#805300",
    amberTint: "#fbf3e0",
    accent: "#8c1d2f",
    fill: "#8c1d2f",
    onAccent: "#fffffe",
    edge: "#74857d",
  },
  dark: {
    page: "#0b0f18",
    column: "#121824",
    card: "#1c2433",
    ink: "#e9edf5",
    muted: "#a0abbd",
    line: "#313c50",
    amber: "#e2b557",
    amberTint: "#2e2613",
    accent: "#e88d9b",
    fill: "#a32a41",
    onAccent: "#ffffff",
    edge: "#7f8da5",
  },
} as const satisfies Record<GraphTheme, Record<string, string>>;
export type Palette = (typeof PALETTES)[GraphTheme];

export const DASH = "6 4";
export const FONT_FAMILY =
  "'Libre Franklin Variable', 'Libre Franklin', 'Helvetica Neue', Arial, sans-serif";
/** Characters of the course name that fit on one line of a card. */
export const LINE_CHARS = 30;

/** The app's warning sign, centred on a point. */
export const warningSign = (x: number, y: number, colour: string) =>
  `<path class="sign" transform="translate(${x - 7} ${y - 7}) scale(0.58)" d="M21.73 18l-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3M12 9v4M12 17h.01" fill="none" stroke="${colour}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`;

export const escape = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export const text = (
  x: number,
  y: number,
  content: string,
  size: number,
  fill: string,
  extra = "",
): string =>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" font-family="${FONT_FAMILY}" ${extra}>${escape(content)}</text>`;

/** Greedy word wrap into at most two lines, with an ellipsis when the second one overflows. */
export function wrapName(name: string, lineChars = LINE_CHARS): string[] {
  const lines: string[] = [];
  let current = "";
  for (const word of name.split(/\s+/).filter(Boolean)) {
    const next = current === "" ? word : `${current} ${word}`;
    if (next.length <= lineChars || current === "") {
      current = next;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current !== "") lines.push(current);
  if (lines.length <= 2) return lines;
  const rest = lines.slice(1).join(" ");
  return [lines[0]!, `${rest.slice(0, lineChars - 1).trimEnd()}…`];
}

/** What a card says under the name: code, load and, when there is room, the course's area. */
export const cardMeta = (code: CourseCode, hours: number | null | undefined, withArea: boolean) =>
  `${code}${hoursSuffix(hours)}${withArea && hasArea(code) ? ` · ${AREAS[areaOf(code)]}` : ""}`;

/** `focused` and `root` are the course the drawing is about; `related`, one step from it. */
export type CardState = "" | "focused" | "root" | "related" | "dimmed";

export function cardState(
  code: CourseCode,
  {
    focus,
    root,
    related,
  }: { focus?: CourseCode; root?: CourseCode; related: ReadonlySet<CourseCode> },
): CardState {
  if (code === focus) return "focused";
  if (code === root) return "root";
  if (focus === undefined) return "";
  return related.has(code) ? "related" : "dimmed";
}

/** A course: its name on up to two lines and its data. The one in focus is filled. */
export function courseCard({
  code,
  course,
  box,
  lineChars,
  small = false,
  warning,
  state,
  attributes,
  c,
}: {
  code: CourseCode;
  course: Course | undefined;
  box: { x: number; y: number; width: number; height: number };
  lineChars: number;
  /** The map's cards: smaller text and no area. */
  small?: boolean;
  warning: boolean;
  state: CardState;
  /** Extra attributes of the group, such as its place in the build-up. */
  attributes: string;
  c: Palette;
}): string {
  const picked = state === "focused" || state === "root";
  const { x, y, width, height } = box;
  const size = small ? 11 : 12;
  const lineH = small ? 13 : 15;
  const left = x + (small ? 9 : 12);
  const top = y + (small ? 16 : 20);
  const lines = wrapName(course?.name ?? code, lineChars);
  const stroke = picked || state === "related" ? c.accent : warning ? c.amber : c.line;
  const metaFill = picked ? c.onAccent : warning ? c.amber : c.muted;
  return [
    `<g class="card${state && ` ${state}`}" data-code="${code}"${state === "dimmed" ? ' opacity="0.3"' : ""}${attributes}>`,
    `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="2" fill="${picked ? c.fill : warning ? c.amberTint : c.card}" stroke="${stroke}" stroke-width="${state === "related" ? 2 : 1}"/>`,
    ...lines.map((line, index) =>
      text(left, top + index * lineH, line, size, picked ? c.onAccent : c.ink, 'font-weight="600"'),
    ),
    text(
      left,
      top + lines.length * lineH + (small ? 0 : 2),
      cardMeta(code, course?.hours, !small),
      10,
      metaFill,
    ),
    ...(warning ? [warningSign(x + width - 14, y + height - 13, metaFill)] : []),
    "</g>",
  ].join("");
}

/** Ids of the two arrow heads; a page that restyles an arrow points it at the other one. */
export const HEAD = "arrow";
export const HEAD_FOCUSED = "arrow-focused";

/** Arrow heads take no colour from their line in every renderer, so each colour has its own. */
export function arrowDefs(c: Palette): string {
  const head = (id: string, colour: string, size: number) =>
    `<marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="${size}" markerHeight="${size}" orient="auto"><path d="M0 0L10 5L0 10z" fill="${colour}"/></marker>`;
  return `<defs>${head(HEAD, c.edge, 6)}${head(HEAD_FOCUSED, c.accent, 4)}</defs>`;
}

/** One correlative. Solid: cursada aprobada; dashed: final aprobado. */
export function arrow({
  edge,
  d,
  state,
  attributes = "",
  c,
}: {
  edge: { from: CourseCode; to: CourseCode; kind: Relation["kind"] };
  d: string;
  /** `focused` touches the course in focus; `dimmed` does not; empty when there is no focus. */
  state: "" | "focused" | "dimmed";
  attributes?: string;
  c: Palette;
}): string {
  const focused = state === "focused";
  // The ends are tagged so a page can pick out a course's arrows without redrawing anything.
  return `<path class="edge-${edge.kind}${focused ? " focused" : ""}" data-from="${edge.from}" data-to="${edge.to}" d="${d}" fill="none" stroke="${focused ? c.accent : c.edge}" stroke-width="${focused ? 3 : 1.5}"${edge.kind === "approved" ? ` stroke-dasharray="${DASH}"` : ""}${state === "dimmed" ? ' opacity="0.2"' : ""}${attributes} marker-end="url(#${focused ? HEAD_FOCUSED : HEAD})"/>`;
}

/** Sample arrow of the key, ending in `label`. */
export const keyArrow = (x: number, y: number, dashed: boolean, c: Palette) =>
  `<line x1="${x}" y1="${y - 4}" x2="${x + 34}" y2="${y - 4}" stroke="${c.edge}" stroke-width="1.5"${dashed ? ` stroke-dasharray="${DASH}"` : ""} marker-end="url(#${HEAD})"/>`;
