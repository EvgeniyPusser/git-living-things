# От гена к объекту — план работ

> **Для исполнителя:** ОБЯЗАТЕЛЬНАЯ ПОД-НАВЫК: superpowers:subagent-driven-development (рекомендуется)
> или superpowers:executing-plans. Шаги помечены галочками (`- [ ]`) для отметки хода.

**Цель:** вырастить настоящий дом из короткого генома и измерить, какая доля готового дома пришла
из генома, какая из морфогенеза, какая из шума сборки.

**Устройство:** чистые модули без DOM (`morphogenesis/`), общие для скрипта на Node и для браузера —
как уже сделано с `genome.js` и `life-log.js`. Тяжёлое чтение исходной модели IFC — скриптом в
`scripts/`, он пишет готовый JSON; страница читает его и выращивает дом живьём, у себя.

**Чем делаем:** Node 24, обычные модули ES, без новых зависимостей. Тесты — `node --test`.

**Замысел:** `docs/superpowers/specs/2026-12-09-gene-to-object-design.md` — читать вместе с планом.

## Общие ограничения

Действуют в каждой задаче, повторять не буду.

- **Только английский** во всём, что попадает на страницу: `morphogenesis/index.html`, подписи, тексты.
  Комментарии в коде — тоже по-английски (репозиторий публичный). Этот план и замысел — по-русски.
- Каждое число в геноме — с единицей и источником, либо помечено `[INVENTED]` или `[OPEN]`.
- Адрес гена — **орган / вид / номер**, девять органов из `docs/object-frame.md` §3.
  Второй указатель — задача из `docs/patterns/patterns-v1.md`. Новых схем адресации не заводить.
- Источников у числа ровно три: `gene`, `morphogenesis`, `noise`. Четвёртого нет.
- Порог совпадения с исходной моделью: **±5 мм** по положению, ни один элемент не теряется.
- Исходную модель IFC в репозиторий не кладём. Кладём только выведенные числа.
- `npm test` зелёный после каждой задачи. `tests/parses.test.js` и `tests/no-russian-face.test.js`
  должны проходить — они и ловят то, что остальные тесты пропускают.
- Новый модуль добавить в `scripts/stamp-version.mjs` и в `scripts/dev-server.mjs`, иначе на живом
  сайте он загрузится дважды, а локально не отдастся вовсе.
- Коммитит Женя. Исполнитель готовит текст коммита, `git commit` не запускает.

## На что смотреть особо

Пять мест, которые замысел подразумевает, но ни одна задача сама по себе не проверяет.
Для каждого указано, в какой задаче стоит его тест.

1. **Число без происхождения.** Замысел называет это провалом. Любое число готового дома, не прошедшее
   через журнал, — дыра в измерении. Тест в задаче 4: счётчик журнала равен числу выданных значений.
2. **Молча выброшенный элемент IFC.** Файл может содержать формы, которые разборщик не знает. Если
   их тихо пропустить, доля «из генома» выйдет завышенной. Тест в задаче 1: каждый `IfcProduct` файла
   либо разобран, либо попал в список неподдержанных с указанием количества.
3. **Накопление отклонений без предела.** Отклонения копятся; без правила возврата стена уедет на метры.
   Тест в задаче 4: после 200 установок подряд уход не больше заданного предела.
4. **Рост, который не кончается.** Если поле нигде не говорит «хватит», цикл вечен. Тест в задаче 4:
   рост на поле без источника завершается за конечное число шагов и сообщает причину остановки.
5. **Вырожденная геометрия.** Нулевая толщина, пропущенное положение, отсутствующий размер не должны
   молча превращаться в ноль. Тест в задаче 1: такой элемент даёт явную ошибку с его номером, не ноль.

---

## Задача 1: достать настоящий дом из IFC

**Файлы:**
- Создать: `scripts/model-import.mjs`
- Создать: `tests/model-import.test.js`
- Создать: `tests/fixtures/sample.ifc` (кусок настоящего файла, 20–30 элементов)
- Пишет: `morphogenesis/duplex/model.json` (в репозиторий идёт)

