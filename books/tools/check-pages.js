/* Compares the pages that Typst made with the plan of each flat.
   Run after a build:  node books/tools/check-pages.js typeset/sample.typ typeset/floor-b2-04.typ
   typeset/flat.typ leaves a record for every flat, landing, question, part with marks, door and letter.
   This script reads the records in the order of the pages and checks them against blueprint/maps:
   the number of pages, the order of the questions, their landings, the marks, the doors and the letters.
   It stops with an error at the first difference. */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const books = path.join(__dirname, '..');
const read = (p) => JSON.parse(fs.readFileSync(path.join(books, p), 'utf8'));
const flats = read('blueprint/flats.json').flats;
const forms = read('blueprint/registers.json').forms.map((f) => f.name);
const fail = (message) => { console.error('FAILED: ' + message); process.exit(1); };

const files = process.argv.slice(2);
if (!files.length) fail('name at least one Typst file, for example typeset/sample.typ');
let checked = 0;
for (const file of files) {
  const out = execFileSync('typst', ['eval', 'query(<plan>).map(it => it.value)', '--in', path.join(books, file), '--root', books,
    '--font-path', path.join(books, 'typeset/fonts/ttf'), '--ignore-system-fonts'], { encoding: 'utf8', maxBuffer: 1 << 26 });
  const records = JSON.parse(out);
  let flat = null, item = null, landing = 0;
  const close = () => {
    if (item && item.t === 'q' && !item.own && item.sum !== item.marks) fail(`${flat.code}: the parts of question ${item.q} carry ${item.sum} marks, and the plan says ${item.marks}`);
    item = null;
  };
  for (const r of records) {
    if (r.t === 'flat') {
      if (flat) fail(`${flat.code}: the flat does not end before ${r.code} begins`);
      const f = flats.find((x) => x.code === r.code);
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
      const left = flat.ends.map(([n, y]) => `${n}: ${Math.round(277 - y)}`).join('  ');
      if (flat.ends.length > 1) console.log(`   millimetres left at the foot of each page  ${left}`);
      checked++;
      flat = null;
    } else fail(at + `unknown record "${r.t}"`);
  }
  if (flat) fail(`${flat.code}: the flat has no end`);
}
console.log(`${checked} flat${checked === 1 ? '' : 's'} checked against the plan.`);
