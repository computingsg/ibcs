/* The fresh questions of unit A3.3.5, database views. Only the page of this unit loads this script: see "Fresh questions" in site/README.md.
   Here the answers are counted from the rows. tools/fresh/a3_0305.py answers each question again with the tables and the views
   themselves, in SQLite, and never reads this script. The typed view runs on the rows of code/quilts.json. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, seq = K.seq, P = K.P, TABLE = K.TABLE, range = K.range, nf = K.nf;
  K.listings('A3.3.5', {}, {});

  function until(f) { var tries = 0, x; do { x = f(); tries += 1; if (tries > 60000) throw new Error('no question after 60,000 tries'); } while (!x); return x; }
  function has(a, x) { return a.indexOf(x) >= 0; }
  function uniq(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }); }
  function and(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function same(a, b) { return a.length === b.length && a.every(function (x, i) { return x === b[i]; }); }
  function capital(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
  function code(t) { return '`' + t + '`'; }
  function SQL(lines, cap) { var b = { t: 'code', lang: 'sql', lines: lines }; if (cap) b.cap = cap; return b; }
  function TYPED(lines, cap) { return TABLE(['line', 'the SQL'], lines.map(function (l, i) { return [String(i + 1), code(l)]; }), cap); }   // one statement to a row: on a phone it goes on in the next line
  function DB(items) { return { t: 'db', items: items }; }
  function rowsOf(name, cols, rows, more) { var it = { p: 'table', name: name, cols: cols, rows: rows }, key; for (key in more) it[key] = more[key]; return it; }
  var WORD = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];

  // ---------- question 1: four things happen, and somebody sees only the view ----------
  var VALLEYS = ['east', 'north', 'south', 'west'], MILK = { cow: 'cows', goat: 'goats', sheep: 'sheep' };
  // what the view shows: [farm or valley, how many], in order. A line stands there only when there is a cheese to count
  function look(sort, s) {
    var by = {};
    s.cheeses.forEach(function (c) {
      if (sort === 'ripe' && c[2] !== 'ripe') return;
      var k = sort === 'valley' ? s.farms.filter(function (f) { return f[0] === c[1]; })[0][1] : c[1];
      by[k] = (by[k] || 0) + 1;
    });
    return Object.keys(by).sort().map(function (k) { return [k, by[k]]; });
  }
  function counts(lines) { return lines.map(function (x) { return x[1]; }); }
  function happens(s, e) { // the tables afterwards
    var farms = s.farms.map(function (f) { return f.slice(); }), cheeses = s.cheeses.map(function (c) { return c.slice(); });
    var F = function (n) { return farms.filter(function (f) { return f[0] === n; })[0]; }, C = function (n) { return cheeses.filter(function (c) { return c[0] === n; })[0]; };
    if (e.e === 'swap') { C(e.x)[1] = e.b; C(e.y)[1] = e.a; }
    if (e.e === 'give') C(e.x)[1] = e.b;
    if (e.e === 'ripe') C(e.x)[2] = 'ripe';
    if (e.e === 'sold') cheeses.splice(cheeses.indexOf(C(e.x)), 1);
    if (e.e === 'new') cheeses.push([e.x, e.a, e.state]);
    if (e.e === 'join') farms.push([e.a, e.valley, e.milk]);
    if (e.e === 'milk') F(e.a)[2] = e.milk;
    if (e.e === 'move') F(e.a)[1] = e.valley;
    return { farms: farms, cheeses: cheeses };
  }
  function told(s, e) {
    return {
      swap: 'Farms ' + e.a + ' and ' + e.b + ' swap cheeses ' + e.x + ' and ' + e.y + '.',
      give: 'Farm ' + e.a + ' gives cheese ' + e.x + ' to farm ' + e.b + '.',
      ripe: 'Cheese ' + e.x + ' was young, and now it is ripe.',
      sold: 'Cheese ' + e.x + ' is sold, and its row is deleted.',
      'new': 'Farm ' + e.a + ' brings one more cheese, number ' + e.x + '. It is ' + e.state + '.',
      join: 'Farm ' + e.a + ' joins, from the ' + e.valley + ', with milk from ' + MILK[e.milk] + '. It has no cheese here yet.',
      milk: 'Farm ' + e.a + ' makes its cheese from the milk of ' + MILK[e.milk] + ' now.',
      move: 'Farm ' + e.a + ' moves to the ' + e.valley + '.'
    }[e.e];
  }
  kind('A3.3.5', {
    id: 'shows', q: 1, land: 1, form: 'Can or not?', tag: 'four things happen at the tables', keeps: 'one view, and what it asks', list: range(0, 60),
    make: function (r, item) {
      var sort = ['all', 'ripe', 'valley'][item % 3], seen = [2, 1, 3, 2, 2, 3, 1, 2, 2, 3][Math.floor(item / 3) % 10];
      var it = until(function () {
        var n = r.int(3, 5), m = r.int(7, 9), base = 10 * r.int(2, 8), farms, cheeses;
        farms = range(1, n + 1).map(function (i) { return [i, r.pick(VALLEYS), r.pick(['cow', 'goat', 'sheep'])]; });
        cheeses = range(1, m + 1).map(function (i) { return [base + i, r.int(1, n), r.bool(0.55) ? 'ripe' : 'young']; });
        var s = { farms: farms, cheeses: cheeses }, now = look(sort, s), has1 = uniq(cheeses.map(function (c) { return c[1]; })).length === n, v = uniq(farms.map(function (f) { return f[1]; }));
        if (!has1 || now.length < 3 || now.some(function (x) { return x[1] > 5; }) || uniq(counts(now)).length < 2) return null;
        if (sort === 'valley' && v.length === n) return null;       // two farms lie in one valley
        var other = function (list, x) { return r.pick(list.filter(function (y) { return y !== x; })); }, c = function () { return r.pick(cheeses); };
        var make = {
          swap: function () { var x = c(), y = c(); return x[1] === y[1] ? null : { e: 'swap', a: x[1], x: x[0], b: y[1], y: y[0] }; },
          give: function () { var x = c(); return { e: 'give', a: x[1], x: x[0], b: other(range(1, n + 1), x[1]) }; },
          ripe: function () { var x = c(); return x[2] === 'young' ? { e: 'ripe', x: x[0] } : null; },
          sold: function () { return { e: 'sold', x: c()[0] }; },
          'new': function () { return { e: 'new', x: base + m + 1, a: r.int(1, n), state: r.pick(['young', 'ripe']) }; },
          join: function () { return { e: 'join', a: n + 1, valley: r.pick(VALLEYS), milk: r.pick(['cow', 'goat', 'sheep']) }; },
          milk: function () { var f = r.pick(farms); return { e: 'milk', a: f[0], milk: other(['cow', 'goat', 'sheep'], f[2]) }; },
          move: function () { var f = r.pick(farms); return { e: 'move', a: f[0], valley: other(VALLEYS, f[1]) }; }
        };
        var all = Object.keys(make).map(function (k) { return make[k](); }).filter(Boolean);
        all.forEach(function (e) { e.after = look(sort, happens(s, e)); e.seen = !same(counts(e.after), counts(now)) || !same(e.after.map(String), now.map(String)); });
        // a farm that moves can change the names of the lines and leave the numbers: then the numbers alone would not show it
        if (all.some(function (e) { return e.seen && same(counts(e.after), counts(now)); })) return null;
        var yes = r.shuffle(all.filter(function (e) { return e.seen; })), no = r.shuffle(all.filter(function (e) { return !e.seen; }));
        if (sort === 'valley') yes = yes.filter(function (e) { return e.e === 'move'; }).concat(yes.filter(function (e) { return e.e !== 'move'; }));
        if (sort === 'ripe') yes = yes.filter(function (e) { return e.e === 'ripe'; }).concat(yes.filter(function (e) { return e.e !== 'ripe'; }));
        if (yes.length < seen || no.length < 4 - seen) return null;
        return { s: s, now: now, n: n, events: r.shuffle(yes.slice(0, seen).concat(no.slice(0, 4 - seen))) };
      });
      var s = it.s, now = it.now, line = { all: 'farm', ripe: 'farm', valley: 'valley' }[sort], where = function (c) { var f = s.cheeses.filter(function (x) { return x[0] === c; })[0]; return f[1]; };
      var plus = function (k, d) { var out = now.map(function (x) { return x.slice(); }), at = out.filter(function (x) { return x[0] === String(k); })[0]; if (!at) return null; at[1] += d; return counts(out); };
      var keyOf = function (farm) { return sort === 'valley' ? s.farms.filter(function (f) { return f[0] === farm; })[0][1] : farm; };
      var blank = function (e, i) {
        var L = (i + 1) + ': ', t = [], old = counts(now), after = counts(e.after), T = function (v, say) { if (v) t.push([v, L + say]); };
        var a = e.a != null && e.e !== 'join' ? keyOf(e.a) : e.x != null && e.e !== 'new' ? keyOf(where(e.x)) : null, b = e.b != null ? keyOf(e.b) : null;
        if (e.seen) T(old, 'the view is asked again. What does it find now?');
        if (e.e === 'swap' || e.e === 'give') {
          var say = e.e === 'swap' ? 'how many cheeses does each of the two give, and how many does it get?' : 'who had cheese ' + e.x + ' before, and who has it now?';
          [[a, -1], [b, 1], [a, 1], [b, -1]].forEach(function (p) { T(plus(p[0], p[1]), say); });
          if (!e.seen && sort === 'valley') { var x = plus(a, -1); if (x && a !== b) { var two = now.map(function (q) { return q[1] + (q[0] === a ? -1 : q[0] === b ? 1 : 0); }); T(two, say); } }
          if (!e.seen && sort === 'ripe') T(now.map(function (q) { return q[1] + (q[0] === String(a) ? -1 : q[0] === String(b) ? 1 : 0); }), 'which cheeses does WHERE let through?');
        }
        if (!e.seen && has(['ripe', 'milk', 'move'], e.e)) [1, -1].forEach(function (d) { T(plus(a, d), 'which column changes? Does the view ask for it?'); });
        if (!e.seen && has(['sold', 'new'], e.e)) [1, -1].forEach(function (d) { T(plus(a, d), 'which cheeses does WHERE let through?'); });
        if (e.seen && has(['sold', 'new', 'ripe'], e.e)) [1, -1].forEach(function (d) { T(plus(a, d), e.e === 'ripe' ? 'does the view count this cheese now?' : 'does a cheese come, or does one go?'); });
        if (e.e === 'join') { T(old.concat(0), 'JOIN puts each farm beside its cheeses. What is there to put beside farm ' + e.a + '?'); T(old.concat(1), 'how many cheeses has farm ' + e.a + ' in the cellar?'); }
        if (after.length < now.length) T(now.map(function (q) { var x = e.after.filter(function (y) { return y[0] === q[0]; })[0]; return x ? x[1] : 0; }), 'a line stands there when there is a cheese to count. Is there one?');
        if (sort === 'ripe') T(counts(look('all', happens(s, e))), 'which cheeses does WHERE let through?');
        if (sort === 'valley') T(counts(look('all', happens(s, e))), 'each line is a valley. Which farms lie in it?');
        return [seq((i + 1) + ': the numbers', after, t)];
      };
      var why = function (e) {
        var who = function (k) { return sort === 'valley' ? 'the ' + k : 'farm ' + k; }, f = e.a != null && e.e !== 'join' ? keyOf(e.a) : e.x != null && e.e !== 'new' ? keyOf(where(e.x)) : null;
        if (e.e === 'join') return 'there is nothing to put beside farm ' + e.a;
        if (e.e === 'milk') return 'the view does not ask about the milk';
        if (e.e === 'move') return sort === 'valley' ? (e.seen ? 'the cheeses of farm ' + e.a + ' count for the ' + e.valley + ' now' : 'the numbers stay') : 'the view does not ask where a farm lies';
        if (!e.seen && sort === 'ripe' && e.e !== 'swap') return 'a young cheese is not counted';
        if (e.e === 'ripe') return e.seen ? 'one more for ' + who(f) : 'the view does not ask whether a cheese is ripe';
        if (e.e === 'sold') return 'one less for ' + who(f);
        if (e.e === 'new') return 'one more for ' + who(f);
        if (e.e === 'give') return e.seen ? 'one less for ' + who(f) + ', one more for ' + who(keyOf(e.b)) : 'both farms lie in the ' + f;
        return e.seen ? 'one of the two cheeses is young, and is not counted' : 'each of the two gives one and gets one';
      };
      var view = ['CREATE VIEW Cellar AS', 'SELECT ' + (sort === 'valley' ? 'valley' : 'farm_id') + ', COUNT(*) AS cheeses', 'FROM Farm', 'JOIN Cheese ON farm = farm_id'].concat(sort === 'ripe' ? ["WHERE state = 'ripe'"] : [], ['GROUP BY ' + (sort === 'valley' ? 'valley' : 'farm_id') + ';']);
      return {
        spec: { farms: s.farms, cheeses: s.cheeses, sort: sort, events: it.events.map(function (e) { var o = {}; Object.keys(e).forEach(function (k) { if (k !== 'after' && k !== 'seen') o[k] = e[k]; }); return o; }) },
        stem: [
          P(capital(WORD[it.n]) + ' farms let their cheeses grow old in one cellar. A screen at the door shows what the view Cellar gives, one line for each ' + line + ', in the order of the ' + (sort === 'valley' ? 'alphabet' : 'numbers') + '.'),
          DB([rowsOf('Farm', ['_farm_id', 'valley', 'milk'], s.farms), rowsOf('Cheese', ['_cheese_id', 'farm*', 'state'], s.cheeses)]),
          SQL(view, 'The view'),
          DB([rowsOf('Cellar', [sort === 'valley' ? 'valley' : 'farm_id', 'cheeses'], now.map(function (x) { return [sort === 'valley' ? x[0] : +x[0], x[1]]; }), { keys: false, cap: 'The screen now' })]),
          TABLE(['', 'what happens'], it.events.map(function (e, i) { return [String(i + 1), told(s, e)]; }), 'Four things, each on its own')
        ],
        parts: [part('Can somebody who sees only the screen notice it? Type the numbers of cheeses that it shows afterwards, line by line, also when nothing changes. Begin each time again with the tables above.', it.events.map(blank), {
          show: [TABLE(['', 'the screen', 'because'], it.events.map(function (e, i) { return [String(i + 1), counts(e.after).join(', ') + (e.seen ? '' : ', as before'), why(e)]; }))]
        })]
      };
    }
  });

  // ---------- question 2: the same number on two signs, asked anew and kept ----------
  function clock(h, m) { return (h + Math.floor(m / 60)) + ':' + ('0' + m % 60).slice(-2); }
  kind('A3.3.5', {
    id: 'age', q: 2, land: 1, form: 'Compare', tag: 'asked anew, or kept', keeps: 'one number, on two signs', list: range(0, 60),
    make: function (r, item) {
      var h = 17 + item % 3, gap = [20, 30, 40, 60][item % 4], luck = item % 5 === 0;
      var it = until(function () {
        var places = 5 * r.int(12, 40), free = r.int(30, places - 5), fresh = range(0, 120).filter(function (m) { return m % gap === 0; });
        var at = r.sample(range(1, 24).map(function (x) { return 5 * x; }).filter(function (m) { return m % gap; }), 3).sort(function (x, y) { return x - y; });
        if (at[1] - at[0] < (luck && gap === 20 ? 10 : 15) || at[2] - at[1] < 15) return null;
        var by = at.map(function () { return (r.bool(0.65) ? -1 : 1) * r.int(3, 24); });
        if (luck) { by[1] = -by[0]; if (Math.floor(at[0] / gap) !== Math.floor(at[1] / gap)) return null; }      // as many leave as came, before the next refresh
        if (by.every(function (x) { return x < 0; }) || by.every(function (x) { return x > 0; })) return null;
        var gate = function (m) { return free + by.filter(function (x, i) { return at[i] <= m; }).reduce(function (x, y) { return x + y; }, 0); }, road = function (m) { return gate(Math.floor(m / gap) * gap); };
        if (at.some(function (m) { return gate(m) < 4 || gate(m) > places; })) return null;
        var wrong = range(0, 120).filter(function (m) { return gate(m) !== road(m); });
        var runs = []; wrong.forEach(function (m) { if (runs.length && runs[runs.length - 1][1] === m) runs[runs.length - 1][1] = m + 1; else runs.push([m, m + 1]); });
        var times = r.sample(range(1, 24).map(function (x) { return 5 * x; }).filter(function (m) { return m % gap && !has(at, m); }), 4).sort(function (x, y) { return x - y; });
        var off = times.filter(function (m) { return gate(m) !== road(m); }).length;
        if (times.length < 4 || off < 1 || off > 3 || uniq(times.map(gate)).length < 3 || uniq(times.map(road)).length < 2 || (gap < 40 && runs.length < 2) || wrong.length < 15) return null;
        return { places: places, free: free, fresh: fresh, at: at, by: by, gate: gate, road: road, times: times, wrong: wrong.length, runs: runs };
      });
      var a = r.pick([1, 2, 3, 4, 6]), asks = 120 * a, T = function (m) { return clock(h, m); }, gateIs = it.times.map(it.gate), roadIs = it.times.map(it.road), n = it.fresh.length;
      var flip = it.times.map(function (m) { return 2 * it.free - it.gate(m); }), late = it.times.map(function (m) { return it.gate(Math.min((Math.floor(m / gap) + 1) * gap, 120)); }), early = it.times.map(function (m) { return it.gate(Math.max((Math.floor(m / gap) - 1) * gap, 0)); });
      var start = it.times.map(function () { return it.free; }), often = ['', 'once', 'twice', 'three times', 'four times', '', 'six times'][a] + ' a minute', from = T(0) + ' to ' + T(120);
      return {
        spec: { places: it.places, free: it.free, start: h, fresh: it.fresh, moves: it.at.map(function (m, i) { return [m, it.by[i]]; }), times: it.times, asks: a },
        stem: [
          P('A drive-in cinema has ' + it.places + ' places for cars. The table Place has one row for each of them.'),
          SQL(['CREATE VIEW Free AS', 'SELECT COUNT(*)', 'FROM Place', "WHERE state = 'free';"], 'The view'),
          P('Two signs say how many places are free. The **gate sign** reads the view Free. The **road sign** shows a kept answer. It is worked out at ' + and(it.fresh.map(T)) + '.'),
          TABLE(['time', 'what happens'], [[T(0), it.free + ' places are free']].concat(it.at.map(function (m, i) { return [T(m), Math.abs(it.by[i]) + ' cars ' + (it.by[i] < 0 ? 'come in' : 'leave')]; })), 'From ' + from)
        ],
        parts: [
          part('What does each sign show at ' + and(it.times.map(T)) + '? Type the four numbers in this order.', [
            [seq('gate sign', gateIs, [[roadIs, 'Gate sign: does it wait until the answer is worked out again?'], [flip, 'Gate sign: cars come in. Are there more free places then, or fewer?'], [start, 'Gate sign: who came and who left before each of these times?']])],
            [seq('road sign', roadIs, [[gateIs, 'Road sign: when was the answer worked out that it shows?'], [start, 'Road sign: what happens at ' + T(gap) + '?'], [late, 'Road sign: which answer was the last one before each of these times?'], [early, 'Road sign: which answer was the last one before each of these times?'], [flip, 'Road sign: cars come in. Are there more free places then, or fewer?']])]
          ], { show: [TABLE(['time', 'gate sign', 'road sign', 'worked out at'], it.times.map(function (m, i) { return [T(m), String(gateIs[i]), String(roadIs[i]), T(Math.floor(m / gap) * gap)]; }))] }),
          part('For how many minutes from ' + from + ' is the road sign wrong?', [[num('minutes', it.wrong, it.runs.map(function (x) { return [x[1] - x[0], 'That is one stretch. Is the sign wrong at another time too?']; }).concat([[120 - it.wrong, 'For so long the sign is right.'], [120, 'At first both signs show the same number. Until when?'], [120 - it.at[0], 'What happens at the next time when the answer is worked out?']]))]],
            { show: [TABLE(['wrong from', 'to', 'minutes'], it.runs.map(function (x) { return [T(x[0]), T(x[1]), String(x[1] - x[0])]; }))] }),
          part('Each time, the question reads all ' + it.places + ' rows of Place. The gate sign asks it ' + often + ', for two hours. How many rows are read for each sign?', [
            [num('gate sign', asks * it.places, [[asks, 'Gate sign: that is how often it asks. How many rows are read each time?'], [asks * it.places / 2, 'Gate sign: for how many hours does it ask?'], [a * it.places, 'Gate sign: that is one minute. How many minutes are two hours?'], [a * 2 * it.places, 'Gate sign: how many minutes are two hours?']])],
            [num('road sign', n * it.places, [[it.places, 'Road sign: how often is the answer worked out?'], [n, 'Road sign: so often the answer is worked out. How many rows are read each time?'], [(n - 1) * it.places, 'Road sign: count the times in the text. Is ' + T(0) + ' one of them?'], [(n + 1) * it.places, 'Road sign: count the times in the text once more.'], [asks * it.places, 'Road sign: does it ask as often as the gate sign?']])]
          ], { show: [TABLE(['', 'asked', 'rows each time', 'rows'], [['gate sign', '120 × ' + a + ' = ' + asks, String(it.places), nf(asks * it.places)], ['road sign', String(n), String(it.places), nf(n * it.places)]])] })
        ]
      };
    }
  });

  // ---------- question 3: lines that go through a view, and one that does not ----------
  var STATES = ['waiting', 'in work', 'ready'], VIEWS = { waiting: 'Waiting', 'in work': 'InWork', ready: 'Ready' }, NOTES = ['A', 'C', 'D', 'G'];
  var SUMS = {
    COUNT: { is: 'COUNT(*)', as: 'harps', why: 'the number is counted' },
    SUM: { is: 'SUM(days)', as: 'total', why: 'the number is added up' },
    AVG: { is: 'AVG(days)', as: 'average', why: 'the number is an average' }
  };
  kind('A3.3.5', {
    id: 'through', q: 3, land: 2, form: 'Why like that?', tag: 'a change that goes through the view', keeps: 'one table behind two views', list: range(0, 60),
    make: function (r, item) {
      var st = STATES[item % 3], name = VIEWS[st], sum = ['COUNT', 'SUM', 'AVG'][Math.floor(item / 3) % 3], ask2 = [['leave', 'del'], ['many', 'leave'], ['miss', 'del'], ['leave', 'miss'], ['many', 'miss']][Math.floor(item / 2) % 5];
      var it = until(function () {
        var n = r.int(6, 8), base = r.int(1, 8) * 10, harps = range(1, n + 1).map(function (i) { return [base + i, r.pick(NOTES), r.pick(STATES), r.int(1, 9)]; });
        var inside = harps.filter(function (x) { return x[2] === st; }), outside = harps.filter(function (x) { return x[2] !== st; });
        if (inside.length < 3 || inside.length > n - 3 || outside.length < 2) return null;
        var some = NOTES.filter(function (k) { return inside.some(function (x) { return x[1] === k; }) && outside.some(function (x) { return x[1] === k; }); });      // a note that stands inside and outside the view
        if (!some.length) return null;
        var d = r.pick(NOTES.filter(function (k) { return harps.filter(function (x) { return x[1] === k; }).length > 1; }).concat([null])), of = harps.filter(function (x) { return x[1] === d; }), days = of.reduce(function (x, y) { return x + y[3]; }, 0);
        if (!d) return null;
        var now = sum === 'COUNT' ? of.length : sum === 'SUM' ? days : days / of.length;
        if (sum === 'AVG' && now % 1) return null;
        var three = r.sample(inside, 3), x = three[0], y = three[1], z = three[2], many = r.pick(some), lines = {
          leave: { s: 'leave', x: x[0], to: r.pick(STATES.filter(function (q) { return q !== st; })) },
          del: { s: 'del', x: y[0] },
          note: { s: 'note', x: z[0], to: r.pick(NOTES.filter(function (q) { return q !== z[1]; })) },
          many: { s: 'many', note: many },
          miss: { s: 'miss', x: r.pick(outside)[0] }
        };
        var third = r.pick(['leave', 'del', 'note', 'many', 'miss'].filter(function (q) { return !has(ask2, q); }));
        var four = r.shuffle([lines[ask2[0]], lines[ask2[1]], lines[third], { s: 'sum', note: d, to: now + r.int(1, 3) }]);
        return { harps: harps, inside: inside, four: four, n: n };
      });
      var said = function (l) {
        return { leave: 'UPDATE ' + name + " SET state = '" + l.to + "' WHERE harp_id = " + l.x + ';', del: 'DELETE FROM ' + name + ' WHERE harp_id = ' + l.x + ';', note: 'UPDATE ' + name + " SET note = '" + l.to + "' WHERE harp_id = " + l.x + ';',
          many: 'DELETE FROM ' + name + " WHERE note = '" + l.note + "';", miss: 'DELETE FROM ' + name + ' WHERE harp_id = ' + l.x + ';', sum: 'UPDATE PerNote SET ' + SUMS[sum].as + ' = ' + l.to + " WHERE note = '" + l.note + "';" }[l.s];
      };
      var lineOf = function (s) { return it.four.map(function (l) { return l.s; }).indexOf(s) + 1; }, bad = lineOf('sum'), v = it.inside.length;
      var gone = function (l) { return l.s === 'del' ? 1 : l.s === 'many' ? it.inside.filter(function (x) { return x[1] === l.note; }).length : 0; }, left = function (l) { return v - (l.s === 'leave' ? 1 : gone(l)); };
      var after = function (s) {
        var at = lineOf(s), l = it.four[at - 1], all = it.harps.filter(function (x) { return x[1] === l.note; }).length, T = [], V = [];
        if (s === 'leave') { T = [[it.n - 1, 'Harp: does line ' + at + ' take a row away, or does it change one?']]; V = [[v, name + ': which state has harmonica ' + l.x + ' now?'], [v + 1, name + ': which state has harmonica ' + l.x + ' now?']]; }
        if (s === 'del') { T = [[it.n, 'Harp: does the view have rows of its own?']]; V = [[v, name + ': the view is asked again. What does it find now?']]; }
        if (s === 'many') { T = [[it.n, 'Harp: does the view have rows of its own?'], [it.n - all, 'Harp: a line that goes through the view meets only the rows that the view shows. Which are they?'], [it.n - 1, 'Harp: how many rows of the view have this note?']]; V = [[v, name + ': the view is asked again. What does it find now?'], [v - 1, name + ': how many of its rows have this note?'], [v - all, name + ': count only the rows that stand in the view.']]; }
        if (s === 'miss') { T = [[it.n - 1, 'Harp: does ' + name + ' show harmonica ' + l.x + '?']]; V = [[v - 1, name + ': does it show harmonica ' + l.x + '?']]; }
        return part('After line ' + at + ': how many rows has the table Harp, and how many has the view ' + name + '?', [[num('Harp', it.n - gone(l), T.concat([[v, 'Harp: count the rows of the table, not those of the view.']])), num(name, left(l), V.concat([[it.n, name + ': which rows does WHERE let through?']]))]]);
      };
      var why = SUMS[sum].why, opts = r.shuffle([why, 'nothing goes through a view', 'the view has too many lines', 'the new number is too high']);
      var two = ask2.slice().sort(function (x, y) { return lineOf(x) - lineOf(y); });
      return {
        spec: { harps: it.harps, state: st, sum: sum, lines: it.four, ask: two.map(lineOf) },
        stem: [
          P('A workshop tunes harmonicas. The table Harp has one row for each of them: the note that it begins with, its state, and the days that it has been there.'),
          DB([rowsOf('Harp', ['_harp_id', 'note', 'state', 'days'], it.harps)]),
          SQL(['CREATE VIEW ' + name + ' AS', 'SELECT harp_id, note, state', 'FROM Harp', "WHERE state = '" + st + "';", '', 'CREATE VIEW PerNote AS', 'SELECT note, ' + SUMS[sum].is + ' AS ' + SUMS[sum].as, 'FROM Harp', 'GROUP BY note;'], 'Two views'),
          P('This database changes a table through a view, where that can be done. Begin each time again with the rows above.'),
          TYPED(it.four.map(said), 'Four lines, each typed on its own')
        ],
        parts: [
          part('The database refuses one of these lines. Which one, and why?', [
            [num('line', bad, range(1, 5).filter(function (i) { return i !== bad; }).map(function (i) { return [i, 'Line ' + i + ': can the database find out which rows of Harp are meant?']; }))],
            [pick('because', opts, why, [['nothing goes through a view', 'It refuses only one of the four lines. Through what do the others go?'], ['the view has too many lines', 'Would it work if the view had one line?'], ['the new number is too high', 'Would a lower number be taken?']])]
          ]),
          after(two[0]), after(two[1])
        ]
      };
    }
  });

  // ---------- question 4: three screens with other columns ----------
  var REASONS = ['cats', 'dust', 'latex', 'milk', 'nuts', 'pollen', 'wasps'], LETTERS = 'ABCDEFGHKLMNPRSTW'.split('');
  var SCREENS = [['initials'], ['initials', 'born'], ['ticket'], ['ticket', 'initials'], ['ticket', 'reason'], ['initials', 'reason'], ['initials', 'born', 'reason'], ['born'], ['ticket', 'born']];
  var PCOLS = ['ticket', 'initials', 'born', 'reason'];
  function off(cols, x) { return cols.map(function (c) { return x[PCOLS.indexOf(c)]; }).join('/'); }
  function shared(cols, rows) { return rows.filter(function (x) { return rows.filter(function (y) { return off(cols, x) === off(cols, y); }).length > 1; }); }   // the patients whose line stands there twice
  kind('A3.3.5', {
    id: 'reader', q: 4, land: 2, form: 'Like that also can?', tag: 'three boards, other columns', keeps: 'a line for each patient', list: range(0, 60),
    make: function (r, item) {
      var it = until(function () {
        var n = r.int(5, 7), t = r.int(11, 79), pool = range(0, 4).map(function () { return r.pick(LETTERS) + r.pick(LETTERS); }), years = range(0, 4).map(function () { return r.int(1951, 2012); });
        if (uniq(pool).length < 4 || uniq(years).length < 4) return null;
        var one = function (i) { return [t + i, r.pick(pool), r.pick(years), r.pick(REASONS)]; }, rows = range(0, n).map(one), more = one(n + r.int(0, 2));
        var three = r.sample(SCREENS, 3), now = three.map(function (c) { return !shared(c, rows).length; }), then = three.map(function (c) { return !shared(c, rows.concat([more])).length; }), shut = three.map(function (c) { return !has(c, 'reason'); });
        var turn = range(0, 3).filter(function (i) { return now[i] && !then[i]; }).length, lost = range(0, 3).filter(function (i) { return !now[i]; });
        if (!lost.length || !then.some(Boolean) || !shut.some(Boolean) || shut.every(Boolean) || (item % 3 !== 2 && turn < 1)) return null;
        if (three.every(function (c) { return !has(c, 'ticket'); }) && item % 2) return null;
        var clear = range(0, 3).filter(function (i) { return now[i] && !has(three[i], 'ticket'); });
        if (item % 3 === 1 && !clear.length) return null;
        var asked = item % 3 === 1 ? r.pick(clear) : r.pick(lost), k = shared(three[asked], rows).length;      // once in three questions nobody is in doubt
        if (k === n || k > 5) return null;
        return { rows: rows, more: more, three: three, now: now, then: then, shut: shut, asked: asked, k: k, n: n };
      });
      var S = ['P', 'Q', 'R'], show = function (c) { return c.map(code).join(', '); }, a = it.asked, groups = uniq(shared(it.three[a], it.rows).map(function (x) { return off(it.three[a], x); })).length;
      var tick = function (i, what, right, no, yes) { var L = S[i] + ': '; return pick(L + what, ['yes', 'no'], right ? 'yes' : 'no', [[right ? 'no' : 'yes', L + (right ? yes : no)]]); };
      var alike = function (i, now) { return has(it.three[i], 'ticket') ? 'can two patients have the same ticket?' : now ? 'which lines of this screen are the same?' : 'read only ' + and(it.three[i].map(code)) + '. Which two lines are the same?'; };
      return {
        spec: { rows: it.rows, more: it.more, screens: it.three, asked: a },
        stem: [
          P('In the waiting room of an allergy clinic a screen shows one line for each patient who waits. Everybody knows their own ticket, their initials, the year when they were born, and the reason why they came.'),
          DB([rowsOf('Patient', ['_ticket', 'initials', 'born', 'reason'], it.rows)]),
          P('Soon one more patient comes: ticket ' + it.more[0] + ', ' + it.more[1] + ', born in ' + it.more[2] + ', ' + it.more[3] + '.'),
          TABLE(['screen', 'its view shows'], it.three.map(function (c, i) { return [S[i], show(c)]; }), 'Three screens')
        ],
        parts: [
          part('What is true of each screen?', it.three.map(function (c, i) {
            return [tick(i, 'each patient finds their own line now', it.now[i], alike(i, true), alike(i, true)),
              tick(i, 'and also when the next patient comes', it.then[i], it.now[i] ? 'compare the new line with the others. Is one of them the same?' : 'does a new patient make the lines less alike?', has(c, 'ticket') ? 'can two patients have the same ticket?' : 'compare the new line with the others. Is one of them the same?'),
              tick(i, 'nobody can read why somebody came', it.shut[i], 'which columns does this screen show?', 'which columns does this screen show?')];
          }), { show: [TABLE(['screen', 'lines that are the same now', 'when the next patient comes', 'the reason is shown'], it.three.map(function (c, i) { return [S[i], String(shared(c, it.rows).length || 'none'), String(shared(c, it.rows.concat([it.more])).length || 'none'), it.shut[i] ? 'no' : 'yes']; }))] }),
          part('On screen ' + S[a] + ', how many patients cannot tell now which line is theirs? Type 0 if all of them can.', [[num('patients', it.k, it.k ? [[groups, 'That is how many different lines stand there more than once. How many patients do they belong to?'], [it.k - groups, 'Can the first of two patients with the same line tell which one is theirs?'], [0, 'Read only ' + and(it.three[a].map(code)) + '. Do two lines say the same?'], [it.n - it.k, 'These can tell.'], [it.k + 1, 'Count only the patients who wait now.']]
            : [[2, 'Are these two lines the same in every column that the screen shows?'], [it.n, 'These can tell.'], [1, 'Is there another line that says the same?']])]])
        ]
      };
    }
  });

  // ---------- question 6: from a job to a view, typed in SQL, on the rows of code/quilts.json ----------
  var MAKERS = [[1, 'Hill', 71], [2, 'Lake', 34], [3, 'Hill', 58], [4, 'Town', 19], [5, 'Lake', 66]];
  var QUILTS = [[1, 'Log cabin', 3, 'A', 210, 450], [2, 'Pinwheel', 1, 'A', 150, 300], [3, 'Broken star', 2, 'B', 240, 800], [4, 'Nine patch', 4, 'B', 130, 250], [5, 'Ocean waves', 2, 'A', 220, 650],
    [6, 'Snowball', 5, 'C', 180, 300], [7, 'Flying geese', 1, 'C', 200, 500], [8, 'Hourglass', 5, 'B', 160, 350], [9, 'Churn dash', 3, 'C', 190, 400]];
  var QCOLS = { title: 'its title', hall: 'the hall where it hangs', width: 'its width', worth: 'what it is worth', club: 'the club of its maker', age: 'the age of its maker' }, QAT = ['quilt_id', 'title', 'maker_id', 'hall', 'width', 'worth'];
  // who needs what. hide: what must not reach them
  var JOBS = [
    { who: 'The visitors', v: 'ForVisitors', cols: ['title', 'club'], hide: 'What a quilt is worth' }, { who: 'The guards', v: 'ForGuards', cols: ['title', 'hall'], hide: 'What a quilt is worth' },
    { who: 'The people who hang up the quilts', v: 'ForHanging', cols: ['title', 'hall', 'width'], hide: 'What a quilt is worth' }, { who: 'The insurance firm', v: 'ForInsurance', cols: ['title', 'width', 'worth'], hide: 'Where a quilt hangs' },
    { who: 'The printer of the catalogue', v: 'ForPrinter', cols: ['title', 'width', 'club'], hide: 'The age of a maker' }, { who: 'A reporter', v: 'ForReporter', cols: ['title', 'hall', 'club'], hide: 'The age of a maker' },
    { who: 'The jury', v: 'ForJury', cols: ['title', 'age'], hide: 'The club of a maker' }
  ];
  var TESTS = [
    null,
    { say: 'that hang in hall A', sql: "hall = 'A'", ok: function (q) { return q[3] === 'A'; }, in1: { hall: 'A' } }, { say: 'that hang in hall B', sql: "hall = 'B'", ok: function (q) { return q[3] === 'B'; }, in1: { hall: 'B' } },
    { say: 'that hang in hall C', sql: "hall = 'C'", ok: function (q) { return q[3] === 'C'; }, in1: { hall: 'C' } },
    { say: 'that are wider than 180 cm', sql: 'width > 180', ok: function (q) { return q[4] > 180; }, in1: { width: 260 }, near: ['width >= 180', 'extra', 'Is a quilt of 180 cm wider than 180 cm?'] },
    { say: 'that are at least 200 cm wide', sql: 'width >= 200', ok: function (q) { return q[4] >= 200; }, in1: { width: 260 }, near: ['width > 200', 'missing', 'Is a quilt of 200 cm at least 200 cm wide?'] },
    { say: 'that are less than 190 cm wide', sql: 'width < 190', ok: function (q) { return q[4] < 190; }, in1: { width: 120 }, near: ['width <= 190', 'extra', 'Is a quilt of 190 cm less than 190 cm wide?'] },
    { say: 'that are worth 400 dollars or more', sql: 'worth >= 400', ok: function (q) { return q[5] >= 400; }, in1: { worth: 900 }, near: ['worth > 400', 'missing', 'Is a quilt that is worth 400 dollars worth 400 dollars or more?'] },
    { say: 'whose maker is in the club Lake', sql: "club = 'Lake'", ok: function (q, m) { return m[1] === 'Lake'; }, in1: { maker: 2 }, join: true }, { say: 'whose maker is in the club Hill', sql: "club = 'Hill'", ok: function (q, m) { return m[1] === 'Hill'; }, in1: { maker: 3 }, join: true },
    { say: 'whose maker is older than 50', sql: 'age > 50', ok: function (q, m) { return m[2] > 50; }, in1: { maker: 3 }, join: true }
  ];
  var ON = 'JOIN Maker ON Maker.maker_id = Quilt.maker_id';
  function makerOf(makers, q) { return makers.filter(function (m) { return m[0] === q[2]; })[0]; }
  function shownBy(test, makers, quilts) { return quilts.filter(function (q) { return !test || test.ok(q, makerOf(makers, q)); }).length; }
  function change(c, makers, quilts) { // the two tables afterwards
    var m = makers.map(function (x) { return x.slice(); }), q = quilts.map(function (x) { return x.slice(); });
    if (c.c === 'quilt') q.push(c.row); if (c.c === 'maker') m.push(c.row);
    if (c.c === 'gone') q = q.filter(function (x) { return x[0] !== c.id; });
    if (c.c === 'set') q.forEach(function (x) { if (x[0] === c.id) x[QAT.indexOf(c.col)] = c.to; });
    if (c.c === 'club') m.forEach(function (x) { if (x[0] === c.id) x[1] = c.to; });
    return [m, q];
  }
  function typed(c) {
    var v = function (row) { return row.map(function (x) { return typeof x === 'string' ? "'" + x + "'" : x; }).join(', '); };
    return { quilt: function () { return 'INSERT INTO Quilt VALUES (' + v(c.row) + ');'; }, maker: function () { return 'INSERT INTO Maker VALUES (' + v(c.row) + ');'; }, gone: function () { return 'DELETE FROM Quilt WHERE quilt_id = ' + c.id + ';'; },
      set: function () { return 'UPDATE Quilt SET ' + c.col + ' = ' + v([c.to]) + ' WHERE quilt_id = ' + c.id + ';'; }, club: function () { return "UPDATE Maker SET club = '" + c.to + "' WHERE maker_id = " + c.id + ';'; } }[c.c]();
  }
  kind('A3.3.5', {
    id: 'job', q: 6, land: 3, form: 'Translate', tag: 'from a job to a view', keeps: 'two tables, and hide what is not needed', list: range(0, 60),
    make: function (r, item) {
      var job = JOBS[item % JOBS.length], it = until(function () {
        var test = r.pick(TESTS);
        if (!test && item % 6) return null;
        var t = test ? test.sql : '', own = { hall: /^hall/, width: /^width/, worth: /^worth/, club: /^club/, age: /^age/ };
        if (test && job.cols.some(function (c) { return own[c] && own[c].test(t) && / = /.test(t); })) return null;      // a column that would say the same on every line
        if (test && ((/worth/.test(t) && /worth/.test(job.hide)) || (/hall/.test(t) && /hangs/.test(job.hide)) || (/age/.test(t) && /age/.test(job.hide)) || (/club/.test(t) && /club/.test(job.hide)))) return null;
        var now = shownBy(test, MAKERS, QUILTS), id = function () { return r.int(1, 9); }, pool = [
          { c: 'quilt', row: [10, 'Wedding ring', r.int(1, 5), r.pick(['A', 'B', 'C']), 10 * r.int(12, 26), 50 * r.int(4, 18)] }, { c: 'maker', row: [6, r.pick(['Hill', 'Lake', 'Town']), r.int(18, 80)] },
          { c: 'gone', id: id() }, { c: 'set', id: id(), col: 'hall', to: r.pick(['A', 'B', 'C']) }, { c: 'set', id: id(), col: 'width', to: 10 * r.int(12, 26) }, { c: 'set', id: id(), col: 'worth', to: 50 * r.int(4, 18) }, { c: 'club', id: r.int(1, 5), to: r.pick(['Hill', 'Lake', 'Town']) }
        ].filter(function (c) { var q = c.c === 'set' ? QUILTS[c.id - 1][QAT.indexOf(c.col)] : c.c === 'club' ? MAKERS[c.id - 1][1] : null; return q !== c.to; });
        var two = r.sample(pool, 2), n = two.map(function (c) { var x = change(c, MAKERS, QUILTS); return shownBy(test, x[0], x[1]); });
        if (n[0] === n[1] || (n[0] !== now && n[1] !== now && item % 3 === 0) || !two.some(function (c) { return has(['set', 'club', 'maker'], c.c); })) return null;
        return { test: test, now: now, two: two, n: n };
      });
      var test = it.test, join = job.cols.some(function (c) { return c === 'club' || c === 'age'; }) || (test && test.join), lines = ['CREATE VIEW ' + job.v + ' AS', 'SELECT ' + job.cols.join(', '), 'FROM Quilt'].concat(join ? [ON] : [], test ? ['WHERE ' + test.sql] : []);
      lines[lines.length - 1] += ';';
      var model = lines.join('\n'), bad = [[model.replace('SELECT ' + job.cols.join(', '), 'SELECT *'), 'columns']];
      if (join) bad.push([model.replace(ON, 'JOIN Maker'), 'extra', 'Every quilt stands beside every maker now. What has to be the same in both tables?']);
      if (test) bad.push([model.replace('\nWHERE ' + test.sql, ''), 'extra', 'Which quilts does the job name?']);
      if (test && test.near) bad.push([model.replace(test.sql, test.near[0]), test.near[1], test.near[2]]);
      var put = test ? test.in1 : {}, row = [90, 'Wedding ring', put.maker || 2, put.hall || 'A', put.width || 230, put.worth || 700];
      var blank = function (c, i) {
        var L = 'After line ' + (i + 1) + ': ', t = [], n = it.n[i], now = it.now, x = change(c, MAKERS, QUILTS);
        if (n !== now) t.push([now, L + 'the view is asked again. What does it find now?']);
        if (c.c === 'maker') t.push([now + 1, L + 'how many quilts has this maker brought?']);
        else if (c.c === 'quilt') t.push([now + 1, L + 'does the new quilt fit the job?'], [now - 1, L + 'does a quilt come, or does one go?']);
        else if (c.c === 'gone') t.push([now - 1, L + 'did this quilt stand in the view?'], [now + 1, L + 'does a quilt come, or does one go?']);
        else if (c.c === 'set') [1, -1].forEach(function (d) { t.push([now + d, L + 'did this quilt fit the job before, and does it fit now?']); });
        else [1, -1, 2, -2].forEach(function (d) { t.push([now + d, L + 'which quilts has maker ' + c.id + ' made? Do they fit the job now?']); });
        t.push([x[1].length, L + 'count only the quilts that fit the job.']);
        return [num('after line ' + (i + 1), n, t)];
      };
      return {
        spec: { cols: job.cols, test: test ? test.sql : '', changes: it.two },
        stem: [
          P('At a quilt show, each quilt hangs in one of three halls. Its maker belongs to a club. Widths are in centimetres, and what a quilt is worth is in dollars.'),
          DB([rowsOf('Quilt', ['_quilt_id', 'title', 'maker_id*', 'hall', 'width', 'worth'], QUILTS), rowsOf('Maker', ['_maker_id', 'club', 'age'], MAKERS)]),
          P('**The job:** ' + job.who + (/^The (visitors|guards|people)/.test(job.who) ? ' need' : ' needs') + ' a list of ' + (test ? 'the quilts ' + test.say : 'all quilts') + ': for each of them ' + and(job.cols.map(function (c) { return QCOLS[c]; })) + ', in this order. ' + job.hide + ' must not reach them.'),
          TYPED(it.two.map(typed), 'For (b): two lines, each typed on its own')
        ],
        parts: [
          part('Write the view ' + job.v + ' for this job.', [[K.SQL('your SQL', lines, { db: 'quilts', kind: 'view', start: ['CREATE VIEW ' + job.v + ' AS'],
            then: ['INSERT INTO Quilt VALUES (' + row.map(function (x) { return typeof x === 'string' ? "'" + x + "'" : x; }).join(', ') + ');', "UPDATE Quilt SET title = 'Carpenter wheel' WHERE quilt_id = 90;"], ask: 'SELECT * FROM ' + job.v + ';', bad: bad })]]),
          part('The view has ' + K.many(it.now, 'row', 'rows') + ' now. How many has it after line 1, and how many after line 2? Begin each time again with the tables above.', it.two.map(blank))
        ]
      };
    }
  });

  // ---------- question 7: one night, six readers ----------
  var PAST = [['the newspaper', 'How many boats came in last month?'], ['the bank', 'How much did the moorings earn last year?'], ['the town', 'On how many nights of last year was no mooring free?'], ['the museum', 'How many boats lay here in the summer two years ago?']];
  var LONG = [['the painter', 'How many moorings are longer than 10 metres?'], ['the carpenter', 'How long is the longest mooring?']];
  kind('A3.3.5', {
    id: 'old', q: 7, land: 3, form: 'Predict', tag: 'all answers come from last night', keeps: 'one night, six readers', list: range(0, 60),
    make: function (r, item) {
      var it = until(function () {
        var n = r.int(7, 9), rows = range(1, n + 1).map(function (i) { return [i, r.int(6, 16), r.bool(0.45) ? 'free' : 'taken']; }), many = rows.filter(function (x) { return x[2] === 'free'; }).length;
        if (many < 2 || many > n - 3) return null;
        var times = r.sample(range(0, 36).map(function (i) { return 420 + 15 * i; }), 11).sort(function (x, y) { return x - y; }), at = r.sample(range(1, 10), 5).sort(function (x, y) { return x - y; }), now = rows.map(function (x) { return x.slice(); });
        var moves = at.map(function (i) { var m = r.pick(now); m[2] = m[2] === 'free' ? 'taken' : 'free'; return [times[i], m[0], m[2]]; }), free = times.filter(function (t, i) { return !has(at, i); });
        if (uniq(moves.map(function (m) { return m[1]; })).length < 4) return null;
        var state = function (t) { return rows.map(function (x) { var l = moves.filter(function (m) { return m[1] === x[0] && m[0] < t; }); return [x[0], x[1], l.length ? l[l.length - 1][2] : x[2]]; }); };
        var open = function (s) { return s.filter(function (x) { return x[2] === 'free'; }); }, fits = function (s, l) { var f = open(s).filter(function (x) { return x[1] >= l; }); return f.length ? f[0][0] : 0; };
        var t6 = r.sample(free, 6).sort(function (x, y) { return x - y; }), past = r.pick(PAST), long = r.pick(LONG), need = r.pick(range(7, 13).filter(function (l) { return rows.every(function (x) { return x[1] !== l; }); }).concat([0])), sorts = r.shuffle(['one', 'one', 'count', 'count', 'first', item % 2 ? 'past' : 'long']);
        var ones = r.sample(rows, 2).map(function (x) { return x[0]; }), c = 0, readers = sorts.map(function (s, i) {
          var t = t6[i], k, old, real, S = state(t);
          if (s === 'one') { k = ones[c]; c += 1; old = rows[k - 1][2]; real = S[k - 1][2]; return { s: s, t: t, k: k, who: 'a skipper', ask: 'Is mooring ' + k + ' free?', ok: old === real }; }
          if (s === 'count') return { s: s, t: t, who: c ? 'the harbour office' : 'the radio', ask: 'How many moorings are free?', ok: many === open(S).length, a: [many, open(S).length] };
          if (s === 'first') return { s: s, t: t, k: need, who: 'a skipper', ask: 'My boat is ' + need + ' metres long. Which is the first free mooring that is long enough?', ok: fits(rows, need) === fits(S, need), none: !fits(rows, need) || !fits(S, need) };
          return { s: s, t: t, who: (s === 'past' ? past : long)[0], ask: (s === 'past' ? past : long)[1], ok: true };
        });
        var wrong = readers.filter(function (x) { return !x.ok; }).length, two = readers.filter(function (x) { return x.s === 'count'; });
        if (!need || readers.some(function (x) { return x.none; }) || wrong !== 2 + item % 3) return null;
        // once in three questions the number is right by luck: as many boats came as left
        if (item % 3 === 1 && !two.some(function (x) { return x.ok && moves.some(function (m) { return m[0] < x.t; }); })) return null;
        if (two[0].who === two[1].who) two[1].who = two[0].who === 'the radio' ? 'the harbour office' : 'the radio';
        return { n: n, rows: rows, moves: moves, readers: readers, many: many, open: open, state: state, fits: fits };
      });
      var T = function (m) { return clock(0, m); };
      var say = function (x, i) {
        var L = (i + 1) + ': ', right = x.ok ? 'right' : 'wrong', hint;
        if (x.s === 'one') hint = 'what has happened at mooring ' + x.k + ' between 3 o’clock and ' + T(x.t) + '?';
        if (x.s === 'count') hint = 'how many boats have come in by ' + T(x.t) + ', and how many have left?';
        if (x.s === 'first') hint = 'which moorings are at least ' + x.k + ' metres long? Which of them are free at ' + T(x.t) + '?';
        if (x.s === 'past') hint = 'can this number still change today?';
        if (x.s === 'long') hint = 'does a boat change how long a mooring is?';
        return pick(L + 'the answer is', ['right', 'wrong'], right, [[x.ok ? 'wrong' : 'right', L + hint]]);
      };
      var f = it.readers.map(say), why = function (x) {
        var S = it.state(x.t);
        return x.s === 'one' ? ['it says ' + it.rows[x.k - 1][2], 'it is ' + S[x.k - 1][2]] : x.s === 'count' ? ['it says ' + it.many, 'it is ' + it.open(S).length] : x.s === 'first' ? ['it says mooring ' + it.fits(it.rows, x.k), 'it is mooring ' + it.fits(S, x.k)] : ['the number of last night', 'the same number'];
      };
      return {
        spec: { rows: it.rows, moves: it.moves, readers: it.readers.map(function (x) { return [x.s, x.t, x.k || 0]; }) },
        stem: [
          P('A small harbour has ' + WORD[it.n] + ' moorings, places where a boat can lie. It works out all its answers once a night, at 3 o’clock, and gives nobody a newer one.'),
          DB([rowsOf('Mooring', ['_mooring', 'metres', 'state'], it.rows, { cap: 'The table Mooring at 3 o’clock' })]),
          TABLE(['time', 'what happens'], it.moves.map(function (m) { return [T(m[0]), m[2] === 'free' ? 'The boat at mooring ' + m[1] + ' leaves.' : 'A boat comes to mooring ' + m[1] + '.']; }), 'The day'),
          TABLE(['', 'time', 'who asks', 'the question'], it.readers.map(function (x, i) { return [String(i + 1), T(x.t), x.who, x.ask]; }), 'Six readers')
        ],
        parts: [part('Each of them gets the answer of last night. Is it right at the time when they ask, or wrong?', [[f[0], f[1]], [f[2], f[3]], [f[4], f[5]]], { show: [TABLE(['', 'the answer', 'at this time'], it.readers.map(function (x, i) { return [String(i + 1)].concat(why(x)); }))] })]
      };
    }
  });
});
