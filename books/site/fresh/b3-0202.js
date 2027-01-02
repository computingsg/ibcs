/* The fresh questions of flat B3.2.2, Polymorphism. Only the page of this flat loads this script: see "Fresh questions"
   in site/README.md. tools/fresh/b3_0202.py answers each question again with the classes that the pages print. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, held = K.held, typedCode = K.typedCode, P = K.P, TABLE = K.TABLE, range = K.range, many = K.many, sum = K.sum;

  // two methods of one name, as the page prints them
  var NO_VALUE = ['def insert_coin(self):', '    self.__coins += 1'], A_NUMBER = ['def insert_coin(self, n):', '    self.__coins += n'];
  var JAVA_BOTH = ['public void insertCoin() {', '    coins++;', '}', '', 'public void insertCoin(int n) {', '    coins += n;', '}'];
  // the listings that the questions show, as the pages print them
  var CODE = K.listings('B3.2.2', {
    round: ['row = [rocket, claw, chair]', 'for m in row:', '    m.insert_coin()', '    print(m.get_label(), m.press())'],
    q4: ['def try_out(self):', '    self.insert_coin()', '    return self.__label + ": " + self.press()'],
    q6: NO_VALUE.concat([''], A_NUMBER)
  }, {
    round: ['Machine[] row = {rocket, claw, chair};', 'for (Machine m : row) {', '    m.insertCoin();', '    System.out.println(m.getLabel() + " " + m.press());', '}'],
    q4: ['public String tryOut() {', '    insertCoin();', '    return label + ": " + press();', '}'],
    we2: JAVA_BOTH
  });
  // lines that the pages do not print as they stand here, in both languages
  function BOTH(py, jv, cap) { var b = K.LINES(py, cap); b.java = { lines: jv }; return b; }
  var tick = function (x) { return '`' + x + '`'; };
  function one(blanks, w) { blanks.forEach(function (f) { if (f.k === 'text') f.w = w; }); return blanks; }   // text boxes of one width in every question, so that a width tells nothing

  // ---------- the machines of the row ----------
  var CLASSES = ['Machine', 'Ride', 'Claw', 'Chair'];
  var BUILT = { rocket: ['Ride', 'M1', 'Rasa Sayang', 60], pony: ['Ride', 'M5', 'Ikan Kekek', 90], claw: ['Claw', 'M2', 8], mini: ['Claw', 'M30', 4], chair: ['Chair', 'M3', 5], plain: ['Machine', 'M0'] };
  // the card of the flat: what a press gives, class by class
  var CARD = TABLE(['made from', 'what `press()` gives'], [
    ['`Machine`', '"nothing", coin or no coin'],
    ['`Ride`', '"no coin" before its first coin, and its tune after that'],
    ['`Claw`', '"no coin" when every coin is used up. If not: "prize" at each third play while prizes last, and "slip" at the others'],
    ['`Chair`', '"no coin" before its first coin, and "kneads" after that']
  ], 'The card: what a press gives');
  // a new machine. last: another number for the last value that its class takes
  function machine(name, last) {
    var b = BUILT[name].slice();
    if (last != null) b[b.length - 1] = last;
    return { name: name, cls: b[0], args: b.slice(1), label: b[1], coins: 0, plays: 0, left: 0, prizes: b[0] === 'Claw' ? b[2] : 0 };
  }
  function makes(m) { return m.cls + '(' + m.args.map(function (x) { return typeof x === 'number' ? x : '"' + x + '"'; }).join(', ') + ')'; }
  function coin(m) { m.coins += 1; if (m.cls === 'Ride') m.left += m.args[2]; }
  function press(m) { // what the press() of the machine's own class gives
    if (m.cls === 'Machine') return 'nothing';
    if (m.cls === 'Ride') return m.left === 0 ? 'no coin' : m.args[1];
    if (m.cls === 'Chair') return m.coins === 0 ? 'no coin' : 'kneads';
    if (m.plays === m.coins) return 'no coin';
    m.plays += 1;
    if (m.plays % 3 === 0 && m.prizes > 0) { m.prizes -= 1; return 'prize'; }
    return 'slip';
  }
  // a claw machine that has been played: so many plays, and so many prizes left now
  function played(name, plays, prizes) {
    var m = machine(name, prizes + Math.floor(plays / 3));
    m.coins = m.plays = plays; m.prizes = prizes;
    return m;
  }
  function past(m) { return m.plays ? many(m.plays, 'play', 'plays') + ' so far, ' + many(m.prizes, 'prize', 'prizes') + ' left' : 'new'; }
  function fact(m) { return [m.name, m.cls, m.args, m.plays]; }   // for the spec
  function roundOf(names) { return CODE('round', { cap: 'The round', edits: [['[rocket, claw, chair]', '[' + names.join(', ') + ']']], java: [['{rocket, claw, chair}', '{' + names.join(', ') + '}']] }); }
  // the slips with the word that a press gives. which: "line 4" and the like, for the words of the hints
  function classTraps(cls) {
    return CLASSES.filter(function (c) { return c !== cls; }).map(function (c) {
      return [c, c === 'Machine' ? 'The card has a line for the class of this machine. Does it need the `press()` of `Machine`?' : 'Which machine answers here, and with which class is it made? Look it up in the table.'];
    });
  }

  // ---------- question 1: another row ----------
  // What the sixty mix, as counted: one claw twice in the row, so that its plays go on (32), another machine twice (8), two
  // machines in turn, each twice (10), four different machines (10). In 20 two objects come from one class, in 40 a prize
  // falls, and in 8 a third play gives none, because no prize is left.
  kind('B3.2.2', {
    id: 'row', q: 1, land: 1, form: 'Trace', tag: 'the row', keeps: 'the loop of the round', list: range(0, 60),
    make: function (r, item) {
      var shape = ['ABAC', 'ABCD', 'ABCC', 'ABAB', 'AABC', 'ABCB'][item % 6], twice = { ABAC: 'A', ABCC: 'C', ABAB: 'A', AABC: 'A', ABCB: 'B' }[shape];
      var twins = Math.floor(item / 6) % 5 < 2, clawTwice = Math.floor(item / 6) % 4 !== 3, who, tries = 0, isClaw = function (n) { return BUILT[n][0] === 'Claw'; }, size = new Set(shape.split('')).size;
      do { // four places, filled as the plan of the question says
        if (++tries > 5000) throw new Error('no such row');
        who = r.sample(Object.keys(BUILT), size);
        var kinds = new Set(who.map(function (n) { return BUILT[n][0]; })).size;
      } while (!who.some(isClaw) || (kinds < size) !== (twins && size > 2) || (twice && isClaw(who['ABCD'.indexOf(twice)]) !== clawTwice));
      var row = shape.split('').map(function (x) { return who['ABCD'.indexOf(x)]; }), all = {};
      who.forEach(function (n) {
        all[n] = isClaw(n) ? played(n, r.pick([0, 1, 2, 2, 4, 5, 5]), r.pick([0, 1, 2, 3, 5, 7])) : machine(n);
      });
      var before = Object.keys(BUILT).filter(function (n) { return all[n]; }).map(function (n) { return [tick(n), tick(makes(all[n])), past(all[n])]; }), facts = who.map(function (n) { return fact(all[n]); });
      var empty = null, turns = row.map(function (n) { // the round, turn by turn
        var m = all[n], had = m.prizes;
        coin(m);
        var word = press(m);
        if (m.cls === 'Claw' && m.plays % 3 === 0 && !had) empty = n;
        return { name: n, cls: m.cls, label: m.label, word: word, play: m.plays, had: had, line: m.label + ' ' + word };
      });
      var field = function (t, i) {
        var at = 'turn ' + (i + 1), claws = t.cls === 'Claw', third = claws && t.play % 3 === 0;
        return [
          pick(at, CLASSES, t.cls, classTraps(t.cls)),
          held(at + ' prints', t.line, [
            claws ? [t.label + (t.word === 'prize' ? ' slip' : ' prize'), third && !t.had ? 'A third play wins only while prizes last. How many has this machine left?' : 'A prize falls at each third play. Which play of this machine is this one? Count the plays before the round too.'] : null,
            [t.label + ' no coin', t.cls === 'Machine' ? 'Read the card. Does the answer of this class depend on a coin?' : 'Line 3 of the loop runs before line 4. What has gone in by then?'],
            t.cls === 'Machine' ? null : [t.label + ' nothing', 'Which line of the card gives that word? Read the card for the class of this machine.'],
            [t.word, 'Line 4 prints two things. What does `m.get_label()` give?'],
            [t.label, 'Line 4 prints two things. What does `m.press()` give?'],
            [t.label + ', ' + t.word, 'Nearly. What does `print` put between two values? Line 4 in Java writes it out.']
          ].concat(turns.map(function (o) { return [o.line, 'Read the row from the left. Which name stands at this place?']; })))
        ];
      };
      var fields = turns.map(field), objects = who.length, classes = new Set(turns.map(function (t) { return t.cls; })).size;
      one([].concat.apply([], fields), 'long');
      var again = who.filter(function (n) { return row.indexOf(n) !== row.lastIndexOf(n); }), claws = again.filter(isClaw), pair = CLASSES.filter(function (c) { return who.filter(function (n) { return BUILT[n][0] === c; }).length > 1; })[0];
      var why = [];
      if (claws.length) why.push('The row names ' + tick(claws[0]) + ' twice. That is one object, so its plays go on: play ' + turns.filter(function (t) { return t.name === claws[0]; }).map(function (t) { return t.play; }).join(', then play ') + '.');
      else if (again.length) why.push('The row names ' + tick(again[0]) + ' twice: one object, pressed twice.');
      if (empty) why.push('Play ' + turns.filter(function (t) { return t.name === empty && t.play % 3 === 0; })[0].play + ' of ' + tick(empty) + ' is a third play, and no prize is left, so it slips.');
      if (!why.length) why.push('Each machine answers with the `press()` of its own class.');
      var twin = pair ? who.filter(function (n) { return BUILT[n][0] === pair; }).map(tick) : null;
      return {
        spec: { machines: facts, row: row },
        stem: [
          P('The technician makes her round with another row. Her loop has not changed.'),
          roundOf(row),
          TABLE(['name', 'made with', 'before the round'], before, 'The machines of this row'),
          CARD
        ],
        parts: [
          part('The class whose `press()` runs in each turn', [fields.map(function (f) { return f[0]; })], { why: 'In each turn `m` names one machine of the row, and the `press()` of its class runs.' }),
          part('What line 4 prints in each turn', [fields.map(function (f) { return f[1]; })], {
            show: [TABLE(['turn', '`m` names', 'the `press()` of', 'line 4 prints'], turns.map(function (t, i) { return [String(i + 1), tick(t.name), tick(t.cls), tick(t.line)]; }))],
            why: why.join(' ')
          }),
          part('The whole round', [[
            num('objects that it pressed', objects, [[4, 'The round has four turns. Does a name stand in the row twice?'], [classes, 'Two names may come from one class. Count the names, each of them once.'], [objects + 1, 'Count the different names in the row.'], [objects - 1, 'Count the different names in the row.']]),
            num('classes whose `press()` ran', classes, [[objects, 'Two objects may come from one class. Count the classes of your four turns, each of them once.'], [4, 'Count the classes of your four turns, each of them once.'], [classes + 1, 'Count the classes of your four turns, each of them once.'], [classes - 1, turns.some(function (t) { return t.cls === 'Machine'; }) ? 'The plain machine ran a `press()` too. Is its class in your count?' : 'Count the classes of your four turns, each of them once.']])
          ]], { why: twin ? twin.join(' and ') + ' are two objects of one class, ' + tick(pair) + ': the same lines run for both' + (pair === 'Claw' ? ', and each counts its own plays.' : '.') : objects < 4 ? 'The names in the row are ' + many(objects, 'object', 'objects') + ', and each comes from a class of its own.' : 'Four names, four objects, and each comes from a class of its own.' })
        ]
      };
    }
  });

  // ---------- question 3: one name, two objects ----------
  // The getters: where each of them stands. Java's compiler reads the type of the name, and Python asks the object.
  var GETS = { get_label: ['getLabel', 'Machine'], get_coins: ['getCoins', 'Machine'], get_left: ['getLeft', 'Ride'], get_prizes: ['getPrizes', 'Claw'], get_minutes: ['getMinutes', 'Chair'] };
  var OWN = { Ride: 'get_left', Claw: 'get_prizes', Chair: 'get_minutes' };
  var WHOSE = 'Every machine has `get_label()` and `get_coins()`. Only a ride has `get_left()`, only a claw has `get_prizes()`, and only a chair has `get_minutes()`.';
  function has(cls, owner) { return owner === 'Machine' || owner === cls; }
  function a(cls) { return { Machine: 'a plain machine', Ride: 'a ride', Claw: 'a claw', Chair: 'a chair' }[cls]; }
  // a small program from its steps: ['new', name, machine], ['same', name, other name], ['coin', name], ['press', name].
  // In Java the name m has the type Machine, and each other name the class of its machine
  function program(steps) {
    var names = {}, types = {}, py = [], jv = [], prints = [];
    steps.forEach(function (s) {
      var to = s[1], o;
      if (s[0] === 'new' || s[0] === 'same') {
        o = s[0] === 'new' ? s[2] : names[s[2]];
        var right = s[0] === 'new' ? makes(o) : s[2], first = !types[to];
        if (first) types[to] = to === 'm' ? 'Machine' : o.cls;
        py.push(to + ' = ' + right);
        jv.push((first ? types[to] + ' ' : '') + to + ' = ' + (s[0] === 'new' ? 'new ' : '') + right + ';');
        names[to] = o;
      } else if (s[0] === 'coin') {
        py.push(to + '.insert_coin()'); jv.push(to + '.insertCoin();');
        coin(names[to]);
      } else {
        o = names[to];
        py.push('print(' + to + '.press())'); jv.push('System.out.println(' + to + '.press());');
        prints.push({ no: py.length, name: to, m: o, cls: o.cls, coins: o.coins, plays: o.plays, word: press(o) });
      }
    });
    return { py: py, jv: jv, names: names, types: types, prints: prints };
  }
  // What the sixty mix: one name for two machines in turn (24), a second name that Java knows by the child class, while m goes
  // on to another machine (24), and two names for one machine to the end (12). Of the three calls, Python runs some that Java refuses.
  kind('B3.2.2', {
    id: 'holds', q: 3, land: 1, form: 'Predict', tag: 'the object', keeps: 'the name `m` and the call', list: range(0, 60),
    make: function (r, item) {
      var shape = ['one', 'two', 'one', 'two', 'same'][item % 5], round = Math.floor(item / 5), KIDS = [['rocket', 'pony'], ['claw', 'mini'], ['chair']];
      var pair = r.sample(KIDS, 2), first = r.pick(pair[0]), second = r.pick(pair[1]);
      if (round % 6 === 2 && shape !== 'same') second = 'plain';
      if (round % 6 === 5 && shape !== 'same') { first = r.pick(['claw', 'mini']); second = first === 'claw' ? 'mini' : 'claw'; }
      if (shape === 'same' && round % 2) first = r.pick(['claw', 'mini']);
      var A = machine(first, BUILT[first][0] === 'Claw' ? r.int(2, 9) : null), B = machine(second, BUILT[second][0] === 'Claw' ? r.int(2, 9) : null), own = first, other = function (n) { return n === 'm' ? own : 'm'; };
      var x = r.pick(['m', own]), steps, last;
      if (shape === 'one') {
        var coins = [[1, 1], [1, 0], [0, 1], [1, 0]][round % 4];
        steps = [['new', 'm', A], coins[0] && ['coin', 'm'], ['press', 'm'], ['new', 'm', B], coins[1] && ['coin', 'm'], ['press', 'm']];
      } else if (shape === 'two') {
        last = round % 2 ? 'm' : own;
        steps = [['new', own, A], ['same', 'm', own], ['coin', x], ['press', other(x)], ['new', 'm', B], r.int(0, 2) ? ['coin', 'm'] : null, ['press', last]];
      } else {
        steps = [['new', own, A], ['same', 'm', own]].concat([
          [['coin', x], ['press', other(x)], ['press', x]],
          [['press', x], ['coin', x], ['press', other(x)]],
          [['coin', 'm'], ['coin', own], ['press', x], ['press', other(x)]],
          [['coin', x], ['press', x], ['press', other(x)]]
        ][round % 4]);
      }
      var go = program(steps.filter(Boolean)), two = shape !== 'one', at = {};
      go.py.forEach(function (line, i) { var m = /^(\w+) = /.exec(line); if (m) (at[m[1]] = at[m[1]] || []).push(i + 1); });
      // the calls of part (b). his: the getter of the class of m's object. lost: the getter of the machine that m named before.
      // mine: the getter of the other name's class. both: a getter that every machine has. third: a getter that neither has
      var now = go.names.m, either = r.shuffle(['get_label', 'get_coins']), call = function (name, get) {
        return { name: name, get: get, runs: has(go.names[name].cls, GETS[get][1]), ok: has(go.types[name], GETS[get][1]) };
      };
      var third = OWN[['Ride', 'Claw', 'Chair'].filter(function (c) { return c !== A.cls && c !== B.cls; })[0]], bank = {
        his: now.cls === 'Machine' ? null : call('m', OWN[now.cls]), lost: now.cls === A.cls ? null : call('m', OWN[A.cls]), mine: two ? call(own, OWN[A.cls]) : null,
        both: call(two ? r.pick(['m', own]) : 'm', either[0]), both2: call('m', either[1]), third: call(two ? r.pick(['m', own]) : 'm', third)
      };
      var plan = {
        one: [['his', 'lost', 'both'], ['his', 'both', 'both2'], ['his', 'lost', 'third'], ['his', 'lost', 'both'], ['his', 'third', 'both'], ['his', 'lost', 'both']],
        two: [['mine', 'his', 'lost'], ['mine', 'his', 'both'], ['mine', 'lost', 'both'], ['mine', 'his', 'third'], ['mine', 'his', 'both'], ['mine', 'lost', 'both']],
        same: [['mine', 'his', 'both'], ['mine', 'his', 'third'], ['his', 'both', 'third']]
      }[shape];
      var asks = plan[(round * 2 + (item % 5 > 1 ? 1 : 0)) % plan.length].map(function (k) { return bank[k]; }).filter(Boolean);
      ['lost', 'third', 'both', 'both2'].forEach(function (k) { if (asks.length < 3 && bank[k] && asks.indexOf(bank[k]) < 0) asks.push(bank[k]); });
      asks = r.shuffle(asks);
      var field = function (t) {
        var named = function (n) { return 'Which object does ' + tick(t.name) + ' name at line ' + n + '? '; }, used = t.cls === 'Claw' && t.coins > 0;
        var before = go.prints[0] === t ? null : go.prints[0];
        return [
          pick('line ' + t.no + ' runs the `press()` of', CLASSES, t.cls, CLASSES.map(function (c) {
            return [c, c === 'Machine' && t.name === 'm' ? 'That is the type of the name in Java. Does the type of the name pick the lines that run?' : named(t.no) + 'Which class made it?'];
          })),
          held('line ' + t.no + ' prints', t.word, [
            ['no coin', t.cls === 'Machine' ? 'Read the card. Does the answer of this class depend on a coin?' : 'Which lines above line ' + t.no + ' put a coin into this machine? Follow the object, and not the name.'],
            t.cls === 'Ride' ? [t.m.args[1], 'Which lines above line ' + t.no + ' put a coin into this machine? Follow the object, and not the name.'] : null,
            t.cls === 'Chair' ? ['kneads', 'Which lines above line ' + t.no + ' put a coin into this machine? Follow the object, and not the name.'] : null,
            t.cls === 'Claw' ? ['slip', used ? 'Each play of a claw uses up one coin. Count the coins of this machine, and its plays before line ' + t.no + '.' : 'Which lines above line ' + t.no + ' put a coin into this machine? Follow the object, and not the name.'] : null,
            t.cls === 'Claw' ? ['prize', 'A prize falls at each third play. Which play of this machine is this one?'] : null,
            ['nothing', named(t.no) + 'Read the card for its class.'],
            before ? [before.word, named(t.no) + 'Read the lines between line ' + before.no + ' and line ' + t.no + '.'] : null,
            [t.m.label + ' ' + t.word, 'Line ' + t.no + ' prints one thing only. Read what stands in its brackets.']
          ])
        ];
      };
      var fields = go.prints.map(field), q = go.prints;
      one([].concat.apply([], fields), 'long');
      var gap = asks.filter(function (c) { return c.runs && !c.ok; })[0];
      var ask = function (c) {
        var py = tick(c.name + '.' + c.get + '()'), jv = tick(c.name + '.' + GETS[c.get][0] + '()');
        return [
          pick(py + ', when Python runs it', ['it gives a value', 'it stops'], c.runs ? 'it gives a value' : 'it stops', [
            ['it gives a value', 'Python asks the object. Which object does ' + tick(c.name) + ' name at the end, and does it have this method?'],
            ['it stops', 'Python asks the object. Which object does ' + tick(c.name) + ' name at the end, and does it have this method?']]),
          pick(jv + ', when Java compiles it', ['allowed', 'refused'], c.ok ? 'allowed' : 'refused', [
            ['allowed', 'Java reads the type of the name, and no line has run yet. With which type does it declare ' + tick(c.name) + '?'],
            ['refused', 'Java reads the type of the name. Does that class have this method, or does its parent?']])
        ];
      };
      var why;
      if (shape === 'one') why = A.cls === B.cls ? 'Both machines come from ' + tick(A.cls) + ', so the same lines run twice. The second machine is new and has its own coins.' : 'Line ' + at.m[1] + ' gives the name another object, and the same call then runs the `press()` of ' + tick(B.cls) + '.';
      else if (shape === 'two') why = 'After line ' + at.m[1] + ', ' + tick('m') + ' names the new machine, and ' + tick(own) + ' still names the old one.';
      else why = tick(own) + ' and `m` name one object, so a coin through one name is there for a press through the other.';
      return {
        spec: { py: go.py, jv: go.jv, asks: asks.map(function (c) { return [c.name + '.' + c.get + '()', c.name + '.' + GETS[c.get][0] + '()']; }) },
        stem: [
          P(shape === 'one' ? 'A small program uses one name, `m`, for two machines, one after the other. In Java the program starts with ' + tick(go.jv[0]) + '.' :
            'A small program makes ' + (shape === 'two' ? 'two machines' : 'one machine') + ' and uses two names, ' + tick(own) + ' and `m`. In Java the program starts with ' + tick(go.jv[0]) + ' and ' + tick(go.jv[1]) + '.'),
          BOTH(go.py, go.jv, 'The program'),
          CARD,
          P(WHOSE)
        ],
        parts: [
          part('The two lines that print', fields, {
            show: [TABLE(['line', 'the name', 'its object', 'prints'], q.map(function (t) { return [String(t.no), tick(t.name), a(t.cls), tick(t.word)]; }))],
            why: why
          }),
          part('One more call is put at the end of the program. Each of the three is tried on its own.', asks.map(ask), {
            show: [TABLE(['the call', 'Python: the object is', 'Java: the name has the type'], asks.map(function (c) {
              return [tick(c.name + '.' + c.get + '()'), a(go.names[c.name].cls) + ', so ' + (c.runs ? 'it gives a value' : 'it stops'), tick(go.types[c.name]) + ', so ' + (c.ok ? 'allowed' : 'refused')];
            }))],
            why: gap ? 'Python finds ' + tick(gap.get + '()') + ' in the object. Java reads only the type of the name, `Machine`, and that class has no ' + tick(GETS[gap.get][0] + '()') + '.' : 'Python asks the object, as the line runs. Java asks the type of the name, before a line runs.'
          })
        ]
      };
    }
  });

  // ---------- question 4: a method of the parent that calls press() ----------
  // A new kind of machine, in both languages. own: what the class writes again. The Java needs a constructor as well.
  function child(name, base, py, jv) {
    var take = { Machine: ['String label', 'label'], Ride: ['String label, String tune, int seconds', 'label, tune, seconds'], Claw: ['String label, int prizes', 'label, prizes'], Chair: ['String label, int minutes', 'label, minutes'] }[base];
    return {
      py: ['class ' + name + '(' + base + '):'].concat(py.map(function (x) { return '    ' + x; })),
      jv: ['class ' + name + ' extends ' + base + ' {', '    public ' + name + '(' + take[0] + ') {', '        super(' + take[1] + ');', '    }', ''].concat(jv.map(function (x) { return x ? '    ' + x : ''; }), ['}'])
    };
  }
  var NEW = {
    LoudClaw: { base: 'Claw', as: 'loud', label: 'M31', own: ['press'], says: function (w) { return w + '!'; }, py: ['def press(self):', '    return super().press() + "!"'], jv: ['@Override', 'public String press() {', '    return super.press() + "!";', '}'],
      tale: 'a claw machine that shouts.', why: 'Line 3 stands in `Machine`, and it runs the `press()` of the object, which comes from `LoudClaw`. That method asks the parent first and adds the sign.' },
    FanChair: { base: 'Chair', as: 'fan', label: 'M32', own: ['press'], says: function (w) { return w + ' and blows'; }, py: ['def press(self):', '    return super().press() + " and blows"'], jv: ['@Override', 'public String press() {', '    return super.press() + " and blows";', '}'],
      tale: 'a massage chair with a fan.', why: 'Line 3 stands in `Machine`, and it runs the `press()` of the object, which comes from `FanChair`. That method asks the parent first and adds its own words.' },
    QuietRide: { base: 'Ride', as: 'quiet', label: 'M33', tune: 'Dayung Sampan', own: ['press'], says: function () { return 'rocks'; }, py: ['def press(self):', '    return "rocks"'], jv: ['@Override', 'public String press() {', '    return "rocks";', '}'],
      tale: 'a ride that plays no tune.', why: '`QuietRide` writes its own `press()` and does not ask the parent, so the tune is never read.' },
    BonusClaw: { base: 'Claw', as: 'bonus', label: 'M34', own: ['coin'], adds: 2, py: ['def insert_coin(self):', '    super().insert_coin()', '    super().insert_coin()'], jv: ['@Override', 'public void insertCoin() {', '    super.insertCoin();', '    super.insertCoin();', '}'],
      tale: 'a claw machine that gives two plays for a coin.', why: 'Line 2 runs the `insert_coin()` of `BonusClaw`, which calls the parent\'s twice. Its `press()` is inherited from `Claw`.' },
    JammedRide: { base: 'Ride', as: 'jammed', label: 'M35', tune: 'Di Tanjong Katong', own: ['coin'], adds: 0, py: ['def insert_coin(self):', '    print("the coin falls out")'], jv: ['@Override', 'public void insertCoin() {', '    System.out.println("the coin falls out");', '}'],
      tale: 'a ride with a jammed coin slot.', why: 'Line 2 runs the `insert_coin()` of `JammedRide`, which prints a line and counts no coin. So the `press()` of `Ride` finds no seconds left.' },
    LampRide: { base: 'Ride', as: 'lamp', label: 'M36', tune: 'Di Tanjong Katong', own: [], py: ['def get_lamps(self):', '    return 12'], jv: ['public int getLamps() {', '    return 12;', '}'],
      tale: 'a ride with twelve lamps.', why: '`LampRide` writes neither of the two methods again, so both calls run the lines of its parent, `Ride`.' },
    WideChair: { base: 'Chair', as: 'wide', label: 'M37', own: [], py: ['def get_seats(self):', '    return 2'], jv: ['public int getSeats() {', '    return 2;', '}'],
      tale: 'a massage chair for two.', why: '`WideChair` writes no `press()`, so it inherits the one of `Chair`. Its `insert_coin()` comes from further up, from `Machine`.' },
    StampMachine: { base: 'Machine', as: 'stamps', label: 'M38', own: [], py: ['def get_price(self):', '    return 2'], jv: ['public int getPrice() {', '    return 2;', '}'],
      tale: 'a machine that sells stamps.', why: '`StampMachine` writes no `press()`, and its parent is `Machine`. So it answers with the word of `Machine`.' }
  };
  Object.keys(NEW).forEach(function (c) { var n = NEW[c], k = child(c, n.base, n.py, n.jv); n.py = k.py; n.jv = k.jv; });
  // What the sixty mix, by the new class: it writes press() again and asks the parent (2 kinds of 8) or does not (1), it writes
  // insert_coin() again (2), or it writes neither, so that both calls run a parent's lines (3).
  kind('B3.2.2', {
    id: 'tryout', q: 4, land: 2, form: 'Predict', tag: 'where the call stands', keeps: 'what chooses the method', list: range(0, 60),
    make: function (r, item) {
      var cls = Object.keys(NEW)[item % 8], K2 = NEW[cls], m = { name: K2.as, cls: K2.base, label: K2.label, coins: 0, plays: 0, left: 0, prizes: 0 };
      var had = cls === 'JammedRide' ? 0 : cls === 'BonusClaw' ? [2, 0, 4, 6, 2, 0, 4, 6][Math.floor(item / 8)] : r.pick([0, 0, 1, 2, 2, 4, 5]), prizes = r.int(1, 8);
      var used = K2.base !== 'Claw' ? 0 : cls === 'BonusClaw' && had ? had - r.int(0, 1) : had;
      m.args = { Machine: [m.label], Ride: [m.label, K2.tune, r.pick([45, 60, 75, 90, 120])], Claw: [m.label, prizes + Math.floor(used / 3)], Chair: [m.label, r.pick([3, 4, 5, 6, 8])] }[K2.base];
      m.coins = had;
      if (K2.base === 'Claw') { m.plays = used; m.prizes = prizes; }
      if (K2.base === 'Ride') m.left = had * m.args[2];
      var o, other = r.pick(Math.floor(item / 8) % 2 ? Object.keys(BUILT).filter(function (n) { return BUILT[n][0] === K2.base; }) : Object.keys(BUILT).filter(function (n) { return BUILT[n][0] !== K2.base; }));
      o = BUILT[other][0] === 'Claw' ? played(other, r.pick([0, 1, 2, 2, 4, 5]), r.int(1, 7)) : machine(other);
      var before = [o, m].map(function (x) { return [tick(x.name), tick((x === m ? cls : x.cls) + makes(x).slice(x.cls.length)), x.plays ? many(x.coins, 'coin', 'coins') + ' counted, ' + many(x.plays, 'play', 'plays') + ', ' + many(x.prizes, 'prize', 'prizes') + ' left' : x.coins ? many(x.coins, 'coin', 'coins') + ' counted' : 'new']; });
      var spec = { added: K2.py, machines: [[o.name, o.cls, o.args, o.coins, o.plays], [m.name, cls, m.args, m.coins, m.plays]], calls: [o.name, m.name] };
      // the two calls
      var old = { left: m.left, coins: m.coins };
      coin(o);
      var first = { m: o, cls: o.cls, coin: o.cls === 'Ride' ? 'Ride' : 'Machine', press: o.cls, word: press(o) };
      range(0, K2.adds == null ? 1 : K2.adds).forEach(function () { coin(m); });
      var plain = press(m), second = { m: m, cls: cls, coin: K2.own.indexOf('coin') >= 0 ? cls : K2.base === 'Ride' ? 'Ride' : 'Machine', press: K2.own.indexOf('press') >= 0 ? cls : K2.base, word: K2.says ? K2.says(plain) : plain, plain: plain };
      var gives = function (t) {
        var L = t.m.label, claw = t.m.cls === 'Claw' && t.word !== 'no coin', sign = t.cls === 'LoudClaw' ? '!' : '';
        return held(tick(t.m.name + '.try_out()') + ' gives back', L + ': ' + t.word, [
          [L + ' ' + t.word, 'Read line 3 of `try_out()`. What stands between the label and the answer of the press?'],
          [t.word, 'Line 3 returns more than the answer of the press. What comes first?'],
          t.plain && t.plain !== t.word ? [L + ': ' + t.plain, 'Read the new class. Which of the two methods does it write again, and what does that one give back?'] : null,
          claw ? [L + ': ' + (/prize/.test(t.word) ? 'slip' : 'prize') + sign, 'A prize falls at each third play. Which play of this machine is this one? Count the plays before the call too.'] : null,
          cls === 'JammedRide' && t === second ? [L + ': ' + t.m.args[1], 'Read the `insert_coin()` of the new class. Which lines of the parent does it run?'] : null,
          cls === 'JammedRide' && t === second ? [L + ': the coin falls out', 'That line is printed, and not given back. What does line 3 put behind the label?'] : null,
          [L + ': no coin', t.m.cls === 'Machine' ? 'Read the card. Does the answer of a plain `Machine` depend on a coin?' : 'Line 2 of `try_out()` runs before line 3. What does it do?'],
          [L + ': nothing', 'Which line of the card gives that word? And which object runs line 3 here?']
        ]);
      };
      var opts = CLASSES.concat([cls]), looks = function (line, method, right) {
        return pick('line ' + line + ' runs first the `' + method + '()` of', opts, right, opts.map(function (c) {
          return [c, c === 'Machine' ? '`try_out()` stands in `Machine`, and `self` is the new machine here. In which class does the search for `' + method + '()` start?' :
            c === cls ? 'Read the new class. Does it write `' + method + '()` itself?' :
              c === K2.base ? 'The search starts at the class of the object and goes up. Which is the first class on the way that writes `' + method + '()`?' : 'The object is the new machine. Only its class and the classes above it count.'];
        }));
      };
      return {
        spec: spec,
        stem: [
          P('Every machine can try itself out: one coin, one press, one line of text. `try_out()` is written once, in `Machine`, and no child class writes it again. A new kind joins the row: ' + K2.tale),
          CODE('q4', { cap: 'Added to `Machine`' }),
          BOTH(K2.py, K2.jv, 'The new kind of machine'),
          TABLE(['name', 'made with', 'before the call'], before, 'The two machines'),
          CARD,
          P('Of the classes on the card, `Machine` and `Ride` write an `insert_coin()`. The one of `Ride` calls the parent\'s and adds seconds.')
        ],
        parts: [
          part('Each machine tries itself out', [one([gives(first)], 'wide'), one([gives(second)], 'wide')]),
          part('The new machine, ' + tick(m.name), [[looks(2, 'insert_coin', second.coin), looks(3, 'press', second.press)]], {
            show: [TABLE(['the object', 'line 2 runs first', 'line 3 runs first'], [first, second].map(function (t) { return [tick(t.m.name), tick(t.coin), tick(t.press)]; }))],
            why: K2.why
          }),
          part('Its coins', [[num('coins that ' + tick(m.name) + ' has counted after the call', m.coins, [
            [old.coins + 1, cls === 'BonusClaw' ? 'Read the `insert_coin()` of the new class. How often does it call the one of its parent?' : 'Which `insert_coin()` runs here? Does one of its lines count a coin?'],
            [old.coins, 'Which line of `try_out()` runs before the press? What does it do?'],
            [old.coins + 2, '`try_out()` runs once here. How often does it call `insert_coin()`?'],
            [m.coins - old.coins, 'The table says what had gone in before the call. Is that in your count?']
          ])]])
        ]
      };
    }
  });

  // ---------- question 5: a method of one child is asked of the whole row ----------
  // What the sixty mix. The fifth line asks for a method that one class has (40) or that every machine has (20). Python stops in
  // turn 1, 2, 3 or 4, or runs to the end, and Java refuses the loop as it stands unless the method is the parent's, also for a
  // row of one class only. The cast names the class that has the method or another one, and it fits every object or not.
  kind('B3.2.2', {
    id: 'child', q: 5, land: 2, form: 'Sabo', tag: 'what is asked', bug: true, keeps: 'the row and the name `m`', list: range(0, 60),
    make: function (r, item) {
      var plan = ['stop', 'all', 'stop', 'pure', 'stop', 'all'][item % 6], round = Math.floor(item / 6), no = round * 3 + Math.floor(item % 6 / 2), owner = ['Claw', 'Ride', 'Chair', 'Claw', 'Ride', 'Claw', 'Ride'][no % 7], names = Object.keys(BUILT);
      var of = function (c) { return names.filter(function (n) { return BUILT[n][0] === c; }); }, not = function (c) { return names.filter(function (n) { return BUILT[n][0] !== c; }); };
      var size = round % 3 === 2 ? 4 : 3, row, stop, get;
      if (plan === 'pure') { // objects of one class only, so that a name stands there twice
        owner = owner === 'Chair' ? 'Claw' : owner;
        var two = r.shuffle(of(owner)); row = [two[0], two[1], two[0]];
        if (size === 4) row.push(two[1]);
        get = OWN[owner];
      } else if (plan === 'all') { // every machine has the method
        get = ['get_coins', 'get_label'][round % 2]; row = r.sample(names, size);
        if (round % 3 === 1) row[2] = row[0];
        if (no % 4 === 2) { row = r.shuffle(of(r.pick(['Ride', 'Claw']))); row = [row[0], row[1], row[round % 2]].concat(size === 4 ? [row[0]] : []); }
      } else { // the first object without the method stands in turn `stop`
        get = OWN[owner];
        stop = [2, 1, 3, 2, 3, 1, 4, 2, 3, 1, 2, 4][no % 12];
        if (stop < 3) { owner = ['Chair', 'Claw', 'Ride'][round % 3]; get = OWN[owner]; }
        if (stop > 2 && owner === 'Chair') { owner = r.pick(['Claw', 'Ride']); get = OWN[owner]; }   // one chair only, two claws, two rides
        size = Math.max(size, stop);
        var some = r.shuffle(of(owner));
        row = [some[0], some[1], some[0]].slice(0, stop - 1).concat(r.sample(not(owner), 1));
        r.shuffle(names.filter(function (n) { return row.indexOf(n) < 0; })).forEach(function (n) { if (row.length < size) row.push(n); });
      }
      var all = {}, have = function (n) { return has(BUILT[n][0], GETS[get][1]); };
      row.forEach(function (n) { all[n] = all[n] || machine(n); });
      var line5 = '    print(m.' + get + '())', jline5 = '    System.out.println(m.' + GETS[get][0] + '());', code = roundOf(row);
      code.lines = code.lines.concat([line5]); code.mark = [1, 5]; code.cap = 'The round, with a fifth line';
      code.java.lines = code.java.lines.slice(0, 4).concat([jline5, '}']); code.java.mark = [1, 5];
      // the round, turn by turn
      var turns = [], printed = [], at = 0;
      row.forEach(function (n, i) {
        if (at) return;
        var m = all[n];
        coin(m);
        var t = { name: n, cls: m.cls, said: m.label + ' ' + press(m) };
        printed.push(t.said);
        if (have(n)) printed.push(t.value = String({ get_label: m.label, get_coins: m.coins, get_left: m.left, get_prizes: m.prizes, get_minutes: m.coins * m.args[m.args.length - 1] }[get]));
        else at = i + 1;
        turns.push(t);
      });
      var n = row.length, last = turns[turns.length - 1], method = tick(get + '()'), jmethod = tick(GETS[get][0] + '()');
      var ways = range(1, n + 1).map(function (i) { return 'stops in turn ' + i; }).concat(['runs to the end']);
      // the cast: to the class that has the method, or to another class
      var cast = plan === 'all' ? BUILT[r.pick(row.filter(function (x) { return x !== 'plain'; }))][0] : (plan === 'pure' ? round % 4 === 3 : no % 2) ? r.pick(['Ride', 'Claw', 'Chair'].filter(function (c) { return c !== owner; })) : owner;
      var asked = plan === 'all' || cast === owner, same = row.every(function (x) { return BUILT[x][0] === cast; }), casts = ['Java refuses it', 'it compiles and stops in a turn', 'it compiles and runs to the end'];
      var after = !asked ? casts[0] : same ? casts[2] : casts[1];
      var test = plan === 'all' ? r.pick(['Ride', 'Claw', 'Chair']) : owner, hits = row.filter(function (x) { return BUILT[x][0] === test; }).length, kindOf = a(test);
      return {
        spec: { machines: Object.keys(all).map(function (x) { return [x, all[x].cls, all[x].args]; }), row: row, get: get, cast: cast, test: test },
        stem: [
          P('The technician wants the round to tell her more, so a fifth line joins the loop. All machines of this row are new.'),
          code,
          TABLE(['name', 'made with'], names.filter(function (x) { return all[x]; }).map(function (x) { return [tick(x), tick(makes(all[x]))]; }), 'The machines of this row'),
          CARD,
          P(WHOSE)
        ],
        parts: [
          part('In Python', [
            [pick('the round', ways, at ? ways[at - 1] : ways[n], ways.map(function (w, i) {
              return [w, i === n ? 'Every turn asks for ' + method + '. Does each object of the row have it?' : !at || i < at - 1 ? 'Turn ' + (i + 1) + ' presses ' + tick(row[i]) + '. Which class made it, and does it have ' + method + '?' : 'Read the row from the left. Which is the first object with no ' + method + '?'];
            })),
            num('lines that Python prints', printed.length, at ? [
              [2 * (at - 1), 'A turn that runs to its end prints two lines now. Has the turn that stops printed anything?'],
              [2 * at, 'The turn that stops does not reach its end. Which of its lines has printed by then?'],
              [2 * n, 'That is two lines for each machine of the row. Does every turn run to its end?'],
              [at, 'A turn that runs to its end prints two lines now. Count them both.'],
              [n, 'Count the lines that are printed, and not the machines. How many does one whole turn print?']
            ] : [
              [n, 'The fourth line and the fifth line both print. How many lines does one turn print?'],
              [2 * n - 1, 'Does any turn of this row stop before its end?'],
              [2 * (n - 1) + 1, 'Does the last turn run to its end?'],
              [2 * (n - 1), 'How many machines stand in the row? Count the ones that stand there twice, too.']
            ])],
            one([held('the last line that Python prints', printed[printed.length - 1], [
              at ? null : [last.said, 'The fifth line runs after the fourth. What does it print in the last turn?'],
              at > 1 ? [turns[at - 2].value, 'That was printed in turn ' + (at - 1) + '. Does line 4 of the next turn still run?'] : null,
              [(at ? last.said : '').split(' ').slice(1).join(' ') || get, 'Line ' + (at ? 4 : 5) + ' prints what stands in its brackets. ' + (at ? 'Which two things are they?' : 'What does the call give back?')],
              at ? [last.cls + ' object has no attribute', 'That is the message with which Python stops. What had the program printed before it?'] : null
            ])], 'long')
          ], {
            show: [TABLE(['turn', '`m` names', 'line 4 prints', 'line 5'], turns.map(function (t, i) { return [String(i + 1), tick(t.name), tick(t.said), t.value == null ? 'Python stops' : 'prints ' + tick(t.value)]; }))],
            why: at ? tick(last.name) + ' is ' + a(last.cls) + ', and it has no ' + method + '. Python finds that out as the line runs.' : plan === 'all' ? method + ' stands in `Machine`, so each object has it.' : 'Every object of this row is ' + a(owner) + ', so each has ' + method + '.'
          }),
          part('In Java', [
            [pick('the loop as it stands', ['Java refuses it', 'Java compiles it'], plan === 'all' ? 'Java compiles it' : 'Java refuses it', [
              ['Java compiles it', 'Which type does Java\'s loop give the name `m`? Read its line 2. Does that class have ' + jmethod + '?'],
              ['Java refuses it', 'Which type does Java\'s loop give the name `m`? Read its line 2. Does that class have ' + jmethod + '?']])],
            [pick('with the cast ' + tick('((' + cast + ') m).' + GETS[get][0] + '()') + ' in line 5', casts, after, [
              [casts[0], 'The compiler now looks in the class in the brackets. Does that class have ' + jmethod + ', or does its parent?'],
              [casts[1], asked ? 'A cast stops the program when the object is no ' + a(cast).slice(2) + '. Is there such an object in this row?' : 'The compiler now looks in the class in the brackets. Does that class have ' + jmethod + ', or does its parent?'],
              [casts[2], asked ? 'The cast does not change the object. Is every object of this row ' + a(cast) + '?' : 'The compiler now looks in the class in the brackets. Does that class have ' + jmethod + ', or does its parent?']])]
          ], {
            rule: 'The loop starts with `for (Machine m : row) {`.',
            why: (plan === 'all' ? 'Java\'s loop says `Machine m`, and `Machine` has ' + jmethod + '. ' : 'Java\'s loop says `Machine m`, and `Machine` has no ' + jmethod + '. ') + (!asked ? 'After the cast the name has the type ' + tick(cast) + ', which has none either.' : same ? 'The cast lets the name be asked, and each object is ' + a(cast) + '.' : 'The cast is checked as the line runs, and ' + tick(row.filter(function (x) { return BUILT[x][0] !== cast; })[0]) + ' is not ' + a(cast) + '.')
          }),
          part('A test before the question', [[num('with ' + tick('if isinstance(m, ' + test + '):') + ' above line 5, lines that Python prints', n + hits, [
            [2 * n, 'The fifth line now runs only when the test is true. For which objects of this row is it true?'],
            [hits, 'Does the test stand above the fourth line as well?'],
            [n, 'Is an object of this row ' + kindOf + '? The fifth line runs for it.'],
            [n + hits + 1, 'Read the row again. In how many turns is `m` ' + kindOf + '?'],
            [n + hits - 1, 'Read the row again. In how many turns is `m` ' + kindOf + '?']
          ])]], { why: 'Line 4 runs in all ' + n + ' turns. The test is true in ' + many(hits, 'turn', 'turns') + '.' })
        ]
      };
    }
  });

  // ---------- question 6: two methods of one name ----------
  // What the sixty mix: the method that takes a number stands last (30) or first (30), and Python keeps the last. A call that does
  // not fit it comes first, in the middle or near the end, or never (12), and then Python and Java print the same.
  kind('B3.2.2', {
    id: 'twice', q: 6, land: 2, form: 'Predict', tag: 'one name, two `def`s', keeps: 'the calls, with and without a number', list: range(0, 60),
    make: function (r, item) {
      var number = item % 2 === 0, round = Math.floor(item / 2), plan = ['gpbp', 'ggpbp', 'bpgp', 'gpgp', 'gpgpbp', 'gpbgp', 'ggbpgp', 'gpgbp', 'bgpp', 'ggpgp'][round % 10].replace('pp', 'p');
      var m = r.pick(['plain', 'claw', 'chair', 'mini']), o = machine(m), who = m === 'plain' ? 'm' : m, last = null;
      // g: a call that fits the method that Python keeps. b: a call that fits the other one. p: the coins are printed
      var calls = plan.split('').map(function (k) {
        if (k === 'p') return null;
        var takes = (k === 'g') === number, n = takes ? r.pick([2, 3, 4, 5].filter(function (x) { return x !== last; })) : 0;
        if (takes) last = n;
        return n;
      });
      var py = [who + ' = ' + makes(o)].concat(calls.map(function (n) { return n == null ? 'print(' + who + '.get_coins())' : who + '.insert_coin(' + (n || '') + ')'; }));
      var jv = ['Machine ' + who + ' = new ' + makes(o) + ';'].concat(calls.map(function (n) { return n == null ? 'System.out.println(' + who + '.getCoins());' : who + '.insertCoin(' + (n || '') + ');'; }));
      // Java: the arguments pick. Python: one method is left, and the first call that does not fit it stops the program
      var java = [], coins = 0, same = [], amounts = [];
      calls.forEach(function (n) { if (n == null) { java.push(coins); same.push(amounts.length ? amounts[amounts.length - 1] : 0); } else { coins += n || 1; amounts.push(n || 1); } });
      var bad = plan.indexOf('b'), ran = bad < 0 ? calls : calls.slice(0, bad), stop = bad < 0 ? 0 : bad + 2, prints = ran.filter(function (n) { return n == null; }).length, got = sum(ran.map(function (n) { return n == null ? 0 : n || 1; })), all = calls.filter(function (n) { return n == null; }).length;
      var ways = range(2, calls.length + 2).filter(function (k) { return calls[k - 2] != null; }).map(function (k) { return 'stops at statement ' + k; }).concat(['runs to the end']);
      var MESSAGES = ["missing 1 required positional argument: 'n'", 'takes 1 positional argument but 2 were given', 'there is no message'], said = !stop ? MESSAGES[2] : number ? MESSAGES[0] : MESSAGES[1];
      var mixed = (function () { var c = 0, out = [], big = calls.filter(Boolean)[0]; if (!big) return []; calls.forEach(function (n) { if (n == null) out.push(c); else c += n || big; }); return out; })();
      return {
        spec: { defs: number ? NO_VALUE.concat([''], A_NUMBER) : A_NUMBER.concat([''], NO_VALUE), use: py },
        stem: [
          P('A classmate types two methods of one name into `Machine`, in Python and in Java. In Python they stand in this order.'),
          number ? CODE('q6', { cap: 'Python: in `Machine`' }) : K.LINES(A_NUMBER.concat([''], NO_VALUE), 'Python: in `Machine`'),
          { t: 'code', lang: 'java', lines: JAVA_BOTH, cap: 'Java: in `Machine`' },
          P('Then these statements run.' + (m === 'plain' ? '' : ' The class ' + tick(o.cls) + ' has no `insert_coin()` of its own.')),
          BOTH(py, jv, 'The statements')
        ],
        parts: [
          part('In Python', [
            [pick('the program', ways, stop ? 'stops at statement ' + stop : 'runs to the end', ways.map(function (w) {
              var k = Number((/\d+$/.exec(w) || [0])[0]);
              return [w, k ? 'Statement ' + k + (calls[k - 2] ? ' hands in a number.' : ' hands in no value.') + ' Does that fit the method that the class still has?' : 'How many methods named `insert_coin` does the class still have? Does every call fit?'];
            })),
            num('lines that it prints', prints, [[all, 'Do all the statements run? Count only the lines that are printed before the program stops.'], [prints + 1, 'Count the statements with `print` that have run.'], [prints - 1, 'Count the statements with `print` that have run.']])],
            [num('coins counted when it stops or ends', got, [[coins, 'That is the count when every call works. Which calls have run in Python?'], [got + 1, 'Which calls have run, and what did each of them add?'], [got - 1, 'Which calls have run, and what did each of them add?']])]
          ], {
            why: 'The second `def` replaces the first, so the class keeps the method that takes ' + (number ? 'a number' : 'no value') + '. ' + (stop ? 'Statement ' + stop + ' does not fit it.' : 'Every call fits it.')
          }),
          part('The end of Python\'s message', [[pick('it reads', MESSAGES, said, [
            [MESSAGES[0], stop ? 'Read the call at which Python stops. Does it hand in a value too few, or one too many?' : 'That message comes when the method needs a value and the call hands in none. Is there such a call?'],
            [MESSAGES[1], stop ? 'Read the call at which Python stops. Does it hand in a value too few, or one too many?' : 'That message comes when the method takes no value and the call hands in one. Is there such a call?'],
            [MESSAGES[2], 'Does every call fit the one method that the class still has?']])]], {
            why: !stop ? 'No call fails, so Python has nothing to say.' : number ? 'The call hands in no value, and the method needs one for `n`.' : 'Python counts `self` as the first value, so a call with one number hands in two.'
          }),
          part('In Java', [[K.seq('the numbers that it prints, in order', java, [
            [mixed, 'Java keeps both methods. What does the one without a number add?'],
            [same, '`getCoins()` gives all the coins so far, and not only the last ones.'],
            [java.slice(0, prints), 'Java keeps both methods. Does it stop at any of these calls?'],
            [java.map(function (x) { return x + 1; }), 'Start from no coin, and add what each call hands in.']])]], {
            show: [TABLE(['statement', 'Java runs', 'coins'], (function () { var c = 0; return calls.map(function (n, i) { if (n == null) return [String(i + 2), 'prints', tick(String(c))]; c += n || 1; return [String(i + 2), n ? 'the method with `n`' : 'the method with no value', String(c)]; }); })())],
            why: 'For each call Java picks the method by the arguments, before the program runs.'
          })
        ]
      };
    }
  });

  // ---------- question 7: a name that was typed wrongly ----------
  var KINS = ['Ride', 'Claw', 'Chair'], SLIPS = ['none', 'press', 'insert_coin'];
  // the heads that were meant, and how they came out: a letter lost, a capital letter, another word
  var OUT = { press: [['pres', 'pres'], ['Press', 'Press'], ['push', 'push'], ['prss', 'prss'], ['presses', 'presses'], ['pess', 'pess']], insert_coin: [['insert_coins', 'insertCoins'], ['insertcoin', 'insertcoin'], ['add_coin', 'addCoin'], ['insert_con', 'insertCon']] };
  // What the sixty mix. In the morning one class has a wrong name (24), two have one (30) or all three (6), and a ride can lose press()
  // or insert_coin(). In the evening the one method of the new class has a wrong name (40) or the right one (20), and Java's class
  // has @Override above it (40) or not (20).
  kind('B3.2.2', {
    id: 'slip', q: 7, land: 2, form: 'Gostan', tag: 'the direction', bug: true, keeps: 'the loop and the coin', list: range(0, 60),
    make: function (r, item) {
      var wrong = [['press', 'none', 'none'], ['insert_coin', 'none', 'none'], ['none', 'press', 'none'], ['none', 'none', 'press'], ['press', 'press', 'none'], ['press', 'none', 'press'], ['insert_coin', 'press', 'none'], ['insert_coin', 'none', 'press'], ['none', 'press', 'press'], [r.pick(['press', 'insert_coin']), 'press', 'press']][item % 10];
      var round = Math.floor(item / 10), row = r.shuffle([r.pick(['rocket', 'pony']), r.pick(['claw', 'mini']), 'chair']);
      if (round % 3 === 1) row.splice(r.int(0, 3), 0, 'plain');
      if (round % 3 === 2) row.push(['rocket', 'pony', 'claw', 'mini'].filter(function (n) { return row.indexOf(n) < 0; })[r.int(0, 1)]);
      var turns = row.map(function (n) { // all machines are new, and each gets one coin
        var m = machine(n), bad = wrong[KINS.indexOf(m.cls)];
        coin(m);
        if (bad === 'insert_coin') m.left = 0;
        return { name: n, cls: m.cls, ran: bad === 'press' ? 'Machine' : m.cls, said: m.label + ' ' + (bad === 'press' ? 'nothing' : press(m)) };
      });
      // the new class of the evening
      var week = Math.floor(item / 7), day = item % 7, cls = ['LoudClaw', 'FanChair', 'QuietRide', 'LoudClaw', 'FanChair', 'JammedRide', 'QuietRide'][day], K2 = NEW[cls], meant = K2.own[0] === 'press' ? 'press' : 'insert_coin', java = meant === 'press' ? 'press' : 'insertCoin';
      var slip = (week + day) % 3 > 0, name = slip ? r.pick(OUT[meant].filter(function (x) { return meant === 'press' || x[0] !== 'insertcoin'; })) : [meant, java], above = (Math.floor(item / 3) + day) % 3 !== 1;
      var py = K2.py.map(function (x) { return x.replace('def ' + meant + '(', 'def ' + name[0] + '('); }), jv = K2.jv.filter(function (x) { return above || x.indexOf('@Override') < 0; }).map(function (x) { return x.replace(/^(    public (?:String|void) )\w+\(/, '$1' + name[1] + '('); });
      var m = { name: K2.as, cls: K2.base, label: K2.label, coins: 1, plays: 0, left: 1, prizes: 6 };
      m.args = { Ride: [m.label, K2.tune, 60], Claw: [m.label, 6], Chair: [m.label, 5] }[K2.base];
      if (!slip && meant === 'insert_coin') { m.coins = 0; m.left = 0; }
      var plain = press(m), word = !slip && K2.says ? K2.says(plain) : plain, line = m.label + ' ' + word, other = meant === 'press' ? K2.says(plain) : slip ? 'no coin' : m.args[1];
      var ends = ['Java refuses to compile it', 'it gives the same line'];
      return {
        spec: { machines: row.map(function (n) { return fact(machine(n)).slice(0, 3); }), row: row, screen: turns.map(function (t) { return t.said; }), added: py, java: jv, made: [m.name, cls, m.args] },
        stem: [
          P('Last night the technician typed the classes `Ride`, `Claw` and `Chair` again in Python. In one or more of them, one name came out wrong: `press` or `insert_coin`. This morning she makes her round with new machines.'),
          roundOf(row),
          { t: 'code', lang: 'text', lines: turns.map(function (t) { return t.said; }), cap: 'What the round prints' },
          CARD,
          P('Of the three classes, only `Ride` writes its own `insert_coin()`. It calls the parent\'s and adds the seconds of a ride.'),
          P('By the evening the three classes are right again, and she types one more. Its first machine, ' + tick(m.name + ' = ' + cls + makes(m).slice(K2.base.length)) + ', joins the row.'),
          BOTH(py, jv, 'The class of the evening')
        ],
        parts: [
          part('The morning: the class whose `press()` gave each line', [turns.map(function (t, i) {
            return pick('line ' + (i + 1) + ', ' + tick(t.said), CLASSES, t.ran, CLASSES.map(function (c) {
              return [c, c === 'Machine' ? 'Read the card. Which word does the `press()` of `Machine` give? Is it the word in this line?' : t.cls !== c ? 'The label tells which machine it is. Which class is it made from? Only that class and its parent count.' : 'Read the card. Which class gives the word in this line?'];
            }));
          })], { why: 'The label tells the machine, and the word tells whose `press()` answered.' }),
          part('The name that came out wrong in each class', [KINS.map(function (c, i) {
            var bad = wrong[i], t = turns.filter(function (x) { return x.cls === c; })[0];
            return pick(tick(c), SLIPS, bad, [
              ['none', 'Read its line on the screen. Is that the word that the card gives for a new machine with one coin in it?'],
              ['press', bad === 'none' ? 'Read its line on the screen. Is that the word that the card gives for a new machine with one coin in it?' : 'Whose `press()` gives the word in its line? So was that method there?'],
              ['insert_coin', c !== 'Ride' ? 'Does ' + tick(c) + ' write an `insert_coin()` of its own?' : bad === 'none' ? 'Read its line on the screen. Is that the word that the card gives for a new machine with one coin in it?' : 'Which word does the card give for a ride that has no seconds? Is that the word in its line?']
            ]);
          })], {
            show: [TABLE(['class', 'after one coin it should give', 'it gave'], KINS.map(function (c) { var t = turns.filter(function (x) { return x.cls === c; })[0], o = machine(t.name); coin(o); return [tick(c), tick(press(o)), tick(t.said.split(' ').slice(1).join(' '))]; }))],
            why: wrong[0] === 'insert_coin' ? 'The ride ran its own `press()` and found no seconds: the coin went through the `insert_coin()` of `Machine`, which only counts.' + (wrong.indexOf('press') >= 0 ? ' A machine that says "nothing" has lost its own `press()`.' : '') : 'A machine that says "nothing" has lost its own `press()`, so the one of `Machine` ran.'
          }),
          part('The evening', [
            one([held('the line of ' + tick(m.name) + ' in the round', line, [
              [m.label + ' ' + other, slip ? 'Compare the name in the new class with the name in the loop, letter by letter. Are they the same?' : meant === 'press' ? 'The new class writes this method too. What does it do with the answer of its parent?' : 'Read the lines of the new class. Which lines of the parent does its `insert_coin()` run?'],
              [m.label + ' nothing', 'The search for `press()` starts at the class of the object and goes up. Which class on the way is the first that writes one?'],
              [m.label + ' no coin', 'Which `insert_coin()` has run for this machine? Did it count the coin?'],
              K2.base === 'Claw' ? [m.label + ' prize', 'A prize falls at each third play. Which play of this machine is this one?'] : null,
              [word, 'The round prints two things. What does `m.get_label()` give?']
            ])], 'long'),
            [pick('the same class in Java, ' + (above ? 'with' : 'without') + ' `@Override` above the method', ends, slip && above ? ends[0] : ends[1], [
              [ends[0], above ? 'With `@Override` Java checks that the parent has a method of this name. Has it?' : 'Which mark makes Java check the name of a method against its parent? Does it stand in this class?'],
              [ends[1], 'With `@Override` Java checks that the parent has a method of this name. Has it?']])]
          ], {
            why: slip ? tick(name[0] + '()') + ' is one more method and replaces nothing, so the loop runs the ' + tick(meant + '()') + ' of ' + tick(meant === 'press' ? K2.base : 'Ride') + '. ' + (above ? 'Java finds the slip, because `@Override` asks it to check.' : 'Java says nothing, because no `@Override` asks it to check.') : 'The name is right, so the method replaces the one of ' + tick(K2.base) + '. ' + (above ? '`@Override` finds nothing wrong.' : 'It does so without `@Override` too.')
          })
        ]
      };
    }
  });

  // ---------- question 10: from Python to Java ----------
  // The cards of the shop: what each card says before the name. The names of the classes are new, and the words are on many cards.
  var CARDS = { DeepavaliCard: 'Happy Deepavali, ', NewYearCard: 'Gong Xi Fa Cai, ', VesakCard: 'Happy Vesak Day, ', PongalCard: 'Happy Pongal, ', BirthdayCard: 'Happy birthday, ', GetWellCard: 'Get well soon, ', FarewellCard: 'Selamat jalan, ', GoodLuckCard: 'All the best, ', WelcomeCard: 'Welcome home, ' };
  var WHO = ['Grandma', 'Grandpa', 'Uncle', 'Auntie', 'Coach', 'Teacher', 'Captain', 'everyone'];
  var SHOP = ['class GreetingCard {', '    public String greet() {', '        return greet("friend");', '    }', '', '    public String greet(String name) {', '        return "Best wishes, " + name;', '    }', '}'];
  // What the sixty mix: two of five lines are to be typed (the head of the class, the head of the method, its return, the array,
  // the loop), the call hands in a name (36) or not (24), and the new card lies first in the stack (36) or second (24). For the
  // first card, Java runs first the lines of the new class (24) or of the parent (36).
  kind('B3.2.2', {
    id: 'typed', q: 10, land: 3, form: 'Translate', tag: 'the language', keeps: 'both kinds of polymorphism', list: range(0, 60),
    make: function (r, item) {
      var X = Object.keys(CARDS)[item % 9], says = CARDS[X], plan = (item + Math.floor(item / 10)) % 5, named = plan < 3, front = plan !== 2 && plan !== 4, to = r.pick(WHO), value = named ? '"' + to + '"' : '';
      var stack = front ? [X, 'GreetingCard'] : ['GreetingCard', X];
      var py = ['class GreetingCard:', '    def greet(self, name="friend"):', '        return "Best wishes, " + name', '', 'class ' + X + '(GreetingCard):', '    def greet(self, name="friend"):', '        return "' + says + '" + name', '',
        'stack = [' + stack.map(function (c) { return c + '()'; }).join(', ') + ']', 'for card in stack:', '    print(card.greet(' + value + '))'];
      var jv = ['class ' + X + ' extends GreetingCard {', '    @Override', '    public String greet(String name) {', '        return "' + says + '" + name;', '    }', '}', '',
        'GreetingCard[] stack = {' + stack.map(function (c) { return 'new ' + c + '()'; }).join(', ') + '};', 'for (GreetingCard card : stack) {', '    System.out.println(card.greet(' + value + '));', '}'];
      var made = stack.map(function (c) { return 'new ' + c + '()'; }).join(', '), other = stack.slice().reverse().map(function (c) { return 'new ' + c + '()'; }).join(', ');
      var LINES5 = {
        head: { at: 0, forms: [jv[0], 'public ' + jv[0]], wrong: [
          [py[4], 'That is the Python line. How does Java say whose child the class is?'],
          ['class ' + X + '(GreetingCard) {', 'That is how Python names the parent. Which word does Java use there?'],
          ['class ' + X + ' extends GreetingCard() {', 'This line makes no object. Which two signs are too many?'],
          ['class GreetingCard extends ' + X + ' {', 'Which class does this line make the child?'],
          ['class ' + X + ' {', 'Which class is the parent? This line does not say.']] },
        method: { at: 2, forms: [jv[2].trim()], wrong: [
          [py[5].trim(), 'That is the Python line. What does the head of the same method say in the Java parent?'],
          ['def greet(self, name):', 'That is how Python writes it. What does the head of the same method say in the Java parent?'],
          ['public String greet(String name = "friend") {', 'Java has no default values. What does the Java parent have in their place?'],
          ['public String greet(name) {', 'In Java each parameter has a type. Read the head in the parent.'],
          ['public String greet() {', 'The line below uses `name`. Where does it come from?'],
          ['String greet(String name) {', 'Read the head in the parent once more. Which word is not in yours?'],
          ['public void greet(String name) {', 'The method gives a text back. What stands before its name in the parent?']] },
        back: { at: 3, forms: [jv[3].trim(), 'return ("' + says + '" + name);', 'return "' + says + '".concat(name);'], wrong: [
          ['return "' + says + '" + "name";', 'What is joined to the text here: the value of the parameter, or a word in quotes?'],
          ['return "' + says + '" + "friend";', 'Which name does the head of this method give to the value that comes in?'],
          ["return '" + says + "' + name;", 'Java marks a text with other quotes than these. Look at the parent.'],
          ['return "Best wishes, " + name;', 'That is the line of the parent. What does the new card say?'],
          ['System.out.println("' + says + '" + name);', 'The head promises the caller a `String`. Does this line give one back?']] },
        stack: { at: 7, forms: [jv[7], 'GreetingCard stack[] = {' + made + '};', 'GreetingCard[] stack = new GreetingCard[] {' + made + '};', 'var stack = new GreetingCard[] {' + made + '};'], wrong: [
          [py[8], 'That is the Python line. What does Java write before the name `stack`, and before each card?'],
          [X + '[] stack = {' + made + '};', 'Two kinds of card lie in the stack. Which type fits both?'],
          ['GreetingCard stack = {' + made + '};', 'That type is for one card. What marks an array in Java?'],
          ['GreetingCard[] stack = [' + made + '];', 'Which brackets does Java put around the values of an array?'],
          ['GreetingCard[] stack = {' + stack.map(function (c) { return c + '()'; }).join(', ') + '};', 'Which word makes an object in Java?'],
          ['GreetingCard[] stack = {' + other + '};', 'Read the order of the two cards in Python.']] },
        loop: { at: 8, forms: [jv[8], 'for (final GreetingCard card : stack) {', 'for (var card : stack) {'], wrong: [
          [py[9], 'That is the Python line. What does Java need before the name `card`, and which sign does it use for `in`?'],
          ['for (' + X + ' card : stack) {', 'Is every card of the stack of that class? Which type fits them all?'],
          ['for (card : stack) {', 'In Java the name `card` needs a type. Which one fits every card of the stack?'],
          ['for (GreetingCard card in stack) {', 'Which sign does Java use for `in`?'],
          ['for (GreetingCard stack : card) {', 'Read your line aloud: for each what, out of what?']] }
      };
      var two = [['head', 'stack'], ['method', 'loop'], ['back', 'stack'], ['head', 'loop'], ['method', 'stack'], ['head', 'back'], ['back', 'loop'], ['stack', 'loop'], ['head', 'method'], ['method', 'loop']][item % 10];
      var shown = jv.map(function (x, i) { var g = two.findIndex(function (k) { return LINES5[k].at === i; }); return g < 0 ? x : /^ */.exec(x)[0] + '// gap ' + (g + 1); });
      var name = named ? to : 'friend', words = function (c) { return c === X ? says : 'Best wishes, '; }, out = stack.map(function (c) { return words(c) + name; });
      var PICKED = ['greet()', 'greet(String name)'], first = named ? stack[0] : 'GreetingCard';
      return {
        spec: { py: py, parent: SHOP, java: shown },
        stem: [
          P('The card shop sells a new card. Its Python is done, and two lines of its Java are still missing.'),
          K.LINES(py, 'Python'),
          { t: 'code', lang: 'java', lines: SHOP, cap: 'Java: the parent, as it is' },
          { t: 'code', lang: 'java', lines: shown, cap: 'Java: the new card and a stack of two' }
        ],
        parts: [
          part('The two missing lines, in Java', two.map(function (k, i) { return one([typedCode('gap ' + (i + 1), LINES5[k].forms, LINES5[k].wrong, LINES5[k].forms[0])], 'wide'); }), {
            why: [two.some(function (k) { return LINES5[k].at < 7; }) ? 'The child names its parent with `extends`. It writes `greet(String name)` again and inherits `greet()`.' : '', two.some(function (k) { return LINES5[k].at > 6; }) ? 'The stack and the loop use the type of the parent, so that any kind of card fits.' : ''].filter(Boolean).join(' ')
          }),
          part('What the loop prints, in both languages', [one(out.map(function (line, i) {
            var c = stack[i];
            return held('line ' + (i + 1), line, [
              [words(c === X ? 'GreetingCard' : X) + name, 'Which class made this card? The object picks the method.'],
              [words(c) + (named ? 'friend' : 'name'), named ? 'The call hands in a name. When does the default value count?' : 'What does `name` hold when the call hands in nothing?'],
              [words(c).replace(/, $/, ''), 'The method joins something to the text. Read its return line to the end.'],
              [words(c).replace(/, $/, ' ') + name, 'Nearly. Copy the text of the return line with its comma.'],
              [out[1 - i], 'Read the order of the cards in the stack.']
            ]);
          }), 'wide')], { why: 'One call stands in the loop, and each card answers it with the method of its own class.' }),
          part('How Java finds the method for ' + tick('card.greet(' + value + ')'), [[
            pick('before the run, it picks', PICKED, PICKED[named ? 1 : 0], [[PICKED[0], 'Java reads the text of the call. Does a value stand in its brackets?'], [PICKED[1], 'Java reads the text of the call. Does a value stand in its brackets?']]),
            pick('for the first card, it runs first the lines of', ['GreetingCard', X], first, [
              ['GreetingCard', 'Which class made the first card? Does that class write the picked method again?'],
              [X, 'Which class made the first card, and which class writes the picked method?']])
          ]], {
            why: named ? 'The arguments pick `greet(String name)` before the run. The object picks the class, as the line runs.' : 'The call hands in no value, so Java picks `greet()` before the run. Only `GreetingCard` writes it. Its line then calls `greet("friend")`, and the object picks the class for that call.'
          })
        ]
      };
    }
  });
});
