/* The lab of A4.2.1 (Blk 4 #02-01): one strange number, and the gap that somebody fills. The flat cleans a log in which one
   floor wrote 99. This is another night with other numbers, so no setting of this lab is a question of the book.
   Floor 12 writes 8, 14, 20 ... 98: then the mean of the six numbers always comes out even. */
(function (root) {
  'use strict';
  var node = typeof module !== 'undefined' && module.exports;
  var K = node ? require('../labkit.js') : root.SSBD_LABKIT.kit;
  var FLOORS = [3, 4, 5, 7, 9, 10, 12], WROTE = { 3: 8, 4: 11, 5: 4, 7: 10, 10: 7 };
  function up(a, b) { return a - b; }
  function total(list) { return list.reduce(function (a, b) { return a + b; }, 0); }
  function run(S) {
    var five = FLOORS.filter(function (f) { return WROTE[f]; }).map(function (f) { return WROTE[f]; });
    var counted = (S.cross === 'before' ? five : five.concat(S.twelve)).sort(up), n = counted.length;
    var filled = S.fill === 'mean' ? total(counted) / n : (counted[Math.floor((n - 1) / 2)] + counted[Math.floor(n / 2)]) / 2;
    return { counted: counted, filled: filled, sheet: FLOORS.map(function (f) { return f === 9 ? filled : f === 12 ? (S.cross === 'no' ? S.twelve : null) : WROTE[f]; }) };
  }

  // ---------- the pictures: the sheet, and all its numbers on one line ----------
  function svg(tag, attrs, kids) {
    var e = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    (kids || []).forEach(function (c) { e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return e;
  }
  function sheet(S, R, kit) {
    var gone = R ? S.cross !== 'no' : S.cross === 'before';
    return kit.grid({
      cap: R ? 'The sheet in the end' : S.cross === 'before' ? 'The sheet when you fill the gap' : 'The sheet', head: ['floor'].concat(FLOORS.map(String)), says: 'The sheet', key: 'sheet',
      rows: [{ 'name': 'knocks', cells: FLOORS.map(function (f) {
        return f === 9 ? (R ? { t: String(R.filled), k: 'on' } : { t: '?', k: 'w' }) : f === 12 ? { t: String(S.twelve), k: gone ? 'x' : 2 } : { t: String(WROTE[f]), k: 1 };
      }) }]
    });
  }
  function line(S, R, ui, kit) {
    var base = 74, out = [], heap = [], gone = R ? S.cross !== 'no' : S.cross === 'before';
    function x(v) { return 12 + 3.25 * v; }
    function text(at, y, words, side, soft) { var t = svg('text', { x: at, y: y, 'font-size': 13, 'text-anchor': side || 'middle' }, [words]); if (soft) t.style.fill = 'var(--soft)'; out.push(t); }
    function sign(kind, at, y) {
      if (kind === 'five') out.push(svg('circle', { 'class': 'm-spot', cx: at, cy: y, r: 4.6, 'stroke-width': 1 }));
      else if (kind === 'nine') out.push(svg('circle', { 'class': 'm-spot m-open m-two', cx: at, cy: y, r: 4.6, 'stroke-width': 2.4 }));
      else {
        var d = svg('path', { 'class': gone ? 'm-sign m-strokes' : 'm-deep', d: 'M' + at + ' ' + (y - 6.4) + 'L' + (at + 6.4) + ' ' + y + 'L' + at + ' ' + (y + 6.4) + 'L' + (at - 6.4) + ' ' + y + 'Z', 'stroke-width': 1.4 });
        if (gone) d.style.stroke = 'var(--soft)';
        out.push(d);
        if (gone) out.push(svg('line', { 'class': 'm-strike', x1: at - 8, y1: y + 5, x2: at + 8, y2: y - 5, 'stroke-width': 1.8 }));
      }
    }
    function put(kind, v) { // a sign stands on the line, or on top of the signs that are in its way
      var at = x(v), level = 0;
      while (heap.some(function (h) { return h[1] === level && Math.abs(h[0] - at) < 11.5; })) level++;
      heap.push([at, level]);
      sign(kind, at, base - 8 - 11.5 * level);
    }
    out.push(svg('line', { 'class': 'm-axis', x1: x(0) - 6, y1: base, x2: x(100) + 6, y2: base, 'stroke-width': 1.6 }));
    for (var v = 0; v <= 100; v += 20) { out.push(svg('line', { 'class': 'm-axis', x1: x(v), y1: base, x2: x(v), y2: base + 5, 'stroke-width': 1.4 })); text(x(v), base + 35, String(v), 'middle', true); }
    FLOORS.map(function (f) { return WROTE[f]; }).filter(Boolean).sort(up).forEach(function (n) { put('five', n); });
    put('twelve', S.twelve);
    if (R) {
      put('nine', R.filled);
      var at = x(R.filled);
      out.push(svg('path', { 'class': 'm-deep', d: 'M' + at + ' ' + (base + 2) + 'L' + (at + 7) + ' ' + (base + 14) + 'L' + (at - 7) + ' ' + (base + 14) + 'Z' }));
      text(at + 11, base + 15, 'the ' + S.fill + ': ' + R.filled, 'start');
      if (S.fill === 'mean' && R.filled > 12) {                                     // how far the guess has pulled it
        text(x(8), base + 15, '8', 'middle', true);
        out.push(svg('path', { 'class': 'm-cut', d: 'M' + (x(8) + 7) + ' ' + (base + 10.5) + 'H' + (at - 11) + 'M' + (at - 15) + ' ' + (base + 7.5) + 'L' + (at - 11) + ' ' + (base + 10.5) + 'L' + (at - 15) + ' ' + (base + 13.5), 'stroke-width': 1.5 }));
      }
    }
    var foot = base + 56;
    sign('five', 8, foot - 4.5); text(17, foot, 'five floors', 'start'); sign('twelve', 104, foot - 4.5); text(116, foot, gone ? 'floor 12, crossed out' : 'floor 12', 'start');
    if (R) { sign('nine', 250, foot - 4.5); text(259, foot, 'floor 9, filled in', 'start'); }
    var e = svg('svg', { viewBox: '0 0 349 ' + (foot + 6), role: 'img', 'aria-label': 'A line from 0 to 100 knocks. Five floors stand at 4, 7, 8, 10 and 11, and floor 12 at ' + S.twelve + (gone ? ', crossed out' : '') + '.' + (R ? ' The ' + S.fill + ' is ' + R.filled + ', and floor 9 stands there now.' : '') }, out);
    e.style.width = '100%'; e.style.minWidth = '17rem'; e.style.maxWidth = '27rem'; e.style.display = 'block';
    return kit.frame(ui.el('div', 'm-pic', e), 'All numbers on one line', 'line');
  }
  function stage(S, R, ui, kit, under) {
    return [ui.el('div', 'labcols', [
      ui.el('div', 'labcol', [sheet(S, R, kit), ui.el('p', 'soft', 'The five counted numbers add up to 40.')]),
      ui.el('div', 'labcol', [ui.el('p', 'cap', 'The same numbers on a line from 0 to 100 knocks'), line(S, R, ui, kit), under ? ui.el('p', 'soft', under) : null])])];
  }

  var LAB = {
    code: 'A4.2.1', name: 'Lab: one strange number', title: 'One strange number',
    how: 'One night seven floors wrote down how many knocks they heard. Floor 12 did not count: it guessed. Floor 9 left its box empty. Kaypoh, a small machine, learns from this sheet and needs a number in every box, so you fill the gap. Choose the guess, whether you cross it out, and how you fill the gap.',
    start: { twelve: 20, cross: 'no', fill: 'mean' },
    controls: [
      { c: 'twelve', is: 'dial', label: 'Floor 12 guessed', min: 8, max: 98, step: 6, says: function (v) { return v + ' knocks'; } },
      { c: 'cross', is: 'pick', label: 'Cross out the guess', options: [['no', 'No'], ['before', 'Before you fill'], ['after', 'After you fill']] },
      { c: 'fill', is: 'pick', label: 'Fill the gap with', options: [['mean', 'The mean'], ['median', 'The median']] }
    ],
    run: run,
    ask: function () { return { q: 'Which number goes into the box of floor 9?', unit: 'knocks' }; },
    of: function (R) { return R.filled; },
    before: function (S, ui, kit) { return stage(S, null, ui, kit); },
    after: function (S, R, ui, kit) {
      var late = S.cross === 'after' ? ' while the ' + S.twelve + ' still counted' : '';
      return stage(S, R, ui, kit, S.fill === 'mean' ? (late ? 'Like a seesaw, the line was in balance at ' + R.filled + late + '.' : 'Like a seesaw, the line is in balance at the mean. ' + (S.cross === 'no' ? 'A number far out pulls strongly.' : 'A number that is crossed out has no weight.'))
        : late ? 'The median was the middle' + late + ': as many numbers on its left as on its right.' : 'The median is the middle: as many numbers on its left as on its right.');
    },
    say: function (S, R) {
      var x = S.twelve, row = R.counted.join(', '), all = 40 + x;
      if (S.cross === 'before') return S.fill === 'mean' ? 'Five numbers count: 40\u00a0÷\u00a05 = **8**. What floor 12 guessed does not matter any more.'
        : 'Five numbers count: ' + row + '. The one in the middle is **8**. What floor 12 guessed does not matter any more.';
      if (S.cross === 'after' && x === 8) return 'While you fill, the guess still counts. But it is like the other numbers, so the ' + S.fill + ' is **8** with it and without it.';
      if (S.fill === 'mean') return S.cross === 'after' ? 'While you fill, the ' + x + ' still counts: ' + all + '\u00a0÷\u00a06 = **' + R.filled + '**. Then you cross out the ' + x + ', and the ' + R.filled + ' stays. Nobody can see any more where it came from.'
        : 'Six numbers count: 40\u00a0+\u00a0' + x + ' = ' + all + ', and ' + all + '\u00a0÷\u00a06 = **' + R.filled + '**. ' + (x === 8 ? 'The guess is like the other numbers: without it the mean is 8, too.' : 'Without the guess it would be 8.');
      return (S.cross === 'after' ? 'While you fill, the ' + x + ' still counts: ' : 'Six numbers count: ') + row + '. The two in the middle are 8 and ' + R.counted[3] + ', so the median is **' + R.filled + '**. '
        + (S.cross === 'after' ? 'Then you cross out the ' + x + ', and the ' + R.filled + ' stays.' : x === 8 ? 'The guess is like the other numbers.' : 'The ' + x + ' stands at the end of the row, and how far away it is does not matter.');
    },
    head: ['floor 12 guessed', 'crossed out', 'gap filled with', 'in the box of floor 9'],
    row: function (S, R) { return [S.twelve, S.cross === 'no' ? 'no' : S.cross + ' you fill', 'the ' + S.fill, R.filled]; },
    goals: [
      { ask: 'Fill the gap with more than 11 knocks, although nobody counted so many.',
        hit: function (S, R) { return R.filled > 11; },
        then: 'One strange number is enough. The mean follows it, away from all the others, and floor 9 gets a number that is like none of them.',
        by: [{ twelve: 50, cross: 'no', fill: 'mean' }] },
      { ask: 'Change only the guess of floor 12, by 60 or more, and still fill the gap with the same number as before.',
        hit: function (S, R, all) { return all.some(function (t) { return t.S.cross === S.cross && t.S.fill === S.fill && Math.abs(t.S.twelve - S.twelve) >= 60 && t.R.filled === R.filled; }); },
        then: 'The median only looks for the middle of the row, and a number that is crossed out first does not count at all. Either way the strange number cannot pull.',
        by: [{ twelve: 14, cross: 'no', fill: 'median' }, { twelve: 98, cross: 'no', fill: 'median' }] },
      { ask: 'Let floor 12 guess 50 or more, and still get the same number from the mean and from the median.',
        hit: function (S, R, all) { return S.twelve >= 50 && all.some(function (t) { return t.S.twelve === S.twelve && t.S.cross === S.cross && t.S.fill !== S.fill && t.R.filled === R.filled; }); },
        then: 'Without the strange number the two agree here. When a mean and a median lie far apart, look for a number that pulls, and ask where it comes from.',
        by: [{ twelve: 98, cross: 'before', fill: 'mean' }, { twelve: 98, cross: 'before', fill: 'median' }] },
      { ask: 'Cross out the guess of floor 12, and still end with 20 or more in the box of floor 9.',
        hit: function (S, R) { return S.cross !== 'no' && R.filled >= 20; },
        then: 'The harm has moved to another floor, and what caused it is crossed out. So deal with the outlier first, fill the gap then, and write down what you did.',
        by: [{ twelve: 98, cross: 'after', fill: 'mean' }] }
    ],
    more: 'One month a tap leaked at home, and the water bill was five times as high as usual. Now somebody works out how much money to put aside for the next year. Does that month count, or do you leave it out?',
    samples: function () {
      var out = [];
      for (var x = 8; x <= 98; x += 6) ['no', 'before', 'after'].forEach(function (cross) { ['mean', 'median'].forEach(function (fill) { out.push({ twelve: x, cross: cross, fill: fill }); }); });
      return out;
    }
  };
  if (node) module.exports = LAB; else root.SSBD_LAB = LAB;
})(typeof window === 'undefined' ? globalThis : window);
