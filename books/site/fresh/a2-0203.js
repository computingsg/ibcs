/* The fresh questions of unit A2.2.3, client-server and peer-to-peer. Only the page of this unit loads this script: see "Fresh questions" in site/README.md.
   This unit prints no code. tools/fresh/a2_0203.py answers each question again: with code/hand_it_on.py, the model of the unit's pages, where it can,
   and else by playing what the question tells. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, seq = K.seq, P = K.P, TABLE = K.TABLE, nf = K.nf, many = K.many, range = K.range;
  K.listings('A2.2.3', {}, {});
  function until(f) { var tries = 0, x; do { x = f(); tries += 1; if (tries > 60000) throw new Error('no question after 60,000 tries'); } while (!x); return x; }
  function setOf(l, a, wrong) { var f = seq(l, a.length ? a : ['none'], wrong); f.set = true; return f; }   // a list whose order does not count, or the word none
  function and(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function has(a, x) { return a.indexOf(x) >= 0; }
  function less(a, b) { return a.filter(function (x) { return !has(b, x); }); }
  function NET(it) { return { t: 'network', items: [it] }; }
  function gb(mb) { return Math.round(mb) / 1000; }
  function cap(x) { return x.charAt(0).toUpperCase() + x.slice(1); }
  function times(k) { return k === 2 ? 'twice' : k + ' times'; }

  // ---------- question 1: one gives it to all, or everybody who has it gives it on ----------
  // u: the unit, l: the two ways, way: the same in a sentence, job: what has to happen once for each new one, know: what those who have it can say
  var SPREAD = [
    { u: 'min', unit: 'minutes', t: [2, 3, 4], l: ['one calls', 'everybody calls'], way: ['when one calls', 'when everybody calls'], job: 'calls', know: 'know it', who: 'members',
      open: function (n, t) { return 'A mountain rescue team is called out. At first only one member knows about it, and all ' + n + ' have to. One call takes ' + t + ' minutes and tells one more member.'; },
      ways: ['the first one calls all the others, one after the other.', 'whoever knows it calls one who does not, all at the same time, again and again.'],
      ask: function (n) { return 'After how many minutes do all ' + n + ' members know it?'; }, more: 'In a larger search there are {m} members, {k} as many, and again only one knows it at first.', end: 'all of them know it' },
    { u: 'min', unit: 'minutes', t: [3, 4, 5], l: ['one teaches', 'everybody teaches'], way: ['when one teaches', 'when everybody teaches'], job: 'lessons', know: 'can do it', who: 'waiters',
      open: function (n, t) { return 'For a banquet, the napkins have to look like swans. One waiter knows how to fold them, and all ' + n + ' waiters have to learn it. It takes ' + t + ' minutes to show it to one other waiter.'; },
      ways: ['the first one shows it to all the others, one after the other.', 'whoever can do it shows it to one who cannot, all at the same time, again and again.'],
      ask: function (n) { return 'After how many minutes can all ' + n + ' waiters do it?'; }, more: 'At a larger banquet there are {m} waiters, {k} as many, and again only one can do it at first.', end: 'all of them can do it' },
    { u: 's', unit: 'seconds', t: [3, 4, 5], l: ['one lights', 'all light'], way: ['when one lights the others', 'when all that burn do it'], job: 'flames', know: 'burn', who: 'candles',
      open: function (n, t) { return 'On a dark square stand ' + n + ' people, each with a candle, and one of the candles burns. It takes ' + t + ' seconds to light another candle from it.'; },
      ways: ['the first candle lights all the others, one after the other.', 'each candle that burns lights one that does not, all at the same time, again and again.'],
      ask: function (n) { return 'After how many seconds do all ' + n + ' candles burn?'; }, more: 'On the next evening there are {m} candles, {k} as many, and again only one burns at first.', end: 'all of them burn' },
    { u: 'min', unit: 'minutes', t: [2, 5, 6], l: ['one gives', 'all give'], way: ['when one gives', 'when all give'], job: 'copies', know: 'have it', who: 'laptops',
      open: function (n, t) { return 'One of ' + n + ' laptops has a film, and all of them need it. A cable joins two laptops at a time, and the film takes ' + t + ' minutes to get from one to the other.'; },
      ways: ['the first laptop gives it to all the others, one after the other.', 'each laptop that has the film gives it to one that has not, all at the same time, again and again.'],
      ask: function (n) { return 'After how many minutes do all ' + n + ' laptops have the film?'; }, more: 'In another course there are {m} laptops, {k} as many, and again only one has the film at first.', end: 'all of them have it' },
    { u: 'days', unit: 'days', t: [10, 12, 14], l: ['one gives', 'all give'], way: ['when one gives', 'when all give'], job: 'gifts', know: 'have them', who: 'households',
      open: function (n, t) { return 'Kefir grains turn milk into a drink, and they grow. After ' + t + ' days there are twice as many, enough to give half of them to one more household. All ' + n + ' households of a village want some, and one of them has them already.'; },
      ways: ['only the first household gives some away, to one after the other.', 'each household that has them gives half to one that has none, all at the same time, again and again.'],
      ask: function (n) { return 'After how many days do all ' + n + ' households have them?'; }, more: 'In a larger village there are {m} households, {k} as many, and again only one has them at first.', end: 'all of them have some' }
  ];
  function rounds(n) { var r = 0, have = 1; while (have < n) { have *= 2; r += 1; } return r; }
  // Of the 60, how many must have it is 8, 16, 32 or 64 in 20, just one more than that in 20, and in between in 20.
  // With more of them, handing it on takes one step more in 21, two in 21 and three in 18. No three numbers come twice
  var MUST = [[8, 16, 32, 64], [9, 17, 33, 65], [10, 12, 20, 24, 25, 30, 36, 40, 48, 50, 60]];
  var GROW = (function () {
    var used = {};
    return range(0, 60).map(function (item) {
      var type = (item + Math.floor(item / 15)) % 3, want = 1 + Math.floor(item / 3) % 3, all = [], least;
      MUST[type].forEach(function (n) {
        [2, 3, 4, 5, 6, 8, 10].forEach(function (k) {
          if (k * n > 500 || rounds(k * n) - rounds(n) !== want) return;
          SPREAD[item % 5].t.forEach(function (t) { if (!used[[n, k, t]]) all.push({ n: n, k: k, t: t, often: (used[[n, k]] || 0) * 10 + (used[n] || 0) }); });
        });
      });
      least = Math.min.apply(null, all.map(function (x) { return x.often; }));
      all = all.filter(function (x) { return x.often === least; });
      var one = all[item * 7 % all.length];
      used[[one.n, one.k, one.t]] = true; used[[one.n, one.k]] = (used[[one.n, one.k]] || 0) + 1; used[one.n] = (used[one.n] || 0) + 1;
      return one;
    });
  })();
  kind('A2.2.3', {
    id: 'grow', q: 1, land: 1, form: 'Predict', tag: 'how many must have it', keeps: 'one giver, or everybody who has it', list: range(0, 60),
    make: function (r, item) {
      var s = SPREAD[item % 5], it = GROW[item];
      var n = it.n, k = it.k, m = k * n, t = it.t, R = rounds(n), Q = rounds(m), one = (n - 1) * t, all = R * t, one2 = (m - 1) * t, all2 = Q * t;
      var A = cap(s.l[0]) + ': ', B = cap(s.l[1]) + ': ', u = { u: s.u }, old = range(0, R + 1).map(function (i) { return Math.pow(2, i); });
      return {
        spec: { n: n, t: t, times: k },
        stem: [
          P(s.open(n, t)),
          P('**' + cap(s.l[0]) + ':** ' + s.ways[0] + ' **' + cap(s.l[1]) + ':** ' + s.ways[1]),
          P('After ' + t + ' ' + s.unit + ', 2 ' + s.who + ' ' + s.know + ' either way. After ' + 2 * t + ' ' + s.unit + ' it is 3 ' + s.way[0] + ', and 4 ' + s.way[1] + '.')
        ],
        parts: [
          part(s.ask(n), [
            [num(s.l[0], one, [[n * t, A + 'one of the ' + n + ' is there from the start. How many are still missing?'], [all, A + 'here the first one has to do it all.'], [n - 1, A + 'so often it has to happen. How long does it take each time?'], [(n - 2) * t, A + 'count once more how many are missing at the start.']], u)],
            [num(s.l[1], all, [[one, B + 'after the first ' + t + ' ' + s.unit + ', two of them go on. And after that?'], [(R - 1) * t, B + 'how many ' + s.know + ' by then? Are all ' + n + ' among them?'], [(R + 1) * t, B + 'how many ' + s.know + ' one step earlier?'], [R, B + 'so many steps it takes. How long is a step?'], [n / 2 * t, B + 'does each step add two more, or are there twice as many after it?']], u)]
          ], {
            why: cap(s.way[0]) + ', ' + (n - 1) + ' ' + s.job + ' come one after the other: ' + (n - 1) + ' × ' + t + ' = ' + nf(one) + '. ' + cap(s.way[1]) + ', the number doubles in each step: ' + old.join(', ') + '. ' + (old[R] > n ? 'In the last step, not all of them are needed. ' : '') + 'That is ' + many(R, 'step', 'steps') + ', and ' + R + ' × ' + t + ' = ' + all + '.',
            show: [NET({ p: 'rounds', kind: 'dot', per: n <= 33 ? 8 : 16, rounds: R, most: n, every: t, first: 'start', labels: s.u === 'days' ? 'day {t}' : '{t} ' + s.u, legend: ['before', 'new'], cap: cap(s.l[1]) })]
          }),
          part(s.more.replace('{m}', m).replace('{k}', times(k)) + ' How many ' + s.unit + ' longer does it take until ' + s.end + '?', [
            [num(s.l[0], one2 - one, [[one2, A + 'that is the whole time. How much longer is it than before?'], [(k - 1) * one, A + 'is the whole time exactly ' + times(k) + ' as long? Work out both times.'], [m - n, A + 'so many more there are. How long does each one take?'], [all2 - all, A + 'here the first one has to do it all.']], u),
              num(s.l[1], all2 - all, [[all2, B + 'that is the whole time. How much longer is it than before?'], [(k - 1) * all, B + 'do ' + times(k) + ' as many take ' + times(k) + ' as long here? Go on doubling.'], [Q - R, B + 'so many steps more it takes. How long is a step?'], [one2 - one, B + 'go on doubling from the last step.'], [0, B + 'are ' + m + ' reached after ' + many(R, 'step', 'steps') + '?']], u)]
          ], { why: cap(s.way[0]) + ', ' + (m - n) + ' ' + s.job + ' more take ' + (m - n) + ' × ' + t + ' = ' + nf(one2 - one) + ' ' + s.unit + '. ' + cap(s.way[1]) + ', it takes ' + Q + ' steps in place of ' + R + ': ' + (Q - R) + ' × ' + t + ' = ' + (all2 - all) + ' ' + s.unit + '.' })
        ]
      };
    }
  });

  // ---------- question 2: copies of copies, and two mistakes ----------
  // X is a copy, N how many there are, L the letters of some copies
  var COPIES = [
    { one: 'copy', on: 'in', head: 'made from', open: 'Before there was printing, a book about healing plants was copied by hand. {N} of the copies are left. Experts call them by letters, and have found out which one was made from which.', rule: 'Everybody wrote what stood in the older copy, mistakes and all.',
      slip: 'Whoever wrote copy **{X}** left out a line.', lost: 'line', thing: 'copies', other: 'a plant has the wrong name', next: 'Now one more copy is made of each of the {n}, without a new slip.' },
    { one: 'copy', on: 'in', head: 'made from', open: 'The chronicle of a town was copied by hand, year after year. {N} of the copies are left. Experts call them by letters, and have found out which one was made from which.', rule: 'Everybody wrote what stood in the older copy, mistakes and all.',
      slip: 'Whoever wrote copy **{X}** left out a page.', lost: 'page', thing: 'copies', other: 'a great fire has the wrong year', next: 'Now one more copy is made of each of the {n}, without a new slip.' },
    { one: 'computer', on: 'on', head: 'its copy comes from', open: 'The plan of a model ship goes from computer to computer. {N} of them have it by now, and each one wrote down where it got its copy.', rule: 'Nobody compared a copy with the one from which it came.',
      slip: 'When computer **{X}** got its copy, one drawing was lost on the way.', lost: 'drawing', thing: 'computers', other: 'the mast has the wrong length', next: 'Now each of the {n} gives its copy to one new computer, and nothing goes wrong.' },
    { one: 'laptop', on: 'on', head: 'its copy comes from', open: 'The text of a radio play goes from laptop to laptop. {N} of them have it by now, and each one wrote down where it got its copy.', rule: 'Nobody compared a copy with the one from which it came.',
      slip: 'When laptop **{X}** got its copy, one sentence was lost on the way.', lost: 'sentence', thing: 'laptops', other: 'the thief has the wrong name', next: 'Now each of the {n} gives its copy to one new laptop, and nothing goes wrong.' },
    { one: 'phone', on: 'on', head: 'its copy comes from', open: 'The map of a long walk goes from phone to phone. {N} of them have it by now, and each one wrote down where it got its copy.', rule: 'Nobody compared a copy with the one from which it came.',
      slip: 'When phone **{X}** got its copy, one bridge was lost on the way.', lost: 'bridge', thing: 'phones', other: 'a hut stands on the wrong side of the river', next: 'Now each of the {n} gives its copy to one new phone, and nothing goes wrong.' }
  ];
  var COUNT = { 9: 'Nine', 10: 'Ten', 11: 'Eleven' };
  // the tree of the copies, drawn from the first one down: an arrow goes from a copy to the one that was made from it
  function family(tree, thick, caption) {
    var nodes = {}, links = [], x = 0;
    function draw(v, depth) {
      var kids = tree.kids[v], at = kids.map(function (k) { return draw(k, depth + 1); });
      var mid = kids.length ? (at[0] + at[at.length - 1]) / 2 : (x += 10.5);
      nodes[v] = { at: [mid, 4 + depth * 12.5], kind: 'dot', 'in': v };
      if (has(thick, v)) nodes[v].on = true;
      kids.forEach(function (k) { links.push({ a: v, b: k, arrow: 'to' }); });
      return mid;
    }
    draw(tree.first, 0);
    return NET({ p: 'net', nodes: nodes, links: links, cap: caption });
  }
  // Of the 60, the first mistake is in one copy in 12, in two in 12, in three in 12, in four in 12, and in five or six in 12
  kind('A2.2.3', {
    id: 'slip', q: 2, land: 1, form: 'Sabo', bug: true, tag: 'one copy with a mistake in it', keeps: 'whoever has a copy gives it on', list: range(0, 60),
    make: function (r, item) {
      var s = COPIES[item % 5], size = (item + Math.floor(item / 5)) % 5 + 1, n = r.pick([9, 10, 11]);
      var it = until(function () {
        var names = r.shuffle(r.sample('ABCDEFGHJKLMNPRSTUVWXYZ'.split(''), n)), kids = {}, from = {};
        names.forEach(function (v, i) { kids[v] = []; if (i) { from[v] = names[r.int(Math.max(0, i - 5), i - 1)]; kids[from[v]].push(v); } });
        function below(v) { return kids[v].reduce(function (out, k) { return out.concat(below(k)); }, [v]); }
        var X = r.pick(names.slice(1)), Y = r.pick(names.slice(1)), bad = below(X).sort(), wrong = below(Y).sort(), most = Math.max.apply(null, names.map(function (v) { return kids[v].length; }));
        if (most > 3 || X === Y || (size < 5 ? bad.length !== size : bad.length < 5 || bad.length > 6)) return false;
        if (wrong.length < 3 || wrong.length > 5 || has(bad, Y) || (has(wrong, X) && r.bool(0.7)) || (wrong[0] === Y && r.bool(0.6))) return false;
        return { first: names[0], kids: kids, from: from, all: names.slice().sort(), X: X, Y: Y, bad: bad, wrong: wrong };
      });
      var X = it.X, Y = it.Y, up = it.from[Y], A = 'The lost ' + s.lost + ': ', B = 'The wrong one: ', C = cap(s.thing) + ': ', next = it.kids[X], w = it.bad.length;
      function fill(x) { return x.replace('{N}', COUNT[n]).replace('{n}', n).replace('{X}', X); }
      function chain(a) { return a.length < 2 ? a[0] : a.slice(0, -1).join(', ') + ', and ' + a[a.length - 1]; }
      function told(v) { return it.kids[v].length ? ['from ' + v + ' came ' + and(it.kids[v])].concat([].concat.apply([], it.kids[v].map(told))) : []; }
      return {
        spec: { copies: it.all.map(function (v) { return [v, it.from[v] || null]; }), lost: X, wrong: it.wrong },
        stem: [
          P(fill(s.open) + ' ' + s.rule),
          TABLE([s.one, s.head], it.all.map(function (v) { return [v, it.from[v] || 'nobody: it is the first one']; })),
          P(fill(s.slip))
        ],
        parts: [
          part(cap(s.on) + ' which of the ' + n + ' ' + s.thing + ' is that ' + s.lost + ' missing? Type all their letters.', [
            [setOf('the ' + s.lost + ' is missing ' + s.on, it.bad, [
              [less(it.bad, [X]), A + 'what about ' + X + ' itself?'], w > 1 && [[X], A + 'who got a copy from ' + X + '?'], next.length && w > next.length + 1 && [[X].concat(next), A + 'did any of these hand their copy on?'],
              [it.bad.concat([it.from[X]]), A + 'does a mistake go back to the older copy?'], [it.all, A + 'was every copy made from ' + X + ', or from one that came from it?']
            ].filter(function (x) { return x && x[0].length; }))]
          ], {
            why: w > 1 ? cap(chain(told(X))) + '. Had all the others come straight from ' + it.first + ', the ' + s.lost + ' would be missing only ' + s.on + ' ' + X + '.' : 'No copy came from ' + X + ', so the mistake stays there.',
            show: [family(it, it.bad, cap(s.thing) + '. Thick circle: the ' + s.lost + ' is missing')]
          }),
          part(cap(s.on) + ' the ' + s.thing + ' ' + and(it.wrong) + ', and ' + s.on + ' no others, ' + s.other + '. ' + (s.on === 'in' ? 'In' : 'On') + ' which one did that start?', [
            [pick('it started ' + s.on, it.all, Y, less(it.all, [Y]).map(function (v) { return [v, B + (has(it.wrong, v) ? 'where did ' + v + ' get its copy from? Was it right there?' : v + ' is not in the list.')]; }))]
          ], { why: Y + ' has it from ' + up + ', and there it is still right. All the others in the list go back to ' + Y + '.' }),
          part(fill(s.next) + ' ' + cap(s.on) + ' how many of the ' + 2 * n + ' ' + s.thing + ' is the ' + s.lost + ' missing, and ' + s.on + ' how many is it there?', [
            [num('missing', 2 * w, [[w, C + 'that is how many there are now. What does each of them give on?'], [w + 1, C + 'does only one of them give it on?'], [w + n, C + 'do the good copies lose it, too?'], [2 * (n - w), C + 'that is how many are complete.']]), num('there', 2 * (n - w), [[n - w, C + 'that is how many are complete now. And after the next copies?'], [2 * w, C + 'that is how many lack it.'], [2 * n, C + 'that is all of them.']])]
          ], { why: 'The new ones are like the old ones. So both numbers double: 2 × ' + w + ' = ' + 2 * w + ', and 2 × ' + (n - w) + ' = ' + 2 * (n - w) + '.' })
        ]
      };
    }
  });

  // ---------- question 3: a file in pieces, and who has which ----------
  var PIECES = [
    { who: 'village cinemas', one: 'cinema', some: 'cinemas', get: 'want a film for Saturday' }, { who: 'shanty choirs', one: 'choir', some: 'choirs', get: 'want the recording of an old sailors’ song' },
    { who: 'embassies', one: 'embassy', some: 'embassies', get: 'want a file of photos for an exhibition' }, { who: 'language schools', one: 'school', some: 'schools', get: 'want a radio course in Icelandic' }
  ];
  var FEW = { 3: 'Three', 4: 'Four', 5: 'Five' }, ABC = ['A', 'B', 'C', 'D', 'E'];
  // Of the 60, nobody has one of the pieces in 24, two of them in 12, and every piece is somewhere in 24. When one more goes away, no piece is lost in 20, one in 20 and two in 20
  var NOBODY = [0, 1, 0, 2, 1];
  kind('A2.2.3', {
    id: 'parts', q: 3, land: 2, form: 'Zhng it', tag: 'it is handed on in parts', keeps: 'one file, and all of them want it', list: range(0, 60),
    make: function (r, item) {
      var s = PIECES[(item + Math.floor(item / 20)) % 4], none = NOBODY[item % 5], go = Math.floor(item / 5) % 3, t = r.pick([5, 10, 15, 20, 30]);
      var it = until(function () {
        var n = r.int(5, 8), p = r.int(3, 5), full = r.pick([0.35, 0.5, 0.65]), has1 = range(0, p).map(function () { return range(0, n).map(function () { return r.bool(full) ? 1 : 0; }); }), away = r.int(0, p - 1);
        function sum(a) { return a.reduce(function (x, y) { return x + y; }, 0); }
        function lost(rows) { return range(1, n + 1).filter(function (i) { return !rows.some(function (x) { return x[i - 1]; }); }); }
        var gaps = lost(has1), rest = lost(has1.filter(function (x, i) { return i !== away; }));
        if (gaps.length !== none || rest.length !== none + go || has1.some(function (x) { return !sum(x) || sum(x) === n; }) || new Set(has1.map(String)).size < p) return false;
        return { n: n, p: p, rows: has1, away: away, gaps: gaps, rest: rest, missing: n * p - sum(has1.map(sum)) };
      });
      var n = it.n, p = it.p, X = ABC[it.away], A = 'The server: ', B = 'Only from the server: ', C = 'Without ' + X + ': ', only = less(it.rest, it.gaps);
      function owners(i, but) { return ABC.slice(0, p).filter(function (v, k) { return it.rows[k][i - 1] && v !== but; }); }
      function words(a) { return many(a.length, 'piece', 'pieces').replace(/^1 /, 'piece ').replace(/^\d+ /, 'pieces ').replace(/ pieces?$/, '') + ' ' + and(a); }
      return {
        spec: { bits: it.rows.map(function (x) { return x.join(''); }), seconds: t, away: it.away },
        stem: [
          P(FEW[p] + ' ' + s.who + ', A to ' + ABC[p - 1] + ', ' + s.get + '. The file is cut into ' + n + ' pieces. A server has all of them, and each ' + s.one + ' has got some by now.'),
          P('The computers of the ' + s.some + ' tell each other in bits what they have: the first bit from the left stands for piece 1, the last one for piece ' + n + ', and a 1 means that the piece is there.'),
          NET({ p: 'bits', n: n, rows: it.rows.map(function (x, i) { return { name: ABC[i], bits: x.join('') }; }), cap: 'What each ' + s.one + ' has' })
        ],
        parts: [
          part('The server sends every missing piece itself, one after the other, and a piece takes ' + t + ' seconds. After how many seconds do all the ' + s.some + ' have the whole file?', [
            [num('the server alone', it.missing * t, [[it.missing, A + 'so many pieces are missing. How long does each one take?'], [(n * p - it.missing) * t, A + 'does a 0 or a 1 mean that a piece is missing?'], [n * p * t, A + 'some of the pieces are there already.'], [n * t, A + 'one piece may be missing at several places. Count each of them.']], { u: 's' })]
          ], { why: 'There are ' + it.missing + ' zeros, and ' + it.missing + ' × ' + t + ' = ' + nf(it.missing * t) + '.' }),
          part('Go back to the picture. Now the ' + s.some + ' hand pieces on to each other. Which pieces can still come only from the server? Type their numbers, or none.', [
            [setOf('only from the server', it.gaps, [it.gaps.length && [['none'], B + 'look down each column. Is there a 1 in every one?'], !it.gaps.length && [it.rest, B + 'is the piece nowhere else?'], [range(1, n + 1), B + 'a piece that one of them has can be handed on.'], it.rest.length > it.gaps.length && it.gaps.length && [it.rest, B + 'one of these pieces is there once. Can it be handed on?'],
              [range(1, n + 1).filter(function (i) { return owners(i).length === p; }), B + 'these are the pieces that everybody has.'], [range(1, n + 1).filter(function (i) { return owners(i).length === 1; }), B + 'one of them has such a piece. Can it be handed on?']
            ].filter(function (x) { return x && x[0].length; }))]
          ], { why: it.gaps.length ? 'In the ' + (it.gaps.length === 1 ? 'column' : 'columns') + ' of ' + words(it.gaps) + ' there are only zeros.' : 'There is a 1 in every column, so somebody has each of the pieces.', show: [TABLE(['piece', 'who has it'], range(1, n + 1).map(function (i) { return [String(i), owners(i).join(', ') || 'only the server']; }))] }),
          part('Go back to the picture once more. The server is switched off, and so is the computer of ' + X + '. Which pieces can the others not get now? Type their numbers, or none.', [
            [setOf('the others cannot get', it.rest, [it.rest.length && [['none'], C + 'cross out its row, and look down the columns again.'], go && it.gaps.length && [it.gaps, C + 'had ' + X + ' a piece that nobody else has?'], it.gaps.length && go && [only, C + 'the server is off, too. What did only the server have?'],
              [range(1, n + 1).filter(function (i) { return it.rows[it.away][i - 1]; }), C + 'did only ' + X + ' have each of these?'], [range(1, n + 1), C + 'the others still have some pieces.']
            ].filter(function (x) { return x && x[0].length; }))]
          ], { why: (go ? 'Only ' + X + ' had ' + words(only) : 'Whatever ' + X + ' had, somebody else has, too') + (it.gaps.length ? ', and only the server had ' + words(it.gaps) : '') + '.' })
        ]
      };
    }
  });

  // ---------- question 5: one line to the internet, and many that want the same file ----------
  // nets: the names of its networks, file: what every device needs
  var HOUSES = [
    { the: 'A hotel', all: 'TV sets', one: 'TV set', nets: ['the tower', 'the old house', 'the garden rooms', 'the restaurant'], file: 'a new program of {m} MB' },
    { the: 'A news agency', all: 'laptops', one: 'laptop', nets: ['news', 'sport', 'photos', 'weather'], file: 'an update of {m} MB' },
    { the: 'A courthouse', all: 'computers', one: 'computer', nets: ['the judges', 'the courtrooms', 'the archive', 'the front desk'], file: 'an update of {m} MB' },
    { the: 'A ferry port', all: 'screens', one: 'screen', nets: ['the ticket hall', 'the quays', 'the car park', 'the waiting room'], file: 'a film of {m} MB about the new ferry' }
  ];
  // Of the 60, the place has two networks in 20, three in 20 and four in 20
  kind('A2.2.3', {
    id: 'house', q: 5, land: 3, form: 'Compare', tag: 'where the copies come from', keeps: 'one line to the internet', list: range(0, 60),
    make: function (r, item) {
      var s = HOUSES[(item + Math.floor(item / 12)) % 4], f = 2 + item % 3;
      var it = until(function () {
        var has1 = range(0, f).map(function () { return 5 * r.int(2, 24); }), n = has1.reduce(function (a, b) { return a + b; }, 0), mb = r.pick([150, 200, 250, 300, 400, 450, 500, 600, 750, 800, 900, 1200, 1500]), speed = r.pick([50, 100, 200, 250, 300, 400, 500, 800, 1000]);
        var min = n * mb * 8 / speed / 60;
        return new Set(has1).size === f && min % 1 === 0 && min >= 4 && min <= 180 && n * mb % 100 === 0 && { nets: has1, n: n, mb: mb, speed: speed, min: min };
      });
      var n = it.n, mb = it.mb, A = 'Each for itself: ', B = 'Over the line: ', C = 'Inside: ', each = gb(n * mb), few = gb(f * mb), inside = gb((n - f) * mb);
      return {
        spec: { nets: it.nets, megabytes: mb, speed: it.speed },
        stem: [
          P(s.the + ' has ' + n + ' ' + s.all + ' in ' + ['two', 'three', 'four'][f - 2] + ' networks, and one line of ' + nf(it.speed) + ' Mbps to the internet for all of them. Each ' + s.one + ' needs ' + s.file.replace('{m}', nf(mb)) + '. (1 MB is 8 megabits, 1 GB is 1,000 MB.)'),
          TABLE(['network', s.all], it.nets.map(function (x, i) { return [s.nets[i], String(x)]; }))
        ],
        parts: [
          part('Each ' + s.one + ' fetches it from a server on the internet. How much comes over the line, and how long does that take at least?', [
            [num('over the line', each, [[n * mb, A + 'that is in MB.'], [gb(mb), A + 'that is for one ' + s.one + '.'], [few, A + 'every ' + s.one + ' fetches its own.'], [gb(n * mb * 8), A + 'that is in gigabits. How many bits does a byte have?']], { u: 'GB' })],
            [num('at least', it.min, [[it.min / 8, A + 'the line is measured in megabits, and the file in megabytes.'], [it.min * 60, A + 'that is in seconds.'], [it.min / n, A + 'that is for one ' + s.one + '.']], { u: 'min' })]
          ], { why: n + ' × ' + nf(mb) + ' = ' + nf(n * mb) + ' MB, or ' + nf(each) + ' GB. Times 8, that is ' + nf(n * mb * 8) + ' megabits, and ' + nf(n * mb * 8) + ' ÷ ' + nf(it.speed) + ' = ' + nf(it.min * 60) + ' seconds, or ' + it.min + ' minutes.' }),
          part('Now the ' + s.all + ' hand it on, but only inside their own network. In each network, one ' + s.one + ' fetches it, and the others get it from each other. How much comes over the line?', [
            [num('over the line', few, [[f * mb, B + 'that is in MB.'], [gb(mb), B + 'does one network hand it on to the next?'], [each, B + 'how many ' + s.all + ' still fetch it?'], [inside, B + 'that much is handed on inside. What comes in from outside?']], { u: 'GB' })]
          ], { why: 'It comes in once for each network: ' + f + ' × ' + nf(mb) + ' = ' + nf(f * mb) + ' MB, or ' + few + ' GB.' }),
          part('How much do the ' + s.all + ' send to each other then?', [
            [num('inside', inside, [[(n - f) * mb, C + 'that is in MB.'], [each, C + 'some of them get it over the line.'], [gb((n - 1) * mb), C + 'how many of them get it over the line?'], [few, C + 'that comes over the line. How many get it from a neighbour?'], [0, C + 'how does it get to all the others?']], { u: 'GB' })]
          ], { why: 'Every ' + s.one + ' still needs a whole copy. ' + f + ' copies come over the line, and ' + n + ' − ' + f + ' = ' + (n - f) + ' come from a neighbour: ' + (n - f) + ' × ' + nf(mb) + ' = ' + nf((n - f) * mb) + ' MB, or ' + nf(inside) + ' GB. The cables inside have more to do now.' })
        ]
      };
    }
  });

  // ---------- question 6: may two copies differ for some minutes? ----------
  var WORKS = ['can: nothing ever changes', 'can: news may come late', 'cannot: two get the same one', 'cannot: one gets it twice', 'cannot: a stop comes too late'];
  // [the name, the data]: twelve for each of the five answers
  var DATA = [
    [['the bird', 'sound recordings from 1962 of a bird that has died out'], ['the heat', 'how warm it was at noon on each day of 1950'], ['the letters', 'photos of the letters that a queen wrote in 1820'], ['the newspaper', 'the pages of a newspaper from 3 May 1934'],
      ['the digits', 'the first million digits of the number pi'], ['the tales', 'fairy tales, word for word as they were printed in 1812'], ['the map', 'the map of a town, drawn in 1790'], ['the speech', 'the recording of a speech from 1936'],
      ['the log book', 'the log book of a steamship that sank in 1901'], ['the bridge', 'the plans of a bridge that was pulled down in 1955'], ['the race', 'who won which boat race in 1908'], ['the words', 'a dictionary of sailors’ words, printed in 1867']],
    [['the benches', 'benches with a fine view, and walkers add new ones'], ['the jokes', 'jokes that readers send in, with stars from other readers'], ['the orchids', 'tips for growing orchids, and anybody can add one'], ['the proverbs', 'proverbs in 30 languages, and people add more'],
      ['the clouds', 'photos of clouds that people take and upload'], ['the novels', 'what readers write about new novels'], ['the soups', 'soups from all over the world, and cooks add theirs'], ['the dialect', 'words of a dialect, and its speakers add more'],
      ['the walls', 'photos of painted walls that people take and upload'], ['the riddles', 'riddles that pupils write for other pupils'], ['the cats', 'funny names for cats, and owners add theirs'], ['the echoes', 'places with a good echo, and hikers add new ones']],
    [['the tables', 'which tables of a small restaurant are still free tonight'], ['the hut', 'which beds in a mountain hut are still free tonight'], ['the tents', 'which places on a camp site are still free'], ['the court', 'which hours on the only tennis court are still free'],
      ['the number plates', 'which number plates for cars nobody has taken yet'], ['the plane', 'which seats on a small plane are still free'], ['the clocks', 'which of the old clocks in a shop nobody has bought yet'], ['the lockers', 'which lockers at a swimming pool are still free'],
      ['the boats', 'which rowing boats are still free this afternoon'], ['the costumes', 'which costumes at a hire shop are still free for Saturday'], ['the dentist', 'which times at a dentist are still free tomorrow'], ['the garage', 'which places in a small garage are still free tonight']],
    [['the vouchers', 'which vouchers for one free cake have been used'], ['the rides', 'which tickets for one ride have been used'], ['the gift cards', 'how much money is left on each gift card'], ['the trees', 'who has had the one free tree for each household'],
      ['the pharmacy', 'which prescriptions have been used at a pharmacy'], ['the raffle', 'for which winning tickets the prize has been handed out'], ['the swims', 'how many swims are left on each card for ten swims'], ['the bottles', 'which slips for empty bottles have been paid out'],
      ['the museum', 'who has had the one free visit to a museum this month'], ['the film club', 'who has had the one free month of a film club'], ['the phone cards', 'how many minutes are left on each phone card'], ['the lunches', 'which lunch coupons of a congress have been used']],
    [['the key cards', 'which stolen key cards must not open a door any more'], ['the medicine', 'which medicine must not be sold from this minute on'], ['the bank cards', 'which stolen bank cards must not work any more'], ['the lifts', 'which lifts must not be used, because a rope is damaged'],
      ['the blood', 'which bags of blood must not be used in any hospital'], ['the beaches', 'which beaches are closed because a shark was seen'], ['the fair', 'which rides of a fair are closed because a screw is loose'], ['the power lines', 'which power lines must stay off while people work on them'],
      ['the baby food', 'which jars of baby food must not be sold any more'], ['the passports', 'which stolen passports must not let anybody in any more'], ['the cranes', 'which cranes must stand still, because somebody is below'], ['the river', 'which roads are closed because the river is rising']]
  ];
  // a hint for each right answer (row) and each other one that is chosen (column)
  var WHYNOT = [
    [null, 'can anything new come here?', 'does anybody take something away from others here?', 'does anything here get used up?', 'is there anything to stop?'],
    ['does nobody add anything?', null, 'does anybody take something away from others here?', 'does anything here get used up?', 'who comes to harm when something new arrives late?'],
    ['what happens when somebody takes one?', 'two people look into two copies in the same minute. What do they read?', null, 'do two people want one thing, or does one person come back?', 'does something have to stop here, or is it given to one of many?'],
    ['does it look the same tomorrow?', 'somebody has had it here and goes straight to the next place. What does the copy there say?', 'do two people want one thing, or does one person come back?', null, 'must it stop for everybody, or only for those who have had it?'],
    ['was it like that yesterday, too?', 'what can happen to somebody who reads an old copy?', 'is the danger that two people want it, or that it is used at all?', 'is the danger that it is used twice, or that it is used at all?', null]
  ];
  var BECAUSE = ['An old copy is as good as a new one.', 'For some minutes, a few people do not see the newest one. Nobody comes to harm.', 'Two copies can both say that it is still to be had.', 'The copy at the next place does not know yet.', 'Where the news has not arrived, it goes on.'];
  // Each of the 60 questions has four of the five answers, and each answer is left out in 12. Each of the 60 services comes four times
  kind('A2.2.3', {
    id: 'differ', q: 6, land: 3, form: 'Can or not?', tag: 'the data', keeps: 'many users, and no server', list: range(0, 60),
    make: function (r, item) {
      var out = item % 5, b = Math.floor(item / 5), four = r.shuffle(less(range(0, 5), [out]).map(function (c) { return { c: c, d: DATA[c][(b * [1, 5, 7, 11, 1][c] + [0, 3, 1, 4, 2][(out + c) % 5] * (c + 1) + c) % 12] }; }));
      return {
        spec: { data: four.map(function (x) { return x.d[1]; }) },
        stem: [
          P('Four services want to do without a server. Every user’s computer keeps a copy of the data and passes news on to the others, so two copies may differ for some minutes. People act at once on what their copy says.'),
          TABLE(['', 'the data'], four.map(function (x) { return [x.d[0], x.d[1]]; }))
        ],
        parts: [
          part('Can that work? Choose the answer with the reason that fits best.', four.map(function (x) {
            return [pick(x.d[0], WORKS, WORKS[x.c], range(0, 5).filter(function (k) { return k !== x.c; }).map(function (k) { return [WORKS[k], cap(x.d[0]) + ': ' + WHYNOT[x.c][k]]; }))];
          }), { why: 'The question is always the same: what can go wrong while one copy is some minutes old?', show: [TABLE(['', 'works', 'because'], four.map(function (x) { return [x.d[0], x.c < 2 ? 'yes' : 'no', BECAUSE[x.c]]; }))] })
        ]
      };
    }
  });

  // ---------- question 7: the server is off for a while ----------
  // one: a session, all: several of them, goes: what is sent, two: who they are
  var APPS = [
    { one: 'duet', all: 'duets', goes: 'the sound', open: 'With an app, two musicians in two towns play a duet together.' },
    { one: 'lesson', all: 'lessons', goes: 'the picture', open: 'With an app, a piano teacher at home hears and sees a pupil far away.' },
    { one: 'game', all: 'games', goes: 'each move', open: 'With an app, two people in two countries play draughts against each other.' },
    { one: 'story', all: 'stories', goes: 'the voice', open: 'With an app, people who travel a lot read their children a bedtime story.' },
    { one: 'drawing', all: 'drawings', goes: 'each line', open: 'With an app, two people in two places draw on one sheet.' }
  ];
  function clock(m) { return (7 + Math.floor(m / 60)) + '.' + ('0' + m % 60).slice(-2); }
  // Of the 60, nothing breaks off in 12, one in 18, two in 18 and three in 12. None is kept from beginning in 12, one in 24 and two in 24
  var BREAK = [0, 1, 2, 3, 1, 2, 0, 1, 2, 3], LATE = [1, 2, 0, 1, 2];
  kind('A2.2.3', {
    id: 'server', q: 7, land: 3, form: 'Why like that?', tag: 'what the server still does', keeps: 'two peers that talk', list: range(0, 60),
    make: function (r, item) {
      var s = APPS[(item + Math.floor(item / 10)) % 5], cut = BREAK[item % 10], late = LATE[Math.floor(item / 2) % 5];
      var it = until(function () {
        var on = 5 * r.int(6, 12), back = on + 5 * r.int(4, 8), goOn = r.int(1, 3), rows = [];
        function add(k, f) { range(0, k).forEach(function () { rows.push(f()); }); }
        function row(a, b, way) { return { from: a, to: b, way: way }; }
        add(cut, function () { return row(on - r.int(4, 40), on + r.int(4, 45), 'over the server'); });
        add(goOn, function () { return row(on - r.int(4, 40), on + r.int(4, 45), 'straight'); });
        add(late, function () { var a = r.int(on + 3, back - 3); return row(a, a + r.int(15, 45), r.pick(['straight', 'straight', 'over the server'])); });
        add(7 - rows.length, function () { var a, w = r.pick(['straight', 'over the server']); if (r.bool()) { a = r.int(0, on - 20); return row(a, r.int(a + 12, on - 4), w); } a = r.int(back + 3, back + 20); return row(a, a + r.int(15, 40), w); });
        if (rows.length !== 7 || rows.some(function (x) { return x.from < 0 || x.to - x.from < 12 || x.to > 155; }) || new Set(rows.map(function (x) { return x.from; })).size < 7) return false;
        return { on: on, back: back, rows: rows.sort(function (a, b) { return a.from - b.from; }) };
      });
      var on = it.on, back = it.back, NAMES = 'ABCDEFG'.split('');
      it.rows.forEach(function (x, i) { x.name = NAMES[i]; });
      function those(f) { return it.rows.filter(f).map(function (x) { return x.name; }); }
      var running = those(function (x) { return x.from < on && x.to > on; }), broken = those(function (x) { return x.from < on && x.to > on && x.way !== 'straight'; }), straight = less(running, broken), kept = those(function (x) { return x.from > on && x.from < back; });
      var over = those(function (x) { return x.way !== 'straight'; }), A = 'Cannot begin: ', B = 'Break off: ', C = 'All over the server: ';
      function bar(x) { return { from: x.from, to: has(broken, x.name) ? on : x.to, on: x.way !== 'straight', lost: has(broken, x.name) }; }
      return {
        spec: { off: [on, back], rows: it.rows.map(function (x) { return { from: x.from, to: x.to, way: x.way }; }) },
        stem: [
          P(s.open + ' The server of the app has two jobs. **1** At the beginning it tells each device where to find the other one. Without that, no ' + s.one + ' can begin. **2** Where a firewall lets nothing in, ' + s.goes + ' goes over the server all the time. Everywhere else it goes straight from one device to the other.'),
          P('Here are the plans for one evening. From **' + clock(on) + ' to ' + clock(back) + ' p.m.** the server is off.'),
          TABLE([s.one, 'from', 'to', s.goes + ' goes'], it.rows.map(function (x) { return [x.name, clock(x.from), clock(x.to), x.way]; }))
        ],
        parts: [
          part('Which ' + s.all + ' cannot begin on time? Type their letters, or none.', [
            [setOf('cannot begin', kept, [kept.length && [['none'], A + 'which of them want to begin while the server is off?'], [running, A + 'these have begun before ' + clock(on) + '.'], [running.concat(kept), A + 'some of these have begun before ' + clock(on) + '.'],
              [less(kept, those(function (x) { return x.way === 'straight'; })), A + 'who tells the devices where to find each other, also when ' + s.goes + ' goes straight?'], [over, A + 'look at the time at which each of them begins.'], [broken, A + 'these have begun before ' + clock(on) + '.']
            ].filter(function (x) { return x && x[0].length; }))]
          ], { why: kept.length ? and(kept) + (kept.length === 1 ? ' begins' : ' begin') + ' while the server is off. Nobody tells the devices where to find each other, and it does not matter which way ' + s.goes + ' would go.' : 'Nobody wants to begin between ' + clock(on) + ' and ' + clock(back) + '.' }),
          part('Which ones break off in the middle? Type their letters, or none.', [
            [setOf('break off', broken, [broken.length && [['none'], B + 'which ' + s.all + ' are on at ' + clock(on) + ', and go over the server?'], straight.length && [running, B + 'for some of these, the devices do not need the server any more. For which?'], [straight, B + 'what do two devices need when they have found each other, and ' + s.goes + ' goes straight?'],
              [over, B + 'are all of these on at ' + clock(on) + '?'], [kept, B + 'these have not begun yet.'], [broken.concat(kept), B + 'some of these have not begun yet.']
            ].filter(function (x) { return x && x[0].length; }))]
          ], {
            why: (broken.length ? and(broken) + (broken.length === 1 ? ' is on at ' + clock(on) + ' and goes' : ' are on at ' + clock(on) + ' and go') + ' over the server. ' : 'None of those that are on at ' + clock(on) + ' goes over the server. ') + and(straight) + (straight.length === 1 ? ' goes' : ' go') + ' straight, and nobody there notices that the server is off.',
            show: [NET({ p: 'minutes', from: 0, to: 160, u: 0.35, head: 5, unit: '', scale: range(0, 6).map(function (i) { return [i * 30, clock(i * 30)]; }), rule: [[on, 'off'], [back, 'on']], rows: it.rows.map(function (x) { return { name: x.name, bars: has(kept, x.name) ? [] : [bar(x)] }; }), cap: 'The evening. A cross: it breaks off. Filled: over the server' })]
          }),
          part('The app could send everything over its server, in every ' + s.one + '. How many would break off in the middle then?', [
            [num('would break off', running.length, [[broken.length, C + 'those that go straight now would need the server, too.'], [straight.length, C + 'that is how many go straight. Who else is on at ' + clock(on) + '?'], [7, C + 'are all seven on at ' + clock(on) + '?'], [running.length + kept.length, C + 'a ' + s.one + ' that has not begun cannot break off.'], [kept.length, C + 'that is how many cannot begin.']])]
          ], { why: 'At ' + clock(on) + ', ' + running.length + ' ' + (running.length === 1 ? s.one + ' is' : s.all + ' are') + ' on: ' + and(running) + '.' })
        ]
      };
    }
  });
});
