# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Students of the Universidad Nacional de Río Negro (UNRN), in any sede and at any point of their career, deciding in which order to take the courses they have left. They work mostly at a computer, often comparing alternatives before enrollment.

## Product Purpose

Plan, cuatrimestre by cuatrimestre, the order in which to take the courses of a UNRN career while respecting its correlatives. Success: a student who has never seen the tool builds a plan by hand in the first minute, without reading any guide, and sees at once when something does not fit and why.

## Positioning

It checks a hand-made plan against the actual UNRN correlatives of the student's own career, and explains each conflict in plain Spanish.

## Operating Context

- Careers are picked by sede and level. Licenciatura en Sistemas (Plan 2022) is curated by hand; the rest were extracted automatically from published resolutions.
- A plan has a bucket of already approved courses plus consecutive cuatrimestres; a cuatrimestre may stay empty.
- Plans are compared, shared as files, and exported as SVG, PNG, JPG or a self-contained interactive HTML page.

## Capabilities and Constraints

- Everything runs in the browser; plans and preferences live in `localStorage`. No accounts, no server.
- Building by hand is the central task; the app does not propose a full plan on its own.
- An invalid placement is allowed and flagged, never blocked.
- Two kinds of correlative to enroll: "cursada aprobada" and "final aprobado". Both must stay distinguishable.
- Many careers have no verified correlatives, or have not been reviewed: the interface says so.
- Terminology: materia, cuatrimestre, correlativa, cursada, final, sede, plan de estudios.
- The interface is in Spanish (rioplatense voseo).

## Brand Commitments

Requested by the owner (2026-12-21): formality in an academic setting, minimalism, and no overuse of rounded corners. The tool is not an official UNRN product and must not pose as one.

## Evidence on Hand

- `packages/planner/data`: catalog of 96 careers, 48 with extracted plans, 15 of those with correlatives.
- Res. CSDEyVE 015/22: source of the Licenciatura en Sistemas correlatives.
- No testimonials, usage figures or institutional endorsement exist.

## Product Principles

1. The whole plan is in view; the student never has to remember where they are.
2. Direct action before configuration: adding a course comes first, managing files comes later.
3. Every warning names the cause and where to fix it.
4. Never present unverified data as official.
5. The interface teaches itself; the guide is optional.

## Accessibility & Inclusion

Keyboard operation, reduced motion, light and dark themes, and state never conveyed by colour alone. Phones are supported, although the tool is meant for a computer.
