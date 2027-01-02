/* Every picture of a list, a tree, a hash table or two circles that the pages of Blk 6, Level 3 print, as an item for
   site/adt.js. The data of the pages (typeset/gen/b4-*.json) have no "p", because a page calls the printed function by its
   name, so the kind is told from the keys. tools/check-site.js and tools/test-site.js adt draw each of them.
     require('./adt-printed.js')() gives [[where, item], ...] */
'use strict';
const fs = require('fs');
const path = require('path');
const dir = path.join(__dirname, '..', 'typeset', 'gen');
const RINGS = ['names', 'first', 'both', 'second', 'fill', 'ask', 'inside', 'small'];
function kind(x) {
  if (Array.isArray(x)) return x.length && x.every(n => n && typeof n === 'object' && 'key' in n && 'parent' in n) ? 'tree' : null;
  if (Array.isArray(x.size) && Array.isArray(x.boxes)) return 'list';
  if (Array.isArray(x.keys) && x.keys.length && x.keys.every(Array.isArray)) return 'slots';
  return RINGS.slice(1, 6).some(k => k in x) && Object.keys(x).every(k => RINGS.includes(k)) ? 'circles' : null;
}
module.exports = () => {
  const out = [];
  const walk = (x, at) => {
    if (!x || typeof x !== 'object') return;
    const p = kind(x);
    if (p) out.push([at, p === 'tree' ? { p, nodes: x } : Object.assign({ p }, x)]);
    else Object.keys(x).forEach(k => walk(x[k], at + '.' + k));
  };
  fs.readdirSync(dir).filter(f => /^b4-.*\.json$/.test(f)).sort().forEach(f => walk(JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')), f.replace('.json', '')));
  return out;
};
