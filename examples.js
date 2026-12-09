const conceptSource = 'Living Things design example';
export const houseProjectExample = {
  projectBrief: 'H-01 · a two-storey single-family dwelling. The scope includes the building, facade panels F-01 to F-12, onsite services and site-boundary interfaces. Stage: concept.',
  spatialProject: 'H-01-R01.ifc · planned file. Units: mm. Origin: intersection of axes A/1 at finished floor level. Show both storeys, frame, facade, plant zone and service routes.',
  structureProject: 'Load path: floor → columns and bracing → foundation. F-04 is a replaceable non-loadbearing panel on brackets. Attach plan and section A-01, detail F-04, frame and fastener wind-load calculations.',
  supplyProject: 'Service entry → board E-01 → ventilation, gateway and sensors. Backup powers the gateway and local log. Attach the water and isolation diagram, load schedule and backup runtime calculation.',
  minimumSensors: 'F-04 scenario: M-04 detects moisture behind the joint (dry/wet), R-01 detects rain (yes/no), and the gateway detects loss of contact with either sensor. Demo interval: 60 s. Other functions need their own channels.',
  nervousSystem: 'M-04 and R-01 → local controller → signal quality check → log with panel ID and timestamp → notification. Loss of communication marks the panel state unknown and leaves the log onsite.',
  homeostasisMap: 'F-04 seal: dry joint → moisture → inspect and replace the seal → pass the repeat test. T-01 temperature: in range → below lower bound → request heat → return to range. Signal loss marks the function state unknown.',
  homeostasisControl: 'The thermostat compares T-01 to the room setpoint, requests heat and verifies that temperature returns to range. If T-01 fails, the local controller logs the loss and notifies the owner. The heating design defines the fallback mode.',
  constitution: 'Keep the loadbearing frame and escape routes available. Automation may notify and log deviations. A maintenance specialist authorises panel work. Suspected frame damage triggers a separate emergency plan.',
  ownerInterface: 'The local dashboard gives the owner the F-04 ID, timestamp, sensor reading and verification status. The owner acknowledges it and the specialist closes the event after testing. Constitution changes are versioned.',
  ownerConstitution: 'Occupants see alerts relevant to their safety. The house monitors, logs and regulates within agreed bounds. The owner approves costs, configuration changes and new rules. A specialist confirms F-04 work and return to service. During disputes, safety requirements and the current revision remain in effect. Service access is limited to the work order. Ownership transfer includes technical history and a review of access rights.',
  environmentInterface: 'Inputs: rain, outdoor humidity and external power availability. Outputs: water drainage, heat exchange and energy consumption. Rain readings help interpret moisture behind the panel.',
  damageScenarios: 'Local moisture: inspect F-04. Loss of several adjacent signals: check their gateway and supply. Collapse or suspected loss of capacity: restrict access and hand over to the responsible specialist.',
  selfRecovery: 'The house detects the deviation and keeps its history. The maintenance team replaces the seal or F-04 cassette. After the leak test, the controller records the return to normal. Resources include a spare assembly and access.',
  morphogenesis: 'R01 → R02: replace the opaque F-04 cassette with a compatible module on the same bracket grid. Update its ID, reconnect the sensor and repeat verification. The frame and service boundaries stay intact.',
  lifecyclePlan: 'Commissioning: check sensors and record the baseline revision. Operation: scheduled and event-driven inspection. Upgrade or repurposing: owner and engineer approval, reassess changed requirements and issue a new revision. Disassembly: inventory reusable modules.',
  verificationPack: 'R01: F-04 joint mock-up, M-04/R-01 log and spray test before and after replacement. Success: detect the event and pass the repeat test without ingress. The test is planned. Attach the model, calculations and protocol after saving the draft.'
};

export const concreteStudy = {
  immersionDays: 100,
  widths: [
    { label: 'Treated specimens', mm: 0.46 },
    { label: 'Control', mm: 0.18 }
  ],
  abstract: 'https://www.sciencedirect.com/science/article/abs/pii/S0958946511000618'
};

