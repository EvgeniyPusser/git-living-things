# Drone bees — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A new open portal section "Drone bees": ten mechanism cards for a living drone species (individual → swarm → migrating hive → DNA base of generations) and one page that presents them.

**Architecture:** Cards are Markdown in `docs/atlas/drone-bee/`, in the six-section format checked by `scripts/check-cards.mjs`. The page is a static `bees/index.html` (like `atlas/h-01/`), served locally by `scripts/dev-server.mjs`, linked from the portal's main menu. No new dependencies.

**Tech Stack:** Markdown, static HTML/CSS with inline SVG, Node 24 test runner (`npm test`).

**Spec:** `docs/superpowers/specs/2026-12-10-drone-bees-design.md`

## Global Constraints

- English only in every card and on the page — no Cyrillic, no Russian "Кратко" line (the spec: cards open from the portal).
- Every number in card sections 1, 2, 4, 5, 6 carries a source URL, `[INVENTED]` or `[OPEN]` (`checkCard`).
- Card sections exactly: `## 1. Living analogue`, `## 2. Human work replaced`, `## 3. Property of the new object`, `## 4. What exists today`, `## 5. What we invent`, `## 6. Challenge to inventors`.
- Every URL cited was opened and read; a source that would not open is not cited (say so in the report to Jenia).
- No weapons, no combat tasks, no target reconnaissance — the hive escapes danger, it does not fight.
- Real products (DJI, Crazyflie, Hextronics…) appear only as sources in section 4; no borrowed names or looks.
- The words "performance gap" never appear (house rule of the portal).
- Jenia commits himself: tasks end with the commit message text, not with `git commit`.

## Review Focus

- A card number with a source that does not say that number → reviewer opens each URL for at least the headline figures.
- The page in dark theme: the SVG species diagram must stay legible (use `currentColor` / CSS variables).
- The page at 360 px: no horizontal scroll (tables wrap or scroll inside their own box).
- A card link from the page pointing to a file that does not exist on GitHub (wrong name) → test checks every linked card file exists.
- An invented mechanism written as if it exists (no `[INVENTED]` on a sentence without numbers) → reviewer reads sections 3 and 5 of each card for that.

---

### Task 1: Card test harness and the two real cards (body and wear, micro-brain)

**Files:**
- Create: `tests/drone-bee-cards.test.js`
- Create: `docs/atlas/drone-bee/body-and-wear.md`, `docs/atlas/drone-bee/micro-brain.md`

**Interfaces:**
- Produces: `CARDS` list in the test (the ten file names below), used again by Task 5's page test.
- Card file names (fixed): `body-and-wear.md`, `micro-brain.md`, `self-healing.md`, `adaptation.md`, `swarm.md`, `feeding.md`, `birth.md`, `death-and-recycling.md`, `migrating-hive.md`, `dna-base.md`.

- [ ] **Step 1: Write the test** `tests/drone-bee-cards.test.js`: for each file of `CARDS` that exists, `checkCard(text)` returns `[]`; no Cyrillic (`/[Ѐ-ӿ]/`); no `/performance gap/i`; no `/\b(weapon|warhead|strike|target acquisition)\b/i`; first line starts with `# `. A second test `all ten cards are written` asserts every file of `CARDS` exists — mark it `{ todo: true }` until Task 4 removes the flag.
- [ ] **Step 2: Run** `node --test tests/drone-bee-cards.test.js` — expected: passes with 0 cards checked, todo reported.
- [ ] **Step 3: Write `body-and-wear.md`** — object: the drone bee's body; organ: body. Sources to read and cite: NASA PCoE battery aging (Kaggle cycle-level set), CMU eVTOL / SIT transporter-drone battery sets (preprints.org 202610.1624), run-to-failure propulsion study (journalssystem.com juri 231554), PADRE, ASRS/NTSB UAS reports (doi 10.3390/drones9100704), ATSB study (ScienceDirect S0925753521001181). Section 1 analogue: wing wear of bees over a forager's life.
- [ ] **Step 4: Write `micro-brain.md`** — organ: nerves/brain. Sources: PULP-Dronet (arXiv 1805.01831), 86 mW system (arXiv 2103.10873), NanoCockpit (arXiv 2601.07476). Section 3: the goal ladder — hold in the air → do the work → spare itself → give its experience to the base. Section 5: the goal ladder and "knowing what it wants" are `[INVENTED]`.
- [ ] **Step 5: Run** `node --test tests/drone-bee-cards.test.js` and `node scripts/check-cards.mjs docs/atlas/drone-bee` — expected: both cards `ok`, test passes.
- [ ] **Step 6: Commit message** — "Drone bees: card checks and the first two cards (body and wear, micro-brain)".

