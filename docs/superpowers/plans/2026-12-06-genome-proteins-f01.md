# Genome of proteins — wall F-01 — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A checker for genomes built of proteins, modules and goals, and the first such genome — wall F-01 — that passes it.

**Architecture:** One pure function `checkGenome(genome)` in `scripts/check-genome.mjs` (same shape as `scripts/check-cards.mjs`: returns a list of problem strings, has a CLI). The F-01 genome is a static JSON file next to H-01's genome files, with a short README. Portal code (`genome.js`, `germ.js`, `app.js`, Supabase) is not touched.

**Tech Stack:** Node 24, ES modules, `node:test`, no dependencies.

**Spec:** `docs/superpowers/specs/2026-12-06-genome-proteins-design.md`

## Global Constraints

- Jenia commits himself in PyCharm: never run `git commit`/`git push`; at each "commit" step give him the commit message text.
- Do not modify `genome.js`, `germ.js`, `app.js`, `supabase/`, or the H-01 genome.
- Every value: status `passport` | `norm` | `invented` | `unknown`; `norm` must carry a `source` URL.
- Every goal: `tag` is `project` or `free`.
- No behaviour rules in the genome (no «если … то» / "if … then" in module texts).
- Protein addresses only in section 8000; goals and modules only in 1000–7999; family = hundred; no entry sits on a family base (x00).
- Texts ru/en, like H-01.

## Review Focus

- A module part `{ "oneOf": [8401] }` with one alternative — should be reported (a choice needs ≥2). Test in Task 1.
- A `norm` value whose source is empty or not `http…` — reported. Test in Task 1.
- A range with `min > max` — reported. Test in Task 1.
- A protein placed in the wrong family for its kind (receptor at 8401) — reported. Test in Task 1.
- The CLI given a file that is not valid JSON — prints one clear line and exits 1, no stack trace. Test in Task 1.

---

## Data format (both tasks rely on it)

```json
{
  "object": "F-01", "partOf": "H-01", "schema": 1,
  "families": { "8300": ["Рецепторы", "Receptors"], "4100": ["Заделка трещин", "Crack sealing"] },
  "entries": [
    { "id": 8301, "layer": "protein", "kind": "receptor",
      "ru": "Чип трещины", "en": "Crack chip",
      "ability": ["находит трещину", "finds a crack"],
      "values": [ { "name": ["Плотность", "Density"], "value": 0.25, "unit": "m² per chip", "status": "invented", "source": "" } ],
      "from": "self-healing §5" },
    { "id": 4101, "layer": "goal", "tag": "free", "changedBy": "object", "ru": "…", "en": "…", "values": [], "from": "…" },
    { "id": 4102, "layer": "module", "type": "fuse", "ru": "…", "en": "…",
      "parts": [8301, 8201, { "oneOf": [8401, 8402] }, 8601, "OPEN"],
      "signal": { "receptor": 8301 },
      "serves": [4101], "values": [], "from": "…" }
  ]
}
```

- `value`: number, string, `{ "min", "max", "step" }`, or `null` (with status `unknown`).
- `kind` ↔ family: structural 8100, channel 8200, receptor 8300, enzyme 8400, motor 8500, signal 8600, storage 8700.
- module `type`: `grow` (нарастить), `remove` (убрать), `attach` (сцепить), `move` (сдвинуть), `fuse` (срастить), `rebuild` (перестроить).
- `signal`: `{ "receptor": <protein id of kind receptor> }`, `{ "goal": <goal id> }`, or `"OPEN"`.
- `tag`: `project` | `free`; `changedBy`: `owner` | `object`.

---

### Task 1: Genome checker

**Files:**
- Create: `scripts/check-genome.mjs`
- Test: `tests/check-genome.test.js`

**Interfaces:**
- Produces: `export function checkGenome(genome: object): string[]` (empty array = valid); `export const KIND_FAMILY` (kind → family base, values above); `export const MODULE_TYPES` (the six type keys). CLI: `node scripts/check-genome.mjs <file.json>` prints `ok` or one problem per line; exit 0 / 1; bad JSON → `cannot read <file>: <message>` and exit 1.

