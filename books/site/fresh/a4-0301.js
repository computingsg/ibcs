/* The fresh questions of unit A4.3.1, linear regression. Only the page of this unit loads this script: see "Fresh questions" in site/README.md.
   The numbers are drawn so that every line has whole numbers: first the line, then the errors, then the dots.
   tools/fresh/a4_0301.py goes the other way. It gets the dots, lays the line with the smallest sum of squares through them, and never reads this script. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, P = K.P, TABLE = K.TABLE, range = K.range, nf = K.nf, sum = K.sum;
  K.listings('A4.3.1', {}, {});

  var MINUS = '\u2212', FIVE = [1, 2, 3, 4, 5], SIDES = ['too large', 'too small', 'right'], YES = ['yes', 'no'];
  function until(f) { var tries = 0, x; do { x = f(); tries += 1; if (tries > 90000) throw new Error('no question after 90,000 tries'); } while (!x); return x; }
  function size(a) { return a.map(Math.abs); }
  function sq(a) { return a.map(function (x) { return x * x; }); }
  function minus(a, b) { return a.map(function (x, i) { return x - b[i]; }); }
  function flip(a) { return a.map(function (x) { return x === 0 ? 0 : -x; }); }
  function zeros(a) { return a.filter(function (x) { return x === 0; }).length; }
  function plus(c) { return c < 0 ? ' ' + MINUS + ' ' + nf(-c) : ' + ' + nf(c); }
  function line(y, m, x, c) { return '**' + y + ' = ' + nf(m) + ' × ' + x + plus(c) + '**'; }
  function at(m, c, xs) { return xs.map(function (x) { return m * x + c; }); }
  function show(a) { return a.map(nf).join(', '); }
  // several numbers in one box, in a row. A true minus stands in the answer that the page prints
  function row(l, a, wrong) { var f = K.seq(l, a, wrong); f.d = show(a); return f; }
  // errors that the line with the smallest sum of squares can have at 1, 2, 3, 4 and 5: they add up to 0, and so do the errors times x
  function rest(a, b, c) { return [a, b - 2 * a, a - 2 * b + c, b - 2 * c, c]; }
  function side(x, right) { return x > right ? SIDES[0] : x < right ? SIDES[1] : SIDES[2]; }
  // a field with dots. lines: [[slope, intercept], ...], the first one full, the second one dashed
  function FIELD(x, y, dots, lines, cap, words) {
    var ys = dots.map(function (d) { return Array.isArray(d) ? d[1] : d.at[1]; }), low = Math.min.apply(null, [0].concat(ys)), high = Math.max.apply(null, ys), gap = [1, 2, 5, 10, 20, 50, 100, 200].filter(function (s) { return (high - low) / s <= 9; })[0];
    var from = Math.floor(low / gap) * gap, to = (Math.floor(high / gap) + 1) * gap;
    var it = { p: 'dots', x: { name: x[0], from: 0, to: x[1], step: x[2], mm: x[3] }, y: { name: y, from: from, to: to, step: gap, mm: Math.round(4000 / (to - from)) / 100 }, dots: dots, cap: cap };
    if (words) it.words = words; else it.key = false;
    it.lines = lines.map(function (l, i) { var o = { m: l[0], c: l[1] }; if (i) o.dash = true; return o; });
    return { t: 'ml', items: [it] };
  }
  function pairs(ys) { return ys.map(function (y, i) { return [i + 1, y]; }); }

  // ---------- question 1: two lines by hand ----------
  kind('A4.3.1', {
    id: 'another', q: 1, land: 1, form: 'Compare', tag: 'another line', keeps: 'five dots, and three sums for a line', list: range(0, 60),
    make: function (r, item) {
      var best = item % 2, split = item % 3 === 2, dots = item % 3 === 0;                  // who wins by the squares, whether the sizes say something else, whether the line with more dots wins
      var it = until(function () {
        var A = [r.int(2, 6), r.int(-3, 7)], B = [A[0] + r.pick([-2, -1, 1, 2]), 0], e, f, ys, a, b, s, q;
        B[1] = A[1] - 3 * (B[0] - A[0]) + r.int(-2, 2);
        if (B[0] < 2 || B[0] > 7 || !A[1] || !B[1] || B[1] < -4 || B[1] > 12) return null;
        ys = at(A[0], A[1], FIVE).map(function (v) { return v + r.int(-5, 5); });
        e = minus(ys, at(A[0], A[1], FIVE)); f = minus(ys, at(B[0], B[1], FIVE));
        s = [sum(size(e)), sum(size(f))]; q = [sum(sq(e)), sum(sq(f))]; a = zeros(e); b = zeros(f);
        if (Math.min.apply(null, ys.concat(at(A[0], A[1], FIVE), at(B[0], B[1], FIVE))) < 0 || Math.max.apply(null, size(f)) > 8 || ys[4] <= ys[0] + 3) return null;
        if (s[0] === s[1] || q[0] === q[1] || a === b || a > 3 || b > 3 || Math.max(a, b) < 1) return null;
        if (Math.abs(sum(e)) > 6 || Math.abs(sum(f)) > 6 || (sum(e) && sum(f)) || (Math.floor(item / 6) % 2 ? sum(e) !== 0 : sum(f) !== 0)) return null;
        if ((q[1] < q[0]) !== (best === 1) || ((s[1] < s[0]) !== (q[1] < q[0])) !== split || ((b > a) === (q[1] < q[0])) !== dots) return null;
        return { A: A, B: B, ys: ys, e: e, f: f, s: s, q: q, hits: [a, b] };
      });
      var A = it.A, B = it.B, says = at(B[0], B[1], FIVE), ours = at(A[0], A[1], FIVE), f = it.f, e = it.e, NAME = ['line A', 'line B'], W = function (v) { return NAME[v[1] < v[0] ? 1 : 0]; };
      var three = function (l, g) {
        return [
          num(l + 'with signs', sum(g), [[sum(size(g)), 'With signs: a minus takes away.'], [-sum(g), 'With signs: look at the sign of the sum.']]),
          num(l + 'sizes', sum(size(g)), [[sum(g), 'Sizes: drop each minus sign first, and then add.'], [sum(sq(g)), 'Sizes: those are the squares.']]),
          num(l + 'squares', sum(sq(g)), [[sum(size(g)), 'Squares: multiply each error by itself, and then add.'], [sum(g) * sum(g), 'Squares: square each error first, and then add.'], [2 * sum(size(g)), 'Squares: multiply each error by itself, not by 2.'], [sum(size(g)) * sum(size(g)), 'Squares: square each error first, and then add.']])
        ];
      };
      return {
        spec: { hats: it.ys, a: A, b: B },
        stem: [
          P('Somebody who sells ice cream on a pier counts how many hats the wind blows into the sea. On five days the wind had the strengths 1 to 5.'),
          P('Two friends each draw a line by hand. Line A: ' + line('hats', A[0], 'wind', A[1]) + '. Line B: ' + line('hats', B[0], 'wind', B[1]) + '.'),
          TABLE(['wind', 'hats', 'line A says', 'error of A'], FIVE.map(function (x, i) { return [x, it.ys[i], ours[i], e[i]].map(nf); }), 'Line A is worked out already')
        ],
        parts: [
          part('What does **line B** say for the five days, and what are its errors? Square the errors, and add up the squares.', [
            [row('line B says', says, [[at(B[0], 0, FIVE), 'Line B says: what comes after ' + nf(B[0]) + ' × wind?'], [ours, 'Line B says: this is line A.'], [at(B[0], -B[1], FIVE), 'Line B says: look at the sign after the wind.']]),
              row('errors', f, [[flip(f), 'Errors: what was counted comes first, and then you take away.'], [size(f), 'Errors: a day with fewer hats than the line says gets a minus.'], [e, 'Errors: these are the errors of line A.']])],
            [row('errors squared', sq(f), [[f.map(function (x) { return x * Math.abs(x); }), 'Errors squared: a number below 0, times itself, is above 0.'], [size(f).map(function (x) { return 2 * x; }), 'Errors squared: multiply each one by itself, not by 2.']]),
              num('their sum', sum(sq(f)), [[sum(f), 'Their sum: this is the sum of the errors.'], [sum(size(f)), 'Their sum: add up the squares, not the errors.'], [sum(f) * sum(f), 'Their sum: square each error first, and then add.']])]
          ], { rule: 'One mark for what the line says with the errors, one for the squares with their sum.', show: [TABLE(['wind', 'hats', 'line B says', 'error', 'squared'], FIVE.map(function (x, i) { return [x, it.ys[i], says[i], f[i], f[i] * f[i]].map(nf); }))] }),
          part('Now take the errors of **line A**. Add them up with their signs, then their sizes without the signs, and then their squares.', [three('', e)]),
          part('Which line is better if you add up the sizes of the errors? And which one if you add up their squares?', [
            [pick('by the sizes', NAME, W(it.s), [[W([it.s[1], it.s[0]]), 'By the sizes: drop the minus signs in both lists and add. The smaller sum wins.']]),
              pick('by the squares', NAME, W(it.q), [[W([it.q[1], it.q[0]]), 'By the squares: lay the two sums of squares side by side. The smaller one wins.']])]
          ], { show: [TABLE(['', 'with signs', 'sizes', 'squares'], [['line A'].concat([sum(e), it.s[0], it.q[0]].map(nf)), ['line B'].concat([sum(f), it.s[1], it.q[1]].map(nf))])],
            why: split ? 'The two sums do not agree here. Squares make the large errors count more.' : null }),
          part('Through how many of the five dots does each line go? And is the line that goes through more dots the better one by the squares?', [
            [num('line A: dots', it.hits[0], [[5 - it.hits[0], 'Line A: so many dots lie beside it.']]), num('line B: dots', it.hits[1], [[5 - it.hits[1], 'Line B: so many dots lie beside it.']]),
              pick('better by the squares', YES, dots ? 'yes' : 'no', [[dots ? 'no' : 'yes', 'Better: which line has the smaller sum of squares, and through how many dots does it go?']])]
          ], { show: [FIELD(['wind', 6, 1, 8], 'hats', pairs(it.ys), [A, B], 'Full: line A. Dashed: line B')], why: 'A line goes through a dot when its error there is 0.' })
        ].map(function (p) { if (!p.why) delete p.why; return p; })
      };
    }
  });

  // ---------- question 4: one number typed wrong ----------
  kind('A4.3.1', {
    id: 'typed', q: 4, land: 2, form: 'Sabo', tag: 'one wrong point', bug: true, keeps: 'five numbers on one line, and one wrong key', list: range(0, 60),
    make: function (r, item) {
      var j = item % 5 + 1, up = Math.floor(item / 5) % 2 ? -1 : 1;
      var it = until(function () {
        var m = r.pick([5, 8, 10, 12, 15, 20, 25, 30]), c = r.pick([6, 8, 10, 12, 15, 20]), d = 10 * up * r.int(1, 4), right = at(m, c, FIVE), typed = right.slice(), digit = Math.floor(right[j - 1] / 10) % 10 + d / 10, M, C;
        if (digit < 0 || digit > 9) return null;
        typed[j - 1] += d; M = m + (j - 3) * d / 10; C = c + d / 5 - 3 * (j - 3) * d / 10;
        if (M <= 0 || !C || typed[j - 1] < 10 || K.sorted(typed).some(function (x, i, a) { return i && x === a[i - 1]; })) return null;
        if (Math.abs(d) < m / 2 && Math.abs(j - 3) < 2) return null;                       // far enough off the line to be seen
        var k = r.pick(FIVE.filter(function (x) { return x !== j && typed[x - 1] !== M * x + C; })), other = r.pick(j === 3 ? [1, 5] : item % 2 ? [3] : [6 - j === 3 ? 1 : 6 - j]), sign = r.pick([1, -1]);
        return { m: m, c: c, d: d, right: right, typed: typed, M: M, C: C, k: k, other: other, sign: sign, much: 10 * r.int(1, 4) };
      });
      var m = it.m, c = it.c, M = it.M, C = it.C, t = it.typed, says = M * it.k + C, bend = (it.other - 3) * it.sign, ends = (t[4] - t[0]) / 4, low = it.sign / 5 - 3 * (it.other - 3) * it.sign / 10;
      var wrongs = function (right, L, say) { return SIDES.filter(function (x) { return x !== right; }).map(function (x) { return [x, L + say]; }); };
      return {
        spec: { typed: t, line: [M, C], of: it.k, other: [it.other, it.sign * it.much] },
        stem: [
          P('A gym weighs one of its bars with 1, 2, 3, 4 and 5 pairs of plates. Every pair weighs the same. Somebody types the five numbers and hits one wrong key, so **one of them is wrong**.'),
          TABLE(['pairs', 'kg, as typed'], FIVE.map(function (x, i) { return [nf(x), nf(t[i])]; })),
          P('The computer lays its line through the typed numbers: ' + line('kg', M, 'pairs', C) + '.')
        ],
        parts: [
          part('Which number is wrong? Type how many pairs it stands for, and the right number of kilograms.', [
            [num('pairs', j, FIVE.map(function (x) { return [x, 'Pairs: leave this number out. Do the other four lie on one line?']; })),
              num('right', it.right[j - 1], [[t[j - 1], 'Right: that is the number as it was typed.'], [M * j + C, 'Right: that is what the line of the computer says. It was pulled away by the wrong number.'], [it.right[j - 1] + 2 * it.d, 'Right: is the typed number too large or too small?']], { u: 'kg' })]
          ], { show: [FIELD(['pairs', 6, 1, 8], 'kg', pairs(t), [[M, C]], 'The typed numbers, and the line of the computer')] }),
          part('What would the line be with the right numbers? And what has the wrong number done to the line of the computer?', [
            { f: [num('your slope', m, [[M, 'Your slope: that is the line of the computer.'], [ends, 'Your slope: take two numbers that you trust.'], [c, 'Your slope: that is the bar without plates.']]),
              num('your intercept', c, [[C, 'Your intercept: that is the line of the computer.'], [c + m, 'Your intercept: that is the bar with one pair. Go back to no pair.'], [m, 'Your intercept: that is what one pair weighs.']])] },
            { f: [pick('the computer’s slope', SIDES, side(M, m), wrongs(side(M, m), 'The computer’s slope: ', 'how many kilograms does one more pair bring, in its line and in yours?')),
              pick('the computer’s intercept', SIDES, side(C, c), wrongs(side(C, c), 'The computer’s intercept: ', 'what does each of the two lines say for the bar without plates?'))] }
          ], { rule: 'One mark for your line, one for the two words.', show: [FIELD(['pairs', 6, 1, 8], 'kg', pairs(t), [[M, C], [m, c]], 'Full: the line of the computer. Dashed: the right line')] }),
          part('The number for ' + it.k + (it.k === 1 ? ' pair' : ' pairs') + ' was typed right. What does the line of the computer say for it, and what is the error?', [
            [num('the line says', says, [[t[it.k - 1], 'The line says: that is the typed number.'], [m * it.k + c, 'The line says: take the line of the computer.'], [M * it.k, 'The line says: what comes after ' + nf(M) + ' × pairs?'], [M * it.k - C, 'The line says: look at the sign after the pairs.']], { u: 'kg' }),
              num('the error', t[it.k - 1] - says, [[says - t[it.k - 1], 'The error: what was typed comes first, and then you take away.'], [0, 'The error: the number is right. But does the line go through it?']])]
          ], { why: 'One wrong number moves the whole line, so the right numbers get errors too.' }),
          part('Another time the four other numbers are right, and the one for ' + it.other + (it.other === 1 ? ' pair' : ' pairs') + ' is ' + it.much + ' kg too ' + (it.sign > 0 ? 'high' : 'low') + '. What happens to the line of the computer?', [
            [pick('its slope is', SIDES, side(bend, 0), wrongs(side(bend, 0), 'Its slope: ', 'draw five dots on a line and move this one. Which end of the line goes with it?')),
              pick('its intercept is', SIDES, side(low, 0), wrongs(side(low, 0), 'Its intercept: ', 'the line moves. Where does it meet 0 pairs now, higher or lower than before?'))]
          ], { why: it.other === 3 ? 'The number in the middle moves both ends of the line alike, so the slope stays.' : it.other < 3 ? 'This number stands at the left, so it pulls the left end of the line with it. The right end does not follow, and the slope changes.' : 'This number stands at the right, so it pulls the right end of the line with it. The left end does not follow, and the slope changes.' })
        ]
      };
    }
  });

  // ---------- question 6: how far a line may be used ----------
  kind('A4.3.1', {
    id: 'range', q: 6, land: 2, form: 'Predict', tag: 'outside the points', keeps: 'one line, and the stretch on which it was measured', list: range(0, 60),
    make: function (r, item) {
      var sort = ['spring', 'fills', 'empties'][item % 3], inside = Math.floor(item / 3) % 2 + 1;
      var it = until(function () {
        var step = r.pick([1, 2]), from = step * r.int(1, 2), xs = range(0, r.int(4, 6)).map(function (i) { return from + i * step; }), to = xs[xs.length - 1], m, c, far, real, edge;
        if (sort === 'spring') {
          m = r.int(2, 6); c = r.int(8, 20); far = to * 2 + r.int(1, 6); real = m * far + c + r.int(8, 40);
        } else if (sort === 'fills') {
          m = r.int(6, 15); c = 5 * r.int(2, 8); edge = 10 * r.int(12, 20); far = to * 2 + r.int(3, 10); real = edge;
          if (m * to + c > edge - 15 || m * far + c < edge + 15) return null;
        } else {
          m = -r.int(6, 15); c = 10 * r.int(12, 20); edge = c + 5 * r.int(1, 3); far = to * 2 + r.int(3, 10); real = 0;
          if (m * to + c < 15 || m * far + c > -15) return null;
        }
        var miss = r.pick(sort === 'spring' ? [-1, 1] : [-2, -1, 1, 2]), x = r.pick(xs.slice(1, -1));
        var outs = range(to + 1, far).filter(function (v) { var y = m * v + c; return sort === 'spring' ? v >= to * 1.5 : sort === 'fills' ? y > edge : y < 0; }), ins = range(from + 1, to + 1).filter(function (v) { return v !== x; });
        if (outs.length < 2 || ins.length < 2) return null;
        var three = r.shuffle(r.sample(ins, inside).concat(r.sample(outs, 3 - inside)));
        return { xs: xs, from: from, to: to, m: m, c: c, far: far, real: real, edge: edge, x: x, miss: miss, three: three };
      });
      var m = it.m, c = it.c, x = it.x, says = m * x + c, y = says + it.miss, far = m * it.far + c, what = sort === 'spring' ? 'weights' : 'hours', list = it.xs.slice(0, -1).join(', ') + ' and ' + it.to + ' ' + what;
      var story = {
        spring: 'A spring hangs on a hook. Somebody hangs equal weights on it and measures how long it is, with ' + list + '.',
        fills: 'A pool is filled with a hose. Somebody measures how deep the water is, after ' + list + '. When the pool is full, the water in it is ' + it.edge + ' cm deep.',
        empties: 'A pump empties a pool. Somebody measures how deep the water is, after ' + list + '.'
      }[sort];
      var when = function (v) { return sort === 'spring' ? 'With ' + v + ' weights' : 'After ' + v + ' hours'; };
      var theory = [num('the line says', far, [[m * it.far, 'The line says: what comes after ' + nf(m) + ' × ' + what + '?'], [(m + c) * it.far, 'The line says: multiply first, then add.'], [it.real, 'The line says: put ' + it.far + ' into the line, and work it out.'], [m < 0 ? -far : null, 'The line says: look at the sign.'], [m < 0 ? -m * it.far + c : null, 'The line says: does the water rise?'], null], { u: 'cm' })];
      return {
        spec: { sort: sort, xs: it.xs, line: [m, c], x: x, y: y, three: it.three, far: it.far, edge: it.edge || null, real: sort === 'spring' ? it.real : null },
        stem: [P(story), P('The line of the computer: ' + line(sort === 'spring' ? 'length in cm' : 'depth in cm', m, what, c) + '.')],
        parts: [
          part(when(x) + (sort === 'spring' ? ' the spring was ' : ' the water was ') + y + ' cm ' + (sort === 'spring' ? 'long' : 'deep') + '. What does the line say for it, and what is the error?', [
            [num('the line says', says, [[m * x, 'The line says: what comes after ' + nf(m) + ' × ' + what + '?'], [(m + c) * x, 'The line says: multiply first, then add.'], [y, 'The line says: that is what was measured.'], [m < 0 ? -m * x + c : null, 'The line says: look at the sign before ' + -m + '.']], { u: 'cm' }),
              num('the error', it.miss, [[-it.miss, 'The error: what was measured comes first, and then you take away.'], [0, 'The error: compare what the line says with what was measured.']], { u: 'cm' })]
          ]),
          part('May you rely on the line for these numbers of ' + what + '?', [
            it.three.map(function (v) { var ok = v <= it.to; return pick(v + ' ' + what, YES, ok ? 'yes' : 'no', [[ok ? 'no' : 'yes', v + ' ' + what + ': look for the smallest and the largest number that was measured. Where does this one lie?']]); })
          ], { why: 'It was measured from ' + it.from + ' to ' + it.to + ' ' + what + '. Between them the dots lie close to the line. Further out nobody has looked.' }),
          sort === 'spring'
            ? part(it.far + ' weights are too heavy for the spring. It stretches to ' + it.real + ' cm, and it stays bent. What does the line say for ' + it.far + ' weights, and what is the error?', [theory, [num('the error', it.real - far, [[far - it.real, 'The error: what was measured comes first, and then you take away.'], [it.real, 'The error: that is how long the spring is.'], [it.real - says, 'The error: take what the line says for ' + it.far + ' weights.']], { u: 'cm' })]])
            : part('Nobody watches, and the ' + (sort === 'fills' ? 'hose' : 'pump') + ' runs for ' + it.far + ' hours. What does the line say then, and how deep is the water really?', [theory, [num('really', it.real, [[far, 'Really: can the water in this pool stand so ' + (sort === 'fills' ? 'high' : 'low') + '?'], [m < 0 ? c : null, 'Really: that is how deep it was at the start.']], { u: 'cm' })]],
              { why: sort === 'fills' ? 'When the pool is full, the water runs over the edge. The line does not know that.' : 'When the pool is empty, it stays empty. The line does not know that.' })
        ]
      };
    }
  });

  // ---------- question 7: from two exact numbers to the line ----------
  kind('A4.3.1', {
    id: 'two', q: 7, land: 3, form: 'Gostan', tag: 'from points to the line', keeps: 'two exact numbers, and the line that they give', list: range(0, 60),
    make: function (r, item) {
      var sort = ['cinema', 'crate', 'diver'][item % 3];
      var it = until(function () {
        var m, c, a, b, mid, top, most;
        if (sort === 'cinema') { m = 5 * r.int(17, 25); c = 10 * r.int(20, 45); a = r.int(2, 5); b = a + r.int(4, 8); top = 50 * r.int(28, 50); }
        if (sort === 'crate') { m = r.pick([0.5, 1, 1.5, 2]); c = r.pick([1.5, 2, 2.5, 3, 3.5]); a = r.int(2, 5); b = a + r.int(3, 7); top = r.int(14, 30); }
        if (sort === 'diver') { m = -r.int(3, 9); c = 5 * r.int(38, 46); a = r.int(3, 8); b = a + r.int(4, 10); top = 50; }
        most = Math.floor((top - c) / m + 1e-9); mid = r.pick(range(a + 1, b));
        if (most <= b + 1 || most > (sort === 'diver' ? 60 : 20) || (b - a) === 1 || mid === a) return null;
        if (item % 4 !== 3 && m * most + c === top) return null;                          // mostly something is left over
        return { m: m, c: c, a: a, b: b, mid: mid, top: top, most: most };
      });
      var m = it.m, c = it.c, ya = m * it.a + c, yb = m * it.b + c, n = it.b - it.a, y = m * it.mid + c, exact = (it.top - c) / m;
      var T = {
        cinema: {
          x: 'row', y: 'distance', u: 'cm', each: 'each further row', w: function (n) { return 'row ' + n; },
          stem: 'In a cinema all rows stand equally far apart. Row ' + it.a + ' is ' + nf(ya) + ' cm from the screen, and row ' + it.b + ' is ' + nf(yb) + ' cm from it.',
          a: 'How many centimetres does each further row add?', c: 'How far from the screen is row ' + it.mid + '?',
          o: ['how far the first row is from the screen', 'how far one row is from the next', 'the place of a row 0, which nobody has built'],
          e: 'The last row may be at most ' + nf(it.top) + ' cm from the screen. How many rows can there be?', l: 'rows',
          hint: ['The first row: what does your line say for row 1?', 'That is the other number of the line.'], more: 'How far from the screen is the last of so many rows?'
        },
        crate: {
          x: 'bottles', y: 'kg', u: 'kg', each: 'each further bottle', w: function (n) { return n + ' bottles'; },
          stem: 'All bottles in a crate weigh the same. With ' + it.a + ' bottles the crate weighs ' + nf(ya) + ' kg, and with ' + it.b + ' bottles ' + nf(yb) + ' kg.',
          a: 'How many kilograms does each further bottle add?', c: 'What does the crate weigh with ' + it.mid + ' bottles?',
          o: ['what the crate weighs with one bottle', 'what one bottle weighs by itself', 'what the crate weighs without a bottle'],
          e: 'Somebody may lift at most ' + it.top + ' kg. How many bottles can be in the crate at most?', l: 'bottles',
          hint: ['One bottle: what does your line say for 1?', 'That is the other number of the line.'], more: 'What does the crate weigh with so many bottles?'
        },
        diver: {
          x: 'minutes', y: 'bar', u: 'bar', each: 'each further minute', w: function (n) { return n + ' minutes'; },
          stem: 'A diver stays at one depth and breathes the same amount of air every minute. A gauge on the tank shows how much is left. After ' + it.a + ' minutes it shows ' + nf(ya) + ' bar, and after ' + it.b + ' minutes ' + nf(yb) + ' bar.',
          a: 'By how much does the number on the gauge change with each further minute? Write a minus sign if it falls.', c: 'What did the gauge show after ' + it.mid + ' minutes?',
          o: ['what the gauge showed after one minute', 'what the diver breathes in one minute', 'what the gauge showed at the start'],
          e: 'The diver goes up when the gauge shows less than 50 bar. What is the last full minute at which it still shows 50 or more?', l: 'minute',
          hint: ['After one minute: what does your line say for 1?', 'That is the other number of the line.'], more: 'What does the gauge show then?'
        }
      }[sort];
      var right = T.o[2], share = function (v) { return Math.round(v * 100) / 100 === v ? v : null; };
      return {
        spec: { sort: sort, a: [it.a, ya], b: [it.b, yb], mid: it.mid, top: it.top },
        stem: [P(T.stem)],
        parts: [
          part(T.a, [[num(T.each, m, [[yb - ya, 'That is for all the ' + n + ' together.'], [-m, m < 0 ? 'Does the number on the gauge rise or fall?' : 'Which of the two numbers is larger?'], [share(ya / it.a), 'Compare the two numbers with each other. What has changed from the first to the second?'], [share(yb / it.b), 'Compare the two numbers with each other. What has changed from the first to the second?']], { u: T.u })]]),
          part('The line is: ' + T.y + ' = your first number × ' + T.x + ', plus a second number. What is the second number?', [[num('second number', c, [[ya, 'Try your line with ' + T.w(it.a) + '. Does it say ' + nf(ya) + '?'], [yb, 'Try your line with ' + T.w(it.b) + '. Does it say ' + nf(yb) + '?'], [ya + m * it.a, 'Go back from ' + it.a + ' to 0. Do the numbers get larger or smaller on the way?'], [c + m, 'That is for 1. Go back one more step.']], { u: T.u })]]),
          part(T.c, [[num('the line says', y, [[m * it.mid, 'You have left out the second number of the line.'], [share((ya + yb) / 2), 'That lies in the middle between the two numbers. Does ' + it.mid + ' lie in the middle too?']], { u: T.u })]]),
          part('What does the second number of the line tell you here?', [[pick('it tells', r.shuffle(T.o), right, [[T.o[0], T.hint[0]], [T.o[1], T.hint[1]]])]], { why: sort === 'cinema' ? 'The line begins with row 1. Its second number belongs to a row that is not there.' : 'It belongs to 0 ' + T.x + ', and that can really be measured.' }),
          part(T.e, [[num(T.l, it.most, [[it.most + 1, T.more], [it.most - 1, sort === 'diver' ? 'What does the gauge show one minute later?' : 'Is there room for one more?'], [sort === 'diver' ? Math.floor(c / -m) : null, 'By then the tank is nearly empty. What does the gauge show at the minute that you look for?'], [exact === it.most ? null : share(exact), 'Only whole numbers count here.'], [Math.floor(it.top / Math.abs(m)), 'You have left out the second number of the line.']])]], { why: 'For ' + it.most + ' the line says ' + nf(m * it.most + c) + ', and for ' + (it.most + 1) + ' it says ' + nf(m * (it.most + 1) + c) + '.' })
        ]
      };
    }
  });

  // ---------- question 8: all the steps to R² ----------
  var RESTS = [];                                                                          // errors, and how large their squares are together
  range(-6, 7).forEach(function (a) { range(-6, 7).forEach(function (b) { range(-6, 7).forEach(function (c) { var e = rest(a, b, c), s = sum(sq(e)); if (s && zeros(e) < 3 && Math.max.apply(null, size(e)) < 15) RESTS.push([e, s]); }); }); });
  kind('A4.3.1', {
    id: 'steps', q: 8, land: 3, form: 'Trace', tag: 'all the steps', keeps: 'from the line to R²', list: range(0, 60),
    make: function (r, item) {
      var falls = item % 2 === 0, near = Math.floor(item / 2) % 2 === 0, place = ['in', 'out', 'in', 'out', 'out'][item % 5];
      var it = until(function () {
        var m = (falls ? -1 : 1) * r.int(2, 14), e = r.pick(RESTS), all = 10 * m * m + e[1], R = 100 - 100 * e[1] / all, mid = r.int(40, 160), c = mid - 3 * m, says = at(m, c, FIVE), ys = says.map(function (v, i) { return v + e[0][i]; }), edge = 10 * r.int(20, 26), far = r.int(7, 14), then = m * far + c;
        if (Math.abs(R - Math.round(R)) > 1e-9 || R < 45 || R > 99 || Math.min.apply(null, ys.concat(says)) < 5 || Math.max.apply(null, ys.concat(says)) > edge - 10) return null;
        if (sum(size(e[0])) < 6 || Math.max.apply(null, size(minus(ys, [mid, mid, mid, mid, mid]))) > 31) return null;
        if ((then < 0 || then > edge) !== (place === 'out') || then === 0 || then === edge || Math.abs(then) < 3) return null;
        return { m: m, c: c, e: e[0], left: e[1], all: all, R: Math.round(R), mid: mid, says: says, ys: ys, edge: edge, far: far, then: then };
      });
      var R = it.R / 100, other = until(function () { var q = it.R + (near ? -1 : 1) * r.int(4, 30); return q >= 30 && q <= 99 || (!near && it.R > 95) ? Math.min(q, 99) : null; });
      if (other === it.R) other = it.R - 7;                                                 // no better line than 0.99 is asked for
      var mine = it.R > other, slope = (mine ? 1 : -1) * (Math.abs(it.m) + r.int(2, 9)), m = it.m, e = it.e, d = it.ys.map(function (y) { return y - it.mid; }), TWO = ['the line of this well', 'the line of the other well'];
      if (!mine) slope = r.pick([-3, -2, 2, 3]);                  // the better line is flat, the worse one steep and rising
      if (mine) slope = Math.abs(slope);
      var win = TWO[mine ? 0 : 1], lose = TWO[mine ? 1 : 0];
      return {
        spec: { depths: it.ys, line: [m, it.c], other: other / 100, month: it.far, edge: it.edge },
        stem: [
          P('In a village somebody measures how deep the water stands in the well, at the end of five ' + (falls ? 'dry' : 'wet') + ' months.'),
          P('The line of the computer: ' + line('depth in cm', m, 'month', it.c) + '. The mean of the five depths is ' + it.mid + ' cm.'),
          TABLE(['month', 'depth in cm'], FIVE.map(function (x, i) { return [nf(x), nf(it.ys[i])]; }))
        ],
        parts: [
          part('What does the line say for months 1 to 5? What are the errors, and what are their squares? Last, take each depth minus the mean, and square that.', [
            [row('the line says', it.says, [[at(m, 0, FIVE), 'The line says: what comes after ' + nf(m) + ' × month?'], [at(-m, it.c, FIVE), 'The line says: does the water rise or fall?'], [range(0, 5).map(function (x) { return m * x + it.c; }), 'The line says: the first month has the number 1.']]),
              row('errors', e, [[flip(e), 'Errors: what was measured comes first, and then you take away.'], [size(e), 'Errors: a depth below the line gets a minus.']])],
            [row('errors squared', sq(e), [[e.map(function (x) { return x * Math.abs(x); }), 'Errors squared: a number below 0, times itself, is above 0.'], [size(e).map(function (x) { return 2 * x; }), 'Errors squared: multiply each one by itself, not by 2.']]),
              num('their sum', it.left, [[0, 'Their sum: no square is below 0. Add up the squares, not the errors.'], [sum(size(e)), 'Their sum: add up the squares, not the errors.']])],
            [row('from the mean, squared', sq(d), [[size(d), 'From the mean: multiply each difference by itself.'], [d, 'From the mean: multiply each difference by itself.'], [it.says.map(function (v) { return (v - it.mid) * (v - it.mid); }), 'From the mean: take what was measured, not what the line says.'], [d.map(function (x) { return x * Math.abs(x); }), 'From the mean: a number below 0, times itself, is above 0.']]),
              num('its sum', it.all, [[0, 'Its sum: add up the squares, not the differences.'], [sum(size(d)), 'Its sum: add up the squares, not the differences.'], [it.all - it.left, 'Its sum: take what was measured, not what the line says.']])]
          ], { rule: 'One mark for what the line says with the errors, one for the squares with their sum, one for the last row with its sum.',
            show: [
              TABLE(['month', 'depth', 'the line', 'error', 'squared'], FIVE.map(function (x, i) { return [x, it.ys[i], it.says[i], e[i], e[i] * e[i]].map(nf); })),
              TABLE(['month', 'depth', 'from the mean', 'squared'], FIVE.map(function (x, i) { return [x, it.ys[i], d[i], d[i] * d[i]].map(nf); }))
            ] }),
          part('What is R²? Another well has the line ' + line('depth in cm', slope, 'month', r.int(30, 90)) + ', with R² = ' + (other / 100).toFixed(2) + '. Which line fits its own dots better?', [
            [num('R²', R, [[(100 - it.R) / 100, 'R²: that is the part that is left. How much is gone?'], [it.left, 'R²: it is never above 1. Divide the one sum by the other.'], [100 * it.all % it.left ? null : it.all / it.left, 'R²: it is never above 1. Which sum is divided by which?'], [-R, 'R²: does the sign of the slope come into it?'], [it.R, 'R²: as a number between 0 and 1.']]),
              pick('the better fit', TWO, win, [[lose, 'The better fit: compare the two R². Does it matter how steep a line is, or whether it rises?']])]
          ], { why: '1 ' + MINUS + ' ' + nf(it.left) + ' ÷ ' + nf(it.all) + ' = ' + R.toFixed(2) + '. A line can fit well whether it rises or falls, steeply or not.' }),
          part('From its bottom to its top edge the well is ' + it.edge + ' cm deep. What does the line say for month ' + it.far + '? Can that be the depth of the water in this well?', [
            [num('the line says', it.then, [[m * it.far, 'The line says: what comes after ' + nf(m) + ' × month?'], [-m * it.far + it.c, 'The line says: does the water rise or fall?'], [-it.then, 'The line says: look at the sign.']], { u: 'cm' }),
              pick('can that be', YES, place === 'in' ? 'yes' : 'no', [[place === 'in' ? 'no' : 'yes', 'Can that be: think of an empty well, and of a full one. Does your number lie between them?']])]
          ], { why: place === 'in' ? 'The well could hold that much water. But nobody has measured so late, so the line may still be wrong there.' : it.then < 0 ? 'Nothing is less deep than an empty well. The line goes on, and the water does not.' : 'The well would run over. The line goes on, and the water does not.' })
        ]
      };
    }
  });

  // ---------- question 9: what the errors show ----------
  kind('A4.3.1', {
    id: 'shape', q: 9, land: 3, form: 'Why like that?', tag: 'a pattern in the errors', keeps: 'one rolling ball, and the errors of a line', list: range(0, 60),
    make: function (r, item) {
      var sort = ['bowl', 'hill', 'one', 'none'][item % 4], j = [2, 3, 4][Math.floor(item / 4) % 3];
      var it = until(function () {
        var v = r.int(12, sort === 'hill' ? 130 : 60), a = r.int(3, sort === 'hill' ? 8 : 12), c = r.int(5, 30), e, ys, m = v, k = c, seven;
        if (sort === 'bowl' || sort === 'hill') {                                          // a steady change of speed: v × t and a × t × t
          if (sort === 'hill') { a = -a; if (v < -14 * a + 4) return null; }
          ys = FIVE.map(function (t) { return v * t + a * t * t; }); m = v + 6 * a; k = -7 * a; e = [2 * a, -a, -2 * a, -a, 2 * a]; seven = 7 * v + 49 * a;
        } else if (sort === 'one') {
          var d = 10 * r.pick([-4, -3, -2, 2, 3, 4]);
          ys = at(v, c, FIVE); ys[j - 1] += d; m = v + (j - 3) * d / 10; k = c + d / 5 - 3 * (j - 3) * d / 10; e = minus(ys, at(m, k, FIVE)); seven = 7 * v + c + r.int(-1, 1);
        } else {
          e = r.pick([[1, -2, 1, 0, 0], [0, 1, -2, 1, 0], [0, 0, 1, -2, 1], [1, -1, -1, 1, 0], [0, 1, -1, -1, 1], [1, -2, 1, 1, -1]].filter(function (x) { return sum(x) === 0 && x[3] + 2 * x[4] - x[1] - 2 * x[0] === 0; }));
          if (r.bool()) e = flip(e);
          ys = at(v, c, FIVE).map(function (y, i) { return y + e[i]; }); seven = 7 * v + c + r.pick([-2, -1, 1, 2]);
        }
        if (!k || seven === 7 * m + k || seven > 999 || ys.some(function (y, i) { return y < 3 || (i && y <= ys[i - 1] + 3); }) || seven <= ys[4] + 3) return null;
        return { ys: ys, m: m, k: k, e: e, seven: seven };
      });
      var e = it.e, says = 7 * it.m + it.k, n = it.seven - says;
      var SEE = { bowl: 'a curve that opens upwards, like a bowl', hill: 'a curve that opens downwards, like a hill', one: 'four dots on one line, and one dot far from it', none: 'no pattern, and no error above 2 cm' };
      var DO = { bowl: 'look for a curve instead', hill: 'look for a curve instead', one: 'read one number again', none: 'go on using this line' }, ACTS = ['go on using this line', 'look for a curve instead', 'read one number again'];
      var hint = {
        bowl: 'What they show: on which side of the line are the two ends, and on which side is the middle?', hill: 'What they show: on which side of the line are the two ends, and on which side is the middle?',
        one: 'What they show: leave the dot with the largest error out. Do the other four lie on a line of their own?', none: 'What they show: how large are the errors, and how sharp is the film?'
      };
      var far = e.map(Math.abs).indexOf(Math.max.apply(null, size(e))) + 1, left = sum(sq(e)), fit = 1 - left / (10 * it.m * it.m + left);
      return {
        spec: { cm: it.ys, line: [it.m, it.k], seven: it.seven },
        stem: [
          P('A ball rolls along a wall with a scale on it. Somebody reads from a film how far it has rolled after 1, 2, 3, 4 and 5 seconds. The film is not quite sharp, so each number can be wrong by up to 2 cm.'),
          TABLE(['seconds', 'centimetres'], FIVE.map(function (x, i) { return [nf(x), nf(it.ys[i])]; })),
          P('The line of the computer: ' + line('centimetres', it.m, 'seconds', it.k) + '. ' + (fit < 0.995 ? 'Its R² is ' + fit.toFixed(2) + '.' : 'Its R² is above 0.99.'))
        ],
        parts: [
          part('What are the five errors?', [[row('errors', e, [[flip(e), 'What was read comes first, and then you take away what the line says.'], [size(e), 'A number below the line gets a minus.'], [minus(it.ys, at(it.m, 0, FIVE)), 'What comes after ' + nf(it.m) + ' × seconds?']])]],
            { show: [TABLE(['seconds', 'centimetres', 'the line says', 'error'], FIVE.map(function (x, i) { return [x, it.ys[i], it.m * x + it.k, e[i]].map(nf); }))] }),
          part('Look at the signs and the sizes of the errors. What do the five dots show?', [[pick('they show', ['bowl', 'hill', 'one', 'none'].map(function (k) { return SEE[k]; }), SEE[sort], ['bowl', 'hill', 'one', 'none'].filter(function (k) { return k !== sort; }).map(function (k) { return [SEE[k], hint[sort]]; }))]],
            { show: [FIELD(['seconds', 6, 1, 8], 'centimetres', pairs(it.ys), [[it.m, it.k]], 'The five dots and the line of the computer')] }),
          part('The film goes on, and after 7 seconds the ball has rolled ' + nf(it.seven) + ' cm. What does the line say for 7 seconds, and what is the error?', [
            [num('the line says', says, [[it.seven, 'The line says: that is what was read from the film.'], [7 * it.m, 'The line says: what comes after ' + nf(it.m) + ' × seconds?'], [7 * it.m - it.k, 'The line says: look at the sign after the seconds.']], { u: 'cm' })],
            [num('the error', n, [[-n, 'The error: what was read comes first, and then you take away.'], [it.seven, 'The error: that is how far the ball has rolled.']], { u: 'cm' })]
          ]),
          part('What should one do next?', [[pick('next', ACTS, DO[sort], ACTS.filter(function (x) { return x !== DO[sort]; }).map(function (x) { return [x, x === ACTS[0] ? 'Next: R² says how near the dots lie to the line. What do the errors show besides?' : 'Next: go back to what the errors show. Would this help?']; }))]], {
            why: { bowl: 'The ball gets faster, so the dots bend upwards, and no straight line fits them for long.', hill: 'The ball gets slower, so the dots bend downwards, and no straight line fits them for long.',
              one: 'The number for ' + far + ' seconds does not go with the other four. It may have been read wrongly, and it pulls the whole line.', none: 'The errors are as small as the film allows, and the line still held after 7 seconds.' }[sort]
          })
        ]
      };
    }
  });

  // ---------- question 10: two kinds in one ----------
  kind('A4.3.1', {
    id: 'kinds', q: 10, land: 3, form: 'Zhng it', tag: 'two kinds in one', keeps: 'one line for two kinds', list: range(0, 60),
    make: function (r, item) {
      var sort = ['door', 'pace', 'cross'][item % 3], swap = Math.floor(item / 3) % 2;
      var it = until(function () {
        var gap = r.int(2, 5), from = r.int(2, 6), xs = [from, from + gap, from + 2 * gap], a, b, c, d;     // the first bus is the slower one at the last stop
        if (sort === 'door') { a = b = r.int(1, 4); d = r.int(4, 8); c = d + 2 * r.int(2, 5); }              // the same pace, and doors that take longer
        if (sort === 'pace') { b = r.int(1, 3); a = b + 2 * r.int(1, 2); c = d = r.int(4, 14); }             // the same doors, and another pace
        if (sort === 'cross') { b = r.int(1, 3); a = b + 2 * r.int(1, 2); c = r.int(4, 8); d = c + 2 * r.int(3, 12); }
        var P1 = at(a, c, xs), P2 = at(b, d, xs), M = (a + b) / 2, C = (c + d) / 2, e = minus(P1, at(M, C, xs)), far = xs[2] + r.int(3, 9);
        if (e.some(function (x) { return !x; }) || (sort === 'cross') !== (e[0] < 0) || e[2] < 0 || a * far + c === b * far + d) return null;
        if (Math.min.apply(null, size(minus(P1, P2))) < Math.max(4, 0.1 * Math.max.apply(null, P1.concat(P2)) + 1.5)) return null;   // so far apart that the dots do not touch in the picture
        return { xs: xs, slow: [a, c], fast: [b, d], M: M, C: C, far: far };
      });
      var old = swap ? it.fast : it.slow, neu = swap ? it.slow : it.fast, xs = it.xs, yo = at(old[0], old[1], xs), yn = at(neu[0], neu[1], xs), one = at(it.M, it.C, xs), WHERE = ['all above the line', 'all below the line', 'some above, some below'];
      var lies = function (ys) { var e = minus(ys, one); return e.every(function (x) { return x > 0; }) ? WHERE[0] : e.every(function (x) { return x < 0; }) ? WHERE[1] : WHERE[2]; };
      var places = function (name, ys) { var w = lies(ys); return pick(name, WHERE, w, WHERE.filter(function (x) { return x !== w; }).map(function (x) { return [x, 'T' + name.slice(1) + ': find its three dots. On which side of the line is each of them?']; })); };
      var own = function (name, l, ys) {
        var L = 'The ' + name + ' bus', n = xs[2] - xs[0];
        return [
          num(name + ': for each passenger', l[0], [[ys[2] - ys[0], L + ', each passenger: that is for ' + n + ' passengers more.'], [ys[1] - ys[0], L + ', each passenger: that is for ' + (xs[1] - xs[0]) + ' passengers more.'], [ys[0] % xs[0] ? null : ys[0] / xs[0], L + ', each passenger: are there no seconds that come at every stop?'], [it.M, L + ', each passenger: that is the one line for both.']], { u: 'seconds' }),
          num(name + ': plus', l[1], [[ys[0], L + ', plus: that is for ' + xs[0] + ' passengers. Go back to none.'], [it.C, L + ', plus: that is the one line for both.']], { u: 'seconds' })
        ];
      };
      var ask = r.pick(['old', 'new']), L = ask === 'old' ? old : neu, O = ask === 'old' ? neu : old, mine = L[0] * it.far + L[1], both = it.M * it.far + it.C;
      var dots = [];
      xs.forEach(function (x, i) { dots.push({ at: [x, yo[i]], is: 'one' }, { at: [x, yn[i]], is: 'two' }); });
      var top = it.far + 1, steps = top > 20 ? 5 : 2;
      var field = function (lines, cap) { return FIELD(['passengers', Math.ceil((xs[2] + 1) / steps) * steps, steps, Math.round(4800 / (Math.ceil((xs[2] + 1) / steps) * steps)) / 100], 'seconds', dots, lines, cap, { one: 'old bus', two: 'new bus' }); };
      return {
        spec: { passengers: xs, old: yo, 'new': yn, line: [it.M, it.C], ask: ask, far: it.far },
        stem: [
          P('How long does a bus stand at its stop? Somebody counts the passengers who get on or off, and measures the seconds, three times at an old bus and three times at a new one.'),
          TABLE(['passengers', 'old bus: seconds', 'new bus: seconds'], xs.map(function (x, i) { return [x, yo[i], yn[i]].map(nf); })),
          P('The computer lays **one line** through all six dots: ' + line('seconds', it.M, 'passengers', it.C) + '.'),
          field([[it.M, it.C]], 'The six stops and the one line')
        ],
        parts: [
          part('Where do the dots of each bus lie?', [[places('the old bus', yo), places('the new bus', yn)]], { show: [TABLE(['passengers', 'the one line', 'error, old bus', 'error, new bus'], xs.map(function (x, i) { return [x, one[i], yo[i] - one[i], yn[i] - one[i]].map(nf); }))] }),
          part('Give each bus a line of its own. How many seconds does each further passenger bring, and how many seconds come at every stop?', [own('old', old, yo), own('new', neu, yn)], { rule: 'One mark for each bus.', show: [field([old, neu], 'Full: the line of the old bus. Dashed: the line of the new bus')] }),
          part('At the next stop of ' + (ask === 'old' ? 'an old' : 'a new') + ' bus ' + it.far + ' passengers get on or off. How long does it stand there by its own line, and how long by the one line?', [
            [num('by its own line', mine, [[O[0] * it.far + O[1], 'By its own line: that is the other bus.'], [L[0] * it.far, 'By its own line: what comes at every stop?']], { u: 'seconds' }), num('by the one line', both, [[it.M * it.far, 'By the one line: what comes after ' + nf(it.M) + ' × passengers?'], [mine, 'By the one line: take the line that the computer laid through all six dots.']], { u: 'seconds' })]
          ], { why: 'The one line is ' + nf(Math.abs(both - mine)) + ' seconds too ' + (both > mine ? 'long' : 'short') + ' for this bus.' })
        ]
      };
    }
  });
});
