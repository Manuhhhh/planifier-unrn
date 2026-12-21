import { AnimatePresence } from "motion/react";
import { useCallback, useMemo, useRef, useState } from "react";
import { CURRICULUM } from "../career.ts";
import type { CourseCode, StudyPlan } from "planner";
import { exportInteractive } from "../graph/exportHtml.ts";
import { exportGraph, svgDataUrl } from "../graph/exportImage.ts";
import type { ImageFormat } from "../graph/exportImage.ts";
import { buildGraph } from "../graph/buildGraph.ts";
import type { GraphStyle } from "../graph/buildGraph.ts";
import type { CardBox, GraphRows } from "../graph/planGraph.ts";
import { useCoarsePointer } from "../hooks/useCoarsePointer.ts";
import { useDarkMode } from "../hooks/useDarkMode.ts";
import { useNarrowScreen } from "../hooks/useNarrowScreen.ts";
import { planSlug } from "../planFile.ts";
import { ChevronDown, Download } from "./icons.tsx";
import { LineageDialog } from "./LineageDialog.tsx";
import type { Place } from "./LineageDialog.tsx";
import { Menu } from "./Menu.tsx";
import { Button, Segmented } from "./ui.tsx";

const FORMATS: { value: ImageFormat; label: string }[] = [
  { value: "png", label: "Imagen PNG" },
  { value: "jpg", label: "Imagen JPG" },
  { value: "svg", label: "Imagen SVG, para editar o imprimir" },
];

const ROWS = [
  { value: "split", label: "Por separado" },
  { value: "single", label: "Todo junto" },
] as const;

const STYLES = [
  { value: "cards", label: "Tarjetas", title: "Una columna por cuatrimestre" },
  { value: "map", label: "Mapa", title: "Agrupado por año, como el mapa de correlatividades" },
] as const;

/** How much larger than its natural size the board may be drawn on a wide screen. */
const MAX_GROWTH = 1.5;

