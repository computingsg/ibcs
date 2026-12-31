#!/usr/bin/env node
/* Checks the site's marking data against the plans, without a browser.
     node books/tools/check-site.js
   The files in site/data are made by a private step, from the same plans that make the pages and from the
   teacher's answers. This script checks what can be checked in public:
   1. site/data/index.json lists the 112 flats of blueprint/flats.json, and every flat and party that it
      calls open has its data file.
   2. Each flat's data agrees with its plan in blueprint/maps: the title, the pages, the goals, each
      question's landing, form and marks, the doors and the letters. The marks of the parts add up.
   3. Each party's data agrees with its plan in blueprint/parties: the questions, the flats they draw on,
      the marks, the boxes with a thick edge, and what the boxes add up to (the totals printed on the page).
   4. Every blank can be marked: a kind that the page knows, an answer of the right shape, and traps that
      are wrong answers. In a choice, the right option does not stand out as the longest. A width that is
      set for a text box is one that the page knows. Every number box has one width, whatever its answer,
      so a number has at most 8 characters.
   5. The words follow the rules of the pages: no long dashes, no double spaces, only the two marks that
      the page can draw.
   6. site/sims.js, the printed code written again for the browser, does what the printed Python does:
      tools/printed.py runs the printed lines themselves on rows, corridors and numbers made up here.
      Each example answer to "a row of your own" does what its blank asks for.
      A flat without code prints its steps in words. There the model that made the numbers of its pages
      stands in for the printed Python: code/moving_model.py for the trolley of B1.1.2.
   7. site/fresh.js, the fresh questions: every question of every kind is made here, one by one. Each must
      follow the plan of the question that it practises (landing, form and dial), keep to rules 4 and 5, and
      show the listings as the pages print them. The text boxes of one part have one width, so that a wider
      box does not say which answer is the long one. Then tools/fresh_answers.py answers each question again by
      running the printed Python, and the two sets of answers must agree, blank by blank: numbers, choices,
      rows, and every way of typing a text that the page takes.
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

const index = read('site/data/index.json');
const flats = read('blueprint/flats.json').flats;
const floors = read('blueprint/floors.json').names;
const reg = read('blueprint/registers.json');
const formNames = reg.forms.map(f => f.name);

// ---------- 1. the index ----------
if (index.v !== 1) fail('index.json: version ' + index.v);
if (index.flats.length !== flats.length) fail('index.json lists ' + index.flats.length + ' flats, the blueprint has ' + flats.length);
flats.forEach((f, i) => {
  const want = [f.code, f.door, f.title, f.hl ? 1 : 0, f.pages];
  if (!same(index.flats[i], want)) fail('index.json, flat ' + f.code + ': ' + JSON.stringify(index.flats[i]) + ' is not ' + JSON.stringify(want));
});
if (!same(index.floors, floors)) fail('index.json: the names of the floors differ from blueprint/floors.json');
if (!same(Object.keys(index.forms), formNames)) fail('index.json: the forms differ from blueprint/registers.json');
if (!same(index.landings.map(l => l.name), reg.landings.map(l => l.name))) fail('index.json: the landings differ from blueprint/registers.json');
if (!same(index.doors, reg.doors)) fail('index.json: the doors differ from blueprint/registers.json');
const dataFiles = fs.readdirSync(path.join(books, 'site', 'data')).filter(f => f !== 'index.json').sort();
const listed = index.open.map(o => o.door.toLowerCase() + '.json').concat((index.parties || []).map(p => p.door.toLowerCase() + '.json')).sort();
if (!same(dataFiles, listed)) fail('site/data holds ' + dataFiles.join(', ') + ' and index.json opens ' + listed.join(', '));

// ---------- 4 and 5. blanks and words ----------
const count = { blanks: 0, points: 0, traps: 0, owns: 0, picks: 0 };
function words(where, text, code) {
  if (typeof text !== 'string') fail(where + ': not text');
  if (/[\u2013\u2014]/.test(text)) fail(where + ': a long dash in "' + text + '"');
  if (/\t/.test(text)) fail(where + ': a tab');
  if (code) return;
  if (text !== text.trim() || !text) fail(where + ': empty or padded text');
  if (/ {2}/.test(text)) fail(where + ': a double space in "' + text + '"');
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
const formOf = f => f.exact ? pageExact : f.code ? pageCode : pageText;
const pageItem = s => typeof s === 'string' && s !== '' && !/[\s,;\u2212]/.test(s);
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
    if (f.w != null && f.w !== 'long' && f.w !== 'wide') fail(where + ': w is long, wide or left out');
    f.a.forEach(a => { words(where + ' answer', a, true); if (form(a) !== a) fail(where + ': the page could never match the answer "' + a + '". Store it as "' + form(a) + '"'); });
    if (f.exact && !f.a.some(a => pageText(a) !== a)) fail(where + ': exact is set, but no answer has a capital letter or a space');
  } else if (f.k === 'seq') {
    if (!Array.isArray(f.a) || !f.a.length || f.a.some(a => !pageItem(a))) fail(where + ': the answer is not a row of items that the page can match');
    if (f.set != null && f.set !== true) fail(where + ': set is true or left out');
  } else if (f.k === 'own') {
    count.owns++;
    if (typeof SIMS[f.sim] !== 'function') fail(where + ': site/sims.js has no "' + f.sim + '"');
    if (!Array.isArray(f.a) || f.a.length !== f.n) fail(where + ': the example is not a row of ' + f.n);
    const out = SIMS[f.sim](f.a.map(Number));
    Object.keys(f.want).forEach(k => { if (out[k] !== f.want[k]) fail(where + ': the example ' + f.a.join(', ') + ' gives ' + k + ' = ' + out[k] + ', not ' + f.want[k]); });
    (f.tell.match(/\{(\w+)\}/g) || []).forEach(m => { if (!(m.slice(1, -1) in out)) fail(where + ': "' + f.sim + '" gives no ' + m); });
    words(where + ' tell', f.tell);
  } else fail(where + ': a blank of kind "' + f.k + '"');
  (f.t || []).forEach((t, i) => {
    count.traps++;
    words(where + ' trap ' + i, t.say);
    if (f.k === 'num' && (t.v === f.a || (f.lo != null && f.lo <= t.v && t.v <= f.hi) || (f.also || []).some(r => r[0] <= t.v && t.v <= r[1]))) fail(where + ': the trap ' + t.v + ' is a right answer');
    if (f.k === 'pick' && (f.a.includes(t.v) || !(t.v >= 0 && t.v < f.o.length))) fail(where + ': the trap ' + t.v + ' is not a wrong option');
    if (f.k === 'text' && (f.a.includes(t.v) || formOf(f)(t.v) !== t.v)) fail(where + ': the trap "' + t.v + '" is a right answer, or the page could never match it');
    if (f.k === 'seq' && (!Array.isArray(t.v) || t.v.some(x => !pageItem(x)) || same(t.v.map(norm), f.a.map(norm)) || (f.set && same(t.v.map(norm).sort(), f.a.map(norm).sort())))) fail(where + ': the trap ' + JSON.stringify(t.v) + ' is the right answer, or the page could never match it');
    if (f.k === 'num' && typeof t.v !== 'number') fail(where + ': the trap ' + JSON.stringify(t.v) + ' is not a number');
    if (f.k === 'own') fail(where + ': a row of the learner\'s own takes no traps');
  });
}
function block(where, b) {
  if (b.cap) words(where + ' caption', b.cap);
  if (b.t === 'p') words(where, b.x);
  else if (b.t === 'grid') { if (!b.rows.length || b.rows.some(r => r.length !== b.rows[0].length || /[^#.]/.test(r))) fail(where + ': a grid that is not a rectangle of # and .'); }
  else if (b.t === 'table') { b.head.forEach(h => h && words(where + ' head', h)); b.rows.forEach(r => { if (r.length !== b.head.length) fail(where + ': a row of ' + r.length + ' cells under ' + b.head.length + ' heads'); r.forEach(c => c && c.split('\n').forEach(line => words(where + ' cell', line))); }); }
  else if (b.t === 'code') { if (!['python', 'java', 'text', 'file'].includes(b.lang)) fail(where + ': code in "' + b.lang + '"'); b.lines.forEach(l => words(where + ' code', l, true)); (b.mark || []).forEach(n => { if (!(n >= 1 && n <= b.lines.length)) fail(where + ': a marked line that is not there'); }); }
  else if (b.t === 'ul') b.items.forEach(x => words(where + ' item', x));
  else fail(where + ': a block of kind "' + b.t + '"');
}
// one item: its parts add up to "marks" (when given), and each part can earn all of its marks
function item(where, it, marks, party) {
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
    p.mk.forEach((mk, mi) => {
      const mat = at + ', mark ' + (mi + 1);
      if (!(mk.f && mk.f.length) && !mk.pt) fail(mat + ': neither a blank nor a point');
      if (mk.pt) { count.points++; words(mat + ' point', mk.pt); }
      if (!(mk.f && mk.f.length)) seenPoint = true;
      else if (seenPoint) fail(mat + ': a blank after a point that has no blank. Blanks come first in a part');
      if (mk.why) words(mat + ' working', mk.why);
      (mk.f || []).forEach((f, fi) => field(mat + ', blank ' + (fi + 1), f, p.m === 0));
      if (party) {
        if (!Array.isArray(mk.src) || !mk.src.length || mk.src.some(c => !party.flats.includes(c))) fail(mat + ': it does not say which flat of the ' + (party.whole ? 'block' : 'floor') + ' it came from');
      } else if (mk.src) fail(mat + ': only a party says where a mark came from');
    });
    sum += p.m;
  });
  if (marks != null && sum !== marks) fail(where + ': the parts carry ' + sum + ' marks, not ' + marks);
  return sum;
}
const small = (where, list, must) => { if (!Array.isArray(list)) { if (must) fail(where + ': missing'); return; } if (list.length) item(where, { parts: list }, 0); };

// ---------- 2. the flats ----------
for (const o of index.open) {
  const file = o.door.toLowerCase();
  const d = read('site/data/' + file + '.json'), map = read('blueprint/maps/' + file + '.json'), f = flats.find(x => x.code === o.code);
  const at = o.code;
  if (!f || f.door !== o.door) fail(at + ': not a flat of the blueprint');
  if (d.v !== 1 || d.kind !== 'flat') fail(at + ': not a flat of version 1');
  for (const [k, v] of [['code', map.code], ['door', map.door], ['title', map.title], ['level', map.level], ['pages', map.pages], ['goals', map.goals], ['can', map.can], ['block', f.block], ['floor', f.floor], ['flat', f.flat]])
    if (!same(d[k], v)) fail(at + ': ' + k + ' is ' + JSON.stringify(d[k]) + ', and the plan says ' + JSON.stringify(v));
  if (d.stairs.length !== map.questions.length) fail(at + ': ' + d.stairs.length + ' questions, and the plan has ' + map.questions.length);
  let page = 1;
  d.stairs.forEach((q, i) => {
    const m = map.questions[i], qat = at + ' question ' + m.q;
    const tag = m.tag || m.dial.split(':')[0];
    for (const [k, v] of [['q', m.q], ['land', m.landing], ['form', m.form], ['marks', m.marks], ['label', m.label], ['kiasu', m.kiasu], ['bug', m.bug]]) if (!same(q[k], v)) fail(qat + ': ' + k + ' is ' + JSON.stringify(q[k]) + ', and the plan says ' + JSON.stringify(v));
    if (q.tag != null && q.tag !== tag) fail(qat + ': the tag is "' + q.tag + '", and the plan says "' + tag + '"');
    if (q.keeps != null && q.keeps !== m.keeps) fail(qat + ': it keeps "' + q.keeps + '", and the plan says "' + m.keeps + '"');
    if (!formNames.includes(q.form)) fail(qat + ': no form is called ' + q.form);
    if (!(q.page >= page && q.page <= d.pages)) fail(qat + ': page ' + q.page + ' is out of order');
    page = q.page;
    if (!q.can.length || q.can.some(c => !(c >= 0 && c < d.can.length))) fail(qat + ': it names no goal of the flat');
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
  if (!same(o.marks, sum)) fail(at + ': index.json has other marks than the flat');
  const last = !flats.some(x => x.block === f.block && x.floor === f.floor && x.flat === f.flat + 1);
  const nextWant = last ? f.block + '.' + f.floor : f.block + '.' + f.floor + '.' + (f.flat + 1);   // the next flat, or the floor's party after its last flat
  if (d.next !== nextWant) fail(at + ': the next door is ' + d.next + ', not ' + nextWant);
  console.log(`${o.code} ${d.title}: ${d.stairs.length} questions, ${d.doors.length} doors, ${d.letters.length} letters, marks ${sum.stairs} + ${sum.doors} + ${sum.letters} = ${sum.flat}`);
}

// ---------- 3. the parties ----------
for (const p of (index.parties || [])) {
  const file = p.door.toLowerCase();
  const d = read('site/data/' + file + '.json'), plan = read('blueprint/parties/' + file + '.json');
  const at = 'party ' + p.code;
  const [pBlock, pFloor] = p.code.split('.');
  const ofFloor = flats.filter(f => f.code.startsWith(p.code + '.')).map(f => f.code);
  // a top floor with one flat has nothing to mix: its party is the mixed review of the whole block, with a window for each floor
  const whole = ofFloor.length === 1 && !flats.some(f => f.block === pBlock && f.floor > +pFloor);
  const onFloor = whole ? flats.filter(f => f.block === pBlock).map(f => f.code) : ofFloor;
  if (d.v !== 1 || d.kind !== 'party') fail(at + ': not a party of version 1');
  if (d.whole !== (whole ? true : undefined) || p.whole !== (whole ? true : undefined)) fail(at + ': whole is ' + JSON.stringify(d.whole) + ' in its data and ' + JSON.stringify(p.whole) + ' in the index, and the estate says ' + whole);
  if (!same(d.flats, onFloor) || !same(p.flats, onFloor)) fail(at + ': its flats are not the flats of the ' + (whole ? 'block' : 'floor'));
  onFloor.forEach(c => { if (!index.open.some(o => o.code === c)) fail(at + ': flat ' + c + ' is not open, so its window could never be visited'); });
  if (whole) {   // every floor of the block has a mark that comes from that floor alone, so that its window can go dark by itself
    const floorOf = c => c.split('.').slice(0, 2).join('.');
    [...new Set(onFloor.map(floorOf))].forEach(fl => {
      if (!d.questions.some(q => q.parts.some(part => part.mk.some(mk => mk.src.every(c => floorOf(c) === fl))))) fail(at + ': no mark comes from floor ' + fl + ' alone');
    });
  }
  for (const [k, v] of [['code', plan.code], ['door', plan.door], ['title', plan.title], ['pages', plan.pages], ['time', plan.time], ['boxes', plan.box_totals]]) if (!same(d[k], v)) fail(at + ': ' + k + ' is ' + JSON.stringify(d[k]) + ', and the plan says ' + JSON.stringify(v));
  if (d.questions.length !== plan.questions.length) fail(at + ': ' + d.questions.length + ' questions, and the plan has ' + plan.questions.length);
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

// ---------- 7. the fresh questions ----------
const FRESH = require(path.join(books, 'site', 'fresh.js'));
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
  FRESH.dishes.forEach(d => { if (!g1.sheet.includes(d) && !g1.changed.includes(d)) fail('site/fresh.js: the dish "' + d + '" is on no printed sheet of B2.4.1'); });
}
// an expression in n, as a learner may type it and as the page stores it: 2n, n*2, nx2, n+n, n^2
const inN = (text, n) => Function('n', '"use strict"; return ' + text.replace(/x/g, '*').replace(/\^/g, '**').replace(/(\d)n/g, '$1*n') + ';')(n);
const strings = (x, out) => { if (typeof x === 'string') out.push(x); else if (x && typeof x === 'object') Object.keys(x).forEach(k => strings(x[k], out)); return out; };
function freshBlock(where, b) {
  if (b.t === 'row') {
    if (b.cap) words(where + ' caption', b.cap);
    if (!['doors', 'pairs', 'items', 'chars', 'letters'].includes(b.what)) fail(where + ': a row of "' + b.what + '"');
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
  block(where, b);
}
// the width that site/book.js gives a text box: room for the longest answer that is expected, right or wrong
function boxWidth(f) {
  if (f.w) return f.w;
  const most = Math.max(...f.a.concat(f.d ? [f.d] : [], (f.t || []).map(x => String(x.v))).map(a => a.length));
  return most > 16 ? 'wide' : most > 9 ? 'long' : 'standard';
}
const freshCount = { flats: 0, kinds: 0, questions: 0, blanks: 0, own: 0 };
const asked = [];   // { at, fields, spec }
for (const code of FRESH.flats()) {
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
        if (hole.test(t.replace(/= null;/g, '').replace(/`[^`]*`/g, code => code.replace(/null/g, '')))) fail(at + ': the text "' + t + '" has a hole in it');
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
      const w = want[j], at = a.at + ', blank ' + (j + 1) + ' (' + f.l + ')', no = () => fail(at + ': the page holds ' + JSON.stringify(f.a) + (f.lo != null ? ' (' + f.lo + ' to ' + f.hi + ')' : '') + ', and the printed code gives ' + JSON.stringify(w));
      if (typeof w === 'number') { if (f.k !== 'num' || f.a !== w || f.lo != null || f.hi != null || f.also) no(); }
      else if (typeof w === 'string') { if (f.k !== 'pick' || f.a.length !== 1 || f.o[f.a[0]] !== w) no(); }
      else if (Array.isArray(w)) { if (f.k !== 'seq' || f.set || !same(f.a, w)) no(); }
      else if (w.set) { if (f.k !== 'seq' || !f.set || !same(f.a.slice().sort(), w.set.map(String).sort())) no(); }   // a row whose order does not count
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
console.log(`site/fresh.js agrees with the printed code: ${freshCount.questions} fresh questions of ${freshCount.kinds} kinds in ${freshCount.flats} flats, ${freshCount.blanks} blanks (${freshCount.own} rows of the learner's own), each answered again by tools/fresh_answers.py`);
console.log(`All the site's data agrees with the plans: ${index.open.length} flats, ${(index.parties || []).length} ${(index.parties || []).length === 1 ? 'party' : 'parties'}, ${marking.blanks} blanks (${marking.picks} choices, ${marking.owns} rows of the learner's own), ${marking.points} points, ${marking.traps} traps.`);
