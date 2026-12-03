// Переносит геном объекта с genome.living-things.org в портал (spec 2026-12-03-genome-on-portal):
// раскладывает гены по адресам (genome.js) и пишет
//   supabase/genomes/<name>.sql   — вставка в lt_genomes (Женя выполняет в Supabase → SQL Editor);
//   var/genomes/<passport>.json   — то же для локального сервера.
// Запуск: node scripts/genome-import.mjs h-01
import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { visuals } from '../genome.js';
import { addressGenes } from '../genome.js';

// Где стоят семейства: раздел зародыша и сотня внутри него (одобрено Женей 2026-12-03).
export const objects = {
  'h-01': {
    data: '../living-things-genome/houses/h-01/data.js',
    passport: '1b9cae28-9df7-45bd-b57a-645e5a733876',
    // Воплощения и судьба (расчёты) пока на genome.living-things.org — это уже ячейка рождения, следующий этап.
    calculations: 'https://genome.living-things.org/houses/h-01/',
    place: {
      H1: ['emergence', 1], H2: ['emergence', 2], H3: ['emergence', 3], H4: ['emergence', 4], H5: ['emergence', 5],
      H6: ['emergence', 6], H7: ['functioning', 1], H8: ['functioning', 2], H10: ['growth', 1], H11: ['growth', 2],
      H9: ['limit', 1]
    }
  }
};

// Страницы генома без паспорта на портале: только копия визуализации по скрытой ссылке, закрыта от поисковиков.
// A58 — для проф. Schlangen (решение Жени 2026-12-03); паспорт A58 на портале — потом.
export const standalone = {
  a58: { source: '../living-things-genome/roads/a58', folder: 'genome/roads/a58/' }
};
function copyStandalone(name) {
  const { source, folder } = standalone[name];
  mkdirSync(folder, { recursive: true });
  const page = readFileSync(source + '/index.html', 'utf8').replace('<meta name="viewport" content="width=device-width, initial-scale=1">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">\n<meta name="robots" content="noindex, nofollow">');
  if (!page.includes('noindex')) throw new Error('robots meta not added');
  writeFileSync(folder + 'index.html', page);
  copyFileSync(source + '/data.js', folder + 'data.js');
  console.log(name + ': page → ' + folder);
}

export function buildGenome(name) {
  const object = objects[name];
  const source = JSON.parse(readFileSync(object.data, 'utf8').match(/const D = (\{.*\})/)[1]);
  return {
    object: name, calculations: object.calculations, families: source.families, place: object.place, sources: source.sources,
    genes: addressGenes(source.genes, object.place)
  };
}

if (process.argv[1]?.endsWith('genome-import.mjs') && Object.hasOwn(standalone, process.argv[2])) copyStandalone(process.argv[2]);
else if (process.argv[1]?.endsWith('genome-import.mjs')) {
  const name = process.argv[2] || 'h-01';
  const { passport } = objects[name];
  const genome = buildGenome(name);
  const json = JSON.stringify(genome);
  if (json.includes('$genome$')) throw new Error('dollar tag inside the data');
  writeFileSync('supabase/genomes/' + name + '.sql',
    '-- Геном ' + name + ': ' + genome.genes.length + ' генов. Выполнить в Supabase → SQL Editor после миграции 20261203120000_genomes.sql.\n' +
    '-- Повторный запуск обновляет гены и не трогает состояние и замечания.\n' +
    "insert into public.lt_genomes (passport, state, data) values ('" + passport + "', 'discussion', $genome$" + json + '$genome$::jsonb)\n' +
    'on conflict (passport) do update set data = excluded.data, updated = now();\n');
  // The visualisation page goes into the portal: language from ?lang or the portal's own setting, light theme by default,
  // no link to the road genome (it is not in the portal).
  const folder = visuals[name];
  mkdirSync(folder, { recursive: true });
  const source = dirname(objects[name].data);
  const page = readFileSync(source + '/index.html', 'utf8')
    .replace('let RU = localStorage.getItem("lt-lang") === "ru";',
      'let RU = (new URLSearchParams(location.search).get("lang") || localStorage.getItem("lt-language") || localStorage.getItem("lt-lang")) === "ru";')
    .replace('let THEME = localStorage.getItem("lt-theme") || "dark";', 'let THEME = localStorage.getItem("lt-theme") || "light";')
    .replace(/\n\s*<a href="\.\.\/\.\.\/roads\/a58\/"[^\n]*<\/a>/, '');
  if (/roads\/a58/.test(page) || !page.includes('get("lang")')) throw new Error('visualisation page did not patch');
  writeFileSync(folder + 'index.html', page);
  copyFileSync(source + '/data.js', folder + 'data.js');
  mkdirSync('var/genomes', { recursive: true });
  writeFileSync('var/genomes/' + passport + '.json', json);
  console.log(name + ': ' + genome.genes.length + ' genes → supabase/genomes/' + name + '.sql, var/genomes/' + passport + '.json');
}
