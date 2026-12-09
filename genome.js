// The genome on the portal (spec 2026-12-03-genome-on-portal): one formula for every object — the germ sections (germ.js),
// each with a thousand addresses of its own, like places on a chromosome; inside, families of a hundred addresses, and genes in order.
// Free addresses are for new genes acquired during a life. This module is shared by the browser, the local server and the import.
import { germ } from './germ.js';
import { passportFields, domains, livingFields, properties } from './taxonomy.js';
import { steps } from './tutorial.js';

export const sectionBase = Object.fromEntries(germ.map((section, index) => [section.key, (index + 1) * 1000]));

// place: { familyKey: [sectionKey, blockNumber, blockSize = 100] } — family H7 in section functioning, hundred 1 → addresses 2101…
export function addressGenes(genes, place) {
  const next = {};
  return genes.map(gene => {
    const [section, block, size = 100] = place[gene.family];
    const start = sectionBase[section] + block * size;
    next[gene.family] = (next[gene.family] ?? start) + 1;
    const { id, ...rest } = gene;
    return { address: next[gene.family], alias: id, ...rest };
  });
}

// All 9 sections (the empty ones too, so what the genome is missing can be seen) → families by address → genes by address.
export function layoutGenome({ families, place, genes }) {
  return germ.map(section => ({
    section: section.key,
    base: sectionBase[section.key],
    families: Object.entries(place).filter(([, [key]]) => key === section.key)
      .map(([key, [, block, size = 100]]) => ({
        key, label: families[key], base: sectionBase[section.key] + block * size,
        genes: genes.filter(gene => gene.family === key).sort((a, b) => a.address - b.address)
      }))
      .sort((a, b) => a.base - b.base)
  }));
}

// A gene value as text: a number or a phrase, options as "a / b", a range as "min … max".
export function geneValue(gene, language) {
  const { value, unit } = gene;
  const withUnit = text => unit ? text + ' ' + unit : text;
  if (value === null || value === undefined || value === '') return '—';
  if (Array.isArray(value?.options)) return value.options.map(option => option[1]).join(' / ');
  if (typeof value === 'object' && 'min' in value) return withUnit(value.min + ' … ' + value.max);
  return withUnit(String(value));
}

// Genome visualisations inside the portal (genome map, embodiment, fate): object → path to its page.
// The page is copied over from living-things-genome by scripts/genome-import.mjs.
export const visuals = { 'h-01': 'genome/houses/h-01/' };
// The birth cell: the ways an object can come into being out of its genome (spec 2026-12-03-birth-cell).
export const cells = { 'h-01': 'genome/houses/h-01/cell.json' };
// The path of the object, four sets: passport → genome → morphogenesis → appearance of the personality (the Personality tab).
export const paths = { 'h-01': 'genome/houses/h-01/path.json' };

// Short form for the passport table: the first sentence, at most 160 characters; empty becomes a dash.
export function shortText(value) {
  const textValue = String(value ?? '').trim();
  if (!textValue) return '—';
  const sentence = textValue.split(/(?<=[.!?;])\s|\n/)[0];
  return sentence.length > 160 ? sentence.slice(0, 159).trimEnd() + '…' : sentence;
}

