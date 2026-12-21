import { motion } from "motion/react";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { CURRICULUM } from "../career.ts";
import type { CourseCode, StudyPlan } from "planner";
import { svgDataUrl } from "../graph/exportImage.ts";
import { buildGraph } from "../graph/buildGraph.ts";
import type { GraphLayout, GraphStyle } from "../graph/buildGraph.ts";
import { neighboursOf } from "../graph/planGraph.ts";
import { cardMeta } from "../graph/parts.ts";
import type { GraphTheme } from "../graph/parts.ts";
import type { CardBox } from "../graph/planGraph.ts";
import { byCode, plural } from "../courses.ts";
import { Close } from "./icons.tsx";

/** Where a card is on screen: top-left corner and how much it is scaled from its drawn size. */
export interface Place {
  x: number;
  y: number;
  scale: number;
}

const fly = { duration: 0.45, ease: [0.16, 1, 0.3, 1] } as const;
/** Room kept free around the centred graph, and the height of the heading above it. */
const MARGIN = 24;
const HEADING_H = 72;

/**
 * Takes over the screen to show one course's correlatives: everything else fades, the cards of the
 * courses one step away (the ones it needs and the ones that need it) fly out of the plan's
 * graph into a graph of their own, centred and on a single board, whose columns and arrows then
 * build up. The clicked course is highlighted.
 * Closing sends them back. `from` is where each card sits in the plan's graph on screen.
 */
export function LineageDialog({
  plan,
  code,
  theme,
  layout,
  style = "cards",
  from,
  onClose,
}: {
  plan: StudyPlan;
  code: CourseCode;
  theme: GraphTheme;
  layout: GraphLayout;
  /** Drawing of the plan the courses fly out of: cards, or the map. */
  style?: GraphStyle;
  from: (code: CourseCode) => Place | undefined;
  onClose: () => void;
}) {
  const titleId = useId();
  const closeRef = useRef<HTMLButtonElement>(null);
  const name = byCode.get(code)?.name ?? code;
  // The graph's columns and arrows appear once the cards have landed.
  const [landed, setLanded] = useState(false);

  const { lineage, graph } = useMemo(() => {
    const lineage = neighboursOf(plan, CURRICULUM, code);
    const only = new Set([code, ...lineage.needs, ...lineage.unlocks]);
    // The "Animaciones" preference lives on <html>; inside an <img> the SVG can't see it.
    const animate = document.documentElement.dataset.animations !== "off";
    const graph = buildGraph(plan, CURRICULUM, {
      layout,
      style,
      only,
      root: code,
      title: name,
      animate,
      // However the plan's graph is laid out, the chain is always drawn on one board.
      rows: "single",
      theme,
    });
    return { lineage, graph };
  }, [plan, code, name, theme, layout, style]);

  // Fit the graph in the window below the heading, never enlarged past its drawn size.
  const [fit] = useState(() => {
    const scale = Math.min(
      1,
      (window.innerWidth - 2 * MARGIN) / graph.width,
      (window.innerHeight - HEADING_H - 2 * MARGIN) / graph.height,
    );
    return {
      scale,
      x: (window.innerWidth - graph.width * scale) / 2,
      y: HEADING_H + (window.innerHeight - HEADING_H - graph.height * scale) / 2,
    };
  });

  // One flying card per course: the first time it is drawn (its first board).
  const flying = useMemo(() => {
    const seen = new Set<CourseCode>();
    return graph.cards.filter((card) => !seen.has(card.code) && seen.add(card.code));
  }, [graph]);
  const to = (card: CardBox): Place => ({
    x: fit.x + card.x * fit.scale,
    y: fit.y + card.y * fit.scale,
    scale: fit.scale,
  });

  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      previouslyFocused?.focus();
    };
  }, [onClose]);

  const alone = lineage.needs.size === 0 && lineage.unlocks.size === 0;

  return (
    <div role="dialog" aria-modal="true" aria-labelledby={titleId} className="fixed inset-0 z-50">
      <motion.div
        className="absolute inset-0 bg-[rgb(var(--scrim)/0.92)]"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3 }}
        onMouseDown={onClose}
      />

      <motion.div
        className="absolute inset-x-0 top-0 on-cloth z-2 flex items-start gap-3 bg-cloth px-6 py-4 text-white"
        style={{ height: HEADING_H }}
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -12 }}
        transition={{ duration: 0.25 }}
      >
        <div className="mr-auto">
          <h2 id={titleId} className="text-lg font-semibold">
            {name}
          </h2>
          <p className="text-sm text-cloth-muted">
            {alone
              ? "No tiene correlativas con otras materias del plan."
              : `Necesita ${plural(lineage.needs.size)} · Habilita ${plural(lineage.unlocks.size)}`}
          </p>
        </div>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          className="flex h-10 items-center gap-2 rounded-control border border-cloth-line px-3 text-white hover:border-white"
        >
          <Close /> Cerrar
        </button>
      </motion.div>

      {/* An <img> never runs anything inside the SVG, so course names can't inject markup. */}
      {landed && (
        <motion.img
          src={svgDataUrl(graph.svg)}
          alt={`Correlativas de ${name}`}
          className="absolute z-1 max-w-none rounded-control"
          style={{
            left: fit.x,
            top: fit.y,
            width: graph.width * fit.scale,
            height: graph.height * fit.scale,
          }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        />
      )}

      {flying.map((card, index) => (
        <FlyingCard
          key={card.code}
          card={card}
          root={card.code === code}
          small={style === "map"}
          from={from(card.code) ?? to(card)}
          to={to(card)}
          onLanded={index === 0 ? () => setLanded(true) : undefined}
        />
      ))}
    </div>
  );
}

interface FlyingProps {
  card: CardBox;
  root: boolean;
  /** Drawn as the map's cards, which are smaller. */
  small: boolean;
  from: Place;
  to: Place;
  onLanded?: () => void;
}

/** HTML copy of a course that flies between the plan's graph and the chain's graph. */
function FlyingCard({ card, root, small, from, to, onLanded }: FlyingProps) {
  return (
    <motion.div
      aria-hidden
      className="pointer-events-none absolute top-0 left-0 origin-top-left"
      style={{ width: card.width, height: card.height }}
      initial={{ ...from }}
      animate={{ ...to }}
      exit={{ ...from, transition: { ...fly, duration: 0.3 } }}
      transition={fly}
      // Also fires after flying back, when the graph is already shown: setting it again is a no-op.
      onAnimationComplete={() => onLanded?.()}
    >
      {/* Same look as the graph's cards (courseCard in graph/parts.ts), so the swap is seamless. */}
      <div
        className={`h-full rounded-control border ${small ? "px-2 pt-1 text-[11px] leading-[13px]" : "px-[11px] pt-[7px] text-[12px] leading-[15px]"} ${
          root
            ? "border-garnet bg-garnet-fill text-garnet-ink"
            : "border-line bg-sheet text-ink dark:bg-tint"
        }`}
      >
        <span className="line-clamp-2 font-semibold">{card.name}</span>
        <span className={`block text-[10px] ${root ? "" : "text-muted"}`}>
          {cardMeta(card.code, byCode.get(card.code)?.hours, !small)}
        </span>
      </div>
    </motion.div>
  );
}
