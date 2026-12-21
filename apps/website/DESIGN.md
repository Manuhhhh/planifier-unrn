---
name: Planificador de cursada UNRN
description: A study plan as one board of cuatrimestres, in academic cloth, garnet and ochre
colors:
  cloth: "#12372f"
  cloth-ink: "#ffffff"
  cloth-muted: "#bdd0c8"
  cloth-line: "#3c5d54"
  target: "#12372f"
  garnet: "#8c1d2f"
  garnet-fill: "#8c1d2f"
  garnet-deep: "#6f1425"
  garnet-ink: "#ffffff"
  garnet-tint: "#f8ecee"
  ochre: "#805300"
  ochre-tint: "#fbf3e0"
  ok: "#1f6a4a"
  page: "#eef1ee"
  sheet: "#ffffff"
  tint: "#e6ece8"
  ink: "#16211d"
  muted: "#52625b"
  line: "#cdd6d0"
  line-strong: "#7a8a82"
  cloth-dark: "#0f1c38"
  cloth-ink-dark: "#f3f6fc"
  cloth-muted-dark: "#b6c4dd"
  cloth-line-dark: "#33466e"
  target-dark: "#24488a"
  garnet-dark: "#e88d9b"
  garnet-fill-dark: "#a32a41"
  garnet-deep-dark: "#b83a53"
  garnet-ink-dark: "#ffffff"
  garnet-tint-dark: "#361c22"
  ochre-dark: "#e2b557"
  ochre-tint-dark: "#2e2613"
  ok-dark: "#8fbcf2"
  page-dark: "#080b12"
  sheet-dark: "#10151f"
  tint-dark: "#1c2433"
  ink-dark: "#e9edf5"
  muted-dark: "#a0abbd"
  line-dark: "#2a3446"
  line-strong-dark: "#67758c"
typography:
  headline:
    fontFamily: "Libre Franklin Variable, Helvetica Neue, Arial, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 600
    lineHeight: 1.333
  title:
    fontFamily: "Libre Franklin Variable, Helvetica Neue, Arial, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 600
    lineHeight: 1.556
  body:
    fontFamily: "Libre Franklin Variable, Helvetica Neue, Arial, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.5
    fontFeature: "lining-nums tabular-nums"
  label:
    fontFamily: "Libre Franklin Variable, Helvetica Neue, Arial, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 600
    lineHeight: 1.5
  detail:
    fontFamily: "Libre Franklin Variable, Helvetica Neue, Arial, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.429
rounded:
  control: "2px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  board: "20px"
  xl: "24px"
  xxl: "40px"
components:
  button:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.control}"
    padding: "0 12px"
    height: "36px"
  button-hover:
    backgroundColor: "{colors.tint}"
  button-active:
    backgroundColor: "{colors.line}"
  button-primary:
    backgroundColor: "{colors.garnet-fill}"
    textColor: "{colors.garnet-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "0 12px"
    height: "36px"
  button-primary-hover:
    backgroundColor: "{colors.garnet-deep}"
  button-quiet:
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "0 12px"
    height: "36px"
  button-quiet-hover:
    backgroundColor: "{colors.tint}"
  button-cloth:
    textColor: "{colors.cloth-ink}"
    rounded: "{rounded.control}"
    padding: "0 12px"
    height: "36px"
  button-cloth-hover:
    backgroundColor: "{colors.cloth-line}"
  icon-button:
    textColor: "{colors.muted}"
    rounded: "{rounded.control}"
    size: "32px"
  icon-button-hover:
    backgroundColor: "{colors.tint}"
    textColor: "{colors.ink}"
  segmented-option:
    textColor: "{colors.ink}"
    padding: "0 12px"
    height: "34px"
  segmented-option-selected:
    backgroundColor: "{colors.target}"
    textColor: "{colors.cloth-ink}"
    typography: "{typography.label}"
  field:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "0 12px"
    height: "40px"
  select:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "0 36px 0 12px"
    height: "36px"
  app-header:
    backgroundColor: "{colors.cloth}"
    textColor: "{colors.cloth-ink}"
    padding: "10px 24px"
    height: "64px"
  column:
    backgroundColor: "{colors.sheet}"
    rounded: "{rounded.control}"
  column-header-destination:
    backgroundColor: "{colors.target}"
    textColor: "{colors.cloth-ink}"
  course-card:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "8px 0 8px 12px"
  course-card-pointed:
    backgroundColor: "{colors.garnet-fill}"
    textColor: "{colors.garnet-ink}"
  course-card-related:
    backgroundColor: "{colors.garnet-tint}"
    textColor: "{colors.ink}"
  course-card-conflict:
    backgroundColor: "{colors.ochre-tint}"
    textColor: "{colors.ink}"
  menu:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "4px 0"
  dialog:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "24px"
    width: "448px"
