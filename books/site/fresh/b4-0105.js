/* The fresh questions of unit B4.1.5, Sets. Only the page of this unit loads this script: see "Fresh questions" in
   site/README.md. tools/fresh/b4_0105.py answers each question again: it runs the lines that the question shows, and where a
   question shows none it tries every set that fits. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, seq = K.seq, typedCode = K.typedCode, P = K.P, TABLE = K.TABLE, LINES = K.LINES, range = K.range;

  K.listings('B4.1.5', {}, {});   // the one printed listing that is shown here, IS_SUBSET, is compared with the page by tools/fresh/b4_0105.py
  var IS_SUBSET = {
    py: ['def is_subset(first, second):', '    for item in first:', '        if item not in second:', '            return False', '    return True'],
    jv: ['static boolean isSubset(', '        Set<Integer> first,', '        Set<Integer> second) {', '    for (int item : first) {', '        if (!second.contains(item)) {', '            return false;', '        }', '    }', '    return true;', '}']
  };
  var TRUTH = ['True', 'False'], ONCE = 'A set holds each item once. Which ones did you write twice?', TURNED = 'That is the other way round. Say it in words first: what is taken from what?';
  var CAP = '\u2229', CUP = '\u222a', LESS = '\u2212';

  // ---------- sets, as rows of items in order ----------
  function ord(a) { return a.slice().sort(function (x, y) { return typeof x === 'number' ? x - y : x < y ? -1 : x > y ? 1 : 0; }); }
  function has(a, x) { return a.indexOf(x) >= 0; }
  function minus(a, b) { return ord(a.filter(function (x) { return !has(b, x); })); }
  function inter(a, b) { return ord(a.filter(function (x) { return has(b, x); })); }
  function union(a, b) { return ord(a.concat(minus(b, a))); }
  function apart(a, b) { return union(minus(a, b), minus(b, a)); }
  function same(a, b) { return K.sameList(ord(a), ord(b)); }
  function row(a) { return a.length ? a.join(', ') : 'none'; }
  function one(a, single, more) { return a.length === 1 ? single : more; }   // the words for one item, and for more
  function SET(label, items, wrong) {   // a row that may be typed in any order. A wrong row that is the right set is left out
    var f = seq(label, ord(items), (wrong || []).filter(function (w) { return w && !same(w[0], items); }).map(function (w) { return [ord(w[0]), w[1]]; }));
    f.set = true;
    return f;
  }
  function CIRCLES(names, a, b, more) {   // two sets as two circles. more: { ask: lines to write on, fill: the parts that are shaded }
    var it = { p: 'circles', names: names }, parts = { first: minus(a, b), both: inter(a, b), second: minus(b, a) };
    more = more || {};
    if (more.ask) it.ask = more.ask; else Object.keys(parts).forEach(function (x) { if (parts[x].length) it[x] = parts[x]; });
    if (more.fill) it.fill = more.fill;
    return { t: 'adt', items: [it] };
  }
  function BOTH(py, jv, cap) { var b = LINES(py, cap); b.java = { lines: jv }; return b; }
  function mix(rows) { var out = []; rows.forEach(function (x) { range(0, x[1]).forEach(function () { out.push(x[0]); }); }); return out; }   // [[item, how many], ...]
  function cut(r, sizes, lo, hi) {   // different numbers from lo to hi in groups of these sizes
    var all = r.sample(range(lo, hi + 1), K.sum(sizes)), at = 0;
    return sizes.map(function (n) { at += n; return ord(all.slice(at - n, at)); });
  }

  // ---------- question 1: two boxes that differ in one tube ----------
  // Eight changes from box A to box B: a tube goes out, a tube comes in, or both, and each of them is needed or not. In 16 questions all four
  // sets change, and in 44 two of them stay. At the end one more tube moves and one set stays the same: six forms, 10 times each
  var MOVES = [['not', 'need'], ['need', 'not'], ['not', 'not'], ['need', 'need'], ['', 'need'], ['', 'not'], ['need', ''], ['not', '']];
  var ROWS1 = [
    ['box ' + CAP + ' need', function (box, need) { return inter(box, need); }],
    ['need ' + LESS + ' box', function (box, need) { return minus(need, box); }],
    ['box ' + LESS + ' need', function (box, need) { return minus(box, need); }],
    ['box ' + CUP + ' need', function (box, need) { return union(box, need); }]
  ];
  var ENDS = [['in', 3], ['in', 2], ['out', 3], ['out', 2], ['out', 1], ['out', 0]];
  var SAME = ['the same set', 'different sets'];
  kind('B4.1.5', {
    id: 'item', q: 1, land: 1, form: 'Compare', tag: 'one item', keeps: 'the tubes for the picture, and all other tubes',
    list: range(0, 60).map(function (i) { return [MOVES[i % 8], ENDS[(i + Math.floor(i / 8)) % 6]]; }),
    make: function (r, it) {
      var out = it[0][0], come = it[0][1], end = it[1], more = function (x) { return out === x ? 1 : 0; };
      var g = cut(r, [r.int(1, 2) + 1, r.int(1, 2) + 1, r.int(1, 2) + 1, 1], 11, 98), alone = g[0], both = g[1], want = g[2];
      if (come === 'need' && out !== 'need' && both.length > 2) { want = ord(want.concat(both[2])); both = both.slice(0, 2); }      // no part gets more than four tubes or loses all
      var need = union(both, want), A = union(alone, both), x = out ? r.pick(out === 'need' ? both : alone) : null, y = come === 'need' ? r.pick(want) : come ? g[3][0] : null;
      var B = ord(A.filter(function (t) { return t !== x; }).concat(come ? [y] : [])), moved = [y, x].filter(function (t) { return t !== null; });
      var words = out && come ? 'but tube ' + y + ' is in it in place of tube ' + x : come ? 'and tube ' + y + ' is in it as well' : 'but tube ' + x + ' is not in it';
      var look = moved.length > 1 ? 'Only tubes ' + ord(moved).join(' and ') + ' can make a difference. For which box does each of them stand in this set?' : 'Only tube ' + moved[0] + ' can make a difference. For which box does it stand in this set?';
      var forA = 'That is the set for box A. What is different in box B?', inBoth = inter(B, need);
      var wrong = [
        [[union(B, need), 'That is every tube that is there at all. Which ones are in both?'], [apart(B, need), 'Each of those is in one of the two only. Which ones are in both?'], [B, 'Some of these are not needed for the picture.'], [need, 'Some of these are not in the box.']],
        [[minus(B, need), TURNED], [inBoth, one(inBoth, 'That one is in both.', 'Those are in both.')], [need, 'Some of these are in the box already.'], [apart(B, need), 'Some of these are in the box, and nobody needs them.']],
        [[minus(need, B), TURNED], [inBoth, one(inBoth, 'That one is in both.', 'Those are in both.')], [B, 'Some of these are needed for the picture.'], [apart(B, need), 'Some of these are not in the box.']],
        [[B.concat(need), ONCE], [apart(B, need), 'The tubes in both belong to the union as well.'], [B, 'That is the box alone. What does `need` add?'], [need, 'That is `need` alone. What does the box add?'], [inBoth, 'That is the intersection.']]
      ];
      var parts = ROWS1.map(function (op, i) {
        var a = op[1](A, need), b = op[1](B, need), stays = same(a, b);
        return part(op[0], [[
          pick('box A and box B give', SAME, SAME[stays ? 0 : 1], [[SAME[stays ? 1 : 0], look]]),
          SET('the set for box B', b, (stays ? [] : [[a, forA]]).concat(wrong[i]))
        ]], i === 3 ? { show: [CIRCLES(['box B', 'need'], B, need)] } : {});
      });
      var goes = end[0] === 'in', f = ROWS1[end[1]][1], stay = (goes ? minus(need, B) : B).filter(function (t) { return same(f(goes ? B.concat([t]) : minus(B, [t]), need), f(B, need)); });
      parts.push(part((goes ? 'One more tube goes into box B' : 'One tube is taken out of box B') + ', and the set ' + ROWS1[end[1]][0] + ' stays the same', [[
        SET('every tube that it can be', stay, goes
          ? [[need, 'Some of these are in the box already.']].concat([inBoth, minus(B, need)].map(function (a) { return [a, one(a, 'That one is in the box already.', 'Those are in the box already.')]; }))
          : [[B, 'Take the tubes out one by one, and work out the set each time.']].concat([inBoth, minus(B, need)].map(function (a) { return [a, one(a, 'Take it out, and work out the set again.', 'Take out one of these, and work out the set again.')]; }), [[minus(need, B), one(minus(need, B), 'Is that tube in box B?', 'Are those tubes in box B?')]]))
      ]], {
        why: goes ? (end[1] === 3 ? 'The union holds all tubes of `need` already, so one of them brings nothing new. Any other tube makes the union larger.' : 'A tube that is needed never stands in the set box ' + LESS + ' need. Any other tube does.')
          : end[1] === 3 ? 'A tube that is in `need` as well stays in the union.' : end[1] === 2 ? 'A tube that is needed never stood in the set box ' + LESS + ' need.' : end[1] === 1 ? 'A needed tube that is taken out has to be bought, so the set would grow.' : 'A tube that is not needed never stood in the intersection.'
      }));
      return {
        spec: { need: need, a: A, b: B, end: [end[0], ROWS1[end[1]][0]] },
        stem: [
          P('Tubes of paint have numbers. `need` holds the tubes for a picture, and some of them are in box A:'),
          CIRCLES(['box A', 'need'], A, need),
          P('Box B is like box A, ' + words + '. Box B holds ' + B.join(', ') + '.')
        ],
        parts: parts
      };
    }
  });

  // ---------- question 2: the wrong operation ----------
  // Six pairs of a right and a wrong operation, each with either set first, 5 times each
  var OPS = {
    '&': { java: 'retainAll', word: 'intersection', f: inter, gives: function () { return 'keeps the cups that are in both sets'; } },
    '|': { java: 'addAll', word: 'union', f: union, gives: function () { return 'keeps every cup of the two sets'; } },
    '-': { java: 'removeAll', word: 'difference', f: minus, gives: function (a, b) { return 'keeps the cups of `' + a + '` that are not in `' + b + '`'; } }
  };
  var CUPS = {   // [what the program is for, by the right operation and the first set]
    '&': { engraved: 'how many of the engraved cups are paid for', paid: 'how many of the cups that are paid for are engraved' },
    '|': { engraved: 'how many cups are engraved, or paid for, or both', paid: 'how many cups are paid for, or engraved, or both' },
    '-': { engraved: 'how many of the engraved cups are not paid for yet', paid: 'how many of the cups that are paid for are not engraved yet' }
  };
  function lineOf(op, a, b) { return 'cups = ' + a + ' ' + op + ' ' + b; }
  kind('B4.1.5', {
    id: 'gecko', q: 2, land: 1, form: 'Sabo', tag: 'one line of the program', keeps: 'two sets, and the job of the program', bug: true,
    list: [].concat.apply([], ['engraved', 'paid'].map(function (a) { return mix([['-', '|'], ['-', '&'], ['&', '|'], ['&', '-'], ['|', '&'], ['|', '-']].map(function (x) { return [[a].concat(x), 5]; })); })),
    make: function (r, it) {
      var a = it[0], b = a === 'engraved' ? 'paid' : 'engraved', right = it[1], wrong = it[2], third = ['&', '|', '-'].filter(function (x) { return x !== right && x !== wrong; })[0];
      var g = cut(r, r.sample([1, 2, 3, 4], 3), 11, 98), sets = { engraved: union(g[0], g[1]), paid: union(g[1], g[2]) }, A = sets[a], B = sets[b];
      var now = OPS[wrong].f(A, B), good = OPS[right].f(A, B), job = CUPS[right][a];
      var jv = ['Set<Integer> cups = new HashSet<>(' + a + ');', 'cups.' + OPS[wrong].java + '(' + b + ');', 'System.out.println(cups.size() + " cups");'];
      var forms = [lineOf(right, a, b), 'cups = ' + a + '.' + OPS[right].word + '(' + b + ')'].concat(right === '-' ? [] : [lineOf(right, b, a), 'cups = ' + b + '.' + OPS[right].word + '(' + a + ')'], ['cups.' + OPS[right].java + '(' + b + ');']);
      var asItIs = 'That line is in the program now.', gives = function (op, x, y) { return 'That line ' + OPS[op].gives(x, y) + '. Which cups are wanted?'; };
      var traps = [[lineOf(wrong, a, b), asItIs], ['cups.' + OPS[wrong].java + '(' + b + ');', asItIs], [lineOf(third, a, b), gives(third, a, b)], ['cups.' + OPS[third].java + '(' + b + ');', gives(third, a, b)], [lineOf('-', b, a), gives('-', b, a)],
        [a + ' ' + right + ' ' + b, 'Nearly. Which name keeps the result?'], [b + ' ' + right + ' ' + a, 'Which name keeps the result?'], [lineOf('and', a, b), 'In Python `and` joins two tests. Which sign works on two sets?'], [lineOf('or', a, b), 'In Python `or` joins two tests. Which sign works on two sets?'], [lineOf('+', a, b), 'Python does not add sets with `+`. Which sign works on two sets?']]
        .filter(function (t) { return !has(forms, t[0]); });
      return {
        spec: { engraved: sets.engraved, paid: sets.paid, job: job, use: [lineOf(wrong, a, b), 'print(len(cups), "cups")'], java: jv },
        stem: [
          P('A shop engraves names on silver cups, and each cup has a number. `engraved` holds the cups that are engraved already, and `paid` holds the cups that are paid for.'),
          TABLE(['set', 'cups'], [['engraved', row(sets.engraved)], ['paid', row(sets.paid)]]),
          P('This program should tell ' + job + '. One of its lines is wrong.'),
          BOTH([lineOf(wrong, a, b), 'print(len(cups), "cups")'], jv)
        ],
        parts: [
          part('What the program prints now', [[num('cups', now.length, [
            [A.length + B.length, 'How often does a set hold a cup that is in both?'], [good.length, 'Read the first lines as they stand, and not as they should be.'],
            [A.length, 'That is `' + a + '` alone. What does the program do with `' + b + '`?'], [B.length, 'That is `' + b + '` alone. Which set does the program start from?'],
            [union(A, B).length, 'That counts every cup of the two sets. Does the program keep them all?'], [inter(A, B).length, 'That counts the cups in both sets. Does the program keep just those?'], [minus(A, B).length, 'That counts the cups in `' + a + '` only. Does the program keep just those?'], [minus(B, A).length, 'That counts the cups in `' + b + '` only. Does the program keep just those?']
          ])]], { why: 'The wrong line ' + OPS[wrong].gives(a, b) + ': ' + row(now) + '.' }),
          part('The set `cups`, beside the set that is wanted', [[
            num('wanted cups that are missing', minus(good, now).length, [[0, 'Is every wanted cup in the set?'], [minus(now, good).length, 'Count the wanted cups that are not in the set.'], [good.length, 'Is none of the wanted cups in the set?']]),
            num('cups in it that are not wanted', minus(now, good).length, [[0, 'Is every cup in the set wanted?'], [minus(good, now).length, 'Count the cups in the set that nobody asks for.'], [now.length, 'Is none of the cups in the set wanted?']])
          ]]),
          part('The right line in place of the wrong one', [[K.sameWidth([typedCode('the line, in Python or in Java', forms, traps, forms[0])])[0]]], { why: 'In Java: `cups.' + OPS[right].java + '(' + b + ');`' }),
          part('With the right line', [[
            num('cups', good.length, [[now.length, 'Which line have you used, the wrong one or the right one?'], [A.length + B.length, 'How often does a set hold a cup that is in both?']]),
            SET('their numbers', good, [[now, 'That is what the wrong line keeps.'], [A.concat(B), ONCE], [OPS[third].f(A, B), 'Say in words which cups are wanted, and test each number that you typed.'], [minus(B, A), 'That is what is in `' + b + '` only.'], [A, 'That is `' + a + '` alone.'], [B, 'That is `' + b + '` alone.']])
          ]], { show: [CIRCLES(['engraved', 'paid'], sets.engraved, sets.paid, { fill: { '&': ['both'], '|': ['first', 'both', 'second'], '-': [a === 'engraved' ? 'first' : 'second'] }[right] })], why: 'The shaded part holds the cups that are wanted.' })
        ]
      };
    }
  });

  // ---------- question 3: one call after another ----------
  // Ten programs, 6 times each. a calls two or three times, b twice, c once, and so do d in some programs and up to two more. n, m: tables that
  // have not called yet.
  // L prints how many wait, I asks for one table, A adds and R removes. The answer of I is True in five programs and False in five
  var CALLS = {
    plain: ['L', 'Ra', 'Ia', 'An', 'Ac'], again: ['L', 'Ra', 'Aa', 'Ia', 'An'], other: ['L', 'Ac', 'Ra', 'Ib', 'An'], two: ['d', 'L', 'Ra', 'Rb', 'Ia', 'Ac', 'Ab'], fresh: ['L', 'An', 'Ra', 'In', 'An'],
    early: ['Ra', 'L', 'Ia', 'Aa', 'Aa'], late: ['Ab', 'Aa', 'L', 'Rb', 'Ib', 'An'], third: ['L', 'Ra', 'An', 'Ic', 'Aa'], back: ['d', 'Rb', 'Ab', 'L', 'Ib', 'Ra'], never: ['An', 'L', 'Im', 'Ra', 'Am']
  };
  kind('B4.1.5', {
    id: 'press', q: 3, land: 2, form: 'Predict', tag: 'the items come in one by one', keeps: 'one set: add, and look up',
    list: mix(Object.keys(CALLS).map(function (x) { return [x, 6]; })),
    make: function (r, what) {
      var t = r.sample(range(1, 41), 8), at = { a: t[0], b: t[1], c: t[2], d: t[3], n: t[4], m: t[5] }, steps = CALLS[what].slice(), fourth = steps[0] === 'd';
      if (fourth) steps.shift();
      var calls = r.shuffle([at.a, at.a, at.b].concat(fourth ? [at.d] : r.bool() ? [at.a] : [], t.slice(6, 6 + r.int(0, 2)))), first;
      calls.splice(r.int(1, calls.length), 0, at.b); calls.splice(r.int(1, calls.length), 0, at.c);
      var held = [], py = ['calls = [' + calls.join(', ') + ']', 'waiting = set()', 'for table in calls:', '    waiting.add(table)'], jv = ['int[] calls = {' + calls.join(', ') + '};', 'Set<Integer> waiting = new HashSet<>();', 'for (int table : calls) {', '    waiting.add(table);', '}'];
      calls.forEach(function (x) { if (!has(held, x)) held.push(x); });
      first = held.length;
      var size = 0, found = false, asked = 0, gone = [];
      steps.forEach(function (s) {
        var x = at[s.charAt(1)];
        if (s === 'L') { size = held.length; py.push('print(len(waiting))'); jv.push('System.out.println(waiting.size());'); }
        if (s.charAt(0) === 'I') { asked = x; found = has(held, x); py.push('print(' + x + ' in waiting)'); jv.push('System.out.println(waiting.contains(' + x + '));'); }
        if (s.charAt(0) === 'R') { held = held.filter(function (y) { return y !== x; }); gone.push(x); py.push('waiting.remove(' + x + ')'); jv.push('waiting.remove(' + x + ');'); }
        if (s.charAt(0) === 'A') { if (!has(held, x)) held.push(x); py.push('waiting.add(' + x + ')'); jv.push('waiting.add(' + x + ');'); }
      });
      py.push('print(sorted(waiting))'); jv.push('System.out.println(new TreeSet<>(waiting));');
      var end = ord(held), away = gone.filter(function (x) { return !has(held, x); }), last = held[held.length - 1];
      // the rows of the last part belong to another set, so that they do not show what the program prints
      var ALLOW = ['allowed', 'not allowed'], later = r.sample(range(1, 41).filter(function (x) { return !has(t, x); }), 4), guest = later.pop(), turned = r.pick([[1, 0, 2], [2, 0, 1], [1, 2, 0], [0, 2, 1]]).map(function (i) { return ord(later)[i]; });
      var drop = r.pick(later), twice = r.pick(later), again = r.shuffle(later), lacks = r.shuffle(later.filter(function (x) { return x !== drop; })), more = r.shuffle(later);
      again.splice(r.int(0, 3), 0, twice); more.splice(r.int(0, 3), 0, guest);
      var rows = r.sample([   // [the row, allowed or not, the hint]
        [again, 1, 'How often can a set hold table ' + twice + '?'], [lacks, 1, 'Is every table of the set in this row?'], [more, 1, 'Is each of these tables in the set?']
      ], r.int(1, 2));
      rows = r.shuffle(rows.concat(r.sample([[turned, 0, 'Does a set remember which table came first?'], [ord(later), 0, 'Does a set keep an order? Then which orders can come?']], 3 - rows.length)));
      return {
        spec: { use: py, java: jv, later: later, rows: rows.map(function (x) { return x[0]; }) },
        stem: [
          P('Each table of a restaurant has a button that calls a waiter. A program keeps a set of the tables that wait. When a waiter has been at a table, the program takes it out of the set.'),
          BOTH(py, jv)
        ],
        parts: [
          part('What is printed first', [[num('the number', size, [
            [calls.length, 'That is how often a button was pressed. What does a second call of one table do to the set?'], [first, 'That is after the loop. Does the set change before the first `print`?'], [size - 1, 'Write down the set after each line, up to the first `print`.'], [size + 1, 'Write down the set after each line, up to the first `print`.'], [size + 2, 'Write down the set after each line, up to the first `print`.']
          ])]]),
          part('What is printed then (Java writes `true` or `false`)', [[pick('the value', TRUTH, TRUTH[found ? 0 : 1], [[TRUTH[found ? 1 : 0], 'Write down what is in the set when this line runs. Is ' + asked + ' among them?']])]]),
          part('What is printed last', [[seq('the tables, as they are printed', end, [
            [held, 'The program prints the set in a certain way. Read its last line.'], [end.slice().reverse(), 'Which table comes first in a sorted row?'], [ord(end.concat(away)), 'A waiter has been at table ' + away[0] + '. Does it call again after that?'],
            [ord(end.concat([last])), 'A set holds each table once.'], [end.filter(function (x) { return x !== last; }), 'Go through the last lines again. Which tables come in there?'], [ord(calls), 'That is the list of calls. What is in the set at the end?']
          ])]]),
          part('Later the set holds tables ' + later.slice(0, 2).join(', ') + ' and ' + later[2] + ', and a loop prints them one after the other. Do the rules of a set allow these rows?', [rows.map(function (x) { return pick(x[0].join(', '), ALLOW, ALLOW[x[1]], [[ALLOW[1 - x[1]], x[2]]]); })], {
            why: 'The loop meets each of the three tables once, and nothing is said about the order.'
          })
        ]
      };
    }
  });

  // ---------- question 4: the missing test of a loop ----------
  // Six questions that the loop can answer, 10 times each. It goes through one of three sets, and the line that is missing tests the other two
  // test: [is the item in the second set?, the word between, is it in the third set?]. signs: the same set, with the sign outside and inside the brackets
  var WANTED = {
    both: { test: [true, 'and', true], says: function (x, y, z) { return 'the ' + x + ' bells that are both ' + y + ' and ' + z; }, signs: [CAP, CAP] },
    one: { test: [true, 'and', false], says: function (x, y, z) { return 'the ' + x + ' bells that are ' + y + ' and not ' + z; }, signs: [CAP, LESS] },
    other: { test: [false, 'and', true], says: function (x, y, z) { return 'the ' + x + ' bells that are ' + z + ' and not ' + y; }, signs: [CAP, LESS, 'turned'] },
    none: { test: [false, 'and', false], says: function (x, y, z) { return 'the ' + x + ' bells that are neither ' + y + ' nor ' + z; }, signs: [LESS, CUP] },
    any: { test: [true, 'or', true], says: function (x, y, z) { return 'the ' + x + ' bells that are ' + y + ' or ' + z + ', or both'; }, signs: [CAP, CUP] },
    spare: { test: [false, 'or', false], says: function (x, y, z) { return 'the ' + x + ' bells, without those that are both ' + y + ' and ' + z; }, signs: [LESS, CAP] }
  };
  var JAVA_WORD = { and: '&&', or: '||' }, TURN = { and: 'or', or: 'and' };
  function passes(test, inY, inZ) { var a = inY === test[0], b = inZ === test[2]; return test[1] === 'and' ? a && b : a || b; }
  function signed(s, x, y, z) { return x + ' ' + s[0] + ' (' + (s[2] ? z : y) + ' ' + s[1] + ' ' + (s[2] ? y : z) + ')'; }
  function asks(set, yes, java) {   // the ways to write one test
    var c = set + '.contains(bell)', out = java ? (yes ? [c] : ['!' + c, '!(' + c + ')']) : yes ? ['bell in ' + set] : ['bell not in ' + set, 'not bell in ' + set, 'not (bell in ' + set + ')'];
    return out.concat(out.map(function (x) { return '(' + x + ')'; }));
  }
  function joined(y, z, test, java) {   // two tests and the word between them, in either order
    var out = [], word = ' ' + (java ? JAVA_WORD[test[1]] : test[1]) + ' ';
    asks(y, test[0], java).forEach(function (a) { asks(z, test[2], java).forEach(function (b) { out.push(a + word + b, b + word + a); }); });
    return out;
  }
  function lines4(y, z, want) {   // every line that passes the right bells: the two tests, their opposites behind one "not", or one test on a set that an operation makes
    var t = want.test, turned = [!t[0], TURN[t[1]], !t[2]], a = want.signs[2] ? z : y, b = want.signs[2] ? y : z, yes = want.signs[0] === CAP;
    var op = { '\u2229': '&', '\u222a': '|', '\u2212': '-' }[want.signs[1]], name = OPS[op].word, sets = (op === '-' ? [[a, b]] : [[a, b], [b, a]]), made = [];
    sets.forEach(function (s) { var e = s[0] + ' ' + op + ' ' + s[1]; made.push(e, '(' + e + ')', s[0] + '.' + name + '(' + s[1] + ')'); });
    var py = joined(y, z, t).concat(joined(y, z, turned).map(function (x) { return 'not (' + x + ')'; }));
    made.forEach(function (e) { py = py.concat(yes ? ['bell in ' + e] : ['bell not in ' + e, 'not bell in ' + e, 'not (bell in ' + e + ')']); });
    var jv = joined(y, z, t, true).concat(joined(y, z, turned, true).map(function (x) { return '!(' + x + ')'; }));
    return [].concat.apply([], py.map(function (x) { return ['if ' + x + ':', 'if (' + x + '):']; })).concat(jv.map(function (x) { return 'if (' + x + ') {'; }));
  }
  function plain4(y, z, t, java) {   // the line as the page shows it
    return java ? 'if (' + (t[0] ? '' : '!') + y + '.contains(bell) ' + JAVA_WORD[t[1]] + ' ' + (t[2] ? '' : '!') + z + '.contains(bell)) {' : 'if bell ' + (t[0] ? '' : 'not ') + 'in ' + y + ' ' + t[1] + ' bell ' + (t[2] ? '' : 'not ') + 'in ' + z + ':';
  }
  kind('B4.1.5', {
    id: 'line', q: 4, land: 2, form: 'Zhng it', tag: 'the question that the method answers', keeps: 'the walk and the result',
    list: [].concat.apply([], Object.keys(WANTED).map(function (w, i) { return range(0, 10).map(function (k) { return [w, (k + i) % 3]; }); })),
    make: function (r, it) {
      var names = ['polished', 'tuned', 'sold'], x = names[it[1]], y = names[it[1] === 0 ? 1 : 0], z = names[it[1] === 2 ? 1 : 2], want = WANTED[it[0]];
      // g: the bells in x only, in x and y, in x and z, in all three, in y only, in z only, in y and z only
      var more = { none: 0, one: 1, other: 2, both: 3 }[it[0]], g = cut(r, [0, 1, 2, 3].map(function (k) { return r.int(1, 2) + (k === more ? 1 : 0); }).concat([r.int(1, 2), 1, 1]), 11, 69), sets = {};
      sets[x] = ord(g[0].concat(g[1], g[2], g[3])); sets[y] = ord(g[1].concat(g[3], g[4], g[6])); sets[z] = ord(g[2].concat(g[3], g[5], g[6]));
      var through = function (w) { return sets[x].filter(function (b) { return passes(WANTED[w].test, has(sets[y], b), has(sets[z], b)); }); }, good = through(it[0]);
      var place = function (b) { var inY = has(sets[y], b), inZ = has(sets[z], b); return inY && inZ ? y + ' and ' + z : inY ? y + ' and not ' + z : inZ ? z + ' and not ' + y : 'neither ' + y + ' nor ' + z; };
      var others = Object.keys(WANTED).filter(function (w) { return w !== it[0]; }), differs = function (set) { return apart(set, good)[0]; };
      var try_ = function (b) { return 'Test the line with bell ' + b + ', which is ' + place(b) + '. Should it come through, and does it?'; };
      var traps = [['if bell ' + (want.test[0] ? '' : 'not ') + 'in ' + y + ' ' + want.test[1] + ' ' + (want.test[2] ? '' : 'not ') + z + ':', 'Python joins two whole tests here. What is tested at the right of `' + want.test[1] + '`?'], ['if bell ' + (want.test[0] ? '' : 'not ') + 'in ' + y + ' ' + want.test[1] + ' ' + (want.test[2] ? '' : 'not ') + 'in ' + z + ':', 'Python joins two whole tests here. Which bell is meant at the right of `' + want.test[1] + '`?']];
      others.forEach(function (w) { var hint = try_(differs(through(w))); traps.push([plain4(y, z, WANTED[w].test), hint], [plain4(y, z, WANTED[w].test, true), hint]); });
      [[y, want.test[0]], [z, want.test[2]]].forEach(function (s) { [[s[1], 'That is one test. What is said about the other set?'], [!s[1], 'That is one test. Does it pass the bells that are wanted?']].forEach(function (k) { traps.push(['if bell ' + (k[0] ? '' : 'not ') + 'in ' + s[0] + ':', k[1]], ['if (' + (k[0] ? '' : '!') + s[0] + '.contains(bell)) {', k[1]]); }); });
      var OPTIONS = ['both', 'one', 'other', 'none', 'any', 'spare'].map(function (w) { return signed(WANTED[w].signs, x, y, z); }), inSigns = signed(want.signs, x, y, z);
      return {
        spec: { polished: sets.polished, tuned: sets.tuned, sold: sets.sold, wanted: want.says(x, y, z), loop: ['result = set()', 'for bell in ' + x + ':', '    # the missing line', '        result.add(bell)'], java: ['Set<Integer> result = new HashSet<>();', 'for (int bell : ' + x + ') {', '    // the missing line', '        result.add(bell);', '    }', '}'] },
        stem: [
          P('A bell maker gives each bell a number. Three sets hold the bells that are polished, those that are tuned and those that are sold.'),
          TABLE(['set', 'bells'], names.map(function (n) { return [n, row(sets[n])]; })),
          P('This loop should find ' + want.says(x, y, z) + '. One line is missing.'),
          BOTH(['result = set()', 'for bell in ' + x + ':', '    # the missing line', '        result.add(bell)'], ['Set<Integer> result = new HashSet<>();', 'for (int bell : ' + x + ') {', '    // the missing line', '        result.add(bell);', '    }', '}'])
        ],
        parts: [
          part('The missing line', [[K.sameWidth([typedCode('the line, in Python or in Java', lines4(y, z, want), traps, plain4(y, z, want.test))])[0]]], { why: 'In Java: `' + plain4(y, z, want.test, true) + '`' }),
          part('What `result` holds after the loop', [[SET('the bells', good, [[sets[x], 'That is the whole set that the loop goes through. Which bells pass the test?'],
            [union(sets[y], sets[z]).filter(function (b) { return passes(want.test, has(sets[y], b), has(sets[z], b)); }), 'The loop goes through `' + x + '` only. Which of these are in it?']]
            .concat(others.map(function (w) { var b = minus(through(w), good)[0]; return [through(w), b ? 'Look at bell ' + b + ', which is ' + place(b) + '. Should it be here?' : 'Every bell here belongs here. Does another one pass the test as well?']; })))]], {
            show: [TABLE(['bell', 'in ' + y, 'in ' + z, 'goes into result'], sets[x].map(function (b) { return [String(b), has(sets[y], b) ? 'yes' : 'no', has(sets[z], b) ? 'yes' : 'no', has(good, b) ? 'yes' : 'no']; }))]
          }),
          part('The same set in signs', [[pick('the set', OPTIONS, inSigns, others.map(function (w) { var b = differs(through(w)); return [signed(WANTED[w].signs, x, y, z), 'Is bell ' + b + ' in that set? Should it be?']; }))]], { why: 'The brackets come first: ' + signed(want.signs, x, y, z).replace(/^.*\((.*)\)$/, '$1') + '.' })
        ]
      };
    }
  });

  // ---------- question 5: the walk of is_subset ----------
  // Four jobs for one box. first, early, late, two: a size is missing (the first one, the second, the last, or two of them). proper, one, equal, empty: nothing is
  function walk(job, box) { var i; for (i = 0; i < job.length; i += 1) if (!has(box, job[i])) return [i + 1, false]; return [job.length, true]; }
  var JOBS = [
    ['early', 'proper', 'equal', 'empty'], ['late', 'proper', 'empty', 'two'], ['first', 'equal', 'late', 'empty'], ['two', 'late', 'equal', 'proper'], ['early', 'equal', 'two', 'empty'], ['late', 'empty', 'proper', 'first'],
    ['late', 'equal', 'first', 'proper'], ['two', 'empty', 'early', 'equal'], ['proper', 'late', 'equal', 'empty'], ['one', 'early', 'late', 'equal'], ['one', 'two', 'empty', 'proper'], ['first', 'two', 'equal', 'empty']
  ];
  var BACK5 = {   // the last part: from what the call did back to the sets. n look-ups or sizes, and the answer
    ended: function (n) { return ['With another job and another box, the call returned `True` after ' + n + ' look-ups', 'sizes that this job needs', n, [[n + 1, 'The call returns `True` when the loop has come to its end. Which size was looked up last?'], [n - 1, 'The call returns `True` when the loop has come to its end. Which size was looked up last?']], 'The loop went through the whole job, with one look-up for each size.']; },
    broke: function (n) { return ['With another job and another box, the call returned `False` after ' + n + ' look-ups', 'sizes looked up that are in the box', n - 1, [[n, 'What did the last look-up find out?'], [0, 'When does the loop go on to the next size?'], [1, 'When does the loop go on to the next size?']], 'Only the last look-up found a size that is not in the box. It ended the walk.']; },
    least: function (n) { return ['Another job needs ' + n + ' sizes. With another box, the call returned `True`', 'sizes in that box, at least', n, [[n + 1, 'May the two sets be equal?'], [n - 1, 'Is each size of the job in the box?'], [1, 'Is each size of the job in the box?'], [0, 'Is each size of the job in the box?']], 'All of the sizes are in the box. It may hold more, and it may hold just these.']; },
    most: function (n) { return ['Another box holds ' + n + ' sizes. With another job, the call returned `True`', 'sizes that this job needs, at most', n, [[n - 1, 'May the two sets be equal?'], [n + 1, 'Is each size of the job in the box?'], [0, 'May the job need some of the sizes? How many, at most?']], 'The two sets may be equal. With one size more, one would be missing from the box.']; },
    longest: function (n) { return ['Another job needs ' + n + ' sizes. With another box, the call returned `False`', 'look-ups, at most', n, [[n - 1, 'Where does the missing size stand in the longest walk?'], [1, 'That is the shortest walk. What is the longest?'], [n + 1, 'How many sizes can the loop go through?']], 'The missing size may be the last one that the loop meets.']; }
  };
  kind('B4.1.5', {
    id: 'walk', q: 5, land: 2, form: 'Trace', tag: 'the first set', keeps: 'the box, and the method',
    list: range(0, 60).map(function (i) { return [JOBS[i % 12], Object.keys(BACK5)[i % 5]]; }),
    make: function (r, it) {
      var g = r.sample([6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 21, 22, 24, 27, 30, 32], 11), box = ord(g.slice(0, r.int(5, 6))), off = g.slice(6), next = 0, LETTERS = ['A', 'B', 'C', 'D'];
      var miss = function () { next += 1; return off[next - 1]; };
      var made = {
        first: function () { return [miss()].concat(r.sample(box, r.int(2, 3))); },
        early: function () { var s = r.sample(box, r.int(3, 4)); s.splice(1, 0, miss()); return s; },
        late: function () { return r.sample(box, r.int(2, 4)).concat([miss()]); },
        two: function () { var s = r.sample(box, 3), at = r.int(1, 2); s.splice(at, 0, miss()); s.splice(r.int(at + 1, 4), 0, miss()); return s; },
        proper: function () { return r.sample(box, r.int(2, box.length - 1)); },
        one: function () { return r.sample(box, 1); },
        equal: function () { var s = r.shuffle(box); return K.sameList(s, box) ? s.slice().reverse() : s; },
        empty: function () { return []; }
      };
      var jobs = r.shuffle(it[0]).map(function (x) { return made[x](); }), back = BACK5[it[1]](r.int(4, 9));
      return {
        spec: { box: box, jobs: jobs, code: IS_SUBSET.py, java: IS_SUBSET.jv, back: [back[0], back[1]] },
        stem: [
          P('A job needs spanners of some sizes, in mm. The call `is_subset(job, box)` tells whether the box has them all.'),
          BOTH(IS_SUBSET.py, IS_SUBSET.jv),
          P('The box holds ' + box.join(', ') + '. The loop takes the sizes of a job in the order in which they stand below. Each test of an item is one look-up.')
        ],
        parts: jobs.map(function (job, i) {
          var w = walk(job, box), lost = job.filter(function (x) { return !has(box, x); });
          return part('Job ' + LETTERS[i] + ' needs ' + (job.length > 1 ? job.join(', ') : job.length ? 'only ' + job[0] : 'no spanner at all'), [[
            num('look-ups', w[0], w[1] ? (job.length ? [[1, 'A size that is in the box does not end the walk.'], [0, 'Each size of the job is looked up until one is missing.'], [box.length, 'The loop goes through the job, and not through the box.'], [job.length + 1, 'How many sizes does the job need?']] : [[1, 'Is there a size to look up?'], [box.length, 'The loop goes through the job, and not through the box.']])
              : [[job.length, 'What does the method do when a size is not there?'], [w[0] - 1, 'The size that is missing was looked up as well.'], [w[0] + 1, 'At which size does the method return?'], [lost.length, 'That is how many sizes are missing. At which size does the method return?'], [1, 'Is the first size in the box? Does the walk end there?'], [box.length, 'The loop goes through the job, and not through the box.']]),
            pick('the call returns', TRUTH, TRUTH[w[1] ? 0 : 1], [[TRUTH[w[1] ? 1 : 0], w[1] ? (job.length === 0 ? 'The loop has nothing to go through. Which line comes after it?' : job.length === box.length ? 'Does a subset have to be smaller? Which size is missing?' : 'Which size of the job is missing from the box?') : 'Is every size of the job in the box?']])
          ]], w[1] ? (job.length ? {} : { why: 'The loop finds no size that is missing, because there is none to look up.' }) : { why: 'The walk ends at ' + job[w[0] - 1] + ', which is not in the box.' });
        }).concat([part(back[0], [[num(back[1], back[2], back[3])]], { why: back[4] })])
      };
    }
  });

  // ---------- question 6: from the results back to the two sets ----------
  // Five ways to know enough, 12 times each: the three sets that are given. Then five times two sets that leave something open, 12 times each
  var RESULT = {
    both: ['red ' + CAP + ' blue', function (a, b) { return inter(a, b); }], red: ['red ' + LESS + ' blue', function (a, b) { return minus(a, b); }], blue: ['blue ' + LESS + ' red', function (a, b) { return minus(b, a); }],
    all: ['red ' + CUP + ' blue', function (a, b) { return union(a, b); }], RED: ['red', function (a) { return a; }], BLUE: ['blue', function (a, b) { return b; }]
  };
  var GIVEN = [['both', 'red', 'all'], ['both', 'blue', 'all'], ['red', 'blue', 'all'], ['RED', 'both', 'all'], ['BLUE', 'both', 'all']];
  var OPEN = [['both', 'all', 'red'], ['RED', 'all', 'blue'], ['red', 'all', 'red'], ['blue', 'all', 'blue'], ['BLUE', 'all', 'red']];   // [two that are known, the circle whose pages are asked about]
  kind('B4.1.5', {
    id: 'back', q: 6, land: 2, form: 'Gostan', tag: 'the direction', keeps: 'two sets in two circles',
    list: range(0, 60).map(function (i) { return [GIVEN[i % 5], OPEN[(i + Math.floor(i / 5)) % 5]]; }),
    make: function (r, it) {
      var g = cut(r, [r.int(1, 3), r.int(2, 3), r.int(1, 3)], 11, 98), red = union(g[0], g[1]), blue = union(g[1], g[2]), all = union(red, blue), given = it[0], open = it[1];
      var PARTS = { red: ['only the red pen marked', g[0]], both: ['both pens marked', g[1]], blue: ['only the blue pen marked', g[2]] }, known = function (x) { return [RESULT[x][0], row(RESULT[x][1](red, blue))]; };
      var left = ['red', 'both', 'blue'].filter(function (x) { return !has(given, x); });
      var hint = function (x) { return one(PARTS[x][1], 'That page is in ', 'Those pages are in ') + RESULT[x][0] + '.'; };
      var first = left.map(function (x) {
        return SET('pages that ' + PARTS[x][0], PARTS[x][1], ['red', 'both', 'blue'].filter(function (y) { return y !== x; }).map(function (y) { return [PARTS[y][1], hint(y)]; }).concat([[all, 'That is the union. Which of these pages are in this part?'], [red, 'Some of these pages have both marks, or only the red one. Which part is asked for?'], [blue, 'Some of these pages have both marks, or only the blue one. Which part is asked for?']]));
      });
      var two = [['red', red, g[0], blue], ['blue', blue, g[2], red]].filter(function (s) { return !has(given, s[0].toUpperCase()); }).map(function (s) {
        return SET(s[0], s[1], [[s[2], one(s[2], 'That page has the ', 'Those pages have the ') + s[0] + ' mark only. Which pages have it as well?'], [all, 'That is the union.'], [s[3], 'That is the other circle.'], [g[1], 'That is the intersection. Which pages are in `' + s[0] + '` alone?']]);
      });
      var unsure = open[0] === 'both' ? apart(red, blue) : open[2] === 'blue' ? red : blue, colour = open[2];
      return {
        spec: { given: given.map(known), open: [open.slice(0, 2).map(function (x) { return RESULT[x][0]; }), colour] },
        stem: [
          P('Two people read one book and look for mistakes, the first with a red pen and the second with a blue pen. `red` and `blue` are the sets of the pages that they marked. Three sets are known:'),
          TABLE(['set', 'pages'], given.map(known)),
          CIRCLES(['red', 'blue'], red, blue, { ask: { first: 3, both: 3, second: 3 } })
        ],
        parts: [
          part(first.length > 1 ? 'Two parts of the circles' : 'One part of the circles', [first]),
          part(two.length > 1 ? 'The two sets' : 'The other set', [two], { show: [CIRCLES(['red', 'blue'], red, blue)] }),
          part('Somebody knows only the sets ' + open.slice(0, 2).map(function (x) { return x === x.toUpperCase() ? '`' + RESULT[x][0] + '`' : RESULT[x][0]; }).join(' and ') + ', and asks which pages are in `' + colour + '`. For some pages the answer stays open', [[SET('the pages that stay open', unsure, [
            [all, 'For some of these pages the two sets tell it. Go through them one by one.'], [g[1], open[0] === 'both' ? 'Those are in both sets, and the intersection says so.' : 'Are these the only pages that can be in both sets?'], [minus(all, unsure), one(minus(all, unsure), 'For that page', 'For those pages') + ' the two sets tell it. What about the others?'], [colour === 'red' ? g[2] : g[0], 'Are there other pages for which the two sets do not tell it?'], [colour === 'red' ? g[0] : g[2], 'Are there other pages for which the two sets do not tell it?']
          ])]], { why: open[0] === 'both' ? 'The other pages are in one of the two sets. The union does not say in which.' : 'Each of these pages is in `' + (colour === 'red' ? 'blue' : 'red') + '`. It may be in `' + colour + '` as well, and the two sets do not say so.' })
        ]
      };
    }
  });

  // ---------- question 9: from Python to Java ----------
  // Two different operations in a row, all six pairs, in three forms: the Java works on the first set itself (24 times), on a copy for its first
  // change (18), or on a second name that is no copy (18). In 28 questions the two programs print different numbers
  var DANCES = ['ballet', 'bolero', 'foxtrot', 'jive', 'mambo', 'polka', 'rumba', 'salsa', 'samba', 'swing', 'tango', 'tap', 'waltz', 'zouk'];
  var PAIRS9 = [['&', '|'], ['&', '-'], ['|', '&'], ['|', '-'], ['-', '&'], ['-', '|']];
  var YES = ['yes', 'no'];
  kind('B4.1.5', {
    id: 'java', q: 9, land: 3, form: 'Translate', tag: 'the language', keeps: 'two sets and two operations',
    list: [].concat.apply([], [['self', 4], ['copy', 3], ['name', 3]].map(function (how) { return mix(PAIRS9.map(function (p) { return [[how[0]].concat(p), how[1]]; })); })),
    make: function (r, it) {
      var how = it[0], one = it[1], two = it[2], n = r.sample([1, 2, 3, 4], 3), d = r.sample(DANCES, n[0] + n[1] + n[2]), g = [d.slice(0, n[0]), d.slice(n[0], n[0] + n[1]), d.slice(n[0] + n[1])];
      var north = union(g[0], g[1]), south = union(g[1], g[2]), p1 = OPS[one].f(north, south), p2 = OPS[two].f(north, south), on = how === 'self' ? 'north' : 'copy';
      var start = how === 'copy' ? north : p1, end = OPS[two].f(start, south);   // north before its own line, and after it
      var py = ['print(len(north ' + one + ' south))', 'print(len(north ' + two + ' south))'];
      var jv = (how === 'self' ? [] : ['Set<String> copy = ' + (how === 'copy' ? 'new HashSet<>(north)' : 'north') + ';']).concat([on + '.' + OPS[one].java + '(south);', 'System.out.println(' + on + '.size());', 'north.' + OPS[two].java + '(south);', 'System.out.println(north.size());']);
      var op = ['&', '|', '-'].filter(function (x) { return x !== one && x !== two; })[0], inSigns = { '&': CAP, '|': CUP, '-': LESS }[op];
      var asked = r.shuffle([r.pick(g[0]), r.pick(g[1]), r.pick(g[2])]), METHODS = ['copy.addAll(south);', 'copy.retainAll(south);', 'copy.removeAll(south);', 'copy.containsAll(south);'], rightLine = 'copy.' + OPS[op].java + '(south);';
      var count = function (x, y) { return [x.length + y.length, 'How often does a set hold a dance that both schools teach?']; };
      var DOES = { '&': 'keeps the dances that are in both sets', '|': 'brings in the dances of `south`', '-': 'takes out the dances of `south`' };
      return {
        spec: { north: north, south: south, py: py, java: jv, asked: asked, want: 'north ' + inSigns + ' south' },
        stem: [
          P('Two dance schools want to become one. The sets `north` and `south` hold the dances that each of them teaches.'),
          TABLE(['set', 'dances'], [['north', row(north)], ['south', row(south)]]),
          P('Each program starts with these two sets.'),
          LINES(py, 'Python'), { t: 'code', lang: 'java', lines: jv, cap: 'Java' }
        ],
        parts: [
          part('What the Python prints', [[
            num('first', p1.length, [[p2.length, 'Is that what the first line prints?'], [north.length, 'That is `north` alone.'], [south.length, 'That is `south` alone.'], count(north, south)]),
            num('then', p2.length, [[OPS[two].f(p1, south).length, 'Does the first line of the Python change `north`?'], [p1.length, 'Is that what the second line prints?'], [north.length, 'That is `north` alone.'], [south.length, 'That is `south` alone.'], count(north, south)])
          ]]),
          part('What the Java prints', [[
            num('first', p1.length, [[north.length, 'The line before this `println` has changed a set. What is in it now?'], [south.length, 'That is `south`. Which set is counted?'], [end.length, 'Is that what the first `println` prints?'], count(north, south)]),
            num('then', end.length, [[how === 'copy' ? OPS[two].f(p1, south).length : p2.length, how === 'copy' ? 'Was `north` changed before this line, or only the copy?' : how === 'name' ? 'Is `copy` another set, or another name for `north`?' : 'Was `north` still whole when its second change came?'], [p1.length, 'Is that what the second `println` prints?'], [north.length, 'What has the line before this `println` done to `north`?'], [south.length, 'That is `south`. Which set is counted?'], count(start, south)])
          ]], {
            why: how === 'self' ? 'The first line changes `north` itself, and the second change starts from what is left in it.' : how === 'copy' ? 'The first change is made to a copy, so `north` is still whole when its own change comes.' : 'The first line makes no copy. `copy` is a second name for `north`, so both changes are made to one set.'
          }),
          part('After the Java: is the dance in `north`?', [asked.map(function (x) { var yes = has(end, x); return pick(x, YES, YES[yes ? 0 : 1], [[YES[yes ? 1 : 0], 'Follow ' + x + ' through each line that changes `north`.']]); })], { why: 'After its last change `north` holds ' + (end.length ? row(end) : 'nothing') + '.' }),
          part('In another program `copy` is a real copy of `north`. Which line turns it into north ' + inSigns + ' south?', [[pick('the line', METHODS, rightLine, METHODS.filter(function (m) { return m !== rightLine; }).map(function (m) {
            var k = Object.keys(OPS).filter(function (x) { return m === 'copy.' + OPS[x].java + '(south);'; })[0];
            return [m, k ? 'That line ' + DOES[k] + '. Is that the set?' : 'That line asks a question, and it changes nothing.'];
          }))]])
        ]
      };
    }
  });
});
