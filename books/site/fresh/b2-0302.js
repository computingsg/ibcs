/* The fresh questions of unit B2.3.2, Selection. Only the page of this unit loads this script: see "Fresh questions" in
   site/README.md. Each answer comes from the few lines of JavaScript beside its kind, and tools/fresh_answers.py works it out again by
   running the printed Python. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, many = K.many, range = K.range, sameList = K.sameList, P = K.P, TABLE = K.TABLE,
    LINES = K.LINES, QS = K.QS, CAN = K.CAN, BOTH = K.BOTH;

  // the listings that the unit prints: tools/check-site.js compares each with typeset/gen/b2-0302.json. The last line gives the names there, where they differ
  var PY = {
    situps: ['situps = 38', 'if situps > 42:', '    grade = "A"', 'elif situps >= 40:', '    grade = "B"', 'elif situps >= 37:', '    grade = "C"', 'elif situps >= 34:', '    grade = "D"', 'elif situps >= 31:', '    grade = "E"', 'else:', '    grade = "none"', 'print(situps, grade)'],
    situps_long: ['situps = 38', 'if situps > 42:', '    grade = "A"', 'elif situps >= 40 and situps <= 42:', '    grade = "B"', 'elif situps >= 37 and situps <= 39:', '    grade = "C"'],
    station: ['boy = True', 'age = 15', 'if boy and age >= 15:', '    station = "pull-ups"', 'else:', '    station = "inclined pull-ups"', 'print(station)'],
    nested_a: ['if boy:', '    if age >= 15:', '        print("pull-ups")', '    else:', '        print("inclined")'],
    nested_b: ['if boy:', '    if age >= 15:', '        print("pull-ups")', 'else:', '    print("inclined")'],
    monday: ['day = "Wednesday"', 'if day == "Saturday" or "Sunday":', '    print("Monday off")', 'else:', '    print("no extra day")']
  };
  var JV = { // the Java that the book prints beside the Python
    situps: ['int situps = 38;', 'String grade;', 'if (situps > 42) {', '    grade = "A";', '} else if (situps >= 40) {', '    grade = "B";', '} else if (situps >= 37) {', '    grade = "C";', '} else if (situps >= 34) {', '    grade = "D";', '} else if (situps >= 31) {', '    grade = "E";', '} else {', '    grade = "none";', '}', 'System.out.println(situps + " " + grade);'],
    station: ['boolean boy = true;', 'int age = 15;', 'String station;', 'if (boy && age >= 15) {', '    station = "pull-ups";', '} else {', '    station = "inclined pull-ups";', '}', 'System.out.println(station);']
  };
  var CODE = K.listings('B2.3.2', PY, JV, { py: { situps_long: 'py_long' }, jv: {} });

  var GRADES = ['A', 'B', 'C', 'D', 'E', 'none'];
  function holds(op, value, n) { return op === '>' ? value > n : op === '>=' ? value >= n : op === '<' ? value < n : value <= n; }
  function chainOf(lines) { // a chain of if and elif: its tests in order, each with the grade of its branch, and the grade of the else
    var chain = [], other = null;
    lines.forEach(function (line, i) {
      var m = /^(?:if|elif) (\w+ (>=?|<=?) ([\d.]+)):$/.exec(line);
      if (m) chain.push({ test: m[1], op: m[2], n: m[3], grade: /"(\w+)"/.exec(lines[i + 1])[1] });
      if (line === 'else:') other = /"(\w+)"/.exec(lines[i + 1])[1];
    });
    return { chain: chain, other: other };
  }
  function chainWalk(c, value) { // the first true test: how many tests are asked, which one is true (-1: none of them) and the grade
    for (var i = 0; i < c.chain.length; i++) if (holds(c.chain[i].op, Number(value), Number(c.chain[i].n))) return { asked: i + 1, at: i, grade: c.chain[i].grade };
    return { asked: c.chain.length, at: -1, grade: c.other };
  }
  function chainLines(c, first, last) { // a chain as lines of Python, after its first line and before its last
    var lines = [first];
    c.chain.forEach(function (g, i) { lines.push((i ? 'elif ' : 'if ') + g.test + ':', '    grade = ' + QS(g.grade)); });
    return lines.concat(['else:', '    grade = ' + QS(c.other), last]);
  }
  function chainJava(c, first, last) {
    var lines = [first, 'String grade;'];
    c.chain.forEach(function (g, i) { lines.push((i ? '} else if (' : 'if (') + g.test + ') {', '    grade = ' + QS(g.grade) + ';'); });
    return lines.concat(['} else {', '    grade = ' + QS(c.other) + ';', '}', last]);
  }
  var SITUPS = chainOf(PY.situps);   // the five tests of the printed pages
  if (!sameList(chainLines(SITUPS, PY.situps[0], PY.situps[13]), PY.situps) || !sameList(chainJava(SITUPS, JV.situps[0], JV.situps[15]), JV.situps)) throw new Error('the chain of sit-ups is not read as the page prints it');
  function notThatGrade(c, value, wrong) { // why a chain does not give this grade for this value
    var g = c.chain.filter(function (x) { return x.grade === wrong; })[0];
    if (!g) return 'A test of the chain is true for ' + value + ', so the `else` does not run.';
    return holds(g.op, Number(value), Number(g.n)) ? '`' + g.test + '` is true for ' + value + ', but a test above it is true first.' : '`' + g.test + '` is false for ' + value + '.';
  }
  function gradePick(label, c, value) {
    var right = chainWalk(c, value).grade;
    return pick(label, GRADES, right, GRADES.filter(function (g) { return g !== right; }).map(function (g) { return [g, notThatGrade(c, value, g)]; }));
  }
  var SITUP_BANDS = [[44, 46, 47, 48], [40, 41], [37, 39], [34, 35], [32, 33], [25, 26, 27, 28, 29]];   // counts for each grade from A to none, without the six counts that the pages use

  kind('B2.3.2', {
    id: 'tests', q: 1, land: 1, form: 'Trace', tag: 'the count', keeps: 'the chain of five tests', of: 60,
    make: function (r) {
      var counts = r.shuffle(r.sample(range(0, 6), 4).map(function (b) { return r.pick(SITUP_BANDS[b]); }));
      var TESTS = SITUPS.chain.map(function (g) { return g.test; }).concat(['none']);
      var row = function (n) {
        var w = chainWalk(SITUPS, n), right = TESTS[w.at < 0 ? 5 : w.at];
        return [
          num(n + ' sit-ups: tests asked', w.asked, [[w.asked - 1, w.at < 0 ? 'The fifth test is asked too. It is false, and then the `else` runs.' : 'The test that turns out true is asked too.'],
            w.asked < 5 ? [5, 'The chain stops at the first true test. The tests below it are not asked.'] : [6, 'The `else` has no test. The chain has five tests.']]),
          pick(n + ' sit-ups: the first true test', TESTS, right, TESTS.filter(function (t) { return t !== right; }).map(function (t) {
            var g = SITUPS.chain.filter(function (x) { return x.test === t; })[0];
            return [t, !g ? 'One of the five tests is true for ' + n + '. Follow the chain from the top.' : holds(g.op, n, Number(g.n)) ? '`' + t + '` is true for ' + n + ', but a test above it is true first.' : '`' + t + '` is false for ' + n + '.'];
          })),
          gradePick(n + ' sit-ups: the grade', SITUPS, n)
        ];
      };
      return {
        spec: { counts: counts },
        stem: [P('Four more boys take the sit-up test. For each count, put the count in line 1 and follow the program from its first test.'), CODE('situps')],
        parts: [part('The four counts. Choose "none" where no test is true', counts.map(row),   // a mark for each count, so that each count stands in a row of its own
          { why: 'The chain asks its tests from the top and stops at the first true one. The grade comes from the branch under that test, or from the `else` when all five tests are false.' })]
      };
    }
  });

  // other ways to write the first test, each with what it says about a count. The first five say the same as `situps > 42` for every whole number
  var FIRST_TESTS = [
    ['situps >= 43', function (s) { return s >= 43; }], ['43 <= situps', function (s) { return 43 <= s; }], ['42 < situps', function (s) { return 42 < s; }],
    ['not situps <= 42', function (s) { return !(s <= 42); }], ['not situps < 43', function (s) { return !(s < 43); }],
    ['situps >= 42', function (s) { return s >= 42; }], ['situps > 43', function (s) { return s > 43; }], ['situps > 41', function (s) { return s > 41; }],
    ['situps >= 44', function (s) { return s >= 44; }], ['42 <= situps', function (s) { return 42 <= s; }], ['43 < situps', function (s) { return 43 < s; }]
  ];
  var FIRST_COUNTS = ['no count', '41', '42', '43', '44'], FIRST_PRINTED = ['situps > 43', 'situps >= 42', 'situps >= 43'];
  kind('B2.3.2', {
    id: 'first', q: 2, land: 1, form: 'Compare', tag: 'the first test', keeps: 'the table: A is more than 42', of: 60,
    make: function (r) {
      var first = SITUPS.chain[0], cut = Number(first.n);
      var differs = function (t) { return range(20, 61).filter(function (n) { return t[1](n) !== holds(first.op, n, cut); }); };   // the counts that get another grade
      var same = FIRST_TESTS.filter(function (t) { return !differs(t).length; }), other = FIRST_TESTS.filter(function (t) { return differs(t).length; }), chosen, two;
      do {
        two = r.bool();
        chosen = r.shuffle(r.sample(same, two ? 2 : 1).concat(r.sample(other, two ? 1 : 2)));
      } while (sameList(chosen.map(function (t) { return t[0]; }).sort(), FIRST_PRINTED));
      var row = function (t) {
        var d = differs(t), right = d.length ? String(d[0]) : 'no count';
        if (d.length > 1 || FIRST_COUNTS.indexOf(right) < 0) throw new Error('first: the test ' + t[0] + ' differs for ' + d.join(', '));
        return [
          pick('`' + t[0] + '`: the grades', ['same grades', 'not the same'], d.length ? 'not the same' : 'same grades',
            [d.length ? ['same grades', 'Try both tests on ' + cut + ' and on ' + (cut + 1) + '.'] : ['not the same', 'Sit-ups are whole numbers. Try both tests on ' + cut + ' and on ' + (cut + 1) + '.']]),
          pick('`' + t[0] + '`: the count that gets another grade', FIRST_COUNTS, right, FIRST_COUNTS.filter(function (c) { return c !== right; }).map(function (c) {
            return [c, c === 'no count' ? 'Try both tests on ' + cut + ' and on ' + (cut + 1) + '.' : 'Both tests are ' + (Number(c) > cut ? 'true' : 'false') + ' for ' + c + '.'];
          }))
        ];
      };
      return {
        spec: { tests: chosen.map(function (t) { return t[0]; }) },
        stem: [
          P('Grade A is for more than ' + cut + ' sit-ups, and a count is a whole number. The Python program of the page tests `' + first.test + '` first. Three pupils write this first test in other ways. The rest of the chain stays as printed.'),
          CODE('situps', { fold: true })
        ],
        parts: [part('Does each test give every boy the same grade as `' + first.test + '`?', chosen.map(row),
          { why: 'For whole numbers, "more than ' + cut + '" and "' + (cut + 1) + ' or more" are the same test. A test that moves the cut by one changes the grade of one count.' })]
      };
    }
  });

  kind('B2.3.2', {
    id: 'ifs', q: 3, land: 1, form: 'Sabo', bug: true, tag: 'one word', keeps: 'the tests and their order', of: 60,
    make: function (r) {
      var gecko = PY.situps.map(function (line) { return line.replace(/^elif /, 'if '); }), mark = [], last = SITUPS.chain.length - 1;
      gecko.forEach(function (line, i) { if (line !== PY.situps[i]) mark.push(i + 1); });
      // each `if` stands alone now: every test is asked, and a true one writes over the grade. The `else` belongs to the last `if`
      var geckoGrade = function (n) { var g = null; SITUPS.chain.forEach(function (x, i) { if (holds(x.op, n, Number(x.n))) g = x.grade; else if (i === last) g = SITUPS.other; }); return g; };
      var pool = range(25, 49).filter(function (n) { return [45, 38, 30].indexOf(n) < 0; }), counts;
      do { counts = r.sample(pool, 3); } while (!counts.some(function (n) { return chainWalk(SITUPS, n).grade !== geckoGrade(n); }));
      var x = counts.filter(function (n) { return chainWalk(SITUPS, n).grade !== geckoGrade(n); })[0], asked = chainWalk(SITUPS, x).asked, lowest = SITUPS.chain[last];
      var blank = function (n) {
        var right = geckoGrade(n), book = chainWalk(SITUPS, n).grade;
        return [pick(n + ' sit-ups', GRADES, right, [book !== right ? [book, 'That is the grade from the printed chain. Here every `if` is asked, and each true one writes over `grade`.'] : null,
          right === SITUPS.other ? [lowest.grade, '`' + lowest.test + '` is false for ' + n + ', so the `else` of the last `if` runs.'] : [SITUPS.other, 'The last `if` is true for ' + n + ', so its `else` does not run.']])];
      };
      return {
        spec: { lines: gecko, counts: counts, asked: x },
        stem: [
          P('The gecko changes every `elif` of the program to `if`, in four places. In Java it takes out each `else` that stands before an `if`. The last `else` stays where it is. The program still runs.'),
          LINES(gecko, 'Python, after the gecko', mark)
        ],
        parts: [
          part('The grade that the gecko\'s program prints', counts.map(blank), { why: 'Every `if` is asked now, so the last true test decides the grade. That is `' + lowest.test + '` for every boy with ' + lowest.n + ' sit-ups or more.' }),
          part('For a count of ' + x, [[
            num('tests that the printed program asks', asked, [[SITUPS.chain.length, 'The printed chain stops at the first true test.'], [asked - 1, 'The test that turns out true is asked too.']]),
            num('tests that the gecko\'s program asks', SITUPS.chain.length, [[asked, 'Each `if` stands alone now, so all five are asked.'], [1, 'Each `if` stands alone now, so all five are asked.']])
          ]], { why: 'An `elif` is asked only when every test above it was false. An `if` is always asked.' })
        ]
      };
    }
  });

  var TURNED = [];   // [the upper of two neighbouring tests that change places, a count for it, a count for the lower one, a count from elsewhere]. Not 2: that is the printed question
  [0, 1, 3].forEach(function (i) {
    SITUP_BANDS[i].slice(0, 2).forEach(function (u) { SITUP_BANDS[i + 1].slice(0, 2).forEach(function (l) { [SITUP_BANDS[(i + 3) % 6][0], SITUP_BANDS[(i + 4) % 6][1]].forEach(function (e) { TURNED.push([i, u, l, e]); }); }); });
  });
  kind('B2.3.2', {
    id: 'order', q: 4, land: 2, form: 'Predict', tag: 'the order', keeps: 'every test and every branch', list: TURNED,
    make: function (r, item) {
      var i = item[0], chain = SITUPS.chain.slice(), upper = chain[i], lower = chain[i + 1];
      chain[i] = lower; chain[i + 1] = upper;
      var c = { chain: chain, other: SITUPS.other }, counts = r.shuffle(item.slice(1)), reach = {};
      range(0, 61).forEach(function (n) { var g = chainWalk(c, n).grade; if (!(g in reach) || Math.abs(n - 36) < Math.abs(reach[g] - 36)) reach[g] = n; });   // for each grade, a count near the middle of the table that gets it
      var never = GRADES.filter(function (g) { return !(g in reach); });
      if (never.length !== 1 || never[0] !== upper.grade) throw new Error('order: the grades that no count gets are ' + never.join(', '));
      return {
        spec: { lines: chainLines(c, PY.situps[0], PY.situps[13]), counts: counts },
        stem: [
          P('Two tests of the chain change places, each with its branch. Nothing else changes.'),
          BOTH(chainLines(c, PY.situps[0], PY.situps[13]), chainJava(c, JV.situps[0], JV.situps[15]), null, range(2 + 2 * i, 6 + 2 * i), range(3 + 2 * i, 7 + 2 * i))
        ],
        parts: [
          part('The grade that this program prints', counts.map(function (n) { return [gradePick(n + ' sit-ups', c, n)]; })),
          part('Over all the counts', [[pick('the grade that no boy can get from this program', GRADES, upper.grade,
            GRADES.filter(function (g) { return g !== upper.grade; }).map(function (g) { return [g, 'A count of ' + reach[g] + ' gets ' + (g === 'none' ? 'no grade' : 'grade ' + g) + ' from this program.']; }))]],
            { why: '`' + lower.test + '` now stands above `' + upper.test + '`. Every count that passes the second test passes the first as well, so the first one catches it. No count reaches grade ' + upper.grade + '.' })
        ]
      };
    }
  });

  var STATION_AGE = Number(/age >= (\d+)/.exec(PY.station[2])[1]);   // boys of this age and above do pull-ups
  var PUPILS_PRINTED = ['boy 14', 'boy 15', 'boy 17', 'girl 14', 'girl 16'];
  function pupilSays(p) { return 'a ' + p[0] + ' of ' + p[1]; }
  kind('B2.3.2', {
    id: 'pupil', q: 6, land: 2, form: 'Can or not?', tag: 'the pupil', keeps: 'one rule with and', of: 60,
    make: function (r) {
      var old = range(STATION_AGE, STATION_AGE + 4), young = range(STATION_AGE - 3, STATION_AGE), five, extra;
      do {   // one pupil for each way the two halves can turn out, and one more
        five = [['boy', r.pick(old)], ['boy', r.pick(young)], ['girl', r.pick(old)], ['girl', r.pick(young)]];
        do { extra = [r.pick(['boy', 'girl']), r.pick(young.concat(old))]; } while (five.some(function (p) { return p[0] === extra[0] && p[1] === extra[1]; }));
        five = r.shuffle(five.concat([extra]));
      } while (sameList(five.map(function (p) { return p.join(' '); }).sort(), PUPILS_PRINTED));
      var and = function (p) { return p[0] === 'boy' && p[1] >= STATION_AGE; }, or = function (p) { return p[0] === 'boy' || p[1] >= STATION_AGE; };
      var blank = function (p) {
        var boy = p[0] === 'boy', oldEnough = p[1] >= STATION_AGE;
        return pick(pupilSays(p), CAN, and(p) ? 'can' : 'cannot', [and(p) ? ['cannot', 'Both halves are true: he is a boy, and ' + p[1] + ' is ' + STATION_AGE + ' or more.']
          : ['can', boy ? '`age >= ' + STATION_AGE + '` is false for ' + p[1] + ', and `and` needs both halves to be true.' : oldEnough ? '`boy` is false for a girl, and `and` needs both halves to be true.' : 'Both halves are false for her.']]);
      };
      var nAnd = five.filter(and).length, nOr = five.filter(or).length, boys = five.filter(function (p) { return p[0] === 'boy'; }).length;
      return {
        spec: { pupils: five },
        stem: [
          P('Boys aged ' + STATION_AGE + ' and above do pull-ups. Everyone else does inclined pull-ups, with the feet on the ground. The program holds `boy`, which is true or false, and `age`.'),
          CODE('station'),
          P('Five pupils come to the station. Who can go to the pull-up bar?')
        ],
        parts: [
          part('Choose for each pupil', [five.slice(0, 3).map(blank), five.slice(3).map(blank)], { why: '`and` is true only when both halves are true: a boy, and ' + STATION_AGE + ' or older.' }),
          part('A classmate writes `or` in place of `and`', [[num('pupils of the five who go to the pull-up bar now', nOr, [[nAnd, 'That is the count with `and`. With `or`, one true half is enough.'],
            [boys, 'A girl of ' + STATION_AGE + ' or more makes `age >= ' + STATION_AGE + '` true, and `or` needs only one true half.'], [5, 'For a girl under ' + STATION_AGE + ' both halves are false, so `or` is false as well.']])]],
            { why: '`or` is false only when both halves are false: a girl under ' + STATION_AGE + '.' })
        ]
      };
    }
  });

  var BAR_PRINTS = ['pull-ups', 'inclined', 'nothing'], NESTED_CASES = [];
  (function () {
    var all = [['boy', 16], ['boy', 17], ['boy', 12], ['boy', 13], ['girl', 13], ['girl', 15], ['girl', 17]], sort = function (p) { return p[0] === 'girl' ? 2 : p[1] >= STATION_AGE ? 0 : 1; };
    all.forEach(function (a) { all.forEach(function (b) { if (sort(a) !== sort(b)) NESTED_CASES.push([a, b]); }); });
  })();
  kind('B2.3.2', {
    id: 'nested', q: 7, land: 2, form: 'Why like that?', tag: 'where the else stands', keeps: 'the two tests and the two prints', list: NESTED_CASES,
    make: function (r, item) {
      var one = function (p) { return p[0] !== 'boy' ? 'nothing' : p[1] >= STATION_AGE ? 'pull-ups' : 'inclined'; };   // program 1: the else belongs to the inner if
      var two = function (p) { return p[0] !== 'boy' ? 'inclined' : p[1] >= STATION_AGE ? 'pull-ups' : 'nothing'; };   // program 2: the else belongs to the outer if
      var why = function (p, n) {
        var boy = p[0] === 'boy', oldEnough = p[1] >= STATION_AGE, notOld = '`age >= ' + STATION_AGE + '` is false for ' + p[1] + '.', notBoy = '`boy` is false for a girl.';
        if (boy && oldEnough) return { inclined: 'He is a boy, and ' + p[1] + ' is ' + STATION_AGE + ' or more: both tests are true.', nothing: 'He is a boy, and ' + p[1] + ' is ' + STATION_AGE + ' or more: both tests are true.' };
        if (n === 1) return boy ? { nothing: 'In program 1 the `else` belongs to the inner `if`. For this boy the outer test is true and the inner test is false, so the `else` runs.', 'pull-ups': notOld }
          : { inclined: 'In program 1 the `else` is indented under `if boy:`. A girl never reaches it.', 'pull-ups': notBoy };
        return boy ? { inclined: 'In program 2 the `else` belongs to `if boy:`. For this boy the inner test is asked, it is false, and the inner `if` has no `else`.', 'pull-ups': notOld }
          : { nothing: 'In program 2 the `else` stands in line with `if boy:`, so it runs when `boy` is false.', 'pull-ups': notBoy };
      };
      var blanks = function (p) {
        return [1, 2].map(function (n) {
          var right = (n === 1 ? one : two)(p), hint = why(p, n);
          return pick(pupilSays(p) + ': program ' + n + ' prints', BAR_PRINTS, right, BAR_PRINTS.filter(function (o) { return o !== right; }).map(function (o) { return [o, hint[o]]; }));
        });
      };
      return {
        spec: { cases: item },
        stem: [
          P('Two programs have the same five lines. In program 2, the last two lines are indented less. In Java, braces do the job of the spaces.'),
          CODE('nested_a', { cap: 'Program 1' }),
          CODE('nested_b', { cap: 'Program 2' }),
          P('Choose "nothing" where a program prints nothing.')
        ],
        parts: [part('What each program prints', [blanks(item[0]), blanks(item[1])], { why: 'In Python, an `else` belongs to the `if` that it stands in line with.' })]
      };
    }
  });

  var CUTS = SITUPS.chain.map(function (g) { return g.op === '>' ? Number(g.n) + 1 : Number(g.n); });   // the lowest count of each grade from A to E: 43, 40, 37, 34 and 31
  function longChain(cuts) { // both ends of every band in its test, as a pupil of the page writes the chain
    var lines = [PY.situps[0], 'if situps > ' + (cuts[0] - 1) + ':', '    grade = ' + QS(GRADES[0])];
    for (var j = 1; j < cuts.length; j++) lines.push('elif situps >= ' + cuts[j] + ' and situps <= ' + (cuts[j - 1] - 1) + ':', '    grade = ' + QS(GRADES[j]));
    return lines.concat(['else:', '    grade = ' + QS(SITUPS.other), PY.situps[13]]);
  }
  if (!sameList(longChain(CUTS).slice(0, 7), PY.situps_long)) throw new Error('the long chain is not the one that the page prints');
  function longGrade(lines, n) { // the grade under the first test of a long chain that is true for a count
    for (var i = 1; i < lines.length - 3; i += 2) {
      var m = /situps (>=?) (\d+)(?: and situps <= (\d+))?:$/.exec(lines[i]);
      if ((m[1] === '>' ? n > Number(m[2]) : n >= Number(m[2])) && (m[3] === undefined || n <= Number(m[3]))) return /"(\w+)"/.exec(lines[i + 1])[1];
    }
    return SITUPS.other;
  }
  function numbersChanged(a, b) { // how many numbers differ between two versions of a chain
    var x = a.join('\n').match(/\d+/g), y = b.join('\n').match(/\d+/g);
    return x.filter(function (n, i) { return n !== y[i]; }).length;
  }
  var BAND_MOVES = [];   // [the grade whose lowest count changes, by how much]
  range(0, 5).forEach(function (j) { BAND_MOVES.push([j, 1], [j, -1]); });
  kind('B2.3.2', {
    id: 'bands', q: 5, land: 2, form: 'Zhng it', tag: 'the tests', keeps: 'the grades that come out', list: BAND_MOVES,
    make: function (r, item) {
      var j = item[0], up = item[1] > 0, was = CUTS[j], now = was + item[1], G = GRADES[j], below = GRADES[j + 1], cuts = CUTS.slice();
      cuts[j] = now;
      var long = longChain(CUTS), longNew = longChain(cuts), forgetful = long.slice(), n = up ? was : now;   // n: the one count whose grade changes
      forgetful[1 + 2 * j] = longNew[1 + 2 * j];
      var shortNew = { chain: SITUPS.chain.map(function (g, i) { return i === j ? { test: 'situps ' + g.op + ' ' + (g.op === '>' ? now - 1 : now), op: g.op, n: String(g.op === '>' ? now - 1 : now), grade: g.grade } : g; }), other: SITUPS.other };
      var inLong = numbersChanged(long, longNew), inShort = numbersChanged(chainLines(SITUPS, PY.situps[0], PY.situps[13]), chainLines(shortNew, PY.situps[0], PY.situps[13]));
      var gets = longGrade(forgetful, n), should = chainWalk(shortNew, n).grade, ownTest = forgetful[1 + 2 * j].replace(/^(if|elif) /, '').replace(/:$/, '');
      if (should !== longGrade(longNew, n) || should !== (up ? below : G)) throw new Error('bands: the new table gives ' + n + ' the grade ' + should);
      var hole = gets !== should;
      return {
        spec: { lines: long, grade: G, start: now, count: n },
        stem: [
          P('Another pupil writes both ends of every band into its test. The grades come out the same as from the chain of the page, which names each cut once.'),
          LINES(long, 'Python: both ends of every band'),
          P('Next year the table changes in one place: grade ' + G + ' starts at ' + now + ' sit-ups, not at ' + was + '.')
        ],
        parts: [
          part('Numbers to change, so that the numbers in every test fit the new table', [[
            num('in the chain with both ends', inLong, [inLong === 2 ? [1, 'The test for grade ' + below + ' holds the same cut once more, as its upper end: `situps <= ' + (was - 1) + '`.'] : [2, 'Below grade ' + G + ' comes the `else`, and it has no test.'], [0, 'The cut is written into the tests as a number.']]),
            num('in the chain of the page', inShort, [[2, 'In the chain of the page, each cut is written once.'], [0, 'The cut is written into its test as a number.']])
          ]]),
          part('A pupil changes only the test for grade ' + G + ' in the chain with both ends', [
            [pick('the grade that this chain now gives for ' + n + ' sit-ups', GRADES, gets, hole
              ? [[G, '`' + ownTest + '` is false for ' + n + ' now.'], [below, 'The test for grade ' + below + ' still ends at `situps <= ' + (was - 1) + '`, so it is false for ' + n + '.']]
              : up ? [[G, '`' + ownTest + '` is false for ' + n + ' now, and no test below it is true.']]
                : [[below, 'The test for grade ' + G + ' is asked first, and it is true for ' + n + ' now.']])],
            [pick('the grade that ' + n + ' sit-ups should get next year', GRADES, should, up
              ? [[G, 'Grade ' + G + ' starts at ' + now + ' next year, and ' + n + ' is less than ' + now + '.'], below !== 'none' ? ['none', 'Only one cut moves. A count just below grade ' + G + ' gets grade ' + below + '.'] : null]
              : [[below, 'Grade ' + G + ' starts at ' + now + ' next year.']])]
          ], { why: hole
            ? 'The chain with both ends holds each cut twice. With only one of the two changed, ' + n + ' fits no test and falls to the `else`. The chain of the page names each cut once, and the order of its tests does the rest.'
            : inLong === 1 ? 'Below grade ' + G + ' comes the `else`, which has no test. So this cut is written once in both chains, and one change is enough.'
              : 'This time the pupil is lucky: the test for grade ' + G + ' is asked first and catches ' + n + '. But the test for grade ' + below + ' still says `situps <= ' + (was - 1) + '`, so the two numbers no longer agree.' })
        ]
      };
    }
  });

  function shuttleChain(rows, other) { return { chain: rows.map(function (g) { return { test: 'time ' + g[0] + ' ' + g[1], op: g[0], n: g[1], grade: g[2] }; }), other: other }; }
  var SHUTTLE = [shuttleChain([['<', '10.2', 'A'], ['<=', '10.3', 'B'], ['<=', '10.5', 'C'], ['<=', '10.7', 'D'], ['<=', '11.1', 'E']], 'none'),   // the two chains of the printed question: best first,
    shuttleChain([['>', '11.1', 'none'], ['>=', '10.8', 'E'], ['>=', '10.6', 'D'], ['>=', '10.4', 'C'], ['>=', '10.2', 'B']], 'A')];              // and slowest first
  var SHUTTLE_TIMES = [['9.9', '10.0', '10.1', '10.2', '10.3', '10.5', '10.6', '10.7', '10.8', '10.9', '11.0', '11.1', '11.2', '11.3'],   // one decimal place: the two chains agree. Not 10.4, the printed time
    ['10.15', '10.25', '10.45', '10.65', '10.85', '10.95', '11.05', '11.15'],                                                             // hundredths on which they agree
    ['10.31', '10.32', '10.38', '10.52', '10.55', '10.58', '10.72', '10.75', '10.78']];                                                   // hundredths between two cuts of the table. Not 10.35
  kind('B2.3.2', {
    id: 'shuttle', q: 8, land: 3, form: 'Like that also can?', tag: 'the direction', keeps: 'a table of five bands', of: 60,
    make: function (r) {
      var times = r.shuffle(SHUTTLE_TIMES.map(function (pool) { return r.pick(pool); }));
      var lines = SHUTTLE.map(function (c) { return chainLines(c, '', '').slice(1, -1); });
      return {
        spec: { lines: lines, times: times },
        stem: [
          P('In the shuttle run a lower time is better: grade A is for less than 10.2 seconds. Two pupils write a chain for `time`. Their chains give the same grade for every time with one decimal place.'),
          LINES(lines[0], 'Chain 1: best first'),
          LINES(lines[1], 'Chain 2: slowest first'),
          P('A stopwatch can also show hundredths of a second.')
        ],
        parts: [part('The grade that each chain gives', times.map(function (t) { return [gradePick(t + ' s: chain 1', SHUTTLE[0], t), gradePick(t + ' s: chain 2', SHUTTLE[1], t)]; }),
          { why: 'Chain 1 gives a grade to every time up to a cut. Chain 2 gives it to every time from a cut. For a time between two cuts of the table, such as 10.35, the two chains disagree. The table needs a rule for such times.' })]
      };
    }
  });

  var WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  var DAY_TESTS = [   // [the test, what it says about a day, why]. The first three keep the rule: Saturday and Sunday only
    ['day == "Saturday" or day == "Sunday"', function (d) { return d === 'Saturday' || d === 'Sunday'; }, 'Each half compares `day` with one string, and `or` needs one true half.'],
    ['day in ("Saturday", "Sunday")', function (d) { return d === 'Saturday' || d === 'Sunday'; }, '`in` asks whether `day` is one of the two items.'],
    ['not (day != "Saturday" and day != "Sunday")', function (d) { return !(d !== 'Saturday' && d !== 'Sunday'); }, 'The brackets are true on the five other days, and `not` turns that round.'],
    ['day == ("Saturday" or "Sunday")', function (d) { return d === 'Saturday'; }, 'Python works out the brackets first: `"Saturday" or "Sunday"` is `"Saturday"`, the first string that is not empty. Sunday is lost.'],
    ['day == "Saturday" and day == "Sunday"', function () { return false; }, 'No day is Saturday and Sunday at once, and `and` needs both halves to be true.'],
    ['"Saturday" or "Sunday" == day', function () { return true; }, 'Python reads it as `"Saturday" or ("Sunday" == day)`. A string that is not empty counts as true, so the test is true on every day.'],
    ['day == "Sunday" or "Saturday"', function () { return true; }, 'Python reads it as `(day == "Sunday") or "Saturday"`. A string that is not empty counts as true, so the test is true on every day.'],
    ['day != "Saturday" or day != "Sunday"', function () { return true; }, 'On a Saturday, `day != "Sunday"` is true, and `or` needs only one true half. So the test is true on every day.'],
    ['day != "Saturday" and day != "Sunday"', function (d) { return d !== 'Saturday' && d !== 'Sunday'; }, 'This test is true on the five days that are not Saturday and not Sunday: the opposite of the rule.']
  ];
  var NTH_TEST = ['the first test', 'the second test', 'the third test'];
  kind('B2.3.2', {
    id: 'days', q: 9, land: 3, form: 'Gostan', tag: 'the fault', keeps: 'a rule with two days', of: 60,
    make: function (r) {
      var chosen = r.shuffle([r.pick(DAY_TESTS.slice(0, 3))].concat(r.sample(DAY_TESTS.slice(3), 2)));
      var count = function (t) { return WEEK.filter(t[1]).length; }, rule = chosen.filter(function (t) { return DAY_TESTS.indexOf(t) < 3; })[0];
      return {
        spec: { tests: chosen.map(function (t) { return t[0]; }) },
        stem: [
          P('When a public holiday falls on a Saturday or a Sunday, schools get the Monday after it off. A program should print `Monday off` when `day` is Saturday or Sunday, and `no extra day` on the five other days.'),
          LINES([PY.monday[0], 'if ___:'].concat(PY.monday.slice(2)), 'Python'),
          P('Three pupils fill the gap of line 2 in three ways. Python runs all three without an error message.'),
          TABLE(['pupil', 'the test in line 2'], chosen.map(function (t, i) { return [String(i + 1), '`' + t[0] + '`']; }))
        ],
        parts: [
          part('On how many of the seven days does each program print `Monday off`?', chosen.map(function (t, i) {
            var c = count(t);
            return [num(NTH_TEST[i], c, [0, 1, 2, 5, 7].filter(function (x) { return x !== c; }).map(function (x) { return [x, DAY_TESTS.indexOf(t) < 3 ? 'Try the test on a Wednesday, on a Saturday and on a Sunday. ' + t[2] : t[2]]; }))];
          })),
          part('Work back from the counts', [[pick('the test that keeps the rule', NTH_TEST, NTH_TEST[chosen.indexOf(rule)], chosen.filter(function (t) { return t !== rule; }).map(function (t) {
            return [NTH_TEST[chosen.indexOf(t)], 'With that test the program prints `Monday off` on ' + many(count(t), 'day', 'days') + ', not on Saturday and Sunday only.'];
          }))]], { why: chosen.map(function (t, i) { return 'Pupil ' + (i + 1) + ': ' + t[2]; }).join(' ') })
        ]
      };
    }
  });

  // tests to write in Java. Each gap has its right filling and the kind of thing that fills it
  var JAVA_TESTS = [
    { py: 'not boy and age >= 15', java: '___boy ___ age >= 15', gaps: [['not', '!'], ['join', '&&']] },
    { py: 'boy or age < 13', java: 'boy ___ age < 13', gaps: [['join', '||']] },
    { py: '37 <= situps <= 39', java: '37 <= situps ___ ___ <= 39', gaps: [['join', '&&'], ['name', 'situps']] },
    { py: 'grade == "A"', java: 'grade___("A")', gaps: [['equals', '.equals']] },
    { py: 'grade != "E"', java: '___grade.equals("E")', gaps: [['not', '!']] },
    { py: 'not (boy and age >= 15)', java: '___(boy ___ age >= 15)', gaps: [['not', '!'], ['join', '&&']] },
    { py: 'day == "Saturday" or day == "Sunday"', java: 'day___("Saturday") ___ day.equals("Sunday")', gaps: [['equals', '.equals'], ['join', '||']] },
    { py: 'age >= 15 and not boy', java: 'age >= 15 ___ ___boy', gaps: [['join', '&&'], ['not', '!']] },
    { py: 'situps > 42 or situps < 31', java: 'situps > 42 ___ situps < 31', gaps: [['join', '||']] },
    { py: 'boy and 34 <= situps <= 36', java: 'boy ___ 34 <= situps ___ situps <= 36', gaps: [['join', '&&'], ['join', '&&']] }
  ];
  var JAVA_GAPS = {
    not: { o: ['!', 'not', '~', '!='], say: { not: 'That is Python. Java writes "not" as a sign.', '~': 'In Java, `~` changes every bit of a whole number. It does not work on true and false.', '!=': '`!=` compares two values. Here the test is one value, and true must become false.' } },
    join: { o: ['&&', '||', 'and', 'or'], say: { and: 'That is Python. Java writes it with two signs.', or: 'That is Python. Java writes it with two signs.', '&&': '`&&` is Java\'s `and`, and `||` is its `or`.', '||': '`&&` is Java\'s `and`, and `||` is its `or`.' } },
    equals: { o: ['.equals', '==', '.is', '='], say: { '==': 'This compiles, and it can even seem to work. But for two strings, `==` asks whether they are the same object, not whether they hold the same letters.', '.is': 'A Java string has no method `is`.', '=': 'One `=` stores a value. It does not compare.' } },
    name: { o: ['situps', 'age', 'grade', '37'], say: { age: 'Both comparisons are about the same name.', grade: '`grade` is a string. Java cannot compare it with `<=`.', '37': 'Java cannot chain two comparisons. The second one needs its own left side.' } }
  };
  kind('B2.3.2', {
    id: 'java', q: 10, land: 3, form: 'Translate', tag: 'the language', keeps: 'tests from this flat', of: 60,
    make: function (r) {
      var rows = r.sample(JAVA_TESTS, 3), marks = [];
      rows.forEach(function (row, n) {
        marks.push(row.gaps.map(function (gap, g) {
          var kindOf = JAVA_GAPS[gap[0]];
          return pick('test ' + (n + 1) + ': ' + (row.gaps.length === 1 ? 'the gap' : g ? 'the second gap' : 'the first gap'), kindOf.o, gap[1], kindOf.o.filter(function (o) { return o !== gap[1]; }).map(function (o) { return [o, kindOf.say[o]]; }));
        }));
      });
      return {
        spec: { rows: rows.map(function (row) { return { py: row.py, java: row.java, options: row.gaps.map(function (gap) { return JAVA_GAPS[gap[0]].o; }) }; }) },
        stem: [
          P('Write each Python test in Java. `boy` is true or false, `age` and `situps` are whole numbers, and `grade` and `day` are strings. Java compares two strings with `.equals()`, as in `day.equals("Sunday")`.'),
          TABLE(['test', 'Python', 'Java, with gaps'], rows.map(function (row, n) { return [String(n + 1), '`' + row.py + '`', '`' + row.java + '`']; }), '', true)
        ],
        parts: [part('Fill each gap', marks, { why: 'Java writes `and` as `&&`, `or` as `||` and `not` as `!`. It cannot chain two comparisons: each comparison needs both of its sides, and `&&` joins the two. Two strings are compared with `.equals()`.' })]
      };
    }
  });
});
