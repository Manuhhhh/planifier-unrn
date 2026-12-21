# Planificador de cursada UNRN

Web app to plan the order in which to take the courses of a UNRN career, respecting its correlatives. The interface is in Spanish.

The home screen lists the plans you have made, of any career, and starts a new one: filter by sede, search the career by name and pick it. **Licenciatura en Sistemas (Plan 2022)** is curated by hand; the other plans in `packages/planner/data` were extracted automatically from the published resolutions, have not been reviewed, and many lack correlatives (the app says so). Careers without an extracted plan are listed but cannot be picked.

- `packages/planner`: pure TypeScript domain. The 38 courses and their correlatives, the manual plan model (add, remove, step through cuatrimestres, coherence checks), the search over course contents and the relations between courses.
- `apps/website`: Astro static site with a React + Tailwind UI.

## How it works

- Every cuatrimestre of the plan is a column, next to the list of courses left to plan. The one with the green heading receives the courses you click; click another heading (or use "Agregar en") to change it, or drag a course straight to any column. Dragging down the list takes several at once. "Siguiente cuatrimestre" (or Enter) moves on to the next one, opening it when the plan ends there.
- The list starts with the courses you can take in the chosen cuatrimestre. The rest are folded under "Todavía no podés cursarlas", each with what it is missing; adding one anyway marks it with a warning.
- Anything in the plan that does not fit where it sits is flagged: a missing correlative, a correlative that is only planned later, a course not offered in that cuatrimestre. "N materias con conflictos" goes to each of them in turn.
- "Ya aprobadas" holds what you have already passed. Everything in an earlier cuatrimestre counts as approved by the next one, so it is assumed you pass each final.
- Pointing at a course joins it, over the board, to what it needs and what it enables (solid band: cursada aprobada, dashed: final aprobado, ochre: wrong order), passing between the courses it does not concern. The strip under the board says it in words.
- "Mis planes" goes back to the home screen. Each plan can be renamed, duplicated, saved to a file, opened from one, emptied or deleted in "Opciones del plan", and most of that also from the home screen.
- Search matches names and contents, ignoring accents and word endings, and understands related concepts ("nube" finds Cloud Computing). It is not an AI model: it works offline on a fixed vocabulary.
- The menu of each planned course (⋯) moves it, removes it or marks it as failed. A failed course stays where it was taken but no longer counts as approved, so what depends on it is flagged. "Reacomodar" plans it again: everything up to the failure stays, and from there each course goes to the earliest cuatrimestre where it is given and its correlatives are passed. Nothing is pulled earlier, and no cuatrimestre gets more courses than the fullest one you had planned. The course that unlocks the longest chain goes first when a cuatrimestre is full.
- The graph view is downloaded as an interactive HTML page, or as PNG, JPG or SVG from the arrow next to the button. The page is one self-contained, read-only file with light and dark themes, long correlatives apart or together, hover to see a course's correlatives and click for the animated chain of one step.
- Preferences (theme, animations) and plans are kept in `localStorage`.

## Data notes

- Correlatives come from the "Mapa de correlatividades" of Res. CSDEyVE 015/22. There are three kinds: regular (cursada aprobada) to enroll, approved final to enroll, and approved final to sit a final.
- The official map has no correlatives for the Práctica Profesional Supervisada; it is only considered coherent after fourth year, as the plan intends.
- The plan PDF prints 672 h for year 2 and 3224 h in total, but its own rows add up to 656 h and 3208 h, the figure in the resolution.
- Optativas I and II have no contents in the PDF, so search only sees their names.

## Development

```bash
vp install
vp run ready   # check, test and build everything
vp run dev     # start the website
```
