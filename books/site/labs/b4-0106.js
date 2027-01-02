/* The lab of B4.1.6 (Blk 6 #03-06): the bench. Six plants of the flat's club in a hash table with chaining. The pages
   have tables with 8, 11 and 16 slots, and the lab has none of these sizes, so no setting is a question of the book. */
(function (root) {
  'use strict';
  var node = typeof module !== 'undefined' && module.exports;
  var K = node ? require('../labkit.js') : root.SSBD_LABKIT.kit, words = K.words;

  // the six plants go into their home slots, one after the other. A plant goes to the end of the list that it finds there
  function run(S) {
    var keys = [], lists = [], i;
    for (i = 0; i < S.m; i++) lists.push([]);
    for (i = 0; i < 6; i++) { keys.push(S.a + i * S.d); lists[keys[i] % S.m].push(keys[i]); }
    return { keys: keys, lists: lists, longest: Math.max.apply(null, lists.map(function (l) { return l.length; })), used: lists.filter(function (l) { return l.length; }).length };
  }
  function same(x, y) { return x.a === y.a && x.d === y.d; }   // the same six plants?
  function every(n) { return n === 1 ? 'every member' : 'every ' + n + (n === 2 ? 'nd' : n === 3 ? 'rd' : 'th') + ' member'; }
  function bench(S, lists, lit) { return { t: 'adt', items: [{ p: 'slots', cap: 'The bench with ' + S.m + ' slots', keys: lists, kind: 'chain', 'new': lit, w: S.m > 9 ? 6.4 : 8.6 }] }; }
  function sums(S, list, ui) { return ui.table(['the key', 'the key ÷ ' + S.m, 'remainder'], list.map(function (k) { return [String(k), String(Math.floor(k / S.m)), String(k % S.m)]; })); }

  var LAB = {
    code: 'B4.1.6', name: 'Lab: who meets whom', title: 'Who meets whom?',
    how: 'Six members of a club leave a plant each. The key is the number of the member, and the home slot is the remainder of the key ÷ the number of slots. Plants with the same home slot make a list. This is chaining: a search goes through that list, key by key. Change the table, and say how long the longest list gets.',
    start: { m: 7, d: 10, a: 13 },
    controls: [
      { c: 'm', is: 'pick', label: 'Slots', options: [5, 6, 7, 10, 12, 13, 14].map(function (m) { return [m, String(m)]; }) },
      { c: 'd', is: 'dial', label: 'Who leaves a plant', min: 1, max: 14, says: every },
      { c: 'a', is: 'dial', label: 'The first of the six', min: 10, max: 20, says: function (v) { return 'number ' + v; } }
    ],
    run: run,
    ask: function () { return { q: 'How many plants are in the longest list?' }; },
    of: function (R) { return R.longest; },
    before: function (S, ui) { // the first plant is in its slot, and the others are still to come
      var R = run(S), first = R.lists.map(function (l, i) { return i === S.a % S.m ? [S.a] : []; });
      return [ui.block(bench(S, first, [S.a])), sums(S, [S.a], ui), ui.el('p', '', 'Still to come: ' + words(R.keys.slice(1)) + '.')];
    },
    after: function (S, R, ui) { // one of the longest lists is marked
      var lit = R.longest > 1 ? R.lists.filter(function (l) { return l.length === R.longest; })[0] : [];
      return [ui.block(bench(S, R.lists, lit)), sums(S, R.keys, ui)];
    },
    say: function (S, R) {
      var list = R.lists.filter(function (l) { return l.length === R.longest; })[0], gap = list[1] - list[0], times = gap / S.m;
      var why = times === 1 ? ', and there are ' + S.m + ' slots' : ', and ' + gap + ' is ' + times + ' × ' + S.m;
      if (R.longest === 1) return 'No two of these keys differ by a multiple of ' + S.m + ', so no two leave the same remainder. The longest list has **1** plant.';
      if (R.longest === 6) return 'The keys go up by ' + gap + why + '. So all six leave the same remainder, and the list of slot ' + list[0] % S.m + ' has **6** plants.';
      return words(list) + (list.length === 2 ? ' differ by ' : ' go up by ') + gap + why + '. So they leave the same remainder. That makes a list of **' + list.length + '**, and no list is longer.';
    },
    head: ['slots', 'members', 'from', 'load factor', 'longest list'],
    row: function (S, R) { return [S.m, every(S.d).replace(' member', ''), S.a, Math.round(600 / S.m) / 100, R.longest]; },
    goals: [
      { ask: 'All six plants in one slot.',
        hit: function (S, R) { return R.longest === 6; },
        then: 'Six keys and one remainder: any two of them differ by a multiple of the number of slots.',
        by: [{ m: 10, d: 10, a: 13 }] },
      { ask: 'No two plants in one slot, and no empty slot either.',
        hit: function (S, R) { return R.longest === 1 && R.used === S.m; },
        then: 'The load factor is 1, and still nobody meets anybody. A full table need not have long lists.',
        by: [{ m: 6, d: 7, a: 13 }] },
      { ask: 'Two tries that differ only in the first member, and the plants stand in other slots. What stays the same?',
        hit: function (S, R, all) { return all.some(function (t) { return t.S.m === S.m && t.S.d === S.d && (t.S.a - S.a) % S.m !== 0; }); },
        then: 'All the plants move together, and the longest list stays as long as it was. Who meets whom depends on how far apart the keys are, and not on where they begin.',
        by: [{ m: 12, d: 9, a: 13 }, { m: 12, d: 9, a: 14 }] },
      { ask: 'Some of the plants meet. Then the same six get twice as many slots, and the longest list is as long as before.',
        hit: function (S, R, all) { return R.longest > 1 && all.some(function (t) { return same(t.S, S) && (t.S.m === 2 * S.m || S.m === 2 * t.S.m) && t.R.longest === R.longest; }); },
        then: 'The load factor is half of what it was, and the longest list is no shorter. More slots help only if they part the keys that meet.',
        by: [{ m: 6, d: 4, a: 13 }, { m: 12, d: 4, a: 13 }] },
      { ask: 'The same six plants, and one slot more or less: once all six meet, and once nobody does.',
        hit: function (S, R, all) { return all.some(function (t) { return same(t.S, S) && Math.abs(t.S.m - S.m) === 1 && t.R.longest * R.longest === 6 && t.R.longest !== 2 && R.longest !== 2; }); },
        then: 'One of the two sizes divides the step from key to key. The other has no factor in common with it but 1. So a table with one slot more can be much better, or much worse.',
        by: [{ m: 12, d: 12, a: 13 }, { m: 13, d: 12, a: 13 }] }
    ],
    more: 'In a kitchen the spices stand in boxes, by their first letter. So chilli, cinnamon, cloves, coriander and cumin all meet in one box. Which rule would be better, if everybody at home must still find the cumin?',
    samples: function () {
      var out = [], sizes = [5, 6, 7, 10, 12, 13, 14], d, a;
      sizes.forEach(function (m, i) {
        for (d = 1; d <= 14; d++) [10, 13, 20].forEach(function (a) { out.push({ m: m, d: d, a: a }); });
        for (a = 11; a <= 19; a++) if (a !== 13) out.push({ m: m, d: 2 * i + 2, a: a });
      });
      return out;
    }
  };
  if (node) module.exports = LAB; else root.SSBD_LAB = LAB;
})(typeof window === 'undefined' ? globalThis : window);
