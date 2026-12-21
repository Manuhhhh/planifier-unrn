import type { Career, Level, Sede } from "planner";

export const SEDES: Record<Sede, string> = {
  andina: "Andina",
  atlantica: "Atlántica",
  "alto-valle": "Alto Valle y Valle Medio",
  rectorado: "Rectorado",
};

export const LEVELS: Record<Level, string> = {
  grado: "Carreras de grado",
  pregrado: "Tecnicaturas",
  ciclo: "Ciclos de licenciatura",
  posgrado: "Posgrados",
};

const plain = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

/** Careers of a sede (or of all) whose name has every word typed, in any order; accents do not matter. */
export function searchCareers(
  careers: readonly Career[],
  query: string,
  sede: Sede | "all",
): Career[] {
  const words = plain(query).split(/\s+/).filter(Boolean);
  return careers.filter(
    (career) =>
      (sede === "all" || career.sedes.includes(sede)) &&
      words.every((word) => plain(career.name).includes(word)),
  );
}
