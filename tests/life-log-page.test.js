import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { strings } from '../locale.js';
import { logKinds } from '../life-log.js';

const app = readFileSync('app.js', 'utf8');

test('life log texts exist in both languages', () => {
  const keys = ['lifeLog', 'lifeLogEmpty', 'lifeLogAdd', 'lifeLogHelp', 'logHappened', 'logHappenedHelp', 'logKind', 'logWhat', 'logMeasurement',
    'logMeasuredBy', 'logSource', 'logCorrects', 'logCorrectedBelow', 'logBy', 'logInvalid', 'indexBanner', 'indexBadge', 'indexMark',
    'indexUnmark', 'indexAdmin', 'transferEmail', 'transferSure', 'transfer', 'sourceRequired', ...logKinds.map(kind => 'logKind_' + kind)];
  for (const key of keys) {
    assert.ok(strings[key], key);
    assert.equal(strings[key].length, 2, key);
    assert.ok(strings[key].every(value => typeof value === 'string' && value.trim()), key);
  }
  assert.deepEqual(strings.indexBanner, ['Собрано по открытым публикациям. Авторы это описание не проверяли.',
    'Collected from open publications. The authors have not checked this description.']);
});
test('life log on the passport page: current passport only, owner form, admin block, Index banner and badge', () => {
  assert.match(app, /from '\.\/life-log\.js'/);
  assert.match(app, /function lifeLogPanel\(passport, log\)/);
  const view = app.slice(app.indexOf('async function passportView('), app.indexOf('// The Living House helper (house-model/'));
  assert.match(view, /lifeLogPanel\(passport, data\.log \|\| \[\]\)/);
  assert.match(view, /if \(version\) return layout/, 'old versions return before the log');
  assert.ok(view.indexOf('if (version) return layout') < view.indexOf('lifeLogPanel('));
  const panel = app.slice(app.indexOf('function lifeLogPanel('), app.indexOf('\n}\n', app.indexOf('function lifeLogPanel(')));
  assert.match(panel, /passport\.editable \?[^:]*data-form="log-add"/);
  assert.match(panel, /passport\.canAdmin \?/);
  assert.match(panel, /data-form="passport-transfer"[\s\S]*name="sure" required/);
  assert.match(panel, /data-action="index-toggle"/);
  assert.match(view, /passport\.indexed \?[^:]*indexBanner/);
  assert.match(app, /item\.indexed \?[^:]*indexBadge/);
  assert.match(app, /action === 'log-jump'[\s\S]{0,200}scrollIntoView/);
  assert.equal(strings.transferNoAccount?.length, 2);
});
