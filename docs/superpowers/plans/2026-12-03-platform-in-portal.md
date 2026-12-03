# Платформа в портале — план работ

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** страница платформы открывается в портале по адресу `/platform/`, её таблица зачатка строится из общего файла `germ.js`, а портал и страницы геномов ведут к ней тихими ссылками.

**Architecture:** `germ.js` — ES-модуль со схемой зачатка v1 рядом с `taxonomy.js`. `platform/index.html` — копия страницы платформы; её скрипт становится модулем и импортирует `../germ.js`. Портал (`app.js`, `locale.js`, `styles.css`) получает пункт меню, пункт подвала и мелкие серые ссылки. Страницы геномов A58 и H-01 (репозиторий `living-things-genome`) получают ссылку в шапке.

**Tech Stack:** статический HTML/JS без сборки, ES-модули, Node 24 `node:test` (`npm test`), GitHub Pages через Actions.

**Spec:** `docs/superpowers/specs/2026-12-03-platform-in-portal-design.md`

## Global Constraints

- Платформа публикуется сразу: пометка «Draft for review — not published / Черновик для проверки — не опубликован» снимается; остальные тексты и модели платформы не меняются. Пометка раздела 11 о том, что авторы A58 материал не проверяли, остаётся.
- Пункт меню «Платформа / Platform» — **последним** в верхнем меню; в подвале — рядом с «Правилами».
- Тихие ссылки — мелкие серые пометки, не кнопки и не баннеры; главная остаётся прежней, кроме одной такой строки.
- Схема зачатка — только в `germ.js`, без копий.
- Язык портала: ключ `lt-language` (`ru`/`en`); платформы: `?lang=`, затем `lt-lang`. Тема общая: `lt-theme`; если ключа нет — светлая.
- Исходный репозиторий `living-things-platform` не трогать. Ничего не переименовывать и не удалять. Коммитит и пушит Женя — шаги «Commit» означают: показать Жене файлы и текст коммита.

## Review Focus

- Платформа, открытая из портала на русском (`platform/?lang=ru`), должна быть на русском, даже если раньше на платформе выбирали английский — `?lang` важнее `lt-lang`. Тест: Task 2, шаг 1 (проверка порядка в коде) и ручная проверка Task 3.
- Переход по ссылке на раздел (`platform/#s4`) должен прокрутить к разделу после того, как модуль отрисовал страницу. Ручная проверка Task 3.
- После деплоя `stamp-version.mjs` не должен ломать импорт `../germ.js` из платформы и ссылку `'platform/?'` из `app.js`. Тесты Task 2, шаг 1.
- Платформа, открытая с `genome.living-things.org` (другой домен), работает без данных портала: язык по `?lang`, тема светлая. Ручная проверка Task 4.
- Узкий экран (375 px): новый пункт меню не ломает шапку портала. Ручная проверка Task 3.

---

### Task 1: Схема зачатка `germ.js`

**Files:**
- Create: `germ.js`
- Test: `tests/germ.test.js`

**Interfaces:**
- Produces: `export const germVersion = 1;` и `export const germ = [...]` — массив из 9 записей вида
  `{ key: string, kind: 'section'|'alphabet'|'evidence', label: [ru, en], text: [ru, en], anchor: 's4', houseFields: string[], passportFields: string[] }`.
  Порядок и ключи: `emergence, functioning, emergency, regeneration, growth, limit, failure` (kind `section`), `alphabet` (kind `alphabet`), `evidence` (kind `evidence`).
  `label` и `text` — дословно из таблицы §4 `living-things-platform/index.html` (строки 188–196: `data-ru` / `data-en`). Поля — по таблице спеки, раздел «Как устроено»; у `evidence` общие поля `dataProcedure, sources` (без `claims`).

- [ ] **Step 1: Write the failing test** `tests/germ.test.js`:

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { germ, germVersion } from '../germ.js';
import { houseProjectFields, architectureFields, passportFields } from '../taxonomy.js';

