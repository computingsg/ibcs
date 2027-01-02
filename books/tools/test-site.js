#!/usr/bin/env node
// Browser test of the workbook's pages on the site. It needs Playwright (https://playwright.dev) with Chromium.
//
//   node tools/test-site.js               every open unit, every open problem set and the landing page
//   node tools/test-site.js B2.4.3 B2.4   only these: a unit and a problem set (add "home" for the landing page)
//   SSBD_LIVE=https://computing.sg/ibcs/books/ node tools/test-site.js fresh B2.2.2   the same tests on the live pages
//
// It serves the repository from a port of its own and types into the real pages. With SSBD_LIVE it opens the
// address given there, and passes over console messages about the visit counters, which a test machine may not reach.
// In the data a unit is called a flat and a problem set is called a party. Where each one stands, and what the pages must
// call it (Blk 1 #03-04, Playground 2), is read here from blueprint/places.json.
// For each unit and each problem set it checks that
//   0. the page says where it stands: the plate, the line over the title, the way back to its block, the colour of the
//      block, the stamp with the code, the booklet to print and the way on
//   1. the answers in the data file, typed in, earn full marks, light the window and are still there after a reload.
//      Marked like that, with every table and model showing, the page fits a phone: nothing is wider than the
//      screen at 320 and 390 px, and no code in a table is cut inside a word
//   2. every trap (a wrong answer that the data file expects) brings up its own hint
//   3. a row that the learner makes up is run by the page with the printed code
//   4. wrong answers earn nothing, and no answer shows before the learner asks for it
// The window of a unit lights when its stairs are marked, whatever the marks: the book says "mark your work, then colour
// your window". In a problem set a window lights only when the marks from that unit are won. A problem set that mixes a
// whole block has a window for each level in place of one for each unit. In the playground the windows are lamps.
// For a problem set it also checks that
//   5. a mark lost in one unit's part leaves that unit's window dark and the other windows lit
//   6. a mark won on a second look lights the window but is not counted in the marks
//   7. an SL learner, who leaves the HL question, can light the window of every unit that the SL questions draw on
// For the landing page it checks the box for a code or an address, the picture of the estate (every unit of the course, a
// link where it is open, lit where it is marked, and a way past it for the keyboard), the lists of units with their
// booklets, that marks kept by the first booklets' pages are still there, and that marks can be saved to a file, cleared
// and loaded again. tools/check-site.js tries the box with every address of the estate.
// A row may be typed as a program shows a list: with brackets round it and quotes round each word.
// With "keys" it marks one question with the keyboard alone: Tab to each blank, type or choose, Enter to check,
// Space to tick each point, with a focus ring that can be seen at every step.
// With "fresh" it tries the fresh questions of every unit (or "fresh B2.4.2" for one unit). For each kind:
//   8. question No. 1, answered from site/fresh/, earns every mark; No. 2 shows each trap's hint and gives
//      nothing for wrong answers; three right in a row are counted; the place is kept over a reload; the numbers
//      go round; a listing opens and changes between Python and Java on the whole page
//   9. a marked question of the stairs links to the fresh questions of its kind
// With "cases" it types what tools/cases.json holds for questions whose marking was mended: right answers in more
// than one form, a common slip and an edge. The page must turn down the blanks that the file names, and no other.
// With "labs" it walks every lab, or those of the units named (tools/test-labs.js), and the two of Blk 5 to the end, with wrong taps on the way, and compares what the page says with
// what the searches and sorts do.
// With "uml" it draws every class box that the pages of Blk 6 print, and objects, names with arrows and single
// lines, through site/uml.js on a page of the site, in light and in dark, at 900, 390, 360 and 320 px. Each picture
// must show what its data says: every line, sign, underline, blank, letter and arrow. Its words are 12 px or more,
// and a picture that is wider than its place slides in its frame, which the keyboard can then reach.
// A marked unit or problem set that shows class diagrams in its model answers gets the same look at each of them.
// With "gates" it draws circuits, gates, truth tables, Karnaugh maps and human gates through site/gates.js in the same
// way, and compares each picture with its data. Then it puts a question with such pictures and a typed expression on
// the page of a unit: right answers in words and in signs, a slip, a missing gate, too many gates and a trap.
// With "network" it draws the maps, ladders of messages, labels, bits and letterboxes of tools/network-samples.json, and
// those that the pages print, through site/network.js in the same way: each against its data, no word on another word or
// past the edge. Then it puts such a picture into the model answer of a question, and into another question blanks for an
// address: of version 6 in every right form, the shortest and the full one, and of version 4 inside a network.
// With "adt" it draws the lists, arrays, trees, hash tables and circles of tools/adt-samples.json, and those that the pages
// print, through site/adt.js in the same way, and puts one of each kind into the model answer of a question.
// With "nn" it draws the neurons, networks, sheets with a window and trays of tools/neurons-samples.json, and those that the
// pages print, through site/neurons.js in the same way: every number, dot, line, frame, arrow and place to fill in against the
// data, and the numbers of a map worked out here once more. One of each kind goes into the model answer of a question.
// With "db" it draws the tables, schemas, joins and diagrams of entities of tools/db-samples.json, and those that the pages
// print, through site/tables.js in the same way: every cell, key, blank, ring and sign against the data, as it is seen and as a
// screen reader hears it, and every line of a join at the middle of its two rows. One of each kind goes into a model answer.
// With "ml" it draws the fields of dots, trees of questions, matrices, curves and cuts of tools/learning-samples.json, and those
// that the pages print, through site/learning.js in the same way: every dot, ring, line and box at the place that the data give it,
// worked out here once more, and every cell of a matrix as it is seen and heard. One of each kind goes into a model answer.
// With "phone" it opens every page, every set of fresh questions and every lab at the width of a small phone
// (320 px) and of a common one (390 px), and checks that nothing makes the page wider than the screen. A row or
// a table that is too wide must scroll inside its own box.
'use strict';
const http = require('http');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..', '..');           // the site's root: the workbook is served at /books/
const DATA = path.join(ROOT, 'books', 'site', 'data');
const SIMS = require(path.join(ROOT, 'books', 'site', 'sims.js'));
const FRESH = require(path.join(__dirname, 'fresh-all.js')), USES = require(path.join(__dirname, 'uses.js'));
const CHART = require(path.join(ROOT, 'books', 'site', 'chart.js'));
const UML = require(path.join(ROOT, 'books', 'site', 'uml.js'));
const LONG_CAP = /[.:,?]|(\S+ ){5}/;   // a picture with such a caption has its words under "The diagram in words" or "The chart in words", as in site/book.js and site/uml.js
const GATES = require(path.join(ROOT, 'books', 'site', 'gates.js'));
const NETWORK = require(path.join(ROOT, 'books', 'site', 'network.js'));
const ADT = require(path.join(ROOT, 'books', 'site', 'adt.js'));
const NEURONS = require(path.join(ROOT, 'books', 'site', 'neurons.js'));
const TABLES = require(path.join(ROOT, 'books', 'site', 'tables.js'));
const LEARNING = require(path.join(ROOT, 'books', 'site', 'learning.js'));
const INDEX = JSON.parse(fs.readFileSync(path.join(DATA, 'index.json'), 'utf8'));
const PLACES = JSON.parse(fs.readFileSync(path.join(ROOT, 'books', 'blueprint', 'places.json'), 'utf8'));

// ---------- where everything stands: worked out here from blueprint/places.json, and not by the site's own script ----------
const two = n => String(n).padStart(2, '0');
const isSet = code => !!PLACES.problems[code];
const spotOf = code => PLACES.units[code] || PLACES.problems[code];
const sectionOf = code => code.split('.').slice(0, 2).join('.');                                    // B2.4 for B2.4.2 and for the problem set B2.4
const blockOf = code => PLACES.blocks.find(b => b.levels.includes(sectionOf(code))) || null;        // null in the playground
const colourOf = code => blockOf(code) ? 'blk-' + blockOf(code).no : 'playground';
const levelOf = code => blockOf(code) ? blockOf(code).levels.indexOf(sectionOf(code)) + 1 : 0;      // the level of a section, also for its problem set
const plateOf = code => spotOf(code).playground ? 'Playground' + (isSet(code) ? '' : ' ' + spotOf(code).playground) : '#' + two(spotOf(code).level) + '-' + two(spotOf(code).flat);
const addressOf = code => (blockOf(code) ? 'Blk ' + blockOf(code).no + ' ' : '') + plateOf(code);
const setNameOf = (code, whole) => !blockOf(code) ? 'Problems of the playground' : whole ? 'Problems for Levels 1 to ' + blockOf(code).levels.length : 'Problems for Level ' + levelOf(code);
const isOpen = code => INDEX.open.some(o => o.code === code) || INDEX.parties.some(p => p.code === code);
const titleOf = code => isSet(code) ? setNameOf(code, INDEX.parties.some(p => p.code === code && p.whole)) : INDEX.flats.find(f => f[0] === code)[2];
const bookletOf = code => Object.values(INDEX.booklets).find(b => isSet(code) ? b.problems.includes(code) : b.units.includes(sectionOf(code)));
const dateOf = b => { const [y, m, d] = b.date.split('-').map(Number); return d + ' ' + ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][m - 1] + ' ' + y; };
const tidy = s => String(s).replace(/\s+/g, ' ').trim();
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.pdf': 'application/pdf', '.txt': 'text/plain; charset=utf-8', '.wasm': 'application/wasm' };

function serve() {
  return new Promise(resolve => {
    const server = http.createServer((req, res) => {
      let p = decodeURIComponent(req.url.split('?')[0]);
      if (p.endsWith('/')) p += 'index.html';
      const file = path.join(ROOT, p);
      if (!file.startsWith(ROOT + path.sep)) { res.writeHead(403); res.end(); return; }
      fs.readFile(file, (err, buf) => {
        if (err) { res.writeHead(404); res.end('not found'); return; }
        res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
        res.end(buf);
      });
    });
    server.listen(0, '127.0.0.1', () => resolve(server));
  });
}

// ---------- what to type ----------
const commas = n => { const s = String(n).split('.'); s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, ','); return s.join('.'); };
const right = f => f.k === 'sql' ? f.lines.join('\n') : f.k === 'num' ? commas(f.a) : f.k === 'pick' ? String(f.a[0]) : f.k === 'text' ? f.a[0] : f.a.join(', ');
const wrong = f => f.k === 'sql' ? ((f.bad || []).find(b => b[1] !== 'error') || [f.kind === 'query' ? 'SELECT 1, 2, 3, 4, 5, 6, 7' : 'SELECT 1'])[0] : f.k === 'pick' ? String(f.o.findIndex((o, i) => !f.a.includes(i))) : f.k === 'num' ? '987654321' : 'zzz';
const trapText = (f, t) => Array.isArray(t.v) ? t.v.join(' ') : f.v4 ? NETWORK.caught(f, t) : String(t.v);   // a trap of an address may be a whole network: one address of it
// the words that the page shows for a text of the data: as rich() in site/book.js reads it, code first and then bold
const plain = s => String(s).split(/(`[^`]+`|\*\*[^*]+\*\*)/).map(bit => /^`[^`]+`$/.test(bit) ? bit.slice(1, -1) : /^\*\*[^*]+\*\*$/.test(bit) ? bit.slice(2, -2).replace(/`/g, '') : bit).join('');
const exactSays = c => (c.others ? ' · ' + c.others + ' other right ' + (c.others === 1 ? 'row' : 'rows') : '') + (c.commas ? ' · ' + c.commas + ' numbers with a comma in the wrong place, or with spaces for commas' : '') +
  (c.steps ? ' · ' + c.steps + ' numbers at, between and outside the steps of a range' : '') + (c.mixed ? ' · ' + c.mixed + ' programs in two languages: the gap that changes the language is turned down' : '') + (c.lists ? ' · ' + c.lists + (c.lists === 1 ? ' row' : ' rows') + ' typed as a list, with brackets and quotes: right' : '') + (c.nearly ? ' · ' + c.nearly + (c.nearly === 1 ? ' answer' : ' answers') + ' without capitals and spaces: nearly' : '') + (c.curly ? ' · ' + c.curly + (c.curly === 1 ? ' answer' : ' answers') + ' in curly quotes: right' : '') +
  (c.codes ? ' · ' + c.codes + (c.codes === 1 ? ' line' : ' lines') + ' of code in small letters: nearly' : '') + (c.lows ? ' · ' + c.lows + (c.lows === 1 ? ' trap' : ' traps') + ' of a line of code in small letters: its hint' : '') + (c.spaced ? ' · ' + c.spaced + (c.spaced === 1 ? ' line' : ' lines') + ' of code with other spaces: right' : '') +
  (c.joined ? ' · ' + c.joined + ' with two words run together: wrong' : '') + (c.split ? ' · ' + c.split + ' with a space inside a sign: wrong' : '') + (c.quoted ? ' · ' + c.quoted + ' with a space put inside quotes: wrong' : '') +
  (c.logic ? ' · ' + c.logic + ' expressions in small letters, in signs and with a gate left out, and columns of truth tables typed in one go, with a wrong digit and with one too few' : '') + (c.addresses ? ' · ' + c.addresses + ' addresses of a network in other forms, at the ends of what is right and beyond' : '') +
  (c.sql ? ' · ' + c.sql + ' answers in SQL: every wrong one that is listed gets its sentence, and the model in small letters is right' : '') +
  (c.umlSpaced ? ' · ' + c.umlSpaced + ' lines of a class box with other spaces round colons, or with none: right' : '') + (c.umlWrong ? ' · ' + c.umlWrong + ' with a space inside a name, as words that are no line, or as a trap with a real minus sign or a dash for its minus: wrong, each with its hint' : '');
const NEARLY = 'Nearly. Here the capital letters and the spaces count. Check each one.';   // as in site/book.js
const NEARLY_CODE = 'Nearly. In code the capital letters count. Check each one.';              // as in site/book.js
const NEARLY_SPACE = 'Nearly. Check the spaces. They count between two words, inside quotes, and inside a sign such as !=.';   // as in site/book.js
const NEARLY_UML = 'Nearly. In a class box the capital letters count. Check each one.';   // as in site/book.js, for a typed line of a class box
const NEARLY_UML_SPACE = 'Nearly. Check the spaces: a space inside a name or a type cuts it in two.';   // as in site/book.js
const WHOLE = 'The answer here is a whole number.';   // as in site/book.js
const COMMAS = 'Check the commas. One stands before each group of three digits, as in 1,250. You may leave them out.';   // as in site/book.js
const MIXED = {   // as in site/book.js
  p: 'That is Java, and the rest of your program is in Python. One program is written in one language.',
  j: 'That is Python, and the rest of your program is in Java. One program is written in one language.'
};
// a right form of a gap in one language: p (Python), j (Java) or b (right in both)
const formIn = (f, letter) => f.k === 'num' ? Object.keys(f.in).find(v => f.in[v] === letter) : f.a[f.in.indexOf(letter)];
const QUOTED = /("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')/;   // text in quotes, for split()
const fieldsOf = item => { const out = []; item.parts.forEach((p, pi) => p.mk.forEach((mk, mi) => (mk.f || []).forEach((f, fi) => out.push({ fk: pi + '.' + mi + '.' + fi, key: pi + '.' + mi, f, mk })))); return out; };
const sel = id => '[id="' + id + '"]';
// press Check. SQL is run by a database in a worker, so its marks come a moment later: the question is busy until then
const press = async (page, id) => { await page.locator(sel(id) + ' .btn.check').click(); const busy = page.locator(sel(id) + '[aria-busy]'); if (await busy.count()) await busy.waitFor({ state: 'detached', timeout: 20000 }); };
const isSql = x => x.f.k === 'sql';
// an expression in the signs of algebra, as a learner may type it: A AND NOT B is A \u00b7 \u00acB
const inSigns = a => a.replace(/\bNOT /g, '\u00ac').replace(/\bXOR\b/g, '\u2295').replace(/ AND /g, ' \u00b7 ').replace(/ OR /g, ' + ');

// other ways to type an address of a network, each with a part of its hint, or '' where it is right, or true where it only has to be turned down
function addressForms(f) {
  const a = f.a[0], alone = [a + '/24', 'without the /'];
  if (f.v6) {
    const g = NETWORK.read6(a), full = NETWORK.full6(g), short = NETWORK.short6(g);
    return [[a.toUpperCase(), ''], alone].concat(full === short ? [] : f.v6 === 'full' ? [[short, 'eight groups of four digits']] : [[full.toUpperCase(), f.v6 === 'short' ? 'a shorter way to write it' : '']]);
  }
  if (f.v4 === true) return [[a.replace('.', ' . '), ''], alone];
  const ends = NETWORK.runs4(f), next = (v, by) => { const p = v.split('.'); p[3] = +p[3] + by; return p.join('.'); };
  return [alone].concat(...ends.map(([from, to]) => [from, to].map(v => [v, (f.v4.not || []).includes(v) ? true : '']).concat(f.v4.host ? [[next(from, -1), true], [next(to, 1), true]] : [])));
}

function itemsOf(data) {
  if (data.kind === 'party') return data.questions.map(q => ['q' + q.q, q]);
  const list = [];
  if (data.agak.length) list.push(['agak', { parts: data.agak }]);
  if (data.turn.length) list.push(['turn', { parts: data.turn }]);
  data.stairs.forEach(q => list.push(['q' + q.q, q]));
  data.doors.forEach(d => list.push(['d' + d.door, d]));
  if (data.chute.length) list.push(['chute', { parts: data.chute }]);
  data.letters.forEach(l => { if (l.parts.length) list.push(['l' + l.from, l]); });
  if (data.relak && data.relak.length) list.push(['relak', { parts: data.relak }]);
  if (data.bye && data.bye.length) list.push(['bye', { parts: data.bye }]);
  return list;
}

async function type(page, id, x, value) {
  const loc = page.locator(sel(id) + ' [data-fk="' + x.fk + '"]');
  if (x.f.k === 'pick') await loc.selectOption({ value: String(value) }); else await loc.fill(value);   // by value: an option's words can be another option's number
}
async function tickAll(page, id, but) {
  const boxes = page.locator(sel(id) + ' .pt input');
  const keys = await boxes.evaluateAll(list => list.map(b => b.getAttribute('data-key')));
  for (const key of keys) if (key !== but) await page.locator(sel(id) + ' .pt input[data-key="' + key + '"]').check();
}
// type the stored answers, mark, and tick every point. "spoil" names one thing to get wrong:
//   { key, how: 'shown' }   one blank of that mark is wrong, and the learner asks for the answers
//   { key, how: 'second' }  one blank of that mark is wrong at the first check and right at the second
//   { key, how: 'unticked' } the point of that mark is left without a tick
async function answer(page, id, item, spoil) {
  const all = fieldsOf(item);
  // a phone's number pad may have no minus sign: a question with a negative number among its answers or traps offers the full keyboard in all its number boxes
  const minus = all.some(x => x.f.k === 'num' && ((typeof x.f.a === 'number' && x.f.a < 0) || (x.f.lo != null && x.f.lo < 0) || (x.f.t || []).some(t => typeof t.v === 'number' && t.v < 0)));
  for (const x of all) if (x.f.k === 'num') {
    const mode = await page.locator(sel(id) + ' [data-fk="' + x.fk + '"]').evaluate(e => e.inputMode);
    if (mode !== (minus ? 'text' : 'decimal')) throw new Error(id + ': the number box ' + x.fk + ' has the keyboard "' + mode + '"' + (minus ? ', which may lack the minus sign that an answer needs' : ''));
  }
  for (const x of all) await type(page, id, x, right(x.f));
  // a mark of typed SQL is a clause of the model: it is lost when the query is wrong, the answers come out, and the clause gets no tick
  const at = spoil && spoil.key.split('.').map(Number), by = spoil && item.parts[at[0]].mk[at[1]].by, clause = by != null && spoil.how !== 'second', key = by != null ? at[0] + '.' + by : spoil && spoil.key;
  const bad = spoil && (clause || spoil.how !== 'unticked') ? all.find(x => x.key === key && !x.f.guess) : null;
  if (spoil && (clause || spoil.how !== 'unticked') && !bad) throw new Error(id + ': no blank to spoil in ' + spoil.key);
  if (bad) await type(page, id, bad, wrong(bad.f));
  if (all.length) {
    if (await page.locator(sel(id) + ' .btn.show').count()) throw new Error(id + ': the answers were on offer before any check');
    await press(page, id);
    if (bad && (clause || spoil.how === 'shown')) { if (all.some(isSql)) await press(page, id); await page.locator(sel(id) + ' .btn.show').click(); }   // where SQL is typed the answers are on offer after the second check
    if (bad && spoil.how === 'second') { await type(page, id, bad, right(bad.f)); await press(page, id); }
  } else await page.locator(sel(id) + ' .btn.compare').click();
  await tickAll(page, id, spoil && (clause || spoil.how === 'unticked') ? spoil.key : null);
  if (!(await page.locator(sel(id) + '.done').count())) throw new Error(id + ': not marked after its answers were typed');
}

// "Mark it again", and the same question once more
async function answerAgain(page, id, item, spoil) { await page.locator(sel(id) + ' .acts .btn.link').click(); await answer(page, id, item, spoil); }

// every wrong query that a blank for SQL lists gets the sentence that the judge gives it outside the page, and a hint where it has one.
// The model in small letters, with curly quotes, is right
let sqlOutside = null;
function outside() { const C = require('./check-sql.js'), J = require(path.join(ROOT, 'books', 'site', 'sql-judge.js')); return sqlOutside || (sqlOutside = require(path.join(ROOT, 'lib', 'sqljs', 'sql-wasm.js'))({ locateFile: f => path.join(ROOT, 'lib', 'sqljs', f) }).then(SQL => (f, text) => J.judge(f, text, J.engine(SQL, C.database(f.db), f)))); }
const small = text => text.split(/('[^']*')/).map((x, i) => i % 2 ? '\u2018' + x.slice(1, -1) + '\u2019' : x.toLowerCase()).join('');
async function sqlTried(page, id, all, count, again) {
  for (const x of all.filter(isSql)) {
    const judge = await outside();
    for (const [text] of (x.f.bad || [])) {
      for (const y of all) await type(page, id, y, right(y.f));
      await type(page, id, x, text);
      await press(page, id);
      const r = judge(x.f, text), hints = await page.locator(sel(id) + ' .hints li').allInnerTexts(), says = await page.locator(sel(id) + ' .fld.sql.no .verdict').allInnerTexts();
      if (!hints.includes(plain(r.say)) || says.join() !== (r.code === 'error' ? 'does not run' : 'not yet')) throw new Error(id + ' ' + x.fk + ': for "' + text + '" the page says ' + JSON.stringify(says.concat(hints)) + ', and the judge ' + JSON.stringify(r));
      count.sql = (count.sql || 0) + 1;
      await again();
    }
    for (const y of all) await type(page, id, y, right(y.f));
    await type(page, id, x, small(right(x.f)));
    await press(page, id);
    if (await page.locator(sel(id) + ' .fld.no').count()) throw new Error(id + ' ' + x.fk + ': the SQL in small letters, with curly quotes, was marked wrong');
    count.sql = (count.sql || 0) + 1;
    await page.locator(sel(id) + ' .acts .btn.link').click();
  }
}

// every trap in turn, then a row of the learner's own, then a wrong answer everywhere
async function trapsAndWrongs(page, items, count) {
  for (const [id, item] of items) {
    const all = fieldsOf(item).filter(x => !x.f.guess);
    if (!all.length) continue;
    const show = async () => { if (!(await page.locator(sel(id) + ' .btn.show').count())) await press(page, id); await page.locator(sel(id) + ' .btn.show').click(); };   // after the second check where SQL is typed
    const again = async () => { await show(); await page.locator(sel(id) + ' .acts .btn.link').click(); };
    await sqlTried(page, id, all, count, again);
    for (const x of all) for (const t of (x.f.t || [])) {
      for (const y of all) await type(page, id, y, right(y.f));
      await type(page, id, x, trapText(x.f, t));
      await press(page, id);
      const hints = await page.locator(sel(id) + ' .hints li').allInnerTexts();
      if (!hints.includes(plain(t.say))) throw new Error(id + ' ' + x.fk + ': the hint for ' + JSON.stringify(t.v) + ' did not show: ' + JSON.stringify(hints));
      count.traps++;
      await again();
    }
    // a blank where capital letters and spaces count: the right answer in small letters with no spaces is "nearly",
    // and the right answer in curly quotes, as a phone types them, is right
    for (const x of all) if (x.f.k === 'text') {
      const near = x.f.a[0].toLowerCase().replace(/\s+/g, '');
      if (x.f.exact && near !== x.f.a[0] && !x.f.a.includes(near) && !(x.f.t || []).some(t => t.v === near)) {
        for (const y of all) await type(page, id, y, right(y.f));
        await type(page, id, x, near);
        await press(page, id);
        const hints = await page.locator(sel(id) + ' .hints li').allInnerTexts();
        if (!hints.includes(NEARLY)) throw new Error(id + ' ' + x.fk + ': "' + near + '" did not bring up the hint for capital letters and spaces: ' + JSON.stringify(hints));
        count.nearly++;
        await again();
      }
      // a typed expression of logic is judged by its truth table: words in small letters and the signs of algebra are
      // right too, and a place where a gate is missing is named
      if (x.f.bool) {
        for (const [v, ok] of [[x.f.a[0].toLowerCase(), true], [inSigns(x.f.a[0]), true], [x.f.bool.vars.charAt(0) + ' ' + x.f.bool.vars.slice(-1), false]]) {
          for (const y of all) await type(page, id, y, right(y.f));
          await type(page, id, x, v);
          await press(page, id);
          const no = await page.locator(sel(id) + ' .fld.no').count(), hints = await page.locator(sel(id) + ' .hints li').allInnerTexts();
          if (ok ? no : !no || !hints.some(t => t.includes('Is a gate missing?'))) throw new Error(id + ' ' + x.fk + ': the expression "' + v + '" is ' + (no ? 'turned down' : 'taken') + ': ' + JSON.stringify(hints));
          count.logic = (count.logic || 0) + 1;
          if (no) await again(); else await page.locator(sel(id) + ' .acts .btn.link').click();
        }
      }
      // an address of a network is judged by its value
      if (x.f.v4 || x.f.v6) for (const [v, hint] of addressForms(x.f)) {
        for (const y of all) await type(page, id, y, right(y.f));
        await type(page, id, x, v);
        await press(page, id);
        const no = await page.locator(sel(id) + ' .fld.no').count(), hints = await page.locator(sel(id) + ' .hints li').allInnerTexts();
        if (hint === '' ? no : !no || (hint !== true && !hints.some(t => t.includes(hint)))) throw new Error(id + ' ' + x.fk + ': the address "' + v + '" is ' + (no ? 'turned down' : 'taken') + ': ' + JSON.stringify(hints));
        count.addresses = (count.addresses || 0) + 1;
        if (no) await again(); else await page.locator(sel(id) + ' .acts .btn.link').click();
      }
      // a line of code is compared token by token: capital letters count, and a space counts between two words, inside
      // quotes and inside a sign such as !=. A right line in small letters is "nearly", and a trap in small letters
      // still brings its hint, unless small letters make it a right line
      if (x.f.code) {
        const taken = v => x.f.a.includes(v) || (x.f.t || []).some(t => t.v === v);
        const near = x.f.a.map(a => a.toLowerCase()).find(v => !taken(v));
        if (near) {
          for (const y of all) await type(page, id, y, right(y.f));
          await type(page, id, x, near);
          await press(page, id);
          const hints = await page.locator(sel(id) + ' .hints li').allInnerTexts();
          if (!hints.includes(x.f.uml ? NEARLY_UML : NEARLY_CODE)) throw new Error(id + ' ' + x.fk + ': "' + near + '" did not bring up the hint for capital letters in code: ' + JSON.stringify(hints));
          count.codes = (count.codes || 0) + 1;
          await again();
        }
        const low = (x.f.t || []).map(t => t.v.toLowerCase()).find(v => !taken(v) && !x.f.a.some(a => a.toLowerCase() === v));
        if (low) {
          const first = x.f.t.find(t => t.v.toLowerCase() === low);
          for (const y of all) await type(page, id, y, right(y.f));
          await type(page, id, x, low);
          await press(page, id);
          const hints = await page.locator(sel(id) + ' .hints li').allInnerTexts();
          if (!hints.includes(plain(first.say))) throw new Error(id + ' ' + x.fk + ': the trap "' + low + '" in small letters did not bring up its hint: ' + JSON.stringify(hints));
          count.lows = (count.lows || 0) + 1;
          await again();
        }
        // with spaces that code allows, round its brackets, commas, dots and semicolons, a right line is still right
        const outside = (line, change) => line.split(QUOTED).map((bit, i) => i % 2 ? bit : change(bit)).join('');   // the parts of a line that are not in quotes
        const spaced = outside(x.f.a[0], bit => bit.replace(/([(),;.\[\]])/g, ' $1 '));
        for (const y of all) await type(page, id, y, right(y.f));
        await type(page, id, x, spaced);
        await press(page, id);
        if (await page.locator(sel(id) + ' .fld.no').count()) throw new Error(id + ' ' + x.fk + ': the line "' + spaced + '" with other spaces was marked wrong');
        count.spaced = (count.spaced || 0) + 1;
        await page.locator(sel(id) + ' .acts .btn.link').click();
        // a space that code needs, taken out: two words run together. A space that code forbids, put in: inside a sign,
        // and inside quotes. Each is wrong, and the page says that only the spaces differ
        const once = (line, find, put) => { let done = false; return outside(line, bit => done ? bit : bit.replace(find, m => { done = true; return put(m); })); };
        const tries = [
          ['joined', x.f.a.map(a => once(a, / /, () => '')).find((v, i) => v !== x.f.a[i])],
          ['split', x.f.a.map(a => once(a, /[!=<>+\-*\/%]=/, m => m[0] + ' ' + m[1])).find((v, i) => v !== x.f.a[i])],
          ['quoted', x.f.a.map(a => { let done = false; return a.replace(/(["'])([^"'\\]*)\1/g, (m, q, inside) => done || inside.length < 2 || inside.includes(' ') ? m : (done = true, q + inside[0] + ' ' + inside.slice(1) + q)); }).find((v, i) => v !== x.f.a[i])]];   // a text is read from its first quote to its last, so that code between two texts is not taken for one
        for (const [what, wrong] of tries) {
          if (!wrong || taken(wrong)) continue;
          for (const y of all) await type(page, id, y, right(y.f));
          await type(page, id, x, wrong);
          await press(page, id);
          if (!(await page.locator(sel(id) + ' .fld.no').count())) throw new Error(id + ' ' + x.fk + ': the line "' + wrong + '" was marked right, and its spaces are not those of code (' + what + ')');
          const hints = await page.locator(sel(id) + ' .hints li').allInnerTexts();
          if (!hints.includes(x.f.uml ? NEARLY_UML_SPACE : NEARLY_SPACE)) throw new Error(id + ' ' + x.fk + ': "' + wrong + '" did not bring up the hint for spaces in code: ' + JSON.stringify(hints));
          count[what] = (count[what] || 0) + 1;
          await again();
        }
        // a typed line of a class box. Spaces round a colon, a comma and a bracket do not count, and no space at all is
        // right too. A space inside a name is wrong, and the page says that only the spaces differ. A minus sign of any
        // kind, and the dash that a phone may put for it, is the keyboard's minus. Words that are no line of a class box bring the hint that says how a line reads
        if (x.f.uml) {
          const shown = x.f.d;
          for (const v of [shown.replace(/\s*:\s*/g, '   :   '), shown.replace(/\s+/g, ''), shown.replace(/\s+/g, ' ').replace(/ ?: ?/g, ':')]) {
            for (const y of all) await type(page, id, y, right(y.f));
            await type(page, id, x, v);
            await press(page, id);
            if (await page.locator(sel(id) + ' .fld.no').count()) throw new Error(id + ' ' + x.fk + ': the line of a class box "' + v + '" with other spaces was marked wrong');
            count.umlSpaced = (count.umlSpaced || 0) + 1;
            await page.locator(sel(id) + ' .acts .btn.link').click();
          }
          const name = /[A-Za-z_]{4,}/.exec(shown)[0], cut = shown.replace(name, name.slice(0, 2) + ' ' + name.slice(2));
          const wrongs = [[cut, NEARLY_UML_SPACE, 'a space inside the name ' + name], ['the machine weighs things', UML.NOT_A_LINE, 'words that are no line of a class box']];
          const minus = (x.f.t || []).find(t => t.v[0] === '-');
          // the page's loose reading of a trap knows the real minus sign; the dash that a phone's keyboard may put for a minus is read only by plain() of site/uml.js
          if (minus) wrongs.push(['\u2212 ' + minus.v.slice(1), plain(minus.say), 'a trap typed with a real minus sign'], ['\u2013' + minus.v.slice(1), plain(minus.say), 'a trap typed with a dash for its minus sign']);
          for (const [v, hint, what] of wrongs) {
            for (const y of all) await type(page, id, y, right(y.f));
            await type(page, id, x, v);
            await press(page, id);
            if (!(await page.locator(sel(id) + ' .fld.no').count())) throw new Error(id + ' ' + x.fk + ': "' + v + '" was marked right (' + what + ')');
            const hints = await page.locator(sel(id) + ' .hints li').allInnerTexts();
            if (!hints.includes(hint)) throw new Error(id + ' ' + x.fk + ': "' + v + '" did not bring up its hint (' + what + '): ' + JSON.stringify(hints));
            count.umlWrong = (count.umlWrong || 0) + 1;
            await again();
          }
        }
      }
      const quoted = x.f.a.find(a => /["']/.test(a));
      if (quoted) {
        for (const y of all) await type(page, id, y, right(y.f));
        await type(page, id, x, quoted.replace(/"([^"]*)"/g, '\u201c$1\u201d').replace(/'([^']*)'/g, '\u2018$1\u2019'));
        await press(page, id);
        if (await page.locator(sel(id) + ' .fld.no').count()) throw new Error(id + ' ' + x.fk + ': the answer in curly quotes was marked wrong');
        count.curly++;
        await page.locator(sel(id) + ' .acts .btn.link').click();
      }
    }
    // a row typed as a program shows a list, with brackets round it and quotes round each word, is right
    for (const x of all) if (x.f.k === 'seq') {
      for (const y of all) await type(page, id, y, right(y.f));
      await type(page, id, x, '[' + x.f.a.map(a => /^-?[\d.]+$/.test(a) || /["']/.test(a) ? a : '"' + a + '"').join(', ') + ']');
      await press(page, id);
      if (await page.locator(sel(id) + ' .fld.no').count()) throw new Error(id + ' ' + x.fk + ': the row typed as a list was marked wrong');
      count.lists = (count.lists || 0) + 1;
      await page.locator(sel(id) + ' .acts .btn.link').click();
    }
    // a column of a truth table: typed in one go it is right; with one wrong digit, or one too few, the page says so
    for (const x of all) if (x.f.bits) {
      const a = x.f.a.join(''), what = x.f.bits === 'cells' ? ' cells' : ' rows', flip = (a[0] === '0' ? '1' : '0') + a.slice(1), trap = (x.f.t || []).some(t => t.v.join('') === flip);
      for (const [v, ok, hint] of [[a, true], [flip, false, trap ? '' : '1 of the ' + a.length + what + ' is not right yet.'], [a.slice(1), false, 'Type one digit, 0 or 1, for each of the ' + a.length + what]]) {
        for (const y of all) await type(page, id, y, right(y.f));
        await type(page, id, x, v);
        await press(page, id);
        const no = await page.locator(sel(id) + ' .fld.no').count(), hints = (await page.locator(sel(id) + ' .hints li').allInnerTexts()).join(' ');
        if (ok ? no : !no || !hints.includes(hint)) throw new Error(id + ' ' + x.fk + ': the column "' + v + '" is ' + (no ? 'turned down' : 'taken') + ', with the hint "' + hints + '"');
        count.logic = (count.logic || 0) + 1;
        if (no) await again(); else await page.locator(sel(id) + ' .acts .btn.link').click();
      }
    }
    // a row with more than one right answer: each of them earns the mark
    for (const x of all) for (const row of (x.f.or || [])) {
      for (const y of all) await type(page, id, y, right(y.f));
      await type(page, id, x, row.join(', '));
      await press(page, id);
      if (await page.locator(sel(id) + ' .fld.no').count()) throw new Error(id + ' ' + x.fk + ': the other right row ' + row.join(', ') + ' was marked wrong');
      count.others = (count.others || 0) + 1;
      await page.locator(sel(id) + ' .acts .btn.link').click();
    }
    // numbers. A comma in the wrong place is refused, and the page says where commas stand. A space in place of the comma is
    // right. Where whole things are counted, and on a display that goes up in steps, both ends of a range are right, a
    // number between two steps is refused with its hint, and so is the next step outside the range
    const numbers = all.filter(x => x.f.k === 'num');
    const tryOne = async (x, v, ok, hint, what) => {
      for (const y of all) await type(page, id, y, right(y.f));
      await type(page, id, x, v);
      await press(page, id);
      const no = await page.locator(sel(id) + ' .fld.no').count(), hints = await page.locator(sel(id) + ' .hints li').allInnerTexts();
      if (ok && no) throw new Error(id + ' ' + x.fk + ': "' + v + '" was marked wrong (' + what + ')');
      if (!ok && !no) throw new Error(id + ' ' + x.fk + ': "' + v + '" was marked right (' + what + ')');
      if (!ok && hint && !hints.includes(hint)) throw new Error(id + ' ' + x.fk + ': "' + v + '" did not bring up its hint (' + what + '): ' + JSON.stringify(hints));
      if (ok) await page.locator(sel(id) + ' .acts .btn.link').click(); else await again();
    };
    const long = numbers.find(x => /^\d{2,}$/.test(String(x.f.a))), thousands = numbers.find(x => /^\d{4,}$/.test(String(x.f.a)) && !x.f.in);
    if (long) { await tryOne(long, String(long.f.a).replace(/(\d)$/, ',$1'), false, COMMAS, 'a comma in the wrong place'); count.commas = (count.commas || 0) + 1; }
    if (thousands) { await tryOne(thousands, commas(thousands.f.a).replace(/,/g, ' '), true, null, 'spaces in place of its commas'); count.commas = (count.commas || 0) + 1; }
    for (const x of numbers) if (x.f.step) {
      const f = x.f, runs = (f.lo != null ? [[f.lo, f.hi]] : [[f.a, f.a]]).concat(f.also || []), isRight = v => runs.some(r => r[0] <= v && v <= r[1]);
      const say = v => { const t = (f.t || []).find(y => y.v === v); return t ? plain(t.say) : null; }, tidy = v => String(Math.round(v * 1e6) / 1e6);
      for (const [lo, hi] of runs) {
        if (hi > lo || runs.length === 1) { const v = +tidy(lo + f.step / 2); await tryOne(x, String(v), false, say(v) || plain(f.stepsay || WHOLE), 'a number between two steps'); count.steps = (count.steps || 0) + 1; }
        for (const end of [lo, hi]) if (Math.abs(end) < 1e7 && !f.in) { await tryOne(x, String(end), true, null, 'an end of the range'); count.steps++; }
        for (const out of [lo - f.step, hi + f.step]) { const v = +tidy(out); if (!isRight(v) && Math.abs(v) < 1e7) { await tryOne(x, String(v), false, say(v), 'one step outside the range'); count.steps++; } }
      }
    }
    // gaps that belong to one program. All in Java is right, as all in Python is. With one gap in the other language, the
    // gaps that most of the program agrees with are right, and the page says of the other one that it changes the language
    const programs = {};
    all.forEach(x => { if (x.f.prog != null) (programs[x.f.prog] = programs[x.f.prog] || []).push(x); });
    for (const name of Object.keys(programs)) {
      const gaps = programs[name], rest = all.filter(y => !gaps.includes(y));
      for (const y of rest) await type(page, id, y, right(y.f));
      for (const x of gaps) await type(page, id, x, formIn(x.f, 'j') || formIn(x.f, 'b'));
      await press(page, id);
      if (await page.locator(sel(id) + ' .fld.no').count()) throw new Error(id + ': the program "' + name + '" all in Java was marked wrong');
      await page.locator(sel(id) + ' .acts .btn.link').click();
      for (const odd of gaps) for (const [main, other] of [['p', 'j'], ['j', 'p']]) {
        if (!formIn(odd.f, other)) continue;
        const letters = gaps.map(x => x === odd ? other : formIn(x.f, main) ? main : 'b');
        if (!letters.includes(main)) continue;
        const n = l => letters.filter(y => y === l).length, kept = n('p') === n('j') ? letters.find(l => l !== 'b') : n('p') > n('j') ? 'p' : 'j';
        const wrong = gaps.filter((x, i) => letters[i] !== 'b' && letters[i] !== kept);
        for (const y of rest) await type(page, id, y, right(y.f));
        for (let i = 0; i < gaps.length; i++) await type(page, id, gaps[i], formIn(gaps[i].f, letters[i]));
        await press(page, id);
        const no = await page.locator(sel(id) + ' .fld.no [data-fk]').evaluateAll(l => l.map(e => e.getAttribute('data-fk'))), hints = await page.locator(sel(id) + ' .hints li').allInnerTexts();
        if (no.join() !== wrong.map(x => x.fk).join()) throw new Error(id + ': in the program "' + name + '" with ' + letters.join('') + ' the page turned down ' + (no.join() || 'nothing') + ', not ' + wrong.map(x => x.fk).join());
        if (!hints.includes(plain((wrong[0].f.mix || MIXED)[kept]))) throw new Error(id + ': in the program "' + name + '" with ' + letters.join('') + ' the page did not say which language the rest is in: ' + JSON.stringify(hints));
        count.mixed = (count.mixed || 0) + 1;
        await page.locator(sel(id) + ' .btn.show').click();
        if ((await page.locator(sel(id) + ' .fld.no [data-fk]').evaluateAll(l => l.map(e => e.getAttribute('data-fk')))).join() !== wrong.map(x => x.fk).join()) throw new Error(id + ': with the answers shown, the gap in the other language is not the one marked wrong');
        await page.locator(sel(id) + ' .acts .btn.link').click();
      }
    }
    for (const x of all) if (x.f.k === 'own') {
      for (const y of all) await type(page, id, y, right(y.f));
      const row = Array.from({ length: x.f.n }, (_, i) => i + 1);   // a row in order never does what these blanks ask for
      const out = SIMS[x.f.sim](row);
      if (Object.keys(x.f.want).every(k => out[k] === x.f.want[k])) throw new Error(id + ': the row in order was meant to be wrong');
      const tell = x.f.tell.replace(/\{(\w+)\}/g, (m, k) => out[k]);
      await type(page, id, x, row.join(' '));
      await press(page, id);
      const hints = await page.locator(sel(id) + ' .hints li').allInnerTexts();
      if (!hints.includes(plain(tell))) throw new Error(id + ' ' + x.fk + ': the page did not say what the code did: ' + JSON.stringify(hints));
      count.owns++;
      await again();
    }
    for (const x of all) await type(page, id, x, wrong(x.f));
    await press(page, id);
    if (await page.locator(sel(id) + ' .fld.ok').count()) throw new Error(id + ': a wrong answer was marked right');
    if (await page.locator(sel(id) + ' .ans').count()) throw new Error(id + ': an answer showed before it was asked for');
    await show();
    const shown = await page.locator(sel(id) + ' .ans').count();
    if (shown !== all.length) throw new Error(id + ': ' + shown + ' answers shown for ' + all.length + ' blanks');
    const res = await page.locator(sel(id) + ' .result').count() ? await page.locator(sel(id) + ' .result').innerText() : '';
    if (res && !/^0 of /.test(res)) throw new Error(id + ': wrong answers earned marks: ' + res);
    count.wrongs++;
  }
}

// typed SQL: the unseen text behind the box breaks its lines where the box does, so each number stands beside its line, and nothing slides inside the box
const SQL_FITS = () => {
  const out = [];
  document.querySelectorAll('.sqlbox').forEach((b, i) => {
    const t = b.querySelector('textarea'), ol = b.querySelector('ol'), a = getComputedStyle(t), c = getComputedStyle(ol), at = 'box ' + (i + 1) + ': ';
    if (parseFloat(a.fontSize) < 16) out.push(at + 'the letters are ' + a.fontSize + ', so a phone zooms in');
    for (const k of ['fontFamily', 'fontSize', 'lineHeight', 'paddingLeft', 'paddingRight', 'paddingTop', 'whiteSpace', 'overflowWrap', 'wordBreak', 'letterSpacing', 'tabSize', 'fontVariantLigatures']) if (a[k] !== c[k]) out.push(at + k + ' is ' + a[k] + ' in the box and ' + c[k] + ' behind it');
    if (Math.abs(t.clientWidth - ol.clientWidth) > 0.5) out.push(at + t.clientWidth + ' px wide, and the text behind it ' + ol.clientWidth);
    if (t.scrollHeight > t.clientHeight + 1 || t.scrollWidth > t.clientWidth + 1) out.push(at + 'its text slides: ' + t.scrollWidth + ' by ' + t.scrollHeight + ' px in ' + t.clientWidth + ' by ' + t.clientHeight);
    if (ol.children.length !== t.value.split('\n').length) out.push(at + ol.children.length + ' numbers for ' + t.value.split('\n').length + ' lines');
    // the height that the box itself needs for its text is the height of the list
    const was = t.style.cssText; t.style.cssText = 'height: 0; min-height: 0'; const needs = t.scrollHeight; t.style.cssText = was;
    const has = [...ol.children].reduce((n, l) => n + l.getBoundingClientRect().height, 0) + parseFloat(c.paddingTop) + parseFloat(c.paddingBottom);
    if (Math.abs(needs - has) > 2) out.push(at + 'its text is ' + needs + ' px high, and the text behind it ' + has);
  });
  document.querySelectorAll('.sqlbar .btn:not(.link)').forEach(x => { const r = x.getBoundingClientRect(); if (r.height < 38) out.push('the button "' + x.textContent + '" is ' + r.height + ' px high'); });
  return out;
};
const SQL_CONTRAST = () => {
  const nums = c => c.match(/[\d.]+/g).map(Number), lum = v => { const x = v.slice(0, 3).map(n => { n /= 255; return n <= 0.03928 ? n / 12.92 : Math.pow((n + 0.055) / 1.055, 2.4); }); return 0.2126 * x[0] + 0.7152 * x[1] + 0.0722 * x[2]; };
  const ratio = (a, b) => { const x = lum(nums(a)), y = lum(nums(b)); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }, out = [];
  // what lies under a word: the nearest colour that is not clear, or the two colours of the box (the strip of the numbers, and the text)
  const under = (e, first) => { for (; e; e = e.parentElement) { const c = getComputedStyle(e), g = c.backgroundImage.match(/rgba?\([^)]+\)/g); if (g) return first ? g[0] : g[g.length - 1]; if (c.backgroundColor !== 'rgba(0, 0, 0, 0)') return c.backgroundColor; } return 'rgb(255, 255, 255)'; };
  document.querySelectorAll('.sqlbox textarea, .sqlsay, .sqlnote, .sqlshown th, .sqlshown td, .sqlshown i, .sqlshown caption, .sqlbar .btn, .sqlbar .verdict, .sqlours .cap, .fld.sql > span:first-child').forEach(e => { if (e.textContent.trim() || e.value) out.push([ratio(getComputedStyle(e).color, under(e)), e.className + ' ' + (e.value || e.textContent).slice(0, 20)]); });
  document.querySelectorAll('.sqlbox li').forEach(e => out.push([ratio(getComputedStyle(e, '::before').color, under(e, true)), 'the number of a line']));
  return out.sort((a, b) => a[0] - b[0])[0];
};
// two measures of a narrow screen, taken inside the page
// what reaches past the right edge of the screen (a box that scrolls inside itself does not count)
const TOO_WIDE = () => {
  const w = document.documentElement.clientWidth, out = [];
  if (document.documentElement.scrollWidth > w) out.push('the page is ' + document.documentElement.scrollWidth + ' px wide');
  document.querySelectorAll('body *').forEach(e => {
    const r = e.getBoundingClientRect();
    if (!r.width || r.right <= w + 1) return;
    for (let a = e.parentElement; a; a = a.parentElement) if (getComputedStyle(a).overflowX !== 'visible') return;
    out.push(e.tagName.toLowerCase() + (e.className ? '.' + String(e.className).split(' ').join('.') : '') + ' reaches ' + Math.round(r.right) + ' px');
  });
  return out.slice(0, 5);
};
// code in a table that is cut inside a word: a table of long code must stack its rows (TABLE's "stack")
const CODE_CUT = () => {
  const out = [];
  document.querySelectorAll('table.t td code').forEach(c => {
    if (!c.getClientRects().length) return;
    [...c.childNodes].filter(node => node.nodeType === 3).some(node => {   // site/book.js gives a long call places where it may go on in the next line: after its bracket, or after a dot
      const re = /\S+/g;
      for (let m; (m = re.exec(node.textContent));) {
        const r = document.createRange();
        r.setStart(node, m.index); r.setEnd(node, m.index + m[0].length);
        if (new Set([...r.getClientRects()].map(q => Math.round(q.top))).size > 1) { out.push(c.textContent); return true; }
      }
      return false;
    });
  });
  return out;
};
// ---------- class boxes, object boxes, names and their objects, diagrams of several classes (site/uml.js) ----------
// what each picture inside "scope" shows now: its lines, signs, underlines, blanks, letters and arrows, the size of
// its smallest words, and whether it fits its frame. Of a diagram of several classes: each box of each row with
// where it stands, each line between boxes with its points, its marks and its words, and the diagram in words
const UML_SHOWN = scope => [...document.querySelectorAll(scope + ' .um1')].map(fig => {
  const frame = fig.querySelector('.umpic'), px = e => parseFloat(getComputedStyle(e).fontSize);
  const texts = [...fig.querySelectorAll('.ucn, .umt, .uval, .uon, .untag, .usg, .ulet, .ukw, .uabw, .ua-word')].filter(e => e.getClientRects().length);
  const under = e => !!e && getComputedStyle(e).textDecorationLine.includes('underline');
  const slant = e => !!e && getComputedStyle(e).fontStyle === 'italic';
  // the text of a member without the word {abstract}, which stands after it in a span of its own
  const textOf = umt => !umt ? null : !umt.querySelector('.uabw') ? umt.textContent : [...umt.childNodes].filter(n => !(n.classList && n.classList.contains('uabw'))).map(n => n.textContent).join('').replace(/ $/, '');
  const lineOf = li => ({ letter: li.querySelector('.ulet') ? li.querySelector('.ulet').textContent : '', sign: li.querySelector('.usg') ? li.querySelector('.usg').textContent : '',
    said: li.querySelector('.usg') ? li.querySelector('.usg').getAttribute('role') + ': ' + li.querySelector('.usg').getAttribute('aria-label') : '',
    text: textOf(li.querySelector('.umt')), under: under(li.querySelector('.umt')), slant: slant(li.querySelector('.umt')), gap: li.classList.contains('gap'), on: li.classList.contains('on'), none: li.classList.contains('none'),
    word: li.querySelector('.umt .uabw') ? li.querySelector('.umt .uabw').textContent + (slant(li.querySelector('.umt .uabw')) ? ' (slanted)' : '') : '',
    hidden: [...li.querySelectorAll('.vh')].map(v => v.textContent).join(''), value: li.querySelector('.uval') ? li.querySelector('.uval').textContent : li.querySelector('.ubl') ? null : undefined,
    blank: li.querySelector('.ubl, .uwr') ? li.querySelector('.ubl, .uwr').getAttribute('role') + ': ' + li.querySelector('.ubl, .uwr').getAttribute('aria-label') : '' });
  const boxOf = o => ({ head: o.querySelector('.uon').textContent, headUnder: under(o.querySelector('.uon')), label: o.getAttribute('aria-label') || '', rows: [...o.querySelectorAll('.upart > li')].map(lineOf) });
  const pic = fig.querySelector('.unames'), b = pic ? pic.getBoundingClientRect() : null;
  const tags = pic ? [...pic.querySelectorAll('.untag')] : [], objs = pic ? [...pic.querySelectorAll('.unobjs > .uobj')] : [];
  const f = frame.getBoundingClientRect(), dia = fig.querySelector('.udia'), cls = dia ? null : fig.querySelector('.ucls');
  const rect = e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; };
  // the head of a class box: its name, the marks of an abstract class and of an interface, and a box with its name only
  const headOf = c => ({ name: c.querySelector('.ucn') ? c.querySelector('.ucn').textContent : null,
    nameGap: c.querySelector('.uhead .uwr') ? c.querySelector('.uhead .uwr').getAttribute('role') + ': ' + c.querySelector('.uhead .uwr').getAttribute('aria-label') : '',
    slant: slant(c.querySelector('.ucn')), word: c.querySelector('.uhead .uabw') ? c.querySelector('.uhead .uabw').textContent : '', keyword: c.querySelector('.uhead .ukw') ? c.querySelector('.uhead .ukw').textContent : '',
    above: c.querySelector('.uhead .ukw') && c.querySelector('.ucn') ? c.querySelector('.uhead .ukw').getBoundingClientRect().bottom <= c.querySelector('.ucn').getBoundingClientRect().top + 1 : null,
    below: c.querySelector('.uhead .uabw') && c.querySelector('.ucn') ? c.querySelector('.uhead .uabw').getBoundingClientRect().top >= c.querySelector('.ucn').getBoundingClientRect().bottom - 1 : null,
    bare: c.classList.contains('ubare'), bareSaid: [...c.querySelectorAll('.uhead .vh')].map(v => v.textContent).join('') });
  const partsOf = c => [...c.querySelectorAll(':scope > .upart')].map(ul => ({ label: ul.getAttribute('role') + ': ' + ul.getAttribute('aria-label'), lines: [...ul.children].map(lineOf) }));
  const points = e => e ? e.getAttribute('points').split(' ').map(q => q.split(',').map(Number)) : null;
  const d0 = dia ? dia.getBoundingClientRect() : null, svg = dia ? dia.querySelector('svg.uar') : null, fold = fig.querySelector('details.fcwords');
  return {
    head: cls ? headOf(cls) : undefined,
    diagram: dia ? {
      box: rect(dia), drawn: dia.classList.contains('drawn'), hidden: svg ? svg.getAttribute('aria-hidden') : null, svg: svg ? rect(svg) : null,
      rows: [...dia.querySelectorAll(':scope > .urow')].map(r => [...r.children].map(c => Object.assign(headOf(c), { key: c.getAttribute('data-key'), said: c.getAttribute('role') + ': ' + c.getAttribute('aria-label'), parts: partsOf(c), rect: rect(c) }))),
      // every point is given as the screen has it: the picture's own corner is added
      links: [...dia.querySelectorAll('svg.uar > g.ul')].map(g => {
        const at = q => q ? q.map(x => [x[0] + d0.left, x[1] + d0.top]) : null, line = g.querySelector('.ua-line'), mark = g.querySelector('.ua-dia');
        return { kind: g.getAttribute('data-kind'), from: g.getAttribute('data-from'), to: g.getAttribute('data-to'), line: at(points(line)), dash: getComputedStyle(line).strokeDasharray !== 'none',
          stroke: parseFloat(getComputedStyle(line).strokeWidth), tri: at(points(g.querySelector('.ua-tri'))), triFill: g.querySelector('.ua-tri') ? getComputedStyle(g.querySelector('.ua-tri')).fill : '',
          dia: at(points(mark)), full: mark ? getComputedStyle(mark).fill !== 'none' : false, open: at(points(g.querySelector('.ua-open'))), openFill: g.querySelector('.ua-open') ? getComputedStyle(g.querySelector('.ua-open')).fill : '',
          words: [...g.querySelectorAll('text.ua-word')].map(t => ({ at: t.getAttribute('data-at'), text: t.textContent, rect: rect(t), px: parseFloat(getComputedStyle(t).fontSize) })) };
      }),
      fold: fold ? { summary: fold.querySelector('summary').textContent, lines: [...fold.querySelectorAll('ol > li')].map(li => li.textContent), open: fold.open, after: fold.previousElementSibling === fig.querySelector('.fcslide') } : null,
    } : undefined,
    kind: (fig.className.match(/um-(\w+)/) || [])[1], cap: fig.querySelector('figcaption') ? fig.querySelector('figcaption').textContent : '',
    role: frame.getAttribute('role'), label: frame.getAttribute('aria-label'),
    least: Math.min(...texts.map(px)), over: frame.scrollWidth - frame.clientWidth, tab: frame.getAttribute('tabindex'),
    slide: getComputedStyle(fig.querySelector('.fcslide')).display !== 'none', right: Math.round(f.right), screen: document.documentElement.clientWidth,
    cut: [...fig.querySelectorAll('.useg, .uabw, .ukw, .ucn')].filter(x => x.getClientRects().length > 1).map(x => x.textContent),
    name: cls ? (cls.querySelector('.ucn') ? cls.querySelector('.ucn').textContent : null) : undefined,
    nameGap: cls && cls.querySelector('.uhead .uwr') ? cls.querySelector('.uhead .uwr').getAttribute('role') + ': ' + cls.querySelector('.uhead .uwr').getAttribute('aria-label') : '',
    parts: cls ? partsOf(cls) : [],
    line: fig.querySelector('.uline') ? lineOf(fig.querySelector('.uline')) : undefined,
    objects: [...fig.querySelectorAll('.uobj')].map(boxOf),
    names: tags.map(t => t.textContent), namesLabel: pic ? pic.querySelector('.untags').getAttribute('role') + ': ' + pic.querySelector('.untags').getAttribute('aria-label') : '',
    arrows: pic ? [...pic.querySelectorAll('.ua-line')].map(l => {
      const i = Number(l.getAttribute('data-from')), j = Number(l.getAttribute('data-to')), t = tags[i].getBoundingClientRect(), o = objs[j].getBoundingClientRect();
      const tip = l.nextElementSibling.getAttribute('points').split(' ').map(Number);
      const x0 = Number(l.getAttribute('x1')) + b.left, y0 = Number(l.getAttribute('y1')) + b.top, x1 = tip[0] + b.left, y1 = tip[1] + b.top;
      return { from: i, to: j, starts: x0 >= t.right && x0 <= t.right + 8 && y0 >= t.top && y0 <= t.bottom, ends: x1 <= o.left && x1 >= o.left - 6 && y1 >= o.top && y1 <= o.bottom, long: Math.round(x1 - x0) };
    }) : [],
    words: pic ? [...pic.querySelectorAll('.uwords li')].map(li => li.textContent) : [], wordsHidden: pic ? pic.querySelector('.uwords').classList.contains('vh') : true,
  };
});
// a picture of the data against what the page shows
function umlSame(it, g, where) {
  const no = say => { throw new Error(where + ': ' + say); };
  const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', listOf = part => typeof part === 'number' ? Array(part).fill(null) : part;
  if (!g) no('it is not drawn');
  if (g.kind !== it.k) no('drawn as "' + g.kind + '", not as "' + it.k + '"');
  if (g.cap !== (it.cap || '')) no('labelled "' + g.cap + '", not "' + (it.cap || '') + '"');
  if (g.role !== 'group' || g.label !== (it.cap ? it.cap + '. ' : '') + UML.label(it)) no('its frame says of itself "' + g.role + ': ' + g.label + '"');
  const member = (m, l, at) => {
    const sign = { '+': ['+', 'plus'], '-': ['\u2212', 'minus'], '#': ['#', 'hash'] }[m.sign];   // a true minus in sight, and the name of each mark for a screen reader
    if (l.sign !== sign[0] || l.said !== 'img: ' + sign[1]) no(at + ' shows the sign "' + l.sign + '" and says "' + l.said + '" for "' + m.sign + '"');
    if (l.text !== m.text) no(at + ' reads "' + l.text + '", not "' + m.text + '"');
    if (l.slant !== !!m.abstract || l.word !== (m.abstract ? '{abstract}' : '')) no(at + (m.abstract ? ' is abstract, and is not slanted with the upright word {abstract} after it' : ' is slanted or carries the word {abstract}, and is not abstract') + ' (' + JSON.stringify([l.slant, l.word]) + ')');
    if (l.under !== m.static || (l.hidden.indexOf('underlined') >= 0) !== m.static) no(at + (m.static ? ' is static, and is not underlined in sight and in words' : ' is underlined, and is not static'));
  };
  const object = (o, b, at, label) => {
    if (b.head !== (o.name == null ? '' : o.name + ' ') + ': ' + o.cls || !b.headUnder) no(at + ' is headed "' + b.head + '"' + (b.headUnder ? '' : ', not underlined'));
    if (b.label !== label) no(at + ' says of itself "' + b.label + '", not "' + label + '"');
    if (b.rows.length !== Math.max(o.rows.length, 1) || (!o.rows.length && !b.rows[0].none)) no(at + ' has ' + b.rows.length + ' rows for ' + o.rows.length);
    o.rows.forEach((r, i) => {
      const l = b.rows[i];
      if (l.text !== r[0] + ' = ' || l.value !== r[1] || (r[1] === null && l.blank !== 'img: blank')) no(at + ', row ' + (i + 1) + ' shows "' + l.text + (l.value === null ? '(a blank that says "' + l.blank + '")' : l.value) + '", not "' + r[0] + ' = ' + (r[1] === null ? '(a blank)' : r[1]) + '"');
      if (l.on !== (o.mark || []).includes(r[0]) || l.on !== (l.hidden.indexOf('marked') >= 0)) no(at + ', row ' + (i + 1) + ': its mark is not as the data says, in sight and in words');
    });
  };
  // a class box: its head (the name, slanted with {abstract} under it for an abstract class, the keyword of an
  // interface above it) and its two parts; a box with its name only has no parts, and says so to a screen reader
  const classBox = (d, o, head, shownParts, at) => {
    const parts = [listOf(d.attrs), listOf(d.ops)];
    if (head.name !== d.name || (d.name === null && head.nameGap !== 'img: the name is left out')) no(at + 'its name shows as ' + JSON.stringify(head.name));
    if (head.slant !== !!d.abstract || head.word !== (d.abstract ? '{abstract}' : '') || (d.abstract && head.below !== true)) no(at + (d.abstract ? 'it is abstract, and its name is not slanted with {abstract} under it' : 'its name is slanted or carries {abstract}, and it is not abstract') + ' (' + JSON.stringify([head.slant, head.word, head.below]) + ')');
    if (head.keyword !== (d.keyword ? '\u00ab' + d.keyword + '\u00bb' : '') || (d.keyword && head.above !== true)) no(at + 'its keyword shows as ' + JSON.stringify(head.keyword) + (d.keyword ? ', and it is to stand above the name' : ''));
    if (head.bare !== !!d.bare || (head.bareSaid.indexOf('the name only') >= 0) !== !!d.bare) no(at + (d.bare ? 'it is to show its name only, in sight and in words' : 'it shows as a box with its name only'));
    if (d.bare) { if (shownParts.length) no(at + 'a box with its name only shows ' + shownParts.length + ' parts'); return; }
    if (shownParts.length !== 2 || shownParts[0].label !== 'list: Attributes' || shownParts[1].label !== 'list: Methods') no(at + 'its two parts say of themselves ' + JSON.stringify(shownParts.map(x => x.label)));
    parts.forEach((list, pi) => {
      const shown = shownParts[pi].lines;
      if (shown.length !== Math.max(list.length, 1) || (!list.length && !shown[0].none)) no(at + 'part ' + (pi + 1) + ' has ' + shown.length + ' lines for ' + list.length);
      list.forEach((m, i) => {
        const key = 'ao'[pi] + (i + 1), l = shown[i], la = at + 'line ' + key, gap = !m || (o.hide || []).includes(key);
        if (l.letter !== (o.letters ? LETTERS[(pi ? parts[0].length : 0) + i] : '')) no(la + ' has the letter "' + l.letter + '"');
        if (l.gap !== gap || (gap && (l.text !== null || l.blank !== 'img: a line that is left out'))) no(la + (gap ? ' is not left out' : ' is left out'));
        if (!gap) member(m, l, la);
        if (l.on !== (o.mark || []).includes(key) || l.on !== (l.hidden.indexOf('marked') >= 0)) no(la + ': its mark is not as the data says, in sight and in words');
      });
    });
  };
  if (it.k === 'class') {
    classBox(it.d, it, g.head, g.parts, '');
  } else if (it.k === 'diagram') {
    const d = g.diagram, drawn = (it.links || []).filter(l => l.draw !== 'none');
    if (!d) no('no diagram of several classes is drawn');
    if (JSON.stringify(d.rows.map(r => r.map(b => b.key))) !== JSON.stringify(it.rows)) no('its rows hold ' + JSON.stringify(d.rows.map(r => r.map(b => b.key))) + ', not ' + JSON.stringify(it.rows));
    d.rows.forEach(r => r.forEach(b => {
      const box = it.boxes[b.key], said = 'group: ' + (box.name === null ? 'The box without a name' : 'Class ' + box.name);
      if (b.said !== said) no('the box ' + b.key + ' says of itself "' + b.said + '", not "' + said + '"');
      classBox(box, (it.opts || {})[b.key] || {}, b, b.parts, 'box ' + b.key + ': ');
    }));
    if (d.hidden !== 'true') no('the lines are not hidden from a screen reader, which has them in words');
    if (!d.drawn && drawn.length) no('its lines are not laid');
    if (d.links.length !== drawn.length) no(d.links.length + ' lines drawn for ' + drawn.length);
    drawn.forEach((l, i) => {
      const s = d.links[i], at = 'line ' + (i + 1) + ' (' + l.from + ' to ' + l.to + ')', marked = (l.draw || 'all') === 'all', m = l.mult || [null, null];
      if (s.kind !== l.kind || s.from !== l.from || s.to !== l.to) no(at + ' is drawn as ' + JSON.stringify([s.kind, s.from, s.to]));
      const want = { tri: marked && (l.kind === 'inherits' || l.kind === 'implements'), dia: marked && (l.kind === 'aggregation' || l.kind === 'composition'), full: marked && l.kind === 'composition',
        open: marked && (l.kind === 'uses' || (l.kind === 'association' && l.arrow === true)), dash: l.kind === 'implements' || l.kind === 'uses' };
      const got = { tri: !!s.tri, dia: !!s.dia, full: s.full, open: !!s.open, dash: s.dash };
      if (JSON.stringify(got) !== JSON.stringify(want)) no(at + ', ' + l.kind + (marked ? '' : ' with its mark left out') + ': its marks are ' + JSON.stringify(got) + ', not ' + JSON.stringify(want));
      if ((s.tri && s.triFill !== 'none') || (s.open && s.openFill !== 'none')) no(at + ': a hollow mark is filled');
      const words = [['from', m[0]], ['to', m[1]], ['label', l.label == null ? null : l.label]].filter(x => x[1] !== null && x[1] !== undefined);
      if (JSON.stringify(s.words.map(w => [w.at, w.text])) !== JSON.stringify(words)) no(at + ': its words are ' + JSON.stringify(s.words.map(w => [w.at, w.text])) + ', not ' + JSON.stringify(words));
    });
    if (!d.fold || d.fold.summary !== (it.cap && !LONG_CAP.test(it.cap) ? it.cap + ' in words' : 'The diagram in words') || !d.fold.after) no('the fold with the diagram in words is missing, or is not headed as its label asks: ' + JSON.stringify(d.fold && d.fold.summary));
    if (JSON.stringify(d.fold.lines) !== JSON.stringify(UML.inWords(it))) no('the diagram in words reads ' + JSON.stringify(d.fold.lines) + ', not ' + JSON.stringify(UML.inWords(it)));
    if (d.fold.lines.length !== it.rows.length + drawn.length) no('the diagram in words has ' + d.fold.lines.length + ' sentences for ' + it.rows.length + ' rows and ' + drawn.length + ' lines');
  } else if (it.k === 'object') {
    if (g.objects.length !== 1) no(g.objects.length + ' objects drawn');
    object(it, g.objects[0], 'the object', '');
  } else if (it.k === 'names') {
    if (JSON.stringify(g.names) !== JSON.stringify(it.names) || g.namesLabel !== 'list: Names') no('its names show as ' + JSON.stringify(g.names));
    if (g.objects.length !== it.objects.length) no(g.objects.length + ' objects drawn for ' + it.objects.length);
    it.objects.forEach((o, i) => object(o, g.objects[i], 'object ' + (i + 1), 'Object ' + (i + 1) + ': ' + (o.name == null ? 'an object of class ' + o.cls : 'the object ' + o.name + ' of class ' + o.cls)));
    const want = it.to.map((j, i) => [i, j]).filter(x => x[1] !== null);
    if (JSON.stringify(g.arrows.map(a => [a.from, a.to])) !== JSON.stringify(want)) no('its arrows run ' + JSON.stringify(g.arrows.map(a => [a.from, a.to])) + ', not ' + JSON.stringify(want));
    if (JSON.stringify(g.words) !== JSON.stringify(UML.inWords(it)) || !g.wordsHidden) no('its arrows in words are ' + JSON.stringify(g.words) + (g.wordsHidden ? '' : ', and they show beside the arrows'));
  } else {
    member(it.m, g.line, 'the line');
  }
}
// The words of a picture are never under 12 px, and its frame never reaches past the screen. No piece of a line is cut
// in two. A picture that does not fit slides in its frame: then the keyboard can reach the frame and a line under it
// says so. One that fits has neither. Every arrow runs from its name to its object
// The lines of a diagram of several classes, from where they lie on the screen. Each part of a line is level or
// upright. A line starts on the edge of its first box and ends on the edge of its second: a diamond has its tip on
// the first (the whole), a triangle or an open arrowhead its tip on the second, and the line itself ends where a
// triangle or a diamond begins, since a hollow mark is not filled. No part of a line passes through a box. The words
// of a line stand inside the picture, clear of every box, every line and every other word.
function umlLaid(g, where) {
  const d = g.diagram, no = say => { throw new Error(where + ': ' + say); };
  const boxes = {}, near = (a, b, by) => Math.abs(a - b) <= (by || 0.8), same = (p, q) => near(p[0], q[0]) && near(p[1], q[1]);
  d.rows.forEach(r => r.forEach(b => { boxes[b.key] = b.rect; }));
  // on the edge of a box: on one of its four sides, give or take the thickness of the edge
  const onEdge = (p, r) => p[0] >= r[0] - 1.6 && p[0] <= r[2] + 1.6 && p[1] >= r[1] - 1.6 && p[1] <= r[3] + 1.6 && (near(p[0], r[0], 1.6) || near(p[0], r[2], 1.6) || near(p[1], r[1], 1.6) || near(p[1], r[3], 1.6));
  // does the part from p to q (level or upright) pass through the rectangle r, made smaller by "by" on every side?
  const through = (p, q, r, by) => Math.max(p[0], q[0]) > r[0] + by && Math.min(p[0], q[0]) < r[2] - by && Math.max(p[1], q[1]) > r[1] + by && Math.min(p[1], q[1]) < r[3] - by;
  const meet = (a, b) => a[0] < b[2] - 0.5 && b[0] < a[2] - 0.5 && a[1] < b[3] - 0.5 && b[1] < a[3] - 0.5;
  const long = (p, q) => Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]);
  if (d.svg && (!near(d.svg[0], d.box[0], 1) || !near(d.svg[1], d.box[1], 1) || d.svg[2] < d.box[2] - 1.5 || d.svg[3] < d.box[3] - 1.5)) no('the sheet of its lines does not cover the picture: ' + JSON.stringify([d.svg, d.box].map(r => r.map(Math.round))));
  const parts = [], words = [];
  d.links.forEach((l, i) => {
    const at = 'line ' + (i + 1) + ' (' + l.from + ' to ' + l.to + ')', pts = l.line, n = pts.length, a = boxes[l.from], b = boxes[l.to];
    if (!a || !b) no(at + ' joins a box that is not drawn');
    if (!(l.stroke >= 1.2)) no(at + ' is ' + l.stroke + ' px thick');
    for (let k = 1; k < n; k++) {
      if (!near(pts[k][0], pts[k - 1][0], 0.3) && !near(pts[k][1], pts[k - 1][1], 0.3)) no(at + ': a part of it is neither level nor upright: ' + JSON.stringify([pts[k - 1], pts[k]]));
      parts.push([pts[k - 1], pts[k], at]);
    }
    const start = l.dia ? l.dia[0] : pts[0], end = l.tri ? l.tri[0] : l.open ? l.open[1] : pts[n - 1];
    if (!onEdge(start, a)) no(at + ' does not start on the edge of ' + l.from + ': ' + JSON.stringify([start.map(Math.round), a.map(Math.round)]));
    if (!onEdge(end, b)) no(at + ' does not end on the edge of ' + l.to + ': ' + JSON.stringify([end.map(Math.round), b.map(Math.round)]));
    if (l.dia) {
      if (!same(l.dia[2], pts[0])) no(at + ': the line does not begin where its diamond ends');
      if (!(long(l.dia[0], l.dia[2]) >= 12) || !(long(l.dia[1], l.dia[3]) >= 6)) no(at + ': its diamond is too small to tell from a dot');
    }
    if (l.tri) {
      const base = [(l.tri[1][0] + l.tri[2][0]) / 2, (l.tri[1][1] + l.tri[2][1]) / 2];
      if (!same(base, pts[n - 1])) no(at + ': the line does not end at the base of its triangle');
      if (!(long(base, l.tri[0]) >= 9) || !(long(l.tri[1], l.tri[2]) >= 9)) no(at + ': its triangle is too small to tell from an arrowhead');
    }
    if (l.open && (!same(l.open[1], pts[n - 1]) || !(long(l.open[0], l.open[2]) >= 6))) no(at + ': its open arrowhead does not sit on the end of the line, or is too small');
    if (!(pts.slice(1).reduce((sum, q, k) => sum + long(pts[k], q), 0) >= 8)) no(at + ': less than 8 px of the line itself is in sight, between its boxes and its marks');
    l.words.forEach(w => { if (!(w.px >= 12)) no(at + ': its word "' + w.text + '" is ' + w.px + ' px high'); words.push([w, at]); });
  });
  parts.forEach(([p, q, at]) => Object.keys(boxes).forEach(key => { if (through(p, q, boxes[key], 1.2)) no(at + ' passes through the box ' + key); }));
  words.forEach(([w, at], i) => {
    const r = w.rect;
    if (r[0] < d.box[0] - 1 || r[2] > d.box[2] + 1 || r[1] < d.box[1] - 1 || r[3] > d.box[3] + 1) no(at + ': its word "' + w.text + '" stands outside the picture');
    Object.keys(boxes).forEach(key => { if (meet(r, boxes[key])) no(at + ': its word "' + w.text + '" stands on the box ' + key); });
    parts.forEach(([p, q, line]) => { if (through(p, q, r, 0.5)) no(at + ': its word "' + w.text + '" is crossed by ' + line); });
    words.slice(i + 1).forEach(([v, other]) => { if (meet(r, v.rect)) no(at + ': its word "' + w.text + '" stands on the word "' + v.text + '" of ' + other); });
  });
}
function umlFits(g, where) {
  if (g.diagram) umlLaid(g, where);
  if (!(g.least >= 12)) throw new Error(where + ': its smallest words are ' + g.least + ' px high');
  if (g.right > g.screen + 1) throw new Error(where + ': its frame reaches ' + g.right + ' px on a screen of ' + g.screen + ' px');
  if (g.cut.length) throw new Error(where + ': a piece of a line is cut in two: ' + g.cut.join(' · '));
  const slides = g.over > 1;
  if (slides !== (g.tab === '0') || slides !== g.slide) throw new Error(where + ': the picture ' + (slides ? 'slides' : 'fits') + ' in its frame, but the frame ' + (g.tab === '0' ? 'can' : 'cannot') + ' be reached with the keyboard and the line about sliding ' + (g.slide ? 'shows' : 'does not show'));
  g.arrows.forEach(a => { if (!a.starts || !a.ends || a.long < 20) throw new Error(where + ': the arrow of name ' + (a.from + 1) + ' does not run from its name to object ' + (a.to + 1) + ' (' + JSON.stringify(a) + ')'); });
  return slides;
}
// every picture that a marked item shows in its model answers, against the data
async function umlsMarked(page, items, name) {
  let n = 0;
  for (const [id, item] of items) {
    const want = [].concat(...item.parts.map(p => [].concat(...(p.show || []).filter(b => b.t === 'uml').map(b => b.items))));
    if (!want.length) continue;
    const got = await page.evaluate(UML_SHOWN, sel(id));
    if (got.length !== want.length) throw new Error(name + ' ' + id + ': ' + got.length + ' class diagrams drawn for ' + want.length);
    want.forEach((it, i) => { umlSame(it, got[i], name + ' ' + id + ', class diagram ' + (i + 1)); umlFits(got[i], name + ' ' + id + ', class diagram ' + (i + 1)); });
    n += want.length;
  }
  return n;
}
// a frame that slides can be slid with the keyboard alone, and at its end the picture's last column is in view
async function umlSlides(page, where) {
  const frames = page.locator('.um1.slides .umpic');
  const n = await frames.count();
  for (let i = 0; i < n; i++) {
    const frame = frames.nth(i);
    await frame.focus();
    for (let k = 0; k < 4; k++) await page.keyboard.press('ArrowRight');
    await page.waitForTimeout(250);
    const moved = await frame.evaluate(f => f.scrollLeft);
    if (!(moved > 0)) throw new Error(where + ': picture ' + (i + 1) + ' that slides does not move with the arrow keys');
    const far = await frame.evaluate(f => { f.scrollLeft = f.scrollWidth; const c = f.firstElementChild.getBoundingClientRect(), b = f.getBoundingClientRect(); const out = [Math.round(c.right), Math.round(b.right)]; f.scrollLeft = 0; return out; });
    if (far[0] > far[1] + 1) throw new Error(where + ': at the end of the slide the picture still runs ' + (far[0] - far[1]) + ' px past its frame');
  }
  return n;
}

// ---------- circuits, truth tables, Karnaugh maps and human gates (site/gates.js) ----------
// what each picture shows: its words, how many marks of each kind, the size of its words, and how it sits in its frame
const LOGIC_SHOWN = where => [...document.querySelectorAll(where + ' .g1')].map(fig => {
  const frame = fig.querySelector('.fcpic'), svg = frame.querySelector('svg'), slide = fig.querySelector('.fcslide'), n = c => frame.querySelectorAll(c).length;
  const px = svg ? svg.getBoundingClientRect().width / svg.viewBox.baseVal.width : 1, box = svg && svg.viewBox.baseVal;
  const texts = svg ? [...svg.querySelectorAll('text')].map(t => t.textContent) : [];
  const out = svg ? [...svg.querySelectorAll('text, rect, circle, path, line')].filter(e => { const b = e.getBBox(), up = e.closest('g[transform]') ? e.closest('g[transform]').transform.baseVal[0].matrix.f : 0; return b.x < -0.35 || b.y + up < -0.35 || b.x + b.width > box.width + 0.35 || b.y + up + b.height > box.height + 0.35; }).map(e => e.getAttribute('class') + ' ' + (e.textContent || '')) : [];
  return { table: !svg, texts, out, heads: [...frame.querySelectorAll('th')].map(t => t.firstChild.textContent), cells: [...frame.querySelectorAll('tbody tr')].map(r => [...r.children].map(c => c.classList.contains('gap') ? '' : c.textContent)), marked: n('tr.on'),
    wires: n('.g-wire'), live: n('.g-wire.on'), bodies: n('.g-body'), none: n('.g-none'), dots: n('.g-dot'), ones: n('.g-v1'), zeros: n('.g-v0'), ask: n('.g-ask'), cuts: n('.g-cut'), groups: new Set([...frame.querySelectorAll('.g-group')].map(e => e.getAttribute('class'))).size, up: n('.g-up'), down: n('.g-down'), looks: n('.g-look'),
    least: svg ? Math.min(...[...svg.querySelectorAll('text')].map(t => parseFloat(t.getAttribute('font-size')) * px)) : Math.min(...[...frame.querySelectorAll('th, td, small')].map(t => parseFloat(getComputedStyle(t).fontSize))),
    frame: frame.clientWidth, needs: frame.scrollWidth, slides: fig.classList.contains('slides'), says: slide && getComputedStyle(slide).display !== 'none', tab: frame.tabIndex, role: svg ? svg.getAttribute('role') : 'table', name: (svg || frame).getAttribute('aria-label') || '', words: [...fig.querySelectorAll('.fcwords li')].map(l => l.textContent) };
});
// a picture that is wider than its frame slides, can be reached with the keyboard and says so; its words are 9 px or more
function logicFits(g, where) {
  const wide = g.needs > g.frame + 1;
  if (wide !== g.slides || wide !== g.says || (wide && g.tab !== 0)) throw new Error(where + ': ' + (wide ? 'it is wider than its frame (' + g.needs + ' px in ' + g.frame + ') and does not slide' : 'it fits its frame and says that it slides'));
  if (g.least < 8.95) throw new Error(where + ': its smallest words are ' + g.least.toFixed(1) + ' px');
  if (g.out.length) throw new Error(where + ': cut off at the edge: ' + g.out.join(' · '));
  if (!g.table && (g.role !== 'img' || !g.name || !g.words.length)) throw new Error(where + ': the picture has no name, or is not given in words');
  return wide;
}
// a picture against its data
function logicSame(it, g, where) {
  const no = what => { throw new Error(where + ': ' + what + ': ' + JSON.stringify({ texts: g.texts, wires: g.wires, bodies: g.bodies, ones: g.ones, zeros: g.zeros, ask: g.ask }).slice(0, 500)); };
  const times = (list, x) => list.filter(y => y === x).length, size = o => Object.keys(o || {}).length;
  if (it.p !== 'truth' && JSON.stringify(g.words) !== JSON.stringify(GATES.inWords(it))) no('the words under the picture are not those of its data');
  if (it.p === 'circuit') {
    const p = GATES.place(it), of = s => it.values && s in it.values ? it.values[s] : it.values && Object.keys(it.out).filter(q => it.out[q] === s && q in it.values).map(q => it.values[q])[0], wires = Object.keys(p.wires);
    const asked = s => (it.ask || []).some(w => w === s || it.out[w] === s), cut = s => s in (it.broken || {}), chip = wires.filter(s => of(s) != null && !asked(s) && !cut(s));
    it.in.concat(Object.keys(it.out)).forEach(v => { if (!times(g.texts, v)) no('the letter ' + v + ' is missing'); });
    Object.values(it.names || {}).concat(Object.values(it.hide || {}).filter(Boolean)).forEach(v => { if (!times(g.texts, v)) no('the letter ' + v + ' is missing'); });
    if (g.wires !== wires.reduce((n, s) => n + p.wires[s].length, 0) || g.dots !== p.dots.length) no('the wires or the dots');
    if (g.live !== (it.live ? wires.filter(s => of(s) === 1).reduce((n, s) => n + p.wires[s].length, 0) : 0)) no('the wires that carry a 1');
    if (g.ones !== chip.filter(s => of(s) === 1).length || g.zeros !== chip.filter(s => of(s) === 0).length) no('the values on the wires');
    if (g.ask !== wires.filter(s => asked(s) || cut(s)).length || g.cuts !== 2 * size(it.broken)) no('the boxes to fill in, or the broken wires');
    if (g.none !== Object.values(it.hide || {}).filter(x => x === '').length) no('the gates left out');
    const shown = Object.keys(it.g).filter(n => !(n in (it.hide || {}))), round = shown.filter(n => /^N|^XN/.test(it.g[n][0])).length;
    if (g.bodies !== shown.length + round + size(it.hide)) no('the shapes of the gates');
    if (it.named) shown.forEach(n => { if (times(g.texts, it.g[n][0]) !== shown.filter(m => it.g[m][0] === it.g[n][0]).length) no('the names in the gates'); });
  } else if (it.p === 'map') {
    const all = [].concat(...it.cells), digits = g.texts.filter(t => /^[01]$/.test(t));
    if (!it.blank && !it.numbers && !(it.groups || []).length && digits.length !== all.length + it.rows.concat(it.cols).filter(l => l.length === 1).length) no('the cells');
    if (g.groups !== (it.groups || []).length) no('the groups');
    if (it.numbers) all.forEach(c => { if (!times(g.texts, String(c[0]))) no('the numbers of the rows'); });
    if (JSON.stringify(g.texts.slice(0, 2 + it.cols.length + it.rows.length)) !== JSON.stringify([it.side.join(''), it.top.join('')].concat(it.cols, it.rows))) no('the labels');
  } else if (it.p === 'truth') {
    const heads = it.in.concat(it.cols), gap = (r, i) => (i >= it.in.length && (it.blank === 'all' || (it.blank || []).includes(heads[i]))) || (it.cells || []).some(c => c[0] === r && c[1] === heads[i]);
    if (JSON.stringify(g.heads) !== JSON.stringify(it.split === 2 ? heads.concat(heads) : heads)) no('the heads');
    if (JSON.stringify(g.cells) !== JSON.stringify(it.rows.map((r, j) => r.map((v, i) => gap(j, i) ? '' : String(v))))) no('the cells');
    if (g.marked !== (it.mark || []).length) no('the marked rows');
  } else if (it.p === 'players') {
    if (g.up !== it.row.filter(q => q.flag === 1).length || g.down !== it.row.filter(q => q.flag === 0).length || g.ask !== it.row.filter(q => q.flag == null).length) no('the flags');
    if (g.looks !== it.row.reduce((n, q) => n + (q.sees || []).length, 0)) no('who watches whom');
    it.row.forEach(q => { if (!times(g.texts, q.name) || (q.card && !times(g.texts, q.card))) no('the player ' + q.name); });
  } else if (it.p === 'gate') {
    if (g.bodies !== (/^N|^XN/.test(it.kind) ? 2 : 1) || g.ones + g.zeros !== size(it.values) || (it.named ? !times(g.texts, it.kind) : times(g.texts, it.kind))) no('the gate');
  }
}

// ---------- maps of networks, ladders, labels, bits and letterboxes (site/network.js) ----------
// what each picture shows: its words and where they stand in mm, how many marks of each kind, and how it sits in its frame
// (with a second word in a list, the same for the pictures of another script: ['#q4', '.a1']). Of two forms of one picture the
// page shows one: that one is looked at, and "forms" says how many there are and how many are seen
const NETWORK_SHOWN = where => [...document.querySelectorAll([].concat(where)[0] + ' ' + ([].concat(where)[1] || '.n1'))].map(fig => {
  const frame = fig.querySelector('.fcpic'), forms = [...frame.querySelectorAll('svg')], seen = forms.filter(s => s.getClientRects().length), svg = seen[0] || forms[0], slide = fig.querySelector('.fcslide'), box = svg.viewBox.baseVal, all = svg.getBoundingClientRect(), px = all.width / box.width;
  const mm = e => { const b = e.getBoundingClientRect(); return [(b.left - all.left) / px, (b.top - all.top) / px, (b.right - all.left) / px, (b.bottom - all.top) / px]; };
  const marks = [...svg.querySelectorAll('text, rect, circle, path, line')].filter(e => !e.closest('defs')), texts = marks.filter(e => e.tagName === 'text'), count = {};
  marks.forEach(e => e.getAttribute('class').split(' ').forEach((c, i, l) => { const k = i ? l[0] + '.' + c : c; count[k] = (count[k] || 0) + 1; }));
  // the room of a word: its width, and the height of its capitals. Words along an arrow are turned, and the script itself keeps them clear
  const rooms = texts.filter(t => !t.hasAttribute('transform')).map(t => { const b = mm(t), size = +t.getAttribute('font-size'), y = +t.getAttribute('y') - box.y; return [t.textContent, b[0], y - 0.69 * size, b[2], y]; }), met = [];
  rooms.forEach((a, i) => rooms.slice(i + 1).forEach(b => { if (a[1] + 0.15 < b[3] && b[1] + 0.15 < a[3] && a[2] + 0.1 < b[4] && b[2] + 0.1 < a[4]) met.push(a[0] + ' on ' + b[0]); }));
  return { tall: svg.classList.contains('tall'), forms: [forms.length, seen.length], texts: texts.map(t => t.textContent), count, met, out: marks.filter(e => { const b = mm(e); return b[0] < -0.3 || b[1] < -0.3 || b[2] > box.width + 0.3 || b[3] > box.height + 0.3; }).map(e => e.getAttribute('class') + ' ' + e.textContent), table: false,
    least: Math.min(99, ...texts.map(t => parseFloat(t.getAttribute('font-size')) * px)), size: [box.width, box.height], frame: frame.clientWidth, needs: frame.scrollWidth, slides: fig.classList.contains('slides'), says: getComputedStyle(slide).display !== 'none', tab: frame.tabIndex,
    role: svg.getAttribute('role'), name: svg.getAttribute('aria-label') || '', words: [...fig.querySelectorAll('.fcwords li')].map(l => l.textContent) };
});
// a picture against its data
function networkSame(it, g, where) {
  const no = what => { throw new Error(where + ': ' + what + ': ' + JSON.stringify({ texts: g.texts, count: g.count }).slice(0, 700)); };
  const n = c => g.count[c] || 0, is = (c, want, what) => { if (n(c) !== want) no(what + ', ' + n(c) + ' in place of ' + want); }, list = v => v == null || v === false ? [] : Array.isArray(v) ? v : [v], asks = (o, w) => list(o.ask).includes(w);
  const sum = (a, f) => a.reduce((t, x) => t + f(x), 0), left = g.texts.slice(), take = (x, what) => { const i = left.indexOf(String(x)); if (i < 0) no(what + ' "' + x + '" is missing'); left.splice(i, 1); };
  if (JSON.stringify(g.words) !== JSON.stringify(NETWORK.inWords(it))) no('the words under the picture are not those of its data');
  if (JSON.stringify(g.forms) !== (it.p === 'checks' ? '[2,1]' : '[1,1]')) no('the forms of the picture, and those that are seen (' + g.forms + ')');
  if ((it.p === 'medium' ? [42, 13] : g.tall ? NETWORK.upright(it) : NETWORK.size(it)).some((v, i) => Math.abs(v + 0.8 - g.size[i]) > 0.06)) no('its size');   // a medium is drawn on one field, and made larger or smaller as a whole
  if (g.met.length) no('words lie on each other (' + g.met.join(', ') + ')');
  if (it.p === 'net') {
    const nodes = Object.values(it.nodes), links = (it.links || []).filter(l => !l.hide), zones = it.zones || [];
    nodes.forEach(x => { ['name', 'sub', 'in', 'mark'].forEach(k => { if (x[k] != null && x[k] !== '') take(x[k], 'the word'); }); });
    links.forEach(l => { if ('mark' in l) take(l.mark, 'the letter'); if (l.say != null && l.say !== '') take(l.say, 'the word on a line'); });
    zones.forEach(z => { if (z.name) take(z.name, 'the name of a frame'); });
    is('n-wire', links.filter(l => l.kind !== 'tunnel').length, 'the lines'); is('n-pipe.mid', links.filter(l => l.kind === 'tunnel').length, 'the tunnels'); is('n-wire.radio', links.filter(l => l.kind === 'radio').length, 'the dashed lines'); is('n-wire.on', links.filter(l => l.on && l.kind !== 'tunnel').length, 'the thick lines');
    is('n-head', sum(links, l => l.arrow === 'both' ? 2 : l.arrow ? 1 : 0), 'the arrowheads'); is('n-cross', links.filter(l => l.cut).length + 2 * nodes.filter(x => x.off).length, 'the crosses'); is('n-round', nodes.filter(x => x.on).length, 'the thick lines round a node');
    is('n-ring', nodes.concat(links).filter(x => 'mark' in x).length, 'the letters in circles'); is('n-ask', links.filter(l => l.ask === true).length + nodes.filter(x => asks(x, 'in') && !['dot', 'blank'].includes(x.kind || 'dot')).length, 'the boxes to fill in');
    is('n-rule', sum(nodes, x => asks(x, 'name') + asks(x, 'sub')), 'the lines to write on'); is('n-zone', zones.length, 'the frames'); is('n-zone.other', zones.filter(z => z.kind === 'other').length, 'the dashed frames'); is('n-dot', nodes.filter(x => ['dot', 'blank'].includes(x.kind || 'dot')).length, 'the circles');
  } else if (it.p === 'ladder') {
    const last = it.who.length - 1, sent = it.steps.filter(s => 'from' in s && !s.hide), ways = s => s.to === 'all' && s.from > 0 && s.from < last ? 2 : 1, notes = it.steps.filter(s => 'wait' in s || 'note' in s);
    it.who.forEach(w => { if (typeof w === 'string' || w.name) take(w.name || w, 'the name'); if (w.in != null) take(w.in, 'the word'); });
    it.steps.filter(s => !s.hide).forEach(s => { if (s.say) take(s.say, 'the words'); if ('mark' in s) take(s.mark, 'the letter'); });
    (it.clock || []).forEach(c => take(c[1], 'the time'));
    is('n-stem', it.who.length, 'the upright lines'); is('n-arrow', sum(sent, s => ways(s) * (s.kind === 'sealed' ? 2 : 1)), 'the arrows'); is('n-arrow.tick', sum(sent.filter(s => s.kind === 'tick'), ways), 'the dashed arrows'); is('n-cross', sent.filter(s => s.lost).length, 'the crosses');
    is('n-head', sum(sent, s => s.lost ? 0 : s.to === 'all' ? last : 1), 'the arrowheads'); is('n-brace', it.steps.filter(s => 'wait' in s).length, 'the brackets'); is('n-band', it.steps.filter(s => 'band' in s).length, 'the fields'); is('n-hair', (it.clock || []).length, 'the lines of the clock');
    is('n-ask', sent.concat(notes).filter(s => s.ask === true).length, 'the boxes to fill in'); is('n-dot.open', it.who.filter(w => w.ask === true).length, 'the names left open'); is('n-ring', sent.filter(s => 'mark' in s).length, 'the letters in circles');
  } else if (it.p === 'wrap') {
    const style = it.style || 'nest', k = it.layers.length, tails = it.layers.filter(l => l.tail).length, seen = i => style === 'steps' ? i + 1 : 1;
    it.layers.forEach((l, i) => { for (let j = 0; j < seen(i); j++) { if (l.name) take(l.name, 'the name'); if (l.say) take(l.say, 'the words'); } });
    if (style === 'nest') it.layers.filter(l => l.bytes).forEach(l => take(l.bytes === 1 ? '1 byte' : l.bytes.toLocaleString('en-US') + ' bytes', 'the size'));
    is('n-part', style === 'steps' ? k * (k + 1) / 2 + sum(it.layers, l => l.tail ? it.layers.indexOf(l) + 1 : 0) : k + (style === 'bar' ? tails : 0), 'the parts');
    is('n-tear', style === 'nest' || it.scale ? 0 : 2 * (style === 'steps' ? k : 1), 'the tear'); is('n-rule', sum(it.layers, l => style === 'steps' ? (asks(l, 'name') + asks(l, 'say')) * (it.layers.indexOf(l) + 1) + asks(l, 'bytes') : list(l.ask).length), 'the lines to write on');
  } else if (it.p === 'bits') {
    const p = it.prefix || 0, gap = (r, i) => r.ask === 'all' || (r.ask === 'prefix' && i < p) || (r.ask === 'rest' && i >= p) || (Array.isArray(r.ask) && r.ask.includes(i)), open = r => [...Array(it.n).keys()].filter(i => gap(r, i)).length;
    it.rows.forEach(r => { if (r.name) take(r.name, 'the name'); }); list(it.names).forEach(x => { if (x) take(x, 'the name of a side'); });
    is('n-cell', it.n * it.rows.length, 'the cells'); is('n-cell.open', sum(it.rows, open), 'the empty cells'); is('n-edge', p ? it.rows.length : 0, 'the thick lines'); is('n-shade', sum(it.rows, r => [...Array(p).keys()].filter(i => !gap(r, i)).length), 'the shaded cells');
    is('n-ask', sum(it.rows, r => r['ask-number'] === true ? (it.n === 32 ? 4 : 1) : list(r['ask-number']).length), 'the boxes to fill in'); is('n-weight', it.weights ? it.n : 0, 'the values over the cells');
    const fours = it.n === 32 ? it.rows.filter(r => r.number === true || r['ask-number'] === true || list(r['ask-number']).length) : [];
    is('n-bit', sum(it.rows.filter(r => !r.pen), r => it.n - open(r)) + sum(fours, r => 7 - (r['ask-number'] === true ? 4 : list(r['ask-number']).length)), 'the digits'); is('n-hand', sum(it.rows.filter(r => r.pen), r => it.n - open(r)), 'the digits in pen');
  } else if (it.p === 'minutes') {
    const bars = [].concat(...it.rows.map(r => r.bars || [])), sent = bars.filter(b => b.ask !== true), cells = [].concat(...it.rows.map(r => r.cells || [])).filter(v => v !== null), every = it.every || 1;
    it.rows.forEach(r => { if (r.name) take(r.name, 'the name'); }); sent.forEach(b => { if (b.say) take(b.say, 'the words on a bar'); }); cells.forEach(v => { if (v !== 'ask') take(v, 'the number in a cell'); }); list(it.rule).forEach(r => { if (r[1]) take(r[1], 'the words over a line'); });
    (it.scale ? it.scale.map(p => p[1]) : [...Array(it.to - it.from + 1).keys()].map(i => it.from + i).filter(v => v % every === 0)).forEach(v => take(v, 'the scale')); take(it.unit || 'minute', 'the unit');
    is('n-bar', sent.length + cells.length, 'the bars and the cells'); is('n-bar.on', bars.filter(b => b.on).length, 'the thick bars'); is('n-bar.open', cells.filter(v => v === 'ask').length, 'the empty cells'); is('n-place', bars.length - sent.length, 'the empty places'); is('n-cross', bars.filter(b => b.lost).length, 'the crosses'); is('n-rule.on', list(it.rule).length, 'the upright lines');
  } else if (it.p === 'rounds') {
    // copied here once more, sheet by sheet: true is a sheet with the slip
    let have = Array(it.start || 1).fill(false), sheets = have.length, old = have.length, wrong = 0;
    const open = list(it.ask), number = r => { if (!open.includes(r)) take(have.length, 'the number'); }, words = r => r ? (it.labels || 'round {n}').replace('{n}', r).replace('{t}', r * (it.every || 1)) : it.first || 'at the start';
    take(words(0), 'the words'); number(0);
    for (let r = 1; r <= (it.rounds || 5); r++) {
      const fresh = (it['one-by-one'] ? have.slice(0, 1) : have.slice()).slice(0, it.most ? Math.max(0, it.most - have.length) : undefined);
      list(it.wrong).forEach(w => { if (w[0] === r) fresh[w[1] - 1] = true; });
      old += have.length; have = have.concat(fresh); sheets += have.length; wrong += have.filter(Boolean).length; take(words(r), 'the words'); number(r);
    }
    list(it.legend).forEach(x => take(x, 'the legend'));
    is('n-copy', sheets + list(it.legend).length, 'the copies'); is('n-copy.old', old + (it.legend ? 1 : 0), 'the copies from before'); is('n-cross.rim', wrong, 'the crosses'); is('n-rule', open.length, 'the lines to write on');
  } else if (it.p === 'medium') {
    const want = { copper: { 'n-jacket': 1, 'n-strand.back': 32, 'n-signal': 1 }, fibre: { 'n-jacket': 1, 'n-signal.light': 1, 'n-head': 1 }, radio: { 'n-mast.leg': 2, 'n-signal': 7, 'n-signal.thin': 3, 'n-bricks': 1 } }[it.kind];
    Object.keys(want).forEach(c => is(c, want[c], 'the parts of the picture (' + c + ')'));
  } else if (it.p === 'ports') {
    const cases = [it].concat(list(it.joined)), all = k => sum(cases, c => Array.isArray(c[k]) || typeof c[k] === 'number' ? list(c[k]).length : Object.keys(c[k] || {}).length), names = [].concat(...cases.map(c => (c.groups || []).map(x => x.name).filter(Boolean)));
    cases.forEach(c => { for (let v = 1; v <= c.n; v++) take(v, 'the port'); Object.values(c.mark || {}).forEach(v => take(v, 'the letter')); }); if (it.joined && it.joined.say) take(it.joined.say, 'the words on the cable');
    names.forEach(x => { if (!left.includes(x)) no('the name of the group "' + x + '" is missing'); }); names.forEach(x => { while (left.includes(x)) left.splice(left.indexOf(x), 1); });   // over two pieces of a group the name stands twice
    is('n-case', cases.length, 'the cases'); is('n-port', sum(cases, c => c.n), 'the ports'); is('n-port.on', all('plugs'), 'the ports in use'); is('n-ask', all('ask'), 'the boxes to fill in'); is('n-ring', all('mark'), 'the letters in circles'); is('n-trunk', it.joined ? 1 : 0, 'the cable between them');
    if ((n('n-shade') > 0) !== cases.some(c => (c.groups || []).length > 1)) no('the grounds of the groups');
  } else if (it.p === 'checks') {
    const open = list(it.ask), three = v => v.toLocaleString('en-US'), name = (x, d) => it[x] || d, last = it.gates.length;
    let now = it.start;
    const field = k => { if (!open.includes(k)) now.forEach(v => take(three(v), 'the number in a field')); };
    name('names', ['false', 'honest']).concat(name('ends', ['comes in', 'gets through'])).forEach(x => take(x, 'the word'));
    field('start');
    it.gates.forEach((c, i) => {
      take(c.name, 'the name of a check'); if (c.say) take(c.say, 'the words of a check');
      if (!open.includes(c.name)) c.stops.forEach((v, k) => take(three(v) + ' ' + name('out', ['stopped', 'held back'])[k], 'the words on an arrow'));
      now = c.left || (c.stops ? now.map((v, k) => v - c.stops[k]) : now); field(i + 1 === last ? 'end' : 'left ' + (i + 1));
    });
    is('n-lane', 2 * (last + 1), 'the fields'); is('n-lane.plain', last + 1, 'the plain fields'); is('n-gate', last, 'the checks'); is('n-stem', 2 * last, 'the arrows'); is('n-head', 2 * last, 'the arrowheads'); is('n-ask', 2 * open.length, 'the boxes to fill in');
  } else {
    const edge = v => (it.parts || []).some(q => v === q[0] || v === q[0] + q[1] - 1), all = [...Array(it.n).keys()].map(i => i + (it.first || 0)), how = it.numbers || 'all';
    is('n-cell', it.n, 'the letterboxes'); is('n-cell.on', list(it.mark).length, 'the filled ones'); is('n-part.edge', (it.parts || []).length, 'the thick edges');
    const want = it.small ? [] : all.filter(v => !list(it.ask).includes(v) && (list(it.mark).includes(v) || how === 'all' || (Array.isArray(how) ? how.includes(v) : how === 'ends' && edge(v)))).map(String);
    if (JSON.stringify(g.texts) !== JSON.stringify(want)) no('the numbers');
  }
  if (['net', 'ladder', 'minutes', 'rounds', 'medium', 'ports', 'checks'].includes(it.p) && left.length) no('words that are not in the data: ' + left.join(', '));
}
// every picture of a network that a marked item shows in its model answers, against the data
async function networksMarked(page, items, name) {
  let n = 0;
  for (const [id, item] of items) {
    const want = [].concat(...item.parts.map(p => [].concat(...(p.show || []).filter(b => b.t === 'network').map(b => b.items))));
    if (!want.length) continue;
    const got = await page.evaluate(NETWORK_SHOWN, sel(id));
    if (got.length !== want.length) throw new Error(name + ' ' + id + ': ' + got.length + ' pictures of networks drawn for ' + want.length);
    want.forEach((it, i) => { const where = name + ' ' + id + ', picture of a network ' + (i + 1); networkSame(it, got[i], where); logicFits(got[i], where); });
    n += want.length;
  }
  return n;
}

// ---------- lists, arrays, trees, hash tables and circles (site/adt.js) ----------
const adtShown = (page, where) => page.evaluate(NETWORK_SHOWN, [where, '.a1']);
// a picture against its data: every word once, and as many marks of each kind as the data asks for
function adtSame(it, g, where) {
  const no = what => { throw new Error(where + ': ' + what + ': ' + JSON.stringify({ texts: g.texts, count: g.count }).slice(0, 700)); }, list = v => v == null || v === false ? [] : Array.isArray(v) ? v : [v], sum = (a, f) => a.reduce((t, x) => t + f(x), 0);
  const n = c => g.count[c] || 0, is = (c, want, what) => { if (n(c) !== want) no(what + ', ' + n(c) + ' in place of ' + want); }, r = ADT.reach(it);
  const texts = all => { const want = all.map(String).sort(), got = g.texts.slice().sort(); if (JSON.stringify(got) !== JSON.stringify(want)) no('its words are not those of the data, ' + JSON.stringify(want)); };
  if (JSON.stringify(g.words) !== JSON.stringify(ADT.inWords(it))) no('the words under the picture are not those of its data');
  if (Math.abs(r[2] - r[0] + 0.8 - g.size[0]) > 0.06 || Math.abs(r[3] - r[1] + 0.8 - g.size[1]) > 0.06) no('its size');
  if (g.met.length) no('words lie on each other (' + g.met.join(', ') + ')');
  if (it.p === 'list') {
    const p = it.values ? ADT.chain(it) : it, all = p.boxes, arrows = (p.arrows || []).filter(a => !a.blank), nodes = all.filter(b => (b.kind || 'node') === 'node'), kind = k => all.filter(b => b.kind === k).length, refs = p.cells === 'both' ? ['prev', 'next'] : p.cells ? ['next'] : [];
    texts([].concat(...all.map(b => [b.holds, p.places ? b.place : null, b.note, b.letter])).concat(arrows.map(a => a.step)).filter(x => x != null && x !== ''));
    is('a-box', all.length, 'the boxes'); ['start', 'end', 'block'].forEach(k => is('a-box.' + k, kind(k), 'the boxes of the kind ' + k)); is('a-box.new', all.filter(b => b.new && !b.gone).length, 'the new boxes'); is('a-box.gone', all.filter(b => b.gone).length, 'the boxes that are gone');
    is('a-line', arrows.length, 'the arrows'); is('a-head', arrows.length, 'their heads'); is('a-line.old', arrows.filter(a => a.old).length, 'the old arrows'); is('a-line.strong', arrows.filter(a => a.strong && !a.old).length, 'the thick arrows'); is('a-cross', arrows.filter(a => a.old).length + all.filter(b => b.gone).length, 'the crosses');
    is('a-rule', all.filter(b => b.holds == null).length, 'the lines to write on'); is('a-cut', nodes.length * refs.length, 'the parts of the nodes'); is('a-spot', sum(nodes, b => refs.filter(x => arrows.some(a => a.from === b.id && a.ref === x)).length), 'the spots where arrows start'); is('a-step', arrows.filter(a => a.step != null).length, 'the numbers'); is('a-ring', all.filter(b => b.letter).length, 'the letters in circles');
  } else if (it.p === 'array') {
    const open = (v, i) => v === null || list(it.blank).includes(i), start = 'start' in it ? it.start : 0;
    texts(it.values.filter((v, i) => !open(v, i) && v !== '').concat(start === null ? [] : it.values.map((v, i) => start + i)));
    is('a-box', it.values.length, 'the boxes'); is('a-box.new', list(it.mark).length, 'the thick boxes'); is('a-rule', it.values.filter(open).length, 'the lines to write on'); is('a-line', list(it.moves).length, 'the arrows'); is('a-head', list(it.moves).length, 'their heads');
  } else if (it.p === 'tree') {
    const nodes = it.grow ? ADT.grow(it.grow) : it.nodes, at = ADT.places(it), rows = Math.max(...Object.values(at).map(p => p.row)) + 1, on = (k, l) => list(it[l]).includes(k), sub = nodes.filter(x => x.parent != null);
    texts(nodes.filter(x => !on(x.key, 'blank')).map(x => x.key).concat(Object.values(it.words || {}), Object.values(it.notes || {}), it.heights ? [...Array(rows).keys()] : []));
    is('a-node', nodes.length, 'the nodes'); is('a-link', nodes.length - 1, 'the lines'); is('a-link.gone', sub.filter(x => on(x.key, 'gone')).length, 'the dashed lines'); is('a-link.on', sub.filter(x => !on(x.key, 'gone') && (on(x.key, 'new') || (on(x.key, 'way') && on(x.parent, 'way')))).length, 'the thick lines');
    is('a-node.gone', list(it.gone).length, 'the dashed nodes'); is('a-node.new', nodes.filter(x => on(x.key, 'new') && !on(x.key, 'gone')).length, 'the new nodes'); is('a-row', it.heights ? rows : 0, 'the lines of the rows');
  } else if (it.p === 'slots') {
    const first = it.first || 0, chain = it.kind === 'chain', rows = chain ? Math.max(it.rows || 1, 1, ...it.keys.map(k => k.length)) : 1, asked = it.keys.filter((k, i) => it.ask === 'all' || list(it.ask).includes(i + first)).length, all = [].concat(...it.keys);
    texts(it.keys.map((k, i) => i + first).concat(all, Object.values(it.under || {}), Object.values(it.mark || {})));
    is('a-slot', it.keys.length, 'the slots'); is('a-slot.empty', it.keys.filter(k => !k.length).length - asked, 'the empty slots'); is('a-rule', asked * rows, 'the lines to write on'); is('a-in', chain ? all.length : list(it.new).length, 'the boxes round the keys'); is('a-in.new', list(it.new).length, 'the new keys');
    is('a-line', chain ? sum(it.keys, k => Math.max(0, k.length - 1)) : 0, 'the arrows of the lists'); is('a-head', n('a-line') + n('a-try'), 'the heads of the arrows'); is('a-ring', Object.keys(it.mark || {}).length, 'the letters in circles');
  } else {
    const items = k => list(it[k]), fill = list(it.fill);
    texts(list(it.names).filter(x => x != null).concat(items('first'), items('both'), items('second')));
    is('a-circle', 2, 'the circles'); is('a-part', fill.length, 'the shaded parts'); is('a-rule', sum(Object.values(it.ask || {}), x => x), 'the lines to write on'); is('a-back', sum(fill, k => items(k).length) + (it.inside && fill.includes('both') && list(it.names)[0] != null ? 1 : 0), 'the grounds behind words');
    if (fill.length ? n('a-hatch') < 3 * fill.length : n('a-hatch')) no('the lines across the shaded parts');
  }
}
// the least contrast between the words and lines of these pictures and what was painted last under them
const ADT_CONTRAST = () => {
  const lum = c => { const v = c.match(/[\d.]+/g).map(Number).slice(0, 3).map(x => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }, out = [];
  document.querySelectorAll('.a1 .fcpic').forEach(f => {
    const svg = f.querySelector('svg'), card = getComputedStyle(f).backgroundColor, marks = [...svg.querySelectorAll('text, rect, circle, path, line')], p = svg.createSVGPoint();
    marks.forEach((t, i) => {
      if (t.tagName === 'text') {
        const b = t.getBBox(); p.x = b.x + b.width / 2; p.y = b.y + b.height / 2;
        const under = marks.slice(0, i).filter(e => e.matches('rect, circle, path') && /^rgb/.test(getComputedStyle(e).fill) && e.isPointInFill(p)).pop();
        out.push([ratio(getComputedStyle(t).fill, under ? getComputedStyle(under).fill : card), t.getAttribute('class') + ' ' + t.textContent]);
      } else if (/^rgb/.test(getComputedStyle(t).stroke) && !t.matches('.a-step')) out.push([ratio(getComputedStyle(t).stroke, t.matches('.a-hatch') ? getComputedStyle(svg.querySelector('.a-part')).fill : card), t.getAttribute('class')]);   // a dot with a number has an edge in the colour of the card
    });
  });
  return out.sort((a, b) => a[0] - b[0])[0];
};
// every picture of a list or a tree that a marked item shows in its model answers, against the data
async function adtsMarked(page, items, name) {
  let n = 0;
  for (const [id, item] of items) {
    const want = [].concat(...item.parts.map(p => [].concat(...(p.show || []).filter(b => b.t === 'adt').map(b => b.items))));
    if (!want.length) continue;
    const got = await adtShown(page, sel(id));
    if (got.length !== want.length) throw new Error(name + ' ' + id + ': ' + got.length + ' pictures of lists and trees drawn for ' + want.length);
    want.forEach((it, i) => { const where = name + ' ' + id + ', picture of a list or a tree ' + (i + 1); adtSame(it, got[i], where); logicFits(got[i], where); });
    n += want.length;
  }
  return n;
}

// ---------- neurons, networks, sheets with a window and trays (site/neurons.js) ----------
const nnShown = (page, where) => page.evaluate(NETWORK_SHOWN, [where, '.nn1']);
// a picture against its data: every word once, as many marks of each kind as the data asks for, and nothing where the learner
// is to write. Sums, outputs and maps are worked out here once more
function nnSame(it, g, where) {
  const no = what => { throw new Error(where + ': ' + what + ': ' + JSON.stringify({ texts: g.texts, count: g.count }).slice(0, 700)); }, list = v => v == null || v === false ? [] : Array.isArray(v) ? v : [v], flat = a => [].concat(...a), sum = a => a.reduce((t, x) => t + x, 0), range = n => [...Array(n).keys()];
  const n = c => g.count[c] || 0, is = (c, want, what) => { if (n(c) !== want) no(what + ', ' + n(c) + ' in place of ' + want); }, out = [], put = (...a) => a.forEach(x => { if (x != null && x !== '') out.push(x); }), exact = v => Math.round(v * 1e4) / 1e4, num = v => typeof v === 'number' ? String(exact(v)).replace('-', '\u2212') : v;
  const size = g.tall ? NEURONS.upright(it) : NEURONS.size(it), letters = Object.keys(it.mark || {});
  if (JSON.stringify(g.words) !== JSON.stringify(NEURONS.inWords(it))) no('the words under the picture are not those of its data');
  if (JSON.stringify(g.forms) !== (NEURONS.two(it) ? '[2,1]' : '[1,1]')) no('the forms of the picture, and those that are seen (' + g.forms + ')');
  if (size.some((v, i) => Math.abs(v + 0.8 - g.size[i]) > 0.06)) no('its size');
  if (g.met.length) no('words lie on each other (' + g.met.join(', ') + ')');
  if (it.p === 'layers') {
    const L = it.layers.map(x => typeof x === 'number' ? range(x).map(() => null) : list(x)), N = L.map(x => x.length), last = N.length - 1, one = last === 1 && N[1] === 1, inside = it.inside == null ? one : it.inside;
    const every = k => flat(range(last).map(l => range(N[l + 1]).map(j => k + (l + 2) + '.' + (j + 1)))), into = flat(every('w').map(w => range(N[+w[1] - 2]).map(i => w + '.' + (i + 1))));
    const full = s => s === 'w' ? into : 'bf'.includes(s) ? every(s) : /^sums?$/.test(s) ? every('s') : /^outs?$/.test(s) ? every('o') : 'ih'.includes(s) ? range(N[0]).map(i => s + (i + 1)) : one && /^w\d+$/.test(s) ? ['w2.1.' + s.slice(1)] : [s];
    const ask = flat(list(it.ask).map(full)), print = flat(list(it.print).map(full)), told = {}, open = k => ask.filter(s => s.replace(/[\d.]+/, '') === k).length, at = s => s.slice(1).split('.').map(Number);
    Object.entries(it.told || {}).forEach(([s, v]) => { told[full(s)[0]] = v; });
    const drop = flat(list(it.drop).map(full)), W = l => it.w == null ? null : one && !Array.isArray(it.w[0]) ? [it.w] : N[l + 1] === 1 && !Array.isArray((it.w[l] || [0])[0]) ? [it.w[l]] : it.w[l], B = l => it.b == null ? range(N[l + 1]).map(() => null) : list(one && !Array.isArray(it.b) ? it.b : it.b[l] == null ? range(N[l + 1]).map(() => null) : it.b[l]), F = l => Array.isArray(it.f) ? it.f[l] : it.f;
    const fire = { step: s => s > 0 ? 1 : 0, relu: s => s > 0 ? s : 0, sigmoid: s => Math.round(100 / (1 + Math.exp(-s))) / 100, tanh: s => Math.round(100 * Math.tanh(s)) / 100, line: s => s }, S = [], O = [list(it.at)];
    range(last).forEach(l => { S.push(range(N[l + 1]).map(j => W(l) && W(l)[j] && O[l].length ? exact(sum(W(l)[j].map((w, i) => w * O[l][i])) + (B(l)[j] || 0)) : NaN)); O.push(S[l].map(s => F(l) ? fire[F(l)](s) : NaN)); });
    const weights = into.filter(s => !drop.includes(s) && !ask.includes(s) && it.w != null).map(s => { const [l, j, i] = at(s); return (W(l - 2)[j - 1] || [])[i - 1]; }), bias = every('b').filter(s => ask.includes(s) || B(at(s)[0] - 2)[at(s)[1] - 1] != null), lead = every('o').filter(s => at(s)[0] <= last && (ask.includes(s) || print.includes(s) || s in told)), neurons = sum(N.slice(1)), busy = Math.max(...N.slice(0, last)) > 3;
    put(...weights.map(num), ...list(it.heads), ...L[0], ...L[last], ...list(it.at).map(num), ...bias.map(() => 'bias'), ...bias.filter(s => !ask.includes(s)).map(s => num(B(at(s)[0] - 2)[at(s)[1] - 1])), ...letters);
    if (inside) { put(...every('s').map(() => 'sum')); every('f').forEach(s => { if (!ask.includes(s)) put(F(at(s)[0] - 2)); }); }
    print.concat(Object.keys(told)).forEach(s => { const [l, j] = at(s), v = s in told ? told[s] : s[0] === 's' ? S[l - 2][j - 1] : O[l - 1][j - 1]; if (Number.isNaN(v)) no('the number ' + s + ' cannot be told'); if (s[0] === 'o' || inside) put(num(v)); });
    is('nn-cell', neurons, 'the neurons'); is('nn-half', inside ? neurons : 0, 'their halves'); is('nn-curve', inside ? every('f').filter(s => !ask.includes(s) && F(at(s)[0] - 2)).length : 0, 'the curves'); is('nn-in', N[0] + (inside ? every('o').filter(s => at(s)[0] === last + 1 && (print.includes(s) || s in told)).length : 0), 'the squares');
    is('nn-in.open', open('i'), 'the inputs to fill in'); is('nn-box', open('w') + open('b') + (inside ? open('s') + open('o') : 0), 'the boxes to fill in'); is('nn-rule', open('h') + open('n') + open('head'), 'the lines to write on'); is('nn-ring', letters.length, 'the letters in circles');
    const lines = into.length - drop.length + list(it.add).length, more = bias.length + N[last] + (inside ? lead.length : 0); is('nn-line', lines + more, 'the lines'); is('nn-head', (busy ? 0 : lines) + more, 'the arrowheads');
  } else if (it.p === 'window') {
    const P = it.rows, K = { p: P }, get = (a, r, c) => a[r] === undefined || a[r][c] === undefined ? null : a[r][c], turn = (rows, cols, f) => range(rows).map(r => range(cols).map(c => f(r, c)));
    if (it.filter) {
      const f = it.filter, s = it.step || 1, h = f.length, w = f[0].length; K.f = f;
      K.m = it.map || turn(Math.floor((P.length - h) / s) + 1, Math.floor((P[0].length - w) / s) + 1, (r, c) => { const v = flat(turn(h, w, (i, j) => get(P, r * s + i, c * s + j) === null || f[i][j] === null ? NaN : P[r * s + i][c * s + j] * f[i][j])); return Number.isNaN(sum(v)) ? null : exact(sum(v)); });
      if (it.relu) K.r = K.m.map(r => r.map(v => v === null ? null : v > 0 ? v : 0));
    }
    if (it.pool) {
      const from = K.r || K.m || P, z = it.pool.size || 2, s = it.pool.step || z;
      K.q = turn(Math.floor((from.length - z) / s) + 1, Math.floor((from[0].length - z) / s) + 1, (r, c) => { const v = flat(turn(z, z, (i, j) => from[r * s + i][c * s + j])); return v.includes(null) ? null : it.pool.by === 'average' ? Math.round(100 * sum(v) / v.length) / 100 : v.sort((a, b) => b - a)[0]; });
    }
    if (it.dense != null) K.d = flat(K.q || K.r || K.m || P).map(v => [v]);
    const wins = list(it.window), w0 = wins[0]; if (it.products) K.s = turn(it.filter.length, it.filter[0].length, (i, j) => { const a = P[w0.row - 1 + i][w0.col - 1 + j], b = it.filter[i][j]; return a === null || b === null ? null : exact(a * b); });
    const shown = ['p', 'f', 's', 'm', 'r', 'q', 'd'].filter(k => K[k] && !list(it.hide).includes(k)), ask = list(it.ask), names = Object.assign({ p: 'picture', f: 'filter', s: 'window \u00d7 filter', m: 'map', r: 'after relu', q: 'pooled map', d: 'one column' }, it.names), titles = it.titles == null ? shown.length > 1 || !!it.names : it.titles;
    const open = (k, r, c) => ask.some(a => a === k || a === k + '.r' + (r + 1) || a === k + '.c' + (c + 1) || a === k + '.r' + (r + 1) + 'c' + (c + 1)), look = it.look || 'numbers', cells = flat(shown.map(k => flat(K[k].map((r, i) => r.map((v, j) => ({ k, v, open: open(k, i, j) }))))));
    cells.forEach(x => { if (!x.open && x.v === null) no('a cell of ' + x.k + ' without a number'); if (!x.open && !(x.k === 'p' && look === 'dots')) put(num(x.v)); });
    shown.forEach(k => { if (titles && names[k] != null) put(names[k], it.sizes === false ? null : K[k].length + ' by ' + K[k][0].length); if (it.index) put(...range(K[k].length).map(i => i + 1), ...range(K[k][0].length).map(i => i + 1)); });
    if (shown.includes('s')) put('added up', ask.includes('sum') ? null : num(exact(sum(flat(K.s)))));
    put(it.x, it.y, ...list(it.dense));
    const on = w => (w.of || (!it.filter && it.pool ? 'q' : 'm')) === 'q' ? (it.relu ? 'r' : it.filter ? 'm' : 'p') : 'p', to = w => { const k = w.of || (!it.filter && it.pool ? 'q' : 'm'); return K[k] ? k : null; }, neurons = it.dense == null ? 0 : Array.isArray(it.dense) ? it.dense.length : 1;
    is('nn-sheet', shown.length, 'the sheets'); is('nn-sq', cells.length, 'the cells'); is('nn-sq.open', cells.filter(x => x.open).length, 'the cells to fill in'); is('nn-sq.dark', look === 'numbers' ? 0 : cells.filter(x => x.k === 'p' && !x.open && x.v).length, 'the filled cells'); is('nn-win', sum(wins.map(w => shown.includes(on(w)) + shown.includes(to(w)))), 'the frames'); is('nn-win.two', sum(wins.slice(1).map(w => shown.includes(on(w)) + shown.includes(to(w)))), 'the dashed frames');
    is('nn-loop', list(it.ring).length, 'the rings'); is('nn-box', ask.includes('sum') ? 1 : 0, 'the boxes to fill in'); is('nn-cell', neurons, 'the neurons'); is('nn-rule', list(it.dense).length < neurons ? no('the neurons') : (Array.isArray(it.dense) ? it.dense : []).filter(v => v == null).length, 'the lines to write on');
    is('nn-line', shown.length - 1 + (it.x != null) + (it.y != null) + neurons * K[shown[shown.length - 1]].length * (neurons ? 1 : 0), 'the lines');
  } else {
    const G = it.rows.map(r => Array.isArray(r) ? r : [...r]), all = flat(G), many = c => all.filter(x => x === c).length, ask = list(it.ask), free = many('S') + many('.'), ways = list(it.way).concat(list(it.ways)).map(w => typeof w === 'string' ? w : w.way), grid = (v, f) => v == null ? [] : flat(v.map(r => Array.isArray(r) ? r : [...r].map(x => '. '.includes(x) ? null : x))).filter(x => x !== null);
    put(...range(many('G')).map(() => 'goal'), ...grid(it.values).map(num), ...(it.index ? range(G.length).concat(range(G[0].length)).map(i => i + 1) : []), ...letters);
    is('nn-marble', many('S'), 'the marble'); is('nn-goal', many('G'), 'the goal'); is('nn-hole', many('o'), 'the holes'); is('nn-wall', many('#'), 'the walls'); is('nn-grid', G.length + G[0].length - 2, 'the lines between the squares');
    is('nn-way', ways.length, 'the ways'); is('nn-tip', ways.length, 'their arrowheads'); is('nn-stop', sum(ways.map(w => w.length - 1)), 'their stops'); is('nn-box', sum(ask.map(a => a === 'values' ? free : a[0] === 'r' ? 1 : 0)), 'the boxes to fill in'); is('nn-askring', sum(ask.map(a => a === 'arrows' ? free : /^a\d/.test(a) ? 1 : 0)), 'the rings to fill in');
    is('nn-line.best', grid(it.arrows).length, 'the arrows'); is('nn-ring', letters.length, 'the letters in circles');
  }
  const want = out.map(String).sort(), got = g.texts.slice().sort(); if (JSON.stringify(got) !== JSON.stringify(want)) no('its words are not those of the data, ' + JSON.stringify(want));
}
// the least contrast between the words and lines of these pictures and what was painted last under them
const NN_CONTRAST = () => {
  const lum = c => { const v = c.match(/[\d.]+/g).map(Number).slice(0, 3).map(x => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }, out = [], css = e => getComputedStyle(e);
  document.querySelectorAll('.nn1 .fcpic').forEach(f => {
    const svg = [...f.querySelectorAll('svg')].find(s => s.getClientRects().length), card = css(f).backgroundColor, marks = [...svg.querySelectorAll('text, rect, circle, path, line')], p = svg.createSVGPoint(), wall = svg.querySelector('.nn-wall'), dark = svg.querySelector('.nn-sq.dark');
    marks.forEach((t, i) => {
      const name = t.getAttribute('class');
      if (t.tagName === 'text') {
        const b = t.getBBox(); p.x = b.x + b.width / 2; p.y = b.y + b.height / 2;
        const under = marks.slice(0, i).filter(e => e.matches('rect, circle, path') && /^rgb/.test(css(e).fill) && e.isPointInFill(p)).pop();
        out.push([ratio(css(t).fill, under ? css(under).fill : card), name + ' ' + t.textContent]);
      } else if (/^rgb/.test(css(t).stroke) && !t.matches('.nn-halo')) {
        const on = t.matches('.nn-hatch') ? [css(wall).fill] : t.matches('.pic') ? ['rgb(255, 255, 255)'] : t.matches('.nn-way') && wall ? [card, css(wall).fill] : [card];       // a picture of cells has its own white
        on.forEach(c => out.push([ratio(css(t).stroke, c) * (t.matches('.nn-sq.pic') ? 1.5 : 1), name]));             // the thin lines between its cells are no words: 3 to 1, on white and on a filled cell
        if (t.matches('.nn-sq.pic') && dark) out.push([1.5 * ratio(css(t).stroke, css(dark).fill), name + ' on a filled cell']);
      }
    });
  });
  return out.sort((a, b) => a[0] - b[0])[0];
};
// every picture of a neuron, a sheet or a tray that a marked item shows in its model answers, against the data
async function nnsMarked(page, items, name) {
  let n = 0;
  for (const [id, item] of items) {
    const want = [].concat(...item.parts.map(p => [].concat(...(p.show || []).filter(b => b.t === 'nn').map(b => b.items))));
    if (!want.length) continue;
    const got = await nnShown(page, sel(id));
    if (got.length !== want.length) throw new Error(name + ' ' + id + ': ' + got.length + ' pictures of neurons, sheets and trays drawn for ' + want.length);
    want.forEach((it, i) => { const where = name + ' ' + id + ', picture of a neuron, a sheet or a tray ' + (i + 1); nnSame(it, got[i], where); logicFits(got[i], where); });
    n += want.length;
  }
  return n;
}

// ---------- tables, schemas, joins and diagrams of entities (site/tables.js) ----------
// what each picture shows: its tables cell by cell, as they are seen and as they are heard, the lines of a join, its frame
const DB_SHOWN = where => [...document.querySelectorAll(where + ' .d1')].map(fig => {
  const clean = (e, without) => { if (!e) return null; const c = e.cloneNode(true); c.querySelectorAll(without).forEach(x => x.remove()); return c.textContent; };
  const seen = e => clean(e, '.vh'), heard = e => clean(e, '[aria-hidden]'), css = e => getComputedStyle(e), all = (e, q) => e ? [...e.querySelectorAll(q)] : [];
  const ring = e => { const r = getComputedStyle(e, '::after'); return r.content === 'none' ? '' : ['Top', 'Right', 'Bottom', 'Left'].filter(x => parseFloat(r['border' + x + 'Width']) >= 2).map(x => x[0]).join(''); };
  const frame = fig.querySelector('.fcpic'), slide = fig.querySelector('.fcslide'), svg = fig.querySelector('svg.gk'), rel = fig.querySelector('.d-rel'), lines = fig.querySelector('.d-lines'), card = css(frame || fig).backgroundColor;
  const tables = all(fig, 'table.d-t').map(t => {
    const cap = t.querySelector('caption'), rows = all(t, 'tbody tr:not(.d-more)'), top = all(t, 'thead tr'), cells = tr => [...tr.children].filter(e => !e.matches('.d-lead'));
    return { name: seen(cap && cap.querySelector('.d-name')), sub: seen(cap && cap.querySelector('.d-sub')), cap: cap ? heard(cap) : null, capGap: all(cap, '.d-gap').length, capRing: cap ? ring(cap) : '',
      groups: top.length > 1 ? cells(top[0]).map(e => [e.textContent, e.colSpan]) : [],
      heads: cells(top[top.length - 1]).map(e => ({ id: seen(e.querySelector('.d-id')), type: seen(e.querySelector('.d-type')), tags: all(e, '.d-tag').map(x => x.textContent), under: css(e.querySelector('.d-id')).textDecorationLine === 'underline', gaps: [all(e, '.d-id .d-gap').length, all(e, '.d-gap.tag').length, all(e, '.d-type .d-gap').length], right: css(e).textAlign === 'right', ring: ring(e), heard: heard(e), scope: e.getAttribute('scope') })),
      rows: rows.map(tr => { const lead = tr.querySelector('.d-lead'), b = tr.getBoundingClientRect(); return { letter: lead && lead.querySelector('.d-let') ? lead.querySelector('.d-let').textContent : null, sign: all(lead, '.d-sign svg').length, heard: lead ? heard(lead) : '', scope: [...tr.children].filter(e => e.getAttribute('scope') === 'row').length, tall: b.height, middle: b.top + b.height / 2,
        cells: cells(tr).map(e => ({ text: seen(e), heard: heard(e), gap: all(e, '.d-gap').length, bold: +css(e).fontWeight >= 600, lit: css(e).backgroundColor !== card, struck: css(e).textDecorationLine === 'line-through', right: css(e).textAlign === 'right', ring: ring(e), cut: e.scrollWidth > e.clientWidth + 1 })) }; }),
      more: seen(t.querySelector('.d-more')) };
  });
  const texts = all(fig, '.d-t *, .d-rel, .d-rel *').filter(e => !e.closest('.vh') && [...e.childNodes].some(x => x.nodeType === 3 && x.textContent.trim())), q = lines && lines.getBoundingClientRect(), box = lines && lines.viewBox.baseVal;
  return { kind: svg ? 'svg' : rel ? 'rel' : lines ? 'join' : 'table', cap: seen(fig.querySelector('.fctag')), tables, rel: rel && { seen: seen(rel), heard: heard(rel), under: all(rel, 'u').map(u => seen(u)), gaps: all(rel, '.d-gap').length },
    lines: lines ? all(lines, 'line').map(l => ['1', '2'].map(k => [q.left + l['x' + k].baseVal.value * q.width / box.width, q.top + l['y' + k].baseVal.value * q.height / box.height])) : [], ends: lines ? all(lines, 'circle').length : 0, sides: lines ? all(fig, '.d-pair > table').map(t => { const b = t.querySelector('tbody').getBoundingClientRect(), a = t.querySelector('tbody td:not(.d-lead), tbody th:not(.d-lead)').getBoundingClientRect(); return [a.left, b.right]; }) : [],
    least: Math.min(99, ...texts.map(e => parseFloat(css(e).fontSize))), out: [], rem: parseFloat(css(document.documentElement).fontSize), table: !lines, role: lines ? 'img' : null, name: frame ? frame.getAttribute('aria-label') || '' : '', group: frame ? frame.getAttribute('role') : null,
    frame: frame ? frame.clientWidth : 0, needs: frame ? frame.scrollWidth : 0, slides: fig.classList.contains('slides'), says: !!slide && css(slide).display !== 'none', tab: frame ? frame.tabIndex : 0, words: all(fig, '.fcwords li').map(l => l.textContent) };
});
async function dbShown(page, where) {
  const all = await page.evaluate(DB_SHOWN, where), drawn = all.some(g => g.kind === 'svg') ? await page.evaluate(NETWORK_SHOWN, [where, '.d1.er']) : [];
  return all.map(g => g.kind === 'svg' ? Object.assign(drawn.shift(), { kind: 'svg', cap: g.cap }) : g);
}
// a column as a dictionary, and a place in a table, read here once more so that the script is not its own judge
const dbCol = c => c === null ? { id: null, key: [] } : typeof c === 'string' ? { id: c.replace(/^_|\*$/g, ''), key: [/^_/.test(c) && 'pk', /\*$/.test(c) && 'fk'].filter(Boolean) } : Object.assign({}, c, { key: c.key ? c.key.split(' ') : [] });
const dbList = v => v == null || v === false ? [] : Array.isArray(v) ? v : [v];
const dbAt = (places, r, c) => dbList(places).some(s => s === 'rows' || s === 'r' + r || s === 'c' + c || s === 'r' + r + 'c' + c);
const dbText = v => v === null ? 'NULL' : v === true ? 'TRUE' : v === false ? 'FALSE' : String(v);
const dbKeys = (c, n) => c.key.map(k => k === 'pk' ? (n > 1 ? 'part of the ' : '') + 'primary key' : k === 'fk' ? 'foreign key' + (c.to ? ' to ' + c.to : '') : 'unique').join(' and ');
function dbTable(t, g, no) {
  const cols = t.cols.map(dbCol), rows = t.rows || [], ask = dbList(t.ask), keyed = t.keys !== false, pks = cols.filter(c => c.key.includes('pk')).length, same = (a, b, what) => { if (JSON.stringify(a) !== JSON.stringify(b)) no(what + ', ' + JSON.stringify(a) + ' in place of ' + JSON.stringify(b)); };
  const keyAsked = i => keyed && (ask.includes('keys') || ask.includes('k' + (i + 1))), lead = dbList(t.letters).length || dbList(t.on).some(s => /^r\d+$/.test(s)) || dbList(t.new).length || dbList(t.gone).length;
  const right = i => cols[i].align ? cols[i].align === 'right' : !cols[i].key.length && rows.some(r => typeof r[i] === 'number') && rows.every(r => r[i] === null || r[i] === '' || typeof r[i] === 'number');
  same([g.name, g.sub], [ask.includes('name') ? null : t.name == null ? null : t.name, t.sub || null], 'the bar'); same(g.capGap, ask.includes('name') ? 1 : 0, 'the place for its name');
  if (dbList(t.mark).includes('name') !== (g.capRing === 'TRBL')) no('the ring round the name');
  same(g.groups.filter(x => x[0]), dbList(t.groups).map(x => [x[0], x[2] - x[1] + 1]), 'the words over some columns'); if (t.groups) same(g.groups.reduce((n, x) => n + x[1], 0), cols.length, 'the width of the line over the heads');
  same(g.heads.map(h => h.id), cols.map((c, i) => c.id == null ? '' : c.id), 'the names of the columns'); same(g.heads.map(h => h.scope), cols.map(() => 'col'), 'the scope of the heads');
  same(g.heads.map(h => h.tags), cols.map((c, i) => keyed && !keyAsked(i) ? c.key.map(k => k.toUpperCase()) : []), 'the tags'); same(g.heads.map(h => h.under), cols.map(c => keyed && c.key.includes('pk')), 'the lines under the primary key');
  same(g.heads.map(h => h.gaps), cols.map((c, i) => [c.id == null ? 1 : 0, keyAsked(i) ? 1 : 0, t.types && 'type' in c && c.type === null ? 1 : 0]), 'the places to write in the head');
  same(g.heads.map(h => h.type), cols.map(c => t.types ? c.type || '' : null), 'the types'); same(g.heads.map(h => h.right), cols.map((c, i) => right(i)), 'the heads at the right'); same(g.heads.map(h => h.ring), cols.map((c, i) => dbList(t.mark).includes('h' + (i + 1)) ? 'TRBL' : ''), 'the rings in the head');
  g.heads.forEach((h, i) => { const say = keyed && !keyAsked(i) ? dbKeys(cols[i], pks) : ''; if (say ? !h.heard.includes(say) : /primary|foreign/.test(h.heard)) no('the key of column ' + (i + 1) + ' is heard as "' + h.heard + '"'); if ((c => c.id == null)(cols[i]) && !h.heard.includes('name to fill in')) no('the empty head ' + (i + 1) + ' does not say so'); });
  same(g.rows.length, rows.length, 'the number of rows'); same(g.more, t.more ? (t.more === true ? 'and so on' : t.more) : null, 'the last line');
  rows.forEach((r, i) => {
    const row = g.rows[i], n = i + 1, fresh = dbList(t.new).includes('r' + n), gone = dbList(t.gone).includes('r' + n), on = dbList(t.on).includes('r' + n), says = fresh ? 'new' : gone ? 'gone' : on ? 'picked' : '', letter = t.letters === true ? 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[i] : dbList(t.letters)[i] || null, whole = dbList(t.mark).includes('r' + n);
    same(row.letter, letter, 'the letter of row ' + n); same(row.sign, says ? 1 : 0, 'the sign before row ' + n); if (says ? !row.heard.includes(says) : /new|gone|picked/.test(row.heard)) no('row ' + n + ' is heard as "' + row.heard + '"'); if (lead && !letter && !says && row.heard) no('the empty start of row ' + n);
    same(row.cells.length, r.length, 'the cells of row ' + n); if (row.scope > 1) no('row ' + n + ' has ' + row.scope + ' heads');
    row.cells.forEach((c, j) => {
      const open = dbAt(t.ask, n, j + 1), lit = !open && (dbAt(t.on, n, j + 1) || dbAt(t.new, n, j + 1)), at = 'the cell r' + n + 'c' + (j + 1), col = dbList(t.mark).includes('c' + (j + 1)), ring = dbList(t.mark).includes('r' + n + 'c' + (j + 1)) ? 'TRBL' : 'TRBL'.split('').filter(x => (whole && (x === 'T' || x === 'B' || (x === 'L' && !j) || (x === 'R' && j === r.length - 1))) || (col && (x === 'L' || x === 'R' || (x === 'T' && !i) || (x === 'B' && n === rows.length)))).join('');
      same([c.text, c.gap], open ? ['', 1] : [r[j] === '' ? '' : dbText(r[j]), 0], at); same([c.bold, c.lit], [lit, lit], at + ', bold and tinted'); same(c.struck, gone, at + ', struck through'); same(c.ring, ring, 'the ring at ' + at); same(c.right, right(j), at + ' at the right'); if (c.cut) no(at + ' is cut off');
      if (open ? !/to fill in/.test(c.heard) : r[j] === '' && !/empty/.test(c.heard)) no(at + ' is heard as "' + c.heard + '"'); if (dbList(t.mark).includes('r' + n + 'c' + (j + 1)) && !/ringed/.test(c.heard)) no(at + ' has a ring that is not heard');
    });
    if (whole && !/ringed/.test(row.cells[0].heard)) no('the ring round row ' + n + ' is not heard');
  });
}
function dbSame(it, g, where) {
  const no = what => { throw new Error(where + ' (' + it.p + '): ' + what + ': ' + JSON.stringify(g).slice(0, 700)); }, n = c => g.count[c] || 0, is = (c, want, what) => { if (n(c) !== want) no(what + ', ' + n(c) + ' in place of ' + want); }, sum = (a, f) => a.reduce((t, x) => t + f(x), 0);
  if (g.kind !== { table: 'table', rel: 'rel', join: 'join' }[it.p] && (g.kind !== 'svg' || !['er', 'star', 'depends'].includes(it.p))) no('its kind');
  if ((it.cap || null) !== g.cap) no('its label');
  if (g.kind !== 'svg' && g.kind !== 'rel' && (g.group !== 'group' || !g.name)) no('its frame has no name');
  if (it.p !== 'table' && it.p !== 'rel' && JSON.stringify(g.words) !== JSON.stringify(TABLES.inWords(it))) no('the words under the picture are not those of its data');
  if (it.p === 'table') return dbTable(it, g.tables[0], no);
  if (it.p === 'rel') {
    const cols = it.cols.map(c => typeof c === 'number' ? { id: null, key: [] } : dbCol(c)), keyed = it.keys !== false, pks = cols.filter(c => c.key.includes('pk')).length;
    if (g.rel.seen !== (typeof it.name === 'string' ? it.name : '') + '(' + cols.map(c => (c.id || '') + (keyed && c.key.includes('fk') ? '*' : '')).join(', ') + ')') no('the schema');
    if (JSON.stringify(g.rel.under) !== JSON.stringify(keyed ? cols.filter(c => c.key.includes('pk')).map(c => c.id) : [])) no('the lines under the primary key');
    if (g.rel.gaps !== cols.filter(c => c.id == null).length + (typeof it.name === 'string' ? 0 : 1)) no('the lines to write on');
    return cols.forEach(c => { const say = keyed ? dbKeys(c, pks) : ''; if (say && !g.rel.heard.includes(c.id + ' (' + say + ')')) no('the key of ' + c.id + ' is not heard'); });
  }
  if (it.p === 'join') {                              // the rows that meet, found here by comparing every row with every row
    const left = it.rows ? it.rows.map(v => it.left.rows.find(r => r[0] === v)) : it.left.rows, right = it.right.rows, ids = [it.left, it.right].map(t => t.cols.map(c => dbCol(c).id)), at = it.on ? [0, 1].map(k => ids[k].indexOf(it.on[k])) : null, pairs = [];
    left.forEach((a, i) => right.forEach((b, j) => { if (!at || (a[at[0]] !== null && a[at[0]] === b[at[1]])) pairs.push([i, j]); }));
    const lit = (t, k) => Object.assign({}, t, { rows: [left, right][k] }, at && it['show-on'] !== false ? { on: dbList(t.on).concat('c' + (at[k] + 1)) } : {});
    dbTable(lit(it.left, 0), g.tables[0], no); dbTable(lit(it.right, 1), g.tables[1], no);
    const near = (k, y) => g.tables[k].rows.findIndex(r => Math.abs(r.middle - y) < 1.5), got = g.lines.map(l => [near(0, l[0][1]), near(1, l[1][1])]);
    if (JSON.stringify(got) !== JSON.stringify(it.lines === false ? [] : pairs)) no('its lines lead from row to row like this: ' + JSON.stringify(got) + ', and not ' + JSON.stringify(pairs));
    if (g.ends !== 2 * g.lines.length) no('the ends of its lines'); g.lines.forEach(l => { if (l[0][0] < g.sides[0][1] - 1 || l[0][0] > g.sides[0][1] + 0.5 * g.rem || l[1][0] > g.sides[1][0] + 1 || l[1][0] < g.sides[1][0] - 3.5 * g.rem) no('a line that does not reach its tables'); });
    if (!it.result) { if (g.tables.length !== 2) no('a third table that nobody asked for'); return; }
    const from = it.result.map(name => { const q = name.split('.'), id = q.pop(), k = q.length ? [it.left.name, it.right.name].indexOf(q[0]) : ids.findIndex(l => l.includes(id)); return [k, ids[k].indexOf(id)]; });
    const rows = it.ask ? [...Array(it.room || left.length)].map(() => from.map(() => null)) : [].concat(...left.map((a, i) => { const mine = pairs.filter(p => p[0] === i).map(p => right[p[1]]); return (mine.length || it.kind !== 'left' ? mine : [null]).map(b => from.map(([k, c]) => k ? (b ? b[c] : null) : a[c])); }));
    return dbTable({ cols: it.result.map((id, i) => ({ id, align: dbCol([it.left, it.right][from[i][0]].cols[from[i][1]]).key.length ? 'left' : null })), rows, ask: it.ask ? ['rows'] : null }, g.tables[2], no);
  }
  const size = TABLES.size(it), texts = all => { const want = all.filter(x => x != null && x !== '').map(String).sort(), got = g.texts.slice().sort(); if (JSON.stringify(got) !== JSON.stringify(want)) no('its words are not those of the data, ' + JSON.stringify(want)); };
  if (Math.abs(size[0] + 0.8 - g.size[0]) > 0.11 || Math.abs(size[1] + 0.8 - g.size[1]) > 0.11) no('its size'); if (g.met.length) no('words lie on each other (' + g.met.join(', ') + ')');
  const ask = dbList(it.ask), keyed = it.keys !== false;
  if (it.p === 'depends') {
    const cols = it.cols.map(dbCol), keyAsked = i => keyed && (ask.includes('keys') || ask.includes('k' + (i + 1))), deps = dbList(it.deps), shown = deps.filter(p => !p.hide), ends = sum(shown, p => dbList(p.from).length), tips = sum(shown, p => dbList(p.to).length);
    texts([ask.includes('name') ? null : it.name].concat(...cols.map((c, i) => [c.id].concat(keyed ? c.key.map(k => k.toUpperCase()) : [])), deps.map(p => p.mark)));
    is('d-start', ends, 'the dots where lines start'); is('d-tip', tips, 'the arrowheads'); is('d-wire', shown.length + ends + tips, 'the lines'); is('d-ringlet', deps.filter(p => p.mark != null).length, 'the letters in rings');
    is('d-rule', deps.length - shown.length + cols.filter(c => c.id == null).length + (ask.includes('name') ? 1 : 0), 'the lines to write on'); is('d-askbox', cols.filter((c, i) => keyAsked(i)).length, 'the boxes for a key'); return is('d-under', keyed ? cols.filter(c => c.key.includes('pk')).length : 0, 'the lines under the primary key');
  }
  // a star is told here as its own rule says: one line from each table round it to the middle, one at the far end and none or many at the middle
  const boxes = it.p === 'er' ? it.boxes : Object.assign({ [it.name]: it.fields ? { fields: it.fields } : {} }, ...Object.keys(it.round).map(k => ({ [k]: Array.isArray(it.round[k]) ? { fields: it.round[k] } : it.round[k] || {} })));
  const links = it.p === 'er' ? dbList(it.links) : Object.keys(it.round).map(() => ({ 'at-a': 'one', 'at-b': 'none-many', say: it.say })), gem = it.style === 'diamond', sign = (i, e) => ask.includes('l' + (i + 1) + 'ab'[e]) ? 'blank' : links[i]['at-' + 'ab'[e]] || null, signs = [].concat(...links.map((l, i) => [sign(i, 0), sign(i, 1)])), count = (...k) => signs.filter(x => k.includes(x)).length;
  const fields = [].concat(...Object.keys(boxes).map(b => dbList(boxes[b].fields).map(dbCol).map((f, i) => Object.assign(f, { open: f.id == null, keyAsked: keyed && (ask.includes(b + '.keys') || ask.includes(b + '.k' + (i + 1))), typeAsked: it.types && (ask.includes(b + '.t' + (i + 1)) || ('type' in f && f.type === null)) })))), nameless = Object.keys(boxes).filter(b => ask.includes(b) || ('name' in boxes[b] && boxes[b].name == null)), verbs = links.filter((l, i) => l.say != null).length, asks = links.filter((l, i) => ask.includes('l' + (i + 1) + 'say')).length, many = x => ['many', 'none-many', 'foot'].includes(x);
  texts(Object.keys(boxes).filter(b => !nameless.includes(b)).map(b => boxes[b].name || b).concat(...fields.map(f => [f.id].concat(keyed ? f.key.map(k => k.toUpperCase()) : [], it.types ? f.type : [])), links.map(l => l.say), links.map(l => l.mark), gem ? [].concat(...links.map((l, i) => [0, 1].map(e => sign(i, e)).map((x, e, two) => x === null || x === 'blank' ? null : !many(x) ? '1' : !e && many(two[1]) ? 'M' : 'N'))) : []));
  is('d-frame', Object.keys(boxes).length, 'the boxes'); is('d-head', Object.keys(boxes).length - nameless.length, 'the heads'); is('d-cut', Object.values(boxes).filter(b => dbList(b.fields).length).length, 'the lines under the heads'); is('d-under', keyed ? fields.filter(f => f.key.includes('pk')).length : 0, 'the lines under the primary keys');
  is('d-key', keyed ? sum(fields, f => f.key.length) : 0, 'the tags'); is('d-askbox', fields.filter(f => f.keyAsked).length + (gem ? count('blank') : 0), 'the boxes to write in'); is('d-rule', nameless.length + fields.filter(f => f.open).length + fields.filter(f => f.typeAsked).length + asks, 'the lines to write on'); is('d-ringlet', links.filter(l => l.mark != null).length, 'the letters in rings');
  is('d-diamond', gem ? links.length : 0, 'the diamonds'); is('d-way', gem ? 0 : verbs, 'the small arrows beside the verbs');
  if (!gem) { is('d-zero', count('none-one', 'none-many'), 'the rings of none'); is('d-blank', count('blank'), 'the rings to draw in'); is('d-wire', links.length + 2 * count('one') + count('none-one') + 3 * count('many') + 2 * count('none-many') + count('bar') + 2 * count('foot'), 'the lines, bars and feet'); } else is('d-wire', links.length, 'the lines');
}
// the least contrast between words or lines and what lies under them, in the diagrams and in the tables
const DB_CONTRAST = () => {
  const lum = c => { const v = c.match(/[\d.]+/g).map(Number).slice(0, 3).map(x => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }, out = [], solid = c => /^rgb\(/.test(c);
  document.querySelectorAll('.d1 svg.gk').forEach(svg => {
    const card = getComputedStyle(svg.closest('.fcpic')).backgroundColor, marks = [...svg.querySelectorAll('text, rect, circle, path, line')], p = svg.createSVGPoint();
    marks.forEach((t, i) => {
      if (t.tagName === 'text') {
        const b = t.getBBox(); p.x = b.x + b.width / 2; p.y = b.y + b.height / 2;
        const under = marks.slice(0, i).filter(e => e.matches('rect, circle, path') && solid(getComputedStyle(e).fill) && e.isPointInFill(p)).pop();
        out.push([ratio(getComputedStyle(t).fill, under ? getComputedStyle(under).fill : card), t.getAttribute('class') + ' ' + t.textContent]);
      } else if (solid(getComputedStyle(t).stroke) && !t.matches('.d-grey, .d-under-lane')) out.push([ratio(getComputedStyle(t).stroke, card), t.getAttribute('class')]);   // the pale lines between columns only help the eye, and a gap is a gap
    });
  });
  document.querySelectorAll('.d-t *, .d-rel, .d-rel *').forEach(e => {
    if (e.closest('.vh') || ![...e.childNodes].some(x => x.nodeType === 3 && x.textContent.trim())) return;
    let a = e; while (a && !solid(getComputedStyle(a).backgroundColor)) a = a.parentElement;
    out.push([ratio(getComputedStyle(e).color, getComputedStyle(a).backgroundColor), (e.className || e.tagName) + ' ' + e.textContent]);
  });
  return out.sort((a, b) => a[0] - b[0])[0];
};
// a picture that is wider than its frame slides. A schema has no frame: its line goes on in the next one
const dbFits = (g, where) => g.kind === 'rel' ? false : g.kind === 'table' && g.least < 11.9 ? (() => { throw new Error(where + ': its smallest words are ' + g.least + ' px'); })() : logicFits(g, where);
// every table and diagram of a database that a marked item shows in its model answers, against the data
async function dbsMarked(page, items, name) {
  let n = 0;
  for (const [id, item] of items) {
    const want = [].concat(...item.parts.map(p => [].concat(...(p.show || []).filter(b => b.t === 'db').map(b => b.items))));
    if (!want.length) continue;
    const got = await dbShown(page, sel(id));
    if (got.length !== want.length) throw new Error(name + ' ' + id + ': ' + got.length + ' tables and diagrams of a database drawn for ' + want.length);
    want.forEach((it, i) => { const where = name + ' ' + id + ', table or diagram ' + (i + 1); dbSame(it, got[i], where); dbFits(got[i], where); });
    n += want.length;
  }
  return n;
}
// ---------- fields of dots, trees of questions, matrices, curves and cuts (site/learning.js) ----------
// what each picture shows: every mark with its classes, its words and its room in millimetres, or the cells of a matrix as they are seen and heard
const ML_SHOWN = where => [...document.querySelectorAll(where + ' .m1')].map(fig => {
  const clean = (e, without) => { const c = e.cloneNode(true); c.querySelectorAll(without).forEach(x => x.remove()); return c.textContent; }, css = e => getComputedStyle(e);
  const frame = fig.querySelector('.fcpic'), slide = fig.querySelector('.fcslide'), svg = fig.querySelector('svg.gk'), table = fig.querySelector('table.m-x'), cap = fig.querySelector('.fctag'), card = css(frame).backgroundColor;
  const g = { cap: cap ? cap.textContent : null, group: frame.getAttribute('role'), named: frame.getAttribute('aria-label') || '', frame: frame.clientWidth, needs: frame.scrollWidth, slides: fig.classList.contains('slides'), says: css(slide).display !== 'none', tab: frame.tabIndex, words: [...fig.querySelectorAll('.fcwords li')].map(l => l.textContent), table: !!table, out: [] };
  if (table) {
    const texts = [...table.querySelectorAll('th, td, span:not(.vh)')].filter(e => [...e.childNodes].some(x => x.nodeType === 3 && x.textContent.trim()));
    return Object.assign(g, { rows: [...table.rows].map(tr => [...tr.cells].map(c => ({ seen: clean(c, '.vh').trim(), heard: clean(c, '[aria-hidden]').trim(), scope: c.getAttribute('scope'), wide: c.colSpan, gap: c.querySelectorAll('.m-gap').length, sign: [...c.querySelectorAll('svg *')].map(x => x.getAttribute('class')).join(), lit: css(c).backgroundColor !== card && css(c).backgroundColor !== 'rgba(0, 0, 0, 0)', cut: c.scrollWidth > c.clientWidth + 1 }))), least: Math.min(99, ...texts.map(e => parseFloat(css(e).fontSize))) });
  }
  const box = svg.viewBox.baseVal, all = svg.getBoundingClientRect(), px = all.width / box.width, marks = [...svg.querySelectorAll('text, rect, circle, path, line')].map(e => { const b = e.getBoundingClientRect(); return { c: [...e.classList], t: e.tagName, text: e.textContent, cut: !!e.closest('.m-room'), size: e.tagName === 'text' ? parseFloat(e.getAttribute('font-size')) : 0, dash: css(e).strokeDasharray !== 'none', at: [(b.left - all.left) / px + box.x, (b.top - all.top) / px + box.y, (b.right - all.left) / px + box.x, (b.bottom - all.top) / px + box.y], ends: e.tagName === 'line' ? ['x1', 'y1', 'x2', 'y2'].map(k => e[k].baseVal.value) : null }; });
  return Object.assign(g, { marks, size: [box.width, box.height], role: svg.getAttribute('role'), name: svg.getAttribute('aria-label') || '', least: Math.min(99, ...marks.filter(m => m.size).map(m => m.size * px)),
    out: marks.filter(m => !m.cut && (m.at[0] < box.x - 0.3 || m.at[1] < box.y - 0.9 || m.at[2] > box.x + box.width + 0.3 || m.at[3] > box.y + box.height + 0.9)).map(m => m.c.join(' ') + ' ' + m.text) });
});
const mlShown = (page, where) => page.evaluate(ML_SHOWN, where);
// a matrix is a table of the page, and its words are as large as those of other tables
const mlFits = (g, where) => g.table && g.least < 11.9 ? (() => { throw new Error(where + ': its smallest words are ' + g.least + ' px'); })() : logicFits(g, where);
// a picture against its data. Where a thing has to stand is worked out here from the numbers of the data, and not taken from the script
function mlSame(it, g, where) {
  const no = what => { throw new Error(where + ' (' + it.p + '): ' + what + ': ' + JSON.stringify(g).slice(0, 700)); }, list = v => v == null || v === false ? [] : Array.isArray(v) ? v : [v], num = v => typeof v === 'number' ? (v < 0 ? '\u2212' : '') + Math.round(Math.abs(v) * 10000) / 10000 : String(v), KINDS = ['pipe', 'person', '?', 'dot', 'one', 'two', 'three'];
  if ((it.cap || null) !== g.cap) no('its label'); if (g.group !== 'group' || !g.named) no('its frame has no name');
  if (it.p === 'matrix') {
    const count = v => typeof v === 'number' && Math.abs(v) >= 1000 && v % 1 === 0 ? num(v).replace(/\B(?=(\d{3})+$)/g, ',') : num(v);   // a count has a comma at the thousands
    const two = [it.yes || 'person', it.no || 'pipe'], left = it.left || 'the visit found', top = it.top || 'the box said', v = ['tp', 'fn', 'fp', 'tn'].map(k => it[k] == null ? null : it[k]), add = (...a) => a.some(x => x === null) ? null : a.reduce((s, x) => s + x, 0), full = ['true positive', 'false negative', 'false positive', 'true negative'];
    const S = it.sums === true ? { rows: [add(v[0], v[1]), add(v[2], v[3])], cols: [add(v[0], v[2]), add(v[1], v[3])], all: add(...v) } : 'sums' in it && it.sums !== false ? Object.assign({ rows: [null, null], cols: [null, null], all: null }, it.sums || {}) : null, n = S ? 3 : 2;
    if (!g.table || g.rows.length !== 2 + n) no('its rows'); const want = S ? two.concat('in all') : two;
    if (JSON.stringify(g.rows[1].slice(1).map(c => c.seen)) !== JSON.stringify(want) || JSON.stringify(g.rows.slice(2).map(r => r[0].seen)) !== JSON.stringify(want)) no('its words at the edges');
    if (g.rows[0][1].seen !== top || g.rows[0][1].wide !== 2 || g.rows[1][0].seen !== left) no('it does not say which side is which');
    two.forEach((w, i) => { const a = g.rows[1][i + 1], b = g.rows[i + 2][0]; if (a.heard !== top + ': ' + w || b.heard !== left + ': ' + w || a.scope !== 'col' || b.scope !== 'row') no('the heads are not heard'); if (KINDS.includes(w) !== !!a.sign || KINDS.includes(w) !== !!b.sign) no('the sign beside ' + w); });
    const cell = (c, value, say, what) => { if (c.cut) no(what + ' is cut off'); if (c.seen !== say || c.gap !== (value === null ? 1 : 0) || (value === null) !== /to fill in/.test(c.heard)) no(what + ' shows "' + c.seen + '" in place of "' + say + '"'); };
    v.forEach((x, i) => { const c = g.rows[2 + (i >> 1)][1 + i % 2]; cell(c, x, (it.letters ? it.letters[i] : '') + (x === null ? '' : count(x)) + (it.names ? full[i] : ''), 'the cell ' + full[i]); if ((!it.plain && (i === 0 || i === 3)) !== c.lit) no('the tint of the cell ' + full[i]); });
    return S && [[2, 3, S.rows[0]], [3, 3, S.rows[1]], [4, 1, S.cols[0]], [4, 2, S.cols[1]], [4, 3, S.all]].forEach(([r, c, x]) => cell(g.rows[r][c], x == null ? null : x, x == null ? '' : count(x), 'a sum'));
  }
  if (g.table || g.role !== 'img') no('its kind'); if (JSON.stringify(g.words) !== JSON.stringify(LEARNING.inWords(it))) no('the words under the picture are not those of its data');
  const of = (...c) => g.marks.filter(m => c.every(x => m.c.includes('m-' + x))), without = (a, x) => a.filter(m => !m.c.includes('m-' + x)), is = (a, want, what) => { if (a.length !== want) no(what + ', ' + a.length + ' in place of ' + want); }, mid = m => [(m.at[0] + m.at[2]) / 2, (m.at[1] + m.at[3]) / 2], near = (a, b, far = 0.12) => Math.hypot(a[0] - b[0], a[1] - b[1]) < far;
  const words = (a, want, what) => { if (JSON.stringify(a.map(m => m.text).sort()) !== JSON.stringify(want.map(num).sort())) no(what + ', ' + JSON.stringify(a.map(m => m.text)) + ' in place of ' + JSON.stringify(want)); }, run = (a, want, what) => { if (a.map(m => m.text).join(' ') !== want.join(' ')) no(what + ', "' + a.map(m => m.text).join(' ') + '"'); };
  // no two words of a picture lie on each other: the letters of the browser are a little wider than those that the script planned with
  const texts = g.marks.filter(m => m.t === 'text').map(m => { const c = mid(m)[1]; return { m, r: [m.at[0] + 0.1, c - m.size * 0.3, m.at[2] - 0.1, c + m.size * 0.3] }; });
  texts.forEach((a, i) => texts.slice(i + 1).forEach(b => { if (a.r[0] < b.r[2] && b.r[0] < a.r[2] && a.r[1] < b.r[3] && b.r[1] < a.r[3]) no('the words "' + a.m.text + '" and "' + b.m.text + '" lie on each other'); }));
  const inside = (m, box, what) => { if (m.at[0] < box.at[0] - 0.2 || m.at[2] > box.at[2] + 0.2 || mid(m)[1] < box.at[1] || mid(m)[1] > box.at[3]) no(what + ' "' + m.text + '" runs out of its box'); };
  if (it.p === 'dots') {
    const axis = a => ({ from: a.from || 0, to: a.to, step: a.step || 1, mm: a.mm || it.unit || 5 }), X = axis(it.x), Y = axis(it.y), low = of('axis', 'long').find(m => m.ends[1] === m.ends[3]), up = of('axis', 'long').find(m => m.ends[0] === m.ends[2]), names = [it.x.name, it.y.name];
    if (!low || !up) no('its axes'); const O = [Math.min(low.ends[0], low.ends[2]), low.ends[1]], at = p => [O[0] + (p[0] - X.from) * X.mm, O[1] - (p[1] - Y.from) * Y.mm], back = (x, y) => [(x - O[0]) / X.mm + X.from, (O[1] - y) / Y.mm + Y.from], dots = list(it.dots).map(p => Array.isArray(p) ? { at: p } : p), asks = list(it.ask), edge = p => [X.from, X.to].some(v => Math.abs(p[0] - v) < 0.05) || [Y.from, Y.to].some(v => Math.abs(p[1] - v) < 0.05);
    words(of('axname'), names.filter(Boolean), 'the names of the axes'); is(of('rule'), names.filter(n => n === null).length, 'the lines for the name of an axis');
    if (Math.abs(Math.abs(low.ends[2] - low.ends[0]) - (X.to - X.from) * X.mm) > 0.02) no('the length of an axis');
    const seen = [new Set(), new Set()];
    of('num').forEach(m => { const v = m.text.replace('\u2212', '-') * 1, a = at([v, v]), b = mid(m), x = b[1] > O[1] + 1, T = x ? X : Y; if (x ? Math.abs(b[0] - a[0]) > 0.3 : Math.abs(b[1] - a[1]) > 0.5) no('the number ' + m.text + ' does not stand at its line'); if (Math.abs((v - T.from) / T.step - Math.round((v - T.from) / T.step)) > 0.001) no('the number ' + m.text + ' is no step of its axis'); seen[x ? 0 : 1].add(v); });
    if (!seen[0].has(X.from) || !seen[1].has(Y.from) || seen.some(s => s.size < 2)) no('an axis without its numbers');
    KINDS.forEach(k => { const mine = dots.filter(p => (p.is || 'dot') === k), got = without(k === '?' ? of('unknown') : of('sign', k), 'key'); is(got, mine.length, 'the dots of the kind ' + k); mine.forEach(p => { if (!got.some(m => near(mid(m), at(p.at), k === '?' || k === 'one' ? 0.9 : 0.12))) no('no mark of the kind ' + k + ' at ' + p.at); }); });
    const numbered = dots.filter(p => p.no != null); words(of('no'), numbered.map(p => p.no), 'the numbers of the dots');
    numbered.forEach(p => { const m = of('no').find(x => x.text === num(p.no)), far = dots.map(q => Math.hypot(mid(m)[0] - at(q.at)[0], mid(m)[1] - at(q.at)[1])), own = far[dots.indexOf(p)]; if (own > 7.5) no('the number ' + p.no + ' stands far from its dot'); });
    is(of('askbox'), dots.filter(p => 'write' in p ? p.write : asks.includes('kinds')).length, 'the boxes to write in'); is(of('marked'), dots.filter(p => p.mark).length, 'the frames round a dot'); dots.filter(p => p.mark).forEach(p => { if (!of('marked').some(m => near(mid(m), at(p.at)))) no('no frame at ' + p.at); });
    const rings = list(it.rings); is(of('ring'), rings.length, 'the rings'); rings.forEach((r, i) => { const m = of('ring')[i], c = mid(m), size = (m.at[2] - m.at[0]) / 2, holds = dots.filter(p => p.is !== '?' && String(p.at) !== String(r.at) && Math.hypot(at(p.at)[0] - c[0], at(p.at)[1] - c[1]) < size).length; if (!near(c, at(r.at)) || holds !== r.k || !m.dash) no('ring ' + (i + 1) + ' holds ' + holds + ' dots'); });
    const lines = (it.line ? [it.line] : []).concat(list(it.lines)).map(l => Array.isArray(l) ? { m: l[0], c: l[1] } : l); is(of('fit'), lines.length, 'the lines'); lines.forEach((l, i) => { const e = of('fit')[i], a = back(e.ends[0], e.ends[1]), b = back(e.ends[2], e.ends[3]); [a, b].forEach(p => { if (Math.abs(l.m * p[0] + l.c - p[1]) > 0.05 / Y.mm || !edge(p)) no('line ' + (i + 1) + ' does not run as its numbers say: ' + p); }); if (!!l.dash !== e.dash) no('the dashes of line ' + (i + 1)); });
    const known = dots.filter(p => p.is !== '?'), y = x => lines[0].m * x + lines[0].c, off = it.errors ? known.filter(p => Math.abs(y(p.at[0]) - p.at[1]) * Y.mm > 0.3) : []; is(of('error'), off.length, 'the errors'); off.forEach(p => { const a = at(p.at), b = at([p.at[0], y(p.at[0])]); if (!of('error').some(m => near(m.ends.slice(0, 2), a, 0.05) && near(m.ends.slice(2), b, 0.05))) no('no error line at ' + p.at); });
    const cuts = list(it.cuts); is(of('cut'), cuts.length, 'the cuts'); cuts.forEach((c, i) => { const e = of('cut')[i].ends, a = (v, d) => v == null ? d : v, want = 'x' in c ? [at([c.x, a(c.from, Y.from)]), at([c.x, a(c.to, Y.to)])] : [at([a(c.from, X.from), c.y]), at([a(c.to, X.to), c.y])]; if (!near(e.slice(0, 2), want[0], 0.05) || !near(e.slice(2), want[1], 0.05)) no('cut ' + (i + 1)); });
    const areas = list(it.areas); is(of('area'), areas.length, 'the tinted areas'); areas.forEach((a, i) => { const m = of('area')[i], xs = a.x || [X.from, X.to], ys = a.y || [Y.from, Y.to]; if (!near([m.at[0], m.at[3]], at([xs[0], ys[0]])) || !near([m.at[2], m.at[1]], at([xs[1], ys[1]]))) no('area ' + (i + 1)); });
    const centres = list(it.centres), steps = list(it.steps); is(of('centre'), centres.length, 'the centres'); centres.forEach((c, i) => { if (!near(mid(of('centre')[i]), at(c.at))) no('no centre at ' + c.at); }); words(of('on'), centres.filter(c => c.name != null).map(c => c.name), 'the numbers of the centres'); is(of('was'), [].concat(...centres.map(c => list(c.path))).length, 'the earlier places');
    is(of('step'), 2 * steps.length + [].concat(...centres.map(c => list(c.path))).length, 'the dashed ways');
    words(of('said'), [].concat(lines.map(l => [l.name, l.above, l.below]), cuts.map(c => c.name), rings.map(r => r.name), areas.map(a => 'name' in a ? a.name : a.is), Array.isArray(it.errors) ? off.map(p => it.errors[known.indexOf(p)]) : [], steps.map(s => [s.x, s.y])).flat(2).filter(x => x != null), 'the names in the field');
    const call = Object.assign({ pipe: 'pipe', person: 'person', '?': 'not known yet', one: 'group 1', two: 'group 2', three: 'group 3' }, it.words || {}), there = it.key === false ? [] : KINDS.filter(k => call[k] && dots.some(p => (p.is || 'dot') === k));
    return run(of('keyword'), there.map(k => call[k]), 'the key');
  }
  if (it.p === 'questions') {
    const asks = [], leaves = [], order = [], kinds = it.kinds || ['pipe', 'person'], walk = (n, path) => { (('leaf' in n) ? leaves : asks).push([n, path]); order.push([n, path]); if (!('leaf' in n)) ['no', 'yes'].forEach(k => walk(n[k], path.concat(k))); }; walk(it, []);
    const numbers = order.filter(o => 'counts' in o[0]).map(o => o[0].counts || kinds.map(() => null)), way = it.way || null, hot = path => way && path.length <= way.length && path.every((p, i) => p === way[i]);
    run(of('question'), asks.filter(a => a[0].ask !== null).map(a => a[0].ask), 'its questions'); run(of('leafname'), leaves.filter(a => a[0].leaf !== null).map(a => a[0].leaf), 'its ends'); run(of('count'), numbers.flat().filter(v => v !== null).map(num), 'its numbers'); words(of('way'), asks.flatMap(() => ['no', 'yes']), 'the words yes and no');
    is(of('rule'), asks.filter(a => a[0].ask === null).length + leaves.filter(a => a[0].leaf === null).length + numbers.flat().filter(v => v === null).length, 'the lines to write on'); is(of('sign', 'of'), numbers.length * kinds.filter(k => KINDS.includes(k)).length, 'the signs beside the numbers'); is(of('sign', 'word'), leaves.filter(a => KINDS.includes(a[0].leaf)).length, 'the signs of the ends'); words(of('kind'), numbers.flatMap(() => kinds.filter(k => !KINDS.includes(k))), 'the words beside the numbers'); words(of('letter'), order.filter(o => o[0].mark).map(o => o[0].mark), 'its letters');
    // the boxes come in the order of the tree, no before yes: what hangs under yes stands to the right of what hangs under no, and lower than its question
    const A = of('ask'), L = of('leaf'), box = {}; is(A, asks.length, 'its boxes for a question'); is(L, leaves.length, 'its ends'); asks.forEach((a, i) => { box[a[1]] = A[i]; }); leaves.forEach((a, i) => { box[a[1]] = L[i]; });
    order.forEach(([n, path]) => { if (!!hot(path) !== box[path].c.includes('m-hot')) no('the bold way at the box after ' + path); });
    texts.forEach(({ m }) => { if (['question', 'leafname', 'count', 'kind'].some(c => m.c.includes('m-' + c))) { const own = Object.values(box).find(b => mid(m)[0] > b.at[0] && mid(m)[0] < b.at[2] && mid(m)[1] > b.at[1] && mid(m)[1] < b.at[3]); if (!own) no('the words "' + m.text + '" stand in no box'); inside(m, own, 'the line'); } });
    return asks.forEach(([n, path]) => { const a = mid(box[path.concat('no')]), b = mid(box[path.concat('yes')]), m = mid(box[path]); if (!(a[0] < m[0] && m[0] < b[0] && box[path.concat('no')].at[1] > box[path].at[3] && box[path.concat('yes')].at[1] > box[path].at[3])) no('yes does not lead to the right, at "' + path + '"'); });
  }
  if (it.p === 'curves') {
    const low = of('axis', 'long').find(m => m.ends[1] === m.ends[3]), up = of('axis', 'long').find(m => m.ends[0] === m.ends[2]), y0 = low.ends[1], high = y0 - Math.min(up.ends[1], up.ends[3]), lines = list(it.lines), part = l => l.at.map(v => v === null ? null : l.of ? v / l.of * 100 : v), Y = Object.assign({ name: '', from: 0, to: Math.max(...lines.map(part).flat().filter(v => v !== null)), step: 20 }, it.y || {}), tone = ['', 'two', 'three'];
    run(of('axname'), [Y.name, it.x.name].filter(Boolean), 'the names of the axes'); const ticks = of('num').filter(m => m.at[1] > y0), sides = of('num').filter(m => m.at[1] <= y0); run(ticks, it.x.at.map(num), 'the steps'); sides.forEach(m => { if (Math.abs((y0 - mid(m)[1]) / high - (m.text.replace('\u2212', '-') - Y.from) / (Y.to - Y.from)) > 0.02) no('the number ' + m.text + ' does not stand at its line'); });
    lines.forEach((l, k) => {
      const mine = m => tone.every((t, i) => !t || m.c.includes('m-' + t) === (i === k)), spots = of('spot').filter(mine), v = part(l), there = v.map((x, i) => i).filter(i => v[i] !== null), pieces = of('curve').filter(mine);
      is(spots, there.length, 'the dots of curve ' + (k + 1)); is(pieces, there.filter(i => there.includes(i + 1)).length, 'the pieces of curve ' + (k + 1)); there.forEach((i, j) => { const m = mid(spots[j]); if (Math.abs((y0 - m[1]) / high - (v[i] - Y.from) / (Y.to - Y.from)) > 0.004 || Math.abs(m[0] - mid(ticks[i])[0]) > 0.4) no('curve ' + (k + 1) + ' at ' + it.x.at[i]); });
      if (pieces.some(m => m.dash !== ('dash' in l ? !!l.dash : k > 0))) no('the dashes of curve ' + (k + 1)); run(of('curvename').filter(mine), l.name ? [l.name] : [], 'the name of curve ' + (k + 1));
    });
    words(of('value'), it.values ? lines.map(part).flat().filter(v => v !== null).map(v => Math.round(v * 10) / 10) : [], 'the numbers at the dots'); is(of('mark'), list(it.marks).length, 'the marks'); list(it.marks).forEach((m, i) => { if (Math.abs(of('mark')[i].ends[0] - mid(ticks[it.x.at.indexOf(m.x)])[0]) > 0.4) no('the mark at ' + m.x); });
    return words(of('said'), list(it.marks).filter(m => m.name != null).map(m => m.name), 'the names of the marks');
  }
  const n = it.floors || 12, heard = list(it.heard), quiet = list(it.quiet), asks = list(it.ask), v = (k, d) => k in it ? it[k] : d, you = v('you', 3), auntie = v('auntie', 4), marble = v('marble', null), box = asks.includes('box') ? null : v('box', 3), over = marble !== null && [you, auntie].includes(marble), plates = of('floorno'), lifts = plates.map(m => mid(m)[1]);
  run(plates, [...Array(n)].map((x, i) => String(i + 1)), 'the numbers of the floors'); const floorOf = y => lifts.reduce((best, h, i) => Math.abs(h - y) < Math.abs(lifts[best] - y) ? i : best, 0) + 1, on = (a, want, what) => { const got = a.map(m => floorOf(mid(m)[1])).sort((x, y) => x - y).join(); if (got !== want.slice().sort((x, y) => x - y).join()) no(what + ' on floors ' + got); };
  if (lifts.some((h, i) => i && h >= lifts[i - 1])) no('a floor does not stand on the one below it'); words(of('floorno', 'on'), heard, 'the black numbers'); on(of('home', 'on'), heard.flatMap(f => [f, f]), 'the yellow homes');
  on(of('tok'), v('say', 'tok') === null ? [] : heard.flatMap(f => (over && f === marble ? [] : [f]).concat([you, auntie, marble].includes(f) ? [] : [f])), 'the word of the sound'); on(of('quiet'), quiet, 'the word quiet'); on(of('window', 'on'), list(it.lit).filter(f => !heard.includes(f) && ![you, auntie].includes(f) && (f !== marble || over)).flatMap(f => [f, f]), 'the lamps');
  const ceiling = of('deep').filter(m => m.t === 'rect' && m.at[0] < plates[0].at[0] + 20); is(ceiling, box === null ? 0 : 1, 'the box'); if (box !== null && floorOf(mid(ceiling[0])[1] + 0.8) !== box) no('the box hangs on floor ' + floorOf(mid(ceiling[0])[1] + 0.8));
  const all = { auntie: 'the Auntie', child: 'a child', ghost: 'a ghost', pipe: 'the pipe', pump: 'the pump', lift: 'the lift', chair: 'a chair', mortar: 'a mortar', washer: 'a washing machine', robot: 'a robot', slippers: 'slippers', marble: 'a marble' }, who = list(it.suspects);
  run(of('name'), who.map(w => all[w]), 'the list'); run(of('name', 'gone'), who.filter(w => list(it.out).includes(w)).map(w => all[w]), 'who is off the list'); words(of('on').filter(m => m.t === 'text' && !m.c.includes('m-floorno')), list(it.new).map(() => 'new'), 'who is new'); is(of('askbox'), asks.includes('out') ? who.length : 0, 'the boxes to strike a name');
  run(of('said'), (who.length ? [it.head || 'On the list'] : []).concat(box === null ? [] : [it.name || 'Kaypoh']), 'the head of the list');
}
// the least contrast between words, or lines, and what lies under them
const ML_CONTRAST = () => {
  const lum = c => { const v = c.match(/[\d.]+/g).map(Number).slice(0, 3).map(x => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }, text = [], line = [], solid = c => /^rgb\(/.test(c);
  document.querySelectorAll('.m1 svg.gk').forEach(svg => {
    const card = getComputedStyle(svg.closest('.fcpic')).backgroundColor, marks = [...svg.querySelectorAll('text, rect, circle, path, line')], under = (i, p) => { const own = marks[i].classList[0], e = marks.slice(0, i).filter(e => e.classList[0] !== own && e.matches('rect, circle, path') && solid(getComputedStyle(e).fill) && e.isPointInFill(p)).pop(); return e ? getComputedStyle(e).fill : card; };
    marks.forEach((t, i) => {
      const css = getComputedStyle(t), p = svg.createSVGPoint(), name = t.getAttribute('class').replace(/m-/g, '');
      if (t.tagName === 'text') { const b = t.getBBox(); p.x = b.x + b.width / 2; p.y = b.y + b.height / 2; text.push([ratio(css.fill, under(i, p)), name + ' ' + t.textContent]); return; }
      // the marks that say something. The pale lines of a field only help the eye, and the walls of the block are scenery
      if (t.matches('.m-axis, .m-rule, .m-fit, .m-cut, .m-ring, .m-step, .m-was, .m-error, .m-end, .m-tick, .m-centre, .m-marked, .m-askbox, .m-sign, .m-branch, .m-ask, .m-leaf, .m-ringlet, .m-curve, .m-spot, .m-mark, .m-strike, .m-sound') && solid(css.stroke)) line.push([ratio(css.stroke, under(i, t.getPointAtLength(t.getTotalLength() / 2))), name]);
      else if (t.matches('.m-sign, .m-numbered, .m-tag, .m-deep, .m-night')) { const b = t.getBBox(); p.x = b.x + b.width / 2; p.y = b.y + b.height / 2; line.push([ratio(css.fill, under(i, p)), name]); }
    });
  });
  document.querySelectorAll('.m-x *').forEach(e => {
    if (e.closest('.vh') || ![...e.childNodes].some(x => x.nodeType === 3 && x.textContent.trim())) return;
    let a = e; while (a && !solid(getComputedStyle(a).backgroundColor)) a = a.parentElement;
    text.push([ratio(getComputedStyle(e).color, getComputedStyle(a).backgroundColor), (e.className || e.tagName) + ' ' + e.textContent]);
  });
  return [text, line].map(a => a.sort((x, y) => x[0] - y[0])[0] || [99, '']);
};
// every drawing of machine learning that a marked item shows in its model answers, against the data
async function mlsMarked(page, items, name) {
  let n = 0;
  for (const [id, item] of items) {
    const want = [].concat(...item.parts.map(p => [].concat(...(p.show || []).filter(b => b.t === 'ml').map(b => b.items))));
    if (!want.length) continue;
    const got = await mlShown(page, sel(id));
    if (got.length !== want.length) throw new Error(name + ' ' + id + ': ' + got.length + ' drawings of machine learning for ' + want.length);
    want.forEach((it, i) => { const where = name + ' ' + id + ', drawing of machine learning ' + (i + 1); mlSame(it, got[i], where); mlFits(got[i], where); });
    n += want.length;
  }
  return n;
}

// every picture of logic that a marked item shows in its model answers, against the data
async function logicMarked(page, items, name) {
  let n = 0;
  for (const [id, item] of items) {
    const want = [].concat(...item.parts.map(p => [].concat(...(p.show || []).filter(b => b.t === 'gates').map(b => b.items))));
    if (!want.length) continue;
    const got = await page.evaluate(LOGIC_SHOWN, sel(id));
    if (got.length !== want.length) throw new Error(name + ' ' + id + ': ' + got.length + ' pictures of logic drawn for ' + want.length);
    want.forEach((it, i) => { const where = name + ' ' + id + ', picture of logic ' + (i + 1); logicSame(it, got[i], where); logicFits(got[i], where); });
    n += want.length;
  }
  return n;
}

// a page with every answer, table and model showing, at the two widths of a phone. The test "phone" opens pages
// that are not marked yet, so it cannot see what a marked question shows.
async function narrow(page, name) {
  const size = page.viewportSize();
  const pictures = await page.locator('.um1').count();   // class diagrams in the model answers: a third width, and a look at each
  const logic = await page.locator('.g1').count();       // circuits, truth tables and maps
  const networks = await page.locator('.n1').count();    // maps of networks, ladders, labels, bits and letterboxes
  for (const width of pictures ? [320, 360, 390] : [320, 390]) {
    await page.setViewportSize({ width, height: 800 });
    await page.waitForTimeout(120);
    const wide = await page.evaluate(TOO_WIDE);
    if (wide.length) throw new Error(name + ': marked, at ' + width + ' px, the page is wider than the screen: ' + wide.join(' · '));
    const cut = await page.evaluate(CODE_CUT);
    if (cut.length) throw new Error(name + ': marked, at ' + width + ' px, code in a table is cut inside a word: ' + cut.slice(0, 6).join(' · '));
    if (logic) (await page.evaluate(LOGIC_SHOWN, 'body')).forEach((g, i) => logicFits(g, name + ': marked, at ' + width + ' px, picture of logic ' + (i + 1)));
    if (networks) (await page.evaluate(NETWORK_SHOWN, 'body')).forEach((g, i) => logicFits(g, name + ': marked, at ' + width + ' px, picture of a network ' + (i + 1)));
    (await adtShown(page, 'body')).forEach((g, i) => logicFits(g, name + ': marked, at ' + width + ' px, picture of a list or a tree ' + (i + 1)));
    (await nnShown(page, 'body')).forEach((g, i) => logicFits(g, name + ': marked, at ' + width + ' px, picture of a neuron, a sheet or a tray ' + (i + 1)));
    (await dbShown(page, 'body')).forEach((g, i) => dbFits(g, name + ': marked, at ' + width + ' px, table or diagram of a database ' + (i + 1)));
    (await mlShown(page, 'body')).forEach((g, i) => mlFits(g, name + ': marked, at ' + width + ' px, drawing of machine learning ' + (i + 1)));
    if (pictures) {
      (await page.evaluate(UML_SHOWN, 'body')).forEach((g, i) => umlFits(g, name + ': marked, at ' + width + ' px, class diagram ' + (i + 1)));
      if (width === 320) await umlSlides(page, name + ': marked, at 320 px');
    }
  }
  await page.setViewportSize(size);
}

(async () => {
  const server = await serve();
  // SSBD_LIVE=https://computing.sg/ibcs/books/ runs the same tests on the pages that are live
  const LIVE = process.env.SSBD_LIVE || '';
  const base = LIVE || 'http://127.0.0.1:' + server.address().port + '/books/';
  const proxy = LIVE && (process.env.HTTPS_PROXY || process.env.https_proxy);
  const browser = await chromium.launch(proxy ? { proxy: { server: proxy } } : {});
  const COUNTERS = /goatcounter|cloudflareinsights|Failed to load resource/;   // live only: the visit counters, which a test machine may not reach
  const errors = [];
  const open = async (query, opts, first) => { // first: what to do with the page before it loads anything
    const ctx = await browser.newContext(Object.assign({ viewport: { width: 900, height: 1000 } }, opts || {}));
    const page = await ctx.newPage();
    page.on('console', m => { if ((m.type() === 'error' || m.type() === 'warning') && !(LIVE && COUNTERS.test(m.text() + ' ' + (m.location().url || '')))) errors.push(query + ': ' + m.text()); });
    page.on('pageerror', e => errors.push(query + ': pageerror: ' + e.message));
    if (first) await first(page);
    await page.goto(base + query, { waitUntil: 'networkidle' });
    return page;
  };
  // A page loads only the scripts of the site that it needs (site/data/index.json names them). A test that draws with one of them on an empty page asks for it
  const load = (page, name) => page.evaluate(n => new Promise((done, lost) => { const s = document.createElement('script'); s.src = 'site/' + n + '.js' + /(\?.*)?$/.exec(document.querySelector('script[src*="site/book.js"]').getAttribute('src'))[0]; s.onload = () => done(); s.onerror = () => lost(new Error('site/' + n + '.js did not load')); document.head.appendChild(s); }), name);
  // A page with data of the test's own, in place of a unit's or a problem set's: the index names the scripts that these data need, as tools/uses.js writes it for the real ones
  const indexFor = (code, data, fresh) => r => {   // worked out when the page asks, because a test may change its data between two visits
    const index = JSON.parse(fs.readFileSync(path.join(DATA, 'index.json'), 'utf8')), o = index.open.concat(index.parties || []).find(x => x.code === code);
    o.uses = Object.assign({}, o.uses, { book: USES.inOrder(USES.look(data, new Set())) }, fresh ? { fresh } : {});
    return r.fulfill({ contentType: 'application/json', body: JSON.stringify(index) });
  };
  const cellOf = async (page, row, n) => (await page.locator('#confirm table.t').first().locator('tr', { hasText: row }).locator('td').nth(n).innerText()).trim();

  // ---------- a unit ----------
  // the rows of "I can": the goal, the questions that test it, the marks and what they say
  const goalRows = async page => {
    const rows = await page.locator('#confirm table.t').nth(1).locator('tbody tr').evaluateAll(list => list.map(tr => { const c = [...tr.children].map(x => x.textContent.trim()); return { goal: c[0], from: c[1], marks: c[2], says: c[3] }; }));
    const one = '\\d+(\\([a-z](, [a-z])*\\)| \\(in part\\))?', named = new RegExp('^' + one + '(, ' + one + ')*$');   // 1, 5(a, b), 9 (in part)
    for (const r of rows) if (!named.test(r.from)) throw new Error('the goal "' + r.goal + '" says that it comes from "' + r.from + '"');
    return rows;
  };
  // the head of the page: where the unit or the problem set stands, as blueprint/places.json has it
  async function place(page, data, code) {
    const b = blockOf(code), set = isSet(code), got = await page.evaluate(() => {
      const t = (s, all) => { const list = Array.from(document.querySelectorAll('#unit ' + s)).map(e => e.textContent.replace(/\s+/g, ' ').trim()); return all ? list : list[0]; };
      return { cls: document.getElementById('unit').className, plate: t('.fhead .plate'), over: t('.fhead .over'), crumbs: t('.crumbs'), back: Array.from(document.querySelectorAll('#unit .crumbs a')).map(a => a.getAttribute('href')), title: document.title, stamp: t('#confirm .chop'),
        own: ['.crumbs', '.fhead', '.rooms', '.how', '.inbook', '.room > h2', '#confirm .next', '#confirm .sidebyside'].map(s => t(s, true).join(' ')).join(' ') };
    });
    const want = { cls: 'wrap ' + colourOf(code), plate: plateOf(code), over: b ? 'Blk ' + b.no + ' · Level ' + spotOf(code).level + (set ? ': Problems' : ' · ' + INDEX.floors[sectionOf(code)]) : PLACES.playground.title,
      crumbs: 'Workbook › ' + (b ? 'Blk ' + b.no + ': ' + b.title + ' › Level ' + spotOf(code).level : 'The playground') };
    if (got.cls.replace(/ zero$/, '') !== want.cls) throw new Error(code + ': the page has the class "' + got.cls + '", not "' + want.cls + '"');
    for (const k of ['plate', 'over', 'crumbs']) if (got[k] !== want[k]) throw new Error(code + ': ' + k + ' says "' + got[k] + '", not "' + want[k] + '"');
    if (got.back.join() !== './,./#' + colourOf(code)) throw new Error(code + ': the way back is ' + got.back.join(', '));
    if (!got.title.includes(set && b ? addressOf(code) : plateOf(code).replace(/^Playground$/, 'playground')) || !got.title.endsWith('· Workbook')) throw new Error(code + ': the page is called "' + got.title + '"');
    if (!set && !got.stamp.endsWith(code)) throw new Error(code + ': the stamp says "' + got.stamp + '"');
    const old = /\bBlk [AB]\d|\bfloors? \d|\bpart(?:y|ies)\b|\b[AB]\d-0\d/i.exec(got.own);
    if (old) throw new Error(code + ': the page still says "' + old[0] + '": ' + got.own.slice(Math.max(0, old.index - 40), old.index + 60));
  }
  // the line under the title: a link that opens the booklet at the first page of this unit, with its pages and its date
  async function onPaper(page, data, code) {
    const b = bookletOf(code), href = await page.locator('.fhead + .inbook a').getAttribute('href'), says = await page.locator('.fhead + .inbook').textContent();
    if (href !== b.file + '#page=' + data.at[0]) throw new Error(code + ': the booklet link opens ' + href);
    if (!says.includes('pages ' + data.at[0] + ' to ' + data.at[1]) || !says.includes('edition of ' + dateOf(b))) throw new Error(code + ': the booklet line says "' + says + '"');
    const pages = await page.locator('#unit .qhead .pg').allInnerTexts(), want = (data.stairs || data.questions).concat(data.doors || [], (data.letters || []).filter(l => l.parts.length)).map(x => 'page ' + x.page);
    if (pages.join() !== want.join()) throw new Error(code + ': the questions stand on ' + pages.join(', ') + ', and the booklet has them on ' + want.join(', '));
  }
  // the foot of the page: where to go next, with its address. After a unit comes the next one of its level, and after the last
  // one the problem set of the level. After a problem set comes the next level, block or playground. Where the next unit is for HL
  // only there are two ways: SL goes on to the next unit for both or, after the last one, to the SL questions of the problem set
  async function waysOn(page, data, code) {
    const links = await page.locator('#confirm .next a').evaluateAll(list => list.map(a => a.getAttribute('href')));
    const sections = Object.keys(INDEX.floors), then = sections[sections.indexOf(sectionOf(code)) + 1];
    let want;
    if (isSet(code)) {
      const first = then && INDEX.open.find(o => colourOf(then) === colourOf(code) ? sectionOf(o.code) === then : colourOf(o.code) === colourOf(then));
      want = first ? [first.code] : [];
    } else want = (data.sl ? [data.sl.code, data.next] : [data.next]).filter(isOpen);
    const go = want.length ? want.map(c => '?u=' + c) : ['./'];   // where the next one has no page yet, the way on is the list of what is there
    if (links.join() !== go.join()) throw new Error(code + ': the ways on are ' + links.join(', ') + ', not ' + go.join(', '));
    const plates = (await page.locator('#confirm .next .plate').allInnerTexts()).map(tidy), names = tidy(await page.locator('#confirm .next').innerText());
    const shown = isSet(code) ? want : data.sl ? [data.sl.code, data.next] : [data.next];
    if (plates.join() !== shown.filter(c => blockOf(c) || !isSet(c)).map(plateOf).join()) throw new Error(code + ': the plates of the ways on say ' + plates.join(', ') + ', and they are ' + shown.map(plateOf).join(', '));
    if (!isSet(code)) shown.forEach(c => { if (!names.includes(titleOf(c))) throw new Error(code + ': the ways on do not name "' + titleOf(c) + '": ' + names); });
    if (!data.sl) return;
    const ways = (await page.locator('#confirm .next .way').allInnerTexts()).map(tidy);
    if (ways.length !== 2 || !/^SL /.test(ways[0]) || !ways[0].endsWith(isSet(data.sl.code) ? 'questions ' + data.sl.from + ' to ' + data.sl.to : titleOf(data.sl.code)) || !/^HL /.test(ways[1])) throw new Error(code + ': the two ways on say ' + JSON.stringify(ways));
  }
  // "goals": one blank of each question is right only at the second check. The page's words for each goal are compared with
  // a count made here from the data, and so are the parts that it names
  async function goals(code, door) {
    const data = JSON.parse(fs.readFileSync(path.join(DATA, door.toLowerCase() + '.json'), 'utf8'));
    for (const every of [1, 3]) {   // in every question, and in one question of three
      const page = await open('?u=' + code), late = {};
      for (const [i, q] of data.stairs.entries()) {
        const x = i % every ? null : fieldsOf(q)[0];
        if (x) late[q.q] = x.fk.split('.').slice(0, 2).join('.');
        await answer(page, 'q' + q.q, q, x ? { key: late[q.q], how: 'second' } : null);
      }
      const rows = await goalRows(page);
      data.can.forEach((goal, g) => {
        const t = { got: 0, second: 0, max: 0, from: [] };
        data.stairs.forEach(q => {
          const mine = q.parts.map((p, pi) => [p, pi]).filter(([p]) => (p.can || q.can).includes(g));
          mine.forEach(([p, pi]) => {
            const n = p.mk.length, slow = late[q.q] && late[q.q].split('.')[0] === String(pi) ? 1 : 0, got = Math.min(p.m, n - slow);
            t.got += got; t.second += Math.min(p.m - got, slow); t.max += p.m;
          });
          if (mine.length) t.from.push(q.q + (mine.length === q.parts.length ? '' : mine.every(([p]) => p.p) ? '(' + [...new Set(mine.map(([p]) => p.p))].join(', ') + ')' : ' (in part)'));   // two parts may share a letter
        });
        const say = t.got / t.max >= 0.85 ? 'ready for a new example' : (t.got + t.second) / t.max >= 0.85 ? 'corrected' : 'marked';
        const r = rows[g], where = code + ', goal "' + goal + '"';
        if (r.goal !== goal || r.from !== t.from.join(', ')) throw new Error(where + ': the page names ' + r.from + ', and its parts are ' + t.from.join(', '));
        if (r.marks !== t.got + ' of ' + t.max || r.says !== say) throw new Error(where + ': the page says ' + r.marks + ', ' + r.says + ', and it should be ' + t.got + ' of ' + t.max + ', ' + say);
      });
      await page.context().close();
      console.log(code + '  goals: ' + rows.map(r => r.from + ': ' + r.marks + ', ' + r.says).join(' · '));
    }
  }

  async function flat(code, door) {
    const data = JSON.parse(fs.readFileSync(path.join(DATA, door.toLowerCase() + '.json'), 'utf8'));
    let page = await open('?u=' + code);
    for (const [id, item] of itemsOf(data)) await answer(page, id, item);
    const want = data.marks;
    const rows = [['The stairs', want.stairs]];
    if (data.doors.length) rows.push(['Knock next door', want.doors]);
    if (data.letters.length) rows.push(['Letterbox', want.letters]);
    for (const [row, m] of rows) { const got = await cellOf(page, row, 2); if (got !== m + ' of ' + m) throw new Error(code + ': ' + row + ' shows ' + got + ', not ' + m + ' of ' + m); }
    if (!(await page.locator('#confirm .window.lit').count())) throw new Error(code + ': the window did not light');
    if (!(await page.locator('#confirm .chop:not(.off)').count())) throw new Error(code + ': no stamp');
    const cans = await page.locator('#confirm table.t').nth(1).locator('tbody tr td:last-child').allInnerTexts();
    if (cans.length !== data.can.length || cans.some(c => c !== 'ready for a new example')) throw new Error(code + ': the "I can" rows say ' + cans.join(', '));
    // a mark with words only: its note stands under the words, once the model answer is open
    for (const [id, item] of itemsOf(data)) for (const mk of item.parts.flatMap(p => p.mk)) if (mk.pt && mk.why && !(mk.f && mk.f.length)) {
      const notes = (await page.locator(sel(id) + ' .mk .why').allInnerTexts()).map(tidy), want = tidy(plain(mk.why));
      if (!notes.some(n => n.endsWith(want))) throw new Error(code + ', ' + id + ': the note "' + want + '" is not on the page');
    }
    await place(page, data, code);
    await onPaper(page, data, code);
    await waysOn(page, data, code);
    const diagrams = await umlsMarked(page, itemsOf(data), code), logic = await logicMarked(page, itemsOf(data), code), networks = await networksMarked(page, itemsOf(data), code), adts = await adtsMarked(page, itemsOf(data), code), nns = await nnsMarked(page, itemsOf(data), code), dbs = await dbsMarked(page, itemsOf(data), code), mls = await mlsMarked(page, itemsOf(data), code);
    await narrow(page, code);
    await page.reload({ waitUntil: 'networkidle' });
    if ((await cellOf(page, 'The stairs', 2)) !== want.stairs + ' of ' + want.stairs || !(await page.locator('#confirm .window.lit').count())) throw new Error(code + ': the marks were lost on a reload');
    await page.goto(base, { waitUntil: 'networkidle' });
    await lit(page, [code]);
    await page.context().close();

    page = await open('?u=' + code);
    const count = { traps: 0, owns: 0, wrongs: 0, nearly: 0, curly: 0 };
    await trapsAndWrongs(page, itemsOf(data), count);
    const after = await cellOf(page, 'The stairs', 2);   // a unit's window is for marking the unit, so only the marks are checked here
    if (after !== '0 of ' + want.stairs) throw new Error(code + ': wrong answers show ' + after + ' on the stairs');
    const shown = await goalRows(page);
    // a goal with points to tick is not fully marked here, and then its row says nothing yet
    if (shown.some(r => r.says && r.says !== 'marked') || shown.some(r => r.marks && !r.marks.startsWith('0 of '))) throw new Error(code + ': every answer was wrong, and the "I can" rows say ' + shown.map(r => r.marks + ' ' + r.says).join(', '));
    await page.context().close();
    const blanks = itemsOf(data).reduce((n, x) => n + fieldsOf(x[1]).length, 0);
    console.log(code + '  full marks ' + rows.map(r => r[1]).join(' + ') + ' · ' + blanks + ' blanks · ' + count.traps + ' traps · ' + count.owns + ' rows of the learner\'s own · ' + count.wrongs + ' items wrong, then shown, no marks' + exactSays(count) +
      (diagrams ? ' · ' + diagrams + ' class diagrams in the model answers: as the data says, words of 12 px or more at 320, 360 and 390 px' : '') + (logic ? ' · ' + logic + ' pictures of logic in the model answers: as the data says, words of 9 px or more at 320, 360 and 390 px' : '') +
      (networks ? ' · ' + networks + ' pictures of networks in the model answers, in the same way' : '') + (adts ? ' · ' + adts + ' pictures of lists and trees in the model answers, in the same way' : '') + (nns ? ' · ' + nns + ' pictures of neurons, sheets and trays in the model answers, in the same way' : '') + (dbs ? ' · ' + dbs + ' tables and diagrams of a database in the model answers, in the same way' : '') + (mls ? ' · ' + mls + ' drawings of machine learning in the model answers, in the same way' : ''));
  }

  // ---------- a problem set ----------
  async function party(code, door) {
    const data = JSON.parse(fs.readFileSync(path.join(DATA, door.toLowerCase() + '.json'), 'utf8'));
    // a level whose units are all HL has one paper, for HL: its questions are the paper, and none is an extra one
    const hlPaper = data.questions.every(q => q.hl), extra = q => !!q.hl && !hlPaper;
    const sl = data.questions.filter(q => !extra(q)), hl = data.questions.filter(extra);
    const marks = hlPaper ? { sl: data.marks.hl, hl: 0 } : data.marks;
    const slRow = 'Questions ' + sl[0].q + ' to ' + sl[sl.length - 1].q, hlRow = 'for HL';
    // the windows: one for each unit of the level, or one for each level when the set mixes the whole block
    const units = data.whole ? [...new Set(data.flats.map(sectionOf))].map(sec => ({ name: 'the level of ' + sec, plate: 'Level ' + levelOf(sec), has: c => sectionOf(c) === sec })) : data.flats.map(c => ({ name: c, plate: plateOf(c), has: x => x === c }));
    const wins = async page => page.locator('.wins .win').evaluateAll(list => list.map(w => ({ lit: w.classList.contains('lit'), again: w.classList.contains('again'), says: w.querySelector('.s').textContent, plate: w.querySelector('.plate').textContent.trim() })));
    const all = async (page, spoil) => { for (const q of data.questions) await answer(page, 'q' + q.q, q, spoil && spoil.q === q.q ? spoil : null); };

    // 1. all right
    let page = await open('?u=' + code);
    await all(page);
    await umlsMarked(page, itemsOf(data), code);   // class diagrams in the model answers, as the data says
    await logicMarked(page, itemsOf(data), code);  // and pictures of logic
    await networksMarked(page, itemsOf(data), code);  // and of networks
    await adtsMarked(page, itemsOf(data), code);      // and of lists and trees
    await nnsMarked(page, itemsOf(data), code);       // and of neurons, sheets and trays
    await dbsMarked(page, itemsOf(data), code);       // and tables and diagrams of a database
    await mlsMarked(page, itemsOf(data), code);       // and drawings of machine learning
    if ((await cellOf(page, slRow, 2)) !== marks.sl + ' of ' + marks.sl) throw new Error(code + ': SL marks show ' + await cellOf(page, slRow, 2));
    if (hl.length && (await cellOf(page, hlRow, 2)) !== marks.hl + ' of ' + marks.hl) throw new Error(code + ': HL marks show ' + await cellOf(page, hlRow, 2));
    let w = await wins(page);
    if (w.length !== units.length || w.some(x => !x.lit)) throw new Error(code + ': not every window lit: ' + JSON.stringify(w));
    if (w.map(x => x.plate).join() !== units.map(u => u.plate).join()) throw new Error(code + ': the plates under the windows say ' + w.map(x => x.plate).join(', ') + ', not ' + units.map(u => u.plate).join(', '));
    const head = tidy(await page.locator('.fhead h1').textContent()), headWant = setNameOf(code, data.whole) + ': ' + data.title;
    if (head !== headWant) throw new Error(code + ': the page is headed "' + head + '", not "' + headWant + '"');
    await place(page, data, code);
    await onPaper(page, data, code);
    await waysOn(page, data, code);
    await narrow(page, code);
    const meta = await page.locator('.fhead .meta').textContent(), tags = await page.locator('#unit .qhead .hl').count();
    if (/HL only/.test(meta) !== hlPaper) throw new Error(code + ': the head of the page says "' + meta + '"');
    if (tags !== hl.length) throw new Error(code + ': ' + tags + ' questions carry an HL tag, and ' + hl.length + ' are extra ones for HL');
    for (const q of data.questions) {
      const from = await page.locator(sel('q' + q.q) + ' .camefrom .doorlink').evaluateAll(list => list.map(a => a.getAttribute('href')));
      if (from.join() !== q.from.map(c => '?u=' + c).join()) throw new Error(code + ' q' + q.q + ': came from ' + from.join());
      const toMark = q.parts.reduce((n, p) => n + p.mk.length, 0);
      if ((await page.locator(sel('q' + q.q) + ' .src').count()) !== toMark) throw new Error(code + ' q' + q.q + ': not every mark says where it came from');
    }
    const thick = await page.locator('#unit input.thick').count();
    const boxes = data.questions.reduce((n, q) => n + fieldsOf(q).filter(x => x.f.box).length, 0);
    if (thick !== boxes) throw new Error(code + ': ' + thick + ' thick boxes drawn for ' + boxes);
    // a zero with a stroke, only where the plan asks for it: the note is shown, and code and the boxes are set with it
    const zero = await page.evaluate(() => {
      const feat = s => { const e = document.querySelector(s); return !!e && /zero/.test(getComputedStyle(e).fontFeatureSettings); };
      return { note: Array.from(document.querySelectorAll('.how p')).some(p => /a zero has a stroke/.test(p.textContent)), code: feat('#unit code'), box: feat('#unit .fld input') };
    });
    if (zero.note !== !!data.zero || zero.code !== !!data.zero || zero.box !== !!data.zero) throw new Error(code + ': the zero with a stroke is ' + JSON.stringify(zero) + ', and the data says ' + !!data.zero);
    await page.reload({ waitUntil: 'networkidle' });
    if ((await cellOf(page, slRow, 2)) !== marks.sl + ' of ' + marks.sl || (await wins(page)).some(x => !x.lit)) throw new Error(code + ': the marks were lost on a reload');
    await page.goto(base, { waitUntil: 'networkidle' });
    await lit(page, [code]);
    await page.context().close();

    // 5. one unit at a time (one level at a time, in the set of a whole block) loses one mark: only its window stays dark
    let dark = 0;
    for (const unit of units) {
      const flatCode = unit.name;
      let spoil = null;
      data.questions.forEach(q => q.parts.forEach((p, pi) => p.mk.forEach((mk, mi) => {
        if (spoil || !mk.src.every(unit.has)) return;
        if (mk.f && mk.f.some(f => !f.guess)) spoil = { q: q.q, key: pi + '.' + mi, how: 'shown' };
        else if (mk.pt && !mk.f) spoil = { q: q.q, key: pi + '.' + mi, how: 'unticked' };
      })));
      if (!spoil) throw new Error(code + ': no mark comes from ' + flatCode + ' alone');
      page = await open('?u=' + code);
      await all(page, spoil);
      w = await wins(page);
      units.forEach((u, i) => {
        const c = u.name;
        if (u === unit) { if (w[i].lit || !w[i].again || w[i].says.indexOf('question ' + spoil.q) < 0) throw new Error(code + ': ' + c + ' should ask for a visit after question ' + spoil.q + ': ' + JSON.stringify(w[i])); }
        else if (!w[i].lit) throw new Error(code + ': ' + c + ' went dark when ' + flatCode + ' lost a mark');
      });
      dark++;
      await page.context().close();
    }

    // 6. a mark on a second look: the window lights, the mark is not counted
    const first = data.questions[0], firstKey = fieldsOf(first).find(x => !x.f.guess).key;
    const part = first.parts[Number(firstKey.split('.')[0])];
    page = await open('?u=' + code);
    await all(page, { q: first.q, key: firstKey, how: 'second' });
    const lost = part.mk.length > part.m ? 0 : 1;
    const row = extra(first) ? hlRow : slRow, max = extra(first) ? marks.hl : marks.sl;
    if ((await cellOf(page, row, 2)) !== (max - lost) + ' of ' + max) throw new Error(code + ': after a second look the marks show ' + await cellOf(page, row, 2));
    if ((await wins(page)).some(x => !x.lit)) throw new Error(code + ': a second look should still light the window');
    if (lost && !/second look/.test(await page.locator('#confirm').innerText())) throw new Error(code + ': no word about the second look');
    await page.context().close();

    // 7. an SL learner marks the SL questions only: every unit with SL marks lights, and the set counts as marked
    let slOnly = '';
    if (hl.length) {
      page = await open('?u=' + code);
      for (const q of sl) await answer(page, 'q' + q.q, q);
      w = await wins(page);
      units.forEach((u, i) => {
        const c = u.name;
        const inSl = sl.some(q => q.parts.some(p => p.mk.some(mk => mk.src.some(u.has))));
        if (inSl && !w[i].lit) throw new Error(code + ': with the SL questions right, the window of ' + c + ' stays dark: ' + w[i].says);
        if (!inSl && (w[i].lit || !/^For HL/.test(w[i].says))) throw new Error(code + ': ' + c + ' has no SL marks and says: ' + w[i].says);
      });
      slOnly = ' · SL alone lights ' + w.filter(x => x.lit).length + ' of ' + w.length + ' windows';
      await page.goto(base, { waitUntil: 'networkidle' });
      await lit(page, [code]);
      await page.context().close();
    }

    // 2 to 4. traps and wrong answers
    page = await open('?u=' + code);
    const count = { traps: 0, owns: 0, wrongs: 0, nearly: 0, curly: 0 };
    await trapsAndWrongs(page, itemsOf(data), count);
    if ((await wins(page)).some(x => x.lit)) throw new Error(code + ': a window lit with wrong answers only');
    if ((await cellOf(page, slRow, 2)) !== '0 of ' + marks.sl) throw new Error(code + ': wrong answers show ' + await cellOf(page, slRow, 2));
    await page.context().close();
    const blanks = data.questions.reduce((n, q) => n + fieldsOf(q).length, 0);
    console.log(code + '    full marks ' + marks.sl + (hlPaper ? ', HL only' : '') + (hl.length ? ' + ' + marks.hl + ' for HL' : '') + ' · ' + blanks + ' blanks · ' + boxes + ' thick boxes · ' + dark + ' windows went dark one at a time' + slOnly + ' · ' + count.traps + ' traps · ' + count.wrongs + ' questions wrong, then shown, no marks' + exactSays(count));
  }

  // ---------- the landing page ----------
  // the windows that are lit, in the picture of the estate and in the lists under it
  async function lit(page, codes) {
    const at = list => list.map(a => new URLSearchParams(a.getAttribute('href')).get('u')).sort();
    const inPicture = await page.locator('#estate .hood .bay.lit').evaluateAll(list => list.map(a => a.getAttribute('href')));
    const inLists = await page.locator('#floors .ucard').evaluateAll(list => list.filter(a => a.querySelector('.window.lit')).map(a => a.getAttribute('href')));
    const want = [...codes].sort().map(c => '?u=' + c).join();
    if (inPicture.sort().join() !== want) throw new Error('the picture of the estate has lit windows at ' + inPicture.join(', ') + ', not at ' + want);
    if (inLists.sort().join() !== want) throw new Error('the lists have lit windows at ' + inLists.join(', ') + ', not at ' + want);
    const tally = tidy(await page.locator('#estate .tally').innerText()), sets = codes.filter(isSet).length;
    if (tally !== 'Marked so far: ' + (codes.length - sets) + ' of the ' + INDEX.open.length + (INDEX.open.length === INDEX.flats.length ? ' units, and ' : ' units that are open, and ') + sets + ' of the ' + INDEX.parties.length + ' problem sets.') throw new Error('the line under the estate says "' + tally + '"');
  }
  async function home() {
    const page = await open('', { acceptDownloads: true });
    const say = async text => { await page.locator('#code').fill(text); await page.locator('.codeform button').click(); };
    const msg = async () => tidy(await page.locator('#doorcode .codemsg').innerText());
    const one = INDEX.open.find(o => blockOf(o.code) && !spotOf(o.code).playground), at = spotOf(one.code), play = INDEX.open.find(o => spotOf(o.code).playground), set = INDEX.parties.find(p => blockOf(p.code));
    const closed = INDEX.flats.map(f => f[0]).find(c => !isOpen(c)), closedSet = Object.keys(INDEX.floors).find(c => !isOpen(c)), cards = INDEX.open.length + INDEX.parties.length;

    // the box answers with a sentence what it cannot open. A sentence goes when the next one comes
    const says = [['', /^Key in the code or the address/], ['zz-9999', /^This box does not understand "zz-9999"\. Key in a code, such as /], ['hello', /^This box does not understand "hello"/], ['A1', /^A1 is Blk 1, /], ['Blk 99 #01-01', /^The estate has no Blk 99\./], [addressOf(one.code).slice(0, -2) + '99', /^Blk \d+ has no #\d\d-99\. Level \d has /]];
    for (const c of [closed, closedSet]) if (c) says.push([c, / has no answers on the site yet\.$/], [addressOf(c), / has no answers on the site yet\.$/]);
    for (const [text, want] of says) { await say(text); if (!want.test(await msg())) throw new Error('home: "' + text + '" got: ' + await msg()); }
    if ((await page.locator('#doorcode .codemsg').getAttribute('role')) !== 'status') throw new Error('home: a screen reader does not hear what the box says');
    // an address that is in more than one block: the box asks which one, with a link to each that is open
    const shared = Object.keys(PLACES.units).filter(c => plateOf(c) === plateOf(one.code));
    if (shared.length > 1) {
      await say(plateOf(one.code));
      const links = await page.locator('#doorcode .choices a').evaluateAll(list => list.map(a => a.getAttribute('href') + ' ' + a.textContent)), want = shared.filter(isOpen).map(c => '?u=' + c + ' ' + addressOf(c) + ': ' + titleOf(c));
      if (!/^Which block\?/.test(await msg()) || links.join('|') !== want.join('|')) throw new Error('home: ' + plateOf(one.code) + ' offers ' + links.join('|') + ', not ' + want.join('|'));
    }

    // the estate: every block with its levels from the top down, every unit and every problem set at its address
    const seen = await page.evaluate(() => Array.from(document.querySelectorAll('#estate .hood > section')).map(s => ({ id: s.id, cls: s.className, head: s.querySelector('h3').textContent.replace(/\s+/g, ' ').trim(),
      levels: Array.from(s.querySelectorAll('.storey')).map(r => ({ name: r.querySelector('.lv').textContent.replace(/\s+/g, ' ').trim(), bays: Array.from(r.querySelectorAll('.bay')).map(b => [b.textContent.replace(/\s+/g, ' ').trim(), b.getAttribute('href')]) })),
      lawn: Array.from(s.querySelectorAll('.lawn .bay')).map(b => [b.textContent.replace(/\s+/g, ' ').trim(), b.getAttribute('href')]) })));
    const named = c => { const f = INDEX.flats.find(x => x[0] === c); return [(isSet(c) && !blockOf(c) ? titleOf(c) : plateOf(c) + ' ' + titleOf(c)) + (f && f[3] ? ', HL only' : '') + ', ' + (isOpen(c) ? 'not marked yet' : 'not on the site yet'), isOpen(c) ? '?u=' + c : null]; };
    const everything = Object.keys(PLACES.units).concat(Object.keys(PLACES.problems)), onLevel = (no, level) => everything.filter(c => spotOf(c).block === no && spotOf(c).level === level).sort((x, y) => spotOf(x).flat - spotOf(y).flat).map(named);
    const order = Object.keys(INDEX.floors), drawn = PLACES.blocks.concat([PLACES.playground]).sort((x, y) => order.indexOf(x.levels[0]) - order.indexOf(y.levels[0])).map(b => {
      const levels = b.no ? [b.problems].concat(b.levels.map((x, i) => b.levels.length - i)).map(n => ({ name: 'Level ' + n + ' ' + (n === b.problems ? 'Problems' : INDEX.floors[b.levels[n - 1]]), bays: onLevel(b.no, n) })) : [];
      return { id: b.no ? 'blk-' + b.no : 'playground', cls: 'eblk ' + (b.no ? 'blk-' + b.no : 'playground'), head: (b.no ? 'Blk ' + b.no : 'Playground') + ' ' + b.title, levels, lawn: b.no ? [] : everything.filter(c => b.levels.includes(sectionOf(c))).map(named) };
    });
    drawn.forEach((b, i) => { if (JSON.stringify(seen[i]) !== JSON.stringify(b)) { const k = ['id', 'cls', 'head', 'levels', 'lawn'].find(x => JSON.stringify((seen[i] || {})[x]) !== JSON.stringify(b[x])); throw new Error('home: the picture of ' + b.head + ' differs from blueprint/places.json in its ' + k + ':\n  ' + JSON.stringify((seen[i] || {})[k]).slice(0, 400) + '\n  ' + JSON.stringify(b[k]).slice(0, 400)); } });
    if (seen.length !== drawn.length) throw new Error('home: ' + seen.length + ' places are drawn, and the estate has ' + drawn.length);
    const keyed = (await page.locator('#estate .key li').allInnerTexts()).map(tidy), every = INDEX.open.length === INDEX.flats.length;
    if (keyed.length !== (every ? 4 : 5) || keyed.some(x => /not here yet/.test(x)) === every) throw new Error('home: ' + INDEX.open.length + ' of ' + INDEX.flats.length + ' units are open, and the key under the picture says ' + keyed.join(' | '));
    await lit(page, []);

    // the lists: a card for every open unit and problem set, beside the booklet that holds it, with its pages and its date
    const panels = await page.locator('#floors .panel').evaluateAll(list => list.map(p => ({ cls: p.className, head: p.querySelector('h2').textContent.replace(/\s+/g, ' ').trim(), booklet: p.querySelector('.inbook a').getAttribute('href'), text: p.querySelector('.inbook').textContent, cards: Array.from(p.querySelectorAll('.ucard')).map(a => [a.getAttribute('href').slice(3), a.querySelector('.plate').textContent.trim(), a.querySelector('.s').textContent]) })));
    const listed = panels.flatMap(p => p.cards.map(c => c[0]));
    if (listed.length !== cards || new Set(listed).size !== cards || !listed.every(isOpen)) throw new Error('home: ' + listed.length + ' cards for ' + INDEX.open.length + ' units and ' + INDEX.parties.length + ' problem sets');
    for (const p of panels) {
      const first = p.cards[0][0], b = blockOf(first), its = bookletOf(first), level = b && spotOf(first).level;
      if (p.cls !== 'panel ' + colourOf(first) || p.head !== (b ? 'Blk ' + b.no + ' · Level ' + level + ' ' + (isSet(first) ? 'Problems' : INDEX.floors[sectionOf(first)]) : 'Playground ' + PLACES.playground.title)) throw new Error('home: the list of ' + first + ' is headed "' + p.head + '", with the class "' + p.cls + '"');
      if (p.booklet !== its.file || p.cards.some(c => bookletOf(c[0]) !== its)) throw new Error('home: "' + p.head + '" links ' + p.booklet + ', and its units are in ' + its.file);
      if (!p.text.includes(its.pages + ' pages') || !p.text.includes(dateOf(its))) throw new Error('home: "' + p.head + '" has no pages or date beside its booklet: ' + p.text);
      p.cards.forEach(([code, plate, line]) => { if (plate !== (isSet(code) && !blockOf(code) ? 'Problems' : plateOf(code)) || !line.startsWith(code + ' · ')) throw new Error('home: the card of ' + code + ' says ' + plate + ', ' + line); });
    }
    if (new Set(panels.map(p => p.booklet)).size !== Object.keys(INDEX.booklets).length) throw new Error('home: not every booklet of the index is beside its units');

    // the labs: one link for each, under its block, with the unit that it belongs to
    const labs = await page.locator('#labs .lablist li').evaluateAll(list => list.map(li => [li.querySelector('a').getAttribute('href'), li.querySelector('a').textContent, li.querySelector('.s').textContent, li.parentNode.previousSibling.textContent]));
    const held = INDEX.open.filter(o => o.lab).map(o => { const b = blockOf(o.code), name = o.lab.slice(5); return ['?u=' + o.code + '&do=lab', name[0].toUpperCase() + name.slice(1), (b ? plateOf(o.code) + ' ' : '') + titleOf(o.code) + (INDEX.flats.find(f => f[0] === o.code)[3] ? ' HL' : ''), b ? 'Blk ' + b.no + ': ' + b.title : 'The playground: ' + PLACES.playground.title]; });
    if (labs.length !== held.length || held.some(h => !labs.some(l => l.join('|') === h.join('|')))) throw new Error('home: the list of labs holds ' + labs.length + ', and ' + held.length + ' units have one: ' + JSON.stringify(held.find(h => !labs.some(l => l.join('|') === h.join('|')))));

    // with the keyboard: from the box to the line that leads past the picture, and from there to the lists
    await say('');   // no links in the answer of the box
    await page.locator('#code').focus();
    for (let i = 0; i < 2; i++) await page.keyboard.press('Tab');
    const skip = await page.evaluate(() => { const a = document.activeElement, r = a.getBoundingClientRect(), cs = getComputedStyle(a); return { href: a.getAttribute('href'), seen: r.width > 40 && r.height > 15, ring: cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) >= 2 }; });
    if (skip.href !== '#floors' || !skip.seen || !skip.ring) throw new Error('home: after the box the focus is on ' + JSON.stringify(skip) + ', not on the way past the picture');
    await page.keyboard.press('Tab');
    const bay = await page.evaluate(() => { const a = document.activeElement, cs = getComputedStyle(a); return { bay: a.classList.contains('bay'), ring: cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) >= 2 }; });
    if (!bay.bay || !bay.ring) throw new Error('home: the next stop is not a window of the estate with a focus ring');
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Enter');
    await page.keyboard.press('Tab');
    if (!(await page.evaluate(() => !!document.activeElement.closest('#floors')))) throw new Error('home: the line that skips the picture does not lead to the lists');

    // each form of an address opens its page, and so do the codes of the first booklets
    const forms = [one.code, ' ' + one.door.toLowerCase().replace('-', ' ') + ' ', addressOf(one.code), at.block + ' ' + plateOf(one.code), at.block + '-' + two(at.level) + two(at.flat)].map(t => [t, one.code]);
    if (play) forms.push([addressOf(play.code), play.code], [play.code, play.code]);
    if (set) forms.push([set.code, set.code], [addressOf(set.code), set.code], [set.door, set.code]);
    for (const [text, code] of forms) {
      await page.goto(base, { waitUntil: 'networkidle' });
      await say(text);
      await page.waitForURL('**/?u=' + code);
      await page.locator('#unit .fhead h1').waitFor();
    }
    // #01-01 alone opens the one of the block that is open on the page
    const other = INDEX.open.find(o => blockOf(o.code) && spotOf(o.code).block !== at.block && plateOf(o.code) === plateOf(one.code));
    if (other) {
      await page.goto('about:blank');
      await page.goto(base + '#' + colourOf(other.code), { waitUntil: 'networkidle' });
      if (!(await page.locator('#' + colourOf(other.code)).evaluate(e => { const r = e.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; }))) throw new Error('home: #' + colourOf(other.code) + ' does not show its block');
      await say(plateOf(other.code));
      await page.waitForURL('**/?u=' + other.code);
    }
    // in a link, an old door code and an address lead to the page as well, and what is not open is said
    for (const [text, code] of [[one.door, one.code], [addressOf(one.code), one.code], [set.door, set.code]]) {
      await page.goto(base + '?u=' + encodeURIComponent(text), { waitUntil: 'networkidle' });
      await page.waitForURL('**/?u=' + code);
      await page.locator('#unit .fhead h1').waitFor();
    }
    for (const c of [closed, closedSet]) {
      if (!c) continue;
      await page.goto(base + '?u=' + c, { waitUntil: 'networkidle' });
      if (!/no answers on the site yet/.test(await page.locator('.oops').innerText())) throw new Error('home: a link to ' + c + ' says nothing');
      if (!(await page.locator('.ucard').count())) throw new Error('home: a link to ' + c + ' does not show the units that are open');
    }
    // marks that this browser kept before the estate had its blocks: their door codes still light the right windows
    await page.goto(base, { waitUntil: 'networkidle' });
    const kept = [INDEX.open[0], INDEX.open[INDEX.open.length - 1], play, INDEX.parties[0], INDEX.parties[INDEX.parties.length - 1]].filter((x, i, l) => x && l.indexOf(x) === i);
    await page.evaluate(doors => { const flats = {}; doors.forEach(d => { flats[d] = { items: {}, done: 1767300000000 }; }); localStorage.setItem('ssbd.v1', JSON.stringify({ flats })); }, kept.map(o => o.door));
    await page.reload({ waitUntil: 'networkidle' });
    await lit(page, kept.map(o => o.code));
    await page.evaluate(() => localStorage.removeItem('ssbd.v1'));

    await page.goto(base + '?u=' + one.code, { waitUntil: 'networkidle' });
    await page.locator('#unit .fhead h1').waitFor();
    // mark one small thing there, then save, clear and load
    const data = JSON.parse(fs.readFileSync(path.join(DATA, one.door.toLowerCase() + '.json'), 'utf8'));
    const [id, item] = itemsOf(data).find(x => x[0].startsWith('q'));
    await answer(page, id, item);
    await page.goto(base, { waitUntil: 'networkidle' });
    const [download] = await Promise.all([page.waitForEvent('download'), page.locator('#keep button', { hasText: 'Save my marks' }).click()]);
    const file = path.join(os.tmpdir(), 'ssbd-marks-' + process.pid + '.json');
    await download.saveAs(file);
    const saved = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (!saved.data.flats[one.door].items[id]) throw new Error('home: the saved file does not hold the marks');
    const clear = page.locator('#keep button.link');
    await clear.click();
    await clear.click();
    await page.waitForLoadState('networkidle');
    if ((await page.evaluate(() => localStorage.getItem('ssbd.v1'))).indexOf(id) >= 0) throw new Error('home: the marks were not cleared');
    await page.locator('#marksfile').setInputFiles(file);
    await page.waitForFunction(k => (localStorage.getItem('ssbd.v1') || '').indexOf(k) >= 0, id);
    fs.writeFileSync(file, '{"what":"something else"}');
    await page.waitForLoadState('networkidle');
    await page.locator('#marksfile').setInputFiles(file);
    await page.locator('#keep .codemsg', { hasText: 'does not hold marks' }).waitFor();
    fs.unlinkSync(file);
    await page.context().close();
    console.log('home      ' + says.length + ' sentences of the box · ' + forms.length + ' codes and addresses opened their pages · the estate has ' + everything.length + ' places, ' + cards + ' of them open, and a way past it for the keyboard · ' + panels.length + ' lists with their booklets · ' + kept.length + ' marks under old door codes lit their windows · marks saved to a file, cleared, loaded again · a file of another kind is refused');
  }

  // ---------- one question with the keyboard alone ----------
  async function keys() {
    let pick = null;
    for (const o of INDEX.open) {
      const data = JSON.parse(fs.readFileSync(path.join(DATA, o.door.toLowerCase() + '.json'), 'utf8'));
      for (const q of data.stairs) {
        const fl = fieldsOf(q), points = q.parts.reduce((n, p) => n + p.mk.filter(mk => mk.pt).length, 0);
        if (!pick && fl.some(x => x.f.k === 'pick') && fl.some(x => x.f.k !== 'pick') && points && !fl.some(x => x.f.guess || isSql(x))) pick = { o, q, fl, points };   // SQL has its own test: "sql"
      }
    }
    if (!pick) throw new Error('keys: no question has a choice, a typed blank and a point');
    const id = 'q' + pick.q.q, page = await open('?u=' + pick.o.code);
    const active = () => page.evaluate(() => { const a = document.activeElement; const cs = getComputedStyle(a); return { tag: a.tagName, fk: a.getAttribute('data-fk'), key: a.getAttribute('data-key'), cls: a.className, value: a.value, checked: a.checked, ring: cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) >= 2, item: (a.closest('article') || {}).id || '' }; });
    // Tab from the top of the page until the first blank of the question has the focus
    let a = null, tabs = 0;
    for (; tabs < 400; tabs++) { await page.keyboard.press('Tab'); a = await active(); if (a.item === id && a.fk === pick.fl[0].fk) break; }
    if (!a || a.fk !== pick.fl[0].fk) throw new Error('keys: Tab never reached the first blank of ' + id);
    for (let i = 0; i < pick.fl.length; i++) {
      const x = pick.fl[i];
      a = await active();
      if (a.item !== id || a.fk !== x.fk) throw new Error('keys: after Tab the focus is on ' + JSON.stringify(a) + ', not on blank ' + x.fk);
      if (!a.ring) throw new Error('keys: no focus ring on blank ' + x.fk);
      if (x.f.k === 'pick') for (let n = 0; n <= x.f.a[0]; n++) await page.keyboard.press('ArrowDown');
      else await page.keyboard.type(right(x.f));
      a = await active();
      if (a.value !== right(x.f)) throw new Error('keys: blank ' + x.fk + ' holds ' + JSON.stringify(a.value) + ' after the keys for ' + JSON.stringify(right(x.f)));
      await page.keyboard.press('Tab');
    }
    a = await active();
    if (a.item !== id || !/\bcheck\b/.test(a.cls) || !a.ring) throw new Error('keys: after the last blank the focus is not on Check, with a ring: ' + JSON.stringify(a));
    await page.keyboard.press('Enter');
    for (let n = 0; n < pick.points; n++) {
      a = await active();
      if (a.item !== id || a.tag !== 'INPUT' || !a.key || a.checked) throw new Error('keys: the focus is not on the next point to tick: ' + JSON.stringify(a));
      if (!a.ring) throw new Error('keys: no focus ring on the tick box ' + a.key);
      await page.keyboard.press('Space');
      const b = await active();
      if (b.key !== a.key || !b.checked) throw new Error('keys: Space did not tick ' + a.key + ', or the focus moved: ' + JSON.stringify(b));
      await page.keyboard.press('Tab');
    }
    if (!(await page.locator(sel(id) + '.done').count())) throw new Error('keys: ' + id + ' is not marked');
    const res = await page.locator(sel(id) + ' .result').innerText();
    if (res.indexOf(pick.q.marks + ' of ' + pick.q.marks) !== 0) throw new Error('keys: the keyboard earned ' + res + ', not all ' + pick.q.marks + ' marks');
    // Enter in a typed blank also checks
    const other = itemsOf(JSON.parse(fs.readFileSync(path.join(DATA, pick.o.door.toLowerCase() + '.json'), 'utf8'))).find(x => x[0] !== id && fieldsOf(x[1]).length && fieldsOf(x[1]).every(y => y.f.k !== 'pick' && !y.f.guess && !isSql(y)));
    if (other) {
      const fl = fieldsOf(other[1]);
      for (const y of fl) { await page.locator(sel(other[0]) + ' [data-fk="' + y.fk + '"]').focus(); await page.keyboard.type(right(y.f)); }
      await page.keyboard.press('Enter');
      if ((await page.locator(sel(other[0]) + ' .fld.ok').count()) !== fl.length) throw new Error('keys: Enter in a blank did not check ' + other[0]);
    }
    await page.context().close();
    console.log('keys      ' + pick.o.code + ' question ' + pick.q.q + ': ' + tabs + ' Tabs to its first blank · ' + pick.fl.length + ' blanks filled · ' + pick.points + (pick.points === 1 ? ' point' : ' points') + ' ticked · ' + res.replace(/\s+/g, ' ') + ' · a focus ring at every step');
  }

  // ---------- the flowcharts of a page ----------
  // what each figure shows: its name, how the picture names itself, the size of its words on the screen, and its frame
  // (a picture of checks in a row has two shapes, a wide one and an upright one for a phone: the one in sight is read)
  const CHARTS_SHOWN = scope => Array.from((scope ? document.querySelector(scope) : document).querySelectorAll('figure.fc1:not(.g1):not(.d1):not(.m1)')).map(f => {
    const svg = f.matches('.n1, .a1, .nn1') ? Array.from(f.querySelectorAll('.fcpic svg')).find(v => v.getBoundingClientRect().width > 0) || f.querySelector('.fcpic svg') : f.querySelector('.fcpic svg.fc'), frame = f.querySelector('.fcpic'), words = f.querySelector('details.fold.fcwords'), cap = f.querySelector('figcaption.fctag'), hint = f.querySelector('.fcslide');
    const w = svg && svg.querySelector('text.fc-w'), wide = svg ? svg.getBoundingClientRect().width : 0;
    return { net: f.matches('.n1, .a1, .nn1'), cap: cap ? cap.textContent : '', label: svg ? svg.getAttribute('aria-label') : null, role: svg ? svg.getAttribute('role') : null,
      wide, high: svg ? svg.getBoundingClientRect().height : 0, room: f.getBoundingClientRect().width, texts: svg ? svg.querySelectorAll('text').length : 0,
      px: w ? parseFloat(w.getAttribute('font-size')) * wide / svg.viewBox.baseVal.width : f.matches('.n1, .a1, .nn1') && svg ? Math.min(...Array.from(svg.querySelectorAll('text')).map(t => parseFloat(t.getAttribute('font-size')) * wide / svg.viewBox.baseVal.width)) : 0,   // a picture of a network: its smallest word
      frame: frame ? frame.getBoundingClientRect().width : 0, inner: frame ? frame.clientWidth : 0, full: frame ? frame.scrollWidth : 0,
      reach: frame ? frame.getAttribute('tabindex') : null, group: frame ? frame.getAttribute('role') + ': ' + frame.getAttribute('aria-label') : '',
      hint: hint ? getComputedStyle(hint).display !== 'none' : null,
      open: words ? words.open : null, head: words ? words.querySelector('summary').textContent : '',
      lines: words ? Array.from(words.querySelectorAll('ol > li')).map(li => li.textContent) : [] };
  });
  // The words of a chart are never under 9 px, and its frame is never wider than its place. A chart that does not fit
  // slides in its frame: then the keyboard can reach the frame and a line under it says so. One that fits has neither
  const chartFits = (g, where) => {
    if (g.px < 8.9) throw new Error(where + ': its words are ' + g.px.toFixed(1) + ' px high, too small to read');
    if ((!g.net && (g.wide < 60 || g.high < 60)) || g.frame > g.room + 1) throw new Error(where + ': a picture of ' + Math.round(g.wide) + ' px in a frame of ' + Math.round(g.frame) + ' px, in a place of ' + Math.round(g.room) + ' px');
    const slides = g.full > g.inner + 1;
    if (slides !== (g.reach === '0') || slides !== g.hint) throw new Error(where + ': the picture ' + (slides ? 'slides' : 'fits') + ' in its frame, but the frame ' + (g.reach === '0' ? 'can' : 'cannot') + ' be reached with the keyboard and the line about sliding ' + (g.hint ? 'shows' : 'does not show'));
    return slides;
  };

  // ---------- the fresh questions of a unit ----------
  async function fresh(code, door) {
    const kinds = FRESH.kinds(code);
    if (!kinds.length) return;
    const data = JSON.parse(fs.readFileSync(path.join(DATA, door.toLowerCase() + '.json'), 'utf8'));
    const count = { questions: 0, blanks: 0, traps: 0, owns: 0, wrongs: 0, nearly: 0, curly: 0, charts: 0 };
    // when the script of its fresh questions does not load, the page says so and still marks the book
    {
      const ctx = await browser.newContext({ viewport: { width: 900, height: 1000 } }), lost = await ctx.newPage(), said = [];
      lost.on('pageerror', e => said.push(e.message));
      await lost.route('**/site/fresh/*.js*', r => r.abort());
      await lost.goto(base + '?u=' + code + '&do=fresh', { waitUntil: 'networkidle' });
      const left = { kinds: await lost.locator('section.kind').count(), confirm: await lost.locator('#confirm').count(), check: await lost.locator('.btn.check').count(), now: tidy(await lost.locator('nav.views a[aria-current="page"]').innerText()),
        says: tidy(await lost.locator('#unit > .oops[role="alert"]').innerText().catch(() => '')), undrawn: await lost.locator('#unit p.hand', { hasText: 'The picture did not load' }).count() };
      if (said.length || left.kinds || left.confirm !== 1 || !left.check || left.now !== 'Mark my book' || !/^The fresh questions did not load\./.test(left.says) || left.undrawn) throw new Error(code + ': without its fresh questions the page shows ' + JSON.stringify(left) + ' ' + said.join(' | '));
      await ctx.close();
    }
    let page = await open('?u=' + code + '&do=fresh');
    const tabs = await page.locator('nav.views a').evaluateAll(list => list.map(a => [a.textContent, a.getAttribute('aria-current'), a.getAttribute('href')]));
    if (tabs[0][0] !== 'Mark my book' || tabs[0][2] !== '?u=' + code || tabs[1][0] !== 'Fresh questions' || tabs[1][1] !== 'page') throw new Error(code + ' fresh: the tabs are ' + JSON.stringify(tabs));
    if ((await page.locator('section.kind').count()) !== kinds.length) throw new Error(code + ' fresh: ' + (await page.locator('section.kind').count()) + ' kinds drawn for ' + kinds.length);
    const marksOf = q => q.parts.reduce((n, p) => n + p.m, 0);
    for (const k of kinds) {
      const id = 'kq-' + k.id, box = '#k-' + k.id, at = code + ' fresh "' + k.id + '"';
      const no = async () => (await page.locator(box + ' .pg').innerText()).trim();
      const streak = async () => (await page.locator(box + ' .streak').innerText()).trim();
      const another = async n => { await page.locator(sel(id) + ' .btn.another').click(); if ((await no()) !== 'No. ' + n + ' of ' + k.of) throw new Error(at + ': after "Another one" it shows ' + await no()); return FRESH.make(code, k.id, n); };
      // every flowchart of the question is drawn as a picture that names itself, with words that can be read, in a frame
      // no wider than its place, and the same chart is under it in words: one line for each shape, as site/chart.js gives them
      const charts = async (q, n) => {
        const want = [].concat(...q.stem.filter(b => b.t === 'chart').map(b => b.charts));
        const got = (await page.evaluate(CHARTS_SHOWN, box)).filter(g => !g.net);   // the pictures of networks are looked at below
        if (got.length !== want.length) throw new Error(at + ' No. ' + n + ': ' + got.length + ' flowcharts drawn for ' + want.length);
        want.forEach((c, i) => {
          const g = got[i], shapes = Object.keys(c.d.n).length, where = at + ' No. ' + n + ', chart ' + (i + 1);
          if (g.cap !== (c.cap || '')) throw new Error(where + ': it is named "' + g.cap + '", not "' + c.cap + '"');
          if (g.role !== 'img' || !g.label || g.label.indexOf('flowchart of ' + shapes + ' shapes') < 0 || g.label.indexOf(c.cap || 'A flowchart') !== 0) throw new Error(where + ': the picture says of itself "' + g.label + '"');
          if (g.group !== 'group: ' + (c.cap || 'The flowchart') + ', as a picture') throw new Error(where + ': its frame says of itself "' + g.group + '"');
          chartFits(g, where);
          if (g.texts < shapes) throw new Error(where + ': ' + g.texts + ' pieces of text in a picture of ' + shapes + ' shapes');
          if (g.open !== false) throw new Error(where + ': the chart in words is open before it is asked for');
          if (g.head !== (c.cap && !LONG_CAP.test(c.cap) ? c.cap + ' in words' : 'The chart in words')) throw new Error(where + ': the words are headed "' + g.head + '"');
          const lines = CHART.inWords(c.d);
          if (lines.length !== shapes || JSON.stringify(g.lines) !== JSON.stringify(lines)) throw new Error(where + ': the chart in words has ' + g.lines.length + ' lines, and site/chart.js gives ' + lines.length + ' for its ' + shapes + ' shapes');
        });
        count.charts += want.length;
      };
      const full = async (q, n) => {
        await answer(page, id, q);
        const res = (await page.locator(sel(id) + ' .result').innerText()).trim(), m = marksOf(q);
        if (!res.startsWith(m + ' of ' + m + ' mark')) throw new Error(at + ' No. ' + n + ': its own answers earn ' + res);
        count.questions++;
        count.blanks += fieldsOf(q).length;
      };
      // every class box, object and picture of names in the stem of the question shows what its data says
      const diagrams = async (q, n) => {
        const want = [].concat(...q.stem.filter(b => b.t === 'uml').map(b => b.items));
        if (!want.length) return;
        const got = await page.evaluate(UML_SHOWN, box + ' .stem');
        if (got.length !== want.length) throw new Error(at + ' No. ' + n + ': ' + got.length + ' class diagrams drawn for ' + want.length);
        want.forEach((it, i) => { umlSame(it, got[i], at + ' No. ' + n + ', class diagram ' + (i + 1)); umlFits(got[i], at + ' No. ' + n + ', class diagram ' + (i + 1)); });
        count.diagrams = (count.diagrams || 0) + want.length;
      };
      // the same for every circuit, gate, truth table and Karnaugh map
      const logic = async (q, n) => {
        const want = [].concat(...q.stem.filter(b => b.t === 'gates').map(b => b.items));
        if (!want.length) return;
        const got = await page.evaluate(LOGIC_SHOWN, box + ' .stem'), where = at + ' No. ' + n + ', picture of logic ';
        if (got.length !== want.length) throw new Error(at + ' No. ' + n + ': ' + got.length + ' pictures of logic drawn for ' + want.length);
        want.forEach((it, i) => { logicSame(it, got[i], where + (i + 1)); logicFits(got[i], where + (i + 1)); });
        count.logicDrawn = (count.logicDrawn || 0) + want.length;
      };
      // and for every picture of a network
      const networks = async (q, n) => {
        const want = [].concat(...q.stem.filter(b => b.t === 'network').map(b => b.items));
        if (!want.length) return;
        const got = await page.evaluate(NETWORK_SHOWN, box + ' .stem'), where = at + ' No. ' + n + ', picture of a network ';
        if (got.length !== want.length) throw new Error(at + ' No. ' + n + ': ' + got.length + ' pictures of networks drawn for ' + want.length);
        want.forEach((it, i) => { networkSame(it, got[i], where + (i + 1)); logicFits(got[i], where + (i + 1)); });
        count.networksDrawn = (count.networksDrawn || 0) + want.length;
      };
      // and for every list, array, tree, hash table and pair of circles
      const adts = async (q, n) => {
        const want = [].concat(...q.stem.filter(b => b.t === 'adt').map(b => b.items));
        if (!want.length) return;
        const got = await adtShown(page, box + ' .stem'), where = at + ' No. ' + n + ', picture of a list or a tree ';
        if (got.length !== want.length) throw new Error(at + ' No. ' + n + ': ' + got.length + ' pictures of lists and trees drawn for ' + want.length);
        want.forEach((it, i) => { adtSame(it, got[i], where + (i + 1)); logicFits(got[i], where + (i + 1)); });
        count.adtsDrawn = (count.adtsDrawn || 0) + want.length;
      };
      // and for every neuron, network, sheet with a window and tray
      const nns = async (q, n) => {
        const want = [].concat(...q.stem.filter(b => b.t === 'nn').map(b => b.items));
        if (!want.length) return;
        const got = await nnShown(page, box + ' .stem'), where = at + ' No. ' + n + ', picture of a neuron, a sheet or a tray ';
        if (got.length !== want.length) throw new Error(at + ' No. ' + n + ': ' + got.length + ' pictures of neurons, sheets and trays drawn for ' + want.length);
        want.forEach((it, i) => { nnSame(it, got[i], where + (i + 1)); logicFits(got[i], where + (i + 1)); });
        count.nnsDrawn = (count.nnsDrawn || 0) + want.length;
      };
      // and for every table and diagram of a database
      const dbs = async (q, n) => {
        const want = [].concat(...q.stem.filter(b => b.t === 'db').map(b => b.items));
        if (!want.length) return;
        const got = await dbShown(page, box + ' .stem'), where = at + ' No. ' + n + ', table or diagram ';
        if (got.length !== want.length) throw new Error(at + ' No. ' + n + ': ' + got.length + ' tables and diagrams of a database drawn for ' + want.length);
        want.forEach((it, i) => { dbSame(it, got[i], where + (i + 1)); dbFits(got[i], where + (i + 1)); });
        count.dbsDrawn = (count.dbsDrawn || 0) + want.length;
      };
      // and for every drawing of machine learning
      const mls = async (q, n) => {
        const want = [].concat(...q.stem.filter(b => b.t === 'ml').map(b => b.items));
        if (!want.length) return;
        const got = await mlShown(page, box + ' .stem'), where = at + ' No. ' + n + ', drawing of machine learning ';
        if (got.length !== want.length) throw new Error(at + ' No. ' + n + ': ' + got.length + ' drawings of machine learning for ' + want.length);
        want.forEach((it, i) => { mlSame(it, got[i], where + (i + 1)); mlFits(got[i], where + (i + 1)); });
        count.mlsDrawn = (count.mlsDrawn || 0) + want.length;
      };
      // No. 1: the answers of site/fresh/ earn every mark
      if ((await no()) !== 'No. 1 of ' + k.of) throw new Error(at + ': it starts at ' + await no());
      let q = FRESH.make(code, k.id, 1);
      await charts(q, 1);
      await diagrams(q, 1); await logic(q, 1); await networks(q, 1); await adts(q, 1); await nns(q, 1); await dbs(q, 1); await mls(q, 1);
      const words = async () => (await page.locator(box + ' .stem, ' + box + ' .phead, ' + box + ' .fld > span:first-child').allInnerTexts()).join(' | ');
      const first = await words();
      await full(q, 1);
      if (!(await streak()).includes('1 of 3')) throw new Error(at + ': after one right the count says ' + await streak());
      // No. 2: every trap, a row of the learner's own, then wrong answers
      q = await another(2);
      if ((await words()) === first) throw new Error(at + ': No. 2 shows the words of No. 1');
      await charts(q, 2);
      if (await page.locator(sel(id) + '.done').count()) throw new Error(at + ': No. 2 came marked');
      await trapsAndWrongs(page, [[id, q]], count);
      if (!(await streak()).includes('0 of 3')) throw new Error(at + ': after answers were shown the count says ' + await streak());
      // "Try this one again" does not count the question twice
      await page.locator(sel(id) + ' .btn.link').click();
      await full(q, 2);
      if (!(await streak()).includes('0 of 3')) throw new Error(at + ': a second go at the same question was counted: ' + await streak());
      if (k === kinds[0]) { // three in a row, kept over a reload
        for (const n of [3, 4, 5]) { q = await another(n); await full(q, n); }
        if (!/Three right in a row/.test(await streak())) throw new Error(at + ': three right in a row say ' + await streak());
        if (!(await page.locator('nav.rooms a[href="#k-' + k.id + '"] .tick').count())) throw new Error(at + ': no tick in the row of kinds');
        await page.reload({ waitUntil: 'networkidle' });
        if ((await no()) !== 'No. 5 of ' + k.of || !/Three right in a row/.test(await streak()) || !(await page.locator(sel(id) + '.done').count())) throw new Error(at + ': the place was lost on a reload');
      }
      if (k === kinds[kinds.length - 1]) { // the numbers go round
        await page.evaluate(([d, kid, of]) => { const m = JSON.parse(localStorage.getItem('ssbd.v1')); m.flats[d].fresh[kid] = { n: of }; localStorage.setItem('ssbd.v1', JSON.stringify(m)); }, [door, k.id, k.of]);
        await page.reload({ waitUntil: 'networkidle' });
        if ((await no()) !== 'No. ' + k.of + ' of ' + k.of) throw new Error(at + ': the last question shows ' + await no());
        await full(FRESH.make(code, k.id, k.of), k.of);
        await another(1);
      }
    }
    // a listing opens, and it changes between Python and Java on the whole page, also after a reload
    const told = page.locator('details.fold.fcwords');
    if (await told.count()) {
      const first = told.first();
      if (await first.locator('ol').isVisible()) throw new Error(code + ' fresh: a chart in words is open before it is asked for');
      await first.locator('summary').click();
      if (!(await first.locator('ol').isVisible()) || !(await first.locator('ol > li').first().isVisible())) throw new Error(code + ' fresh: the chart in words did not open');
      await first.locator('summary').focus();
      await page.keyboard.press('Enter');
      if (await first.locator('ol').isVisible()) throw new Error(code + ' fresh: the chart in words did not close from the keyboard');
    }
    const folds = page.locator('details.fold:has(.listing)');
    if (await folds.count()) {
      const first = folds.first();
      if (await first.locator('.listing').isVisible()) throw new Error(code + ' fresh: a folded listing is open before it is asked for');
      await first.locator('summary').click();
      if (!(await first.locator('.listing').isVisible())) throw new Error(code + ' fresh: the listing did not open');
    }
    const two = page.locator('.code2:has(.langs)');
    if (await two.count()) {
      const starts = async () => two.evaluateAll(list => list.map(c => c.querySelector('.listing li').textContent));   // the first line of each listing
      const press = async name => { // a button that is in view: one in a closed fold cannot be pressed
        if (await folds.count() && !(await folds.first().evaluate(d => d.open))) await folds.first().locator('summary').click();
        await page.locator('.code2 .lang', { hasText: name }).locator('visible=true').first().click();
      };
      const isJava = t => /^(static |public |void |int |String |boolean |double |BufferedReader |FileWriter |Scanner )/.test(t) || /[;{]\s*$/.test(t);   // a method, a class or a statement of Java, never a first line of Python
      const python = await starts();
      if (python.some(isJava)) throw new Error(code + ' fresh: a listing starts in Java: ' + python.join('|'));
      await press('Java');
      const java = await starts();
      if (java.some((t, i) => !isJava(t) || t === python[i])) throw new Error(code + ' fresh: not every listing changed to Java: ' + java.join('|'));
      await page.reload({ waitUntil: 'networkidle' });
      if ((await starts()).join('|') !== java.join('|')) throw new Error(code + ' fresh: the choice of Java was lost on a reload');
      await press('Python');
      if ((await starts()).join('|') !== python.join('|')) throw new Error(code + ' fresh: not every listing changed back to Python');
    }
    await page.context().close();

    // a marked question of the stairs links to its fresh questions
    page = await open('?u=' + code);
    const k = kinds[0], qd = data.stairs.find(x => x.q === k.q);
    if (await page.locator(sel('q' + k.q) + ' .more a').count()) throw new Error(code + ': the link to fresh questions shows before the question is marked');
    await answer(page, 'q' + k.q, qd);
    const href = await page.locator(sel('q' + k.q) + ' .more a').first().getAttribute('href');
    if (href !== '?u=' + code + '&do=fresh#k-' + k.id) throw new Error(code + ': question ' + k.q + ' links to ' + href);
    await page.locator(sel('q' + k.q) + ' .more a').first().click();
    await page.waitForSelector('#k-' + k.id);
    if (!/do=fresh/.test(page.url()) || !(await page.locator('#k-' + k.id).isVisible())) throw new Error(code + ': the link did not open the fresh questions');
    await page.context().close();
    console.log(code + '  fresh: ' + kinds.length + ' kinds · ' + count.questions + ' questions answered in full, ' + count.blanks + ' blanks · ' + count.traps + ' traps · ' + count.owns + ' rows of the learner\'s own · ' + count.wrongs + ' wrong, then shown, no marks' + (count.charts ? ' · ' + count.charts + ' flowcharts drawn, each with the same chart in words' : '') + (count.logicDrawn ? ' · ' + count.logicDrawn + ' pictures of logic as their data has them' : '') + (count.networksDrawn ? ' · ' + count.networksDrawn + ' pictures of networks as their data has them' : '') + (count.adtsDrawn ? ' · ' + count.adtsDrawn + ' pictures of lists and trees as their data has them' : '') + (count.nnsDrawn ? ' · ' + count.nnsDrawn + ' pictures of neurons, sheets and trays as their data has them' : '') + (count.dbsDrawn ? ' · ' + count.dbsDrawn + ' tables and diagrams of a database as their data has them' : '') + (count.mlsDrawn ? ' · ' + count.mlsDrawn + ' drawings of machine learning against their data' : '') + exactSays(count));
  }

  // ---------- the labs ----------
  async function labs(codes) {
    await require('./test-labs.js')(open, codes);
    if (codes.length && !codes.some(c => c === 'B2.4.2' || c === 'B2.4.3')) return;
    const inBox = async page => page.evaluate(() => { const b = document.querySelector('.labbox'); return !!b && b.contains(document.activeElement); });
    const says = async page => (await page.locator('.labsay').innerText()).trim();
    const cell = async (page, row, col) => (await page.locator('table.sofar tbody tr', { hasText: row }).locator('td').nth(col).innerText()).trim();

    // the corridor: follow the page, and work out each step here from the doors that it has opened
    let page = await open('?u=B2.4.2&do=lab');
    if ((await page.locator('nav.views a[aria-current]').innerText()) !== 'Lab: the corridor') throw new Error('corridor: its tab is not the current one');
    const walk = async (search, order, slips) => {
      await page.locator('.seg[aria-label="Search"] .lang[data-pick="' + search + '"]').click();
      if (order) await page.locator('.seg[aria-label="Doors"] .lang[data-pick="' + order + '"]').click();
      const n = await page.locator('.door').count();
      const target = +/flat (\d+)/.exec(await says(page))[1];
      const door = i => page.locator('.door[data-door="' + i + '"]');
      let reads = 0, result = null, low = 0, high = n - 1, tapped = 0;
      const opened = {};
      for (let guard = 0; guard < 40 && result === null; guard++) {
        if (search === 'linear') {
          if (reads >= n) { result = -1; break; }
          if (slips && reads === 0 && n > 2) { await door(2).click(); if (!/in order from the left/.test(await says(page))) throw new Error('corridor: a door out of turn brought "' + await says(page) + '"'); tapped++; }
          await door(reads).click();
          opened[reads] = +(await door(reads).innerText());
          if (opened[reads] === target) result = reads;
          reads++;
          continue;
        }
        if (low > high) { result = -1; break; }
        const mid = Math.floor((low + high) / 2);
        if (slips && guard === 0) { // a door that is in play and is not the middle one, twice: a nudge, then the sum
          const off = mid === low ? high : low;
          await door(off).click();
          if (!/Work out/.test(await says(page))) throw new Error('corridor: a wrong door brought "' + await says(page) + '"');
          await door(off).click();
          if (!new RegExp('reads index ' + mid + '\\.').test(await says(page))) throw new Error('corridor: a second wrong door brought "' + await says(page) + '"');
          tapped += 2;
        }
        if (slips && guard === 1 && (low > 0 || high < n - 1)) { const out = low > 0 ? 0 : n - 1; await door(out).click(); if (!/out of play/.test(await says(page))) throw new Error('corridor: a door out of play brought "' + await says(page) + '"'); tapped++; }
        await door(mid).click();
        if (!(await inBox(page))) throw new Error('corridor: the focus left the lab after a door');
        const v = +(await door(mid).innerText());
        opened[mid] = v;
        reads++;
        const act = v === target ? 'found' : v < target ? 'right' : 'left';
        const lastRow = async () => (await page.locator('.labcol table.t tbody tr').last().locator('td').allInnerTexts()).map(t => t.trim());
        // the door is open, so the read is in the trace already, with its last cell still to come
        if (!(await page.locator('.labcol .cap').first().innerText()).startsWith('Your trace: ' + reads + ' read')) throw new Error('corridor: an open door is not counted as a read: ' + await page.locator('.labcol .cap').first().innerText());
        if (JSON.stringify(await lastRow()) !== JSON.stringify([String(reads), String(low), String(high), String(mid), String(v), '?'])) throw new Error('corridor: the trace of the read in play is ' + JSON.stringify(await lastRow()));
        if (slips && guard === 0) { // the wrong thing first: the page explains and stays where it is
          const bad = act === 'found' ? 'left' : 'found';
          await page.locator('[data-act="' + bad + '"]').click();
          if (!(await page.locator('.labsay.notyet').count()) || !(await page.locator('[data-act]').count())) throw new Error('corridor: a wrong choice moved the walk on');
          tapped++;
        }
        await page.locator('[data-act="' + act + '"]').click();
        const then = (await page.locator('.labcol table.t tbody tr', { has: page.locator('td:first-child', { hasText: new RegExp('^' + reads + '$') }) }).locator('td').last().innerText()).trim();
        if (then !== (act === 'found' ? 'found: return ' + mid : act === 'right' ? 'too small: go right' : 'too big: go left')) throw new Error('corridor: the trace says "' + then + '" for ' + act);
        if (act === 'found') result = mid; else if (act === 'right') low = mid + 1; else high = mid - 1;
        if (low > high && result === null) result = -1;
      }
      const end = await says(page);
      if (!new RegExp('returns ' + (result < 0 ? '\u22121' : result) + ' after ' + reads + ' read').test(end)) throw new Error('corridor ' + search + ' ' + order + ': the page says "' + end + '", and this walk returns ' + result + ' after ' + reads + ' reads');
      if (await page.locator('.door:not([disabled])').count()) throw new Error('corridor: a door can still be tapped after the end');
      const real = page.locator('.door.real');
      if (/But flat/.test(end)) { if ((await real.count()) !== 1 || +(await real.innerText()) !== target) throw new Error('corridor: the door that the code missed is not shown'); }
      else if (await real.count()) throw new Error('corridor: a missed door is shown, and the page does not say so');
      const got = await cell(page, search + ' search', order === 'jumbled' ? 1 : 0);
      if (!got.startsWith('returns ' + (result < 0 ? '\u22121' : result) + ' after ' + reads + ' read')) throw new Error('corridor: the table says "' + got + '"');
      const cap = await page.locator('.labcol .cap').first().innerText();
      if (slips && !new RegExp(tapped + ' slip').test(cap)) throw new Error('corridor: ' + tapped + ' slips made, and the page says "' + cap + '"');
      return { result, reads, target, opened };
    };
    const runs = {};
    runs.bu = await walk('binary', 'up', true);
    if (!/Walk all four/.test(await page.locator('.sofarbox').innerText())) throw new Error('corridor: the closing words came too soon');
    runs.lu = await walk('linear', 'up', true);
    runs.lj = await walk('linear', 'jumbled', false);
    runs.bj = await walk('binary', 'jumbled', false);
    if (runs.bu.result !== runs.lu.result) throw new Error('corridor: in order, the two searches returned ' + runs.bu.result + ' and ' + runs.lu.result);
    if (runs.lu.result >= 0 !== runs.lj.result >= 0) throw new Error('corridor: linear search found the flat on one corridor only');
    const closing = await page.locator('.sofarbox .hand').innerText();
    if (!new RegExp('linear search read ' + runs.lu.reads + ' doors? and binary search read ' + runs.bu.reads + '\\.').test(closing)) throw new Error('corridor: the closing words are "' + closing + '"');
    // sixteen doors, a fresh corridor, and the other language
    await page.locator('.seg[aria-label="Corridor"] .lang[data-pick="16"]').click();
    if ((await page.locator('.door').count()) !== 16 || (await page.locator('table.sofar .btn.link').count()) !== 3) throw new Error('corridor: sixteen doors did not start a fresh corridor');
    const big = await walk('binary', 'up', false);
    if (big.reads > 5) throw new Error('corridor: binary search read ' + big.reads + ' of 16 doors');
    await page.locator('.labbox .lang', { hasText: 'Java' }).click();
    if (!(await page.locator('.labbox .listing li').first().innerText()).startsWith('static int binarySearch')) throw new Error('corridor: the listing did not change to Java');
    if ((await page.locator('.labbox .listing li.new').count()) < 1) throw new Error('corridor: no line of the Java listing is marked');
    await page.context().close();
    // on a phone: eight doors fit, sixteen slide, and the corridor keeps its place when the lab draws itself again
    page = await open('?u=B2.4.2&do=lab', { viewport: { width: 390, height: 800 } });
    const strip = () => page.locator('.labbox .stripwrap').evaluate(w => ({ left: w.scrollLeft, more: w.scrollWidth - w.clientWidth }));
    if ((await strip()).more > 2 || await page.locator('.slide').count()) throw new Error('corridor: eight doors do not fit a phone');
    await page.locator('.seg[aria-label="Corridor"] .lang[data-pick="16"]').click();
    if ((await strip()).more < 50 || !(await page.locator('.slide').count())) throw new Error('corridor: sixteen doors on a phone neither slide nor say so');
    await page.locator('.labbox .stripwrap').evaluate(w => { w.scrollLeft = w.scrollWidth; });
    await page.locator('.door[data-door="15"]').click();   // not the door that the code reads first: the lab draws itself again
    if ((await strip()).left < 50) throw new Error('corridor: the corridor slid back after a tap');
    await page.locator('.ctrl .btn', { hasText: 'Fresh corridor' }).click();
    if ((await strip()).left !== 0) throw new Error('corridor: a fresh corridor does not start at its first door');
    await page.context().close();
    console.log('labs      the corridor: 5 walks by the page\'s own doors (binary and linear, in order and jumbled, then 16 doors) · wrong doors and a wrong choice explained · returns, reads and the trace as this script works them out · on a phone 8 doors fit and 16 slide');

    // rows of four: the row is in view, so the sorts of site/sims.js say what each tap must be
    page = await open('?u=B2.4.3&do=lab');
    const sortWalk = async (sort, slips) => {
      await page.locator('.seg[aria-label="Sort"] .lang[data-pick="' + sort + '"]').click();
      const row = (await page.locator('.pairs .v').allInnerTexts()).map(Number);
      const want = SIMS.sorts[sort](row);
      let made = 0;
      for (const [i, e] of want.events.entries()) {
        const lit = await page.locator('.pairs li.look .i').evaluateAll(list => list.map(x => +x.lastChild.textContent).sort((a, b) => a - b));
        if (JSON.stringify(lit) !== JSON.stringify([...new Set([e.i, e.j])].sort((a, b) => a - b))) throw new Error('rows ' + sort + ': step ' + (i + 1) + ' lights places ' + lit.join(' and ') + ', and the sort looks at ' + e.i + ' and ' + e.j);
        if (slips && i < 2) { await page.locator('[data-yes="' + (e.yes ? 0 : 1) + '"]').click(); made++; if (!(await page.locator('.labsay.notyet').count())) throw new Error('rows ' + sort + ': a wrong tap was taken'); }
        await page.locator('[data-yes="' + (e.yes ? 1 : 0) + '"]').click();
        if (!(await inBox(page))) throw new Error('rows: the focus left the lab after a tap');
      }
      const end = await says(page);
      if (!end.includes('In order: ' + want.row.join(', ') + '.') || !end.includes(want.looks + ' look') || !end.includes(want.swaps + ' swap')) throw new Error('rows ' + sort + ': the page says "' + end + '", and the sort makes ' + want.looks + ' looks and ' + want.swaps + ' swaps');
      const shown = (await page.locator('.pairs .v').allInnerTexts()).map(Number);
      if (JSON.stringify(shown) !== JSON.stringify(want.row)) throw new Error('rows ' + sort + ': the row ends as ' + shown.join(' '));
      const after = await page.locator('.labcol table.t tbody tr td:last-child').allInnerTexts();
      if (JSON.stringify(after.slice(1)) !== JSON.stringify(want.rows.map(r => r.join(' ')))) throw new Error('rows ' + sort + ': the rows after each pass are ' + after.join(' | '));
      if ((await cell(page, sort + ' sort', 0)) !== String(want.looks) || (await cell(page, sort + ' sort', 1)) !== String(want.swaps)) throw new Error('rows ' + sort + ': the table differs');
      if (slips && !new RegExp(made + ' slips? of yours').test(await page.locator('.labcol .cap').first().innerText())) throw new Error('rows: the slips are not counted');
      return { row, want };
    };
    const b4 = await sortWalk('bubble', true), s4 = await sortWalk('selection', true);
    if (JSON.stringify(b4.row) !== JSON.stringify(s4.row)) throw new Error('rows: the second sort got another row');
    const words = await page.locator('.sofarbox .hand').innerText();
    if (!words.includes('Bubble sort made ' + b4.want.swaps + ' swap') || !words.includes('selection sort ' + s4.want.swaps + '.')) throw new Error('rows: the closing words are "' + words + '"');
    await page.locator('.seg[aria-label="Row"] .lang[data-pick="6"]').click();
    if ((await page.locator('.pairs .v').count()) !== 6) throw new Error('rows: six pairs did not come');
    const s6 = await sortWalk('selection', false), b6 = await sortWalk('bubble', false);
    if (b6.want.looks !== 15 || s6.want.looks !== 15) throw new Error('rows: six pairs need 15 looks');
    await page.context().close();
    console.log('labs      rows of four: 4 walks (both sorts on 4 pairs and on 6) · each look lights the places that the sort compares · wrong taps explained · looks, swaps and the row after each pass as site/sims.js gives them');
  }

  // ---------- the width of a phone ----------
  async function phone() {
    const first = [''];
    for (const o of INDEX.open) { first.push('?u=' + o.code); if (FRESH.flats().includes(o.code)) first.push('?u=' + o.code + '&do=fresh'); if (o.lab) first.push('?u=' + o.code + '&do=lab'); }
    for (const p of (INDEX.parties || [])) first.push('?u=' + p.code);
    let count = 0;
    const cuts = [], charts = { drawn: 0, slide: 0, keys: 0 };
    for (const width of [320, 390]) {
      const list = first.slice();
      for (let i = 0; i < list.length; i++) {
        const page = await open(list[i], { viewport: { width, height: 800 } });
        await page.waitForTimeout(150);
        const wide = await page.evaluate(TOO_WIDE);
        if (wide.length) throw new Error('phone: at ' + width + ' px, "' + (list[i] || 'the landing page') + '" is wider than the screen: ' + wide.join(' · '));
        const cut = await page.evaluate(CODE_CUT);
        if (cut.length) cuts.push(width + ' px, "' + (list[i] || 'the landing page') + '": ' + cut.slice(0, 4).join(' · '));
        const drawn = await page.evaluate(CHARTS_SHOWN, '');
        for (let c = 0; c < drawn.length; c++) {
          const at = 'phone: at ' + width + ' px, "' + list[i] + '", flowchart ' + (c + 1) + ' (' + drawn[c].cap + ')';
          charts.drawn++;
          if (!chartFits(drawn[c], at)) continue;
          charts.slide++;
          // a frame that slides shows the rest of its chart when it is moved, with the keyboard too
          const frame = page.locator('figure.fc1:not(.g1):not(.d1):not(.m1) .fcpic').nth(c);
          await frame.focus();
          await page.keyboard.press('ArrowRight'); await page.keyboard.press('ArrowRight');
          await page.waitForTimeout(350);
          let moved = await frame.evaluate(f => f.scrollLeft);
          if (!(moved > 0)) { await frame.evaluate(f => { f.scrollLeft = f.scrollWidth; }); moved = -(await frame.evaluate(f => f.scrollLeft)); }   // a browser without keys for a frame: it must slide all the same
          if (moved === 0) throw new Error(at + ': the frame does not slide');
          if (moved > 0) charts.keys++;
          const far = await frame.evaluate(f => { f.scrollLeft = f.scrollWidth; const s = Array.from(f.querySelectorAll('svg')).find(v => v.getBoundingClientRect().width > 0).getBoundingClientRect(), b = f.getBoundingClientRect(); return [Math.round(s.right), Math.round(b.right)]; });
          if (far[0] > far[1] + 1) throw new Error(at + ': at the end of the slide the picture still runs ' + (far[0] - far[1]) + ' px past its frame');
        }
        count++;
        await page.context().close();
      }
    }
    if (cuts.length) throw new Error('phone: code in a table is cut inside a word on ' + cuts.length + ' page views:\n  ' + cuts.join('\n  '));
    console.log('phone     ' + count + ' page views at 320 and 390 px (units, problem sets, fresh questions, labs, the landing page): nothing is wider than the screen, and no code in a table is cut inside a word' + (charts.drawn ? ' · ' + charts.drawn + ' flowcharts with words of 9 px or more, ' + charts.slide + ' of them slide in their frames (' + charts.keys + ' moved with the keyboard)' : ''));
  }

  // ---------- the kit of class diagrams ----------
  // The pictures to draw: every class box that the pages of Blk 6 print (typeset/gen), plain, with letters, with
  // lines left out and with marks; a box to fill in; objects with values and with blanks; names with arrows that
  // share an object, cross, or are left out; and members set alone. Then every diagram of several classes that the
  // pages print, and made ones with each line and mark of Blk 6, Level 2: inheritance to an abstract parent, an
  // interface, composition and aggregation with numbers and a label, a line with an open arrowhead, a line with its
  // mark left out, words on upright lines, boxes with their names only, letters, and a box without a name.
  function umlSamples() {
    const dir = path.join(ROOT, 'books', 'typeset', 'gen'), boxes = [], diagrams = [];
    const walk = x => {
      if (Array.isArray(x)) { x.forEach(walk); return; }
      if (!x || typeof x !== 'object') return;
      const members = Array.isArray(x.attrs) && Array.isArray(x.ops) ? x.attrs.concat(x.ops) : null;
      if (members && members.length && members.every(m => m && typeof m.text === 'string' && typeof m.sign === 'string')) { boxes.push(x); return; }
      if (Array.isArray(x.rows) && Array.isArray(x.links) && x.boxes && typeof x.boxes === 'object' && !Array.isArray(x.boxes)) diagrams.push(x);
      Object.keys(x).forEach(k => walk(x[k]));
    };
    fs.readdirSync(dir).filter(f => /^b3-.*\.json$/.test(f)).sort().forEach(f => walk(JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))));
    if (boxes.length < 10) throw new Error('uml: only ' + boxes.length + ' class boxes of the pages were found in typeset/gen');
    const blocks = boxes.map((d, i) => ({ t: 'uml', items: [{ k: 'class', d, letters: i % 2 === 0 }].concat(i % 3 === 0 && d.attrs.length > 1 && d.ops.length ?
      [{ k: 'class', d, letters: true, hide: ['a1', 'o' + d.ops.length], mark: ['a2'], cap: 'With two lines left out' }] : []) }));
    const m = (sign, text, st) => ({ sign, text, static: !!st });
    const all = [].concat(...boxes.map(d => d.attrs.concat(d.ops)));
    const longest = all.slice().sort((a, b) => b.text.length - a.text.length)[0], shared = all.find(x => x.static) || m('+', 'count : int', true);
    const one = boxes[0], values = ['1', '49', 'false', '"Rasa Sayang"', '60', '0'];
    const object = (name, blanks) => ({ name, cls: one.name, rows: one.attrs.map((a, i) => [a.text.split(' ')[0], blanks ? null : values[i % values.length]]) });
    blocks.push({ t: 'uml', items: [{ k: 'class', d: { name: null, attrs: 2, ops: 5 }, cap: 'A box to fill in' }, { k: 'class', d: { name: 'Token', attrs: [], ops: [m('-', 'check(code : String, tries : int, limits : int[]) : boolean'), m('#', 'reset() : void', true)] } }] });
    blocks.push({ t: 'uml', items: [Object.assign({ k: 'object', mark: [one.attrs[0].text.split(' ')[0]] }, object('a', false)), Object.assign({ k: 'object' }, object(null, true)), { k: 'object', name: 'empty', cls: 'Nothing', rows: [] }] });
    blocks.push({ t: 'uml', items: [{ k: 'names', names: ['rocket', 'boat', 'favourite'], objects: [object(null, false), object(null, true)], to: [0, 1, 0], cap: 'After line 3' }] });
    blocks.push({ t: 'uml', items: [{ k: 'names', names: ['red', 'blue', 'self', 'other'], objects: [{ name: null, cls: 'Pail', rows: [['fish', '3']] }, { name: 'spare', cls: 'Pail', rows: [['fish', null]], mark: ['fish'] }], to: [1, 0, null, 0] },
      { k: 'names', names: ['only'], objects: [{ name: null, cls: 'Pail', rows: [['fish', '0']] }], to: [0] }] });
    blocks.push({ t: 'uml', items: [{ k: 'line', m: longest }, { k: 'line', m: shared }, { k: 'line', m: m('-', 'printTicket(text : String) : void'), cap: 'A private method' }] });
    // diagrams of several classes
    if (!diagrams.length) throw new Error('uml: no diagram of several classes was found in typeset/gen');
    const dia = (d, more) => Object.assign({ k: 'diagram' }, d, more || {}), ab = (sign, text) => Object.assign(m(sign, text), { abstract: true }), bare = n => ({ name: n, attrs: [], ops: [], bare: true });
    diagrams.forEach((d, i) => blocks.push({ t: 'uml', items: [dia(d, i % 2 ? { cap: 'As the page prints it' } : {})] }));
    const parent = { name: 'Machine', abstract: true, attrs: [m('#', 'coins : int'), m('-', 'label : String')], ops: [m('+', 'Machine(label : String)'), m('+', 'insert(n : int) : void'), ab('+', 'play() : String')] };
    const kid = (n, a) => ({ name: n, attrs: a, ops: [m('+', n + '(label : String)'), m('+', 'play() : String')] });
    blocks.push({ t: 'uml', items: [dia({ rows: [['Machine'], ['Ride', 'Claw', 'Jukebox']], boxes: { Machine: parent, Ride: kid('Ride', [m('-', 'tune : String')]), Claw: kid('Claw', [m('-', 'grip : int')]), Jukebox: kid('Jukebox', [m('-', 'songs : int')]) },
      links: ['Ride', 'Claw', 'Jukebox'].map(k => ({ kind: 'inherits', from: k, to: 'Machine' })) })] });
    blocks.push({ t: 'uml', items: [dia({ rows: [['CoinBox', 'Machine', 'Row'], ['Ride', 'Claw']],
      boxes: { CoinBox: { name: 'CoinBox', attrs: [m('-', 'coins : int')], ops: [m('+', 'add(n : int) : void')] }, Machine: { name: 'Machine', abstract: true, attrs: [m('-', 'box : CoinBox')], ops: [ab('+', 'play() : String')] },
        Row: { name: 'Row', attrs: [m('-', 'machines : Machine[]')], ops: [m('+', 'add(m : Machine) : void')] }, Ride: bare('Ride'), Claw: bare('Claw') },
      links: [{ kind: 'composition', from: 'Machine', to: 'CoinBox', mult: ['1', '1'] }, { kind: 'aggregation', from: 'Row', to: 'Machine', mult: ['1', '0..*'], label: 'holds' },
        { kind: 'inherits', from: 'Ride', to: 'Machine' }, { kind: 'inherits', from: 'Claw', to: 'Machine' }], cap: 'Parts and children' })] });
    blocks.push({ t: 'uml', items: [dia({ rows: [['Pressable', 'Tester'], ['Claw']],
      boxes: { Pressable: { name: 'Pressable', keyword: 'interface', attrs: [], ops: [m('+', 'press() : void')] }, Tester: { name: 'Tester', attrs: [], ops: [m('+', 'test(p : Pressable) : void')] }, Claw: { name: 'Claw', attrs: [m('-', 'grip : int')], ops: [m('+', 'press() : void')] } },
      links: [{ kind: 'implements', from: 'Claw', to: 'Pressable' }, { kind: 'uses', from: 'Tester', to: 'Pressable' }] })] });
    blocks.push({ t: 'uml', items: [dia({ rows: [['Watcher', 'Row'], ['Lamp', 'Machine']], reading: false, boxes: { Watcher: bare('Watcher'), Row: bare('Row'), Lamp: bare('Lamp'), Machine: bare('Machine') },
      links: [{ kind: 'association', from: 'Watcher', to: 'Row', arrow: true, label: 'watches' }, { kind: 'aggregation', from: 'Row', to: 'Machine', mult: ['1', '0..*'], label: 'holds' },
        { kind: 'composition', from: 'Watcher', to: 'Lamp', draw: 'line' }, { kind: 'association', from: 'Lamp', to: 'Machine', mult: ['1', '1'] }, { kind: 'uses', from: 'Watcher', to: 'Machine', draw: 'none' }] })] });
    // the parent below its child, a diamond that points up, a box without a name with letters beside it, and a class box beside a diagram
    blocks.push({ t: 'uml', items: [dia({ rows: [['Claw', 'Row'], ['Machine', 'Bulb']], boxes: { Claw: { name: null, attrs: 1, ops: 2 }, Row: bare('Row'), Machine: one, Bulb: bare('Bulb') },
      links: [{ kind: 'inherits', from: 'Claw', to: 'Machine' }, { kind: 'composition', from: 'Bulb', to: 'Row', mult: ['1', '2'] }, { kind: 'aggregation', from: 'Machine', to: 'Bulb', draw: 'line', label: 'lights' }],
      opts: { Machine: { letters: true, hide: ['a1'], mark: ['o1'] } }, cap: 'Upside down' }), { k: 'class', d: parent, cap: 'The parent alone' }] });
    return blocks;
  }
  // the least contrast between the words, signs, letters and arrows of the pictures and what lies behind them
  const UML_CONTRAST = () => {
    const lum = c => { const v = c.match(/[\d.]+/g).map(Number).slice(0, 3).map(x => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
    const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
    const behind = e => { for (let a = e; a; a = a.parentElement) { const c = getComputedStyle(a).backgroundColor; if (c && !/rgba\(0, 0, 0, 0\)|transparent/.test(c)) return c; } return 'rgb(255, 255, 255)'; };
    const out = [];
    document.querySelectorAll('.um1 .ucn, .um1 .umt, .um1 .uval, .um1 .uon, .um1 .untag, .um1 .ulet, .um1 .usg, .um1 .ukw, .um1 .uabw').forEach(e => out.push(ratio(getComputedStyle(e).color, behind(e))));
    document.querySelectorAll('.um1 .ua-line, .um1 .ua-tri, .um1 .ua-dia, .um1 .ua-open').forEach(e => out.push(ratio(getComputedStyle(e).stroke, behind(e.closest('.umpic')))));
    document.querySelectorAll('.um1 .ua-word, .um1 .ua-dia.full').forEach(e => out.push(ratio(getComputedStyle(e).fill, behind(e.closest('.umpic')))));
    document.querySelectorAll('.um1 .ucls, .um1 .uobj').forEach(e => out.push(ratio(getComputedStyle(e).borderTopColor, behind(e.parentElement))));
    return Math.min(...out);
  };
  async function umlKit() {
    const blocks = umlSamples(), count = { pictures: 0, views: 0, slides: 0, least: 99, contrast: 99, arrows: 0, lines: 0, diagrams: 0, links: 0, words: 0 };
    blocks.forEach((b, i) => { try { UML.check(b); } catch (e) { throw new Error('uml: sample ' + (i + 1) + ' is not a block that site/uml.js draws: ' + e.message); } });
    for (const scheme of ['light', 'dark']) {
      const page = await open('', { colorScheme: scheme });
      await load(page, 'uml');
      await page.evaluate(list => {
        const wrap = document.querySelector('.wrap');
        wrap.textContent = '';
        wrap.className = 'wrap blk-6';
        list.forEach((block, i) => {
          const q = document.createElement('div'), shows = document.createElement('div'), box = document.createElement('div');
          q.className = 'q'; q.id = 'kit-' + i; shows.className = 'shows'; box.className = 'umwrap';
          box.appendChild(window.SSBD_UML.draw(block)); shows.appendChild(box); q.appendChild(shows); wrap.appendChild(q);
        });
      }, blocks);
      for (const width of [900, 390, 360, 320]) {
        await page.setViewportSize({ width, height: 900 });
        await page.waitForTimeout(150);
        const wide = await page.evaluate(TOO_WIDE);
        if (wide.length) throw new Error('uml: ' + scheme + ', at ' + width + ' px, the page is wider than the screen: ' + wide.join(' · '));
        for (let i = 0; i < blocks.length; i++) {
          const got = await page.evaluate(UML_SHOWN, sel('kit-' + i));
          if (got.length !== blocks[i].items.length) throw new Error('uml: sample ' + (i + 1) + ': ' + got.length + ' pictures drawn for ' + blocks[i].items.length);
          blocks[i].items.forEach((it, k) => {
            const where = 'uml: ' + scheme + ', at ' + width + ' px, sample ' + (i + 1) + ', picture ' + (k + 1);
            umlSame(it, got[k], where);
            if (umlFits(got[k], where)) count.slides++;
            count.least = Math.min(count.least, got[k].least);
            count.views++;
            if (width === 900 && scheme === 'light') {
              count.pictures++; count.arrows += got[k].arrows.length; count.lines += got[k].parts.reduce((n, x) => n + x.lines.filter(l => l.text !== null).length, 0);
              if (got[k].diagram) { count.diagrams++; count.links += got[k].diagram.links.length; count.words += got[k].diagram.links.reduce((n, l) => n + l.words.length, 0); }
            }
          });
        }
        if (width === 320) { if (!(await umlSlides(page, 'uml: ' + scheme + ', at 320 px'))) throw new Error('uml: no picture of the kit slides at 320 px, so the sliding was not tried'); }
        count.contrast = Math.min(count.contrast, await page.evaluate(UML_CONTRAST));
      }
      await page.context().close();
    }
    if (count.contrast < 4.5) throw new Error('uml: the least contrast of words, signs, letters, edges and arrows is ' + count.contrast.toFixed(2) + ' to 1');
    if (count.diagrams < 6 || count.links < 16 || count.words < 8) throw new Error('uml: only ' + count.diagrams + ' diagrams of several classes with ' + count.links + ' lines and ' + count.words + ' words on them were drawn');
    console.log('uml       ' + count.pictures + ' pictures of the kit (' + count.lines + ' lines of class boxes, ' + count.arrows + ' arrows, ' + count.diagrams + ' diagrams of several classes with ' + count.links + ' lines between their boxes and ' + count.words +
      ' words on them, each line laid again at each width), light and dark, at 900, 390, 360 and 320 px: each shows what its data says · words of ' + count.least.toFixed(1) +
      ' px or more · ' + count.slides + ' of ' + count.views + ' views slide in their frames, and the keyboard slides them · least contrast ' + count.contrast.toFixed(1) + ' to 1');
  }

  // ---------- typed cases for questions whose marking was mended ----------
  async function cases() {
    const list = JSON.parse(fs.readFileSync(path.join(__dirname, 'cases.json'), 'utf8')).cases;
    let runs = 0;
    for (const c of list) {
      const unit = (INDEX.open.concat(INDEX.parties || [])).find(o => o.code === c.at);
      if (!unit) throw new Error('cases: ' + c.at + ' is not open');
      const item = itemsOf(JSON.parse(fs.readFileSync(path.join(DATA, unit.door.toLowerCase() + '.json'), 'utf8'))).find(x => x[0] === c.item);
      if (!item) throw new Error('cases: ' + c.at + ' has no ' + c.item);
      const all = fieldsOf(item[1]), page = await open('?u=' + c.at), id = c.item;
      if (await page.locator(sel(id) + '.done').count()) throw new Error('cases: ' + c.at + ' ' + id + ' is marked before anything is typed');
      for (const run of c.runs) {
        const where = c.at + ' ' + id + ', ' + run.is + ' (' + Object.values(run.type).join(' · ') + ')';
        for (const fk of Object.keys(run.type).concat(run.wrong || [])) if (!all.some(x => x.fk === fk)) throw new Error(where + ': there is no blank ' + fk);
        for (const x of all) await type(page, id, x, run.type[x.fk] != null ? run.type[x.fk] : right(x.f));
        await press(page, id);
        const no = await page.locator(sel(id) + ' .fld.no [data-fk]').evaluateAll(l => l.map(e => e.getAttribute('data-fk'))), hints = await page.locator(sel(id) + ' .hints li').allInnerTexts();
        if (no.join() !== (run.wrong || []).join()) throw new Error(where + ': the page turned down ' + (no.join() || 'nothing') + ', not ' + ((run.wrong || []).join() || 'nothing'));
        if (run.hint && !hints.includes(plain(run.hint))) throw new Error(where + ': its hint did not show: ' + JSON.stringify(hints));
        if (no.length) await page.locator(sel(id) + ' .btn.show').click();
        await page.locator(sel(id) + ' .btn.link').click();
        runs++;
      }
      await page.context().close();
    }
    console.log('cases     ' + runs + ' answers typed in ' + list.length + ' questions: each is taken or turned down as tools/cases.json says');
  }

  // ---------- "gates": the pictures of logic ----------
  function logicSamples() {
    const of = (x, more) => Object.assign({ p: 'circuit' }, GATES.circuit(x), more || {}), t3 = GATES.circuit('(A AND B) OR NOT C');
    const map = (v, on, more) => Object.assign({ p: 'map' }, GATES.kmap(v, on), { groups: GATES.best(v, on)[0].map(cells => ({ cells })) }, more || {});
    const table = (v, cols, more) => Object.assign({ p: 'truth' }, GATES.table(v, cols), more || {});
    const all = [
      [of('(A AND B) OR NOT C'), of('(A AND B) OR NOT C', { names: { 1: 'P', 2: 'R' }, ask: ['1', '2', 'Q'], cap: 'Boxes' })],
      [of('(A AND B) OR NOT C', { values: GATES.run(t3, { A: 1, B: 1, C: 1 }), live: true }), of('(A AND B) OR NOT C', { values: { A: 1, B: 0, C: 1, 1: 0 }, ask: ['1', 'Q'], names: { 1: 'P' }, cap: 'Worked by hand' })],
      [of('(A AND B) OR NOT C', { hide: { 1: 'X', 3: '' } }), of('(A AND B) OR NOT C', { broken: { 2: 0 }, names: { 2: 'R' } }), of('(A AND B) OR NOT C', { words: { A: 'the lid is shut', C: 'door open', Q: 'pump runs' } })],
      [of('(A XOR B) XNOR (C NOR D)', { named: true }), of('NOT (A AND B) AND (A OR B)', { named: true, shapes: true }), of('(A AND NOT B AND C) OR (NOT A AND B) OR (B AND C)')],
      [{ p: 'circuit', in: ['A', 'B', 'C'], g: { 1: ['XOR', 'A', 'B'], 2: ['XOR', '1', 'C'], 3: ['AND', '1', 'C'], 4: ['AND', 'A', 'B'], 5: ['OR', '3', '4'] }, out: { S: '2', T: '5' } }, { p: 'circuit', in: ['A'], g: { 1: ['NAND', 'A', 'A'] }, out: { Q: '1' }, layout: { spots: false } }],
      ['NOT', 'AND', 'OR', 'NAND', 'NOR', 'XOR', 'XNOR'].map((kind, i) => ({ p: 'gate', kind, cap: 'Shape ' + 'ABCDEFG'[i] })), [{ p: 'gate', kind: 'AND', ins: ['A', 'B', 'C', 'D'], named: true }, { p: 'gate', kind: 'NOR', values: { A: 1, B: 0, Q: 0 } }],
      [table('ABC', [['P', 'A AND B'], ['Q', '(A AND B) OR NOT C']], { blank: ['Q'], mark: [3, 4] }), table('AB', [['NOT A', 'NOT A'], ['NOT A AND B', 'NOT A AND B']], { cells: [[2, 'NOT A']], words: { A: 'lid', B: 'tank' } }), table('ABCD', [['Q', '(A AND B) OR (C AND D)']], { split: 2 })],
      [map('AB', [1, 2, 3]), map('ABC', [0, 2, 4, 6, 7]), map('ABC', [0, 1, 5], { blank: true, numbers: true, groups: [] }), map('ABC', [1, 6], { groups: [] })], [map('ABCD', [0, 2, 5, 7, 8, 10, 12, 13, 15]), map('ABCD', [1, 3, 4, 5, 6, 7, 9, 11, 12, 14])],
      [{ p: 'players', row: [{ name: 'A', flag: 1 }, { name: 'B', flag: 0 }, { name: 'P', sees: ['A', 'B'], card: 'AND', flag: 0 }, { name: 'C', flag: 1 }, { name: 'Q', sees: ['P', 'C'], card: 'OR', flag: null }] }, { p: 'players', row: [{ name: 'A', flag: 0 }, { name: 'P', sees: ['A'], card: '', flag: 1 }] }]];
    // and every circuit and map that the pages of the level print
    const dir = path.join(ROOT, 'books', 'typeset', 'gen'), printed = [];
    const walk = x => {
      if (Array.isArray(x)) { x.forEach(walk); return; }
      if (!x || typeof x !== 'object') return;
      if (x.g && x.out && x.at && x.at.wires) { const it = Object.assign({ p: 'circuit' }, x); delete it.at; printed.push(it); return; }
      if (x.side && x.top && x.cells && x.groups) { printed.push(Object.assign({ p: 'map' }, x)); return; }
      Object.keys(x).forEach(k => walk(x[k]));
    };
    fs.readdirSync(dir).filter(f => /^a1-02.*\.json$/.test(f)).sort().forEach(f => walk(JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))));
    for (let i = 0; i < printed.length; i += 2) all.push(printed.slice(i, i + 2));
    return { blocks: all.map(items => ({ t: 'gates', items })), printed: printed.length };
  }
  // the least contrast between the words and lines of the pictures and what lies behind them
  const LOGIC_CONTRAST = () => {
    const lum = c => { const v = c.match(/[\d.]+/g).map(Number).slice(0, 3).map(x => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
    const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }, out = [];
    document.querySelectorAll('.g1 .fcpic').forEach(f => {
      const card = getComputedStyle(f).backgroundColor, chip = f.querySelector('.g-v1');
      f.querySelectorAll('svg text').forEach(t => out.push(ratio(getComputedStyle(t).fill, t.classList.contains('g-t1') ? getComputedStyle(chip).fill : card)));
      f.querySelectorAll('.g-wire, .g-body, .g-group, .g-look, .g-limb, .g-ask').forEach(l => out.push(ratio(getComputedStyle(l).stroke, card)));
      f.querySelectorAll('th, td, small').forEach(t => { let a = t; while (a && /rgba\(0, 0, 0, 0\)|transparent/.test(getComputedStyle(a).backgroundColor)) a = a.parentElement; out.push(ratio(getComputedStyle(t).color, getComputedStyle(a).backgroundColor)); });
    });
    return Math.min(...out);
  };
  async function logicKit() {
    const { blocks, printed } = logicSamples(), count = { pictures: 0, views: 0, slides: 0, least: 99, contrast: 99, typed: 0 };
    blocks.forEach((b, i) => { try { GATES.check(b); } catch (e) { throw new Error('gates: sample ' + (i + 1) + ' is not a block that site/gates.js draws: ' + e.message); } });
    for (const scheme of ['light', 'dark']) {
      const page = await open('', { colorScheme: scheme });
      await load(page, 'gates');
      await page.evaluate(list => {
        const wrap = document.querySelector('.wrap');
        wrap.textContent = '';
        wrap.className = 'wrap blk-1';
        const watch = new ResizeObserver(l => l.forEach(x => { const e = x.target, on = e.scrollWidth > e.clientWidth + 1; if (on) e.tabIndex = 0; else e.removeAttribute('tabindex'); e.parentNode.classList.toggle('slides', on); }));
        list.forEach((block, i) => {
          const q = document.createElement('div'), stem = document.createElement('div'), box = document.createElement('div');
          q.className = 'q'; q.id = 'kit-' + i; stem.className = 'stem';
          box.appendChild(window.SSBD_GATES.draw(block, f => watch.observe(f))); stem.appendChild(box); q.appendChild(stem); wrap.appendChild(q);
        });
      }, blocks);
      for (const width of [900, 390, 360, 320]) {
        await page.setViewportSize({ width, height: 900 });
        await page.waitForTimeout(150);
        const wide = await page.evaluate(TOO_WIDE);
        if (wide.length) throw new Error('gates: ' + scheme + ', at ' + width + ' px, the page is wider than the screen: ' + wide.join(' · '));
        for (let i = 0; i < blocks.length; i++) {
          const got = await page.evaluate(LOGIC_SHOWN, sel('kit-' + i));
          if (got.length !== blocks[i].items.length) throw new Error('gates: sample ' + (i + 1) + ': ' + got.length + ' pictures drawn for ' + blocks[i].items.length);
          blocks[i].items.forEach((it, k) => {
            const where = 'gates: ' + scheme + ', at ' + width + ' px, sample ' + (i + 1) + ', picture ' + (k + 1);
            logicSame(it, got[k], where);
            if (logicFits(got[k], where)) count.slides++;
            count.least = Math.min(count.least, got[k].least); count.views++;
            if (width === 900 && scheme === 'light') count.pictures++;
          });
        }
        count.contrast = Math.min(count.contrast, await page.evaluate(LOGIC_CONTRAST));
      }
      await page.context().close();
    }
    if (count.contrast < 4.5) throw new Error('gates: the least contrast of words and lines is ' + count.contrast.toFixed(2) + ' to 1');
    if (!count.slides) throw new Error('gates: no picture of the kit slides, so the sliding was not tried');
    // a question with a typed expression and pictures in its model answer, in place of the first question of a unit
    const first = INDEX.open.find(o => o.code === 'B1.1.1') || INDEX.open[0], file = 'site/data/' + first.door.toLowerCase() + '.json';
    const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'books', file), 'utf8')), q = data.stairs[0], id = 'q' + q.q;
    const f = { k: 'text', l: 'the expression for Q', a: ['A AND (B OR C)'], bool: { vars: 'ABC', most: 2 }, w: 'wide', t: [{ v: 'A AND B AND C', say: 'That asks for both of them at once.' }] };
    const col = { k: 'seq', l: 'the column Q', a: GATES.column(f.a[0], 'ABC').map(String), bits: true, t: [{ v: GATES.column('A AND B AND C', 'ABC').map(String), say: 'That is the column of A AND B AND C.' }] };
    q.parts = [{ say: 'The simplest expression and its column', m: 2, p: 'a', mk: [{ f: [f] }, { f: [col] }], show: [{ t: 'gates', items: [Object.assign({ p: 'circuit', cap: 'The circuit' }, GATES.circuit(f.a[0])), Object.assign({ p: 'truth' }, GATES.table('ABC', [['Q', f.a[0]]]))] }], why: 'A stands alone, and one of the other two is enough.' }];
    const page = await browser.newPage();
    page.on('pageerror', e => errors.push('gates: pageerror: ' + e.message));
    await page.route('**/' + file + '*', r => r.fulfill({ contentType: 'application/json', body: JSON.stringify(data) }));
    await page.route('**/site/data/index.json*', indexFor(first.code, data));
    await page.goto(base + '?u=' + first.code, { waitUntil: 'networkidle' });
    const box = page.locator(sel(id) + ' [data-fk="0.0.0"]'), digits = page.locator(sel(id) + ' [data-fk="0.1.0"]'), all = col.a.join('');
    for (const [typed, ok, hint, row] of [['A AND (B OR C)', true], ['a and (c or b)', true], ['A \u00b7 (B + C)', true], ['(B+C)A', true], ['(A AND B) OR (A AND C)', false, 'It can be done with fewer.'], ['A AND B OR C', false, 'Test one row: with A = 0, B = 0 and C = 1, yours gives 1. It should give 0.'],
      ['C AND B AND A', false, f.t[0].say], ['A AND (B OR C', false, 'A bracket is not closed.'], ['A AND (B C)', false, 'Is a gate missing?'], ['A AND D', false, '"D" is neither an input nor a gate.'],
      [f.a[0], true, '', all], [f.a[0], true, '', col.a.join(' ')], [f.a[0], false, '1 of the 8 rows is not right yet.', '1' + all.slice(1)], [f.a[0], false, 'Type one digit, 0 or 1, for each of the 8 rows', all.slice(1)], [f.a[0], false, 'That is the column of A AND B AND C.', '00000001']]) {
      await box.fill(typed);
      await digits.fill(row || all);
      await page.locator(sel(id) + ' .btn.check').click();
      const no = await page.locator(sel(id) + ' .fld.no').count(), hints = (await page.locator(sel(id) + ' .hints li').allInnerTexts()).join(' ');
      if (ok ? no : !no || !hints.includes(hint)) throw new Error('gates: "' + typed + '" with the column ' + (row || all) + ' is ' + (no ? 'turned down' : 'taken') + ', with the hint "' + hints + '"');
      count.typed++;
      if (ok) {
        const got = await page.evaluate(LOGIC_SHOWN, sel(id));
        if (got.length !== 2 || !got[1].table || got[1].cells.length !== 8) throw new Error('gates: the model answer shows ' + got.length + ' pictures of logic in place of 2');
        logicSame(q.parts[0].show[0].items[0], got[0], 'gates: the model answer');
      } else await page.locator(sel(id) + ' .btn.show').click();
      await page.locator(sel(id) + ' .btn.link').click();
    }
    await page.context().close();
    console.log('gates     ' + count.pictures + ' pictures and tables of logic (' + printed + ' of them as the pages print them), each against its data, in light and dark at 900, 390, 360 and 320 px: ' + count.views + ' views, ' + count.slides + ' slide in their frame, the smallest words are ' + count.least.toFixed(1) + ' px, the least contrast is ' + count.contrast.toFixed(1) + ' to 1; ' + count.typed + ' answers typed into a question, expressions and columns of a truth table');
  }

  // ---------- "network": the pictures of networks ----------
  // every sample of the kit, and every picture of this kind that the pages of Blk 2 print
  function networkSamples() {
    const all = Object.values(JSON.parse(fs.readFileSync(path.join(ROOT, 'books', 'tools', 'network-samples.json'), 'utf8')).samples), dir = path.join(ROOT, 'books', 'typeset', 'gen'), printed = [];
    const kinds = [['nodes', 'net'], ['who', 'ladder'], ['layers', 'wrap'], ['rows', 'bits'], ['rows', 'minutes'], ['parts', 'nest'], ['rounds', 'rounds'], ['groups', 'ports'], ['kind', 'medium'], ['gates', 'checks']];
    const walk = x => {
      if (Array.isArray(x)) { x.forEach(walk); return; }
      if (!x || typeof x !== 'object') return;
      for (const [k, p] of kinds) for (const style of p === 'wrap' && k in x && !x.style ? ['nest', 'bar'] : [null]) {
        const it = Object.assign({ p }, x, style ? { style } : {});
        if (k in x) try { NETWORK.check({ t: 'network', items: [it] }); printed.push(it); return; } catch (e) { /* not a picture, or not in this style: tools/check-site.js says which pictures cannot be drawn */ }
      }
      Object.keys(x).forEach(k => walk(x[k]));
    };
    fs.readdirSync(dir).filter(f => /^a2-.*\.json$/.test(f)).sort().forEach(f => walk(JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))));
    return { blocks: all.concat(printed).map((it, i) => ({ t: 'network', items: [i % 3 ? it : Object.assign({ cap: 'Picture ' + (i + 1) }, it)] })), printed: printed.length };
  }
  // the least contrast between the words and lines of the pictures and what lies behind them
  const NETWORK_CONTRAST = () => {
    const lum = c => { const v = c.match(/[\d.]+/g).map(Number).slice(0, 3).map(x => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
    const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }, out = [];
    document.querySelectorAll('.n1 .fcpic').forEach(f => {
      const svg = [...f.querySelectorAll('svg')].find(s => s.getClientRects().length), card = getComputedStyle(f).backgroundColor, marks = [...svg.querySelectorAll('text, rect, circle, path, line')].filter(e => !e.closest('defs')), p = svg.createSVGPoint();
      // a word against the last thing that was painted under its middle
      marks.forEach((t, i) => {
        if (t.tagName !== 'text') return;
        const b = t.getBBox(); p.x = b.x + b.width / 2; p.y = b.y + b.height / 2;
        const q = t.transform.baseVal.length ? p.matrixTransform(t.transform.baseVal[0].matrix) : p, under = marks.slice(0, i).filter(e => e.tagName !== 'text' && e.tagName !== 'line' && /^rgb/.test(getComputedStyle(e).fill) && e.isPointInFill(q)).pop();
        out.push([ratio(getComputedStyle(t).fill, under ? getComputedStyle(under).fill : card), t.getAttribute('class') + ' ' + t.textContent]);
      });
      svg.querySelectorAll('.n-wire, .n-pipe.mid, .n-arrow, .n-stem, .n-ask, .n-rule, .n-cross:not(.back):not(.rim), .n-brace, .n-round, .n-part, .n-cell, .n-edge, .n-ring, .n-dot, .n-zone, .n-bar, .n-place, .n-axis, .n-copy, .n-case, .n-port, .n-trunk, .n-lane, .n-gate, .n-signal, .n-strand:not(.back):not(.core), .n-mast, .n-bricks').forEach(l => out.push([ratio(getComputedStyle(l).stroke, card), l.getAttribute('class')]));
    });
    return out.sort((a, b) => a[0] - b[0])[0];
  };
  async function networkKit() {
    const { blocks, printed } = networkSamples(), count = { pictures: 0, views: 0, slides: 0, least: 99, contrast: [99, ''] };
    for (const scheme of ['light', 'dark']) {
      const page = await open('', { colorScheme: scheme });
      await load(page, 'network');
      await page.evaluate(list => {
        const wrap = document.querySelector('.wrap');
        wrap.textContent = '';
        wrap.className = 'wrap blk-2';
        const watch = new ResizeObserver(l => l.forEach(x => { const e = x.target, on = e.scrollWidth > e.clientWidth + 1; if (on) e.tabIndex = 0; else e.removeAttribute('tabindex'); e.parentNode.classList.toggle('slides', on); }));
        list.forEach((block, i) => {
          const q = document.createElement('div'), stem = document.createElement('div'), box = document.createElement('div');
          q.className = 'q'; q.id = 'kit-' + i; stem.className = 'stem';
          box.appendChild(window.SSBD_NETWORK.draw(block, f => watch.observe(f))); stem.appendChild(box); q.appendChild(stem); wrap.appendChild(q);
        });
      }, blocks);
      await page.evaluate(() => document.fonts.ready);
      for (const width of [900, 390, 360, 320]) {
        await page.setViewportSize({ width, height: 900 });
        await page.waitForTimeout(150);
        const wide = await page.evaluate(TOO_WIDE);
        if (wide.length) throw new Error('network: ' + scheme + ', at ' + width + ' px, the page is wider than the screen: ' + wide.join(' \u00b7 '));
        for (let i = 0; i < blocks.length; i++) {
          const got = await page.evaluate(NETWORK_SHOWN, sel('kit-' + i)), where = 'network: ' + scheme + ', at ' + width + ' px, picture ' + (i + 1);
          if (got.length !== 1) throw new Error(where + ': it is not drawn');
          networkSame(blocks[i].items[0], got[0], where);
          if (logicFits(got[0], where)) count.slides++;
          count.least = Math.min(count.least, got[0].least); count.views++;
          if (width === 900 && scheme === 'light') count.pictures++;
        }
        const c = await page.evaluate(NETWORK_CONTRAST);
        if (c[0] < count.contrast[0]) count.contrast = c;
      }
      await page.context().close();
    }
    if (count.contrast[0] < 4.5) throw new Error('network: the least contrast of words and lines is ' + count.contrast[0].toFixed(2) + ' to 1, for ' + count.contrast[1]);
    if (!count.slides) throw new Error('network: no picture of the kit slides, so the sliding was not tried');
    // a picture of each kind in the model answer of a question, in place of the first question of a unit
    const first = INDEX.open[0], file = 'site/data/' + first.door.toLowerCase() + '.json', data = JSON.parse(fs.readFileSync(path.join(ROOT, 'books', file), 'utf8')), q = data.stairs[0], id = 'q' + q.q;
    const items = ['net', 'ladder', 'wrap', 'bits', 'nest', 'minutes', 'medium', 'rounds', 'ports', 'checks'].map(p => blocks.map(b => b.items[0]).find(it => it.p === p));
    q.parts = [{ say: 'The number of cards', m: 1, p: 'a', mk: [{ f: [{ k: 'num', l: 'cards', a: 6 }] }], show: [{ t: 'network', items }], why: 'Card 3 goes twice.' }];
    const page = await browser.newPage();
    page.on('pageerror', e => errors.push('network: pageerror: ' + e.message));
    await page.route('**/' + file + '*', r => r.fulfill({ contentType: 'application/json', body: JSON.stringify(data) }));
    await page.route('**/site/data/index.json*', indexFor(first.code, data));
    await page.goto(base + '?u=' + first.code, { waitUntil: 'networkidle' });
    await page.locator(sel(id) + ' [data-fk="0.0.0"]').fill('6');
    await page.locator(sel(id) + ' .btn.check').click();
    const got = await page.evaluate(NETWORK_SHOWN, sel(id));
    if (got.length !== items.length) throw new Error('network: the model answer shows ' + got.length + ' pictures in place of ' + items.length);
    items.forEach((it, i) => { networkSame(it, got[i], 'network: the model answer, picture ' + (i + 1)); logicFits(got[i], 'network: the model answer, picture ' + (i + 1)); });
    await page.context().close();
    // blanks that take an address, in place of the same question: every form that is right, and a hint for each that is not
    const typed = [{ k: 'text', l: 'the shortest way', a: ['2001:db8::7'], v6: 'short', t: [{ v: '2001:db8::70', say: 'Look at the last group again. A zero behind a digit counts.' }] }, { k: 'text', l: 'in full', a: ['2001:0db8:0000:0000:0000:0000:0000:0007'], v6: 'full' },
      { k: 'text', l: 'any way', a: ['2001:db8:5::1'], v6: true }, { k: 'text', l: 'an address for the printer', a: ['192.0.2.70'], d: 'any from 192.0.2.66 to 192.0.2.126, such as 192.0.2.70', v4: { in: '192.0.2.64/26', host: true, not: ['192.0.2.65'] }, t: [{ v: '192.0.2.128/26', say: 'That is the next network.' }] }];
    q.parts = [{ say: 'The addresses', m: 4, p: 'a', mk: typed.map(f => ({ f: [f] })), why: 'The prefix says which bits stay.' }];
    const second = await browser.newPage();
    second.on('pageerror', e => errors.push('network: pageerror: ' + e.message));
    await second.route('**/' + file + '*', r => r.fulfill({ contentType: 'application/json', body: JSON.stringify(data) }));
    await second.route('**/site/data/index.json*', indexFor(first.code, data));
    await second.goto(base + '?u=' + first.code, { waitUntil: 'networkidle' });
    await second.evaluate(() => document.fonts.ready);
    const boxes = typed.map((f, i) => second.locator(sel(id) + ' [data-fk="0.' + i + '.0"]'));
    for (const [i, text, hint] of [[0, '2001:DB8::7', ''], [0, '2001:0db8::7', 'That is the right address, and there is a shorter way to write it.'], [0, '2001:db8::0070', typed[0].t[0].say], [0, '2001:db8::7::', 'An address may have :: only once.'], [0, '2001:db8:7', 'Yours has three, and no :: to stand for the others.'],
      [1, '2001:0DB8:0000:0000:0000:0000:0000:0007', ''], [1, '2001:db8::7', 'Written out in full, it has eight groups of four digits.'], [2, '2001:0db8:0005:0000:0000:0000:0000:0001', ''], [2, '2001:db8:5:0::1', ''], [2, '2001:db8:50::1', 'yours is 2001:0db8:0050:0000:0000:0000:0000:0001. Check it group by group.'],
      [3, '192.0.2.126', ''], [3, ' 192.0.2.66 ', ''], [3, '192.0.2.64', 'the name of the network itself'], [3, '192.0.2.127', 'reaches every device in it at once'], [3, '192.0.2.65', 'Another device has that address already.'], [3, '192.0.2.191', 'That is the next network.'], [3, '192.0.2.1', 'outside the network'], [3, '192.0.2.070', 'begins with a zero']]) {
      for (let k = 0; k < typed.length; k++) await boxes[k].fill(k === i ? text : typed[k].a[0]);
      const seen = await boxes[i].evaluate(e => [e.scrollWidth - e.clientWidth, Math.round(e.getBoundingClientRect().width)]);
      if (seen[0] > 1) throw new Error('network: the box of ' + seen[1] + ' px does not show the whole of ' + text);
      await second.locator(sel(id) + ' .btn.check').click();
      const no = await second.locator(sel(id) + ' .fld.no').count(), hints = (await second.locator(sel(id) + ' .hints li').allInnerTexts()).join(' ');
      if (hint ? no !== 1 || !hints.includes(hint) : no) throw new Error('network: the address "' + text + '" is ' + (no ? 'turned down' : 'taken') + ', with the hint "' + hints + '"');
      count.typed = (count.typed || 0) + 1;
      if (/^yours is/.test(hint)) for (const width of [360, 320, 1000]) {   // the longest hint, with an address of 39 signs
        await second.setViewportSize({ width, height: 900 });
        const wide = await second.evaluate(TOO_WIDE);
        if (wide.length) throw new Error('network: with the hint for ' + text + ', at ' + width + ' px, the page is wider than the screen: ' + wide.join(' \u00b7 '));
      }
      if (no) await second.locator(sel(id) + ' .btn.show').click();
      await second.locator(sel(id) + ' .btn.link').click();
    }
    await second.context().close();
    // letterboxes to choose, in place of the same question: tapped, moved over with the keys, and typed. The boxes and the line follow each other
    const row = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => String(a + i)), nest = { p: 'nest', n: 64, high: 8 };
    const chosen = [{ k: 'seq', set: true, l: 'the column of box 42', nest, a: row(40, 47), d: '40 to 47', t: [{ v: row(48, 55), say: 'That is the next column.' }] }, { k: 'seq', set: true, l: 'the four corners', nest: Object.assign({ parts: [[0, 32], [32, 32]] }, nest), a: ['0', '7', '56', '63'], d: '0, 7, 56 and 63' }];
    q.parts = [{ say: 'The boxes', m: 2, p: 'a', mk: chosen.map(f => ({ f: [f] })), why: 'A column has eight boxes.' }];
    for (const [width, scheme, touch] of [[1000, 'light', false], [360, 'dark', true], [320, 'light', true]]) {
      const ctx = await browser.newContext({ viewport: { width, height: 800 }, colorScheme: scheme, hasTouch: touch }), third = await ctx.newPage(), at = 'network: letterboxes at ' + width + ' px: ';
      third.on('pageerror', e => errors.push('network: pageerror: ' + e.message));
      await third.route('**/' + file + '*', r => r.fulfill({ contentType: 'application/json', body: JSON.stringify(data) }));
      await third.route('**/site/data/index.json*', indexFor(first.code, data));
      await third.goto(base + '?u=' + first.code, { waitUntil: 'networkidle' });
      await third.evaluate(() => document.fonts.ready);
      const field = k => third.locator(sel(id) + ' .nbox').nth(k), box = (k, v) => field(k).locator('[data-box="' + v + '"]'), line = k => third.locator(sel(id) + ' [data-fk="0.' + k + '.0"]'), hit = l => touch ? l.tap() : l.click(), on = async k => (await field(k).locator('[aria-checked="true"]').evaluateAll(l => l.map(e => e.getAttribute('aria-label').replace('box ', '')))).join(' ');
      const is = async (k, text, want, what) => { const got = [await line(k).inputValue(), await on(k), await field(k).locator('.nbsay').innerText()], n = want.length; if (got[0] !== text || got[1] !== want.join(' ') || got[2] !== (n ? n + (n > 1 ? ' boxes' : ' box') + ' chosen' : 'no box chosen')) throw new Error(at + what + ': ' + JSON.stringify(got)); count.boxes = (count.boxes || 0) + 1; };
      const small = await field(0).locator('.n-hit').evaluateAll(l => Math.min(...l.map(e => { const b = e.getBoundingClientRect(); return Math.min(b.width, b.height); })));
      if (small < 24) throw new Error(at + 'a box to tap is only ' + small.toFixed(1) + ' px high');
      const wide = await third.evaluate(TOO_WIDE);
      if (wide.length) throw new Error(at + 'the page is wider than the screen: ' + wide.join(' \u00b7 '));
      await is(0, '', [], 'at the start');
      await hit(box(0, 47)); await hit(box(0, 40)); await is(0, '40, 47', ['40', '47'], 'two taps');
      await hit(field(0).getByText('Fill in between')); await is(0, '40 to 47', row(40, 47), 'filled in between');
      await hit(box(0, 43)); await is(0, '40 to 42, 44 to 47', row(40, 42).concat(row(44, 47)), 'one box taken out again');
      await hit(field(0).getByText('Clear')); await is(0, '', [], 'cleared');
      await line(0).fill('48-55'); await is(0, '48-55', row(48, 55), 'a run that is typed');
      await line(0).fill('48-55, 5x'); await is(0, '48-55, 5x', row(48, 55), 'half a number, for which the boxes wait');
      await line(0).fill('48 to 55');
      await box(1, 0).focus();
      for (const key of ['ArrowUp', 'ArrowLeft', ' ', 'ArrowRight', 'ArrowLeft', ...Array(7).fill('ArrowDown'), ' ', 'End', ' ', ...Array(7).fill('ArrowUp'), ' ', 'Home']) await third.keyboard.press(key === ' ' ? 'Space' : key);
      await is(1, '0, 7, 56, 63', ['0', '7', '56', '63'], 'chosen with the keys');
      if (await third.evaluate(() => document.activeElement.getAttribute('data-box')) !== '0' || await field(1).locator('[data-box][tabindex="0"]').count() !== 1) throw new Error(at + 'the keys lose their place');
      const ring = await field(1).evaluate(e => { const r = e.querySelector('.n-focus.here .n-line'), a = r && r.getBoundingClientRect(), b = e.querySelector('[data-box="0"] .n-hit').getBoundingClientRect(); return !!a && Math.abs(a.left - b.left) < 4 && Math.abs(a.top - b.top) < 4; });
      if (!ring) throw new Error(at + 'no ring shows the box that the keys stand on');
      if (!touch) { await box(0, 48).click(); await box(0, 52).click({ modifiers: ['Shift'] }); await is(0, '48 to 55', row(48, 55), 'a run with the shift key'); }
      await third.locator(sel(id) + ' .btn.check').click();
      const no = await third.locator(sel(id) + ' .fld.no').count(), hints = await third.locator(sel(id) + ' .hints li').allInnerTexts();
      if (no !== 1 || hints.join() !== 'That is the next column.') throw new Error(at + no + ' blanks are not right yet, with the hints ' + JSON.stringify(hints));
      const seen = await third.waitForFunction(() => { const e = document.activeElement, b = e.getBoundingClientRect(), top = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return e.hasAttribute('data-box') && !!top && e.contains(top); }, null, { timeout: 4000 }).then(() => true, () => false);   // the page glides there
      if (!seen) throw new Error(at + 'after a check the learner does not stand on a box that can be seen');
      await third.locator(sel(id) + ' .btn.show').click();
      const shut = await field(0).evaluate(e => [e.querySelectorAll('.n-miss').length, e.querySelectorAll('.n-yes').length, e.querySelectorAll('.n-no').length, e.querySelectorAll('[data-box], button').length, e.querySelector('svg').getAttribute('role'), e.querySelector('svg').getAttribute('aria-label')]);
      if (JSON.stringify(shut) !== JSON.stringify([8, 8, 8, 0, 'img', '64 letterboxes in 8 columns. You chose 48 to 55. Right: 40 to 47.'])) throw new Error(at + 'with the answer out, the boxes show ' + JSON.stringify(shut));
      if (await field(1).locator('.n-miss, .n-no').count() || await third.locator(sel(id) + ' .fld.ok').count() !== 1) throw new Error(at + 'the boxes that are right do not say so');
      await ctx.close();
    }
    console.log('network   letterboxes to choose at 1000, 360 and 320 px: tapped, filled in between, typed and reached with the keys, looked at ' + count.boxes + ' times');
    console.log('network   ' + count.pictures + ' pictures of networks (' + printed + ' of them as the pages print them), each against its data, in light and dark at 900, 390, 360 and 320 px: ' + count.views + ' views, ' + count.slides + ' slide in their frame, the smallest words are ' + count.least.toFixed(1) + ' px, the least contrast is ' + count.contrast[0].toFixed(1) + ' to 1 (' + count.contrast[1].trim() + '); ' + items.length + ' pictures in a model answer; ' + count.typed + ' addresses typed into a question');
  }

  // ---------- "db": tables with their keys, schemas, joins, diagrams of entities, and what hangs on what ----------
  // the samples of the workshop, and every picture of this kind that the pages print
  async function dbKit() {
    const printed = require('./db-printed.js')().map(x => x[1]), all = Object.values(JSON.parse(fs.readFileSync(path.join(ROOT, 'books', 'tools', 'db-samples.json'), 'utf8')).samples).concat(printed), blocks = all.map(it => ({ t: 'db', items: [it] }));
    const count = { views: 0, slides: 0, least: 99, contrast: [99, ''], sorts: {} };
    all.forEach(it => { count.sorts[it.p] = (count.sorts[it.p] || 0) + 1; });
    for (const scheme of ['light', 'dark']) {
      const page = await open('', { colorScheme: scheme });
      await load(page, 'tables');
      await page.evaluate(list => {
        const wrap = document.querySelector('.wrap'), watch = new ResizeObserver(l => l.forEach(x => { const e = x.target, on = e.scrollWidth > e.clientWidth + 1; if (on) e.tabIndex = 0; else e.removeAttribute('tabindex'); e.parentNode.classList.toggle('slides', on); }));
        wrap.textContent = ''; wrap.className = 'wrap blk-3';
        list.forEach((block, i) => {
          const q = document.createElement('div'), stem = document.createElement('div'), box = document.createElement('div');
          q.className = 'q'; q.id = 'kit-' + i; stem.className = 'stem';
          box.appendChild(window.SSBD_TABLES.draw(block, f => watch.observe(f))); stem.appendChild(box); q.appendChild(stem); wrap.appendChild(q);
        });
      }, blocks);
      await page.evaluate(() => document.fonts.ready);
      for (const width of [900, 390, 360, 320]) {
        await page.setViewportSize({ width, height: 900 });
        await page.waitForTimeout(150);
        const wide = await page.evaluate(TOO_WIDE), got = await dbShown(page, 'body');
        if (wide.length) throw new Error('db: ' + scheme + ', at ' + width + ' px, the page is wider than the screen: ' + wide.join(' \u00b7 '));
        if (got.length !== blocks.length) throw new Error('db: ' + scheme + ', at ' + width + ' px, ' + got.length + ' pictures drawn for ' + blocks.length);
        got.forEach((g, i) => {
          const where = 'db: ' + scheme + ', at ' + width + ' px, picture ' + (i + 1);
          dbSame(all[i], g, where);
          if (dbFits(g, where)) count.slides++;
          count.least = Math.min(count.least, g.least); count.views++;
        });
        const c = await page.evaluate(DB_CONTRAST);
        if (c[0] < count.contrast[0]) count.contrast = c;
      }
      // letters made twice as large, as some readers have them: the lines of a join still meet their rows
      await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
      await page.setViewportSize({ width: 900, height: 900 });
      await page.waitForTimeout(150);
      (await dbShown(page, 'body')).forEach((g, i) => { if (all[i].p === 'join') dbSame(all[i], g, 'db: ' + scheme + ', with letters twice as large, picture ' + (i + 1)); });
      const wide = await page.evaluate(TOO_WIDE);
      if (wide.length) throw new Error('db: ' + scheme + ', with letters twice as large, the page is wider than the screen: ' + wide.join(' \u00b7 '));
      await page.context().close();
    }
    if (count.contrast[0] < 4.5) throw new Error('db: the least contrast of words and lines is ' + count.contrast[0].toFixed(2) + ' to 1, for ' + count.contrast[1]);
    if (!count.slides) throw new Error('db: no picture slides, so the sliding was not tried');
    // a picture of each kind in the model answer of a question, in place of the first question of a unit
    const first = INDEX.open[0], file = 'site/data/' + first.door.toLowerCase() + '.json', data = JSON.parse(fs.readFileSync(path.join(ROOT, 'books', file), 'utf8')), q = data.stairs[0], id = 'q' + q.q;
    const items = Object.keys(count.sorts).map(p => all.find(it => it.p === p));
    q.parts = [{ say: 'The number of rows', m: 1, p: 'a', mk: [{ f: [{ k: 'num', l: 'rows', a: 3 }] }], show: [{ t: 'db', items }], why: 'The head is no row.' }];
    const page = await browser.newPage();
    page.on('pageerror', e => errors.push('db: pageerror: ' + e.message));
    await page.route('**/' + file + '*', r => r.fulfill({ contentType: 'application/json', body: JSON.stringify(data) }));
    await page.route('**/site/data/index.json*', indexFor(first.code, data));
    await page.goto(base + '?u=' + first.code, { waitUntil: 'networkidle' });
    await page.locator(sel(id) + ' [data-fk="0.0.0"]').fill('3');
    await page.locator(sel(id) + ' .btn.check').click();
    if (await dbsMarked(page, [[id, q]], 'db: the model answer') !== items.length) throw new Error('db: the model answer does not show its pictures');
    await page.context().close();
    const names = { table: 'tables', rel: 'schemas', join: 'joins', er: 'diagrams of entities', star: 'stars', depends: 'tables with lanes' };
    console.log('db   ' + Object.keys(count.sorts).map(p => count.sorts[p] + ' ' + names[p]).join(', ') + ' (' + printed.length + ' of them as the pages print them), each against its data, as it is seen and as it is heard, in light and dark at 900, 390, 360 and 320 px: ' + count.views + ' views, ' + count.slides + ' slide in their frame, the smallest words are ' + count.least.toFixed(1) + ' px, the least contrast is ' + count.contrast[0].toFixed(1) + ' to 1 · joins with letters twice as large · ' + items.length + ' of them in the model answer of a question');
  }

  // ---------- "ml": fields of dots, trees of questions, matrices, curves and cuts ----------
  // the samples of the workshop, and every picture of this kind that the pages print
  async function mlKit() {
    const printed = require('./learning-printed.js')().map(x => x[1]), all = Object.values(JSON.parse(fs.readFileSync(path.join(ROOT, 'books', 'tools', 'learning-samples.json'), 'utf8')).samples).concat(printed), blocks = all.map(it => ({ t: 'ml', items: [it] }));
    const count = { views: 0, slides: 0, least: 99, text: [99, ''], line: [99, ''], sorts: {} };
    all.forEach(it => { count.sorts[it.p] = (count.sorts[it.p] || 0) + 1; });
    for (const scheme of ['light', 'dark']) {
      const page = await open('', { colorScheme: scheme });
      await load(page, 'learning');
      await page.evaluate(list => {
        const wrap = document.querySelector('.wrap'), watch = new ResizeObserver(l => l.forEach(x => { const e = x.target, on = e.scrollWidth > e.clientWidth + 1; if (on) e.tabIndex = 0; else e.removeAttribute('tabindex'); e.parentNode.classList.toggle('slides', on); }));
        wrap.textContent = ''; wrap.className = 'wrap blk-4';
        list.forEach((block, i) => {
          const q = document.createElement('div'), stem = document.createElement('div'), box = document.createElement('div');
          q.className = 'q'; q.id = 'kit-' + i; stem.className = 'stem';
          box.appendChild(window.SSBD_LEARNING.draw(block, f => watch.observe(f))); stem.appendChild(box); q.appendChild(stem); wrap.appendChild(q);
        });
      }, blocks);
      await page.evaluate(() => document.fonts.ready);
      for (const width of [900, 390, 360, 320]) {
        await page.setViewportSize({ width, height: 900 });
        await page.waitForTimeout(150);
        const wide = await page.evaluate(TOO_WIDE), got = await mlShown(page, 'body');
        if (wide.length) throw new Error('ml: ' + scheme + ', at ' + width + ' px, the page is wider than the screen: ' + wide.join(' \u00b7 '));
        if (got.length !== blocks.length) throw new Error('ml: ' + scheme + ', at ' + width + ' px, ' + got.length + ' pictures drawn for ' + blocks.length);
        got.forEach((g, i) => {
          const where = 'ml: ' + scheme + ', at ' + width + ' px, picture ' + (i + 1);
          mlSame(all[i], g, where);
          if (mlFits(g, where)) count.slides++;
          count.least = Math.min(count.least, g.least); count.views++;
        });
        const c = await page.evaluate(ML_CONTRAST);
        if (c[0][0] < count.text[0]) count.text = c[0]; if (c[1][0] < count.line[0]) count.line = c[1];
      }
      // letters made twice as large, as some readers have them
      await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
      await page.setViewportSize({ width: 900, height: 900 });
      await page.waitForTimeout(150);
      (await mlShown(page, 'body')).forEach((g, i) => mlSame(all[i], g, 'ml: ' + scheme + ', with letters twice as large, picture ' + (i + 1)));
      const wide = await page.evaluate(TOO_WIDE);
      if (wide.length) throw new Error('ml: ' + scheme + ', with letters twice as large, the page is wider than the screen: ' + wide.join(' \u00b7 '));
      await page.context().close();
    }
    if (count.text[0] < 4.5 || count.line[0] < 3) throw new Error('ml: the least contrast of words is ' + count.text[0].toFixed(2) + ' to 1, for ' + count.text[1] + ', and of lines ' + count.line[0].toFixed(2) + ' to 1, for ' + count.line[1]);
    if (!count.slides) throw new Error('ml: no picture slides, so the sliding was not tried');
    // a picture of each kind in the model answer of a question, in place of the first question of a unit
    const first = INDEX.open[0], file = 'site/data/' + first.door.toLowerCase() + '.json', data = JSON.parse(fs.readFileSync(path.join(ROOT, 'books', file), 'utf8')), q = data.stairs[0], id = 'q' + q.q;
    const items = Object.keys(count.sorts).map(p => all.find(it => it.p === p));
    q.parts = [{ say: 'The number of sounds', m: 1, p: 'a', mk: [{ f: [{ k: 'num', l: 'sounds', a: 3 }] }], show: [{ t: 'ml', items }], why: 'Each dot is a sound.' }];
    const page = await browser.newPage();
    page.on('pageerror', e => errors.push('ml: pageerror: ' + e.message));
    await page.route('**/' + file + '*', r => r.fulfill({ contentType: 'application/json', body: JSON.stringify(data) }));
    await page.route('**/site/data/index.json*', indexFor(first.code, data));
    await page.goto(base + '?u=' + first.code, { waitUntil: 'networkidle' });
    await page.locator(sel(id) + ' [data-fk="0.0.0"]').fill('3');
    await page.locator(sel(id) + ' .btn.check').click();
    if (await mlsMarked(page, [[id, q]], 'ml: the model answer') !== items.length) throw new Error('ml: the model answer does not show its pictures');
    await page.context().close();
    const names = { dots: 'fields of dots', questions: 'trees of questions', matrix: 'matrices', curves: 'pictures of curves', cut: 'cuts through the block' };
    console.log('ml   ' + Object.keys(count.sorts).map(p => count.sorts[p] + ' ' + names[p]).join(', ') + ' (' + printed.length + ' of them as the pages print them), each against its data, in light and dark at 900, 390, 360 and 320 px: ' + count.views + ' views, ' + count.slides + ' slide in their frame, the smallest words are ' + count.least.toFixed(1) + ' px, the least contrast is ' + count.text[0].toFixed(1) + ' to 1 for words (' + count.text[1].trim() + ') and ' + count.line[0].toFixed(1) + ' to 1 for lines (' + count.line[1].trim() + ') · all with letters twice as large · ' + items.length + ' of them in the model answer of a question');
  }

  // ---------- "adt": lists, arrays, trees, hash tables and circles ----------
  // the samples of the workshop, and every picture of this kind that the pages print
  async function adtKit() {
    const printed = require('./adt-printed.js')().map(x => x[1]), all = Object.values(JSON.parse(fs.readFileSync(path.join(ROOT, 'books', 'tools', 'adt-samples.json'), 'utf8')).samples).concat(printed), blocks = all.map((it, i) => ({ t: 'adt', items: [i % 3 ? it : Object.assign({ cap: 'Picture ' + (i + 1) }, it)] }));
    const count = { views: 0, slides: 0, least: 99, contrast: [99, ''] };
    for (const scheme of ['light', 'dark']) {
      const page = await open('', { colorScheme: scheme });
      await load(page, 'adt');
      await page.evaluate(list => {
        const wrap = document.querySelector('.wrap'), watch = new ResizeObserver(l => l.forEach(x => { const e = x.target, on = e.scrollWidth > e.clientWidth + 1; if (on) e.tabIndex = 0; else e.removeAttribute('tabindex'); e.parentNode.classList.toggle('slides', on); }));
        wrap.textContent = ''; wrap.className = 'wrap blk-6';
        list.forEach((block, i) => {
          const q = document.createElement('div'), stem = document.createElement('div'), box = document.createElement('div');
          q.className = 'q'; q.id = 'kit-' + i; stem.className = 'stem';
          box.appendChild(window.SSBD_ADT.draw(block, f => watch.observe(f))); stem.appendChild(box); q.appendChild(stem); wrap.appendChild(q);
        });
      }, blocks);
      await page.evaluate(() => document.fonts.ready);
      for (const width of [900, 390, 360, 320]) {
        await page.setViewportSize({ width, height: 900 });
        await page.waitForTimeout(150);
        const wide = await page.evaluate(TOO_WIDE), got = await adtShown(page, 'body');
        if (wide.length) throw new Error('adt: ' + scheme + ', at ' + width + ' px, the page is wider than the screen: ' + wide.join(' \u00b7 '));
        if (got.length !== blocks.length) throw new Error('adt: ' + scheme + ', at ' + width + ' px, ' + got.length + ' pictures drawn for ' + blocks.length);
        got.forEach((g, i) => {
          const where = 'adt: ' + scheme + ', at ' + width + ' px, picture ' + (i + 1);
          adtSame(blocks[i].items[0], g, where);
          if (logicFits(g, where)) count.slides++;
          count.least = Math.min(count.least, g.least); count.views++;
        });
        const c = await page.evaluate(ADT_CONTRAST);
        if (c[0] < count.contrast[0]) count.contrast = c;
      }
      await page.context().close();
    }
    if (count.contrast[0] < 4.5) throw new Error('adt: the least contrast of words and lines is ' + count.contrast[0].toFixed(2) + ' to 1, for ' + count.contrast[1]);
    if (!count.slides) throw new Error('adt: no picture slides, so the sliding was not tried');
    // a picture of each kind in the model answer of a question, in place of the first question of a unit
    const first = INDEX.open[0], file = 'site/data/' + first.door.toLowerCase() + '.json', data = JSON.parse(fs.readFileSync(path.join(ROOT, 'books', file), 'utf8')), q = data.stairs[0], id = 'q' + q.q;
    const items = ['list', 'array', 'tree', 'slots', 'circles'].map(p => all.find(it => it.p === p));
    q.parts = [{ say: 'The number of nodes', m: 1, p: 'a', mk: [{ f: [{ k: 'num', l: 'nodes', a: 3 }] }], show: [{ t: 'adt', items }], why: 'The end is no node.' }];
    const page = await browser.newPage();
    page.on('pageerror', e => errors.push('adt: pageerror: ' + e.message));
    await page.route('**/' + file + '*', r => r.fulfill({ contentType: 'application/json', body: JSON.stringify(data) }));
    await page.route('**/site/data/index.json*', indexFor(first.code, data));
    await page.goto(base + '?u=' + first.code, { waitUntil: 'networkidle' });
    await page.locator(sel(id) + ' [data-fk="0.0.0"]').fill('3');
    await page.locator(sel(id) + ' .btn.check').click();
    if (await adtsMarked(page, [[id, q]], 'adt: the model answer') !== items.length) throw new Error('adt: the model answer does not show its pictures');
    await page.context().close();
    console.log('adt   ' + blocks.length + ' pictures of lists, arrays, trees, hash tables and circles (' + printed.length + ' of them as the pages print them), each against its data, in light and dark at 900, 390, 360 and 320 px: ' + count.views + ' views, ' + count.slides + ' slide in their frame, the smallest words are ' + count.least.toFixed(1) + ' px, the least contrast is ' + count.contrast[0].toFixed(1) + ' to 1 (' + count.contrast[1].trim() + '); ' + items.length + ' pictures in a model answer');
  }

  // ---------- "nn": neurons, networks, sheets with a window and trays ----------
  // the samples of the workshop, and every picture of this kind that the pages print
  async function nnKit() {
    const printed = require('./neurons-printed.js')().map(x => x[1]), all = Object.values(JSON.parse(fs.readFileSync(path.join(ROOT, 'books', 'tools', 'neurons-samples.json'), 'utf8')).samples).concat(printed), blocks = all.map((it, i) => ({ t: 'nn', items: [i % 3 ? it : Object.assign({ cap: 'Picture ' + (i + 1) }, it)] }));
    const count = { views: 0, slides: 0, two: 0, least: 99, contrast: [99, ''] };
    for (const scheme of ['light', 'dark']) {
      const page = await open('', { colorScheme: scheme });
      await load(page, 'neurons');
      await page.evaluate(list => {
        const wrap = document.querySelector('.wrap'), watch = new ResizeObserver(l => l.forEach(x => { const e = x.target, on = e.scrollWidth > e.clientWidth + 1; if (on) e.tabIndex = 0; else e.removeAttribute('tabindex'); e.parentNode.classList.toggle('slides', on); }));
        wrap.textContent = ''; wrap.className = 'wrap blk-4';
        list.forEach((block, i) => {
          const q = document.createElement('div'), stem = document.createElement('div'), box = document.createElement('div');
          q.className = 'q'; q.id = 'kit-' + i; stem.className = 'stem';
          box.appendChild(window.SSBD_NEURONS.draw(block, f => watch.observe(f))); stem.appendChild(box); q.appendChild(stem); wrap.appendChild(q);
        });
      }, blocks);
      await page.evaluate(() => document.fonts.ready);
      for (const width of [900, 390, 360, 320]) {
        await page.setViewportSize({ width, height: 900 });
        await page.waitForTimeout(150);
        const wide = await page.evaluate(TOO_WIDE), got = await nnShown(page, 'body');
        if (wide.length) throw new Error('nn: ' + scheme + ', at ' + width + ' px, the page is wider than the screen: ' + wide.join(' \u00b7 '));
        if (got.length !== blocks.length) throw new Error('nn: ' + scheme + ', at ' + width + ' px, ' + got.length + ' pictures drawn for ' + blocks.length);
        got.forEach((g, i) => {
          const where = 'nn: ' + scheme + ', at ' + width + ' px, picture ' + (i + 1);
          nnSame(blocks[i].items[0], g, where);
          if (logicFits(g, where)) count.slides++;
          if (g.tall) count.two++;
          count.least = Math.min(count.least, g.least); count.views++;
        });
        const c = await page.evaluate(NN_CONTRAST);
        if (c[0] < count.contrast[0]) count.contrast = c;
      }
      await page.context().close();
    }
    if (count.contrast[0] < 4.5) throw new Error('nn: the least contrast of words and lines is ' + count.contrast[0].toFixed(2) + ' to 1, for ' + count.contrast[1]);
    if (!count.slides || !count.two) throw new Error('nn: no picture slides, or none has its second shape, so that was not tried');
    // a picture of each kind in the model answer of a question, in place of the first question of a unit
    const first = INDEX.open[0], file = 'site/data/' + first.door.toLowerCase() + '.json', data = JSON.parse(fs.readFileSync(path.join(ROOT, 'books', file), 'utf8')), q = data.stairs[0], id = 'q' + q.q;
    const items = ['layers', 'window', 'tray'].map(p => all.find(it => it.p === p));
    q.parts = [{ say: 'The number of inputs', m: 1, p: 'a', mk: [{ f: [{ k: 'num', l: 'inputs', a: 2 }] }], show: [{ t: 'nn', items }], why: 'A line leads out of each of them.' }];
    const page = await browser.newPage();
    page.on('pageerror', e => errors.push('nn: pageerror: ' + e.message));
    await page.route('**/' + file + '*', r => r.fulfill({ contentType: 'application/json', body: JSON.stringify(data) }));
    await page.route('**/site/data/index.json*', indexFor(first.code, data));
    await page.goto(base + '?u=' + first.code, { waitUntil: 'networkidle' });
    await page.locator(sel(id) + ' [data-fk="0.0.0"]').fill('2');
    await page.locator(sel(id) + ' .btn.check').click();
    if (await nnsMarked(page, [[id, q]], 'nn: the model answer') !== items.length) throw new Error('nn: the model answer does not show its pictures');
    await page.context().close();
    console.log('nn    ' + blocks.length + ' pictures of neurons, networks, sheets and trays (' + printed.length + ' of them as the pages print them), each against its data, in light and dark at 900, 390, 360 and 320 px: ' + count.views + ' views, ' + count.slides + ' slide in their frame, ' + count.two + ' with two sheets side by side, the smallest words are ' + count.least.toFixed(1) + ' px, the least contrast is ' + count.contrast[0].toFixed(1) + ' to 1 (' + count.contrast[1].trim() + '); ' + items.length + ' pictures in a model answer');
  }

  // ---------- typed SQL: the samples of tools/sql-samples.json on the page of a unit, in place of its own questions ----------
  async function sqlKit() {
    const S = JSON.parse(fs.readFileSync(path.join(ROOT, 'books', 'tools', 'sql-samples.json'), 'utf8')), C = require('./check-sql.js'), judge = await outside();
    const unit = o => JSON.parse(fs.readFileSync(path.join(DATA, o.door.toLowerCase() + '.json'), 'utf8')), first = INDEX.open.find(o => o.fresh && unit(o).stairs.length >= S.samples.length), file = first.door.toLowerCase() + '.json', data = unit(first), count = { right: 0, wrong: 0, ran: 0, views: 0, contrast: [99, ''] };
    const asPart = f => ({ say: 'What the question asks for', m: f.lines.length, mk: f.lines.map((l, i) => Object.assign(i ? {} : { f: [f] }, { pt: '`' + l.trim() + '` This line has a reason.', by: 0 })) });
    data.stairs = data.stairs.slice(0, S.samples.length);
    data.stairs.forEach((q, i) => { q.parts = [asPart(S.samples[i].f)]; q.marks = q.parts[0].m; });
    const ids = data.stairs.map(q => 'q' + q.q), at = name => S.samples.findIndex(s => s.id === name), idOf = name => ids[at(name)], most = name => S.samples[at(name)].f.lines.length;
    const json = x => r => r.fulfill({ contentType: 'application/json', body: JSON.stringify(x) });
    const BASE = /sql-wasm|sql-judge|sql-worker|\/db-/;
    // the page, with what it asked the server for. more: routes of their own, before: a script that runs before the page's scripts
    const visit = async (opts, more, before) => {
      const ctx = await browser.newContext(Object.assign({ viewport: { width: 900, height: 1000 } }, opts || {})), page = await ctx.newPage(), asked = [], off = !!(more || before);
      page.on('request', r => asked.push(r.url().split('?')[0].replace(base, '')));
      const meant = t => off && /Failed to load resource|wasm|Aborted\(|ArrayBuffer/.test(t);   // where a file is taken away on purpose, SQLite says so itself
      page.on('pageerror', e => { if (!meant(e.message)) errors.push('sql: pageerror: ' + e.message); });
      page.on('console', m => { if (/^(error|warning)$/.test(m.type()) && !meant(m.text())) errors.push('sql: ' + m.text()); });   // a word about the page's policy would stand here too
      if (before) await page.addInitScript(before);
      await page.route('**/site/data/' + file + '*', json(data));
      await page.route('**/site/data/index.json*', indexFor(first.code, data, ['sql']));
      await page.route('**/site/data/db-samples.json*', json(S.db));
      for (const [glob, does] of Object.entries(more || {})) await page.route(glob, does);
      await page.goto(base + '?u=' + first.code, { waitUntil: 'networkidle' });
      return { page, asked, ctx };
    };
    const box = (page, id) => page.locator(sel(id) + ' .sqlbox textarea'), marks = async (page, id) => tidy(await page.locator(sel(id) + ' .result').innerText());
    const run = async (page, id, which) => { // press Run and wait for what it says
      await page.locator(sel(id) + ' ' + (which || '.fld.sql > .sqlbar') + ' .btn.run').click();
      await page.waitForFunction(i => { const s = document.querySelector('[id="' + i + '"] .sqlsay'); return s && s.textContent && !/starting or working/.test(s.textContent); }, id, { timeout: 30000 });
      count.ran++;
      return tidy(await page.locator(sel(id) + ' .sqlsay').first().innerText());
    };
    const same = (got, want, what) => { if (JSON.stringify(got) !== JSON.stringify(want)) throw new Error('sql: ' + what + ': ' + JSON.stringify(got) + ', not ' + JSON.stringify(want)); };
    const rowsOf = (page, id) => page.locator(sel(id) + ' .sqlshown table').first().evaluate(t => [...t.rows].map(r => [...r.cells].map(c => c.textContent)));

    // 1. Nothing of the database comes before the first Run, and the policy of the page is the one that it had before SQL
    const { page, asked } = await visit();
    const policy = await page.locator('meta[http-equiv="Content-Security-Policy"]').getAttribute('content');
    if (/wasm|unsafe|blob:/.test(policy) || !/script-src 'self';/.test(policy)) throw new Error('sql: the policy of the page is now ' + policy);
    same(asked.filter(u => BASE.test(u)), [], 'loaded before the first Run');
    same([await page.locator('.sqlnote', { hasText: 'SQLite' }).count(), await page.locator(sel(ids[0]) + ' .sqlnote').count()], [1, 1], 'the note on the two buttons and on SQLite, on the page and in the first question');
    // 2. Run shows the rows as a table, and is no try
    const a = ids[0], t0 = Date.now();
    await box(page, a).fill('SELECT kite_id, minutes, wind FROM Flight WHERE kite_id = 3 OR minutes = 40 ORDER BY flight_id');
    const says = await run(page, a), started = Date.now() - t0;
    same(says, 'It shows 3 rows and 3 columns.', 'the sentence beside a table');
    same(await rowsOf(page, a), [['kite_id', 'minutes', 'wind'], ['2', '40', 'strong'], ['3', 'NULL', 'light'], ['2', '40', 'light']], 'the table of an answer');
    same(await page.locator(sel(a) + ' .sqlshown table').evaluate(t => [t.caption.textContent, [...t.tHead.rows[0].cells].every(c => c.tagName === 'TH' && c.scope === 'col')]), ['What the SQL gives', true], 'the caption and the heads of the table');
    same([...new Set(asked.filter(u => BASE.test(u)))].length, 5, 'the files of the database: ' + asked.filter(u => BASE.test(u)).join(', '));
    await box(page, a).fill('   ');
    same(await run(page, a), 'Type your SQL first.', 'an empty box');
    await box(page, a).fill('SELECT kite_id FROM Kite WHERE colour = \'pink\'');
    same(await run(page, a), 'It shows no rows and 1 column.', 'an answer without rows');
    same([await page.locator(sel(a) + ' .btn.show').count(), await page.locator(sel(a) + ' .btn.check').innerText()], [0, 'Check'], 'after four times Run');
    // a change shows the rows before and after, and what differs is bold
    const c = idOf('mended');
    await box(page, c).fill('UPDATE Kite SET tail = 75 WHERE kite_id = 3 OR tail = 120');
    same(await run(page, c), 'In Kite, 2 rows changed.', 'the sentence beside a change');
    same(await rowsOf(page, c), [['when', 'kite_id', 'colour', 'tail'], ['before', '1', 'red', '120'], ['after', '1', 'red', '75'], ['before', '3', 'red', '60'], ['after', '3', 'red', '75']], 'the rows before and after');
    same(await page.locator(sel(c) + ' .sqlshown td b').allInnerTexts(), ['75', '75'], 'the cells in bold');
    await box(page, c).fill('DELETE FROM Flight WHERE minutes > 30; INSERT INTO Kite VALUES (9, \'pink\', 5)');
    same(await run(page, c), 'In Kite, 1 row came. In Flight, 2 rows went.', 'two tables that change');
    // 3. A query without an end is stopped, and the next one runs
    const endless = 'WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM n) SELECT MAX(i) FROM n';
    await box(page, a).fill(endless);
    const t1 = Date.now(), ended = await run(page, a), took = Date.now() - t1;
    if (!/^It ran for 3 seconds without an end, so the page stopped it\./.test(ended) || took < 2900 || took > 9000) throw new Error('sql: a query without an end ran ' + took + ' ms, and the page said "' + ended + '"');
    await press(page, a);
    same([await page.locator(sel(a) + ' .verdict').innerText(), await page.locator(sel(a) + ' .btn.show').count()], ['does not run', 0], 'a check of the query without an end');
    // 4. Every sample: each right answer earns all marks, each wrong one gets the sentence of the judge, and its hint
    await page.reload({ waitUntil: 'networkidle' });
    for (let i = 0; i < ids.length; i++) {
      const id = ids[i], s = S.samples[i], full = s.f.lines.length + ' of ' + s.f.lines.length + ' mark' + (s.f.lines.length > 1 ? 's' : '');
      for (const [text, note] of [[s.f.lines.join('\n'), '']].concat(s.right || [])) {
        await box(page, id).fill(text);
        await press(page, id);
        if (!(await page.locator(sel(id) + '.done').count())) throw new Error('sql: ' + s.id + ': "' + text + '" is right, and the page says ' + (await page.locator(sel(id) + ' .hints').allInnerTexts()).join(' '));
        same(await marks(page, id), full, s.id + ', the marks of "' + text + '"');
        const beside = (await page.locator(sel(id) + ' .fld.sql > .sqlnote').allInnerTexts()).join(' ');
        if (note ? !beside.includes(note) : beside) throw new Error('sql: ' + s.id + ': beside "' + text + '" stands "' + beside + '", not "' + note + '"');
        if (await page.locator(sel(id) + ' .pt input').count()) throw new Error('sql: ' + s.id + ': a query that is right leaves points to tick');
        count.right++;
        await page.locator(sel(id) + ' .acts .btn.link').click();
      }
      for (const [text, code, hint] of s.f.bad) {
        await box(page, id).fill(text);
        await press(page, id);
        const r = judge(s.f, text), hints = await page.locator(sel(id) + ' .hints li').allInnerTexts(), runs = r.code !== 'error';
        if (r.code !== code || hints.join(' ') !== plain(r.say) || (hint && !hints.join(' ').includes(plain(hint)))) throw new Error('sql: ' + s.id + ': for "' + text + '" the page says "' + hints.join(' ') + '", and the judge "' + plain(r.say) + '" (' + r.code + ')');
        same(await page.locator(sel(id) + ' .verdict').innerText(), runs ? 'not yet' : 'does not run', s.id + ', the word beside "' + text + '"');
        if (await page.locator(sel(id) + ' .btn.show, ' + sel(id) + ' .ans').count()) throw new Error('sql: ' + s.id + ': the answers are on offer after one check');
        count.wrong++;
        // a wrong query costs one mark, which comes back on the second look. SQL that does not run costs nothing
        await box(page, id).fill(s.f.lines.join('\n'));
        await press(page, id);
        same(await marks(page, id), runs ? (s.f.lines.length - 1) + full.slice(1) + '+1 on a second look' : full, s.id + ', the marks of the model after "' + text + '"');
        await page.locator(sel(id) + ' .acts .btn.link').click();
      }
      // two checks, then the answers: the model and its clauses to tick. The same text checked again is no second wrong try
      const [text] = s.f.bad.find(b => b[1] !== 'error');
      await box(page, id).fill(text);
      await press(page, id);
      await press(page, id);
      same(await page.locator(sel(id) + ' .verdict').innerText(), 'not yet', s.id + ', the word beside the same text after its second check');
      await page.locator(sel(id) + ' .btn.show').click();
      same([await page.locator(sel(id) + ' .sqlours .listing li').evaluateAll(l => l.map(x => x.textContent.trim())), await page.locator(sel(id) + ' .pt input').count(), await marks(page, id)], [s.f.lines.map(l => l.trim()), s.f.lines.length, '0' + full.slice(1)], s.id + ', the model, its clauses and the marks before a tick');
      await page.locator(sel(id) + ' .pt input').first().check();
      same(await marks(page, id), '1' + full.slice(1), s.id + ', the marks after one tick');
      await page.locator(sel(id) + ' .acts .btn.link').click();
    }
    // 5. A reload keeps the text, the marks and the sentence, and loads nothing of the database
    const [done, shownOne, half] = [ids[0], ids[1], ids[2]];
    await box(page, done).fill(right(S.samples[0].f)); await press(page, done);
    await box(page, shownOne).fill(S.samples[1].f.bad[0][0]); await press(page, shownOne); await press(page, shownOne); await page.locator(sel(shownOne) + ' .btn.show').click(); await page.locator(sel(shownOne) + ' .pt input').nth(1).check();
    await box(page, half).fill(S.samples[2].f.bad[0][0]); await press(page, half);
    const look = () => page.evaluate(list => list.map(i => { const q = document.getElementById(i); return [q.querySelector('textarea').value, q.querySelector('textarea').readOnly, q.className, [...q.querySelectorAll('.verdict, .result, .hints li, .sqlours .listing li')].map(x => x.textContent), [...q.querySelectorAll('.pt input')].map(x => x.checked)]; }), [done, shownOne, half]);
    const before = await look();
    asked.length = 0;
    await page.reload({ waitUntil: 'networkidle' });
    const after = await look();
    after[2][3] = before[2][3];   // the sentences of a check that was not finished go with a reload, as in every other question
    same(after, before, 'what a reload keeps');
    same(asked.filter(u => BASE.test(u)), [], 'loaded after a reload, before any Run');
    const kept = await page.evaluate(() => localStorage.getItem('ssbd.v1'));
    if (/kite_id\W+\d/.test(kept) && /"rows"/.test(kept)) throw new Error('sql: the rows of an answer are kept in the store of the browser');

    // 6. The keyboard: Tab leaves the box, the ring can be seen, Ctrl and Enter is Run, and a check brings the focus back to the box
    const k = ids[3];
    await box(page, k).click();
    await page.keyboard.type('SELECT flight_id, minutes');
    await page.keyboard.press('Enter');
    await page.keyboard.type('FROM Flight');
    const ring = await page.locator(sel(k) + ' .sqlbox').evaluate(e => { const c = getComputedStyle(e); return [c.outlineStyle, parseFloat(c.outlineWidth) >= 2]; });
    same(ring, ['solid', true], 'the ring round the box');
    await page.keyboard.press('Control+Enter');
    await page.waitForFunction(i => /^It shows 5 rows/.test(document.querySelector('[id="' + i + '"] .sqlsay').textContent), k);
    same(await box(page, k).inputValue(), 'SELECT flight_id, minutes\nFROM Flight', 'the text after Ctrl and Enter');
    await page.keyboard.press('Tab');
    same(await page.evaluate(() => document.activeElement.textContent), 'Run', 'where Tab goes from the box');
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Control+End');
    await page.keyboard.type(';');
    await press(page, k);
    same([await page.locator(sel(k) + ' .verdict').innerText(), await page.evaluate(() => document.activeElement.tagName)], ['not yet', 'TEXTAREA'], 'the word and the focus after a check');
    same(await box(page, k).evaluate(e => [e.getAttribute('autocapitalize'), e.getAttribute('autocorrect'), e.spellcheck, e.autocomplete, document.getElementById(e.getAttribute('aria-labelledby')).textContent]), ['off', 'off', false, 'off', 'your SQL'], 'what a phone may do with the text, and the name of the box');
    // the text that stands in a box at the start is no answer yet, and it comes back at a press
    const m = idOf('mended'), start = S.samples[at('mended')].f.start.join('\n');
    same(await box(page, m).inputValue(), start, 'the text at the start');
    await box(page, m).fill('SELECT 1');
    await page.locator(sel(m) + ' .sqlbar .btn.link').click();
    same([await box(page, m).inputValue(), await page.evaluate(() => document.activeElement.tagName)], [start, 'TEXTAREA'], 'the first text, put back');
    await page.context().close();

    // 7. Narrow pages, light and dark: nothing wider than the screen, each number beside its line, the box as high as its text
    const long = "SELECT Kite.kite_id, colour, minutes, wind\n\nFROM Kite JOIN Flight ON Flight.kite_id = Kite.kite_id AND Flight.minutes IS NOT NULL\nWHERE colour = 'red' OR colour = 'blue'\n  AND 'averylongwordthatgoesonandonwithoutanyspaceinit' <> wind\nORDER BY minutes DESC;";
    await Promise.all(['light', 'dark'].map(async scheme => {
      const { page } = await visit({ colorScheme: scheme, isMobile: true, hasTouch: true });
      const [q1, q2, q3] = [ids[0], ids[4], ids[1]];
      await box(page, q1).fill(long); await run(page, q1); await press(page, q1);
      await box(page, q2).fill('UPDATE Kite SET tail = 75 WHERE kite_id = 3 OR tail = 120'); await run(page, q2);
      await box(page, q3).fill('SELECT colour FORM Kite'); await run(page, q3); await press(page, q3); await press(page, q3); await page.locator(sel(q3) + ' .btn.show').click();
      for (const width of [900, 390, 320]) {
        await page.setViewportSize({ width, height: 900 });
        await page.waitForTimeout(120);
        const wide = await page.evaluate(TOO_WIDE), where = 'sql: ' + scheme + ', at ' + width + ' px: ';
        if (wide.length) throw new Error(where + 'the page is wider than the screen: ' + wide.join(' \u00b7 '));
        const bad = await page.evaluate(SQL_FITS);
        if (bad.length) throw new Error(where + bad.join(' \u00b7 '));
        const least = await page.evaluate(SQL_CONTRAST);
        if (least[0] < count.contrast[0]) count.contrast = least;
        count.views++;
      }
      await page.context().close();
    }));
    if (count.contrast[0] < 4.5) throw new Error('sql: the least contrast is ' + count.contrast[0].toFixed(2) + ' to 1, for ' + count.contrast[1]);

    // 8. No worker, an old browser, or a file that does not come: one plain sentence, the model and its clauses to tick, and another go after a reload
    const gone = r => r.fulfill({ status: 404, body: 'not here' }), OLD = 'This browser is too old to run SQL on the page.', NONE = 'The database did not load. Check the connection.';
    await Promise.all([
      ['no worker', OLD, null, 'delete window.Worker'], ['no WebAssembly', OLD, null, 'delete window.WebAssembly'],
      ['no file of the worker', NONE, { '**/site/sql-worker.js*': gone }], ['no file of SQLite', NONE, { '**/sql-wasm.wasm': gone }],
      ['no script of SQLite', NONE, { '**/sql-wasm.js': gone }], ['no rows', NONE, { '**/site/data/db-samples.json*': gone }], ['no judge', NONE, { '**/site/sql-judge.js*': gone }], ['no script of the page', NONE, { '**/site/sql.js*': gone }]
    ].map(async ([what, sentence, more, before]) => {
      const { page } = await visit(null, more, before), id = ids[0], n = S.samples[0].f.lines.length;
      await box(page, id).fill(S.samples[0].f.bad[0][0]);
      const said = await run(page, id);
      if (!said.startsWith(sentence)) throw new Error('sql: ' + what + ': Run says "' + said + '"');
      await press(page, id);
      const told = tidy(await page.locator(sel(id)).innerText());
      if (!told.includes(sentence) || await page.locator(sel(id) + ' .btn.check').count()) throw new Error('sql: ' + what + ': after Check the question says "' + told + '"');
      await page.locator(sel(id) + ' .btn.compare').click();
      same([await page.locator(sel(id) + ' .pt input').count(), await page.locator(sel(id) + ' .sqlours .listing li').count()], [n, n], what + ', the clauses to tick and the model');
      for (const t of await page.locator(sel(id) + ' .pt input').all()) await t.check();
      same(await marks(page, id), n + ' of ' + n + ' marks', what + ', the marks after the ticks');
      const other = ids[1];
      await box(page, other).fill('SELECT 1'); await press(page, other);
      await page.unroute('**/*').catch(() => 0);
      await page.reload({ waitUntil: 'networkidle' });
      same([await page.locator(sel(other) + ' .btn.check').count(), await box(page, other).inputValue(), await marks(page, id)], [1, 'SELECT 1', n + ' of ' + n + ' marks'], what + ', after a reload');
      count.without = (count.without || 0) + 1;
      await page.context().close();
    }));

    // 9. SQL in a fresh question and in a problem set
    const spec = S.samples[at('counted')].f, kind = { db: 'samples', bad: spec.bad };
    const script = "(function (kinds) { kinds(window.SSBD_FRESH.kit); })(function (K) { K.listings(" + JSON.stringify(first.code) + ", {}, {}); K.kind(" + JSON.stringify(first.code) + ", { id: 'typed', q: " + data.stairs[0].q + ", land: 1, form: 'Write', tag: 'the colour', keeps: 'the kites', list: [2, 3], make: function (r, item) { return { spec: { n: item }, stem: [K.P('Kites again.')], parts: [K.part('The colours of which there are ' + item + ' kites or more', [[K.SQL('your SQL', " + JSON.stringify(spec.lines.slice(0, 3)) + ".concat('HAVING COUNT(*) >= ' + item), " + JSON.stringify(kind) + ")]])] }; } }); });";
    const fr = await visit(null, { ['**/site/fresh/' + first.door.toLowerCase() + '.js*']: r => r.fulfill({ contentType: 'text/javascript', body: script }) });
    await fr.page.goto(base + '?u=' + first.code + '&do=fresh', { waitUntil: 'networkidle' });
    const fid = await fr.page.locator('article.q:has(.fld.sql)').first().getAttribute('id');
    same(await fr.page.locator('.fld.sql .sqlnote').count(), 1, 'the note on a page of fresh questions');
    await box(fr.page, fid).fill(spec.lines.slice(0, 3).join('\n')); await press(fr.page, fid);
    same(await fr.page.locator(sel(fid) + ' .verdict').innerText(), 'not yet', 'a wrong answer to a fresh question');
    const model = async () => { const n = /there are (\d)/.exec(await fr.page.locator(sel(fid)).innerText())[1]; await box(fr.page, fid).fill('SELECT colour, COUNT(*) FROM Kite GROUP BY colour HAVING COUNT(*) >= ' + n); await press(fr.page, fid); };
    await model();
    same(await marks(fr.page, fid), '0 of 1 mark+1 on a second look', 'the marks of a fresh question');
    await fr.page.locator(sel(fid) + ' .btn.another, ' + sel(fid) + ' .acts .btn:not(.link)').last().click();
    await fr.page.waitForFunction(i => !document.querySelector('[id="' + i + '"].done'), fid);
    same([await box(fr.page, fid).inputValue(), await fr.page.evaluate(() => document.activeElement.tagName)], ['', 'TEXTAREA'], 'the box of the next fresh question');
    await model();
    same(await marks(fr.page, fid), '1 of 1 mark', 'the marks of the next fresh question');
    await fr.ctx.close();
    const set = INDEX.parties[0], setFile = set.door.toLowerCase() + '.json', paper = JSON.parse(fs.readFileSync(path.join(DATA, setFile), 'utf8')), pq = paper.questions[0];
    pq.parts = [asPart(S.samples[0].f)]; pq.marks = pq.parts[0].m; pq.parts[0].mk.forEach(mk => { mk.src = [pq.from[0]]; });
    const ps = await visit(null, { ['**/site/data/' + setFile + '*']: json(paper), '**/site/data/index.json*': indexFor(set.code, paper) });
    await ps.page.goto(base + '?u=' + set.code, { waitUntil: 'networkidle' });
    await answer(ps.page, 'q' + pq.q, pq);
    same(await marks(ps.page, 'q' + pq.q), pq.marks + ' of ' + pq.marks + ' marks', 'the marks in a problem set');
    await answerAgain(ps.page, 'q' + pq.q, pq, { key: '0.2', how: 'unticked' });
    same(await marks(ps.page, 'q' + pq.q), (pq.marks - 1) + ' of ' + pq.marks + ' marks', 'the marks in a problem set with one clause left without its tick');
    await ps.ctx.close();
    console.log('sql   ' + S.samples.length + ' samples of typed SQL on a page: ' + count.right + ' right answers with all marks, ' + count.wrong + ' wrong ones with the sentence of the judge and the marks of a second look; nothing of the database loads before the first Run, which took ' + started + ' ms, and the policy of the page is as it was; a query without an end is stopped after ' + (took / 1000).toFixed(1) + ' s; ' + count.without + ' ways to have no database fall back to points to tick; ' + count.views + ' views at 900, 390 and 320 px in light and dark, the least contrast is ' + count.contrast[0].toFixed(1) + ' to 1 (' + count.contrast[1].trim() + '); Tab, Ctrl and Enter, the text at the start, a reload, a fresh question and a problem set');
  }

  const asked = process.argv.slice(2).map(a => a.toUpperCase());
  const ALONE = ['FRESH', 'LABS', 'PHONE', 'UML', 'GATES', 'NETWORK', 'ADT', 'NN', 'DB', 'ML', 'SQL', 'CASES', 'GOALS'];            // these ask for that test alone ("fresh" and "goals" for all units or for the ones named)
  const only = ALONE.some(a => asked.includes(a));
  const named = asked.filter(a => !ALONE.includes(a));
  const wanted = code => only ? false : !asked.length || asked.includes(code);
  try {
    for (const o of INDEX.open) if (asked.includes('FRESH') ? !named.length || named.includes(o.code) : !asked.length) await fresh(o.code, o.door);
    if (asked.includes('LABS') || !asked.length) await labs(asked.includes('LABS') ? named : []);
    if (asked.includes('PHONE') || !asked.length) await phone();
    if (asked.includes('UML') || !asked.length) await umlKit();
    if (asked.includes('GATES') || !asked.length) await logicKit();
    if (asked.includes('NETWORK') || !asked.length) await networkKit();
    if (asked.includes('DB') || !asked.length) await dbKit();
    if (asked.includes('ML') || !asked.length) await mlKit();
    if (asked.includes('ADT') || !asked.length) await adtKit();
    if (asked.includes('NN') || !asked.length) await nnKit();
    if (asked.includes('SQL') || !asked.length) await sqlKit();
    if (asked.includes('CASES') || !asked.length) await cases();
    for (const o of INDEX.open) if (asked.includes('GOALS') ? !named.length || named.includes(o.code) : !asked.length) await goals(o.code, o.door);
    for (const o of INDEX.open) if (wanted(o.code)) await flat(o.code, o.door);
    for (const p of (INDEX.parties || [])) if (wanted(p.code)) await party(p.code, p.door);
    if (wanted('HOME')) await home();
    if (wanted('KEYS')) await keys();
  } catch (e) {
    console.error('FAILED: ' + e.message);
    process.exitCode = 1;
  }
  if (errors.length) { console.error('CONSOLE: ' + errors.join(' | ')); process.exitCode = 1; }
  else if (!process.exitCode) console.log('no console errors');
  await browser.close();
  server.close();
})();
