# All UNRN careers

Objective: every UNRN study plan in this project's format. Branch: feat/all-unrn-careers. Delivery: ask-on-risk. Tests: `vp test`, `vp check`.
Source material: `../planifier-unrn-scrape` (make.py builds `plans`; data.json is the career catalog).

## Specs

- S1: Load "los planes de todas las carrearas de la UNRN" from https://www.unrn.edu.ar/carreras/ adapted to this project's format.
- S2: "categorizarlas por sede", then by career type inside each sede. A career listed in several sedes shows in each, sharing one plan.
- S3: Every career with extracted courses is loaded; one without verified correlatives shows a visible "correlativas no verificadas" warning.
- S4: The existing Licenciatura en Sistemas curriculum and saved plans keep working unchanged.
- S5: Missing data is never invented (hours, term, correlatives stay absent).

## Tasks

- T1 (S1,S5) inline: export extracted plans and catalog to JSON in packages/planner. done
- T2 (S4,S5) inline: planner model supports any career curriculum. done
- T3 (S2,S3,S4) inline: career picker, per-career plans, labels, warning. done
- T4 (S1,S5) inline: extract the 48 missing careers and verify hand-fixed rows. pending

## Log

- L1 (2026-12-21): "Ayudame a conseguir y adaptar al formato de este proyecto los planes de todas las carrearas de la UNRN"; "Podes categorizarlas por sede/"
- L2 (2026-12-21): user approved ("Dale") loading every career with courses, marking unverified correlatives.
- 2026-12-21: T1 commit 405e488; T2+T3 in the next commit (`vp run ready` passed). 48 of 96 careers loaded, 15 with correlatives. Assumptions: unspecified term is offered in both; annual starts in the first; switching career reloads the page.
- Next (T4): extract the 48 missing; fix career 44 rows M37/M38 (name is a code); plan 112 has no hours; spot-check names and correlatives against the PDFs.
