/* The fresh questions of flat B3.1.5, Encapsulation and information hiding. Only the page of this flat loads this script:
   see "Fresh questions" in site/README.md. tools/fresh/b3_0105.py answers each question again from the printed code. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, typedCode = K.typedCode, P = K.P, TABLE = K.TABLE, many = K.many, range = K.range;

  // the class of the flat, as its pages print it
  var CLAW = {
    py: ['class Claw:', '    def __init__(self, prizes):', '        self.__prizes = prizes', '        self.__coins = 0', '        self.__plays = 0', '', '    def insert_coin(self):', '        self.__coins += 1', '', '    def play(self):', '        if self.__plays == self.__coins:', '            return "no coin"', '        self.__plays += 1', '        firm = self.__plays % 3 == 0', '        if firm and self.__prizes > 0:', '            self.__prizes -= 1', '            return "prize"', '        return "slip"', '', '    def get_prizes(self):', '        return self.__prizes', '', '    def get_coins(self):', '        return self.__coins'],
    jv: ['class Claw {', '    private int prizes;', '    private int coins = 0;', '    private int plays = 0;', '', '    public Claw(int prizes) {', '        this.prizes = prizes;', '    }', '', '    public void insertCoin() {', '        coins++;', '    }', '', '    public String play() {', '        if (plays == coins) {', '            return "no coin";', '        }', '        plays++;', '        boolean firm = plays % 3 == 0;', '        if (firm && prizes > 0) {', '            prizes--;', '            return "prize";', '        }', '        return "slip";', '    }', '', '    public int getPrizes() {', '        return prizes;', '    }', '', '    public int getCoins() {', '        return coins;', '    }', '}']
  };
  var CODE = K.listings('B3.1.5', { claw: CLAW.py }, { claw: CLAW.jv });
  var THE_CLASS = { fold: 'The class `Claw`, as the book prints it' };
  var WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six'];
  function coinsIn(n) { return n === 1 ? 'a coin goes in' : (WORDS[n] || n) + ' coins go in'; }
  // lines of code in both languages, behind one switch. mark and jmark number the lines to tint
  function both(py, jv, cap, mark, jmark) {
    var b = { t: 'code', lang: 'python', lines: py, java: { lines: jv } };
    if (cap) b.cap = cap;
    if (mark) { b.mark = mark; b.java.mark = jmark; }
    return b;
  }

  function twoLines(py, jv) { return 'Python `' + py + '`\nJava `' + jv + '`'; }   // one cell of a table

  // The machine at work, from the three private values. A step above 0 is that many coins, and 0 is a play.
  // For each step: what play gives, whether that play grips firmly, and the values after it
  function day(at, steps) {
    var s = { prizes: at.prizes, coins: at.coins, plays: at.plays };
    return steps.map(function (n) {
      var gives = null, firm = false;
      if (n > 0) s.coins += n;
      else if (s.plays === s.coins) gives = 'no coin';
      else {
        s.plays += 1;
        firm = s.plays % 3 === 0;
        gives = firm && s.prizes > 0 ? 'prize' : 'slip';
        if (gives === 'prize') s.prizes -= 1;
      }
      return { n: n, gives: gives, firm: firm, prizes: s.prizes, coins: s.coins, plays: s.plays };
    });
  }
  var GIVES = ['slip', 'prize', 'no coin'];
  // what one play gives: its hints turn on the test that decided it
  function playField(l, row) {
    var wrong;
    if (row.gives === 'no coin') wrong = [['slip', '`play` first compares `plays` with `coins`. What are the two before this play?'], ['prize', '`play` first compares `plays` with `coins`. What are the two before this play?']];
    else if (row.gives === 'prize') wrong = [['slip', 'Count the plays that have taken a coin, with this one. Is its number a multiple of 3?'], ['no coin', 'How many coins have gone in by now, and how many plays have used one?']];
    else if (row.firm) wrong = [['prize', 'The grip of this play is firm. Read the other half of that test.'], ['no coin', 'How many coins have gone in by now, and how many plays have used one?']];
    else wrong = [['prize', 'Only every third play that takes a coin grips firmly. Which one is this?'], ['no coin', 'How many coins have gone in by now, and how many plays have used one?']];
    return pick(l, GIVES, row.gives, wrong);
  }
  function stateRows(steps, rows) { return rows.map(function (s) { return [s.n ? coinsIn(s.n) : 'a play', s.gives || '\u2212', String(s.coins), String(s.plays), String(s.prizes)]; }); }

  // ---------- question 2: coins and plays in turn ----------
  // Half of the days start from a new machine and half at noon, with plays and coins on the clock. Mixed on purpose: a play
  // with no coin, a prize, a firm grip with an empty box, and plays that only slip.
  kind('B3.1.5', {
    id: 'plays', q: 2, land: 1, form: 'Trace', tag: 'the calls', keeps: 'the class as printed', of: 60,
    make: function (r) {
      var noon = r.bool(), want = r.pick(['prize', 'prize', 'refused', 'refused', 'empty', 'slips']), at, steps, rows, plays;
      for (var tries = 0; tries < 4000; tries++) {
        at = { prizes: want === 'empty' ? 0 : r.int(1, 4), coins: 0, plays: 0 };
        if (noon) { at.plays = r.int(2, 11); at.coins = at.plays + r.pick([0, 0, 1, 2]); }
        steps = [];
        var left = 4;
        while (left > 0) {
          if (steps.length === 0 ? r.bool(noon ? 0.5 : 0.9) : steps[steps.length - 1] === 0 && r.bool(0.45)) steps.push(r.pick([1, 1, 2, 3]));
          else { steps.push(0); left -= 1; }
        }
        rows = day(at, steps);
        plays = rows.filter(function (s) { return s.gives; });
        var has = function (g) { return plays.some(function (s) { return s.gives === g; }); }, dry = plays.some(function (s) { return s.firm && s.gives === 'slip'; }), coins = steps.length - 4;
        if (coins < 2 || coins > 3 || !has('slip')) continue;
        if (want === 'prize' ? has('prize') && !has('no coin') : want === 'refused' ? has('no coin') : want === 'empty' ? dry : !has('prize') && !has('no coin') && !dry) break;
      }
      var end = rows[rows.length - 1], k = r.int(2, 5), later = day(end, [k].concat(range(0, k).map(function () { return 0; }))).slice(1);
      var wins = later.filter(function (s) { return s.gives === 'prize'; }).length, firm = later.filter(function (s) { return s.firm; }), refused = plays.filter(function (s) { return s.gives === 'no coin'; }).length, won = at.prizes - end.prizes;
      var letter = 0, name = function () { return 'play ' + 'ABCD'.charAt(letter++); };
      var shown = rows.map(function (s) { return [s.n ? coinsIn(s.n) : 'a play', s.n ? '\u2212' : '**' + name().slice(5) + '**']; });
      letter = 0;
      var fields = plays.map(function (s) { return playField(name(), s); });
      return {
        spec: { at: at, steps: steps, more: k },
        stem: [
          P(noon ? 'At noon the private attributes of a claw machine are `prizes` ' + at.prizes + ', `coins` ' + at.coins + ' and `plays` ' + at.plays + '. The afternoon goes on like this.'
            : 'Another claw machine starts with ' + many(at.prizes, 'prize', 'prizes') + ': `Claw(' + at.prizes + ')`. Its day goes like this.'),
          CODE('claw', THE_CLASS),
          TABLE(['what happens', '`play` gives'], shown)
        ],
        parts: [
          part('What each play gives back', [[fields[0], fields[1]], [fields[2], fields[3]]], { show: [TABLE(['what happens', '`play` gives', '`coins`', '`plays`', '`prizes`'], [[noon ? 'at noon' : 'at the start', '\u2212', String(at.coins), String(at.plays), String(at.prizes)]].concat(stateRows(steps, rows)))] }),
          part('The three private attributes after the last row', [[
            num('`coins`', end.coins, [[end.coins - end.plays, 'A play takes no coin away from `coins`. Which attribute does it change?'], [end.coins - at.coins, 'Those are the coins of this table. What was the value before it?'], [end.coins - 1, 'Add every coin that went in, also when two or three went in together.']]),
            num('`plays`', end.plays, [[end.plays + refused, 'A play with no coin gives its answer at once. Does it reach the line that adds 1 to `plays`?'], [end.plays - at.plays, 'Go on from the value at noon.'], [end.plays - 1, 'Every play that found a coin counts, also one that slips.']]),
            num('`prizes`', end.prizes, [end.prizes ? [end.prizes - 1, 'Read your answers for the four plays. How many of them gave a prize?'] : null, won ? [at.prizes, 'One of the plays gave a prize. What does the class do to `prizes` then?'] : [end.prizes + 1, 'Nothing in the class puts a prize in. What was the value before the first row?']])
          ]]),
          part((k === 1 ? 'One more coin goes in, and one more play follows' : WORDS[k].charAt(0).toUpperCase() + WORDS[k].slice(1) + ' more coins go in, and ' + WORDS[k] + ' more plays follow'), [[
            num('plays that win a prize', wins, [
              firm.length !== wins ? [firm.length, 'That many of them grip firmly. What else does a win need?'] : null,
              [Math.floor(k / 3), '`plays` goes on from its value above. The count of three does not start again.'],
              [k, 'Each of these plays has a coin. Does the claw grip firmly on every one of them?'],
              [wins + 1, 'Number the new plays from the value of `plays` above. Which numbers can 3 divide?']
            ])
          ]], { why: 'The new plays that take a coin are numbers ' + (end.plays + 1) + ' to ' + later[later.length - 1].plays + '. ' + (firm.length
            ? (firm.length === 1 ? 'Number ' + firm[0].plays + ' grips' : 'Numbers ' + firm.map(function (s) { return s.plays; }).join(' and ') + ' grip') + ' firmly, and ' + (end.prizes === 0 ? 'no prize is' : many(end.prizes, 'prize is', 'prizes are')) + ' in the box before them.'
            : 'None of these numbers can be divided by 3, so no grip is firm.') })
        ]
      };
    }
  });

  // ---------- question 1: who asks ----------
  // A bank of ten lines, each at the place where it stands. Every question has one line that sets the attribute, one line or
  // more that Python stops at, and one or more that work. The line that sets it stands inside the class as often as outside
  var NAMES = { prizes: { get: 'get_prizes', getJ: 'getPrizes' }, coins: { get: 'get_coins', getJ: 'getCoins' } };
  function whoRows(a, v) { // id: [place, Python, Java, what Python does]
    var g = NAMES[a];
    return {
      outread: ['outside', 'print(claw2.__' + a + ')', 'System.out.println(claw2.' + a + ');', 'stops'],
      outset: ['outside', 'claw2.__' + a + ' = ' + v, 'claw2.' + a + ' = ' + v + ';', 'new'],
      outget: ['outside', 'print(claw2.' + g.get + '())', 'System.out.println(claw2.' + g.getJ + '());', 'works'],
      ownread: ['own', 'return self.__' + a, 'return ' + a + ';', 'works'],
      ownset: ['own', 'self.__' + a + ' = ' + v, a + ' = ' + v + ';', 'works'],
      otherread: ['other', 'return other.__' + a, 'return other.' + a + ';', 'works'],
      otherset: ['other', 'other.__' + a + ' = ' + v, 'other.' + a + ' = ' + v + ';', 'works'],
      classread: ['class', 'return claw.__' + a, 'return claw.' + a + ';', 'stops'],
      classset: ['class', 'claw.__' + a + ' = ' + v, 'claw.' + a + ' = ' + v + ';', 'new'],
      classget: ['class', 'return claw.' + g.get + '()', 'return claw.' + g.getJ + '();', 'works']
    };
  }
  var PLACES = {
    outside: 'a statement outside every class',
    own: 'a method of `Claw`, called on `claw2` itself',
    other: 'a method of `Claw`, called on `claw1` and given `claw2` as `other`',
    class: 'a method of another class, given `claw2` as `claw`'
  };
  var DOES = { works: 'it does what it says', stops: 'it stops the program', new: 'it makes a new attribute' };
  function whoField(l, id, row) {
    var inside = row[0] === 'own' || row[0] === 'other', reads = /read$/.test(id), sets = /set$/.test(id), wrong;
    var who = row[0] === 'class' ? 'Inside which class does this line stand, and whose attribute does it name?' : row[0] === 'outside' ? 'Who may use a private attribute?' : 'Inside which class does this line stand?';
    if (/get$/.test(id)) wrong = [['stops', 'This line calls a method. What is its sign in the class box?'], ['new', 'Does this line set anything?']];
    else if (inside) wrong = [['stops', row[0] === 'other' ? 'Is a private attribute there for one object, or for its class?' : who], ['new', sets ? who + ' Python makes the same longer name for it there.' : 'This line reads. Can a line that reads make an attribute?']];
    else if (reads) wrong = [['works', who], ['new', 'This line reads. Can a line that reads make an attribute?']];
    else wrong = [['works', who + ' Python keeps the real attribute under a longer name.'], ['stops', 'Python stops when it reads a name that is not there. This line sets one.']];
    return pick(l, [DOES.works, DOES.stops, DOES.new], DOES[row[3]], wrong.map(function (w) { return [DOES[w[0]], w[1]]; }));
  }
  kind('B3.1.5', {
    id: 'who', q: 1, land: 1, form: 'Predict', tag: 'who asks', keeps: 'the attribute and its class', of: 60,
    make: function (r) {
      var a = r.pick(['prizes', 'prizes', 'coins']), g = NAMES[a], held = r.int(2, 8), v, rows, ids;
      do { v = r.int(1, 12); } while (v === held);
      rows = whoRows(a, v);
      var inside = r.bool(0.6), set = r.pick(inside ? ['ownset', 'otherset'] : ['outset', 'classset']);
      var stop = r.pick(['outread', 'classread']), works = r.pick(['outget', 'classget', 'ownread', 'otherread', 'otherread']), rest = Object.keys(rows).filter(function (x) { return !/set$/.test(x) && x !== stop && x !== works; });
      ids = r.shuffle([set, stop, works, r.pick(rest)]);
      var letter = function (i) { return 'ABCD'.charAt(i); }, here = ids.map(function (id) { return rows[id]; });
      var refuses = here.filter(function (x) { return x[3] !== 'works'; }).length, stops = here.filter(function (x) { return x[3] === 'stops'; }).length, other = ids.some(function (id) { return /^other/.test(id); });
      var answer = inside ? letter(ids.indexOf(set)) : 'none', setLetter = letter(ids.indexOf(set));
      var fields = ids.map(function (id, i) { return whoField('line ' + letter(i), id, here[i]); });
      return {
        spec: { attr: a, holds: held, rows: here.map(function (x) { return x.slice(0, 3); }) },
        stem: [
          P('Two claw machines are made from the printed class. ' + (a === 'prizes' ? '`claw1` holds 2 prizes and `claw2` holds ' + held + '.' : 'No coin has gone into `claw1`, and ' + held + ' have gone into `claw2`.') + ' Here are four lines of code and the place where each one stands. Each line is tried on its own.'),
          CODE('claw', THE_CLASS),
          TABLE(['', 'where the line stands', 'the line'], here.map(function (x, i) { return ['**' + letter(i) + '**', PLACES[x[0]], twoLines(x[1], x[2])]; }), null, true)
        ],
        parts: [
          part('What each line does, in Python', [[fields[0], fields[1]], [fields[2], fields[3]]]),
          part('The line that changes what `claw2.' + g.get + '()` gives, in Python', [[
            pick('the line', ['A', 'B', 'C', 'D', 'none'], answer, ids.map(function (id, i) {
              return [letter(i), id === set ? 'The getter reads the real attribute. Is that the one that this line sets?' : /get$/.test(id) ? 'This line asks the getter. Does asking change anything?' : 'This line only reads. Look for a line with `=` in it.'];
            }).concat([['none', 'One line sets a value. Does it stand inside the class `Claw`, or outside?']]))
          ]], { why: inside
            ? 'Line ' + setLetter + ' stands inside the class `Claw`, so the name that it sets is the real attribute. `claw2.' + g.get + '()` then gives ' + v + '.'
            : 'Line ' + setLetter + ' stands outside the class `Claw`. Python makes a new attribute there, and the real one still holds ' + held + '.' }),
          part('How many of the four lines Java refuses to compile', [[
            num('lines', refuses, [
              [stops, 'Java refuses a line that reads a private attribute from outside its class. What does it do with one that sets it?'],
              other ? [refuses + 1, 'Private means the class, and not the object. Which lines stand inside `Claw`?'] : [refuses + 1, 'A line that calls a public method compiles, wherever it stands.'],
              [4, 'Which of these lines stand inside `Claw`, or call a public method?'],
              [0, 'Java checks who may use a name before the program runs.']
            ])
          ]], { why: 'Java refuses a line that names `' + a + '` outside the class `Claw`, whether it reads or sets. Python stops at such a line when it reads, and makes a new attribute when it sets.' })
        ]
      };
    }
  });

  // ---------- question 4: the gecko's line ----------
  // The gecko sets a count from outside. On the open class its line always lands, and it helps the gecko or harms it. On the
  // private class it makes a new attribute, unless the gecko has typed the longer name of the real one
  kind('B3.1.5', {
    id: 'gecko', q: 4, land: 2, form: 'Sabo', tag: 'the attributes', keeps: 'the gecko\'s program', bug: true, of: 60,
    make: function (r) {
      var what, prizes, coins, n, long, last, open, real, tries = 0, run = function (at, q) { return day(at, range(0, q).map(function () { return 0; })); }, q, gives = function (rows) { return rows.map(function (s) { return s.gives; }); };
      var apart = r.bool(0.9);
      do {
        what = r.pick(['plays', 'plays', 'coins']); long = r.bool(0.3); last = r.pick(['prizes', 'coins']);
        prizes = r.int(1, 4); coins = r.pick([0, 1, 1, 2]); q = what === 'coins' ? 3 : 2;
        n = what === 'coins' ? r.pick([0, 1, 2, 3, 3, 4]) : r.pick([1, 1, 2, 2, 3, 4, 5]);
        var at = { prizes: prizes, coins: coins, plays: 0 }, set = { prizes: prizes, coins: coins, plays: 0 };
        set[what] = n;
        open = run(set, q); real = run(long ? set : at, q);
      } while (++tries < 4000 && (n === at[what] || gives(open).every(function (g) { return g === 'no coin'; }) || (apart && K.sameList(gives(open), gives(run(at, q))))));
      var getter = last === 'prizes' ? ['get_prizes', 'getPrizes'] : ['get_coins', 'getCoins'], name = long ? '_Claw__' + what : '__' + what;
      var py = ['claw = Claw(' + prizes + ')'].concat(range(0, coins).map(function () { return 'claw.insert_coin()'; }), ['claw.' + name + ' = ' + n], range(0, q).map(function () { return 'print(claw.play())'; }), ['print(claw.' + getter[0] + '())']);
      var jv = ['Claw claw = new Claw(' + prizes + ');'].concat(range(0, coins).map(function () { return 'claw.insertCoin();'; }), ['claw.' + what + ' = ' + n + ';'], range(0, q).map(function () { return 'System.out.println(claw.play());'; }), ['System.out.println(claw.' + getter[1] + '());']);
      var line = coins + 2, openEnd = open[q - 1], realEnd = real[q - 1];
      function field(k, row, isOpen) {
        var seen = isOpen ? 'Line ' + line + ' reaches the real attribute of the open class. ' : long ? 'Line ' + line + ' names the real attribute. ' : 'Line ' + line + ' writes to `__' + what + '`. Under which name does the class keep its count? ', wrong = [];
        GIVES.forEach(function (g) {
          if (g === row.gives) return;
          var say;
          if (row.gives === 'no coin') say = 'What are `plays` and `coins` just before this play?';
          else if (g === 'no coin') say = 'Are `plays` and `coins` equal just before this play?';
          else if (row.firm && row.gives === 'slip') say = 'This grip is firm. What else does a prize need?';
          else say = 'Which number has this play, counted from the value of `plays`?';
          wrong.push([g, seen + say]);
        });
        return pick('play ' + k, GIVES, row.gives, wrong);
      }
      function told(end, other, isOpen) {
        var wrong = last === 'coins'
          ? [[other, isOpen ? 'Line ' + line + ' reaches the real attribute of the open class. Did it set the coins, or the plays?' : 'Does line ' + line + ' reach the real `coins`?'], [n, 'Line ' + line + ' sets `' + what + '`. What does this getter hand out?'], [Math.max(0, end - q), 'A play takes no coin away from `coins`.'], [end + 1, 'How many coins went in through `insert_coin()`, and did line ' + line + ' change that count?']]
          : [[other, isOpen ? 'Look at the plays above on the open class. Did one of them give a prize?' : 'Look at the plays of this part. Did one of them give a prize?'], [n, 'Line ' + line + ' sets `' + what + '`. What does this getter hand out?'], [end - 1, 'One prize leaves the box for each play that gives a prize. How many did?'], [end + 1, 'What does the class do to `prizes` when a play gives a prize?']];
        return num('`' + getter[0] + '()` gives', end, wrong.filter(function (w) { return w[0] >= 0; }));
      }
      var of = function (s) { return [s.coins, s.plays, s.prizes].join(', '); }, atStart = { prizes: prizes, coins: coins, plays: 0 }, setStart = { prizes: prizes, coins: coins, plays: 0 };
      setStart[what] = n;
      return {
        spec: { prizes: prizes, coins: coins, line: py[line - 1], open: 'claw.' + what + ' = ' + n, plays: q, last: last },
        stem: [
          P('The gecko is back, and it has added line ' + line + '. First it meets an open class, as in the earlier flats: `self.' + what + '` in Python, no `private` in Java. There its line is `claw.' + what + ' = ' + n + '`. Then it meets the printed class, with private attributes, and writes the line that you see here.'),
          CODE('claw', THE_CLASS),
          both(py, jv, 'The gecko\'s program for the private class', [line], [line])
        ],
        parts: [
          part('On the open class, what the screen shows', [open.map(function (s, i) { return field(i + 1, s, true); }), [told(openEnd[last], realEnd[last], true)]]),
          part('On the private class in Python, what the screen shows', [real.map(function (s, i) { return field(i + 1, s, false); }), [told(realEnd[last], openEnd[last], false)]]),
          part('On the private class in Python, how many attributes `claw` has at the end', [[
            num('attributes', long ? 3 : 4, [long ? [4, 'Does the object have an attribute of that name already?'] : [3, 'Line ' + line + ' ran without an error. Where did its value go?'], [long ? 2 : 5, 'Count what the constructor makes, and then ask what line ' + line + ' does.'], [1, 'Count what the constructor makes, and then ask what line ' + line + ' does.']])
          ]], {
            show: [TABLE(['', 'open class', 'private class, in Python'], [['`coins`, `plays`, `prizes` after line ' + line, of(setStart), of(long ? setStart : atStart)]].concat(open.map(function (s, i) { return ['play ' + (i + 1), s.gives, real[i].gives]; }), [['`' + getter[0] + '()`', String(openEnd[last]), String(realEnd[last])], ['attributes of `claw`', '3', long ? '3' : '4']]))],
            why: long ? 'The longer name is the real attribute, so line ' + line + ' reaches it from outside. Python\'s two underscores are an agreement, and not a lock. Java has no longer name to type: on the private class it refuses `claw.' + what + '`.'
              : 'On the private class, line ' + line + ' makes a new attribute named `__' + what + '`. The real count has the longer name `_Claw__' + what + '`, and no line outside has touched it. In Java the program does not compile: `' + what + ' has private access in Claw`.'
          })
        ]
      };
    }
  });

  // ---------- question 5: refill, with two tests ----------
  // The same method in four shapes, with a box that takes its last place or keeps it free. Every question has a call that stands
  // on the edge of the second test, and at least one call that is refused
  var REFILLS = [
    { py: function (m, tight) { return ['def refill(self, n):', '    if n >= 1 and self.__prizes + n ' + (tight ? '<' : '<=') + ' ' + m + ':', '        self.__prizes += n', '    return self.__prizes']; },
      jv: function (m, tight) { return ['public int refill(int n) {', '    if (n >= 1 && prizes + n ' + (tight ? '<' : '<=') + ' ' + m + ') {', '        prizes += n;', '    }', '    return prizes;', '}']; } },
    { py: function (m, tight) { return ['def refill(self, n):', '    if n < 1 or self.__prizes + n ' + (tight ? '>=' : '>') + ' ' + m + ':', '        return self.__prizes', '    self.__prizes += n', '    return self.__prizes']; },
      jv: function (m, tight) { return ['public int refill(int n) {', '    if (n < 1 || prizes + n ' + (tight ? '>=' : '>') + ' ' + m + ') {', '        return prizes;', '    }', '    prizes += n;', '    return prizes;', '}']; } },
    { py: function (m, tight) { return ['def refill(self, n):', '    if n < 1:', '        return self.__prizes', '    if self.__prizes + n ' + (tight ? '>=' : '>') + ' ' + m + ':', '        return self.__prizes', '    self.__prizes += n', '    return self.__prizes']; },
      jv: function (m, tight) { return ['public int refill(int n) {', '    if (n < 1) {', '        return prizes;', '    }', '    if (prizes + n ' + (tight ? '>=' : '>') + ' ' + m + ') {', '        return prizes;', '    }', '    prizes += n;', '    return prizes;', '}']; } },
    { py: function (m, tight) { return ['def refill(self, n):', '    room = ' + m + ' - self.__prizes', '    if n > 0 and n ' + (tight ? '<' : '<=') + ' room:', '        self.__prizes += n', '    return self.__prizes']; },
      jv: function (m, tight) { return ['public int refill(int n) {', '    int room = ' + m + ' - prizes;', '    if (n > 0 && n ' + (tight ? '<' : '<=') + ' room) {', '        prizes += n;', '    }', '    return prizes;', '}']; } }
  ];
  kind('B3.1.5', {
    id: 'refill', q: 5, land: 2, form: 'Zhng it', tag: 'a new method', keeps: 'every other method', of: 60,
    make: function (r) {
      var shape = r.int(0, 3), m = r.pick([8, 9, 10, 12, 15, 20]), tight = r.bool(0.4), top = tight ? m - 1 : m, start, calls, now, after, edge, done, tries = 0;
      do {
        start = r.int(0, Math.min(6, m - 5)); calls = []; after = []; now = start; done = []; edge = -1;
        var plan = r.shuffle(['small', 'edge', r.pick(['none', 'minus']), r.pick(['small', 'big', 'none'])]);
        plan.forEach(function (what, i) {
          var n = what === 'small' ? r.int(1, 3) : what === 'none' ? 0 : what === 'minus' ? -r.int(1, 4) : what === 'big' ? m - now + r.int(1, 3) : m - now;
          if (what === 'edge') edge = i;
          var ok = n >= 1 && now + n <= top;
          if (ok) now += n;
          calls.push(n); done.push(ok); after.push(now);
        });
      } while (++tries < 4000 && (calls[edge] < 2 || (!tight && edge < 2) || calls.some(function (n, i) { return calls.indexOf(n) !== i; }) || done.every(function (x) { return !x; })));
      var refused = done.filter(function (x) { return !x; }).length, minus = function (n) { return n < 0 ? '\u2212' + (-n) : String(n); };
      var there, test = tight ? 'fewer than ' + m : 'at most ' + m;
      do { there = r.int(1, top - 2); } while (there === now);
      var fields = calls.map(function (n, i) {
        var was = i ? after[i - 1] : start, right = after[i];
        return num('`refill(' + minus(n) + ')` gives', right, [
          done[i] ? [was, 'Put the two numbers into both tests. Does one of them stop this call?'] : [was + n, n < 1 ? 'Read the first test with this number.' : 'Put the two numbers into the second test. Does the call pass?'],
          [n, 'The method gives back the number of prizes then in the box.'],
          [m, 'Put the two numbers into the second test. What is in the box after this call?'],
          [0, 'The method gives back a number in every case, also when nothing changes.']
        ].filter(function (w) { return w[0] >= 0; }));
      });
      return {
        spec: { start: start, lines: REFILLS[shape].py(m, tight), calls: calls, there: there },
        stem: [
          P('Another technician has written `refill` for a claw machine of another size. The machine holds ' + many(start, 'prize', 'prizes') + ' when the four calls below begin.'),
          both(REFILLS[shape].py(m, tight), REFILLS[shape].jv(m, tight), 'The new method, inside the class `Claw`')
        ],
        parts: [
          part('What the four calls give back, one after the other', [[fields[0], fields[1]], [fields[2], fields[3]]], { show: [TABLE(['the call', 'passes both tests', '`prizes` after it'], calls.map(function (n, i) { return ['`refill(' + minus(n) + ')`', done[i] ? 'yes' : 'no', String(after[i])]; }))] }),
          part('How many of the four calls change nothing', [[
            num('calls', refused, [[refused - 1, 'Compare the number before each call with the number after it.'], [refused + 1, 'Compare the number before each call with the number after it.'], [0, 'A call that fails a test leaves `prizes` as it was. Is there none?']].filter(function (w) { return w[0] >= 0; }))
          ]]),
          part('The same method runs on a machine that holds ' + many(there, 'prize', 'prizes') + '. What is the largest number that one call adds there?', [[
            num('the number', top - there, [tight ? [m - there, 'Put this number into the second test. Does the call pass?'] : [m - there - 1, 'Put the next larger number into the second test. Does it pass as well?'],
              [m - there + 1, 'Put this number into the second test. Does the call pass?'], [m, 'The machine is not empty. How many prizes are in it already?'], [there, 'That is the number in the box. How many more may go in?']])
          ]], { why: 'With this method a box may hold ' + test + ' prizes, and ' + there + (there === 1 ? ' is' : ' are') + ' in it. So ' + (top - there) + ' more may go in.' })
        ]
      };
    }
  });

  // ---------- question 7: another inside ----------
  // Three other insides for the same machine: a list of names, the prizes given away, the coins that no play has used. A player's
  // program sees no difference. The question asks what it sees, what the new inside holds, and what a change may touch
  function inside(id) { // the whole class with its new lines marked
    var py = CLAW.py.slice(), jv = CLAW.jv.slice(), mark = [], jmark = [];
    function put(lines, marks, old, fresh) { // the one line "old" gives way to the lines "fresh"
      var i = lines.indexOf(old);
      if (i < 0 || lines.indexOf(old, i + 1) >= 0) throw new Error('not one line: ' + old);
      for (var k = 0; k < marks.length; k++) if (marks[k] > i + 1) marks[k] += fresh.length - 1;
      lines.splice.apply(lines, [i, 1].concat(fresh));
      fresh.forEach(function (x, j) { marks.push(i + 1 + j); });
    }
    var P1 = function (old, fresh) { put(py, mark, old, fresh); }, J1 = function (old, fresh) { put(jv, jmark, old, fresh); };
    if (id === 'list') {
      P1('        self.__prizes = prizes', ['        self.__box = ["bear"] * prizes']);
      P1('        if firm and self.__prizes > 0:', ['        if firm and len(self.__box) > 0:']);
      P1('            self.__prizes -= 1', ['            self.__box.pop()']);
      P1('        return self.__prizes', ['        return len(self.__box)']);
      J1('    private int prizes;', ['    private ArrayList<String> box = new ArrayList<>();']);
      J1('        this.prizes = prizes;', ['        for (int i = 0; i < prizes; i++) {', '            box.add("bear");', '        }']);
      J1('        if (firm && prizes > 0) {', ['        if (firm && box.size() > 0) {']);
      J1('            prizes--;', ['            box.remove(box.size() - 1);']);
      J1('        return prizes;', ['        return box.size();']);
    } else if (id === 'given') {
      P1('        self.__prizes = prizes', ['        self.__bought = prizes', '        self.__given = 0']);
      P1('        if firm and self.__prizes > 0:', ['        if firm and self.__given < self.__bought:']);
      P1('            self.__prizes -= 1', ['            self.__given += 1']);
      P1('        return self.__prizes', ['        return self.__bought - self.__given']);
      J1('    private int prizes;', ['    private int bought;', '    private int given = 0;']);
      J1('        this.prizes = prizes;', ['        bought = prizes;']);
      J1('        if (firm && prizes > 0) {', ['        if (firm && given < bought) {']);
      J1('            prizes--;', ['            given++;']);
      J1('        return prizes;', ['        return bought - given;']);
    } else {
      P1('        self.__coins = 0', ['        self.__unused = 0']);
      P1('        self.__coins += 1', ['        self.__unused += 1']);
      P1('        if self.__plays == self.__coins:', ['        if self.__unused == 0:']);
      P1('        self.__plays += 1', ['        self.__unused -= 1', '        self.__plays += 1']);
      P1('        return self.__coins', ['        return self.__plays + self.__unused']);
      J1('    private int coins = 0;', ['    private int unused = 0;']);
      J1('        coins++;', ['        unused++;']);
      J1('        if (plays == coins) {', ['        if (unused == 0) {']);
      J1('        plays++;', ['        unused--;', '        plays++;']);
      J1('        return coins;', ['        return plays + unused;']);
    }
    var unmoved = function (marks, lines, old) { return marks.filter(function (n) { return old.indexOf(lines[n - 1]) < 0; }).sort(function (a, b) { return a - b; }); };   // a line that only moved down is not new
    return both(py, jv, 'The class with its new inside. The marked lines are new' + (id === 'list' ? '. Java also needs `import java.util.ArrayList;` above the class' : ''), unmoved(mark, py, CLAW.py), unmoved(jmark, jv, CLAW.jv));
  }
  // what a change may touch: each with the hint for the other answer
  var STAYS = ['the name of the method `get_prizes`', 'what goes in the brackets of `Claw(...)`', 'that `get_prizes()` gives back a whole number', 'the words that `play()` can give back', 'that `insert_coin()` has nothing in its brackets'];
  var FREE = ['the name of a private attribute', 'how many private attributes there are', 'how `play` finds out that no coin is left', 'the type of a private attribute', 'how the getter works out its number'];
  // the two ideas, in sentences about this machine
  var IDEAS = [
    ['The coins and the method that counts them stand in one class.', 'encapsulation'],
    ['A line outside adds a coin through `insert_coin()`, and in no other way.', 'encapsulation'],
    ['The data is private, and public methods are the way to it.', 'encapsulation'],
    ['The number of prizes and the methods that use it are kept together.', 'encapsulation'],
    ['The same player\'s program runs on both insides, and not one line of it changes.', 'information hiding'],
    ['Code outside cannot tell which of the two insides is in the machine.', 'information hiding'],
    ['The technician may swap the inside tonight, and no other program needs a change.', 'information hiding'],
    ['How the prizes are kept is a decision that no code outside depends on.', 'information hiding']
  ];
  kind('B3.1.5', {
    id: 'inside', q: 7, land: 2, form: 'Compare', tag: 'the inside', keeps: 'every public method', of: 60,
    make: function (r, no) {
      var id = ['list', 'given', 'unused'][no % 3], prizes, coins, q, end, rows, tries = 0;
      do {
        prizes = r.int(1, 6); coins = r.int(2, 11); q = r.int(2, 10);
        rows = day({ prizes: prizes, coins: coins, plays: 0 }, range(0, q).map(function () { return 0; }));
        end = rows[q - 1];
      } while (++tries < 4000 && ((id !== 'unused' && end.prizes === prizes) || (id === 'unused' && (q === coins || (q > coins && r.bool(0.6)))) || (id === 'given' && end.prizes === prizes - end.prizes)));
      var won = prizes - end.prizes, unused = end.coins - end.plays, refused = q - end.plays;
      var three = r.shuffle(r.bool() ? r.sample(STAYS, 2).concat(r.sample(FREE, 1)) : r.sample(STAYS, 1).concat(r.sample(FREE, 2))), idea = r.pick(IDEAS);
      var held = id === 'list' ? [
        num('names in `box`', end.prizes, [[prizes, 'The constructor puts that many in. How many has `pop` taken out?'], [won, 'That many names left the list. How many are still in it?'], [end.prizes - 1, 'One name leaves for each play that gives a prize. Count those plays again.']].filter(function (w) { return w[0] >= 0; })),
        num('`plays`', end.plays, [[q, 'A play with no coin gives its answer at once. Does it count?'], [end.coins, 'Those are the coins. How many plays have used one?'], [end.plays - 1, 'Every play that finds a coin counts.']])
      ] : id === 'given' ? [
        num('`bought`', prizes, [[end.prizes, 'Does any method change `bought`?'], [won, 'That is how many prizes left the box. Which attribute counts those?'], [0, 'What does the constructor put into `bought`?']]),
        num('`given`', won, [[end.prizes, 'Those are still in the box. Read what `play` does to `given`.'], [won + 1, 'Only a play that gives a prize adds 1 to `given`. Count those plays again.'], [end.plays, 'Does every play add 1 to `given`?']])
      ] : [
        num('`unused`', unused, [[end.coins, 'Each play with a coin takes 1 away from `unused`.'], [end.plays, 'That many coins have been used. How many are still waiting for a play?'], [unused + 1, 'Count the coins that went in and the plays that used one.']]),
        num('`plays`', end.plays, [[q, 'A play with no coin gives its answer at once. Does it count?'], [end.coins, 'Those are the coins. How many plays have used one?'], [end.plays - 1, 'Every play that finds a coin counts.']])
      ];
      var out = [
        num('`get_prizes()` gives', end.prizes, [[prizes, 'How many of the plays gave a prize?'], [won, 'That many prizes are gone. How many are left?'], [prizes - Math.floor(q / 3), 'Only a play with a coin counts, and a prize must be left.']]),
        num('`get_coins()` gives', end.coins, [[unused, 'The getter tells how many coins have gone in, used or not.'], [end.coins - 1, 'Does a play take a coin away from what `get_coins()` tells?'], [0, 'Coins have gone in. Does any method make this number smaller?']])
      ];
      var sides = ['had to stay the same', 'was free to change'];
      return {
        spec: { inside: inside(id).lines, prizes: prizes, coins: coins, plays: q, three: three, idea: idea[0] },
        stem: [
          P('The technician has changed the inside of the class `Claw`. Every public method keeps its first line and what it gives back.'),
          inside(id),
          P('A player\'s program runs on a machine made with `Claw(' + prizes + ')`: first ' + (q > 6 ? coins + ' coins go in' : coinsIn(coins)) + ', and then ' + (coins > 6 ? q : WORDS[q] || q) + ' plays follow.')
        ],
        parts: [
          part('What the player\'s program sees at the end, with the old inside or with the new one', [out]),
          part('What the new inside holds at the end', [held], { why: (refused ? many(refused, 'play finds', 'plays find') + ' no coin, and ' + end.plays + ' take one. ' : 'Every play finds a coin. ') + (won === 0 ? 'No play gives a prize. ' : (won === 1 ? 'One play gives a prize: number ' : WORDS[won].charAt(0).toUpperCase() + WORDS[won].slice(1) + ' plays give a prize: numbers ') + rows.filter(function (s) { return s.gives === 'prize'; }).map(function (s) { return s.plays; }).join(won === 2 ? ' and ' : ', ') + '. ')
            + (id === 'list' ? 'Each prize is one name less in `box`, and the getter gives the length of the list.' : id === 'given' ? 'The getter gives `bought` \u2212 `given`: ' + prizes + ' \u2212 ' + won + ' = ' + end.prizes + '.' : 'The getter gives `plays` + `unused`: ' + end.plays + ' + ' + unused + ' = ' + end.coins + '.') }),
          part('So that no program outside needs a change, each of these', [three.map(function (x) {
            var stay = STAYS.indexOf(x) >= 0;
            return pick(x, sides, sides[stay ? 0 : 1], [[sides[stay ? 1 : 0], stay ? 'Think of the player\'s program. Does one of its lines use this?' : 'Think of the player\'s program. Can any of its lines see this?']]);
          })]),
          part('"' + idea[0] + '"', [[
            pick('the idea', ['encapsulation', 'information hiding'], idea[1], [['encapsulation', 'Is this about the way to the data, or about an inside that may change unseen?'], ['information hiding', 'Is this about the way to the data, or about an inside that may change unseen?']])
          ]])
        ]
      };
    }
  });

  // ---------- question 9: from results to the inside ----------
  // Another day of the phone. The right code is the first one tried, the second, the third, or none of them, and the child's
  // last question comes out whole, in part or as 0
  kind('B3.1.5', {
    id: 'results', q: 9, land: 3, form: 'Gostan', tag: 'the direction', keeps: 'public methods only', of: 60,
    make: function (r, no) {
      var tries = 0, limit, log, codes, right, limits, used, now, ask, rest, first, last = ['part', 'whole', 'part', 'nothing'][(no - 1) % 4];
      do {
        limit = 5 * r.int(8, 24); used = 0; log = [];
        while (log.length < 5) {
          ask = 5 * r.int(2, 9);
          var gives = Math.min(ask, limit - used);
          used += gives;
          log.push({ call: 'use', m: ask, gives: gives });
          if (gives === 0) break;
        }
        first = log.length;
        codes = r.sample([1357, 2468, 9876, 1122, 7007, 3210, 8642, 5566, 1010, 4680], no % 3 === 2 ? 3 : 2);
        right = last === 'nothing' ? -1 : r.int(0, codes.length - 1);
        now = limit; limits = [];
        codes.forEach(function (c, i) {
          var top = limit + 5 * r.int(3, 14);
          limits.push(top);
          log.push({ call: 'set', code: c, m: top, gives: null });
          if (i === right) now = top;
          ask = 5 * r.int(2, 9);
          var g = Math.min(ask, now - used);
          used += g;
          log.push({ call: 'use', m: ask, gives: g });
        });
        ask = 5 * r.int(2, 9); rest = now - used;
      } while (++tries < 4000 && (log[first - 1].gives !== 0 || first < 3 || log.length > 9 || limits.some(function (x, i) { return limits.indexOf(x) !== i; }) || log.some(function (x) { return x.m === limit; }) || (right >= 0 && (log[first + 2 * right + 1].gives === 0 || now - used > 40 || (last === 'whole' ? rest <= ask : rest >= ask || rest === 0)))));
      var steps = log.map(function (x, i) { return [String(i + 1), x.call === 'use' ? '`use(' + x.m + ')`' : '`set_limit(' + x.code + ', ' + x.m + ')`', x.gives === null ? '\u2212' : String(x.gives)]; });
      var early = log.slice(0, first), asked = K.sum(early.map(function (x) { return x.m; })), part1 = null;
      early.forEach(function (x, i) { if (part1 === null && x.gives < x.m) part1 = i; });
      var goes = Math.min(ask, rest), all = log.filter(function (x) { return x.call === 'use'; }), none = 'none', shows = first + 2 * right + 2;
      return {
        spec: { log: log.map(function (x) { return x.call === 'use' ? ['use', x.m, x.gives] : ['set', x.code, x.m]; }), ask: ask },
        stem: [
          P('`ScreenTime` limits a child\'s phone. Its attributes `limit`, `used` and `code` are private, with no getter. `use(minutes)` gives back the minutes that it allows: all of them, or what is left of the day\'s limit. `set_limit(code, limit)` works only with the parent\'s code. (Java writes `setLimit`.) Here is the log of another day.'),
          TABLE(['step', 'the call', 'it gives'], steps)
        ],
        parts: [
          part('The limit in the morning', [[
            num('minutes', limit, [
              [K.sum(early.slice(0, part1 + 1).map(function (x) { return x.m; })), 'Step ' + (part1 + 1) + ' asked for ' + log[part1].m + ' minutes. How many did it give?'],
              log[part1].gives ? [limit - log[part1].gives, 'Step ' + (part1 + 1) + ' gave some minutes too. Add them.'] : null,
              [asked, 'Add what the calls gave, and not what they asked for.'],
              right >= 0 ? [limits[right], 'That limit came with a call of `set_limit`. What was it before that?'] : [limits[0], 'That number stands in a call of `set_limit`. What was the limit before it?'],
              [log[0].gives, 'The next step gave minutes as well. Go on until a step gives 0.']
            ])
          ]], { why: 'Steps 1 ' + (first === 3 ? 'and' : 'to') + ' ' + (first - 1) + ' give ' + early.slice(0, -2).map(function (x) { return x.gives; }).join(', ') + ' and ' + log[first - 2].gives + ' minutes, and step ' + first + ' gives 0. So the limit was ' + limit + '.' }),
          part('Which of the codes tried is the parent\'s code? Choose "none" if the log does not show it.', [[
            pick('the code', codes.map(String).concat([none]), right >= 0 ? String(codes[right]) : none, codes.map(function (c, i) {
              return i === right ? null : [String(c), right >= 0 && i > right ? 'An earlier step gave minutes again after a 0. Which call stands just before that step?' : 'Look at the step after the call with that code. Does it show a new limit?'];
            }).concat([right >= 0 ? [none, 'After a 0, does a later step give minutes again? Which call stands just before it?'] : null]))
          ]], { why: right >= 0
            ? 'Step ' + shows + ' gives ' + log[shows - 1].gives + ' after a 0, so the call just before it has changed the limit. That call has the code ' + codes[right] + '.'
            : 'Every step after a call of `set_limit` still gives 0. No call has changed the limit, so the log does not show the code.' }),
          part('The private attributes after the last step', [[
            num('`limit`', now, [right >= 0 ? [limit, 'One of the calls had the right code. What did it set?'] : null].concat(limits.map(function (x, i) { return i === right ? null : [x, 'What does `set_limit` do when the code is wrong?']; }), [[rest, 'That is what is left of the day. What is the whole limit?']])),
            num('`used`', used, [[K.sum(all.map(function (x) { return x.m; })), 'That is what the child asked for. Add what each call gave.'], right >= 0 ? [limit, 'That was `used` before the limit changed. Later steps gave minutes too.'] : null, [log[log.length - 1].gives, 'That is the last step alone. `used` counts the whole day.'], [now, 'Is the whole limit used up? Add what each call gave.']])
          ]]),
          part('The child then calls `use(' + ask + ')`', [[
            num('the call gives', goes, [[ask, 'How many minutes are left: `limit` \u2212 `used`?'], [rest, 'The method never gives more than it is asked for.'], [0, 'How many minutes are left: `limit` \u2212 `used`?'], [now, 'That is the whole limit of the day. How much of it is used?']])
          ]], { why: now + ' \u2212 ' + used + ' = ' + rest + ' minutes are left, and the call asks for ' + ask + '.' })
        ]
      };
    }
  });

  // ---------- question 6: one member in three forms ----------
  // Three machines of the row with attributes of their own. A row of the table says one thing in words, in the class box and in
  // code, and one of the forms is the gap: the line of the attribute, the getter's first line, or the line inside the getter
  var MEMBERS = { // class: [Python name, type, first value or null when the constructor is given it, in words, the question to the getter]
    Chair: [['label', 'String', null, 'The constructor takes `label` and keeps it inside.', 'Anybody may ask for the label.'], ['minutes_left', 'int', '0', 'The minutes left stay inside.\nThey start at 0.', 'Anybody may ask how many minutes are left.'],
      ['sessions', 'int', '0', 'The count of sessions stays inside.\nIt starts at 0.', 'Anybody may ask how many sessions there were.'], ['clean', 'boolean', 'true', 'Only the class knows whether the chair is clean.\nThe value starts as true.', 'Anybody may ask whether the chair is clean.']],
    Ride: [['tune', 'String', null, 'The constructor takes `tune` and keeps it inside.', 'Anybody may ask which tune the ride plays.'], ['seconds', 'int', null, 'The constructor takes `seconds` and keeps it inside.', 'Anybody may ask how many seconds a trip lasts.'],
      ['trips', 'int', '0', 'The count of trips stays inside.\nIt starts at 0.', 'Anybody may ask how many trips there were.'], ['in_repair', 'boolean', 'false', 'Only the class knows whether the ride is in repair.\nThe value starts as false.', 'Anybody may ask whether the ride is in repair.']],
    Weigher: [['place', 'String', null, 'The constructor takes `place` and keeps it inside.', 'Anybody may ask where the machine stands.'], ['paper', 'int', null, 'The constructor takes `paper` and keeps it inside.', 'Anybody may ask how much paper there is.'],
      ['tickets', 'int', '0', 'The count of tickets stays inside.\nIt starts at 0.', 'Anybody may ask how many tickets were printed.'], ['switched_on', 'boolean', 'true', 'Only the class knows whether the machine is switched on.\nThe value starts as true.', 'Anybody may ask whether the machine is switched on.']]
  };
  function forms(m) { // every form of one member
    var py = m[0], jv = py.replace(/_(\w)/g, function (x, c) { return c.toUpperCase(); }), big = jv.charAt(0).toUpperCase() + jv.slice(1), bool = m[1] === 'boolean', v = m[2];
    var get = (bool ? 'is_' : 'get_') + py, getJ = (bool ? 'is' : 'get') + big, value = v === null ? py : v === 'true' ? 'True' : v === 'false' ? 'False' : v;
    return { py: py, jv: jv, type: m[1], hint: { int: 'int', String: 'str', boolean: 'bool' }[m[1]], get: get, getJ: getJ, value: value,
      attrPy: 'self.__' + py + ' = ' + value, attrJv: 'private ' + m[1] + ' ' + jv + (v === null ? '' : ' = ' + v) + ';', attrBox: '- ' + jv + ' : ' + m[1],
      headPy: 'def ' + get + '(self):', headJv: 'public ' + m[1] + ' ' + getJ + '() {', headBox: '+ ' + getJ + '() : ' + m[1],
      backPy: 'return self.__' + py, backJv: 'return ' + jv + ';' };
  }
  var NEARLY = 'Nearly. Copy the name as the class box prints it, or write it with an underscore between two words.';
  function typedLine(l, sets, wrong, shown) { var f = K.typedLine(l, sets, wrong, shown); f.w = 'line'; return f; }   // one width for every line of a class box
  function gapField(l, gap, m) {
    var f = forms(m), alone = function (b) { b.alone = true; b.w = 'wide'; return b; }, two = function (a, b) { return 'Python: ' + a + ' \u00b7 Java: ' + b; }, other = f.type === 'int' ? 'String' : 'int', wrong;
    if (gap === 'attr') {
      var right = [f.attrPy, 'self.__' + f.py + ': ' + f.hint + ' = ' + f.value, f.attrJv, f.attrJv.slice(0, -1)];
      if (/^(0|false)$/.test(m[2])) right.push('private ' + f.type + ' ' + f.jv + ';', 'private ' + f.type + ' ' + f.jv);   // Java starts it at 0 or false by itself
      if (f.py !== f.jv) right.push('self.__' + f.jv + ' = ' + (m[2] === null ? f.jv : f.value), 'self.__' + f.jv + ': ' + f.hint + ' = ' + (m[2] === null ? f.jv : f.value));   // the name as the box prints it
      wrong = [
        ['self.' + f.py + ' = ' + f.value, 'That attribute is open to every line outside. How does Python mark a name as private?'],
        ['self._' + f.py + ' = ' + f.value, 'One underscore is only a hint to readers. Which mark makes Python keep the attribute under a longer name?'],
        ['__' + f.py + ' = ' + f.value, 'Without `self.` in front, the value is not kept in the object.'],
        ['self.__' + f.py, 'The line also gives the attribute its first value.'],
        m[2] === null ? ['self.__' + f.py + ' = ' + (f.type === 'int' ? '0' : '""'), 'The value comes in through the constructor. What is its name there?'] : ['self.__' + f.py + ' = ' + f.py, 'This value does not come in through the constructor. Every machine starts with the same one: which?'],
        [f.type + ' ' + f.jv + ';', 'Without a keyword in front, other classes can still reach it. Which keyword keeps it inside the class?'],
        ['public ' + f.attrJv.slice(8), 'That keyword opens the attribute to every class. Which keyword stands for the minus sign of the class box?'],
        ['private ' + f.jv + ';', 'Java needs the type between the keyword and the name.'],
        ['private ' + other + ' ' + f.jv + ';', 'Read the type in the class box again.'],
        ['private ' + f.type + ' ' + f.py + ';', f.py === f.jv ? null : 'Java writes a name of two words without an underscore, as the class box does.'],
        ['this.' + f.jv + ' = ' + f.jv + ';', 'That line gives the first value. Which line of the Java class says that the attribute is private?'],
        [f.attrBox, 'That is the line of the class box. This gap takes the line of your language.']
      ];
      if (f.py !== f.jv) wrong.push(['self.' + f.jv + ' = ' + f.value, 'That attribute is open to every line outside. How does Python mark a name as private?'], ['self.__' + f.jv.toLowerCase() + ' = ' + f.value, NEARLY]);
      if (m[2] === null) wrong.push(['private final ' + f.attrJv.slice(8), '`final` says more than the owner asked for. Leave it out.']);
      if (f.type === 'boolean') wrong.push(['self.__' + f.py + ' = ' + m[2], 'Python writes its two truth values with a capital letter.'], ['private boolean ' + f.jv + ' = ' + f.value + ';', 'Java writes its two truth values in small letters.']);
      if (m[2] === 'true') wrong.push(['private boolean ' + f.jv + ';', 'A `boolean` attribute starts as `false` by itself. Which value does the owner want?']);
      return alone(typedCode(l, right, wrong.filter(function (w) { return w[1]; }), two(f.attrPy, f.attrJv)));
    }
    if (gap === 'head') return alone(typedCode(l, [f.headPy, f.headPy.slice(0, -1) + ' -> ' + f.hint + ':', 'def ' + f.getJ + '(self):', 'def ' + f.getJ + '(self) -> ' + f.hint + ':', f.headJv, f.headJv.slice(0, -2), f.headJv + '}'], [
      ['def ' + f.get + '():', 'In Python every method has `self` in its brackets.'], ['def ' + f.getJ + '():', 'In Python every method has `self` in its brackets.'],
      ['def ' + f.getJ.toLowerCase() + '(self):', NEARLY], [f.get + '(self):', 'Which word starts a method in Python?'],
      ['def ' + f.py + '(self):', 'That is the name of the attribute without its underscores. The class box gives the method another name.'],
      ['public ' + f.getJ + '() {', 'A method that hands a value back says its type. Where does Java write it?'], ['public void ' + f.getJ + '() {', '`void` says that nothing comes back. Read the type after the colon in the class box.'],
      ['private ' + f.headJv.slice(7), 'Anybody may ask. Which keyword stands for the plus sign of the class box?'], [f.headJv.slice(7), 'Anybody may ask. Which keyword stands for the plus sign of the class box?'],
      ['public ' + other + ' ' + f.getJ + '() {', 'Read the type after the colon in the class box.'], [f.headBox, 'That is the line of the class box. This gap takes the line of your language.']
    ], two(f.headPy, f.headJv)));
    if (gap === 'back') return alone(typedCode(l, [f.backPy, 'return self.__' + f.jv, f.backJv, 'return this.' + f.jv + ';'], [
      ['return self.' + f.py, 'Under which name does the class keep this attribute? Count the underscores.'], ['return self._' + f.py, 'Count the underscores of a private attribute.'],
      ['return __' + f.py, 'The attribute belongs to the object, so `self.` stands in front of it.'], ['return ' + f.py, 'In Python the attribute belongs to the object: what stands in front of its name?' + (f.py === f.jv ? ' In Java the line ends with a semicolon.' : '')],
      f.py === f.jv ? null : ['return ' + f.jv, 'In Java the line ends with a semicolon.'], f.py === f.jv ? null : ['return self.__' + f.jv.toLowerCase(), NEARLY],
      ['self.__' + f.py, 'That names the value. Which word hands it back?'], ['print(self.__' + f.py + ')', 'Printing shows the value on the screen. A getter hands it back to the line that called it.'],
      ['return self.__' + f.py + '()', 'Brackets call a method. This is an attribute.'], ['System.out.println(' + f.jv + ');', 'Printing shows the value on the screen. A getter hands it back to the line that called it.']
    ], two(f.backPy, f.backJv)));
    if (gap === 'attrbox') return typedLine(l, [f.attrBox].concat(m[2] === null ? [] : [f.attrBox + ' = ' + m[2]]), [
      ['+ ' + f.attrBox.slice(2), 'That sign opens the attribute to every line outside. Which sign keeps it inside the class?'], [f.attrBox.slice(2), 'A line of a class box starts with its sign. Which sign keeps a member inside the class?'],
      ['# ' + f.attrBox.slice(2), 'That sign lets child classes in. Which sign keeps a member to its own class?'], ['- ' + f.jv, 'An attribute shows its type after a colon.'],
      ['- ' + f.type + ' ' + f.jv, 'That is Java\'s order. A class box writes the name first, then a colon and the type.'], ['- __' + f.py + ' : ' + f.type, 'The two underscores are how Python writes private. A class box has a sign for that, and keeps the plain name.'],
      f.py === f.jv ? null : ['- ' + f.py + ' : ' + f.type, 'Class boxes spell names as Java does: no underscore, and a capital letter inside the name.'], ['- ' + f.jv + '() : ' + f.type, 'Brackets make it a method. This is an attribute.'],
      ['- ' + f.jv + ' : ' + other, 'Read the type in the Java line again.'], ['- ' + f.jv + ' : ' + (f.hint === 'int' ? 'integer' : f.hint), 'Class boxes spell types as Java does.'],
      [f.attrJv, 'That is the line of Java. This gap takes the line of the class box.']
    ], f.attrBox);
    return typedLine(l, [f.headBox], [
      ['- ' + f.headBox.slice(2), 'That sign keeps the method inside the class. Anybody may ask: which sign says so?'], [f.headBox.slice(2), 'A line of a class box starts with its sign. Anybody may call this method: which sign says so?'],
      ['+ ' + f.getJ + ' : ' + f.type, 'A method needs its brackets, even when nothing goes in.'], ['+ ' + f.getJ + '()', 'A method that hands a value back shows the type of that value after a colon.'],
      ['+ ' + f.getJ + '() : void', '`void` says that nothing comes back. What type is the value that comes back?'], ['+ ' + f.get + '() : ' + f.type, 'Class boxes spell names as Java does: no underscore, and a capital letter inside the name.'],
      ['+ ' + f.getJ + '(self) : ' + f.type, 'A class box leaves `self` out: its brackets show only what a caller hands in.'], ['+ ' + f.type + ' ' + f.getJ + '()', 'That is Java\'s order. A class box writes the type last, after a colon.'],
      ['+ ' + f.jv + ' : ' + f.type, 'That opens the attribute itself to every line outside. The owner wants a method that hands the value out.'], ['- ' + f.jv + ' : ' + f.type, 'That is the attribute, and it stays private. Which public method hands its value out?'],
      f.hint === 'int' ? ['+ ' + f.getJ + '() : integer', 'Class boxes spell types as Java does.'] : ['+ ' + f.getJ + '() : ' + f.hint, 'Class boxes spell types as Java does.'], [f.headJv, 'That is the line of Java. This gap takes the line of the class box.']
    ], f.headBox);
  }
  kind('B3.1.5', {
    id: 'typed', q: 6, land: 2, form: 'Translate', tag: 'the form', keeps: 'the member that is meant', of: 60,
    make: function (r) {
      var cls = r.pick(['Chair', 'Ride', 'Weigher']), three = r.sample(MEMBERS[cls], 3), gaps = r.shuffle([r.pick(['attr', 'attr', 'back']), r.pick(['attrbox', 'headbox']), 'free']);
      gaps = gaps.map(function (g) { return g === 'free' ? r.pick(['head', gaps.indexOf('attrbox') >= 0 ? 'headbox' : 'attrbox']) : g; });
      var rows = gaps.map(function (g, i) {
        var m = three[i], f = forms(m), gap = '**gap ' + (i + 1) + '**', code = function (x) { return '`' + x + '`'; };
        if (g === 'attr') return [m[3], code(f.attrBox), gap];
        if (g === 'attrbox') return [m[3], gap, twoLines(f.attrPy, f.attrJv)];
        if (g === 'head') return [m[4], code(f.headBox), gap];
        if (g === 'headbox') return [m[4], gap, twoLines(f.headPy, f.headJv)];
        return [m[4] + '\nThe gap is the one line inside that method.', code(f.attrBox) + '\n' + code(f.headBox), gap];
      });
      var inBox = function (g) { return /box$/.test(g); }, boxed = gaps.filter(inBox), zero = three.filter(function (m, i) { return gaps[i] === 'attr' && /^(0|false)$/.test(m[2]); })[0];
      function gapsOf(box) { return gaps.map(function (g, i) { return inBox(g) === box ? [gapField('gap ' + (i + 1), g, three[i])] : null; }).filter(Boolean); }
      return {
        spec: { cls: cls, members: three.map(function (m) { return m.slice(0, 3); }), gaps: gaps },
        stem: [
          P('The owner of the machines writes down what the class `' + cls + '` must keep inside and what it may tell. Each row says one thing in three ways: in words, in the class box and in code. One line is missing in each row.'),
          TABLE(['what the owner wants', 'in the class box', 'in code'], rows, null, true)
        ],
        parts: [
          part('The missing ' + (boxed.length === 2 ? 'line' : 'lines') + ' of code, in your language', gapsOf(false), zero ? { why: 'In Java, `private ' + zero[1] + ' ' + forms(zero).jv + ';` is as good: ' + (zero[1] === 'int' ? 'an `int` attribute starts at 0' : 'a `boolean` attribute starts as `false`') + ' when the line gives no value.' } : null),
          part('The missing ' + (boxed.length === 1 ? 'line' : 'lines') + ' of the class box', gapsOf(true), {
            why: 'A minus sign in the class box is `private` in Java and two underscores in Python. A getter is public, and the attribute that it reads stays private.'
          })
        ]
      };
    }
  });
});