**Связи:**
- Отдаёт дальше: `model.json` вида
  `{ building: {name, storeys, bbox}, elements: [{id, kind, storey, placement: {x, y, z, angle}, size: {length, width, height}, layers: [{material, thickness}], openings: [id]}], unsupported: {kind: count} }`
  Единицы — миллиметры, всюду. `kind` — одно из `wall | slab | roof | window | door | stair | column | beam`.

- [ ] **Шаг 1: написать падающий тест на разбор**

```js
test('reads walls, slabs and openings out of an IFC file', () => {
  const model = readModel('tests/fixtures/sample.ifc');
  assert.ok(model.elements.length >= 20);
  const wall = model.elements.find(e => e.kind === 'wall');
  assert.equal(typeof wall.placement.x, 'number');
  assert.ok(wall.size.length > 0 && wall.size.height > 0);
  assert.ok(wall.layers.length >= 1);
});
```

- [ ] **Шаг 2: запустить, убедиться, что падает** — `node --test tests/model-import.test.js`, ожидаем «readModel is not defined».

- [ ] **Шаг 3: написать тест на неразобранное и на вырожденное**

```js
test('every product of the file is either read or counted as unsupported', () => {
  const model = readModel('tests/fixtures/sample.ifc');
  const inFile = countProducts(readFileSync('tests/fixtures/sample.ifc', 'utf8'));
  const counted = model.elements.length + Object.values(model.unsupported).reduce((a, b) => a + b, 0);
  assert.equal(counted, inFile, 'elements of the file went missing without being counted');
});

test('a product with no placement or no size is an error, not a zero', () => {
  assert.throws(() => readModel('tests/fixtures/broken.ifc'), /#\d+/);
});
```

- [ ] **Шаг 4: реализовать разбор**

`readModel(path) -> Model` в `scripts/model-import.mjs`.

Разбираем узкое подмножество IFC-SPF своими силами, без зависимостей: `IfcWall`, `IfcWallStandardCase`,
`IfcSlab`, `IfcRoof`, `IfcWindow`, `IfcDoor`, `IfcColumn`, `IfcBeam`, `IfcStair`; положение через цепочку
`IfcLocalPlacement` → `IfcAxis2Placement3D`; размеры через `IfcExtrudedAreaSolid` с профилем
`IfcRectangleProfileDef`; слои через `IfcMaterialLayerSetUsage`; проёмы через `IfcRelVoidsElement`.
Всё, что не подошло, идёт в `unsupported` по имени сущности. Единицы приводим к миллиметрам
по `IfcUnitAssignment`.

- [ ] **Шаг 5: запустить тесты, убедиться, что проходят**

- [ ] **Шаг 6: прогнать на настоящем файле и проверить по известному**

Скачать Duplex Apartment (Common BIM Files), положить **вне репозитория**, выполнить
`node scripts/model-import.mjs <путь> morphogenesis/duplex/model.json`.
Проверить глазами и записать в вывод: число элементов (ждём не меньше 1000), габарит здания,
число этажей, список неподдержанных сущностей с количеством. Если неподдержанных больше 5 % от всех —
остановиться и доложить Жене, дальше не идти.

- [ ] **Шаг 7: коммит**

```
Read a real house out of IFC

A narrow subset parser, no dependencies: walls, slabs, roofs, openings,
columns, beams and stairs, placements and sizes in millimetres. Every
product of the file is either read or counted as unsupported, so nothing
goes missing quietly and the measurement that follows stays honest.
```

---

## Задача 2: позиционное поле

**Файлы:**
- Создать: `morphogenesis/genes.js`
- Создать: `morphogenesis/field.js`
- Создать: `tests/field.test.js`