### Task 2: Living-body cards (self-healing, adaptation)

**Files:** Create `docs/atlas/drone-bee/self-healing.md`, `docs/atlas/drone-bee/adaptation.md`

- [ ] **Step 1: Write `self-healing.md`** — analogue: insect cuticle wound healing (read a primary or review source). Section 4: real self-healing polymers (VUB soft hand from our Index, `docs/index/vub-soft-hand.md` sources), self-healing propeller or rotor material if a source exists, else `[OPEN]`. Section 5: healing substance carried in the body and refilled at the hive — `[INVENTED]`. Section 6: a measurable target (e.g. crack length sealed and thrust restored within a time) `[INVENTED: target]`.
- [ ] **Step 2: Write `adaptation.md`** — analogue: bees and bumblebees flying with worn wings (find the study on wing wear and flight/foraging). Section 4: real multirotor flight after loss of a rotor or propeller damage (cite a fault-tolerant control paper). Section 5: the drone changes its flight to its own wear — `[INVENTED]`.
- [ ] **Step 3: Run** checks as in Task 1 Step 5 — expected: four cards `ok`.
- [ ] **Step 4: Commit message** — "Drone bees: self-healing and adaptation cards".

### Task 3: Swarm and hive cards (swarm, feeding, birth)

**Files:** Create `docs/atlas/drone-bee/swarm.md`, `feeding.md`, `birth.md`

- [ ] **Step 1: Write `swarm.md`** — analogue: division of labour and alarm signals in honeybee colonies. Section 4: real swarm robotics (cite a reviewed source). Section 5: replacing a tired drone, warning of danger — `[INVENTED]` where no source.
- [ ] **Step 2: Write `feeding.md`** — analogue: bees feeding at the hive. Section 4: DJI Dock 4 swap < 25 s, land-to-takeoff < 45 s (heliguy spec page); Hextronics Atlas 8 batteries. Section 5: refilling the healing substance — `[INVENTED]`.
- [ ] **Step 3: Write `birth.md`** — analogue: brood rearing in the comb. Section 4: automated drone assembly today (find a real source with a time or a rate; if none, `[OPEN]`). Section 5: the hive builds a new drone in hours; the newborn's genome is assembled from the DNA base for its body — `[INVENTED]`.
- [ ] **Step 4: Run** checks — expected: seven cards `ok`.
- [ ] **Step 5: Commit message** — "Drone bees: swarm, feeding and birth cards".

### Task 4: End of life, migration, generations (death and recycling, migrating hive, DNA base)

**Files:** Create `docs/atlas/drone-bee/death-and-recycling.md`, `migrating-hive.md`, `dna-base.md`; Modify `tests/drone-bee-cards.test.js` (remove `todo`).