/** The finished plan as a board, with buttons to save it as an image. */
export function PlanGraph({ plan }: { plan: StudyPlan }) {
  const [rows, setRows] = useState<GraphRows>("split");
  const [style, setStyle] = useState<GraphStyle>("cards");
  const theme = useDarkMode() ? "dark" : "light";
  // A narrow screen gets the cuatrimestres stacked, which has no rows to choose.
  const narrow = useNarrowScreen() ? "tall" : "wide";
  // The map has one layout only: a phone scrolls it sideways.
  const layout = style === "map" ? "wide" : narrow;
  // A finger does not hover: a tap opens the chain, it must not also fade the other cards first.
  const touch = useCoarsePointer();
  const graph = useMemo(
    () => buildGraph(plan, CURRICULUM, { rows, theme, layout, style }),
    [plan, rows, theme, layout, style],
  );
  const [focus, setFocus] = useState<CourseCode>();
  // Pictures built once per course and kept until the board changes: moving the mouse back and
  // forth must not rebuild and re-encode a whole SVG on every card it crosses, nor give the
  // browser a new URL to decode for a picture it has already shown.
  const pictures = useMemo(
    () => new Map<CourseCode, string>([["", svgDataUrl(graph.svg)]]),
    [graph],
  );
  const pictureOf = (code: CourseCode) => {
    let url = pictures.get(code);
    if (url === undefined) {
      url = svgDataUrl(
        buildGraph(plan, CURRICULUM, { focus: code, rows, theme, layout, style }).svg,
      );
      pictures.set(code, url);
    }
    return url;
  };
  const board = useRef<HTMLDivElement>(null);
  // The course whose chain is open, and where every card was on screen when it was clicked.
  const [opened, setOpened] = useState<{ code: CourseCode; places: Map<CourseCode, Place> }>();
  const close = useCallback(() => setOpened(undefined), []);

  const open = (clicked: CardBox) => {
    const rect = board.current?.getBoundingClientRect();
    if (rect === undefined) return;
    const scale = rect.width / graph.width;
    const placeOf = (card: CardBox): Place => ({
      x: rect.left + card.x * scale,
      y: rect.top + card.y * scale,
      scale,
    });
    // A course on several boards flies from its first one; the clicked card from where it is.
    const places = new Map<CourseCode, Place>();
    for (const card of graph.cards) {
      if (!places.has(card.code)) places.set(card.code, placeOf(card));
    }
    places.set(clicked.code, placeOf(clicked));
    setFocus(undefined);
    setOpened({ code: clicked.code, places });
  };
  const [busy, setBusy] = useState<ImageFormat>();
  const [error, setError] = useState<string>();

  const save = async (format: ImageFormat) => {
    setBusy(format);
    setError(undefined);
    try {
      await exportGraph(graph, planSlug(plan), format);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "No se pudo exportar la imagen.");
    } finally {
      setBusy(undefined);
    }
  };

  const saveInteractive = () => {
    setError(undefined);
    try {
      exportInteractive(plan, CURRICULUM, rows, style, planSlug(plan));
    } catch {
      setError("No se pudo descargar el HTML.");
    }
  };

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-line px-4 py-3 md:px-6">
        <Segmented label="Estilo del gráfico" options={STYLES} value={style} onChange={setStyle} />
        {style === "cards" && (
          <div className="flex items-center gap-3 max-md:hidden">
            <span className="text-muted">Correlativas a distancia</span>
            <Segmented
              label="Correlativas a distancia"
              options={ROWS}
              value={rows}
              onChange={setRows}
            />
          </div>
        )}
        <p className="text-sm text-muted max-md:hidden">
          {plan.terms.flat().length + plan.approved.length === 0
            ? "Todavía no hay materias en este plan."
            : "Señalá una materia para seguir sus correlativas. Con un clic la ves aparte."}
        </p>
        {/* The HTML page is the usual download; the still images are one step further. */}
        <div className="ml-auto flex gap-px">
          <Button variant="primary" onClick={saveInteractive}>
            <Download /> {busy ? "Descargando…" : "Descargar HTML"}
          </Button>
          <Menu
            label="Descargar en otro formato"
            items={FORMATS.map(({ value, label }) => ({
              label,
              disabled: busy !== undefined,
              onSelect: () => save(value),
            }))}
            className="flex h-9 w-9 items-center justify-center rounded-control bg-garnet-fill text-garnet-ink hover:bg-garnet-deep max-md:size-11"
          >
            <ChevronDown />
          </Menu>
        </div>
      </div>
      {error && (
        <p role="alert" className="border-b border-line bg-ochre-tint px-6 py-3 text-ochre">
          {error}
        </p>
      )}
      {/* An <img> never runs anything inside the SVG, so plan names can't inject markup. */}
      <div className="min-h-0 flex-1 overflow-auto bg-white dark:bg-[#0b0f18]">
        {/* Grows to fill the panel (up to a limit, so text stays readable) and scrolls when narrow. */}
        <div
          ref={board}
          className="relative mx-auto"
          style={
            layout === "tall"
              ? { width: "100%", maxWidth: graph.width * MAX_GROWTH }
              : { width: "100%", minWidth: graph.width, maxWidth: graph.width * MAX_GROWTH }
          }
          onMouseLeave={() => setFocus(undefined)}
        >
          <img
            src={pictureOf("")}
            alt={`Gráfico de ${plan.name}`}
            width={graph.width}
            height={graph.height}
            className="block h-auto w-full"
          />
          {/* The focused picture is laid over the plain one, so swapping never flashes an empty box. */}
          {focus !== undefined && (
            <img
              src={pictureOf(focus)}
              alt=""
              aria-hidden
              className="pointer-events-none absolute inset-0 block h-auto w-full"
            />
          )}
          {graph.cards.map((card, index) => (
            <button
              // A course shows up on more than one board, so its code alone is not unique.
              key={`${card.code}-${index}`}
              type="button"
              aria-label={`Ver las correlativas directas de ${card.name}`}
              aria-haspopup="dialog"
              onMouseEnter={() => !touch && setFocus(card.code)}
              // Leaving a card brings the rest back, even if the mouse stays over the board.
              onMouseLeave={() => setFocus(undefined)}
              onFocus={() => !touch && setFocus(card.code)}
              onBlur={() => setFocus(undefined)}
              onClick={() => open(card)}
              className="absolute cursor-pointer outline-offset-2"
              style={{
                left: `${(card.x / graph.width) * 100}%`,
                top: `${(card.y / graph.height) * 100}%`,
                width: `${(card.width / graph.width) * 100}%`,
                height: `${(card.height / graph.height) * 100}%`,
              }}
            />
          ))}
        </div>
      </div>
      <AnimatePresence>
        {opened && (
          <LineageDialog
            plan={plan}
            code={opened.code}
            theme={theme}
            layout={narrow}
            style={style}
            from={(code) => opened.places.get(code)}
            onClose={close}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
