// Схема зачатка, версия 1 — из платформы (platform/, раздел 4 «Зачаток»).
// Геном каждого объекта устроен по ней: 7 разделов зачатка, алфавит наследственности, уровень доказанности.
// Схема будет меняться по опыту. Её читают платформа (таблица §4), а дальше — редактор паспорта
// (цели генома) и черновой геном. Поля — ключи из taxonomy.js: houseFields — поля проекта дома,
// passportFields — общие поля паспорта (с 2026-12-03 туда входят и ячейки живой вещи, livingFields).
export const germVersion = 1;

export const germ = [
  {
    key: 'emergence', kind: 'section', anchor: 's4',
    label: ['Возникновение', 'Emergence'],
    text: ['задача и участок · объёмная модель · каркас и оболочка · энергия и ресурсы',
      'brief and site · 3D model · frame and envelope · power and resources'],
    houseFields: ['projectBrief', 'spatialProject', 'structureProject', 'supplyProject'],
    passportFields: ['frame', 'body', 'networks', 'composition', 'characteristics', 'materialsChange']
  },
  {
    key: 'functioning', kind: 'section', anchor: 's4',
    label: ['Функционирование', 'Functioning'],
    text: ['карта гомеостаза · система гомеостаза · нервная система и журнал',
      'homeostasis map · homeostasis control · nervous system and log'],
    houseFields: [],
    passportFields: ['homeostasisMap', 'homeostasisControl', 'nervousSystem', 'control', 'subsystems', 'interfaces']
  },
  {
    key: 'emergency', kind: 'section', anchor: 's4',
    label: ['Экстренное', 'Emergency'],
    text: ['реакция на повреждение и разрушение', 'response to damage and destruction'],
    houseFields: [],
    passportFields: ['situations', 'damageScenarios', 'conditions']
  },
  {
    key: 'regeneration', kind: 'section', anchor: 's4',
    label: ['Регенерация', 'Regeneration'],
    text: ['система самовосстановления', 'self-recovery system'],
    houseFields: [],
    passportFields: ['selfRecovery', 'recoveryPlan', 'maintenance']
  },
  {
    key: 'growth', kind: 'section', anchor: 's4',
    label: ['Рост', 'Growth'],
    text: ['морфогенез и изменение конфигурации · планирование судьбы', 'morphogenesis and reconfiguration · lifecycle'],
    houseFields: [],
    passportFields: ['morphogenesis', 'lifecyclePlan', 'wishes']
  },
  {
    key: 'limit', kind: 'section', anchor: 's4',
    label: ['Предел', 'Limit'],
    text: ['Конституция объекта · Конституция отношений с хозяевами', 'object Constitution · Constitution for relations with owners'],
    houseFields: [],
    passportFields: ['constitution', 'ownerConstitution', 'rules', 'transfer']
  },
  {
    key: 'failure', kind: 'section', anchor: 's4',
    label: ['Провал', 'Failure'],
    text: ['каскадный отказ · разборка', 'cascading failure · disassembly'],
    houseFields: [],
    passportFields: ['damageScenarios', 'lifecyclePlan']
  },
  {
    key: 'alphabet', kind: 'alphabet', anchor: 's4',
    label: ['Алфавит наследственности', 'Alphabet of heredity'],
    text: ['минимальный набор датчиков — что не оцифровано, не может быть унаследовано никогда',
      'minimum sensor set — what is not digitised can never be inherited'],
    houseFields: [],
    passportFields: ['minimumSensors', 'sensors']
  },
  {
    key: 'evidence', kind: 'evidence', anchor: 's4',
    label: ['Уровень доказанности', 'Evidence level'],
    text: ['доказательства, испытания и версии', 'evidence, verification and revisions'],
    houseFields: [],
    passportFields: ['verificationPack', 'dataProcedure', 'sources']
  }
];
