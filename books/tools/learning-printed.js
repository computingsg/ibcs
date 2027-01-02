/* Every drawing of machine learning that the pages of Blk 4 print, as an item for site/learning.js. The data of a page
   (typeset/gen/a4-*.json) name the kind in "p", or the kind is told from the keys.
   tools/check-site.js and tools/test-site.js ml draw each of them.
     require('./learning-printed.js')() gives [[where, item], ...] */
'use strict';
const fs = require('fs');
const path = require('path');
const M = require(path.join(__dirname, '..', 'site', 'learning.js'));
const dir = path.join(__dirname, '..', 'typeset', 'gen');
const KINDS = ['dots', 'questions', 'matrix', 'curves', 'cut'];
const object = x => x && typeof x === 'object' && !Array.isArray(x);
const only = (x, kind) => Object.keys(x).every(k => M.takes[kind].includes(k));
function kind(x) {
  if ('p' in x) return KINDS.includes(x.p) ? x.p : null;      // a drawing of another family has its own word there
  if (object(x.x) && object(x.y) && 'to' in x.x && 'to' in x.y && only(x, 'dots')) return 'dots';
  if (object(x.x) && Array.isArray(x.x.at) && only(x, 'curves')) return 'curves';
  if (object(x.yes) && object(x.no) && only(x, 'questions')) return 'questions';
  if (['tp', 'fp', 'fn', 'tn'].filter(k => k in x).length > 2 && only(x, 'matrix')) return 'matrix';
  return Array.isArray(x.suspects) && only(x, 'cut') ? 'cut' : null;
}
module.exports = () => {
  const out = [];
  const walk = (x, at) => {
    if (!x || typeof x !== 'object') return;
    const p = Array.isArray(x) ? null : kind(x);
    if (p) out.push([at, Object.assign({}, x, { p })]);
    else Object.keys(x).forEach(k => walk(x[k], at + '.' + k));
  };
  fs.readdirSync(dir).filter(f => /^a4-.*\.json$/.test(f)).sort().forEach(f => walk(JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')), f.replace('.json', '')));
  return out;
};
