#!/usr/bin/env node
/* Checks the site's marking data against the plans, without a browser.
     node books/tools/check-site.js
   The files in site/data are made by a private step, from the same plans that make the pages and from the
   teacher's answers. This script checks what can be checked in public:
   1. site/data/index.json lists the 112 units of blueprint/flats.json, and every unit and problem set that it
      calls open has its data file. Its table of places is the one of blueprint/places.json. Every code and every
      address of the estate, in each form that a learner may type, opens its page in the box on the landing page, as
      site/places.js reads it, and the box answers anything else with a sentence. Every booklet that the index names
      has its PDF, its date and its line on the landing page, and every open unit and problem set is in one of them.
   2. Each unit's data agrees with its plan in blueprint/maps: the title, the pages, the goals, each
      question's landing, form and marks, the doors and the letters. The marks of the parts add up.
   3. Each problem set's data agrees with its plan in blueprint/parties: the questions, the units they draw on,
      the marks, the boxes with a thick edge, and what the boxes add up to (the totals printed on the page).
   4. Every blank can be marked: a kind that the page knows, an answer of the right shape, and traps that
      are wrong answers. In a choice, the right option does not stand out as the longest. A width that is
      set for a text box is one that the page knows. Every number box has one width, whatever its answer,
      so a number has at most 8 characters.
   5. The words follow the rules of the pages: no long dashes, no double spaces, only the two marks that
      the page can draw. An address in a text, such as Blk 1 #03-04, is one of the estate.
   6. site/sims.js, the printed code written again for the browser, does what the printed Python does:
      tools/printed.py runs the printed lines themselves on rows, corridors and numbers made up here.
      Each example answer to "a row of your own" does what its blank asks for.
      A unit without code prints its steps in words. There the model that made the numbers of its pages
      stands in for the printed Python: code/moving_model.py for the trolley of B1.1.2, and code/blind_walk.py
      for the rule of the learner's own in A1.3.6. The trees of B4.1.4 are grown by code/tree_model.py.
   7. site/fresh.js, the fresh questions: every question of every kind is made here, one by one. Each must
      follow the plan of the question that it practises (landing, form and dial), keep to rules 4 and 5, and
      show the listings as the pages print them. The text boxes of one part have one width, so that a wider
      box does not say which answer is the long one. Then tools/fresh_answers.py answers each question again by
      running the printed Python, and the two sets of answers must agree, blank by blank: numbers, choices,
      rows, and every way of typing a text that the page takes.
      A unit may have its kinds in a file of its own, site/fresh/<door>.js, and its second answers in tools/fresh/. Its
      listings are then compared with the page data by name. With a code, such as "B3.1.1", only the questions of that
      unit are checked.
   8. site/uml.js, the class boxes of Blk 6: a block of type "uml" in a model answer or in the stem of a fresh
      question is one that the page can draw. A typed line of a class box (a text blank with code and uml) has
      one width, and every answer that it takes is a line of the notation, as site/uml.js reads it. That reader
      is tried on every class box that the pages print: it reads each line back as code/uml_model.py wrote it.
      A diagram of several classes (rows of boxes with lines between them) is one that site/uml.js can draw,
      with its rows and its lines said in sentences: every diagram that the pages print is tried.
   9. site/gates.js, the logic of Blk 1, Level 2: a block of type "gates" is one that the page can draw, said in
      words too. A typed expression (a text blank with bool) has one width, every answer that it takes is the same
      function of its inputs, within the gates that are allowed, and every trap is another function. The script
      works out circuits, drawings and Karnaugh maps as code/logic_model.py does, and it places every circuit
      that the pages print as the printed page has it.
  10. site/network.js, the networks of Blk 2: a block of type "network" is one that the page can draw, said in words
      too, with no answer to a blank in its data. A blank for letterboxes (a row with set and nest) shows all its boxes
      and fills none, takes its answer as the boxes and as words, and shows the hint of each of its traps.
      The script has the shapes of typeset/art/network.json. It gives every
      picture of tools/network-samples.json the size that typeset/network.typ gives it, and it turns down the planted
      faults with the same sentences (tools/network-sizes.json holds what the printed half says). Every picture of this
      kind in the data of the printed pages is one that the site can draw too. A blank for an address (a text blank with
      v4 or v6) takes its own answer, names an address that is set aside for examples or a private one, and shows the hint
      of each of its traps. The page reads some thousands of typed addresses, right and wrong, as Python's library does.
  11. site/adt.js, the lists, arrays, trees, hash tables and circles of Blk 6: a block of type "adt" is one that the page
      can draw, said in words too, with no answer to a blank in its data. Every picture of tools/adt-samples.json has the
      size, the boxes, the arrows and the rows that the printed half gives it (tools/adt-sizes.json), the planted faults
      are turned down with the sentence that says why, and every picture of this kind in the data of the printed pages is
      one that the site can draw too.
  15. site/neurons.js, the neurons, networks, sheets with a window and trays of Blk 4: a block of type "nn" is one that the
      page can draw, said in words too, with no answer to a blank in its data. Every picture of tools/neurons-samples.json
      has the size and the places that typeset/neurons.typ gives it, and every map that a window makes has the same numbers
      (tools/neurons-sizes.json). The planted faults are turned down with the sentence that says why, and every picture of
      this kind in the data of the printed pages is one that the site can draw too.
  12. Typed SQL, in Blk 3: every blank for SQL is run here in the SQLite that the page uses, by tools/check-sql.js. The model
      is right on the rows in the book and on a second set of rows, and its answer depends on that second set. Each wrong
      query that a blank lists gets its code and its hint. The second answer to a fresh question, which Python finds without
      the page's code, has the same rows. The judge itself (site/sql-judge.js) is tried on tools/sql-samples.json. The
      rows, site/data/db-<name>.json, are those of code/<name>.json.
  13. site/tables.js, the tables, schemas, joins and diagrams of entities of Blk 3: a block of type "db" is one that the
      page can draw, with no answer to a blank in its data. In every picture of tools/db-samples.json the boxes, lines and
      words of a diagram stand where typeset/tables.typ puts them (tools/db-sizes.json), a join finds the same rows, the
      planted faults are turned down, and every picture of this kind in the data of the printed pages can be drawn.
  14. site/learning.js, the fields of dots, trees of questions, matrices, curves and the cut of Blk 4: a block of type "ml" is
      one that the page can draw, with no answer to a blank in its data. In every picture of tools/learning-samples.json the
      dots, lines, boxes and rings stand where typeset/learning.typ puts them (tools/learning-sizes.json), the planted faults
      are turned down, and every picture of this kind in the data of the printed pages can be drawn.
   It stops with an error at the first difference. */
'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const books = path.join(__dirname, '..');
const read = p => JSON.parse(fs.readFileSync(path.join(books, p), 'utf8'));
const fail = message => { console.error('FAILED: ' + message); process.exit(1); };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const SIMS = require(path.join(books, 'site', 'sims.js'));
const UML = require(path.join(books, 'site', 'uml.js'));
const GATES = require(path.join(books, 'site', 'gates.js'));
const NETWORK = require(path.join(books, 'site', 'network.js'));
const TABLES = require(path.join(books, 'site', 'tables.js'));
const LEARNING = require(path.join(books, 'site', 'learning.js'));
const ADT = require(path.join(books, 'site', 'adt.js'));
const NEURONS = require(path.join(books, 'site', 'neurons.js'));
const SQLCHECK = require('./check-sql.js');

const index = read('site/data/index.json');
const flats = read('blueprint/flats.json').flats;
const floors = read('blueprint/floors.json').names;
const places = read('blueprint/places.json');
const P = require(path.join(books, 'site', 'places.js'))(index);
const reg = read('blueprint/registers.json');
const formNames = reg.forms.map(f => f.name);

// ---------- 1. the index ----------
if (index.v !== 1) fail('index.json: version ' + index.v);
if (index.flats.length !== flats.length) fail('index.json lists ' + index.flats.length + ' units, the blueprint has ' + flats.length);
flats.forEach((f, i) => {
  const want = [f.code, f.door, f.title, f.hl ? 1 : 0, f.pages];
  if (!same(index.flats[i], want)) fail('index.json, unit ' + f.code + ': ' + JSON.stringify(index.flats[i]) + ' is not ' + JSON.stringify(want));
});
if (!same(index.floors, floors)) fail('index.json: the names of the levels differ from blueprint/floors.json');
{ const { note, ...table } = places; if (!same(index.places, table)) fail('index.json: the places differ from blueprint/places.json'); }
if (!same(Object.keys(index.forms), formNames)) fail('index.json: the forms differ from blueprint/registers.json');
if (!same(index.landings.map(l => l.name), reg.landings.map(l => l.name))) fail('index.json: the landings differ from blueprint/registers.json');
if (!same(index.doors, reg.doors)) fail('index.json: the doors differ from blueprint/registers.json');
const dataFiles = fs.readdirSync(path.join(books, 'site', 'data')).filter(f => f !== 'index.json' && !f.startsWith('db-')).sort();   // db-<name>.json: the rows that typed SQL runs on
const listed = index.open.map(o => o.door.toLowerCase() + '.json').concat((index.parties || []).map(p => p.door.toLowerCase() + '.json')).sort();
if (!same(dataFiles, listed)) fail('site/data holds ' + dataFiles.join(', ') + ' and index.json opens ' + listed.join(', '));

