# Drone bees in a radioactive forest — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A second world for the generations experiment: drone bees find and mark radioactive fragments in a forest, excavators collect them, radiation ages the drones; four arms (base, parent, none, base from houses) on identical forests.

**Architecture:** The experiment engine becomes world-agnostic: a world adapter supplies conditions, sites, traits, mutation, a life and a score. `bees/life/worlds.js` holds the house adapter (today's code) and the forest adapter (`forest.js`, `forest-life.js`). `inherit.js` and `experiment.js` take the adapter. A script writes `bees/life/forest-results.json`; `bees/life/forest.html` shows it.

**Tech Stack:** JavaScript ES modules, Node 24 test runner, inline SVG.

**Spec:** `docs/superpowers/specs/2026-12-10-drone-bee-forest-design.md`

## Global Constraints

- Reuse, don't copy: `random.js`, `assemble.js`, `body.js`, `traits.js` body generations (`bodyGenome`), `inherit.js`, `experiment.js`.
- The house experiment must give the same numbers for the same seed after the refactor (regression test).
- Real numbers carry a read source: dose at which ordinary electronics fail, background and hot-spot dose rates in the Chernobyl or Fukushima zone, mass of a small gamma detector, remote excavators in clean-up. Not found → `[INVENTED]`/`[OPEN]` in a comment and on the page.
- Deterministic, paired worlds, English for visitors, no Cyrillic, no weapons or military scenarios.
- Jenia commits.

## Review Focus

- A forest site with no fragments → excavators idle, metrics finite (no division by zero).
- More marks than excavator trips → unvisited marks carry over to the next day, then expire with the life generation.
- A drone that reaches the dose limit mid-flight → dies with cause `radiation`; its marks of that flight still count.
- The `fromHouses` arm when the house base accepted nothing → starts as an empty base (same as `base`).
- The house page and results are untouched by the forest work.

---

### Task 1: Real numbers and the forest world

**Files:** Create `bees/life/forest.js`, `tests/bees-forest.test.js`

**Interfaces:**
- Produces: `FOREST_SENSORS` = `{ gamma: { mass_g, power_mW, range_m }, camera: { mass_g: 0, power_mW: 0, range_m } }`; `forestConditionsAt(schedule, lifeGen) -> { density, wind, roughness, season, background_uSv_h }` (same four schedule kinds as `conditionsAt`; season cycles every 4 life generations); `makeSite(rng, conditions, days) -> { cells: { w, h, size_m }, fragments: [{ x, y, activity, dose_uSv_h_at_1m }], background_uSv_h }`; `DOSE_LIMIT_Gy` (electronics failure, sourced).
- Research step first: read and cite (1) total dose at which commercial (non-hardened) electronics fail, (2) background and hot-spot dose rates in a contaminated forest (Chernobyl Red Forest or Fukushima), (3) mass and power of a small gamma detector usable on a nano-drone, (4) a real remote excavator/robot used in nuclear clean-up.

- [ ] **Step 1: Test** — same seed → same site; every fragment inside the site; denser forest → camera range shorter (a helper `seeRange(sensor, conditions)`), gamma range unchanged by density; `forestConditionsAt` stable constant, shocks jump, deterministic; `DOSE_LIMIT_Gy > 0`.
- [ ] **Step 2: Run** `node --test tests/bees-forest.test.js` — FAIL. **Step 3: Implement.** **Step 4: Run** — PASS. **Step 5: Commit message** "Drone bees: the radioactive forest".

### Task 2: Forest traits, a forest life, and the excavators

**Files:** Create `bees/life/forest-life.js`, `tests/bees-forest-life.test.js`

**Interfaces:**
- Consumes: Task 1; `bodyGenome`, `assemble`, `newStock`, `capabilities`.
- Produces: `forestDefaultTraits() -> { sensors: ['gamma','camera'], altitude_m: 3, order: 'rows'|'spiral'|'random', secondsPerCell, threshold, avoidHot: number (0..1), returnReserve, healingReserve_g, batteryScale }`; `forestMutate(traits, rng, rate)`; `forestUniversality(traits)` (sensor breadth × how far from the extremes altitude and threshold sit); `forestLive(traits, bodyGen, site, rng, { days }) -> { marks: [{ fragment: index|null, x, y, error_m, estimate }], found, falseMarks, missed, dose_Gy, energy_J, flights, days, death: 'radiation'|'battery'|'propeller'|'crash'|'old age'|null }`; `excavate(site, marks, { tripsPerDay, days }) -> { removedActivity, removedShare, wastedTrips, searchMinutes }` (marks queued by estimate; a true mark removes its fragment once; a false one wastes a trip; error_m adds search time and reduces trips).
- Life rules: dose = (background + Σ fragments within range at the drone's altitude, inverse-square) × time; at `DOSE_LIMIT_Gy` the drone dies `radiation`; lower altitude → smaller error, higher dose; `avoidHot` skips cells whose reading exceeds a level (less dose, fewer finds); density shortens camera range and raises crash hazard; the rest of the body (battery, propeller, crashes, healing) as in `live.js`.

- [ ] **Step 1: Tests** — deterministic; lower altitude → smaller mean `error_m` and larger `dose_Gy` over many seeds; `avoidHot` 1 vs 0 → less dose and fewer finds; a site with no fragments → `found 0`, finite metrics; `excavate` with more marks than trips leaves the rest, never removes a fragment twice, wastes a trip per false mark; a dose-limit death keeps its marks.
- [ ] **Step 2: Run** — FAIL. **Step 3: Implement.** **Step 4: Run** — PASS. **Step 5: Commit message** "Drone bees: a life in the forest, and the excavators".

### Task 3: One engine, two worlds, four arms

**Files:** Create `bees/life/worlds.js`; Modify `bees/life/inherit.js`, `bees/life/experiment.js`, `scripts/drone-generations.mjs`; Test `tests/bees-worlds.test.js`

**Interfaces:**
- Produces: `WORLDS.house` and `WORLDS.forest`, each `{ name, conditionsAt, makeSite, defaultTraits, mutate, universality, live, score, summarize(lives, site) -> metrics }`; forest `live` runs the drones of a site then `excavate` once per site per generation, so all drones of a site share the excavators. `createInheritance(kind, rng, { mutationRate, world, seed: [traits...] })` — `seed` pre-accepts translated rules (for `fromHouses`). `runPaired({ world: 'house'|'forest', arms, ... })`; house default arms `['base','parent','none']`, forest default `['base','parent','none','fromHouses']`. `translateHouseRule(houseTraits) -> forestTraits` keeps `returnReserve`, `healingReserve_g`, `batteryScale`, keeps camera if present, and defaults the rest.
- Forest score: `removedShare × 10 − 0.3 × falseMarks − (death in ['crash','propeller','radiation'] ? 3 : 0)` [INVENTED, fixed before runs].

- [ ] **Step 1: Tests** — the house experiment with seed 1 (small sizes) returns exactly the arrays it returned before the refactor (capture them first); forest arms see identical sites; `fromHouses` with an empty seed equals `base` for the same seed; `translateHouseRule` keeps the shared fields.
- [ ] **Step 2: Run** — FAIL. **Step 3: Refactor and implement.** **Step 4: Run** all bee tests — PASS.
- [ ] **Step 5: Script** `node scripts/drone-generations.mjs forest` writes `bees/life/forest-results.json` (seeds from the house winners of `results.json` for `fromHouses`); run it; read and write down plainly: removed share per arm, gap, dose, deaths by radiation, universality, recovery, effect of `fromHouses`.
- [ ] **Step 6: Commit message** "Drone bees: one engine, two worlds — the forest experiment and its first results".

### Task 4: The forest page

**Files:** Create `bees/life/forest.html` (reusing `page.js` chart code through an exported `lineChart` — move it to `bees/life/charts.js`), `tests/bees-forest-page.test.js`; Modify `bees/life/index.html` (link), `scripts/dev-server.mjs`, `scripts/stamp-version.mjs`, `CLAUDE.md`.

- [ ] **Step 1: Test** — page English, no Cyrillic; ids `chart-removed`, `chart-dose`, `chart-universality`, `recovery`, `pedigree`, `findings`, `run-live`; loads `forest-results.json`; all new js served and stamped; link from `bees/life/`.
- [ ] **Step 2: Run** — FAIL. **Step 3: Build**: what the forest experiment is; removed activity by generation (four arms); dose; universality; recovery; the winner's pedigree; real vs invented; a small live run. **Step 4: Run** `npm test` — all pass.
- [ ] **Step 5: Browser check** after Jenia's push (or a server he starts): light/dark, 360 px, console clean.
- [ ] **Step 6: Commit message** "Drone bees: the radioactive forest page".