// A draft genome out of a passport, for any kind of object (Jenia, 2026-12-03). The same one formula:
// germ section → family = passport cell → genes in order. One sentence of an answer is one gene; a number with a unit is
// the gene value; an empty cell is a gene marked unknown, so what is missing can be seen. Later the owner and we
// work it up into a real genome (value ranges, norms, acceptance).
const stepSection = { body: 'emergence', life: 'functioning', situations: 'emergency', healing: 'regeneration', growth: 'growth', rules: 'limit', evidence: 'evidence' };
const claimSection = { recovery: 'regeneration', diagnosis: 'functioning', regulation: 'functioning', preservation: 'limit', adaptation: 'growth', inheritance: 'growth' };
const skipped = ['license', 'changes', 'relations', 'files', 'claims', 'domainFields'];
const unitPattern = /(-?\d+(?:[.,]\d+)?)\s*(km\/h|kWh|kW|kPa|MPa|kN|mm|cm|km|m²|m|kg|°C|%|W|V|A|ms|min|s|h|years?|days?|t)?(?![\p{L}\d])/u;
// "between 15 and 35 °C", "15–35 °C" — the value range of a gene (as in a genome: ranges, not points).
const rangePattern = /(-?\d+(?:[.,]\d+)?)\s*(?:–|—|-|\.\.\.|…|to|and)\s*(-?\d+(?:[.,]\d+)?)\s*(km\/h|kWh|kW|kPa|MPa|kN|mm|cm|km|m²|m|kg|°C|%|W|V|A|ms|min|s|h|years?|days?|t)?(?![\p{L}\d])/u;
function geneNumber(part) {
  const range = rangePattern.exec(part);
  if (range) return { value: { min: Number(range[1].replace(',', '.')), max: Number(range[2].replace(',', '.')) }, unit: range[3] || '' };
  const number = unitPattern.exec(part);
  return number ? { value: Number(number[1].replace(',', '.')), unit: number[2] || '' } : { value: null, unit: '' };
}
export function sentences(textValue) {
  return String(textValue ?? '').split(/(?<=[.!?])\s+|;\s*|\n+/).map(part => part.trim().replace(/[.;]$/, '')).filter(part => part.length >= 3);
}
function draftFamilies(passport) {
  const living = key => passport[key] || passport.details?.buildings?.[key] || '';
  const families = [];
  const sectionOf = (key, step) => germ.find(section => section.passportFields.includes(key) || section.houseFields.includes(key))?.key || stepSection[step];
  for (const step of steps.filter(item => stepSection[item.key])) {
    for (const key of step.fields) {
      if (key === 'domainFields') {
        for (const domain of passport.domains || []) for (const [field, label] of Object.entries(domains[domain]?.fields || {})) {
          if (Object.hasOwn(passportFields, field)) continue;
          families.push({ key: 'detail.' + domain + '.' + field, label, section: sectionOf(field, step.key), text: passport.details?.[domain]?.[field] });
        }
      } else if (key === 'claims') {
        (passport.claims || []).forEach((claim, index) => {
          const label = properties[claim.property] || 'Living property';
          families.push({ key: 'claim.' + (index + 1), label, section: claimSection[claim.property] || 'functioning',
            text: [claim.mechanism, claim.effect, claim.limits, claim.feedback, claim.role].filter(Boolean).join('. ') });
          families.push({ key: 'claim.' + (index + 1) + '.proof', label: label + ': evidence', section: 'evidence', text: claim.proof });
        });
      } else if (!skipped.includes(key) && Object.hasOwn(passportFields, key)) {
        families.push({ key, label: passportFields[key], section: sectionOf(key, step.key), text: Object.hasOwn(livingFields, key) ? living(key) : passport[key] });
      }
    }
  }
  return families;
}
export function draftGenome(passport) {
  const families = draftFamilies(passport);
  const place = {};
  for (const section of germ) {
    const own = families.filter(family => family.section === section.key);
    const size = own.length <= 9 ? 100 : Math.floor(1000 / (own.length + 1) / 10) * 10;
    own.forEach((family, index) => { place[family.key] = [section.key, index + 1, size]; });
  }
  const genes = families.flatMap(family => {
    const size = place[family.key][2];
    const parts = sentences(family.text).slice(0, size - 1);
    if (!parts.length) return [{ id: family.key + '.0', family: family.key, ru: family.label, en: family.label, value: null, unit: '', status: 'unknown', passport: family.key }];
    return parts.map((part, index) => ({ id: family.key + '.' + (index + 1), family: family.key, ru: part, en: part, ...geneNumber(part),
      status: 'passport', passport: family.key }));
  });
  return { object: 'draft', families: Object.fromEntries(families.map(family => [family.key, family.label])), place, genes: addressGenes(genes, place) };
}
// Path map for a draft genome: so far only passport → genome (morphogenesis and appearance come once the genome is worked up).
export function draftPath(passport) {
  const genome = draftGenome(passport);
  const layout = layoutGenome(genome);
  return {
    object: 'draft',
    passport: layout.flatMap(section => section.families).map(family => ({ key: family.key, label: family.label })),
    genome: layout.flatMap(section => section.families).map(family => ({
      key: family.key, label: family.label, morph: [],
      genes: family.genes.map(gene => ({ address: gene.address, alias: gene.alias, label: gene.en || gene.ru, status: gene.status,
        passport: gene.status === 'passport' ? gene.passport : null }))
    })),
    morph: [], traits: []
  };
}
