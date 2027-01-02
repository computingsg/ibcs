/* The fresh questions of unit A4.3.4, clustering. Only the page of this unit loads this script: see "Fresh questions" in
   site/README.md. This unit prints no program. tools/fresh/a4_0304.py answers each question again: the nearest centre by the line
   halfway between two centres, what is left inside by pairs of rows, the best groups by trying all of them, a lost row by trying
   every number, and the groups of neighbours by taking long gaps away. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, seq = K.seq, P = K.P, TABLE = K.TABLE, range = K.range, total = K.sum;
  K.listings('A4.3.4', {}, {});

  function until(f) { var tries = 0, x; do { x = f(); tries += 1; if (tries > 90000) throw new Error('no question after 90,000 tries'); } while (!x); return x; }
  function has(a, x) { return a.indexOf(x) >= 0; }
  function and(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function up(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function whole(x) { return Math.abs(x - Math.round(x)) < 1e-9; }
  function letter(i) { return 'ABCDEFGHJKLM'.charAt(i); }   // no I, which looks like 1
  function spot(c) { return '(' + c[0] + ', ' + c[1] + ')'; }
  function same(a, b) { return JSON.stringify(a) === JSON.stringify(b); }
  function DOTS(d, cap) { var it = { p: 'dots' }, key; for (key in d) it[key] = d[key]; it.cap = cap; return { t: 'ml', items: [it] }; }
  var SIGNS = ['one', 'two', 'three'], MORE = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];

  // ---------- rows, centres and rounds ----------
  function far(a, b) { return total(a.map(function (x, i) { return (x - b[i]) * (x - b[i]); })); }   // the distance squared, for one column or more
  function mean(rows) { return rows[0].map(function (x, i) { return total(rows.map(function (p) { return p[i]; })) / rows.length; }); }
  function nearest(p, centres) {                                  // the number of the nearest centre, or -1 for a tie
    var ds = centres.map(function (c) { return far(p, c); }), least = Math.min.apply(null, ds), at = ds.filter(function (d) { return d < least + 1e-9; });
    return at.length > 1 ? -1 : ds.indexOf(least);
  }
  function members(who, g) { return range(0, who.length).filter(function (i) { return who[i] === g; }); }
  function once(rows, centres) {                                  // one round: who joins which centre, and where the centres go. null for a tie or an empty group
    var who = rows.map(function (p) { return nearest(p, centres); });
    if (has(who, -1) || centres.some(function (c, g) { return !has(who, g); })) return null;
    return { who: who, next: centres.map(function (c, g) { return mean(members(who, g).map(function (i) { return rows[i]; })); }) };
  }
  function atRest(rows, centres) {                                // round after round, until nobody changes the group
    var last = null, rounds = 0, r;
    for (;;) {
      r = once(rows, centres);
      if (!r) return null;
      if (last && same(r.who, last.who)) return { who: last.who, next: last.next, rounds: rounds };
      last = r; centres = r.next; rounds += 1;
    }
  }
  function inside(rows, who, g) { var m = members(who, g).map(function (i) { return rows[i]; }), c = mean(m); return total(m.map(function (p) { return far(p, c); })); }
  function order(who) { var seen = []; return who.map(function (g) { if (!has(seen, g)) seen.push(g); return seen.indexOf(g); }); }   // the same groups, numbered as they come
  function sameGroups(a, b) { return same(order(a), order(b)); }
  function names(list) { return list.map(letter); }
  // the letters of a group, in any order. wrong: [[letters, hint], ...]
  function group(label, right, wrong) {
    var lead = up(label) + ': ', f = seq(label, right, wrong.map(function (w) { return w && [w[0], lead + w[1]]; }).concat(right.length > 1 ? [[[right.join('')], lead + 'type a space or a comma between the letters.']] : []));
    f.set = true;
    return f;
  }
  function toggled(list, x) { return (has(list, x) ? list.filter(function (y) { return y !== x; }) : list.concat(x)).slice().sort(); }
  // the distance squared from a row to a centre, and what people write in its place
  function square(label, p, c, other, more) {
    var x = Math.abs(p[0] - c[0]), y = Math.abs(p[1] - c[1]), lead = up(label) + ': ', both = lead + 'both columns count.';
    return num(label, far(p, c), (more || []).map(function (w) { return w && [w[0], lead + w[1]]; }).concat([
      other && [far(p, other), lead + 'that is the distance to the other centre.'],
      [x + y, lead + 'square each of the two differences first, and then add.'], [(x + y) * (x + y), lead + 'square each of the two differences first, and then add.'],
      x && y && [x * x, both], x && y && [y * y, both], [Math.abs(x * x - y * y), lead + 'a square is never below zero. Add the two squares.']
    ]));
  }
  function squares(p, c) { var x = Math.abs(p[0] - c[0]), y = Math.abs(p[1] - c[1]); return x + '² + ' + y + '² = ' + (x * x + y * y); }
  // a number of a centre: the mean of one column. vals: that column of its group. more: [[value, hint], ...]
  function middle(label, vals, more) {
    var lead = up(label) + ': ', s = total(vals), lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals);
    return num(label, s / vals.length, [[s, lead + 'that is the sum. Divide it by the number of rows in the group.']].concat((more || []).map(function (w) { return w && [w[0], lead + w[1]]; })).concat([
      [(lo + hi) / 2, lead + 'that is the middle between the smallest and the largest. Take the mean of all rows in the group.']
    ]).filter(function (w) { return w && whole(w[0] * 2); }));
  }
  function column(rows, list, i) { return list.map(function (j) { return rows[j][i]; }); }
  function meanSum(vals) { return total(vals) + ' ÷ ' + vals.length + ' = ' + total(vals) / vals.length; }
  // a field around these rows, with a line of the grid for every whole number
  function field(rows, xname, yname) {
    var side = function (i) { var v = rows.map(function (p) { return p[i]; }); return [Math.max(0, Math.min.apply(null, v) - 1), Math.max.apply(null, v) + 1]; }, a = side(0), b = side(1);
    return { x: { name: xname, from: a[0], to: a[1] }, y: { name: yname, from: b[0], to: b[1] }, unit: Math.min(7, Math.floor(570 / (a[1] - a[0])) / 10, Math.floor(800 / (b[1] - b[0])) / 10), key: false };
  }

  // A dot that stands on a centre needs its letter at a side that is free, and every centre a free corner for its number. Lengths are in
  // millimetres, as in site/learning.js. Gives back the side for each such dot, or null when the picture would be too crowded
  function sides(rows, centres, from, unit) {
    var full = [], out = {}, ok = true, free = function (x, y, w, h, but) { return full.every(function (f) { return f[4] === but || Math.abs(f[0] - x) >= f[2] + w || Math.abs(f[1] - y) >= f[3] + h; }); };
    rows.forEach(function (p, i) { full.push([p[0] * unit, p[1] * unit, 1.5, 1.5, 'dot' + i]); });
    centres.forEach(function (c, g) {
      full.push([c[0] * unit, c[1] * unit, 2.25, 2.25, 'centre' + g]);
      if (from) range(1, 9).forEach(function (k) { full.push([(c[0] + (from[g][0] - c[0]) * k / 8) * unit, (c[1] + (from[g][1] - c[1]) * k / 8) * unit, 0.3, 0.3, 'way' + g]); });
    });
    centres.forEach(function (c, g) {
      var at = [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(function (s) { return [c[0] * unit + s[0] * 2.95, c[1] * unit + s[1] * 2.95]; }).filter(function (q) { return free(q[0], q[1], 1.5, 1.5, 'centre' + g); })[0];
      if (!at) ok = false; else full.push([at[0], at[1], 1.95, 1.5, 'name']);
    });
    rows.forEach(function (p, i) {
      if (!centres.some(function (c) { return same(c, p); })) return;
      var s = [[1.7, 0], [-1.7, 0], [0, 1.7], [0, -1.7]].filter(function (s) { return free(p[0] * unit + s[0] * 2.4, p[1] * unit + s[1] * 2.15, 1.2, 1.2); })[0];
      if (!s) { ok = false; return; }
      out[i] = s; full.push([p[0] * unit + s[0] * 2.4, p[1] * unit + s[1] * 2.15, 1.7, 1.2, 'letter']);
    });
    return ok ? out : null;
  }
  function dotted(rows, who, at) { return rows.map(function (p, i) { var d = { at: p, no: letter(i), is: who ? SIGNS[who[i]] : 'dot' }; if (at && at[i]) d.side = at[i]; return d; }); }
  function shown(rows, who, centres, from, frame, cap) {
    return DOTS(Object.assign({}, frame, { dots: dotted(rows, who, sides(rows, centres, from, frame.unit)), centres: centres.map(function (c, g) { var k = { at: c, name: g + 1 }; if (from) k.path = [from[g]]; return k; }) }), cap);
  }

  // ---------- question 1: one round from two first places, and a look at the next one ----------
  kind('A4.3.4', {
    id: 'round', q: 1, land: 1, form: 'Trace', tag: 'the first places of the centres', keeps: 'two centres, one round and a look at the next', list: range(0, 60),
    make: function (r, item) {
      var goesOn = item % 2 === 0, apart = item % 3 !== 2, n = 6 + Math.floor(item / 4) % 2;   // goesOn: one cone changes its group in round 2. apart: the two lost rows join different centres
      var it = until(function () {
        var rows = range(0, n).map(function () { var wide = r.int(2, 8); return [wide + r.int(1, 8), wide]; });
        if (range(0, n).some(function (i) { return range(0, i).some(function (j) { return same(rows[i], rows[j]); }); })) return null;
        var start = r.sample(range(0, n), 2), first = once(rows, start.map(function (i) { return rows[i]; }));
        if (!first || first.next.some(function (c) { return !whole(c[0]) || !whole(c[1]); }) || [0, 1].some(function (g) { return members(first.who, g).length < 2; })) return null;
        if (first.next.some(function (c, g) { return same(c, rows[start[g]]); })) return null;       // both centres move
        var then = once(rows, first.next);
        if (!then) return null;
        var moved = range(0, n).filter(function (i) { return then.who[i] !== first.who[i]; });
        if (goesOn ? moved.length !== 1 : moved.length !== 0) return null;
        var close = function (i) { return Math.abs(far(rows[i], first.next[0]) - far(rows[i], first.next[1])); }, free = range(0, n).filter(function (i) { return !has(start, i); });
        var x = goesOn ? moved[0] : free.slice().sort(function (a, b) { return close(a) - close(b); })[0];
        var left = free.filter(function (i) { return i !== x; });
        if (left.length < 2 || close(x) < 2 || [0, 1].some(function (g) { return far(rows[x], first.next[g]) > 150; })) return null;
        var lost = r.sample(left, 2).sort();
        if (!sides(rows, first.next, start.map(function (i) { return rows[i]; }), field(rows).unit)) return null;
        if ((first.who[lost[0]] !== first.who[lost[1]]) !== apart) return null;
        return { rows: rows, start: start, who: first.who, next: first.next, x: x, then: then.who[x], lost: lost };
      });
      var at = it.start.map(function (i) { return it.rows[i]; }), C = ['centre 1', 'centre 2'], X = letter(it.x);
      var lost = function (i) {
        var L = letter(i);
        return [square(L + ', to centre 1', it.rows[i], at[0], at[1]), square(L + ', to centre 2', it.rows[i], at[1], at[0]), pick(L + ' joins', C, C[it.who[i]], [[C[1 - it.who[i]], L + ' joins: the smaller of its two numbers wins.']])];
      };
      var goes = function (g) {
        var m = members(it.who, g), others = m.filter(function (i) { return i !== it.start[g]; });
        return ['long', 'wide'].map(function (w, i) {
          return middle(C[g] + ', ' + w, column(it.rows, m, i), [[at[g][i], 'there it stood at first. Where is the mean of its cones?'], [total(column(it.rows, others, i)) / others.length, 'cone ' + letter(it.start[g]) + ' counts, too.'], [it.next[1 - g][i], 'these are the cones of the other centre.']]);
        });
      };
      var old = 'that is the distance to the first place of this centre. The centres have moved.';
      return {
        spec: { rows: it.rows, start: it.start, lost: it.lost, x: it.x },
        stem: [
          P('Somebody has picked up ' + MORE[n] + ' pine cones in a forest and measured how long and how wide they are, in cm. Two centres look for their cones. **They start on cones ' + letter(it.start[0]) + ' and ' + letter(it.start[1]) + '.** Every cone joins the nearest centre.'),
          TABLE(['cone', 'long', 'wide', 'to 1', 'to 2', 'joins'], it.rows.map(function (p, i) { return [letter(i), p[0], p[1]].concat(has(it.lost, i) ? ['?', '?', '?'] : [far(p, at[0]), far(p, at[1]), it.who[i] + 1]).map(String); }), 'Round 1. “To 1” and “to 2” are the distances squared to the centres 1 and 2')
        ],
        parts: [
          part('Work out the rows of cones ' + letter(it.lost[0]) + ' and ' + letter(it.lost[1]) + '.', it.lost.map(lost), { why: it.lost.map(function (i) { return letter(i) + ': ' + squares(it.rows[i], at[0]) + ' and ' + squares(it.rows[i], at[1]) + '.'; }).join(' ') }),
          part('Now each centre moves to the mean of its cones. Where do the two centres stand?', [goes(0), goes(1)], {
            why: [0, 1].map(function (g) { var m = members(it.who, g); return up(C[g]) + ' has ' + and(names(m)) + ': ' + meanSum(column(it.rows, m, 0)) + ' and ' + meanSum(column(it.rows, m, 1)) + '.'; }).join(' '),
            show: [shown(it.rows, it.who, it.next, at, field(it.rows, 'long', 'wide'), 'After round 1. Dotted: the way of each centre')]
          }),
          part('In round 2 every cone looks again. How far is it now from cone ' + X + ' to each centre, squared? And which centre does it join?', [[
            square('to centre 1', it.rows[it.x], it.next[0], it.next[1], [[far(it.rows[it.x], at[0]), old]]), square('to centre 2', it.rows[it.x], it.next[1], it.next[0], [[far(it.rows[it.x], at[1]), old]]),
            pick(X + ' joins', C, C[it.then], [[C[1 - it.then], X + ' joins: take the two numbers of round 2, and not those of round 1.']])
          ]], { why: squares(it.rows[it.x], it.next[0]) + ' and ' + squares(it.rows[it.x], it.next[1]) + '. ' + (goesOn ? 'In round 1 it was with ' + C[it.who[it.x]] + ', so the rounds go on.' : 'It stays where it was, and so do all the others. The centres rest.') })
        ]
      };
    }
  });

  // ---------- question 3: three centres, and the curve of what is left inside ----------
  var ALL7 = null;   // every way to put seven rows into groups
  function everyWay(n) {
    if (ALL7) return ALL7;
    var out = [[]];
    range(0, n).forEach(function () { out = [].concat.apply([], out.map(function (w) { return range(0, (w.length ? Math.max.apply(null, w) + 1 : 0) + 1).map(function (g) { return w.concat(g); }); })); });
    return (ALL7 = out);
  }
  function leastInside(rows) {                                    // for one group, two groups and so on: the least that can be left inside
    var best = [], sums = {};
    everyWay(rows.length).forEach(function (who) {
      var bits = [], k, s = 0;
      who.forEach(function (g, i) { bits[g] = (bits[g] || 0) + (1 << i); }); k = bits.length;
      bits.forEach(function (b) {
        if (sums[b] == null) { var m = rows.filter(function (p, i) { return b >> i & 1; }), c = mean(m); sums[b] = total(m.map(function (p) { return far(p, c); })); }
        s += sums[b];
      });
      if (best[k] == null || s < best[k]) best[k] = s;
    });
    return best.slice(1);
  }
  // Sixty tables, found by a search: sticks and width of the seven fans, the three fans on which the centres start, and the group that is
  // asked for. The centres rest after one round, all of them on whole numbers, and the curve has one clear bend
  var FANS = [
    [[22,28,12,21,11,18,22,32,13,21,18,32,20,34],[1,5,6],1], [[17,22,20,19,12,20,20,32,8,20,12,28,17,19],[1,2,5],0], [[17,22,20,18,11,31,18,16,9,31,10,28,15,18],[1,5,6],1],
    [[12,31,10,31,11,19,8,28,18,34,18,30,13,21],[2,3,5],1], [[18,17,22,33,18,33,16,19,18,32,14,18,18,28],[0,2,4],2], [[14,19,19,30,16,34,23,21,21,23,10,21,19,32],[0,3,6],2],
    [[23,17,14,18,20,17,22,24,10,28,22,28,23,20],[1,3,6],1], [[17,31,19,33,23,31,21,33,11,22,13,19,12,19],[0,2,6],0], [[8,30,10,28,12,18,19,29,19,30,16,31,12,26],[1,4,6],0],
    [[20,24,8,28,17,34,18,31,19,31,18,22,16,26],[0,3,6],2], [[21,23,14,32,10,24,10,32,12,26,19,25,8,22],[2,4,5],1], [[15,32,8,21,20,31,9,18,17,28,7,21,18,33],[2,3,4],0],
    [[11,20,8,27,13,22,20,22,12,29,12,18,20,18],[1,2,3],2], [[19,31,13,19,14,22,7,27,17,29,15,19,9,25],[2,3,4],2], [[10,24,10,20,18,22,20,17,22,21,13,31,11,33],[1,3,6],2],
    [[14,18,18,18,8,25,12,23,15,31,18,30,15,29],[1,2,6],1], [[8,16,13,29,7,17,19,21,9,21,17,19,11,31],[2,5,6],0], [[12,30,14,28,17,30,21,21,13,32,23,19,22,17],[0,3,4],1],
    [[8,19,12,21,21,31,12,17,21,29,8,17,18,30],[0,5,6],0], [[23,30,16,18,13,19,13,17,16,31,20,29,21,32],[3,5,6],0], [[11,23,17,18,18,16,19,30,9,25,19,20,21,26],[3,4,5],0],
    [[22,32,15,25,18,17,16,28,15,18,11,25,15,19],[1,3,6],0], [[14,20,21,17,10,30,19,17,10,22,12,18,20,20],[3,4,5],0], [[12,17,19,19,10,19,12,26,14,18,21,17,22,28],[2,3,5],0],
    [[11,34,18,32,10,31,9,31,14,22,20,34,16,30],[0,1,6],1], [[10,33,19,17,7,30,16,22,17,19,7,33,18,24],[2,3,4],2], [[21,16,18,30,16,26,18,20,21,18,10,22,20,28],[2,3,6],0],
    [[17,24,8,20,15,23,10,31,16,25,12,31,8,28],[3,4,6],2], [[20,31,11,21,19,30,9,19,11,25,21,35,9,23],[2,3,4],0], [[8,32,17,22,16,28,16,32,8,23,8,25,15,22],[0,4,6],1],
    [[22,32,24,22,15,25,14,30,20,22,14,34,13,23],[0,1,6],2], [[20,30,8,30,19,19,9,22,17,17,7,19,8,19],[1,3,4],0], [[20,18,15,27,12,32,22,17,24,19,12,28,13,25],[0,1,5],1],
    [[7,27,20,26,7,18,16,18,8,22,9,29,9,20],[0,1,2],2], [[17,26,14,21,10,22,7,31,12,23,19,30,9,29],[0,2,6],0], [[12,24,11,28,13,19,13,26,21,25,11,17,19,23],[1,5,6],0],
    [[12,24,24,22,23,32,20,33,22,24,20,26,23,31],[3,4,5],2], [[21,26,19,29,22,18,10,30,14,30,20,29,12,20],[1,3,6],2], [[21,32,19,28,15,32,12,16,17,30,10,20,8,18],[0,2,6],2],
    [[12,18,19,22,16,18,8,31,17,20,9,34,7,31],[0,1,5],0], [[20,19,22,34,9,29,22,30,15,23,19,18,11,27],[1,2,4],0], [[12,21,17,23,7,30,8,19,8,26,9,28,19,25],[1,3,5],0],
    [[19,28,18,22,11,31,20,31,22,18,9,33,21,31],[0,1,2],1], [[20,30,11,19,10,28,11,26,9,24,9,17,18,20],[4,5,6],2], [[15,32,13,28,17,30,10,17,17,28,10,16,10,21],[0,1,5],1],
    [[23,33,12,24,10,21,20,33,23,30,14,19,14,22],[0,1,2],1], [[7,32,8,31,15,19,18,17,16,19,13,17,9,27],[1,3,5],1], [[19,25,9,29,16,34,11,27,18,32,21,23,20,30],[0,2,3],0],
    [[17,23,16,17,23,29,15,21,22,32,21,29,14,19],[0,1,5],0], [[15,29,19,20,21,22,9,20,17,31,11,24,20,18],[2,4,5],2], [[18,22,14,19,13,31,16,20,10,32,13,33,12,21],[1,3,5],0],
    [[23,17,19,25,21,19,17,27,11,18,11,21,14,21],[1,2,5],1], [[20,28,23,16,10,22,12,32,21,20,19,25,21,25],[2,4,6],0], [[10,17,21,30,15,31,17,29,12,19,8,18,19,32],[3,4,6],0],
    [[15,33,21,31,19,33,9,20,13,22,17,31,8,18],[2,3,5],0], [[12,27,18,26,9,29,10,18,18,30,20,20,9,28],[2,4,5],2], [[10,28,21,28,10,18,22,22,20,23,23,32,18,21],[0,4,5],2],
    [[15,16,11,29,22,25,17,20,21,30,13,27,23,29],[1,3,4],1], [[14,32,19,28,21,26,10,32,8,22,20,30,12,22],[0,2,4],2], [[10,18,15,25,13,33,7,22,11,31,7,20,17,23],[0,1,2],2]
  ];
  kind('A4.3.4', {
    id: 'three', q: 3, land: 2, form: 'Zhng it', tag: 'the number of groups', keeps: 'seven rows and the two steps', list: FANS,
    make: function (r, item) {
      var rows = range(0, 7).map(function (i) { return item[0].slice(2 * i, 2 * i + 2); }), one = once(rows, item[1].map(function (i) { return rows[i]; }));
      var it = { rows: rows, start: item[1], last: item[2], who: one.who, next: one.next, parts: [0, 1, 2].map(function (g) { return inside(rows, one.who, g); }), v: leastInside(rows) };
      it.all = total(it.parts);
      // bend: the number of groups after which the curve falls by little. best: nobody can make three groups that leave less inside
      var bend = range(2, 6).filter(function (k) { return it.v[k - 2] - it.v[k - 1] >= 5 * (it.v[k - 1] - it.v[k]); })[0], best = it.all - it.v[2] < 1e-9;
      var at = it.start.map(function (i) { return it.rows[i]; }), own = [0, 1, 2].map(function (g) { return names(members(it.who, g)); });
      var lists = it.start.map(function (s, g) {
        var L = letter(s), second = range(0, 7).filter(function (i) { return it.who[i] !== g && !has(it.start, i); }).sort(function (a, b) { return far(it.rows[a], at[g]) - far(it.rows[b], at[g]); })[0];
        return group('with ' + L, own[g], [
          own[g].length > 1 && [own[g].filter(function (x) { return x !== L; }), L + ' itself belongs there, too.'], own[g].length > 1 && [[L], 'another fan is nearer to ' + L + ' than to the two other centres.'],
          [toggled(own[g], letter(second)), letter(second) + ' has another centre that is nearer. Compare its three distances.']
        ]);
      });
      var rest = [0, 1, 2].filter(function (g) { return g !== it.last; }), m = members(it.who, it.last), c = it.next[it.last], given = total(rest.map(function (g) { return it.parts[g]; })), bendAt = bend;
      var steps = function (list, centre) { return list.map(function (i) { return Math.abs(it.rows[i][0] - centre[0]) + Math.abs(it.rows[i][1] - centre[1]); }); };
      var curve = it.v.map(function (x) { return Math.round(x * 10) / 10; }), top = [60, 80, 100, 120, 160, 200, 240, 300, 400, 500].filter(function (t) { return t >= it.v[0]; })[0];
      var fall = function (a) { return curve[a - 1] + ' to ' + curve[a]; };
      return {
        spec: { rows: it.rows, start: it.start, last: it.last },
        stem: [
          P('A museum has seven folding fans. It counts the sticks of each fan and measures how wide it opens, in cm. **Three centres start on fans ' + and(names(it.start)) + '.** Every fan joins the nearest centre, and each centre moves to the mean of its fans. After one round nothing changes any more.'),
          TABLE(['fan', 'sticks', 'wide'], it.rows.map(function (p, i) { return [letter(i), String(p[0]), String(p[1])]; })),
          { t: 'ml', items: [{ p: 'curves', x: { name: 'number of groups', at: range(1, 8) }, y: { name: 'left inside', from: 0, to: top, step: top / 4 }, lines: [{ name: null, at: curve }], values: true, w: 74, cap: 'The least that can be left inside, for each number of groups' }] },
          P('**Left inside** is the sum of the distances squared from all fans to the centre of their own group. The curve comes from a program that has tried every way to make the groups.')
        ],
        parts: [
          part('Which fans join which centre?', [[lists[0], lists[1]], [lists[2]]], { why: range(0, 7).filter(function (i) { return !has(it.start, i); }).map(function (i) { return letter(i) + ' is ' + and(at.map(function (a) { return far(it.rows[i], a); })) + ' from ' + and(names(it.start)) + '.'; }).join(' ') }),
          part('The centres have moved. The groups of ' + and(rest.map(function (g) { return letter(it.start[g]); })) + ' leave ' + and(rest.map(function (g) { return it.parts[g]; })) + ' inside. What does the group of ' + letter(it.start[it.last]) + ' leave inside? And all three together?', [[
            num('the group of ' + letter(it.start[it.last]), it.parts[it.last], [
              [total(m.map(function (i) { return far(it.rows[i], at[it.last]); })), 'The group of ' + letter(it.start[it.last]) + ': measure to the place where the centre stands now, and not to fan ' + letter(it.start[it.last]) + '.'],
              [total(steps(m, c)), 'The group of ' + letter(it.start[it.last]) + ': square each difference before you add.'], whole(it.parts[it.last] / m.length * 2) && [it.parts[it.last] / m.length, 'The group of ' + letter(it.start[it.last]) + ': the sum, and not the mean.']]),
            num('all three', it.all, [[given, 'All three: one group is still missing.'], whole(it.all / 3) && [it.all / 3, 'All three: add them up, and do not divide.'], whole(it.all / 7) && [it.all / 7, 'All three: add them up, and do not divide.']])
          ]], {
            why: 'The centre of ' + and(names(m)) + ' stands at ' + spot(c) + ': ' + m.map(function (i) { return far(it.rows[i], c); }).join(' + ') + ' = ' + it.parts[it.last] + '.',
            show: [shown(it.rows, it.who, it.next, null, field(it.rows, 'sticks', 'wide'), 'The three groups and their centres')]
          }),
          part('Now look at the curve. Does another way to make three groups leave less inside than yours? And at which number of groups does the curve bend, so that one more group takes away only a little?', [
            [pick('another way leaves less', ['yes', 'no'], best ? 'no' : 'yes', [[best ? 'yes' : 'no', 'Another way leaves less: compare your sum with the curve at 3. Centres can come to rest in more than one place.']])],
            [num('the bend is at', bendAt, range(1, 7).filter(function (k) { return k !== bendAt; }).map(function (k) {
              return [k, 'The bend: ' + (k < bendAt ? 'after ' + k + ' the curve still falls a lot, from ' + fall(k) + '. Where does that stop?' : 'there the curve is nearly flat already. At which number does that begin?')];
            }))]
          ], { why: (best ? 'At 3 the curve shows your own sum, so nobody can do better.' : 'At 3 the curve shows ' + curve[2] + ', which is less than ' + it.all + '. Another start would end there.') + ' The curve falls from ' + fall(bendAt - 1) + ', and then only from ' + fall(bendAt) + '.' }),
          part('“Take seven groups!” somebody says. How much is then left inside, and what does this tell you about the fans?', [[
            num('left inside', 0, [[curve[5], 'Left inside: that is what six groups leave.'], [1, 'Left inside: how far is a fan from its centre, if the group has no other fan?'], [7, 'Left inside: how far is a fan from its centre, if the group has no other fan?']]),
            pick('it tells you', ['which fans are alike', 'nothing, because every fan is alone', 'that seven is the best number'], 'nothing, because every fan is alone', [
              ['which fans are alike', 'It tells you: what does a group of one fan show?'], ['that seven is the best number', 'It tells you: every further group leaves less inside. Is that enough to call it better?']])
          ]])
        ]
      };
    }
  });

  // ---------- question 4: the program stops after one round ----------
  var SEEN = ['all looks right', 'the fault shows'];
  kind('A4.3.4', {
    id: 'stops', q: 4, land: 2, form: 'Sabo', tag: 'the last line is gone', keeps: 'two centres, one column of numbers', bug: true, list: range(0, 60),
    make: function (r, item) {
      var n = 6 + item % 2, hidden = 1 + item % 3, close = Math.floor(item / 3) % 2;   // hidden: so many of the four tests hide the fault. close: the first start stands on two neighbours
      var it = until(function () {
        var low = r.int(2, 4), a = [low], gap = r.int(4, 8), cut = r.int(2, n - 2);
        range(1, n).forEach(function (i) { a.push(a[i - 1] + (i === cut ? gap : r.int(1, 3))); });
        if (a[n - 1] > 26) return null;
        var rows = a.map(function (x) { return [x]; }), good = atRest(rows, [rows[0], rows[n - 1]]);
        if (!good) return null;
        var starts = [];
        range(0, n).forEach(function (i) { range(i + 1, n).forEach(function (j) {
          var one = once(rows, [rows[i], rows[j]]), end = one && atRest(rows, [rows[i], rows[j]]);
          starts.push({ two: [i, j], one: one, end: end, fits: !!end && sameGroups(end.who, good.who), hides: !!end && same(end.who, one.who) });
        }); });
        var fine = starts.filter(function (s) { return s.fits; }), shows = fine.filter(function (s) { return !s.hides; }), hides = fine.filter(function (s) { return s.hides; });
        var first = shows.filter(function (s) { return s.end.rounds > 1 && (close ? s.two[1] === s.two[0] + 1 : s.two[1] > s.two[0] + 1); });
        if (!first.length || hides.length < hidden) return null;
        first = r.pick(first);
        shows = shows.filter(function (s) { return s !== first; });
        if (shows.length < 4 - hidden) return null;
        return { a: a, rows: rows, good: good, first: first, tests: r.shuffle(r.sample(hides, hidden).concat(r.sample(shows, 4 - hidden))) };
      });
      var two = it.first.two, L = two.map(letter), print = [0, 1].map(function (g) { return names(members(it.first.one.who, g)); }), end = [0, 1].map(function (g) { return names(members(it.first.end.who, g)); });
      var lines = ['1  every deer joins the nearest centre', '2  every centre moves to the mean of its deer'];
      var edge = function (s) { return (it.a[s.two[0]] + it.a[s.two[1]]) / 2; };
      var test = function (s) {
        var t = and(names(s.two)), right = s.hides ? SEEN[0] : SEEN[1];
        return pick('start on ' + t, SEEN, right, [[s.hides ? SEEN[1] : SEEN[0], 'Start on ' + t + ': where is the middle between the two? Which groups does one round make, and are they those of part 2?']]);
      };
      var tests = it.tests.map(test);
      return {
        spec: { points: it.a, first: two, tests: it.tests.map(function (s) { return s.two; }) },
        stem: [
          P('Deer carry antlers on their heads, and the antlers have points. A park has counted the points of ' + MORE[n] + ' deer, and a program makes two groups of them.'),
          TABLE(['deer'].concat(names(range(0, n))), [['points'].concat(it.a.map(String))]),
          P('The program has lost its last line, “3 do this again until nothing changes”. Two lines are left, and then it prints the groups:'),
          { t: 'code', lang: 'text', lines: lines }
        ],
        parts: [
          part('It starts on ' + L[0] + ' and ' + L[1] + '. Which two groups does it print?', [[0, 1].map(function (g) {
            return group('the group of ' + L[g], print[g], [[end[g], 'so it would be at the end. How many rounds does this program run?'], print[g].length > 1 && [print[g].filter(function (x) { return x !== L[g]; }), L[g] + ' itself belongs there, too.']]);
          })], { why: 'The middle between ' + it.a[two[0]] + ' and ' + it.a[two[1]] + ' is ' + edge(it.first) + '. What is smaller joins the first centre.' }),
          part('With its last line it would go on until nothing changes. Which two groups would it print then?', [[0, 1].map(function (g) {
            return group('the group of ' + letter(g ? n - 1 : 0), end[g], [[print[g], 'that is round 1. Move both centres, and let every deer look again.']]);
          })], { why: 'After round 1 the centres stand at ' + and(it.first.one.next.map(function (c) { return String(Math.round(c[0] * 10) / 10); })) + '. After ' + MORE[it.first.end.rounds] + ' rounds they rest at ' + and(it.first.end.next.map(function (c) { return String(Math.round(c[0] * 10) / 10); })) + '.' }),
          part('Somebody tests the program without its last line from four other starts. In which tests does the fault show?', [[tests[0], tests[1]], [tests[2], tests[3]]], {
            why: 'One round is enough when the middle between the two first places lies in the gap between ' + it.a[members(it.good.who, 0).length - 1] + ' and ' + it.a[members(it.good.who, 0).length] + '. ' + it.tests.map(function (s) { return and(names(s.two)) + ': ' + edge(s) + '.'; }).join(' ') + ' One test that looks right does not show that the program is right.'
          })
        ]
      };
    }
  });

  // ---------- question 5: one more row, far away ----------
  kind('A4.3.4', {
    id: 'far', q: 5, land: 2, form: 'Predict', tag: 'one more, far away', keeps: 'two centres, two steps', list: range(0, 60),
    make: function (r, item) {
      var what = ['alone', 'some', 'alone', 'stays'][item % 4];   // what the far row does: it gets a group for itself, it loses some of its new friends, or nothing else moves
      var it = until(function () {
        var sizes = r.pick([[3, 3], [4, 3], [3, 4], [4, 2], [2, 4], [3, 2]]), c = [[r.int(4, 9), r.int(3, 9)], [r.int(7, 18), r.int(3, 9)]], rows = [], n = sizes[0] + sizes[1], who = [];
        if (far(c[0], c[1]) < 20 || far(c[0], c[1]) > 130) return null;
        [0, 1].forEach(function (g) {
          var s = [0, 0], list = range(1, sizes[g]).map(function () { var o = [r.int(-2, 2), r.int(-2, 2)]; s[0] -= o[0]; s[1] -= o[1]; return o; }).concat([s]);
          list.forEach(function (o) { rows.push([c[g][0] + o[0], c[g][1] + o[1]]); who.push(g); });
        });
        if (rows.some(function (p, i) { return p[0] < 1 || p[1] < 1 || range(0, i).some(function (j) { return same(p, rows[j]); }); })) return null;
        var rest = once(rows, c);
        if (!rest || !same(rest.who, who)) return null;
        var giant = [r.int(28, 95), r.int(4, 14)], all = rows.concat([giant]), one = once(all, c);
        if (!one || one.who[n] !== 1 || !whole(one.next[1][0]) || !whole(one.next[1][1]) || !same(one.who.slice(0, n), who)) return null;
        var end = atRest(all, c);
        if (!end || range(0, n).some(function (i) { return Math.abs(far(rows[i], one.next[0]) - far(rows[i], one.next[1])) < 3; })) return null;
        var gone = range(0, n).filter(function (i) { return who[i] === 1 && end.who[i] === 0; }), lone = members(end.who, 1).length === 1;
        if (what !== (lone ? 'alone' : gone.length ? 'some' : 'stays') || [0].some(function () { return range(0, n).some(function (i) { return who[i] === 0 && end.who[i] === 1; }); })) return null;
        var look = range(0, n).filter(function (i) { return who[i] === 1; }), x = r.pick(what === 'some' ? look : look);
        if (far(rows[x], one.next[1]) > 1300 || far(rows[x], c[0]) > 400) return null;
        // four starts: one of them gives the two old groups and the far row by itself
        var wanted = who.concat(2), A = members(who, 0), B = members(who, 1), right = [r.pick(A), r.pick(B), n].sort();
        var gives = function (s) { var e = atRest(all, s.map(function (i) { return all[i]; })); return !!e && sameGroups(e.who, wanted); };
        if (!gives(right)) return null;
        var three = [r.sample(A, 2).concat(n), r.sample(B, 2).concat(n), [r.pick(A)].concat(r.sample(B, 2))].map(function (s) { return s.sort(); }).filter(function (s) { return atRest(all, s.map(function (i) { return all[i]; })) && !gives(s); });
        if (three.length < 2) return null;
        return { rows: rows, who: who, c: c, giant: giant, next: one.next, end: end.who, x: x, right: right, n: n, starts: [right, r.bool() ? [right[0], right[1]] : [r.pick([right[0], right[1]]), n]].concat(r.sample(three, 2)), lone: lone, gone: gone };
      });
      var n = it.n, J = letter(n), G = [0, 1].map(function (g) { return members(it.who, g); }), X = letter(it.x), C = ['centre 1', 'centre 2'], now = [it.c[0], it.next[1]];
      var all = it.rows.concat([it.giant]), mine = G[1].concat(n), say = function (who) { return [0, 1, 2].map(function (g) { return members(who, g); }).filter(function (m) { return m.length; }).map(function (m) { return names(m).join(' '); }).join(', and '); };
      var before = it.who.concat(1), lone = it.who.map(function () { return 0; }).concat(1), three = it.who.concat(2), nearJ = G[1].slice().sort(function (a, b) { return it.rows[b][0] - it.rows[a][0]; })[0];
      var some = it.gone.length && !it.lone ? it.end : it.who.map(function (g, i) { return g === 1 && i !== nearJ ? 0 : g; }).concat(1);
      var join = far(it.rows[it.x], now[0]) < far(it.rows[it.x], now[1]) ? 0 : 1, right = say(it.end);
      var hint = {};
      hint[say(before)] = 'That was so before the others looked again. Centre 2 has moved.'; hint[say(three)] = 'How many centres are there?';
      hint[say(lone)] = 'Work out both distances for every one of the old group 2. Are they all nearer to centre 1 now?'; hint[say(some)] = 'Go on until nothing changes, and look at every one of the old group 2.';
      var options = [before, lone, three, some].map(say).filter(function (o, i, a) { return a.indexOf(o) === i; });
      if (options.length < 4) options.push(say(it.who.map(function (g, i) { return i === G[0][0] ? 1 : g; }).concat(1)));
      options.forEach(function (o) { if (!hint[o]) hint[o] = 'Does anybody of group 1 have a reason to go over to centre 2?'; });
      options.sort(function (a, b) { return a.length - b.length || (a < b ? -1 : 1); });
      var startSay = function (s) { return MORE[s.length] + ' centres, on ' + and(names(s)); }, ok = startSay(it.right), starts = it.starts.map(startSay).sort();
      var wide = it.giant[1], dist = function (g) { return squares(it.rows[it.x], now[g]); };
      return {
        spec: { rows: it.rows, centres: it.c, giant: it.giant, x: it.x, starts: it.starts.map(function (s) { return [startSay(s), s]; }) },
        stem: [
          P('In a cave, stones grow up from the floor, drop by drop. They are called stalagmites. Somebody measures ' + MORE[n] + ' of them, in tenths of a metre. Two centres have come to rest at ' + spot(it.c[0]) + ' and ' + spot(it.c[1]) + '.'),
          TABLE(['stalagmite', 'high', 'wide', 'group'], it.rows.map(function (p, i) { return [letter(i), p[0], p[1], it.who[i] + 1].map(String); })),
          P('**Then one more is found, ' + J + ': it is ' + it.giant[0] + ' high and ' + wide + ' wide.** The program goes on from where the centres are. ' + J + ' joins group 2.')
        ],
        parts: [
          part('Where does centre 2 go?', [[0, 1].map(function (i) {
            return middle('centre 2, ' + ['high', 'wide'][i], column(all, mine, i), [[it.c[1][i], J + ' counts, too.'], [(it.c[1][i] + all[n][i]) / 2, 'take the mean of all ' + MORE[mine.length] + ', and not the middle between the old centre and ' + J + '.']]);
          })], { why: 'High: ' + meanSum(column(all, mine, 0)) + '. Wide: ' + meanSum(column(all, mine, 1)) + '.' }),
          part('Everybody looks again. How far is it now from ' + X + ' to each centre, squared? And which centre does ' + X + ' join?', [[
            square('to centre 1', it.rows[it.x], now[0], now[1]), square('to centre 2', it.rows[it.x], now[1], now[0], [[far(it.rows[it.x], it.c[1]), 'that is the distance to its old place.']]),
            pick(X + ' joins', C, C[join], [[C[1 - join], X + ' joins: compare your two numbers.']])
          ]], { why: dist(0) + ' and ' + dist(1) + '.' }),
          part('Which groups are there when nothing moves any more?', [[pick('the groups', options, right, options.map(function (o) { return [o, hint[o]]; }))]], {
            why: it.lone ? 'The old group 2 goes over to centre 1. Then ' + J + ' is alone, and centre 2 stands on it.' : it.gone.length ? and(names(it.gone)) + (it.gone.length === 1 ? ' goes' : ' go') + ' over to centre 1. The others are still nearer to centre 2.' : 'Nobody changes the group, although centre 2 has moved away from its old rows.'
          }),
          part(J + ' is no mistake. You want to see the two old groups again, and ' + J + ' by itself. Which start gives you that?', [[pick('the start', starts, ok, starts.map(function (s) {
            return [s, /^two/.test(s) ? 'How many groups do two centres make? And how many do you want to see?' : 'One of the three groups that you want has no centre near it. Run a round from there.'];
          }))]], { why: 'With a centre in each group the two old groups come back, and ' + J + ' has the third centre for itself.' })
        ]
      };
    }
  });

  // ---------- question 6: what may be written about two groups ----------
  var REPLY = ['can', 'cannot: the numbers say something else', 'cannot: the numbers do not tell'];
  // sentences that no table answers: [what stands there, why not]. 1 and 2 are the two groups, and @ is one hand
  var SILENT = [
    ['The hands of group 1 are the hands of women.', 'who'], ['The hands of group 2 are the hands of hunters.', 'who'], ['The hands of group 2 were painted first.', 'who'], ['In group 1 are left hands, and in group 2 are right hands.', 'who'], ['The hands of group 2 belong to one family.', 'who'],
    ['We know that hand @ belongs to a woman. So the other hands of its group belong to women, too.', 'one'], ['Hand @ is 9,000 years old. So the other hands of its group are 9,000 years old, too.', 'one'], ['Hand @ was made by a painter. So the others in its group were painters, too.', 'one'],
    ['There are two groups, so two families lived in this cave.', 'two'], ['There are two groups, so two people made all these prints.', 'two'], ['There are two groups, so the prints were made on two days.', 'two'],
    ['Group 1 is more important than group 2, because 1 comes first.', 'name'], ['Group 1 was painted before group 2, because 1 comes first.', 'name']
  ];
  var ASK = { who: 'Which column could tell you that?', one: 'What do you know about the other hands, apart from how long and how wide they are?', two: 'Who has said that there should be two groups: the hands, or the person who started the program?', name: 'What do the numbers 1 and 2 of the groups stand for?' };
  var TOLD = { who: 'Nobody has written that down. The table holds only how long and how wide a hand is.', one: 'Hands of one group are alike in length and width. That is all they need to have in common.', two: 'Somebody has started the program with two centres. Three centres would make three groups.', name: 'The numbers 1 and 2 are only names. From another start they can change places.' };
  kind('A4.3.4', {
    id: 'say', q: 6, land: 2, form: 'Can or not?', tag: 'sentences about the groups', keeps: 'two groups at rest', list: range(0, 60),
    make: function (r, item) {
      var plan = [[1, 1, 0, 0], [1, 2, 0, 0], [1, 2, 2, 0], [1, 1, 2, 0], [2, 2, 0, 0], [1, 0, 0, 0]][item % 6];   // 1: true, 2: false, 0: the table does not tell
      var it = until(function () {
        var sizes = r.pick([[4, 4], [3, 5], [5, 3], [4, 3], [3, 4]]), c = [[r.int(15, 21), r.int(7, 10)], [r.int(15, 21), r.int(7, 10)]], rows = [], who = [];
        if (far(c[0], c[1]) < 13) return null;
        [0, 1].forEach(function (g) {
          var s = [0, 0], list = range(1, sizes[g]).map(function () { var o = [r.int(-2, 2), r.int(-1, 1)]; s[0] -= o[0]; s[1] -= o[1]; return o; }).concat([s]);
          list.forEach(function (o) { rows.push([c[g][0] + o[0], c[g][1] + o[1]]); who.push(g); });
        });
        if (rows.some(function (p, i) { return p[0] < 13 || p[0] > 23 || p[1] < 5 || p[1] > 12 || p[1] > 0.7 * p[0] || range(0, i).some(function (j) { return same(p, rows[j]); }); })) return null;
        var mix = r.shuffle(range(0, rows.length)); rows = mix.map(function (i) { return rows[i]; }); who = mix.map(function (i) { return who[i]; });
        var rest = once(rows, c);
        if (!rest || !same(rest.who, who)) return null;
        // what the table can answer: [kind, sentence, true or false, hint, working]
        var facts = [], G = [0, 1].map(function (g) { return members(who, g); }), vals = function (g, i) { return column(rows, G[g], i); }, lo = function (v) { return Math.min.apply(null, v); }, hi = function (v) { return Math.max.apply(null, v); };
        [0, 1].forEach(function (a) {
          var b = 1 - a, A = 'group ' + (a + 1), B = 'group ' + (b + 1);
          [['long', 'longer', 'shortest', 'longest'], ['wide', 'wider', 'narrowest', 'widest']].forEach(function (w, i) {
            if (c[a][i] !== c[b][i]) facts.push(['mean', 'On average, the hands of ' + A + ' are ' + w[1] + ' than those of ' + B + '.', c[a][i] > c[b][i], 'The centre holds the mean of each column. Compare the two centres.', 'The means are ' + c[a][i] + ' and ' + c[b][i] + ' cm.']);
            if (c[a][i] > c[b][i]) facts.push(['every', 'Every hand of ' + A + ' is ' + w[1] + ' than every hand of ' + B + '.', lo(vals(a, i)) > hi(vals(b, i)), 'Compare the ' + w[2] + ' hand of ' + A + ' with the ' + w[3] + ' one of ' + B + '.', 'The ' + w[2] + ' hand of ' + A + ' is ' + lo(vals(a, i)) + ' cm ' + w[0] + ', and the ' + w[3] + ' one of ' + B + ' is ' + hi(vals(b, i)) + ' cm ' + w[0] + '.']);
          });
          if (sizes[0] !== sizes[1]) facts.push(['count', up(A) + ' has more hands than ' + B + '.', G[a].length > G[b].length, 'Count the hands of both groups.', up(A) + ' has ' + G[a].length + ', and ' + B + ' has ' + G[b].length + '.']);
          facts.push(['spot', 'One hand of ' + A + ' has exactly the numbers of its centre.', G[a].some(function (j) { return same(rows[j], c[a]); }), 'The centre is a mean. Is there a hand that has both of its numbers?', 'Centre ' + (a + 1) + ' stands at ' + spot(c[a]) + (G[a].some(function (j) { return same(rows[j], c[a]); }) ? ', and so does hand ' + letter(G[a].filter(function (j) { return same(rows[j], c[a]); })[0]) + '.' : ', and no hand of this group does.')]);
          r.shuffle(G[a]).slice(0, 2).forEach(function (x) {
            var y = r.pick(G[a].filter(function (j) { return j !== x; })), z = r.pick(G[b]), near = far(rows[x], rows[y]), off = far(rows[x], rows[z]), flip = r.bool();
            if (near * 2 <= off) facts.push(['like', 'Hand ' + letter(x) + ' is more like hand ' + letter(flip ? z : y) + ' than like hand ' + letter(flip ? y : z) + '.', !flip, 'Work out two distances squared, from ' + letter(x) + ' to ' + letter(y) + ' and from ' + letter(x) + ' to ' + letter(z) + '.', letter(x) + ' is ' + near + ' from ' + letter(y) + ' and ' + off + ' from ' + letter(z) + ', squared.']);
          });
        });
        var used = [], lines = [], ok = r.shuffle(plan).every(function (p) {
          var from = p ? facts.filter(function (f) { return f[2] === (p === 1) && !has(used, f[0]); }) : SILENT.filter(function (s) { return !has(used, s[1]); }), s;
          if (!from.length) return false;
          s = r.pick(from); used.push(p ? s[0] : s[1]);
          lines.push(p ? { say: s[1], is: p === 1 ? 0 : 1, hint: s[3], why: s[4] } : { say: s[0].replace('@', letter(r.int(0, rows.length - 1))), is: 2, hint: ASK[s[1]], why: TOLD[s[1]] });
          return true;
        });
        return ok && { rows: rows, who: who, c: c, lines: lines };
      });
      return {
        spec: { rows: it.rows, groups: it.who.map(function (g) { return g + 1; }), centres: it.c, lines: it.lines.map(function (l) { return l.say; }) },
        stem: [
          P('On the wall of a cave are prints of hands, thousands of years old. Somebody has measured ' + MORE[it.rows.length] + ' of them, in cm. A program with two centres has made two groups. The centres rest at ' + spot(it.c[0]) + ' and ' + spot(it.c[1]) + '.'),
          TABLE(['hand', 'long', 'wide', 'group'], it.rows.map(function (p, i) { return [letter(i), p[0], p[1], it.who[i] + 1].map(String); })),
          P('A newspaper wants to write four sentences. This table is all that anybody knows, apart from what a sentence says itself. Two hands are alike when the distance between them is small. Can the newspaper write the sentence?')
        ],
        parts: it.lines.map(function (l, i) {
          return part('“' + l.say + '”', [[pick('sentence ' + (i + 1), REPLY, REPLY[l.is], REPLY.filter(function (o, j) { return j !== l.is; }).map(function (o) { return [o, l.hint]; }))]], { why: l.why });
        })
      };
    }
  });

  // ---------- question 7: from the centre back to a lost row, and one row more ----------
  kind('A4.3.4', {
    id: 'back', q: 7, land: 3, form: 'Gostan', tag: 'from the centre back to a row', keeps: 'centres that have come to rest', list: range(0, 60),
    make: function (r, item) {
      var on = item % 3, byWidth = Math.floor(item / 3) % 2 === 0;   // on: so many horseshoes stand exactly on a centre. byWidth: who looks at the width only sends the new one to the wrong group
      var it = until(function () {
        var sizes = r.pick([[3, 3], [3, 4], [4, 3]]), c = [[r.int(9, 17), r.int(4, 10)], [r.int(9, 17), r.int(4, 10)]], rows = [], who = [], n = sizes[0] + sizes[1];
        if (far(c[0], c[1]) < 18) return null;
        [0, 1].forEach(function (g) {
          var s = [0, 0], list = range(1, sizes[g]).map(function () { var o = [r.int(-2, 2), r.int(-2, 2)]; s[0] -= o[0]; s[1] -= o[1]; return o; }).concat([s]);
          r.shuffle(list).forEach(function (o) { rows.push([c[g][0] + o[0], c[g][1] + o[1]]); who.push(g); });
        });
        if (rows.some(function (p, i) { return p[0] < 7 || p[0] > 19 || p[1] < 2 || p[1] > 12 || range(0, i).some(function (j) { return same(p, rows[j]); }); })) return null;
        var mix = r.shuffle(range(0, n)); rows = mix.map(function (i) { return rows[i]; }); who = mix.map(function (i) { return who[i]; });
        var rest = once(rows, c);
        if (!rest || !same(rest.who, who)) return null;
        var spots = range(0, n).filter(function (i) { return same(rows[i], c[who[i]]); });
        if (spots.length !== on) return null;
        var lost = r.int(0, n - 1), g = r.int(0, 1), k = members(who, g).length + 1, go = [r.int(-1, 1), r.int(-1, 1)], add = [c[g][0] + k * go[0], c[g][1] + k * go[1]];
        if (!go[0] && !go[1] || add[0] < 7 || add[0] > 20 || add[1] < 1 || add[1] > 13 || rows.some(function (p) { return same(p, add); })) return null;
        var d = [far(add, c[0]), far(add, c[1])];
        if (d[1 - g] - d[g] < 3 || (Math.abs(add[0] - c[g][0]) > Math.abs(add[0] - c[1 - g][0])) !== byWidth || Math.abs(add[0] - c[g][0]) === Math.abs(add[0] - c[1 - g][0])) return null;
        return { rows: rows, who: who, c: c, lost: lost, g: g, add: add, next: [c[g][0] + go[0], c[g][1] + go[1]], spots: spots, n: n };
      });
      var X = letter(it.lost), h = it.who[it.lost], mates = members(it.who, h).filter(function (i) { return i !== it.lost; }), full = members(it.who, h), C = ['group 1', 'group 2'], W = ['width', 'holes'], N = letter(it.n);
      var lostOne = function (i) {
        var s = it.c[h][i] * full.length, known = total(column(it.rows, mates, i));
        return num(W[i], it.rows[it.lost][i], [[it.c[h][i], up(W[i]) + ': that is the mean of all ' + MORE[full.length] + '. Which number is missing, so that this mean comes out?'], [s, up(W[i]) + ': so much do all ' + MORE[full.length] + ' have together. Take the others away.'], [known, up(W[i]) + ': so much do the others have together. How much do all ' + MORE[full.length] + ' have?'],
          whole(known / mates.length) && [known / mates.length, up(W[i]) + ': that is the mean of the others.']]);
      };
      var partly = range(0, it.n).filter(function (i) { return it.rows[i][0] === it.c[it.who[i]][0] || it.rows[i][1] === it.c[it.who[i]][1]; }).length, own = members(it.who, it.g), all = it.rows.concat([it.add]), mine = own.concat(it.n);
      return {
        spec: { rows: it.rows.map(function (p, i) { return i === it.lost ? null : p; }), groups: it.who.map(function (g) { return g + 1; }), centres: it.c, add: it.add },
        stem: [
          P('A farmer has dug up ' + MORE[it.n] + ' old horseshoes. Each has a width in cm and a number of holes for nails. Two centres have come to rest at ' + spot(it.c[0]) + ' and ' + spot(it.c[1]) + '. Then the label of horseshoe ' + X + ' gets lost.'),
          TABLE(['horseshoe', 'width', 'holes', 'group'], it.rows.map(function (p, i) { return [letter(i)].concat(i === it.lost ? ['?', '?'] : p, [it.who[i] + 1]).map(String); }))
        ],
        parts: [
          part('What stood on the label of horseshoe ' + X + '?', [[lostOne(0)], [lostOne(1)]], { why: [0, 1].map(function (i) { return up(W[i]) + ': ' + full.length + ' × ' + it.c[h][i] + ' = ' + full.length * it.c[h][i] + ', and ' + [full.length * it.c[h][i]].concat(column(it.rows, mates, i)).join(' − ') + ' = ' + it.rows[it.lost][i] + '.'; }).join(' ') }),
          part('The farmer finds one more, ' + N + ': ' + it.add[0] + ' cm wide, with ' + it.add[1] + (it.add[1] === 1 ? ' hole' : ' holes') + '. How far is it to each centre, squared, and which group does it join? Where does the centre of this group go?', [
            [square('to centre 1', it.add, it.c[0], it.c[1]), square('to centre 2', it.add, it.c[1], it.c[0]), pick('it joins', C, C[it.g], [[C[1 - it.g], 'It joins: compare both distances squared. ' + (byWidth ? 'The width alone is not enough.' : 'The smaller one wins.')]])],
            [0, 1].map(function (i) { return middle('the centre, ' + W[i], column(all, mine, i), [[it.c[it.g][i], 'does the mean stay when ' + N + ' comes in?'], [(it.c[it.g][i] + it.add[i]) / 2, 'it is the mean of ' + MORE[mine.length] + ' now, and not the middle between the old centre and ' + N + '.']]); })
          ], { why: squares(it.add, it.c[0]) + ' and ' + squares(it.add, it.c[1]) + '. Then ' + meanSum(column(all, mine, 0)) + ' and ' + meanSum(column(all, mine, 1)) + '.' }),
          part('Go back to the first ' + MORE[it.n] + ' and their two centres. How many of these horseshoes have exactly the two numbers of their centre?', [[num('horseshoes', on, [
            [partly, 'Both numbers have to be the same, and not only one.'], on !== 2 && [2, 'A centre is a mean. It need not be one of the rows. Go through the table.'], on !== 1 && [1, on ? 'Did you look at both groups, and at horseshoe ' + X + ', too?' : 'A centre is a mean. It need not be one of the rows. Go through the table.'], on && [0, 'Go through the table once more, with horseshoe ' + X + ' filled in.']
          ])]], { why: on ? and(names(it.spots)) + (on === 1 ? ' does.' : ' do.') + ' That is chance: a centre is a mean.' : 'None does. A centre is a mean, and not one of the rows.' })
        ]
      };
    }
  });

  // ---------- question 9: joining neighbours, without centres ----------
  // Sixty lawns, found by a search: the places of the hills in metres, from left to right, and one hill that is not in the group of A. The
  // longest step within a group is a whole number of metres, and the two groups lie at least one metre further apart than that
  var LAWNS = [
    [[2,2,2,6,4,2,4,6,4,7,4,8,6,2,8,2,8,4,8,6],3], [[2,1,4,1,5,1,5,6,6,1,6,5,6,6,6,7,8,1,11,1],3], [[5,1,5,5,7,1,7,5,7,6,7,7,9,1,11,1,11,3,11,5],5],
    [[1,1,2,1,4,5,5,1,6,5,7,1,8,1,8,5,9,1,10,5],2], [[3,6,4,6,5,3,5,4,5,6,5,8,9,8,11,4,11,6,11,8],6], [[1,4,1,6,3,6,5,6,6,1,7,1,7,5,7,6,8,1,10,1],9],
    [[1,7,2,5,2,7,3,6,3,7,4,7,8,2,8,5,10,5,10,6],6], [[1,2,2,7,3,2,3,7,6,2,6,7,8,2,9,7,9,8],8], [[3,1,3,3,6,1,7,7,8,1,8,7,10,1,10,7,11,1,11,7],5],
    [[1,6,1,8,4,8,6,8,8,8,9,2,11,2,11,3,11,5],5], [[3,6,3,8,5,8,6,3,7,3,7,8,8,3,9,3,10,8],3], [[1,7,1,8,3,8,4,2,4,3,5,2,5,8,7,2,7,8,9,8],4],
    [[1,1,1,2,1,4,1,7,4,1,4,3,8,4,8,6,8,8,10,8],6], [[2,3,2,5,2,6,4,6,5,5,6,1,8,1,11,1,11,3],7], [[1,1,1,3,4,1,6,1,6,8,8,8,9,1,11,5,11,8],7],
    [[2,8,4,1,4,3,4,6,4,8,8,2,8,4,8,6,8,8,10,2],7], [[1,4,1,7,3,4,3,7,8,3,8,5,9,3,10,3,10,6],5], [[4,6,5,1,6,6,7,1,8,6,10,1,10,6,11,1,11,6],5],
    [[1,1,1,3,3,3,5,3,7,7,7,8,8,3,8,8,10,8,11,8],5], [[1,1,2,5,4,1,4,3,4,5,8,4,8,5,11,5,11,6],6], [[2,4,2,6,3,6,4,3,4,6,9,2,11,2,11,5,11,7],5],
    [[3,4,3,6,3,8,5,8,7,1,7,3,7,4,9,1,10,1],7], [[1,8,3,4,3,6,3,8,9,1,10,1,11,1,11,2,11,4,11,6],5], [[2,1,2,8,3,8,4,1,4,2,5,6,5,8,6,2,8,2],2],
    [[2,1,2,3,3,7,4,3,4,7,6,3,6,7,8,7,9,3,11,7],9], [[2,4,2,6,2,8,4,4,8,2,8,5,9,1,10,1,11,1,11,2],6], [[3,3,3,4,3,6,5,6,6,6,9,2,11,2,11,5,11,7],8],
    [[1,2,1,6,2,6,3,2,3,6,5,2,6,6,7,2,8,6,9,6],6], [[3,3,3,5,5,3,7,3,8,7,9,3,9,7,9,8,11,3,11,8],9], [[1,1,3,1,3,4,5,4,8,1,9,1,11,1,11,3,11,4],8],
    [[4,3,6,3,8,1,8,3,8,7,8,8,9,8,10,8,11,6,11,8],9], [[1,6,2,1,3,1,4,1,4,6,5,1,6,6,8,4,8,6],2], [[1,3,1,4,1,5,2,3,2,5,2,7,7,2,7,4,7,6,9,2],9],
    [[3,1,3,6,6,1,6,6,8,1,8,6,10,1,11,6,11,8],5], [[3,1,4,7,5,1,6,7,8,1,8,5,8,7,10,1,11,1],6], [[1,8,3,8,4,3,5,8,6,3,7,8,8,3,10,1,10,3],8],
    [[3,2,3,4,5,2,7,2,7,7,8,7,9,2,10,7,11,7],7], [[1,2,1,3,1,5,3,5,4,5,8,8,10,4,10,6,10,8],6], [[1,4,1,5,1,7,3,7,4,7,7,3,9,3,11,3,11,5],5],
    [[1,4,1,6,1,8,3,8,4,4,8,1,10,1,10,4,10,6],6], [[1,1,4,1,4,4,4,6,4,8,8,6,8,8,9,6,9,8],5], [[1,1,3,1,5,1,5,3,7,8,9,8,11,5,11,6,11,7,11,8],5],
    [[4,1,4,7,5,1,5,7,7,1,7,7,8,6,8,7,9,1,9,2],6], [[4,8,6,3,6,8,7,3,7,8,9,3,9,8,11,3,11,8],5], [[2,7,3,2,4,2,4,4,4,5,4,7,9,8,11,4,11,6,11,8],9],
    [[1,2,1,5,1,6,2,2,2,5,2,7,9,6,11,2,11,4,11,6],6], [[1,4,1,6,1,8,3,8,6,8,8,2,10,2,10,4,10,6,10,8],8], [[2,4,2,6,2,8,4,8,5,8,6,3,6,8,8,3,10,1,10,3],7],
    [[1,2,1,4,3,2,5,2,7,2,10,6,11,2,11,4,11,6],6], [[1,2,1,6,2,6,2,8,3,2,3,6,5,2,7,2,9,2,9,4],2], [[2,2,2,7,4,2,4,7,6,2,6,7,7,2,7,7,9,2],7],
    [[3,1,3,3,5,1,7,1,7,6,8,6,9,1,10,6,11,6],7], [[1,1,1,3,3,1,5,1,7,1,10,5,11,1,11,3,11,5],7], [[1,6,1,8,3,8,5,8,6,4,7,8,8,4,10,2,10,4,10,5],6],
    [[1,3,1,5,4,3,4,8,6,3,6,8,7,8,9,3,9,8],5], [[1,7,1,8,2,2,2,3,2,8,4,2,4,8,5,8,6,2,7,8],3], [[2,1,2,3,2,4,4,1,5,1,9,2,9,4,9,6,11,2],5],
    [[1,8,3,3,3,8,4,3,4,8,6,3,6,8,8,3,8,8],1], [[1,5,1,6,1,8,3,8,4,8,9,3,9,5,9,7,11,7],8], [[2,3,3,3,5,1,5,2,5,3,7,3,11,1,11,3,11,6,11,8],8]
  ];
  kind('A4.3.4', {
    id: 'joins', q: 9, land: 3, form: 'Like that also can?', tag: 'joining neighbours, without centres', keeps: 'groups without labels', list: LAWNS,
    make: function (r, item) {
      var n = item[0].length / 2, hills = range(0, n).map(function (i) { return item[0].slice(2 * i, 2 * i + 2); }), g = range(0, n), last = 0, best;
      for (var left = n; left > 1; left -= 1) {                   // join the two nearest groups until two are left
        best = null;
        range(0, n).forEach(function (i) { range(0, i).forEach(function (j) { var d = far(hills[i], hills[j]); if (g[i] !== g[j] && (!best || d < best[0])) best = [d, g[i], g[j]]; }); });
        if (left === 2) break;
        last = best[0]; g = g.map(function (x) { return x === best[1] ? best[2] : x; });
      }
      var rest = atRest(hills, [hills[0], hills[n - 1]]);          // two centres, from the first hill and the last one
      var it = { hills: hills, who: order(g), last: Math.sqrt(last), gap: Math.sqrt(best[0]), c: rest.next, near: rest.who, two: letter(item[1]) }, agree = sameGroups(it.near, it.who);
      var G = [0, 1].map(function (g) { return names(members(it.who, g)); }), N = [0, 1].map(function (g) { return names(members(it.near, g)); }), other = it.two;
      var close = range(0, n).sort(function (a, b) { var m = function (i) { return Math.abs(far(it.hills[i], it.c[0]) - far(it.hills[i], it.c[1])); }; return m(a) - m(b); })[0];
      var near = Math.min.apply(null, [].concat.apply([], range(1, n).map(function (i) { return range(0, i).map(function (j) { return far(hills[i], hills[j]); }); })));
      var frame = { x: { name: 'metres', from: 0, to: 11.5 }, y: { name: 'metres', from: 0, to: 9 }, unit: 5.1, key: false };   // fits on the smallest phone, and a centre may still stand close to a hill
      var drawn = function (who) { return Object.assign({}, frame, { dots: dotted(it.hills, who) }); };
      return {
        spec: { hills: it.hills, centres: it.c, of: ['A', other] },
        stem: [
          P('Two moles live under a lawn. Each of them digs its own tunnel and throws up a hill every few metres. The gardener sees ' + MORE[n] + ' hills and no tunnel.'),
          DOTS(drawn(null), 'The lawn from above'),
          P('**A way without centres:** at first every hill is a group of its own. The two groups that are nearest to each other are joined, again and again, until two are left. Two groups are as far apart as their two nearest hills. When there is a tie, take any pair: the end is the same.')
        ],
        parts: [
          part('How many times does the gardener join two groups? And how many metres lie between the two groups that are joined last?', [
            [num('joins', n - 2, [[n, 'The joins: so many groups there are at first. How many are left at the end?'], [n - 1, 'The joins: then only one group would be left.'], [2, 'The joins: so many groups are left. How many are there at first?'], [Math.floor(n / 2), 'The joins: each join makes one group less, and no more than that.']])],
            [num('metres', it.last, [whole(it.gap) && [it.gap, 'The metres: that would join the last two groups, too.'], [1, near === 1 ? 'The metres: the nearest ones are joined first. How far does the gardener have to go at the end?' : 'The metres: no two hills stand so near to each other.'], [2, 'The metres: how many groups are left after that?'], [3, 'The metres: how many groups are left before that?'], [it.last * it.last, 'The metres: here you need the distance, and not its square.']])]
          ], { why: 'From ' + n + ' groups to 2, one less with each join. Two hills that are ' + it.last + (it.last === 1 ? ' metre' : ' metres') + ' apart are joined last.' }),
          part('Which hills are together at the end?', [
            [group('the group of A', G[0], [[G[0].slice(1), 'A itself belongs there, too.'], [N[0], 'go from hill to hill, always to the next one. How far is each step?']])],
            [group('the group of ' + other, G[1], [[G[1].filter(function (x) { return x !== other; }), other + ' itself belongs there, too.'], [N[1], 'go from hill to hill, always to the next one. How far is each step?']])]
          ], { show: [DOTS(drawn(it.who), 'The two groups after the last join')] }),
          part('Another program uses two centres. They come to rest at ' + spot(it.c[0]) + ' and ' + spot(it.c[1]) + '. Which hills are nearer to the first centre? And has this program found the groups of part 2?', [[
            group('nearer to ' + spot(it.c[0]), N[0], [[G[0], 'measure every hill from both centres. The chain of neighbours does not count here.'], [toggled(N[0], letter(close)), 'measure ' + letter(close) + ' once more, from both centres.']]),
            pick('the same groups', ['yes', 'no'], agree ? 'yes' : 'no', [[agree ? 'no' : 'yes', 'The same groups: compare the two lists, hill by hill.']])
          ]], {
            why: agree ? 'The two groups lie so far apart that both ways find them.' : 'A centre pulls in what lies round it, and so it can cut a long chain. Joining goes along the chain, from neighbour to neighbour.',
            show: [shown(it.hills, it.near, it.c, null, frame, 'The groups round the two centres')]
          })
        ]
      };
    }
  });
});