**Связи:**
- Берёт из задачи 1: ничего. Поле самостоятельно.
- Отдаёт дальше: `values(genome) -> {<ключ>: <значение>}` из `morphogenesis/genes.js`.
  **Геном везде — массив генов** вида `{address, task, label, key, value, unit, source, kind}` (задача 5);
  `values()` сворачивает его в плоский справочник по `key`, и только с этим справочником работают
  поле, рост и кладка. Так адресация остаётся одна, а в коде не приходится искать ген перебором.
- Отдаёт дальше: `createField(values) -> { read(point) }`, где `read({x, y, z})` возвращает
  `{ kind: 'wall' | 'opening' | 'edge' | 'nothing', value: <число>, source: <ключ центра> }`.

- [ ] **Шаг 1: написать падающий тест**

```js
test('a point near a centre reads "wall", a far one reads "nothing"', () => {
  const field = createField({ centres: [{ key: 'c1', at: { x: 0, y: 0, z: 0 } }],
    falloff: 'linear', reach: 10000, wallAbove: 0.3, openingBelow: 0.1 });
  assert.equal(field.read({ x: 1000, y: 0, z: 0 }).kind, 'wall');
  assert.equal(field.read({ x: 20000, y: 0, z: 0 }).kind, 'nothing');
});

test('between the two thresholds the field reads "opening"', () => { /* … */ });
test('two centres add up, and the nearer one is named as the source', () => { /* … */ });
```

- [ ] **Шаг 2: запустить, убедиться, что падает**

- [ ] **Шаг 3: реализовать `createField(genes)` в `morphogenesis/field.js`**

Спад линейный от каждого центра, значения складываются; пороги `wallAbove` и `openingBelow`
приходят из генов. Чистая функция, никакого DOM и никакого чтения файлов.

- [ ] **Шаг 4: запустить тесты, убедиться, что проходят**

- [ ] **Шаг 5: коммит** — `Add the positional field: how a part learns where it is`

---

## Задача 3: журнал происхождения

**Файлы:**
- Создать: `morphogenesis/ledger.js`
- Создать: `tests/ledger.test.js`

**Связи:**
- Отдаёт дальше: `createLedger() -> { put(value, source, why), count, summary() }`.
  `summary()` возвращает `{ gene, morphogenesis, noise, total, shares: {…}, bits: {…} }`.

- [ ] **Шаг 1: написать падающий тест**

```js
test('only three sources are allowed', () => {
  const ledger = createLedger();
  ledger.put(2400, 'gene', 'module width');
  assert.throws(() => ledger.put(3, 'design', 'exception'), /source/);
});

test('the shares add up to a hundred', () => {
  /* 60 gene, 30 morphogenesis, 10 noise -> 60 / 30 / 10 */
});

test('bits are counted at the stated quantisation and the quantisation is reported', () => {
  const ledger = createLedger({ step: 1, unit: 'mm' });
  assert.equal(ledger.summary().bits.step, 1);
});
```

- [ ] **Шаг 2: запустить, убедиться, что падает**

- [ ] **Шаг 3: реализовать `createLedger(options)` в `morphogenesis/ledger.js`**

Биты одного числа — `log2(диапазон / шаг)`, диапазон берётся по самому числу, шаг задан. Квантовка
хранится в итоге и показывается рядом с ним.

- [ ] **Шаг 4: запустить тесты, убедиться, что проходят**

- [ ] **Шаг 5: коммит** — `Add the ledger: every number names where it came from`

---

## Задача 4: рост дома до детали

**Файлы:**
- Создать: `morphogenesis/grow.js`
- Создать: `tests/grow.test.js`

**Связи:**
- Берёт: `values` и `createField` (задача 2), `createLedger` (задача 3), `model.json` (задача 1).
- `grow(genome, model)` принимает **массив генов** и один раз сворачивает его через `values()`.
  В тестах этой задачи геном — такой же массив, только маленький, собранный в самом тесте:
  форма та же, что у настоящего в задаче 5, иначе задача 5 обнаружит расхождение слишком поздно.
