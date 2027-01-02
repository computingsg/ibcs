/* The fresh questions of unit A4.3.2, classification: k-NN and decision trees. Only the page of this unit loads this script: see "Fresh
   questions" in site/README.md. Here the neighbours are counted from the sums, and a tree is walked question by question.
   tools/fresh/a4_0302.py answers each question again: it measures the distances, and it tries every tree that there can be.
   Fields of dots and trees are blocks of type "ml": site/learning.js draws them, and a field that it refuses is drawn by lot again. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var ML = typeof module !== 'undefined' && module.exports ? require('../learning.js') : window.SSBD_LEARNING;
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, text = K.text, P = K.P, TABLE = K.TABLE, range = K.range, sum = K.sum, many = K.many;
  K.listings('A4.3.2', {}, {});

  function until(f) { var tries = 0, x; do { x = f(); tries += 1; if (tries > 60000) throw new Error('no question after 60,000 tries'); } while (!x); return x; }
  function place(k, item) { return k.order.indexOf(item); }          // which of the 60 it is for a learner: neighbours then get different scenes
  function has(a, x) { return a.indexOf(x) >= 0; }
  function uniq(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }); }
  function and(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function sq(x) { return x * x; }
  function capital(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
  function most(labels) { return labels.filter(function (l) { return l === labels[0]; }).length * 2 > labels.length ? labels[0] : labels.filter(function (l) { return l !== labels[0]; })[0]; }   // of two labels the one that more have: no ties with an odd number
  function times(list) { var out = []; list.forEach(function (c) { range(0, c[1]).forEach(function () { out.push(c[0]); }); }); return out; }
  function DRAW(items) { return { t: 'ml', items: items }; }
  function drawn(it) { try { return ML.check(DRAW([it])); } catch (e) { return false; } }

  // ---------- question 1: a new one among six that the program has learned ----------
  // the two kinds lie in two boxes that overlap: [from, to] of the first number and of the second
  var LEARNED = [
    { say: 'Two kinds of tree drop their cones in a wood: pine and spruce. A program has learned six cones. Then somebody brings a new one.', one: 'cone', cols: ['length', 'width'], is: ['long', 'wide'], kinds: ['pine', 'spruce'], box: [[[4, 10], [4, 7]], [[7, 15], [2, 6]]], at: [[7, 11], [3, 7]], shape: function (long, wide, k) { return k ? wide * 2 <= long + 1 : wide <= long + 1; } },
    { say: 'A museum of farming has old bells. Goats wore some of them, cows wore the others. A program has learned six bells. Then the museum gets a new one.', one: 'bell', cols: ['height', 'width'], is: ['high', 'wide'], kinds: ['goat', 'cow'], box: [[[4, 10], [3, 9]], [[8, 15], [6, 13]]], at: [[7, 12], [5, 10]], shape: function (high, wide) { return wide <= high + 1 && wide >= high - 4; } }
  ];
  // what 1, 3 and 5 neighbours say: each of the six ways in which the three answers can differ nine times, and all alike six times
  var VOTES = times([[[0, 0, 1], 9], [[0, 1, 1], 9], [[0, 1, 0], 9], [[1, 1, 0], 9], [[1, 0, 0], 9], [[1, 0, 1], 9], [[0, 0, 0], 3], [[1, 1, 1], 3]]);
  kind('A4.3.2', {
    id: 'newone', q: 1, land: 1, form: 'Trace', tag: 'the new one', keeps: 'the sums, and the votes of 1, 3 and 5', list: range(0, 60),
    make: function (r, item) {
      var s = LEARNED[place(this, item) % 2], votes = VOTES[item];
      var q = until(function () {
        var me = s.at.map(function (b) { return r.int(b[0], b[1]); });
        var six = range(0, 6).map(function () { var k = r.int(0, 1); return { at: s.box[k].map(function (b) { return r.int(b[0], b[1]); }), is: k }; });
        six.forEach(function (x) { x.d = [me[0] - x.at[0], me[1] - x.at[1]]; x.sum = sq(x.d[0]) + sq(x.d[1]); });
        if (!six.every(function (x) { return s.shape(x.at[0], x.at[1], x.is); }) || me[1] > me[0]) return null;
        if (uniq(six.map(function (x) { return x.sum; })).length < 6 || six.some(function (x) { return x.sum === 0 || x.sum > 61; })) return null;
        if (six.filter(function (x) { return x.d[0] === 0 || x.d[1] === 0; }).length > 1 || six.some(function (x) { return Math.abs(x.d[0]) + Math.abs(x.d[1]) < 2; })) return null;
        six.forEach(function (x, i) { x.no = i + 1; });
        var order = six.slice().sort(function (a, b) { return a.sum - b.sum; }), far = order.map(function (x) { return Math.sqrt(x.sum); });
        if (far[3] - far[2] < 0.8 || far[5] - far[4] < 0.8) return null;          // in the field after the answers each ring passes clear of the signs
        if ([1, 3, 5].some(function (k, i) { return most(order.slice(0, k).map(function (x) { return x.is; })) !== votes[i]; })) return null;
        return { me: me, six: six, order: order };
      });
      var One = capital(s.one), names = votes.map(function (v) { return s.kinds[v]; }), xs = q.six.map(function (x) { return x.at[0]; }).concat(q.me[0]), ys = q.six.map(function (x) { return x.at[1]; }).concat(q.me[1]);
      var total = function (x) {
        var a = Math.abs(x.d[0]), b = Math.abs(x.d[1]), L = One + ' ' + x.no + ': ';
        return num(s.one + ' ' + x.no, x.sum, [[a + b, L + 'those are the two differences, added up. What happens to each of them before that?'], [sq(a + b), L + 'multiply each difference by itself first, and add after that.'], x.d[0] * x.d[1] < 0 ? [Math.abs(sq(a) - sq(b)), L + 'can a number times itself be less than 0?'] : null,
          b ? [sq(a), L + 'the ' + s.cols[1] + ' counts too.'] : null, a ? [sq(b), L + 'the ' + s.cols[0] + ' counts too.'] : null, [2 * a + 2 * b, L + 'is a difference times itself the same as the difference times 2?']]);
      };
      var vote = function (k, i) {
        var other = s.kinds[1 - votes[i]], near = s.kinds[votes[0]], L = 'k = ' + k + ': ';
        return pick('k = ' + k, s.kinds, names[i], [[other, L + (k === 1 ? 'which of the six sums is the smallest? Read its label.' : other === near ? 'that is the label of the nearest ' + s.one + '. Does it decide alone?' : k === 3 ? 'put the six sums in order. What are the labels of the first three?' : 'only the largest of the six sums stays out. Count the labels of the others.')]]);
      };
      var field = function (named) { return { p: 'dots', x: { name: s.cols[0] + ' in cm', from: Math.min.apply(null, xs) - 1, to: Math.max.apply(null, xs) + 1 }, y: { name: s.cols[1] + ' in cm', from: Math.min.apply(null, ys) - 1, to: Math.max.apply(null, ys) + 1 },
        dots: q.six.map(function (x) { return { no: x.no, at: x.at, is: x.is ? 'two' : 'one' }; }).concat([{ at: q.me, is: '?' }]), rings: [3, 5].map(function (k) { return named ? { at: q.me, k: k, name: 'k = ' + k } : { at: q.me, k: k }; }), words: { one: s.kinds[0], two: s.kinds[1], '?': 'the new one' }, cap: 'The three nearest, and the five nearest' }; };
      var pic = [field(true), field(false)].filter(drawn)[0];
      return {
        spec: { me: q.me, six: q.six.map(function (x) { return x.at.concat(s.kinds[x.is]); }) },
        stem: [P(s.say), TABLE([s.one].concat(s.cols.map(function (c) { return c + ' in cm'; }), ['label', 'sum']), q.six.map(function (x) { return [x.no].concat(x.at, s.kinds[x.is], x.no === 1 ? x.sum : '?').map(String); })),
          P('The new one is **' + q.me[0] + ' cm ' + s.is[0] + ' and ' + q.me[1] + ' cm ' + s.is[1] + '**.')],
        parts: [
          part('For each learned ' + s.one + ', take the two differences, multiply each by itself, and add. The sum of ' + s.one + ' 1 is given. Work out the other five.', [q.six.slice(1, 4).map(total), q.six.slice(4).map(total)],
            { rule: 'One mark for ' + s.one + 's 2, 3 and 4, one for ' + s.one + 's 5 and 6.', show: [TABLE([s.one, 'the sum'], q.six.slice(1).map(function (x) { var a = Math.abs(x.d[0]), b = Math.abs(x.d[1]); return [String(x.no), a + ' × ' + a + ' + ' + b + ' × ' + b + ' = ' + x.sum]; }))] }),
          part('The nearest ' + s.one + 's vote on the new one. What does the program say?', [1, 3, 5].map(function (k, i) { return [vote(k, i)]; }),
            { show: pic ? [DRAW([pic])] : undefined, why: 'In the order of their sums: ' + q.order.map(function (x) { return x.no + ' (' + x.sum + ', ' + s.kinds[x.is] + ')'; }).join(', ') + '. With k = 5 only ' + s.one + ' ' + q.order[5].no + ' has no vote.' })
        ].map(function (p) { if (!p.show) delete p.show; return p; })
      };
    }
  });

  // ---------- question 2: what the three nearest say, and what the tree says ----------
  // trees: [the number that the first question asks about, its limits, what a yes says, the limits of the second question, what yes and no say there]
  var SORTED = [
    { say: 'A program sorts old plays. Is a play a comedy, in which people marry, or a tragedy, in which people die? It has learned from many plays. For a new one it gets two numbers: how many weddings there are, and how many deaths.', one: 'play', cols: ['weddings', 'deaths'], kinds: ['comedy', 'tragedy'], max: [6, 9], trees: [[1, [3, 4, 5], 1, [2, 3], 0, 1], [0, [3, 4], 0, [2, 3, 4], 1, 0]] },
    { say: 'A camera beside a railway says of each train whether it carries goods or passengers. It has learned from many trains. For a new train it gets two numbers: how many wagons it counts, and how many seconds the train needs to pass.', one: 'train', cols: ['wagons', 'seconds'], kinds: ['goods', 'passengers'], max: [36, 48], min: [4, 5], trees: [[0, [14, 16, 18], 0, [12, 15, 18], 0, 1], [1, [18, 20, 24], 0, [12, 14, 16], 0, 1]] }
  ];
  kind('A4.3.2', {
    id: 'ways', q: 2, land: 1, form: 'Compare', tag: 'the way to a label', keeps: 'k = 3, and two questions', list: range(0, 60),
    make: function (r, item) {
      var turn = place(this, item), s = SORTED[turn % 2], t = s.trees[Math.floor(turn / 2) % 2], odd = item % 3, short = item % 5 < 3, edge = item % 2 === 0;
      var first = t[0], second = 1 - first, a = r.pick(t[1]), b = r.pick(t[3]), min = s.min || [0, 0];
      var walk = function (at) { return at[first] >= a ? { says: t[2], asked: 1 } : { says: at[second] >= b ? t[4] : t[5], asked: 2 }; };
      var q = until(function () {
        var rows = range(0, 3).map(function (i) {
          var at = [0, 1].map(function (c) { var limit = c === first ? a : b; return r.bool(0.3) ? limit : r.int(Math.max(min[c], limit - 9), Math.min(s.max[c], limit + 9)); }), w = walk(at), says = i === odd ? 1 - w.says : w.says;
          var near = i !== odd && r.bool(0.4) ? [says, says, says] : r.shuffle([says, says, 1 - says]);
          return { at: at, tree: w.says, asked: w.asked, k: says, near: near };
        });
        var others = rows.filter(function (x, i) { return i !== odd; });
        if (rows[odd].asked !== (short ? 1 : 2) || others[0].tree === others[1].tree || (short && others.every(function (x) { return x.asked === 1; }))) return null;
        if (rows.some(function (x) { return x.at[first] === a || (x.asked === 2 && x.at[second] === b); }) !== edge || uniq(rows.map(function (x) { return x.at.join(); })).length < 3) return null;
        return rows;
      });
      var ask = function (c, limit) { return limit + ' ' + s.cols[c] + ' or more?'; }, tree = { p: 'questions', ask: ask(first, a), yes: { leaf: s.kinds[t[2]] }, no: { ask: ask(second, b), yes: { leaf: s.kinds[t[4]] }, no: { leaf: s.kinds[t[5]] } } };
      var names = ['A', 'B', 'C'], alone = s.cols.map(function (c) { return 'the ' + c + ' alone'; }), both = 'both numbers', row = q[odd];
      return {
        spec: { cols: s.cols, tree: [s.cols[first], a, s.kinds[t[2]], [s.cols[second], b, s.kinds[t[4]], s.kinds[t[5]]]], rows: q.map(function (x) { return x.at.concat([x.near.map(function (l) { return s.kinds[l]; })]); }) },
        stem: [P(s.say), TABLE([s.one].concat(s.cols, 'its three nearest are'), q.map(function (x, i) { return [names[i]].concat(x.at.map(String), x.near.map(function (l) { return s.kinds[l]; }).join(', ')); })), P('From the same plays, a computer has made this tree.'.replace('plays', s.one + 's')), DRAW([tree])],
        parts: [
          part('What do the three nearest say, and what does the tree say?', q.map(function (x, i) {
            var L = names[i] + ', ', on = x.at[first] === a ? [first, a] : x.asked === 2 && x.at[second] === b ? [second, b] : null;
            return [pick(names[i] + ': k = 3', s.kinds, s.kinds[x.k], [[s.kinds[1 - x.k], L + 'k = 3: the three labels stand in the row. What are most of them?']]),
              pick(names[i] + ': the tree', s.kinds, s.kinds[x.tree], [[s.kinds[1 - x.tree], L + 'the tree: ' + (on ? 'is ' + on[1] + ' “' + on[1] + ' or more”?' : 'begin with “' + ask(first, a) + '”, and follow your answer.')]])];
          }), { rule: 'One mark for each ' + s.one + ', with both boxes right.' }),
          part('In one row the two ways do not agree. What did the tree look at there?', [
            [pick('it looked at', alone.concat(both), row.asked === 1 ? alone[first] : both, row.asked === 1 ? [[both, 'Walk down the tree with the numbers of that row. After how many questions does the way end?'], [alone[second], 'Walk down the tree with the numbers of that row. What does the first question ask about?']]
              : alone.map(function (c) { return [c, 'Walk down the tree with the numbers of that row. Where does the first answer lead?']; }))]
          ], { why: names[odd] + ': ' + (row.asked === 1 ? 'the first answer is yes, and there the way ends. So the tree never asked about the ' + s.cols[second] + '.' : 'the first answer is no, so the tree asks its second question too. It has looked at both numbers and still says something else than the three nearest.') })
        ]
      };
    }
  });

  // ---------- question 4: two questions that could come first ----------
  // [the question, the label that a yes points to]. plural: no side has exactly one of a kind, because a drawing would say "1 bees"
  var FIRSTS = [
    { say: 'Some flowers are visited by bees, others by moths. A computer learns from # flowers which is which. It tries two questions, to find the one that comes first.', one: 'flower', kinds: ['bees', 'moths'], plural: true, asks: [['Is it open at night?', 1], ['Is it white?', 1], ['Is it blue?', 0], ['Is it 3 cm deep or deeper?', 1], ['Can an insect sit on it?', 0]] },
    { say: 'People have sent # vases by post. Some came whole, others broken. A computer learns from them which is which. It tries two questions, to find the one that comes first.', one: 'vase', kinds: ['whole', 'broken'], asks: [['Is it 30 cm high or higher?', 1], ['Was there paper around it?', 0], ['Is its neck thin?', 1], ['Is its glass thick?', 0], ['Was it in two boxes?', 0]] }
  ];
  function impurity(sides) { var n = sum(sides.map(sum)); return sum(sides.map(function (c) { return sum(c) / n * (1 - sq(c[0] / sum(c)) - sq(c[1] / sum(c))); })); }
  // All pairs of questions on n things that fit a case, the better question first. A question is its two sides, a side is how many of each
  // kind: no side is a draw, and the two sides say different labels. c: [how its wrong labels stand against those of the other, has it the pure side]
  var PAIRS = {};
  function pairs(n, c) {
    var key = n + c.join();
    if (!PAIRS[key]) PAIRS[key] = [].concat.apply([], range(3, n - 2).map(function (p) {
      var ways = [], out = [];
      range(0, p + 1).forEach(function (a) { range(0, n - p + 1).forEach(function (b) {
        var s = [[a, b], [p - a, n - p - b]];
        if (s.some(function (x) { return sum(x) < 2; }) || a <= b || s[1][0] >= s[1][1] || b + p - a === 0) return;
        ways.push({ sides: s, wrong: b + p - a, mixed: impurity(s), pure: s.filter(function (x) { return x[0] * x[1] === 0; }).length });
      }); });
      ways.forEach(function (x) { ways.forEach(function (y) {
        if (y.mixed - x.mixed >= 0.02 && x.pure === c[1] && y.pure === 1 - c[1] && c[0] === (x.wrong === y.wrong ? 'same' : x.wrong < y.wrong ? 'fewer' : 'more')) out.push([x, y]);
      }); });
      return out;
    }));
    return PAIRS[key];
  }
  // how the better question stands against the other one: as many wrong labels, fewer, or more. And which of the two has the pure side
  var CASES = times([[['same', 1], 24], [['fewer', 1], 9], [['fewer', 0], 9], [['more', 1], 18]]);
  kind('A4.3.2', {
    id: 'first', q: 4, land: 2, form: 'Why like that?', tag: 'which question comes first', keeps: 'two questions, tried on the same things', list: range(0, 60),
    make: function (r, item) {
      var s = FIRSTS[place(this, item) % 2], c = CASES[item], flip = item % 2;          // flip: the better one is question 2
      var q = until(function () {
        var rare = c[0] === 'more' || !c[1], n = s.plural ? rare ? r.int(18, 22) : r.int(13, 20) : c[0] === 'more' ? r.int(15, 22) : r.int(10, 14), all = pairs(n, c), asks = r.sample(s.asks, 2), two;
        if (s.plural) all = all.filter(function (p) { return p.every(function (x) { return x.sides.every(function (c) { return !has(c, 1); }); }); });
        if (!all.length) return null;
        two = r.pick(all); if (flip) two = [two[1], two[0]];
        return { n: n, asks: asks, two: two.map(function (x, i) { return { wrong: x.wrong, mixed: x.mixed, sides: asks[i][1] ? [x.sides[1], x.sides[0]] : x.sides }; }) };          // a yes leans to the label that its question points to
      });
      q.two.forEach(function (x) { x.pure = [0, 1].filter(function (i) { return x.sides[i][0] * x.sides[i][1] === 0; }); });
      var two = q.two, best = two[flip], pureOf = two[0].pure.length ? 0 : 1, way = ['yes', 'no'], sides = ['question 1: yes', 'question 1: no', 'question 2: yes', 'question 2: no'], rightSide = sides[pureOf * 2 + two[pureOf].pure[0]];
      var out = best.pure.length ? sum(best.sides[best.pure[0]]) : 0, rest = q.n - out, mixed = two.map(function (x) { return (Math.round(x.mixed * 100) / 100).toFixed(2); });
      var tried = DRAW(two.map(function (x, i) {
        var end = function (c) { return { leaf: null, counts: c }; };
        return { p: 'questions', kinds: s.kinds, ask: q.asks[i][0], yes: end(x.sides[0]), no: end(x.sides[1]), cap: 'Question ' + (i + 1) };
      }));
      var wrongs = function (x, i) {
        var a = x.sides[0], b = x.sides[1], lo = function (c) { return Math.min(c[0], c[1]); }, hi = function (c) { return Math.max(c[0], c[1]); }, L = 'Question ' + (i + 1) + ': ';
        return num('question ' + (i + 1), x.wrong, [[hi(a) + hi(b), L + 'those get the right label. And the others?'], lo(a) ? [lo(a), L + 'that is one side. And the other?'] : null, lo(b) ? [lo(b), L + 'that is one side. And the other?'] : null,
          [sum(a), L + 'that is a whole side. Most of it gets the right label.'], [sum(b), L + 'that is a whole side. Most of it gets the right label.'], [0, L + 'is there a side with two kinds on it? Do all of them get the right label there?']]);
      };
      return {
        spec: { kinds: s.kinds, two: two.map(function (x) { return x.sides; }), shown: mixed },
        stem: [P(s.say.replace('#', ['ten', 'eleven', 'twelve'][q.n - 10] || q.n)), tried, P('Each side gets the label of most of its ' + s.one + 's.')],
        parts: [
          part('How many of the ' + q.n + ' ' + s.one + 's get a wrong label?', two.map(function (x, i) { return [wrongs(x, i)]; }), { show: [TABLE(['', 'its label', 'wrong'], sides.map(function (name, i) { var c = two[i >> 1].sides[i % 2]; return [name, s.kinds[c[0] > c[1] ? 0 : 1], Math.min(c[0], c[1]) + ' of ' + sum(c)]; }))] }),
          part('One of the four sides is not mixed at all, so its impurity is 0. Which one?', [[pick('the pure side', sides, rightSide, sides.map(function (x) { return [x, 'Look at the two numbers of this side. Is one of them 0?']; }))]]),
          part('For the two sides together, the computer works out an impurity of ' + mixed[0] + ' after question 1, and of ' + mixed[1] + ' after question 2. Which question does it put first? How many of the ' + q.n + ' ' + s.one + 's come to a second question then?', [
            [pick('first', ['question 1', 'question 2'], 'question ' + (flip + 1), [['question ' + (2 - flip), best.wrong > two[1 - flip].wrong ? 'First: this one gives fewer wrong labels. Is that what the computer goes by?' : 'First: which of the two impurities says that the sides are less mixed?']])],
            [num('come to a second question', rest, [out ? [out, 'Second question: these are settled. Who has to go on?'] : [q.n - sum(two[pureOf].sides[two[pureOf].pure[0]]), 'Second question: does the question that comes first leave a side that is not mixed?'], [best.wrong, 'Second question: nobody knows yet which ones have a wrong label. Which sides are still mixed?'], [q.n, 'Second question: is there a side on which nothing is left to ask?']].concat(best.sides.map(function (c) { return [sum(c), 'Second question: is this the only side that is mixed?']; })))]
          ], { why: 'The smaller impurity wins. ' + (out ? 'On the side without a mix, ' + many(out, s.one + ' is', s.one + 's are') + ' settled, so ' + q.n + ' − ' + out + ' = ' + rest + ' go on.' : 'Both of its sides are mixed, so all ' + q.n + ' go on.') + (best.wrong > two[1 - flip].wrong ? ' It gives more wrong labels for now, but the next questions can still mend them.' : '') })
        ]
      };
    }
  });

  // ---------- question 5: one wrong label among the five nearest ----------
  var BULBS = [['tulip', 'daffodil'], ['crocus', 'snowdrop'], ['hyacinth', 'daffodil'], ['tulip', 'hyacinth'], ['snowdrop', 'tulip'], ['daffodil', 'crocus']];
  var CHANGES = ['none of them', 'k = 1', 'k = 3', 'k = 5', 'k = 1 and k = 3', 'k = 1 and k = 5', 'k = 3 and k = 5', 'all three'];
  var NEWS = times([[0, 7], [1, 5], [2, 9], [3, 9], [4, 9], [5, 6], [6, 9], [7, 6]]);          // after these, and only after 1, 5 and 7 the three answers have to be alike
  kind('A4.3.2', {
    id: 'label', q: 5, land: 2, form: 'Sabo', tag: 'one wrong label', keeps: 'the five nearest, in their order', bug: true, list: range(0, 60),
    make: function (r, item) {
      var s = BULBS[place(this, item) % 6], news = NEWS[item], leafs = ['turns', 'stays', 'draw'][item % 3];
      var q = until(function () {
        var right = range(0, 5).map(function () { return r.int(0, 1); }), j = r.int(0, 4), now = right.map(function (l, i) { return i === j ? 1 - l : l; });
        var say = function (l) { return [1, 3, 5].map(function (k) { return most(l.slice(0, k)); }); }, a = say(right), b = say(now), changed = [0, 1, 2].filter(function (i) { return a[i] !== b[i]; });
        if (uniq(right.slice(0, 3)).length < 2 || CHANGES.indexOf(changed.length === 3 ? 'all three' : changed.length ? changed.map(function (i) { return 'k = ' + [1, 3, 5][i]; }).join(' and ') : 'none of them') !== news) return null;
        if (uniq(b).length < 2 && [1, 5, 7].indexOf(news) < 0) return null;
        // an end of a tree: how many of the two kinds, before the label was changed
        var own = right[j], m = r.int(2, 5), leaf = [0, 0];
        leaf[own] = leafs === 'turns' ? m + 1 : leafs === 'draw' ? m + 1 : r.bool() ? m + 2 : m - 1;
        leaf[1 - own] = leafs === 'turns' ? m : leafs === 'draw' ? m - 1 : leaf[own] === m + 2 ? m - 1 : m;
        if (leaf[0] + leaf[1] < 5 || leaf[1 - own] < 1) return null;
        return { right: right, now: now, j: j, was: a, says: b, leaf: leaf, own: own };
      });
      var name = function (l) { return s[l]; }, own = q.own, leaf = q.leaf, then = leaf.slice(), ends = s.concat('a tie');
      then[own] -= 1; then[1 - own] += 1;
      var endSays = then[0] === then[1] ? ends[2] : name(then[0] > then[1] ? 0 : 1), three = q.right.slice(0, 3), m3 = most(three), can = [0, 1, 2].filter(function (i) { return three[i] === m3; }).map(function (i) { return String(i + 1); });
      var two = function (n, l) { return many(n, name(l), name(l) + (name(l) === 'crocus' ? 'es' : 's')); };
      return {
        spec: { kinds: s, right: q.right.map(name), at: q.j + 1, leaf: leaf },
        stem: [P('Flower bulbs look alike before they grow. An app names them by their size and weight: is it a ' + s[0] + ' or a ' + s[1] + '? Here are the five learned bulbs that are nearest to a new one, in order, the nearest first. All five labels are right.'),
          TABLE(['place', 'label'], q.right.map(function (l, i) { return [String(i + 1), name(l)]; })), P('The gecko has changed one label in the list of the app: number ' + (q.j + 1) + ' is now down as a **' + name(1 - own) + '**.')],
        parts: [
          part('What does the app say now? Which of the three answers are new?', [
            q.says.map(function (l, i) { var k = [1, 3, 5][i], L = 'k = ' + k + ': '; return pick('k = ' + k, s, name(l), [[name(1 - l), L + (k === 1 ? 'which label does the nearest one have now?' : 'write down the first ' + (k === 3 ? 'three' : 'five') + ' labels as they are now, and count.')]]); }),
            [pick('new', CHANGES, CHANGES[news], CHANGES.map(function (c) { return [c, 'New: work out the three answers with the right labels too, and lay them beside yours.']; }))]
          ], { show: [TABLE(['', 'right labels', 'changed label'], [1, 3, 5].map(function (k, i) { return ['k = ' + k, name(q.was[i]), (q.was[i] !== q.says[i] ? '**' + name(q.says[i]) + '**' : name(q.says[i]))]; }))] }),
          part('A tree has learned the same bulbs. With the right labels, one of its ends holds ' + two(leaf[0], 0) + ' and ' + two(leaf[1], 1) + '. The bulb with the changed label is one of them. An end says what most of its bulbs are down as. What does this one say now, or is it a tie?', [
            [pick('the end says', ends, endSays, ends.map(function (e) { return [e, e === ends[2] ? 'Count both kinds again, after the change. Are there as many of each?' : 'One bulb moves from one kind to the other. What are the two numbers then?']; }))]
          ], { why: 'Now it is ' + two(then[0], 0) + ' and ' + two(then[1], 1) + '.' }),
          part('All labels are right again. With k = 3, one wrong label is enough to change the answer. Which label can do it? Type the place of one.', [
            [text('place', can, range(1, 6).filter(function (i) { return !has(can, String(i)); }).map(function (i) { return [String(i), i > 3 ? 'Does this one vote at all, with k = 3?' : 'How do the three votes stand? Which side has to lose one?']; }), can.join(' or '))]
          ], { why: 'The three votes are ' + and(three.map(name)) + '. If one of the two that say ' + name(m3) + ' changes, the answer changes.' })
        ]
      };
    }
  });

  // ---------- question 8: people with the same taste ----------
  var TASTES = [
    { say: 'A hotel lends its guests all kinds of pillows. The guests give each one that they have tried a mark from 1 (bad) to 5 (very good). An app guesses what a new guest will like.', one: 'pillow', who: 'guest', items: ['feather', 'foam', 'wool', 'straw', 'silk'] },
    { say: 'In a restaurant that serves only puddings, guests give each one that they have tried a mark from 1 (bad) to 5 (very good). An app guesses what a new guest will like.', one: 'pudding', who: 'guest', items: ['rice', 'plum', 'lemon', 'bread', 'date'] },
    { say: 'A bicycle shop lends its saddles for a day. The riders give each one that they have tried a mark from 1 (bad) to 5 (very good). An app guesses what a new rider will like.', one: 'saddle', who: 'rider', items: ['wide', 'narrow', 'gel', 'leather', 'sprung'] }
  ];
  var FOUR = ['A', 'B', 'C', 'D'], DUOS = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]];
  function mean(list) { return sum(list) / list.length; }
  kind('A4.3.2', {
    id: 'guess', q: 8, land: 3, form: 'Like that also can?', tag: 'who the neighbours are', keeps: 'the sums, and the two nearest', list: range(0, 60),
    make: function (r, item) {
      var s = TASTES[place(this, item) % 3], duo = DUOS[item % 6], whole = item % 3 === 0, all = Math.floor(item / 6) % 2 === 0, alone = Math.floor(item / 12) % 2 === 0;          // do all four, or the nearest alone, put the other one first?
      var q = until(function () {
        var me = range(0, 3).map(function () { return r.int(1, 5); }), marks = FOUR.map(function () { return range(0, 5).map(function () { return r.int(1, 5); }); });
        var sums = marks.map(function (m) { return sum(me.map(function (x, i) { return sq(x - m[i]); })); }), order = range(0, 4).sort(function (a, b) { return sums[a] - sums[b]; });
        if (uniq(sums).length < 4 || sums[order[2]] - sums[order[1]] < 2 || sums[order[0]] === 0 || sums[order[3]] > 40) return null;
        if (!has(duo, order[0]) || !has(duo, order[1])) return null;
        var guess = [3, 4].map(function (c) { return mean(duo.map(function (p) { return marks[p][c]; })); }), four = [3, 4].map(function (c) { return mean(marks.map(function (m) { return m[c]; })); }), one = [3, 4].map(function (c) { return marks[order[0]][c]; });
        if (guess[0] === guess[1] || four[0] === four[1] || one[0] === one[1] || (guess[0] % 1 === 0) !== whole || marks[duo[0]][3] === marks[duo[1]][3]) return null;
        var first = guess[0] > guess[1] ? 0 : 1;
        if ((four[first] < four[1 - first]) !== all || (one[first] < one[1 - first]) !== alone) return null;
        return { me: me, marks: marks, sums: sums, order: order, guess: guess, first: first, four: four };
      });
      var items = r.shuffle(s.items), old = items.slice(0, 3), fresh = items.slice(3), given = [q.order[r.int(0, 1)], q.order[r.int(2, 3)]].sort(), asked = range(0, 4).filter(function (p) { return !has(given, p); });
      var pair = function (d) { return FOUR[d[0]] + ' and ' + FOUR[d[1]]; }, who = capital(s.who), G = 'The guess: ';
      var total = function (p) {
        var d = q.me.map(function (x, i) { return Math.abs(x - q.marks[p][i]); }), L = who + ' ' + FOUR[p] + ': ', more = sq(q.marks[p][3]) + sq(q.marks[p][4]);
        return num(s.who + ' ' + FOUR[p], q.sums[p], [[sum(d), L + 'those are the differences, added up. What happens to each of them before that?'], [sq(sum(d)), L + 'multiply each difference by itself first, and add after that.'], [q.sums[p] + more, L + 'the new ' + s.who + ' has not tried the last two. Do they count?']]
          .concat(d.map(function (x, i) { return x ? [q.sums[p] - sq(x), L + 'have you counted all three ' + s.one + 's that both have tried?'] : null; }), [[2 * sum(d), L + 'is a difference times itself the same as the difference times 2?']]));
      };
      var near = duo.map(function (p) { return q.marks[p][3]; });
      return {
        spec: { me: q.me, marks: q.marks, items: fresh, given: given.map(function (p) { return [FOUR[p], q.sums[p]]; }) },
        stem: [P(s.say), TABLE([s.who].concat(old, fresh), FOUR.map(function (f, p) { return [f].concat(q.marks[p].map(String)); }).concat([['new'].concat(q.me.map(String), '?', '?')])),
          P('The app takes the ' + s.one + 's that the new ' + s.who + ' has tried. For each of the other four ' + s.who + 's, it multiplies each difference of the marks by itself, and adds. The sums of ' + pair(given) + ' are ' + q.sums[given[0]] + ' and ' + q.sums[given[1]] + '.')],
        parts: [
          part('Work out the other two sums.', asked.map(function (p) { return [total(p)]; }), { show: [TABLE([s.who, 'the sum'], asked.map(function (p) { return [FOUR[p], q.me.map(function (x, i) { var d = Math.abs(x - q.marks[p][i]); return d + ' × ' + d; }).join(' + ') + ' = ' + q.sums[p]]; }))] }),
          part('The app asks the two ' + s.who + 's who are nearest to the new one. Its guess for a ' + s.one + ' is the mean of their two marks. Who are they? What is the guess for “' + fresh[0] + '”?', [
            [pick('the two nearest', DUOS.map(pair), pair(duo), DUOS.map(function (d) { return [pair(d), 'The two nearest: which two of the four sums are the smallest?']; }))],
            [num('the guess', q.guess[0], [[sum(near), G + 'that is the sum of the two marks. What is their mean?'], [q.four[0], G + 'that is the mean of all four. How many does the app ask?'], [near[0], G + 'that is the mark of one of the two. And the other?'], [near[1], G + 'that is the mark of one of the two. And the other?'], [q.guess[1], G + 'that is the guess for the other ' + s.one + '.'], [mean(duo.map(function (p) { return q.sums[p]; })), G + 'that is the mean of two sums. Which marks did the two give?']])]
          ]),
          part('The app shows the new ' + s.who + ' the one with the higher guess first. Which one is that?', [[pick('first', fresh, fresh[q.first], [[fresh[1 - q.first], all ? 'Whose marks count for the two guesses: those of all four?' : alone ? 'Have you asked both of the nearest two?' : 'Work out the guess for “' + fresh[1] + '” too, from the same two ' + s.who + 's.']])]],
            { why: 'The guesses are ' + q.guess[0] + ' for “' + fresh[0] + '” and ' + q.guess[1] + ' for “' + fresh[1] + '”.' })
        ]
      };
    }
  });

  // ---------- question 9: a tree with four questions, and facts that nobody knows ----------
  // facts: the answer of each thing to each of the four questions
  var KEYS = [
    { say: 'People who like to look at the sky have made a tree that names five planets.', one: 'planet', names: ['Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn'], asks: ['Is it nearer to the Sun than we are?', 'Is it bigger than the Earth?', 'Are there clouds all around it?', 'Does a small telescope show rings?'], heads: ['nearer', 'bigger', 'clouds', 'rings'],
      facts: [[1, 0, 0, 0], [1, 0, 1, 0], [0, 0, 0, 0], [0, 1, 1, 0], [0, 1, 1, 1]] },
    { say: 'A shop that sells only nuts in their shells has made a tree that names five of them.', one: 'nut', names: ['peanut', 'pistachio', 'almond', 'walnut', 'hazelnut'], asks: ['Did it grow under the ground?', 'Is its shell open at one end?', 'Is it flat?', 'Does it look like a small brain?'], heads: ['ground', 'open', 'flat', 'brain'],
      facts: [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1], [0, 0, 0, 0]] }
  ];
  // all trees that ask each of the four questions once and end in five leaves. A tree is a name, or [question, tree after yes, tree after no]
  function trees(s, names, asks) {
    if (names.length === 1) return asks.length ? [] : [names[0]];
    var out = [];
    asks.forEach(function (a) {
      var yes = names.filter(function (n) { return s.facts[n][a]; }), no = names.filter(function (n) { return !s.facts[n][a]; }), rest = asks.filter(function (x) { return x !== a; });
      if (!yes.length || !no.length) return;
      range(0, Math.pow(2, rest.length)).forEach(function (bits) {          // which of the other questions come on the side of the yes
        var left = rest.filter(function (x, i) { return bits >> i & 1; }), right = rest.filter(function (x) { return !has(left, x); });
        if (left.length !== yes.length - 1) return;
        trees(s, yes, left).forEach(function (l) { trees(s, no, right).forEach(function (m) { out.push([a, l, m]); }); });
      });
    });
    return out;
  }
  function wayTo(t, facts) { var way = []; while (Array.isArray(t)) { way.push(t[0]); t = facts[t[0]] ? t[1] : t[2]; } return way; }
  kind('A4.3.2', {
    id: 'stop', q: 9, land: 3, form: 'Can or not?', tag: 'a longer tree', keeps: 'begin at the top, end in a leaf', list: range(0, 60),
    make: function (r, item) {
      var s = KEYS[place(this, item) % 2], stops = [1, 2, 2, 2, 3][item % 5], lure = item % 2 === 0, long = [1, 2, 3, 2, 3, 4][Math.floor(item / 2) % 6];
      if (!s.trees) s.trees = trees(s, range(0, 5), range(0, 4));
      var all = range(0, 4), cannot = 'cannot say';
      var q = until(function () {
        var t = r.pick(s.trees), where = r.sample(all, stops), rows = all.map(function (i) {
          var n = r.int(0, 4), way = wayTo(t, s.facts[n]), off = all.filter(function (a) { return !has(way, a); }), gone;
          if (has(where, i)) gone = [r.pick(way)].concat(r.bool(0.4) ? [r.int(0, 3)] : []);
          else { if (!off.length) return null; gone = r.sample(off, r.int(1, off.length)); }
          return { n: n, gone: uniq(gone).sort(), known: all.map(function (a) { return has(gone, a) ? null : s.facts[n][a]; }), says: has(where, i) ? null : n };
        });
        if (rows.some(function (x) { return !x; }) || uniq(rows.map(function (x) { return x.known.join(); })).length < 4) return null;
        if (uniq(rows.filter(function (x) { return x.says !== null; }).map(function (x) { return x.n; })).length < 4 - stops || uniq(rows.map(function (x) { return x.n; })).length < 3) return null;
        // a row in which a person would know the answer, and the tree does not get to it
        var known = rows.some(function (x) { return x.says === null && s.facts.filter(function (f) { return x.known.every(function (v, a) { return v === null || v === f[a]; }); }).length === 1; });
        if (known !== lure) return null;
        var why = r.int(0, 4), way = wayTo(t, s.facts[why]);
        if (way.length !== long) return null;
        return { t: t, rows: rows, why: why, way: way };
      });
      var draw = function (t, way) { return Array.isArray(t) ? { ask: s.asks[t[0]], yes: draw(t[1]), no: draw(t[2]) } : { leaf: s.names[t] }; };
      var tree = draw(q.t), answer = function (v) { return v === null ? '?' : v ? 'yes' : 'no'; }, name = s.names[q.why];
      tree.p = 'questions'; tree.qw = 27;
      var ABCD = ['A', 'B', 'C', 'D'], options = s.names.concat(cannot), three = ['yes', 'no', 'not asked'];
      var hot = {}; Object.keys(tree).forEach(function (k) { hot[k] = tree[k]; });
      hot.way = q.way.map(function (a) { return s.facts[q.why][a] ? 'yes' : 'no'; }); hot.cap = 'The way to “' + name + '”';
      return {
        spec: { asks: s.heads, tree: (function plain(t) { return Array.isArray(t) ? [s.heads[t[0]], plain(t[1]), plain(t[2])] : s.names[t]; })(q.t), rows: q.rows.map(function (x) { return x.known.map(answer); }), why: name },
        stem: [P(s.say + ' It asks its questions one by one, from the top. Where it gets no answer, it stops.'), DRAW([tree]), P('Here is what is known about four of them. A question mark means that nobody knows.'), TABLE([''].concat(s.heads), q.rows.map(function (x, i) { return [ABCD[i]].concat(x.known.map(answer)); }))],
        parts: [
          part('Can the tree name each ' + s.one + '? Choose its name, or “' + cannot + '”.', q.rows.map(function (x, i) {
            var L = ABCD[i] + ': ';
            return [pick(ABCD[i], options, x.says === null ? cannot : s.names[x.says], options.map(function (o) { return [o, L + (x.says === null ? 'go down from the top. Is there an answer to each question that the tree asks on this way?' : o === cannot ? 'something is not known. Does the tree ask for it on this way?' : 'begin at the top, and follow the answers one by one.')]; }))];
          }), { show: [TABLE(['', 'the way down', 'the end'], q.rows.map(function (x, i) {
            var way = wayTo(q.t, s.facts[x.n]), stop = way.map(function (a) { return has(x.gone, a); }).indexOf(true);
            return [ABCD[i], (stop < 0 ? way : way.slice(0, stop + 1)).map(function (a) { return s.heads[a] + ': ' + answer(x.known[a]); }).join(', '), stop < 0 ? s.names[x.n] : 'it stops'];
          }))] }),
          part('About one more ' + s.one + ' the tree says “' + name + '”. Why? Give the answer to each question, or “not asked”.', [all.map(function (a) {
            var v = has(q.way, a) ? answer(s.facts[q.why][a]) : three[2];
            return pick(s.heads[a], three, v, three.map(function (o) { return [o, capital(s.heads[a]) + ': ' + (v === three[2] ? 'does the tree ask this on the way to “' + name + '”?' : 'go up from “' + name + '” to the top. Which answers lead there?')]; }));
          })], { show: [DRAW([hot])] })
        ]
      };
    }
  });

  // ---------- question 10: from twelve days back to the two questions ----------
  // the first of the two labels holds where both numbers lie on the side that "high" names: 1 is from the limit up, 0 is below it
  var DAYS = [
    { say: 'An artist walks on a rope high above a river. For twelve days somebody has written down how many boats came to watch, how strong the wind was, and whether the artist went or waited.', cols: ['boats', 'wind'], words: [['#', 'boat', 'boats'], ['a wind of #']], names: ['boats', 'wind, from 0 to 12'], labels: ['went', 'waited'], high: [1, 0] },
    { say: 'An old windmill turns only when it is worth it. For twelve days the miller has written down how many sacks of corn there were to grind, how strong the wind was, and whether the mill turned or stood.', cols: ['sacks', 'wind'], words: [['#', 'sack', 'sacks'], ['a wind of #']], names: ['sacks', 'wind, from 0 to 12'], labels: ['turned', 'stood'], high: [1, 1] },
    { say: 'A gate can shut the sea out of a harbour. For twelve days somebody has written down how high the water stood, how strong the wind was, and whether the gate was open or shut.', cols: ['water', 'wind'], words: [['water at #'], ['a wind of #']], names: ['water, in steps of 10 cm', 'wind, from 0 to 12'], labels: ['open', 'shut'], high: [0, 0] }
  ];
  // all trees of two questions that get the days right, the first one about the number f: [limit, the side that ends, what it says, number, limit, what yes says]
  function fitting(days, f) {
    var out = [];
    range(1, 13).forEach(function (a) { [1, 0].forEach(function (side) {
      var ends = days.filter(function (d) { return (d.at[f] >= a ? 1 : 0) === side; }), rest = days.filter(function (d) { return !has(ends, d); });
      if (!ends.length || !rest.length || uniq(ends.map(function (d) { return d.is; })).length > 1) return;
      [0, 1].forEach(function (c) { range(1, 13).forEach(function (b) { [0, 1].forEach(function (y) {
        if (rest.every(function (d) { return d.is === (d.at[c] >= b ? y : 1 - y); })) out.push([a, side, ends[0].is, c, b, y]);
      }); }); });
    }); });
    return out;
  }
  kind('A4.3.2', {
    id: 'limits', q: 10, land: 3, form: 'Gostan', tag: 'from the answers back to the questions', keeps: 'twelve days, and two questions', list: range(0, 60),
    make: function (r, item) {
      var turn = place(this, item), s = DAYS[turn % 3], f = Math.floor(turn / 3) % 2, g = 1 - f, news = [[0, 1], [1, 0], [1, 1], [0, 0]][item % 4];
      var inside = function (at, lim) { return [0, 1].every(function (c) { return (at[c] >= lim[c] ? 1 : 0) === s.high[c]; }) ? 0 : 1; };
      var q = until(function () {
        var lim = [r.int(4, 9), r.int(4, 9)], days = [], used = {};          // no day on an axis: its sign would lie on a number there
        while (days.length < 12) { var at = [r.int(1, 12), r.int(1, 12)]; if (!used[at.join()]) { used[at.join()] = 1; days.push({ at: at, is: inside(at, lim) }); } }
        var ins = days.filter(function (d) { return d.is === 0; }).length;
        if (ins < 3 || ins > 6) return null;
        var fits = fitting(days, f);
        var shapes = [f, g].map(function (c) { return uniq((c === f ? fits : fitting(days, g)).map(function (t) { return [t[1], t[2], t[3], t[5]].join(); })); });
        if (shapes[0].length !== 1 || shapes[1].length !== 1 || fits[0][3] === f || shapes[1][0].split(',')[2] !== String(f)) return null;          // one shape of tree in each order, and no tree that asks about one number twice
        var A = uniq(fits.map(function (t) { return t[0]; })), B = uniq(fits.map(function (t) { return t[4]; }));
        if (A.length * B.length !== fits.length || A.length > 4 || B.length > 4 || A.length + B.length < 4) return null;          // each first limit goes with each second one
        var lo = [], hi = []; lo[f] = Math.min.apply(null, A); hi[f] = Math.max.apply(null, A); lo[g] = Math.min.apply(null, B); hi[g] = Math.max.apply(null, B);
        var says = function (at) { return uniq([].concat.apply([], A.map(function (a) { return B.map(function (b) { var l = []; l[f] = a; l[g] = b; return inside(at, l); }); }))); };
        var free = []; range(0, 13).forEach(function (x) { range(0, 13).forEach(function (y) { if (!used[[x, y].join()]) free.push({ at: [x, y], says: says([x, y]) }); }); });
        var sure = r.shuffle(free.filter(function (d) { return d.says.length === 1; })), open = r.shuffle(free.filter(function (d) { return d.says.length === 2; }));
        var near = function (d) { return [0, 1].some(function (c) { return d.at[c] >= lo[c] - 2 && d.at[c] <= hi[c] + 1; }); };
        var two = news.map(function (l, i) { return sure.filter(function (d) { return d.says[0] === l && near(d); })[i * 3]; });
        if (!open.length || !two[0] || !two[1]) return null;
        var others = [0, 1].map(function (l) { return sure.filter(function (d) { return d.says[0] === l && !has(two, d) && near(d); })[7]; });
        if (!others[0] || !others[1]) return null;
        return { days: days, lo: lo, hi: hi, side: fits[0][1], end: fits[0][2], y: fits[0][5], two: two, three: r.shuffle([open[0]].concat(others)), open: open[0] };
      });
      var ask = function (c, v) { var w = s.words[c]; return (w.length > 1 ? v + ' ' + w[2] : w[0].replace('#', v)) + ' or more?'; };
      var day = function (d) { return (s.words[0].length > 1 ? many(d.at[0], s.words[0][1], s.words[0][2]) : s.cols[0] + ' ' + d.at[0]) + ', ' + s.cols[1] + ' ' + d.at[1]; }, sides = []; ['yes', 'no'].forEach(function (w) { s.labels.forEach(function (l) { sides.push(w + ': ' + l); }); });
      var end = (q.side ? 'yes: ' : 'no: ') + s.labels[q.end], limit = function (label, c, say) {
        return num(label, q.lo[c], range(1, 13).map(function (v) { return [v, say(v)]; }), q.lo[c] === q.hi[c] ? null : { lo: q.lo[c], hi: q.hi[c], step: 1, d: q.lo[c] + ' to ' + q.hi[c] });
      };
      var one = function (v) { return [0, 1].some(function (side) { return uniq(q.days.filter(function (d) { return (d.at[f] >= v ? 1 : 0) === side; }).map(function (d) { return d.is; })).length === 1; }); };          // is one side of this limit all alike?
      var fieldOf = function (more) { var d = { p: 'dots', x: { name: s.names[0], to: 12 }, y: { name: s.names[1], to: 12 }, dots: q.days.map(function (x) { return { at: x.at, is: x.is ? 'two' : 'one' }; }), words: { one: s.labels[0], two: s.labels[1] } }; Object.keys(more || {}).forEach(function (k) { d[k] = more[k]; }); return d; };
      var axis = ['x', 'y'], cut = function (c, v, from, to) { var k = { name: 'question ' + (c === f ? 1 : 2) }; k[axis[c]] = v - 0.5; if (from != null) { k.from = from; k.to = to; } return k; }, last = [q.hi[0], q.hi[1]];
      var cuts = [cut(f, last[f]), q.side ? cut(g, last[g], 0, last[f] - 0.5) : cut(g, last[g], last[f] - 0.5, 12)];
      var second = { ask: capital(ask(g, last[g])), yes: { leaf: s.labels[q.y] }, no: { leaf: s.labels[1 - q.y] } }, tree = { p: 'questions', ask: capital(ask(f, last[f])), yes: q.side ? { leaf: s.labels[q.end] } : second, no: q.side ? second : { leaf: s.labels[q.end] }, cap: 'One tree that works' };
      var shown = [fieldOf({ cuts: cuts, cap: 'Its two questions in the field' }), fieldOf({ cuts: cuts.map(function (k) { var o = {}; Object.keys(k).forEach(function (x) { if (x !== 'name') o[x] = k[x]; }); return o; }), cap: 'Its two questions in the field' })].filter(drawn)[0];
      return {
        spec: { cols: s.cols, labels: s.labels, days: q.days.map(function (d) { return d.at.concat(s.labels[d.is]); }), first: s.cols[f], two: q.two.map(function (d) { return d.at; }), three: q.three.map(function (d) { return d.at; }) },
        stem: [P(s.say), DRAW([fieldOf()])],
        parts: [
          part('Find a tree of two questions that gets all twelve days right. It asks about the **' + s.cols[f] + '** first. One side ends at once, and the other comes to a question about the **' + s.cols[g] + '**. Every whole number that works is right.', [
            [limit('first question: ' + ask(f, '…'), f, function (v) { return 'First question: ' + (one(v) ? 'with this limit, one side is all alike. Can one question about the ' + s.cols[g] + ' part the other side?' : 'with this limit, is there a side on which all days have the same sign?'); })],
            [pick('the side that ends at once', sides, end, sides.map(function (x) { return [x, 'The side that ends: on which side of your first limit do all days have the same sign? Which sign is it?']; }))],
            [limit('second question: ' + ask(g, '…'), g, function () { return 'Second question: look only at the days that come to it. Does this limit part them without a mistake?'; })]
          ], { show: [DRAW([tree].concat(shown ? [shown] : []))] }),
          part('What does your tree say about two new days?', [q.two.map(function (d) { var right = s.labels[d.says[0]], wrong = s.labels[1 - d.says[0]]; return pick(day(d), s.labels, right, [[wrong, capital(day(d)) + ': walk down your own tree with these two numbers.']]); })]),
          part('Another tree gets the twelve days right too, with other limits. About one of these three days it says something different from yours. Which day can that be?', [[pick('the day', q.three.map(day), day(q.open), q.three.map(function (d) { return [day(d), 'Take the smallest and the largest limit that work. Does one of them change the answer for this day?']; }))]],
            { why: 'It lies between the smallest and the largest limit that work. None of the twelve days lies there, so nothing says where the limit belongs.' })
        ]
      };
    }
  });
});
