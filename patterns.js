// Patterns of living objects, version 1 (docs/patterns/patterns-v1.md, 9 December 2026).
// A genome section here is a TASK, not a part of a device. Under the task stand the solutions,
// one line per object, from any industry — that is what makes objects from different fields comparable.
// Models: Christopher Alexander, A Pattern Language (253 patterns, 1977), and Jamie Davies,
// Lydia Glykofrydis, Alistair Younger, A pattern language for synthetic morphogenesis
// (82 rows out of 63 papers, Frontiers in Cell and Developmental Biology, 10.3389/fcell.2026.1953278).
// Every solution carries six fields, all of them filled. [OPEN] means it is not in the publications,
// [INVENTED] means our own idea with nothing built and nothing measured.
// The organ is the address of the solution: one of the nine organs of docs/object-frame.md §3.
export const patternsVersion = 1;
export const patternsDate = '2026-12-09';

// The objects of the first pass. Four from the Index, plus our own wall.
export const patternObjects = {
  VUB: { label: 'VUB', title: 'Soft robotic hand', place: 'Brussels', passport: 'vub-soft-hand' },
  BAS: { label: 'BAS', title: 'Basilisk wall', place: 'Rijen', passport: 'basilisk-rijen' },
  A58: { label: 'A58', title: 'Self-healing asphalt road', place: 'Netherlands', passport: 'a58-road' },
  ESA: { label: 'ESA', title: 'CompPair Cassandra panel', place: 'space', passport: 'comppair-cassandra' },
  'F-01': { label: 'F-01', title: 'Our facade panel for house H-01', place: 'nothing built', ours: true }
};

// The nine organs of docs/object-frame.md §3, in its order. An organ is the address of a solution:
// the same nine for a house, a road, a composite and a robot, which is what lets objects be compared.
export const patternOrgans = ['body and skeleton', 'senses', 'nerves', 'brain', 'blood and metabolism',
  'immunity and healing', 'memory and genes', 'growth', 'movement'];

// The six fields of a solution, in the order the table shows them.
export const patternFields = [
  ['skill', 'what the object does, in one line'],
  ['threshold', 'the number at which it happens; [OPEN] if it is not published'],
  ['decides', 'who or what starts the action: a lab, a contractor, a road service, water, the material itself'],
  ['proof', 'experiment / in service / model / author’s word / invented'],
  ['organ', 'one of the nine organs, the address of the solution'],
  ['source', 'the passport field, or our file plus the publication']
];

