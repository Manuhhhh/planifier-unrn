# Verification backlog

Everything in the project that still needs a check, as of 2026-12-21. Start with the first table; the rest is reference. Numbers in parentheses are career ids (`packages/planner/data/plans/<id>.json`).

## Start here

| Priority | Check                                                                            | Why it matters                                         |
| -------- | -------------------------------------------------------------------------------- | ------------------------------------------------------ |
| 1        | Merge and push `feat/atlantic-careers`, then confirm the Cloudflare Pages deploy | The 17 Atlantic plans are not on `main` yet            |
| 2        | Compare plans against newer UNRN resolutions                                     | A student could plan with an outdated plan             |
| 3        | Review correlatives of the 15 automatically extracted plans                      | A wrong correlative enables or blocks the wrong course |
| 4        | Report the suspicious files on unrn.edu.ar to the university                     | Possible compromise of their site                      |

## Published site

- [ ] The deploy of the last push to `main` finished and the site loads.
- [ ] `/_astro/*` responds with `Cache-Control: public, max-age=31536000, immutable` (`apps/website/public/_headers`).
- [ ] Measure performance on the published URL. Only a local preview was measured.
- [ ] Look over the new typeface and logo (commit `0549fd3`) in both themes and on a phone.
- [ ] Exported images and pages show the new typeface.

## Behaviour

- [ ] "Recientes" shows the last three careers chosen for a new plan, and respects the sede filter and the search.
- [ ] Opening the graph offline shows the reload notice and keeps the rest of the app.
- [ ] Typing a search and pressing Enter at once does not move to the next cuatrimestre.
- [ ] Dragging courses is smooth on a slow machine. Not measured; the code re-renders the board and the list on every pointer move (`apps/website/src/components/Drag.tsx`).

## Plan data

### Possibly outdated

unrn.edu.ar answered HTTP 418 to automated document downloads, so these were not read. Download them in a browser.

- [ ] Contador público (32): `RES 323-22`.
- [ ] Tecnicatura en educación profesional (89): `RSE 754-24`.
- [ ] Abogacía (11): the later CONEAU and Ministry documents.
- [ ] Ciclos de educación (73, 50, 49): the second document of each.
- [ ] Especialización en docencia universitaria (74): the 2019 regulation.
- [ ] Contabilidad (91), Géneros (86), Maestría en políticas públicas (69): the other listed documents.

### Contradictions and interpretations

| Career                                                 | What to confirm                                                                               |
| ------------------------------------------------------ | --------------------------------------------------------------------------------------------- |
| Géneros y teorías jurídicas feministas (86)            | Courses add up to 350 h, the header says 360 h. Years 1 and 2 were inferred from cohort dates |
| Ingeniería agronómica (1)                              | Year 5 weekly hours add up to 57, the document prints 49. The elective list is not loaded     |
| Kinesiología (10)                                      | The text says 33 courses, the table has 34                                                    |
| Ciencias del ambiente (15)                             | The text says 37 subjects, the table has 38 rows including the final work                     |
| Contador público (32)                                  | A footnote says the PPS requires fourth year "cursado"; no correlative was recorded           |
| Abogacía (11)                                          | "Cursado todo 2°/3° año" for the electives was recorded as the cursada of that year's courses |
| Maestría en políticas públicas (69)                    | It runs in trimesters, so no course has a cuatrimestre                                        |
| Docencia universitaria (74)                            | Year and term were derived from "1–4 cuatrimestre"                                            |
| Arte dramático (44)                                    | Courses `M37` and `M38` have a code as their name                                             |
| Producción y tecnología agropecuaria (112)             | No course has hours                                                                           |
| Doctorado en estudios contemporáneos en educación (95) | No course list found; check the CONEAU ruling                                                 |

### Correlatives extracted automatically and never reviewed (15)

The 17 Atlantic plans added on 2026-12-21 were cross-checked against their PDFs (Agronómica by sample) and are not listed. Spot-check names and hours of these too.

**Alto Valle y Valle Medio** (4)

- [ ] Especialización en enseñanza de las ciencias naturales desde enfoques complejos (108)
- [ ] Ingeniería en biotecnología (2)
- [ ] Licenciatura en comercio exterior (34)
- [ ] Licenciatura en criminología y ciencias forenses (22)

**Andina** (5)

- [ ] Ciclo de licenciatura en diseño artístico audiovisual (104)
- [ ] Ciclo de licenciatura en gestión de emergencias extrahospitalarias (103)
- [ ] Ciclo de licenciatura en promoción de la salud y salud comunitaria (114)
- [ ] Especialización en diagnóstico por imágenes (99)
- [ ] Especialización en radioterapia (115)

