// Draft passport text built from the house graph. The client may insert it, append it or ignore it;
// the portal never puts it into a field by itself (see applySuggestion).
import { findNode, isStructural } from './graph.js';
import { assessModel, CONTINUOUS_GAPS, EPISODIC_GAPS } from './check.js';

export const SUGGESTED_FIELDS = ['structureProject', 'supplyProject', 'minimumSensors', 'nervousSystem',
  'homeostasisControl', 'constitution', 'damageScenarios', 'selfRecovery'];

// [ru, en] labels shared with the helper UI.
export const LABELS = {
  type: {
    site: 'Site', building: 'Building', storey: 'Storey', space: 'Space',
    foundation: 'Foundation', wall: 'Wall', column: 'Column', beam: 'Beam',
    slab: 'Slab', roof: 'Roof', window: 'Window', door: 'Door', stair: 'Stair',
    sensor: 'Sensor', mobileSensor: 'Mobile sensor', chip: 'Chip', centre: 'Centre',
    network: 'Network', reserve: 'Reserve', material: 'Adaptive material',
    device: 'Device', measure: 'Temporary measure', robot: 'Robot'
  },
  kind: {
    strain: 'strain', crack: 'crack', load: 'load', tilt: 'tilt',
    integrity: 'integrity', temperature: 'temperature', humidity: 'humidity',
    co2: ['CO₂', 'CO₂'], leak: 'leak',
    water: 'water', power: 'power', gas: 'gas', air: 'air',
    repair: 'repair material', data: 'data',
    structural: 'structural material', control: 'control material',
    'thermal-conductivity': 'thermal conductivity', transparency: 'transparency',
    reflectance: 'reflectance', 'crack-healing': 'crack healing',
    'leak-sealing': 'leak sealing',
    heating: 'heating', cooling: 'cooling', ventilation: 'ventilation',
    dehumidifier: 'dehumidifier', valve: 'valve', prop: 'prop', 'closed-zone': 'closed zone'
  },
  link: {
    supports: 'rests on', adjacent: 'adjoins', contains: 'contains',
    observes: 'observes', patrols: 'patrols', transmits: 'transmits to',
    controls: 'controls', actsOn: 'acts on', serves: 'serves',
    feeds: 'feeds', heals: 'heals'
  },
  priority: { safety: 'safety', health: 'health', comfort: 'comfort', economy: 'economy' },
  gap: {
    noSensor: 'a sensor observing the element',
    notConnected: 'a link from the sensor to a centre',
    noNorm: 'a Constitution limit for this sensor',
    noActuator: 'an actuator the centre uses on the element',
    noHealing: 'continuous healing',
    noIntegritySensor: 'an integrity sensor or a mobile sensor patrol',
    episodicNotConnected: 'a link from the integrity sensor to a centre',
    noTemporaryMeasure: 'a temporary measure: prop, closed zone or neighbour stiffening',
    noRepairNetwork: 'a repair network fed by structural material stock',
    noRepairer: 'a repair robot controlled by the centre'
  },
  text: {
    missing: 'Not provided', elements: 'Structural elements',
    centres: 'Centres', priorities: 'Priorities', limit: 'Limit',
    forbid: 'Prohibition', principle: 'Principle', from: 'from', to: 'to',
    stiffen: 'Neighbour stiffening allowed by DNA: up to',
    closedLoop: 'continuous loop', healing: 'healing', fed: 'fed by'
  }
};

export const label = (group, key) => LABELS[group]?.[key] ?? String(key);

// "W-1 Wall 1", "SN-1 (strain)".
export function nodeText(node, lang) {
  if (!node) return '';
  const kind = node.kind ? ' (' + label('kind', node.kind) + ')' : '';
  return node.id + (node.name ? ' ' + node.name : kind ? '' : ' ' + label('type', node.type)) + kind;
}

export function applySuggestion(current, text, mode) {
  const value = String(current ?? '');
  if (mode === 'insert') return value.trim() ? value : text;
  return value.trim() ? value.trimEnd() + '\n\n' + text : text;
}

const GAP_FIELD = {
  noSensor: 'minimumSensors', noIntegritySensor: 'minimumSensors',
  notConnected: 'nervousSystem', episodicNotConnected: 'nervousSystem',
  noNorm: 'homeostasisControl', noActuator: 'homeostasisControl',
  noTemporaryMeasure: 'damageScenarios',
  noHealing: 'selfRecovery', noRepairNetwork: 'selfRecovery', noRepairer: 'selfRecovery'
};

