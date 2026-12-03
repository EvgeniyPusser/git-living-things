// Переносит геном объекта с genome.living-things.org в портал (spec 2026-12-03-genome-on-portal):
// раскладывает гены по адресам (genome.js) и пишет
//   supabase/genomes/<name>.sql   — вставка в lt_genomes (Женя выполняет в Supabase → SQL Editor);
//   var/genomes/<passport>.json   — то же для локального сервера.
// Запуск: node scripts/genome-import.mjs h-01
import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { visuals, cells, paths } from '../genome.js';
import { passportFields, domains } from '../taxonomy.js';
import { steps } from '../tutorial.js';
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

// Ячейка рождения: компактные варианты возникновения из уже посчитанных воплощений (embody.py, fate.py).
// Чипы — правило Claude (предположение): чип на каждую деталь (колонна, кассета, датчик, центр, участок сети);
// после крепления отпадают чипы крепления кассет оболочки; остальные держат связи при жизни объекта.
export function buildCell(name) {
  const source = JSON.parse(readFileSync(objects[name].data, 'utf8').match(/const D = (\{.*\})/)[1]);
  const genes = Object.fromEntries(source.genes.map(gene => [gene.id, gene]));
  const valueOf = (gene, value) => {
    const option = gene.value?.options?.find(item => item[0] === value);
    if (option) return [option[1], option[2]];
    const text = value + (gene.unit ? ' ' + gene.unit : '');
    return [text, text];
  };
  return {
    object: name, grid: source.houses[0].grid,
    variants: source.houses.map(house => {
      const segments = house.networks.reduce((sum, network) => sum + network.segments.reduce((n, segment) => n + segment.paths.length, 0), 0);
      const core = {
        columns: house.columns.length, sensors: house.sensors.length,
        centres: house.centres.map(centre => ({ id: centre.id, label: [centre.ru, centre.en] })),
        networks: house.networks.map(network => ({ key: network.key, label: [network.ru, network.en] })),
        networkLength: house.metrics.network_length
      };
      const shell = { panels: house.panels.length };
      const assembly = core.columns + shell.panels + core.sensors + core.centres.length + segments;
      return {
        seed: house.seed, grid: house.grid,
        conditions: Object.entries(house.choices).filter(([id]) => genes[id]?.family === 'H1')
          .map(([id, value]) => ({ id, label: [genes[id].ru, genes[id].en], value: valueOf(genes[id], value) })),
        core, shell,
        chips: { assembly, shed: shell.panels, life: assembly - shell.panels },
        adaptations: house.regulation.map(item => ({ gene: item.gene, label: [item.ru, item.en] })),
        growth: house.growth,
        metrics: { area: house.metrics.gia, rooms: house.metrics.rooms },
        checks: house.checks.map(check => ({ id: check.id, group: check.group, ok: check.ok, label: [check.ru, check.en] })),
        constitutionOk: house.constitution_ok,
        fates: Object.fromEntries(Object.entries(house.fates).map(([key, fate]) => [key, {
          label: [fate.ru, fate.en], leaks: fate.mean.leaks, early: fate.mean.early, late: fate.mean.late, repairs: fate.mean.repairs
        }])),
        plan: {
          floors: house.floors.map(floor => ({
            mask: floor.mask, hall: floor.hall || [], stair: floor.stair || [],
            rooms: floor.rooms.map(room => ({ cells: room.cells, label: [room.ru, room.en] })),
            panels: floor.panels.map(panel => ({ id: panel.id, edges: panel.edges }))
          })),
          columns: house.columns,
          centres: house.centres.map(centre => ({ floor: centre.floor, cell: centre.cell })),
          sensors: house.sensors.filter(sensor => sensor.cell).map(sensor => ({ floor: sensor.floor, cell: sensor.cell }))
        }
      };
    })
  };
}

