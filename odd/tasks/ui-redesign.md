# UI redesign

Objective: replace the whole UI and the graphs with a formal, minimal, self-explanatory interface. Branch: feat/ui-redesign (on top of feat/all-unrn-careers). Delivery: ask-on-risk.
Tests: `vp check`, `vp run -r test`, `vp run -r build`. Product truth: apps/website/PRODUCT.md.

## Specs

- S1: "rediseñar totalmente la ui y los graficos", using the impeccable skill.
- S2: "priorizando formalidad en un ambiente academico y minimalismo (sin abusar de bordes redondeados)".
- S3: "mejorar drasticamente la UX, que sea mas intuitivo manejar la aplicacion y que tenga una curva de aprendizaje practicamente instantanea". Central task chosen by the user: "Armar el plan a mano", every cuatrimestre in view, courses added where the student wants, correlatives shown at that moment, no new planning features.
- S4: existing functions, saved plans, plan files and exports keep working (follows from the choice above).

- S5: "Quiero que la opcion por defecto de descarga sea el html interactivo y diga HTML no pagina web interactiva".
- S6: "quiero un boton o una manera mas facil de pasar al siguient cuatrimestre [...] Quizas con enter o cuando agregas uno nuevo, que el scroll se desplace automaticamente a la derecha para que el boton siga en el mismo lugar del viewport".
- S7: "El modo oscuro quiero que use colores mas tirando a negro y azul, no verdes".
- S8: "Quiero que tengas una pantalla principal para la creacion de un plan, que te permita elegir la sede y la carrera, y filtrar buscando por nombre. Y tambien un menu para gestionar los planes que armaste".

## Tasks

- T1 (S1,S2) inline: visual direction chosen by the user on the decision page. done ("Paño académico")
- T2 (S2,S3,S4) inline: shell, course list and board of cuatrimestres. done
- T3 (S1,S2,S4) inline: graphs (cards, map, vertical, relation diagram) and interactive export. done
- T5 (S5,S6,S7) inline: HTML first, next cuatrimestre, dark theme in black and blue. done
- T6 (S8) inline: home screen. done
- T4 (S1,S3) inline: guide, dialogs, phone layout, README, finish review and DESIGN.md. in progress

## Log

- L1 (2026-12-21): "Quiero rediseñar totalmente la ui y los graficos, utilizando la skill impeccable, priorizando formalidad en un ambiente academico y minimalismo (sin abusar de bordes redondeados). La idea tambien es mejorar drasticamente la UX, que sea mas intuitivo manejar la aplicacion y que tenga una curva de aprendizaje practicamente instantanea"
- L2 (2026-12-21): asked what a first-time student must achieve in the first minute; user chose "Armar el plan a mano (Recomendado)".
- 2026-12-21: findings on the old UI: about 15 controls before the first course; the target cuatrimestre hidden behind Anterior/Siguiente; half the screen empty when nothing is enabled; arrows in 12 hues with no meaning; map identifies courses by code only.
- L3 (2026-12-21): user picked the direction: "vamos con paño academico".
- 2026-12-21: a drag from the list that crossed other rows took them too; now only a drag that starts vertically takes a run. The first-visit guide popup was dropped; the guide stays behind its button.
- 2026-12-21: finish review said "fix" with 8 items; all applied (ribbon routing, whole columns, conflicts keep ochre, short reasons in the list, relations on touch, final/cursada key, deep garnet fills in dark, drawn icons).
- 2026-12-21: S5 to S8 are quoted from three messages the user sent during the review.
- 2026-12-21: verdict pass: 6 of 8 resolved, 2 partial, plus 3 regressions and 2 findings on the new surfaces. All seven applied (rail for an empty "Ya aprobadas", unmet reasons in the strip, strip never cut, phone sheet closes and leaves the card visible, separate lanes, "correlativas sin revisar", exported page says it is unofficial) and checked in the browser; no second verdict was asked for.
