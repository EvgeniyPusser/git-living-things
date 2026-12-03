import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { files, stamp } from '../scripts/stamp-version.mjs';

test('html: own scripts and styles get the version, external and vendor links do not', () => {
  const html = '<link rel="stylesheet" href="./styles.css"><script type="module" src="app.js"></script>' +
    '<link href="https://fonts.googleapis.com/x.css"><a href="#/guide">g</a><script src="//cdn.x/y.js"></script>';
  assert.equal(stamp(html, 'index.html', 'abc'),
    '<link rel="stylesheet" href="./styles.css?v=abc"><script type="module" src="app.js?v=abc"></script>' +
    '<link href="https://fonts.googleapis.com/x.css"><a href="#/guide">g</a><script src="//cdn.x/y.js"></script>');
});

test('js: relative static and dynamic imports get the version, CDN imports do not', () => {
  const js = "import { a } from './locale.js';\nimport { b } from \"../graph.js\";\n" +
    "const c = () => import('./supabase-backend.js');\nimport { createClient } from 'https://cdn.jsdelivr.net/npm/x/+esm';";
  assert.equal(stamp(js, 'other.js', 'abc'),
    "import { a } from './locale.js?v=abc';\nimport { b } from \"../graph.js?v=abc\";\n" +
    "const c = () => import('./supabase-backend.js?v=abc');\nimport { createClient } from 'https://cdn.jsdelivr.net/npm/x/+esm';");
});

test('app.js: the Living House helper page link gets the version', () => {
  assert.equal(stamp("'house-model/?' + params", 'app.js', 'abc'), "'house-model/?v=abc&' + params");
});

test('every module the portal imports is in the list, so no module loads twice under two URLs', () => {
  for (const name of files) {
    assert.ok(existsSync(name), name + ' exists');
    if (!name.endsWith('.js')) continue;
    const dir = name.includes('/') ? name.slice(0, name.lastIndexOf('/') + 1) : '';
    for (const [, path] of readFileSync(name, 'utf8').matchAll(/(?:\bfrom\s+|\bimport\s*\(\s*)['"](\.\.?\/[^'"]+)['"]/g)) {
      const target = new URL(path, 'file:///root/' + dir).pathname.slice('/root/'.length);
      assert.ok(files.includes(target), name + ' imports ' + target + ', which must be stamped too');
    }
  }
});

test('app.js: the platform link gets the version', () => {
  assert.equal(stamp("'platform/?' + params", 'app.js', 'abc'), "'platform/?v=abc&' + params");
});

test('html: an inline module import gets the version (platform imports ../germ.js)', () => {
  assert.equal(stamp('<script type="module">\nimport { germ } from "../germ.js";\n</script>', 'platform/index.html', 'abc'),
    '<script type="module">\nimport { germ } from "../germ.js?v=abc";\n</script>');
});
