// Steps of the passport tutorial (spec 2026-12-03-passport-tutorial): the author fills the living-thing cells with
// their own knowledge, step by step, in germ order (germ.js). Fields are passportFields keys; the special ones are specialFields (form groups and choices).
// The examples are hints only, taken from different areas; the interface marks them as examples.
export const specialFields = ['title', 'type', 'level', 'stage', 'domains', 'domainFields', 'claims', 'relations', 'files', 'visibility'];

export const steps = [
  {
    key: 'about',
    label: 'About the object',
    question: 'What is the object, who made it, and which field does it belong to?',
    examples: [],
    fields: ['title', 'author', 'organization', 'description', 'type', 'level', 'stage', 'domains']
  },
  {
    key: 'body',
    label: 'Body',
    question: 'What is your object made of: frame, envelope, materials, networks? And how do its materials change over time?',
    examples: [
      'House: glulam frame, replaceable wall cassettes; the timber takes up moisture at the joints.',
      'Bridge: concrete beams on piers; the concrete cracks and carbonates, the rebar corrodes.',
      'Robot: aluminium body, joint actuators, battery; the gripper rubber hardens and cracks.'
    ],
    fields: ['frame', 'body', 'composition', 'characteristics', 'networks', 'materialsChange', 'domainFields']
  },
  {
    key: 'life',
    label: 'Life',
    question: 'What must your object keep constant? What does it sense, how does it know its own state, and who controls it — a person, a program, AI?',
    examples: [
      'A house keeps its walls dry and rooms warm: moisture sensors in the joints, a controller turns on ventilation.',
      'A car keeps its battery temperature: sensors, a cooling pump, software adjusts the charging power.',
      'A robot keeps its balance: a gyroscope and force sensors in the legs, a neural network picks the next step.'
    ],
    fields: ['homeostasisMap', 'homeostasisControl', 'sensors', 'minimumSensors', 'nervousSystem', 'control', 'subsystems', 'interfaces']
  },
  {
    key: 'situations',
    label: 'What can happen',
    question: 'What can happen to your object during its life? Which damage and failures are possible, and what happens if one failure drags others along?',
    examples: [
      'House: a roof leak, an earthquake, a kitchen fire, occupants block the ventilation.',
      'Aircraft: a bird strike, wing icing, loss of one engine.',
      'Road: overloaded trucks, freeze–thaw cycles, a downpour washing out the embankment.'
    ],
    fields: ['situations', 'damageScenarios', 'conditions']
  },
  {
    key: 'healing',
    label: 'Healing',
    question: 'What breaks in your object, and how could it heal itself? What needs regular repair and service?',
    examples: [
      'House: a sensor finds a wet joint, the house orders a new cassette, the crew swaps it in a day.',
      'Concrete: capsules with bacteria fill cracks with limestone.',
      'Robot: shifts the load to healthy joints and drives itself to the swap station.'
    ],
    fields: ['selfRecovery', 'recoveryPlan', 'maintenance']
  },
  {
    key: 'growth',
    label: 'Growth and fate',
    question: 'How does your object develop and change shape, how does it age, and how does its life end? What would you like it to do that is not possible yet?',
    examples: [
      'House: adds a room when the family grows; after 60 years it is taken apart into modules for other houses.',
      'Car: updates its software and parts; the battery gets a second life as storage.',
      'Wanted: a wall that grows a new insulation layer by itself — no such material exists yet.'
    ],
    fields: ['morphogenesis', 'lifecyclePlan', 'wishes']
  },
  {
    key: 'rules',
    label: 'Rules',
    question: 'What may your object do on its own, and what not? How does it deal with its owners, people nearby and its surroundings?',
    examples: [
      'A house turns on ventilation by itself, but never opens the doors without the owner.',
      'A robot stops when a person is near and asks the operator.',
      'A road reports a crack to the city, but the road service schedules the repair.'
    ],
    fields: ['constitution', 'ownerConstitution', 'ownerInterface', 'environmentInterface', 'rules', 'transfer']
  },
  {
    key: 'evidence',
    label: 'Living properties and evidence',
    question: 'Which properties of a living thing does your object have, and what supports it: an idea, a calculation, a test or real operation?',
    examples: [
      'Self-diagnosis: moisture sensors found 3 of 3 wet joints in a test (experiment).',
      'Recovery: a model shows that a cassette swap takes 6 hours (simulation).'
    ],
    fields: ['claims', 'verificationPack', 'dataProcedure', 'sources', 'license', 'changes', 'relations', 'files']
  },
  {
    key: 'save',
    label: 'Save',
    question: 'Who can see the passport: only you or everyone? Save a draft or publish.',
    examples: [],
    fields: ['visibility']
  }
];
