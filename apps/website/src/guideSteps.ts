export interface GuideStep {
  title: string;
  text: string;
  /** `data-guide` value of the element to spotlight; omit for a centered, unanchored step. */
  target?: string;
}

// Content specific to this planner; GuideOverlay (the player) is generic over any GuideStep[].
export const GUIDE_STEPS: GuideStep[] = [
  {
    title: "Elegí el cuatrimestre",
    text: "Las materias que sumes van al cuatrimestre marcado en verde. Lo cambiás acá o tocando una columna; con Enter pasás al siguiente.",
    target: "destination",
  },
  {
    title: "Agregá materias",
    text: "Primero aparecen las que podés cursar en ese cuatrimestre. Hacé clic para agregarlas, o arrastralas hasta la columna que quieras. Si deslizás por la lista, tomás varias juntas.",
    target: "course-list",
  },
  {
    title: "Buscá por nombre o tema",
    text: "«Redes», «nube» o «estadística» también encuentran materias por su contenido.",
    target: "course-search",
  },
  {
    title: "Ordená tu plan",
    text: "Arrastrá una materia para cambiarla de cuatrimestre. Si algo no encaja, se marca en ocre y dice por qué. En los tres puntos podés marcarla como desaprobada.",
    target: "board",
  },
  {
    title: "Mirá las correlativas",
    text: "Al señalar una materia, una cinta la une con las que necesita y las que habilita. El detalle aparece en esta barra.",
    target: "trace-bar",
  },
  {
    title: "Mirá el plan completo",
    text: "«Gráfico» muestra todo el recorrido y lo descarga como imagen o página web.",
    target: "view-switch",
  },
];
