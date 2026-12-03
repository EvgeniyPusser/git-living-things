// Checks living-thing function cards (docs/atlas/...): six sections in order,
// and every number in sections 1, 2, 4, 5, 6 has a source link, the mark [INVENTED] or, for an open question, [OPEN].
// Section 3 (gene → cell → persona) is exempt: gene addresses are numbers by design.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

export const SECTIONS = [
  '## 1. Living analogue',
  '## 2. Human work replaced',
  '## 3. Property of the new object',
  '## 4. What exists today',
  '## 5. What we invent',
  '## 6. Challenge to inventors',
];

const CHECKED = new Set([1, 2, 4, 5, 6]);

export function checkCard(markdown) {
  const problems = [];
  const lines = markdown.split(/\r?\n/);
  const found = SECTIONS.map(h => lines.findIndex(l => l.trim() === h));
  found.forEach((idx, i) => { if (idx < 0) problems.push(`missing section ${i + 1}`); });
  const present = found.filter(i => i >= 0);
  if (present.some((v, i) => i > 0 && v < present[i - 1])) problems.push('sections out of order');

  let section = 0;
  for (const raw of lines) {
    const line = raw.trim();
    const h = SECTIONS.indexOf(line);
    if (h >= 0) { section = h + 1; continue; }
    if (!CHECKED.has(section) || line.startsWith('#')) continue;
    const text = line.replace(/^(\d+\.|[-*>|])\s*/, '').replace(/\b[A-Z]{1,3}-\d+\b/g, '');
    if (!/\d/.test(text)) continue;
    if (/https?:\/\//.test(line) || line.includes('[INVENTED') || line.includes('[OPEN')) continue;
    problems.push(`unsourced number: ${line}`);
  }
  return problems;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const dir = process.argv[2];
  if (!dir) { console.error('usage: node scripts/check-cards.mjs <dir>'); process.exit(2); }
  let bad = 0;
  for (const f of readdirSync(dir).filter(f => f.endsWith('.md'))) {
    const problems = checkCard(readFileSync(join(dir, f), 'utf8'));
    if (problems.length) { bad++; console.log(`${f}:`); problems.forEach(p => console.log('  ' + p)); }
    else console.log(`${f}: ok`);
  }
  process.exit(bad ? 1 : 0);
}
