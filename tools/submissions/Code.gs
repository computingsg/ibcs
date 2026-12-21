/**
 * Evidence-pack receiver for ComputingSG (Mira's Code Quest, computing.sg/ibcs). Version 2.
 *
 * This is a Google Apps Script web app. It runs under the owner's Google account. Each time a learner
 * presses "Send to ComputingSG" at the Endorsement Desk it:
 *   1. checks that the upload really is a signed evidence pack, and that every file inside it is one
 *      the desk puts there (no programs, no stray web pages),
 *   2. applies the daily limits and the storage budget,
 *   3. saves the zip in a private Google Drive folder and adds one row to the dashboard spreadsheet,
 *   4. asks the learner to confirm their email address (when the bot check passed), and tells the
 *      reviewers only once the address is confirmed. If the bot check could not run, the pack is still
 *      taken and a reviewer confirms the address by hand.
 * Emails carry a link to the file, never the file itself.
 *
 * The Drive folder is known only to this script. It is never sent to the learner's browser.
 *
 * One-time setup by the owner: paste the folder link into FOLDER_URL, run setup(), then
 * Deploy > New deployment > Web app (Execute as: Me, Who has access: Anyone).
 *
 * Updating from version 1: paste this file over the old code, paste the folder link into FOLDER_URL,
 * run setup() once (it asks for one new permission, to reach Cloudflare for the bot check, and adds the
 * new dashboard columns), then Deploy > Manage deployments > Edit > Version: New version > Deploy.
 *
 * Bot check (optional, Cloudflare Turnstile): Project Settings > Script Properties > add a property
 * named TURNSTILE_SECRET holding the widget's secret key. Keep that key out of this file. With no such
 * property the bot check is off and every address is confirmed by hand.
 */

const FOLDER_URL = '';                       // the private Drive folder link; used once by setup()
const NOTIFY = 'huatbigbig@computing.sg';    // who is told about each new submission
const REVIEW_DAYS = 8;                       // promised reply time
const TZ = 'Asia/Singapore';
const MAX_BYTES = 18 * 1024 * 1024;          // largest pack accepted
const MAX_PER_DAY = 40;                      // packs accepted in one day (Singapore time)
const MAX_PER_EMAIL_DAY = 3;                 // packs from one email address in one day
const MAX_UNCHECKED_PER_DAY = 10;            // packs a day accepted without a passed bot check
const MAX_TRIES_PER_HOUR = 120;              // flood guard on attempts, accepted or not
const STORAGE_BUDGET_MB = 5000;              // stop taking packs when stored packs pass this size, and email the owner
const CONFIRM_REMIND_DAYS = 3;               // remind a learner who has not confirmed their email
const CONFIRM_EXPIRE_DAYS = 14;              // then remove the unconfirmed pack
const SITE = 'https://computing.sg/ibcs/';   // where the confirm page lives
const SITE_HOSTS = ['computing.sg'];         // the bot check must have run on one of these
const REVIEW_PAGE = SITE + 'review.html';
const STATUSES = ['Awaiting email', 'New', 'In review', 'Question sent', 'Endorsed', 'Next steps sent', 'Withdrawn'];
const OPEN_STATUSES = ['New', 'In review', 'Question sent'];
const CLAIMS = ['A1', 'A2', 'A3', 'A4', 'B1', 'B2', 'B3', 'B4', 'X1', 'impact'];
const HEAD = ['Receipt', 'Received', 'Reply due', 'Status', 'Reviewer', 'Name', 'Email', 'Age', 'School', 'Claims', 'Path',
  'AI use declared', 'Name may be public', 'Work may be showcased', 'Pack ID', 'Earlier packs', 'Size (MB)', 'File',
  'Learner remarks', 'Review notes', 'Certificate no.', 'SHA-256', 'Witnesses', 'Guardian',
  'Email check', 'Bot check', 'Confirm sent', 'Reminder sent'];     // new columns go on the right, so older rows keep their places
const COL = {}; HEAD.forEach(function (h, i) { COL[h] = i + 1; });

/* ---------- one-time setup ---------- */
function setup() {
  const props = PropertiesService.getScriptProperties();
  const m = String(FOLDER_URL).match(/[-\w]{25,}/);
  if (!m) throw new Error('Paste your Drive folder link into FOLDER_URL at the top of this file, save, then run setup again.');
  const folder = DriveApp.getFolderById(m[0]);
  props.setProperty('FOLDER_ID', m[0]);
  let ss = null;
  const id = props.getProperty('SHEET_ID');
  if (id) { try { ss = SpreadsheetApp.openById(id); } catch (e) { ss = null; } }
  if (!ss) {
    ss = SpreadsheetApp.create('IBCS submissions dashboard');
    props.setProperty('SHEET_ID', ss.getId());
    DriveApp.getFileById(ss.getId()).moveTo(folder);
  }
  ss.setSpreadsheetTimeZone(TZ);
  buildSheets_(ss);
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'dailyDigest' || t.getHandlerFunction() === 'dailyJob') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('dailyJob').timeBased().everyDays(1).atHour(8).inTimezone(TZ).create();
  const me = Session.getEffectiveUser().getEmail();
  MailApp.sendEmail(me, '[IBCS] Submissions receiver is set up',
    'The dashboard is ready:\n' + ss.getUrl() + '\n\nPacks will be saved in:\n' + folder.getUrl() +
    '\n\nLast step, first install: in the script editor choose Deploy > New deployment > Web app, with "Execute as: Me" and "Who has access: Anyone". Copy the web app URL that ends in /exec.' +
    '\n\nLast step, updating: choose Deploy > Manage deployments > Edit (the pencil) > Version: New version > Deploy. The web app URL stays the same.');
  Logger.log('Dashboard: ' + ss.getUrl());
}

