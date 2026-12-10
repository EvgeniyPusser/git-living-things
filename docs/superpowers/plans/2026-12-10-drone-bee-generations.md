# Drone bee life and generations — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A deterministic simulation of drone bees finding faults in houses whose conditions change, over three body generations each spanning several life generations, comparing three kinds of inheritance (base / parent / none) on identical worlds, with a pedigree for every rule, and a page that shows the result.

**Architecture:** Small ES modules in `bees/life/` (world, traits, life, inheritance, experiment), reusing `bees/assemble.js` and `bees/body.js` for bodies. A Node script runs the grid and writes `bees/life/results.json`; the page `bees/life/index.html` shows it and runs one small live experiment.

**Tech Stack:** JavaScript ES modules, Node 24 test runner, inline SVG charts.

**Spec:** `docs/superpowers/specs/2026-12-10-drone-bee-generations-design.md`

## Global Constraints

- Deterministic: same seed → same result (Mulberry32). Paired: the three arms see the same houses, condition schedule and the same random draws for the world; only what is kept and passed on differs.
- The same mutation operator and rate in all three arms.
- Real numbers carry a read source; everything else `[INVENTED]` in a comment and in the page text. Battery fade: NASA (30% at end of life). Propeller: ~40 h to failure (run-to-failure study).
- Visitor-facing text English only; no Cyrillic (code-point-built regex in tests).
- Grid run in Node only (minutes); the browser runs one small experiment (seconds).
- No weapons. Jenia commits.

## Review Focus

- A drone that dies on day 1 of its life (crash) → its life still produces a record and its parts return to the hive; no division by zero in metrics.
- A base with no accepted rule yet → a newborn gets the factory default plus mutation, as in `none`.
- An environment shock in the middle of a life generation → houses change for everyone at once, the same in all arms.
- A body generation change → rules learned on the old body are offered to the new body with their pedigree; the base may reject them on test.
- The page at 360 px and in dark theme → charts readable, no horizontal scroll.

---

### Task 1: The world — houses, faults, changing conditions

**Files:** Create `bees/random.js`, `bees/life/world.js`, `tests/bees-world.test.js`; Modify `bees/assemble.js` (import `random` from `../random.js` instead of its own copy).

**Interfaces:**
- Produces: `random(seed) -> () => number` in `bees/random.js`. `FAULTS` = `['leak', 'crack', 'mould', 'overheat']`. `SENSORS` = `{ moisture, thermal, camera, gas }` each `{ mass_g, power_mW, sees: { fault: probability } }`. `makeHouse(rng, conditions) -> { rooms: [{ area_m2 }], conditions, faults: [{ room, kind, day, harmDay }] }`. `conditionsAt(schedule, lifeGen) -> { humidity, temperature, dust, wind }` with `schedule = { kind: 'stable'|'drift'|'fast'|'shocks', seed }`. `faultRates(conditions) -> { leak, crack, mould, overheat }` per room per day.
- Research step first: read real sources for how common household leaks, mould, cracks and overheating are (insurance or housing-survey statistics); use them as base rates with the URL in a comment; whatever is not found is `[INVENTED]`. Sensor masses and powers: real where a source is read (e.g. a small thermal sensor datasheet), else `[INVENTED]`.

- [ ] **Step 1: Test** — `makeHouse` with the same seed twice is deep-equal; mould rate rises with humidity and overheat with temperature (monotone); `conditionsAt` for `stable` is constant across life generations, `shocks` changes at least once by a large step, `drift` changes by small steps; `assemble.js` still passes `tests/bees-assemble.test.js`.
- [ ] **Step 2: Run** `node --test tests/bees-world.test.js` — FAIL (missing module).
- [ ] **Step 3: Implement**; **Step 4: Run** both test files — PASS. **Step 5: Commit message** "Drone bee life: the world of houses and changing conditions".

### Task 2: Traits and a life

**Files:** Create `bees/life/traits.js`, `bees/life/live.js`, `tests/bees-life.test.js`

**Interfaces:**
- Consumes: Task 1; `assemble`, `newStock` (`bees/assemble.js`); `capabilities` (`bees/body.js`); `genome` (`bees/db-01/genome.js`).
- Produces: `defaultTraits() -> { sensors: string[], batteryScale, order: 'nearest'|'likely'|'random', minutesPerRoom, revisitDays, returnReserve, healingReserve_g, weights: { fault: number } }`. `mutate(traits, rng, rate) -> traits` (new object). `universality(traits) -> 0..1` (sensor breadth × evenness of weights). `bodyGenome(bodyGen) -> genome` (1 = DB-01; 2 = battery ×1.4 capacity, +3 g [INVENTED]; 3 = motors +25% thrust, +1 g each [INVENTED]) with traits' sensors and battery scale added as slots. `live(traits, bodyGen, house, rng, { days }) -> { found, missed, falseAlarms, energy_J, flights, days, death: 'battery'|'propeller'|'crash'|'old age'|null, wear: { battery, propeller } }`.
- Life rules: each day flights until the reserve; per flight the drone visits rooms by `order`; a fault in a room is found with the sensor's probability scaled by minutes and conditions; false alarm rate [INVENTED]; battery wear per cycle so that the NASA end of life is reached at a cycle count given in the file [OPEN: nano-drone LiPo cycle life not found — state it]; propeller wear per flight hour, failure near 40 h; crash rate per hour [INVENTED], higher with wind and dust.