// Путь объекта (вкладка «Личность»): четыре множества и связи между ними.
// Паспорт → геном — из данных: у гена «из паспорта» записано поле (where). Геном → морфогенез (по семействам)
// и морфогенез → облик личности (по судьбе за 60 лет) — правило Claude, в интерфейсе так и подписано.
const morphPoints = [
  ['site', ['Участок и подключения', 'Site and connections'], ['H1']],
  ['rooms', ['Комнаты', 'Rooms'], ['H2', 'H3']],
  ['circulation', ['Холл и лестница', 'Hall and stair'], ['H3']],
  ['columns', ['Колонны каркаса', 'Frame columns'], ['H4']],
  ['cassettes', ['Сменные кассеты оболочки', 'Replaceable shell cassettes'], ['H5']],
  ['networks', ['Сети', 'Networks'], ['H6']],
  ['sensors', ['Датчики', 'Sensors'], ['H7']],
  ['centres', ['Центры управления', 'Control centres'], ['H7']],
  ['routines', ['Действия живого: диагностика, заживление, регуляция', 'Living routines: diagnosis, healing, regulation'], ['H8']],
  ['rules', ['Правила в контроллере', 'Rules in the controller'], ['H9']],
  ['registry', ['Реестр модулей и ревизий', 'Register of modules and revisions'], ['H10']],
  ['schedule', ['Расписание жизни: осмотры, замены', 'Life schedule: inspections, replacements'], ['H11']]
];
export function buildPath(name) {
  const source = JSON.parse(readFileSync(objects[name].data, 'utf8').match(/const D = (\{.*\})/)[1]);
  const houses = source.houses;
  const range = values => Math.min(...values) === Math.max(...values) ? String(Math.min(...values)) : Math.min(...values) + '–' + Math.max(...values);
  const pointOf = gene => {
    if (gene.status !== 'passport' || !gene.where) return null;
    const where = gene.where.replace(/^data\./, '');
    if (where.startsWith('claims')) return 'claims';
    return where.replace(/^details\.buildings\./, '');
  };
  const special = { claims: ['Свойства живого (заявления)', 'Living properties (claims)'], stage: ['Стадия разработки', 'Development stage'] };
  const labelOf = key => special[key] || passportFields[key] || domains.buildings.fields[key];
  const order = key => {
    const field = key === 'claims' ? 'claims' : Object.hasOwn(domains.buildings.fields, key) && !Object.hasOwn(passportFields, key) ? 'domainFields' : key;
    const index = steps.findIndex(step => step.fields.includes(field));
    return index < 0 ? 0 : index;
  };
  const genes = addressGenes(source.genes, objects[name].place);
  const keys = [...new Set(genes.map(pointOf).filter(Boolean))];
  for (const key of keys) if (!labelOf(key)) throw new Error('no label for passport point ' + key);
  const passport = keys.sort((a, b) => order(a) - order(b))
    .map(key => ({ key, label: labelOf(key), step: steps[order(key)].key }));
  const genome = Object.entries(objects[name].place).sort((a, b) => (a[1][0] === b[1][0] ? a[1][1] - b[1][1] : 0))
    .map(([key]) => ({
      key, label: source.families[key],
      morph: morphPoints.filter(point => point[2].includes(key)).map(point => point[0]),
      genes: genes.filter(gene => gene.family === key).map(gene => ({
        address: gene.address, alias: gene.alias, label: [gene.ru, gene.en], status: gene.status, passport: pointOf(gene)
      }))
    })).sort((a, b) => a.genes[0].address - b.genes[0].address);
  const sizes = {
    rooms: range(houses.map(h => h.metrics.rooms)), columns: range(houses.map(h => h.columns.length)),
    cassettes: range(houses.map(h => h.panels.length)), networks: range(houses.map(h => Math.round(h.metrics.network_length))) + ' m',
    sensors: range(houses.map(h => h.sensors.length)), centres: range(houses.map(h => h.centres.length))
  };
  const morph = morphPoints.map(([key, label]) => ({ key, label, size: sizes[key] || '' }));
  const mean = (fate, field) => houses.reduce((sum, h) => sum + h.fates[fate].mean[field], 0) / houses.length;
  const r = value => Math.round(value);
  const holds = houses.filter(h => h.constitution_ok).length;
  const adaptations = houses.reduce((sum, h) => sum + h.regulation.length, 0);
  const traits = [
    { key: 'early', label: ['Замечает протечки рано', 'Notices leaks early'], morph: ['sensors', 'centres', 'networks'],
      evidence: [r(mean('S1', 'early')) + ' из ' + r(mean('S1', 'leaks')) + ' протечек — рано; без нервной системы — ' + r(mean('S0', 'early')),
        r(mean('S1', 'early')) + ' of ' + r(mean('S1', 'leaks')) + ' leaks found early; without a nervous system — ' + r(mean('S0', 'early'))] },
    { key: 'heal', label: ['Заживает без разборки', 'Heals without taking itself apart'], morph: ['cassettes', 'routines', 'networks'],
      evidence: [r(mean('S1', 'seals')) + ' уплотнений вместо замен; кассет заменено ' + r(mean('S1', 'cassettes')) + ' (без нервной системы — ' + r(mean('S0', 'cassettes')) + ')',
        r(mean('S1', 'seals')) + ' seals renewed instead of replacements; cassettes replaced ' + r(mean('S1', 'cassettes')) + ' (without a nervous system — ' + r(mean('S0', 'cassettes')) + ')'] },
    { key: 'rules', label: ['Держит свои правила', 'Keeps its rules'], morph: ['rules', 'circulation', 'rooms'],
      evidence: ['Конституцию держат ' + holds + ' из ' + houses.length + ' воплощений', 'The Constitution holds in ' + holds + ' of ' + houses.length + ' embodiments'] },
    { key: 'memory', label: ['Помнит и передаёт историю', 'Remembers and passes on its history'], morph: ['centres', 'registry'],
      evidence: ['журнал: ' + r(mean('S1', 'log')) + ' записей за 60 лет; потерь истории при смене владельца — ' + r(mean('S1', 'history_lost')) + ' (без нервной системы — ' + r(mean('S0', 'history_lost')) + ')',
        'log: ' + r(mean('S1', 'log')) + ' entries in 60 years; history lost on a change of owner — ' + r(mean('S1', 'history_lost')) + ' (without a nervous system — ' + r(mean('S0', 'history_lost')) + ')'] },
    { key: 'adapt', label: ['Приспосабливается к месту', 'Adapts to its place'], morph: ['site', 'rooms', 'networks'],
      evidence: [adaptations + ' подстроек генома в ' + houses.length + ' воплощениях; площадь ' + range(houses.map(h => r(h.metrics.gia))) + ' м²',
        adaptations + ' adjustments of the genome in ' + houses.length + ' embodiments; area ' + range(houses.map(h => r(h.metrics.gia))) + ' m²'] },
    { key: 'grow', label: ['Растёт и перестраивается', 'Grows and rebuilds'], morph: ['cassettes', 'registry', 'schedule'],
      evidence: ['модулей роста ' + range(houses.map(h => h.growth)) + ' по воплощениям; оболочка сменная', 'growth modules ' + range(houses.map(h => h.growth)) + ' across embodiments; the shell is replaceable'] }
  ];
  return { object: name, passport, genome, morph, traits };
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
  if (cells[name]) writeFileSync(cells[name], JSON.stringify(buildCell(name)));
  if (paths[name]) writeFileSync(paths[name], JSON.stringify(buildPath(name)));
  mkdirSync('var/genomes', { recursive: true });
  writeFileSync('var/genomes/' + passport + '.json', json);
  console.log(name + ': ' + genome.genes.length + ' genes → supabase/genomes/' + name + '.sql, var/genomes/' + passport + '.json');
}