- [ ] **Step 1: Write `death-and-recycling.md`** — analogue: undertaker bees removing the dead. Section 4: real LiPo recycling recovery rates (cite). Section 5: the material of a dead drone goes into new ones, closed cycle — `[INVENTED]`.
- [ ] **Step 2: Write `migrating-hive.md`** — analogue: absconding of honeybee colonies; army-ant bivouac. Section 4: DJI Dock 3 on vehicles (two docks per vehicle, no take-off above 5° tilt — enterprise.dji.com/dock-3, TechRadar). Section 3/5: the hive senses danger (fire, flood, storm, shelling), decides to leave, moves in modules, young and stores first — `[INVENTED]`. One sentence that the hive escapes and never fights.
- [ ] **Step 3: Write `dna-base.md`** — analogue: horizontal gene transfer in bacteria. Section 4: our own `living-car` Phase 1 result as "what exists": damage −0.008 (≈ −8 %), energy −22.9 J (≈ −10 %), peak force +254 N, 6 accepted / 0 rejected, all founders identical, generations C/D not done — cite the GitHub path of `results/population/RESULTS.md` if that repo is public, else `[OPEN: unpublished]`. Section 5: each drone its own genome; the base lets any genome take from any other, without mating — `[INVENTED]`. Section 6: the test across generations — living drones with the base against plain drones, does the gap grow — `[OPEN]`.
- [ ] **Step 4: Remove `todo`** from `all ten cards are written`; run `npm test` — expected: all pass.
- [ ] **Step 5: Commit message** — "Drone bees: death and recycling, migrating hive, DNA base — ten cards".

### Task 5: The page `bees/` and its place on the portal

**Files:**
- Create: `bees/index.html`, `tests/bees-page.test.js`
- Modify: `scripts/dev-server.mjs` (static entries `/bees/`, `/bees/index.html`; add `bees` to the inline-allowed regex next to `morphogenesis`), `app.js` `frame()` (menu link `./bees/` after Patterns), `locale.js` (key `droneBees: 'Drone bees'`).

**Interfaces:**
- Consumes: `CARDS` file names from Task 1.

- [ ] **Step 1: Write `tests/bees-page.test.js`** — page has `lang="en"`, no Cyrillic, no `performance gap`; links to all ten `docs/atlas/drone-bee/<name>.md` on GitHub (`https://github.com/EvgeniyPusser/git-living-things/blob/main/docs/atlas/drone-bee/`) and each linked file exists; contains an inline `<svg` with `role="img"`; has a table whose header includes `Real today` and `Invented`; dev-server serves `/bees/`; `app.js` contains `./bees/`; `locale.js` contains `droneBees:`.
- [ ] **Step 2: Run** `node --test tests/bees-page.test.js` — expected: FAIL (page missing).
- [ ] **Step 3: Write `bees/index.html`** — same skeleton and CSS variables as `morphogenesis/index.html` (light and dark via `data-theme`), back link to the portal. Content in order: title "Drone bees"; the one-line idea "A living species of machine: born in a hive, lives in a swarm, heals itself, and passes on what it learned — without mating."; species diagram (inline SVG: individual → swarm → migrating hive → DNA base of generations, arrows, labels; `currentColor`); table Layer / Real today / Invented (rows: body and wear, micro-brain, healing, feeding, birth, swarm, migrating hive, generations — values from the spec's table); ten cards grouped Individual / Swarm / Hive / Generations, each a link with one line; "Next": the genome of the drone bee, then the life-and-generations calculation; footer "Concept: Living Things. Everything marked [INVENTED] does not exist yet."
- [ ] **Step 4: Wire it** — dev-server entries, inline regex, menu link, locale key.
- [ ] **Step 5: Run** `npm test` — expected: all pass.
- [ ] **Step 6: Open in Chrome** (`npm start`, `http://localhost:4173/bees/`): light and dark theme, 1366 px and a 360 px iframe (`scrollWidth <= innerWidth`), console has no errors; menu link from `#/` opens the page.
- [ ] **Step 7: Update `CLAUDE.md`** — new section "Дроны-пчёлы (2026-12-10)": what was decided (words of Jenia), the ten cards, sources not opened, next steps (genome, generations calculation).
- [ ] **Step 8: Commit message** — "Add the Drone bees section: a living species of machine, ten cards".
