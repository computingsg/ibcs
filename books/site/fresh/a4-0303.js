/* The fresh questions of unit A4.3.3, evaluation metrics and hyperparameter tuning. Only the page of this unit loads this script: see
   "Fresh questions" in site/README.md. Here a matrix is four counts, and every measure is a fraction with two decimals at most, so
   nothing has to be rounded. tools/fresh/a4_0303.py answers each question again: it writes out the cases one by one and asks each of them. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, text = K.text, P = K.P, TABLE = K.TABLE, LINES = K.LINES, range = K.range, nf = K.nf;
  K.listings('A4.3.3', {}, {});

  function until(f) { var tries = 0, x; do { x = f(); tries += 1; if (tries > 200000) throw new Error('no question after 200,000 tries'); } while (!x); return x; }
  function place(k, item) { return k.order.indexOf(item); }          // which of the 60 it is for a learner: neighbours then get different scenes
  function has(a, x) { return a.indexOf(x) >= 0; }
  function uniq(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }); }
  function gcd(a, b) { return b ? gcd(b, a % b) : a; }
  function quote(t) { return '“' + t + '”'; }
  function capital(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
  function ML(items) { return { t: 'ml', items: items }; }

  // ---------- a measure: a ÷ b, which has two decimals at most ----------
  function neat(a, b) { return b > 0 && 100 * a % b === 0; }
  function dec(a, b) { return String(Math.round(100 * a / b) / 100); }                                   // with two decimals at most
  function share(label, a, b, wrong) { // wrong: [[number above the line, number below it, hint, true if nobody would type it as a fraction], ...]
    if (!neat(a, b)) throw new Error(label + ': ' + a + ' ÷ ' + b + ' has more than two decimals');
    var d = dec(a, b), two = (a / b).toFixed(2), all = [d, two, (a / b).toFixed(3)], g = gcd(a, b), t = [];
    if (/0$/.test(two)) all.push((a / b).toFixed(1));
    all = all.concat(all.filter(function (x) { return /^0\./.test(x); }).map(function (x) { return x.slice(1); }), all.filter(function (x) { return /^0\./.test(x); }).map(function (x) { return x.replace('.', ','); }));
    all.push(Math.round(100 * a / b) + '%');
    range(1, g + 1).forEach(function (k) { if (g % k === 0) all.push(a / k + '/' + b / k); });
    (wrong || []).forEach(function (w) {
      if (!w || !(w[1] > 0) || w[0] * b === a * w[1]) return;
      uniq([dec(w[0], w[1])].concat(w[3] || w[1] === 1 ? [] : [w[0] + '/' + w[1]], neat(w[0], w[1]) ? [] : [(w[0] / w[1]).toFixed(3)])).forEach(function (v) { t.push([v, w[2]]); });
    });
    var f = text(label, uniq(all), t, a + ' ÷ ' + b + ' = ' + d);
    f.w = 'long';                                                                                         // one width for every measure
    return f;
  }
  // four counts: m.tp the positive ones that were called so, m.fn the ones that were missed, m.fp called so and not true, m.tn the rest
  function size(m) { return m.tp + m.fn + m.fp + m.tn; }
  function acc(m) { return [m.tp + m.tn, size(m)]; }
  function prec(m) { return [m.tp, m.tp + m.fp]; }
  function rec(m) { return [m.tp, m.tp + m.fn]; }
  function f1(m) { return [2 * m.tp, 2 * m.tp + m.fp + m.fn]; }
  function is(x) { return x[0] / x[1]; }
  function good(m) { return neat.apply(null, acc(m)) && neat.apply(null, prec(m)) && neat.apply(null, rec(m)); }
  function said(x) { return x[0] + ' ÷ ' + x[1] + ' = ' + dec(x[0], x[1]); }
  function matrix(s, m, more) { var it = { p: 'matrix', yes: s.yes, no: s.no, left: s.left, top: s.top, tp: m.tp, fn: m.fn, fp: m.fp, tn: m.tn }, key; for (key in more) it[key] = more[key]; return it; }
  function counts(m) { return [m.tp, m.fn, m.fp, m.tn]; }
  var TYPE = 'Type a measure as a decimal or as a fraction.';
  function halfway(m) { var p = prec(m), r = rec(m); return [p[0] * r[1] + r[0] * p[1], 2 * p[1] * r[1]]; }   // the middle of the two: a common slip for F1
  // the blanks of the three measures, with their traps. s.ys: the positive ones, by name. L: the words before each hint. other: the matrix
  // of the other program or the other limit, if there is one, and what to say of its number
  function old(f, other, hint) { return other && f(other)[1] ? f(other).concat(hint) : null; }
  function accuracy(s, m, L, other, say) {
    var n = size(m), a = acc(m), every = L + 'here every ' + s.one + ' counts, and not only some of them.';
    return share('accuracy', a[0], n, [old(acc, other, L + say), [n - a[0], n, L + 'that is the part that is wrong.'], [m.tp, n, L + 'two of the four numbers are right answers. Have you added both?'], prec(m).concat(every), rec(m).concat(every)]);
  }
  function precision(s, m, L, other, say) {
    var n = size(m), p = prec(m), only = L + 'only the ' + s.many + ' count that were called ' + quote(s.yes) + '.';
    return share('precision', p[0], p[1], [old(prec, other, L + say), rec(m).concat(L + 'look at what was said. How often was it ' + quote(s.yes) + '?'), [m.fp, p[1], L + 'that is the part that was not true.'], [m.tp, n, only], acc(m).concat(only)]);
  }
  function recall(s, m, L, other, say) {
    var n = size(m), r = rec(m), only = L + 'only the ' + s.ys + ' count.';
    return share('recall', r[0], r[1], [old(rec, other, L + say), prec(m).concat(L + 'look at what was there. How many ' + s.ys + ' were there?'), [m.fn, r[1], L + 'that is the part that was missed.'], [m.tp, n, only], acc(m).concat(only)]);
  }
  function measures(s, m, other, say) { return [[accuracy(s, m, 'Accuracy: ', other, say)], [precision(s, m, 'Precision: ', other, say)], [recall(s, m, 'Recall: ', other, say)]]; }

  // ---------- question 1: one neighbour, and three that vote ----------
  var NEAR = [
    { one: 'chestnut', many: 'chestnuts', yes: 'worm', no: 'good', ys: 'chestnuts with a worm', left: 'inside it was', top: 'the program said', say: 'A program looks at X-ray pictures of chestnuts. It compares a new one with chestnuts that it has learned, and says whether there is a worm in it.' },
    { one: 'bead', many: 'beads', yes: 'pearl', no: 'glass', ys: 'pearls', left: 'the bead was', top: 'the program said', say: 'A dealer buys old necklaces. A program compares each bead with beads that it has learned, and says whether it is a pearl or glass.' },
    { one: 'egg', many: 'eggs', yes: 'chick', no: 'none', ys: 'eggs with a chick', left: 'in the egg was', top: 'the program said', say: 'On a farm, each egg is held in front of a lamp. A program compares it with eggs that it has learned, and says whether there is a chick in it.' }
  ];
  var WAYS = ['goes up', 'goes down', 'stays'], TURNS = [[0, 2], [0, 0], [1, 0], [0, 1], [2, 0], [0, 2], [1, 1], [2, 1], [1, 2], [0, 0]];   // what precision does, and what recall does
  function counted(cases, k) { // cases: [really positive, the three nearest: positive or not]
    var m = { tp: 0, fn: 0, fp: 0, tn: 0 };
    cases.forEach(function (c) { var votes = c[1].slice(0, k).filter(Boolean).length, yes = 2 * votes > k; m[c[0] ? (yes ? 'tp' : 'fn') : yes ? 'fp' : 'tn'] += 1; });
    return m;
  }
  function way(x, y) { return Math.abs(is(x) - is(y)) < 1e-9 ? 2 : is(y) > is(x) ? 0 : 1; }
  kind('A4.3.3', {
    id: 'votes', q: 1, land: 1, form: 'Compare', tag: 'k', keeps: 'ten new cases', list: range(0, 60),
    make: function (r, item) {
      var s = NEAR[place(this, item) % 3], turn = TURNS[item % 10];
      var q = until(function () {
        var some = r.int(4, 5), cases = r.shuffle(range(0, 10).map(function (i) { return i < some; })).map(function (yes) { return [yes, [0, 1, 2].map(function () { return r.bool(0.66) ? yes : !yes; })]; });
        var one = counted(cases, 1), three = counted(cases, 3), a = acc(three), p = prec(three), e = rec(three);
        if (!p[1] || !prec(one)[1] || !neat.apply(null, p) || !neat.apply(null, prec(one)) || three.tp < 1 || one.tp < 1) return null;
        if (way(prec(one), p) !== turn[0] || way(rec(one), e) !== turn[1] || three.fn === three.fp) return null;
        if (is(acc(one)) > 0.9 || counts(three).filter(function (x) { return !x; }).length > 1) return null;
        if (way(a, p) === 2 || way(a, e) === 2 || way(p, e) === 2 || way(a, acc(one)) === 2) return null;      // each measure has a value of its own, and it is not that of k = 1
        if (cases.filter(function (c) { return uniq(c[1]).length > 1; }).length < 5) return null;
        return { cases: cases, one: one, three: three };
      });
      var word = function (b) { return b ? s.yes : s.no; }, m = q.three, first = q.one, y = s.yes, no = s.no, K1 = 'that is with k = 1. Now three have a vote.';
      var box = function (really, says, v, traps) { return num(really + ', program says ' + says, v, traps.map(function (t) { return [t[0], capital(really) + ', program says ' + says + ': ' + t[1]]; })); };
      return {
        spec: { cases: q.cases.map(function (c) { return [word(c[0])].concat(c[1].map(word)); }), yes: y, no: no },
        stem: [
          P(s.say + ' Here are ten new ' + s.many + '. For each one the table names its three nearest learned neighbours, the nearest first, and then what was true.'),
          TABLE([s.one, 'the three nearest', s.left], q.cases.map(function (c, i) { return [String(i + 1), c[1].map(word).join(', '), word(c[0])]; })),
          ML([matrix(s, first, { cap: 'With k = 1, only the nearest one counts' })])
        ],
        parts: [
          part('Now k = 3, and the three nearest have one vote each. Count again.', [
            [box(y, y, m.tp, [[first.tp, K1], [m.tp + m.fp, 'so often it says ' + quote(y) + '. How often is that true?'], [m.tp + m.fn, 'so many there are. Does it find each of them?']]),
              box(y, no, m.fn, [[first.fn, K1], [m.fp, 'here it really was ' + quote(y) + '. What did the program say?'], [m.fn + m.tn, 'so often it says ' + quote(no) + '. How often is that wrong?']])],
            [box(no, y, m.fp, [[first.fp, K1], [m.fn, 'here it really was ' + quote(no) + '. What did the program say?'], [m.tp + m.fp, 'so often it says ' + quote(y) + '. How often is that wrong?']]),
              box(no, no, m.tn, [[first.tn, K1], [m.tn + m.fn, 'so often it says ' + quote(no) + '. How often is that true?'], [m.tn + m.fp, 'so many there are. Is the program right about each of them?']])]
          ], { show: [ML([matrix(s, m, { sums: true, names: true, cap: 'With k = 3' })])] }),
          part('The three measures with k = 3. The positive case is ' + quote(y) + '. ' + TYPE, measures(s, m, first, 'that is with k = 1.')),
          part('From k = 1 to k = 3: what happens to precision, and what happens to recall?', [[
            pick('precision', WAYS, WAYS[turn[0]], WAYS.map(function (w) { return [w, 'Precision: take the first matrix too. How much of what it called ' + quote(y) + ' was true?']; })),
            pick('recall', WAYS, WAYS[turn[1]], WAYS.map(function (w) { return [w, 'Recall: take the first matrix too. How many of those that were there did it find?']; }))
          ]], { show: [TABLE(['', 'k = 1', 'k = 3'], [['precision', said(prec(first)), said(prec(m))], ['recall', said(rec(first)), said(rec(m))]])] })
        ]
      };
    }
  });

  // ---------- question 2: somebody else asks, and the other word is the positive one ----------
  var ASKERS = [
    { one: 'plant', many: 'plants', yes: 'weed', no: 'carrot', ys: 'weeds', ns: 'carrots', y1: 'weed', n1: 'carrot', left: 'the plant was', top: 'the robot said', who: 'the robot', say: 'A robot drives through a field of carrots and says of each plant what it is.', first: 'The farmer asks about the weeds', second: 'The cook asks about the carrots', him: 'the cook', before: 'the farmer' },
    { one: 'coin', many: 'coins', yes: 'fake', no: 'real', ys: 'fake coins', ns: 'real coins', y1: 'fake coin', n1: 'real coin', left: 'the coin was', top: 'the scanner said', who: 'the scanner', say: 'A scanner says of each old coin whether it is real.', first: 'The police ask about the fake coins', second: 'A museum asks about the real ones', him: 'the museum', before: 'the police' },
    { one: 'visitor', many: 'visitors', yes: 'wasp', no: 'bee', ys: 'wasps', ns: 'bees', y1: 'wasp', n1: 'bee', left: 'it was a', top: 'the camera said', who: 'the camera', say: 'A camera in a garden says of each visitor to the flowers whether it is a wasp or a bee.', first: 'A baker next door asks about the wasps', second: 'The beekeeper asks about the bees', him: 'the beekeeper', before: 'the baker' }
  ];
  var NAMES = ['true positives', 'false negatives', 'false positives', 'true negatives'];
  kind('A4.3.3', {
    id: 'turned', q: 2, land: 1, form: 'Predict', tag: 'the positive case', keeps: 'the same answers of one program', list: range(0, 60),
    make: function (r, item) {
      var s = ASKERS[place(this, item) % 3], cell = [1, 2, 0, 1, 2, 3][item % 6], n = [50, 100, 200, 100][item % 4];
      var q = until(function () {
        var some = r.int(0.2 * n, 0.6 * n), m = { tp: r.int(Math.ceil(0.3 * some), some - 1), fp: r.int(1, Math.floor(0.4 * n)) };
        m.fn = some - m.tp; m.tn = n - some - m.fp;
        if (m.tn < 3) return null;
        var t = { tp: m.tn, fn: m.fp, fp: m.fn, tn: m.tp }, v = [acc(t), prec(t), rec(t), prec(m), rec(m)].map(is);
        if (!good(t) || uniq(v.map(function (x) { return x.toFixed(4); })).length < 5 || uniq(counts(m)).length < 4 || v[0] < 0.55) return null;
        return { m: m, t: t };
      });
      var m = q.m, t = q.t, y = s.yes, no = s.no, right = NAMES[3 - cell], turned = { one: s.one, many: s.many, yes: no, no: y, ys: s.ns, left: s.left, top: s.top };
      var c = counts(m)[cell], them = c === 1 ? 'One ' + [s.y1, s.y1, s.n1, s.n1][cell] + ' was' : nf(c) + ' ' + [s.ys, s.ys, s.ns, s.ns][cell] + ' were', called = [y, no, y, no][cell];
      var M = measures(turned, t, null, ''), before = function (b, f, name) { // the number of the one who asked before is the first slip to look for
        b[0] = share(b[0].l, f(t)[0], f(t)[1], [f(m).concat(name + ': that is for ' + s.before + '. What is the positive word for ' + s.him + '?')].concat(b[0].t.filter(function (x) { return /^\d+\/\d+$/.test(x.v); }).map(function (x) { return x.v.split('/').map(Number).concat(x.say); })));
      };
      before(M[1], prec, 'Precision'); before(M[2], rec, 'Recall');
      return {
        spec: { m: counts(m), yes: y, no: no, cell: cell },
        stem: [
          P(s.say + ' ' + s.first + ', so ' + quote(y) + ' is the positive case in this matrix.'),
          ML([matrix(s, m, { cap: nf(n) + ' ' + s.many })]),
          P(s.second + '. The answers of ' + s.who + ' stay as they are, but now ' + quote(no) + ' is the positive case.')
        ],
        parts: [
          part(them + ' called ' + quote(called) + '. What is the name of ' + (c === 1 ? 'this answer' : 'these answers') + ' for ' + s.him + '?', [
            [pick('for ' + s.him, NAMES, right, NAMES.map(function (w, i) { return [w, i === cell ? 'That is their name for ' + s.before + '. Which word is the positive one now?' : 'First ask: was the answer true? Then: did ' + s.who + ' say the positive word?']; }))]
          ], { show: [ML([matrix(turned, t, { names: true, cap: 'For ' + s.him })])] }),
          part('The three measures for ' + s.him + '. ' + TYPE, M, { why: 'A right answer stays right, whoever asks. So the accuracy is the same for both, and the other two are not.' })
        ]
      };
    }
  });

  // ---------- question 4: four rows that have lost their k ----------
  var SMELL = [
    { one: 'bottle', many: 'bottles', yes: 'sour', no: 'fresh', say: 'A machine smells at bottles of milk, and a program says whether the milk is sour.' },
    { one: 'thread', many: 'threads', yes: 'silk', no: 'nylon', say: 'A machine pulls at threads, and a program says whether a thread is silk or nylon.' }
  ], ROWS = ['A', 'B', 'C', 'D'];
  kind('A4.3.3', {
    id: 'fit', q: 4, land: 2, form: 'Can or not?', tag: 'k', keeps: 'learned and new cases', list: range(0, 60),
    make: function (r, item) {
      var s = SMELL[place(this, item) % 2], n = [40, 30, 50][item % 3], more = item % 4 < 3 ? s.no : s.yes, best = 1 + Math.floor(item / 3) % 2;      // best: the second or the third k
      var q = until(function () {
        var ks = [1, r.pick([3, 5, 7]), r.pick([9, 11, 13, 15]), n - 1], most = r.int(Math.round(0.55 * n), Math.round(0.72 * n)), of20 = r.int(11, 14), old = [n, 0, 0, most], now = [r.int(11, 15), 0, 0, of20];
        old[1] = r.int(Math.round(0.84 * n), n - 2); old[2] = r.int(Math.round(0.76 * n), old[1] - 1);
        now[best] = r.int(16, 19); now[3 - best] = r.int(Math.max(now[0], of20) + (r.bool(0.4) ? 0 : 1), now[best] - 1);
        if (now.filter(function (x) { return x >= now[best]; }).length > 1) return null;                          // one row is the best, and no other is as good
        if ([1, 2, 3].some(function (i) { return 1 - now[0] / 20 < old[i] / n - now[i] / 20 + 0.1; })) return null;      // the step from learned to new is by far the largest with k = 1
        if (old[2] <= most + 1 || now[best] / 20 > old[best] / n + 0.06 || now[3 - best] / 20 > old[3 - best] / n + 0.05) return null;
        return { ks: ks, old: old, now: now, most: most, of20: of20, order: r.shuffle([0, 1, 2, 3]) };
      });
      var at = function (i) { return ROWS[q.order.indexOf(i)]; }, all = function (right, f) { return ROWS.filter(function (x) { return x !== right; }).map(function (x) { return [x, f(q.order[ROWS.indexOf(x)])]; }); };
      var less = more === s.yes ? s.no : s.yes;
      return {
        spec: { n: n, ks: q.ks, most: q.most, of20: q.of20, rows: q.order.map(function (i) { return [q.old[i], q.now[i]]; }) },
        stem: [
          P(s.say + ' It lets the k nearest learned ' + s.many + ' vote. It has learned ' + n + ' ' + s.many + ': ' + q.most + ' were ' + quote(more) + ', and the other ' + (n - q.most) + ' were ' + quote(less) + '.'),
          P('The program was tested with k = ' + q.ks[0] + ', ' + q.ks[1] + ', ' + q.ks[2] + ' and ' + q.ks[3] + ', first with the ' + n + ' ' + s.many + ' that it has learned, and then with 20 new ones. Of the new ones, ' + q.of20 + ' were ' + quote(more) + '. Nobody wrote down which row belongs to which k.'),
          TABLE(['row', 'right about the ' + n + ' learned', 'right about the 20 new'], q.order.map(function (i, at) { return [ROWS[at], String(q.old[i]), String(q.now[i])]; }))
        ],
        parts: [
          part('Only one row can have k = 1, and only one can have k = ' + q.ks[3] + '. Which are they?', [
            [pick('k = 1', ROWS, at(0), all(at(0), function (i) { return 'k = 1: the program meets a ' + s.one + ' that it has learned. Which of the learned ones is the nearest to it?'; }))],
            [pick('k = ' + q.ks[3], ROWS, at(3), all(at(3), function (i) { return 'k = ' + q.ks[3] + ': nearly all ' + n + ' have a vote, every time. Which word has more votes then?'; }))]
          ], { why: 'With k = 1 the nearest one to a learned ' + s.one + ' is this ' + s.one + ' itself, so all ' + n + ' are right. With k = ' + q.ks[3] + ' the program says ' + quote(more) + ' every time, because there are more of them. That is right ' + q.most + ' times and ' + q.of20 + ' times.' }),
          part('Which row overfits, and which one underfits?', [[
            pick('overfits', ROWS, at(0), all(at(0), function (i) { return i === 3 ? 'Overfits: this row is weak with both. Is that the right name?' : 'Overfits: is this row much better with the learned ones than with the new ones?'; })),
            pick('underfits', ROWS, at(3), all(at(3), function (i) { return i === 0 ? 'Underfits: this row knows its learned ' + s.many + ' very well. Is that the right name?' : 'Underfits: is this row weak with the learned ones already?'; }))
          ]]),
          part('Which row would you choose for the next ' + s.many + '?', [[pick('row', ROWS, at(best), all(at(best), function (i) { return i === 0 ? 'Which of the two numbers was made with ' + s.many + ' that the program had never met?' : 'Is there a row that does better with new ' + s.many + '?'; }))]], {
            show: [ML([{ p: 'curves', w: 64, x: { name: 'k', at: q.ks }, y: { name: 'right, in %', from: 40, to: 100, step: 20 }, lines: [{ name: 'learned', at: q.old, of: n }, { name: 'new', at: q.now, of: 20 }], cap: 'The same numbers, in the order of k' }])],
            why: 'The next ' + s.many + ' will be new ones, so the second number counts: ' + q.now[best] + ' of 20 is the most. This row has k = ' + q.ks[best] + '.'
          })
        ]
      };
    }
  });

  // ---------- question 5: how many votes it takes ----------
  var STRICT = [
    { one: 'bowl', many: 'bowls', yes: 'cracked', no: 'whole', ys: 'cracked bowls', FP: 'whole bowls called “cracked”', FN: 'cracked bowls missed', say: 'A potter taps each new bowl. A program compares the sound with the five nearest sounds that it has learned, and each of them has a vote.', fp: '“I throw a whole bowl away, and it was three days of work.”', fn: '“I sell a cracked bowl, and the soup runs over somebody’s table.”', who: 'The potter' },
    { one: 'sound', many: 'sounds', yes: 'glass', no: 'other', ys: 'sounds of breaking glass', FP: 'false alarms', FN: 'sounds of breaking glass missed', say: 'At night a microphone in a museum listens for breaking glass. A program compares each sound with the five nearest sounds that it has learned, and each of them has a vote.', fp: '“The siren wakes the whole street, and it was only a cat.”', fn: '“A window breaks, and nobody comes before the morning.”', who: 'The director of the museum' }
  ];
  var TABLES = []; // every pair of limits whose six measures have two decimals at most: [how many there are, found and called with the high limit, found and called with the low one]
  [20, 25, 30, 40].forEach(function (p) {
    var ok = [];
    range(Math.ceil(0.25 * p), p).forEach(function (tp) { range(tp, 2 * p + 1).forEach(function (pp) { if (neat(tp, pp) && neat(tp, p) && neat(2 * tp, pp + p) && tp * p !== tp * pp) ok.push([tp, pp]); }); });
    ok.forEach(function (a) { ok.forEach(function (b) { if (a[0] + 1 < b[0] && a[1] - a[0] + 1 < b[1] - b[0] && a[0] * b[1] > b[0] * a[1] && b[1] - b[0] <= 20) TABLES.push([p, a[0], a[1], b[0], b[1]]); }); });
  });
  kind('A4.3.3', {
    id: 'limit', q: 5, land: 2, form: 'Zhng it', tag: 'votes needed', keeps: 'k = 5, and the same test', list: range(0, 60),
    make: function (r, item) {
      var k = this, s = STRICT[place(k, item) % 2], pair = [[3, 4], [4, 3], [3, 5], [2, 3], [3, 2]][item % 5], hi = Math.max(pair[0], pair[1]), lo = Math.min(pair[0], pair[1]), harm = Math.floor(item / 5) % 2 ? 'fn' : 'fp';
      var q = until(function () {
        var t = TABLES[(item * 37 + r.int(0, 11)) % TABLES.length], some = t[0], rest = r.pick([60, 70, 80, 90, 100, 120]), up = 6 - hi, mid = hi - lo, low = lo;
        var cut = function (total, ways, least) { if (total < ways * least) return null; var c = r.sample(range(1, total - ways * least + ways), ways - 1).sort(function (x, y) { return x - y; }); return [0].concat(c).map(function (x, i) { return (i < ways - 1 ? c[i] : total - ways * least + ways) - x - 1 + least; }); };
        var a = cut(t[1], up, 1), b = cut(t[3] - t[1], mid, 1), c = cut(some - t[3], low, 0), d = cut(t[2] - t[1], up, 0), e = cut(t[4] - t[3] - t[2] + t[1], mid, 1), f = cut(rest - t[4] + t[3], low, 1);
        if (!a || !b || !c || !d || !e || !f) return null;
        var yes = a.concat(b, c), no = d.concat(e, f);                                                     // for 5, 4, 3, 2, 1 and 0 votes
        if (range(1, 6).some(function (i) { return no[i] < no[i - 1]; }) || yes[5] > 2 || yes[4] > yes[1] || yes[5] > yes[4] + 1 || yes[0] + yes[1] < yes[2] + yes[3]) return null;      // the more votes, the fewer of the others
        return { t: t, yes: yes, no: no };
      });
      var m = function (limit) { var tp = 0, fp = 0, all = K.sum(q.yes), rest = K.sum(q.no); range(limit, 6).forEach(function (v) { tp += q.yes[5 - v]; fp += q.no[5 - v]; }); return { tp: tp, fp: fp, fn: all - tp, tn: rest - fp }; };
      var one = m(pair[0]), two = m(pair[1]), stricter = pair[1] > pair[0], dfp = Math.abs(one.fp - two.fp), dfn = Math.abs(one.fn - two.fn);
      var row = function (limit, x, other) {
        var L = limit + ' votes: ', H = limit + ' votes, ', say = 'that is with the other limit.', p = prec(x), e = rec(x), f = f1(x), F = H + 'F1 score: ';
        var all = [precision(s, x, H + 'precision: ', other, say), recall(s, x, H + 'recall: ', other, say), share('F1 score', f[0], f[1], [old(f1, other, F + say), halfway(x).concat(F + 'that is halfway between precision and recall. What does the formula of the worked example do?', true), [p[0] * e[0], p[1] * e[1], F + 'that is precision × recall. What comes after that in the formula?', true], acc(x).concat(F + 'this score is made from precision and recall. Have you worked out something else?')])];
        all.forEach(function (b) { b.l = L + b.l; });
        return all;
      };
      var shut = harm === 'fp' ? hi : lo, both = [pair[0] + ' votes', pair[1] + ' votes'];
      return {
        spec: { yes: q.yes, no: q.no, limits: pair, harm: harm },
        stem: [
          P(s.say + ' It was tested with ' + (K.sum(q.yes) + K.sum(q.no)) + ' new ' + s.many + ', and this is what came out.'),
          TABLE(['votes for ' + quote(s.yes), 'it was ' + quote(s.yes), 'it was ' + quote(s.no)], q.yes.map(function (n, i) { return [String(5 - i), String(n), String(q.no[i])]; })),
          P('Now the program says ' + quote(s.yes) + ' with **' + pair[0] + ' votes or more**. Somebody would like to change this to **' + pair[1] + ' votes or more**.')
        ],
        parts: [
          part('Three measures for each limit. The positive case is ' + quote(s.yes) + '. ' + TYPE, [row(pair[0], one, two), row(pair[1], two, one)], {
            rule: 'One mark for each limit.',
            show: [ML([matrix({ yes: s.yes, no: s.no, left: 'it was', top: 'the program said' }, one, { cap: pair[0] + ' votes or more', sums: true }), matrix({ yes: s.yes, no: s.no, left: 'it was', top: 'the program said' }, two, { cap: pair[1] + ' votes or more', sums: true })])],
            why: 'F1 score with ' + pair[1] + ' votes: 2 × ' + dec.apply(null, prec(two)) + ' × ' + dec.apply(null, rec(two)) + ' ÷ (' + dec.apply(null, prec(two)) + ' + ' + dec.apply(null, rec(two)) + ') = ' + dec.apply(null, f1(two)) + '.'
          }),
          part('From ' + pair[0] + ' votes to ' + pair[1] + ' votes: how do the two kinds of mistake change?', [[
            num((stricter ? 'fewer ' : 'more ') + s.FP, dfp, [[dfn, 'This box is for the first kind of mistake: it said ' + quote(s.yes) + ', and that was not true.'], [two.fp, 'That is how many there are with the new limit. How many were there before?'], [one.fp, 'That is how many there were with the old limit. How many are there now?']]),
            num((stricter ? 'more ' : 'fewer ') + s.FN, dfn, [[dfp, 'This box is for the second kind of mistake: it was ' + quote(s.yes) + ', and the program said something else.'], [two.fn, 'That is how many there are with the new limit. How many were there before?'], [one.fn, 'That is how many there were with the old limit. How many are there now?']])
          ]]),
          part(s.who + ' is afraid of one mistake: ' + s[harm] + ' Which limit is the better one then, and which measure should be high?', [[
            pick('limit', both, shut + ' votes', both.map(function (b) { return [b, 'Limit: with which of the two does this mistake happen less often?']; })),
            pick('measure', ['precision', 'recall'], harm === 'fp' ? 'precision' : 'recall', ['precision', 'recall'].map(function (b) { return [b, 'Measure: did the program say ' + quote(s.yes) + ' too often in this story, or not often enough?']; }))
          ]], { why: harm === 'fp' ? 'This is a false positive. The higher limit makes fewer of them, and precision goes up.' : 'This is a false negative. The lower limit makes fewer of them, and recall goes up.' })
        ]
      };
    }
  });

  // ---------- question 6: a changed line, and the program always says the same ----------
  var SILLY = [
    { one: 'box', many: 'boxes', yes: 'battery', no: 'none', say: 'Old paper comes to a mill in boxes. A battery in a box can start a fire, so a program looks for batteries. It compares each box with the five nearest boxes that it has learned, and `votes` counts how many of these five held a battery.', held: 'held a battery', ys: 'boxes with a battery' },
    { one: 'photo', many: 'photos', yes: 'ice', no: 'clear', say: 'A camera on a ship looks out for ice. A program compares each photo with the five nearest photos that it has learned, and `votes` counts how many of these five showed ice.', held: 'showed ice', ys: 'photos with ice' }
  ];
  var NEVER = ['votes >= 6', 'votes > 5', 'votes < 0', 'votes > 3 + 3', 'votes == 6'], EVER = ['votes >= 0', 'votes > -1', 'votes <= 5', 'votes < 6', 'votes != 6'];
  var NO0 = 'you divide by 0';
  kind('A4.3.3', {
    id: 'always', q: 6, land: 2, form: 'Sabo', tag: 'always the same answer', keeps: 'the test and its cases', bug: true, list: range(0, 60),
    make: function (r, item) {
      var s = SILLY[place(this, item) % 2], never = item % 5 < 3, line = (never ? NEVER : EVER)[Math.floor(item / 5) % 5];
      var q = until(function () { var n = r.pick([50, 100, 200, 300, 400, 500]), some = r.int(2, 20) * n / 100; return some === Math.round(some) && some > 1 && n - some !== some ? { n: n, some: some } : null; });
      var n = q.n, some = q.some, says = [quote(s.yes) + ' every time', quote(s.no) + ' every time', 'sometimes this, sometimes that'];
      var rate = dec(some, n), rest = dec(n - some, n), get = function (x) { return 'you get ' + x; }, options = [get('0'), get((some / n).toFixed(2)), get(((n - some) / n).toFixed(2)), get('1'), NO0], precise = never ? NO0 : options[1];
      return {
        spec: { line: line, n: n, some: some, says: says },
        stem: [
          P(s.say + ' It ends with these three lines, and the gecko has changed the first of them.'),
          LINES(['if ' + line + ':', '    return "' + s.yes + '"', 'return "' + s.no + '"'], 'Three lines, and one of them is changed', [1]),
          P('Then the program was tested with ' + nf(n) + ' new ' + s.many + '. Of these, ' + nf(some) + ' ' + s.held + '. The positive case is ' + quote(s.yes) + '.')
        ],
        parts: [
          part('What does the program say now?', [[pick('it says', says, never ? says[1] : says[0], says.map(function (w, i) { return [w, i === 2 ? 'Five can vote, so `votes` is a whole number from 0 to 5. Try each of them in the first line.' : 'Try the first line with 0 votes, and then with 5 votes.']; }))]]),
          part('Its accuracy. ' + TYPE, [[never ?
            share('accuracy', n - some, n, [[some, n, 'That is the part that it gets wrong now.'], [1, 1, 'Is it right about each of the ' + nf(n) + ' ' + s.many + '?'], [0, 1, 'Its answer is always the same. Is it never true?']]) :
            share('accuracy', some, n, [[n - some, n, 'That is the part that it gets wrong now.'], [1, 1, 'Is it right about each of the ' + nf(n) + ' ' + s.many + '?'], [0, 1, 'Its answer is always the same. Is it never true?']])]]),
          part('Its recall and its precision', [[
            share('recall', never ? 0 : some, some, [[never ? 1 : 0, 1, 'Recall: of the ' + nf(some) + ' that ' + s.held + ', how many does it find?'], [n - some, n, 'Recall: only the ' + s.ys + ' count.'], [some, n, 'Recall: only the ' + s.ys + ' count.']]),
            pick('precision', options, precise, options.map(function (o) { return [o, never ? 'Precision: how often does it say ' + quote(s.yes) + '? This number goes below the line.' : o === NO0 ? 'Precision: how often does it say ' + quote(s.yes) + '? Is that 0?' : 'Precision: it says ' + quote(s.yes) + ' ' + nf(n) + ' times. How often is that true?']; }))
          ]]),
          part('Somebody wants to sell this program anyway, and prints only one of the three measures. Which one makes it look best?', [[
            pick('the seller prints', ['accuracy', 'precision', 'recall'], never ? 'accuracy' : 'recall', ['accuracy', 'precision', 'recall'].map(function (o) { return [o, 'Put the three side by side. Is there a larger one?']; }))
          ]], { why: never ? 'The accuracy is ' + rest + ', only because most ' + s.many + ' are ' + quote(s.no) + '. A program that finds nothing can have a high accuracy, so ask for the recall too.' : 'The recall is 1: who always says ' + quote(s.yes) + ' misses nothing. So ask for the precision too. Here it is ' + rate + '.' })
        ]
      };
    }
  });

  // ---------- question 7: ten parts take turns ----------
  kind('A4.3.3', {
    id: 'turns', q: 7, land: 3, form: 'Trace', tag: 'ten parts take turns', keeps: 'test with what was not learned', list: range(0, 60),
    make: function (r, item) {
      var last = item % 3 === 2, alone = item % 5 < 3;      // last: round 1 tests the last part. alone: the two twins stand in two parts
      var q = until(function () {
        var n = 10 * r.pick([20, 25, 30, 40, 45, 50, 60, 70, 80, 90, 110, 120, 150]), one = n / 10, round = r.int(3, 8), inside = function () { return r.int(1, n); }, x = inside(), a = inside(), b = inside();
        var part = function (i) { return Math.ceil(i / one); }, turn = function (i) { return last ? 11 - part(i) : part(i); };
        if (a >= b || (part(a) !== part(b)) !== alone || x % one === 0 || x % one === 1 || turn(x) === round || turn(x) < 2 || has([a, b], x) || (!alone && b - a < 5) || turn(x) === 11 - turn(x)) return null;
        return { n: n, one: one, round: round, x: x, a: a, b: b, part: part, turn: turn };
      });
      var n = q.n, one = q.one, at = last ? 11 - q.round : q.round, from = (at - 1) * one + 1, to = at * one, other = 11 - at, L = last ? 'In round 1 the last part' : 'In round 1 the first part';
      return {
        spec: { n: n, last: last, round: q.round, x: q.x, twins: [q.a, q.b] },
        stem: [
          P('A program learns from recordings which kind of frog is calling. The list has ' + nf(n) + ' recordings, number 1 to number ' + nf(n) + '. It is cut into ten parts of equal size, and the order stays.'),
          P(L + ' is kept back for the test, and the program learns from the other nine. In round 2 it is the part ' + (last ? 'before' : 'after') + ' that one, and so on, until each part has had its turn.')
        ],
        parts: [
          part('Round ' + q.round, [
            [num('tests number', from, [[from - 1, 'From: that is where the part before it ends.'], [(other - 1) * one + 1, 'From: at which end of the list does round 1 begin?'], [at * one + 1, 'From: that is one part too late. Round 1 tests only one part.'], [(at - 2) * one + 1, 'From: that is one part too early.']]),
              num('to number', to, [[to + 1, 'To: that is where the next part begins.'], [other * one, 'To: at which end of the list does round 1 begin?'], [to - 1, 'To: how many numbers does one part have?'], [to + one, 'To: that is one part too far.']])],
            [num('learns from', n - one, [[one, 'Learns from: so many are in the test.'], [n, 'Learns from: does it learn from the recordings of the test too?'], [q.round * one, 'Learns from: nine parts, and not only the ones before.'], [(q.round - 1) * one, 'Learns from: nine parts, and not only the ones before.']], { u: 'recordings' })]
          ], { why: nf(n) + ' ÷ 10 = ' + nf(one) + ' recordings in each part. ' + (last ? 'Round ' + q.round + ' tests part ' + at + ', because the rounds begin at the end of the list. ' : '') + 'Before part ' + at + ' come ' + (at - 1) + ' parts with ' + nf(from - 1) + ' recordings.' }),
          part('Number ' + nf(q.x) + ' is a tree frog. In which round is it tested?', [[num('round', q.turn(q.x), [last && [11 - q.turn(q.x), 'At which end of the list does round 1 begin?'], [q.turn(q.x) - 1, last ? 'That is one round too early. Which numbers does this round test?' : 'So many parts come before it. Which round tests the next one?'], [q.turn(q.x) + 1, 'That is one round too late. Which numbers does this round test?'], [Math.floor(q.x / one), 'So many whole parts come before it. Where does it stand?']])]],
            { why: 'Part ' + q.part(q.x) + ' runs from ' + nf((q.part(q.x) - 1) * one + 1) + ' to ' + nf(q.part(q.x) * one) + (last ? ', and it has its turn in round ' + q.turn(q.x) : '') + '.' }),
          part('One recording was sent in twice. It is number ' + nf(q.a) + ' and also number ' + nf(q.b) + '. In how many rounds is the program tested with a recording that it has just learned?', [[num('rounds', alone ? 2 : 0, [
            [1, 'In which round is number ' + nf(q.a) + ' tested, and in which one number ' + nf(q.b) + '? Where is the other one each time?'],
            [alone ? 0 : 2, alone ? 'When number ' + nf(q.a) + ' is tested, where is number ' + nf(q.b) + '?' : 'When number ' + nf(q.a) + ' is tested, where is number ' + nf(q.b) + '? Look at the ends of its part.'],
            [10, 'Most rounds test neither of the two.'], [9, 'So often a recording is learned. When is it tested?'], [8, 'In most rounds both are learned. When is one of them tested?']])]],
            { why: alone ? 'Number ' + nf(q.a) + ' is tested in round ' + q.turn(q.a) + ', and number ' + nf(q.b) + ' in round ' + q.turn(q.b) + '. Each time the program has learned the other one, which is the same recording. So these two tests are too easy.' : 'Both stand in part ' + q.part(q.a) + ', so they are tested in the same round, and the program has learned neither of them.' })
        ]
      };
    }
  });

  // ---------- question 8: from a report back to the four numbers ----------
  var REPORTS = [
    { one: 'pot', many: 'pots', yes: 'truffle', no: 'none', ys: 'pots with a truffle', left: 'in the pot was', top: 'the dog said', say: 'A young dog learns to find truffles. In the test it is led past * pots, and it sits down where it smells a truffle. In this way it “says” that there is one.',
      there: function (k) { return 'There was a truffle in ' + k + ' of the pots.'; }, called: function (k) { return 'The dog sat down at ' + k + ' pots.'; }, passed: function (p) { return 'It walked past ' + p + '% of the pots that held none.'; },
      prec: function (p) { return 'Of 100 pots where it sits down, ' + p + ' hold a truffle.'; }, rec: function (p) { return 'Of 100 pots with a truffle, it finds ' + p + '.'; } },
    { one: 'day', many: 'days', yes: 'rain', no: 'dry', ys: 'days with rain', left: 'the next day was', top: 'the sailor said', say: 'Each evening an old sailor looks at the sky and says whether it will rain the next day. His niece wrote it down for * days.',
      there: function (k) { return 'It rained on ' + k + ' of the days.'; }, called: function (k) { return 'The sailor said “rain” ' + k + ' times.'; }, passed: function (p) { return 'He said “dry” about ' + p + '% of the dry days.'; },
      prec: function (p) { return 'Of 100 days that he calls “rain”, ' + p + ' are wet.'; }, rec: function (p) { return 'Of 100 days with rain, he sees ' + p + ' coming.'; } }
  ];
  kind('A4.3.3', {
    id: 'back', q: 8, land: 3, form: 'Gostan', tag: 'from a report back to the matrix', keeps: 'the four kinds of answer', list: range(0, 60),
    make: function (r, item) {
      var s = REPORTS[place(this, item) % 2], sort = ['rp', 'call', 'part', 'acc'][item % 4], ask = Math.floor(item / 4) % 2 ? 'prec' : 'rec', twist = [1, 2, 3][Math.floor(item / 8) % 3];
      var q = until(function () {
        var n = r.pick([50, 100, 120, 150, 200, 250, 300, 400]), some = 5 * r.int(2, Math.floor(0.1 * n)), m = { tp: r.int(Math.ceil(0.4 * some), some) };
        m.fn = some - m.tp; m.fp = r.int(1, Math.floor(0.3 * n)); m.tn = n - some - m.fp;
        var v = [acc(m), prec(m), rec(m)].map(is);
        if (m.tn < 5 || !good(m) || !neat(m.tn, m.tn + m.fp) || uniq(v.map(function (x) { return x.toFixed(4); })).length < 3 || uniq(counts(m)).length < 4 || v[1] < 0.3 || v[0] < 0.5 || (m.fn === 0 && item % 7) || v[1] === 0.5 || v[2] === 0.5) return null;
        if (uniq([v[1], v[2], 1 - v[1], 1 - v[2], some / n].map(function (x) { return x.toFixed(4); })).length < 5) return null;
        return { m: m, n: n, some: some };
      });
      var m = q.m, n = q.n, p = prec(m), e = rec(m), a = acc(m), per = function (x) { return Math.round(100 * is(x)); }, y = s.yes, no = s.no;
      var R = 'The recall is ' + dec.apply(null, e) + '.', Q = 'The precision is ' + dec.apply(null, p) + '.';
      var lines = { rp: [s.there(q.some), R, Q], call: [s.called(p[1]), Q, R], part: [s.there(q.some), R, s.passed(per([m.tn, m.tn + m.fp]))], acc: [s.there(q.some), R, 'The accuracy is ' + dec.apply(null, a) + '.'] }[sort];
      var left = { rp: 'acc', call: 'acc', part: 'prec', acc: 'prec' }[sort];
      var box = function (really, called, v, traps) { return num(really + ', called ' + called, v, traps.filter(Boolean).map(function (t) { return [t[0], capital(really) + ', called ' + called + ': ' + t[1]]; })); };
      var right = ask === 'prec' ? s.prec(per(p)) : s.rec(per(e)), others = [ask === 'prec' ? s.rec(per(p)) : s.prec(per(e)), ask === 'prec' ? s.prec(100 - per(p)) : s.rec(100 - per(e)), ask === 'prec' ? s.rec(100 - per(p)) : s.prec(100 - per(e))];
      var name = ask === 'prec' ? 'precision' : 'recall', value = ask === 'prec' ? p : e, sentences = others.slice(); sentences.splice(twist, 0, right);
      var sums = measures(s, m, null, '')[left === 'acc' ? 0 : 1][0];
      var E = dec.apply(null, e), D = dec.apply(null, p), dry = m.tn + m.fp, wrong = m.fp + m.fn, Y = quote(y);
      var found = E + ' of ' + q.some + ' is ' + m.tp + '. ', given = {
        rp: found + 'And ' + m.tp + ' is ' + D + ' of all that were called ' + Y + ', so that was ' + p[1] + ' times.',
        call: D + ' of ' + p[1] + ' is ' + m.tp + '. And ' + m.tp + ' is ' + E + ' of all that were there, so there were ' + q.some + '.',
        part: found + 'The last line speaks of the other ' + dry + ' ' + s.many + ': ' + per([m.tn, dry]) + '% of them is ' + m.tn + '.',
        acc: found + 'The accuracy says that ' + wrong + ' of the ' + n + ' answers are wrong. Of these, ' + m.fn + ' ' + (m.fn === 1 ? 'was' : 'were') + ' missed, and the others were called ' + Y + '.' }[sort];
      return {
        spec: { sort: sort, n: n, some: sort === 'call' ? null : q.some, called: sort === 'call' ? p[1] : null, recall: dec.apply(null, e), precision: sort === 'rp' || sort === 'call' ? dec.apply(null, p) : null, passed: sort === 'part' ? per([m.tn, m.tn + m.fp]) : null, accuracy: sort === 'acc' ? dec.apply(null, a) : null, ask: ask, value: dec.apply(null, value), sentences: sentences },
        stem: [P(s.say.replace('*', String(n)) + ' This is the report: ' + lines.join(' '))],
        parts: [
          part('Go back to the four numbers. The positive case is ' + quote(y) + '.', [
            [box(y, y, m.tp, [[m.tp + m.fn, 'so many there really are. Are all of them found?'], [p[1], 'so often it was called ' + quote(y) + '. How often was that true?']]), box(y, no, m.fn, [[m.fp, 'here it was ' + quote(y) + ', and it was missed.'], [m.tp + m.fn, 'so many there really are. How many of them are missed?']])],
            [box(no, y, m.fp, [[m.fn, 'here it was ' + quote(no) + '. What was said?'], [p[1], 'so often it was called ' + quote(y) + '. How often was that not true?'], sort === 'acc' && [m.fp + m.fn, 'so many answers are wrong. Are there two kinds of wrong answer?'], sort === 'part' && [Math.round(n * m.fp / (m.fp + m.tn)), 'of which ' + s.many + ' does the last line speak?'], sort === 'part' && [m.tn, 'is that the part that was called ' + quote(no) + '?']])],
            [box(no, no, m.tn, [[n - q.some, 'so many there really are. Were some of them called ' + quote(y) + '?'], [n - p[1], 'so often it was called ' + quote(no) + '. How often was that true?'], [n - m.tp, 'the four numbers add up to ' + n + '. Which of them have you left out?']])]
          ], { rule: 'One mark for the first two numbers, and one for each of the others.', show: [ML([matrix(s, m, { sums: true, cap: 'The four numbers, with their sums' })])], why: given }),
          part('The report leaves out the ' + (left === 'acc' ? 'accuracy' : 'precision') + '. ' + TYPE, [[sums]]),
          part('The ' + name + ' is ' + dec.apply(null, value) + '. Which sentence says the same?', [[pick('the sentence', sentences, right, others.map(function (t, i) { return [t, i === 1 ? 'Is that the part that is right, or the part that is wrong?' : 'This sentence starts from ' + (ask === 'prec' ? 'what was there' : 'what was said') + '. Where does ' + name + ' start?']; }))]])
        ]
      };
    }
  });
});
