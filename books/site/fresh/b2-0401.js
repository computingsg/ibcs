/* The fresh questions of unit B2.4.1, Big O: how algorithms scale. Only the page of this unit loads this script: see "Fresh questions"
   in site/README.md. The steps come from site/sims.js, and tools/fresh_answers.py works every answer out again by running the printed
   Python. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var SIMS = typeof module !== 'undefined' && module.exports ? require('../sims.js') : window.SSBD_SIMS;
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, text = K.text, nf = K.nf, many = K.many, sum = K.sum, range = K.range, P = K.P,
    TABLE = K.TABLE, LINES = K.LINES;

  // the listings that the unit prints: tools/check-site.js compares each with typeset/gen/b2-0401.json. The last line gives the names there, where they differ
  var CODE = K.listings('B2.4.1', {
    has_repeat: ['def has_repeat(dishes):', '    n = len(dishes)', '    for i in range(n):', '        for j in range(i + 1, n):', '            if dishes[i] == dishes[j]:', '                return True', '    return False']
  }, { // the Java that the book prints beside the Python
    has_repeat: ['static boolean hasRepeat(String[] dishes) {', '    int n = dishes.length;', '    for (int i = 0; i < n; i++) {', '        for (int j = i + 1; j < n; j++) {', '            if (dishes[i].equals(dishes[j])) {', '                return true;', '            }', '        }', '    }', '    return false;', '}']
  }, { py: { has_repeat: 'py_repeat' }, jv: { has_repeat: 'jv_repeat' } });

  var BIGO = ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)', 'O(n²)', 'O(2ⁿ)'];
  var DISHES = ['fried bee hoon', 'chicken curry', 'agar-agar', 'sambal eggs', 'fruit', 'ondeh-ondeh', 'mee siam', 'chicken wings'];
  K.own('B2.4.1').dishes = DISHES;   // tools/check-site.js looks for each of them on the printed sheets
  var STEPS = {
    '+1': { code: 'i = i + 1', op: '+', k: 1 }, '+2': { code: 'i = i + 2', op: '+', k: 2 }, '+3': { code: 'i = i + 3', op: '+', k: 3 },
    '+5': { code: 'i = i + 5', op: '+', k: 5 }, '+10': { code: 'i = i + 10', op: '+', k: 10 },
    '*2': { code: 'i = i * 2', op: '*', k: 2 }, '*3': { code: 'i = i * 3', op: '*', k: 3 }, '*10': { code: 'i = i * 10', op: '*', k: 10 }
  };
  function loopLines(step) { return ['i = 1', 'while i < n:', '    ' + STEPS[step].code]; }
  function after(step, t) { var s = STEPS[step]; return s.op === '*' ? Math.pow(s.k, t) : 1 + s.k * t; } // i after t turns
  function walk(step, t) { // the values of i: "1, 3, 5, ..., 99, 101"
    var v = t <= 6 ? range(0, t + 1) : [0, 1, 2, -1, t - 1, t];
    return v.map(function (x) { return x < 0 ? '...' : nf(after(step, x)); }).join(', ');
  }
  function turnField(name, step, n) {
    var s = STEPS[step], t = SIMS.count.loop(n, s.op, s.k);
    var wrong = [
      [t - 1, 'After ' + many(t - 1, 'turn', 'turns') + ' `i` is ' + nf(after(step, t - 1)) + '. Is that still below ' + nf(n) + '?'],
      [t + 1, 'Line 2 asks its question before every turn. Write down `i` each time that it asks.']
    ];
    if (s.op === '+') {
      wrong.push(s.k === 1 ? [n, '`i` starts at 1 and not at 0, and the loop stops when `i` reaches n.']
        : [n - 1, 'That is the count for adding 1. This loop adds ' + s.k + ' each turn, so divide by ' + s.k + '.']);
      if (s.k > 1) wrong.push([n, 'That is about the count for adding 1. This loop adds ' + s.k + ' each turn.'], [Math.floor(n / s.k), '`i` starts at 1, not at 0, so the gap to cover is ' + nf(n - 1) + '. Divide that by ' + s.k + ' and round up.']);
    } else {
      wrong.push([Math.floor(n / s.k), 'That divides n once. Count how many times `i` is multiplied by ' + s.k + ' before it reaches ' + nf(n) + ': 1, ' + s.k + ', ' + s.k * s.k + ' and so on.'],
        [n - 1, 'That is the count for adding 1. Multiplying gets there far sooner: 1, ' + s.k + ', ' + s.k * s.k + ' and so on.']);
    }
    return { f: [num(name, t, wrong)], why: 'In ' + name + ', `i` goes ' + walk(step, t) + ': ' + many(t, 'turn', 'turns') + '.' };
  }
  function bigField(name, step) {
    var s = STEPS[step];
    return pick(name, BIGO, s.op === '*' ? 'O(log n)' : 'O(n)', s.op === '*'
      ? [['O(n)', 'Twice the n does not mean twice the turns here. Each time n is ' + s.k + ' times bigger, the loop needs only one more turn.'], ['O(n²)', 'There is one loop only, and it turns far fewer than n times.']]
      : [['O(log n)', s.k > 1 ? 'Adding ' + s.k + ' divides the turns by ' + s.k + '. That is a constant, and Big O drops constants.' : 'The turns grow in step with n: twice the n, twice the turns.'], ['O(1)', 'The turns grow when n grows, so it cannot be O(1).']]);
  }
  kind('B2.4.1', {
    id: 'turns', q: 1, land: 1, form: 'Compare', tag: 'one symbol of the loop', keeps: 'where `i` starts, and the test `i < n`',
    list: (function () {
      var out = [];
      [['+2', '*2', [16, 20, 64, 100, 128, 1000, 1024]], ['+3', '*3', [27, 30, 81, 100, 243, 1000]], ['+10', '*10', [100, 1000, 5000, 10000, 1000000]],
        ['+1', '+2', [17, 51, 100, 1001]], ['+2', '+5', [21, 51, 101, 1000]], ['*2', '*3', [81, 100, 729, 1000, 4096]], ['*2', '*10', [100, 1000, 10000, 1000000]],
        ['+1', '*2', [20, 128, 500, 4096]]].forEach(function (c) { c[2].forEach(function (n, i) { out.push(i % 2 ? [c[1], c[0], n] : [c[0], c[1], n]); }); });
      return out;
    })(),
    make: function (r, c) {
      var a = STEPS[c[0]], b = STEPS[c[1]], n = c[2], why;
      if (a.op !== b.op) why = 'Adding makes the turns grow in step with n: O(n). Multiplying makes `i` grow much faster, and the turns go up by only one each time n is ' + (a.op === '*' ? a.k : b.k) + ' times bigger: O(log n).';
      else if (a.op === '+') why = 'Both loops add, so both are O(n). One makes fewer turns than the other by a fixed factor, and Big O drops that constant.';
      else why = 'Both loops multiply, so both are O(log n). A bigger multiplier changes the base of the log by a fixed factor, and Big O drops that constant.';
      return {
        spec: { n: n, a: a.code, b: b.code },
        stem: [P('The two loops are the same except for line 3. Count the turns of each for **n = ' + nf(n) + '**.'), LINES(loopLines(c[0]), 'Loop A', [3]), LINES(loopLines(c[1]), 'Loop B', [3])],
        parts: [part('Turns for n = ' + nf(n), [turnField('loop A', c[0], n), turnField('loop B', c[1], n)]),
          part('The Big O of each loop', [[bigField('loop A', c[0]), bigField('loop B', c[1])]], { why: why })]
      };
    }
  });

  function sheetWith(names, twin, i, j) { // the dishes in order, with the twin at places i and j
    var rest = names.filter(function (x) { return x !== twin; }), out = [], k = 0;
    for (var p = 0; p < names.length + 1; p++) out.push(p === i || p === j ? twin : rest[k++]);
    return out;
  }
  function roundsSay(s, i, j, c) { // how has_repeat reaches the pair at places i and j
    if (i === 0) return 'Place 0 is compared with places 1 to ' + j + ', and place ' + j + ' is its twin: ' + many(c, 'comparison', 'comparisons') + '.';
    var terms = range(0, i).map(function (x) { return s - 1 - x; });
    return (i === 1 ? 'The round for place 0 finds nothing: ' + terms[0] + ' comparisons.' : 'The rounds for places 0 to ' + (i - 1) + ' find nothing: ' + terms.join(' + ') + ' = ' + sum(terms) + ' comparisons.') +
      ' Then place ' + i + ' meets its twin at place ' + j + ' after ' + (j - i) + ' more: ' + c + ' in all.';
  }
  kind('B2.4.1', {
    id: 'lucky', q: 2, land: 1, form: 'Sabo', tag: 'the list itself', keeps: 'the code, the dishes and the size of the list', of: 60,
    make: function (r) {
      var s = r.pick([5, 6, 6, 7]), names = r.sample(DISHES, s - 1), twin = r.pick(names), most = s * (s - 1) / 2;
      var pairs = [], A, B, tries = 0;
      range(0, s).forEach(function (i) { range(i + 1, s).forEach(function (j) { pairs.push([i, j]); }); });
      var count = function (p) { return SIMS.count.hasRepeat(sheetWith(names, twin, p[0], p[1])).looks; };
      do { A = r.pick(pairs); B = r.pick(pairs); tries++; } while (Math.abs(count(A) - count(B)) < 3 && tries < 200);
      var sa = sheetWith(names, twin, A[0], A[1]), sb = sheetWith(names, twin, B[0], B[1]), ca = count(A), cb = count(B);
      var field = function (name, p, c) {
        return { f: [num(name, c, [
          p[0] > 0 ? [p[1] - p[0], 'That counts the last round only. Add the rounds before it, which found nothing.'] : null,
          [most, 'The code returns as soon as it finds the pair. It does not finish the loops.'],
          [p[1], 'That is the place of the second ' + twin + '. Count the comparisons that the code makes before it reaches that pair.'],
          [c + 1, 'The comparison that finds the pair is the last one: the code returns at once.']
        ])], why: roundsSay(s, p[0], p[1], c) };
      };
      var terms = range(1, s).reverse();
      return {
        spec: { a: sa, b: sb, size: s },
        stem: [P('Sheets A and B hold the same ' + s + ' dishes in a different order. On each sheet, ' + twin + ' is there twice.'),
          TABLE(['place', 'sheet A', 'sheet B'], range(0, s).map(function (i) { return [String(i), sa[i], sb[i]]; })), CODE('has_repeat', { fold: true })],
        parts: [part('Comparisons before `has_repeat` returns', [field('sheet A', A, ca), field('sheet B', B, cb)]),
          part('The most comparisons that any sheet of ' + s + ' dishes can need', [{ f: [num('the most', most, [
            [s * s, 'The inner loop starts at `i + 1`: no dish is compared with itself, and no pair is compared twice.'],
            [s * (s - 1), 'Each pair is compared once only. Halve that.'],
            [s - 1, 'That is the first round only. Every dish is compared with all the dishes after it.'],
            [Math.max(ca, cb), 'A sheet with no repeat at all makes the code compare every pair.']
          ])], why: terms.join(' + ') + ' = ' + most + ', which is ' + s + ' × ' + (s - 1) + ' ÷ 2. A sheet with no repeat needs them all, and Big O describes this worst case.' }])]
      };
    }
  });

  function noRepeat(n) { return SIMS.count.hasRepeat(range(0, n)).looks; } // every pair of n different dishes
  kind('B2.4.1', {
    id: 'predict', q: 4, land: 2, form: 'Predict', tag: 'the size of the list', keeps: 'the code; always the worst case',
    list: (function () {
      var out = [];
      [10, 12, 15, 20, 24, 25, 30, 40, 50, 60, 80, 120].forEach(function (n) { [2, 3, 10].forEach(function (f) { if (!(n === 10 && f === 10) && !(n === 100)) out.push([n, f]); }); });
      return out;
    })(),
    make: function (r, c) {
      var n = c[0], f = c[1], m = n * f, c1 = noRepeat(n), c2 = noRepeat(m), ratio = c2 / c1;
      var wrong = function (x) { return [[x * x, 'The inner loop starts at `i + 1`, so no pair is compared twice: about half of n × n.'], [x * (x - 1), 'Each pair is compared once only. Halve that.'], [x - 1, 'That is the first round only. The code goes on to compare every pair.'], [x * (x + 1) / 2, 'The first dish has ' + nf(x - 1) + ' dishes after it, not ' + nf(x) + '.']]; };
      return {
        spec: { n: n, f: f },
        stem: [P('A potluck sheet has **no repeat**, so `has_repeat` compares every pair of dishes before it returns `False`.'), CODE('has_repeat', { fold: true })],
        parts: [part('Comparisons', [[num(nf(n) + ' dishes', c1, wrong(n))], [num(nf(m) + ' dishes', c2, wrong(m))]],
          { why: nf(n) + ' × ' + nf(n - 1) + ' ÷ 2 = ' + nf(c1) + ', and ' + nf(m) + ' × ' + nf(m - 1) + ' ÷ 2 = ' + nf(c2) + '.' }),
          part('The second sheet is ' + f + ' times longer. The work is', [[num('about', f * f, [
            [f, 'That is how the work of an O(n) loop grows. Divide your second count by your first.'],
            [2 * f, 'Divide your second count by your first.']
          ], { lo: f * f, hi: Math.ceil(ratio * 100) / 100, about: true, u: 'times more', d: 'about ' + f * f })]],
            { why: nf(c2) + ' ÷ ' + nf(c1) + ' is about ' + ratio.toFixed(1) + '. For O(n²), ' + f + ' times the dishes means about ' + f + ' × ' + f + ' = ' + f * f + ' times the work.' })]
      };
    }
  });

  var GROW = ['stay the same', 'go up by a fixed amount', 'double', 'a little more than double', 'grow 4 times', 'are squared'];
  var GROWS = {
    one: { grow: 'stay the same', big: 'O(1)' }, log: { grow: 'go up by a fixed amount', big: 'O(log n)' },
    line: { grow: 'double', big: 'O(n)' }, square: { grow: 'grow 4 times', big: 'O(n²)' }
  };
  function stepsOf(p, n) { // the steps of a hidden program for a list of n
    if (p.kind === 'one') return p.k;
    if (p.kind === 'log') return p.k * SIMS.count.loop(n, '*', 2);
    if (p.kind === 'line') return p.k * n;
    return p.half ? n * (n - 1) / 2 : n * n;
  }
  function mysteryPart(name, p, sizes, next) {
    var v = sizes.map(function (n) { return stepsOf(p, n); }), g = GROWS[p.kind], exact = stepsOf(p, next), last = v[2], more = null, why, wrong;
    if (p.kind === 'one') { why = 'The steps never change: O(1). For n = ' + nf(next) + ' they are still ' + nf(exact) + '.'; wrong = [[2 * last, 'What happened to the steps each time n doubled? The same happens once more.']]; }
    else if (p.kind === 'log') { why = 'Each time n doubles, ' + (v[1] - v[0]) + ' is added: O(log n). For n = ' + nf(next) + ': ' + nf(last) + ' + ' + (v[1] - v[0]) + ' = ' + nf(exact) + '.'; wrong = [[2 * last, 'Doubling n did not double the steps. Subtract one count from the next.'], [last, 'That is the count for n = ' + nf(sizes[2]) + '. What does one more doubling of n do to the steps?']]; }
    else if (p.kind === 'line') { why = 'Each time n doubles, the steps double: O(n). For n = ' + nf(next) + ': 2 × ' + nf(last) + ' = ' + nf(exact) + '.'; wrong = [[4 * last, 'Divide one count by the count before it. The steps grow that many times once more.'], [last + (v[2] - v[1]), 'The steps do not go up by a fixed amount: ' + nf(v[1] - v[0]) + ' was added, then ' + nf(v[2] - v[1]) + '.']]; }
    else {
      why = 'Each time n doubles, the steps grow about 4 times: O(n²). For n = ' + nf(next) + ': about 4 × ' + nf(last) + ' = ' + nf(4 * last) + (p.half ? '. The exact count is ' + nf(next) + ' × ' + nf(next - 1) + ' ÷ 2 = ' + nf(exact) + '.' : '.');
      wrong = [[2 * last, 'Divide one count by the count before it. The steps grow that many times once more.'], [last * last, 'Squared would be O(2ⁿ). Divide one count by the count before it.']];
      if (p.half) more = { lo: 4 * last, hi: exact, step: 1, d: 'about ' + nf(4 * last) };   // steps are counted, so only a whole number is right
    }
    var growWrong = { one: [], log: [['double', 'From ' + nf(v[0]) + ' to ' + nf(v[1]) + ' is not double. Subtract instead of dividing, and compare the two differences.'], ['stay the same', 'The steps do change. Subtract one count from the next, and compare the two differences.']],
      line: [['grow 4 times', 'Work out ' + nf(v[1]) + ' ÷ ' + nf(v[0]) + '.'], ['go up by a fixed amount', 'From ' + nf(v[0]) + ' to ' + nf(v[1]) + ' adds ' + nf(v[1] - v[0]) + ', and the next doubling adds ' + nf(v[2] - v[1]) + '. The amount is not fixed.']],
      square: [['double', 'Work out ' + nf(v[1]) + ' ÷ ' + nf(v[0]) + '.'], ['are squared', 'Squared would take ' + nf(v[0]) + ' to ' + nf(v[0] * v[0]) + '. Work out ' + nf(v[1]) + ' ÷ ' + nf(v[0]) + '.']] }[p.kind];
    var bigWrong = { one: [['O(n)', 'O(n) would double when n doubles. Do these steps change at all?']], log: [['O(n)', 'O(n) would double when n doubles. Do these steps double?'], ['O(1)', 'O(1) would not change at all. Do these steps change?']],
      line: [['O(n²)', 'O(n²) would grow 4 times when n doubles. Do these steps? The size of the numbers does not matter.'], ['O(log n)', 'O(log n) would add the same amount each time n doubles. Is it the same amount here?']],
      square: [['O(n)', 'O(n) would double when n doubles. Do these steps double?'], ['O(2ⁿ)', 'O(2ⁿ) would square the steps when n doubles. Does that happen here?']] }[p.kind];
    return { part: part('Program ' + name, [[pick('when n doubles, the steps', GROW, g.grow, growWrong), pick('Big O', BIGO, g.big, bigWrong)], { f: [num('steps for n = ' + nf(next), exact, wrong, more)], why: why }]), v: v };
  }
  kind('B2.4.1', {
    id: 'gostan', q: 7, land: 2, form: 'Gostan', tag: 'the direction of the question', keeps: 'the doubling test',
    list: (function () { // every two programs that grow in different ways, on short lists and on longer ones
      var progs = [], out = [];
      [1, 4, 12, 20, 50].forEach(function (k) { progs.push({ kind: 'one', k: k }); });
      [1, 3, 5].forEach(function (k) { progs.push({ kind: 'log', k: k }); });
      [1, 2, 5, 7].forEach(function (k) { progs.push({ kind: 'line', k: k }); });
      [true, false].forEach(function (half) { progs.push({ kind: 'square', half: half }); });
      progs.forEach(function (p) { progs.forEach(function (q) { if (p.kind !== q.kind) [0, 1].forEach(function (longer) { out.push([p, q, longer]); }); }); });
      return out;
    })(),
    make: function (r, c) {
      var prog = [c[0], c[1]], hasLog = c[0].kind === 'log' || c[1].kind === 'log', n0 = (hasLog ? [64, 128] : [50, 100])[c[2]];
      var sizes = [n0, 2 * n0, 4 * n0], next = 8 * n0;
      var p = mysteryPart('P', prog[0], sizes, next), q = mysteryPart('Q', prog[1], sizes, next);
      return {
        spec: { sizes: sizes, next: next, p: prog[0], q: prog[1] },
        stem: [P('Two programs were run on lists of three sizes, and their steps were counted. Their code is not shown.'),
          TABLE(['n', 'steps of program P', 'steps of program Q'], sizes.map(function (n, i) { return [nf(n), nf(p.v[i]), nf(q.v[i])]; }))],
        parts: [p.part, q.part]
      };
    }
  });

  var JOINED = {
    after: { lines: function () { return ['for dish in dishes:', '    compare(dish, "fruit")', 'for dish in dishes:', '    compare(dish, "agar-agar")']; }, what: 'compare', unit: 'comparisons', of: 'n dishes', c: 2, big: 'O(n)',
      say: function () { return 'The committee counts two dishes on a sheet of n dishes.'; }, sizes: [8, 15, 24, 40],
      yes: 'The loops run one after the other, so their steps are added. It is O(n).', no: 'There are two loops, so it is O(n²).',
      one: 'That is one walk of the sheet. How many walks does the code make?', sq: 'Follow the code. Does the second loop run once, or once for every dish?',
      why: 'The loops run one after the other, so their steps are added: n + n = 2n. Big O drops the 2.' },
    outer: { lines: function () { return ['for wanted in ["fruit", "agar-agar", "mee siam"]:', '    for dish in dishes:', '        compare(wanted, dish)']; }, what: 'compare', unit: 'comparisons', of: 'n dishes', c: 3, big: 'O(n)',
      say: function () { return 'The committee looks for three dishes on a sheet of n dishes.'; }, sizes: [8, 12, 25, 40],
      yes: 'The outer loop always turns 3 times, so it is O(n).', no: 'A loop inside a loop is always O(n²).',
      one: 'That is one walk of the sheet. How many walks does the code make?', sq: 'Follow the code. How many times does the outer loop turn?',
      why: 'The outer loop turns 3 times, however long the sheet is: 3 × n = 3n. Big O drops the 3.' },
    fixed: { lines: function (c) { return ['for floor in range(n):', '    for flat in range(' + c + '):', '        knock(floor, flat)']; }, what: 'knock', unit: 'knocks', of: 'n floors', big: 'O(n)',
      say: function (c) { return 'A block has n floors, and every floor has ' + c + ' flats. A volunteer knocks on every door.'; }, sizes: [5, 9, 15, 20, 30, 40],
      yes: 'The inner loop never grows with n, so it is O(n).', no: 'A loop inside a loop is always O(n²).',
      one: function (c) { return 'That is one knock on each floor. Every floor has ' + c + ' doors.'; }, sq: 'Follow the code. How many times does the inner loop turn on each floor?',
      why: function (c) { return 'The inner loop always turns ' + c + ' times, however many floors there are: ' + c + ' × n = ' + c + 'n. Big O drops the ' + c + '.'; } },
    nested: { lines: function () { return ['for a in dishes:', '    for b in dishes:', '        compare(a, b)']; }, what: 'compare', unit: 'comparisons', of: 'n dishes', big: 'O(n²)',
      say: function () { return 'For every dish on a sheet of n dishes, the code walks the whole sheet again.'; }, sizes: [8, 10, 12, 20, 30],
      yes: 'For each of the n dishes the inner loop turns n times, so it is O(n²).', no: 'Each loop is O(n), so the two together are O(n).',
      why: 'The inner loop turns n times for each of the n dishes, so the steps are multiplied: n × n = n².' }
  };
  kind('B2.4.1', {
    id: 'joined', q: 5, land: 2, form: 'Can or not?', tag: 'how two loops are joined', keeps: 'what is counted: one step for each comparison or knock',
    list: (function () {
      var out = [], flats = [4, 6, 8, 10, 16, 20];
      ['after', 'outer', 'fixed', 'nested'].forEach(function (shape) { JOINED[shape].sizes.forEach(function (n, i) { out.push([shape, i % 2 === 0, n, flats[i % flats.length]]); }); });
      return out;
    })(),
    make: function (r, c) {
      var J = JOINED[c[0]], right = c[1], n = c[2], k = J.c || c[3], sq = c[0] === 'nested';
      var say = function (x) { return typeof x === 'function' ? x(k) : x; };
      var steps = sq ? n * n : k * n, forms = sq ? ['n^2', 'n*n', 'nxn', 'n**2'] : [k + 'n', k + '*n', 'n*' + k, k + 'xn', 'nx' + k].concat(k === 2 ? ['n+n'] : k === 3 ? ['n+n+n'] : []);
      var lines = J.lines(k);
      return {
        spec: { lines: lines, n: n, what: J.what, claim: right ? J.big : (sq ? 'O(n)' : 'O(n²)') },
        stem: [P(J.say(k)), LINES(lines)],
        parts: [part('Count the ' + J.unit, [[num('for n = ' + n, steps, sq
          ? [[2 * n, 'For each of the ' + n + ' dishes the inner loop turns ' + n + ' times. Multiply.'], [n * (n - 1) / 2, 'This inner loop starts at the first dish every time, so every dish meets every dish.'], [n * (n - 1), 'A dish is also compared with itself here.']]
          : [[n * n, say(J.sq)], [n, say(J.one)], [n + k, 'You added ' + k + ' and ' + n + '. Which of them says how often the other is repeated?']])]]),
          part('For any n', [[text(J.unit + ' for ' + J.of, forms, sq ? [['2n', 'For each of the n dishes the inner loop turns n times.'], ['n', 'That is one walk of the sheet. How many walks does the code make?']]
            : [['n^2', say(J.sq)], ['n*n', say(J.sq)], ['n', say(J.one)], ['n+' + k, 'You added. Which of the two says how often the other is repeated?']], sq ? 'n²' : k + 'n'),
            pick('its Big O', BIGO, J.big, sq ? [['O(n)', 'Look at your count for ' + J.of + '. What happens to it when n doubles?']] : [['O(n²)', 'Look at your count for ' + J.of + '. What happens to it when n doubles?'], ['O(1)', 'The steps grow when n grows.']])]]),
          part('A neighbour says: "' + (right ? J.yes : J.no) + '"', [[pick('can or not?', ['can', 'cannot'], right ? 'can' : 'cannot', [[right ? 'cannot' : 'can', 'Look at your own count in part (b). What happens to it when n doubles?']])]], { why: (right ? 'Can. ' : 'Cannot. ') + say(J.why) })]
      };
    }
  });
});
