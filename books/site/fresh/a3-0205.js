/* The fresh questions of unit A3.2.5, normal forms. Only the page of this unit loads this script: see "Fresh questions" in site/README.md.
   This unit prints no program. tools/fresh/a3_0205.py answers each question again. It reads the rules, the facts and the corrections from the words
   that stand on the page, deletes, changes and cuts real tables in SQLite, and finds out what depends on what by letting the computer write
   thousands of rows that follow the sentences of a question: a dependency that no sentence asks for soon meets two rows that break it. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, seq = K.seq, P = K.P, TABLE = K.TABLE, range = K.range;
  K.listings('A3.2.5', {}, {});

  function until(f) { var tries = 0, x; do { x = f(); tries += 1; if (tries > 60000) throw new Error('no question after 60,000 tries'); } while (!x); return x; }
  function others(all, right) { return all.filter(function (x) { return x !== right; }); }
  function has(a, x) { return a.indexOf(x) >= 0; }
  function uniq(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }); }
  function and(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function mono(t) { return '`' + t + '`'; }
  function cap(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
  function DB(items) { return { t: 'db', items: items }; }
  function REL(name, cols, more) { var d = { p: 'rel', name: name, cols: cols }, k; for (k in more || {}) d[k] = more[k]; return d; }
  function subsets(all) { return range(0, 1 << all.length).map(function (m) { return all.filter(function (x, i) { return m >> i & 1; }); }); }
  function orders(a) { return a.length < 2 ? [a] : [].concat.apply([], a.map(function (x, i) { return orders(a.slice(0, i).concat(a.slice(i + 1))).map(function (o) { return [x].concat(o); }); })); }
  // a row of letters or numbers in any order, with commas or with "and" before the last one; an empty row is typed as none
  function rowOf(label, right, wrong) {
    var a = right.length ? right.map(String) : ['none'], f = seq(label, a, wrong.map(function (w) { return [w[0].length ? w[0] : ['none'], w[1]]; }));
    if (right.length > 1) {
      var all = orders(a), long = all.map(function (o) { return o.slice(0, -1).concat(['and', o[o.length - 1]]); });
      f.or = all.concat(long).filter(function (o) { return o.join() !== a.join(); });
      f.d = and(a);
    }
    return f;
  }
  // the hint for a wrong row, in the order of the table, with a comma; a pair also with "and"
  function wrongRow(row, say) { var a = row.map(String); return a.length === 2 ? [[a, say], [[a[0], 'and', a[1]], say]] : [[a, say]]; }

  // ---------- question 1: four small tables that take their columns from one sheet ----------
  // cols: the whole sheet, its key first. rules: what depends on what. small: tables by the highest form that they reach, from no form to 3NF.
  // A low line: in the key. A plus: the cell holds a list. fill: six rows of the whole sheet
  var FORMS = ['none yet', '1NF', '2NF', '3NF'], STREETS = ['Broadway', 'Kingsway', 'Haymarket', 'Millgate', 'Highgate', 'Bridgeway'], DISTRICTS = ['North', 'South', 'East', 'West'];
  var SPORTS = { 'high jump': [135, 188], javelin: [2100, 4800], 'shot put': [710, 1290], 'long jump': [390, 615], discus: [1800, 3900] };
  var SHEETS = [
    {
      name: 'Hole', say: 'A town mends the holes in its roads at night. Each night the holes are numbered 1, 2, 3 and so on. One sheet holds everything:',
      cols: ['night', 'hole', 'crew', 'street', 'district', 'bags'], rules: [['night', 'crew'], ['night, hole', 'street'], ['night, hole', 'bags'], ['street', 'district']],
      small: [['_night street+', '_crew night+', '_night crew street+'], ['_night _hole crew', '_night _hole crew street', '_night _hole bags crew', '_night _hole crew street district'],
        ['_night _hole street district', '_night _hole bags street district'], ['_night crew', '_street district', '_night _hole street', '_night _hole street bags', '_night _hole bags']],
      fill: function (r) {
        var n = r.int(11, 24), street = r.sample(STREETS, 4), area = street.map(function () { return r.pick(DISTRICTS); }), crew = range(0, 3).map(function () { return r.pick(['A', 'B', 'C']); }), rows = [];
        range(0, 6).forEach(function (i) { var s = r.int(0, 3); rows.push({ night: n + Math.floor(i / 2), hole: i % 2 + 1, crew: crew[Math.floor(i / 2)], street: street[s], district: area[s], bags: r.int(2, 9) }); });
        return rows;
      }
    },
    {
      name: 'Try', say: 'At an athletics meeting everybody tries several events. An athlete is a number, and starts for one club. One sheet holds everything:',
      cols: ['athlete', 'event', 'club', 'colour', 'starts', 'metres'], rules: [['athlete', 'club'], ['club', 'colour'], ['event', 'starts'], ['athlete, event', 'metres']],
      small: [['_athlete event+', '_club athlete+', '_athlete club event+'], ['_athlete _event club', '_athlete _event starts', '_athlete _event starts metres', '_athlete _event club metres'],
        ['_athlete club colour'], ['_athlete club', '_club colour', '_event starts', '_athlete _event metres']],
      fill: function (r) {
        var no = r.sample(range(101, 190), 3).sort(), club = r.sample(['Hares', 'Arrows', 'Rockets', 'Owls'], 3), shirt = club.map(function () { return r.pick(['red', 'blue', 'green', 'white']); });
        var event = r.sample(Object.keys(SPORTS), 4), at = event.map(function () { return r.pick(['10:00', '10:45', '11:30', '12:15']); }), rows = [];
        no.forEach(function (n) { var c = r.int(0, 2); r.sample(range(0, 4), 2).forEach(function (e) { var s = SPORTS[event[e]]; rows.push({ athlete: n, event: event[e], club: club[c], colour: shirt[c], starts: at[e], metres: (r.int(s[0], s[1]) / 100).toFixed(2) }); }); });
        return rows;
      }
    },
    {
      name: 'Check', say: 'At an airport, dogs smell the suitcases that arrive. Each flight has several carts of suitcases, numbered 1, 2, 3 and so on. A dog has learnt to find one thing. One sheet holds everything:',
      cols: ['flight', 'cart', 'gate', 'dog', 'finds', 'minutes'], rules: [['flight', 'gate'], ['flight, cart', 'dog'], ['flight, cart', 'minutes'], ['dog', 'finds']],
      small: [['_flight dog+', '_dog flight+', '_flight gate dog+'], ['_flight _cart gate', '_flight _cart gate dog', '_flight _cart minutes gate', '_flight _cart gate dog finds'],
        ['_flight _cart dog finds', '_flight _cart minutes dog finds'], ['_flight gate', '_dog finds', '_flight _cart dog', '_flight _cart dog minutes', '_flight _cart minutes']],
      fill: function (r) {
        var no = r.sample(range(204, 790), 3).sort(), gate = no.map(function () { return r.pick(['A2', 'B5', 'C4', 'D7']); }), dog = r.sample(range(1, 10), 4).sort(), nose = dog.map(function () { return r.pick(['fruit', 'meat', 'banknotes', 'plants']); }), rows = [];
        no.forEach(function (n, i) { [1, 2].forEach(function (c) { var d = r.int(0, 3); rows.push({ flight: n, cart: c, gate: gate[i], dog: dog[d], finds: nose[d], minutes: r.int(3, 9) }); }); });
        return rows;
      }
    }
  ];
  var MIX = [[0, 1, 2, 3], [1, 1, 2, 3], [0, 1, 3, 3], [1, 2, 3, 3], [0, 2, 3, 3], [0, 1, 1, 3], [1, 1, 3, 3], [0, 1, 2, 3], [0, 1, 1, 2], [1, 2, 3, 3]];      // the forms of the four tables
  function cut(rows, plan) { // a small table: some columns of the sheet, each row once
    var cols = plan.split(' ').map(function (c) { var list = /\+$/.test(c), key = c.charAt(0) === '_', id = c.replace(/^_|\+$/g, ''); return { id: list ? id + 's' : id, of: id, key: key, list: list }; });
    var keys = cols.filter(function (c) { return c.key; }), lines = {}, names = [];
    rows.forEach(function (row) {
      var name = keys.map(function (k) { return row[k.of]; }).join('|');
      if (!lines[name]) { lines[name] = cols.map(function (c) { return [row[c.of]]; }); names.push(name); } else cols.forEach(function (c, i) { if (c.list && !has(lines[name][i], row[c.of])) lines[name][i].push(row[c.of]); });
    });
    return { cols: cols, cells: names.slice(0, 4).map(function (n) { return lines[n]; }) };
  }
  function need(s, col) { return s.rules.filter(function (x) { return x[1] === col; })[0][0]; }      // what a column of the sheet depends on
  kind('A3.2.5', {
    id: 'steps', q: 1, land: 1, form: 'Compare', tag: 'the table', keeps: 'three questions', list: range(0, 60),
    make: function (r, item) {
      var s = SHEETS[item % 3], mix = MIX[Math.floor(item / 3) % 10];
      var it = until(function () {
        var rows = s.fill(r), used = [], tables = r.shuffle(mix).map(function (f) { var left = s.small[f].filter(function (x) { return !has(used, x); }), x = left.length ? r.pick(left) : null; used.push(x); return x && { form: f, plan: x, t: cut(rows, x) }; });
        if (tables.some(function (t) { return !t || t.t.cells.length < 2; })) return null;
        // a list shows at least one cell with two values, and a fact that stands twice shows itself
        if (tables.some(function (t) { return t.form === 0 && !t.t.cells.some(function (c) { return c.some(function (v) { return v.length > 1; }); }); })) return null;
        return { rows: rows, tables: tables };
      });
      it.tables.forEach(function (t, i) {
        var keys = t.t.cols.filter(function (c) { return c.key; }), rest = t.t.cols.filter(function (c) { return !c.key; }), ids = t.t.cols.map(function (c) { return c.id; });
        t.letter = 'ABCD'.charAt(i); t.keys = keys; t.rest = rest;
        t.stop = t.form === 0 ? rest.filter(function (c) { return c.list; })[0].id : t.form === 3 ? 'nothing' : rest.filter(function (c) {
          var n = need(s, c.id);      // 1NF: a column that needs one column of a key of two. 2NF: a column that needs one that is no key
          return t.form === 1 ? keys.length === 2 && has(keys.map(function (k) { return k.id; }), n) : !/,/.test(n) && has(rest.map(function (k) { return k.id; }), n);
        })[0].id;
        t.twice = null;      // a value that stands twice in a column that is no key
        rest.forEach(function (c) { var k = t.t.cols.indexOf(c), v = t.t.cells.map(function (x) { return String(x[k][0]); }), d = v.filter(function (x, j) { return v.indexOf(x) !== j; }); if (d.length && !t.twice) t.twice = { col: c.id, v: d[0], n: v.filter(function (x) { return x === d[0]; }).length }; });
        t.item = { p: 'table', name: 'Table ' + t.letter, cols: t.t.cols.map(function (c) { return (c.key ? '_' : '') + c.id; }), rows: t.t.cells.map(function (c) { return c.map(function (v) { return v.join(', '); }); }) };
        t.ids = ids;
      });
      function form(t) {
        var at = 'Table ' + t.letter + ': ', one = t.keys.length === 1;
        var cells = at + 'how many values stand in each cell? And it has a key.', lone = at + 'how many columns has its key? Can anything depend on a part of it?';
        var say = [
          [null, at + 'look into every cell. How many values stand there?', at + 'look into every cell. How many values stand there?', at + 'look into every cell. How many values stand there?'],
          [cells, null, at + 'does every other column need both columns of the key?', at + 'does every other column need both columns of the key?'],
          [cells, one ? lone : at + 'which of the other columns needs only a part of the key?', null, at + 'do the other columns leave each other alone? Look at the lanes.'],
          [cells, one ? lone : at + 'which of the other columns needs only a part of the key?', t.twice ? at + t.twice.v + ' stands ' + (t.twice.n === 2 ? 'twice' : t.twice.n + ' times') + ' under ' + mono(t.twice.col) + '. Is it the same fact each time?' : at + 'is there a lane from one of the other columns to another?', null]
        ][t.form];
        return pick('table ' + t.letter, FORMS, FORMS[t.form], range(0, 4).filter(function (f) { return f !== t.form; }).map(function (f) { return [FORMS[f], say[f]]; }));
      }
      function stop(t) {
        var at = 'In table ' + t.letter + ': ', keys = t.keys.map(function (k) { return k.id; });
        return pick('in table ' + t.letter, t.ids.concat(['nothing']), t.stop, t.ids.concat(['nothing']).map(function (o) {
          if (o === t.stop) return null;
          if (o === 'nothing') return [o, at + 'is there a form above the one that you chose for it?'];
          if (has(keys, o)) return [o, at + mono(o) + ' is in the key. Look at the other columns.'];
          if (t.form === 0) return [o, at + 'does ' + mono(o) + ' hold more than one value in a cell?'];
          return [o, at + 'on what does ' + mono(o) + ' depend? Look at the lanes.'];
        }));
      }
      var T = it.tables;
      function because(t) {
        if (t.form === 0) return mono(t.stop) + ' holds a list';
        if (t.form === 1) return mono(t.stop) + ' needs only ' + mono(need(s, t.stop)) + ', a part of the key';
        if (t.form === 2) return mono(t.stop) + ' depends on ' + mono(need(s, t.stop)) + ', which is no key';
        return 'nothing stops it';
      }
      var fine = T.filter(function (t) { return t.form === 3 && t.twice; })[0];
      return {
        spec: { rules: s.rules.map(function (x) { return x[0] + ' → ' + x[1]; }), tables: T.map(function (t) { return { cols: t.item.cols, rows: t.item.rows }; }) },
        stem: [
          P(s.say),
          DB([{ p: 'depends', name: s.name, pad: 1.6, cols: s.cols.map(function (c, i) { return (i < 2 ? '_' : '') + c; }), deps: s.rules.map(function (x, i) { return { from: x[0].split(', '), to: x[1], mark: 'abcd'.charAt(i) }; }) }]),
          P('Four small tables take some of their columns from this sheet. The lanes are right for them too.'),
          DB(T.map(function (t) { return t.item; }))
        ],
        parts: [
          part('Which is the highest form that each table has reached?', [[form(T[0]), form(T[1])], [form(T[2]), form(T[3])]]),
          part('Which column stops the next form? If nothing stops it, choose nothing.', [[stop(T[0]), stop(T[1])], [stop(T[2]), stop(T[3])]], {
            show: [TABLE(['table', 'highest form', 'what stops the next'], T.map(function (t) { return [t.letter, FORMS[t.form], because(t)]; }))]
          })
        ].map(function (p, i) { if (i && fine) p.why = 'In table ' + fine.letter + ', ' + fine.twice.v + ' stands ' + (fine.twice.n === 2 ? 'twice' : fine.twice.n + ' times') + ' under ' + mono(fine.twice.col) + '. Each time it is a fact about something else.'; return p; })
      };
    }
  });

  // ---------- question 2: an event is called off, and its two rows leave the table ----------
  // ev and it: the key. te: what the event tells, ki: what the thing tells, w: what both tell together. fact: the words for each of the three
  var EVENTS = [
    {
      name: 'Ride', ev: 'ride', it: 'tram', te: 'starts', ki: 'built', w: 'booked', say: 'A museum has old trams. Two of them go on each ride, one behind the other.',
      off: function (e) { return 'The rails are blocked, and ride ' + e + ' is called off. A helper deletes its two rows.'; },
      te_of: function (e) { return 'when ride ' + e + ' starts'; }, ki_of: function (i) { return 'in which year tram ' + i + ' was built'; }, w_of: function (e, i) { return 'how many seats are booked in tram ' + i + ' for ride ' + e; },
      evs: [2, 9], its: [11, 49], tes: ['10:30', '11:15', '12:00', '13:30', '14:15', '15:00'], kis: [1898, 1904, 1911, 1923, 1927, 1934], ws: [5, 32]
    },
    {
      name: 'Line', ev: 'order', it: 'belt', te: 'day', ki: 'buckle', w: 'pieces', say: 'A maker of leather belts writes down what the shops order. This week each order asks for two kinds of belt.',
      off: function (e) { return 'The shop takes order ' + e + ' back. A helper deletes its two rows.'; },
      te_of: function (e) { return 'on which day order ' + e + ' came'; }, ki_of: function (i) { return 'what the buckle of belt ' + i + ' is made of'; }, w_of: function (e, i) { return 'how many pieces of belt ' + i + ' order ' + e + ' asks for'; },
      evs: [21, 58], its: [3, 19], tes: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], kis: ['brass', 'steel', 'silver', 'copper', 'horn', 'wood'], ws: [5, 40]
    },
    {
      name: 'Wash', ev: 'round', it: 'shelter', te: 'day', ki: 'street', w: 'litres', say: 'A town washes its bus shelters, two in each round.',
      off: function (e) { return 'Round ' + e + ' was called off, and nobody washed anything. A helper deletes its two rows.'; },
      te_of: function (e) { return 'for which day round ' + e + ' was planned'; }, ki_of: function (i) { return 'in which street shelter ' + i + ' stands'; }, w_of: function (e, i) { return 'how many litres shelter ' + i + ' gets in round ' + e; },
      evs: [12, 47], its: [101, 168], tes: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], kis: ['Broadway', 'Kingsway', 'Haymarket', 'Millgate', 'Highgate', 'Bridgeway'], ws: [30, 85]
    }
  ];
  kind('A3.2.5', {
    id: 'lost', q: 2, land: 1, form: 'Trace', tag: 'two rows leave the table', keeps: 'one table, six facts', list: range(0, 60),
    make: function (r, item) {
      var s = EVENTS[item % 3], alone = [1, 2, 0, 1, 2, 1][Math.floor(item / 3) % 6];      // alone: how many things of the event stand in no other row
      var it = until(function () {
        var e = r.sample(range(s.evs[0], s.evs[1] + 1), 3).sort(function (a, b) { return a - b; }), i = r.sample(range(s.its[0], s.its[1] + 1), 5), te = r.sample(s.tes, 3).sort(function (a, b) { return s.tes.indexOf(a) - s.tes.indexOf(b); });
        var ki = i.map(function () { return r.pick(s.kis); }), c = r.int(0, 2), pairs = range(0, 3).map(function () { return r.sample(range(0, 5), 2).sort(function (a, b) { return i[a] - i[b]; }); });
        var rest = pairs.filter(function (p, k) { return k !== c; }), left = [].concat.apply([], rest), only = pairs[c].filter(function (x) { return !has(left, x); });
        if (only.length !== alone || rest[0].join() === rest[1].join()) return null;
        var rows = []; pairs.forEach(function (p, k) { p.forEach(function (x) { rows.push({ e: k, i: x, w: r.int(s.ws[0], s.ws[1]) }); }); });
        var other = r.pick(uniq(left).filter(function (x) { return !has(pairs[c], x); }).concat([null]));
        // the facts: both things of the event, and four more. gone: no row that is left tells it. own: it says something about the event that was called off
        var facts = pairs[c].map(function (x) { return { k: 'ki', i: x, gone: has(only, x), own: false }; });
        var o = range(0, 3).filter(function (k) { return k !== c; }), more = [{ k: 'te', e: c, gone: true, own: true }, { k: 'te', e: r.pick(o), gone: false, own: false }];
        var back = rows.filter(function (x) { return x.e !== c; }), also = back.filter(function (x) { return has(pairs[c], x.i); }), one = r.pick(also.length ? also : back);
        more.push({ k: 'w', e: c, i: r.pick(pairs[c]), gone: true, own: true }, { k: 'w', e: one.e, i: one.i, gone: false, own: false });
        if (other !== null) more.push({ k: 'ki', i: other, gone: false, own: false });
        more = r.sample(more, 4);
        facts = r.shuffle(facts.concat(more));
        var n = facts.filter(function (f) { return f.gone; }).length, mine = facts.filter(function (f) { return f.gone && f.own; }).length;
        if (n < 2 || n > 4 || !mine) return null;
        return { e: e, i: i, te: te, ki: ki, c: c, rows: rows, facts: facts };
      });
      var E = it.e[it.c], L = 'PQRSTU';
      it.facts.forEach(function (f, n) { f.l = L.charAt(n); f.say = f.k === 'te' ? s.te_of(it.e[f.e]) : f.k === 'ki' ? s.ki_of(it.i[f.i]) : s.w_of(it.e[f.e], it.i[f.i]); });
      var blanks = it.facts.map(function (f) {
        var look = f.k === 'te' ? 'look for ' + s.ev + ' ' + it.e[f.e] + ' in the rows that are left.' : f.k === 'ki' ? 'look for ' + s.it + ' ' + it.i[f.i] + ' in the rows that are left.' : 'this stands in one row only, with ' + s.ev + ' ' + it.e[f.e] + ' and ' + s.it + ' ' + it.i[f.i] + '. Is that row left?';
        return pick(f.l + ' ' + f.say, ['yes', 'no'], f.gone ? 'no' : 'yes', [[f.gone ? 'yes' : 'no', f.l + ': ' + look]]);
      });
      var free = it.facts.filter(function (f) { return f.gone && !f.own; }).map(function (f) { return f.l; }), rows = it.rows.map(function (x) { return [it.e[x.e], it.i[x.i], it.te[x.e], it.ki[x.i], x.w]; });
      var wrong = [].concat.apply([], subsets(it.facts.map(function (f) { return f.l; })).filter(function (a) { return a.length < 4 && a.join() !== free.join(); }).map(function (a) {
        var bad = it.facts.filter(function (f) { return has(a, f.l) && !has(free, f.l); })[0], say;
        if (!a.length) say = 'Go through the facts that are gone. Is one of them only about a ' + s.it + '?';
        else if (!bad) say = 'What you have is right. Go through the other facts that are gone.';
        else say = bad.gone ? bad.l + ': does this say something about ' + s.ev + ' ' + E + '?' : bad.l + ': is this fact gone?';
        return a.length ? wrongRow(a, say) : [[['none'], say]];
      }));
      var table = { p: 'table', name: s.name, cols: ['_' + s.ev, '_' + s.it, s.te, s.ki, s.w], rows: rows, pad: 1.4 }, after = { p: 'table', name: s.name, cols: table.cols, rows: rows, pad: 1.4, gone: range(0, 6).filter(function (x) { return it.rows[x].e === it.c; }).map(function (x) { return 'r' + (x + 1); }) };
      return {
        spec: { table: s.name, cols: table.cols, rows: rows, off: s.off(E), facts: it.facts.map(function (f) { return f.say; }) },
        stem: [P(s.say + ' There is one table, and no other:'), DB([table]), P('**' + s.off(E) + '**')],
        parts: [
          part('Can the table still tell you these things?', [[blanks[0], blanks[1]], [blanks[2], blanks[3]], [blanks[4], blanks[5]]], { show: [DB([after])] }),
          part('Which of the facts that are gone say nothing about ' + s.ev + ' ' + E + ' itself? Type their letters, or none.', [[rowOf('letters', free, wrong)]], {
            why: free.length ? 'What a ' + s.it + ' is like does not hang on ' + (s.ev === 'order' ? 'an order' : 'a ' + s.ev) + '. In a table of its own it would still be there.' : 'Each ' + s.it + ' of ' + s.ev + ' ' + E + ' also stands in a row that is left. That was luck, not a plan.'
          })
        ]
      };
    }
  });

  // ---------- question 5: rows are all that is left of a table, and nobody knows its rules any more ----------
  var FINDS = [
    { name: 'Snowman', one: 'snowman', cols: ['nose', 'hat', 'arms'], say: 'Every winter a village holds a contest for snowmen. In an old box somebody finds this table, and nobody knows its rules any more.',
      v: [['carrot', 'stone', 'cork', 'cone', 'apple'], ['cap', 'pot', 'basket', 'bucket', 'beret'], ['twigs', 'forks', 'brooms', 'spoons', 'ladles']] },
    { name: 'Cat', one: 'cat', cols: ['fur', 'eyes', 'corner'], say: 'A group of neighbours feeds the street cats of a town. This table is left from last year, and nobody knows its rules any more.',
      v: [['black', 'grey', 'ginger', 'white', 'brown'], ['green', 'yellow', 'blue', 'orange', 'amber'], ['mill', 'church', 'market', 'harbour', 'school']] },
    { name: 'Jar', one: 'jar', cols: ['content', 'lid', 'shelf'], say: 'Jars of pickles stand in the cellar of an old house. This table hangs on the door, and nobody knows its rules any more.',
      v: [['onions', 'beans', 'carrots', 'beets', 'garlic'], ['red', 'gold', 'white', 'blue', 'green'], ['top', 'second', 'third', 'fourth', 'floor']] }
  ];
  var ARROWS = [[0, 1], [0, 2], [1, 0], [1, 2], [2, 0], [2, 1]];
  var COMES = [['key', 'breaks', 'holds'], ['breaks', 'breaks', 'holds'], ['key', 'breaks', 'breaks'], ['breaks', 'holds', 'holds'], ['key', 'breaks', 'holds']];      // what happens to the three rows that are tried
  var TRIED = { key: 'the key stops the row', breaks: 'at least one of them breaks', holds: 'they still hold' };
  function pairsOf(rows, a) { // every two rows with the same value on the left of the arrow and two values on its right
    var out = [];
    range(0, rows.length).forEach(function (j) { range(0, j).forEach(function (i) { if (rows[i][a[0]] === rows[j][a[0]] && rows[i][a[1]] !== rows[j][a[1]]) out.push([i + 1, j + 1]); }); });
    return out;
  }
  kind('A3.2.5', {
    id: 'rules', q: 5, land: 2, form: 'Gostan', tag: 'from the rows back to the rules', keeps: 'six rows', list: range(0, 60),
    make: function (r, item) {
      var s = FINDS[item % 3], broken = [2, 1, 2, 3][Math.floor(item / 3) % 4], comes = COMES[Math.floor(item / 3) % 5];
      var it = until(function () {
        var v = s.v.map(function (x) { return r.sample(x, 5); }), type = range(0, 4).map(function (i) { return [v[0][i], v[1][i], v[2][i]]; });
        var rows = r.shuffle([0, 0, 1, 1, 2, r.pick([0, 1, 2, 3])]).map(function (t) { return type[t].slice(); });
        range(0, r.int(1, 2)).forEach(function () { var c = r.int(0, 2); rows[r.int(0, 5)][c] = r.pick(v[c].slice(0, 4)); });
        var all = ARROWS.map(function (a) { return { a: a, p: pairsOf(rows, a) }; }).filter(function (x) { return x.p.length < 2; });
        var bad = all.filter(function (x) { return x.p.length === 1; }), good = all.filter(function (x) { return !x.p.length; });
        if (bad.length < broken || good.length < 4 - broken || uniq(rows.map(String)).length < (broken === 1 ? 4 : 5)) return null;
        var four = r.shuffle(r.sample(bad, broken).concat(r.sample(good, 4 - broken))), held = four.filter(function (x) { return !x.p.length; });
        // a rule that no row breaks has met two rows with the same value on its left, so it was put to the test
        if (!held.some(function (x) { var l = rows.map(function (y) { return y[x.a[0]]; }); return uniq(l).length < 6; })) return null;
        var news = r.shuffle(comes).map(function (want) {
          var n = 0, x, hit;
          do { x = [0, 1, 2].map(function (c) { return r.pick(v[c]); }); hit = held.filter(function (h) { return pairsOf(rows.concat([x]), h.a).length; }); n += 1; } while (n < 400 && (want === 'breaks' ? !hit.length : want === 'holds' ? hit.length || !held.some(function (h) { return rows.some(function (y) { return y[h.a[0]] === x[h.a[0]]; }); }) : false));
          return n < 400 ? { want: want, x: x, hit: hit, no: want === 'key' ? (r.bool(0.6) ? r.int(1, 6) : null) : r.int(7, 9) } : null;
        });
        if (news.some(function (x) { return !x; }) || uniq(news.map(function (x) { return String(x.x); })).length < 3) return null;
        return { rows: rows, four: four, held: held, news: news };
      });
      function rule(a) { return s.cols[a[0]] + ' → ' + s.cols[a[1]]; }
      function blank(x) {
        var a = x.a, from = s.cols[a[0]], to = s.cols[a[1]], at = mono(rule(a)) + ': ', right = x.p.length ? x.p[0] : [];
        var wrong = [].concat.apply([], range(1, 7).map(function (j) { return [].concat.apply([], range(1, j).map(function (i) {
          if (right.join() === [i, j].join()) return [];
          var say = it.rows[i - 1][a[0]] !== it.rows[j - 1][a[0]] ? 'rows ' + i + ' and ' + j + ' do not have the same ' + from + '.' : 'rows ' + i + ' and ' + j + ' have the same ' + from + ', and the same ' + to + ' too.';
          return wrongRow([i, j], at + say);
        })); }));
        if (right.length) wrong.push([['none'], at + 'which value stands more than once under ' + mono(from) + '? Look at ' + mono(to) + ' beside it.']);
        return rowOf(rule(a) + ': two rows, or none', right, wrong);
      }
      function tried(x, i) {
        var l = 'EFG'.charAt(i), at = 'Row ' + l + ': ', o = [TRIED.key, TRIED.breaks, TRIED.holds];
        var key = at + 'is this number free, and is the cell filled?', rules = at + 'take the rules that seem to hold, one by one. Does a row of the table say something else?';
        return pick('row ' + l, o, TRIED[x.want], others(o, TRIED[x.want]).map(function (w) { return [w, x.want === 'key' ? at + 'look at its cell under ' + mono('no') + '.' : w === TRIED.key ? key : rules]; }));
      }
      var cols = ['_no'].concat(s.cols), B = it.four.map(blank);
      function told(x) { // what the three rows do, in words
        if (x.want === 'key') return x.no === null ? 'the key may not be empty' : 'number ' + x.no + ' is taken';
        if (x.want === 'holds') return 'no row says anything else';
        var h = x.hit[0], j = pairsOf(it.rows.concat([x.x]), h.a)[0][0] - 1;
        return 'row ' + (j + 1) + ' has ' + it.rows[j][h.a[0]] + ' with ' + it.rows[j][h.a[1]] + ', and this row has ' + x.x[h.a[0]] + ' with ' + x.x[h.a[1]];
      }
      return {
        spec: { cols: s.cols, rows: it.rows, rules: it.four.map(function (x) { return rule(x.a); }), tried: it.news.map(function (x) { return [x.no].concat(x.x); }) },
        stem: [P(s.say), DB([{ p: 'table', name: s.name, cols: cols, rows: it.rows.map(function (x, i) { return [i + 1].concat(x); }) }]), P('Two rows with the same A and a different B break the rule `A → B`.'),
          P('Later somebody wants to add a row. Three are tried, each one alone:'), DB([{ p: 'table', name: 'New rows', cols: cols, rows: it.news.map(function (x) { return [x.no].concat(x.x); }), letters: ['E', 'F', 'G'] }])],
        parts: [
          part('Find two rows that break the rule, and type their numbers. If there are none, type none.', [[B[0], B[1]], [B[2], B[3]]], {
            show: [TABLE(['rule', 'rows that break it'], it.four.map(function (x) { var p = x.p[0]; return [mono(rule(x.a)), p ? p.join(' and ') + ': ' + p.map(function (n) { return it.rows[n - 1][x.a[0]] + ' with ' + it.rows[n - 1][x.a[1]]; }).join(', ') : 'none']; }))]
          }),
          part('If no two rows break a rule, it seems to hold. Now each new row is added alone. What happens to the rules that seem to hold?', it.news.map(function (x, i) { return [tried(x, i)]; }), {
            show: [TABLE(['row', 'what happens', 'why'], it.news.map(function (x, i) { return ['EFG'.charAt(i), TRIED[x.want], told(x)]; }))], why: 'The key only looks at its own column. And six rows can break a rule, but they cannot prove one: the next row may be the one that breaks it.'
          })
        ]
      };
    }
  });

  // ---------- question 6: one table is cut into two, and four corrections come in ----------
  // g: the group that a row belongs to, h: what is true of the whole group, v: what is true of the row alone
  var TOWNS = [['Highfield', 'High Field'], ['Millbrook', 'Mill Brook'], ['Woodside', 'Wood Side'], ['Lakeside', 'Lake Side'], ['Stonebridge', 'Stone Bridge']];
  var WHOLES = [
    { name: 'Delivery', row: 'delivery', g: 'farmer', h: 'village', v: 'sacks', second: 'Farmer', say: 'Farmers from the villages bring their olives to an olive press. One table holds every delivery.', hs: TOWNS, vs: [9, 40],
      k: function (g, a, b) { return 'Farmer ' + g + ' lives in ' + b + ', not in ' + a + '.'; }, l: function (n, a, b) { return 'Delivery ' + n + ' had ' + b + ' sacks, not ' + a + '.'; }, m: function (n, a, b) { return 'Delivery ' + n + ' came from farmer ' + b + ', not from farmer ' + a + '.'; },
      n: function (h) { return 'The village ' + h[0] + ' is written ' + h[1] + ', in two words.'; }, who: 'farmers live there' },
    { name: 'March', row: 'march', g: 'band', h: 'town', v: 'minutes', second: 'Band', say: 'Marching bands from many towns play at a festival. One table holds every march.', hs: TOWNS, vs: [9, 35],
      k: function (g, a, b) { return 'Band ' + g + ' comes from ' + b + ', not from ' + a + '.'; }, l: function (n, a, b) { return 'March ' + n + ' took ' + b + ' minutes, not ' + a + '.'; }, m: function (n, a, b) { return 'March ' + n + ' was played by band ' + b + ', not by band ' + a + '.'; },
      n: function (h) { return 'The town ' + h[0] + ' is written ' + h[1] + ', in two words.'; }, who: 'bands come from there' },
    { name: 'Sale', row: 'sale', g: 'chair', h: 'seat', v: 'pieces', second: 'Chair', say: 'A shop sells swing chairs to hotels. One table holds every sale.', hs: [['rope', 'cotton rope'], ['oak', 'light oak'], ['bamboo', 'dark bamboo'], ['canvas', 'thick canvas'], ['leather', 'goat leather']], vs: [9, 40],
      k: function (g, a, b) { return 'Chair ' + g + ' has a seat of ' + b + ', not of ' + a + '.'; }, l: function (n, a, b) { return 'Sale ' + n + ' was for ' + b + ' pieces, not for ' + a + '.'; }, m: function (n, a, b) { return 'Sale ' + n + ' was for chair ' + b + ', not for chair ' + a + '.'; },
      n: function (h) { return 'What the table calls ' + h[0] + ' must be called ' + h[1] + '.'; }, who: 'chairs have this seat' }
  ];
  kind('A3.2.5', {
    id: 'cut', q: 6, land: 2, form: 'Predict', tag: 'one cut with two tables', keeps: 'four corrections', list: range(0, 60),
    make: function (r, item) {
      var s = WHOLES[item % 3], pattern = Math.floor(item / 3), same = pattern % 4 === 3, crowd = [2, 1, 2, 3][pattern % 4], size = 2 + pattern % 3;      // same: the new group of a row has the same h. crowd: how many groups share the word that is spelt in another way
      var it = until(function () {
        var N = 7, gs = r.sample(range(11, 40), 4).sort(function (a, b) { return a - b; }), h = r.sample(s.hs, 5), of = r.shuffle(crowd === 1 ? [0, 1, 1, 2] : crowd === 2 ? [0, 0, 1, 2] : [0, 0, 0, 1]), no = r.int(21, 70);      // of: which word each group has
        var rows = range(0, N).map(function (i) { return { no: no + i, g: i < 4 ? i : r.int(0, 3), v: r.int(s.vs[0], s.vs[1]) }; });
        var gone = r.shuffle(rows.map(function (x) { return x.g; })); rows.forEach(function (x, i) { x.g = gone[i]; });
        var twin = r.int(0, N - 1), t2 = r.int(0, N - 1); if (twin === t2) return null; rows[twin].v = rows[t2].v;      // one number stands twice, for two rows
        function count(f) { return rows.filter(f).length; }
        var k = r.int(0, 3), nk = count(function (x) { return x.g === k; });
        if (nk !== size) return null;
        var from = r.int(0, N - 1), to = r.pick(others(range(0, 4), rows[from].g));
        if ((of[to] === of[rows[from].g]) !== same) return null;
        var word = 0, n = count(function (x) { return of[x.g] === word; }), groups = of.filter(function (x) { return x === word; }).length;
        if (groups !== crowd || n === groups || n === N) return null;
        var v2 = r.int(s.vs[0], s.vs[1]); if (has(rows.map(function (x) { return x.v; }), v2)) return null;
        return { gs: gs, h: h, of: of, rows: rows, twin: twin, k: k, nk: nk, from: from, to: to, word: word, n: n, groups: groups, v2: v2 };
      });
      function H(g) { return it.h[it.of[g]][0]; }
      var R = it.rows, N = R.length, v = R[it.twin].v, times = R.filter(function (x) { return x.v === v; }).length, old = R[it.from].g, allK = R.filter(function (x) { return it.of[x.g] === it.of[it.k]; }).length, spare = it.h.filter(function (x, i) { return !has(it.of, i); })[0][0];
      var F = s.g, V = s.h, cases = r.shuffle([
        { say: s.k(it.gs[it.k], H(it.k), spare), one: it.nk, two: 1, why: 'a fact about ' + F + ' ' + it.gs[it.k],
          t1: [[1, 'in how many rows does ' + F + ' ' + it.gs[it.k] + ' stand?'], [allK, 'this is about ' + F + ' ' + it.gs[it.k] + ' alone.'], [2 * it.nk, 'does the number of the ' + F + ' change too?'], [N, 'this is about ' + F + ' ' + it.gs[it.k] + ' alone.']],
          t2: [[it.nk, 'which table holds the ' + V + ' now? How many of its rows are about ' + F + ' ' + it.gs[it.k] + '?'], [it.nk + 1, 'does the ' + V + ' stand in both tables?'], [2, 'does the ' + V + ' stand in both tables?'], [0, 'which table holds the ' + V + ' now?']] },
        { say: s.l(R[it.twin].no, v, it.v2), one: 1, two: 1, why: 'a fact about one ' + s.row,
          t1: [[times, 'the number ' + v + ' stands in ' + times + ' rows. How many of them are about ' + s.row + ' ' + R[it.twin].no + '?'], [0, 'in which row does ' + s.row + ' ' + R[it.twin].no + ' stand?'], [2, 'how many rows are about ' + s.row + ' ' + R[it.twin].no + '?']],
          t2: [[times, 'the number ' + v + ' stands in ' + times + ' rows. How many of them are about ' + s.row + ' ' + R[it.twin].no + '?'], [0, 'which table holds ' + mono(s.v) + ' now?'], [2, 'does ' + mono(s.v) + ' stand in both tables?']] },
        { say: s.m(R[it.from].no, it.gs[old], it.gs[it.to]), one: same ? 1 : 2, two: 1, why: same ? 'both ' + F + 's have the same ' + V : 'the ' + F + ' changes, and the ' + V + ' with it',
          t1: [[same ? 2 : 1, same ? 'look up the ' + V + ' of both ' + F + 's.' : 'another ' + F + ' stands in this row now. Is the rest of the row still true?'], [3, 'which cells of this row are not true any more?'], [0, 'in which row does ' + s.row + ' ' + R[it.from].no + ' stand?'], [R.filter(function (x) { return x.g === old; }).length, 'this is about one ' + s.row + '.']],
          t2: [[2, 'does a row of ' + s.name + ' hold the ' + V + ' now?'], [0, 'which table says which ' + F + ' belongs to a ' + s.row + '?'], [3, 'does a row of ' + s.name + ' hold the ' + V + ' now?']] },
        { say: s.n(it.h[it.word]), one: it.n, two: it.groups, why: 'every row with ' + it.h[it.word][0],
          t1: [[it.groups, 'count the rows, not the ' + F + 's.'], [1, 'in how many rows does the word ' + it.h[it.word][0] + ' stand?'], [N, 'in how many rows does the word ' + it.h[it.word][0] + ' stand?'], [it.n - 1, 'count once more, row by row.'], [it.n + 1, 'count once more, row by row.']],
          t2: [[it.n, 'how many rows has one ' + F + ' in the table ' + s.second + '?'], [1, 'how many ' + s.who + '?'], [0, 'which table holds the ' + V + ' now?'], [2, 'how many ' + s.who + '?'], [3, 'how many ' + s.who + '?'], [4, 'how many ' + s.who + '?']] }
      ]);
      cases.forEach(function (c, i) { c.l = 'KLMN'.charAt(i); });
      function blanks(c) {
        return [num(c.l + ' in one table', c.one, c.t1.map(function (t) { return [t[0], c.l + ', one table: ' + t[1]]; })), num(c.l + ' after the cut', c.two, c.t2.map(function (t) { return [t[0], c.l + ', after the cut: ' + t[1]]; }))];
      }
      var cols = ['_no', s.g, s.h, s.v], first = ['_no', s.g + '*', s.v], second = ['_' + s.g, s.h];
      return {
        spec: { name: s.name, cols: cols, rows: R.map(function (x) { return [x.no, it.gs[x.g], H(x.g), x.v]; }), cut: [[s.name, first], [s.second, second]], corrections: cases.map(function (c) { return c.say; }) },
        stem: [
          P(s.say), DB([{ p: 'table', name: s.name, cols: cols, rows: R.map(function (x) { return [x.no, it.gs[x.g], H(x.g), x.v]; }) }]),
          P('Somebody cuts it into two tables:'), DB([REL(s.name, first), REL(s.second, second)]),
          P('Four corrections come in. Each is tried alone:'), TABLE(['', 'correction'], cases.map(function (c) { return [c.l, c.say]; }))
        ],
        parts: [
          part('How many cells have to be changed for each correction, in the one table and after the cut?', cases.map(blanks), {
            show: [DB([{ p: 'table', name: s.second, cols: second, rows: it.gs.map(function (g, i) { return [g, H(i)]; }) }]), TABLE(['', 'one table', 'after the cut', 'why'], cases.map(function (c) { return [c.l, String(c.one), String(c.two), cap(c.why)]; }))],
            why: 'After the cut each ' + F + ' has one row, and the ' + V + ' stands in that row. The cut does not take away numbers that are equal by chance.'
          })
        ]
      };
    }
  });

  // ---------- question 7: four sentences, and what each column depends on ----------
  // x: the whole, y: its numbered pieces. s, c, t and r: the other columns. Each sentence but the first stands there in two versions, and each
  // version makes another rule: c1 one for the whole, c2 one for each piece. t1 it goes with c, t2 with the whole. r1 for each piece, r2 for the whole.
  // near: the pieces are numbered 1, 2, 3 in each whole. far: each piece has a number of its own, and that is the key
  var WORDS = [
    {
      name: 'Badge', x: 'test', y: 'child', s: 'pool', c: 'teacher', t: 'phone', r: 'badge', ys: 'children', say: 'A swimming club says:',
      s0: 'Every test has a number and takes place in one pool.',
      c1: 'One teacher takes the whole test, and a teacher may take many tests.', c2: 'A test may have several teachers, and each child is tested by one of them.',
      t1: 'Every teacher has one phone.', t2: 'For each test there is one phone, whoever the teacher is.',
      near: 'In each test the children are numbered 1, 2, 3 and so on,', far: 'Every child comes for one test only and has a number that no other child has,',
      r1: 'and each child tries for one badge.', r2: 'and all children of a test try for the same badge.'
    },
    {
      name: 'Lesson', x: 'course', y: 'child', s: 'hill', c: 'teacher', t: 'jacket', r: 'skis', ys: 'children', say: 'A ski school says:',
      s0: 'Every course has a number and takes place on one hill.',
      c1: 'One teacher gives the whole course, and a teacher may give many courses.', c2: 'A course may have several teachers, and each child belongs to one of them.',
      t1: 'Every teacher has a jacket of one colour.', t2: 'Each course has a colour, and whoever teaches it wears a jacket of this colour.',
      near: 'In each course the children are numbered 1, 2, 3 and so on,', far: 'Every child takes one course only and has a number that no other child has,',
      r1: 'and each child gets skis of its own length.', r2: 'and all children of a course get skis of the same length.'
    },
    {
      name: 'Crate', x: 'batch', y: 'crate', s: 'day', c: 'machine', t: 'hall', r: 'shop', ys: 'crates', say: 'A factory for mustard says:',
      s0: 'Every batch of mustard has a number and is made on one day.',
      c1: 'One machine fills the whole batch, and a machine may fill many batches.', c2: 'A batch may need several machines, and each crate is filled by one of them.',
      t1: 'Every machine stands in one hall, and is never moved.', t2: 'Each batch is filled in one hall, and the machines are moved to where the batch is.',
      near: 'In each batch the crates are numbered 1, 2, 3 and so on,', far: 'Every crate belongs to one batch and has a number that no other crate has,',
      r1: 'and each crate goes to one shop.', r2: 'and all crates of a batch go to the same shop.'
    },
    {
      name: 'Dance', x: 'show', y: 'dance', s: 'stadium', c: 'leader', t: 'ribbon', r: 'song', ys: 'dances', say: 'A team of cheerleaders says:',
      s0: 'Every show has a number and takes place in one stadium.',
      c1: 'One leader leads the whole show, and a leader may lead many shows.', c2: 'A show may have several leaders, and each dance is led by one of them.',
      t1: 'Every leader wears a ribbon of one colour.', t2: 'Each show has a colour, and whoever leads it wears a ribbon of this colour.',
      near: 'In each show the dances are numbered 1, 2, 3 and so on,', far: 'Every dance belongs to one show and has a number that no other dance has,',
      r1: 'and each dance has one song.', r2: 'and all dances of a show have the same song.'
    }
  ];
  function PL(w) { return /ch$/.test(w) ? w + 'es' : w + 's'; }      // two batches, two shows
  kind('A3.2.5', {
    id: 'arrows', q: 7, land: 3, form: 'Translate', tag: 'from four sentences to the rules', keeps: 'A → B, and a key', list: range(0, 64).filter(function (i) { return i % 16 !== 15; }),
    make: function (r, item) {
      var s = WORDS[item % 4], bits = Math.floor(item / 4), C = bits & 1 ? 2 : 1, T = bits & 2 ? 2 : 1, R = bits & 4 ? 2 : 1, near = !(bits & 8);
      var both = s.x + ' with ' + s.y, whole = near ? both : s.y;      // whole: the key
      var from = {}; from[s.s] = s.x; from[s.c] = C === 1 ? s.x : whole; from[s.t] = T === 1 ? s.c : s.x; from[s.r] = R === 1 ? whole : s.x;
      function reach(a) { // every column that is fixed when these are known
        var got = a.split(' with '), n;
        do { n = got.length; if (!near && has(got, s.y) && !has(got, s.x)) got.push(s.x); Object.keys(from).forEach(function (b) { if (!has(got, b) && from[b].split(' with ').every(function (k) { return has(got, k); })) got.push(b); }); } while (got.length > n);
        return got;
      }
      function arrow(b) {
        var mate = b === s.c ? s.s : s.c, o = [s.x, s.y, mate, both, s.y + ' with ' + mate], at = b + ': ';
        return pick('→ ' + b, o, from[b], others(o, from[b]).map(function (a) {
          var say;
          if (has(reach(a), b)) {
            var one = a.split(' with ').some(function (k) { return has(reach(k), b); }) && a !== from[b];
            say = / with /.test(a) && one ? 'that is true. But would one of the two columns be enough?' : 'that is true, and it goes by way of another column. Which sentence speaks of the ' + b + '?';
          } else if (a === s.x) say = 'take the rows of two ' + s.ys + ' of one ' + s.x + '. Must both show the same ' + b + '?';
          else if (a === s.y) say = 'take ' + s.y + ' 1 of ' + s.x + ' 1, and ' + s.y + ' 1 of ' + s.x + ' 2. Must both rows show the same ' + b + '?';
          else if (a === mate) say = 'take two rows with the same ' + mate + '. Must both show the same ' + b + '?';
          else say = near ? s.y + ' 1 of two ' + PL(s.x) + ' may have the same ' + mate + '. Must both rows show the same ' + b + '?' : 'take two rows with the same ' + mate + '. Must both show the same ' + b + '?';
          return [a, at + say];
        }));
      }
      var cols = [s.s, s.c, s.t, s.r], part_ = near ? cols.filter(function (b) { return from[b] === s.x; }).length : 0, over = cols.filter(function (b) { return near ? from[b] === s.c : from[b] !== s.y; }).length;
      var keys = [s.x, s.y, both, s.x + ' with ' + s.c, s.c + ' with ' + s.y], keyAt = 'The key: ';
      var all = [s.x, s.y].concat(r.shuffle(cols)), FORM = near ? '1NF' : '2NF';
      var deps = []; if (!near) deps.push({ from: [s.y], to: s.x }); cols.forEach(function (b) { deps.push({ from: from[b].split(' with '), to: b }); });
      return {
        spec: { cols: all, sentences: [s.s0, s['c' + C], s['t' + T], (near ? s.near : s.far) + ' ' + s['r' + R]] },
        stem: [
          P(s.say + ' “' + [s.s0, s['c' + C], s['t' + T], (near ? s.near : s.far) + ' ' + s['r' + R]].join(' ') + '”'),
          P('All of this stands in one table, and each cell holds one value:'), DB([REL(s.name, all, { keys: false })])
        ],
        parts: [
          part('What does each column depend on directly? Choose what stands in front of the arrow. No column more than needed.', [[arrow(s.s), arrow(s.c)], [arrow(s.t), arrow(s.r)]], { show: [DB([{ p: 'depends', name: s.name, pad: deps.filter(function (d) { return has(d.from, s.x) || d.to === s.x; }).length > 4 ? 2.6 : 1.9, cols: all.map(function (c) { return (has(whole.split(' with '), c) ? '_' : '') + c; }), deps: deps }])] }),
          part('Which columns make the primary key?', [[pick('the key', keys, whole, others(keys, whole).map(function (k) {
            if (k === both) return [k, keyAt + 'that names every row. But would one of the two columns be enough?'];
            if (k === s.x) return [k, keyAt + 'two ' + s.ys + ' of one ' + s.x + ' stand in two rows.'];
            if (k === s.y) return [k, keyAt + 'two ' + PL(s.x) + ' both have a ' + s.y + ' 1.'];
            if (k === s.x + ' with ' + s.c) return [k, keyAt + 'can two rows have the same ' + s.x + ' and the same ' + s.c + '?'];
            return [k, near ? keyAt + 'a ' + s.c + ' may have two ' + PL(s.x) + ', each with a ' + s.y + ' 1.' : keyAt + 'that names every row. But would one of the two columns be enough?'];
          }))]]),
          part('Count ' + and(cols.map(mono)) + ' by what they depend on directly. Then say how far the table has come.', [[
            num('on only a part of the key', part_, [[part_ + 1, 'A part of the key: has the key more than one column? And go through your arrows, one by one.'], [part_ - 1, 'A part of the key: go through your arrows, one by one.'], [part_ + 2, 'A part of the key: has the key more than one column? And go through your arrows, one by one.'], [4, 'A part of the key: has the key more than one column? And go through your arrows, one by one.'], [0, 'A part of the key: what stands in front of each arrow, the whole key or less?']].filter(function (t) { return t[0] >= 0; })),
            num('on a column that is no key', over, [[over + 1, 'No key: which columns are not in the key? Does one of them stand in front of an arrow?'], [over - 1, 'No key: which columns are not in the key? Does one of them stand in front of an arrow?'], [over + 2, 'No key: which columns are not in the key? Does one of them stand in front of an arrow?'], [0, 'No key: which columns are not in the key? Does one of them stand in front of an arrow?'], [4, 'No key: does one of the columns need the key itself?']].filter(function (t) { return t[0] >= 0; }))
          ], [pick('the highest form', FORMS, FORM, others(FORMS, FORM).map(function (f) {
            return [f, 'The form: ' + (f === 'none yet' ? 'each cell holds one value, and there is a key.' : near ? 'does a column depend on only a part of the key?' : f === '1NF' ? 'can anything depend on a part of a key that is one column?' : 'does a column depend on one that is no key?')];
          }))]], { why: near ? 'The key has two columns, and ' + (part_ === 1 ? 'one column needs' : part_ + ' columns need') + ' only the ' + s.x + '. So the table stops before 2NF.' : 'The key is one column, so nothing can depend on a part of it. But ' + (over === 1 ? 'one column depends' : over + ' columns depend') + ' on a column that is no key. So the table stops before 3NF.' })
        ]
      };
    }
  });

  // ---------- question 9: one column more in a table that is in 3NF ----------
  // more: the first form that the column breaks, its name, and what it holds. 0: none of them
  var BASES = [
    {
      name: 'Night', cols: ['_night', '_bed', 'nurse'], say: 'In a sleep laboratory people sleep with sensors on their heads, and a laptop writes down how they sleep. Each night every bed has one nurse, and a nurse looks after several beds.',
      more: [
        [1, 'dreams', 'all that the sleeper dreamt of, such as sea, bus, exam'], [1, 'sensors', 'the numbers of all sensors on the sleeper, such as 4, 9, 12'], [1, 'woke_at', 'every time at which the sleeper woke up, such as 1:20, 4:05'],
        [2, 'weekday', 'the day of the week on which the night began'], [2, 'rain', 'whether it rained on the house in that night'], [2, 'wall', 'the colour of the wall behind the bed'], [2, 'length', 'how long the bed is, in cm'],
        [3, 'phone', 'the telephone number of the nurse'], [3, 'since', 'the year in which the nurse began to work here'], [3, 'locker', 'the number of the nurse’s own locker'],
        [0, 'asleep', 'when the sleeper in this bed fell asleep in this night'], [0, 'turns', 'how often the sleeper in this bed turned over in this night'], [0, 'snoring', 'how many minutes the sleeper in this bed snored in this night']
      ]
    },
    {
      name: 'Start', cols: ['_gymnast', '_apparatus', 'judge'], say: 'At a gymnastics meeting each gymnast starts once on every apparatus: the beam, the bar, the rings and others. One judge gives the points for a start, and may see the same gymnast on two of them.',
      more: [
        [1, 'faults', 'all faults that the judge saw, such as bent knee, small step'], [1, 'moves', 'all moves that the gymnast showed here, such as roll, turn, jump'],
        [2, 'club', 'the club of the gymnast'], [2, 'born', 'the year in which the gymnast was born'], [2, 'weight', 'how many kilograms the apparatus weighs'], [2, 'corner', 'the corner of the hall where the apparatus stands all day'],
        [3, 'country', 'the country that the judge comes from'], [3, 'chair', 'the number on the judge’s chair, the same all day'], [3, 'pin', 'the number on the judge’s pin'],
        [0, 'points', 'the points for this start'], [0, 'seconds', 'how long this start took'], [0, 'begins', 'the minute at which this start began']
      ]
    },
    {
      name: 'Watch', cols: ['_box', '_evening', 'helper'], say: 'Boxes for bats hang in the trees of a town. On summer evenings helpers sit under them and count. Each evening one helper watches a box, and may watch two boxes that hang side by side.',
      more: [
        [1, 'times', 'every time at which a bat came out, such as 20:41, 20:44'], [1, 'kinds', 'all kinds of bats that were seen at this box in this evening'],
        [2, 'tree', 'the kind of tree that the box hangs in'], [2, 'height', 'how many metres above the ground the box hangs'], [2, 'sunset', 'when the sun went down on that evening'], [2, 'moon', 'the shape of the moon on that evening'],
        [3, 'phone', 'the telephone number of the helper'], [3, 'torch', 'the number on the helper’s own torch'], [3, 'joined', 'the year in which the helper joined the group'],
        [0, 'bats', 'how many bats came out of this box on this evening'], [0, 'first', 'when the first bat came out of this box on this evening'], [0, 'noise', 'how many minutes the bats in this box were heard on this evening']
      ]
    }
  ];
  var BREAKS = ['1NF', '2NF', '3NF', 'none'];
  var NEWS = [[1, 2, 3, 0], [2, 2, 3, 0], [1, 2, 0, 0], [2, 3, 3, 0], [1, 2, 2, 3], [2, 3, 0, 0], [1, 3, 3, 0], [2, 2, 3, 3], [1, 2, 3, 3], [1, 2, 2, 0]];      // the first form that each of the four columns breaks
  kind('A3.2.5', {
    id: 'column', q: 9, land: 3, form: 'Zhng it', tag: 'one column more', keeps: 'a table in 3NF', list: range(0, 60),
    make: function (r, item) {
      var s = BASES[item % 3], mix = NEWS[Math.floor(item / 3) % 10], keys = s.cols.slice(0, 2).map(function (c) { return c.slice(1); }), third = s.cols[2], used = [];
      var four = r.shuffle(mix).map(function (f) { var x = r.pick(s.more.filter(function (m) { return m[0] === f && !has(used, m[1]); })); used.push(x[1]); return x; });
      function name(f) { return f ? BREAKS[f - 1] : 'none'; }
      function blank(x) {
        var right = name(x[0]), at = x[1] + ': ', cell = at + 'how many values stand in this cell?';
        return pick(x[1], BREAKS, right, others(BREAKS, right).map(function (o) {
          if (x[0] === 1 || o === '1NF') return [o, cell];
          if (x[0] === 2) return [o, at + (o === '3NF' ? 'is the column that it depends on a part of the key?' : 'take two rows with the same ' + keys[0] + ', and two with the same ' + keys[1] + '. What do you see in ' + x[1] + '?')];
          if (x[0] === 3) return [o, at + (o === '2NF' ? 'is the column that it depends on a part of the key?' : 'take two rows with the same ' + third + '. What do you see in ' + x[1] + '?')];
          return [o, at + (o === '2NF' ? 'would one of the two columns of the key be enough?' : 'do two rows with the same ' + third + ' always agree in ' + x[1] + '?')];
        }));
      }
      function on(x) { // the column that it depends on, in words of the table
        return x[0] === 3 ? third : keys.filter(function (k) { return new RegExp('\\b' + k + '\\b').test(x[2]); })[0];
      }
      function why(x) { return x[0] === 1 ? 'a cell holds several values' : x[0] === 2 ? 'needs only ' + mono(on(x)) : x[0] === 3 ? 'depends on ' + mono(third) + ', which is no key' : 'needs the whole key, and nothing else'; }
      return {
        spec: { table: s.name, cols: s.cols, news: four.map(function (x) { return [x[1], x[2]]; }) },
        stem: [
          P(s.say), DB([REL(s.name, s.cols)]), P('This table is in 3NF. Somebody wants to add a column. Four are tried, each one alone:'),
          TABLE(['new column', 'what it holds'], four.map(function (x) { return [mono(x[1]), x[2]]; }))
        ],
        parts: [
          part('Which is the first form that the new column breaks?', four.map(function (x) { return [blank(x)]; }), { show: [TABLE(['column', 'breaks', 'why'], four.map(function (x) { return [mono(x[1]), name(x[0]), why(x)]; }))] })
        ]
      };
    }
  });

  // ---------- question 10: one thing with two lists, and both in one table ----------
  // a and b: the two lists, and words of the scene. two: rules under which the lists leave each other alone. one: rules about pairs of the two
  var PAIRS = [
    {
      name: 'Belt', id: 'belt', a: 'colour', b: 'length', as: 'colours', bs: 'lengths',
      it: function (r) { return 'belt ' + r.int(4, 29); },
      say: function (it, A, B) { return 'A shop sells belts, and each kind of belt has a number. ' + cap(it) + ' comes in ' + and(A) + ', and it is made in these lengths: ' + and(B) + '. A buyer can have each colour in each length.'; },
      A: ['red', 'black', 'brown', 'green', 'blue', 'white', 'grey', 'yellow'], B: ['75 cm', '80 cm', '85 cm', '90 cm', '95 cm', '100 cm', '110 cm', '120 cm'],
      newA: function (it, x) { return cap(it) + ' now comes in ' + x + ', too, and again in each length.'; }, newB: function (it, x) { return cap(it) + ' is now made in ' + x + ', too, and again in each colour.'; },
      factA: function (it, x) { return it + ' comes in ' + x; }, factB: function (it, x) { return it + ' is made in ' + x; },
      two: ['A buyer may put any colour with any length.', 'The lengths are the same for every colour.', 'The colours have nothing to do with the lengths.'],
      one: [function (A, B) { return cap(A[0]) + ' is made only in ' + B[0] + '.'; }, function () { return 'For each colour and each length the shop writes down how many belts are left.'; }, function () { return 'Some of the colours are not made in some of the lengths.'; }]
    },
    {
      name: 'Hotdog', id: 'sausage', a: 'bread', b: 'sauce', as: 'breads', bs: 'sauces',
      it: function (r) { return 'the ' + r.pick(['chicken', 'tofu', 'fish', 'beef']) + ' sausage'; },
      say: function (it, A, B) { return 'A stand sells hot dogs. ' + cap(it) + ' comes in ' + and(A) + ', and with one of these sauces: ' + and(B) + '. Each bread can be had with each sauce.'; },
      A: ['white bread', 'dark bread', 'a wrap', 'a pretzel roll', 'corn bread', 'rye bread', 'flat bread'], B: ['mustard', 'ketchup', 'onion sauce', 'chilli sauce', 'garlic sauce', 'cheese sauce', 'curry sauce'],
      newA: function (it, x) { return cap(it) + ' now comes in ' + x + ', too, and again with each sauce.'; }, newB: function (it, x) { return cap(it) + ' now comes with ' + x + ', too, and again in each bread.'; },
      factA: function (it, x) { return it + ' comes in ' + x; }, factB: function (it, x) { return it + ' comes with ' + x; },
      two: ['A guest may have any sauce on any bread.', 'The sauces are the same, whatever the bread is.', 'Nobody asks which sauce goes with which bread: all of them do.'],
      one: [function (A, B) { return cap(B[0]) + ' is sold only with ' + A[0] + '.'; }, function () { return 'For each bread and each sauce the stand counts how many were sold.'; }, function () { return 'Some of the breads are not sold with some of the sauces.'; }]
    },
    {
      name: 'Plane', id: 'fold', a: 'paper', b: 'size', as: 'papers', bs: 'sizes',
      it: function (r) { return 'fold ' + r.int(2, 19); },
      say: function (it, A, B) { return 'A club folds paper planes, and each way of folding has a number. ' + cap(it) + ' is tried with ' + and(A) + ', and in these sizes: ' + and(B) + '. The club tries each paper in each size.'; },
      A: ['newspaper', 'thin card', 'baking paper', 'gift wrap', 'graph paper', 'brown paper', 'tissue paper'], B: ['A2', 'A3', 'A4', 'A5', 'A6', 'A7', 'A8'],
      newA: function (it, x) { return cap(it) + ' is now tried with ' + x + ', too, and again in each size.'; }, newB: function (it, x) { return cap(it) + ' is now tried in ' + x + ', too, and again with each paper.'; },
      factA: function (it, x) { return it + ' is tried with ' + x; }, factB: function (it, x) { return it + ' is tried in ' + x; },
      two: ['Any paper may be tried in any size.', 'The sizes are the same for every paper.', 'The papers have nothing to do with the sizes.'],
      one: [function (A, B) { return cap(A[0]) + ' is tried only in ' + B[0] + '.'; }, function () { return 'For each paper and each size the club writes down how far the plane flew.'; }, function () { return 'Some of the papers are not tried in some of the sizes.'; }]
    }
  ];
  var SIZES = [[3, 2], [2, 4], [4, 3], [3, 5], [2, 3], [5, 2], [3, 4], [4, 2], [5, 3], [2, 5]];
  kind('A3.2.5', {
    id: 'lists', q: 10, land: 3, form: 'Like that also can?', tag: 'two lists in one table', keeps: 'all columns are the key', list: range(0, 60),
    make: function (r, item) {
      var s = PAIRS[item % 3], size = SIZES[Math.floor(item / 3) % 10], a = size[0], b = size[1], k = item % 4 < 2 ? 1 : 2, first = r.bool(0.5);
      var it = s.it(r), A = r.sample(s.A, a + (first ? k : 0)), B = r.sample(s.B, b + (first ? 0 : k)), newA = A.slice(a), newB = B.slice(b);
      if (/\d/.test(B[0])) { var by = function (x, y) { return +x.replace(/\D/g, '') - +y.replace(/\D/g, ''); }; var all = B.slice(0, b).sort(by); newB.sort(by); B = all.concat(newB); }
      A = A.slice(0, a); B = B.slice(0, b);
      var other = first ? b : a, rowsNow = (a + (first ? k : 0)) * (b + (first ? 0 : k)), fact = [r.pick(A), r.pick(B)], list = first ? s.as : s.bs, rest = first ? s.bs : s.as, one = first ? s.a : s.b;
      var ones = r.pick([1, 2]), rules = r.shuffle(r.sample(s.one, ones).map(function (f) { return [f(A, B), 'one table']; }).concat(r.sample(s.two, 3 - ones).map(function (t) { return [t, 'two tables']; })));
      var AA = first ? A.concat(newA) : A, BB = first ? B : B.concat(newB), no = 0, no_ = AA.length * BB.length;
      function t(list_, right) { return list_.filter(function (x) { return x[0] > 0 && x[0] !== right; }); }
      function told(i) { // how many rows say one fact of the first list (0) or of the second (1)
        var x = fact[i], n = i ? AA.length : BB.length, was = i ? a : b, names = i ? s.as : s.bs, at = cap(x) + ': ';
        return num((i ? s.factB : s.factA)(it, x), n, t([
          [1, at + '3NF speaks only of columns outside the key. Go through the rows.'], [was, at + 'do the new rows say it too?'], [no_, at + 'count only the rows with ' + x + '.'], [i ? BB.length : AA.length, at + 'with how many ' + names + ' does it stand?'],
          [a * b, at + 'count only the rows with ' + x + '.'], [n - 1, at + 'count all ' + names + ' beside it, the old and the new.'], [n + 1, at + 'count all ' + names + ' beside it, the old and the new.'], [n + k, at + 'did the new rows bring more ' + names + '?']
        ], n));
      }
      return {
        spec: { table: s.name, cols: [s.id, s.a, s.b], it: it, lists: [A, B], more: first ? [newA, []] : [[], newB], facts: [s.factA(it, fact[0]), s.factB(it, fact[1])], rules: rules.map(function (x) { return x[0]; }) },
        stem: [P(s.say(it, A, B)), DB([REL(s.name, ['_' + s.id, '_' + s.a, '_' + s.b])]), P('All three columns together are the key, and each cell holds one value. So the table is in 3NF.')],
        parts: [
          part('How many rows does ' + it + ' need?', [[num('rows', a * b, t([
            [a + b, 'Rows: take one ' + s.a + '. With how many ' + s.bs + ' does it stand in this table?'], [a, 'Rows: take one ' + s.a + '. With how many ' + s.bs + ' does it stand in this table?'], [b, 'Rows: take one ' + s.b + '. With how many ' + s.as + ' does it stand in this table?'],
            [1, 'Rows: each cell holds one value. How many ' + s.as + ' are there?'], [a * b + 1, 'Rows: write the first two or three rows down. What changes from one row to the next?'], [a * b - 1, 'Rows: write the first two or three rows down. What changes from one row to the next?']
          ], a * b))]]),
          part((first ? s.newA(it, and(newA)) : s.newB(it, and(newB))) + ' How many new rows does this take in the table above? And how many in two tables, one for the ' + s.as + ' and one for the ' + s.bs + '?', [[
            num('in the table above', k * other, t([
              [k, 'In the table above: with how many ' + rest + ' does ' + (k === 1 ? 'the' : 'each') + ' new ' + one + ' have to stand?'], [other, 'In the table above: how many new ' + list + ' are there?'], [rowsNow, 'In the table above: only the new rows count.'],
              [k + other, 'In the table above: with how many ' + rest + ' does each new ' + one + ' have to stand?'], [a * b, 'In the table above: these rows were there before. Only the new ones count.']
            ], k * other)),
            num('in two tables', k, t([
              [k * other, 'In two tables: one of them holds only the ' + list + '. What is new in it?'], [2 * k, 'In two tables: does the table of the ' + rest + ' change?'], [k + 1, 'In two tables: does the table of the ' + rest + ' change?'],
              [other, 'In two tables: one of them holds only the ' + list + '. What is new in it?'], [k + other, 'In two tables: does the table of the ' + rest + ' change?'], [2, 'In two tables: does the table of the ' + rest + ' change?'], [1, 'In two tables: how many new ' + list + ' are there?']
            ], k))
          ]]),
          part('The new rows are in the table above now. How many of its rows say this?', [[told(0)], [told(1)]], {
            show: [TABLE([(AA.length < BB.length ? [s.b, s.a] : [s.a, s.b]).join(' and ')].concat(AA.length < BB.length ? AA : BB), (AA.length < BB.length ? BB : AA).map(function (x) { return [x].concat((AA.length < BB.length ? AA : BB).map(function () { no += 1; return 'row ' + no; })); }), 'All ' + no_ + ' rows of ' + it)],
            why: 'No column stands outside the key, so nothing can break 2NF or 3NF. And yet ' + fact[1] + ' stands in ' + AA.length + ' rows, and ' + fact[0] + ' in ' + BB.length + '. 3NF does not stop two lists that have nothing to do with each other.'
          }),
          part('Now think of other rules. For each one alone: one table with all three columns, or two tables?', [rules.map(function (x, i) {
            return pick(x[0], ['one table', 'two tables'], x[1], [x[1] === 'two tables'
              ? ['one table', 'Rule ' + (i + 1) + ': take one ' + s.a + '. Does the rule tell you with which ' + s.bs + ' it can stand, and with which not?']
              : ['two tables', 'Rule ' + (i + 1) + ': cut the table into two. Can you still read from them what this rule says?']]);
          })])
        ]
      };
    }
  });
});
