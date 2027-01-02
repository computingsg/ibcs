/* The fresh questions of unit B2.3.1, Sequence. Only the page of this unit loads this script: see "Fresh questions" in site/README.md.
   Each answer comes from the few lines of JavaScript beside its kind, and tools/fresh_answers.py works it out again by running the
   printed Python. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, text = K.text, MINUS = K.MINUS, many = K.many, range = K.range, loose = K.loose,
    P = K.P, edited = K.edited, LINES = K.LINES, QS = K.QS, CAN = K.CAN, BOTH = K.BOTH;

  // the listings that the unit prints: tools/check-site.js compares each with typeset/gen/b2-0301.json. The last line gives the names there, where they differ
  var PY = {
    juice: ['oranges = 40', 'cups = 12', 'sold = 0', 'cups = cups - 1', 'oranges = oranges - 4', 'sold = sold + 1', 'takings = sold * 2', 'print(oranges, cups, takings)'],
    juice_count: ['oranges = 40', 'sold = 0', 'while oranges >= 4:', '    sold = sold + 1', 'oranges = oranges - 4']
  };
  var JV = { // the Java that the book prints beside the Python
    juice: ['int oranges = 40;', 'int cups = 12;', 'int sold = 0;', 'cups = cups - 1;', 'oranges = oranges - 4;', 'sold = sold + 1;', 'int takings = sold * 2;', 'System.out.println(oranges + " " + cups + " " + takings);']
  };
  var CODE = K.listings('B2.3.1', PY, JV, { py: { juice_count: 'py_count' }, jv: {} });

  var JUICE = { oranges: Number(/\d+/.exec(PY.juice[0])[0]), cups: Number(/\d+/.exec(PY.juice[1])[0]), each: Number(/\d+/.exec(PY.juice[4])[0]), price: Number(/\d+/.exec(PY.juice[6])[0]) };   // the machine of the printed pages
  function juiceEdits(m) { // the four lines that hold a number, for another machine. The same words stand in the Python and in the Java
    return [['oranges = ' + JUICE.oranges, 'oranges = ' + m.o], ['cups = ' + JUICE.cups, 'cups = ' + m.c], ['oranges - ' + JUICE.each, 'oranges - ' + m.k], ['sold * ' + JUICE.price, 'sold * ' + m.p]];
  }
  function juiceMachine(r) { // another machine: never the numbers of the printed one
    var k = r.pick([3, 5, 6]), p = r.pick([3, 4, 5]), o = k * r.int(6, 12), c = r.int(8, 20);
    if (o === JUICE.oranges) o += k;
    if (c === JUICE.cups) c += 1;
    return { o: o, c: c, k: k, p: p };
  }
  function juice(m, java) { return edited(java ? JV.juice : PY.juice, juiceEdits(m)).lines; }
  function juiceCode(m) { var e = juiceEdits(m); return CODE('juice', { edits: e, java: e, mark: [] }); }
  function juiceSays(m) { return 'Another machine is filled with ' + m.o + ' oranges and ' + m.c + ' cups. It squeezes ' + m.k + ' oranges for a cup, and a cup costs $' + m.p + '.'; }
  // The eight lines in any order, as Python runs them. stops: the place of the line where Python stops, counted from 1, and name: the name that has no value there
  function juiceRun(lines) {
    var names = {}, says = [], after = [], has = function (n) { return Object.prototype.hasOwnProperty.call(names, n); };
    for (var i = 0; i < lines.length; i++) {
      var line = lines[i], m, bad = null;
      if ((m = /^(\w+) = (\d+)$/.exec(line))) names[m[1]] = Number(m[2]);
      else if ((m = /^(\w+) = (\w+) ([-+*]) (\d+)$/.exec(line))) {
        if (!has(m[2])) bad = m[2];
        else names[m[1]] = m[3] === '+' ? names[m[2]] + Number(m[4]) : m[3] === '-' ? names[m[2]] - Number(m[4]) : names[m[2]] * Number(m[4]);
      } else if ((m = /^print\((.*)\)$/.exec(line))) {
        var shown = m[1].split(', ');
        shown.forEach(function (n) { if (bad === null && !has(n)) bad = n; });
        if (bad === null) says.push(shown.map(function (n) { return names[n]; }).join(' '));
      } else throw new Error('juiceRun cannot read the line ' + line);
      if (bad !== null) return { says: says, stops: i + 1, name: bad, names: names, after: after };
      after.push({ oranges: names.oranges, cups: names.cups, sold: names.sold, takings: names.takings });
    }
    return { says: says, stops: 0, name: null, names: names, after: after };
  }
  function moveLine(lines, x, y) { // line x stands just after line y. The other lines keep their order
    var rest = lines.filter(function (line, i) { return i !== x - 1; }), at = y < x ? y : y - 1;
    return rest.slice(0, at).concat([lines[x - 1]], rest.slice(at));
  }
  function swapLines(lines, a, b) { var out = lines.slice(); out[a - 1] = lines[b - 1]; out[b - 1] = lines[a - 1]; return out; }
  var NTH = ['', 'first', 'second', 'third'];

  kind('B2.3.1', {
    id: 'cup', q: 1, land: 1, form: 'Trace', tag: 'the cup', keeps: 'the eight lines, with the numbers of another machine', of: 60,
    make: function (r) {
      var m = juiceMachine(r), n = r.pick([2, 3]), lines = juice(m), body = lines.slice(3, 8), all = lines.slice(), i;
      for (i = 2; i < n; i++) all = all.concat(body);
      var after = juiceRun(all.concat(body.slice(0, 4))).after;   // it ends with lines 4 to 7 of this cup
      var row = function (j) { var s = after[after.length - 4 + j]; return [s.oranges, s.cups, s.sold, s.takings]; };
      var g = row(0), o = g[0], c = g[1], s = g[2], t = g[3], K = m.k, price = m.p;
      var waits = 'A name keeps its value until a line changes it.';
      var four = function (at, wrong) {
        var right = row(at - 4);
        return ['oranges', 'cups', 'sold', 'takings'].map(function (name, j) { return num('after line ' + at + ': `' + name + '`', right[j], wrong[j]); });
      };
      return {
        spec: { lines: lines, cup: n, given: g },
        stem: [
          P(juiceSays(m) + ' Its program has the same eight lines.'),
          juiceCode(m),
          P('The machine has sold ' + many(n - 1, 'cup', 'cups') + '. A ' + NTH[n] + ' cup is sold, so lines 4 to 8 run again. After line 4, `oranges` is ' + o + ', `cups` is ' + c + ', `sold` is ' + s + ' and `takings` is ' + t + '.')
        ],
        parts: [part('What the four names hold after each of the next three lines', [
          four(5, [
            [[o, 'Line 5 has run for this cup: it takes ' + K + ' oranges away.'], [o - 2 * K, 'Line 5 runs once for each cup: ' + o + ' ' + MINUS + ' ' + K + '.']],
            [[c - 1, 'Line 4 has already run for this cup: `cups` was ' + c + ' after it. Line 5 does not change `cups`.'], [c + 1, 'That was before this cup. Line 4 has run again.']],
            [[s + 1, 'Line 6 has not run yet for this cup. ' + waits]],
            [[t + price, 'Line 7 has not run yet for this cup. ' + waits], [0, 'The cup before left `takings` at ' + t + ', and no line sets it back.']]]),
          four(6, [
            [[o - 2 * K, 'Line 6 changes `sold` only. The oranges stay at ' + (o - K) + '.'], [o, 'Line 5 took ' + K + ' oranges away, and no line puts them back.']],
            [[c - 1, 'Line 6 changes `sold` only.']],
            [[s, 'Line 6 adds 1 to `sold`: this is the ' + NTH[n] + ' cup.'], [s + 2, 'Line 6 adds 1, once for each cup.']],
            [[t + price, 'Line 7 has not run yet for this cup. For one line, the takings are behind.']]]),
          four(7, [
            [[o - 2 * K, 'Line 7 changes `takings` only.']],
            [[c - 1, 'Line 7 changes `takings` only.']],
            [[s + 2, 'Line 7 reads `sold`. It does not change it.'], [s, 'Line 6 made `sold` ' + (s + 1) + ', and line 7 only reads it.']],
            [[t, 'Line 7 runs again now: `sold * ' + price + '`, with `sold` at ' + (s + 1) + '.'], [t + (s + 1) * price, 'Line 7 does not add to the old takings. It works out `sold * ' + price + '` again.']]])
        ], { why: 'Each line changes one name. The other three keep their values.' })]
      };
    }
  });

  kind('B2.3.1', {
    id: 'swapped', q: 2, land: 1, form: 'Sabo', bug: true, tag: 'two lines change places', keeps: 'the eight lines, with the numbers of another machine', of: 60,
    make: function (r) {
      var m = juiceMachine(r), price = m.p, n = r.int(4, Math.min(m.o / m.k, m.c, 9)), i;
      var cups = function (lines) { var all = lines.slice(); for (i = 1; i < n; i++) all = all.concat(lines.slice(3, 8)); return juiceRun(all); };
      var py = swapLines(juice(m), 6, 7), jv = swapLines(juice(m, true), 6, 7);
      var says = cups(py).says.map(function (line) { return Number(line.split(' ')[2]); });   // the third number on the screen, cup by cup
      var box = cups(juice(m)).names.takings;   // what the customers paid: the program in its right order counts it
      var early = 'The takings are worked out before the cup is counted';
      return {
        spec: { lines: py, cups: n },
        stem: [
          P(juiceSays(m) + ' The gecko makes lines 6 and 7 of its program change places. The program still runs.'),
          BOTH(py, jv, null, [6, 7]),
          P('For each cup after the first, lines 4 to 8 run again.')
        ],
        parts: [
          part('The third number that line 8 shows', [[
            num('after the first cup', says[0], [[price, early + ': `sold` is still 0.'], [1, 'The third number is `takings`. It is `sold * ' + price + '`, worked out while `sold` was still 0.']]),
            num('after the second cup', says[1], [[2 * price, early + ': `sold` is still 1.'], [0, 'By the second cup, `sold` is 1 when the takings are worked out. The first cup was counted after its takings.']])
          ]], { why: early + '.' }),
          part('After ' + n + ' cups', [[
            num('the screen says, in dollars', says[n - 1], [[box, 'That is what the cash box holds. The takings are worked out before cup ' + n + ' is counted.'],
              [n - 1, 'When the takings are worked out for cup ' + n + ', `sold` is ' + (n - 1) + '. Each cup is $' + price + '.'], [n, 'Each cup is $' + price + ', and the takings are worked out before cup ' + n + ' is counted.']]),
            num('the cash box holds, in dollars', box, [[says[n - 1], 'Each of the ' + n + ' customers paid $' + price + '. The cash box does not depend on the program.'], [n, 'Each cup costs $' + price + '.']])
          ]], { why: (n - 1) + ' × ' + price + ' = ' + says[n - 1] + ' on the screen, and ' + n + ' × ' + price + ' = ' + box + ' in the box. The screen is always one cup behind.' })
        ]
      };
    }
  });

  var STOPS_NAME = ['stops', 'stop', 'it stops', 'error', 'NameError'];
  function screenOrStops(l, run, wrong) { // three numbers on the screen, typed with spaces or with commas, or the word "stops"
    var shown = run.stops ? 'stops' : run.says[0], both = function (t) { return [loose(t), loose(t.replace(/ /g, ','))]; }, t = [];
    (wrong || []).forEach(function (w) { if (w) both(w[0]).forEach(function (form) { t.push([form, w[1]]); }); });
    var f = text(l, run.stops ? STOPS_NAME.map(loose) : both(shown), t, shown);
    f.w = 'wide';
    return f;
  }
  kind('B2.3.1', {
    id: 'moved', q: 3, land: 2, form: 'Predict', tag: 'where line 7 goes', keeps: 'the other seven lines, in order', of: 60,
    make: function (r) {
      var m = juiceMachine(r), lines = juice(m), was = juiceRun(lines).says[0], places, runs, stops;
      do {   // three places, of which one or two stop the program
        places = r.sample([1, 2, 3, 4, 5, 8], 3);
        runs = places.map(function (y) { return juiceRun(moveLine(lines, 7, y)); });
        stops = runs.filter(function (run) { return run.stops; }).length;
      } while (stops === 0 || stops === 3);
      var zero = was.replace(/ \d+$/, ' 0'), start = m.o + ' ' + m.c + ' 0';
      var early = 'The line that moved works out `sold * ' + m.p + '` while `sold` is still 0.';
      var runsOn = 'Every name in the line that moved has a value by then: line 3 gave `sold` the value 0. The program runs to its end.';
      var noValue = 'The line that moved uses `sold`, and the line `sold = 0` has not run yet. `sold` has no value, so the program cannot go on.';
      return {
        spec: { lines: lines, places: places },
        stem: [
          P(juiceSays(m) + ' Its program has the same eight lines, and for the first cup line 8 shows `' + was + '`.'),
          juiceCode(m),
          P('Line 7 moves to a new place. The other seven lines keep their order. In Python, what does the screen show for the first cup? Type the three numbers, or the word stops if the program stops before it shows them.')
        ],
        parts: [part('What the screen shows for the first cup', places.map(function (y, i) {
          var run = runs[i];
          if (y === 8) return [screenOrStops('line 7 stands at the end, after line 8', run, [[was, 'Line 8 shows `takings`, and the line that sets it has not run yet. `takings` has no value, so the program cannot go on.'],
            [zero, 'Before its line runs, `takings` is not 0. It has no value at all, so line 8 cannot show it.']])];
          return [screenOrStops('line 7 stands just after line ' + y, run, run.stops ? [[zero, noValue], [was, noValue]]
            : [[was, early], ['stops', runsOn], ['stop', runsOn], y === 3 ? [start, 'Line 7 has moved, but lines 4 and 5 still run before line 8 shows the numbers.'] : null])];
        }), { why: 'Just after line 3, 4 or 5, the line works out the takings before the cup is counted: `sold` is still 0. Just after line 1 or 2, it uses `sold` before `sold` has a value. At the end, it comes too late for line 8. Where a name has no value, Python stops with a `NameError`, and Java refuses to compile.' })]
      };
    }
  });

  var JUICE_DOES = ['sets `oranges`', 'sets `cups`', 'sets `sold`', 'changes `cups`', 'changes `oranges`', 'changes `sold`', 'works out `takings`', 'shows three names'];
  kind('B2.3.1', {
    id: 'pairs', q: 4, land: 2, form: 'Can or not?', tag: 'which two lines change places', keeps: 'the first cup', of: 60,
    make: function (r) {
      var m = juiceMachine(r), lines = juice(m), was = juiceRun(lines).says[0], can = [], silent = [], stops = [], a, b;
      for (a = 1; a <= 8; a++) for (b = a + 1; b <= 8; b++) {
        var run = juiceRun(swapLines(lines, a, b));
        (run.stops ? stops : run.says[0] === was ? can : silent).push({ a: a, b: b, run: run });
      }
      var chosen = r.shuffle(r.sample(can, 3).concat(r.sample(silent, 1), r.sample(stops, 2)));
      var blank = function (x) {
        var label = 'lines ' + x.a + ' and ' + x.b;
        if (x.run.stops) return pick(label, CAN, 'cannot', [['can', 'The line `' + swapLines(lines, x.a, x.b)[x.run.stops - 1] + '` would run before any line has given `' + x.run.name + '` a value.']]);
        if (x.run.says[0] !== was) return pick(label, CAN, 'cannot', [['can', 'The takings would be worked out before the cup is counted. Line 8 would show `' + x.run.says[0] + '`.']]);
        return pick(label, CAN, 'can', [['cannot', 'Line ' + x.a + ' ' + JUICE_DOES[x.a - 1] + ' and line ' + x.b + ' ' + JUICE_DOES[x.b - 1] + '. Neither line reads what the other changes.']]);
      };
      return {
        spec: { lines: lines, pairs: chosen.map(function (x) { return [x.a, x.b]; }) },
        stem: [
          P(juiceSays(m) + ' Its program has the same eight lines, and for the first cup line 8 shows `' + was + '`.'),
          juiceCode(m),
          P('Two lines change places, and nothing else changes. Can line 8 still show `' + was + '` for the first cup?')
        ],
        parts: [part('Choose for each pair of lines', [chosen.slice(0, 3).map(blank), chosen.slice(3).map(blank)],
          { why: 'Two lines can change places when neither reads a name that the other changes. Where a line reads a name before any line has given it a value, Python stops with a `NameError` and Java refuses to compile.' })]
      };
    }
  });

  var EARLY = [[4, 1], [6, 1], [6, 2], [7, 1], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 6], [7, 3], [7, 4], [7, 5]];   // line x stands just after line y. Not [7, 2]: that is the printed question
  var WHO = ['Python', 'Java', 'neither'];
  kind('B2.3.1', {
    id: 'early', q: 5, land: 2, form: 'Compare', tag: 'the language', keeps: 'the eight lines of the page, with one line in another place', list: EARLY,
    make: function (r, item) {
      var x = item[0], y = item[1], py = moveLine(PY.juice, x, y), jv = moveLine(JV.juice, x, y), run = juiceRun(py), was = juiceRun(PY.juice).says[0];
      if (run.stops ? run.stops !== y + 1 : run.says[0] === was) throw new Error('early: line ' + x + ' after line ' + y + ' is not a fault at the line that moved');
      var looks = 'Java checks the whole program before it runs any of it. It finds a name that is used before it has a value, and refuses to start.';
      var allRun = 'Every name has a value by the time its line runs, so nothing stops this program.';
      var below = 'Python stops at the fault. The lines below it never run.';
      return {
        spec: { lines: py, moved: [x, y] },
        stem: [
          P('In the program of the page, line ' + x + ' now stands just after line ' + y + '. The other seven lines keep their order. As printed, the program shows `' + was + '` for the first cup.'),
          BOTH(py, jv, null, [y + 1]),
          P('Python checks a line when it reaches it. Java checks every line before it runs the first.')
        ],
        parts: [part('What each language does with this program', [
          [num('lines that Python runs to their end', run.stops ? y : py.length, run.stops
            ? [[y + 1, 'The line that moved is line ' + (y + 1) + ' now. Python stops at it, so that line does not finish.'], [0, 'Python does not look ahead. It runs each line when it reaches it, and the fault is not in line 1.'], [8, below], [7, below]]
            : [[y, allRun], [y + 1, allRun], [0, allRun]]),
           num('lines that Java runs', run.stops ? 0 : jv.length, run.stops ? [[y, looks], [y + 1, looks], [8, 'Java refuses the program, so not one line runs.']]
            : [[0, 'Java checks that every name is declared before it is used, and here each one is. The program compiles and runs.']])],
          [pick('the language that finds the mistake before a customer can meet it', WHO, run.stops ? 'Java' : 'neither', run.stops
            ? [['Python', 'Python meets the fault only when a run reaches that line. Java meets it before any run.'], ['neither', 'Java refuses to compile this program, so no customer ever sees it run.']]
            : [['Java', 'Java compiles this program: every name is declared before it is used. It cannot know what the takings were meant to count.'], ['Python', 'Python runs all eight lines and shows no error message.']])]
        ], { why: run.stops
          ? 'The line that moved uses `' + run.name + '` before any line has given it a value. Python stops there with a `NameError`, after ' + many(y, 'line', 'lines') + '. Java\'s check comes before the program is ever run, so no customer can meet this fault.'
          : 'Both languages run all eight lines and show `' + run.says[0] + '`: the takings are worked out before the cup is counted. Neither language can know what the numbers mean. Only a test finds this mistake.' })]
      };
    }
  });

  var TABLE_DISHES = ['tofu', 'duck', 'soup', 'fried rice', 'crab', 'steamed egg', 'yam ring', 'spinach'];   // none of the three dishes of the printed question
  var SEAT = { front: 'in front of you', left: 'on your left', right: 'on your right' }, SEAT_TO = { front: 'to the front', left: 'to your left', right: 'to your right' };
  var TURNS = [{ front: 'left', left: 'right', right: 'front' }, { front: 'right', left: 'front', right: 'left' }];   // where each place gets its dish from. The first is the printed turn
  kind('B2.3.1', {
    id: 'turn', q: 6, land: 3, form: 'Translate', tag: 'the language', keeps: 'three values that move round', of: 60,
    make: function (r) {
      var d = r.sample(TABLE_DISHES, 3), dish = { front: d[0], left: d[1], right: d[2] }, way = r.int(0, 1), from = TURNS[way];
      var S = r.pick(['front', 'left', 'right']), B = from[S], C = from[B];   // S is saved in `keep`. Then S gets B, B gets C, and C gets `keep`
      var NAMES = ['front', 'left', 'right', 'keep'], to = {};
      NAMES.slice(0, 3).forEach(function (n) { to[from[n]] = n; });   // where the dish of each place goes
      var py = ['front, left, right = ' + QS(dish.front) + ', ' + QS(dish.left) + ', ' + QS(dish.right), 'front, left, right = ' + from.front + ', ' + from.left + ', ' + from.right];
      var java = ['String keep = ' + S + ';', S + ' = ___;', B + ' = ___;', C + ' = ___;'], last = C + ' = ' + S + ';';
      var moves = 'In the Python line, `';
      return {
        spec: { py: py, java: java, last: last },
        stem: [
          P('Three dishes stand on the turntable of a round table: the ' + dish.front + ' in front of you, the ' + dish.left + ' on your left and the ' + dish.right + ' on your right. The turntable turns one place' + (way ? ', the other way from the turn in the book' : '')
            + '. Now the ' + dish[from.front] + ' is in front of you, and the ' + dish.front + ' is ' + SEAT[to.front] + '. Python moves all three in one line.'),
          LINES(py, 'Python'),
          P('Java moves one value at a time, so one dish is kept aside first.'),
          { t: 'code', lang: 'java', lines: java, cap: 'Java, with three gaps' }
        ],
        parts: [
          part('The three gaps', [[
            pick('`' + S + ' =`', NAMES, B, [['keep', 'That changes nothing: `keep` holds the same dish as `' + S + '` here.'], [S, 'That changes nothing.'], [C, 'The dish that moves ' + SEAT_TO[S] + ' was ' + SEAT[B] + '.']]),
            pick('`' + B + ' =`', NAMES, C, [[S, 'By this line, `' + S + '` no longer holds the ' + dish[S] + ': the line above wrote the ' + dish[B] + ' over it.'], ['keep', 'The ' + dish[S] + ' in `keep` goes ' + SEAT_TO[C] + '. The dish that moves ' + SEAT_TO[B] + ' was ' + SEAT[C] + '.'], [B, 'That changes nothing.']])
          ], [
            pick('`' + C + ' =`', NAMES, 'keep', [[S, 'By this line, `' + S + '` holds the ' + dish[B] + '. The ' + dish[S] + ' is only in `keep`.'], [B, 'By this line, `' + B + '` holds the ' + dish[C] + '. The ' + dish[S] + ' must go ' + SEAT_TO[C] + '.'], [C, 'That changes nothing.']])
          ]], { why: 'Each line writes over one name. `keep` saves the ' + dish[S] + ' before the second line writes the ' + dish[B] + ' over it.' }),
          part('Leave out the first line, and end with `' + last + '`', [[
            pick('the dish that is lost', d, dish[S], [[dish[B], 'The ' + dish[B] + ' ends in two places. Which dish is in none?'], [dish[C], 'The ' + dish[C] + ' is copied before anything is written over it.']]),
            pick('the dish that is in two places', d, dish[B], [[dish[S], 'The ' + dish[S] + ' is gone: the first line that ran wrote the ' + dish[B] + ' over it.'], [dish[C], 'The ' + dish[C] + ' is in one place only, after its copy was made.']])
          ]], { why: 'The only copy of the ' + dish[S] + ' was in `' + S + '`, and the first line that ran wrote the ' + dish[B] + ' over it. The last line then copies the ' + dish[B] + ' again.' })
        ]
      };
    }
  });

  var JUICE_COUNTS = [];   // [oranges a cup, oranges, the fault]: the oranges never make a whole number of cups. The two faults take turns
  [3, 5, 6, 7].forEach(function (k) { range(4, 10).forEach(function (cups) { range(1, k).forEach(function (over) { if ((cups + over) % 2) JUICE_COUNTS.push([k, k * cups + over, JUICE_COUNTS.length % 2 === 0]); }); }); });
  kind('B2.3.1', {
    id: 'count', q: 7, p: 'a', land: 3, form: 'Gostan', tag: 'the fault', keeps: 'the five lines of the count, with other numbers', list: JUICE_COUNTS,
    make: function (r, item) {
      var k = item[0], n = item[1], never = item[2], c = PY.juice_count;
      var lines = [c[0].replace(/\d+/, n), c[1], c[2].replace(/\d+/, k), c[3], c[4].replace(/\d+/, k)];
      var shown = never ? lines : [lines[0], lines[1], lines[2], '    ' + lines[4], lines[3].trim()];   // as the page prints it, or with the two last lines the other way round
      var JOBS = ['the line that fills the machine', 'the line that starts the count', 'the line that counts a cup', 'the line that takes the oranges'];   // lines 1, 2, 4 and 5 of the page
      var wrong = JOBS[never ? 3 : 2], kept = JOBS[never ? 2 : 3], sold = 0, left = n;
      while (left >= k) { sold = sold + 1; left = left - k; }   // the mended count
      return {
        spec: { lines: shown, fault: never ? 'never' : 'one' },
        stem: [
          P('A technician adds five lines, to count the cups that ' + n + ' oranges make at ' + k + ' oranges a cup. ' + (never ? 'The count passes 1,000,000 and goes on.' : 'The program ends, and `sold` is 1.')),
          LINES(shown, 'Python'),
          P('Line 3 repeats the indented lines under it as long as its test is true. One line is in the wrong place: it belongs inside the loop.')
        ],
        parts: [part('Work back from the fault', [
          [pick('the line in the wrong place', JOBS, wrong, [[kept, never ? 'That line counts a cup on every round, as it should. Which line never gets its turn?' : 'That line takes the oranges on every round, as it should. Which line runs only once, after the loop?'],
            [JOBS[0], 'Line 1 fills the machine once, as it should. Which line should run on every round, and does not?'], [JOBS[1], 'Line 2 starts the count once, as it should. Which line should run on every round, and does not?']])],
          [num('with that line indented under line 3, `sold` ends at', sold, [[n, 'Each cup takes ' + k + ' oranges.'], [sold + 1, 'After ' + sold + ' rounds, `oranges` is ' + left + '. That is too few for a cup, so the test of line 3 is false.'],
            [sold - 1, 'After ' + (sold - 1) + ' rounds, `oranges` is ' + (left + k) + '. The test of line 3 is still true, so the loop goes round once more.']]),
           num('and `oranges` ends at', left, [[0, n + ' is not a multiple of ' + k + '. The loop stops when fewer than ' + k + ' oranges are left.'], [left + k, 'With ' + (left + k) + ' oranges, the test of line 3 is still true. The loop goes round once more.']])]
        ], { why: never
          ? 'As printed, the last line can run only after the loop ends, and the loop never ends: `oranges` stays at ' + n + '. Inside the loop, ' + sold + ' rounds take ' + (sold * k) + ' oranges and leave ' + left + '.'
          : 'As printed, the loop takes the oranges and counts nothing. The last line then runs once, so `sold` is 1. Inside the loop, it counts ' + sold + ' rounds, and ' + left + ' ' + (left === 1 ? 'orange is' : 'oranges are') + ' left.' })]
      };
    }
  });
});
