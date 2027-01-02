/* The lab of A1.3.4 (Blk 1 #03-04): an hour at the door. The homework, the door and the bell of the unit's first page, with more
   guests. The pages go to look every 5 minutes, so that gap is left out here, and no setting of this lab is a question of the book. */
(function (root) {
  'use strict';
  var node = typeof module !== 'undefined' && module.exports;
  var K = node ? require('../labkit.js') : root.SSBD_LABKIT.kit, many = K.many;
  var MIN = '\u00A0min', HOUR = 60, PATIENCE = 10, LOOK = 1, RING = 2;              // in minutes. A guest who stands outside for 10 minutes goes home
  var GAPS = [2, 4, 6, 10, 12, 20, 30];                          // each of them fits into an hour, so the last look comes in minute 60

  // The guests of an evening: the thirty odd minutes, shuffled by prepared luck. With one guest more, the others still come when they came
  function guests(S) {
    var luck = K.chance(S.day), list = [], i, j, t;
    for (i = 1; i < HOUR; i += 2) list.push(i);
    for (i = list.length - 1; i > 0; i--) { j = Math.floor(luck() * (i + 1)); t = list[i]; list[i] = list[j]; list[j] = t; }
    return list.slice(0, S.n).sort(function (a, b) { return a - b; });
  }
  // cells: one for each minute. [what, how many guests]: 'door' you are at the door, and so many come in. 'back' you find your line again. 'out' so many stand outside
  function empty() { var c = [], i; for (i = 0; i < HOUR; i++) c.push(null); return c; }
  function run(S) {
    var at = guests(S), look = empty(), bell = empty(), home = 0, longest = 0, found = {}, m;
    for (m = S.gap; m <= HOUR; m += S.gap) look[m - 1] = ['door', 0];
    at.forEach(function (a) {
      var next = Math.ceil(a / S.gap) * S.gap, seen = next - a <= PATIENCE, until = seen ? next : a + PATIENCE;
      for (m = a; m < until; m++) look[m - 1] = ['out', (look[m - 1] ? look[m - 1][1] : 0) + 1];
      if (seen) { look[next - 1][1] += 1; found[next] = 1; } else home += 1;
      longest = Math.max(longest, until - a);
      bell[a - 1] = ['door', 1];
      bell[a] = ['back', 0];
    });
    var looks = HOUR / S.gap;
    return { at: at, look: look, bell: bell, looks: looks, nobody: looks - Object.keys(found).length, lookTakes: looks * LOOK, bellTakes: S.n * RING, longest: longest, home: home };
  }
  function minutes(v) { return many(v, 'minute', 'minutes'); }

  var LAB = {
    code: 'A1.3.4', name: 'Lab: an hour at the door', title: 'An hour at the door',
    how: 'You are the CPU, and your homework is the program. For one hour, guests come to the door. You can go and look every few minutes, and each look takes 1 minute. Or you wait for the bell, and each ring takes 2, because you have to find your line again. A guest who stands outside for 10 minutes goes home.',
    start: { gap: 6, n: 3, day: 1 },
    controls: [
      { c: 'gap', is: 'pick', label: 'Minutes between two looks', options: GAPS.map(function (g) { return [g, String(g)]; }) },
      { c: 'n', is: 'dial', label: 'Guests in this hour', min: 0, max: 30, says: function (v) { return v ? many(v, 'guest', 'guests') : 'nobody'; } },
      { c: 'day', is: 'next', label: 'Another evening', of: 6, says: function (v) { return 'evening ' + v + ' of 6'; }, when: function (S) { return S.n > 0 && S.n < 30; } }
    ],
    run: run,
    ask: function () { return { q: 'Which way leaves you more time for your homework?', options: [['look', 'going to look'], ['bell', 'the bell'], ['same', 'both the same']] }; },
    of: function (R) { return R.lookTakes < R.bellTakes ? 'look' : R.lookTakes > R.bellTakes ? 'bell' : 'same'; },
    before: function (S, ui, kit) {
      return [hour(ui, kit, S.n ? 'When the guests come, minute by minute' : 'In this hour nobody comes', empty().map(function (x, i) { return guests(S).indexOf(i + 1) < 0 ? null : { t: '\u25BC', k: 1 }; }))];
    },
    after: function (S, R, ui, kit) {
      function column(what, wide) { var d = ui.el('div', 'labcol', what); d.style.flex = wide; return d; }   // the two hours as wide as they are, and the legend beside or below them
      return [
        ui.el('div', 'labcols', [column(hour(ui, kit, 'Polling: you look every ' + S.gap + ' minutes', R.look.map(cell)), '0 1 auto'),
          column(hour(ui, kit, 'Interrupts: you wait for the bell', R.bell.map(cell)), '0 1 auto'), column(legend(ui, R.look.concat(R.bell)), '1 1 11rem')]),
        ui.table(['', 'polling', 'interrupts'], [
          ['left for your homework', '**' + minutes(HOUR - R.lookTakes) + '**', '**' + minutes(HOUR - R.bellTakes) + '**'],
          ['time at the door', minutes(R.lookTakes), minutes(R.bellTakes)],
          ['trips for nobody', String(R.nobody), '0'],
          ['longest wait outside', S.n ? minutes(R.longest) : 'none', S.n ? minutes(0) : 'none'],
          ['guests who go home', String(R.home), '0']])
      ];
    },
    say: function (S, R) {
      var ways = { look: 'So **going to look** leaves you more time.', bell: 'So **the bell** leaves you more time.', same: 'So both leave you the same time.' };
      var text = many(R.looks, 'look', 'looks') + ' take ' + minutes(R.lookTakes) + ', and ' + (S.n ? many(S.n, 'ring takes ', 'rings take ') + minutes(R.bellTakes) : 'nobody rings') + '. ' + ways[LAB.of(R)];
      if (!S.n) return text;
      return text + (R.home ? ' But ' + many(R.home, 'guest goes', 'guests go') + ' home before you look.' : ' The longest wait for a look is ' + minutes(R.longest) + '.');
    },
    head: ['a look every', 'guests', 'the looks take', 'the bell takes', 'longest wait', 'go home'],
    row: function (S, R) { return [S.gap + MIN, S.n, R.lookTakes + MIN, R.bellTakes + MIN, S.n ? R.longest + MIN : 'none', R.home]; },
    goals: [
      { ask: 'Look so often that no guest can ever wait longer than 1 minute.',
        hit: function (S) { return S.gap === 2; },
        then: 'Half of the hour goes to the door, even if nobody comes.',
        by: [{ gap: 2, n: 3, day: 1 }] },
      { ask: 'An hour in which going to look takes less time than the bell.',
        hit: function (S, R) { return R.lookTakes < R.bellTakes; },
        then: 'The looks take the same time for 1 guest and for 30. The bell takes 2 minutes for each of them.',
        by: [{ gap: 10, n: 5, day: 2 }] },
      { ask: 'An hour in which a guest goes home, and you never know that somebody was there.',
        hit: function (S, R) { return R.home > 0; },
        then: 'A look finds only somebody who is still there. If you look at least every 10 minutes, you miss nobody.',
        by: [{ gap: 30, n: 5, day: 2 }] },
      { ask: 'An hour in which both ways take the same time.',
        hit: function (S, R) { return R.lookTakes === R.bellTakes; },
        then: 'With one guest more, the bell takes longer. With one guest fewer, the looks do.',
        by: [{ gap: 6, n: 5, day: 2 }] },
      { ask: 'An hour in which the bell leaves you not one minute for your homework.',
        hit: function (S, R) { return R.bellTakes === HOUR; },
        then: 'With the bell, the guests decide how often you stop. With looks, you decide it yourself.',
        by: [{ gap: 6, n: 30, day: 2 }] }
    ],
    more: 'One cook sets a timer and leaves the kitchen. Another lifts the lid every few minutes. For which dish would you trust the timer, and for which one would you rather look?',
    samples: function () {
      var out = [];
      GAPS.forEach(function (gap, g) { for (var n = 0; n <= 30; n++) out.push({ gap: gap, n: n, day: (n + g) % 6 + 1 }); });
      GAPS.forEach(function (gap) { [1, 2, 4, 9].forEach(function (n) { for (var day = 1; day <= 6; day++) out.push({ gap: gap, n: n, day: day }); }); });
      return out;
    }
  };
  // how a minute is drawn, and what its cell says
  function cell(c) { return !c ? null : c[0] === 'out' ? { t: String(c[1]), k: 'w' } : c[0] === 'back' ? { t: '\u00B7', k: 4 } : { t: String(c[1]), k: c[1] ? 4 : 2 }; }
  function small(table) { [].forEach.call(table.querySelectorAll('td'), function (c) { c.style.width = c.style.minWidth = '1.3rem'; c.style.height = '1.4rem'; }); return table; }
  // an hour in six rows of ten minutes
  function hour(ui, kit, cap, cells) {
    var rows = [], i;
    for (i = 0; i < 6; i++) rows.push({ name: (10 * i + 1) + ' to ' + (10 * i + 10), cells: cells.slice(10 * i, 10 * i + 10) });
    return small(kit.grid({ cap: cap, says: cap, key: cap.slice(0, 4), rows: rows }));
  }
  // one line for each kind of cell that this hour has, with the first such cell
  function legend(ui, cells) {
    var body = ui.el('tbody');
    [['door', 'this many come in'], ['nobody', 'nobody is there'], ['back', 'back to your line'], ['out', 'this many wait outside']].forEach(function (w) {
      var c = cells.filter(function (x) { return x && (x[0] === 'door' && !x[1] ? 'nobody' : x[0]) === w[0]; }).map(cell)[0], words = ui.el('th', '', w[1]);
      if (!c) return;
      words.scope = 'row'; words.style.whiteSpace = 'normal'; words.style.paddingLeft = '0.5rem'; words.style.position = 'static';
      ui.add(body, ui.el('tr', '', [ui.el('td', 'k-' + c.k, c.t), words]));
    });
    return small(ui.el('table', 'labgrid', [ui.el('caption', 'cap', 'What a cell says'), body]));
  }
  if (node) module.exports = LAB; else root.SSBD_LAB = LAB;
})(typeof window === 'undefined' ? globalThis : window);
