/* The fresh questions of unit A4.2.3, dimensionality reduction. Only the page of this unit loads this script: see "Fresh questions" in
   site/README.md. This unit prints no program. tools/fresh/a4_0203.py answers each question again in another way: it lays out every square of a
   field and every way to fill in a sheet, tries every pair of feet, and looks for a rule between two columns row by row.
   All teeth, herds, feet, leaves, owners, chairs and apples are made up. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, seq = K.seq, words = K.words, sameWidth = K.sameWidth, P = K.P, TABLE = K.TABLE, range = K.range, nf = K.nf;
  K.listings('A4.2.3', {}, {});

  function until(f) { var tries = 0, x; do { x = f(); tries += 1; if (tries > 60000) throw new Error('no question after 60,000 tries'); } while (!x); return x; }
  function others(all, right) { return all.filter(function (x) { return x !== right; }); }
  function uniq(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }); }
  function total(a) { return a.reduce(function (x, y) { return x + y; }, 0); }
  function and(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function most(a) { return Math.max.apply(null, a); }
  function least(a) { return Math.min.apply(null, a); }
  function whole(n) { return Math.abs(n - Math.round(n)) < 1e-9; }
  function setOf(label, right) { var f = seq(label, right); f.set = true; return f; }   // a row whose order does not count
  function power(q) { return Math.pow(2, q); }

  // ---------- question 1: one column more, and the same share of the field ----------
  var FIELDS = [[8, 5], [10, 6], [6, 5], [10, 8], [12, 5], [8, 6], [10, 10], [12, 8], [9, 6], [12, 10]];      // the steps of the length and of the width
  kind('A4.2.3', {
    id: 'squares', q: 1, land: 1, form: 'Predict', tag: 'a third column', keeps: 'two columns, and the share of the field that is filled', list: range(0, 60),
    make: function (r, item) {
      var then = ['two', 'three', 'fourth'][item % 3], f = FIELDS[Math.floor(item / 3) % 10], a = f[0], b = f[1], ab = a * b;
      var it = until(function () {
        var c = r.pick([4, 5, 6, 8, 10]), known = r.int(Math.ceil(ab / 8), Math.floor(ab / 2)), m = r.pick([2, 3, 4, 5, 6, 10, 12, 15]), d = r.pick(others([3, 4, 5, 6], c));
        return known * c * m % 60 || known * c * m > 3600 || known * c * m < 180 || known === c || (then === 'fourth' && ab * c * d > 6000) ? null : { c: c, known: known, m: m, d: d };
      });
      var c = it.c, known = it.known, m = it.m, abc = ab * c, need = known * c, hours = need * m / 60, k = { two: 2, three: 3 }[then];
      var last = then === 'fourth'
        ? part('Somebody wants a fourth column as well: the colour, in ' + it.d + ' steps. Nobody can draw such a field, but you can count. How many squares does it have?', [[num('squares', abc * it.d, [
          [abc + it.d, 'Each step of the colour brings all the cubes once more.'], [ab * it.d, 'Does the thickness still count?'], [abc, 'That is the field without the colour.'], [abc * 4, 'Four is the number of columns. How many steps does the fourth one have?'],
          [a + b + c + it.d, 'Those are all the steps, added up. In how many ways can they be put together?'], [abc * 10, 'How many steps does the colour have here?']])]], { why: nf(abc) + ' × ' + it.d + '.' })
        : part('Somebody says: “Write only ' + (k === 2 ? 'thin or thick' : 'thin, middle or thick') + '.” How many cubes are there then?', [[num('cubes', ab * k, [
          [abc, 'How many steps does the third column have then?'], [ab + k, 'Each step is a whole layer, with all the squares in it.'], [whole(abc / k) ? abc / k : null, 'Begin with the squares. How many layers of them are there then?'],
          [a + b + k, 'Those are all the steps, added up. In how many ways can they be put together?'], [ab, 'That is the field without the third column.'], [k, 'The length and the width still have their steps.']])]], { why: nf(ab) + ' × ' + k + '.' });
      return {
        spec: { steps: [a, b], third: c, filled: known, minutes: m, then: then, last: then === 'fourth' ? it.d : k },
        stem: [
          P('Sharks lose their teeth, and people find them on the beach. A program is to name the shark that a tooth comes from. It knows two numbers of each tooth: the length, cut into ' + a + ' steps, and the width, cut into ' + b + ' steps.'),
          P('So its field has ' + a + ' × ' + b + ' = ' + ab + ' squares. The teeth that it knows fill ' + known + ' of them. Now it gets a third column: the thickness, cut into ' + c + ' steps.')
        ],
        parts: [
          part('How many squares does the field have now? They are small cubes now.', [[num('cubes', abc, [
            [ab + c, 'Each step of the thickness is a whole layer, with all the squares in it. How many layers are there?'], [a + b + c, 'Those are all the steps, added up. In how many ways can they be put together?'], [ab, 'That is the field without the third column.'],
            [ab * 3, 'Three is the number of columns. How many steps does the third one have?'], [ab * 1.5, 'Half as many columns again, and half as many squares again? How many layers does the thickness make?'], [ab * 2, 'How many layers does the thickness make?'], [ab * 10, 'How many steps does the thickness have here?']])]], { why: nf(ab) + ' × ' + c + '.' }),
          part('The teeth have to fill the same share of the field as before. At least how many teeth does the program need now?', [[num('teeth', need, [
            [known, 'With these teeth, a smaller share of the field is filled. How many cubes are there now for each square that there was?'], [known + c, 'How many cubes are there now for each square that there was? The teeth have to follow.'],
            whole(known * 1.5) ? [known * 1.5, 'Half as many columns again, and half as many teeth again? How many cubes are there now for each square?'] : null, [known * 2, 'How many cubes are there now for each square that there was? The teeth have to follow.'],
            [need - known, 'Those are the new ones. The program needs the old ones as well.'], [abc, 'That would fill every cube. What share was filled before?']])]], { why: known + ' of ' + ab + ' is the same share as ' + nf(need) + ' of ' + nf(abc) + '. A tooth fills one cube at most.' }),
          part('Somebody who knows sharks looks at each of these teeth for ' + m + ' minutes. How many hours is that?', [[num('hours', hours, [
            [need * m, 'Those are minutes.'], [known * m / 60, 'That is for the old field. How many teeth does the program need now?'], [need, 'That is the number of teeth. How many minutes do they take together?'], [60 / m, 'So many teeth fit into one hour. How many hours do all of them take?'],
            [whole(need * m / 24) ? need * m / 24 : null, 'How many minutes does an hour have?']].filter(function (t) { return t[0] !== null && whole(t[0]); }))]], { why: nf(need) + ' × ' + m + ' = ' + nf(need * m) + ' minutes, and an hour has 60.' }),
          last
        ]
      };
    }
  });

  // ---------- question 2: two people who count the same, and one column for both ----------
  // the second row of numbers is the first one in another order, so both have the same mean and the same spread
  kind('A4.2.3', {
    id: 'join', q: 2, land: 1, form: 'Compare', tag: 'leave one out, or join two', keeps: 'five herds, two people who count them', list: range(0, 60),
    make: function (r, item) {
      var worst = [4, 6, 2, 8, 6, 4][item % 6];
      var it = until(function () {
        var odd = r.bool(), x = range(0, 4).map(function () { return odd ? 2 * r.int(-5, 4) + 1 : 2 * r.int(-5, 5); }), y, d, left, S;
        x.push(-total(x));                                    // four odd numbers and an even one, or five even ones: only numbers of one sort change places, so every middle is whole
        if (uniq(x).length < 5 || most(x) > 12 || least(x) < -12) return null;
        y = odd ? r.shuffle(x.slice(0, 4)).concat([x[4]]) : r.shuffle(x);
        d = x.map(function (v, i) { return Math.abs(v - y[i]); });
        if (most(d) !== worst || d.filter(Boolean).length < 3 || (worst > 2 && uniq(d.filter(Boolean)).length < 2)) return null;
        S = total(x.map(function (v) { return v * v; }));
        left = total(x.map(function (v, i) { var z = (v + y[i]) / 2; return z * z; }));
        if (S > 500 || S === 100 || left * 100 % S || left / S < 0.7) return null;
        var order = r.shuffle(range(0, 5)), by = function (a) { return order.map(function (i) { return a[i]; }); };
        return { x: by(x), y: by(y), d: by(d), S: S, left: left };
      });
      var M = r.int(20, 48), one = it.x.map(function (v) { return v + M; }), two = it.y.map(function (v) { return v + M; }), mid = one.map(function (v, i) { return (v + two[i]) / 2; }), per = it.left * 100 / it.S, keep = 1 + Math.floor(item / 6) % 2;
      return {
        spec: { one: one, two: two, keep: keep },
        stem: [
          P('Two people sit in two jeeps and count the same five herds of zebras. Zebras do not stand still, so the two do not always count the same.'),
          TABLE(['herd', 'jeep 1', 'jeep 2'], one.map(function (v, i) { return [String(i + 1), String(v), String(two[i])]; }), 'How many zebras')
        ],
        parts: [
          part('Join the two columns: for each herd, the new number is the middle of both.', [mid.map(function (v, i) {
            return num('herd ' + (i + 1), v, [[one[i] + two[i], 'Herd ' + (i + 1) + ': that is the sum. What lies in the middle between the two numbers?'], one[i] === two[i] ? null : [Math.max(one[i], two[i]), 'Herd ' + (i + 1) + ': that is what one jeep says. What lies in the middle?'], one[i] === two[i] ? [0, 'Herd ' + (i + 1) + ': both jeeps say the same. What lies in the middle then?'] : [Math.abs(one[i] - two[i]), 'Herd ' + (i + 1) + ': that is how far the two numbers are apart.']]);
          })]),
          part('Keep only jeep ' + keep + ', and use its numbers for jeep ' + (3 - keep) + ' as well. By how many zebras is that wrong at most?', [[num('at most', worst, [[0, 'Are the two numbers of each herd the same?'], [worst / 2, 'That is how far the middle lies from each jeep. How far are the two jeeps apart?'], [total(it.d), 'Not added up. How much is it for the worst herd?'],
            [least(it.d.filter(Boolean)), 'Is there a herd where the two are further apart?']])]], { why: 'In the worst herd the two numbers are ' + worst + ' apart.' }),
          part('Keep only the joined column, and use it for both jeeps. By how many zebras is that wrong at most?', [[num('at most', worst / 2, [[worst, 'That is how far the two jeeps are apart. Where between them does the joined number lie?'], [0, 'Does the joined number say what the jeeps said?'], [total(it.d) / 2, 'Not added up. How much is it for the worst herd?']])]],
            { why: 'The middle is half as far from each jeep as the jeeps are from each other.' }),
          part('How far is each number from ' + M + ', the mean of its column? Square this, and add up: this is the spread of the column. It is ' + it.S + ' for jeep 1, and also for jeep 2. What is it for the joined column, and how many per cent of ' + it.S + ' is that?', [[
            num('joined column', it.left, [[total(mid.map(function (v) { return Math.abs(v - M); })), 'Joined column: square each distance before you add.'], [it.S, 'Joined column: how far from ' + M + ' are the joined numbers themselves?'], [0, 'Joined column: a distance below ' + M + ' counts as well. What is its square?'],
              [it.S - it.left, 'Joined column: that is what is gone. Square the distances of the joined numbers.']]),
            num('per cent', per, [[it.left, 'Per cent: that is the spread. What part of ' + it.S + ' is it?'], [per / 100, 'Per cent: of 100, and not of 1.'], [100 - per, 'Per cent: that is what is gone. What is left?'], [Math.round(it.S * 100 / it.left), 'Per cent: divide by the ' + it.S + '.']])
          ]], { show: [TABLE(['herd', 'joined', 'from ' + M, 'squared'], mid.map(function (v, i) { var far = Math.abs(v - M); return [String(i + 1), String(v), String(far), String(far * far)]; }))], why: it.left + ' ÷ ' + it.S + ' = ' + per + '%. So the joined column keeps most of what the two columns said, and not all of it.' })
        ]
      };
    }
  });

  // ---------- question 3: from the middle of two feet back to both feet ----------
  var THINGS = ['the length', 'the width', 'the height', 'the heel', 'the big toe'];
  kind('A4.2.3', {
    id: 'back', q: 3, land: 2, form: 'Gostan', tag: 'from one column back to two', keeps: 'the two feet of one customer', list: range(0, 60),
    make: function (r, item) {
      var J = r.int(226, 281), L = r.int(224, 283), d = r.int(1, 4), long = r.pick(['left', 'right']), short = long === 'left' ? 'right' : 'left', foot = item % 2 === 0, known = r.bool() ? 'left' : 'right', other = known === 'left' ? 'right' : 'left';
      while (Math.abs(L - J) < 3) L = r.int(224, 283);
      var p = 2 + Math.floor(item / 2) % 4, q = [p, 1, Math.max(1, p - 1)][item % 3];      // so many things are measured, and for so many of them the difference is kept
      var size = {}; size[long] = L + d; size[short] = L - d;
      var second = foot
        ? part('Customer 2 has ' + L + ', and still knows that the ' + known + ' foot is ' + size[known] + ' mm long. How long is the ' + other + ' foot?', [[num(other + ' foot, in mm', size[other], [
          [L, 'That is the middle. Does it lie on one of the feet?'], [size[known], 'That is the ' + known + ' foot. The middle lies between the two.'], [(L + size[known]) / 2, 'That is the middle between the ' + known + ' foot and the joined number. Which foot lies on the other side?'],
          [2 * L, 'That is both feet together.'], [d, 'That is how far the ' + known + ' foot is from the middle. How far is the other foot from it, and on which side?'], [2 * d, 'That is how far the two feet are apart.']].filter(function (t) { return whole(t[0]); }))]],
          { why: 'The middle is ' + d + ' mm from one foot, so it is ' + d + ' mm from the other one too.' })
        : part('Customer 2 has ' + L + ', and still knows that the ' + long + ' foot is ' + 2 * d + ' mm longer than the other one. How long are the two feet?', [['left', 'right'].map(function (side) {
          return num(side + ' foot, in mm', size[side], [[size[side === 'left' ? 'right' : 'left'], side.charAt(0).toUpperCase() + side.slice(1) + ' foot: which of the two is the longer one?'], [L, side.charAt(0).toUpperCase() + side.slice(1) + ' foot: that is the middle. Does it lie on one of the feet?'],
            [side === long ? L + 2 * d : L - 2 * d, side.charAt(0).toUpperCase() + side.slice(1) + ' foot: so far apart are the two feet. How far is each of them from the middle?']]);
        })], { why: 'The middle lies halfway: ' + d + ' mm from each foot.' });
      return {
        spec: { free: J, joined: L, knows: foot ? [known, size[known]] : ['longer', long, 2 * d], measured: p, kept: q },
        stem: [
          P('A shoe shop measures both feet of every customer. To save columns, it joins the left and the right foot: the new number is the middle of both. Then the two old columns are deleted.'),
          TABLE(['customer', 'length of the foot, joined, in mm'], [['1', String(J)], ['2', String(L)]], 'What is left')
        ],
        parts: [
          part('Nobody knows more about customer 1. Type two different pairs of feet that give ' + J + '.', [[{ k: 'own', l: 'left and right, then another left and right: four numbers with spaces', n: 4, sim: 'joined', want: { first: J, second: J, two: true }, tell: '{says}.',
            a: [String(J - 1), String(J + 1), String(J + 2), String(J - 2)], d: 'one that works: ' + [J - 1, J + 1, J + 2, J - 2].join(', ') }]], { why: 'Every pair that adds up to ' + 2 * J + ' is right. So the joined number cannot be taken apart again.' }),
          second,
          part('The shop measures ' + ['', '', 'two', 'three', 'four', 'five'][p] + ' things of each foot: ' + and(THINGS.slice(0, p)) + '. That made ' + 2 * p + ' columns. It joins them pair by pair, and for ' + (q === p ? (p === 2 ? 'both' : 'all') + ' of them' : and(THINGS.slice(0, q))) + ' it also keeps the difference between left and right. How many columns has it saved?', [[num('columns', p - q, [
            [p, 'Is each difference that the shop keeps a column too?'], [p + q, 'So many columns are left. How many were there?'], [q, 'How many columns are there now, the joined ones and the differences?'], [2 * p, 'That is how many there were.'], [2 * p - q, 'How many joined columns are there?'], [0, 'Is the difference kept for every pair?'], [-1, 'How many columns were there, and how many are there now?']])]],
            { why: 'There were ' + 2 * p + '. Now there are ' + p + ' joined ones and ' + q + (q === 1 ? ' difference' : ' differences') + ': ' + (p + q) + '.' + (q === p ? ' Whoever wants to get everything back saves nothing.' : '') })
        ]
      };
    }
  });

  // ---------- question 4: a leaf, and two columns that have nothing to do with it ----------
  var LEAVES = [['basil', 4], ['mint', 5], ['birch', 6], ['ivy', 7], ['beech', 8], ['hazel', 9], ['lime', 10], ['willow', 11], ['oak', 12], ['maple', 14], ['laurel', 13], ['fig', 19]];
  var IDLE = [{ n: 'battery of the phone, in %', lo: 6, hi: 98 }, { n: 'minute on the clock', lo: 0, hi: 59 }, { n: 'day of the month', lo: 1, hi: 30 }, { n: 'photos taken earlier that day', lo: 0, hi: 45 }];
  kind('A4.2.3', {
    id: 'chance', q: 4, land: 2, form: 'Why like that?', tag: 'columns that say nothing', keeps: 'one column that says something', list: range(0, 60),
    make: function (r, item) {
      var spoilt = item % 4 !== 3, size = 3 + item % 2, idle = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]][Math.floor(item / 4) % 6].map(function (i) { return IDLE[i]; });
      var it = until(function () {
        var known = r.sample(LEAVES, size).map(function (l) { return { name: l[0], row: [l[1] + r.int(-1, 1)].concat(idle.map(function (c) { return r.int(c.lo, c.hi); })) }; }), near = r.pick(known);
        var fresh = [near.row[0] + r.pick([-1, 0, 1, 1])].concat(idle.map(function (c) { return r.int(c.lo, c.hi); }));
        var gaps = known.map(function (k) { return k.row.map(function (v, i) { return Math.abs(v - fresh[i]); }); }), far = gaps.map(total), by = gaps.map(function (g) { return g[0]; }), first = by.indexOf(least(by)), now = far.indexOf(least(far));
        if (known[first] !== near || by.filter(function (v) { return v <= by[first] + 1; }).length > 1 || uniq(far).length < size || (first !== now) !== spoilt || most(far) > 130) return null;
        if (spoilt && far[first] - far[now] < 4) return null;
        return { known: known, fresh: fresh, gaps: gaps, far: far, first: first, now: now };
      });
      var names = it.known.map(function (k) { return k.name; }), right = names[it.first], now = names[it.now], g = it.gaps[it.first];
      function signed(i) { return Math.abs(total(it.known[i].row.map(function (v, j) { return v - it.fresh[j]; }))); }
      return {
        spec: { columns: idle.map(function (c) { return c.n; }), known: it.known.map(function (k) { return { name: k.name, row: k.row }; }), fresh: it.fresh },
        stem: [
          P('An app names a plant by a photo of its leaf. It looks for the nearest leaf that it knows, and takes its name. To see how far two leaves are apart, it takes the difference in each column and adds these up.'),
          TABLE(['leaf', 'length in cm'].concat(idle.map(function (c) { return c.n; })), it.known.map(function (k) { return [k.name].concat(k.row.map(String)); }).concat([['the new one'].concat(it.fresh.map(String))]), 'The leaves that it knows, and a new one')
        ],
        parts: [
          part('Look at the length alone. Which leaf is the nearest one?', [[pick('nearest by length', names, right, others(names, right).map(function (n) { return [n, n === now ? 'Cover the two columns at the right. How many centimetres lie between each leaf and the new one?' : 'How many centimetres lie between each leaf and the new one?']; }))]]),
          part('Now all three columns count. How far is the new leaf from each leaf that the app knows?', [names.map(function (n, i) {
            var c = n.charAt(0).toUpperCase() + n.slice(1) + ': ';
            return num(n, it.far[i], [[it.gaps[i][0], c + 'that is the length alone.'], [it.gaps[i][1] + it.gaps[i][2], c + 'the length counts as well.'], [signed(i), c + 'a difference counts in the same way, whichever of the two numbers is larger.'], [it.gaps[i][0] + it.gaps[i][1], c + 'there is one more column.']]);
          })], { show: [TABLE(['leaf', 'length', 'the other two', 'together'], names.map(function (n, i) { return [n, String(it.gaps[i][0]), it.gaps[i][1] + ' + ' + it.gaps[i][2], String(it.far[i])]; }))] }),
          part('Which name does the app give to the new leaf? And take the leaf that is nearest by its length: how much of its distance comes from the two columns that say nothing about a plant?', [[
            pick('the app says', names, now, others(names, now).map(function (n) { return [n, 'The app says: look for the smallest of your sums.']; })),
            num('from the other two', g[1] + g[2], [[it.far[it.first], 'From the other two: a part of this comes from the length.'], [g[0], 'From the other two: that is what comes from the length.'], [g[1], 'From the other two: there are two such columns.'], [g[2], 'From the other two: there are two such columns.']])
          ]], { why: (spoilt ? 'By its length the new leaf is nearest to ' + right + ', and now the app says ' + now + '. ' : 'This time the name is still the same, but only by luck. ') + 'The other two columns know nothing about the plant, and they count as much as the length.' })
        ]
      };
    }
  });

  // ---------- question 5: the same answers as somebody before you ----------
  kind('A4.2.3', {
    id: 'ways', q: 5, land: 3, form: 'Trace', tag: 'yes/no questions as columns', keeps: 'the number of earlier owners', list: range(0, 60),
    make: function (r, item) {
      var then = item % 2 ? 'need' : 'first';
      var it = until(function () {
        var q1 = 3 + Math.floor(item / 2) % 4, each = r.pick([3, 5, 6, 7, 9, 10, 11, 12, 15, 20, 25]), N = each * power(q1), first = 1, q2, q3, t;
        if (N > 900 || N < 40) return null;
        while (power(first) <= N) first += 1;
        q2 = first + r.int(0, 3); q3 = r.int(q1 + 1, 9); t = r.pick([2, 3, 4, 5, 10]);
        return q2 > 12 || (then === 'first' && q2 === first) || q3 === q2 || t === each ? null : { q1: q1, each: each, N: N, first: first, q2: q2, q3: q3, t: t };
      });
      var w1 = power(it.q1), w2 = power(it.q2), w3 = power(it.q3);
      function ways(q, label) { var w = power(q); return num(label, w, [[2 * q, 'Ways: each new question makes twice as many. Try two questions first.'], [q * q, 'Ways: each question has two answers, and not ' + q + '.'], [q, 'Ways: try two questions first, and write down every way.'], [w / 2, 'Ways: that would be one question fewer.'], [2 * w, 'Ways: that would be one question more.']]); }
      return {
        spec: { owners: it.N, few: it.q1, many: it.q2, then: then === 'first' ? ['first'] : ['need', it.q3, it.t] },
        stem: [
          P('A home for animals asks everybody who wants a dog the same questions. Each one is answered with yes or no. Then the home looks for earlier owners who gave the same answers to all of them, and asks how they get on with their dog.'),
          P('It has the answers of **' + nf(it.N) + '** earlier owners.')
        ],
        parts: [
          part('With ' + it.q1 + ' questions: in how many ways can somebody answer them all? And how many earlier owners are there for each way, on average?', [[ways(it.q1, 'ways'),
            num('owners for each way', it.each, [[it.N / it.q1, 'Owners: divide by the ways, and not by the questions.'], [it.N / 2, 'Owners: this holds for one question. How many ways are there now?'], [w1, 'Owners: how are all of them spread over the ways?'], [it.N, 'Owners: those are all of them. They are spread over the ways.']].filter(function (t) { return whole(t[0]); }))]],
            { why: range(0, it.q1).map(function () { return '2'; }).join(' × ') + ' = ' + w1 + ', and ' + it.N + ' ÷ ' + w1 + ' = ' + it.each + '.' }),
          part('With ' + it.q2 + ' questions: how many ways are there now? And at least how many of them has no earlier owner used?', [[ways(it.q2, 'ways'),
            num('ways without an owner', w2 - it.N, [[it.N, 'Without an owner: so many can be used at most.'], [w2, 'Without an owner: the earlier owners do use some of them.'], [0, 'Without an owner: how many ways can the earlier owners use at most?']])]],
            { why: 'Even if every earlier owner gave different answers, ' + nf(w2) + ' ' + '\u2212' + ' ' + it.N + ' = ' + nf(w2 - it.N) + ' ways are left.' }),
          then === 'first'
            ? part('From how many questions on are there more ways than earlier owners?', [[num('questions', it.first, [[it.first - 1, 'How many ways are there with so many questions? Compare this with the number of owners.'], [it.first + 1, 'Try one question fewer. Are there still more ways than owners?'], [it.q2, 'That many are enough. Are fewer questions enough as well?'], [it.q1, 'With so many questions there are several owners for each way.'], [it.N / 2, 'Each new question makes twice as many ways. Double until you are past the owners.']].concat([[power(it.first), 'That is the number of ways. How many questions are that?']]))]],
              { why: (it.first - 1) + ' questions make ' + nf(power(it.first - 1)) + ' ways, and ' + it.first + ' make ' + nf(power(it.first)) + '. From there on, some ways have no earlier owner at all.' })
            : part('The home wants ' + it.q3 + ' questions, and on average ' + it.t + ' earlier owners for each way. How many earlier owners does it need for that?', [[num('owners', it.t * w3, [[it.t * it.q3, 'For each way, and not for each question. How many ways are there?'], [w3, 'That would be one owner for each way.'], [w3 + it.t, 'So many for each way. What do you do with the two numbers?'], [it.N, 'Those are the owners that it has. How many ways are there with so many questions?'], [it.t * 2 * it.q3, 'Each new question makes twice as many ways.']])]],
              { why: it.q3 + ' questions make ' + w3 + ' ways, and ' + w3 + ' × ' + it.t + ' = ' + nf(it.t * w3) + '.' })
        ]
      };
    }
  });

  // ---------- question 6: which column tells another one ----------
  // sum: the two always add up to the same number. times: one is always so many times the other. nearly: a rule that holds in some rows only. open: no rule
  var HOURS = ['10:00', '11:00', '12:00', '13:00', '14:00', '15:00'], SETS = [['sum', 'times', 'open'], ['sum', 'nearly', 'open'], ['short', 'times', 'open'], ['sum', 'times', 'money'], ['short', 'nearly', 'open'], ['sum', 'nearly', 'money']];
  function alike(x, v) { var out = null; range(0, 5).forEach(function (i) { range(i + 1, 5).forEach(function (j) { if (!out && v[i] === v[j] && x[i] !== x[j]) out = [i, j]; }); }); return out; }      // two rows with the same number here, and with two numbers of chairs
  kind('A4.2.3', {
    id: 'go', q: 6, land: 3, form: 'Can or not?', tag: 'three pairs of columns', keeps: 'one beach and its chairs', list: range(0, 60),
    make: function (r, item) {
      var set = SETS[item % 6];
      var it = until(function () {
        var N = r.int(28, 52), twin = r.int(8, N - 9), rest = r.sample(others(range(6, N - 5), twin), 4), out = [twin, twin, rest[0], rest[1], rest[2]], rows = r.shuffle(range(0, 5)), off = [rows.indexOf(r.int(0, 1)), rows.indexOf(r.int(2, 4))];
        // rows[i] is the line of out that stands in row i; off: the rows in which a rule that nearly holds does not hold
        var x = rows.map(function (i) { return out[i]; }), ask = rest[3], price = r.pick([3, 4, 5, 6]), towels = r.pick([2, 2, 3]);
        function near(rule, less) { return x.map(function (v, i) { return rule(v) - (off.indexOf(i) >= 0 ? less[off.indexOf(i)] : 0); }); }
        var cols = set.map(function (s) {
          if (s === 'sum') return { n: 'chairs in the hut', s: s, rule: N, v: x.map(function (v) { return N - v; }), a: N - ask };
          if (s === 'short') return { n: 'chairs in the hut', s: s, rule: N, v: near(function (v) { return N - v; }, [r.int(1, 3), r.int(1, 3)]), a: null, lure: N - ask };
          if (s === 'times') return { n: 'towels out', s: s, rule: towels, v: x.map(function (v) { return towels * v; }), a: towels * ask };
          if (s === 'money') return { n: 'money for this hour, in dollars', s: 'times', rule: price, v: x.map(function (v) { return price * v; }), a: price * ask };
          if (s === 'nearly') return { n: 'towels out', s: s, rule: towels, v: near(function (v) { return towels * v; }, [towels * r.int(1, 2), towels + r.int(0, 3)]), a: null, lure: towels * ask };
          var n = r.pick(['people in the water', 'ice creams sold', 'boats out']);
          return { n: n, s: s, v: x.map(function () { return n === 'boats out' ? r.int(2, 14) : r.int(5, 48); }), a: null };
        });
        var ok = cols.every(function (c) {
          var t = x.map(function (v, i) { return v === twin ? c.v[i] : null; }).filter(function (v) { return v !== null; });
          if (c.a !== null) return t[0] === t[1];
          c.again = alike(x, c.v);                              // where neither column tells the other, both ways are seen: one number of chairs with two others, and one other number with two of chairs
          if (!c.again) return false;
          if (c.s !== 'open') return t[0] !== t[1];
          return Math.abs(t[0] - t[1]) > 3 && uniq(x.map(function (v, i) { return v + c.v[i]; })).length > 3 && uniq(x.map(function (v, i) { return c.v[i] / v; })).length > 3;
        });
        return ok && ask !== twin && N - ask !== ask && cols.every(function (c) { return c.a !== ask; }) ? { N: N, twin: twin, x: x, ask: ask, cols: r.shuffle(cols) } : null;
      });
      var twins = HOURS.filter(function (h, i) { return it.x[i] === it.twin; });
      return {
        spec: { heads: ['chairs out'].concat(it.cols.map(function (c) { return c.n; })), rows: it.x.map(function (v, i) { return [v].concat(it.cols.map(function (c) { return c.v[i]; })); }), ask: it.ask },
        stem: [
          P('A beach hires out deck chairs. At every full hour, somebody writes down four numbers. At ' + HOURS[5] + ' only the first one was written down.'),
          TABLE(['hour', 'chairs out'].concat(it.cols.map(function (c) { return c.n; })), it.x.map(function (v, i) { return [HOURS[i], String(v)].concat(it.cols.map(function (c) { return String(c.v[i]); })); }).concat([[HOURS[5], String(it.ask), '', '', '']])),
          P('Take two columns at a time. Can one of them go, because the other one tells it? And which number is missing at ' + HOURS[5] + '? Type the number, or **none** when the table does not tell it.')
        ],
        parts: it.cols.map(function (c) {
          var told = c.a !== null, same = it.x.map(function (v, i) { return v === it.twin ? c.v[i] : null; }).filter(function (v) { return v !== null; }), sums = c.s === 'sum' || c.s === 'short', last = c.v[4];
          var hint = sums ? 'Add up the two numbers of each row.' : 'Divide the second number of each row by the first one.';
          var right = told ? String(c.a) : 'none', wrong = told
            ? [['none', 'At ' + HOURS[5] + ': is there a rule that holds in every row? ' + hint], [String(last), 'At ' + HOURS[5] + ': that is the number of the hour before. Are as many chairs out as then?'], [String(it.ask), 'At ' + HOURS[5] + ': that is the number of chairs out.']].concat(sums ? [[String(c.rule), 'At ' + HOURS[5] + ': that is both numbers together.']] : [[String(c.rule), 'At ' + HOURS[5] + ': so many for one chair. How many chairs are out?']])
            : (c.lure != null ? [[String(c.lure), 'At ' + HOURS[5] + ': does this rule hold in every row? Look at ' + twins[0] + ' and at ' + twins[1] + '.']] : []).concat([[String(last), 'At ' + HOURS[5] + ': why should it be the same as an hour before?'], [String(same[0]), 'At ' + HOURS[5] + ': does a row with the same number of chairs out tell you this?']]);
          return part('**Chairs out** and **' + c.n + '**', [[
            pick('one of them can go', ['can', 'cannot'], told ? 'can' : 'cannot', [[told ? 'cannot' : 'can', told ? (sums ? 'One goes up and the other one goes down. ' : 'Go down both columns, row by row. ') + hint : 'At ' + twins[0] + ' and at ' + twins[1] + ' the same number of chairs is out. What does the other column say there?']]),
            words('missing at ' + HOURS[5], [right], wrong, right)
          ]], { why: told ? (sums ? 'Together they are always ' + c.rule + '. One goes up by as much as the other one goes down.' : 'It is always ' + c.rule + (c.n === 'towels out' ? ' towels' : ' dollars') + ' for each chair that is out. So either of them tells the other.')
            : 'At ' + twins[0] + ' and at ' + twins[1] + ', ' + it.twin + ' chairs are out, and the other column says ' + same[0] + ' and ' + same[1] + '. At ' + HOURS[c.again[0]] + ' and at ' + HOURS[c.again[1]] + ' it says ' + c.v[c.again[0]] + ' both times, and ' + it.x[c.again[0]] + ' and ' + it.x[c.again[1]] + ' chairs are out. So neither of them tells the other.' });
        })
      };
    }
  });

  // ---------- question 7: two columns of four for a map ----------
  var TASTE = ['sweet', 'sour', 'firm', 'juicy'];
  var OLD = 'two old columns', NEW = 'two joined columns', BOTH = 'both maps';
  var SAID = [['Everybody can say what its two directions mean.', OLD, 'What would “a little of all four” mean to somebody who looks at the map?'], ['All four numbers have a say in where an apple lies.', NEW, 'What does a map of two old columns do with the other two numbers?'],
    ['It can be drawn on a sheet of paper.', BOTH, 'How many directions does each of the two maps have?'], ['To add a new kind of apple, two of the four numbers are enough.', OLD, 'Which numbers do you need to work out a joined column?'],
    ['Something that the four columns said can be lost.', BOTH, 'Four numbers go in, and two come out. Is that so for one of the maps only?'], ['To add a new kind of apple, all four numbers are needed.', NEW, 'Which numbers go into a joined column, and which ones into an old one?']];
  kind('A4.2.3', {
    id: 'map', q: 7, land: 3, form: 'Like that also can?', tag: 'what the new columns are for', keeps: 'four columns, and a map with two directions', list: range(0, 60),
    make: function (r, item) {
      var key = item % 4, mate = others(range(0, 4), key)[Math.floor(item / 4) % 3], rest = others(others(range(0, 4), key), mate), shown = [[mate, rest[0]], [mate, rest[1]], [rest[0], rest[1]]][Math.floor(item / 12) % 3].sort(), third = others(range(0, 4), key).filter(function (c) { return shown.indexOf(c) < 0; })[0];
      function at(rows, a, b) { return rows.map(function (x) { return x[a] + ' ' + x[b]; }); }
      function clash(rows, a, b) { var p = at(rows, a, b), out = []; p.forEach(function (v, i) { range(i + 1, rows.length).forEach(function (j) { if (p[j] === v) out.push([i, j]); }); }); return out; }
      var it = until(function () {
        var rows = range(0, 6).map(function () { return range(0, 4).map(function () { return r.int(1, 9); }); });
        rows[1] = rows[0].slice(); rows[1][key] = r.int(1, 9);                 // the first two differ in one column only
        rows[3][key] = rows[2][key]; rows[3][rest[0]] = rows[2][rest[0]];       // the next two fall together on one map with that column, and the last two on another
        rows[5][key] = rows[4][key]; rows[5][rest[1]] = rows[4][rest[1]];
        if (Math.abs(rows[0][key] - rows[1][key]) < 3) return null;
        rows = r.shuffle(rows);
        if (clash(rows, key, mate).length || clash(rows, shown[0], shown[1]).length !== 1) return null;
        return rest.every(function (c) { return clash(rows, key, c).length; }) ? rows : null;
      });
      var two = clash(it, shown[0], shown[1])[0], pairs = [];
      range(0, 4).forEach(function (a) { range(a + 1, 4).forEach(function (b) { if (a !== shown[0] || b !== shown[1]) pairs.push([a, b]); }); });
      function name(p) { return TASTE[p[0]] + ' and ' + TASTE[p[1]]; }
      var good = [key, mate].sort(), first = item % 6, second = (first + 1 + Math.floor(item / 6) % 5) % 6, say = [SAID[first], SAID[second]];
      return {
        spec: { columns: TASTE, rows: it, map: shown, said: say.map(function (s) { return s[0]; }) },
        stem: [
          P('Somebody has tasted six kinds of apple and has given each of them four numbers from 1 to 9. A map on paper can show only two of the four columns: one across, and one up.'),
          TABLE(['kind'].concat(TASTE), it.map(function (x, i) { return [String(i + 1)].concat(x.map(String)); }), 'Six kinds of apple')
        ],
        parts: [
          part('On a map with **' + TASTE[shown[0]] + '** and **' + TASTE[shown[1]] + '**, two kinds lie at the same place. Which two are they? And which of the other two columns tells them apart?', [[setOf('the two kinds', [String(two[0] + 1), String(two[1] + 1)]),
            pick('the column', [TASTE[Math.min(key, third)], TASTE[Math.max(key, third)]], TASTE[key], [[TASTE[third], 'The column: what does it say about each of the two kinds?']])]], { why: 'Kinds ' + (two[0] + 1) + ' and ' + (two[1] + 1) + ' both have ' + TASTE[shown[0]] + ' ' + it[two[0]][shown[0]] + ' and ' + TASTE[shown[1]] + ' ' + it[two[0]][shown[1]] + '. In the column ' + TASTE[key] + ' they have ' + it[two[0]][key] + ' and ' + it[two[1]][key] + '.' }),
          part('On one of these maps, no two kinds lie at the same place. Which two columns does it show?', [[pick('the map', pairs.map(name), name(good), pairs.filter(function (p) { return name(p) !== name(good); }).map(function (p) { return [name(p), 'Write the two numbers of each kind side by side. Does one pair come twice?']; }))]],
            { show: [{ t: 'ml', items: [{ p: 'dots', cap: 'The map with ' + name(good), x: { name: TASTE[good[0]], to: 10 }, y: { name: TASTE[good[1]], to: 10 }, unit: 4.5, key: false, dots: it.map(function (x, i) { return { no: i + 1, at: [x[good[0]], x[good[1]]], is: 'dot' }; }) }] }] }),
          part('A program can also join all four columns into two new ones, and draw a map of these. Which map is each sentence about?', [say.map(function (s) { return pick(s[0], [OLD, NEW, BOTH], s[1], others([OLD, NEW, BOTH], s[1]).map(function (o) { return [o, s[2]]; })); })])
        ]
      };
    }
  });
});
