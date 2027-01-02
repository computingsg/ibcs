/* What a page must know before it loads more: which of the site's own scripts each view needs, and which kinds of fresh question
   the unit has.

   site/uml.js, gates.js, network.js and the others draw a picture, judge a typed answer or follow a program. No page loads them
   all. site/data/index.json has a list for each view of a unit (book, fresh, lab) and for each problem set (book), under "uses".
   site/book.js loads those and then draws. In the list of a lab, "fresh" is the script of the unit's fresh questions, for a lab
   that works with the printed listings. site/data/<door>.json has the name of each kind of fresh question, the question that it
   follows and its part ("kinds"), so that the page of the book can link to them without loading them.

     node books/tools/uses.js                 what the files have to say, unit by unit
     node books/tools/uses.js write           writes it into site/data. This runs after every export of the site's data
     node books/tools/uses.js write A1.1.8    the same for one unit, while it is being written

   All of it is worked out and never typed: from the data of the book's answers, from every fresh question that there is, and
   from the lines of a lab. tools/check-site.js works it out as well, and fails when the files say something else. */
'use strict';
const fs = require('fs');
const path = require('path');
const site = path.join(__dirname, '..', 'site');

// in the order in which a page loads them
const ORDER = ['sims', 'chart', 'uml', 'gates', 'network', 'tables', 'learning', 'adt', 'neurons', 'sql', 'fresh'];
const DRAWS = { chart: 'chart', uml: 'uml', gates: 'gates', network: 'network', db: 'tables', ml: 'learning', adt: 'adt', nn: 'neurons' };   // a block of this type: that script
const JUDGES = f => f.k === 'sql' ? 'sql' : f.k === 'own' ? 'sims' : f.bool ? 'gates' : f.v4 || f.v6 || f.nest ? 'network' : f.uml ? 'uml' : '';     // a blank with this sign
const GLOBAL = { SIMS: 'sims', CHART: 'chart', UML: 'uml', GATES: 'gates', NETWORK: 'network', TABLES: 'tables', LEARNING: 'learning', ADT: 'adt', NEURONS: 'neurons', SQL: 'sql' };   // window.SSBD_SIMS and so on

// what a piece of data needs: a block, a part, a question or a whole page
function look(x, found) {
  if (!x || typeof x !== 'object') return found;
  if (Array.isArray(x)) { for (const y of x) look(y, found); return found; }
  if (typeof x.t === 'string' && Object.prototype.hasOwnProperty.call(DRAWS, x.t)) found.add(DRAWS[x.t]);
  if (x.k) { const j = JUDGES(x); if (j) found.add(j); }
  for (const key in x) if (x[key] && typeof x[key] === 'object') look(x[key], found);
  return found;
}
// what the lines of a script name: window.SSBD_SIMS and its like, and in a lab also a picture such as { t: 'network', ... }
function named(text, found, lab) {
  text = text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
  for (const m of text.matchAll(/\bSSBD_([A-Z]+)\b/g)) if (GLOBAL[m[1]]) found.add(GLOBAL[m[1]]); else if (lab && m[1] === 'FRESH') found.add('fresh');
  if (lab) for (const m of text.matchAll(/\bt\s*:\s*(['"])(\w+)\1/g)) if (Object.prototype.hasOwnProperty.call(DRAWS, m[2])) found.add(DRAWS[m[2]]);
  return found;
}
const inOrder = found => ORDER.filter(n => found.has(n));
const read = (...p) => fs.readFileSync(path.join(site, ...p), 'utf8'), there = (...p) => fs.existsSync(path.join(site, ...p));

// What the page of one unit or problem set needs, view by view, without the empty lists: { book: ['gates'], fresh: ['gates', 'chart'] }.
// fresh: the scripts that its fresh questions need, when the caller has made them all already (freshOf gives the same)
function usesOf(door, fresh) {
  const has = {}, put = (view, found) => { const l = inOrder(found); if (l.length) has[view] = l; };
  put('book', look(JSON.parse(read('data', door + '.json')), new Set()));
  if (fresh) put('fresh', fresh);
  if (there('labs', door + '.js')) put('lab', named(read('labs', door + '.js'), new Set(), true));
  return has;
}
function freshOf(FRESH, code, door) {
  const found = named(read('fresh', door + '.js'), new Set());
  for (const k of FRESH.kinds(code)) for (let n = 1; n <= k.of; n++) { const q = FRESH.make(code, k.id, n); look(q.stem, found); look(q.parts, found); }
  return found;
}
const kindsOf = (FRESH, code) => FRESH.kinds(code).map(k => k.p ? [k.id, k.q, k.p] : [k.id, k.q]);
module.exports = { look, named, inOrder, usesOf, freshOf, kindsOf };

if (require.main === module) {
  const args = process.argv.slice(2), write = args[0] === 'write', codes = args.slice(write ? 1 : 0), file = path.join(site, 'data', 'index.json');
  const raw = read('data', 'index.json'), index = JSON.parse(raw), FRESH = require('./fresh-all.js'), all = [].concat(index.open, index.parties || []).filter(o => !codes.length || codes.includes(o.code));
  let files = 0;
  for (const o of all) {
    const door = o.door.toLowerCase(), own = FRESH.doors.includes(door), uses = usesOf(door, own ? freshOf(FRESH, o.code, door) : null), kinds = own ? kindsOf(FRESH, o.code) : [];
    if (!write) { console.log(o.code.padEnd(7) + ' ' + (Object.keys(uses).map(v => v + ': ' + uses[v].join(', ')).join(' | ') || 'no script') + (kinds.length ? ' | kinds: ' + kinds.map(k => k[1] + (k[2] || '') + ' ' + k[0]).join(', ') : '')); continue; }
    delete o.uses; if (Object.keys(uses).length) o.uses = uses;
    // one line at the end of the unit's data. The rest of the file stays as the exporter wrote it, to the letter
    const was = read('data', door + '.json'), plain = was.replace(/,\n "kinds": (\[[^\n]*\]|\[\n[\s\S]*?\n \])(?=,?\n)/, ''), now = kinds.length ? plain.replace(/\n\}\s*$/, () => ',\n "kinds": ' + JSON.stringify(kinds) + '\n}\n') : plain;
    if (JSON.stringify(JSON.parse(now).kinds || []) !== JSON.stringify(kinds)) throw new Error('site/data/' + door + '.json: its list of kinds could not be written');
    if (now !== was) { fs.writeFileSync(path.join(site, 'data', door + '.json'), now); files++; }
  }
  if (write) {
    const now = JSON.stringify(index, null, 1) + '\n';
    if (now !== raw) fs.writeFileSync(file, now);
    console.log('tools/uses.js: ' + all.length + ' units and problem sets. New: ' + files + ' lists of kinds' + (now !== raw ? ', and the lists of scripts in site/data/index.json' : ''));
  }
}
