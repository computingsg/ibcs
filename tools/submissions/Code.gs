/**
 * Evidence-pack receiver for ComputingSG (Mira's Code Quest, computing.sg/ibcs).
 *
 * This is a Google Apps Script web app. It runs under the owner's Google account and does four things
 * each time a learner presses "Send to ComputingSG" at the Endorsement Desk:
 *   1. checks that the upload really is a signed evidence pack,
 *   2. saves the zip in a private Google Drive folder,
 *   3. adds one row to the dashboard spreadsheet, with a receipt number and a reply-by date,
 *   4. emails the reviewers a link to the file (never the file itself).
 *
 * The Drive folder is known only to this script. It is never sent to the learner's browser.
 *
 * One-time setup by the owner: paste the folder link into FOLDER_URL, run setup(), then
 * Deploy > New deployment > Web app (Execute as: Me, Who has access: Anyone).
 */

const FOLDER_URL = '';                       // the private Drive folder link; used once by setup()
const NOTIFY = 'huatbigbig@computing.sg';    // who is told about each new submission
const REVIEW_DAYS = 8;                       // promised reply time
const TZ = 'Asia/Singapore';
const MAX_BYTES = 24 * 1024 * 1024;          // largest pack accepted
const MAX_PER_HOUR = 40;                     // simple flood guard
const STATUSES = ['New', 'In review', 'Question sent', 'Endorsed', 'Next steps sent', 'Withdrawn'];
const OPEN_STATUSES = ['New', 'In review', 'Question sent'];
const CLAIMS = ['A1', 'A2', 'A3', 'A4', 'B1', 'B2', 'B3', 'B4', 'X1', 'impact'];
const HEAD = ['Receipt', 'Received', 'Reply due', 'Status', 'Reviewer', 'Name', 'Email', 'Age', 'School', 'Claims', 'Path',
  'AI use declared', 'Name may be public', 'Work may be showcased', 'Pack ID', 'Earlier packs', 'Size (MB)', 'File',
  'Learner remarks', 'Review notes', 'Certificate no.', 'SHA-256', 'Witnesses', 'Guardian'];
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
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'dailyDigest') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('dailyDigest').timeBased().everyDays(1).atHour(8).inTimezone(TZ).create();
  const me = Session.getEffectiveUser().getEmail();
  MailApp.sendEmail(me, '[IBCS] Submissions receiver is set up',
    'The dashboard is ready:\n' + ss.getUrl() + '\n\nPacks will be saved in:\n' + folder.getUrl() +
    '\n\nLast step: in the script editor choose Deploy > New deployment > Web app, with "Execute as: Me" and "Who has access: Anyone". Copy the web app URL that ends in /exec.');
  Logger.log('Dashboard: ' + ss.getUrl());
}

