/* The fresh questions of unit B2.1.3, Handling exceptions. Only the page of this unit loads this script: see "Fresh questions" in
   site/README.md. Each answer comes from the few lines of JavaScript beside its kind, and tools/fresh_answers.py works it out again by
   running the printed Python. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, seq = K.seq, words = K.words, said = K.said, sameWidth = K.sameWidth,
    MINUS = K.MINUS, P = K.P, TABLE = K.TABLE, fine = K.fine;

  // the listings that the unit prints: tools/check-site.js compares each with typeset/gen/b2-0103.json
  var PY = {
    careful: ['lines = ["10", "8", "$20", "", "ten", "6"]', 'total = 0', 'skipped = 0', 'for line in lines:', '    try:', '        amount = int(line)', '        total = total + amount', '    except ValueError:', '        skipped = skipped + 1', '    finally:', '        print(total)', 'print("skipped", skipped)'],
    outside: ['lines = ["10", "8", "$20", "", "ten", "6"]', 'total = 0', 'skipped = 0', 'try:', '    for line in lines:', '        amount = int(line)', '        total = total + amount', 'except ValueError:', '    skipped = skipped + 1', 'print(total, skipped)'],
    sweets: ['sweets = 24', 'children = 5', 'print("open the tin")', 'try:', '    each = sweets // children', '    print("each child gets", each)', 'except ZeroDivisionError:', '    print("nobody came")', 'finally:', '    print("close the tin")', 'print("lights off")'],
    way_1: ['def way_1(text):', '    if text.isdigit():', '        return int(text)', '    return "Type a number."'],
    way_2: ['def way_2(text):', '    try:', '        return int(text)', '    except ValueError:', '        return "Type a number."']
  };
  var CODE = K.listings('B2.1.3', PY, {});

  function pyInt(t) { var m = /^\s*([+-]?)(\d+)\s*$/.exec(t); return m ? Number(m[1] + m[2]) : null; }   // what int(text) gives. null: it raises a ValueError
  function pyDigits(t) { return /^\d+$/.test(t); }                                                       // text.isdigit()
  var VE = ['VE', 'ValueError'], WHOLE = '`int` reads the whole text, or nothing. It does not stop part of the way and keep what it has.';
  function Q(t) { return '`"' + t + '"`'; }   // a text, shown with its quotes

  // one call of int. texts: [the text, the wrong answers with their hints], by the number n
  var INTS = [
    { say: 'Spaces', calls: [
      function (n) { return [' ' + n + ' ', [['VE', 'Spaces around the digits are fine: `int` takes them off first.']]]; },
      function (n) { return [' ' + n, [['VE', 'A space in front of the digits is fine: `int` takes it off first.']]]; },
      function (n) { return [n + ' ', [['VE', 'A space after the digits is fine: `int` takes it off first.']]]; },
      function (n) { var a = String(n).charAt(0), b = String(n).charAt(1); return [a + ' ' + b, [[n, 'This space stands between two digits. Does `int` take off a space there?'], [a, WHOLE]]]; },
      function (n) { var a = String(n).charAt(0), b = String(n).charAt(1); return [' ' + a + ' ' + b + ' ', [[n, '`int` takes off the spaces at the two ends only. Can it read a space inside?'], [a, WHOLE]]]; }
    ] },
    { say: 'A zero in front, and a point', calls: [
      function (n) { return ['0' + n, [['VE', 'A zero in front is fine for `int`.'], ['0' + n, 'That is still the text. How does Python print this integer?']]]; },
      function (n) { return ['00' + n, [['VE', 'Zeros in front are fine for `int`.'], ['00' + n, 'That is still the text. How does Python print this integer?']]]; },
      function (n) { return [n + '.50', [[n, '`int` does not cut the text at the point. Is a point part of a whole number?'], [n + 1, '`int` does not round text. Is a point part of a whole number?'], [n + '.5', 'That is a decimal, and `int` gives whole numbers only. It does not cut or round the text.'], [n + '.50', 'That is a decimal, and `int` gives whole numbers only. It does not cut or round the text.']]]; },
      function (n) { return [n + '.0', [[n, 'Is a point part of a whole number, even with a zero after it?'], [n + '.0', 'That is a decimal, and `int` gives whole numbers only. It does not cut or round the text.']]]; }
    ] },
    { say: 'A sign in front, and other marks', calls: [
      function (n) { return ['-' + n, [['VE', 'Is there anything in this text that is not part of a whole number?'], [n, 'Look at what stands in front of the digits. Is it part of the number?']]]; },
      function (n) { return ['+' + n, [['VE', '`int` reads a plus sign in front.'], ['+' + n, 'That is still the text. How does Python print this integer?']]]; },
      function (n) { return [n + ',000', [[n * 1000, 'People write a comma there. Is a comma part of a number for `int`?'], [n, WHOLE]]]; },
      function (n) { return ['$' + n, [[n, '`int` reads digits, with one plus or minus sign in front at most. What else stands in this text?']]]; },
      function (n) { return ['- ' + n, [[-n, 'The space stands between the sign and the digits. `int` takes off spaces at the two ends only.'], [n, 'The space stands between the sign and the digits. `int` takes off spaces at the two ends only.']]]; }
    ] }
  ];
  kind('B2.1.3', {
    id: 'int', q: 1, land: 1, form: 'Predict', tag: 'the text that `int` must read', keeps: 'the call `int(text)`', of: 60,
    make: function (r) {
      var n = r.pick([12, 15, 18, 24, 25, 28, 32, 36, 45, 48, 52, 64, 75, 86, 96]), sets, flat, reads;
      do { // two calls for each part. Of the six, at least two give a number and at least two raise the exception
        sets = INTS.map(function (g) { return r.sample(g.calls, 2).map(function (f) { return f(n); }); });
        flat = sets[0].concat(sets[1], sets[2]);
        reads = flat.filter(function (c) { return pyInt(c[0]) != null; }).length;
      } while (reads < 2 || reads > 4);
      var blank = function (c) {
        var v = pyInt(c[0]), label = '`int("' + c[0] + '")`', wrong = c[1].map(function (w) { return [String(w[0]), w[1]]; });
        if (v == null) return words(label, VE, wrong, 'VE');
        var ve = wrong.filter(function (w) { return w[0] === 'VE'; })[0];
        return said(label, String(v), wrong.concat(ve ? [['ValueError', ve[1]]] : []));
      };
      return {
        spec: { calls: flat.map(function (c) { return 'int("' + c[0] + '")'; }) },
        stem: [P('A boy of seven types amounts into a file, and `int` must read each text. Fill in what each call gives: a number, or VE when `int` raises a `ValueError`.')],
        parts: (function () { var all = sameWidth(flat.map(blank)); return INTS.map(function (g, i) { return part(g.say, [all.slice(2 * i, 2 * i + 2)]); }); })()
      };
    }
  });

  // a file of festive packets: what the boy types
  var PACKETS = {
    good: [2, 6, 8, 10, 12, 20, 50],
    words: { 6: 'six', 8: 'eight', 12: 'twelve', 20: 'twenty' },
    bad: [ // [the text, what a hasty reader would add, how the hints name the text]
      function (n) { return ['$' + n, n]; },
      function (n) { return [n + '.0', n]; },
      function (n) { return [n + ' dollars', n]; },
      function (n) { return PACKETS.words[n] ? [PACKETS.words[n], n] : ['$' + n + '.00', n]; },
      function (n) { return n > 9 ? [String(n).charAt(0) + ' ' + String(n).charAt(1), n] : [n + '!', n]; },
      function () { return ['', 0]; }
    ],
    tricky: [
      function (n) { return [' ' + n + ' ', '`int` takes off the spaces around the digits']; },
      function (n) { return ['0' + n, 'A zero in front is fine for `int`']; },
      function (n) { return ['+' + n, '`int` reads a plus sign in front']; }
    ]
  };
  function packetFile(entries) { return 'lines = [' + entries.map(function (e) { return '"' + e + '"'; }).join(', ') + ']'; }
  function carefulRun(entries) { // the program with the try inside the loop: after each line of the file, and at the end
    var total = 0, skipped = 0, rows = entries.map(function (e) {
      var v = pyInt(e), before = total;
      if (v == null) skipped++; else total += v;
      return { text: e, value: v, before: before, total: total };
    });
    return { rows: rows, total: total, skipped: skipped };
  }
  function named(e) { return e === '' ? 'the empty text' : Q(e); }
  kind('B2.1.3', {
    id: 'packets', q: 3, land: 1, form: 'Trace', tag: 'the input', keeps: 'the twelve lines of the program', of: 60,
    make: function (r) {
      var goods = r.shuffle(PACKETS.good), first = String(goods[0]), debt = r.pick([2, 6, 8, 10]), bads = r.shuffle(PACKETS.bad);
      var bad = bads[0](goods[1]), third = r.pick(['bad', 'good', 'tricky']), slip = {};
      var rest = [{ e: bad[0], kind: 'bad', adds: bad[1] }, { e: '-' + debt, kind: 'debt' }];
      if (third === 'bad') { var b2 = bads[1](goods[2]); rest.push({ e: b2[0], kind: 'bad', adds: b2[1] }); }
      else if (third === 'good') rest.push({ e: String(goods[2]), kind: 'good' });
      else { var t = r.pick(PACKETS.tricky)(goods[2]); rest.push({ e: t[0], kind: 'tricky', fine: t[1] }); }
      rest = r.shuffle(rest);
      var entries = [first].concat(rest.map(function (x) { return x.e; })), run = carefulRun(entries), line1 = packetFile(entries);
      var YN = ['yes', 'no'];
      var rowBlanks = function (x, i) { // i: 1 to 3, for file lines 2 to 4
        var at = '', row = run.rows[i], what = named(x.e);
        if (x.kind === 'bad') return [
          pick(at + 'does line 7 run?', YN, 'no', [['yes', 'Line 6 fails for ' + what + ', so the rest of the `try` is skipped.']]),
          pick(at + 'does line 9 run?', YN, 'yes', [['no', 'Line 6 raises a `ValueError`, and line 8 catches it.']]),
          num(at + 'line 11 prints', row.total, [[row.total + x.adds, 'Look at line 6. Can `int` read ' + what + '?'], [0, '`finally` prints the total so far, whatever happened.']])];
        if (x.kind === 'debt') return [
          pick(at + 'does line 7 run?', YN, 'yes', [['no', '`int` reads ' + MINUS + debt + ' without complaint, so line 7 runs.']]),
          pick(at + 'does line 9 run?', YN, 'no', [['yes', '`int` reads ' + MINUS + debt + ' without complaint, so nothing is raised.']]),
          num(at + 'line 11 prints', row.total, [[row.before, '`int` can read this line, so line 7 adds the amount to the total.'], [row.before + debt, 'The amount is ' + MINUS + debt + ', so the total goes down.']])];
        var fine = x.kind === 'tricky' ? x.fine : '`int` reads ' + what;
        return [
          pick(at + 'does line 7 run?', YN, 'yes', [['no', fine + ', so line 7 adds the amount.']]),
          pick(at + 'does line 9 run?', YN, 'no', [['yes', 'No exception is raised for ' + what + ', so the `except` part does not run.']]),
          num(at + 'line 11 prints', row.total, [[row.before, 'Line 7 adds the amount first. Then `finally` prints the new total.']])];
      };
      var debtAt = 0, badAt = [];
      rest.forEach(function (x, i) { if (x.kind === 'debt') debtAt = i + 2; if (x.kind === 'bad') badAt.push(i + 2); });
      var last = said('the last line of the screen', 'skipped ' + run.skipped, [['skipped ' + (run.skipped + 1), 'Only a line that `int` cannot read is skipped. `int` reads ' + MINUS + debt + '.'],
        ['skipped ' + (run.skipped - 1), 'Count each line of the file for which line 9 runs.'], [String(run.skipped), 'Write the whole line. Line 12 prints a word before the number.']]);
      return {
        spec: { lines: [line1].concat(PY.careful.slice(1)) },
        stem: [P('The boy types another file of four lines. Trace the program of the worked example for this file.'), CODE('careful', { edits: [[PY.careful[0], line1]] }),
          TABLE(['line of the file', 'does line 7 run?', 'does line 9 run?', 'line 11 prints'], [['1', 'yes', 'no', first]], 'The first line of the file, as an example')],
        parts: [
          part('Line 2 of the file, ' + named(rest[0].e), [rowBlanks(rest[0], 1)]),
          part('Line 3 of the file, ' + named(rest[1].e), [rowBlanks(rest[1], 2)]),
          part('Line 4 of the file, ' + named(rest[2].e) + ', and the end of the program', [rowBlanks(rest[2], 3).concat([last])]),
          part('A line of the file that is wrong but raises no exception', [[num('line of the file', debtAt, badAt.map(function (b) { return [b, 'Line ' + b + ' of the file does raise an exception, and the program counts it as skipped.']; }))]],
            { why: 'A packet cannot hold less than nothing, and `int` reads ' + MINUS + debt + ' without complaint. A program that raises no exception can still give a wrong total.' })
        ]
      };
    }
  });

  kind('B2.1.3', {
    id: 'outside', q: 4, land: 2, form: 'Predict', tag: 'where the `try` stands', keeps: 'the six lines of the file', of: 60,
    make: function (r) {
      var at = r.int(2, 5), goods = r.shuffle(PACKETS.good), bads = r.shuffle(PACKETS.bad), entries = [], i;
      for (i = 0; i < 6; i++) entries.push(String(goods[i]));
      entries[at - 1] = bads[0](goods[at - 1])[0];
      var second = at < 6 && r.bool() ? r.int(at + 1, 6) : 0;      // sometimes a second bad line comes later
      if (second) entries[second - 1] = bads[1](goods[second - 1])[0];
      var line1 = packetFile(entries), total = 0, careful = carefulRun(entries);
      for (i = 0; i < at - 1; i++) total += pyInt(entries[i]);
      var around = 'The `try` is around the whole loop now. The first bad line ends the loop.';
      return {
        spec: { lines: [line1].concat(PY.outside.slice(1)) },
        stem: [P('A cousin moves the `try` so that it stands around the whole loop. The file has six lines.'), CODE('outside', { edits: [[PY.outside[0], line1]] }),
          CODE('careful', { edits: [[PY.careful[0], line1]], mark: [], fold: 'The program of the worked example, with the `try` inside the loop' })],
        parts: [
          part('What the cousin\'s program prints', [[seq('line 10 prints', [total, 1], [[[careful.total, careful.skipped], around], [[total, careful.skipped], 'The first bad line ends the loop. So how many times does line 9 run?'],
            [[careful.total, 1], around], [[total], 'Line 10 prints two values: the total, then `skipped`.']])]]),
          part('Lines of the file that the loop never reaches', [[num('lines', 6 - at, [[7 - at, 'The loop did reach line ' + at + ' of the file. That is the one that raised the exception.'], [0, 'After the `except` part, the program does not go back into the loop.'],
            [at, 'That is how many lines the loop did reach.']])]]),
          part('The same file in the program of the worked example', [[
            num('the last total that it prints', careful.total, [[total, 'With the `try` inside the loop, one bad line is skipped and the loop goes on with the next line.']]),
            num('its count of skipped lines', careful.skipped, [[careful.skipped + 1, 'Count the lines of the file that `int` cannot read.'], [careful.skipped - 1, 'Count the lines of the file that `int` cannot read.'], [6 - at, 'That program reads every line of the file. It skips only a line that `int` cannot read.']])
          ]], { why: 'Around the loop, one bad line ends the reading: all or nothing. Inside the loop, one bad line costs one line.' })
        ]
      };
    }
  });

  var TIN = { words: { 3: 'three', 4: 'four', 5: 'five', 6: 'six', 7: 'seven', 8: 'eight' } };
  function tinRun(sweets, children) { // the eleven lines, for values that are numbers or text
    var says = ['open the tin'], error = null;
    if (typeof sweets !== 'number' || typeof children !== 'number') error = 'TypeError';
    else if (children === 0) says.push('nobody came');
    else says.push('each child gets ' + Math.floor(sweets / children));
    says.push('close the tin');
    if (!error) says.push('lights off');
    return { says: says, error: error };
  }
  kind('B2.1.3', {
    id: 'sweets', q: 8, land: 3, form: 'Trace', tag: 'the setting', keeps: 'try, except, finally', of: 60,
    make: function (r) {
      var c = r.int(3, 8), s = c * r.int(3, 7) + r.int(1, c - 1), few = r.int(2, c - 1);
      var py = function (v) { return typeof v === 'string' ? '"' + v + '"' : String(v); };
      var all = [
        { s: s, c: c }, { s: few, c: c }, { s: s, c: 0 },
        { s: s, c: r.bool() ? TIN.words[c] : String(c) }, { s: String(s), c: c }
      ], runs;
      do { runs = r.sample(all, 3); } while (runs.indexOf(all[3]) >= 0 && runs.indexOf(all[4]) >= 0);   // one run with a TypeError at most, so that no two runs have the same screen
      var noCatch = 'Line 7 names `ZeroDivisionError` only. Is a `TypeError` caught?', stops = 'Nothing handles the `TypeError`. Does the program still reach line 11?';
      var parts = runs.map(function (x, i) {
        var run = tinRun(x.s, x.c), says = run.says, end = says[says.length - 1], name = 'Run ' + (i + 1) + ': `sweets = ' + py(x.s) + '` and `children = ' + py(x.c) + '`', more = i === 2 ? { why: 'The tin is closed in all three runs. That is what `finally` is for.' } : null;
        if (run.error) return part(name + ', and a `' + run.error + '`', [[
          num('lines on the screen before the error message', says.length, [[3, stops], [1, '`finally` runs even when the program is about to stop.'], [4, noCatch], [0, 'Line 3 runs before the `try`, and `finally` runs even when the program is about to stop.']]),
          said('the last of them', end, [['lights off', stops], ['nobody came', noCatch], ['open the tin', '`finally` runs even when the program is about to stop.']])
        ]], more);
        if (x.c === 0) return part(name, [[
          num('lines on the screen', says.length, [[3, 'The exception is handled. Does the program go on after the `try` statement?'], [5, 'Line 5 fails. Does line 6 still run?'], [2, 'This exception is handled. Which lines run because of that?']]),
          said('its second line', says[1], [['each child gets 0', 'Can line 5 divide by 0? If not, which line runs next?'], ['close the tin', 'The `except` part runs first, and then `finally`.']]),
          said('its last line', end, [['close the tin', 'The exception was handled. Does the program stop after the `try` statement?']])
        ]], more);
        var q = Math.floor(x.s / x.c), exact = Math.round(100 * x.s / x.c) / 100;
        return part(name, [[
          num('lines on the screen', says.length, [[3, '`finally` runs when nothing goes wrong too, and then line 11 runs.'], [5, 'No exception is raised, so the `except` part is skipped.']]),
          said('its second line', says[1], [['each child gets ' + exact, 'Line 5 divides with `//`, not with `/`. What does `//` do with the part after the point?'], ['each child gets ' + (q + 1), '`//` does not round up.'],
            ['nobody came', x.s < x.c ? 'No exception is raised. Only dividing **by** 0 raises one.' : 'No exception is raised, so the `except` part is skipped.'], [String(q), 'Write the whole line. Line 6 prints three words before the number.']]),
          said('its last line', end, [['close the tin', 'No exception was raised. Does the program stop after the `try` statement?']])
        ]], more);
      });
      sameWidth([].concat.apply([], parts.map(function (p) { return p.mk[0].f; })));
      return {
        spec: { runs: runs.map(function (x) { return ['sweets = ' + py(x.s), 'children = ' + py(x.c)]; }) },
        stem: [P('A tin of sweets is shared among the children who visit. Lines 1 and 2 change from run to run. For each run, fill in what is on the screen.'), CODE('sweets', { mark: [1, 2] })],
        parts: parts
      };
    }
  });

  var TYPED = { // what a person types into the booking form, by the number n. way: what each way gives, T for "Type a number."
    differ: [
      function (n) { return { t: ' ' + n, one: '`isdigit` looks at every character. Is a space a digit?', two: '`int` takes off the spaces around the digits.' }; },
      function (n) { return { t: n + ' ', one: '`isdigit` looks at every character. Is a space a digit?', two: '`int` takes off the spaces around the digits.' }; },
      function (n) { return { t: '-' + n, one: '`isdigit` looks at every character. Is a minus sign a digit?', two: 'Is there anything in this text that is not part of a whole number?', minus: n }; },
      function (n) { return { t: '+' + n, one: '`isdigit` looks at every character. Is a plus sign a digit?', two: '`int` reads a plus sign in front.' }; }
    ],
    refused: [
      function (n) { return { t: n + ' pax', one: '`isdigit` looks at every character, not only at the digits.' }; },
      function (n) { return { t: n + '.5', one: '`isdigit` looks at every character. Is a point a digit?' }; },
      function (n) { return { t: 'about ' + n, one: '`isdigit` looks at every character, not only at the digits.' }; },
      function () { return { t: '', one: 'Is there any digit in an empty text?' }; }
    ],
    read: [
      function (n) { return { t: String(n) }; },
      function (n) { return { t: '0' + n, zero: true }; }
    ]
  };
  kind('B2.1.3', {
    id: 'ways', q: 9, land: 3, form: 'Like that also can?', tag: 'the method', keeps: 'what the user types', of: 60,
    make: function (r) {
      var n = r.int(2, 12), d = r.shuffle(TYPED.differ), third = r.bool() ? d[1](n + 1) : r.pick(TYPED.read)(n + 1);
      var typed = r.shuffle([d[0](n), r.pick(TYPED.refused)(n + 2), third]), T = ['T'];
      var gives = function (x, way) { var ok = way === 1 ? pyDigits(x.t) : pyInt(x.t) != null; return ok ? pyInt(x.t) : null; };
      var blank = function (x, way) {
        var v = gives(x, way), label = Q(x.t) + ': way ' + way + ' gives', bare = String(pyInt(x.t) == null ? '' : Math.abs(pyInt(x.t)));
        if (v == null) {
          var hint = way === 1 ? x.one : WHOLE;
          return words(label, T, fine([[String(pyInt(x.t) == null ? parseInt(x.t, 10) : pyInt(x.t)), hint], [bare, hint]]).filter(function (w) { return w[0] !== 'NaN'; }), 'T');
        }
        var wrong = [['T', way === 1 ? 'Every character is a digit, so `isdigit` says yes, and `int` reads the text.' : (x.two || '`int` reads this text.')]];
        if (x.minus) wrong.push([String(x.minus), 'Look at what stands in front of the digits. Is it part of the number?']);
        if (x.zero) wrong.push([x.t, 'That is still the text. How does Python print this integer?']);
        return said(label, String(v), wrong);
      };
      var differ = typed.filter(function (x) { return gives(x, 1) !== gives(x, 2); }).length, minus = typed.filter(function (x) { return x.minus; })[0];
      return {
        spec: { texts: typed.map(function (x) { return x.t; }) },
        stem: [P('A booking form asks how many people are coming. Two ways read what is typed. Fill in what each way gives for each text. Type T where the way answers "Type a number."'),
          CODE('way_1', { mark: [] }), CODE('way_2', { mark: [] })],
        parts: [
          part('Way 1, which asks `isdigit` first', [typed.map(function (x) { return blank(x, 1); })]),
          part('Way 2, which lets `int` try', [typed.map(function (x) { return blank(x, 2); })]),
          part('Texts for which the two ways give different answers', [[num('texts', differ, [[3 - differ, 'Compare the two answers for each text. Count the texts where they are not the same.'], [3, 'Both ways answer "Type a number." for one of the texts.'], [0, 'A space or a sign stops `isdigit`, and `int` reads past it.']])]],
            { why: 'Way 1 is stricter: `isdigit` says no to a space and to a sign. Way 2 lets `int` decide.' + (minus ? ' So way 2 lets a booking for ' + MINUS + minus.minus + ' people through: the number must be tested too.' : '') })
        ]
      };
    }
  });
});
