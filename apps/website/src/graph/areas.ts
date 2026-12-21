import type { CourseCode } from "planner";

export type Area = "programming" | "math" | "software" | "data" | "systems" | "general";

/** Name of each area, as the cards show it. */
export const AREAS: Record<Area, string> = {
  programming: "Programación",
  math: "Matemática",
  software: "Ingeniería de software",
  data: "Bases de datos",
  systems: "Sistemas y redes",
  general: "Formación general",
};

/** Grouping for the picture only; the plan of studies does not define areas. */
const AREA_OF: Record<CourseCode, Area> = {
  V1250: "programming",
  V1251: "programming",
  V1287: "programming",
  V1291: "programming",
  V1293: "programming",
  V1296: "programming",
  V1299: "programming",
  V1374: "programming",
  V1373: "programming",
  V1281: "math",
  V1285: "math",
  V1292: "math",
  V1298: "math",
  V1248: "math",
  V1282: "software",
  V1284: "software",
  V1289: "software",
  V1295: "software",
  V1223: "software",
  V1375: "software",
  V1376: "software",
  V1286: "data",
  V1290: "data",
  V1297: "data",
  V1283: "systems",
  V1288: "systems",
  V1294: "systems",
  V1370: "systems",
  V1371: "systems",
  V1249: "systems",
  V1377: "systems",
  V1280: "general",
  L0002: "general",
  L0003: "general",
  V1235: "general",
  V1372: "general",
  V1378: "general",
  V1379: "general",
};

export const hasArea = (code: CourseCode) => Object.hasOwn(AREA_OF, code);

export const areaOf = (code: CourseCode): Area => AREA_OF[code] ?? "general";