function buildSheets_(ss) {
  let sh = ss.getSheetByName('Submissions');
  if (!sh) { sh = ss.getSheets()[0]; sh.setName('Submissions'); }
  if (sh.getMaxColumns() < HEAD.length) sh.insertColumnsAfter(sh.getMaxColumns(), HEAD.length - sh.getMaxColumns());
  sh.getRange(1, 1, 1, HEAD.length).setValues([HEAD]).setFontWeight('bold').setBackground('#24213a').setFontColor('#ffffff');
  sh.setFrozenRows(1); sh.setFrozenColumns(1);
  const rows = Math.max(sh.getMaxRows() - 1, 1);
  sh.getRange(2, COL['Status'], rows, 1).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(STATUSES, true).setAllowInvalid(false).build());
  sh.getRange(2, COL['Received'], rows, 1).setNumberFormat('d mmm yyyy, h:mm am/pm');
  sh.getRange(2, COL['Reply due'], rows, 1).setNumberFormat('ddd d mmm yyyy');
  sh.getRange(2, COL['Size (MB)'], rows, 1).setNumberFormat('0.0');
  sh.getRange(2, COL['Confirm sent'], rows, 1).setNumberFormat('d mmm yyyy, h:mm am/pm');
  sh.getRange(2, COL['Reminder sent'], rows, 1).setNumberFormat('d mmm yyyy, h:mm am/pm');
  const all = sh.getRange(2, 1, rows, HEAD.length);
  const dueCol = colLetter_(COL['Reply due']), stCol = colLetter_(COL['Status']);
  const open = 'OR($' + stCol + '2="New",$' + stCol + '2="In review",$' + stCol + '2="Question sent")';
  sh.setConditionalFormatRules([
    SpreadsheetApp.newConditionalFormatRule().whenFormulaSatisfied('=AND($A2<>"",' + open + ',$' + dueCol + '2<TODAY())').setBackground('#fde2e2').setRanges([all]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenFormulaSatisfied('=AND($A2<>"",' + open + ',$' + dueCol + '2<=TODAY()+2)').setBackground('#fff4cc').setRanges([all]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenFormulaSatisfied('=$' + stCol + '2="Endorsed"').setBackground('#e6f6ea').setRanges([all]).build()
  ]);
  [[COL['Receipt'], 120], [COL['Received'], 160], [COL['Reply due'], 130], [COL['Name'], 160], [COL['Email'], 200], [COL['School'], 170], [COL['File'], 220], [COL['Learner remarks'], 260], [COL['Review notes'], 260], [COL['Email check'], 220]]
    .forEach(function (w) { sh.setColumnWidth(w[0], w[1]); });

  let d = ss.getSheetByName('Dashboard');
  if (!d) d = ss.insertSheet('Dashboard', 0);
  d.clear(); d.getCharts().forEach(function (c) { d.removeChart(c); });
  const S = function (h) { return "Submissions!" + colLetter_(COL[h]) + '2:' + colLetter_(COL[h]); };
  const openCount = OPEN_STATUSES.map(function (s) { return 'COUNTIF(' + S('Status') + ',"' + s + '")'; }).join('+');
  const openDue = function (cmp) { return OPEN_STATUSES.map(function (s) { return 'COUNTIFS(' + S('Status') + ',"' + s + '",' + S('Reply due') + ',' + cmp + ')'; }).join('+'); };
  d.getRange('A1').setValue('IBCS submissions dashboard').setFontSize(18).setFontWeight('bold');
  d.getRange('A2').setValue('Reviewed by humans at ComputingSG. Reply promised within ' + REVIEW_DAYS + ' days. Change a row\'s Status on the Submissions tab and this page updates.').setFontColor('#625e80');
  const kpi = [['All submissions', '=COUNTA(' + S('Receipt') + ')'], ['Waiting for the learner to confirm their email', '=COUNTIF(' + S('Status') + ',"Awaiting email")'], ['Waiting for a reply', '=' + openCount],
    ['Overdue', '=' + openDue('"<"&TODAY()')], ['Due within 2 days', '=' + openDue('"<="&TODAY()+2') + '-(' + openDue('"<"&TODAY()') + ')'],
    ['Received in the last 7 days', '=COUNTIF(' + S('Received') + ',">="&TODAY()-7)'], ['Learners (different emails)', '=IFERROR(COUNTUNIQUE(FILTER(' + S('Email') + ',' + S('Email') + '<>"")),0)']];
  d.getRange(4, 1, kpi.length, 2).setValues(kpi);
  d.getRange(4, 1, kpi.length, 1).setFontWeight('bold');
  d.getRange(4, 2, kpi.length, 1).setFontSize(14).setFontWeight('bold').setHorizontalAlignment('left');
  d.getRange('A12:B12').setValues([['Status', 'Submissions']]).setFontWeight('bold').setBackground('#f6f1e4');
  d.getRange(13, 1, STATUSES.length, 2).setValues(STATUSES.map(function (s) { return [s, '=COUNTIF(' + S('Status') + ',"' + s + '")']; }));
  d.getRange('D12:E12').setValues([['Claim', 'Submissions']]).setFontWeight('bold').setBackground('#f6f1e4');
  d.getRange(13, 4, CLAIMS.length, 2).setValues(CLAIMS.map(function (c) { return [c, '=COUNTIF(' + S('Claims') + ',"*' + c + '*")']; }));
  d.setColumnWidth(1, 330); d.setColumnWidth(2, 120); d.setColumnWidth(4, 120); d.setColumnWidth(5, 120);
  d.insertChart(d.newChart().setChartType(Charts.ChartType.COLUMN).addRange(d.getRange(12, 1, STATUSES.length + 1, 2)).setNumHeaders(1)
    .setOption('title', 'Submissions by status').setOption('legend', { position: 'none' }).setPosition(4, 7, 0, 0).build());
  d.insertChart(d.newChart().setChartType(Charts.ChartType.BAR).addRange(d.getRange(12, 4, CLAIMS.length + 1, 2)).setNumHeaders(1)
    .setOption('title', 'Submissions by claim').setOption('legend', { position: 'none' }).setPosition(23, 7, 0, 0).build());
  d.setFrozenRows(2);
}

function colLetter_(n) { let s = ''; while (n > 0) { const r = (n - 1) % 26; s = String.fromCharCode(65 + r) + s; n = Math.floor((n - 1) / 26); } return s; }

/* ---------- the web app ---------- */
function doGet() {
  const props = PropertiesService.getScriptProperties();
  return json_({ ok: true, service: 'ibcs-submissions', open: !!props.getProperty('FOLDER_ID'), version: 2, botCheck: !!props.getProperty('TURNSTILE_SECRET') });
}

function doPost(e) {
  try {
    const kind = e && e.parameter && e.parameter.kind;
    return json_(kind === 'confirm' ? confirm_(e.parameter) : receive_(e));
  } catch (err) {
    console.error(err && err.stack ? err.stack : err);
    return json_({ ok: false, error: err && err.userMessage ? err.userMessage : 'That could not be done just now. Please try again in a few minutes.' });
  }
}

function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function fail_(msg) { const e = new Error(msg); e.userMessage = msg; throw e; }

function receive_(e) {
  const props = PropertiesService.getScriptProperties();
  const folderId = props.getProperty('FOLDER_ID'), sheetId = props.getProperty('SHEET_ID');
  if (!folderId || !sheetId) fail_('Submissions are not open yet.');
  const q = (e && e.parameter) || {};
  const body = e && e.postData && e.postData.contents;
  if (q.kind !== 'ibcs-evidence-pack' || !body) fail_('Nothing was received. Please build your pack and send it again.');
  const tooBig = 'This pack is too large to send. Remove a recording or a large photo, build it again and resend.';
  if (body.length > MAX_BYTES * 1.37 + 1024) fail_(tooBig);

  /* a cheap guard against a flood of attempts, before any heavy work */
  const cache = CacheService.getScriptCache(), hourKey = 'tries-' + Utilities.formatDate(new Date(), 'UTC', 'yyyyMMddHH');
  const tries = Number(cache.get(hourKey) || 0);
  if (tries >= MAX_TRIES_PER_HOUR) fail_('The desk is very busy right now. Please send your pack again in an hour.');
  cache.put(hourKey, String(tries + 1), 3700);

  let bytes;
  try { bytes = Utilities.base64Decode(body); } catch (x) { fail_('The pack was damaged on the way. Please send it again.'); }
  if (bytes.length > MAX_BYTES) fail_(tooBig);
  if (bytes.length < 200 || bytes[0] !== 0x50 || bytes[1] !== 0x4b) fail_('That file is not an evidence pack.');
  const sha = hex_(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, bytes));
  if (q.sha256 && String(q.sha256).toLowerCase() !== sha) fail_('The pack changed on the way. Please send it again.');

  const entries = listZip_(bytes);
  if (!entries) fail_('That file is not an evidence pack.');
  const man = readJson_(bytes, entries, 'manifest.json'), idn = readJson_(bytes, entries, 'identity.json'), dec = readJson_(bytes, entries, 'declaration.json');
  if (!man || man.format !== 'ibcs-evidence-pack' || !man.packId) fail_('That file is not an evidence pack.');
  if (!man.signed || !idn || !dec || !dec.signed) fail_('Only signed packs can be submitted. Finish the About you and Integrity steps, then build a signed pack.');
  if (!idn.name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(idn.email || ''))) fail_('The pack is missing your name or email. Check the About you step, then build a signed pack again.');
  const odd = checkContents_(bytes, entries, man);
  if (odd) fail_(odd);
  const email = String(idn.email).trim().toLowerCase();

  const bot = botCheck_(props, q.ts);                 // 'passed', 'off' (no key set up) or 'not passed'
  const now = new Date(), due = new Date(now.getTime() + REVIEW_DAYS * 86400000), today = ymd_(now);
  let receipt, fileUrl, row, mode;
  const lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try {
    const sh = SpreadsheetApp.openById(sheetId).getSheetByName('Submissions');
    ensureColumns_(sh);
    const last = sh.getLastRow(), got = last > 1 ? sh.getRange(2, 1, last - 1, HEAD.length).getValues() : [];
    let dayAll = 0, dayEmail = 0, dayUnchecked = 0, storedMb = 0, mailedToday = false;
    for (let i = 0; i < got.length; i++) {
      const r = got[i], check = String(r[COL['Email check'] - 1] || '');
      if (r[COL['SHA-256'] - 1] === sha && check !== 'Denied' && check !== 'Expired') return again_(props, sh, i + 2, r, email, bot);
      if (r[COL['File'] - 1]) storedMb += Number(r[COL['Size (MB)'] - 1]) || 0;
      const rowEmail = String(r[COL['Email'] - 1] || '').toLowerCase();
      if (rowEmail === email && r[COL['Confirm sent'] - 1] && ymd_(new Date(r[COL['Confirm sent'] - 1])) === today) mailedToday = true;
      if (!r[COL['Received'] - 1] || ymd_(new Date(r[COL['Received'] - 1])) !== today) continue;
      dayAll++;
      if (rowEmail === email) dayEmail++;
      if (String(r[COL['Bot check'] - 1]) === 'Not passed') dayUnchecked++;
    }
    if (storedMb + bytes.length / 1048576 > STORAGE_BUDGET_MB) { budgetAlert_(props, storedMb); fail_('The desk is not taking new packs for the moment. Your pack is safe on your device. Please try again in a few days, or write to ' + NOTIFY + '.'); }
    if (dayEmail >= MAX_PER_EMAIL_DAY) fail_('This email address has already sent ' + MAX_PER_EMAIL_DAY + ' packs today, which is the most the desk takes in a day. Please send this one tomorrow.');
    if (dayAll >= MAX_PER_DAY) fail_('The desk has taken as many packs as it can today. Your pack is safe on your device. Please send it tomorrow.');
    if (bot === 'not passed' && dayUnchecked >= MAX_UNCHECKED_PER_DAY) fail_('The desk could not check that you are a person, and it has reached today\'s limit for packs sent that way. Try again from another network or browser, or send it tomorrow.');

    /* who confirms the email address: the learner by email (only when the bot check passed), or a reviewer by hand */
    mode = bot === 'passed' && mailQuota_() >= 3 ? (mailedToday ? 'already' : 'sent') : 'hand';

    const year = Utilities.formatDate(now, TZ, 'yyyy'), key = 'SEQ_' + year;
    const seq = Number(props.getProperty(key) || 0) + 1;
    props.setProperty(key, String(seq));
    receipt = 'CSG-' + year + '-' + ('000' + seq).slice(-4);
    const safe = String(idn.name).replace(/[^A-Za-z0-9 ]+/g, '').trim().replace(/\s+/g, '-').slice(0, 40) || 'learner';
    const file = DriveApp.getFolderById(folderId).createFile(Utilities.newBlob(bytes, 'application/zip', receipt + '_' + safe + '_' + String(man.packId).replace(/[^A-Za-z0-9-]/g, '') + '.zip'));
    file.setDescription('Evidence pack ' + man.packId + ', received ' + when_(now) + '. SHA-256 ' + sha);
    fileUrl = file.getUrl();
    const ai = dec.ai || {}, uses = Array.isArray(ai.uses) ? ai.uses : [];
    const order = ['none', 'ideas', 'some', 'most'], most = uses.reduce(function (a, u) { return Math.max(a, order.indexOf(u.share)); }, -1);
    const pub = idn.publicPermissions || {}, wit = Array.isArray(idn.witnesses) ? idn.witnesses : [];
    const values = {};
    values['Receipt'] = receipt; values['Received'] = now; values['Reviewer'] = '';
    values['Reply due'] = mode === 'hand' ? due : ''; values['Status'] = mode === 'hand' ? 'New' : 'Awaiting email';
    values['Name'] = text_(idn.name, 80); values['Email'] = text_(email, 120); values['Age'] = Number(idn.age) || ''; values['School'] = text_(idn.school, 120);
    values['Claims'] = text_((man.claims || []).join(', '), 80); values['Path'] = text_(man.path, 4);
    values['AI use declared'] = ai.used === 'yes' ? 'Yes: ' + uses.length + ' use' + (uses.length === 1 ? '' : 's') + (most >= 0 ? ', up to "' + ['none of it', 'ideas only', 'some parts', 'most of it'][most] + '"' : '') : ai.used === 'no' ? 'No AI used' : 'Not stated';
    values['Name may be public'] = pub.nameOnCertificatePage ? 'Yes' : 'No'; values['Work may be showcased'] = pub.showcaseWork ? 'Yes' : 'No';
    values['Pack ID'] = text_(man.packId, 40); values['Earlier packs'] = text_((man.previousPacks || []).join(', '), 400);
    values['Size (MB)'] = Math.round(bytes.length / 104857.6) / 10; values['File'] = fileUrl;
    values['Learner remarks'] = text_(idn.remarks, 600); values['Review notes'] = ''; values['Certificate no.'] = ''; values['SHA-256'] = sha;
    values['Witnesses'] = text_(wit.map(function (w) { return w.name + (w.role ? ' (' + w.role + ')' : '') + (w.contact ? ' ' + w.contact : ''); }).join('; '), 400);
    values['Guardian'] = idn.guardian && idn.guardian.name ? text_(idn.guardian.name, 80) + (idn.guardian.consent ? ' (consented)' : '') : '';
    values['Email check'] = mode === 'hand' ? 'By hand' : 'Waiting';
    values['Bot check'] = bot === 'passed' ? 'Passed' : bot === 'off' ? 'Off' : 'Not passed';
    values['Confirm sent'] = ''; values['Reminder sent'] = '';
    row = HEAD.map(function (h) { return values[h]; });
    sh.appendRow(row);
    if (mode === 'sent') {
      /* the mail goes out inside the lock, so two packs sent together cannot both mail the same address */
      try { sendConfirm_(props, email, receipt, false); sh.getRange(sh.getLastRow(), COL['Confirm sent']).setValue(now); }
      catch (x) { console.error('Confirmation email failed: ' + x); mode = 'hand'; sh.getRange(sh.getLastRow(), COL['Email check']).setValue('By hand'); sh.getRange(sh.getLastRow(), COL['Status']).setValue('New'); sh.getRange(sh.getLastRow(), COL['Reply due']).setValue(due); row[COL['Email check'] - 1] = 'By hand'; }
    }
    SpreadsheetApp.flush();
  } finally { lock.releaseLock(); }

  if (mode === 'hand') { try { notify_(receipt, row, fileUrl, sheetId, now, due); } catch (x) { console.error('Email failed: ' + x); } }
  return { ok: true, receipt: receipt, packId: String(man.packId).slice(0, 40), received: now.toISOString(), receivedText: when_(now), replyBy: day_(due), confirm: mode, replyDays: REVIEW_DAYS };
}