test('germ v1: 7 sections, alphabet, evidence, in order', () => {
  assert.equal(germVersion, 1);
  assert.deepEqual(germ.map(g => g.key), ['emergence', 'functioning', 'emergency', 'regeneration', 'growth', 'limit', 'failure', 'alphabet', 'evidence']);
  assert.equal(germ.filter(g => g.kind === 'section').length, 7);
  assert.deepEqual(germ.slice(7).map(g => g.kind), ['alphabet', 'evidence']);
});

test('germ: every entry has RU and EN label and text', () => {
  for (const g of germ) for (const pair of [g.label, g.text]) {
    assert.equal(pair.length, 2, g.key);
    assert.ok(pair[0] && pair[1], g.key);
  }
});

test('germ: every field named exists in taxonomy.js', () => {
  const general = { ...architectureFields, ...passportFields };
  for (const g of germ) {
    for (const f of g.houseFields) assert.ok(Object.hasOwn(houseProjectFields, f), g.key + ' → ' + f);
    for (const f of g.passportFields) assert.ok(Object.hasOwn(general, f), g.key + ' → ' + f);
  }
});

test('germ: matches the platform table (spot check)', () => {
  assert.deepEqual(germ[0].label, ['Возникновение', 'Emergence']);
  assert.deepEqual(germ[7].text[1], 'minimum sensor set — what is not digitised can never be inherited');
  assert.deepEqual(germ[8].houseFields, ['verificationPack']);
});
```

- [ ] **Step 2: Run** `npm test` — Expected: FAIL, `Cannot find module ... germ.js`.
- [ ] **Step 3: Create `germ.js`** с `germVersion` и `germ` по Interfaces; короткий комментарий сверху: «Схема зачатка v1 — из платформы §4; меняется по опыту; её читают платформа, редактор, черновой геном».
- [ ] **Step 4: Run** `npm test` — Expected: все тесты PASS.
- [ ] **Step 5: Commit** — `germ.js`, `tests/germ.test.js`; текст: `Add germ.js: germ schema v1 from the platform (7 sections, alphabet, evidence) with passport fields`.

### Task 2: Платформа в `platform/`

**Files:**
- Create: `platform/index.html` (копия `../living-things-platform/index.html`)
- Modify: `scripts/stamp-version.mjs` (список `files`; правило для `'platform/?'` в `app.js`)
- Modify: `scripts/dev-server.mjs:486` (маршруты `/platform/`, `/platform/index.html`, `/germ.js`)
- Test: `tests/stamp-version.test.js`, `tests/platform.test.js`

**Interfaces:**
- Consumes: `germ` из `../germ.js` (Task 1).
- Produces: адрес `platform/?lang=ru|en#sN`; Task 3 ставит ссылки вида `'platform/?' + new URLSearchParams({ lang })` и добавляет `#s2`/`#s4`.

- [ ] **Step 1: Write the failing tests.**
  В `tests/stamp-version.test.js` добавить:

```js
test('app.js: the platform link gets the version', () => {
  assert.equal(stamp("'platform/?' + params", 'app.js', 'abc'), "'platform/?v=abc&' + params");
});
```

  и проверить, что существующий тест «every module the portal imports is in the list» покрывает `platform/index.html` и `germ.js` (после шага 3 оба в `files`).
  Создать `tests/platform.test.js`:

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { files } from '../scripts/stamp-version.mjs';

const html = readFileSync('platform/index.html', 'utf8');

