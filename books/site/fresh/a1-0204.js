/* The fresh questions of unit A1.2.4, Truth tables and simplifying logic. Only the page of this unit loads this script: see "Fresh questions" in site/README.md.
   This unit prints no code. tools/fresh/a1_0204.py answers each question again with code/logic_model.py, the model that the unit's pages were made from. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, seq = K.seq, P = K.P, TABLE = K.TABLE, range = K.range, sum = K.sum;
  K.listings('A1.2.4', {}, {});

  // ---------- expressions: 'A', 0, 1, ['NOT', x], ['AND', x, y, ...], ['OR', x, y, ...] and the other gates with two inputs ----------
  function NOT(x) { return ['NOT', x]; }
  function AND(x, y) { return ['AND', x, y]; }
  function OR(x, y) { return ['OR', x, y]; }
  function value(x, env) {
    if (!Array.isArray(x)) return typeof x === 'string' ? env[x] : x;
    var v = x.slice(1).map(function (p) { return value(p, env); }), all = v.every(Boolean) ? 1 : 0, any = v.some(Boolean) ? 1 : 0, odd = sum(v) % 2;
    return { NOT: 1 - v[0], AND: all, OR: any, NAND: 1 - all, NOR: 1 - any, XOR: odd, XNOR: 1 - odd }[x[0]];
  }
  function bits(no, n) { return range(0, n).map(function (i) { return Math.floor(no / Math.pow(2, n - 1 - i)) % 2; }); }
  function number(list) { return list.reduce(function (x, b) { return 2 * x + b; }, 0); }
  function rowsOf(vars) { return range(0, Math.pow(2, vars.length)).map(function (no) { return bits(no, vars.length); }); }
  function column(x, vars) { return rowsOf(vars).map(function (r) { var env = {}; r.forEach(function (b, i) { env[vars.charAt(i)] = b; }); return value(x, env); }); }
  function gates(x) { return Array.isArray(x) ? (x[0] === 'NOT' ? 1 : x.length - 2) + sum(x.slice(1).map(gates)) : 0; }
  function inside(x) { return Array.isArray(x) ? '(' + full(x) + ')' : String(x); }
  function full(x) { return !Array.isArray(x) ? String(x) : x[0] === 'NOT' ? 'NOT ' + inside(x[1]) : x.slice(1).map(inside).join(' ' + x[0] + ' '); }   // with a bracket round every gate
  function words(x) {   // as it is printed: a NOT of one letter needs no bracket
    function part(p) { return Array.isArray(p) && !(p[0] === 'NOT' && !Array.isArray(p[1])) ? '(' + words(p) + ')' : words(p); }
    return !Array.isArray(x) ? String(x) : x[0] === 'NOT' ? 'NOT ' + (Array.isArray(x[1]) ? '(' + words(x[1]) + ')' : x[1]) : x.slice(1).map(part).join(' ' + x[0] + ' ');
  }
  function turned(list) { return list.map(function (x) { return 1 - x; }); }
  function flip(x) { return x === 'AND' ? 'OR' : x === 'OR' ? 'AND' : x; }
  function until(f) { var tries = 0, x; do { x = f(); tries += 1; if (tries > 60000) throw new Error('no question after 60,000 tries'); } while (!x); return x; }

  // ---------- blanks and pictures ----------
  function bitRow(label, list, wrong) { var f = seq(label, list, wrong); f.bits = true; return f; }   // a column of a truth table, typed with spaces or without
  function cellRow(label, list, wrong) { var f = bitRow(label, list, wrong); f.bits = 'cells'; return f; }   // a row of a map
  function code(label, list, wrong) { return K.words(label, [list.join('')], wrong.map(function (w) { return [w[0].join(''), w[1]]; }), list.join('')); }   // a few bits, written as one code
  // a typed rule. wrong: [[expression, hint], ...]. Any rule that gives the same table is right. most: with so many gates at most, and null for any number
  function rule(label, x, vars, most, wrong) {
    var seen = [column(x, vars).join('')], t = [];
    (wrong || []).forEach(function (w) { var c = column(w[0], vars).join(''); if (seen.indexOf(c) < 0) { seen.push(c); t.push([words(w[0]), w[1]]); } });
    var f = K.text(label, [words(x)], t, words(x));
    f.bool = most === null ? { vars: vars } : { vars: vars, most: most }; f.w = 'wide';
    return f;
  }
  var GRAY = ['00', '01', '11', '10'], COUNTED = ['00', '01', '10', '11'];
  function TRUTH(vars, heads, cols) { return { t: 'gates', items: [{ p: 'truth', 'in': vars.split(''), cols: heads, rows: rowsOf(vars).map(function (r, i) { return r.concat(cols.map(function (c) { return c[i]; })); }) }] }; }
  function MAP(vars, side, col, groups) {
    var rows = side === 1 ? ['0', '1'] : GRAY, cols = vars.length - side === 1 ? ['0', '1'] : GRAY;
    var m = { p: 'map', side: vars.slice(0, side).split(''), top: vars.slice(side).split(''), rows: rows, cols: cols, cells: rows.map(function (r) { return cols.map(function (c) { var no = parseInt(r + c, 2); return [no, col[no]]; }); }) };
    if (groups) m.groups = groups.map(function (g) { return { cells: g }; });
    return { t: 'gates', items: [m] };
  }
  function mapRow(col, label, n, order) { return order.map(function (c) { return col[parseInt(label + c, 2)]; }); }   // one row of a map, in the order of its labels
  function ands(list) { return list.length < 2 ? list.join('') : list.slice(0, -1).join(', ') + ' and ' + list[list.length - 1]; }
  function cases(vars, row) { return ands(vars.split('').map(function (v, i) { return v + ' = ' + row[i]; })); }

  // ---------- question 1: a message without brackets ----------
  // Without brackets the message is reading 1 in 20 of the 60, reading 2 in 20, and neither of the two in 20
  var NOTES = [   // [what to do, two things about the weather and their letters, one more case and its letter]
    ['Take the washing in', 'sunny', 'S', 'windy', 'W', 'rain is near', 'R'], ['Lay the tables on the terrace', 'cold', 'C', 'wet', 'W', 'a guest asks for it', 'G'],
    ['Put the cover on the boat', 'dry', 'D', 'bright', 'B', 'the crew go home', 'H'], ['Open the roof window', 'foggy', 'F', 'cold', 'C', 'somebody is frying fish', 'S'],
    ['Heat the pool', 'hot', 'H', 'late', 'L', 'a class is coming', 'C'], ['Close the shutters of the shop', 'warm', 'W', 'calm', 'C', 'the shop is empty', 'E']];
  function readings(order, a, b, c) {   // the five ways to put the brackets. The one that the rules of precedence give comes first
    function one(x, y) { return order === 0 ? AND(x, y) : OR(x, y); }
    function two(x, y) { return order === 0 ? OR(x, y) : AND(x, y); }
    var left = two(one(NOT(a), b), c), right = one(NOT(a), two(b, c));
    return (order === 0 ? [left, right] : [right, left]).concat([two(NOT(one(a, b)), c), NOT(two(one(a, b), c)), NOT(one(a, two(b, c)))]);
  }
  var HEARD = [[], [], []];   // [the order of the two gates, the two readings] for each answer
  range(0, 2).forEach(function (order) {
    range(1, 5).forEach(function (i) { HEARD[0].push([order, 0, i]); HEARD[1].push([order, i, 0]); range(1, 5).forEach(function (j) { if (i !== j) HEARD[2].push([order, i, j]); }); });
  });
  kind('A1.2.4', {
    id: 'bracket', q: 1, land: 1, form: 'Compare', tag: 'the place of one bracket', keeps: 'the same three inputs', list: range(0, 60),
    make: function (r, item) {
      var want = item % 3, no = Math.floor(item / 3), h = HEARD[want][no * 5 % HEARD[want].length], n = NOTES[(no + 2 * Math.floor(no / 8) + want) % 6], vars = n[2] + n[4] + n[6], all = readings(h[0], n[2], n[4], n[6]);
      var two = [all[h[1]], all[h[2]]], col = two.map(function (x) { return column(x, vars); }), differ = col[0].filter(function (x, i) { return x !== col[1][i]; }).length, plain = column(all[0], vars), gate = h[0] === 0 ? ['and', 'or'] : ['or', 'and'];
      var WAYS = ['reading 1', 'reading 2', 'neither one'];
      function strip(i) { var name = 'Reading ' + (i + 1) + ': '; return bitRow('reading ' + (i + 1), col[i], [[col[1 - i], name + 'that is the other reading.'], [turned(col[i]), name + 'every output is turned round. What does the NOT stand in front of?'], [plain, name + 'that is the message without any brackets.']]); }
      return {
        spec: { message: ['NOT', n[2], gate[0].toUpperCase(), n[4], gate[1].toUpperCase(), n[6]], readings: two.map(full), vars: vars },
        stem: [P('A message on a phone says: \u201c' + n[0] + ' if it is not ' + n[1] + ' ' + gate[0] + ' ' + n[3] + ' ' + gate[1] + ' ' + n[5] + '.\u201d It has no brackets, so people can read it in several ways. ' + n[2] + ' is 1 if it is ' + n[1] + ', ' + n[4] + ' is 1 if it is ' + n[3] + ', and ' + n[6] + ' is 1 if ' + n[5] + '.'),
          P('Reading 1: `' + full(two[0]) + '`'), P('Reading 2: `' + full(two[1]) + '`')],
        parts: [
          part('The eight outputs of each reading, from the row 000 to the row 111. The inputs stand in the order ' + vars.split('').join(', ') + '.', [[strip(0)], [strip(1)]], { show: [TRUTH(vars, ['1', '2'], col)] }),
          part('The two readings side by side', [
            [num('rows in which they differ', differ, [[8 - differ, 'Rows: that is how often the two agree.'], [sum(col[0]), 'Rows: compare the two lines place by place.'], [sum(col[1]), 'Rows: compare the two lines place by place.']])],
            [pick('by the rules of precedence, the message without brackets means', WAYS, WAYS[want], WAYS.map(function (w) { return [w, 'Which gate goes first if there are no brackets, which one second, and which one last?']; }))]],
            { why: 'NOT goes first, then AND, then OR. So the message means `' + full(all[0]) + '`.' })
        ]
      };
    }
  });

  // ---------- question 2: the rows in the order in which they come to mind ----------
  // The case that stands there twice has the right output 0 in 30 of the 60, and so has the missing one. Four, five and six buttons in 20 each.
  // From one row to the next, one bit changes in 20, two bits in 20, and three in 20
  function someRule(r, v) {   // a rule of two gates, and a NOT at one or two of its letters or at none
    var l = r.shuffle(v.split('')).map(function (x) { return r.bool(0.35) ? NOT(x) : x; }), k = r.pick(['AND', 'OR']);
    return [flip(k), [k, l[0], l[1]], l[2]];
  }
  kind('A1.2.4', {
    id: 'rows', q: 2, land: 1, form: 'Sabo', bug: true, tag: 'the order of the rows', keeps: 'a rule with three inputs', list: range(0, 60),
    make: function (r, item) {
      var outs = [item % 2, Math.floor(item / 2) % 2], n = 4 + Math.floor(item / 4) % 3, carry = 1 + (Math.floor(item / 12) + item) % 3, it = until(function () {
        var x = someRule(r, 'WBF'), col = column(x, 'WBF'), order = r.shuffle(range(0, 8)), twice = order[0], gone = order[1];
        if (col[twice] !== outs[0] || col[gone] !== outs[1]) return null;
        var rows = r.shuffle(range(0, 8).filter(function (i) { return i !== gone; }).map(function (i) { return [i, col[i]]; }).concat([[twice, 1 - col[twice]]]));
        var at = range(0, 8).filter(function (i) { return rows[i][0] === twice; });
        return at[1] - at[0] > 1 ? { x: x, rows: rows, twice: twice, gone: gone } : null;   // the two do not stand next to each other
      });
      var head = range(0, n - carry).map(function () { return r.int(0, 1); }), before = head.concat([0], range(0, carry - 1).map(function () { return 1; })).slice(0, n), after = bits(number(before) + 1, n);
      function inputs(i) { return bits(i, 3); }
      return {
        spec: { rule: words(it.x), vars: 'WBF', rows: it.rows.map(function (x) { return inputs(x[0]).concat([x[1]]); }), buttons: n, before: before },
        stem: [P('A toy owl has three buttons: W on its wing, B on its belly and F on its foot. A button sends a 1 while somebody presses it. The owl hoots while Q is 1, and the rule is `Q = ' + words(it.x) + '`. Somebody writes down the cases as they come to mind:'),
          TABLE(['W', 'B', 'F', 'Q'], it.rows.map(function (x) { return inputs(x[0]).concat([x[1]]).map(String); })),
          P('One case stands there twice, with two different outputs. One case is missing. The other rows are right.')],
        parts: [
          part('The case that stands there twice. Write its three inputs as one code, without commas.', [[code('its inputs W, B, F', inputs(it.twice), [[inputs(it.gone), 'Its inputs: is this case in the table at all?']]), num('its right output', outs[0], [[1 - outs[0], 'Its right output: put the three inputs into the rule.']])]]),
          part('The case that is missing, written in the same way', [[code('its inputs W, B, F', inputs(it.gone), [[inputs(it.twice), 'Its inputs: look for this case in the table.']]), num('its output', outs[1], [[1 - outs[1], 'Its output: put the three inputs into the rule.']])]],
            { show: [TRUTH('WBF', ['Q'], [column(it.x, 'WBF')])], why: 'Counted up in binary, no case is missing, and none stands there twice.' }),
          part('Another toy has ' + n + ' buttons. Its rows are counted up in binary.', [
            [num('rows of its truth table', Math.pow(2, n), [[2 * n, 'Rows: every button more doubles the number of rows.'], [n * n, 'Rows: every button more doubles the number of rows.'], [Math.pow(2, n) - 1, 'Rows: the row with 0s only counts as well.'], [Math.pow(2, n - 1), 'Rows: that is one button too few.'], [8, 'Rows: that is the owl with its three buttons.']])],
            [code('the row after ' + before.join(''), after, [[before.slice(0, -1).concat([1 - before[n - 1]]), 'The row after it: what happens to the next place when a 1 and a 1 are added?'], [bits((number(before) + 2) % Math.pow(2, n), n), 'The row after it: that is one row too far.']])]])
        ]
      };
    }
  });

  // ---------- question 3: a circuit, and two sliders that are stuck ----------
  // With two sliders stuck, the drawer opens with the third one up in 15 of the 60, with the third one down in 15, in any case in 15, and never in 15
  var STUCK = [[], [], [], []];   // for each answer: [the three gates of the circuit, its shape, the slider that still moves, the places of the other two]
  (function () {
    var KINDS = ['AND', 'OR', 'NAND', 'NOR', 'XOR'];
    function add(g) {
      var x = treeOf(g), col = column(x, 'ABC');
      if (sum(col) < 1 || sum(col) > 7) return;
      range(0, 3).forEach(function (free) { range(0, 4).forEach(function (no) {
        var two = bits(no, 2), out = [0, 1].map(function (b) { var row = two.slice(); row.splice(free, 0, b); return col[number(row)]; });
        STUCK[out[0] === out[1] ? 2 + (1 - out[0]) : 1 - out[1]].push([g, free, two]);
      }); });
    }
    KINDS.forEach(function (k) { KINDS.forEach(function (m) {
      add({ 1: [k, 'A', 'B'], 2: ['NOT', 'C'], 3: [m, '1', '2'] });
      add({ 1: ['NOT', 'A'], 2: [k, '1', 'B'], 3: [m, '2', 'C'] });
      ['AND', 'OR'].forEach(function (last) { if (k !== m) add({ 1: [k, 'A', 'B'], 2: [m, 'B', 'C'], 3: [last, '1', '2'] }); });
    }); });
  })();
  function treeOf(g, wire) { wire = wire || '3'; return g[wire] ? [g[wire][0]].concat(g[wire].slice(1).map(function (w) { return treeOf(g, w); })) : wire; }
  kind('A1.2.4', {
    id: 'drawer', q: 3, land: 1, form: 'Trace', tag: 'the costume', keeps: 'three inputs, eight rows', list: range(0, 60),
    make: function (r, item) {
      var way = item % 4, all = STUCK[way], s = all[Math.floor(item / 4) * 37 % all.length], g = s[0], x = treeOf(g), cols = ['1', '2', '3'].map(function (w) { return column(treeOf(g, w), 'ABC'); }), free = 'ABC'.charAt(s[1]), stuck = 'ABC'.replace(free, '').split('');
      var WAYS = ['opens only with ' + free + ' up', 'opens only with ' + free + ' down', 'is open in any case', 'stays shut in any case'], last = g[3][0];
      function wire(i, name) { var c = cols[i]; return [bitRow(name, c, [[turned(c), name + ': every value is turned round. Which gate gives ' + name + '?'], [cols[(i + 1) % 3], name + ': that is another wire.'], [cols[(i + 2) % 3], name + ': that is another wire.']])]; }
      function without(t) { return !Array.isArray(t) ? t : t[0] === 'NOT' ? without(t[1]) : [t[0]].concat(t.slice(1).map(without)); }
      return {
        spec: { circuit: { 'in': ['A', 'B', 'C'], g: g, out: { Q: '3' } }, stuck: [[stuck[0], s[2][0]], [stuck[1], s[2][1]]] },
        stem: [P('An old desk has a secret drawer. Next to it are three sliders, A, B and C. A slider sends a 1 while it is up, and a 0 while it is down. The drawer is open while Q is 1.'),
          { t: 'gates', items: [{ p: 'circuit', 'in': ['A', 'B', 'C'], g: g, out: { Q: '3' }, named: true, names: { 1: 'X', 2: 'Y' } }] }],
        parts: [
          part('The values on each wire, from the row 000 to the row 111. The inputs stand in the order A, B, C.', [wire(0, 'X'), wire(1, 'Y'), wire(2, 'Q')], { show: [TRUTH('ABC', ['X', 'Y', 'Q'], cols)] }),
          part('The circuit as an expression with A, B and C. Use brackets.', [[rule('Q', x, 'ABC', gates(x), [
            [without(x), 'Q: follow every wire back to its input. Is there a NOT on the way?'], [[flip(last)].concat(x.slice(1)), 'Q: which gate comes last, just before Q?'], [treeOf(g, '1'), 'Q: that is the wire X.'], [treeOf(g, '2'), 'Q: that is the wire Y.']])]]),
          part(stuck[0] + ' is stuck, and it is ' + (s[2][0] ? 'up' : 'down') + '. ' + stuck[1] + ' is stuck too, and it is ' + (s[2][1] ? 'up' : 'down') + '. Only ' + free + ' still moves.', [[pick('the drawer', WAYS, WAYS[way], WAYS.map(function (w) { return [w, 'Find the two rows of the table that are still possible. What is Q there?']; }))]],
            { why: 'With ' + cases(stuck.join(''), s[2]) + ', Q is ' + [0, 1].map(function (b) { var row = s[2].slice(); row.splice(s[1], 0, b); return cols[2][number(row)] + ' for ' + free + ' = ' + b; }).join(' and ') + '.' })
        ]
      };
    }
  });

  // ---------- question 4: two lights out of three ----------
  // The lamp is on already in 20 of the 60, off already in 20, and not settled in 20. Each of the four lamps stands in 15, and a 1 is a white light in 30
  var LAMPS = [   // [the words on the lamp, when it is on, the numbers of white lights for which it is on]
    ['GOOD LIFT', 'at least two lights are white', [2, 3]], ['NO LIFT', 'at least two lights are red', [0, 1]],
    ['ALL AGREE', 'the three lights have one colour', [0, 3]], ['NOT ALL AGREE', 'there are lights of both colours', [1, 2]]];
  function lampColumn(l, white) { return rowsOf('ABC').map(function (row) { return LAMPS[l][2].indexOf(row.filter(function (b) { return b === white; }).length) >= 0 ? 1 : 0; }); }
  var LIFTS = [];
  [[0, 0, 4], [1, 0, 4], [3, 0, 12], [0, 1, 4], [1, 1, 4], [2, 1, 12], [0, 2, 7], [1, 2, 7], [2, 2, 3], [3, 2, 3]].forEach(function (want, at) {   // [the lamp, 0 on, 1 off or 2 not settled, how often]
    var fit = [];
    range(0, 3).forEach(function (free) { range(0, 4).forEach(function (no) { [1, 0].forEach(function (white) {
      var two = bits(no, 2), out = [0, 1].map(function (b) { var row = two.slice(); row.splice(free, 0, b); return lampColumn(want[0], white)[number(row)]; });
      if ((out[0] !== out[1] ? 2 : 1 - out[0]) === want[1]) fit.push([want[0], white, free, two]);
    }); }); });
    range(0, want[2]).forEach(function (i) { LIFTS.push(fit[(i * 5 + at) % fit.length].concat([want[1]])); });
  });
  var RULES = [   // the simplest rule of each lamp, if a 1 is a white light
    ['OR', AND('A', 'B'), AND('A', 'C'), AND('B', 'C')], ['OR', AND(NOT('A'), NOT('B')), AND(NOT('A'), NOT('C')), AND(NOT('B'), NOT('C'))],
    OR(['AND', 'A', 'B', 'C'], ['AND', NOT('A'), NOT('B'), NOT('C')]), ['OR', AND('A', NOT('B')), AND('B', NOT('C')), AND('C', NOT('A'))]];
  kind('A1.2.4', {
    id: 'lights', q: 4, land: 2, form: 'Why like that?', tag: 'the rule', keeps: 'three inputs, one map', list: LIFTS,
    make: function (r, item) {
      var l = item[0], white = item[1], free = 'ABC'.charAt(item[2]), two = item[3], way = item[4], lamp = LAMPS[l], col = lampColumn(l, white), best = RULES[l > 1 || white ? l : 1 - l], known = 'ABC'.replace(free, '').split('');
      var out = [0, 1].map(function (b) { var row = two.slice(); row.splice(item[2], 0, b); return col[number(row)]; }), WAYS = ['on in any case', 'off in any case', 'not settled yet'], colour = function (b) { return b === white ? 'white' : 'red'; };
      function line(a) { var c = mapRow(col, a, 2, GRAY), name = 'A = ' + a + ': '; return [cellRow('the row A = ' + a, c, [[mapRow(col, a, 2, COUNTED), name + 'these are the values for 00, 01, 10 and 11. Look at the order of the labels.'], [turned(c), name + 'every value is turned round. What does a 1 mean here?'], [mapRow(col, a === '0' ? '1' : '0', 2, GRAY), name + 'that is the other row.']])]; }
      var groups = best.slice(1).map(function (t) { var c = column(t, 'ABC'); return range(0, 8).filter(function (i) { return c[i]; }); });
      return {
        spec: { lamp: lamp[0], white: white, known: [[known[0], two[0]], [known[1], two[1]]] },
        stem: [P('In weightlifting, three judges watch every lift. Each of them switches on a white light for a good lift, or a red light for no lift, and two lights of one colour decide. The inputs A, B and C are 1 for a ' + (white ? 'white' : 'red') + ' light and 0 for a ' + (white ? 'red' : 'white') + ' one.'),
          P('On the scoreboard is a lamp with the words \u201c' + lamp[0] + '\u201d. It is on (Q = 1) if ' + lamp[1] + '.')],
        parts: [
          part('The Karnaugh map of Q has A at the side and BC on top. Write the values of each row in the order of the labels 00, 01, 11, 10.', [line('0'), line('1')], { show: [MAP('ABC', 1, col, groups)] }),
          part('The simplest rule, from the largest groups on the map', [[rule('Q', best, 'ABC', gates(best), RULES.map(function (x) { return [x, 'Q: test your rule with the row 111 and with the row 000.']; }).concat([['OR', 'A', 'B', 'C'], ['AND', 'A', 'B', 'C']].map(function (x) { return [x, 'Q: how many lights are white in each row that gives a 1?']; })))]]),
          part('Judge ' + known[0] + ' has switched on a ' + colour(two[0]) + ' light, and judge ' + known[1] + ' a ' + colour(two[1]) + ' one. Judge ' + free + ' is still thinking.', [
            [cellRow('Q for ' + free + ' = 0 and for ' + free + ' = 1', out, [[turned(out), 'Q: which two cells of the map are left?'], [out.slice().reverse(), 'Q: first the cell for ' + free + ' = 0, and then the one for ' + free + ' = 1.']])],
            [pick('so the lamp is', WAYS, WAYS[way], WAYS.map(function (w) { return [w, 'The lamp: does Q change between the two cells that are left?']; }))]],
            { why: way === 2 ? 'The two cells that are left differ, so the third judge decides.' : 'The two cells that are left hold the same value, so the light of the third judge changes nothing.' + (way === 0 ? ' They make a group of two 1s, and the input that changes drops out.' : '') })
        ]
      };
    }
  });

  // ---------- question 6: a long search, made shorter by the laws ----------
  // Of the 180 steps, 20 use the distributive law, 50 inverse, 32 identity, 30 absorption, 28 idempotent and 20 null. The search ends as 1 in 9 of the 60, and as 0 in 9
  var LAWS = [['absorption', 'the absorption law is about X OR (X AND Y), or X AND (X OR Y)'], ['distributive', 'the distributive law takes out what two brackets share, or multiplies a bracket out'],
    ['idempotent', 'the idempotent law is about X AND X, or X OR X'], ['identity', 'the identity law is about X AND 1, or X OR 0'],
    ['inverse (or complement)', 'the inverse law is about X AND NOT X, or X OR NOT X'], ['null (or domination)', 'the null law is about X AND 0, or X OR 1']];
  var CHAINS = [   // [how often, the start, [the first letter of a law, what it gives], ...]
    [3, function (x, y) { return [OR(AND(x, y), AND(x, NOT(y))), ['d', AND(x, OR(y, NOT(y)))], ['inv', AND(x, 1)], ['iden', x]]; }],
    [3, function (x, y) { return [AND(OR(x, y), OR(x, NOT(y))), ['d', OR(x, AND(y, NOT(y)))], ['inv', OR(x, 0)], ['iden', x]]; }],
    [2, function (x, y) { return [AND(x, OR(NOT(x), y)), ['d', OR(AND(x, NOT(x)), AND(x, y))], ['inv', OR(0, AND(x, y))], ['iden', AND(x, y)]]; }],
    [2, function (x, y) { return [OR(x, AND(NOT(x), y)), ['d', AND(OR(x, NOT(x)), OR(x, y))], ['inv', AND(1, OR(x, y))], ['iden', OR(x, y)]]; }],
    [3, function (x, y) { return [AND(OR(x, AND(x, y)), OR(y, NOT(y))), ['a', AND(x, OR(y, NOT(y)))], ['inv', AND(x, 1)], ['iden', x]]; }],
    [3, function (x, y) { return [OR(AND(x, OR(x, y)), AND(y, NOT(y))), ['a', OR(x, AND(y, NOT(y)))], ['inv', OR(x, 0)], ['iden', x]]; }],
    [3, function (x, y, z) { return [OR(AND(x, OR(y, NOT(y))), AND(x, z)), ['inv', OR(AND(x, 1), AND(x, z))], ['iden', OR(x, AND(x, z))], ['a', x]]; }],
    [3, function (x, y, z) { return [AND(OR(x, AND(y, NOT(y))), OR(x, z)), ['inv', AND(OR(x, 0), OR(x, z))], ['iden', AND(x, OR(x, z))], ['a', x]]; }],
    [5, function (x, y, z) { return [OR(['AND', y, NOT(y), x], z), ['inv', OR(AND(0, x), z)], ['n', OR(0, z)], ['iden', z]]; }],
    [5, function (x, y, z) { return [AND(['OR', y, NOT(y), x], z), ['inv', AND(OR(1, x), z)], ['n', AND(1, z)], ['iden', z]]; }],
    [4, function (x, y) { return [['OR', AND(x, x), AND(x, y), NOT(x)], ['idem', ['OR', x, AND(x, y), NOT(x)]], ['a', OR(x, NOT(x))], ['inv', 1]]; }],
    [4, function (x, y) { return [['AND', OR(x, x), OR(x, y), NOT(x)], ['idem', ['AND', x, OR(x, y), NOT(x)]], ['a', AND(x, NOT(x))], ['inv', 0]]; }],
    [5, function (x, y) { return [['OR', x, x, NOT(x), y], ['idem', ['OR', x, NOT(x), y]], ['inv', OR(1, y)], ['n', 1]]; }],
    [5, function (x, y) { return [['AND', x, x, NOT(x), y], ['idem', ['AND', x, NOT(x), y]], ['inv', AND(0, y)], ['n', 0]]; }],
    [5, function (x, y) { return [AND(x, OR(x, y)), ['d', OR(AND(x, x), AND(x, y))], ['idem', OR(x, AND(x, y))], ['a', x]]; }],
    [5, function (x, y) { return [OR(x, AND(x, y)), ['d', AND(OR(x, x), OR(x, y))], ['idem', AND(x, OR(x, y))], ['a', x]]; }]];
  var TAGS = [['rain', 'night', 'forest'], ['crowd', 'market', 'bell'], ['train', 'bridge', 'summer'], ['door', 'cellar', 'wind'], ['sea', 'harbour', 'bird'], ['footsteps', 'snow', 'gate']], LINES = [];
  CHAINS.forEach(function (c, no) { range(0, c[0]).forEach(function (i) { LINES.push([no, (no + i) % 6, i]); }); });
  function mixed(r, x) { return !Array.isArray(x) || x[0] === 'NOT' ? x : [x[0]].concat(r.shuffle(x.slice(1).map(function (p) { return mixed(r, p); }))); }   // the same expression with its parts in another order
  kind('A1.2.4', {
    id: 'search', q: 6, land: 2, form: 'Like that also can?', tag: 'algebra in place of a map', keeps: 'the same inputs', list: LINES,
    make: function (r, item) {
      var t = r.shuffle(TAGS[item[1]]), l = t.map(function (w) { return w.charAt(0).toUpperCase(); }), chain = CHAINS[item[0]][1](l[0], l[1], l[2]), steps = [chain[0]].concat(chain.slice(1).map(function (c) { return c[1]; })).map(function (x) { return mixed(r, x); });
      var used = l.filter(function (v) { return words(steps[0]).split(/[^A-Z]+/).indexOf(v) >= 0; }), vars = used.slice().sort().join(''), tags = vars.split('').map(function (v) { return t[l.indexOf(v)]; }), end = steps[3], out = column(end, vars), three = vars.length === 3;
      var count = range(0, 4).map(function () { return 10 * r.int(4, 30); }), many = three ? r.sample(range(8, 40), 3).map(function (x) { return 10 * x; }) : null, all = three ? 10 * r.int(70, 95) : sum(count);   // recordings by their tags: 00, 01, 10, 11, or the total of each tag
      var found = three ? many[vars.indexOf(end)] : sum(count.filter(function (x, i) { return out[i]; }));
      function law(i) {
        var right = LAWS.filter(function (w) { return w[0].indexOf(chain[i][0]) === 0; })[0];
        return [pick('the law of step ' + i, LAWS.map(function (w) { return w[0]; }), right[0], LAWS.map(function (w) { return [w[0], 'Step ' + i + ': ' + w[1] + '. Is that what happens here?']; }))];
      }
      return {
        spec: { vars: vars, lines: steps.slice(0, 3).map(words), total: all, tags: three ? many : null, count: three ? null : count },
        stem: [P('A film maker looks for a sound in a library of ' + K.nf(all) + ' recordings. Each recording has tags. ' + vars.split('').map(function (v, i) { return v + ' is 1 if it has the tag \u201c' + tags[i] + '\u201d'; }).join(', ').replace(/, (?=[^,]*$)/, ', and ') + '. A program has put some older searches together, and the result is longer than it needs to be:'),
          P('`' + words(steps[0]) + '`'), P('Step 1 makes it `' + words(steps[1]) + '`'), P('Step 2 makes it `' + words(steps[2]) + '`'), P('Step 3 gives the shortest search of all.')],
        parts: [
          part('Each step uses one law. The order of the parts does not matter.', [law(1), law(2), law(3)]),
          part('The shortest search. It can also be just `1` (every recording) or `0` (none).', [[rule('after step 3', end, vars, gates(end), vars.split('').concat([1, 0]).map(function (x) { return [x, 'After step 3: what is left of the line before it?']; }).concat([[AND(vars.charAt(0), vars.charAt(1)), 'After step 3: what is left of the line before it?'], [OR(vars.charAt(0), vars.charAt(1)), 'After step 3: what is left of the line before it?']]))]],
            { show: [TABLE(['step', 'the search'], steps.map(function (x, i) { return [i ? String(i) : 'start', '`' + words(x) + '`']; }))] }),
          part(three ? 'The tag \u201c' + tags[0] + '\u201d stands on ' + many[0] + ' of the recordings, \u201c' + tags[1] + '\u201d on ' + many[1] + ', and \u201c' + tags[2] + '\u201d on ' + many[2] + '. Some have more than one of the three tags.'
            : 'Of the recordings, ' + count[3] + ' have both tags, ' + count[2] + ' have only \u201c' + tags[0] + '\u201d, ' + count[1] + ' have only \u201c' + tags[1] + '\u201d, and ' + count[0] + ' have neither.', [
            [num('recordings that the long search finds', found, (three ? many.concat([all]) : count.concat([all, count[2] + count[3], count[1] + count[3], count[1] + count[2] + count[3], count[3], 0])).map(function (x) { return [x, 'Recordings: the long search and the shortest one find the same. For which values of the tags does it give a 1?']; }))]],
            { why: 'Two equivalent expressions give the same output in every row, so both searches find the same recordings.' })
        ]
      };
    }
  });

  // ---------- question 7: a fourth input ----------
  // The new input stops the fountain with a 1 in 15 of the 60 and with a 0 in 15, and it makes it run with a 1 in 15 and with a 0 in 15
  var FOURTH = [   // [the letter, what it says, the value that counts, what the fountain does then]
    ['F', 'F is 1 while there is frost, and then the fountain stays off, whatever the other three say.', 1, 'off'],
    ['W', 'W is 1 while there is enough water in the tank. While W is 0, the fountain stays off, whatever the other three say.', 0, 'off'],
    ['T', 'T is 1 while somebody presses the test button, and then the fountain runs, whatever the other three say.', 1, 'on'],
    ['K', 'K is 1 while the festival key hangs on its hook. While K is 0, the fountain runs, whatever the other three say.', 0, 'on']];
  var OLD = [];   // the rule of three inputs: two gates, and a NOT at one or two of the letters or at none
  [['D', 'V', 'M'], ['D', 'M', 'V'], ['V', 'M', 'D']].forEach(function (l) { ['AND', 'OR'].forEach(function (k) { range(0, 7).forEach(function (no) {
    var v = l.map(function (x, i) { return bits(no, 3)[i] ? NOT(x) : x; });
    OLD.push([flip(k), [k, v[0], v[1]], v[2]]);
  }); }); });
  kind('A1.2.4', {
    id: 'fourth', q: 7, land: 2, form: 'Zhng it', tag: 'one more input, so 16 rows', keeps: 'the old rule, plus one line', list: range(0, 60),
    make: function (r, item) {
      var n = FOURTH[item % 4], old = OLD[(Math.floor(item / 4) * 11 + item % 4 * 5) % 42], add = n[3] === 'off' ? (n[2] ? NOT(n[0]) : n[0]) : n[2] ? n[0] : NOT(n[0]), gate = n[3] === 'off' ? 'AND' : 'OR', x = [gate, old, add], vars = 'DVM' + n[0], col = column(x, vars), was = column(old, 'DVM');
      function line(a) { var c = mapRow(col, a, 4, GRAY), name = 'DV = ' + a + ': '; return cellRow('DV = ' + a, c, [[mapRow(col, a, 4, COUNTED), name + 'these are the values for 00, 01, 10 and 11. Look at the order of the labels.'], [turned(c), name + 'every value is turned round.'], [GRAY.map(function (b) { return was[parseInt(a + b.charAt(0), 2)]; }), name + 'that is the old rule. What does ' + n[0] + ' change?']]); }
      return {
        spec: { old: words(old), vars: 'DVM', input: n[0], at: n[2], then: n[3] },
        stem: [P('The fountain in front of a town hall runs while Q is 1, and the rule is `Q = ' + words(old) + '`. D is 1 by day, V is 1 while visitors stand near it, and M is 1 on market days.'), P('Now a fourth input joins the other three. ' + n[1])],
        parts: [
          part('The new rule, with all four inputs', [[rule('Q', x, vars, null, [
            [[old[0], old[1], [gate, old[2], add]], 'Q: here the new input works on a part of the old rule only. Where does a bracket have to stand?'], [[gate, old, n[0] === add ? NOT(n[0]) : n[0]], 'Q: try the rule with ' + n[0] + ' = 0 and with ' + n[0] + ' = 1.'],
            [[flip(gate), old, add], 'Q: can the new input now decide by itself what the fountain does?'], [old, 'Q: that is the old rule.']])]]),
          part('The new map has DV at the side and M' + n[0] + ' on top. Write the values of each row in the order of the labels 00, 01, 11, 10.', [[line('00'), line('01')], [line('11'), line('10')]], { show: [MAP(vars, 2, col)] }),
          part('The rows of the two truth tables', [
            [num('rows of the old table with Q = 1', sum(was), [[8 - sum(was), 'Old table: these are the rows with Q = 0.'], [sum(col), 'Old table: that is the new one.']])],
            [num('rows of the new table with Q = 1', sum(col), [[16 - sum(col), 'New table: these are the rows with Q = 0.'], [2 * sum(was), 'New table: that would be right if ' + n[0] + ' changed nothing.'], [sum(was), 'New table: count the 1s on your map.']])]],
            { why: 'The new table has 16 rows. In the 8 rows with ' + n[0] + ' = ' + n[2] + ', Q is ' + (n[3] === 'off' ? 0 : 1) + ' every time. The other 8 rows repeat the old table.' })
        ]
      };
    }
  });

  // ---------- question 9: a rule in words, and three cases ----------
  // Each of the five rules stands in 12 of the 60. One of the three cases gets a yes in 30, two of them in 30, and one case of each question lies exactly on a limit
  var YES = ['no', 'yes'];
  var PLACES = [   // what the rule says, its letters, the expression, what a yes means, the head of the table, and for each input: [unit, lowest, highest, limit, which numbers make it 1] or null for yes and no
    { id: 'dog', say: 'A dog travels free on a railway if it is lighter than 10 kg and sits in a bag. A guide dog always travels free.', keys: 'L is 1 for a dog that is lighter than 10 kg, B for one in a bag, and G for a guide dog. Q is 1 if the dog travels free.', vars: 'LBG', x: OR(AND('L', 'B'), 'G'),
      one: 'dog', head: ['dog', 'weight', 'in a bag', 'guide dog'], ask: [['kg', 4, 17, 10, function (v) { return v < 10; }], null, null] },
    { id: 'music', say: 'An airline takes a musical instrument into the cabin if it is shorter than 115 cm and weighs at most 8 kg. It also takes every instrument for which a seat has been paid.', keys: 'S is 1 for an instrument shorter than 115 cm, W for one of at most 8 kg, and P for one with a paid seat. Q is 1 if it may come into the cabin.', vars: 'SWP', x: OR(AND('S', 'W'), 'P'),
      one: 'instrument', head: ['instrument', 'length', 'weight', 'paid seat'], ask: [['cm', 90, 139, 115, function (v) { return v < 115; }], ['kg', 3, 13, 8, function (v) { return v <= 8; }], null] },
    { id: 'line', say: 'Only people who are at least 120 cm tall may ride on a zip line. They must also be at least 10 years old, or ride with a trainer.', keys: 'H is 1 for a rider of at least 120 cm, Y for one of at least 10 years, and T for one with a trainer. Q is 1 if the rider may go.', vars: 'HYT', x: AND('H', OR('Y', 'T')),
      one: 'rider', head: ['rider', 'height', 'age', 'trainer'], ask: [['cm', 108, 134, 120, function (v) { return v >= 120; }], ['', 7, 13, 10, function (v) { return v >= 10; }], null] },
    { id: 'boat', say: 'A group can hire a boat on a lake if its oldest person is at least 16 years old, or if somebody in it has a boat pass. But no boat goes out in a wind of more than 30 km/h.', keys: 'A is 1 if the oldest person is at least 16, P if the group has a boat pass, and W if the wind is more than 30 km/h. Q is 1 if the group gets a boat.', vars: 'APW', x: AND(OR('A', 'P'), NOT('W')),
      one: 'group', head: ['group', 'oldest', 'boat pass', 'wind'], ask: [['', 12, 20, 16, function (v) { return v >= 16; }], null, ['km/h', 15, 42, 30, function (v) { return v > 30; }]] },
    { id: 'cave', say: 'A group may walk through a cave if it has at most 12 people and brings a guide. But nobody goes in while the water in the cave is higher than 40 cm.', keys: 'N is 1 for a group of at most 12, G for one with a guide, and H if the water is higher than 40 cm. Q is 1 if the group may go in.', vars: 'NGH', x: AND(AND('N', 'G'), NOT('H')),
      one: 'group', head: ['group', 'people', 'guide', 'water'], ask: [['', 6, 18, 12, function (v) { return v <= 12; }], null, ['cm', 20, 60, 40, function (v) { return v > 40; }]] }];
  kind('A1.2.4', {
    id: 'limits', q: 9, land: 3, form: 'Translate', tag: 'the setting', keeps: 'three inputs, one rule', list: range(0, 60),
    make: function (r, item) {
      var p = PLACES[item % 5], yes = 1 + Math.floor(item / 5) % 2, col = column(p.x, p.vars), it = until(function () {
        var at = r.int(0, 2), three = range(0, 3).map(function (i) {
          var limits = [0, 1, 2].filter(function (k) { return p.ask[k]; }), edge = i === at ? r.pick(limits) : -1;
          var facts = p.ask.map(function (a, k) { var v; if (!a) return r.int(0, 1); if (k === edge) return a[3]; do { v = r.int(a[1], a[2]); } while (v === a[3]); return v; });
          return { facts: facts, row: facts.map(function (v, k) { return p.ask[k] ? +p.ask[k][4](v) : v; }) };
        });
        var out = three.map(function (c) { return col[number(c.row)]; }), seen = three.map(function (c) { return c.row.join(''); });
        return sum(out) === yes && seen.filter(function (x, i) { return seen.indexOf(x) === i; }).length >= (p.id === 'cave' ? 2 : 3) ? { three: three, out: out } : null;   // for the cave, only one row of the table gives a yes
      });
      function cell(k, v) { return p.ask[k] ? v + (p.ask[k][0] ? ' ' + p.ask[k][0] : '') : YES[v]; }
      var other = p.vars.split(''), swapped = p.x[0] === 'OR' ? AND(OR(other[0], other[1]), other[2]) : p.id === 'line' ? OR(AND(other[0], other[1]), other[2]) : [flip(p.x[1][0])].concat(p.x[1].slice(1));
      if (p.id === 'boat' || p.id === 'cave') swapped = AND(swapped, NOT(other[2]));
      return {
        spec: { rule: p.id, facts: it.three.map(function (c) { return c.facts.map(function (v, k) { return cell(k, v); }); }) },
        stem: [P(p.say), P(p.keys), TABLE(p.head, it.three.map(function (c, i) { return [String(i + 1)].concat(c.facts.map(function (v, k) { return cell(k, v); })); }))],
        parts: [
          part('The rule with ' + ands(other) + '. Use brackets.', [[rule('Q', p.x, p.vars, null, [
            [swapped, 'Q: read the sentences again. Which two of the inputs belong together, and how?'], [p.x[0] === 'AND' && Array.isArray(p.x[2]) && p.x[2][0] === 'NOT' ? AND(p.x[1], other[2]) : OR(OR(other[0], other[1]), other[2]), 'Q: try the rule with one case of the table.'],
            [AND(AND(other[0], other[1]), other[2]), 'Q: does it need all three at once?']])]]),
          part('The three cases. Write the three inputs as one code, in the order ' + other.join(', ') + ' and without commas. Then work out Q.', it.three.map(function (c, i) {
            var name = p.one + ' ' + (i + 1), off = c.row.map(function (b, k) { return p.ask[k] && c.facts[k] === p.ask[k][3] ? 1 - b : b; }), Name = name.charAt(0).toUpperCase() + name.slice(1);
            return [code(name, c.row, [[off, Name + ': one of its numbers lies exactly on a limit. Read the words in front of that limit again.'], [turned(c.row), Name + ': a 1 means that it is so, and a 0 that it is not.']]), num('Q of ' + name, it.out[i], [[1 - it.out[i], 'Q of ' + name + ': put the three inputs into the rule.']])];
          }), { show: [TABLE([p.one].concat(other, ['Q']), it.three.map(function (c, i) { return [String(i + 1)].concat(c.row.map(String), [String(it.out[i])]); }))] })
        ]
      };
    }
  });

  // ---------- question 10: from a map with its groups back to the rule ----------
  // The group that is not needed is number 1, 2 and 3 in 20 of the 60 each. While S is 1, Q is F, F turned round, B and B turned round in 15 each
  var SIDES = [['SFB', 1], ['FBS', 2], ['BSF', 1], ['BFS', 2], ['FSB', 1], ['SBF', 2], ['SBF', 1], ['FSB', 2], ['BFS', 1], ['BSF', 2], ['FBS', 1], ['SFB', 2]];
  kind('A1.2.4', {
    id: 'ferry', q: 10, land: 3, form: 'Gostan', tag: 'the map', keeps: 'three inputs', list: range(0, 60),
    make: function (r, item) {
      var way = item % 4, spare = Math.floor(item / 4) % 3, turn = SIDES[(item + Math.floor(item / 12)) % 12], vars = turn[0], first = way < 2 ? 'F' : 'B', second = way < 2 ? 'B' : 'F', neg = way % 2, neg2 = Math.floor(item / 2 + item / 12) % 2;
      var one = neg ? NOT(first) : first, two = neg2 ? NOT(second) : second, terms = r.shuffle([AND('S', one), AND(NOT('S'), two)]), q = OR(AND('S', one), AND(NOT('S'), two)), col = column(q, vars);
      terms.splice(spare, 0, AND(one, two));
      terms = terms.map(function (t) { return [t[0]].concat(t.slice(1).sort(function (a, b) { return vars.indexOf(words(a).slice(-1)) - vars.indexOf(words(b).slice(-1)); })); });   // the letters in the order of the map
      var cells = terms.map(function (t) { var c = column(t, vars); return range(0, 8).filter(function (i) { return c[i]; }); }), names = ['group 1', 'group 2', 'group 3'], WAYS = ['F as it is', 'F turned round', 'B as it is', 'B turned round'];
      function term(i) {
        var name = 'Group ' + (i + 1) + ': ', wrong = terms.filter(function (t, j) { return j !== i; }).map(function (t) { return [t, name + 'that is another group. Look for its number on the map.']; });
        [1, 2].forEach(function (k) { var t = terms[i].slice(); t[k] = Array.isArray(t[k]) ? t[k][1] : NOT(t[k]); wrong.push([t, name + 'look at the labels again. An input that is 0 in the whole group gets a NOT.']); });
        wrong.push([['OR'].concat(terms[i].slice(1)), name + 'the cells of a group are 1 only if both inputs are right.']);
        return [rule('group ' + (i + 1), terms[i], vars, gates(terms[i]), wrong)];
      }
      var need = terms.filter(function (t, i) { return i !== spare; }), best = ['OR', need[0], need[1]];
      return {
        spec: { vars: vars, side: turn[1], ones: range(0, 8).filter(function (i) { return col[i]; }), groups: cells },
        stem: [P('An old ferry has a wheel at each end. F is the bit that comes from the front wheel, and B is the bit from the back wheel. A switch S chooses which of them steers, and Q goes to the rudder. The people at the back look the other way, so somewhere in the circuit a bit may have to be turned round.'),
          P('The plans of the circuit are lost. This map of Q is all that is left, with the groups that somebody drew.'), MAP(vars, turn[1], col, cells)],
        parts: [
          part('Work back from each group to its term. Use AND, and a NOT where it is needed.', range(0, 3).map(term)),
          part('One of the three groups is not needed.', [
            [pick('the one to leave out', names, names[spare], names.map(function (n) { return [n, 'Which 1s does this group hold that no other group holds?']; }))],
            [rule('the simplest rule: Q', best, vars, gates(best), [[OR(need[0], terms[spare]), 'The simplest rule: does it still cover every 1 on the map?'], [OR(need[1], terms[spare]), 'The simplest rule: does it still cover every 1 on the map?'], [AND('S', one), 'The simplest rule: one group does not cover every 1.'], [AND(NOT('S'), two), 'The simplest rule: one group does not cover every 1.']])]],
            { why: 'Every 1 of group ' + (spare + 1) + ' also lies in another group.' }),
          part('The switch', [[pick('while S is 1, the rudder gets', WAYS, WAYS[way], WAYS.map(function (w) { return [w, 'Look only at the cells with S = 1. Which input do their values follow, and are they alike or opposite?']; }))]],
            { why: 'With S = 1, the rule becomes `Q = ' + words(one) + '`. With S = 0, it becomes `Q = ' + words(two) + '`.' })
        ]
      };
    }
  });
});
