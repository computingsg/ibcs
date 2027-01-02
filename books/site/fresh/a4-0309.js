/* The fresh questions of unit A4.3.9, convolutional neural networks. Only the page of this unit loads this script: see "Fresh questions" in
   site/README.md. A map is worked out here as on the page: at every place of the window, multiply, add up, write down.
   tools/fresh/a4_0309.py goes the other way round, from each black dot to the places that it counts for, or tries every case,
   and never reads this script. site/neurons.js draws the sheets from the same numbers. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, seq = K.seq, P = K.P, TABLE = K.TABLE, range = K.range, nf = K.nf, add = K.sum;
  K.listings('A4.3.9', {}, {});

  function until(f) { var tries = 0, x; do { x = f(); tries += 1; if (tries > 60000) throw new Error('no question after 60,000 tries'); } while (!x); return x; }
  function has(a, x) { return a.indexOf(x) >= 0; }
  function uniq(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }); }
  function flat(a) { return [].concat.apply([], a); }
  function same(a, b) { return JSON.stringify(a) === JSON.stringify(b); }
  function most(a) { return Math.max.apply(null, flat(a)); }
  function and(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function grid(h, w, f) { return range(0, h).map(function (i) { return range(0, w).map(function (j) { return f(i, j); }); }); }
  function NN(items) { return { t: 'nn', items: items }; }
  function W(rows, more) { var it = { p: 'window', rows: rows }, key; for (key in more) it[key] = more[key]; return it; }

  // what the page does by hand
  function at(p, f, r, c) { return add(flat(f.map(function (row, i) { return row.map(function (v, j) { return v * p[r + i][c + j]; }); }))); }
  function slide(p, f, s) { return range(0, Math.floor((p.length - f.length) / s) + 1).map(function (r) { return range(0, Math.floor((p[0].length - f[0].length) / s) + 1).map(function (c) { return at(p, f, r * s, c * s); }); }); }
  function relu(m) { return m.map(function (r) { return r.map(function (v) { return Math.max(0, v); }); }); }
  function pooled(m, n) { return grid(m.length / n, m[0].length / n, function (i, j) { return most(m.slice(i * n, i * n + n).map(function (r) { return r.slice(j * n, j * n + n); })); }); }
  function capital(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
  function bars(row) { return [row, row, row]; }                                                    // a filter for upright lines from its row
  function turned(f) { return f[0].map(function (v, j) { return f.map(function (r) { return r[j]; }); }); }
  function poolRow(row, n) { return range(0, row.length / n).map(function (i) { return Math.max.apply(null, row.slice(i * n, i * n + n)); }); }
  var UPRIGHT = [[-1, 2, -1], [-1, 3, -1], [-2, 3, -2], [-2, 4, -2]];

  // a row of numbers, shown as on the stairs: −3 6 −3
  function shown(a) { return a.map(nf).join(' '); }
  function row(l, a, wrong) { var f = seq(l, a, wrong); f.d = shown(a); return f; }
  function sumOf(a) { return !a.length ? 'no black dot lies under it, so 0' : a.length === 1 ? nf(a[0]) : nf(a[0]) + a.slice(1).map(function (v) { return v < 0 ? ' \u2212 ' + nf(-v) : ' + ' + nf(v); }).join('') + ' = ' + nf(add(a)); }
  function tied(t) { return t.replace(/ × /g, '\u00a0×\u00a0').replace(/ ([+=\u2212]) /g, ' $1\u00a0'); }   // in a narrow column no line ends with a sign
  function under(p, f, r, c) { var out = []; f.forEach(function (row, i) { row.forEach(function (v, j) { if (p[r + i][c + j]) out.push(v); }); }); return out; }   // the numbers of the filter that lie on black dots

  // ---------- question 1: one picture, a filter and the same filter turned ----------
  kind('A4.3.9', {
    id: 'films', q: 1, land: 1, form: 'Compare', tag: 'the filter, turned', keeps: 'one picture', list: range(0, 60),
    make: function (r, item) {
      var upright = item % 2 === 0, first = Math.floor(item / 2) % 2 === 0;
      var it = until(function () {
        var line = r.int(2, 4) - 1, dust = r.int(2, 4), base = r.pick(UPRIGHT), pic = grid(5, 5, function (i, j) { return (upright ? j : i) === line ? 1 : 0; });
        r.sample(flat(grid(5, 5, function (i, j) { return pic[i][j] ? null : [i, j]; })).filter(Boolean), dust).forEach(function (d) { pic[d[0]][d[1]] = 1; });
        var A = first ? bars(base) : turned(bars(base)), B = turned(A), a = slide(pic, A, 1), b = slide(pic, B, 1), w = [r.int(1, 3), r.int(1, 3)], k = r.pick([1, 2, 3].filter(function (x) { return x !== w[0]; }));
        var good = upright === first ? a : b, other = good === a ? b : a, sa = a[w[0] - 1][w[1] - 1], sb = b[w[0] - 1][w[1] - 1];
        if (sa === sb || !sa || !sb || Math.abs(sa) > 18 || most(good) < 2 * most(other) || same(a[k - 1], b[k - 1])) return null;
        if (other[k - 1].every(function (v) { return v === other[k - 1][0]; }) || Math.max.apply(null, good[k - 1]) <= Math.max(0, Math.max.apply(null, other[k - 1]))) return null;
        return { pic: pic, A: A, B: B, a: a, b: b, w: w, k: k, sa: sa, sb: sb, good: good };
      });
      var r0 = it.w[0] - 1, c0 = it.w[1] - 1, k = it.k, right = it.good === it.a ? 'filter A' : 'filter B';
      function one(f, m, name, map) { return W(it.pic, { filter: f, look: 'both', window: { row: it.w[0], col: it.w[1] }, ask: ['m'], write: 5.4, names: { f: name, m: map } }); }
      function full(f, m, name, map) { var x = one(f, m, name, map); delete x.ask; return x; }
      function sum(name, v, f, g) {
        var u = under(it.pic, f, r0, c0), up = add(u.filter(function (x) { return x > 0; })), L = capital(name) + ': ';
        return num(name, v, [
          [at(it.pic, g, r0, c0), L + 'look at the numbers of this filter, row by row.'],
          [-v, L + 'look at the signs.'], [up, L + 'the numbers below 0 count as well.'],
          [add(u.map(Math.abs)), L + 'look at the signs.'],
          [u.length, L + 'a black dot counts as much as the number of the filter that lies on it.'],
          [c0 < 2 ? at(it.pic, f, r0, c0 + 1) : at(it.pic, f, r0, c0 - 1), L + 'the frame shows on which rows and columns the window lies.'],
          [r0 < 2 ? at(it.pic, f, r0 + 1, c0) : at(it.pic, f, r0 - 1, c0), L + 'the frame shows on which rows and columns the window lies.']
        ]);
      }
      function line(name, m, o) {
        var x = m[k - 1], L = 'Map ' + name + ': ';
        return row('map ' + name + ', row ' + k, x, [
          [o[k - 1], L + 'this is what the other filter writes.'], [relu([x])[0], L + 'this is the map after ReLU. The question asks for the map itself.'],
          [m[k % 3], L + 'for row ' + k + ' the window lies on rows ' + k + ' to ' + (k + 2) + ' of the picture.'], [x.slice().reverse(), L + 'begin at the left, as the window does.'],
          [x.map(function (v) { return -v; }), L + 'look at the signs.']
        ]);
      }
      return {
        spec: { pic: it.pic, a: it.A, b: it.B, window: it.w, row: k },
        stem: [
          P('An archive repairs old films by computer. In a small picture of a film, a scratch is an upright line. A splice, where two pieces of film were joined, is a level line. A single black dot is dust.'),
          P('Two filters run over the picture, step by step. Filter B is filter A, turned on its side.'),
          NN([one(it.A, it.a, 'filter A', 'map A'), one(it.B, it.b, 'filter B', 'map B')])
        ],
        parts: [
          part('The window lies where the thick frame is. What does each filter write down there?', [[sum('filter A', it.sa, it.A, it.B)], [sum('filter B', it.sb, it.B, it.A)]], {
            why: tied('The black dots under the window lie on these numbers. Filter A: ' + sumOf(under(it.pic, it.A, r0, c0)) + '. Filter B: ' + sumOf(under(it.pic, it.B, r0, c0)) + '.') }),
          part('Write row ' + k + ' of each map.', [[line('A', it.a, it.b)], [line('B', it.b, it.a)]], { show: [NN([full(it.A, it.a, 'filter A', 'map A'), full(it.B, it.b, 'filter B', 'map B')])] }),
          part('One line runs through the whole picture. What is it, and which filter finds it?', [[
            pick('the line is', ['a scratch', 'a splice'], upright ? 'a scratch' : 'a splice', [[upright ? 'a splice' : 'a scratch', 'The line: does it run from top to bottom, or from side to side?']]),
            pick('it is found by', ['filter A', 'filter B'], right, [[right === 'filter A' ? 'filter B' : 'filter A', 'The filter: in which map does the largest number stand?']])
          ]], { why: 'The largest number of map A is ' + nf(most(it.a)) + ', and that of map B is ' + nf(most(it.b)) + '. A filter finds the lines that run in the same direction as its own strip of numbers above 0.' })
        ]
      };
    }
  });

  // ---------- question 2: several lines in one picture, all the way to the pooled map ----------
  kind('A4.3.9', {
    id: 'fields', q: 2, land: 1, form: 'Trace', tag: 'more lines in one picture', keeps: 'the upright filter', list: range(0, 60),
    make: function (r, item) {
      var hose = item % 6 + 1, want = [4, 8, 12, 8, 4, 0][(item + Math.floor(item / 6)) % 6], k2 = item % 2 ? 2 : 1;   // want: how many numbers ReLU changes. 0: a number that is no multiple of 4
      var it = until(function () {
        var cols = K.sorted(r.sample([1, 2, 3, 4, 5, 6], r.int(2, 3))), base = r.pick(UPRIGHT), pic = grid(6, 6, function (i, j) { return i + 1 === hose || has(cols, j + 1) ? 1 : 0; });
        var m = slide(pic, bars(base), 1), after = relu(m), q = pooled(after, 2), below = flat(m).filter(function (v) { return v < 0; }).length;
        if ((want ? below !== want : below % 4 === 0) || most(after) < 4 || Math.min.apply(null, flat(m)) < -12 || same(m[0], m[3]) || q.some(function (x) { return !most(x); })) return null;
        return { cols: cols, base: base, pic: pic, m: m, after: after, q: q, below: below };
      });
      var m = it.m, all = flat(m), lone = function (k) { // the row if only the first line of each window counted
        return range(0, 4).map(function (c) { var rows = range(k, k + 3), first = range(c, c + 3).filter(function (j) { return has(it.cols, j + 1); })[0]; return add(rows.map(function (i) { return i + 1 === hose ? add(it.base) : first == null ? 0 : it.base[first - c]; })); });
      };
      function line(k) {
        var x = m[k], o = m[3 - k], with1 = hose >= k + 1 && hose <= k + 3, L = 'Row ' + (k + 1) + ': ';
        return row('row ' + (k + 1), x, [
          [o, L + 'the window lies on rows ' + (k + 1) + ' to ' + (k + 3) + ' of the picture. ' + (with1 ? 'What is special about one of them?' : 'Is the hose one of them?')],
          [lone(k), L + 'at some places two lines lie under the window. Count both.'],
          [x.map(function (v) { return Math.max(0, v); }), L + 'this is the row after ReLU. The map comes first.'],
          [x.map(Math.abs), L + 'look at the signs.'], [x.map(function (v) { return -v; }), L + 'look at the signs.']
        ]);
      }
      function pool(k) {
        var x = it.q[k], L = 'Pooled, row ' + (k + 1) + ': ', four = function (j) { return [it.after[2 * k][2 * j], it.after[2 * k][2 * j + 1], it.after[2 * k + 1][2 * j], it.after[2 * k + 1][2 * j + 1]]; };
        return row('pooled, row ' + (k + 1), x, [
          [[0, 1].map(function (j) { return add(four(j)); }), L + 'max pooling adds nothing up.'],
          [[0, 1].map(function (j) { return Math.min.apply(null, four(j)); }), L + 'max pooling keeps the largest number of each square, and not the smallest.'],
          [it.q[1 - k], L + 'which two rows of the map go into it?'],
          [it.after[2 * k].slice(0, 2), L + 'each of its numbers comes from a square of 2 by 2.'],
          [x.slice().reverse(), L + 'begin at the left.']
        ]);
      }
      var sheet = { filter: bars(it.base), relu: true, pool: { size: 2 }, names: { r: 'after ReLU' } };
      return {
        spec: { pic: it.pic, filter: bars(it.base), row: k2 + 1 },
        stem: [
          P('Seen from the air, the rows of a lavender field are upright lines. A hose lies across the field: a level line.'),
          P('A filter runs over the picture with a stride of 1. Then come ReLU and max pooling.'),
          NN([W(it.pic, { filter: sheet.filter, relu: true, pool: sheet.pool, names: sheet.names, look: 'both', ask: ['m', 'r', 'q'], write: 6.4 })])
        ],
        parts: [
          part('Write rows 1 and 4 of the map.', [[line(0)], [line(3)]], { why: 'Where the hose lies, a whole row of the filter counts: ' + tied(sumOf(it.base)) + '. In the other rows only the numbers that lie on the lavender count. The hose lies in row ' + hose + ', so it is under the window for row ' + (hose <= 3 ? 1 : 4) + ' of the map, and not for row ' + (hose <= 3 ? 4 : 1) + '.' }),
          part('Write row ' + (k2 + 1) + ' of the map after ReLU.', [[row('after ReLU, row ' + (k2 + 1), it.after[k2], [
            [m[k2].map(Math.abs), 'ReLU does more than take the minus away. What does it write for a number below 0?'], [m[k2], 'This is the row before ReLU.'],
            [relu([m[k2 === 1 ? 3 : 0]])[0], 'The window lies on rows ' + (k2 + 1) + ' to ' + (k2 + 3) + ' of the picture. Is the hose one of them?'], [m[k2].map(function (v) { return v > 0 ? 1 : 0; }), 'ReLU leaves the numbers above 0 as they are.']
          ])]], { why: 'Row ' + (k2 + 1) + ' of the map is ' + shown(m[k2]) + '. ReLU turns every number below 0 into 0.' }),
          part('The map has 16 numbers. How many of them does ReLU change?', [[num('changed by ReLU', it.below, [
            [all.filter(function (v) { return v <= 0; }).length, 'A 0 stays a 0.'], [all.filter(function (v) { return v > 0; }).length, 'ReLU leaves the numbers above 0 as they are.'],
            [all.filter(function (v) { return v >= 0; }).length, 'Count the numbers that are not the same after ReLU.'],
            [m[0].concat(m[3]).filter(function (v) { return v < 0; }).length, 'Count in all four rows of the map.'], [uniq(all.filter(function (v) { return v < 0; })).length, 'Count every place, also when the same number stands there again.']
          ])]], { why: 'They are the numbers below 0, in all four rows together.' }),
          part('Write the pooled map. Max pooling keeps the largest number of each square of 2 by 2.', [[pool(0)], [pool(1)]], { show: [NN([W(it.pic, { filter: sheet.filter, relu: true, pool: sheet.pool, names: sheet.names, look: 'both' })])] })
        ]
      };
    }
  });

  // ---------- question 3: a line that moves, and the pooled row ----------
  kind('A4.3.9', {
    id: 'poles', q: 3, land: 1, form: 'Predict', tag: 'the place of the line', keeps: 'filter, ReLU, pooling', list: range(0, 60),
    make: function (r, item) {
      var stays = item % 2 === 0, edge = item % 10 === 3 ? 'first' : item % 10 === 7 ? 'second' : '';
      var it = until(function () {
        var size = item % 7 > 4 ? 3 : 2, n = [6, 8, 10, 12, 8, 8, 11][item % 7], base = UPRIGHT[Math.floor(item / 2) % 4], c = edge === 'first' ? n : r.int(2, n - 1), d = r.int(1, size === 3 ? 3 : 2), to = edge === 'second' ? 1 : c - d;
        d = c - to;
        if (to < 1 || d < 1 || d > 3 || (edge !== 'second' && to < 2)) return null;
        var after = function (x) { return range(1, n - 1).map(function (p) { return p === x - 1 ? 3 * base[1] : 0; }); }, a = after(c), b = after(to), pa = poolRow(a, size), pb = poolRow(b, size);
        if (!edge && same(pa, pb) !== stays) return null;
        return { n: n, size: size, base: base, c: c, d: d, to: to, a: a, b: b, pa: pa, pb: pb, all: range(1, n + 1).filter(function (x) { return same(poolRow(after(x), size), pa); }) };
      });
      var n = it.n, size = it.size, V = 3 * it.base[1], pic = function (c) { return grid(n, n, function (i, j) { return j + 1 === c ? 1 : 0; }); }, raw = slide(pic(it.c), bars(it.base), 1)[0], zero = it.pa.every(function (v) { return !v; });
      var put = function (len, p) { return range(1, len + 1).map(function (x) { return x === p ? V : 0; }); }, places = n - 2, cells = places / size, mine = Math.ceil((it.c - 1) / size), theirs = it.to === 1 ? 0 : Math.ceil((it.to - 1) / size);
      var squares = size + ' by ' + size, near = function (x) { return x >= 1 && x <= n ? x : null; };
      var sets = [[[it.c], 'The pole does not have to stand where it stood in the first picture. Try its neighbours.'],
        [it.all.map(function (x) { return x - 1; }), 'These are places in the map. In which columns of the picture does the pole stand then?'],
        [[it.c - 1, it.c], 'Work out the pooled row for a pole in each of the two columns.'], [[it.c, it.c + 1], 'Work out the pooled row for a pole in each of the two columns.'],
        [[it.c - 1, it.c, it.c + 1], 'Work out the pooled row for a pole in each of these columns.']].filter(function (t) { return t[0].every(near) && !same(K.sorted(t[0]), it.all); });
      var inAll = { k: 'seq', l: 'all such columns, in any order', a: it.all.map(String), d: and(it.all), set: true, t: [] }, seen = [];
      sets.forEach(function (t) { var key = t[0].join(); if (!has(seen, key)) { seen.push(key); inAll.t.push({ v: t[0].map(String), say: t[1] }); } });
      return {
        spec: { n: n, size: size, filter: bars(it.base), at: it.c, left: it.d },
        stem: [
          P('A camera at the window of a train photographs telegraph poles. In a picture of ' + n + ' by ' + n + ' dots, a pole is an upright line from top to bottom, one dot wide.'),
          NN([W(pic(it.c), { filter: bars(it.base), look: 'dots', hide: ['m'], u: n > 8 ? 3.9 : 4.8 })]),
          P('The stride is 1. After the filter come ReLU and max pooling with squares of ' + squares + '. All rows of the map are the same, so one row is enough.')
        ],
        parts: [
          part('In the first picture the pole stands in column ' + it.c + '. Write one row of the map after ReLU, and one row after max pooling.', [
            [row('after ReLU', it.a, [[raw, 'After ReLU: this is the map before ReLU.'], [put(places, it.c), 'After ReLU: at its first place the window lies on columns 1 to 3. Which column is in its middle?'], [put(places, it.c - 2), 'After ReLU: at its first place the window lies on columns 1 to 3. Which column is in its middle?'], [zero ? put(places, places) : put(places, 0), zero ? 'After ReLU: does the middle of the window ever lie on column ' + it.c + '?' : 'After ReLU: at one place the line lies under the middle of the window.']])],
            [row('after max pooling', it.pa, [[range(0, cells).map(function () { return V; }), 'After max pooling: how often does ' + V + ' stand in the row after ReLU?'], [put(cells, mine > 1 ? mine - 1 : mine + 1), zero ? 'After max pooling: is there a number above 0 in the row after ReLU?' : 'After max pooling: in which group of ' + size + ' numbers does the ' + V + ' stand?'], [it.pa.map(function (v) { return v * size; }), 'After max pooling: nothing is added up.']])]
          ], { why: zero ? 'Column ' + it.c + ' lies at the edge. The middle of the window never comes to lie on it, so nothing above 0 is left.' : 'The line lies under the middle of the window at place ' + (it.c - 1) + ': ' + tied('3 × ' + it.base[1] + ' = ' + V) + '. At the other places it lies under a number below 0, or not under the window.' }),
          part('The train moves. In the next picture the pole stands ' + K.many(it.d, 'column', 'columns') + ' further to the left. Write one row after max pooling.', [[
            row('now, after max pooling', it.pb, [[put(cells, theirs > 1 ? theirs - 1 : theirs + 1), 'Now: work out the row after ReLU first.'], [it.pa, 'Now: work out the row after ReLU first.'], [range(0, cells).map(function () { return V; }), 'Now: there is still one pole in the picture.']]),
            pick('compared with the first picture', ['the same', 'not the same'], same(it.pa, it.pb) ? 'the same' : 'not the same', [[same(it.pa, it.pb) ? 'not the same' : 'the same', 'Put the two pooled rows side by side.']])
          ]], { why: 'The pole stands in column ' + it.to + ' now. After ReLU the row is ' + shown(it.b) + '.' }),
          part('In which columns can a pole stand, so that the row after max pooling is the same as for the first picture?', [[inAll]], {
            show: [TABLE(['column', 'after ReLU', 'after max pooling'], uniq([it.to].concat(it.all)).sort(function (x, y) { return x - y; }).map(function (x) { var s = range(1, n - 1).map(function (p) { return p === x - 1 ? V : 0; }); return [String(x), shown(s), shown(poolRow(s, size))]; }))] })
        ]
      };
    }
  });

  // ---------- question 5: a longer step, and what it costs ----------
  kind('A4.3.9', {
    id: 'icicles', q: 5, land: 2, form: 'Why like that?', tag: 'two steps at a time', keeps: 'one filter, one line', list: range(0, 60),
    make: function (r, item) {
      var found = Math.floor(item / 3) % 2 === 0;
      var it = until(function () {
        var s = [2, 3, 4][item % 3], sizes = { 2: [7, 9, 11], 3: [9, 12], 4: [7, 11] }[s], n = sizes[Math.floor(item / 24 + item / 6) % sizes.length], base = UPRIGHT[Math.floor(item / 6) % 4], k = (n - 3) / s + 1, good = range(0, k).map(function (i) { return 2 + i * s; }), c = r.int(1, n), e = r.int(1, n);
        if (has(good, c) !== found || has(good, e) === found || Math.abs(c - e) > 6) return null;
        return { s: s, n: n, base: base, k: k, good: good, c: c, e: e };
      });
      var n = it.n, s = it.s, k = it.k, full = n - 2, V = 3 * it.base[1], pic = function (c) { return grid(n, n, function (i, j) { return j + 1 === c ? 1 : 0; }); }, lies = range(0, k).map(function (i) { return [1 + i * s, 3 + i * s]; });
      var rowOf = function (c, step) { return slide(pic(c), bars(it.base), step)[0]; }, on = and(lies.map(function (q) { return q[0] + ' to ' + q[1]; }));
      function line(c) {
        var x = rowOf(c, s), L = 'Column ' + c + ': ', guess = range(0, k).map(function (i) { return i === Math.min(k - 1, Math.floor((c - 1) / s)) ? V : 0; });
        return row('an icicle in column ' + c, x, [
          [relu([x])[0], L + 'this is the row after ReLU. Write the map itself.'], [rowOf(c, 1).slice(0, k), L + 'the window moves on by ' + s + ' dots. On which columns does it lie at each place?'],
          [guess, L + 'on which columns does the window lie at each place, and which one is in its middle?'], [x.slice().reverse(), L + 'begin at the left, as the window does.'],
          [x.map(function (v) { return -v; }), L + 'look at the signs.'], [range(0, k).map(function () { return 0; }), L + 'is there a place where the window lies on this column?']
        ]);
      }
      var inAll = { k: 'seq', l: 'the columns, in any order', a: it.good.map(String), d: and(it.good), set: true, t: [] }, seen = [it.good.join()];
      [[lies.map(function (q) { return q[0]; }), 'The window begins at these columns, place by place. Which column is in its middle each time?'], [lies.map(function (q) { return q[1]; }), 'The window ends at these columns, place by place. Which column is in its middle each time?'],
        [range(2, n), 'These are the columns with a stride of 1.'], [range(1, n + 1), 'Try column 1. Under which number of the filter does the line lie?'], [range(1, n + 1).filter(function (x) { return !has(it.good, x); }), 'These are the columns in which an icicle is missed.'],
        [range(1, k + 1), 'These are the places of the window. Which column is in its middle each time?'], [[it.good[0]], 'Try the other places of the window as well.'], [it.good.slice(1), 'Begin with the first place of the window.'], [range(1, Math.floor(n / s) + 1).map(function (i) { return i * s; }), 'Which columns does the window cover at its first place?']
      ].forEach(function (t) { var key = t[0].join(); if (t[0].length && !has(seen, key)) { seen.push(key); inAll.t.push({ v: t[0].map(String), say: t[1] }); } });
      return {
        spec: { n: n, stride: s, filter: bars(it.base), columns: [it.c, it.e] },
        stem: [
          P('A camera watches the edge of a roof for icicles, before one falls on somebody. In a picture of ' + n + ' by ' + n + ' dots, an icicle is an upright line from top to bottom, one dot wide.'),
          P('To save power, the camera now moves its filter on by ' + s + ' dots at a time, to the right and down: the stride is ' + s + '. Since then it misses more icicles. In the drawing, the dashed frame is the second place of the window.'),
          NN([W(pic(it.c), { filter: bars(it.base), look: 'dots', step: s, window: [{ row: 1, col: 1 }, { row: 1, col: 1 + s }], hide: ['m'], u: n > 9 ? 3.9 : 4.8 })])
        ],
        parts: [
          part('How many rows does the map have? (It has as many columns.)', [[
            num('with a stride of 1', full, [[n, 'Stride 1: that is the picture. At how many places can the window lie in one row?'], [n - 3, 'Stride 1: count the first place as well.'], [full * full, 'Stride 1: that is the whole map. How many rows has it?']]),
            num('with a stride of ' + s, k, [[k - 1, 'Stride ' + s + ': count the first place as well.'], [k * k, 'Stride ' + s + ': that is the whole map. How many rows has it?'], [k + 1, 'Stride ' + s + ': the window has to lie on the picture with all its nine numbers.'], [full, 'Stride ' + s + ': the window moves on by ' + s + ' dots now.'], [Math.floor(n / s), 'Stride ' + s + ': how far does the window move from its first place to its last one?']])
          ]], { why: 'From its first place to its last one the window moves on by ' + tied(n + ' \u2212 3 = ' + (n - 3)) + ' dots. In steps of 1 that makes ' + full + ' places, in steps of ' + s + ' it makes ' + k + '.' }),
          part('The stride is ' + s + '. Write one row of the map, before ReLU, for an icicle in column ' + it.c + ', as drawn, and one for an icicle in column ' + it.e + '.', [[line(it.c)], [line(it.e)]], {
            why: 'Place by place, the window lies on columns ' + on + '.' }),
          part('In which of the ' + n + ' columns is an icicle still found with a stride of ' + s + '? Found means: after ReLU a number above 0 is left.', [[inAll]], { why: 'Only in these columns does the line come to lie under the middle of the window. In the others it lies under a number below 0' + (s > 3 ? ', or under no window at all.' : ', and ReLU makes a 0 of that.') }),
          part('How many sums does the filter work out for one picture?', [[
            num('sums with a stride of 1', full * full, [[full, 'Stride 1: that is one row of the map. How many rows are there?'], [n * n, 'Stride 1: that is the number of dots. At how many places does the window lie?'], [2 * full, 'Stride 1: rows times columns.'], [full * full * 9, 'Stride 1: each place of the window gives one sum.']]),
            num('sums with a stride of ' + s, k * k, [[k, 'Stride ' + s + ': that is one row of the map. How many rows are there?'], [2 * k, 'Stride ' + s + ': rows times columns.'], [full * k, 'Stride ' + s + ': the window moves on by ' + s + ' dots when it goes down, too.'], [k * k * 9, 'Stride ' + s + ': each place of the window gives one sum.']])
          ]], { why: 'One sum for each place: ' + tied(full + ' × ' + full + ', and ' + k + ' × ' + k) + '. The longer step saves work, and it misses more icicles.' })
        ]
      };
    }
  });

  // ---------- question 6: from the map back to the filter and to the picture ----------
  var FOUR = {
    upright: bars([-1, 2, -1]), level: turned(bars([-1, 2, -1])),
    falling: [[2, -1, -1], [-1, 2, -1], [-1, -1, 2]], rising: [[-1, -1, 2], [-1, 2, -1], [2, -1, -1]]
  }, WAYS = Object.keys(FOUR), FINDS = { upright: 'upright', level: 'level', falling: 'slanting, down to the right', rising: 'slanting, up to the right' };
  function trail(way, k) { // the cells of a line: a row, a column, or a slanting line that is k cells off the middle
    return grid(5, 5, function (i, j) { return (way === 'upright' ? j === k : way === 'level' ? i === k : way === 'falling' ? j - i === k : i + j === 4 + k) ? 1 : 0; });
  }
  function sky(r, way) { // one trail, and a few single dots
    var p = trail(way, way === 'upright' || way === 'level' ? r.int(1, 3) : r.int(-1, 1)), free = flat(grid(5, 5, function (i, j) { return p[i][j] ? null : [i, j]; })).filter(Boolean);
    r.sample(free, r.int(2, 4)).forEach(function (q) { p[q[0]][q[1]] = 1; });
    return p;
  }
  kind('A4.3.9', {
    id: 'trails', q: 6, land: 2, form: 'Gostan', tag: 'from the map back to the picture', keeps: 'four filters to choose from', list: range(0, 60),
    make: function (r, item) {
      var mine = WAYS[item % 4], trick = Math.floor(item / 4) % 2 === 0;
      var it = until(function () {
        var letters = r.shuffle(WAYS.filter(function (w) { return w !== mine; })), other = r.pick(WAYS), p = sky(r, r.bool(0.5) ? mine : other), m = slide(p, FOUR[mine], 1), wrong = WAYS.filter(function (w) { return w !== mine; }), maps = wrong.map(function (w) { return slide(p, FOUR[w], 1); });
        letters.splice((item + Math.floor(item / 4)) % 4, 0, mine);
        if (maps.some(function (x) { return flat(x).filter(function (v, i) { return v !== flat(m)[i]; }).length < 4; })) return null;
        if (maps.some(function (x) { return x[0][0] === m[0][0]; }) !== trick) return null;           // one of the others agrees at the first place, in half of the questions
        var p2 = sky(r, r.pick(WAYS)), m2 = slide(p2, FOUR[mine], 1), gone = r.sample(flat(grid(5, 5, function (i, j) { return [i, j]; })), 2).sort(function (x, y) { return x[0] - y[0] || x[1] - y[1]; });
        if (!same(gone.map(function (q) { return p2[q[0]][q[1]]; }), [[1, 0], [0, 1], [1, 1], [0, 0], [0, 1], [1, 0]][Math.floor(item / 10)])) return null;
        if (same(p, p2)) return null;
        var clue = gone.map(function (q, n) { // a place of the window where only this dot is missing
          var o = gone[1 - n], all = flat(grid(3, 3, function (a, b) { var i = q[0] - a, j = q[1] - b, x = o[0] - a, y = o[1] - b, w = i >= 0 && i < 3 && j >= 0 && j < 3 ? FOUR[mine][i][j] : 0; return w && !(x >= 0 && x < 3 && y >= 0 && y < 3) ? [a, b, w] : null; })).filter(Boolean);
          return all.length ? r.pick(all) : null;
        });
        if (clue.some(function (x) { return !x; })) return null;
        return { letters: letters, p: p, m: m, p2: p2, m2: m2, gone: gone, clue: clue, mine: mine };
      });
      var LETTER = 'ABCD', nameOf = function (w) { return 'filter ' + LETTER[it.letters.indexOf(w)]; }, all = WAYS.slice().sort(function (a, b) { return it.letters.indexOf(a) - it.letters.indexOf(b); });
      var hole = it.p2.map(function (row, i) { return row.map(function (v, j) { return it.gone.some(function (q) { return q[0] === i && q[1] === j; }) ? null : v; }); });
      var miss = function (w) { // a place of the map where the other filter writes something else
        var x = slide(it.p, FOUR[w], 1), q = flat(grid(3, 3, function (a, b) { return x[a][b] !== it.m[a][b] ? [a, b, x[a][b]] : null; })).filter(Boolean)[0];
        return capital(nameOf(w)) + ' would write ' + nf(q[2]) + ' in row ' + (q[0] + 1) + ', column ' + (q[1] + 1) + ' of the map. What stands there?';
      };
      var dot = function (q, n) {
        var v = it.p2[q[0]][q[1]], c = it.clue[n], l = 'row ' + (q[0] + 1) + ', column ' + (q[1] + 1);
        return [pick(l, ['black', 'white'], v ? 'black' : 'white', [[v ? 'white' : 'black', capital(l) + ': take the window that fills row ' + (c[0] + 1) + ', column ' + (c[1] + 1) + ' of the map. What do its other dots add up to?']])];
      };
      var told = it.gone.map(function (q, n) {
        var c = it.clue[n], v = it.p2[q[0]][q[1]], rest = it.m2[c[0]][c[1]] - v * c[2];
        return 'Row ' + (q[0] + 1) + ', column ' + (q[1] + 1) + ': the window that fills row ' + (c[0] + 1) + ', column ' + (c[1] + 1) + ' of the map makes ' + nf(rest) + ' without this dot, and ' + nf(rest + c[2]) + ' if it is black. The map has ' + nf(it.m2[c[0]][c[1]]) + ', so the dot is ' + (v ? 'black' : 'white') + '.';
      }).join(' ');
      return {
        spec: { pic: it.p, map: it.m, filters: all.map(function (w) { return FOUR[w]; }), hole: hole, map2: it.m2 },
        stem: [
          P('A camera on a roof photographs the trails that planes leave in the sky. A black dot is a piece of a trail, or a small cloud.'),
          P('One of these four filters ran over the first picture with a stride of 1. Nobody wrote down which one.'),
          NN(all.map(function (w) { return W(FOUR[w], { names: { p: nameOf(w) }, sizes: false }); })),
          NN([W(it.p, { filter: FOUR[mine], hide: ['f'], look: 'both', names: { p: 'first picture', m: 'its map' } })]),
          P('The same filter ran over the second picture. Two of its dots cannot be read any more.'),
          NN([W(hole, { filter: FOUR[mine], map: it.m2, hide: ['f'], look: 'both', ask: it.gone.map(function (q) { return 'p.r' + (q[0] + 1) + 'c' + (q[1] + 1); }), write: 5.4, names: { p: 'second picture', m: 'its map' } })])
        ],
        parts: [
          part('Which filter made the two maps?', [[pick('it was', all.map(nameOf), nameOf(mine), WAYS.filter(function (w) { return w !== mine; }).map(function (w) { return [nameOf(w), miss(w)]; }))]], { why: 'Only ' + nameOf(mine) + ' gives all nine numbers of the first map.' }),
          part('Which lines does this filter find?', [[pick('lines that are', WAYS.map(function (w) { return FINDS[w]; }), FINDS[mine], WAYS.filter(function (w) { return w !== mine; }).map(function (w) { return [FINDS[w], 'Follow the three 2s of the filter with a finger. Which way do they run?']; }))]]),
          part('Look at the second picture and its map. Is each of the two dots black or white?', it.gone.map(dot), { why: told })
        ]
      };
    }
  });

  // ---------- question 7: one large filter, or several small ones ----------
  var CHAINS = [[3, 3], [3, 5], [5, 3], [3, 3, 3], [5, 5], [3, 3, 5], [5, 3, 3], [3, 5, 3], [3, 3, 3, 3], [7, 3], [3, 7], [5, 5, 3], [3, 5, 5], [7, 5], [3, 3, 3, 5]];
  var WORD = ['no', 'one', 'two', 'three', 'four'], PLACE = ['first', 'second', 'third', 'fourth'];
  function reach(chain) { return 1 + add(chain.map(function (f) { return f - 1; })); }        // the side of the square of dots that one number depends on
  function sized(f) { return f + ' by ' + f; }
  kind('A4.3.9', {
    id: 'jellyfish', q: 7, land: 3, form: 'Like that also can?', tag: 'two small filters for a large one', keeps: 'one photo, one job', list: range(0, 60),
    make: function (r, item) {
      var want = ['as many dots', 'fewer dots', 'more dots'][item % 3];
      var it = until(function () {
        var F = r.pick([5, 7, 9, 11]), chain = r.pick(CHAINS), R = reach(chain), N = [16, 20, 24, 28, 30, 32, 36, 40, 48, 50, 60, 64, 18][item % 13];
        return (R === F ? 'as many dots' : R < F ? 'fewer dots' : 'more dots') === want ? { F: F, chain: chain, R: R, N: N } : null;
      });
      var F = it.F, chain = it.chain, R = it.R, N = it.N, n = chain.length, squares = add(chain.map(function (f) { return f * f; })), A = F * F + 1, B = squares + n, last = chain[n - 1], sides = add(chain);
      var steps = []; chain.reduce(function (a, f) { steps.push(a + f - 1); return a + f - 1; }, 1);
      return {
        spec: { photo: N, one: F, chain: chain },
        stem: [
          P('Two students build an app that names jellyfish. Each has a plan for the filters that run over a photo of ' + N + ' by ' + N + ' dots.'),
          TABLE(['plan', 'its filters'], [['A', 'one filter of ' + sized(F)], ['B', WORD[n] + ' filters, one after the other: ' + chain.map(sized).join(', then ')]]),
          P('In plan B each filter runs over the map of the one before. Each filter has one bias as well, and the stride is always 1.')
        ],
        parts: [
          part('How many numbers does each plan have to learn?', [
            [num('plan A', A, [[F * F, 'Plan A: the filter has a bias as well.'], [F + 1, 'Plan A: how many weights are there in ' + F + ' rows of ' + F + '?'], [F, 'Plan A: how many weights are there in ' + F + ' rows of ' + F + '?'], [2 * F + 1, 'Plan A: how many weights are there in ' + F + ' rows of ' + F + '?'], [N * N, 'Plan A: that is the number of dots. The same filter runs over the whole photo.']])],
            [num('plan B', B, [[squares, 'Plan B: each filter has one bias as well.'], [squares + 1, 'Plan B: each of its filters has a bias.'], [chain[0] * chain[0] + 1, 'Plan B: how many filters does it take?'], [chain.reduce(function (a, f) { return a * f * f; }, 1) + 1, 'Plan B: each filter has weights of its own. They are added up, not multiplied.'], [sides + n, 'Plan B: how many weights are there in a filter of ' + sized(chain[0]) + '?'], [R * R + 1, 'Plan B: work out the weights of each filter by itself.']])]
          ], { why: tied('Plan A: ' + F + ' × ' + F + ' + 1 = ' + A + '. Plan B: ' + chain.map(function (f) { return '(' + f + ' × ' + f + ' + 1)'; }).join(' + ') + ' = ' + B + '.') }),
          part('On how many dots of the photo does one number of plan B’s last map depend? Is that fewer dots than for a number of plan A’s map, as many, or more?', [[
            num('dots, for plan B', R * R, [[last * last, 'The last window lies on numbers of the map before. On how many dots does all of that depend?'], [squares, 'The windows overlap. Count each dot once.'], [chain.reduce(function (a, f) { return a * f * f; }, 1), 'The windows overlap. Count each dot once.'], [R, 'That is one side of the square of dots.'], [sides * sides, 'Draw it on squared paper: windows side by side overlap.'], [N * N, 'One number sees only a small piece of the photo.'], [(R - 1) * (R - 1), 'Draw it on squared paper, and count the dots of one row.']]),
            pick('that is', ['fewer dots', 'as many dots', 'more dots'], want, ['fewer dots', 'as many dots', 'more dots'].filter(function (o) { return o !== want; }).map(function (o) { return [o, 'One number of plan A depends on ' + F + ' rows of ' + F + ' dots.']; }))
          ]], { why: 'One number of the first map depends on ' + sized(chain[0]) + ' dots. ' + chain.slice(1).map(function (f, i) { return 'A window of ' + sized(f) + ' on the ' + PLACE[i] + ' map adds ' + (f - 1) + ' to each side: ' + sized(steps[i + 1]) + '.'; }).join(' ') }),
          part('How many rows does the last map of each plan have? (It has as many columns.)', [[
            num('last map of plan A', N - F + 1, [[N - F, 'Plan A: count the first place as well.'], [N, 'Plan A: that is the photo. At how many places can the window lie in one row?'], [(N - F + 1) * (N - F + 1), 'Plan A: that is the whole map. How many rows has it?'], [Math.floor(N / F), 'Plan A: the window moves on by one dot, and not by its own width.']]),
            num('last map of plan B', N - R + 1, [[N - chain[0] + 1, 'Plan B: that is its first map. The next filter runs over it.'], [N - sides, 'Plan B: count the first place on each map as well.'], [N - R, 'Plan B: count the first place on each map as well.'], [N, 'Plan B: that is the photo. Each filter makes the map a little smaller.'], [(N - R + 1) * (N - R + 1), 'Plan B: that is the whole map. How many rows has it?']])
          ]], { why: tied('Plan A: ' + N + ' \u2212 ' + (F - 1) + ' = ' + (N - F + 1)) + '. Plan B, map by map: ' + steps.map(function (s) { return N - s + 1; }).join(', then ') + '.' })
        ]
      };
    }
  });

  // ---------- question 9: which window fits which data ----------
  var SQUARE = '3 by 3', STRIP = '1 row of 3', NONE = 'no window';
  // [what stands in the table, why the window fits]. A strip goes on with a stretch of it: [..., the stretch, how many numbers, what is easily typed in their place]
  var PICTURES = [
    ['An X-ray of a hand, one number for each dot', 'dots side by side belong to the same bone'],
    ['The warmth of a wall, one number for every square of 10 by 10 centimetres', 'neighbours in both directions lie on the same warm spot'],
    ['The rain on an island, one number for every square of 1 by 1 kilometre', 'the same cloud rains on neighbours in both directions'],
    ['The weight on a mat while somebody stands on it, 40 by 40 small scales', 'scales side by side carry the same foot'],
    ['The height of the ground in a valley, one number for every square of 5 by 5 metres', 'neighbours in both directions belong to the same slope'],
    ['A page of an old book, scanned in grey', 'dots side by side belong to the same letter'],
    ['A photo of the Moon, one number for each dot', 'dots side by side belong to the same crater'],
    ['The thickness of the ice on a lake, one number for every square metre', 'neighbours in both directions belong to the same thin place'],
    ['The light on a stage, one number for every square of 50 by 50 centimetres', 'neighbours in both directions lie in the same beam'],
    ['A photo of a slice of bread, 200 by 200 dots', 'dots side by side belong to the same hole']
  ], STRIPS = [
    ['The speed of a racing bike, one number a second', 'neighbours follow each other in time', 'one minute', 60, [[1, 'how many seconds are there in one minute?']]],
    ['The temperature in an oven, one number a minute', 'neighbours follow each other in time', 'one hour', 60, [[1, 'how many minutes are there in one hour?']]],
    ['The shaking of a bridge, 50 numbers a second', 'neighbours follow each other in time', 'two seconds', 100, [[50, 'that is one second only.'], [2, 'how many numbers come in each second?']]],
    ['The brightness of a star, one number an hour', 'neighbours follow each other in time', 'two days', 48, [[24, 'that is one day only.'], [2, 'how many numbers come in one day?']]],
    ['The level of a river, six numbers an hour', 'neighbours follow each other in time', 'one day', 144, [[6, 'that is one hour only.'], [24, 'how many numbers come in each hour?']]],
    ['How hard a runner’s foot presses on the ground, 100 numbers a second', 'neighbours follow each other in time', 'half a second', 50, [[100, 'that is a whole second.']]],
    ['How far the chest of a sleeper rises, 10 numbers a second', 'neighbours follow each other in time', 'five seconds', 50, [[10, 'that is one second only.'], [5, 'how many numbers come in each second?']]],
    ['The height of a kite, one number a second', 'neighbours follow each other in time', 'two minutes', 120, [[60, 'that is one minute only.'], [2, 'how many numbers come in one minute?']]],
    ['The air that is left in a diver’s bottle, one number a minute', 'neighbours follow each other in time', 'half an hour', 30, [[60, 'that is a whole hour.']]],
    ['The wind on a hill, four numbers an hour', 'neighbours follow each other in time', 'one day', 96, [[4, 'that is one hour only.'], [24, 'how many numbers come in each hour?']]]
  ], LISTS = [
    ['One row for each car: price, weight, seats, year', 'the columns could stand in any order'],
    ['One row for each hotel: rooms, price, year, distance from the sea', 'the columns could stand in any order'],
    ['One row for each film: minutes, year, number of actors, cost', 'the columns could stand in any order'],
    ['How many of each of 300 goods a customer bought, in the order of the alphabet', 'two goods side by side in the alphabet mostly have nothing to do with each other'],
    ['The temperature at noon in 40 cities, in the order of the alphabet', 'two cities side by side in the alphabet can lie far apart'],
    ['The height of each player of a team, in the order of their names', 'two names side by side say nothing about the heights'],
    ['One row for each guest of a survey: age, pets, shoe size, hours of sleep', 'the columns could stand in any order'],
    ['How much of each of 50 things is in a soup, in the order of the alphabet', 'two things side by side in the alphabet mostly have nothing to do with each other'],
    ['The times of 30 runners, in the order of the numbers on their shirts', 'the numbers on the shirts say nothing about the times'],
    ['One row for each mountain: height, first climb, snow days, huts', 'the columns could stand in any order']
  ];
  kind('A4.3.9', {
    id: 'windows', q: 9, land: 3, form: 'Can or not?', tag: 'five kinds of data', keeps: 'a filter adds up neighbours', list: range(0, 60),
    make: function (r, item) {
      var KINDS = [SQUARE, STRIP, NONE], FROM = { '3 by 3': PICTURES, '1 row of 3': STRIPS, 'no window': LISTS }, it = until(function () {
        var five = r.shuffle(KINDS.concat(KINDS[item % 3], r.pick(KINDS)).map(function (k) { return [k, r.pick(FROM[k])]; }));
        if (uniq(five.map(function (x) { return x[1][0]; })).length < 5) return null;
        var on = r.pick(range(0, 5).filter(function (i) { return five[i][0] === STRIP; })), N = five[on][1][3], f = r.pick([3, 5, 7, 9]), s = r.pick([1, 1, 2, 3]);
        return (N - f) % s === 0 ? { five: five, on: on, N: N, f: f, s: s } : null;
      });
      var d = it.five[it.on][1], N = it.N, f = it.f, s = it.s, n = (N - f) / s + 1;
      var HINT = { '3 by 3': 'which numbers stand side by side here, and in how many directions?', '1 row of 3': 'which numbers stand side by side here, and in how many directions?', 'no window': 'put the numbers into another order. Does the row still say the same?' };
      return {
        spec: { data: it.five.map(function (x) { return x[1][0]; }), on: it.on + 1, width: f, stride: s },
        stem: [
          P('A filter adds up numbers that stand side by side. That makes sense only if neighbours have something to do with each other. An engineer has five kinds of data.'),
          TABLE(['', 'the data'], it.five.map(function (x, i) { return [String(i + 1), x[1][0]]; }))
        ],
        parts: [
          part('Which window fits each of them? Choose “no window” if neighbours have nothing to do with each other.', [[0, 1], [2, 3], [4]].map(function (g) {
            return g.map(function (i) {
              var x = it.five[i];
              return pick('data ' + (i + 1), KINDS, x[0], KINDS.filter(function (o) { return o !== x[0]; }).map(function (o) { return [o, 'Data ' + (i + 1) + ': ' + HINT[x[0]]]; }));
            });
          }), { rule: 'One mark for data 1 and 2, one for data 3 and 4, one for data 5.', show: [TABLE(['', 'window', 'because'], it.five.map(function (x, i) { return [String(i + 1), x[0], x[1][1]]; }))] }),
          part('Take ' + d[2] + ' of data ' + (it.on + 1) + '. How many numbers are there? A filter of ' + f + ' numbers in one row runs over them with a stride of ' + s + '. How many numbers does the map have?', [
            [num('numbers in the data', N, d[4].map(function (w) { return [w[0], 'The data: ' + w[1]]; }))],
            [num('numbers in the map', n, [[n - 1, 'The map: count the first place as well.'], [N, 'The map: the window has to lie on the data with all its numbers.'], [N - f, 'The map: count the first place as well.'], s > 1 ? [N - f + 1, 'The map: the window moves on by ' + s + ' numbers at a time.'] : null, [Math.floor(N / f), 'The map: the window moves on by ' + (s === 1 ? 'one number' : s + ' numbers') + ', and not by its own width.'], s > 1 ? [Math.floor(N / s), 'The map: how far does the window move from its first place to its last one?'] : null])]
          ], { why: 'From its first place to its last one the window moves on by ' + tied(N + ' \u2212 ' + f + ' = ' + (N - f)) + ' numbers' + (s > 1 ? ', in ' + (N - f) / s + ' steps of ' + s : '') + '. With the first place that makes ' + n + '.' })
        ]
      };
    }
  });
});
