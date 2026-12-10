# Drone bee genome and assembly — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** The genome DB-01 of the drone bee, a hive that assembles a body from it (gene / morphogenesis / noise), the body's capabilities, and a slow "Birth of a drone bee" block on `bees/`.

**Architecture:** Plain ES modules in `bees/`: `db-01/genome.js` (data), `assemble.js` (hive assembly, reuses `morphogenesis/ledger.js`), `body.js` (mass, thrust-to-weight, flight time), `birth.js` (the page block). No dependencies.

**Tech Stack:** JavaScript ES modules, inline SVG, Node 24 test runner.

**Spec:** `docs/superpowers/specs/2026-12-10-drone-bee-genome-assembly-design.md`

## Global Constraints

- English only in every new file a visitor can load; no Cyrillic (build Cyrillic checks from code points, never `\u` escapes or letters).
- Every gene: `source` is a URL that was opened and read, or contains `[INVENTED` or `[OPEN`.
- Real Crazyflie 2.1 values (datasheet, read 2026-12-10): takeoff weight 29 g; 92×92×29 mm; flight 7 min; charging 40 min; payload 15 g; 250 mAh LiPo; 7 mm DC coreless motors; STM32F405 + nRF51822; BMI088, BMP388; >1 km LOS. AI-deck 4.4 g. Micro-brain 64 mW (PULP-Dronet).
- A number in the body comes from exactly one of `gene`, `morphogenesis`, `noise` (`createLedger`).
- noise = 0 by default; deterministic generator (Mulberry32, as `grow.js`) for noise > 0.
- Jenia commits; tasks end with commit message text.

## Review Focus

- An empty stock or a stock missing a slot's part → the hive must say which slot it could not fill, not crash or invent a part.
- A used part exactly at the wear limit → rule must be stated and tested (limit is inclusive: wear ≤ limit is accepted).
- Assembly run twice with the same seed → identical body.
- The page block before the 3D/house code loads (bees page has no other script) → works on its own; no console errors.
- Phone width 360 px → the SVG drone and captions fit, no horizontal scroll.

---

### Task 1: Genome DB-01

**Files:** Create `bees/db-01/genome.js`, `tests/bees-genome.test.js`

**Interfaces:**
- Produces: `export const genome` — array of `{ address, organ, key, label, value, unit, source, kind }`; organ ∈ `ORGAN_KEYS` from `morphogenesis/genes.js`; address `'<organKey>/<kind>/<n>'`; `values(genome)` from `morphogenesis/genes.js` works on it.
- Keys later tasks rely on: `slots` (array of `{ slot, part, count, mass_g }` — the body plan: frame, motors, propellers, battery, mainboard, ai_deck, healing_reserve), `assemblyOrder` (array of slot names), `usedPartWearLimit` (0–1), `takeoffMass_g` (29), `batteryCapacity_mAh` (250), `hoverPowerCalibration` (one coefficient, source "calibrated to the Crazyflie datasheet: 7 min with stock battery"), `payloadMax_g` (15), `goalLadder` (4 strings), `healingReserve_g`, `maxHealableCrack_mm`, `brainPower_mW` (64), `assemblyTolerance_mm`.
- Masses of single parts: read Bitcraze spare-part pages; where none is published, `[OPEN]` and the frame mass = 29 g − the sum of known parts, saying so in `source`.

- [ ] **Step 1: Test** `tests/bees-genome.test.js`: every gene has address matching `/^(body|senses|nerves|brain|blood|immunity|memory|growth|movement)\/[a-z]+\/\d+$/`, organ equals the address's first part; unique keys (`values()` does not throw); every `source` matches `/^https?:\/\/|\[INVENTED|\[OPEN/`; all nine organs present; `values(genome).takeoffMass_g === 29`, `batteryCapacity_mAh === 250`, `payloadMax_g === 15`; sum of `slots` masses for new parts (without `healing_reserve`) equals 29 ± 0.5; `assemblyOrder` names every slot once; no Cyrillic in the file.
- [ ] **Step 2: Run** `node --test tests/bees-genome.test.js` — Expected: FAIL (file missing).
- [ ] **Step 3: Write `bees/db-01/genome.js`** with the keys above and the rest of ~30 genes across organs (senses: IMU BMI088, pressure BMP388; nerves: radio range >1 km; brain: GAP8, 64 mW, goal ladder [INVENTED]; immunity: healing reserve, max crack [INVENTED]; memory: life record, what to take from the base [INVENTED]; growth: assembly order, used-part wear limit [INVENTED]; movement: max payload 15 g, flight time 7 min).
- [ ] **Step 4: Run** — Expected: PASS. **Step 5: Commit message** "Drone bees: genome DB-01".

