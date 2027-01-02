/* The lab of A4.3.8 (Blk 4 #03-08): one neuron, one line. The neuron of the flat with other numbers, and twelve sounds of its
   own, so no setting of this lab is a question of the book. */
(function (root) {
  'use strict';
  var node = typeof module !== 'undefined' && module.exports;
  var K = node ? require('../labkit.js') : root.SSBD_LABKIT.kit, shown = K.shown, words = K.words;
  var TO = 13;                                                     // both axes of the field end here
  // knocks, gap, and who made the sound. Made for this lab. On night 2, D lies exactly halfway between B and F,
  // so no neuron gets all six right, and two lines part them: the three persons lie between the two
  var NIGHTS = [
    [['A', 9, 9, 'pipe'], ['B', 4, 7, 'person'], ['C', 3, 1, 'person'], ['D', 5, 1, 'pipe'], ['E', 7, 12, 'person'], ['F', 11, 6, 'pipe']],
    [['A', 2, 2, 'person'], ['B', 10, 3, 'pipe'], ['C', 12, 5, 'pipe'], ['D', 7, 6, 'person'], ['E', 11, 10, 'person'], ['F', 4, 9, 'pipe']]
  ];

  function sounds(S) { return NIGHTS[S.night - 1]; }
  function says(sum) { return sum > 0 ? 'pipe' : 'person'; }
  // the two ends of the line on which the sum is 0, inside the field. null: it does not cross the field, or there is no line
  function ends(S) {
    var out = [];
    function put(x, y) { if (x >= 0 && x <= TO && y >= 0 && y <= TO && !out.some(function (p) { return p[0] === x && p[1] === y; })) out.push([x + 0, y + 0]); }
    if (S.w2) [0, TO].forEach(function (x) { put(x, -(S.b + S.w1 * x) / S.w2); });
    if (S.w1) [0, TO].forEach(function (y) { put(-(S.b + S.w2 * y) / S.w1, y); });
    return out.length < 2 ? null : out.sort(function (p, q) { return p[0] - q[0] || p[1] - q[1]; });
  }
  function run(S) {
    var sums = sounds(S).map(function (q) { return S.w1 * q[1] + S.w2 * q[2] + S.b; });
    return { sums: sums, out: sums.map(says), right: sounds(S).filter(function (q, i) { return says(sums[i]) === q[3]; }).length, ends: ends(S) };
  }
  function wrong(S, R) { return sounds(S).filter(function (q, i) { return R.out[i] !== q[3]; }); }
  function deaf(S) { return !S.w1 && !S.w2; }                      // both weights are 0
  function then(v) { return (v < 0 ? ' \u2212 ' : ' + ') + Math.abs(v); }
  function long(S, q) { return shown(S.w1) + ' × ' + q[1] + then(S.w2) + ' × ' + q[2] + then(S.b); }   // the sum of one sound, written out

  function say(S, R) {
    var bad = wrong(S, R), q = bad[0], n = '**' + R.right + ' of 6** ' + (R.right === 1 ? 'is' : 'are') + ' right.', v, one;
    if (!bad.length) return 'All **6** are right. The sum is above 0 for every pipe, and for no person.';
    one = R.out.every(function (x) { return x === R.out[0]; });
    if (deaf(S)) return n + ' Both weights are 0, so the neuron does not listen: every sum is the bias, ' + shown(S.b) + ', and it says ' + R.out[0] + ' to every sound.';
    if (one) return n + (R.out[0] === 'pipe' ? ' Every sum is above 0' : ' No sum is above 0') + ', so the neuron says ' + R.out[0] + ' to every sound.';
    v = R.sums[sounds(S).indexOf(q)];
    return n + ' It is wrong about ' + words(bad.map(function (x) { return x[0]; })) + '. The sum of ' + q[0] + ' is ' + long(S, q) + ' = ' + shown(v) +
      '. That is ' + (v > 0 ? '' : 'not ') + 'above 0, so it says ' + says(v) + ', but it was a ' + q[3] + '.';
  }

  // ---- the field of the six sounds, with the line of the neuron after the run
  function field(S, R) {
    function axis(name) { return { name: name, to: TO }; }
    var it = { p: 'dots', x: axis('knocks'), y: axis('gap'), unit: 4.5, dots: [] }, bad = R ? wrong(S, R) : [], l, up, steep;
    sounds(S).forEach(function (q) { var d = { no: q[0], at: [q[1], q[2]], is: q[3] }; if (bad.indexOf(q) >= 0) d.mark = true; it.dots.push(d); });
    it.cap = !R ? 'The six sounds of night ' + S.night : deaf(S) ? 'Both weights are 0, so there is no line' : !R.ends ? 'The line lies outside the field' : 'The line on which the sum is 0';
    if (R && R.ends) {
      // a line that stands upright is drawn as a very steep one, which leans to the middle of the field
      steep = R.ends[0][0] > TO / 2 ? -1e6 : 1e6;
      l = S.w2 ? { m: -S.w1 / S.w2, c: -S.b / S.w2 } : { m: steep, c: steep * S.b / S.w1 };
      up = S.w2 ? S.w2 > 0 : S.w1 * steep < 0;                     // over the line the neuron says pipe
      l.above = up ? 'pipe' : 'person'; l.below = up ? 'person' : 'pipe';
      it.lines = [l];
    }
    return it;
  }
  // the words on the two sides go where there is room. Where a side has none, its word is left out
  function fits(it, L) {
    var l = it.lines && it.lines[0], keep = l && [l.above, l.below], tries = l ? [[1, 1], [1, 0], [0, 1], [0, 0]] : [null], i, err;
    for (i = 0; i < tries.length; i++) {
      if (l) ['above', 'below'].forEach(function (k, j) { if (tries[i][j]) l[k] = keep[j]; else delete l[k]; });
      try { L.check({ t: 'ml', items: [it] }); return tries[i] || [0, 0]; } catch (e) { err = e; }
    }
    throw err;
  }
  function neuron(S) { return { p: 'layers', layers: [['knocks', 'gap'], ['pipe?']], w: [S.w1, S.w2], b: S.b, f: 'step', cap: 'The neuron' }; }

  function stage(S, R, ui, kit) {
    var el = ui.el, it = field(S, R), bad = R ? wrong(S, R) : [], table, left, right;
    if (root.SSBD_LEARNING) fits(it, root.SSBD_LEARNING);
    table = ui.table(['sound', 'knocks', 'gap'].concat(R ? ['sum', 'it says'] : [], ['it was']), sounds(S).map(function (q, i) {
      return [q[0], String(q[1]), String(q[2])].concat(R ? [shown(R.sums[i]), (bad.indexOf(q) >= 0 ? '**' + R.out[i] + ' \u00D7**' : R.out[i])] : [], [q[3]]);
    }));
    if (R) [].forEach.call(table.querySelectorAll('tbody tr'), function (row, i) { if (bad.indexOf(sounds(S)[i]) >= 0) row.children[4].style.color = 'var(--notyet)'; });
    left = el('div', 'labcol', [ui.block({ t: 'ml', items: [it] }), bad.length ? el('p', 'soft', 'A frame marks each wrong answer.') : null]);
    right = el('div', 'labcol', [ui.block({ t: 'nn', items: [neuron(S)] }), table]);
    return [el('div', 'labcols', [left, right])];
  }

  function twin(a, b) { // the same line and the same side: all three numbers of one are the same number of times as large in the other
    var p = [a.w1, a.w2, a.b], q = [b.w1, b.w2, b.b], i = p[0] ? 0 : 1, k = q[i] / p[i];
    return k > 0 && k !== 1 && p.every(function (v, j) { return v * q[i] === q[j] * p[i]; });
  }

  var LAB = {
    code: 'A4.3.8', name: 'Lab: one neuron, one line', title: 'One neuron, one line',
    how: 'Kaypoh, a small box on the ceiling, counts the knocks of a sound, and the gap between the first two in tenths of a second. Its neuron takes knocks × weight + gap × weight + bias. Above 0 it says pipe, and otherwise person. Somebody went to look each time, so you know what it was.',
    start: { w1: 1, w2: 1, b: -10, night: 1 },
    controls: [
      { c: 'w1', is: 'dial', label: 'Weight of the knocks', min: -4, max: 4, says: shown },
      { c: 'w2', is: 'dial', label: 'Weight of the gap', min: -4, max: 4, says: shown },
      { c: 'b', is: 'dial', label: 'Bias', min: -16, max: 16, says: shown },
      { c: 'night', is: 'pick', label: 'Sounds', options: [[1, 'Night 1'], [2, 'Night 2']] }
    ],
    run: run,
    ask: function () { return { q: 'How many of the six sounds does the neuron get right?', unit: 'sounds' }; },
    of: function (R) { return R.right; },
    before: function (S, ui, kit) { return stage(S, null, ui, kit); },
    after: function (S, R, ui, kit) { return stage(S, R, ui, kit); },
    say: say,
    head: ['night', 'weights', 'bias', 'right', 'wrong about'],
    row: function (S, R) { var bad = wrong(S, R); return [S.night, shown(S.w1) + ' and ' + shown(S.w2), shown(S.b), R.right, bad.length ? bad.map(function (q) { return q[0]; }).join(', ') : 'none']; },
    goals: [
      { ask: 'Night 1: five of six right, and the weight of the gap is 0.',
        hit: function (S, R) { return S.night === 1 && !S.w2 && R.right === 5; },
        then: 'With a weight of 0 the gap does not count, so the line stands upright. Only the number of knocks decides.',
        by: [{ w1: 1, w2: 0, b: -4, night: 1 }] },
      { ask: 'Two neurons with the same weights, not both 0, and another bias. They disagree about three sounds or more of the same night.',
        hit: function (S, R, all) {
          return !deaf(S) && all.some(function (t) { return t.S.night === S.night && t.S.w1 === S.w1 && t.S.w2 === S.w2 && t.S.b !== S.b && t.R.out.filter(function (x, i) { return x !== R.out[i]; }).length >= 3; });
        },
        then: 'Another bias changes every sum by the same amount. The line moves to another place, and it does not turn.',
        by: [{ w1: 1, w2: -1, b: 0, night: 1 }, { w1: 1, w2: -1, b: 6, night: 1 }] },
      { ask: 'Night 1: all six right.',
        hit: function (S, R) { return S.night === 1 && R.right === 6; },
        then: 'One straight line separates the pipes from the persons here, so one neuron is enough. It has to listen to both numbers: with a weight of 0, five is the most.',
        by: [{ w1: 2, w2: -1, b: -6, night: 1 }] },
      { ask: 'Two neurons with other numbers that draw the same line and give the same answers.',
        hit: function (S, R, all) { return !!R.ends && all.some(function (t) { return t.S.night === S.night && !!t.R.ends && twin(t.S, S); }); },
        then: 'From one neuron to the other, every number is multiplied by the same factor, so every sum is too, and no sum gets past 0. Larger weights alone do not make a neuron better.',
        by: [{ w1: 1, w2: -1, b: -3, night: 1 }, { w1: 2, w2: -2, b: -6, night: 1 }] },
      { ask: 'Night 2: five of six right. Is there a neuron that gets all six?',
        hit: function (S, R) { return S.night === 2 && R.right === 5; },
        then: 'No. D lies exactly halfway between B and F, and a straight line cannot have both ends on one side and the middle on the other. Two neurons in a hidden layer draw two lines, and the three persons fit between them.',
        by: [{ w1: 1, w2: -1, b: -2, night: 2 }] }
    ],
    more: 'Some things are wrong when there is too little of them, and also when there is too much, such as the time for which a lift door stays open. Where would you put the two limits, and would everybody in your block put them in the same place?',
    samples: function () {
      var out = [], i, n;
      for (n = 1; n <= 2; n++) {
        for (i = 0; i < 33; i++) out.push({ w1: (i * 2 + n) % 9 - 4, w2: (i * 5) % 9 - 4, b: i - 16, night: n });
        [-3, -1, 0, 1, 2, 4].forEach(function (w1) { [-4, -2, -1, 0, 1, 3].forEach(function (w2) { [-13, -6, 0, 7].forEach(function (b) { out.push({ w1: w1, w2: w2, b: b, night: n }); }); }); });
      }
      return out;
    },
    drawn: { field: field, fits: fits, neuron: neuron }             // for a test in node, where nothing can be drawn
  };
  if (node) module.exports = LAB; else root.SSBD_LAB = LAB;
})(typeof window === 'undefined' ? globalThis : window);
