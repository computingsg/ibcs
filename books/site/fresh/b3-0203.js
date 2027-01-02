/* The fresh questions of flat B3.2.3, Abstraction and abstract classes. Only the page of this flat loads this script:
   see "Fresh questions" in site/README.md. tools/fresh/b3_0203.py answers each question again from the printed code. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, said = K.said, typedCode = K.typedCode, P = K.P, TABLE = K.TABLE, range = K.range;

  // the abstract class of the flat, as its pages print it
  var PRINTED = {
    py: ['from abc import ABC, abstractmethod', '', 'class Machine(ABC):', '    def __init__(self, label):', '        self.__label = label', '        self.__coins = 0', '', '    def insert_coin(self):', '        self.__coins += 1', '', '    @abstractmethod', '    def press(self):', '        pass', '', '    def get_label(self):', '        return self.__label', '', '    def get_coins(self):', '        return self.__coins'],
    jv: ['abstract class Machine {', '    private String label;', '    private int coins = 0;', '', '    public Machine(String label) {', '        this.label = label;', '    }', '', '    public void insertCoin() {', '        coins++;', '    }', '', '    public abstract String press();', '', '    public String getLabel() {', '        return label;', '    }', '', '    public int getCoins() {', '        return coins;', '    }', '}']
  };
  var CODE = K.listings('B3.2.3', { machine: PRINTED.py }, { machine: PRINTED.jv });
  var THE_CLASS = { fold: 'The abstract class `Machine`, as the book prints it' };
  var WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six'];
  function upper(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function labels(r, k) { return r.sample(range(50, 70), k).map(function (n) { return 'M' + n; }); }   // no label of the book is among them
  function both(py, jv, cap) { var b = { t: 'code', lang: 'python', lines: py, java: { lines: jv } }; if (cap) b.cap = cap; return b; }
  function twoLines(py, jv) { return 'Python `' + py + '`\nJava `' + jv + '`'; }   // one cell of a table

  // ---------- question 3: whose lines run ----------
  // Five new kinds of machine that the book does not have. Each says one word when its button works, and a coin buys some of `attr`
  var NEW = [
    { cls: 'Scope', obj: 'scope', a: 'A telescope on a hill', the: 'the telescope', says: 'opens', attr: 'seconds', per: [45, 60, 90], spot: 'hill' },
    { cls: 'HockeyTable', obj: 'table', a: 'An air hockey table', the: 'the hockey table', says: 'air on', attr: 'minutes', per: [4, 5, 6], spot: 'hall' },
    { cls: 'Polisher', obj: 'polisher', a: 'A shoe polisher', the: 'the shoe polisher', says: 'brushes', attr: 'turns', per: [20, 30, 40], spot: 'lobby' },
    { cls: 'Vacuum', obj: 'vacuum', a: 'A vacuum cleaner for cars', the: 'the vacuum cleaner', says: 'hums', attr: 'minutes', per: [3, 4, 5], spot: 'car park' },
    { cls: 'Hoops', obj: 'hoops', a: 'A basketball game', the: 'the basketball game', says: 'balls out', attr: 'balls', per: [6, 8, 9], spot: 'arcade' }
  ];
  // ins: insert_coin() is inherited, or its own and calls the parent's, or its own alone. test: what press() asks first.
  // own: it writes a get_label() too
  function newKind(k, ins, test, own, per) {
    var attr = ins === 'inherited' ? (test === 'own' ? 'used' : null) : k.attr;
    var py = ['class ' + k.cls + '(Machine):', '    def __init__(self, label):', '        super().__init__(label)'], jv = ['class ' + k.cls + ' extends Machine {'];
    if (attr) { py.push('        self.__' + attr + ' = 0'); jv.push('    private int ' + attr + ' = 0;', ''); }
    jv.push('    public ' + k.cls + '(String label) {', '        super(label);', '    }');
    if (ins !== 'inherited') {
      py.push('', '    def insert_coin(self):');
      jv.push('', '    @Override', '    public void insertCoin() {');
      if (ins === 'calls') { py.push('        super().insert_coin()'); jv.push('        super.insertCoin();'); }
      py.push('        self.__' + attr + ' += ' + per);
      jv.push('        ' + attr + ' += ' + per + ';', '    }');
    }
    py.push('', '    def press(self):');
    jv.push('', '    @Override', '    public String press() {');
    var t = test === 'parent' ? ['self.get_coins() == 0', 'getCoins() == 0'] : test === 'own' ? (attr === 'used' ? ['self.__used == self.get_coins()', 'used == getCoins()'] : ['self.__' + attr + ' == 0', attr + ' == 0']) : null;
    if (t) { py.push('        if ' + t[0] + ':', '            return "no coin"'); jv.push('        if (' + t[1] + ') {', '            return "no coin";', '        }'); }
    if (attr === 'used') { py.push('        self.__used += 1'); jv.push('        used++;'); }
    py.push('        return "' + k.says + '"');
    jv.push('        return "' + k.says + '";', '    }');
    if (own) {
      py.push('', '    def get_label(self):', '        return super().get_label() + " ' + k.spot + '"');
      jv.push('', '    @Override', '    public String getLabel() {', '        return super.getLabel() + " ' + k.spot + '";', '    }');
    }
    if (attr && attr !== 'used' && test !== 'own') {
      py.push('', '    def get_' + attr + '(self):', '        return self.__' + attr);
      jv.push('', '    public int get' + upper(attr) + '() {', '        return ' + attr + ';', '    }');
    }
    jv.push('}');
    return { py: py, jv: jv };
  }
  // the kinds of the book: how each is built, which of the three methods it writes, and a sentence that says so
  var BOOK = {
    Claw: { obj: 'claw', the: 'the claw machine', more: function (r) { return String(r.int(2, 6)); }, ins: false, say: '`Claw` is the claw machine of the book. Of the three methods that the loop calls, `Claw` writes only `press()`.' },
    Ride: { obj: 'rocket', the: 'the rocket', more: function (r) { return '"' + r.pick(['jingle', 'march', 'chimes']) + '", ' + r.pick([45, 60, 90]); }, ins: true, say: '`Ride` is the kiddy ride of the book, and the rocket is one. Of the three methods that the loop calls, `Ride` writes `insert_coin()` and `press()`, and its `insert_coin()` calls the one of `Machine`.' },
    Chair: { obj: 'chair', the: 'the massage chair', more: function (r) { return String(r.pick([3, 5, 8])); }, ins: false, say: '`Chair` is the massage chair of the book. Of the three methods that the loop calls, `Chair` writes only `press()`.' }
  };
  var BODIES = { coin: 1, press: 1, two: 2 };   // coins that go in for each turn of the loop
  kind('B3.2.3', {
    id: 'calls', q: 3, land: 1, form: 'Trace', tag: 'the object that `m` names', keeps: 'the parent and the calls on `m`',
    list: range(0, 60),
    make: function (r, item) {
      var k = NEW[Math.floor(item / 12)], ins = ['inherited', 'calls', 'inherited', 'alone'][item % 4], test = ['parent', 'own', 'parent', 'free'][Math.floor(item / 4) % 4];
      var own = r.bool(0.45), per = r.pick(k.per), code = newKind(k, ins, test, own, per), book = (item + Math.floor(item / 4)) % 2 ? 'Ride' : r.pick(['Claw', 'Chair']), b = BOOK[book], tags = labels(r, 2);
      var always = ins === 'alone' && test === 'parent', dry = test !== 'free' && (always || r.bool()), body, row, turn;
      if (dry && !always) { body = 'press'; row = r.pick(['NP', 'PN', 'NPN', 'PNP', 'NNP']); turn = 0; }
      else { // where the loop presses before the coin, the second turn of the new kind finds the coin of the first one
        body = r.pick(['coin', 'press', 'two']);
        var late = body === 'press' && !always && test !== 'free';
        row = r.pick(late ? ['NPN', 'NNP', 'PNN'] : ['NP', 'PN', 'NPN', 'PNP', 'NNP']);
        turn = late ? 1 : row.split('N').length === 3 ? r.int(0, 1) : 0;
      }
      var each = BODIES[body], twice = row.split('N').length === 3, more = b.more(r);
      // the run: what every turn does to the two objects
      var n = { coins: 0, has: 0, used: 0 }, p = { coins: 0, plays: 0 }, N = 0, turns = [];
      var label = tags[0] + (own ? ' ' + k.spot : '');
      function press(who) {
        if (who === 'N') {
          if (test === 'parent' && n.coins === 0) return 'no coin';
          if (test === 'own') { if (ins === 'inherited' ? n.used === n.coins : n.has === 0) return 'no coin'; n.used += 1; }
          return k.says;
        }
        if (book === 'Claw') { if (p.plays === p.coins) return 'no coin'; p.plays += 1; return p.plays % 3 === 0 && parseInt(more, 10) > 0 ? 'prize' : 'slip'; }
        return p.coins === 0 ? 'no coin' : book === 'Ride' ? more.split('"')[1] : 'kneads';
      }
      row.split('').forEach(function (who) {
        var line = null;
        if (body === 'press') line = (who === 'N' ? label : tags[1]) + ' ' + press(who);
        for (var c = 0; c < each; c++) {
          if (who === 'N') { if (ins !== 'alone') n.coins += 1; if (ins !== 'inherited') n.has += per; } else p.coins += 1;
        }
        if (body !== 'press') line = (who === 'N' ? label : tags[1]) + ' ' + press(who);
        turns.push({ who: who, line: line, coins: who === 'N' ? n.coins : p.coins });
        if (who === 'N') N += 1;
      });
      var mine = turns.filter(function (t) { return t.who === 'N'; }), asked = mine[turn], went = N * each, other = row.length - N;
      // the program in both languages
      var names = row.split('').map(function (who) { return who === 'N' ? k.obj : b.obj; }).join(', ');
      var inPy = range(0, each).map(function () { return '    m.insert_coin()'; }), inJv = range(0, each).map(function () { return '    m.insertCoin();'; });
      var outPy = ['    print(m.get_label(), m.press())'], outJv = ['    System.out.println(m.getLabel() + " " + m.press());'];
      var run = [k.obj + ' = ' + k.cls + '("' + tags[0] + '")', b.obj + ' = ' + book + '("' + tags[1] + '", ' + more + ')', 'for m in [' + names + ']:'].concat(body === 'press' ? outPy.concat(inPy) : inPy.concat(outPy), ['print(' + k.obj + '.get_coins(), ' + b.obj + '.get_coins())']);
      var jrun = [k.cls + ' ' + k.obj + ' = new ' + k.cls + '("' + tags[0] + '");', book + ' ' + b.obj + ' = new ' + book + '("' + tags[1] + '", ' + more + ');', 'Machine[] row = { ' + names + ' };', 'for (Machine m : row) {'].concat(body === 'press' ? outJv.concat(inJv) : inJv.concat(outJv), ['}', 'System.out.println(' + k.obj + '.getCoins() + " " + ' + b.obj + '.getCoins());']);
      // the blanks
      var opts = ['Machine', k.cls, book];
      function first(call, who, writes) { // the class that the search meets first
        var cls = who === 'N' ? k.cls : book, the = who === 'N' ? k.the : b.the, wrong = [[who === 'N' ? book : k.cls, '`m` names ' + the + ' here. Only the class of that object and its parent count.']];
        if (!writes) wrong.push([cls, who === 'N' ? 'Look for `' + call + '()` in the listing of `' + cls + '`. Does this kind write it?' : 'The first paragraph says what `' + cls + '` writes itself. Is this method in it?']);
        else wrong.push(['Machine', call === 'press' ? 'In `Machine` this method is abstract. Which class has lines for it?' : 'The question asks whose lines run first. From which class was the object built, and does that class write this method itself?']);
        return pick('`m.' + call + '()` when `m` names ' + the, opts, writes ? cls : 'Machine', wrong);
      }
      var bar = r.bool(), calls = [first('insert_coin', 'N', ins !== 'inherited'), first('insert_coin', 'P', b.ins), first('get_label', 'N', own), bar ? first('press', 'N', true) : first('press', 'P', true)];
      var nocoin = asked.line.slice(-7) === 'no coin', wrong = [];
      if (nocoin) wrong.push([label + ' ' + k.says, body === 'press' && turn === 0 ? 'Which line of the loop comes first for ' + k.the + ': the one that presses, or the one with the coin?' : '`press()` asks `get_coins()`. Which `insert_coin()` ran for ' + k.the + ', and what did it add to?']);
      else wrong.push([label + ' no coin', test === 'free' ? 'Read the `press()` of `' + k.cls + '`. Does it ask anything before it answers?' : 'Work out the test in the `press()` of `' + k.cls + '` for this turn. Is it true by now?']);
      if (own) wrong.push([tags[0] + asked.line.slice(label.length), '`' + k.cls + '` writes its own `get_label()`. What does it put after the label?'], [k.spot + asked.line.slice(label.length), 'The `get_label()` of `' + k.cls + '` calls the one of `Machine` first. What does that give?']);
      wrong.push([asked.line.slice(label.length + 1), 'The line shows two values. The first is what `m.get_label()` gives.'], [label, 'The line shows two values. The second is what `m.press()` gives back.']);
      wrong.push([tags[1] + asked.line.slice(label.length), '`m` names ' + k.the + ' in this turn. Which label did that object get?']);
      var coinsN = num('`' + k.obj + '.get_coins()`', n.coins, ins === 'alone'
        ? [[went, 'The coins went in, true. Which lines ran for them, and does one of them add to `coins` of `Machine`?'], [n.has, 'That is what `' + k.cls + '` counts for itself. `get_coins()` gives the `coins` of `Machine`.'], [1, 'The `insert_coin()` of `' + k.cls + '` has one line. Does that line call the one of `Machine`?']]
        : [[0, ins === 'calls' ? 'The `insert_coin()` of `' + k.cls + '` begins with a call. What does the method that it calls add to?' : '`' + k.cls + '` writes no `insert_coin()`. Which one runs, and what does it add to?'],
          [row.length * each, 'Count only the turns where `m` names ' + k.the + '.'],
          each > 1 ? [N, 'How many coins go in each time round the loop?'] : null,
          ins === 'calls' ? [2 * went, 'Each coin counts one time in `Machine`. What does the second line of the `insert_coin()` of `' + k.cls + '` add to?'] : null,
          ins === 'calls' ? [n.has, 'That is what `' + k.cls + '` counts for itself. `get_coins()` gives the `coins` of `Machine`.'] : null,
          twice ? [each, '`m` names ' + k.the + ' two times. Is it a new object the second time?'] : null,
          [went + 1, 'Count the turns where `m` names ' + k.the + ', and the coins of each.']]);
      var coinsP = num('`' + b.obj + '.get_coins()`', p.coins, [
        [0, b.ins ? 'The `insert_coin()` of `Ride` calls the one of `Machine`. What does that one add to?' : '`' + book + '` writes no `insert_coin()`. Which one runs, and what does it add to?'],
        [row.length * each, 'Count only the turns where `m` names ' + b.the + '.'],
        each > 1 ? [other, 'How many coins go in each time round the loop?'] : null,
        other > 1 ? [each, '`m` names ' + b.the + ' two times. Is it a new object the second time?'] : null,
        [p.coins + 1, 'Count the turns where `m` names ' + b.the + ', and the coins of each.']]);
      var starts = function (who) { return who === 'N' ? (ins === 'inherited' ? '`Machine`' : ins === 'calls' ? '`' + k.cls + '`, then `Machine`' : '`' + k.cls + '`') : b.ins ? '`Ride`, then `Machine`' : '`Machine`'; };
      var head = body === 'press' ? ['`m` names', 'the loop prints', '`insert_coin()` runs in', '`get_coins()` then'] : ['`m` names', '`insert_coin()` runs in', '`get_coins()` then', 'the loop prints'];
      var has = [ins !== 'inherited' ? '`insert_coin()`' : null, '`press()`', own ? '`get_label()`' : null].filter(Boolean), lacks = [ins === 'inherited' ? '`insert_coin()`' : null, own ? null : '`get_label()`'].filter(Boolean);
      var and = function (a) { return a.length < 3 ? a.join(' and ') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; };
      return {
        spec: { cls: k.cls, py: code.py, java: code.jv, book: book, run: run, jrun: jrun, asks: [[k.obj, 'insert_coin'], [b.obj, 'insert_coin'], [k.obj, 'get_label'], [bar ? k.obj : b.obj, 'press']], turn: row.split('').map(function (who, i) { return who === 'N' ? i : -1; }).filter(function (i) { return i >= 0; })[turn] },
        stem: [
          P(k.a + ' is a new kind of machine, and its class is below. ' + b.say),
          CODE('machine', THE_CLASS),
          both(code.py, code.jv, 'The new kind, `' + k.cls + '`'),
          both(run, jrun, 'The program')
        ],
        parts: [
          part('The class whose lines run first for each call', [[calls[0], calls[1]], [calls[2], calls[3]]], { why: 'The search begins in the class of the object, and goes to `Machine` only for what is not there. `' + k.cls + '` has its own ' + and(has) + (lacks.length ? ', and gets ' + and(lacks) + ' from `Machine`.' : '.') }),
          part('The line that the loop prints when `m` names ' + k.the + (twice ? ' for the ' + ['first', 'second'][turn] + ' time' : ''), [[said('on the screen', asked.line, wrong)]]),
          part('The two numbers that the last line of the program prints', [[coinsN, coinsP]], { show: [TABLE(head, turns.map(function (t) {
            var who = upper(t.who === 'N' ? k.the : b.the), a = [starts(t.who), String(t.coins)];
            return body === 'press' ? [who, '`' + t.line + '`'].concat(a) : [who].concat(a, ['`' + t.line + '`']);
          }), 'Each turn of the loop' + (each > 1 ? ', with its two coins' : ''), true)], why: ins === 'alone' ? 'The `insert_coin()` of `' + k.cls + '` never calls the one of `Machine`, so `coins` of `Machine` stays at 0 for ' + k.the + '.' : ins === 'calls' ? 'The `insert_coin()` of `' + k.cls + '` calls the one of `Machine`, so every coin is counted there too.' : 'For ' + k.the + ' the `insert_coin()` of `Machine` runs, because `' + k.cls + '` writes none.' })
        ]
      };
    }
  });

  // ---------- question 2: four lines, each tried by itself ----------
  // Forms that build an object come in pairs, one with a kind and one with `Machine` itself, so that the form of a line does not
  // give it away. does: both languages allow it, both refuse it, or only Python allows it
  var DOES = { both: 'both languages allow it', none: 'both languages refuse it', python: 'only Python allows it' };
  var DOES_LIST = [DOES.both, DOES.none, DOES.python];
  var PLACES = { statement: 'a statement of the program', constructor: 'the constructor of `Claw`', insert: '`insert_coin()` of `Ride`', press: '`press()` of a new kind' };
  function makes(r, label) { // an object of a kind, in both languages
    var k = r.pick(['Claw', 'Ride', 'Chair']), more = BOOK[k].more(r);
    return { k: k, py: k + '("' + label + '", ' + more + ')', jv: 'new ' + k + '("' + label + '", ' + more + ')' };
  }
  function lineOf(id, r, tag) { // tag() gives a label that no other line has
    var a = tag(), x = makes(r, a), one = '`' + x.k + '`', plain = 'Machine("' + a + '")', y;
    switch (id) {
      case 'name': return { does: 'both', builds: 1, py: 'extra = ' + x.py, jv: 'Machine extra = ' + x.jv + ';', because: 'It builds ' + (x.k === 'Ride' ? 'a ride' : x.k === 'Claw' ? 'a claw machine' : 'a chair') + '. In Java `Machine` is only the type of the name.',
        no: 'Which class is the object built from? Read the word in front of the bracket.', py1: 'In Java the type of `extra` is `Machine`. May such a name stand for ' + (x.k === 'Ride' ? 'a ride' : x.k === 'Claw' ? 'a claw machine' : 'a chair') + '?' };
      case 'pair': y = makes(r, tag()); return { does: 'both', builds: 2, py: 'pair = [' + x.py + ', ' + y.py + ']', jv: 'Machine[] pair = { ' + x.jv + ', ' + y.jv + ' };', because: 'It builds two finished kinds. In Java `Machine` is only the type of the places.',
        no: 'Which classes are the two objects built from? Read the word in front of each bracket.', py1: 'In Java the places of `pair` have the type `Machine`. May the two objects stand in them?' };
      case 'add': return { does: 'both', builds: 1, py: 'row.append(' + x.py + ')', jv: 'row.add(' + x.jv + ');', because: 'It builds an object of ' + one + ', a finished kind, and puts it in the list.',
        no: 'Which class is the new object built from? Does that class have a `press()` with lines?', py1: 'The list of Java holds machines. Is an object of ' + one + ' a machine?' };
      case 'ask': return { does: 'both', builds: 1, py: 'print(' + x.py + '.get_label())', jv: 'System.out.println(' + x.jv + '.getLabel());', because: 'It builds an object of ' + one + ', which inherits a finished `get_label()`.',
        no: 'Which class is the new object built from? And is the method that it is asked for finished?', py1: 'Java looks for `getLabel()` in ' + one + ', and then in its parent. Does it find one?' };
      case 'label': return { does: 'both', builds: 0, py: 'print(claw.get_label())', jv: 'System.out.println(claw.getLabel());', because: 'The claw machine inherits the finished `get_label()` of `Machine`.',
        no: 'The object exists already, and it is a claw machine. Which class has the `get_label()` that runs for it?', py1: 'Java looks for `getLabel()` in `Claw`, and then in its parent. Does it find one?' };
      case 'promise': return { does: 'both', builds: 0, py: 'print(m.press())', jv: 'System.out.println(m.press());', because: '`Machine` promises a `press()`, and the lines of `Claw` run.',
        no: '`m` names a claw machine. Does `Claw` have a `press()` with lines?', py1: 'Java checks the call against the type `Machine`. Is there a `press()` in that class?' };
      case 'parent': return { does: 'both', builds: 0, at: 'constructor', py: 'super().__init__(label)', jv: 'super(label);', because: 'The constructor of `Machine` sets the label and the coins of the claw machine that is being built.',
        no: 'The object here is a claw machine. Is a second object built, or do lines of `Machine` run for this one?', py1: 'An abstract class has a constructor in both languages. Who would call it, if its children could not?' };
      case 'finished': return { does: 'both', builds: 0, at: 'insert', py: 'super().insert_coin()', jv: 'super.insertCoin();', because: '`insert_coin()` is a finished method of `Machine`, so a child may call it.',
        no: 'An abstract class can hold finished methods. Is `insert_coin()` of `Machine` one of them?', py1: 'Java refuses such a call only when the method has no body. Does `insertCoin()` have one?' };
      case 'places': y = r.int(3, 6); return { does: 'both', builds: 0, empty: y, py: 'shelf = [None] * ' + y, jv: 'Machine[] shelf = new Machine[' + y + '];', because: 'It makes ' + WORDS[y] + ' empty places, and no machine.',
        no: 'What does the line make: machines, or places for them?', py1: 'Look at the brackets after `new Machine`. Are they the brackets that build an object?' };
      case 'plain': return { does: 'none', builds: 0, tries: 1, py: 'extra = ' + plain, jv: 'Machine extra = new ' + plain + ';', because: 'It tries to build an object of `Machine` itself.',
        yes: 'Which class is the object built from? Read the first of the three facts of "Die die must know".', py1: '`Machine` has an abstract method, and its head says `(ABC)`. What does Python do when this line runs?' };
      case 'pairplain': return { does: 'none', builds: 0, tries: 1, py: 'pair = [claw, ' + plain + ']', jv: 'Machine[] pair = { claw, new ' + plain + ' };', because: 'The second thing in `pair` would be an object of `Machine` itself.',
        yes: 'Two things go into `pair`. Which class is the second one built from?', py1: 'Python must build the second thing before it can make `pair`. Can it?' };
      case 'addplain': return { does: 'none', builds: 0, tries: 1, py: 'row.append(' + plain + ')', jv: 'row.add(new ' + plain + ');', because: 'It tries to build an object of `Machine` itself, before anything is put in the list.',
        yes: 'Which class is the new object built from? Read the first of the three facts of "Die die must know".', py1: 'Python must build the object before it can put it in the list. Can it?' };
      case 'askplain': return { does: 'none', builds: 0, tries: 1, py: 'print(' + plain + '.get_label())', jv: 'System.out.println(new ' + plain + '.getLabel());', because: '`get_label()` is finished, but the object that is asked for it cannot be built.',
        yes: 'The method is finished, true. Which class is the object in front of the dot built from?', py1: 'Python must build the object before it can ask for the label. Can it?' };
      case 'coinplain': return { does: 'none', builds: 0, tries: 1, py: plain + '.insert_coin()', jv: 'new ' + plain + '.insertCoin();', because: '`insert_coin()` is finished, but the object that is to take the coin cannot be built.',
        yes: 'The method is finished, true. Which class is the object in front of the dot built from?', py1: 'Python must build the object before a coin can go in. Can it?' };
      case 'ownget': return { does: 'python', builds: 0, py: 'print(m.get_prizes())', jv: 'System.out.println(m.getPrizes());', because: 'The object has the method, and that is enough for Python. Java checks the type of `m`, and `Machine` has no `getPrizes()`.',
        yes: 'Java checks the call against the type of the name. Does `Machine` have a `getPrizes()`?', no: 'Python looks at the object when the line runs. Which kind of machine does `m` name?' };
      case 'superpress': return { does: 'python', builds: 0, at: 'press', py: 'return super().press()', jv: 'return super.press();', because: 'In Python the `press()` of `Machine` has the body `pass`, so the call gives `None`. In Java it has no body to run.',
        yes: 'In the Java of `Machine`, `press()` has no body. Is there anything to run?', no: 'In the Python of `Machine`, `press()` has one line. May a child call it?' };
      case 'narrow': return { does: 'python', builds: 0, py: 'c = m', jv: 'Claw c = m;', because: 'In Python a name has no type. Java sees only that `m` is a `Machine`, and not every machine is a claw machine.',
        yes: 'Java compares the two types. Is every `Machine` a `Claw`?', no: 'In Python a name has no type. Is there anything in this line that could stop it?' };
    }
    throw new Error('no line called ' + id);
  }
  var GOOD = ['name', 'pair', 'add', 'ask'], QUIET = ['label', 'promise', 'parent', 'finished', 'places'], BAD = ['plain', 'pairplain', 'addplain', 'askplain', 'coinplain'], HALF = ['ownget', 'superpress', 'narrow'];
  kind('B3.2.3', {
    id: 'lines', q: 2, land: 1, form: 'Can or not?', tag: 'what a line does with `Machine`', keeps: 'the abstract class',
    list: range(0, 60),
    make: function (r, item) {
      var bad = 1 + item % 2, half = item % 5 < 3 ? 1 : 0, good = Math.min(4 - bad - half, [1, 0, 2, 1][item % 4]), free = labels(r, 8), used = 0;
      var tag = function () { return free[used++]; };
      var ids = r.shuffle(r.sample(BAD, bad).concat(r.sample(HALF, half), r.sample(GOOD, good), r.sample(QUIET, 4 - bad - half - good)));
      var rows = ids.map(function (id) { var x = lineOf(id, r, tag); x.at = x.at || 'statement'; return x; });
      var built = rows.reduce(function (s, x) { return s + x.builds; }, 0), refused = rows.filter(function (x) { return x.does === 'none'; }).length, allowed = rows.filter(function (x) { return x.does !== 'none'; }).length;
      var pairAt = ids.indexOf('pair'), shelf = ids.indexOf('places'), up = ids.indexOf('parent');
      var uses = function (name) { return rows.some(function (x) { return new RegExp('\\b' + name + '\\b').test(x.py.replace(/"[^"]*"/g, '')); }); };
      var fields = rows.map(function (x, i) {
        return pick('line ' + 'ABCD'.charAt(i), DOES_LIST, DOES[x.does], [x.yes ? [DOES.both, x.yes] : null, x.no ? [DOES.none, x.no] : null, x.py1 ? [DOES.python, x.py1] : null]);
      });
      return {
        spec: { rows: rows.map(function (x) { return [x.at, x.py, x.jv]; }) },
        stem: [
          P('Each of these four lines is tried by itself, at its place in a program.' + (uses('claw') || uses('m') ? ' `claw` names a claw machine that was built earlier.' : '') + (uses('m') ? ' `m` names the same machine, and in Java the type of `m` is `Machine`.' : '') + (uses('row') ? ' `row` is a list of machines.' : '')),
          CODE('machine', THE_CLASS),
          TABLE(['', 'the line', 'its place'], rows.map(function (x, i) { return ['**' + 'ABCD'.charAt(i) + '**', twoLines(x.py, x.jv), PLACES[x.at]]; }), null, true)
        ],
        parts: [
          part('What the two languages do with each line', [[fields[0], fields[1]], [fields[2], fields[3]]], { show: [TABLE(['', 'the answer', 'why'], rows.map(function (x, i) { return ['**' + 'ABCD'.charAt(i) + '**', upper(DOES[x.does]) + '.', x.because]; }), null, true)] }),
          part('The lines that Python allows run now, one time each. How many new machines they build', [[num('new machines', built, [
            [built + refused, 'Your number counts a line that Python refuses. Does such a line build anything?'],
            shelf >= 0 ? [built + rows[shelf].empty, 'Line ' + 'ABCD'.charAt(shelf) + ' makes places. Is there a machine in any of them?'] : null,
            up >= 0 ? [built + 1, 'The line in the constructor of `Claw` runs for a machine that is being built already. Does it build one more?'] : null,
            pairAt >= 0 ? [built - 1, 'Count the objects, not the lines. How many does line ' + 'ABCD'.charAt(pairAt) + ' build?'] : null,
            [allowed, 'That many lines are allowed. Which of them call a constructor to build something new?'],
            [built + 1, 'Look for the lines that build an object of a finished kind. The other lines use a machine that is there already.'],
            built ? [0, 'An object of `Claw`, `Ride` or `Chair` is a machine too. Does any allowed line build one?'] : null
          ])]], { why: built ? 'A machine is built only where the name of a finished kind stands in front of the bracket.' : 'No allowed line builds anything: each of them uses an object, a type or an empty place.' })
        ]
      };
    }
  });

  // ---------- question 4: a child that leaves a method out ----------
  // `Machine` gets a second abstract method here, and three short classes write one of the two, both, or another one. Python looks for
  // what is unwritten when an object is built. Java looks at every class that has no `abstract` in its head, built or not
  var SECOND = { hint: ['String', ['"one coin"', '"two coins"', '"ask inside"']], sound: ['String', ['"ding"', '"beep"', '"buzz"']], price: ['int', ['1', '2', '3']] };
  var TRIO = [
    { names: ['Scope', 'NightScope', 'TallScope'], what: 'telescopes', says: ['opens', 'opens wide', 'opens slowly'] },
    { names: ['HockeyTable', 'SmallTable', 'FastTable'], what: 'air hockey tables', says: ['air on', 'soft air on', 'strong air on'] },
    { names: ['Polisher', 'BootPolisher', 'QuietPolisher'], what: 'shoe polishers', says: ['brushes', 'big brushes', 'soft brushes'] },
    { names: ['Vacuum', 'WetVacuum', 'LongVacuum'], what: 'vacuum cleaners for cars', says: ['hums', 'hums low', 'hums long'] },
    { names: ['Hoops', 'LowHoops', 'DoubleHoops'], what: 'basketball games', says: ['balls out', 'small balls out', 'more balls out'] }
  ];
  // the abstract class with its second abstract method under `press()`, in both languages
  function twoPromises(name) {
    var py = PRINTED.py.slice(), jv = PRINTED.jv.slice();
    py.splice(13, 0, '', '    @abstractmethod', '    def ' + name + '(self):', '        pass');
    jv.splice(13, 0, '    public abstract ' + SECOND[name][0] + ' ' + name + '();');
    return { py: py, jv: jv };
  }
  kind('B3.2.3', {
    id: 'left', q: 4, land: 2, form: 'Predict', tag: 'the child', keeps: 'the abstract parent and its promise',
    list: range(0, 60),
    make: function (r, item) {
      var want = ['never', 'built', 'marked', 'never', 'built', 'fine', 'never', 'built', 'marked', 'fine'][item % 10], t = TRIO[Math.floor(item / 12)], second = r.pick(['hint', 'sound', 'price']), two = twoPromises(second);
      var gaps = ['0', '01', '2', '12', '1', '02', '0', '12', '1', '01', '2', '02', '12'][item % 13];   // the places of the unfinished classes
      var c, builds, tries = 0;
      function lacks(i) { var up = c[i].up < 0 ? ['press', second] : lacks(c[i].up); return up.filter(function (m) { return c[i].own.indexOf(m) < 0; }); }
      for (;;) {
        if (++tries > 5000) throw new Error('no such family');
        c = [0, 1, 2].map(function (i) { return { up: i === 0 ? -1 : r.pick(i === 1 ? [0, 0, 0, -1] : [0, 1, 1, -1]), own: r.pick([['press'], ['press'], [second], [second], ['press', second], ['get_label'], ['press', 'get_label']]), marked: false }; });
        var open = [0, 1, 2].filter(function (i) { return lacks(i).length; }), done = [0, 1, 2].filter(function (i) { return !lacks(i).length; });
        if (open.join('') !== gaps || (c[1].up < 0 && c[2].up < 0)) continue;
        if (gaps.charAt(0) === '0' && !done.some(function (i) { return c[i].up >= 0 && lacks(c[i].up).length; })) continue;   // a child finishes what its parent left
        var culprit = want === 'never' || want === 'built' ? r.pick(open) : -1, bad;
        open.forEach(function (i) { c[i].marked = i !== culprit; });
        bad = want === 'built' ? culprit : want === 'marked' ? r.pick(open) : -1;
        builds = r.shuffle(done.concat(bad >= 0 ? [bad] : done.length < 2 ? done : []));
        if ( bad >= 0 && builds[builds.length - 1] === bad && r.bool(0.4)) continue;
        break;
      }
      var name = function (i) { return i < 0 ? 'Machine' : t.names[i]; }, code = function (i) { return '`' + name(i) + '`'; }, both2 = ['press', second];
      var tags = labels(r, builds.length), words = r.shuffle(SECOND[second][1]), py = [], jv = [];
      c.forEach(function (x, i) {
        if (i) { py.push(''); jv.push(''); }
        py.push('class ' + name(i) + '(' + name(x.up) + '):');
        jv.push((x.marked ? 'abstract ' : '') + 'class ' + name(i) + ' extends ' + name(x.up) + ' {');
        x.own.forEach(function (m, j) {
          var back = m === 'press' ? '"' + t.says[i] + '"' : m === second ? words[i] : null, type = m === second ? SECOND[second][0] : 'String', jm = m === 'get_label' ? 'getLabel' : m;
          if (j) { py.push(''); jv.push(''); }
          py.push('    def ' + m + '(self):', '        return ' + (back || 'super().get_label() + "!"'));
          jv.push('    @Override', '    public ' + type + ' ' + jm + '() {', '        return ' + (back || 'super.getLabel() + "!"') + ';', '    }');
        });
        jv.push('}');
      });
      var run = ['print("start")'], jrun = ['System.out.println("start");'];
      builds.forEach(function (i, j) {
        var v = 'abc'.charAt(j), m = r.pick(both2);
        run.push(v + ' = ' + name(i) + '("' + tags[j] + '")', 'print(' + v + '.' + m + '())');
        jrun.push('Machine ' + v + ' = new ' + name(i) + '("' + tags[j] + '");', 'System.out.println(' + v + '.' + m + '());');
      });
      var stop = -1;
      builds.forEach(function (i, j) { if (stop < 0 && lacks(i).length) stop = j; });
      var shown = stop < 0 ? 1 + builds.length : 1 + stop, marked = [0, 1, 2].filter(function (i) { return c[i].marked; }), unmarked = [0, 1, 2].filter(function (i) { return lacks(i).length && !c[i].marked; });
      var SAY = ['none', 'press()', second + '()', 'both'], LINE = 'a line that builds', NONE = 'nothing at all';
      function saidOf(list) { return list.length === 2 ? SAY[3] : list.length ? SAY[1 + both2.indexOf(list[0])] : SAY[0]; }
      function writer(i, m) { for (; i >= 0; i = c[i].up) if (c[i].own.indexOf(m) >= 0) return i; return -1; }
      var fields = c.map(function (x, i) {
        var right = lacks(i);
        return pick(code(i), SAY, saidOf(right), [[], ['press'], [second], both2].map(function (claim) {
          var there = claim.filter(function (m) { return right.indexOf(m) < 0; })[0], gone = right.filter(function (m) { return claim.indexOf(m) < 0; })[0];
          if (there) return [saidOf(claim), writer(i, there) === i ? 'Read the lines of ' + code(i) + ' again, and look for `' + there + '()`.' : code(i) + ' gets the finished methods of every class above it. Does one of them write `' + there + '()`?'];
          return gone ? [saidOf(claim), 'Take the two abstract methods one by one. Look for each in ' + code(i) + ', and then in each class above it. Which of them have lines there?'] : null;
        }));
      });
      var right = unmarked.length ? 'the class ' + name(unmarked[0]) : stop >= 0 ? LINE : NONE, options = t.names.map(function (n) { return 'the class ' + n; }).concat([LINE, NONE]);
      var javaField = pick('the compiler refuses', options, right, options.map(function (o, i) {
        if (o === right) return null;
        if (o === NONE) return [o, unmarked.length ? 'The compiler reads every class, also one that no line builds. Is there an unfinished class with no `abstract` in its head?' : 'One class has the word `abstract` in its head. What may no line do with such a class?'];
        if (o === LINE) return [o, unmarked.length ? 'The compiler reads the classes too. Is every unfinished class marked `abstract` in its head?' : 'Which classes does the program build? Compare them with your answers in (a).'];
        if (!lacks(i).length) return [o, 'Your answers in (a) say what each class still lacks. Is this one unfinished?'];
        return [o, 'This class is unfinished, true. What does the word `abstract` in its head tell the compiler?'];
      }));
      var state = function (i) { return lacks(i).length ? 'unfinished' + (c[i].marked ? ', and marked `abstract` in Java' : '') : 'finished'; };
      var cell = function (i, m) { var w = writer(i, m); return w < 0 ? 'not written' : w === i ? 'its own' : 'from ' + code(w); };
      var stopped = stop >= 0 ? builds[stop] : -1;
      return {
        spec: { second: [second, SECOND[second][0]], machine: two.py, jmachine: two.jv, py: py, java: jv, run: run, jrun: jrun },
        stem: [
          P('In this question `Machine` has a second abstract method, `' + second + '()`. Three classes for ' + t.what + ' follow. Each of them has a constructor too, which only passes the label on, and it is left out here.'),
          { t: 'code', lang: 'python', lines: two.py, java: { lines: two.jv }, fold: '`Machine` with its two abstract methods' },
          both(py, jv, 'The three classes'),
          P(marked.length ? 'In the Java, ' + (marked.length === 1 ? 'only the head of ' + code(marked[0]) + ' has' : 'the heads of ' + code(marked[0]) + ' and ' + code(marked[1]) + ' have') + ' the word `abstract`.' : 'In the Java, none of the three heads has the word `abstract`.'),
          both(run, jrun, 'The program')
        ],
        parts: [
          part('The abstract methods that each class still has not written or inherited', [[fields[0], fields[1]], [fields[2]]], { show: [TABLE(['class', '`press()`', '`' + second + '()`', 'so it is'], c.map(function (x, i) { return [code(i), cell(i, 'press'), cell(i, second), state(i)]; }), null, true)] }),
          part('The screen when the Python program runs', [[num('lines that it shows', shown, [
            stop >= 0 ? [1 + builds.length, 'Python stops at a line that builds an object of an unfinished class. Is there one?'] : null,
            [0, 'Python accepts an unfinished class. When does it look for what is unwritten?'],
            stop >= 0 ? [shown + 1, 'The line that stops the program comes before its own `print`. Does that `print` still run?'] : null,
            stop < 0 ? [1, 'Which objects does the program build? Is one of their classes unfinished?'] : null,
            stop < 0 ? [builds.length, 'The first line of the program prints too.'] : [builds.length + 1 - stop, 'Count the lines that are printed before the stop, not those after it.'],
            [shown - 1, 'The first line of the program prints too.']
          ])]], { why: stop < 0 ? 'Every object that the program builds is of a finished class, so the program runs to its end.' : 'The line that builds ' + code(stopped) + ' stops the program: `' + name(stopped) + '` has no lines for ' + (lacks(stopped).length === 2 ? 'either method' : '`' + lacks(stopped)[0] + '()`') + '.' }),
          part('What the compiler of Java refuses in the same program', [[javaField]], { why: unmarked.length
            ? 'The head of ' + code(unmarked[0]) + ' has no `abstract`, and the class is unfinished. ' + (stop < 0 ? 'Java refuses it, although no line builds it. Python never looks.' : 'Java refuses the class itself, before any line runs.')
            : stop >= 0 ? 'The head of ' + code(stopped) + ' says `abstract`, so the class may stay unfinished. Java refuses the line that builds an object of it.'
              : 'The unfinished ' + (marked.length === 1 ? 'class is' : 'classes are') + ' marked `abstract`, and no line builds an object of ' + (marked.length === 1 ? 'it.' : 'them.') })
        ]
      };
    }
  });

  // ---------- question 5: what the gecko changes in the Python class ----------
  // Two of its five changes leave the class abstract or break it at once, and some programs build finished kinds only. In both cases
  // the question has the same shape, so that "nothing changes" is an answer that has to be found
  var GECKO = {
    abc: { edits: [['(ABC)', '']], say: 'The gecko has rubbed `(ABC)` out of line 3 of the class.' },
    mark: { edits: [['    @abstractmethod', '']], say: 'The gecko has rubbed out line 11 of the class, `@abstractmethod`.' },
    two: { edits: [['(ABC)', ''], ['    @abstractmethod', '']], say: 'The gecko has rubbed `(ABC)` out of line 3 of the class, and all of line 11, `@abstractmethod`.' },
    gone: { edits: [['from abc import ABC, abstractmethod', '']], say: 'The gecko has rubbed out line 1 of the class, which brings the names `ABC` and `abstractmethod` in.' },
    body: { edits: [['        pass', '        return "nothing"']], say: 'The gecko leaves lines 3 and 11 of the class alone. In line 13 it puts `return "nothing"` in the place of `pass`.' }
  };
  kind('B3.2.3', {
    id: 'mark', q: 5, land: 2, form: 'Sabo', tag: 'the mark that the gecko rubs out', keeps: 'the rest of the class', bug: true,
    list: range(0, 60),
    make: function (r, item) {
      var change = ['abc', 'mark', 'body', 'two', 'abc', 'mark', 'body', 'gone', 'abc', 'mark'][item % 10], weak = ['plain', 'child', 'plain', 'none', 'child'][Math.floor(item / 10) % 5];
      if (weak === 'none' && change === 'body') weak = r.pick(['plain', 'child']);
      var acts = r.bool(0.4) ? 3 : 2, at = weak === 'none' ? -1 : r.bool(0.7) ? acts - 1 : r.int(0, acts - 2), kinds = r.shuffle(['Claw', 'Ride', 'Chair']), tags = labels(r, acts), t = TRIO[r.int(0, 4)], cls = t.names[0];
      var run = [], screen = [], stopAt = -1, abstract = change === 'body';
      if (weak === 'child') run.push('class ' + cls + '(Machine):', '    def __init__(self, label):', '        super().__init__(label)', '');
      range(0, acts).forEach(function (i) {
        var coins = r.pick([1, 1, 2, 2, 3]), v = 'abc'.charAt(i), b = BOOK[kinds[i]], more, out;
        if (i === at) { run.push(v + ' = ' + (weak === 'plain' ? 'Machine' : cls) + '("' + tags[i] + '")'); out = 'None'; stopAt = i; }
        else {
          more = b.more(r);
          run.push(v + ' = ' + kinds[i] + '("' + tags[i] + '", ' + more + ')');
          out = kinds[i] === 'Ride' ? more.split('"')[1] : kinds[i] === 'Claw' ? 'slip' : 'kneads';
        }
        for (var c = 0; c < coins; c++) run.push(v + '.insert_coin()');
        run.push('print(' + v + '.get_coins(), ' + v + '.press())');
        screen.push({ coins: coins, out: out, line: coins + ' ' + out });
      });
      var before = at < 0 ? acts : at, now = change === 'gone' ? 0 : abstract ? before : acts, last = now ? screen[now - 1] : null, same = now === before, plain = '`Machine`', who = weak === 'plain' ? 'a plain machine' : 'an object of `' + cls + '`';
      var wrong = [];
      if (!last) wrong.push([screen[0].line, 'Python reads the class before the program. Which name in line 3 does it not know now?'], [screen[acts - 1].line, 'Python reads the class before the program. Which name in line 3 does it not know now?'], ['NameError', 'That is what Python says when it stops. The question asks for a line that the program prints.']);
      else if (last.out === 'None') wrong.push([last.coins + ' nothing', 'The body of this `press()` is `pass`. What does a method give back when it has no return line?'], [last.coins + ' pass', '`pass` is no value: it stands where a line must stand. What does a method give back when it has no return line?'], [last.coins + ', None', 'Nearly. What does `print` put between two values?'],
        [String(last.coins), 'The `print` shows two values. The second is what `press()` gives back.'], ['None', 'The `print` shows two values. The first comes from `get_coins()`.'], ['0 None', 'Coins go in before the `print`. How many?'], now > 1 ? [screen[now - 2].line, 'The program goes on after that line now. What does the next `print` show?'] : null);
      else wrong.push([last.coins + ', ' + last.out, 'Nearly. What does `print` put between two values?'], [last.out, 'The `print` shows two values. The first comes from `get_coins()`.'], [String(last.coins), 'The `print` shows two values. The second is what `press()` gives back.'],
        now < acts ? [screen[now].coins + ' None', 'Python still refuses ' + who + '. Which `print` was the last before that line?'] : null, now < acts ? [screen[now].coins + ' nothing', 'Python still refuses ' + who + '. Which `print` was the last before that line?'] : null);
      var numNow = num('lines that it shows', now, change === 'gone'
        ? [[before, 'Python reads line 3 of the class before any line of the program. Does it know every name there?'], [acts, 'Python reads line 3 of the class before any line of the program. Does it know every name there?'], [1, 'Does any `print` stand before the class?']]
        : abstract ? [[acts, 'Lines 3 and 11 are as before. Is ' + plain + ' still abstract?'], [0, 'Which object does the program build first? Is its class finished?'], [now + 1, 'The line that stops the program comes before its own `print`. Does that `print` still run?'], [now - 1, 'Count every `print` that runs before the stop.']]
          : [[before, 'Python needs `(ABC)` and `@abstractmethod` together to refuse an object. Are both still there?'], [0, 'Does Python stop anywhere now? Read the class as it is after the change.'], [acts - 1, 'Count the `print` lines again. Which of them no longer runs, and why?'], [acts + 1, 'Count the `print` lines again.']]);
      var numBefore = num('lines that it shows', before, [
        [acts, at < 0 ? '' : 'With the class as printed, Python refuses to build one of these objects. Which one?'],
        [0, at === 0 ? '' : 'Python runs the program line by line, until it meets a line that it refuses. What was printed by then?'],
        [before + 1, at < 0 ? 'Count the `print` lines again.' : 'The line that stops the program comes before its own `print`. Does that `print` still run?'],
        [before - 1, at < 0 ? 'Which line would stop the program? Read the name in front of each bracket, and whether that kind has a `press()`.' : 'Count every `print` that runs before the stop.'],
        at === 0 ? [acts - 1, 'After Python stops, does it go on with the next object?'] : null
      ].filter(function (w) { return w && w[1] && w[0] >= 0; }));
      var lastNow = last ? said('the last of them', last.line, wrong.filter(Boolean), true) : K.words('the last of them', ['-', 'nothing'], wrong.filter(Boolean), '-', true);
      return {
        spec: { change: change, run: run },
        stem: [
          P(GECKO[change].say + ' This is the Python class as it is now.'),
          CODE('machine', { edits: GECKO[change].edits }),
          P('With a coin in, the first `press()` gives ' + kinds.slice(0, acts).filter(function (k, i) { return i !== at; }).map(function (k) { return { Claw: '`slip` for a `Claw`', Chair: '`kneads` for a `Chair`', Ride: 'the tune for a `Ride`' }[k]; }).join(', ').replace(/, (?=[^,]*$)/, ' and ') + '.'),
          K.LINES(run, 'The program' + (weak === 'child' ? '. Nobody has written a `press()` for `' + cls + '` yet' : ''))
        ],
        parts: [
          part('The screen with the class as the book prints it, before the gecko came', [[numBefore]], { why: at < 0 ? 'Every kind here writes its own `press()`, so nothing stops the program.' : 'The class is abstract, and ' + (weak === 'plain' ? 'the program tries to build a plain machine' : '`' + cls + '` has no lines for `press()`') + '. Python stops at the line that builds it.' }),
          part('The screen now. If it stays empty, type a dash for the last line', [[numNow], [lastNow]], { show: [TABLE(['', 'as the book prints it', 'now'], range(0, acts).map(function (i) { return ['`print` ' + (i + 1), i < before ? '`' + screen[i].line + '`' : 'not reached', i < now ? '`' + screen[i].line + '`' : 'not reached']; }))],
            why: change === 'gone' ? 'Python stops at line 3 of the class with `NameError: name \'ABC\' is not defined`. Not one line of the program runs.'
              : abstract ? 'The class still says `(ABC)` and `@abstractmethod`. What the body of `press()` holds does not matter: ' + who + ' is refused as before.'
                : at < 0 ? 'The class is no longer abstract, but this program never builds a plain machine or an unfinished kind. So nobody sees the difference yet.'
                  : (change === 'two' ? 'Both marks are gone' : 'One of the two marks is gone') + ', so `Machine` is a class like any other. Python builds ' + who + ', and `press()` runs `pass` and gives `None`.' })
        ]
      };
    }
  });

  // ---------- question 6: from the message back to the change ----------
  // Every message is the real one, of Python 3.13 or of javac 21, for that very program. at: the part of the program where the line stands
  function pyChanges(x) { // id: [at, the line as it was, as it is now (null: gone), the message or null, the hint, why]
    var build = 'TypeError: Can\'t instantiate abstract class ', lack = ' without an implementation for abstract method \'press\'', head = '    def press(self):';
    return {
      noabc: ['machine', 'from abc import ABC, abstractmethod', 'from abc import abstractmethod', 'NameError: name \'ABC\' is not defined', 'The message names a word that Python does not know. Which line should bring that word in?', 'Line 1 no longer brings `ABC` in, and the head of `Machine` needs it.'],
      nomark: ['machine', 'from abc import ABC, abstractmethod', 'from abc import ABC', 'NameError: name \'abstractmethod\' is not defined', 'The message names a word that Python does not know. Which line should bring that word in?', 'Line 1 no longer brings `abstractmethod` in, and the mark above `press()` needs it.'],
      plainhead: ['machine', 'class Machine(ABC):', 'class Machine:', null, '', '`Machine` is no longer abstract. The program builds a finished kind only, so nothing shows it.'],
      rubbed: ['machine', '    @abstractmethod', null, null, '', '`press()` of `Machine` is now a method like any other. `' + x.cls + '` still writes its own.'],
      body: ['machine', '        pass', '        return "nothing"', null, '', 'The body changes, and the mark above it stays. The `press()` of `' + x.cls + '` runs as before.'],
      noparent: ['child', 'class ' + x.cls + '(Machine):', 'class ' + x.cls + ':', 'TypeError: object.__init__() takes exactly one argument (the instance to initialize)', 'The child passes its label on to the constructor above it. Which constructor got it, says the message?', '`' + x.cls + '` no longer names a parent. So `super()` finds `object`, the class above every class, and that one takes no label.'],
      renamed: ['child', head, x.odd ? '    def Press(self):' : '    def pres(self):', build + x.cls + lack, 'The message names the class that was to be built, and the method that it lacks. Which change takes that method from that class?', '`' + x.cls + '` has a method with another name now, and the promised `press()` is unwritten.'],
      noself: ['child', head, '    def press():', 'TypeError: ' + x.cls + '.press() takes 0 positional arguments but 1 was given', 'The call hands over one thing, the object itself. Which head has no place for it?', 'The head has no `self`, and the call still hands the object over.'],
      extra: ['child', head, '    def press(self, n):', 'TypeError: ' + x.cls + '.press() missing 1 required positional argument: \'n\'', 'The call hands over the object and nothing more. Which head asks for more?', 'The head asks for a second value, and the promise of `Machine` has none.'],
      nolabel: ['child', '        super().__init__(label)', '        super().__init__()', 'TypeError: Machine.__init__() missing 1 required positional argument: \'label\'', 'The message names a constructor that did not get a label. Which line calls that constructor?', 'The child calls the constructor of `Machine` and hands no label over.'],
      nosuper: ['child', '        super().__init__(label)', '        pass', 'AttributeError: \'' + x.cls + '\' object has no attribute \'_Machine__coins\'', 'The name at the end is the private `coins` of `Machine`. Which line should have given it to the new object?', 'The constructor of `Machine` never runs, so the object has no `coins` to add to.'],
      callparent: ['child', '        return "' + x.says + '"', '        return super().press()', null, '', 'The body of the abstract `press()` may be called in Python. It is `pass`, so the last line of the program prints `None`.'],
      plain: ['run', 'm = ' + x.cls + '("' + x.label + '")', 'm = Machine("' + x.label + '")', build + 'Machine' + lack, 'The message names the class that was to be built. Which line asks for an object of that class?', 'The line asks for an object of the abstract class itself.'],
      empty: ['run', 'm = ' + x.cls + '("' + x.label + '")', 'm = ' + x.cls + '()', 'TypeError: ' + x.cls + '.__init__() missing 1 required positional argument: \'label\'', 'The message names a constructor that did not get a label. Which line calls that constructor?', 'The line builds the object with no label.']
    };
  }
  function jvChanges(x) {
    var head = '    public String press() {', owe = ' is not abstract and does not override abstract method press() in Machine', made = ' is abstract; cannot be instantiated';
    return {
      headgone: ['machine', 'abstract class Machine {', 'class Machine {', 'Machine' + owe, 'The message names a class that should say `abstract`, or write `press()`. Which class is it, and which change touches its head?', 'The head of `Machine` no longer says `abstract`, and its `press()` has no body.'],
      wordgone: ['machine', '    public abstract String press();', '    public String press();', 'missing method body, or declare abstract', 'The message wants one of two things for a method: lines, or the word `abstract`. Which change leaves it with neither?', 'The method has lost the word `abstract`, and it has no body either.'],
      bodyadded: ['machine', '    public abstract String press();', '    public abstract String press() { return "nothing"; }', 'abstract methods cannot have a body', 'The message is about a method that has the word `abstract` and lines as well. Which change makes one?', 'The word `abstract` promises that there are no lines, and here they are.'],
      order: ['machine', '    public abstract String press();', '    abstract public String press();', null, '', 'The two words may stand in either order.'],
      finished: ['machine', '    public abstract String press();', '    public String press() { return "nothing"; }', null, '', 'An abstract class may have finished methods only. The `press()` of `' + x.cls + '` runs as before.'],
      renamed: ['child', head, x.odd ? '    public String Press() {' : '    public String pres() {', x.cls + owe, 'The message names a class that should say `abstract`, or write `press()`. Which change takes that method from that class?', '`' + x.cls + '` has a method with another name now, and the promised `press()` is unwritten.'],
      notpublic: ['child', head, '    String press() {', 'press() in ' + x.cls + ' cannot override press() in Machine', 'The message sets the two `press()` side by side. What did the one of the child lose?', 'The child\'s `press()` is no longer `public`, and the one of `Machine` is.'],
      childabstract: ['child', 'class ' + x.cls + ' extends Machine {', 'abstract class ' + x.cls + ' extends Machine {', x.cls + made, '"Instantiated" is the exam\'s word for "built". Which class does the message name, and which change marks that class?', 'The child itself is marked `abstract` now, so no line may build an object of it.'],
      superpress: ['child', '        return "' + x.says + '";', '        return super.press();', 'abstract method press() in Machine cannot be accessed directly', 'The message is about a call of a method that has no lines. Which change makes such a call?', 'The line calls the `press()` of `Machine`, and that one has no body.'],
      nolabel: ['child', '        super(label);', '        super();', 'constructor Machine in class Machine cannot be applied to given types;', 'The message names the constructor that got the wrong values. Which line calls that constructor?', 'The child calls the constructor of `Machine` and hands no label over.'],
      nocheck: ['child', '    @Override', null, null, '', 'The line only asks the compiler for a check. The child still writes `press()`.'],
      plain: ['run', 'Machine m = new ' + x.cls + '("' + x.label + '");', 'Machine m = new Machine("' + x.label + '");', 'Machine' + made, '"Instantiated" is the exam\'s word for "built". Which class does the message name, and which line asks for an object of it?', 'The line asks for an object of the abstract class itself.'],
      owntype: ['run', 'Machine m = new ' + x.cls + '("' + x.label + '");', x.cls + ' m = new ' + x.cls + '("' + x.label + '");', null, '', 'The name `m` has the type of the child now, and that class has both methods that the program calls.'],
      empty: ['run', 'Machine m = new ' + x.cls + '("' + x.label + '");', 'Machine m = new ' + x.cls + '();', 'constructor ' + x.cls + ' in class ' + x.cls + ' cannot be applied to given types;', 'The message names the constructor that got the wrong values. Which line calls that constructor?', 'The line builds the object with no label.']
    };
  }
  // messages that look alike, so that the names in them have to be read
  var BUILT = 'The message names the class that was to be built. Which class does the program build after this change?', FAULT = 'The message begins with the class that is at fault. In which class is this change?';
  var CALLED = 'The message names the class of a constructor. Does this line call that one, or another?', BROUGHT = 'Two names come in on line 1. Which of them does the message give?', BODY = 'Is there too much in the method after this change, or too little?';
  var ALIKE = {
    python: { renamed: BUILT, plain: BUILT, nolabel: CALLED, empty: CALLED, noabc: BROUGHT, nomark: BROUGHT,
      noself: 'The message counts what the head asks for and what the call gave. Which of the two is too much?', extra: 'The message says what is missing in the call. Does this change ask for more, or for less?' },
    java: { headgone: FAULT, renamed: FAULT, childabstract: BUILT, plain: BUILT, nolabel: CALLED, empty: CALLED, wordgone: BODY, bodyadded: BODY }
  };
  var TWINS = { python: [['renamed', 'plain'], ['nolabel', 'empty'], ['noself', 'extra'], ['noabc', 'nomark'], ['noparent', 'nosuper']], java: [['headgone', 'renamed'], ['childabstract', 'plain'], ['nolabel', 'empty'], ['wordgone', 'bodyadded'], ['superpress', 'notpublic']] };
  kind('B3.2.3', {
    id: 'message', q: 6, land: 2, form: 'Gostan', tag: 'the direction', keeps: 'one change at a time',
    list: range(0, 60),
    make: function (r, item) {
      var java = item % 2 === 1, t = TRIO[Math.floor(item / 2) % 5], x = { cls: t.names[0], says: t.says[0], label: labels(r, 1)[0], odd: r.bool() }, all = java ? jvChanges(x) : pyChanges(x);
      var twins = TWINS[java ? 'java' : 'python'], first = twins[Math.floor(item / 10) % 5], rest = r.shuffle([].concat.apply([], twins.filter(function (w) { return w !== first; })));
      var silent = r.pick(Object.keys(all).filter(function (id) { return !all[id][3]; })), loud = first.concat(rest.slice(0, 2)), shown = r.shuffle([first[0], first[1], rest[0]]);
      var ids = r.shuffle(loud.concat([silent])), L = ['A', 'B', 'C', 'D', 'E'], letter = function (id) { return L[ids.indexOf(id)]; };
      var child = java
        ? ['class ' + x.cls + ' extends Machine {', '    public ' + x.cls + '(String label) {', '        super(label);', '    }', '', '    @Override', '    public String press() {', '        return "' + x.says + '";', '    }', '}']
        : ['class ' + x.cls + '(Machine):', '    def __init__(self, label):', '        super().__init__(label)', '', '    def press(self):', '        return "' + x.says + '"'];
      var run = java ? ['Machine m = new ' + x.cls + '("' + x.label + '");', 'm.insertCoin();', 'System.out.println(m.press());'] : ['m = ' + x.cls + '("' + x.label + '")', 'm.insert_coin()', 'print(m.press())'];
      var PLACE = { machine: '`Machine`', child: '`' + x.cls + '`', run: 'the program' };
      var fields = shown.map(function (id, i) { return [pick('message ' + (i + 1), L, letter(id), L.filter(function (c) { return c !== letter(id); }).map(function (c) {
          var like = twins.some(function (w) { return w.indexOf(id) >= 0 && w.indexOf(ids[L.indexOf(c)]) >= 0; });
          return [c, like && ALIKE[java ? 'java' : 'python'][id] || all[id][4]];
        }))]; });
      var quiet = pick('no message', L, letter(silent), L.filter(function (c) { return c !== letter(silent); }).map(function (c) { return [c, 'After that change something in the program cannot be done. After which change can the object still be built, and does every call still find its method?']; }));
      return {
        spec: { lang: java ? 'java' : 'python', cls: x.cls, child: child, run: run, changes: ids.map(function (id) { return all[id].slice(0, 3); }), said: shown.map(function (id) { return all[id][3]; }) },
        stem: [
          P('This ' + (java ? 'Java' : 'Python') + ' program uses `' + x.cls + '`, a finished child of `Machine`. Somebody made five changes to it, one at a time, and put each line right again before the next change.'),
          CODE('machine', THE_CLASS),
          { t: 'code', lang: java ? 'java' : 'python', lines: child.concat([''], run), cap: 'The child, and the program' + (java ? ' in `main`' : '') },
          TABLE(['', 'in', 'the line as it was', 'after the change'], ids.map(function (id) { return ['**' + letter(id) + '**', PLACE[all[id][0]], '`' + all[id][1].trim() + '`', all[id][2] === null ? 'rubbed out' : '`' + all[id][2].trim() + '`']; }), 'The five changes', true),
          TABLE(['', java ? 'the compiler said' : 'Python said'], shown.map(function (id, i) { return ['**' + (i + 1) + '**', '`' + all[id][3] + '`']; }), 'Three of the messages' + (java ? ', each the first line that the compiler gave' : ''))
        ],
        parts: [
          part('The change that each message answers', fields, { show: [TABLE(['', 'why'], ids.map(function (id) { return ['**' + letter(id) + '**', all[id][5]]; }), 'What each change does')] }),
          part('The change after which the program runs to its end without a message', [[quiet]], { why: 'Change ' + letter(loud.filter(function (id) { return shown.indexOf(id) < 0; })[0]) + ' gives a message too, and it is not among the three.' })
        ]
      };
    }
  });

  // ---------- question 7: a button with a stock ----------
  // Three orders of the same tests: sold out keeps the coin, sold out uses the coin, or the stock is looked at first. One line of the
  // child's press() is missing, and then the button is pressed four times
  var SELLS = [
    { cls: 'CapBox', a: 'A machine at the pool sells swim caps.', attr: 'caps', one: 'cap' },
    { cls: 'ShuttleBox', a: 'A machine in the badminton hall sells shuttlecocks, a tube at a time.', attr: 'tubes', one: 'tube' },
    { cls: 'SoapBox', a: 'A machine in the laundrette sells detergent, a pack at a time.', attr: 'packs', one: 'pack' },
    { cls: 'PlugBox', a: 'A machine in the study room sells earplugs, a pair at a time.', attr: 'pairs', one: 'pair' },
    { cls: 'PonchoBox', a: 'A machine at the bus stop sells rain ponchos.', attr: 'ponchos', one: 'poncho' }
  ];
  // rule: [the box at a press, what press() gives, what changes]
  function takes(k) { return ['an unused coin, and a ' + k.one + ' left', '`' + k.one + '`', 'one coin is used, and one ' + k.one + ' leaves the box']; }
  var ORDERS = {
    keeps: { steps: ['coin', 'stock', 'use', 'take'], rule: function (k) { return [['no unused coin', '`no coin`', 'nothing'], ['an unused coin, but no ' + k.attr + ' left', '`sold out`', 'nothing, so the coin stays unused'], takes(k)]; } },
    uses: { steps: ['coin', 'use', 'stock', 'take'], rule: function (k) { return [['no unused coin', '`no coin`', 'nothing'], ['an unused coin, but no ' + k.attr + ' left', '`sold out`', 'one coin is used'], takes(k)]; } },
    first: { steps: ['stock', 'coin', 'use', 'take'], rule: function (k) { return [['no ' + k.attr + ' left, with a coin or without', '`sold out`', 'nothing'], ['a ' + k.one + ' left, but no unused coin', '`no coin`', 'nothing'], takes(k)]; } }
  };
  function buttonLines(k, order) { // the lines of press() in both languages, and the place of each step
    var py = ['    def press(self):'], jv = ['    @Override', '    public String press() {'], at = {};
    ORDERS[order].steps.forEach(function (step) {
      if (step === 'coin') { at.coin = [py.length, jv.length]; py.push('        if self.__used == self.get_coins():', '            return "no coin"'); jv.push('        if (used == getCoins()) {', '            return "no coin";', '        }'); }
      if (step === 'stock') { at.stock = [py.length, jv.length]; py.push('        if self.__' + k.attr + ' == 0:', '            return "sold out"'); jv.push('        if (' + k.attr + ' == 0) {', '            return "sold out";', '        }'); }
      if (step === 'use') { at.use = [py.length, jv.length]; py.push('        self.__used += 1'); jv.push('        used++;'); }
      if (step === 'take') { at.take = [py.length, jv.length]; py.push('        self.__' + k.attr + ' -= 1'); jv.push('        ' + k.attr + '--;'); }
    });
    py.push('        return "' + k.one + '"'); jv.push('        return "' + k.one + '";', '    }');
    return { py: py, jv: jv, at: at };
  }
  // every way of writing the missing line that the page takes, in both languages
  function gapForms(gap, attr) {
    var out = [], pyCoins = ['self.get_coins()', 'super().get_coins()'], jvCoins = ['getCoins()', 'this.getCoins()', 'super.getCoins()'];
    if (gap === 'coin') {
      pyCoins.forEach(function (c) { ['self.__used == ' + c, c + ' == self.__used', 'self.__used >= ' + c, c + ' <= self.__used', c + ' - self.__used == 0', c + ' - self.__used <= 0', c + ' - self.__used < 1'].forEach(function (t) { out.push('if ' + t + ':', 'if (' + t + '):'); }); });
      jvCoins.forEach(function (c) { ['used', 'this.used'].forEach(function (u) { [u + ' == ' + c, c + ' == ' + u, u + ' >= ' + c, c + ' <= ' + u, c + ' - ' + u + ' == 0', c + ' - ' + u + ' <= 0', c + ' - ' + u + ' < 1'].forEach(function (t) { out.push('if (' + t + ') {'); }); }); });
    } else if (gap === 'stock') {
      var s = 'self.__' + attr;
      [s + ' == 0', '0 == ' + s, s + ' <= 0', s + ' < 1'].forEach(function (t) { out.push('if ' + t + ':', 'if (' + t + '):'); });
      out.push('if not ' + s + ':');
      [attr, 'this.' + attr].forEach(function (a) { [a + ' == 0', '0 == ' + a, a + ' <= 0', a + ' < 1'].forEach(function (t) { out.push('if (' + t + ') {'); }); });
    } else {
      var name = gap === 'use' ? 'used' : attr, sign = gap === 'use' ? '+' : '-', own = 'self.__' + name;
      out.push(own + ' ' + sign + '= 1', own + ' = ' + own + ' ' + sign + ' 1');
      [name, 'this.' + name].forEach(function (a) { out.push(a + sign + sign + ';', sign + sign + a + ';', a + ' ' + sign + '= 1;', a + ' = ' + a + ' ' + sign + ' 1;'); });
      out.push('this.' + name + ' = ' + name + ' ' + sign + ' 1;');
    }
    return out;
  }
  var GAP_SAYS = { coin: 'no coin', stock: 'sold out' };
  function gapTraps(gap, k) {
    var s = 'self.__' + k.attr, a = k.attr, turn = 'Read the line after the gap. In which case should it run?';
    if (gap === 'coin') return [
      ['if self.get_coins() == 0:', 'That works until the first ' + k.one + ' is sold. `get_coins()` never goes down. Which attribute says how many coins are used?'], ['if (getCoins() == 0) {', 'That works until the first ' + k.one + ' is sold. `getCoins()` never goes down. Which attribute says how many coins are used?'],
      ['if self.__used == self.__coins:', '`coins` is private to `Machine`, and a line of the child cannot name it. Which method gives it?'], ['if self.__coins == self.__used:', '`coins` is private to `Machine`, and a line of the child cannot name it. Which method gives it?'], ['if (used == coins) {', '`coins` is private to `Machine`, and a line of the child cannot name it. Which method gives it?'], ['if (coins == used) {', '`coins` is private to `Machine`, and a line of the child cannot name it. Which method gives it?'],
      ['if self.__used != self.get_coins():', turn], ['if self.__used < self.get_coins():', turn], ['if (used != getCoins()) {', turn], ['if (used < getCoins()) {', turn], ['if self.__used > self.get_coins():', 'Can more coins be used than went in? Think of the moment when none is left.'], ['if (used > getCoins()) {', 'Can more coins be used than went in? Think of the moment when none is left.'],
      ['if self.__used == 0:', 'That asks whether any coin was used so far. The press needs a coin that is still unused.'], ['if (used == 0) {', 'That asks whether any coin was used so far. The press needs a coin that is still unused.'], ['if self.__used = self.get_coins():', 'Nearly. One sign gives a value to a name. Which sign compares?'], ['if (used = getCoins()) {', 'Nearly. One sign gives a value to a name. Which sign compares?']];
    if (gap === 'stock') return [
      ['if ' + s + ' > 0:', turn], ['if ' + s + ' != 0:', turn], ['if (' + a + ' > 0) {', turn], ['if (' + a + ' != 0) {', turn], ['if ' + s + ' == 1:', 'With one left, a press can still sell it. When is the box sold out?'], ['if (' + a + ' == 1) {', 'With one left, a press can still sell it. When is the box sold out?'],
      ['if ' + s + ' < 0:', 'The number never goes below 0. Which number says that none is left?'], ['if (' + a + ' < 0) {', 'The number never goes below 0. Which number says that none is left?'], ['if ' + s + ' = 0:', 'Nearly. One sign gives a value to a name. Which sign compares?'], ['if (' + a + ' = 0) {', 'Nearly. One sign gives a value to a name. Which sign compares?'],
      ['if self.get_coins() == 0:', 'That asks about the coins. Which attribute holds the stock?'], ['if (getCoins() == 0) {', 'That asks about the coins. Which attribute holds the stock?']];
    if (gap === 'use') return [
      ['self.__used -= 1', 'The attribute counts the coins that presses have used. Does it go up or down here?'], ['used--;', 'The attribute counts the coins that presses have used. Does it go up or down here?'], ['self.__coins -= 1', '`coins` is private to `Machine`, and a line of the child cannot name it. Which attribute of the child keeps the count?'], ['coins--;', '`coins` is private to `Machine`, and a line of the child cannot name it. Which attribute of the child keeps the count?'],
      ['self.__used = 1', 'That is right for the first coin only. What about the next one?'], ['used = 1;', 'That is right for the first coin only. What about the next one?'], ['self.__used++', 'Python has no `++`. How does Python add 1 to an attribute?'], [s + ' -= 1', 'That line stands in the listing already. What else changes at a press like this?'], [a + '--;', 'That line stands in the listing already. What else changes at a press like this?']];
    return [
      [s + ' += 1', 'One ' + k.one + ' leaves the box. Does the number go up or down?'], [a + '++;', 'One ' + k.one + ' leaves the box. Does the number go up or down?'], [s + ' = 0', 'One ' + k.one + ' leaves the box, not all of them.'], [a + ' = 0;', 'One ' + k.one + ' leaves the box, not all of them.'], [s + '--', 'Python has no `--`. How does Python take 1 off an attribute?'],
      ['self.__used += 1', 'That line stands in the listing already. What else changes when a ' + k.one + ' is sold?'], ['used++;', 'That line stands in the listing already. What else changes when a ' + k.one + ' is sold?'], ['self.__used -= 1', 'That attribute counts the used coins. Which one holds the stock?'], ['used--;', 'That attribute counts the used coins. Which one holds the stock?']];
  }
  kind('B3.2.3', {
    id: 'button', q: 7, land: 2, form: 'Zhng it', tag: 'the child', keeps: 'the parent, and the test for a coin',
    list: range(0, 60),
    make: function (r, item) {
      var k = SELLS[Math.floor(item / 12)], order = ['keeps', 'uses', 'first'][item % 3], gap = ['coin', 'use', 'stock', 'take'][Math.floor(item / 3) % 4], b = buttonLines(k, order), start, steps, rows, want = { out: r.bool(0.7), dry: r.bool(0.75) }, tries = 0;
      function day() { // what each step does
        var s = { coins: 0, used: 0, left: start };
        return steps.map(function (n) {
          var gives = null, test;
          if (n > 0) s.coins += n;
          else ORDERS[order].steps.forEach(function (step) {
            if (gives) return;
            if (step === 'coin' && s.used === s.coins) gives = 'no coin';
            if (step === 'stock' && s.left === 0) gives = 'sold out';
            if (gives) test = step;
            if (step === 'use') s.used += gives ? 0 : 1;
            if (step === 'take' && !gives) { s.left -= 1; gives = k.one; }
          });
          return { n: n, gives: gives, test: test, coins: s.coins, used: s.used, left: s.left };
        });
      }
      for (;;) {
        if (++tries > 5000) throw new Error('no such day');
        start = want.out ? r.int(1, 2) : r.int(3, 9); steps = [];
        var presses = 0;
        while (presses < 4) { if (steps.length === 0 ? r.bool(0.6) : steps[steps.length - 1] === 0 && r.bool(0.4)) steps.push(r.pick([1, 1, 2, 3])); else { steps.push(0); presses += 1; } }
        rows = day();
        var given = rows.filter(function (x) { return x.gives; }).map(function (x) { return x.gives; }), goes = steps.length - 4;
        if (goes < 2 || goes > 3 || given.indexOf(k.one) < 0 || (given.indexOf('sold out') >= 0) !== want.out || (given.indexOf('no coin') >= 0) !== want.dry) continue;
        if (want.out && !want.dry && given.filter(function (g) { return g === k.one; }).length > 3) continue;
        break;
      }
      var pressed = rows.filter(function (x) { return x.gives; }), end = rows[rows.length - 1], lost = pressed.filter(function (x) { return x.gives === 'sold out'; }).length, sold = pressed.filter(function (x) { return x.gives === k.one; }).length, GIVES = ['no coin', 'sold out', k.one];
      var count = 'How many coins are unused at this press? Count those that went in, and those that earlier presses used.', stockLeft = 'How many ' + k.attr + ' did the box start with, and how many have left it?';
      var fields = pressed.map(function (x, i) {
        var wrong = x.gives === 'no coin' ? [[k.one, count], ['sold out', order === 'first' ? 'This `press()` looks at the stock first. Is a ' + k.one + ' left?' : 'Which test comes first in this `press()`?']]
          : x.gives === 'sold out' ? [[k.one, stockLeft], ['no coin', order === 'first' ? 'Which test comes first in this `press()`?' : count]]
            : [['no coin', count], ['sold out', stockLeft]];
        return pick('press ' + 'ABCD'.charAt(i), GIVES, x.gives, wrong);
      });
      // the class, with the gap in both languages
      var at = b.at[gap], full = b.py[at[0]].trim(), py = b.py.slice(), jv = b.jv.slice();
      py[at[0]] = '        ___'; jv[at[1]] = '        ___';
      var pyAll = ['class ' + k.cls + '(Machine):', '    def __init__(self, label, ' + k.attr + '):', '        super().__init__(label)', '        self.__' + k.attr + ' = ' + k.attr, '        self.__used = 0', ''].concat(py);
      var jvAll = ['class ' + k.cls + ' extends Machine {', '    private int ' + k.attr + ';', '    private int used = 0;', '', '    public ' + k.cls + '(String label, int ' + k.attr + ') {', '        super(label);', '        this.' + k.attr + ' = ' + k.attr + ';', '    }', ''].concat(jv, ['}']);
      var code = both(pyAll, jvAll, '`' + k.cls + '`, with one line missing');
      code.mark = [7 + at[0]]; code.java.mark = [10 + at[1]];
      var label = labels(r, 1)[0], letter = 0, name = function () { return '**' + 'ABCD'.charAt(letter++) + '**'; };
      var shown = steps.map(function (n) { return [n ? K.many(n, 'coin goes', 'coins go') + ' in' : 'the button is pressed', n ? '\u2212' : name()]; });
      var unused = end.coins - end.used;
      return {
        spec: { cls: k.cls, attr: k.attr, one: k.one, order: order, gap: gap, py: pyAll, java: jvAll, start: start, steps: steps },
        stem: [
          P(k.a + ' Its class is a child of `Machine`, and `used` counts the coins that presses have used. The button follows the rule in the first table.'),
          TABLE(['the box at a press', '`press()` gives', 'what changes'], ORDERS[order].rule(k)),
          CODE('machine', THE_CLASS),
          code,
          TABLE(['what happens', '`press()` gives'], shown, 'A new box: `' + k.cls + '("' + label + '", ' + start + ')`')
        ],
        parts: [
          part('The missing line, in Python or in Java', [[typedCode('the line', gapForms(gap, k.attr), gapTraps(gap, k), full)]], { why: gap === 'coin' ? 'No unused coin is left when `used` has caught up with `get_coins()`.' : gap === 'stock' ? 'The next line gives `sold out`, so the test asks whether the stock is at 0.' : gap === 'use' ? 'The coin of this press is used now, so `used` goes up by 1.' : 'One ' + k.one + ' leaves the box, so the stock goes down by 1.' }),
          part('What each press gives', [[fields[0], fields[1]], [fields[2], fields[3]]], { show: [TABLE(['', '`press()`', 'coins in', '`used`', '`' + k.attr + '`'], [['new box', '\u2212', '0', '0', String(start)]].concat(rows.map(function (x) { return [x.n ? K.many(x.n, 'coin', 'coins') : 'press ' + 'ABCD'.charAt(pressed.indexOf(x)), x.gives ? '`' + x.gives + '`' : '\u2212', String(x.coins), String(x.used), String(x.left)]; })), 'The box after each row. The coins in are what `get_coins()` gives')] }),
          part('The coins after the last row', [[
            num('`get_coins()`', end.coins, [[unused, 'No line of `Machine` takes a coin off again. What does `get_coins()` count?'], [end.used, 'That many coins are used. `get_coins()` counts every coin that went in.'], [end.coins - 1, 'Add up the coins of every row, also where two or three go in together.'], [end.coins + 1, 'Add up the coins of every row.']]),
            num('coins that no press has used', unused, [
              lost && order === 'uses' ? [end.coins - sold, 'In this `press()`, is the coin used before the stock is tested, or after it?'] : null,
              lost && order !== 'uses' ? [Math.max(0, end.coins - sold - lost), 'What happens to the coin at a press that gives `sold out`? Read the rule again.'] : null,
              [end.coins, 'Some presses used a coin. How many?'], [end.used, 'That many coins are used. How many went in?'], [unused + 1, 'Go through the presses one by one. Which of them used a coin?'], unused ? [0, 'Count the coins that went in, and take off those that presses used.'] : null])
          ]], { why: 'The child cannot take a coin off `coins`: that attribute is private to `Machine`. So it counts in `used`, and the unused coins are `get_coins()` minus `used`.' })
        ]
      };
    }
  });

  // ---------- question 8: the same family in the other language ----------
  // Five small families that are neither machines nor money boxes. Half of the questions go from Python to Java, and half the other way
  var HOME = [
    { cls: 'Pen', what: 'pens', attr: 'colour', type: 'String', vals: ['"blue"', '"black"', '"red"'], py: 'refill_with', jv: 'refillWith', back: 'String', kids: [['BallPen', '"a new tube"'], ['FountainPen', '"more ink"']] },
    { cls: 'Shoe', what: 'shoes', attr: 'size', type: 'int', vals: ['38', '41', '43'], py: 'close_it', jv: 'closeIt', back: 'String', kids: [['LaceShoe', '"tie a bow"'], ['StrapShoe', '"press the strap"']] },
    { cls: 'Window', what: 'windows', attr: 'room', type: 'String', vals: ['"kitchen"', '"study"', '"bedroom"'], py: 'let_air_in', jv: 'letAirIn', back: 'String', kids: [['LouvreWindow', '"turn the handle"'], ['SlidingWindow', '"push it aside"']] },
    { cls: 'Tap', what: 'water taps', attr: 'place', type: 'String', vals: ['"canteen"', '"laboratory"', '"field"'], py: 'start_water', jv: 'startWater', back: 'String', kids: [['LeverTap', '"lift the lever"'], ['SensorTap', '"hold a hand under it"']] },
    { cls: 'Racket', what: 'rackets', attr: 'tension', type: 'int', vals: ['22', '24', '26'], py: 'weight_in_grams', jv: 'weightInGrams', back: 'int', kids: [['BadmintonRacket', '85'], ['SquashRacket', '130']] }
  ];
  function homeCode(f, kid, val) { // the whole program in both languages: [the name of the line or null, the line]
    var big = upper(f.attr), own = f.cls.charAt(0).toLowerCase();
    return {
      py: [[null, 'from abc import ABC, abstractmethod'], [null, ''], ['head', 'class ' + f.cls + '(ABC):'], [null, '    def __init__(self, ' + f.attr + '):'], [null, '        self.__' + f.attr + ' = ' + f.attr], [null, ''], [null, '    def get_' + f.attr + '(self):'], [null, '        return self.__' + f.attr], [null, ''],
        ['mark', '    @abstractmethod'], ['promise', '    def ' + f.py + '(self):'], ['pass', '        pass'], [null, ''], ['child', 'class ' + kid[0] + '(' + f.cls + '):'], [null, '    def __init__(self, ' + f.attr + '):'], ['super', '        super().__init__(' + f.attr + ')'], [null, ''],
        ['own', '    def ' + f.py + '(self):'], [null, '        return ' + kid[1]], [null, ''], ['build', own + ' = ' + kid[0] + '(' + val + ')'], ['call', 'print(' + own + '.' + f.py + '())']],
      jv: [['head', 'abstract class ' + f.cls + ' {'], [null, '    private ' + f.type + ' ' + f.attr + ';'], [null, ''], [null, '    public ' + f.cls + '(' + f.type + ' ' + f.attr + ') {'], [null, '        this.' + f.attr + ' = ' + f.attr + ';'], [null, '    }'], [null, ''], [null, '    public ' + f.type + ' get' + big + '() {'], [null, '        return ' + f.attr + ';'], [null, '    }'], [null, ''],
        ['promise', '    public abstract ' + f.back + ' ' + f.jv + '();'], [null, '}'], [null, ''], ['child', 'class ' + kid[0] + ' extends ' + f.cls + ' {'], [null, '    public ' + kid[0] + '(' + f.type + ' ' + f.attr + ') {'], ['super', '        super(' + f.attr + ');'], [null, '    }'], [null, ''],
        [null, '    @Override'], ['own', '    public ' + f.back + ' ' + f.jv + '() {'], [null, '        return ' + kid[1] + ';'], [null, '    }'], [null, '}'], [null, ''], ['build', f.cls + ' ' + own + ' = new ' + kid[0] + '(' + val + ');'], ['call', 'System.out.println(' + own + '.' + f.jv + '());']]
    };
  }
  // one line in the other language: the forms that the page takes, and the traps
  function toJava(id, f, kid, val) {
    var C = f.cls, K1 = kid[0], t = f.back, other = t === 'int' ? 'String' : 'int', m = f.jv, v = C.charAt(0).toLowerCase(), a = f.attr, type = 'Look at what the `' + f.py + '()` of the child gives back. Which type is that?', name = 'Nearly. How does Java write a name of several words?';
    if (id === 'head') return [['abstract class ' + C + ' {', 'public abstract class ' + C + ' {', 'abstract public class ' + C + ' {'], [
      ['class ' + C + ' {', 'This head lets a program build a plain `' + C + '`. Which word does Java put in front, where Python writes `(ABC)`?'], ['public class ' + C + ' {', 'This head lets a program build a plain `' + C + '`. Which word does Java use, where Python writes `(ABC)`?'],
      ['class ' + C + '(ABC) {', 'That is how Python writes it. Java puts one word in front of `class`.'], ['class ' + C + '(ABC):', 'That is the Python line itself. Java puts one word in front of `class`, and no brackets after the name.'], ['class ' + C + ' extends ABC {', 'Java has no class `ABC`. It puts one word in front of `class`.'],
      ['abstract ' + C + ' {', 'Nearly. One word is missing that the head of every class has.'], ['class abstract ' + C + ' {', 'Nearly. Change the order of the two words.'], ['interface ' + C + ' {', '`' + C + '` keeps an attribute and has a finished method. Which word makes a class that nobody can build?'],
      ['abstract class ' + C + ':', 'That colon is Python\'s. What opens the lines of a class in Java?'], ['Abstract class ' + C + ' {', 'Nearly. Java is strict about capital letters.']]];
    if (id === 'promise') return [['public abstract ' + t + ' ' + m + '();', 'abstract public ' + t + ' ' + m + '();', 'abstract ' + t + ' ' + m + '();', 'protected abstract ' + t + ' ' + m + '();', 'abstract protected ' + t + ' ' + m + '();'], [
      ['public ' + t + ' ' + m + '();', 'With this head the compiler expects lines. Which word says that each child writes them?'], ['public abstract ' + t + ' ' + m + '() {', 'In Java an abstract method has no lines. What ends its head?'], ['public abstract ' + t + ' ' + m + '() {}', 'In Java an abstract method has no lines, not even empty ones. What ends its head?'],
      ['public abstract void ' + m + '();', type], ['public abstract ' + other + ' ' + m + '();', type], ['public abstract ' + m + '();', 'Nearly. In Java a head also names the type that comes back.'], ['public abstract ' + t + ' ' + m + '(self);', 'Java has no `self` in the brackets.'],
      ['public abstract ' + t + ' ' + f.py + '();', name], ['@abstractmethod public ' + t + ' ' + m + '();', 'That mark is Python\'s. Java writes one word inside the head.'], ['@abstractmethod', 'That mark is Python\'s. Java writes one head, with a word in it, for the three lines.']]];
    if (id === 'child') return [['class ' + K1 + ' extends ' + C + ' {', 'public class ' + K1 + ' extends ' + C + ' {'], [
      ['class ' + K1 + '(' + C + ') {', 'That is how Python names the parent. Which word does Java write between the two names?'], ['class ' + K1 + '(' + C + '):', 'That is the Python line itself. Which word does Java write between the two names?'], ['class ' + K1 + ' implements ' + C + ' {', 'That word is for an interface, and `' + C + '` is a class. Which word names a parent class?'],
      ['class ' + C + ' extends ' + K1 + ' {', 'The child stands first. Which of the two is a kind of the other?'], ['abstract class ' + K1 + ' extends ' + C + ' {', 'The program builds a `' + K1 + '` further down. Which word forbids that?'], ['class ' + K1 + ' inherits ' + C + ' {', 'Nearly. Java has another word for "is a child of".'],
      ['class ' + K1 + ' {', 'The Python line names a parent too. How does Java name it?'], ['class ' + K1 + ' extends ' + C + ':', 'That colon is Python\'s. What opens the lines of a class in Java?']]];
    if (id === 'own') return [['public ' + t + ' ' + m + '() {', '@Override public ' + t + ' ' + m + '() {'], [
      [t + ' ' + m + '() {', 'Nearly. The promise of `' + C + '` can be called from everywhere, and a child may not take that away. Which word is missing?'], ['public abstract ' + t + ' ' + m + '() {', 'The child says what to do, so its method has lines. Which word must go?'], ['public abstract ' + t + ' ' + m + '();', 'The child says what to do, so its method has lines. Which word must go, and what opens the lines?'],
      ['public void ' + m + '() {', type], ['public ' + other + ' ' + m + '() {', type], ['public ' + m + '() {', 'Nearly. In Java a head also names the type that comes back.'], ['public ' + t + ' ' + m + '(self) {', 'Java has no `self` in the brackets.'], ['public ' + t + ' ' + f.py + '() {', name],
      ['def ' + f.py + '(self):', 'That is the Python line itself. Java has no `def`, and it names the type that comes back.'], ['@Override', 'That line may stand above the head. The marked line is the head itself.'], ['public ' + t + ' ' + m + '() {}', 'Nearly. More lines follow, so the closing brace does not stand here.']]];
    if (id === 'super') return [['super(' + a + ');'], [
      ['super().__init__(' + a + ');', 'That is the Python line. Java has no `__init__`. Which one word calls the constructor of the parent?'], ['super.__init__(' + a + ');', 'Java has no `__init__`. Which one word calls the constructor of the parent?'], ['super();', 'The constructor of `' + C + '` needs a value.'], [C + '(' + a + ');', 'Nearly. Java does not name the parent here. Which word stands for it?'],
      ['new ' + C + '(' + a + ');', 'That would build a second object, and of an abstract class too. Which word calls the constructor of the parent for this object?'], ['this(' + a + ');', '`this` stands for the child itself. Which word stands for the parent?'], ['this.' + a + ' = ' + a + ';', '`' + a + '` is private to `' + C + '`. Which call hands the value up?'],
      ['super(' + f.type + ' ' + a + ');', 'The type stands in the head only. A call hands over the value alone.'], ['super.' + C + '(' + a + ');', 'Nearly. Java needs no name of the class here. Which one word is enough?']]];
    if (id === 'build') return [[C + ' ' + v + ' = new ' + K1 + '(' + val + ');', K1 + ' ' + v + ' = new ' + K1 + '(' + val + ');', 'var ' + v + ' = new ' + K1 + '(' + val + ');'], [
      [v + ' = new ' + K1 + '(' + val + ');', 'Nearly. In Java a new name needs its type in front.'], [C + ' ' + v + ' = ' + K1 + '(' + val + ');', 'Nearly. Which word does Java write in front of the class when it builds an object?'], [K1 + ' ' + v + ' = ' + K1 + '(' + val + ');', 'Nearly. Which word does Java write in front of the class when it builds an object?'],
      [v + ' = ' + K1 + '(' + val + ');', 'That is the Python line. In Java the name needs a type, and the class needs one more word in front.'], [C + ' ' + v + ' = new ' + C + '(' + val + ');', '`' + C + '` is abstract. Which class does the Python line build?'], [K1 + ' ' + v + ' = new ' + C + '(' + val + ');', '`' + C + '` is abstract. Which class does the Python line build?'],
      val.charAt(0) === '"' ? [C + ' ' + v + ' = new ' + K1 + '(' + val.replace(/"/g, "'") + ');', 'Nearly. Java puts text in double quotes.'] : null, [K1 + ' ' + v + ' = new ' + K1 + '();', 'The constructor needs a value.']]];
    return [['System.out.println(' + v + '.' + m + '());'], [
      ['print(' + v + '.' + m + '());', 'How does Java print a line? Look at a Java program of an earlier flat.'], ['print(' + v + '.' + f.py + '());', 'That is the Python line. How does Java print, and how does it write a name of several words?'], ['System.out.println(' + v + '.' + f.py + '());', name], ['System.out.print(' + v + '.' + m + '());', 'Nearly. The `print` of Python also ends the line. Which method of Java does both?'],
      ['System.out.println(' + v + '.' + m + ');', 'Nearly. A call needs its brackets.'], ['System.out.println(' + C + '.' + m + '());', 'Which object is asked? The Python line names it.'], ['system.out.println(' + v + '.' + m + '());', 'Nearly. Java is strict about capital letters.'], [v + '.' + m + '();', 'The line also shows what comes back.']]];
  }
  function toPython(id, f, kid, val) {
    var C = f.cls, K1 = kid[0], m = f.py, v = C.charAt(0).toLowerCase(), a = f.attr, name = 'Nearly. How does Python write a name of several words?', hint = f.back === 'int' ? 'int' : 'str', one = val.replace(/"/g, "'");
    if (id === 'head') return [['class ' + C + '(ABC):'], [
      ['class ' + C + ':', 'This head lets a program build a plain `' + C + '`. What does Python write after the name, where Java writes `abstract` in front?'], ['abstract class ' + C + ':', 'Python has no such word. Which name from the first line of the file says it here?'], ['abstract class ' + C + '(ABC):', 'Nearly. Python has no word `abstract`.'], ['class ' + C + '(abstract):', 'Nearly. Which name from the first line of the file belongs in the brackets?'],
      ['class ' + C + '(abc):', 'Nearly. Python is strict about capital letters.'], ['class ' + C + '(abc.ABC):', 'Nearly. The first line of the file brings `ABC` in by its own name. Which word is too much here?'], ['class ' + C + '(ABC, abstractmethod):', 'Two names come in on the first line of the file, and one of them marks a method. Which one belongs here?'], ['class ' + C + '(abstractmethod):', 'That name marks a method. Which name from the first line of the file belongs here?'], ['class ' + C + ' extends ABC:', 'That word is Java\'s. Where does Python put the name of a parent?'],
      ['class ' + C + '(Machine):', '`Machine` is the class of the book. Which name from the first line of the file belongs here?']]];
    if (id === 'mark') return [['@abstractmethod'], [
      ['abstractmethod', 'Nearly. The line begins with a sign.'], ['@abstract', 'Nearly. Look at the two names on the first line of the file.'], ['@abstractMethod', 'Nearly. Python is strict about capital letters.'], ['@AbstractMethod', 'Nearly. Python is strict about capital letters.'], ['@abc.abstractmethod', 'Nearly. The first line of the file brings the mark in by its own name. Which word is too much here?'], ['@ABC', 'That name belongs in the head of the class. Which one marks a method?'], ['abstract', 'That is the word of Java. Which name from the first line of the file marks a method?'],
      ['@Override', 'In Java that line stands above the method of a child. Which mark says that a method has no lines yet?'], ['@abstractmethod()', 'Nearly. The mark needs no brackets.'], ['def ' + m + '(self):', 'That is the second of the three lines. Which one stands above it?']]];
    if (id === 'promise' || id === 'own') return [['def ' + m + '(self):', 'def ' + m + '(self) -> ' + hint + ':'], [
      ['def ' + m + '():', 'Nearly. What does every method of a Python class take first?'], ['def ' + f.jv + '(self):', name], ['def ' + f.jv + '():', 'How does Python write a name of several words, and what does a method take first?'], ['public def ' + m + '(self):', 'Python has no word `public`.'], ['def ' + f.back + ' ' + m + '(self):', 'A Python head has no type in front of the name.'],
      ['abstract def ' + m + '(self):', 'Python has no such word. Which line above the head does that work?'], ['public ' + f.back + ' ' + f.jv + '():', 'That is nearly the Java line. Which word begins a method in Python?'], ['function ' + m + '(self):', 'Nearly. Which word begins a method in Python?'], [m + '(self):', 'Nearly. Which word begins a method in Python?'],
      id === 'promise' ? ['@abstractmethod', 'That is the first of the three lines. Which one stands under it?'] : ['@Override', 'Python needs no such line. Write the head of the method.']]];
    if (id === 'child') return [['class ' + K1 + '(' + C + '):', 'class ' + K1 + '(' + C + ', ABC):'], [
      ['class ' + K1 + ' extends ' + C + ':', 'That word is Java\'s. Where does Python put the name of the parent?'], ['class ' + K1 + ':', 'The Java line names a parent too. Where does Python put it?'], ['class ' + C + '(' + K1 + '):', 'The child stands first. Which of the two is a kind of the other?'], ['class ' + K1 + '(ABC):', '`' + K1 + '` has a parent in this program. Which class is it?'],
      ['class ' + K1 + '(' + C + ') {', 'Nearly. That brace is Java\'s. Which sign ends a head in Python?'], ['abstract class ' + K1 + '(' + C + '):', 'The program builds a `' + K1 + '` further down, and Python has no such word.']]];
    if (id === 'super') return [['super().__init__(' + a + ')', C + '.__init__(self, ' + a + ')', 'super(' + K1 + ', self).__init__(' + a + ')'], [
      ['super(' + a + ')', 'That is the Java line. Python calls the constructor by its name. Which name has it?'], ['super.__init__(' + a + ')', 'Nearly. In Python `super` has brackets of its own.'], ['super().__init__()', 'The constructor of `' + C + '` needs a value.'], ['super().__init__(self, ' + a + ')', 'Nearly. After `super()` Python hands the object over by itself.'],
      ['super()._init_(' + a + ')', 'Nearly. How many underscores stand on each side?'], ['super().init(' + a + ')', 'Nearly. What stands on each side of `init`?'], ['self.__' + a + ' = ' + a, 'That attribute is private to `' + C + '`. Which call hands the value up?'], [C + '(' + a + ')', 'That would build a second object, and of an abstract class too. Which call runs the constructor of the parent for this object?'], ['super().' + C + '(' + a + ')', 'Nearly. In Python every constructor has the same name. Which one?']]];
    if (id === 'build') return [[v + ' = ' + K1 + '(' + val + ')', v + ': ' + C + ' = ' + K1 + '(' + val + ')', v + ': ' + K1 + ' = ' + K1 + '(' + val + ')'].concat(one !== val ? [v + ' = ' + K1 + '(' + one + ')', v + ': ' + C + ' = ' + K1 + '(' + one + ')', v + ': ' + K1 + ' = ' + K1 + '(' + one + ')'] : []), [
      [v + ' = new ' + K1 + '(' + val + ')', 'Python has no word `new`.'], [C + ' ' + v + ' = ' + K1 + '(' + val + ')', 'A name in Python has no type in front.'], [C + ' ' + v + ' = new ' + K1 + '(' + val + ')', 'That is the Java line. Python names no type, and it has no word `new`.'], [K1 + ' ' + v + ' = ' + K1 + '(' + val + ')', 'A name in Python has no type in front.'],
      [v + ' = ' + C + '(' + val + ')', '`' + C + '` is abstract. Which class does the Java line build?'], [v + ' = ' + K1 + '()', 'The constructor needs a value.'], one !== val ? [v + ' = ' + K1 + '(' + val.replace(/"/g, '') + ')', 'Nearly. Text needs its quotes.'] : null]];
    return [['print(' + v + '.' + m + '())'], [
      ['print(' + v + '.' + f.jv + '())', name], ['System.out.println(' + v + '.' + m + '())', 'That is how Java prints. Which one word does Python use?'], ['System.out.println(' + v + '.' + f.jv + '())', 'That is the Java line. Which one word does Python use to print, and how does it write the name of the method?'], ['println(' + v + '.' + m + '())', 'Nearly. Which word does Python use to print?'],
      ['print(' + v + '.' + m + ')', 'Nearly. A call needs its brackets.'], [v + '.' + m + '()', 'The line also shows what comes back.'], ['print(' + C + '.' + m + '())', 'Which object is asked? The Java line names it.'], ['print(' + m + '(' + v + '))', 'The object stands in front of its method, with a dot between them.']]];
  }
  kind('B3.2.3', {
    id: 'typed', q: 8, land: 3, form: 'Translate', tag: 'the language', keeps: 'what each line says',
    list: range(0, 60),
    make: function (r, item) {
      var f = HOME[Math.floor(item / 2) % 5], java = item % 2 === 0, kid = f.kids[Math.floor(item / 10) % 2], val = r.pick(f.vals), code = homeCode(f, kid, val), from = java ? code.py : code.jv, to = java ? code.jv : code.py;
      var ids = [['head', 'promise'][Math.floor(item / 20) % 3 === 2 ? r.int(0, 1) : Math.floor(item / 20) % 3]].concat(r.sample(['child', 'own', 'super', 'build', 'call', Math.floor(item / 20) % 3 === 0 ? 'promise' : Math.floor(item / 20) % 3 === 1 ? 'head' : 'child'], 2));
      ids = ids.filter(function (x, i) { return ids.indexOf(x) === i; });
      while (ids.length < 3) { var extra = r.pick(['own', 'super', 'build', 'call']); if (ids.indexOf(extra) < 0) ids.push(extra); }
      var place = function (list, id) { return list.map(function (x) { return x[0]; }).indexOf(id) + 1; }, lines = function (list) { return list.map(function (x) { return x[1]; }); };
      ids.sort(function (a, b) { return place(from, a) - place(from, b); });
      var marks = [], goal = [], asks = [], fields = ids.map(function (id) {
        var at = place(from, id), label = 'line ' + at, which = id, x;
        if (id === 'promise' && java) { at = place(from, 'mark'); label = 'lines ' + at + ' to ' + (at + 2) + ', as one line'; marks.push(at, at + 1, at + 2); }
        else marks.push(at);
        if (id === 'promise' && !java) { which = r.pick(['mark', 'promise']); label += which === 'mark' ? ', the first of its three lines' : ', the second of its three lines'; }
        asks.push(which);
        goal.push(place(to, which));
        x = (java ? toJava : toPython)(which, f, kid, val);
        return typedCode(label, x[0], x[1].filter(Boolean), to[place(to, which) - 1][1].trim());
      });
      K.sameWidth(fields);
      var block = { t: 'code', lang: java ? 'python' : 'java', lines: lines(from), mark: marks, cap: 'The program in ' + (java ? 'Python' : 'Java, with its last two lines in `main`') };
      return {
        spec: { to: java ? 'java' : 'python', from: lines(from), goal: lines(to), asks: asks },
        stem: [
          P('`' + f.cls + '` is an abstract class for ' + f.what + ', and `' + kid[0] + '` is one of its children. The program is written in ' + (java ? 'Python' : 'Java') + ', and three places in it are marked.' + (java ? '' : ' The Python file begins with `from abc import ABC, abstractmethod`.')),
          block
        ],
        parts: [
          part('What is marked, written in ' + (java ? 'Java' : 'Python'), fields.map(function (x) { return [x]; }), { show: [{ t: 'code', lang: java ? 'java' : 'python', lines: lines(to), mark: goal, cap: 'The whole program in ' + (java ? 'Java' : 'Python') }],
            why: 'Java has one word for both marks: `abstract` stands in the head of the class and in the head of the method. Python has two marks, `(ABC)` for the class and `@abstractmethod` for the method.' })
        ]
      };
    }
  });
});
