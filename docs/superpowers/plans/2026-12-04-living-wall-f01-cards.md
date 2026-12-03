# Living wall F-01 — three function cards — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Three research-backed function cards for the living wall F-01: self-healing, changing its properties as needed, repainting itself.

**Architecture:** Each card is a markdown file with six fixed sections. Every number carries a source link or the mark `[INVENTED]` with a one-line basis for the estimate. A small Node checker enforces the structure and the marking rule and runs inside `npm test`.

**Tech Stack:** Markdown; Node 24 (`node --test`, already used by the repo); web research.

**Spec:** `docs/superpowers/specs/2026-12-04-living-wall-f01-design.md`

## Global Constraints

- Object: H-01 facade panel **F-01** — replaceable non-loadbearing panel with drained cavity (from H-01 passport).
- Cards in English (international audience); Jenia reads them, so each card opens with a 3-line Russian summary.
- Six sections, exactly these headings, in this order:
  `## 1. Living analogue`, `## 2. Human work replaced`, `## 3. Property of the new object`,
  `## 4. What exists today`, `## 5. What we invent`, `## 6. Challenge to inventors`.
- No science fiction of the last century: every number has a source URL or `[INVENTED]`.
- Section 1 states where the biological analogy stops working.
- Section 3 names gene → birth cell → persona trait (portal path passport → genome → birth cell → persona).
- Section 6 gives target numbers (cost per m² per year, time, durability...).
- Not in scope: Cloud DNA, data stream, appearance, passport/genome/cell of F-01 (later steps of the spec).
- Jenia commits himself: executors do NOT run `git commit`; they give commit message text at the end.

## Review Focus

- A number with neither source nor `[INVENTED]` (e.g. "lasts 30 years") — checker must fail.
- A source that does not actually say the number — reviewer opens each link for section 2 and 4 numbers.
- Invented technology described in section 4 (exists today) instead of section 5 — reviewer check.
- Prices in mixed currencies/years — state currency and year next to each price.
- Card copied from generic web text with no F-01 specifics (panel, drained cavity, replaceable) — section 3 and 6 must mention F-01.

---

### Task 1: Card checker

**Files:**
- Create: `scripts/check-cards.mjs`
- Create: `tests/check-cards.test.js`
- (`npm test` already runs `tests/*.test.js` — no package.json change)

**Interfaces:**
- Produces: `checkCard(markdown: string) -> string[]` (list of problems, empty = ok), exported from `scripts/check-cards.mjs`; CLI `node scripts/check-cards.mjs <dir>` exits 1 if any card has problems.

- [ ] **Step 1: Write failing tests** in `tests/check-cards.test.js`:
  - missing heading `## 4. What exists today` → problems include `missing section 4`;
  - headings out of order → `sections out of order`;
  - line in sections 1, 2, 4 or 6 containing a digit with no `http` and no `[INVENTED]` on the same line → `unsourced number: <line>`;
  - a valid sample card (six headings, each numeric line sourced or invented) → `[]`.
- [ ] **Step 2:** `node --test tests/check-cards.test.js` → FAIL (module not found).
- [ ] **Step 3:** Implement `checkCard` and the CLI. Section headings and numbered list markers (`1.`) do not count as numbers.
- [ ] **Step 4:** `node --test tests/check-cards.test.js` → PASS; `npm test` → all pass.
- [ ] **Step 5:** Give commit message text.

### Task 2: Card "Self-healing wall"

**Files:**
- Create: `docs/atlas/wall-f01/self-healing.md`

**Interfaces:**
- Consumes: `node scripts/check-cards.mjs docs/atlas/wall-f01`

- [ ] **Step 1: Research** (web, 'standard' then 'extended' search if thin): skin wound healing rates; bone remodelling; self-healing concrete (bacterial, crystalline admixtures, microcapsules, vascular networks) — crack widths healed, time, cost premium; self-healing polymers/coatings; facade crack repair labour cost and frequency; market size of facade maintenance; labs and startups.
- [ ] **Step 2:** Write the card with the six sections, Russian 3-line summary on top. Section 5 — invent how F-01 heals itself from the substrate (material delivery through the cavity, worn material returned), marked `[INVENTED]` with estimated numbers.
- [ ] **Step 3:** `node scripts/check-cards.mjs docs/atlas/wall-f01` → exit 0.
- [ ] **Step 4:** Give commit message text.

### Task 3: Card "Wall that changes its properties as needed"

**Files:**
- Create: `docs/atlas/wall-f01/adaptive-properties.md`

- [ ] **Step 1: Research:** skin thermoregulation (blood flow change cold vs warm, vasoconstriction numbers), fur/feather insulation change, animal seasonal adaptation; adaptive facades, switchable insulation, phase-change materials, dynamic glazing, variable vapour membranes, thermochromic surfaces — U-values ranges, switching times, costs; human work replaced (seasonal shutters, window insulating, HVAC tuning) and energy cost of heating/cooling through walls; startups and labs.
- [ ] **Step 2:** Write the card; section 5 invents a F-01 that changes insulation, vapour flow, light and heat storage to winter/summer, marked.
- [ ] **Step 3:** checker → exit 0.
- [ ] **Step 4:** Give commit message text.

### Task 4: Card "Wall that repaints itself"

**Files:**
- Create: `docs/atlas/wall-f01/self-repainting.md`

- [ ] **Step 1: Research:** skin renewal cycle, pigment change (chameleon, cephalopod chromatophores — speed, mechanism); facade repaint intervals, cost per m², labour, paint market size; self-cleaning (photocatalytic TiO₂), electrochromic/thermochromic coatings, e-paper/e-ink facades, robotic facade painting startups; paint waste.
- [ ] **Step 2:** Write the card; section 5 invents F-01 renewing its coating from the substrate and returning the old layer (closed zero-waste cycle), marked.
- [ ] **Step 3:** checker → exit 0.
- [ ] **Step 4:** Give commit message text.

### Task 5: Hand-over to Jenia

**Files:**
- Modify: `CLAUDE.md` (section "Дом будущего в симуляции": cards done, where they are, next step = passport of F-01 and the open question "own passport or part of H-01")

- [ ] **Step 1:** `npm test` → all pass; checker on `docs/atlas/wall-f01` → exit 0.
- [ ] **Step 2:** Update CLAUDE.md; give one combined commit message text.