- [ ] **Step 1: Write the failing tests** in `tests/check-genome.test.js`, building a small valid fixture in the test file (families 8200, 8300, 8400, 4100; proteins 8201 channel, 8301 receptor, 8401 and 8402 enzymes; goal 4101 free; module 4102 fuse with parts `[8301, 8201, {oneOf:[8401,8402]}, "OPEN"]`, signal `{receptor:8301}`, serves `[4101]`; one `norm` value with `source: "https://example.org/x"`). Tests (each mutates a copy and asserts `checkGenome(g).some(p => p.includes(<text>))`):
  - `valid genome has no problems` → `deepEqual(checkGenome(valid), [])`
  - `duplicate id` → `'duplicate id 8301'`
  - `protein outside 8000` (id 4150 layer protein) → `'protein 4150 outside section 8000'`
  - `kind does not match family` (8401 kind receptor) → `'8401: kind receptor belongs in 8300'`
  - `goal or module in section 8000` (goal id 8105) → `'8105: goals and modules belong in 1000-7999'`
  - `entry on family base` (id 4100) → `'4100 sits on a family base'`
  - `unknown family` (goal id 5101, no 5100 family) → `'5101: family 5100 not named'`
  - `module before goal in a family` (goal 4103 added) → `'4100: goals must come before modules'`
  - `goal without tag` → `'4101: tag must be project or free'`
  - `unknown module type` → `'4102: unknown module type'`
  - `missing protein in parts` (9999 → use 8299) → `'4102: part 8299 is not a protein in this genome'`
  - `oneOf with one alternative` → `'4102: oneOf needs at least 2 proteins'`
  - `signal not a receptor` (`{receptor:8201}`) → `'4102: signal 8201 is not a receptor'`
  - `signal goal missing` (`{goal:4199}`) → `'4102: signal goal 4199 not found'`
  - `serves empty` → `'4102: serves no goal'`
  - `serves a non-goal` (`[8301]`) → `'4102: serves 8301 which is not a goal'`
  - `bad status` (`'guess'`) → `'bad status guess'`
  - `norm without source` (source `''`) → `'norm value without source'`
  - `range min > max` (`{min:5,max:1,step:1}`) → `'range min > max'`
  - `rule in module text` (ru `'если трещина, то срастить'`) → `'4102: behaviour rule in text'`; also en `'if crack then fuse'`
  - `CLI on bad JSON`: write `'{'` to a temp file (`node:os` tmpdir), `spawnSync(process.execPath, ['scripts/check-genome.mjs', file])` → `status === 1` and stdout/stderr contains `'cannot read'` and not `'at '` (no stack).

- [ ] **Step 2: Run to verify they fail**

Run: `node --test tests/check-genome.test.js`
Expected: FAIL — cannot find module `../scripts/check-genome.mjs`.

- [ ] **Step 3: Implement `checkGenome(genome) -> string[]` and the CLI in `scripts/check-genome.mjs`**

Problem texts exactly as in the tests. Family of an id = `Math.floor(id / 100) * 100`. "Goals before modules" = in each family, max goal id < min module id; message names the family. Rule detector: `/(^|[\s,.;:])(если|if)\s/i` on the module's ru, en and ability. Values are checked on every entry (status set, norm source starts with `http`, range min ≤ max). CLI follows `check-cards.mjs` (`import.meta.url === pathToFileURL(process.argv[1] ?? '').href`).

- [ ] **Step 4: Run to verify they pass**

Run: `node --test tests/check-genome.test.js` → all pass. Then `npm test` → all pass (old tests unchanged).

- [ ] **Step 5: Commit message for Jenia**

```
Genome checker: proteins, modules, goals — addresses, parts, signals, statuses, no rules
```

---

### Task 2: Genome of wall F-01

