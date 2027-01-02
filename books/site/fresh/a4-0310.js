/* The fresh questions of unit A4.3.10, choosing and comparing models. Only the page of this unit loads this script: see "Fresh questions" in site/README.md.
   This unit prints no program. tools/fresh/a4_0310.py answers each question again in its own way: it measures every distance with a root, tries
   every answer that a model could give, tries every limit, and reads each wish and each job for the words that decide. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, P = K.P, TABLE = K.TABLE, range = K.range, nf = K.nf, total = K.sum;
  K.listings('A4.3.10', {}, {});

  function until(f) { var tries = 0, x; do { x = f(); tries += 1; if (tries > 60000) throw new Error('no question after 60,000 tries'); } while (!x); return x; }
  function has(a, x) { return a.indexOf(x) >= 0; }
  function uniq(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }); }
  function others(all, right) { return all.filter(function (x) { return x !== right; }); }
  function and(a) { a = a.map(String); return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function up(a) { return a.slice().sort(function (x, y) { return x - y; }); }
  function capital(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
  function most(a) { return Math.max.apply(null, a); }
  var WORD = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];

  // ---------- question 1: one new jug for three models ----------
  // a jug is [rings, height]. The tree asks for one of the two first, and the neuron counts one of them up and the other one down
  var FROM = ['hill', 'river'], NAME = ['rings', 'height'];
  function treeSays(t, at) { return at[t.first] >= t.a ? [t.yes, 1] : [at[1 - t.first] >= t.b ? 1 - t.yes : t.yes, 2]; }
  function sumOf(u, at) { return u.w * at[u.plus] - u.v * at[1 - u.plus] + u.b; }
  function neuronSays(u, at) { return sumOf(u, at) > 0 ? u.above : 1 - u.above; }
  function atLeast(axis, n) { return axis ? n + ' cm or more?' : n + ' rings or more?'; }
  function times(n, what) { return (n === 1 ? '' : n + ' × ') + what; }
  function far(p, q) { return (p[0] - q[0]) * (p[0] - q[0]) + (p[1] - q[1]) * (p[1] - q[1]); }
  kind('A4.3.10', {
    id: 'three', q: 1, land: 1, form: 'Trace', tag: 'one new case for all three', keeps: 'three models, ten jugs', list: range(0, 60),
    make: function (r, item) {
      var alone = item % 4, k = Math.floor(item / 8) % 2 ? 5 : 3, after = Math.floor(item / 4) % 2 + 1, onLine = Math.floor(item / 4) % 5 === 2;   // alone: nobody, the questions, the neuron, the nearest
      var it = until(function () {
        var A = r.int(0, 1), first = r.int(0, 1), plus = r.int(0, 1), c = r.pick([[1, 1], [1, 1], [2, 1], [1, 2]]);          // A: the workshop of the jugs with many rings. The tall ones come from the other
        var t = { first: first, a: r.int(6, 9), b: r.int(5, 9), yes: first ? 1 - A : A }, u = { plus: plus, w: c[0], v: c[1], b: r.pick([-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6]), above: plus ? 1 - A : A };
        var jugs = [], tries = 0, p;
        while (jugs.length < 10 && tries < 200) {
          tries += 1; p = [r.int(1, 12), r.int(3, 12)];
          if (sumOf(u, p) !== 0 && treeSays(t, p)[0] === neuronSays(u, p) && jugs.every(function (q) { return far(p, q) > 2; })) jugs.push(p);
        }
        if (jugs.length < 10) return null;
        var is = jugs.map(function (q) { return treeSays(t, q)[0]; }), ones = total(is);
        if (ones < 4 || ones > 6) return null;
        for (tries = 0; tries < 60; tries += 1) {
          p = [r.int(2, 11), r.int(4, 11)];
          var d = jugs.map(function (q) { return far(p, q); }), order = range(0, 10).sort(function (x, y) { return d[x] - d[y]; });
          if (d[order[0]] < 3 || d[order[k - 1]] === d[order[k]]) continue;
          var near = up(order.slice(0, k)), votes = near.filter(function (i) { return is[i] === 0; }).length, says = [treeSays(t, p)[0], neuronSays(u, p), votes * 2 > k ? 0 : 1];
          if (treeSays(t, p)[1] !== after || (sumOf(u, p) === 0) !== onLine) continue;
          if (alone === 0 ? says[0] !== says[1] || says[1] !== says[2] : !(says[alone - 1] !== says[alone % 3] && says[alone % 3] === says[(alone + 1) % 3])) continue;
          return { t: t, u: u, jugs: jugs, is: is, at: p, near: near, votes: votes, says: says };
        }
        return null;
      });
      var t = it.t, u = it.u, at = it.at, sum = sumOf(u, at), says = it.says, near = it.near.map(function (i) { return i + 1; }), NEAREST = 'the ' + WORD[k] + ' nearest';
      var kinds = ['one', 'two'], field = {
        p: 'dots', x: { name: 'rings', to: 13 }, y: { name: 'height in cm', to: 13 }, unit: 4.5, words: { one: 'hill', two: 'river', '?': 'the new jug' },
        dots: it.jugs.map(function (q, i) { return { no: i + 1, at: q, is: kinds[it.is[i]] }; }).concat([{ at: at, is: '?' }])
      };
      var solved = {}, key; for (key in field) solved[key] = field[key];
      solved.cap = 'The two questions as two cuts, the neuron as a slanted line';
      var first = t.first ? 'y' : 'x', second = t.first ? 'x' : 'y', cut1 = {}, cut2 = { from: 0, to: t.a - 0.5 }; cut1[first] = t.a - 0.5; cut2[second] = t.b - 0.5;
      solved.cuts = [cut1, cut2];
      solved.lines = [u.plus ? { m: u.v / u.w, c: -u.b / u.w } : { m: u.w / u.v, c: u.b / u.v }];
      var rule = times(u.w, NAME[u.plus]) + ' − ' + times(u.v, NAME[1 - u.plus]) + (u.b > 0 ? ' + ' : ' − ') + Math.abs(u.b), S = 'The sum: ';
      var p1 = at[u.plus], q1 = at[1 - u.plus], shown = (u.w === 1 ? String(p1) : u.w + ' × ' + p1) + ' − ' + (u.v === 1 ? String(q1) : u.v + ' × ' + q1) + (u.b > 0 ? ' + ' : ' − ') + Math.abs(u.b) + ' = ' + nf(sum);
      var WHO = ['none, all three agree', 'the two questions', 'the neuron', NEAREST];
      return {
        spec: { jugs: it.jugs.map(function (q, i) { return [q[0], q[1], FROM[it.is[i]]]; }), at: at, ask: [[NAME[t.first], t.a, FROM[t.yes]], [NAME[1 - t.first], t.b, FROM[1 - t.yes]], FROM[t.yes]], neuron: { plus: [u.w, NAME[u.plus]], minus: [u.v, NAME[1 - u.plus]], more: u.b, above: FROM[u.above] }, near: near },
        stem: [
          P('Long ago two workshops made small jugs, one on the hill and one by the river. A museum writes down two numbers for each jug: how many rings are painted on it, and its height in centimetres.'),
          P('Three models have learned from the same ten jugs, the dots with numbers. After that each model was right about 9 of the same 12 new ones.'),
          { t: 'ml', items: [field] },
          TABLE(['model', 'how it answers'], [
            ['the two questions', atLeast(t.first, t.a) + ' ' + capital(FROM[t.yes]) + '. If not, ' + atLeast(1 - t.first, t.b) + ' ' + capital(FROM[1 - t.yes]) + '. If not, ' + FROM[t.yes] + '.'],
            ['the neuron', rule + '. More than 0? ' + capital(FROM[u.above]) + '. If not, ' + FROM[1 - u.above] + '.'],
            [NEAREST, 'The ' + WORD[k] + ' learned jugs that are most like the new one vote.']
          ]),
          P('One more jug comes in. It has ' + at[0] + ' rings and is ' + at[1] + ' cm high. The ' + WORD[k] + ' learned jugs that are most like it are numbers ' + and(near) + '.')
        ],
        parts: [
          part('What do the two questions say, and after how many?', [[
            pick('they say', FROM, FROM[says[0]], [[FROM[1 - says[0]], 'They say: begin at the first question, and stop as soon as it gives you a word.']]),
            num('after how many', after, [[3 - after, after === 1 ? 'After how many: when does the second question have its turn?' : 'After how many: does the first question give you a word already?'], [3, 'After how many: count the questions that were asked.'], [0, 'After how many: count the questions that were asked.']])
          ]], { why: after === 1 ? at[t.first] + ' is ' + t.a + ' or more, so the second question is not asked.' : at[t.first] + ' is less than ' + t.a + ', so the second question decides: ' + at[1 - t.first] + ' is ' + (at[1 - t.first] >= t.b ? t.b + ' or more.' : 'less than ' + t.b + '.') }),
          part('What is the sum of the neuron, and what does it say?', [
            [num('the sum', sum, [
              [sum - u.b, S + 'the rule goes on after the ' + NAME[1 - u.plus] + '.'], [sum - 2 * u.b, S + 'look at the sign in front of the last number.'], [sumOf(u, [at[1], at[0]]), S + 'which number belongs to the rings, and which to the height?'],
              [u.w * p1 + u.v * q1 + u.b, S + 'what happens to the ' + NAME[1 - u.plus] + '?'], [u.w * p1 + u.b, S + 'what happens to the ' + NAME[1 - u.plus] + '?'], [p1 - q1 + u.b, S + 'one of the two numbers counts twice.'], [-sum, S + 'which number stands first?']])],
            [pick('so it says', FROM, FROM[says[1]], [[FROM[1 - says[1]], 'So it says: when does the neuron say ' + FROM[1 - says[1]] + '? Read the rule once more, word for word.']])]
          ], { why: shown + ', and that is ' + (sum > 0 ? 'more than 0.' : 'not more than 0.') + (sum === 0 ? ' The new jug lies exactly on the line.' : '') }),
          part('How many of ' + NEAREST + ' are from the hill, and what do they say together?', [[
            num('from the hill', it.votes, [[k - it.votes, 'From the hill: which sign in the field stands for the hill?']].concat(range(0, k + 1).map(function (v) { return [v, 'From the hill: look for numbers ' + and(near) + ' in the field, one after the other.']; }))),
            pick('they say', FROM, FROM[says[2]], [[FROM[1 - says[2]], 'They say: which workshop has more of the ' + WORD[k] + ' votes?']])
          ]], { why: it.votes + ' from the hill and ' + (k - it.votes) + ' from the river.' }),
          part('Which model is alone with its answer?', [[pick('alone', WHO, WHO[alone], others(WHO, WHO[alone]).map(function (w) { return [w, alone === 0 ? 'Write the three words below each other. Does one of them stand there only once?' : w === WHO[0] ? 'Write the three words below each other. Are they all the same?' : 'Write the three words below each other. Which of them stands there only once?']; }))]], {
            why: alone ? 'Equal scores, and still not the same answers: every model draws its own border.' : 'They agree about this jug. Equal scores do not promise that: every model draws its own border.', show: [{ t: 'ml', items: [solved] }]
          })
        ]
      };
    }
  });

  // ---------- question 2: the same two models after few ships and after many ----------
  kind('A4.3.10', {
    id: 'grow', q: 2, land: 1, form: 'Compare', tag: 'how much was learned', keeps: 'two models, one harbour', list: range(0, 60),
    make: function (r, item) {
      var f = [4, 3, 6, 5, 8][item % 5], k = [5, 3, 7][Math.floor(item / 3) % 3], shape = item % 3, less = Math.floor(item / 3) % 4 === 3;       // less: the long list is cut down, and not the other way round
      var few = 100 * r.pick([2, 3, 4, 5, 6, 8]), many = few * r.pick([5, 10, 20, 50]), a = less ? many : few, b = less ? few : many;
      var NEAREST = 'the ' + WORD[k] + ' nearest', LIST = 'which ships will be the nearest ones next time? Does the model know that now?', GROW = 'what does one more ship do to the numbers of a neuron: does it add one, or move them?';
      function label(what, n) { return what + ', ' + nf(n) + ' learned'; }
      function listBox(what, n, other, late) {
        var l = label(what, n);
        return num(l, n, [[k, l + ': ' + LIST], [other, l + ': ' + (late ? 'how many ships has it learned by now?' : 'how many ships had it learned by then?')], [f * n, l + ': that counts the numbers about the ships. How many ships are they?'], [(f + 1) * n, l + ': that counts the numbers about the ships. How many ships are they?'], [f + 1, l + ': ' + LIST], [a + b, l + ': is the newer number a new total, or is it added to the old one?']]);
      }
      function neuronBox(n) {
        var l = label('numbers of the neuron', n);
        return num(l, f + 1, [[f, l + ': one number belongs to each of the ' + f + ' about the noise. What else stands in the sum?'], [n, l + ': ' + GROW], [n * f, l + ': ' + GROW], [n * (f + 1), l + ': ' + GROW], [(f + 1) * many / few, l + ': ' + GROW], [f * many / few, l + ': ' + GROW], [1, l + ': how many numbers stand in its sum besides those about the ship?'], [k, l + ': that belongs to the other model.']]);
      }
      var second, ask;
      if (shape === 0) {
        var one = r.int(2, 4), sum = r.pick([5, 6, 7, 9]), N = nf(a) + ' learned ships', T1 = capital(NEAREST) + ': ', T2 = 'The neuron: ';
        ask = { time: [one, sum] };
        second = part('To measure one distance takes ' + one + ' microseconds, so ' + NEAREST + ' need ' + nf(one * a) + ' for the distances of one answer after ' + N + '. The neuron works out its sum in ' + sum + ' microseconds. How long does each of them take for one answer after ' + nf(b) + '?', [
          [num(NEAREST + ', microseconds', one * b, [[one * a, T1 + 'how many distances are there now?'], [one * k, T1 + LIST], [b, T1 + 'how long does one distance take?'], [one + b, T1 + 'it is the same work once for every learned ship.']])],
          [num('the neuron, microseconds', sum, [[sum * b / a, T2 + 'which numbers stand in its sum? Are they more now?'], [sum * b, T2 + 'does it look at the learned ships when it answers?'], [one * b, T2 + 'does it measure any distances?'], [one * a, T2 + 'does it measure any distances?'], [sum * (f + 1), T2 + 'the time is for the whole sum.']])]
        ], { why: 'One distance for each learned ship: ' + nf(b) + ' × ' + one + ' = ' + nf(one * b) + '. The sum of the neuron is as long as before.' });
      } else if (shape === 1) {
        var fits = 100 * r.pick([2, 3, 4, 5, 6, 7, 8, 9, 12, 15]), room = fits * (f + 1), ALL = r.shuffle(['any number of ships', nf(fits) + ' ships at most', nf(room) + ' ships at most', (f + 1) + ' ships at most']), T3 = 'The neuron may learn from: ';
        ask = { room: room };
        second = part('The box at the harbour has ' + nf(room) + ' places for numbers and words. On the list of ' + NEAREST + ' each ship takes ' + (f + 1) + ' places: its ' + WORD[f] + ' numbers and its word. How many ships fit at most? And if only the numbers of the neuron have to stand in the box, from how many ships may it learn?', [
          [num('ships that fit', fits, [[room, 'Ships that fit: how many places does one ship take?'], [room / f, 'Ships that fit: the word takes a place as well.'], [room * (f + 1), 'Ships that fit: how many places does one ship take, and how many are there?'], [k, 'Ships that fit: ' + LIST]])],
          [pick('the neuron may learn from', ALL, 'any number of ships', others(ALL, 'any number of ships').map(function (o) { return [o, T3 + 'what stays in the box when it has learned from a ship?']; }))]
        ], { why: nf(room) + ' ÷ ' + (f + 1) + ' = ' + nf(fits) + '. The neuron keeps ' + WORD[f + 1] + ' numbers, whatever it has learned from.' });
      } else {
        var wrong = Math.floor(item / 3) % 2 === 1;                                           // one more ship, or one wrong word on the list
        var DO = wrong ? ['change one word on its list', 'learn again from the ships', 'nothing at all'] : ['put the ship on its list', 'move its numbers a little', 'nothing at all'], T4 = capital(NEAREST) + ': ', T5 = 'The neuron: ';
        ask = { event: wrong ? 'a wrong word' : 'one more ship' };
        second = part(wrong ? 'Somebody finds a mistake: ship 57 was no ferry, but a fishing boat. Both models have learned from it. What does each model have to do, so that the mistake is gone?' : 'The next ship comes in. Both models say ferry, and it was a fishing boat. What does each model do, so that it learns from this ship?', [
          [pick(NEAREST, DO, DO[0], [[DO[1], T4 + (wrong ? 'where does this model keep the ship?' : 'what does this model keep: numbers of its own, or ships?')], [DO[2], T4 + 'what will it look up next time?']])],
          [pick('the neuron', DO, DO[1], [[DO[0], T5 + 'does this model have a list of ships?'], [DO[2], T5 + (wrong ? 'can one look at its numbers and see which ship has moved them?' : 'will it say anything else next time, if nothing changes?')]])]
        ], { why: wrong ? 'The nearest look at the list each time. In the neuron the wrong word has moved the numbers a little, and nobody can take out just that.' : 'The one model keeps the ship. The other one has changed its numbers and can forget the ship.' });
      }
      return {
        spec: { about: f, k: k, sizes: [a, b], ask: ask },
        stem: [
          P('A microphone under water hears every ship that comes into a harbour. For each ship it writes down ' + WORD[f] + ' numbers about the noise, and somebody adds one word: ferry or fishing boat. Two models learn from these ships.'),
          TABLE(['model', 'how it answers'], [
            [NEAREST, 'It measures how far the new ship is from every learned one. The ' + WORD[k] + ' nearest of them vote.'],
            ['the neuron', 'It multiplies each of the ' + WORD[f] + ' numbers by a weight, adds them up, and adds one number more, the bias. More than 0 means ferry.']
          ]),
          P(less ? 'At first both models have learned from ' + nf(a) + ' ships. Then the old ships are struck off the list, and both learn once more, now only from the newest ' + nf(b) + '.' : 'At first both models have learned from ' + nf(a) + ' ships, and a few years later from ' + nf(b) + '.')
        ],
        parts: [
          part('How much does each model keep, and how much does it measure? One mark for each model.', [
            [listBox('ships to keep', a, b, false), listBox('ships to keep', b, a, true), listBox('distances for one answer', b, a, true)],
            [neuronBox(a), neuronBox(b)]
          ], { show: [TABLE(['', nf(a) + ' learned', nf(b) + ' learned'], [[NEAREST + ': ships to keep', nf(a), nf(b)], [NEAREST + ': distances for one answer', nf(a), nf(b)], ['the neuron: numbers to keep', String(f + 1), String(f + 1)]])], why: 'The neuron has ' + WORD[f] + ' weights and one bias.' }),
          second
        ]
      };
    }
  });

  // ---------- question 3: loaves that look the same to every model ----------
  // groups of loaves with the same two numbers. In a mixed group one loaf has another word than the rest
  kind('A4.3.10', {
    id: 'twins', q: 3, land: 2, form: 'Gostan', tag: 'one mistake, three models', keeps: 'eight loaves, two numbers', list: range(0, 60),
    make: function (r, item) {
      var GROUPS = [[[2]], [[2], [3]], [[2], [2], [2]], [[3]], [[2], [2]], [[3], [2], [2]]][item % 6].map(function (g) { return g[0]; }), calm = Math.floor(item / 6) % 2 === 1 && total(GROUPS) <= 5, right = Math.floor(item / 6) % 3;
      var LISTS = ['age of the yeast, weeks', 'number of the oven', 'salt, grams'], SHORT = ['the yeast', 'the oven', 'the salt'], WORDS = ['risen', 'flat'];
      var it = until(function () {
        var spots = [], rows = [], n = 0, i;
        while (spots.length < 8) { var s = [r.int(8, 14), r.int(3, 9)]; if (!spots.some(function (q) { return q[0] === s[0] && q[1] === s[1]; })) spots.push(s); }
        GROUPS.forEach(function (size, g) { var one = r.int(0, 1); for (i = 0; i < size; i += 1) rows.push({ at: spots[g], is: i ? 1 - one : one, g: g }); });
        n = GROUPS.length;
        if (calm) { var w = r.int(0, 1); rows.push({ at: spots[n], is: w, g: -1 }, { at: spots[n], is: w, g: -1 }); n += 1; }                  // two loaves that are the same in everything
        while (rows.length < 8) { rows.push({ at: spots[n], is: r.int(0, 1), g: -1 }); n += 1; }
        rows = r.shuffle(rows);
        var risen = rows.filter(function (x) { return x.is === 0; }).length;
        if (risen < 3 || risen > 5) return null;
        // three more lists. In one of them the loaves of a mixed group part as their words do
        var good = r.int(2, 4);
        rows.forEach(function (x) {
          var draw = [function () { return r.int(1, 9); }, function () { return r.int(1, 3); }, function () { return 2 * r.int(5, 10); }];
          x.more = draw.map(function (d) { return d(); });
          if (x.g >= 0) x.more[right] = [x.is ? r.int(good + 2, 9) : r.int(1, good), x.is ? 3 : r.int(1, 2), x.is ? 2 * r.int(8, 10) : 2 * r.int(5, 7)][right];
        });
        var fit = range(0, 3).filter(function (c) { return GROUPS.every(function (size, g) { var of = rows.filter(function (x) { return x.g === g; }); return of.every(function (x) { return of.every(function (y) { return x.is === y.is || x.more[c] !== y.more[c]; }); }); }); });
        if (fit.length !== 1) return null;
        var lost = rows.filter(function (x) { if (x.g < 0) return false; var of = rows.filter(function (y) { return y.g === x.g && y.is !== x.is; }); return of.length === 1; });
        // a wrong list fails already at the loaf that the question is about, or at another group
        return { rows: rows, me: rows.indexOf(r.pick(lost)) };
      });
      var rows = it.rows, me = rows[it.me], no = function (x) { return rows.indexOf(x) + 1; }, same = function (x, y) { return x.at[0] === y.at[0] && x.at[1] === y.at[1]; };
      var twin = rows.filter(function (x) { return x.g === me.g && x.is !== me.is; })[0], top = 8 - GROUPS.length, mixed = rows.filter(function (x) { return x.g >= 0; });
      var traps = rows.map(function (x) {
        if (x === twin) return null;
        return [no(x), x === me ? 'That is the loaf itself.' : same(x, me) ? 'Its two numbers are the same. What about its word?' : x.at[0] === me.at[0] || x.at[1] === me.at[1] ? 'One of its two numbers is the same. And the other one?' : 'Put its two numbers beside those of loaf ' + no(me) + '.'];
      });
      var names = range(0, GROUPS.length).map(function (g) { return and(mixed.filter(function (x) { return x.g === g; }).map(no)); }), ALL = range(0, 3).map(function (c) { return SHORT[c]; });
      function most0(say) { return [[8, say], [8 - mixed.length, 'Two loaves look the same and have different words. Can the model be right about one of them?'], [top - 1, 'Go through the list once more: which loaves look the same and have different words?'], [7, 'Go through the list once more. Are there other loaves that look the same?'], [6, 'Go through the list once more: which loaves look the same and have different words?'], [5, 'For each group of loaves that look the same, take the word that is right more often.']]; }
      return {
        spec: { rows: rows.map(function (x) { return [x.at[0], x.at[1], WORDS[x.is], x.more]; }), me: no(me) },
        stem: [
          P('A baker writes down two numbers for every loaf: how many minutes the dough was kneaded, and how many hours it rested. In the oven the loaf rises, or it stays flat.'),
          TABLE(['loaf', 'kneaded, min', 'rested, h', 'then'], rows.map(function (x, i) { return [String(i + 1), String(x.at[0]), String(x.at[1]), WORDS[x.is]]; })),
          P('Three models have learned from these eight loaves. They see only the two numbers, and a model gives the same answer whenever it gets the same two numbers. All three are wrong about loaf ' + no(me) + '.'),
          P('The baker has three more lists about the same loaves. No model has seen them yet:'),
          TABLE(['loaf', LISTS[0], LISTS[1], LISTS[2]], rows.map(function (x, i) { return [String(i + 1)].concat(x.more.map(String)); }))
        ],
        parts: [
          part('Which loaf has the same two numbers as loaf ' + no(me) + ', but a different word?', [[num('loaf', no(twin), traps)]], { why: 'Both were kneaded for ' + me.at[0] + ' minutes and rested for ' + me.at[1] + ' hours.' }),
          part('A model sees only these two numbers. About how many of the eight loaves can it be right at most?', [[num('at most', top, most0('What does a model say about loaf ' + no(me) + ', and what about the other one?'))]], {
            why: names.length === 1 ? 'Loaves ' + names[0] + ' look the same, and one of them has another word. So at least one answer is wrong.' : capital(WORD[names.length]) + ' groups of loaves look the same: ' + names.join('; ') + '. In each group one loaf has another word, so at least ' + WORD[names.length] + ' answers are wrong.'
          }),
          part('The baker tries a network that is a hundred times as large. It gets the same two numbers. About how many of the eight loaves can it be right at most?', [[num('at most', top, most0('What does the large network see that the smaller models did not see?'))]], { why: 'A larger model does not see more. The same two numbers still get one and the same answer.' }),
          part('Some loaves look the same and have different words. Which of the three lists tells all of these apart?', [[pick('the list about', ALL, SHORT[right], others(ALL, SHORT[right]).map(function (s) {
            var c = SHORT.indexOf(s), bad = null;
            range(0, GROUPS.length).forEach(function (g) { var of = mixed.filter(function (x) { return x.g === g; }); of.forEach(function (x) { of.forEach(function (y) { if (!bad && no(x) < no(y) && x.is !== y.is && x.more[c] === y.more[c]) bad = [no(x), no(y)]; }); }); });
            return [s, 'What does this list say about loaves ' + and(bad) + '?'];
          }))]], { why: 'With this third number the next model has a better chance.' })
        ]
      };
    }
  });

  // ---------- question 4: something on the belt that is no fruit ----------
  var FRUIT = ['an apricot', 'a plum'], BOX = ['this is an apricot', 'this is a plum', 'I do not know this'];
  var FAR = ['a light bulb', 'a tennis ball', 'a wristwatch', 'a pine cone', 'a bunch of keys', 'a matchbox', 'a glove', 'a pair of glasses', 'a teaspoon', 'a shoelace'], LIKE = ['a golf ball', 'a small potato', 'a hen’s egg', 'a round stone', 'a bar of soap', 'a small onion'];
  function the(t) { return t.replace(/^an? /, 'the '); }
  function square(g, m) { return g * g + m * m; }
  kind('A4.3.10', {
    id: 'strange', q: 4, land: 2, form: 'Zhng it', tag: 'a case like none before', keeps: 'a box that knows two fruits', list: range(0, 60),
    make: function (r, item) {
      var close = item % 2 === 0, first = Math.floor(item / 2) % 2, second = Math.floor(item / 4) % 2;                 // close: the second thing measures like a fruit
      var it = until(function () {
        var fruits = range(0, 4).map(function () { return [r.int(0, 5), r.int(0, 4)]; }), n = fruits.map(function (f) { return square(f[0], f[1]); });
        if (Math.min.apply(null, n) < 1 || uniq(n).length < 4) return null;
        var low = most(n), a = [r.int(5, 12), r.int(4, 11)], b = close ? [r.int(0, 4), r.int(0, 4)] : [r.int(7, 15), r.int(5, 14)], na = square(a[0], a[1]), nb = square(b[0], b[1]);
        if (low < 10 || na < low + 15 || a[0] === a[1]) return null;
        if (close ? nb < 1 || nb > low || has(n, nb) : nb < na + 15) return null;
        return { fruits: fruits, n: n, low: low, a: a, b: b, na: na, nb: nb };
      });
      var A = r.pick(FAR), B = r.pick(close ? LIKE : others(FAR, A)), two = range(0, 4).map(function (i) { return i % 2; });
      var rows = r.shuffle(range(0, 4).map(function (i) { return { say: FRUIT[two[i]], like: two[i], at: it.fruits[i], fruit: true }; }).concat([{ say: A, like: first, at: it.a }, { say: B, like: second, at: it.b }]));
      var tA = the(A), tB = the(B), cA = capital(tA) + ': ', cB = capital(tB) + ': ', big = it.fruits[it.n.indexOf(it.low)];
      function wrongSquares(p, lead) {
        return [[p[0] + p[1], lead + 'multiply each of the two numbers by itself first.'], [(p[0] + p[1]) * (p[0] + p[1]), lead + 'multiply each of the two by itself, and only then add.'], [p[0] * p[0], lead + 'the millimetres count too.'], [p[1] * p[1], lead + 'the grams count too.'], [p[0] * p[1], lead + 'each of the two is multiplied by itself, and not by the other one.'], [2 * (p[0] + p[1]), lead + 'multiply each of the two by itself, and not by 2.']];
      }
      var least = 'Largest of the four fruits: ';
      var limit = num('the limit', it.low, [[it.na, 'Is the number of ' + tA + ' more than this limit?'], [it.na + 1, 'Is the number of ' + tA + ' more than this limit?'], [it.low - 1, 'One of the four fruits has a larger number. What would the box say about it?'], [it.nb, 'Work out all six numbers and write them in a row. Where does your limit stand?'], [0, 'Would any fruit pass?'], [100, 'Work out all six numbers and write them in a row. Where does your limit stand?']]
        .concat(up(it.n).slice(0, 3).map(function (v) { return [v, 'One of the four fruits has a larger number. What would the box say about it?']; })), { lo: it.low, hi: it.na - 1, step: 1, d: 'any whole number from ' + it.low + ' to ' + (it.na - 1) });
      return {
        spec: { belt: rows.map(function (x) { return [x.say, FRUIT[x.like], x.at[0], x.at[1]]; }), ask: [A, B] },
        stem: [
          P('A belt in a packing hall carries apricots and plums. A box weighs and measures each of them, looks for the learned fruit that is most like it, and says the word of that fruit. It has learned from nothing but apricots and plums.'),
          P('Six things have just gone by. You can see what they are. The box only knows how far each of them was from the learned fruit that is most like it:'),
          TABLE(['on the belt', 'most like it', 'apart, g', 'apart, mm'], rows.map(function (x) { return [x.say, FRUIT[x.like], String(x.at[0]), String(x.at[1])]; })),
          P('From these two the box makes one number: grams × grams + millimetres × millimetres.')
        ],
        parts: [
          part('What does the box say about ' + tA + '?', [[pick('the box says', BOX, BOX[first], [[BOX[1 - first], 'Which learned fruit is most like it?'], [BOX[2], 'Which words has the box learned?']])]], { why: 'It has learned two words, and each answer is one of the two.' }),
          part('Work out this number for ' + tA + ', and for the one of the four fruits where it is largest.', [[
            num(tA, it.na, wrongSquares(it.a, cA)),
            num('largest of the four fruits', it.low, wrongSquares(big, least).concat(it.n.filter(function (v) { return v !== it.low; }).map(function (v) { return [v, least + 'work it out for all four. One of them has more.']; }), [[it.na, least + 'is that a fruit?'], [it.nb, least + 'is that a fruit?']]))
          ]], { why: capital(tA) + ': ' + it.a[0] + ' × ' + it.a[0] + ' + ' + it.a[1] + ' × ' + it.a[1] + ' = ' + it.na + '. The fruit: ' + big[0] + ' × ' + big[0] + ' + ' + big[1] + ' × ' + big[1] + ' = ' + it.low + '.' }),
          part('From now on the box says “' + BOX[2] + '” when the number is more than a limit. Choose a limit, a whole number, that turns ' + tA + ' away and lets all four fruits pass.', [[limit]], { why: 'Any whole number from ' + it.low + ' to ' + (it.na - 1) + ' does it.' }),
          part('What does the box say about ' + tB + ' with your limit?', [[pick('the box says', BOX, close ? BOX[second] : BOX[2], close ? [[BOX[2], 'Work out the number of ' + tB + '. Is it more than your limit?'], [BOX[1 - second], 'Which learned fruit is most like it?']] : [[BOX[second], 'Work out the number of ' + tB + '. Is it more than your limit?'], [BOX[1 - second], 'Work out the number of ' + tB + '. Is it more than your limit?']])]], {
            why: it.b[0] + ' × ' + it.b[0] + ' + ' + it.b[1] + ' × ' + it.b[1] + ' = ' + it.nb + '. ' + (close ? 'It measures like ' + FRUIT[second] + '. A limit only finds things that measure unlike every fruit.' : 'That is more than every limit that turns ' + tA + ' away.')
          })
        ]
      };
    }
  });

  // ---------- question 7: five networks for a helmet ----------
  var NETS = ['tiny', 'small', 'middle', 'large', 'huge'];
  kind('A4.3.10', {
    id: 'size', q: 7, land: 3, form: 'Predict', tag: 'the size of the network', keeps: 'one test, one chip', list: range(0, 60),
    make: function (r, item) {
      var shape = item % 4, mine = [2, 1, 3, 2, 1][item % 5], OUT = ['only the memory', 'only the time', 'both limits', 'neither limit'];       // what keeps the huge one out
      if (shape === 3) mine = [2, 3, 1][Math.floor(item / 4) % 3];
      var scores = until(function () {
        var learned = up(r.sample(range(80, 100), 5)), fresh = learned.map(function (v, i) { return v - r.int(1, [3, 4, 7, 12, 16][i]); }), gap = learned.map(function (v, k) { return v - fresh[k]; }), widest = gap.indexOf(most(gap));
        if (learned[4] < 97 || learned[0] > 86 || uniq(fresh).length < 5 || gap.filter(function (v) { return v === gap[widest]; }).length > 1) return null;
        // the huge one is right most often in new rooms too, but not when nothing keeps it out. The smaller ones are right less often than the one to take
        if (shape === 3 ? most(fresh) !== fresh[mine] : most(fresh) !== fresh[4] || (item % 8 < 4) !== (widest !== 4)) return null;
        if (range(0, mine).some(function (k) { return fresh[k] > fresh[mine]; })) return null;
        return { learned: learned, fresh: fresh, gap: gap, widest: widest };
      });
      var it = until(function () {
        var fresh = scores.fresh, kb = [], ms = [], i, room = r.pick([80, 100, 120, 150, 200, 250, 300, 400, 500, 600, 800]), limit = r.pick([10, 15, 20, 25, 30, 40, 50, 60, 80]);
        for (i = 0; i < 5; i += 1) { kb.push(i ? 10 * Math.round(kb[i - 1] * r.pick([1.6, 2, 2.5, 3]) / 10) : 10 * r.int(2, 5)); ms.push(i ? Math.round(ms[i - 1] * r.pick([0.8, 1.5, 2, 2.5, 3])) : r.int(3, 9)); }
        if ((kb[4] > room ? 1 : 0) + (ms[4] > limit ? 2 : 0) !== [1, 2, 3, 0][shape] || kb[mine] > room || ms[mine] > limit) return null;
        if (uniq(ms).length < 5 || uniq(kb).length < 5 || has(kb, room) || has(ms, limit)) return null;
        var fits = range(0, 5).filter(function (k) { return kb[k] <= room && ms[k] <= limit; });
        if (fits.length < 2 || fits.some(function (k) { return fresh[k] > fresh[mine]; })) return null;
        return { learned: scores.learned, fresh: fresh, kb: kb, ms: ms, room: room, limit: limit, fits: fits, gap: scores.gap, widest: scores.widest };
      });
      var f = it.fresh, l = it.learned, big = range(0, 5).filter(function (i) { return f[i] === most(f); })[0], W = 'The widest gap: ';
      function yours(i) {
        if (i === mine) return null;
        if (!has(it.fits, i)) return [NETS[i], it.kb[i] > it.room ? (it.ms[i] > it.limit ? 'How much room does it need, and how long does it take?' : 'How much room does it need?') : 'How long does it take for one picture?'];
        return [NETS[i], 'It fits. Is there another one that fits and is right more often in new rooms?'];
      }
      return {
        spec: { nets: NETS.map(function (n, i) { return [n, l[i], f[i], it.kb[i], it.ms[i]]; }), room: it.room, limit: it.limit },
        stem: [
          P('In a room full of smoke a firefighter cannot see the door. A small camera in the helmet looks for it, and a neural network says where it is. Five networks have learned from the same 20,000 pictures, and were tested with the same 1,000 new ones.'),
          TABLE(['network', 'right, learned', 'right, new', 'KB', 'ms'], NETS.map(function (n, i) { return [n, l[i] + '%', f[i] + '%', nf(it.kb[i]), String(it.ms[i])]; })),
          P('“Learned” are the pictures from which it has learned, and “new” are the 1,000 others. KB: the memory that it takes. ms: the time for one answer.')
        ],
        parts: [
          part('Which network overfits most, and how many points lie between its two scores?', [[
            pick('it overfits most', NETS, NETS[it.widest], others(NETS, NETS[it.widest]).map(function (n) { return [n, 'Overfits most: take its two scores away from each other, for each of the five. Where do you get the most?']; })),
            num('points between them', it.gap[it.widest], it.gap.map(function (v) { return [v, W + 'is there a network where more points lie between the two scores?']; }).concat([[l[4] - l[0], W + 'take the two scores of one and the same network.'], [l[it.widest], W + 'how far apart are the two scores?'], [f[it.widest], W + 'how far apart are the two scores?']]))
          ]], { why: l[it.widest] + ' − ' + f[it.widest] + ' = ' + it.gap[it.widest] + '. What it has learned by heart does not help it in a new room.' }),
          part('The chip in the helmet has room for ' + it.room + ' KB, and each answer has to come within ' + it.limit + ' ms. Which network do you take, if it is to be right as often as possible in rooms that it has never seen?', [[pick('you take', NETS, NETS[mine], range(0, 5).map(yours))]], {
            why: it.fits.length === 5 ? 'All five fit. This one is right most often in new rooms.' : capital(and(it.fits.map(function (i) { return NETS[i]; }))) + ' fit. Of these it is right most often in new rooms.'
          }),
          part('“Take the huge one,” says somebody. “It has the best score in the whole table.” Which of the two limits keeps it out of this helmet?', [[pick('it is kept out by', OUT, OUT[shape], others(OUT, OUT[shape]).map(function (o) { return [o, 'Hold both of its numbers against the two limits: ' + it.room + ' KB and ' + it.limit + ' ms.']; }))]], { why: nf(it.kb[4]) + ' KB and ' + it.ms[4] + ' ms.' + (shape === 3 ? ' It would fit. But its best score is about pictures that it knew already.' : '') }),
          part('Of 1,000 new pictures, how many does the huge network get right, and how many does yours?', [[
            num('the huge one', 10 * f[4], [[10 * l[4], 'The huge one: is that its score for new pictures?'], [f[4], 'The huge one: that is for 100 pictures.'], [l[4], 'The huge one: that is for 100 pictures. And which of its two scores is it?']]),
            num('yours', 10 * f[mine], [[10 * l[mine], 'Yours: is that its score for new pictures?'], [f[mine], 'Yours: that is for 100 pictures.'], [l[mine], 'Yours: that is for 100 pictures. And which of its two scores is it?'], [10 * f[big], 'Yours: does that one fit into the helmet?']])
          ]], { why: f[4] > f[mine] ? 'You give up ' + 10 * (f[4] - f[mine]) + ' of 1,000 pictures. That is the price, and a network that fits into no helmet finds no door.' : 'Yours is right ' + 10 * (f[mine] - f[4]) + ' times more in 1,000. A larger network is not always the better one.' })
        ]
      };
    }
  });

  // ---------- question 9: five people, and the heading that each of them means ----------
  var HEADS = ['precision', 'recall', 'memory', 'time for one answer', 'learning again', 'reasons one can follow'];
  // two sentences for each heading, in the order of HEADS: who says it, and what
  var PLACES = [
    { say: 'A camera watches a hall full of statues. It calls the guard when somebody touches one of them.', says: [
      [['the guard', 'I run there, and nobody has touched anything. That was the ninth time today.'], ['the director', 'It called 40 times last week. Only 8 times somebody had touched a statue.']],
      [['the keeper', 'If somebody touches the old horse, there has to be a call. Each time.'], ['the insurer', 'Nine people touched a statue last week. It called for four of them.']],
      [['the electrician', 'The chip behind the lamp holds 200 KB, and there is no place for a larger one.'], ['the camera shop', 'The model needs 3 MB, and the camera has 2.']],
      [['the cleaner', 'It thinks for eight seconds about every picture. By then the hand is gone.'], ['the technician', 'The one model answers after 40 milliseconds, the other one after 4 seconds.']],
      [['the owner', 'Every month we show other statues, and then it has to learn for three days before we can open.'], ['the porter', 'A new statue comes in May, and all the learning starts from the beginning.']],
      [['a visitor', 'It says that I have touched the horse. I want to know what it saw.'], ['a teacher', 'A call alone is not enough for me. It should say why it calls.']]] },
    { say: 'A microphone in a hive listens to the bees. It calls the beekeeper when they are about to fly away for good.', says: [
      [['the beekeeper', 'I drove up there three times this week, and the bees were sitting in their hive.'], ['the neighbour', 'It called 12 times in May. Twice the bees were really about to leave.']],
      [['the farmer', 'If the bees leave without a call, I lose half of them.'], ['the fruit grower', 'The bees have left six times this year. Four times nobody had been called.']],
      [['the electrician', 'The chip in the lid of the hive holds 64 KB, and the model has to go in there.'], ['a pupil', 'The model needs 300 KB. The box has 128.']],
      [['the gardener', 'It thinks for an hour about one minute of sound. By then the bees are in my tree.'], ['the engineer', 'The one model answers after a second. The other one needs ten minutes, and bees are faster.']],
      [['the bee shop', 'Each kind of bee hums in its own way. For every new kind it has to learn for weeks.'], ['the teacher', 'In spring we get other bees, and for them all the learning starts from the beginning.']],
      [['a helper', 'It says that they will leave. Which sound told it that?'], ['the bee club', 'A beekeeper who gets a call wants to read what it has heard.']]] },
    { say: 'A box in a barn measures the hay. It calls the farmer before the hay gets so hot that it burns.', says: [
      [['the farmer', 'I climbed up four nights in a row, and the hay was cool.'], ['the helper', 'It called 15 times this summer. In 12 of these nights the hay was cool.']],
      [['the fire chief', 'One hot heap without a call, and the barn is gone.'], ['the insurer', 'Seven heaps got hot last year. It called for only two of them.']],
      [['the technician', 'The box is as small as a matchbox, and its chip holds 32 KB.'], ['the owner', 'The new model needs 90 KB, and my old box has 64.']],
      [['the engineer', 'It works on one heap for a whole day, and the barn has thirty.'], ['the tool shop', 'One answer takes it six hours. Hay can burn before that.']],
      [['the neighbour', 'Next year we cut other grass. Then all the learning starts from the beginning.'], ['the maker', 'Every farm has other hay. How many days does it have to learn at each of them?']],
      [['the night watch', 'It called at two in the morning. What had it found, the heat or the damp?'], ['a pupil', 'I want to see which questions it asked, and not only what came out.']]] },
    { say: 'A microphone hangs under the ice of a lake. It warns the skaters before the ice breaks.', says: [
      [['a skater', 'We all ran to the shore again, and the ice was as hard as stone.'], ['the warden', 'It gave 20 warnings in January. After 18 of them nothing broke.']],
      [['a father', 'I do not mind a warning for nothing. But when the ice breaks, there has to be one.'], ['the doctor', 'The ice broke at five places this winter. It had warned us at two.']],
      [['the diver', 'The box under the ice is as small as a button, and its chip holds 32 KB.'], ['the electrician', 'The model needs 500 KB, and the box has 256.']],
      [['the engineer', 'Between the first crack and the break there are three seconds. It thinks for five.'], ['a fast skater', 'It needs a minute for one answer. I am across the lake in less.']],
      [['the mayor', 'Every winter the ice is different. Then it has to learn for a week before we can open.'], ['the neighbour', 'There is another lake behind the hill. For that one all the learning starts from the beginning.']],
      [['the teacher', 'Before I send 30 pupils home I want to know what it has heard.'], ['the skating club', 'People ask us why they had to leave the ice, and we have to explain the warning.']]] },
    { say: 'A camera at the front of a night train looks at the rails. It warns the driver of elks.', says: [
      [['the driver', 'I braked again, and it was only a bush.'], ['a passenger', 'It warned the driver 25 times last night. Two times it was an elk.']],
      [['the ranger', 'An elk that it does not see is a dead elk.'], ['the railway', 'Six elks stood on the rails this month. It warned of three.']],
      [['the engineer', 'The computer in the cab has 4 MB free, and the model needs 6.'], ['the workshop', 'There is one small chip behind the lamp, and the whole model has to go into it.']],
      [['the inspector', 'The train goes 30 metres in a second. It may not think for ten seconds.'], ['the animal doctor', 'An answer after eight seconds is of no use to the elk.']],
      [['the next station', 'In the north there are reindeer. For them it would have to learn for two more weeks.'], ['the camera shop', 'After every change of the camera all the learning starts from the beginning.']],
      [['the conductor', 'We stood still for an hour. I want to read why it gave a warning.'], ['the control room', 'With each warning it should say what it has seen.']]] }
  ];
  var TWO = 'is this about calls for nothing, or about moments without a call?';
  var ASKS = ['what is wrong with these calls?', 'what happens when no call comes?', 'what is small here, and what has to go into it?', 'what does this person count?', 'what has to be done once more when something changes?', 'the call has come. What else does this person want?'];
  var SO = ['Calls for nothing.', 'Moments without a call.', 'It has to go into something small.', 'The answer has to come soon enough.', 'Something changes, and it has to learn once more.', 'The call alone is not enough.'];
  kind('A4.3.10', {
    id: 'wish', q: 9, land: 3, form: 'Translate', tag: 'from a wish to a heading', keeps: 'one wish, one heading', list: range(0, 60),
    make: function (r, item) {
      var place = PLACES[item % 5], left = (item % 5 + Math.floor(item / 5)) % 6;
      var rows = r.shuffle(others(range(0, 6), left)).map(function (h) { var s = r.pick(place.says[h]); return { head: h, who: s[0], say: s[1] }; });
      return {
        spec: { says: rows.map(function (x) { return [x.who, x.say]; }) },
        stem: [
          P(place.say),
          P('Several models could do it, and five people say what they care about. Under which heading do you compare the models for each of them? One heading is left over.'),
          TABLE(['who', 'says'], rows.map(function (x) { return [x.who, '“' + x.say + '”']; })),
          P('**Precision:** how many of the calls or warnings were needed? **Recall:** how many of the moments that count were noticed?')
        ],
        parts: [part('Pick the heading for each person. One mark for each.', rows.map(function (x) {
          return [pick(x.who, HEADS, HEADS[x.head], range(0, 6).map(function (h) { return [HEADS[h], capital(x.who) + ': ' + (x.head + h === 1 ? TWO : ASKS[x.head])]; }))];
        }), { show: [TABLE(['who', 'heading', 'because'], rows.map(function (x) { return [x.who, HEADS[x.head], SO[x.head]]; }))], why: 'Left over: ' + HEADS[left] + '.' })]
      };
    }
  });

  // ---------- question 10: six jobs, each with a kind of model that somebody has suggested ----------
  // A question offers a tree or a network for pictures, and points for each try or marks for whole plans: then only one of its kinds can do a job
  var REG = 'linear regression', TREE = 'a decision tree', CNN = 'a convolutional network', CLU = 'clustering', ASS = 'association rules', RL = 'reinforcement learning', GA = 'a genetic algorithm';
  var HOW = {}, JOBS = [];
  HOW[REG] = { ask: 'what does the answer look like, a word or a number?', so: 'A number is asked for, and a list gives both numbers for the old cases.' };
  HOW[TREE] = { ask: 'what stands in the table for each of the old cases?', so: 'One of two words is asked for, and every old case has its word.' };
  HOW[CNN] = { ask: 'what goes in here, and what do the old ones have?', so: 'Pictures go in, and the old ones have names.' };
  HOW[CLU] = { ask: 'who has named the groups?', so: 'No group has a name yet. It makes the groups itself.' };
  HOW[ASS] = { ask: 'there are many short lists. What do we want to know about the things on them?', so: 'It looks for things that often stand on the same list.' };
  HOW[RL] = { ask: 'from what does it learn here?', so: 'It tries, and learns from the points.' };
  HOW[GA] = { ask: 'there are no old cases. What can one do with a whole plan?', so: 'Each whole plan can be given marks. The better ones are kept and mixed.' };
  var NOT = {}; NOT[REG] = [CLU, ASS]; NOT[TREE] = [REG, CLU, ASS]; NOT[CNN] = [REG, CLU, ASS]; NOT[CLU] = [REG, TREE, CNN]; NOT[ASS] = [REG, TREE, CNN]; NOT[RL] = [REG, CLU, ASS, TREE]; NOT[GA] = [REG, CLU, ASS, TREE];
  function world(who, a) { var w = { who: who }; [REG, TREE, CNN, CLU, ASS, RL, GA].forEach(function (k, i) { w[k] = a[i]; }); JOBS.push(w); }
  world('An airport', [
    ['How many minutes does it take to unload a plane with 180 bags? There is a list of planes with bags and minutes.', 'How many litres does a plane need for 2,400 kilometres? There is a list of flights with kilometres and litres.'],
    ['Will this flight leave on time? For 900 flights there is a table with the weather, the hour and the airline, and the word “on time” or “late”.', 'Does this lamp need a new bulb soon? For 500 lamps there is a table with age, hours and heat, and the word “soon” or “later”.'],
    ['Which of nine kinds of plane is in this photo? There are thousands of photos with names.', 'Which of six signs does the helper on the ground give with both arms? There are thousands of pictures with names.'],
    ['Are there kinds of passengers, by their ways through the hall? Nobody has named any kinds.', 'Are there groups among 4,000 letters of complaint? Nobody has sorted them.'],
    ['Which things do people often buy together before a flight? There is a list of things for every receipt.', 'Which films do the same people often choose on long flights? There is a list of films for every seat.'],
    ['A robot learns to push a chair through the crowd. It gets a point for every ten metres and loses five when it touches somebody.', 'An arm learns to lift soft bags. It gets a point for each bag that lands on the cart and loses one for each that falls.'],
    ['In which order should the snow plough clear 35 places, so that its way is short? There are more orders than anybody can try.', 'Which plane goes to which of 40 gates, so that people walk as little as possible? There are more plans than anybody can try.']]);
  world('An aquarium', [
    ['How many kilograms does a seal of 95 kilograms eat in a week? There is a list of seals with their weight and their food.', 'How many visitors will come on a day of 12 degrees? There is a list of days with degrees and visitors.'],
    ['Is this coral healthy? For 700 corals there is a table with warmth, salt and light, and the word “healthy” or “ill”.', 'Will this pump last until summer? For 300 pumps there is a table with age, noise and heat, and the word “lasted” or “broke”.'],
    ['Which of fourteen kinds of fish is swimming past the window? There are thousands of pictures with names.', 'Which of our twelve penguins is this? There are thousands of photos with names.'],
    ['Are there kinds of visitors, by the time that they spend at each tank? Nobody has named any kinds.', 'Which of 3,000 shells are alike in size and shape? Nobody has sorted them.'],
    ['Which fish do people often look up together? There is a list of fish for every visitor.', 'Which toys do people often buy together? There is a list of toys for every receipt.'],
    ['A small robot learns to clean the glass. It gets a point for each clean spot and loses one when it bumps into a fish.', 'An arm learns to throw fish to the seals. It gets a point for every fish that is caught.'],
    ['In which order should a diver visit 25 tanks, so that the way is short? There are more orders than anybody can try.', 'Which of 60 fish goes into which of 12 tanks, so that as few as possible quarrel? There are more plans than anybody can try.']]);
  world('An old castle', [
    ['How many minutes do people wait at the gate when 300 come in an hour? There is a list of hours with visitors and minutes.', 'How many logs does the great hall need on a day of 4 degrees? There is a list of days with degrees and logs.'],
    ['Will this old beam hold? For 400 beams there is a table with age, wood and damp, and the word “held” or “broke”.', 'Will this tour be full? For 800 tours there is a table with the day, the hour and the language, and the word “full” or “not full”.'],
    ['Which of eight families does this coat of arms belong to? There are thousands of photos with names.', 'Which of five painters has painted this portrait? There are thousands of pictures with names.'],
    ['Which of 5,000 old letters are alike in their words? Nobody has sorted them.', 'Are there kinds of visitors, by the time that they spend in each hall? Nobody has named any kinds.'],
    ['Which postcards do people often buy together? There is a list of cards for every receipt.', 'Which towers do people often climb on the same day? There is a list of towers for every ticket.'],
    ['A robot learns to climb the narrow stairs. It gets a point for every step and loses ten when it falls.', 'A small drone learns to fly through the arches. It gets a point for each arch and loses ten when it touches a wall.'],
    ['In which order should the night guard visit 28 rooms, so that the way is short? There are more orders than anybody can try.', 'Which guide takes which of 40 tours, so that nobody has to wait for long? There are more plans than anybody can try.']]);
  world('A chocolate factory', [
    ['How many minutes does a block of 12 kilograms need to melt? There is a list of blocks with kilograms and minutes.', 'How many boxes will be sold on a day of 30 degrees? There is a list of days with degrees and boxes.'],
    ['Will this batch turn out smooth? For 800 batches there is a table with heat, sugar and minutes, and the word “smooth” or “grainy”.', 'Will this machine stop today? For 900 days there is a table with noise, heat and hours, and the word “stopped” or “ran”.'],
    ['Which of ten sweets is lying on the belt? There are thousands of pictures with names.', 'Which fault does this bar have: a crack, a bubble or a broken corner? There are thousands of photos with names.'],
    ['Are there groups among 6,000 buyers? Nobody has named any.', 'Which of 2,000 kinds of cocoa are alike? Nobody has sorted them.'],
    ['Which sweets do people often put into the same box? There is a list of sweets for every box.', 'Which words do people often use together when they describe a taste? There is a list of words for every taster.'],
    ['A robot hand learns to lift soft chocolates. It gets a point for a whole one and loses one for a squashed one.', 'An arm learns to write names with icing. It gets a point for every letter that people can read.'],
    ['Which mix of 14 spices do the tasters like best? They can give marks to every mix, and there are more mixes than anybody can try.', 'In which order should 30 sorts run through the machine, so that it is washed as seldom as possible? There are more orders than anybody can try.']]);
  world('An opera house', [
    ['How many programmes will be sold to 1,400 guests? There is a list of evenings with guests and programmes.', 'How many minutes does it take to change the stage with 25 pieces? There is a list of changes with pieces and minutes.'],
    ['Will this evening be sold out? For 600 evenings there is a table with the day, the month and the price, and the word “full” or “not full”.', 'Will this string snap tonight? For 700 strings there is a table with age, hours and damp, and the word “snapped” or “held”.'],
    ['Which of twelve wigs is in this photo? There are thousands of photos with names.', 'Which of nine instruments is in this picture? There are thousands of pictures with names.'],
    ['Are there kinds of guests, by how often and when they come? Nobody has named any kinds.', 'Which of 3,000 letters from guests are alike? Nobody has sorted them.'],
    ['Which operas do the same people often see in one year? There is a list of operas for every guest.', 'Which drinks and snacks are often bought together? There is a list for every receipt.'],
    ['A lamp on an arm learns to follow a dancer. It gets a point for each second in the light and loses one for each second in the dark.', 'A motor learns to close the heavy curtain. It gets more points when it is quieter.'],
    ['In which order should 30 scenes be rehearsed, so that the singers wait as little as possible? There are more orders than anybody can try.', 'Which singer gets which of 45 rooms, so that all ways to the stage are short? There are more plans than anybody can try.']]);
  kind('A4.3.10', {
    id: 'job', q: 10, land: 3, form: 'Can or not?', tag: 'six tasks, one suggestion each', keeps: 'one place, six jobs', list: range(0, 60),
    make: function (r, item) {
      var w = JOBS[item % 5], five = [REG, item % 2 ? CNN : TREE, CLU, ASS, Math.floor(item / 2) % 2 ? GA : RL], can = [3, 2, 4, 3, 2, 4][item % 6];
      var right = r.shuffle(five.concat(r.pick(five))), fits = r.shuffle(range(0, 6)).slice(0, can), used = [];
      var jobs = right.map(function (k, i) {
        var say = until(function () { var s = r.pick(w[k]); if (has(used, s)) return null; used.push(s); return s; });
        return { say: say, right: k, told: has(fits, i) ? k : r.pick(NOT[k].filter(function (x) { return has(five, x); })) };
      });
      var ALL = ['it can'].concat(five.map(function (k) { return 'cannot: ' + k; }));
      return {
        spec: { jobs: jobs.map(function (j) { return [j.say, j.told]; }) },
        stem: [
          P(w.who + ' has six jobs for a model, and somebody has suggested a kind of model for each of them. Five kinds are on offer: ' + and(five) + '.'),
          TABLE(['job', 'what is asked', 'suggested'], jobs.map(function (j, i) { return [String(i + 1), j.say, j.told]; }))
        ],
        parts: [part('Can the suggested kind do the job? If it cannot, pick the kind that can. One mark for each job.', jobs.map(function (j, i) {
          var good = j.told === j.right ? ALL[0] : 'cannot: ' + j.right, lead = 'Job ' + (i + 1) + ': ';
          return [pick('job ' + (i + 1), ALL, good, others(ALL, good).map(function (o) { return [o, lead + (o === 'cannot: ' + j.told ? 'that is the kind that somebody has suggested already.' : HOW[j.right].ask)]; }))];
        }), { show: [TABLE(['job', 'this kind', 'why'], jobs.map(function (j, i) { return [String(i + 1), j.right, HOW[j.right].so]; }))] })]
      };
    }
  });
});