---

# Design System: Planificador de cursada UNRN

## Overview

**Creative North Star: "Academic Cloth"**

The interface borrows from bound academic books: a band of dark cloth across the top, plain sheets below it, and a garnet ribbon that ties one course to the next. It is formal and quiet, and it is dense because the whole plan has to be in view. The plan is a board of columns, one per cuatrimestre, and everything else is arranged around that board.

Colour is a small vocabulary with fixed meanings. Cloth frames the app and marks the place that receives courses. Garnet marks what is pointed at or about to happen. Ochre asks for attention. The rest is ink, sheets and hairlines.

There are two themes of equal standing. The light one is bottle green on a pale green-grey ground. The dark one is navy on near-black, by the owner's explicit choice, and is not a dark green. A theme changes the values and keeps every role.

The system carries no crest, seal or other institutional mark: the tool is not an official UNRN product.

**Key Characteristics:**

- One board in view, with columns that are never cut in half
- Cloth, garnet and ochre, each with a fixed meaning
- One typeface, Libre Franklin, in a short range of sizes
- Near-square corners (2px), hairline borders, flat at rest
- The ribbon: correlatives drawn over the plan itself

## Colors

Three dark, muted hues over nearly neutral sheets. In the frontmatter, the plain name is the light value and the `-dark` name is the same role in the dark theme. The code has one name per role (`--garnet`, `--sheet`) and swaps its value with the `dark` class on the root element.

### Primary

- **Cloth** (`cloth`): the app header and the top band of a full-screen view. Bottle green in light, navy in dark. Text on it is Cloth Ink, secondary text is Cloth Muted, and hover fills and borders are Cloth Line.
- **Destination** (`target`): the header and border of the cuatrimestre that receives courses, and the chosen option of a segmented control. It equals Cloth in light; in dark it is a brighter blue, so it stands out from the near-black sheets.

### Secondary

- **Garnet** (`garnet`): lines and text. The ribbon, the underline of the current tab, borders of traced courses, focus rings, the caret. In dark it becomes a light rose so that it reads on dark sheets.
- **Garnet Fill** (`garnet-fill`): solid areas under Garnet Ink. The primary button, the pointed course, the label that follows a drag, selected text. Its hover is Garnet Deep, which is darker in light and brighter in dark.
- **Garnet Tint** (`garnet-tint`): the background of courses joined to the pointed one, of courses covered by a drag or a tap, and of a column about to receive a drop.

### Tertiary

- **Ochre** (`ochre`) and **Ochre Tint** (`ochre-tint`): conflicts, failed courses, error messages, and notices about unverified data or a limited screen.
- **Resolved** (`ok`): short text that confirms something, always beside a check mark or as a full sentence. Green in light, light blue in dark. It is only a text colour.

### Neutral

- **Ground** (`page`): behind the columns and the plan summary.
- **Sheet** (`sheet`): the course list, columns, cards, fields, menus and dialogs.
- **Tint** (`tint`): hover fill and loading placeholders.
- **Ink** (`ink`) and **Muted** (`muted`): primary and secondary text.
- **Hairline** (`line`): dividers and resting borders of columns and cards.
- **Strong Line** (`line-strong`): borders of controls, dashed placeholders, scrollbars, resting row icons.

### The drawings

The graphs and the exported page use literal copies of these colours, because an SVG image cannot read the page's custom properties. Ink, muted, garnet, ochre and their fills match the interface. The drawings add their own values for three things:

| Role          | Light     | Dark      |
| ------------- | --------- | --------- |
| Paper         | `#ffffff` | `#0b0f18` |
| Column        | `#f3f6f4` | `#121824` |
| Resting arrow | `#74857d` | `#7f8da5` |

### Named Rules

**The Fixed Meaning Rule.** Cloth frames and receives, garnet points and acts, ochre asks for attention. A new element that means none of these is ink, muted or a hairline.

**The Fill or Line Rule.** Garnet as text or line uses `garnet`; garnet under text uses `garnet-fill`. They match in light and differ in dark, so swapping them breaks only the dark theme.

**The Role Name Rule.** Components name a role, never a raw colour. A new colour needs a value in both themes, and in the graph palette if the drawings show it.

**The Second Signal Rule.** Colour never carries a state alone. A conflict also has a sentence that names its cause, a kind of correlative also has a line pattern, a failed course is also struck through and labelled.

## Typography

**Display Font:** none; the interface has no display size
**Body Font:** Libre Franklin Variable (with Helvetica Neue, Arial, sans-serif)

**Character:** One sober grotesque does all the work. Hierarchy comes from weight and from muted ink more than from size, which keeps a dense board calm.

### Hierarchy

