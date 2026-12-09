import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { strings } from '../locale.js';

const app = readFileSync('app.js', 'utf8');
const body = name => {
  const start = app.indexOf('function ' + name + '(');
  assert.ok(start >= 0, name);
  const rest = app.slice(start + 1);
  const end = rest.search(/\n(async )?function /);
  return app.slice(start, end < 0 ? undefined : start + 1 + end);
};

test('landing: new strings are English', () => {
  for (const key of ['landingTitle', 'landingWorld', 'landingRegister', 'landingCatalog', 'landingHelp',
    'pathTitle', 'pathObject', 'pathGenome', 'pathCell', 'pathPersonality'])
    assert.ok(typeof strings[key] === 'string' && strings[key], key);
});
test('landing: one picture, register button, the path; old blocks gone', () => {
  const home = body('home');
  for (const part of ['createURL()', 'poster.jpg', 'class="path"', "'#/catalog'"]) assert.ok(home.includes(part), part);
  for (const part of ['whyRegistry(', 'exampleStrip(', 'introVideo', 'genome.living-things.org', 'houseHelperCallout('])
    assert.ok(!home.includes(part), part);
});
test('landing: the path goes object → genome → birth cell → personality', () => {
  const keys = [...body('home').matchAll(/pathStep\('[a-z]+', '(path[A-Za-z]+)'\)/g)].map(m => m[1]);
  assert.deepEqual(keys, ['pathObject', 'pathGenome', 'pathCell', 'pathPersonality']);
});
test('landing: path icons follow the theme colour', () => {
  assert.match(body('pathStep'), /currentColor/);
});
test('about: takes the video, the stages figure and "Why this registry"', () => {
  const about = body('aboutView');
  for (const part of ['introVideo()', 'living-building-stages.jpg', 'whyRegistry()']) assert.ok(about.includes(part), part);
});