### Task 2: Assembly and the body's capabilities

**Files:** Create `bees/assemble.js`, `bees/body.js`, `tests/bees-assemble.test.js`

**Interfaces:**
- Consumes: `genome` (Task 1), `createLedger` (`morphogenesis/ledger.js`), `values` (`morphogenesis/genes.js`).
- Produces: `assemble(genome, stock, { noise = 0, seed = 1 } = {}) -> { body, steps, ledger, missing }` where `stock` is an array of `{ id, part, mass_g, wear }` (wear 0 new … 1 spent), `steps` is in `assemblyOrder`, each `{ slot, part, chosen: stockItem|null, why: string, source: 'gene'|'morphogenesis'|'noise' }`, `missing` lists slots that could not be filled. `newStock(genome) -> stock` (one new part per slot count, wear 0). `capabilities(body, genome) -> { mass_g, thrustToWeight, flightTime_min, payloadLeft_g }` in `bees/body.js`.
- Rules: used part (wear > 0) preferred when `wear <= usedPartWearLimit` (inclusive), else a new one; the choice is `morphogenesis`; the gene's own values (count, slot) are `gene`; noise adds a placement slip ≤ `assemblyTolerance_mm`.

- [ ] **Step 1: Tests**: `assemble(genome, newStock(genome))` → `missing` empty, `capabilities().mass_g` 29 ± 0.5, `flightTime_min` 7 ± 0.3; a stock with a used motor of wear = limit → chosen, wear = limit + 0.01 → a new one chosen; a stock without a battery → `missing` includes `'battery'` and no exception; same seed twice → deep-equal bodies; `ledger.summary()` has only three sources and `noise === 0` when noise is 0; a heavier used battery changes `flightTime_min` in the expected direction.
- [ ] **Step 2: Run** `node --test tests/bees-assemble.test.js` — Expected: FAIL.
- [ ] **Step 3: Implement** `assemble`, `newStock`, `capabilities`. Flight time: `capacity_mAh × nominal 3.7 V × 60 / 1000 / hoverPower_W` with hover power ∝ mass^1.5 × `hoverPowerCalibration` (one coefficient; state the momentum-theory scaling in a comment).
- [ ] **Step 4: Run** — Expected: PASS. **Step 5: Commit message** "Drone bees: the hive assembles a body from the genome".

### Task 3: "Birth of a drone bee" on the page

**Files:** Create `bees/birth.js`; Modify `bees/index.html`, `scripts/dev-server.mjs` (serve `/bees/birth.js`, `/bees/assemble.js`, `/bees/body.js`, `/bees/db-01/genome.js`, plus the `morphogenesis/ledger.js` and `genes.js` already served), `scripts/stamp-version.mjs` (add the four js files), `tests/bees-page.test.js`.

**Interfaces:**
- Consumes: Task 1 and Task 2 exports. A demo used stock: 3 dead drones' parts with wear values `[INVENTED: demo stock]`.

- [ ] **Step 1: Extend `tests/bees-page.test.js`**: page has `id="birth"`, buttons `Born from new parts` and `Born from what the hive has`, `<script type="module" src="./birth.js">`; dev-server serves the four files; stamp lists them; no Cyrillic in the new js.
- [ ] **Step 2: Run** — Expected: FAIL.
- [ ] **Step 3: Write `bees/birth.js` and the block** — top-view SVG drone (frame cross, four motors, propellers, battery, board, AI-deck); parts appear one by one (≈1.2 s each) in `assemblyOrder`; under the drone the current step: part, which item, why, source; at the end: mass, thrust-to-weight, flight time, three shares. Block placed after the species diagram.
- [ ] **Step 4: Run** `npm test` — Expected: all pass.
- [ ] **Step 5: Browser** — `npm start` only if Jenia starts it or allows; else check on the live portal after his push: light/dark, 360 px, console clean.
- [ ] **Step 6: Update `CLAUDE.md`**; commit message "Drone bees: birth in the hive, gene to object".