// ---------- 4 and 5. blanks and words ----------
const count = { steps: 0, rows: 0, progs: 0, blanks: 0, points: 0, traps: 0, owns: 0, picks: 0, umlLines: 0, umlBlocks: 0, classes: 0, objects: 0, names: 0, lines: 0, diagrams: 0, logicBlocks: 0, logicPictures: 0, expressions: 0, networkBlocks: 0, networkPictures: 0, typedAddresses: 0, adtBlocks: 0, adtPictures: 0, nnBlocks: 0, nnPictures: 0, dbBlocks: 0, dbPictures: 0, mlBlocks: 0, mlPictures: 0 };
// An address that a text names is one of the estate, and no text has an address of the first booklets. Blk 12 or Blk 204A in a
// story is somebody's home, and not a place of the estate
const ADDRESSES = new Set([...index.flats.map(f => f[0]), ...Object.keys(floors)].map(P.address)), stale = new Map();
function words(where, text, code) {
  if (typeof text !== 'string') fail(where + ': not text');
  if (/[\u2013\u2014]/.test(text)) fail(where + ': a long dash in "' + text + '"');
  if (/\t/.test(text)) fail(where + ': a tab');
  if (code) return;
  if (text !== text.trim() || !text) fail(where + ': empty or padded text');
  if (/ {2}/.test(text)) fail(where + ': a double space in "' + text + '"');
  const lost = (text.match(/\bBlk (?:[1-6] #\d\d-\d\d|[AB]\d\b(?: #\d\d-\d\d)?)|\bFloor 0\d\b|\bPlayground \d+\b/g) || []).find(a => !ADDRESSES.has(a));
  if (lost && !stale.has(text)) stale.set(text, where + ' names ' + lost);
  if ((text.match(/`/g) || []).length % 2) fail(where + ': a backtick without its pair in "' + text + '"');
  if ((text.replace(/`[^`]*`/g, '').match(/\*\*/g) || []).length % 2) fail(where + ': a ** without its pair in "' + text + '"');
}
const norm = s => String(s).toLowerCase().replace(/[\s,]+/g, ' ').trim();
// the form in which the page compares typed text: see norm() in site/book.js
const straight = s => String(s).trim().replace(/[\u201c\u201d]/g, '"').replace(/[\u2018\u2019]/g, "'");
const pageText = s => straight(s).toLowerCase().replace(/\s+/g, '').replace(/[×·]/g, '*').replace(/²/g, '^2').replace(/\u2212/g, '-').replace(/÷/g, '/');
// a blank with exact: true keeps capital letters and single spaces
const pageExact = s => straight(s).replace(/\s+/g, ' ');
// a blank with code: true is a line of code, compared token by token: capital letters count, and a space counts where it parts
// two tokens or stands inside quotes. site/book.js and site/fresh.js each hold the lines that do it, and they must not differ.
const codeLines = file => {
  const m = /\n( *var CODE_SIGNS = [\s\S]*?\n  function codeForm\(t\) \{[\s\S]*?\n  \})\n/.exec(fs.readFileSync(path.join(books, 'site', file), 'utf8'));
  if (!m) fail('site/' + file + ': the lines that give a typed line of code its form are missing');
  return m[1];
};
if (codeLines('book.js') !== codeLines('fresh.js')) fail('site/book.js and site/fresh.js differ in the lines that give a typed line of code its form');
const pageCode = s => require(path.join(books, 'site', 'fresh.js')).codeForm(straight(s));
// A line of code that is stored with two words run together, such as "Stringline", is one that no learner could type rightly.
// A word of an answer or a trap must not be made of two or more words that the shown answer or the two languages have.
const CODE_WORDS = ['String', 'int', 'new', 'while', 'if', 'elif', 'else', 'for', 'in', 'return', 'def', 'not', 'and', 'or', 'import', 'from', 'static', 'void', 'public', 'boolean', 'double', 'char',
  'FileWriter', 'BufferedReader', 'FileReader', 'Scanner', 'print', 'range', 'len', 'str', 'float', 'open', 'true', 'false', 'True', 'False', 'None', 'null'];
const CODE_ONE_WORD = new Set(['println', 'readline', 'readlines', 'hasNextLine', 'nextLine', 'nextInt', 'parseInt', 'valueOf', 'readLine', 'newline', 'popleft', 'isdigit', 'endswith', 'startswith']);   // words that only look joined
const wordsOfCode = line => require(path.join(books, 'site', 'fresh.js')).codeTokens(line).filter(t => /^[A-Za-z0-9_]+$/.test(t));
function runTogether(word, pieces) {
  if (pieces.has(word) || CODE_ONE_WORD.has(word)) return false;
  const can = [true];
  for (let i = 1; i <= word.length; i++) can[i] = [...pieces].some(p => p.length >= 2 && p.length <= i && can[i - p.length] && word.slice(i - p.length, i) === p);
  return can[word.length];
}
// a blank with code: true and uml: true is a line of a class box: a minus sign of any kind is the keyboard's, then as code
const pageUml = s => pageCode(UML.plain(s));
const formOf = f => f.bool ? t => GATES.typed(f, t) : f.v4 || f.v6 ? t => /\//.test(t) ? t : NETWORK.typed(f, t) : f.exact ? pageExact : f.code ? (f.uml ? pageUml : pageCode) : pageText;
const pageItem = s => typeof s === 'string' && s !== '' && !/[\s,;\u2212]/.test(s);
const sqlBlanks = [];   // { at, f, want }: want is the second answer to a fresh question
function field(where, f, guessOk) {
  count.blanks++;
  words(where + ' label', f.l);
  if (f.u) words(where + ' unit', f.u);
  if (f.d) words(where + ' shown answer', f.d);
  if (f.guess && !guessOk) fail(where + ': a guess where marks are given');
  if (f.k === 'num') {
    if (typeof f.a !== 'number') fail(where + ': the answer is not a number');
    if (String(f.a).length > 8) fail(where + ': the answer ' + f.a + ' has more than 8 characters. Every number box has one width, and a longer answer would not show whole');
    if ((f.lo != null || f.hi != null) && !(f.lo <= f.a && f.a <= f.hi)) fail(where + ': the answer ' + f.a + ' is outside ' + f.lo + ' to ' + f.hi);
    if (f.also && (f.lo == null || !f.d || !Array.isArray(f.also) || f.also.some(r => !(Array.isArray(r) && r.length === 2 && r[0] <= r[1] && (r[1] < f.lo || r[0] > f.hi))))) fail(where + ': the other runs of right answers need a first run, words for the answer, and no overlap');
    const runs = f.lo != null ? [[f.lo, f.hi]].concat(f.also || []) : [[f.a, f.a]];
    if (f.about != null && (f.about !== true || f.lo == null || f.step)) fail(where + ': about is true or left out, and it stands on a range that has no step');
    if (runs.some(r => r[0] < r[1]) && !f.step && !f.about) fail(where + ': a range of right numbers says its step (1 where things are counted), or that it is an estimate ("about")');
    if (f.step != null) {
      const on = v => Math.abs(v / f.step - Math.round(v / f.step)) < 1e-6;
      if (!(f.step > 0)) fail(where + ': the step is a number above 0');
      if (!on(f.a) || runs.some(r => !on(r[0]) || !on(r[1]))) fail(where + ': the answer, or an end of its range, is not on the step ' + f.step);
      if ((f.step === 1) === !!f.stepsay) fail(where + ': a step other than 1 needs words for a number between two steps (stepsay), and the step 1 has its own');
      if (f.stepsay) words(where + ' step', f.stepsay);
      count.steps++;
    }
  } else if (f.k === 'pick') {
    count.picks++;
    if (!Array.isArray(f.o) || f.o.length < 2) fail(where + ': a choice needs two options or more');
    f.o.forEach(o => words(where + ' option', o));
    // a browser shows an option as plain text, so a backtick would show as a backtick
    f.o.forEach(o => { if (/`/.test(o)) fail(where + ': the option ' + JSON.stringify(o) + ' holds a backtick, and an option cannot show code'); });
    if (new Set(f.o).size !== f.o.length) fail(where + ': an option is there twice');
    if (!Array.isArray(f.a) || !f.a.length || f.a.some(i => !(i >= 0 && i < f.o.length))) fail(where + ': the answer is not one of the options');
    // the right option must not be the only long one: it would give the answer away
    const len = f.o.map(o => o.length), others = len.filter((n, i) => !f.a.includes(i));
    if (f.o.length >= 3 && others.length && Math.min(...f.a.map(i => len[i])) >= 12 && Math.min(...f.a.map(i => len[i])) > 1.3 * Math.max(...others)) fail(where + ': the right option stands out as the longest: ' + JSON.stringify(f.o));
  } else if (f.k === 'text') {
    if (!Array.isArray(f.a) || !f.a.length) fail(where + ': no answer');
    const form = formOf(f);
    if (f.exact != null && f.exact !== true) fail(where + ': exact is true or left out');
    if (f.code != null && f.code !== true) fail(where + ': code is true or left out');
    if (f.code && f.exact) fail(where + ': a blank is exact or code, not both');
    if (f.code && !f.d) fail(where + ': a line of code needs words for its answer, with the spaces that the page does not keep');
    if (f.code) (f.t || []).forEach(t => { if (form(t.v) !== t.v) fail(where + ': the page could never match the trap "' + t.v + '". Store it as "' + form(t.v) + '"'); });
    if (f.code) {
      const pieces = new Set(CODE_WORDS.concat(wordsOfCode(f.d)));
      f.a.concat((f.t || []).map(t => t.v)).forEach(line => wordsOfCode(line).forEach(w => {
        if (runTogether(w, pieces)) fail(where + ': in the line "' + line + '" the words of "' + w + '" run together. A space between two words counts, so store them apart. If it is one word, add it to CODE_ONE_WORD in this script');
      }));
    }
    if (f.uml != null && f.uml !== true) fail(where + ': uml is true or left out');
    if (f.uml) {   // a line of a class box, typed
      count.umlLines++;
      if (!f.code) fail(where + ': a line of a class box is compared as code, so it needs code: true');
      if (f.w !== 'line') fail(where + ': every line of a class box is typed into a box of one width, w: "line", so that the width says nothing about the line');
      f.a.concat([f.d]).forEach(a => { if (!UML.parse(a)) fail(where + ': "' + a + '" is taken as a right answer, and site/uml.js does not read it as a line of a class box'); });
    }
    if (f.bool) expression(where, f);
    if (f.v4 != null || f.v6 != null) { const bad = addressFault(f); if (bad) fail(where + ': ' + bad); count.typedAddresses++; }
    if (f.w != null && f.w !== 'long' && f.w !== 'wide' && f.w !== 'line') fail(where + ': w is long, wide, line or left out');
    if (f.w === 'line' && !f.uml) fail(where + ': the width "line" is for a line of a class box');
    f.a.forEach(a => { words(where + ' answer', a, true); if (form(a) !== a) fail(where + ': the page could never match the answer "' + a + '". Store it as "' + form(a) + '"'); });
    if (f.exact && !f.a.some(a => pageText(a) !== a)) fail(where + ': exact is set, but no answer has a capital letter or a space');
  } else if (f.k === 'seq') {
    if (!Array.isArray(f.a) || !f.a.length || f.a.some(a => !pageItem(a))) fail(where + ': the answer is not a row of items that the page can match');
    if (f.set != null && f.set !== true) fail(where + ': set is true or left out');
    if (f.nest != null) { const bad = nestFault(f); if (bad) fail(where + ': ' + bad); count.boxFields++; }
    if (f.bits != null && ((f.bits !== true && f.bits !== 'cells') || f.set || f.or || ![2, 4, 8, 16].includes(f.a.length) || [f.a].concat((f.t || []).map(t => t.v)).some(row => row.some(x => x !== '0' && x !== '1')))) fail(where + ': bits is for a column of a truth table (true) or a row of a map ("cells"): 2, 4, 8 or 16 digits, each 0 or 1, in their order');
    if (f.or) {
      if (!Array.isArray(f.or) || !f.or.length || f.set || !f.d) fail(where + ': the other right rows need words for the answer that say when each is right, and a row whose order counts');
      f.or.forEach(row => { if (!Array.isArray(row) || !row.length || row.some(x => !pageItem(x)) || same(row.map(norm), f.a.map(norm))) fail(where + ': the other right row ' + JSON.stringify(row) + ' is the first one again, or the page could never match it'); });
      count.rows += f.or.length;
    }
  } else if (f.k === 'own') {
    count.owns++;
    if (typeof SIMS[f.sim] !== 'function') fail(where + ': site/sims.js has no "' + f.sim + '"');
    if (!Array.isArray(f.a) || f.a.length !== f.n) fail(where + ': the example is not a row of ' + f.n);
    const out = SIMS[f.sim](f.a.map(Number));
    Object.keys(f.want).forEach(k => { if (out[k] !== f.want[k]) fail(where + ': the example ' + f.a.join(', ') + ' gives ' + k + ' = ' + out[k] + ', not ' + f.want[k]); });
    (f.tell.match(/\{(\w+)\}/g) || []).forEach(m => { if (!(m.slice(1, -1) in out)) fail(where + ': "' + f.sim + '" gives no ' + m); });
    words(where + ' tell', f.tell);
  } else if (f.k === 'sql') {   // run at the end of this script: SQLite starts in its own time
    const bad = SQLCHECK.fault(f);
    if (bad) fail(where + ': ' + bad);
    f.lines.forEach(l => words(where + ' model', l, true));
    (f.bad || []).forEach(b => { if (b[2]) words(where + ' hint', b[2]); });
    (f.tries || []).forEach(t => words(where + ' row', t[2]));
    sqlBlanks.push({ at: where, f });
  } else fail(where + ': a blank of kind "' + f.k + '"');
  if ((f.prog != null) !== (f.in != null)) fail(where + ': a gap of a program has its name (prog) and the language of each right form (in)');
  if (f.prog != null) {
    const letters = f.k === 'text' && typeof f.in === 'string' ? f.in.split('') : f.k === 'num' && f.step === 1 || f.k === 'num' && f.lo === f.hi ? Object.values(f.in) : null;
    if (!letters || letters.some(x => !'pjb'.includes(x)) || letters.length !== (f.k === 'text' ? f.a.length : [[f.lo, f.hi]].concat(f.also || []).reduce((n, r) => n + r[1] - r[0] + 1, 0))) fail(where + ': "in" has one letter for each right form: p, j or b');
    if (f.k === 'num' && Object.keys(f.in).some(v => !((f.lo <= +v && +v <= f.hi) || (f.also || []).some(r => r[0] <= +v && +v <= r[1])))) fail(where + ': "in" names a number that is not right');
    if (!letters.some(x => x !== 'j') || !letters.some(x => x !== 'p')) fail(where + ': a gap of a program needs a right form in each language');
    if ((f.k === 'text' ? letters[0] : f.in[String(f.a)]) === 'j') fail(where + ': the first right form of a gap is Python, or right in both');
    if (f.mix) { if (!same(Object.keys(f.mix).sort(), ['j', 'p'])) fail(where + ': mix has a sentence for p and one for j'); words(where + ' mix', f.mix.p); words(where + ' mix', f.mix.j); }
  }
  (f.t || []).forEach((t, i) => {
    count.traps++;
    words(where + ' trap ' + i, t.say);
    if (f.k === 'num' && (t.v === f.a || (f.lo != null && f.lo <= t.v && t.v <= f.hi) || (f.also || []).some(r => r[0] <= t.v && t.v <= r[1]))) fail(where + ': the trap ' + t.v + ' is a right answer');
    if (f.k === 'pick' && (f.a.includes(t.v) || !(t.v >= 0 && t.v < f.o.length))) fail(where + ': the trap ' + t.v + ' is not a wrong option');
    if (f.k === 'text' && (f.a.includes(t.v) || formOf(f)(t.v) !== t.v)) fail(where + ': the trap "' + t.v + '" is a right answer, or the page could never match it');
    if (f.k === 'seq' && (!Array.isArray(t.v) || t.v.some(x => !pageItem(x)) || [f.a].concat(f.or || []).some(row => same(t.v.map(norm), row.map(norm))) || (f.set && same(t.v.map(norm).sort(), f.a.map(norm).sort())))) fail(where + ': the trap ' + JSON.stringify(t.v) + ' is the right answer, or the page could never match it');
    if (f.k === 'num' && typeof t.v !== 'number') fail(where + ': the trap ' + JSON.stringify(t.v) + ' is not a number');
    if (f.k === 'own') fail(where + ': a row of the learner\'s own takes no traps');
  });
}
function block(where, b) {
  if (b.cap) words(where + ' caption', b.cap);
  if (b.t === 'p') words(where, b.x);
  else if (b.t === 'grid') { if (!b.rows.length || b.rows.some(r => r.length !== b.rows[0].length || /[^#.]/.test(r))) fail(where + ': a grid that is not a rectangle of # and .'); }
  else if (b.t === 'table') { b.head.forEach(h => h && words(where + ' head', h)); b.rows.forEach(r => { if (r.length !== b.head.length) fail(where + ': a row of ' + r.length + ' cells under ' + b.head.length + ' heads'); r.forEach(c => c && c.split('\n').forEach(line => words(where + ' cell', line))); }); }
  else if (b.t === 'code') { if (!['python', 'java', 'text', 'file', 'sql'].includes(b.lang)) fail(where + ': code in "' + b.lang + '"'); b.lines.forEach(l => words(where + ' code', l, true)); (b.mark || []).forEach(n => { if (!(n >= 1 && n <= b.lines.length)) fail(where + ': a marked line that is not there'); }); }
  else if (b.t === 'ul') b.items.forEach(x => words(where + ' item', x));
  else if (b.t === 'uml') umlBlock(where, b);
  else if (b.t === 'gates') logicBlock(where, b);
  else if (b.t === 'network') networkBlock(where, b);
  else if (b.t === 'adt') adtBlock(where, b);
  else if (b.t === 'nn') nnBlock(where, b);
  else if (b.t === 'db') dbBlock(where, b);
  else if (b.t === 'ml') mlBlock(where, b);
  else fail(where + ': a block of kind "' + b.t + '"');
}
// a typed expression of logic: judged by its truth table, so the answers and the traps are tried as the page tries them
function expression(where, f) {
  const b = f.bool, allowed = ['vars', 'most', 'only'];
  count.expressions++;
  if (f.code || f.exact || f.uml) fail(where + ': an expression is bool and nothing else');
  if (Object.keys(b).some(k => !allowed.includes(k)) || !/^[A-Z]{1,4}$/.test(b.vars)) fail(where + ': bool takes vars (one to four letters), most and only');
  if (b.most != null && !(Number.isInteger(b.most) && b.most >= 0)) fail(where + ': most is a whole number of gates');
  if (b.only && (!Array.isArray(b.only) || !b.only.length)) fail(where + ': only is a list of gates');
  if (f.w !== 'wide') fail(where + ': every expression is typed into a box of one width, w: "wide", so that the width says nothing about it');
  f.a.forEach(a => { const said = GATES.judgeTyped(f, a); if (!said.ok) fail(where + ': the page would turn down its own answer "' + a + '": ' + said.hint); });
  (f.t || []).forEach(t => {
    let read = true;
    try { GATES.read(t.v, b.vars.split('')); } catch (e) { read = false; }
    if (!read || GATES.same(t.v, f.a[0], b.vars)) fail(where + ': the trap "' + t.v + '" cannot be read, or it is right in every row');
    if (f.t.some(u => u !== t && GATES.same(u.v, t.v, b.vars))) fail(where + ': the trap "' + t.v + '" has the same truth table as another one, so one of them would never show');
  });
}
// a blank for an address of a network, judged by site/network.js: what is wrong with it, or nothing. The addresses are those
// that stand for nobody: the ones set aside for examples, and the private ones
const NOBODY4 = ['10.0.0.0/8', '172.16.0.0/12', '192.168.0.0/16', '192.0.2.0/24', '198.51.100.0/24', '203.0.113.0/24', '127.0.0.0/8', '169.254.0.0/16'];
const nobody6 = g => (g[0] === 0x2001 && g[1] === 0xdb8) || (g[0] & 0xffc0) === 0xfe80 || (g[0] & 0xfe00) === 0xfc00 || g.slice(0, 7).every(x => x === 0) && g[7] < 2;
function addressFault(f) {
  const only = Object.keys(f).find(k => !['k', 'l', 'a', 'd', 't', 'u', 'v4', 'v6', 'guess', 'box'].includes(k));
  if (f.k !== 'text' || only || (f.v4 != null) === (f.v6 != null)) return 'a blank for an address is a text with v4 or v6, and it takes no ' + (only || 'second version');
  if (f.v6 != null && ![true, 'short', 'full'].includes(f.v6)) return 'v6 is true, "short" or "full"';
  const o = f.v4, inside = (a, nets) => { const v = NETWORK.net4(a + '/32')[0]; return nets.some(n => NETWORK.net4(n)[0] <= v && v <= NETWORK.net4(n)[1]); };
  if (!Array.isArray(f.a) || f.a.length !== 1) return 'one address is stored as the answer, and the page finds its other forms';
  try {
    if (f.v6 ? !nobody6(NETWORK.read6(f.a[0])) : !inside(f.a[0], NOBODY4)) return 'the address ' + f.a[0] + ' may belong to somebody. Take one that is set aside for examples, or a private one';
    if (f.v4 && o !== true) {
      if (typeof o !== 'object' || Object.keys(o).some(k => !['in', 'host', 'not'].includes(k)) || !o.in) return 'v4 is true, or it takes in (a network, or a list of them), host and not';
      const nets = [].concat(o.in), ends = nets.map(NETWORK.net4).sort((x, y) => x[0] - y[0]);
      if (ends.some((r, i) => i && r[0] <= ends[i - 1][1])) return 'two of the networks hold the same addresses';
      if (nets.some(n => !inside(n.split('/')[0], NOBODY4))) return 'a network that may belong to somebody';
      if (o.host != null && o.host !== true) return 'host is true or left out';
      if (o.host && ends.some(r => r[1] - r[0] < 3)) return 'a network of ' + (ends[0][1] - ends[0][0] + 1) + ' addresses has none for a device';
      if (!f.d) return 'more than one address is right, so the answer needs words that say which (d)';
      const free = Object.assign({}, f, { v4: Object.assign({}, o, { not: [] }) });
      if (o.not && (!Array.isArray(o.not) || !o.not.length || o.not.some(a => NETWORK.typed(f, a) !== a || !NETWORK.judgeTyped(free, a).ok))) return 'not is a list of addresses that would else be right';
    }
    const said = NETWORK.judgeTyped(f, f.a[0]);
    if (!said.ok) return 'the page would turn down its own answer ' + f.a[0] + ': ' + said.hint;
    for (const t of f.t || []) if (NETWORK.caught(f, t) === null) return 'the hint of the trap ' + t.v + ' would never show: it is a right answer, or another hint comes first';
  } catch (e) { return e.message; }
  return '';
}
// a blank for letterboxes to choose, judged by site/network.js: what is wrong with it, or nothing
count.boxFields = 0;
function nestFault(f) {
  const it = f.nest, only = it && Object.keys(it).find(k => !['p', 'n', 'high', 'first', 'parts', 'cell'].includes(k));
  if (!it || it.p !== 'nest' || only) return 'the nest of a blank takes p: "nest", n, high, first, parts and cell, and no ' + (only || 'other kind');
  if (!f.set || f.or || f.bits || !f.d) return 'letterboxes are a row whose order does not count (set), with words for the answer (d)';
  try { NETWORK.check({ t: 'network', items: [it] }); } catch (e) { return e.message; }
  if (new Set(f.a).size !== f.a.length || f.a.length === it.n) return 'a box stands twice in the answer, or every box is right';
  for (const text of [f.a.join(', '), f.d]) { const said = NETWORK.judgeChosen(f, text); if (!said.ok) return 'the page would turn down its own answer "' + text + '": ' + said.hint; }
  for (const t of f.t || []) if (!Array.isArray(t.v) || NETWORK.judgeChosen(f, t.v.join(' ')).hint !== t.say) return 'the hint of the trap ' + [].concat(t.v).join(' ') + ' would never show: it is right, or another hint comes first';
  return '';
}
// a block of circuits, gates, truth tables, Karnaugh maps or human gates: one that site/gates.js can draw, with a name
// and with its content in sentences for a reader who cannot see it. A truth table is a table, and is read as one
function logicBlock(where, b) {
  try { GATES.check(b); } catch (e) { fail(where + ': ' + e.message); }
  b.items.forEach((it, i) => {
    const at = where + ', picture ' + (i + 1);
    if (it.cap) words(at + ' label', it.cap);
    words(at + ' name', GATES.label(it));
    GATES.inWords(it).forEach(line => words(at + ' in words', line));
    if (it.p !== 'truth' && !GATES.inWords(it).length) fail(at + ': the picture is not said in words');
    Object.keys(it.words || {}).forEach(w => words(at + ' words', it.words[w]));
    count.logicPictures++;
  });
  count.logicBlocks++;
}
// a block of maps, ladders of messages, labels, bits or letterboxes: one that site/network.js can draw, with a name and with
// its content in sentences for a reader who cannot see it
function networkPicture(at, it) {
  try { NETWORK.check({ t: 'network', items: [it] }); } catch (e) { fail(at + ': ' + e.message); }
  if (it.cap) words(at + ' label', it.cap);
  words(at + ' name', NETWORK.label(it));
  if (!NETWORK.inWords(it).length) fail(at + ': the picture is not said in words');
  NETWORK.inWords(it).forEach(line => words(at + ' in words', line));
}
function networkBlock(where, b) {
  if (!Array.isArray(b.items) || !b.items.length) fail(where + ': a block of networks without items');
  b.items.forEach((it, i) => { networkPicture(where + ', picture ' + (i + 1), it); count.networkPictures++; });
  count.networkBlocks++;
}
// a block of lists, arrays, trees, hash tables or circles: one that site/adt.js can draw, with a name and with its content in
// sentences for a reader who cannot see it
function adtPicture(at, it) {
  try { ADT.check({ t: 'adt', items: [it] }); } catch (e) { fail(at + ': ' + e.message); }
  if (it.cap) words(at + ' label', it.cap);
  words(at + ' name', ADT.label(it));
  if (!ADT.inWords(it).length) fail(at + ': the picture is not said in words');
  ADT.inWords(it).forEach(line => words(at + ' in words', line));
}
function adtBlock(where, b) {
  if (!Array.isArray(b.items) || !b.items.length) fail(where + ': a block of lists and trees without items');
  b.items.forEach((it, i) => { adtPicture(where + ', picture ' + (i + 1), it); count.adtPictures++; });
  count.adtBlocks++;
}
// a block of neurons, networks, sheets with a window or trays: one that site/neurons.js can draw, with a name and with its
// content in sentences for a reader who cannot see it
function nnPicture(at, it) {
  try { NEURONS.check({ t: 'nn', items: [it] }); } catch (e) { fail(at + ': ' + e.message); }
  if (it.cap) words(at + ' label', it.cap);
  words(at + ' name', NEURONS.label(it));
  if (!NEURONS.inWords(it).length) fail(at + ': the picture is not said in words');
  NEURONS.inWords(it).forEach(line => words(at + ' in words', line));
}
function nnBlock(where, b) {
  if (!Array.isArray(b.items) || !b.items.length) fail(where + ': a block of neurons and sheets without items');
  b.items.forEach((it, i) => { nnPicture(where + ', picture ' + (i + 1), it); count.nnPictures++; });
  count.nnBlocks++;
}
// a block of tables, schemas, joins or diagrams of entities: one that site/tables.js can draw. A table and a schema are text of
// the page, and the other kinds have a name and sentences for a reader who cannot see them
function dbPicture(at, it) {
  try { TABLES.check({ t: 'db', items: [it] }); } catch (e) { fail(at + ': ' + e.message); }
  if (it.cap) words(at + ' label', it.cap);
  if (it.p === 'table' || it.p === 'rel') return;
  words(at + ' name', TABLES.label(it));
  if (!TABLES.inWords(it).length) fail(at + ': the picture is not said in words');
  TABLES.inWords(it).forEach(line => words(at + ' in words', line));
}
function dbBlock(where, b) {
  if (!Array.isArray(b.items) || !b.items.length) fail(where + ': a block of tables without items');
  b.items.forEach((it, i) => { dbPicture(where + ', picture ' + (i + 1), it); count.dbPictures++; });
  count.dbBlocks++;
}
// a block of drawings of machine learning: one that site/learning.js can draw. A matrix is a table of the page, and the other
// kinds have a name and sentences for a reader who cannot see them
function mlPicture(at, it) {
  try { LEARNING.check({ t: 'ml', items: [it] }); } catch (e) { fail(at + ': ' + e.message); }
  if (it.cap) words(at + ' label', it.cap);
  if (it.p === 'matrix') return;
  words(at + ' name', LEARNING.label(it));
  if (!LEARNING.inWords(it).length) fail(at + ': the picture is not said in words');
  LEARNING.inWords(it).forEach(line => words(at + ' in words', line));
}
function mlBlock(where, b) {
  if (!Array.isArray(b.items) || !b.items.length) fail(where + ': a block of drawings without items');
  b.items.forEach((it, i) => { mlPicture(where + ', picture ' + (i + 1), it); count.mlPictures++; });
  count.mlBlocks++;
}
// a block of class boxes, object boxes, names with their objects, single lines, or diagrams of several classes: one
// that site/uml.js can draw, with a name for a screen reader, and the arrows or the lines between boxes in sentences
function umlBlock(where, b) {
  let n;
  try { n = UML.check(b); } catch (e) { fail(where + ': ' + e.message); }
  b.items.forEach((it, i) => {
    const at = where + ', picture ' + (i + 1);
    if (it.cap) words(at + ' label', it.cap);
    words(at + ' name', UML.label(it));
    UML.inWords(it).forEach(line => words(at + ' in words', line));
    if (it.k === 'names' && UML.inWords(it).length !== it.names.length) fail(at + ': the arrows are not said in words, one sentence for each name');
    if (it.k === 'diagram' && UML.inWords(it).length !== it.rows.length + (it.links || []).filter(l => l.draw !== 'none').length) fail(at + ': the diagram is not said in words, one sentence for each row and one for each line that is drawn');
  });
  count.umlBlocks++;
  ['classes', 'objects', 'names', 'lines', 'diagrams'].forEach(k => { count[k] += n[k]; });
}
// one item: its parts add up to "marks" (when given), and each part can earn all of its marks
function item(where, it, marks, set) {
  let sum = 0;
  it.parts.forEach((p, pi) => {
    const at = where + ', part ' + (p.p || pi + 1);
    words(at, p.say);
    if (p.why) words(at + ' working', p.why);
    if (p.rule) words(at + ' rule', p.rule);
    (p.show || []).forEach((b, i) => block(at + ' shown ' + (i + 1), b));
    if (!Number.isInteger(p.m) || p.m < 0) fail(at + ': marks ' + p.m);
    if (!p.mk.length) fail(at + ': nothing to mark');
    if (p.mk.length < p.m) fail(at + ': ' + p.mk.length + ' things to mark for ' + p.m + ' marks');
    let seenPoint = false;
    // typed SQL: all marks of its part share the one box in the first of them, and the others are the clauses of the model
    const sql = p.mk.some(mk => (mk.f || []).some(f => f.k === 'sql'));
    if (sql && p.mk.some((mk, mi) => mk.by !== (p.mk.length > 1 || mk.pt ? 0 : undefined) || (p.mk.length > 1 && !mk.pt) || (mk.f || []).length !== (mi ? 0 : 1))) fail(at + ': a part with SQL has one box, in its first mark, and a clause of the model for every mark, each with by: 0');
    if (!sql && p.mk.some(mk => mk.by != null)) fail(at + ': "by" is for the marks of typed SQL');
    p.mk.forEach((mk, mi) => {
      const mat = at + ', mark ' + (mi + 1);
      if (!(mk.f && mk.f.length) && !mk.pt) fail(mat + ': neither a blank nor a point');
      if (mk.pt) { count.points++; words(mat + ' point', mk.pt); }
      if (!(mk.f && mk.f.length)) seenPoint = true;
      else if (seenPoint) fail(mat + ': a blank after a point that has no blank. Blanks come first in a part');
      if (mk.why) words(mat + ' working', mk.why);
      (mk.f || []).forEach((f, fi) => field(mat + ', blank ' + (fi + 1), f, p.m === 0));
      if (set) {
        if (!Array.isArray(mk.src) || !mk.src.length || mk.src.some(c => !set.flats.includes(c))) fail(mat + ': it does not say which unit of the ' + (set.whole ? 'block' : 'level') + ' it came from');
      } else if (mk.src) fail(mat + ': only a problem set says where a mark came from');
    });
    sum += p.m;
  });
  // Gaps of one program are in one language. A question with two gaps or more that take both languages says so of each: the gap
  // belongs to a program (prog), or it stands alone (alone), such as one line for each of three sentences
  const gaps = [].concat(...it.parts.map(p => [].concat(...p.mk.map(mk => mk.f || [])))), names = {};
  gaps.forEach(f => { if (f.prog != null) (names[f.prog] = names[f.prog] || []).push(f); });
  Object.keys(names).forEach(n => { count.progs++; if (names[n].length < 2) fail(where + ': the program "' + n + '" has one gap only, so there is nothing to keep in one language'); });
  const both = gaps.filter(f => f.prog != null || (/Python/.test(f.d || '') && /Java/.test(f.d || '')));
  gaps.forEach(f => { if (f.alone != null && (f.alone !== true || f.prog != null)) fail(where + ': alone is true or left out, and a gap of a program does not stand alone'); });
  if (both.length > 1) both.forEach(f => { if (f.prog == null && !f.alone) fail(where + ', "' + f.l + '": it takes Python and Java, as another gap of this question does. Say that they belong to one program (prog and in), or that each stands alone (alone: true)'); });
  if (marks != null && sum !== marks) fail(where + ': the parts carry ' + sum + ' marks, not ' + marks);
  return sum;
}
const small = (where, list, must) => { if (!Array.isArray(list)) { if (must) fail(where + ': missing'); return; } if (list.length) item(where, { parts: list }, 0); };

// ---------- 1. the places: every address of the estate, and what the box on the landing page makes of it ----------
{
  const units = flats.map(f => f.code), sets = Object.keys(floors), all = units.concat(sets), count = { addresses: 0, forms: 0, closed: 0, sentences: 0 };
  if (!same(Object.keys(places.units).sort(), [...units].sort())) fail('blueprint/places.json places other units than blueprint/flats.json has');
  if (!same(Object.keys(places.problems).sort(), [...sets].sort())) fail('blueprint/places.json places other problem sets than blueprint/floors.json has levels');
  const houses = places.blocks.concat([places.playground]);
  sets.forEach(sec => { const n = houses.filter(b => b.levels.includes(sec)).length; if (n !== 1) fail('blueprint/places.json: ' + sec + ' belongs to ' + n + ' blocks'); });
  const two = n => String(n).padStart(2, '0'), doorOf = Object.fromEntries(flats.map(f => [f.code, f.door]));
  sets.forEach(sec => { doorOf[sec] = sec.split('.')[0] + '-' + two(sec.split('.')[1]); });
  // one thing that a learner types, with the block that is open on the page (or 0). Two units may share an address: then the box asks which one
  const opens = (text, open, code) => {
    const r = P.find(text, open), at = 'the box, "' + text + '"' + (open ? ' with Blk ' + open + ' open' : ''), sharing = all.filter(c => same(places.units[c] || places.problems[c], places.units[code] || places.problems[code]));
    count.forms++;
    if (r.go) { if (r.go !== code || !P.isOpen(code)) fail(at + ': it opens ' + r.go + ', not ' + code); return; }
    words(at, r.say.split(P.name(code)).join('the unit'));   // the title is the blueprint's
    if (r.from) { if (!r.from.includes(code) || (open !== null && sharing.length < 2)) fail(at + ': it asks between ' + r.from.join(', ') + ', and it is ' + code); return; }
    count.closed++;
    if (P.isOpen(code) || !r.say.includes('has no answers on the site yet') || !r.say.includes(P.name(code))) fail(at + ': it says "' + r.say + '", and it is ' + code);
  };
  all.forEach(code => {
    const spot = places.units[code] || places.problems[code], b = P.building(code), isSet = sets.includes(code), sec = code.split('.').slice(0, 2).join('.');
    const forms = [code, code.toLowerCase(), ' ' + code + ' ', code.replace(/\./g, ''), code.replace(/\./g, '-'), doorOf[code], doorOf[code].toLowerCase(), doorOf[code].replace(/-/g, ' ')];
    let here = [];   // what opens it in the block that is open
    count.addresses++;
    if (spot.playground) {
      if (b !== index.places.playground || P.address(code) !== (isSet ? 'Playground' : 'Playground ' + spot.playground)) fail(code + ': its address is ' + P.address(code));
      if (isSet) forms.push('Playground problems', 'playground problem set'); else forms.push('Playground ' + spot.playground, 'playground' + spot.playground, 'the playground ' + spot.playground);
    } else {
      const door = '#' + two(spot.level) + '-' + two(spot.flat), no = spot.block;
      if (b.no !== no || P.address(code) !== 'Blk ' + no + ' ' + door || P.plate(code) !== door) fail(code + ': its address is ' + P.address(code) + ' in ' + P.title(b));
      if (isSet ? spot.level !== b.problems : spot.level !== P.level(code) || b.levels[spot.level - 1] !== sec) fail(code + ': it stands on Level ' + spot.level + ', which is not its level');
      forms.push('Blk ' + no + ' ' + door, 'blk' + no + door, 'Block ' + no + ' ' + door, no + ' ' + door, no + '-' + two(spot.level) + two(spot.flat), no + '-' + two(spot.level) + '-' + two(spot.flat), no + '-' + spot.level + '-' + spot.flat, no + two(spot.level) + two(spot.flat), door + ' Blk ' + no, 'Blk ' + no + ' ' + door.replace('-', '\u2013'));
      here = [door, door.slice(1), two(spot.level) + two(spot.flat), spot.level + '-' + spot.flat];
    }
    forms.forEach(t => { opens(t, 0, code); opens(t, 1, code); });
    here.forEach(t => { opens(t, spot.block, code); opens(t, null, code); });
  });
  ['', '  ', 'hello', 'A5', 'A1.9', 'A1.3.99', 'B2-0409', 'A1', 'B1', 'B3', 'Blk 1', 'Blk 9', 'Block 12 #01-01', 'Blk 1 #03-99', 'Blk 1 #09-01', '#09-09', 'playground', 'Playground 9', '1-2-3-4', '#', '-', 'Blk', '<b>', 'a'.repeat(40)].forEach(t => {
    const r = P.find(t, 0);
    count.sentences++;
    if (r.go || !r.say || !/[.?]$/.test(r.say)) fail('the box, "' + t + '": it answers ' + JSON.stringify(r));
    words('the box, "' + t + '"', r.say);
  });
  console.log(`site/places.js gives ${count.addresses} addresses as blueprint/places.json has them, and the box on the landing page reads them in ${count.forms} trials (${count.closed} of units that are not open) and answers ${count.sentences} other words with a sentence`);
}

// ---------- the booklets: what the index says of each PDF, and the landing page ----------
const editions = read('booklets/editions.json').editions, landingPage = fs.readFileSync(path.join(books, 'index.html'), 'utf8');
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const inWords = iso => { const [y, m, d] = iso.split('-').map(Number); return d + ' ' + MONTHS[m - 1] + ' ' + y; };
const bookletOf = code => { const sec = P.section(code), b = P.building(code); return b.no ? ['blk-' + b.no + '-level-' + (P.isSet(code) ? b.problems : P.level(code)), 'Blk ' + b.no + ', Level ' + (P.isSet(code) ? b.problems + ': Problems' : P.levelName(sec).slice(6))] : ['playground', 'The playground']; };
for (const [name, b] of Object.entries(index.booklets)) {
  if (b.file !== 'booklets/same-same-but-different-' + name + '.pdf') fail('the index names the file ' + b.file + ' for the booklet ' + name);
  if (!fs.existsSync(path.join(books, b.file))) fail('the index names ' + b.file + ', and there is no such file');
  if (editions[name] !== b.date) fail(b.file + ' has the date ' + b.date + ' in the index and ' + editions[name] + ' in booklets/editions.json');
  const inside = index.open.map(o => o.code).filter(c => b.units.includes(P.section(c))).concat(b.problems);
  if (!inside.length || b.units.some(sec => !inside.some(c => !P.isSet(c) && P.section(c) === sec)) || b.problems.some(c => !P.openSet(c))) fail(b.file + ': it holds ' + JSON.stringify(b.units.concat(b.problems)) + ', and not all of it is open');
  inside.forEach(c => { if (bookletOf(c)[0] !== name) fail(b.file + ': ' + c + ' belongs in ' + bookletOf(c)[0]); });
  const line = new RegExp('<a href="' + b.file.replace(/[.]/g, '\\.') + '">([^<]*)</a>: (\\d+) pages, (\\d+ [A-Z][a-z]+ \\d{4})').exec(landingPage), label = bookletOf(inside[0])[1];
  if (!line) fail('the landing page does not list ' + b.file + ' with its pages and its date');
  if (line[1] !== label) fail('the landing page calls ' + b.file + ' "' + line[1] + '", and its place is "' + label + '"');
  if (+line[2] !== b.pages || line[3] !== inWords(b.date)) fail('the landing page gives ' + b.file + ' ' + line[2] + ' pages and ' + line[3] + ', and the index ' + b.pages + ' and ' + inWords(b.date));
}
function inBooklet(where, d) {
  const its = Object.values(index.booklets).filter(b => P.isSet(d.code) ? b.problems.includes(d.code) : b.units.includes(P.section(d.code)));
  if (its.length !== 1) fail(where + ': it is in ' + its.length + ' booklets of the index');
  if (d.at[1] > its[0].pages) fail(where + ': page ' + d.at[1] + ' of a booklet of ' + its[0].pages + ' pages');
}
// "All 112 units of the course are here, with 25 problem sets", or "95 of the 112 units of the course are here, with 21 problem sets"
const scope = /<p class="scope">(?:(\d+) of the|All) (\d+) units of the course are here, with (\d+) problem sets/.exec(landingPage), ready = [index.open.length, index.flats.length, (index.parties || []).length];
if (!scope || !same([+(scope[1] || scope[2]), +scope[2], +scope[3]], ready)) fail('the landing page says "' + (scope ? scope[0].replace(/<[^>]*>/, '') : 'nothing') + '" of what is ready, and ' + ready[0] + ' of ' + ready[1] + ' units and ' + ready[2] + ' problem sets are open');

// ---------- 2. the units ----------
for (const o of index.open) {
  const file = o.door.toLowerCase();
  const d = read('site/data/' + file + '.json'), map = read('blueprint/maps/' + file + '.json'), f = flats.find(x => x.code === o.code);
  const at = o.code;
  if (!f || f.door !== o.door) fail(at + ': not a unit of the blueprint');
  if (d.v !== 1 || d.kind !== 'flat') fail(at + ': not the data of a unit, version 1');
  for (const [k, v] of [['code', map.code], ['door', map.door], ['title', map.title], ['level', map.level], ['pages', map.pages], ['goals', map.goals], ['can', map.can], ['block', f.block], ['floor', f.floor], ['flat', f.flat]])
    if (!same(d[k], v)) fail(at + ': ' + k + ' is ' + JSON.stringify(d[k]) + ', and the plan says ' + JSON.stringify(v));
  if (d.stairs.length !== map.questions.length) fail(at + ': ' + d.stairs.length + ' questions, and the plan has ' + map.questions.length);
  // where the unit stands in its booklet, counted as the foot of each page counts
  if (!Array.isArray(d.at) || d.at[1] - d.at[0] + 1 !== map.pages || !(d.at[0] >= 1)) fail(at + ': it stands on pages ' + JSON.stringify(d.at) + ', and the plan gives it ' + map.pages);
  inBooklet(at, d);
  let page = d.at[0];
  d.stairs.forEach((q, i) => {
    const m = map.questions[i], qat = at + ' question ' + m.q;
    const tag = m.tag || m.dial.split(':')[0];
    for (const [k, v] of [['q', m.q], ['land', m.landing], ['form', m.form], ['marks', m.marks], ['label', m.label], ['kiasu', m.kiasu], ['bug', m.bug]]) if (!same(q[k], v)) fail(qat + ': ' + k + ' is ' + JSON.stringify(q[k]) + ', and the plan says ' + JSON.stringify(v));
    if (q.tag != null && q.tag !== tag) fail(qat + ': the tag is "' + q.tag + '", and the plan says "' + tag + '"');
    if (q.keeps != null && q.keeps !== m.keeps) fail(qat + ': it keeps "' + q.keeps + '", and the plan says "' + m.keeps + '"');
    if (!formNames.includes(q.form)) fail(qat + ': no form is called ' + q.form);
    if (!(q.page >= page && q.page <= d.at[1])) fail(qat + ': page ' + q.page + ' is out of order');
    page = q.page;
    if (!q.can.length || q.can.some(c => !(c >= 0 && c < d.can.length))) fail(qat + ': it names no goal of the unit');
    // a question for one goal: every part is for it. A question for more: each part says which
    const partGoals = q.parts.map(p => p.can);
    if (partGoals.some(Boolean) ? partGoals.some(g => !Array.isArray(g) || !g.length) || !same([...new Set(partGoals.flat())].sort(), q.can) : q.can.length !== 1) fail(qat + ': its parts are for the goals ' + JSON.stringify(partGoals) + ', and the question is for ' + JSON.stringify(q.can));
    item(qat, q, m.marks);
  });
  d.can.forEach((c, i) => { if (!d.stairs.some(q => q.can.includes(i))) fail(at + ': no question is for the goal "' + c + '"'); });
  if (d.doors.length !== map.doors.length) fail(at + ': ' + d.doors.length + ' doors, and the plan has ' + map.doors.length);
  d.doors.forEach((x, i) => { const m = map.doors[i]; if (x.door !== m.door || x.form !== m.form || x.marks !== m.marks) fail(at + ' door ' + m.door + ': it differs from the plan'); item(at + ' door ' + m.door, x, m.marks); });
  if (d.letters.length !== map.letters.length) fail(at + ': ' + d.letters.length + ' letters, and the plan has ' + map.letters.length);
  d.letters.forEach((x, i) => { const m = map.letters[i]; if (x.from !== m.from || x.marks !== m.marks || !!x.hl !== !!m.hl) fail(at + ' letter from ' + m.from + ': it differs from the plan'); words(at + ' letter label', x.label); if (x.parts.length) item(at + ' letter from ' + m.from, x, m.marks); else if (m.marks) fail(at + ' letter from ' + m.from + ': marks and no answer'); });
  small(at + ' Agak-agak', d.agak, true); small(at + ' Your turn', d.turn, true); small(at + ' Down the chute', d.chute, true); small(at + ' Relak one corner', d.relak); small(at + ' the foot of the last page', d.bye);
  const sum = { stairs: map.questions.reduce((n, q) => n + q.marks, 0), doors: map.doors.reduce((n, x) => n + x.marks, 0), letters: map.letters.reduce((n, x) => n + x.marks, 0) };
  sum.flat = sum.stairs + sum.doors + sum.letters;
  if (!same(d.marks, sum)) fail(at + ': the marks ' + JSON.stringify(d.marks) + ' are not the plan\'s ' + JSON.stringify(sum));
  if (!same(o.marks, sum)) fail(at + ': index.json has other marks than the unit');
  const last = !flats.some(x => x.block === f.block && x.floor === f.floor && x.flat === f.flat + 1);
  const above = last && f.flat === 1 && flats.find(x => x.block === f.block && x.floor === f.floor + 1 && x.flat === 1);   // a level with one flat: the way goes up to the next level, because its problem set looks back at the whole block
  const nextWant = above ? above.code : last ? f.block + '.' + f.floor : f.block + '.' + f.floor + '.' + (f.flat + 1);   // the next unit of the level, or the problem set of the level after its last one
  if (d.next !== nextWant) fail(at + ': the next one is ' + d.next + ', not ' + nextWant);
  // a unit for SL and HL, with a unit for HL only after it: an SL learner goes on to the next unit of the level that is for both.
  // After the last one of these come the SL questions of the problem set, if the site has its page. A unit may be open while the
  // problem set of its level is not
  const after = flats.find(x => x.code === nextWant), reviewPlan = 'blueprint/parties/' + f.block.toLowerCase() + '-' + String(f.floor).padStart(2, '0') + '.json';
  const both = flats.filter(x => x.block === f.block && x.floor === f.floor && x.flat > f.flat && !x.hl).sort((a, b) => a.flat - b.flat)[0];
  const fork = !f.hl && after && after.hl && (both || (index.parties || []).some(p => p.code === f.block + '.' + f.floor));
  if (!!d.sl !== !!fork) fail(at + ': sl is ' + JSON.stringify(d.sl) + ', and the next unit is ' + (fork ? '' : 'not ') + 'for HL only');
  if (fork && both) { if (!same(d.sl, { code: both.code })) fail(at + ': sl is ' + JSON.stringify(d.sl) + ', and the next unit for both is ' + both.code); }
  else if (fork) {
    const review = read(reviewPlan), qs = review.questions.filter(q => q.sl).map(q => q.q);
    if (!same(d.sl, { code: review.code, from: qs[0], to: qs[qs.length - 1] })) fail(at + ': sl is ' + JSON.stringify(d.sl) + ', and the SL questions of the problem set are ' + qs.join(', '));
  }
  console.log(`${o.code} ${d.title}: ${d.stairs.length} questions, ${d.doors.length} doors, ${d.letters.length} letters, marks ${sum.stairs} + ${sum.doors} + ${sum.letters} = ${sum.flat}`);
}

// ---------- 3. the problem sets ----------
for (const p of (index.parties || [])) {
  const file = p.door.toLowerCase();
  const d = read('site/data/' + file + '.json'), plan = read('blueprint/parties/' + file + '.json');
  const at = 'problem set ' + p.code;
  const [pBlock, pFloor] = p.code.split('.');
  const ofFloor = flats.filter(f => f.code.startsWith(p.code + '.')).map(f => f.code);
  // a level with one unit mixes nothing: its set is the mixed review of the whole block, with a window for each level
  const whole = ofFloor.length === 1;
  const onFloor = whole ? flats.filter(f => f.block === pBlock).map(f => f.code) : ofFloor;
  if (d.v !== 1 || d.kind !== 'party') fail(at + ': not the data of a problem set, version 1');
  if (d.whole !== (whole ? true : undefined) || p.whole !== (whole ? true : undefined)) fail(at + ': whole is ' + JSON.stringify(d.whole) + ' in its data and ' + JSON.stringify(p.whole) + ' in the index, and the blueprint says ' + whole);
  if (!same(d.flats, onFloor) || !same(p.flats, onFloor)) fail(at + ': its units are not the units of the ' + (whole ? 'block' : 'level'));
  if (P.whole(p.code) !== (whole && !!P.building(p.code).no)) fail(at + ': site/places.js calls it ' + P.setName(p.code));
  onFloor.forEach(c => { if (!index.open.some(o => o.code === c)) fail(at + ': unit ' + c + ' is not open, so its window could never be visited'); });
  if (whole) {   // every level of the block has a mark that comes from that level alone, so that its window can go dark by itself
    const floorOf = c => c.split('.').slice(0, 2).join('.');
    [...new Set(onFloor.map(floorOf))].forEach(fl => {
      if (!d.questions.some(q => q.parts.some(part => part.mk.some(mk => mk.src.every(c => floorOf(c) === fl))))) fail(at + ': no mark comes from level ' + fl + ' alone');
    });
  }
  for (const [k, v] of [['code', plan.code], ['door', plan.door], ['title', plan.title], ['pages', plan.pages], ['time', plan.time], ['boxes', plan.box_totals]]) if (!same(d[k], v)) fail(at + ': ' + k + ' is ' + JSON.stringify(d[k]) + ', and the plan says ' + JSON.stringify(v));
  if (d.questions.length !== plan.questions.length) fail(at + ': ' + d.questions.length + ' questions, and the plan has ' + plan.questions.length);
  if (!Array.isArray(d.at) || d.at[1] - d.at[0] + 1 !== plan.pages || d.questions.some(q => !(q.page >= d.at[0] && q.page <= d.at[1]))) fail(at + ': it stands on pages ' + JSON.stringify(d.at) + ', and its questions on ' + d.questions.map(q => q.page).join(', '));
  inBooklet(at, d);
  // a zero with a stroke, where the letter O and the zero meet: the plan says so, for the print and for the site
  if (d.zero !== (plan.slashed_zero ? true : undefined)) fail(at + ': zero is ' + JSON.stringify(d.zero) + ', and the plan says slashed_zero ' + JSON.stringify(plan.slashed_zero));
  const total = { sl: 0, hl: 0 }, boxes = { sl: 0, hl: 0 };
  let nboxes = 0;
  d.questions.forEach((q, i) => {
    const m = plan.questions[i], qat = at + ' question ' + m.q;
    if (q.q !== m.q || q.form !== m.form || !same(q.from, m.from) || q.marks !== m.sl + m.hl || !!q.hl !== (m.sl === 0)) fail(qat + ': it differs from the plan');
    if (m.sl && m.hl) fail(qat + ': this script expects a question to be for SL or for HL, not both');
    item(qat, q, m.sl + m.hl, d);
    const src = new Set();
    let boxSum = 0, n = 0;
    q.parts.forEach(part => part.mk.forEach(mk => { mk.src.forEach(c => src.add(c)); (mk.f || []).forEach(f => { if (f.box) { if (f.k !== 'num') fail(qat + ': a thick box that is not a number'); boxSum += f.a; n++; } }); }));
    if (!same([...src].sort(), [...m.from].sort())) fail(qat + ': its marks come from ' + [...src].sort().join(', ') + ', and the plan says ' + m.from.join(', '));
    if (n !== m.boxes.sl + m.boxes.hl) fail(qat + ': ' + n + ' thick boxes, and the plan says ' + (m.boxes.sl + m.boxes.hl));
    total[q.hl ? 'hl' : 'sl'] += q.marks;
    boxes[q.hl ? 'hl' : 'sl'] += boxSum;
    nboxes += n;
  });
  if (!same(d.marks, total) || !same(p.marks, total)) fail(at + ': the marks ' + JSON.stringify(d.marks) + ' are not ' + JSON.stringify(total));
  if (boxes.sl !== plan.box_totals.sl || boxes.sl + boxes.hl !== plan.box_totals.all) fail(at + ': the thick boxes add up to ' + boxes.sl + ' and ' + (boxes.sl + boxes.hl) + ', and the page prints ' + plan.box_totals.sl + ' and ' + plan.box_totals.all);
  console.log(total.hl
    ? `${at} ${d.title}: ${d.questions.length} questions, marks ${total.sl} and ${total.hl} more for HL, ${nboxes} thick boxes that add up to ${boxes.sl} and ${boxes.sl + boxes.hl}`
    : `${at} ${d.title}: ${d.questions.length} questions, ${total.sl} marks on one paper for SL and HL, ${nboxes} thick boxes that add up to ${boxes.sl}`);
}

// ---------- 6. site/sims.js against the printed Python ----------
// tools/printed.py runs the lines that the pages print, with counters around them, on the inputs made up here.
let seed = 20261230;
const rnd = n => { seed = (seed * 1103515245 + 12345) % 2147483648; return Math.floor(seed / 2147483648 * n); };
// tools/printed.py answers in JSON. When it stops, the last line that it writes says why
const python = (mode, work) => {
  let out;
  try { out = execFileSync('python3', [path.join(__dirname, 'printed.py'), mode], { input: JSON.stringify(work), encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['pipe', 'pipe', 'pipe'] }); }
  catch (e) { fail('tools/printed.py ' + mode + ': ' + String(e.stderr || e.message).trim().split('\n').pop()); }
  return JSON.parse(out);
};
const shuffled = list => { const a = list.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
const work = { rows: [], searches: [], dishes: [], turns: [], loops: [], tiers: [], words: [], mores: [], sides: [], plates: [], chains: [] };
for (let i = 0; i < 400; i++) { const len = 1 + rnd(8), row = []; for (let j = 0; j < len; j++) row.push(20 + rnd(i % 3 ? 30 : 5)); work.rows.push(row); }   // every third row has repeats
for (let i = 0; i < 400; i++) {   // corridors in order, and every fourth one jumbled; every fifth has a number twice
  const len = 1 + rnd(i % 7 ? 20 : 40), items = [];
  let door = 100 + rnd(5);
  for (let j = 0; j < len; j++) { door += i % 5 ? 1 + rnd(3) : rnd(2); items.push(door); }
  const target = rnd(3) ? items[rnd(len)] : 99 + rnd(door - 95);
  work.searches.push({ items: i % 4 === 3 ? shuffled(items) : items, target: target });
}
const dishNames = read('typeset/gen/b2-0401.json').sheet.concat(read('typeset/gen/b2-0401.json').changed).filter((d, i, all) => all.indexOf(d) === i);
for (let i = 0; i < 300; i++) {
  const len = 1 + rnd(9), dishes = [];
  for (let j = 0; j < len; j++) dishes.push(dishNames[rnd(i % 2 ? dishNames.length : 4)]);
  work.dishes.push({ dishes: i % 3 ? dishes : shuffled(dishNames).slice(0, len), name: dishNames[rnd(dishNames.length)] });
}
for (let n = 0; n <= 130; n++) work.turns.push(n);
work.turns.push(255, 256, 257, 1000, 1023, 1024, 1025, 4096, 65536, 1000000);
for (const step of ['+1', '+2', '+3', '+5', '+10', '*2', '*3', '*10']) for (const n of [0, 1, 2, 3, 9, 10, 11, 26, 27, 28, 99, 100, 101, 243, 1000, 1001, 4096, 100000]) work.loops.push([n, 'i = i ' + step[0] + ' ' + step.slice(1)]);
for (let n = 0; n <= 9; n++) work.tiers.push(n);
work.words = ['', 'A', 'OK', 'AMK', 'KOPI', 'HELLO', 'TINGKAT', 'aa bb'];
for (const need of [10, 2, 3, 4, 5, 6, 8, 12]) { for (let e = 0; e <= 130; e++) work.mores.push([e, need]); for (const e of [365, 730, 999, 1000, 1001, 5000, 9999, 123456, 1000000]) work.mores.push([e, need]); }
for (let a = 0; a <= 40; a++) for (let b = 0; b <= 40; b++) work.sides.push([a, b]);
work.sides.push([1071, 462], [462, 1071], [144, 89], [1000000, 1]);
for (let d = 0; d <= 12; d++) for (let t = 0; t <= d; t++) work.plates.push([d, t]);
for (let e = 0; e <= 1200; e++) work.chains.push(e);
work.chains.push(5000, 9999, 123456, 1000000);
const printed = python('sims', work);
const differ = (what, got, want) => fail('site/sims.js, ' + what + ': the page gives ' + JSON.stringify(got) + ', and the printed code gives ' + JSON.stringify(want));
const swapIn = (a, i, j) => { const t = a[i]; a[i] = a[j]; a[j] = t; };
work.rows.forEach((row, i) => {
  const want = printed.rows[i], at = 'the row ' + row.join(', ');
  for (const name of ['bubble', 'selection']) {
    const got = SIMS.sorts[name](row), w = want.full[name];
    if (!same(got.row, w.row) || got.swaps !== w.swaps || got.looks !== w.looks) differ(at + ', ' + name + ' sort', [got.row, got.looks, got.swaps], [w.row, w.looks, w.swaps]);
    // the steps that the lab walks through: the same pairs in the same order, and the same row at the end
    const a = row.slice(), pairs = [];
    let swaps = 0;
    for (const e of got.events) {
      if (e.t === 'look') {
        pairs.push([a[e.i], a[e.j]]);
        if (e.yes !== (name === 'bubble' ? a[e.i] > a[e.j] : a[e.i] < a[e.j])) fail('site/sims.js, ' + at + ': a step of ' + name + ' sort says the wrong thing about ' + a[e.i] + ' and ' + a[e.j]);
        if (name === 'bubble' && e.yes) { swapIn(a, e.i, e.j); swaps++; }
      } else if (e.t === 'end') { if (e.yes) { swapIn(a, e.i, e.j); swaps++; } } else fail('site/sims.js: a step of a kind that is not known, ' + e.t);
    }
    if (!same(pairs, w.pairs)) differ(at + ', the pairs that ' + name + ' sort compares', pairs, w.pairs);
    if (!same(a, w.row) || swaps !== w.swaps) differ(at + ', the steps of ' + name + ' sort played again', [a, swaps], [w.row, w.swaps]);
    if (!same(got.rows, want.after[name])) differ(at + ', the row after each pass of ' + name + ' sort', got.rows, want.after[name]);
    for (let k = 1; k < row.length; k++) if (!same(SIMS.sorts[name](row, k).row, want.after[name][k - 1])) differ(at + ', ' + name + ' sort stopped after pass ' + k, SIMS.sorts[name](row, k).row, want.after[name][k - 1]);
  }
  const stop = SIMS.sorts.bubbleStop(row), ws = want.stop;
  if (!same(stop.row, ws.row) || stop.looks !== ws.looks || stop.swaps !== ws.swaps || stop.passes !== ws.passes) differ(at + ', bubble sort with a flag', stop, ws);
  const s = SIMS.swaps(row);
  if (s.bubble !== want.full.bubble.swaps || s.selection !== want.full.selection.swaps) fail('site/sims.js, ' + at + ': the swaps differ from the printed code');
  if (row.length >= 2) {
    const t = SIMS.short(row), inOrder = want.short.every((x, j) => j === 0 || want.short[j - 1] <= x);
    if (t.out !== want.short.join(', ') || t.wrong !== !inOrder) fail('site/sims.js, ' + at + ': one pass too few gives ' + t.out + ', and the printed code with range(n - 2) gives ' + want.short.join(', '));
  }
});
work.searches.forEach((s, i) => {
  const want = printed.searches[i], at = 'the target ' + s.target + ' in ' + s.items.join(', ');
  const lin = SIMS.search.linear(s.items, s.target), bin = SIMS.search.binary(s.items, s.target), strict = SIMS.search.binary(s.items, s.target, true);
  if (lin.index !== want.linear.index || !same(lin.reads, want.linear.reads)) differ(at + ', linear search', lin, want.linear);
  if (bin.index !== want.binary.index || !same(bin.reads, want.binary.reads)) differ(at + ', binary search', [bin.index, bin.reads], want.binary);
  if (strict.index !== want.strict.index || !same(strict.reads, want.strict.reads)) differ(at + ', binary search with "low < high"', [strict.index, strict.reads], want.strict);
  const back = s.items.slice().reverse(), down = SIMS.search.binary(back, s.target, false, true);
  if (down.index !== want.down.index || !same(down.reads, want.down.reads)) differ(at + ', read backwards with line 8 changed', [down.index, down.reads], want.down);
  // the steps that the lab walks through agree with the reads
  if (bin.steps.length !== bin.reads.length || bin.steps.some((st, k) => st.mid !== bin.reads[k] || st.mid !== Math.floor((st.low + st.high) / 2))) fail('site/sims.js, ' + at + ': the steps of binary search do not match its reads');
  bin.steps.forEach((st, k) => {
    const v = s.items[st.mid], act = v === s.target ? 'found' : v < s.target ? 'right' : 'left';
    if (st.act !== act) fail('site/sims.js, ' + at + ': step ' + (k + 1) + ' of binary search goes ' + st.act + ', and the code goes ' + act);
    const next = bin.steps[k + 1];
    if (next && (next.low !== (act === 'right' ? st.mid + 1 : st.low) || next.high !== (act === 'left' ? st.mid - 1 : st.high))) fail('site/sims.js, ' + at + ': the ends after step ' + (k + 1) + ' of binary search are wrong');
  });
});
work.dishes.forEach((d, i) => {
  const want = printed.dishes[i], at = 'the dishes ' + d.dishes.join(', ');
  const rep = SIMS.count.hasRepeat(d.dishes), cnt = SIMS.count.countDish(d.dishes, d.name);
  if (rep.value !== want.repeat.value || rep.looks !== want.repeat.looks) differ(at + ', has_repeat', [rep.value, rep.looks], want.repeat);
  if (rep.value && d.dishes[rep.i] !== d.dishes[rep.j]) fail('site/sims.js, ' + at + ': has_repeat names two dishes that differ');
  if (cnt.value !== want.count.value || cnt.looks !== want.count.looks) differ(at + ', count_dish of ' + d.name, cnt, want.count);
});
work.turns.forEach((n, i) => {
  const got = { add: SIMS.count.turns(n, false), double: SIMS.count.turns(n, true) };
  if (!same(got, printed.turns[i])) differ('the two loops of B2.4.1 for n = ' + n, got, printed.turns[i]);
});
work.loops.forEach((l, i) => { const m = /^i = i ([+*]) (\d+)$/.exec(l[1]), got = SIMS.count.loop(l[0], m[1], +m[2]); if (got !== printed.loops[i]) differ('the loop with "' + l[1] + '" for n = ' + l[0], got, printed.loops[i]); });
work.tiers.forEach((n, i) => {
  const want = printed.tiers[i];
  for (const name of ['lunch', 'wash']) {
    const got = SIMS.calls[name](n);
    if (!same(got, want[name])) differ(name + '(' + n + ')', got, want[name]);
  }
  for (const name of ['off', 'back']) if (!same(SIMS.calls[name](n), want[name])) differ(name + '(' + n + ')', SIMS.calls[name](n), want[name]);
});
work.words.forEach((word, i) => { if (!same(SIMS.calls.echo(word), printed.words[i])) differ('echo("' + word + '")', SIMS.calls.echo(word), printed.words[i]); });
work.mores.forEach((m, i) => { const got = SIMS.calls.more(m[0], m[1]); if (!same(got, printed.mores[i])) differ('more(' + m.join(', ') + ')', got, printed.mores[i]); });
work.sides.forEach((m, i) => { const got = SIMS.calls.side(m[0], m[1]); if (!same(got, printed.sides[i])) differ('side(' + m.join(', ') + ')', got, printed.sides[i]); });
work.plates.forEach((m, i) => { const got = SIMS.calls.plates(m[0], m[1]); if (!same(got, printed.plates[i])) differ('plates(' + m.join(', ') + ')', got, printed.plates[i]); });
work.chains.forEach((e, i) => { const got = SIMS.chain([e]).says; if (got !== printed.chains[i].join(', ')) differ('what the calls of more(' + e + ') send back', got, printed.chains[i]); });
// the printed pages' own numbers come out of the same functions
const g1 = read('typeset/gen/b2-0401.json'), g2 = read('typeset/gen/b2-0402.json'), g4 = read('typeset/gen/b2-0404.json'), g5 = read('typeset/gen/b2-0405.json');
g1.loops.forEach(l => { if (SIMS.count.turns(l.n, false) !== l.add || SIMS.count.turns(l.n, true) !== l.double) fail('site/sims.js: the loops of B2.4.1 question 1 for n = ' + l.n + ' differ from the page'); });
if (SIMS.count.hasRepeat(g1.sheet).looks !== g1.worked.repeat_sheet || SIMS.count.hasRepeat(g1.changed).looks !== g1.worked.repeat_changed) fail('site/sims.js: has_repeat on the printed sheets differs from the page');
{ const b = SIMS.search.binary(g2.doors, g2.worked.target); if (b.index !== g2.worked.index || b.reads.length !== g2.worked.reads || !same(b.steps.map(st => [st.low, st.high, st.mid, st.act]), g2.worked.rows.map(r => [r.low, r.high, r.mid, r.act]))) fail('site/sims.js: the worked trace of B2.4.2 differs from the page'); }
{ const l = SIMS.calls.lunch(g4.counts.n); if (l.calls !== g4.counts.calls || l.lines.length !== g4.counts.lines || l.pile !== g4.counts.pile || !same(l.lines.map(x => [x.text, x.pile]), g4.strip.map(x => [x.line, x.pile]))) fail('site/sims.js: lunch(3) differs from the strip on the page'); }
{ const m = SIMS.calls.more(g5.sums.empties); if (m.value !== g5.sums.total || !same(m.calls, g5.stairs.map(x => x.empties))) fail('site/sims.js: more(365) differs from the page'); }
{ const t = SIMS.calls.plates(g5.tree.first[0], g5.tree.first[1]); if (t.calls !== g5.tree.calls) fail('site/sims.js: the tree of plates differs from the page'); }
{ const t = SIMS.calls.side(g5.tray.a, g5.tray.b); if (t.calls.length !== g5.tray.calls || !same(t.calls[1], g5.tray.second)) fail('site/sims.js: side(21, 15) differs from the page'); }
console.log(`site/sims.js does what the printed Python does: ${work.rows.length} rows through three sorts, pass by pass and pair by pair; ${work.searches.length} searches by four listings; ${work.dishes.length} lists of dishes; ${work.turns.length + work.loops.length} runs of the loops; ${work.tiers.length + work.words.length} runs of the five functions that print; ${work.mores.length + work.sides.length + work.plates.length + work.chains.length} calls of the three that return a value`);
// The trolley of flat B1.1.2 is loaded by steps that the page prints in words. code/moving_model.py made the numbers of
// that page, so it stands in for the printed Python: box by box, the trip that each box rides on and the load after it.
{
  const g = read('typeset/gen/b1-0102.json');
  if (!same(SIMS.steps.trolley, { plate: g.q5.plate, boxes: g.q5.row })) fail('site/sims.js: the plate and the boxes of the trolley are not those of the page of B1.1.2');
  let s2 = 20261231;   // a seed of its own, so that the rows made up for the other sections stay as they were
  const r2 = n => { s2 = (s2 * 1103515245 + 12345) % 2147483648; return Math.floor(s2 / 2147483648 * n); };
  const loads = [[g.q5.row, g.q5.plate], [g.q5.row.concat([g.q5.fridge]), g.q5.plate], [[], g.q5.plate], [[g.q5.fridge], g.q5.plate]];
  for (let i = 0; i < 600; i++) {   // weights in tens of kilograms; every fourth row has boxes that are too heavy for the plate, every fifth has another plate
    const len = r2(11), row = [];
    for (let j = 0; j < len; j++) row.push(10 * (1 + r2(i % 4 ? 12 : 16)));
    loads.push([row, i % 5 ? g.q5.plate : 10 * (6 + r2(12))]);
  }
  const code = 'import json, sys\nsys.path.insert(0, sys.argv[1])\nimport moving_model as m\nout = []\nfor row, plate in json.load(sys.stdin):\n    rec, trips = m.as_they_come(row, plate)\n    out.append([trips, [r["sent"] for r in rec], [r["after"] for r in rec]])\nprint(json.dumps(out))\n';
  let model;
  try { model = JSON.parse(execFileSync('python3', ['-c', code, path.join(books, 'code')], { input: JSON.stringify(loads), encoding: 'utf8', maxBuffer: 1 << 26, stdio: ['pipe', 'pipe', 'pipe'] })); }
  catch (e) { fail('code/moving_model.py: ' + String(e.stderr || e.message).trim().split('\n').pop()); }
  loads.forEach(([row, plate], i) => {
    const trips = SIMS.steps.asTheyCome(row, plate), sent = [], after = [];
    trips.forEach((trip, t) => { let load = 0; trip.forEach(box => { load += box; sent.push(t); after.push(load); }); });
    if (!same([trips.length, sent, after], model[i])) fail('site/sims.js, the trolley with a plate of ' + plate + ' kg and the boxes ' + row.join(', ') + ': the page gives ' + JSON.stringify([trips.length, sent, after]) + ', and the model gives ' + JSON.stringify(model[i]));
  });
  if (SIMS.trolley(g.q5.row).trips !== 4 || SIMS.trolley(g.q5.row.slice(1)).same || SIMS.trolley(g.q5.row.map((x, i) => i ? x : x + 10)).same) fail('site/sims.js: the trolley does not tell the row of the page from another row');
  console.log(`site/sims.js loads the trolley of B1.1.2 as code/moving_model.py does: ${loads.length} rows of boxes, trip by trip and load by load`);
}
// The rule of the learner's own in flat A1.3.6: every table with calls of one, two or three lanes, from every lane. The page
// takes a table when the player is in lane 5 after two whistles and stays there, and code/blind_walk.py says the same.
if (fs.existsSync(path.join(books, 'code', 'blind_walk.py'))) {
  const code = 'import itertools, json, sys\nsys.path.insert(0, sys.argv[1])\nimport blind_walk as w\nout = []\nfor t in itertools.product((1, 2, 3), repeat=4):\n    rule = w.by_table(dict(zip((1, 2, 3, 4), t)))\n    out.append([t, [w.lanes(w.walk(rule, start=s, whistles=6), s)[1:] for s in range(1, w.LANES + 1)]])\nprint(json.dumps(out))\n';
  let model;
  try { model = JSON.parse(execFileSync('python3', ['-c', code, path.join(books, 'code')], { encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'] })); }
  catch (e) { fail('code/blind_walk.py: ' + String(e.stderr || e.message).trim().split('\n').pop()); }
  let right = 0;
  model.forEach(([table, walks]) => {
    walks.forEach((lanes, i) => { if (!same(SIMS.walk.byTable(table, i + 1, 6), lanes)) fail('site/sims.js, the table ' + table.join(', ') + ' from lane ' + (i + 1) + ': the page walks ' + SIMS.walk.byTable(table, i + 1, 6).join(', ') + ', and the model walks ' + lanes.join(', ')); });
    const home = walks.every(lanes => lanes.slice(1).every(x => x === 5));
    if (SIMS.callTable(table).home !== home) fail('site/sims.js: the page ' + (home ? 'turns down' : 'takes') + ' the table ' + table.join(', ') + ' of A1.3.6');
    right += home ? 1 : 0;
  });
  if (!right || right === model.length || SIMS.callTable([1, 2, 3, 4]).home || SIMS.callTable([1, 2, 3, 2.5]).home) fail('site/sims.js: the table of A1.3.6 is not told from a wrong one');
  console.log(`site/sims.js walks A1.3.6 as code/blind_walk.py does: ${model.length} tables from ${model[0][1].length} lanes`);
}

// The order of the learner's own in flat B4.1.4: every order of the seven strips of the page. The page takes an order when the
// tree is as low as it can be, and code/tree_model.py, which the page data is checked with, grows the same trees.
if (fs.existsSync(path.join(books, 'code', 'tree_model.py'))) {
  const rack = read('typeset/gen/b4-0104.json').q9.order;
  if (!same(SIMS.trees.rack, rack)) fail('site/sims.js: the strips of the tidy rack are not those of the page of B4.1.4');
  const code = 'import itertools, json, sys\nsys.path.insert(0, sys.argv[1])\nimport tree_model as m\nprint(json.dumps([[o, m.height(m.grow(o))] for keys in [json.load(sys.stdin)] for n in range(len(keys) + 1) for o in itertools.permutations(keys, n)]))\n';
  let model;
  try { model = JSON.parse(execFileSync('python3', ['-c', code, path.join(books, 'code')], { input: JSON.stringify(rack), encoding: 'utf8', maxBuffer: 1 << 26, stdio: ['pipe', 'pipe', 'pipe'] })); }
  catch (e) { fail('code/tree_model.py: ' + String(e.stderr || e.message).trim().split('\n').pop()); }
  model.forEach(([order, height]) => {
    const got = SIMS.trees.height(order), own = SIMS.rack(order);
    if (got !== height) fail('site/sims.js, the strips in the order ' + order.join(', ') + ': the page grows a tree with a height of ' + got + ', and the model one of ' + height);
    if (own.same !== (order.length === rack.length) || (own.same && own.height !== height)) fail('site/sims.js: the page does not tell an order of the seven strips from another row, ' + order.join(', '));
  });
  if (SIMS.rack(rack.map((x, i) => i ? x : rack[1])).same) fail('site/sims.js: a strip that is there twice was taken for an order of the seven strips');
  console.log(`site/sims.js grows the trees of B4.1.4 as code/tree_model.py does: ${model.length} orders of some or all of the seven strips`);
}

// Five numbers of the learner's own at door 3 of flat A4.3.1: the page says the slope of the computer's line through them, and
// takes them when it is 0. code/straight_line.py, which the lines of the page come from, finds the same slopes.
if (fs.existsSync(path.join(books, 'code', 'straight_line.py')) && fs.existsSync(path.join(books, 'typeset', 'gen', 'a4-0301.json'))) {
  const sleep = read('typeset/gen/a4-0301.json').sleep;
  if (!same(SIMS.line.awake, sleep)) fail('site/sims.js: the nights at door 3 are not those of the page of A4.3.1');
  let s5 = 20270102;
  const r5 = n => { s5 = (s5 * 1103515245 + 12345) % 2147483648; return Math.floor(s5 / 2147483648 * n); };
  const rows = [sleep.times].concat(Array.from({ length: 600 }, (x, i) => Array.from({ length: 5 }, () => r5(i % 2 ? 4 : 30) - (i % 3 ? 0 : 2))));
  const code = 'import json, sys\nsys.path.insert(0, sys.argv[1])\nimport straight_line as s\nd, rows = json.load(sys.stdin)\nprint(json.dumps([float(s.best_line(d, r)[0]) for r in rows]))\n';
  let model;
  try { model = JSON.parse(execFileSync('python3', ['-c', code, path.join(books, 'code')], { input: JSON.stringify([sleep.degrees, rows]), encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'] })); }
  catch (e) { fail('code/straight_line.py: ' + String(e.stderr || e.message).trim().split('\n').pop()); }
  rows.forEach((row, i) => {
    const own = SIMS.level(row), other = new Set(row).size > 1 && !same(row, sleep.times);
    if (Math.abs(SIMS.line.slope(sleep.degrees, row) - model[i]) > 1e-9 || own.level !== (model[i] === 0) || own.other !== other) fail('site/sims.js: the numbers ' + row.join(', ') + ' give the slope ' + model[i] + ', and the page says: ' + own.says);
  });
  const level = model.filter(m => m === 0).length;
  if (level < 10 || SIMS.level([2, 2, 2, 2, 2]).other) fail('site/sims.js: too few rows with slope 0 were tried, or a row of five equal numbers was taken');
  console.log(`site/sims.js finds the slopes of A4.3.1 as code/straight_line.py does: ${rows.length} rows of five numbers, ${level} of them with slope 0`);
}

// The flowcharts of flat B1.1.4 are data. code/flowchart_model.py walked them for the pages, and site/chart.js walks them
// on the site. The two walk the printed charts, the same charts with an arrow or a box changed, and boxes written for
// this check, on inputs made up here. They must agree step for step: the box, the answer of a diamond, what is read,
// set and written, why the walk stopped, and the rows of a trace table. Where one of them cannot read a box, both cannot.
const CHART = require(path.join(books, 'site', 'chart.js'));
{
  const g = read('typeset/gen/b1-0104.json'), C = g.charts;
  let s3 = 20270101;
  const r3 = n => { s3 = (s3 * 1103515245 + 12345) % 2147483648; return Math.floor(s3 / 2147483648 * n); };
  const some = (list, n) => { const out = []; for (let i = 0; i < n; i++) out.push(list[r3(list.length)]); return out; };
  const feeds = {   // inputs for each printed chart: the lists of its page first, then lists made up here
    one: [[30, 1], [8, 1], [30, 2], [33, 1], [3, 0], []],
    count: [g.worked_two.pile, g.q1.pile, g.q6.pile, g.q8.pile, g.q8.hides, []].concat(Array.from({ length: 40 }, () => some(['A', 'B', 'C', 'D'], r3(9)))),
    x: [[71], [72], [73], [0], [96], []], y: [[71], [72], [73], [0], [96], []],
    stamp: [[]], fold: [[]],
    s: [[3], [0], [1], [6], [-1 + 0], []], t: [[3], [0], [1], [6], []],
    best: [g.q10.counts, [9, 9, 9, 9], [1, 2, 3, 4], [4, 3, 2, 1], [0, 0, 0, 0], [5, 6, 7], [5, 6, 7, 8, 9]].concat(Array.from({ length: 30 }, () => Array.from({ length: 4 }, () => r3(40)))),
    chairs: [[g.q11.trace], [g.q11.predict], [g.q11.never], [1], [2], []],
    wolf: g.q12.calls.concat([g.q12.before, g.q12.close, [0], [20], [19, 1], [12, 7], []]).concat(Array.from({ length: 30 }, () => Array.from({ length: 1 + r3(7) }, () => r3(13)))),
    ice: [['catcher', 'friend', 'nobody'], ['nobody'], ['catcher', 'catcher', 'bell'], ['friend', 'catcher'], []].concat(Array.from({ length: 20 }, () => some(['catcher', 'friend', 'catcher', 'friend', 'bell'], 1 + r3(6)))),
    game: [g.q14.score.concat(g.q14.rallies), [20, 20, 'A'], [20, 20, 'B'], [0, 0], [13, 14, 'B'], [14, 14, 'A', 'B', 'A', 'A']].concat(Array.from({ length: 30 }, () => [10 + r3(11), 10 + r3(11)].concat(some(['A', 'B'], r3(12)))))
  };
  const work = [];   // [the chart, the inputs, the limit of steps, the helpers by name, the box where a pass begins, the names of its table]
  const heads = { count: ['4', ['choice', 'forms', 'votes']], best: ['3', ['i', 'count', 'best', 'winner']], stamp: ['3', ['n']], chairs: ['4', ['players', 'rounds']], wolf: ['3', ['call', 'steps']] };
  Object.keys(C).forEach(key => {
    if (!feeds[key]) fail('tools/check-site.js: no inputs for the printed chart "' + key + '"');
    const d = { n: C[key].n, e: C[key].e, run: C[key].run || {} }, head = heads[key] || [null, []];
    try { CHART.check(d); } catch (e) { fail('site/chart.js: the printed chart "' + key + '" is not a whole chart: ' + e.message); }
    feeds[key].forEach(inputs => work.push([d, inputs, 400, key === 'one', head[0], head[1]]));
    d.e.forEach((e, i) => {   // each arrow in turn leads to another box
      const ids = Object.keys(d.n), to = ids[r3(ids.length)];
      const c = CHART.copy(d);
      c.e[i] = [e[0], to, e[2] || ''];
      work.push([c, feeds[key][r3(feeds[key].length)], 300, key === 'one', head[0], head[1]]);
    });
    Object.keys(d.n).filter(id => d.n[id][2] === 'box').forEach(id => {   // each box in turn is taken out
      work.push([CHART.withoutBox(d, id), feeds[key][r3(feeds[key].length)], 300, key === 'one', head[0], head[1]]);
    });
  });
  // boxes written for this check: every sign of the notation, the order of operations, and words that cannot be read
  const tiny = (box, ask) => ({ n: { 1: [0, 0, 'end', 'START'], 2: [0, 1, 'io', 'INPUT a, b, w'], 3: [0, 2, 'box', box], 4: [0, 3, 'ask', ask], 5: [0, 4, 'io', 'OUTPUT x, "yes"'], 6: [1, 4, 'io', 'OUTPUT x, "no", w'], 7: [0, 5, 'end', 'END'] },
    e: [['1', '2', ''], ['2', '3', ''], ['3', '4', ''], ['4', '5', 'yes'], ['4', '6', 'no'], ['5', '7', ''], ['6', '7', '']], run: {} });
  const boxes = ['x ← a + b × 2', 'x ← (a + b) × 2', 'x ← a − b − 1', 'x ← −a + b', 'x ← a div b', 'x ← a mod b', 'x ← −a div b', 'x ← −a mod b', 'x ← a × b div 3 mod 4', 'x ← 12 ÷ b × b', 'x ← a\ny ← x + 1\nx ← y × y', 'x ← a − −b',
    'x ← a ÷ 0', 'x ← a div 0', 'x ← a mod 0', 'x ← a +', 'x ← z', 'x ← 1 2', 'x ← w + 1', 'x ← a - 1', 'x ← (a', 'x ← a)', 'x ←', 'a + b', 'x ← "A"', 'x ← w', 'x ← a = b', 'x ← not a', 'x ← MORE()', 'x ← NONE(a)', 'x ← a × (b + (a − 1))', '  x   ←   a  '];
  const asks = ['a < b ?', 'a ≤ b ?', 'a > b ?', 'a ≥ b ?', 'a = b ?', 'a ≠ b ?', 'a < b and b < 10 ?', 'a < b or b < 10 ?', 'not a < b ?', 'not (a = b) and a ≥ 3 or a = 0 ?', 'w = "A" ?', 'w ≠ "A" ?', 'w < "B" ?', 'a = "A" ?', 'w = 3 ?',
    'a ?', 'a < b', 'a < b ? a', 'a < b < 3 ?', 'a ÷ 2 > b ÷ 3 ?', 'a mod 2 = 0 ?', 'a + b ≥ 2 × b ?', 'MORE() ?', 'not MORE() or a = b ?', '(a = b) = (b = a) ?', 'a = b = 1 ?', '−a < −b ?', 'a and b ?', '"A" ?', '?'];
  const fed = [[7, 2, 'A'], [2, 7, 'B'], [5, 5, 'A'], [0, 3, 'C'], [12, 4, 'A', 'more'], [9, 0, 'B']];
  boxes.forEach((box, i) => work.push([tiny(box, asks[i % 13]), fed[i % fed.length], 100, false, null, []]));
  asks.forEach((ask, i) => fed.forEach((inputs, j) => { if ((i + j) % 2 === 0) work.push([tiny('x ← a + b', ask), inputs, 100, false, null, []]); }));
  const code = [
    'import json, sys', 'sys.path.insert(0, sys.argv[1])', 'import flowchart_model as m', 'out = []',
    'for chart, inputs, limit, helped, head, names in json.load(sys.stdin):',
    '    seen = []',
    '    calls = {"IN_BLOCK": lambda u: u > 10, "ON_LIST": lambda u: u % 3 == 0, "WRITE": lambda u: seen.append(u) or len(seen)} if helped else None',
    '    try:',
    '        r = m.run(chart, inputs, calls, limit)',
    '        steps = [[s["box"], s["said"], s["read"], s["set"], s["out"]] for s in r["steps"]]',
    '        rows = m.table(r, head, names) if head else []',
    '        out.append([steps, r["outputs"], r["why"], r["values"], r["left"], rows, dict(m.visits(r))])',
    '    except Exception as error:',
    '        out.append({"error": type(error).__name__})',
    'print(json.dumps(out))'].join('\n');
  let model;
  try { model = JSON.parse(execFileSync('python3', ['-c', code, path.join(books, 'code')], { input: JSON.stringify(work), encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['pipe', 'pipe', 'pipe'] })); }
  catch (e) { fail('code/flowchart_model.py: ' + String(e.stderr || e.message).trim().split('\n').pop()); }
  let walked = 0, refused = 0, stopped = { END: 0, limit: 0, 'no input': 0 };
  work.forEach(([chart, inputs, limit, helped, head, names], i) => {
    const seen = [], calls = helped ? { IN_BLOCK: u => u > 10, ON_LIST: u => u % 3 === 0, WRITE: u => { seen.push(u); return seen.length; } } : null;
    let page;
    try {
      const r = CHART.walk(chart, inputs, calls, limit);
      page = [r.steps.map(s => [s.box, s.said, s.read, s.set, s.out]), r.outputs, r.why, r.values, r.left, head ? CHART.table(r, head, names) : [], CHART.visits(r)];
      stopped[r.why]++;
    } catch (e) { page = { error: true }; }
    const where = 'site/chart.js, walk ' + (i + 1) + ' of the check (boxes ' + JSON.stringify(Object.keys(chart.n).map(id => chart.n[id][3])).slice(0, 160) + ', inputs ' + JSON.stringify(inputs) + ')';
    if (model[i].error || page.error) {
      if (!(model[i].error && page.error)) fail(where + ': ' + (page.error ? 'the page cannot walk it, and the model can' : 'the page walks it, and the model cannot (' + model[i].error + ')'));
      refused++;
      return;
    }
    // a pair of [key, value] lists says the same as an object, whatever the order of its keys
    const flat = x => JSON.stringify(x, (k, v) => v && typeof v === 'object' && !Array.isArray(v) ? Object.keys(v).sort().map(key => [key, v[key]]) : v);
    ['the steps', 'the outputs', 'why it stopped', 'the values at the end', 'the inputs left', 'the trace table', 'the visits to each box'].forEach((what, k) => {
      if (flat(page[k]) !== flat(model[i][k])) fail(where + ': ' + what + ' differ. The page gives ' + flat(page[k]).slice(0, 300) + ', and the model gives ' + flat(model[i][k]).slice(0, 300));
    });
    walked++;
  });
  if (walked < 300 || refused < 15 || stopped.limit < 5 || stopped['no input'] < 10) fail('site/chart.js: the check walked too few charts to an END, to a limit, to an empty input or to a box that cannot be read: ' + JSON.stringify([walked, refused, stopped]));
  // the printed numbers of the page, from the page's own walk
  const walkOf = (key, inputs) => CHART.walk({ n: C[key].n, e: C[key].e, run: C[key].run || {} }, inputs, null, 400);
  const w2 = walkOf('count', g.worked_two.pile), rows2 = CHART.table(w2, '4', ['choice', 'forms', 'votes']).map(r => [r.choice, r.forms, r.votes, r.OUTPUT].map(String));
  if (!same(rows2, g.worked_two.rows) || w2.outputs.join() !== g.worked_two.out || CHART.visits(w2)['4'] !== g.worked_two.asked) fail('site/chart.js: the worked trace of the count differs from the page of B1.1.4');
  if (walkOf('chairs', [g.q11.trace]).outputs.join() !== String(g.q11.trace - 1) || walkOf('chairs', [g.q11.never]).why !== 'limit') fail('site/chart.js: musical chairs differs from the page of B1.1.4');
  // every printed chart can be placed, and a picture is no wider than the page's column
  Object.keys(C).forEach(key => {
    let room;
    try { room = CHART.place(C[key], { numbers: true }); } catch (e) { fail('site/chart.js: the printed chart "' + key + '" cannot be placed: ' + e.message); }
    if (!(room.wide > 20 && room.wide < 110 && room.high > 20 && room.high < 130)) fail('site/chart.js: the printed chart "' + key + '" is placed in ' + room.wide.toFixed(1) + ' by ' + room.high.toFixed(1) + ' mm');
  });
  console.log(`site/chart.js walks a flowchart as code/flowchart_model.py does: ${walked} walks step for step (${stopped.END} to END, ${stopped.limit} without end, ${stopped['no input']} to an empty input), and ${refused} charts that neither can read`);
}

// ---------- 8. site/uml.js against the class boxes that the pages print ----------
// code/uml_model.py reads every printed class and writes the lines of its box into typeset/gen. site/uml.js must be able
// to draw each of those boxes, and its reader of the notation must read each line back as it was written: sign, name,
// parameters with their types, and the type that comes back. A box with planted mistakes (a Sabo question) holds lines
// that are not in the notation: it is named here, and its faulty lines must be refused.
// A diagram of several classes in typeset/gen (rows, boxes and links, as class-diagram of typeset/uml.typ takes them)
// is one that site/uml.js can draw as it stands. One that the page cannot draw is named in NOT_ON_SITE, with the reason.
{
  const PLANTED = ['b3-0102.hurried'];
  const NOT_ON_SITE = [];
  const written = p => p.op ? p.name + '(' + p.params.map(x => x[0] + ' : ' + x[1]).join(', ') + ')' + (p.type ? ' : ' + p.type : '') : p.name + ' : ' + p.type + (p.value ? ' = ' + p.value : '');
  const seen = { boxes: 0, lines: 0, refused: 0, files: 0, diagrams: 0, links: 0 };
  const walk = (x, at) => {
    if (Array.isArray(x)) { x.forEach((v, i) => walk(v, at + '[' + i + ']')); return; }
    if (!x || typeof x !== 'object') return;
    const members = Array.isArray(x.attrs) && Array.isArray(x.ops) ? x.attrs.concat(x.ops) : null;
    if (members && members.length && members.every(m => m && typeof m.text === 'string' && typeof m.sign === 'string')) {   // a box, as box() of code/uml_model.py gives it
      try { UML.check({ items: [{ k: 'class', d: x, letters: true }] }); } catch (e) { fail('site/uml.js cannot draw the class box ' + at + ' of the pages: ' + e.message); }
      seen.boxes++;
      members.forEach(m => {
        const line = m.sign + ' ' + m.text, p = UML.parse(line);
        if (p && p.sign === m.sign && written(p) === m.text) { seen.lines++; return; }
        if (!PLANTED.includes(at)) fail('site/uml.js reads the line "' + line + '" of the class box ' + at + ' as ' + (p ? '"' + written(p) + '"' : 'no line of the notation') + '. If the box holds planted mistakes, name it in PLANTED in this script');
        if (p) fail('site/uml.js: the line "' + line + '" of ' + at + ' is not as code/uml_model.py writes a line, and yet it is read as one');
        seen.refused++;
      });
      return;
    }
    if (Array.isArray(x.rows) && Array.isArray(x.links) && x.boxes && typeof x.boxes === 'object' && !Array.isArray(x.boxes) && !NOT_ON_SITE.includes(at)) {   // a diagram of several classes
      const it = Object.assign({ k: 'diagram' }, x);
      try { UML.check({ items: [it] }); } catch (e) { fail('site/uml.js cannot draw the diagram ' + at + ' of the pages: ' + e.message + '. If the site never shows it, name it in NOT_ON_SITE in this script'); }
      const drawn = x.links.filter(l => l.draw !== 'none');
      if (UML.inWords(it).length !== x.rows.length + drawn.length) fail('site/uml.js does not say the diagram ' + at + ' in one sentence for each row and each line');
      seen.diagrams++; seen.links += drawn.length;
    }
    Object.keys(x).forEach(k => walk(x[k], at + '.' + k));
  };
  fs.readdirSync(path.join(books, 'typeset', 'gen')).filter(f => /^b3-.*\.json$/.test(f)).sort().forEach(f => { seen.files++; walk(read('typeset/gen/' + f), f.replace('.json', '')); });
  if (seen.boxes < 10 || seen.lines < 60) fail('site/uml.js: only ' + seen.boxes + ' class boxes and ' + seen.lines + ' lines were found in typeset/gen to try it on');
  // the reader refuses what the pages call a mistake of notation, and takes a line however its spaces and its minus sign are typed
  [['+ int tickets', null], ['+ coins = 1', null], ['+ weigh(grams) : String', null], ['weigh(grams : int', null], ['+', null], ['', null],
    ['+shop:String', 'shop : String'], ['\u2212 coins : int', 'coins : int'], ['-coins:int', 'coins : int'], ['# tickets : int', 'tickets : int'], ['+ Weigher( tickets : int )', 'Weigher(tickets : int)'],
    ['+ isHeavy(grams:int,limit:int):boolean', 'isHeavy(grams : int, limit : int) : boolean'], ['coins : int = 0', 'coins : int = 0']].forEach(([line, want]) => {
    const p = UML.parse(line), got = p ? written(p) : null;
    if (got !== want) fail('site/uml.js reads "' + line + '" as ' + JSON.stringify(got) + ', not ' + JSON.stringify(want));
  });
  if (UML.plain('\u2212 \u2013 \u2014 -') !== '- - - -' || UML.sign('-') !== '\u2212' || UML.sign('+') !== '+') fail('site/uml.js: a minus sign is not turned as the page needs it');
  // what a screen reader is told about a picture, and the arrows in sentences
  const mm = (sign, text) => ({ sign, text, static: false }), ob = (name, rows) => ({ name, cls: 'Ride', rows });
  [[{ k: 'class', d: { name: 'Ride', attrs: [mm('+', 'tune : String')], ops: [mm('+', 'Ride(tune : String)'), mm('-', 'reset() : void')] } }, 'The class box of Ride: 1 line for attributes and 2 lines for methods'],
    [{ k: 'class', d: { name: 'Ride', attrs: [mm('+', 'tune : String')], ops: [] }, hide: ['a1'] }, 'The class box of Ride: 1 line for attributes and no lines for methods, some of them left out'],
    [{ k: 'class', d: { name: null, attrs: 2, ops: 5 } }, 'A class box with its name left out: 2 lines for attributes and 5 lines for methods, some of them left out'],
    [Object.assign({ k: 'object' }, ob('a', [['tune', '"A"'], ['left', null]])), 'The object a of class Ride, with 2 values'],
    [Object.assign({ k: 'object' }, ob(null, [['left', '0']])), 'An object of class Ride, with 1 value'],
    [{ k: 'names', names: ['a', 'b', 'c'], objects: [ob(null, []), ob(null, [])], to: [1, null, 0] }, '3 names and 2 objects, with the arrows from the names to the objects'],
    [{ k: 'line', m: mm('#', 'left : int') }, 'One line of a class box']].forEach(([it, want]) => {
    try { UML.check({ items: [it] }); } catch (e) { fail('site/uml.js refuses a picture of this check: ' + e.message); }
    if (UML.label(it) !== want) fail('site/uml.js names a picture "' + UML.label(it) + '", not "' + want + '"');
  });
  if (!same(UML.inWords({ k: 'names', names: ['a', 'b', 'c'], objects: [ob(null, []), ob(null, [])], to: [1, null, 0] }), ['An arrow leads from a to object 2.', 'No arrow leads from b.', 'An arrow leads from c to object 1.'])) fail('site/uml.js does not say the arrows of a picture in words as this check expects');
  // a diagram of several classes: what a screen reader is told, and the rows and the lines in sentences
  {
    const box = (name, more) => Object.assign({ name, attrs: [mm('-', 'coins : int')], ops: [mm('+', 'press() : String')] }, more || {}), bare = name => ({ name, attrs: [], ops: [], bare: true });
    const dia = (rows, boxes, links, more) => Object.assign({ k: 'diagram', rows, boxes, links }, more || {});
    const family = dia([['Machine'], ['Ride', 'Claw']], { Machine: box('Machine', { abstract: true }), Ride: bare('Ride'), Claw: box('Claw') }, [{ kind: 'inherits', from: 'Ride', to: 'Machine' }, { kind: 'inherits', from: 'Claw', to: 'Machine' }]);
    const parts = dia([['CoinBox', 'Machine', 'Row'], ['Pressable', 'Tester']], { CoinBox: bare('CoinBox'), Machine: box('Machine'), Row: bare('Row'), Pressable: box('Pressable', { keyword: 'interface', attrs: [] }), Tester: bare('Tester') },
      [{ kind: 'composition', from: 'Machine', to: 'CoinBox', mult: ['1', '1'] }, { kind: 'aggregation', from: 'Row', to: 'Machine', mult: ['1', '0..*'], label: 'holds' }, { kind: 'implements', from: 'Machine', to: 'Pressable' },
        { kind: 'uses', from: 'Tester', to: 'Pressable' }, { kind: 'association', from: 'Row', to: 'Tester', arrow: true, mult: [null, '1'] }, { kind: 'association', from: 'CoinBox', to: 'Pressable', draw: 'none' }]);
    const asked = dia([['Row', 'Machine', 'CoinBox']], { Row: bare('Row'), Machine: bare('Machine'), CoinBox: bare('CoinBox') }, [{ kind: 'aggregation', from: 'Row', to: 'Machine' }, { kind: 'composition', from: 'Machine', to: 'CoinBox', draw: 'line' }], { reading: false });
    [[family, 'A class diagram of 3 classes and 2 lines between them', ['Row 1: Machine (abstract).', 'Row 2: Ride (its name only), Claw.', 'A line runs from Ride to a hollow triangle at Machine: Ride is a kind of Machine.', 'A line runs from Claw to a hollow triangle at Machine: Claw is a kind of Machine.']],
      [parts, 'A class diagram of 5 classes and 5 lines between them', ['Row 1: CoinBox (its name only), Machine, Row (its name only).', 'Row 2: Pressable (interface), Tester (its name only).',
        'A line runs from a filled diamond at Machine to CoinBox: composition, CoinBox is a part of Machine and goes with it. At Machine it carries 1, and at CoinBox 1.',
        'A line runs from a hollow diamond at Row to Machine: aggregation, Machine is a part of Row and stays when Row goes. At Row it carries 1, and at Machine 0..*. Its label is holds.',
        'A dashed line runs from Machine to a hollow triangle at Pressable: Machine promises the methods of Pressable.', 'A dashed line runs from Tester to an open arrowhead at Pressable: Tester uses Pressable.',
        'A line runs from Row to an open arrowhead at Tester: Row knows Tester. At Tester it carries 1.']],
      [asked, 'A class diagram of 3 classes and 2 lines between them', ['One row: Row (its name only), Machine (its name only), CoinBox (its name only).', 'A line runs from a hollow diamond at Row to Machine.', 'A line joins Machine and CoinBox. Its mark is left out.']],
      [dia([['Machine', 'Claw']], { Machine: bare('Machine'), Claw: bare('Claw') }, []), 'A class diagram of 2 classes', ['One row: Machine (its name only), Claw (its name only).']]].forEach(([it, label, lines]) => {
      let n = null;
      try { n = UML.check({ items: [it] }); } catch (e) { fail('site/uml.js refuses a diagram of this check: ' + e.message); }
      if (n && n.diagrams !== 1) fail('site/uml.js does not count a diagram of several classes as one');
      if (UML.label(it) !== label) fail('site/uml.js names a diagram "' + UML.label(it) + '", not "' + label + '"');
      if (!same(UML.inWords(it), lines)) fail('site/uml.js says a diagram in words as ' + JSON.stringify(UML.inWords(it)) + ', not as this check expects: ' + JSON.stringify(lines));
    });
    // a diagram that the page must refuse: each is the family above with one thing wrong
    const wrong = change => { const it = JSON.parse(JSON.stringify(family)); change(it); return { items: [it] }; };
    [[wrong(it => { it.links[0].to = 'Jukebox'; }), 'a line to a box that is not there'], [wrong(it => { it.links[0].kind = 'extends'; }), 'a line of a kind that is none'],
      [wrong(it => { it.rows[1].push('Ride'); }), 'a box twice in its rows'], [wrong(it => { it.rows[1].pop(); }), 'a box in no row'], [wrong(it => { it.links[0].to = 'Ride'; }), 'a box joined to itself'],
      [wrong(it => { it.links.push({ kind: 'inherits', from: 'Ride', to: 'Machine' }); }), 'two boxes joined twice'], [wrong(it => { it.rows = [['Machine'], ['Ride'], ['Claw']]; }), 'a line between rows that are not neighbours'],
      [wrong(it => { it.rows = [['Ride', 'Machine', 'Claw']]; it.links = [{ kind: 'association', from: 'Ride', to: 'Claw' }]; }), 'a line through the box between its ends'],
      [wrong(it => { it.boxes.Ride.attrs = [mm('-', 'tune : String')]; }), 'a box with its name only that has a line'], [wrong(it => { it.links[0].mult = ['1', 'one or more']; }), 'a number at an end that is none'],
      [wrong(it => { it.links[0].mult = ['1']; }), 'numbers for one end only, without the other'], [wrong(it => { it.links[0].arrow = true; }), 'an arrowhead on a line of inheritance'], [wrong(it => { it.links[0].draw = 'half'; }), 'a way to draw a line that is none'],
      [wrong(it => { it.links[0].label = 'is  a'; }), 'a label with two spaces'], [wrong(it => { it.boxes.Machine.keyword = 'interface'; }), 'a box that is abstract and an interface at once'],
      [wrong(it => { it.boxes.Machine.abstract = 'yes'; }), 'an abstract mark that is no yes or no'], [wrong(it => { it.boxes.Claw.ops[0].abstract = true; it.boxes.Claw.ops[0].static = true; }), 'a method that is abstract and belongs to the class'],
      [wrong(it => { it.opts = { Jukebox: { letters: true } }; }), 'letters for a box that is not there'], [wrong(it => { it.rows = [['Machine', 'Ride', 'Claw', 'B', 'C', 'D']]; ['B', 'C', 'D'].forEach(k => { it.boxes[k] = bare(k); }); it.links = []; }), 'six boxes in one row'],
      [wrong(it => { it.reading = 'no'; }), 'a reading that is no yes or no']].forEach(([b, what]) => {
      let refused = false;
      try { UML.check(b); } catch (e) { refused = true; }
      if (!refused) fail('site/uml.js takes ' + what + ' for a diagram that it can draw');
    });
  }
  // what the page must refuse to draw
  [[{ items: [] }, 'no picture'], [{ items: [{ k: 'class', d: { name: 'Ride', attrs: [mm('+', '+ tune : String')], ops: [] } }] }, 'a sign inside the text'], [{ items: [{ k: 'class', d: { name: 'Ride', attrs: [mm('*', 'tune : String')], ops: [] } }] }, 'a sign that is none'],
    [{ items: [{ k: 'class', d: { name: 'Ride', attrs: [mm('+', 'tune : String')], ops: [] }, hide: ['a2'] }] }, 'a hidden line that is not there'], [{ items: [{ k: 'class', d: { name: 'Ride', attrs: 2, ops: [] }, mark: ['a1'] }] }, 'a mark on a line to write on'],
    [{ items: [{ k: 'class', d: { name: 'Ride', attrs: [mm('+', 'go(a : int,b : int)')], ops: [] } }] }, 'a line that does not read back from its pieces'],
    [{ items: [{ k: 'names', names: ['a'], objects: [ob(null, [])], to: [1] }] }, 'an arrow to no object'], [{ items: [{ k: 'names', names: ['a', 'a'], objects: [ob(null, [])], to: [0, 0] }] }, 'a name twice'],
    [{ items: [Object.assign({ k: 'object', mark: ['seconds'] }, ob('a', [['left', '0']]))] }, 'a mark on no row'], [{ items: [{ k: 'tree' }] }, 'a kind that is not known']].forEach(([b, what]) => {
    let refused = false;
    try { UML.check(b); } catch (e) { refused = true; }
    if (!refused) fail('site/uml.js takes ' + what + ' for a picture that it can draw');
  });
  if (!same(UML.pieces('Cabinet(block : String, padsYear : int)'), ['Cabinet(block : String,', 'padsYear : int)']) || !same(UML.pieces('changePads(year : int) : void'), ['changePads(year : int)', ': void']) || !same(UML.pieces('coins : int'), ['coins : int'])) fail('site/uml.js: a long line is not cut into the pieces that stay whole');
  console.log(`site/uml.js draws the class boxes that the pages print and reads their lines as code/uml_model.py writes them: ${seen.lines} lines of ${seen.boxes} boxes in ${seen.files} units of Blk 6, and ${seen.refused} planted mistakes refused · ${seen.diagrams} diagrams of several classes with ${seen.links} lines between their boxes`);
}

// ---------- 9. site/gates.js against code/logic_model.py and the printed pages ----------
{
  const want = JSON.parse(execFileSync('python3', [path.join(books, 'code', 'logic_model.py'), '--site'], { encoding: 'utf8', maxBuffer: 1 << 26 }));
  const whole = v => Math.floor(v * 100 + 0.5), row = v => v.map(whole).join(' '), named = o => Object.keys(o).sort().map(k => k + ':' + row(o[k])).join(',');
  const line = p => [row([p.w, p.h]), named(p.in), named(p.out), Object.keys(p.g).sort().map(n => n + ':' + p.g[n].kind + p.g[n].n + ' ' + row([p.g[n].x, p.g[n].y, p.g[n].w, p.g[n].h])).join(','),
    Object.keys(p.wires).sort().map(s => s + ':' + p.wires[s].map(q => row([].concat(q[0], q[1]))).sort().join('/')).join(','), p.dots.map(row).sort().join('/'), p.cross.map(row).sort().join('/'), named(p.spots)].join(';');
  want.circuits.forEach(([c, drawn]) => { if (line(GATES.place(c)) !== drawn) fail('site/gates.js places the circuit ' + GATES.words(GATES.treeOf(c, 'Q')) + ' in another way than code/logic_model.py'); });
  want.maps.forEach(x => {
    const m = GATES.kmap(x.in, x.on), got = { map: m, best: GATES.best(x.in, x.on), simplest: GATES.simplest(x.in, x.on).map(GATES.words), large: GATES.groupsOf(x.in, x.on), judge: GATES.judge(x.in, x.on, x.groups).map(f => [f.what, f.group, f.cells]), pieces: x.groups.filter(g => GATES.termOf(x.in, g)).map(g => GATES.pieces(m, g)) };
    Object.keys(got).forEach(k => { if (!same(got[k], x[k])) fail('site/gates.js, map of ' + x.in + ' with 1 in the rows ' + x.on.join(', ') + ': ' + k + ' is ' + JSON.stringify(got[k]) + ' and the model has ' + JSON.stringify(x[k])); });
  });
  want.texts.forEach(([t, out, n]) => { let got; try { got = GATES.words(GATES.read(t, 'ABCD')); } catch (e) { got = 'NO: ' + e.message; } if (got !== out || (n !== null && GATES.gates(GATES.read(t, 'ABCD')) !== n)) fail('site/gates.js reads "' + t + '" as "' + got + '", and the model as "' + out + '"'); });
  // what the pages print: a circuit that stands in typeset/gen with its places (at), and a map with its groups (parts)
  const seen = { circuits: 0, maps: 0 };
  const walk = (x, at) => {
    if (Array.isArray(x)) { x.forEach((v, i) => walk(v, at + '[' + i + ']')); return; }
    if (!x || typeof x !== 'object') return;
    if (x.g && x.out && x.at && x.at.wires) {
      const it = Object.assign({ p: 'circuit' }, x); delete it.at;
      try { GATES.check({ t: 'gates', items: [it] }); } catch (e) { fail('typeset/gen/' + at + ': ' + e.message); }
      if (line(GATES.place(it)) !== line(x.at)) fail('typeset/gen/' + at + ': the page prints this circuit in another way than the site draws it');
      seen.circuits++;
      return;
    }
    if (x.side && x.top && x.cells && x.groups) {
      x.groups.forEach(g => { if (!same(GATES.pieces(x, g.cells), g.parts)) fail('typeset/gen/' + at + ': the group of the cells ' + g.cells.join(', ') + ' is drawn in another way on the site'); });
      seen.maps++;
      return;
    }
    Object.keys(x).forEach(k => walk(x[k], at + '.' + k));
  };
  fs.readdirSync(path.join(books, 'typeset', 'gen')).filter(f => /^a1-02.*\.json$/.test(f)).forEach(f => walk(read('typeset/gen/' + f), f.replace('.json', '')));
  // data that is not sound is refused
  const ok = { p: 'circuit', in: ['A', 'B'], g: { 1: ['AND', 'A', 'B'] }, out: { Q: '1' } };
  [[{}, 'a block without items'], [{ items: [{ p: 'lamp' }] }, 'a kind that is not known'], [{ items: [Object.assign({}, ok, { g: { 1: ['AND', 'A', '2'], 2: ['NOT', '1'] } })] }, 'a circuit that runs in a ring'],
    [{ items: [Object.assign({}, ok, { g: { 1: ['NOT', 'A', 'B'] } })] }, 'a NOT gate with two inputs'], [{ items: [Object.assign({}, ok, { in: ['A', 'B', 'C'] })] }, 'an input that leads nowhere'], [{ items: [Object.assign({}, ok, { ask: ['P'] })] }, 'a box on a wire that is not there'],
    [{ items: [Object.assign({}, ok, { values: { A: 2 } })] }, 'a value that is not 0 or 1'], [{ items: [{ p: 'truth', in: ['A'], cols: ['Q'], rows: [[1, 0], [0, 1]] }] }, 'a truth table out of order'],
    [{ items: [Object.assign({ p: 'map', groups: [{ cells: [0, 3] }] }, GATES.kmap('AB', [0, 3]))] }, 'a group that is not one block'], [{ items: [Object.assign({ p: 'map' }, GATES.kmap('ABC', [0]), { cols: ['00', '01', '10', '11'] })] }, 'a map in the wrong order'],
    [{ items: [{ p: 'players', row: [{ name: 'P', sees: ['A'], flag: 1 }] }] }, 'a player who watches nobody']].forEach(([b, what]) => {
    let refused = false;
    try { GATES.check(Object.assign({ t: 'gates' }, b)); } catch (e) { refused = true; }
    if (!refused) fail('site/gates.js takes ' + what + ' for a picture that it can draw');
  });
  GATES.check({ t: 'gates', items: [ok] });
  console.log(`site/gates.js works as code/logic_model.py does: ${want.circuits.length} circuits placed alike, ${want.maps.length} Karnaugh maps grouped and judged alike, ${want.texts.length} texts read alike; the pages print ${seen.circuits} circuits and ${seen.maps} maps that the site draws in the same way`);
}

// ---------- 10. site/network.js against typeset/network.typ and the printed pages ----------
{
  const { about, ...shapes } = read('typeset/art/network.json'), { samples, faults } = read('tools/network-samples.json'), printed = read('tools/network-sizes.json');
  const names = Object.keys(shapes), other = names.concat(Object.keys(NETWORK.SHAPES)).find(k => !same(shapes[k], NETWORK.SHAPES[k]));
  if (other || !about) fail('site/network.js draws the shape "' + other + '" in another way than typeset/art/network.json');
  if (!same(Object.keys(printed.sizes), Object.keys(samples)) || !same(Object.keys(printed.flaws), Object.keys(faults)) || printed.sound !== 0) fail('tools/network-sizes.json does not belong to these samples: write it again as tools/network-sizes.typ says');
  Object.keys(samples).forEach(k => {
    networkPicture('tools/network-samples.json, ' + k, samples[k]);
    if (!same(NETWORK.size(samples[k]), printed.sizes[k])) fail('site/network.js makes the picture "' + k + '" ' + NETWORK.size(samples[k]).join(' x ') + ' mm, and typeset/network.typ ' + printed.sizes[k].join(' x '));
  });
  Object.keys(faults).forEach(k => {
    if (!printed.flaws[k].length || !same(NETWORK.flaws(faults[k]), printed.flaws[k])) fail('site/network.js finds other flaws in "' + k + '" than typeset/network.typ: ' + NETWORK.flaws(faults[k]).join('; ') + ' / ' + printed.flaws[k].join('; '));
  });
  // what the pages print: a dictionary of this kind in typeset/gen is one that the site draws too, and holds no answer to its blanks
  const isPicture = {
    net: x => x.nodes && typeof x.nodes === 'object' && Object.values(x.nodes).length && Object.values(x.nodes).every(n => n && Array.isArray(n.at)),
    ladder: x => Array.isArray(x.who) && Array.isArray(x.steps),
    wrap: x => Array.isArray(x.layers) && x.layers.length && x.layers.every(l => l && typeof l === 'object' && ('name' in l || 'ask' in l)),
    bits: x => Number.isInteger(x.n) && Array.isArray(x.rows) && x.rows.length && x.rows.every(r => r && ('value' in r) !== ('bits' in r)),
    nest: x => Number.isInteger(x.n) && Number.isInteger(x.high) && Array.isArray(x.parts),
    minutes: x => typeof x.from === 'number' && typeof x.to === 'number' && Array.isArray(x.rows) && x.rows.length && x.rows.every(r => r && (Array.isArray(r.bars) || Array.isArray(r.cells))),
    medium: x => ['copper', 'fibre', 'radio'].includes(x.kind) && Object.keys(x).every(k => ['p', 'kind', 'w'].includes(k)),
    rounds: x => Number.isInteger(x.rounds) && Object.keys(x).some(k => ['start', 'labels', 'first', 'every', 'one-by-one', 'wrong', 'most', 'legend', 'per'].includes(k)),
    ports: x => Number.isInteger(x.n) && Array.isArray(x.groups) && x.groups.length && x.groups.every(g => g && Array.isArray(g.ports)),
    checks: x => Array.isArray(x.gates) && x.gates.length && x.gates.every(g => g && typeof g === 'object' && 'name' in g)
  };
  let drawn = 0;
  const walk = (x, at) => {
    if (Array.isArray(x)) { x.forEach((v, i) => walk(v, at + '[' + i + ']')); return; }
    if (!x || typeof x !== 'object') return;
    const p = Object.keys(isPicture).find(k => isPicture[k](x));
    if (!p) { Object.keys(x).forEach(k => walk(x[k], at + '.' + k)); return; }
    // a page may say only in its own file that labels stand as a bar
    const tries = (p === 'wrap' && !x.style ? ['nest', 'bar'] : [x.style]).map(style => Object.assign({ p }, x, style ? { style } : {})), said = tries.map(it => { try { NETWORK.check({ t: 'network', items: [it] }); return ''; } catch (e) { return e.message; } });
    if (said.every(Boolean)) fail('typeset/gen/' + at + ': the site cannot draw this picture: ' + said[0]);
    drawn++;
  };
  fs.readdirSync(path.join(books, 'typeset', 'gen')).filter(f => /^a2-.*\.json$/.test(f)).forEach(f => walk(read('typeset/gen/' + f), f.replace('.json', '')));
  // data that is not sound is refused
  const two = { A: { at: [0, 0], in: 'A' }, B: { at: [20, 0], in: 'B' } }, map = more => Object.assign({ p: 'net', nodes: two, links: [{ a: 'A', b: 'B' }] }, more), steps = more => Object.assign({ p: 'ladder', who: ['A', 'B'], steps: [{ from: 0, to: 1, say: 'one' }] }, more), gates = (first, more) => Object.assign({ p: 'checks', start: [5, 50], gates: [Object.assign({ name: 'one' }, first), { name: 'two', stops: [1, 0] }] }, more);
  const sound = [map({}), steps({}), { p: 'wrap', layers: [{ name: 'IP' }, { name: 'data' }] }, { p: 'bits', n: 6, prefix: 2, rows: [{ value: 45 }] }, { p: 'nest', n: 16, high: 4, parts: [[0, 4], [4, 12]] },
    { p: 'minutes', from: 1, to: 6, rows: [{ name: 'one', bars: [{ from: 1, to: 4 }, { ask: true }] }] }, { p: 'medium', kind: 'radio' }, { p: 'rounds', rounds: 3, start: 2, ask: 3, wrong: [[2, 1]] }, { p: 'ports', n: 4, groups: [{ name: 'one', ports: [1, 2] }], plugs: { 3: 'camera' }, ask: [3] },
    gates({ stops: [3, 2] }, { ask: ['left 1', 'end'] }), gates({ left: [2, 48] }, { ask: 'one' })];
  sound.forEach((it, i) => networkPicture('a picture of a network, sound ' + (i + 1), it));
  [[{ p: 'lamp' }, 'a kind that is not known'], [map({ answer: 3 }), 'an option that is not known'], [map({ nodes: Object.assign({}, two, { C: { at: [40, 0], kind: 'hub' } }) }), 'a shape that is not there'], [map({ links: [{ a: 'A', b: 'C' }] }), 'a line to a node that is not there'],
    [map({ nodes: { A: two.A, B: { at: [20, 0], kind: 'router', name: 'router', ask: 'name' } } }), 'a blank with its answer beside it'], [map({ links: [{ a: 'A', b: 'B', say: '4', ask: true }] }), 'a box on a line with its answer beside it'], [map({ zones: [{ name: 'at home', around: ['C'] }] }), 'a frame round a node that is not there'],
    [map({ nodes: { A: two.A, B: { at: [5, 0], in: 'B' } } }), 'two nodes on each other'], [steps({ who: ['A', 'B', 'C', 'D', 'E'] }), 'a ladder of five'], [steps({ steps: [{ from: 0, to: 0, say: 'one' }] }), 'a message from a line to itself'], [steps({ steps: [{ from: 0, to: 1, say: 'one', ask: true }] }), 'an open message with its words'],
    [{ p: 'wrap', layers: [{ name: 'IP', bytes: 20, ask: 'bytes' }, { name: 'data' }] }, 'a blank size with its answer'], [{ p: 'wrap', style: 'bar', scale: true, layers: [{ name: 'IP' }, { name: 'data', bytes: 60 }] }, 'a bar to scale with a part of no size'],
    [{ p: 'bits', n: 6, rows: [{ value: 64 }] }, 'a number that needs seven bits'], [{ p: 'bits', n: 32, rows: [{ value: '192.0.2' }] }, 'an address of three numbers'], [{ p: 'bits', n: 6, rows: [{ value: 45 }], names: ['one', 'two'] }, 'two sides without a prefix'],
    [{ p: 'nest', n: 16, high: 4, parts: [[2, 4]] }, 'a part that is no rectangle'], [{ p: 'nest', n: 16, high: 4, mark: [16] }, 'a letterbox that is not there'],
    [{ p: 'minutes', from: 1, to: 6, rows: [{ bars: [{ from: 1, to: 4, ask: true }] }] }, 'an empty place with its answer'], [{ p: 'minutes', from: 1, to: 6, rows: [{ bars: [{ from: 1, to: 9 }] }] }, 'a bar that leaves the scale'], [{ p: 'minutes', from: 1, to: 6, rows: [{ bars: [], cells: [] }] }, 'a row with bars and cells'],
    [{ p: 'medium', kind: 'string' }, 'a medium that is not known'], [{ p: 'rounds', rounds: 3, wrong: [[2, 3]] }, 'a cross on a sheet that is not there'], [{ p: 'rounds', rounds: 9 }, 'a picture of 512 sheets'], [{ p: 'rounds', rounds: 3, ask: [4] }, 'a line in a round that is not there'],
    [{ p: 'ports', n: 6, groups: [{ name: 'one', ports: [1, 2] }], ask: [2] }, 'a port with its group under an empty box'], [{ p: 'ports', n: 6, groups: [{ name: 'a very long name', ports: [1] }] }, 'a name that is wider than its ports'], [{ p: 'ports', n: 16, plugs: { 3: 'camera' } }, 'a device under two rows of ports'],
    [{ p: 'ports', n: 6, mark: { 7: 'a' } }, 'a letter at a port that is not there'], [gates({ stops: [3, 2] }, { ask: 'one' }), 'a check with its answer'], [gates({ left: [2, 48] }, { ask: ['one', 'left 1'] }), 'a field behind a check with its answer'], [gates({ stops: [3, 2] }, { start: [5, 50], ask: 'start' }), 'an empty start with its answer'],
    [gates({}, { ask: 'one' }), 'a field behind a check without number and box'], [gates({ left: [2, 48] }), 'a check without number and box'], [gates({ stops: [3, 2], left: [2, 47] }), 'numbers at a check that do not fit together'], [gates({ stops: [3, 2] }, { ask: 'left 2' }), 'a box behind the last check by a wrong name'], [gates({ stops: [6, 2] }), 'a check that stops more than there are'],
    [gates({ name: 'two', stops: [3, 2] }), 'two checks of one name'], [gates({ stops: [3, 2] }, { names: ['the false ones', 'honest'] }), 'a word that runs into its band'], [gates({ stops: [3, 2] }, { w: 100 }), 'checks that stand too close']].forEach(([it, what]) => {
    let refused = false;
    try { NETWORK.check({ t: 'network', items: [it] }); } catch (e) { refused = true; }
    if (!refused) fail('site/network.js takes ' + what + ' for a picture that it can draw');
  });
  // typed addresses: read as Python's own library reads them, in every form that is right and in many that are not
  const pick = list => list[rnd(list.length)], texts = { v6: ['::', '::1', '1::', '1:2:3:4:5:6:7::', '::2:3:4:5:6:7:8', '1:2:3:4::5:6:7:8', '::ffff:192.0.2.7', '2001:db8::192.0.2', '1:2:3:4:5:6:192.0.2.7', '1:2:3:4:5:6:7:192.0.2.7', '::192.0.2.07'], v4: ['0.0.0.0', '255.255.255.255', '1.2.3', '1.2.3.4.5', '192.0.2.007', '192.0.2.256'], nets: [] };
  for (let i = 0; i < 700; i++) {
    const g = Array.from({ length: 8 }, () => rnd(3) ? 0 : rnd(4) ? rnd(65536) : rnd(16)), zeros = g.map((x, k) => k).filter(k => !g[k]);
    let t = g.map(x => pick([v => v, v => v, v => v.padStart(4, '0'), v => v.toUpperCase()])(x.toString(16)));
    if (zeros.length && rnd(5)) { const from = pick(zeros); let to = from; while (to < 8 && !g[to] && (to === from || rnd(4))) to++; t = t.slice(0, from).join(':') + '::' + t.slice(to).join(':'); } else t = t.join(':');
    texts.v6.push(t);
    const at = rnd(t.length + 1);
    texts.v6.push(pick([() => t.slice(0, at) + t.slice(at + 1), () => t.slice(0, at) + pick(['0', ':', 'f', '.', 'g']) + t.slice(at)])());   // one sign lost, or one too many
    const a = [0, 0, 0, 0].map(() => pick([0, 1, rnd(256), 255])), v = a.join('.'), p = rnd(v.length + 1), n = rnd(33);
    texts.v4.push(v, pick([() => v.slice(0, p) + v.slice(p + 1), () => v.slice(0, p) + pick(['0', '.', '9']) + v.slice(p)])());
    texts.nets.push(v + '/' + n, NETWORK.runs4({ v4: { in: '0.0.0.0/' + n } })[0][rnd(2)].split('.').map((x, k) => a[k] & (n >= 8 * k + 8 ? 255 : n <= 8 * k ? 0 : 256 - Math.pow(2, 8 * k + 8 - n))).join('.') + '/' + n);
  }
  const want = python('addresses', texts), mine = (read, text) => { try { return read(text); } catch (e) { return null; } };
  const said = { v6: texts.v6.map(t => mine(x => { const g = NETWORK.read6(x); return [NETWORK.short6(g), NETWORK.full6(g)]; }, t)), v4: texts.v4.map(t => mine(x => NETWORK.read4(x).join('.'), t)), nets: texts.nets.map(t => mine(x => NETWORK.runs4({ v4: { in: x } })[0], t)) };
  Object.keys(texts).forEach(k => { const i = texts[k].findIndex((t, i) => !same(said[k][i], want[k][i])); if (i >= 0) fail('site/network.js reads "' + texts[k][i] + '" as ' + JSON.stringify(said[k][i]) + ', and Python as ' + JSON.stringify(want[k][i])); });
  // a blank for an address takes what is right, names what is wrong, and is refused when its data are not sound
  const typed = more => Object.assign({ k: 'text', l: 'the address' }, more), host = more => typed(Object.assign({ a: ['192.0.2.70'], d: 'any from 192.0.2.66 to 192.0.2.126', v4: { in: '192.0.2.64/26', host: true, not: ['192.0.2.65'] }, t: [{ v: '192.0.2.128/26', say: 'That is the next network.' }, { v: '192.0.2.130', say: 'This one is taken out of the next network.' }] }, more));
  const six = (v6, a) => typed({ a: [a], v6 }), home = typed({ a: ['192.168.9.4'], d: 'any private one', v4: { in: ['10.0.0.0/8', '172.16.0.0/12', '192.168.0.0/16'] } });
  const tries = [[six(true, '2001:db8::7'), { '2001:0DB8:0:0::0007': '', '2001:db8::8': 'yours is `2001:0db8:0000:0000:0000:0000:0000:0008`', '2001:db8::7::': 'only once', '2001:db8:7': 'Yours has three', '2001:db8::7/64': 'without the /', '2001:dbg::7': '"g" is not one', '192.0.2.7': 'form of an address of version 4' }],
    [six('short', '2001:db8::1:0:0:1'), { '2001:db8:0:0:1::1': '', '2001:DB8::1:0:0:1': '', '2001:db8::1:0:0:0001': 'a shorter way to write it', '2001:db8:0:0:1:0:0:1': 'a shorter way to write it', '2001:db8::1:0:1': 'group by group' }],
    [six('full', '2001:0db8:0000:0000:0000:0000:0000:0007'), { '2001:0DB8:0000:0000:0000:0000:0000:0007': '', '2001:db8::7': 'eight groups of four digits', '2001:db8::8': 'That is another address' }],
    [host({}), { '192.0.2.66': '', '192.0.2.126': '', '192.0.2.64': 'the name of the network itself', '192.0.2.127': 'reaches every device', '192.0.2.65': 'has that address already', '192.0.2.129': 'That is the next network.', '192.0.2.130': 'This one is taken out', '192.0.2.63': 'outside the network', '192.0.2.070': 'begins with a zero', '192.0.2.300': 'up to 255', '192.0.2': 'Yours has three', '192.0..70': 'missing beside a dot', '192,0,2,70': '"," is neither', '192.0.2.70/26': 'without the /', '2001:db8::7': 'form of an address of version 6' }],
    [home, { '10.0.0.1': '', '172.31.0.9': '', '172.32.0.9': 'none of the networks', '8.8.8.8': 'none of the networks' }], [typed({ a: ['192.0.2.70'], v4: true }), { ' 192.0.2. 70 ': '', '192.0.2.71': null }]];
  const before = Object.assign({}, count);   // these blanks are not the site's, so they are not counted
  let judged = 0;
  tries.forEach(([f, list]) => {
    field('a blank for an address, ' + JSON.stringify(f.v4 || f.v6), f);
    Object.keys(list).forEach(t => { const r = NETWORK.judgeTyped(f, t), hint = list[t]; judged++; if (r.ok !== (hint === '') || (hint ? !String(r.hint).includes(hint) : r.hint !== null)) fail('site/network.js says of "' + t + '" for ' + f.a[0] + ': ' + JSON.stringify(r)); });
  });
  Object.assign(count, before);
  [[typed({ a: ['2001:db8::7'] }), 'no version'], [six('shortest', '2001:db8::7'), 'a form that is not known'], [typed({ a: ['2001:db8::7'], v6: true, w: 'wide' }), 'a width of its own'], [six(true, '2606:4700::7'), 'an address of somebody'], [six('full', '2001:db8::7'), 'a short answer where the full one is asked for'],
    [typed({ a: ['2001:db8::7'], v6: true, t: [{ v: '2001:db8::7', say: 'No.' }] }), 'a trap that is right'], [typed({ a: ['192.0.2.70', '192.0.2.71'], v4: true }), 'two answers'], [host({ a: ['192.0.2.64'] }), 'the name of the network as the answer'], [host({ a: ['192.0.2.65'] }), 'an answer that somebody has'],
    [host({ d: null }), 'an answer that does not say which others are right'], [host({ v4: { in: '192.0.2.70/26' } }), 'a network with a 1 behind its prefix'], [host({ v4: { in: '192.0.2.70/31', host: true } }), 'a network without room for a device'], [host({ v4: { in: '8.8.8.0/24' } }), 'a network of somebody'],
    [host({ v4: { in: ['192.0.2.0/24', '192.0.2.64/26'] } }), 'two networks on each other'], [host({ v4: { in: '192.0.2.64/26', not: ['192.0.2.1'] } }), 'an address taken that would not be right'], [host({ t: [{ v: '192.0.2.64/27', say: 'No.' }] }), 'a trap inside the network'],
    [host({ t: [{ v: '192.0.2.0/24', say: 'No.' }, { v: '192.0.2.128/26', say: 'Never.' }] }), 'a trap behind a wider one']].forEach(([f, what]) => { if (!addressFault(f)) fail('tools/check-site.js lets pass a blank for an address with ' + what); });
  // letterboxes to choose: typed in many ways, a hint that never names a box, and data that are not sound
  const run = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => String(a + i)), boxes = more => Object.assign({ k: 'seq', set: true, l: 'the boxes', nest: { p: 'nest', n: 64, high: 8 }, a: run(40, 47), d: '40 to 47', t: [{ v: run(48, 55), say: 'That is the next column.' }] }, more);
  let chosen = 0;
  field('a blank for letterboxes', boxes({})); field('a blank for letterboxes, four of them', boxes({ a: ['3', '20', '21', '60'], d: '3, 20, 21 and 60', t: [] }));
  Object.assign(count, before);
  [['40 to 47', ''], ['40-47', ''], ['40 \u2013 47', ''], ['47 to 40', ''], ['[40, 41, 42, 43, 44, 45, 46, 47]', ''], ['40 to 43, 44, 45 and 46 to 47', ''], ['40 to 44 42 to 47', ''], ['48 to 55', 'That is the next column.'], ['40 to 46', 'All the boxes that you chose belong here. Something is still missing.'], ['41', 'The box that you chose belongs here. Something'],
    ['7', 'The box that you chose does not belong here.'], ['7, 8', 'None of the boxes'], ['39 to 46', '1 of the 8 boxes that you chose does not belong here, and something is missing.'], ['38 to 47', '2 of the 10 boxes that you chose do not belong here. The others are right, and none is missing.'], ['40 to 64', 'There is no box 64. The boxes go from 0 to 63.'], ['all of them', 'such as 2, 5 and 11, or a run such as 2 to 5.'], ['40 to', 'or a run such as'], [',', 'Choose at least one box.']].forEach(([t, hint]) => {
    const r = NETWORK.judgeChosen(boxes({}), t); chosen++;
    if (r.ok !== (hint === '') || (hint ? !String(r.hint).includes(hint) : r.hint !== null)) fail('site/network.js says of the boxes "' + t + '": ' + JSON.stringify(r));
  });
  [[boxes({ set: undefined }), 'an order that counts'], [boxes({ d: undefined }), 'no words for the answer'], [boxes({ d: '40 to 46' }), 'words that say another answer'], [boxes({ nest: { p: 'nest', n: 64, high: 8, mark: [40] } }), 'a box that is filled already'], [boxes({ nest: { p: 'nest', n: 40, high: 8 } }), 'an answer outside its nest'], [boxes({ nest: { p: 'bits', n: 6, rows: [{ value: 4 }] } }), 'another picture'],
    [boxes({ t: [{ v: run(40, 47), say: 'No.' }] }), 'a trap that is right'], [boxes({ t: [{ v: run(1, 2), say: 'One.' }, { v: run(1, 2), say: 'Two.' }] }), 'a trap that never shows'], [boxes({ a: run(0, 63), d: '0 to 63' }), 'every box as the answer']].forEach(([f, what]) => { if (!nestFault(f)) fail('tools/check-site.js lets pass a blank for letterboxes with ' + what); });
  console.log(`site/network.js judges ${chosen} ways to name letterboxes; the site has ${count.boxFields} blanks for letterboxes outside its fresh questions`);
  console.log(`site/network.js reads ${texts.v6.length} addresses of version 6, ${texts.v4.length} of version 4 and ${texts.nets.length} networks as Python does (${[].concat(want.v6, want.v4, want.nets).filter(x => x === null).length} of them are not right in either), and judges ${judged} typed ones`);
  console.log(`site/network.js draws as typeset/network.typ does: ${names.length} shapes, ${Object.keys(samples).length} pictures of one size in both, and the same flaws found in ${Object.keys(faults).length} planted faults; the pages print ${drawn} pictures of networks that the site can draw`);
}

// ---------- 11. site/adt.js against typeset/lists.typ, trees.typ, slots.typ and circles.typ, and the printed pages ----------
{
  const { samples, faults } = read('tools/adt-samples.json'), printed = read('tools/adt-sizes.json'), names = Object.keys(samples);
  const near = (a, b) => typeof a === 'number' && typeof b === 'number' ? Math.abs(a - b) < 0.01 : a && b && typeof a === 'object' && typeof b === 'object' ? same(Object.keys(a).sort(), Object.keys(b).sort()) && Object.keys(a).every(k => near(a[k], b[k])) : a === b;
  const rows = names.filter(k => samples[k].p === 'list' && samples[k].values), trees = names.filter(k => samples[k].p === 'tree');
  if (!same(Object.keys(printed.sizes), names) || !same(Object.keys(printed.rows), rows) || !same(Object.keys(printed.trees), trees)) fail('tools/adt-sizes.json does not belong to these samples: write it again as tools/adt-sizes.typ says');
  names.forEach(k => {
    adtPicture('tools/adt-samples.json, ' + k, samples[k]);
    if (!near(ADT.size(samples[k]), printed.sizes[k])) fail('site/adt.js makes the picture "' + k + '" ' + ADT.size(samples[k]).join(' x ') + ' mm, and the printed half ' + printed.sizes[k].join(' x '));
  });
  rows.forEach(k => { const mine = ADT.chain(samples[k]), part = ['size', 'boxes', 'arrows'].find(x => !near(mine[x], printed.rows[k][x])); if (part) fail('site/adt.js gives the row "' + k + '" other ' + part + ' than typeset/lists.typ: ' + JSON.stringify(mine[part]) + ' / ' + JSON.stringify(printed.rows[k][part])); });
  trees.forEach(k => { if (!near(ADT.places(samples[k]), printed.trees[k])) fail('site/adt.js puts the nodes of the tree "' + k + '" into other rows and columns than typeset/trees.typ: ' + JSON.stringify(ADT.places(samples[k])) + ' / ' + JSON.stringify(printed.trees[k])); });
  // data that is not sound is refused, and the sentence says why
  faults.forEach(([why, it], i) => {
    let said = null;
    try { ADT.check({ t: 'adt', items: [it] }); } catch (e) { said = e.message; }
    if (said === null || !said.includes(why)) fail('tools/adt-samples.json, fault ' + (i + 1) + ': site/adt.js ' + (said === null ? 'takes this picture' : 'says "' + said + '"') + ', and it should say "' + why + '"');
  });
  // what the pages print: a picture of this kind in typeset/gen is one that the site draws too, and holds no answer to its blanks
  const pages = require(path.join(__dirname, 'adt-printed.js'))();
  pages.forEach(([at, it]) => adtPicture('typeset/gen/' + at, it));
  console.log(`site/adt.js draws as the printed half does: ${names.length} pictures of one size in both, ${rows.length} rows and ${trees.length} trees with every box in one place, ${faults.length} planted faults turned down; the pages print ${pages.length} lists, trees, tables and circles that the site can draw`);
}

// ---------- 15. site/neurons.js against typeset/neurons.typ, and the printed pages ----------
{
  const { samples, faults } = read('tools/neurons-samples.json'), printed = read('tools/neurons-sizes.json'), names = Object.keys(samples);
  const near = (a, b, by) => typeof a === 'number' && typeof b === 'number' ? Math.abs(a - b) <= by : Array.isArray(a) && Array.isArray(b) ? a.length === b.length && a.every((x, i) => near(x, b[i], by)) : a === b;
  const other = (k, what, mine, theirs, by) => { if (!near(mine, theirs, by || 0.011)) fail('site/neurons.js gives the picture "' + k + '" other ' + what + ' than typeset/neurons.typ: ' + JSON.stringify(mine).slice(0, 300) + ' / ' + JSON.stringify(theirs).slice(0, 300)); };
  const cells = (rows, open, say) => [].concat(...rows.map((r, i) => r.map((v, j) => open(i, j) ? say + (i + 1) + 'c' + (j + 1) : null))).filter(x => x !== null);
  if (!same(Object.keys(printed), names)) fail('tools/neurons-sizes.json does not belong to these samples: write it again as tools/neurons-sizes.typ says');
  names.forEach(k => {
    const it = samples[k], want = printed[k], P = NEURONS.plan(it);
    nnPicture('tools/neurons-samples.json, ' + k, it);
    other(k, 'sizes', NEURONS.size(it), want.size, 0.5);      // print measures its words, the site counts the width of their letters
    if (it.p === 'layers') {
      ['xs', 'ys', 'under', 'sums'].forEach(x => other(k, { xs: 'places of its layers', ys: 'places of its neurons', under: 'room under its neurons', sums: 'sums' }[x], P[x], want[x]));
      other(k, 'boxes', P.boxes.map(b => [b.w, b.h, b.a || 0]), want.boxes); other(k, 'boxes', P.outW, want.out); other(k, 'outputs', P.outs.slice(1), want.outs);
      other(k, 'lines', P.lines.map(q => q.a.concat(q.b)), want.lines); other(k, 'lines', P.extra.map(q => q.a.concat(q.b)), want.added);
      other(k, 'places for its weights', P.labels.map(x => [x.id, x.x, x.y, x.w, x.h]), want.weights); other(k, 'places to fill in', P.asks, want.asks);
    } else if (it.p === 'window') {
      other(k, 'sheets', P.sheets.map(s => [s.k, s.rows, s.u, s.size, s.sum]), want.sheets.map(s => [s.k, s.rows, s.u, s.size, s.sum]));
      other(k, 'places to fill in', P.sheets.map(s => cells(s.rows, (i, j) => P.open(s.k, i + 1, j + 1), 'r')), want.sheets.map(s => s.open));
      other(k, 'windows', P.wins.map(w => [w.on, [w.r, w.c, w.h, w.l], w.to]), want.windows.map(w => [w.on, w.at, w.to]));
    } else {
      other(k, 'squares', P.u, want.u); other(k, 'ways', P.ways.map(w => [w.line, w.stops.map(s => [s[0] + 1, s[1] + 1])]), want.ways.map(w => [w.line, w.stops]));
      other(k, 'places to fill in', cells(P.G, (i, j) => P.open('v', i, j), 'r').concat(cells(P.G, (i, j) => P.open('a', i, j), 'a')), want.open);
    }
  });
  // data that is not sound is refused, and the sentence says why: the same list and the same sentences as in print
  faults.forEach(([why, it], i) => {
    let said = null;
    try { NEURONS.check({ t: 'nn', items: [it] }); } catch (e) { said = e.message; }
    if (said === null || !said.includes(why)) fail('tools/neurons-samples.json, fault ' + (i + 1) + ': site/neurons.js ' + (said === null ? 'takes this picture' : 'says "' + said + '"') + ', and it should say "' + why + '"');
  });
  // what the pages print: a picture of this kind in typeset/gen is one that the site draws too, and holds no answer to its blanks
  const pages = require(path.join(__dirname, 'neurons-printed.js'))(), of = p => names.filter(k => samples[k].p === p).length;
  pages.forEach(([at, it]) => nnPicture('typeset/gen/' + at, it));
  console.log(`site/neurons.js draws as typeset/neurons.typ does: ${of('layers')} networks with every neuron, line, weight and sum in one place, ${of('window')} sheets with the same maps and windows, ${of('tray')} trays with the same ways, ${faults.length} planted faults turned down; the pages print ${pages.length} networks, sheets and trays that the site can draw`);
}

// ---------- 13. site/tables.js against typeset/tables.typ, and the printed pages ----------
{
  const { samples, faults } = read('tools/db-samples.json'), printed = read('tools/db-sizes.json'), names = Object.keys(samples);
  const near = (a, b) => typeof a === 'number' && typeof b === 'number' ? Math.abs(a - b) < 0.011 : Array.isArray(a) && Array.isArray(b) ? a.length === b.length && a.every((x, i) => near(x, b[i])) : a === b;
  const other = (k, what, mine, theirs) => { if (!near(mine, theirs)) fail('site/tables.js gives the picture "' + k + '" other ' + what + ' than typeset/tables.typ: ' + JSON.stringify(mine).slice(0, 300) + ' / ' + JSON.stringify(theirs).slice(0, 300)); };
  if (!same(Object.keys(printed), names)) fail('tools/db-sizes.json does not belong to these samples: write it again as tools/db-sizes.typ says');
  names.forEach(k => {
    const it = samples[k], want = printed[k];
    dbPicture('tools/db-samples.json, ' + k, it);
    if (it.p === 'er' || it.p === 'star') { const mine = TABLES.plan(it); ['edges', 'boxes', 'paths', 'says'].forEach(x => other(k, { edges: 'edges', boxes: 'boxes', paths: 'lines', says: 'places for its words' }[x], mine[x], want[x])); }
    else if (it.p === 'depends') { const mine = TABLES.plan(it); ['edges', 'lanes', 'letters'].forEach(x => other(k, x, mine[x], want[x])); }
    else if (it.p === 'join') { other(k, 'pairs', TABLES.pairs(it), want.pairs.filter(x => x[1] !== null)); if (it.result) other(k, 'rows in the third table', TABLES.result(it).rows, want.rows); }
    else if (it.p === 'table') other(k, 'columns at the right', TABLES.right(it), want.right);
  });
  // data that is not sound is refused, and the sentence says why
  faults.forEach(([why, it], i) => {
    let said = null;
    try { TABLES.check({ t: 'db', items: [it] }); } catch (e) { said = e.message; }
    if (said === null || !said.includes(why)) fail('tools/db-samples.json, fault ' + (i + 1) + ': site/tables.js ' + (said === null ? 'takes this picture' : 'says "' + said + '"') + ', and it should say "' + why + '"');
  });
  // what the pages print: a picture of this kind in typeset/gen is one that the site draws too, and holds no answer to its blanks
  const pages = require(path.join(__dirname, 'db-printed.js'))(), of = p => names.filter(k => p.includes(samples[k].p)).length;
  pages.forEach(([at, it]) => dbPicture('typeset/gen/' + at, it));
  console.log(`site/tables.js draws as typeset/tables.typ does: ${of(['er', 'star'])} diagrams with every box, line and word in one place, ${of(['depends'])} tables with their lanes, ${of(['join'])} joins with the same rows, ${of(['table'])} tables and ${of(['rel'])} schemas, ${faults.length} planted faults turned down; the pages print ${pages.length} tables, joins and diagrams that the site can draw`);
}

// ---------- 14. site/learning.js against typeset/learning.typ, and the printed pages ----------
{
  const { samples, faults } = read('tools/learning-samples.json'), printed = read('tools/learning-sizes.json'), names = Object.keys(samples);
  // where the width of a word decides, the two may differ by a quarter of a millimetre: the page knows its letters one by one, and the print file also knows pairs of them
  const near = (a, b, far) => typeof a === 'number' && typeof b === 'number' ? Math.abs(a - b) < far : Array.isArray(a) && Array.isArray(b) ? a.length === b.length && a.every((x, i) => near(x, b[i], far)) : a && b && typeof a === 'object' ? same(Object.keys(a).sort(), Object.keys(b).sort()) && Object.keys(a).every(k => near(a[k], b[k], far)) : a === b;
  if (!same(Object.keys(printed), names)) fail('tools/learning-sizes.json does not belong to these samples: write it again as tools/learning-sizes.typ says');
  names.forEach(k => {
    const it = samples[k], want = printed[k];
    mlPicture('tools/learning-samples.json, ' + k, it);
    const mine = LEARNING.plan(it), far = it.p === 'questions' || it.p === 'curves' ? 0.35 : 0.011;
    Object.keys(want).filter(x => it.p !== 'matrix' || x === 'sums').forEach(x => { if (!near(mine[x], want[x], far)) fail('site/learning.js gives the picture "' + k + '" other ' + x + ' than typeset/learning.typ: ' + JSON.stringify(mine[x]).slice(0, 300) + ' / ' + JSON.stringify(want[x]).slice(0, 300)); });
  });
  // data that is not sound is refused, and the sentence says why. The second list holds what only the page has to look at, because JSON does not stop it earlier
  const nine = { p: 'dots', x: { to: 9 }, y: { to: 9 }, dots: [[2, 4], [8, 7]] }, tree = { p: 'questions', ask: 'a?', yes: { leaf: 'b' }, no: { leaf: 'c' } }, four = { p: 'matrix', tp: 1, fn: 2, fp: 3, tn: 4 }, curve = { p: 'curves', x: { at: [1, 2] }, y: { to: 10 }, lines: [{ at: [1, 2] }] }, cut = { p: 'cut', suspects: ['pipe', 'pump'] }, put = (o, more) => Object.assign({}, o, more);
  const more = [
    ['there is no picture "tree"', { p: 'tree' }], ['cap is a line of words', put(nine, { cap: 3 })], ['dot 1 of the list: there is no key "colour"', put(nine, { dots: [{ at: [1, 1], colour: 'red' }] })], ['takes two numbers', put(nine, { dots: [{ at: [1] }] })],
    ['two dots have the number 3', put(nine, { dots: [{ no: 3, at: [2, 4] }, { no: 3, at: [8, 7] }] })], ['ask: there is no place "circles"', put(nine, { ask: ['circles'] })], ['does not meet the field', put(nine, { line: [0, 20] })], ['a line takes two numbers', put(nine, { line: [2] })],
    ['a cut stands on x or on y', put(nine, { cuts: [{ name: 'here' }] })], ['k is a whole number', put(nine, { rings: [{ at: [5, 5], k: 1.5 }] })], ['words: nobody knows the kind "cat"', put(nine, { words: { cat: 'cat' } })],
    ['the box after yes: there is no key "answer"', put(tree, { yes: { leaf: 'b', answer: 1 } })], ['counts takes whole numbers', put(tree, { yes: { leaf: 'b', counts: [1, -2] } })], ['qw, the width of a question, is at least 20', put(tree, { qw: 8 })], ['way is a list of the words yes and no', put(tree, { way: ['left'] })],
    ['yes and no are two different words', put(four, { yes: 'x', no: 'x' })], ['the cell tn is a whole number from 0', put(four, { tn: -1 })], ['letters has one letter for each', put(four, { letters: ['a'] })], ['the sum of the whole is 10 and not 11', put(four, { sums: { all: 11 } })],
    ['three curves at most', put(curve, { lines: [1, 2, 3, 4].map(v => ({ at: [v, v] })) })], ['x needs at, a list of two steps or more', put(curve, { x: { at: [1] } })], ['marks: there is no step 7', put(curve, { marks: [{ x: 7 }] })], ['the learner draws the curves, and lines stands in the data', put(curve, { ask: ['lines'] })],
    ['somebody stands on the list twice', put(cut, { suspects: ['pipe', 'pipe'] })], ['the learner hangs up the box, and box stands in the data', put(cut, { ask: ['box'], box: 3 })], ['There are 4 to 16', put(cut, { floors: 30 })], ['the floor is quiet', put(cut, { marble: 5, quiet: [5] })]
  ];
  [...faults, ...more].forEach(([why, it], i) => {
    let said = null;
    try { LEARNING.check({ t: 'ml', items: [it] }); } catch (e) { said = e.message; }
    if (said === null || !said.includes(why)) fail('machine learning, planted fault ' + (i + 1) + ': site/learning.js ' + (said === null ? 'takes this picture' : 'says "' + said + '"') + ', and it should say "' + why + '"');
  });
  // what the pages print: a picture of this kind in typeset/gen is one that the site draws too, and holds no answer to its blanks
  const pages = require(path.join(__dirname, 'learning-printed.js'))(), of = p => names.filter(k => samples[k].p === p).length;
  pages.forEach(([at, it]) => mlPicture('typeset/gen/' + at, it));
  console.log(`site/learning.js draws as typeset/learning.typ does: ${of('dots')} fields of dots, ${of('questions')} trees of questions, ${of('curves')} pictures of curves and ${of('cut')} cuts with everything in one place, ${of('matrix')} matrices with the same sums, ${faults.length + more.length} planted faults turned down; the pages print ${pages.length} pictures that the site can draw`);
}

// ---------- 7. the fresh questions ----------
const FRESH = require(path.join(__dirname, 'fresh-all.js'));
const marking = Object.assign({}, count);   // what sections 2 to 4 counted, before the fresh questions add theirs
{
  const g3 = read('typeset/gen/b2-0403.json');
  const [h1, h2, h3, h4] = [1, 2, 3, 4].map(n => read('typeset/gen/b2-010' + n + '.json'));
  const [d1, d2, d3, d4] = [1, 2, 3, 4].map(n => read('typeset/gen/b2-020' + n + '.json'));
  const [c1, c2, c3, c4] = [1, 2, 3, 4].map(n => read('typeset/gen/b2-030' + n + '.json'));
  const e1 = read('typeset/gen/b2-0501.json');
  const pages = {
    py: { tally: h1.py_tally, early: h1.py_early, battery: h1.py_battery, mark: h2.py_mark, careful: h3.py_careful, outside: h3.py_outside, sweets: h3.py_sweets,
      way_1: h3.py_way_1, way_2: h3.py_way_2, highest: h4.py_zero, prints: h4.py_prints,
      stools: d3.py_stools, pile_trace: d3.py_trace, two: d3.py_two, typed: d3.py_back, court: d4.py_court, queue_trace: d4.py_trace, round: d4.py_round, buffer: d4.py_buffer,
      game: d2.py_game, floor: d2.py_floor, walk: d2.py_walk, walk_cols: d2.py_walk_cols, gecko: d2.py_gecko, poles: d1.py_poles,
      juice: c1.py_juice, juice_count: c1.py_count,
      situps: c2.py_situps, situps_long: c2.py_long, station: c2.py_station, nested_a: c2.py_nested_a, nested_b: c2.py_nested_b, monday: c2.py_monday,
      letters: c3.py_letters, wafers: c3.py_count, toast: c3.py_toast, moulds: c3.py_moulds, half: c3.py_half, garland_a: c3.py_garland_a, garland_b: c3.py_garland_b, yusheng: c3.py_yusheng,
      count: e1.py_count, mornings: e1.py_mornings, lines_for: e1.py_for, packets: e1.py_packets,
      notices: c4.py_notices, says: c4.py_says, cousin_1: c4.py_cousin_1, cousin_2: c4.py_cousin_2, fog_typed: c4.py_fog_typed, fog_once: c4.py_fog_once, post: c4.py_post,
      count_dish: g1.py_count, has_repeat: g1.py_repeat, linear_search: g2.lin, binary_search: g2.py, bubble_sort: g3.py_bubble, selection_sort: g3.py_selection, bubble_sort_stop: g3.py_stop,
      lunch: g4.py_lunch, off: g4.py_off, back: g4.py_back, echo: g4.py_echo, wash: g4.py_wash, more: g5.py_more, side: g5.py_side, plates: g5.py_plates },
    jv: { count: e1.jv_count, mornings: e1.jv_mornings, lines_for: e1.jv_scanner, packets: e1.jv_packets, juice: c1.jv_juice, situps: c2.jv_situps, station: c2.jv_station, letters: c3.jv_letters, wafers: c3.jv_count, toast: c3.jv_toast, notices: c4.jv_notices, has_repeat: g1.jv_repeat, linear_search: g2.jlin, binary_search: g2.jv, bubble_sort: g3.jv_bubble, selection_sort: g3.jv_selection, bubble_sort_stop: g3.jv_stop, lunch: g4.jv_lunch, wash: g4.jv_wash, more: g5.jv_more }
  };
  for (const lang of ['py', 'jv']) {
    if (!same(Object.keys(FRESH.code[lang]).sort(), Object.keys(pages[lang]).sort())) fail('site/fresh.js: its ' + lang + ' listings are ' + Object.keys(FRESH.code[lang]).sort().join(', ') + ', and this script knows ' + Object.keys(pages[lang]).sort().join(', '));
    for (const name of Object.keys(pages[lang])) if (!same(FRESH.code[lang][name], pages[lang][name])) fail('site/fresh.js: the listing ' + name + ' (' + lang + ') is not the one that the page prints');
  }
  // a flat with a script of its own: its listings have the names of typeset/gen without "py_" and "jv_", and the index says that the page must load it
  const openDoors = index.open.filter(o => o.fresh).map(o => o.door.toLowerCase()).sort();
  if (!same(openDoors, FRESH.doors)) fail('site/fresh/ has a script for ' + (FRESH.doors.join(', ') || 'no flat') + ', and the index names ' + (openDoors.join(', ') || 'none'));
  for (const door of FRESH.doors) {
    const o = index.open.find(x => x.door.toLowerCase() === door), own = FRESH.own[o.code], gen = read('typeset/gen/' + door + '.json');
    if (!own || !FRESH.kinds(o.code).length) fail('site/fresh/' + door + '.js gives no listings or no kinds for ' + o.code);
    // "class" is py_class and jv_class of the unit's page data, "q8" is its q8 (py and jv), "Ride" is Ride of its py and jv. "b3-01-party/cart" is a listing of another page
    for (const lang of ['py', 'jv']) for (const name of Object.keys(own[lang])) {
      const other = name.includes('/'), data = other ? read('typeset/gen/' + name.split('/')[0] + '.json') : gen, n = other ? name.split('/')[1] : name;
      const printed = [data[lang + '_' + n], (data[n] || {})[lang], lang === 'jv' && (data[n] || {}).java, (data[lang] || {})[n]].filter(Array.isArray);
      if (printed.length !== 1 || !same(own[lang][name], printed[0])) fail('site/fresh/' + door + '.js: the listing ' + name + ' (' + lang + ') is not one that the page prints');
    }
  }
  FRESH.dishes.forEach(d => { if (!g1.sheet.includes(d) && !g1.changed.includes(d)) fail('site/fresh.js: the dish "' + d + '" is on no printed sheet of B2.4.1'); });
}
// an expression in n, as a learner may type it and as the page stores it: 2n, n*2, nx2, n+n, n^2
const inN = (text, n) => Function('n', '"use strict"; return ' + text.replace(/x/g, '*').replace(/\^/g, '**').replace(/(\d)n/g, '$1*n') + ';')(n);
const strings = (x, out) => { if (typeof x === 'string') out.push(x); else if (x && typeof x === 'object') Object.keys(x).forEach(k => strings(x[k], out)); return out; };
function freshBlock(where, b) {
  if (b.t === 'row') {
    if (b.cap) words(where + ' caption', b.cap);
    if (!['doors', 'pairs', 'items', 'chars', 'letters', 'hours'].includes(b.what)) fail(where + ': a row of "' + b.what + '"');
    if (b.what === 'hours') {   // a number for each hour of a day, with a bar for it. top: the number of the highest bar, the same in all the rows of a stem
      if (!Array.isArray(b.cells) || b.cells.length !== 24 || b.cells.some(c => !/^\d{1,2}$/.test(c))) fail(where + ': a row of hours needs 24 whole numbers below 100');
      else if (!(b.top >= Math.max(...b.cells.map(Number)))) fail(where + ': a bar of a row of hours is higher than its top');
      return;
    }
    const text = b.what === 'chars' || b.what === 'letters';   // a string on a ruler: one character in each cell, and a space is a character
    if (!Array.isArray(b.cells) || b.cells.length < 2 || b.cells.some(c => text ? !(typeof c === 'string' && c.length === 1 && !/[\t\n\u2013\u2014]/.test(c)) : !pageItem(c))) fail(where + ': a row needs two cells or more, each ' + (text ? 'one character' : 'one item'));
    return;
  }
  if (b.t === 'code') {
    if (b.fold != null) words(where + ' fold', b.fold);
    if (b.java) {
      if (b.lang !== 'python') fail(where + ': Java beside code that is not Python');
      b.java.lines.forEach(l => words(where + ' Java', l, true));
      (b.java.mark || []).forEach(n => { if (!(n >= 1 && n <= b.java.lines.length)) fail(where + ': a marked Java line that is not there'); });
      if (!!(b.mark && b.mark.length) !== !!(b.java.mark && b.java.mark.length)) fail(where + ': lines are marked in one language only');
    }
  }
  if (b.t === 'chart') return flowcharts(where, b);
  block(where, b);   // a block of type "uml" is checked there, as in a model answer
}
// a block of flowcharts: each one is a whole chart that site/chart.js can place, in words that the page may show
const chartCount = { charts: 0 };
function flowcharts(where, b) {
  if (!Array.isArray(b.charts) || !b.charts.length || b.charts.length > 3) fail(where + ': one to three flowcharts stand side by side');
  if (b.cap) fail(where + ': each flowchart has its own caption, and the block has none');
  b.charts.forEach((c, i) => {
    const at = where + ', flowchart ' + (i + 1), d = c.d;
    if (c.cap != null) words(at + ' caption', c.cap);
    if (b.charts.length > 1 && !c.cap) fail(at + ': side by side, every flowchart needs its name');
    if (!d || typeof d.n !== 'object' || !Array.isArray(d.e)) fail(at + ': no boxes or no arrows');
    try { CHART.check(d); } catch (e) { fail(at + ': ' + e.message); }
    Object.keys(d.n).forEach(id => {
      const n = d.n[id], text = d.run && d.run[id] != null ? [n[3], d.run[id]] : [n[3]];
      if (!/^(\d{1,2}|[A-Z]\d)$/.test(id)) fail(at + ': a box called "' + id + '"');
      if (n[2] !== 'dot' && c.numbers !== false && !/^\d+$/.test(id)) fail(at + ': box "' + id + '" has no number to call it by');
      text.forEach(t => String(t).split('\n').forEach(line => words(at + ' box ' + id, line)));
      if (/÷/.test(text.join(' ')) && n[2] !== 'ask') fail(at + ' box ' + id + ': ÷ belongs in the question of a diamond (the page and the model write a whole result of ÷ in different ways)');
      if (String(n[3]).split('\n').some(line => line.length > 26)) fail(at + ' box ' + id + ': a line of more than 26 characters makes a box that is too wide');
    });
    let room;
    try { room = CHART.place(d, { numbers: c.numbers !== false }); } catch (e) { fail(at + ': ' + e.message); }
    if (room.wide > 96) fail(at + ': ' + room.wide.toFixed(1) + ' mm wide. Of a chart of more than 96 mm a phone shows too little at a time');
    chartCount.charts++;
  });
}
// the width that site/book.js gives a text box: room for the longest answer that is expected, right or wrong
function boxWidth(f) {
  if (f.w) return f.w;
  if (f.v4 || f.v6) return f.v4 ? 'v4' : 'v6';   // the page gives every address one width
  const most = Math.max(...f.a.concat(f.d ? [f.d] : [], (f.t || []).map(x => String(x.v))).map(a => a.length));
  return most > 16 ? 'wide' : most > 9 ? 'long' : 'standard';
}
const freshCount = { flats: 0, kinds: 0, questions: 0, blanks: 0, own: 0 };
const asked = [];   // { at, fields, spec }
const ONLY = process.argv.slice(2);   // node tools/check-site.js B3.1.1 checks the fresh questions of that flat alone, while it is being written
for (const code of FRESH.flats().filter(c => !ONLY.length || ONLY.includes(c))) {
  const o = index.open.find(x => x.code === code);
  if (!o) fail('site/fresh.js: flat ' + code + ' is not open');
  const map = read('blueprint/maps/' + o.door.toLowerCase() + '.json'), ids = new Set();
  freshCount.flats++;
  for (const k of FRESH.kinds(code)) {
    const kat = 'fresh ' + code + ' "' + k.id + '"', m = map.questions.find(x => x.q === k.q);
    if (ids.has(k.id) || !/^[a-z][a-z0-9]*$/.test(k.id)) fail(kat + ': the name is taken, or it cannot stand in an address');
    ids.add(k.id);
    if (!m) fail(kat + ': the plan has no question ' + k.q);
    const tag = m.tag || m.dial.split(':')[0];
    if (k.land !== m.landing || k.form !== m.form || k.tag !== tag || !!k.bug !== !!m.bug) fail(kat + ': question ' + k.q + ' of the plan is on landing ' + m.landing + ', a "' + m.form + '" that turns "' + tag + '"' + (m.bug ? ', with a bug' : ''));
    if (k.p && !/^[a-e]$/.test(k.p)) fail(kat + ': part "' + k.p + '"');
    words(kat + ' keeps', k.keeps);
    if (!(k.of >= 5)) fail(kat + ': only ' + k.of + ' questions');
    freshCount.kinds++;
    const specs = [];
    for (let n = 1; n <= k.of; n++) {
      const at = kat + ' No. ' + n;
      let q;
      try { q = FRESH.make(code, k.id, n); } catch (e) { fail(at + ': ' + e.message); }
      if (q.n !== n || q.of !== k.of || q.spec.k !== code + '/' + k.id) fail(at + ': it does not say which question it is');
      if (!same(q, FRESH.make(code, k.id, n))) fail(at + ': made twice, it is not the same question');
      if (!Array.isArray(q.stem) || !q.stem.length) fail(at + ': nothing sets the question');
      q.stem.forEach((b, i) => freshBlock(at + ' stem ' + (i + 1), b));
      // The flowcharts that the page draws are the flowcharts that the question is answered with, each of them once.
      // The second answering is handed the spec only: a chart of the page that the spec does not hold would be checked
      // by nobody, and a chart of the spec that the page does not draw would be answered without being seen
      {
        const isChart = v => !!v && typeof v === 'object' && !Array.isArray(v) && !!v.n && typeof v.n === 'object' && Array.isArray(v.e);
        const drawn = [].concat(...q.stem.map((b, i) => b.t === 'chart' ? b.charts.map((c, ci) => [at + ' stem ' + (i + 1) + ', flowchart ' + (ci + 1), c.d]) : []));
        const held = [];
        Object.keys(q.spec).forEach(key => { const v = q.spec[key]; if (isChart(v)) held.push([key, v]); else if (Array.isArray(v)) v.forEach((x, xi) => { if (isChart(x)) held.push([key + ', chart ' + (xi + 1), x]); }); });
        drawn.forEach(d => { if (!held.some(h => same(h[1], d[1]))) fail(d[0] + ': the spec of the question does not hold this chart, so no second answer was worked out from it'); });
        held.forEach(h => { if (drawn.filter(d => same(d[1], h[1])).length !== 1) fail(at + ': the chart "' + h[0] + '" of the spec is drawn ' + drawn.filter(d => same(d[1], h[1])).length + ' times on the page. A chart that an answer is worked out from is shown once'); });
      }
      q.parts.forEach((p, pi) => {
        if (!(p.m >= 1) || p.m !== p.mk.length) fail(at + ', part ' + (pi + 1) + ': each thing to mark carries one mark');
        const widths = new Set();   // a box that is wider than its neighbour says which of the two answers is the long one
        p.mk.forEach(mk => (mk.f || []).forEach(f => { if (f.k === 'text') widths.add(boxWidth(f)); }));
        if (widths.size > 1) fail(at + ', part ' + (pi + 1) + ': its text boxes differ in width (' + [...widths].join(', ') + '). Pass them through sameWidth');
        p.mk.forEach(mk => { if (mk.pt || !(mk.f && mk.f.length)) fail(at + ', part ' + (pi + 1) + ': a fresh question is marked by the page, so it has blanks only'); });
        (p.show || []).forEach(b => { if (b.t === 'row' || (b.t === 'code' && (b.fold || b.java))) fail(at + ', part ' + (pi + 1) + ': the working shows plain blocks only'); });
      });
      item(at, q);
      // a hole is a value that was never filled in. Java's own null is no hole: in a listing, in a choice, in a typed answer, and in code within a sentence
      const javas = new Set();
      const listed = b => { if (b.t === 'code') b.lines.concat(b.java ? b.java.lines : []).forEach(l => javas.add(l)); };
      q.stem.forEach(listed);
      q.parts.forEach(p => {
        (p.show || []).forEach(listed);
        p.mk.forEach(mk => mk.f.forEach(f => { if (f.k === 'pick') f.o.forEach(o => javas.add(o)); if (f.k === 'text') f.a.concat(f.d ? [f.d] : [], (f.t || []).map(t => t.v)).forEach(a => javas.add(a)); }));
      });
      strings(q, []).forEach(t => {
        const hole = javas.has(t) ? /undefined|NaN|\[object|Infinity/ : /undefined|NaN|\[object|null|Infinity/;
        if (hole.test(t.replace(/= null;/g, '').replace(/\bnull (law|\(or domination\))/g, '').replace(/`[^`]*`/g, code => code.replace(/null/g, '')))) fail(at + ': the text "' + t + '" has a hole in it');
      });
      const fields = [];
      q.parts.forEach(p => p.mk.forEach(mk => mk.f.forEach(f => fields.push(f))));
      asked.push({ at, fields, spec: q.spec });
      specs.push(JSON.stringify(q.spec));
      freshCount.questions++;
      freshCount.blanks += fields.length;
    }
    specs.forEach((sp, i) => { if (sp === specs[(i + 1) % specs.length]) fail(kat + ': No. ' + (i + 1) + ' and the one after it are the same question'); });
    if (new Set(specs).size < 0.9 * specs.length) fail(kat + ': only ' + new Set(specs).size + ' of its ' + specs.length + ' questions differ');
  }
}
{
  const mirror = python('fresh', asked.map(a => a.spec));
  asked.forEach((a, i) => {
    const want = mirror[i];
    if (want.length !== a.fields.length) fail(a.at + ': ' + a.fields.length + ' blanks, and tools/fresh_answers.py answers ' + want.length);
    a.fields.forEach((f, j) => {
      const w = want[j], at = a.at + ', blank ' + (j + 1) + ' (' + f.l + ')';
      if ((f.k === 'sql') !== !!(w && w.sql)) fail(at + ': a blank for SQL and a second answer with rows (tools/sql_rows.py) belong together');
      if (f.k === 'sql') { sqlBlanks.find(x => x.f === f).want = w; return; }
      const no = () => fail(at + ': the page holds ' + JSON.stringify(f.a) + (f.lo != null ? ' (' + f.lo + ' to ' + f.hi + ')' : '') + ', and the printed code gives ' + JSON.stringify(w));
      if (typeof w === 'number') { if (f.k !== 'num' || f.a !== w || f.lo != null || f.hi != null || f.also) no(); }
      else if (typeof w === 'string') { if (f.k !== 'pick' || f.a.length !== 1 || f.o[f.a[0]] !== w) no(); }
      else if (Array.isArray(w)) { if (f.k !== 'seq' || f.set || !same(f.a, w)) no(); }
      else if (w.set) { if (f.k !== 'seq' || !f.set || !same(f.a.slice().sort(), w.set.map(String).sort())) no(); }   // a row whose order does not count
      else if (w.rule) {   // a typed rule of logic: what it gives in every row of its truth table, and what it may be made of
        const b = f.bool || { vars: '' };
        if (f.k !== 'text' || b.vars !== w.vars || !same(GATES.column(f.a[0], b.vars), w.rule) || b.most !== w.most || !same(b.only, w.only)) no();
      }
      else if (w.v6) { if (f.k !== 'text' || f.v6 !== (w.form || true) || NETWORK.typed({ v6: true }, f.a[0]) !== w.v6) no(); }   // an address of version 6 in its shortest form, and the form that is asked for
      else if (w.v4) { if (f.k !== 'text' || !f.v4 || !same(NETWORK.runs4(f), w.v4) || !same(f.v4.not || [], w.not || [])) no(); }   // the runs of addresses of version 4 that are right, and those that others have
      else if (w.text) {   // every form of the answer that the page takes, and whether capital letters and spaces count
        const form = w.exact ? pageExact : w.code ? pageCode : pageText;
        if (f.k !== 'text' || !!f.exact !== !!w.exact || !!f.code !== !!w.code || !same(f.a.slice().sort(), w.text.map(form).sort())) no();
      }
      else if (w.range) {
        if (f.k !== 'num' || f.lo !== w.range[0] || f.hi !== w.range[1] || !f.d || f.also) no();
      } else if (w.runs) {
        const mine = f.k === 'num' && f.lo != null ? [[f.lo, f.hi]].concat(f.also || []).sort((x, y) => x[0] - y[0]).map(r => [r[0], r[1] >= 99999 ? null : r[1]]) : null;
        if (!mine || !same(mine, w.runs) || !f.d) no();
      } else if (w.counts) {
        if (f.k !== 'text') no();
        f.a.forEach(t => { if (!same([1, 2, 3, 4, 5, 6].map(n => inN(t, n)), w.counts)) fail(at + ': the answer "' + t + '" does not give the counts ' + w.counts.join(', ')); });
        (f.t || []).forEach(t => { if (same([1, 2, 3, 4, 5, 6].map(n => inN(t.v, n)), w.counts)) fail(at + ': the trap "' + t.v + '" gives the right counts'); });
      } else if (w.own) {
        if (f.k !== 'own' || !same(Object.keys(f.want).sort(), Object.keys(w.own).sort()) || Object.keys(w.own).some(key => f.want[key] !== w.own[key])) no();
        freshCount.own++;
      } else fail(at + ': tools/fresh_answers.py gave ' + JSON.stringify(w));
    });
  });
}
if (stale.size) fail(stale.size + ' texts name a place that the estate does not have:\n  ' + [...stale.values()].slice(0, 12).join('\n  '));
console.log(`site/fresh.js agrees with the printed code: ${freshCount.questions} fresh questions of ${freshCount.kinds} kinds in ${freshCount.flats} units, ${freshCount.blanks} blanks (${freshCount.own} rows of the learner's own), each answered again by tools/fresh_answers.py`);
console.log(`All the site's data agrees with the plans: ${index.open.length} units, ${(index.parties || []).length} problem sets, ${marking.blanks} blanks (${marking.picks} choices, ${marking.owns} rows of the learner's own), ${marking.points} points, ${marking.traps} traps.` +
  (count.umlBlocks ? ` Class diagrams: ${count.umlBlocks} blocks (${count.classes} class boxes, ${count.objects} objects, ${count.names} pictures of names and objects, ${count.lines} single lines, ${count.diagrams} diagrams of several classes), and ${count.umlLines} typed lines of a class box.` : '') +
  (count.logicBlocks || count.expressions ? ` Logic: ${count.logicPictures} pictures and tables in ${count.logicBlocks} blocks, and ${count.expressions} typed expressions.` : '') +
  (count.networkBlocks || count.typedAddresses ? ` Networks: ${count.networkPictures} pictures in ${count.networkBlocks} blocks, and ${count.typedAddresses} blanks for an address.` : '') +
  (count.dbBlocks ? ` Databases: ${count.dbPictures} tables and diagrams in ${count.dbBlocks} blocks.` : '') +
  (count.mlBlocks ? ` Machine learning: ${count.mlPictures} drawings in ${count.mlBlocks} blocks.` : '') +
  (count.adtBlocks ? ` Lists and trees: ${count.adtPictures} pictures in ${count.adtBlocks} blocks.` : '') +
  (count.nnBlocks ? ` Neurons, sheets and trays: ${count.nnPictures} pictures in ${count.nnBlocks} blocks.` : ''));

// ---------- 12. typed SQL ----------
try { execFileSync('python3', [path.join(__dirname, 'make-db.py'), '--check'], { encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'] }); } catch (e) { fail('tools/make-db.py: ' + String(e.stderr || e.message).trim().split('\n').pop()); }
SQLCHECK.run(sqlBlanks, fail).then(n => console.log(`Typed SQL: the judge gives ${n.samples} sample answers their ${n.codes} kinds of verdict. ${n.blanks ? n.blanks + ' blanks for SQL: each model is right on both sets of rows, ' + n.wrong + ' wrong queries are turned down as listed, ' + n.hints + ' of them with a hint, and ' + n.again + ' fresh questions are answered again in Python.' : 'No page has a blank for SQL yet.'}`)).catch(e => fail('typed SQL: ' + (e && e.stack || e)));
