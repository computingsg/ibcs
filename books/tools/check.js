/* Checks the blueprint of the books against the site's syllabus map, the class hours and the rules of a flat and of a block party.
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
  must([4, 6, 8].includes(f.idea_pages), `${f.code}: an idea asks for 4, 6 or 8 pages`);
});

/* 2. Class time. A block's hours are shared among its flats in proportion to the size of their ideas: the SL hours
      among the flats that SL and HL share, the extra HL hours among the HL-only flats. Class time then limits the
      pages: under 50 minutes 4 pages at most, under 90 minutes 6 at most. */
const hours = read('blueprint/hours.json');
for (const level of ['sl', 'hl']) {
  const taught = Object.values(hours.blocks).reduce((n, b) => n + b[level], 0);
  const other = Object.values(hours.other).reduce((n, b) => n + b[level], 0);
  must(taught + other === hours.total[level], `hours.json: the ${level.toUpperCase()} hours do not add up to ${hours.total[level]}`);
}
const ideaPages = (block, hl) => flats.filter((f) => f.block === block && f.hl === hl).reduce((n, f) => n + f.idea_pages, 0);
const classMinutes = (f) => {
  const h = hours.blocks[f.block];
  return (f.hl ? h.hl - h.sl : h.sl) * 60 * f.idea_pages / ideaPages(f.block, f.hl);
};
const cap = (minutes) => (minutes < 50 ? 4 : minutes < 90 ? 6 : 8);
for (const f of flats) {
  const m = classMinutes(f);
  must(f.class_minutes === Math.round(m), `${f.code}: class_minutes should be ${Math.round(m)}`);
  must(f.pages === Math.min(f.idea_pages, cap(m)), `${f.code}: with ${Math.round(m)} minutes of class time the flat has ${Math.min(f.idea_pages, cap(m))} pages`);
}

/* 3. The size of the series: a booklet is its flats, an opener and a guide (2), a block party for each floor (2 each)
      and a cover with an about page (2). */
const size = (list) => {
  const floors = new Set(list.map((f) => f.block + '.' + f.floor)).size;
  return list.length ? list.reduce((n, f) => n + f.pages, 0) + 2 + 2 * floors + 2 : 0;
};
const rows = modules.map((m) => {
  const all = flats.filter((f) => f.block === m.id), sl = all.filter((f) => !f.hl);
  return { block: m.id, floors: m.quests.length, flats: all.length, hl: all.length - sl.length, pages: size(all), slPages: size(sl),
    slHours: hours.blocks[m.id].sl, hlHours: hours.blocks[m.id].hl };
});
const sum = (key) => rows.reduce((n, r) => n + r[key], 0);
must(sum('flats') === 112 && sum('hl') === 44 && sum('floors') === 25, 'the estate is 8 blocks, 25 floors, 112 flats, 44 of them HL only');

/* 4. The registers. */
must(registers.rooms.length === 12, 'a flat has 12 rooms');
must(registers.landings.length === 4, 'the stairs have 4 landings');
must(registers.forms.length === 11, 'there are 11 forms of question');
must(registers.doors.length === 10, 'there are 10 doors');
must(registers.kinds.length === 7, 'there are 7 kinds of idea');
must(registers.sizes.map((s) => s.pages).join() === '4,6,8', 'a flat has 4, 6 or 8 pages');
const forms = registers.forms.map((f) => f.name);
const floorNames = read('blueprint/floors.json').names;
for (const m of modules) for (const q of m.quests) must(typeof floorNames[q.id] === 'string' && floorNames[q.id].length > 0, `floors.json has no short name for floor ${q.id}`);
must(Object.keys(floorNames).length === 25, 'floors.json names 25 floors');