export const patterns = [
  {
    key: 'notice', number: 1, title: 'NOTICE THE DAMAGE',
    note: 'Before anything heals, something has to find the damage and say where it is.',
    open: 'Not in the publications: for ESA, whether anything acts on the sensors automatically; for BAS, the inspection numbers.',
    solutions: [
      {
        object: 'ESA', organ: 'senses', proof: 'experiment',
        skill: 'Optical fibre sensors woven into the fibres locate the damage',
        threshold: 'number of sensors not published',
        decides: 'the sensors locate it; who acts on them is [OPEN]',
        source: 'index/comppair §3, §4 [E]'
      },
      {
        object: 'A58', organ: 'senses', proof: 'experiment (cores) + in service',
        skill: 'Cores drilled out of the section, plus inspection by specialists; no permanent sensors in the section are described',
        threshold: 'loss of stiffness, in %',
        decides: 'the road service and TU Delft, from inspection',
        source: 'index/a58 §4 gene Senses/body/1, [L] ch. 7'
      },
      {
        object: 'BAS', organ: 'senses', proof: 'author’s word',
        skill: 'Inspection of the wall and testing of samples in the lab',
        threshold: 'numbers not published',
        decides: 'the contractor (Heijmans), from inspection',
        source: 'index/basilisk §5'
      },
      {
        object: 'VUB', organ: 'senses', proof: 'experiment',
        skill: 'A person finds the damage: the hand is driven open-loop, and feedback is listed by the authors as future work',
        threshold: '—',
        decides: 'the lab, at inspection',
        source: 'index/vub §4 Senses/body/1, [R]'
      },
      {
        object: 'F-01', organ: 'senses', proof: 'invented',
        skill: 'A strain chip every 0.25 m² of panel finds an opening crack; wear chips measure surface thickness and gloss; humidity chips find a damp spot',
        threshold: 'crack within 1 h; damp spot within 6 h',
        decides: 'the panel’s own node, from its chips',
        source: 'atlas/wall-f01 self-healing §5, self-repainting §5, living-surface §5 [INVENTED]'
      }
    ]
  },
  {
    key: 'close', number: 2, title: 'CLOSE THE CRACK',
    note: 'The same task, five different pieces of hardware.',
    solutions: [
      {
        object: 'VUB', organ: 'immunity and healing', proof: 'experiment',
        skill: 'Diels–Alder bonds re-form; cut faces pressed together hold again',
        threshold: '25 °C, pressed 3 s; holds air after 30 s (across), 2 h (along), 16 h (thin wall), 7 days (finger cut in half)',
        decides: 'starts by itself on contact',
        source: 'index/vub §4 Healing/behaviour/1–6 [R]'
      },
      {
        object: 'BAS', organ: 'immunity and healing', proof: 'experiment (material); author’s word for the wall',
        skill: 'Bacteria wake up in water and close the crack with limestone',
        threshold: 'in the lab, cracks up to 0.46 mm in 100 days under water; in the wall itself [OPEN]',
        decides: 'water',
        source: 'index/basilisk §4 Healing/behaviour/1–2'
      },
      {
        object: 'A58', organ: 'immunity and healing', proof: 'experiment (cores and lab)',
        skill: 'Induction heating melts the bitumen and the microcracks close',
        threshold: '85 °C is the best temperature',
        decides: 'a person: the road service brings the machine',
        source: 'index/a58 §4 Healing/behaviour/1 [L] ch. 6.5.3'
      },
      {
        object: 'ESA', organ: 'immunity and healing', proof: 'experiment',
        skill: 'Heat makes the healing resin flow into the damage',
        threshold: '100–140 °C in the panel; 100 °C for about 1 min on samples',
        decides: '[OPEN]',
        source: 'index/comppair §4 Healing/behaviour/1–2 [E], [V]'
      },
      {
        object: 'F-01', organ: 'immunity and healing', proof: 'invented',
        skill: 'Healing mineral is delivered to the crack through vessels in the drained cavity and seals it, then fills it',
        threshold: 'seal a crack up to 2 mm within 24 h, fill within 7 days',
        decides: 'the panel itself, from the chip that found the crack',
        source: 'atlas/wall-f01 self-healing §5, §6 [INVENTED]'
      }
    ]
  },
  {
    key: 'energy', number: 3, title: 'BRING ENERGY TO THE DAMAGE',
    note: 'Two of these objects need no energy at all, and that is the cheapest solution in the list. F-01 answers this task with material rather than energy, which may mean the task is really “bring what the repair needs to the damage”.',
    solutions: [
      {
        object: 'ESA', organ: 'blood and metabolism', proof: 'experiment',
        skill: 'Aluminium grids printed inside the part heat the damaged place',
        threshold: '100–140 °C',
        decides: '[OPEN]',
        source: 'index/comppair §4 Blood and metabolism/body/1 [E]'
      },
      {
        object: 'A58', organ: 'blood and metabolism', proof: 'experiment',
        skill: 'Steel wool makes the layer conductive; an induction machine heats it from outside',
        threshold: '190 s per spot with the 2012 machine; the new device 2.5 °C/s, about 26 s',
        decides: 'the road service',
        source: 'index/a58 §4, §6, [L] ch. 7.4.1'
      },
      {
        object: 'VUB', organ: 'blood and metabolism', proof: 'experiment',
        skill: '2017 generation: heat the whole part',
        threshold: '80–90 °C, then up to 24 h for the properties to return',
        decides: 'a person',
        source: 'index/vub §3, §4 Healing/behaviour/7 [R], [S]'
      },
      {
        object: 'VUB, BAS', organ: 'blood and metabolism', proof: 'experiment (VUB); experiment on the material (BAS)',
        skill: 'No energy needed: healing runs at 25 °C (VUB 2020) or on water (BAS)',
        threshold: '25 °C; water',
        decides: 'the surroundings',
        source: 'index/vub §3 [R]; index/basilisk §6'
      },
      {
        object: 'F-01', organ: 'blood and metabolism', proof: 'invented',
        skill: 'No heat is brought: what travels to the damage is material, not energy — healing mineral from the house substrate through supply and return vessels, worn material flushed back',
        threshold: 'about 0.2 kg of healing mineral per m² per year',
        decides: 'the panel draws it; the substrate limits it',
        source: 'atlas/wall-f01 self-healing §5 [INVENTED]'
      }
    ]
  },
  {
    key: 'when', number: 4, title: 'DECIDE WHEN TO HEAL',
    note: 'This is the task where the whole list is clearest: the rule can be known and a person still decides. F-01 is the only line in this document where the object decides — and it is the only invented one.',
    solutions: [
      {
        object: 'A58', organ: 'brain', proof: 'experiment (cores)',
        skill: 'The thresholds on residual stiffness are known: at 85% it heals by itself in 4 h, at 54% heating restores it fully, at 24% it is already late',
        threshold: '85% / 54% / 24%',
        decides: 'a person, by the calendar',
        source: 'index/a58 §4 Healing/behaviour/2–3, Healing/limit/1 [L] ch. 7.4.8'
      },
      {
        object: 'ESA', organ: 'brain', proof: '—',
        skill: 'The sensors locate the damage; whether anything decides automatically is not described',
        threshold: '—',
        decides: '[OPEN]',
        source: 'index/comppair §4 note'
      },
      {
        object: 'VUB', organ: 'brain', proof: 'experiment',
        skill: 'Nothing has to decide: at 25 °C healing starts as soon as the cut faces touch',
        threshold: 'pressed 3 s',
        decides: 'the material',
        source: 'index/vub §4 Healing/behaviour/1 [R]'
      },
      {
        object: 'BAS', organ: 'brain', proof: 'experiment (material)',
        skill: 'Nothing has to decide: water opens the crack and the same water wakes the bacteria',
        threshold: 'water',
        decides: 'the surroundings',
        source: 'index/basilisk §6'
      },
      {
        object: 'F-01', organ: 'brain', proof: 'invented',
        skill: 'The panel decides for itself: the chip finds the crack, the node starts the repair, and if one spot fails 3 times in a year the wall reports to the house for capital repair instead of healing again',
        threshold: '3 failed repairs in one year',
        decides: 'the panel’s own node',
        source: 'atlas/wall-f01 self-healing §5 [INVENTED]'
      }
    ]
  },
  {
    key: 'intime', number: 5, title: 'HEAL IN TIME',
    note: 'The limit past which healing no longer helps. Every object has one, and all of them are numbers.',
    solutions: [
      {
        object: 'A58', organ: 'immunity and healing', proof: 'experiment (cores) + model of the section',
        skill: 'Below 24% residual stiffness heating restores only part of it; healing runs only in the first hour after heating',
        threshold: '24%; 1 h',
        decides: 'a person',
        source: 'index/a58 §4 Healing/limit/1–2 [L] ch. 7.4.8, 7.5.3'
      },
      {
        object: 'VUB', organ: 'immunity and healing', proof: 'model',
        skill: 'The cut faces have to be joined soon: the share of active groups falls',
        threshold: '84% after 1 h, 23% after 12 h, 10% after 24 h',
        decides: 'a person',
        source: 'index/vub §4 Healing/limit/1 [R]'
      },
      {
        object: 'BAS', organ: 'immunity and healing', proof: 'experiment',
        skill: 'Unprotected bacteria live in concrete only 1–7 days, so they need a shell; in the lab cracks up to 0.46 mm close',
        threshold: '1–7 days; 0.46 mm',
        decides: 'the maker of the mix',
        source: 'index/basilisk §4 Healing/limit/1'
      },
      {
        object: 'ESA', organ: 'immunity and healing', proof: 'author’s word',
        skill: 'Fully broken fibres do not heal',
        threshold: '—',
        decides: '—',
        source: 'index/comppair §4 Healing/limit/1 [P]'
      },
      {
        object: 'F-01', organ: 'immunity and healing', proof: 'invented',
        skill: 'The seal has to be closed before the next rain; past 24 h water is already inside the cavity',
        threshold: '24 h to seal; 2 mm crack width',
        decides: 'the panel’s own node',
        source: 'atlas/wall-f01 self-healing §5, §6 [INVENTED]'
      }
    ]
  },
  {
    key: 'again', number: 6, title: 'HEAL MORE THAN ONCE',
    note: 'A thing that heals once is a repair. A living object heals again.',
    solutions: [
      {
        object: 'A58', organ: 'immunity and healing', proof: 'experiment (lab)',
        skill: 'Four cycles of load — heating — rest: the fatigue life lasts 2.9 times longer, and repeated heating does not weaken the healing',
        threshold: '×2.9 over 4 cycles',
        decides: 'a person',
        source: 'index/a58 §4 Healing/behaviour/5, §6 [L] ch. 6.5.6'
      },
      {
        object: 'VUB', organ: 'immunity and healing', proof: 'experiment',
        skill: 'The second and third healing of the same sample return less than the first',
        threshold: 'numbers only on the figure',
        decides: 'the material',
        source: 'index/vub §4 Healing/limit/2 [R]'
      },
      {
        object: 'ESA', organ: 'immunity and healing', proof: 'author’s word',
        skill: 'One sample heals “up to 60 times”',
        threshold: 'up to 60; the company’s word, the test not described',
        decides: '—',
        source: 'index/comppair §4 Healing/behaviour/3 [P]'
      },
      {
        object: 'BAS', organ: 'immunity and healing', proof: '—',
        skill: '[OPEN]',
        threshold: '[OPEN]',
        decides: '—',
        source: 'index/basilisk §6 Repeats'
      },
      {
        object: 'F-01', organ: 'immunity and healing', proof: 'invented',
        skill: 'Because the material is delivered and not stored inside, one spot can heal again and again; the limit is the substrate supply, not the wall',
        threshold: 'at least 50 times in 50 years',
        decides: 'the panel’s own node',
        source: 'atlas/wall-f01 self-healing §5, §6 [INVENTED]'
      }
    ]
  },
  {
    key: 'prove', number: 7, title: 'PROVE IT HEALED',
    note: 'Two objects with numbers, two [OPEN], and F-01 open as well. The emptiest task in the list, ours included.',
    solutions: [
      {
        object: 'A58', organ: 'memory and genes', proof: 'experiment (cores)',
        skill: 'Cores taken from the section were tested for ravelling, strength and fatigue: a core at 24% stiffness outlived its original life by 44.8%; mass loss 34.7% → 23.6%',
        threshold: '+44.8%; 34.7 → 23.6%',
        decides: 'TU Delft',
        source: 'index/a58 §4 Healing/behaviour/4, Body/body/2 [L] ch. 7.4.2, 7.4.9'
      },
      {
        object: 'VUB', organ: 'memory and genes', proof: 'experiment',
        skill: 'The strength of the material comes back: 50% in a day, 62% in 3, 91% in 7, 97% in 14; a finger that was cut bends as it did before',
        threshold: '50/62/91/97%',
        decides: 'VUB',
        source: 'index/vub §4 Healing/behaviour/2, 6 [R]'
      },
      {
        object: 'ESA', organ: 'memory and genes', proof: 'author’s word',
        skill: '“The same properties as new” — the company’s word, no numbers',
        threshold: '[OPEN]',
        decides: '—',
        source: 'index/comppair §6 Recovery [P]'
      },
      {
        object: 'BAS', organ: 'memory and genes', proof: '—',
        skill: 'How much strength and water-tightness come back is not published',
        threshold: '[OPEN]',
        decides: '—',
        source: 'index/basilisk §4 Blindness'
      },
      {
        object: 'F-01', organ: 'memory and genes', proof: 'invented',
        skill: 'The target is 90% of strength back within 90 days. What measures the recovered strength in the wall itself is not written in our cards',
        threshold: '90% in 90 days; the measurement [OPEN]',
        decides: '[OPEN] on our side too',
        source: 'atlas/wall-f01 self-healing §5 [INVENTED]'
      }
    ]
  },
  {
    key: 'manufacture', number: 8, title: 'MAKE WHAT CAN BE MANUFACTURED',
    note: 'The lab optimum and the factory optimum are different numbers, and the object gets the factory one. F-01 has never been in front of a plant at all.',
    solutions: [
      {
        object: 'A58', organ: 'body and skeleton', proof: 'experiment (plant)',
        skill: 'The lab optimum for steel wool is 8%, but above 4% the wool clumps in the plant, so 4% went into the road',
        threshold: '4% instead of 8%',
        decides: 'the plant and the contractor',
        source: 'index/a58 §3, §4 Body/limit/1 [L] ch. 7.1'
      },
      {
        object: 'VUB', organ: 'body and skeleton', proof: 'experiment',
        skill: 'The bottom sheet of the finger is made 3.5 mm thick, or the soft material sags under its own weight',
        threshold: '3.5 mm',
        decides: 'the lab',
        source: 'index/vub §3 [R]'
      },
      {
        object: 'F-01', organ: 'body and skeleton', proof: 'invented',
        skill: 'Nothing is manufactured yet. The targets are a panel costing no more than 1.5× an ordinary one and a cavity vessel network that survives 20,000 switches; no plant has been asked whether it can print one',
        threshold: '1.5× price; 20,000 switches',
        decides: 'the plant — and no plant has been asked',
        source: 'atlas/wall-f01 self-healing §6, adaptive-properties §6 [INVENTED]'
      }
    ]
  }
];

