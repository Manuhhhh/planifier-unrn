import type { Level, Sede } from "planner";
import { CAREER, CATALOG, chooseCareer } from "../career.ts";

const SEDES: Record<Sede, string> = {
  andina: "Sede Andina",
  atlantica: "Sede Atlántica",
  "alto-valle": "Alto Valle y Valle Medio",
  rectorado: "Rectorado",
};

const LEVELS: Record<Level, string> = {
  pregrado: "Tecnicaturas",
  grado: "Grado",
  ciclo: "Ciclos de licenciatura",
  posgrado: "Posgrado",
};

const groups = Object.entries(SEDES).flatMap(([sede, sedeName]) =>
  Object.entries(LEVELS).map(([level, levelName]) => ({
    label: `${sedeName} · ${levelName}`,
    careers: CATALOG.filter(
      (career) => career.level === level && career.sedes.includes(sede as Sede),
    ),
  })),
);

/** Every UNRN career, by sede and then by type; those without a loaded plan cannot be picked. */
export function CareerPicker() {
  return (
    <select
      aria-label="Carrera"
      value={CAREER.id}
      onChange={(event) => chooseCareer(Number(event.target.value))}
      className="h-9 w-full max-w-md truncate rounded-control border border-cloth-line bg-cloth px-2 text-cloth-ink hover:border-cloth-muted sm:w-auto"
    >
      {groups
        .filter((group) => group.careers.length > 0)
        .map((group) => (
          <optgroup key={group.label} label={group.label}>
            {group.careers.map((career) => (
              <option key={career.id} value={career.id} disabled={career.courses === 0}>
                {career.name}
                {career.courses === 0 ? " (sin plan cargado)" : ""}
              </option>
            ))}
          </optgroup>
        ))}
    </select>
  );
}
