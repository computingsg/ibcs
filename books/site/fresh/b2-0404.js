/* The fresh questions of unit B2.4.4, Recursion: functions that call themselves. Only the page of this unit loads this script: see
   "Fresh questions" in site/README.md. The steps come from site/sims.js, and tools/fresh_answers.py works every answer out again by
   running the printed Python. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var SIMS = typeof module !== 'undefined' && module.exports ? require('../sims.js') : window.SSBD_SIMS;
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, seq = K.seq, nf = K.nf, list = K.list, range = K.range, P = K.P, TABLE = K.TABLE;

  // the listings that the unit prints: tools/check-site.js compares each with typeset/gen/b2-0404.json
  var CODE = K.listings('B2.4.4', {
    lunch: ['def lunch(n):', '    if n == 0:', '        print("makan!")', '        return', '    print("take off tier", n)', '    lunch(n - 1)', '    print("put back tier", n)'],
    off: ['def off(n):', '    if n == 0:', '        return', '    print("off", n)', '    off(n - 1)'],
    back: ['def back(n):', '    if n == 0:', '        return', '    back(n - 1)', '    print("back", n)'],
    echo: ['def echo(word):', '    if word == "":', '        return', '    print(word)', '    echo(word[1:])'],
    wash: ['def wash(floor):', '    if floor == 0:', '        print("water off")', '        return', '    print("wash floor", floor)', '    wash(floor - 1)', '    print("take sign", floor)']
  }, { // the Java that the book prints beside the Python
    lunch: ['static void lunch(int n) {', '    if (n == 0) {', '        System.out.println("makan!");', '        return;', '    }', '    System.out.println("take off tier " + n);', '    lunch(n - 1);', '    System.out.println("put back tier " + n);', '}'],
    wash: ['static void wash(int floor) {', '    if (floor == 0) {', '        System.out.println("water off");', '        return;', '    }', '    System.out.println("wash floor " + floor);', '    wash(floor - 1);', '    System.out.println("take sign " + floor);', '}']
  });

  var PRINTS = { lunch: { base: 'makan!', first: 'take off tier', last: 'put back tier' }, wash: { base: 'water off', first: 'wash floor', last: 'take sign' } };
  function lastWord(s) { return s.split(' ').pop(); }
  kind('B2.4.4', {
    id: 'where', q: 1, land: 1, form: 'Compare', tag: 'where the print sits', keeps: 'the base case and the call',
    list: [2, 4, 5, 6, 7],
    make: function (r, n) {
      var down = SIMS.calls.off(n).map(lastWord), up = SIMS.calls.back(n).map(lastWord);
      return {
        spec: { n: n },
        stem: [P('`off` and `back` are the same except for one thing: where the `print` stands.'), CODE('off', { mark: [4], cap: '`off`: print, then call' }), CODE('back', { mark: [5], cap: '`back`: call, then print' })],
        parts: [part('The numbers that each prints, in order', [
          [seq('`off(' + n + ')`', down, [[up, 'In `off` the print stands before the call. Which call prints first?'], [down.concat(['0']), 'What does `off(0)` print? Read its first lines.']])],
          [seq('`back(' + n + ')`', up, [[down, 'In `back` the print stands after the call, so each call waits for the calls below it. Which call can print first?'], [['0'].concat(up), 'What does `back(0)` print? Read its first lines.']])]
        ]),
        part('Before `back(' + n + ')` prints its first line', [[num('calls made so far', n + 1, [[n, 'Count `back(0)` too: it is called, prints nothing and returns.'], [1, 'No call prints until the calls below it have returned. Count them all.'], [0, 'A line is printed by a call, and that call waited for others first.']])]],
          { why: '`back(' + n + ')` calls `back(' + (n - 1) + ')`, and so on down to `back(0)`: ' + (n + 1) + ' calls. Only then does `back(1)` print the first line.' })]
      };
    }
  });

  kind('B2.4.4', {
    id: 'pile', q: 3, land: 1, form: 'Trace', tag: 'how the trace is kept', keeps: 'the code',
    list: (function () {
      var out = [];
      ['lunch', 'wash'].forEach(function (fn) { [3, 4].forEach(function (n) { range(1, 2 * n + 2).forEach(function (k) { out.push([fn, n, k]); }); }); });
      return out;
    })(),
    make: function (r, c) {
      var fn = c[0], n = c[1], k = c[2], res = SIMS.calls[fn](n), line = res.lines[k - 1], texts = res.lines.map(function (x) { return x.text; }), options = r.shuffle(texts);
      var coming = k > n + 1, flipped = coming ? line.text.replace(/\d+$/, String(n + 1 - line.by)) : null;   // a line printed on the way back up, and the same line counted from the top
      return {
        spec: { fn: fn, n: n, line: k },
        stem: [P('`' + fn + '(' + n + ')` prints ' + (2 * n + 1) + ' lines. Follow the calls down, and then back up.'), CODE(fn, { fold: true })],
        parts: [part('Line ' + k + ' of what `' + fn + '(' + n + ')` prints', [
          [pick('line ' + k + ' is', options, line.text, [flipped ? [flipped, 'On the way back up, the last call to wait is the first to go on. Which call is that?'] : null,
            [texts[k - 2], 'That is line ' + (k - 1) + '.'], [texts[k], 'That is line ' + (k + 1) + '.']])],
          [num('printed by the call `' + fn + '` of', line.by, coming ? [[0, '`' + fn + '(0)` printed "' + PRINTS[fn].base + '" and returned. This line comes from a call that was waiting.'], [n + 1 - line.by, 'On the way back up, the last call to wait is the first to go on.']] : [[k, 'The first call is `' + fn + '(' + n + ')`, and each call after it has a number that is 1 smaller.']]),
          num('calls on the pile at that moment', line.pile.length, [[line.pile.length - 1, 'On the pile, count the call that prints the line too.'], coming ? [n + 1, 'Some calls have returned by now, and a call that returns leaves the pile.'] : null, [k, 'On the pile are the calls that have started and have not yet returned.']])]
        ], { show: [TABLE(['line', 'printed', 'by', 'the pile, from the first call up'], res.lines.map(function (x, i) { return [String(i + 1), x.text, '`' + fn + '(' + x.by + ')`', x.pile.join(', ')]; }))] })]
      };
    }
  });

  kind('B2.4.4', {
    id: 'size', q: 5, land: 2, form: 'Predict', tag: 'the size', keeps: 'the code',
    list: (function () {
      var out = [], big = [300, 600, 800, 2000, 3000, 8000];
      [4, 6, 7, 8, 9, 12, 15, 20, 30, 40, 60, 100].forEach(function (n, i) { out.push([i % 2 ? 'wash' : 'lunch', n, big[i % big.length]]); });
      return out;
    })(),
    make: function (r, c) {
      var fn = c[0], n = c[1], m = c[2], res = SIMS.calls[fn](n), fits = m < 1000, options = ['finishes', 'stops with a RecursionError'];
      var need = 'Its pile ' + (fits ? 'grows to ' : 'would need ') + nf(m + 1) + ' calls.';
      return {
        spec: { fn: fn, n: n, big: m },
        stem: [P(fn === 'lunch' ? 'A tingkat has **' + n + ' tiers**. `lunch(' + n + ')` takes it apart and puts it back.' : 'A block has **' + n + ' floors**. `wash(' + n + ')` washes it from the top floor down, and takes the signs on the way back up.'), CODE(fn, { fold: true })],
        parts: [part('`' + fn + '(' + n + ')`: the counts', [
          [num('calls made', res.calls, [[n, 'Count the call with 0 too. It is the base case, and it prints "' + PRINTS[fn].base + '".'], [2 * n + 1, 'That is the number of lines. Count the calls.']])],
          [num('lines printed', res.lines.length, [[2 * n, 'Each of the ' + n + ' calls above the base case prints two lines. What does the base case print?'], [n + 1, 'That is the number of calls. Each call above the base case prints two lines.'], [2 * n + 2, 'How many lines does the base case print?']])],
          [num('the tallest pile of calls', res.pile, [[n, 'Count the call with 0 too. While it runs, all the others wait below it.'], [1, 'Every call waits for the call that it made, so the calls pile up.'], [2 * n + 1, 'That is the number of lines. The pile holds calls.']])]
        ], { why: 'The calls go from ' + n + ' down to 0: ' + (n + 1) + ' calls. Each prints two lines, and the base case prints one: 2 × ' + n + ' + 1 = ' + (2 * n + 1) + '. While the base case runs, every call is on the pile: ' + (n + 1) + '.' }),
        part('A much bigger one. Python lets about 1,000 calls wait at one time', [[pick('`' + fn + '(' + m + ')`', options, options[fits ? 0 : 1], [[options[fits ? 1 : 0], need + ' Is that under the limit?']])]],
          { why: need + (fits ? ' That is under the limit.' : ' Python stops it when about 1,000 are waiting, long before the base case.') })]
      };
    }
  });

  kind('B2.4.4', {
    id: 'first', q: 6, land: 2, form: 'Can or not?', tag: 'the first call', keeps: 'the tingkat and its three lines',
    list: [['==', 1, 0], ['==', 1, -1], ['==', 1, 3], ['==', 1, -3], ['==', 2, 6], ['==', 2, 5], ['==', 2, 8], ['==', 2, 7], ['==', 2, 1], ['==', 3, 9], ['==', 3, 7], ['==', 3, 8], ['==', 3, 6],
      ['<=', 1, -2], ['<=', 1, 3], ['<=', 2, 5], ['<=', 2, 7], ['<=', 2, 6], ['<=', 3, 7], ['<=', 3, 8], ['<=', 3, 10]],
    make: function (r, c) {
      var test = c[0], step = c[1], v = c[2], edits = [], java = [], args = [], n = v, stops = false;
      if (test === '<=') { edits.push(['if n == 0:', 'if n <= 0:']); java.push(['if (n == 0) {', 'if (n <= 0) {']); }
      if (step > 1) { edits.push(['lunch(n - 1)', 'lunch(n - ' + step + ')']); java.push(['lunch(n - 1);', 'lunch(n - ' + step + ');']); }
      while (args.length < 60) { args.push(n); if (test === '<=' ? n <= 0 : n === 0) { stops = true; break; } n -= step; }
      var four = args.slice(0, 4), options = ['it stops by itself', 'it never reaches the base case'], above = four.filter(function (x) { return x > 0; });
      var why = stops ? (args.length === 1 ? '`n` is ' + nf(v) + ', and the test in line 2 is true at once: one call.' : 'The values of `n` go ' + list(args) + '. The test in line 2 is true for ' + nf(args[args.length - 1]) + ', so it stops after ' + args.length + ' calls.')
        : 'The values of `n` go ' + list(four) + ' and on down. None of them is exactly 0, so the test in line 2 is never true. Python stops it with a RecursionError when about 1,000 calls are waiting.';
      return {
        spec: { edits: edits, first: v },
        stem: [P((edits.length ? 'This is `lunch` with ' + (edits.length === 1 ? 'one line' : 'two lines') + ' changed.' : 'This is `lunch` as the book prints it.') + ' Someone calls **`lunch(' + v + ')`**.'),
          CODE('lunch', edits.length ? { edits: edits, java: java, cap: edits.length === 1 ? 'The changed line is marked' : 'The changed lines are marked' } : {})],
        parts: [part('Follow `lunch(' + v + ')`', [
          [seq('the values of `n` in its first four calls, or in all of them if it makes fewer', four, [step > 1 ? [[v, v - 1, v - 2, v - 3], 'Line 6 now takes ' + step + ' away each time.'] : null,
            !stops && above.length && above.length < 4 ? [above, 'The test `n == 0` is not true for ' + above[above.length - 1] + ', so that call goes on and makes another.'] : null, [four.slice(1), 'Start with the first call: `n` is ' + nf(v) + '.']])],
          [pick('then', options, options[stops ? 0 : 1], [[options[stops ? 1 : 0], stops ? 'Write the values of `n` until the test in line 2 is true.' : 'Write the values of `n`: ' + list(four) + ' and so on. Is one of them exactly 0?']])]
        ], { why: why })]
      };
    }
  });

  // The three lines of the recursive case in every order but the printed one, which is ACB: A and B print, and C is the call
  var ORDERS = ['ABC', 'BAC', 'BCA', 'CAB', 'CBA'];
  function reordered(fn, n, order) { // what fn(n) prints with its three lines in that order
    var w = PRINTS[fn], out = [];
    (function go(k) {
      if (k === 0) { out.push(w.base); return; }
      order.split('').forEach(function (line) { if (line === 'C') go(k - 1); else out.push((line === 'A' ? w.first : w.last) + ' ' + k); });
    })(n);
    return out;
  }
  kind('B2.4.4', {
    id: 'order', q: 7, land: 2, form: 'Gostan', tag: 'the direction of the question', keeps: 'the same three lines',
    list: (function () {
      var out = [];
      [['lunch', 2], ['wash', 2], ['lunch', 3], ['wash', 3]].forEach(function (f) {
        ORDERS.forEach(function (x, i) {
          ORDERS.slice(i + 1).forEach(function (y) { if (!(f[0] === 'lunch' && f[1] === 2 && x === 'ABC' && y === 'CAB')) out.push([f[0], f[1], x, y]); });   // not the book's own pair
        });
      });
      return out;
    })(),
    make: function (r, c) {
      var fn = c[0], n = c[1], flip = r.bool(), orders = flip ? [c[3], c[2]] : [c[2], c[3]], w = PRINTS[fn], places = ['first', 'second', 'third'];
      var outs = orders.map(function (o) { return reordered(fn, n, o); });
      function read(name, order, lines) { // one output, read backwards: where the call stood, and which print stood before the other
        var at = order.indexOf('C'), base = lines.indexOf(w.base), front = order.replace('C', '').charAt(0) === 'A' ? w.first : w.last, other = front === w.first ? w.last : w.first;
        var where = base === 0 ? 'is the first line' : base === lines.length - 1 ? 'is the last line' : 'stands in the middle';
        var so = at === 0 ? 'What did each call do before it printed anything?' : at === 2 ? 'What did each call do before it made the next call?' : 'What did each call do before the next call, and what after it?';
        var hint = 'In ' + name + ', "' + w.base + '" ' + where + '. ' + so;
        return {
          f: [pick(name + ': the call was the', places, places[at], places.filter(function (p) { return p !== places[at]; }).map(function (p) { return [p, hint]; })),
            pick(name + ': of the two prints, the first in the code was', [w.first, w.last], front, [[other, 'In ' + name + ', find the two lines of one call, such as the two that end in ' + n + '. The one that is printed first stands first in the code.']])],
          why: name + ': "' + w.base + '" ' + where + ', so the call was the ' + places[at] + ' of the three lines. "' + front + ' ' + n + '" is printed before "' + other + ' ' + n + '", so that print stood before the other.'
        };
      }
      var X = read('X', orders[0], outs[0]), Y = read('Y', orders[1], outs[1]);
      return {
        spec: { fn: fn, n: n, x: outs[0], y: outs[1] },
        stem: [P('Gostan means reverse. The three marked lines of `' + fn + '` were put in another order, and `' + fn + '(' + n + ')` printed X. A third order printed Y. Work back to the code.'),
          CODE(fn, { mark: [5, 6, 7], jmark: [6, 7, 8], cap: 'The three lines of the recursive case, in the order of the book' }),
          TABLE(['X', 'Y'], outs[0].map(function (line, i) { return [line, outs[1][i]]; }), 'What `' + fn + '(' + n + ')` printed')],
        parts: [part('The order of the three lines', [{ f: X.f }, { f: Y.f }], { why: X.why + ' ' + Y.why })]
      };
    }
  });

  kind('B2.4.4', {
    id: 'echo', q: 10, land: 3, form: 'Translate', tag: 'the data', keeps: 'a base case and a smaller problem',
    list: ['LIFT', 'WAIT', 'KEYS', 'RAIN', 'COMING', 'DINNER', 'MAKAN', 'UP', 'HOME', 'STAIRS'],
    make: function (r, w) {
      var res = SIMS.calls.echo(w), n = w.length, cut = range(0, n).map(function (i) { return w.slice(0, n - i); });
      return {
        spec: { word: w },
        stem: [P('A toy echo in the stairwell: each time the word comes back, it has lost its first letter. In Python, `word[1:]` is the word without its first letter.'), CODE('echo')],
        parts: [part('What `echo("' + w + '")` does', [
          [seq('the lines that it prints, in order', res.lines, [[cut, '`word[1:]` is the word without its first letter. The last letter stays.'], [res.lines.slice().reverse(), 'The print stands before the call. What does the first call print?'], [w.split(''), 'Each call prints the whole word that it was given, not one letter.']])],
          [num('calls made', res.calls, [[n, 'Count the last call too: `echo("")` is made, prints nothing and returns.'], [n - 1, 'There is a call for each line. Is there also a call that prints nothing?']])]
        ], { why: 'Each call prints its word, then calls `echo` with the first letter gone. `echo("")` is the base case, so ' + n + ' letters need ' + (n + 1) + ' calls.' })]
      };
    }
  });
});
