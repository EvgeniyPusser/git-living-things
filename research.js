const pages = 'https://evgeniypusser.github.io/';
// Repositories that have their own address on living-things.org. Their github.io links redirect over plain http,
// which browsers flag as a security error (seen 2026-12-11), so the portal links to the clean https address.
const clean = {
  'living-building-morphogenesis-v2/': 'https://morphogenesis.living-things.org/',
  'living-things-sim/': 'https://sim.living-things.org/',
  'living-things-v3/': 'https://recovery.living-things.org/',
  'living-building-assembly/': 'https://assembly.living-things.org/',
  'traffic-engine/': 'https://traffic.living-things.org/'
};
const site = path => {
  const repo = Object.keys(clean).find(r => path.startsWith(r));
  return repo ? clean[repo] + path.slice(repo.length) : pages + path;
};
const code = 'https://github.com/EvgeniyPusser/';
const thermalPaper = code + 'living-things-sim/blob/main/paper/';
export const urbanPrototype = './buildings/urban-graph.html';
// Objects of the world (docs/robots/world-map.md, docs/factories/world-map.md): shown only on the catalog area page, not on the example page.
const world = (title, description, url) => ({ title, examples: [], description, links: [['exampleSource', url]] });

export const territoryInterfaces = {
  house: [
    ['Street and entrances', 'Pedestrian entrance, service access and a backup route if the street closes.'],
    ['Power and connectivity', 'External power and connectivity. The house reports backup status and sensor availability.'],
    ['Water and drainage', 'Water inlet, wastewater and runoff. Check entrance access when drainage is overloaded.']
  ],
  factory: [
    ['Factory and neighbouring buildings', 'Mark the site boundary, neighbouring buildings, entrances and where pedestrian and freight routes cross.'],
    ['Logistics and access', 'Separate freight, staff and emergency access. Define an alternate route if the approach is closed.'],
    ['Utility networks', 'Document incoming power, water, effluent and communications. Identify cells that stop and functions maintained by backup.']
  ],
  neighbourhood: [
    ['Street and road', 'Connect buildings to services and maintenance. The heavy-rain scenario assumes that the lower road section floods.'],
    ['Lighting', 'Depends on power and supports after-dark use. Route accessibility is assessed separately from physical passability.'],
    ['Drainage and pumps', 'The pump depends on power. Gravity drainage and maintenance access are tracked separately.'],
    ['Footways and urban planning', 'Entrance, crossing and alternative-route locations determine which buildings remain reachable when a street section closes.']
  ]
};