test('platform: published, no draft badge', () => {
  assert.ok(!html.includes('Draft for review'));
  assert.ok(!html.includes('class="draft"'));
});
test('platform: script is a module that imports ../germ.js', () => {
  assert.match(html, /<script type="module">/);
  assert.match(html, /from "\.\.\/germ\.js"/);
});
test('platform: §4 table body is drawn from germ, not hard-coded', () => {
  assert.ok(!html.includes('data-en="minimum sensor set'));
  assert.match(html, /id="germRows"/);
});
test('platform: ?lang wins over lt-lang; theme defaults to light', () => {
  assert.match(html, /get\("lang"\)\s*\|\|\s*localStorage\.getItem\("lt-lang"\)/);
  assert.match(html, /localStorage\.getItem\("lt-theme"\)\s*\|\|\s*"light"/);
});
test('platform: back link to the portal; files are stamped', () => {
  assert.match(html, /<a href="\/" [^>]*data-en="← Portal"/);
  assert.ok(files.includes('platform/index.html') && files.includes('germ.js'));
});
```

- [ ] **Step 2: Run** `npm test` — Expected: FAIL (нет `platform/index.html`, нет правила `'platform/?'`).
- [ ] **Step 3: Implement.**
  - Скопировать страницу в `platform/index.html`. Удалить `<span class="draft" …>` (строка 99) и его CSS-правило `.draft`, если оно больше нигде не нужно.
  - `<script>` → `<script type="module">`, первой строкой `import { germ } from "../germ.js";`.
  - В §4 заменить строки `<tbody>` таблицы на `<tbody id="germRows"></tbody>`; заполнять в `rerender` так же, как другие части страницы: строка = `T(label[1], label[0])` и `T(text[1], text[0])` из `germ`, название `alphabet` жирным, как сейчас; язык — `T(en, ru)` страницы.
  - Тема по умолчанию `"light"` (строка 376).
  - В шапку перед `<b>Living Things</b>`: `<a href="/" data-en="← Portal" data-ru="← Портал"></a>`.
  - Если в URL есть `#sN`, после первой отрисовки вызвать `document.getElementById(id)?.scrollIntoView()`.
  - `stamp-version.mjs`: добавить `'platform/index.html'` и `'germ.js'` в `files`; в `stamp` для `app.js` — так же, как для `house-model`: `out.replaceAll("'platform/?'", "'platform/?v=" + v + "&'")`.
  - `dev-server.mjs`: маршруты `'/platform/'` и `'/platform/index.html'` → `platform/index.html` (`text/html`), `'/germ.js'` → `germ.js` (`text/javascript`).
- [ ] **Step 4: Run** `npm test` — Expected: все PASS. Затем `npm start`, открыть `http://localhost:<порт>/platform/?lang=ru` — русский, светлая тема, таблица §4 те же 9 строк и тот же текст, что в исходной странице; модели работают; консоль без ошибок.
- [ ] **Step 5: Commit** — `platform/index.html`, `scripts/stamp-version.mjs`, `scripts/dev-server.mjs`, `tests/stamp-version.test.js`, `tests/platform.test.js`; текст: `Add the platform page at /platform/: section 4 drawn from germ.js, published (no draft badge), back link to the portal`.

### Task 3: Меню, подвал и тихие ссылки в портале

**Files:**
- Modify: `app.js:126-137` (меню, подвал), `app.js:176-189` (`home`), `app.js:278-287` (`guideView`, раздел `meaning`), `app.js:310` (`testRegistryView`), `app.js:601-611` (`aboutView`)
- Modify: `locale.js` (новые строки), `styles.css` (класс `.aside-link`)
- Test: `tests/platform.test.js` (дополнить)

**Interfaces:**
- Consumes: адрес платформы из Task 2.
- Produces: `const platformURL = (anchor = '') => 'platform/?' + new URLSearchParams({ lang: language ? 'en' : 'ru' }) + (anchor ? '#' + anchor : '');`
  и `const platformNote = (key, anchor) => '<p class="aside-link"><a href="' + attr(platformURL(anchor)) + '">' + tr(key) + '</a></p>';` в `app.js`.

- [ ] **Step 1: Write the failing test** (в `tests/platform.test.js`):

```js
import { strings } from '../locale.js';
test('portal: platform strings in RU and EN', () => {
  for (const key of ['platformTitle', 'platformMore', 'platformCycle', 'platformWhyPassport', 'platformEvidence'])
    assert.equal(strings[key]?.length, 2, key);
});
test('portal: menu ends with the platform link; it uses platformURL', () => {
  const app = readFileSync('app.js', 'utf8');
  assert.match(app, /tr\('aboutTitle'\) \+ '<\/a><a href="' \+ attr\(platformURL\(\)\) \+ '">' \+ tr\('platformTitle'\)/);
  assert.ok((app.match(/platformNote\(/g) || []).length >= 5, 'four notes + definition');
});
```

