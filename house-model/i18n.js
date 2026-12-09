// Interface text [ru, en], language and theme.
const STRINGS = {
  title: 'Living House — helper',
  intro: 'Optional helper: build the house as a graph of parts and links and check whether every element has its continuous-upkeep and one-off repair loops closed.',
  name: 'Model name',
  save: 'Save', open: 'Open file', reset: 'Start over',
  saved: 'Model saved', saving: 'Saving…', readonly: 'View only',
  confirmReset: 'Click again to start from the starter house',
  steps: ['1 Body', '2 Nerves', '3 Centres and brain', '4 Networks and reserves', '5 Reaction and healing', '6 Project binding', '7 Assessment'],
  stepHelp: [
    'Foundation, walls, slabs, roof, spaces. Links: what rests on what, what adjoins what. No sizes needed.',
    'Sensors on elements, mobile sensors and their patrols, chips and links to a centre.',
    'Centres that receive signals and control actuators. DNA: allowed reactions. Constitution: priorities, limits and prohibitions.',
    'Networks: water, power, gas, air, data and repair material. Reserves that feed them.',
    'Adaptive materials and healing, devices, temporary measures, robots. What the centre controls and what they act on.',
    'If a project file (IFC, DWG, DXF) is attached to the passport, note which project element each node is. Optional.',
    'For each structural element: whether the continuous loop and the one-off repair loop are closed, and what is missing.'
  ],
  addNode: 'Add node', addLink: 'Add link', add: 'Add',
  type: 'Type', kind: 'Kind', nodeName: 'Name (optional)',
  linkType: 'Link', from: 'From', to: 'To', remove: 'Remove',
  nodes: 'Nodes', links: 'Links', none: 'Nothing yet',
  badLink: 'This link is not allowed between these nodes',
  duplicate: 'This link already exists', missingNode: 'Pick both nodes',
  dna: 'DNA', stiffen: 'Neighbour stiffening, up to %',
  constitution: 'Constitution', priorities: 'Priorities', rules: 'Rules',
  up: 'Up', limit: 'Limit', forbid: 'Prohibition', principle: 'Principle',
  sensorKind: 'Sensor', min: 'min', max: 'max', action: 'Action',
  fromTime: 'from', toTime: 'to', text: 'Text',
  file: 'Project file', ref: 'Project element (GUID, mark, sheet)',
  legendgreen: 'both loops closed', legendyellow: 'partly', legendred: 'the house does not sense it',
  green: 'closed', yellow: 'partly', red: 'not sensed',
  continuous: 'Continuous upkeep', episodic: 'One-off repair',
  loopClosed: 'closed', loopOpen: 'gap',
  cond: [
    ['A sensor observes the element or its space', 'The sensor reaches a centre', 'The Constitution has a limit for the sensor', 'The centre controls an actuator acting on the element', 'Continuous healing is present'],
    ['An integrity sensor or a mobile sensor patrol', 'The sensor reaches a centre', 'Temporary measure: prop, closed zone or neighbour stiffening', 'Repair network fed by structural material', 'The centre has a robot']
  ],
  pick: 'Click a house element on the diagram',
  passportText: 'What the passport will offer as a variant',
  notEmbeddedHint: 'The file is saved to your computer. Inside a portal passport the model is saved to the passport.',
  notModel: 'This is not a Living House model file',
  oldVersion: 'This is an old-format model file and is not supported',
  broken: 'The model file is damaged',
  portalNoAnswer: 'The portal did not answer and the passport model did not load. Reload the page.',
  loading: 'Loading the passport model…',
  layers: ['Spaces', 'Body', 'Nerves', 'Brain', 'Networks', 'Reserves', 'Organs'],
  modeGraph: 'Diagram', mode3d: '3D',
  note3d: 'A schematic house showing where each node of the graph sits. Sizes are not real. Drag to rotate, scroll to zoom, click to select a part.',
  no3d: 'The 3D view did not load',
  light: 'Light', dark: 'Dark',
  fields: {
    structureProject: 'Frame, envelope and structural calculations', supplyProject: 'Power, utilities and resources',
    minimumSensors: 'Minimum sensor set', nervousSystem: 'Nervous system and log',
    homeostasisControl: 'Homeostasis control', constitution: 'Object Constitution',
    damageScenarios: 'Damage response', selfRecovery: 'Self-recovery system'
  }
};

const params = new URLSearchParams(location.search);
// English always, unless ?lang=ru is asked for explicitly. The visitor's browser language is NOT consulted:
// a Russian-language browser must never turn the portal's face Russian (Jenia, 2026-12-09).
let lang = params.get('lang') === 'ru' ? 0 : 1;
export const getLang = () => lang;
export function setLang(value) { lang = value ? 1 : 0; document.documentElement.lang = lang ? 'en' : 'ru'; }
export const tr = key => STRINGS[key] ?? key;

let theme = null;
try { theme = localStorage.getItem('lhm-theme'); } catch { /* storage unavailable */ }
export const getTheme = () => theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
export function setTheme(value) {
  theme = value;
  document.documentElement.dataset.theme = value;
  try { localStorage.setItem('lhm-theme', value); } catch { /* storage unavailable */ }
}