export function suggestions(m, lang = 0) {
  const t = key => label('text', key);
  const node = id => findNode(m, id);
  const show = id => nodeText(node(id), lang);
  const byType = type => m.nodes.filter(item => item.type === type);
  const out = Object.fromEntries(SUGGESTED_FIELDS.map(field => [field, []]));
  const linkLine = link => show(link.from) + ' ' + label('link', link.type) + ' ' + show(link.to) + '.';
  const linksOf = (...types) => m.links.filter(link => types.includes(link.type));

  const structural = m.nodes.filter(isStructural);
  if (structural.length) out.structureProject.push(t('elements') + ': ' + structural.map(item => nodeText(item, lang)).join(', ') + '.');
  out.structureProject.push(...linksOf('supports', 'adjacent').map(linkLine));

  for (const network of byType('network')) {
    const served = linksOf('serves').filter(link => link.from === network.id).map(link => link.to);
    const feeders = linksOf('feeds').filter(link => link.to === network.id).map(link => link.from);
    out.supplyProject.push(nodeText(network, lang) + (served.length ? ': ' + label('link', 'serves') + ' ' + served.join(', ') : '') +
      (feeders.length ? '; ' + t('fed') + ': ' + feeders.join(', ') : '') + '.');
  }
  out.supplyProject.push(...byType('reserve').map(item => nodeText(item, lang) + '.'));

  out.minimumSensors.push(...linksOf('observes', 'patrols').map(linkLine));
  out.nervousSystem.push(...linksOf('transmits').map(linkLine));
  const centres = byType('centre');
  if (centres.length) out.nervousSystem.push(t('centres') + ': ' + centres.map(item => nodeText(item, lang)).join(', ') + '.');

  const assessment = assessModel(m);
  for (const item of assessment.filter(entry => entry.continuous.closed)) {
    const watchers = linksOf('observes').filter(link => link.to === item.id).map(link => link.from);
    const actors = linksOf('actsOn').filter(link => link.to === item.id && node(link.from)?.type !== 'measure').map(link => link.from);
    const bosses = linksOf('controls').filter(link => actors.includes(link.to)).map(link => link.from);
    const healers = linksOf('heals').filter(link => link.to === item.id).map(link => link.from);
    out.homeostasisControl.push(show(item.id) + ', ' + t('closedLoop') + ': ' +
      [watchers, [...new Set(bosses)], actors].map(ids => ids.join(', ')).filter(Boolean).join(' → ') +
      (healers.length ? '; ' + t('healing') + ': ' + healers.join(', ') : '') + '.');
  }

  const c = m.constitution;
  out.constitution.push(t('priorities') + ': ' + c.priorities.map(key => label('priority', key)).join(' → ') + '.');
  for (const rule of c.rules) {
    if (rule.kind === 'limit') out.constitution.push(t('limit') + ' ' + label('kind', rule.sensorKind) + ': ' + rule.min + '…' + rule.max + '.');
    if (rule.kind === 'forbid') out.constitution.push(t('forbid') + ': ' + rule.action + ' ' + t('from') + ' ' + rule.from + ' ' + t('to') + ' ' + rule.to + '.');
    if (rule.kind === 'principle') out.constitution.push(t('principle') + ': ' + rule.text);
  }

  out.damageScenarios.push(...linksOf('actsOn').filter(link => node(link.from)?.type === 'measure').map(linkLine));
  if (Number(m.dna?.stiffenMaxPercent) > 0) out.damageScenarios.push(t('stiffen') + ' ' + m.dna.stiffenMaxPercent + ' %.');

  out.selfRecovery.push(...linksOf('heals').map(linkLine));
  out.selfRecovery.push(...linksOf('controls').filter(link => node(link.to)?.type === 'robot').map(linkLine));

  // Gaps: only the first missing condition of each loop (the root cause), grouped by condition.
  const gaps = {};
  const firstGap = (flags, codes) => codes[['a', 'b', 'c', 'd', 'e'].findIndex(key => !flags[key])];
  for (const item of assessment) {
    for (const gap of [firstGap(item.continuous, CONTINUOUS_GAPS), firstGap(item.episodic, EPISODIC_GAPS)]) {
      if (gap) (gaps[gap] ||= []).push(item.id);
    }
  }
  for (const [gap, ids] of Object.entries(gaps)) out[GAP_FIELD[gap]].push(t('missing') + ': ' + label('gap', gap) + ' — ' + ids.join(', ') + '.');

  return Object.fromEntries(Object.entries(out).filter(([, lines]) => lines.length).map(([field, lines]) => [field, lines.join('\n')]));
}