/* 5. Every flat that has a map follows the rules of a flat. Bigger flats use more forms and open more doors. */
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
  const rule = registers.sizes.find((s) => s.pages === flat.pages);
  must(used.size >= rule.forms_at_least, at + `only ${used.size} forms are used, and a flat of ${flat.pages} pages needs ${rule.forms_at_least}`);
  if (map.has_code) for (const f of ['Trace', 'Predict', 'Sabo', 'Translate']) must(used.has(f), at + `a flat with code needs a ${f} question`);
  must(map.shown_as.length >= 3, at + 'the idea must be shown in at least three ways');
  must(Array.isArray(map.can) && map.can.length >= 3 && map.can.length <= 4 && map.can.length <= map.goals.length, at + 'the flat needs three or four short "I can" lines, no more than its goals');
  for (const b of map.before) must(flats.some((x) => x.code === b), at + `"${b}" in before is not a flat`);
  for (const l of map.letters) must(flats.some((x) => x.code === l.from) || modules.some((m) => m.id === l.from), at + `a letter comes from "${l.from}", which is not a flat or a block`);
  must(new Set(map.doors.map((d) => d.door)).size === map.doors.length, at + 'a flat opens each door once');
  must(map.doors.length >= rule.doors[0] && map.doors.length <= rule.doors[1], at + `a flat of ${flat.pages} pages opens ${rule.doors[0]} or ${rule.doors[1]} doors`);
  must(map.letters.some((l) => !l.from.startsWith(flat.block)), at + 'a flat needs mail from another block');
  for (const w of map.wrong_ideas) {
    must(w.caught_at.length > 0, at + `nothing catches the wrong idea "${w.believes}"`);
    for (const c of w.caught_at) {
      const q = /^Q(\d+)(\([a-f]\))?$/.exec(c), l = /^letter (.+)$/.exec(c);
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

/* 5b. Every block party that has a plan follows the rules of a party: the mixed review at the end of a floor.
       It has two pages, its questions draw on every flat of the floor and most of them on two flats or more,
       no form is asked twice, and the questions for SL come first and draw on no flat that is HL only.
       A top floor with one flat has nothing to mix: its party is the mixed review of the whole block. Its questions
       may draw on any flat of the block, and they draw on that one flat and on every floor.
       (A first floor with one flat, as in Blk A3, is not decided: its party has no plan yet.)
       A floor whose flats are all HL only has a party for HL: one paper, with no question and no boxes for SL.
       A plan holds no answers. tools/check-site.js adds up the boxes with a thick edge in the site's data and
       compares them with box_totals here. */
const partyDir = path.join(books, 'blueprint', 'parties');
const partyFiles = fs.existsSync(partyDir) ? fs.readdirSync(partyDir).filter((f) => f.endsWith('.json')).sort() : [];
const partied = new Set();
for (const file of partyFiles) {
  const p = read('blueprint/parties/' + file);
  const at = 'party ' + p.code + ': ';
  const [block, floorNo] = String(p.code).split('.');
  const floor = flats.filter((f) => f.block === block && f.floor === +floorNo);
  must(floor.length > 0, at + 'not a floor of the estate');
  const door = `${block}-${String(floorNo).padStart(2, '0')}`;
  must(p.door === door && file === door.toLowerCase() + '.json', at + `the door code should be ${door} and the file ${door.toLowerCase()}.json`);
  must(p.pages === 2, at + 'a block party has two pages');
  const whole = floor.length === 1 && !flats.some((f) => f.block === block && f.floor > +floorNo);
  const pool = whole ? flats.filter((f) => f.block === block) : floor;
  const hlPaper = pool.every((f) => f.hl);
  const storeys = [...new Set(pool.map((f) => f.floor))];
  const floorMaps = new Map();
  for (const f of pool) {
    const name = 'blueprint/maps/' + f.door.toLowerCase() + '.json';
    must(fs.existsSync(path.join(books, name)), at + `flat ${f.code} has no map yet, and a party needs every flat of its ${whole ? 'block' : 'floor'}`);
    if (fs.existsSync(path.join(books, name))) floorMaps.set(f.code, read(name));
  }
  const qs = p.questions;
  must(Array.isArray(qs) && qs.length >= 4, at + 'a party has at least four questions');
  must(qs.every((q, i) => q.q === i + 1), at + 'questions are numbered 1, 2, 3 and so on');
  for (const q of qs) {
    must(forms.includes(q.form), at + `question ${q.q} has the unknown form "${q.form}"`);
    must(Number.isInteger(q.sl) && Number.isInteger(q.hl) && q.sl >= 0 && q.hl >= 0 && q.sl + q.hl > 0, at + `question ${q.q} needs marks for SL or for HL`);
    must(Array.isArray(q.from) && q.from.length > 0 && q.from.every((c) => floorMaps.has(c)), at + `question ${q.q} must draw on flats of this ${whole ? 'block' : 'floor'}`);
    must(new Set(q.from).size === q.from.length, at + `question ${q.q} names a flat twice`);
    if (q.sl > 0) must(q.from.every((c) => !(pool.find((f) => f.code === c) || {}).hl), at + `question ${q.q} has marks for SL and draws on a flat that is HL only`);
    must(typeof q.mixes === 'string' && q.mixes.length > 0 && q.mixes.length <= 56, at + `question ${q.q}: "mixes" has at most 56 characters, so that the key plan stays one page`);
    must(typeof q.checks === 'string' && q.checks.length > 0 && q.checks.length <= 58, at + `question ${q.q}: "checks" has at most 58 characters, so that the key plan stays one page`);
    must(q.boxes && Number.isInteger(q.boxes.sl) && Number.isInteger(q.boxes.hl) && (q.sl > 0 || q.boxes.sl === 0), at + `question ${q.q} must count its boxes with a thick edge`);
  }
  const firstHl = qs.findIndex((q) => q.sl === 0);
  must(firstHl === -1 || qs.slice(firstHl).every((q) => q.sl === 0), at + 'the questions for SL come first');
  if (hlPaper) must(qs.every((q) => q.sl === 0), at + 'a floor of HL flats has no question for SL');
  else must(qs.some((q) => q.sl > 0), at + 'a party has questions for SL');
  if (pool.some((f) => f.hl)) must(qs.some((q) => q.hl > 0), at + `a ${whole ? 'block' : 'floor'} with HL flats needs a question for HL`);
  for (const f of floor) must(qs.some((q) => q.from.includes(f.code)), at + `no question draws on flat ${f.code}`);
  if (whole) for (const n of storeys) must(qs.some((q) => q.from.some((c) => (pool.find((f) => f.code === c) || {}).floor === n)), at + `no question draws on floor ${n} of the block`);
  must(qs.filter((q) => q.from.length >= 2).length * 2 > qs.length, at + 'most questions of a party draw on two flats or more');
  must(new Set(qs.map((q) => q.form)).size === qs.length, at + 'no form is asked twice at a party');
  must(qs.some((q) => q.form === 'Exam style'), at + 'a party needs an exam-style question');
  // the time printed on the title: 1.5 minutes a mark, to the nearest 5 minutes
  const slMarks = qs.reduce((n, q) => n + q.sl, 0), hlMarks = qs.reduce((n, q) => n + q.hl, 0);
  const minutes = (marks) => Math.round(marks * 1.5 / 5) * 5 + ' minutes';
  must(p.time.sl === minutes(slMarks), at + `${slMarks} marks for SL take ${minutes(slMarks)}`);
  must(p.time.hl === minutes(slMarks + hlMarks), at + `${slMarks + hlMarks} marks for HL take ${minutes(slMarks + hlMarks)}`);
  // the self-check: enough boxes that their total gives no answer away
  const boxes = (key) => qs.reduce((n, q) => n + q.boxes[key], 0);
  must(boxes(hlPaper ? 'hl' : 'sl') >= 4, at + `${hlPaper ? 'HL' : 'SL'} needs at least four boxes with a thick edge`);
  must(Number.isInteger(p.box_totals.sl) && Number.isInteger(p.box_totals.all) && (hlPaper ? p.box_totals.sl === 0 : p.box_totals.sl > 0) && (boxes('hl') === 0 ? p.box_totals.all === p.box_totals.sl : p.box_totals.all > p.box_totals.sl),
    at + 'the totals of the boxes are missing');
  // wrong ideas that come back are wrong ideas of that flat, word for word
  const here = (c) => { const q = /^Q(\d+)$/.exec(c); return q && +q[1] >= 1 && +q[1] <= qs.length; };
  for (const w of p.met_again) {
    must(floorMaps.has(w.flat) && floorMaps.get(w.flat).wrong_ideas.some((x) => x.believes === w.believes), at + `"${w.believes}" is not a wrong idea of flat ${w.flat}`);
    must(w.at.length > 0 && w.at.every(here), at + `"${w.believes}" must be caught at a question of the party`);
    must(w.at.every((c) => qs[+c.slice(1) - 1].from.includes(w.flat)), at + `"${w.believes}" is caught at a question that does not draw on flat ${w.flat}`);
  }
  must(p.met_again.length >= (whole ? storeys.length : floor.length), at + `a party brings back at least one wrong idea for each ${whole ? 'floor of its block' : 'flat of its floor'}, on average`);
  if (whole) for (const n of storeys) must(p.met_again.some((w) => (pool.find((f) => f.code === w.flat) || {}).floor === n), at + `no wrong idea comes back from floor ${n} of the block`);
  for (const w of p.new_here) {
    must(typeof w.believes === 'string' && w.believes.length <= 38 && w.at.length > 0 && w.at.every(here), at + 'a new wrong idea has at most 38 characters and a question that catches it');
    for (const m of floorMaps.values()) must(!m.wrong_ideas.some((x) => x.believes === w.believes), at + `"${w.believes}" is already a wrong idea of flat ${m.code}`);
  }
  // the windows of a party stand for the flats of its floor. Those of a whole block stand for its floors, which have names already
  if (!whole) for (const f of floor) must(typeof p.short[f.code] === 'string' && p.short[f.code].length <= 18, at + `flat ${f.code} needs a short name of at most 18 characters`);
  for (const x of p.facts) must(x.claim && x.source && /^https:\/\//.test(x.url), at + 'a fact needs its claim, its source and an address');
  for (const s of p.settings) {
    must(!seenSetting.has(s), at + `the setting "${s}" is already used in ${seenSetting.get(s)}`);
    seenSetting.set(s, 'party ' + p.code);
    must(settings.used_here.some((u) => u.flat === 'party ' + p.code && s.startsWith(u.setting)), at + `the setting "${s}" is missing from settings.json`);
  }
  partied.add(p.code);
  console.log(`party ${p.code} ${p.title}${whole ? ' (the whole block)' : ''}: ${qs.length} questions in ${new Set(qs.map((q) => q.form)).size} forms, ${qs.filter((q) => q.from.length >= 2).length} of them mix flats, ` +
    `marks ${slMarks} for SL and ${hlMarks} more for HL, ${boxes('sl')} + ${boxes('hl')} boxes with a thick edge`);
}

/* 6. A floor of four flats or more opens all ten doors, and so does every block.
      Both are checked once every flat of the floor or of the block has a map. */
const byFloor = new Map(), byBlock = new Map();
for (const file of maps) {
  const map = read('blueprint/maps/' + file), flat = flats.find((f) => f.code === map.code), key = flat.block + '.' + flat.floor;
  if (!byFloor.has(key)) byFloor.set(key, { doors: new Set(), n: 0 });
  if (!byBlock.has(flat.block)) byBlock.set(flat.block, { doors: new Set(), n: 0 });
  map.doors.forEach((d) => { byFloor.get(key).doors.add(d.door); byBlock.get(flat.block).doors.add(d.door); });
  byFloor.get(key).n++;
  byBlock.get(flat.block).n++;
}
for (const [key, v] of byFloor) {
  const total = flats.filter((f) => f.block + '.' + f.floor === key).length;
  if (v.n < total) console.log(`Floor ${key}: ${v.n} of ${total} flats have a map, and they open ${v.doors.size} of the ten doors so far.`);
  else {
    if (total >= 4) must(v.doors.size === 10, `floor ${key} opens ${v.doors.size} of the ten doors`);
    console.log(`Floor ${key}: all ${total} flats have a map` + (partied.has(key) ? ', and its block party is planned.' : '. Its block party is not planned yet.'));
  }
}
for (const [block, v] of byBlock) {
  const total = flats.filter((f) => f.block === block).length;
  if (v.n === total) must(v.doors.size === 10, `block ${block} opens ${v.doors.size} of the ten doors`);
}
/* The plan must be possible: the flats of a block, and of a floor of four flats or more, have room for ten doors. */
const most = (list) => list.reduce((n, f) => n + registers.sizes.find((s) => s.pages === f.pages).doors[1], 0);
for (const m of modules) {
  const all = flats.filter((f) => f.block === m.id);
  must(most(all) >= 10, `block ${m.id} has room for only ${most(all)} doors`);
  m.quests.forEach((q, i) => {
    const floor = all.filter((f) => f.floor === i + 1);
    if (floor.length >= 4) must(most(floor) >= 10, `floor ${q.id} has room for only ${most(floor)} doors`);
  });
}

/* 7. The estate, as the pages draw it. */
const estate = modules.map((m) => ({
  id: m.id, title: m.title, color: m.color, dark: m.dark, soft: m.soft,
  floors: m.quests.map((q) => ({ id: q.id, title: q.title, units: q.cases.map((c) => ({ code: c[0], title: c[1], hl: !!c[2] })) })),
}));
const out = path.join(books, 'typeset', 'gen', 'estate.json');
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, JSON.stringify(estate) + '\n');

console.log('');
const pad = (v, n) => String(v).padStart(n);
const rate = (pages, h) => (h ? (pages / h).toFixed(1) : '-');
console.log('Block  Floors  Flats  HL only   Pages  Class hours  Pages an hour   SL: pages  hours  pages an hour');
for (const r of rows) console.log(`${r.block}    ${pad(r.floors, 7)}${pad(r.flats, 7)}${pad(r.hl, 9)}${pad(r.pages, 8)}${pad(r.hlHours, 13)}${pad(rate(r.pages, r.hlHours), 15)}${pad(r.slPages, 12)}${pad(r.slHours, 7)}${pad(rate(r.slPages, r.slHours), 15)}`);
console.log(`All   ${pad(sum('floors'), 7)}${pad(sum('flats'), 7)}${pad(sum('hl'), 9)}${pad(sum('pages'), 8)}${pad(sum('hlHours'), 13)}${pad(rate(sum('pages'), sum('hlHours')), 15)}${pad(sum('slPages'), 12)}${pad(sum('slHours'), 7)}${pad(rate(sum('slPages'), sum('slHours')), 15)}`);
const count = (pages) => flats.filter((f) => f.pages === pages).length;
const stairs = flats.reduce((n, f) => n + registers.sizes.find((s) => s.pages === f.pages).stairs_questions, 0);
const doorsLow = flats.reduce((n, f) => n + registers.sizes.find((s) => s.pages === f.pages).doors[0], 0);
console.log(`\nFlats of 4, 6 and 8 pages: ${count(4)}, ${count(6)}, ${count(8)}. Planned questions on the stairs: about ${stairs}. Doors: ${doorsLow} to ${most(flats)}.`);
console.log(`\n${checks} checks passed. Wrote typeset/gen/estate.json.`);
