export const houseProjectGroups = [
  {
    label: 'Project and construction',
    fields: {
      projectBrief: ['Brief, site and project boundaries',
        'Specify use, site, occupants, external connections and project stage.'],
      spatialProject: ['3D model and site plan',
        'Identify the DWG, DXF or IFC file and revision, units and coordinates. Mark the volume, floors, zones and major components.'],
      structureProject: ['Frame, envelope and structural calculations',
        'Describe materials, load paths, joints, replaceable assemblies and load cases. List drawings and calculations.'],
      supplyProject: ['Power, utilities and resources',
        'List services, sources, loads, reserves and shutoff points. Identify diagrams and balances.']
    }
  }
];

// Cells of a living thing: general passport fields for every domain (the house passport was the model).
// Free text in the author's own words; the genome is built from them later (spec 2026-12-03-passport-tutorial).
export const livingFields = {
  minimumSensors: { label: 'Minimum sensor set', help: 'For each scenario give each channel, location, quantity, units and sampling interval. Explain how you distinguish a sensor fault from a change in the object.' },
  nervousSystem: { label: 'Nervous system and event log', help: 'Trace the signal from sensor to controller, log, action and verification. Describe power and communication loss.' },
  homeostasisMap: { label: 'Homeostasis map', help: 'For each function give the observed quantity, normal range, deviation trigger, permitted response and criterion for return.' },
  homeostasisControl: { label: 'Homeostasis control system', help: 'Identify controllers, actuators, permissible modes, outcome checks and fallback modes.' },
  constitution: { label: 'Object Constitution', help: 'Record essential functions, constraints, allowed actions and conditions for stopping or handing decisions to a person.' },
  ownerInterface: { label: 'Owner and maintenance interface', help: 'Specify recipients, channel and notification data. Describe approval, manual intervention and rule-change permissions.' },
  ownerConstitution: { label: 'Constitution for relations with owners', help: 'Specify the rights of owners, users and maintainers, the limits of autonomy, approvals and data access, including transfer of ownership.' },
  environmentInterface: { label: 'Environmental interfaces', help: 'Specify external exposure and exchanges of resources. Distinguish measured conditions and design assumptions.' },
  damageScenarios: { label: 'Response to damage and destruction', help: 'Cover local failure, cascading failure and loss of function. For each specify detection, isolation, backup and handover.' },
  selfRecovery: { label: 'Self-recovery system', help: 'Specify what recovers, who or what acts, required resources and the final recovery check.' },
  morphogenesis: { label: 'Morphogenesis and reconfiguration', help: 'Describe the initial configuration, rules for shape changes, operation sequence, constraints and permissible final configuration.' },
  lifecyclePlan: { label: 'Lifecycle and future scenarios', help: 'Cover commissioning, operation, maintenance, upgrades, repurposing and disassembly. Give the trigger and owner for each major transition.' },
  verificationPack: { label: 'Evidence, verification and revisions', help: 'Record what is proposed, simulated, tested or operational. Link acceptance criteria, protocols, data and date to the design revision.' },
  situations: { label: 'Situations that can happen', help: 'What can happen to the object during its life: loads, weather, accidents, human error, failures of neighbouring systems. In your own words, no numbers needed: what matters for your object.' },
  materialsChange: { label: 'How material properties change', help: 'How the materials age, fatigue, take up moisture, lose or gain strength. What can be noticed in advance.' },
  maintenance: { label: 'Routine repair and maintenance', help: 'What needs regular repair and service, who does it, and what the object could do by itself.' },
  wishes: { label: 'Improvements: wanted, but not possible yet', help: 'What you would like the object to do, but there is no technology, money or knowledge for it yet. For the genome this is the direction of development.' }
};

export const houseProjectFields = Object.assign({}, ...houseProjectGroups.map(group => group.fields));

export const domains = {
  buildings: {
    label: 'Buildings',
    description: 'Buildings, structures, services and components that help maintain a facility’s condition.',
    fields: { loads: 'Loads and structural model', climate: 'Indoor environmental parameters',
      ...Object.fromEntries(Object.entries(houseProjectFields).map(([key, [label]]) => [key, label])) }
  },
  transport: {
    label: 'Land and marine transport',
    description: 'Cars, vessels, onboard diagnostics, adaptive subsystems and assemblies.',
    fields: { cycles: 'Duty cycles and operating modes', energy: 'Powertrain and energy supply' }
  },
  aviation: {
    label: 'Aviation',
    description: 'Aircraft, condition monitoring, controls and aerospace components.',
    fields: { envelope: 'Flight envelope', integration: 'Aircraft systems integration' }
  },
  infrastructure: {
    label: 'Roads and infrastructure',
    description: 'Road and power networks, pavements, structures and infrastructure monitoring and recovery systems.',
    fields: { traffic: 'Service loads and traffic', exposure: 'Environmental exposure' }
  },
  robotics: {
    label: 'Robots',
    description: 'Robots, their bodies, actuators and end effectors, with self-diagnosis, adaptation and functional recovery.',
    fields: {
      robotWork: 'Robot task and working environment',
      robotMotion: 'Locomotion, kinematics and end effectors',
      robotAutonomy: 'Autonomy and operator intervention'
    }
  },
  factories: {
    label: 'Factories and materials',
    description: 'Factories as organisms made of robots and machines: lines, self-diagnosis, reconfiguration of production, and the materials they make things from.',
    fields: {
      factoryProduct: 'What the factory makes and how much',
      factoryCells: 'Robots, machines and people on the line',
      factoryRecovery: 'How the factory notices a failure and keeps working',
      factoryMaterials: 'Materials and what is new in them'
    }
  },
  other: {
    label: 'Other technical systems',
    description: 'Technical objects outside the other domains and solutions that span industries.',
    fields: { parameters: 'Characteristic parameters' }
  }
};

