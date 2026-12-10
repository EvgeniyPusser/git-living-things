import { strings } from './locale.js';
import { domains, levels, types, properties, evidence, stages, relations, passportFields, claimFields, architectureFields,
  attachmentCategories, attachmentLimits, houseProjectFields, houseProjectGroups, livingFields } from './taxonomy.js';
import { domainResearch, foundationalResearch, territoryInterfaces, testRegistry, urbanPrototype } from './research.js';
import { concreteStudy, examples, exampleDomain, exampleImagePath, guideCases, houseProjectExample } from './examples.js';
import { layoutGenome, geneValue, visuals, cells, paths, shortText, draftGenome, draftPath } from './genome.js';
import { germ } from './germ.js';
import { patterns, patternObjects, patternFields, patternSingles, patternFindings } from './patterns.js';
import { logKinds, logRows } from './life-log.js';
import { steps as tutorialSteps } from './tutorial.js';
import { validateModel } from './house-model/graph.js';
import { suggestions, applySuggestion } from './house-model/suggest.js';

// Read before supabase-js loads: it removes the one-time ?code= from the address once it has used it.
// Supabase adds the code only to a reset link that is still valid; a used or expired one comes back without it.
const recoveryCode = new URLSearchParams(location.search).has('code');
// The "Send again" confirmation link comes back the old way: the sign-in after # (supabase-js in PKCE mode ignores it),
// or an error there or in ?error_code= when the link was used or has expired.
const linkHash = new URLSearchParams(location.hash.startsWith('#/') ? '' : location.hash.slice(1));
const linkTokens = linkHash.get('access_token') && linkHash.get('refresh_token') ?
  { access_token: linkHash.get('access_token'), refresh_token: linkHash.get('refresh_token') } : null;
let linkFailed = linkHash.has('error') || linkHash.has('error_code') || new URLSearchParams(location.search).has('error_code');
const main = document.querySelector('#main');
const header = document.querySelector('#header');
const footer = document.querySelector('#footer');
const taxonomy = { level: levels, type: types, stage: stages, property: properties, evidence };
const filterKeys = ['q', 'level', 'type', 'stage', 'property', 'evidence', 'person'];
const engineeringKeys = ['composition', 'characteristics', 'interfaces', 'conditions'];
const originKeys = ['sources', 'rules', 'transfer', 'license'];
// The public site runs on its own domain; the GitHub Pages address redirects there.
const useCloud = location.origin === 'https://portal.living-things.org' ||
  (location.origin === 'https://evgeniypusser.github.io' && /^\/git-living-things(?:\/|$)/.test(location.pathname));
let cloudBackend;
const cloud = () => cloudBackend ??= import('./supabase-backend.js');
function preference(key, value) {
  try {
    if (value === undefined) return localStorage.getItem(key);
    localStorage.setItem(key, value);
  } catch {
    // The portal also works when the browser blocks local storage.
  }
}
let dark = preference('lt-theme') === 'dark';
let user = null;
let generation = 0;
let flash = '';
let scrollToHouse = false;
let editorState = null;
const comparison = new Set();