function concept({ domain, title, image, imageAlt, imageCaption, type = 'hybrid', level = 'whole', summary, design, documents, procedure, outcome }) {
  return { domain, title, image, imageAlt, imageCaption, type, level, summary, design, documents, procedure, outcome,
    stage: 'concept', property: 'recovery', evidenceLabel: 'Design assumptions', source: conceptSource, links: [] };
}

export const examples = {
  buildings: {
    title: 'A self-healing concrete specimen',
    image: 'concrete.png',
    imageAlt: 'A concrete specimen with a visible crack',
    type: 'material', level: 'component', stage: 'experiment', evidence: 'experiment', property: 'recovery',
    source: 'Wiktor and Jonkers, TU Delft, 2011',
    summary: 'A laboratory example for a material that could be used in a wall or facade panel.',
    documents: 'Specimen record, scaled photos of the surface, panel drawing if available, test protocol and measurement log.',
    columns: ['sample_id', 'mix_id', 'elapsed_days', 'initial_crack_width_mm', 'current_crack_width_mm', 'test_condition'],
    procedure: 'Compare treated and control specimens by exposure conditions and crack width. Record visual closure and watertightness separately if both were measured.',
    rows: concreteStudy.widths.map(({ label, mm }) => [label, 'Up to ' + mm + ' mm']),
    columnsLabel: ['Group', 'Width of healed cracks after 100 days'],
    outcome: 'These published values apply to this laboratory test in water. Structural capacity requires a separate test.',
    related: ['Future building concept', 'Facade panel', 'Material specimen'],
    links: [['Paper and test conditions', 'https://research.tudelft.nl/en/publications/quantification-of-crack-healing-in-novel-bacteria-based-self-heal/']]
  },
  transport: {
    title: 'Living Car vehicle',
    image: 'car-future.jpeg',
    imageAlt: 'Futuristic electric car in cutaway with strain sensors and an adaptive load-bearing frame',
    imageCaption: 'Concept. Sensors detect deformation and the adaptive frame redirects loads through intact members. Results of a separate Living Car simulation appear below.',
    type: 'hybrid', level: 'assembly', stage: 'simulation', evidence: 'simulation', property: 'adaptation',
    source: 'Living Car, experiment 4ab84340858432ca9ad3',
    summary: 'The simulation compares isolated learning with a regime that exchanges validated recommendations between vehicles.',
    documents: 'Assembly model and settings, test log, matched starting conditions and metrics for damage, force and energy.',
    columns: ['run_id', 'scenario_id', 'learning_mode', 'damage_proxy', 'peak_force_n', 'recovery_energy_j'],
    procedure: 'Match groups across the same scenarios. Compare damage, peak force and energy separately.',
    columnsLabel: ['Metric', 'Isolated learning', 'Collective regime'],
    rows: [
      ['Residual damage proxy', '0.09962', '0.09137'],
      ['Peak contact force, N', '20,337', '20,591'],
      ['Adaptation and repair energy, J', '225.2', '202.3']
    ],
    outcome: 'The collective regime reduced damage and energy use, while increasing peak force. These values come from simulation.',
    links: [['Open Living Car', 'https://evgeniypusser.github.io/living-car/'],
      ['Simulation report', '/research/car/population.md']]
  },
  aviation: {
    title: 'Living Aircraft · adaptive wing',
    image: 'wing-cruise.png', sourceImage: true,
    imageAlt: 'Computed geometry of the flexible Living Aircraft wing',
    type: 'hybrid', level: 'system', stage: 'simulation', evidence: 'simulation', property: 'adaptation',
    source: 'Living Aircraft, Stage 1, steady 1g cruise',
    summary: 'A flexible-wing model compares fixed geometry with adjustable twist at the same required lift.',
    documents: 'Wing geometry, operating case, boundary conditions, actuator settings and results for the two variants.',
    columns: ['run_id', 'flight_case', 'twist_mode', 'tip_deflection_m', 'peak_stress_pa', 'induced_drag_n'],
    procedure: 'Hold flight conditions and required lift constant. Compare deflection, stress and drag before and after the change in twist.',
    columnsLabel: ['Metric', 'Fixed wing', 'Adapted wing'],
    rows: [
      ['Tip deflection, m', '1.176', '0.7484'],
      ['Peak stress, MPa', '126.5', '103.3'],
      ['Induced drag, kN', '48.66', '68.45']
    ],
    outcome: 'In the simulation, adaptation reduced deflection and stress and increased drag. The results apply to a synthetic wing model.',
    links: [['Living Aircraft report', '/research/aircraft/RESULTS.md']]
  },
  infrastructure: {
    title: 'Repair of a section of the A20 viaduct',
    image: 'viaduct.png',
    imageAlt: 'Illustration of a repaired section of a concrete viaduct',
    type: 'hardware', level: 'component', stage: 'operation', evidenceLabel: 'Project documented by supplier',
    property: 'recovery',
    source: 'Basilisk, Schollevaartsetocht viaduct, 2020',
    summary: 'Basilisk MR3 self-healing repair mortar was used near Rotterdam. The repaired section can have its own passport.',
    documents: 'Repair location and ID, before-and-after photos, materials and date, operating conditions and follow-up inspection log.',
    columns: ['section_id', 'repair_date', 'inspection_date', 'crack_width_mm', 'leakage_observation', 'photo_id'],
    procedure: 'Compare photos and measurements from the same locations before repair and at follow-up inspections. Record crack closure and leakage separately.',
    outcome: 'The project description records 20 m² of repairs. Follow-up inspection data would be needed to evaluate the outcome over time.',
    related: ['Viaduct', 'Repaired section', 'Repair mortar'],
    links: [['A20 project description', 'https://basiliskconcrete.com/portfolio-items/betonherstel-viaduct-a20-met-reparatiemortel-mr3/'],
      ['Self-healing concrete in a railway underpass', 'https://www.prorail.nl/nieuws/bacterie-maakt-beton-van-tunnel-rijen-zelfhelend']]
  },
  robotics: {
    title: 'A robot that adapts its gait after damage',
    image: 'robot.png',
    imageAlt: 'Illustration of a four-legged laboratory robot',
    type: 'hybrid', level: 'whole', stage: 'experiment', evidence: 'experiment', property: 'recovery',
    source: 'Bongard, Zykov and Lipson, Science, 2006',
    summary: 'A four-legged laboratory robot updated its body model from the sensor response to actuator commands. After part of one leg was removed, it found an alternative gait.',
    documents: 'Chassis and kinematics drawings, actuator and sensor maps, power and data diagrams, controller specification and motion logs.',
    columns: ['trial_id', 'body_configuration', 'controller_version', 'gait_id', 'displacement_m', 'duration_s'],
    procedure: 'Record the body and leg configuration and baseline gait, then compare movement after a controlled configuration change before and after adaptation.',
    outcome: 'The researchers demonstrated recovery of locomotion through a new gait. Record this as recovery of the movement function.',
    related: ['Robot', 'Sensors and actuators', 'Body self-model'],
    links: [['Paper and experimental description', 'https://pubmed.ncbi.nlm.nih.gov/17110570/']]
  },
  other: {
    title: 'A rule for choosing a recovery action',
    image: 'v3-truss.png', sourceImage: true,
    imageAlt: 'Diagram of the Living Things V3 truss testbed',
    type: 'software', level: 'component', stage: 'simulation', evidence: 'simulation', property: 'recovery',
    source: 'Living Things V3, recovery scenarios',
    summary: 'A software rule selects a response to failure from the available reserves and recovery paths. Here it is tested on a truss model.',
    documents: 'Rule version, object state, available resources, allowed actions, load limit and a success criterion.',
    columns: ['scenario_id', 'rule_version', 'resource_policy', 'step', 'functioning_cases', 'total_cases'],
    procedure: 'Run both policies with paired external events and compare the number of branches that function at step 12.',
    columnsLabel: ['Scenario', 'Reserve retained', 'Reserve spent'],
    rows: [
      ['Baseline', '372 / 500', '0 / 500'],
      ['All three factors, X first', '305 / 500', '384 / 500']
    ],
    outcome: 'The benefit of retaining reserves reverses under other conditions, so the rule passport should retain the scenario settings and action priority.',
    links: [['Open the V3 simulator', 'https://evgeniypusser.github.io/living-things-v3/'],
      ['Protocol and results', 'https://evgeniypusser.github.io/living-things-v3/results.html']]
  },
  house: concept({
    domain: 'buildings', title: 'Future living building',
    image: 'house-future.jpeg', imageAlt: 'Cutaway of a futuristic home with replaceable facade panels and sensors at their joints',
    imageCaption: 'Concept. A sensor flags leakage at a joint. The damaged panel can be removed from outside while the frame and building services stay in use.',
    summary: 'A two-storey building concept. A damaged facade panel can be replaced individually, and moisture sensors are intended to detect leaks.',
    design: {
      frame: 'Columns, floors and bracing transfer loads to the foundation. Separate brackets support the facade.',
      body: 'Replaceable panels F-01 to F-12 with a drained cavity.',
      sensors: 'A moisture sensor behind each lower panel joint. Records carry the panel ID.',
      networks: 'The building panel powers the gateway and sensors. The gateway keeps a local connectivity log.',
      recoveryPlan: 'Locate the panel in the log, inspect the joint, replace the seal or panel, and repeat the leak test.'
    },
    documents: 'A-01 (DWG): plans, section and column grid. F-04 (DXF): panel bracket. E-01: single-line diagram, load schedule and gateway power.',
    procedure: 'In a mock-up, apply water to joint F-04, log the sensor response, replace the seal, and repeat the test.',
    outcome: 'Planned acceptance criterion: detect leakage before repair and observe no water behind the repaired joint.'
  }),
  facade: concept({
    domain: 'buildings', title: 'Replaceable facade panel',
    image: 'welcome/living-wall-detail.png', imageAlt: 'Illustration of the facade panel assembly',
    type: 'hardware', level: 'assembly',
    summary: 'Panel F-04 is an object within the building passport. Its mounting assembly is accessible for inspection and replacement.',
    design: {
      frame: 'Adjustable brackets connect the panel to the facade support system.',
      body: 'Cladding, ventilated cavity, membrane and replaceable joint seal.',
      sensors: 'Moisture behind the lower joint, with a scale in inspection photos.',
      recoveryPlan: 'Replace the seal and compare sensor data before and after the rain test.'
    },
    documents: 'F-04 (DXF): cross-section. F-04-C: wind load calculation for the fasteners. F-04-M: materials schedule.',
    procedure: 'Link the spray test report to panel F-04 and its drawing revision. Record the first wet location and elapsed time.',
    outcome: 'Planned acceptance criterion: the inside of the joint remains dry on retest.'
  }),
  factory: concept({
    domain: 'factories', title: 'Robot-operated factory',
    image: 'factory.jpeg', imageAlt: 'Two robot cells on an assembly line',
    summary: 'An assembly line with two cells. On loss of the primary robot, the unfinished part is tracked separately and the next batch goes to the backup cell.',
    design: {
      frame: 'Two guarded cells R1 and R2, with a roller conveyor and buffer between them.',
      sensors: 'Tray presence sensors, drive status and an assembly inspection camera.',
      networks: 'Industrial network for dispatch. Emergency-stop circuits are independent of the dispatcher.',
      control: 'The dispatcher records part ID, operation and inspection result at each handoff.',
      recoveryPlan: 'Isolate R1, hold the unfinished part for review, then dispatch the next part to R2 after the controller gives clearance.'
    },
    documents: 'LAY-01 (DWG): line layout. PWR-02: power diagram and start-up load schedule. IO-01: signal map. QA-01: part inspection protocol.',
    procedure: 'Simulate R1 failing mid-assembly in a virtual testbed. Reconcile tray IDs and the R2 event log.',
    outcome: 'Trial target: the first ten parts processed by R2 pass inspection and all tray states can be reconstructed from the log.'
  }),
  ship: concept({
    domain: 'transport', title: 'Vessel with backup power',
    image: 'ship-future.jpeg', imageAlt: 'Futuristic trimaran in cutaway with an isolated compartment and backup power',
    imageCaption: 'Concept. A bulkhead contains flooding while a backup circuit feeds critical systems through dry compartments.',
    summary: 'A coastal service vessel design with two power sections. Loss of one section leaves communications, navigation and machinery monitoring available.',
    design: {
      frame: 'Hull with watertight bulkheads separating machinery compartments.',
      sensors: 'Current and voltage on sections A/B, bilge levels and critical load status.',
      networks: 'Main switchboard sections A/B and separate backup power for the listed critical loads.',
      recoveryPlan: 'Isolate the faulted section, defer nonessential loads and confirm critical system power in the event log.'
    },
    documents: 'GA-01 (DWG): general arrangement and compartments. E-02: switchboard schematic. E-03: load balance by mode. AL-01: alarm list.',
    procedure: 'In the model, disable section A while alongside, check backup supply, and log availability of each critical load.',
    outcome: 'Trial target: critical systems retain power, and the transfer is recorded in the log.'
  }),
  grid: concept({
    domain: 'infrastructure', title: 'Power distribution network',
    image: 'grid-future.jpeg', imageAlt: 'Modular power station with energy storage and a backup distribution feeder',
    imageCaption: 'Concept. The damaged branch is isolated. An intact feeder keeps critical loads powered.',
    level: 'system',
    summary: 'A design example with two 10 kV feeders, a backup tie and a critical load node. It compares leaving a section out of service with restoring supply from the adjacent feeder.',
    design: {
      frame: 'Nodes S1/S2, feeders F1/F2, sectionalising devices and normally open tie T1.',
      sensors: 'Time-stamped current, voltage and switch position.',
      control: 'Switching scenarios are compared off-network in a power-flow model.',
      recoveryPlan: 'In the model, isolate the failed segment and evaluate the alternate path to the critical load.'
    },
    documents: 'SLD-01 (DWG): single-line diagram. LF-01: power flow and voltage calculations. PR-01: protection description. EV-01: simulated event log.',
    procedure: 'Compare two F1 outage scenarios and log restored load, node voltages and utilisation of F2.',
    outcome: 'Trial target: the alternate route restores critical load within the model limits.'
  })
};

