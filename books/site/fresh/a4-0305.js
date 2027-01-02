/* The fresh questions of unit A4.3.5, association rules. Only the page of this unit loads this script: see "Fresh questions" in site/README.md.
   This unit prints no program. tools/fresh/a4_0305.py answers each question again in its own way: it lays out the rows one by one and counts them,
   counts every group of three without leaving one out, and finds the counts behind the measures of a rule by trying all of them.
   Every measure has at most two places behind the point, and so has every share on the way to it: nothing has to be rounded. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, seq = K.seq, P = K.P, TABLE = K.TABLE, range = K.range;
  K.listings('A4.3.5', {}, {});

  function until(f) { var tries = 0, x; do { x = f(); tries += 1; if (tries > 60000) throw new Error('no question after 60,000 tries'); } while (!x); return x; }
  function has(a, x) { return a.indexOf(x) >= 0; }
  function others(all, right) { return all.filter(function (x) { return x !== right; }); }
  function and(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function capital(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
  function setOf(label, right, wrong) { var f = seq(label, right, wrong); f.set = true; return f; }   // a row whose order does not count
  function exact(top, of) { return of > 0 && (100 * top) % of === 0; }   // at most two places behind the point
  // a number as somebody would type it: in full if it has at most three places, and else rounded to two
  function short(v) { return Math.abs(1000 * v - Math.round(1000 * v)) < 1e-6 ? Math.round(1000 * v) / 1000 : Math.round(100 * v) / 100; }
  function dec(top, of) { return short(top / of); }
  function rule(x, y) { return x + ' → ' + y; }
  var HUNDRED = 'that is in percent. Here the share itself is asked for.';

  // the traps of the three measures. n: all rows, x: rows with the left side, y: with the right side, k: with both. L: what stands before a hint
  function supports(L, rows, n, x, y, k) { return [[k, L + 'that is a number of ' + rows + '. Divide it by all ' + n + '.'], [dec(k, x), L + 'divide by all ' + n + ' ' + rows + '.'], [dec(k, y), L + 'divide by all ' + n + ' ' + rows + '.'], [dec(x, n), L + 'count the ' + rows + ' with both.'], [dec(y, n), L + 'count the ' + rows + ' with both.'], [short(100 * k / n), L + HUNDRED]]; }
  function sures(L, rows, n, x, y, k) { return [[dec(k, n), L + 'divide by the ' + rows + ' with the left side, not by all.'], [dec(k, y), L + 'what stands on the left of the arrow?'], [dec(y, n), L + 'do the ' + rows + ' without the left side count here?'], [short(100 * k / x), L + HUNDRED], [dec(x, k), L + 'that is turned upside down. Which of the two numbers is divided?'], [k, L + 'that is a number of ' + rows + '. Divide it by those with the left side.']]; }
  function lifts(L, rows, n, x, y, k) { return [[dec(k, x), L + 'that is the confidence. How often does the right side come in all ' + n + ' ' + rows + '? Divide by that.'], [dec(k * y, x * n), L + 'divide, and do not multiply.'], [dec(x * y, k * n), L + 'that is turned upside down. The confidence is what you divide.'], [short(k / x - y / n), L + 'divide, and do not take away.'], [dec(k * n, x * x), L + 'divide by the share of the right side, not of the left one.'], [dec(k, n), L + 'that is the support. Which measure do you begin with?']]; }

  // ---------- question 1: two rules with the same right side, counted in ten rows ----------
  var PREY = ['mouse', 'vole', 'shrew', 'rat', 'frog', 'sparrow', 'mole', 'bat'];
  var THAN = ['more often than in all ten', 'just as often as in all ten', 'less often than in all ten'];
  var SIGNS = [[0, 2], [0, 1], [1, 2], [2, 0], [1, 0], [2, 1]];   // what the lift of the first rule says, and that of the second
  function sign(k, a, y) { var d = 10 * k - a * y; return d > 0 ? 0 : d < 0 ? 2 : 1; }
  var COLS = {};   // for each number of ticks on the right: the ticks on the left, and the rows with both
  [4, 5, 8].forEach(function (y) { COLS[y] = []; range(2, 9).forEach(function (a) { range(1, a + 1).forEach(function (k) { if (a - k <= 10 - y && k <= y && exact(k, a) && exact(10 * k, a * y)) COLS[y].push([a, k]); }); }); });
  kind('A4.3.5', {
    id: 'list', q: 1, land: 1, form: 'Predict', tag: 'what stands on the left', keeps: 'ten pellets, and what stands on the right', list: range(0, 60),
    make: function (r, item) {
      var want = SIGNS[item % 6], level = Math.floor(item / 6) % 5 < 2, names = r.sample(PREY, 4), Y = names[2], left = names.slice(0, 2);
      var it = until(function () {
        var y = r.pick([4, 5, 5, 8]), two = [r.pick(COLS[y]), r.pick(COLS[y])], rows = r.shuffle(range(0, 10)), inY = rows.slice(0, y), out = rows.slice(y), cols = {};
        if (sign(two[0][1], two[0][0], y) !== want[0] || sign(two[1][1], two[1][0], y) !== want[1] || (two[0][1] === two[1][1]) !== level) return null;
        cols[Y] = inY;
        left.forEach(function (x, i) { cols[x] = r.sample(inY, two[i][1]).concat(r.sample(out, two[i][0] - two[i][1])); });
        cols[names[3]] = r.sample(range(0, 10), r.int(3, 6));
        if (range(0, 10).some(function (i) { return !names.some(function (w) { return has(cols[w], i); }); })) return null;
        return { y: y, two: two, cols: cols };
      });
      var heads = r.shuffle(names), y = it.y, AGAIN = 'go down the two columns once more.';
      var marks = function (x, i) {
        var a = it.two[i][0], k = it.two[i][1], L = capital(x), both = range(0, 10).filter(function (j) { return has(it.cols[x], j) && has(it.cols[Y], j); }).map(function (j) { return j + 1; });
        return [
          { f: [
            num(x + ': pellets with both', k, [[a, L + ': those are all pellets with a ' + x + '. In how many of them is a ' + Y + ' too?'], [y, L + ': those are all pellets with a ' + Y + '. In how many of them is a ' + x + ' too?'], [k - 1, L + ': ' + AGAIN], [k + 1, L + ': ' + AGAIN]]),
            num(x + ': support', dec(k, 10), supports(L + ', support: ', 'pellets', 10, a, y, k))
          ], why: capital(x) + ' and ' + Y + ': pellet' + (k > 1 ? 's ' : ' ') + and(both) + '. ' + k + ' ÷ 10 = ' + dec(k, 10) + '.' },
          { f: [num(x + ': confidence', dec(k, a), sures(L + ', confidence: ', 'pellets', 10, a, y, k)), num(x + ': lift', dec(10 * k, a * y), lifts(L + ', lift: ', 'pellets', 10, a, y, k))],
            why: capital(x) + ': ' + k + ' ÷ ' + a + ' = ' + dec(k, a) + ', and ' + dec(k, a) + ' ÷ ' + dec(y, 10) + ' = ' + dec(10 * k, a * y) + '.' }
        ];
      };
      var than = function (x, i) { var right = THAN[want[i]]; return pick('with a ' + x, THAN, right, others(THAN, right).map(function (o) { return [o, 'With a ' + x + ': is the lift above 1, below 1, or exactly 1?']; })); };
      return {
        spec: { heads: heads, pellets: range(0, 10).map(function (i) { return heads.filter(function (w) { return has(it.cols[w], i); }); }), left: left, right: Y },
        stem: [
          P('An owl swallows its food whole. Later it spits out the bones in a small ball, called a pellet. Ten pellets were opened, and the table shows whose bones were in each of them.'),
          TABLE(['pellet'].concat(heads), range(0, 10).map(function (i) { return [String(i + 1)].concat(heads.map(function (w) { return has(it.cols[w], i) ? 'yes' : ''; })); }))
        ],
        parts: [
          part('Work out four numbers for each of two rules, **' + rule(left[0], Y) + '** and **' + rule(left[1], Y) + '**. For each rule there is one mark for the first two numbers, and one for the confidence with the lift.', marks(left[0], 0).concat(marks(left[1], 1))),
          part('How often is there a ' + Y + ' in the pellets with a ' + left[0] + ', and in the pellets with a ' + left[1] + '? Compare with all ten pellets.', [left.map(than)], {
            why: level ? 'The two rules held on the same number of pellets, and yet they do not say the same about a ' + Y + '.' : 'A lift above 1 means more often, and a lift below 1 less often.'
          })
        ]
      };
    }
  });

  // ---------- question 2: the arrow turned round ----------
  var TWO = [
    { say: 'A town has counted its gardens: which of them have a pond, and in which of them there are frogs.', all: 'gardens', x: 'pond', y: 'frogs', X: 'with a pond', Y: 'with frogs', toX: 'You hear frogs behind a hedge. Is there a pond in that garden?', toY: 'You see a pond in a garden. Are there frogs too?' },
    { say: 'A hotel has counted its bookings of one year. Some families ask for a cot, which is a bed for a baby, and some ask for a high chair.', all: 'bookings', x: 'cot', y: 'high chair', X: 'with a cot', Y: 'with a high chair', toX: 'A family asks for a high chair. Will it need a cot too?', toY: 'A family asks for a cot. Will it need a high chair too?' },
    { say: 'In front of some houses a sign warns of a dog. Somebody has counted the signs and the dogs of a town.', all: 'houses', x: 'sign', y: 'dog', X: 'with a sign', Y: 'with a dog', toX: 'You hear a dog bark in a house. Is there a sign in front of it?', toY: 'You read the sign in front of a house. Is there a dog?' }
  ];
  var THREE = ['support', 'confidence', 'lift'], TURN = null;
  function turns() {   // all counts that fit: [n, x, y, both]. First those with two different confidences, then those with the same one
    if (TURN) return TURN;
    TURN = [[], []];
    [200, 400, 500].forEach(function (n) {
      range(2, 21).forEach(function (i) { range(2, 21).forEach(function (j) {
        var x = 10 * i, y = 10 * j, small = Math.min(x, y);
        if (2 * x > n || 2 * y > n || !exact(x, n) || !exact(y, n)) return;
        range(Math.ceil(0.3 * small), Math.floor(0.95 * small) + 1).forEach(function (k) {
          if (!exact(k, n) || !exact(k, x) || !exact(k, y) || !exact(k * n, x * y) || 10 * k * n < 12 * x * y || k * n > 8 * x * y) return;
          if (x === y) TURN[1].push([n, x, y, k]); else if (Math.abs(k / x - k / y) >= 0.1) TURN[0].push([n, x, y, k]);
        });
      }); });
    });
    return TURN;
  }
  kind('A4.3.5', {
    id: 'turn', q: 2, land: 1, form: 'Like that also can?', tag: 'the other way round', keeps: 'two things, and how often they come', list: range(0, 60),
    make: function (r, item) {
      var level = item % 5 === 4, pool = turns()[level ? 1 : 0], c = TWO[item % 3], back = Math.floor(item / 3) % 2 === 1, again = Math.floor(item / 6) % 2 === 0;
      var t = pool[(level ? 7 * Math.floor(item / 5) + 3 : 37 * item + 5) % pool.length], n = t[0], k = t[3];
      var X = { w: c.x, W: c.X, n: t[1], to: c.toY }, Y = { w: c.y, W: c.Y, n: t[2], to: c.toX }, a = back ? Y : X, b = back ? X : Y;   // the printed rule is a → b, and then it is turned round
      var right = level ? 'none of them' : 'confidence', OF = THREE.concat('none of them');
      var first = rule(a.w, b.w), other = rule(b.w, a.w), known = again ? b : a, sure = again ? other : first;
      return {
        spec: { all: n, counts: [[a.w, a.n], [b.w, b.n]], both: k, asked: known.to, known: known.w },
        stem: [
          P(c.say),
          TABLE([c.all, 'how many'], [['all', String(n)], [X.W, String(X.n)], [Y.W, String(Y.n)], ['with both', String(k)]]),
          TABLE(['rule', 'support', 'confidence', 'lift'], [[first, String(dec(k, n)), String(dec(k, a.n)), String(dec(k * n, a.n * b.n))]])
        ],
        parts: [
          part('Now turn the arrow round: **' + other + '**. What are its three numbers? One mark for the support with the confidence, and one for the lift.', [
            { f: [num('support', dec(k, n), supports('Support: ', c.all, n, b.n, a.n, k)), num('confidence', dec(k, b.n), (level ? [] : [[dec(k, a.n), 'Confidence: that is the number of the printed rule. What stands on the left now?']]).concat(sures('Confidence: ', c.all, n, b.n, a.n, k)))], why: k + ' ÷ ' + n + ' = ' + dec(k, n) + ', and ' + k + ' ÷ ' + b.n + ' = ' + dec(k, b.n) + '.' },
            { f: [num('lift', dec(k * n, a.n * b.n), lifts('Lift: ', c.all, n, b.n, a.n, k))], why: dec(k, b.n) + ' ÷ ' + dec(a.n, n) + ' = ' + dec(k * n, a.n * b.n) + '.' }
          ]),
          part('Which of the three numbers has changed? And by how many ' + c.all + ' do you divide now to get the confidence?', [[
            pick('it has changed', OF, right, others(OF, right).map(function (o) { return [o, 'It has changed: put your three numbers under those of the printed rule, and compare.']; })),
            num('divided by', b.n, level ? [[n, 'Divided by: do all ' + c.all + ' count here, or only those with the left side?'], [k, 'Divided by: that is the number that you divide.']] : [[a.n, 'Divided by: that was the left side of the printed rule. Which ' + c.all + ' count now?'], [n, 'Divided by: do all ' + c.all + ' count here, or only those with the left side?'], [k, 'Divided by: that is the number that you divide.']])
          ]], { why: level ? 'This time the two sides come equally often, so even the confidence stays the same.' : 'The ' + c.all + ' with both are the same, whichever way the arrow points. What you divide them by is not.' }),
          part(known.to + ' Which of the two rules helps here, and in how many of how many ' + c.all + ' was it right?', [[
            pick('the rule', [first, other], sure, [[again ? first : other, 'The rule: what do you know already? That stands on the left.']]),
            num('it was right in', k, [[a.n, 'It was right in: how many ' + c.all + ' have both?'], [b.n, 'It was right in: how many ' + c.all + ' have both?']]),
            num('of', known.n, [[(again ? a : b).n, 'Of: that is the other side. What do you know already?'], [n, 'Of: do the ' + c.all + ' without the left side count here?'], [k, 'Of: how many ' + c.all + ' have what you know already?']])
          ]], { why: 'What you know already stands on the left: ' + k + ' of ' + known.n + '.' })
        ]
      };
    }
  });

  // ---------- question 4: which groups have to be counted ----------
  var FIVE = ['C', 'F', 'G', 'R', 'S'], DUOS = [], TRIOS = [];
  FIVE.forEach(function (a, i) { FIVE.forEach(function (b, j) { if (j > i) DUOS.push(a + b); FIVE.forEach(function (c, l) { if (j > i && l > j) TRIOS.push(a + b + c); }); }); });
  function inside(small, big) { return small.split('').every(function (c) { return has(big, c); }); }
  kind('A4.3.5', {
    id: 'groups', q: 4, land: 2, form: 'Trace', tag: 'how many rows are enough', keeps: 'ten walks on one beach', list: range(0, 60),
    make: function (r, item) {
      var least = [3, 3, 4, 3, 2][item % 5], target = item % 4;   // target: how many groups of three stay. 3 stands for three or more
      var it = until(function () {
        var walks = range(0, 10).map(function () { return FIVE.filter(function () { return r.next() < (least === 2 ? 0.45 : least === 3 ? 0.55 : 0.62); }).join(''); });
        if (walks.some(function (w) { return !w; })) return null;
        var count = function (g) { return walks.filter(function (w) { return inside(g, w); }).length; };
        if (FIVE.some(function (c) { return count(c) < least; })) return null;
        var gone = DUOS.filter(function (d) { return count(d) < least; });
        if (gone.length < 1 || gone.length > 5) return null;
        var asked = TRIOS.filter(function (t) { return !gone.some(function (d) { return inside(d, t); }); });
        if (asked.length < 2 || asked.length > 6) return null;
        var stay = asked.filter(function (t) { return count(t) >= least; });
        if (Math.min(stay.length, 3) !== target) return null;
        var top = Math.max.apply(null, asked.map(count)), best = asked.filter(function (t) { return count(t) === top; });
        if (best.length !== 1 || top < 1) return null;
        var by = r.shuffle(FIVE).filter(function (c) { var m = asked.filter(function (t) { return has(t, c); }).length; return m > 0 && m < asked.length; })[0];
        return by ? { walks: walks, count: count, gone: gone, asked: asked, stay: stay, top: top, best: best[0], by: by } : null;
      });
      var count = it.count, asked = it.asked, by = it.by, halves = [asked.filter(function (t) { return has(t, by); }), asked.filter(function (t) { return !has(t, by); })];
      var fewer = function (list, say) { return list.length > 1 ? list.map(function (x) { return [others(list, x), say]; }) : []; };
      var edge = DUOS.filter(function (d) { return count(d) === least; });
      var half = function (i) {
        var L = (i ? 'Without ' : 'With ') + by + ': ', all = TRIOS.filter(function (t) { return has(t, by) === !i; }), right = halves[i], stay = right.filter(function (t) { return has(it.stay, t); });
        return setOf((i ? 'without ' : 'with ') + by, right, [[all, L + 'does one of these hold a pair that does not stay?'], [halves[1 - i], L + 'that is the other half of the list.'], [asked, L + 'take only one half of the list here.'], stay.length < right.length && [stay, L + 'these stay after counting. Which ones had to be counted first?']]
          .concat(fewer(right, L + 'is there another one whose three pairs all stay?'), others(all, null).filter(function (t) { return !has(right, t); }).map(function (t) { return [all.filter(function (x) { return has(right, x) || x === t; }), L + 'take the three pairs out of each group. Do all of them stay?']; })));
      };
      var grid = range(0, 5).map(function (i) { return [DUOS[i], String(count(DUOS[i])), DUOS[i + 5], String(count(DUOS[i + 5]))]; });
      return {
        spec: { walks: it.walks, least: least, by: by },
        stem: [
          P('Somebody took ten walks along the same beach and wrote down what the sea had left there: a cork (**C**), a feather (**F**), a piece of glass (**G**), a rope (**R**) or a shell (**S**).'),
          TABLE(['walk'].concat(FIVE), it.walks.map(function (w, i) { return [String(i + 1)].concat(FIVE.map(function (c) { return has(w, c) ? 'yes' : ''; })); })),
          P('A group of things stays if it was there on **at least ' + least + ' walks**. Each of the five things stays. Apriori has counted the pairs as well:'),
          TABLE(['pair', 'walks', 'pair', 'walks'], grid)
        ],
        parts: [
          part('Which pairs do not stay?', [[setOf('the pairs', it.gone, [[DUOS.filter(function (d) { return !has(it.gone, d); }), 'These pairs stay. Which ones do not?'], edge.length && [it.gone.concat(edge), 'At least ' + least + ' walks: is a pair with exactly ' + least + ' enough?'], edge.length && [edge, 'At least ' + least + ' walks: is a pair with exactly ' + least + ' enough?']].concat(fewer(it.gone, 'Is there another pair that came on too few walks?')))]], { why: 'Walks: ' + and(it.gone.map(function (d) { return d + ' ' + count(d); })) + '. At least ' + least + ' are needed.' }),
          part('Which groups of three does Apriori have to count now? Write the letters of a group in the order of the alphabet. One mark for the groups with ' + by + ' in them, and one for those without ' + by + '.', [[half(0)], [half(1)]], { why: 'In these groups all three pairs stay. Each of the other ' + (10 - asked.length) + ' holds at least one pair that does not stay, so nobody has to count it.' }),
          part('Count these groups in the table of the walks. Which one was there most often, and on how many walks? And how many of these groups stay? One mark for the group with its walks, and one for the last number.', [
            { f: [seq('most often', [it.best], others(asked, it.best).map(function (t) { return [[t], 'Most often: count ' + t + ' and the other groups once more, walk by walk.']; }).concat(TRIOS.filter(function (t) { return !has(asked, t); }).map(function (t) { return [[t], 'Most often: did this group have to be counted?']; }))),
              num('walks', it.top, [[it.top - 1, 'Walks: go down the three columns once more.'], [it.top + 1, 'Walks: go down the three columns once more.'], [10, 'Walks: how many of the ten had all three things?']])] },
            { f: [num('groups that stay', it.stay.length, [[asked.length, 'Groups that stay: those are all that had to be counted. Which of them came on at least ' + least + ' walks?'], [it.stay.length - 1, 'Groups that stay: a group with exactly ' + least + ' walks is enough.'], [it.stay.length + 1, 'Groups that stay: count each group once more. At least ' + least + ' walks are needed.'], [10, 'Groups that stay: how many groups had to be counted at all?']])] }
          ], { show: [TABLE(['group of three', 'walks', 'it stays'], asked.map(function (t) { return [t, String(count(t)), count(t) >= least ? 'yes' : 'no']; }))] })
        ]
      };
    }
  });

  // ---------- question 7: what a rule lets one say ----------
  var THINGS = ['a storm', 'a twin', 'a dog', 'a train', 'a knife', 'a letter', 'a boat', 'a doctor', 'a party', 'a clock'];
  // two kinds of pairs: the first thing says something about the second, or it does not say what one may think. Each gives [x, y, both]
  var STRONG = [
    function (r, n) { var x = r.int(4, n / 4); return [x, r.int(x + 3, 0.6 * n), x]; },
    function (r, n) { var x = r.int(6, n / 3), y = r.int(6, 0.45 * n); return [x, y, r.int(Math.ceil(0.6 * x), Math.min(Math.floor(0.9 * x), y))]; }
  ];
  var WEAK = [
    function (r, n) { var x = 2 * r.int(3, n / 4), y = Math.round(n * r.pick([0.6, 0.7, 0.75, 0.8])); return x * y % n ? null : [x, y, x * y / n]; },   // it comes just as often in all rows
    function (r, n) { var x = r.int(8, n / 2), y = Math.round(n * r.pick([0.75, 0.8, 0.85])); return [x, y, Math.round(x * (y / n - r.pick([0.15, 0.2])))]; },   // most have it, and in all rows even more
    function (r, n) { var x = r.int(6, n / 3), y = r.int(Math.ceil(0.4 * n), 0.6 * n); return [x, y, r.int(1, Math.max(1, Math.floor(0.25 * x)))]; }   // few have it
  ];
  kind('A4.3.5', {
    id: 'say', q: 7, land: 3, form: 'Can or not?', tag: 'reading a rule', keeps: 'three measures', list: range(0, 60),
    make: function (r, item) {
      var n = [40, 60, 80, 50, 100][item % 5], names = r.sample(THINGS, 4), MAY = ['can', 'cannot'];
      var it = until(function () {
        var s = STRONG[item % 2](r, n), w = WEAK[Math.floor(item / 2) % 3](r, n);
        if (!s || !w) return null;
        var two = [[names[0], names[1]].concat(s), [names[2], names[3]].concat(w)], fits = two.every(function (p) { var a = p[2], b = p[3], k = p[4]; return k >= 1 && k <= a && k <= b && a + b - k <= n && 2 * k !== a && 2 * k !== b && b < n; });
        if (!fits) return null;
        // how far the two shares are apart: either the same, or easy to tell apart
        if (two.some(function (p) { var d = Math.abs(p[4] / p[2] - p[3] / n); return d > 0 && d < 0.1; })) return null;
        var says = [], lone = function (a) { return a.replace(/^a /, ''); };
        var full = function (t) { var may = says.filter(function (s) { return s.true === t; }).length; return may >= 3; };
        function add(type, pair, text, ok, why, hint) { if (full(ok)) return false; says.push({ type: type, pair: pair, text: text, true: ok, why: why, hint: hint }); return true; }
        function support(p) {
          var k = p[4], real = 100 * k / n, near = [10, 20, 25, 30, 40, 50].filter(function (c) { var d = Math.abs(c - real); return d >= 3 && d <= 20 && n * c % 100 === 0; });
          if (!near.length) return false;
          var c = r.pick(near);
          return add('support', p, 'At least ' + c + '% of the ' + n + ' novels have both ' + p[0] + ' and ' + p[1] + '.', real >= c, k + ' of ' + n + ' novels have both. At least ' + n * c / 100 + ' are needed.', 'how many of all ' + n + ' novels have both?');
        }
        function sure(p, turned) {
          var x = turned ? p[1] : p[0], y = turned ? p[0] : p[1], m = turned ? p[3] : p[2], k = p[4], word = k === m ? r.pick(['Every', 'Every', 'Fewer than half of the']) : r.pick(2 * k > m ? ['Most', 'Every', 'Most', 'Fewer than half of the'] : ['Most', 'Fewer than half of the', 'Every']);
          var ok = word === 'Every' ? k === m : word === 'Most' ? 2 * k > m : 2 * k < m;
          return add('confidence', p, word === 'Every' ? 'Every novel with ' + x + ' has ' + y + ' too.' : word + ' novels with ' + x + ' have ' + y + ' too.', ok, k + ' of the ' + m + ' novels with ' + x + ' have ' + y + '.', 'in how many of the novels with ' + x + ' is there ' + y + ' too?');
        }
        function compare(p) {
          var k = p[4], d = k * n - p[2] * p[3], real = d > 0 ? 0 : d < 0 ? 2 : 1, word = r.pick(real === 1 ? [0, 1, 0] : real === 0 ? [0, 0, 2, 1] : [2, 2, 0, 1]);
          var y = capital(p[1]), text = y + ' comes ' + ['more often', 'just as often', 'less often'][word] + ' in the novels with ' + p[0] + ' ' + (word === 1 ? 'as' : 'than') + ' in all ' + n + '.';
          return add('lift', p, text, word === real, 'With ' + p[0] + ' it is ' + k + ' of ' + p[2] + ', and in all novels ' + p[3] + ' of ' + n + '. So the lift is ' + ['above 1', 'exactly 1', 'below 1'][real] + '.', 'which share of the novels with ' + p[0] + ' has ' + p[1] + ', and which share of all ' + n + '?');
        }
        var turn = Math.floor(item / 6) % 2 === 0;
        if (!support(r.pick(two)) || !sure(two[0], false) || !(turn ? sure(two[0], true) : sure(two[1], false)) || !compare(two[1]) || !compare(two[0])) return null;
        return { two: two, says: r.shuffle(says) };
      });
      var LEAD = { support: 'does this sentence speak of all ' + n + ' novels, or only of some?', confidence: 'does this sentence speak of all ' + n + ' novels, or only of some?', lift: 'how many shares does this sentence compare?' };
      return {
        spec: { n: n, pairs: it.two, says: it.says.map(function (s) { return s.text; }) },
        stem: [
          P('Somebody has read ' + n + ' detective novels and noted what comes in them.'),
          TABLE(['novels', 'how many'], [].concat.apply([['all', String(n)]], it.two.map(function (p) { return [['with ' + p[0], String(p[2])], ['with ' + p[1], String(p[3])], ['with ' + p[0] + ' and ' + p[1], String(p[4])]]; }))),
          P('For each sentence: which of the three measures decides it, and may you say it?')
        ],
        parts: it.says.map(function (s) {
          var right = s.true ? 'can' : 'cannot';
          return part('“' + s.text + '”', [[
            pick('it is decided by', THREE, s.type, others(THREE, s.type).map(function (o) { return [o, 'It is decided by: ' + LEAD[s.type]]; })),
            pick('may you say it', MAY, right, [[s.true ? 'cannot' : 'can', 'May you say it: ' + s.hint]])
          ]], { why: s.why });
        })
      };
    }
  });

  // ---------- question 8: where a wind begins to be strong ----------
  kind('A4.3.5', {
    id: 'limit', q: 8, land: 3, form: 'Zhng it', tag: 'from a number to a yes', keeps: 'ten days with wind', list: range(0, 60),
    make: function (r, item) {
      var edge = [item % 2 === 0, Math.floor(item / 2) % 2 === 0], last = item % 5 === 3;   // edge: the limit is itself a wind of the table. last: the second limit is the best one already
      var it = until(function () {
        var winds = [r.int(8, 14)], i;
        for (i = 1; i < 10; i += 1) winds.push(winds[i - 1] + r.int(3, 9));
        var y = r.pick([4, 5]), top = r.int(2, 4), low = r.sample(range(0, 9 - top), y - top), yes = range(0, 10).map(function (j) { return j >= 10 - top || has(low, j); });
        if (top >= y) return null;
        var a = [r.int(5, 9), r.int(2, 6)];
        if (a[1] >= a[0] || (a[1] === top) !== last) return null;
        var got = a.map(function (m) { return yes.filter(function (v, j) { return v && j >= 10 - m; }).length; });
        if (got.some(function (k, j) { return k < 1 || !exact(k, a[j]) || !exact(10 * k, a[j] * y); })) return null;
        var over = a.map(function (m, j) { var lo = winds[9 - m], hi = winds[10 - m]; return edge[j] ? lo : hi - lo > 1 ? r.int(lo + 1, hi - 1) : null; });
        return has(over, null) || over[0] === over[1] ? null : { winds: winds, y: y, top: top, yes: yes, a: a, got: got, over: over };
      });
      var y = it.y, best = it.winds[10 - it.top], first = it.winds[range(0, 10).filter(function (j) { return it.yes[j]; })[0]];
      var ask = function (j) {
        var m = it.a[j], k = it.got[j], c = it.over[j];
        return part((j ? 'Now' : 'Say first that') + ' “strong” means **over ' + c + ' km/h**. One mark for the first three numbers, and one for the confidence with the lift.', [
          { f: [
            num('days with strong wind', m, [edge[j] && [m + 1, 'Days with strong wind: is a wind of ' + c + ' km/h over ' + c + '?'], [m + 1, 'Days with strong wind: count them once more, from the last row up.'], [m - 1, 'Days with strong wind: count them once more, from the last row up.'], [10 - m, 'Days with strong wind: those are the other days.'], [10, 'Days with strong wind: is every wind of the table over ' + c + ' km/h?']]),
            num('of these, inside out', k, [[y, 'Inside out: do all of these days have a strong wind?'], [m, 'Inside out: did it happen on every day with strong wind?'], [k - 1, 'Inside out: count once more, from the last row up.'], [k + 1, 'Inside out: count once more, from the last row up.']]),
            num('support', dec(k, 10), supports('Support: ', 'days', 10, m, y, k))
          ], why: k + ' ÷ 10 = ' + dec(k, 10) + '.' },
          { f: [num('confidence', dec(k, m), sures('Confidence: ', 'days', 10, m, y, k)), num('lift', dec(10 * k, m * y), lifts('Lift: ', 'days', 10, m, y, k))], why: k + ' ÷ ' + m + ' = ' + dec(k, m) + ', and ' + dec(k, m) + ' ÷ ' + dec(y, 10) + ' = ' + dec(10 * k, m * y) + '.' }
        ]);
      };
      return {
        spec: { days: it.winds.map(function (w, j) { return [w, it.yes[j]]; }), over: it.over },
        stem: [
          P('On ten days somebody measured the wind and noted whether an umbrella turned inside out. The days are in the order of the wind.'),
          TABLE(['wind, km/h', 'inside out'], it.winds.map(function (w, j) { return [String(w), it.yes[j] ? 'yes' : '']; })),
          P('The rule is **' + rule('strong wind', 'inside out') + '**. But where does a strong wind begin?')
        ],
        parts: [
          ask(0), ask(1),
          part('Somebody wants a rule that was right on every day with strong wind, and that rests on as many days as possible. Which wind of the table is then the lowest that counts as strong, and what is the support?', [[
            num('km/h', best, [[it.winds[9 - it.top], 'Km/h: what happened on that day?'], [it.winds[9], 'Km/h: that rests on one day only. Can more days come in?'], it.top > 2 && [it.winds[11 - it.top], 'Km/h: can one more day come in?'], [first, 'Km/h: was the rule right on every day from there on?'], [it.over[0], 'Km/h: nobody has fixed the limit. Look for the best one yourself.'], [it.over[1], 'Km/h: nobody has fixed the limit. Look for the best one yourself.']]),
            num('support', dec(it.top, 10), [[it.top, 'Support: that is a number of days. Divide it by all 10.'], [1, 'Support: that is the confidence. Divide by all ten days.'], [dec(y, 10), 'Support: do all of these days have a strong wind now?'], [dec(it.got[0], 10), 'Support: that belongs to another limit.'], [dec(it.got[1], 10), 'Support: that belongs to another limit.'], [10 * it.top, 'Support: ' + HUNDRED]])
          ]], { why: 'From ' + best + ' km/h on it happened every time, on ' + it.top + ' of 10 days. Whoever makes the rule sets the limit, and has to say why.' })
        ]
      };
    }
  });

  // ---------- question 9: from the measures back to the counts ----------
  var SHOPS = [{ at: 'A shop for model planes', x: 'a plane', y: 'glue' }, { at: 'A pet shop', x: 'cat food', y: 'a ball' }, { at: 'A kitchen shop', x: 'a pan', y: 'a lid' }], BACK = null;
  function bare(w) { return w.replace(/^a /, ''); }
  function backs() {   // all counts that fit, [n, x, y, both]: those with a lift above 1, below 1, and of exactly 1
    if (BACK) return BACK;
    BACK = [[], [], []];
    [200, 400, 500, 1000].forEach(function (n) {
      range(2, 13).forEach(function (i) { range(1, 13).forEach(function (j) { range(2, 19).forEach(function (c) {
        var x = i * n / 20, y = j * n / 20, k = x * c / 20;
        if (x === y || k !== Math.round(k) || k > y || k < 4 || x + y - k > n || !exact(k, n) || !exact(k, y) || !exact(k * n, x * y)) return;
        var l = k * n / (x * y);
        if (l > 4 || l < 0.4 || Math.abs(k / x - k / y) < 0.1) return;
        BACK[l > 1 ? 0 : l < 1 ? 1 : 2].push([n, x, y, k]);
      }); }); });
    });
    return BACK;
  }
  kind('A4.3.5', {
    id: 'back', q: 9, land: 3, form: 'Gostan', tag: 'from measures to counts', keeps: 'one rule of a shop', list: range(0, 60),
    make: function (r, item) {
      var way = item % 3, group = [0, 0, 0, 1, 0, 0, 0, 1, 0, 2][Math.floor(item / 3) % 10], pool = backs()[group], t = pool[(101 * item + 17) % pool.length], n = t[0], x = t[1], y = t[2], k = t[3];
      var nf = K.nf, c = SHOPS[Math.floor(item / 3) % 3], X = c.x, Y = c.y, first = rule(bare(X), bare(Y)), other = rule(bare(Y), bare(X)), s = dec(k, n), sure = dec(k, x), back = dec(k, y), lift = dec(k * n, x * y);
      var wX = 'with ' + X, wY = 'with ' + Y;
      var both = part('How many receipts have both ' + X + ' and ' + Y + '?', [[num('receipts', k, way === 1
        ? [[short(sure * n), 'The confidence is a share of the receipts ' + wX + ', not of all.'], [x, 'Those are all receipts ' + wX + '. Which share of them has both?'], [short(x / sure), 'Multiply here: the receipts with both are a part of those ' + wX + '.']]
        : [[short(sure * n), 'Which of the measures is a share of all receipts?'], [short(s * 100), 'How many are there in all?'], [short(k * sure), 'One measure is enough here. Which one is a share of all receipts?'], [short(lift * n), 'Which of the measures is a share of all receipts?']])]], { why: way === 1 ? sure + ' × ' + x + ' = ' + k + '.' : s + ' × ' + nf(n) + ' = ' + k + '.' });
      var ofX = part('How many receipts have ' + X + '?', [[num('receipts', x, [[short(k * sure), 'The receipts with both are a part of these. Do you multiply, or divide?'], [short(sure * n), 'The confidence is a share of the receipts ' + wX + ', not of all.'], [k, 'Those have both. Are there receipts ' + wX + ' and without ' + Y + '?'], [y, 'Which of the two things stands on the left of the arrow?']])]], { why: k + ' are ' + sure + ' of them: ' + k + ' ÷ ' + sure + ' = ' + x + '.' });
      var ofY = part('How many receipts have ' + Y + '?', [[num('receipts', y, way === 2
        ? [[short(k * back), 'The receipts with both are a part of these. Do you multiply, or divide?'], [x, 'Which confidence belongs to the receipts ' + wY + '?'], [short(back * n), 'The confidence is a share of the receipts ' + wY + ', not of all.']]
        : [[short(sure * lift * n), 'The lift says how many times as high the confidence is as the share of all receipts that have ' + Y + '. Do you multiply, or divide?'], [dec(sure, lift), 'That is a share of all receipts. How many receipts is that?'], [x, 'Those are the receipts ' + wX + '.'], [short(sure * n), 'It would be this many if the lift were 1.'], [short(x * lift), 'The lift compares the confidence with the share of all receipts that have ' + Y + '.']])]], { why: way === 2 ? k + ' are ' + back + ' of them: ' + k + ' ÷ ' + back + ' = ' + y + '.' : sure + ' ÷ ' + lift + ' = ' + dec(y, n) + ', and ' + dec(y, n) + ' × ' + nf(n) + ' = ' + y + '.' });
      var turned = part('Turn the arrow round: **' + other + '**. What is its confidence?', [[num('confidence', back, [[sure, 'That is the confidence of the first rule. Which receipts do you divide by now?'], [s, 'Divide by the receipts ' + wY + ', not by all.'], [dec(y, k), 'That is turned upside down. Which of the two numbers is divided?'], [dec(1, sure), 'Count: how many of the receipts ' + wY + ' have ' + X + ' too?'], [dec(y, n), 'Do the receipts without ' + Y + ' count here?'], [short(100 * k / y), capital(HUNDRED)]])]], { why: k + ' ÷ ' + y + ' = ' + back + '.' });
      var share = part('What is the support of this rule?', [[num('support', s, [[k, 'That is a number of receipts. Divide it by all.'], [sure, 'That is the confidence. Divide by all receipts.'], [dec(x, n), 'Count the receipts with both, and not all ' + wX + '.'], [short(100 * k / n), capital(HUNDRED)]])]], { why: k + ' ÷ ' + nf(n) + ' = ' + s + '.' });
      var high = part('What is the lift? Both rules have the same one.', [[num('lift', lift, [[dec(y, n), 'That is the share of all receipts that have ' + Y + '. What do you divide by it?'], [dec(y, x), 'Compare one confidence with the share of its right side in all receipts.'], [dec(x, y), 'Compare one confidence with the share of its right side in all receipts.'], [dec(k * y, x * n), 'Divide, and do not multiply.'], [dec(x * y, k * n), 'That is turned upside down. The confidence is what you divide.'], [1, 'Is the confidence just the share of all receipts that have ' + Y + '?']])]], { why: sure + ' ÷ ' + dec(y, n) + ' = ' + lift + '. Or ' + back + ' ÷ ' + dec(x, n) + ' = ' + lift + '.' });
      var given = [[['all receipts', n], ['support', s], ['confidence', sure], ['lift', lift]], [['all receipts', n], ['receipts ' + wX, x], ['confidence', sure], ['lift', lift]], [['all receipts', n], ['support', s], ['confidence of ' + first, sure], ['confidence of ' + other, back]]][way];
      return {
        spec: { shop: c.at, left: X, right: Y, given: given },
        stem: [
          P(c.at + ' has kept its receipts, and a program has found a rule in them: **' + first + '**. The receipts are lost now. Only these numbers are left:'),
          TABLE(['what is left', 'number'], given.map(function (g) { return [g[0], nf(g[1])]; }))
        ],
        parts: way === 0 ? [both, ofX, ofY, turned] : way === 1 ? [both, share, ofY, turned] : [both, ofX, ofY, high]
      };
    }
  });

  // ---------- question 10: all rows, and then in two groups ----------
  // each row: how many are in the first group, with the left side, with the right side, with both. Then the same for the second group
  var GROUPS = [
    [[200, 150, 140, 105, 200, 30, 20, 3], [100, 40, 80, 32, 100, 20, 20, 4], [200, 150, 160, 120, 200, 30, 40, 6], [100, 60, 50, 30, 300, 20, 30, 2], [200, 140, 180, 126, 200, 20, 20, 2], [100, 50, 90, 45, 300, 30, 30, 3], [100, 50, 50, 25, 300, 50, 30, 5], [100, 60, 80, 48, 100, 20, 20, 4], [200, 120, 120, 72, 200, 30, 40, 6], [100, 80, 70, 56, 300, 80, 30, 8], [50, 30, 30, 18, 150, 45, 30, 9], [50, 20, 25, 10, 150, 30, 15, 3], [100, 70, 90, 63, 100, 30, 30, 9], [50, 20, 45, 18, 150, 30, 15, 3], [200, 120, 80, 48, 200, 60, 20, 6], [50, 25, 30, 15, 150, 15, 30, 3], [200, 80, 140, 56, 200, 40, 20, 4], [100, 40, 70, 28, 300, 20, 30, 2], [100, 40, 90, 36, 100, 10, 30, 3], [50, 30, 25, 15, 150, 20, 15, 2], [50, 35, 30, 21, 150, 15, 30, 3], [100, 70, 50, 35, 300, 30, 30, 3], [100, 70, 60, 42, 100, 30, 20, 6], [100, 60, 90, 54, 100, 20, 30, 6], [200, 120, 180, 108, 200, 40, 20, 4], [100, 60, 70, 42, 300, 20, 90, 6], [100, 50, 80, 40, 100, 25, 20, 5], [100, 70, 50, 35, 300, 70, 30, 7], [200, 110, 180, 99, 200, 50, 20, 5], [200, 140, 180, 126, 200, 60, 60, 18]],
    [[200, 100, 100, 80, 200, 50, 20, 10], [200, 130, 100, 78, 200, 10, 60, 6], [100, 40, 50, 24, 300, 40, 30, 8], [100, 50, 50, 40, 300, 50, 30, 10], [200, 80, 120, 72, 200, 20, 40, 8], [150, 60, 90, 54, 50, 15, 10, 6], [50, 25, 20, 20, 150, 25, 30, 10], [100, 60, 50, 48, 100, 20, 20, 8], [100, 50, 40, 40, 100, 10, 20, 5], [100, 80, 50, 48, 300, 20, 30, 4], [50, 30, 25, 24, 150, 45, 15, 9], [50, 30, 20, 18, 150, 30, 30, 12], [100, 50, 80, 44, 100, 30, 20, 12], [150, 90, 90, 81, 50, 10, 10, 4], [120, 80, 60, 56, 80, 20, 20, 8]],
    [[100, 60, 50, 24, 300, 40, 30, 2], [200, 100, 160, 72, 200, 25, 40, 3], [50, 25, 25, 10, 150, 25, 15, 2], [100, 80, 50, 36, 300, 50, 30, 3], [100, 50, 60, 27, 300, 50, 60, 9], [200, 100, 140, 63, 200, 25, 20, 2], [60, 35, 45, 21, 140, 15, 35, 3], [60, 30, 45, 18, 140, 10, 35, 2], [50, 40, 25, 18, 150, 40, 15, 2], [200, 150, 120, 81, 200, 50, 20, 3], [50, 25, 35, 14, 150, 25, 15, 2], [100, 50, 50, 20, 300, 50, 30, 4], [100, 70, 50, 28, 300, 50, 30, 2], [100, 50, 60, 24, 300, 25, 60, 3], [200, 150, 120, 81, 200, 25, 40, 3]]
  ];
  var CROWDS = [
    { say: function (n) { return 'A town has asked ' + n + ' homes what they own: a lawn mower, a swing for children, both or neither.'; }, all: 'homes', x: 'mower', y: 'swing', X: 'a mower', two: ['with a garden', 'without a garden'], claim: 'So a mower makes people buy a swing.', third: 'Homes with a garden have both more often.' },
    { say: function (n) { return 'On ' + n + ' days somebody noted whether there were snails on the path, and whether people queued for taxis.'; }, all: 'days', x: 'snails', y: 'queue', X: 'snails', two: ['with rain', 'without rain'], claim: 'So snails bring people into taxis.', third: 'Both come more often with rain.' },
    { say: function (n) { return 'A garage has looked into ' + n + ' cars: which of them have a rack for skis, and which have snow chains?'; }, all: 'cars', x: 'rack', y: 'chains', X: 'a rack', two: ['from the mountains', 'from the coast'], claim: 'So a rack brings chains into the car.', third: 'Cars from the mountains have both more often.' }
  ];
  var ANSWERS = ['no: inside each group it makes no difference', 'perhaps: it is so inside each group too', 'no: inside each group it is the other way round', 'yes: the lift for all of them together is greater than 1'];
  kind('A4.3.5', {
    id: 'split', q: 10, land: 3, form: 'Why like that?', tag: 'all rows, then in two groups', keeps: 'one rule, and two groups', list: range(0, 60),
    make: function (r, item) {
      var level = item < 30 ? 0 : item < 45 ? 1 : 2, t = GROUPS[level][item - [0, 30, 45][level]], c = CROWDS[item % 3];
      var one = t.slice(0, 4), two = t.slice(4), all = one.map(function (v, i) { return v + two[i]; }), n = all[0], x = all[1], y = all[2], k = all[3], first = rule(c.x, c.y);
      var box = function (g, name) {
        var other = g === one ? two : one, L = capital(name) + ': ';
        return num(name, dec(g[3] * g[0], g[1] * g[2]), [
          [dec(g[3], g[1]), L + 'that is the confidence. How often does the right side come in this whole group? Divide by that.'], [dec(k * n, x * y), L + 'that was for all. Take only this group.'], [dec(other[3] * other[0], other[1] * other[2]), L + 'that belongs to the other group.'],
          [dec(g[3] * n, g[1] * y), L + 'compare with the ' + c.all + ' of this group only.'], [dec(g[1] * g[2], g[3] * g[0]), L + 'that is turned upside down. The confidence is what you divide.'], [dec(g[3], g[0]), L + 'that is the support in this group.']
        ]);
      };
      var HINT = ['What did the lifts of the two groups say?', 'What did the lifts of the two groups say?', 'What did the lifts of the two groups say?', 'It says that the two come together. What is left of that inside the two groups?'];
      var opts = r.shuffle(ANSWERS);
      var line = function (name, g) { return [name].concat(g.map(String)); };
      return {
        spec: { rows: [[c.two[0]].concat(one), [c.two[1]].concat(two)], about: c.all },
        stem: [
          P(c.say(n)),
          TABLE([c.all, 'in all', c.x, c.y, 'both'], [line(c.two[0], one), line(c.two[1], two), line('all ' + c.all, all)])
        ],
        parts: [
          part('Take all ' + n + ' ' + c.all + ' together. What are the confidence and the lift of **' + first + '**? One mark for each.', [
            { f: [num('confidence', dec(k, x), sures('Confidence: ', c.all, n, x, y, k))], why: k + ' ÷ ' + x + ' = ' + dec(k, x) + '.' },
            { f: [num('lift', dec(k * n, x * y), lifts('Lift: ', c.all, n, x, y, k))], why: dec(k, x) + ' ÷ ' + dec(y, n) + ' = ' + dec(k * n, x * y) + '.' }
          ]),
          part('Now take each group for itself. What is the lift of **' + first + '** among the ' + c.all + ' ' + c.two[0] + ', and among those ' + c.two[1] + '? One mark for each.', [[box(one, c.two[0])], [box(two, c.two[1])]], {
            show: [TABLE(['group', 'confidence', c.y + ', of all in it', 'lift'], [one, two].map(function (g, i) { return [c.two[i], g[3] + ' ÷ ' + g[1] + ' = ' + dec(g[3], g[1]), g[2] + ' ÷ ' + g[0] + ' = ' + dec(g[2], g[0]), String(dec(g[3] * g[0], g[1] * g[2]))]; }), null, true)]
          }),
          part('Somebody reads only the first lift and says: “' + c.claim + '” What do your numbers say to that?', [[pick('the answer', opts, ANSWERS[level], ANSWERS.map(function (o, i) { return [o, HINT[i]]; }).filter(function (q) { return q[0] !== ANSWERS[level]; }))]], {
            why: [c.third + ' That is why the two come together, and inside one group ' + c.X + (c.x === 'snails' ? ' tell' : ' tells') + ' you nothing.', 'The two come together inside each group as well, so the groups do not explain it. But a count never gives the reason.', c.third + ' That hides what happens inside the groups.'][level]
          })
        ]
      };
    }
  });
});
