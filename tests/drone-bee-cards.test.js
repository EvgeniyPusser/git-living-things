// The cards of the drone bee: a living species of machine (spec 2026-12-10-drone-bees-design).
// Every number has a source, [INVENTED] or [OPEN]; English only; nothing about weapons.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { checkCard } from '../scripts/check-cards.mjs';

export const CARDS = ['body-and-wear.md', 'micro-brain.md', 'self-healing.md', 'adaptation.md', 'swarm.md',
  'feeding.md', 'birth.md', 'death-and-recycling.md', 'migrating-hive.md', 'dna-base.md'];
const dir = 'docs/atlas/drone-bee/';

test('every written drone-bee card passes the card check, in English, with no weapons', () => {
  for (const name of CARDS.filter(n => existsSync(dir + n))) {
    const text = readFileSync(dir + name, 'utf8');
    assert.deepEqual(checkCard(text), [], name);
    assert.ok(text.startsWith('# '), name + ' starts with a title');
    assert.ok(!(new RegExp('[' + String.fromCharCode(0x400) + '-' + String.fromCharCode(0x4FF) + ']')).test(text), name + ' holds Cyrillic');
    assert.ok(!/performance gap/i.test(text), name);
    assert.ok(!/\b(weapons?|warheads?|strikes?|target acquisition)\b/i.test(text), name + ' speaks of weapons');
  }
});

test('all ten cards are written', () => {
  for (const name of CARDS) assert.ok(existsSync(dir + name), name + ' is missing');
});
