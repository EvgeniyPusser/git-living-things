// The gap this closes: on 2026-12-09 a bad edit left app.js with an unterminated string.
// Every test still passed, because the tests read app.js as text and nothing ever parsed it.
// The portal was broken in the browser. Here every script we ship is parsed.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const skip = new Set(['node_modules', 'var', '.git', 'docs', 'assets', 'tests']);

function walk(dir, ext, found = []) {
  for (const name of readdirSync(dir)) {
    if (skip.has(name)) continue;
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path, ext, found);
    else if (ext.some(e => name.endsWith(e))) found.push(path);
  }
  return found;
}

test('every script we ship parses as JavaScript', () => {
  const scripts = walk(root, ['.js', '.mjs']);
  assert.ok(scripts.length >= 20, 'expected to find the portal scripts, found ' + scripts.length);
  const broken = [];
  for (const path of scripts) {
    try {
      execFileSync(process.execPath, ['--check', path], { stdio: 'pipe' });
    } catch (error) {
      broken.push(relative(root, path) + ': ' + String(error.stderr).split('\n').slice(0, 3).join(' '));
    }
  }
  assert.deepEqual(broken, [], 'these files do not parse:\n' + broken.join('\n'));
});

test('every script inside a page parses as JavaScript', () => {
  const pages = walk(root, ['.html']);
  const broken = [];
  for (const page of pages) {
    const html = readFileSync(page, 'utf8');
    const blocks = html.match(/<script\b(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi) || [];
    for (const [index, block] of blocks.entries()) {
      const code = block.replace(/^<script\b[^>]*>/i, '').replace(/<\/script>$/i, '');
      if (!code.trim()) continue;
      try {
        // the page scripts are modules or plain scripts; --check accepts both as input
        execFileSync(process.execPath, ['--input-type=module', '--check'], { input: code, stdio: 'pipe' });
      } catch (error) {
        broken.push(relative(root, page) + ' block ' + (index + 1) + ': '
          + String(error.stderr).split('\n').slice(0, 3).join(' '));
      }
    }
  }
  assert.deepEqual(broken, [], 'these page scripts do not parse:\n' + broken.join('\n'));
});