**Files:**
- Create: `genome/walls/f-01/genome.json`
- Create: `genome/walls/f-01/README.md` (short schema reference in Russian: three layers, address rules, kinds, module types, statuses, link to the spec; how to run the check)
- Test: `tests/genome-f01.test.js`
- Modify: `CLAUDE.md` — after the block «ГЕНОМ → БЕЛКИ», one paragraph: done, where the file is, how to check, what is next (birth cell F-01 by modules; later H-01's 237 genes).

**Interfaces:**
- Consumes: `checkGenome` from Task 1.

- [ ] **Step 1: Write the failing test** `tests/genome-f01.test.js`:
  - `F-01 genome passes the checker` → `deepEqual(checkGenome(json), [])` (read with `readFileSync` + `JSON.parse`)
  - `F-01 is its own genome inside H-01` → `json.object === 'F-01' && json.partOf === 'H-01'`
  - `every module type except move is used` → set of module types equals `{grow, remove, attach, fuse, rebuild}`
  - `form and palette are project goals` → entries 6101 and 2501 have `tag === 'project'`
  - `crack healing has sourced numbers` → 8401 has a `norm` value with source containing `10.1016/J.CEMCONCOMP.2011.03.012`; 8402 has a `norm` value with source containing `bristol.ac.uk`

- [ ] **Step 2: Run to verify it fails**

Run: `node --test tests/genome-f01.test.js`
Expected: FAIL — ENOENT `genome/walls/f-01/genome.json`.

- [ ] **Step 3: Write `genome/walls/f-01/genome.json`** with exactly these entries (texts ru/en; values and sources copied from the named card sections in `docs/atlas/wall-f01/`):

Families: 1100 Крепление/Attachment · 2100 Утепление/Insulation · 2500 Цвет/Colour · 2600 Влажность/Humidity · 2700 Флора/Flora · 4100 Заделка трещин/Crack sealing · 4300 Обновление поверхности/Surface renewal · 4400 Ноль отходов/Zero waste · 6100 Форма и проект/Form and project · 8100…8700 (kinds).

Proteins:
| id | kind | name | values (status) |
|---|---|---|---|
| 8101 | structural | тело панели | "replaceable non-loadbearing panel with drained cavity" (passport) |
| 8201 | channel | сосуды подачи и возврата в полости | — (no values; ability text, from self-healing §5) |
| 8202 | channel | поры наружу | air exchange up to 1 m³/(m²·h) (invented) |
| 8301 | receptor | чип трещины | 1 per 0.25 m² (invented); finds a crack within 1 h (invented) |
| 8302 | receptor | чип износа и блеска | 1 per 0.25 m² (invented) |
| 8303 | receptor | чип влаги | finds a damp spot within 6 h (invented) |
| 8304 | receptor | чип температуры и света | null (unknown) |
| 8401 | enzyme | заживляющий минерал / бактерии | cracks up to 0.46 mm healed in 100 days (norm, Jonkers DOI from self-healing §4); 0.2 kg/m² per year (invented) |
| 8402 | enzyme | двухкомпонентная смола через сосуды | up to 30 healing cycles per spot (norm, Bristol ICSHM URL from self-healing §4) |
| 8403 | enzyme | материал обновления и пигмент | 10 µm per year (invented); 15 g/m² per year (invented) |
| 8404 | enzyme | пробиотическая плёнка внутри, флора снаружи | — (invented in text; from living-surface §5) |
| 8501 | motor | «шуба» в полости | R {min 0.5, max 5, step 0.5} m²K/W (invented) |
| 8601 | signal | связь с соседями и «мозгом» | — |
| 8701 | storage | слой с фазовым переходом | 127.7 J/g (norm, mdpi URL from adaptive-properties §4); 3 kg/m² (invented); 380 kJ/m² (invented) |
| 8702 | storage | влажностный буфер («лёгочный слой») | 3 g/(m²·%RH) (invented) |

Goals:
| id | what | tag / changedBy | values |
|---|---|---|---|
| 1101 | панель крепится к каркасу H-01 | project / owner | null (unknown) |
| 2101 | тепло: R в пределах | free / object | {min 0.5, max 5, step 0.5} m²K/W (invented) |
| 2102 | запреты владельца по теплу (напр. «никогда не закрыта полностью в детской») | project / owner | — |
| 2501 | палитра | project / owner | null (unknown) |
| 2502 | сезонный тон внутри палитры | free / object | — |
| 2601 | влажность внутри 40–60% 90% года | free / object | {min 40, max 60, step 1} % (invented); 90 % of the year (invented) |
| 2701 | здоровая флора | free / object | — |
| 2702 | «никакого видимого мха внутри» | project / owner | — |
| 4101 | целостность; одно место сдаёт 3 раза за год → сообщить «позвоночнику» | free / object | 3 failures per year (invented) |
| 4301 | лицо: износ возмещается | free / object | 10 µm per year (invented) |
| 4401 | ноль отходов: изношенное — в субстрат | free / object | — |
| 6101 | форма и размер панели — архитектурный проект | project / owner | "replaceable non-loadbearing panel" (passport) |

Modules:
| id | type | parts | signal | serves | values |
|---|---|---|---|---|---|
| 1102 | attach | 8101, 8601, "OPEN" | "OPEN" | 1101 | — |
| 2103 | rebuild «шуба» | 8501, 8201, 8701, 8304 | receptor 8304 | 2101, 2102 | 2 h day/night, 2 weeks seasonal (invented); 50 W/m² warm vessels (invented) |
| 2503 | rebuild цвет | 8403, 8201 | goal 2501 | 2501, 2502 | 1 year full change, 30 days fast mode (invented) |
| 2603 | rebuild поры, влага, флора | 8202, 8303, 8404, 8702 | receptor 8303 | 2601, 2701, 2702 | — |
| 4102 | fuse трещину | 8301, 8201, oneOf[8401, 8402], 8601 | receptor 8301 | 4101 | seal 24 h, fill 7 days, 90 % strength in 90 days (invented) |
| 4302 | grow кожу | 8302, 8201, 8403 | receptor 8302 | 4301 | 10 µm per year (invented) |
| 4303 | remove изношенную плёнку | 8201, 8403 | receptor 8302 | 4301, 4401 | once a year (invented) |

Module texts describe *what* the module does, never *when* («срастить трещину: заделать, заполнить, восстановить прочность»).

- [ ] **Step 4: Run to verify**

Run: `node --test tests/genome-f01.test.js` → pass. `node scripts/check-genome.mjs genome/walls/f-01/genome.json` → `ok`, exit 0. `npm test` → all pass.

- [ ] **Step 5: Write README and the CLAUDE.md paragraph** (see Files).

- [ ] **Step 6: Commit message for Jenia**

```
Genome of wall F-01: 15 proteins, 12 goals, 7 modules — its own genome, checked
```
