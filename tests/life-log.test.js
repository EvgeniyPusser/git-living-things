import test from 'node:test';
import assert from 'node:assert/strict';
import { logKinds, checkEntry, orderLog, logRows } from '../life-log.js';

const ok = (entry, options = {}) => checkEntry(entry, { indexed: false, ids: new Set(), ...options });
const base = { happened: '2017', kind: 'publication', what: 'x', source: 'https://a.b' };
const escape = value => String(value ?? '').replace(/[&<>"']/g, char => '&#' + char.charCodeAt(0) + ';');

test('life log: the nine kinds, in order', () => {
  assert.deepEqual(logKinds, ['damage', 'healing', 'inspection', 'repair', 'replacement', 'test', 'publication', 'milestone', 'correction']);
});
test('life log: a plain entry is accepted and trimmed', () => {
  const { entry, error } = ok({ ...base, what: '  x  ' });
  assert.equal(error, undefined);
  assert.equal(entry.what, 'x');
  assert.equal(entry.measurement, '');
  assert.equal(entry.corrects, null);
});
test('life log: dates may be a year, a month, a day, a span or "not later than"', () => {
  for (const happened of ['2019-06-01', '2017-03', '2017/2020', '../2020', '2017-03/2017-05-02'])
    assert.equal(ok({ ...base, happened }).error, undefined, happened);
  for (const happened of ['2020-13', '[OPEN]', '', '20', '2020/', '../', '2020-02-32'])
    assert.equal(ok({ ...base, happened }).error, 'invalid', happened);
});
test('life log: kinds, lengths and links are checked', () => {
  assert.equal(ok({ ...base, kind: 'party' }).error, 'invalid');
  assert.equal(ok({ ...base, what: ' ' }).error, 'invalid');
  assert.equal(ok({ ...base, what: 'x'.repeat(2001) }).error, 'invalid');
  assert.equal(ok({ ...base, measurement: 'x'.repeat(1001) }).error, 'invalid');
  assert.equal(ok({ ...base, measured_by: 'x'.repeat(201) }).error, 'invalid');
  assert.equal(ok({ ...base, source: 'javascript:alert(1)' }).error, 'invalid');
  assert.equal(ok({ ...base, source: '' }).error, undefined);
});
test('life log: a correction points to an entry of this passport, nothing else does', () => {
  const id = '11111111-1111-1111-1111-111111111111';
  assert.equal(ok({ ...base, kind: 'correction' }).error, 'invalid');
  assert.equal(ok({ ...base, kind: 'correction', corrects: id }).error, 'invalid', 'not in this passport');
  assert.equal(ok({ ...base, kind: 'correction', corrects: id }, { ids: new Set([id]) }).entry.corrects, id);
  assert.equal(ok({ ...base, corrects: id }, { ids: new Set([id]) }).error, 'invalid');
});
test('life log: in the Index every entry needs a source', () => {
  assert.equal(ok({ ...base, source: '' }, { indexed: true }).error, 'sourceRequired');
  assert.equal(ok(base, { indexed: true }).error, undefined);
});
test('life log: ordered by when it happened, "not later than" by its end', () => {
  const entries = [
    { id: 'c', happened: '2022-11-30', created: '1' },
    { id: 'b', happened: '../2020', created: '2' },
    { id: 'a', happened: '2019-06-01', created: '3' },
    { id: 'd', happened: '2017', created: '4' }
  ];
  assert.deepEqual(orderLog(entries).map(entry => entry.id), ['d', 'a', 'b', 'c']);
});
test('life log rows: text is escaped, a corrected entry points to its correction', () => {
  const entries = [
    { id: 'a', happened: '2017', kind: 'test', what: '<b>', measurement: '', measured_by: '', source: '', corrects: null, author_name: 'LT' },
    { id: 'b', happened: '2018', kind: 'correction', what: 'fix', measurement: '', measured_by: '', source: '', corrects: 'a', author_name: 'LT' }
  ];
  const html = logRows(entries, key => key, escape);
  assert.match(html, /&#60;b&#62;/);
  assert.doesNotMatch(html, /<b>/);
  assert.match(html, /class="[^"]*corrected[^"]*"[^>]*id="log-a"|id="log-a"[^>]*class="[^"]*corrected/);
  // The portal routes by #hash: a jump inside the log is a button, never a #log- link (it would open "page unavailable").
  assert.doesNotMatch(html, /href="#log-/);
  assert.match(html, /data-action="log-jump" data-target="log-b"/);
  assert.match(html, /data-action="log-jump" data-target="log-a"/);
});