**Atlántica** (6)

- [ ] Ciclo de licenciatura en gestión de políticas públicas (100)
- [ ] Licenciatura en comunicación social (12)
- [ ] Licenciatura en educación física y deporte - ciclo de complementación - modalidad a distancia (46)
- [ ] Licenciatura en educación física y deporte - modalidad presencial (111)
- [ ] Tecnicatura universitaria en periodismo deportivo (101)
- [ ] Tecnicatura universitaria en producción de contenidos en comunicación (102)

### Loaded without correlatives (40)

The app shows every course as available. Confirm the document states none.

**Alto Valle y Valle Medio** (9)

- [ ] Arquitectura (41)
- [ ] Diseño de interiores y mobiliario (17)
- [ ] Diseño industrial (18)
- [ ] Licenciatura en artes visuales (45)
- [ ] Licenciatura en diseño visual (19)
- [ ] Licenciatura en geología (21)
- [ ] Medicina veterinaria (7)
- [ ] Tecnicatura universitaria en enología y bebidas fermentadas y destiladas (25)
- [ ] Tecnicatura universitaria en salud pública animal (93)

**Andina** (21)

- [ ] Diplomatura superior en dirección de tesistas de posgrado (116)
- [ ] Diplomatura superior en estudios de género (118)
- [ ] Diplomatura superior en gestión de recursos humanos por competencias (117)
- [ ] Diplomatura superior en peritajes antropológicos (119)
- [ ] Especialización en docencia universitaria (74)
- [ ] Especialización en docencia y producción teatral (106)
- [ ] Especialización en estudios de género para la intervención profesional (92)
- [ ] Ingeniería en computación (78)
- [ ] Licenciatura en administración (51)
- [ ] Licenciatura en agroecología (24)
- [ ] Licenciatura en arte dramático (44)
- [ ] Licenciatura en ciencias antropológicas con orientación sociocultural (23)
- [ ] Licenciatura en diseño artístico audiovisual (43)
- [ ] Licenciatura en economía (38)
- [ ] Licenciatura en hotelería (37)
- [ ] Licenciatura en turismo (36)
- [ ] Medicina (81)
- [ ] Profesorado de educación secundaria y superior en antropología (88)
- [ ] Profesorado de nivel medio y superior en física (66)
- [ ] Profesorado de nivel medio y superior en química (60)
- [ ] Tecnicatura en viveros (30)

**Atlántica** (10)

- [ ] Ciclo de licenciatura en trabajo social (47)
- [ ] Doctorado en ciencias naturales y exactas (96)
- [ ] Doctorado en políticas públicas, gobierno e innovación (97)
- [ ] Especialización en ciencia de datos aplicada (87)
- [ ] Especialización en contabilidad y auditoría (91)
- [ ] Especialización en frutos secos (72)
- [ ] Especialización en géneros y teorías jurídicas feministas (86)
- [ ] Especialización en producción animal (80)
- [ ] Maestría en políticas públicas y gobierno (69)
- [ ] Tecnicatura universitaria en producción y tecnología agropecuaria (112)

### No study plan loaded (30)

**Alto Valle y Valle Medio** (12)

- [ ] Doctorado de la UNRN mención ciencias de la tierra (71)
- [ ] Doctorado de la UNRN mención en arquitectura (90)
- [ ] Especialización en agronegocios (77)
- [ ] Especialización en odontopediatría (85)
- [ ] Ingeniería en alimentos (3)
- [ ] Licenciatura en administración de empresas (62)
- [ ] Licenciatura en paleontología (20)
- [ ] Odontología (8)
- [ ] Posdoctorado en ciencias exactas y naturales (107)
- [ ] Profesorado de nivel medio y superior en biología (59)
- [ ] Tecnicatura superior en mantenimiento industrial (27)
- [ ] Tecnicatura universitaria en hidrocarburos (29)

**Andina** (16)

- [ ] Doctorado UNRN con mención en ciencias sociales y humanidades (76)
- [ ] Doctorado interinstitucional en ciencias económicas (94)
- [ ] Especialización en divulgación de la ciencia, la tecnología y la innovación (63)
- [ ] Especialización en management tecnológico (68)
- [ ] Especialización en peritajes antropológicos (83)
- [ ] Especialización en tratamiento de efluentes y residuos orgánicos (67)
- [ ] Ingeniería ambiental (4)
- [ ] Ingeniería electrónica (109)
- [ ] Ingeniería en telecomunicaciones (6)
- [ ] Licenciatura en letras (42)
- [ ] Maestría en agroecología (79)
- [ ] Maestría en ciencia, tecnología e innovación (70)
- [ ] Posdoctorado en ciencias sociales y humanidades (105)
- [ ] Profesorado de nivel medio y superior en teatro (61)
- [ ] Profesorado en lengua y literatura (58)
- [ ] Tecnicatura en producción vegetal orgánica (31)

