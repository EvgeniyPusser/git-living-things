// The germ scheme, version 1 — from the platform (platform/, section 4 "Germ").
// Every object’s genome is built on it: 7 germ sections, the alphabet of heredity, the level of evidence.
// The scheme will change with experience. It is read by the platform (the §4 table) and then by the passport editor
// (genome goals) and the draft genome. The fields are keys from taxonomy.js: houseFields are house project fields,
// passportFields are the general passport fields (since 2026-12-03 they include the living-thing cells, livingFields).
export const germVersion = 1;

export const germ = [
  {
    key: 'emergence', kind: 'section', anchor: 's4',
    label: 'Emergence',
    text: 'brief and site · 3D model · frame and envelope · power and resources',
    houseFields: ['projectBrief', 'spatialProject', 'structureProject', 'supplyProject'],
    passportFields: ['frame', 'body', 'networks', 'composition', 'characteristics', 'materialsChange']
  },
  {
    key: 'functioning', kind: 'section', anchor: 's4',
    label: 'Functioning',
    text: 'homeostasis map · homeostasis control · nervous system and log',
    houseFields: [],
    passportFields: ['homeostasisMap', 'homeostasisControl', 'nervousSystem', 'control', 'subsystems', 'interfaces']
  },
  {
    key: 'emergency', kind: 'section', anchor: 's4',
    label: 'Emergency',
    text: 'response to damage and destruction',
    houseFields: [],
    passportFields: ['situations', 'damageScenarios', 'conditions']
  },
  {
    key: 'regeneration', kind: 'section', anchor: 's4',
    label: 'Regeneration',
    text: 'self-recovery system',
    houseFields: [],
    passportFields: ['selfRecovery', 'recoveryPlan', 'maintenance']
  },
  {
    key: 'growth', kind: 'section', anchor: 's4',
    label: 'Growth',
    text: 'morphogenesis and reconfiguration · lifecycle',
    houseFields: [],
    passportFields: ['morphogenesis', 'lifecyclePlan', 'wishes']
  },
  {
    key: 'limit', kind: 'section', anchor: 's4',
    label: 'Limit',
    text: 'object Constitution · Constitution for relations with owners',
    houseFields: [],
    passportFields: ['constitution', 'ownerConstitution', 'rules', 'transfer']
  },
  {
    key: 'failure', kind: 'section', anchor: 's4',
    label: 'Failure',
    text: 'cascading failure · disassembly',
    houseFields: [],
    passportFields: ['damageScenarios', 'lifecyclePlan']
  },
  {
    key: 'alphabet', kind: 'alphabet', anchor: 's4',
    label: 'Alphabet of heredity',
    text: 'minimum sensor set — what is not digitised can never be inherited',
    houseFields: [],
    passportFields: ['minimumSensors', 'sensors']
  },
  {
    key: 'evidence', kind: 'evidence', anchor: 's4',
    label: 'Evidence level',
    text: 'evidence, verification and revisions',
    houseFields: [],
    passportFields: ['verificationPack', 'dataProcedure', 'sources']
  }
];
