import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { checkEntry, logKinds } from '../life-log.js';

const sql = readFileSync('supabase/seed/index-life-logs.sql', 'utf8');
const objects = JSON.parse(sql.slice(sql.indexOf('$objects$') + 9, sql.lastIndexOf('$objects$')));

test('Index seed: the account is named once at the top and must exist and be admin', () => {
  assert.match(sql, /index_email constant text := '[^']+';/);
  assert.match(sql, /raise exception 'Index account % not found/);
  assert.match(sql, /raise exception 'Index account % is not in lt_admins/);
});
test('Index seed: safe to run twice, published, public, marked Index', () => {
  // Skipped whoever owns it now: after a handover the passport belongs to its author, not to the Index account.
  assert.match(sql, /if exists \(select 1 from public\.lt_passports where data->>'title' = item->'passport'->>'title'\) then\s+continue;/);
  assert.match(sql, /lt_notify_published/, 'the header warns about the publication letters');
  assert.match(sql, /values \(account, 'published', 'public', true,/);
  assert.match(sql, /insert into public\.lt_versions/);
});
test('Index seed: the four objects, each passport fit for publication', () => {
  assert.deepEqual(objects.map(item => item.key), ['vub-soft-hand', 'basilisk-rijen', 'a58-road', 'comppair-cassandra']);
  for (const { passport } of objects) {
    assert.ok(passport.title && passport.description && passport.author, passport.title);
    assert.ok(['hardware', 'material', 'software', 'hybrid'].includes(passport.type));
    assert.ok(['whole', 'system', 'assembly', 'component'].includes(passport.level));
    assert.ok(['concept', 'simulation', 'experiment', 'operation'].includes(passport.stage));
    assert.ok(passport.domains.length);
    assert.ok(passport.claims.length);
    for (const claim of passport.claims) {
      for (const key of ['property', 'evidence', 'mechanism', 'effect', 'limits', 'feedback']) assert.ok(claim[key], passport.title + ' ' + key);
      if (claim.evidence !== 'author') assert.ok(claim.proof, passport.title + ' proof');
      if (passport.level !== 'whole') assert.ok(claim.role, passport.title + ' role');
    }
    for (const link of passport.links) assert.match(link.url, /^https:\/\//);
  }
});
test('Index seed: every entry passes the life log rules of the Index, no open questions', () => {
  for (const { passport, log } of objects) {
    assert.ok(log.length >= 4, passport.title);
    for (const entry of log) {
      assert.ok(logKinds.includes(entry.kind));
      assert.equal(checkEntry(entry, { indexed: true }).error, undefined, passport.title + ': ' + JSON.stringify(entry));
      assert.match(entry.source, /^https:\/\//);
      assert.doesNotMatch(JSON.stringify(entry), /\[OPEN\]/);
    }
  }
});