export const domainResearch = {
  buildings: [
    {
      title: 'Morphogenesis of a Living Building',
      examples: ['house'],
      description: 'Compare how the same rules form different structures and how their shape changes after damage.',
      links: [
        ['researchDemo', site('living-building-morphogenesis-v2/')],
        ['researchFirstVersion', site('living-building-morphogenesis/')],
        ['researchManuscript', '/research/manuscripts/morphogenesis.pdf']
      ]
    },
    {
      title: ['Living Building Assembly', 'Living Building Assembly'],
      examples: ['house', 'facade'],
      description: 'Follow the 3D model through building assembly, sensor monitoring and a repair scenario.',
      links: [['researchDemo', site('living-building-assembly/')]]
    },
    {
      title: 'Thermal resilience and control transfer',
      examples: ['house'],
      description: 'Model how a building cools during a heating failure and see when another building’s operating experience helps.',
      links: [
        ['researchCalculator', [site('living-things-sim/calc/stend.html'), site('living-things-sim/calc/bench.html')]],
        ['researchSourceSelection', thermalPaper + 'short.md'],
        ['researchDataset', 'https://zenodo.org/records/23012010'],
        ['researchInheritance', thermalPaper + 'paper_v2.md'],
        ['researchAbstract', thermalPaper + 'CISBAT2027-abstract.md']
      ]
    },
    {
      title: 'Structural recovery',
      examples: ['house', 'facade', 'buildings'],
      description: 'Compare repair strategies and examine how resource reserves and alternative load paths affect functional recovery.',
      links: [
        ['researchStand', site('living-things-v3/')],
        ['researchResults', site('living-things-v3/results.html')],
        ['researchV3Commentary', '/research/v3/commentary.pdf'],
        ['researchRegeneration', '/research/regeneration/manuscript.docx'],
        ['researchInstructions', '/research/regeneration/README.md']
      ]
    },
    {
      title: 'Hospital floor organisation',
      examples: [],
      description: 'Compare how allocating activities across floors changes schedules and travel times in the model.',
      links: [
        ['researchInstructions', '/research/hospital/README.md'],
        ['researchProtocol', '/research/hospital/experiment.md']
      ]
    },
    {
      title: ['Living Space', 'Living Space'],
      examples: ['house'],
      description: 'Compare room views from positions tied to a resident’s activities and test how the assessment changes with their preferences.',
      links: [
        ['researchDemo', '/research/interior/index.html'],
        ['researchManuscript', '/research/interior/article/manuscript.html']
      ]
    }
  ],
  transport: [{
    title: ['Living Car', 'Living Car'],
    description: 'Compare two vehicle learning modes by simulated damage, loading and recovery energy.',
    links: [
      ['researchDemo', site('living-car/')],
      ['researchResults', '/research/car/population.md'],
      ['researchCode', code + 'living-car']
    ]
  }],
  aviation: [{
    title: ['Living Aircraft', 'Living Aircraft'],
    description: 'Compare a fixed wing and a wing with controlled twist by deflection, stress and drag.',
    links: [
      ['researchResults', '/research/aircraft/RESULTS.md'],
      ['researchInstructions', '/research/aircraft/README.md']
    ]
  }],
  infrastructure: [{
    title: 'Urban infrastructure graph',
    examples: ['grid'],
    description: 'Trace how a power outage, heavy rain and heat affect connected infrastructure functions in the modelled scenarios.',
    links: [['researchDemo', urbanPrototype]]
  }],
  robotics: [{
    title: 'Robot self-modelling',
    description: 'An experiment in which a four-legged robot adapts its gait after a change in its body configuration.',
    links: [['robotPaper', 'https://pubmed.ncbi.nlm.nih.gov/17110570/']]
  },
  world('Self-healing soft hand (VUB, 2017, 2020)',
    'Healing · movement. Five pneumatic fingers made of a polymer that bonds back together. A 12 mm cut holds air again after 30 seconds to 16 hours; a finger cut in two works again after 7 days, at 25 °C. No sensors.',
    'https://doi.org/10.1109/MRA.2020.3024275'),
  world('Liquid-metal circuits that repair themselves (Carnegie Mellon, 2018, 2023)',
    'Healing · nerves. Liquid-metal droplets in rubber restore the wiring after damage, without heat and without a person. Shown on a soft four-legged robot.',
    'https://engineering.cmu.edu/news-events/news/2018/05/21-self-healing-material.html'),
  world('A swarm of 300 robots regrows a cut-off part (Bristol, 2018)',
    'Regeneration · growth · nerves. Robots pass two "morphogens" to their neighbours and grow into a shape with limbs. A cut-off limb grows back; a swarm cut in two heals.',
    'https://www.bristol.ac.uk/news/2018/december/bio-inspired-robot-swarms.html'),
  world('Module replacement while moving (Omni-Pi-tent, York, 2021–2022)',
    'Healing. Modular robots throw out a broken module and take a new one without stopping the group.',
    'https://etheses.whiterose.ac.uk/30288/'),
  world('Living skin on a robot (Tokyo, 2022, 2024)',
    'Body · healing. Skin grown from human cells, first on a robot finger, then on a face. It is anchored through holes, like ligaments.',
    'https://www.u-tokyo.ac.jp/focus/en/press/z0508_00360.html'),
  world('A six-legged robot adapts like an animal (Nature, 2015)',
    'Brain · memory · movement. It computes a map of about 13,000 gaits in advance. With a dead leg it tries a few and walks again in under 2 minutes. It does not find out what is broken.',
    'https://arxiv.org/abs/1407.3501'),
  world('An arm that learns its own body (Columbia, 2019, 2022)',
    'Senses · brain. The robot moves at random, builds a model of its body and notices when a part is replaced with a deformed one. The camera-based model is accurate to about 1% of its workspace.',
    'https://www.engineering.columbia.edu/about/news/robot-learns-imagine-itself'),
  world('Robot metabolism (Columbia, 2025)',
    'Growth · metabolism · movement. Robots made of magnetic rods grow by taking rods from the surroundings or from other robots. With an extra rod as a walking stick, one went downhill 66.5% faster.',
    'https://www.engineering.columbia.edu/about/news/robots-grow-consuming-other-robots'),
  world('Robot roots (Plantoid, IIT)',
    'Growth · senses. The root grows by adding material at its tip and steers by gravity and water.',
    'https://cordis.europa.eu/article/id/148260-plantoid-robotic-solutions-inspired-by-plants'),
  world('FiloBot: a robot that grows like a climbing plant (IIT, 2024)',
    'Growth · senses. It prints its own body, grows towards light and against gravity, and twines around a trunk.',
    'https://www.nature.com/articles/d43978-024-00015-4'),
  world('Anthrobots from human cells (Tufts, 2023)',
    'Body · growth · movement. They build themselves from one adult human airway cell and move. In a dish they helped damaged neurons grow over a scratch. They live a few weeks.',
    'https://now.tufts.edu/2024/03/22/living-robots-scientists-unlock-cells-power-heal'),
  world('EcoBot: a robot that eats flies (Bristol, 2004–2010)',
    'Metabolism. Microbial fuel cells; 8 houseflies kept it working for 12 days. It must sit still and charge between short bursts.',
    'https://www.scientificamerican.com/article/human-waste-powered-robot/'),
  world('A robot that builds a copy of itself (Cornell, 2005)',
    'Generations. Each cube holds the full program; if fed with cubes, the robot builds a copy of itself in a few minutes.',
    'https://news.cornell.edu/node/281827'),
  world('Robot Baby and ARE: robots with children (Amsterdam, York, 2016–2022)',
    'Generations · memory. Two robots "mate" and a child is 3D-printed. In ARE a robot arm in a "delivery room" assembles new robots from a genome.',
    'https://www.york.ac.uk/robot-lab/are/alife2019/'),
  world('Limits of Lamarckian evolution (Eiben, 2026)',
    'Generations · memory. A simulation of 30 robots over 50 generations. Learned control passed to children helps only while their bodies stay similar.',
    'https://arxiv.org/abs/2604.15854'),
  world('Xenobots designed by evolution (2020)',
    'Generations · body · movement. A computer evolves the shape, then it is built from frog cells, about 1 mm across.',
    'https://pmc.ncbi.nlm.nih.gov/articles/PMC6994979'),
  world('Xenobots that copy themselves (2021)',
    'Generations. "Parents" gather loose cells into "children" that look and move like them. It does not work without cells from outside.',
    'https://www.uvm.edu/news/story/team-builds-first-living-robots-can-reproduce'),
  world('A robot designed in 26 seconds (Northwestern, 2023)',
    'Generations · movement. A laptop evolved a walking robot in 26 seconds; nobody asked for legs, it found them. The robot was then printed and tested.',
    'https://news.northwestern.edu/stories/2023/10/instant-evolution-ai-designs-new-robot-from-scratch-in-seconds/'),
  world('Open X-Embodiment: 22 robots, one memory (2023)',
    'Memory · brain. Over a million trajectories from 22 kinds of robots in one dataset. A model trained on all of them works on average 50% better than one trained on its own.',
    'https://arxiv.org/abs/2310.08864'),
  world('A hand moved by living muscle (Tokyo, 2025)',
    'Movement. 18 cm, five fingers moved by bundles of lab-grown human muscle. Works only in liquid; the muscle tires.',
    'https://www.u-tokyo.ac.jp/focus/en/press/z0508_00386.html'),
  world('A robot driven by a mushroom (Cornell, 2024)',
    'Senses · nerves. Electrical spikes of oyster-mushroom mycelium drive a walking and a wheeled robot; UV light changes the gait.',
    'https://news.cornell.edu/stories/2024/08/biohybrid-robots-controlled-electrical-impulses-mushrooms')],
  factories: [
    world('FANUC, Oshino: robots build robots in the dark (since 2001)',
      'Generations. About 50 robots per shift, up to 30 days without people. Figures from old reporting; no recent FANUC source found.',
      'https://en.wikipedia.org/wiki/Lights_out_(manufacturing)'),
    world('FANUC Zero Down Time: shared "immunity" of tens of thousands of robots',
      'Senses · nerves · healing. Over 35–40 thousand robots send the state of reducers and motors to one centre; the company says over 2,000 unplanned stops were prevented.',
      'https://www.fanucamerica.com/products/robots/zdt-zero-down-time'),
    world('Xiaomi, Beijing: a dark factory for phones (2024)',
      'Brain · senses. 11 lines, about 10 million phones a year, tens of thousands of sensors. The company says its system finds and solves problems by itself.',
      'https://newatlas.com/robotics/xiaomi-dark-robotic-factory/'),
    world('Siemens, Amberg: a factory with a digital twin',
      'Brain · memory. About 1,200 products and 350 changeovers a day. Machines that worked worse than the twin were replaced; the cycle went from 11 to 8 seconds.',
      'https://www.siemens.com/global/en/company/stories/industry/the-amberg-effect.html'),
    world('Audi: assembly without a conveyor',
      'Growth · movement · brain. Stations for one or two workers; driverless carts take the body to a free station. In use for door pre-assembly in Ingolstadt.',
      'https://www.audi.com/en/media-releases/modular-assembly-innovative-assembly-and-logistics-concept-on-the-verge-of-mass-production-14780'),
    world('Philips, Drachten: shavers assembled by about 200 robots',
      'Movement. Nine lines; production came back from Asia in 2012; in 2024, 400 job cuts and a partial move to Indonesia were announced.',
      'https://www.assemblymag.com/articles/90020-robotic-line-assembles-electric-shavers'),
    world('Tesla Optimus: a line of robots meant to work in factories (2026)',
      'Generations · movement. Tesla says early production started in Fremont, planned at 1 million a year. In early 2026 Musk admitted they were not yet doing material work in its factories.',
      'https://driveteslacanada.ca/news/tesla-optimus-fremont-production-line-commissioned/'),
    world('SpaceX Starfactory: aim of one Starship a day',
      'Growth. Robots cut and weld Block 3 hulls. No measured rate found.',
      'https://www.nasaspaceflight.com/2026/03/steel-rolls-to-starship/'),
    world('Divergent: car frames printed without tooling',
      'Body · growth. About 350 printed aluminium parts bonded by robots, with no moulds or dies. A new car is a new file, not a new factory. Czinger 21C, McLaren.',
      'https://www.asme.org/topics-resources/content/3d-printing-meets-high-performance-in-czinger-hypercars'),
    world('Tesla gigacasting: 70 parts → one casting',
      'Body. The Model Y rear underbody is cast in one piece; Reuters reported an alloy that needs no heat treatment after casting.',
      'https://www.sae.org/site/news/2020/06/tesla-model-y-big-castings'),
    world('30X stainless steel: Cybertruck and Starship',
      'Body. 3 mm sheet hardened by rolling without heat: very strong, less ductile. The composition is secret.',
      'https://techcrunch.com/2019/11/22/teslas-cybertruck-is-made-of-the-same-stainless-steel-alloy-that-spacex-is-using-for-starship/'),
    world('Tesla 4680 cells with dry electrodes',
      'Metabolism (energy). Tesla says that since late 2025 both electrodes are made without solvent and drying ovens. No yield figures.',
      'https://spectrum.ieee.org/tesla-4680-battery')]
};