function buildSheets_(ss) {
  let sh = ss.getSheetByName('Submissions');
  if (!sh) { sh = ss.getSheets()[0]; sh.setName('Submissions'); }
  sh.getRange(1, 1, 1, HEAD.length).setValues([HEAD]).setFontWeight('bold').setBackground('#24213a').setFontColor('#ffffff');
  sh.setFrozenRows(1); sh.setFrozenColumns(1);
  const rows = Math.max(sh.getMaxRows() - 1, 1);
  sh.getRange(2, COL['Status'], rows, 1).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(STATUSES, true).setAllowInvalid(false).build());
  sh.getRange(2, COL['Received'], rows, 1).setNumberFormat('d mmm yyyy, h:mm am/pm');
  sh.getRange(2, COL['Reply due'], rows, 1).setNumberFormat('ddd d mmm yyyy');
  sh.getRange(2, COL['Size (MB)'], rows, 1).setNumberFormat('0.0');
  const all = sh.getRange(2, 1, rows, HEAD.length);
  const dueCol = colLetter_(COL['Reply due']), stCol = colLetter_(COL['Status']);
  const open = 'OR($' + stCol + '2="New",$' + stCol + '2="In review",$' + stCol + '2="Question sent")';
  sh.setConditionalFormatRules([
    SpreadsheetApp.newConditionalFormatRule().whenFormulaSatisfied('=AND($A2<>"",' + open + ',$' + dueCol + '2<TODAY())').setBackground('#fde2e2').setRanges([all]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenFormulaSatisfied('=AND($A2<>"",' + open + ',$' + dueCol + '2<=TODAY()+2)').setBackground('#fff4cc').setRanges([all]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenFormulaSatisfied('=$' + stCol + '2="Endorsed"').setBackground('#e6f6ea').setRanges([all]).build()
  ]);
  [[COL['Receipt'], 120], [COL['Received'], 160], [COL['Reply due'], 130], [COL['Name'], 160], [COL['Email'], 200], [COL['School'], 170], [COL['File'], 220], [COL['Learner remarks'], 260], [COL['Review notes'], 260]]
    .forEach(function (w) { sh.setColumnWidth(w[0], w[1]); });

  let d = ss.getSheetByName('Dashboard');
  if (!d) d = ss.insertSheet('Dashboard', 0);
  d.clear(); d.getCharts().forEach(function (c) { d.removeChart(c); });
  const S = function (h) { return "Submissions!" + colLetter_(COL[h]) + '2:' + colLetter_(COL[h]); };
  const openCount = OPEN_STATUSES.map(function (s) { return 'COUNTIF(' + S('Status') + ',"' + s + '")'; }).join('+');
  const openDue = function (cmp) { return OPEN_STATUSES.map(function (s) { return 'COUNTIFS(' + S('Status') + ',"' + s + '",' + S('Reply due') + ',' + cmp + ')'; }).join('+'); };
  d.getRange('A1').setValue('IBCS submissions dashboard').setFontSize(18).setFontWeight('bold');
  d.getRange('A2').setValue('Reviewed by humans at ComputingSG. Reply promised within ' + REVIEW_DAYS + ' days. Change a row\'s Status on the Submissions tab and this page updates.').setFontColor('#625e80');
  const kpi = [['All submissions', '=COUNTA(' + S('Receipt') + ')'], ['Waiting for a reply', '=' + openCount],
    ['Overdue', '=' + openDue('"<"&TODAY()')], ['Due within 2 days', '=' + openDue('"<="&TODAY()+2') + '-(' + openDue('"<"&TODAY()') + ')'],
    ['Received in the last 7 days', '=COUNTIF(' + S('Received') + ',">="&TODAY()-7)'], ['Learners (different emails)', '=IFERROR(COUNTUNIQUE(FILTER(' + S('Email') + ',' + S('Email') + '<>"")),0)']];
  d.getRange(4, 1, kpi.length, 2).setValues(kpi);
  d.getRange(4, 1, kpi.length, 1).setFontWeight('bold');
  d.getRange(4, 2, kpi.length, 1).setFontSize(14).setFontWeight('bold').setHorizontalAlignment('left');
  d.getRange('A12:B12').setValues([['Status', 'Submissions']]).setFontWeight('bold').setBackground('#f6f1e4');
  d.getRange(13, 1, STATUSES.length, 2).setValues(STATUSES.map(function (s) { return [s, '=COUNTIF(' + S('Status') + ',"' + s + '")']; }));
  d.getRange('D12:E12').setValues([['Claim', 'Submissions']]).setFontWeight('bold').setBackground('#f6f1e4');
  d.getRange(13, 4, CLAIMS.length, 2).setValues(CLAIMS.map(function (c) { return [c, '=COUNTIF(' + S('Claims') + ',"*' + c + '*")']; }));
  d.setColumnWidth(1, 230); d.setColumnWidth(2, 120); d.setColumnWidth(4, 120); d.setColumnWidth(5, 120);
  d.insertChart(d.newChart().setChartType(Charts.ChartType.COLUMN).addRange(d.getRange(12, 1, STATUSES.length + 1, 2)).setNumHeaders(1)
    .setOption('title', 'Submissions by status').setOption('legend', { position: 'none' }).setPosition(4, 7, 0, 0).build());
  d.insertChart(d.newChart().setChartType(Charts.ChartType.BAR).addRange(d.getRange(12, 4, CLAIMS.length + 1, 2)).setNumHeaders(1)
    .setOption('title', 'Submissions by claim').setOption('legend', { position: 'none' }).setPosition(23, 7, 0, 0).build());
  d.setFrozenRows(2);
}

function colLetter_(n) { let s = ''; while (n > 0) { const r = (n - 1) % 26; s = String.fromCharCode(65 + r) + s; n = Math.floor((n - 1) / 26); } return s; }

/* ---------- the web app ---------- */
function doGet() {
  const open = !!PropertiesService.getScriptProperties().getProperty('FOLDER_ID');
  return json_({ ok: true, service: 'ibcs-submissions', open: open });
}

function doPost(e) {
  try { return json_(receive_(e)); }
  catch (err) {
    console.error(err && err.stack ? err.stack : err);
    return json_({ ok: false, error: err && err.userMessage ? err.userMessage : 'The pack could not be saved just now. Please try again in a few minutes.' });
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
  if (body.length > MAX_BYTES * 1.37 + 1024) fail_('This pack is too large to send. Remove a recording or a large photo, build it again and resend.');

  const cache = CacheService.getScriptCache(), hourKey = 'hour-' + Utilities.formatDate(new Date(), 'UTC', 'yyyyMMddHH');
  const seen = Number(cache.get(hourKey) || 0);
  if (seen >= MAX_PER_HOUR) fail_('The desk is very busy right now. Please send your pack again in an hour.');
  cache.put(hourKey, String(seen + 1), 3700);

  let bytes;
  try { bytes = Utilities.base64Decode(body); } catch (x) { fail_('The pack was damaged on the way. Please send it again.'); }
  if (bytes.length > MAX_BYTES) fail_('This pack is too large to send. Remove a recording or a large photo, build it again and resend.');
  if (bytes.length < 200 || bytes[0] !== 0x50 || bytes[1] !== 0x4b) fail_('That file is not an evidence pack.');
  const sha = hex_(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, bytes));
  if (q.sha256 && String(q.sha256).toLowerCase() !== sha) fail_('The pack changed on the way. Please send it again.');

  const man = readJson_(bytes, 'manifest.json'), idn = readJson_(bytes, 'identity.json'), dec = readJson_(bytes, 'declaration.json');
  if (!man || man.format !== 'ibcs-evidence-pack' || !man.packId) fail_('That file is not an evidence pack.');
  if (!man.signed || !idn || !dec || !dec.signed) fail_('Only signed packs can be submitted. Finish the About you and Integrity steps, then build a signed pack.');
  if (!idn.name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(idn.email || ''))) fail_('The pack is missing your name or email. Check the About you step, then build a signed pack again.');

  const now = new Date(), due = new Date(now.getTime() + REVIEW_DAYS * 86400000);
  let receipt, fileUrl, row;
  const lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try {
    const ss = SpreadsheetApp.openById(sheetId), sh = ss.getSheetByName('Submissions');
    const last = sh.getLastRow();
    if (last > 1) {
      const got = sh.getRange(2, 1, last - 1, HEAD.length).getValues();
      for (let i = 0; i < got.length; i++) {
        if (got[i][COL['SHA-256'] - 1] === sha) {
          return { ok: true, duplicate: true, receipt: got[i][0], packId: String(got[i][COL['Pack ID'] - 1]).replace(/^'/, ''), received: new Date(got[i][COL['Received'] - 1]).toISOString(),
            receivedText: when_(new Date(got[i][COL['Received'] - 1])), replyBy: day_(new Date(got[i][COL['Reply due'] - 1])) };
        }
      }
    }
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
    values['Receipt'] = receipt; values['Received'] = now; values['Reply due'] = due; values['Status'] = 'New'; values['Reviewer'] = '';
    values['Name'] = text_(idn.name, 80); values['Email'] = text_(idn.email, 120); values['Age'] = Number(idn.age) || ''; values['School'] = text_(idn.school, 120);
    values['Claims'] = text_((man.claims || []).join(', '), 80); values['Path'] = text_(man.path, 4);
    values['AI use declared'] = ai.used === 'yes' ? 'Yes: ' + uses.length + ' use' + (uses.length === 1 ? '' : 's') + (most >= 0 ? ', up to "' + ['none of it', 'ideas only', 'some parts', 'most of it'][most] + '"' : '') : ai.used === 'no' ? 'No AI used' : 'Not stated';
    values['Name may be public'] = pub.nameOnCertificatePage ? 'Yes' : 'No'; values['Work may be showcased'] = pub.showcaseWork ? 'Yes' : 'No';
    values['Pack ID'] = text_(man.packId, 40); values['Earlier packs'] = text_((man.previousPacks || []).join(', '), 400);
    values['Size (MB)'] = Math.round(bytes.length / 104857.6) / 10; values['File'] = fileUrl;
    values['Learner remarks'] = text_(idn.remarks, 600); values['Review notes'] = ''; values['Certificate no.'] = ''; values['SHA-256'] = sha;
    values['Witnesses'] = text_(wit.map(function (w) { return w.name + (w.role ? ' (' + w.role + ')' : '') + (w.contact ? ' ' + w.contact : ''); }).join('; '), 400);
    values['Guardian'] = idn.guardian && idn.guardian.name ? text_(idn.guardian.name, 80) + (idn.guardian.consent ? ' (consented)' : '') : '';
    row = HEAD.map(function (h) { return values[h]; });
    sh.appendRow(row);
    SpreadsheetApp.flush();
  } finally { lock.releaseLock(); }

  try { notify_(receipt, row, fileUrl, sheetId, now, due); } catch (x) { console.error('Email failed: ' + x); }
  return { ok: true, receipt: receipt, packId: String(man.packId).slice(0, 40), received: now.toISOString(), receivedText: when_(now), replyBy: day_(due) };
}

function notify_(receipt, row, fileUrl, sheetId, now, due) {
  const v = function (h) { return String(row[COL[h] - 1]).replace(/^'/, ''); };
  const oneLine = function (s) { return String(s).replace(/[\r\n]+/g, ' ').slice(0, 60); };
  const sheetUrl = 'https://docs.google.com/spreadsheets/d/' + sheetId + '/edit';
  const subject = '[IBCS] New submission ' + receipt + ': ' + oneLine(v('Name')) + ' · ' + (v('Claims') || 'no claim') + ' · reply by ' + day_(due);
  const lines = [['Receipt', receipt], ['Received', when_(now)], ['Reply due', day_(due)], ['Name', v('Name')], ['Email', v('Email')], ['Age', v('Age')], ['School', v('School')],
    ['Claims', v('Claims') + ' (' + v('Path') + ' path)'], ['AI use declared', v('AI use declared')], ['Earlier packs', v('Earlier packs') || 'none'], ['Size', v('Size (MB)') + ' MB'], ['Learner remarks', v('Learner remarks') || 'none']];
  const plain = 'A new evidence pack has arrived.\n\n' + lines.map(function (l) { return l[0] + ': ' + l[1]; }).join('\n') + '\n\nFile: ' + fileUrl + '\nDashboard: ' + sheetUrl +
    '\n\nThe pack is a zip. Open index.html inside it to read the report. No attachment is sent with this email.';
  const html = '<p>A new evidence pack has arrived.</p><table cellpadding="4" style="border-collapse:collapse">' + lines.map(function (l) { return '<tr><td style="color:#625e80">' + esc_(l[0]) + '</td><td><b>' + esc_(l[1]) + '</b></td></tr>'; }).join('') +
    '</table><p><a href="' + esc_(fileUrl) + '">Open the pack in Google Drive</a> · <a href="' + esc_(sheetUrl) + '">Open the dashboard</a></p><p style="color:#625e80">The pack is a zip. Open index.html inside it to read the report. No attachment is sent with this email.</p>';
  MailApp.sendEmail({ to: NOTIFY, subject: subject, body: plain, htmlBody: html, name: 'IBCS Endorsement Desk' });
}

/* A short morning note, only when something needs attention. */
function dailyDigest() {
  const sheetId = PropertiesService.getScriptProperties().getProperty('SHEET_ID');
  if (!sheetId) return;
  const sh = SpreadsheetApp.openById(sheetId).getSheetByName('Submissions'), last = sh.getLastRow();
  if (last < 2) return;
  const today = new Date(Utilities.formatDate(new Date(), TZ, "yyyy-MM-dd'T'00:00:00") + '+08:00'), soon = new Date(today.getTime() + 2 * 86400000);
  const late = [], near = [];
  sh.getRange(2, 1, last - 1, HEAD.length).getValues().forEach(function (r) {
    if (!r[0] || OPEN_STATUSES.indexOf(r[COL['Status'] - 1]) < 0) return;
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
function hex_(bytes) { return bytes.map(function (b) { return ('0' + ((b + 256) % 256).toString(16)).slice(-2); }).join(''); }
function esc_(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
/* Text from a learner goes into a cell as text, never as a formula. */
function text_(s, max) { s = String(s == null ? '' : s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').slice(0, max || 500); return /^[=+\-@\t\r]/.test(s) ? "'" + s : s; }

/* Evidence packs are zips with stored (uncompressed) files, so a file can be read straight out of the bytes. */
function readJson_(bytes, name) {
  const u8 = function (i) { return (bytes[i] + 256) % 256; };
  const u16 = function (i) { return u8(i) | (u8(i + 1) << 8); };
  const u32 = function (i) { return (u8(i) | (u8(i + 1) << 8) | (u8(i + 2) << 16)) + u8(i + 3) * 16777216; };
  let end = -1;
  for (let i = bytes.length - 22; i >= 0 && i > bytes.length - 70000; i--) { if (u32(i) === 0x06054b50) { end = i; break; } }
  if (end < 0) return null;
  const count = u16(end + 10);
  let p = u32(end + 16);
  for (let k = 0; k < count && p + 46 <= bytes.length; k++) {
    if (u32(p) !== 0x02014b50) return null;
    const method = u16(p + 10), size = u32(p + 20), n = u16(p + 28), x = u16(p + 30), c = u16(p + 32), local = u32(p + 42);
    let nm = '';
    for (let j = 0; j < n; j++) nm += String.fromCharCode(u8(p + 46 + j));
    if (nm === name) {
      if (method !== 0 || size > 2000000 || local + 30 > bytes.length) return null;
      const start = local + 30 + u16(local + 26) + u16(local + 28);
      if (start + size > bytes.length) return null;
      try { return JSON.parse(Utilities.newBlob(bytes.slice(start, start + size)).getDataAsString('UTF-8')); } catch (e) { return null; }
    }
    p += 46 + n + x + c;
  }
  return null;
}
