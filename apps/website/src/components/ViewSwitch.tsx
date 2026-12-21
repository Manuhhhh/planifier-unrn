import { Segmented } from "./ui.tsx";

export type View = "edit" | "graph";

const OPTIONS = [
  { value: "edit", label: "Armar" },
  { value: "graph", label: "Gráfico" },
] as const;

/** Switches between building the plan and looking at the finished result. */
export function ViewSwitch({ view, onChange }: { view: View; onChange: (view: View) => void }) {
  return (
    <Segmented
      label="Vista del plan"
      data-guide="view-switch"
      options={OPTIONS}
      value={view}
      onChange={onChange}
    />
  );
}
