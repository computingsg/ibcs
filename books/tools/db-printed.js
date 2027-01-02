/* Every table, join and diagram of entities that the pages of Blk 3 print, as an item for site/tables.js. The data of a page
   (typeset/gen/a3-*.json) name the kind in "p", or the kind is told from the keys: a table has rows and nothing but keys of a table,
   and a name with columns alone is a schema.
   tools/check-site.js and tools/test-site.js db draw each of them.
     require('./db-printed.js')() gives [[where, item], ...] */
'use strict';
const fs = require('fs');
const path = require('path');
const T = require(path.join(__dirname, '..', 'site', 'tables.js'));
const dir = path.join(__dirname, '..', 'typeset', 'gen');
const KINDS = Object.keys(T.takes).filter(k => T.takes[k].includes('p') && k !== 'side');
const only = (x, kind) => Object.keys(x).every(k => T.takes[kind].includes(k));
const object = x => x && typeof x === 'object' && !Array.isArray(x);
function kind(x) {
  if (KINDS.includes(x.p)) return x.p;
  if (object(x.boxes) && Object.values(x.boxes).every(b => object(b) && Array.isArray(b.at)) && only(x, 'er')) return 'er';
  if (object(x.left) && object(x.right) && Array.isArray(x.left.cols) && only(x, 'join')) return 'join';
  if (Array.isArray(x.cols) && Array.isArray(x.deps) && only(x, 'depends')) return 'depends';
  if (Array.isArray(x.cols) && typeof x.name === 'string' && Object.keys(x).every(k => ['name', 'cols', 'keys'].includes(k))) return 'rel';
  return Array.isArray(x.cols) && Array.isArray(x.rows) && x.rows.every(Array.isArray) && only(x, 'table') ? 'table' : null;
}
module.exports = () => {
  const out = [];
  const walk = (x, at) => {
    if (!x || typeof x !== 'object') return;
    const p = Array.isArray(x) ? null : kind(x);
    if (p) out.push([at, Object.assign({}, x, { p })]);
    else Object.keys(x).forEach(k => walk(x[k], at + '.' + k));
  };
  fs.readdirSync(dir).filter(f => /^a3-.*\.json$/.test(f)).sort().forEach(f => walk(JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')), f.replace('.json', '')));
  return out;
};
