// Checks the live portal's access rules from a second, ordinary test account.
// The account must NOT own the passport being attacked (use a separate test account, not yours).
//
//   PowerShell:  $env:LT_EMAIL='test@...'; $env:LT_PASSWORD='...'; node scripts/check-access.mjs
//
// What it does:
//  1. As that account, tries to change, delete, attach files to and upload into someone else's
//     published passport, and to delete other people's comments. Every attempt must be refused.
//  2. Creates its own temporary passport, publishes it, then makes it private, and checks that an
//     anonymous visitor can no longer read it or any of its versions. Then deletes it.
//     (Publishing sends you one "Опубликован паспорт" email — that is expected.)
const url = 'https://ojrkjqzgusanpmxnjuxa.supabase.co';
const key = 'sb_publishable_49T1pFfTmlCXRwZIi5cyKw_tk12WK6k';
const { LT_EMAIL: email, LT_PASSWORD: password } = process.env;
if (!email || !password) throw new Error('Set LT_EMAIL and LT_PASSWORD of a test account.');

let failures = 0;
const ok = (good, text) => { console.log((good ? '  ok    ' : '  FAIL  ') + text); if (!good) failures++; };
const call = async (path, { token, method = 'GET', body, headers = {} } = {}) => {
  const res = await fetch(url + path, { method, headers: { apikey: key, ...(token ? { Authorization: 'Bearer ' + token } : {}),
    ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}), ...headers },
    body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body) });
  const text = await res.text();
  let data; try { data = JSON.parse(text); } catch { data = text; }
  return { status: res.status, data };
};
const refused = r => r.status >= 400;
const rpc = (name, args, token) => call('/rest/v1/rpc/' + name, { method: 'POST', body: args, token });

const login = await call('/auth/v1/token?grant_type=password', { method: 'POST', body: { email, password } });
if (!login.data.access_token) throw new Error('Sign-in failed: ' + JSON.stringify(login.data));
const token = login.data.access_token, me = login.data.user.id;
console.log('Signed in as the test account.\n\n1. Someone else\'s passport');

const others = (await call('/rest/v1/lt_passports?select=id,version,data,owner&owner=neq.' + me + '&limit=1', { token })).data;
if (!others.length) { console.log('  (no published passport of another account to test against)'); }
else {
  const p = others[0];
  ok(refused(await rpc('lt_save_passport', { payload: { ...p.data, id: p.id, version: p.version,
    status: 'draft', visibility: 'private', relations: [] } }, token)), 'cannot overwrite it');
  ok(refused(await rpc('lt_delete_passport', { passport_id: p.id }, token)), 'cannot delete it');
  ok(refused(await rpc('lt_begin_file', { passport_id: p.id, filename: 'x.txt', file_category: 'other',
    file_revision: '', byte_count: 1, preview_type: null }, token)), 'cannot attach a file to it');
  ok(refused(await call('/storage/v1/object/lt-passport-files/' + p.id + '/00000000-0000-0000-0000-000000000000',
    { method: 'POST', token, body: 'x', headers: { 'Content-Type': 'text/plain' } })), 'cannot upload into its folder');
  ok(refused(await call('/rest/v1/lt_passports?id=eq.' + p.id, { method: 'PATCH', token, body: { status: 'draft' } })),
    'cannot change the table directly');
  const removed = await call('/rest/v1/lt_comments?passport=eq.' + p.id + '&author=neq.' + me,
    { method: 'DELETE', token, headers: { Prefer: 'return=representation' } });
  ok(refused(removed) || (Array.isArray(removed.data) && removed.data.length === 0), 'cannot delete other people\'s comments');
  ok(refused(await call('/rest/v1/lt_comments', { method: 'POST', token,
    body: { passport: p.id, message: 'x', author: p.owner, name: 'Someone else' } })), 'cannot post a comment under another author');
}

console.log('\n2. Own passport: published, then withdrawn');
const claim = { property: 'adaptation', evidence: 'author', mechanism: 'test', effect: 'test', limits: 'test' };
const draft = { title: 'Access check — temporary, will be deleted', description: 'Temporary record of scripts/check-access.mjs.',
  author: 'Access check', type: 'hardware', level: 'whole', stage: 'concept', domains: ['other'], details: {},
  claims: [claim], links: [], relations: [] };
const created = await rpc('lt_save_passport', { payload: { ...draft, status: 'published', visibility: 'public' } }, token);
if (refused(created)) { ok(false, 'could not create the temporary passport: ' + JSON.stringify(created.data)); }
else {
  const id = created.data;
  try {
    ok((await call('/rest/v1/lt_versions?select=version&passport=eq.' + id)).data.length === 1, 'while public, a visitor sees its version');
    const hidden = await rpc('lt_save_passport', { payload: { ...draft, id, version: 1, status: 'draft', visibility: 'private' } }, token);
    ok(!refused(hidden), 'owner can make it private');
    ok((await call('/rest/v1/lt_passports?select=id&id=eq.' + id)).data.length === 0, 'after that a visitor cannot see the passport');
    ok((await call('/rest/v1/lt_versions?select=version&passport=eq.' + id)).data.length === 0,
      'and cannot read its old public version (fixed by migration 20261129120000)');
  } finally {
    ok(!refused(await rpc('lt_delete_passport', { passport_id: id }, token)), 'temporary passport deleted');
  }
}

console.log(failures ? '\n' + failures + ' check(s) FAILED' : '\nAll checks passed.');
process.exitCode = failures ? 1 : 0;
