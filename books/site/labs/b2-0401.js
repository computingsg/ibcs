/* The lab of B2.4.1 (Blk 5 #04-01): pairs or ticks. Two ways to look for a repeat on the potluck list, by hand and in
   seconds: every two dishes, as has_repeat does, or one look for each dish on a sheet, as method B of question 11 does.
   The lists have 3, 6, 9 ... 60 dishes. The pages count 5, 8, 16, 32, 64, 100, 200, 1,000 and 1,024, so no setting of this
   lab is a question of the book. (The 15 pairs of 6 dishes are printed in question 2.) */
(function (root) {
  'use strict';
  var node = typeof module !== 'undefined' && module.exports;
  var K = node ? require('../labkit.js') : root.SSBD_LABKIT.kit, many = K.many, num = K.num;
  var NS = 'http://www.w3.org/2000/svg';

  // pairs: a second for each pair. ticks: s seconds for the sheet, and then c for each dish. way holds both for every shorter list
  // too, and more says what one dish more would add: it makes a pair with every dish that is there already
  function run(S) {
    var way = { pairs: [], ticks: [] }, k;
    for (k = 0; k <= S.n; k++) { way.pairs.push(k * (k - 1) / 2); way.ticks.push(S.s + k * S.c); }
    var p = way.pairs[S.n], t = way.ticks[S.n];
    return { pairs: p, ticks: t, first: p < t ? 'pairs' : p > t ? 'ticks' : 'neither', more: { pairs: S.n, ticks: S.c }, way: way };
  }
  function sheetOf(S) { return S.c * 1000 + S.s; }   // two settings with the same number have the same sheet

  // ---------- the two curves, from no dish up to the list that was run ----------
  function shape(tag, at, text) {
    var e = document.createElementNS(NS, tag);
    Object.keys(at).forEach(function (k) { e.setAttribute(k, at[k]); });
    if (text !== undefined) e.textContent = text;
    return e;
  }
  function curves(S, R, ui) {
    var W = 340, H = 196, L = 40, T = 16, B = 34, E = 46, top = Math.max(R.pairs, R.ticks), step = 1, i;
    while (top / step > 4) step = String(step).charAt(0) === '2' ? step * 2.5 : step * 2;   // 1, 2, 5, 10, 20, 50 ...
    function x(k) { return L + k * (W - L - E) / S.n; }
    function y(v) { return H - B - v * (H - B - T) / top; }
    var g = shape('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': 'Two curves: the seconds of each way for lists of 0 to ' + S.n + ' dishes. The pairs go from 0 up to ' + num(R.pairs) + ', and the ticks from ' + S.s + ' up to ' + num(R.ticks) + '.' });
    function put(tag, at, text) { g.appendChild(shape(tag, at, text)); }
    for (i = 0; i <= top + 1e-9; i += step) { put('line', { 'class': 'thin', x1: L, x2: W - E, y1: y(i), y2: y(i) }); put('text', { x: L - 6, y: y(i) + 4, 'text-anchor': 'end' }, num(i)); }
    var each = S.n <= 18 ? 3 : S.n <= 36 ? 6 : 12;
    for (i = 0; i <= S.n; i += 3) { put('line', { 'class': 'axis', x1: x(i), x2: x(i), y1: y(0), y2: y(0) + (i % each ? 3 : 6) }); if (i % each === 0) put('text', { x: x(i), y: y(0) + 18, 'text-anchor': 'middle' }, String(i)); }
    put('line', { 'class': 'axis', x1: L, x2: W - E, y1: y(0), y2: y(0) });
    put('text', { x: 0, y: 9 }, 'seconds');
    put('text', { x: W - E, y: H - 2, 'text-anchor': 'end' }, 'dishes on the list');
    ['ticks', 'pairs'].forEach(function (w) { put('polyline', { 'class': w, points: R.way[w].map(function (v, k) { return x(k).toFixed(1) + ',' + y(v).toFixed(1); }).join(' ') }); put('circle', { 'class': w, cx: x(S.n), cy: y(R[w]), r: 3.6 }); });
    var a = y(R.pairs), b = y(R.ticks), gap = 14 - Math.abs(a - b);   // the two names push each other apart
    if (gap > 0) { a += a <= b ? -gap / 2 : gap / 2; b += a <= b ? gap / 2 : -gap / 2; }
    put('text', { 'class': 'name pairs', x: W - E + 9, y: a + 4 }, 'pairs');
    put('text', { 'class': 'name ticks', x: W - E + 9, y: b + 4 }, 'ticks');
    return ui.el('div', 'lab-b2-0401', [ui.el('p', 'cap', 'Each way, for every list up to this one'), g,
      ui.el('p', '', 'One dish more would add ' + many(R.more.pairs, 'second', 'seconds') + ' to the pairs and ' + many(R.more.ticks, 'second', 'seconds') + ' to the ticks.')]);
  }

  var LAB = {
    code: 'B2.4.1', name: 'Lab: pairs or ticks', title: 'Pairs or ticks',
    how: 'A list says which dish each household brings to a potluck. Is any dish there twice? **Pairs:** compare every two dishes, 1 second for each pair. **Ticks:** first get a sheet ready that names 200 dishes, then find each dish of the list on it and tick it. Here no dish is on the list twice, so both ways go on to the end.',
    start: { n: 12, c: 10, s: 120 },
    controls: [
      { c: 'n', is: 'dial', label: 'Dishes on the list', min: 3, max: 60, step: 3, says: function (v) { return v + ' dishes'; } },
      { c: 'c', is: 'dial', label: 'Ticking one dish', min: 1, max: 20, says: function (v) { return many(v, 'second', 'seconds'); } },
      { c: 's', is: 'dial', label: 'Getting the sheet ready', min: 0, max: 300, step: 60, says: function (v) { return v ? v + ' seconds' : 'no time'; } }
    ],
    run: run,
    ask: function () { return { q: 'Which way is done first?', options: [['pairs', 'Pairs'], ['ticks', 'Ticks'], ['neither', 'Neither']] }; },
    of: function (R) { return R.first; },
    before: function (S, ui) {
      return [ui.table(['way', 'before the list', 'for the ' + S.n + ' dishes'], [
        ['**pairs**', 'nothing', '1 second for each pair. The first dish makes a pair with ' + (S.n - 1) + ' others, the second with ' + many(S.n - 2, 'more', 'more') + (S.n > 3 ? ', and so on' : '')],
        ['**ticks**', S.s ? 'the sheet: ' + S.s + ' seconds' : 'nothing: the sheet is there', many(S.c, 'second', 'seconds') + ' for each dish']])];
    },
    after: function (S, R, ui, kit) {
      return [kit.bars([{ name: 'pairs', v: R.pairs, says: many(num(R.pairs), 'second', 'seconds') }, { name: 'ticks', v: R.ticks, k: 2, says: many(num(R.ticks), 'second', 'seconds') }]), curves(S, R, ui)];
    },
    say: function (S, R) {
      return S.n + ' dishes make ' + S.n + ' × ' + (S.n - 1) + ' ÷ 2 = ' + num(R.pairs) + ' pairs, so **' + num(R.pairs) + ' seconds**. The ticks take ' + (S.s ? S.s + ' + ' : '') + S.n + ' × ' + S.c + ' = **' + num(R.ticks) + ' seconds**. ' +
        (R.first === 'neither' ? 'Both are done at the same moment.' : 'The ' + R.first + ' are done first.');
    },
    head: ['dishes', 'the sheet', 'each dish', 'pairs take', 'ticks take', 'first'],
    row: function (S, R) { return [S.n, S.s, S.c, num(R.pairs), num(R.ticks), R.first]; },
    goals: [
      { ask: 'The pairs are at least ten times as fast as the ticks.',
        hit: function (S, R) { return R.ticks >= 10 * R.pairs; },
        then: 'For a short list the simple way can win by far, although its work grows faster.',
        by: [{ n: 3, c: 10, s: 120 }] },
      { ask: 'Two lists with the same sheet, one twice as long as the other. How does each time grow?',
        hit: function (S, R, all) { return all.some(function (t) { return sheetOf(t.S) === sheetOf(S) && (t.S.n === 2 * S.n || S.n === 2 * t.S.n); }); },
        then: 'The pairs take more than four times as long, and the ticks twice as long at most. That is O(n²) beside O(n).',
        by: [{ n: 12, c: 10, s: 120 }, { n: 24, c: 10, s: 120 }] },
      { ask: 'Two lists with the same sheet that differ by only 3 dishes, and the answer is not the same.',
        hit: function (S, R, all) { return all.some(function (t) { return sheetOf(t.S) === sheetOf(S) && Math.abs(t.S.n - S.n) === 3 && t.R.first !== R.first; }); },
        then: 'This is where the winner changes. On every shorter list the pairs are done first, and on every longer one the ticks.',
        by: [{ n: 27, c: 10, s: 120 }, { n: 30, c: 10, s: 120 }] },
      { ask: 'The slowest ticks that the dials allow, and they are still done first.',
        hit: function (S, R) { return S.c === 20 && S.s === 300 && R.first === 'ticks'; },
        then: 'A slow start and slow steps only move the place where the winner changes. From some length on, the way whose work grows more slowly wins.',
        by: [{ n: 60, c: 20, s: 300 }] }
    ],
    more: 'Think of something that you count or check by hand, at home or at school. From how many on is it worth getting a list or a sheet ready first?',
    samples: function () {
      var out = [], n, c, s;
      for (n = 3; n <= 60; n += 3) [1, 10, 20].forEach(function (x) { [0, 300].forEach(function (z) { out.push({ n: n, c: x, s: z }); }); });
      for (c = 2; c < 20; c++) out.push({ n: 2 * c % 3 === 2 ? 2 * c + 1 : 30, c: c, s: c % 2 ? 0 : 180 });
      for (s = 0; s <= 300; s += 60) { out.push({ n: 24, c: 9, s: s }); out.push({ n: 54, c: 20, s: s }); }
      return out;
    }
  };
  if (node) module.exports = LAB; else root.SSBD_LAB = LAB;
})(typeof window === 'undefined' ? globalThis : window);