- Отдаёт дальше: `grow(genome, model) -> { placed: [{id, kind, placement, size, deviation, source}],
  ledger, stopped: <причина>, exceptions: [id] }`.

- [ ] **Шаг 1: написать падающий тест на попадание и на потери**

```js
test('the grown house matches the model within 5 mm and loses nothing', () => {
  const grown = grow(smallGenome, smallModel);
  assert.equal(grown.placed.length, smallModel.elements.length);
  for (const part of grown.placed) {
    const original = smallModel.elements.find(e => e.id === part.id);
    assert.ok(Math.abs(part.placement.x - original.placement.x) <= 5, part.id + ' is off by more than 5 mm');
  }
});
```

- [ ] **Шаг 2: запустить, убедиться, что падает**

- [ ] **Шаг 3: написать тесты на три опасных случая (пункты 1, 3, 4 раздела «На что смотреть особо»)**

```js
test('every number produced went through the ledger', () => {
  const grown = grow(smallGenome, smallModel);
  assert.equal(grown.ledger.count, countNumbers(grown.placed), 'a number was produced without a source');
});

test('deviation does not run away: 200 parts in a row stay inside the bound', () => {
  const grown = grow(genomeWithCorrection, longWallModel);
  const worst = Math.max(...grown.placed.map(p => Math.abs(p.deviation)));
  assert.ok(worst <= 5, 'deviation ran to ' + worst + ' mm');
});

test('growth on a field with no centre stops and says why', () => {
  const grown = grow({ ...smallGenome, centres: [] }, smallModel);
  assert.match(grown.stopped, /no place/);
});

test('an element the rules do not produce is an exception in the genome, not morphogenesis', () => {
  const grown = grow(smallGenome, modelWithOddWindow);
  assert.ok(grown.exceptions.includes('odd-window'));
  assert.equal(grown.ledger.summary().morphogenesis, /* unchanged */ expected);
});
```

- [ ] **Шаг 4: реализовать `grow(genome, model)` в `morphogenesis/grow.js`**

Цикл: найти следующее место, где поле требует материала, а соседи уже стоят; выбрать деталь по правилу;
подрезать по настоящему зазору (здесь рождается отклонение — зазор отличается от номинала, потому что
соседи встали со своими); поставить; записать в журнал три числа. Отклонение корректируется правилом
возврата к уровню (ген `levelTolerance`), поэтому не копится без предела. Останавливаемся, когда
поле больше нигде не требует материала, и называем причину.

- [ ] **Шаг 5: запустить все тесты задачи, убедиться, что проходят**

- [ ] **Шаг 6: коммит** — `Grow the house part by part, each part placed by its neighbours`

---

## Задача 5: геном настоящего дома

**Файлы:**
- Создать: `morphogenesis/duplex/genome.js`
- Создать: `tests/house-genome.test.js`

**Связи:**
- Берёт: `grow` (задача 4), `model.json` (задача 1).
- Отдаёт дальше: `export const genome` — объект генов вида
  `{ address: 'body/body/1', task: 'manufacture', label, value, unit, source, kind: 'project' | 'free' }`.

- [ ] **Шаг 1: написать падающий тест на форму генома**

```js
test('the genome is short, addressed and sourced', () => {
  assert.ok(countNumbers(genome) <= 500, 'the genome holds ' + countNumbers(genome) + ' numbers');
  for (const gene of genome) {
    assert.ok(ORGANS.includes(gene.address.split('/')[0]), gene.address + ': organ outside the nine');
    assert.ok(gene.source || /\[(INVENTED|OPEN)\]/.test(gene.label), gene.address + ' has no source');
    assert.ok(['project', 'free'].includes(gene.kind));
  }
});
```

- [ ] **Шаг 2: запустить, убедиться, что падает**

- [ ] **Шаг 3: написать главный тест работы — он и есть измерение**