// A task with a single object under it is a special case, not a pattern. These wait for a second object.
export const patternSingles = [
  {
    task: 'SAVE MATERIAL IF IT HEALS', object: 'BAS',
    solution: '35% less horizontal reinforcement, because the cracks are meant to heal (the source claims nearly half in general; 35% in this wall)',
    source: 'index/basilisk §3, §4 Body/body/1'
  },
  {
    task: 'SURVIVE THERMAL SHOCK', object: 'ESA',
    solution: 'Thermal shock tests under cryogenic tank conditions were run; the numbers are not published [OPEN]',
    source: 'index/comppair §4 Body/behaviour/1 [E]'
  },
  {
    task: 'MOVE', object: 'VUB',
    solution: 'The finger bends under air pressure; five fingers are driven one by one, open-loop',
    source: 'index/vub §4 Movement/behaviour/1–2 [R]'
  },
  {
    task: 'RENEW THE SURFACE', object: 'F-01',
    solution: 'The outer layer is regrown from behind at about 10 µm a year — what UV and rain take off — and the worn film is washed back to the substrate [INVENTED]',
    source: 'atlas/wall-f01 self-repainting §5'
  },
  {
    task: 'HOLD THE AIR STEADY', object: 'F-01',
    solution: 'The wall buffers moisture at 3 g/(m²·%RH) and keeps a room inside 40–60% for 90% of the year, with pores that open and close [INVENTED]',
    source: 'atlas/wall-f01 living-surface §5'
  },
  {
    task: 'CHANGE THE PROPERTY WHEN THE SEASON CHANGES', object: 'F-01',
    solution: 'Thermal resistance moves between 0.5 and 5 m²K/W within 2 h, like fur [INVENTED]',
    source: 'atlas/wall-f01 adaptive-properties §5'
  },
  {
    task: 'STOP HEALING AND ASK FOR REPAIR', object: 'F-01',
    solution: 'After 3 failed repairs of one spot in a year the wall reports itself for capital repair [INVENTED]',
    source: 'atlas/wall-f01 self-healing §5'
  }
];

// What the first pass shows. Read on the page under the tables.
export const patternFindings = [
  'Eight tasks. Six of them hold all four Index objects, and F-01 stands in all eight. That is the answer to whether such a list holds together at all.',
  'Every solution is one piece of hardware with one skill and one threshold. None of the four objects has a second layer — nothing in them coordinates several parts toward a result. That is the state of the field, not a verdict on these four. F-01 is written with that second layer in it, and that is exactly the part nobody has built.',
  '“Who decides” is a fact in every row but the ESA panel’s, where the publications are silent.',
  'Task 7, PROVE IT HEALED, is the emptiest: numbers only from A58 and VUB, and nothing on our side either — our cards say 90% of strength in 90 days but never say what measures it. That is where a test is worth paying for.',
  'Four tasks come in with F-01 and have no second object yet: renew the surface, hold the air steady, change the property with the season, stop healing and ask for repair. They are at the bottom of this page, waiting for one.'
];
