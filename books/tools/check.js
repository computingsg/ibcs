/* Checks the blueprint of the books against the site's syllabus map and against the rules of a flat.
   Run from anywhere:  node books/tools/check.js
   It also writes books/typeset/gen/estate.json, the list of blocks, floors and flats that the pages draw.
   It stops with an error at the first rule that is broken. */
const fs = require('fs');
const path = require('path');
const books = path.join(__dirname, '..');
const read = (p) => JSON.parse(fs.readFileSync(path.join(books, p), 'utf8'));
let checks = 0;
const must = (ok, message) => { checks++; if (!ok) { console.error('FAILED: ' + message); process.exit(1); } };

/* 1. The syllabus map of the site is the only list of understandings. */
global.window = {};
require(path.join(books, '..', 'content', 'modules.js'));
const modules = global.window.MODULES;
const site = [];
for (const m of modules) m.quests.forEach((q, f) => q.cases.forEach((c, i) =>
  site.push({ code: c[0], title: c[1], hl: !!c[2], block: m.id, floor: f + 1, flat: i + 1 })));

const flats = read('blueprint/flats.json').flats;
const registers = read('blueprint/registers.json');
const kinds = registers.kinds.map((k) => k.name);
must(flats.length === site.length, `flats.json has ${flats.length} flats, the site has ${site.length} understandings`);
flats.forEach((f, i) => {
  const s = site[i];
  must(f.code === s.code, `flat ${i + 1} is ${f.code}, the site has ${s.code} there`);
  must(f.title === s.title, `${f.code}: the title differs from the site`);
  must(f.hl === s.hl, `${f.code}: the HL flag differs from the site`);
  must(f.block === s.block && f.floor === s.floor && f.flat === s.flat, `${f.code}: block, floor or flat is wrong`);
  const door = `${f.block}-${String(f.floor).padStart(2, '0')}${String(f.flat).padStart(2, '0')}`;
  must(f.door === door, `${f.code}: the door code should be ${door}`);
  must(f.code === `${f.block}.${f.floor}.${f.flat}`, `${f.code}: the address does not match the syllabus code`);
  must(kinds.includes(f.kind), `${f.code}: unknown kind "${f.kind}"`);
  must([4, 6, 8].includes(f.pages), `${f.code}: a flat has 4, 6 or 8 pages`);
});

/* 2. The size of the series: a booklet is its flats, an opener and a guide (2), a block party for each floor (2 each)
      and a cover with an about page (2). */
const size = (list) => {
  const floors = new Set(list.map((f) => f.block + '.' + f.floor)).size;
  return list.length ? list.reduce((n, f) => n + f.pages, 0) + 2 + 2 * floors + 2 : 0;
};
const rows = modules.map((m) => {
  const all = flats.filter((f) => f.block === m.id), sl = all.filter((f) => !f.hl);
  return { block: m.id, floors: m.quests.length, flats: all.length, hl: all.length - sl.length, pages: size(all), slPages: size(sl) };
});
const sum = (key) => rows.reduce((n, r) => n + r[key], 0);
must(sum('flats') === 112 && sum('hl') === 44 && sum('floors') === 25, 'the estate is 8 blocks, 25 floors, 112 flats, 44 of them HL only');

/* 3. The registers. */
must(registers.rooms.length === 12, 'a flat has 12 rooms');
must(registers.landings.length === 4, 'the stairs have 4 landings');
must(registers.forms.length === 11, 'there are 11 forms of question');
must(registers.doors.length === 10, 'there are 10 doors');
must(registers.kinds.length === 7, 'there are 7 kinds of idea');
const forms = registers.forms.map((f) => f.name);