- **Headline** (600, 1.5rem, 1.333): the sections of the home screen. The largest text in the interface.
- **Title** (600, 1.125rem, 1.556): the app name, panel headings, the year at the head of a column, dialog titles, plan names. Column heads and plan names tighten to 1.375.
- **Body** (400, 0.9375rem, 1.5): controls, course names, running text. Course names on the board and courses that can be taken now use weight 500.
- **Label** (600, 0.9375rem, 1.5): field labels, year headings in muted ink, the chosen tab or option, the primary button.
- **Detail** (400, 0.875rem, 1.429): hours, codes and terms under a name, conflict explanations, notices. Usually muted.

Longer explanations stop at 70 to 90 characters. Headings are balanced across lines. Figures are lining and tabular everywhere, so counts and hours line up.

The drawings have a scale of their own, in SVG units: 24 (700) for the plan name, 13 to 14 (600) for headings, 11 to 12 (600) for course names, 10 for card data. It belongs to the graphs and the exported page only.

### Named Rules

**The One Family Rule.** Libre Franklin sets everything, including key names and the drawings. The exported page embeds it.

**The Sentence Case Rule.** Labels, headings and buttons are written in sentence case with normal letter spacing.

## Layout

The app fills the window. From 768px the page itself does not scroll: the header (64px) and plan bar (at least 52px) stay, and the list and the board scroll on their own. The course list is 21rem wide, 23rem from 1024px, and the board takes the rest. A strip of 88px under the board explains the pointed course; it grows upwards over the board when the text needs more room, and never cuts it.

**The board.** Its container width decides how many whole columns fit, and they divide it evenly with a 20px gap. Scrolling stops on column edges, and a row under the board names the cuatrimestres out of view.

| Board width | Columns |
| ----------- | ------- |
| under 710px | 2       |
| from 710px  | 3       |
| from 930px  | 4       |
| from 1160px | 5       |
| from 1390px | 6       |
| from 1620px | 7       |

While "Ya aprobadas" is empty and the plan has courses, it narrows to a 3rem rail at the left edge, and the columns divide what is left. The rail opens on click and takes dropped courses.

**Home.** Saved plans and the career list sit side by side from 1024px, in a 5 to 6 ratio. With no saved plans, the career list stands alone at up to 48rem.

**Rhythm.** Steps are 4, 8, 12, 16, 20 and 24px, with 40px side margins on the home screen. Cards sit 8px apart and 8px from the column edge. Bars and list rows use 24px side padding, 16px on a phone. Lists are full-width rows divided by hairlines.

**Phone (under 768px).** The page scrolls, columns stack at full width, and two tabs switch between the list and the plan. Most controls grow to 44px high. The ribbon is not drawn; the relations of a tapped course appear in a panel fixed to the bottom, topped by a 2px garnet line.

### Named Rules

**The Whole Column Rule.** The board never shows a column cut in half. Change the number of columns, not their visibility.

## Elevation & Depth

Surfaces are flat. Depth at rest comes from tone (sheet over ground, cloth over both) and from hairlines. A shadow means that something floats above the page for a moment: a menu, a dialog, a bottom sheet or the label of a drag. Behind a modal, a scrim darkens the page: 60% for dialogs and the guide, 92% for the view of one course's correlatives.

### Shadow Vocabulary

- **Popover** (`box-shadow: 0 8px 24px rgb(10 25 20 / 0.18)`): menus and the preferences panel, with a Strong Line border.
- **Drag label** (`box-shadow: 0 8px 24px rgb(10 25 20 / 0.25)`): the garnet label that follows the pointer.
- **Bottom sheet** (`box-shadow: 0 -8px 24px rgb(10 25 20 / 0.16)`): the selection sheet on touch screens.
- **Dialog** (`box-shadow: 0 16px 40px rgb(8 24 19 / 0.3)`): confirmations and guide steps.

### Named Rules

**The Flat at Rest Rule.** Columns, cards, bars and buttons have no shadow, on hover included. Hover changes fill and border.

## Shapes

Everything is a rectangle with barely softened corners (2px). That covers buttons, fields, columns, cards, menus, dialogs and the cards of the drawings. Full-width bars, list rows, notices and the frame of a plan list are square.

Borders are 1px. Three kinds of line are thicker and always mean something: 3px in garnet under the current tab, 2px in garnet on top of a phone's bottom panel and around the guide's target, and the ribbon. A dashed border marks an empty place that can receive something.

Icons are outlines on a 24-unit grid with a 2-unit stroke and rounded ends. They take their colour and size (1.1em) from the text beside them.

The brand mark is two squares joined by an S-shaped rose band, the ribbon in miniature. The same drawing serves the header, the favicon and the exported page.

## Components

### Buttons

Plain and compact; only one kind is filled.

