/* The fresh questions of unit A1.2.3, Logic gates. Only the page of this unit loads this script: see "Fresh questions" in site/README.md.
   This unit prints no code. tools/fresh/a1_0203.py answers each question again with code/logic_model.py, the model that the unit's pages were made from. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, seq = K.seq, P = K.P, TABLE = K.TABLE, range = K.range, sum = K.sum;
  K.listings('A1.2.3', {}, {});

  // ---------- gates ----------
  var GATES = ['AND', 'OR', 'NAND', 'NOR', 'XOR', 'XNOR'], ROWS = [[0, 0], [0, 1], [1, 0], [1, 1]];
  function gate(k, a, b) { var x = { AND: a & b, OR: a | b, XOR: a ^ b }[k.replace('NAND', 'AND').replace('XNOR', 'XOR').replace('NOR', 'OR')]; return /^(NAND|NOR|XNOR)$/.test(k) ? 1 - x : x; }   // eslint-disable-line no-bitwise
  function column(k) { return ROWS.map(function (r) { return gate(k, r[0], r[1]); }); }
  function named(col) { return GATES.filter(function (k) { return K.sameList(column(k), col); })[0]; }
  function bitRow(label, list, wrong) { var f = seq(label, list, wrong); f.bits = true; return f; }   // typed with spaces or without
  function until(f) { var tries = 0, x; do { x = f(); tries += 1; if (tries > 60000) throw new Error('no question after 60,000 tries'); } while (!x); return x; }
  function TRUTH(ins, heads, cols) { return { t: 'gates', items: [{ p: 'truth', 'in': ins, cols: heads, rows: ROWS.map(function (r, i) { return r.concat(cols.map(function (c) { return c[i]; })); }) }] }; }
  function test(ins, row) { return ins[0] + ' = ' + row[0] + ', ' + ins[1] + ' = ' + row[1]; }
  var PAIRS = [['A', 'B'], ['S', 'T'], ['P', 'R'], ['X', 'Y'], ['C', 'D'], ['E', 'F'], ['K', 'L'], ['M', 'N']];

  // ---------- question 1: two kinds of gate, and the tests that tell them apart ----------
  // The test names the first kind in 20 of the 60, the second in 20, and in 20 it fits both
  var ALIKE = [], APART = [];   // [the two kinds, the row of the test]
  GATES.forEach(function (k) { GATES.forEach(function (m) { if (k !== m) range(0, 4).forEach(function (at) { (column(k)[at] === column(m)[at] ? ALIKE : APART).push([[k, m], at]); }); }); });
  kind('A1.2.3', {
    id: 'twins', q: 1, land: 1, form: 'Compare', tag: 'the bib', keeps: 'two inputs, one output', list: range(0, 60),
    make: function (r, item) {
      var want = item % 3, no = Math.floor(item / 3), x = want === 2 ? ALIKE[no * 7 % ALIKE.length] : APART[no * 11 % APART.length], a = column(x[0][0]), b = column(x[0][1]);
      var it = { two: x[0], at: x[1], a: a, b: b, v: want === 1 ? b[x[1]] : a[x[1]] };
      var CHIPS = ['the ' + it.two[0], 'the ' + it.two[1], 'either one'], apart = it.a.filter(function (x, i) { return x !== it.b[i]; }).length;
      return {
        spec: { two: it.two, test: ROWS[it.at], out: it.v },
        stem: [P('Two chips lie in a drawer, and their print has rubbed off. Each of them holds one gate. One is ' + (/^[AOX]/.test(it.two[0]) ? 'an ' : 'a ') + it.two[0] + ', and the other is ' + (/^[AOX]/.test(it.two[1]) ? 'an ' : 'a ') + it.two[1] + '.'),
          { t: 'gates', items: it.two.map(function (k) { return { p: 'gate', kind: k, ins: ['A', 'B'], out: 'Q', named: true }; }) }],
        parts: [
          part('What each gate gives for the inputs 00, 01, 10 and 11, in this order', [[
            bitRow(it.two[0], it.a, [[it.b, it.two[0] + ': that is the other gate.'], [it.a.map(function (x) { return 1 - x; }), it.two[0] + ': every output is turned round. Does its shape have a small circle at the end?']]),
            bitRow(it.two[1], it.b, [[it.a, it.two[1] + ': that is the other gate.'], [it.b.map(function (x) { return 1 - x; }), it.two[1] + ': every output is turned round. Does its shape have a small circle at the end?']])]],
            { show: [TRUTH(['A', 'B'], it.two, [it.a, it.b])] }),
          part('A test puts one pair of inputs on both chips and compares what comes out. There are four different tests.', [[num('tests that tell the two chips apart', apart, [[4 - apart, 'The tests: that is how many give the same output for both.'], [it.a.filter(function (x) { return x; }).length, 'The tests: put the two rows of outputs one under the other. Where do they differ?']])]],
            { why: 'A test tells them apart if the two outputs differ.' }),
          part('You take one of the two chips and try ' + test(['A', 'B'], ROWS[it.at]) + '. Out comes ' + (it.v ? 'a 1' : 'a 0') + '.', [[pick('this chip is', CHIPS, CHIPS[want], CHIPS.map(function (x) { return [x, 'For this test, what does each of the two gates give?']; }))]],
            { why: want === 2 ? 'Here both gates give ' + it.v + ', so the test says nothing.' : 'Here the ' + it.two[0] + ' gives ' + it.a[it.at] + ', and the ' + it.two[1] + ' gives ' + it.b[it.at] + '.' })
        ]
      };
    }
  });

  // ---------- question 2: a NOT in front of a gate, and not behind it ----------
  // The circuit acts like AND, OR, NAND and NOR in 6 of the 60 each, like XOR and XNOR in 9 each, and like none of the six in 18
  var MOVED = [];
  [[['AND', 'OR', 'NAND', 'NOR'], [2], 6], [['XOR', 'XNOR'], [2], 3], [['XOR', 'XNOR'], [0, 1], 3]].forEach(function (x) {
    x[0].forEach(function (k) { x[1].forEach(function (place) { range(0, x[2]).forEach(function (i) { MOVED.push([k, place, PAIRS[i]]); }); }); });
  });
  range(0, 18).forEach(function (i) { MOVED.push([GATES[i % 4], Math.floor(i / 4) % 2, PAIRS[Math.floor(i / 8)]]); });
  kind('A1.2.3', {
    id: 'moved', q: 2, land: 1, form: 'Sabo', bug: true, tag: 'the place of the NOT', keeps: 'the gate and its two inputs', list: MOVED,
    make: function (r, item) {
      var k = item[0], place = item[1], ins = item[2], plan = column(k).map(function (x) { return 1 - x; });
      var built = ROWS.map(function (x) { return gate(k, place === 1 ? x[0] : 1 - x[0], place === 0 ? x[1] : 1 - x[1]); }), like = named(built) || 'none', KINDS = GATES.concat(['none']);
      var g = {}, lines = ins.slice(), n = 0;
      [0, 1].forEach(function (i) { if (place === 2 || place === i) { n += 1; g[n] = ['NOT', ins[i]]; lines[i] = String(n); } });
      g[n + 1] = [k, lines[0], lines[1]];
      var circuit = { p: 'circuit', 'in': ins, g: g, out: { Q: String(n + 1) }, named: true }, wrong = built.filter(function (x, i) { return x !== plan[i]; }).length;
      return {
        spec: { gate: k, circuit: { 'in': ins, g: g, out: { Q: String(n + 1) } } },
        stem: [P('The plan for a small circuit says: first ' + (/^[AOX]/.test(k) ? 'an ' : 'a ') + k + ', and then a NOT. Somebody builds it on a breadboard, and puts ' + (place === 2 ? 'a NOT on each of the two inputs' : 'the NOT on the input ' + ins[place]) + ' instead.'), { t: 'gates', items: [circuit] }],
        parts: [
          part('Outputs for the inputs 00, 01, 10 and 11, in this order', [
            { f: [bitRow('by the plan', plan, [[column(k), 'By the plan: the NOT at the end turns every output round.'], [built, 'By the plan: that is the circuit as it was built.']])], why: 'By the plan: `' + plan.join('') + '`.' },
            { f: [bitRow('as it was built', built, [[plan, 'As it was built: that is the plan. Where is the NOT now?'], [column(k), 'As it was built: turn ' + (place === 2 ? 'both inputs' : 'the input ' + ins[place]) + ' round before the gate.'], [built.map(function (x) { return 1 - x; }), 'As it was built: is there still a NOT at the end?']])], why: 'As it was built: `' + built.join('') + '`.' }],
            { show: [TRUTH(ins, ['plan', 'built'], [plan, built])] }),
          part('The circuit as it was built', [[
            num('inputs for which it is wrong, of the four', wrong, [[4 - wrong, 'Wrong inputs: that is how often it is right.'], [sum(built), 'Wrong inputs: compare the two rows place by place.']]),
            pick('of the six kinds of gate, it acts like', KINDS, like, KINDS.map(function (x) { return [x, x === 'none' ? 'Compare the four outputs of the circuit with each of the six.' : 'Compare all four outputs of the circuit with this gate.']; }))]],
            { why: like === 'none' ? 'The circuit treats its two inputs in different ways. None of the six gates does that.' : wrong === 0 ? 'For this gate it makes no difference if one input is turned round, or the output.' : 'All four outputs are those of ' + (/^[AOX]/.test(like) ? 'an ' : 'a ') + like + '.' })
        ]
      };
    }
  });

  // ---------- question 3: from the outputs back to the gate ----------
  // What to do next is one certain test in 24 of the 60 (00 in 12, 11 in 12). In 12 either test will do, in 12 neither does alone, and in 12 the gate is clear
  var KNOWN = [[], [], [], [], []];   // for each way to go on: [two rows that were tested, their outputs]
  [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]].forEach(function (two) {
    [[0, 0], [0, 1], [1, 0], [1, 1]].forEach(function (out) {
      var fit = fitting(two, out), rest = [0, 1, 2, 3].filter(function (i) { return two.indexOf(i) < 0; });
      if (!fit.length) return;
      var settle = rest.filter(function (i) { return fit.length === 2 && column(fit[0])[i] !== column(fit[1])[i]; });
      KNOWN[fit.length === 1 ? 4 : settle.length === 2 ? 2 : !settle.length ? 3 : settle[0] === 0 ? 0 : 1].push([two, out]);
    });
  });
  function fitting(rows, out) { return GATES.filter(function (k) { return rows.every(function (at, i) { return column(k)[at] === out[i]; }); }); }
  kind('A1.2.3', {
    id: 'chip', q: 3, land: 2, form: 'Gostan', tag: 'the direction', keeps: 'two inputs, six kinds of gate', list: range(0, 60),
    make: function (r, item) {
      var way = item % 5, no = Math.floor(item / 5), x = KNOWN[way][no % KNOWN[way].length], turn = Math.floor(no / KNOWN[way].length) % 2, ins = PAIRS[(no + Math.floor(no / 8)) % 8];
      var rows = turn ? x[0].slice().reverse() : x[0], out = turn ? x[1].slice().reverse() : x[1], fit = fitting(rows, out), rest = [0, 1, 2, 3].filter(function (i) { return rows.indexOf(i) < 0; });
      var NEXT = [test(ins, ROWS[rest[0]]), test(ins, ROWS[rest[1]]), 'either of these two', 'neither of them alone', 'none, it is clear now'], right = way < 2 ? test(ins, ROWS[way === 0 ? 0 : 3]) : NEXT[way];
      var f = seq('the kinds that still fit', fit, [[fitting([rows[0]], [out[0]]), 'The kinds: that is after the first test only.'], [fitting([rows[1]], [out[1]]), 'The kinds: what does the first test say about them?']].concat(fit.length > 1 ? fit.map(function (k) { return [fit.filter(function (y) { return y !== k; }), 'The kinds: these fit, but not only these.']; }) : []));
      f.set = true;
      return {
        spec: { inputs: ins, tests: rows.map(function (at, i) { return [ROWS[at][0], ROWS[at][1], out[i]]; }) },
        stem: [P('The print on a chip has rubbed off. It holds one gate with the inputs ' + ins.join(' and ') + ', and it is one of these six: ' + GATES.join(', ') + '. Two tests have been made so far.'), TABLE([ins[0], ins[1], 'output'], rows.map(function (at, i) { return [String(ROWS[at][0]), String(ROWS[at][1]), String(out[i])]; }))],
        parts: [
          part('Which of the six can it still be? Write all of them, in any order.', [[f]], { why: 'Every kind that stays gives ' + (out[0] === out[1] ? out[0] + ' in both tests.' : 'the same outputs as the chip in both tests.') }),
          part('The next test should settle which one it is, whatever comes out.', [[pick('the test for that is', NEXT, right, NEXT.map(function (y) { return [y, 'What does each kind that still fits give for the inputs that have not been tried?']; }))]],
            { show: [TABLE([ins.join(', ')].concat(fit), rest.map(function (i) { return [ROWS[i].join(', ')].concat(fit.map(function (k) { return String(column(k)[i]); })); }))],
              why: way === 4 ? 'Only one kind is left.' : way === 2 ? 'The two kinds differ in both tests that are left.' : way === 3 ? 'Each of the tests that are left sets one kind apart, but not the other two.' : 'Only this test gives a different output for each of them.' })
        ]
      };
    }
  });

  // ---------- two things that are alike, and sentences about them ----------
  // each thing: [the first sentence, one, more, the letters, what a 1 says (of one, of more), the opposite (of one, of more), the verb for "or neither ..." (of a 1, of the opposite)]
  var THINGS = [
    ['A museum has two night guards, and each of them wears a sensor.', 'guard', 'guards', 'GH', ['is on a round', 'are on a round'], ['is at the desk', 'are at the desk'], 'is', 'is'],
    ['A canal has two sluices, and there is a sensor at each of them.', 'sluice', 'sluices', 'ST', ['is open', 'are open'], ['is shut', 'are shut'], 'is', 'is'],
    ['Two dentists share a waiting room, and there is a sensor in each of their chairs.', 'dentist', 'dentists', 'DE', ['has a patient', 'have a patient'], ['is free', 'are free'], 'has', 'is'],
    ['Two penguins of a zoo wear a small transmitter each.', 'penguin', 'penguins', 'PR', ['is in the water', 'are in the water'], ['is on land', 'are on land'], 'is', 'is'],
    ['An airport has two runways, and a sensor watches each of them.', 'runway', 'runways', 'KL', ['is in use', 'are in use'], ['is free', 'are free'], 'is', 'is'],
    ['Two printing presses stand in a hall, and a sensor watches each of them.', 'press', 'presses', 'MN', ['is running', 'are running'], ['stands still', 'stand still'], 'is', 'does']];
  function says(x, state, how) {   // how many of the two are in this state
    var s = x[4 + state], verb = x[6 + state];
    return { both: 'both ' + x[2] + ' ' + s[1], some: 'at least one ' + x[1] + ' ' + s[0], one: 'exactly one ' + x[1] + ' ' + s[0], none: 'no ' + x[1] + ' ' + s[0], most: 'at most one ' + x[1] + ' ' + s[0],
      same: 'both ' + x[2] + ' ' + s[1] + ', or neither ' + verb }[how];
  }
  var HOW = { AND: ['both', 'none'], OR: ['some', 'most'], NAND: ['most', 'some'], NOR: ['none', 'both'], XOR: ['one', 'one'], XNOR: ['same', 'same'] };   // the words for each gate, by the state that they speak of
  function gateOf(state, how) { return GATES.filter(function (k) { return HOW[k][state] === how; })[0]; }

  // ---------- question 4: from a sentence to a rule with one gate ----------
  // Each of the six gates is the answer of 20 of the 120 blanks, 10 times in words about the 1s and 10 times in words about the 0s
  kind('A1.2.3', {
    id: 'rule', q: 4, land: 2, form: 'Translate', tag: 'the notation', keeps: 'two inputs, one gate', list: range(0, 60),
    make: function (r, item) {
      var x = THINGS[Math.floor(item / 10) % 6], first = item % 6, second = (first + 1 + Math.floor(item / 6) % 5) % 6, s1 = Math.floor(item / 6) % 2, s2 = Math.floor(item / 12) % 2 ? s1 : 1 - s1, v = x[3].split('');
      var lamps = [['green', GATES[first], s1], ['red', GATES[second], s2]], ones = x[4][0], zeros = x[5][0];
      function rule(l) {
        var k = l[1], how = HOW[k][l[2]], name = 'The ' + l[0] + ' lamp: ', right = v[0] + ' ' + k + ' ' + v[1], seen = [column(k).join('')], t = [];
        function trap(g, say) { var c = g && column(g).join(''); if (!c || seen.indexOf(c) >= 0) return; seen.push(c); t.push([v[0] + ' ' + g + ' ' + v[1], name + say]); }
        trap(gateOf(1 - l[2], how), 'a 1 means that ' + 'the ' + x[1] + ' ' + ones + '. Does the sentence speak of that, or of the opposite?');
        if (how === 'some' || how === 'one') trap({ some: 'XOR', one: 'OR' }[how], 'what does the sentence say about the case that ' + v.join(' and ') + ' are alike?');
        if (how === 'none' || how === 'most') trap(l[2] ? { none: 'OR', most: 'AND' }[how] : { none: 'NAND', most: 'NOR' }[how], 'what does the sentence say about the case that ' + v.join(' and ') + ' differ?');
        if (how === 'same') { trap('AND', 'the sentence names two cases. Test each of them.'); trap('NOR', 'the sentence names two cases. Test each of them.'); trap('XOR', 'is it on while ' + v.join(' and ') + ' are alike, or while they differ?'); }
        if (how === 'both') trap(l[2] ? 'NAND' : 'OR', 'what does the sentence say about the case that ' + v.join(' and ') + ' differ?');
        var f = K.text('the ' + l[0] + ' lamp', [right], t, right);
        f.bool = { vars: x[3], most: 1 }; f.w = 'wide';
        return f;
      }
      return {
        spec: { inputs: x[3], ones: ones, lamps: lamps.map(function (l) { return [l[0], x[4 + l[2]][0], HOW[l[1]][l[2]]]; }) },
        stem: [P(x[0] + ' ' + v[0] + ' is 1 while the first ' + x[1] + ' ' + ones + ', and ' + v[1] + ' is 1 while the second one ' + ones + '. At all other times they are 0.'),
          P('A green lamp is on while ' + says(x, s1, HOW[GATES[first]][s1]) + '. A red lamp is on while ' + says(x, s2, HOW[GATES[second]][s2]) + '.')],
        parts: [part('Write the rule of each lamp with one gate of two inputs, such as `' + v[0] + ' AND ' + v[1] + '`. All six kinds of gate may be used.', lamps.map(function (l) { return [rule(l)]; }),
          { show: [TRUTH(v, ['green', 'red'], lamps.map(function (l) { return column(l[1]); }))], why: 'A 1 in the table means that the lamp is on. A 0 at an input means that ' + 'the ' + x[1] + ' ' + zeros + '.' })]
      };
    }
  });

  // ---------- question 5: a gate that follows at once, and a phone that asks now and then ----------
  // Each of the six gates stands in 10 of the 60. The phone is wrong at 1, 2, 3 or 4 of the 8 moments, in 15 of the 60 each
  kind('A1.2.3', {
    id: 'tick', q: 5, land: 2, form: 'Trace', tag: 'from the game to the machine', keeps: 'one rule, two inputs', list: range(0, 60),
    make: function (r, item) {
      var k = GATES[item % 6], want = 1 + (Math.floor(item / 6) + 2 * (item % 2)) % 4, it = until(function () {
        var a = range(0, 8).map(function () { return r.int(0, 1); }), b = range(0, 8).map(function () { return r.int(0, 1); }), asks = [0].concat(r.sample(range(1, 8), 2).sort(function (x, y) { return x - y; }));
        var out = a.map(function (x, i) { return gate(k, x, b[i]); }), on, phone = out.map(function (x, i) { if (asks.indexOf(i) >= 0) on = x; return on; });
        return sum(a) > 2 && sum(a) < 7 && sum(b) > 2 && sum(b) < 7 && sum(out) > 1 && sum(out) < 7 && out.filter(function (x, i) { return x !== phone[i]; }).length === want ? { a: a, b: b, asks: asks, out: out, phone: phone } : null;
      });
      return {
        spec: { gate: k, a: it.a, b: it.b, asks: it.asks.map(function (i) { return i + 1; }) },
        stem: [P('Two sensors on the awning of a caf\u00e9 send A and B to ' + (/^[AOX]/.test(k) ? 'an ' : 'a ') + k + ' gate, and its output moves the awning at once. The phone of the owner shows this output too. But the phone asks for it only now and then, and until it asks again it shows the last answer.'),
          TABLE(['moment', 'A', 'B', 'the phone'], it.a.map(function (x, i) { return [String(i + 1), String(x), String(it.b[i]), it.asks.indexOf(i) >= 0 ? 'asks' : '']; }))],
        parts: [
          part('From moment 1 to moment 8', [
            { f: [bitRow('the output of the gate', it.out, [[it.phone, 'The gate: that is the phone. Does a gate wait until somebody asks?'], [it.out.map(function (x) { return 1 - x; }), 'The gate: every output is turned round.']])] },
            { f: [bitRow('what the phone shows', it.phone, [[it.out, 'The phone: that is the gate. At which moments does the phone ask?'], [it.out.map(function (x, i) { return it.asks.indexOf(i) >= 0 ? x : 0; }), 'The phone: what does it show while it does not ask?']])] }],
            { show: [TABLE(['moment', 'gate', 'phone'], it.out.map(function (x, i) { return [String(i + 1), String(x), String(it.phone[i])]; }))] }),
          part('While the phone does not ask, the inputs can change.', [[num('moments at which the phone is wrong', want, [[it.asks.length, 'Moments: that is how often the phone asks.'], [8 - want, 'Moments: that is how often the phone is right.'], [5, 'Moments: does the output change every time when nobody asks?']])]],
            { why: 'A gate has no clock. It follows its inputs all the time.' })
        ]
      };
    }
  });

  // ---------- question 6: what a 1 means, and what a broken wire says ----------
  // The maker to trust is the first one in 30 of the 60, and the second one in 30. The rule lets a machine start in 30, and sounds an alarm in 30
  var MACHINES = [['A bread slicer', 'cover', 'covers'], ['A paper cutter', 'guard', 'guards'], ['A wood chipper', 'hood', 'hoods'], ['A dough roller', 'lid', 'lids'], ['A cable car', 'door', 'doors'], ['A glass oven', 'hatch', 'hatches']];
  kind('A1.2.3', {
    id: 'sense', q: 6, land: 3, form: 'Can or not?', tag: 'what a 1 means', keeps: 'one rule: everything is shut', list: range(0, 60),
    make: function (r, item) {
      var m = MACHINES[item % 6], turn = Math.floor(item / 6), start = turn % 2 === 0, reads = turn > 7 ? turn - 8 : Math.floor(turn / 2) % 2, safe = turn > 7 ? turn - 8 : Math.floor(turn / 4), broken = (item + turn + (turn > 7 ? 1 : 0)) % 2;
      var shut = safe === 0 ? [1 - reads, reads] : [reads, 1 - reads];   // what the sensor of a shut cover sends, for each maker: a broken wire should look like an open one
      function kindFor(s) { return start ? (s ? 'AND' : 'NOR') : (s ? 'NAND' : 'OR'); }
      function out(s) { var line = [0, 1].map(function (i) { return i === broken ? reads : s; }); return gate(kindFor(s), line[0], line[1]); }   // the broken one is open, the other is shut
      var MAKERS = ['the first maker', 'the second maker'], ab = ['A', 'B'];
      function gatePick(i) { var s = shut[i]; return pick('the gate for ' + MAKERS[i], GATES, kindFor(s), GATES.map(function (k) { return [k, 'The gate for ' + MAKERS[i] + ': what does it get when both ' + m[2] + ' are shut, and when one is open? What should Q be then?']; })); }
      return {
        spec: { machine: m[0], rule: start ? 'start' : 'alarm', shut: shut, broken: ab[broken], reads: reads },
        stem: [P(m[0] + ' has two ' + m[2] + ', A and B. ' + (start ? 'It may start only when both are shut, and Q = 1 lets it start.' : 'An alarm must sound as soon as one of them is open, or both are, and Q = 1 sounds the alarm.') + ' A sensor at each ' + m[1] + ' sends one bit to a gate. Two makers offer sensors.'),
          TABLE(['the sensors of', 'send for shut', 'send for open'], MAKERS.map(function (x, i) { return [x, String(shut[i]), String(1 - shut[i])]; }))],
        parts: [
          part('Each maker needs another gate for the same rule.', [[gatePick(0)], [gatePick(1)]], { why: 'Write down the four cases for each maker. The rule stays the same, but the same case arrives as other bits.' }),
          part('Later, the wire of ' + ab[broken] + ' breaks, and from then on the gate reads ' + reads + ' there. In fact ' + ab[broken] + ' is open, and ' + ab[1 - broken] + ' is shut.', [[
            num('Q with ' + MAKERS[0], out(shut[0]), [[1 - out(shut[0]), 'First maker: what does the gate read at this ' + m[1] + ', and what does that bit say with these sensors?']]),
            num('Q with ' + MAKERS[1], out(shut[1]), [[1 - out(shut[1]), 'Second maker: what does the gate read at this ' + m[1] + ', and what does that bit say with these sensors?']]),
            pick('so the better choice is', MAKERS, MAKERS[safe], [[MAKERS[1 - safe], start ? 'With which sensors does the machine start, although something is open?' : 'With which sensors does the alarm stay silent, although something is open?']])]],
            { why: 'With ' + MAKERS[safe] + ', the broken wire looks like an open ' + m[1] + '. With ' + MAKERS[1 - safe] + ' it looks like a shut one, and ' + (start ? 'the machine can start.' : 'nobody is warned.') })
        ]
      };
    }
  });

  // ---------- question 7: an output that runs back to an input ----------
  // First the OR and then the AND in 30 of the 60, so the crew wins. First the AND and then the OR in 30, so the passenger wins
  kind('A1.2.3', {
    id: 'call', q: 7, land: 3, form: 'Why like that?', tag: 'time', keeps: 'two buttons, and a lamp that remembers', list: range(0, 60),
    make: function (r, item) {
      var crew = item % 2 === 0, it = until(function () {
        var call = range(0, 8).map(function () { return r.bool(0.3) ? 1 : 0; }), off = range(0, 8).map(function () { return r.bool(0.3) ? 1 : 0; }), last = 0;
        var lamp = call.map(function (c, i) { last = crew ? (c || last) && !off[i] ? 1 : 0 : c || (last && !off[i]) ? 1 : 0; return last; });
        var clash = call.filter(function (c, i) { return c && off[i]; }).length, kept = lamp.filter(function (x, i) { return x && !call[i]; }).length;
        return !off[0] && sum(call) >= 2 && sum(off) >= 2 && clash === 1 && kept >= 2 && kept <= 5 && sum(lamp) < 8 ? { call: call, off: off, lamp: lamp, kept: kept } : null;
      });
      var WAYS = ['lit', 'dark'], n = it.off.map(function (x) { return 1 - x; }), alone = it.call.map(function (c, i) { return crew ? c && n[i] ? 1 : 0 : c; });
      return {
        spec: { first: crew ? 'OR' : 'AND', call: it.call, off: it.off },
        stem: [P('Over a seat in an aeroplane is a lamp. C is 1 while the passenger presses the call button. N is 0 while the crew press the button “off”, and 1 at all other times. Two gates work the lamp L, and the line of L runs back to one of their inputs.'),
          P(crew ? 'First an OR gate takes C and the old L. Then an AND gate takes its result and N, and gives the new L.' : 'First an AND gate takes the old L and N. Then an OR gate takes its result and C, and gives the new L.'),
          TABLE(['moment', 'C', 'N'], it.call.map(function (c, i) { return [String(i + 1), String(c), String(n[i])]; }))],
        parts: [
          part('Before moment 1 the lamp is dark, so L is 0.', [[bitRow('L from moment 1 to moment 8', it.lamp, [[it.call, 'The lamp: that is the call button. What does the line that runs back do?'], [alone, 'The lamp: the old L is an input too.'], [it.lamp.map(function (x) { return 1 - x; }), 'The lamp: every value is turned round.']])]],
            { show: [TABLE(['moment', 'old L', 'C', 'N', 'new L'], it.lamp.map(function (x, i) { return [String(i + 1), String(i ? it.lamp[i - 1] : 0), String(it.call[i]), String(n[i]), String(x)]; }))] }),
          part('What the line back does', [[
            num('moments at which the lamp is lit, and nobody presses the call button', it.kept, [[sum(it.lamp), 'Moments: these are all the moments with an L of 1.'], [sum(it.call), 'Moments: at these the call button is pressed.'], [8 - sum(it.lamp), 'Moments: these are the ones with an L of 0.']]),
            pick('if both buttons are pressed at once, the lamp is', WAYS, WAYS[crew ? 1 : 0], [[WAYS[crew ? 0 : 1], 'Both at once: which gate comes last, and what does it get then?']])]],
            { why: 'The old L comes back as an input, so the gates remember a call. The last gate decides when both buttons are pressed: ' + (crew ? 'an AND with a 0 at one input gives 0.' : 'an OR with a 1 at one input gives 1.') })
        ]
      };
    }
  });

  // ---------- question 8: a lamp with the wrong gate ----------
  // Every gate is the right one in 10 of the 60, and the one that was fitted by mistake in 10: each of the 30 pairs comes twice, in words about fans that run and about fans that stand still
  var FANS = ['', 'fan', 'fans', 'FG', ['runs', 'run'], ['stands still', 'stand still'], 'does', 'does'], CASES = ['neither fan runs', 'only G runs', 'only F runs', 'both fans run'];
  kind('A1.2.3', {
    id: 'fitted', q: 8, land: 4, form: 'Exam style', tag: 'gates, rules and task, all at once', keeps: 'two fans, one lamp, one gate', list: range(0, 60),
    make: function (r, item) {
      var want = GATES[item % 6], got = GATES[(item % 6 + 1 + Math.floor(item / 6) % 5) % 6], state = Math.floor(item / 30), a = column(want), b = column(got), wrong = [0, 1, 2, 3].filter(function (i) { return a[i] !== b[i]; });
      return {
        spec: { lamp: [FANS[4 + state][0], HOW[want][state]], wrong: wrong.map(function (i) { return CASES[i]; }) },
        stem: [P('Two fans, F and G, clear the air of a road tunnel. A fan sends a 1 while it runs, and a 0 while it stands still. A lamp on the panel is meant to be on while ' + says(FANS, state, HOW[want][state]) + '. One gate works the lamp.')],
        parts: [
          part('The gate that the lamp needs', [
            [bitRow('its outputs for FG = 00, 01, 10, 11', a, [[a.map(function (x) { return 1 - x; }), 'Its outputs: that is a lamp that is off when it should be on.'], [a.slice().reverse(), 'Its outputs: a 1 is a fan that runs, and a 0 is one that stands still.']])],
            [pick('the gate', GATES, want, GATES.map(function (k) { return [k, 'The gate: compare its four outputs with your row.']; }))]],
            { show: [TRUTH(['F', 'G'], ['lamp'], [a])] }),
          part('After a repair, the lamp is wrong while ' + told(wrong) + '. ' + (wrong.length === 4 ? 'So it is never right.' : 'In the other cases it is right.'), [
            [bitRow('the outputs of the new gate, in the same order', b, [[a, 'The new gate: that is the lamp as it should be.'], [b.map(function (x) { return 1 - x; }), 'The new gate: turn round only the cases in which the lamp is wrong.']])],
            [pick('the gate that was fitted by mistake', GATES, got, GATES.map(function (k) { return [k, 'The new gate: compare its four outputs with your row.']; }))]],
            { why: 'Turn round the output in each case in which the lamp is wrong. Then look for the gate with these four outputs.' })
        ]
      };
    }
  });
  function told(rows) { var a = rows.map(function (i) { return CASES[i]; }); return a.length > 1 ? a.slice(0, -1).join(', while ') + ' and while ' + a[a.length - 1] : a[0]; }
});
