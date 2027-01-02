/* The fresh questions of unit A3.3.3, updating data with SQL. Only the page of this unit loads this script: see "Fresh questions" in
   site/README.md. Here the rows are counted in lists. tools/fresh/a3_0303.py answers each question again: it builds the tables and sends
   the statements to SQLite. What a learner types runs on the rows of code/towers.json, plaster, bunks, lights, ferry, lockers and stands. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, seq = K.seq, P = K.P, TABLE = K.TABLE, range = K.range, nf = K.nf, sorted = K.sorted;
  K.listings('A3.3.3', {}, {});

  function until(f) { var tries = 0, x; do { x = f(); tries += 1; if (tries > 60000) throw new Error('no question after 60,000 tries'); } while (!x); return x; }
  function place(k, item) { return k.order.indexOf(item); }          // which of the 60 it is for a learner: neighbours then get different scenes
  function has(a, x) { return a.indexOf(x) >= 0; }
  function uniq(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }); }
  function first(a) { return a[0]; }
  function and(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function capital(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
  function tick(t) { return '`' + t + '`'; }
  function value(v) { return typeof v === 'number' ? String(v) : "'" + v + "'"; }
  function tuple(row) { return '(' + row.map(value).join(', ') + ')'; }
  function ends(lines) { return lines.slice(0, -1).concat(lines[lines.length - 1] + ';'); }
  function flat(lines) { return lines.map(function (l) { return l.trim(); }).join(' '); }
  function prime(n) { var s = Math.floor(0.38 * n) + 1, both = function (a, b) { return b ? both(b, a % b) : a; }; while (both(s, n) > 1) s += 1; return s; }   // a step that visits each of n things before one comes again
  function setOf(label, list, wrong) { var f = seq(label, list, wrong); f.set = true; return f; }
  function CODE(lines, cap) { var b = { t: 'code', lang: 'sql', lines: lines }; if (cap) b.cap = cap; return b; }
  function DB(items) { return { t: 'db', items: items }; }
  function T(name, cols, rows, cap) { var it = { p: 'table', name: name, cols: cols, rows: rows }; if (cap) it.cap = cap; return it; }

  // ---------- question 1: the line WHERE ----------
  var LISTS = [
    { t: 'Chime', say: 'A workshop makes wind chimes. Some hang in its window, and the others wait in its store.', key: 'chime_no', a: ['made_of', ['glass', 'steel', 'bamboo']], n: ['price', 12, 48, 2], b: ['place', ['window', 'store']] },
    { t: 'Hat', say: 'A theatre keeps a list of its top hats.', key: 'hat_no', a: ['colour', ['black', 'grey', 'white']], n: ['size_cm', 54, 62, 1], b: ['state', ['good', 'dented', 'worn']] },
    { t: 'Ice', say: 'At a winter festival, people carve animals out of ice. Here is the list of them.', key: 'ice_no', a: ['animal', ['swan', 'bear', 'seal']], n: ['height_cm', 60, 180, 10], b: ['state', ['whole', 'cracked', 'melting']] }
  ];
  LISTS.forEach(function (s) { s.cols = [s.key, s.a[0], s.n[0], s.b[0]]; });
  // a line WHERE is { join: AND, OR or nothing, all: [[column, sign, value], ...] }
  function fits(s, w, row) {
    var t = w.all.map(function (c) { var x = row[s.cols.indexOf(c[0])]; return { '=': x === c[2], '<': x < c[2], '>': x > c[2], '<=': x <= c[2], '>=': x >= c[2] }[c[1]]; });
    return w.join === 'OR' ? t.some(Boolean) : t.every(Boolean);
  }
  function meets(s, w, rows) { return rows.filter(function (row) { return fits(s, w, row); }); }
  function where(w) { return w.all.map(function (c, i) { return (i ? '  ' + w.join : 'WHERE') + ' ' + c[0] + ' ' + c[1] + ' ' + value(c[2]); }); }
  function edge(w) { return { join: w.join, all: w.all.map(function (c) { return [c[0], { '<': '<=', '<=': '<', '>': '>=', '>=': '>', '=': '=' }[c[1]], c[2]]; }) }; }
  function slips(s, w, rows, L, of) { // the numbers that a slip with this line gives, and a question back. of: what is counted, from the number of rows that are met
    var n = function (x) { return of(meets(s, x, rows).length); }, c = w.all.filter(function (x) { return x[1] !== '='; })[0], t = [];
    if (c) t.push([n(edge(w)), L + 'look at the row with exactly ' + c[2] + ' in the column ' + tick(c[0]) + '. Does it fit?']);
    if (w.join) {
      t.push([n({ join: w.join === 'AND' ? 'OR' : 'AND', all: w.all }), L + (w.join === 'AND' ? '`AND` wants both things to be true. Are they, in each row that you have counted?' : 'with `OR`, is one of the two enough for a row to fit?')]);
      w.all.forEach(function (x) { t.push([n({ join: 'AND', all: [x] }), L + 'there are two things after `WHERE`. Have you used both?']); });
    }
    return t;
  }
  kind('A3.3.3', {
    id: 'meets', q: 1, land: 1, form: 'Predict', tag: 'the line WHERE', keeps: 'one table and three statements', list: range(0, 60),
    make: function (r, item) {
      var s = LISTS[place(this, item) % 3], third = ['none', 'some', 'error', 'none', 'some'][item % 5], alike = [1, 2, 1, 0, 1, 2][item % 6], slip = ['star', 'from', 'set'][Math.floor(item / 5) % 3];
      var q = until(function () {
        var n = r.int(7, 9), base = 10 * r.int(1, 8), keys = sorted(r.sample(range(base + 1, base + 13), n)), most = (s.n[2] - s.n[1]) / s.n[3];
        var rows = keys.map(function (k) { return [k, r.pick(s.a[1]), s.n[1] + s.n[3] * r.int(0, most), r.pick(s.b[1])]; });
        var A = function () { return [s.a[0], '=', r.pick(s.a[1])]; }, B = function () { return [s.b[0], '=', r.pick(s.b[1])]; };
        var N = function () { return [s.n[0], r.pick(['<', '>', '<=', '>=']), r.bool(0.7) ? r.pick(rows)[2] : s.n[1] + s.n[3] * r.int(1, most - 1)]; };
        var W = function (list) { return { join: list.length < 2 ? '' : r.pick(['AND', 'AND', 'OR']), all: list }; };
        // the first statement: some of the rows that it meets say the new value already
        var w1 = W(r.pick([[A()], [N()], [A(), N()]])), v1 = r.pick(s.b[1]);
        var met1 = meets(s, w1, rows), same1 = met1.filter(function (x) { return x[3] === v1; });
        if (met1.length < 2 || met1.length > 6 || same1.length !== alike || met1.length === same1.length) return null;
        // the second takes rows out
        var w2 = W(r.pick([[A()], [N()], [B()], [A(), N()], [B(), N()], [A(), B()]])), gone = meets(s, w2, rows);
        if (gone.length < 2 || gone.length > n - 2 || gone.length * 2 === n || flat(where(w2)) === flat(where(w1))) return null;
        // the third finds nothing, or a few rows, or is turned down
        var w3 = W(r.pick([[A()], [N()], [A(), N()], [A(), B()], [B(), N()]])), met3 = meets(s, w3, rows), take = slip === 'star' ? true : slip === 'from' || slip === 'set' ? false : null, v3 = r.pick(s.b[1]);
        if (third !== 'error') take = r.bool();
        if (third === 'none' ? met3.length > 0 || (w3.join && w3.all.some(function (c) { return !meets(s, { join: '', all: [c] }, rows).length; })) : met3.length < 1 || met3.length > 3) return null;
        if (!take && (w3.all.some(function (c) { return c[0] === s.b[0]; }) || met3.some(function (x) { return x[3] === v3; }))) return null;
        if (flat(where(w3)) === flat(where(w1)) || flat(where(w3)) === flat(where(w2))) return null;
        return { rows: rows, w1: w1, v1: v1, met1: met1, same1: same1, w2: w2, gone: gone, w3: w3, met3: met3, take: take, v3: v3 };
      });
      var rows = q.rows, n = rows.length, no = function (x) { return x[0]; }, nos = function (list) { return list.map(no).join(', '); };
      var sql = [
        ends(['UPDATE ' + s.t, 'SET ' + s.b[0] + ' = ' + value(q.v1)].concat(where(q.w1))),
        ends(['DELETE FROM ' + s.t].concat(where(q.w2))),
        ends((q.take ? ['DELETE FROM ' + s.t] : ['UPDATE ' + s.t, 'SET ' + s.b[0] + ' = ' + value(q.v3)]).concat(where(q.w3)))
      ];
      if (third === 'error') {
        if (slip === 'star') sql[2][0] = 'DELETE * FROM ' + s.t;
        if (slip === 'from') sql[2][0] = 'UPDATE FROM ' + s.t;
        if (slip === 'set') sql[2][1] = sql[2][1].replace('SET ', '');
      }
      var met = q.met1.length, all = function (x) { return x; }, M = 'Rows that it meets: ', D = 'Rows that look different: ', L = 'Rows left: ', right3 = third === 'error' ? 0 : q.met3.length;
      var because = { star: '`DELETE` takes whole rows, so there is no star', from: '`UPDATE` has no `FROM`', set: 'the word `SET` is missing' }[slip];
      return {
        spec: { table: s.t, cols: s.cols, rows: rows, sql: sql.map(flat) },
        stem: [P(s.say), DB([T(s.t, ['_' + s.key].concat(s.cols.slice(1)), rows)]), P('Here are three statements, each on its own. Each of them finds the table as it is above.')].concat(sql.map(function (x, i) { return CODE(x, 'Statement ' + (i + 1)); })),
        parts: [
          part('Statement 1. How many rows does it meet? How many rows look different afterwards?', [
            [num('rows that it meets', met, slips(s, q.w1, rows, M, all).concat([[met - q.same1.length, M + 'does the line `WHERE` ask what a row says in the column ' + tick(s.b[0]) + '?'], [n - met, M + 'are these the rows that fit the line `WHERE`, or the others?'], [n, M + 'does the line `WHERE` let every row through?']]))],
            [num('rows that look different', met - q.same1.length, [[met, D + 'does every row that it meets say something else than before?'], [rows.filter(function (x) { return x[3] === q.v1 || has(q.met1, x); }).length, D + 'did some of these rows say ' + tick(value(q.v1)) + ' before?'], [q.same1.length, D + 'these say ' + tick(value(q.v1)) + ' already. And the others?']].concat(slips(s, q.w1, rows, D, all)))]
          ]),
          part('Statement 2. How many rows are left in the table?', [
            [num('rows left', n - q.gone.length, [[q.gone.length, L + 'is this how many rows go, or how many stay?']].concat(slips(s, q.w2, rows, L, function (x) { return n - x; }), [[n, L + 'does the line `WHERE` find no row at all?'], [0, L + 'does every row fit the line `WHERE`?']]))]
          ]),
          part('Statement 3. Does the database send back an error? How many rows does the statement meet? If it is turned down, it meets 0 rows.', [
            [pick('the database sends back', ['an error', 'no error'], third === 'error' ? 'an error' : 'no error', [['an error', 'The database sends back: read the statement word by word. Is there a word that the database cannot understand?'], ['no error', 'The database sends back: read the statement word by word. Is each word at its place, and is none missing?']]),
              num('rows that it meets', right3, third === 'error' ? range(1, n + 1).map(function (x) { return [x, M + 'can it look for rows if the database does not understand it?']; }) : slips(s, q.w3, rows, M, all).concat([[n - q.met3.length, M + 'are these the rows that fit the line `WHERE`, or the others?'], right3 ? [0, M + 'go through the table row by row. Does no row fit?'] : [1, M + 'go through the table row by row. Which one fits?'], [n, M + 'does the line `WHERE` let every row through?']]))]
          ])
        ].map(function (p, i) {
          p.show = [[TABLE(['rows that it meets', 'what happens'], [[nos(q.met1), q.same1.length ? and(q.same1.map(no)) + ' said ' + tick(value(q.v1)) + ' before, and the others look different' : 'each of them looks different']])],
            [TABLE(['rows that go', 'rows that stay'], [[nos(q.gone), nos(rows.filter(function (x) { return !has(q.gone, x); }))]])],
            [third === 'error' ? P('The database turns it down: ' + because + '.') : P(right3 ? 'It meets ' + K.many(right3, 'row', 'rows') + ': ' + nos(q.met3) + '.' : 'No row fits. The statement has done its work, and has met 0 rows. That is no error.')]][i];
          return p;
        })
      };
    }
  });

  // ---------- question 2: one fact that has changed, and a line that meets too many rows ----------
  var FACTS = [
    { db: 'towers', t: 'Tower', cols: ['tower_no', 'village', 'region', 'state', 'homes'], one: 'tower', say: 'Some villages here share their names. This is the list of their water towers, and `homes` says how many homes get their water from each tower.',
      rows: [[11, 'Newton', 'west', 'good', 320], [12, 'Milton', 'north', 'rusty', 450], [14, 'Newton', 'east', 'leaking', 180], [15, 'Weston', 'west', 'good', 260], [17, 'Milton', 'south', 'good', 390], [18, 'Newton', 'north', 'good', 540], [20, 'Weston', 'east', 'rusty', 210], [21, 'Milton', 'west', 'leaking', 150]],
      who: function (x) { return 'the tower of ' + x[1] + ' in the ' + x[2]; }, step: 10, by: [12, 15, 20, 25, 30, 40],
      news: { good: '# has been mended. Its state is now `good`.', rusty: 'there is rust on #. Its state is now `rusty`.', leaking: 'water runs out of #. Its state is now `leaking`.', to: '# now gives water to * homes.', plus: '# now gives water to * more homes.' } },
    { db: 'plaster', t: 'Model', cols: ['model_no', 'shows', 'room', 'state', 'drawn'], one: 'model', say: 'A drawing school has hands, feet and horses of plaster as models for its pupils. `drawn` says how often each model was drawn.',
      rows: [[31, 'hand', 'blue', 'clean', 46], [32, 'horse', 'green', 'dusty', 28], [34, 'hand', 'green', 'clean', 61], [35, 'foot', 'blue', 'cracked', 17], [36, 'horse', 'blue', 'dusty', 39], [38, 'hand', 'attic', 'dusty', 12], [39, 'foot', 'attic', 'clean', 24], [41, 'foot', 'green', 'clean', 33]],
      who: function (x) { return 'the ' + x[1] + ' in the ' + x[2] + (x[2] === 'attic' ? '' : ' room'); }, step: 1, by: [3, 4, 5, 6, 7, 8, 9],
      news: { clean: '# has been washed. Its state is now `clean`.', dusty: 'nobody has wiped # for a year. Its state is now `dusty`.', cracked: '# has fallen from its shelf. Its state is now `cracked`.', to: 'somebody has counted again: # was drawn * times.', plus: '# was drawn * more times this week.' } }
  ];
  kind('A3.3.3', {
    id: 'row', q: 2, land: 1, form: 'Sabo', tag: 'one fact that has changed', keeps: 'one UPDATE', bug: true, list: range(0, 60),
    make: function (r, item) {
      var k = this, sortOf = function (i) { return ['plus', 'state', 'state', 'to', 'plus', 'state'][i % 6]; }, classOf = function (i) { return [place(k, i) % 2, sortOf(i), 1 + Math.floor(i / 6) % 2].join(); };
      var s = FACTS[place(k, item) % 2], sort = sortOf(item), by = 1 + Math.floor(item / 6) % 2, col = sort === 'state' ? 3 : 4;
      var story = function (x, v) { // the row x gets the new value v, and the line of the gecko meets its neighbours too
        var met = s.rows.filter(function (y) { return y[by] === x[by]; }), now = function (y) { return sort === 'plus' ? y[col] + v : v; };
        var wrong = met.filter(function (y) { return y !== x && now(y) !== y[col]; }), before = met.filter(function (y) { return now(y) === y[col]; });
        return v === x[col] || !wrong.length ? null : { x: x, met: met, col: s.cols[col], v: v, wrong: wrong, before: before };
      };
      // all the stories of this sort, so that no two questions tell the same one
      var all = [], twins = k.order.slice(0, place(k, item)).filter(function (i) { return classOf(i) === classOf(item); }).length;
      s.rows.forEach(function (x) {
        (sort === 'state' ? Object.keys(s.news).slice(0, 3) : sort === 'plus' ? s.by : [-9, -7, -6, -4, -3, 3, 4, 6, 7, 9].map(function (d) { return x[4] + s.step * d; })).forEach(function (v) {
          if (sort !== 'to' || (v > 2 && s.rows.every(function (y) { return y[4] !== v; }))) all.push(story(x, v));
        });
      });
      all = all.filter(Boolean);
      var q = all[(twins * prime(all.length) + (by === 1 ? 0 : Math.floor(0.6 * all.length))) % all.length];
      var no = first, sign = sort === 'plus' ? q.col + ' + ' + q.v : value(q.v), head = ['UPDATE ' + s.t, 'SET ' + q.col + ' = ' + sign], key = 'WHERE ' + s.cols[0] + ' = ';
      var sabo = head.concat('WHERE ' + s.cols[by] + ' = ' + value(q.x[by]) + ';'), model = head.concat(key + q.x[0] + ';'), R = 'Wrong rows: ', M = 'Rows that it met: ', C = capital(tick(s.cols[by]));
      var bad = [
        [flat(sabo), 'toomany', 'Is there a column that says something else in each row?'],
        [flat(head) + ';', 'toomany', 'Which line says which rows are meant?'],
        [flat(head) + ' WHERE ' + s.cols[1] + ' = ' + value(q.x[1]) + ' AND ' + s.cols[2] + ' = ' + value(q.x[2]) + ';', 'second', 'It meets the right row today. Which column can never say the same in two rows?'],
        [flat(head) + ' ' + key + q.wrong[0][0] + ';', 'tables', 'Read the news again. Which ' + s.one + ' is it about?']
      ];
      if (sort === 'plus') bad.push(['UPDATE ' + s.t + ' SET ' + q.col + ' = ' + q.v + ' ' + key + q.x[0] + ';', 'tables', 'The news says how many more. More than what?']);
      if (sort === 'to') bad.push(['UPDATE ' + s.t + ' SET ' + q.col + ' = ' + q.col + ' + ' + q.v + ' ' + key + q.x[0] + ';', 'tables', 'Does the news give the whole number, or how many more?']);
      if (sort === 'state') bad.push(['UPDATE ' + s.t + ' SET ' + q.col + ' = ' + q.v + ' ' + key + q.x[0] + ';', 'error']);
      var others = q.met.filter(function (y) { return y !== q.x; }), yes = sort === 'plus';
      return {
        spec: { db: s.db, table: s.t, cols: s.cols, rows: s.rows, by: s.cols[by], is: q.x[by], key: q.x[0], col: q.col, sort: sort, v: q.v },
        stem: [P(s.say), DB([T(s.t, ['_' + s.cols[0]].concat(s.cols.slice(1)), s.rows)]), P('There is news: ' + s.news[sort === 'state' ? q.v : sort].replace('#', s.who(q.x)).replace('*', nf(q.v)) + ' The gecko has sent this statement.'), CODE(sabo, 'The statement of the gecko')],
        parts: [
          part('It has run once. How many rows did it meet? Which rows say something wrong now? Type their numbers.', [
            [num('rows that it met', q.met.length, [[1, M + 'in how many rows does ' + tick(s.cols[by]) + ' say ' + tick(value(q.x[by])) + '?'], [others.length, M + 'did you count the ' + s.one + ' of the news too?'], [q.met.length - q.before.length, M + 'does a row have to look different to be met?'], [s.rows.length, M + 'which rows does the line `WHERE` let through?']])],
            [setOf('wrong rows', q.wrong.map(no), [[q.met.map(no), R + 'the news is about one of these. Is that one wrong?'], [q.met.filter(function (y) { return !has(q.before, y); }).map(no), R + 'the news is about one of these. Is that one wrong?'], [others.map(no), R + 'does each of these say something else than before?'], [[q.x[0]], R + 'the news is about this one. Which others did the statement meet?']])]
          ], { show: [TABLE([tick(s.cols[0]), 'before', 'now', ''], q.met.map(function (y) { return [String(y[0]), String(y[s.cols.indexOf(q.col)]), String(sort === 'plus' ? y[4] + q.v : q.v), y === q.x ? 'right' : has(q.before, y) ? 'as before' : '**wrong**']; }))] }),
          part('Nobody has noticed it. A week later somebody has only this statement and the table as it is then. Can they work out what the wrong rows said before?', [
            [pick('can they work it out', ['yes', 'no'], yes ? 'yes' : 'no', yes ? [['no', 'What did the statement do with each old number? Can that be turned round?']] : [['yes', 'Is there a place where the old value can still be read?']])]
          ], { why: yes ? 'The new number was made from the old one. So they take ' + q.v + ' away again in the rows that the statement met.' : 'The new value was written over the old one. Nothing says what stood there, so only a copy of the old table helps.' }),
          part('Go back to the table above. Mend the statement, so that it meets the right row, and can never meet a second one.', [
            [K.SQL('your SQL', model, { db: s.db, kind: 'change', start: sabo, bad: bad })]
          ])
        ]
      };
    }
  });

  // ---------- question 4: one statement, sent again and again ----------
  var AGAIN = [
    { t: 'Place', key: 'place_no', col: 'bags', op: '+', say: 'A river is high, and sandbags keep the water out at four places. Every hour a lorry brings more bags to the places that have too few. Each time the same statement is sent.', one: 'place', by: [20, 30, 40], limits: [100, 120, 140, 160], unit: 10 },
    { t: 'Depot', key: 'depot_no', col: 'tonnes', op: '+', say: 'Four depots keep salt for icy roads. Every night a train brings more salt to the depots that have too little. Each time the same statement is sent.', one: 'depot', by: [15, 20, 25], limits: [70, 80, 90, 100], unit: 5 },
    { t: 'Tank', key: 'tank_no', col: 'grams', op: '*', say: 'A firm grows algae in four tanks. Where they have room, they double their weight in a day. Every evening the same statement is sent.', one: 'tank', by: [2], limits: [60, 80, 100, 120], unit: 5 },
    { t: 'Barn', key: 'barn_no', col: 'bales', op: '-', say: 'A farm has four barns with bales of hay. Every day it sells some bales out of each barn that still has many. Each evening the same statement is sent.', one: 'barn', by: [15, 20, 25, 30], limits: [40, 50, 60, 70], unit: 5 }
  ];
  kind('A3.3.3', {
    id: 'again', q: 4, land: 2, form: 'Trace', tag: 'a new value made from the old one', keeps: 'one UPDATE, sent again and again', list: range(0, 60),
    make: function (r, item) {
      var s = AGAIN[place(this, item) % 4], down = s.op === '-', last = [4, 3, 5, 4, 3, 4][item % 6], flatRow = item % 3 === 0;
      var q = until(function () {
        var by = r.pick(s.by), limit = r.pick(s.limits), lo = down ? limit - 3 * s.unit : s.unit, hi = down ? limit + by * 4 : limit + 3 * s.unit, rows = range(0, 4).map(function () { return s.unit * r.int(Math.ceil(lo / s.unit), Math.floor(hi / s.unit)); });
        var meets = function (v) { return down ? v > limit : v < limit; }, step = function (v) { return s.op === '+' ? v + by : s.op === '*' ? v * by : v - by; }, times = [rows];
        while (times[times.length - 1].some(meets)) times.push(times[times.length - 1].map(function (v) { return meets(v) ? step(v) : v; }));
        if (times.length !== last || uniq(rows).length < 4 || rows.some(function (v) { return v <= 0; })) return null;          // times[k]: after k times. So the time with the number times.length changes nothing
        var out = rows.filter(function (v) { return !meets(v); }).length;
        if (out < 1 || out > 2 || has(rows, limit) !== flatRow) return null;
        if (times[times.length - 1].every(function (v) { return v === limit; })) return null;
        return { by: by, limit: limit, rows: rows, times: times, meets: meets, step: step };
      });
      var rows = q.rows, t1 = q.times[1], t2 = q.times[2] || t1, t3 = t2.filter(q.meets).length, sign = down ? '>' : '<', sql = ['UPDATE ' + s.t, 'SET ' + s.col + ' = ' + s.col + ' ' + s.op + ' ' + q.by, 'WHERE ' + s.col + ' ' + sign + ' ' + q.limit + ';'];
      var stop = function (v) { return down ? Math.max(v, q.limit) : Math.min(v, q.limit); }, ONE = 'After one time: ', TWO = 'After two times: ', TH = 'Rows the third time: ', NO = 'Number of that time: ';
      var clip = function (list) { return list.map(function (v) { return q.meets(v) ? stop(q.step(v)) : v; }); }, edgeRows = function (list) { return list.map(function (v) { return q.meets(v) || v === q.limit ? q.step(v) : v; }); };
      var firstMet = rows.filter(q.meets)[0], twice = rows.map(function (v) { return q.meets(v) ? q.step(q.step(v)) : v; });
      return {
        spec: { table: s.t, cols: [s.key, s.col], rows: rows.map(function (v, i) { return [i + 1, v]; }), sql: flat(sql) },
        stem: [P(s.say), DB([T(s.t, ['_' + s.key, s.col], rows.map(function (v, i) { return [i + 1, v]; }))]), CODE(sql, 'The statement')],
        parts: [
          part('The statement is sent once, and then a second time. What does the column ' + tick(s.col) + ' say after each of them? Type the numbers from the top.', [
            [seq('after one time', t1, [[rows.map(q.step), ONE + 'does the line `WHERE` let each row through?'], [edgeRows(rows), ONE + 'is ' + q.limit + (down ? ' more' : ' less') + ' than ' + q.limit + '?'], [clip(rows), ONE + 'does any line say that the number has to stop at ' + q.limit + '?'], [rows.map(function (v) { return q.meets(v) ? q.step(firstMet) : v; }), ONE + 'from which old number does each row make its new one?'], [rows, ONE + 'which rows does the line `WHERE` let through?']])],
            [seq('after two times', t2, [[twice, TWO + 'the second time, which numbers does the line `WHERE` look at?'], [t1, TWO + 'does the statement know that it was sent before?'], [clip(clip(rows)), TWO + 'does any line say that the number has to stop at ' + q.limit + '?'], [edgeRows(t1), TWO + 'is ' + q.limit + (down ? ' more' : ' less') + ' than ' + q.limit + '?'], [t1.map(q.step), TWO + 'does the line `WHERE` let each row through?'], [rows, TWO + 'does the second time take the first one back?']])]
          ]),
          part('It is sent a third time. How many rows does it meet then?', [
            [num('rows the third time', t3, [[rows.filter(q.meets).length, TH + 'which numbers does it find in the table when it comes the third time?'], [t1.filter(q.meets).length, TH + 'which numbers does it find in the table when it comes the third time?'], [t2.filter(function (v) { return q.meets(v) || v === q.limit; }).length, TH + 'is ' + q.limit + (down ? ' more' : ' less') + ' than ' + q.limit + '?'], [4, TH + 'does the line `WHERE` let each row through?'], [4 - t3, TH + 'are these the rows that it meets, or the others?']])]
          ]),
          part('It is sent again and again. Which time is the first at which it meets no row at all? Type a number, such as 1 for the first time.', [
            [num('number of that time', last, [[last - 1, NO + 'is there still a row that it meets at this time?'], [last + 1, NO + 'did it still meet a row one time earlier?'], [last - 2, NO + 'go on until the line `WHERE` finds nothing any more. Which time is that?']])]
          ])
        ].map(function (p, i) {
          if (i === 2) p.show = [TABLE([''].concat(rows.map(function (v, j) { return s.one + ' ' + (j + 1); })), q.times.map(function (t, j) { return [j ? 'after ' + K.many(j, 'time', 'times') : 'the start'].concat(t.map(String)); }))];
          return p;
        })
      };
    }
  });

  // ---------- question 5: two pictures, and the three statements between them ----------
  var PICTURES = [
    { db: 'bunks', t: 'Bunk', cols: ['bunk_no', 'room', 'place', 'state'], one: 'bunk', say: 'High up in the mountains, hikers sleep in the bunks of a hut. This is the list of the bunks.', next: 19,
      rows: [[11, 1, 'top', 'good'], [12, 1, 'bottom', 'creaks'], [14, 2, 'top', 'good'], [15, 2, 'bottom', 'good'], [17, 3, 'top', 'creaks'], [18, 3, 'bottom', 'good']],
      fresh: function (r, gone) { return r.bool() ? [gone[1], gone[2], 'good'] : [4, r.pick(['top', 'bottom']), r.pick(['good', 'good', 'creaks'])]; },
      change: function (r, x) { return { room: r.pick([1, 2, 3, 4]), state: r.pick(['good', 'creaks', 'broken']) }; }, may: ['state', 'room'], who: ['room', 'place'] },
    { db: 'lights', t: 'Light', cols: ['light_no', 'colour', 'reach_km', 'stands_at'], one: 'searchlight', say: 'A firm hires out searchlights. `reach_km` says how far each of them shines.', next: 29,
      rows: [[21, 'white', 8, 'store'], [22, 'white', 5, 'harbour'], [24, 'green', 5, 'store'], [25, 'red', 3, 'airfield'], [27, 'red', 8, 'store'], [28, 'green', 3, 'airfield']],
      fresh: function (r, gone) { return [r.pick(['white', 'green', 'red']), r.pick([3, 5, 8]), r.pick(['store', 'store', 'castle'])]; },
      change: function (r, x) { return { stands_at: r.pick(['store', 'harbour', 'airfield', 'castle']), colour: r.pick(['white', 'green', 'red']) }; }, may: ['stands_at', 'colour'], who: ['colour', 'reach_km'] }
  ];
  kind('A3.3.3', {
    id: 'three', q: 5, land: 2, form: 'Gostan', tag: 'from two pictures to the statements', keeps: 'six rows before, and six rows after', list: range(0, 60),
    make: function (r, item) {
      var turn = place(this, item), s = PICTURES[turn % 2], two = item % 3 === 1, col = s.may[Math.floor(item / 3) % 2], at = function (c) { return s.cols.indexOf(c); };
      var pairs = []; s.rows.forEach(function (a) { s.rows.forEach(function (b) { if (a !== b) pairs.push([a, b]); }); });
      var pair = pairs[(Math.floor(turn / 2) * prime(pairs.length)) % pairs.length], gone = pair[0], x = pair[1];          // six rows make 30 pairs: no two questions have the same one
      var q = until(function () {
        var to = s.change(r, x), set = two ? s.may.slice() : [col], now = x.slice(), row;
        set.forEach(function (c) { now[at(c)] = to[c]; });
        if (set.some(function (c) { return now[at(c)] === x[at(c)]; })) return null;
        row = [s.next].concat(s.fresh(r, gone));
        var after = s.rows.filter(function (y) { return y !== gone; }).map(function (y) { return y === x ? now : y; }).concat([row]);
        if (uniq(after.map(function (y) { return y.slice(1, 3).join(); })).length < after.length) return null;             // no two at one place
        return { gone: gone, x: x, set: set.sort(function (a, b) { return at(a) - at(b); }), now: now, row: row, after: after };
      });
      var by = function (x) { return 'WHERE ' + s.who.map(function (c) { return c + ' = ' + value(x[at(c)]); }).join(' AND '); }, key = function (n) { return 'WHERE ' + s.cols[0] + ' = ' + n; };
      var set = function (cols) { return 'SET ' + cols.map(function (c) { return c + ' = ' + value(q.now[at(c)]); }).join(', '); }, up = 'UPDATE ' + s.t, rest = s.cols.slice(1);
      var once = 'In this table it meets one row. Could another row say the same one day?';
      var took = ['DELETE FROM ' + s.t, key(q.gone[0]) + ';'], put = ['INSERT INTO ' + s.t, 'VALUES ' + tuple(q.row) + ';'], changed = [up, set(q.set), key(q.x[0]) + ';'];
      return {
        spec: { db: s.db, table: s.t, cols: s.cols, rows: s.rows, after: q.after, gone: q.gone[0], row: q.row, key: q.x[0], set: q.set.map(function (c) { return [c, q.now[at(c)]]; }) },
        stem: [P(s.say), DB([T(s.t, ['_' + s.cols[0]].concat(rest), s.rows, 'In the morning')]), DB([T(s.t, ['_' + s.cols[0]].concat(rest), q.after, 'In the evening')]),
          P('In between, three statements have run, and nobody has kept them. Each of them met one row, and could never have met a second one.')],
        parts: [
          part('Compare the two pictures. Which row has gone? Which one is new? Which one is still there, and says something else? Type their numbers.', [
            [num('gone', q.gone[0], [[q.row[0], 'Gone: in which of the two pictures does this row stand?'], [q.x[0], 'Gone: is this number missing in the evening?']]), num('new', q.row[0], [[q.gone[0], 'New: in which of the two pictures does this row stand?'], [q.x[0], 'New: was this number there in the morning?']]),
              num('changed', q.x[0], [[q.gone[0], 'Changed: is this row still there in the evening?'], [q.row[0], 'Changed: was this row there in the morning?']])]
          ]),
          part('Write the statement that took the row out. The page tries it on the rows of the morning.', [
            [K.SQL('your SQL', took, { db: s.db, kind: 'change', bad: [
              ['DELETE FROM ' + s.t + ';', 'toomany', 'Which line says which row is meant?'],
              ['DELETE FROM ' + s.t + ' ' + by(q.gone) + ';', 'second', once],
              ['DELETE FROM ' + s.t + ' ' + key(q.x[0]) + ';', 'tables', 'Which number is missing in the evening?'],
              ['DELETE * FROM ' + s.t + ' ' + key(q.gone[0]) + ';', 'error']] })]
          ]),
          part('Write the statement that put the new row in. It is tried on the rows of the morning too.', [
            [K.SQL('your SQL', put, { db: s.db, kind: 'change', bad: [
              ['INSERT INTO ' + s.t + ' (' + rest.join(', ') + ') VALUES ' + tuple(q.row.slice(1)) + ';', 'second', 'You leave the number to the database. Will it always choose this one?'],
              [up + ' SET ' + s.cols[0] + ' = ' + q.row[0] + ' ' + key(q.gone[0]) + ';', 'toomany', 'Is this an old row with another number, or one more row?'],
              ['INSERT INTO ' + s.t + ' VALUES ' + tuple([q.gone[0]].concat(q.row.slice(1))) + ';', 'error']] })]
          ]),
          part('Write the statement that changed the row which is still there. This one is tried on the rows of the morning as well.', [
            [K.SQL('your SQL', changed, { db: s.db, kind: 'change', bad: [
              [up + ' ' + set(q.set) + ';', 'toomany', 'Which line says which row is meant?'],
              [up + ' ' + set(q.set) + ' ' + by(q.x) + ';', 'second', once]
            ].concat(two ? q.set.map(function (c) { return [up + ' ' + set([c]) + ' ' + key(q.x[0]) + ';', 'tables', 'Compare this row column by column. Is this all that has changed?']; }) : [[up + ' ' + set(q.set) + ' ' + key(q.row[0]) + ';', 'tables', 'Did this row stand in the table in the morning?']]) })]
          ])
        ]
      };
    }
  });

  // ---------- question 6: three statements and the foreign keys ----------
  var GROUPS = [
    { p: ['Falconer', 'falconer_no', 'since'], a: ['Falcon', 'falcon_no'], b: ['Fair', 'fair_no'], one: 'falconer', oneA: 'falcon', oneB: 'fair', say: 'Falconers fly their falcons at fairs. Each falcon belongs to one falconer, and one falconer comes to each fair.', attr: function (r) { return r.int(2008, 2025); },
      leave: 'Falconer # stops, and takes all falcons along. The fairs of falconer # leave the list too.', come: 'Falconer + is new here, brings a falcon, and gets a fair.', swap: 'Falconer + is new, and takes over all falcons of falconer #, who stops.', out: 'Falconer # stops, and takes the falcons along. Falconer = gets one more fair.', 'in': 'Falconer + is new here, and brings a falcon. One fair will not take place.', free: 'Falconer = began in another year than the list says, and gets one more falcon. One fair will not take place.', alone: 'Falconer # has no falcon any more, and stops. Falconer = gets one more falcon, and one fair will not take place.' },
    { p: ['Stand', 'stand_no', 'seats'], a: ['Steward', 'steward_no'], b: ['Ticket', 'ticket_no'], one: 'stand', oneA: 'steward', oneB: 'ticket', say: 'People watch the horse races from stands. Each steward looks after one stand, and each ticket is for one stand.', attr: function (r) { return 20 * r.int(6, 40); },
      leave: 'Stand # is pulled down. Its stewards and its tickets go too.', come: 'Stand + opens, with one steward. One ticket for it is sold.', swap: 'Stand # is pulled down, and its stewards go over to the new stand +.', out: 'Stand # is pulled down, and its stewards go. One more ticket is sold for stand =.', 'in': 'Stand + opens, with one steward. Somebody gives a ticket back.', free: 'Stand = has another number of seats now, and gets one more steward. Somebody gives a ticket back.', alone: 'Nobody works in stand # any more, and it is pulled down. Stand = gets one more steward, and somebody gives a ticket back.' },
    { p: ['Hill', 'hill_no', 'height_m'], a: ['Telescope', 'telescope_no'], b: ['Bench', 'bench_no'], one: 'hill', oneA: 'telescope', oneB: 'bench', say: 'Round a town there are hills with benches, and with telescopes that work for a coin.', attr: function (r) { return 10 * r.int(18, 60); },
      leave: 'Nobody may walk up hill # any more. Its telescopes and its benches are taken down.', come: 'A path now leads up hill +. It gets a telescope and a bench.', swap: 'Nobody may walk up hill # any more. Its telescopes are carried to hill +, which is new on the list.', out: 'Nobody may walk up hill # any more, and its telescopes are taken down. Hill = gets one more bench.', 'in': 'A path now leads up hill +, and it gets a telescope. One old bench is taken away.', free: 'Hill = has been measured again, and gets one more telescope. One old bench is taken away.', alone: 'Hill # has nothing on it, and leaves the list. Hill = gets one more telescope, and one old bench is taken away.' }
  ];
  function orders(list) { return list.length < 2 ? [list] : [].concat.apply([], list.map(function (x, i) { return orders(list.slice(0, i).concat(list.slice(i + 1))).map(function (rest) { return [x].concat(rest); }); })); }
  // one statement at a time. Gives back the number of the statement that is turned down, or 0, and the tables
  function send(t, steps, order) {
    var P0 = t.p.map(function (x) { return x.slice(); }), kids = { a: t.a.map(function (x) { return x.slice(); }), b: t.b.map(function (x) { return x.slice(); }) };
    for (var i = 0; i < order.length; i++) {
      var s = steps[order[i] - 1], known = function (x) { return P0.some(function (y) { return y[0] === x; }); }, points = function (y) { return y[1] === s.x; };
      if (s.d === 'leave') { if (kids.a.some(points) || kids.b.some(points)) return { no: order[i], why: s }; P0 = P0.filter(function (y) { return y[0] !== s.x; }); }
      if (s.d === 'come') P0.push([s.x, s.v]);
      if (s.d === 'attr') P0.forEach(function (y) { if (y[0] === s.x) y[1] = s.v; });
      if (s.d === 'all') kids[s.k] = kids[s.k].filter(function (y) { return y[1] !== s.x; });
      if (s.d === 'one') kids[s.k] = kids[s.k].filter(function (y) { return y[0] !== s.n; });
      if (s.d === 'add') { if (!known(s.x)) return { no: order[i], why: s }; kids[s.k].push([s.n, s.x]); }
      if (s.d === 'over') { if (!known(s.to) && kids[s.k].some(points)) return { no: order[i], why: s }; kids[s.k].forEach(function (y) { if (y[1] === s.x) y[1] = s.to; }); }
    }
    return { no: 0, p: P0, a: kids.a, b: kids.b };
  }
  kind('A3.3.3', {
    id: 'order', q: 6, land: 2, form: 'Like that also can?', tag: 'the order of three statements', keeps: 'three tables and two foreign keys', list: range(0, 60),
    make: function (r, item) {
      var s = GROUPS[place(this, item) % 3], what = ['leave', 'come', 'swap', 'out', 'in', 'leave', 'come', 'swap', 'free', 'alone'][item % 10];
      var q = until(function () {
        var n = r.int(3, 4), base = r.int(1, 5), ids = range(base, base + n), kids = function (from, m) { return range(0, m).map(function (i) { return [from + i, r.pick(ids)]; }); };
        var t = { p: ids.map(function (i) { return [i, s.attr(r)]; }), a: kids(10 * r.int(2, 4) + 1, r.int(4, 5)), b: kids(10 * r.int(6, 8) + 1, r.int(3, 5)) };
        var x = r.pick(ids), y = r.pick(ids.filter(function (i) { return i !== x; })), on = function (k) { return t[k].filter(function (z) { return z[1] === x; }).length; }, fresh = base + n, A = t.a[t.a.length - 1][0] + 1, B = t.b[t.b.length - 1][0] + 1, bye = r.pick(t.b)[0], v = s.attr(r);
        if (uniq(t.p.map(function (z) { return z[1]; })).length < n || t.p.some(function (z) { return z[1] === v; })) return null;
        if (what === 'leave' && !(on('a') && on('b'))) return null;
        if ((what === 'swap' || what === 'out') && !(on('a') && !on('b'))) return null;
        if (what === 'alone' && (on('a') || on('b'))) return null;
        if (what === 'free' && !on('a')) return null;
        var steps = {
          leave: [{ d: 'all', k: 'a', x: x }, { d: 'all', k: 'b', x: x }, { d: 'leave', x: x }],
          come: [{ d: 'come', x: fresh, v: v }, { d: 'add', k: 'a', n: A, x: fresh }, { d: 'add', k: 'b', n: B, x: fresh }],
          swap: [{ d: 'come', x: fresh, v: v }, { d: 'over', k: 'a', x: x, to: fresh }, { d: 'leave', x: x }],
          out: [{ d: 'all', k: 'a', x: x }, { d: 'leave', x: x }, { d: 'add', k: 'b', n: B, x: y }],
          'in': [{ d: 'come', x: fresh, v: v }, { d: 'add', k: 'a', n: A, x: fresh }, { d: 'one', k: 'b', n: bye }],
          free: [{ d: 'attr', x: y, v: v }, { d: 'add', k: 'a', n: A, x: y }, { d: 'one', k: 'b', n: bye }],
          alone: [{ d: 'leave', x: x }, { d: 'add', k: 'a', n: A, x: y }, { d: 'one', k: 'b', n: bye }]
        }[what];
        return { t: t, x: x, y: y, fresh: fresh, steps: r.shuffle(steps) };
      });
      var t = q.t, all = orders([1, 2, 3]), ran = all.map(function (o) { return send(t, q.steps, o); }), good = all.filter(function (o, i) { return !ran[i].no; }), end = ran.filter(function (x) { return !x.no; })[0];
      var show = good.length === 1 ? 1 : good.length === 2 ? r.int(1, 2) : good.length === 3 ? 2 : 4;
      var asked = r.shuffle(r.sample(good, show).concat(r.sample(all.filter(function (o) { return !has(good, o); }), 4 - show)));
      var kid = { a: s.a, b: s.b }, pk = s.p[1], oneOf = { a: s.oneA, b: s.oneB };
      var text = function (x) {
        return { leave: 'DELETE FROM ' + s.p[0] + ' WHERE ' + pk + ' = ' + x.x, come: 'INSERT INTO ' + s.p[0] + ' VALUES (' + x.x + ', ' + x.v + ')', attr: 'UPDATE ' + s.p[0] + ' SET ' + s.p[2] + ' = ' + x.v + ' WHERE ' + pk + ' = ' + x.x,
          all: x.k && 'DELETE FROM ' + kid[x.k][0] + ' WHERE ' + pk + ' = ' + x.x, one: x.k && 'DELETE FROM ' + kid[x.k][0] + ' WHERE ' + kid[x.k][1] + ' = ' + x.n, add: x.k && 'INSERT INTO ' + kid[x.k][0] + ' VALUES (' + x.n + ', ' + x.x + ')', over: x.k && 'UPDATE ' + kid[x.k][0] + ' SET ' + pk + ' = ' + x.to + ' WHERE ' + pk + ' = ' + x.x }[x.d] + ';';
      };
      var ask = function (x) { // why a statement is turned down, as a question back
        if (x.d === 'leave') return 'when statement # comes, is there a row that still points to ' + s.one + ' ' + x.x + '?';
        return 'when statement # comes, is there a ' + s.one + ' with the number ' + (x.d === 'over' ? x.to : x.x) + ' yet?';
      };
      var story = function (x) { return x.d === 'leave' ? 'a row still points to ' + s.one + ' ' + x.x : 'there is no ' + s.one + ' ' + (x.d === 'over' ? x.to : x.x) + ' yet'; };
      var N = 'Orders that work: ', after = [s.p[0], s.a[0], s.b[0]].map(function (name, i) { var k = ['p', 'a', 'b'][i], was = t[k].length, is = end[k].length; return num(name, is, [[was, name + ': is that before the three statements, or after them?'], [2 * was - is, name + ': do rows come into this table, or do rows go?'], [is - 1, name + ': count the rows once more, after the last statement.'], [is + 1, name + ': count the rows once more, after the last statement.']]); });
      var judge = asked.map(function (o) {
        var got = ran[all.indexOf(o)], name = o.join(', ');
        return pick(name, ['works', 'fails'], got.no ? 'fails' : 'works', got.no ? [['works', name + ': ' + ask(got.why).replace('#', got.no)]] : [['fails', name + ': go through it one statement at a time. Which of them would be turned down?']]);
      });
      return {
        spec: { tables: [[s.p[0], [pk, s.p[2]], t.p], [s.a[0], [s.a[1], pk], t.a], [s.b[0], [s.b[1], pk], t.b]], sql: q.steps.map(text), orders: asked },
        stem: [P(s.say), DB([T(s.p[0], ['_' + pk, s.p[2]], t.p), T(s.a[0], ['_' + s.a[1], pk + '*'], t.a), T(s.b[0], ['_' + s.b[1], pk + '*'], t.b)]), P(s[what].replace(/#/g, q.x).replace(/\+/g, q.fresh).replace(/=/g, q.y)),
          TABLE(['', 'the statement'], q.steps.map(function (x, i) { return [String(i + 1), tick(text(x))]; }), 'Three statements')],
        parts: [
          part('The foreign keys are on. An order works if none of its statements is turned down. Which of these orders work?', [[judge[0], judge[1]], [judge[2], judge[3]]], {
            show: [TABLE(['the order', 'what happens'], all.map(function (o, i) { return [o.join(', '), ran[i].no ? 'fails at statement ' + ran[i].no + ': ' + story(ran[i].why) : 'works']; }))]
          }),
          part('There are six orders of three statements. How many of them work?', [
            [num('orders that work', good.length, [[6, N + 'does each of the six get to its end?'], [1, N + 'take one that works, and let two statements change places. What happens then?'], [0, N + 'is there no order at all in which nothing is turned down?']].concat([2, 3, 4, 5].map(function (n) { return [n, N + 'write down all six, and go through each of them one statement at a time.']; })))]
          ]),
          part('Then they run in an order that works. How many rows does each table have afterwards?', [after])
        ]
      };
    }
  });

  // ---------- question 8: a table, and the index beside it ----------
  var INDEXES = [
    { t: 'Yak', key: 'yak_no', n: ['weight_kg', 240, 520, 10], b: ['bell', ['brass', 'iron', 'none']], one: 'yak', say: 'A farm in the mountains weighs its yaks. An index on `weight_kg` stands beside the table.' },
    { t: 'Harvester', key: 'harvester_no', n: ['built', 1946, 1979, 1], b: ['colour', ['red', 'green', 'blue']], one: 'harvester', say: 'A museum collects old harvesters. An index on `built` stands beside the table.' },
    { t: 'Hoist', key: 'hoist_no', n: ['lifts_kg', 200, 950, 50], b: ['state', ['good', 'slow', 'loud']], one: 'hoist', say: 'A firm rents out hoists that lift heavy things. An index on `lifts_kg` stands beside the table.' }
  ];
  var MIXES = [['put', 'take', 'other', 'look'], ['put', 'value', 'other', 'miss'], ['take', 'value', 'look', 'other'], ['put', 'take', 'value', 'other'], ['value', 'put', 'look', 'other'], ['take', 'value', 'miss', 'other']];
  kind('A3.3.3', {
    id: 'list', q: 8, land: 3, form: 'Zhng it', tag: 'the second list is out of date', keeps: 'one table and its index', list: range(0, 60),
    make: function (r, item) {
      var s = INDEXES[place(this, item) % 3], mix = MIXES[item % 6], most = (s.n[2] - s.n[1]) / s.n[3], K0 = s.key, N0 = s.n[0];
      var q = until(function () {
        var m = r.int(4, 5), base = 10 * r.int(1, 8), vals = r.sample(range(0, most + 1), m + 3).map(function (x) { return s.n[1] + s.n[3] * x; });
        var rows = range(1, m + 1).map(function (i) { return [base + i, vals[i - 1], r.pick(s.b[1])]; }), who = r.sample(rows, 3), other = r.pick(s.b[1].filter(function (x) { return x !== who[2][2]; }));
        var steps = {
          put: { d: 'put', row: [base + m + 1, vals[m], r.pick(s.b[1])] }, take: { d: 'take', x: who[0][0] }, value: { d: 'value', x: who[1][0], v: vals[m + 1] }, other: { d: 'other', x: who[2][0], v: other },
          look: { d: 'look', v: r.pick(rows)[1] }, miss: { d: 'miss', x: base + m + 3, v: vals[m + 2] }
        };
        steps = r.shuffle(mix).map(function (k) { return steps[k]; });
        var end = rows.map(function (x) { return x.slice(); });
        steps.forEach(function (x) {
          if (x.d === 'put') end.push(x.row);
          if (x.d === 'take') end = end.filter(function (y) { return y[0] !== x.x; });
          if (x.d === 'value') end.forEach(function (y) { if (y[0] === x.x) y[1] = x.v; });
        });
        var sort = function (list) { return list.map(function (y) { return [y[1], y[0]]; }).sort(function (a, b) { return a[0] - b[0]; }); }, old = sort(rows), now = sort(end);
        if (now.every(function (y, i) { return !i || y[1] > now[i - 1][1]; }) || old.every(function (y, i) { return !i || y[1] > old[i - 1][1]; })) return null;       // the numbers beside the values do not stand in order by chance
        return { rows: rows, steps: steps, old: old, now: now, end: end };
      });
      var text = function (x) {
        return { put: x.row && 'INSERT INTO ' + s.t + ' VALUES ' + tuple(x.row), take: 'DELETE FROM ' + s.t + ' WHERE ' + K0 + ' = ' + x.x, value: 'UPDATE ' + s.t + ' SET ' + N0 + ' = ' + x.v + ' WHERE ' + K0 + ' = ' + x.x, miss: 'UPDATE ' + s.t + ' SET ' + N0 + ' = ' + x.v + ' WHERE ' + K0 + ' = ' + x.x,
          other: 'UPDATE ' + s.t + ' SET ' + s.b[0] + ' = ' + value(x.v) + ' WHERE ' + K0 + ' = ' + x.x, look: 'SELECT ' + K0 + ' FROM ' + s.t + ' WHERE ' + N0 + ' > ' + x.v }[x.d] + ';';
      };
      var moves = function (x) { return has(['put', 'take', 'value'], x.d); }, V = 'The values: ', B = 'The numbers beside them: ';
      var because = function (x) { return { put: 'one more line comes in', take: 'its line goes', value: 'its old line goes, and a new one comes in where it belongs', other: 'the index does not hold this column', look: 'a question changes nothing', miss: 'there is no row ' + x.x + ', so nothing happens' }[x.d]; };
      var blanks = q.steps.map(function (x, i) {
        var L = 'Statement ' + (i + 1) + ': ';
        return pick('statement ' + (i + 1), ['changes', 'stays'], moves(x) ? 'changes' : 'stays', moves(x) ? [['stays', L + (x.d === 'put' ? 'could the index find the new row then?' : x.d === 'take' ? 'to which row would the old line point then?' : 'would this row still stand at the right place?')]] :
          [['changes', L + (x.d === 'other' ? 'which two columns stand in the index? Is this one of them?' : x.d === 'look' ? 'is any row different after this statement?' : 'which row does it meet?')]]);
      });
      var vals = function (list) { return list.map(first); }, nos = function (list) { return list.map(function (x) { return x[1]; }); }, unsorted = q.end.map(function (y) { return [y[1], y[0]]; });
      var without = function (d) { // the index if one statement had been forgotten
        var x = q.steps.filter(function (y) { return y.d === d; })[0]; if (!x) return null;
        var out = d === 'put' ? q.now.filter(function (y) { return y[1] !== x.row[0]; }) : d === 'take' ? q.now.concat(q.old.filter(function (y) { return y[1] === x.x; })) : q.now.filter(function (y) { return y[1] !== x.x; }).concat(q.old.filter(function (y) { return y[1] === x.x; }));
        return out.sort(function (a, b) { return a[0] - b[0]; });
      };
      var forgot = function (f, L) { return [['put', 'is there a line for every row of the table?'], ['take', 'does each line point to a row that is still there?'], ['value', 'does each line say what its row says now?']].map(function (x) { var w = without(x[0]); return w && [f(w), L + x[1]]; }).filter(Boolean); };
      return {
        spec: { table: s.t, cols: [K0, N0, s.b[0]], rows: q.rows, sql: q.steps.map(text) },
        stem: [P(s.say), DB([T(s.t, ['_' + K0, N0, s.b[0]], q.rows)]), TABLE([tick(N0), tick(K0)], q.old.map(function (x) { return x.map(String); }), 'The index'), P('Four statements run, one after the other.'),
          TABLE(['', 'the statement'], q.steps.map(function (x, i) { return [String(i + 1), tick(text(x))]; }), 'Four statements')],
        parts: [
          part('Does the database also have to change the index, or does it stay as it is?', [[blanks[0], blanks[1]], [blanks[2], blanks[3]]], { show: [TABLE(['', 'the index', 'because'], q.steps.map(function (x, i) { return [String(i + 1), moves(x) ? 'changes' : 'stays', because(x)]; }))] }),
          part('All four have run. What does the index say now? Type its two columns, each from the top.', [
            [seq('the values of ' + N0, vals(q.now), [[vals(unsorted), V + 'in which order do they stand in an index?'], [vals(q.old), V + 'that is the index from before. What have the four statements changed?'], [vals(q.now).reverse(), V + 'does the smallest or the largest one stand at the top?']].concat(forgot(vals, V)))],
            [seq('the numbers beside them', nos(q.now), [[sorted(nos(q.now)), B + 'an index is in the order of its values. Which row has the smallest one?'], [nos(q.old), B + 'that is the index from before. What have the four statements changed?'], [nos(q.now).reverse(), B + 'does the smallest or the largest value stand at the top?']].concat(forgot(nos, B)))]
          ], { show: [TABLE([tick(N0), tick(K0)], q.now.map(function (x) { return x.map(String); }), 'The index now')] })
        ]
      };
    }
  });

  // ---------- question 10: a mistake in a row, or something new ----------
  var POINTED = [
    { db: 'ferry', p: 'Fare', pc: ['fare_no', 'vehicle', 'price'], c: 'Crossing', cc: ['crossing_no', 'day', 'fare_no'], child: 'crossing', say: 'A car ferry crosses a bay. Each row of `Crossing` is one vehicle on its way, and it points to the fare that was paid.', all: 'What would all the other vehicles cost then?', shows: 'Which price would the old crossings show then?', their: 'their price',
      prow: [[1, 'bicycle', 4], [2, 'motorcycle', 9], [3, 'car', 26], [4, 'caravan', 38]], crow: [[41, '2027-01-09', 3], [42, '2027-01-09', 1], [43, '2027-01-16', 4], [44, '2027-01-23', 2], [45, '2027-02-06', 3], [46, '2027-02-13', 1]], what: 'price',
      wrong: 'A ! has cost * from the first day on. Somebody typed the # by mistake.', 'new': 'From 1 March on, a ! costs *. Until then it costs #.', to: { 1: [3, 5, 6], 2: [7, 8, 11, 12], 3: [23, 24, 28, 29, 32], 4: [33, 36, 39, 42, 45] } },
    { db: 'lockers', p: 'Size', pc: ['size_no', 'size', 'price'], c: 'Rental', cc: ['rental_no', 'day', 'size_no'], child: 'rental', say: 'At a station, people lock up their luggage for a day. Each row of `Rental` is one locker on one day, and it points to its size and its price.', all: 'What would all the other sizes cost then?', shows: 'Which price would the old rentals show then?', their: 'their price',
      prow: [[1, 'small', 3], [2, 'medium', 5], [3, 'large', 8], [4, 'extra large', 11]], crow: [[71, '2027-01-05', 2], [72, '2027-01-05', 3], [73, '2027-01-06', 1], [74, '2027-01-08', 4], [75, '2027-02-02', 2], [76, '2027-02-03', 3]], what: 'price',
      wrong: 'A locker of the size `!` has cost * from the first day on. Somebody typed the # by mistake.', 'new': 'From 1 March on, a locker of the size `!` costs *. Until then it costs #.', to: { 1: [2, 4], 2: [4, 6, 7], 3: [6, 7, 9, 10], 4: [9, 10, 12, 13, 14] } },
    { db: 'stands', p: 'Stand', pc: ['stand_no', 'name'], c: 'Concert', cc: ['concert_no', 'day', 'stand_no'], child: 'concert', say: 'In the parks of a town there are bandstands, which are small roofs for musicians. Each row of `Concert` points to the stand where the concert was.', all: 'What would all the other stands be called then?', shows: 'Which name would the old concerts show then?', their: 'the names of their stands',
      prow: [[1, 'Lake Stand'], [2, 'Rose Stand'], [3, 'Oak Stand'], [4, 'Bell Stand']], crow: [[51, '2026-05-10', 1], [52, '2026-05-17', 3], [53, '2026-06-07', 2], [54, '2026-07-12', 4], [55, '2026-08-02', 1], [56, '2026-08-23', 2]], what: 'name',
      wrong: 'The stand in row + was never called #. Its name has always been *, and somebody made a mistake when they typed it.', 'new': '# burnt down last winter. In another park there is a new stand now, and its name is *.', to: { 1: ['Lark Stand', 'Lace Stand', 'Lane Stand'], 2: ['Rope Stand', 'Rise Stand', 'Nose Stand'], 3: ['Oat Stand', 'Park Stand', 'Oar Stand'], 4: ['Ball Stand', 'Belt Stand', 'Well Stand'] }, other: ['Swan Stand', 'Moon Stand', 'Hill Stand', 'Star Stand', 'West Stand'] }
  ];
  kind('A3.3.3', {
    id: 'fact', q: 10, land: 3, form: 'Why like that?', tag: 'a row that others point to', keeps: 'two tables and a foreign key', list: range(0, 60),
    make: function (r, item) {
      var at = place(this, item), s = POINTED[at % 3], news = ['new', 'wrong', 'wrong', 'wrong', 'new', 'new'][at % 6], names = s.what === 'name', all = [];
      s.prow.forEach(function (y) { (names && news === 'new' ? s.other : s.to[y[0]]).forEach(function (v) { all.push([y, v]); }); });
      var told = all[(Math.floor(at / 6) * prime(all.length) + at % 6) % all.length], x = told[0], old = x[x.length - 1], to = told[1];          // no two questions tell the same news
      var mine = r.pick(s.crow.filter(function (c) { return c[2] === x[0]; })), other = r.pick(s.crow.filter(function (c) { return c[2] !== x[0]; })), says = function (c) { var y = s.prow.filter(function (z) { return z[0] === c[2]; })[0]; return y[y.length - 1]; };
      var row = names ? [5, to] : [5, x[1], to], one = s.child, C = function (c) { return capital(one) + ' ' + c[0] + ': '; }, mark = names ? value : String;
      var up = ['UPDATE ' + s.p, 'SET ' + s.what + ' = ' + value(to), 'WHERE ' + s.pc[0] + ' = ' + x[0] + ';'], put = ['INSERT INTO ' + s.p, 'VALUES ' + tuple(row) + ';'], rest = s.pc.slice(1);
      var twoSay = [[C(mine), to, [[old, C(mine) + 'to which row does it point? What does that row say then?']]], [C(other), says(other), [[to, C(other) + 'to which row does it point? Is that the row that the helper changes?'], [old, C(other) + 'to which row does it point?']]]];
      var blanks = [mine, other].map(function (c, i) { return names ? pick(one + ' ' + c[0], s.prow.map(function (y) { return y[1]; }).concat(to), twoSay[i][1], twoSay[i][2].concat(s.prow.map(function (y) { return [y[1], C(c) + 'to which row does it point?']; }))) : num(one + ' ' + c[0], twoSay[i][1], twoSay[i][2].concat(s.prow.map(function (y) { return [y[2], C(c) + 'to which row does it point?']; }))); });
      var bad = news === 'wrong' ? [
        [up[0] + ' ' + up[1] + ' WHERE ' + s.pc[1] + ' = ' + value(x[1]) + ';', 'second', 'It meets one row today. Could another row say the same one day?'],
        [flat(put), 'tables', 'To which row do the old ' + one + 's point? Does that row say the truth now?'],
        [up[0] + ' ' + up[1] + ';', 'toomany', s.all]
      ] : [
        ['INSERT INTO ' + s.p + ' (' + rest.join(', ') + ') VALUES ' + tuple(row.slice(1)) + ';', 'second', 'You leave the number to the database. Will it always choose this one?'],
        [flat(up), 'toomany', s.shows],
        ['INSERT INTO ' + s.p + ' VALUES ' + tuple([x[0]].concat(row.slice(1))) + ';', 'error']
      ];
      return {
        spec: { db: s.db, p: s.p, pc: s.pc, prow: s.prow, c: s.c, cc: s.cc, crow: s.crow, news: news, key: x[0], to: to, old: old, ask: [mine[0], other[0]], row: row },
        stem: [P(s.say), DB([T(s.p, ['_' + s.pc[0]].concat(rest), s.prow), T(s.c, ['_' + s.cc[0], s.cc[1], s.cc[2] + '*'], s.crow)]), P('Today there is news. ' + s[news].replace('!', x[1]).replace('+', x[0]).replace('*', nf0(to)).replace('#', nf0(old)) + ' The helper wants to type ' + tick(mark(to)) + ' over ' + tick(mark(old)) + ' in row ' + x[0] + ' of ' + tick(s.p) + '.')],
        parts: [
          part('Suppose that the helper does it. Somebody then asks for two old ' + one + 's, together with ' + s.their + '. What does each of them show?', [blanks]),
          part('Would ' + one + ' ' + mine[0] + ' still tell the truth about its day? What kind of news is it?', [
            [pick('it tells the truth', ['yes', 'no'], news === 'wrong' ? 'yes' : 'no', news === 'wrong' ? [['no', 'It tells the truth: what was true on that day, the old ' + s.what + ' or the new one?']] : [['yes', 'It tells the truth: what was true on that day, the old ' + s.what + ' or the new one?']]),
              pick('the news is', ['a mistake', 'a new fact'], news === 'wrong' ? 'a mistake' : 'a new fact', [['a mistake', 'The news is: was the old ' + s.what + ' ever true?'], ['a new fact', 'The news is: was the old ' + s.what + ' ever true?']])]
          ], { why: news === 'wrong' ? 'The old ' + s.what + ' was never true. So every row that points here is right again once the mistake is gone.' : 'The old ' + s.what + ' was true on that day, and the old rows still need it. So it stays, and a new row comes beside it.' }),
          part('Go back to the tables above, and write the one statement that is right here. If it needs a new row, this row gets the number 5.', [
            [K.SQL('your SQL', news === 'wrong' ? up : put, { db: s.db, kind: 'change', bad: bad })]
          ])
        ]
      };
    }
  });
  function nf0(v) { return typeof v === 'number' ? nf(v) : v; }
});
