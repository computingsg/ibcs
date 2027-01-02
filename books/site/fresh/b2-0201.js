/* The fresh questions of unit B2.2.1, Static vs dynamic data structures. Only the page of this unit loads this script: see "Fresh
   questions" in site/README.md. Each answer comes from the few lines of JavaScript beside its kind, and tools/fresh_answers.py works
   it out again by running the printed Python. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, many = K.many, range = K.range, P = K.P, TABLE = K.TABLE, LINES = K.LINES,
    COUNT_WORDS = K.COUNT_WORDS, QS = K.QS, CAN = K.CAN;

  // the listings that the unit prints: tools/check-site.js compares each with typeset/gen/b2-0201.json
  var PY = {
    poles: ['poles = [None] * 6', 'tree = []', 'poles[0] = "dove"', 'tree.append("dove")', 'poles[1] = "shama"', 'tree.append("shama")', 'poles[1] = None', 'tree.remove("shama")', 'poles[4] = "white-eye"', 'tree.append("white-eye")']
  };
  K.listings('B2.2.1', PY, {});

  var POLES = Number(/\* (\d+)$/.exec(PY.poles[0])[1]);   // the row of the printed pages has six poles
  var BIRDS = ['dove', 'shama', 'white-eye', 'bulbul'];   // the four songbirds of the printed pages
  function birdsRun(n, events) { // the two records after each thing that happens, and the two lines for it as the pages print them
    var poles = range(0, n).map(function () { return null; }), tree = [], after = [], lines = [];
    events.forEach(function (e) {
      var p = e.come ? e.pole : poles.indexOf(e.go);
      if (e.come) { poles[p] = e.come; tree.push(e.come); lines.push('poles[' + p + '] = ' + QS(e.come), 'tree.append(' + QS(e.come) + ')'); }
      else { poles[p] = null; tree.splice(tree.indexOf(e.go), 1); lines.push('poles[' + p + '] = None', 'tree.remove(' + QS(e.go) + ')'); }
      after.push({ poles: poles.slice(), tree: tree.slice() });
    });
    return { after: after, lines: lines };
  }
  kind('B2.2.1', {
    id: 'record', q: 1, land: 1, form: 'Trace', tag: 'the record', keeps: 'six poles, the old tree and the ten lines', of: 60,
    make: function (r) {
      var names = r.shuffle(BIRDS), W = names[0], A = names[1], B = names[2], D = names[3];
      var at = r.sample(range(0, POLES), 3), a = at[0], b = at[1], c = at[2];
      var d = r.pick(range(0, POLES).filter(function (p) { return p !== a && p !== c; }));
      var goes = r.bool() ? A : D, stays = goes === A ? D : A, stayPole = goes === A ? d : a, wentPole = goes === A ? a : d;   // A is in front of W in `tree`, and D is behind it
      var E = r.pick(BIRDS.filter(function (x) { return x !== W && x !== stays; }));
      var e = r.pick(range(0, POLES).filter(function (p) { return p !== c && p !== stayPole; }));
      var more = [{ come: D, pole: d }, { go: goes }, { come: E, pole: e }];
      var run = birdsRun(POLES, [{ come: A, pole: a }, { come: B, pole: b }, { go: B }, { come: W, pole: c }].concat(more));
      var lines = PY.poles.slice(0, 2).concat(run.lines.slice(0, 8)), s1 = run.after[4], s2 = run.after[5], s3 = run.after[6];
      var empty = function (s) { return s.poles.filter(function (x) { return x === null; }).length; }, inTree = function (s) { return s.tree.indexOf(W); };
      var first = [POLES, empty(s1), s1.tree.length, c, inTree(s1)];
      var inPoles = 'index of the ' + W + ' in `poles`', inList = 'index of the ' + W + ' in `tree`';
      var itsPole = 'That is its index in `tree`. In `poles` the index is the number of its pole.', itsPlace = 'That is its index in `poles`. `tree` holds the birds in the order in which they came.';
      return {
        spec: { lines: lines, bird: W, more: more, first: first },
        stem: [
          P('On another morning a ' + A + ' comes, a ' + B + ' comes, the ' + B + ' goes home, and a ' + W + ' comes. The program keeps the same two records: `poles` for a row of ' + COUNT_WORDS[POLES] + ' poles, and `tree` for the old tree.'),
          LINES(lines),
          P('After line 10, three more things happen. First a ' + D + ' comes, to pole ' + d + '. Now `len(poles)` is ' + first[0] + ', ' + many(first[1], 'pole is', 'poles are') + ' empty and `len(tree)` is ' + first[2]
            + '. The ' + W + ' is at index ' + first[3] + ' of `poles` and at index ' + first[4] + ' of `tree`.')
        ],
        parts: [
          part('Then the ' + goes + ' goes home', [[
            num('`len(poles)`', POLES, [[POLES - 1, 'The pole is emptied, not taken away.']]),
            num('empty poles', empty(s2), [[empty(s1), 'Pole ' + wentPole + ' is empty now as well.'], [empty(s1) - 1, 'A cage has left. Are more poles empty now, or fewer?']]),
            num('`len(tree)`', s2.tree.length, [[s1.tree.length, 'The list closes up when the ' + goes + ' leaves. No empty place stays behind.'], [POLES, '`tree` is not a row of ' + COUNT_WORDS[POLES] + '. It has a place only for each cage that is there.']]),
            num(inPoles, c, [[inTree(s2) !== c ? inTree(s2) : null, itsPole], [wentPole < c ? c - 1 : null, 'Nothing moves in `poles`: an emptied pole stays where it is.']]),
            num(inList, inTree(s2), goes === A
              ? [[inTree(s1), 'The ' + A + ' was at the front. When it leaves, every bird behind it moves one place to the front.'], [c !== inTree(s2) ? c : null, itsPlace]]
              : [[inTree(s1) - 1, 'The ' + D + ' was behind the ' + W + ' in `tree`. Only the birds behind the one that leaves move.'], [c !== inTree(s2) ? c : null, itsPlace]])
          ]]),
          part('Then a ' + E + ' comes, to pole ' + e, [[
            num('`len(poles)`', POLES, [[POLES + 1, 'The ' + E + ' takes pole ' + e + ', which was empty. No pole is added.']]),
            num('empty poles', empty(s3), [[empty(s2), 'The ' + E + ' takes pole ' + e + ', which was empty until now.'], [empty(s2) + 1, 'A cage has come. Are more poles empty now, or fewer?']]),
            num('`len(tree)`', s3.tree.length, [[s2.tree.length, '`append` adds a place at the end, for the ' + E + '.']]),
            num(inPoles, c, [[e < c ? c + 1 : null, 'Nothing moves in `poles`. The ' + E + ' goes to pole ' + e + '.'], [inTree(s3) !== c ? inTree(s3) : null, itsPole]]),
            num(inList, inTree(s3), [[inTree(s3) + 1, '`append` puts the ' + E + ' at the end of the list. Nothing in front of it moves.'], [c !== inTree(s3) ? c : null, itsPlace]])
          ]], { why: 'In `poles` nothing ever moves: once the ' + W + ' is on pole ' + c + ', it stays at index ' + c + '. In `tree` a bird moves to the front when a bird in front of it leaves'
            + (goes === A ? ', as the ' + W + ' did when the ' + A + ' went home.' : '. The ' + D + ' was behind the ' + W + ', so the ' + W + ' stayed at index ' + inTree(s2) + '.') })
        ]
      };
    }
  });

  var FULL_ROWS = [];   // a row of n poles that is full, and the bird in the cage that is one too many. Not six: that is the printed question
  [4, 5, 7, 8, 9, 10, 12].forEach(function (n) { BIRDS.forEach(function (bird) { FULL_ROWS.push([n, bird]); }); });
  kind('B2.2.1', {
    id: 'onemore', q: 2, land: 1, form: 'Sabo', tag: 'one cage too many', keeps: 'a full row and one cage more', bug: true, list: FULL_ROWS,
    make: function (r, item) {
      var n = item[0], bird = item[1], q = QS(bird);
      var lines = ['poles = [None] * ' + n, 'tree.append(' + q + ')', 'poles[' + n + '] = ' + q, 'poles.append(' + q + ')'];
      return {
        spec: { lines: lines },
        stem: [
          P('Another row has ' + n + ' poles: `' + lines[0] + '`. Now all ' + n + ' poles hold a cage, and `tree` holds the same ' + n + ' names. One more cage comes: a ' + bird + '.'),
          LINES(lines.slice(1, 3), 'The two lines for this cage'),
          P('Line 2 stops the program. In Java it is `' + lines[2] + ';`, and the message ends: `Index ___ out of bounds for length ___`.')
        ],
        parts: [
          part('The cage that is one too many, in the list and in the row', [[
            num('`len(tree)` after line 1', n + 1, [[n, '`append` adds a place at the end of the list.']]),
            num('the last index of `poles`', n - 1, [[n, 'That is the length. The indexes start at 0.']]),
            num('the Java message: `Index`', n, [[n + 1, 'Java names the index that the program asked for. Read line 2 again.'], [n - 1, 'That pole is there. Java names the index that the program asked for.']]),
            num('the Java message: `for length`', n, [[n + 1, 'The array did not grow. The length counts the places that it was made with.'], [n - 1, 'That is the last index. The length counts the places.']])
          ]], { why: 'Python stops too: `IndexError: list assignment index out of range`.' }),
          part('The gecko changes line 2 to `' + lines[3] + '`, and Python runs it without a message', [[
            num('`len(poles)` now', n + 1, [[n, 'A Python list does not guard its size: `append` always adds a place.']]),
            num('poles that the row really has', n, [[n + 1, 'The record says ' + (n + 1) + ' now, but nobody has put up a pole.']])
          ]], { why: 'With an error message the program stops, and somebody finds out. The `append` gives no message: the record now has ' + (n + 1) + ' places for a row of ' + n + '. A Java array has no `append`, so there the line does not compile.' })
        ]
      };
    }
  });

  kind('B2.2.1', {
    id: 'mornings', q: 3, land: 2, form: 'Predict', tag: 'how many cages come', keeps: 'one field and two records', of: 60,
    make: function (r) {
      var field = r.pick([20, 24, 36, 40, 50, 60]), few = r.int(2, Math.floor(field / 4)), short = r.bool() ? 0 : r.int(1, 3), over = r.int(4, 25);   // not 30 poles: that is the printed question
      var days = r.shuffle([['a wet Tuesday', few], ['a Sunday', field - short], ['a competition', field + over]]);
      var row = function (day) {
        var name = day[0], c = day[1];
        return [
          num(name + ': empty places in `poles`', Math.max(field - c, 0), c < field ? [[c, 'That is the number of cages. Of the ' + field + ' places, how many hold nothing?'], [0, 'Only ' + c + ' of the ' + field + ' places are taken.']]
            : c === field ? [[field, 'Every one of the ' + field + ' places holds a cage. How many are empty?']]
              : [[field - c, 'A count of places cannot go below 0. The cages that do not fit go in the next column.'], [c - field, 'When ' + c + ' cages come, does any of the ' + field + ' places stay empty?']]),
          num(name + ': cages `poles` cannot take', Math.max(c - field, 0), c < field ? [[field - c, 'Those are the empty places. How many of the ' + c + ' cages find no place?']]
            : c === field ? [[field, 'Those are the cages that it takes. How many are left over?']]
              : [[c, 'The first ' + field + ' cages get a place. How many are left?'], [0, 'A static record of ' + field + ' places cannot make place number ' + (field + 1) + '.']]),
          num(name + ': places in `tree`', c, c < field ? [[field, '`tree` is dynamic: it has a place only for each cage that came.']]
            : c > field ? [[field, '`tree` is not held to ' + field + '. It grows by one place for each cage.']] : [])
        ];
      };
      return {
        spec: { field: field, days: days },
        stem: [
          P('Another field has ' + field + ' poles. One program keeps the cages in `poles`, a static record of ' + field + ' places. Another keeps them in the dynamic list `tree`. Fill in the table for three mornings.'),
          TABLE(['the morning', 'cages that come'], days.map(function (day) { return [day[0], String(day[1])]; }))
        ],
        parts: [part('The table for three mornings', days.map(row),
          { why: 'The static record always has ' + field + ' places: ' + (field - few) + ' stand empty on the wet Tuesday, and ' + over + ' cages have no place at the competition. The list has as many places as cages, every time.' })]
      };
    }
  });

  kind('B2.2.1', {
    id: 'judge', q: 4, land: 2, form: 'Why like that?', tag: 'who reads the record', keeps: 'a row of numbered poles', of: 60,
    make: function (r) {
      var n = r.int(8, 12), j = r.int(1, n - 2), front = r.int(0, j - 1), back = r.int(j + 1, n - 1);
      var j2 = r.pick(range(0, n).filter(function (p) { return p !== j && p !== back; })), more = j2 < back ? 1 : 0, now = back - 1 - more;
      var one = function (k) {
        var behind = k > j;
        return [
          num('the bird that sang on pole ' + k + ' is now on pole', k, [[behind ? k - 1 : null, 'A pole does not move when another pole is emptied, and neither does its bird.']]),
          num('in the list, the bird that was at index ' + k + ' is now at index', behind ? k - 1 : k, behind
            ? [[k, 'A list closes up: every bird behind the one that left moves one place to the front.'], [k + 1, 'The birds move to the front, not to the back.']]
            : [[k > 0 ? k - 1 : null, 'Only the birds behind the one that left move. This bird was in front of it.']])
        ];
      };
      var asked = r.shuffle([front, back]);
      return {
        spec: { n: n, leave: [j, j2], asked: asked, later: back },
        stem: [P('On competition day every one of the ' + n + ' poles in a row holds a cage. The judge has a sheet with one line for each pole number, and writes a bird\'s marks on the line of its pole. Suppose the birds were also kept in a list like `tree`, in the order of the poles: the bird on pole 0 at index 0, and so on.')],
        parts: [
          part('Halfway, the owner at pole ' + j + ' takes the bird home', asked.map(one)),
          part('Then the owner at pole ' + j2 + ' goes home as well', [[
            num('the bird that sang on pole ' + back + ' is now on pole', back, [[now, 'That is its index in the list. A pole does not move, and neither does its bird.']]),
            num('in the list, that bird is now at index', now, more
              ? [[back - 1, 'A second bird in front of it has left, so it moves one more place to the front.'], [back, 'Two birds in front of it have left. Each time it moved one place to the front.']]
              : [[back - 2, 'The owner at pole ' + j2 + ' was behind this bird, so it does not move this time.'], [back, 'It moved one place to the front when the first bird left.']])
          ], [
            num('poles in the row now', n, [[n - 2, 'An emptied pole stays in the row. Only its cage has gone.']]),
            num('birds in the list now', n - 2, [[n, 'The list closes up each time a bird leaves. How many have left?'], [n - 1, 'Two owners have gone home.']])
          ]], { why: 'A pole keeps its number when a cage leaves, so every line of the sheet still fits its bird. In a list, each bird behind one that leaves moves one index to the front, and marks written by index would go to the wrong bird.' })
        ]
      };
    }
  });

  var NEXT_POLE = { 5: 'a sixth', 7: 'an eighth', 8: 'a ninth' };
  function arrayActs(n, p, q) { // what a program may want to do with a Java array of n places: the words, whether it can, and the hint for the wrong tick
    return {
      change: ['change the bird on pole ' + p, true, 'The size is fixed, not the values. `poles[' + p + '] = "shama";` is allowed.'],
      empty: ['empty pole ' + p, true, '`poles[' + p + '] = null;` changes a value. The place stays, with nothing in it.'],
      read: ['read which bird is on pole ' + p, true, 'Reading a place changes nothing. `poles[' + p + ']` is there to be read.'],
      swap: ['swap the birds on poles ' + p + ' and ' + q, true, 'A swap writes two values. No place is added or taken away.'],
      count: ['count the empty poles', true, 'Counting only reads the places. Nothing changes.'],
      fill: ['put a dove on every pole', true, 'That writes ' + n + ' values. The number of places stays ' + n + '.'],
      add: ['add ' + NEXT_POLE[n] + ' pole', false, 'The array was made with ' + n + ' places, and a Java array has no way to add one.'],
      take: ['take pole ' + p + ' away, to leave ' + COUNT_WORDS[n - 1], false, 'Emptying pole ' + p + ' leaves ' + n + ' places. The number of places cannot go down either.'],
      between: ['put a new pole between poles ' + p + ' and ' + (p + 1), false, 'A new pole would make ' + (n + 1) + ' places. The size of an array is fixed when it is made.'],
      last: ['take the last pole away', false, 'The last pole can be emptied, and it is still a place. The number of places cannot go down.']
    };
  }
  kind('B2.2.1', {
    id: 'can', q: 5, land: 2, form: 'Can or not?', tag: 'the action', keeps: 'one Java array', of: 60,
    make: function (r) {
      var n = r.pick([5, 7, 8]), yes = r.int(2, 3);   // not six places: that is the printed question
      var chosen = r.shuffle(r.sample(['change', 'empty', 'read', 'swap', 'count', 'fill'], yes).concat(r.sample(['add', 'take', 'between', 'last'], 5 - yes)));
      var acts = chosen.map(function (name) {
        var p = r.int(0, n - 2), q = r.pick(range(0, n).filter(function (x) { return x !== p; })), act = { 'do': name };
        if (/poles? \d/.test(arrayActs(n, p, q)[name][0])) act.pole = p;
        if (name === 'swap') act.other = q;
        return act;
      });
      var ticks = acts.map(function (act) {
        var known = arrayActs(n, act.pole, act.other)[act['do']];
        return pick(known[0], CAN, known[1] ? 'can' : 'cannot', [[known[1] ? 'cannot' : 'can', known[2]]]);
      });
      return {
        spec: { n: n, acts: acts },
        stem: [P('`String[] poles = new String[' + n + '];` makes a Java array of ' + COUNT_WORDS[n] + ' places, which is a static data structure. What can a program do with it?')],
        parts: [
          part('Choose for each action', [ticks], { why: 'A program can make a new, longer array and copy the birds across. That is another array: the first one still has ' + COUNT_WORDS[n] + ' places.' }),
          part('The size of the array', [[num('`poles.length` after everything that the program can do', n, [
            [n + 1, 'No place can be added. The length of an array is fixed when it is made.'],
            [n - 1, 'An emptied pole is still a place. The length of an array is fixed when it is made.']])]],
            { why: 'The values are what each place holds. The size is the number of places. In a static structure the values can change, and the size cannot.' })
        ]
      };
    }
  });
});
