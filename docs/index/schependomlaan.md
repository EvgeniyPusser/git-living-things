# Index object — housing block, Schependomlaan, Nijmegen (Netherlands)

> **Кратко (для Жени):** пятый объект Индекса и первый настоящий ЖИЛОЙ ДОМ. Остальные четыре — рука,
> стена, дорога и панель. Дом построен подрядчиком Hendriks Bouw en Ontwikkeling в Неймегене, модель
> сделала ROOT bv в Archicad. Весь набор данных выложен Техническим университетом Эйндховена под
> лицензией Creative Commons Attribution 4.0: проектная модель, модели субподрядчиков, понедельный
> план стройки и — самое для нас ценное — **лазерные обмеры стройки по неделям 26–30** и готовое
> сличение «как задумано / как построено». Мы прочитали проектную модель сами: 3192 детали, 13 этажей,
> 23 материала. Чего в открытых источниках нет: год постройки, число квартир, адрес с номером,
> что стало с домом после сдачи.

**Collected from open publications. The authors have not checked this description.**
No logos. Our own ideas about the object are kept in a separate section and marked as ours.
It is removed at the first request of the owner. It becomes a passport only when the owner accepts it.

**Licence of the source data:** Creative Commons Attribution 4.0 (`LICENSE.MD` of the dataset).
It permits use, sharing and derivative work **with attribution**, which this record gives in full.
This is the first object of the Index whose data we may lawfully republish; the other four are
described from publications only.

## 1. Level and links

- **Level:** object (a residential building).
- **Consists of:** walls, floors, roof, windows, doors, stairs, railings and finishes —
  3192 parts in the design model, of 23 materials.
- **Is part of:** the street Schependomlaan, Nijmegen (level: network).
- **Could go into our atlas:** as the real carrier for wall F-01 — a facade panel of ours would hang
  in front of a masonry wall exactly like these [INVENTED: our suggestion, not confirmed by anyone].

## 2. Status