/* The same pack sent again: never a second submission. If its confirmation is still waiting, this is how a learner asks for a fresh email. */
function again_(props, sh, rowNo, r, email, bot) {
  const check = String(r[COL['Email check'] - 1] || ''), received = new Date(r[COL['Received'] - 1]);
  let mode = check === 'Waiting' ? 'already' : check === 'By hand' ? 'hand' : 'done';
  if (check === 'Waiting' && bot === 'passed' && String(r[COL['Email'] - 1]).toLowerCase() === email && mailQuota_() >= 3) {
    const sent = r[COL['Confirm sent'] - 1];
    if (!sent || ymd_(new Date(sent)) !== ymd_(new Date())) {
      try { sendConfirm_(props, email, String(r[0]), false); sh.getRange(rowNo, COL['Confirm sent']).setValue(new Date()); mode = 'sent'; } catch (x) { console.error('Confirmation email failed: ' + x); }
    }
  }
  const due = r[COL['Reply due'] - 1] ? new Date(r[COL['Reply due'] - 1]) : new Date(received.getTime() + REVIEW_DAYS * 86400000);
  return { ok: true, duplicate: true, receipt: r[0], packId: String(r[COL['Pack ID'] - 1]).replace(/^'/, ''), received: received.toISOString(), receivedText: when_(received), replyBy: day_(due), confirm: mode, replyDays: REVIEW_DAYS };
}

/* ---------- checks on what arrives ---------- */
/* Cloudflare Turnstile. With no secret key saved, the check is off. If Cloudflare cannot be reached the pack is still taken, and a reviewer confirms the address by hand. */
function botCheck_(props, token) {
  const secret = props.getProperty('TURNSTILE_SECRET');
  if (!secret) return 'off';
  if (!token) return 'not passed';
  try {
    const res = UrlFetchApp.fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'post', payload: { secret: secret, response: String(token).slice(0, 2048) }, muteHttpExceptions: true });
    const j = JSON.parse(res.getContentText());
    return j && j.success === true && SITE_HOSTS.indexOf(String(j.hostname)) >= 0 ? 'passed' : 'not passed';
  } catch (x) { console.error('Bot check could not run: ' + x); return 'not passed'; }
}

