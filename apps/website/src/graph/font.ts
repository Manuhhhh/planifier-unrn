import font from "@fontsource-variable/source-serif-4/files/source-serif-4-latin-wght-normal.woff2?inline";
import { escape } from "./parts.ts";

/** The app's typeface, carried inside every file: an image or a saved page can load nothing. */
export const FONT_FACE = `@font-face{font-family:"Source Serif 4 Variable";font-weight:200 900;src:url(${font}) format("woff2")}`;

/** The drawing with its typeface inside, ready to be shown as an image or saved. */
export const withFont = (svg: string) =>
  svg.replace(/^<svg[^>]*>/, (tag) => `${tag}<style>${escape(FONT_FACE)}</style>`);