**Atlántica** (1)

- [ ] Doctorado en estudios contemporáneos en educación (95)

**Rectorado** (1)

- [ ] Doctorado en educación superior universitaria (82)

### Missing fields

Count of courses without the value. Missing data is left empty on purpose: a course without a cuatrimestre is offered in both.

| Career                                                                                | Courses | No year | No term | No hours |
| ------------------------------------------------------------------------------------- | ------- | ------- | ------- | -------- |
| Abogacía (11)                                                                         | 42      | 2       | 2       | 2        |
| Ciclo de licenciatura en trabajo social (47)                                          | 22      |         |         | 1        |
| Contador público (32)                                                                 | 38      | 2       | 2       | 2        |
| Diplomatura superior en dirección de tesistas de posgrado (116)                       | 5       |         | 5       |          |
| Diplomatura superior en estudios de género (118)                                      | 7       |         | 7       |          |
| Diplomatura superior en gestión de recursos humanos por competencias (117)            | 4       |         | 4       |          |
| Diplomatura superior en peritajes antropológicos (119)                                | 4       |         | 4       |          |
| Diseño de interiores y mobiliario (17)                                                | 24      |         | 2       |          |
| Diseño industrial (18)                                                                | 28      | 1       | 1       |          |
| Doctorado en ciencias naturales y exactas (96)                                        | 25      | 21      | 21      |          |
| Doctorado en políticas públicas, gobierno e innovación (97)                           | 15      | 9       | 9       |          |
| Especialización en diagnóstico por imágenes (99)                                      | 16      |         | 16      |          |
| Especialización en docencia y producción teatral (106)                                | 13      | 13      | 13      |          |
| Especialización en enseñanza de las ciencias naturales desde enfoques complejos (108) | 9       | 1       | 1       |          |
| Especialización en frutos secos (72)                                                  | 14      | 14      | 14      | 2        |
| Especialización en producción animal (80)                                             | 11      | 11      | 11      |          |
| Especialización en radioterapia (115)                                                 | 23      |         | 21      |          |
| Ingeniería en biotecnología (2)                                                       | 40      | 4       | 4       |          |
| Licenciatura en agroecología (24)                                                     | 43      | 1       | 1       |          |
| Licenciatura en artes visuales (45)                                                   | 32      | 1       | 1       |          |
| Licenciatura en ciencias antropológicas con orientación sociocultural (23)            | 36      | 36      |         |          |
| Licenciatura en ciencias del ambiente (15)                                            | 38      | 1       | 1       | 1        |
| Licenciatura en diseño visual (19)                                                    | 33      | 1       | 1       |          |
| Licenciatura en geología (21)                                                         | 49      |         |         | 1        |
| Licenciatura en kinesiología y fisiatría (10)                                         | 34      | 1       | 1       | 1        |
| Licenciatura en nutrición (65)                                                        | 39      | 1       | 1       | 1        |
| Maestría en políticas públicas y gobierno (69)                                        | 21      |         | 21      |          |
| Medicina (81)                                                                         | 28      |         | 5       | 2        |
| Medicina veterinaria (7)                                                              | 48      |         | 1       |          |
| Profesorado de nivel medio y superior en física (66)                                  | 34      | 34      |         |          |
| Tecnicatura universitaria en producción y tecnología agropecuaria (112)               | 17      |         |         | 17       |

## Modelling assumptions

- [ ] A course with no stated cuatrimestre can be taken in either one.
- [ ] An annual course starts in the first cuatrimestre.
- [ ] Electives are marked "(optativa)" in the name but count like any other course. Check totals for the doctorates and the master's degree.

## Repository and process

- [ ] The native review did not run: the risk assessment fails while there are untracked files.
- [ ] Decide what to do with `plan-1.html`, `plan-1 (1).html`, `Lic_Sistemas_new.png` and `.codegraph/` (delete or ignore).
- [ ] After adding plan files, delete `node_modules/.vitest-cache` if career tests fail with `file is not a function`.

## External

- [ ] Tell UNRN that the document list of Ingeniería agronómica includes `.php`, `.phar` and `.user.ini` files. Do not open or download them.

## Commands

```bash
vp check
vp test
cd apps/website && vp run build
```