function mailQuota_() { try { return MailApp.getRemainingDailyQuota(); } catch (x) { return 0; } }

/* Every file must sit where the desk puts it, be stored uncompressed, be listed in the pack's own manifest, and be an expected kind. */
function checkContents_(bytes, entries, man) {
  const why = 'This pack holds something the desk does not accept';
  if (entries.length > 400) return why + ': too many files. Build the pack again at the Endorsement Desk.';
  const listed = {};
  (Array.isArray(man.files) ? man.files : []).forEach(function (f) { if (f && typeof f.path === 'string') listed[f.path] = Number(f.bytes); });
  const fixed = /^(index\.html|README\.md|manifest\.json|declaration\.json|identity\.json|record\/(progress|labs|reflections|wisdom|workshop|extras)\.json|portfolio\/(portfolio\.json|index\.html)|media\/captions\.json)$/;
  const code = /^record\/code\/[A-Za-z0-9._-]{1,60}(\.py|\/Main\.java)$/, media = /^media\/\d{2,3}-[A-Za-z0-9._-]{1,60}$/;
  const seen = {};
  for (let i = 0; i < entries.length; i++) {
    const f = entries[i];
    if (seen[f.name]) return why + ': two files with the same name. Build the pack again at the Endorsement Desk.';
    seen[f.name] = true;
    if (f.method !== 0 || f.start < 0) return why + ': a compressed or damaged file. Build the pack again at the Endorsement Desk.';
    const isMedia = media.test(f.name);
    if (!fixed.test(f.name) && !code.test(f.name) && !isMedia) return why + ': a file that the desk did not put there. Build the pack again at the Endorsement Desk.';
    if (f.name !== 'manifest.json' && listed[f.name] !== f.size) return why + ': a file that was added or changed after the pack was built. Build the pack again at the Endorsement Desk.';
    if (isMedia && !mediaKind_(bytes, f)) return 'One of your files (' + f.name.replace(/^media\/\d+-/, '').slice(0, 40) + ') is not a photo, a recording or a PDF that the desk can take. Remove it or save it in a common format, build the pack again and resend.';
  }
  return '';
}

