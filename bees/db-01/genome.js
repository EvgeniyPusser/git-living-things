// The genome DB-01 of the drone bee: the first generation of the Living Things drone species.
//
// The body is a real one — the Bitcraze Crazyflie 2.1, an open nano-quadrotor — and every real number below
// carries the page it was read from. What does not exist yet (goals, healing, what to take from the DNA base,
// how the hive builds) is marked [INVENTED]; what is not published is marked [OPEN].
//
// The address of a gene is organ / kind / number, the nine organs every Living Things object shares
// (docs/object-frame.md, morphogenesis/genes.js). kind is "project" (changes only with the owner's consent)
// or "free" (the drone and the hive may change it in life).

const DATASHEET = 'https://www.bitcraze.io/documentation/hardware/crazyflie_2_1/crazyflie_2_1-datasheet.pdf';
const BATTERY = 'https://www.bitcraze.io/documentation/hardware/250mah_battery/250mah_battery-datasheet.pdf';
const PROPELLER = 'https://www.bitcraze.io/products/propellers-47-17/';
const AI_DECK = 'https://www.bitcraze.io/products/ai-deck/';
const BRAIN = 'https://arxiv.org/abs/1805.01831';
const NASA = 'https://data.nasa.gov/dataset/li-ion-battery-aging-datasets';

const gene = (address, key, label, value, unit, source, kind = 'free') =>
  ({ address, organ: address.split('/')[0], key, label, value, unit, source, kind });

// Masses of single parts. Bitcraze publishes the whole drone (29 g), the battery (7.1 g), the 47-17 propeller
// (0.3 g) and the AI-deck (4.4 g); it does not publish the motor or the bare frame and board. The motor mass is
// our estimate; the frame and board take what is left of the 29 g, so the body still weighs what the datasheet says.
const MOTOR_G = 2.0;
const FRAME_AND_BOARD_G = Math.round((29 - 7.1 - 4 * 0.3 - 4 * MOTOR_G) * 10) / 10;   // 12.7 g

