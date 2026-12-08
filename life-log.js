// Life log of a passport (spec 2026-12-08-life-log-design): one set of rules for the page and the local server;
// Supabase checks the same in lt_log_add (supabase/migrations/20261208150000_life_log.sql).
export const logKinds = ['damage', 'healing', 'inspection', 'repair', 'replacement', 'test', 'publication', 'milestone', 'correction'];

const day = '\\d{4}(-(0[1-9]|1[0-2])(-(0[1-9]|[12]\\d|3[01]))?)?';
const happenedPattern = new RegExp('^(\\.\\./' + day + '|' + day + '(/' + day + ')?)$');
const linkPattern = /^https?:\/\/\S+$/i;
const uuidPattern = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const trim = value => String(value ?? '').trim();

// { entry } with trimmed fields, or { error: 'invalid' | 'sourceRequired' }. ids: the entry ids of this passport.
export function checkEntry(input, { indexed = false, ids = new Set() } = {}) {
  const entry = {
    happened: trim(input?.happened), kind: trim(input?.kind), what: trim(input?.what), measurement: trim(input?.measurement),
    measured_by: trim(input?.measured_by), source: trim(input?.source), corrects: trim(input?.corrects) || null
  };
  const valid = happenedPattern.test(entry.happened) && logKinds.includes(entry.kind) &&
    entry.what.length >= 1 && entry.what.length <= 2000 && entry.measurement.length <= 1000 && entry.measured_by.length <= 200 &&
    entry.source.length <= 2000 && (!entry.source || linkPattern.test(entry.source)) &&
    (entry.kind === 'correction') === (entry.corrects !== null) &&
    (entry.corrects === null || (uuidPattern.test(entry.corrects) && ids.has(entry.corrects)));
  if (!valid) return { error: 'invalid' };
  if (indexed && !entry.source) return { error: 'sourceRequired' };
  return { entry };
}

// "../2020" (not later than) sorts by its end, a span by its start.
const sortKey = happened => String(happened || '').replace(/^\.\.\//, '').split('/')[0];
export function orderLog(entries) {
  return [...entries].sort((a, b) => sortKey(a.happened).localeCompare(sortKey(b.happened)) ||
    String(a.created ?? '').localeCompare(String(b.created ?? '')));
}

const jump = (id, label, text) => '<button type="button" class="link" data-action="log-jump" data-target="log-' + text(id) + '">' + label + '</button>';
const showDate = happened => String(happened).replace(/^\.\.\//, '≤ ').replace('/', ' – ');

// Entries as list items, in the given order. tr: translation by key; text: HTML escaping.
export function logRows(entries, tr, text) {
  const correctedBy = new Map(entries.filter(entry => entry.corrects).map(entry => [entry.corrects, entry.id]));
  return entries.map(entry => {
    const fixed = correctedBy.get(entry.id);
    const facts = [
      entry.measurement ? tr('logMeasurement') + ': ' + text(entry.measurement) : '',
      entry.measured_by ? tr('logMeasuredBy') + ': ' + text(entry.measured_by) : '',
      entry.source && linkPattern.test(entry.source) ? '<a href="' + text(entry.source) + '" target="_blank" rel="noopener noreferrer">' +
        tr('logSource') + '</a>' : '',
      // The portal routes by #hash, so a jump inside the log is a button handled in app.js (log-jump), not a #log- link.
      entry.corrects ? jump(entry.corrects, tr('logCorrects'), text) : '',
      fixed ? jump(fixed, tr('logCorrectedBelow'), text) : '',
      '<span class="muted">' + tr('logBy') + ' ' + text(entry.author_name) + '</span>'
    ].filter(Boolean);
    return '<li class="log-entry log-' + text(entry.kind) + (fixed ? ' corrected' : '') + '" id="log-' + text(entry.id) + '">' +
      '<span class="log-date">' + text(showDate(entry.happened)) + '</span> <span class="log-kind">' + tr('logKind_' + entry.kind) + '</span>' +
      '<p class="preline">' + text(entry.what) + '</p><p class="log-facts">' + facts.join(' · ') + '</p></li>';
  }).join('');
}

// Supabase reads (supabase-backend.js). Before the migration is run the table or the function is missing:
// the passport then simply has an empty log and nobody may mark or hand it over.
const missingTable = ['42P01', 'PGRST205'];
export function logFromResult({ data, error }) {
  if (error && missingTable.includes(error.code)) return [];
  if (error) throw new Error(error.message);
  return orderLog((data || []).map(({ id, happened, kind, what, measurement, measured_by, source, corrects, author_name, created }) =>
    ({ id, happened, kind, what, measurement, measured_by, source, corrects, author_name, created })));
}
export const adminFromResult = ({ data, error }) => !error && data === true;
