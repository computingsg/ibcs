/* The fresh questions of unit A4.3.8, artificial neural networks. Only the page of this unit loads this script: see "Fresh questions" in
   site/README.md. Every sum, output, weight and loss is worked out in the few lines beside its kind. tools/fresh/a4_0308.py works them out
   again in another way and never reads this script: it parses the sentence of a rule, tries every bias, keeps a tally of corrections and
   measures a slope by a small step. site/neurons.js draws the neurons and networks from the same numbers. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, seq = K.seq, P = K.P, TABLE = K.TABLE, range = K.range, nf = K.nf, add = K.sum;
  K.listings('A4.3.8', {}, {});

  function until(f) { var tries = 0, x; do { x = f(); tries += 1; if (tries > 60000) throw new Error('no question after 60,000 tries'); } while (!x); return x; }
  function uniq(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }); }
  function has(a, x) { return a.indexOf(x) >= 0; }
  function and(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function fires(s) { return s > 0 ? 1 : 0; }                      // the step: 1 if the sum is above 0, otherwise 0
  function plus(n) { return n < 0 ? ' − ' + nf(-n) : ' + ' + nf(n); }
  function br(n) { return n < 0 ? '(' + nf(n) + ')' : nf(n); }
  function dot(x, w) { return add(x.map(function (v, i) { return v * w[i]; })); }
  function worked(x, w, b) { return x.map(function (v, i) { return nf(v) + ' × ' + br(w[i]); }).join(' + ') + plus(b) + ' = ' + nf(dot(x, w) + b); }
  function NN(it) { return { t: 'nn', items: [it] }; }
  function row(l, a, wrong) { var f = seq(l, a, wrong); if (a.some(function (v) { return v < 0; })) f.d = a.map(nf).join(', '); return f; }   // numbers, shown with a true minus sign
  function bitRow(l, a, wrong) { var f = seq(l, a, wrong); f.bits = true; return f; }   // zeros and ones, typed with commas or without

  // ---------- question 1: a rule in words becomes two weights and a bias ----------
  var TIMES = ['', '', ' twice', ' three times', ' four times'];
  kind('A4.3.8', {
    id: 'words', q: 1, land: 1, form: 'Translate', tag: 'from a sentence to a sketch', keeps: 'two inputs, one neuron', list: range(0, 60),
    make: function (r, item) {
      var signs = [[-1, -1], [-1, 1], [1, -1]][item % 3], turned = Math.floor(item / 3) % 2 === 1, edge = item % 5 < 3;
      var it = until(function () {
        var w = [r.int(1, 4), signs[0] * r.int(1, 3)], b = signs[1] * r.int(2, signs[0] > 0 ? 24 : 9), size = [w[0], Math.abs(w[1]), Math.abs(b)];
        if (uniq(size).length < 3) return null;                     // three different numbers, so that each has one place
        var x = range(0, 3).map(function () { return [r.int(0, 8), r.int(1, 12)]; }), s = x.map(function (v) { return dot(v, w) + b; }), o = s.map(fires);
        if (add(o) === 0 || add(o) === 3 || uniq(s).length < 3 || s.some(function (v) { return Math.abs(v) > 24; })) return null;
        return edge === has(s, 0) ? { w: w, b: b, x: x, s: s, o: o } : null;      // in three questions of five one sum is exactly 0
      });
      var w = it.w, b = it.b, sky = 'the clouds' + TIMES[w[0]], air = 'the wind' + TIMES[Math.abs(w[1])], c = Math.abs(b);
      var rule = w[1] > 0 ? (turned ? ['Take ' + air, 'Add ' + sky, 'Take away ' + c] : ['Take ' + sky, 'Add ' + air, 'Take away ' + c])
        : b > 0 ? (turned ? ['Begin with ' + c, 'Add ' + sky, 'Take away ' + air] : ['Take ' + sky, 'Take away ' + air, 'Add ' + c])
          : (turned ? ['Take ' + sky, 'Take away ' + c, 'Take away ' + air] : ['Take ' + sky, 'Take away ' + air, 'Take away ' + c]);
      var other = function (f) { return it.x.map(f); }, L = [['clouds', 'wind'], ['roof']];
      return {
        spec: { rule: rule, at: it.x },
        stem: [
          P('At a salt farm, sea water dries in flat pans. If rain is near, a roof has to roll over them. A neuron decides. It gets the clouds, from 0 for a clear sky to 8, and the wind, from 0 to 12.'),
          P('The rule of this farm: “' + rule.join('. ') + '. If anything is left, roll out the roof.”'),
          NN({ p: 'layers', layers: L, w: [null, null], f: 'step', ask: ['w1', 'w2', 'b'], cap: 'The sketch of this neuron' }),
          TABLE(['clouds', 'wind'], it.x.map(function (v) { return v.map(String); }), 'Three moments')
        ],
        parts: [
          part('Which three numbers belong in the sketch?', [
            [num('weight of the clouds', w[0], [[-w[0], 'Weight of the clouds: does the rule add them, or take them away?'], [1, 'Weight of the clouds: how often does the rule take them?'], [Math.abs(w[1]), 'Weight of the clouds: that number belongs to the wind.'], [c, 'Weight of the clouds: that number belongs to no input.']])],
            [num('weight of the wind', w[1], [[-w[1], 'Weight of the wind: does the rule add it, or take it away?'], [w[0], 'Weight of the wind: that number belongs to the clouds.'], [b, 'Weight of the wind: that number belongs to no input.'], [0, 'Weight of the wind: does the wind change the sum?']])],
            [num('bias', b, [[-b, 'Bias: does the rule add this number, or take it away?'], [0, 'Bias: which number in the rule belongs to no input?'], [w[0], 'Bias: that number belongs to the clouds.'], [w[1], 'Bias: that number belongs to the wind.']])]
          ], { show: [NN({ p: 'layers', layers: L, w: w, b: b, f: 'step', gap: 14, cap: 'The finished sketch' })] }),
          part('The output is 1 if the sum is above 0, otherwise 0. What comes out at the three moments? Type the three sums, then the three outputs, from the top row down.', [
            [row('sums', it.s, [
              [other(function (v) { return dot(v, w); }), 'Sums: which number goes in without an input?'],
              [other(function (v) { return v[0] * w[0] - v[1] * w[1] + b; }), 'Sums: is the wind added, or taken away?'],
              [other(function (v) { return v[0] + v[1] * (w[1] < 0 ? -1 : 1) + b; }), 'Sums: how often does the rule take the clouds, and how often the wind?'],
              [other(function (v) { return dot(v, w) - b; }), 'Sums: is the bias above 0, or below?']])],
            [seq('outputs', it.o, [[it.s.map(function (v) { return v >= 0 ? 1 : 0; }), 'Outputs: one of the sums is exactly 0. Is anything left then?'], [it.o.map(function (v) { return 1 - v; }), 'Outputs: a 1 rolls out the roof. When does the rule do that?']])]
          ], { show: [TABLE(['clouds', 'wind', 'sum', 'out'], it.x.map(function (v, i) { return [String(v[0]), String(v[1]), worked(v, w, b), String(it.o[i])]; }))] })
        ]
      };
    }
  });

  // ---------- question 2: one number changes, the bias ----------
  kind('A4.3.8', {
    id: 'bias', q: 2, land: 1, form: 'Predict', tag: 'one number', keeps: 'both weights', list: range(0, 60),
    make: function (r, item) {
      var w = [[1, 1], [1, 2], [2, 1]][item % 3], down = item % 2 === 0, able = Math.floor(item / 2) % 2 === 0, edge = item % 5 < 3;
      var it = until(function () {
        var x = range(0, 8).map(function () { return [r.int(1, 9), r.int(0, 8)]; }), raw = x.map(function (v) { return dot(v, w); });
        var hi = -r.int(5, 18), lo = hi - r.int(2, 4), old = down ? hi : lo, now = down ? lo : hi;
        if (uniq(x.map(String)).length < 8 || uniq(raw).length < 7) return null;
        var turn = range(0, 8).filter(function (i) { return fires(raw[i] + old) !== fires(raw[i] + now); });
        if (turn.length !== 2) return null;
        var limit = r.int(8, 20), fell = raw.map(function (v) { return able ? v >= limit : r.bool(v >= limit ? 0.85 : 0.15); });
        var good = function (b) { return range(0, 8).filter(function (i) { return (raw[i] + b > 0) === fell[i]; }).length; };
        var f = raw.filter(function (v, i) { return fell[i]; }), s = raw.filter(function (v, i) { return !fell[i]; });
        if (f.length < 3 || s.length < 3) return null;
        var least = Math.min.apply(null, f), most = Math.max.apply(null, s), g = [good(old), good(now)];
        if ((least > most) !== able || Math.max(g[0], g[1]) > 7 || Math.min(g[0], g[1]) < 4) return null;       // neither of the two is right for all eight
        if (!able && least < most - 6) return null;
        if (edge !== raw.some(function (v) { return v + old === 0 || v + now === 0; })) return null;
        return { x: x, raw: raw, old: old, now: now, turn: turn.map(function (i) { return i + 1; }), fell: fell, good: g, least: least, most: most };
      });
      var near = it.raw.map(function (v, i) { return [Math.min(Math.abs(v + it.old), Math.abs(v + it.now)), i + 1]; }).filter(function (q) { return !has(it.turn, q[1]); }).sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }).slice(0, 3).map(function (q) { return q[1]; });
      var box = function (l, right, neighbour) { return num(l, right, [[neighbour, capital(l) + ': you have found one of the two. It belongs in the other box.']].concat(near.map(function (n) { return [n, capital(l) + ': work out both sums of icicle ' + n + '. Does the answer change?']; }))); };
      var said = function (b) { return it.raw.filter(function (v) { return v + b > 0; }).length; };
      var count = function (b, right) { var l = 'with ' + nf(b); return num(l, right, [[8 - right, capital(l) + ': does your number count the right ones, or the wrong ones?'], [said(b), capital(l) + ': so often it says “falls”. How many of its eight answers are right?'], [right + 1, capital(l) + (it.raw.some(function (v) { return v + b === 0; }) ? ': is a sum of exactly 0 above 0?' : ': go through the eight once more. Which answers are wrong?')], [right - 1, capital(l) + ': if an icicle stayed, “stays” is a right answer too.']]); };
      return {
        spec: { weights: w, old: it.old, now: it.now, rows: it.x.map(function (v, i) { return v.concat(it.fell[i] ? 'fell' : 'stayed'); }) },
        stem: [
          P('Eight icicles hang from the roof of a hut in the mountains. A neuron says for each of them whether it falls today. It gets the length, in tens of centimetres, and the hours of sun.'),
          P('Its weights are ' + w[0] + ' and ' + w[1] + '. If the sum is above 0 it says “falls”, otherwise “stays”. **Only the bias changes,** from ' + nf(it.old) + ' to ' + nf(it.now) + '.'),
          TABLE(['icicle', 'length', 'sun', 'sum', 'it really'], it.x.map(function (v, i) { return [String(i + 1), String(v[0]), String(v[1]), String(it.raw[i]), it.fell[i] ? 'fell' : 'stayed']; }), 'The sums still have no bias')
        ],
        parts: [
          part('Before you work it out: does the neuron say “falls” more often now, or less often?', [[pick('it says “falls”', ['more often', 'as often as before', 'less often'], down ? 'less often' : 'more often', [[down ? 'more often' : 'less often', 'What happens to every sum when the bias goes from ' + nf(it.old) + ' to ' + nf(it.now) + '?'], ['as often as before', 'Do the sums stay the same when the bias changes?']])]]),
          part('Two of the eight icicles change sides. Which two?', [[box('the smaller number', it.turn[0], it.turn[1])], [box('the larger number', it.turn[1], it.turn[0])]], {
            show: [TABLE(['icicle', 'with ' + nf(it.old), 'with ' + nf(it.now)], it.turn.map(function (n) { return [String(n)].concat([it.old, it.now].map(function (b) { var s = it.raw[n - 1] + b; return nf(s) + ', ' + (s > 0 ? 'falls' : 'stays'); })); }))]
          }),
          part('How many of its eight answers are right with the bias ' + nf(it.old) + ', and how many with ' + nf(it.now) + '?', [[count(it.old, it.good[0]), count(it.now, it.good[1])]]),
          part('Is there any bias with which all eight answers are right? Look at the sums without a bias.', [{
            f: [num('smallest sum of those that fell', it.least, [[it.most, 'Smallest sum: read only the rows with “fell”.'], [Math.max.apply(null, it.raw.filter(function (v, i) { return it.fell[i]; })), 'Smallest sum: that is the largest of them.'], [it.least + it.now, 'Smallest sum: still without a bias.']]),
              num('largest sum of those that stayed', it.most, [[it.least, 'Largest sum: read only the rows with “stayed”.'], [Math.min.apply(null, it.raw.filter(function (v, i) { return !it.fell[i]; })), 'Largest sum: that is the smallest of them.'], [it.most + it.now, 'Largest sum: still without a bias.']]),
              pick('such a bias', ['there is one', 'there is none'], able ? 'there is one' : 'there is none', [[able ? 'there is none' : 'there is one', 'Another bias moves all eight sums by the same amount. Which of your two sums is the larger one?']])],
            why: 'Another bias moves all eight sums by the same amount. ' + it.least + (able ? ' is above ' + it.most + ', so all answers are right with the bias ' + nf(-it.most) + ', for example.' : ' is not above ' + it.most + '. So whenever the icicle with ' + it.least + ' “falls”, the one with ' + it.most + ' “falls” too, and it stayed.')
          }])
        ]
      };
    }
  });
  function capital(t) { return t.charAt(0).toUpperCase() + t.slice(1); }

  // ---------- question 3: two epochs, from zeros ----------
  function learn(rows, epochs) {                                    // the numbers after each line, and the sum and the answer before it
    var w = [0, 0, 0], out = [];
    range(0, epochs * rows.length).forEach(function (i) {
      var q = rows[i % rows.length], s = q[0] * w[0] + q[1] * w[1] + w[2], says = s > 0 ? 'A' : 'B', by = says === q[2] ? 0 : q[2] === 'A' ? 1 : -1;
      w = [w[0] + by * q[0], w[1] + by * q[1], w[2] + by];
      out.push({ q: q, s: s, says: says, by: by, w: w });
    });
    return out;
  }
  kind('A4.3.8', {
    id: 'epoch', q: 3, land: 1, form: 'Trace', tag: 'numbers that nobody typed in', keeps: 'one neuron with a step', list: range(0, 60),
    make: function (r, item) {
      var third = [0, 1, 0, 2, 0, 1, 0, 3, 0, 1][item % 10], says = item % 4 < 2 ? 'A' : 'B';
      var it = until(function () {
        var rows = range(0, 4).map(function (i) { return [r.int(0, 7), r.int(2, 8), i === 0 ? 'A' : r.pick(['A', 'B'])]; }), n = rows.filter(function (q) { return q[2] === 'A'; }).length;
        if (n < 2 || n > 3 || rows[0][0] < 1 || uniq(rows.map(function (q) { return q[0] + ' ' + q[1]; })).length < 4) return null;
        var t = learn(rows, 3), fixes = function (k) { return t.slice(4 * k, 4 * k + 4).filter(function (q) { return q.by; }).length; };
        if (fixes(2) !== third || fixes(0) > 3 || fixes(0) < 2 || fixes(1) < 1 || fixes(1) > 3) return null;
        if (t.slice(0, 8).some(function (q) { return Math.abs(q.s) > 60 || q.w.some(function (v) { return Math.abs(v) > 12; }); })) return null;
        var w = t[7].w, x = [r.int(0, 7), r.int(2, 8)], s = dot(x, w) + w[2];
        if (!w[0] || !w[1] || Math.abs(s) > 40 || (s > 0) !== (says === 'A') || rows.some(function (q) { return q[0] === x[0] && q[1] === x[1]; })) return null;
        return { rows: rows, t: t.slice(0, 8), end: w, x: x, s: s, again: range(0, 4).filter(function (i) { return t[8 + i].by; }) };
      });
      var line = function (i) {                                     // i from 1: the second line on
        var q = it.t[i], old = it.t[i - 1].w, l = 'line ' + (i + 1), L = 'Line ' + (i + 1) + ': ', by = function (k, b) { return [old[0] + k * q.q[0], old[1] + k * q.q[1], old[2] + (b == null ? k : b)]; };
        return row(l, q.w, q.by === 0
          ? [[by(1), L + 'work out its sum first. Was the answer wrong?'], [by(-1), L + 'work out its sum first. Was the answer wrong?']]
          : [[old, L + 'work out its sum first. Is the answer right?'], [by(-q.by), L + (q.by < 0 ? 'after a wrong “A” the numbers are taken away.' : 'after a wrong “B” the numbers are added.')], [by(q.by, 0), L + 'the bias changes too.'], [by(q.by, -q.by), L + 'the bias changes in the same direction as the weights.']]);
      };
      var w = it.end;
      return {
        spec: { rows: it.rows, asked: it.x },
        stem: [
          P('Two kinds of ladybird live in one garden, kind A and kind B. A new neuron learns to tell them apart. It gets the spots and the length in mm. If its sum is above 0 it says A, otherwise B.'),
          P('Nobody types in its numbers. It starts with zeros, looks at four ladybirds one after the other, and then at the same four again. If its answer is right, nothing changes. If it says B and it was an A, add the spots to the first weight, the length to the second, and 1 to the bias. If it says A and it was a B, take them away.'),
          TABLE(['line', 'spots', 'mm', 'kind', 'weights, bias'], it.t.map(function (q, i) { return [String(i + 1), String(q.q[0]), String(q.q[1]), q.q[2], i ? '' : q.w.map(nf).join(', ')]; }), 'Line 1 is done: the sum was 0, and B was wrong')
        ],
        parts: [
          part('What are the two weights and the bias after each of the other lines? Type three numbers for each.', [[line(1)], [line(2), line(3)], [line(4)], [line(5), line(6), line(7)]], {
            show: [TABLE(['line', 'sum', 'it says', 'kind', 'after it'], it.t.map(function (q, i) { return [String(i + 1), nf(q.s), q.says, q.q[2], q.w.map(nf).join(', ')]; }))]
          }),
          part('Once through the four is an epoch. How many corrections does a third epoch bring?', [{
            f: [num('corrections', third, range(0, 5).filter(function (n) { return n !== third; }).map(function (n) { return [n, 'Begin with the numbers after line 8, and go through the four once more. Which answers are wrong?']; }))],
            why: third ? 'The numbers change again at the ' + and(it.again.map(function (i) { return ['first', 'second', 'third', 'fourth'][i]; })) + ' ladybird.' : 'With ' + w.map(nf).join(', ') + ' all four answers are right, so nothing changes any more.'
          }]),
          part('A new ladybird has ' + K.many(it.x[0], 'spot', 'spots') + ' and is ' + it.x[1] + ' mm long. The neuron judges it with the numbers after line 8. What is the sum, and what does it say?', [{
            f: [num('sum', it.s, [[dot(it.x, w), 'Sum: one number is missing. Which one goes in without an input?'], [it.x[1] * w[0] + it.x[0] * w[1] + w[2], 'Sum: which weight belongs to the spots?'], [it.x[0] * Math.abs(w[0]) + it.x[1] * Math.abs(w[1]) + w[2], 'Sum: look at the signs of the weights.'], [-it.s, 'Sum: look at the sign.']]),
              pick('it says', ['A', 'B'], says, [[says === 'A' ? 'B' : 'A', 'It says: is the sum above 0?']])],
            why: worked(it.x, w, w[2])
          }])
        ]
      };
    }
  });

  // ---------- question 5: two neurons in front of a third ----------
  var FOUR = [[1, 1], [1, 0], [0, 1], [0, 0]];                       // front and rear, from the top row down
  var DOES = { or: '1110', and: '1000', xor: '0110', nor: '0001', nand: '0111', xnor: '1001', front: '0100', rear: '0010' };
  var SAYS = { or: 'at least one rider pedals', and: 'both riders pedal', xor: 'exactly one rider pedals', nor: 'neither rider pedals', nand: 'at most one rider pedals', xnor: 'both pedal, or neither', front: 'only the front rider pedals', rear: 'only the rear rider pedals' };
  function column(w, b, rows) { return rows.map(function (x) { return fires(dot(x, w) + b); }); }
  var TRIPLES = (function () {                                      // which two hidden neurons and which last one give which network
    var names = ['or', 'and', 'nand', 'nor', 'front', 'rear'], out = {};
    names.forEach(function (a) { names.forEach(function (b) { names.forEach(function (c) {
      if (a === b) return;
      var got = FOUR.map(function (x, i) { var at = [[1, 1], [1, 0], [0, 1], [0, 0]].findIndex(function (q) { return q[0] === +DOES[a][i] && q[1] === +DOES[b][i]; }); return DOES[c][at]; }).join('');
      Object.keys(DOES).forEach(function (k) { if (DOES[k] === got) (out[k] = out[k] || []).push([a, b, c]); });
    }); }); });
    return out;
  })();
  function neuron(r, name) {                                        // whole numbers with which one neuron does this
    return until(function () { var m = r.int(1, 3), n = r.bool(0.7) ? m : r.int(1, 3), s = { or: [1, 1], and: [1, 1], nand: [-1, -1], nor: [-1, -1], front: [1, -1], rear: [-1, 1] }[name], w = [s[0] * m, s[1] * n], b = r.int(-5, 6); return b !== 0 && column(w, b, FOUR).join('') === DOES[name] ? { w: w, b: b } : null; });
  }
  var UP = ['−2 or less', 'above −2, up to −1', 'above −1, up to 0', 'above 0', 'none does it'], DOWN = ['0 or less', 'above 0, up to 1', 'above 1, up to 2', 'above 2', 'none does it'];
  kind('A4.3.8', {
    id: 'hidden', q: 5, land: 2, form: 'Compare', tag: 'two neurons in front of a third', keeps: 'two inputs that are 0 or 1', list: range(0, 60),
    make: function (r, item) {
      var goal = ['xor', 'and', 'xnor', 'or', 'xor', 'nand', 'xor', 'nor', 'xnor', 'and', 'or', 'nand', 'nor', 'xor', 'xnor'][item % 15];
      var t = TRIPLES[goal].filter(function (q) { return q[0] !== goal && q[1] !== goal; }), made = r.pick(t), H = [neuron(r, made[0]), neuron(r, made[1])], O = neuron(r, made[2]);
      var h = H.map(function (n) { return column(n.w, n.b, FOUR); }), inner = FOUR.map(function (x, i) { return [h[0][i], h[1][i]]; }), out = column(O.w, O.b, inner);
      var near = function (L, n, rows, right, more) {
        return bitRow(L, right, [[rows.map(function (x) { return dot(x, n.w) + n.b >= 0 ? 1 : 0; }), L + ': is a sum of exactly 0 above 0?'], [rows.map(function (x) { return fires(dot(x, n.w)); }), L + ': each neuron has a bias too.'], [rows.map(function (x) { return fires(dot(x, n.w.map(Math.abs)) + n.b); }), L + ': look at the signs of the weights.']].concat(more || []));
      };
      var used = uniq(made.slice(0, 2).concat(goal)), opts = r.shuffle(used.concat(r.sample(Object.keys(SAYS).filter(function (k) { return !has(used, k); }), 5 - used.length))).map(function (k) { return SAYS[k]; });
      var when = function (L, name) { return pick(L + ' gives 1 if', opts, SAYS[name], opts.filter(function (o) { return o !== SAYS[name]; }).map(function (o) { return [o, L + ': look down its column. In which rows does a 1 stand?']; })); };
      var up = goal === 'and' || goal === 'or' || (has(['xor', 'xnor'], goal) && item % 2 === 0), list = up ? UP : DOWN;
      var right = { or: UP[2], and: UP[1], nor: DOWN[1], nand: DOWN[2] }[goal] || 'none does it';
      var then = up ? ['it never gives 1', 'it gives 1 only if both pedal', 'it gives 1 if at least one pedals', 'it gives 1 in every row'] : ['it never gives 1', 'it gives 1 only if neither pedals', 'it gives 1 if at most one pedals', 'it gives 1 in every row'];
      var tell = list.map(function (o, i) { return [o, i < 4 ? 'With such a bias ' + then[i] + '. Compare that with the column of the lamp.' : 'Without a bias its four sums are ' + (up ? '2, 1, 1 and 0' : '−2, −1, −1 and 0') + '. Which of them have to get above 0?']; });
      var why = {
        xor: 'With neither, the sum is only the bias, and that has to be 0 or less. Front alone and rear alone each have to lift it above 0. Both together lift it even higher. So no single neuron gives 1 for one alone, but 0 for both.',
        xnor: 'With neither, the sum is only the bias, and that has to be above 0. Front alone and rear alone each have to pull it down to 0 or below. Both together pull it down even further. So no single neuron gives 1 for both and for neither, but 0 for one.'
      }[goal] || 'Without a bias the four sums are ' + (up ? '2, 1, 1 and 0' : '−2, −1, −1 and 0') + '. With the bias, ' + { and: '2 has to end up above 0, and 1', or: '1 has to end up above 0, and 0', nand: '−1 has to end up above 0, and −2', nor: '0 has to end up above 0, and −1' }[goal] + ' must not. There is such a bias, so one neuron is enough here, and the hidden layer was not needed.';
      return {
        spec: { h: H.map(function (n) { return [n.w, n.b]; }), o: [O.w, O.b], alone: up ? [1, 1] : [-1, -1], options: opts },
        stem: [
          P('A tandem is a bicycle for two. A sensor at each pair of pedals gives 1 if that rider pedals, otherwise 0. Three neurons switch on a lamp. Each gives 1 if its sum is above 0, otherwise 0. H1 is the upper one of the first two, H2 the lower one.'),
          NN({ p: 'layers', layers: [['front', 'rear'], 2, ['lamp']], w: [[H[0].w, H[1].w], [O.w]], b: [[H[0].b, H[1].b], O.b], f: 'step', inside: false, gap: 16, heads: [null, 'H1, H2', null], cap: 'The network' }),
          TABLE(['front', 'rear', 'H1', 'H2', 'lamp'], FOUR.map(function (x) { return x.map(String).concat('', '', ''); }))
        ],
        parts: [
          part('What do the three neurons give out? Type each column from the top row down, such as 1010.', [
            [near('H1', H[0], FOUR, h[0])], [near('H2', H[1], FOUR, h[1])], [near('Lamp', O, inner, out, [[column(O.w, O.b, FOUR), 'Lamp: its inputs are H1 and H2, not the two sensors.']])]
          ], { show: [TABLE(['front', 'rear', 'H1', 'H2', 'lamp'], FOUR.map(function (x, i) { return x.concat(h[0][i], h[1][i], out[i]).map(String); }))] }),
          part('In words: when does each of the three give 1?', [[when('H1', made[0]), when('H2', made[1]), when('The lamp', goal)]]),
          part('One neuron alone gets the same two inputs, with the weights ' + (up ? '1 and 1' : '−1 and −1') + '. With which bias does it do the same as the whole network?', [{
            f: [pick('bias', list, right, tell)],
            why: why
          }])
        ]
      };
    }
  });

  // ---------- question 6: three learning rates, one weight ----------
  // A rate is given as a part of the one that hits the exact weight at once: with x hours that one is 1 / (2x²)
  var PARTS = { before: [[1, 2, 3]], exact: [[1, 2, 4], [1, 3, 4], [2, 3, 4]], falls: [[2, 4, 6], [1, 2, 6], [1, 4, 6], [2, 4, 7]], stays: [[2, 4, 8], [1, 2, 8], [4, 6, 8]], grows: [[2, 4, 12], [4, 8, 12], [1, 2, 12], [2, 4, 10], [2, 6, 12]] };   // in quarters
  var ENDS = { before: 'it stops before the exact weight', exact: 'it hits the exact weight', falls: 'it jumps over it, to a smaller loss', stays: 'it jumps over it, to the same loss', grows: 'it jumps over it, to a larger loss' };
  function gcd(a, b) { return b ? gcd(b, a % b) : a; }
  function rateOf(q, x) {                                           // q quarters of 1 / (2x²), as a fraction or, for 1 and 5 hours, as a decimal
    var n = q, d = 8 * x * x, g = gcd(n, d);
    return x === 1 || x === 5 ? String(Math.round(n / d * 10000) / 10000) : n / g + '/' + d / g;
  }
  kind('A4.3.8', {
    id: 'rate', q: 6, land: 2, form: 'Why like that?', tag: 'how large a correction is', keeps: 'one weight, one example', list: range(0, 60),
    make: function (r, item) {
      var end = ['before', 'exact', 'falls', 'stays', 'grows'][item % 5], x = [2, 4, 1, 5, 2, 3][Math.floor(item / 5) % 6];
      var it = until(function () {
        var q = r.pick(PARTS[end]), w = r.int(1, 12), exact = r.int(2, 12), d = exact - w, lot = Math.abs(d);
        if (lot < 2 || lot > (x === 1 ? 8 : 4) || q.some(function (k) { return d * k % 4; })) return null;
        if (x === 1 && lot < 4) return null;
        var next = q.map(function (k) { return w + d * k / 4; });
        if (next.some(function (v) { return v < 0; }) || (d < 0) !== (item % 3 === 1)) return null;       // once in three questions the weight is too large
        return { q: q, w: w, exact: exact, next: next, y: x * exact };
      });
      var w = it.w, y = it.y, slope = 2 * x * (x * w - y), loss = function (v) { return (x * v - y) * (x * v - y); }, rates = it.q.map(function (k) { return rateOf(k, x); });
      var triple = function (v) { return [v, x * v, loss(v)]; };
      var line = function (i) {
        var v = it.next[i], L = 'Rate ' + rates[i] + ': ', by = v - w;
        return seq('rate ' + rates[i], triple(v), [[triple(w - by), L + (slope < 0 ? 'the slope is below 0. What is minus a minus?' : 'the slope is above 0. Does the weight grow then, or shrink?')], [triple(by), L + 'that is only the change. Where did the weight start?'], [[v, v, (v - y) * (v - y)], L + 'the guess is the weight times the hours.'], [[v, x * v, Math.abs(x * v - y)], L + 'the loss is the square of the difference.'], [[v, x * v, x * v - y], L + 'the loss is the square of the difference.']]);
      };
      var hours = K.many(x, 'hour', 'hours'), opts = ['before', 'exact', 'falls', 'stays', 'grows'].map(function (k) { return ENDS[k]; }), last = rates[2];
      return {
        spec: { x: x, y: y, w: w, slope: slope, rates: rates },
        stem: [
          P('A sloth climbs slowly. A neuron with one weight has to guess how many metres the sloth climbs: guess = weight × hours. In ' + hours + ' the sloth climbed ' + y + ' metres. The weight is ' + w + '.'),
          P('The loss says how bad a guess is: take the difference between the guess and the metres that it climbed, and square it. The slope of the loss is ' + nf(slope) + ' here. The rule is: new weight = weight − rate × slope.')
        ],
        parts: [
          part('What does the neuron guess for ' + hours + ', and how large is the loss?', [{
            f: [num('guess', x * w, [[w, 'Guess: that is the weight. For how many hours?'], [y, 'Guess: that is how far the sloth got.'], [w + x, 'Guess: weight times hours, not weight and hours.']]),
              num('loss', loss(w), [[Math.abs(x * w - y), 'Loss: that is the difference. What comes after it?'], [-Math.abs(x * w - y), 'Loss: that is the difference. What comes after it?'], [2 * Math.abs(x * w - y), 'Loss: to square a number is not to double it.'], [Math.abs(x * w * x * w - y * y), 'Loss: take the difference first, and square it then.']])],
            why: 'The difference between ' + x * w + ' and ' + y + ' is ' + Math.abs(x * w - y) + '.'
          }]),
          part('Try three learning rates, each time from the weight ' + w + '. Type the new weight, the new guess and the new loss.', [[line(0)], [line(1)], [line(2)]], {
            show: [TABLE(['rate', 'weight', 'guess', 'loss'], [['none yet'].concat(triple(w).map(nf))].concat(rates.map(function (t, i) { return [t].concat(triple(it.next[i]).map(nf)); })))]
          }),
          part('Which weight guesses exactly right? And what happens with the largest of the three rates, ' + last + '?', [{
            f: [num('exact weight', it.exact, [[y, 'Exact weight: that is how far the sloth got. In how many hours?'], [w, 'Exact weight: is the loss 0 with this one?'], [it.next[2], 'Exact weight: is the loss 0 with this one?'], [it.next[1], 'Exact weight: is the loss 0 with this one?']]),
              pick('with ' + last, opts, ENDS[end], opts.filter(function (o) { return o !== ENDS[end]; }).map(function (o) { return [o, 'With ' + last + ': compare the old weight, the new one and the exact one. Then compare the two losses.']; }))],
            why: 'The exact weight is ' + it.exact + '. The rate ' + last + ' leads from ' + w + ' to ' + it.next[2] + ', and the loss goes from ' + nf(loss(w)) + ' to ' + nf(loss(it.next[2])) + '.'
          }])
        ]
      };
    }
  });

  // ---------- question 7: how many numbers a network has to learn ----------
  var SMELLS = ['coffee', 'leather', 'lemon', 'mint', 'rose', 'smoke', 'soap'], MOVES = ['climbing', 'hopping', 'jumping', 'limping', 'running', 'standing', 'walking'];
  function weightsOf(n) { return add(range(1, n.length).map(function (l) { return n[l - 1] * n[l]; })); }
  function biasesOf(n) { return add(n.slice(1)); }
  kind('A4.3.8', {
    id: 'count', q: 7, land: 3, form: 'Zhng it', tag: 'more inputs, more neurons', keeps: 'weights and biases', list: range(0, 60),
    make: function (r, item) {
      var nose = item % 2 === 0, what = ['input', 'output', 'hidden'][item % 3], deep = Math.floor(item / 6) % 3 === 2, more = Math.floor(item / 3) % 3 === 1 ? 2 : 1;
      var it = until(function () {
        var n = [r.int(4, 9), r.int(2, 6)].concat(deep ? [r.int(2, 5)] : [], [r.int(2, 4)]);
        return uniq(n).length === n.length ? n : null;              // no two layers of one size, so that each number has one place
      });
      var n = it, c = n[n.length - 1], all = r.shuffle(nose ? SMELLS : MOVES), names = all.slice(0, c), fresh = all.slice(c, c + more), last = n[n.length - 2];
      var at = { input: 0, output: n.length - 1, hidden: 1 }[what], m = n.map(function (v, i) { return i === at ? v + more : v; }), W = weightsOf(n), B = biasesOf(n), dW = weightsOf(m) - W, dB = biasesOf(m) - B;
      var heads = ['inputs'].concat(deep ? ['hidden', 'hidden'] : ['hidden layer'], ['outputs']);
      var change = { input: (nose ? 'The nose gets ' : 'The sole gets ') + K.many(more, 'more sensor', 'more sensors') + '.', output: (nose ? 'The nose has to know ' : 'The shoe has to know ') + and(fresh) + ' too.', hidden: 'The ' + (deep ? 'first ' : '') + 'hidden layer gets ' + K.many(more, 'more neuron', 'more neurons') + '.' }[what];
      var inner = deep ? 'two hidden layers, the first with ' + n[1] + ' neurons and the second with ' + n[2] : 'one hidden layer of ' + n[1] + ' neurons';
      var M = 'More weights: ', V = 'More biases: ', w1 = [], b1 = [];
      if (what === 'input') { w1 = [[more, M + 'a sensor has a line to every neuron of the next layer.'], [more * n[1] + more, M + 'an input adds nothing up. Does it have a bias?'], [more * (n[1] + c), M + 'where do the lines of a sensor end?'], [more * n[1] * c, M + 'where do the lines of a sensor end?']]; b1 = [[more, V + 'an input adds nothing up. Does it have a bias?'], [n[1], V + 'those are neurons that are there already.']]; }
      if (what === 'output') { w1 = [[more, M + 'an output has a line from every neuron of the layer before it.'], [more * last + more, M + 'the bias is no weight.'], [more * n[0], M + 'which layer stands right before the outputs?'], [more * n[1], M + 'which layer stands right before the outputs?'], [more * (c + 1), M + 'from which layer do its lines come?']]; b1 = [[0, V + 'is an output a neuron?'], [c + more, V + 'those are all the outputs. How many of them are new?']]; }
      if (what === 'hidden') { w1 = [[more * n[0], M + 'those are the lines into it. Where does its output go?'], [more * n[2], M + 'those are the lines out of it. What comes in?'], [more * (n[0] + n[2]) + more, M + 'the bias is no weight.'], [more, M + 'a neuron has a line for every place before it and after it.'], [more * n[0] * n[2], M + 'are the lines in and the lines out multiplied, or added?']]; b1 = [[0, V + 'does a hidden neuron have a bias?'], [n[1] + more, V + 'those are all neurons of this layer. How many of them are new?'], [2 * more, V + 'how many biases does one neuron have?']]; }
      return {
        spec: { layers: n, names: names, change: change },
        stem: [
          P(nose ? 'An electronic nose has ' + n[0] + ' sensors. A network tells ' + and(names) + ' apart, with one output for each smell.' : 'A shoe has ' + n[0] + ' sensors in its sole. A network tells ' + and(names) + ' apart, with one output for each.'),
          P('The network has ' + inner + '. Every neuron has a line from every place of the layer before it, and a bias.')
        ],
        parts: [
          part('Sketch the network. How many places does each layer have, from the inputs to the outputs?', [[seq('layers', n, [[n.slice(0, -1), 'Layers: the outputs are a layer too. How many are there?'], [n.slice(0, -1).concat(1), 'Layers: how many outputs does the network have?'], [n.slice().reverse(), 'Layers: begin with the inputs.'], [n.slice(1), 'Layers: the inputs count too.'], [n.slice(0, 1).concat(n.slice(2)), 'Layers: where is the hidden layer?']])]], {
            show: [NN({ p: 'layers', layers: n, heads: heads, gap: deep ? 9 : 18, cap: 'The sketch' })]
          }),
          part('How many weights and how many biases does it have to learn?', [
            { f: [num('weights', W, [[n[0] * n[1], 'Weights: those are the lines into the ' + (deep ? 'first ' : '') + 'hidden layer. Are there more?'], [n.reduce(function (a, v) { return a * v; }, 1), 'Weights: are the lines between the layers multiplied, or added?'], [W + B, 'Weights: those are all numbers together. Which of them are on a line?'], [add(n), 'Weights: that is how many places there are. Count the lines.'], [n[0], 'Weights: one input has a line to every neuron of the next layer.'], [B, 'Weights: that is how many neurons there are. Count the lines.']])], why: range(1, n.length).map(function (l) { return n[l - 1] + ' × ' + n[l]; }).join(' + ') + ' = ' + W },
            { f: [num('biases', B, [[add(n), 'Biases: an input adds nothing up. Does it have a bias?'], [n.length - 1, 'Biases: that is one for each layer. Who has a bias?'], [n.length, 'Biases: that is one for each layer. Who has a bias?'], [add(n.slice(1, -1)), 'Biases: those are the hidden neurons. Who else has a bias?'], [1, 'Biases: who has a bias, a network or a neuron?'], [c, 'Biases: those are the outputs. Who else has a bias?']])], why: n.slice(1).join(' + ') + ' = ' + B }
          ]),
          part(change + ' Nothing else changes. How many more weights are there to learn, and how many more biases?', [
            { f: [num('more weights', dW, w1.concat([[weightsOf(m), M + 'that is how many there are now. How many were there before?']]))], why: what === 'input' ? 'Each new sensor has a line to ' + n[1] + ' neurons.' : what === 'output' ? 'Each new output has a line from ' + last + ' neurons.' : 'Each new neuron has ' + n[0] + ' lines in and ' + n[2] + ' out.' },
            [num('more biases', dB, b1.concat([[biasesOf(m), V + 'that is how many there are now. How many were there before?']]))]
          ])
        ]
      };
    }
  });

  // ---------- question 8: which function has made these numbers ----------
  var WHICH = { step: function (s) { return fires(s); }, ReLU: function (s) { return Math.max(0, s); }, sigmoid: function (s) { return two(1 / (1 + Math.exp(-s))); }, tanh: function (s) { return two(Math.tanh(s)); } };
  function two(v) { return Math.round(v * 100) / 100; }
  var NAMES = ['step', 'ReLU', 'sigmoid', 'tanh'], FOURS = ['P', 'Q', 'R', 'S'], WHEN = ['first', 'second'];
  var KNOWS = { above: 'only that it was above 0', below: 'only that it was 0 or less', exact: 'exactly how large it was', none: 'nothing at all' };
  kind('A4.3.8', {
    id: 'which', q: 8, land: 3, form: 'Gostan', tag: 'from the output back to the function', keeps: 'one sum for all four', list: range(0, 60),
    make: function (r, item) {
      var upAt = item % 2, seen = [['step', 1], ['step', 0], ['ReLU', 0], ['ReLU', 1], ['step', 1], ['ReLU', 0]][Math.floor(item / 2) % 6];
      var up = [0.5, 0.75, 1.25, 1.5, 1.75, 2, 2.25, 2.5][(item * 3 + Math.floor(item / 8)) % 8], down = -r.pick([0.5, 0.75, 1, 1.25, 1.5, 1.75, 2, 2.25, 2.5]), sums = upAt ? [down, up] : [up, down];
      var who = r.shuffle(NAMES), rows = sums.map(function (s) { return who.map(function (f) { return WHICH[f](s); }); });
      var of = function (f) { return who.indexOf(f); }, letter = function (f) { return FOURS[of(f)]; };
      var hint = { step: 'it gave only 0 and 1. Which function can give nothing else?', ReLU: 'it gave 0 once. What did it do with the other sum?', sigmoid: 'both outputs lie between 0 and 1. Which function always stays there?', tanh: 'one output lies below 0. Which function can give that?' };
      var label = function (i) { return pick(FOURS[i], NAMES, who[i], NAMES.filter(function (f) { return f !== who[i]; }).map(function (f) { return [f, FOURS[i] + ': ' + hint[who[i]]]; })); };
      var t = seen[1] ? upAt : 1 - upAt, gave = rows[t][of(seen[0])], know = seen[1] ? (seen[0] === 'ReLU' ? 'exact' : 'above') : 'below', KEYS = ['above', 'below', 'exact', 'none'];
      var ask = seen[1] && seen[0] === 'step' ? 'try a sum of 1 and a sum of 5. What does ' + letter('step') + ' give for each?' : seen[1] ? 'which other sum would give the same number?' : 'try a sum of −1 and a sum of −5. What does ' + letter(seen[0]) + ' give for each?';
      return {
        spec: { rows: rows, seen: [of(seen[0]), t], up: upAt },
        stem: [
          P('Somebody built the same neuron four times and called them P, Q, R and S. All four have the same weights and the same bias, and they get the same inputs. So their sums are the same. Only the activation functions differ, and nobody noted which is which.'),
          TABLE(['function', 'what it does with the sum'], [['step', 'gives 1 if it is above 0, otherwise 0'], ['ReLU', 'keeps it if it is above 0, otherwise gives 0'], ['sigmoid', 'squeezes it between 0 and 1; 0 becomes 0.5'], ['tanh', 'squeezes it between −1 and 1; 0 stays 0']]),
          TABLE(['what came out'].concat(FOURS), rows.map(function (row, i) { return [WHEN[i] + ' time'].concat(row.map(nf)); }))
        ],
        parts: [
          part('Which neuron has which function?', [[label(0), label(1)], [label(2), label(3)]]),
          part('How large was the sum the ' + WHEN[upAt] + ' time?', [{
            f: [num('sum', up, [[rows[upAt][of('sigmoid')], 'That is what ' + letter('sigmoid') + ' made of the sum. Which function keeps it as it is?'], [rows[upAt][of('tanh')], 'That is what ' + letter('tanh') + ' made of the sum. Which function keeps it as it is?'], [1, 'That is what ' + letter('step') + ' made of the sum. Which function keeps it as it is?'], [-up, 'Is the sum above 0, or below?']])],
            why: 'ReLU keeps a sum that is above 0, and ' + letter('ReLU') + ' gave ' + nf(up) + '.'
          }]),
          part('Somebody sees one number only: ' + letter(seen[0]) + ' gave ' + nf(gave) + ' the ' + WHEN[t] + ' time. What does this number tell about the sum?', [[pick('it tells', KEYS.map(function (k) { return KNOWS[k]; }), KNOWS[know], KEYS.filter(function (k) { return k !== know; }).map(function (k) { return [KNOWS[k], capital(ask)]; }))]])
        ]
      };
    }
  });
});
