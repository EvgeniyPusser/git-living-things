import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const sql = readFileSync('supabase/migrations/20261203120000_genomes.sql', 'utf8');
const fn = name => sql.slice(sql.indexOf('function public.' + name + '('), sql.indexOf('$$;', sql.indexOf('function public.' + name + '(')));

test('genome SQL: safe to run twice, tables closed, deletion cascades', () => {
  assert.doesNotMatch(sql, /create table public\./, 'use if not exists');
  assert.doesNotMatch(sql, /create function /, 'use or replace');
  for (const table of ['lt_admins', 'lt_genomes', 'lt_genome_notes'])
    assert.match(sql, new RegExp('alter table public\\.' + table + ' enable row level security'));
  assert.doesNotMatch(sql, /create policy/);
  assert.match(sql, /references public\.lt_passports \(id\) on delete cascade/);
  assert.match(sql, /references public\.lt_genomes \(passport\) on delete cascade/);
  assert.match(sql, /references auth\.users \(id\) on delete cascade/);
});
test('genome SQL: every function is security definer with a fixed search_path', () => {
  const count = (sql.match(/create or replace function/g) || []).length;
  assert.equal((sql.match(/security definer set search_path = public, pg_temp/g) || []).length, count);
});
test('genome SQL: before acceptance only owner or admin read it; notes never public', () => {
  assert.match(fn('lt_genome_get'), /not \(discuss or \(g\.state = 'accepted' and g\.public\)\)/);
  assert.match(fn('lt_genome_get'), /'notes', case when discuss/);
});
test('genome SQL: notes need the right to discuss and a real gene address', () => {
  const note = fn('lt_genome_note');
  assert.match(note, /lt_genome_discusses\(passport_id\) then raise exception 'forbidden'/);
  assert.match(note, /jsonb_array_elements\(g\.data->'genes'\)/);
  assert.match(note, />= 30 then\s+raise exception 'rate'/);
});
test('genome SQL: only the owner accepts and publishes; anon may only read', () => {
  for (const name of ['lt_genome_accept', 'lt_genome_publish']) assert.match(fn(name), /owner = auth\.uid\(\)\) then raise exception 'forbidden'/);
  assert.match(fn('lt_genome_accept'), /state = 'discussion'/);
  assert.match(sql, /grant execute on function public\.lt_genome_get\(uuid\) to anon, authenticated;/);
  assert.doesNotMatch(sql, /lt_genome_note\(uuid, integer, text\)[^;]*to anon/);
});