export const exampleDomain = key => examples[key].domain || key;

export function exampleImagePath({ image }) {
  return image.includes('/') ? 'assets/' + image : 'assets/examples/' + image;
}
// Small 400×225 JPEG copy of the example image, made for the home page.
export function exampleThumbPath({ image }) {
  return 'assets/thumbs/' + image.split('/').pop().replace(/\.\w+$/, '.jpg');
}

export const guideCases = {
  buildings: {
    label: 'Concrete specimen',
    scope: 'Create a record for the specimen or batch. Include the specimen ID, batch number, geometry and comparison group.',
    claim: 'Record crack closure as the effect. Specify width in millimetres, measurement locations and exposure conditions. Document the material’s role separately in the panel record if available.',
    design: 'Under materials and geometry, use the batch record for composition and dimensions. Link every measurement to a specimen and crack.'
  },
  house: {
    label: 'Building',
    scope: 'Create a record for the whole building. Panel F-04, the sensor network and the switchboard can have separate linked records.',
    claim: 'Document leak detection and restoration of the joint seal after gasket replacement. Specify that the sensor monitors moisture behind the panel and the test is planned.',
    references: [['DOE · wall moisture performance study', 'https://www.energy.gov/cmei/buildings/articles/moisture-performance-high-r-wall-systems-0']],
    missing: 'Obtain the DWG/BIM files, sensor power diagram and joint test results from a mock-up.'
  },
  facade: {
    label: 'Facade panel',
    scope: 'Create a record for panel F-04 with its exact location and assembly reference. Link the panel to the building record.',
    claim: 'Describe restoration of joint watertightness after seal replacement. Record the fastener wind-load check separately.',
    references: [['ASTM E3223/E3223M · specifying a wall mock-up', 'https://store.astm.org/e3223_e3223m-20.html']],
    missing: 'Obtain the joint section drawing, fastener calculation and spray test records before and after replacement.'
  },
  transport: {
    label: 'Car',
    scope: 'For the Living Car example, create a passport for the adaptive assembly. Describe the whole vehicle in a separate passport and link the assembly to it.',
    claim: 'Describe how the action is chosen using the damage estimate and available energy. Record residual damage, peak force and energy use as separate measures.',
    design: 'Identify the assembly, loading point and variables shared between vehicles. Link controller settings to the simulation model version.',
    missing: 'Independent reproduction requires individual run logs and configurations. Physical validation requires a separate bench test protocol.'
  },
  factory: {
    label: 'Robot-operated factory',
    scope: 'Create a record for the assembly line with cells R1 and R2. Identify the cells, buffer, line controller and inspection station.',
    claim: 'Describe how the line hands the next part to R2 after R1 stops. Explain how the log identifies the part that was already being processed.',
    references: [
      ['NIST · Manufacturing Robotics Testbed', 'https://www.nist.gov/laboratories/tools-instruments/manufacturing-robotics-testbed'],
      ['Study of redundancy in robotic assembly cells', 'https://link.springer.com/article/10.1007/s00170-024-13223-5']
    ],
    missing: 'Obtain the line layout, power calculation and virtual run log with R1/R2 events, tray IDs and inspection results.'
  },
  ship: {
    label: 'Vessel',
    scope: 'Create a record for the vessel or its electrical system. Map sections A/B and critical loads to compartments on the drawing.',
    claim: 'Identify the systems retained after loss of section A: communications, navigation and machinery monitoring. Record the permissible interruption for each load.',
    references: [['ABB · fault-tolerant, reconfigurable shipboard power', 'https://new.abb.com/news/detail/24670/autonomy-requires-fault-tolerant-reconfigurable-and-connected-electrical-grid-for-propulsion']],
    missing: 'Obtain the general arrangement drawing, switchboard diagram, power balance and section failure scenario log.'
  },
  aviation: {
    label: 'Aircraft and adaptive wing',
    scope: 'Create a record for the wing and define the model boundary: geometry, twist actuator and flight control interface.',
    claim: 'Document adaptation of wing geometry. At the same lift, report deflection, stress and drag separately for both configurations.',
    design: 'Tie the geometry, boundary conditions and actuator model to one operating case. Label the table values as simulated.',
    references: [['NASA · ACTE, a reference flight test of a morphing wing', 'https://www.nasa.gov/reference/acte/']],
    missing: 'Reproduction requires geometry files, loads and solver settings. Validation beyond the model requires bench measurements and a test protocol.'
  },
  grid: {
    label: 'Power station and distribution network',
    scope: 'Create a record for the network section from S1/S2 to the critical loads. Identify the model boundary, F1/F2 feeders and tie T1.',
    claim: 'Describe restoration of power via the alternate route in the model. Record the voltage ranges and backup feeder loading limit.',
    references: [['PNNL · reliability evaluation of a self-healing distribution system with a microgrid', 'https://www.pnnl.gov/publications/integrating-transactive-energy-reliability-evaluation-self-healing-distribution-system']],
    missing: 'Obtain the single-line diagram, load parameters, power-flow results and simulated outage log.'
  },
  infrastructure: {
    label: 'Viaduct and repair section',
    scope: 'Create a record for the repair section and locate it on the viaduct drawing. Record area, repair date and material.',
    claim: 'Start by documenting where the repair material was applied. Assess crack closure and reduced leakage separately using follow-up inspections.',
    design: 'Mark the repair boundary and fixed observation points on the drawing. Record the product used and its link to the section.',
    missing: 'Obtain follow-up inspection records and matching photos and measurements of the same locations.'
  },
  robotics: {
    label: 'Robot',
    scope: 'Create a record for an individual robot. Document the body, actuator and sensor configuration, controller version and test conditions.',
    claim: 'Describe locomotion recovery after a leg configuration change and the selection of a new gait. Explain how distance travelled is compared over equal time windows.',
    design: 'Map sensor and actuator channels to the joints. Record how the controller updates the body model and commands the new gait.',
    references: [['Science · original study of self-modelling and locomotion recovery', 'https://doi.org/10.1126/science.1133687']],
    missing: 'Reproduction requires motion logs, baseline and changed configurations, controller version and test protocol.'
  },
  other: {
    label: 'Recovery rule',
    scope: 'Create a record for a version of the software rule. Identify the truss model as its testbed.',
    claim: 'Record the initial state, available reserve, possible actions and functional criterion. Identify the scenario in which the advantage reverses.',
    design: 'Document the input schema, action-selection order and the state returned by the rule. Record the simulator limits and comparison step.',
    missing: 'A reproducible run requires the code version, scenario configurations and original per-branch logs.'
  }
};
