/* The fresh questions of unit A4.2.2, feature selection. Only the page of this unit loads this script: see "Fresh questions" in site/README.md.
   This unit prints no program. tools/fresh/a4_0202.py answers each question again from the tables, the logs and the words that stand on the page.
   All numbers are made up. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, seq = K.seq, P = K.P, TABLE = K.TABLE, range = K.range, many = K.many;
  K.listings('A4.2.2', {}, {});

  function until(f) { var tries = 0, x; do { x = f(); tries += 1; if (tries > 60000) throw new Error('no question after 60,000 tries'); } while (!x); return x; }
  function others(all, right) { return all.filter(function (x) { return x !== right; }); }
  function has(a, x) { return a.indexOf(x) >= 0; }
  function uniq(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }); }
  function total(a) { return a.reduce(function (x, y) { return x + y; }, 0); }
  function least(a) { return Math.min.apply(null, a); }
  function and(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function cap(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
  function said(t) { return '“' + t + '”'; }
  function wrong(n) { return many(n, 'mistake', 'mistakes'); }
  function setOf(label, right, traps) { var f = seq(label, right.slice().sort(), traps.map(function (w) { return [w[0].slice().sort(), w[1]]; })); f.set = true; f.d = and(right); return f; }      // a row whose order does not count, so that one set has one hint

  // ---------- question 1: two columns, and the best cut through each ----------
  // up: which of the two words has the higher values (0 or 1). lo: the first value of the table
  var CUTS = [
    { say: 'Somebody has crossed the wet sand with bare feet. A program looks at the prints and says whether this person walked or ran.', seen: function (n) { return 'A camera filmed these ' + n + ' people, so it is known what each of them did.'; }, two: ['walked', 'ran'],
      cols: [{ id: 'heel', is: 'the depth of the heel in mm', lo: 4, up: 0 }, { id: 'toes', is: 'the depth of the toes in mm', lo: 3, up: 1 }, { id: 'step', is: 'the length of a step in tens of centimetres', lo: 5, up: 1 }, { id: 'lane', is: 'centimetres between the left prints and the right ones', lo: 6, up: 0 }, { id: 'sand', is: 'how far the sand flew back, in tens of centimetres', lo: 1, up: 1 }] },
    { say: 'Somebody throws flat stones over a lake. A program wants to know before the throw which stones jump five times or more, and which ones sink early.', seen: function (n) { return n + ' stones have been thrown, and somebody counted.'; }, two: ['jumps', 'sinks'],
      cols: [{ id: 'thickness', is: 'the thickness in mm', lo: 6, up: 1 }, { id: 'width', is: 'the width in cm', lo: 4, up: 0 }, { id: 'weight', is: 'the weight in tens of grams', lo: 3, up: 0 }, { id: 'corners', is: 'the number of corners', lo: 1, up: 1 }, { id: 'bumps', is: 'the number of bumps on the lower side', lo: 1, up: 1 }] },
    { say: 'A ship sends sound to the bottom of the sea, and the echo draws every bump down there. A program says whether a bump is a wreck or a rock.', seen: function (n) { return 'Divers have been at ' + n + ' bumps and looked.'; }, two: ['wreck', 'rock'],
      cols: [{ id: 'edges', is: 'the number of straight edges', lo: 1, up: 0 }, { id: 'height', is: 'the height in metres', lo: 2, up: 1 }, { id: 'length', is: 'the length in tens of metres', lo: 1, up: 0 }, { id: 'echo', is: 'how strong the echo is, from 2 to 8', lo: 2, up: 0 }, { id: 'sand', is: 'the sand that lies on it, in tens of centimetres', lo: 1, up: 1 }] }
  ];
  // what a cut before place t of the list of values leaves: the two sides, and the mistakes on each
  function cutAt(c, t) {
    var l = [total(c.n[0].slice(0, t)), total(c.n[1].slice(0, t))], r = [total(c.n[0].slice(t)), total(c.n[1].slice(t))];
    return { l: l, r: r, left: Math.min(l[0], l[1]), right: Math.min(r[0], r[1]), all: Math.min(l[0], l[1]) + Math.min(r[0], r[1]) };
  }
  function countsFor(r, c, n) { // seven values, counted for the two words
    var out = [0, 1].map(function (w) {
      var row = range(0, 7).map(function () { return 0; });
      range(0, n[w]).forEach(function () { var a = r.int(0, 6), b = r.int(0, 6); row[w === c.up ? Math.max(a, b) : Math.min(a, b)] += 1; });
      return row;
    });
    return { id: c.id, is: c.is, up: c.up, values: range(c.lo, c.lo + 7), n: out };
  }
  function bestCut(c) {
    var cuts = range(1, 7).map(function (t) { return cutAt(c, t); }), low = least(cuts.map(function (x) { return x.all; })), at = cuts.map(function (x, i) { return x.all === low ? i : -1; }).filter(function (i) { return i >= 0; });
    return { t: at[0] + 1, from: c.values[at[0] + 1], alone: at.length === 1, cuts: cuts, here: cuts[at[0]], all: low };
  }
  kind('A4.2.2', {
    id: 'cut', q: 1, land: 1, form: 'Trace', tag: 'the column', keeps: 'one cut, two sides', list: range(0, 60),
    make: function (r, item) {
      var s = CUTS[item % 3], sort = [0, 1, 2, 3, 0, 1, 2, 3, 0, 1, 2, 3, 0, 1, 2, 0, 1, 2, 0, 0][Math.floor(item / 3)];      // 0: both tables are kept, 1: the first, 2: the second, 3: neither
      var it = until(function () {
        var n = [r.int(10, 13), r.int(10, 13)], two = r.sample(range(0, 5), 2).sort(), none = Math.min(n[0], n[1]), c = two.map(function (i) { return countsFor(r, s.cols[i], n); }), b = c.map(bestCut);
        if (c.some(function (x) { return range(0, 7).some(function (i) { return x.n[0][i] + x.n[1][i] === 0; }); })) return null;
        if (b.some(function (x) { return !x.alone || x.all < 2 || x.all > none - 4 || x.here.l[0] === x.here.l[1] || x.here.r[0] === x.here.r[1] || (x.here.l[0] > x.here.l[1]) === (x.here.r[0] > x.here.r[1]) || !x.here.left || !x.here.right; })) return null;
        var all = range(0, 5).map(function (i) { return i === two[0] ? b[0].all : i === two[1] ? b[1].all : r.int(2, none - 1); }), order = all.slice().sort(function (x, y) { return x - y; });
        if (order[1] === order[2] || uniq(all).length < 4) return null;
        var kept = range(0, 5).filter(function (i) { return all[i] <= order[1]; });
        if ((has(kept, two[0]) ? 0 : 2) + (has(kept, two[1]) ? 0 : 1) !== sort) return null;
        return { n: n, two: two, c: c, b: b, all: all, kept: kept, none: none };
      });
      function cutNum(k) {
        var c = it.c[k], b = it.b[k], lead = 'The cut: ';
        return num(c.id + ': so many or more', b.from, range(1, 7).filter(function (t) { return t !== b.t; }).map(function (t) { return [c.values[t], lead + 'this one leaves ' + wrong(b.cuts[t - 1].all) + '. Another one leaves fewer.']; })
          .concat([[c.values[0], lead + 'then nothing stands on its left side.'], [c.values[6] + 1, lead + 'then nothing stands on its right side.']]));
      }
      function wrongNum(k) {
        var b = it.b[k], lead = 'The mistakes: ', next = b.cuts.map(function (x) { return x.all; }).filter(function (x) { return x !== b.all; });
        return num(it.c[k].id + ': mistakes', b.all, [[b.here.left, lead + 'that is one side. What is wrong on the other?'], [b.here.right, lead + 'that is one side. What is wrong on the other?'], [it.none, lead + 'so many are left without any cut.'], [least(next), lead + 'there is a cut that leaves fewer.']]);
      }
      function sides(k) {
        var c = it.c[k], b = it.b[k], h = b.here;
        function side(name, v, bad) { return name + ': ' + s.two[0] + ' ' + v[0] + ', ' + s.two[1] + ' ' + v[1] + '. It says ' + said(v[0] > v[1] ? s.two[0] : s.two[1]) + ' and makes ' + wrong(bad) + '.'; }
        return side('On the left', h.l, h.left) + ' ' + side('On the right', h.r, h.right);
      }
      var pairs = []; range(0, 5).forEach(function (i) { range(i + 1, 5).forEach(function (j) { pairs.push([i, j]); }); });
      function name(p) { return s.cols[p[0]].id + ' and ' + s.cols[p[1]].id; }
      var right = name(it.kept), shown = name(it.two), pool = others(pairs.map(name), right), list = [right].concat(shown === right ? [] : [shown]);
      r.shuffle(others(pool, shown)).forEach(function (x) { if (list.length < 5) list.push(x); });
      list = pairs.map(name).filter(function (x) { return has(list, x); });
      var rest = range(0, 5).filter(function (i) { return !has(it.two, i); });
      return {
        spec: { two: s.two, tables: it.c.map(function (c) { return { id: c.id, values: c.values, rows: c.n }; }), others: rest.map(function (i) { return [s.cols[i].id, it.all[i]]; }), cols: s.cols.map(function (c) { return c.id; }), options: list },
        stem: [
          P(s.say + ' ' + s.seen(it.n[0] + it.n[1]) + ' Here they are counted for two columns.'),
          TABLE([it.c[0].id].concat(it.c[0].values.map(String)), [0, 1].map(function (w) { return [s.two[w]].concat(it.c[0].n[w].map(String)); }), cap(it.c[0].is)),
          TABLE([it.c[1].id].concat(it.c[1].values.map(String)), [0, 1].map(function (w) { return [s.two[w]].concat(it.c[1].n[w].map(String)); }), cap(it.c[1].is)),
          P('A cut asks one question, such as “' + it.c[0].values[2] + ' or more?”. Each side gets the word that is more frequent there. The others on that side are mistakes.')
        ],
        parts: [
          part('Find the best cut in the column **' + it.c[0].id + '**, and count its mistakes on both sides.', [[cutNum(0)], [wrongNum(0)]], { why: sides(0) }),
          part('Do the same in the column **' + it.c[1].id + '**.', [[cutNum(1)], [wrongNum(1)]], { why: sides(1) }),
          part('The best cuts through the other columns leave these mistakes: ' + and(rest.map(function (i) { return s.cols[i].id + ' ' + it.all[i]; })) + '. A filter keeps the two best of the five columns. Which two?', [[pick('it keeps', list, right, others(list, right).map(function (x) { return [x, 'Write the mistakes of its best cut beside each of the five columns. Which two numbers are the smallest?']; }))]],
            { why: 'In order: ' + s.cols.map(function (c, i) { return c.id + ' ' + it.all[i]; }).join(', ') + '.' })
        ]
      };
    }
  });

  // ---------- question 2: a wrapper, round by round ----------
  var SETS = ['A', 'B', 'C', 'D', 'AB', 'AC', 'AD', 'BC', 'BD', 'CD', 'ABC', 'ABD', 'ACD', 'BCD', 'ABCD'];
  function joined(s, c) { return (s + c).split('').sort().join(''); }
  function wrapper(m, all, first) { // the rounds of a wrapper that adds. first: what it takes in round 1 in place of the best (for a hint)
    var have = '', best = null, rounds = [];
    while (have.length < all.length) {
      var tries = all.filter(function (c) { return have.indexOf(c) < 0; }).map(function (c) { return { c: c, set: joined(have, c), n: m[joined(have, c)] }; });
      if (first && !have) tries = tries.filter(function (t) { return t.c === first; });
      var low = least(tries.map(function (t) { return t.n; })), good = tries.filter(function (t) { return t.n === low; }), better = best === null || low < best;
      rounds.push({ tries: tries, take: good[0], tie: good.length > 1, second: good[1], better: better });
      if (!better) break;
      have = good[0].set; best = low;
    }
    return { rounds: rounds, keeps: have, left: best, models: total(rounds.map(function (x) { return x.tries.length; })), stopped: !rounds[rounds.length - 1].better };
  }
  function bySize(m, size) { return SETS.filter(function (s) { return s.length === size; }).map(function (s) { return s + ' ' + m[s]; }).join(' · '); }
  var NIGHTS = [
    { say: 'Somebody gets up at night. A mat beside the bed has to say whether this person walks in their sleep or is only thirsty.', cols: ['the hour', 'the steps in a minute', 'the seconds at the edge of the bed', 'the lamp, on or off'], on: '40 new nights' },
    { say: 'The organ of a church has 2,000 pipes. A program has to say which of them need tuning.', cols: ['the warmth of the air', 'the age of the pipe', 'the length of the pipe', 'the dust in it'], on: '40 pipes that it did not know' },
    { say: 'An actor on a stage says nothing. Is that a pause, or has the actor forgotten the words? A program in the actor’s ear has to know when to whisper.', cols: ['the seconds of silence', 'the steps to the side', 'the place where the actor looks', 'the page of the play'], on: '40 new silences' }
  ];
  kind('A4.2.2', {
    id: 'rounds', q: 2, land: 1, form: 'Predict', tag: 'sets in place of single columns', keeps: 'the same four columns', list: range(0, 60),
    make: function (r, item) {
      var s = NIGHTS[item % 3], k = Math.floor(item / 3), stop = [2, 3, 4, 3, 3, 4, 2, 3, 4, 3][k % 10], tie = k >= 10;
      var it = until(function () {
        var m = {};
        SETS.forEach(function (x) {
          if (x.length === 1) { m[x] = r.int(9, 17); return; }
          var parts = x.split('').map(function (c) { return m[x.replace(c, '')]; });
          m[x] = Math.max(2, least(parts) + (x.length === 2 ? r.int(-5, 3) : x.length === 3 ? r.int(-4, 3) : r.int(-1, 3)));
        });
        var w = wrapper(m, ['A', 'B', 'C', 'D']);
        if (!w.stopped || w.rounds.length !== stop) return null;
        var kept = w.rounds.slice(0, -1), ties = kept.filter(function (x) { return x.tie; }).length;
        if (tie ? ties !== 1 : ties !== 0) return null;
        if (w.rounds.length > 2 && w.left > w.rounds[0].take.n - 3) return null;      // a second column has to be worth it
        return { m: m, w: w };
      });
      var m = it.m, w = it.w, one = w.rounds[0], two = w.rounds[1], low = least(SETS.map(function (x) { return m[x]; })), best = SETS.filter(function (x) { return m[x] === low; }), last = w.rounds[w.rounds.length - 1];
      var other = one.tie ? wrapper(m, ['A', 'B', 'C', 'D'], one.second.c).keeps : w.keeps, pairs = SETS.filter(function (x) { return x.length === 2; });
      var lowPair = least(pairs.map(function (x) { return m[x]; }));
      // why the wrapper never comes to the best set: a column that is not in this set came in, or the wrapper stopped before it
      var inside = w.rounds.slice(0, -1).map(function (x) { return x.take.c; }), strange = inside.filter(function (c) { return best[0].indexOf(c) < 0; })[0];
      var missed = best.length > 1 ? 'The wrapper never tried these sets.' : strange ? 'The wrapper never tried it: once ' + strange + ' is in, every set that it tries holds ' + strange + '.' : 'The wrapper never tried it, because it stopped before.';
      return {
        spec: { table: [1, 2, 3, 4].map(function (n) { return bySize(m, n); }) },
        stem: [
          P(s.say + ' It can choose from four columns: ' + and(s.cols.map(function (c, i) { return '**' + 'ABCD'.charAt(i) + '** ' + c; })) + '.'),
          P('A wrapper starts with no column. In each round it tries every column that is left: it adds this one, builds a model and counts the mistakes. It keeps the column with the fewest mistakes, and at a tie the one that comes first in the alphabet. When a round has made nothing better, it stops and stays with what it had before this round.'),
          TABLE(['set of', 'mistakes on ' + s.on], [1, 2, 3, 4].map(function (n) { return [['one', 'two', 'three', 'four'][n - 1], bySize(m, n).replace(/([A-D]) (\d)/g, '$1\u00a0$2')]; }), 'The mistakes of each set of columns')
        ],
        parts: [
          part('Round 1: which column does it keep?', [[pick('round 1', ['A', 'B', 'C', 'D'], one.take.c, others(['A', 'B', 'C', 'D'], one.take.c).map(function (c) { return [c, m[c] === one.take.n ? 'Two columns make the fewest mistakes. What does the wrapper do at a tie?' : 'Does another column alone make fewer mistakes than this one?']; }))]]),
          part('Round 2: of the sets that it tries now, how many mistakes does the best one make?', [[num('mistakes', two.take.n, [[one.take.n, 'That was round 1. In round 2 each set has two columns.'], [lowPair, 'Does the set with so few mistakes hold the column of round 1?'], [least(SETS.filter(function (x) { return x.length === 3; }).map(function (x) { return m[x]; })), 'That is a set of three columns. How many columns are in after round 2?']])]], { why: 'It tries ' + and(two.tries.map(function (t) { return t.set + ' ' + t.n; })) + '.' }),
          part('After which round does it stop?', [[num('round', w.rounds.length, range(1, 5).filter(function (x) { return x !== w.rounds.length; }).map(function (x) { return [x, x < w.rounds.length ? (x === 1 ? 'A single round cannot show yet that nothing gets better.' : x === w.rounds.length - 1 && x > 1 ? 'Was the best set of this round better than the one before it? Then the wrapper goes on.' : 'Compare the best set of this round with the best one of the round before.') : 'Did the round before this one make anything better?']; }))]], { why: 'The best set of round ' + w.rounds.length + ' makes ' + wrong(last.take.n) + ', and it had ' + w.left + ' before.' }),
          part('Which columns does it stay with? Type a comma between two letters.', [[setOf('columns', w.keeps.split(''), [[last.take.set.split(''), 'Did the last round make anything better?'], [w.keeps.length > 1 ? [w.keeps] : one.take.c.split(''), w.keeps.length > 1 ? 'Type a comma between two letters.' : ''], [one.take.c.split(''), 'That is what it has after round 1. What did round 2 find?'], [other.split(''), 'At a tie in round 1, which of the two comes in?']].concat(last.tries.map(function (x) { return [x.set.split(''), 'Did the last round make anything better?']; }), best.map(function (x) { return [x.split(''), 'This set is good. Does the wrapper ever try it?']; })))]], low < w.left ? { why: 'Of all sets in the table, ' + and(best) + (best.length === 1 ? ' makes' : ' make') + ' the fewest mistakes, ' + low + '. ' + missed } : undefined),
          part('How many models has it built in all its rounds?', [[num('models', w.models, [[w.models - last.tries.length, 'Did the last round build models, too?'], [4, 'That is round 1.'], [4 * w.rounds.length, 'After round 1 one column is in. How many are left to try in round 2?'], [w.rounds.length, 'In each round it builds a model for every column that is left.'], [15, 'That is every set in the table. Does the wrapper try them all?'], [w.keeps.length, 'That is how many columns it keeps.']])]], { why: w.rounds.map(function (x) { return x.tries.length; }).join(' + ') })
        ]
      };
    }
  });

  // ---------- question 4: four more columns ----------
  // Each column: [its words, what three old rows hold]. What they hold: [lowest, highest, step], or a list of words.
  // ok: known at that moment, and no other column says it. late: known only afterwards. same: the same in every row. twin: [words, which of the two columns, how]
  var MON = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], YESNO = ['yes', 'no'];
  function times(k) { return function (v) { return Math.round(v * k * 1000) / 1000; }; }
  function until24(v) { return 24 - v; }
  var JOBS = [
    { say: 'How many hours will somebody need to swim across a lake?', when: 'when the swimmer gets into the water', base: [['width of the lake in kilometres', [3, 14, 1]], ['warmth of the water in °C', [14, 23, 1]]],
      ok: [['age of the swimmer', [18, 59, 1]], ['wind at the start in km/h', [0, 24, 2]], ['long swims that this person has done before', [0, 9, 1]]],
      late: [['drinks that the swimmer had on the way', [2, 14, 1]], ['hour of the day on the other side', [11, 21, 1]], ['rests on the way', [0, 8, 1]]],
      same: [['what is crossed', 'a lake'], ['how the person crosses it', 'swims']], twin: [['width of the lake in metres', 0, times(1000)]] },
    { say: 'Somebody cuts twigs from a willow and puts each one into a glass of water. How many roots will a twig have after a month?', when: 'when the twig goes into the glass', base: [['length of the twig in cm', [8, 24, 1]], ['leaves on it', [1, 9, 1]]],
      ok: [['month of the cut', ['March', 'April', 'May', 'June', 'August']], ['thickness of the twig in mm', [3, 11, 1]], ['warmth of the room in °C', [16, 26, 1]]],
      late: [['days until the first root came', [6, 24, 1]], ['length of the longest root after a month, in mm', [9, 88, 1]], ['leaves that fell off in the glass', [0, 6, 1]]],
      same: [['tree that the twig comes from', 'willow'], ['what is in the glass', 'water']], twin: [['length of the twig in mm', 0, times(10)]] },
    { say: 'A mirror in the shape of a bowl collects the light of the sun and cooks rice. How many minutes will it take?', when: 'when the pot goes on', base: [['rice in the pot, in grams', [100, 600, 50]], ['hour of the day', [9, 16, 1]]],
      ok: [['warmth of the air in °C', [9, 33, 1]], ['width of the mirror in cm', [70, 150, 10]], ['part of the sky with clouds, in tenths', [0, 7, 1]]],
      late: [['minute in which the water began to boil', [9, 41, 1]], ['rice that was burnt, in grams', [0, 40, 5]], ['hour at which people began to eat', function (r, base) { return base[1].map(function (h) { return h + r.int(1, 3); }); }]],
      same: [['what makes the heat', 'the sun'], ['what is cooked', 'rice']], twin: [['rice in the pot, in kilograms', 0, times(0.001)], ['hours that are left until midnight', 1, until24]] },
    { say: 'A farmer sets a trap that catches mice alive. How many will be in it in the morning?', when: 'in the evening, when the trap is set', base: [['grams of cheese in the trap', [5, 40, 5]], ['metres from the trap to the barn', [2, 48, 1]]],
      ok: [['mice that were caught in the last seven nights', [0, 19, 1]], ['warmth outside in this evening, in °C', [1, 18, 1]], ['nights since the trap came to this place', [1, 12, 1]]],
      late: [['weight of all the mice in it, in grams', [16, 98, 1]], ['grams of cheese that were left in the morning', [0, 4, 1]], ['hour of the night at which the first mouse came', [1, 5, 1]]],
      same: [['what the trap catches', 'mice'], ['who sets the trap', 'the farmer']], twin: [['centimetres from the trap to the barn', 1, times(100)], ['kilograms of cheese in the trap', 0, times(0.001)]] },
    { say: 'Somebody stands beside a road and holds out a thumb for a ride. How many minutes will it take until a car stops?', when: 'when the person begins to wait', base: [['day of the week', MON], ['hour of the day', [6, 21, 1]]],
      ok: [['people who wait together', [1, 4, 1]], ['cars an hour on this road, counted last year', [20, 300, 10]], ['bags beside the road', [0, 5, 1]]],
      late: [['colour of the car that stopped', ['red', 'white', 'blue', 'black', 'grey']], ['cars that drove past before one stopped', [3, 96, 1]], ['what the driver said first', ['Where to?', 'Hop in!', 'Hello!', 'All of you?']]],
      same: [['what the person holds out', 'a thumb'], ['what the person wants', 'a ride']], twin: [['number of the day, with 1 for Monday', 0, function (v) { return MON.indexOf(v) + 1; }], ['hours that are left until midnight', 1, until24]] },
    { say: 'How many hours will it take until the knot of a shoelace comes open?', when: 'in the morning, when the knot is tied', base: [['length of the lace in cm', [60, 150, 5]], ['age of the lace in weeks', [1, 60, 1]]],
      ok: [['lessons of sport on the plan for this day', [0, 3, 1]], ['rain outside', YESNO], ['pairs of holes in the shoe', [4, 9, 1]]],
      late: [['steps until the knot came open', [900, 14000, 100]], ['what the person did when it came open', ['ran', 'danced', 'climbed', 'walked']], ['times that it was tied again on this day', [1, 5, 1]]],
      same: [['what is tied', 'a shoelace'], ['laces in the shoe', '1']], twin: [['length of the lace in mm', 0, times(10)], ['age of the lace in days', 1, times(7)]] },
    { say: 'How many weeks will a new string on a cello last?', when: 'on the day when the string goes on', base: [['hours that this cello is played in a week', [3, 30, 1]], ['price of the string in dollars', [15, 95, 5]]],
      ok: [['what the string is made of', ['steel', 'gut', 'nylon']], ['age of the cello in years', [2, 190, 1]], ['strings on this cello that broke last year', [0, 5, 1]]],
      late: [['what was played when it broke', ['a dance', 'a scale', 'a song', 'a waltz']], ['date on which the next new string was bought', ['9 May', '2 June', '30 July', '4 March', '17 April']], ['concerts that it was used in, all in all', [1, 29, 1]]],
      same: [['the instrument', 'a cello'], ['strings that a cello has', '4']], twin: [['minutes that this cello is played in a week', 0, times(60)], ['price of the string in cents', 1, times(100)]] },
    { say: 'Of a cake one piece is left, and nobody wants to be the one who takes the last piece. How many minutes will it lie there?', when: 'when only one piece is left', base: [['people in the room', [3, 28, 1]], ['weight of the piece in grams', [60, 240, 10]]],
      ok: [['kind of cake', ['apple', 'chocolate', 'lemon', 'carrot', 'cheese']], ['hour of the day', [12, 21, 1]], ['minutes since the cake was cut', [8, 75, 1]]],
      late: [['who took it in the end', ['the host', 'a child', 'a guest', 'the dog']], ['times that somebody said “You take it!”', [1, 12, 1]], ['plates in the sink on the next morning', [3, 31, 1]]],
      same: [['pieces that are left', '1'], ['what lies there', 'cake']], twin: [['weight of the piece in kilograms', 1, times(0.001)]] },
    { say: 'Two wet shoes stand in a room. How many hours will it take until they are dry?', when: 'when they are put there', base: [['weight of the wet shoes in grams', [520, 1480, 10]], ['warmth of the room in °C', [14, 27, 1]]],
      ok: [['pages of newspaper that were put into them', [0, 24, 2]], ['window of the room', ['open', 'shut']], ['what the shoes are made of', ['leather', 'cloth', 'plastic']]],
      late: [['water on the floor after one hour, in ml', [10, 190, 10]], ['hour at which somebody put them on again', [7, 22, 1]], ['what somebody did with them when they were dry', ['wore them', 'cleaned them', 'sold them']]],
      same: [['what is to get dry', 'shoes'], ['shoes that stand there', '2']], twin: [['weight of the wet shoes in kilograms', 0, times(0.001)]] },
    { say: 'The rain stops, and a puddle is on the road. How many minutes will it take until it is gone?', when: 'when the rain stops', base: [['width of the puddle in cm', [30, 240, 10]], ['depth of the puddle in mm', [4, 38, 1]]],
      ok: [['warmth of the road in °C', [11, 42, 1]], ['wind in km/h', [0, 28, 2]], ['what the road is made of', ['stone', 'asphalt', 'sand']]],
      late: [['children who jumped into it before it was gone', [0, 9, 1]], ['hour at which the road was dry', [9, 23, 1]], ['width of the puddle one hour later, in cm', [5, 29, 1]]],
      same: [['what is in the puddle', 'rain water'], ['what has just stopped', 'the rain']], twin: [['width of the puddle in metres', 0, times(0.01)], ['depth of the puddle in cm', 1, times(0.1)]] }
  ];
  var WHY = ['can', 'cannot: known too late', 'cannot: the same in every row', 'cannot: another column says it'];
  function three(r, v, base) { // three old rows, never three times the same
    if (typeof v === 'function') return v(r, base);
    if (typeof v[0] === 'string') return v.length === 2 ? r.shuffle([v[0], v[1], r.pick(v)]) : r.sample(v, 3);
    return until(function () { var a = range(0, 3).map(function () { return Math.round((v[0] + v[2] * r.int(0, Math.round((v[1] - v[0]) / v[2]))) * 1000) / 1000; }); return uniq(a).length === 3 || (uniq(a).length === 2 && v[1] - v[0] < 9) ? a : null; });
  }
  kind('A4.2.2', {
    id: 'more', q: 4, land: 2, form: 'Can or not?', tag: 'one more column', keeps: 'a model that has to answer now', list: range(0, 60),
    make: function (r, item) {
      var s = JOBS[item % 10], mix = [['ok', 'late', 'same', 'twin'], ['ok', 'ok', 'late', 'twin'], ['ok', 'late', 'late', 'same'], ['ok', 'late', 'same', 'twin'], ['ok', 'ok', 'late', 'same'], ['ok', 'late', 'late', 'twin']][Math.floor(item / 10)];
      var base = s.base.map(function (b) { return [b[0], three(r, b[1])]; }), used = [];
      var four = r.shuffle(mix).map(function (m) {
        var c = r.pick(s[m].filter(function (x) { return !has(used, x); })); used.push(c);
        return { m: m, name: c[0], v: m === 'same' ? [c[1], c[1], c[1]] : m === 'twin' ? base[c[1]][1].map(c[2]) : three(r, c[1], base.map(function (b) { return b[1]; })), of: m === 'twin' ? base[c[1]][0] : null };
      });
      function show(v) { return v.map(function (x) { return typeof x === 'number' ? K.nf(x) : x.replace(/ /g, '\u00a0'); }).join(' · '); }      // one value stays on one line of a phone
      var right = { ok: WHY[0], late: WHY[1], same: WHY[2], twin: WHY[3] };
      function ask(c, i) {
        var at = 'ABCD'.charAt(i), lead = at + ': ', say = {};
        say[WHY[0]] = c.m === 'late' ? 'is it known at the moment when the model answers?' : c.m === 'same' ? 'what do its three rows tell about the difference between them?' : 'compare its three rows with those of the two columns that are there.';
        say[WHY[1]] = 'think of the moment when the model answers. Can somebody write this down then?';
        say[WHY[2]] = 'look at its three rows again.';
        say[WHY[3]] = 'could you work out its three rows from one of the two columns that are there?';
        return [pick(at, WHY, right[c.m], others(WHY, right[c.m]).map(function (w) { return [w, lead + say[w]]; }))];
      }
      return {
        spec: { job: s.say, when: s.when, base: base, four: four.map(function (c) { return [c.name, c.v]; }) },
        stem: [
          P(s.say + ' A model learns it from old cases, and it has to answer **' + s.when + '**.'),
          TABLE(['two columns are there', 'three old rows'], base.map(function (b) { return [b[0], show(b[1])]; })),
          TABLE(['', 'four more columns', 'three old rows'], four.map(function (c, i) { return ['**' + 'ABCD'.charAt(i) + '**', c.name, show(c.v)]; }), 'In the old cases everything has been written down, also what came later. The other old rows look like these three.'),
          P('A column can come in if it is known at that moment, if it is not the same in every row, and if none of the columns that are there says it already.')
        ],
        parts: [
          part('Can this column come in, or not? One mark for each.', four.map(ask), { show: [TABLE(['', 'so'], four.map(function (c, i) { return ['**' + 'ABCD'.charAt(i) + '**', c.m === 'ok' ? 'It can come in: known at that moment, and no other column says it.' : c.m === 'late' ? 'Nobody knows it ' + s.when + '.' : c.m === 'same' ? 'Each row holds the same, so no row can be told from another by it.' : 'It says the same as “' + c.of + '”.']; }))] })
        ]
      };
    }
  });

  // ---------- question 6: from the number of models back to the columns ----------
  function roundsSum(n, k) { return k * n - k * (k - 1) / 2; }
  kind('A4.2.2', {
    id: 'back', q: 6, land: 2, form: 'Gostan', tag: 'from the models back to the columns', keeps: 'one more column in each round', list: range(0, 60),
    make: function (r, item) {
      var sort = item % 3, more = item % 2 === 1, n, k, m, all = 3 + (Math.floor(item / 6) + item) % 6;      // all: the columns of the second program, 3 to 8
      do { n = r.int(6, 15); k = r.int(3, 6); m = roundsSum(n, k); } while (k >= n - 1 || m > 75);
      var cents = r.pick([5, 10, 20, 25, 50]), every = Math.pow(2, all) - 1, steps = range(0, k).map(function (i) { return n - i; });
      var bill = (m * cents / 100).toFixed(2);
      var first = sort === 0 ? 'The first program built ' + m + ' models and stopped after round ' + k + '.' : sort === 1 ? 'The first program could choose from ' + n + ' columns and built ' + m + ' models.' : 'The first program cost $' + bill + ', at ' + cents + ' cents for each model, and it stopped after round ' + k + '.';
      var askN = num('columns', n, [[n - 1, 'Begin with ' + (n - 1) + ' and add up ' + k + ' rounds. Do you get enough models?'], [n + 1, 'Begin with ' + (n + 1) + ' and add up ' + k + ' rounds. Do you get too many models?'], [n - k + 1, 'So many may be left for the last round. How many could it try in the first one?'], [m, 'That is how many models it built.'], [k, 'That is the number of rounds.'], [k - 1, 'That is how many it kept.'], [Math.round(m / k), 'The rounds are not equally long. Each one has one column less to try.']]);
      var askK = num('round', k, [[k - 1, 'Add up ' + n + ', then one less in each round. After so many rounds, are there enough models?'], [k + 1, 'Add up ' + n + ', then one less in each round. After so many rounds, are there too many models?'], [n, 'That is the number of columns. How many rounds do the models fill?'], [m, 'That is how many models it built.']]);
      return {
        spec: { first: first, second: every, more: more },
        stem: [
          P('Students rent a big computer and pay for each model that it builds. Two of their programs chose columns. The notes are lost, and only the bill is there.'),
          P('The first program starts with no column. In each round it tries every column that is left and builds a model for each. It keeps the best one. When a round has made nothing better, it stops and stays with what it had before this round.'),
          P('The second program builds a model for every set of one column or more.'),
          P(first + ' The second one built ' + every + '.')
        ],
        parts: [
          sort === 1 ? part('After which round did the first program stop?', [[askK]], { why: steps.join(' + ') + ' = ' + m }) : part('From how many columns could the first program choose?', [[askN]], { why: (sort === 2 ? '$' + bill + ' pays for ' + m + ' models. ' : '') + steps.join(' + ') + ' = ' + m }),
          part('How many columns did it keep?', [[num('kept', k - 1, [[k, 'Did the last round make anything better?'], [n, 'That is how many it could choose from.'], [1, 'In each round that made something better, one column came in.']])]], { why: 'One column came in with each round but the last.' }),
          more ? part('The second program gets one column more. How many models does it build now?', [[num('models', 2 * every + 1, [[every + 1, 'One more column is in many new sets, and not in one alone.'], [2 * every, 'The new column also makes a set alone.'], [every, 'That is what it built before.'], [2 * every + 2, 'Is the set without any column a set here?'], [every * every, 'For each old set, how many new ones are there?']])]], { why: 'Each old set is there once without the new column and once with it, and the new column alone makes one more: 2 × ' + every + ' + 1.' })
            : part('How many columns did the second program have?', [[num('columns', all, [[every, 'That is the number of models.'], [all + 1, 'Each column is in a set or not in it. How many sets does that make with ' + (all + 1) + ' columns?'], [all - 1, 'Each column is in a set or not in it. How many sets does that make with ' + (all - 1) + ' columns?'], [every + 1, 'That is close to the number of sets. How many columns make so many sets?']])]], { why: 'With ' + all + ' columns there are 2' + String(all).replace(/\d/g, function (d) { return '⁰¹²³⁴⁵⁶⁷⁸⁹'.charAt(+d); }) + ' − 1 = ' + every + ' sets that are not empty.' })
        ]
      };
    }
  });

  // ---------- question 7: four signs, and a filter in place of every pair ----------
  // head, many: what a row is. label: what happened in the end
  var SIGNS = [
    { say: 'An old sailor knows four signs of rain on the next day: **A** the knee hurts, **B** the ants carry their eggs away, **C** the swallows fly low, **D** there is a ring around the moon.', head: 'day', many: 'days', label: 'rain?', rule: 'it will rain' },
    { say: 'Who wants to pay? At a table in a restaurant there are four signs: **A** the napkins lie on the plates, **B** somebody puts on a jacket, **C** somebody looks round, **D** a wallet lies on the table.', head: 'table', many: 'tables', label: 'paid?', rule: 'this table wants to pay' },
    { say: 'Was the dog on the sofa while nobody was at home? There are four signs: **A** the sofa is warm, **B** there are hairs on the cushion, **C** the cushion lies on the floor, **D** the dog looks away when you come in.', head: 'evening', many: 'evenings', label: 'sofa?', rule: 'the dog was on the sofa' }
  ];
  var TWO = ['A and B', 'A and C', 'A and D', 'B and C', 'B and D', 'C and D'];
  function signWrong(rows, set) { return rows.filter(function (x) { return set.some(function (i) { return x[0][i]; }) !== x[1]; }).length; }
  kind('A4.2.2', {
    id: 'pair', q: 7, land: 3, form: 'Sabo', bug: true, tag: 'four signs, yes or no', keeps: 'eight rows, one rule', list: range(0, 60),
    make: function (r, item) {
      var s = SIGNS[item % 3], inside = Math.floor(item / 3) % 5 < 3;      // inside: the weaker sign of the filter comes only where the stronger one is. Otherwise each finds something that the other one misses
      var it = until(function () {
        var yes = r.int(4, 5), rows = r.shuffle(range(0, 8).map(function (i) { return [[0, 0, 0, 0].map(function () { return r.bool(i < yes ? 0.5 : 0.25); }), i < yes]; }));
        var one = range(0, 4).map(function (i) { return signWrong(rows, [i]); }), order = range(0, 4).sort(function (a, b) { return one[a] - one[b] || a - b; });
        if (one[order[1]] === one[order[2]] || one[order[0]] < 1 || one[order[3]] > 6) return null;
        if (range(0, 4).some(function (i) { return rows.filter(function (x) { return x[0][i]; }).length < 2; })) return null;
        var two = [order[0], order[1]], at = two.map(function (i) { return range(0, 8).filter(function (d) { return rows[d][0][i]; }); });
        if (two.some(function (i) { return rows.some(function (x) { return x[0][i] && !x[1]; }); })) return null;      // the two best signs are never there in vain
        var within = at[1].every(function (d) { return has(at[0], d); }), back = at[0].every(function (d) { return has(at[1], d); });
        if (inside ? !within || back : within || back) return null;
        var pairs = []; range(0, 4).forEach(function (i) { range(i + 1, 4).forEach(function (j) { pairs.push([i, j]); }); });
        var n = pairs.map(function (p) { return signWrong(rows, p); }), low = least(n), best = n.map(function (x, i) { return x === low ? i : -1; }).filter(function (i) { return i >= 0; });
        if (best.length !== 1) return null;
        var mine = pairs.map(function (p) { return p.join(); }).indexOf(two.slice().sort().join());
        if (inside === (best[0] === mine)) return null;
        return { rows: rows, one: one, two: two, n: n, mine: mine, best: best[0], yes: yes };
      });
      var rows = it.rows, same = ['One of them is there only in rows in which the other one is there, too.', 'Each of them is there in a row with “yes” in which the other one is missing.', 'Both of them are there in a row with “no”.'];
      function alone(i) {
        var L = 'ABCD'.charAt(i), lead = L + ': ', miss = rows.filter(function (x) { return x[1] && !x[0][i]; }).length, vain = it.one[i] - miss, there = rows.filter(function (x) { return x[0][i]; }).length;
        return num(L, it.one[i], [[miss, lead + 'the sign can also be there in a row with “no”.'], [vain, lead + 'the sign can also be missing in a row with “yes”.'], [there, lead + 'that is how often the sign is there. How often does the rule say the wrong thing?'], [8 - it.one[i], lead + 'that is how often the rule is right.']]);
      }
      function pairSay(x) { return [x, 'The pair: the filter looks at the four numbers of single signs, and at nothing else.']; }
      var mine = TWO[it.mine], best = TWO[it.best], alone2 = it.two.map(function (i) { return it.one[i]; });
      return {
        spec: { rows: rows.map(function (x) { return [x[0].map(Number), x[1]]; }), statements: same },
        stem: [
          P(s.say),
          P('The rule says “' + s.rule + '” if at least one of the signs that you chose is there. Otherwise it says no.'),
          TABLE([s.head, 'A', 'B', 'C', 'D', s.label], rows.map(function (x, i) { return [String(i + 1)].concat(x[0].map(function (b) { return b ? '✓' : '·'; }), [x[1] ? 'yes' : 'no']); }), 'Eight ' + s.many + '. ✓ means that the sign was there.'),
          P('A program was to try every pair of signs. Somebody has switched this part off, so only a filter runs: it scores each sign alone and takes the two best.')
        ],
        parts: [
          part('Take one sign alone. How many of the eight ' + s.many + ' does the rule get wrong? One mark for A and B, one for C and D.', [[alone(0), alone(1)], [alone(2), alone(3)]]),
          part('Which two signs does the filter take, and how many mistakes does the rule make with both of them?', [[pick('the pair', TWO, mine, others(TWO, mine).map(pairSay)), num('mistakes', it.n[it.mine], [[alone2[0] + alone2[1], 'The mistakes: do not add them up. Go through the table again with both signs.'], [alone2[0], 'The mistakes: that is one of the two alone. Go through the table with both.'], [alone2[1], 'The mistakes: that is one of the two alone. Go through the table with both.'], [it.n[it.best], 'The mistakes: does this number belong to the two signs of the filter?']])]]),
          part('Now try all six pairs yourself. Which one makes the fewest mistakes, and how many?', [[pick('the best pair', TWO, best, others(TWO, best).map(function (x) { return [x, 'The pair: go through the table with these two signs. Another pair makes fewer mistakes.']; })), num('its mistakes', it.n[it.best], [[it.n[it.mine], 'The mistakes: that is the pair of the filter.'], [it.n[it.best] + 1, 'The mistakes: count again only where the rule and the last column differ.'], [total(TWO[it.best].split(' and ').map(function (c) { return it.one['ABCD'.indexOf(c)]; })), 'The mistakes: do not add them up. Go through the table with both signs.']])]], { why: TWO.map(function (x, i) { return x.replace(' and ', '') + ' ' + it.n[i]; }).join(', ') + '.' }),
          part('What is true of the two signs that the filter took?', [[pick('true', same, same[inside ? 0 : 1], others(same, same[inside ? 0 : 1]).map(function (x) { return [x, x === same[0] ? 'Look for rows in which only one of the two is there. Is it the same one each time?' : x === same[1] ? 'Look for rows in which only one of the two is there. Is it the same one each time?' : 'Look at the rows with “no”. Which of the two signs is there?']; }))]],
            { why: inside ? 'So the second sign of the filter adds nothing new. A filter looks at each column alone and does not see this.' : 'So here the two best signs also make the best pair. A filter cannot know this, because it looks at each column alone.' })
        ]
      };
    }
  });

  // ---------- question 8: three logs ----------
  var THINGS = [
    { id: 'bell', say: 'A bicycle bell learns when it has to ring by itself.', cols: ['speed', 'light', 'noise', 'hour'] },
    { id: 'mirror', say: 'The mirror of a car learns when to turn dark.', cols: ['light', 'speed', 'rain', 'hour'] },
    { id: 'bin', say: 'A bin learns to hear whether glass or plastic falls in.', cols: ['tone', 'echo', 'mass', 'hour'] },
    { id: 'ski', say: 'A ski learns when to let go of the boot.', cols: ['twist', 'tilt', 'speed', 'cold'] },
    { id: 'swing', say: 'A swing for children learns when to slow down.', cols: ['push', 'tilt', 'mass', 'wind'] },
    { id: 'stand', say: 'A music stand learns when to turn the page.', cols: ['tone', 'beat', 'nod', 'light'] }
  ];
  var WAYS = ['filter', 'wrapper', 'embedded'];
  function wide(t, n) { while (t.length < n) t += ' '; return t; }
  function logFilter(r, cols) {
    var k = r.pick([1, 2, 2, 3]), marks = until(function () { var a = cols.map(function () { return r.int(6, 93); }), o = a.slice().sort(function (x, y) { return y - x; }); return uniq(a).length === 4 && o[k - 1] - o[k] > 11 ? a : null; });
    var keep = cols.filter(function (c, i) { return marks.filter(function (x) { return x > marks[i]; }).length < k; });
    return { way: 'filter', lines: cols.map(function (c, i) { return 'score ' + wide(c, 6) + (marks[i] / 100).toFixed(2); }).concat(['keep  ' + keep.join(', '), 'learn ' + keep.join(', ')]), out: cols.filter(function (c) { return !has(keep, c); }), models: 1 };
  }
  function logWrapper(r, cols, small) { // forward, round by round, without any tie
    return until(function () {
      var use = small ? r.sample(cols, 3).sort(function (a, b) { return cols.indexOf(a) - cols.indexOf(b); }) : cols, have = [], best = null, lines = [], n = 0, step;
      while (have.length < use.length) {
        step = use.filter(function (c) { return !has(have, c); }).map(function (c) { return { c: c, set: have.concat([c]), n: Math.max(2, have.length ? best + r.int(-6, 4) : r.int(11, 19)) }; });
        var low = least(step.map(function (x) { return x.n; })), good = step.filter(function (x) { return x.n === low; });
        if (good.length > 1 || low === best) return null;
        step.forEach(function (x) { lines.push('learn ' + x.set.join('+') + ' ' + x.n); }); n += step.length;
        if (best !== null && low > best) break;
        have = good[0].set; best = low;
      }
      if (have.length === use.length || have.length < 1 || n > 9 || (small && n < 5)) return null;
      return { way: 'wrapper', lines: lines.concat(['keep  ' + have.join('+')]), out: use.filter(function (c) { return !has(have, c); }), models: n, used: use };
    });
  }
  function logWeights(r, cols) {
    var k = r.int(1, 2), zero = r.sample(cols, k);
    return { way: 'embedded', sums: true, lines: ['learn all four columns'].concat(cols.map(function (c) { return 'weight of ' + wide(c, 6) + (has(zero, c) ? '0' : (r.int(2, 9) / 10).toFixed(1)); })), out: cols.filter(function (c) { return has(zero, c); }), models: 1 };
  }
  function logTree(r, cols) {
    var k = r.int(1, 2), zero = r.sample(cols, k), in3 = cols.filter(function (c) { return !has(zero, c); }), q = r.shuffle(in3.length === 3 ? in3 : in3.concat([r.pick(in3)]));
    return { way: 'embedded', asks: true, lines: ['learn ' + cols.join(', ')].concat(q.map(function (c, i) { return 'question ' + (i + 1) + ': ' + c; })), out: cols.filter(function (c) { return has(zero, c); }), models: 1 };
  }
  kind('A4.2.2', {
    id: 'log', q: 8, land: 3, form: 'Translate', tag: 'from the log of a program to its way', keeps: 'three ways of choosing', list: range(0, 60),
    make: function (r, item) {
      var plan = [['filter', 'wrapper', 'weights'], ['filter', 'wrapper', 'tree'], ['wrapper', 'weights', 'tree'], ['filter', 'filter', 'wrapper'], ['filter', 'wrapper', 'weights'], ['wrapper', 'wrapper', 'tree'], ['filter', 'wrapper', 'tree'], ['filter', 'weights', 'weights'], ['filter', 'wrapper', 'weights'], ['filter', 'tree', 'wrapper']][item % 10];
      var three3 = r.sample(THINGS, 3), small = r.bool(), logs = r.shuffle(plan).map(function (w, i) { var t = three3[i], x = w === 'filter' ? logFilter(r, t.cols) : w === 'wrapper' ? logWrapper(r, t.cols, small = !small) : w === 'weights' ? logWeights(r, t.cols) : logTree(r, t.cols); x.t = t; x.kind = w; return x; });
      var target = logs.filter(function (x) { return x.kind === [plan[2], plan[1], plan[0]][Math.floor(item / 10) % 3]; })[0];
      function wayBlank(x) {
        var lead = cap(x.t.id) + ': ', say = { filter: 'what stands in front of its first “learn”?', wrapper: 'how often does it learn, and with which columns each time?', embedded: 'when does it find out which columns count: before it learns, or while it learns?' };
        return pick('the ' + x.t.id, WAYS, x.way, others(WAYS, x.way).map(function (w) { return [w, lead + say[x.way]]; }));
      }
      function modelBlank(x) {
        var lead = cap(x.t.id) + ': ';
        return num('the ' + x.t.id, x.models, [[x.lines.length, lead + 'that is every line of the log. Which word builds a model?'], [x.way === 'wrapper' ? x.models + 1 : 4, lead + 'does a line without “learn” build a model?'], [x.way === 'wrapper' ? 1 : null, lead + 'count every line that begins with “learn”.'], [x.way === 'wrapper' ? (x.used.length) : 2, lead + (x.way === 'wrapper' ? 'that is the first round. The log goes on.' : 'count the lines that begin with “learn”.')]].filter(function (t) { return t[0] !== null; }));
      }
      var all = target.way === 'wrapper' ? target.used : target.t.cols, kept = all.filter(function (c) { return !has(target.out, c); });
      return {
        spec: { logs: logs.map(function (x) { return [x.t.id, x.lines]; }), target: target.t.id },
        stem: [P('Three things learn. Each one chose its columns by itself and wrote down what it did. Each `learn` builds one model. A number behind a set of columns says how many mistakes its model makes.')]
          .concat(logs.map(function (x) { return [P(x.t.say + (x.sums ? ' It multiplies each column by its weight and adds up.' : x.asks ? ' It asks its questions one after the other.' : '')), { t: 'code', lang: 'text', lines: x.lines, cap: 'The log of the ' + x.t.id }]; }).reduce(function (a, b) { return a.concat(b); }, [])),
        parts: [
          part('How did each one choose: by a filter, by a wrapper or by an embedded method? One mark for the first two, one for the third.', [[wayBlank(logs[0]), wayBlank(logs[1])], [wayBlank(logs[2])]], { why: logs.map(function (x) { return cap(x.t.id) + ': ' + (x.way === 'filter' ? 'scores first, and then one model.' : x.way === 'wrapper' ? 'one model for every set that it tries.' : 'one model, which finds out while it learns.'); }).join(' ') }),
          part('How many models did each one build? One mark for the first two, one for the third.', [[modelBlank(logs[0]), modelBlank(logs[1])], [modelBlank(logs[2])]]),
          part('The next ' + target.t.id + ' is to be cheaper. Which columns can it do without? Type every one that can go, with a comma between two of them.', [[setOf('can go', target.out, [[kept, 'These are the ones that it uses in the end.']].concat(target.out.length > 1 ? target.out.map(function (c) { return [[c], 'Is that every one?']; }) : []).concat([[all, 'Then nothing would be left to learn from.']]))]])
        ]
      };
    }
  });

  // ---------- question 9: two columns, or one new one ----------
  var PAIRS = [
    { say: 'Two people meet in a narrow passage. Each of them steps to the left or to the right, as they see it themselves. Then they pass each other, or they bump. A camera counted', many: 'meetings', x: 'first person', y: 'second person', v: ['left', 'right'], yes: 'pass', no: 'bump', same: true, third: 'light' },
    { say: 'Two people sit in a canoe, one in front and one behind. Each of them paddles on the left or on the right. Then the canoe goes straight on, or it turns. Somebody on the shore counted', many: 'canoes', x: 'in front', y: 'behind', v: ['left', 'right'], yes: 'straight', no: 'turn', same: false, third: 'wind' },
    { say: 'A shop shows its customers a shirt with trousers, each of them plain or striped. Then it asks whether the two go well together. It counted', many: 'answers', x: 'shirt', y: 'trousers', v: ['plain', 'striped'], yes: 'well', no: 'badly', same: false, third: 'colour' }
  ];
  function wrongBy(rows, f) { // the mistakes of a rule that looks at f(row) alone
    return total(uniq(rows.map(f)).map(function (v) { var mine = rows.filter(function (x) { return f(x) === v; }); return Math.min(total(mine.map(function (x) { return x[2]; })), total(mine.map(function (x) { return x[3]; }))); }));
  }
  kind('A4.2.2', {
    id: 'together', q: 9, land: 3, form: 'Zhng it', tag: 'two columns, or one new one', keeps: 'one question, count the mistakes', list: range(0, 60),
    make: function (r, item) {
      var s = PAIRS[item % 3], sort = [0, 0, 1, 0, 2, 0, 0, 1, 0, 2][Math.floor(item / 3) % 10];      // 0: only both together say something. 1: the first column alone is good. 2: the second one
      var it = until(function () {
        var rows = [[0, 0], [0, 1], [1, 0], [1, 1]].map(function (p) {
          var good = sort === 0 ? (p[0] === p[1]) === s.same : sort === 1 ? p[0] === 0 : p[1] === 0, big = r.int(6, 13), small = r.int(0, 3);
          return [s.v[p[0]], s.v[p[1]], good ? big : small, good ? small : big];
        });
        var n = total(rows.map(function (x) { return x[2] + x[3]; }));
        var a = wrongBy(rows, function (x) { return x[0]; }), b = wrongBy(rows, function (x) { return x[1]; }), c = wrongBy(rows, function (x) { return x[0] === x[1]; }), low = sort === 1 ? a : sort === 2 ? b : Math.min(a, b);
        var t = sort === 0 ? low - r.int(2, 6) : low + r.int(2, 6);
        if (n % 2 || uniq([a, b, c, t]).length < 4 || c < 2 || t <= 2 || (sort === 0 && t <= c)) return null;
        return { rows: rows, n: n, a: a, b: b, c: c, t: t };
      });
      var rows = it.rows, cols = [s.x, s.y, s.third], n3 = [it.a, it.b, it.t], keep = cols[n3.indexOf(least(n3))];
      function oneCol(label, lead, i, value) {
        var f = function (x) { return x[i]; }, half = s.v.map(function (v) { var m = rows.filter(function (x) { return f(x) === v; }); return Math.min(total(m.map(function (x) { return x[2]; })), total(m.map(function (x) { return x[3]; }))); });
        return num(label, value, [[half[0], lead + 'that is for “' + s.v[0] + '”. What about “' + s.v[1] + '”?'], [half[1], lead + 'that is for “' + s.v[1] + '”. What about “' + s.v[0] + '”?'], [it.n - value, lead + 'that is how often the rule is right.'], [total(rows.map(function (x) { return Math.min(x[2], x[3]); })), lead + 'that is a rule that looks at both. This one may look at a single column.']]);
      }
      var eq = rows.map(function (x) { return x[0] === x[1] ? 'yes' : 'no'; }), sum = function (v, k) { return total(rows.filter(function (x, i) { return eq[i] === v; }).map(function (x) { return x[k]; })); };
      var side = [Math.min(sum('yes', 2), sum('yes', 3)), Math.min(sum('no', 2), sum('no', 3))];
      function twoSides(i) { return s.v.map(function (v) { var m = rows.filter(function (x) { return x[i] === v; }); return said(v) + ': ' + s.yes + ' ' + total(m.map(function (x) { return x[2]; })) + ', ' + s.no + ' ' + total(m.map(function (x) { return x[3]; })); }).join('; '); }
      return {
        spec: { rows: rows, cols: [s.x, s.y], third: [s.third, it.t] },
        stem: [
          P(s.say + ' ' + it.n + ' ' + s.many + '.'),
          TABLE([s.x, s.y, s.yes, s.no], rows.map(function (x) { return [x[0], x[1], String(x[2]), String(x[3])]; }), 'How often each one happened'),
          P('A rule looks at one column. For each value of this column it says what happened more often, and all the others are its mistakes.')
        ],
        parts: [
          part('How many mistakes does a rule make that looks at the column **' + s.x + '** alone? And at the column **' + s.y + '** alone?', [[oneCol(s.x, cap(s.x) + ': ', 0, it.a)], [oneCol(s.y, cap(s.y) + ': ', 1, it.b)]], { show: [TABLE(['column', 'what it finds', 'mistakes'], [[s.x, twoSides(0), String(it.a)], [s.y, twoSides(1), String(it.b)]])] }),
          part('There is a third column, **' + s.third + '**. Alone it leaves ' + it.t + ' mistakes. A filter may keep one of the three columns. Which one?', [[pick('it keeps', cols, keep, others(cols, keep).map(function (c) { return [c, 'A filter looks at the mistakes of each column alone. Which number is the smallest?']; }))]]),
          part('Now make one new column out of the first two: **are they the same?** What stands in it, row by row?', [range(0, 4).map(function (i) { return pick(rows[i][0] + ', ' + rows[i][1], ['yes', 'no'], eq[i], [[eq[i] === 'yes' ? 'no' : 'yes', cap(rows[i][0]) + ', ' + rows[i][1] + ': compare the two words.']]); })]),
          part('How many mistakes does a rule make that looks at the new column alone?', [[num('mistakes', it.c, [[side[0], 'That is for “yes”. What about “no”?'], [side[1], 'That is for “no”. What about “yes”?'], [it.n - it.c, 'That is how often the rule is right.'], [it.a, 'That is the column ' + s.x + ' alone.'], [it.b, 'That is the column ' + s.y + ' alone.']])]],
            { why: 'With “yes”: ' + s.yes + ' ' + sum('yes', 2) + ', ' + s.no + ' ' + sum('yes', 3) + '. With “no”: ' + s.yes + ' ' + sum('no', 2) + ', ' + s.no + ' ' + sum('no', 3) + '. ' + (sort === 0 ? 'Each of the two columns says little alone, and together they say a lot. The filter threw both away.' : 'So a new column is not always better: here “' + (sort === 1 ? s.x : s.y) + '” alone makes fewer mistakes.') })
        ]
      };
    }
  });
});
