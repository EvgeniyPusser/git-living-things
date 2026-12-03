// Геном на портале (spec 2026-12-03-genome-on-portal): общая формула для всех объектов — разделы зародыша (germ.js),
// у каждого своя тысяча адресов, как места на хромосоме; внутри — семейства по сотне адресов, в них гены по порядку.
// Свободные адреса — для новых генов в течение жизни. Модуль общий для браузера, локального сервера и импорта.
import { germ } from './germ.js';

export const sectionBase = Object.fromEntries(germ.map((section, index) => [section.key, (index + 1) * 1000]));

// place: { familyKey: [sectionKey, blockNumber] } — семейство H7 в разделе functioning, сотня 1 → адреса 2101…
export function addressGenes(genes, place) {
  const next = {};
  return genes.map(gene => {
    const [section, block] = place[gene.family];
    const start = sectionBase[section] + block * 100;
    next[gene.family] = (next[gene.family] ?? start) + 1;
    const { id, ...rest } = gene;
    return { address: next[gene.family], alias: id, ...rest };
  });
}

// Все 9 разделов (пустые тоже — видно, чего геному не хватает) → семейства по адресу → гены по адресу.
export function layoutGenome({ families, place, genes }) {
  return germ.map(section => ({
    section: section.key,
    base: sectionBase[section.key],
    families: Object.entries(place).filter(([, [key]]) => key === section.key)
      .map(([key, [, block]]) => ({
        key, label: families[key], base: sectionBase[section.key] + block * 100,
        genes: genes.filter(gene => gene.family === key).sort((a, b) => a.address - b.address)
      }))
      .sort((a, b) => a.base - b.base)
  }));
}

// Значение гена текстом: число или текст, варианты «a / b», диапазон «min … max».
export function geneValue(gene, language) {
  const { value, unit } = gene;
  const withUnit = text => unit ? text + ' ' + unit : text;
  if (value === null || value === undefined || value === '') return '—';
  if (Array.isArray(value?.options)) return value.options.map(option => option[language + 1]).join(' / ');
  if (typeof value === 'object' && 'min' in value) return withUnit(value.min + ' … ' + value.max);
  return withUnit(String(value));
}

// Визуализации геномов внутри портала (карта генома, воплощение, судьба): объект → путь к странице.
// Страница копируется из living-things-genome скриптом scripts/genome-import.mjs.
export const visuals = { 'h-01': 'genome/houses/h-01/' };
// Ячейка рождения: варианты возникновения объекта из генома (spec 2026-12-03-birth-cell).
export const cells = { 'h-01': 'genome/houses/h-01/cell.json' };
// Путь объекта, четыре множества: паспорт → геном → морфогенез → облик личности (вкладка «Личность»).
export const paths = { 'h-01': 'genome/houses/h-01/path.json' };

// Кратко для таблицы паспорта: первая фраза, не длиннее 160 знаков; пусто — «—».
export function shortText(value) {
  const textValue = String(value ?? '').trim();
  if (!textValue) return '—';
  const sentence = textValue.split(/(?<=[.!?;])\s|\n/)[0];
  return sentence.length > 160 ? sentence.slice(0, 159).trimEnd() + '…' : sentence;
}
