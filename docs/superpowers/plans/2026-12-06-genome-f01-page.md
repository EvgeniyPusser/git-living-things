# Genome F-01 page — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** A portal page that shows the F-01 genome (goals, modules, proteins, their links) and a link to it from H-01's genome tab.
**Architecture:** Link logic in a small ES module `genome/walls/f-01/links.js` (tested with node:test); the page `index.html` imports it and renders from `genome.json`. One line in `app.js` + two strings in `locale.js`.
**Tech Stack:** plain HTML/CSS/JS modules, no build, Node 24 tests.
**Spec:** `docs/superpowers/specs/2026-12-06-genome-f01-page-design.md`

## Global Constraints
- Jenia commits; give commit text, never run git commit/push.
- Same status colours/theme/lang storage keys as `genome/houses/h-01/index.html` (`lt-theme`, `lt-lang`, `?lang`).
- Do not change `genome.json` or the checker.

## Review Focus
- Opening the page via `file://` or when `genome.json` fails to load → a clear message, not a blank page.
- Narrow phone width → one column, no horizontal page scroll.
- A module part `{oneOf}` or `"OPEN"` and a signal `"OPEN"`/`{goal}` → shown readably, not `[object Object]`.

---

### Task 1: Link logic, page, portal link

**Files:** Create `genome/walls/f-01/links.js`, `genome/walls/f-01/index.html`, `tests/genome-f01-page.test.js`; Modify `app.js` (genome panel), `locale.js`.

**Interfaces:** `export function related(genome, id): Set<number>` — all ids linked to `id`: for a protein → modules containing it (incl. oneOf) and the goals those modules serve; for a module → its proteins (incl. oneOf, signal receptor) and its goals; for a goal → modules serving it (or signalled by it) and their proteins. `export function proteinsOf(module): number[]`.

- [ ] Step 1: tests in `tests/genome-f01-page.test.js`:
  - `related(g, 8201)` ⊇ {2103, 2503, 4102, 4302, 4303} and ⊇ {4101, 4301}
  - `related(g, 8401)` has 4102 and 4101 (oneOf part)
  - `related(g, 4301)` has 4302, 4303, 8302, 8403, 8201
  - `related(g, 4102)` has 8301, 8401, 8402, 8601, 4101
  - `related(g, 2501)` has 2503 (served and signalled)
  - page file exists, imports `./links.js`, fetches `genome.json`
  - `app.js` genome panel contains `genome/walls/f-01/`; `strings.genomeWallF01` has ru and en
- [ ] Step 2: run → FAIL (no links.js)
- [ ] Step 3: implement links.js, index.html, app.js line (only when `data.object === 'h-01'`), locale strings
- [ ] Step 4: `node --test tests/genome-f01-page.test.js` and `npm test` → pass; open page with the dev server and check it renders (ru/en, theme, click highlight)
- [ ] Step 5: commit text: `Genome of wall F-01 on the portal: page with goals, modules, proteins and links; link from H-01`
