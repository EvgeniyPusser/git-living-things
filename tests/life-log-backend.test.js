import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { logFromResult, adminFromResult } from '../life-log.js';

const backend = readFileSync('supabase-backend.js', 'utf8');

test('Supabase before the migration: no table means an empty log, no admin', () => {
  for (const code of ['42P01', 'PGRST205']) assert.deepEqual(logFromResult({ data: null, error: { code, message: 'x' } }), []);
  assert.throws(() => logFromResult({ data: null, error: { code: '500', message: 'boom' } }), /boom/);
  for (const error of [{ code: 'PGRST202' }, { code: '42501' }]) assert.equal(adminFromResult({ data: null, error }), false);
  assert.equal(adminFromResult({ data: true, error: null }), true);
});
test('Supabase: the log is ordered and carries no account ids', () => {
  const rows = [
    { id: 'b', passport: 'p', happened: '2020', kind: 'test', what: 'w', measurement: '', measured_by: '', source: '', corrects: null, author: 'u', author_name: 'A', created: '2' },
    { id: 'a', passport: 'p', happened: '2017', kind: 'test', what: 'w', measurement: '', measured_by: '', source: '', corrects: null, author: 'u', author_name: 'A', created: '1' }
  ];
  const log = logFromResult({ data: rows, error: null });
  assert.deepEqual(log.map(entry => entry.id), ['a', 'b']);
  assert.equal('author' in log[0], false);
});
test('Supabase backend: indexed read from the row, never from passport data; writes through the three functions', () => {
  assert.match(backend, /indexed: row\.indexed === true/);
  assert.match(backend, /from\('lt_passports'\)\.select\('\*'\)\.order/, 'catalog survives a missing indexed column');
  assert.match(backend, /from\('lt_log'\)/);
  for (const name of ['lt_log_add', 'lt_index_set', 'lt_passport_transfer', 'lt_is_admin']) assert.match(backend, new RegExp("rpc\\('" + name + "'"));
});
