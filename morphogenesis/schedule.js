// How the house was actually built: the contractor's own work schedule (schependomlaan/schedule.json,
// read by scripts/model-schedule.mjs from the As Planned model), turned into the order the page grows it in.
//
// Every task is one of four kinds:
//   prepare — setting out, formwork, propping: the part's place is made ready, the part is not there yet
//   make    — laying, gluing, placing, brickwork, pouring: the part comes into being
//   work    — reinforcement, services, topping, sealing: done to a part already standing
//   finish  — the closing task that lists every part; it makes only what nothing else made
// A part is born at its first "make" task. Reinforcement and services are not drawn in this model at
// all: they exist here only as work done to the parts, and the page says so.

const PREPARE = /^(Setting out|Setting the profile|Formwork|Edge formwork|Foundation formwork|Propping)/;
const WORK = /^(Reinforcement|Services|Bringing in the utilities|Sealing the ground|Topping|Backfilling|Scaffolding)/;
const FINISH = /^Finishing$/;

export function kindOf(task) {
  if (FINISH.test(task.name)) return 'finish';
  if (PREPARE.test(task.name)) return 'prepare';
  if (WORK.test(task.name)) return 'work';
  return 'make';
}

// What a kind of work means, said once, plainly. Keys are the start of the English task name.
export const WORK_WORDS = {
  Reinforcement: 'Steel bars are tied into these parts before the concrete goes in. The model does not draw the steel: '
    + 'a field for kilograms of steel per cubic metre is there on 1,394 parts, and it is empty.',
  Services: 'Pipes and cables are laid into the floor before it is poured. The model does not draw them.',
  'Bringing in the utilities': 'Water, power and the sewer are brought onto the site. Not drawn in the model.',
  'Sealing the ground': 'The ground under the house is sealed. Not drawn in the model.',
  Topping: 'Concrete is poured over the hollow-core planks to tie them into one floor.',
  Backfilling: 'Earth goes back around the lift pit.',
  Scaffolding: 'Scaffolding goes up around the house for the bricklayers. It is not in the model.'
};
export const PREPARE_WORDS = 'The place of these parts is made ready — set out, shuttered or propped. They show as timber until they are made.';

export function workWords(name) {
  const key = Object.keys(WORK_WORDS).find(start => name.startsWith(start));
  return key ? WORK_WORDS[key] : '';
}

// The schedule as the page plays it: tasks in date order, each part's birth, and the order of growth.
export function plan(schedule, known) {
  const tasks = schedule.tasks.map((task, index) => ({ ...task, index, kind: kindOf(task) }));
  const birth = new Map();      // part -> index of the task that makes it
  const ready = new Map();      // part -> index of the first task that prepares it
  for (const task of tasks) {
    if (task.kind !== 'make') continue;
    for (const part of task.parts) if (!birth.has(part)) birth.set(part, task.index);
  }
  for (const task of tasks) {
    if (task.kind !== 'finish') continue;
    for (const part of task.parts) if (!birth.has(part)) birth.set(part, task.index);
  }
  for (const task of tasks) {
    if (task.kind !== 'prepare') continue;
    for (const part of task.parts) {
      if (!ready.has(part) && (!birth.has(part) || birth.get(part) > task.index)) ready.set(part, task.index);
    }
  }
  for (const task of tasks) {
    task.makes = task.parts.filter(part => birth.get(part) === task.index);
    task.readies = task.parts.filter(part => ready.get(part) === task.index);
  }
  // The order the genome grows the parts in: by the task that made them; parts the schedule does not
  // name come after, in the order the caller already had them.
  const order = [];
  for (const task of tasks) order.push(...task.makes);
  const scheduled = new Set(order);
  const unscheduled = (known || []).filter(part => !scheduled.has(part));
  return { tasks, birth, ready, order, unscheduled };
}

// Months, as chapters: "March 2015".
export function monthOf(date) {
  const d = new Date(date.slice(0, 10) + 'T12:00:00Z');
  return d.toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' });
}

export function dayOf(date, first) {
  const d = new Date(date.slice(0, 10) + 'T12:00:00Z');
  const f = new Date(first.slice(0, 10) + 'T12:00:00Z');
  return { label: d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }),
    day: Math.round((d - f) / 86400000) + 1 };
}