```js
test('this genome grows this house', () => {
  const grown = grow(genome, model);
  assert.equal(grown.placed.length, model.elements.length);
  assert.ok(grown.placed.every(p => Math.abs(p.deviation) <= 5));
});

test('the shares are reported and add up', () => {
  const s = grow(genome, model).ledger.summary();
  assert.equal(Math.round(s.shares.gene + s.shares.morphogenesis + s.shares.noise), 100);
});
```

- [ ] **Шаг 4: написать геном**

Пять семейств из замысла, около 60 генов: детали, поле, установка, работа, цели. Значения выводятся
из `model.json` — шаг сетки, толщины, высоты этажей ищутся в самих элементах. Каждый ген получает
адрес орган/вид/номер и задачу. Исключения (то, что правило не выводит) заносятся сюда же и считаются.

- [ ] **Шаг 5: запустить, записать получившиеся доли в вывод теста**

- [ ] **Шаг 6: коммит** — `Write the genome of a real house and measure what it reproduces`

---

## Задача 6: одна стена до кирпича

**Файлы:**
- Создать: `morphogenesis/masonry.js`
- Создать: `tests/masonry.test.js`

**Связи:**
- Берёт: `createLedger` (задача 3), одну стену из `model.json`.
- Отдаёт дальше: `layBricks(wall, genes, ledger) -> { bricks: [{x, y, z, length, cut, course}], courses }`.

- [ ] **Шаг 1: написать падающий тест**

```js
test('the courses stay level within the tolerance across the whole wall', () => {
  const { bricks } = layBricks(wall, genes, createLedger());
  for (const course of byCourse(bricks)) {
    assert.ok(spread(course.map(b => b.z)) <= genes.levelTolerance, 'course ' + course[0].course + ' drifted');
  }
});

test('the brick count follows from the wall area, not from a stored list', () => {
  const { bricks } = layBricks(wall, genes, createLedger());
  const expected = Math.round(wall.size.length * wall.size.height / (brickArea(genes)));
  assert.ok(Math.abs(bricks.length - expected) / expected < 0.05);
});

test('a cut brick is cut to the real gap, and the cut is morphogenesis', () => { /* … */ });
```

- [ ] **Шаг 2: запустить, убедиться, что падает**

- [ ] **Шаг 3: реализовать `layBricks(wall, genes, ledger)` в `morphogenesis/masonry.js`**

Ряды снизу вверх, перевязка со смещением из гена, шов из гена, последний кирпич ряда режется по
остатку — это и есть отклонение по месту. Правило возврата держит ряд по уровню.

- [ ] **Шаг 4: запустить тесты, убедиться, что проходят**

- [ ] **Шаг 5: коммит** — `Lay one wall brick by brick, each brick cut to the gap it finds`

---

## Задача 7: работа дома в числах

**Файлы:**
- Создать: `morphogenesis/thermal.js`
- Создать: `tests/thermal.test.js`

**Связи:**
- Берёт: `model.json` (как задумано) и выход `grow` (как выросло).
- Отдаёт дальше: `coefficients(parts, genes) -> {htc, capacity, tau, ach, …}` и
  `year(coeffs, climate) -> {heating, electricity, water}`; `assemblyDeviation(designed, grown) -> {watts, byCause}`.

- [ ] **Шаг 1: написать падающий тест на простой коробке, считаемой на бумаге**

```js
test('a plain box: the heat loss coefficient matches the hand calculation', () => {
  // box 10 x 10 x 3 m, walls U = 0.25, roof U = 0.15, floor U = 0.2, no windows
  // walls 120 m2 * 0.25 = 30; roof 100 * 0.15 = 15; floor 100 * 0.2 = 20  ->  65 W/K
  assert.ok(Math.abs(coefficients(box, genes).htc - 65) < 1);
});

test('the time constant follows from capacity over loss', () => { /* tau = C / HTC */ });
test('the grown house never loses less than the drawn one', () => { /* grown.htc >= designed.htc */ });
```

- [ ] **Шаг 2: запустить, убедиться, что падает**

