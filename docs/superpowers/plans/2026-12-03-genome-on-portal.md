# Genome on the Portal Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Show H-01's genome inside its passport, laid out by universal addresses, with notes per gene and owner acceptance.

**Architecture:** Pure layout module `genome.js` (addresses, grouping) shared by browser, local server and import script; Supabase tables + `lt_genome_*` functions; the same endpoints in `scripts/dev-server.mjs`; `supabase-backend.js` maps `passports/:id/genome…` to the functions; `app.js` draws the genome panel.

**Tech Stack:** ES modules, node:test, node:sqlite, Supabase SQL (PGlite not available here: SQL is reviewed and run by Jenia).

**Spec:** `docs/superpowers/specs/2026-12-03-genome-on-portal-design.md`

## Global Constraints

- Section bases 1000…9000 in germ order; family blocks of 100; genes numbered from block+1 in the order of data.js.
- Before acceptance only the owner and an admin can read a genome or its notes; after acceptance also everyone if `public`.
- Notes: 1–4000 characters, author = signed-in user, name from the account.
- RU and EN; no new dependencies.

## Review Focus

- An anonymous visitor or another user asks for H-01's genome before acceptance → nothing (404 / empty), not the genes.
- Owner accepts, then turns public on → anonymous visitor sees genes but cannot add notes.
- Deleting a passport with a genome and notes still works (cloud and local).
- A note on an address that is not in the genome is refused.
- Genome panel with a section that has no genes shows the hint which tutorial step feeds it.

---

### Task 1: Addresses — `genome.js`
- Produces: `sectionBase: {emergence:1000,…,evidence:9000}`; `layoutGenome(genome) -> [{section, base, families:[{key,label,base,genes:[…]}]}]` (all 9 sections, empty ones included); `addressGenes(families, genes, familyPlace) -> genes with address`.
- Tests `tests/genome-layout.test.js`: bases; H-01 map (H7 → 2100 first gene 2101); 237 genes unique addresses; empty sections present.

### Task 2: Import script — `scripts/genome-import.mjs`
- Reads `../living-things-genome/houses/h-01/data.js`, writes `supabase/genomes/h-01.sql` (upsert into lt_genomes, state 'discussion') and `var/genomes/<passportId>.json`; family→place map for H-01 as in spec.
- Test: the produced JSON has 237 genes, addresses as Task 1.

### Task 3: Database — `supabase/migrations/20261203120000_genomes.sql`
- Tables, RLS on (no direct grants), functions: `lt_genome_get(passport uuid) -> jsonb` (genome + notes or null), `lt_genome_note(passport uuid, address int, body text)`, `lt_genome_accept(passport uuid)`, `lt_genome_publish(passport uuid, on boolean)`. Admin = row in `lt_admins(email)` matching auth email. Idempotent (if not exists / or replace).
- Test `tests/genome-sql.test.js`: source checks (cascade, security definer, search_path, grants to authenticated/anon only on functions, accept only by owner).

### Task 4: Backends
- dev-server: tables, GET `/api/passports/:id/genome`, POST `/notes`, `/accept`, `/publish`; same rules; `LT_ADMIN_EMAIL` env for local admin; loads `var/genomes/*.json` on start when missing.
- supabase-backend: `cloudApi` routes to the rpc functions.
- Tests: local server rules via direct calls of exported functions if available, else source checks.

### Task 5: Genome panel in app.js
- Replaces `genomePanel`: state, 9 sections → families → genes (address, alias, name, value, unit, status), empty section hint (tutorial step), notes per gene and general, form to add a note, owner buttons Accept / Show to everyone. Remove genomes.js.
- Tests: source checks; browser walk on local server with H-01 JSON.

### Task 6: Hand-over
- CLAUDE.md; Jenia runs migration, admin insert, H-01 SQL in SQL Editor (one step at a time); check live.
