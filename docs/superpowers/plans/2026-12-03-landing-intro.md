# Landing Intro Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the busy home page with a simple introduction to the world of living things, one main button and the four-step path.

**Architecture:** Rewrite `home()` in `app.js`; new strings in `locale.js` (RU, EN pairs); a few rules in `styles.css`. Removed home blocks (intro video, stages figure, "Why this registry") move to `aboutView()`.

**Tech Stack:** plain ES modules, no build; tests with `node --test` (`npm test`), source-text assertions like `tests/platform.test.js`.

**Spec:** `docs/superpowers/specs/2026-12-03-landing-intro-design.md`

## Global Constraints

- Text from Jenia's words in CLAUDE.md («ТЕКСТ ВВЕДЕНИЯ»); English is the default language, meaning unchanged.
- Temporary main picture `assets/intro/poster.jpg` (1280×720); pictures chosen later with Jenia.
- Path: own object → genome → birth cell → personality. Four separate things; no links to genome.living-things.org on the landing.
- No redirects. No new dependencies.

## Review Focus

- Dark theme: the path icons must stay visible (use `currentColor`).
- Narrow phone (360 px): the four path steps wrap to 2×2, the button stays full-width readable.
- Russian after the language button: every new string has both languages.
- The `play-intro` action still works once the video lives on About.
- `platformNote(` count stays 5 (test in `tests/platform.test.js`) — home keeps one.

---

### Task 1: New landing

**Files:**
- Modify: `app.js` (`home()`, ~line 180-194), `locale.js`, `styles.css`
- Test: `tests/landing.test.js`

**Interfaces:**
- Produces: `pathStep(icon: string, key: string) -> string` in `app.js`; string keys `landingTitle`, `landingWorld`, `landingRegister`, `landingCatalog`, `landingHelp`, `pathObject`, `pathGenome`, `pathCell`, `pathPersonality`, `pathTitle`.

- [ ] **Step 1: Write the failing test** `tests/landing.test.js`:
  - every new key has `strings[key].length === 2`;
  - `home()` source (slice of app.js from `function home()` to the next `\nfunction `/`\nasync function `) contains `createURL()`, `poster.jpg`, `class="path"` and does NOT contain `whyRegistry(`, `exampleStrip(`, `introVideo`, `genome.living-things.org`;
  - the four `pathStep(` calls appear in order object, genome, cell, personality.
- [ ] **Step 2: Run** `npm test` — Expected: landing tests FAIL.
- [ ] **Step 3: Implement** strings (EN from Jenia's text), `home()` = hero (title, poster image `width=1280 height=720`, world paragraph, primary button `landingRegister` → `createURL()`, quiet link `landingCatalog` → `#/catalog`), path section (`<ol class="path">` of 4 `pathStep` with inline SVG `stroke="currentColor"`, same size), help paragraph + `platformNote('platformMore')`. CSS: `.path` grid `repeat(4, 1fr)`, 2 columns under 40rem; hero image `aspect-ratio:16/9; object-fit:cover`.
- [ ] **Step 4: Run** `npm test` — Expected: all PASS.

### Task 2: Removed blocks move to About

**Files:**
- Modify: `app.js` (`aboutView()` ~line 616)
- Test: `tests/landing.test.js`

- [ ] **Step 1: Test:** `aboutView()` source contains `whyRegistry()`, `living-building-stages.jpg`, `introVideo`.
- [ ] **Step 2: Run** `npm test` — FAIL.
- [ ] **Step 3: Implement:** move the `introVideo` builder into a function `introVideo() -> string` used by About; add `whyRegistry()` and the stages `figure(...)` to About. Remove `homeExamples` / `houseHelperCallout()` from home only (they stay where else used).
- [ ] **Step 4: Run** `npm test` — PASS. Then `npm start`, open http://localhost:… home and About in light/dark and 360 px width, EN and RU.
- [ ] **Step 5:** Give Jenia the commit message (he commits in PyCharm).