- **Status:** Index.
- **Who is involved:** contractor **Hendriks Bouw en Ontwikkeling** (http://www.hendriksbouwenontwikkeling.nl/);
  model by **ROOT bv** (http://www.root-bv.nl/) in Archicad, by order of the contractor;
  data collected in the master's project of **Stijn van Schaijk** at the Information Systems in the
  Built Environment group, **TU Eindhoven** (https://www.isbe.tue.nl/), with **TNO** (https://www.tno.nl/en/)
  and **RAAMAC**, University of Illinois (http://raamac.cee.illinois.edu/).
- **Dataset:** https://github.com/openBIMstandards/Archive-DataSetSchependomlaan — Creative Commons
  Attribution 4.0. "All data owners have given permission to use the data for scientific and academic
  purposes" (README of the dataset).
- **Possible owners of a passport:** Hendriks Bouw en Ontwikkeling, ROOT bv, TU Eindhoven. Not contacted.

## 3. What is known

**The building, read by us out of the published design model** (`IFC Schependomlaan.ifc`, 49 MB,
IFC 2x3, exported from Archicad; our parser `scripts/model-import.mjs`):

- 3192 parts: 930 walls, 1214 finishes, 279 floor slabs, 259 windows, 205 doors, 174 beams,
  90 railings, 23 columns, 9 stairs, 9 members.
- 13 storey levels, named from `-1 fundering` (foundation) to `04 dak` (roof).
- 2683 m² of floor slabs by the model's own computed areas; 2131 m² of wall face, of which 987 m²
  is marked external by the model.
- 1408 parts are marked as facing the weather, 570 as internal; the rest say nothing.
- The commonest wall is 100 mm thick (476 of 930) — a Dutch inner leaf of sand-lime brick.
- 23 named materials. The commonest: light partition, sand-lime masonry, hardwood, EPS insulation,
  precast reinforced concrete floor.
- Not read by us: 100 parts (pipework, distribution, proxies), 48 finishes carrying no geometry,
  4 roof upstands drawn flat. That is 4.5 % of the products, each counted by name.

**How it was built and recorded:**

- The project was first drawn in 2D and then translated into a BIM model, used as the reference during
  engineering with the subcontractors (dataset README).
- A quality check was run on the design model with Solibri Model Checker; the findings are published
  as BCF issues.
- Planning was linked to the model in Synchro, and as-planned models were exported for
  **weeks 26, 27, 28, 29, 30 and 37** — 26 June, 3, 10, 17, 24 July and 11 September.
- **The site was filmed by drone over the weeks of construction, and point clouds of weeks 26–30
  were built from those films by RAAMAC** (structure from motion).
- **The point clouds were compared against the as-planned models by a RAAMAC algorithm**, and the
  comparison is published as `comparison_all weeks.xlsx`.
- Event logs of the construction process, as planned and as built, are published for process mining.

**Why this object matters to us.** Every other object of the Index is described from papers. This one
carries, in the open, the two things we have nowhere else: a **complete model of a real house down to
the millimetre**, and **measurements of the same house as it actually went up, week by week**. The
difference between those two is what we have been calling morphogenetic deviation, and here it exists
as data rather than as an assumption.

Not found in open sources [OPEN]: the year of construction; the number of dwellings; the street
number; the floor area as the architect states it; anything about the building after handover;
energy performance as built. The project site www.schependomlaan.nl did not answer (checked 2026-12-10).

The dataset README warns: "Some files contain some errors and therefore have to be treated carefully",
and notes that the Synchro export changed the storey tree and merged the property sets of the
as-planned models. Our figures above come from the **design** model, not from the as-planned ones.

## 4. Genes (new address: organ / kind / number)

| Address | Gene | Value | Level measured | Source | Proof |
|---|---|---|---|---|---|
| body/body/1 | Parts in the building | 3192 | object | design model, read by us | measured from the model |
| body/body/2 | Storey levels | 13 | object | design model | measured from the model |
| body/body/3 | Commonest wall thickness | 100 mm (476 of 930 walls) | part | design model | measured from the model |
| body/body/4 | Floor area of slabs | 2683 m² | object | model's own computed areas | from the model's quantities |
| body/body/5 | External wall face | 987 m² | object | model's own computed areas | from the model's quantities |
| body/body/6 | Named materials | 23 | object | design model | measured from the model |
| senses/body/1 | Permanent sensors in the building | none described | object | dataset README | [OPEN] |
| memory/body/1 | The building as built, measured | point clouds, weeks 26–30 | object | dataset, RAAMAC | survey by structure from motion |
| memory/behaviour/1 | As-planned against as-built, compared | published as a sheet | object | `comparison_all weeks.xlsx` | computed by RAAMAC |
| growth/behaviour/1 | Construction recorded week by week | weeks 26, 27, 28, 29, 30, 37 | object | as-planned models and event logs | planning data |

**Blindness** (what nobody measured, or we could not find): how the building performs in use;
whether anything in it senses its own condition; what became of it after handover.

## 5. Life log

| When | What | Source |
|---|---|---|
| .. | Drawn in 2D, then translated into a BIM model by ROOT bv for Hendriks Bouw en Ontwikkeling | dataset README |
| .. | Design model checked with Solibri; findings published as BCF issues | dataset README |
| 26 June | As-planned model, week 26; site filmed by drone; point cloud built | dataset |
| 3 July | As-planned model, week 27; point cloud | dataset |
| 10 July | As-planned model, week 28; point cloud | dataset |
| 17 July | As-planned model, week 29; point cloud | dataset |
| 24 July | As-planned model, week 30; point cloud | dataset |
| 11 September | As-planned model, week 37 | dataset |
| .. | As-planned and as-built compared, published as a sheet | dataset |
| .. | The whole dataset published under Creative Commons Attribution 4.0 by TU Eindhoven | dataset |

The year is not stated anywhere we could find, so every date above carries the day and month only.

## 6. What we did with it

On 10 December 2026 we read this model with our own parser and grew the building again from a short
genome, to measure how much of a real house a rule set determines and how much is decided on site.
The first attempt at that number did not survive its own check and was withdrawn; the reading of the
building itself stands. See `docs/superpowers/specs/2026-12-09-gene-to-object-design.md`.