- **Shape:** near-square (2px), 36px high, 12px side padding, 8px between icon and text; 44px high on a phone.
- **Default:** sheet with a Strong Line border. Hover turns the border to ink and the fill to Tint; pressing deepens the fill to Hairline.
- **Primary:** Garnet Fill, weight 600. Hover is Garnet Deep. It commits the action at hand: confirm, add the selected courses, rearrange, download.
- **Quiet:** no border or fill until hover. For actions around the work, such as moving along the board.
- **On cloth:** white text; hover fills with Cloth Line.
- **Icon only:** 32px square in muted ink, 44px on a phone, with an accessible name.
- **Focus / Disabled:** a 2px garnet outline at 2px (white on cloth, inset on full-width rows). Disabled drops to 45% opacity. Colours change over 150ms.

### Segmented control

A few exclusive options in one bordered strip (34px high, 40px on a phone). The chosen option is filled with Destination, weight 600; the rest fill with Tint on hover.

### Inputs / Fields

- **Style:** sheet with a Strong Line border, 2px corners, 12px side padding. Text fields are 40px high, selects 36px; both are 44px on a phone.
- **Select:** native, with its own 16px chevron.
- **Hover / Focus:** the border turns to ink; focus adds the 2px garnet outline.
- **Error:** an ochre sentence near the control.

### Navigation

- **Header:** the cloth band with the mark, the app name, the career in Cloth Muted, and buttons at the right. On a phone the buttons keep only their icons.
- **Plan tabs:** text in the plan bar. The current plan is weight 600 with a 3px garnet underline; the others are muted and get a grey underline on hover.
- **Phone tabs:** two equal halves, 48px high, with the same underline.

### List rows

A name, one or two muted lines, and an icon at the right that turns garnet when the row is pointed at. The whole row is the button. It fills with Tint on hover and with Garnet Tint while covered by a drag or picked by a finger. A course that cannot be taken yet loses its medium weight and says what is missing.

### Column

One cuatrimestre: a sheet with a hairline border and a header that stays in view while the column scrolls. The year is the Title; the term and hours go under it. The one that receives courses has a header and border in Destination. During a drag, the column under the pointer turns Garnet Tint with a garnet border, and every column says whether the course fits there.

### Course card

Its name at weight 500 and two small controls, in a 1px border.

- **Resting:** sheet and hairline.
- **Conflict:** Ochre Tint and ochre border, with one sentence per problem inside the card.
- **Pointed:** Garnet Fill with white text. If it has conflicts, they stay below on Ochre Tint.
- **Related:** Garnet Tint with a garnet border.
- **Unrelated while tracing:** muted text on a plain sheet; a conflict keeps its ochre border.
- **Failed:** struck through, with the word under it.

### The ribbon

The signature of the system. Pointing at a course, by mouse or keyboard, fills it and draws a 5px band to each course it needs or enables, while the rest step back. Bands cross the columns between two courses only through the space their cards leave, and a solid and a dashed band never share a space when there is another one free.

- **Solid:** the cursada is enough. **Dashed:** the final is required.
- **Garnet:** the order is right. **Ochre:** the needed course does not come first.
- **Entrance:** solid bands draw themselves in 280ms; dashed ones fade in. A 90ms delay keeps a passing pointer from setting it off.

The drawings speak the same language with arrows: 1.5 units in grey at rest, 3 units in garnet when traced, dashed for the final. Unrelated cards fall to 30% opacity and unrelated arrows to 20%.

### Menus, dialogs and notices

- **Menu:** at least 14rem wide, a Strong Line border, rows with a muted icon. It opens without animation.
- **Dialog:** up to 28rem wide, 24px padding, actions at the bottom right with cancel first and focused. It fades in over 150ms.
- **Notice:** an Ochre Tint block or full-width bar, in Detail size, that opens with a phrase at weight 600.

### Motion

Movement explains a change of place: a card settling (220ms), the sheet rising (220ms), cards flying from the graph into the correlatives view (450ms). These use one curve, `cubic-bezier(0.16, 1, 0.3, 1)`, with no bounce. A preference, or the reduced motion setting of the system, turns animations off.

## Do's and Don'ts

### Do:

- **Do** name colours by role and define every role in both themes.
- **Do** keep the graph palette and the exported page in step with the stylesheet when a shared colour changes.
- **Do** put the cause of a conflict in words next to the course that has it.
- **Do** use the solid and dashed pair for cursada and final wherever correlatives appear.
- **Do** keep corners at 2px and borders at 1px.
- **Do** give touch controls 44px of height on a phone.
- **Do** build new screens from full-width rows and hairlines, as the home screen does.

### Don't:

- **Don't** use green as the base of the dark theme; it is black and navy.
- **Don't** use garnet for decoration, or ochre for anything that does not need attention.
- **Don't** add shadows to surfaces at rest.
- **Don't** split the plan into steps or move the correlatives to a separate diagram; the board shows both.
- **Don't** use crests, seals or wording that make the tool look like an official UNRN product.
