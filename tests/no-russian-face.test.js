// Jenia, 2026-12-09: the face of this project must be English and nothing else, anywhere.
// Nothing a visitor meets may be in another language: not the page language, not the tags
// search engines and link previews read, and never the visitor's own browser language.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const skip = new Set(['node_modules', 'var', '.git', 'docs', 'assets', 'supabase', 'research']);
// written as escapes so this file holds no Cyrillic of its own
const cyrillic = /[\u0400-\u04FF]/;   // written as escapes, so this file holds no Cyrillic itself

function walk(dir, ext, found = []) {
  for (const name of readdirSync(dir)) {
    if (skip.has(name)) continue;
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path, ext, found);
    else if (name.endsWith(ext)) found.push(path);
  }
  return found;
}
const pages = walk(root, '.html');
const scripts = walk(root, '.js');
const relative = path => path.slice(root.length).replace(/\\/g, '/');

test('every page is declared English, whatever the button later switches to', () => {
  assert.ok(pages.length >= 8, 'expected to find the portal pages, found ' + pages.length);
  for (const page of pages) {
    const html = readFileSync(page, 'utf8');
    const match = html.match(/<html[^>]*\slang="([^"]*)"/i);
    assert.ok(match, relative(page) + ': no lang attribute on <html>');
    assert.equal(match[1], 'en', relative(page) + ': <html lang> must be en');
  }
});

test('nothing a search engine or a link preview reads is Russian', () => {
  const heads = /<title>[^<]*<\/title>|<meta[^>]*(?:name="(?:description|keywords|twitter:[^"]*)"|property="og:[^"]*")[^>]*>/gi;
  for (const page of pages) {
    for (const tag of readFileSync(page, 'utf8').match(heads) || []) {
      assert.ok(!cyrillic.test(tag), relative(page) + ': Russian in a tag read by search engines and previews — ' + tag.trim());
    }
  }
});

test('the visitor’s browser language never chooses Russian for them', () => {
  for (const script of scripts) {
    const code = readFileSync(script, 'utf8');
    for (const line of code.split('\n')) {
      if (!line.includes('navigator.language') && !line.includes('navigator.languages')) continue;
      assert.ok(!/['"]ru['"]/.test(line),
        relative(script) + ': the browser language must not pick Russian — ' + line.trim());
    }
  }
});

test('noscript, the only text shown before the app starts, is English', () => {
  for (const page of pages) {
    for (const tag of readFileSync(page, 'utf8').match(/<noscript>[\s\S]*?<\/noscript>/gi) || []) {
      assert.ok(!cyrillic.test(tag), relative(page) + ': Russian in <noscript> — ' + tag.trim());
    }
  }
});
