/* Every network, every sheet with a window and every tray that the pages of Blk 4 print, as an item for site/neurons.js. The
   data of a page (typeset/gen/a4-*.json) have no "p" where the page calls the printed function by its name, so the kind is
   told from the keys. tools/check-site.js and tools/test-site.js nn draw each of them.
     require('./neurons-printed.js')() gives [[where, item], ...] */
'use strict';
const fs = require('fs');
const path = require('path');
const N = require('../site/neurons.js');
const dir = path.join(__dirname, '..', 'typeset', 'gen');
const fits = (x, p, more) => Object.keys(x).every(k => N.takes[p].includes(k)) && more.some(k => k in x);
const tray = rows => rows.every(r => (Array.isArray(r) ? r : Array.from(String(r))).every(v => /^[SGo#.]$/.test(v)));
function kind(x) {
  if (Array.isArray(x)) return null;
  if (['layers', 'window', 'tray'].includes(x.p)) return x.p;
  if (Array.isArray(x.layers)) return 'layers';
  if (!Array.isArray(x.rows) || !x.rows.length || x.p) return null;
  if (x.rows.every(r => typeof r === 'string' || Array.isArray(r)) && tray(x.rows)) return 'tray';
  // a table of numbers may look like a sheet: a sheet has one of its own keys too
  return x.rows.every(r => Array.isArray(r) && r.every(v => v === null || typeof v === 'number')) && fits(x, 'window', ['filter', 'pool', 'window', 'look']) ? 'window' : null;
}
module.exports = () => {
  const out = [];
  const walk = (x, at) => {
    if (!x || typeof x !== 'object') return;
    const p = kind(x);
    if (p) out.push([at, Object.assign({}, x, { p })]); else Object.keys(x).forEach(k => walk(x[k], at + '.' + k));
  };
  fs.readdirSync(dir).filter(f => /^a4-.*\.json$/.test(f)).sort().forEach(f => walk(JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')), f.replace('.json', '')));
  return out;
};
