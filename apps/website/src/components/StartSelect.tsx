import type { StudyPlan, Term } from "planner";
import { ordinal } from "../labels.ts";
import { selectClass } from "./ui.tsx";

const TERMS: Term[] = [1, 2];
/** Years offered before and after the current one. */
const BACK = 12;
const AHEAD = 6;

/** The cuatrimestre the plan starts in; the rest of the columns follow from it. */
export function StartSelect({
  plan,
  onChange,
}: {
  plan: StudyPlan;
  onChange: (plan: StudyPlan) => void;
}) {
  const now = new Date().getFullYear();
  const first = Math.min(now - BACK, plan.startYear);
  const last = Math.max(now + AHEAD, plan.startYear);
  const years = Array.from({ length: last - first + 1 }, (_, index) => first + index);
  return (
    <label className="flex items-center gap-3 md:ml-auto">
      <span className="text-muted">Empieza en</span>
      <select
        value={`${plan.startYear}-${plan.startTerm}`}
        onChange={(event) => {
          const [year, term] = event.target.value.split("-").map(Number);
          onChange({ ...plan, startYear: year!, startTerm: term === 2 ? 2 : 1 });
        }}
        className={`${selectClass} max-md:h-11`}
      >
        {years.flatMap((year) =>
          TERMS.map((term) => (
            <option key={`${year}-${term}`} value={`${year}-${term}`}>
              {year} · {ordinal(term)} cuatrimestre
            </option>
          )),
        )}
      </select>
    </label>
  );
}
