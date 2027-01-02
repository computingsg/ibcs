/* Compares the pages that Typst made with the plan of each flat and of each problem set.
   Run after a build:  node books/tools/check-pages.js typeset/sample.typ typeset/blk-5-level-4.typ
   typeset/flat.typ leaves a record for every flat, landing, question, part with marks, door and letter,
   and for every problem set ("party" in the code) and its questions. This script reads the records in the
   order of the pages and checks them against blueprint/maps and blueprint/parties: the number of pages, the
   order of the questions, their landings, the marks, the doors and the letters, that every key plan takes one
   page, and that a flat and a set start on a left-hand page where the pages are bound.
   It stops with an error at the first difference. */
const fs = require('fs');
const path = require('path');
const { execFile } = require('child_process');
const books = path.join(__dirname, '..');
const read = (p) => JSON.parse(fs.readFileSync(path.join(books, p), 'utf8'));
const flats = read('blueprint/flats.json').flats;
const forms = read('blueprint/registers.json').forms.map((f) => f.name);
const fail = (message) => { console.error('FAILED: ' + message); process.exit(1); };

const files = process.argv.slice(2);
if (!files.length) fail('name at least one Typst file, for example typeset/sample.typ');
const partyPlan = (code) => { const [b, f] = code.split('.'); return read('blueprint/parties/' + b.toLowerCase() + '-' + f.padStart(2, '0') + '.json'); };
const left = (ends) => ends.map(([n, y]) => `${n}: ${Math.round(277 - y)}`).join('  ');
// the records of one Typst file, as its pages leave them
const recordsOf = (file) => new Promise((resolve) => execFile('typst', ['eval', 'query(<plan>).map(it => it.value)', '--in', path.join(books, file), '--root', books,
  '--font-path', path.join(books, 'typeset/fonts/ttf'), '--ignore-system-fonts'], { encoding: 'utf8', maxBuffer: 1 << 26 },
(error, out, said) => (error || /unknown font family/.test(said) ? fail(`${file}: ${said || error.message}`) : resolve(JSON.parse(out)))));   // without the book's fonts every height is wrong
let checked = 0, parties = 0, keys = 0;
const check = (file, records) => {
  const bound = /bound: true/.test(fs.readFileSync(path.join(books, file), 'utf8'));
  let flat = null, party = null, item = null, landing = 0;
  const close = () => {
    const where = flat ? flat.code : party ? 'set ' + party.code : file;
    if (item && item.t === 'q' && !item.own && item.sum !== item.marks) fail(`${where}: the parts of question ${item.q} carry ${item.sum} marks, and the plan says ${item.marks}`);
    item = null;
  };
  const keyPage = new Map();
  for (const r of records) {
    // a key plan is one page: the record at its end must be on the page where it began
    if (r.t === 'key') { keyPage.set(r.code, r.page); continue; }
    if (r.t === 'key-end') {
      if (!keyPage.has(r.code)) fail(`${file}: the key plan of ${r.code} ends and never began`);
      const pages = r.page - keyPage.get(r.code) + 1;
      if (pages !== 1) fail(`the key plan of ${r.code} takes ${pages} pages, and a key plan is one page`);
      keyPage.delete(r.code);
      keys++;
      continue;
    }
    if (r.t === 'party') {
      if (flat) fail(`${flat.code}: the flat does not end before the set of ${r.code} begins`);
      if (party) fail(`set ${party.code}: the set does not end before the set of ${r.code} begins`);
      if (bound && r.page % 2) fail(`set ${r.code}: it starts on page ${r.page}, and the two pages of a set face each other`);
      party = { code: r.code, page: r.page, plan: partyPlan(r.code), q: 0, ends: [] };
      continue;
    }
    if (party && r.t !== 'key') {
      // a problem set: its questions in order, the marks of their parts, and its two pages
      const at = 'set ' + party.code + ': ', qs = party.plan.questions;
      if (r.t === 'page') party.ends.push([r.page - party.page + 1, r.y]);
      else if (r.t === 'q') {
        close();
        if (r.party !== party.code) fail(at + `question ${r.q} belongs to ${r.party || 'a flat'}`);
        if (r.q !== party.q + 1) fail(at + `question ${r.q} follows question ${party.q}`);
        const planned = qs[r.q - 1];
        if (!planned) fail(at + `question ${r.q} is not in the plan`);
        if (r.marks !== planned.sl + planned.hl) fail(at + `question ${r.q} carries ${r.marks} marks, and the plan says ${planned.sl + planned.hl}`);
        party.q = r.q;
        item = { t: 'q', q: r.q, marks: r.marks, own: r.own, sum: 0 };
      } else if (r.t === 'm') {
        if (!item || item.own) fail(at + `${r.m} marks are printed outside a question that has parts` + (item ? ` (question ${item.q})` : ''));
        item.sum += r.m;
      } else if (r.t === 'end') {
        close();
        if (party.q !== qs.length) fail(at + `the pages have ${party.q} questions, and the plan has ${qs.length}`);
        const pages = r.page - party.page + 1;
        if (pages !== party.plan.pages) fail(at + `the set takes ${pages} pages, and its size is ${party.plan.pages}`);
        const sl = qs.reduce((n, q) => n + q.sl, 0), hl = qs.reduce((n, q) => n + q.hl, 0);
        console.log(`set ${party.code}: ${pages} pages, ${party.q} questions, ${sl} marks for SL and ${hl} more for HL, as planned.`);
        party.ends.push([pages, r.y]);
        console.log(`   millimetres left at the foot of each page  ${left(party.ends)}`);
        parties++;
        party = null;
      } else fail(at + `a record of kind "${r.t}" stands in a set`);
      continue;
    }
    if (r.t === 'flat') {
      if (flat) fail(`${flat.code}: the flat does not end before ${r.code} begins`);
      const f = flats.find((x) => x.code === r.code);
      if (bound && r.page % 2) fail(`${r.code}: it starts on page ${r.page}, and the pages of a flat face each other in pairs`);
      flat = { code: r.code, page: r.page, pages: f.pages, map: read('blueprint/maps/' + f.door.toLowerCase() + '.json'), q: 0, doors: [], letters: [], ends: [] };
      landing = 0;
      continue;
    }
    if (r.t === 'key') continue;
    if (!flat) fail(`${file}: a record of kind "${r.t}" stands outside a flat`);
    const at = flat.code + ': ';
    if (r.t === 'page') { flat.ends.push([r.page - flat.page + 1, r.y]); continue; }
    if (r.t === 'land') { close(); if (r.n !== landing + 1) fail(at + `Landing ${r.n} follows Landing ${landing}`); landing = r.n; }
    else if (r.t === 'q') {
      close();
      if (r.q !== flat.q + 1) fail(at + `question ${r.q} follows question ${flat.q}`);
      const planned = flat.map.questions[r.q - 1];
      if (!planned) fail(at + `question ${r.q} is not in the plan`);
      if (planned.landing !== landing) fail(at + `question ${r.q} is on Landing ${landing}, and the plan puts it on Landing ${planned.landing}`);
      flat.q = r.q;
      item = { t: 'q', q: r.q, marks: r.marks, own: r.own, sum: 0 };
    } else if (r.t === 'm') {
      if (!item || item.t !== 'q' || item.own) fail(at + `${r.m} marks are printed outside a question that has parts` + (item ? ` (question ${item.q})` : ''));
      item.sum += r.m;
    } else if (r.t === 'door') { close(); flat.doors.push(r.door); }
    else if (r.t === 'letter') { close(); flat.letters.push(r.from); }
    else if (r.t === 'end') {
      close();
      const m = flat.map;
      if (flat.q !== m.questions.length) fail(at + `the pages have ${flat.q} questions, and the plan has ${m.questions.length}`);
      if (landing !== 4) fail(at + `the stairs stop at Landing ${landing}`);
      const same = (a, b) => a.length === b.length && [...a].sort().join() === [...b].sort().join();
      if (!same(flat.doors, m.doors.map((d) => d.door))) fail(at + `the pages open doors ${flat.doors.join(', ')}, and the plan opens ${m.doors.map((d) => d.door).join(', ')}`);
      if (!same(flat.letters, m.letters.map((l) => l.from))) fail(at + `the pages have letters from ${flat.letters.join(', ')}, and the plan from ${m.letters.map((l) => l.from).join(', ')}`);
      const pages = r.page - flat.page + 1;
      if (pages !== flat.pages) fail(at + `the flat takes ${pages} pages, and its size is ${flat.pages}`);
      const used = new Set([...m.questions.map((q) => q.form), ...m.doors.map((d) => d.form)]);
      const unused = forms.filter((f) => !used.has(f));
      const marks = m.questions.reduce((n, q) => n + q.marks, 0);
      console.log(`${flat.code}: ${pages} pages, ${flat.q} questions with ${marks} marks, ${flat.doors.length} doors, ${flat.letters.length} letters, as planned.` +
        (unused.length ? ` Forms left to its neighbours: ${unused.join(', ')}.` : ' All eleven forms are used.'));
      // how much of each page is left: the text area ends 277 mm down the page
      flat.ends.push([pages, r.y]);
      if (flat.ends.length > 1) console.log(`   millimetres left at the foot of each page  ${left(flat.ends)}`);
      checked++;
      flat = null;
    } else fail(at + `unknown record "${r.t}"`);
  }
  if (flat) fail(`${flat.code}: the flat has no end`);
  if (party) fail(`set ${party.code}: the set has no end`);
  if (keyPage.size) fail(`${file}: the key plan of ${[...keyPage.keys()].join(', ')} has no end`);
};

// Typst reads four files at a time, and the checks are made and printed in the order of the files
(async () => {
  const waiting = files.map(() => ({}));
  for (const w of waiting) w.promise = new Promise((resolve) => { w.done = resolve; });
  let next = 0;
  const worker = async () => { while (next < files.length) { const i = next++; waiting[i].done(await recordsOf(files[i])); } };
  for (let n = 0; n < 4; n++) worker();
  for (const [i, file] of files.entries()) check(file, await waiting[i].promise);
  console.log(`${checked} unit${checked === 1 ? '' : 's'}${parties ? ` and ${parties} problem set${parties === 1 ? '' : 's'}` : ''} checked against the plan.` +
    (keys ? ` ${keys} key plan${keys === 1 ? '' : 's'}, each on one page.` : ''));
})();