- [ ] **Step 1: Tests** — `live` deterministic for a seed; more sensors → more found and more energy per flight; a drone with `returnReserve` 0 crashes more than one with 0.3 over many seeds; `universality` of one sensor with all weight on one fault < 0.3 and of four sensors with equal weights > 0.8; `mutate` with rate 0 returns equal traits; a crash on day 1 returns `days === 1` and no NaN.
- [ ] **Step 2: Run** — FAIL. **Step 3: Implement.** **Step 4: Run** — PASS. **Step 5: Commit message** "Drone bee life: traits and a life in a house".

### Task 3: Inheritance and the pedigree

**Files:** Create `bees/life/inherit.js`, `tests/bees-inherit.test.js`

**Interfaces:**
- Consumes: Task 2.
- Produces: `createInheritance(kind: 'base'|'parent'|'none', rng) -> { newborn(bodyGen, conditions) -> { traits, variantId }, record(variantId, outcome, conditions), endGeneration() }` and, for `base`, `pedigree(variantId) -> { origin: { kind: 'mutation'|'factory', parent, drone, house, lifeGen, bodyGen }, tests: [{ lifeGen, against, result, accepted, why }], adopters: number, helped: number, harmed: number }`.
- Rules: every newborn = chosen traits + `mutate` (same rate in all kinds). `none` chooses the factory default. `parent` chooses the traits of one parent drawn from the previous generation weighted by its score. `base` keeps variants that passed a paired test (scored better than the factory default in the same houses by at least a margin, and no worse on crashes beyond a margin — margins fixed in the file, as in living-car), and gives a newborn the best variant for its body generation and current conditions, from any drone. Score = found − false alarms × penalty − crashes × penalty [INVENTED weights, fixed before any run].

- [ ] **Step 1: Tests** — `none` never returns a stored variant; an empty base gives the factory default plus mutation; a variant that scored worse is not accepted and its pedigree says why; every accepted variant has an origin with drone, house and generation; same seed → same pedigree.
- [ ] **Step 2: Run** — FAIL. **Step 3: Implement.** **Step 4: Run** — PASS. **Step 5: Commit message** "Drone bee life: three kinds of inheritance, and a pedigree for every rule".

### Task 4: The experiment and the grid run

**Files:** Create `bees/life/experiment.js`, `scripts/drone-generations.mjs`, `bees/life/results.json` (generated), `tests/bees-experiment.test.js`

**Interfaces:**
- Consumes: Tasks 1–3.
- Produces: `runPaired({ schedule, seed, houses, dronesPerHouse, lifeGens, bodyGenAt: [0, n1, n2], days }) -> { arms: { base, parent, none: [{ lifeGen, bodyGen, found, missed, falseAlarms, energyPerFound_J, crashes, lifeDays, universality }] }, gap: { baseVsNone: number[], baseVsParent: number[] }, recovery: { base, parent, none } (life generations to regain the pre-shift found share after each shock), winner: variantId, pedigree }`. Script: grid over `schedule.kind × seeds` writes `bees/life/results.json` with the sizes used and the time it took.
- Default sizes (Claude's call, tuned so the grid takes minutes): 20 houses, 5 drones per house, 30 life generations, body changes at 10 and 20, 60 days per life, 10 seeds per schedule.

- [ ] **Step 1: Tests** — the three arms see identical house sequences and conditions (compare a hash of the world per arm); same seed → identical result; with mutation rate 0 and kind `none`, every life generation scores the same apart from world noise (no hidden memory); `gap` arrays have `lifeGens` entries.
- [ ] **Step 2: Run** — FAIL. **Step 3: Implement**; **Step 4: Run** — PASS.
- [ ] **Step 5: Run the grid** `node scripts/drone-generations.mjs` — writes results; read them and write down plainly what came out (gap per schedule, recovery, universality trend, the winner's pedigree) — whatever it is.
- [ ] **Step 6: Commit message** "Drone bee life: the experiment across generations, and its first results".

### Task 5: The page `bees/life/`

**Files:** Create `bees/life/index.html`, `bees/life/page.js`, `tests/bees-life-page.test.js`; Modify `bees/index.html` (link "Life and generations"), `scripts/dev-server.mjs`, `scripts/stamp-version.mjs`, `CLAUDE.md`.

- [ ] **Step 1: Test** — page English, no Cyrillic; loads `results.json`; has the gap chart, recovery table, universality chart and the pedigree of the winner; one small live run button; all `bees/life/*.js` served and stamped; link from `bees/`.
- [ ] **Step 2: Run** — FAIL. **Step 3: Build the page**: what the experiment is (three kinds of inheritance, changing conditions, three bodies), the results as they are, the pedigree ("why it won"), a small run in the browser. **Step 4: Run** `npm test` — all pass.
- [ ] **Step 5: Browser check** on the live portal after Jenia's push (or locally if he starts the server): light/dark, 360 px, console clean.
- [ ] **Step 6: Commit message** "Drone bees: life and generations — does inheritance without mating adapt faster?".
