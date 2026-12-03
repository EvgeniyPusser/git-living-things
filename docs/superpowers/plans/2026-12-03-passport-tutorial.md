# Passport Tutorial Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn the passport editor into a step-by-step tutorial through the cells of a living thing, with an overview first and a genome map that lights up, and give every domain the full set of living cells (house passport as the model).

**Architecture:** The living cells of the house project become general passport fields (`livingFields` in taxonomy.js, merged into `passportFields`), so the browser, Supabase and the local server save them with no database change. Old house answers in `details.buildings.<key>` are read as a fallback and move to the top level on the next save. A new module `tutorial.js` holds the steps (question, examples, fields). The editor stays one form; steps are fieldsets shown one at a time; "show all as one form" shows them all.

**Tech Stack:** plain ES modules, no build; `node --test` (`npm test`); Supabase jsonb (no migration).

**Spec:** `docs/superpowers/specs/2026-12-03-passport-tutorial-design.md`

## Global Constraints

- RU and EN for every new string; light and dark theme; works at 360 px width.
- No numbers or ranges forced on the author: every new field is free text (`textarea`).
- Publication requirements unchanged.
- No new dependencies, no SQL migration.
- Existing answers (H-01 house project) must not be lost or duplicated.

## Review Focus

- A buildings passport saved before this change: its living answers show in the editor and on the passport page, and after one save they live only at the top level (not also in details.buildings).
- The Living House helper "Insert / Append" still fills the right field after the field names change.
- A draft saved from step 3 keeps answers typed in steps 1–2 and later steps.
- Publishing with a missing required field tells which step to open.
- Search on the catalog still finds text written in the new living fields.

---

### Task 1: Living cells for every passport

**Files:**
- Modify: `taxonomy.js`, `germ.js`, `app.js` (passport view, `houseProjectEditor`, house-variant insert selector), `scripts/dev-server.mjs` and `supabase-backend.js` only if their search text lists fields explicitly
- Test: `tests/living-fields.test.js`, update `tests/germ.test.js`

**Interfaces:**
- Produces: `livingFields: { [key]: { label: [ru,en], help: [ru,en] } }` exported from taxonomy.js, keys:
  `minimumSensors, nervousSystem, homeostasisMap, homeostasisControl, constitution, ownerInterface, ownerConstitution, environmentInterface, damageScenarios, selfRecovery, morphogenesis, lifecyclePlan, verificationPack` (moved from houseProjectGroups) and new `situations, materialsChange, maintenance, wishes`. `passportFields` includes them (label only). `houseProjectGroups` keeps only the "Project and construction" group.
- Produces: `livingValue(passport, key) -> string` in app.js: `passport[key] || passport.details?.buildings?.[key] || ''`.

- [ ] **Step 1: Tests** — `livingFields` has the 17 keys, each with RU/EN label and help; every key is in `passportFields`; none is in `houseProjectFields`; `domains.buildings.fields` has none of them; germ: every section's `passportFields` ⊂ `passportFields`, `houseFields` ⊂ `houseProjectFields`, and the 4 new keys sit in emergence (materialsChange), emergency (situations), regeneration (maintenance), growth (wishes).
- [ ] **Step 2: Run** `npm test` — Expected: new tests FAIL.
- [ ] **Step 3: Implement** taxonomy + germ (moved keys go from houseFields to passportFields lists); in app.js the passport view shows living fields through `livingValue`, grouped under one panel "Living thing"; editor fills living textareas from `livingValue`; house variant insert uses `[name="<key>"]`.
- [ ] **Step 4: Run** `npm test` — PASS.

### Task 2: Steps of the tutorial

**Files:**
- Create: `tutorial.js`
- Test: `tests/tutorial.test.js`

**Interfaces:**
- Produces: `steps: Array<{ key: string, label: [ru,en], question: [ru,en], examples: Array<[ru,en]>, fields: string[] }>` in order
  `about, body, life, situations, healing, growth, rules, evidence, save` (spec table). Special field names: `title, type, level, stage, domains, domainFields, claims, relations, origins, files, visibility`.

- [ ] **Step 1: Tests** — 9 steps in that order; every step has RU/EN label and question; steps 2–8 have ≥2 examples, each RU/EN; every key of `passportFields` except `license`, `changes`, `author`, `organization`, `description` appears in exactly one step of 2–8, those five in `about`/`evidence`; no field in two steps.
- [ ] **Step 2: Run** `npm test` — FAIL.
- [ ] **Step 3: Implement** `tutorial.js` with questions and examples (Claude writes; examples marked as examples in UI).
- [ ] **Step 4: Run** `npm test` — PASS.

### Task 3: Editor as a tutorial

**Files:**
- Modify: `app.js` (`editorPage`, `editSections` → step fieldsets, click/input handlers), `locale.js`, `styles.css`
- Test: `tests/tutorial.test.js` (source checks), manual browser walk

**Interfaces:**
- Consumes: `steps` (Task 2), `livingFields`, `livingValue` (Task 1), `germ`.
- Produces: form markup `<fieldset data-step="<key>">`; actions `data-action="step"` with `data-step`, `step-next`, `step-back`, `steps-all`; genome map `<ol class="genome-map">` items `data-germ="<key>"` with class `on` when any field of that germ section is non-empty.

- [ ] **Step 1: Tests** — editor source renders an overview (`data-step="overview"`) first for a new passport, a fieldset per step, the "show all" action, and the genome map built from `germ`.
- [ ] **Step 2: Run** `npm test` — FAIL.
- [ ] **Step 3: Implement**: new passport opens on overview; existing passport opens on the step list; Back / Skip / Next; step list with ✓ for steps with any filled field; "Save draft" on every step (same submit as now); "Show all as one form" toggles all fieldsets visible; publish error names the step to open.
- [ ] **Step 4: Run** `npm test` — PASS. Browser: `npm start` (fresh), create passport, walk all steps EN/RU, light/dark, narrow window; open H-01 locally-shaped data (buildings answers in details) and check fallback + save moves them.

### Task 4: Hand-over

- [ ] Update CLAUDE.md (stage done, H-01 genome repo `genes_db.py` reads `data.details.buildings.*` — after H-01 is re-saved those keys are top-level: update genes_db before the next fetch).
- [ ] Give Jenia the commit message; after push, open H-01 on the live portal and check its answers.
