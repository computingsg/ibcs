/* The lab of A4.3.1 (Blk 4 #03-01): one wrong number. Five nights of another box, on the top floor, which lie exactly on one
   line. The pages have five other nights, and no number there is wrong by 10, 20 or 30. So no setting of this lab is a
   question of the book. */
(function (root) {
  'use strict';
  var node = typeof module !== 'undefined' && module.exports;
  var K = node ? require('../labkit.js') : root.SSBD_LABKIT.kit, many = K.many, num = K.num;

  var FLATS = [2, 4, 6, 8, 10], SLOPE = 2, FROM = 26, MIDDLE = 6;       // knocks = 2 × flats + 26
  var ACROSS = 'flats with water', UP = 'knocks';
  function right(x) { return SLOPE * x + FROM; }

  // The line with the smallest sum of squares, when one of five dots on a line is lifted by `off`. In the middle the line goes up
  // by a fifth of that. Its slope changes by (how far the dot is from the middle) × off ÷ 40: the squares of the five distances,
  // 16 + 4 + 0 + 4 + 16, make 40
  function run(S) {
    var x = FLATS[S.night - 1], m = SLOPE + (x - MIDDLE) * S.off / 40, c = right(MIDDLE) + S.off / 5 - m * MIDDLE;
    var typed = FLATS.map(function (f, i) { return right(f) + (i === S.night - 1 ? S.off : 0); });
    var says = FLATS.map(function (f) { return m * f + c; }), errors = typed.map(function (y, i) { return y - says[i]; });
    return { typed: typed, slope: m, intercept: c, says: says, errors: errors };
  }
  function line(R) { return 'knocks = ' + [num(R.slope), '×', 'flats', '+', num(R.intercept)].join('\u00a0') + '.'; }
  function pair(all, S, R, ok) { return all.some(function (t) { return t.S.off === S.off && S.off !== 0 && ok(t.R.slope - SLOPE, R.slope - SLOPE); }); }

  function field(S, R, now) {
    var dots = FLATS.map(function (f, i) { return S.off && i === S.night - 1 ? { at: [f, R.typed[i]], is: 'one', no: i + 1 } : { at: [f, R.typed[i]], no: i + 1 }; });
    var old = { m: SLOPE, c: FROM }, dashed = { m: SLOPE, c: FROM, dash: true };
    return {
      p: 'dots', x: { name: ACROSS, from: 0, to: 12, step: 2, mm: 5 }, y: { name: UP, from: 0, to: 80, step: 10, mm: 0.7 }, dots: dots,
      lines: now ? [{ m: R.slope, c: R.intercept }].concat(S.off ? [dashed] : []) : [old], errors: true,
      words: S.off ? { dot: 'typed right', one: 'typed wrong' } : { dot: 'typed right' },
      cap: !now ? 'The five nights as they were typed, and the right line' : S.off ? 'Full: the new line, with its errors. Dashed: the right line' : 'The line goes through all five dots'
    };
  }

  var LAB = {
    code: 'A4.3.1', name: 'Lab: one wrong number', title: 'One wrong number',
    how: 'Kaypoh, a box on a ceiling, counts knocks at night. They stand in a list beside the number of flats that used water, and the computer draws the line that fits best. These five nights lie exactly on **knocks = 2\u00a0×\u00a0flats\u00a0+\u00a026**. You are the gecko that types them: choose a night, and how far its number goes wrong.',
    start: { night: 2, off: 20 },
    controls: [
      { c: 'night', is: 'pick', label: 'Night with the wrong number', options: [[1, '1'], [2, '2'], [3, '3'], [4, '4'], [5, '5']] },
      { c: 'off', is: 'dial', label: 'How far it is off', min: -30, max: 30, step: 10, says: function (v) { return v === 0 ? 'not at all' : many(Math.abs(v), 'knock', 'knocks') + (v > 0 ? ' too high' : ' too low'); } }
    ],
    run: run,
    ask: function () { return { q: 'The slope was 2. What is it in the new line?', options: [['more', 'more than 2'], ['same', 'still 2'], ['less', 'less than 2']] }; },
    of: function (R) { return R.slope > SLOPE ? 'more' : R.slope < SLOPE ? 'less' : 'same'; },
    before: function (S, ui) { return [ui.block({ t: 'ml', items: [field(S, run(S), false)] })]; },
    after: function (S, R, ui) {
      var bold = function (i, t) { return S.off && i === S.night - 1 ? '**' + t + '**' : t; };
      return [ui.block({ t: 'ml', items: [field(S, R, true)] }),
        ui.table(['night', 'flats', 'typed', 'the line says', 'error'], FLATS.map(function (f, i) { return [i + 1, f, num(R.typed[i]), num(R.says[i]), num(R.errors[i])].map(function (t) { return bold(i, String(t)); }); }))];
    },
    say: function (S, R) {
      if (!S.off) return 'No number is wrong, so the line goes through all five dots. Its slope is still **2**.';
      var up = S.off > 0, lift = Math.abs(S.off) / 5;
      if (S.night === 3) return 'Night 3 lies in the middle. It ' + (up ? 'lifts' : 'lowers') + ' both ends of the line by ' + lift + ', so nothing turns. The slope is still **2**: ' + line(R);
      var side = S.night > 3 ? 'right' : 'left', end = S.night === 1 || S.night === 5;
      return 'Night ' + S.night + ' lies ' + (end ? 'at the ' + side + ' end' : side + ' of the middle') + ' and pulls that side of the line ' + (up ? 'up' : 'down') + '. So the slope goes from 2 to **' + num(R.slope) + '**'
        + (R.slope < 0 ? ', and the line falls: ' : R.slope === 0 ? ', and the line is flat: ' : ': ') + line(R);
    },
    head: ['wrong night', 'off by', 'slope', 'intercept'],
    row: function (S, R) { return [S.off ? S.night : 'none', (S.off > 0 ? '+' : '') + num(S.off), num(R.slope), num(R.intercept)]; },
    goals: [
      { ask: 'A wrong number that moves the line and does not turn it.',
        hit: function (S, R) { return S.off !== 0 && R.slope === SLOPE; },
        then: 'Night 3 lies in the middle of the five, so it moves both ends of the line alike. Somebody who looks only at the slope will not notice this mistake.',
        by: [{ night: 3, off: 30 }] },
      { ask: 'The same mistake at two nights: once the slope gets larger, and once it gets smaller.',
        hit: function (S, R, all) { return pair(all, S, R, function (a, b) { return a * b < 0; }); },
        then: 'Left and right of the middle, the same mistake turns the line in opposite ways.',
        by: [{ night: 2, off: 10 }, { night: 4, off: 10 }] },
      { ask: 'The same mistake at two nights: at one of them it changes the slope exactly twice as much as at the other.',
        hit: function (S, R, all) { return pair(all, S, R, function (a, b) { a = Math.abs(a); b = Math.abs(b); return a && b && (a === 2 * b || b === 2 * a); }); },
        then: 'Nights 1 and 5 lie 4 flats from the middle, nights 2 and 4 only 2. Twice as far from the middle, the same mistake turns the line twice as much.',
        by: [{ night: 2, off: 20 }, { night: 1, off: 20 }] },
      { ask: 'A wrong number that does not show in the errors: one of the right nights has an error of the same size.',
        hit: function (S, R) { var e = R.errors.map(Math.abs); return S.off !== 0 && e.some(function (x, i) { return i !== S.night - 1 && Math.abs(x - e[S.night - 1]) < 1e-9; }); },
        then: 'At the end of the row the line follows the wrong number and leaves the right one beside it. From the errors alone you cannot tell which of the two is wrong.',
        by: [{ night: 1, off: -10 }] },
      { ask: 'One wrong number, and the line falls.',
        hit: function (S, R) { return R.slope < 0; },
        then: 'Four nights say that more water goes with more knocks. One wrong number at the end of the row is enough to turn that round.',
        by: [{ night: 5, off: -30 }] }
    ],
    more: 'Think of a list of numbers that somebody keeps by hand where you live or learn. One of them is wrong. Who would notice it, and how?',
    samples: function () {
      var out = [];
      [1, 2, 3, 4, 5].forEach(function (night) { [-30, -20, -10, 0, 10, 20, 30].forEach(function (off) { out.push({ night: night, off: off }); }); });
      return out;
    }
  };
  if (node) module.exports = LAB; else root.SSBD_LAB = LAB;
})(typeof window === 'undefined' ? globalThis : window);