export const levels = {
  whole: 'Whole object',
  system: 'System',
  assembly: 'Assembly',
  component: 'Component'
};
export const types = {
  hardware: 'Physical object',
  material: 'Material',
  software: 'Software',
  hybrid: 'Hybrid system'
};
export const properties = {
  preservation: 'Self-preservation',
  regulation: 'State regulation',
  diagnosis: 'Self-diagnosis',
  adaptation: 'Adaptation',
  recovery: 'Recovery',
  inheritance: 'Transfer of experience'
};
export const evidence = {
  author: 'Author claim',
  simulation: 'Simulation',
  experiment: 'Experiment',
  operation: 'Operation'
};
export const stages = { concept: 'Concept', simulation: evidence.simulation, experiment: 'Experimental prototype', operation: evidence.operation };
export const relations = {
  part: 'Is part of',
  contains: 'Contains',
  uses: 'Uses',
  function: 'Provides a function for',
  derived: 'Derives from',
  inherits: 'Inherits a rule or decision from',
  compatible: 'Is compatible with'
};
export const architectureFields = {
  frame: {
    label: 'Frame and load-bearing elements',
    help: 'Identify the load-bearing elements, their connections and load paths. Attach a diagram, drawing or model if available.'
  },
  body: {
    label: 'Body, enclosure and materials',
    help: 'Describe the body, protective layers, materials and replaceable parts. For a specimen, specify its composition or batch, geometry and manufacturing conditions.'
  },
  sensors: {
    label: 'Sensors and observation points',
    help: 'For each channel, give its location, quantity, units and sampling frequency. Identify measured, simulated and planned observations.'
  },
  networks: {
    label: 'Communication, power and resource networks',
    help: 'Show how data, power and other resources flow. Identify sources, consumers, interfaces, redundancy and behaviour after a communication or power loss.'
  },
  subsystems: {
    label: 'Working systems and actuators',
    help: 'List major systems, their roles and dependencies. For actuators, state what they physically change and what resources they consume.'
  },
  control: {
    label: 'Control and feedback',
    help: 'Link observation to action: define the acceptable state, what triggers a response and how the controller checks the outcome.'
  },
  recoveryPlan: {
    label: 'Diagnosis, compensation and recovery',
    help: 'Specify recognised failures, the response, required reserves or external help, and the criterion for declaring the function restored.'
  },
  dataProcedure: {
    label: 'Data, calculations and verification procedures',
    help: 'Record input files and versions, the verification procedure, comparison baseline, outputs and limits of the conclusion. Attach the calculation, protocol or data to the passport.'
  }
};
export const passportFields = {
  description: 'Technical summary',
  author: 'Author',
  organization: 'Organization',
  composition: 'Composition and component connections',
  characteristics: 'Materials, geometry and characteristics',
  interfaces: 'Inputs, outputs and interfaces',
  conditions: 'Operating conditions and constraints',
  sources: 'Parent developments and sources',
  rules: 'Rules and decisions used or transferred',
  transfer: 'Transfer conditions',
  license: 'License',
  changes: 'Change summary',
  ...Object.fromEntries(Object.entries(architectureFields).map(([key, field]) => [key, field.label])),
  ...Object.fromEntries(Object.entries(livingFields).map(([key, field]) => [key, field.label]))
};
export const attachmentCategories = {
  cad: 'AutoCAD / BIM model (DWG, DXF, IFC)',
  drawing: 'Drawing or diagram',
  calculation: 'Engineering calculation',
  energy: 'Power supply and energy calculation',
  system: 'System description or specification',
  data: 'Measurements, logs or results',
  protocol: 'Test protocol or procedure',
  image: 'Photo or illustration',
  other: 'Other file'
};
export const attachmentLimits = { fileMiB: 50, passportMiB: 250 };
export const claimFields = {
  mechanism: 'Implementation mechanism',
  effect: 'What is preserved, regulated or restored',
  feedback: 'Observations and feedback, including planned methods',
  limits: 'Conditions, bounds and known limitations',
  proof: 'Validation methods, data and publications',
  role: 'Role in a larger system'
};
