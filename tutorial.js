// Шаги обучалки паспорта (spec 2026-12-03-passport-tutorial): автор заполняет ячейки живой вещи своим знанием,
// по шагам, в порядке зародыша (germ.js). Поля — ключи passportFields; особые — specialFields (группы и выборы формы).
// Примеры — только для подсказки, из разных областей; в интерфейсе помечены как примеры.
export const specialFields = ['title', 'type', 'level', 'stage', 'domains', 'domainFields', 'claims', 'relations', 'files', 'visibility'];

export const steps = [
  {
    key: 'about',
    label: ['Об объекте', 'About the object'],
    question: ['Что это за объект, кто его автор и к какой области он относится?',
      'What is the object, who made it, and which field does it belong to?'],
    examples: [],
    fields: ['title', 'author', 'organization', 'description', 'type', 'level', 'stage', 'domains']
  },
  {
    key: 'body',
    label: ['Тело', 'Body'],
    question: ['Из чего состоит ваш объект: каркас, оболочка, материалы, сети? И как его материалы меняются со временем?',
      'What is your object made of: frame, envelope, materials, networks? And how do its materials change over time?'],
    examples: [
      ['Дом: каркас из клееного дерева, сменные кассеты стен; древесина набирает влагу у швов.',
        'House: glulam frame, replaceable wall cassettes; the timber takes up moisture at the joints.'],
      ['Мост: бетонные балки на опорах; бетон трескается и карбонизируется, арматура ржавеет.',
        'Bridge: concrete beams on piers; the concrete cracks and carbonates, the rebar corrodes.'],
      ['Робот: алюминиевый корпус, приводы суставов, батарея; резина захвата твердеет и трескается.',
        'Robot: aluminium body, joint actuators, battery; the gripper rubber hardens and cracks.']
    ],
    fields: ['frame', 'body', 'composition', 'characteristics', 'networks', 'materialsChange', 'domainFields']
  },
  {
    key: 'life',
    label: ['Жизнь', 'Life'],
    question: ['Что ваш объект должен держать постоянным? Что он чувствует, как узнаёт о своём состоянии и кто им управляет — человек, программа, ИИ?',
      'What must your object keep constant? What does it sense, how does it know its own state, and who controls it — a person, a program, AI?'],
    examples: [
      ['Дом держит сухими стены и тёплыми комнаты: датчики влаги в швах, контроллер включает вентиляцию.',
        'A house keeps its walls dry and rooms warm: moisture sensors in the joints, a controller turns on ventilation.'],
      ['Машина держит температуру батареи: датчики, насос охлаждения, программа меняет мощность зарядки.',
        'A car keeps its battery temperature: sensors, a cooling pump, software adjusts the charging power.'],
      ['Робот держит равновесие: гироскоп и датчики силы в ногах, нейросеть выбирает следующий шаг.',
        'A robot keeps its balance: a gyroscope and force sensors in the legs, a neural network picks the next step.']
    ],
    fields: ['homeostasisMap', 'homeostasisControl', 'sensors', 'minimumSensors', 'nervousSystem', 'control', 'subsystems', 'interfaces']
  },
  {
    key: 'situations',
    label: ['Что может случиться', 'What can happen'],
    question: ['Что может случиться с вашим объектом за его жизнь? Какие повреждения и отказы возможны, и что будет, если один отказ потянет за собой другие?',
      'What can happen to your object during its life? Which damage and failures are possible, and what happens if one failure drags others along?'],
    examples: [
      ['Дом: протечка кровли, землетрясение, пожар на кухне, жильцы закрыли вентиляцию.',
        'House: a roof leak, an earthquake, a kitchen fire, occupants block the ventilation.'],
      ['Самолёт: удар птицы, обледенение крыла, отказ одного двигателя.',
        'Aircraft: a bird strike, wing icing, loss of one engine.'],
      ['Дорога: перегруженные грузовики, морозы и оттепели, размыв насыпи ливнем.',
        'Road: overloaded trucks, freeze–thaw cycles, a downpour washing out the embankment.']
    ],
    fields: ['situations', 'damageScenarios', 'conditions']
  },
  {
    key: 'healing',
    label: ['Заживление', 'Healing'],
    question: ['Что в вашем объекте ломается и как он мог бы сам это залечить? Что приходится чинить и обслуживать регулярно?',
      'What breaks in your object, and how could it heal itself? What needs regular repair and service?'],
    examples: [
      ['Дом: датчик находит мокрый шов, дом заказывает новую кассету, команда меняет её за день.',
        'House: a sensor finds a wet joint, the house orders a new cassette, the crew swaps it in a day.'],
      ['Бетон: капсулы с бактериями заполняют трещины известью.',
        'Concrete: capsules with bacteria fill cracks with limestone.'],
      ['Робот: переносит нагрузку на здоровые суставы и сам едет на станцию замены.',
        'Robot: shifts the load to healthy joints and drives itself to the swap station.']
    ],
    fields: ['selfRecovery', 'recoveryPlan', 'maintenance']
  },
  {
    key: 'growth',
    label: ['Рост и судьба', 'Growth and fate'],
    question: ['Как ваш объект развивается и меняет форму, как стареет и чем кончает свою жизнь? Чего вам хотелось бы, но пока никак?',
      'How does your object develop and change shape, how does it age, and how does its life end? What would you like it to do that is not possible yet?'],
    examples: [
      ['Дом: пристраивает комнату, когда растёт семья; через 60 лет разбирается на модули для других домов.',
        'House: adds a room when the family grows; after 60 years it is taken apart into modules for other houses.'],
      ['Машина: обновляет программу и узлы, батарея уходит во вторую жизнь накопителем.',
        'Car: updates its software and parts; the battery gets a second life as storage.'],
      ['Хотелось бы: стена сама выращивает новый слой утеплителя — пока нет такого материала.',
        'Wanted: a wall that grows a new insulation layer by itself — no such material exists yet.']
    ],
    fields: ['morphogenesis', 'lifecyclePlan', 'wishes']
  },
  {
    key: 'rules',
    label: ['Правила', 'Rules'],
    question: ['Что вашему объекту можно и нельзя делать самому? Как он договаривается с хозяевами, людьми рядом и окружающей средой?',
      'What may your object do on its own, and what not? How does it deal with its owners, people nearby and its surroundings?'],
    examples: [
      ['Дом сам включает вентиляцию, но не открывает двери без хозяина.',
        'A house turns on ventilation by itself, but never opens the doors without the owner.'],
      ['Робот останавливается, если рядом человек, и спрашивает оператора.',
        'A robot stops when a person is near and asks the operator.'],
      ['Дорога сообщает городу о трещине, но ремонт назначает служба.',
        'A road reports a crack to the city, but the road service schedules the repair.']
    ],
    fields: ['constitution', 'ownerConstitution', 'ownerInterface', 'environmentInterface', 'rules', 'transfer']
  },
  {
    key: 'evidence',
    label: ['Свойства живого и доказательства', 'Living properties and evidence'],
    question: ['Какие свойства живого есть у вашего объекта и чем это подтверждено: идея, расчёт, опыт или работа в жизни?',
      'Which properties of a living thing does your object have, and what supports it: an idea, a calculation, a test or real operation?'],
    examples: [
      ['Самодиагностика: датчики влаги нашли 3 мокрых шва из 3 в испытании (эксперимент).',
        'Self-diagnosis: moisture sensors found 3 of 3 wet joints in a test (experiment).'],
      ['Восстановление: модель показывает, что замена кассеты занимает 6 часов (симуляция).',
        'Recovery: a model shows that a cassette swap takes 6 hours (simulation).']
    ],
    fields: ['claims', 'verificationPack', 'dataProcedure', 'sources', 'license', 'changes', 'relations', 'files']
  },
  {
    key: 'save',
    label: ['Сохранить', 'Save'],
    question: ['Кто видит паспорт: только вы или все? Сохраните черновик или опубликуйте.',
      'Who can see the passport: only you or everyone? Save a draft or publish.'],
    examples: [],
    fields: ['visibility']
  }
];
