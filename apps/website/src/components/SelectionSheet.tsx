import { motion } from "motion/react";
import type { CourseCode, StudyPlan } from "planner";
import { nameOf } from "../courses.ts";
import { CourseRelations } from "./TraceBar.tsx";
import { Button } from "./ui.tsx";

/** Room the sheet takes at the bottom of the list on a phone, so the last courses can still be reached. */
export const SELECTION_SHEET_ROOM = "pb-72";

/**
 * On a phone a tap selects a course instead of adding it. This sheet shows what the last
 * selected course needs and enables, so it can be judged before anything is added, and the
 * button that confirms.
 */
export function SelectionSheet({
  plan,
  codes,
  onConfirm,
  onCancel,
}: {
  plan: StudyPlan;
  /** Selected courses, the last one tapped last. */
  codes: CourseCode[];
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const shown = codes.at(-1)!;
  return (
    <motion.div
      role="region"
      aria-label="Materias seleccionadas"
      className="fixed inset-x-0 bottom-0 z-30 flex max-h-[55dvh] flex-col gap-3 border-t-2 border-garnet bg-sheet px-4 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] shadow-[0_-8px_24px_rgb(10_25_20/0.16)] md:inset-x-auto md:left-0 md:w-92"
      initial={{ y: "100%" }}
      animate={{ y: 0 }}
      exit={{ y: "100%" }}
      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
    >
      <p className="font-semibold text-garnet">{nameOf(shown)}</p>
      <div className="min-h-0 overflow-auto text-sm">
        <CourseRelations key={shown} code={shown} plan={plan} />
      </div>
      <div className="flex gap-2">
        <Button onClick={onCancel} className="flex-1">
          Cancelar
        </Button>
        <Button variant="primary" onClick={onConfirm} className="flex-[2]">
          {codes.length === 1 ? "Agregar materia" : `Agregar ${codes.length} materias`}
        </Button>
      </div>
    </motion.div>
  );
}