- [ ] **Step 2: Run** `npm test` — Expected: FAIL.
- [ ] **Step 3: Implement.**
  - `locale.js`:
    - `platformTitle: ['Платформа', 'Platform']`
    - `platformMore: ['Подробнее: платформа Living Things', 'More: the Living Things platform']`
    - `platformCycle: ['Цикл жизни и наследования', 'The cycle of life and inheritance']`
    - `platformWhyPassport: ['Зачем паспорт: из него растёт зачаток', 'Why a passport: the germ grows from it']`
    - `platformEvidence: ['Уровень доказанности в зачатке', 'Evidence level in the germ']`
  - `app.js`: `platformURL`, `platformNote` (Interfaces). Меню: после «О проекте» `<a href="…platformURL()…">Платформа</a>`; подвал: после «Правил». Ссылки:
    - `home`: `platformNote('platformMore')` сразу после абзаца `heroRegistry`.
    - `aboutView`: `platformNote('platformCycle', 's2')` после `aboutLead`.
    - `guideView`: `platformNote('platformWhyPassport', 's4')` после `guideIntro`.
    - `testRegistryView`: `platformNote('platformEvidence', 's4')` под заголовком страницы.
  - `styles.css`: `.aside-link { font-size: .85rem; color: var(--muted); margin: .25rem 0 0 }` и `.aside-link a { color: inherit }` (`--muted` есть в обеих темах `styles.css`).
- [ ] **Step 4: Run** `npm test` — PASS. `npm start`, вручную, на RU и EN:
  - меню последним пунктом ведёт на `/platform/` на том же языке;
  - пункт в подвале работает;
  - четыре серые строки на своих местах, ссылки на `#s2`/`#s4` прокручивают к разделу;
  - главная выглядит как раньше, кроме одной серой строки;
  - ширина 375 px — шапка не ломается.
- [ ] **Step 5: Commit** — `app.js`, `locale.js`, `styles.css`, `tests/platform.test.js`; текст: `Portal: Platform as the last menu item and in the footer; quiet links from home, guide, test registry and About`. Обновить `CLAUDE.md` портала: этап «Платформа в портале» сделан.

### Task 4: Ссылки со страниц геномов (репозиторий `living-things-genome`)

**Files:**
- Modify: `../living-things-genome/roads/a58/index.html:59-62` (шапка)
- Modify: `../living-things-genome/houses/h-01/index.html:61-66` (шапка)

**Interfaces:**
- Consumes: адрес `https://portal.living-things.org/platform/?lang=<ru|en>#s4`.

- [ ] **Step 1: H-01.** В шапку после ссылки на A58: `<a id="platformLink" data-t="Что такое зачаток|What the germ is"></a>`; в функции отрисовки, где ставится язык, задать `href` = `https://portal.living-things.org/platform/?lang=' + (RU ? 'ru' : 'en') + '#s4'`.
- [ ] **Step 2: A58.** То же в шапке после `<b>`, с текстом из словаря страницы (ключ `platform`: RU «Что такое зачаток», EN «What the germ is») и языком страницы. Ничего больше на A58 не менять: эту страницу открывает ссылка из письма Схлангену.
- [ ] **Step 3: Check.** `cd ../living-things-genome && python -m http.server 8765`; открыть `/` (должна открыться A58, как раньше), `/roads/a58/`, `/houses/h-01/`: ссылка видна, на нужном языке, ведёт на `portal.living-things.org/platform/…#s4` (до пуша портала там 404 — это ожидаемо). `cd houses/h-01 && python -m unittest test_house` — PASS.
- [ ] **Step 4: Commit** (репозиторий `living-things-genome`) — две страницы; текст: `Link the A58 and H-01 genome pages to the platform's germ section`. Пушить **после** пуша портала, чтобы ссылка не вела в 404.