/* The first bytes of a file say what it really is, whatever it is called. */
function mediaKind_(bytes, f) {
  if (f.size < 12) return '';
  const b = function (i) { return (bytes[f.start + i] + 256) % 256; };
  const at = function (o, s) { for (let i = 0; i < s.length; i++) { if (b(o + i) !== s.charCodeAt(i)) return false; } return true; };
  if (b(0) === 0x89 && at(1, 'PNG')) return 'image';
  if (b(0) === 0xff && b(1) === 0xd8 && b(2) === 0xff) return 'image';
  if (at(0, 'GIF8') || at(0, 'BM') || (at(0, 'RIFF') && at(8, 'WEBP')) || (at(0, 'II') && b(2) === 42) || (at(0, 'MM') && b(3) === 42)) return 'image';
  if (at(0, '%PDF')) return 'pdf';
  if (at(4, 'ftyp')) return 'media';                                              // mp4, m4a, mov, 3gp, heic, avif
  if (b(0) === 0x1a && b(1) === 0x45 && b(2) === 0xdf && b(3) === 0xa3) return 'media';   // webm, mkv
  if (at(0, 'OggS') || at(0, 'fLaC') || at(0, 'ID3') || at(0, 'MThd') || at(0, '#!AMR') || at(0, 'FLV')) return 'media';
  if (at(0, 'RIFF') && (at(8, 'WAVE') || at(8, 'AVI '))) return 'media';
  if (b(0) === 0xff && (b(1) & 0xe0) === 0xe0) return 'media';                    // mp3 or aac frames
  if (b(0) === 0 && b(1) === 0 && b(2) === 1 && (b(3) === 0xba || b(3) === 0xb3)) return 'media';   // mpeg
  if (b(0) === 0x30 && b(1) === 0x26 && b(2) === 0xb2 && b(3) === 0x75) return 'media';             // wma, wmv
  return '';
}

