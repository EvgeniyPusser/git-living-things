import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const sql = readFileSync('supabase/migrations/20261208150000_life_log.sql', 'utf8');
const fn = name => sql.slice(sql.indexOf('function public.' + name + '('), sql.indexOf('$$;', sql.indexOf('function public.' + name + '(')));

test('life log SQL: safe to run twice', () => {
  assert.doesNotMatch(sql, /create table public\./, 'use if not exists');
  assert.doesNotMatch(sql, /create function /, 'use or replace');
  assert.match(sql, /add column if not exists indexed boolean not null default false/);
  assert.match(sql, /drop policy if exists lt_read_log on public\.lt_log;\s*create policy lt_read_log/);
});
test('life log SQL: entries go with the passport, authors may leave', () => {
  assert.match(sql, /references public\.lt_passports \(id\) on delete cascade/);
  assert.match(sql, /references auth\.users \(id\) on delete set null/);
});
test('life log SQL: readable when the passport is, never written directly', () => {
  assert.match(sql, /alter table public\.lt_log enable row level security/);
  assert.match(sql, /create policy lt_read_log on public\.lt_log for select to anon, authenticated\s+using \(exists \(select 1 from public\.lt_passports p where p\.id = passport\)\)/);
  assert.match(sql, /grant select on table public\.lt_log to anon, authenticated/);
  assert.doesNotMatch(sql, /grant (insert|update|delete|all)[^;]*lt_log/);
});
test('life log SQL: every function is security definer with a fixed search_path', () => {
  const count = (sql.match(/create or replace function/g) || []).length;
  assert.equal(count, 3);
  assert.equal((sql.match(/security definer set search_path = public, pg_temp/g) || []).length, count);
});
test('life log SQL: only the owner adds checked entries', () => {
  const add = fn('lt_log_add');
  assert.match(add, /owner = auth\.uid\(\)\) then raise exception 'forbidden'/);
  for (const kind of ['damage', 'healing', 'inspection', 'repair', 'replacement', 'test', 'publication', 'milestone', 'correction'])
    assert.match(add, new RegExp("'" + kind + "'"));
  assert.match(add, /\\d\{4\}/, 'happened is checked');
  assert.match(add, /indexed[\s\S]*raise exception 'sourceRequired'/);
  assert.match(add, /corrects[\s\S]*passport = passport_id/);
  assert.match(add, />= 30 then\s+raise exception 'rate'/);
});
test('life log SQL: Index mark and transfer only by the admin on their own passport', () => {
  for (const name of ['lt_index_set', 'lt_passport_transfer']) {
    assert.match(fn(name), /lt_is_admin\(\)/);
    assert.match(fn(name), /owner = auth\.uid\(\)/);
  }
  assert.match(fn('lt_passport_transfer'), /from auth\.users/);
  assert.match(fn('lt_passport_transfer'), /indexed = false/);
  assert.match(fn('lt_passport_transfer'), /email_confirmed_at is not null/, 'only a confirmed mailbox gets the passport');
  assert.match(fn('lt_passport_transfer'), /raise exception 'transferNoAccount'/);
});
test('life log SQL: functions for signed-in people only', () => {
  assert.match(sql, /grant execute on function public\.lt_log_add\(uuid, jsonb\), public\.lt_index_set\(uuid, boolean\),\s*public\.lt_passport_transfer\(uuid, text\), public\.lt_is_admin\(\) to authenticated;/);
  assert.doesNotMatch(sql, /grant execute[^;]*to anon/);
});