export const genome = [
  // --- body and skeleton ---------------------------------------------------------------------
  gene('body/form/1', 'takeoffMass_g', 'Takeoff mass of the bare body', 29, 'g', DATASHEET, 'project'),
  gene('body/form/2', 'size_mm', 'Size, motor to motor', [92, 92, 29], 'mm', DATASHEET, 'project'),
  gene('body/form/3', 'slots', 'Body plan: the slots the hive fills', [
    { slot: 'frame', part: 'frame and mainboard (STM32F405, nRF51822)', count: 1, mass_g: FRAME_AND_BOARD_G,
      source: '[OPEN: not published per part; 29 g minus the parts below] ' + DATASHEET },
    { slot: 'motor', part: '7 mm DC coreless motor', count: 4, mass_g: MOTOR_G,
      source: '[INVENTED: estimate, Bitcraze does not publish the motor mass] ' + DATASHEET },
    { slot: 'propeller', part: 'two-blade propeller, 47 mm', count: 4, mass_g: 0.3, source: PROPELLER },
    { slot: 'battery', part: '250 mAh LiPo, 1 cell', count: 1, mass_g: 7.1, source: BATTERY },
    { slot: 'ai_deck', part: 'AI-deck: GAP8 micro-brain and camera', count: 1, mass_g: 4.4, source: AI_DECK },
    { slot: 'healing_reserve', part: 'healing substance reserve', count: 1, mass_g: 0.5,
      source: '[INVENTED: see the self-healing card]' }
  ], '', '[OPEN] masses per part as stated in each slot', 'project'),
  gene('body/limit/1', 'payloadMax_g', 'Maximum recommended payload', 15, 'g', DATASHEET, 'project'),

  // --- senses ------------------------------------------------------------------------------
  gene('senses/organ/1', 'imu', 'Motion sense: 3-axis accelerometer and gyroscope', 'BMI088', '', DATASHEET, 'project'),
  gene('senses/organ/2', 'pressure', 'Height sense: pressure sensor', 'BMP388', '', DATASHEET, 'project'),
  gene('senses/organ/3', 'vision', 'Sight: QVGA camera on the AI-deck', 'Himax HM01B0', '', 'https://arxiv.org/abs/2601.07476', 'project'),
  gene('senses/behaviour/1', 'senseOwnWear', 'Reads its propellers’ vibration and its battery’s state as its own wear', true, '',
    '[INVENTED: the signal is real (propeller run-to-failure study), carrying it on board is ours]'),

  // --- nerves -------------------------------------------------------------------------------
  gene('nerves/organ/1', 'radioRange_m', 'Radio range, line of sight', 1000, 'm', DATASHEET, 'project'),
  gene('nerves/behaviour/1', 'swarmMessage', 'What it tells its neighbours', ['wear', 'reserve', 'alarm'], '',
    '[INVENTED: see the swarm card]'),

  // --- brain --------------------------------------------------------------------------------
  gene('brain/organ/1', 'brainChip', 'Micro-brain', 'GAP8, octa-core RISC-V cluster', '', BRAIN, 'project'),
  gene('brain/organ/2', 'brainPower_mW', 'Power of the navigation brain, on average', 64, 'mW', BRAIN, 'project'),
  gene('brain/goal/1', 'goalLadder', 'Goals, in order', ['hold in the air', 'do the work', 'spare itself',
    'give its experience to the base'], '', '[INVENTED: see the micro-brain card]', 'project'),

  // --- blood and metabolism -----------------------------------------------------------------
  gene('blood/organ/1', 'batteryCapacity_mAh', 'Battery capacity, new', 250, 'mAh', BATTERY, 'project'),
  gene('blood/organ/2', 'batteryVoltage_V', 'Battery nominal voltage', 3.7, 'V', BATTERY, 'project'),
  gene('blood/limit/1', 'batteryEndOfLifeFade', 'Capacity lost when a battery is spent', 0.3, '',
    NASA, 'project'),
  gene('blood/organ/3', 'flightTime_min', 'Flight time of the bare body with a new battery', 7, 'min', DATASHEET, 'project'),
  gene('blood/organ/4', 'hoverPowerCalibration', 'Hover power = this × mass^1.5 (W, kg)',
    Math.round((0.25 * 3.7 * 3600 / (7 * 60)) / Math.pow(0.029, 1.5)), 'W/kg^1.5',
    '[INVENTED: one coefficient, calibrated to the datasheet: 29 g flies 7 min] ' + DATASHEET),
  gene('blood/behaviour/1', 'returnReserve', 'Share of energy always kept to get home', 0.2, '',
    '[INVENTED: see the feeding card]'),
  gene('blood/organ/5', 'chargeTime_min', 'Charging time of a new battery', 40, 'min', DATASHEET, 'project'),

  // --- immunity and healing -----------------------------------------------------------------
  gene('immunity/organ/1', 'healingReserve_g', 'Healing substance carried', 0.5, 'g', '[INVENTED: see the self-healing card]'),
  gene('immunity/limit/1', 'maxHealableCrack_mm', 'Longest propeller crack it closes itself', 5, 'mm',
    '[INVENTED: target of the self-healing card]'),

  // --- memory and genes ---------------------------------------------------------------------
  gene('memory/organ/1', 'lifeRecord', 'What it records of its life', ['cycles', 'flight hours', 'vibration', 'wounds',
    'hard landings', 'dangers'], '', '[INVENTED: see the body-and-wear card]'),
  gene('memory/behaviour/1', 'takeFromBase', 'What it takes from the DNA base at birth', 'rules that helped bodies like its own, tested',
    '', '[INVENTED: see the DNA base card]', 'project'),
  gene('memory/organ/2', 'generation', 'Generation', 1, '', '[INVENTED: DB-01 is the first]', 'project'),

  // --- growth (how the hive builds it) ------------------------------------------------------
  gene('growth/behaviour/1', 'assemblyOrder', 'Order in which the hive fills the slots',
    ['frame', 'motor', 'propeller', 'ai_deck', 'healing_reserve', 'battery'], '',
    '[INVENTED: battery last, so the body is never powered while it is built]', 'project'),
  gene('growth/limit/1', 'usedPartWearLimit', 'Highest wear at which a used part is still taken (inclusive)', 0.5, '',
    '[INVENTED: see the death-and-recycling card]'),
  gene('growth/limit/2', 'assemblyTolerance_mm', 'How far a part may sit off its place when fitted', 0.2, 'mm',
    '[INVENTED: assembly tolerance of the hive]'),

  // --- movement -----------------------------------------------------------------------------
  gene('movement/organ/1', 'rotors', 'Rotors', 4, '', DATASHEET, 'project'),
  gene('movement/behaviour/1', 'wearPowerPenalty', 'Extra hover power from fully worn motors and propellers', 0.1, '',
    '[INVENTED: worn parts cost up to 10% more power]')
];
