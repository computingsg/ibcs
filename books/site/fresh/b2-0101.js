/* The fresh questions of unit B2.1.1, Variables, data types and scope. Only the page of this unit loads this script: see "Fresh
   questions" in site/README.md. Each answer comes from the few lines of JavaScript beside its kind, and tools/fresh_answers.py works
   it out again by running the printed Python. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, seq = K.seq, words = K.words, said = K.said, held = K.held, sameWidth = K.sameWidth,
    MINUS = K.MINUS, nf = K.nf, many = K.many, range = K.range, P = K.P, TABLE = K.TABLE, edited = K.edited, LINES = K.LINES;

  // the listings that the unit prints: tools/check-site.js compares each with typeset/gen/b2-0101.json
  var PY = {
    tally: ['total = 0', '', 'def add(boxes):', '    global total', '    cost = boxes * 68.80', '    total = total + boxes', '    return cost', '', 'first = add(2)', 'second = add(4)', 'print(total, second)'],
    early: ['price = 68.80', 'early = price', 'price = price + 4', 'boxes = 2', 'boxes = boxes + boxes'],
    battery: ['battery = 80', '', 'def play(minutes):', '    drain = minutes // 5', '    left = battery - drain', '    return left', '', 'after = play(32)', 'print(battery, after)']
  };
  K.listings('B2.1.1', PY, {});

  function pyFloat(x) { return Number.isInteger(x) ? x + '.0' : String(x); }   // a decimal, as Python prints it
  function pr(code) { return '`print(' + code + ')`'; }
  var COPY = 'Line 2 copied the value that `price` held at that moment. After that the two names are separate, so line 3 changes `price` only.';

  kind('B2.1.1', {
    id: 'ops', q: 1, land: 1, form: 'Predict', tag: 'the type of the operands', keeps: 'the symbols `+`, `*`, `/`, `//` and `%`', of: 60,
    make: function (r) {
      var a = r.int(2, 9), b, t = r.int(2, 4), k = r.pick([2, 4, 5, 8]), n, whole = r.bool(0.3);
      do { b = r.int(2, 9); } while (b === a);
      do { n = r.int(11, 49); } while ((n % k === 0) !== whole || (n === 23 && k === 4));
      var full = Math.floor(n / k), rest = n % k, q = n / k, joined = String(a) + b, rep = new Array(t + 1).join(String(a));
      var e = [a + ' + ' + b, '"' + a + '" + "' + b + '"', a + ' * ' + t, '"' + a + '" * ' + t, n + ' / ' + k, n + ' // ' + k, n + ' % ' + k];
      var repeats = 'Text times a number repeats the text: ' + t + ' copies of "' + a + '".';
      var div = whole
        ? said(pr(e[4]), pyFloat(q), [[String(q), '`/` always gives a decimal in Python, also when nothing is left over. How does Python show it?']])
        : num(pr(e[4]), q, [[full, '`/` keeps the part after the point.'], [rest, '`/` divides, and keeps the part after the point.']]);
      return {
        spec: { exprs: e },
        stem: [P('Predict what each line prints. The last three lines pack **' + n + ' mooncakes** into boxes of ' + k + ': `//` gives the full boxes and `%` gives the rest.')],
        parts: [
          part('Numbers and text', [
            [num(pr(e[0]), a + b, [[Number(joined), 'These are two numbers, so `+` adds them.']]),
              held(pr(e[1]), joined, [[String(a + b), 'The quotes make these two pieces of text. Between two pieces of text, `+` joins. It does not add.']])],
            [num(pr(e[2]), a * t, [[Number(rep), 'These are two numbers, so `*` multiplies them.']]),
              held(pr(e[3]), rep, [[String(a * t), repeats], [String(a) + t, repeats]])]
          ]),
          part('Packing ' + n + ' mooncakes into boxes of ' + k, [
            [div],
            [num(pr(e[5]), full, [[rest, '`//` gives the number of full boxes. How many boxes can be filled?'], whole ? null : [Math.ceil(q), '`//` does not round up. It drops the part after the point.']]),
              num(pr(e[6]), rest, [[full, '`%` gives the mooncakes that are left over, not the boxes.'], whole ? [k, 'Take the mooncakes in the full boxes away from all ' + n + '. How many are left?'] : null])]
          ], { why: many(full, 'full box holds', 'full boxes hold') + ' ' + full * k + ' mooncakes, and ' + n + ' ' + MINUS + ' ' + full * k + ' = ' + rest + ' left over.' })
        ]
      };
    }
  });

  kind('B2.1.1', {
    id: 'assign', q: 3, land: 1, form: 'Trace', tag: 'what `=` does', keeps: 'three names and five lines', of: 60,
    make: function (r) {
      var p = r.pick([48.5, 52.5, 56.5, 62.5, 66.5, 74.5, 78.5, 84.5]), up = r.bool(0.6), d = r.int(2, 6), b = r.int(2, 6);
      var last = r.pick([['boxes + boxes', b + b], ['boxes + 1', b + 1], ['boxes * 3', b * 3]]), p2 = up ? p + d : p - d;
      var code = edited(PY.early, [['68.80', p.toFixed(2)], ['price + 4', 'price ' + (up ? '+' : '-') + ' ' + d], ['boxes = 2', 'boxes = ' + b], ['boxes + boxes', last[0]]]).lines;
      return {
        spec: { lines: code },
        stem: [P('Before Friday a box costs $' + p.toFixed(2) + '. After Friday it costs $' + d + (up ? ' more' : ' less') + ', and the host wants to remember the early price. Python shows ' + p.toFixed(2) + ' as ' + p + '.'), LINES(code)],
        parts: [
          part('After lines 2 and 3', [[
            num('after line 2: `price`', p), num('after line 2: `early`', p),
            num('after line 3: `price`', p2, [[p, 'Line 3 works out `price ' + (up ? '+' : '-') + ' ' + d + '` and gives the result back to `price`.']]),
            num('after line 3: `early`', p, [[p2, COPY]])
          ]]),
          part('After lines 4 and 5', [[
            num('after line 4: `boxes`', b),
            num('after line 5: `boxes`', last[1], [[b, 'Line 5 works out `' + last[0] + '` with the old value, ' + b + ', and gives the result back to `boxes`.']]),
            num('after line 5: `price`', p2, [[p, 'Lines 4 and 5 do not touch `price`. It still holds what line 3 gave it.']]),
            num('after line 5: `early`', p, [[p2, COPY]])
          ]], { why: '`early` got its value once, on line 2, and no later line gives it another: it stays at ' + p + '. A name changes only when a line gives it a new value.' })
        ]
      };
    }
  });

  var CLEAN = range(1, 12).filter(function (x) { return String(x * 68.8).length <= 5; });   // boxes whose cost at $68.80 prints with one decimal
  kind('B2.1.1', {
    id: 'shadow', q: 5, land: 2, form: 'Sabo', bug: true, tag: 'line 4 of the tally', keeps: 'the tally, and the helper\'s `total = 0` on line 4', of: 60,
    make: function (r) {
      var s = r.pick([0, 0, 6, 10, 12, 20]), b = r.pick(CLEAN), a, cost = pyFloat(b * 68.8), edits = [];
      do { a = r.int(1, 9); } while (a === b || (s === 0 && a === 2 && b === 4));
      if (s) edits.push(['total = 0', 'total = ' + s]);
      edits.push(['global total', 'total = 0'], ['first = add(2)', 'first = add(' + a + ')'], ['second = add(4)', 'second = add(' + b + ')']);
      var code = edited(PY.tally, edits).lines;
      return {
        spec: { lines: code },
        stem: [P('A helper wants the `global` line gone, and writes `total = 0` as line 4. ' + (s ? 'Before this program runs, ' + s + ' boxes are ordered already: see line 1. ' : '') + 'Then two orders come in, for ' + many(a, 'box', 'boxes') + ' and for ' + many(b, 'box', 'boxes') + '. The program runs to the end, and no message appears.'), LINES(code, null, [4])],
        parts: [
          part('What the program prints now', [[seq('it prints', [s, cost], [
            [[s + a + b, cost], 'Which `total` does line 11 see: the one of line 1, or the one of line 4?'],
            b !== s ? [[b, cost], 'Which `total` does line 11 see: the one of line 1, or the one of line 4?'] : null,
            s ? [[0, cost], 'Line 4 gives 0 to a `total` inside `add`. What does the `total` of line 1 hold?'] : null
          ])]]),
          part('While `add(' + b + ')` runs', [[
            pick('line 6 changes the `total` that is', ['local', 'global'], 'local', [['global', 'Line 4 gives `total` a value inside `add`. Is there a `global` line in this version?']]),
            num('when this call ends, that `total` is', b, [[a + b, 'Each call starts again: line 4 sets this `total` to 0.'], s ? [s + b, 'This `total` starts at 0, on line 4.'] : null, [0, 'Line 6 adds the boxes of this call to it.']])
          ]]),
          part('With `global total` on line 4, as the book prints it', [[num('the total that line 11 prints', s + a + b, [[s, 'With the `global` line, line 6 changes the `total` of line 1, and both orders are added.'], s ? [a + b, 'The total starts at ' + s + ', on line 1.'] : null])]],
            { why: 'The total should be ' + (s ? s + ' + ' : '') + a + ' + ' + b + ' = ' + (s + a + b) + '. The helper\'s version prints ' + s + ' with no message, and that is worse than an error: nobody is told that the total is wrong.' })
        ]
      };
    }
  });

  kind('B2.1.1', {
    id: 'cents', q: 7, land: 2, form: 'Why like that?', tag: 'the type of the price', keeps: 'a price, and a number of boxes',
    list: (function () {
      var out = [];
      [6880, 5490, 7230, 4510, 3860, 8640, 5920].forEach(function (pc) {
        range(3, 10).forEach(function (n) { if (String(n * (pc / 100)).length > 8 && !(pc === 6880 && n === 3)) out.push([n, pc]); });
      });
      return out;
    })(),
    make: function (r, c) {
      var n = c[0], pc = c[1], price = (pc / 100).toFixed(2), cost = n * pc, ugly = String(n * (pc / 100));
      var m = r.pick([5, 10, 20].filter(function (x) { return (x * pc) % 100 < 10; })), cost2 = m * pc, d2 = Math.floor(cost2 / 100), c2 = cost2 % 100;
      return {
        spec: { n: n, m: m, cents: pc, prints: ugly },
        stem: [P(n + ' boxes at $' + price + ' cost $' + (cost / 100).toFixed(2) + '. But with `price = ' + price + '`, the line `print(' + n + ' * price)` prints `' + ugly + '`. A computer keeps a decimal in binary, and most decimals do not fit exactly. So the host keeps the price in cents: `price = ' + pc + '`.')],
        parts: [
          part('The cost in cents', [[num('`' + n + ' * price` is exactly', cost, [[cost / 100, 'The price is in cents now, so the cost is in cents too.']])]]),
          part('To show the money, with `cost = ' + n + ' * price`', [[
            num('`cost // 100`: dollars', Math.floor(cost / 100), [[cost % 100, '`// 100` gives the whole dollars, not the cents.']]),
            num('`cost % 100`: cents', cost % 100, [[Math.floor(cost / 100), '`% 100` gives the cents that are left over, not the dollars.']])
          ]], { why: nf(cost) + ' cents are ' + nf(Math.floor(cost / 100)) + ' whole dollars, and ' + cost % 100 + ' cents are left over. Whole numbers are kept exactly, so nothing is rounded.' }),
          part('Another order, of ' + m + ' boxes: `cost` is ' + nf(cost2), [[
            num('`cost % 100`: cents', c2, [[d2, '`% 100` gives the cents that are left over, not the dollars.']]),
            held('`str(dollars) + "." + str(cents)` gives', d2 + '.' + c2, [[d2 + '.0' + c2, '`str(' + c2 + ')` is one character. Nothing puts a second digit after the point.'], [String(d2), 'The point and the cents are joined on too.']])
          ]], { why: 'The money should read ' + d2 + '.0' + c2 + '. `str(' + c2 + ')` gives one character, so a digit is missing. Question 11 of the book asks for the change that puts it right.' })
        ]
      };
    }
  });

  kind('B2.1.1', {
    id: 'battery', q: 9, land: 3, form: 'Trace', tag: 'the setting', keeps: 'a global that a function reads', of: 60,
    make: function (r) {
      var rate = r.pick([4, 5, 6, 8]), bat = r.pick([60, 65, 70, 75, 85, 90, 95, 100]), m1, m2;
      do { m1 = r.int(11, 58); } while (m1 % rate === 0);
      do { m2 = r.int(11, 58); } while (Math.floor(m2 / rate) === Math.floor(m1 / rate));
      var d1 = Math.floor(m1 / rate), d2 = Math.floor(m2 / rate);
      var code = edited(PY.battery, [['= 80', '= ' + bat], ['// 5', '// ' + rate], ['play(32)', 'play(' + m1 + ')']]).lines.concat(['print(play(' + m2 + '))']);
      return {
        spec: { lines: code },
        stem: [P('A game uses 1 per cent of a phone\'s battery for every ' + rate + ' minutes of play. A classmate adds line 10, to play once more.'), LINES(code, null, [10])],
        parts: [
          part('During `play(' + m1 + ')`', [[
            num('`drain`', d1, [[Math.round(m1 / rate), '`//` drops the part after the point. It does not round up.'], [m1 % rate, 'That is what is left over. `//` gives how many times ' + rate + ' goes into ' + m1 + '.']]),
            num('`left`', bat - d1, [[bat - m1, '1 per cent goes for every ' + rate + ' minutes, not for every minute. Take `drain` away.'], [d1, 'Line 5 takes `drain` away from `battery`.']])
          ]]),
          part('What line 9 prints', [[seq('it prints', [bat, bat - d1], [
            [[bat - d1, bat - d1], 'Line 5 reads `battery`. Does any line of `play` give it a new value?'],
            [[bat, d1], 'The call returns `left`, not `drain`.']
          ])]]),
          part('What line 10 prints', [[num('it prints', bat - d2, [[bat - d1 - d2, 'Did the first call change `battery`?'], [d2, 'The call returns `left`, not `drain`.']])]],
            { why: '`play` reads the global `battery` and never gives it a new value, so it holds ' + bat + ' for every call: ' + bat + ' ' + MINUS + ' ' + d2 + ' = ' + (bat - d2) + '. The function has no `global` line, and it needs none to read.' })
        ]
      };
    }
  });

  var PYOPS = ['+', '-', '*', '/', '//', '%', '**'];
  function pyOp(op, a, b) { // what Python prints for two whole numbers above 0
    if (op === '+') return String(a + b);
    if (op === '-') return String(a - b);
    if (op === '*') return String(a * b);
    if (op === '/') return pyFloat(a / b);
    if (op === '//') return String(Math.floor(a / b));
    if (op === '%') return String(a % b);
    return String(Math.pow(a, b));
  }
  var OPSAY = { '+': 'adds', '-': 'takes away', '*': 'multiplies', '/': 'divides and always gives a decimal', '//': 'divides and drops the part after the point', '%': 'gives what is left over after dividing', '**': 'raises to a power' };
  kind('B2.1.1', {
    id: 'gostan', q: 10, land: 3, form: 'Gostan', tag: 'the direction', keeps: 'the operators of question 1', of: 60,
    make: function (r) {
      var gap = function (line, prints, pool, forms, wrong, why) {
        return { spec: { line: 'print(' + line + ')', prints: prints, pool: pool }, row: [pr(line), '`' + prints + '`'], f: words(pr(line) + ' printed `' + prints + '`', forms, wrong, forms.map(function (x) { return '`' + x + '`'; }).join(' or ')), why: why };
      };
      // a piece of text
      var a = r.int(2, 9), b = r.int(2, 9), t = r.int(2, 4), w = r.pick(['ha', 'ho', 'la', 'wa', 'ok', 'na', 'yo']), g1;
      if (r.bool()) g1 = gap('___ + "' + b + '"', String(a) + b, 'text', ['"' + a + '"', "'" + a + "'"],
        [[String(a), 'Without quotes, ' + a + ' is a number. Python stops with a `TypeError` when a number is joined to text.'], ['"' + a + b + '"', 'The line joins "' + b + '" to the missing piece. The piece is the part before it.']],
        '`+` joined two pieces of text, so the missing piece is the text `"' + a + '"`, in quotes.');
      else g1 = gap('___ * ' + t, new Array(t + 1).join(w), 'text', ['"' + w + '"', "'" + w + "'"],
        [[w, 'Without quotes, Python takes ' + w + ' for the name of a variable, and there is none.'], ['"' + new Array(t + 1).join(w) + '"', 'The line repeats the missing piece ' + t + ' times. The piece is one copy.']],
        'Text times ' + t + ' repeats the text ' + t + ' times, so the missing piece is `"' + w + '"`, in quotes.');
      // a function
      var c = r.int(2, 9), d = r.int(2, 9), word = r.pick(['mooncake', 'lotus', 'yolk', 'pastry', 'baked']), f = r.pick(['int', 'str', 'len']), g2;
      if (f === 'int') g2 = gap('___("' + c + '") + ' + d, String(c + d), 'function', ['int', 'eval'],
        [['str', '`"' + c + '"` is text already. To add ' + d + ' to it, the text must become a number.'], ['float', '`float("' + c + '") + ' + d + '` prints ' + (c + d) + '.0, with a point.']],
        '`int("' + c + '")` turns the text into the number ' + c + ', and ' + c + ' + ' + d + ' = ' + (c + d) + '.');
      else if (f === 'str') g2 = gap('___(' + c + ') + "' + d + '"', String(c) + d, 'function', ['str', 'repr'],
        [['int', c + ' is a number already. To join it to text, the number must become text.'], ['text', 'That is the right idea, and Python has a short name for this function: three letters.'], ['string', 'That is the right idea, and Python has a short name for this function: three letters.']],
        '`str(' + c + ')` turns the number into the text "' + c + '", and `+` joins the two pieces.');
      else g2 = gap('___("' + word + '")', String(word.length), 'function', ['len'],
        [['int', '`int` cannot read "' + word + '": it has no digits. Which function counts the characters?'], ['length', 'That is the right idea, and Python has a short name for this function: three letters.'], ['count', 'That is the right idea, and Python has a short name for this function: three letters.']],
        '`len` counts the characters of a piece of text: "' + word + '" has ' + word.length + '.');
      // two operators between the same two numbers
      var pair = r.pick([['/', '//'], ['/', '//'], ['//', '%'], ['*', '**'], ['/', '%'], ['+', '*']]), n, k, tries = 0, o1, o2;
      do {
        k = r.int(2, 5);
        n = pair[0] === '*' || pair[0] === '+' ? r.int(2, 9) : r.int(6, 30);
        o1 = pyOp(pair[0], n, k); o2 = pyOp(pair[1], n, k);
        tries++;
      } while ((o1 === o2 || (n === 16 && k === 2) || (pair[0] === '/' && pair[1] === '//' && r.bool() !== (n % k === 0))) && tries < 300);
      var opGap = function (op) {
        var out = pyOp(op, n, k), fits = PYOPS.filter(function (o) { return pyOp(o, n, k) === out; }), wrong = [];
        PYOPS.forEach(function (o) { if (fits.indexOf(o) < 0) wrong.push([o, '`' + o + '` ' + OPSAY[o] + '. Does that give ' + out + '?']); });
        if (fits.indexOf('*') >= 0) wrong.push(['x', 'That is the sign on paper. Python has another sign for multiplying.']);
        return gap(n + ' ___ ' + k, out, 'operator', fits, wrong, '`' + n + ' ' + op + ' ' + k + '` prints ' + out + ': `' + op + '` ' + OPSAY[op] + '.');
      };
      var g3 = opGap(pair[0]), g4 = opGap(pair[1]);
      return {
        spec: { gaps: [g1.spec, g2.spec, g3.spec, g4.spec] },
        stem: [P('Gostan means reverse. Each line was run, and its output is shown. Fill in the missing piece.'), TABLE(['the line', 'it printed'], [g1.row, g2.row, g3.row, g4.row])],
        parts: [
          part('A piece of text', [[g1.f]], { why: g1.why }),
          part('A function', [[g2.f]], { why: g2.why }),
          part('Two operators', [sameWidth([g3.f, g4.f])], { why: g3.why + ' ' + g4.why })
        ]
      };
    }
  });
});
