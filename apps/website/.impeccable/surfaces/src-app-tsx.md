---
version: 1
slug: "src-app-tsx"
primary_target: "src/App.tsx"
related_targets: []
---

# Planner app

Mode: operate. Scope: the whole app (list, board, graphs, export page). Audience and job: a UNRN student building a study plan by hand, first visit, computer first.

## Direction contract

THESIS: the plan is one board where every cuatrimestre is in view, and correlatives appear as a ribbon on that same board. Refuses the wizard (previous / next) and the two-panel form with a separate diagram popup.
OWN-WORLD: academic cloth. Bottle green #12372f owns the header and the destination column; garnet #8c1d2f only for selection, primary action and the ribbon; ochre only for conflicts; white sheets on a pale green-grey ground. Libre Franklin throughout. Corners of 2px at most, hairlines, no shadows at rest.
STORY: "I pick a cuatrimestre, click a course, it lands there; pointing at a course shows what it needs and what it unlocks; ochre tells me what to fix."
FIRST VIEWPORT: green header with career; plan tabs, options and view switch under it; course list 340px at the left naming its destination; columns of cuatrimestres filling the rest, the destination column headed in green; a fixed strip at the bottom that explains the pointed course.
SIGNATURE: the ribbon. Pointing at a course fills it garnet, draws bands to the courses it needs and enables, and fades the rest. Same behaviour in the graphs and the exported page.
FORM: grounded candidate 7 of 7, seed:79e6bcffef0e31ca. Chosen by the user.
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