/* 4. Every flat that has a map follows the rules of a flat. */
const mapDir = path.join(books, 'blueprint', 'maps');
const settings = read('blueprint/settings.json');
const maps = fs.readdirSync(mapDir).filter((f) => f.endsWith('.json')).sort();
const seenSetting = new Map();
for (const file of maps) {
  const map = read('blueprint/maps/' + file);
  const flat = flats.find((f) => f.code === map.code);
  const at = map.code + ': ';
  must(!!flat, at + 'not a flat of the estate');
  must(map.door === flat.door && map.title === flat.title && map.pages === flat.pages && map.kind === flat.kind, at + 'door, title, pages or kind differ from flats.json');
  must(file === flat.door.toLowerCase() + '.json', at + 'the file should be named ' + flat.door.toLowerCase() + '.json');
  const qs = map.questions;
  must(qs.every((q, i) => q.q === i + 1), at + 'questions are numbered 1, 2, 3 and so on');
  must(qs.every((q, i) => i === 0 || q.landing >= qs[i - 1].landing), at + 'the landings go up and never down');
  for (const n of [1, 2, 3, 4]) must(qs.some((q) => q.landing === n), at + `Landing ${n} has no question`);
  must(qs.filter((q) => q.landing === 4).some((q) => q.form === 'Exam style'), at + 'Landing 4 needs an exam-style question');
  for (const q of qs) {
    must(forms.includes(q.form), at + `question ${q.q} has the unknown form "${q.form}"`);
    must(typeof q.dial === 'string' && q.dial.length > 0 && typeof q.keeps === 'string' && q.keeps.length > 0, at + `question ${q.q} must say what changes and what stays`);
    must(Number.isInteger(q.marks) && q.marks > 0, at + `question ${q.q} needs marks`);
  }
  const doorForms = map.doors.map((d) => d.form);
  for (const d of map.doors) must(forms.includes(d.form) && d.door >= 1 && d.door <= 10, at + `door ${d.door} is not in the register`);
  const used = new Set([...qs.map((q) => q.form), ...doorForms]);
  must(used.size >= 6, at + `only ${used.size} forms are used, and a flat needs 6`);
  if (map.has_code) for (const f of ['Trace', 'Predict', 'Sabo', 'Translate']) must(used.has(f), at + `a flat with code needs a ${f} question`);
  must(map.shown_as.length >= 3, at + 'the idea must be shown in at least three ways');
  must(new Set(map.doors.map((d) => d.door)).size === map.doors.length && map.doors.length >= 4 && map.doors.length <= 5, at + 'a flat opens four or five different doors');
  must(map.letters.some((l) => !l.from.startsWith(flat.block)), at + 'a flat needs mail from another block');
  for (const w of map.wrong_ideas) {
    must(w.caught_at.length > 0, at + `nothing catches the wrong idea "${w.believes}"`);
    for (const c of w.caught_at) {
      const q = /^Q(\d+)$/.exec(c), l = /^letter (.+)$/.exec(c);
      must(c === 'worked example' || (q && +q[1] <= qs.length) || (l && map.letters.some((x) => x.from === l[1])), at + `"${c}" is not a question or a letter of this flat`);
    }
  }
  for (const s of map.settings) {
    must(!seenSetting.has(s), at + `the setting "${s}" is already used in ${seenSetting.get(s)}`);
    seenSetting.set(s, map.code);
    must(settings.used_here.some((u) => u.flat === map.code && s.startsWith(u.setting)), at + `the setting "${s}" is missing from settings.json`);
  }
  const stairs = qs.reduce((n, q) => n + q.marks, 0), doors = map.doors.reduce((n, d) => n + d.marks, 0), letters = map.letters.reduce((n, l) => n + l.marks, 0);
  console.log(`${map.code} ${map.title}: ${qs.length} questions, ${used.size} forms, ${map.doors.length} doors, marks ${stairs} + ${doors} + ${letters} = ${stairs + doors + letters}`);
}

/* 5. Each floor opens all ten doors, once every flat of the floor has a map. */
const byFloor = new Map();
for (const file of maps) {
  const map = read('blueprint/maps/' + file), flat = flats.find((f) => f.code === map.code), key = flat.block + '.' + flat.floor;
  if (!byFloor.has(key)) byFloor.set(key, { doors: new Set(), n: 0 });
  map.doors.forEach((d) => byFloor.get(key).doors.add(d.door));
  byFloor.get(key).n++;
}
for (const [key, v] of byFloor) {
  const total = flats.filter((f) => f.block + '.' + f.floor === key).length;
  if (v.n === total) must(v.doors.size === 10, `floor ${key} opens ${v.doors.size} of the ten doors`);
  else console.log(`Floor ${key}: ${v.n} of ${total} flats have a map, and they open ${v.doors.size} of the ten doors so far.`);
}

/* 6. The estate, as the pages draw it. */
const estate = modules.map((m) => ({
  id: m.id, title: m.title, color: m.color, dark: m.dark, soft: m.soft,
  floors: m.quests.map((q) => ({ id: q.id, title: q.title, units: q.cases.map((c) => ({ code: c[0], title: c[1], hl: !!c[2] })) })),
}));
const out = path.join(books, 'typeset', 'gen', 'estate.json');
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, JSON.stringify(estate) + '\n');

console.log('');
console.log('Block  Floors  Flats  HL only  Pages  Pages (SL build)');
for (const r of rows) console.log(`${r.block}     ${String(r.floors).padStart(6)} ${String(r.flats).padStart(6)} ${String(r.hl).padStart(8)} ${String(r.pages).padStart(6)} ${String(r.slPages).padStart(6)}`);
console.log(`All    ${String(sum('floors')).padStart(6)} ${String(sum('flats')).padStart(6)} ${String(sum('hl')).padStart(8)} ${String(sum('pages')).padStart(6)} ${String(sum('slPages')).padStart(6)}`);
console.log(`\n${checks} checks passed. Wrote typeset/gen/estate.json.`);
