/* The fresh questions of unit A3.2.3, data types. Only the page of this unit loads this script: see "Fresh questions" in site/README.md.
   This unit prints no program. tools/fresh/a3_0203.py answers each question again: with code/column_types.py, the model that the unit's pages
   were made from, with a query on real rows, with Python's own calendar, and with a clock that ticks minute by minute.
   What MySQL 8.0 does with these values was asked of a real MySQL. The nights on which the clocks went back are real ones. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, seq = K.seq, P = K.P, TABLE = K.TABLE, range = K.range, nf = K.nf, many = K.many;
  K.listings('A3.2.3', {}, {});

  function until(f) { var tries = 0, x; do { x = f(); tries += 1; if (tries > 60000) throw new Error('no question after 60,000 tries'); } while (!x); return x; }
  function others(all, right) { return all.filter(function (x) { return x !== right; }); }
  function has(a, x) { return a.indexOf(x) >= 0; }
  function uniq(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }); }
  function total(a) { return a.reduce(function (x, y) { return x + y; }, 0); }
  function and(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function mono(t) { return '`' + t + '`'; }
  function two(n) { return (n < 10 ? '0' : '') + n; }
  function letter(i) { return 'ABCDEF'.charAt(i); }
  function setOf(label, right, wrong) { var f = seq(label, right, wrong.map(function (w) { return [w[0].slice().sort(), w[1]]; })); f.set = true; return f; }   // a row whose order does not count
  function subsets(all) { return range(0, 1 << all.length).map(function (m) { return all.filter(function (x, i) { return m >> i & 1; }); }); }

  // ---------- question 1: how much room two columns of texts take ----------
  var SHAPES = ['orzo', 'ziti', 'penne', 'rotini', 'trofie', 'fusilli', 'lasagne', 'ravioli', 'gnocchi', 'farfalle', 'rigatoni', 'linguine', 'macaroni', 'bucatini', 'ditalini', 'spaghetti', 'cavatappi',
    'capellini', 'cannelloni', 'conchiglie', 'vermicelli', 'tortellini', 'tagliatelle', 'pappardelle', 'orecchiette'];
  // which type takes fewer places, for the names and for the codes: C for CHAR, V for VARCHAR, S when both take the same
  var ROOM = ['VC', 'VV', 'VC', 'CC', 'VS', 'VC', 'CV', 'VC', 'SC', 'VV', 'VS', 'CC'], FEWER = { C: 'CHAR', V: 'VARCHAR', S: 'the same' };
  kind('A3.2.3', {
    id: 'room', q: 1, land: 1, form: 'Compare', tag: 'fixed or flexible length', keeps: 'two columns of texts', list: range(0, 60),
    make: function (r, item) {
      var want = ROOM[item % 12], N = 5 + Math.floor(item / 12) % 3, lead = r.pick(['B', 'D', 'K', 'M', 'R', 'T']);
      function less(empty) { return empty < N ? 'C' : empty > N ? 'V' : 'S'; }
      function letters(list) { return total(list.map(function (t) { return t.length; })); }
      function longest(list) { return Math.max.apply(null, list.map(function (t) { return t.length; })); }
      var names = until(function () {
        var top = r.int(7, 11), near = want.charAt(0) === 'V' ? SHAPES : SHAPES.filter(function (t) { return t.length <= top && t.length >= top - 2; }), got = near.length < N ? null : r.sample(near, N);
        if (!got || uniq(got.map(function (t) { return t.length; })).length < (want.charAt(0) === 'V' ? 3 : 2)) return null;
        var n = want.charAt(0) === 'V' && item % 24 < 12 ? r.pick([12, 15]) : longest(got);
        return less(n * N - letters(got)) === want.charAt(0) ? { list: got, n: n } : null;
      });
      var even = want.charAt(1) === 'C' && Math.floor(item / 12) % 3 > 0;      // codes of one length, or codes of which one or two are shorter
      var codes = until(function () {
        var k = want.charAt(1) === 'C' ? r.pick([3, 4]) : 4, got = range(0, N).map(function () { var d = even ? k - 1 : r.int(1, k - 1); return lead + r.int(d === 1 ? 2 : Math.pow(10, d - 1), Math.pow(10, d) - 1); });
        if (uniq(got).length < N || longest(got) !== k || (!even && uniq(got.map(function (t) { return t.length; })).length < 2)) return null;
        return less(k * N - letters(got)) === want.charAt(1) ? { list: got, n: k } : null;
      });
      function both(c, what, signs) {
        var sum = letters(c.list), fixed = c.n * N, free = sum + N, A = 'CHAR(' + c.n + ')', B = 'VARCHAR(' + c.n + ')';
        return [
          num(A, fixed, [[c.n, A + ': that is one ' + what + '. How many are there?'], [sum, A + ': does a short ' + what + ' take fewer places there?'], [free, A + ': does a short ' + what + ' take fewer places there?'], [fixed + N, A + ': does it need a place for the length as well?']]),
          num(B, free, [[sum, B + ': what does each ' + what + ' need besides its ' + signs + '?'], [sum + 1, B + ': how many lengths are noted?'], [c.n, B + ': that is one ' + what + ' at most. How many are there?'], [fixed, B + ': how many places does it take for a short ' + what + '?'], [fixed + N, B + ': how many places does it take for a short ' + what + '?']])
        ];
      }
      function sums(c, signs) { return '`CHAR(' + c.n + ')` takes ' + N + ' × ' + c.n + ' places. `VARCHAR(' + c.n + ')` takes ' + letters(c.list) + ' for the ' + signs + ' and ' + N + ' for the lengths.'; }
      function choice(label, c, code) { var right = FEWER[code]; return pick(label, ['CHAR', 'VARCHAR', 'the same'], right, others(['CHAR', 'VARCHAR', 'the same'], right).map(function (o) { return [o, 'The ' + label + ': put your two numbers for them side by side.']; })); }
      function rest(c) { var e = c.n * N - letters(c.list); return e === 0 ? 'no place' : many(e, 'place', 'places'); }
      return {
        spec: { names: names.list, n: names.n, codes: codes.list, c: codes.n },
        stem: [
          P('A pasta factory keeps a list of its shapes. Each shape has a name, and the code of the tool that cuts it.'),
          TABLE(['name', 'its letters', 'code'], names.list.map(function (t, i) { return [t, String(t.length), codes.list[i]]; }), 'The rows of the list'),
          P('`CHAR(' + names.n + ')` takes ' + names.n + ' places for each value. `VARCHAR(' + names.n + ')` takes one place for each letter or digit, and one more for the length.')
        ],
        parts: [
          part('How many places do the ' + N + ' names take together?', [both(names, 'name', 'letters')], { why: sums(names, 'letters') }),
          part('How many places do the ' + N + ' codes take together?', [both(codes, 'code', 'letter and its digits')], { why: sums(codes, 'letters and digits') }),
          part('Which of the two types takes fewer places for the names, and which for the codes?', [[choice('names', names, want.charAt(0)), choice('codes', codes, want.charAt(1))]],
            { why: 'In the names, `CHAR` leaves ' + rest(names) + ' empty, and `VARCHAR` spends ' + N + ' places on the lengths. In the codes, `CHAR` leaves ' + rest(codes) + ' empty, and `VARCHAR` again spends ' + N + '.' })
        ]
      };
    }
  });

  // ---------- question 2: what a search finds in a free text ----------
  var SLIPS = {
    red: ['red!', 'redd', 'dark red', 'red.', 'rde', 'bright red', 'redish'],
    grey: ['gray', 'grey!', 'gry', 'light grey', 'grey.', 'greyy', 'silver grey'],
    black: ['blck', 'black!', 'all black', 'blak', 'black.', 'jet black', 'balck']
  }, COATS = ['red', 'grey', 'black'];
  kind('A3.2.3', {
    id: 'found', q: 2, land: 1, form: 'Sabo', bug: true, tag: 'a free text', keeps: 'one column', list: range(0, 60),
    make: function (r, item) {
      var ask = COATS[item % 3], N = 8 + Math.floor(item / 3) % 3, long = 5 + item % 2, lost = [0, 1, 2, 3, 2][Math.floor(item / 3) % 5];      // lost: how many squirrels of this colour the search misses
      var it = until(function () {
        var used = {}, rows = [];
        function one(c, slip) { var t = slip ? r.pick(SLIPS[c]) : c; if (slip && used[t]) return false; used[t] = true; rows.push({ t: t, c: c }); return true; }
        var right = r.int(1, 4), fine = true;
        range(0, right).forEach(function () { one(ask, false); });
        range(0, lost).forEach(function () { fine = fine && one(ask, true); });
        others(COATS, ask).forEach(function (c) { fine = fine && one(c, false); });
        while (fine && rows.length < N) fine = one(r.pick(others(COATS, ask)), r.bool(0.6));
        if (!fine || rows.length !== N) return null;
        var slips = rows.filter(function (x) { return !has(COATS, x.t); }).length, big = rows.filter(function (x) { return x.t.length > long; }).length;
        if (slips < 2 || slips === lost || slips > N - 3 || big === slips || right === lost || (item % 4 > 0 && big === 0)) return null;
        return { rows: r.shuffle(rows), right: right, slips: slips, big: big };
      });
      var miss = it.rows.filter(function (x) { return x.c === ask && x.t !== ask; }), close = it.rows.filter(function (x) { return x.t.length >= long; }).length, V = 'VARCHAR(' + long + ')', wide = it.rows.filter(function (x) { return x.t.length > long; });
      return {
        spec: { typed: it.rows.map(function (x) { return x.t; }), means: it.rows.map(function (x) { return x.c; }), ask: ask, long: long },
        stem: [
          P('A park counts its squirrels. Visitors type in the colour of each squirrel that they see, as a free text. The park wants only three words: **red**, **grey** and **black**.'),
          { t: 'db', items: [{ p: 'table', name: 'Seen', cols: ['_no', 'colour'], rows: it.rows.map(function (x, i) { return [String(i + 1), x.t]; }) }] },
          P('Every visitor means one of the three colours. The laptop compares a text sign by sign, and a dot, a space and every letter count.')
        ],
        parts: [
          part('The park asks for all rows with the colour **' + ask + '**. How many rows come back? And how many ' + ask + ' squirrels are missing from the answer?', [[
            num('come back', it.right, [[it.right + lost, 'Come back: ' + (miss.length ? 'is ' + mono(miss[0].t) + ' the same text as ' + mono(ask) + '?' : 'which texts are exactly this word?')], [lost, 'Come back: look for the texts that are exactly this word.'], [0, 'Come back: look for the texts that are exactly this word.']]),
            num('are missing', lost, [[it.right + lost, 'Missing: some of them come back.'], [it.slips, 'Missing: which of these texts mean ' + ask + '?'], [it.right, 'Missing: those are the rows that come back.'], [0, 'Missing: has everybody who means ' + ask + ' typed exactly this word?']])
          ]]),
          part('The park asks for each of the three colours in turn. How many rows come back in none of the three answers?', [[num('rows', it.slips, [[lost, 'That is for ' + ask + ' alone. What about the other two colours?'], [N - it.slips, 'Those are the rows that come back.'], [0, 'Is every text exactly one of the three words?'], [N, 'Some texts are exactly one of the three words.']])]]),
          part('Another type would have refused some of these texts at once. How many?', [[
            num(V, it.big, [[close, V + ': does a text with ' + long + ' signs fit?'], [it.slips, V + ': is every wrong word too long for it?'], [N - it.big, V + ': those are the texts that it takes.'], [0, V + ': count the signs of each text, also a space and a dot.']]),
            num('ENUM with the three words', it.slips, [[it.big, 'ENUM: does it look at the length of a text?'], [N - it.slips, 'ENUM: those are the texts that it takes.'], [0, 'ENUM: is every text one of its words?'], [lost, 'ENUM: that is for ' + ask + ' alone.']])
          ]], { show: [TABLE(['colour', 'comes back', V, 'ENUM'], it.rows.map(function (x) { return [x.t, has(COATS, x.t) ? 'for ' + x.t : 'never', has(wide, x) ? 'refuses' : 'takes', has(COATS, x.t) ? 'takes' : 'refuses']; }))], why: 'A limit on the length stops only some of the wrong words. A list of words stops them all.' })
        ]
      };
    }
  });

  // ---------- question 3: one word of a list, or several at once ----------
  var PIECES = ['doors', 'lamps', 'seats', 'wheels', 'horn', 'mirrors', 'radio', 'engine', 'windows', 'belts', 'wipers', 'battery'];
  kind('A3.2.3', {
    id: 'several', q: 3, land: 2, form: 'Zhng it', tag: 'more than one word at once', keeps: 'words from a list', list: range(0, 60),
    make: function (r, item) {
      var n = 3 + item % 3, then = ['more', 'pair', 'one'][Math.floor(item / 3) % 3], alone = [1, 2, 1, 0][Math.floor(item / 9) % 4];      // alone: in how many cars one word of the list is all
      var it = until(function () {
        var all = r.shuffle(PIECES), list = all.slice(0, n), off = all.slice(n, n + 3), cars = [];
        function some(k, strange) { return r.shuffle(r.sample(list, k - (strange ? 1 : 0)).concat(strange ? [r.pick(off)] : [])); }
        range(0, alone).forEach(function () { cars.push(some(1, false)); });
        cars.push(some(2, false)); cars.push(some(2, true));
        while (cars.length < 5) cars.push(r.pick([function () { return some(1, true); }, function () { return some(2, false); }, function () { return some(n, false); }, function () { return some(3, true); }])());
        var keys = cars.map(function (c) { return c.slice().sort().join(); });
        if (uniq(keys).length < 5) return null;
        return { list: list, cars: r.shuffle(cars) };
      });
      function ok(c) { return c.every(function (w) { return has(it.list, w); }); }
      var L = range(0, 5).map(letter), one = L.filter(function (x, i) { return ok(it.cars[i]) && it.cars[i].length === 1; }), set = L.filter(function (x, i) { return ok(it.cars[i]); });
      function strange(i) { return it.cars[i].filter(function (w) { return !has(it.list, w); })[0]; }
      function box(name, right, single) {
        var wrong = subsets(L).filter(function (s) { return s.join() !== right.join(); }).map(function (s) {
          var more = s.filter(function (x) { return !has(right, x); }), i, bad;
          if (!more.length) return [s.length ? s : ['none'], name + ': ' + (s.length ? 'what you have is right. Look at the other cars once more.' : 'go through the cars one by one. Is there one that fits?')];
          i = L.indexOf(more[0]); bad = strange(i);
          return [s, name + ', car ' + more[0] + ': ' + (single && it.cars[i].length > 1 ? 'how many words does one cell hold there?' : 'does the word ' + bad + ' stand on the list?')];
        });
        if (right.length) wrong = wrong.filter(function (w) { return w[0][0] !== 'none'; }).concat([[['none'], name + ': go through the cars one by one. Is there one that fits?']]);
        return setOf(name, right.length ? right : ['none'], wrong);
      }
      var all = Math.pow(2, n), pairs = n * (n - 1) / 2, w = it.list, second = {
        more: num('with one more word', 2 * all, [[all + 1, 'One more word: it can stand alone, but also beside the others.'], [all + n, 'One more word: it can also stand beside two others.'], [all + 2, 'One more word: it can stand alone, but also beside the others.'], [2 * all - 1, 'One more word: count the empty cell too.'], [all * all, 'One more word: it is there or not. What does that do to the number?'], [all, 'One more word: can it stand in a cell that you have not counted?']]),
        pair: num('with exactly two words', pairs, [[2 * pairs, 'Two words: ' + w[0] + ' with ' + w[1] + ' is the same as ' + w[1] + ' with ' + w[0] + '.'], [n * n, 'Two words: no word stands twice in a cell, and the order does not count.'], [n, 'Two words: write down the pairs, one by one.'], [all, 'Two words: those are all values, also the empty one.'], [n - 1, 'Two words: that is for one word with each of the others.'], [pairs + n, 'Two words: leave out the cells with one word.']]),
        one: num('that an ENUM can hold too', n, [[all, 'ENUM: how many words does one cell hold there?'], [n + 1, 'ENUM: is an empty cell one of its words?'], [all - 1, 'ENUM: how many words does one cell hold there?'], [1, 'ENUM: a cell holds one word. Which ones can it be?']])
      }[then];
      var say = { more: 'And how many when the list gets one more word?', pair: 'And how many of them have exactly two words?', one: 'And how many of them can an `ENUM` with the same words hold too?' }[then];
      return {
        spec: { list: it.list, cars: it.cars, then: then },
        stem: [
          P('A scrapyard notes what is still good in each old car. The column gets a type with this list of words: **' + it.list.join('**, **') + '**.'),
          TABLE(['car', 'still good'], it.cars.map(function (c, i) { return [letter(i), and(c)]; }), 'Five cars')
        ],
        parts: [
          part('For which cars can one cell hold exactly what is still good? Type the letters, or none.', [[box('ENUM', one, true)], [box('SET', set, false)]], { show: [TABLE(['car', 'ENUM', 'SET'], it.cars.map(function (c, i) { var bad = strange(i); return [letter(i), bad ? bad + ': not on the list' : c.length > 1 ? c.length + ' words, and it holds one' : 'holds it', bad ? bad + ': not on the list' : 'holds ' + (c.length === 1 ? 'it' : c.length === 2 ? 'both' : 'them all')]; }))] }),
          part('From no word to all ' + n + ' words: how many different values can a cell of the `SET` have? ' + say, [[
            num('in all', all, [[n, 'In all: a cell may hold two words at once.'], [n + 1, 'In all: a cell may hold two words at once.'], [all - 1, 'In all: count the empty cell too.'], [2 * n, 'In all: each word is there or not. What does one word more do to the number?'], [n * n, 'In all: each word is there or not. What does one word more do to the number?'], [2 * all, 'In all: count the words of the list again.'], [1 + n + pairs, 'In all: a cell may hold three words at once.']]),
            second
          ]], { why: 'Each word is there or not, so every word doubles the number: ' + range(0, n).map(function () { return '2'; }).join(' × ') + ' = ' + all + '.' + (then === 'more' ? ' One more word doubles it again.' : then === 'one' ? ' An `ENUM` holds exactly one word, so it has one value for each of the ' + n + '.' : '') })
        ]
      };
    }
  });

  // ---------- question 4: days that are kept as texts ----------
  var DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31], MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var WAYS = [
    { say: 'with the day in front', w: function (y, m, d) { return d + '/' + m; } },
    { say: 'with the month in front', w: function (y, m, d) { return m + '/' + d; } },
    { say: 'with the day in front, and always two digits', w: function (y, m, d) { return two(d) + '/' + two(m); } },
    { say: 'with the year in front, then the month and the day', w: function (y, m, d) { return y + '-' + two(m) + '-' + two(d); } }
  ];
  function dayOfYear(x) { return total(DAYS.slice(0, x[0] - 1)) + x[1]; }
  function bySigns(a, b) { return a < b ? -1 : a > b ? 1 : 0; }
  function shared(a, b) { var i = 0; while (i < a.length && i < b.length && a.charAt(i) === b.charAt(i)) i += 1; return i; }      // how many signs two texts have in common from the left
  kind('A3.2.3', {
    id: 'sorted', q: 4, land: 2, form: 'Predict', tag: 'days as texts', keeps: 'six days of one year', list: range(0, 60),
    make: function (r, item) {
      var way = WAYS[item % 4], year = r.pick([2025, 2026, 2027]), iso = item % 4 === 3;
      var it = until(function () {
        var from = r.pick([1, 9, 9]), days = range(0, 6).map(function () { var m = r.int(from, from === 1 ? 3 : 12);      // starlings gather from autumn to early spring
          return [m, r.int(1, DAYS[m - 1])]; }).sort(function (a, b) { return dayOfYear(a) - dayOfYear(b); });
        var t = days.map(function (x) { return way.w(year, x[0], x[1]); }), s = t.slice().sort(bySigns), i, j;
        if (uniq(t).length < 6) return null;
        for (i = 0; i < 6; i += 1) for (j = 0; j < i; j += 1) { var c = shared(t[i], t[j]); if (!/\d/.test(t[i].charAt(c)) || !/\d/.test(t[j].charAt(c))) return null; }      // two texts first differ in a digit, never in the line between the numbers
        var moved = range(0, 6).filter(function (p) { return s[p] !== t[p]; }).length;
        if (!iso && (moved < 2 || (moved > 5 && item % 8 < 4) || (s[0] === t[0] && s[5] === t[5]))) return null;
        var pairs = [];
        range(0, 6).forEach(function (a) { range(a + 1, 6).forEach(function (b) { var g = dayOfYear(days[b]) - dayOfYear(days[a]), x = days[a][0], y = days[b][0]; if (y > x && y - x < 3 && g > 8 && g < 62 && !(x < 3 && y > 2)) pairs.push([a, b]); }); });      // over the end of one month or two, and never over the end of February
        return pairs.length ? { days: days, t: t, s: s, moved: moved, pair: r.pick(pairs) } : null;
      });
      function end(label, right, smallest) {
        return pick(label, it.t, right, others(it.t, right).map(function (w) {
          var c = shared(w, right), name = smallest ? 'First: ' : 'Last: ', which = smallest ? 'the smallest' : 'the greatest';
          return [w, name + (c === 0 ? 'the laptop looks at the first sign of each text. Which is ' + which + '?' : 'more than one text begins with ' + mono(right.slice(0, c)) + '. Look at the sign after that.')];
        }));
      }
      var a = it.days[it.pair[0]], b = it.days[it.pair[1]], gap = dayOfYear(b) - dayOfYear(a), flat = (b[0] - a[0]) * 30 + b[1] - a[1], ends = range(a[0], b[0]).map(function (m) { return MONTHS[m - 1] + ' has ' + DAYS[m - 1] + ' days'; });
      return {
        spec: { form: way.say, year: year, texts: it.t, from: it.pair[0], to: it.pair[1] },
        stem: [
          P('On some evenings thousands of starlings fly over a town in one great cloud. A nature club notes these days as texts, ' + way.say + '.'),
          TABLE(['place', 'day'], it.t.map(function (t, i) { return [String(i + 1), mono(t)]; }), 'Six days of ' + year + ', in the order of the calendar'),
          P('Now the laptop sorts the six texts. It compares them sign by sign, from the left.')
        ],
        parts: [
          part('Which text comes first now, and which comes last?', [[end('first', it.s[0], true), end('last', it.s[5], false)]]),
          part('How many of the six texts have another place now than in the list?', [[num('texts', it.moved, [[0, 'Write the order of the laptop beside the list, place by place.'], [6, 'Does none of them keep its place?'], [1, 'When one text moves, another one must make room.']].concat([it.moved - 1, it.moved + 1, it.moved - 2, it.moved + 2].filter(function (x) { return x > 1 && x < 6; }).map(function (x) { return [x, 'Write the order of the laptop beside the list, place by place.']; })))]],
            { show: [TABLE(['place', 'the list', 'the laptop'], it.t.map(function (t, i) { return [String(i + 1), mono(t), mono(it.s[i])]; }))], why: iso ? 'The year stands in front, then the month, then the day, and each has always the same number of digits. So the order of the signs is the order of the days.' : undefined }),
          part('As dates, the laptop can count. How many days after ' + mono(it.t[it.pair[0]]) + ' is ' + mono(it.t[it.pair[1]]) + '?', [[num('days', gap, [
            b[1] > a[1] ? [b[1] - a[1], 'Do the two days lie in the same month?'] : null, flat === gap ? null : [flat, 'Not every month has 30 days.'], [gap - 1, 'How many days does each month have? And from one day to the next it is 1 day.'], [gap + 1, 'How many days does each month have? And from one day to the next it is 1 day.'],
            [Math.abs(b[1] - a[1]), 'Do the two days lie in the same month?']
          ])]], { why: and(ends) + '. The texts cannot be subtracted, but two dates can.' })
        ].map(function (p) { if (p.why === undefined) delete p.why; return p; })
      };
    }
  });

  // ---------- question 5: what the digits of a column are for ----------
  // need: keep (the signs must stay as they are), add (people count with it), minutes (a time of the day that moves). key: another table points at it
  var HALL = [
    { n: 'pair_no', need: 'keep', w: 3, key: 'Repair', x: 'B', says: function (c) { return 'a single skate gets a letter: ' + mono(c.later); } },
    { n: 'voucher', need: 'keep', w: 6, key: 'Refund', says: function () { return 'it is compared with the slip of paper, sign by sign'; } },
    { n: 'loan_no', need: 'add', lo: 2100, hi: 9800, key: 'Bill', ask: 'can the laptop add one to a text?', says: function () { return 'the next loan gets one more'; } },
    { n: 'lesson_no', need: 'add', lo: 310, hi: 980, key: 'Booking', ask: 'can the laptop add one to a text?', says: function () { return 'the next lesson gets one more'; } },
    { n: 'locker_code', need: 'keep', w: 4, says: function () { return 'it is typed into the lock, sign by sign'; } },
    { n: 'postcode', need: 'keep', w: 6, says: function () { return 'it is printed on letters'; } },
    { n: 'visitors', need: 'add', lo: 60, hi: 480, says: function () { return 'the days of a week are added up'; } },
    { n: 'falls', need: 'add', lo: 12, hi: 95, says: function () { return 'the days of a month are added up'; } },
    { n: 'laces_sold', need: 'add', lo: 11, hi: 64, says: function () { return 'the days of a week are added up'; } },
    { n: 'opens', need: 'minutes', h: [8, 9, 10, 11], says: function (c) { return 'on Sundays it is ' + c.add + ' minutes later'; } },
    { n: 'closes', need: 'minutes', h: [18, 19, 20, 21], says: function (c) { return 'in summer it is ' + c.add + ' minutes later'; } },
    { n: 'disco', need: 'minutes', h: [17, 18, 19], says: function (c) { return 'next month it begins ' + c.add + ' minutes later'; } }
  ], FITS = { keep: 'CHAR', add: 'INT', minutes: 'TIME' };
  kind('A3.2.3', {
    id: 'digits', q: 5, land: 2, form: 'Can or not?', tag: 'digits, and what they are for', keeps: 'four columns of digits', list: range(0, 60),
    make: function (r, item) {
      function fill(c) {
        var x = { n: c.n, need: c.need, says: c.says, key: c.key, ask: c.ask };
        if (c.need === 'keep') { x.today = '0' + range(1, c.w).map(function () { return r.int(0, 9); }).join(''); if (/^0+$/.test(x.today)) x.today = x.today.slice(0, -1) + '7'; if (c.x) x.later = x.today + r.pick(['B', 'L', 'R']); }
        if (c.need === 'add') x.today = String(r.int(c.lo, c.hi));
        if (c.need === 'minutes') { var m = r.pick([30, 40, 45, 50]); x.add = r.pick([20, 30, 40, 45].filter(function (a) { return a + m > 60; })); x.today = two(r.pick(c.h)) + m; }
        return x;
      }
      function some(need, key) { return HALL.filter(function (c) { return c.need === need && !!c.key === key; }); }
      var kept = r.pick(some('keep', true)), count = r.pick(some('add', true)), time = r.pick(some('minutes', false)), last = r.pick(others(some(['keep', 'add', 'minutes'][item % 3], false), time));
      var four = r.shuffle([kept, count, time, last]).map(fill), same = [[true, true], [true, false], [false, true], [false, false]][Math.floor(item / 3) % 4];
      var links = r.shuffle([[kept, same[0] ? 'CHAR' : 'INT'], [count, same[1] ? 'INT' : 'CHAR']]).map(function (l) { return { n: l[0].n, at: l[0].key, type: l[1], taken: FITS[l[0].need] === l[1] }; });
      function type(c) {
        var right = FITS[c.need], col = mono(c.n) + ': ';
        return pick(mono(c.n), ['INT', 'CHAR', 'TIME'], right, others(['INT', 'CHAR', 'TIME'], right).map(function (o) {
          if (c.need === 'keep') return [o, col + (o === 'TIME' ? 'is it a time of the day?' : c.later ? 'is ' + mono(c.later) + ' a whole number?' : 'what does a whole number do with the zero in front?')];
          if (c.need === 'add') return [o, col + (o === 'TIME' ? 'is it a time of the day?' : c.ask || 'can the laptop add up texts?')];
          return [o, col + (o === 'CHAR' ? 'can the laptop add minutes to a text?' : 'what is ' + Number(c.today) + ' plus ' + c.add + '? Is that a time?')];
        }));
      }
      return {
        spec: { cols: four.map(function (c) { return { name: c.n, today: c.today, tomorrow: c.says(c) }; }), links: links.map(function (l) { return [l.n, l.type]; }) },
        stem: [
          P('A hall lends roller skates. Today four columns of its database hold digits only.'),
          TABLE(['column', 'today', 'tomorrow'], four.map(function (c) { return [mono(c.n), mono(c.today), c.says(c)]; }), 'Four columns'),
          P('Two more tables point at two of these columns, each with a foreign key:'),
          TABLE(['table', 'foreign key', 'its type'], links.map(function (l) { return [mono(l.at), mono(l.n), mono(l.type)]; })),
          P('`CHAR` stands here for a `CHAR` of the right length.')
        ],
        parts: [
          part('Which type does each of the four columns need, so that it still works tomorrow? One mark for the first two, and one for the other two.', [[type(four[0]), type(four[1])], [type(four[2]), type(four[3])]], { why: 'Signs that must stay as they are need `CHAR`. What is counted or added up needs `INT`. A time of the day that moves by minutes needs `TIME`.' }),
          part('The four columns now have the right types. Does MySQL take each foreign key?', [links.map(function (l) { return pick(mono(l.n) + ' in ' + mono(l.at), ['taken', 'refused'], l.taken ? 'taken' : 'refused', [[l.taken ? 'refused' : 'taken', mono(l.at) + ': which type does ' + mono(l.n) + ' need in the four columns? Is this the same type?']]); })], { why: 'A foreign key needs the type of the key that it points at.' })
        ]
      };
    }
  });

  // ---------- question 6: one weight, three plans ----------
  var DEC = [[4, 2], [5, 2], [6, 3], [3, 1], [5, 3], [4, 1], [3, 2], [5, 2]];      // digits in all, and those after the point
  var GIANTS = [['a radish', 110, 940], ['an onion', 1200, 8900], ['a carrot', 2100, 9800], ['a turnip', 3200, 17500], ['a melon', 21000, 118000], ['a cabbage', 12500, 61000], ['a marrow', 24000, 112000], ['a pumpkin', 104000, 1190000]];      // from and to, in grams
  kind('A3.2.3', {
    id: 'weight', q: 6, land: 3, form: 'Like that also can?', tag: 'exact, or nearly', keeps: 'one column, and three plans for it', list: range(0, 60),
    make: function (r, item) {
      var p = DEC[item % 8][0], s = DEC[item % 8][1], unit = Math.pow(10, 3 - s), top = Math.pow(10, p) - 1, sort = Math.floor(item / 8) % 4, whole = item % 10 === 7;      // whole: both weights are whole kilograms. sort: which of the two weights plan A refuses or keeps, as far as its digits allow
      function kilos(g) { return nf(Math.floor(g / 1000)) + '.' + ('00' + g % 1000).slice(-3); }
      function inA(g) { var q = Math.floor((g + unit / 2) / unit); return q > top ? null : q; }      // rounded, half a step goes up
      function write(q) { return Math.floor(q / Math.pow(10, s)) + '.' + ('000' + q % Math.pow(10, s)).slice(-s); }
      function plain(t) { var u = t.replace(',', ''); return uniq([t, u, u.replace(/0+$/, '').replace(/\.$/, '')]); }      // 12.50 and 12.5, 1,050.5 and 1050.5
      function weigh(v) { var g = r.int(v[1], v[2]), step = r.pick([1, 1, 5, 10, 100, 500, 1000]); return Math.ceil(g / step) * step; }
      var it = until(function () {
        var i = r.int(0, 5), j = r.int(i + 1, 7), a = GIANTS[i], b = GIANTS[j], x = weigh(a), y = weigh(b);
        if (x >= y || (x % 1000 === 0 && y % 1000 === 0) !== whole || (x % 1000 === 0) !== whole || (inA(x) === null) || Math.floor(x / unit) > top || (inA(y) === null && y < top * unit + unit) || (inA(y) === null && Math.floor(y / unit) <= top)) return null;
        var no = inA(y) === null, exact = inA(x) * unit === x && !no && inA(y) * unit === y;
        if (s < 3 && (sort === 0 || sort === 2) && !no) return null;
        if (sort === 1 && no) return null;
        if (s < 3 && sort === 3 && !exact) return null;
        if (s < 3 && sort !== 3 && !whole && inA(x) * unit === x) return null;
        return { a: a[0], b: b[0], x: x, y: y };
      });
      var A = 'Plan A: ', B = 'Plan B: ', C = 'Plan C: ', limit = write(top), REFUSED = ['refused', 'it is refused'];
      function no(hint) { return REFUSED.map(function (t) { return [t, hint]; }); }
      function cellA(g) {
        var q = inA(g), cut = write(Math.floor(g / unit)), show = kilos(g);
        if (q === null) return K.words('plan A', REFUSED, plain(write(Math.floor((g + unit / 2) / unit))).concat(plain(show)).map(function (t) { return [t, A + 'how many digits may stand in front of the point?']; }).concat([[limit, A + 'does MySQL put in another weight by itself?']]), 'refused');
        var right = uniq(plain(write(q)).concat(q * unit === g ? plain(show) : [])), wrong = plain(show).filter(function (t) { return !has(right, t); }).map(function (t) { return [t, A + 'how many digits after the point does this type keep?']; });
        if (cut !== write(q)) wrong = wrong.concat(plain(cut).map(function (t) { return [t, A + 'does the type cut the last digits off, or does it round?']; }));
        return K.words('plan A', right, wrong.concat(no(A + 'is the weight too large? Or does it only have many digits after the point?'), [[String(g), A + 'in which unit does this plan count?']]), write(q));
      }
      function cellB(g) { return K.words('plan B', uniq([String(g), nf(g)]), plain(kilos(g)).map(function (t) { return [t, B + 'in which unit does this plan count?']; }).concat([[String(g / 10), B + 'how many grams are one kilogram?'], [String(g * 10), B + 'how many grams are one kilogram?'], [String(Math.floor((g + 500) / 1000)), B + 'in which unit does this plan count?']]).concat(no(B + 'is that more than two billion?')), nf(g)); }
      function cellC(g) {
        var q = Math.floor((g + 500) / 1000), cut = Math.floor(g / 1000);
        return K.words('plan C', uniq([String(q), nf(q)].concat(q * 1000 === g ? plain(kilos(g)) : [])), (q * 1000 === g ? [] : plain(kilos(g))).map(function (t) { return [t, C + 'can a whole number have a point?']; }).concat(cut !== q ? [[String(cut), C + 'does `INT` cut, or does it round?']] : [[String(q + 1), C + 'which whole number is nearer?']]).concat([[String(g), C + 'in which unit does this plan count?']], no(C + 'the number is not too large. What becomes of the digits after the point?')), nf(q));
      }
      var right = ['B'];
      if (inA(it.y) !== null && inA(it.x) * unit === it.x && inA(it.y) * unit === it.y) right.unshift('A');
      if (it.x % 1000 === 0 && it.y % 1000 === 0) right.push('C');
      var sets = subsets(['A', 'B', 'C']).filter(function (q) { return q.length && q.join() !== right.join(); }).map(function (q) { var more = q.filter(function (x) { return !has(right, x); }); return [q, more.length ? 'Plan ' + more[0] + ': does each cell hold exactly what the scale shows?' : 'What you have is right. Look at the other plans once more.']; });
      var cap = function (t) { return t.charAt(0).toUpperCase() + t.slice(1); }, high = Number(limit);
      return {
        spec: { p: p, s: s, weights: [it.x, it.y] },
        stem: [
          P('At a village show people bring giant vegetables. The scale shows kilograms, with three digits after the point. There are three plans for the column `weight`:'),
          TABLE(['plan', 'type', 'it counts'], [['A', mono('DECIMAL(' + p + ',' + s + ')'), 'kilograms'], ['B', '`INT`', 'grams'], ['C', '`INT`', 'kilograms']]),
          P('A number with too many digits after the point is rounded. A number that is too large is refused. An `INT` ends at about two billion.')
        ],
        parts: [
          part(cap(it.a) + ' weighs ' + kilos(it.x) + ' kg. What does the cell hold? Type a number, or refused.', [K.sameWidth([cellA(it.x), cellC(it.x)])]),
          part(cap(it.b) + ' weighs ' + kilos(it.y) + ' kg. What does the cell hold? Type a number, or refused.', [K.sameWidth([cellA(it.y), cellB(it.y)])]),
          part('What is the highest weight that plan A can hold?', [[num('kilograms', high, [[top, 'How many of the digits stand after the point?'], [Number(Math.pow(10, p) - 1 + '.' + '999'.slice(0, s)), p + ' digits in all: that counts those after the point too.'], [Math.pow(10, p - s) - 1, 'What can stand after the point?'], [Math.pow(10, p - s), 'How many digits does this need in front of the point?'], [Number('9.' + '999999'.slice(0, p - 1)), 'How many digits stand after the point?'], [Math.pow(10, s) - 1, 'How many digits stand in front of the point?']], { d: limit })]],
            { why: many(p, 'digit', 'digits') + ' in all, ' + s + ' of them after the point, so ' + (p - s) + ' in front of it.' }),
          part('Which plans keep both weights exactly? Type the letters.', [[setOf('plans', right, sets)]], { show: [TABLE(['the scale', 'plan A', 'plan B', 'plan C'], [it.x, it.y].map(function (g) { return [kilos(g) + ' kg', inA(g) === null ? 'refused' : write(inA(g)), nf(g), nf(Math.floor((g + 500) / 1000))]; }))], why: 'Plan B counts in the smallest unit that the scale shows. So nothing is left to round.' })
        ]
      };
    }
  });

  // ---------- question 7: the night on which the clocks go back ----------
  // the town, the day, the hour at which the clocks went back by one hour, and how many hours the town was ahead of world time until then
  var NIGHTS = [
    ['Berlin', [2025, 10, 26], 3, 2], ['New York', [2025, 11, 2], 2, -4], ['Athens', [2026, 10, 25], 4, 3], ['Lisbon', [2026, 10, 25], 2, 1], ['Chicago', [2026, 11, 1], 2, -5], ['Helsinki', [2025, 10, 26], 4, 3],
    ['Madrid', [2026, 10, 25], 3, 2], ['Los Angeles', [2026, 11, 1], 2, -7], ['Dublin', [2025, 10, 26], 2, 1], ['Sydney', [2026, 4, 5], 3, 11], ['Warsaw', [2025, 10, 26], 3, 2], ['Denver', [2025, 11, 2], 2, -6]
  ];
  var NEEDS = [
    ['the moment of each photo, so that the minutes between two photos are right', 'TIMESTAMP'], ['the moment when the battery ran out, to see how many hours it had lasted', 'TIMESTAMP'], ['the moment of a photo, to compare it with one from a garden on another continent', 'TIMESTAMP'],
    ['the moment when somebody last changed the row, for the log', 'TIMESTAMP'], ['the moment when the alarm reached a phone, to count the seconds since the photo', 'TIMESTAMP'],
    ['a walk through the gardens next spring, at 19:00 by the clock on the wall', 'DATETIME'], ['a talk about foxes next winter, at 18:30 by the clock in the hall', 'DATETIME'], ['the visit of a school next summer, at 09:15 by the school clock', 'DATETIME'], ['a meeting of the neighbours next autumn, at 20:00 by the clock in the kitchen', 'DATETIME']
  ];
  function clock(m) { m = (m % 1440 + 1440) % 1440; return two(Math.floor(m / 60)) + ':' + two(m % 60); }
  function typed(m) { var t = clock(m), s = t.replace(/^0/, ''); return uniq([t, s, t.replace(':', '.'), s.replace(':', '.'), t.replace(':', '')]); }      // 02:05, 2:05, 02.05, 2.05 and 0205
  function time(label, m, wrong) { var w = []; wrong.forEach(function (x) { if (x && clock(x[0]) !== clock(m)) typed(x[0]).forEach(function (t) { w.push([t, x[1]]); }); }); return K.words(label, typed(m), w, clock(m)); }
  kind('A3.2.3', {
    id: 'night', q: 7, land: 3, form: 'Compare', tag: 'a clock that goes back', keeps: 'one night, and two times', list: range(0, 60),
    make: function (r, item) {
      var night = NIGHTS[item % 12], back = night[2] * 60, sort = ['over', 'over', 'long', 'over', item % 10 < 5 ? 'before' : 'after'][item % 5], ahead = night[3] * 60;
      var it = until(function () {
        // real minutes of the night, as if the clock had not gone back: the change is at `back`
        var came = sort === 'after' ? back + r.int(3, 38) : back - r.int(sort === 'before' ? 50 : 6, sort === 'before' ? 95 : 54), stay = sort === 'long' ? (item % 20 === 2 ? 60 : r.int(61, 105)) : r.int(14, 56), went = came + stay;
        if (sort === 'over' && went < back + 3) return null;
        if (sort === 'before' && went > back - 4) return null;
        if (stay === 30) return null;      // 60 minus 30 is 30 again
        return { came: came, stay: stay, went: went };
      });
      function wall(m) { return m < back ? m : m - 60; }
      var a = wall(it.came), b = wall(it.went), apart = Math.abs(b - a), first = b > a ? 'the coming' : b < a ? 'the going' : 'neither', utc = it.came - ahead;
      var needs = until(function () { var q = r.sample(NEEDS, 2); return (q[0][1] === q[1][1]) === (item % 4 === 1) ? q : null; }), crossed = it.came < back && it.went >= back;
      return {
        spec: { town: night[0], day: night[1], back: back, ahead: ahead, came: clock(a), before: it.came < back, stay: it.stay, utc: clock(utc), needs: needs.map(function (q) { return q[0]; }) },
        stem: [
          P('In the night of ' + night[1][2] + ' ' + MONTHS[night[1][1] - 1] + ' ' + night[1][0] + ' the clocks in ' + night[0] + ' went back by one hour, from ' + clock(back) + ' to ' + clock(back - 60) + '. In a garden there, a camera notes when a fox comes and when it goes.'),
          P('The fox comes at **' + clock(a) + '**, ' + (it.came < back ? 'before the clocks go back' : 'when the clocks have already gone back') + '. It goes **' + it.stay + ' minutes** later.')
        ],
        parts: [
          part('What does the clock on the wall show when the fox goes? Type it like ' + clock(a) + '.', [[time('the clock shows', b, [
            [crossed ? it.went : it.went + 60, crossed ? 'What happened to the clock at ' + clock(back) + '?' : 'Which way did the clock go, and when?'], [crossed ? it.went + 60 : b - 60, crossed ? 'Did the clock go back or forward?' : it.came < back ? 'Was it ' + clock(back) + ' already when the fox went?' : 'The clock has gone back before the fox comes. Does it go back once more?'],
            [crossed ? b - 60 : b + 120, 'By how much did the clock go back, and how many times?'], [a, 'That is when the fox comes.']
          ])]], { why: crossed ? it.stay + ' minutes after ' + clock(a) + ' it would be ' + clock(it.went) + ', but the clock had gone back by an hour.' : 'The clock does not go back while the fox is there.' }),
          part('Both times are kept as a `DATETIME`. Which of the two looks earlier, and how many minutes lie between them?', [[
            pick('earlier is', ['the coming', 'the going', 'neither'], first, others(['the coming', 'the going', 'neither'], first).map(function (o) { return [o, 'Earlier: put the two times on the wall side by side.']; })),
            num('minutes', apart, [[it.stay, 'Minutes: so long was the fox there. What do the two times on the wall say?'], [60, 'Minutes: so far did the clock go back. What lies between the two times on the wall?'], [it.stay + 60, 'Minutes: what lies between the two times on the wall?'], [Math.abs(60 - it.stay), 'Minutes: what lies between the two times on the wall?'], [0, 'Minutes: are the two times on the wall the same?']])
          ]], { why: clock(a) + ' and ' + clock(b) + ' are all that the database has. ' + (crossed ? 'The change of the clock is not in there.' : 'This time nothing is lost, because the clock did not go back between the two.') }),
          part('A `TIMESTAMP` keeps the moment in world time (UTC). For the coming it keeps ' + clock(utc) + '. What does it keep for the going?', [[time('it keeps', utc + it.stay, [
            [utc + b - a, 'Does the clock of the whole world go back when the clocks in ' + night[0] + ' do?'], [utc + it.stay + 60, 'How many minutes after the coming does the fox go?'], [utc + it.stay - 60, 'Does the clock of the whole world go back when the clocks in ' + night[0] + ' do?'], [utc, 'That is the coming. When does the fox go?'], [b, 'That is the time on the wall. This blank asks for world time.']
          ])]], { why: 'World time does not go back, so the ' + it.stay + ' minutes are still there.' }),
          part('Two more columns. The first is for ' + needs[0][0] + '. The second is for ' + needs[1][0] + '. Which type fits?', [range(0, 2).map(function (i) { var q = needs[i], name = i ? 'second' : 'first'; return pick('the ' + name, ['DATETIME', 'TIMESTAMP'], q[1], [[q[1] === 'DATETIME' ? 'TIMESTAMP' : 'DATETIME', 'The ' + name + ': ' + (q[1] === 'DATETIME' ? 'what do people look at when they come, world time or the clock on the wall?' : 'what does this type know about a night on which the clocks go back?')]]); })], { why: '`TIMESTAMP` keeps a moment, the same for the whole world. `DATETIME` keeps what a clock on the wall shows.' })
        ]
      };
    }
  });
});
