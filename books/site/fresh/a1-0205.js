/* The fresh questions of unit A1.2.5, Building logic diagrams. Only the page of this unit loads this script: see "Fresh questions" in site/README.md.
   This unit prints no code. tools/fresh/a1_0205.py answers each question again with code/logic_model.py, the model that the unit's pages were made from. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, seq = K.seq, P = K.P, TABLE = K.TABLE, range = K.range, sum = K.sum;
  K.listings('A1.2.5', {}, {});

  // ---------- expressions: 'A', 0, 1, ['NOT', x], ['AND', x, y], ['OR', x, y] and the other gates with two inputs ----------
  function NOT(x) { return ['NOT', x]; }
  function AND(x, y) { return ['AND', x, y]; }
  function OR(x, y) { return ['OR', x, y]; }
  function gate(k, v) { var all = v.every(Boolean) ? 1 : 0, any = v.some(Boolean) ? 1 : 0, odd = sum(v) % 2; return { NOT: 1 - v[0], AND: all, OR: any, NAND: 1 - all, NOR: 1 - any, XOR: odd, XNOR: 1 - odd }[k]; }
  function value(x, env) { return Array.isArray(x) ? gate(x[0], x.slice(1).map(function (p) { return value(p, env); })) : typeof x === 'string' ? env[x] : x; }
  function bits(no, n) { return range(0, n).map(function (i) { return Math.floor(no / Math.pow(2, n - 1 - i)) % 2; }); }
  function rowsOf(vars) { return range(0, Math.pow(2, vars.length)).map(function (no) { return bits(no, vars.length); }); }
  function envOf(vars, row) { var env = {}; row.forEach(function (b, i) { env[vars.charAt(i)] = b; }); return env; }
  function column(x, vars) { return rowsOf(vars).map(function (r) { return value(x, envOf(vars, r)); }); }
  function inside(x) { return Array.isArray(x) && x[0] !== 'NOT' ? '(' + words(x) + ')' : words(x); }
  function words(x) { return !Array.isArray(x) ? String(x) : x[0] === 'NOT' ? 'NOT ' + (Array.isArray(x[1]) ? '(' + words(x[1]) + ')' : x[1]) : x.slice(1).map(inside).join(' ' + x[0] + ' '); }
  function turned(list) { return list.map(function (x) { return 1 - x; }); }
  function an(k) { return (/^[AOX]/.test(k) ? 'an ' : 'a ') + k; }
  function ands(list) { return list.length < 2 ? list.join('') : list.slice(0, -1).join(', ') + ' and ' + list[list.length - 1]; }
  function until(f) { var tries = 0, x; do { x = f(); tries += 1; if (tries > 60000) throw new Error('no question after 60,000 tries'); } while (!x); return x; }

  // ---------- circuits: { 1: ['AND', 'A', 'B'], 2: ['NOT', 'C'], 3: ['OR', '1', '2'] }, and a wire that is stuck ----------
  function run(g, env, stuck) { var w = {}, k; for (k in env) w[k] = env[k]; Object.keys(g).forEach(function (n) { w[n] = stuck && n in stuck ? stuck[n] : gate(g[n][0], g[n].slice(1).map(function (s) { return w[s]; })); }); return w; }
  function treeOf(g, wire) { return g[wire] ? [g[wire][0]].concat(g[wire].slice(1).map(function (w) { return treeOf(g, w); })) : wire; }
  function CIRCUIT(ins, g, out, more) { var c = { p: 'circuit', 'in': ins, g: g, out: out, named: true }, k; for (k in more) c[k] = more[k]; return c; }
  function GATES(items) { return { t: 'gates', items: items }; }
  function TRUTH(vars, heads, cols) { return GATES([{ p: 'truth', 'in': vars.split(''), cols: heads, rows: rowsOf(vars).map(function (r, i) { return r.concat(cols.map(function (c) { return c[i]; })); }) }]); }
  // the circuits of three gates with the inner wires X (gate 1) and Y (gate 2), in three shapes
  var CHAINS = [], FOUR = ['AND', 'OR', 'NAND', 'NOR'];
  FOUR.forEach(function (k) { FOUR.forEach(function (m) {
    CHAINS.push({ 1: [k, 'A', 'B'], 2: ['NOT', 'C'], 3: [m, '1', '2'] });
    CHAINS.push({ 1: ['NOT', 'A'], 2: [k, '1', 'B'], 3: [m, '2', 'C'] });
    ['AND', 'OR'].forEach(function (last) { if (k !== m) CHAINS.push({ 1: [k, 'A', 'B'], 2: [m, 'B', 'C'], 3: [last, '1', '2'] }); });
  }); });

  // ---------- blanks ----------
  function bitRow(label, list, wrong) { var f = seq(label, list, wrong); f.bits = true; return f; }   // typed with spaces or without
  function code(label, list, wrong) { return K.words(label, [list.join('')], wrong.map(function (w) { return [w[0].join(''), w[1]]; }), list.join('')); }   // a few bits, written as one code
  // a typed rule. wrong: [[expression, hint], ...]. Any rule that gives the same table is right. most: with so many gates at most. only: these kinds of gate
  function rule(label, x, vars, wrong, most, only) {
    var seen = [column(x, vars).join('')], t = [];
    (wrong || []).forEach(function (w) { var c = column(w[0], vars).join(''); if (seen.indexOf(c) < 0) { seen.push(c); t.push([words(w[0]), w[1]]); } });
    var f = K.text(label, [words(x)], t, words(x));
    f.bool = { vars: vars }; if (most != null) f.bool.most = most; if (only) f.bool.only = only;
    f.w = 'wide';
    return f;
  }
  var YES = ['yes', 'no'];

  // ---------- question 1: marbles that tip one flap at a time ----------
  // With one flap stuck, the other two can still change Q in 30 of the 60. The first marble changes Q in 30, and the second in 30
  kind('A1.2.5', {
    id: 'marble', q: 1, land: 1, form: 'Trace', tag: 'one flag at a time', keeps: 'the gates and their wires', list: range(0, 60),
    make: function (r, item) {
      var can = item % 2 === 0, turns = [Math.floor(item / 2) % 2, item < 56 ? Math.floor(item / 4) % 2 : Math.floor(item / 2) % 2], it = until(function () {
        var g = CHAINS[(item * 7 + r.int(0, CHAINS.length - 1)) % CHAINS.length], row = bits(r.int(0, 7), 3), two = r.shuffle([0, 1, 2]).slice(0, 2), rows = [row.slice()];
        two.forEach(function (i) { row = row.slice(); row[i] = 1 - row[i]; rows.push(row); });
        var w = rows.map(function (x) { return run(g, envOf('ABC', x)); }), at = r.int(0, 2), v = r.int(0, 1);
        var left = rowsOf('ABC').filter(function (x) { return x[at] === v; }).map(function (x) { return run(g, envOf('ABC', x))[3]; });
        if ([0, 1].some(function (i) { return (w[i][3] !== w[i + 1][3] ? 1 : 0) !== turns[i]; }) || (sum(left) > 0 && sum(left) < 4) !== can) return null;
        return { g: g, rows: rows, two: two, w: w.map(function (x) { return [x[1], x[2], x[3]]; }), at: at, v: v, left: left };
      });
      var flaps = it.two.map(function (i) { return 'ABC'.charAt(i); }), stuck = 'ABC'.charAt(it.at), others = 'ABC'.replace(stuck, '').split(''), start = it.rows[0], NAMES = ['after the first marble', 'after the second marble'];
      function state(i) {
        var now = it.w[i + 1], was = it.w[i], Name = NAMES[i].charAt(0).toUpperCase() + NAMES[i].slice(1) + ': ';
        return code(NAMES[i], now, [[was, Name + 'that is how it was before. Flap ' + flaps[i] + ' sends a ' + it.rows[i + 1][it.two[i]] + ' now.'], [[now[0], now[1], 1 - now[2]], Name + 'X and Y are right. What does the last gate make of them?'],
          [[now[0], 1 - now[1], now[2]], Name + 'look at Y again. Which wires lead into its gate?'], [[1 - now[0], now[1], now[2]], Name + 'look at X again. Which wires lead into its gate?'], [turned(now), Name + 'every value is turned round.']]);
      }
      return {
        spec: { g: it.g, start: start, marbles: flaps, stuck: [stuck, it.v] },
        stem: [P('A marble run has three flaps, A, B and C. A flap sends a 1 while it leans to the right, and a 0 while it leans to the left. Every marble that hits a flap tips it over to the other side. A small circuit takes the three bits, and a bell rings while Q is 1. This is how it starts:'),
          GATES([CIRCUIT(['A', 'B', 'C'], it.g, { Q: '3' }, { names: { 1: 'X', 2: 'Y' }, values: { A: start[0], B: start[1], C: start[2], 1: it.w[0][0], 2: it.w[0][1], Q: it.w[0][2] } })])],
        parts: [
          part('The first marble hits flap ' + flaps[0] + '. Later a second one hits flap ' + flaps[1] + '. Write the values of X, Y and Q as one code, in this order and without commas.', [[state(0)], [state(1)]],
            { show: [TABLE(['', 'A', 'B', 'C', 'X', 'Y', 'Q'], ['at the start', 'after marble 1', 'after marble 2'].map(function (n, i) { return [n].concat(it.rows[i], it.w[i]).map(String); }))] }),
          part('In the end flap ' + stuck + ' is stuck, and it sends a ' + it.v + ' all the time. Marbles can still tip ' + ands(others) + '.', [[pick('can they still change Q?', YES, can ? 'yes' : 'no', [[can ? 'no' : 'yes', 'Put ' + stuck + ' = ' + it.v + ' into the circuit. Then try the four cases of ' + ands(others) + '.']])]],
            { why: can ? 'With ' + stuck + ' = ' + it.v + ', Q is 1 in ' + sum(it.left) + ' of the four cases of ' + ands(others) + '.' : 'With ' + stuck + ' = ' + it.v + ', Q is ' + it.left[0] + ' in all four cases of ' + ands(others) + '.' })
        ]
      };
    }
  });

  // ---------- question 2: a dot that lies in the crease of an old plan ----------
  // The reading that is asked about takes no gate in 20 of the 60, one gate in 20, and two gates in 20. It is reading 1 in 30
  var SIX = ['AND', 'OR', 'NAND', 'NOR', 'XOR', 'XNOR'], NEEDS = [[], [], []], PAIRS = ['AB', 'PR', 'ST', 'KL', 'MN', 'UV'];
  function needs(col) {   // the fewest gates for a column of two inputs, if every kind may be used
    if (['A', 'B'].some(function (v) { return K.sameList(column(v, 'AB'), col); })) return 0;
    return [NOT('A'), NOT('B')].concat(SIX.map(function (k) { return [k, 'A', 'B']; })).some(function (x) { return K.sameList(column(x, 'AB'), col); }) ? 1 : 2;
  }
  SIX.forEach(function (k) { SIX.forEach(function (m) {
    var cols = ['A', 'B'].map(function (v) { return column([m, [k, 'A', 'B'], v], 'AB'); });
    if (K.sameList(cols[0], cols[1]) || cols.some(function (c) { return sum(c) === 0 || sum(c) === 4; })) return;
    [0, 1].forEach(function (which) { NEEDS[needs(cols[which])].push([k, m, which]); });
  }); });
  NEEDS = NEEDS.map(function (list) { return [0, 1].map(function (w) { return list.filter(function (x) { return x[2] === w; }); }); });
  var AS_ONE = [['A', 'a plain wire from the first input'], ['B', 'a plain wire from the second input'], [NOT('A'), ''], [NOT('B'), '']].concat(SIX.map(function (k) { return [[k, 'A', 'B'], '']; }));
  kind('A1.2.5', {
    id: 'crease', q: 2, land: 1, form: 'Compare', tag: 'one dot', keeps: 'the inputs and the gates', list: range(0, 60),
    make: function (r, item) {
      var want = item % 3, which = Math.floor(item / 3) % 2, no = Math.floor(item / 6), all = NEEDS[want][which], x = all[no % all.length], v = PAIRS[(no + want + Math.floor(no / all.length)) % 6], k = x[0], m = x[1], I = v.split('');
      var trees = I.map(function (l) { return [m, [k, I[0], I[1]], l]; }), cols = trees.map(function (t) { return column(t, v); }), row = 1 + (item + no) % 2, clock = Math.floor(item / 2 + no / 2) % 2, heard = cols[clock][row];
      var place = (want + no + which) % 3, TESTS = (place === 0 ? [row, 0, 3] : place === 1 ? [0, row, 3] : [3, 0, row]).map(function (i) { return v + ' = ' + ['00', '01', '10', '11'][i]; }), settles = TESTS[place];
      var short = AS_ONE.filter(function (s) { return K.sameList(column(s[0], 'AB'), cols[which]); })[0], name = 'reading ' + (which + 1);
      var say = short && (Array.isArray(short[0]) ? short[0].map(function (p) { return p === 'A' ? I[0] : p === 'B' ? I[1] : p; }) : I['AB'.indexOf(short[0])]);
      function circuit(i) { return CIRCUIT(I, { 1: [k, I[0], I[1]], 2: [m, '1', I[i]] }, { Q: '2' }, { cap: 'Reading ' + (i + 1) }); }
      function reading(i) {
        var Name = 'Reading ' + (i + 1) + ': ';
        return [rule('reading ' + (i + 1) + ': Q', trees[i], v, [[trees[1 - i], Name + 'that is the other reading. On which line does its dot sit?'], [[k, I[0], I[1]], Name + 'that is only the first gate. What does the second one do with it?'], [[m, I[0], I[1]], Name + 'that is only the second gate. What comes in from the first one?'], [[k, [m, I[0], I[1]], I[i]], Name + 'which gate comes first, and which one last?']]),
          bitRow('reading ' + (i + 1) + ': its four outputs', cols[i], [[cols[1 - i], Name + 'these are the outputs of the other reading.'], [column([k, I[0], I[1]], v), Name + 'that is what the first gate gives.'], [turned(cols[i]), Name + 'every output is turned round.']])];
      }
      return {
        spec: { inputs: v, readings: [0, 1].map(function (i) { return { 1: [k, I[0], I[1]], 2: [m, '1', I[i]] }; }), tests: TESTS, heard: heard, ask: which + 1 },
        stem: [P('The plan for the bell of an old tower clock was folded up for many years. It has two inputs, ' + ands(I) + ', two gates and one dot, and this dot lies right in the crease. So the plan can be read in two ways:'), GATES([circuit(0), circuit(1)])],
        parts: [
          part('For each reading, write the rule as it is drawn. Then write Q for ' + I.join('') + ' = 00, 01, 10 and 11, in this order.', [reading(0), reading(1)], { show: [TRUTH(v, ['reading 1', 'reading 2'], cols)] }),
          part('The clock still works, and one test can settle which reading is right. In this test its Q is ' + heard + '.', [[
            pick('the test', TESTS, settles, TESTS.map(function (t) { return [t, 'The test: what does each reading give for this pair of inputs?']; })),
            pick('the clock is built like', ['reading 1', 'reading 2'], 'reading ' + (clock + 1), [['reading ' + (2 - clock), 'The clock: what does each reading give in the test that you chose?']])]],
            { why: 'With ' + I[0] + ' = ' + I[1] + ' both lines carry the same bit, so the dot makes no difference. With ' + settles + ', reading 1 gives ' + cols[0][row] + ' and reading 2 gives ' + cols[1][row] + '.' }),
          part('Somebody wants to build ' + name + ' with as few gates as possible. All seven kinds of gate may be used.', [[num('gates that it really needs', want, [[2, 'Gates: that is how many the plan has. Compare its outputs with those of a single gate, and with the two inputs.'], [1, want === 0 ? 'Gates: compare its outputs with the columns of the two inputs.' : 'Gates: is there one gate with these four outputs?'], [0, 'Gates: are its outputs the same as one of the two inputs?']])]],
            { why: want === 2 ? 'None of the seven gates has the outputs `' + cols[which].join('') + '`, and they are not those of an input either.' : 'In every row Q is the same as `' + words(say) + '`. ' + (want === 1 ? 'So one gate is enough.' : 'So a plain wire does the job.') })
        ]
      };
    }
  });

  // ---------- question 3: a wire that is stuck, and a test that may not notice ----------
  // The test says "stuck" in 20 of the 60, "not stuck" in 20, and nothing in 20. X is stuck at 0 in 30, and Y in 30
  kind('A1.2.5', {
    id: 'bench', q: 3, land: 2, form: 'Sabo', bug: true, tag: 'one player', keeps: 'three inputs, three gates', list: range(0, 60),
    make: function (r, item) {
      var way = item % 3, sx = Math.floor(item / 3) % 2, sy = Math.floor(item / 6) % 2, it = until(function () {
        var g = CHAINS[(item * 11 + r.int(0, CHAINS.length - 1)) % CHAINS.length], rows = rowsOf('ABC');
        function out(stuck) { return rows.map(function (x) { return run(g, envOf('ABC', x), stuck)[3]; }); }
        var good = out(), x = out({ 1: sx }), y = out({ 2: sy }), nx = x.filter(function (b, i) { return b !== good[i]; }).length, ny = y.filter(function (b, i) { return b !== good[i]; }).length;
        if (!nx || !ny || (item % 2 ? nx : ny) < 2 || K.sameList(x, y) || sum(good) < 1 || sum(good) > 7) return null;
        var fit = range(0, 8).filter(function (i) { return (x[i] !== good[i]) === (way < 2); });
        return fit.length ? { g: g, good: good, x: x, y: y, nx: nx, ny: ny, test: r.pick(fit) } : null;
      });
      var seen = way === 0 ? it.x[it.test] : it.good[it.test], WAYS = ['X is stuck', 'X is not stuck', 'it cannot tell'], row = bits(it.test, 3);
      function faulty(name, at, col, n, other) {
        var N = name + ' stuck at ' + at;
        return [bitRow('Q with ' + N, col, [[it.good, N + ': that is a good chip. Does the fault never show?'], [other, N + ': that is the other fault.'], [turned(col), N + ': every output is turned round.']]),
          num('rows that show this fault', n, [[8 - n, N + ': in so many rows nobody would notice anything.'], [sum(col), N + ': that is the number of 1s. In how many rows does Q differ from a good chip?'], [8, N + ': does the fault show in every row?']])];
      }
      return {
        spec: { g: it.g, x: sx, y: sy, test: row, out: seen },
        stem: [P('A maker of chips tests every chip on a bench before it is sold. In a bad chip one of the inner wires is stuck. It always carries the same bit, whatever the gate in front of it says. This is the circuit in each chip:'),
          GATES([CIRCUIT(['A', 'B', 'C'], it.g, { Q: '3' }, { names: { 1: 'X', 2: 'Y' } })])],
        parts: [
          part('Write Q for the eight rows from ABC = 000 to 111, in this order.', [[bitRow('Q of a good chip', it.good, [[turned(it.good), 'A good chip: every output is turned round.'], [it.x, 'A good chip: that is a chip with X stuck at ' + sx + '.'], [it.y, 'A good chip: that is a chip with Y stuck at ' + sy + '.']])],
            faulty('X', sx, it.x, it.nx, it.y), faulty('Y', sy, it.y, it.ny, it.x)], { show: [TRUTH('ABC', ['good', 'X stuck', 'Y stuck'], [it.good, it.x, it.y])] }),
          part('Another chip gets one test only, ABC = ' + row.join('') + ', and its Q is ' + seen + '. Y works. So either X is stuck at ' + sx + ', or the chip is good.', [[pick('what does the test say?', WAYS, WAYS[way], WAYS.map(function (w) { return [w, 'In this row, what does a good chip give, and what does a chip with X stuck at ' + sx + ' give?']; }))]],
            { why: way === 2 ? 'In this row both chips give ' + seen + ', so the test passes either way.' : 'In this row a good chip gives ' + it.good[it.test] + ', and a chip with X stuck at ' + sx + ' gives ' + it.x[it.test] + '.' })
        ]
      };
    }
  });

  // ---------- question 4: one more gate, and the wire that it goes into ----------
  // Each of the five wires is the answer of 36 of the 180 blanks. In 30 of the 60 a button lets something go, and in 30 a switch keeps a bell quiet
  var PLACES = ['A', 'B', 'X', 'C', 'Q'];
  var GO = [   // [what goes, what it does, the three conditions, what the new button is]
    ['A lift in the floor of a theatre stage', 'the lift goes up', ['the trapdoor is open', 'nobody stands next to it', 'the music plays'], 'the stage manager'],
    ['The winch of a cable ferry', 'the winch turns', ['the ramp is up', 'the rope is tight', 'the river is free'], 'the captain'],
    ['The blade of a stone saw', 'the blade runs', ['the hood is shut', 'the water is on', 'the stone is held fast'], 'the repair team']];
  var BELL = [
    ['The bell of a hen house', 'the bell rings', ['the water is low', 'the food is low', 'the gate is open'], 'the farmer'],
    ['The horn of a lock keeper', 'the horn sounds', ['a boat waits', 'the water is high', 'a chain is broken'], 'the lock keeper'],
    ['The buzzer of a night nurse', 'the buzzer sounds', ['a bed calls', 'a door is open', 'a drip is empty'], 'the nurse']];
  var TRIPLES = [];
  range(0, 5).forEach(function (a) { range(a + 1, 5).forEach(function (b) { range(b + 1, 5).forEach(function (c) { TRIPLES.push([a, b, c]); }); }); });
  kind('A1.2.5', {
    id: 'newgate', q: 4, land: 2, form: 'Zhng it', tag: 'the place', keeps: 'the two gates and their inputs', list: range(0, 60),
    make: function (r, item) {
      var go = item % 2 === 0, d = (go ? GO : BELL)[Math.floor(item / 2) % 3], three = r.shuffle(TRIPLES[Math.floor(item / 6)]), rest = range(0, 5).filter(function (i) { return three.indexOf(i) < 0 && i !== 4; }), last = rest[Math.floor(item / 2) % rest.length];
      var old = go ? 'AND' : 'OR', add = go ? 'OR' : 'AND', say = d[2], held = go ? 1 : 0, who = go ? 'While it is pressed' : 'While it says QUIET', join = go ? ' and ' : ' or ', verb = d[1];
      var LEFT = [['B', 'C'], ['A', 'C'], ['C'], ['A', 'B'], []];   // the inputs that still have a say when the new gate stands in A, B, X, C or Q
      function still(i) { return LEFT[i].length ? verb + ' if ' + LEFT[i].map(function (l) { return say['ABC'.indexOf(l)]; }).join(join) + ', and nothing else matters' : go ? verb + ', and nothing else matters' : verb.replace(/rings|sounds/, function (w) { return 'never ' + w; }); }
      function tree(i) { return LEFT[i].length > 1 ? [old].concat(LEFT[i]) : LEFT[i].length ? LEFT[i][0] : held; }
      var g = { 1: [old, 'A', 'B'], 2: [old, '1', 'C'] }, N = ['first', 'second', 'third'];
      return {
        spec: { what: d[0], old: old, add: add, held: held, wishes: three.map(function (i) { return LEFT[i]; }), then: PLACES[last] },
        stem: [P(d[0] + ' has this circuit. A is 1 if ' + say[0] + ', B if ' + say[1] + ', and C if ' + say[2] + '. While Q is 1, ' + verb + '.'), GATES([CIRCUIT(['A', 'B', 'C'], g, { Q: '2' }, { names: { 1: 'X' } })]),
          P(go ? 'Now ' + d[3] + ' gets a button. It sends M = 1 while it is pressed, and M = 0 at all other times. One more gate, an OR, takes M and one of the wires A, B, X, C and Q, and its output goes on in place of that wire.'
            : 'Now ' + d[3] + ' gets a switch. It sends M = 0 while it says QUIET, and M = 1 at all other times. One more gate, an AND, takes M and one of the wires A, B, X, C and Q, and its output goes on in place of that wire.')],
        parts: [
          part(who + ', this should happen. Into which wire does the new gate go for each of the three wishes?', three.map(function (i, n) {
            return { f: [pick('the ' + N[n] + ' wish: ' + still(i), PLACES, PLACES[i], PLACES.map(function (p) { return [p, 'The ' + N[n] + ' wish: put the new gate into the wire ' + p + '. Which inputs can still change Q?']; }))] };
          }), { show: [TABLE(['the new gate in', go ? 'Q while M is 1' : 'Q while M is 0'], PLACES.map(function (p, i) { return [p, '`' + words(tree(i)) + '`']; }))] }),
          part('In another plan the new gate goes into the wire ' + PLACES[last] + '. Write the rule that is left while M is ' + held + ', with the inputs that still have a say.', [[rule('Q', tree(last), 'ABC', range(0, 4).filter(function (i) { return i !== last; }).map(function (i) { return [tree(i), 'Q: that is the new gate in another wire. What does the wire ' + PLACES[last] + ' carry now?']; }).concat([[[old, [old, 'A', 'B'], 'C'], 'Q: that is the old rule. What does the wire ' + PLACES[last] + ' carry now?'], [held, 'Q: do all three inputs lose their say?'], [1 - held, 'Q: what does ' + an(add) + ' with a ' + held + ' at one input give?']]), LEFT[last].length - 1)]],
            { why: 'An ' + add + ' with a ' + held + ' at one input gives ' + held + '. So the wire ' + PLACES[last] + ' always carries a ' + held + ', and `Q = ' + words(tree(last)) + '`.' })
        ]
      };
    }
  });

  // ---------- question 5: two codes of n bits, compared in a chain or in pairs ----------
  // Codes of 8, 16, 32, 64, 128 and 256 bits stand in 10 of the 60 each
  kind('A1.2.5', {
    id: 'vault', q: 5, land: 2, form: 'Why like that?', tag: 'from the game to the machine', keeps: 'the rule, the number of gates', list: range(0, 60),
    make: function (r, item) {
      var steps = 3 + item % 6, n = Math.pow(2, steps), ps = [8, 9, 11, 12, 14, 15, 18, 20, 22, 25][Math.floor(item / 6)], A = 'The chain: ', B = 'In pairs: ';
      return {
        spec: { bits: n, ps: ps },
        stem: [P('The lock of a vault opens if the code on a card is the same as the code in its memory. Each code has ' + n + ' bits. For every pair of bits, one XNOR gate gives a 1 if the two are equal, and all the XNORs work at the same time.'),
          P('Then AND gates with two inputs make one result out of the ' + n + ' results. Plan 1 joins them in a chain: the first two, then one more with each gate. Plan 2 joins them in pairs, then the pairs in pairs, and so on. Each gate takes ' + ps + ' picoseconds (ps).')],
        parts: [
          part('The longest path from a card to the lock, with the XNOR at its start', [
            { f: [num('plan 1: gates on the path', n, [[n - 1, A + 'these are the ANDs. What stands in front of them?'], [2 * n - 1, A + 'that is the number of all the gates. How many wait for each other?'], [steps + 1, A + 'that is plan 2.'], [n + 1, A + 'the first AND takes two results.'], [n / 2, A + 'each AND after the first takes in only one more result.']]), num('plan 1: the result is ready after', n * ps, [[(n - 1) * ps, A + 'the time of the XNOR counts as well.'], [ps, A + 'that is one gate.'], [(steps + 1) * ps, A + 'that is the time of plan 2.'], [(2 * n - 1) * ps, A + 'not every gate waits for all the others.']], { u: 'ps' })], why: 'Plan 1: 1 + ' + (n - 1) + ' = ' + n + ' gates, and ' + n + ' × ' + ps + ' = ' + K.nf(n * ps) + ' ps.' },
            { f: [num('plan 2: gates on the path', steps + 1, [[steps, B + 'these are the ANDs. What stands in front of them?'], [n, B + 'that is plan 1.'], [n / 2, B + 'that is the number of gates in the first step of the pairs.'], [n / 2 + 1, B + 'how many steps are there until one result is left?'], [2 * n - 1, B + 'that is the number of all the gates. How many wait for each other?'], [steps + 2, B + 'count the halvings until one result is left, and then the XNOR.']]), num('plan 2: the result is ready after', (steps + 1) * ps, [[steps * ps, B + 'the time of the XNOR counts as well.'], [ps, B + 'that is one gate.'], [n * ps, B + 'that is the time of plan 1.']], { u: 'ps' })], why: 'Plan 2: ' + n + ' results are halved ' + steps + ' times until one is left. 1 + ' + steps + ' = ' + (steps + 1) + ' gates, and ' + (steps + 1) + ' × ' + ps + ' = ' + K.nf((steps + 1) * ps) + ' ps.' }]),
          part('Next year both codes will have ' + 2 * n + ' bits. How many gates longer does the longest path get?', [[num('plan 1', n, [[2 * n, 'Plan 1: that is the whole path of next year.'], [1, 'Plan 1: how many more results are there to join, one by one?'], [n - 1, 'Plan 1: how many more results are there to join, one by one?']]), num('plan 2', 1, [[2, 'Plan 2: how many more steps does it take to halve ' + 2 * n + ' results?'], [n, 'Plan 2: how many more steps does it take to halve ' + 2 * n + ' results?'], [steps + 2, 'Plan 2: that is the whole path of next year.']])]],
            { why: 'Twice the bits are ' + n + ' more results for the chain. In pairs, one more halving is enough. Both plans have the same number of gates.' })
        ]
      };
    }
  });

  // ---------- question 6: a rule with two NOTs, drawn, and then drawn with fewer gates ----------
  // Each of the four rules stands in 15 of the 60. The last gate is an AND in 30, and the lamp is on now in 30
  var HATCHES = [   // [the machine and its two things, one of them, more, the condition that stands alone]
    ['An airlock has two hatches', 'hatch', 'hatches', 'the pumps are off'], ['A horse box has two ramps', 'ramp', 'ramps', 'the brake is on'], ['A bread oven has two doors', 'door', 'doors', 'the fire is out'],
    ['A level crossing has two barriers', 'barrier', 'barriers', 'the bell is ringing'], ['A recording studio has two doors', 'door', 'doors', 'the microphones are on'], ['A darkroom for photos has two curtains', 'curtain', 'curtains', 'the red light is on'],
    ['A grain silo has two lids', 'lid', 'lids', 'the fan is running'], ['A hovercraft has two ramps', 'ramp', 'ramps', 'the engine is off'], ['A camper van has two roof windows', 'window', 'windows', 'the engine is running'],
    ['A submarine has two valves', 'valve', 'valves', 'the pump is running'], ['An ice rink has two doors', 'door', 'doors', 'the ice machine is out'], ['A lighthouse has two shutters', 'shutter', 'shutters', 'the lamp is turning'],
    ['A clean room has two doors', 'door', 'doors', 'the air filter is on'], ['A butterfly house has two doors', 'door', 'doors', 'the air curtain is on'], ['A car transporter has two ramps', 'ramp', 'ramps', 'the chains are tight']];
  kind('A1.2.5', {
    id: 'hatches', q: 6, land: 3, form: 'Translate', tag: 'the device', keeps: 'the last gate comes first', list: range(0, 60),
    make: function (r, item) {
      var h = HATCHES[item % 15], turnNo = Math.floor(item / 15), way = (item % 15 + turnNo) % 4, and = way < 2, both = way % 2 === 0, last = and ? 'AND' : 'OR', inner = both ? 'AND' : 'OR', turn = both ? 'OR' : 'AND', two = both ? 'NOR' : 'NAND', lit = (Math.floor((item % 15 + turnNo) / 4) + turnNo) % 2;
      var x = [last, 'K', [inner, NOT('V'), NOT('W')]], short = [last, 'K', NOT([turn, 'V', 'W'])], least = [last, 'K', [two, 'V', 'W']], col = column(x, 'KVW'), fit = range(0, 8).filter(function (i) { return col[i] === lit; }), now = bits(r.pick(fit), 3);
      var shut = both ? 'both ' + h[2] + ' are shut' : 'at least one of the ' + h[2] + ' is shut', BASIC = ['NOT', 'AND', 'OR'];
      var wrong = [[[last, 'K', [inner, 'V', 'W']], 'V and W are 1 while the ' + h[2] + ' are open. The rule speaks of ' + h[2] + ' that are shut.'], [[last, 'K', [turn, NOT('V'), NOT('W')]], 'do both ' + h[2] + ' have to be shut, or is one enough?'], [[and ? 'OR' : 'AND', 'K', [inner, NOT('V'), NOT('W')]], 'which word joins K with the rest?'],
        [[inner, NOT('V'), NOT('W')], 'K has a say too.'], [[last, 'K', [turn, 'V', 'W']], 'turn the last bracket round.'], ['K', 'the ' + h[2] + ' have a say too.']];
      function told(name) { return wrong.map(function (w) { return [w[0], name + w[1]]; }); }
      return {
        spec: { machine: h[0], join: and ? 'and' : 'or', shut: both ? 'both' : 'at least one', now: now },
        stem: [P(h[0] + '. V is 1 while the first ' + h[1] + ' is open, and W is 1 while the second one is open. K is 1 while ' + h[3] + '.'), P('A green lamp is on if ' + h[3] + (and ? ' and ' : ', or if ') + shut + '.')],
        parts: [
          part('Draw the diagram on paper, with NOT, AND and OR gates. Draw the last gate first.', [[pick('the gate at the right end', BASIC, last, [['NOT', 'The right end: which word joins the two conditions of the lamp?'], [and ? 'OR' : 'AND', 'The right end: which word joins the two conditions of the lamp?']])], [rule('the rule of your drawing: Q', x, 'KVW', told('Your drawing: '), null, BASIC)]],
            { show: [GATES([CIRCUIT(['K', 'V', 'W'], { 1: ['NOT', 'V'], 2: ['NOT', 'W'], 3: [inner, '1', '2'], 4: [last, 'K', '3'] }, { Q: '4' })])] }),
          part('Right now K = ' + now[0] + ', V = ' + now[1] + ' and W = ' + now[2] + '.', [[pick('the green lamp is', ['on', 'off'], lit ? 'on' : 'off', [[lit ? 'off' : 'on', 'Put the three values into your diagram, and work from left to right.']])]],
            { why: 'The first ' + h[1] + ' is ' + (now[1] ? 'open' : 'shut') + ', the second one is ' + (now[2] ? 'open' : 'shut') + ', and K is ' + now[0] + '.' }),
          part('The same lamp with fewer gates', [[rule('with three gates at most, only NOT, AND and OR: Q', short, 'KVW', told('Three gates: '), 3, BASIC)], [rule('with two gates of any kind: Q', least, 'KVW', told('Two gates: '), 2)]],
            { show: [GATES([CIRCUIT(['K', 'V', 'W'], { 1: [turn, 'V', 'W'], 2: ['NOT', '1'], 3: [last, 'K', '2'] }, { Q: '3' }, { cap: 'Three gates' }), CIRCUIT(['K', 'V', 'W'], { 1: [two, 'V', 'W'], 2: [last, 'K', '1'] }, { Q: '2' }, { cap: 'Two gates' })])],
              why: '`' + words([inner, NOT('V'), NOT('W')]) + '` is `' + words(NOT([turn, 'V', 'W'])) + '`. That is a law of De Morgan, and ' + an(two) + ' does it in one gate.' })
        ]
      };
    }
  });

  // ---------- question 7: an old machine with its plan inside the lid ----------
  // The red lamp depends on one of the two things in 30 of the 60, and on both in 30. Each of the two things is the one that decides alone in 30
  var LIDS = [   // [the machine, [letter, what a 1 says, what a 0 says], the same for the second thing]
    ['An old slide projector', ['P', 'a slide is in place', 'no slide is in place'], ['H', 'the bulb is hot', 'the bulb is cold']], ['An old waffle iron', ['L', 'the lid is shut', 'the lid is open'], ['H', 'the plates are hot', 'the plates are cold']],
    ['An old record player', ['T', 'the record turns', 'the record stands still'], ['N', 'the needle is down', 'the needle is up']], ['An old egg cooker', ['C', 'the cover is on', 'the cover is off'], ['W', 'the water is hot', 'the water is cold']],
    ['An old ice-cream maker', ['B', 'the bowl is full', 'the bowl is empty'], ['F', 'the bowl is frozen', 'the bowl is not frozen']]];
  kind('A1.2.5', {
    id: 'lid', q: 7, land: 3, form: 'Gostan', tag: 'the direction', keeps: 'three inputs, two outputs', list: range(0, 60),
    make: function (r, item) {
      var no = item % 16, d = LIDS[(item + Math.floor(item / 16)) % 5], a = d[1], b = d[2], vars = 'S' + a[0] + b[0], p = Math.floor(no / 4) % 2, t = Math.floor(no / 8), by = Math.floor(no / 2) % 2, first = no % 2 === 0;
      // one lamp is on for one pair of the two things (p, t). The other one follows one thing alone: the first thing (by 0) at 1 - p, or the second one (by 1) at 1 - t
      function lit(l, v) { return v ? l : NOT(l); }
      function phrase(x) { return x.map(function (v, i) { return v === null ? '' : (i ? b : a)[v ? 1 : 2]; }).filter(Boolean).join(' and '); }
      function full(x) { var s = phrase(x); return x[0] === null || x[1] === null ? s + ', and the other thing does not matter' : s; }
      var pair = [p, t], alone = by === 0 ? [1 - p, null] : [null, 1 - t], silent = by === 0 ? [p, 1 - t] : [1 - p, t], red = first ? pair : alone, green = first ? alone : pair;
      function tree(x) { var l = x.map(function (v, i) { return v === null ? null : lit((i ? b : a)[0], v); }).filter(function (y) { return y !== null; }); return AND('S', l.length > 1 ? AND(l[0], l[1]) : l[0]); }
      function options(x) {   // four sentences: the right one, one or two things turned round, and one thing more or less
        var n = x[0] === null ? 1 : x[1] === null ? 0 : 2, o = n === 2 ? [x, [x[0], 1 - x[1]], [1 - x[0], x[1]], [x[0], null]] : n === 0 ? [x, [1 - x[0], null], [null, t], [x[0], t]] : [x, [null, 1 - x[1]], [p, null], [p, x[1]]];
        var rest = r.shuffle(o.slice(1));
        rest.splice((item + Math.floor(item / 4) + (x === red ? 0 : 1 + item % 3)) % 4, 0, o[0]);
        return rest;
      }
      function lamp(name, x) { var o = options(x), N = 'The ' + name + ' lamp: '; return [pick('the ' + name + ' lamp is on if the machine is switched on and', o.map(full), full(x), o.map(function (y) { return [full(y), N + 'follow its wire back from the right. Which letters does it meet, and where is there a NOT?']; }))]; }
      var g = {}, nots = {}, count = 0;
      function add(list) { count += 1; g[count] = list; return String(count); }
      function wire(i, v) { var l = (i ? b : a)[0]; if (v) return l; if (!nots[l]) nots[l] = add(['NOT', l]); return nots[l]; }
      function build(x) { var s = x.map(function (v, i) { return v === null ? null : wire(i, v); }).filter(Boolean); return add(['AND', 'S', s.length > 1 ? add(['AND', s[0], s[1]]) : s[0]]); }
      var out = { R: build(red), G: build(green) }, row = [1].concat(silent), more = range(0, 8).filter(function (i) { var e = bits(i, 3); return e[0] && ((green[0] === null || green[0] === e[1]) && (green[1] === null || green[1] === e[2]) || (e[1] === silent[0] && e[2] === silent[1])); });
      var wide = first ? AND('S', NOT(AND(lit(a[0], p), lit(b[0], t)))) : AND('S', by === 0 ? lit(a[0], p) : lit(b[0], t)), col = column(wide, vars);
      if (!K.sameList(range(0, 8).filter(function (i) { return col[i]; }), more)) throw new Error('the new rule is not the old one with one more row');
      return {
        spec: { vars: vars, g: g, out: out, says: [a, b] },
        stem: [P(d[0] + ' comes without its manual. Only this plan is left, inside the lid. S is 1 while the machine is switched on, ' + a[0] + ' is 1 while ' + a[1] + ', and ' + b[0] + ' is 1 while ' + b[1] + '. R is a red lamp, and G is a green one.'), GATES([CIRCUIT(vars.split(''), g, out)])],
        parts: [
          part('Put the plan back into words.', [lamp('red', red), lamp('green', green)]),
          part('In one row of the truth table the machine is switched on, and both lamps stay dark. Write its three inputs as one code, without commas.', [[code('its inputs ' + vars.split('').join(', '), row, [[[0].concat(silent), 'The row: the machine is switched on in it.'], [[1].concat(red.map(function (v) { return v === null ? 1 : v; })), 'The row: the red lamp may be on there. Try it in the plan.'], [[1].concat(pair), 'The row: try it in the plan. Is there a lamp that is on?'], [[1, 1 - silent[0], 1 - silent[1]], 'The row: try it in the plan. Is there a lamp that is on?']])]], { show: [TRUTH(vars, ['R', 'G'], [column(tree(red), vars), column(tree(green), vars)])] }),
          part('The green lamp should be on in this row as well, and otherwise stay as it is. Write its new rule with the letters ' + ands(vars.split('')) + '.', [[rule('the new rule: G', wide, vars, [[tree(green), 'The new rule: that is the old one. Put the dark row into it.'], [tree(red), 'The new rule: that is the red lamp.'], [NOT(tree(red)), 'The new rule: now the green lamp is on while the machine is switched off.'], ['S', 'The new rule: now both lamps can be on at once.'], [tree(silent), 'The new rule: that is the new row alone. What about the old ones?']])]],
            { why: '`G = ' + words(wide) + '` is on in all its old rows and in the dark one. `G = S AND NOT R` says the same.' })
        ]
      };
    }
  });
});
