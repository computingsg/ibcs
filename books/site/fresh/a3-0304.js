/* The fresh questions of unit A3.3.4, aggregate functions. Only the page of this unit loads this script: see "Fresh questions" in
   site/README.md. Here the numbers are counted in lists. tools/fresh/a3_0304.py answers each question again with SQL, in SQLite,
   and never reads this script. The typed queries run on the rows of code/tuners.json and code/caves.json. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, seq = K.seq, P = K.P, TABLE = K.TABLE, range = K.range, nf = K.nf;
  K.listings('A3.3.4', {}, {});

  function until(f) { var tries = 0, x; do { x = f(); tries += 1; if (tries > 60000) throw new Error('no question after 60,000 tries'); } while (!x); return x; }
  function has(a, x) { return a.indexOf(x) >= 0; }
  function place(k, item) { return k.order.indexOf(item); }   // the number of the question for a learner, so that neighbours get different scenes
  function uniq(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }); }
  function and(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function total(a) { return a.reduce(function (x, y) { return x + y; }, 0); }
  function two(x) { return Math.round(x * 100) / 100; }                                  // two decimals at most
  function exact(x) { return Math.abs(x * 100 - Math.round(x * 100)) < 1e-6; }
  function mean(a) { return two(total(a) / a.length); }
  function least(a) { return Math.min.apply(null, a); }
  function most(a) { return Math.max.apply(null, a); }
  function col(rows, i) { return rows.map(function (x) { return x[i]; }); }
  function capital(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
  function code(t) { return '`' + t + '`'; }
  function SQL(lines, cap) { var b = { t: 'code', lang: 'sql', lines: lines }; if (cap) b.cap = cap; return b; }
  function TYPED(lines, cap) { return TABLE(['line', 'the SQL'], lines.map(function (l, i) { return [String(i + 1), code(l)]; }), cap); }   // one statement to a row: on a phone it goes on in the next line
  function DB(items) { return { t: 'db', items: items }; }
  function rowsOf(name, cols, rows, more) { var it = { p: 'table', name: name, cols: cols, rows: rows }, key; for (key in more) it[key] = more[key]; return it; }

  // ---------- question 2: what WHERE takes out, and what HAVING takes out ----------
  var LENT = [
    { t: 'Snowshoe', id: 'pair_id', g: 'size', many: 'sizes', out: 'torn', rest: ['good', 'new'], order: ['S', 'M', 'L', 'XL'], first: 'the smallest size', thing: ['pair', 'pairs'],
      say: function (l) { return 'A ski village lends snowshoes, and each row is one pair. The helper at the desk wants to see which sizes still have ' + l + ' that are not torn.'; } },
    { t: 'Pogo', id: 'stick_id', g: 'colour', many: 'colours', out: 'bent', rest: ['fine', 'new'], order: ['blue', 'green', 'pink', 'red', 'yellow'], first: 'the first colour in the alphabet', thing: ['stick', 'sticks'],
      say: function (l) { return 'A park lends pogo sticks, and each row is one stick. A team wants sticks of one colour for a race. The keeper wants to see which colours have ' + l + ' that are not bent.'; } },
    { t: 'Raft', id: 'raft_id', g: 'deck', many: 'decks', out: 'overdue', rest: ['checked', 'new'], order: ['3', '4', '5', '6', '7'], first: 'the lowest deck', thing: ['raft', 'rafts'],
      say: function (l) { return 'Each row is one life raft of a ship. A raft that is overdue has missed its check. The officer wants to see which decks have ' + l + ' that are not overdue.'; } },
    { t: 'Crutch', id: 'pair_id', g: 'cm', many: 'lengths', out: 'cracked', rest: ['good', 'new'], order: ['85', '95', '105', '115', '125'], first: 'the shortest length', thing: ['pair', 'pairs'],
      say: function (l) { return 'A hospital lends crutches, and each row is one pair with its length in centimetres. The porter wants to see which lengths have ' + l + ' that are not cracked.'; } }
  ];
  // what happens to a group: 0 WHERE takes all of it, 1 WHERE takes a part and HAVING the rest, 2 HAVING alone, 3 nothing
  var FATE = ['line 3 takes out all its rows', 'line 3 takes out some rows, and line 5 the group', 'line 3 takes out no row, and line 5 the group', 'it stands in the answer'];
  var PAIR = [[0, 1], [1, 2], [3, 1], [2, 0], [1, 3], [0, 3], [1, 0], [3, 2]];
  kind('A3.3.4', {
    id: 'stations', q: 2, land: 1, form: 'Why like that?', tag: 'a limit for rows, a limit for groups', keeps: 'one table, and a query with two limits', list: range(0, 60),
    make: function (r, item) {
      var at = place(this, item), c = LENT[at % 4], want = PAIR[(Math.floor(at / 4) + at % 4 * 2) % 8], more = Math.floor(at / 4) % 2 === 1, it = until(function () {
        var min = r.pick([2, 2, 3]), drop = c.order.length > 4 ? r.pick(c.order) : '', groups = c.order.filter(function (g) { return g !== drop; }), n = {}, fate = {}, rows = [], need = uniq(want.concat([3, 0]));
        r.shuffle(groups).forEach(function (g, i) {
          var f = i < need.length ? need[i] : r.int(0, 3), good = f === 0 ? 0 : f === 3 ? min + r.int(0, 1) : r.int(1, min - 1);
          fate[g] = f; n[g] = [good, f === 0 ? r.int(min, min + 1) : f === 1 ? min - good + r.int(0, 1) : f === 2 ? 0 : r.int(0, 2)];
        });
        groups.forEach(function (g) { range(0, n[g][0]).forEach(function () { rows.push([g, r.pick(c.rest)]); }); range(0, n[g][1]).forEach(function () { rows.push([g, c.out]); }); });
        var of = function (f) { return groups.filter(function (g) { return fate[g] === f; }); };
        if (rows.length < 10 || rows.length > 13 || of(3).length > 2 || !want.every(function (f) { return of(f).length; })) return null;
        var base = r.pick([0, 20, 40, 60, 100, 300]);
        return { min: min, groups: groups, n: n, fate: fate, rows: r.shuffle(rows).map(function (x, i) { return [base + i + 1, x[0], x[1]]; }), ask: want.map(function (f) { return r.pick(of(f)); }) };
      });
      var min = it.min, limit = more ? '> ' + (min - 1) : '>= ' + min, left = it.groups.filter(function (g) { return it.n[g][0]; }), stay = it.groups.filter(function (g) { return it.fate[g] === 3; }), all = it.rows.length, good = it.rows.filter(function (x) { return x[2] !== c.out; }).length;
      var whole = function (g) { return it.n[g][0] + it.n[g][1]; }, careless = it.groups.filter(function (g) { return whole(g) >= min; }), other = left.filter(function (g) { return more ? it.n[g][0] >= min - 1 : it.n[g][0] > min; });
      var edge = more ? 'is ' + (min - 1) + ' more than ' + (min - 1) + '?' : 'is ' + min + ' at least ' + min + '?', Many = capital(c.many), name = function (g) { return c.g === 'size' ? 'size ' + g : c.g === 'deck' ? 'deck ' + g : c.g === 'cm' ? g + ' cm' : g; };
      var fate = function (g) {
        var f = it.fate[g], L = capital(name(g)) + ': ', count = L + 'count its rows before line 3, and after it.';
        return [pick(name(g), FATE, FATE[f], FATE.map(function (o, i) { return i === f ? null : [o, f === 3 ? L + 'how many rows are in its group after line 4? Read line 5 once more.' : i === 3 ? L + 'how many of its rows come as far as line 5?' : count]; }))];
      };
      return {
        spec: { table: c.t, by: c.g, out: c.out, rows: it.rows, limit: [more ? '>' : '>=', more ? min - 1 : min], order: it.groups, ask: it.ask },
        stem: [
          P(c.say(more ? 'more than ' + K.many(min - 1, c.thing[0], c.thing[1]) : 'at least ' + K.many(min, c.thing[0], c.thing[1]))),
          DB([rowsOf(c.t, ['_' + c.id, c.g, 'state'], it.rows)]),
          SQL(['SELECT ' + c.g + ', COUNT(*)', 'FROM ' + c.t, "WHERE state <> '" + c.out + "'", 'GROUP BY ' + c.g, 'HAVING COUNT(*) ' + limit + ';'])
        ],
        parts: [
          part('What is left after each of these lines?', [
            [num('after line 2: rows', all, [[good, 'Line 2: nothing has looked at the state yet.']]), num('after line 3: rows', good, [[all - good, 'Line 3: those are the rows that go out.'], [all, 'Line 3: are the rows that say ' + c.out + ' still there?']])],
            [num('after line 4: groups', left.length, [[good, 'Line 4: that many rows come in. How many different ' + c.many + ' do they have?'], [it.groups.length, 'Line 4: does each of the ' + c.many + ' still have a row?'], [stay.length, 'Line 4: one row makes a group as well.']]),
              num('after line 5: groups', stay.length, [[left.length - stay.length, 'Line 5: those are the groups that go out.'], [other.length, 'Line 5: ' + edge], [careless.length, 'Line 5: are the rows that say ' + c.out + ' still there?'], [left.length, 'Line 5: how many rows has each group?']])]
          ]),
          part('What does the query show? Begin with ' + c.first + '.', [[
            seq('the ' + c.many, stay, [[careless, Many + ': are the rows that say ' + c.out + ' still there?'], [other, Many + ': ' + edge], [left, Many + ': what does line 5 ask of a group?'], [stay.slice().reverse(), Many + ': which of them comes first?']]),
            seq('their `COUNT(*)`', stay.map(function (g) { return it.n[g][0]; }), [[stay.map(whole), 'COUNT(*): are the rows that say ' + c.out + ' still there?'], [stay.map(function (g) { return it.n[g][0]; }).reverse(), 'COUNT(*): which of the ' + c.many + ' comes first?']])
          ]]),
          part('What happens to two of the ' + c.many + '?', it.ask.map(fate), { show: [TABLE([c.g, 'rows after line 2', 'after line 3', 'after line 5'], it.groups.map(function (g) { return [g, String(whole(g)), it.n[g][0] ? String(it.n[g][0]) : 'gone', it.fate[g] === 3 ? String(it.n[g][0]) : 'gone']; }))] })
        ]
      };
    }
  });

  // ---------- question 3: nobody knows, or nobody was there ----------
  var TALLY = [
    { t: 'Camera', at: 'hour', place: 'ladder', col: 'salmon', say: 'On their way up a river, salmon swim past a dam over two fish ladders. A camera counts them at each ladder, hour by hour. ' + code('NULL') + ' stands where the glass was dirty.' },
    { t: 'Walk', at: 'night', place: 'path', col: 'worms', say: 'On summer nights, volunteers walk along two paths and count the glow-worms. ' + code('NULL') + ' stands where nobody went, because it rained.' },
    { t: 'Watch', at: 'night', place: 'hill', col: 'stars', say: 'Two friends count shooting stars, each of them from another hill. ' + code('NULL') + ' stands where clouds hid the sky.' }
  ];
  kind('A3.3.4', {
    id: 'empty', q: 3, land: 1, form: 'Trace', tag: 'nothing written down, or a zero', keeps: 'two places, and a count that is missing', list: range(0, 60),
    make: function (r, item) {
      var no = place(this, item), c = TALLY[no % 3], last = Math.floor(no / 3) % 2 ? 'SUM' : 'MIN', even = no % 7 === 5, it = until(function () {
        var size = [r.int(3, 5), r.int(3, 5)], rows = [], at = range(1, 6), v = [[], []];
        if (total(size) > 9 || total(size) < 7) return null;
        size.forEach(function (n, p) { r.sample(at, n).sort().forEach(function (t) { v[p].push([t, p + 1, r.bool(0.2) ? null : r.bool(0.2) ? 0 : r.int(2, 24)]); }); });
        rows = v[0].concat(v[1]).sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
        var got = v.map(function (l) { return col(l, 2).filter(function (x) { return x !== null; }); }), none = rows.filter(function (x) { return x[2] === null; }), zero = rows.filter(function (x) { return x[2] === 0; });
        if (none.length < 1 || none.length > 2 || zero.length !== 1 || got.some(function (g) { return g.length < 2 || uniq(g).length < 2; })) return null;
        var avg = got.map(function (g) { return total(g) / g.length; }), all = got[0].concat(got[1]), whole = total(all) / all.length, half = (avg[0] + avg[1]) / 2, p = none[0][1] - 1, asZero = total(got[p]) / size[p];
        if (![avg[0], avg[1], whole, half, asZero].every(exact) || avg[0] === avg[1] || (two(whole) === two(half)) !== even) return null;
        return { rows: rows, size: size, got: got, avg: avg.map(two), whole: two(whole), half: two(half), p: p, all: all, asZero: two(asZero), none: none, zero: zero };
      });
      var X = c.col, lastOf = function (list) { return last === 'MIN' ? least(list) : total(list); }, L = last + '(' + X + ')', at = function (x) { return c.at + ' ' + x[0]; }, empties = function (p) { return it.none.filter(function (x) { return x[1] === p + 1; }); };
      var line = function (p) {
        var g = it.got[p], n = it.size[p], S = capital(c.place) + ' ' + (p + 1) + ', ', plus = g.filter(Boolean), nil = plus.length < g.length, tag = c.place + ' ' + (p + 1) + ': ', h = [];
        h.push(num(tag + '`COUNT(*)`', n, [[g.length, S + 'COUNT(*): is a row with NULL still a row?'], [plus.length, S + 'COUNT(*): count the rows, whatever stands in them.'], [it.rows.length, S + 'COUNT(*): those are the rows of both.']]));
        h.push(num(tag + '`COUNT(' + X + ')`', g.length, [[n, S + 'COUNT(' + X + '): is something written in every row?'], [plus.length, S + 'COUNT(' + X + '): what stands in the row with the smallest number?'], [total(g), S + 'COUNT(' + X + '): that is the sum.']]));
        h.push(num(tag + '`AVG(' + X + ')`', it.avg[p], [[two(total(g) / n), S + 'AVG: by how many have you divided? NULL is left out.'], [two(total(g) / (plus.length || 1)), S + 'AVG: by how many have you divided? Somebody has written the zero down.'], [total(g), S + 'AVG: that is the sum.'], [it.whole, S + 'AVG: that is the average of both.']]));
        h.push(num(tag + '`' + L + '`', lastOf(g), last === 'MIN' ? [[empties(p).length ? 0 : null, S + 'MIN: NULL is not a zero.'], [nil ? least(plus) : null, S + 'MIN: what about ' + at(it.zero[0]) + '?'], [least(it.all), S + 'MIN: does this number belong to the other ' + c.place + '?']] : [[total(it.all), S + 'SUM: those are both together.'], [it.avg[p], S + 'SUM: that is the average.']]));
        return h;
      };
      var p = it.p, g = it.got[p], n = it.size[p], then = g.concat(range(0, n - g.length).map(function () { return 0; })), S = capital(c.place) + ' ' + (p + 1) + ', ', tag = c.place + ' ' + (p + 1) + ': ';
      return {
        spec: { table: c.t, at: c.at, place: c.place, col: X, rows: it.rows, last: last, zeros: p + 1 },
        stem: [
          P(c.say),
          DB([rowsOf(c.t, [c.at, c.place, X], it.rows, { keys: false })]),
          SQL(['SELECT ' + c.place + ', COUNT(*),', '       COUNT(' + X + '),', '       AVG(' + X + '), ' + L, 'FROM ' + c.t, 'GROUP BY ' + c.place + ';'])
        ],
        parts: [
          part('What does the query print?', [line(0), line(1)], { show: [TABLE([c.place, 'added up', 'values', 'average'], [0, 1].map(function (i) { return [String(i + 1), nf(total(it.got[i])), String(it.got[i].length), nf(total(it.got[i])) + ' ÷ ' + it.got[i].length + ' = ' + it.avg[i]]; }))] }),
          part('A helper does not like ' + code('NULL') + ' and types 0 in each of these cells. What does the query print now for ' + c.place + ' ' + (p + 1) + '?', [[
            num(tag + '`COUNT(' + X + ')`', n, [[g.length, S + 'COUNT(' + X + '): is a 0 that somebody has typed a value?']]),
            num(tag + '`AVG(' + X + ')`', it.asZero, [[it.avg[p], S + 'AVG: how many values are there now?'], [total(g), S + 'AVG: that is the sum.']]),
            num(tag + '`' + L + '`', lastOf(then), last === 'MIN' ? [[lastOf(g), S + 'MIN: is there a smaller value in the column now?']] : [[it.asZero, S + 'SUM: that is the average.'], [total(it.all), S + 'SUM: those are both together.']])
          ]], { why: 'NULL says that nobody knows. A 0 says that somebody has counted, and that there was none.' }),
          part('Now the table as it was, with ' + code('NULL') + '. What is ' + code('AVG(' + X + ')') + ' of the whole table, without ' + code('GROUP BY') + '? And what comes out if you add the two averages of the query and halve the sum?', [[
            num('the whole table', it.whole, [[it.half, 'The whole table: does each ' + c.place + ' have equally many values?'], [two(total(it.all) / it.rows.length), 'The whole table: by how many have you divided? NULL is left out.'], [total(it.all), 'The whole table: that is the sum.']]),
            num('half of the two averages', it.half, [[it.whole, 'Half of the two: take the averages themselves, and not the values.'], [two(it.avg[0] + it.avg[1]), 'Half of the two: halve it.']])
          ]], { why: even ? (it.got[0].length === it.got[1].length ? 'Both are the same here, because each ' + c.place + ' has equally many values: ' + it.got[0].length + '.' : 'Both are the same here by luck.') : 'All values together: ' + nf(total(it.all)) + ' ÷ ' + it.all.length + ' = ' + it.whole + '. One average stands for ' + K.many(it.got[0].length, 'value', 'values') + ', the other one for ' + it.got[1].length + ', and half of the two gives both the same weight.' })
        ]
      };
    }
  });

  // ---------- two databases, and a query as a list of its clauses: what it says in SQL, and what it shows ----------
  // The rows are those of code/tuners.json and code/caves.json, which the page runs the typed query on.
  var BASE = {
    tuners: {
      cols: { Piano: ['piano_id', 'square', 'made'], Tuner: ['tuner_id', 'town'], Tuning: ['tuning_id', 'piano_id', 'tuner_id', 'minutes'] },
      print: { Piano: [[1, 'Market', 1921], [2, 'Market', 1934], [3, 'Station', 1908], [4, 'Station', 1965], [5, 'Bridge', 1950], [6, 'Theatre', 1972], [7, 'Theatre', 1946]],
        Tuner: [[1, 'Elmby'], [2, 'Norden'], [3, 'Elmby'], [4, 'Sandau'], [5, 'Varby']],
        Tuning: [[21, 1, 1, 90], [22, 3, 2, 75], [23, 1, 3, 60], [24, 6, 1, 90], [25, 2, 4, 120], [26, 1, 2, 75], [27, 3, 1, 105], [28, 4, 3, 60], [29, 6, 2, 45], [30, 4, 4, 60]] },
      second: { Piano: [[1, 'Market', 1921], [2, 'Bridge', 1934], [3, 'Station', 1950], [4, 'Park', 1965], [5, 'Bridge', 1949], [6, 'Theatre', 1972], [7, 'Park', 1911], [8, 'Market', 1960], [9, 'Station', 1938]],
        Tuner: [[1, 'Norden'], [2, 'Elmby'], [3, 'Varby'], [4, 'Elmby'], [5, 'Sandau'], [6, 'Norden']],
        Tuning: [[41, 2, 1, 60], [42, 2, 2, 45], [43, 5, 3, 60], [44, 8, 1, 75], [45, 8, 1, 90], [46, 3, 2, 120], [47, 9, 4, 30], [48, 2, 3, 105], [49, 3, 1, 60], [50, 6, 2, 75], [51, 9, 3, 90], [52, 9, 2, 45], [53, 8, 4, 120]] }
    },
    caves: {
      cols: { Cave: ['cave_id', 'valley', 'metres'], Trip: ['trip_id', 'cave_id', 'people', 'hours'] },
      print: { Cave: [[1, 'North', 850], [2, 'North', 300], [3, 'East', 1400], [4, 'East', 260], [5, 'East', 700], [6, 'South', 480], [7, 'West', 150]],
        Trip: [[31, 1, 4, 5], [32, 3, 6, 8], [33, 1, 3, 4], [34, 2, 8, 2], [35, 5, 5, 6], [36, 6, 2, 3], [37, 3, 4, 10], [38, 1, 5, 4], [39, 6, 6, 3], [40, 3, 4, 7], [41, 5, 3, 4]] },
      second: { Cave: [[1, 'South', 850], [2, 'North', 540], [3, 'West', 300], [4, 'East', 1260], [5, 'South', 700], [6, 'High', 480], [7, 'West', 920], [8, 'East', 210], [9, 'North', 330]],
        Trip: [[61, 1, 5, 4], [62, 1, 2, 9], [63, 3, 4, 3], [64, 4, 7, 5], [65, 5, 3, 2], [66, 2, 6, 7], [67, 7, 4, 4], [68, 2, 3, 3], [69, 4, 3, 2], [70, 4, 9, 1], [71, 7, 8, 6], [72, 3, 5, 5], [73, 2, 4, 8], [74, 7, 2, 3]] }
    }
  };
  // a query: { db, p, c: parent and child, key, how: 'JOIN' or 'LEFT JOIN', free: no ON, where: [[column, sign, value]], by, show, limit: [what, sign, n], order: what, up }
  function but(q, change) { var o = {}, k; for (k in q) o[k] = q[k]; for (k in change) o[k] = change[k]; return o; }
  function wording(q) {
    var out = ['SELECT ' + q.show.join(', '), 'FROM ' + q.p, q.how + ' ' + q.c + (q.free ? '' : ' ON ' + q.c + '.' + q.key + ' = ' + q.p + '.' + q.key)];
    if (q.where && q.where.length) out.push('WHERE ' + q.where.map(function (w) { return w.join(' '); }).join(' AND '));
    out.push('GROUP BY ' + q.by);
    if (q.limit) out.push('HAVING ' + q.limit.join(' '));
    if (q.order) out.push('ORDER BY ' + q.order + (q.up ? '' : ' DESC'));
    out[out.length - 1] += ';';
    return out;
  }
  function holds(v, sign, n) { return v !== null && { '>': v > n, '>=': v >= n, '<': v < n, '<=': v <= n, '=': v === n }[sign]; }
  function tablesOf(db, which) { // the rows with their columns by name
    var b = BASE[db], out = {};
    Object.keys(b.cols).forEach(function (t) { out[t] = b[which][t].map(function (x) { var o = {}; b.cols[t].forEach(function (c, i) { o[c] = x[i]; }); return o; }); });
    return out;
  }
  function joined(q, d) { // one row of the parent beside one of the child. With LEFT, a parent without a partner stands beside nothing
    var out = [];
    d[q.p].forEach(function (p) {
      var mine = d[q.c].filter(function (c) { return q.free || c[q.key] === p[q.key]; });
      mine.forEach(function (c) { out.push({ p: p, c: c }); });
      if (!mine.length && q.how === 'LEFT JOIN') out.push({ p: p, c: null });
    });
    return out;
  }
  function cell(q, row, name) { var x = name.split('.').pop(); return x in row.p ? row.p[x] : row.c ? row.c[x] : null; }
  function worth(q, what, rows) { // COUNT(*), SUM(x), ... of the rows of one group, or the column of the group
    var m = /^(COUNT|SUM|AVG|MIN|MAX)\((.*?)\)( \/ COUNT\(\*\))?$/.exec(what);
    if (!m) return cell(q, rows[0], what);
    if (m[2] === '*') return rows.length;
    var v = rows.map(function (x) { return cell(q, x, m[2]); }).filter(function (x) { return x !== null; });
    if (m[3]) return Math.floor(total(v) / rows.length);                                  // a whole number divided by a whole number stays whole
    return m[1] === 'COUNT' ? v.length : !v.length ? null : m[1] === 'SUM' ? total(v) : m[1] === 'AVG' ? total(v) / v.length : m[1] === 'MIN' ? least(v) : most(v);
  }
  function answer(q, d) { // the rows that the query shows, group by group in the order of the groups
    var groups = [], keys = [];
    joined(q, d).filter(function (x) { return (q.where || []).every(function (w) { return holds(cell(q, x, w[0]), w[1], w[2]); }); }).forEach(function (x) {
      var k = cell(q, x, q.by), i = keys.indexOf(k);
      if (i < 0) { keys.push(k); groups.push([x]); } else groups[i].push(x);
    });
    groups = groups.map(function (g, i) { return [keys[i], g]; }).sort(function (a, b) { return a[0] < b[0] ? -1 : 1; }).map(function (x) { return x[1]; });
    if (q.limit) groups = groups.filter(function (g) { return holds(worth(q, q.limit[0], g), q.limit[1], q.limit[2]); });
    if (q.order) groups = groups.map(function (g, i) { return [worth(q, q.order, g), i, g]; }).sort(function (a, b) { return (q.up ? a[0] - b[0] : b[0] - a[0]) || a[1] - b[1]; }).map(function (x) { return x[2]; });
    return groups.map(function (g) { return q.show.map(function (s) { return worth(q, s, g); }); });
  }
  function told(rows) { return rows.map(function (x) { return x.map(function (v) { return v === null ? '-' : typeof v === 'number' ? String(two(v)) : v; }).join('|'); }); }
  // the code that the judge gives a wrong query, or '' when it shows what the model shows, on both sets of rows
  function verdict(model, q) {
    if (model.show.length !== q.show.length) return 'columns';
    for (var i = 0; i < 2; i++) {
      var d = tablesOf(model.db, i ? 'second' : 'print'), A = answer(model, d), B = answer(q, d), want = told(A), more = told(B), at = model.show.indexOf(model.order);
      var less = want.filter(function (x) { var j = more.indexOf(x); if (j >= 0) more.splice(j, 1); return j < 0; });
      if (more.length || less.length) return i ? 'second' : more.length ? 'extra' : 'missing';
      if (model.order && told(A.map(function (x) { return [x[at]]; })).join() !== told(B.map(function (x) { return [x[at]]; })).join()) return i ? 'second' : 'order';
    }
    return '';
  }
  // [[a wrong query, its hint], ...] as K.SQL wants them: none that is right, and none that shows the same as one before it
  function wrongs(model, list) {
    var seen = [];
    return list.map(function (x) {
      if (!x) return null;
      if (!x[1]) return [wording(x[0]).join('\n'), 'error'];
      var v = verdict(model, x[0]), shows = ['print', 'second'].map(function (w) { var s = told(answer(x[0], tablesOf(model.db, w))); return (model.order ? s : s.sort()).join(); }).join(' & ');
      if (!v || has(seen, shows)) return null;
      seen.push(shows);
      return [wording(x[0]).join('\n'), v, x[1]];
    }).filter(Boolean);
  }
  // a statement that changes the rows: { s: 'add', t, row } or { s: 'drop', t, id } or { s: 'move', t, id, col, to }
  function typed(db, c) {
    var id = BASE[db].cols[c.t][0];
    return c.s === 'add' ? 'INSERT INTO ' + c.t + ' VALUES (' + c.row.map(function (x) { return typeof x === 'string' ? "'" + x + "'" : x; }).join(', ') + ');' : c.s === 'drop' ? 'DELETE FROM ' + c.t + ' WHERE ' + id + ' = ' + c.id + ';' : 'UPDATE ' + c.t + ' SET ' + c.col + ' = ' + c.to + ' WHERE ' + id + ' = ' + c.id + ';';
  }
  function changed(db, c) { // the tables afterwards
    var d = tablesOf(db, 'print'), cols = BASE[db].cols[c.t];
    if (c.s === 'add') { var o = {}; cols.forEach(function (x, i) { o[x] = c.row[i]; }); d[c.t].push(o); }
    if (c.s === 'drop') d[c.t] = d[c.t].filter(function (x) { return x[cols[0]] !== c.id; });
    if (c.s === 'move') d[c.t].forEach(function (x) { if (x[cols[0]] === c.id) x[c.col] = c.to; });
    return d;
  }
  function drawn(db, t) { // a table of the book's rows, with the key and the foreign key marked
    return rowsOf(t, BASE[db].cols[t].map(function (x, i) { return i === 0 ? '_' + x : t === 'Tuning' || t === 'Trip' ? (/_id$/.test(x) ? x + '*' : x) : x; }), BASE[db].print[t]);
  }
  var STORY = {
    tuners: 'Old pianos stand in the squares of a town, and everybody may play them. Each row of Tuning is one visit: which piano, by which tuner, and how many minutes it took.',
    caves: 'A caving club writes down its trips. Each row of Trip is one trip: to which cave, with how many people, and for how many hours.'
  };

  // ---------- question 4, typed: whoever has none gets a row, and a 0 ----------
  var SIDE = {
    piano: { db: 'tuners', p: 'Piano', key: 'piano_id', by: 'Piano.piano_id', name: 'piano', many: 'pianos', list: 'the number of each piano, and how often it has been tuned', none: 'which pianos nobody has tuned yet', zero: 'A piano that nobody has tuned gets a 0.' },
    tuner: { db: 'tuners', p: 'Tuner', key: 'tuner_id', by: 'Tuner.tuner_id', name: 'tuner', many: 'tuners', list: 'the number of each tuner, and how often this tuner has come', none: 'which tuners have not come yet', zero: 'A tuner who has not come yet gets a 0.' },
    square: { db: 'tuners', p: 'Piano', key: 'piano_id', by: 'square', name: 'square', many: 'squares', group: true, list: 'the name of each square, and how often a piano has been tuned there', none: 'in which squares nobody has tuned a piano yet', zero: 'A square where nobody has tuned a piano gets a 0.' },
    town: { db: 'tuners', p: 'Tuner', key: 'tuner_id', by: 'town', name: 'town', many: 'towns', group: true, list: 'the name of each town, and how often a tuner has come from there', none: 'from which towns no tuner has come yet', zero: 'A town from which no tuner has come gets a 0.' },
    cave: { db: 'caves', p: 'Cave', key: 'cave_id', by: 'Cave.cave_id', name: 'cave', many: 'caves', list: 'the number of each cave, and how many trips have gone there', none: 'which caves have had no trip yet', zero: 'A cave without a trip gets a 0.' },
    valley: { db: 'caves', p: 'Cave', key: 'cave_id', by: 'valley', name: 'valley', many: 'valleys', group: true, list: 'the name of each valley, and how many trips have gone there', none: 'which valleys have had no trip yet', zero: 'A valley without a trip gets a 0.' }
  };
  var ABOUT = [
    { on: 'Piano', w: ['made', '<', 1960], say: 'made before 1960', not: 'that were made in 1960 or later' }, { on: 'Piano', w: ['made', '>', 1940], say: 'made after 1940', not: 'that were made in 1940 or earlier' }, { on: 'Piano', w: ['made', '>=', 1946], say: 'made in 1946 or later', not: 'that were made before 1946' },
    { on: 'Cave', w: ['metres', '<', 500], say: 'shorter than 500 metres', not: 'of 500 metres or more' }, { on: 'Cave', by: 'cave', w: ['metres', '>', 200], say: 'longer than 200 metres' }, { on: 'Cave', by: 'valley', w: ['metres', '<', 1000], not: 'of 1,000 metres or more' }, { on: 'Cave', w: ['metres', '<=', 700], say: 'of 700 metres or less', not: 'longer than 700 metres' }
  ];
  var SHAPES = []; // every list that can be asked for: of what, and which form
  Object.keys(SIDE).forEach(function (s) { ['all', 'none', 'few', 'order'].forEach(function (f) { SHAPES.push([s, f]); }); ABOUT.forEach(function (a, i) { if (a.on === SIDE[s].p && (!a.by || a.by === s)) SHAPES.push([s, 'where', i]); }); });
  function rowsNow(q, d) { return joined(but(q, { how: 'LEFT JOIN' }), d).length; }
  kind('A3.3.4', {
    id: 'zero', q: 4, land: 2, form: 'Zhng it', tag: 'one word more', keeps: 'two tables, and somebody without a partner', list: range(0, 60),
    make: function (r, item) {
      var no = place(this, item), at = no * 11 % SHAPES.length, shape = SHAPES[at], S = SIDE[shape[0]], form = shape[1], about = form === 'where' ? ABOUT[shape[2]] : null, C = S.db === 'tuners' ? 'Tuning' : 'Trip', cid = BASE[S.db].cols[C][0], child = S.db === 'tuners' ? ['tuning', 'tunings'] : ['trip', 'trips'], n = 'COUNT(' + cid + ')', who = S.db === 'tuners' ? 'The town hall' : 'The club';
      var few = form === 'few' ? (S.group ? 3 : 2) : 0;
      var model = { db: S.db, p: S.p, c: C, key: S.key, how: 'LEFT JOIN', by: S.by, show: form === 'none' ? [S.by] : [S.by, n], where: about ? [about.w] : [], limit: form === 'none' ? [n, '=', 0] : few ? [n, '<', few] : null, order: form === 'order' ? n : null };
      var star = function (q) { var s = function (x) { return x === n ? 'COUNT(*)' : x; }; return but(q, { show: q.show.map(s), limit: q.limit ? [s(q.limit[0]), q.limit[1], q.limit[2]] : null, order: q.order ? s(q.order) : null }); };
      var helper = star(but(model, { how: 'JOIN' })), d = tablesOf(S.db, 'print'), parents = BASE[S.db].print[S.p], kids = BASE[S.db].print[C], k = BASE[S.db].cols[C].indexOf(S.key), now = rowsNow(model, d), kidsOf = function (id) { return kids.filter(function (x) { return x[k] === id; }); };
      // the number of a group that COUNT(*) gets wrong, without the limit: what LEFT alone gives, and what is right
      var free = but(model, { limit: null, order: null, show: [S.by, 'COUNT(*)', n] }), off = answer(free, d).filter(function (x) { return x[1] !== x[2]; }), ask = r.pick(off), name = S.group ? ask[0] : S.name + ' ' + ask[0];
      var lone = parents.filter(function (p) { return !kidsOf(p[0]).length; }), busy = parents.filter(function (p) { return kidsOf(p[0]).length > 1; }), single = parents.filter(function (p) { return kidsOf(p[0]).length === 1; });
      var event = function (sort) { // one statement, and where the count slips
        var id = kids[kids.length - 1][0] + 1, row = function (to) { var v = S.db === 'tuners' ? [id, r.int(1, 7), r.int(1, 5), 15 * r.int(3, 8)] : [id, 0, r.int(2, 8), r.int(2, 9)]; v[k] = to; return v; }, p = r.pick(lone), b = r.pick(busy), one = r.pick(single), L = SIDE[S.p.toLowerCase()].name + ' ';
        if (sort === 'first') return { c: { s: 'add', t: C, row: row(p[0]) }, hint: 'what happens to the row with NULL that ' + L + p[0] + ' had?' };
        if (sort === 'next') return { c: { s: 'add', t: C, row: row(b[0]) }, hint: 'had ' + L + b[0] + ' a row with NULL before?' };
        if (sort === 'parent') return { c: { s: 'add', t: S.p, row: S.p === 'Piano' ? [8, r.pick(['Market', 'Station', 'Bridge', 'Theatre']), r.int(1905, 1975)] : S.p === 'Tuner' ? [6, r.pick(['Elmby', 'Norden', 'Sandau', 'Varby'])] : [8, r.pick(['North', 'East', 'South', 'West']), 10 * r.int(12, 140)] }, hint: 'what does LEFT JOIN do with ' + L + (parents.length + 1) + '?' };
        if (sort === 'only') return one ? { c: { s: 'drop', t: C, id: kidsOf(one[0])[0][0] }, hint: 'what does LEFT JOIN do with ' + L + one[0] + ' now?' } : null;
        if (sort === 'less') return { c: { s: 'drop', t: C, id: r.pick(kidsOf(b[0]))[0] }, hint: 'does ' + L + b[0] + ' still have a partner?' };
        if (sort === 'gone') return { c: { s: 'drop', t: S.p, id: p[0] }, hint: 'did ' + L + p[0] + ' have a row?' };
        if (sort === 'move') return { c: { s: 'move', t: C, id: r.pick(kidsOf(b[0]))[0], col: S.key, to: p[0] }, hint: 'count the rows of ' + L + b[0] + ' and of ' + L + p[0] + ', before and after.' };
        return one ? { c: { s: 'move', t: C, id: kidsOf(one[0])[0][0], col: S.key, to: p[0] }, hint: 'count the rows of ' + L + one[0] + ' and of ' + L + p[0] + ', before and after.' } : null;
      };
      var TWO = [['first', 'next'], ['only', 'less'], ['parent', 'first'], ['move', 'next'], ['gone', 'only'], ['first', 'less'], ['parent', 'move'], ['gone', 'next'], ['swap', 'less'], ['first', 'gone']][(no + Math.floor(no / 10)) % 10];
      var two2 = until(function () { var e = r.shuffle(TWO).map(event); if (!e[0]) e[0] = event('first'); if (!e[1]) e[1] = event('next'); return typed(S.db, e[0].c) !== typed(S.db, e[1].c) && rowsNow(model, changed(S.db, e[0].c)) !== rowsNow(model, changed(S.db, e[1].c)) ? e : null; });
      var wish = {
        all: who + ' wants one list of all ' + S.many + ': ' + S.list + '. ' + S.zero, none: who + ' wants to know ' + S.none + '. Show only ' + (S.group ? 'the names of the ' + S.many : 'their numbers') + '.',
        few: who + ' wants a list of the ' + S.many + ' with fewer than ' + few + ' ' + child[1] + ': ' + S.list + '. ' + S.zero, order: who + ' wants one list of all ' + S.many + ', with the highest number of ' + child[1] + ' at the top: ' + S.list + '. ' + S.zero,
        where: about ? (S.group ? who + ' wants one list of all ' + S.many + ': ' + S.list + '. Leave out the ' + SIDE[S.p.toLowerCase()].many + ' ' + about.not + '. ' + S.zero : who + ' wants one list of all ' + S.many + ' ' + (/^made/.test(about.say) ? 'that were ' : /^of/.test(about.say) ? '' : 'that are ') + about.say + ': ' + S.list + '. ' + S.zero) : ''
      }[form];
      var bad = wrongs(model, [
        [but(model, { how: 'JOIN' }), 'What does JOIN do with a ' + SIDE[S.p.toLowerCase()].name + ' that has no partner in ' + C + '?'],
        [star(model), 'What does COUNT(*) count where a row of ' + S.p + ' stands beside nothing?'],
        about ? [but(model, { where: [] }), 'Which ' + SIDE[S.p.toLowerCase()].many + ' does the wish leave out?'] : null,
        about ? [but(model, { where: [[about.w[0], { '<': '<=', '<=': '<', '>': '>=', '>=': '>' }[about.w[1]], about.w[2]]] }), 'What does the wish say about exactly ' + (about.on === 'Cave' ? nf(about.w[2]) + ' metres' : about.w[2]) + '?'] : null,
        S.group ? [but(model, { by: S.p + '.' + S.key }), 'One ' + S.name + ' can have more than one ' + SIDE[S.p.toLowerCase()].name + '. What should one group be?'] : null,
        few ? [but(model, { limit: [n, '<=', few] }), 'Is ' + few + ' fewer than ' + few + '?'] : null,
        few ? [but(model, { limit: null }), 'Which clause has a limit for groups?'] : null,
        form === 'order' ? [but(model, { up: true }), 'Which end of the list comes first?'] : null,
        form === 'order' ? [but(model, { order: null }), 'Which clause puts the rows in order?'] : null
      ]);
      var all = parents.length, hints = function (e, i) {
        var n1 = rowsNow(model, changed(S.db, e.c)), L = 'After line ' + (i + 1) + ': ';
        return num('after line ' + (i + 1), n1, [now, now + 1, now - 1, now + 2, now - 2].map(function (x) { return [x, L + e.hint]; }));
      };
      return {
        spec: { side: shape[0], form: form, few: few, about: about ? about.w : [], ask: ask[0], lines: two2.map(function (e) { return typed(S.db, e.c); }) },
        stem: [
          P(STORY[S.db]), DB([drawn(S.db, S.p), drawn(S.db, C)]),
          P('**The wish:** ' + wish), P('The helper has typed this. ' + (answer(helper, d).length ? 'The list is too short.' : 'It shows no row at all.')),
          SQL([].concat.apply([], wording(helper).map(function (l) { return /^JOIN/.test(l) ? [l.slice(0, l.indexOf(' ON ')), '  ' + l.slice(l.indexOf(' ON ') + 1)] : [l]; }))), TYPED(two2.map(function (e) { return typed(S.db, e.c); }), 'For the last question: two lines, each typed on its own')
        ],
        parts: [
          part('The helper puts the word ' + code('LEFT') + ' in front of ' + code('JOIN') + '. How many rows do ' + code('FROM') + ' and ' + code('LEFT JOIN') + ' make together? And what does ' + code('COUNT(*)') + ' give for ' + name + '?', [[
            num('rows', now, [[kids.length, 'Rows: what does LEFT keep that JOIN leaves out?'], [kids.length + all, 'Rows: does every ' + SIDE[S.p.toLowerCase()].name + ' get one row more, or only one without a partner?'], [kids.length * all, 'Rows: that would be every row of ' + S.p + ' beside every row of ' + C + '.'], [lone.length, 'Rows: those are only the new ones.']]),
            num('`COUNT(*)`', ask[1], [[ask[2], 'COUNT(*): does it count cells, or rows?'], [now, 'COUNT(*): that is the whole join. How many rows has the group of ' + name + '?']])
          ]]),
          part('Write the query that the wish needs.', [[K.SQL('your SQL', wording(model), model.order ? { db: S.db, kind: 'query', order: [1], bad: bad } : { db: S.db, kind: 'query', bad: bad })]]),
          part('Now the two lines in the last table above are typed, each on its own. How many rows do ' + code('FROM') + ' and ' + code('LEFT JOIN') + ' make after each of them?', [two2.map(hints)], { why: 'LEFT JOIN makes a row for each partner, and one row for whoever has none.' })
        ]
      };
    }
  });

  // ---------- question 6: a column of the one side, added up after a join ----------
  var JOINED = [
    { p: 'Castle', key: 'castle_id', g: 'county', x: 'rooms', c: 'Ghost', cid: 'ghost_id', one: 'castle', an: 'a castle', many: 'castles', kid: ['ghost', 'ghosts'], groups: ['Airdon', 'Belmoor', 'Corrick'], all: 'counties', lo: 6, hi: 40, step: 2,
      say: 'The tourist office wants to print two numbers for each county: how many ghosts its castles have, and how many rooms. A helper types one query for both.' },
    { p: 'Island', key: 'island_id', g: 'chain', x: 'people', c: 'Harbour', cid: 'harbour_id', one: 'island', an: 'an island', many: 'islands', kid: ['harbour', 'harbours'], groups: ['Inner', 'Outer', 'Seal'], all: 'chains', lo: 20, hi: 400, step: 10,
      say: 'The islands of a country lie in three chains. The ferry office wants two numbers for each chain: how many harbours its islands have, and how many people live there. A helper types one query for both.' },
    { p: 'Theatre', key: 'theatre_id', g: 'town', x: 'seats', c: 'Play', cid: 'play_id', one: 'theatre', an: 'a theatre', many: 'theatres', kid: ['play', 'plays'], groups: ['Aldham', 'Birkby', 'Corley'], all: 'towns', lo: 60, hi: 500, step: 20,
      say: 'A theatre can show more than one play a week. The radio wants two numbers for each town: how many plays its theatres show this week, and how many seats the theatres have. A helper types one query for both.' }
  ];
  kind('A3.3.4', {
    id: 'twice', q: 6, land: 2, form: 'Sabo', tag: 'one column more in line 1', bug: true, keeps: 'two tables, and a join', list: range(0, 60),
    make: function (r, item) {
      var at = place(this, item), c = JOINED[at % 3], lonely = Math.floor(at / 3) % 3 === 2, twins = Math.floor(at / 3) % 2 === 0, it = until(function () {
        var n = r.int(6, 7), base = 10 * r.int(0, 4), parents = range(1, n + 1).map(function (i) { return [i, r.pick(c.groups), c.step * r.int(Math.ceil(c.lo / c.step), Math.floor(c.hi / c.step))]; }), kids, id = base;
        if (twins) { var a = r.pick(parents), b = r.pick(parents.filter(function (x) { return x[1] === a[1] && x !== a; }).concat([null])); if (!b) return null; b[2] = a[2]; }
        kids = [];
        parents.forEach(function (x) { range(0, r.pick([0, 1, 1, 1, 2, 2, 3])).forEach(function () { kids.push(x[0]); }); });
        kids = r.shuffle(kids).map(function (x) { id += 1; return [id, x]; });
        var s = {}, ok = true;
        c.groups.forEach(function (g) {
          var mine = parents.filter(function (x) { return x[1] === g; }), m = mine.map(function (x) { return kids.filter(function (k) { return k[1] === x[0]; }).length; });
          s[g] = { mine: mine, m: m, count: total(m), real: total(col(mine, 2)), print: total(mine.map(function (x, i) { return x[2] * m[i]; })), dist: total(uniq(mine.filter(function (x, i) { return m[i]; }).map(function (x) { return x[2]; }))), alone: m.filter(function (x) { return !x; }).length };
          if (mine.length < 1 || mine.length > 3 || !total(m)) ok = false;
        });
        if (!ok || kids.length < 8 || kids.length > 11) return null;
        var none = c.groups.filter(function (g) { return s[g].alone; }), right = c.groups.filter(function (g) { return s[g].print === s[g].real; });
        if (right.length !== 1 || s[right[0]].mine.length < 2 || (lonely ? none.length !== 1 : none.length)) return null;
        if (!s[right[0]].m.every(function (x) { return x === 1; })) return null;
        var rest = c.groups.filter(function (g) { return g !== right[0]; }), ask = lonely ? none[0] : r.pick(rest);
        // for DISTINCT: a group where two parents have the same number and a partner each, or one where no two have
        var same = rest.filter(function (g) { var v = col(s[g].mine.filter(function (x, i) { return s[g].m[i]; }), 2); return uniq(v).length < v.length; }), d = twins ? same : rest.filter(function (g) { return s[g].mine.length > 1 && s[g].dist === s[g].real; });
        if (!d.length || (!twins && same.length)) return null;
        if (s[ask].count === s[ask].mine.length || c.groups.some(function (g) { return s[g].print === s[g].dist && g !== right[0]; })) return null;
        return { parents: parents, kids: kids, s: s, right: right[0], ask: ask, d: r.pick(d) };
      });
      var s = it.s, A = s[it.ask], R = s[it.right], D = s[it.d], more = A.m.indexOf(most(A.m)), big = A.mine[more], alone = A.mine[A.m.indexOf(0)], word = function (x) { return c.one + ' ' + x[0]; };
      // reasons that do not hold, or that do not matter: only those that are false for this group stand there
      var counts = c.groups.map(function (g) { return s[g].count; }), sizes = c.groups.map(function (g) { return s[g].mine.length; }), v = col(R.mine, 2), why = 'each of its ' + c.many + ' has one ' + c.kid[0];
      var others = [['it has only one ' + c.one + ' in the table', R.mine.length === 1], ['its ' + c.many + ' have equally many ' + c.x, uniq(v).length === 1], ['it has the fewest ' + c.kid[1] + ' of all', R.count === least(counts)], ['it has the most ' + c.many + ' of all', R.mine.length === most(sizes)], ['it has more ' + c.kid[1] + ' than ' + c.many, false]].filter(function (x) { return !x[1]; }).map(function (x) { return x[0]; });
      var reasons = r.shuffle([why].concat(r.sample(others, 2))), hint = capital(it.right) + ': how often does each of its ' + c.many + ' stand in the joined rows?';
      var diff = D.dist === D.real ? 'right' : 'too low';
      return {
        spec: { parent: c.p, key: c.key, group: c.g, x: c.x, child: c.c, kid: c.kid[1], parents: it.parents, kids: it.kids, ask: it.ask, distinct: it.d, reasons: reasons, words: [c.one, c.many, c.kid[0], c.kid[1]] },
        stem: [
          P(c.say),
          DB([rowsOf(c.p, ['_' + c.key, c.g, c.x], it.parents), rowsOf(c.c, ['_' + c.cid, c.key + '*'], it.kids)]),
          SQL(['SELECT ' + c.g + ', COUNT(*), SUM(' + c.x + ')', 'FROM ' + c.p, 'JOIN ' + c.c, '  ON ' + c.c + '.' + c.key + ' =', '     ' + c.p + '.' + c.key, 'GROUP BY ' + c.g + ';'])
        ],
        parts: [
          part('What does ' + code('COUNT(*)') + ' count here? And which number stands there for ' + it.ask + '?', [[
            pick('it counts', [c.kid[1], c.many, c.all], c.kid[1], [[c.many, 'It counts: what is one row after the JOIN?'], [c.all, 'It counts: one of these is one group. What are the rows in it?']]),
            num('for ' + it.ask, A.count, [[A.mine.length, it.ask + ': those are its ' + c.many + '. What is a row after the JOIN?'], [it.kids.length, it.ask + ': those are the rows of all ' + c.all + '.']])
          ]]),
          part('Which sum does the query print for ' + it.ask + '? And how many ' + c.x + ' are there really?', [[
            num('the query prints', A.print, [[A.real, 'The query prints: how often does each ' + c.one + ' stand in the joined rows?'], [A.dist, 'The query prints: how often does ' + word(big) + ' stand in the joined rows?'], [A.print + (alone ? alone[2] : 0), alone ? 'The query prints: what does JOIN do with ' + c.an + ' that has no partner?' : 'The query prints: add once more.'], [total(c.groups.map(function (g) { return s[g].print; })), 'The query prints: those are all ' + c.all + ' together.']]),
            num('really', A.real, [[A.print, 'Really: read the table ' + c.p + ' alone.'], [A.dist, 'Really: read the table ' + c.p + ' alone. How many ' + c.many + ' does ' + it.ask + ' have?'], [alone ? A.real - alone[2] : null, 'Really: read the table ' + c.p + ' alone. How many ' + c.many + ' does ' + it.ask + ' have?'], [total(col(it.parents, 2)), 'Really: those are all ' + c.all + ' together.']])
          ]], { show: [TABLE([c.one, c.x, c.kid[1], 'in the sum'], A.mine.map(function (x, i) { return [String(x[0]), nf(x[2]), String(A.m[i]), A.m[i] ? A.m[i] + ' × ' + nf(x[2]) + ' = ' + nf(A.m[i] * x[2]) : 'not there']; }))] }),
          part('One of the three sums is right. Which one, and why?', [[
            pick('the sum is right for', c.groups, it.right, c.groups.map(function (g) { return [g, capital(g) + ': is there ' + c.an + ' that stands there twice, or not at all?']; })),
            pick('because', reasons, why, reasons.map(function (x) { return [x, 'Because: how often does each of its ' + c.many + ' stand in the joined rows?']; }))
          ]]),
          part('The helper types ' + code('SUM(DISTINCT ' + c.x + ')') + ' in line 1. Which number does ' + it.d + ' get now, and is it right?', [[
            num('the query prints', D.dist, [[D.print, 'The query prints: what does DISTINCT do with a number that comes back?'], [D.real, 'The query prints: does DISTINCT look at the ' + c.many + ', or at the numbers?'], [D.mine[0][2], 'The query prints: how many different numbers are there?']]),
            pick('this is', ['right', 'too low', 'too high'], diff, ['right', 'too low', 'too high'].map(function (x) { return [x, 'This is: add the ' + c.x + ' of ' + it.d + ' in the table ' + c.p + ', and compare.']; }))
          ]], { why: twins ? 'Two of its ' + c.many + ' have the same number of ' + c.x + '. DISTINCT keeps one of these numbers, so one ' + c.one + ' is lost.' + (D.alone ? ' The ' + c.one + ' without a ' + c.kid[0] + ' is missing as well.' : '') : 'Its ' + c.many + ' all have different numbers of ' + c.x + ', so DISTINCT does no harm here. One new ' + c.one + ' with a number that is there already would make it wrong.' })
        ]
      };
    }
  });

  // ---------- question 7: three lines, and one line for the whole ----------
  var THREE = [
    { t: 'Round', x: 'strokes', who: 'player', names: ['A', 'B', 'C'], row: 'rounds', people: 'players', range: [[8, 40], [38, 62]], low: [24, 34], high: [66, 110], unit: 1,
      say: 'A firm has three minigolf courses, A, B and C. In the table Round of each course, one row is one round: who played it, and how many strokes it took. In the evening each course asks its own table, and the office gets only these three lines:', whole: 'for all three courses together', ask: 'How many different players did the three courses have together? One player may have been on more than one course.' },
    { t: 'Fish', x: 'grams', who: 'angler', names: ['A', 'B', 'C'], row: 'fish', people: 'anglers', range: [[8, 40], [40, 120]], low: [12, 30], high: [150, 300], unit: 10,
      say: 'Three lakes, A, B and C, belong to one fishing club. In the table Fish of each lake, one row is one fish: who caught it, and how many grams it weighs. In the evening each lake asks its own table, and the club gets only these three lines:', whole: 'for all three lakes together', ask: 'How many different anglers did the three lakes have together? One angler may have been at more than one lake.' }
  ];
  // what the lines show: N COUNT(*), S SUM, L MIN, H MAX, A AVG, D COUNT(DISTINCT ...)
  var SHOWN = ['NSLD', 'NAH', 'ALH', 'SAH', 'NLD', 'SHAD', 'NAD', 'ALD', 'NSLH', 'SHD'];
  kind('A3.3.4', {
    id: 'whole', q: 7, land: 3, form: 'Can or not?', tag: 'three totals make one, or they do not', keeps: 'three lines, and no rows', list: range(0, 60),
    make: function (r, item) {
      var at = place(this, item), c = THREE[at % 2], shown = SHOWN[(at + 5 * Math.floor(at / 10)) % 10].split(''), sees = function (k) { return has(shown, k); }, aim = ['too low', 'too high', 'right', 'too high', 'too low', 'too low', 'too high'][at % 7], it = until(function () {
        var n = [0, 1, 2].map(function () { return r.int(c.range[0][0], c.range[0][1]); }), a = [0, 1, 2].map(function () { return c.unit * r.int(c.range[1][0], c.range[1][1]); }), s, lo, hi, d, N, S;
        if (aim === 'right') n = [n[0], n[0], n[0]];
        s = n.map(function (x, i) { return x * a[i]; }); N = total(n); S = total(s);
        lo = a.map(function () { return c.unit * r.int(c.low[0], c.low[1]); }); hi = a.map(function () { return c.unit * r.int(c.high[0], c.high[1]); }); d = n.map(function (x) { return r.int(Math.ceil(x / 3), x - 2); });
        if (S % N || total(a) % 3 || uniq(a).length < 3 || uniq(lo).length < 3 || uniq(hi).length < 3 || uniq(d).length < 3) return null;
        var half = total(a) / 3, real = S / N;
        if ((half < real ? 'too low' : half > real ? 'too high' : 'right') !== aim) return null;
        if (aim !== 'right' && uniq(n).length < 3) return null;
        return { n: n, a: a, s: s, lo: lo, hi: hi, d: d, N: N, S: S, real: real, half: half };
      });
      var X = c.x, NAME = { N: 'COUNT(*)', S: 'SUM(' + X + ')', L: 'MIN(' + X + ')', H: 'MAX(' + X + ')', A: 'AVG(' + X + ')', D: 'COUNT(DISTINCT ' + c.who + ')' }, rows = { N: it.n, S: it.s, L: it.lo, H: it.hi, A: it.a, D: it.d };
      var two3 = ['N', 'S', 'A'].filter(sees).length >= 2, can = { N: sees('N') || two3, S: sees('S') || two3, A: two3, L: sees('L'), H: sees('H') }, real = { N: it.N, S: it.S, A: it.real, L: least(it.lo), H: most(it.hi) };
      var box = function (k) {
        var n = code(NAME[k]), S = NAME[k] + ': ', w = [], put = function (v, say) { if (v != null && exact(v)) w.push([String(two(v)), S + say], [nf(two(v)), S + say]); }, ok = can[k] ? [String(real[k])].concat(real[k] >= 1000 ? [nf(real[k])] : []) : ['cannot'];
        if (can[k]) w.push(['cannot', S + (sees(k) ? (k === 'A' ? 'the lines have more than the averages. What else do they show?' : 'the three numbers stand in the lines. What do you do with them?') : 'which two of the numbers in a line give it?')]);
        if (k === 'N' || k === 'S') { if (sees(k)) put(two(total(rows[k]) / 3), 'do you need the average of the three?'); }
        if (k === 'A') { if (sees('A')) put(it.half, 'do all three lines stand for equally many ' + c.row + '?'); if (!can.A && sees('S')) put(it.S / 3, 'by what do you have to divide? Is it in the lines?'); if (!can.A && sees('N') && sees('D')) put(null, ''); }
        if (k === 'L') { if (sees('L')) { put(total(it.lo), 'does it help to add these up?'); put(most(it.lo), 'which of the three is the smallest?'); put(mean(it.lo), 'do you need the average of the three?'); } else if (sees('A')) put(least(it.a), 'is the smallest average also the smallest value?'); }
        if (k === 'H') { if (sees('H')) { put(total(it.hi), 'does it help to add these up?'); put(least(it.hi), 'which of the three is the largest?'); put(mean(it.hi), 'do you need the average of the three?'); } else if (sees('A')) put(most(it.a), 'is the largest average also the largest value?'); }
        return K.text(n, ok, w, can[k] ? nf(real[k]) : 'cannot');
      };
      var boxes = ['N', 'S', 'A', 'L', 'H'].map(box); K.sameWidth(boxes);
      var lines = shown.map(function (k) { return [code(NAME[k])].concat(rows[k].map(nf)); }), parts = [
        part('Which of these numbers can be worked out from the three lines, ' + c.whole + '? Type the number, or the word cannot.', [boxes.slice(0, 3), boxes.slice(3)], { show: [TABLE(['', 'together', 'because'], [
          ['N', sees('N') ? it.n.map(nf).join(' + ') : 'each sum, divided by its average'], ['S', sees('S') ? it.s.map(nf).join(' + ') : 'each count, times its average'], ['A', nf(it.S) + ' ÷ ' + nf(it.N)], ['L', 'the smallest of the three'], ['H', 'the largest of the three']
        ].map(function (x) { return [code(NAME[x[0]]), can[x[0]] ? nf(real[x[0]]) : 'cannot', can[x[0]] ? x[1] : { N: 'the sum and the average would give it', S: 'the count and the average would give it', A: 'the sum and the count would give it', L: 'only the rows would show it', H: 'only the rows would show it' }[x[0]]]; }))] })];
      if (sees('D')) parts.push(part(c.ask, [[
        num('at least', most(it.d), [[least(it.d), 'At least: can all the ' + c.people + ' of the largest line be among these?'], [total(it.d), 'At least: that is right when nobody went to more than one. Can there be fewer?'], [1, 'At least: how many different ' + c.people + ' does one line alone show?']]),
        num('at most', total(it.d), [[most(it.d), 'At most: that is right when all the others are among these. Can there be more?'], [it.N, 'At most: those are the ' + c.row + '.']])
      ]]));
      if (sees('A')) parts.push(part('A helper adds the three averages and divides by 3. What comes out, and is that the average ' + c.whole + '?', [[
        num('what comes out', it.half, [[can.A ? it.real : null, 'What comes out: do what the helper does.'], [total(it.a), 'What comes out: divide by 3.']]),
        pick('this is', ['the right average', 'too low', 'too high', 'nobody can say'], !can.A ? 'nobody can say' : aim === 'right' ? 'the right average' : aim, ['the right average', 'too low', 'too high', 'nobody can say'].map(function (x) { return [x, can.A ? 'This is: what is the sum of all ' + X + ', and how many ' + c.row + ' are there?' : 'This is: how many ' + c.row + ' stand behind each of the three averages?']; }))
      ]], can.A && aim === 'right' ? { why: 'Here each line stands for ' + it.n[0] + ' ' + c.row + ', so the three averages have the same weight.' } : null));
      return {
        spec: { table: c.t, x: X, who: c.who, shown: shown.map(function (k) { return NAME[k]; }), lines: shown.map(function (k) { return rows[k]; }) },
        stem: [P(c.say), TABLE([''].concat(c.names), lines)], parts: parts
      };
    }
  });

  // ---------- question 8: back from an average to one person ----------
  var SCREEN = [
    { t: 'Worker', g: 'team', x: 'days', groups: ['Office', 'Kitchen', 'Drivers', 'Garden', 'Workshop', 'Night shift'], lo: 0, hi: 15, head: 'average days ill',
      say: 'A firm shows on a screen how many days its people were ill last year: one line for each team, and no name.', query: ['SELECT team, COUNT(*),', '       AVG(days_ill)', 'FROM Worker', 'GROUP BY team;'], n: 'people',
      one: 'One team gives one person away. Which one, and how many days was this person ill?', pair: function (g, a) { return 'Two people work in the team ' + g + '. One of them was ' + (a ? 'ill for ' + K.many(a, 'day', 'days') : 'never ill') + ', and reads the screen. How many days was the other one ill?'; },
      step: function (g, up, n, a) { return 'A month later ' + (up ? 'one more person is in the team ' + g : 'one person has left the team ' + g) + ', and its line says ' + n + ' and ' + a + '. How many days was this person ill last year?'; }, label: 'days' },
    { t: 'Gift', g: 'street', x: 'dollars', groups: ['Elm Row', 'Mill Lane', 'Quay Street', 'Bridge Road', 'Church Hill', 'Long Lane'], lo: 1, hi: 40, head: 'average gift in dollars',
      say: 'A village collects for a new bell. Each house gives once. The page of the village shows one line for each street, and no house.', query: ['SELECT street, COUNT(*),', '       AVG(dollars)', 'FROM Gift', 'GROUP BY street;'], n: 'gifts',
      one: 'One street gives one house away. Which one, and how many dollars did this house give?', pair: function (g, a) { return 'Two houses in ' + g + ' gave something. The people of one of them know that they gave ' + K.many(a, 'dollar', 'dollars') + '. How many dollars did the other house give?'; },
      step: function (g, up, n, a) { return 'A week later ' + (up ? 'one more house in ' + g + ' has given something' : 'one house in ' + g + ' has taken its gift back') + ', and the line says ' + n + ' and ' + a + '. How many dollars was this gift?'; }, label: 'dollars' }
  ];
  kind('A3.3.4', {
    id: 'back', q: 8, land: 3, form: 'Gostan', tag: 'backwards', keeps: 'a table of averages, and no names', list: range(0, 60),
    make: function (r, item) {
      var at = place(this, item), c = SCREEN[at % 2], up = Math.floor(at / 2) % 2 === 0, k = [2, 3, 5, 2, 20, 4, 2][at % 7], it = until(function () {
        var names = r.shuffle(c.groups).slice(0, r.int(4, 5)), sizes = r.shuffle([1, 2, r.int(6, 14)].concat(range(3, names.length).map(function () { return r.int(3, 15); })));
        var lines = names.map(function (g, i) { var s = r.int(sizes[i] * c.lo, sizes[i] * Math.round(c.hi * (sizes[i] < 3 ? 1 : 0.6))); return [g, sizes[i], s]; });
        if (uniq(sizes).length < sizes.length || lines.some(function (l) { return !exact(l[2] / l[1]); })) return null;
        var one = lines.filter(function (l) { return l[1] === 1; })[0], pair = lines.filter(function (l) { return l[1] === 2; })[0], big = r.pick(lines.filter(function (l) { return l[1] > 5; })), known = r.int(c.lo, c.hi), other = pair[2] - known, who = r.int(c.lo, c.hi), n = big[1] + (up ? 1 : -1), s = big[2] + (up ? who : -who);
        if (other < c.lo || other > c.hi || other === known || s < 0 || s > n * c.hi || !exact(s / n) || one[2] === known || two(s / n) === two(big[2] / big[1])) return null;
        if (k > 2 && k < 20 && (big[1] < k || n < k)) return null;
        if (at % 2 && k > 2 && k < 20 && !lines.some(function (l) { return l[1] === k; })) return null;   // in half of these, one line has just enough
        return { lines: lines, one: one, pair: pair, big: big, known: known, other: other, who: who, n: n, avg: two(s / n), s: s };
      });
      var avg = function (l) { return two(l[2] / l[1]); }, left = it.lines.filter(function (l) { return l[1] >= k; }).length, finds = [it.one[1], it.pair[1], Math.min(it.big[1], it.n)].filter(function (n) { return n >= k; }).length, old = avg(it.big), others = it.lines.filter(function (l) { return l !== it.one; });
      return {
        spec: { table: c.t, by: c.g, x: c.x, lines: it.lines.map(function (l) { return [l[0], l[1], avg(l)]; }), known: it.known, pair: it.pair[0], big: it.big[0], now: [it.n, it.avg], min: k },
        stem: [P(c.say), SQL(c.query), TABLE([c.g, c.n, c.head], it.lines.map(function (l) { return [l[0], String(l[1]), String(avg(l))]; }))],
        parts: [
          part(c.one, [[
            pick('the ' + c.g, it.lines.map(function (l) { return l[0]; }), it.one[0], others.map(function (l) { return [l[0], 'The ' + c.g + ': how many ' + c.n + ' stand behind this average?']; })),
            num(c.label, it.one[2], others.map(function (l) { return [avg(l), capital(c.label) + ': how many ' + c.n + ' stand behind this average?']; }))
          ]]),
          part(c.pair(it.pair[0], it.known), [[num(c.label, it.other, [[avg(it.pair), 'That is the average of both.'], [it.pair[2], 'That is what both have together.'], [it.known, 'Would the average be ' + avg(it.pair) + ' then?']])]], { why: '2 × ' + avg(it.pair) + ' = ' + it.pair[2] + ', and ' + it.pair[2] + ' − ' + it.known + ' = ' + it.other + '.' }),
          part(c.step(it.big[0], up, it.n, it.avg), [[num(c.label, it.who, [[it.s, 'That is the sum after it. What was the sum before?'], [it.big[2], 'That is the sum before it. What is the sum after it?'], [it.avg, 'That is the new average.'], [old, 'That is the average before. Would it change then?'], [two(Math.abs(it.avg - old)), 'By so much the average moves. Work with the sums.']])]],
            { why: it.big[1] + ' × ' + old + ' = ' + it.big[2] + ' before, ' + it.n + ' × ' + it.avg + ' = ' + it.s + ' after, and ' + Math.max(it.s, it.big[2]) + ' − ' + Math.min(it.s, it.big[2]) + ' = ' + it.who + '.' }),
          part('From now on the query ends with ' + code('HAVING COUNT(*) >= ' + k) + '. How many lines of the table above are left? And how many of your three answers could somebody still find out?', [[
            num('lines', left, [[it.lines.length - left, 'Lines: those are the lines that go.'], [it.lines.length, 'Lines: which lines have fewer than ' + k + '?'], [it.lines.filter(function (l) { return l[1] > k; }).length, 'Lines: is ' + k + ' at least ' + k + '?']]),
            num('answers', finds, [[3 - finds, 'Answers: those are the ones that nobody can find out now.'], [3, 'Answers: which of the lines that you used is still there?'], [finds + 1, 'Answers: which of the lines that you used is still there?'], [finds - 1, 'Answers: which of the lines that you used is still there?']])
          ]])
        ]
      };
    }
  });

  // ---------- question 9, typed: a sentence, and the clauses that it needs ----------
  // how: the clause that a sentence names with "more than" or "at least". show: what stands beside the name
  var FIELD = {
    valley: { db: 'caves', p: 'Cave', c: 'Trip', key: 'cave_id', many: 'valleys', counts: 'A trip counts for the valley of its cave.', thing: ['trip', 'trips'], x: {
      hours: { SUM: ['the hours of all its trips together', 'whose trips took # hours together'], AVG: ['the average length of its trips in hours', 'whose trips took # hours on average'], MAX: ['the hours of its longest trip', 'whose longest trip took # hours'], MIN: ['the hours of its shortest trip', 'whose shortest trip took # hours'] },
      people: { AVG: ['the average number of people on its trips', 'with # people on a trip on average'], MAX: ['the number of people on its largest trip', 'whose largest trip had # people'] } },
      rows: [[['people', '>=', 4], 'Trips with fewer than 4 people do not count.'], [['hours', '>', 3], 'Trips of 3 hours or less do not count.'], [['people', '>', 3], 'Trips with 3 people or fewer do not count.'], [['metres', '>', 300], 'Trips to caves of 300 metres or less do not count.'], [['hours', '<', 8], 'Trips of 8 hours or more do not count.']] },
    square: { db: 'tuners', p: 'Piano', c: 'Tuning', key: 'piano_id', many: 'squares', counts: 'A tuning counts for the square where the piano stands.', thing: ['tuning', 'tunings'], x: {
      minutes: { SUM: ['the minutes of all its tunings together', 'whose tunings took # minutes together'], AVG: ['the average length of its tunings in minutes', 'whose tunings took # minutes on average'], MAX: ['the minutes of its longest tuning', 'whose longest tuning took # minutes'], MIN: ['the minutes of its shortest tuning', 'whose shortest tuning took # minutes'] } },
      rows: [[['minutes', '>', 60], 'Tunings of 60 minutes or less do not count.'], [['minutes', '<', 105], 'Tunings of 105 minutes or more do not count.'], [['made', '<', 1960], 'Tunings of pianos that were made in 1960 or later do not count.'], [['minutes', '>=', 60], 'Tunings of less than 60 minutes do not count.']] },
    town: { db: 'tuners', p: 'Tuner', c: 'Tuning', key: 'tuner_id', many: 'towns', counts: 'A tuning counts for the town that the tuner comes from.', thing: ['tuning', 'tunings'], x: {
      minutes: { SUM: ['the minutes of all its tunings together', 'whose tunings took # minutes together'], AVG: ['the average length of its tunings in minutes', 'whose tunings took # minutes on average'], MAX: ['the minutes of its longest tuning', 'whose longest tuning took # minutes'], MIN: ['the minutes of its shortest tuning', 'whose shortest tuning took # minutes'] } },
      rows: [[['minutes', '>', 60], 'Tunings of 60 minutes or less do not count.'], [['minutes', '<', 105], 'Tunings of 105 minutes or more do not count.'], [['minutes', '>=', 60], 'Tunings of less than 60 minutes do not count.']] }
  };
  var TURN = ['valley', 'square', 'valley', 'town'];
  kind('A3.3.4', {
    id: 'wish', q: 9, land: 3, form: 'Translate', tag: 'from a sentence to a query', keeps: 'two tables, and one row for each group', list: range(0, 60),
    make: function (r, item) {
      var at = place(this, item), by = TURN[at % 4], F = FIELD[by], filter = Math.floor(at / 4) % 2 === 1, aim = ['in', 'num', 'out', 'num', 'same'][at % 5], before = tablesOf(F.db, 'print'), other = tablesOf(F.db, 'second'), child = BASE[F.db].cols[F.c], parents = BASE[F.db].print[F.p];
      var it = until(function () {
        var x = r.pick(Object.keys(F.x)), f = r.pick(Object.keys(F.x[x])), plain = r.bool(0.45), g = plain ? null : r.pick(Object.keys(F.x[x])), SHOW = f + '(' + x + ')', LIMIT = plain ? 'COUNT(*)' : g + '(' + x + ')';
        if (plain === false && f !== g && r.bool(0.5)) return null;                       // half of them ask for the same number twice
        if (r.bool(0.2)) SHOW = 'COUNT(*)';
        if (SHOW === LIMIT && SHOW === 'COUNT(*)' && r.bool(0.6)) return null;
        var where = filter ? r.pick(F.rows) : null, q = { db: F.db, p: F.p, c: F.c, key: F.key, how: 'JOIN', by: by, show: [by, SHOW], where: where ? [where[0]] : [], limit: null };
        var open = answer(but(q, { show: [by, LIMIT] }), before), values = uniq(col(open, 1)).sort(function (a, b) { return a - b; });
        if (open.length < 2 || values.length < 2) return null;
        var sign = r.pick(['>', '>=']), v = r.pick(values), step = x === 'minutes' && LIMIT !== 'COUNT(*)' ? 5 : 1, n = r.bool(0.6) ? v : Math.floor(v / step) * step;
        if (n !== Math.floor(n) || n < (LIMIT === 'COUNT(*)' ? 1 : 2) || (LIMIT === 'COUNT(*)' && sign === '>=' && n < 2)) return null;
        q.limit = [LIMIT, sign, n];
        var now = answer(q, before), then2 = answer(q, other), rest = open.length - now.length;
        if (!now.length || !rest || !then2.length || told(now).join() === told(then2).join()) return null;
        if (where && told(answer(but(q, { where: [] }), before)).join() === told(now).join()) return null;   // the limit for rows has to matter
        var id = BASE[F.db].print[F.c].length + BASE[F.db].print[F.c][0][0], row = F.db === 'caves' ? [id, r.int(1, 7), r.int(2, 9), r.int(1, 10)] : [id, r.int(1, 7), r.int(1, 5), 15 * r.int(2, 9)], d = changed(F.db, { s: 'add', t: F.c, row: row }), after = answer(q, d), names = col(after, 0), old = col(now, 0);
        if (!after.length || after.some(function (a) { return !exact(a[1]); })) return null;
        var what = names.length > old.length ? 'in' : names.length < old.length ? 'out' : names.join() !== old.join() ? 'mix' : told(after).join() === told(now).join() ? 'same' : 'num';
        if (what !== aim) return null;
        // when nothing changes, the new row must have a chance to matter: it goes to a group that the query shows, or it is kept out by a limit
        var home = parents.filter(function (p) { return p[0] === row[child.indexOf(F.key)]; })[0][1];
        if (what === 'same' && !has(old, home) && !(where && !holds(row[child.indexOf(where[0][0])], where[0][1], where[0][2]))) return null;
        return { q: q, x: x, f: f, g: g, where: where, now: now, after: after, row: row, home: home, v: values };
      });
      var q = it.q, limit = q.limit, LIM = (limit[1] === '>' ? 'more than ' : 'at least ') + nf(limit[2]), fn = function (what) { return what === 'COUNT(*)' ? null : F.x[it.x][what.slice(0, 3)]; };
      var group = fn(limit[0]) ? fn(limit[0])[1].replace('#', LIM) : 'with ' + LIM + ' ' + (limit[2] === 1 ? F.thing[0] : F.thing[1]), shown = fn(q.show[1]) ? fn(q.show[1])[0] : 'the number of its ' + F.thing[1];
      var wish = '**The wish:** the ' + F.many + ' ' + group + '. Show the name of each of these ' + F.many + ', and ' + shown + '.' + (it.where ? ' ' + it.where[1] : '');
      var raw = limit[0] === 'COUNT(*)' ? null : limit[0].slice(4, -1), flip = limit[1] === '>' ? '>=' : '>', avg = /^AVG/.test(q.show[1]), sum = /^SUM/.test(q.show[1]), one = F.p.toLowerCase();
      var bad = wrongs(q, [
        [but(q, { where: q.where.concat([limit]), limit: null }), ''],
        [but(q, { limit: null }), 'Which ' + F.many + ' does the wish leave out? Which clause has a limit for groups?'],
        raw ? [but(q, { where: q.where.concat([[raw, limit[1], limit[2]]]), limit: null }), 'Is that limit for one ' + F.thing[0] + ', or for a whole ' + by + '?'] : null,
        it.where ? [but(q, { where: [] }), 'Which ' + F.thing[1] + ' do not count? Which clause has a limit for rows?'] : null,
        [but(q, { limit: [limit[0], flip, limit[2]] }), limit[1] === '>' ? 'Is ' + nf(limit[2]) + ' more than ' + nf(limit[2]) + '?' : 'Is ' + nf(limit[2]) + ' at least ' + nf(limit[2]) + '?'],
        [but(q, { free: true }), 'What says which ' + one + ' a row of ' + F.c + ' belongs to?'],
        [but(q, { by: F.p + '.' + F.key }), 'One ' + by + ' can have more than one ' + one + '. What should one group be?'],
        avg ? [but(q, { show: [by, 'SUM(' + it.x + ') / COUNT(*)'] }), 'A whole number divided by a whole number stays whole here, and the rest is lost. Which function makes an average?'] : null,
        sum ? [but(q, { show: [by, 'COUNT(' + it.x + ')'] }), 'COUNT counts rows. Which function adds up what stands in them?'] : null,
        /^(MIN|MAX)/.test(q.show[1]) ? [but(q, { show: [by, (/^MIN/.test(q.show[1]) ? 'MAX(' : 'MIN(') + it.x + ')'] }), 'Is that the smallest number, or the largest?'] : null,
        q.show[1] === 'COUNT(*)' ? [but(q, { show: [by, 'SUM(' + (F.db === 'caves' ? 'hours' : 'minutes') + ')'] }), 'Which function counts rows?'] : null
      ]);
      var names = col(it.after, 0), numbers = col(it.after, 1).map(two), old = col(it.now, 0), was = col(it.now, 1).map(two), d = changed(F.db, { s: 'add', t: F.c, row: it.row }), noLimit = answer(but(q, { limit: null }), d), noWhere = answer(but(q, { where: [] }), d), eased = answer(but(q, { limit: [limit[0], flip, limit[2]] }), d), M = capital(F.many) + ': ', N = 'The numbers: ';
      var changes = names.join() !== old.join() || numbers.join() !== was.join();
      return {
        spec: { by: by, show: q.show[1], limit: limit, where: q.where, row: it.row },
        stem: [P(STORY[F.db] + ' ' + F.counts), DB([drawn(F.db, F.p), drawn(F.db, F.c)]), P(wish)],
        parts: [
          part('Write the query for this wish.', [[K.SQL('your SQL', wording(q), { db: F.db, kind: 'query', bad: bad })]]),
          part('Then this line is typed: ' + code(typed(F.db, { s: 'add', t: F.c, row: it.row })) + ' What does the query show after it? Begin with the first ' + by + ' in the alphabet.', [[
            seq('the ' + F.many, names, [[old, M + 'work out the group of the new row once more.'], [col(noWhere, 0), M + 'does the new ' + F.thing[0] + ' count?'], [col(eased, 0), M + 'is ' + nf(limit[2]) + ' ' + (limit[1] === '>' ? 'more than ' : 'at least ') + nf(limit[2]) + '?'], [col(noLimit, 0), M + 'which of them does the limit leave out?'], [names.slice().reverse(), M + 'which one comes first in the alphabet?']]),
            seq('the numbers beside them', numbers, [[was.length === numbers.length && changes ? was : [], N + 'the new row belongs to one of these groups.'], [col(noWhere, 1).map(two), N + 'does the new ' + F.thing[0] + ' count?'], [numbers.slice().reverse(), N + 'in the same order as the ' + F.many + '.']])
          ]], { show: [TABLE([by, limit[0]].concat(q.show[1] === limit[0] ? [] : [q.show[1]], ['in the answer']), answer(but(q, { limit: null, show: q.show[1] === limit[0] ? q.show : [by, limit[0], q.show[1]] }), d).map(function (x) { return x.map(function (v) { return typeof v === 'number' ? nf(two(v)) : v; }).concat(has(names, x[0]) ? 'yes' : 'no'); }), 'With the new row, before HAVING')] })
        ]
      };
    }
  });
});