function budgetAlert_(props, storedMb) {
  const today = ymd_(new Date());
  if (props.getProperty('BUDGET_ALERT') === today) return;
  props.setProperty('BUDGET_ALERT', today);
  try {
    MailApp.sendEmail(Session.getEffectiveUser().getEmail(), '[IBCS] Submissions folder is full: new packs are being turned away',
      'Stored packs add up to about ' + Math.round(storedMb) + ' MB, and the limit in the script (STORAGE_BUDGET_MB) is ' + STORAGE_BUDGET_MB + ' MB.\n\n' +
      'Learners are being asked to try again in a few days. To take packs again, raise STORAGE_BUDGET_MB and deploy a new version, or clear the File cell of rows whose packs you have removed from Drive.');
  } catch (x) { console.error('Budget alert failed: ' + x); }
}

/* ---------- confirming the email address ---------- */
/* Fixed wording. Nothing the sender typed goes into this email, only the receipt number and a link to the site's own confirm page. */
function sendConfirm_(props, email, receipt, reminder) {
  const token = (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, '');
  props.setProperty('CK_' + token, JSON.stringify({ e: email, r: receipt, t: Date.now() }));
  const link = SITE + 'confirm.html#k=' + token;
  MailApp.sendEmail({ to: email, name: 'IBCS Endorsement Desk', replyTo: NOTIFY,
    subject: '[IBCS] ' + (reminder ? 'Reminder: please' : 'Please') + ' confirm your submission ' + receipt,
    body: 'Hello,\n\nAn evidence pack was sent to the ComputingSG Endorsement Desk (computing.sg/ibcs) with this email address. Its receipt number is ' + receipt + '.\n\n' +
      'If you sent it, please confirm here so that a reviewer can start:\n' + link + '\n\n' +
      'If you did not send it, open the same link and choose "This was not me". The pack is then removed and you will not hear about it again.\n\n' +
      'Nothing happens until you choose. A pack that is not confirmed within ' + CONFIRM_EXPIRE_DAYS + ' days is deleted.\n\n' +
      'ComputingSG\n' + NOTIFY });
}

/* Called by the site's confirm page. do=list shows what is waiting for this address; do=yes or do=no settles one receipt. */
function confirm_(q) {
  const props = PropertiesService.getScriptProperties(), sheetId = props.getProperty('SHEET_ID');
  const cache = CacheService.getScriptCache(), hourKey = 'confirm-' + Utilities.formatDate(new Date(), 'UTC', 'yyyyMMddHH');
  const tries = Number(cache.get(hourKey) || 0);
  if (tries >= 600) fail_('This page is very busy right now. Please try again in an hour.');
  cache.put(hourKey, String(tries + 1), 3700);
  const token = String(q.k || '');
  const saved = /^[0-9a-f]{64}$/.test(token) ? props.getProperty('CK_' + token) : null;
  const gone = 'This confirmation link is no longer active. If your pack is still waiting, press Send again at the Endorsement Desk for a fresh email.';
  if (!saved || !sheetId) fail_(gone);
  const who = JSON.parse(saved), action = q.do === 'yes' || q.do === 'no' ? q.do : 'list';
  let done = null, toNotify = null;
  const waiting = [];
  const lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try {
    const sh = SpreadsheetApp.openById(sheetId).getSheetByName('Submissions');
    ensureColumns_(sh);
    const last = sh.getLastRow(), got = last > 1 ? sh.getRange(2, 1, last - 1, HEAD.length).getValues() : [];
    for (let i = 0; i < got.length; i++) {
      const r = got[i];
      if (String(r[COL['Email'] - 1] || '').toLowerCase() !== who.e || String(r[COL['Email check'] - 1]) !== 'Waiting') continue;
      if (action !== 'list' && String(r[0]) === String(q.r)) {
        if (action === 'yes') {
          const now = new Date(), due = new Date(now.getTime() + REVIEW_DAYS * 86400000);
          r[COL['Email check'] - 1] = 'Confirmed ' + when_(now); r[COL['Status'] - 1] = 'New'; r[COL['Reply due'] - 1] = due;
          sh.getRange(i + 2, COL['Email check']).setValue(r[COL['Email check'] - 1]); sh.getRange(i + 2, COL['Status']).setValue('New'); sh.getRange(i + 2, COL['Reply due']).setValue(due);
          done = { receipt: String(r[0]), result: 'confirmed', replyBy: day_(due) };
          toNotify = { receipt: String(r[0]), row: r.slice(), fileUrl: String(r[COL['File'] - 1]), now: new Date(r[COL['Received'] - 1]), due: due };
        } else {
          wipe_(sh, i + 2, r, 'Denied');
          done = { receipt: String(r[0]), result: 'removed' };
        }
        continue;
      }
      waiting.push({ receipt: String(r[0]), receivedText: when_(new Date(r[COL['Received'] - 1])), claims: String(r[COL['Claims'] - 1]).slice(0, 80) });
    }
    SpreadsheetApp.flush();
  } finally { lock.releaseLock(); }
  if (toNotify) { try { notify_(toNotify.receipt, toNotify.row, toNotify.fileUrl, sheetId, toNotify.now, toNotify.due); } catch (x) { console.error('Email failed: ' + x); } }
  if (action !== 'list' && !done) fail_('That pack is not waiting for an answer any more. It may already be confirmed or removed.');
  const at = who.e.indexOf('@');
  return { ok: true, email: who.e.slice(0, 1) + '***' + who.e.slice(at), waiting: waiting, done: done, replyDays: REVIEW_DAYS };
}

