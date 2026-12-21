export type Pane = "courses" | "plan";

/**
 * On a phone the course list and the plan do not fit side by side, so one is shown at a time.
 * This bar picks which, stays at the top while scrolling, and counts the planned courses so
 * adding one from the list is visible even while the plan is out of sight.
 */
export function PaneSwitch({
  pane,
  planned,
  onChange,
}: {
  pane: Pane;
  planned: number;
  onChange: (pane: Pane) => void;
}) {
  const options: { value: Pane; label: string }[] = [
    { value: "courses", label: "Materias" },
    { value: "plan", label: `Tu plan (${planned})` },
  ];
  return (
    <div
      role="group"
      aria-label="Panel visible"
      className="sticky top-0 z-20 flex border-b border-line bg-sheet md:hidden"
    >
      {options.map(({ value, label }) => (
        <button
          key={value}
          type="button"
          aria-pressed={pane === value}
          onClick={() => onChange(value)}
          className={`h-12 flex-1 border-b-3 ${
            pane === value ? "border-garnet font-semibold" : "border-transparent text-muted"
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