// Data files hold one English string. Records already in the database may still hold a
// [ru, en] pair, so en() takes the English half of a pair or the string itself.
const en = value => Array.isArray(value) ? value[1] : value;
const tr = key => en(strings[key]) || key;
const name = (group, key) => en(group[key]) || '';
const text = value => String(value ?? '').replace(/[&<>"']/g, char =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const attr = text;
const date = value => value ? new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium' }).format(new Date(value)) : tr('none');
const title = key => '<h2>' + tr(key) + '</h2>';
const passportURL = id => '#/passport/' + encodeURIComponent(id);
const button = (label, href, secondary = false) =>
  '<a class="button' + (secondary ? ' secondary' : '') + '" href="' + attr(href) + '">' + tr(label) + '</a>';
// The Living House helper opened on its own (no passport): saves to a file on the computer.
// The platform (platform/, the project's ideology): the last menu item and quiet grey notes where "why?" comes up.
const platformURL = (anchor = '') => 'platform/?' + new URLSearchParams({ lang: 'en' }) + (anchor ? '#' + anchor : '');
const platformNote = (key, anchor) => '<p class="aside-link"><a href="' + attr(platformURL(anchor)) + '">' + tr(key) + '</a></p>';
const houseHelperLink = () => '<a class="button secondary" href="' + attr('house-model/?' + new URLSearchParams({ lang: 'en' })) +
  '" target="_blank" rel="noopener">' + tr('houseHelperOpen') + '</a>';
const houseHelperCallout = () => panel('houseHelperTitle', '<p class="muted">' + tr('houseHelperText') + '</p><div class="actions">' + houseHelperLink() + '</div>');
const submit = (label, secondary = false, extra = '') =>
  '<button class="' + (secondary ? 'secondary' : 'primary') + '" type="submit" ' + extra + '>' + tr(label) + '</button>';
const customButton = (label, action) =>
  '<button class="secondary" type="button" data-action="' + action + '">' + tr(label) + '</button>';
// The last email typed into a sign-in form, so the visitor does not type it again next time.
const savedEmail = () => { try { return localStorage.getItem('lt-email') || ''; } catch { return ''; } };
const saveEmail = value => { try { if (value) localStorage.setItem('lt-email', String(value).trim()); } catch {} };
const input = (key, label, value = '', extra = '') =>
  '<label>' + text(label) + '<input name="' + key + '" value="' + attr(value) + '" ' + extra + '></label>';
const area = (key, label, value = '', extra = '') =>
  '<label>' + text(label) + '<textarea name="' + key + '" maxlength="4000" ' + extra + '>' + text(value) + '</textarea></label>';
const options = (group, selected) => Object.entries(group).map(([key, label]) =>
  '<option value="' + attr(key) + '"' + (key === selected ? ' selected' : '') + '>' + text(en(label)) + '</option>').join('');
const select = (key, label, group, selected, placeholder = 'select') =>
  '<label>' + text(label) + '<select name="' + key + '" aria-label="' + attr(label) + '"><option value="">' + tr(placeholder) +
  '</option>' + options(group, selected) + '</select></label>';
// Cells of a living thing; answers written before 2026-12-03 in a house project live in details.buildings.
const livingValue = (passport, key) => passport[key] || passport.details?.buildings?.[key] || '';
const passportArea = (passport, key) => area(key, name(passportFields, key), passport[key]);
const notice = (message, error = false) =>
  '<p class="notice' + (error ? ' error' : '') + '" role="' + (error ? 'alert' : 'status') + '">' + text(tr(message)) + '</p>';
const formStatus = '<div class="form-status" aria-live="polite"></div>';
// Every password field has its own switch under it that shows or hides what was typed there.
const secretInput = (key, label, autocomplete, extra = '') => '<div class="password-field">' +
  input(key, label, '', 'type="password" minlength="10" maxlength="256" required autocomplete="' + autocomplete + '" ' + extra) +
  '<label class="check"><input type="checkbox" data-show-password> ' + tr('showPassword') + '</label></div>';
const panel = (heading, body, id = '') =>
  '<section class="panel tight"' + (id ? ' id="' + id + '"' : '') + '>' + title(heading) + body + '</section>';
const table = (head, rows, kind) => '<div class="table-scroll" tabindex="0" role="region" aria-label="' +
  tr(kind === 'catalog-table' ? 'objectCatalog' : 'scrollTable') + '"><table role="table" class="' + kind +
  '"><thead role="rowgroup"><tr role="row">' + head.map(value => '<th scope="col" role="columnheader">' + value + '</th>').join('') +
  '</tr></thead><tbody role="rowgroup">' + rows.join('') + '</tbody></table></div>';
const crumbs = (...parts) => '<div class="crumbs"><a href="#/">' + tr('home') + '</a>' +
  parts.map(part => '<span aria-hidden="true">/</span>' + part).join('') + '</div>';
const catalogLink = '<a href="#/catalog">';
const createURL = domain => '#/new' + (domain ? '?' + new URLSearchParams({ domain }) : '');
const exampleDraftURL = key => '#/new?' + new URLSearchParams({ domain: exampleDomain(key), example: key });
const testRegistryURL = group => '#/tests' + (group ? '?' + new URLSearchParams({ group }) : '');
const patternsURL = task => '#/patterns' + (task ? '?' + new URLSearchParams({ task }) : '');
const accountURL = next => '#/login?' + new URLSearchParams({ next });
const recordLabel = item => text(tr(item.status) + ' · ' + tr(item.visibility));
// Deletion takes two clicks: the first arms the button, the second sends DELETE to the endpoint.
const removeButton = (endpoint, after, label = 'deleteItem') => '<button class="secondary danger" type="button" data-action="remove" ' +
  'data-endpoint="' + attr(endpoint) + '" data-after="' + attr(after) + '">' + tr(label) + '</button>';
const safeLink = (url, label) => '<a href="' + attr(url) + '" rel="noreferrer">' + text(label) + '</a>';

async function api(path, method = 'GET', values, signal) {
  if (useCloud) return (await cloud()).cloudApi(path, method, values, signal);
  const response = await fetch('./api/' + path, {
    method, signal, headers: values === undefined ? {} : { 'Content-Type': 'application/json' },
    body: values === undefined ? undefined : JSON.stringify(values)
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || 'failed');
  return result;
}
function errorMessage(error) {
  if (Object.hasOwn(strings, error.message)) return error.message;
  if (/failed to fetch|networkerror|load failed/i.test(error.message || '') || error.name === 'AuthRetryableFetchError') return useCloud ? 'offline' : 'localServerDown';
  return 'failed';
}
// An unknown error keeps its own words under the general message, so the real cause is visible.
function errorNotice(error) {
  const key = errorMessage(error);
  console.error(error);
  const detail = key === 'failed' && error.message && error.message !== 'failed' ? '<p class="muted">' + text(error.message) + '</p>' : '';
  return notice(key, true) + detail;
}
function layout(content) {
  return '<div class="wrap stack">' + content + '</div>';
}
function globalSearch(value = '') {
  return '<form class="search-bar" data-form="global-search" role="search"><label class="visually-hidden" for="global-query">' +
    tr('searchLabel') + '</label><input id="global-query" name="q" type="search" value="' + attr(value) +
    '" maxlength="200" placeholder="' + tr('searchHint') + '">' + submit('search') + '</form>';
}
function frame(route) {
  const current = value => route === value ? ' aria-current="page"' : '';
  header.innerHTML = '<a class="skip" href="#main" data-action="skip">' + tr('skip') + '</a><header class="top"><div class="wrap">' +
    '<a class="brand" href="#/"><span class="brand-mark" aria-hidden="true"><i></i><i></i><i></i><i></i></span>Living Things</a>' +
    '<nav class="primary-nav" aria-label="' + tr('portal') + '"><a href="#/"' + current('') + '>' + tr('home') +
    '</a><a href="#/guide"' + current('guide') + '>' + tr('guide') + '</a><a href="#/catalog"' + current('catalog') + '>' + tr('catalog') +
    '</a><a href="#/patterns"' + current('patterns') + '>' + tr('patterns') +
    '</a><a href="./bees/">' + tr('droneBees') +
    '</a><a href="#/tests"' + current('tests') + '>' + tr('testRegistry') + '</a><a href="#/about"' + current('about') + '>' +
    tr('aboutTitle') + '</a><a href="' + attr(platformURL()) + '">' + tr('platformTitle') + '</a></nav>' +
    '<nav class="nav-end" aria-label="' + tr('accountSettings') + '">' +
    (user ? '<a class="account-name" href="#/account"' + current('account') + '>' + text(user.name) + '</a><button type="button" data-action="logout">' + tr('signOut') + '</button>'
      : '<a href="#/login"' + current('login') + '>' + tr('signIn') + '</a>') +
    '<button type="button" data-action="theme">' +
    tr(dark ? 'lightTheme' : 'darkTheme') + '</button></nav></div></header>';
  footer.innerHTML = '<footer class="foot"><div class="wrap"><span>Living Things · ' + tr('portal') + '</span><a href="#/about">' + tr('aboutTitle') + '</a><a href="#/guide">' + tr('guide') +
    '</a><a href="#/rules">' + tr('rulesTitle') + '</a><a href="' + attr(platformURL()) + '">' + tr('platformTitle') + '</a></div></footer>';
}
const worldHeadings = { robotics: 'robotsWorld', factories: 'factoriesWorld' };
const homeExamples = ['house', 'transport', 'factory', 'ship', 'aviation', 'grid',
  'facade', 'buildings', 'infrastructure', 'robotics', 'other'];
function exampleCards(keys) {
  return '<div class="example-gallery">' + keys.map((key, index) => {
    const example = examples[key];
    const domain = exampleDomain(key);
    return '<article class="panel example-card"><a class="example-card-image" href="#/example/' + attr(key) +
      '" aria-label="' + attr(en(example.title)) + '"><img' + (index >= 6 ? ' loading="lazy"' : '') +
      ' src="./' + attr(exampleImagePath(example)) + '" alt="' +
      attr(en(example.imageAlt)) + '"></a><div class="example-card-body">' +
      '<a class="example-domain" href="' + catalogURL('', { domain }) + '">' + text(en(domains[domain].label)) +
      '</a><h3><a href="#/example/' + attr(key) + '">' + text(en(example.title)) + '</a></h3><p>' +
      text(en(example.summary)) + '</p></div></article>';
  }).join('') + '</div>';
}
const figure = (src, width, height, alt, caption) => '<figure class="page-figure"><img src="./' + attr(src) + '" width="' + width +
  '" height="' + height + '" alt="' + attr(tr(alt)) + '"><figcaption>' + tr(caption) + '</figcaption></figure>';
function exampleGallery(keys, className = '') {
  return '<section class="tight' + (className ? ' ' + className : '') + '" aria-labelledby="examples-heading"><h2 id="examples-heading">' +
    tr('exampleGallery') + '</h2>' + exampleCards(keys) + '</section>';
}
// Why a researcher would use the registry. No sign-up here: the account is asked for only when saving (openEditor).
function whyRegistry() {
  const points = [['whyFormat', 'whyFormatText'], ['whyEvidence', 'whyEvidenceText'], ['whyCompare', 'whyCompareText']];
  return '<section class="panel why" aria-labelledby="why-heading"><h2 id="why-heading">' + tr('whyTitle') + '</h2><ul class="why-points">' +
    points.map(([heading, paragraph]) => '<li><h3>' + tr(heading) + '</h3><p class="muted">' + tr(paragraph) + '</p></li>').join('') +
    '</ul><p class="muted">' + tr('openNote') + ' <a href="#/about">' + tr('aboutTitle') + '</a></p></section>';
}
// The intro video: lives on About since the landing became a short introduction (spec 2026-12-03-landing-intro).
function introVideo() {
  const videoLanguage = 'en';
  return '<figure class="intro-video"><figcaption>' + tr('introVideo') + '</figcaption>' +
    '<div class="intro-video-player"><video controls playsinline preload="none" width="1280" height="720" poster="./assets/intro/poster.jpg" aria-label="' +
    attr(tr('introVideo')) + '" src="./assets/intro/living-things-' + videoLanguage + '.mp4">' +
    '<track kind="captions" srclang="' + videoLanguage + '" label="English' +
    '" src="./assets/intro/living-things-' + videoLanguage + '.vtt"></video>' +
    '<button class="intro-video-play" type="button" data-action="play-intro">' + tr('playIntro') + '</button></div>' +
    '<p class="intro-video-fallback" hidden>' + safeLink('./assets/intro/living-things-' + videoLanguage + '.mp4', tr('openIntroFile')) + '</p></figure>';
}
// One step of the path object → genome → birth cell → personality: four separate things, same-size drawn icons.
function pathStep(icon, key) {
  const icons = {
    object: '<path d="M7 23 24 8l17 15M12 19v21h24V19M21 40V29h6v11"/>',
    genome: '<path d="M16 5c0 13 16 13 16 19s-16 6-16 19M32 5c0 13-16 13-16 19s16 6 16 19M18 12h12M18 36h12M20 24h8"/>',
    cell: '<ellipse cx="24" cy="25" rx="13" ry="17"/><circle cx="24" cy="21" r="4.5"/>',
    personality: '<circle cx="24" cy="17" r="8"/><path d="M9 42c2-9 8-13 15-13s13 4 15 13"/>'
  };
  return '<li><svg viewBox="0 0 48 48" width="48" height="48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" ' +
    'stroke-linecap="round" stroke-linejoin="round">' + icons[icon] + '</svg><span>' + tr(key) + '</span></li>';
}
// Landing: a short introduction, one picture (temporary until Jenia picks pictures), one main button, the path.
function home() {
  return layout('<section class="hero landing"><h1>' + tr('landingTitle') + '</h1>' +
    '<img class="landing-picture" src="./assets/intro/poster.jpg" width="1280" height="720" alt="">' +
    '<p>' + tr('landingWorld') + '</p><div class="actions">' + button('landingRegister', createURL()) +
    button('landingCatalog', '#/catalog', true) + '</div></section>' +
    '<section class="panel tight" aria-labelledby="path-heading"><h2 id="path-heading">' + tr('pathTitle') + '</h2><ol class="path">' +
    pathStep('object', 'pathObject') + pathStep('genome', 'pathGenome') + pathStep('cell', 'pathCell') + pathStep('personality', 'pathPersonality') +
    '</ol><p>' + tr('landingHelp') + '</p>' + platformNote('platformMore') + '</section>');
}
async function localResearch() {
  try {
    return new Set(await api('research', 'GET', undefined, AbortSignal.timeout(4500)));
  } catch {
    return new Set();
  }
}
function researchLinks(groups, available, heading = 'researchMore', sources = []) {
  if (!groups?.length && !sources.length) return '';
  const sourceURLs = new Set(sources.map(([, url]) => url));
  const listLinks = links => '<ul class="research-links">' + links.map(([label, url]) =>
    '<li>' + safeLink(url, label) + '</li>').join('') + '</ul>';
  const items = (groups || []).map(group => {
    const related = group.links.map(([label, url]) => [tr(label), Array.isArray(url) ? en(url) : url])
      .filter(([, url]) => !sourceURLs.has(url));
    if (!related.length) return '';
    const links = related
      .filter(([, url]) => !url.startsWith('/research/') || available.has(url));
    return '<li class="tight"><h3>' + text(en(group.title)) + '</h3><p class="muted">' +
      text(en(group.description)) + '</p>' + (links.length ? listLinks(links) :
        '<p class="muted">' + tr('researchLocalOnly') + '</p>') + '</li>';
  });
  if (sources.length) items.unshift('<li class="tight"><h3>' + tr('exampleSources') + '</h3>' + listLinks(sources) + '</li>');
  return '<details class="research"><summary>' + tr(heading) + '</summary><ul class="research-items">' + items.join('') + '</ul></details>';
}
function concreteChart() {
  const formatMM = new Intl.NumberFormat('en-GB', { style: 'unit', unit: 'millimeter', maximumFractionDigits: 2 });
  return '<figure class="guide-chart tight"><figcaption><strong>' + tr('guideChartTitle') + '</strong><p class="muted">' +
    tr('guideChartCondition').replace('%d', concreteStudy.immersionDays) + '</p></figcaption>' +
    concreteStudy.widths.map(({ label, mm }) => '<div class="guide-measure"><div><span>' + text(en(label)) +
      '</span><strong>' + formatMM.format(mm) + '</strong></div><meter min="0" max="0.5" value="' + mm + '" aria-label="' +
      attr(en(label)) + '" aria-valuetext="' + attr(formatMM.format(mm)) + '"></meter></div>').join('') +
    '<p>' + safeLink(concreteStudy.abstract, tr('guideReadStudy')) + '</p></figure>';
}
function houseProjectSample() {
  const flow = '<ol class="example-chain house-project-flow" aria-label="' + tr('houseProjectFlow') + '">' +
    ['houseDetect', 'houseCheck', 'houseApprove', 'houseRestore', 'houseVerify'].map(key => '<li>' + tr(key) + '</li>').join('') + '</ol>';
  const sections = houseProjectGroups.map(({ label, fields }) =>
    '<section class="tight"><h3>' + text(en(label)) + '</h3><dl class="house-project-grid">' +
    Object.entries(fields).map(([key, [field, prompt]]) => '<div><dt>' + text(en(field)) +
      '</dt><dd><p class="muted">' + text(en(prompt)) + '</p><p>' + text(en(houseProjectExample[key])) +
      '</p></dd></div>').join('') + '</dl></section>').join('');
  return panel('houseProjectExample', '<p>' + tr('houseProjectExampleNote') + '</p>' + flow + sections);
}
function territoryContext(key) {
  if (!Object.hasOwn(territoryInterfaces, key)) return '';
  const entries = territoryInterfaces[key].map(([label, explanation]) => [en(label), en(explanation)]);
  const note = key === 'factory' ? 'territoryFactory' : 'territorySketch';
  return panel('territoryLinks', '<p class="muted">' + tr(note) + '</p>' + descriptionList(entries) +
    '<div class="actions">' + button('territoryTests', testRegistryURL(key === 'factory' ? 'factory' : 'neighbourhood'), true) +
    safeLink(urbanPrototype, tr('testOpenUrban')) + '</div>');
}
async function guide(params) {
  const selection = params.get('object');
  const key = Object.hasOwn(guideCases, selection) ? selection : 'buildings';
  const sample = examples[key];
  const route = guideCases[key];
  const words = value => text(en(value));
  const chooser = '<nav class="panel tight" aria-label="' + tr('guideChoose') + '">' + title('guideChoose') + '<div class="chips">' +
    Object.entries(guideCases).map(([id, item]) => chip(en(item.label), '#/guide?' + new URLSearchParams({ object: id }),
      key === id)).join('') + '</div></nav>';
  const sampleView = '<div class="panel example-intro guide-sample"><div class="tight">' + title('exampleTitle') +
    '<h3>' + words(sample.title) + '</h3><p>' + words(sample.summary) + '</p>' + descriptionList([
      [tr('domain'), en(domains[exampleDomain(key)].label)], [tr('type'), name(types, sample.type)],
      [tr('level'), name(levels, sample.level)], [tr('stage'), name(stages, sample.stage)],
      [tr('property'), name(properties, sample.property)], [tr('evidence'), en(sample.evidenceLabel) || name(evidence, sample.evidence)],
      [tr('exampleSource'), words(sample.source)]
    ]) + (key === 'buildings' ? concreteChart() : '') +
    '<div><a href="#/example/' + attr(key) + '">' + tr('guideFullExample') + '</a></div></div>' +
    '<figure class="example-image"><img src="./' + attr(exampleImagePath(sample)) + '" alt="' + attr(en(sample.imageAlt)) +
    '"><figcaption>' + (sample.imageCaption ? words(sample.imageCaption) :
      tr(sample.sourceImage ? 'exampleSourceImage' : 'exampleIllustration')) + '</figcaption></figure></div>';
  const limits = tr('guideFileLimits').replace('%f', attachmentLimits.fileMiB).replace('%p', attachmentLimits.passportMiB);
  const paragraph = value => '<p>' + value + '</p>';
  const design = sample.design ? descriptionList(Object.entries(sample.design).map(([field, value]) =>
    [en(architectureFields[field].label), en(value)])) : paragraph(words(route.design));
  const verification = paragraph(words(sample.procedure)) + (key === 'buildings' ? '' : exampleResultsTable(sample)) +
    '<p><strong>' + tr(sample.stage === 'concept' ? 'exampleTarget' : 'exampleResult') + '</strong></p>' + paragraph(words(sample.outcome));
  const steps = [
    ['guideDefine', paragraph(words(route.scope))],
    ['guideDraft', paragraph(tr('guideDraftText')) + '<p>' + button('guideStart', exampleDraftURL(key), true) + '</p>'],
    ['guideClaim', paragraph(tr('guideClaimText')) + paragraph(words(route.claim))],
    ['guideDesign', paragraph(tr('guideDesignText')) + design],
    ['guideAttach', paragraph(tr('guideAttachText')) + '<p><strong>' + tr(sample.stage === 'concept' ? 'guidePlannedFiles' : 'guideFileSet') +
      '</strong></p>' + paragraph(words(sample.documents)) + '<p class="muted">' + limits + '</p>'],
    ['exampleProcedure', verification],
    ['guidePublish', paragraph(tr('guidePublishText'))]
  ].map(([heading, body]) => '<li><h3>' + tr(heading) + '</h3>' + body + '</li>').join('');
  const available = await localResearch();
  const sources = (route.references || []).concat(sample.links).filter(([, url]) => !url.startsWith('/research/') || available.has(url));
  const sourceList = sources.length ? panel('guideSources', '<ul class="compact-list">' + sources.map(([label, url]) =>
    '<li>' + safeLink(url, en(label)) + '</li>').join('') + '</ul>') : '';
  const sections = [
    ['meaning', ['meaningText']], ['included', ['includedText', 'scopeText']],
    ['passportPurpose', ['passportText', 'evidenceText']], ['related', ['relationText']], ['findTitle', ['findText']]
  ];
  return layout(crumbs(tr('guide')) + '<div class="tight"><h1>' + tr('guideHeading') + '</h1><p class="muted">' + tr('guideIntro') + '</p>' + platformNote('platformWhyPassport', 's4') + '</div>' +
    chooser + (['house', 'buildings'].includes(key) ? houseHelperCallout() : '') + sampleView + (key === 'house' ? houseProjectSample() : '') + territoryContext(key === 'grid' ? 'neighbourhood' : key) +
    panel('guideSteps', '<ol class="guide-steps">' + steps + '</ol>') + sourceList +
    panel('guideFilesMissing', paragraph(route.missing ? words(route.missing) : tr('guideDataNote'))) +
    researchLinks(foundationalResearch, available, 'researchBackground') +
    '<details><summary>' + tr('guideReference') + '</summary><div class="stack guide guide-reference">' +
    sections.map(([heading, paragraphs]) => panel(heading, paragraphs.map(key => '<p>' + tr(key) + '</p>').join(''))).join('') +
    panel('architecture', '<p>' + tr('architectureHelp') + '</p><dl class="data">' +
      Object.values(architectureFields).map(field => '<div><dt><strong>' + text(en(field.label)) +
        '</strong></dt><dd>' + text(en(field.help)) + '</dd></div>').join('') + '</dl>') +
    '</div></details>');
}
function catalogURL(params, change = {}) {
  const query = new URLSearchParams(params);
  for (const [key, value] of Object.entries(change)) {
    if (value) query.set(key, value);
    else query.delete(key);
  }
  return '#/catalog' + (query.size ? '?' + query : '');
}
function chip(label, href, active) {
  return '<a class="chip" href="' + attr(href) + '"' + (active ? ' aria-current="true"' : '') + '>' + text(label) + '</a>';
}
async function testRegistryView(params) {
  const requestedGroup = params.get('group');
  const selected = Object.hasOwn(testRegistry, requestedGroup) ? requestedGroup : '';
  const groups = Object.entries(testRegistry);
  const filter = '<nav class="chips" aria-label="' + tr('testChoose') + '">' +
    chip(tr('testAll'), testRegistryURL(), !selected) + groups.map(([key, group]) =>
      chip(en(group.label), testRegistryURL(key), key === selected)).join('') + '</nav>';
  const available = await localResearch();
  const registry = groups.filter(([key]) => !selected || selected === key).map(([, group]) => {
    const rows = group.tests.map(([id, label, inputs, output]) => '<tr><th scope="row"><span class="muted mono">' + text(id) +
      '</span><br>' + text(en(label)) + '</th><td>' + text(en(inputs)) + '</td><td>' + text(en(output)) + '</td></tr>');
    const sources = group.sources.map(([label, url]) => [label, Array.isArray(url) ? en(url) : url])
      .filter(([, url]) => !url.startsWith('/research/') || available.has(url));
    return '<section class="panel tight"><div class="page-top"><h2>' + text(en(group.label)) +
      '</h2><p class="muted">' + tr(group.status) + '</p></div>' +
      table([tr('testRegistry'), tr('testInput'), tr('testOutput')], rows, 'test-registry-table') +
      '<div class="actions"><a href="#/example/' + attr(group.example) + '">' + tr('testOpenExample') + '</a>' +
      sources.map(([label, url]) => safeLink(url, tr(label))).join('') + '</div></section>';
  }).join('');
  return layout(crumbs(tr('testRegistry')) + '<div class="tight"><h1>' + tr('testRegistry') + '</h1><p class="muted">' +
    tr('testRegistryIntro') + '</p>' + platformNote('platformEvidence', 's4') + '</div>' + filter + registry);
}
// Patterns: a genome section here is a task, and under it stand the solutions of different objects,
// one line each, so a road and a wall can be compared. Data: patterns.js, source document docs/patterns/patterns-v1.md.
// [OPEN] and [INVENTED] are shown as marks, because a reader has to see at a glance which rows are nobody's measurement.
const patternMark = value => text(value).replace(/\[(OPEN|INVENTED)\]/g,
  (whole, word) => '<span class="pattern-mark' + (word === 'INVENTED' ? ' invented' : '') + '">' + word + '</span>');
function patternRow(solution) {
  const object = patternObjects[solution.object];
  return '<tr' + (object?.ours ? ' class="ours"' : '') + '><th scope="row">' + text(solution.object) + '</th><td>' +
    patternMark(solution.skill) + '</td><td>' + patternMark(solution.threshold) + '</td><td>' +
    patternMark(solution.decides) + '</td><td>' + patternMark(solution.proof) + '</td><td>' +
    text(solution.organ) + '</td><td class="mono">' + patternMark(solution.source) + '</td></tr>';
}
function patternsView(params) {
  const head = [tr('patternObject'), tr('patternSkill'), tr('patternThreshold'), tr('patternDecides'),
    tr('patternProof'), tr('patternOrgan'), tr('patternSource')];
  // One task at a time, or all of them: the same filter the test registry uses, so no anchor touches the route.
  const requested = params.get('task');
  const selected = patterns.some(pattern => pattern.key === requested) ? requested : '';
  const shown = selected ? patterns.filter(pattern => pattern.key === selected) : patterns;
  const jump = '<nav class="chips" aria-label="' + tr('patternsTitle') + '">' +
    chip(tr('patternsAllTasks'), patternsURL(), !selected) + patterns.map(pattern =>
      chip(pattern.number + '. ' + pattern.title, patternsURL(pattern.key), pattern.key === selected)).join('') + '</nav>';
  const objects = '<ul class="compact-list">' + Object.entries(patternObjects).map(([key, object]) =>
    '<li><strong>' + text(key) + '</strong> — ' + text(object.title) +
    (object.place ? ' (' + text(object.place) + ')' : '') + '</li>').join('') + '</ul>' +
    '<p class="muted">' + tr('patternsOursNote') + '</p>';
  const fields = table([tr('patternField'), tr('patternFieldMeans')], patternFields.map(([key, means]) =>
    '<tr><th scope="row">' + tr('pattern' + key[0].toUpperCase() + key.slice(1)) + '</th><td>' +
    patternMark(means) + '</td></tr>'), 'pattern-fields-table');
  const sections = shown.map(pattern => '<section class="panel tight" id="pattern-' + attr(pattern.key) + '">' +
    '<div class="page-top"><h2>' + pattern.number + '. ' + text(pattern.title) + '</h2><p class="muted">' +
    pattern.solutions.length + ' ' + tr('patternsSolutionCount') + '</p></div>' +
    '<p>' + patternMark(pattern.note) + '</p>' + table(head, pattern.solutions.map(patternRow), 'patterns-table') +
    (pattern.open ? '<p class="muted">' + patternMark(pattern.open) + '</p>' : '') + '</section>').join('');
  const singles = panel('patternsSingles', '<p>' + tr('patternsSinglesText') + '</p>' +
    table([tr('patternTask'), tr('patternObject'), tr('patternSolution'), tr('patternSource')],
      patternSingles.map(single => '<tr><th scope="row">' + text(single.task) + '</th><td>' + text(single.object) +
        '</td><td>' + patternMark(single.solution) + '</td><td class="mono">' + patternMark(single.source) +
        '</td></tr>'), 'patterns-table'));
  const findings = panel('patternsFindings', '<ul class="compact-list">' +
    patternFindings.map(line => '<li>' + patternMark(line) + '</li>').join('') + '</ul>');
  const demonstration = '<p class="notice"><a href="./morphogenesis/">' + tr('geneToObject') + '</a></p>';
  return layout(crumbs(tr('patternsTitle')) + '<div class="tight"><h1>' + tr('patternsTitle') + '</h1><p class="muted">' +
    tr('patternsFirstPass') + '</p><p>' + tr('patternsIntro') + '</p><p class="muted">' + tr('patternsModels') + '</p></div>' +
    panel('patternsObjects', objects) + jump +
    panel('patternsHow', '<p>' + tr('patternsHowText') + '</p>' + fields + '<p>' + patternMark(tr('patternsOpenMark')) +
      '</p><p>' + tr('patternsHonest') + '</p>') +
    demonstration + sections + (selected ? '' : singles + findings));
}
async function showCatalog(params) {
  const domainKey = params.get('domain');
  const domain = Object.hasOwn(domains, domainKey) ? domains[domainKey] : null;
  const heading = domain && en(domain.label) || tr('allAreas');
  const base = catalogURL('', { domain: domain ? domainKey : '' });
  const hasFilters = filterKeys.some(key => params.get(key));
  const research = domain && domainResearch[domainKey];
  const keys = domain ? homeExamples.filter(key => exampleDomain(key) === domainKey) : homeExamples;
  const [records, available] = await Promise.all([
    api('passports?' + params, 'GET', undefined, AbortSignal.timeout(4500)).catch(() => null),
    research ? localResearch() : null
  ]);
  const compare = '<div class="page-top"><div class="tight"><h2>' + tr('objectCatalog') +
    '</h2><p class="muted">' + tr('compareHint') + '</p></div><button class="secondary" type="button" data-action="compare"' +
    (comparison.size < 2 ? ' disabled' : '') + '>' + tr('compare') + ' <span id="compare-count">(' + comparison.size + ')</span></button></div>';
  const classification = panel('classification',
    '<nav class="chips" aria-label="' + tr('areas') + '">' + chip(tr('allAreas'), catalogURL(params, { domain: '' }), !domain) +
    Object.keys(domains).map(key => chip(en(domains[key].label),
      catalogURL(params, { domain: key }), key === domainKey)).join('') + '</nav>' +
    '<nav class="chips" aria-label="' + tr('level') + '">' + chip(tr('allLevels'), catalogURL(params, { level: '' }), !params.get('level')) +
    Object.keys(levels).map(key => chip(name(levels, key), catalogURL(params, { level: key }), params.get('level') === key)).join('') + '</nav>');
  const filterForm = '<form class="panel tight filters" data-form="filters" data-domain="' + attr(domain ? domainKey : '') + '"><h3>' + tr('filters') +
    '</h3>' + input('q', tr('searchLabel'), params.get('q'), 'type="search" maxlength="200"') +
    ['type', 'stage', 'property', 'evidence'].map(key => select(key, tr(key), taxonomy[key], params.get(key), 'any')).join('') +
    input('person', tr('person'), params.get('person'), 'maxlength="200"') + '<input type="hidden" name="level" value="' +
    attr(params.get('level')) + '"><div class="actions">' + submit('search') + '<a href="' + attr(base) + '">' + tr('reset') + '</a></div></form>';
  const mobileLabel = key => '<span class="mobile-label" aria-hidden="true">' + tr(key) + '</span>';
  const rows = (records || []).map(item => '<tr role="row"><td role="cell" class="catalog-check"><label class="check"><input type="checkbox" name="compare" value="' + attr(item.id) +
    '" aria-label="' + attr(tr('choose') + ' ' + item.title) + '"' + (comparison.has(item.id) ? ' checked' : comparison.size >= 4 ? ' disabled' : '') +
    '></label></td><td role="cell" class="catalog-name"><a href="' + passportURL(item.id) + '">' + text(item.title) + '</a><p class="muted">' +
    text([item.author, item.organization].filter(Boolean).join(' · ')) + '</p></td><td role="cell">' + mobileLabel('type') +
    text([name(levels, item.level), name(types, item.type)].filter(Boolean).join(' · ') || tr('none')) + '</td><td role="cell">' + mobileLabel('property') +
    text(item.claims.map(claim => name(properties, claim.property)).filter(Boolean).join(', ') || tr('none')) +
    '</td><td role="cell">' + mobileLabel('stage') + '<p>' + text(name(stages, item.stage) || tr('none')) + '</p><p class="muted">' +
    recordLabel(item) + (item.indexed ? ' · <span class="index-badge">' + tr('indexBadge') + '</span>' : '') + '</p></td><td role="cell">' + mobileLabel('updated') + date(item.updated) + '</td></tr>');
  const listing = records === null ? notice('registryUnavailable') : records.length ? table(['<span class="visually-hidden">' + tr('choose') + '</span>',
    ...['title', 'type', 'property', 'stage', 'updated'].map(tr)], rows, 'catalog-table') :
    '<section class="panel empty tight"><h3>' + tr(hasFilters ? 'noResults' : 'noRecords') + '</h3><p>' +
    tr(hasFilters ? 'fewerFilters' : 'emptyContext') + '</p><div class="actions">' +
    (hasFilters ? button('reset', base, true) : button('create', createURL(domainKey), true)) + '</div></section>';
  return layout(crumbs(tr('catalog')) + '<div class="tight"><h1>' + heading + '</h1><p class="muted">' +
    (domain && en(domain.description) || tr('catalogAbout')) + '</p></div>' +
    (hasFilters ? '' : exampleGallery(keys)) + (domainKey === 'infrastructure' ? territoryContext('neighbourhood') : '') +
    researchLinks(research, available, worldHeadings[domainKey] || 'researchMore') + classification +
    '<div class="catalog-layout">' + filterForm + '<section class="tight">' + compare + listing +
    (records?.length ? '<div>' + button('create', createURL(domainKey), true) + '</div>' : '') + '</section></div>');
}
async function compareView(params) {
  const ids = (params.get('ids') || '').split(',').slice(0, 4);
  const records = await api('passports?' + new URLSearchParams({ ids: ids.join(',') }));
  const values = [
    ['id', item => item.id], ['domain', item => item.domains.map(key => en(domains[key]?.label)).filter(Boolean).join(', ')],
    ['type', item => name(types, item.type)], ['level', item => name(levels, item.level)], ['stage', item => name(stages, item.stage)],
    ['description', item => item.description], ['author', item => item.author], ['organization', item => item.organization],
    ['property', item => item.claims.map(claim => {
      const property = name(properties, claim.property);
      const support = name(evidence, claim.evidence);
      return [property, support].filter(Boolean).join(' · ');
    }).filter(Boolean).join('\n')], ['version', item => item.version], ['updated', item => date(item.updated)]
  ];
  const result = records.length < 2 ? notice('compareInvalid', true) : table([tr('field'), ...records.map(item =>
    '<a href="' + passportURL(item.id) + '">' + text(item.title) + '</a>')], values.map(([label, read]) =>
    '<tr><th scope="row">' + (en(passportFields[label]) || tr(label)) + '</th>' +
    records.map(item => '<td class="preline">' + text(read(item) || tr('none')) + '</td>').join('') + '</tr>'), 'comparison-table');
  return layout(crumbs(catalogLink + tr('catalog') + '</a>', tr('comparison')) + '<h1>' + tr('comparison') + '</h1>' +
    result + '<div class="actions">' + button('backCatalog', '#/catalog', true) + '</div>');
}
function descriptionList(pairs) {
  const supplied = pairs.filter(([, value]) => value);
  if (!supplied.length) return '<p class="muted">' + tr('none') + '</p>';
  return '<dl class="data">' + supplied.map(([label, value]) => '<div><dt>' + text(label) +
    '</dt><dd class="preline">' + text(value) + '</dd></div>').join('') + '</dl>';
}
function fieldValues(passport, keys) {
  return descriptionList(keys.map(key => [name(passportFields, key), passport[key]]));
}
function exampleResultsTable(example) {
  const words = value => text(Array.isArray(value) ? en(value) : value);
  return example.rows ? table(example.columnsLabel.map(words), example.rows.map(row =>
    '<tr><th scope="row">' + words(row[0]) + '</th>' + row.slice(1).map(value => '<td>' + words(value) + '</td>').join('') + '</tr>'),
    'example-results') : '';
}
async function exampleView(key) {
  if (!Object.hasOwn(examples, key)) throw new Error('missing');
  const example = examples[key];
  const domain = exampleDomain(key);
  const words = value => text(Array.isArray(value) ? en(value) : value);
  const available = await localResearch();
  const domainLink = '<a href="' + catalogURL('', { domain }) + '">' + words(domains[domain].label) + '</a>';
  const details = descriptionList([
    [tr('type'), name(types, example.type)], [tr('level'), name(levels, example.level)],
    [tr('stage'), name(stages, example.stage)], [tr('property'), name(properties, example.property)],
    [tr('evidence'), en(example.evidenceLabel) || name(evidence, example.evidence)],
    [tr('exampleSource'), en(example.source)]
  ]);
  const image = '<figure class="example-image"><img src="./' + attr(exampleImagePath(example)) + '" alt="' +
    words(example.imageAlt) + '"><figcaption>' + (example.imageCaption ? words(example.imageCaption) :
      tr(example.sourceImage ? 'exampleSourceImage' : 'exampleIllustration')) + '</figcaption></figure>';
  const relationsBlock = example.related ? '<ol class="example-chain">' +
    example.related.map(item => '<li>' + words(item) + '</li>').join('') + '</ol>' : '';
  const design = example.design ? panel('architecture', descriptionList(Object.entries(example.design).map(([field, value]) =>
    [en(architectureFields[field].label), en(value)]))) : '';
  const sourceLinks = example.links.filter(([, url]) => !url.startsWith('/research/') || available.has(url))
    .map(([label, url]) => [en(label), url]);
  const relatedResearch = (domainResearch[domain] || []).filter(group => (group.examples || [domain]).includes(key));
  return layout(crumbs(catalogLink + tr('catalog') + '</a>', domainLink, tr('exampleTitle')) +
    '<div class="panel example-intro"><div class="tight"><p class="eyebrow">' + tr('exampleTitle') + '</p><h1>' + words(example.title) +
    '</h1><p class="muted">' + words(example.summary) + '</p>' + details + '</div>' + image + '</div>' +
    researchLinks(relatedResearch, available, 'researchMore', sourceLinks) + (key === 'house' ? houseProjectSample() : '') +
    territoryContext(key === 'grid' ? 'neighbourhood' : key) + relationsBlock + design +
    panel('exampleData', '<p>' + words(example.documents) + '</p>') +
    panel('exampleProcedure', '<p>' + words(example.procedure) + '</p>') +
    panel(example.stage === 'concept' ? 'exampleTarget' : 'exampleResult', exampleResultsTable(example) + '<p>' + words(example.outcome) + '</p>') +
    panel('exampleStorageTitle', '<p>' + tr(useCloud ? 'exampleCloudStorage' : 'exampleStorage') + '</p><div class="actions">' +
      button('exampleOwn', exampleDraftURL(key)) +
      (example.columns ? '<a href="' + (useCloud ? 'data:text/csv;charset=utf-8,' +
        encodeURIComponent(example.columns.join(',') + '\r\n') : './examples/' + attr(key) + '.csv') +
        '" download="' + attr(key) + '-data-template.csv">' + tr('exampleTemplate') + '</a>' : '') + '</div>'));
}
// The genome is the meaning of the passport: passport → genome → morphogenetic trap → persona.
// The genome of the passport (spec 2026-12-03-genome-on-portal): one formula for every object — nine germ sections,
// a thousand addresses each — detailed inside by families and genes. Owner and admin discuss it until the owner accepts.
const genomeStatuses = ['passport', 'norm', 'invented', 'unknown'];
// The tutorial step whose answers feed a germ section — shown where the section is still empty.
function feedingStep(section) {
  return tutorialSteps.find(step => step.fields.some(field => section.passportFields.includes(field)));
}
function genomePanel(passport, genome) {
  const state = genome ? tr('genomeState_' + genome.state) : tr('genomeAhead');
  if (!genome) return panel('genomeTitle', '<p class="muted">' + tr('genomeNone') + '</p>' + platformNote('genomeGerm', 's4'));
  const data = genome.data;
  const notes = genome.notes || [];
  const notesFor = address => notes.filter(note => note.address === address);
  const noteList = list => list.length ? '<ul class="genome-notes">' + list.map(note => '<li><b>' + text(note.name) + '</b> <span class="muted">' +
    text(new Date(note.created).toLocaleString('en-GB')) + '</span><p class="preline">' + text(note.body) + '</p></li>').join('') + '</ul>' : '';
  const sections = layoutGenome(data).map(({ section, base, families }) => {
    const germSection = germ.find(item => item.key === section);
    const count = families.reduce((sum, family) => sum + family.genes.length, 0);
    const step = feedingStep(germSection);
    const empty = '<p class="muted">' + tr('genomeEmpty') + (step ? ' «' + text(en(step.label)) + '»' +
      (passport.editable ? ' — <a href="#/edit/' + attr(encodeURIComponent(passport.id)) + '">' + tr('edit') + '</a>' : '') : '') + '</p>';
    // A section with remarks stays open, so a remark just sent is in view.
    const discussed = families.some(family => family.genes.some(gene => notesFor(gene.address).length));
    return '<details class="genome-section"' + (count ? '' : ' data-empty') + (discussed ? ' open' : '') + '><summary><span class="genome-address">' + base + '</span> ' +
      text(en(germSection.label)) + ' <span class="muted">· ' + count + '</span></summary>' + (count ? families.map(family =>
        '<h4><span class="genome-address">' + family.base + '</span> ' + text(en(family.label)) + '</h4>' +
        '<div class="table-scroll" tabindex="0"><table class="genome-genes"><thead><tr><th>' + tr('genomeAddress') + '</th><th>' + tr('genomeGene') +
        '</th><th>' + tr('genomeValue') + '</th><th>' + tr('genomeStatus') + '</th></tr></thead><tbody>' + family.genes.map(gene =>
          '<tr id="gene-' + gene.address + '"><td class="genome-address">' + gene.address + '<br><span class="muted">' + text(gene.alias) + '</span></td><td>' +
          text(gene.en || gene.ru) + noteList(notesFor(gene.address)) + '</td><td>' + text(geneValue(gene, 1)) + '</td><td>' +
          '<span class="gene-status gene-' + attr(gene.status) + '">' + tr('genomeStatus_' + (genomeStatuses.includes(gene.status) ? gene.status : 'unknown')) + '</span>' +
          (genome.canDiscuss ? ' <button type="button" class="link" data-action="genome-note-gene" data-address="' + gene.address + '">' + tr('genomeNoteFor') + '</button>' : '') +
          '</td></tr>').join('') + '</tbody></table></div>').join('') : empty) + '</details>';
  }).join('');
  const options = '<option value="">' + tr('genomeNoteGeneral') + '</option>' + data.genes.map(gene =>
    '<option value="' + gene.address + '">' + gene.address + ' · ' + text(gene.en || gene.ru) + '</option>').join('');
  const discussion = genome.canDiscuss ? '<div class="tight genome-discussion"><h3>' + tr('genomeNotes') + '</h3>' + noteList(notesFor(null)) +
    '<form class="tight" data-form="genome-note" data-id="' + attr(passport.id) + '"><label>' + tr('genomeGene') + '<select name="address">' + options +
    '</select></label>' + area('message', tr('genomeNotes'), '', 'required') + formStatus + '<div class="actions">' + submit('genomeSendNote') + '</div></form></div>' : '';
  const ownerActions = genome.owner ? (genome.state === 'discussion' ? '<form class="tight notice" data-form="genome-accept" data-id="' + attr(passport.id) +
    '"><label class="check"><input type="checkbox" name="sure" required> ' + tr('genomeAcceptCheck') + '</label>' + formStatus +
    '<div class="actions">' + submit('genomeAccept') + '</div></form>' : genome.state === 'accepted' ?
    '<div class="actions"><button type="button" class="secondary" data-action="genome-publish" data-id="' + attr(passport.id) + '" data-show="' +
    (genome.public ? '' : '1') + '">' + tr(genome.public ? 'genomeHide' : 'genomeShow') + '</button></div>' : '') : '';
  const totals = genomeStatuses.map(status => tr('genomeStatus_' + status) + ' ' + data.genes.filter(gene => gene.status === status).length).join(' · ');
  const visual = visuals[data.object];
  const opened = genome.state === 'draft' || notes.some(note => note.address !== null);
  return panel('genomeTitle', '<p>' + tr('genomeState') + ': <b>' + state + '</b> · ' + data.genes.length + ' · ' + totals + '</p>' +
    (genome.state === 'draft' ? '<p class="notice">' + tr('genomeDraftNote') + '</p>' : '') +
    (!genome.public ? '<p class="muted">' + tr('genomePrivate') + '</p>' : '') +
    (data.object === 'h-01' ? '<p class="notice"><a href="./genome/walls/f-01/">' + tr('genomeWallF01') + '</a></p>' +
      '<p class="notice"><a href="./atlas/h-01/">' + tr('atlasH01') + '</a></p>' : '') +
    (visual ? '<iframe class="genome-visual" title="' + attr(tr('genomeTitle')) + '" src="./' + attr(visual) +
      '" loading="lazy"></iframe>' : '') +
    '<details class="genome-list"' + (opened ? ' open' : '') + '><summary>' + tr(genome.state === 'draft' ? 'genomeListDraft' : 'genomeListForNotes') + '</summary><div class="genome-sections">' +
    sections + '</div></details>' + discussion + ownerActions +
    platformNote('genomeGerm', 's4'));
}
// The object's path as tabs: passport → genome → birth cell → personality (the last two are ahead).
function objectTabs(passport, genome, tab) {
  const id = passport.id;
  const state = genome ? tr('genomeState_' + genome.state) : tr('genomeAhead');
  const item = (key, href, note, current) => '<li>' + (href ? '<a href="' + attr(href) + '"' + (current ? ' aria-current="page"' : '') + '>' : '<span>') +
    '<strong>' + tr(key) + '</strong> <span class="muted">' + note + '</span>' + (href ? '</a>' : '</span>') + '</li>';
  return '<nav class="object-tabs" aria-label="' + attr(tr('genomeStepPassport') + ' → ' + tr('genomeStepPersona')) + '"><ol>' +
    item('genomeStepPassport', passportURL(id), '✓', tab !== 'genome') +
    item('genomeStepGenome', passportURL(id) + '?tab=genome', state, tab === 'genome') +
    item('genomeStepTrap', genome && cells[genome.data.object] ? passportURL(id) + '?tab=cell' : '', genome && cells[genome.data.object] ? '' : tr('genomeAhead'), tab === 'cell') +
    item('genomeStepPersona', genome && (paths[genome.data.object] || genome.state === 'draft') ? passportURL(id) + '?tab=personality' : '',
      genome && (paths[genome.data.object] || genome.state === 'draft') ? '' : tr('genomeAhead'),
      tab === 'personality') + '</ol></nav>';
}
// Birth cell (spec 2026-12-03-birth-cell): variants of how a real object can emerge from the passport-genome.
// Here the meaning of the genome and the intent of the passport are tested; our strength is adaptability.
let birthCellVariant = 0;
function cellPlan(variant, grid) {
  const size = 22;
  const floors = variant.plan.floors.map((floor, index) => {
    const at = ([x, y]) => [x * size, y * size];
    const rooms = floor.rooms.map((room, number) => room.cells.map(cell => {
      const [x, y] = at(cell);
      return '<rect x="' + x + '" y="' + y + '" width="' + size + '" height="' + size + '" class="plan-room plan-room-' + (number % 6) + '"><title>' + text(en(room.label)) + '</title></rect>';
    }).join('')).join('');
    const edge = ([x, y, side]) => {
      const [left, top] = at([x, y]);
      const line = { N: [left, top, left + size, top], S: [left, top + size, left + size, top + size], W: [left, top, left, top + size], E: [left + size, top, left + size, top + size] }[side];
      return '<line class="plan-panel" x1="' + line[0] + '" y1="' + line[1] + '" x2="' + line[2] + '" y2="' + line[3] + '"/>';
    };
    const square = kind => ([x, y]) => '<rect x="' + x * size + '" y="' + y * size + '" width="' + size + '" height="' + size + '" class="' + kind + '"/>';
    const circulation = floor.hall.map(square('plan-hall')).join('') + floor.stair.map(square('plan-stair')).join('');
    const panels = floor.panels.map(panel => panel.edges.map(edge).join('')).join('');
    const columns = index === 0 ? variant.plan.columns.map(([x, y]) => '<circle class="plan-column" cx="' + x * size + '" cy="' + y * size + '" r="3"/>').join('') : '';
    const centres = variant.plan.centres.filter(centre => centre.floor === index).map(centre => {
      const [x, y] = at(centre.cell);
      return '<rect class="plan-centre" x="' + (x + 6) + '" y="' + (y + 6) + '" width="10" height="10"/>';
    }).join('');
    const sensors = variant.plan.sensors.filter(sensor => sensor.floor === index).map(sensor => {
      const [x, y] = at(sensor.cell);
      return '<circle class="plan-sensor" cx="' + (x + size / 2) + '" cy="' + (y + size / 2) + '" r="2.2"/>';
    }).join('');
    return '<figure class="plan-floor"><svg viewBox="-4 -4 ' + (grid.w * size + 8) + ' ' + (grid.d * size + 8) + '" role="img" aria-label="' +
      attr(tr('cellPlan') + ' ' + (index + 1)) + '">' + circulation + rooms + panels + columns + centres + sensors + '</svg><figcaption>' + (index + 1) + '</figcaption></figure>';
  }).join('');
  return '<div class="cell-plan">' + floors + '</div><p class="muted cell-legend">' + tr('cellPlanLegend') + '</p>';
}
function birthCellPanel(cell) {
  if (!cell) return panel('cellTitle', '<p class="muted">' + tr('genomeAhead') + '</p>');
  const all = cell.variants;
  const index = Math.min(birthCellVariant, all.length - 1);
  const variant = all[index];
  const range = values => Math.min(...values) === Math.max(...values) ? String(Math.min(...values)) : Math.min(...values) + '–' + Math.max(...values);
  const variability = '<div class="cell-variability"><h3>' + tr('cellVariability') + '</h3><p>' +
    tr('cellArea') + ' ' + range(all.map(v => Math.round(v.metrics.area))) + ' m² · ' + tr('cellRooms') + ' ' + range(all.map(v => v.metrics.rooms)) +
    ' · ' + tr('cellSensors') + ' ' + range(all.map(v => v.core.sensors)) + ' · ' + tr('cellNetworks') + ' ' + range(all.map(v => v.core.networkLength)) + ' m · ' +
    tr('cellCentres') + ' ' + range(all.map(v => v.core.centres.length)) + ' · ' + tr('cellAdaptation') + ' ' + all.reduce((n, v) => n + v.adaptations.length, 0) +
    '</p><p><b>' + tr('cellHolds') + ': ' + all.filter(v => v.constitutionOk).length + ' / ' + all.length + '</b></p><ol class="cell-strip">' +
    all.map((v, number) => '<li><button type="button" data-action="cell-variant" data-index="' + number + '" class="' + (v.constitutionOk ? 'holds' : 'breaks') +
      '"' + (number === index ? ' aria-current="true"' : '') + '>' + (number + 1) + '</button></li>').join('') + '</ol></div>';
  const conditions = descriptionList(variant.conditions.map(item => [en(item.label), en(item.value)]));
  const core = descriptionList([[tr('cellColumns'), variant.core.columns], [tr('cellNetworks'), variant.core.networks.map(n => en(n.label)).join(', ') +
    ' · ' + variant.core.networkLength + ' m'], [tr('cellSensors'), variant.core.sensors], [tr('cellCentres'), variant.core.centres.map(c => c.id + ' · ' + en(c.label)).join('; ')]]);
  const shell = descriptionList([[tr('cellPanels'), variant.shell.panels]]);
  const chips = '<p class="cell-chips">' + variant.chips.assembly + ' → ' + tr('cellChipsShed') + ' ' + variant.chips.shed + ' → ' + tr('cellChipsLife') + ' ' +
    variant.chips.life + '</p><p class="muted">' + tr('cellChipsRule') + '</p>';
  const adaptation = variant.adaptations.length ? '<ul>' + variant.adaptations.map(item => '<li>' + text(en(item.label)) +
    ' <span class="muted">(' + item.gene + ')</span></li>').join('') + '</ul>' : '<p class="muted">' + tr('cellNoAdaptation') + '</p>';
  const checks = '<ul class="cell-checks">' + variant.checks.map(check => '<li class="' + (check.ok ? 'ok' : 'fail') + '">' + (check.ok ? '✓ ' : '✗ ') +
    text(en(check.label)) + '</li>').join('') + '</ul>';
  const fates = '<table class="cell-fates"><thead><tr><th></th><th>' + tr('cellLeaks') + '</th><th>' + tr('cellEarly') + '</th><th>' + tr('cellLate') +
    '</th><th>' + tr('cellRepairs') + '</th></tr></thead><tbody>' + Object.values(variant.fates).map(fate => '<tr><th scope="row">' + text(en(fate.label)) +
    '</th><td>' + Math.round(fate.leaks) + '</td><td>' + Math.round(fate.early) + '</td><td>' + Math.round(fate.late) + '</td><td>' + Math.round(fate.repairs) +
    '</td></tr>').join('') + '</tbody></table>';
  const nav = '<div class="actions"><button type="button" class="secondary" data-action="cell-variant" data-index="' + ((index + all.length - 1) % all.length) + '">' +
    tr('cellPrev') + '</button><b>' + tr('cellVariant') + ' ' + (index + 1) + ' / ' + all.length + '</b><button type="button" class="secondary" data-action="cell-variant" data-index="' +
    ((index + 1) % all.length) + '">' + tr('cellNext') + '</button></div>';
  return panel('cellTitle', '<p>' + tr('cellIntro') + '</p>' + variability + nav +
    '<div class="cell-grid"><section class="tight"><h3>' + tr('cellConditions') + '</h3>' + conditions + '</section>' +
    '<section class="tight"><h3>' + tr('cellCore') + '</h3>' + core + '<h3>' + tr('cellShell') + '</h3>' + shell + '<h3>' + tr('cellChips') + '</h3>' + chips + '</section></div>' +
    '<div class="cell-grid"><section class="tight"><h3>' + tr('cellChecks') + (variant.constitutionOk ? '' : ' <span class="fail">✗</span>') + '</h3>' + checks + '</section>' +
    '<section class="tight"><h3>' + tr('cellAdaptation') + '</h3>' + adaptation + '<p>' + tr('cellGrowth') + ': ' + variant.growth + '</p></section></div>' +
    '<h3>' + tr('cellFate') + '</h3><div class="table-scroll" tabindex="0">' + fates + '</div><h3>' + tr('cellPlan') + '</h3>' + cellPlan(variant, variant.grid || cell.grid));
}
// The path of the object, four sets: passport points → genome points → morphogenesis points → the appearance of the
// personality; the personality itself is larger, a cloud-embedded structure that outlives the body (Jenia, 2026-12-03).
let objectPath = null;
function personalityPanel(path) {
  objectPath = path;
  if (!path) return panel('pathTitleFull', '<p class="muted">' + tr('genomeAhead') + '</p>');
  const width = 1380;
  const columns = { p: 330, g: 400, m: 770, t: 1080 };
  const row = 22;
  const passportY = Object.fromEntries(path.passport.map((point, index) => [point.key, 46 + index * row]));
  let y = 40;
  const geneXY = {};
  const familyY = {};
  const familyBlocks = path.genome.map(family => {
    const top = y;
    const dots = family.genes.map((gene, index) => {
      const x = columns.g + 8 + (index % 24) * 11;
      const dotY = top + 18 + Math.floor(index / 24) * 11;
      geneXY[gene.address] = [x, dotY];
      return '<circle class="path-gene gene-' + attr(gene.status) + '" data-action="path-point" data-kind="g" data-key="' + gene.address + '" data-g="' + gene.address +
        '" data-f="' + attr(family.key) + '" cx="' + x + '" cy="' + dotY + '" r="4"><title>' + gene.address + ' · ' + text(en(gene.label)) + '</title></circle>';
    }).join('');
    const height = 26 + Math.ceil(family.genes.length / 24) * 11;
    familyY[family.key] = top + height / 2;
    y += height + 6;
    return '<g><text class="path-family" data-action="path-point" data-kind="f" data-key="' + attr(family.key) + '" data-f="' + attr(family.key) + '" x="' +
      columns.g + '" y="' + (top + 8) + '">' + text(family.genes[0].address - 1 - ((family.genes[0].address - 1) % 100)) + ' · ' + text(en(family.label)) + '</text>' + dots + '</g>';
  }).join('');
  const height = Math.max(y, 46 + path.passport.length * row) + 20;
  const spread = (list, index) => 50 + index * ((height - 100) / Math.max(1, list.length - 1));
  const morphY = Object.fromEntries(path.morph.map((point, index) => [point.key, spread(path.morph, index)]));
  const traitY = Object.fromEntries(path.traits.map((trait, index) => [trait.key, spread(path.traits, index)]));
  const curve = (x1, y1, x2, y2) => 'M' + x1 + ' ' + y1 + ' C' + (x1 + x2) / 2 + ' ' + y1 + ' ' + (x1 + x2) / 2 + ' ' + y2 + ' ' + x2 + ' ' + y2;
  const lines = [];
  for (const family of path.genome) {
    for (const gene of family.genes) if (gene.passport) lines.push('<path class="path-line" data-p="' + attr(gene.passport) + '" data-g="' + gene.address + '" d="' +
      curve(columns.p, passportY[gene.passport], ...geneXY[gene.address]) + '"/>');
    for (const key of family.morph) lines.push('<path class="path-line path-rule" data-f="' + attr(family.key) + '" data-m="' + attr(key) + '" d="' +
      curve(columns.g + 8 + 24 * 11, familyY[family.key], columns.m, morphY[key]) + '"/>');
  }
  for (const trait of path.traits) for (const key of trait.morph) lines.push('<path class="path-line path-rule" data-m="' + attr(key) + '" data-t="' + attr(trait.key) +
    '" d="' + curve(columns.m, morphY[key], columns.t, traitY[trait.key]) + '"/>');
  const node = (kind, key, x, yy, label, extra = '', anchor = 'start') => '<g class="path-node" data-action="path-point" data-kind="' + kind + '" data-key="' + attr(key) +
    '" data-' + kind + '="' + attr(key) + '"><circle cx="' + x + '" cy="' + yy + '" r="6"/><text x="' + (anchor === 'end' ? x - 10 : x + 10) + '" y="' + (yy + 4) +
    '" text-anchor="' + anchor + '">' + text(label) + (extra ? ' <tspan class="path-size">' + text(extra) + '</tspan>' : '') + '</text></g>';
  const cut = value => value.length > 46 ? value.slice(0, 45) + '…' : value;
  const passportNodes = path.passport.map(point => node('p', point.key, columns.p, passportY[point.key], cut(en(point.label)), '', 'end')).join('');
  const morphNodes = path.morph.map(point => node('m', point.key, columns.m, morphY[point.key], en(point.label), point.size)).join('');
  const traitNodes = path.traits.map(trait => node('t', trait.key, columns.t, traitY[trait.key], en(trait.label))).join('');
  const heads = [[tr('pathPassport'), 20], [tr('pathGenomeSet'), columns.g], [tr('pathMorph'), columns.m - 10], [tr('pathAppearance'), columns.t - 10]]
    .map(([label, x]) => '<text class="path-head" x="' + x + '" y="18">' + label + '</text>').join('');
  const cloud = '<rect class="path-cloud" x="' + (columns.t - 30) + '" y="28" width="' + (width - columns.t + 24) + '" height="' + (height - 40) + '" rx="40"/>' +
    '<text class="path-cloud-label" x="' + (width - 16) + '" y="' + (height - 24) + '" text-anchor="end">☁ ' + tr('pathCloud') + '</text>';
  const svg = '<div class="table-scroll path-scroll" tabindex="0"><svg class="path-map" viewBox="0 0 ' + width + ' ' + height + '" width="100%" preserveAspectRatio="xMinYMin meet"' +
    ' role="img" aria-label="' + attr(tr('pathTitleFull')) + '">' + cloud + heads + '<g class="path-lines">' + lines.join('') + '</g>' + familyBlocks + passportNodes +
    morphNodes + traitNodes + '</svg></div>';
  const traits = '<ul class="path-traits">' + path.traits.map(trait => '<li data-t="' + attr(trait.key) + '"><b>' + text(en(trait.label)) + '</b> — ' +
    text(en(trait.evidence)) + '</li>').join('') + '</ul>';
  return panel('pathTitleFull', (path.object === 'draft' ? '<p class="notice">' + tr('pathDraftNote') + '</p>' : '<p>' + tr('pathIntro') + '</p>') +
    '<p class="muted">' + tr('pathClickHint') + '</p>' + svg +
    '<p class="muted">' + tr('pathRuleNote') + '</p><h3>' + tr('pathAppearance') + '</h3>' + traits +
    '<div class="notice path-cloud-note"><b>☁ ' + tr('pathCloud') + '.</b> ' + tr('pathCloudText') + '</div>');
}
// Light up the whole chain of one point: passport ↔ genes ↔ families ↔ morphogenesis ↔ traits.
function highlightPath(kind, key) {
  const path = objectPath;
  const map = main.querySelector('.path-map');
  if (!path || !map) return;
  const genes = path.genome.flatMap(family => family.genes.map(gene => ({ ...gene, family: family.key })));
  const lit = { p: new Set(), g: new Set(), f: new Set(), m: new Set(), t: new Set() };
  const fromGenes = list => {
    for (const gene of list) {
      lit.g.add(String(gene.address));
      if (gene.passport) lit.p.add(gene.passport);
      lit.f.add(gene.family);
    }
    for (const family of path.genome) if (lit.f.has(family.key)) for (const m of family.morph) lit.m.add(m);
    for (const trait of path.traits) if (trait.morph.some(m => lit.m.has(m))) lit.t.add(trait.key);
  };
  if (kind === 'p') fromGenes(genes.filter(gene => gene.passport === key));
  if (kind === 'g') fromGenes(genes.filter(gene => String(gene.address) === key));
  if (kind === 'f') fromGenes(genes.filter(gene => gene.family === key));
  if (kind === 'm' || kind === 't') {
    const morph = kind === 'm' ? [key] : path.traits.find(trait => trait.key === key).morph;
    morph.forEach(m => lit.m.add(m));
    if (kind === 't') lit.t.add(key);
    else for (const trait of path.traits) if (trait.morph.includes(key)) lit.t.add(trait.key);
    const families = path.genome.filter(family => family.morph.some(m => morph.includes(m)));
    for (const family of families) {
      lit.f.add(family.key);
      for (const gene of family.genes) {
        lit.g.add(String(gene.address));
        if (gene.passport) lit.p.add(gene.passport);
      }
    }
  }
  map.classList.add('path-focus');
  for (const element of map.querySelectorAll('[data-p],[data-g],[data-f],[data-m],[data-t]')) {
    const on = ['p', 'g', 'f', 'm', 't'].every(k => !element.dataset[k] || lit[k].has(element.dataset[k]));
    element.classList.toggle('path-on', on);
  }
  for (const item of main.querySelectorAll('.path-traits li')) item.classList.toggle('path-on', lit.t.has(item.dataset.t));
}
// The passport proper: a dense table by the cells of a living thing; the full texts are Appendix A.
function passportSheet(passport) {
  const identity = [[name(passportFields, 'author'), passport.author], [name(passportFields, 'organization'), passport.organization],
    [tr('type'), name(types, passport.type)], [tr('level'), name(levels, passport.level)], [tr('stage'), name(stages, passport.stage)],
    [tr('domain'), passport.domains.map(key => en(domains[key]?.label)).filter(Boolean).join(', ')]];
  const more = '<button type="button" class="link" data-action="appendix">' + tr('sheetMore') + '</button>';
  const row = (cell, label, value, span) => '<tr>' + (span ? '<th scope="rowgroup" rowspan="' + span + '">' + text(cell) + '</th>' : '') +
    '<td>' + text(label) + '</td><td>' + text(shortText(value)) + (String(value ?? '').trim().length > shortText(value).length ? ' ' + more : '') + '</td></tr>';
  const valueOf = key => Object.hasOwn(livingFields, key) ? livingValue(passport, key) : passport[key];
  const groups = tutorialSteps.filter(step => !['about', 'save'].includes(step.key)).map(step => {
    const rows = [];
    for (const key of step.fields) {
      if (key === 'claims') for (const claim of passport.claims) rows.push([name(properties, claim.property) || tr('claim'),
        [claim.mechanism, claim.effect].filter(Boolean).join(' → ') + (claim.evidence ? ' [' + name(evidence, claim.evidence) + ']' : '')]);
      else if (key === 'domainFields') for (const domainKey of passport.domains) for (const [field, label] of Object.entries(domains[domainKey]?.fields || {})) {
        if (!Object.hasOwn(livingFields, field)) rows.push([en(label), passport.details?.[domainKey]?.[field]]);
      }
      else if (Object.hasOwn(passportFields, key) && !['license', 'changes'].includes(key)) rows.push([name(passportFields, key), valueOf(key)]);
    }
    return rows.map(([label, value], index) => row(en(step.label), label, value, index ? 0 : rows.length)).join('');
  }).join('');
  return '<section class="panel tight passport-sheet"><h2>' + tr('sheetTitle') + '</h2>' +
    (passport.description ? '<p>' + text(passport.description) + '</p>' : '') + descriptionList(identity) +
    '<div class="table-scroll" tabindex="0"><table><thead><tr><th>' + tr('sheetCell') + '</th><th>' + tr('sheetParameter') + '</th><th>' +
    tr('sheetValue') + '</th></tr></thead><tbody>' + groups + '</tbody></table></div></section>';
}
function passportContent(passport, genome = null) {
  const identity = [
    [tr('id'), passport.id], [tr('version'), passport.version], [tr('updated'), date(passport.updated)],
    [name(passportFields, 'author'), passport.author], [name(passportFields, 'organization'), passport.organization],
    [tr('domain'), passport.domains.map(key => en(domains[key]?.label)).filter(Boolean).join(', ')],
    [tr('type'), name(types, passport.type)], [tr('level'), name(levels, passport.level)], [tr('stage'), name(stages, passport.stage)],
    [tr('visibility'), tr(passport.visibility)], [tr('status'), tr(passport.status)]
  ];
  const claims = passport.claims.map(claim => '<article class="panel subtle tight"><h3>' + text(name(properties, claim.property) || tr('claim')) +
    '</h3>' + descriptionList([[tr('evidence'), name(evidence, claim.evidence)],
      ...Object.keys(claimFields).map(key => [name(claimFields, key), claim[key]])]) + '</article>').join('');
  const specific = Object.entries(passport.details).map(([key, fields]) => {
    if (!Object.hasOwn(domains, key)) return '';
    const values = Object.entries(fields).filter(([field, value]) => value && !Object.hasOwn(houseProjectFields, field) &&
      !Object.hasOwn(livingFields, field));
    return values.length ? '<div class="tight"><h3>' + en(domains[key].label) + '</h3>' +
      descriptionList(values.map(([field, value]) => [en(domains[key].fields[field]), value])) + '</div>' : '';
  }).join('');
  const houseFields = passport.details.buildings || {};
  const houseProject = houseProjectGroups.map(({ label, fields }) => {
    const values = Object.entries(fields).filter(([key]) => houseFields[key]);
    return values.length ? '<div class="tight"><h3>' + text(en(label)) + '</h3>' +
      descriptionList(values.map(([key, [field]]) => [en(field), houseFields[key]])) + '</div>' : '';
  }).join('');
  return panel('identity', (passport.description ? '<p class="preline">' + text(passport.description) + '</p>' : '') + descriptionList(identity)) +
    panel('living', claims || '<p class="muted">' + tr('noClaims') + '</p>') +
    (Object.keys(architectureFields).some(key => passport[key]) ? panel('architecture', fieldValues(passport, Object.keys(architectureFields))) : '') +
    (Object.keys(livingFields).some(key => livingValue(passport, key)) ? panel('livingCells',
      descriptionList(Object.entries(livingFields).map(([key, field]) => [en(field.label), livingValue(passport, key)]))) : '') +
    panel('engineering', fieldValues(passport, engineeringKeys) + specific) +
    (houseProject ? panel('houseProject', houseProject) : '') +
    panel('origins', fieldValues(passport, originKeys));
}
// Life log of the passport (spec 2026-12-08-life-log-design): everyone who sees the passport reads it, only the owner writes;
// entries never change. The admin marks their own passports as Index and hands them over to the author by email.
function lifeLogPanel(passport, log) {
  const id = attr(passport.id);
  const kinds = Object.fromEntries(logKinds.map(kind => [kind, strings['logKind_' + kind]]));
  const entries = log.length ? '<ol class="life-log">' + logRows(log, tr, text) + '</ol>' : '<p class="muted">' + tr('lifeLogEmpty') + '</p>';
  const corrects = '<label class="log-corrects" hidden>' + tr('logCorrects') + '<select name="corrects"><option value="">' + tr('select') + '</option>' +
    log.map(entry => '<option value="' + attr(entry.id) + '">' + text(entry.happened + ' · ' + tr('logKind_' + entry.kind) + ' · ' +
      entry.what.slice(0, 60)) + '</option>').join('') + '</select></label>';
  const form = passport.editable ? '<details class="log-add"><summary>' + tr('lifeLogAdd') + '</summary><form class="tight" data-form="log-add" data-id="' + id + '">' +
    '<div class="grid-2">' + input('happened', tr('logHappened'), '', 'required maxlength="40" placeholder="2017-03"') +
    select('kind', tr('logKind'), kinds, '') + '</div><p class="muted">' + tr('logHappenedHelp') + '</p>' + corrects +
    area('what', tr('logWhat'), '', 'required maxlength="2000"') +
    '<div class="grid-2">' + input('measurement', tr('logMeasurement'), '', 'maxlength="1000"') +
    input('measured_by', tr('logMeasuredBy'), '', 'maxlength="200"') + '</div>' +
    input('source', tr('logSource'), '', 'type="url" maxlength="2000"' + (passport.indexed ? ' required' : '')) +
    formStatus + '<div>' + submit('lifeLogAdd', true) + '</div></form></details>' : '';
  const admin = passport.canAdmin ? '<div class="tight log-admin"><h3>' + tr('indexAdmin') + '</h3><div class="actions">' +
    '<button type="button" class="secondary" data-action="index-toggle" data-id="' + id + '" data-on="' + (passport.indexed ? '' : '1') + '">' +
    tr(passport.indexed ? 'indexUnmark' : 'indexMark') + '</button></div>' +
    '<form class="tight" data-form="passport-transfer" data-id="' + id + '">' + input('email', tr('transferEmail'), '', 'type="email" required maxlength="254"') +
    '<label class="check"><input type="checkbox" name="sure" required> ' + tr('transferSure') + '</label>' + formStatus +
    '<div>' + submit('transfer', true) + '</div></form></div>' : '';
  return panel('lifeLog', '<p class="muted">' + tr('lifeLogHelp') + '</p>' + entries + form + admin, 'life-log');
}
async function passportView(id, version, tab) {
  const endpoint = 'passports/' + encodeURIComponent(id);
  const data = await api(endpoint + (version ? '/versions/' + encodeURIComponent(version) : ''));
  const passport = version ? data : data.passport;
  const location = crumbs(catalogLink + tr('catalog') + '</a>', text(passport.title));
  const heading = '<div class="page-top"><div class="tight">' +
    '<h1>' + text(passport.title) + '</h1><p class="muted">' + (version ? tr('versionView') + ' · ' + passport.version : recordLabel(passport)) + '</p></div>' +
    (version ? button('current', passportURL(id), true) : passport.editable ? button('edit', '#/edit/' + encodeURIComponent(id)) : '') + '</div>' +
    (passport.indexed ? '<p class="notice index-banner">' + tr('indexBanner') + '</p>' : '');
  // The genome is read only for the current passport, never for an old version.
  const stored = version ? null : (await api(endpoint + '/genome').catch(() => ({ genome: null }))).genome;
  // No genome yet: a draft genome built from the passport (any type of object). Everyone sees it when the passport is
  // public — it shows nothing the passport does not, and it shows people the path (Jenia, 2026-12-03); else only the owner.
  const openPassport = passport.status === 'published' && passport.visibility === 'public';
  const genome = stored || (!version && (passport.editable || openPassport) ?
    { state: 'draft', public: openPassport, data: draftGenome(passport), notes: [], canDiscuss: false, owner: false } : null);
  const cellPath = genome && cells[genome.data.object];
  const cell = tab === 'cell' && cellPath ? await fetch('./' + cellPath).then(response => response.json()).catch(() => null) : null;
  const pathFile = genome && paths[genome.data.object];
  const objectPathData = tab !== 'personality' ? null : pathFile ? await fetch('./' + pathFile).then(response => response.json()).catch(() => null) :
    genome?.state === 'draft' ? draftPath(passport) : null;
  const content = version ? passportContent(passport) : objectTabs(passport, genome, tab) + (tab === 'personality' ? personalityPanel(objectPathData) : tab === 'cell' ? birthCellPanel(cell) : tab === 'genome' ? genomePanel(passport, genome) :
    passportSheet(passport) + '<h2 class="appendix-heading" id="appendix-a">' + tr('appendixA') + '</h2>' + passportContent(passport));
  const links = passport.links.map(link => '<li>' + safeLink(link.url, link.title || link.url) + '</li>');
  if (version) return layout(location + heading + content + panel('files', links.length ?
    '<ul class="compact-list">' + links.join('') + '</ul>' : '<p class="muted">' + tr('noFiles') + '</p>'));
  const related = data.related.map(item => '<li><a href="' + passportURL(item.target) + '">' + text(item.title) + '</a> · ' +
    text((item.incoming ? tr('inbound') + ' · ' : '') + name(relations, item.type)) +
    (item.note ? '<p class="muted preline">' + text(item.note) + '</p>' : '') + '</li>');
  const fileURL = file => '/api/' + endpoint + '/files/' + encodeURIComponent(file.id);
  const fileLink = file => useCloud ?
    'href="#" data-action="download-cloud-file" data-passport="' + attr(id) + '" data-file="' + attr(file.id) + '" data-filename="' + attr(file.name) + '"' :
    'href="' + fileURL(file) + '" download';
  const files = [...links, ...data.files.map(file => '<li><a ' + fileLink(file) + '>' +
    text(file.name) + '</a> · ' + text(name(attachmentCategories, file.category)) +
    (file.revision ? ' · ' + text(file.revision) : '') + ' · ' + new Intl.NumberFormat('en-GB', {
      style: 'unit', unit: file.size < 1000 ? 'byte' : 'kilobyte', maximumFractionDigits: 1
    }).format(file.size < 1000 ? file.size : file.size / 1000) +
    (passport.editable ? ' ' + removeButton(endpoint + '/files/' + encodeURIComponent(file.id), 'reload') : '') + '</li>')];
  const photo = data.files.find(file => file.category === 'image' && (useCloud ? file.previewURL : file.preview));
  const cover = photo ? '<figure class="passport-photo"><img src="' + attr(useCloud ? photo.previewURL : fileURL(photo) + '?preview=1') + '" alt="' + attr(photo.name) +
    '"><figcaption>' + text(photo.name) + '</figcaption></figure>' : '';
  const upload = passport.editable ? '<form class="tight" data-form="file" data-id="' + attr(id) + '">' +
    '<p class="muted">' + tr('fileGuide') + '</p><div class="grid-2">' + select('category', tr('fileCategory'), attachmentCategories, 'other') +
    input('revision', tr('fileRevision'), '', 'maxlength="100"') + '</div>' +
    input('file', tr('file') + ' (≤ ' + attachmentLimits.fileMiB + ' MiB)', '', 'type="file" required') +
    formStatus + '<div>' + submit('upload', true) + '</div></form>' : '';
  const versions = data.versions.map(item => '<li><a href="' + passportURL(id) + '/version/' + item.version + '">' +
    tr('version') + ' ' + item.version + '</a> · ' + date(item.updated) +
    (item.changes ? '<p class="muted preline">' + text(item.changes) + '</p>' : '') + '</li>');
  const comments = data.comments.map(item => '<article class="comment tight"><p><strong>' + text(item.name) +
    '</strong> <span class="muted">· ' + date(item.created) + '</span></p><p class="preline">' + text(item.message) + '</p>' +
    (item.deletable ? '<div>' + removeButton(endpoint + '/comments/' + encodeURIComponent(item.id), 'reload') + '</div>' : '') + '</article>');
  const hasModel = data.files.some(file => houseModelFile.test(file.name));
  houseContext = { id, editable: passport.editable };
  const houseModel = hasModel || (passport.editable && passport.domains.includes('buildings')) ?
    panel('houseModel', '<p class="muted">' + tr(passport.editable ? 'houseModelHelp' : 'houseModelReadonly') + '</p>' +
      '<div class="house-model">' + customButton('openHouseModel', 'open-house-model') + '</div>', 'house-model') : '';
  const removal = passport.editable ? panel('removeZone', '<p class="muted">' + tr('removePassportHelp') + '</p><div>' +
    removeButton(endpoint, '#/catalog', 'removePassport') + '</div>') : '';
  const discuss = user ? '<form class="tight" data-form="comment" data-id="' + attr(id) + '">' +
    area('message', tr('message'), '', 'required') + formStatus + '<div>' + submit('send', true) + '</div></form>' :
    '<p><a href="' + attr(accountURL(passportURL(id))) + '">' + tr('signIn') + '</a></p>';
  if (['genome', 'cell', 'personality'].includes(tab)) return layout(location + heading + content);
  return layout(location + heading + cover + content + lifeLogPanel(passport, data.log || []) +
    houseModel + panel('related', related.length ? '<ul class="compact-list">' + related.join('') + '</ul>' : '<p class="muted">' + tr('noRelated') + '</p>') +
    panel('files', (files.length ? '<ul class="compact-list">' + files.join('') + '</ul>' : '<p class="muted">' + tr('noFiles') + '</p>') + upload) +
    panel('history', '<ul class="compact-list">' + versions.join('') + '</ul>') +
    panel('discussions', (comments.join('') || '<p class="muted">' + tr('noComments') + '</p>') + discuss) + removal);
}
// The Living House helper (house-model/, served with the portal) runs in a same-origin iframe and talks
// to the portal through postMessage; the protocol is in house-model/bridge.js. The portal, not the helper,
// stores the model as an attachment of the passport. Same origin means the sandbox does not isolate the
// helper from the portal page, so the helper escapes everything it renders.
const houseApp = location.origin;
const houseModelFile = /\.living-house\.json$/i;
const houseModelLimit = 5 * 1024 * 1024;
let houseContext = null;
function houseFrame() {
  return main.querySelector('iframe.house-frame');
}
function replyHouse(message) {
  houseFrame()?.contentWindow.postMessage({ source: 'living-things-portal', ...message }, houseApp);
}
async function latestHouseModel(id) {
  const files = (await api('passports/' + encodeURIComponent(id))).files.filter(file => houseModelFile.test(file.name));
  const file = files.at(-1);
  if (!file) return null;
  const url = useCloud ? await (await cloud()).downloadCloudFile(id, file.id, file.name) :
    '/api/passports/' + encodeURIComponent(id) + '/files/' + encodeURIComponent(file.id);
  const response = await fetch(url);
  if (!response.ok) throw new Error('failed');
  return response.json();
}
async function saveHouseModel(id, model, name) {
  if (!houseContext?.editable) throw new Error('forbidden');
  if (model?.format !== 'living-house-model' || model.version !== '1.0') throw new Error('fileInvalid');
  const json = JSON.stringify(model, null, 2);
  if (json.length > houseModelLimit) throw new Error('large');
  const base = String(name || 'living-house').replace(houseModelFile, '').replace(/[^\p{L}\p{N} ._-]+/gu, '_').trim().slice(0, 120) || 'living-house';
  const form = new FormData();
  form.set('category', 'system');
  form.set('revision', new Date().toISOString().slice(0, 16).replace('T', ' '));
  await uploadAttachment(id, new File([json], base + '.living-house.json', { type: 'application/json' }), form);
}
window.addEventListener('message', async event => {
  const frame = houseFrame();
  if (!frame || event.origin !== houseApp || event.source !== frame.contentWindow || event.data?.source !== 'living-house-model') return;
  const id = frame.dataset.passport;
  try {
    if (event.data.type === 'save') {
      await saveHouseModel(id, event.data.model, event.data.filename);
      replyHouse({ type: 'saved' });
    } else if (event.data.type === 'ready' || event.data.type === 'open-request') {
      const model = await latestHouseModel(id);
      if (model || event.data.type === 'ready') replyHouse({ type: 'model', model });
      else replyHouse({ type: 'error', message: tr('noFiles') });
    }
  } catch (error) {
    replyHouse({ type: 'error', message: tr(errorMessage(error)) });
  }
});
function accountView() {
  if (!user) return authPage('login', new URLSearchParams({ next: '#/account' }));
  return layout(crumbs(tr('accountTitle')) + '<section class="panel tight"><h1>' + tr('accountTitle') + '</h1><p>' +
    tr('accountSigned') + ' <strong>' + text(user.name) + '</strong>' + (user.email ? ' · ' + text(user.email) : '') +
    '</p><p><a href="#/rules">' + tr('rulesTitle') + '</a></p></section>' +
    '<details class="panel tight"><summary><h2>' + tr('changeEmail') + '</h2></summary><form class="tight" data-form="email">' +
    input('email', tr('newEmail'), '', 'type="email" required autocomplete="email" maxlength="254"') +
    passwordInput('current', 'currentPassword', 'current-password') + '<p class="muted">' + tr('changeEmailHelp') + '</p>' +
    formStatus + '<div class="actions">' + submit('saveEmail') + '</div></form></details>' +
    '<details class="panel tight"><summary><h2>' + tr('changePassword') + '</h2></summary>' + passwordForm(true) + '</details>' +
    panel('removeAccount', '<p class="muted">' + tr('removeAccountHelp') + '</p><div>' +
      removeButton('account', '#/', 'removeAccount') + '</div>'));
}
function aboutView() {
  const links = [['ORCID 0009-0004-7834-1486', 'https://orcid.org/0009-0004-7834-1486'], ['GitHub', 'https://github.com/EvgeniyPusser'],
    ['Zenodo', 'https://zenodo.org/records/23012010'], ['evgenii@living-things.org', 'mailto:evgenii@living-things.org']];
  return layout(crumbs(tr('aboutTitle')) + '<section class="panel stack"><div class="tight"><h1>' + tr('aboutTitle') + '</h1><p>' +
    tr('aboutLead') + '</p>' + platformNote('platformCycle', 's2') + '</div>' + '<div class="hero">' + introVideo() + '</div>' +
    figure('assets/figures/living-building-stages.jpg', 1600, 634, 'stagesAlt', 'stagesCaption') + figure('assets/figures/living-thing-architecture.png', 1800, 1152, 'architectureAlt', 'architectureCaption') +
    '<div class="tight"><h2>' + tr('aboutAimTitle') + '</h2><p>' + tr('aboutAimText') + '</p></div>' +
    '<div class="tight"><h2>' + tr('aboutWhoTitle') + '</h2><p>' + tr('aboutWhoText') + '</p><ul class="compact-list">' +
    links.map(([label, url]) => '<li>' + safeLink(url, label) + '</li>').join('') + '</ul></div>' +
    '<div class="tight"><h2>' + tr('aboutJoinTitle') + '</h2><p>' + tr('aboutJoinText') + '</p></div><div class="actions">' +
    button('addWork', createURL()) + button('rulesTitle', '#/rules', true) + '</div></section>' + whyRegistry());
}
function rulesView() {
  const sections = [['rulesOwnTitle', 'rulesOwnText'], ['rulesSeeTitle', 'rulesSeeText'], ['rulesRemoveTitle', 'rulesRemoveText'],
    ['rulesDutyTitle', 'rulesDutyText'], ['rulesContactTitle', 'rulesContactText']];
  return layout(crumbs(tr('rulesTitle')) + '<section class="panel stack"><div class="tight"><h1>' + tr('rulesTitle') + '</h1><p class="muted">' +
    tr('rulesIntro') + '</p></div>' + sections.map(([heading, paragraph]) =>
      '<div class="tight"><h2>' + tr(heading) + '</h2><p>' + tr(paragraph) + '</p></div>').join('') + '</section>');
}

const access = { public: strings.public, private: strings.private };
function houseProjectEditor(details = {}) {
  return '<div class="stack" data-house-project hidden><p>' + tr('houseProjectEditorNote') + ' ' +
    '<a href="#/guide?object=house" rel="noopener" target="_blank">' + tr('houseOpenSample') + '</a></p>' +
    houseProjectGroups.map(({ label, fields }) => '<fieldset class="grid-2"><legend>' + text(en(label)) + '</legend>' +
      Object.entries(fields).map(([key, [field, prompt]]) => '<div class="architecture-field">' +
        area('detail.buildings.' + key, en(field), details[key], 'aria-describedby="house-' + key + '"') +
        '<p class="muted" id="house-' + key + '">' + text(en(prompt)) + '</p>' + houseVariant(key) + '</div>').join('') + '</fieldset>').join('') + '</div>';
}
// Text drafted from the passport's Living House model. Shown under a field only on request; nothing is
// put into the field unless the client presses Insert or Append, and Insert never replaces own text.
let houseVariants = {};
function houseVariant(key) {
  if (!houseVariants[key]) return '';
  const act = (action, label) => '<button type="button" class="secondary" data-action="' + action + '" data-field="' + key + '">' + tr(label) + '</button>';
  return '<details class="house-variant" data-variant="' + key + '"><summary>' + tr('houseVariant') + '</summary><pre>' + text(houseVariants[key]) +
    '</pre><div class="actions">' + act('house-insert', 'houseInsert') + act('house-append', 'houseAppend') + act('house-hide', 'houseHide') + '</div></details>';
}
async function loadHouseVariants(id, files) {
  if (!id || !files?.some(file => houseModelFile.test(file.name))) return {};
  try {
    const model = await latestHouseModel(id);
    return validateModel(model).ok ? suggestions(model, 1) : {};
  } catch {
    return {}; // No variants: the editor works exactly as without a model.
  }
}
// The editor is a tutorial (spec 2026-12-03-passport-tutorial): an overview, then one step per cell of a living thing.
// One form, one save: steps are fieldsets shown one at a time; "show all" shows them all for experienced authors.
function editorFields(passport, candidates) {
  const chosen = passport.domains || [];
  const domainEditor = Object.entries(domains).map(([key, config]) => '<label class="check"><input type="checkbox" name="domains" value="' + key +
    '"' + (chosen.includes(key) ? ' checked' : '') + '>' + en(config.label) + '</label>').join('');
  const helped = (key, label, help, value, extra = '') => '<div class="architecture-field">' +
    area(key, label, value, 'aria-describedby="' + key + '-help"') + '<p class="muted" id="' + key + '-help">' + text(help) + '</p>' + extra + '</div>';
  const fields = {
    title: '<div class="wide">' + input('title', tr('title'), passport.title, 'required maxlength="200"') + '</div>',
    author: input('author', name(passportFields, 'author'), passport.author, 'maxlength="4000"'),
    organization: input('organization', name(passportFields, 'organization'), passport.organization, 'maxlength="4000"'),
    description: '<div class="wide">' + passportArea(passport, 'description') + '</div>',
    domains: '<fieldset class="tight wide"><legend>' + tr('domain') + '</legend><div class="grid-2">' + domainEditor + '</div></fieldset>',
    domainFields: '<div class="wide stack">' + Object.entries(domains).map(([key, domain]) =>
      '<fieldset class="tight" data-domain-fields="' + key + '"' + (chosen.includes(key) ? '' : ' hidden disabled') + '><legend>' + en(domain.label) +
      '</legend><div class="grid-2">' + Object.keys(domain.fields).filter(field => !Object.hasOwn(houseProjectFields, field)).map(field =>
        area('detail.' + key + '.' + field, name(domain.fields, field), passport.details?.[key]?.[field])).join('') + '</div>' +
      (key === 'buildings' ? '<div class="notice house-helper-note"><p>' + tr('houseHelperEditor') + '</p>' + houseHelperLink() + '</div>' +
        houseProjectEditor(passport.details?.buildings) : '') + '</fieldset>').join('') + '</div>',
    claims: '<div class="wide tight"><p class="muted">' + tr('claimHelp') + '</p><div class="tight" id="claim-list">' +
      (passport.claims || [{}]).map(claimEditor).join('') + '</div><div>' + customButton('addClaim', 'add-claim') + '</div></div>',
    relations: '<div class="wide tight"><h3>' + tr('related') + '</h3><div id="relation-list" class="tight">' +
      (passport.relations || []).map(item => relationEditor(item, candidates)).join('') + '</div>' +
      (candidates.length ? '<div>' + customButton('addRelation', 'add-relation') + '</div>' : '<p class="muted">' + tr('relationHelp') + '</p>') + '</div>',
    files: '<div class="wide tight"><h3>' + tr('files') + '</h3><p class="muted">' + tr(useCloud ? 'exampleCloudStorage' : 'exampleStorage') +
      '</p><div id="link-list" class="tight">' + (passport.links || []).map(linkEditor).join('') + '</div><div>' + customButton('addLink', 'add-link') + '</div></div>',
    visibility: select('visibility', tr('visibility'), access, passport.visibility || 'private') + '<p class="muted">' + tr('accessHelp') + '</p>'
  };
  for (const key of ['type', 'level', 'stage']) fields[key] = select(key, tr(key), taxonomy[key], passport[key]);
  for (const [key, field] of Object.entries(architectureFields)) fields[key] = helped(key, en(field.label), en(field.help), passport[key]);
  for (const [key, field] of Object.entries(livingFields))
    fields[key] = helped(key, en(field.label), en(field.help), livingValue(passport, key), houseVariant(key));
  for (const key of Object.keys(passportFields)) fields[key] ??= passportArea(passport, key);
  return fields;
}
// The genome sections (germ.js) that the passport already feeds: a section is on when any of its fields has text.
function genomeMap() {
  return '<aside class="genome-map panel tight" aria-labelledby="genome-map-heading"><h2 id="genome-map-heading">' + tr('genomeTitle') +
    '</h2><p class="muted">' + tr('genomeMapHelp') + '</p><ol>' + germ.map(section => '<li data-germ="' + attr(section.key) + '">' +
    text(en(section.label)) + '</li>').join('') + '</ol></aside>';
}
function tutorialSections(passport, candidates) {
  const fields = editorFields(passport, candidates);
  const isNew = !passport.id;
  const stepLabel = (step, index) => (index + 1) + '. ' + text(en(step.label));
  const overview = '<section class="panel tight step" data-step="overview"><h2>' + tr('tutorialOverview') + '</h2><p>' + tr('tutorialIntro') +
    '</p><ol class="path">' + pathStep('object', 'pathObject') + pathStep('genome', 'pathGenome') + pathStep('cell', 'pathCell') +
    pathStep('personality', 'pathPersonality') + '</ol><ol class="tutorial-plan">' + tutorialSteps.map(step => '<li><b>' +
    text(en(step.label)) + '</b> — ' + text(en(step.question)) + '</li>').join('') + '</ol>' +
    '<div class="actions"><button class="primary" type="button" data-action="step" data-step="' + tutorialSteps[0].key + '">' +
    tr('tutorialStart') + '</button></div></section>';
  const sections = tutorialSteps.map((step, index) => '<section class="panel tight step" data-step="' + attr(step.key) + '" hidden><h2>' +
    stepLabel(step, index) + '</h2><p class="step-question">' + text(en(step.question)) + '</p>' +
    (step.examples.length ? '<div class="step-examples"><p class="eyebrow">' + tr('tutorialExamples') + '</p><ul>' +
      step.examples.map(example => '<li>' + text(en(example)) + '</li>').join('') + '</ul></div>' : '') +
    (step.key === 'body' ? '<p class="muted">' + tr('livingCellsHelp') + '</p>' : '') +
    '<div class="grid-2">' + step.fields.map(key => fields[key]).join('') + '</div></section>').join('');
  const list = '<nav class="step-list panel tight" aria-label="' + attr(tr('tutorialSteps')) + '"><ol>' +
    (isNew ? '<li><button type="button" class="link" data-action="step" data-step="overview">' + tr('tutorialOverview') + '</button></li>' : '') +
    tutorialSteps.map((step, index) => '<li><button type="button" class="link" data-action="step" data-step="' + attr(step.key) + '">' +
      stepLabel(step, index) + '</button></li>').join('') + '</ol><button type="button" class="secondary" data-action="steps-all">' +
    tr('tutorialAll') + '</button></nav>';
  return '<div class="tutorial" data-start="' + (isNew ? 'overview' : 'list') + '">' + list + '<div class="steps stack">' + overview + sections +
    '<div class="step-nav actions" hidden><button type="button" class="secondary" data-action="step-back">' + tr('tutorialBack') +
    '</button><button type="button" class="secondary" data-action="step-next">' + tr('tutorialSkip') + '</button>' +
    '<button type="button" class="primary" data-action="step-next">' + tr('tutorialNext') + '</button></div></div>' + genomeMap() + '</div>';
}
// Which step holds a form control; the order of tutorialSteps, then "overview".
const stepOf = control => control.closest('[data-step]')?.dataset.step;
function showStep(form, key) {
  const tutorial = form.querySelector('.tutorial');
  tutorial.classList.remove('all');
  for (const section of form.querySelectorAll('section.step')) section.hidden = section.dataset.step !== key;
  form.querySelector('.step-nav').hidden = key === 'overview';
  for (const item of form.querySelectorAll('.step-list [data-step]')) {
    if (item.dataset.step === key) item.setAttribute('aria-current', 'step');
    else item.removeAttribute('aria-current');
  }
  form.dataset.step = key;
}
function showAllSteps(form) {
  form.querySelector('.tutorial').classList.add('all');
  for (const section of form.querySelectorAll('section.step')) section.hidden = section.dataset.step === 'overview';
  form.querySelector('.step-nav').hidden = true;
}
// Ticks in the step list and lit sections in the genome map, from what is written in the form.
function updateTutorial(form) {
  const filled = control => control.type === 'checkbox' ? control.checked : (control.value || '').trim() !== '';
  const has = name => [...form.elements].some(control => control.name === name && !control.disabled && filled(control));
  for (const step of tutorialSteps) {
    const section = form.querySelector('section[data-step="' + step.key + '"]');
    // visibility always has a value (private by default), so it does not count as an answer
    const done = [...section.querySelectorAll('input,textarea,select')].some(control => control.name && control.name !== 'visibility' &&
      !control.disabled && filled(control));
    form.querySelector('.step-list [data-step="' + step.key + '"]')?.classList.toggle('done', done);
  }
  for (const section of germ) {
    form.querySelector('[data-germ="' + section.key + '"]')?.classList.toggle('on',
      [...section.passportFields, ...section.houseFields.map(key => 'detail.buildings.' + key)].some(has));
  }
}
function claimEditor(item = {}) {
  return rowEditor('claim', tr('claim'), select('property', tr('property'), properties, item.property) +
    select('evidence', tr('evidence'), evidence, item.evidence) +
    Object.keys(claimFields).map(key => area(key, name(claimFields, key), item[key])).join(''));
}
function relationEditor(item, candidates) {
  const targets = Object.fromEntries(candidates.map(target => [target.id, [target.title, target.title]]));
  return rowEditor('relation', tr('relationType'), select('type', tr('relationType'), relations, item.type) +
    select('target', tr('target'), targets, item.target) + '<div class="wide">' +
    area('note', tr('relationNote'), item.note) + '</div>');
}
function linkEditor(item = {}) {
  return rowEditor('link', tr('linkUrl'), input('title', tr('linkTitle'), item.title, 'maxlength="200"') +
    input('url', tr('linkUrl'), item.url, 'type="url" maxlength="2000"'));
}
function rowEditor(kind, legend, fields) {
  return '<fieldset class="subtle tight" data-row="' + kind + '"><legend>' + legend + '</legend><div class="grid-2">' +
    fields + '</div><div>' + customButton('removeEntry', 'remove-row') + '</div></fieldset>';
}
function syncEditor(form) {
  const current = new FormData(form);
  const domainKeys = current.getAll('domains');
  for (const fieldset of form.querySelectorAll('[data-domain-fields]')) {
    fieldset.hidden = fieldset.disabled = !domainKeys.includes(fieldset.dataset.domainFields);
  }
  const houseProject = form.querySelector('[data-house-project]');
  houseProject.hidden = current.get('level') !== 'whole' &&
    ![...houseProject.querySelectorAll('textarea')].some(field => field.value);
  for (const row of form.querySelectorAll('[data-row="claim"]')) {
    const level = current.get('level');
    const stage = current.get('stage');
    const support = row.querySelector('[name=evidence]').value;
    for (const [key, optional] of [
      ['role', !level || level === 'whole'], ['proof', !support || support === 'author']
    ]) {
      row.querySelector('[name=' + key + ']').closest('label').classList.toggle('muted', optional);
    }
    const feedback = row.querySelector('[name=feedback]');
    feedback.placeholder = stage === 'concept' ? tr('observationNote') : '';
  }
  const type = current.get('type');
  form.querySelector('[name=characteristics]').closest('label').firstChild.textContent =
    type === 'software' ? 'Architecture and technical characteristics'
      : name(passportFields, 'characteristics');
}
function editorPage(passport, candidates) {
  const id = passport.id;
  const label = id ? 'edit' : 'create';
  return layout(crumbs(catalogLink + tr('catalog') + '</a>', tr(label)) + '<h1>' + tr(label) + '</h1>' +
    '<p class="muted">' + tr('editorHelp') + '</p><form class="stack" data-form="passport" data-id="' + attr(id) +
    '" data-version="' + attr(passport.version) + '">' + tutorialSections(passport, candidates) +
    '<div class="panel tight">' + formStatus +
    '<div class="actions">' + submit('saveDraft', true, 'value="draft"') +
    submit(passport.status === 'published' ? 'savePublished' : 'publish', false, 'value="published"') +
    button('cancel', id ? passportURL(id) : '#/catalog', true) + '</div></div></form>');
}
async function openEditor(id, params, routeToken) {
  if (!user) return authPage('login', new URLSearchParams({ next: location.hash }));
  const reused = editorState?.route === location.hash && editorState.passport;
  const domain = params.get('domain');
  const initial = { domains: Object.hasOwn(domains, domain) ? [domain] : [] };
  const exampleKey = params.get('example') === '1' ? domain : params.get('example');
  if (Object.hasOwn(examples, exampleKey) && exampleDomain(exampleKey) === domain) {
    Object.assign(initial, { type: examples[exampleKey].type, level: examples[exampleKey].level });
  }
  const [loaded, allRecords] = await Promise.all([id ? api('passports/' + encodeURIComponent(id)) : null, api('passports')]);
  if (id && !loaded.passport.editable) throw new Error('forbidden');
  const candidates = allRecords.filter(item => item.id !== id);
  const passport = reused || loaded?.passport || initial;
  const variants = await loadHouseVariants(id, loaded?.files);
  if (routeToken === generation) {
    houseVariants = variants; // a slower, older editor load must not put its variants into this one
    editorState = { candidates, route: location.hash, passport };
  }
  return editorPage(passport, candidates);
}
function nextURL(value) {
  return /^#\/(?:new|edit\/|passport\/|catalog|password$|account$)(?:[\w/?&=%.,+-]*)$/.test(value || '') ? value : '#/catalog';
}
function authPage(route, params) {
  const register = route === 'register';
  const next = nextURL(params.get('next'));
  const query = '?' + new URLSearchParams({ next });
  const fields = (register ? input('name', tr('accountName'), '', 'required autocomplete="name" maxlength="120"') : '') +
    input('email', tr('email'), register ? '' : savedEmail(), 'type="email" required autocomplete="email" maxlength="254"') +
    secretInput('password', tr('password'), register ? 'new-password' : 'current-password', 'aria-describedby="password-hint"');
  return layout(crumbs(tr(register ? 'register' : 'signIn')) + '<section class="panel auth stack"><h1>' +
    tr(register ? 'register' : 'signIn') + '</h1><p class="muted">' + tr('needAccount') + '</p>' +
    '<form class="tight" data-form="' + (register ? 'register' : 'login') + '" data-next="' + attr(next) + '">' + fields +
    '<p id="password-hint" class="muted">' + tr('passwordHint') + '</p>' + formStatus + '<div class="actions">' +
    submit(register ? 'registerSubmit' : 'signIn') + button(register ? 'signIn' : 'register',
      '#/' + (register ? 'login' : 'register') + query, true) + '</div>' +
    '<p class="auth-links">' + (register ? '' : '<a href="#/forgot">' + tr('forgotLink') + '</a>') +
    '<a href="#/confirm">' + tr('confirmLink') + '</a></p></form></section>');
}
const passwordInput = (key, label, autocomplete) => secretInput(key, tr(label), autocomplete);
// New password twice; the current one only when changing it from the account page.
const passwordForm = withCurrent => '<form class="tight" data-form="password"' + (withCurrent ? ' data-current="1"' : '') + '>' +
  (withCurrent ? passwordInput('current', 'currentPassword', 'current-password') : '') +
  passwordInput('password', 'newPassword', 'new-password') + passwordInput('repeat', 'repeatPassword', 'new-password') +
  '<p class="muted">' + tr('passwordHint') + '</p>' + formStatus + '<div class="actions">' + submit('savePassword') + '</div></form>';
// After a link is sent there is nothing to type: only what to do with the email.
const sentPage = (heading, message, again) => layout(crumbs(tr(heading)) + '<section class="panel auth stack"><h1>' +
  tr('resetSentTitle') + '</h1><p>' + tr(message) + '</p><p class="muted">' + tr('resetSameBrowser') + '</p><div class="actions">' +
  button('resendLink', again, true) + button('signIn', '#/login', true) + '</div></section>');
// Asks only for the address, then sends a reset link (forgot) or the confirmation email again (confirm).
const emailRequestPage = (kind, heading, help, action) => layout(crumbs(tr(heading)) + '<section class="panel auth stack"><h1>' +
  tr(heading) + '</h1><p class="muted">' + tr(help) + '</p><form class="tight" data-form="' + kind + '">' +
  input('email', tr('email'), savedEmail(), 'type="email" required autocomplete="email" maxlength="254"') + formStatus +
  '<div class="actions">' + submit(action) + button('signIn', '#/login', true) + '</div></form></section>');
function forgotPage(params) {
  if (params?.get('sent') === '1') return sentPage('forgotTitle', 'resetSent', '#/forgot');
  return emailRequestPage('forgot', 'forgotTitle', 'forgotHelp', 'sendResetLink');
}
function confirmPage(params) {
  if (params.get('sent') === '1') return sentPage('confirmTitle', 'confirmSent', '#/confirm');
  return emailRequestPage('confirm', 'confirmTitle', 'confirmHelp', 'sendConfirmLink');
}
function newPasswordPage() {
  if (!user) return forgotPage();
  return layout(crumbs(tr('newPasswordTitle')) + '<section class="panel auth stack"><h1>' + tr('newPasswordTitle') + '</h1><p class="muted">' +
    tr('newPasswordHelp') + '</p>' + passwordForm(false) + '</section>');
}
async function render({ focus = false, keepScroll = false } = {}) {
  const routeToken = ++generation;
  const currentHash = location.hash;
  if (editorState?.route !== currentHash) editorState = null;
  const [path = '', query = ''] = currentHash.replace(/^#\/?/, '').split('?');
  const [route, id, action, version] = path.split('/');
  const params = new URLSearchParams(query);
  document.documentElement.lang = 'en';
  frame(route);
  const previousScroll = window.scrollY;
  const researchOpen = keepScroll && main.querySelector('details.research')?.open;
  main.setAttribute('aria-busy', 'true');
  let result;
  try {
    switch (route) {
      case '': result = home(); break;
      case 'guide': result = await guide(params); break;
      case 'tests': result = await testRegistryView(params); break;
      case 'patterns': result = patternsView(params); break;
      case 'catalog': result = await showCatalog(params); break;
      case 'example': result = await exampleView(id); break;
      case 'compare': result = await compareView(params); break;
      case 'passport': result = await passportView(id, action === 'version' ? version : undefined, params.get('tab')); break;
      case 'edit':
      case 'new': result = await openEditor(id, params, routeToken); break;
      case 'login':
      case 'register': result = authPage(route, params); break;
      case 'forgot': result = forgotPage(params); break;
      case 'confirm': result = confirmPage(params); break;
      case 'password': result = newPasswordPage(); break;
      case 'account': result = accountView(); break;
      case 'rules': result = rulesView(); break;
      case 'about': result = aboutView(); break;
      default: throw new Error('missing');
    }
  } catch (error) {
    result = layout(errorNotice(error) + '<div>' + button('backCatalog', '#/catalog', true) + '</div>');
  }
  if (routeToken !== generation) return;
  main.innerHTML = result;
  const research = main.querySelector('details.research');
  if (research && researchOpen) research.open = true;
  main.removeAttribute('aria-busy');
  const alert = flash;
  flash = '';
  if (alert) main.firstElementChild.insertAdjacentHTML('afterbegin', notice(alert));
  const editor = main.querySelector('[data-form=passport]');
  // The genome visualisation (same site) grows to its full height, so the page scrolls as one.
  for (const visual of main.querySelectorAll('iframe.genome-visual')) visual.addEventListener('load', () => {
    const page = visual.contentDocument?.documentElement;
    if (!page) return;
    const fit = () => { visual.style.height = page.scrollHeight + visual.offsetHeight - visual.clientHeight + 'px'; }; // + its border
    fit();
    new ResizeObserver(fit).observe(page);
  });
  if (editor) {
    syncEditor(editor);
    const start = editor.querySelector('.tutorial').dataset.start;
    if (start === 'overview') showStep(editor, 'overview');
    else showAllSteps(editor);
    updateTutorial(editor);
  }
  document.title = (main.querySelector('h1')?.textContent || tr('catalog')) + (route ? ' · Living Things' : '');
  if (focus) {
    main.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  } else if (keepScroll) window.scrollTo(0, previousScroll);
  if (scrollToHouse && route === 'passport') {
    scrollToHouse = false;
    main.querySelector('#house-model')?.scrollIntoView({ block: 'start' });
  }
}
function routeTo(href) {
  if (location.hash === href) {
    render({ focus: true });
    return;
  }
  location.hash = href;
}
function editorData(form, status) {
  const data = new FormData(form);
  const readRows = kind => [...form.querySelectorAll('[data-row="' + kind + '"]')].map(row =>
    Object.fromEntries([...row.querySelectorAll('input,textarea,select')].map(field => [field.name, field.value])));
  const details = {};
  for (const field of form.querySelectorAll('[name^="detail."]')) {
    const [, domain, key] = field.name.split('.');
    details[domain] ??= {};
    details[domain][key] = field.value;
  }
  const claims = readRows('claim').filter(item => Object.values(item).some(value => value.trim()));
  return {
    id: form.dataset.id, version: Number(form.dataset.version), status,
    ...Object.fromEntries(['title', 'stage', 'type', 'level', 'visibility', ...Object.keys(passportFields)].map(key => [key, data.get(key)])),
    domains: data.getAll('domains'), details, claims, relations: readRows('relation'), links: readRows('link')
  };
}
async function uploadAttachment(id, file, data) {
  if (!file?.size || file.size > attachmentLimits.fileMiB * 1024 * 1024) throw new Error('fileInvalid');
  if (useCloud) return (await cloud()).uploadCloudFile(id, file, data);
  const query = new URLSearchParams({ name: file.name, category: data.get('category'), revision: data.get('revision') });
  const response = await fetch('/api/passports/' + encodeURIComponent(id) + '/files?' + query, {
    method: 'POST', headers: { 'Content-Type': 'application/octet-stream' }, body: file
  });
  if (!response.ok) {
    const result = await response.json();
    throw new Error(result.error || 'failed');
  }
}
async function transact(form, task) {
  const buttons = [...form.querySelectorAll('button:not([disabled])')];
  const status = form.querySelector('.form-status');
  status.innerHTML = notice('loading');
  buttons.forEach(button => { button.disabled = true; });
  try {
    await task();
    status.textContent = '';
  } catch (error) {
    status.innerHTML = errorNotice(error);
    status.scrollIntoView({ block: 'nearest' });
  } finally {
    buttons.forEach(button => { button.disabled = false; });
  }
}
document.addEventListener('submit', event => {
  const form = event.target;
  const kind = form.dataset.form;
  if (!kind) return;
  event.preventDefault();
  const data = new FormData(form);
  const id = form.dataset.id;
  if (kind === 'global-search' || kind === 'filters') {
    routeTo(catalogURL('', { domain: form.dataset.domain, ...Object.fromEntries(data) }));
    return;
  }
  if (kind === 'register' || kind === 'login' || kind === 'forgot' || kind === 'confirm') saveEmail(data.get('email'));
  if (kind === 'register' || kind === 'login') {
    transact(form, async () => {
      const result = await api(kind, 'POST', { ...Object.fromEntries(data), next: form.dataset.next });
      user = result.user;
      if (result.confirmationRequired) {
        routeTo('#/confirm?sent=1');
        return;
      }
      routeTo(form.dataset.next);
    });
  }
  if (kind === 'forgot' || kind === 'confirm') {
    transact(form, async () => {
      await api(kind, 'POST', { email: data.get('email') });
      routeTo('#/' + kind + '?sent=1');
    });
  }
  if (kind === 'email') {
    transact(form, async () => {
      const result = await api('email', 'POST', { email: data.get('email'), current: data.get('current') });
      user = result.user || user;
      flash = result.pending ? 'emailChangeSent' : 'emailChanged';
      routeTo('#/account');
    });
  }
  if (kind === 'password') {
    transact(form, async () => {
      if (data.get('password') !== data.get('repeat')) throw new Error('passwordMismatch');
      const values = { password: data.get('password') };
      if (form.dataset.current) values.current = data.get('current');
      user = (await api('password', 'POST', values)).user || user;
      flash = 'passwordChanged';
      // After a reset link the visitor came to work, not to manage the account.
      routeTo(form.dataset.current ? '#/account' : '#/catalog');
    });
  }
  if (kind === 'passport') {
    const status = event.submitter?.value || 'draft';
    transact(form, async () => {
      const values = editorData(form, status);
      const result = await api(id ? 'passports/' + encodeURIComponent(id) : 'passports', id ? 'PUT' : 'POST', values).catch(error => {
        const step = { publicationFields: 'about', publicationClaims: 'evidence' }[error.message];
        if (step) showStep(form, step);
        throw error;
      });
      flash = 'saved';
      // A new house lands on the helper panel, so its author sees the helper right away.
      scrollToHouse = !id && values.domains.includes('buildings');
      routeTo(passportURL(result.id));
    });
  }
  if (kind === 'log-add' || kind === 'passport-transfer') {
    transact(form, async () => {
      const passportPath = 'passports/' + encodeURIComponent(id);
      if (kind === 'passport-transfer') await api(passportPath + '/transfer', 'POST', { email: data.get('email') });
      else await api(passportPath + '/log', 'POST', Object.fromEntries(['happened', 'kind', 'what', 'measurement', 'measured_by', 'source', 'corrects']
        .map(key => [key, data.get(key) || '']))).catch(error => {
        throw error.message === 'invalid' ? new Error('logInvalid') : error;
      });
      flash = 'saved';
      await render({ keepScroll: true });
    });
  }
  if (kind === 'genome-note' || kind === 'genome-accept') {
    transact(form, async () => {
      const passportPath = 'passports/' + encodeURIComponent(id);
      if (kind === 'genome-note') await api(passportPath + '/genome/notes', 'POST', { address: data.get('address'), message: data.get('message') });
      else await api(passportPath + '/genome/accept', 'POST', {});
      flash = kind === 'genome-note' ? 'sent' : 'saved';
      await render({ keepScroll: true });
    });
  }
  if (kind === 'comment' || kind === 'file') {
    transact(form, async () => {
      if (kind === 'file') {
        await uploadAttachment(id, data.get('file'), data);
      } else {
        await api('passports/' + encodeURIComponent(id) + '/comments', 'POST', { message: data.get('message') });
      }
      flash = kind === 'file' ? 'uploaded' : 'sent';
      await render({ keepScroll: true });
    });
  }
});
document.addEventListener('change', event => {
  // A correction names the entry it corrects; other events do not.
  if (event.target.matches('[data-form="log-add"] [name="kind"]')) {
    const box = event.target.form.querySelector('.log-corrects');
    box.hidden = event.target.value !== 'correction';
    box.querySelector('select').required = !box.hidden;
    if (box.hidden) box.querySelector('select').value = '';
    return;
  }
  if (event.target.matches('[data-show-password]')) {
    event.target.closest('.password-field').querySelector('input:not([type=checkbox])').type = event.target.checked ? 'text' : 'password';
    return;
  }
  const field = event.target;
  if (field.name === 'compare') {
    if (field.checked && comparison.size < 4) comparison.add(field.value);
    else comparison.delete(field.value);
    const compare = main.querySelector('[data-action=compare]');
    compare.disabled = comparison.size < 2;
    main.querySelector('#compare-count').textContent = '(' + comparison.size + ')';
    for (const control of main.querySelectorAll('[name=compare]')) control.disabled = comparisonsFull(control);
    return;
  }
  if (field.form?.dataset.form === 'passport') {
    syncEditor(field.form);
    updateTutorial(field.form);
  }
});
document.addEventListener('input', event => {
  if (event.target.form?.dataset.form === 'passport') updateTutorial(event.target.form);
});
// A required field on a hidden step (the title) would block saving without a word: open its step first.
document.addEventListener('invalid', event => {
  const form = event.target.form;
  if (form?.dataset.form !== 'passport') return;
  const step = stepOf(event.target);
  if (step && form.querySelector('section[data-step="' + step + '"]').hidden) showStep(form, step);
}, true);
function applyTheme() {
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  document.querySelector('meta[name="theme-color"]').content = dark ? '#111315' : '#13263a';
}
function comparisonsFull(field) {
  return comparison.size >= 4 && !field.checked;
}
document.addEventListener('click', async event => {
  const control = event.target.closest('[data-action]');
  if (!control) return;
  const action = control.dataset.action;
  if (action === 'path-point') {
    highlightPath(control.dataset.kind, control.dataset.key);
    return;
  }
  if (action === 'cell-variant') {
    birthCellVariant = Number(control.dataset.index) || 0;
    await render({ keepScroll: true });
    return;
  }
  if (action === 'log-jump') {
    main.querySelector('#' + CSS.escape(control.dataset.target))?.scrollIntoView({ block: 'center' });
    return;
  }
  if (action === 'appendix') {
    main.querySelector('#appendix-a')?.scrollIntoView({ block: 'start' });
    return;
  }
  if (action === 'genome-note-gene') {
    const form = main.querySelector('[data-form="genome-note"]');
    form.elements.address.value = control.dataset.address;
    form.scrollIntoView({ block: 'center' });
    form.elements.message.focus({ preventScroll: true });
    return;
  }
  if (action === 'index-toggle') {
    try {
      await api('passports/' + encodeURIComponent(control.dataset.id) + '/index', 'POST', { on: control.dataset.on === '1' });
      flash = 'saved';
    } catch (error) {
      flash = errorMessage(error);
    }
    await render({ keepScroll: true });
    return;
  }
  if (action === 'genome-publish') {
    try {
      await api('passports/' + encodeURIComponent(control.dataset.id) + '/genome/publish', 'POST', { show: control.dataset.show === '1' });
      flash = 'saved';
    } catch (error) {
      flash = errorMessage(error);
    }
    await render({ keepScroll: true });
    return;
  }
  if (['step', 'step-next', 'step-back', 'steps-all'].includes(action)) {
    const form = control.closest('form');
    const order = ['overview', ...tutorialSteps.map(step => step.key)];
    const at = order.indexOf(form.dataset.step || 'overview');
    if (action === 'steps-all') showAllSteps(form);
    else showStep(form, action === 'step' ? control.dataset.step :
      order[Math.min(order.length - 1, Math.max(0, at + (action === 'step-next' ? 1 : -1)))]);
    form.scrollIntoView({ block: 'start' });
    return;
  }
  if (['house-insert', 'house-append', 'house-hide'].includes(action)) {
    const key = control.dataset.field;
    const box = control.closest('.house-variant');
    const field = main.querySelector('[name="' + key + '"]') || main.querySelector('[name="detail.buildings.' + key + '"]');
    if (action === 'house-hide' || !field) return box.remove();
    const mode = action === 'house-insert' ? 'insert' : 'append';
    const before = field.value;
    field.value = applySuggestion(before, houseVariants[key], mode);
    box.querySelector('.notice')?.remove();
    if (mode === 'insert' && field.value === before && before.trim()) box.insertAdjacentHTML('beforeend', notice('houseInsertBlocked'));
    else field.dispatchEvent(new Event('input', { bubbles: true }));
    return;
  }
  if (action === 'download-cloud-file') {
    event.preventDefault();
    try {
      const url = await (await cloud()).downloadCloudFile(control.dataset.passport, control.dataset.file, control.dataset.filename);
      location.assign(url);
    } catch (error) {
      control.closest('li').insertAdjacentHTML('beforeend', errorNotice(error));
    }
    return;
  }
  if (action === 'open-house-model' && houseContext) {
    const src = 'house-model/?' + new URLSearchParams({ portal: '1', lang: 'en', ...(houseContext.editable ? {} : { readonly: '1' }) });
    control.parentElement.innerHTML = '<iframe class="house-frame" data-passport="' + attr(houseContext.id) + '" src="' + attr(src) +
      '" title="' + attr(tr('houseModel')) + '" sandbox="allow-scripts allow-same-origin allow-downloads allow-forms allow-modals"' +
      ' referrerpolicy="no-referrer" loading="lazy"></iframe>';
    return;
  }
  if (action === 'remove') {
    if (!control.dataset.armed) {
      control.dataset.armed = 'true';
      control.textContent = tr('confirmRemove');
      return;
    }
    control.disabled = true;
    try {
      const result = await api(control.dataset.endpoint, 'DELETE');
      if ('user' in result) user = result.user;
      flash = control.dataset.endpoint === 'account' ? 'accountRemoved' : 'removed';
      if (control.dataset.after === 'reload') await render({ keepScroll: true });
      else routeTo(control.dataset.after);
    } catch (error) {
      control.disabled = false;
      control.insertAdjacentHTML('afterend', errorNotice(error));
    }
    return;
  }
  if (action === 'play-intro') {
    const figure = control.closest('figure');
    const video = figure.querySelector('video');
    control.hidden = true;
    try {
      await video.play();
      video.focus();
    } catch {
      figure.querySelector('.intro-video-fallback').hidden = false;
    }
  }
  if (action === 'skip') {
    event.preventDefault();
    main.focus();
  }
  if (action === 'theme') {
    dark = !dark;
    preference('lt-theme', dark ? 'dark' : 'light');
    applyTheme();
    control.textContent = tr(dark ? 'lightTheme' : 'darkTheme');
  }
  if (action === 'logout') {
    try {
      user = (await api('logout', 'POST', {})).user;
      editorState = null;
      comparison.clear();
      await render();
    } catch (error) {
      main.firstElementChild.insertAdjacentHTML('afterbegin', errorNotice(error));
    }
  }
  if (action === 'compare') routeTo('#/compare?' + new URLSearchParams({ ids: [...comparison].join(',') }));
  if (action === 'remove-row') {
    const row = control.closest('[data-row]');
    const add = row.parentElement.nextElementSibling?.querySelector('button');
    row.remove();
    add?.focus();
  }
  const additions = {
    'add-claim': ['claim-list', () => claimEditor()],
    'add-link': ['link-list', () => linkEditor()],
    'add-relation': ['relation-list', () => relationEditor({}, editorState?.candidates || [])]
  };
  if (Object.hasOwn(additions, action)) {
    const [listId, make] = additions[action];
    const list = document.getElementById(listId);
    list.insertAdjacentHTML('beforeend', make());
    syncEditor(control.form);
    list.lastElementChild.querySelector('select,input').focus();
  }
});
window.addEventListener('hashchange', () => render({ focus: true }));
applyTheme();
if (location.protocol !== 'file:') {
  if (useCloud && linkTokens) {
    try {
      await api('link-session', 'POST', linkTokens);
    } catch {
      linkFailed = true;
    }
  }
  try {
    user = (await api('session', 'GET', undefined, AbortSignal.timeout(4500))).user;
  } catch {
    // Public examples work without a registry connection.
  }
  if (useCloud) {
    const next = new URLSearchParams(location.search).get('lt-next');
    if (next === '#/password') {
      // A reset link opens the new-password form only when it signed the visitor in just now.
      // Otherwise it was used before, has expired or was opened in another browser.
      const fresh = user && recoveryCode;
      if (!fresh) flash = 'resetLinkFailed';
      history.replaceState(null, '', location.pathname + (fresh ? '#/password' : user ? '#/account' : '#/forgot'));
    } else if (linkFailed) {
      flash = 'emailLinkFailed';
      history.replaceState(null, '', location.pathname + (user ? '#/account' : '#/confirm'));
    } else if (next) history.replaceState(null, '', location.pathname + (user ? nextURL(next) : accountURL(nextURL(next))));
    else if (linkTokens) history.replaceState(null, '', location.pathname + (user ? '#/catalog' : '#/login'));
  }
  await render();
}
