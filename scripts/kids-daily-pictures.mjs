// Once a day: a letter to the owner with every kids' picture that became visible to others in the last 24 hours
// (no face found, or a face approved by the class teacher). A safety net for what the face check may miss.
// Run by .github/workflows/database.yml: node scripts/kids-daily-pictures.mjs pictures.json
// The JSON comes from psql (see the workflow). Without SMTP_PASSWORD it only writes kids-daily-pictures.html (a dry run).
import { readFileSync, writeFileSync } from 'node:fs';

const site = 'https://kids.living-things.org/';
const rows = JSON.parse(readFileSync(process.argv[2], 'utf8') || '{}');
const items = rows.items ?? [];
const waiting = rows.waiting ?? 0;
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const word = { clear: 'лица не найдено', approved: 'лицо, одобрил учитель' };

// A run by hand with "test letter" sends a letter even when there is nothing new: it checks the mailbox password.
const test = process.env.TEST_LETTER === 'true';
if (!items.length && !waiting && !test) { console.log('Nothing new today: no letter.'); process.exit(0); }

const html = (test ? '<p><b>Проверочное письмо: пароль почты подходит.</b></p>' : '') + '<p>Детский сайт: картинки, которые за последние сутки стали видны другим (' + items.length + ').</p>' +
  (waiting ? '<p>Ждут учителя (с лицами, другим не видны): ' + waiting + '.</p>' : '') +
  items.map((w, i) => '<div style="margin:16px 0;padding:8px;border:1px solid #ddd">' +
    '<img src="cid:pic' + i + '" style="max-width:320px;display:block" alt="">' +
    '<p><b>' + esc(w.title) + '</b><br>' + esc(w.nickname) + ' · ' + esc(w.className) + ' · ' + esc(w.school) + '<br>' +
    esc(word[w.state] || w.state) + '<br><a href="' + site + '#/work/' + esc(w.id) + '">' + site + '#/work/' + esc(w.id) + '</a></p></div>').join('') +
  '<p>Если картинку надо убрать: войти на сайт администратором, открыть работу и пожаловаться/скрыть её.</p>';
const attachments = items.map((w, i) => ({ filename: 'picture-' + (i + 1) + (w.type === 'image/webp' ? '.webp' : '.jpg'),
  content: Buffer.from(w.data, 'base64'), contentType: w.type, cid: 'pic' + i }));

if (!process.env.SMTP_PASSWORD) {
  writeFileSync('kids-daily-pictures.html', html);
  console.log('Dry run (no SMTP_PASSWORD): ' + items.length + ' pictures, ' + waiting + ' waiting; wrote kids-daily-pictures.html');
  process.exit(0);
}

const { default: nodemailer } = await import('nodemailer');
const user = process.env.SMTP_USER || 'evgenii@living-things.org';
const transport = nodemailer.createTransport({ host: process.env.SMTP_HOST || 'smtp.hostinger.com', port: 465, secure: true,
  auth: { user, pass: process.env.SMTP_PASSWORD } });
await transport.sendMail({ from: '"Living Things" <' + user + '>', to: process.env.NOTIFY_TO || user,
  subject: 'Детский сайт: ' + items.length + ' новых картинок за сутки' + (waiting ? ', ждут учителя: ' + waiting : ''), html, attachments });
console.log('Sent: ' + items.length + ' pictures, ' + waiting + ' waiting.');
