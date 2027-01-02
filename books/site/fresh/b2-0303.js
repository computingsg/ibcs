/* The fresh questions of unit B2.3.3, Loops. Only the page of this unit loads this script: see "Fresh questions" in site/README.md.
   Each answer comes from the few lines of JavaScript beside its kind, and tools/fresh_answers.py works it out again by running the
   printed Python. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, seq = K.seq, said = K.said, sameWidth = K.sameWidth, nf = K.nf, many = K.many,
    range = K.range, sameList = K.sameList, P = K.P, TABLE = K.TABLE, LINES = K.LINES, QS = K.QS, CAN = K.CAN, BOTH = K.BOTH;

  // the listings that the unit prints: tools/check-site.js compares each with typeset/gen/b2-0303.json. The last line gives the names there, where they differ
  var PY = {
    letters: ['batter = 90', 'made = 0', 'while batter >= 20:', '    batter = batter - 20', '    made = made + 1', 'print(made, batter)'],
    wafers: ['batter = 90', 'for wafer in range(1, 5):', '    batter = batter - 20', '    print(wafer, batter)'],
    toast: ['colour = 0', 'while True:', '    colour = colour + 40', '    if colour >= 100:', '        break', 'print(colour)'],
    moulds: ['batter = 130', 'made = 0', 'while batter >= 20:', '    for mould in range(4):', '        batter = batter - 20', '        made = made + 1', 'print(made, batter)'],
    half: ['left = 60', 'days = 0', 'while left > 1:', '    left = left // 2', '    days = days + 1', 'print(days, left)'],
    garland_a: ['line = ""', 'for flower in range(5):', '    line = line + "o-"', 'print(line)'],
    garland_b: ['line = "o"', 'for flower in range(4):', '    line = line + "-o"', 'print(line)'],
    yusheng: ['plate = ["carrot", "radish", "fish", "pomelo", "peanuts", "crisps"]', 'wishes = 0', 'for item in plate:', '    if item == "fish":', '        continue', '    wishes = wishes + 1', 'print(wishes)']
  };
  var JV = { // the Java that the book prints beside the Python
    letters: ['int batter = 90;', 'int made = 0;', 'while (batter >= 20) {', '    batter = batter - 20;', '    made = made + 1;', '}', 'System.out.println(made + " " + batter);'],
    wafers: ['int batter = 90;', 'for (int wafer = 1; wafer < 5; wafer++) {', '    batter = batter - 20;', '    System.out.println(wafer + " " + batter);', '}'],
    toast: ['int colour = 0;', 'do {', '    colour = colour + 40;', '} while (colour < 100);', 'System.out.println(colour);']
  };
  var CODE = K.listings('B2.3.3', PY, JV, { py: { wafers: 'py_count' }, jv: { wafers: 'jv_count' } });

  if (PY.letters[0] !== 'batter = 90' || PY.letters[2] !== 'while batter >= 20:' || PY.wafers[1] !== 'for wafer in range(1, 5):' || PY.toast[0] !== 'colour = 0' || PY.half[0] !== 'left = 60' || PY.moulds[3] !== '    for mould in range(4):') throw new Error('the loops of B2.3.3 are not the ones that the page prints');
  var LADLE = 20;   // every pass of the page's loop takes a ladle of 20 ml
  // the bowl program of the first page. test: another test for line 3, as a function of the batter
  function scoop(bowl, test) {
    var batter = bowl, made = 0, asked = 1;
    test = test || function (b) { return b >= LADLE; };
    while (test(batter)) { batter -= LADLE; made++; asked++; if (asked > 500) throw new Error('a loop that does not end'); }
    return { asked: asked, passes: made, made: made, batter: batter };
  }
  function withBowl(lines, bowl) { var out = lines.slice(); out[0] = out[0].replace('batter = 90', 'batter = ' + bowl); return out; }
  var BOWLS_REST = [35, 55, 65, 70, 75, 85, 95, 105, 110, 115, 125, 135, 145, 150, 155, 165, 170, 175, 185, 190];   // a part of a ladle is left over. The page's own bowls are not here: 90, 50, 130, 40, 15, 30
  var BOWLS_EVEN = [20, 60, 80, 100, 120, 140, 160, 180];   // nothing is left over
  var BOWLS_LOW = [5, 8, 10, 12, 16, 18, 19];               // less than one ladle

  kind('B2.3.3', {
    id: 'bowl', q: 1, land: 1, form: 'Trace', tag: 'the bowl', keeps: 'the six lines and the ladle of 20 ml', of: 60,
    make: function (r) {
      var bowls = r.shuffle([r.pick(BOWLS_REST), r.pick(BOWLS_EVEN), r.pick(BOWLS_LOW)]);
      var low = bowls.filter(function (b) { return b < LADLE; })[0];
      var row = function (b) {
        var s = scoop(b), rest = b % LADLE, small = b < LADLE;
        return [
          num(b + ' ml: tests asked', s.asked, [[s.passes, small ? 'The test is asked once. It is false, so the body never runs.' : 'The test that turns out false is asked too: one more than the passes.'], [s.asked + 1, 'The test is asked before every pass, and once more at the end.']]),
          num(b + ' ml: passes', s.passes, [small ? [1, b + ' is less than 20, so the first test is false. The body never runs.'] : rest ? [s.passes + 1, 'After ' + many(s.passes, 'pass', 'passes') + ', ' + rest + ' ml is left. That is less than a ladle, so the test is false.'] : [s.passes - 1, 'With exactly 20 ml left, `batter >= 20` is still true: one more pass.']]),
          num(b + ' ml: it prints `made`', s.made, [small ? [1, 'The body never runs, so `made` is still 0.'] : rest ? [s.made + 1, 'The last ' + rest + ' ml is less than a ladle: no love letter comes from it.'] : [s.made - 1, 'With exactly 20 ml left, the test is still true: one more love letter.']]),
          num(b + ' ml: it prints `batter`', s.batter, [small ? [0, 'The body never runs, so the bowl still holds ' + b + ' ml.'] : null, small ? [b - LADLE, 'The first test is false, so nothing is taken from the bowl.'] : null,
            !small && !rest ? [LADLE, 'With exactly 20 ml left, the test is still true: one more pass, and 0 is left.'] : null, !small && rest ? [rest - LADLE, 'When ' + rest + ' ml is left, the test is false. The loop stops there.'] : null])
        ];
      };
      return {
        spec: { bowls: bowls },
        stem: [P('Three more bowls of batter. For each bowl, put its number in line 1 and follow the program from its first test.'), CODE('letters')],
        parts: [
          part('The three bowls', bowls.map(row), { why: 'Every pass takes 20 ml and makes one love letter. The test is asked before every pass, and once more at the end, when it is false.' }),
          part('One bowl is too small', [[pick('the bowl for which the body never runs', bowls.map(function (b) { return b + ' ml'; }), low + ' ml',
            bowls.filter(function (b) { return b !== low; }).map(function (b) { return [b + ' ml', 'For this bowl the first test, `' + b + ' >= 20`, is true: the body runs.']; }))]])
        ]
      };
    }
  });

  // other ways to write the test of line 3. A bowl holds a whole number of ml, 20 or more.
  // differs: the bowls for which the program then prints other numbers: multiples of 20 (even), the other bowls (rest), or none
  var LOOP_TESTS = [
    { t: 'batter > 20', differs: 'even', f: function (b) { return b > 20; }, why: 'is false when exactly 20 ml is left, so one ladle of batter stays in the bowl' },
    { t: 'batter >= 21', differs: 'even', f: function (b) { return b >= 21; }, why: 'is false when exactly 20 ml is left, so one ladle of batter stays in the bowl' },
    { t: 'batter > 0', differs: 'rest', f: function (b) { return b > 0; }, why: 'is true while anything is left, so the last pass takes 20 ml from a bowl that holds less, and `batter` ends below 0' },
    { t: 'batter >= 1', differs: 'rest', f: function (b) { return b >= 1; }, why: 'is true while anything is left, so the last pass takes 20 ml from a bowl that holds less, and `batter` ends below 0' },
    { t: 'batter > 19', differs: 'none', f: function (b) { return b > 19; }, why: 'is the same test: for whole numbers, "more than 19" means "20 or more"' },
    { t: '20 <= batter', differs: 'none', f: function (b) { return 20 <= b; }, why: 'is the same comparison, read from the other side' },
    { t: 'not batter < 20', differs: 'none', f: function (b) { return !(b < 20); }, why: 'is the same test: "not less than 20" means "20 or more"' },
    { t: 'batter - 20 >= 0', differs: 'none', f: function (b) { return b - 20 >= 0; }, why: 'is the same test, with 20 taken from both sides' }
  ];
  var DIFFERS = { even: 'for a bowl that is a multiple of 20 ml', rest: 'for a bowl that is not a multiple of 20 ml', none: 'for no bowl' };
  kind('B2.3.3', {
    id: 'test', q: 2, land: 1, form: 'Like that also can?', tag: 'the test', keeps: 'the first worked example, but for its test', of: 60,
    make: function (r) {
      var first = r.pick(LOOP_TESTS), second = r.pick(LOOP_TESTS.filter(function (x) { return x.differs !== first.differs; }));
      var bowl = r.bool() ? r.pick(BOWLS_EVEN.slice(1)) : r.pick(BOWLS_REST), page = scoop(bowl), marks = [];
      [first, second].forEach(function (x) {
        var s = scoop(bowl, x.f), other = s.made !== page.made;
        var hint = 'That is what the page\'s program prints. `' + x.t + '` ' + x.why + '.';
        marks.push([
          num('`' + x.t + '`: it prints `made`', s.made, [other ? [page.made, hint] : null]),
          num('`' + x.t + '`: it prints `batter`', s.batter, [other ? [page.batter, hint] : null])
        ]);
        marks.push([pick('`' + x.t + '`: it prints other numbers than the page\'s program', [DIFFERS.even, DIFFERS.rest, DIFFERS.none], DIFFERS[x.differs], [
          x.differs === 'even' ? [DIFFERS.rest, 'When less than a ladle is left, both tests are false. Try a bowl that leaves exactly 20 ml.'] : [DIFFERS.even, x.differs === 'rest' ? 'When 0 is left, both tests are false. Try a bowl that leaves a part of a ladle.' : 'When exactly 20 ml is left, `' + x.t + '` is true, as the page\'s test is.'],
          x.differs === 'none' ? [DIFFERS.rest, 'When less than 20 ml is left, `' + x.t + '` is false, as the page\'s test is.'] : [DIFFERS.none, x.differs === 'even' ? 'Try a bowl of 60 ml. When exactly 20 ml is left, `' + x.t + '` is false, and the page\'s test is true.' : 'Try a bowl of 70 ml. When 10 ml is left, `' + x.t + '` is still true, and 20 ml more is taken.']
        ])]);
      });
      return {
        spec: { bowl: bowl, tests: [first.t, second.t] },
        stem: [
          P('Two cousins write the test of line 3 in other ways: `while ' + first.t + ':` and `while ' + second.t + ':`. Like that also can? A bowl holds a whole number of ml, 20 or more. This bowl holds ' + bowl + ' ml.'),
          LINES(withBowl(PY.letters, bowl), 'Python: the page\'s program with this bowl')
        ],
        parts: [part('What each cousin\'s program does', marks, { why: '`' + first.t + '` ' + first.why + '. `' + second.t + '` ' + second.why + '.' })]
      };
    }
  });

  var LOOP_KNOWN = ['fold each of the 60 love letters in a tin', 'stick a label on each of 3 tins', 'add up the counts of four evenings', 'write a tag for each of 12 orders'];
  var LOOP_DEPENDS = ['toast a wafer until it is golden', 'scoop while the bowl holds a ladle or more', 'fan the charcoal until it glows', 'take orders until the batter runs out'];
  var FOR_FAULTS = ['takes batter that the bowl does not hold', 'stops with a ladle or more still in the bowl', 'makes as many as the other program'];
  kind('B2.3.3', {
    id: 'loop', q: 3, land: 1, form: 'Compare', tag: 'the loop', keeps: 'the two programs, with another bowl', of: 60,
    make: function (r) {
      var size = r.pick(['low', 'low', 'low', 'low', 'high', 'high', 'high', 'high', 'equal']);
      var bowl = size === 'low' ? r.pick([10, 20, 25, 35, 45, 55, 60, 65, 70, 75]) : size === 'high' ? r.pick([100, 105, 110, 120, 125, 140, 150, 160]) : r.pick([80, 85, 95]);
      var w = scoop(bowl), left = bowl - 4 * LADLE, fault = FOR_FAULTS[left < 0 ? 0 : left >= LADLE ? 1 : 2];
      var jobs = r.shuffle([r.pick(LOOP_KNOWN), r.pick(LOOP_DEPENDS)]);
      var blind = 'The `for` loop does not look at the bowl. Its header fixes four passes.';
      return {
        spec: { bowl: bowl, jobs: jobs },
        stem: [
          P('The counting program and the `while` program get the same bowl: ' + bowl + ' ml.'),
          CODE('wafers', { cap: 'The counting program', edits: [['batter = 90', 'batter = ' + bowl]], java: [['batter = 90', 'batter = ' + bowl]], mark: [] }),
          CODE('letters', { cap: 'The `while` program', edits: [['batter = 90', 'batter = ' + bowl]], java: [['batter = 90', 'batter = ' + bowl]], mark: [] })
        ],
        parts: [
          part('With a bowl of ' + bowl + ' ml', [
            [num('the counting program, last line: `wafer`', 4, [[5, 'The count stops before 5.'], w.made !== 4 ? [w.made, blind] : null]),
              num('the counting program, last line: `batter`', left, [w.batter !== left ? [w.batter, 'That is what the `while` loop leaves. ' + blind] : null, [bowl - 5 * LADLE, 'The count stops before 5: four passes.']])],
            [num('the `while` program prints `made`', w.made, [w.made !== 4 ? [4, 'The `while` loop asks the bowl before every pass. It does not count to four.'] : null]),
              num('the `while` program prints `batter`', w.batter, [w.batter !== left ? [left, 'The `while` loop asks the bowl before every pass, and stops when less than a ladle is left.'] : null])],
            [pick('the counting program', FOR_FAULTS, fault, [
              left < 0 ? null : [FOR_FAULTS[0], 'After four passes, ' + left + ' ml is left. Nothing was taken that the bowl did not hold.'],
              left >= LADLE ? null : [FOR_FAULTS[1], left < 0 ? 'It ends below 0: it took more than the bowl held.' : 'After four passes, ' + left + ' ml is left. That is less than a ladle.'],
              left >= 0 && left < LADLE ? null : [FOR_FAULTS[2], 'The `while` program makes ' + w.made + ', and the counting program always makes 4.']
            ])]
          ], { why: 'The header of the `for` loop fixes four passes before the loop starts. The `while` loop asks its test before every pass, so the bowl decides.' }),
          part('Which loop suits each job better?', [jobs.map(function (job) {
            var known = LOOP_KNOWN.indexOf(job) >= 0;
            return pick(job, ['for', 'while'], known ? 'for' : 'while', [[known ? 'while' : 'for', known ? 'The number of passes is known before the loop starts. A `for` loop counts them.' : 'Nobody knows the number of passes before the loop starts. A `while` loop asks its test before every pass.']]);
          })])
        ]
      };
    }
  });

  // a header that the page does not print, with the values that its variable takes
  function headerPy(r, shape) {
    var x = r.pick(['wafer', 'tin', 'fold', 'mould', 'row']), a = 0, b, s = 1, vals = [], i, text;
    if (shape === 'n') { b = r.pick([3, 4, 6, 7, 8, 9]); text = 'range(' + b + ')'; }
    else if (shape === 'ab') { a = r.int(1, 4); b = a + r.int(3, 7); if (a === 1 && b === 5) b = 6; text = 'range(' + a + ', ' + b + ')'; }
    else { s = r.pick([2, 5, 10, 20]); a = r.pick([0, s]); b = a + s * (r.int(3, 6) - 1) + r.int(1, s); text = 'range(' + a + ', ' + b + ', ' + s + ')'; }
    for (i = a; i < b; i += s) vals.push(i);
    return { lang: 'Python', text: 'for ' + x + ' in ' + text + ':', vals: vals, shape: shape, x: x, a: a, b: b, s: s };
  }
  function headerJava(r, shape) {
    var x = r.pick(['tin', 'left', 'wafer', 'row', 'fold']), a, b, s = 1, vals = [], i, test, step;
    if (shape === 'le') { a = r.int(0, 3); b = a + r.int(3, 6); for (i = a; i <= b; i++) vals.push(i); test = ' <= '; step = '++'; }
    else if (shape === 'lt') { a = r.int(0, 3); b = a + r.int(3, 7); for (i = a; i < b; i++) vals.push(i); test = ' < '; step = '++'; }
    else if (shape === 'gt') { a = r.int(5, 10); b = r.int(0, a - 4); for (i = a; i > b; i--) vals.push(i); test = ' > '; step = '--'; }
    else if (shape === 'ge') { a = r.int(5, 10); b = r.int(1, a - 3); for (i = a; i >= b; i--) vals.push(i); test = ' >= '; step = '--'; }
    else { s = r.pick([2, 5, 10]); a = r.pick([0, s]); b = a + s * (r.int(3, 6) - 1) + r.int(1, s); for (i = a; i < b; i += s) vals.push(i); test = ' < '; step = ' += ' + s; }
    return { lang: 'Java', text: 'for (int ' + x + ' = ' + a + '; ' + x + test + b + '; ' + x + step + ') {', vals: vals, shape: shape, x: x, a: a, b: b, s: s };
  }
  kind('B2.3.3', {
    id: 'header', q: 4, land: 2, form: 'Predict', tag: 'the header', keeps: 'a body that prints the loop variable', of: 60,
    make: function (r) {
      var py = r.sample(['n', 'ab', 'abs'], 2), jv = r.sample(['le', 'lt', 'gt', 'ge', 'step'], 2);
      var heads = r.shuffle([headerPy(r, py[0]), headerPy(r, py[1])]).concat(r.shuffle([headerJava(r, jv[0]), headerJava(r, jv[1])]));
      var count = 'Write the values out and count them: the first is ';
      var marks = heads.map(function (h, n) {
        var first = h.vals[0], last = h.vals[h.vals.length - 1], passes = h.vals.length, x = '`' + h.x + '`', up = h.shape !== 'gt' && h.shape !== 'ge';
        var beyond = up ? last + h.s : last - 1;
        return [
          num('header ' + (n + 1) + ': first value', first, [h.shape === 'n' ? [1, '`range(' + h.b + ')` starts at 0.'] : null, h.shape === 'gt' || h.shape === 'ge' ? [h.b, 'This loop counts down. It starts at ' + h.a + '.'] : null]),
          num('header ' + (n + 1) + ': last value', last, [
            h.lang === 'Python' ? [h.b, '`range` stops before ' + h.b + '.'] : null,
            h.shape === 'le' ? [h.b - 1, '`<=` lets ' + x + ' reach ' + h.b + '.'] : null,
            h.shape === 'lt' || h.shape === 'step' ? [h.b, 'The loop goes on while ' + x + ' is less than ' + h.b + '. It does not reach ' + h.b + '.'] : null,
            h.shape === 'gt' ? [h.b, 'The loop goes on while ' + x + ' is more than ' + h.b + '. It does not reach ' + h.b + '.'] : null,
            h.shape === 'ge' ? [h.b + 1, '`>=` lets ' + x + ' reach ' + h.b + '.'] : null,
            [beyond, 'After ' + last + ' comes ' + beyond + ', and for ' + beyond + ' the test is false.']
          ]),
          num('header ' + (n + 1) + ': passes', passes, [[passes + 1, count + first + ' and the last is ' + last + '.'], [passes - 1, count + first + ' and the last is ' + last + '.'],
            h.s > 1 ? [h.b - h.a, 'The variable goes up by ' + h.s + ' in every pass, not by 1.'] : null])
        ];
      });
      return {
        spec: { headers: heads.map(function (h) { return { lang: h.lang, text: h.text }; }) },
        stem: [
          P('Only the header changes, and the body prints the loop variable. For each header, give the first value that is printed, the last value, and the number of passes.'),
          TABLE(['header', 'language', 'the first line of the loop'], heads.map(function (h, n) { return [String(n + 1), h.lang, '`' + h.text + '`']; }), '', true)
        ],
        parts: [part('The four headers', marks, { why: 'A header has a start, a test and a step. Python\'s `range(a, b, s)` starts at `a`, goes up by `s`, and stops before `b`. Java writes the three parts out: the loop goes on while its test is true.' })]
      };
    }
  });

  // the gecko's changes to one line of the program of the first page (Python)
  var GECKO_LINES = {
    reset: { says: 'It moves line 2, `made = 0`, into the loop, as the first line of the body.', mark: [3], why: 'In every pass, `made` is set to 0 and then one is added, so it ends at 1. A start value belongs before the loop. Java does not compile this program: a name declared inside the braces of a loop is unknown after them.' },
    after: { says: 'It moves line 5 out of the loop: the line now starts at the left edge.', mark: [5], why: 'Only line 4 is in the loop now. The line that counts runs once, after the loop has ended.' },
    one: { says: 'It changes line 5.', mark: [5], why: 'Line 5 now stores 1 in every pass. To count, it must add to what `made` already holds.' },
    twice: { says: 'It changes line 5.', mark: [5], why: '`made` starts at 0, and 0 + 0 is 0. `made` never leaves 0.' },
    start: { says: 'It changes line 2.', mark: [2], why: 'The count starts one too high, so it ends one too high.' },
    swap: { says: 'It makes lines 4 and 5 change places.', mark: [4, 5], why: 'The two lines of the body do not use each other\'s names, so their order does not matter here. Not every change is a fault.' },
    plus: { says: 'It changes one sign in line 4.', mark: [4], why: '`batter` grows by 20 in every pass, so `batter >= 20` stays true. In Python this loop never ends. In Java it does end, after about 107 million passes: an `int` that passes its largest value turns negative.' },
    lost: { says: 'It changes line 4.', mark: [4], why: 'Line 4 works out `batter - 20` and stores the result nowhere. `batter` never changes, so the test stays true. Java does not compile this line: it is not a statement.' }
  };
  function geckoLines(v, bowl) {
    var L = withBowl(PY.letters, bowl);
    if (v === 'reset') return [L[0], L[2], '    ' + L[1], L[3], L[4], L[5]];
    if (v === 'after') return [L[0], L[1], L[2], L[3], L[4].trim(), L[5]];
    if (v === 'one') L[4] = '    made = 1';
    if (v === 'twice') L[4] = '    made = made + made';
    if (v === 'start') L[1] = 'made = 1';
    if (v === 'swap') return [L[0], L[1], L[2], L[4], L[3], L[5]];
    if (v === 'plus') L[3] = '    batter = batter + 20';
    if (v === 'lost') L[3] = '    batter - 20';
    return L;
  }
  // what `made` and `batter` hold after each of the first passes, and what the program prints (ends: false when it never ends)
  function geckoRun(v, bowl, most) {
    var batter = bowl, made = v === 'start' ? 1 : 0, after = [];
    while (batter >= LADLE && after.length < most) {
      if (v === 'reset') made = 0;
      if (v === 'plus') batter += LADLE; else if (v !== 'lost') batter -= LADLE;
      if (v === 'one') made = 1; else if (v === 'twice') made = made + made; else if (v !== 'after') made = made + 1;
      after.push([made, batter]);
    }
    var ends = batter < LADLE;
    if (ends && v === 'after') made = made + 1;
    return { after: after, ends: ends, made: made, batter: batter };
  }
  var GECKO_DOES = ['prints the same numbers', 'prints other numbers', 'never ends'];
  var GECKO_33 = [];
  ['reset', 'after', 'one', 'twice', 'start', 'swap', 'plus', 'lost'].forEach(function (v) { [60, 70, 80, 100, 110, 120, 150, 170].forEach(function (b) { GECKO_33.push([v, b]); }); });
  kind('B2.3.3', {
    id: 'line', q: 5, land: 2, form: 'Sabo', tag: 'one line', keeps: 'the first worked example, but for one line', bug: true, list: GECKO_33,
    make: function (r, item) {
      var v = item[0], bowl = item[1], g = GECKO_LINES[v], run = geckoRun(v, bowl, 500), page = scoop(bowl), two = run.after[1];
      var does = !run.ends ? GECKO_DOES[2] : run.made === page.made && run.batter === page.batter ? GECKO_DOES[0] : GECKO_DOES[1];
      var whole = [pick('the program', GECKO_DOES, does, GECKO_DOES.filter(function (d) { return d !== does; }).map(function (d) {
        return [d, d === GECKO_DOES[2] ? 'In every pass `batter` goes down by 20, so the test turns false in the end.'
          : d === GECKO_DOES[0] ? (run.ends ? 'The page\'s program prints ' + page.made + ' ' + page.batter + ' for this bowl. Follow the gecko\'s lines for two passes and see what `made` holds.' : 'Follow `batter` for two passes. Does it come nearer to 20?')
          : run.ends ? 'Follow the gecko\'s lines to the end. The numbers come out as before.' : 'Follow `batter` for two passes. Does it come nearer to 20?'];
      }))];
      if (run.ends) whole.push(num('it prints `made`', run.made, [run.made !== page.made ? [page.made, 'That is what the page\'s program prints. ' + g.why.split('. ')[0].replace(/\.$/, '') + '.'] : null]), num('it prints `batter`', run.batter, []));
      else whole.push(num('`batter` after 10 passes', run.after[9][1], [[bowl - 10 * LADLE, 'Look at line 4 again: `batter` does not go down.'], v === 'plus' ? [bowl, 'Line 4 adds 20 in every pass.'] : [bowl + 10 * LADLE, 'Line 4 stores nothing: `batter` stays as it is.']]));
      return {
        spec: { lines: geckoLines(v, bowl), bowl: bowl },
        stem: [P('The gecko changes the first worked example, in Python, in one place. ' + g.says + ' The bowl holds ' + bowl + ' ml.'), LINES(geckoLines(v, bowl), 'Python, after the gecko', g.mark)],
        parts: [
          part('After two passes of the loop', [[
            num('`made`', two[0], [two[0] !== 2 ? [2, v === 'reset' ? 'Every pass starts with `made = 0`. Then one is added.' : v === 'after' ? 'The line that counts is no longer in the loop.' : v === 'one' ? '`made = 1` stores 1. It does not add.' : v === 'twice' ? '0 + 0 is 0.' : '`made` starts at 1 now, so it is one ahead.'] : null]),
            num('`batter`', two[1], [two[1] !== bowl - 2 * LADLE ? [bowl - 2 * LADLE, v === 'plus' ? 'Line 4 now adds 20 in every pass.' : 'Line 4 works out `batter - 20` and stores the result nowhere.'] : null])
          ]]),
          part('The whole run', [whole], { why: g.why })
        ]
      };
    }
  });

  var STOP_REASONS = ['the tin was full', 'the batter ran low', 'both at once'];
  kind('B2.3.3', {
    id: 'second', q: 6, land: 2, form: 'Zhng it', tag: 'a second reason to stop', keeps: 'the first worked example and its ladle', of: 60,
    make: function (r) {
      var tin = r.pick([12, 24, 30, 36, 40, 48]), rest = [0, 5, 10, 15];
      var full = r.bool(0.25) ? LADLE * tin + r.pick(rest) : LADLE * tin + r.pick([100, 140, 200, 260, 300, 400]);
      var low = LADLE * r.int(Math.ceil(tin / 3), tin - 2) + r.pick(rest), bowls = r.shuffle([full, low]);
      var lines = PY.letters.slice();
      lines[2] = 'while batter >= 20 ___ made ___ ' + tin + ':';
      var row = function (b) {
        var made = Math.min(tin, Math.floor(b / LADLE)), batter = b - LADLE * made;
        var why = STOP_REASONS[made === tin && batter < LADLE ? 2 : made === tin ? 0 : 1];
        return [
          num(b + ' ml: it prints `made`', made, [made === tin && Math.floor(b / LADLE) !== tin ? [Math.floor(b / LADLE), 'The tin holds ' + tin + '. The loop stops when `made` reaches ' + tin + '.'] : null, made !== tin ? [tin, 'The batter runs low first: after ' + many(made, 'pass', 'passes') + ', ' + batter + ' ml is left.'] : null]),
          num(b + ' ml: it prints `batter`', batter, [made === tin && batter !== b % LADLE ? [b % LADLE, 'The loop stops at ' + tin + ' love letters. The rest of the batter stays in the bowl.'] : null]),
          pick(b + ' ml: the loop stopped because', STOP_REASONS, why, [
            why === STOP_REASONS[0] ? null : [STOP_REASONS[0], why === STOP_REASONS[2] ? 'The tin is full, and the bowl holds less than a ladle as well: ' + batter + ' ml.' : '`made` ends at ' + made + '. The tin holds ' + tin + '.'],
            why === STOP_REASONS[1] ? null : [STOP_REASONS[1], why === STOP_REASONS[2] ? 'The batter is too low, and `made` has reached ' + tin + ' as well.' : batter + ' ml is left: enough for more.'],
            why === STOP_REASONS[2] ? null : [STOP_REASONS[2], why === STOP_REASONS[0] ? batter + ' ml is left: enough for more. Only the tin stopped the loop.' : '`made` ends at ' + made + ', and the tin holds ' + tin + '. Only the batter stopped the loop.']
          ])
        ];
      };
      return {
        spec: { tin: tin, bowls: bowls, lines: lines },
        stem: [P('Grandma also wants to stop when a tin is full. This tin holds ' + tin + ' love letters. Zhng the test of line 3 in the Python program: it gets a second part.'), LINES(lines, 'Python, with two gaps in line 3', [3])],
        parts: [
          part('Fill the two gaps of line 3', [[
            pick('the first gap', ['and', 'or'], 'and', [['or', 'With `or`, the loop goes on while one of the two tests is still true. It would take batter from a bowl that is too low, or overfill the tin.']]),
            pick('the second gap', ['<', '<=', '==', '>'], '<', [['<=', 'When `made` is ' + tin + ', `made <= ' + tin + '` is still true: one love letter too many.'], ['==', '`made` starts at 0, so `made == ' + tin + '` is false at once. The body never runs.'], ['>', '`made` starts at 0, so `made > ' + tin + '` is false at once. The body never runs.']])
          ]], { why: 'The loop goes on while both things are true: the bowl holds a ladle or more, and the tin still has room. So the two tests are joined by `and`.' }),
          part('The new program with two bowls: put each number in line 1', bowls.map(row)),
          part('After the loop', [[pick('the test that tells the program "the tin is full"', ['made == ' + tin, 'batter < 20', 'made < ' + tin, 'batter >= 20'], 'made == ' + tin, [
            ['batter < 20', 'That says that the batter is too low. The tin may still have room.'], ['made < ' + tin, 'That is true while the tin still has room.'],
            ['batter >= 20', 'When the tin fills just as the batter runs low, this is false, and the tin is still full.']
          ])]], { why: 'A loop with two reasons to stop does not say which one stopped it. The lines after the loop must ask.' })
        ]
      };
    }
  });

  // loops whose body can, or cannot, run no times at all. ask: a name of the loop and a value for which its body does not run
  var RUN_LOOPS = [
    { t: 'while batter >= 20:', lang: 'Python', can: true, why: 'With less than 20 ml in the bowl, the first test is false.', ask: { name: 'batter', o: ['19', '20', '21', '40', 'no value'], a: '19', say: { 'no value': 'With 19 ml, the first test `19 >= 20` is false.', 20: '`>=` is true at exactly 20: one pass.', 21: '21 is 20 or more: the body runs.', 40: '40 is 20 or more: the body runs.' } } },
    { t: 'while made < 60:', lang: 'Python', can: true, why: 'When `made` is already 60 or more, the first test is false.', ask: { name: 'made', o: ['0', '6', '59', '60', 'no value'], a: '60', say: { 'no value': 'With `made` at 60, the first test `60 < 60` is false.', 0: '0 is less than 60: the body runs.', 6: '6 is less than 60: the body runs.', 59: '59 is less than 60: the body runs.' } } },
    { t: 'for tin in range(1, 4):', lang: 'Python', can: false, why: 'The header itself fixes three passes: 1, 2 and 3.' },
    { t: 'for wafer in range(n):', lang: 'Python', can: true, why: 'When `n` is 0, `range(n)` holds no numbers.', ask: { name: 'n', o: ['0', '1', '2', '10', 'no value'], a: '0', say: { 'no value': '`range(0)` holds no numbers, so there is nothing to count through.', 1: '`range(1)` holds one number, 0: one pass.', 2: '`range(2)` holds 0 and 1: two passes.', 10: '`range(10)` holds ten numbers: ten passes.' } } },
    { t: 'for fold in range(2):', lang: 'Python', can: false, why: 'The header itself fixes two passes: 0 and 1.' },
    { t: 'for item in plate:', lang: 'Python', can: true, why: 'An empty list has no items to visit.', ask: { name: 'plate', o: ['[]', '[0]', '[""]', '[[]]', 'no value'], a: '[]', say: { 'no value': 'A list can be empty, `[]`, and then there is no item to visit.', '[0]': 'This list holds one item, the number 0: one pass.', '[""]': 'This list holds one item, a text with no characters: one pass.', '[[]]': 'This list holds one item, an empty list: one pass.' } } },
    { t: 'for count in [52, 0, 61, 47]:', lang: 'Python', can: false, why: 'The list has four items, so the body runs four times. A 0 in the list is still an item.' },
    { t: 'while True:', lang: 'Python', can: false, why: 'The first test is true, so the body starts at least once. Only a `break` in the body ends this loop.' },
    { t: 'do { ... } while (colour < 100);', lang: 'Java', can: false, why: 'The test stands at the bottom: the body has run once before the test is asked.', ask: { name: 'colour', o: ['0', '99', '100', '140', 'no value'], a: 'no value', say: { 0: 'From 0 the body runs, as it does from every value: the test comes after it.', 99: 'From 99 the body runs, as it does from every value: the test comes after it.', 100: '`100 < 100` is false, but the test is asked only after the first pass.', 140: '`140 < 100` is false, but the test is asked only after the first pass.' } } },
    { t: 'for (int tin = 1; tin <= tins; tin++) {', lang: 'Java', can: true, why: 'When `tins` is 0, the first test, `1 <= 0`, is false.', ask: { name: 'tins', o: ['0', '1', '2', '3', 'no value'], a: '0', say: { 'no value': 'With `tins` at 0, the first test `1 <= 0` is false.', 1: '`1 <= 1` is true: one pass.', 2: '`1 <= 2` is true: the body runs.', 3: '`1 <= 3` is true: the body runs.' } } },
    { t: 'while (batter >= 20) {', lang: 'Java', can: true, why: 'With less than 20 ml in the bowl, the first test is false.' },
    { t: 'for (int left = 3; left > 0; left--) {', lang: 'Java', can: false, why: 'The header itself fixes three passes: 3, 2 and 1.' }
  ];
  kind('B2.3.3', {
    id: 'runs', q: 7, land: 2, form: 'Can or not?', tag: 'the kind of loop', keeps: 'the question: can the body run no times at all?', of: 60,
    make: function (r) {
      var rows, ok = false, count = function (f) { return rows.filter(f).length; };
      while (!ok) {
        rows = r.sample(RUN_LOOPS, 5);
        ok = count(function (x) { return x.can; }) >= 2 && count(function (x) { return !x.can; }) >= 2 && count(function (x) { return x.lang === 'Java'; }) >= 1 && count(function (x) { return x.ask; }) >= 1;
      }
      var withAsk = rows.filter(function (x) { return x.ask; }), never = withAsk.filter(function (x) { return !x.can; });
      var asked = never.length && r.bool(0.5) ? never[0] : r.pick(withAsk), at = rows.indexOf(asked) + 1;      // the loop that is asked about can be one that always runs
      var picks = rows.map(function (x, n) { return pick('loop ' + (n + 1), CAN, x.can ? 'can' : 'cannot', [[x.can ? 'cannot' : 'can', x.why]]); });
      var names = ['n', 'made', 'batter', 'tins'].filter(function (name) { return rows.some(function (x) { return new RegExp('\\b' + name + '\\b').test(x.t); }); }).map(function (name) { return '`' + name + '`'; });
      var list = rows.some(function (x) { return /\bplate\b/.test(x.t); });
      return {
        spec: { loops: rows.map(function (x) { return { lang: x.lang, text: x.t }; }), ask: { loop: at, name: asked.ask.name, o: asked.ask.o } },
        stem: [
          P('Five loops, each shown by its first line.' + (names.length ? ' ' + names.join(', ').replace(/, ([^,]+)$/, ' and $1') + (names.length > 1 ? ' are whole numbers' : ' is a whole number') + (list ? ', and `plate` is a list.' : '.') : list ? ' `plate` is a list.' : '') + ' Can the body of each loop run no times at all?'),
          TABLE(['loop', 'language', 'the first line'], rows.map(function (x, n) { return [String(n + 1), x.lang, '`' + x.t + '`']; }), '', true)
        ],
        parts: [
          part('Can the body run no times at all?', [picks.slice(0, 3), picks.slice(3)], { why: 'A loop with its test at the top can stop before its first pass. A `for` loop over fixed numbers, or over a list that is written out, has its passes fixed. A loop with its test at the bottom has run once before the test is asked.' }),
          part('A value for loop ' + at, [[pick('a value of `' + asked.ask.name + '` for which the body runs no times', asked.ask.o, asked.ask.a, asked.ask.o.filter(function (o) { return o !== asked.ask.a; }).map(function (o) { return [o, asked.ask.say[o]]; }))]])
        ]
      };
    }
  });

  var TOAST_TOP = { py: ['colour = 0', 'while colour < 100:', '    colour = colour + 40', 'print(colour)'], jv: ['int colour = 0;', 'while (colour < 100) {', '    colour = colour + 40;', '}', 'System.out.println(colour);'] };
  var TOAST_STARTS = [];
  [10, 20, 30, 50, 70, 80, 90].forEach(function (lo) { [110, 120, 130, 140, 150].forEach(function (hi) { TOAST_STARTS.push([lo, hi]); }); });   // not the starts of the page: 0, 60 and 100
  kind('B2.3.3', {
    id: 'place', q: 8, land: 2, form: 'Why like that?', tag: 'the place of the test', keeps: 'the two loops: 40 a time, golden at 100', list: TOAST_STARTS,
    make: function (r, item) {
      var starts = r.shuffle(item), top = function (lines, s) { var out = lines.slice(); out[0] = out[0].replace('colour = 0', 'colour = ' + s); return out; };
      var run = function (s, atTop) { var c = s, n = 0; if (atTop) { while (c < 100) { c += 40; n++; } } else { do { c += 40; n++; } while (c < 100); } return [n, c]; };
      var early = function (x) { return [x[0] > 1 ? [x[0] - 1, 'After ' + many(x[0] - 1, 'pass', 'passes') + ', `colour` is ' + (x[1] - 40) + '. That is still below 100, so the loop goes on.'] : null, [x[0] + 1, 'After ' + many(x[0], 'pass', 'passes') + ', `colour` is ' + x[1] + '. That is not below 100, so the loop stops.']]; };
      var short = function (x) { return [x[0] > 1 ? [x[1] - 40, x[1] - 40 + ' is still below 100, so 40 more is added.'] : null, [x[1] + 40, 'At ' + x[1] + ' the loop stops: ' + x[1] + ' is not below 100.']]; };
      var row = function (s) {
        var b = run(s, false), t = run(s, true), same = b[0] === t[0];
        return [
          num('from ' + s + ', bottom: passes', b[0], same ? early(b) : [[0, 'The body runs once before the test is asked.']]),
          num('from ' + s + ', bottom: it prints', b[1], same ? short(b) : [[s, 'The body has run once: 40 was added before the test was asked.']]),
          num('from ' + s + ', top: passes', t[0], same ? early(t) : [[1, 'The test is asked first, and `' + s + ' < 100` is false. The body never runs.']]),
          num('from ' + s + ', top: it prints', t[1], same ? short(t) : [[s + 40, 'The first test is false, so nothing is added.']])
        ];
      };
      return {
        spec: { starts: starts, top: TOAST_TOP.py },
        stem: [
          P('Some wafers come back for a second toasting, so `colour` can start above 0. The loop of the page asks its test at the bottom, after the body. A cousin puts the test at the top.'),
          CODE('toast', { cap: 'The page: the test at the bottom' }),
          BOTH(TOAST_TOP.py, TOAST_TOP.jv, 'The cousin: the test at the top'),
          P('Two wafers come back. One starts with `colour` at ' + starts[0] + ' and the other at ' + starts[1] + '. Put each number in line 1 of both programs.')
        ],
        parts: [
          part('The two wafers in the two programs', starts.map(row), { why: 'With the test at the bottom, the body runs once before the test is asked. With the test at the top, a test that is false at the start stops the loop before its first pass.' }),
          part('Why they differ', [[pick('the two programs differ only when, before the first pass, the test at the top is', ['already false', 'still true'], 'already false', [['still true', 'While `colour < 100` is true, both loops add 40 and go on in the same way. Look at the wafer that starts above 100.']])]])
        ]
      };
    }
  });

  if (PY.moulds[0] !== 'batter = 130') throw new Error('the stove program is not the one that the page prints');
  // the program with a row of moulds: the inner loop fills every mould of a round. mend: it stops when the bowl is too low
  function stove(bowl, m, mend) {
    var batter = bowl, made = 0, asked = 1, i;
    while (batter >= LADLE) { for (i = 0; i < m; i++) { if (mend && batter < LADLE) break; batter -= LADLE; made++; } asked++; }
    return { made: made, batter: batter, asked: asked };
  }
  var STOVES = [];
  [2, 3, 5, 6].forEach(function (m) { [1, 2].forEach(function (k) { range(0, m).forEach(function (j) { [0, 10].forEach(function (rest) {
    var bowl = LADLE * (m * k + j) + rest;
    if ([130, 90, 50, 40, 30].indexOf(bowl) < 0) STOVES.push([m, bowl]);
  }); }); }); });
  kind('B2.3.3', {
    id: 'stove', q: 9, land: 2, form: 'Trace', tag: 'the stove', keeps: 'one loop inside the other', list: STOVES,
    make: function (r, item) {
      var m = item[0], bowl = item[1], lines = PY.moulds.slice();
      lines[0] = 'batter = ' + bowl;
      lines[3] = '    for mould in range(' + m + '):';
      var mended = lines.slice(0, 4).concat(['        if batter < 20:', '            break'], lines.slice(4));
      var a = stove(bowl, m, false), b = stove(bowl, m, true), wrong = a.made !== b.made, rounds = a.asked - 1;
      var whole = 'The inner loop does not look at the bowl. Once a round starts, all ' + m + ' moulds are filled.';
      return {
        spec: { lines: lines, mended: mended },
        stem: [
          P('Grandma now has a row of ' + m + ' moulds on the stove, and she fills them all in every round. The bowl holds ' + bowl + ' ml.'),
          LINES(lines, 'Python'),
          P('Two new lines at the top of the inner body mend the program.'),
          LINES(mended, 'Python, mended', [5, 6])
        ],
        parts: [
          part('The first program', [
            [num('it prints `made`', a.made, [wrong ? [b.made, whole] : null, [a.made + m, 'After ' + many(rounds, 'round', 'rounds') + ', `batter` is ' + nf(a.batter) + ', and the test of line 3 is false.']]),
              num('it prints `batter`', a.batter, [wrong ? [b.batter, whole] : null])],
            [num('times that the test of line 3 is asked', a.asked, [[rounds, 'The test that turns out false is asked too.'], [a.made + 1, 'The test of line 3 is asked once before each round of ' + m + ' moulds, not before each mould.']])]
          ], { why: 'The test of line 3 is asked before each round, and a round fills all ' + m + ' moulds, whatever the bowl holds.' + (wrong ? ' So the last round takes batter that is not there.' : ' With this bowl, the last round ends just as the batter runs low.') }),
          part('The mended program', [
            [num('it prints `made`', b.made, [wrong ? [a.made, 'The new lines stop the round when less than a ladle is left.'] : null]),
              num('it prints `batter`', b.batter, [wrong ? [a.batter, 'The new lines stop the round when less than a ladle is left. `batter` cannot go below 0 now.'] : null])],
            [pick('`break` leaves', ['the inner loop only', 'both loops', 'the whole program'], 'the inner loop only', [['both loops', '`break` ends the loop that it stands in: here, the `for` loop. The test of line 3 is asked again after it.'], ['the whole program', '`break` ends one loop. The last line still prints.']])]
          ], { why: wrong ? '`break` leaves the inner loop only. Then the test of line 3 is asked again. It is false, because less than a ladle is left, so the outer loop ends too.' : 'With this bowl every round finds enough batter, so the new lines never reach `break`. When they do, `break` leaves the inner loop only, and the test of line 3 is asked again.' })
        ]
      };
    }
  });

  // a Python header and its Java, with one or two gaps. Each gap: the choices, the right one, and a word on each wrong one
  function javaLoop(r, shape) {
    var x = r.pick(['wafer', 'tin', 'fold', 'mould']), X = '`' + x + '`', a, b, s;
    var cmp = function (bound) { return { o: ['<', '<=', '>', '>='], a: '<', say: { '<=': 'Then ' + X + ' also takes the value ' + bound + '. `range` stops before it.', '>': 'Then the first test is false, and the body never runs.', '>=': 'Then the first test is false, and the body never runs.' } }; };
    if (shape === 'n') {
      b = r.pick([3, 4, 6, 8, 12]);
      return { py: 'for ' + x + ' in range(' + b + '):', java: 'for (int ' + x + ' = ___; ' + x + ' ___ ' + b + '; ' + x + '++) {',
        gaps: [{ o: ['0', '1', String(b)], a: '0', say: { 1: '`range(' + b + ')` starts at 0.' } }, cmp(b)].map(function (g, i) { if (!i) g.say[b] = 'Then the first test is false, and the body never runs.'; return g; }) };
    }
    if (shape === 'ab') {
      a = r.int(1, 3); b = a + r.int(3, 6);
      return { py: 'for ' + x + ' in range(' + a + ', ' + b + '):', java: 'for (int ' + x + ' = ' + a + '; ' + x + ' ___ ' + b + '; ___) {',
        gaps: [cmp(b), { o: [x + '++', x + '--', x + ' + 1', x + ' = 1'], a: x + '++', say: (function () { var say = {};
          say[x + '--'] = 'Then ' + X + ' goes down, away from ' + b + '. The loop does not stop where it should.';
          say[x + ' + 1'] = 'This works out a number and stores it nowhere. Java does not compile it.';
          say[x + ' = 1'] = 'This sets ' + X + ' back to 1 in every pass, so the loop never ends.';
          return say; })() }] };
    }
    if (shape === 'abs') {
      s = r.pick([2, 5, 10]); a = r.pick([0, s]); b = a + s * r.int(3, 5);
      return { py: 'for ' + x + ' in range(' + a + ', ' + b + ', ' + s + '):', java: 'for (int ' + x + ' = ' + a + '; ' + x + ' < ' + b + '; ___) {',
        gaps: [{ o: [x + ' += ' + s, x + '++', x + ' + ' + s, x + ' = ' + s], a: x + ' += ' + s, say: (function () { var say = {};
          say[x + '++'] = 'Then ' + X + ' goes up by 1 in every pass, not by ' + s + '.';
          say[x + ' + ' + s] = 'This works out a number and stores it nowhere. Java does not compile it.';
          say[x + ' = ' + s] = 'This sets ' + X + ' to ' + s + ' in every pass, so the loop never ends.';
          return say; })() }] };
    }
    var sign = { o: [':', 'in', '=', '->'], a: ':', say: { 'in': 'That is Python. Java writes a colon here.', '=': 'One `=` stores a value. Here the loop visits each item of the list in turn.', '->': 'Java uses this arrow in other places, not in the header of a loop.' } };
    if (shape === 'texts') return { py: 'for item in plate:', java: 'for (___ item ___ plate) {', list: '`plate` holds strings',
      gaps: [{ o: ['String', 'str', 'int', 'char'], a: 'String', say: { str: 'That is Python\'s name for the type. Java spells it `String`.', 'int': 'The items of `plate` are strings.', 'char': 'A `char` is one character. Each item of `plate` is a whole string.' } }, sign] };
    return { py: 'for count in evenings:', java: 'for (___ count ___ evenings) {', list: '`evenings` holds whole numbers',
      gaps: [{ o: ['int', 'String', 'number', 'boolean'], a: 'int', say: { String: 'The items of `evenings` are whole numbers.', number: 'Java has no type of this name.', 'boolean': 'A `boolean` is true or false. Each item of `evenings` is a whole number.' } }, sign] };
  }
  kind('B2.3.3', {
    id: 'java', q: 10, land: 3, form: 'Translate', tag: 'the language', keeps: 'counting loops and loops over a list', of: 60,
    make: function (r) {
      var shapes = r.sample(['n', 'ab', 'abs', r.pick(['texts', 'numbers'])], 3), rows = shapes.map(function (s) { return javaLoop(r, s); });
      var lists = rows.filter(function (row) { return row.list; }).map(function (row) { return row.list; });
      var marks = rows.map(function (row, n) {
        return row.gaps.map(function (g, i) {
          return pick('header ' + (n + 1) + ': ' + (row.gaps.length === 1 ? 'the gap' : i ? 'the second gap' : 'the first gap'), g.o, g.a, g.o.filter(function (o) { return o !== g.a; }).map(function (o) { return [o, g.say[o]]; }));
        });
      });
      return {
        spec: { rows: rows.map(function (row) { return { py: row.py, java: row.java, options: row.gaps.map(function (g) { return g.o; }) }; }) },
        stem: [
          P('Write each Python header in Java, so that the loop variable takes the same values in the same order.' + (lists.length ? ' In the Java program, ' + lists[0] + '.' : '')),
          TABLE(['header', 'Python', 'Java, with gaps'], rows.map(function (row, n) { return [String(n + 1), '`' + row.py + '`', '`' + row.java + '`']; }), '', true)
        ],
        parts: [part('Fill each gap', marks, { why: 'A Java counting loop writes out its three parts: the start, the test that lets the loop go on, and the step. `range(a, b)` starts at `a` and stops before `b`, so the test is `<`. A loop over a list names the type of an item, then the item, a colon and the list.' })]
      };
    }
  });

  var HALVES = range(18, 101).filter(function (n) { return n !== 60 && n !== 30; }).map(function (n, i) { return [n, [2, 4, 5, 6][i % 4]]; });   // what is left at the start, and the days of the question that works back. Not the page's 60 and 3
  kind('B2.3.3', {
    id: 'half', q: 11, land: 3, form: 'Gostan', tag: 'the step', keeps: 'the program that halves', list: HALVES,
    make: function (r, item) {
      var start = item[0], days = item[1];
      var tin = [], up = [], left = start, top = start;
      while (left > 1) { left = Math.floor(left / 2); tin.push(left); }
      while (top > 1) { top = Math.ceil(top / 2); up.push(top); }
      var least = Math.pow(2, days), most = 2 * least - 1, lines = PY.half.slice();
      lines[0] = 'left = ' + start;
      return {
        spec: { start: start, days: days },
        stem: [
          P('After the New Year, ' + start + ' love letters are left. Every day the family eats half of what is left. When the number is odd, the bigger half is eaten.'),
          LINES(lines, 'Python'),
          P('In Java, line 4 is `left = left / 2;`. Between two whole numbers that are not negative, Java\'s `/` drops the remainder, as Python\'s `//` does.')
        ],
        parts: [
          part('Follow the program', [
            [seq('left after each day, in order', tin, [sameList(tin, up) ? null : [up, 'When the number is odd, the bigger half is eaten, so the smaller half stays. `//` drops the remainder.'], [[start].concat(tin.slice(0, -1)), 'Start with what is left after the first day, and go on to the last day.'], [tin.slice(0, -1), 'When 2 or 3 are left, the test `left > 1` is still true: one more day.']])],
            [num('it prints `days`', tin.length, [[tin.length - 1, 'When 2 or 3 are left, the test `left > 1` is still true: one more day.'], [tin.length + 1, 'When 1 is left, the test `1 > 1` is false. The loop stops there.']]),
              num('it prints `left`', 1, [[0, 'The loop stops when 1 is left: `1 > 1` is false.']])]
          ]),
          part('Gostan. Next door, the love letters lasted exactly ' + days + ' days: the program printed `' + days + ' 1`', [[
            num('at the start there were at least', least, [[least - 1, 'Try ' + (least - 1) + ': it is down to 1 after ' + many(days - 1, 'day', 'days') + '.'], [least / 2, 'Try ' + (least / 2) + ': it is down to 1 after ' + many(days - 1, 'day', 'days') + '.']]),
            num('and at most', most, [[most + 1, 'Try ' + (most + 1) + ': it needs ' + (days + 1) + ' days.'], [least, 'More than ' + least + ' can also last ' + days + ' days. Try ' + (least + 1) + '.']])
          ]], { why: 'Work back from the end. Before the last day, 2 or 3 were left. One day earlier, 4 to 7. Each day back doubles both ends: ' + days + ' days back, ' + least + ' to ' + most + '.' })
        ]
      };
    }
  });

  if (PY.garland_a[2] !== '    line = line + "o-"' || PY.garland_b[0] !== 'line = "o"' || PY.garland_b[2] !== '    line = line + "-o"') throw new Error('the garland programs are not the ones that the page prints');
  var GARLANDS = [];
  [3, 4, 6, 7].forEach(function (n) { ['o', '@'].forEach(function (f) {   // not the page's five flowers
   ['-', '='].forEach(function (k) { ['more', 'fewer'].forEach(function (slip) { GARLANDS.push([n, f, k, slip]); }); }); }); });
  kind('B2.3.3', {
    id: 'knot', q: 12, land: 3, form: 'Compare', tag: 'the knot', keeps: 'a knot between one flower and the next', list: GARLANDS,
    make: function (r, item) {
      var n = item[0], f = item[1], k = item[2], slip = item[3];
      var prog = function (start, passes, add) { return ['line = ' + QS(start), 'for flower in range(' + passes + '):', '    line = line + ' + QS(add), 'print(line)']; };
      var out = function (start, passes, add) { var s = start, i; for (i = 0; i < passes; i++) s += add; return s; };
      var three = r.shuffle([
        { what: 'ring', a: ['', n, f + k] },                                             // the page's program 1: a knot after every flower
        { what: 'string', a: [f, n - 1, k + f] },                                        // the page's program 2: a knot between two flowers
        slip === 'more' ? { what: 'more', a: [f, n, k + f] } : { what: 'fewer', a: ['', n - 1, f + k] }   // a classmate's mix of the two
      ]);
      var says = three.map(function (p) { return out.apply(null, p.a); }), at = function (what) { return 'program ' + (three.map(function (p) { return p.what; }).indexOf(what) + 1); };
      var names = ['program 1', 'program 2', 'program 3'], string = out(f, n - 1, k + f), ring = out('', n, f + k);
      var texts = sameWidth(three.map(function (p, i) {
        return said('program ' + (i + 1) + ' prints', says[i], [
          p.what === 'string' ? null : [string, 'Count the passes. Each pass adds ' + QS(p.a[2]) + ' to the line.'],
          p.what === 'ring' ? null : [ring, 'Look at the start value of `line`, and at what each pass adds.']
        ]);
      }));
      return {
        spec: { n: n, flower: f, knot: k, programs: three.map(function (p) { return prog.apply(null, p.a); }) },
        stem: [P('A flower seller strings ' + n + ' jasmine flowers, with a knot between one flower and the next. In the output, `' + f + '` is a flower and `' + k + '` is a knot. Three pupils write a program for the string.')]
          .concat(three.map(function (p, i) { return LINES(prog.apply(null, p.a), 'Program ' + (i + 1)); })),
        parts: [
          part('What each program prints', texts.map(function (t) { return [t]; })),
          part('Count the knots', [[
            num('knots between ' + n + ' flowers in a row', n - 1, [[n, 'A knot stands between two flowers. The last flower has no knot after it.']]),
            num('knots in a garland of ' + n + ' flowers, tied into a ring', n, [[n - 1, 'In a ring, the last flower is tied to the first: one more knot.']])
          ]]),
          part('The right program for each job', [[
            pick('the right program for the string', names, at('string'), names.filter(function (x) { return x !== at('string'); }).map(function (x) { return [x, 'A string of ' + n + ' flowers prints as `' + string + '`: ' + n + ' flowers and ' + (n - 1) + ' knots.']; })),
            pick('the right program for the garland', names, at('ring'), names.filter(function (x) { return x !== at('ring'); }).map(function (x) { return [x, 'A ring has a knot after every flower, the last one too: ' + n + ' flowers and ' + n + ' knots.']; }))
          ]], { why: 'In a row, the knots stand between the flowers: one fewer than the flowers. So one flower goes on the line before the loop, and each pass adds a knot and a flower. In a ring every flower has a knot after it, so each pass can add a flower and a knot.' })
        ]
      };
    }
  });

  var YUSHENG = ['carrot', 'radish', 'fish', 'pomelo', 'peanuts', 'crisps'];
  if (PY.yusheng[0] !== 'plate = [' + YUSHENG.map(QS).join(', ') + ']' || PY.yusheng[3] !== '    if item == "fish":' || PY.yusheng[4] !== '        continue') throw new Error('the yusheng program is not the one that the page prints');
  var SKIPS = ['this pass', 'the whole loop', 'the program'];
  kind('B2.3.3', {
    id: 'word', q: 13, land: 3, form: 'Sabo', tag: 'one word', keeps: 'the program and its ingredients', bug: true, of: 60,
    make: function (r) {
      var plate = r.sample(YUSHENG, r.pick([4, 5, 5, 6, 6])), off = YUSHENG.filter(function (x) { return plate.indexOf(x) < 0; });
      var skip = off.length && r.bool(0.2) ? r.pick(off) : r.pick(plate), at = plate.indexOf(skip), on = at >= 0, n = plate.length;
      var lines = PY.yusheng.slice();
      lines[0] = 'plate = [' + plate.map(QS).join(', ') + ']';
      lines[3] = '    if item == ' + QS(skip) + ':';
      var cont = on ? n - 1 : n, brk = on ? at : n, unseen = on ? n - 1 - at : 0;
      var absent = 'This plate has no ' + skip + ', so the test of line 4 is never true.';
      return {
        spec: { lines: lines },
        stem: [
          P('At a New Year dinner, each ingredient of the yusheng goes on the plate with a good wish. One guest does not eat ' + skip + ', so no wish is made for the ' + skip + '. This Python program counts the wishes.'),
          LINES(lines, 'Python')
        ],
        parts: [
          part('The program as printed', [[num('it prints', cont, [on ? [n, 'For the ' + skip + ', `continue` skips the rest of the pass, so line 6 does not count it.'] : [n - 1, absent], on ? [at, '`continue` ends this pass only. The loop goes on with the next ingredient.'] : null])]]),
          part('The gecko changes `continue` to `break`', [[
            num('now it prints', brk, [on && brk !== cont ? [cont, '`break` leaves the loop at the ' + skip + '. The ingredients after it are never visited.'] : null, on ? [at + 1, 'The pass with the ' + skip + ' ends before line 6, so it adds no wish.'] : [0, absent]]),
            num('ingredients on the plate that the loop never visits now', unseen, [on ? [unseen + 1, 'The loop does visit the ' + skip + ': that is where it meets `break`. Count the ingredients after it.'] : [1, absent], on && n - 1 !== unseen ? [n - 1, 'The ingredients before the ' + skip + ' were visited, and they got their wishes.'] : null])
          ]], { why: !on ? absent + ' Neither word is ever reached, so both programs print ' + n + '.' : unseen ? '`break` ends the whole loop at the ' + skip + ', so ' + many(unseen, 'ingredient after it is', 'ingredients after it are') + ' never visited.' : 'Nothing comes after the ' + skip + ' on this plate. The loop ends there anyway, so here the two words give the same number.' }),
          part('The two words', [[
            pick('`continue` skips the rest of', SKIPS, SKIPS[0], [[SKIPS[1], 'After `continue`, the loop goes on with the next item.'], [SKIPS[2], 'After `continue`, the loop goes on with the next item.']]),
            pick('`break` skips the rest of', SKIPS, SKIPS[1], [[SKIPS[0], 'After `break`, no more items are visited.'], [SKIPS[2], 'After `break`, the lines below the loop still run: line 7 prints.']])
          ]])
        ]
      };
    }
  });
});
