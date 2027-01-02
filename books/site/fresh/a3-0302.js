/* The fresh questions of unit A3.3.2, querying two tables. Only the page of this unit loads this script: see "Fresh questions" in site/README.md.
   tools/fresh/a3_0302.py answers each question again: it puts the rows of the question into SQLite and runs the queries there.
   Where a learner types SQL, the page runs it on the rows of code/scooters.json, foghorns.json, chargers.json, buses.json and pianos.json.
   The rows that are drawn here are the same ones, and the second answer comes once by SQL and once without it. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, seq = K.seq, P = K.P, TABLE = K.TABLE, range = K.range;
  K.listings('A3.3.2', {}, {});

  function until(f) { var tries = 0, x; do { x = f(); tries += 1; if (tries > 60000) throw new Error('no question after 60,000 tries'); } while (!x); return x; }
  function has(a, x) { return a.indexOf(x) >= 0; }
  function uniq(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }); }
  function others(all, right) { return all.filter(function (x) { return x !== right; }); }
  function and(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function mono(t) { return '`' + t + '`'; }
  function low(a) { return a.slice().sort(function (x, y) { return x - y; }); }
  function same(a, b) { return JSON.stringify(a) === JSON.stringify(b); }
  function col(rows, i) { return rows.map(function (x) { return x[i]; }); }
  function rowOf(rows, id) { return rows.filter(function (x) { return x[0] === id; })[0]; }
  function DB(items) { return { t: 'db', items: items }; }
  function T(name, cols, rows, more) { var it = { p: 'table', name: name, cols: cols, rows: rows }, key; for (key in more) it[key] = more[key]; return it; }
  function SQL(lines, cap, from) { var b = { t: 'code', lang: 'file', lines: lines }; if (cap) b.cap = cap; if (from) b.from = from; return b; }   // on a phone a long line goes on in the next one, and its number stays
  // numbers in any order, each as often as it comes out
  function bag(label, right, wrong) { var f = seq(label, low(right), (wrong || []).map(function (w) { return w && w[0].length ? [low(w[0]), w[1]] : null; })); f.set = true; return f; }
  var WORD = ['none', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];

  // ---------- question 1: the last line of a query, three times ----------
  var TONGUES = ['Danish', 'Dutch', 'French', 'Greek', 'Spanish'], COASTS = ['north', 'east', 'south', 'west'];
  var SIGNS = { '<': function (a, b) { return a < b; }, '<=': function (a, b) { return a <= b; }, '>': function (a, b) { return a > b; }, '>=': function (a, b) { return a >= b; } }, FLIP = { '<': '<=', '<=': '<', '>': '>=', '>=': '>' };
  kind('A3.3.2', {
    id: 'last', q: 1, land: 1, form: 'Trace', tag: 'the last line of the query', keeps: 'SELECT, FROM, JOIN and ON', list: range(0, 60),
    make: function (r, item) {
      var alone = item % 4 ? 1 : 0, sign = ['<', '>=', '>', '<='][Math.floor(item / 4) % 4];     // alone: how many beaches of the coast that is asked have no bottle
      var it = until(function () {
        var nb = r.int(5, 6), n = r.int(7, 8), no = r.int(21, 60), beaches = range(1, nb + 1).map(function (i) { return [i, r.pick(COASTS)]; });
        var bottles = range(0, n).map(function () { no += r.int(1, 3); return [no, r.pick(TONGUES), 1880 + r.int(0, 130), r.int(1, nb)]; });
        var tongue = r.pick(TONGUES), year = r.pick(bottles)[2], coast = r.pick(COASTS);
        var tests = [function (b) { return b[1] === tongue; }, function (b) { return SIGNS[sign](b[2], year); }, function (b) { return rowOf(beaches, b[3])[1] === coast; }];
        var out = tests.map(function (t) { return low(col(bottles.filter(t), 3)); }), there = beaches.filter(function (x) { return x[1] === coast; }), come = uniq(out[2]).length;
        if (out.some(function (x) { return x.length < 1 || x.length > 4; }) || out.filter(function (x) { return uniq(x).length < x.length; }).length < 2) return null;
        if (there.length < 2 || there.length > 3 || there.length - come !== alone || (!alone && there.length !== come) || uniq(col(bottles, 2)).length < n || out[2].length === there.length) return null;
        // laid side by side by their place, the rows would say something else each time
        var place = tests.map(function (t, i) { return range(1, nb + 1).filter(function (k) { return i < 2 ? t(bottles[k - 1]) : beaches[k - 1][1] === coast; }); });
        if (place.some(function (x, i) { return i < 2 && same(x, out[i]); })) return null;
        return { beaches: beaches, bottles: bottles, out: out, place: place, there: there, come: come, tongue: tongue, year: year, coast: coast, flip: low(col(bottles.filter(function (b) { return SIGNS[FLIP[sign]](b[2], year); }), 3)) };
      });
      var TWICE = 'A beach stands there once for each of its bottles that fits. Have you written all of them?', WHERE = 'Which number stands under `beach_id` in the row of a bottle? The same number in the table Beach is its partner, wherever that row stands.';
      var lines = ["WHERE Bottle.language = '" + it.tongue + "'", 'WHERE Bottle.year ' + sign + ' ' + it.year, "WHERE Beach.coast = '" + it.coast + "'"];
      var wrong = [
        [[uniq(it.out[0]), TWICE], [it.place[0], WHERE]],
        [[uniq(it.out[1]), TWICE], [it.flip, 'What does this line say about a bottle from ' + it.year + ' itself?'], [it.place[1], WHERE]],
        [[col(it.there, 0), 'Those are the beaches on this coast. Which of them has a bottle that points to it?'], [uniq(it.out[2]), TWICE]]
      ];
      var coastOf = function (id) { return [String(id), rowOf(it.beaches, id)[1]]; };
      return {
        spec: { bottles: it.bottles, beaches: it.beaches, lines: lines, coast: it.coast },
        stem: [
          P('A museum collects letters in bottles that people have found on beaches. Each bottle has the number of its beach.'),
          DB([T('Bottle', ['_bottle_no', 'language', 'year', 'beach_id*'], it.bottles), T('Beach', ['_beach_id', 'coast'], it.beaches)]),
          SQL(['SELECT Beach.beach_id, Beach.coast', 'FROM Bottle', 'JOIN Beach ON Bottle.beach_id = Beach.beach_id', 'WHERE ...;'], 'Only line 4 changes')
        ],
        parts: lines.map(function (l, i) {
          return part('Line 4 is ' + mono(l) + '. Which numbers of beaches come out? Write them in any order, each as often as it comes out.', [[bag('beach numbers', it.out[i], wrong[i])]], { show: [TABLE(['beach_id', 'coast'], it.out[i].map(coastOf), 'What comes out')] });
        }).concat([part('The table Beach has ' + WORD[it.there.length] + ' beaches on the ' + it.coast + ' coast. How many of them come out of this last query?', [[num('of the ' + WORD[it.there.length], it.come,
          [[it.there.length, 'Does each of them find a partner? Look for its number under `beach_id` in the table Bottle.'], [it.out[2].length, 'That is how many rows come out. How many different beaches are they?'], [it.come - 1, 'Look for the number of each of them under `beach_id` in the table Bottle.'], [0, 'Look for the number of each of them under `beach_id` in the table Bottle.']])]],
          { why: alone ? 'A beach without a bottle has no partner in the JOIN, so it never comes out.' : 'Each of them has a bottle, so each finds a partner.' })])
      };
    }
  });

  // ---------- question 2: the same tables, without ON ----------
  kind('A3.3.2', {
    id: 'without', q: 2, land: 1, form: 'Predict', tag: 'a query without ON', keeps: 'the same two tables', list: range(0, 60),
    make: function (r, item) {
      var unknown = item % 3;                                       // how many sightings have no whale
      var it = until(function () {
        var n = r.int(5, 8), m = r.int(3, 5), no = r.int(1, 30), none = r.sample(range(0, n), unknown);
        var seen = range(0, n).map(function (i) { no += 1; return [no, has(none, i) ? null : r.int(1, m), r.int(2, 25)]; }), whales = range(1, m + 1).map(function (i) { return [i, r.int(9, 27)]; });
        var long = r.pick(seen)[2], stay = seen.filter(function (x) { return x[2] > long; }), w = r.int(1, m), k = stay.length, own = stay.filter(function (x) { return x[1] !== null; }).length, his = stay.filter(function (x) { return x[1] === w; }).length;
        if (k < 2 || k > n - 2 || k === m || n === m || k === his || uniq(col(seen, 2)).length < n || uniq(col(whales, 1)).length < m || uniq(others(col(seen, 1), null)).length < 2) return null;
        if (unknown && k === own && item % 2) return null;            // in half of the questions a sighting without a whale is still there at the end
        return { n: n, m: m, seen: seen, whales: whales, long: long, w: w, k: k, own: own, his: his };
      });
      var n = it.n, m = it.m, k = it.k, W = 'whale ' + it.w, upW = 'Whale ' + it.w, met = n - unknown, ON = 'ON Sighting.whale_id = Whale.whale_id';
      return {
        spec: { seen: it.seen, whales: it.whales, long: it.long, whale: it.w },
        stem: [
          P('A boat takes people out to watch whales. Its crew knows each whale by its tail.' + (unknown ? ' When nobody sees the tail, nobody knows which whale it was, and the cell says `NULL`.' : '')),
          DB([T('Sighting', ['_sighting_no', 'whale_id*', 'minutes'], it.seen), T('Whale', ['_whale_id', 'metres'], it.whales)]),
          SQL(['SELECT *', 'FROM Sighting', 'JOIN Whale;'], 'Some databases refuse this query. This one does not')
        ],
        parts: [
          part('How many rows come out? And how many, when ' + mono(ON) + ' is added to line 3?', [
            [num('without ON', n * m, [[met, 'Without ON: which line would tell the database what belongs together?'], [n, 'Without ON: beside how many whales does the first sighting stand?'], [n + m, 'Without ON: do the rows of the two tables stand under each other, or side by side?'], [m, 'Without ON: that is for one sighting. How many sightings are there?']])],
            [num('with ON', met, [[n, 'With ON: which whale does a sighting meet when its cell says `NULL`?'], [n * m, 'With ON: beside how many whales does a sighting stand now?'], [m, 'With ON: may one whale stand in several rows?'], [uniq(others(col(it.seen, 1), null)).length, 'With ON: may one whale stand in several rows?']])]
          ], { why: 'Without ON every sighting stands beside every whale: ' + n + ' × ' + m + ' = ' + n * m + '.' + (unknown ? ' With ON a sighting without a whale finds no partner.' : ' With ON each sighting stands beside its own whale only.') }),
          part('Now the query has no ON again, and it ends with ' + mono('WHERE Sighting.minutes > ' + it.long) + '. How many rows come out, and in how many of them does ' + W + ' stand?', [[
            num('rows', k * m, [[k, 'The rows: beside how many whales does each of these sightings stand?'], [it.own, 'The rows: that is with ON. Beside how many whales does a sighting stand now?'], [n * m, 'The rows: the last line looks at the minutes. Which sightings stay?'], [k + m, 'The rows: do the rows of the two tables stand under each other, or side by side?'], [(k + 1) * m, 'The rows: are ' + it.long + ' minutes more than ' + it.long + ' minutes?']]),
            num(W, k, [[it.his, upW + ': this time nothing asks which whale was seen.'], [1, upW + ': beside how many sightings does each whale stand?'], [n, upW + ': which sightings are left after the last line?'], [m, upW + ': count sightings, not whales.']])
          ]], { why: K.many(k, 'sighting is', 'sightings are') + ' longer than ' + it.long + ' minutes, and each stands beside all ' + m + ' whales.' }),
          part('In how many of these rows do ' + mono('Sighting.whale_id') + ' and ' + mono('Whale.whale_id') + ' hold the same number?', [[num('rows', it.own, [[k * m, 'Is every whale beside a sighting the one that the crew saw?'], [k, 'Does each of these sightings have a number under `whale_id`?'], [m, 'For each sighting that is left, how many whales have its number?'], [it.his, 'That is for ' + W + ' alone.'], [1, 'That is for one sighting. How many of them are left?'], [met, 'Count only the sightings that are left after the last line.'], [0, 'Every whale stands beside the sighting. Is its own one among them?']])]],
            { why: 'These are the rows that ON would have kept.' })
        ]
      };
    }
  });

  // ---------- question 3: somebody looks for a part, and line 3 compares the wrong things (typed SQL on code/scooters.json) ----------
  var WISH = [[1, 4], [2, 8], [3, 6], [4, 3], [5, 1], [6, 7], [7, 5], [8, 3]];
  var OFFER = [[1, 8, 7, 12], [2, 3, 6, 30], [3, 1, 3, 8], [4, 6, 1, 45], [5, 3, 5, 25], [6, 9, 1, 15], [7, 5, 2, 60], [8, 4, 8, 20], [9, 7, 4, 35], [10, 8, 1, 10]];
  // Two ways to ask, each with its right ON and with wrong ones: what line 3 compares, when it holds, and what it says in words. w is a wish, o an offer
  var ASKS = {
    offers: { from: 'Wish', join: 'Offer', show: ['Offer.offer_no', 'Offer.price'], says: function (m) { return '“Which offers are there for the part that I look for, and what do they cost?”'; }, out: 'offer numbers', what: 'offers',
      right: ['Wish.part_no = Offer.part_no', function (w, o) { return w[1] === o[1]; }, 'every offer of the part that this member looks for'],
      wrong: [
        ['Wish.member_no = Offer.member_no', function (w, o) { return w[0] === o[2]; }, 'every offer that this member makes'],
        ['Wish.part_no = Offer.offer_no', function (w, o) { return w[1] === o[0]; }, 'the offer with the same number as the part'],
        ['Wish.member_no = Offer.part_no', function (w, o) { return w[0] === o[1]; }, 'every offer of the part with the same number as this member'],
        ['Wish.part_no = Offer.member_no', function (w, o) { return w[1] === o[2]; }, 'every offer of the member with the same number as the part']] },
    wishes: { from: 'Offer', join: 'Wish', show: ['Wish.member_no', 'Wish.part_no'], says: function (m) { return '“Who looks for a part that I offer, and which part is it?”'; }, out: 'member numbers', what: 'members',
      right: ['Offer.part_no = Wish.part_no', function (w, o) { return w[1] === o[1]; }, 'every wish for the part of this offer'],
      wrong: [
        ['Offer.member_no = Wish.member_no', function (w, o) { return w[0] === o[2]; }, 'the wish of the member who makes the offer'],
        ['Offer.offer_no = Wish.part_no', function (w, o) { return w[1] === o[0]; }, 'every wish for the part with the same number as the offer'],
        ['Offer.offer_no = Wish.member_no', function (w, o) { return w[0] === o[0]; }, 'the wish of the member with the same number as the offer'],
        ['Offer.part_no = Wish.member_no', function (w, o) { return w[0] === o[1]; }, 'the wish of the member with the same number as the part'],
        ['Offer.member_no = Wish.part_no', function (w, o) { return w[1] === o[2]; }, 'every wish for the part with the same number as the member']] }
  };
  function beside(ask, m, test) { // the rows that come out for member m: what SELECT shows, in the order of the tables
    var out = [], wishes = ask === 'offers';
    (wishes ? WISH : OFFER).forEach(function (a) { (wishes ? OFFER : WISH).forEach(function (b) {
      var w = wishes ? a : b, o = wishes ? b : a;
      if ((wishes ? w[0] : o[2]) === m && test(w, o)) out.push(wishes ? [o[0], o[3]] : [w[0], w[1]]);
    }); });
    return out;
  }
  function minus(a, b) { var left = b.map(String); return a.filter(function (x) { var i = left.indexOf(String(x)); if (i < 0) return true; left.splice(i, 1); return false; }); }
  function codeOf(right, got) { return minus(got, right).length ? 'extra' : minus(right, got).length ? 'missing' : 'second'; }      // what the judge says of a wrong query, if the rows in the question show it
  // wrong queries for the page: [query, its rows, a hint]. Two that give the same rows share the first hint
  function badList(right, list) {
    var seen = [];
    return list.filter(Boolean).map(function (b) { var key = JSON.stringify(b[1].map(String).sort()), out = [b[0], codeOf(right, b[1])]; if (b[2] && !has(seen, key)) out.push(b[2]); seen.push(key); return out; });
  }
  var CASES = (function () { // every member and every wrong line 3 that gives another answer, with one to four rows
    var all = { offers: [], wishes: [] };
    Object.keys(ASKS).forEach(function (a) { range(1, 9).forEach(function (m) {
      var right = beside(a, m, ASKS[a].right[1]);
      if (!right.length || right.length > 4 || uniq(right.map(String)).length < right.length) return;
      ASKS[a].wrong.forEach(function (w, i) { var got = beside(a, m, w[1]); if (got.length && got.length < 5 && uniq(got.map(String)).length === got.length && !same(low(col(got, 0)), low(col(right, 0)))) all[a].push([a, m, i]); });
    }); });
    return range(0, 30).reduce(function (out, i) { return out.concat([all.offers[i], all.wishes[i]]); }, []);
  })();
  kind('A3.3.2', {
    id: 'want', q: 3, land: 1, form: 'Sabo', bug: true, tag: 'a question about a want', keeps: 'two tables and one JOIN', list: range(0, 60),
    make: function (r, item) {
      var c = CASES[item], a = ASKS[c[0]], m = c[1], bad = a.wrong[c[2]], forward = c[0] === 'offers';
      var lines = function (on) { return ['SELECT ' + a.show.join(', '), 'FROM ' + a.from, 'JOIN ' + a.join + (on ? ' ON ' + on : ''), 'WHERE ' + a.from + '.member_no = ' + m + ';']; };
      var got = beside(c[0], m, bad[1]), want = beside(c[0], m, a.right[1]), mine = forward ? rowOf(WISH, m)[1] : 0;
      var words = [a.right[2], bad[2]].concat(r.sample(a.wrong.filter(function (x) { return x !== bad; }), 2).map(function (x) { return x[2]; })), model = lines(a.right[0]);
      var turned = badList(want, [
        [lines(bad[0]).join('\n'), got, 'Read line 3 aloud. Which two things does it compare?'],
        [lines('').join('\n'), beside(c[0], m, function () { return true; }), forward ? 'Every offer has come out. What tells the database which offer belongs to this wish?' : 'Every wish has come out. What tells the database which wish belongs to an offer?']
      ].concat(a.wrong.filter(function (x) { return x !== bad; }).map(function (x) { return [lines(x[0]).join('\n'), beside(c[0], m, x[1]), 'Read line 3 aloud. Which two things does it compare now?']; })));
      return {
        spec: { shown: { Wish: WISH, Offer: OFFER }, ask: c[0], member: m, line: bad[0] },
        stem: [
          P('In a club for old scooters, members look for parts and offer parts. Every member has a number, and so has every part.'),
          DB([T('Wish', ['_member_no', 'part_no'], WISH, { cap: 'Who looks for which part' }), T('Offer', ['_offer_no', 'part_no', 'member_no', 'price'], OFFER, { cap: 'Who offers which part' })]),
          P('Member ' + m + ' asks: ' + a.says(m) + ' The query runs, and its answer is wrong.'),
          SQL(lines(bad[0]))
        ],
        parts: [
          part('Which ' + a.what + ' come out of this query? Write ' + (forward ? 'the numbers of the offers' : 'their numbers') + ', in any order.', [[bag(a.out, col(got, 0), [[col(want, 0), 'These should come out. What does line 3 really compare?'], forward ? [[mine], 'That is the number of a part. Which offers stand beside it?'] : [[m], 'That is the one who asks. Whose wish does line 3 find?']])]], { show: [TABLE(a.show, got.map(function (x) { return x.map(String); }), 'What comes out')] }),
          part('Which ' + a.what + ' should come out?', [[bag(a.out, col(want, 0), [[col(got, 0), 'These came out already. ' + (forward ? 'Which part does member ' + m + ' look for?' : 'Which parts does member ' + m + ' offer?')]].concat(want.length > 1 ? want.map(function (x) { return [[x[0]], forward ? 'Is that every offer of this part?' : 'Is that everybody who looks for one of these parts?']; }) : []))]]),
          part('What does line 3 put beside the ' + (forward ? 'wish' : 'offer') + ' of member ' + m + ' now?', [[pick('line 3 finds', r.shuffle(words), bad[2], others(words, bad[2]).map(function (x) { return [x, x === a.right[2] ? 'Then the answer would be right. Read the two columns in line 3.' : 'Read the two columns in line 3. What does each of them hold?']; }))]]),
          part('Mend line 3, so that the query does what member ' + m + ' asks.', [[K.SQL('your SQL', model, { db: 'scooters', start: lines(bad[0]), bad: turned })]])
        ]
      };
    }
  });

  // ---------- question 4: the same rows under three first lines ----------
  var TITLES = ['Home', 'Rain', 'The Key', 'Low Tide', 'Two Moons', 'Night Bus', 'Cold Tea', 'The Well'], STREETS = ['bridge', 'market', 'harbour', 'square'];
  var FIRST = { // the first line, what it shows of a shoot and its film, and whether rows that look the same become one
    all: ['SELECT Film.title', function (s, f) { return f[1]; }, false], titles: ['SELECT DISTINCT Film.title', function (s, f) { return f[1]; }, true],
    films: ['SELECT DISTINCT Film.film_id, Film.title', function (s, f) { return f[0] + ' ' + f[1]; }, true], shoots: ['SELECT DISTINCT Shoot.shoot_no, Film.title', function (s, f) { return s[0] + ' ' + f[1]; }, true]
  };
  var THREE = [['all', 'titles', 'films'], ['shoots', 'titles', 'films'], ['all', 'shoots', 'titles'], ['all', 'shoots', 'films']], LETTERS = ['one for each film', 'too few: one film gets no letter', 'too many: a film gets two or more'];
  kind('A3.3.2', {
    id: 'once', q: 4, land: 2, form: 'Compare', tag: 'one word more', keeps: 'the other three lines', list: range(0, 60),
    make: function (r, item) {
      var end = item % 3, sets = [[0, 1, 3], [0, 1, 2], [2, 3, 0, 1]][end], names = THREE[sets[Math.floor(item / 3) % sets.length]];       // end: one letter for each film, too few, too many
      var it = until(function () {
        var n = r.int(7, 8), m = r.int(4, 5), no = r.int(10, 60), street = r.pick(STREETS), t = r.sample(TITLES, m - 1);
        var films = range(1, m + 1).map(function (i) { return [i, t[i - 1] || t[r.int(0, m - 2)], r.int(2021, 2026)]; });
        films = r.shuffle(films.map(function (f) { return f.slice(1); })).map(function (f, i) { return [i + 1].concat(f); });
        var shoots = range(0, n).map(function () { no += r.int(1, 3); return [no, r.int(1, m), r.bool(0.65) ? street : r.pick(others(STREETS, street))]; });
        var kept = shoots.filter(function (s) { return s[2] === street; }), own = uniq(col(kept, 1)), titles = uniq(own.map(function (f) { return rowOf(films, f)[1]; }));
        if (kept.length < 4 || kept.length > 6 || own.length !== titles.length + 1 || own.length >= kept.length || own.length < 3 && kept.length > 5) return null;
        return { films: films, shoots: shoots, street: street, kept: kept, own: own.length, titles: titles.length };
      });
      var lists = names.map(function (k) { var l = it.kept.map(function (s) { return FIRST[k][1](s, rowOf(it.films, s[1])); }); return FIRST[k][2] ? uniq(l) : l; });
      var which = names.indexOf(end === 0 ? 'films' : end === 1 ? 'titles' : has(names, 'all') && (item % 2 || !has(names, 'shoots')) ? 'all' : 'shoots'), ABC = ['A', 'B', 'C'], X = ABC[which];
      var k = it.kept.length, f = it.own, t = it.titles;
      var wrong = {
        all: [[f, 'which word would put rows together? This line has none.'], [t, 'which word would put rows together? This line has none.'], [it.shoots.length, 'which shoots does line 4 let in?']],
        titles: [[k, 'which rows look the same?'], [f, 'two films have the same title. What does this line show of them?'], [1, 'which different titles are left?']],
        films: [[k, 'which rows look the same in both columns?'], [t, 'two films have the same title. Do they have the same number?'], [it.films.length, 'which films were made in this street?']],
        shoots: [[f, 'a row goes only when both its columns are the same as in another one.'], [t, 'a row goes only when both its columns are the same as in another one.'], [it.shoots.length, 'which shoots does line 4 let in?']]
      };
      var say = { films: ['', 'Do the two films with the same title share a row of this list?', 'Can one film stand in two rows of this list?'],
        titles: ['How many films are they, and how many rows does this list have?', '', 'How many films are they, and how many rows does this list have?'],
        all: ['How often does each film stand in this list?', 'How many films are they, and how many rows does this list have?', ''] };
      say.shoots = say.all;
      return {
        spec: { shoots: it.shoots, films: it.films, street: it.street, lines: names.map(function (x) { return FIRST[x][0]; }), list: X },
        stem: [
          P('A town lets film crews use its streets. Two different films can have the same title.'),
          DB([T('Shoot', ['_shoot_no', 'film_id*', 'street'], it.shoots), T('Film', ['_film_id', 'title', 'year'], it.films)]),
          SQL(['SELECT ...', 'FROM Shoot', 'JOIN Film ON Shoot.film_id = Film.film_id', "WHERE Shoot.street = '" + it.street + "';"], 'Only line 1 changes'),
          TABLE(['list', 'line 1'], names.map(function (x, i) { return [ABC[i], mono(FIRST[x][0])]; }))
        ],
        parts: [
          part('How many rows does each list have?', names.map(function (x, i) { return [num('list ' + ABC[i], lists[i].length, wrong[x].map(function (w) { return [w[0], 'List ' + ABC[i] + ': ' + w[1]]; }))]; }),
            { show: [TABLE(ABC.map(function (x) { return 'list ' + x; }), range(0, k).map(function (i) { return lists.map(function (l) { return l[i] === undefined ? '' : l[i]; }); }).filter(function (x) { return x.join(''); }), 'What comes out')] }),
          part('The town thanks each film that was made in this street with one letter. Somebody writes a letter for each row of list ' + X + '. How many letters is that?', [[pick('the letters', LETTERS, LETTERS[end], others(LETTERS, LETTERS[end]).map(function (o) { return [o, say[names[which]][LETTERS.indexOf(o)]]; }))]],
            { why: 'They are ' + K.many(f, 'film', 'films') + ', and list ' + X + ' has ' + K.many(lists[which].length, 'row', 'rows') + '.' })
        ]
      };
    }
  });

  // ---------- question 5: OR and AND in one line ----------
  var DAYS = { Mon: 'Monday', Tue: 'Tuesday', Wed: 'Wednesday', Thu: 'Thursday', Fri: 'Friday', Sat: 'Saturday', Sun: 'Sunday' }, LEVELS = ['easy', 'middle', 'hard'];
  var BRACKETS = ['yes, round the two with OR', 'yes, round the two with AND', 'no'];
  kind('A3.3.2', {
    id: 'brackets', q: 5, land: 2, form: 'Why like that?', tag: 'OR and AND in one line', keeps: 'one table', list: range(0, 60),
    make: function (r, item) {
      var shape = item % 4, fine = item % 5 === 4;                 // fine: the line does what the person wants, without brackets
      var it = until(function () {
        var week = Object.keys(DAYS), three = r.sample(week, 3), hours = r.sample(range(9, 18), 3), no = r.int(1, 40), n = r.int(7, 8);
        var rows = range(0, n).map(function () { no += 1; return [no, r.pick(three), r.pick(hours), r.pick(LEVELS)]; });
        if (week.indexOf(three[0]) > week.indexOf(three[1])) three = [three[1], three[0], three[2]];
        var d1 = three[0], d2 = three[1], h1 = Math.min(hours[0], hours[1]), h2 = Math.max(hours[0], hours[1]), level = r.pick(['easy', 'hard']);
        var day = function (d) { return function (x) { return x[1] === d; }; }, at = function (h) { return function (x) { return x[2] === h; }; }, lev = function (x) { return x[3] === level; };
        // alone: the condition beside the OR. pair: the two that AND joins, and the first of them belongs to the OR as well
        var c = [{ alone: day(d1), or: day(d2), and: lev }, { alone: day(d2), or: day(d1), and: lev }, { alone: at(h2), or: at(h1), and: day(d1) }, { alone: at(h1), or: at(h2), and: day(d1) }][shape];
        var out = rows.filter(function (x) { return c.alone(x) || (c.or(x) && c.and(x)); }), firstOr = rows.filter(function (x) { return (c.alone(x) || c.or(x)) && c.and(x); }), any = rows.filter(function (x) { return c.alone(x) || c.or(x) || c.and(x); }), both = rows.filter(function (x) { return c.or(x) && c.and(x); });
        if (out.length < 2 || out.length > 5 || firstOr.length < 1 || firstOr.length > 4 || !both.length || any.length === out.length || any.length === n || out.length === firstOr.length && same(out, firstOr) || both.length === firstOr.length) return null;
        return { rows: rows, d1: d1, d2: d2, h1: h1, h2: h2, level: level, out: col(out, 0), firstOr: col(firstOr, 0), any: col(any, 0), both: col(both, 0) };
      });
      var D1 = DAYS[it.d1], D2 = DAYS[it.d2], h1 = it.h1, h2 = it.h2, L = it.level, an = L === 'easy' ? 'an easy' : 'a hard', isL = "level = '" + L + "'", is1 = "day = '" + it.d1 + "'", is2 = "day = '" + it.d2 + "'";
      var where = [is1 + ' OR ' + is2 + ' AND ' + isL, isL + ' AND ' + is1 + ' OR ' + is2, is1 + ' AND hour = ' + h1 + ' OR hour = ' + h2, 'hour = ' + h1 + ' OR hour = ' + h2 + ' AND ' + is1][shape];
      var wish = fine ? ['On ' + D1 + ' every lesson is fine. On ' + D2 + ' I want ' + an + ' one.', 'On ' + D1 + ' I want ' + an + ' lesson. On ' + D2 + ' every lesson is fine.', 'At ' + h1 + ' I can only come on ' + D1 + '. At ' + h2 + ' I can come on every day.', 'At ' + h1 + ' I can come on every day. At ' + h2 + ' I can only come on ' + D1 + '.'][shape]
        : shape < 2 ? 'I want ' + an + ' lesson, on ' + D1 + ' or on ' + D2 + '.' : 'I can only come on ' + D1 + ', at ' + h1 + ' or at ' + h2 + '.';
      var said = ['every lesson on ' + D1 + ', and the ' + L + ' ones on ' + D2, 'the ' + L + ' lessons on ' + D1 + ', and every one on ' + D2, 'the lessons on ' + D1 + ' at ' + h1 + ', and every one at ' + h2, 'every lesson at ' + h1 + ', and the ones on ' + D1 + ' at ' + h2][shape];
      var wanted = shape < 2 ? 'the ' + L + ' lessons on ' + D1 + ' and on ' + D2 : 'the lessons on ' + D1 + ' at ' + h1 + ' and at ' + h2, all = shape < 2 ? 'all ' + L + ' lessons, and every one on ' + D1 + ' or ' + D2 : 'all lessons on ' + D1 + ', and every one at ' + h1 + ' or ' + h2;
      var FIRSTLY = 'Which one does the database work out first, the OR or the AND?', want = fine ? it.out : it.firstOr, need = fine ? BRACKETS[2] : BRACKETS[0];
      return {
        spec: { lessons: it.rows, where: where, wish: wish, shape: shape, fine: fine, one: it.d1, two: it.d2, early: h1, late: h2, level: L },
        stem: [
          P('A skate park gives lessons. Somebody writes: “' + wish + '” The park types this query.'),
          DB([T('Lesson', ['_lesson_no', 'day', 'hour', 'level'], it.rows)]),
          SQL(['SELECT lesson_no, day, hour, level', 'FROM Lesson', 'WHERE ' + where + ';'])
        ],
        parts: [
          part('Which lessons come out? Write their numbers, in any order.', [[bag('lessons', it.out, [[it.firstOr, FIRSTLY], [it.any, 'Is each of the three conditions enough by itself? Two of them belong together.'], [it.both, 'What about the other side of the OR?']])]],
            { show: [TABLE(['lesson_no', 'day', 'hour', 'level'], it.rows.filter(function (x) { return has(it.out, x[0]); }).map(function (x) { return x.map(String); }), 'What comes out')] }),
          part('What does the database look for?', [[pick('it looks for', r.shuffle([said, wanted, all]), said, [[wanted, FIRSTLY], [all, 'Two of the three conditions belong together. Which two?']])]]),
          part('Which lessons does this person want?', [[bag('lessons', want, [[fine ? it.firstOr : it.out, fine ? 'Take the two sentences of the wish one by one.' : 'These came out already. Does the wish fit each of them?'], [it.both, 'The wish names two ' + (shape < 2 ? 'days' : 'hours') + '. Have you looked at both?'], [it.any, 'Must a lesson meet one of these conditions, or more?']])]]),
          part('Does line 3 need brackets, so that this person gets the right list?', [[pick('brackets', BRACKETS, need, others(BRACKETS, need).map(function (o) { return [o, o === BRACKETS[1] ? 'These two go together already. What would the brackets change?' : 'Compare your two lists of lessons.']; }))]],
            { why: fine ? 'AND goes first, and here that is what the person means.' : 'With the brackets the OR is worked out first, and the other condition counts for both of its sides.' })
        ]
      };
    }
  });

  // ---------- queries on two tables, as text and by hand: for questions 7 and 8 ----------
  // db: { name, tables: [child, parent], cols, rows, on }. The second column of the child points to the first of the parent.
  // q: { db, show, once, where: [[sql, test]], any (OR in place of AND), open (no ON), heap, having: [sql, test], order, down }
  function text(q) {
    var on = q.open ? '' : ' ON ' + q.db.on, w = (q.where || []).map(function (c, i) { return (i ? (q.any ? 'OR ' : 'AND ') : 'WHERE ') + c[0]; });
    var l = ['SELECT ' + (q.once ? 'DISTINCT ' : '') + q.show.join(', '), 'FROM ' + q.db.tables[0], 'JOIN ' + q.db.tables[1] + on].concat(w, q.heap ? ['GROUP BY ' + q.heap] : [], q.having ? ['HAVING ' + q.having[0]] : [], q.order ? ['ORDER BY ' + q.order + (q.down ? ' DESC' : '')] : []);
    l[l.length - 1] += ';';
    return l;
  }
  function byHand(q) {
    var d = q.db, out = [], heaps = {};
    d.rows[0].forEach(function (c) { d.rows[1].forEach(function (p) {
      if (!q.open && c[1] !== p[0]) return;
      var x = {}, tests = q.where || [];
      d.cols[0].forEach(function (n, i) { x[d.tables[0] + '.' + n] = c[i]; }); d.cols[1].forEach(function (n, i) { x[d.tables[1] + '.' + n] = p[i]; });
      if (tests.length && !(q.any ? tests.some(function (t) { return t[1](x); }) : tests.every(function (t) { return t[1](x); }))) return;
      if (q.heap) { heaps[x[q.heap]] = (heaps[x[q.heap]] || 0) + 1; return; }
      var row = q.show.map(function (n) { return x[n]; });
      if (!q.once || !out.some(function (o) { return same(o, row); })) out.push(row);
    }); });
    if (q.heap) out = Object.keys(heaps).filter(function (h) { return !q.having || q.having[1](heaps[h]); }).map(function (h) { return [h, heaps[h]]; });
    var at = q.order ? q.show.indexOf(q.order) : -1;
    if (at >= 0) out.sort(function (a, b) { return (a[at] < b[at] ? -1 : a[at] > b[at] ? 1 : 0) * (q.down ? -1 : 1); });
    return out;
  }
  function but(q, change) { var out = {}, key; for (key in q) out[key] = q[key]; for (key in change) out[key] = change[key]; return out; }
  // wrong queries for the page. list: [q or a text, hint, code]. Without a code it is worked out from the rows in the question
  function wrongOnes(q, list) {
    var right = byHand(q), seen = [];
    return list.filter(Boolean).map(function (b) {
      if (typeof b[0] === 'string') return [b[0], b[2]].concat(b[1] ? [b[1]] : []);
      var got = byHand(b[0]), key = JSON.stringify(q.order ? got : got.map(String).sort()), code = codeOf(right, got);
      if (code === 'second' && q.order && !same(got, right)) code = 'order';
      var out = [text(b[0]).join('\n'), code];
      if (b[1] && !has(seen, key)) { out.push(b[1]); seen.push(key); }
      return out;
    });
  }
  function colIs(name, v) { return [name + ' = ' + (typeof v === 'string' ? "'" + v + "'" : v), function (x) { return x[name] === v; }]; }
  function colNot(name, v) { return [name + " <> '" + v + "'", function (x) { return x[name] !== v; }]; }
  function colSign(name, s, v) { return [name + ' ' + s + ' ' + v, function (x) { return SIGNS[s](x[name], v); }]; }
  function colFrom(name, a, b) { var q = typeof a === 'string' ? "'" : ''; return [name + ' BETWEEN ' + q + a + q + ' AND ' + q + b + q, function (x) { return x[name] >= a && x[name] <= b; }]; }
  function colInside(name, a, b) { var q = typeof a === 'string' ? "'" : ''; return [name + ' > ' + q + a + q + ' AND ' + name + ' < ' + q + b + q, function (x) { return x[name] > a && x[name] < b; }]; }

  // ---------- question 7: which rows count, which heaps stay (typed SQL on code/foghorns.json and code/chargers.json) ----------
  var HORN = { name: 'foghorns', tables: ['Foghorn', 'Station'], on: 'Foghorn.station_id = Station.station_id', cols: [['horn_no', 'station_id', 'built', 'state'], ['station_id', 'coast']],
    rows: [[[1, 1, 1908, 'sold'], [2, 1, 1930, 'works'], [3, 2, 1920, 'broken'], [4, 3, 1949, 'works'], [5, 4, 1926, 'works'], [6, 5, 1950, 'broken'], [7, 2, 1961, 'works'], [8, 6, 1930, 'sold'], [9, 3, 1950, 'works'], [10, 3, 1912, 'broken'], [11, 4, 1949, 'sold'], [12, 6, 1955, 'works']],
      [[1, 'north'], [2, 'east'], [3, 'north'], [4, 'south'], [5, 'west'], [6, 'east']]] };
  var POINT = { name: 'chargers', tables: ['Charger', 'Carpark'], on: 'Charger.park_no = Carpark.park_no', cols: [['charger_no', 'park_no', 'kw', 'state'], ['park_no', 'district']],
    rows: [[[1, 1, 22, 'free'], [2, 1, 50, 'broken'], [3, 2, 7, 'free'], [4, 2, 50, 'taken'], [5, 3, 22, 'broken'], [6, 4, 150, 'taken'], [7, 4, 50, 'free'], [8, 5, 7, 'taken'], [9, 5, 22, 'taken'], [10, 6, 50, 'free'], [11, 6, 7, 'free'], [12, 2, 22, 'broken']],
      [[1, 'Centre'], [2, 'Harbour'], [3, 'Hill'], [4, 'Centre'], [5, 'Mill'], [6, 'Hill']]] };
  var HS = 'Foghorn can work, be broken or be sold. Which of them does your line let in?', CS = 'A charger can be free, taken or broken. Which of them does your line let in?';
  var HEAPS = [
    { db: HORN, scene: 'Old foghorns stand at stations along four coasts. Some still work, some are broken and some have been sold.', heap: 'Station.coast', names: ['north', 'east', 'south', 'west'], called: function (n) { return 'the ' + n + ' coast'; }, one: 'foghorn', places: 'coasts', place: 'coast', home: 'stations',
      over: [['>', 1], ['>', 2], ['>', 4], ['>=', 2], ['>=', 4], ['>=', 5], ['<', 2], ['<', 4], ['<', 5]],
      ask: [ // what counts: in words, the condition, a near one with its hint, and the code of a HAVING with this condition where it is not "extra"
        ['that still work', colIs('Foghorn.state', 'works'), colNot('Foghorn.state', 'sold'), 'A f' + HS.slice(1)],
        ['that are broken', colIs('Foghorn.state', 'broken'), colNot('Foghorn.state', 'works'), 'A f' + HS.slice(1)],
        ['that have been sold', colIs('Foghorn.state', 'sold'), colNot('Foghorn.state', 'works'), 'A f' + HS.slice(1)],
        ['that have not been sold', colNot('Foghorn.state', 'sold'), colIs('Foghorn.state', 'works'), 'A f' + HS.slice(1)],
        ['that were built before 1930', colSign('Foghorn.built', '<', 1930), colSign('Foghorn.built', '<=', 1930), 'What does your line say about a foghorn from 1930 itself?'],
        ['that were built in 1950 or later', colSign('Foghorn.built', '>=', 1950), colSign('Foghorn.built', '>', 1950), 'What does your line say about a foghorn from 1950 itself?', 'missing'],
        ['that were built from 1920 to 1949', colFrom('Foghorn.built', 1920, 1949), colInside('Foghorn.built', 1920, 1949), 'Do 1920 and 1949 themselves belong to these years?']] },
    { db: POINT, scene: 'In the car parks of a city, electric cars are charged. The power of each charger is given in kW.', heap: 'Carpark.district', names: ['Centre', 'Harbour', 'Hill', 'Mill'], called: function (n) { return n; }, one: 'charger', places: 'districts', place: 'district', home: 'car parks',
      over: [['>', 2], ['>', 3], ['>=', 3], ['>=', 4], ['<', 3], ['<', 4]],
      ask: [
        ['that are free', colIs('Charger.state', 'free'), colNot('Charger.state', 'broken'), CS], ['that are broken', colIs('Charger.state', 'broken'), colNot('Charger.state', 'free'), CS],
        ['that are taken', colIs('Charger.state', 'taken'), colNot('Charger.state', 'free'), CS, 'missing'], ['that are not broken', colNot('Charger.state', 'broken'), colIs('Charger.state', 'free'), CS],
        ['with 50 kW or more', colSign('Charger.kw', '>=', 50), colSign('Charger.kw', '>', 50), 'What does your line say about a charger of just 50 kW?', 'missing'],
        ['with less than 50 kW', colSign('Charger.kw', '<', 50), colSign('Charger.kw', '<=', 50), 'What does your line say about a charger of just 50 kW?'],
        ['with 22 to 50 kW', colFrom('Charger.kw', 22, 50), colInside('Charger.kw', 22, 50), 'Do chargers of 22 kW and of 50 kW belong to these?']] }
  ];
  var OVER = { '>': 'more than', '>=': 'at least', '<': 'fewer than' }, NUMBERS = ['no row', '0', '1', '2', '3', '4', '5'];
  function having(s, n) { return ['COUNT(*) ' + s + ' ' + n, function (c) { return SIGNS[s](c, n); }]; }
  // thirty cases for each table: [what counts, sign, limit, whether the last query has to pick rows and heaps]. In every third one it has to
  HEAPS.forEach(function (h) {
    var base = { db: h.db, show: [h.heap, 'COUNT(*)'], heap: h.heap }, both = [], one = range(0, 20).map(function (i) { var o = h.over[(i + Math.floor(i / 7)) % h.over.length]; return [i % 7, o[0], o[1], false]; });
    h.ask.forEach(function (a, i) { // limits that one of these heaps meets exactly, and that leave some heaps and not all
      var some = byHand(but(base, { where: [a[1]] }));
      // "fewer than" only where every heap has a row: nobody can see a heap with nothing in it
      ['>', '>=', '<'].slice(0, some.length < h.names.length ? 2 : 3).forEach(function (s) { uniq(col(some, 1)).forEach(function (n) { var stay = some.filter(function (x) { return SIGNS[s](x[1], n); }).length; if (stay && stay < some.length) both.push([i, s, n, true]); }); });
    });
    h.cases = range(0, 30).map(function (i) { return i % 3 === 2 ? both[Math.floor((i - 2) / 3 * both.length / 10)] : one[i - Math.floor((i + 1) / 3)]; });
  });
  kind('A3.3.2', {
    id: 'heaps', q: 7, land: 2, form: 'Zhng it', tag: 'which rows count, which heaps stay', keeps: 'heaps by one column', list: range(0, 60),
    make: function (r, item) {
      var h = HEAPS[item % 2], c = h.cases[Math.floor(item / 2)], ask = h.ask[c[0]], two = c[3], o = [c[1], c[2]];
      var base = { db: h.db, show: [h.heap, 'COUNT(*)'], heap: h.heap }, some = but(base, { where: [ask[1]] }), of = two ? some : base, counts = {};
      byHand(some).forEach(function (x) { counts[x[0]] = x[1]; });
      var flip = { '>': '>=', '>=': '>', '<': '<=' }[o[0]], last = but(of, { having: having(o[0], o[1]) }), stay = col(byHand(last), 0);
      var whole = text(base), things = h.one + 's', just = K.many(o[1], h.one, things), Place = function (n) { return n.charAt(0).toUpperCase() + n.slice(1); };
      var heapBox = function (n) {
        var right = counts[n] === undefined ? 'no row' : String(counts[n]);
        return pick(n, NUMBERS, right, others(NUMBERS, right).map(function (x) { return [x, Place(n) + ': ' + (right === 'no row' ? 'a heap starts with its first row. Which row is that here?' : x === 'no row' || x === '0' ? 'find the ' + h.home + ' there, and then their ' + things + '.' : 'which of the ' + things + ' there fit?')]; }));
      };
      var values = col(byHand(last), 0).map(function (n) { return h.heap + " = '" + n + "'"; });
      var typed = but(of, { where: (of.where || []).concat([[values.length > 1 && two ? '(' + values.join(' OR ') + ')' : values.join(' OR '), function (x) { return has(stay, x[h.heap]); }]]) });
      var wrongWhere = [whole.slice(0, 3).join('\n'), 'WHERE ' + (two ? ask[1][0] + '\nAND ' : '') + 'COUNT(*) ' + o[0] + ' ' + o[1], whole[3]].join('\n');
      return {
        spec: { db: h.db.name, shown: h.db.rows, only: c[0], sign: o[0], limit: o[1], both: two },
        stem: [
          P(h.scene),
          DB([T(h.db.tables[0], ['_' + h.db.cols[0][0], h.db.cols[0][1] + '*'].concat(h.db.cols[0].slice(2)), h.db.rows[0]), T(h.db.tables[1], ['_' + h.db.cols[1][0], h.db.cols[1][1]], h.db.rows[1])]),
          SQL(whole, 'How many ' + things + ' are there?')
        ],
        parts: [
          part('The query is to count only the ' + things + ' ' + ask[0] + '. Before you type: what will stand beside each ' + h.place + ' then?', [[heapBox(h.names[0]), heapBox(h.names[1])], [heapBox(h.names[2]), heapBox(h.names[3])]],
            { show: [TABLE([h.place, 'COUNT(*)'], byHand(some).map(function (x) { return x.map(String); }), 'What comes out')] }),
          part('Now change the query so that it does this.', [[K.SQL('your SQL', text(some), { db: h.db.name, start: whole, bad: wrongOnes(some, [
            [base, 'Every ' + h.one + ' is still counted. Which line picks single rows?'],
            [but(base, { where: [ask[2]] }), ask[3]],
            ask[1][0].indexOf('BETWEEN') > 0 ? [but(base, { any: true, where: [[ask[1][0].replace(/ BETWEEN (\d+) AND (\d+)/, ' >= $1 OR ' + ask[1][0].split(' ')[0] + ' <= $2'), function () { return true; }]] }), null] : null,
            [whole.join('\n').replace(';', '') + '\nHAVING ' + ask[1][0] + ';', 'That line looks at a whole heap. What looks at single rows, before there are heaps?', ask[4] || 'extra'],     // SQLite takes one row of each heap to look at, always the same one
            [whole.join('\n').replace(';', '') + '\nWHERE ' + ask[1][0] + ';', null, 'error']
          ]) })]]),
          part('For the next list, count ' + (two ? 'only the ' + things + ' ' + ask[0] : 'all the ' + things) + ', and show just the ' + h.places + ' with ' + OVER[o[0]] + ' ' + o[1] + ' of them.',
            [[K.SQL('your SQL', text(last), { db: h.db.name, start: whole, bad: wrongOnes(last, [
              two ? [base, 'All ' + things + ' are counted, and every ' + h.place + ' is there. Two things have to change.'] : [base, 'Every ' + h.place + ' is still there. Which line looks at a heap after it has been counted?'],
              two ? [some, 'Every ' + h.place + ' with such a ' + h.one + ' is there. Which line looks at a heap after it has been counted?'] : null,
              two ? [but(base, { having: last.having }), 'Which ' + things + ' has your query counted?'] : null,
              [but(last, { having: having(flip, o[1]) }), 'What does your line say about a ' + h.place + ' with just ' + just + '?'],
              [typed, 'And if other ' + things + ' are added to the table tomorrow?'],
              [wrongWhere, null, 'error']
            ]) })]], { why: 'WHERE looks at single rows, before there are heaps. HAVING looks at the heaps, after they have been counted.' })
        ]
      };
    }
  });

  // ---------- question 8: from a letter to a query (typed SQL on code/buses.json and code/pianos.json) ----------
  var BUS = { name: 'buses', tables: ['Trip', 'Bus'], on: 'Trip.bus_no = Bus.bus_no', cols: [['trip_no', 'bus_no', 'day', 'line'], ['bus_no', 'kind', 'garage']],
    rows: [[[1, 21, '2027-05-01', 5], [2, 33, '2027-05-02', 7], [3, 15, '2027-05-03', 5], [4, 30, '2027-05-03', 7], [5, 12, '2027-05-04', 9], [6, 33, '2027-05-04', 5], [7, 30, '2027-05-05', 9], [8, 24, '2027-05-05', 7], [9, 21, '2027-05-06', 5], [10, 12, '2027-05-06', 7], [11, 15, '2027-05-07', 9], [12, 24, '2027-05-02', 5]],
      [[12, 'double', 'Old Port'], [15, 'single', 'Mill Road'], [21, 'double', 'West Gate'], [24, 'single', 'Old Port'], [30, 'double', 'Mill Road'], [33, 'double', 'West Gate']]] };
  var TUNE = { name: 'pianos', tables: ['Tuning', 'Piano'], on: 'Tuning.piano_no = Piano.piano_no', cols: [['tuning_no', 'piano_no', 'day', 'minutes'], ['piano_no', 'town', 'place']],
    rows: [[[1, 3, '2027-05-02', 60], [2, 1, '2027-05-03', 90], [3, 2, '2027-05-03', 45], [4, 6, '2027-05-04', 120], [5, 5, '2027-05-05', 75], [6, 1, '2027-05-05', 30], [7, 4, '2027-05-06', 90], [8, 7, '2027-05-06', 60], [9, 3, '2027-05-04', 45], [10, 2, '2027-05-07', 75]],
      [[1, 'Elm Hill', 'station'], [2, 'Cold Spring', 'library'], [3, 'Dry Creek', 'park'], [4, 'Abbey Bay', 'library'], [5, 'Abbey Bay', 'station'], [6, 'Cold Spring', 'park'], [7, 'Birch End', 'station']]] };
  var LOST = ['umbrella', 'hat', 'scarf', 'book', 'lunch box', 'trumpet', 'jacket', 'camera'];
  // what a letter asks for: the columns, whether each stands there once, the order
  var WANT = {
    buses: { numbers: { show: ['Bus.bus_no'], once: true, order: 'Bus.bus_no' }, garages: { show: ['Bus.garage'], once: true, order: 'Bus.garage' }, trips: { show: ['Trip.trip_no', 'Bus.garage'], order: 'Trip.trip_no', down: true } },
    pianos: { numbers: { show: ['Piano.piano_no'], once: true, order: 'Piano.piano_no' }, towns: { show: ['Piano.town'], once: true, order: 'Piano.town' }, trips: { show: ['Tuning.tuning_no', 'Piano.town'], order: 'Tuning.tuning_no', down: true } }
  };
  // the other condition: [name, in words, the condition, near ones with a hint, what the letter says it about]
  var ONCE_TWO = 'Can one piano stand in two places at once?', LOOSE = 'To which places do the days belong in your line? Think of OR and AND.';
  var ALSO = {
    buses: [['double', 'with two decks', colIs('Bus.kind', 'double')], ['single', 'with one deck', colIs('Bus.kind', 'single')], ['line5', 'of line 5', colIs('Trip.line', 5)], ['line7', 'of line 7', colIs('Trip.line', 7)], ['line9', 'of line 9', colIs('Trip.line', 9)]],
    pianos: [
      ['station', 'at stations', colIs('Piano.place', 'station')], ['library', 'in libraries', colIs('Piano.place', 'library')], ['park', 'in parks', colIs('Piano.place', 'park')],
      ['inside', 'at stations and in parks', ["(Piano.place = 'station' OR Piano.place = 'park')", function (x) { return x['Piano.place'] !== 'library'; }], [["Piano.place = 'station' AND Piano.place = 'park'", function () { return false; }], ONCE_TWO]],
      ['over60', 'that took more than 60 minutes', colSign('Tuning.minutes', '>', 60), [colSign('Tuning.minutes', '>=', 60), 'What does your line say about a tuning of just 60 minutes?']],
      ['from75', 'that took 75 minutes or more', colSign('Tuning.minutes', '>=', 75), [colSign('Tuning.minutes', '>', 75), 'What does your line say about a tuning of just 75 minutes?']],
      ['to60', 'that took 60 minutes or less', colSign('Tuning.minutes', '<=', 60), [colSign('Tuning.minutes', '<', 60), 'What does your line say about a tuning of just 60 minutes?']]]
  };
  function dayNo(d) { return '2027-05-0' + d; }
  function queryOf(c) { // c: [name of the database, what, the other condition, first day, last day]
    var q = but(WANT[c[0]][c[1]], { db: c[0] === 'buses' ? BUS : TUNE }), also = ALSO[c[0]][c[2]];
    q.where = [also[2], colFrom(q.db.tables[0] + '.day', dayNo(c[3]), dayNo(c[4]))];
    return q;
  }
  var LETTER = (function () { // every letter with two to four lines in its answer, to which both the days and the other condition matter
    return ['buses', 'pianos'].map(function (db) {
      var all = [];
      Object.keys(WANT[db]).forEach(function (what) { ALSO[db].forEach(function (also, i) {
        if (what === 'numbers' && !/^(double|single|station|library|park|inside)$/.test(also[0])) return;      // one table would be enough
        for (var a = 1; a < 6; a++) for (var b = a + 2; b < Math.min(a + 6, 8); b++) {
          var q = queryOf([db, what, i, a, b]), n = byHand(q).length;
          if (n < 2 || n > 4 || byHand(but(q, { where: [q.where[0]] })).length === n || byHand(but(q, { where: [q.where[1]] })).length === n) continue;
          if (byHand(but(q, { where: [q.where[0], colInside(q.db.tables[0] + '.day', dayNo(a), dayNo(b))] })).length === n) continue;
          all.push([db, what, i, a, b]);
        }
      }); });
      // thirty of them: how many for each thing that a letter asks for, spread over the thirty
      var by = Object.keys(WANT[db]).map(function (what, i) { var l = all.filter(function (c) { return c[1] === what; }), n = (db === 'buses' ? [4, 11, 15] : [10, 10, 10])[i]; return range(0, n).map(function (k) { return [(k + 0.5) / n, l[Math.floor(k * l.length / n)]]; }); });
      return by[0].concat(by[1], by[2]).sort(function (a, b) { return a[0] - b[0]; }).map(function (x) { return x[1]; });
    });
  })();
  kind('A3.3.2', {
    id: 'letter', q: 8, land: 3, form: 'Translate', tag: 'from a letter to a query', keeps: 'two tables and one JOIN', list: range(0, 60),
    make: function (r, item) {
      var c = LETTER[item % 2][Math.floor(item / 2)], q = queryOf(c), d = q.db, bus = d === BUS, also = ALSO[c[0]][c[2]], a = c[3], b = c[4], what = c[1], child = d.tables[0];
      var rows = byHand(q), day = child + '.day', one = bus ? 'trip' : 'tuning', days = 'from ' + a + ' to ' + b + ' May 2027';
      var place = !bus && c[2] < 4, thing = LOST[Math.floor(item / 2) % LOST.length];
      var END = { numbers: 'Please write each number once, the lowest first.', garages: 'Please write each garage once, by the alphabet.', towns: 'Please write each town once, by the alphabet.', trips: 'Please begin with the highest number.' }[what];
      var letter = bus ? 'I left my ' + thing + ' in a night bus ' + also[1] + ', on one of the days ' + days + '. ' + { numbers: 'Which buses can it have been?', garages: 'In which garages must I ask?', trips: 'Which trips can it have been, and from which garage did each bus come?' }[what]
        : 'My tuning fork was wrong on all the days ' + days + '. I only ask about the ' + (place ? 'pianos ' + also[1] + '. ' + { numbers: 'Which of them did I tune on these days?', towns: 'In which towns did I tune one of them on these days?', trips: 'Which tunings of them were on these days, and in which town was each?' }[what]
          : 'tunings ' + also[1] + '. ' + { towns: 'In which towns was one of them on these days?', trips: 'Which of them were on these days, and in which town was each?' }[what]);
      // two rows of the child table to try by hand: one that fits and lies at an end of the days, and one that fails one of the two conditions, or both that fit
      var full = but(q, { show: d.cols[0].map(function (n) { return child + '.' + n; }), once: false, order: null }), fits = byHand(full), ends = fits.filter(function (x) { return x[2] === dayNo(a) || x[2] === dayNo(b); });
      var near = byHand(but(full, { where: [q.where[0]] })).concat(byHand(but(full, { where: [q.where[1]] }))).filter(function (x) { return !has(col(fits, 0), x[0]); });
      var yes = r.pick(ends), other = item % 3 === 2 && fits.length > 1 ? r.pick(fits.filter(function (x) { return x !== yes; })) : r.pick(near), tries = low([yes[0], other[0]]);
      var fitBox = function (no) { var ok = has(col(fits, 0), no); return pick(one + ' ' + no, ['it fits', 'it does not'], ok ? 'it fits' : 'it does not', [[ok ? 'it does not' : 'it fits', one.charAt(0).toUpperCase() + one.slice(1) + ' ' + no + ': ' + (!ok ? 'the letter names two conditions. Look at both.' : has(col(ends, 0), no) ? 'do the first and the last day belong to the days of the letter?' : 'which condition of the letter does it not meet?')]]); };
      var inside = colInside(day, dayNo(a), dayNo(b)), first = what === 'numbers' ? 'numbers' : what === 'trips' ? one + ' numbers' : what;
      var list = typeof rows[0][0] === 'number' ? [[seq(first, col(rows, 0), [[col(rows, 0).reverse(), 'These are the right ones. Which should stand at the top?'], [col(byHand(but(q, { where: [q.where[0], inside] })), 0), 'Do the first and the last day belong to the days of the letter?'], [col(byHand(but(q, { where: [q.where[1]] })), 0), 'Look at the other condition in the letter too, and not only at the days.'], q.once ? [col(byHand(but(q, { once: false })), 0), 'How often does the letter want each number?'] : null].filter(Boolean))]]
        : (function () {
          var names = uniq(col(d.rows[1], d.cols[1].indexOf(what === 'garages' ? 'garage' : 'town'))).sort(), n = rows.length, head = rows[0][0], tail = rows[n - 1][0], top = function (w, right, hint) { return pick(w, names, right, others(names, right).map(function (x) { return [x, w.charAt(0).toUpperCase() + w.slice(1) + ': ' + hint]; })); };
          return [[num('lines', n, [[fits.length, 'The lines: how often does the letter want each name?'], [names.length, 'The lines: which of them have a ' + one + ' that fits?'], [n - 1, 'The lines: do the first and the last day belong to the days of the letter?']]), top('first', head, 'which of your names comes first by the alphabet?'), top('last', tail, 'which of your names comes last by the alphabet?')]];
        })();
      var loose = also[0] === 'inside' ? [but(q, { any: true, where: [["Piano.place = 'station'", function (x) { return x['Piano.place'] === 'station'; }], ["Piano.place = 'park' AND " + q.where[1][0], function (x) { return x['Piano.place'] === 'park' && q.where[1][1](x); }]] }), LOOSE] : null;
      return {
        spec: { db: d.name, shown: d.rows, want: what, also: also[0], from: a, to: b, tries: tries },
        stem: [
          P(bus ? 'Many things are left behind in night buses. A double bus has two decks, and a single bus has one.' : 'Some towns have pianos that everybody may play. One person tunes them all.'),
          DB([T(child, ['_' + d.cols[0][0], d.cols[0][1] + '*'].concat(d.cols[0].slice(2)), d.rows[0]), T(d.tables[1], ['_' + d.cols[1][0]].concat(d.cols[1].slice(1)), d.rows[1])]),
          P('This letter comes: “' + letter + ' ' + END + '”')
        ],
        parts: [
          part('Try two rows first. Do ' + one + 's ' + tries[0] + ' and ' + tries[1] + ' fit the letter?', [tries.map(fitBox)]),
          part(first === 'garages' || first === 'towns' ? 'How many lines must the list have, and which names stand first and last?' : 'Which ' + first + ' must come out? Write them from top to bottom.', list),
          part('Write the query for this letter.', [[K.SQL('your SQL', text(q), { db: d.name, order: [0], bad: wrongOnes(q, [
            q.once ? [but(q, { once: false }), 'How often does the letter want each ' + (what === 'numbers' ? 'number' : 'name') + '?'] : null,
            [but(q, { where: [q.where[0], inside] }), 'Do the first and the last day belong to the days of the letter?'],
            [but(q, { open: true }), 'Every ' + one + ' stands beside every ' + d.tables[1].toLowerCase() + ' now. What tells the database which rows belong together?'],
            [but(q, { where: [q.where[1]] }), 'Read the letter again. What does it say besides the days?'],
            [but(q, { where: [q.where[0]] }), 'Read the letter again. Which days does it name?'],
            loose,
            [but(q, { any: true }), 'Must a ' + one + ' meet one of your two conditions, or both?'],
            also[3] ? [but(q, { where: [also[3][0], q.where[1]] }), also[3][1]] : null,
            [but(q, { down: !q.down }), 'These are the right rows. Which of them should stand at the top?'],
            [but(q, { order: null }), null]
          ]) })]], { show: [TABLE(q.show.map(function (x) { return x.split('.')[1]; }), rows.map(function (x) { return x.map(String); }), 'What comes out')] })
        ]
      };
    }
  });
});
