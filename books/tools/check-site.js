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
      are wrong answers. In a choice, the right option does not stand out as the longest.
   5. The words follow the rules of the pages: no long dashes, no double spaces, only the two marks that
      the page can draw.
   6. site/sims.js, which runs a learner's own row in the browser, counts the same looks and swaps as the
      printed Python does, on 400 rows. Each example answer of that kind does what its blank asks for.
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
const pageText = s => String(s).trim().toLowerCase().replace(/\s+/g, '').replace(/[×·]/g, '*').replace(/²/g, '^2').replace(/\u2212/g, '-').replace(/÷/g, '/');
const pageItem = s => typeof s === 'string' && s !== '' && !/[\s,;\u2212]/.test(s);
function field(where, f, guessOk) {
  count.blanks++;
  words(where + ' label', f.l);
  if (f.u) words(where + ' unit', f.u);
  if (f.d) words(where + ' shown answer', f.d);
  if (f.guess && !guessOk) fail(where + ': a guess where marks are given');
  if (f.k === 'num') {
    if (typeof f.a !== 'number') fail(where + ': the answer is not a number');
    if ((f.lo != null || f.hi != null) && !(f.lo <= f.a && f.a <= f.hi)) fail(where + ': the answer ' + f.a + ' is outside ' + f.lo + ' to ' + f.hi);
  } else if (f.k === 'pick') {
    count.picks++;
    if (!Array.isArray(f.o) || f.o.length < 2) fail(where + ': a choice needs two options or more');
    f.o.forEach(o => words(where + ' option', o));
    if (new Set(f.o).size !== f.o.length) fail(where + ': an option is there twice');
    if (!Array.isArray(f.a) || !f.a.length || f.a.some(i => !(i >= 0 && i < f.o.length))) fail(where + ': the answer is not one of the options');
    // the right option must not be the only long one: it would give the answer away
    const len = f.o.map(o => o.length), others = len.filter((n, i) => !f.a.includes(i));
    if (f.o.length >= 3 && others.length && Math.min(...f.a.map(i => len[i])) >= 12 && Math.min(...f.a.map(i => len[i])) > 1.3 * Math.max(...others)) fail(where + ': the right option stands out as the longest: ' + JSON.stringify(f.o));
  } else if (f.k === 'text') {
    if (!Array.isArray(f.a) || !f.a.length) fail(where + ': no answer');
    f.a.forEach(a => { words(where + ' answer', a, true); if (pageText(a) !== a) fail(where + ': the page could never match the answer "' + a + '". Store it as "' + pageText(a) + '"'); });
  } else if (f.k === 'seq') {
    if (!Array.isArray(f.a) || !f.a.length || f.a.some(a => !pageItem(a))) fail(where + ': the answer is not a row of items that the page can match');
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
    if (f.k === 'num' && (t.v === f.a || (f.lo != null && f.lo <= t.v && t.v <= f.hi))) fail(where + ': the trap ' + t.v + ' is a right answer');
    if (f.k === 'pick' && (f.a.includes(t.v) || !(t.v >= 0 && t.v < f.o.length))) fail(where + ': the trap ' + t.v + ' is not a wrong option');
    if (f.k === 'text' && (f.a.includes(t.v) || pageText(t.v) !== t.v)) fail(where + ': the trap "' + t.v + '" is a right answer, or the page could never match it');
    if (f.k === 'seq' && (!Array.isArray(t.v) || t.v.some(x => !pageItem(x)) || same(t.v.map(norm), f.a.map(norm)))) fail(where + ': the trap ' + JSON.stringify(t.v) + ' is the right answer, or the page could never match it');
    if (f.k === 'num' && typeof t.v !== 'number') fail(where + ': the trap ' + JSON.stringify(t.v) + ' is not a number');
    if (f.k === 'own') fail(where + ': a row of the learner\'s own takes no traps');
  });
}
function block(where, b) {
  if (b.cap) words(where + ' caption', b.cap);
  if (b.t === 'p') words(where, b.x);
  else if (b.t === 'grid') { if (!b.rows.length || b.rows.some(r => r.length !== b.rows[0].length || /[^#.]/.test(r))) fail(where + ': a grid that is not a rectangle of # and .'); }
  else if (b.t === 'table') { b.head.forEach(h => h && words(where + ' head', h)); b.rows.forEach(r => { if (r.length !== b.head.length) fail(where + ': a row of ' + r.length + ' cells under ' + b.head.length + ' heads'); r.forEach(c => c && words(where + ' cell', c)); }); }
  else if (b.t === 'code') { if (!['python', 'java', 'text'].includes(b.lang)) fail(where + ': code in "' + b.lang + '"'); b.lines.forEach(l => words(where + ' code', l, true)); (b.mark || []).forEach(n => { if (!(n >= 1 && n <= b.lines.length)) fail(where + ': a marked line that is not there'); }); }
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
        if (!Array.isArray(mk.src) || !mk.src.length || mk.src.some(c => !party.flats.includes(c))) fail(mat + ': it does not say which flat of the floor it came from');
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
  const onFloor = flats.filter(f => f.code.startsWith(p.code + '.')).map(f => f.code);
  if (d.v !== 1 || d.kind !== 'party') fail(at + ': not a party of version 1');
  if (!same(d.flats, onFloor) || !same(p.flats, onFloor)) fail(at + ': its flats are not the flats of the floor');
  onFloor.forEach(c => { if (!index.open.some(o => o.code === c)) fail(at + ': flat ' + c + ' is not open, so its window could never be visited'); });
  for (const [k, v] of [['code', plan.code], ['door', plan.door], ['title', plan.title], ['pages', plan.pages], ['time', plan.time], ['boxes', plan.box_totals]]) if (!same(d[k], v)) fail(at + ': ' + k + ' is ' + JSON.stringify(d[k]) + ', and the plan says ' + JSON.stringify(v));
  if (d.questions.length !== plan.questions.length) fail(at + ': ' + d.questions.length + ' questions, and the plan has ' + plan.questions.length);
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
  console.log(`${at} ${d.title}: ${d.questions.length} questions, marks ${total.sl} and ${total.hl} more for HL, ${nboxes} thick boxes that add up to ${boxes.sl} and ${boxes.sl + boxes.hl}`);
}

// ---------- 6. the sorts that the page runs, against the printed Python ----------
const gen = read('typeset/gen/b2-0403.json');
let seed = 20261230;
const rnd = n => { seed = (seed * 1103515245 + 12345) % 2147483648; return Math.floor(seed / 2147483648 * n); };
const rows = [];
for (let i = 0; i < 400; i++) { const len = 1 + rnd(8), row = []; for (let j = 0; j < len; j++) row.push(20 + rnd(i % 3 ? 30 : 5)); rows.push(row); }   // every third row has repeats
const py = [
  'import json, sys',
  'gen = json.load(open(sys.argv[1]))',
  'class N(int):',
  '    looks = 0',
  '    def __gt__(self, other):',
  '        N.looks += 1',
  '        return int(self) > int(other)',
  '    def __lt__(self, other):',
  '        N.looks += 1',
  '        return int(self) < int(other)',
  'class Row(list):',
  '    writes = 0',
  '    def __setitem__(self, i, v):',
  '        Row.writes += 1',
  '        list.__setitem__(self, i, v)',
  'def run(lines, name, row):',
  '    space = {}',
  '    exec("\\n".join(lines), space)',
  '    N.looks = 0; Row.writes = 0',
  '    a = Row(N(x) for x in row)',
  '    space[name](a)',
  '    return {"row": [int(x) for x in a], "looks": N.looks, "swaps": Row.writes // 2}',
  'short = [l.replace("range(n - 1)", "range(n - 2)") for l in gen["py_bubble"]]',
  'assert short != gen["py_bubble"] and sum(a != b for a, b in zip(short, gen["py_bubble"])) == 1',
  'out = []',
  'for row in json.load(sys.stdin):',
  '    out.append({"bubble": run(gen["py_bubble"], "bubble_sort", row), "selection": run(gen["py_selection"], "selection_sort", row), "short": run(short, "bubble_sort", row)["row"]})',
  'print(json.dumps(out))'
].join('\n');
const printed = JSON.parse(execFileSync('python3', ['-c', py, path.join(books, 'typeset/gen/b2-0403.json')], { input: JSON.stringify(rows), encoding: 'utf8', maxBuffer: 1 << 26 }));
rows.forEach((row, i) => {
  const want = printed[i], at = 'site/sims.js on the row ' + row.join(', ') + ': ';
  for (const name of ['bubble', 'selection']) {
    const got = SIMS.sorts[name](row);
    if (!same(got.row, want[name].row) || got.swaps !== want[name].swaps || got.looks !== want[name].looks) fail(at + name + ' sort gives ' + JSON.stringify(got) + ', and the printed code gives ' + JSON.stringify(want[name]));
  }
  const s = SIMS.swaps(row);
  if (s.bubble !== want.bubble.swaps || s.selection !== want.selection.swaps) fail(at + 'the swaps differ from the printed code');
  if (row.length >= 2) {
    const t = SIMS.short(row), inOrder = want.short.every((x, j) => j === 0 || want.short[j - 1] <= x);
    if (t.out !== want.short.join(', ') || t.wrong !== !inOrder) fail(at + 'one pass too few gives ' + t.out + ', and the printed code with range(n - 2) gives ' + want.short.join(', '));
  }
});
console.log(`site/sims.js: the same rows, looks and swaps as the printed Python on ${rows.length} rows`);
console.log(`All the site's data agrees with the plans: ${index.open.length} flats, ${(index.parties || []).length} party, ${count.blanks} blanks (${count.picks} choices, ${count.owns} rows of the learner's own), ${count.points} points, ${count.traps} traps.`);
