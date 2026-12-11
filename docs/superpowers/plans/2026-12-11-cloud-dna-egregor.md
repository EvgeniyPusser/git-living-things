# Cloud DNA egregor, step 1 — Implementation Plan

**Spec:** docs/superpowers/specs/2026-12-11-cloud-dna-egregor-design.md

### Task 1: `cloud-dna/egregor.js` + `tests/egregor.test.js`
`createEgregor({ world, rng, mutationRate })` with the inheritance interface. Tests: every life recorded per gene
(memory never shrinks); same seed → same newborns; a value that always dies is avoided once evidence exists; a value
good early and bad later loses (recency); newborns differ (diversity); a generation far below expectation raises
variation; pedigree names the drone and generation each gene came from.
### Task 2: arm `egregor` in all three worlds; `createInheritance('egregor')` delegates; grids rerun; pages show it
(colour: aqua is taken — egregor drawn in the base colour, thick); dna-base card made true; CLAUDE.md; commit text.