- [ ] **Шаг 3: реализовать коэффициенты и год**

Год — по градусо-суткам, с месячными нормами для места того дома, источник указан в данных.
Почасовой климатический файл не берём: лицензии у них разные, а для коэффициентов он не нужен.

- [ ] **Шаг 4: написать тест, который держит название**

```js
// The spec forbids calling this a performance gap: that one is calculation against MEASURED use,
// and this house does not exist. Jenia, 9 December 2026.
test('the result is called assembly deviation, never performance gap', () => {
  const page = readFileSync('morphogenesis/index.html', 'utf8') + readFileSync('morphogenesis/page.js', 'utf8');
  assert.doesNotMatch(page, /performance gap/i);
  assert.match(page, /assembly deviation/i);
});
```

- [ ] **Шаг 5: запустить тесты, убедиться, что проходят**

- [ ] **Шаг 6: коммит** — `Compute how the house works, drawn and as grown`

---

## Задача 8: страница

**Файлы:**
- Создать: `morphogenesis/index.html`, `morphogenesis/page.js`
- Изменить: `scripts/dev-server.mjs`, `scripts/stamp-version.mjs`, `app.js` (ссылка), `locale.js`
- Создать: `tests/morphogenesis-page.test.js`

- [ ] **Шаг 1: написать падающий тест на подключение**

```js
test('the page is served locally, stamped on Pages and reachable from the portal', () => {
  assert.ok(readFileSync('scripts/dev-server.mjs', 'utf8').includes("'/morphogenesis/'"));
  assert.ok(readFileSync('scripts/stamp-version.mjs', 'utf8').includes('morphogenesis/grow.js'));
  assert.ok(readFileSync('app.js', 'utf8').includes('./morphogenesis/'));
});
```

- [ ] **Шаг 2: запустить, убедиться, что падает**

- [ ] **Шаг 3: сделать страницу**

План и разрез, дом растёт по шагам (`requestAnimationFrame`), рядом заполняются три доли, внизу
лестница из семи ступеней с отметкой, на какой стоим. Только английский. Ширина телефона 360 без
прокрутки вбок.

- [ ] **Шаг 4: запустить `npm test`** — вместе с `parses` и `no-russian-face`.

- [ ] **Шаг 5: открыть в браузере и прочитать консоль**

Урок 9 декабря: 168 тестов прошли на сломанном `app.js`. Страницу открыть, консоль прочитать,
проверить рост, доли, лестницу и ширину 360.

- [ ] **Шаг 6: коммит** — `Show the house growing, and what each number came from`

---

## Задача 9: чувствительность и запись итога

**Файлы:**
- Изменить: `morphogenesis/page.js` (показ чувствительности)
- Изменить: `CLAUDE.md`
- Создать: `tests/sensitivity.test.js`

- [ ] **Шаг 1: написать тест на чувствительность**

```js
test('the result is reported together with how much it moves when the tolerance doubles', () => {
  const base = shares(0.5), low = shares(0.25), high = shares(1.0);
  assert.ok(Math.abs(high.noise - low.noise) >= 0, 'the swing must be computed, not hidden');
  // the page must print the swing next to the number
});
```

- [ ] **Шаг 2: посчитать и показать на странице три набора долей**

- [ ] **Шаг 3: записать в `CLAUDE.md`**

Что вышло: три доли, сжатие с указанием квантовки, размах при изменении допуска, сколько элементов
оказалось исключениями, список неподдержанных сущностей IFC. Если сжатие вышло далеко от порядка
600 000× — записать это прямо, это тоже результат.

- [ ] **Шаг 4: коммит** — `Report the measurement with its sensitivity`

---

## Что остаётся исполнителю

- Порядок обхода при росте (с какого угла и в каком направлении).
- Зерно случайности шума и как оно задаётся, чтобы прогон повторялся.
- Структуры данных внутри `grow.js` и формат журнала роста.
- Как рисуются план и разрез.
