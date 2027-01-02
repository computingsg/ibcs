/* The fresh questions of unit B2.3.4, Functions and modularization. Only the page of this unit loads this script: see "Fresh
   questions" in site/README.md. Each answer comes from the few lines of JavaScript beside its kind, and tools/fresh_answers.py works
   it out again by running the printed Python. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, seq = K.seq, said = K.said, sameWidth = K.sameWidth, many = K.many, range = K.range,
    P = K.P, TABLE = K.TABLE, LINES = K.LINES, QS = K.QS;

  // the listings that the unit prints: tools/check-site.js compares each with typeset/gen/b2-0304.json
  var PY = {
    notices: ['def plural(n, word):', '    if n == 1:', '        return "1 " + word', '    return str(n) + " " + word + "s"', '', 'def notice(lifts, hours):', '    what = plural(lifts, "lift")', '    period = plural(hours, "hour")', '    return what + " closed for " + period', '', 'print(notice(1, 2))', 'print(notice(2, 1))'],
    says: ['def plural(n, word):', '    if n == 1:', '        print("1 " + word)', '    print(str(n) + " " + word + "s")', '', 'print(plural(1, "lift"))'],
    cousin_1: ['def plural(n, word):', '    text = str(n) + " " + word', '    if n != 1:', '        text = text + "s"', '    return text'],
    cousin_2: ['def plural(n, word):', '    if n > 1:', '        return str(n) + " " + word + "s"', '    return str(n) + " " + word'],
    fog_once: ['def fog(block):', '    text = "Fogging at Blk " + str(block)', '    return text + ". Close windows."', '', 'for block in [12, 14, 16]:', '    print(fog(block))'],
    post: ['def post(notices):', '    for text in notices:', '        print(text)', '', 'board = ["lift closed", "fogging", "no water"]', 'post(board)', 'post(board)']
  };
  K.listings('B2.3.4', PY, {});

  // the two functions of the page, as the page's program works them out
  function plural4(n, word) { return n === 1 ? '1 ' + word : n + ' ' + word + 's'; }
  function notice4(lifts, hours) { return plural4(lifts, 'lift') + ' closed for ' + plural4(hours, 'hour'); }
  function flip4(n, word) { return n === 1 ? '1 ' + word + 's' : n + ' ' + word; }   // the "s" the wrong way round
  var THINGS4 = ['bin', 'lamp', 'gate', 'pump', 'door', 'tap', 'sign', 'pipe', 'ramp', 'cart'];   // not the words of the page
  var FUNCS4 = PY.notices.slice(0, 9);
  function SCREEN(lines, cap) { var b = { t: 'code', lang: 'text', lines: lines }; if (cap) b.cap = cap; return b; }   // what the screen shows: no line numbers
  function FROM(n, block) { block.from = n; return block; }   // a listing whose first line has this number
  function FOLD(text, block) { block.fold = text; return block; }   // a listing kept closed until asked for
  var FIRST4 = 'The two functions, as the book prints them';

  var CALLS4 = [];   // not the calls of the page: (1, 2), (2, 1) and (3, 1)
  [3, 4, 5, 6, 8, 12, 24, 48].forEach(function (h) { CALLS4.push([1, h]); });
  [4, 5, 6, 7, 8].forEach(function (l) { CALLS4.push([l, 1]); });
  [[1, 1], [2, 3], [2, 6], [2, 12], [3, 2], [3, 4], [3, 24], [4, 2], [4, 8], [5, 3], [5, 12], [6, 2], [6, 5]].forEach(function (c) { CALLS4.push(c); });
  var LINE3_IN = ['the first call of plural only', 'the second call of plural only', 'both calls of plural', 'neither call of plural'];   // options are plain text: a backtick would show
  var WORDS4 = ['"lift"', '"hour"', '"lifts"', '"hours"'];
  kind('B2.3.4', {
    id: 'call', q: 1, land: 1, form: 'Trace', tag: 'the call', keeps: 'the two functions of the office', list: CALLS4,
    make: function (r, item) {
      var l = item[0], h = item[1], what = plural4(l, 'lift'), period = plural4(h, 'hour'), all = notice4(l, h);
      var in3 = l === 1 && h === 1 ? 2 : l === 1 ? 0 : h === 1 ? 1 : 3;
      var ess = function (n) { return n === 1 ? 'When `n` is 1, line 3 hands back the word as it is, without an "s".' : 'When `n` is not 1, line 4 adds an "s" to the word.'; };
      var texts = sameWidth([
        said('`notice(' + l + ', ' + h + ')` hands back', all, [
          [flip4(l, 'lift') + ' closed for ' + period, 'Look at the first call of `plural` again. ' + ess(l)],
          [what + ' closed for ' + flip4(h, 'hour'), 'Look at the second call of `plural` again. ' + ess(h)],
          l !== h ? [notice4(h, l), 'The first argument, ' + l + ', is the number of lifts.'] : null]),
        said('the first call hands back', what, [[flip4(l, 'lift'), ess(l)], [period, 'The first call is the one in line 7, for the lifts.']]),
        said('the second call hands back', period, [[flip4(h, 'hour'), ess(h)], [what, 'The second call is the one in line 8, for the hours.']])
      ]);
      var runs = 'Line 3 runs when the test `n == 1` is true. `n` is ' + l + ' in the first call and ' + h + ' in the second.';
      return {
        spec: { call: [l, h] },
        stem: [
          P('The office prints one more notice: `print(notice(' + l + ', ' + h + '))`. Follow its three calls through the two functions of the office.'),
          LINES(FUNCS4, 'Python: the two functions')
        ],
        parts: [
          part('The three calls', [
            [num('`notice`: `lifts` gets', l, [l !== h ? [h, 'The first argument goes to the first parameter: `lifts` gets ' + l + '.'] : null]),
              num('`notice`: `hours` gets', h, [l !== h ? [l, 'The second argument goes to the second parameter: `hours` gets ' + h + '.'] : null]), texts[0]],
            [num('the first call of `plural`: `n` gets', l, [l !== h ? [h, 'Line 7 is the first call: `plural(lifts, "lift")`. `lifts` holds ' + l + '.'] : null]),
              pick('the first call: `word` gets', WORDS4, WORDS4[0], [[WORDS4[1], 'Line 7 is the first call, and it passes "lift".'], [WORDS4[2], 'The call passes "lift". Any "s" is added inside `plural`, in line 4.'], [WORDS4[3], 'Line 7 is the first call, and it passes "lift".']]), texts[1]],
            [num('the second call of `plural`: `n` gets', h, [l !== h ? [l, 'Line 8 is the second call: `plural(hours, "hour")`. `hours` holds ' + h + '.'] : null]),
              pick('the second call: `word` gets', WORDS4, WORDS4[1], [[WORDS4[0], 'Line 8 is the second call, and it passes "hour".'], [WORDS4[3], 'The call passes "hour". Any "s" is added inside `plural`, in line 4.'], [WORDS4[2], 'Line 8 is the second call, and it passes "hour".']]), texts[2]]
          ]),
          part('One line, two calls', [[pick('line 3, `return "1 " + word`, runs in', LINE3_IN, LINE3_IN[in3], LINE3_IN.map(function (o) { return [o, runs]; }))]])
        ]
      };
    }
  });

  var PRINTS4 = [];
  THINGS4.forEach(function (w, i) { PRINTS4.push([1, w]); PRINTS4.push([[2, 3, 4, 6, 7, 9][i % 6], w]); PRINTS4.push([[5, 8, 10, 12, 20, 30][(i + 3) % 6], w]); });
  kind('B2.3.4', {
    id: 'print', q: 2, land: 1, form: 'Compare', tag: 'one word, twice', keeps: 'the cousin\'s version, with `print` for `return`', list: PRINTS4,
    make: function (r, item) {
      var n = item[0], w = item[1], one = n === 1, lines = PY.says.slice();
      lines[5] = 'print(plural(' + n + ', ' + QS(w) + '))';
      var shown = one ? ['1 ' + w, '1 ' + w + 's', 'None'] : [n + ' ' + w + 's', 'None'], before = shown[shown.length - 2];
      var not3 = 'The test `' + n + ' == 1` is false, so line 3 does not run. Line 4 prints the word with an "s".';
      var texts = sameWidth([
        said('the first line', shown[0], [one ? ['1 ' + w + 's', 'Line 3 comes first, and it prints "1 ' + w + '". The function then goes on to line 4.'] : [n + ' ' + w, not3], ['None', 'The lines inside the function print first. `None` comes last, from line 6.']], true),
        said('the line before the last', before, [one ? ['1 ' + w, 'That is the first line. `print` does not end the function: line 4 runs next and prints "1 ' + w + 's".'] : [n + ' ' + w, not3], ['None', '`None` is the last line. The line before it comes from line 4.']], true),
        said('the last line', 'None', [[before, 'That text was printed inside the function. The function hands nothing back, so line 6 prints `None`.'], [plural4(n, w), 'Nothing is handed back to line 6: the function has no `return`. Line 6 prints `None`.']], true)
      ]);
      return {
        spec: { lines: lines },
        stem: [
          P('A cousin writes `print` for `return`, twice. This is the cousin\'s Python version of `plural`, with a main line for ' + many(n, w, w + 's') + '.'),
          LINES(lines, 'Python: the cousin\'s version')
        ],
        parts: [
          part('What this version shows', [
            [num('lines shown', shown.length, one ? [[1, 'Line 3 prints, and the function goes on: `print` does not end a function. Line 4 prints too. Then line 6 prints what the call hands back.'], [2, 'Three lines print: one from line 3, one from line 4, and one from line 6.']] : [[1, 'Line 4 prints inside the function. Then line 6 prints what the call hands back.'], [3, not3]])],
            texts
          ]),
          part('The two words', [[
            pick('after a `print` line, a function', ['goes on to its next line', 'ends and hands a value back', 'starts again at its first line'], 'goes on to its next line', [['ends and hands a value back', 'That is what `return` does. `print` only shows text on the screen.'], ['starts again at its first line', 'Nothing sends a function back to its first line. After `print`, the next line runs.']]),
            pick('a function that ends without `return` hands back', ['None', '0', 'an empty text', 'the text printed last'], 'None', [['0', 'Python hands back `None`, which is not a number.'], ['an empty text', 'Python hands back `None`. Printed, it shows as the word None.'], ['the text printed last', 'Printing does not hand anything back. The caller gets `None`.']])
          ]], { why: 'Only `return` hands a value to the place of the call, and ends the function. In Java this version needs a `void` header, and its main line does not compile: there is no value to print.' })
        ]
      };
    }
  });

  var SAME4 = [   // bodies that hand back the page's text for every n, and what each does when n is 0
    { body: PY.cousin_1.slice(1), zero: '`0 != 1` is true, so the "s" is added.' },
    { body: ['    if n == 1:', '        return str(n) + " " + word', '    return str(n) + " " + word + "s"'], zero: '`0 == 1` is false, so the last line adds the "s".' },
    { body: ['    ending = "s"', '    if n == 1:', '        ending = ""', '    return str(n) + " " + word + ending'], zero: '`0 == 1` is false, so `ending` stays "s".' },
    { body: ['    if n != 1:', '        return str(n) + " " + word + "s"', '    return "1 " + word'], zero: '`0 != 1` is true: the branch with the "s".' }
  ];
  var DIFF4 = [   // bodies that differ from the page when n is 0
    { body: PY.cousin_2.slice(1), zero: function (w) { return '0 ' + w; }, why: 'Its test is `n > 1`. That is false for 0, so 0 gets no "s".' },
    { body: ['    if n < 2:', '        return str(n) + " " + word', '    return str(n) + " " + word + "s"'], zero: function (w) { return '0 ' + w; }, why: 'Its test is `n < 2`. That is true for 0, so 0 gets no "s".' },
    { body: ['    text = str(n) + " " + word', '    if n >= 2:', '        text = text + "s"', '    return text'], zero: function (w) { return '0 ' + w; }, why: 'Its test is `n >= 2`. That is false for 0, so 0 gets no "s".' },
    { body: ['    if n == 0:', '        return "no " + word + "s"', '    if n == 1:', '        return "1 " + word', '    return str(n) + " " + word + "s"'], zero: function (w) { return 'no ' + w + 's'; }, why: 'It has a branch of its own for 0.' }
  ];
  var BODIES4 = [];   // every pair of one body of each sort, in both orders, but for the pair that the page prints
  SAME4.forEach(function (s, si) { DIFF4.forEach(function (d, di) { [true, false].forEach(function (first, k) {
    if (si === 0 && di === 0) return;
    var n = BODIES4.length;
    BODIES4.push([si, di, first, THINGS4[(n * 3) % 10]]);
    BODIES4.push([si, di, first, THINGS4[(n * 3 + 5 + k) % 10]]);
  }); }); });
  kind('B2.3.4', {
    id: 'body', q: 3, land: 1, form: 'Like that also can?', tag: 'the body', keeps: 'the header of `plural`', list: BODIES4,
    make: function (r, item) {
      var same = SAME4[item[0]], diff = DIFF4[item[1]], sameAt = item[2] ? 1 : 2, diffAt = 3 - sameAt, w = item[3];
      var cousins = item[2] ? [same.body, diff.body] : [diff.body, same.body];
      var page0 = '0 ' + w + 's', diff0 = diff.zero(w), call = '`plural(0, ' + QS(w) + ')`';
      var forCousin = function (at) {
        return at === sameAt ? said('cousin ' + at, page0, [['0 ' + w, 'Follow the body of cousin ' + at + ' with `n` at 0. ' + same.zero]], true)
          : said('cousin ' + at, diff0, [[page0, 'Follow the body of cousin ' + at + ' with `n` at 0. ' + diff.why]], true);
      };
      return {
        spec: { word: w, cousins: cousins },
        stem: [
          P('Two cousins rewrite the body of `plural`, under the same header. Like that also can?'),
          LINES(PY.notices.slice(0, 4), 'Python: the office'),
          FROM(2, LINES(cousins[0], 'Cousin 1: a new body, from line 2')),
          FROM(2, LINES(cousins[1], 'Cousin 2: a new body, from line 2'))
        ],
        parts: [
          part(call + ' hands back', [sameWidth([said('the office', page0, [['0 ' + w, 'Line 3 runs only when `n` is 1. For 0, line 4 adds the "s".']], true), forCousin(1), forCousin(2)])]),
          part('Like that also can?', [[
            pick('the body that hands back the office\'s text for every `n`', ['cousin 1', 'cousin 2', 'both cousins', 'neither cousin'], 'cousin ' + sameAt, [
              ['cousin ' + diffAt, 'Try `n` at 0 in the body of cousin ' + diffAt + '. ' + diff.why],
              ['both cousins', 'Try `n` at 0 in the body of cousin ' + diffAt + '. ' + diff.why],
              ['neither cousin', 'Try 0, 1 and 2 in the body of cousin ' + sameAt + '. Each time it hands back the office\'s text.']]),
            pick('the other body differs when `n` is', ['0', '1', '2', '10'], '0', [['1', 'For 1, both bodies hand back "1 ' + w + '".'], ['2', 'For 2, both bodies hand back "2 ' + w + 's".'], ['10', 'For 10, both bodies hand back "10 ' + w + 's".']])
          ]]),
          part('The rest of the program', [[
            num('lines of `notice` to change for a new body of `plural`', 0, [[2, 'Lines 7 and 8 call `plural` by its header. A new body under the same header changes nothing for the caller.'], [1, 'A caller uses a function by its header. A new body under the same header changes nothing for the caller.']]),
            pick('what `notice` needs from `plural` stays the same:', ['its header', 'its body', 'its local names'], 'its header', [['its body', 'The body is what the cousins rewrote. A caller never looks inside it.'], ['its local names', 'Local names such as `text` live inside `plural` only. A caller cannot use them.']])
          ]])
        ]
      };
    }
  });

  var SUMS4 = [['2 + 3', 5], ['4 - 3', 1], ['2 * 3', 6], ['5 - 4', 1], ['1 + 1', 2], ['3 * 3', 9], ['6 - 5', 1], ['4 + 2', 6], ['7 - 3', 4], ['2 * 2', 4], ['9 - 8', 1], ['3 + 4', 7]];
  var LENS4 = ['gate', 'tap', 'lamps', 'B', 'pump', 'no', 'A', 'closed'];
  var JOINS4 = [[3, 1, false], [2, 1, true], [1, 4, false], [1, 2, true], [5, 1, false], [1, 1, true], [2, 2, false], [1, 6, true], [4, 1, false], [3, 1, true]];   // two numbers, and whether " and " stands between the two calls
  var NESTS4 = [[1, 3], [2, 1], [3, 1], [2, 3], [1, 4], [4, 1], [3, 2], [1, 1]];
  kind('B2.3.4', {
    id: 'args', q: 4, land: 2, form: 'Predict', tag: 'the arguments', keeps: 'the function `plural` of the office', list: range(0, 60),
    make: function (r, i) {
      var w = THINGS4[(i * 3) % 10], v = THINGS4[(i * 3 + 1) % 10], sum = SUMS4[i % 12], word = LENS4[i % 8], join = JOINS4[i % 10], nest = NESTS4[i % 8];
      var len = word.length, a = join[0], b = join[1], inner = plural4(nest[1], w), outer = nest[0] === 1 ? '1 ' + inner : nest[0] + ' ' + inner + 's';
      var rows = [
        { text: 'plural(' + sum[0] + ', ' + QS(w) + ')', back: plural4(sum[1], w), wrong: [
          [sum[0] + ' ' + w + 's', 'An argument is worked out first: `' + sum[0] + '` is ' + sum[1] + '. So `n` gets ' + sum[1] + '.'],
          [flip4(sum[1], w), '`' + sum[0] + '` is ' + sum[1] + '. ' + (sum[1] === 1 ? 'When `n` is 1, line 3 hands back the word without an "s".' : 'When `n` is not 1, line 4 adds an "s".')]] },
        { text: 'plural(len(' + QS(word) + '), "letter")', back: plural4(len, 'letter'), wrong: [
          [flip4(len, 'letter'), '`len(' + QS(word) + ')` is ' + len + '. ' + (len === 1 ? 'When `n` is 1, line 3 hands back the word without an "s".' : 'When `n` is not 1, line 4 adds an "s".')],
          [word + ' letters', '`len` hands back a number: ' + QS(word) + ' has ' + many(len, 'character', 'characters') + '. That number becomes `n`.']] },
        join[2] ? { text: 'plural(' + a + ', ' + QS(w) + ') + " and " + plural(' + b + ', ' + QS(v) + ')', back: plural4(a, w) + ' and ' + plural4(b, v), wrong: [
          [plural4(a, w) + 'and' + plural4(b, v), 'The text between the two calls is `" and "`, with a space on each side of the word.'],
          [flip4(a, w) + ' and ' + plural4(b, v), 'The first call has `n` at ' + a + '.'], [plural4(a, w) + ' and ' + flip4(b, v), 'The second call has `n` at ' + b + '.']] }
          : { text: 'plural(' + a + ', ' + QS(w) + ') + plural(' + b + ', ' + QS(w) + ')', back: plural4(a, w) + plural4(b, w), wrong: [
            [plural4(a, w) + ' ' + plural4(b, w), '`+` joins two texts as they are. Neither text has a space at its end, so nothing stands between them.'],
            [plural4(a + b, w), '`+` stands between two texts here, so it joins them. No numbers are added.']] },
        { text: 'plural(' + nest[0] + ', plural(' + nest[1] + ', ' + QS(w) + '))', back: outer, wrong: [
          nest[0] !== 1 ? [nest[0] + ' ' + inner, 'The inner call hands back "' + inner + '". That text is the `word` of the outer call, and line 4 adds an "s" to it.'] : ['1 ' + inner + 's', 'In the outer call `n` is 1, so line 3 hands back "1 " and the word as it is.'],
          [plural4(nest[0], w), 'The inner call runs first. What it hands back, "' + inner + '", becomes the `word` of the outer call.'],
          [inner, 'That is what the inner call hands back. The outer call then puts its own number in front.']] }
      ];
      var blanks = sameWidth(rows.map(function (row, k) { return said('call ' + (k + 1) + ' hands back', row.back, row.wrong, true); }));
      return {
        spec: { calls: rows.map(function (row) { return row.text; }) },
        stem: [
          P('An argument can be any expression. It is worked out first, and then the call starts. What does each call of the office\'s `plural` hand back?'),
          TABLE(['call', 'Python'], rows.map(function (row, k) { return [String(k + 1), '`' + row.text + '`']; }), '', true),
          FOLD('The function `plural`, as the book prints it', LINES(PY.notices.slice(0, 4), 'Python'))
        ],
        parts: [part('What each call hands back', [blanks.slice(0, 2), blanks.slice(2)], { why: 'A call that stands as an argument runs first. What it hands back becomes the parameter. In Java, the length of a text is `' + QS(word) + '.length()`.' })]
      };
    }
  });

  // ---- question 5: the gecko's two tries at `notice`
  var DID4 = ['swapped two arguments', 'left out an argument', 'added an argument', 'joined a number to text', 'did not keep a result'];
  var TYPE_JOIN = 'TypeError: can only concatenate str (not "int") to str';
  var TRIES4 = [   // line: the line of `notice` that the gecko changes. stop: where Python stops, and in which function. java: what Java does with the same change
    { line: 7, text: '    what = plural("lift", lifts)', did: 0, stop: 4, deep: true, says: TYPE_JOIN, how: 'In the call of line 7 the text now comes first, so `n` gets "lift" and `word` gets the number. Line 4 then tries to join that number to text.', java: 'refuses' },
    { line: 8, text: '    period = plural("hour", hours)', did: 0, stop: 4, deep: true, says: TYPE_JOIN, how: 'In the call of line 8 the text now comes first, so `n` gets "hour" and `word` gets the number. Line 4 then tries to join that number to text.', java: 'refuses' },
    { line: 7, text: '    what = plural(lifts)', did: 1, stop: 7, says: 'TypeError: plural() missing 1 required positional argument: \'word\'', how: '`plural` has two parameters, and the call of line 7 gives it one argument. The call cannot start.', java: 'refuses' },
    { line: 8, text: '    period = plural(hours)', did: 1, stop: 8, says: 'TypeError: plural() missing 1 required positional argument: \'word\'', how: '`plural` has two parameters, and the call of line 8 gives it one argument. The call cannot start.', java: 'refuses' },
    { line: 7, text: '    what = plural(lifts, "lift", "s")', did: 2, stop: 7, says: 'TypeError: plural() takes 2 positional arguments but 3 were given', how: '`plural` has two parameters, and the call of line 7 gives it three arguments. The call cannot start.', java: 'refuses' },
    { line: 8, text: '    period = plural(hours, "hour", "s")', did: 2, stop: 8, says: 'TypeError: plural() takes 2 positional arguments but 3 were given', how: '`plural` has two parameters, and the call of line 8 gives it three arguments. The call cannot start.', java: 'refuses' },
    { line: 9, text: '    return what + " closed for " + hours', did: 3, stop: 9, says: TYPE_JOIN, how: 'Line 9 now ends with `hours`, which holds a number. Python does not join a number to text with `+`.', java: 'joins' },
    { line: 9, text: '    return lifts + " closed for " + period', did: 3, stop: 9, says: 'TypeError: unsupported operand type(s) for +: \'int\' and \'str\'', how: 'Line 9 now starts with `lifts`, which holds a number. Python does not join a number to text with `+`.', java: 'joins' },
    { line: 7, text: '    plural(lifts, "lift")', did: 4, stop: 9, says: 'NameError: name \'what\' is not defined', how: 'Line 7 still calls `plural`, but nothing keeps what the call hands back. The name `what` never gets a value, and line 9 needs it.', java: 'refuses' },
    { line: 8, text: '    plural(hours, "hour")', did: 4, stop: 9, says: 'NameError: name \'period\' is not defined', how: 'Line 8 still calls `plural`, but nothing keeps what the call hands back. The name `period` never gets a value, and line 9 needs it.', java: 'refuses' }
  ];
  var ENDS4 = [[[4, 6], [1, 3]], [[1, 5], [2, 8]]];   // the two calls at the end of the program: not the calls of the page
  var TRIES4_LIST = [];
  TRIES4.forEach(function (t, i) { [0, 1].forEach(function (second) { [0, 1].forEach(function (ends) { TRIES4_LIST.push([i, second, ends]); }); }); });
  var IN4 = ['the function plural', 'the function notice', 'the main program'];
  kind('B2.3.4', {
    id: 'tries', q: 5, land: 2, form: 'Sabo', tag: 'one line of `notice`, in two tries', keeps: 'the program of the office, with two other calls', bug: true, list: TRIES4_LIST,
    make: function (r, item) {
      var t = TRIES4[item[0]], shows = item[1] === 1, ends = ENDS4[item[2]], a = ends[0], b = ends[1];
      var lines = PY.notices.slice();
      lines[10] = 'print(notice(' + a[0] + ', ' + a[1] + '))';
      lines[11] = 'print(notice(' + b[0] + ', ' + b[1] + '))';
      var mended = lines.slice();
      lines[t.line - 1] = t.text;
      var trace = ['Traceback (most recent call last):', '  File "notices.py", line 11, in <module>', '  File "notices.py", line ' + (t.deep ? t.line : t.stop) + ', in notice'].concat(t.deep ? ['  File "notices.py", line 4, in plural'] : [], [t.says]);
      var second = shows ? '    print(what + " closed for " + period)' : '    what + " closed for " + period', first = notice4(a[0], a[1]);
      var printed2 = shows ? [first, 'None', notice4(b[0], b[1]), 'None'] : ['None', 'None'];
      var texts = sameWidth([
        said('the first line', printed2[0], [shows ? ['None', 'Line 9 prints the notice while the call still runs. The `None` comes after it, from line 11.'] : [first, 'Line 9 works the text out, but no `return` hands it back. Line 11 prints what the call hands back: `None`.']], true),
        said('the last line', 'None', [[notice4(b[0], b[1]), shows ? 'Line 9 prints that notice inside the call. Then line 12 prints what the call hands back: `None`.' : 'Line 9 works the text out, but no `return` hands it back. Line 12 prints `None`.']], true)
      ]);
      return {
        spec: { lines: lines, trace: trace, second: second },
        stem: [
          P('The gecko has two tries at the Python program of the office. The program now ends with two other calls. **Try 1.** The gecko changes one line of `notice`.'),
          LINES(lines, 'Python, after try 1'),
          P('Python stops, and says this. The lines of code that Python also shows are left out.'),
          SCREEN(trace),
          P('**Try 2.** The gecko puts that line right. Then it changes line 9 to `' + second.trim() + '`. Now the program runs to its end.')
        ],
        parts: [
          part('Try 1', [
            [num('Python stopped in line', t.stop, [t.stop !== t.line ? [t.line, 'That is the line that the gecko changed. Python stops where it cannot go on: read the last line that it names.'] : null, [11, 'Line 11 is where the trouble starts. Python names the lines from the outside in: the last one named is where it stopped.']]),
              pick('that line is inside', IN4, IN4[t.deep ? 0 : 1], [[IN4[2], 'The last line that Python names ends with the name of the function it was in.'], [IN4[t.deep ? 1 : 0], 'The last line that Python names ends with the name of the function it was in.']])],
            [num('the line that the gecko changed', t.line, [t.stop !== t.line ? [t.stop, 'Python stopped there, but that line is as the book prints it. Compare lines 7 to 9 with the first listing.'] : null]),
              pick('there, the gecko', DID4, DID4[t.did], DID4.map(function (d) { return [d, 'Compare line ' + t.line + ' with the first listing. ' + t.how]; }))]
          ], { why: t.how + (t.java === 'joins' ? ' Java does join a number to text with `+`, so in Java this try compiles and prints a wrong notice.' : ' Java refuses this try before the program starts.') }),
          part('Try 2', [[num('lines that the program prints', printed2.length, shows ? [[2, 'Each call prints its notice in line 9. Then the main line prints what the call hands back. That is two lines for each call.']] : [[0, 'Lines 11 and 12 still print. Each prints what its call hands back.'], [4, 'Line 9 has no `print` now. Only lines 11 and 12 print.']])], texts],
            { why: 'A function that ends without `return` hands back `None`.' + (shows ? ' Here line 9 prints the notice itself, so each call shows two lines.' : '') + ' Java refuses this try: a method with the header `static String notice(...)` must hand back a text.' })
        ]
      };
    }
  });

  // ---- question 6: a third parameter
  var THIRD4 = [
    { name: 'block', front: true, says: 'The office wants the block in front', values: [23, 31, 47, 52, 68, 105], want: function (v, n) { return 'Blk ' + v + ': ' + n; }, arg: function (v) { return String(v); }, other: function (v) { return QS('Blk ' + v); },
      gaps: ['"Blk " + str(block) + ": "', '"Blk " + block + ": "', '"Blk block: "', '"Blk" + str(block) + ":"'],
      hints: ['', 'Python does not join a number to text with `+`. The number needs `str( )`.', 'Inside the quotes, block is just five letters. The name must stand outside the quotes.', 'Count the spaces in the notice: one after "Blk", and one after the colon.'], java: '"Blk " + block + ": "' },
    { name: 'block', front: false, says: 'The office wants the block at the end', values: [23, 31, 47, 52, 68, 105], want: function (v, n) { return n + ' at Blk ' + v; }, arg: function (v) { return String(v); }, other: function (v) { return QS('Blk ' + v); },
      gaps: ['" at Blk " + str(block)', '" at Blk " + block', '" at Blk block"', '"at Blk" + str(block)'],
      hints: ['', 'Python does not join a number to text with `+`. The number needs `str( )`.', 'Inside the quotes, block is just five letters. The name must stand outside the quotes.', 'Count the spaces in the notice: one before "at", one after it, and one after "Blk".'], java: '" at Blk " + block' },
    { name: 'day', front: false, says: 'The office wants the day at the end', values: ['Monday', 'Tuesday', 'Friday', 'Saturday', 'Sunday'], want: function (v, n) { return n + ' on ' + v; }, arg: function (v) { return QS(v); }, other: function (v) { return v; },
      gaps: ['" on " + day', '" on day"', '"on" + day', '" on " + "day"'],
      hints: ['', 'Inside the quotes, day is just three letters. The name must stand outside the quotes.', 'Count the spaces in the notice: one before "on" and one after it.', '`"day"` in quotes is the word day itself, not the value of the parameter.'], java: '" on " + day' },
    { name: 'day', front: true, says: 'The office wants the day in front', values: ['Monday', 'Tuesday', 'Friday', 'Saturday', 'Sunday'], want: function (v, n) { return v + ': ' + n; }, arg: function (v) { return QS(v); }, other: function (v) { return v; },
      gaps: ['day + ": "', '"day: "', 'day + ":"', '"day" + ": "'],
      hints: ['', 'Inside the quotes, day is just three letters. The name must stand outside the quotes.', 'The notice has a space after the colon.', '`"day"` in quotes is the word day itself, not the value of the parameter.'], java: 'day + ": "' }
  ];
  var PAIRS4 = [[4, 6], [1, 3], [2, 8], [1, 5], [3, 2], [5, 1], [6, 4], [2, 12], [1, 4], [4, 1]];   // lifts and hours: not a call of the page
  var THIRD4_LIST = [];
  THIRD4.forEach(function (t, ti) { PAIRS4.forEach(function (pair, pi) { THIRD4_LIST.push([ti, (pi + ti) % t.values.length, pi]); }); });
  kind('B2.3.4', {
    id: 'third', q: 6, land: 2, form: 'Zhng it', tag: 'a third parameter', keeps: 'the two functions of the office', list: THIRD4_LIST,
    make: function (r, item) {
      var t = THIRD4[item[0]], v = t.values[item[1]], l = PAIRS4[item[2]][0], h = PAIRS4[item[2]][1], p = t.name, want = t.want(v, notice4(l, h));
      var heads = ['def notice(' + p + ', lifts, hours):', 'def notice(lifts, hours, ' + p + '):', 'def notice(lifts, ' + p + ', hours):', 'def notice(' + p + '):'], head = heads[t.front ? 0 : 1];
      var calls = ['notice(' + t.arg(v) + ', ' + l + ', ' + h + ')', 'notice(' + l + ', ' + h + ', ' + t.arg(v) + ')', 'notice(' + l + ', ' + t.arg(v) + ', ' + h + ')', 'notice(' + (t.front ? t.other(v) + ', ' + l + ', ' + h : l + ', ' + h + ', ' + t.other(v)) + ')'], call = calls[t.front ? 0 : 1];
      var last = t.front ? '    return ___ + what + " closed for " + period' : '    return what + " closed for " + period + ___';
      var where = t.front ? 'in front of the other two' : 'after the other two', jtype = (p === 'block' ? 'int ' : 'String ') + p;
      var order = 'The arguments go to the parameters by position. The new header starts `' + head.slice(0, -1) + '`.';
      return {
        spec: { name: p, front: t.front, want: want, heads: heads, last: last, gaps: t.gaps, calls: calls },
        stem: [
          P(t.says + ': `' + want + '`. Zhng `notice` with a third parameter, `' + p + '`, ' + where + '. Lines 7 and 8 stay as they are.'),
          P('Line 9 of the new `notice` is `' + last.trim() + '`, with a gap to fill.'),
          FOLD(FIRST4, LINES(FUNCS4, 'Python'))
        ],
        parts: [
          part('The new function', [
            [pick('the new header', heads, head, [[heads[t.front ? 1 : 0], 'The new parameter goes ' + where + '.'], [heads[2], 'The new parameter goes ' + where + '.'], [heads[3], '`notice` still needs `lifts` and `hours`. The new parameter is a third one.']])],
            [pick('the gap in the last line', t.gaps, t.gaps[0], t.gaps.slice(1).map(function (g, k) { return [g, t.hints[k + 1]]; }))]
          ], { why: 'In Java the header names the types as well: `static String notice(' + (t.front ? jtype + ', int lifts, int hours' : 'int lifts, int hours, ' + jtype) + ')`. ' + (p === 'block' ? 'And `+` joins a number to text without `str( )`: the gap is `' + t.java + '`.' : 'The gap is the same as in Python.') }),
          part('Use it', [[
            pick('the call for the notice above', calls, call, [[calls[t.front ? 1 : 0], order], [calls[2], order], [calls[3], p === 'day' ? 'Without quotes, ' + v + ' is a name. No name ' + v + ' has a value, so Python stops with a `NameError`.' : 'The last line already puts "Blk" in front of the number. The argument is the number alone.']]),
            num('lines of `plural` that change', 0, [[1, '`plural` is called as before, by lines 7 and 8. Nothing in it changes.'], [2, '`plural` is called as before, by lines 7 and 8. Nothing in it changes.']])
          ]])
        ]
      };
    }
  });

  // ---- question 7: other ends for the program
  var TARGETS4 = [[1, 3], [1, 4], [1, 6], [4, 1], [5, 1], [6, 1], [2, 3], [3, 2], [2, 6], [4, 2], [1, 8], [3, 4]];   // lifts and hours of the notice that is wanted: not a call of the page
  var VERDICTS4 = ['the right notice', 'a wrong notice', 'it stops'];
  var ENDS4_ROWS = {   // each gives the last lines of the program for a notice of L lifts and H hours, with its verdict (0 right, 1 wrong, 2 stops) and the reason
    r1: function (L, H) { var d = H - L; return { lines: ['x = ' + L, 'print(notice(x, x' + (d > 0 ? ' + ' + d : d < 0 ? ' - ' + (-d) : '') + '))'], v: 0, why: '`x` is ' + L + (d ? ', and `x' + (d > 0 ? ' + ' + d : ' - ' + (-d)) + '` is worked out first: ' + H : '') + '. The call is `notice(' + L + ', ' + H + ')`.' }; },
    r2: function (L, H) { return { lines: ['print(notice(int("' + L + '"), ' + H + '))'], v: 0, why: '`int("' + L + '")` is the number ' + L + '. It is worked out before the call starts.' }; },
    r3: function (L, H) { return { lines: ['hours = ' + H, 'lifts = ' + L, 'print(notice(lifts, hours))'], v: 0, why: 'The order in which the two names get their values does not matter. The call passes `lifts` first and `hours` second.' }; },
    r4: function (L, H) { return H < 2 ? null : { lines: ['print(notice(' + L + ', 1 + ' + (H - 1) + '))'], v: 0, why: '`1 + ' + (H - 1) + '` is worked out first: ' + H + '.' }; },
    w1: function (L, H) { return L === H ? null : { lines: ['lifts = ' + L, 'hours = ' + H, 'print(notice(hours, lifts))'], v: 1, why: 'Arguments go by position, not by name. The value of `hours`, ' + H + ', lands in the parameter `lifts`.' }; },
    w2: function (L, H) { return L === H ? null : { lines: ['print(notice(' + H + ', ' + L + '))'], v: 1, why: 'The first argument goes to `lifts`. This call says ' + many(H, 'lift', 'lifts') + '.' }; },
    w3: function (L, H) { return L === H ? null : { lines: ['x = ' + L, 'print(notice(x, x))'], v: 1, why: 'Both arguments are ' + L + ', so the notice says ' + many(L, 'hour', 'hours') + '.' }; },
    x1: function (L, H) { return { text: true, lines: ['print(notice("' + L + '", ' + H + '))'], v: L === 1 ? 1 : 0, why: L === 1 ? 'The argument is the text "1", not the number 1. Is the test `n == 1` true for that text? Which line of `plural` runs then?' : '`"' + L + '" == 1` is false, so line 4 runs: `str("' + L + '")` is "' + L + '", and the notice comes out right. With "1" it would not.' }; },
    x2: function (L, H) { return { text: true, lines: ['print(notice(' + L + ', "' + H + '"))'], v: H === 1 ? 1 : 0, why: H === 1 ? 'The argument is the text "1", not the number 1. Is the test `n == 1` true for that text? Which line of `plural` runs then?' : '`"' + H + '" == 1` is false, so line 4 runs: `str("' + H + '")` is "' + H + '", and the notice comes out right. With "1" it would not.' }; },
    s1: function (L) { return { lines: ['print(notice(' + L + '))'], v: 2, why: '`notice` has two parameters, and this call gives one argument. Python stops with a `TypeError`.' }; },
    s2: function (L, H) { return { lines: ['print(notice(' + L + ', ' + H + ', "hours"))'], v: 2, why: '`notice` has two parameters, and this call gives three arguments. Python stops with a `TypeError`.' }; },
    s3: function () { return { lines: ['print(notice(lifts, hours))'], v: 2, why: 'The names `lifts` and `hours` exist only inside `notice`. The main program gave them no value, so Python stops with a `NameError`.' }; }
  };
  kind('B2.3.4', {
    id: 'ends', q: 7, land: 2, form: 'Can or not?', tag: 'the call', keeps: 'the two functions of the office', of: 60,
    make: function (r) {
      var target = r.pick(TARGETS4), L = target[0], H = target[1], make = function (key) { return ENDS4_ROWS[key](L, H); };
      var usable = function (keys) { return r.shuffle(keys).map(make).filter(function (x) { return x; }); };
      var rights = usable(['r1', 'r2', 'r3', 'r4']), wrongs = usable(['w1', 'w2', 'w3']), stops = usable(['s1', 's2', 's3']), text = make(r.pick(['x1', 'x2']));
      var rest = r.shuffle(rights.slice(1).concat(wrongs.slice(1), stops.slice(1)));
      var rows = r.shuffle([text, rights[0], wrongs[0], stops[0], rest[0]]), at = rows.indexOf(text) + 1;
      var names = rows.map(function (x, n) { return 'row ' + (n + 1); });
      var picks = rows.map(function (x, n) { return pick('row ' + (n + 1), VERDICTS4, VERDICTS4[x.v], VERDICTS4.map(function (v) { return [v, 'Row ' + (n + 1) + '. ' + x.why]; })); });
      return {
        spec: { target: target, rows: rows.map(function (x) { return x.lines; }) },
        stem: [
          P('The notice must say `' + notice4(L, H) + '`. Each row is another end for the Python program of the office, in place of its last two lines. What does the program do with each end?'),
          TABLE(['row', 'the last lines of the program'], rows.map(function (x, n) { return [String(n + 1), x.lines.map(function (line) { return '`' + line + '`'; }).join('\n')]; }), '', true),
          FOLD(FIRST4, LINES(FUNCS4, 'Python'))
        ],
        parts: [
          part('What the program does with each end', [picks.slice(0, 3), picks.slice(3)]),
          part('A number as text', [[
            pick('the row where `notice` gets a number as text', names, 'row ' + at, names.map(function (n) { return [n, 'Look for a number in quotes that goes into `notice` as it is, without `int( )`.']; })),
            pick('in Python, the test `"1" == 1`', ['is true', 'is false', 'stops the program'], 'is false', [['is true', 'A text is never equal to a number in Python, even when it shows the same digit.'], ['stops the program', 'Python can compare a text with a number by `==`. The answer is always false.']])
          ]], { why: 'This is how the office\'s notice went wrong: the number came from a form, as text. In Java, a call with too few arguments, or with text where a number is expected, does not compile.' })
        ]
      };
    }
  });

  // ---- question 8: three more lines
  var SCOPE4 = [   // a name gets a value in line 13, and line 15 prints a name. inside: the value that the name has inside the last call
    ['hours', '9', 'hours'], ['lifts', '9', 'lifts'], ['n', '9', 'n'], ['what', '"3 gates"', 'what'], ['period', '"a week"', 'period'], ['word', '"gate"', 'word'],
    ['hours', '9', 'period'], ['lifts', '9', 'what'], ['what', '"3 gates"', 'period'], ['period', '"a week"', 'what'], ['n', '9', 'word'], ['word', '"gate"', 'n'], ['hours', '9', 'lifts'], ['lifts', '9', 'hours']
  ];
  var SCOPE4_LIST = [];
  SCOPE4.forEach(function (s, i) { [[4, 6], [1, 3], [2, 8]].forEach(function (c, k) { SCOPE4_LIST.push([i, c]); }); });
  var KNOWN4 = { hours: 'a parameter of `notice`', lifts: 'a parameter of `notice`', n: 'a parameter of `plural`', word: 'a parameter of `plural`', what: 'a local name of `notice`', period: 'a local name of `notice`' };
  kind('B2.3.4', {
    id: 'scope', q: 8, land: 2, form: 'Why like that?', tag: 'three lines after the program', keeps: 'the program of the office', list: SCOPE4_LIST,
    make: function (r, item) {
      var s = SCOPE4[item[0]], set = s[0], value = s[1], show = s[2], a = item[1][0], b = item[1][1], out = value.replace(/"/g, ''), same = set === show;
      var inside = { hours: String(b), lifts: String(a), n: String(b), word: 'hour', what: plural4(a, 'lift'), period: plural4(b, 'hour') };
      var bent = { hours: notice4(a, 9), lifts: notice4(9, b), n: plural4(9, 'lift') + ' closed for ' + plural4(9, 'hour'), what: '3 gates closed for ' + plural4(b, 'hour'), period: plural4(a, 'lift') + ' closed for a week', word: plural4(a, 'gate') + ' closed for ' + plural4(b, 'gate') }[set];
      var three = [set + ' = ' + value, 'print(notice(' + a + ', ' + b + '))', 'print(' + show + ')'];
      var options = same ? ['prints ' + out, 'prints ' + inside[show], 'stops'] : ['prints ' + inside[show], 'prints ' + out, 'stops'];
      var gone = 'Inside the functions, `' + show + '` is ' + KNOWN4[show] + '. It lives only while a call runs.';
      var traps = same ? [[options[1], gone + ' The `' + show + '` of line 13 is another name, in the main program, and no call changes it.'], [options[2], 'Line 13 gives `' + show + '` a value in the main program. Line 15 prints that value.']]
        : [[options[0], gone + ' The main program has no name `' + show + '`.'], [options[1], 'That is the value of `' + set + '`. Line 15 asks for `' + show + '`, and the main program has no such name.']];
      return {
        spec: { lines: three },
        stem: [
          P('Three more lines are added at the end of the Python program of the office.'),
          FROM(13, LINES(three, 'Python: lines 13 to 15')),
          FOLD('The program, as the book prints it', LINES(PY.notices, 'Python: lines 1 to 12'))
        ],
        parts: [
          part('Line 14', [[said('it prints', notice4(a, b), [[bent, 'Inside the functions, `' + set + '` is ' + KNOWN4[set] + ', and every call gives it a value of its own. The value of line 13 stays outside.']])]]),
          part('Line 15', [[pick('at line 15, the program', options, options[same ? 0 : 2], traps)]], same ? null : { why: 'Python stops at line 15 with a `NameError`: the main program has no name `' + show + '`.' }),
          part('Why?', [[pick('a name that gets its value inside a function', ['is local to that function', 'is known in the whole program', 'replaces an outside name for ever'], 'is local to that function', [['is known in the whole program', 'A parameter, or a name that is given a value inside a function, lives only while a call of that function runs.'], ['replaces an outside name for ever', 'An outside name and a local name can be spelt the same. They are still two names, and each keeps its own value.']])]],
            { why: same ? 'In Java too, each method has its own names: a parameter called `' + show + '` is not a `' + show + '` of the main method.' : 'In Java, a name declared inside a method is unknown outside it as well. There, a line such as line 15 does not compile.' })
        ]
      };
    }
  });

  // ---- question 9: headers in Java
  var HEADS4 = [   // what goes in and comes back, and the Java types in the order of the gaps
    { py: 'def seconds(minutes):', says: 'number in, number back', java: 'static ___ seconds(___ minutes) {', types: ['int', 'int'] },
    { py: 'def greet(name):', says: 'text in, text back', java: 'static ___ greet(___ name) {', types: ['String', 'String'] },
    { py: 'def stamp(text):', says: 'text in, nothing back', java: 'static ___ stamp(___ text) {', types: ['void', 'String'] },
    { py: 'def ring(times):', says: 'number in, nothing back', java: 'static ___ ring(___ times) {', types: ['void', 'int'] },
    { py: 'def sign(block):', says: 'number in, text back', java: 'static ___ sign(___ block) {', types: ['String', 'int'] },
    { py: 'def area(width, depth):', says: 'two numbers in, number back', java: 'static ___ area(___ width, ___ depth) {', types: ['int', 'int', 'int'] },
    { py: 'def repeat(text, times):', says: 'text and number in, text back', java: 'static ___ repeat(___ text, ___ times) {', types: ['String', 'String', 'int'] },
    { py: 'def length(text):', says: 'text in, number back', java: 'static ___ length(___ text) {', types: ['int', 'String'] },
    { py: 'def full(items):', says: 'number in, true or false back', java: 'static ___ full(___ items) {', types: ['boolean', 'int'] },
    { py: 'def remind(day, hour):', says: 'text and number in, nothing back', java: 'static ___ remind(___ day, ___ hour) {', types: ['void', 'String', 'int'] }
  ];
  var TYPES4 = ['int', 'String', 'boolean', 'void'];
  var TYPE_OF = { int: 'a whole number', String: 'text', boolean: 'true or false', void: 'nothing' };
  kind('B2.3.4', {
    id: 'java', q: 9, land: 3, form: 'Translate', tag: 'the language', keeps: 'what a Java header must say', of: 60,
    make: function (r) {
      var rows, ok = false;
      while (!ok) {
        rows = r.sample(HEADS4, 3);
        ok = rows.map(function (x) { return x.types[0]; }).filter(function (x, i, all) { return all.indexOf(x) === i; }).length >= 2;
      }
      var marks = rows.map(function (x, n) {
        return x.types.map(function (type, g) {
          var back = g === 0, label = 'header ' + (n + 1) + ': ' + (back ? 'the first gap' : g === 1 ? 'the second gap' : 'the third gap');
          var hint = back ? 'The first gap is the type of what comes back. Here that is ' + TYPE_OF[type] + '.' : 'This gap is the type of the parameter `' + x.java.split('___ ')[g + 1].replace(/[,)].*$/, '') + '`. It takes ' + TYPE_OF[type] + '.';
          return pick(label, TYPES4, type, TYPES4.map(function (o) { return [o, o === 'void' && !back ? 'A parameter always holds a value, so its type cannot be `void`. ' + hint : hint]; }));
        });
      });
      return {
        spec: { rows: rows.map(function (x) { return { py: x.py, says: x.says, java: x.java }; }) },
        stem: [
          P('Write each Python header in Java. Every number here is a whole number.'),
          TABLE(['header', 'Python', 'what goes in and comes back', 'Java, with gaps'], rows.map(function (x, n) { return [String(n + 1), '`' + x.py + '`', x.says, '`' + x.java + '`']; }), '', true)
        ],
        parts: [part('Fill each gap', marks, { why: 'A Java header says what Python leaves out: the type of what comes back, and the type of each parameter. `void` means that nothing comes back.' })]
      };
    }
  });

  // ---- question 10: from the text back to the call
  var DRY4 = ['def dry(first, last):', '    text = "No water at Blk " + str(first)', '    if ___:', '        return text', '    return text + ___'];   // as the page prints it, with its two gaps
  var DRY4_GAPS = [
    ['first == last', 'first = last', 'first != last', 'first < last'],
    ['" to " + str(last)', '" to " + last', '"to" + str(last)', '" to " + str(first)']
  ];
  var DRY4_HINTS = [
    ['', 'One `=` gives a name a value. The test for "equal" is `==`.', 'With `!=`, the short text would go to two blocks that differ. It belongs to the call where both numbers are the same.', 'With `<`, a call with the same number twice would get the long text.'],
    ['', 'Python does not join a number to text with `+`. The number needs `str( )`.', 'Count the spaces: the notice has one before "to" and one after it.', 'The notice ends with the last block, not with the first one again.']
  ];
  var DRY4_LIST = [];
  [23, 31, 47, 52, 68, 105].forEach(function (x, i) { [2, 3, 4, 5, 6, 7, 8, 9, 10, 11].forEach(function (d, k) {
    DRY4_LIST.push([x, x + [2, 4, 6, 3, 5][(i + k) % 5], [41, 38, 60, 19, 77, 90, 15, 84, 33, 58][k] + i, d, [7, 9, 4, 8, 6, 3, 5, 2, 30, 20][(k + i) % 10]]);
  }); });
  kind('B2.3.4', {
    id: 'back', q: 10, land: 3, form: 'Gostan', tag: 'the direction', keeps: 'the function `dry`, with its two gaps', list: DRY4_LIST,
    make: function (r, item) {
      var x = item[0], y = item[1], p = item[2], q = p - item[3], n = item[4], far = n < 10 ? n * 11 : n * 101;
      var text = function (a, b) { return 'No water at Blk ' + a + (a === b ? '' : ' to ' + b); };
      var back = 'No water at Blk ' + p + ' to ' + q, never = 'No water at Blk ' + n + ' to ' + n;
      var calls = ['dry(' + n + ', ' + n + ')', 'dry(' + n + ', ' + far + ')', 'dry(' + far + ', ' + n + ')', 'no such call'];
      return {
        spec: { lines: DRY4, gaps: DRY4_GAPS, rows: [['dry(' + x + ', ' + x + ')', text(x, x)], ['dry(' + x + ', ' + y + ')', text(x, y)]], back: back, never: never, calls: calls },
        stem: [
          P('A pipe is mended, and some blocks have no water. The Python function `dry` makes the notice. It has two gaps.'),
          LINES(DRY4, 'Python, with two gaps'),
          TABLE(['the call', 'must hand back'], [['`dry(' + x + ', ' + x + ')`', '`' + text(x, x) + '`'], ['`dry(' + x + ', ' + y + ')`', '`' + text(x, y) + '`']], '', true)
        ],
        parts: [
          part('Fill the two gaps', [0, 1].map(function (g) { return [pick(g ? 'the second gap, in line 5' : 'the first gap, in line 3', DRY4_GAPS[g], DRY4_GAPS[g][0], DRY4_GAPS[g].slice(1).map(function (o, k) { return [o, DRY4_HINTS[g][k + 1]]; }))]; }),
            { why: 'In Java, the second gap needs no `str( )`: `" to " + last` joins the number to the text.' }),
          part('Gostan: from the text back to the call', [
            [num('one call handed back `' + back + '`: `first` was', p, [[q, 'The text starts with the first argument: Blk ' + p + '.']]), num('and `last` was', q, [[p, 'The text ends with the last argument: ' + q + '.']])],
            [pick('does `dry` check the order of its two numbers?', ['yes', 'no'], 'no', [['yes', 'The call `dry(' + p + ', ' + q + ')` handed back "' + p + ' to ' + q + '", from the higher number to the lower. Nothing in `dry` compares which is higher.']]),
              pick('a call with two whole numbers that hands back `' + never + '`', calls, calls[3], [[calls[0], 'When the two numbers are the same, line 4 hands back the short text: "' + text(n, n) + '".'], [calls[1], 'That call hands back "' + text(n, far) + '".'], [calls[2], 'That call hands back "' + text(far, n) + '".']])]
          ])
        ]
      };
    }
  });

  // ---- question 11: the gecko rewrites the body of `post`
  var BOARD4 = ['bulky items', 'block party', 'repainting', 'pest control', 'grass cutting', 'fire drill', 'roof works', 'car park closed'];   // not the notices of the page
  var LOOP4 = ['    for text in notices:', '        print(text)'];
  var GECKO4 = [   // a new body for `post`. after(k, c): the lines printed by c calls on a board of k notices, and the length of the board at the end
    { body: ['    while len(notices) > 0:', '        print(notices.pop(0))'], changes: true, after: function (k) { return [k, 0]; }, how: '`pop(0)` takes each notice off the list as it is printed. After the first call the list is empty, so the later calls print nothing.' },
    { body: ['    print(notices.pop(0))'], changes: true, after: function (k, c) { return [c, k - c]; }, how: 'Each call takes one notice off the front of the list and prints it.' },
    { body: LOOP4.concat(['    notices.append("end")']), changes: true, after: function (k, c) { return [c * k + c * (c - 1) / 2, k + c]; }, how: 'Each call prints the whole list and then adds one item to it. The next call finds a longer list.' },
    { body: LOOP4.concat(['    notices = []']), changes: false, after: function (k, c) { return [c * k, k]; }, how: 'The line `notices = []` gives the local name `notices` a new, empty list. The list that `board` names is not touched, so every call prints it all.' },
    { body: LOOP4.concat(['    notices.clear()']), changes: true, after: function (k) { return [k, 0]; }, how: '`clear()` empties the list itself. After the first call the list has no items, so the later calls print nothing.' },
    { body: LOOP4.concat(['    notices.pop()']), changes: true, after: function (k, c) { return [c * k - c * (c - 1) / 2, k - c]; }, how: 'Each call prints the whole list and then takes its last item off. The next call finds a shorter list.' }
  ];
  var ALIAS4_LIST = [];
  GECKO4.forEach(function (g, i) { [[3, 2], [4, 2], [3, 3], [4, 3], [5, 2]].forEach(function (kc) { ALIAS4_LIST.push([i, kc[0], kc[1]]); }); });
  var SAME_LIST4 = ['another name for the same list', 'a new list with the same items'];
  kind('B2.3.4', {
    id: 'alias', q: 11, land: 3, form: 'Sabo', tag: 'the body', keeps: 'the function `post` and its calls', bug: true, list: ALIAS4_LIST,
    make: function (r, item) {
      var g = GECKO4[item[0]], k = item[1], c = item[2], board = r.sample(BOARD4, k), after = g.after(k, c), all = c * k;
      var lines = PY.post.slice(0, 4).concat(['board = [' + board.map(QS).join(', ') + ']'], range(0, c).map(function () { return 'post(board)'; }));
      var gecko = [lines[0]].concat(g.body, lines.slice(3));
      return {
        spec: { lines: lines, gecko: gecko },
        stem: [
          P('`post` prints every notice on the board. The board holds ' + k + ' notices, and this Python program calls `post` ' + (c === 2 ? 'twice' : 'three times') + '.'),
          LINES(lines, 'Python'),
          P('The gecko changes the body of `post`. The rest of the program stays the same.'),
          LINES(gecko, 'Python, after the gecko', g.body.map(function (line, i) { return line === LOOP4[i] ? 0 : i + 2; }).filter(function (n) { return n; }))
        ],
        parts: [
          part('The first program', [[num('lines it prints', all, [[k, 'Each of the ' + c + ' calls prints all ' + k + ' notices.'], [c, 'Each call prints every notice on the board: ' + k + ' lines for each call.']])]]),
          part('After the gecko', [[
            num('lines printed in all', after[0], [after[0] !== all ? [all, 'The gecko\'s body changes the list itself, and `board` names that same list. The next call finds it changed.'] : [k, g.how]]),
            num('at the end, `len(board)` is', after[1], [after[1] !== k ? [k, 'A call does not copy a list. What the body does to `notices`, it does to the list that `board` names.'] : [0, g.how]])
          ]], { why: g.how }),
          part('One list or two?', [[
            pick('when a call starts, `notices` is', SAME_LIST4, SAME_LIST4[0], [[SAME_LIST4[1], 'A call does not copy a list. The parameter is a second name for the list that the caller passes.']]),
            pick('this body changes the list that `board` names', ['yes', 'no'], g.changes ? 'yes' : 'no', [[g.changes ? 'no' : 'yes', g.how]])
          ]], { why: 'It is the same in Java with an `ArrayList`: a call passes the list itself, not a copy of it.' })
        ]
      };
    }
  });

  // ---- question 12: typed out, or one function
  var BLOCKS4 = [[21, 25, 29], [33, 35, 37, 39], [102, 104, 106], [8, 9, 10, 11], [51, 53, 55]];   // not the blocks of the page
  var ESTATES4 = [9, 11, 18, 22, 26], WORDINGS4 = ['Shut the windows.', 'Keep windows closed.', 'Stay indoors.'], FILES4 = ['fogging', 'estate', 'office'];
  var ONCE4_LIST = [];
  BLOCKS4.forEach(function (b, i) { [0, 1, 2, 3, 4, 5].forEach(function (k) { ONCE4_LIST.push([i, (i + k) % 5, k % 3, (i + k) % 3]); }); });
  kind('B2.3.4', {
    id: 'once', q: 12, land: 3, form: 'Compare', tag: 'the program', keeps: 'programs A and B, with other blocks', list: ONCE4_LIST,
    make: function (r, item) {
      var blocks = BLOCKS4[item[0]], m = ESTATES4[item[1]], wording = WORDINGS4[item[2]], file = FILES4[item[3]], k = blocks.length, b0 = blocks[0];
      var a = blocks.map(function (n) { return 'print("Fogging at Blk ' + n + '. Close windows.")'; });
      var b = PY.fog_once.slice();
      b[4] = 'for block in [' + blocks.join(', ') + ']:';
      var firsts = ['from ' + file + ' import fog', 'import fog from ' + file, 'from fog import ' + file, 'import ' + file + '.fog'];
      var calls = [file + '.fog(' + b0 + ')', 'fog(' + b0 + ')', file + '(' + b0 + ')', 'fog.' + file + '(' + b0 + ')'];
      return {
        spec: { blocks: blocks, estate: m, file: file, a: a, b: b, firsts: firsts, calls: calls },
        stem: [
          P('Before fogging, a notice goes up at every block. Programs A and B print the same ' + k + ' notices.'),
          LINES(a, 'Python: program A'),
          LINES(b, 'Python: program B')
        ],
        parts: [
          part('"Close windows." must become "' + wording + '"', [[
            num('lines to change in A', k, [[1, 'Program A types the words out in every one of its ' + k + ' lines.']]),
            num('lines to change in B', 1, [[k, 'In B the words stand once, in line 3. Every notice is made by that one line.']])
          ]]),
          part('Now the whole estate: ' + m + ' blocks', [[
            num('`print` lines in A', m, [[k, 'A needs one `print` line for each block: ' + m + ' now.']]),
            num('`print` lines in B', 1, [[m, 'B has one `print` line, inside the loop. The loop runs it once for each block.']]),
            num('numbers in the list of B', m, [[k, 'The list in line 5 names every block: ' + m + ' numbers now.'], [1, 'The list in line 5 names every block: ' + m + ' numbers now.']])
          ]]),
          part('`fog` moves to a file of its own, `' + file + '.py`', [[
            pick('a first line after which `fog(' + b0 + ')` works', firsts, firsts[0], [[firsts[1], 'Python puts the file first: `from`, the file, `import`, the name.'], [firsts[2], 'The file is `' + file + '.py`, and the name to take from it is `fog`.'], [firsts[3], 'That form is for a file inside a folder. Here `fog` is a function inside the file.']]),
            pick('after the first line `import ' + file + '`, the call is', calls, calls[0], [[calls[1], '`import ' + file + '` brings in the file under its own name. Its function is reached through that name, with a dot.'], [calls[2], '`' + file + '` is the file. The function inside it is `fog`.'], [calls[3], 'The file comes first, then the dot, then the function.']])
          ]], { why: 'A file of functions is a module. One copy of `fog` then serves every program that imports it. In Java, `fog` would be a method of a class, called as `' + file.charAt(0).toUpperCase() + file.slice(1) + '.fog(' + b0 + ')`.' })
        ]
      };
    }
  });

  // ---- question 13: the loop makes the calls
  var NUDGES4 = [   // the gecko's new first line of `fog`
    { line: '    block = block + 1', f: function (n) { return n + 1; } }, { line: '    block = block - 1', f: function (n) { return n - 1; } },
    { line: '    block = block + 2', f: function (n) { return n + 2; } }, { line: '    block = block * 2', f: function (n) { return n * 2; } }
  ];
  var CALLER4_LIST = [];
  BLOCKS4.forEach(function (b, i) { NUDGES4.forEach(function (g, k) { [2, 3].forEach(function (j) { CALLER4_LIST.push([i, k, j]); }); }); });
  var TWO_NAMES4 = ['two names with two values', 'one name with one value'];
  kind('B2.3.4', {
    id: 'caller', q: 13, land: 3, form: 'Trace', tag: 'the caller', keeps: 'program B, with other blocks', list: CALLER4_LIST,
    make: function (r, item) {
      var blocks = BLOCKS4[item[0]], g = NUDGES4[item[1]], j = item[2], x = blocks[j - 1], inside = g.f(x), last = blocks[blocks.length - 1];
      var lines = [PY.fog_once[0], g.line].concat(PY.fog_once.slice(1));
      lines[5] = 'for block in [' + blocks.join(', ') + ']:';
      var nth = j === 2 ? 'second' : 'third', own = 'The `block` of `fog` is a parameter: a local name. Line 2 changes it, and the `block` of the loop keeps its value.';
      return {
        spec: { lines: lines, time: j },
        stem: [
          P('Program B runs with other blocks. The gecko has added a first line to `fog`: line 2.'),
          LINES(lines, 'Python', [2]),
          P('Freeze the program at the moment when `fog` is about to hand back its text for the ' + nth + ' time.')
        ],
        parts: [
          part('At that moment', [
            [num('`block` inside `fog`', inside, [[x, 'Line 2 has run: inside `fog`, `block` is now ' + inside + '.']]), num('`block` in the main program', x, [[inside, own]])],
            [said('`text` inside `fog`', 'Fogging at Blk ' + inside, [['Fogging at Blk ' + x, 'Line 3 runs after line 2, so it uses the changed `block`: ' + inside + '.'], ['Fogging at Blk ' + inside + '. Close windows.', 'Line 4 does not change `text`. It hands back a longer text and leaves `text` as line 3 made it.']], true),
              num('lines printed so far', j - 1, [[j, 'The ' + nth + ' notice is not printed yet: `fog` has not handed it back.']])]
          ]),
          part('The whole run', [
            [seq('the notices are for Blk, in order', blocks.map(g.f), [[blocks, 'Line 2 changes `block` inside `fog` before the text is made.']])],
            [num('after the loop, `block` in the main program is', last, [[g.f(last), own]]), pick('the `block` of `fog` and the `block` of the loop are', TWO_NAMES4, TWO_NAMES4[0], [[TWO_NAMES4[1], own]])]
          ], { why: own + ' So the loop still takes ' + blocks.join(', ').replace(/, (\d+)$/, ' and $1') + '.' })
        ]
      };
    }
  });
});