/* Remove an unconfirmed pack: the file goes to Drive's trash and the personal details leave the row. */
function wipe_(sh, rowNo, r, label) {
  const m = String(r[COL['File'] - 1] || '').match(/\/d\/([-\w]{20,})/);
  if (m) { try { DriveApp.getFileById(m[1]).setTrashed(true); } catch (x) { console.error('Could not remove file: ' + x); } }
  ['Name', 'Email', 'Age', 'School', 'Learner remarks', 'Witnesses', 'Guardian', 'File', 'Reply due'].forEach(function (h) { sh.getRange(rowNo, COL[h]).setValue(''); });
  sh.getRange(rowNo, COL['Status']).setValue('Withdrawn');
  sh.getRange(rowNo, COL['Email check']).setValue(label);
  sh.getRange(rowNo, COL['Review notes']).setValue(label === 'Denied' ? 'The owner of the email address said this pack was not theirs. File removed.' : 'Not confirmed within ' + CONFIRM_EXPIRE_DAYS + ' days. File removed.');
}

function notify_(receipt, row, fileUrl, sheetId, now, due) {
  const v = function (h) { return String(row[COL[h] - 1]).replace(/^'/, ''); };
  const oneLine = function (s) { return String(s).replace(/[\r\n]+/g, ' ').slice(0, 60); };
  const sheetUrl = 'https://docs.google.com/spreadsheets/d/' + sheetId + '/edit';
  const byHand = v('Email check') === 'By hand';
  const subject = '[IBCS] New submission ' + receipt + ': ' + oneLine(v('Name')) + ' · ' + (v('Claims') || 'no claim') + ' · reply by ' + day_(due);
  const address = byHand ? 'NOT confirmed. Write to the learner and get a reply before you review.' : 'Confirmed by the learner from this address.';
  const lines = [['Receipt', receipt], ['Received', when_(now)], ['Reply due', day_(due)], ['Name', v('Name')], ['Email', v('Email')], ['Email address', address], ['Age', v('Age')], ['School', v('School')],
    ['Claims', v('Claims') + ' (' + v('Path') + ' path)'], ['AI use declared', v('AI use declared')], ['Earlier packs', v('Earlier packs') || 'none'], ['Size', v('Size (MB)') + ' MB'], ['Learner remarks', v('Learner remarks') || 'none']];
  const how = 'How to read it: download the zip, then open it with the reviewer page at ' + REVIEW_PAGE + ' and compare the fingerprint it shows with the SHA-256 column on the dashboard. Do not open the files inside the zip on your computer. No attachment is sent with this email.';
  const plain = 'A new evidence pack has arrived.\n\n' + lines.map(function (l) { return l[0] + ': ' + l[1]; }).join('\n') + '\n\nFile: ' + fileUrl + '\nDashboard: ' + sheetUrl + '\n\n' + how;
  const html = '<p>A new evidence pack has arrived.</p><table cellpadding="4" style="border-collapse:collapse">' + lines.map(function (l) { return '<tr><td style="color:#625e80">' + esc_(l[0]) + '</td><td><b>' + esc_(l[1]) + '</b></td></tr>'; }).join('') +
    '</table><p><a href="' + esc_(fileUrl) + '">Open the pack in Google Drive</a> · <a href="' + esc_(sheetUrl) + '">Open the dashboard</a> · <a href="' + REVIEW_PAGE + '">Open the reviewer page</a></p><p style="color:#625e80">' + esc_(how) + '</p>';
  MailApp.sendEmail({ to: NOTIFY, subject: subject, body: plain, htmlBody: html, name: 'IBCS Endorsement Desk' });
}

/* ---------- once a day ---------- */
function dailyJob() {
  const props = PropertiesService.getScriptProperties(), today = ymd_(new Date());
  if (props.getProperty('DAILY_RUN') === today) return;          // once a day, however it is started
  props.setProperty('DAILY_RUN', today);
  try { tidyUnconfirmed_(props); } catch (x) { console.error('Tidy failed: ' + x); }
  dailyDigest();
}

/* Remind after CONFIRM_REMIND_DAYS, remove after CONFIRM_EXPIRE_DAYS, and forget old confirmation links. */
function tidyUnconfirmed_(props) {
  const sheetId = props.getProperty('SHEET_ID');
  if (!sheetId) return;
  const now = Date.now(), reminded = {};
  const lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try {
    const sh = SpreadsheetApp.openById(sheetId).getSheetByName('Submissions');
    ensureColumns_(sh);
    const last = sh.getLastRow(), got = last > 1 ? sh.getRange(2, 1, last - 1, HEAD.length).getValues() : [];
    for (let i = 0; i < got.length; i++) {
      const r = got[i];
      if (String(r[COL['Email check'] - 1]) !== 'Waiting' || !r[COL['Received'] - 1]) continue;
      const days = (now - new Date(r[COL['Received'] - 1]).getTime()) / 86400000, email = String(r[COL['Email'] - 1]).toLowerCase();
      if (days >= CONFIRM_EXPIRE_DAYS) { wipe_(sh, i + 2, r, 'Expired'); continue; }
      if (days >= CONFIRM_REMIND_DAYS && !r[COL['Reminder sent'] - 1] && !reminded[email] && String(r[COL['Bot check'] - 1]) === 'Passed' && mailQuota_() >= 10) {
        try { sendConfirm_(props, email, String(r[0]), true); sh.getRange(i + 2, COL['Reminder sent']).setValue(new Date()); reminded[email] = true; } catch (x) { console.error('Reminder failed: ' + x); }
      }
    }
    SpreadsheetApp.flush();
  } finally { lock.releaseLock(); }
  const all = props.getProperties();
  Object.keys(all).forEach(function (k) {
    if (k.indexOf('CK_') !== 0) return;
    let t = 0; try { t = JSON.parse(all[k]).t; } catch (x) { t = 0; }
    if (now - t > (CONFIRM_EXPIRE_DAYS + 1) * 86400000) props.deleteProperty(k);
  });
}

/* A short morning note, only when something needs attention. */
function dailyDigest() {
  const sheetId = PropertiesService.getScriptProperties().getProperty('SHEET_ID');
  if (!sheetId) return;
  const sh = SpreadsheetApp.openById(sheetId).getSheetByName('Submissions'), last = sh.getLastRow();
  if (last < 2) return;
  const today = new Date(Utilities.formatDate(new Date(), TZ, "yyyy-MM-dd'T'00:00:00") + '+08:00'), soon = new Date(today.getTime() + 2 * 86400000);
  const late = [], near = [];
  sh.getRange(2, 1, last - 1, COL['Guardian']).getValues().forEach(function (r) {
    if (!r[0] || OPEN_STATUSES.indexOf(r[COL['Status'] - 1]) < 0 || !r[COL['Reply due'] - 1]) return;
    const due = new Date(r[COL['Reply due'] - 1]), line = r[0] + ' · ' + r[COL['Name'] - 1] + ' · ' + r[COL['Status'] - 1] + ' · due ' + day_(due);
    if (due < today) late.push(line); else if (due <= soon) near.push(line);
  });
  if (!late.length && !near.length) return;
  MailApp.sendEmail({ to: NOTIFY, name: 'IBCS Endorsement Desk', subject: '[IBCS] ' + late.length + ' overdue, ' + near.length + ' due soon',
    body: (late.length ? 'Overdue:\n' + late.join('\n') + '\n\n' : '') + (near.length ? 'Due within 2 days:\n' + near.join('\n') + '\n\n' : '') + 'Dashboard: https://docs.google.com/spreadsheets/d/' + sheetId + '/edit' });
}

/* ---------- helpers ---------- */
function when_(d) { return Utilities.formatDate(d, TZ, "EEE d MMM yyyy, h:mm a") + ' (Singapore time)'; }
function day_(d) { return Utilities.formatDate(d, TZ, 'EEE d MMM yyyy'); }
function ymd_(d) { return Utilities.formatDate(d, TZ, 'yyyy-MM-dd'); }
function hex_(bytes) { return bytes.map(function (b) { return ('0' + ((b + 256) % 256).toString(16)).slice(-2); }).join(''); }
function esc_(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
/* Text from a learner goes into a cell as text, never as a formula. */
function text_(s, max) { s = String(s == null ? '' : s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').slice(0, max || 500); return /^[=+\-@\t\r]/.test(s) ? "'" + s : s; }

/* A dashboard made by an earlier version of this script has fewer columns: add the new ones on the right. */
function ensureColumns_(sh) {
  if (sh.getMaxColumns() < HEAD.length) sh.insertColumnsAfter(sh.getMaxColumns(), HEAD.length - sh.getMaxColumns());
  if (String(sh.getRange(1, HEAD.length).getValue()) !== HEAD[HEAD.length - 1]) sh.getRange(1, 1, 1, HEAD.length).setValues([HEAD]);
}

/* Evidence packs are zips with stored (uncompressed) files, so they can be read straight out of the bytes.
   Returns every file as { name, method, size, start } (start is -1 when the file's place cannot be trusted), or null if this is not a zip. */
function listZip_(bytes) {
  const u8 = function (i) { return (bytes[i] + 256) % 256; };
  const u16 = function (i) { return u8(i) | (u8(i + 1) << 8); };
  const u32 = function (i) { return (u8(i) | (u8(i + 1) << 8) | (u8(i + 2) << 16)) + u8(i + 3) * 16777216; };
  let end = -1;
  for (let i = bytes.length - 22; i >= 0 && i > bytes.length - 70000; i--) { if (u32(i) === 0x06054b50) { end = i; break; } }
  if (end < 0) return null;
  const count = u16(end + 10), out = [];
  let p = u32(end + 16);
  for (let k = 0; k < count; k++) {
    if (p + 46 > bytes.length || u32(p) !== 0x02014b50) return null;
    const method = u16(p + 10), packed = u32(p + 20), size = u32(p + 24), n = u16(p + 28), x = u16(p + 30), c = u16(p + 32), local = u32(p + 42);
    if (p + 46 + n > bytes.length || n > 300) return null;
    let nm = '';
    for (let j = 0; j < n; j++) nm += String.fromCharCode(u8(p + 46 + j));
    let start = -1;
    if (packed === size && local + 30 <= bytes.length && u32(local) === 0x04034b50) { start = local + 30 + u16(local + 26) + u16(local + 28); if (start + size > bytes.length) start = -1; }
    out.push({ name: nm, method: method, size: size, start: start });
    p += 46 + n + x + c;
  }
  return out;
}

function readJson_(bytes, entries, name) {
  for (let i = 0; i < entries.length; i++) {
    const f = entries[i];
    if (f.name !== name) continue;
    if (f.method !== 0 || f.start < 0 || f.size > 2000000) return null;
    try { return JSON.parse(Utilities.newBlob(bytes.slice(f.start, f.start + f.size)).getDataAsString('UTF-8')); } catch (e) { return null; }
  }
  return null;
}