export const foundationalResearch = [{
  title: 'Living Things: Toward a Civilization of Self-Maintaining and Evolving Technological Objects',
  description: 'A conceptual manuscript on self-maintenance, the role of people and the transfer of technical experience.',
  links: [['researchManuscript', '/research/manuscripts/living-things.docx']]
}];

export const testRegistry = {
  morphogenesis: {
    label: 'Building · morphogenesis',
    example: 'house', status: 'testComputed',
    sources: [['testOpenBench', site('living-building-morphogenesis-v2/')]],
    tests: [
      ['MOR-01', 'Formation on different soils',
        'Zones, soil and load fields, material stocks.',
        'Alternative frames, usable area, sensors and supports.'],
      ['MOR-02', 'Unexpected local load',
        'Load location, available sensors, two control modes.',
        'Prediction and observation, response time and compliance with the model limit.'],
      ['MOR-03', 'Damage and reactivated formation',
        'Topology, lost components, reachable centres and remaining resources.',
        'Zone access before and after, material use and changed paths.']
    ]
  },
  thermal: {
    label: 'Building · thermal control',
    example: 'house', status: 'testComputed',
    sources: [['testOpenBench', [site('living-things-sim/calc/stend.html'), site('living-things-sim/calc/bench.html')]],
      ['researchResults', thermalPaper + 'short.md']],
    tests: [
      ['THM-01', 'Cooling and thermal recovery',
        'Building parameters, weather, setpoints and heating mode.',
        'Temperature trajectory and time outside the allowed range.'],
      ['THM-02', 'Transfer of settings between buildings',
        'Source and target building models, weather and equal tuning budgets.',
        'Cost and comfort comparison of transfer with local tuning.']
    ]
  },
  structure: {
    label: 'Structures · recovery',
    example: 'other', status: 'testComputed',
    sources: [['testOpenBench', site('living-things-v3/')], ['researchResults', site('living-things-v3/results.html')],
      ['researchInstructions', '/research/regeneration/README.md']],
    tests: [
      ['STR-01', 'Loss of a member and its load path',
        'Truss model, loading, damaged member and available alternatives.',
        'Equilibrium, displacement, overloads and retained functions.'],
      ['STR-02', 'Repair under a limited resource budget',
        'Resources, access restrictions and competing repair strategies.',
        'Recovered scenario branches, resource use and sensitivity to priorities.']
    ]
  },
  car: {
    label: 'Car',
    example: 'transport', status: 'testComputed',
    sources: [['testOpenBench', site('living-car/')], ['researchResults', '/research/car/population.md']],
    tests: [
      ['CAR-01', 'Damage, contact force and recovery energy',
        'Assembly model and matched loading scenarios.',
        'Residual damage, peak force and energy reported separately.'],
      ['CAR-02', 'Isolated and collective learning',
        'Two groups with matched baseline assemblies and training conditions.',
        'Effect of sharing recommendations on damage, force and energy use.']
    ]
  },
  aircraft: {
    label: 'Aircraft · adaptive wing',
    example: 'aviation', status: 'testComputed',
    sources: [['researchResults', '/research/aircraft/RESULTS.md'], ['researchInstructions', '/research/aircraft/README.md']],
    tests: [
      ['AIR-01', 'Fixed wing and controlled twist',
        'Geometry, flight condition, required lift and actuator model.',
        'Deflection, stress and drag at the same lift.'],
      ['AIR-02', 'Sudden load change',
        'Wing model and load history.',
        'Dynamic response and modelled sensor readings.']
    ]
  },
  neighbourhood: {
    label: 'Territory · streets and networks',
    example: 'grid', status: 'testSketch',
    sources: [['testOpenUrban', urbanPrototype]],
    tests: [
      ['URB-01', 'Street power outage',
        'Power sources, lighting, pumps, buildings and available backup.',
        'Which lighting, access and water functions are affected.'],
      ['URB-02', 'Heavy rain and route access',
        'Street, drainage, pedestrian alternatives and emergency access.',
        'Where access is lost and which alternatives remain possible in the scenario.'],
      ['URB-03', 'Heat and outdoor conditions',
        'Routes, shade, soil state and water sources.',
        'Which routes and areas depend on shade and moisture.']
    ]
  },
  factory: {
    label: 'Factory · territory interfaces',
    example: 'factory', status: 'testPlanned',
    sources: [],
    tests: [
      ['FAC-01', 'Loss of external power or road access',
        'Backup power, critical cells, logistics, entrances and staff routes.',
        'Safe shutdown conditions, site access and restart sequence.']
    ]
  }
};
