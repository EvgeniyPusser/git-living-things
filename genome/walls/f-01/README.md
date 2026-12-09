# Genome of wall F-01 — notes

Wall F-01 has a genome of its own, as a mitochondrion does; the wall is part of house H-01 (`partOf`). Design:
`docs/superpowers/specs/2026-12-06-genome-proteins-design.md`.

## Three layers

- **Proteins** (`layer: protein`) — parts with one skill each. Section 8000 "Alphabet of heredity",
  family = kind: 8100 load-bearing, 8200 channels, 8300 receptors, 8400 enzymes, 8500 motor,
  8600 signalling, 8700 storage.
- **Modules** (`layer: module`) — the standard "movements" of cells, after Davies. They are made of proteins
  (`parts`; `{ "oneOf": [...] }` and `"OPEN"` are allowed), are switched on by a signal (`signal`: a receptor,
  a goal, or `"OPEN"`), and serve goals (`serves`). Types: `grow`, `remove`, `attach`, `move`, `fuse`, `rebuild`.
- **Goals** (`layer: goal`) — what the wall strives for. `tag`: `project` (changes only with the owner's consent)
  or `free` (the wall decides for itself, within limits).

Goals and modules sit in germ sections 1000–7999, family = function; inside a family the goals come first, then
the modules. No entry stands on a round hundred.

## What is not here

No "if … then …" rules, no schedules, no learning. That is soft: the birth cell finds it and the wall's own life
refines it.

## Status of a value

`passport` — taken from the passport; `norm` — from a source (a link is required); `invented` — invented by us;
`unknown` — an open question. The same as in the H-01 genome.

## Checking it

```
node scripts/check-genome.mjs genome/walls/f-01/genome.json
```

Prints `ok` or a list of errors. Tests: `tests/check-genome.test.js`, `tests/genome-f01.test.js` (both part of
`npm test`).
