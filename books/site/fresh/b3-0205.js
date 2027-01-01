/* The fresh questions of flat B3.2.5, Design patterns. Only the page of this flat loads this script: see "Fresh questions"
   in site/README.md. tools/fresh/b3_0205.py answers each question again from the printed code. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, seq = K.seq, words = K.words, typedCode = K.typedCode, sameWidth = K.sameWidth, P = K.P, TABLE = K.TABLE, LINES = K.LINES, many = K.many, sum = K.sum, range = K.range;

  // the classes of the flat, as its pages print them
  var CODE = K.listings('B3.2.5', {
    Ledger: ['class Ledger:', '    __only = None', '', '    def __init__(self):', '        self.__total = 0', '', '    @staticmethod', '    def get():', '        if Ledger.__only is None:', '            Ledger.__only = Ledger()', '        return Ledger.__only', '', '    def write(self, coins):', '        self.__total += coins', '', '    def get_total(self):', '        return self.__total'],
    Workshop: ['class Workshop:', '    @staticmethod', '    def build(kind, label):', '        if kind == "ride":', '            return Ride(label, "Rasa Sayang", 60)', '        if kind == "claw":', '            return Claw(label, 8)', '        if kind == "chair":', '            return Chair(label, 5)', '        return None'],
    watchers: ['class Phone:', '    def __init__(self, owner):', '        self.__owner = owner', '', '    def update(self, label, news):', '        print(self.__owner + ": " + label + " " + news)', '', 'class Sign:', '    def __init__(self):', '        self.__shown = 0', '', '    def update(self, label, news):', '        self.__shown += 1', '        print("sign " + str(self.__shown) + ": " + label + " is " + news)'],
    machine_new: ['    def subscribe(self, watcher):', '        self.__watchers.append(watcher)', '', '    def announce(self, news):', '        for w in self.__watchers:', '            w.update(self.__label, news)'],
    claw_press: ['    def press(self):', '        if self.__plays == self.get_coins():', '            return "no coin"', '        self.__plays += 1', '        if self.__plays % 3 == 0 and self.__prizes > 0:', '            self.__prizes -= 1', '            if self.__prizes == 0:', '                self.announce("empty")', '            return "prize"', '        return "slip"']
  });
  var FOLD = {
    Ledger: { fold: 'The class `Ledger`, as the book prints it' },
    Workshop: { fold: 'The class `Workshop`, as the book prints it' },
    watchers: { fold: 'The classes `Phone` and `Sign`, as the book prints them' },
    machine_new: { fold: 'The list of watchers in `Machine`, as the book prints it' }
  };
  var MINUS = '\u2212';
  function mix(rows) { var out = []; rows.forEach(function (x) { range(0, x[1]).forEach(function () { out.push(x[0]); }); }); return out; }   // [[item, how many], ...]
  function tick(x) { return '`' + x + '`'; }
  function starts(x) { return x.charAt(0).toUpperCase() + x.slice(1); }

  // ---------- the ledger at work: questions 1 and 5 ----------
  // A caller's line is a step: ['say'], ['write', coins] through get(), ['get', name], ['own', name] for Ledger() itself, ['same', name, other]
  // for a second name, ['to', name, coins], ['ask'] and ['askname', name] for the two ways to print a total
  var LINE = {
    say: function () { return 'print("shop opens")'; },
    write: function (s) { return 'Ledger.get().write(' + s[1] + ')'; },
    get: function (s) { return s[1] + ' = Ledger.get()'; },
    own: function (s) { return s[1] + ' = Ledger()'; },
    same: function (s) { return s[1] + ' = ' + s[2]; },
    to: function (s) { return s[1] + '.write(' + s[2] + ')'; },
    ask: function () { return 'print(Ledger.get().get_total())'; },
    askname: function (s) { return 'print(' + s[1] + '.get_total())'; }
  };
  function linesOf(steps) { return steps.map(function (s) { return LINE[s[0]](s); }); }
  // what a call of get() does: 'printed' is the class of the book. 'new' makes a book each time, 'once' hands the book out at the
  // first call only, 'never' makes none and gives None, and 'lost' makes one each time and gives None
  function atWork(steps, how) {
    var only = null, books = [], names = {}, rows = [], made = 0, stop = 0, calls = 0;
    function book() { books.push(0); return books.length - 1; }
    function get(line) {
      calls += 1;
      if (how === 'never') return null;
      if (how === 'lost') { book(); return null; }
      if (how === 'new') return book();
      if (only !== null) return how === 'once' ? null : only;
      only = book(); made = line;
      return only;
    }
    steps.forEach(function (s, i) {
      if (stop) return;
      var line = i + 1, out = null, b;
      if (s[0] === 'own') names[s[1]] = book();
      else if (s[0] === 'same') names[s[1]] = names[s[2]];
      else if (s[0] === 'get') names[s[1]] = get(line);
      else if (s[0] !== 'say') {
        b = s[0] === 'write' || s[0] === 'ask' ? get(line) : names[s[1]];
        if (b === null) stop = line;
        else if (s[0] === 'write') books[b] += s[1];
        else if (s[0] === 'to') books[b] += s[2];
        else out = books[b];
      }
      var held = {};
      Object.keys(names).forEach(function (n) { held[n] = names[n] === null ? null : books[names[n]]; });
      if (/^(own|same|get)$/.test(s[0])) b = names[s[1]];
      rows.push({ out: out, books: books.length, one: only === null ? null : books[only], held: held, used: b, total: b == null ? null : books[b] });
    });
    return { rows: rows, made: made, stop: stop, books: books.length, calls: calls, names: names, only: only };
  }

  // ---------- question 1: which call makes the book ----------
  // In 18 programs every book comes from get(). In the others a line calls Ledger() itself: before the first call of get() (7), in a
  // program whose last line is the first to call get() (7), after the book was made (6), for a name that moves to the one book later
  // (4), or twice beside the one book (8). In 10 programs get() is never called: two own books (4), three (3), or one with two names (3).
  // So the constructor runs once in 21 programs, twice in 28 and three times in 11
  var PROGRAMS = {
    shared: [
      function (x, y, a, b) { return [['write', a], ['get', x], ['to', x, b], ['ask'], ['askname', x]]; },
      function (x, y, a, b) { return [['get', x], ['get', y], ['to', x, a], ['to', y, b], ['askname', x], ['askname', y]]; },
      function (x, y, a, b) { return [['get', x], ['to', x, a], ['write', b], ['askname', x], ['ask']]; }
    ],
    first: [
      function (x, y, a, b, c) { return [['own', x], ['to', x, a], ['write', b], ['write', c], ['ask'], ['askname', x]]; },
      function (x, y, a, b) { return [['own', x], ['to', x, a], ['get', y], ['to', y, b], ['askname', x], ['askname', y]]; }
    ],
    late: [
      function (x, y, a, b) { return [['own', x], ['to', x, a], ['to', x, b], ['askname', x], ['ask']]; },
      function (x, y, a) { return [['own', x], ['to', x, a], ['askname', x], ['ask']]; }
    ],
    never: [
      function (x, y, a, b) { return [['own', x], ['to', x, a], ['own', y], ['to', y, b], ['askname', x], ['askname', y]]; },
      function (x, y, a, b, c) { return [['own', x], ['own', y], ['to', x, a], ['to', y, b], ['to', x, c], ['askname', y], ['askname', x]]; }
    ],
    three: [
      function (x, y, a, b) { return [['own', x], ['to', x, a], ['own', y], ['own', x], ['to', x, b], ['askname', y], ['askname', x]]; },
      function (x, y, a, b, c) { return [['own', x], ['own', y], ['to', y, a], ['own', x], ['to', x, b], ['askname', x], ['askname', y]]; }
    ],
    named: [
      function (x, y, a, b) { return [['own', x], ['same', y, x], ['to', x, a], ['to', y, b], ['askname', x], ['askname', y]]; },
      function (x, y, a, b) { return [['own', x], ['to', x, a], ['same', y, x], ['to', y, b], ['askname', y], ['askname', x]]; }
    ],
    after: [
      function (x, y, a, b, c) { return [['write', a], ['own', x], ['to', x, b], ['write', c], ['ask'], ['askname', x]]; },
      function (x, y, a, b) { return [['get', y], ['own', x], ['to', x, a], ['to', y, b], ['askname', x], ['askname', y]]; }
    ],
    moves: [
      function (x, y, a, b) { return [['own', x], ['to', x, a], ['get', x], ['to', x, b], ['askname', x], ['ask']]; },
      function (x, y, a, b, c) { return [['own', x], ['to', x, a], ['get', x], ['write', b], ['to', x, c], ['ask'], ['askname', x]]; }
    ],
    twice: [
      function (x, y, a, b, c) { return [['own', x], ['to', x, a], ['own', y], ['write', b], ['to', y, c], ['ask'], ['askname', y]]; },
      function (x, y, a, b) { return [['own', x], ['own', y], ['to', y, a], ['write', b], ['askname', y], ['ask']]; }
    ]
  };
  kind('B3.2.5', {
    id: 'get', q: 1, land: 1, form: 'Trace', tag: 'the call of `get()`', keeps: 'the class `Ledger`',
    list: mix([['shared', 18], ['first', 7], ['late', 7], ['never', 4], ['three', 3], ['named', 3], ['after', 6], ['moves', 4], ['twice', 8]]),
    make: function (r, what) {
      var names = r.sample(['book', 'mine', 'pad'], 2), coins, steps, run, tries = 0;
      do {
        coins = r.sample([2, 3, 4, 5, 6, 7, 8, 9], 3);
        steps = r.pick(PROGRAMS[what]).apply(null, names.concat(coins));
      } while (++tries < 500 && coins[0] + coins[1] === coins[2]);
      if (r.bool(0.6)) steps = [['say']].concat(steps);
      run = atWork(steps, 'printed');
      var n = steps.length, all = sum(steps.map(function (s) { return s[0] === 'write' ? s[1] : s[0] === 'to' ? s[2] : 0; }));
      var own = [], calls = [], used = names.filter(function (x) { return x in run.names; });
      steps.forEach(function (s, i) { if (s[0] === 'own') own.push(i + 1); if (/^(write|get|ask)$/.test(s[0])) calls.push(i + 1); });
      var madeTraps = own.map(function (line) { return [line, 'Line ' + line + ' makes a book, and no line of `get()` runs there. What does `__only` hold after it?']; }).concat([
        run.made !== 1 ? [1, 'The program starts with `__only` at `None`. Which line of the caller is the first to run `get()`?'] : null,
        run.made ? [0, 'Look for the lines that call `get()`. What does the first of them find in `__only`?'] : null
      ], run.made ? calls.slice(1).reverse().map(function (line) { return [line, 'Line ' + line + ' calls `get()` too. Is it the first line that does?']; }) : range(1, n + 1).map(function (line) { return [line, 'Does line ' + line + ' call `get()`?']; }));
      var booksTraps = [
        [run.calls + own.length, 'A call of `get()` makes a book only when line 9 of `Ledger` finds `None`. How often does that happen here?'],
        own.length ? [run.made ? 1 : 0, 'Two kinds of line run the constructor: a first call of `get()`, and `Ledger()` written by the caller. Count both.'] : [0, 'The first call of `get()` runs the constructor. What does the constructor print?'],
        own.length ? [own.length, 'Is every book here made by a line with `Ledger()`?'] : [2, 'How often does line 9 of `Ledger` find `None`?'],
        [run.books + 1, 'Go through the lines one by one, and count only when the constructor runs.']
      ];
      function shown(line) {
        var s = steps[line - 1], right = run.rows[line - 1].out, one = s[0] === 'ask' || run.names[s[1]] === run.only, wrong = [], name = s[0] === 'ask' ? null : s[1];
        var others = [run.rows[n - 1].one].concat(used.map(function (x) { return run.rows[n - 1].held[x]; }));
        wrong.push([all, 'Do all the coins of this program go into one book? Find the book that each `write` reaches.']);
        others.forEach(function (v) { if (v != null) wrong.push([v, name ? 'Which line gave `' + name + '` its book? Read the right side of that line.' : 'Which book does `Ledger.get()` give this line?']); });
        steps.forEach(function (s2) { var c = s2[0] === 'write' ? s2[1] : s2[0] === 'to' ? s2[2] : null; if (c != null) wrong.push([c, run.books === 1 ? 'Two names, or a name and a call, can reach one book. How many books are there here?' : 'Which lines write into the book that line ' + line + ' asks?']); });
        wrong.push([0, one ? 'Has a line written coins into this book before line ' + line + '?' : 'This book got coins. Which line wrote into it?']);
        return num('line ' + line + ' prints', right, wrong);
      }
      var refused = num('lines', own.length, [
        own.length ? [0, 'The note "Java closes the door" shows the constructor of Java\'s `Ledger`. Which lines here call a constructor?'] : [run.calls, '`get()` is public in Java. What is closed there is the constructor.'],
        own.length !== 1 ? [1, own.length ? 'Look at every line that makes a book without `get()`.' : 'Does a line of this program write `Ledger()` itself?'] : [2, run.calls ? '`get()` is public in Java. What is closed there is the constructor.' : 'Which of these lines calls a constructor, and which only gives a second name?'],
        [n, 'Java\'s `Ledger` has public methods too. Which word stands in front of its constructor?']
      ]);
      var cell = function (v) { return v == null ? MINUS : String(v); };
      var table = TABLE(['after line', 'books so far', 'total of the one book'].concat(used.map(function (x) { return 'total through `' + x + '`'; })), run.rows.map(function (row, i) {
        return [String(i + 1), String(row.books), cell(row.one)].concat(used.map(function (x) { return cell(row.held[x]); }));
      }));
      var why = run.made === 0 ? 'No line calls `get()`, so the one book is never made. ' + (own.length === 1 ? 'The line with `Ledger()` makes' : 'Each `Ledger()` makes') + ' a book that `get()` knows nothing of.'
        : 'Nothing is made when the program starts. Line ' + run.made + ' is the first to call `get()`, and it finds `None`.' + (own.length && own[0] < run.made ? ' Line ' + own[0] + ' made a book before it, and never put it into `__only`.' : '');
      return {
        spec: { use: linesOf(steps) },
        stem: [
          P('The constructor of `Ledger` has one more line at its end: `print("new book")`. Then these lines run.'),
          CODE('Ledger', FOLD.Ledger), LINES(linesOf(steps), 'The caller, in Python')
        ],
        parts: [
          part('The one book, which `Ledger.get()` hands out', [[num('it is made during line (0 if no line makes it)', run.made, madeTraps)]], { why: why }),
          part('In the whole run, in Python', [[num('times that `new book` is printed', run.books, booksTraps)]]),
          part('The numbers on the screen, in Python', [[shown(n - 1)], [shown(n)]], { show: [table] }),
          part('The same lines in Java: how many does the compiler refuse?', [[refused]], { why: own.length
            ? 'The constructor is private in Java, so ' + (own.length === 1 ? 'line ' + own[0] + ', with `new Ledger()`, is' : 'lines ' + own.slice(0, -1).join(', ') + ' and ' + own[own.length - 1] + ', with `new Ledger()`, are') + ' refused.'
            : 'Every book here comes from `Ledger.get()`, and that method is public. A line with `new Ledger()` would be refused, because the constructor is private.' })
        ]
      };
    }
  });

  // ---------- question 3: other words on the form ----------
  // In 21 questions the workshop knows every word. In 39 it does not know one of them, which stands at any place of the form. Two
  // shapes of caller: one loop that builds and presses, or one loop that builds and a second one that presses. At times nobody
  // puts a coin in
  var PRESS = { ride: 'Rasa Sayang', claw: 'slip', chair: 'kneads' }, NO_LINE = 'no line';
  var SLIPS = ['Ride', 'Claw', 'Chair', 'rides', 'claws', 'chairs', 'rdie', 'calw', 'chiar', 'weigher', 'jukebox'];
  function slipSays(w) {
    return /^[A-Z]/.test(w) ? 'Python tells a capital letter from a small one, so `build` does not know the word "' + w + '".'
      : 'No `if` of `build` has the word "' + w + '".';
  }
  kind('B3.2.5', {
    id: 'form', q: 3, land: 1, form: 'Predict', tag: 'the word on the form', keeps: 'the workshop and the three kinds of machine',
    list: [].concat.apply([], [[1, 0, 1], [2, 0, 1], [1, 2, 1], [2, 2, 1], [1, 3, 1], [2, 3, 1], [1, 1, 1], [2, 2, 1], [1, 2, 1], [2, 1, 1], [1, 0, 1], [2, 0, 1], [1, 3, 0], [2, 2, 0], [1, 0, 0], [2, 3, 1], [1, 4, 1], [2, 4, 1], [1, 0, 1], [2, 0, 0]].map(function (x) { return [x, x, x]; })),
    make: function (r, item) {
      var loops = item[0], bad = item[1], coin = !!item[2], size = bad === 4 ? 4 : r.pick([3, 3, 4]), order, k, tries = 0;
      do {
        order = range(0, size).map(function () { return r.pick(['ride', 'claw', 'chair']); });
      } while (++tries < 500 && (new Set(order).size === 1 || (new Set(order).size < 3 && r.bool(0.65))));
      if (bad) order[bad - 1] = r.pick(SLIPS);
      var first = r.int(40, 46), step = r.pick([1, 1, 1, 2, 10]), labels = order.map(function (w, i) { return 'M' + (first + i * step); });
      var py = ['order = [' + order.map(function (w) { return '"' + w + '"'; }).join(', ') + ']', 'number = ' + first];
      var build = '    m = Workshop.build(kind, "M" + str(number))', up = '    number += ' + step, press = '    print(m.get_label(), m.press())', put = '    m.insert_coin()';
      if (loops === 1) py = py.concat(['for kind in order:', build], coin ? [put] : [], [press, up]);
      else py = py.concat(['row = []', 'for kind in order:', build, '    row.append(m)', up, 'for m in row:'], coin ? [put] : [], [press]);
      var uses = py.indexOf(coin ? put : press) + 1, buildLine = py.indexOf(build) + 1, stop = bad ? uses : 0;
      var known = order.filter(function (w) { return PRESS[w]; }), built = loops === 1 && bad ? order.slice(0, bad - 1) : known, kinds = new Set(built).size;
      var says = function (w) { return coin ? PRESS[w] : 'no coin'; };
      var screen = order.map(function (w, i) { return bad && i >= bad - 1 ? NO_LINE : labels[i] + ' ' + says(w); });
      var fields = sameWidth(order.map(function (w, i) {
        var wrong = [], none = screen[i] === NO_LINE, guess = PRESS[w] ? w : ['ride', 'claw', 'chair'].filter(function (x) { return w.toLowerCase().indexOf(x) >= 0 || w.split('').sort().join('') === x.split('').sort().join(''); })[0];
        if (none) {
          wrong.push(['none', 'The program does not print the word None. If no line comes, type `no line`.']);
          if (i === bad - 1) {
            (guess ? [guess] : []).concat(['ride', 'claw', 'chair']).forEach(function (x) { wrong.push([labels[i] + ' ' + says(x), 'Compare the word at this place of the form with the words in `build`, letter by letter.']); });
            wrong.push([labels[i] + ' no coin', 'Compare the word at this place of the form with the words in `build`, letter by letter.'], [labels[i] + ' None', 'To print a label, the program must have a machine. What does `build` give back for this word?']);
          } else {
            wrong.push([labels[i] + ' ' + (PRESS[w] ? says(w) : 'no coin'), 'Does the program still run when it is the turn of this word?'], [labels[i - 1] + ' ' + (PRESS[w] ? says(w) : 'no coin'), 'Does the program still run when it is the turn of this word?']);
          }
        } else {
          ['ride', 'claw', 'chair'].forEach(function (x) { if (x !== w) wrong.push([labels[i] + ' ' + PRESS[x], coin ? 'Read the word at this place of the form. Which `if` of `build` does it meet?' : 'Does a line of this caller put a coin in?']); });
          if (!coin) wrong.push([labels[i] + ' ' + PRESS[w], 'Does a line of this caller put a coin in?']);
          else wrong.push([labels[i] + ' no coin', 'Line ' + uses + ' runs before the press.']);
          if (i) wrong.push([labels[i - 1] + ' ' + says(w), 'The number starts at ' + first + '. When does it change?']);
          wrong.push(['M' + (first + (i + 1) * step) + ' ' + says(w), 'The number starts at ' + first + '. When does it change?'], [says(w), 'The line prints the label first.'], [NO_LINE, 'Does `build` know this word? Look at its three tests.']);
        }
        return words('line ' + (i + 1), none ? [NO_LINE, 'nothing'] : [screen[i]], wrong, screen[i]);
      }));
      var half = Math.ceil(size / 2), everyWord = 'Count the words that `build` was given before the program ended, and leave out a word that it does not know.';
      return {
        spec: { use: py },
        stem: [
          P('The order form has ' + (size === 3 ? 'three' : 'four') + ' words today, and this caller works through it.'),
          CODE('Workshop', FOLD.Workshop), LINES(py, 'The caller, in Python'),
          TABLE(['', '`press()` with a coin in', '`press()` without a coin'], [['a ride', 'its tune', 'no coin'], ['a new claw', 'slip', 'no coin'], ['a chair', 'kneads', 'no coin']], 'What `press()` gives back')
        ],
        parts: [
          part('The screen, line by line. Type `no line` where nothing comes', [fields.slice(0, half), fields.slice(half)], {
            show: [TABLE(['the word', '`build` gives back', 'on the screen'], order.map(function (w, i) {
              return ['"' + w + '"', loops === 1 && bad && i >= bad ? 'never asked' : PRESS[w] ? 'a ' + starts(w) + ', ' + labels[i] : '`None`', screen[i] === NO_LINE ? 'no line' : screen[i]];
            }))]
          }),
          part('What `build` makes in this run', [[
            num('machines', built.length, [[size, everyWord], [known.length, loops === 1 ? 'In this caller each machine is pressed right after it is built. Which words does `build` still get?' : everyWord], [built.length + 1, everyWord], [0, 'Each word that `build` knows gives back a new machine.']]),
            num('different classes among them', kinds, [[built.length, 'Two words that are the same give two machines of one class.'], [3, 'Not every kind of machine is made in this run.'], [0, 'Each machine is made from a class. How many different ones are there?'], [kinds + 1, 'Take the machines one by one, and name the class of each.']])
          ]]),
          part('The line of the caller at which the program stops', [[
            num('line (0 if it runs to its end)', stop, [
              stop ? [0, 'Compare each word of the form with the three words in `build`, letter by letter.'] : [uses, 'Compare each word of the form with the three words in `build`. Is there one that it does not know?'],
              [buildLine, stop ? 'That line runs to its end: `build` gives back something for every word. Which line is the first to ask `m` to do something?' : 'Does `build` know every word of this form?'],
              stop && coin ? [uses + 1, 'A line before this one asks `m` to do something already.'] : null,
              [1, 'A list may hold any words. When does a wrong one do harm?'],
              [py.length, stop ? 'Which line is the first to ask `m` to do something?' : 'The last line runs, and the program ends after it.']
            ])
          ]], { why: bad ? slipSays(order[bad - 1]) + ' It gives back `None`, and line ' + stop + ' is the first line that asks `None` to do something. In Java the same call stops with a `NullPointerException`, because `build` gives back `null`.'
            : '`build` knows every word of this form, so each `m` is a machine.' })
        ]
      };
    }
  });

  // ---------- question 5: another tidy get() ----------
  // Each tidied get(): its lines from line 7 on, what a call then does (see atWork), and why. In 24 questions a later line finds
  // None and stops, in 14 every call makes a new book and the total is wrong, and in 22 the program prints what it printed
  // before: in 16 of them get() still does its work, and in 6 the fault does not show, because the caller calls get() once
  var HEAD = ['    @staticmethod', '    def get():'];
  var TIDY = {
    untested: { how: 'new', lines: HEAD.concat(['        Ledger.__only = Ledger()', '        return Ledger.__only']),
      why: 'Without the test, every call makes a new book and puts it in the place of the last one.' },
    unkept: { how: 'new', lines: HEAD.concat(['        if Ledger.__only is None:', '            return Ledger()', '        return Ledger.__only']),
      why: 'Line 10 hands out a new book and never puts it into `Ledger.__only`, so the next call finds `None` there again.' },
    inside: { how: 'once', lines: HEAD.concat(['        if Ledger.__only is None:', '            Ledger.__only = Ledger()', '            return Ledger.__only']),
      why: 'The `return` stands inside the `if` now. The second call finds a book, skips the `if` and ends without a `return`. In Python such a method gives back `None`.' },
    early: { how: 'never', lines: HEAD.concat(['        return Ledger.__only', '        if Ledger.__only is None:', '            Ledger.__only = Ledger()']),
      why: 'A method ends at its `return`, so lines 10 and 11 never run, and no call makes a book.' },
    turned: { how: 'never', lines: HEAD.concat(['        if Ledger.__only is not None:', '            Ledger.__only = Ledger()', '        return Ledger.__only']),
      why: 'The test asks the opposite now. `Ledger.__only` is `None`, so line 10 is skipped at every call, and `None` is given back.' },
    local: { how: 'lost', lines: HEAD.concat(['        if Ledger.__only is None:', '            __only = Ledger()', '        return Ledger.__only']),
      why: 'Without `Ledger.` in front, line 10 gives the new book to a name that ends with the method. `Ledger.__only` stays `None`.' },
    around: { how: 'printed', lines: HEAD.concat(['        if Ledger.__only is not None:', '            return Ledger.__only', '        Ledger.__only = Ledger()', '        return Ledger.__only']),
      why: 'The test is turned round, and what follows it is turned round too. The first call makes the book, and every later call gives it back.' },
    helped: { how: 'printed', lines: HEAD.concat(['        if Ledger.__only is None:', '            fresh = Ledger()', '            Ledger.__only = fresh', '        return Ledger.__only']),
      why: 'The new book has a name of its own for one line, and then `Ledger.__only` holds it. Every later call finds it there.' },
    unmarked: { how: 'printed', lines: ['    def get():', '        if Ledger.__only is None:', '            Ledger.__only = Ledger()', '        return Ledger.__only'],
      why: 'Python finds `get()` through the name of the class with or without `@staticmethod`. In Java the word `static` cannot go: then `Ledger.get()` does not compile.' }
  };
  var CALLERS = {
    calls: function (x, y, a, b) { return [['write', a], ['write', b], ['ask']]; },
    mixed: function (x, y, a, b) { return [['get', x], ['to', x, a], ['write', b], ['ask']]; },
    named: function (x, y, a, b) { return [['write', a], ['get', x], ['to', x, b], ['askname', x]]; },
    pair: function (x, y, a, b) { return [['get', x], ['get', y], ['to', x, a], ['to', y, b], ['askname', x]]; },
    other: function (x, y, a, b) { return [['get', x], ['get', y], ['to', x, a], ['to', x, b], ['askname', y]]; },
    single: function (x, y, a, b) { return [['get', x], ['to', x, a], ['to', x, b], ['askname', x]]; }
  };
  var MANY_CALLS = ['calls', 'mixed', 'named', 'pair', 'other'];
  kind('B3.2.5', {
    id: 'tidied', q: 5, land: 2, form: 'Sabo', bug: true, tag: '`get()`', keeps: 'the rest of `Ledger`',
    list: mix([
      [['untested', 0], 8], [['unkept', 0], 6], [['inside', 0], 9], [['early', 0], 4], [['turned', 0], 4], [['local', 0], 7],
      [['around', 0], 6], [['helped', 0], 5], [['unmarked', 0], 5], [['untested', 1], 2], [['unkept', 1], 2], [['inside', 1], 2]
    ]),
    make: function (r, item) {
      var v = TIDY[item[0]], names = r.sample(['book', 'mine', 'pad'], 2), coins = r.sample([2, 3, 4, 5, 6, 7, 8, 9], 2), a = coins[0], b = coins[1];
      var steps = CALLERS[item[1] ? 'single' : r.pick(MANY_CALLS)](names[0], names[1], a, b), use = linesOf(steps), n = steps.length;
      var run = atWork(steps, v.how), plain = atWork(steps, 'printed'), right = run.stop ? NO_LINE : String(run.rows[n - 1].out), was = String(plain.rows[n - 1].out);
      var calls = [], uses = [], from = 7, lineOf = function (text) { var i = v.lines.findIndex(function (l) { return l.trim() === text; }); return i < 0 ? 0 : from + i; };
      steps.forEach(function (s, i) { if (/^(write|get|ask)$/.test(s[0])) calls.push(i + 1); if (s[0] !== 'get') uses.push(i + 1); });
      var make = lineOf('Ledger.__only = Ledger()') || lineOf('return Ledger()') || lineOf('__only = Ledger()') || lineOf('fresh = Ledger()');
      var stopTraps = (run.stop ? [[0, 'Follow the calls of `get()` one by one. What does each of them give back?']] : []).concat(
        calls.map(function (line) { return steps[line - 1][0] === 'get' ? [line, run.stop ? 'Line ' + line + ' only gives the name a value, and any value will do. Which line asks for a method?' : 'What does `get()` give back in line ' + line + '? Follow its lines.'] : [line, run.stop && line > run.stop ? 'Does the program come as far as line ' + line + '?' : 'What does `get()` give back in line ' + line + '? Follow its lines.']; }),
        uses.map(function (line) { return [line, run.stop && line > run.stop ? 'Does the program come as far as line ' + line + '?' : 'Which book does line ' + line + ' use, and which line handed it out?']; })
      );
      var bookTraps = [
        v.how === 'never' ? [1, 'Does a call of `get()` ever come as far as line ' + make + '?'] : null,
        run.stop && v.how !== 'never' ? [calls.length, 'Count only the calls that the program comes to, and only those that run line ' + make + '.'] : null,
        [calls.length, 'The caller calls `get()` ' + (calls.length === 1 ? 'once' : calls.length + ' times') + '. How many of these calls run line ' + make + '?'],
        [1, 'How many of the calls run line ' + make + '?'], [0, 'Which call is the first to run line ' + make + '?'], [uses.length, 'A line makes a book only when it runs `get()` and line ' + make + ' inside it.'],
        [run.books + 1, 'Go through the calls one by one, and count those that run line ' + make + '.']
      ];
      var tidyTraps = [
        ['none', 'If the last line does not run, type `no line`.'],
        right === NO_LINE ? [was, 'Does the program come as far as its last line?'] : [NO_LINE, 'Does a line before the last one stop the program?']
      ].concat([a + b, a, b, 0].map(function (x) { return [String(x), right === NO_LINE ? 'Does the program come as far as its last line?' : 'Which book does the last line ask, and which lines wrote into that book?']; }));
      var wasTraps = [[NO_LINE, 'With the printed `get()`, what does each call give back?'], ['none', 'With the printed `get()`, what does each call give back?']].concat([0, a, b, a + b].map(function (x) { return [String(x), 'The printed `get()` hands out one book. Which lines write into it?']; }));
      var boxes = sameWidth([words('with the tidied `get()`', right === NO_LINE ? [NO_LINE, 'nothing'] : [right], tidyTraps, right), words('with the printed `get()`', [was], wasTraps, was)]);
      var table = TABLE(['line', 'the book it uses', 'total of that book', 'books so far'], range(0, run.stop || n).map(function (i) {
        var row = run.rows[i];
        return [String(i + 1), row && row.used != null ? 'book ' + (row.used + 1) : '`None`', i + 1 === run.stop ? 'it stops here' : row.total == null ? MINUS : String(row.total), String(row ? row.books : run.books)];
      }), 'The run with the tidied `get()`');
      var back = { printed: 'the same book', 'new': 'another book' }[v.how] || 'no book: None', OPTIONS = ['the same book', 'another book', 'no book: None'];
      return {
        spec: { lines: v.lines, use: use },
        stem: [
          P('A helper tidies `get()`. The rest of `Ledger` stays as it is printed. Then the caller runs, in Python.'),
          CODE('Ledger', FOLD.Ledger), { t: 'code', lang: 'python', from: from, lines: v.lines, cap: 'The tidied `get()`' }, LINES(use, 'The caller')
        ],
        parts: [
          part('The line of the caller at which the program stops', [[num('line (0 if it runs to its end)', run.stop, stopTraps)]]),
          part('The whole run, as far as it goes', [[num('`Ledger` objects that are made', run.books, bookTraps)]], { show: [table] }),
          part('What the last line of the caller prints. Type `no line` if it never runs', [[boxes[0]], [boxes[1]]]),
          part('In any other program', [[pick('a second call of the tidied `get()` gives back', OPTIONS, back, [
            ['the same book', 'Take the second call line by line. ' + (item[0] === 'untested' ? 'What does line 9 do to `Ledger.__only`?' : item[0] === 'inside' ? 'Which of its lines run, when `Ledger.__only` holds a book already?' : 'What does `Ledger.__only` hold when it starts?')],
            ['another book', 'Take the second call line by line. Does it come to line ' + make + ', and what does it give back?'],
            ['no book: None', 'Take the second call line by line. What stands behind the `return` at which it ends?']
          ])]], { why: v.why })
        ]
      };
    }
  });

  // ---------- question 7: one line of each pattern ----------
  // Three programs, each with a pattern: a line of its Python goes into Java. X is a class of the program, and v the name of an object
  // that the line makes or uses. Each template gives [where the line stands, the Python, the forms in Java (the first is shown), the
  // slips with their hints, why]
  var NONE = 'Nearly. Java has a word of its own for "no object".', TYPE = 'Nearly. In Java a new name needs its type in front.', NEW = 'Nearly. Which word stands in front of a constructor in Java, when an object is made?';
  var INSIDE = 'Nearly. Where does Java put the test of an `if`?', NO_SELF = 'A static method belongs to the class, so it has no object that `this` could mean.', CALL = 'Nearly. A type stands in the head of a method, and not in a call.', PARAM = 'Nearly. Each parameter needs its type in Java.';
  var COMES = 'Nearly. Java wants to read in the head what the method gives back.', GIVES = 'What does this method give back? Its type stands in front of its name.', STATIC = 'Nearly. Above the Python line stands `@staticmethod`. Which word says it in Java?';
  function singletonLine(r, X, v) {
    return r.pick([
      ['the static attribute of the class `' + X + '`', ['__only = None'], ['private static ' + X + ' only = null;', 'private static ' + X + ' only;'], [
        ['private ' + X + ' only = null;', 'Nearly. There is one such attribute for the whole class. Which word says so in Java?'], ['static ' + X + ' only = null;', 'Nearly. In Python the two underscores close the attribute. Which word does that in Java?'],
        ['public static ' + X + ' only = null;', 'In Python the two underscores close the attribute. Which word does that in Java?'], ['private static ' + X + ' only = None;', NONE],
        ['private static only = null;', 'Nearly. Java wants a type in front of the name. What will this attribute hold?'], ['private static ' + X + ' only = new ' + X + '();', 'Does the Python line make an object here, or does `get()` do that later?'],
        ['private static final ' + X + ' only = null;', 'A `final` attribute can never get another value. What must `get()` do with it?'], ['private static ' + X + ' __only = null;', 'Nearly. Look at the names in the sentence above the table: how does Java write them?']
      ], '`private` does the work of the two underscores, and `static` says that the attribute belongs to the class.'],
      ['the first line inside `get()` of the class `' + X + '`', ['if ' + X + '.__only is None:'], ['if (only == null) {', 'if (' + X + '.only == null) {'], [
        ['if only == null {', INSIDE], ['if (only = null) {', 'One equals sign gives a value. Which sign compares two things?'], ['if (only is null) {', 'Java has no `is`. Which sign compares two things?'], ['if (only == None) {', NONE],
        ['if (only.equals(null)) {', 'While there is no object, nobody can answer a call of `equals`. Which sign compares two things?'], ['if (only != null) {', 'For which of the two cases does the Python line ask?'], ['if (this.only == null) {', NO_SELF], ['if (!only) {', 'In Java a test must be true or false, and `only` is neither. Which sign compares two things?']
      ], 'Inside its own class the name `only` is enough, and `' + X + '.only` is right too.'],
      ['the line inside the `if` of `get()`, in the class `' + X + '`', [X + '.__only = ' + X + '()'], ['only = new ' + X + '();', X + '.only = new ' + X + '();'], [
        ['only = ' + X + '();', NEW], [X + '.only = ' + X + '();', NEW], [X + ' only = new ' + X + '();', 'With a type in front, the line makes a second name, and that name ends with the block. Which name must hold the object?'], ['this.only = new ' + X + '();', NO_SELF],
        ['only == new ' + X + '();', 'Two equals signs compare. Which sign gives a value?'], ['return new ' + X + '();', 'Does the Python line end the method?'], ['only = new ' + X + ';', 'Nearly. A constructor is called, and a call has something behind its name.']
      ], 'The name `only` stands without a type, because the attribute exists already.'],
      ['the head of `get()` in the class `' + X + '`', ['@staticmethod', 'def get():'], ['public static ' + X + ' get() {'], [
        ['public ' + X + ' get() {', STATIC], ['public static void get() {', GIVES], ['public static get() {', COMES], ['private static ' + X + ' get() {', 'Who must be able to call `get()`: this class only, or all of them?'],
        ['static ' + X + ' get() {', 'Nearly. Which word says that every class may call it?'], ['public static ' + X + ' get(self) {', 'Does the Python head have a parameter?'], ['public static def get() {', 'Java has no `def`. What stands in its place is the type of what comes back.']
      ], 'The type in front of the name says what the caller gets.'],
      ['a caller of the class `' + X + '`', [v + ' = ' + X + '.get()'], [X + ' ' + v + ' = ' + X + '.get();', 'var ' + v + ' = ' + X + '.get();'], [
        [v + ' = ' + X + '.get();', TYPE], [X + ' ' + v + ' = new ' + X + '();', 'The constructor is closed to a caller. Which method hands out the object?'], [X + ' ' + v + ' = new ' + X + '.get();', 'Nearly. `new` makes an object. Does this line make one, or ask for one?'],
        [X + ' ' + v + ' = get();', 'Nearly. A caller stands outside the class. Whose method is it?'], [X + ' ' + v + ' = ' + X + '.get;', 'Nearly. What makes a name into a call?'], [X + ' ' + v + ' = ' + X + '.only;', 'The attribute is closed to a caller. Which method hands out the object?']
      ], 'The line has no `new`: it asks for the object, and `get()` makes it if need be.']
    ]);
  }
  function factoryLine(r, W, P, word, C, v) {
    var n = r.int(2, 9), label = '"' + C.charAt(0) + r.int(2, 9) + '"', made = C + '(label, ' + n + ')';
    return r.pick([
      ['a test inside `build` of the class `' + W + '`', ['if kind == "' + word + '":'], ['if (kind.equals("' + word + '")) {', 'if ("' + word + '".equals(kind)) {'], [
        ['if (kind == "' + word + '") {', 'In Java two equals signs ask whether two names hold one and the same object. Which method compares the letters?'], ['if kind == "' + word + '" {', INSIDE], ['if kind.equals("' + word + '") {', INSIDE],
        ['if (kind.equals(' + word + ')) {', 'Nearly. How does a program mark a text?'], ['if (kind.equals("' + word + '") {', 'Nearly. Count the brackets that open and those that close.'], ['if (kind.equals(\'' + word + '\')) {', 'Nearly. In Java single quotes are for one character only.'], ['if (kind is "' + word + '") {', 'Java has no `is`. Which method compares the letters of two texts?'],
        ['if (kind = "' + word + '") {', 'One equals sign gives a value. Which method compares the letters of two texts?']
      ], 'Two texts with the same letters can be two objects, so Java compares them with a method.'],
      ['the line inside that test, in `build` of the class `' + W + '`', ['return ' + made], ['return new ' + made + ';'], [
        ['return ' + made + ';', NEW], ['return new ' + P + '(label, ' + n + ');', 'Which class does the Python line name?'], ['new ' + made + ';', 'Nearly. The caller waits for the object. Which word hands it over?'], ['return new ' + C + '(String label, ' + n + ');', CALL], ['return ' + C + '.new(label, ' + n + ');', 'Nearly. The word that makes an object stands in front of the class.']
      ], 'The object goes straight to the caller, so it needs no name here.'],
      ['the last line of `build` in the class `' + W + '`', ['return None'], ['return null;'], [
        ['return None;', NONE], ['return;', 'Nearly. The head of `build` promises something to the caller. What stands for "no object"?'], ['return "null";', 'Nearly. In quotes it is a text of four letters.'], ['return "";', 'That is a text with no letters. What stands for "no object"?'], ['return void;', 'That word stands in the head of a method. What stands for "no object"?']
      ], 'It stands for every word that `build` does not know.'],
      ['the head of `build` in the class `' + W + '`, whose objects are all of a child class of `' + P + '`', ['@staticmethod', 'def build(kind, label):'], ['public static ' + P + ' build(String kind, String label) {'], [
        ['public ' + P + ' build(String kind, String label) {', STATIC], ['public static ' + P + ' build(kind, label) {', PARAM], ['public static void build(String kind, String label) {', GIVES], ['public static build(String kind, String label) {', COMES],
        ['public static ' + C + ' build(String kind, String label) {', 'Objects of several classes come out of this method. Which type fits all of them?'], ['static ' + P + ' build(String kind, String label) {', 'Nearly. Which word says that every class may call it?'], ['public static String build(String kind, String label) {', 'A word goes in. What comes out?']
      ], 'The type of the parent fits every object that can come out.'],
      ['a caller of the class `' + W + '`, whose objects are all of a child class of `' + P + '`', [v + ' = ' + W + '.build("' + word + '", ' + label + ')'], [P + ' ' + v + ' = ' + W + '.build("' + word + '", ' + label + ');', 'var ' + v + ' = ' + W + '.build("' + word + '", ' + label + ');'], [
        [v + ' = ' + W + '.build("' + word + '", ' + label + ');', TYPE], [C + ' ' + v + ' = ' + W + '.build("' + word + '", ' + label + ');', 'Java reads the head of `build`, and not the word. Which type can the head name, if objects of several classes come out?'], [P + ' ' + v + ' = new ' + W + '.build("' + word + '", ' + label + ');', 'Nearly. `new` makes an object. Does this line make one, or ask for one?'],
        [P + ' ' + v + ' = new ' + C + '(' + label + ');', 'Then the caller names the class itself. Who should make that choice?'], [W + ' ' + v + ' = ' + W + '.build("' + word + '", ' + label + ');', 'What comes out of `build`: a maker, or the thing that it makes?']
      ], 'The caller knows the parent class only, and `build` chooses the child.']
    ]);
  }
  function observerLine(r, S, W, v) {
    return r.pick([
      ['the first line of a watcher', ['class ' + W + ':'], ['class ' + W + ' implements Watcher {', 'public class ' + W + ' implements Watcher {'], [
        ['class ' + W + ' {', 'In Python any object with an `update` will do. What must the class promise in Java?'], ['class ' + W + ' extends Watcher {', '`Watcher` is an interface. Which word goes with an interface?'], ['class ' + W + '(Watcher) {', 'So Python names a parent class. Which word does Java have for an interface?'],
        ['class ' + W + '(Watcher):', 'So Python names a parent class. Which word does Java have for an interface?'], ['interface ' + W + ' {', 'An interface is a list of promises. Is this class the list, or does it keep the promises?'], ['class ' + W + ' implement Watcher {', 'Nearly. The word has one more letter.']
      ], 'Java lets an object onto the list only if its class promises an `update`.'],
      ['the head of a method in the class `' + W + '`, a watcher', ['def update(self, label, news):'], ['public void update(String label, String news) {'], [
        ['void update(String label, String news) {', 'Nearly. What an interface promises must be open to every class. Which word says so?'], ['public void update(label, news) {', PARAM], ['public void update(self, String label, String news) {', 'Nearly. Does Java write the object itself into the head?'],
        ['public String update(String label, String news) {', 'Does this method give anything back?'], ['public static void update(String label, String news) {', 'Each watcher does this for itself. Does `@staticmethod` stand above the Python line?'], ['public update(String label, String news) {', 'Nearly. The head must say what comes back. Which word stands there when nothing does?']
      ], 'Both values are texts, and nothing is given back.'],
      ['the list of watchers in the class `' + S + '`. In Java, make it an attribute with its first value', ['self.__watchers = []'], ['private ArrayList<Watcher> watchers = new ArrayList<>();', 'private ArrayList<Watcher> watchers = new ArrayList<Watcher>();', 'private List<Watcher> watchers = new ArrayList<>();', 'private List<Watcher> watchers = new ArrayList<Watcher>();'], [
        ['private ArrayList<Watcher> watchers = [];', 'Nearly. Square brackets make no list in Java. What makes an empty one?'], ['private ArrayList<Watcher> watchers;', 'Nearly. That is a name without a list. What makes an empty one?'], ['private Watcher[] watchers = {};', 'An array cannot grow. Which class of Java can?'],
        ['ArrayList<Watcher> watchers = new ArrayList<>();', 'Nearly. In Python the two underscores close the attribute. Which word does that in Java?'], ['private ArrayList watchers = new ArrayList();', 'Nearly. What stands on the list? Java wants to read it between angle brackets.'], ['private ArrayList<String> watchers = new ArrayList<>();', 'What stands on the list: texts, or objects that can be told?'],
        ['private ArrayList<Watcher> watchers = ArrayList<>();', NEW], ['watchers = new ArrayList<>();', 'Nearly. So it stands inside a constructor. An attribute also needs its type, and a word that closes it.']
      ], 'The type in angle brackets says what may stand on the list.'],
      ['the line inside `subscribe`, in the class `' + S + '`', ['self.__watchers.append(watcher)'], ['watchers.add(watcher);', 'this.watchers.add(watcher);'], [
        ['watchers.append(watcher);', 'Nearly. An `ArrayList` has a shorter name for this method.'], ['watchers.push(watcher);', 'Nearly. An `ArrayList` has another name for this method.'], ['watchers.add(Watcher watcher);', CALL], ['self.watchers.add(watcher);', 'Nearly. What does Java call the object itself?'], ['watchers += watcher;', 'Java joins texts like that, and not lists. Which method puts one more on the list?']
      ], 'The newcomer goes to the end of the list, as in Python.'],
      ['the loop inside `announce`, in the class `' + S + '`', ['for w in self.__watchers:'], ['for (Watcher w : watchers) {', 'for (Watcher w : this.watchers) {', 'for (var w : watchers) {', 'for (var w : this.watchers) {'], [
        ['for (w : watchers) {', TYPE], ['for (Watcher w in watchers) {', 'Nearly. Which sign does Java have in the place of `in`?'], ['for Watcher w : watchers {', 'Nearly. What does Java put around the head of a loop?'], ['for (String w : watchers) {', 'What stands on the list: texts, or objects that can be told?'], ['for (Watcher w : watcher) {', 'Nearly. Read the name of the list in the Python line again.']
      ], '`w` is a new name, so it has its type in front.'],
      ['the line inside the loop of `announce`, in the class `' + S + '`', ['w.update(self.__label, news)'], ['w.update(label, news);', 'w.update(this.label, news);'], [
        ['w.update(String label, String news);', CALL], ['w.update(self.label, news);', 'Nearly. What does Java call the object itself?'], ['watchers.update(label, news);', 'The list has no `update`. Who has one?'], ['w.update(news, label);', 'Nearly. Which of the two values comes first in the Python line?'], ['w.update(__label, news);', 'Nearly. Look at the names in the sentence above the table: how does Java write them?'], ['Watcher.update(label, news);', 'An interface only promises the method. Which object is told here?']
      ], 'The call looks the same in both languages, but for the name of the attribute.'],
      ['a caller that has a `' + S + '` under the name `' + v + '`', [v + '.subscribe(' + W + '())'], [v + '.subscribe(new ' + W + '());'], [
        [v + '.subscribe(' + W + '());', NEW], [v + '.subscribe(' + W + ');', 'The list needs an object, and that is the name of a class. What makes an object from it?'], [v + '.subscribe(new ' + W + ');', 'Nearly. A constructor is called, and a call has something behind its name.'], [v + '.subscribe(new Watcher());', 'An interface makes no objects. Which class does the Python line name?'], [S + '.subscribe(new ' + W + '());', 'Nearly. The list belongs to one object. What is its name here?']
      ], 'The object needs no name: the list holds it.']
    ]);
  }
  kind('B3.2.5', {
    id: 'typed', q: 7, land: 2, form: 'Translate', tag: 'the language', keeps: 'what each line does', of: 60,
    make: function (r) {
      var rows = [
        singletonLine.apply(null, [r].concat(r.pick([['Volume', 'sound'], ['ErrorLog', 'log'], ['Campsite', 'site'], ['CookTimer', 'timer'], ['GameState', 'state']]))),
        factoryLine.apply(null, [r].concat(r.pick([['BikeShop', 'Bike', 'cargo', 'CargoBike', 'bike'], ['GiftDesk', 'Wrap', 'cloth', 'ClothWrap', 'wrap'], ['BadgePress', 'Badge', 'magnet', 'MagnetBadge', 'badge'], ['LensDesk', 'Lens', 'month', 'MonthLens', 'lens'], ['PegBox', 'Peg', 'sand', 'SandPeg', 'peg']]))),
        observerLine.apply(null, [r].concat(r.pick([['TideMeter', 'Lamp', 'meter'], ['BeeHotel', 'Buzzer', 'hotel'], ['ShoeShelf', 'Pager', 'shelf'], ['CampBus', 'Loudspeaker', 'bus']])))
      ];
      function bare(x) { return x.replace(/\s*[;{]$/, ''); }
      var fields = rows.map(function (row, i) {
        var wrong = [[row[1][row[1].length - 1], 'That is the line in Python. What does Java write in another way?']];
        row[3].forEach(function (t) { wrong.push(t); if (bare(t[0]) !== t[0] && bare(t[0])) wrong.push([bare(t[0]), t[1]]); });
        var f = typedCode('line ' + (i + 1), row[2], wrong, row[2][0]);
        f.w = 'wide';
        return { f: [f], why: row[4] };
      });
      return {
        spec: { lines: rows.map(function (row) { return row[1]; }), places: rows.map(function (row) { return row[0]; }) },
        stem: [
          P('Three programs use one pattern each: the first a singleton, the second a factory and the third an observer. One line of each program goes into Java, as the book writes it there. A private attribute has no underscores in Java: `only`, `watchers`, `label`.'),
          TABLE(['', 'where it stands', 'in Python'], rows.map(function (row, i) { return ['**' + (i + 1) + '**', row[0], row[1].map(tick).join('\n')]; }), null, true)
        ],
        parts: [part('The three lines in Java', fields)]
      };
    }
  });

  // ---------- question 8: who came and who left ----------
  // A, B and C are the three watchers in some order, and A and B start on the list. '+C' is subscribe, '-A' is unsubscribe. In 15
  // questions one watcher comes and another goes, in 12 both leave, so that nobody hears the third news, in 12 one leaves and
  // comes back to the end of the list, in 8 one comes and leaves again, and in 13 a phone is on the list twice
  var MOVES = {
    swap: [['+C', '-A'], ['-A', '+C'], ['+C', '-B'], ['-B', '+C']],
    silent: [['-A', '-B'], ['-B', '-A']],
    back: [['-A', '+A'], ['-B', '+B'], ['-A', '+A']],
    visit: [['+C', '-C']],
    twice: [['+A', '+C'], ['+A', '-B'], ['+C', '+A'], ['+B', '-A'], ['+A', '-A'], ['+B', '+C']]
  };
  function moved(list, move) { // the list after subscribe ('+name') or unsubscribe ('-name', at its first place)
    var out = list.slice(), at;
    if (move.charAt(0) === '+') out.push(move.slice(1));
    else { at = out.indexOf(move.slice(1)); if (at >= 0) out.splice(at, 1); }
    return out;
  }
  function moveLine(move) { return 'claw.' + (move.charAt(0) === '+' ? 'subscribe(' : 'unsubscribe(') + move.slice(1) + ')'; }
  kind('B3.2.5', {
    id: 'told', q: 8, land: 2, form: 'Gostan', tag: 'from the screen back to the caller', keeps: 'the classes `Phone` and `Sign`',
    list: mix([['swap', 15], ['silent', 12], ['back', 12], ['visit', 8], ['twice', 13]]),
    make: function (r, what) {
      var WHO = ['owner', 'sign', 'technician'], who, moves, label = 'M' + r.int(40, 49), news = r.shuffle(['jammed', 'ready', 'empty', 'full']), later, lists, next, tries = 0;
      do {
        who = r.shuffle(WHO);
        moves = r.pick(MOVES[what]).map(function (m) { return m.charAt(0) + who['ABC'.indexOf(m.charAt(1))]; });
        lists = [[who[0], who[1]]];
        moves.forEach(function (m) { lists.push(moved(lists[lists.length - 1], m)); });
        later = r.pick(['+', '-']) + r.pick(WHO);
        next = moved(lists[2], later);
      } while (++tries < 500 && ([lists[1], lists[2], next].some(function (l) { return l.filter(function (w) { return w === 'sign'; }).length > 1; }) || !next.length || next.length > 4
        || (next.length === 1 && lists[2].length && r.bool(0.6)) || (next.indexOf('sign') < 0 && r.bool(0.5)) || (later.charAt(0) === '-' && lists[2].indexOf(later.slice(1)) < 0 && r.bool(0.3))));
      var shown = 0, said = function (w, n) { if (w !== 'sign') return w + ': ' + label + ' ' + n; shown += 1; return 'sign ' + shown + ': ' + label + ' is ' + n; };
      var screen = [].concat.apply([], lists.map(function (l, i) { return l.map(function (w) { return said(w, news[i]); }); }));
      var before = shown, signNow = next.indexOf('sign') >= 0 ? shown + 1 : 0;
      var top = ['claw = Claw("' + label + '", 8)', 'technician = Phone("technician")', 'owner = Phone("owner")', 'sign = Sign()'], call = function (n) { return 'claw.announce("' + n + '")'; };
      var caller = function (g) { return top.concat(['claw.subscribe(' + g[0] + ')', 'claw.subscribe(' + g[1] + ')', call(news[0]), g[2], call(news[1]), g[3], call(news[2])]); };
      var open = caller(['____', '____', '____', '____']).map(function (l, i) { var g = { 4: 1, 5: 2, 7: 3, 9: 4 }[i]; return g ? l + '   # gap ' + g : l; });
      var full = caller([who[0], who[1], moveLine(moves[0]), moveLine(moves[1])]), rest = [moveLine(later), call(news[3])];
      function first(at) {
        return pick('gap ' + (at + 1), WHO, who[at], WHO.map(function (w) { return [w, 'The list keeps the order in which the watchers joined. Read the lines with "' + news[0] + '".']; }));
      }
      function line(at) { // gap 3 (at 0) or gap 4 (at 1)
        var m = moves[at], name = m.slice(1), sign = m.charAt(0), turned = (sign === '+' ? '-' : '+') + name, a = news[at], b = news[at + 1], wrong = [], rightLine = moveLine(m), heard = lists[at + 1].length;
        wrong.push([moveLine(turned), 'Count the lines with "' + a + '" and the lines with "' + b + '". Did the list get longer or shorter?']);
        WHO.forEach(function (w) { ['+', '-'].forEach(function (x) { wrong.push([moveLine(x + w), heard ? 'Put the lines with "' + a + '" beside the lines with "' + b + '". Whose line is new, or gone?' : 'No line on the screen has "' + b + '". Who was still on the list when "' + a + '" was told?']); }); });
        wrong.push([rightLine.replace('claw.', ''), 'Nearly. Which object keeps the list? Its name stands in front of the dot.'], [rightLine.replace('(' + name + ')', '("' + name + '")'), 'Nearly. Lines 2 to 4 made three names, and a name stands without quotes.']);
        wrong.push([rightLine.replace('(' + name + ')', '(' + (name === 'sign' ? 'Sign()' : 'Phone("' + name + '")') + ')'), 'Nearly. That makes one more object. Lines 2 to 4 have a name for each watcher.'], [rightLine.replace('(' + name + ')', '()'), 'Nearly. Which watcher is it about? Its name stands in the brackets.']);
        wrong.push([name + '.' + rightLine.slice(5).split('(')[0] + '(claw)', 'The other way round: the machine keeps the list. Whose method is it?'], [call(b), 'That call is printed already, in the line below the gap.'], [call(a), 'That call is printed already, in the line above the gap.']);
        return typedCode('gap ' + (at + 3), [rightLine + ';'], wrong, rightLine);   // the same call in Java ends with a semicolon
      }
      var gaps = sameWidth([line(0), line(1)]), name = later.slice(1), joins = later.charAt(0) === '+', here = lists[2];
      var order = 'The list keeps the order in which the watchers joined. Who stands first on it now?';
      var told = seq('told, in order', next, [
        [here, 'Line 12 runs before the news. What does it do to the list?'],
        joins ? [[name].concat(here), '`subscribe` uses `append`. At which end of the list does a newcomer stand?'] : null,
        joins && here.indexOf(name) >= 0 ? [here, 'Does `subscribe` ask whether the watcher is on the list already?'] : null,
        !joins && here.indexOf(name) !== here.lastIndexOf(name) ? [here.filter(function (w) { return w !== name; }), 'How many places does `unsubscribe` take off the list?'] : null,
        !joins && here.indexOf(name) >= 0 ? [here.filter(function (w, i) { return i !== here.lastIndexOf(name); }), 'This watcher stands on the list twice. Which of the two places does `unsubscribe` take off?'] : null,
        [next.slice().reverse(), order], [['technician', 'owner', 'sign'], 'Lines 2 to 4 only make the watchers. Who is on the list now?'], [moved(moved([who[0], who[1]], later), ''), 'Gaps 3 and 4 changed the list before this.'],
        [next.filter(function (w, i) { return next.indexOf(w) === i; }), 'Who stands on the list twice is told twice.']
      ].filter(function (t) { return t && t[0].length && t[0].join() !== next.join(); }));
      var number = num('the number in the sign\u2019s line (0 if it prints nothing)', signNow, [
        signNow ? [0, 'Is the sign on the list when the last line runs?'] : [before + 1, 'Is the sign on the list when the last line runs?'],
        [4, 'The sign counts the news that it was told. Did it hear all of them?'], [before, signNow ? 'The sign adds one before it prints.' : 'Is the sign on the list when the last line runs?'],
        [1, 'Look at the sign\u2019s lines on the screen: where did its count stand?'], [before + 2, 'How often does the last line tell the sign?']
      ]);
      return {
        spec: { lines: open, screen: screen, later: rest },
        stem: [
          P('`Machine` has one more method now. `unsubscribe(watcher)` takes that watcher off the list. One who stands on the list twice loses the first place only. For one who is not on the list, nothing changes.'),
          P('These lines ran. In gaps 1 and 2 a name is missing. Gaps 3 and 4 are whole lines: each calls `subscribe` or `unsubscribe` with one of the three names.'),
          CODE('machine_new', FOLD.machine_new), CODE('watchers', FOLD.watchers), LINES(open, 'The caller, in Python'), { t: 'code', lang: 'text', lines: screen, cap: 'Everything on the screen' }
        ],
        parts: [
          part('The first two watchers on the list', [[first(0), first(1)]]),
          part('The two missing lines', [[gaps[0]], [gaps[1]]], { show: [LINES(full, 'The caller with its gaps filled', [5, 6, 8, 10])] }),
          part('Then line 12, `' + rest[0] + '`, and line 13, `' + rest[1] + '`, run. Who is told "' + news[3] + '"? Type the names, with commas', [[told], [number]], {
            show: [TABLE(['the news', 'told, in order'], lists.concat([next]).map(function (l, i) { return [news[i], l.length ? l.join(', ') : 'nobody']; }))]
          })
        ]
      };
    }
  });

  // ---------- question 12: more needs ----------
  // Each need: [setting, the need, the words that decide it, ...]. Those that ask for a pattern go on with what there is one of (or what
  // comes, or who waits) for the hints, and with the three names of part (b): the two right ones in the order of ROLES, and one more.
  // Those that ask for none go on with what is enough for them, and with a hint for each pattern
  var PATTERNS = ['singleton', 'factory', 'observer', 'no pattern'];
  var NEEDS = {
    S: [
      ['volume', 'An app has one volume setting. Every screen of the app must read and change that same setting.', 'that same setting', 'volume settings', ['the setting', 'the screens', 'the sounds']],
      ['errors', 'All classes of a program must write their errors into one log, so that it holds them in the order in which they came.', 'into one log', 'logs', ['the log', 'the classes', 'the errors']],
      ['pause', 'One object knows whether a game is paused. Every class of the game must ask that same object.', 'ask that same object', 'objects of this kind', ['that object', 'the classes', 'the players']],
      ['language', 'The language of an app is chosen once. Every page must read that one choice, and no page may hold a second one.', 'that one choice', 'choices', ['the choice', 'the pages', 'the words']],
      ['campsite', 'Three desks give out the places for tents. All of them must use one list of free places, or a place is given out twice.', 'must use one list', 'lists of free places', ['the list', 'the desks', 'the tents']],
      ['contest', 'Each cook in a contest has a screen. When a screen needs the time left, it must ask one and the same timer object.', 'one and the same timer object', 'timers', ['the timer', 'the screens', 'the cooks']],
      ['name tags', 'Ten helpers write name tags at a camp. One counter must hand the next number to all of them, so that no number comes twice.', 'One counter must hand the next number to all', 'counters', ['the counter', 'the helpers', 'the name tags']]
    ],
    F: [
      ['bike', 'An order says `city`, `cargo` or `race`. The program must make a folding bike of the class that belongs to the word.', 'the class that belongs to the word', 'bikes', ['the word', 'the bike object', 'the bike class']],
      ['gift', 'A card says `paper`, `cloth` or `net`. From that word the program must make the gift wrap, and each kind is a class of its own.', 'From that word the program must make', 'gift wraps', ['the word', 'the wrap object', 'the wrap class']],
      ['badge', 'A pupil types `pin`, `magnet` or `mirror`, and a button badge of that class must be made. One method knows the three classes.', 'a button badge of that class must be made', 'badges', ['the word', 'the badge object', 'the badge class']],
      ['knitting', 'A knitting chart is a text such as `kkpk`. Each letter must become an object: `k` of the class `Knit`, and `p` of the class `Purl`.', 'Each letter must become an object', 'stitches', ['the letter', 'the stitch object', 'the stitch class']],
      ['lens', 'An order holds the word `day` or `month`. The program must turn the word into a contact lens of the right class.', 'turn the word into a contact lens of the right class', 'lenses', ['the word', 'the lens object', 'the lens class']],
      ['peg', 'A form names the ground: `sand`, `grass` or `rock`. The right class of tent peg must be chosen from that word, and a peg made.', 'must be chosen from that word', 'pegs', ['the word', 'the peg object', 'the peg class']],
      ['sourdough', 'A recipe file holds the words `mix`, `fold` and `bake`. Each word stands for a class, and the program must make an object of it.', 'Each word stands for a class, and the program must make an object of it', 'steps', ['the word', 'the step object', 'the step class']]
    ],
    O: [
      ['camp bus', 'Parents sign up for news, or sign off, at any time. When the camp bus is back, all who are on the list must be told.', 'all who are on the list must be told', 'parents', ['the bus', 'the parents', 'the camp']],
      ['shoe', 'A shoe is sold out. When it is back in stock, every customer who asked for news must get a message.', 'every customer who asked for news must get a message', 'customers', ['the shoe', 'the customers', 'the message']],
      ['tide', 'Visitors to a rocky shore ask for news of low tide. When the water is low, the tide meter must tell each of them.', 'must tell each of them', 'visitors', ['the tide meter', 'the visitors', 'the shore']],
      ['baby', 'Phones and lamps join a baby monitor, and new ones may join at any time. When it hears a cry, it must let all of them know.', 'must let all of them know', 'phones and lamps', ['the monitor', 'the lamps', 'the cry']],
      ['tree', 'People follow a trumpet tree. On the day on which it flowers, a note must go to everybody who follows it.', 'a note must go to everybody who follows it', 'followers', ['the tree', 'the followers', 'the flowers']],
      ['bees', 'Gardeners leave their names at a bee hotel. When its last tube is taken, each of them must hear of it.', 'each of them must hear of it', 'gardeners', ['the bee hotel', 'the gardeners', 'the last tube']],
      ['hammock', 'Campers who wait for the hammock leave their names. When it is free again, word must go to all of them.', 'word must go to all of them', 'campers', ['the hammock', 'the campers', 'the names']]
    ],
    N: [
      ['piano', 'Each of the 88 keys of a piano keeps a note of its own.', 'a note of its own', 'an attribute of each key', ['How many objects keep a note here? Is it the same note for all?', 'Does a word come in here that decides between classes?', 'Does a key have to tell anybody about its note?']],
      ['snow globe', 'A snow globe counts how often it was shaken, and its getter gives the number back.', 'its getter gives the number back', 'an attribute and a getter', ['Whose number is it: that of the whole program, or that of one globe?', 'Does a word come in here that decides between classes?', 'Does the globe tell anybody, or does somebody ask it?']],
      ['stove', 'A camp has one stove today and gets two more next month. Each stove keeps its own gas level.', 'its own gas level', 'an attribute of each stove', ['How many stoves will there be next month, and how many gas levels?', 'Does a word come in here that decides between classes?', 'Does a stove have to tell anybody about its gas level?']],
      ['album', 'A sticker album goes through its pages and adds up the stickers.', 'goes through its pages and adds up', 'a method with a loop', ['Is this about who can reach the album, or about what it does with its own pages?', 'Does a word come in here that decides between classes?', 'Who waits for news here?']],
      ['mushroom', 'A mushroom kit works out from its own start date whether it is ready, and it does so only when its owner asks.', 'only when its owner asks', 'a method', ['Is the start date shared by the whole program, or does each kit have its own?', 'Does a word come in here that decides between classes?', 'Does the kit tell its owner, or does the owner ask the kit?']],
      ['tickets', 'All 200 tickets of a cooking contest are made from the one class `Ticket`.', 'are made from the one class `Ticket`', 'a loop and the constructor', ['One class is not one object. How many objects are there?', 'How many classes can a ticket be made from?', 'Who waits for news here?']],
      ['rows', 'Two knitters sit side by side, and each keeps a count of rows for themselves.', 'each keeps a count of rows for themselves', 'an attribute of each knitter', ['How many counts are there, and does anybody share them?', 'Does a word come in here that decides between classes?', 'Does a knitter have to tell anybody about the count?']],
      ['gas', 'A camper looks at the gas level of a stove at the moment when the camper wants to know it.', 'at the moment when the camper wants to know it', 'a getter', ['Is this about one object for the whole program, or about one look at one stove?', 'Does a word come in here that decides between classes?', 'Does the stove send the news, or does the camper look?']],
      ['boxes', 'Forty gift boxes are made in a loop, and every one of them is a plain `Box`.', 'every one of them is a plain `Box`', 'a loop and the constructor', ['How many box objects does the loop make?', 'How many classes are there to choose from?', 'Who waits for news here?']]
    ]
  };
  var PATTERN_OF = { S: 'singleton', F: 'factory', O: 'observer', N: 'no pattern' };
  var ROLES = { S: ['the static attribute holds', '`get()` is called by'], F: ['`build` is given', '`build` gives back'], O: ['the object that sends the news', 'the method `update` stands in the class of'] };
  function needSays(key, n) { // the hint for each wrong pattern
    var thing = n[3];
    if (key === 'N') return { singleton: n[4][0], factory: n[4][1], observer: n[4][2] };
    if (key === 'S') return { factory: 'Does a word come in here that decides between classes?', observer: 'Has anybody asked for news here? Ask how many ' + thing + ' there may be.', 'no pattern': 'How do all of them get hold of the same object? Ask how many ' + thing + ' there may be.' };
    if (key === 'F') return { singleton: 'There can be many ' + thing + ', and of several classes. What must the program do with what comes in?', observer: 'Nobody waits for news here. Something comes in: what must come out?', 'no pattern': 'Somewhere the program must choose between classes. What does the choice depend on, and where should it stand?' };
    return { singleton: 'How many ' + thing + ' can there be? Ask what must happen to all of them.', factory: 'Does a word come in here that decides between classes? Ask who waits, and for what.', 'no pattern': 'It is not known in advance how many ' + thing + ' there will be. How does the news find all of them?' };
  }
  kind('B3.2.5', {
    id: 'needs', q: 12, land: 3, form: 'Can or not?', tag: 'the need', keeps: 'the three patterns',
    list: mix([['SFON', 12], ['SFNN', 4], ['SONN', 4], ['FONN', 4], ['SSFN', 3], ['SSON', 3], ['FFSN', 3], ['FFON', 3], ['OOSN', 3], ['OOFN', 3], ['SSFO', 3], ['FFSO', 3], ['OOSF', 3], ['SSNN', 3], ['FFNN', 3], ['OONN', 3]]),
    make: function (r, letters) {
      var near = { stove: 'gas', gas: 'stove', rows: 'knitting', knitting: 'rows', boxes: 'gift', gift: 'boxes', contest: 'tickets', tickets: 'contest' };
      var keys = r.shuffle(letters.split('')).concat([r.pick(['S', 'F', 'O'])]), used = [], needs = keys.map(function (key) {
        var n = r.pick(NEEDS[key].filter(function (x) { return used.indexOf(x[0]) < 0 && used.indexOf(near[x[0]]) < 0; }));
        used.push(n[0]);
        return n;
      });
      var fields = range(0, 4).map(function (i) {
        var says = needSays(keys[i], needs[i]), right = PATTERN_OF[keys[i]];
        return pick('need ' + (i + 1), PATTERNS, right, PATTERNS.map(function (x) { return says[x] ? [x, says[x]] : null; }));
      });
      var key = keys[4], n = needs[4], names = n[4], options = names.slice().sort(), role = ROLES[key];
      var says = {
        S: ['There must be one of it, and all of them share it. What is it here?', 'Who needs the one object, and asks for it?'],
        F: ['What does the caller know before the call?', 'A class is a plan, and the caller needs something made from it. What goes in, and what comes out?'],
        O: ['Who keeps the list, and knows first that something has happened?', 'Who stands on the list, and does something when the news comes?']
      }[key];
      var two = role.map(function (l, i) { return pick(l, options, names[i], options.map(function (o) { return [o, says[i]]; })); });
      return {
        spec: { needs: needs.slice(0, 4).map(function (x) { return x[1]; }), one: n[1], pattern: PATTERN_OF[key] },
        stem: [
          P('Four needs, each from another program. Take a pattern only where the words of the need ask for one.'),
          TABLE(['', 'the need'], needs.slice(0, 4).map(function (x, i) { return ['**' + (i + 1) + '**', x[1]]; }))
        ],
        parts: [
          part('The pattern for each need, or no pattern', [[fields[0], fields[1]], [fields[2], fields[3]]], {
            show: [TABLE(['need', 'pattern', 'the words that decide it'], range(0, 4).map(function (i) {
              return [String(i + 1), PATTERN_OF[keys[i]], '"' + needs[i][2] + '"' + (keys[i] === 'N' ? '. Enough for it: ' + needs[i][3] : '')];
            }))]
          }),
          part('One more need. Its pattern is the ' + PATTERN_OF[key] + '. ' + n[1], [[two[0], two[1]]])
        ]
      };
    }
  });

  // ---------- question 13: another evening ----------
  // Two machines come from the workshop, and a phone and a sign join their lists. In 24 questions both are claws, in 36 one of them
  // is a ride or a chair, which has no news to tell. A claw runs empty in most of them, and in the others its loop is too short.
  // At times a watcher joins when the machine has run already, and at times the ledger gets a machine twice, too early or not at all
  var EVENINGS = mix([[['claw', 'claw', 1, 1], 11], [['claw', 'claw', 1, 0], 5], [['claw', 'claw', 0, 1], 5], [['claw', 'claw', 0, 0], 3],
    [['claw', 'other', 1, 0], 13], [['claw', 'other', 0, 0], 4], [['other', 'claw', 0, 1], 14], [['other', 'claw', 0, 0], 5]]);
  kind('B3.2.5', {
    id: 'three', q: 13, land: 4, form: 'Trace', tag: 'three patterns in one program', keeps: 'every class, but for one number',
    list: EVENINGS,
    make: function (r, item) {
      var SIDES = ['left', 'right'], prizes = r.int(2, 5), need = 3 * prizes, owner = r.pick(['owner', 'technician']), first = r.int(40, 48), labels = ['M' + first, 'M' + (first + 1)], kinds, rounds, tries = 0;
      do {
        kinds = item.slice(0, 2).map(function (k) { return k === 'other' ? r.pick(['ride', 'chair']) : k; });
        rounds = kinds.map(function (k, i) { return k === 'claw' ? (item[2 + i] ? need + r.pick([0, 1, 2, 3]) : need - r.int(1, 2)) : r.int(2, 6); });
      } while (++tries < 500 && rounds[0] === rounds[1]);
      // the steps: ['join', who, side], ['loop', side], ['book', side]
      var joins = r.sample([['phone', 0], ['phone', 1], ['sign', 0], ['sign', 1]], 3).map(function (j) { return ['join'].concat(j); });
      var when = r.pick(['all', 'all', 'all', 'between', 'between', 'end']), book = r.pick(['both', 'both', 'twice', 'early', 'one']), side = r.int(0, 1);
      var late = when === 'all' ? [] : [joins.pop()], mid = when === 'between' ? late : [], end = when === 'end' ? late : [];
      if (book === 'early') { mid = mid.concat([['book', 1]]); end = end.concat([['book', 0]]); }
      else end = end.concat(book === 'both' ? [['book', 0], ['book', 1]] : book === 'twice' ? [['book', side], ['book', side]] : [['book', side]]);
      var steps = joins.concat([['loop', 0]], mid, [['loop', 1]], end);
      var lists = [[], []], coins = [0, 0], news = [0, 0], told = [[], []], screen = [], total = 0, shown = 0, lines = { phone: 0, sign: 0 }, joined = { phone: 0, sign: 0 };
      function line(who, i, n) { return who === 'phone' ? owner + ': ' + labels[i] + ' empty' : 'sign ' + n + ': ' + labels[i] + ' is empty'; }
      steps.forEach(function (s) {
        if (s[0] === 'join') { lists[s[2]].push(s[1]); joined[s[1]] += 1; }
        else if (s[0] === 'book') total += coins[s[1]];
        else {
          coins[s[1]] = rounds[s[1]];
          if (kinds[s[1]] === 'claw' && rounds[s[1]] >= need) {
            news[s[1]] = need;
            told[s[1]] = lists[s[1]].slice();
            told[s[1]].forEach(function (who) { lines[who] += 1; if (who === 'sign') shown += 1; screen.push([line(who, s[1], shown), who, s[1]]); });
          }
        }
      });
      var use = ['phone = Phone("' + owner + '")', 'sign = Sign()'].concat(kinds.map(function (k, i) { return SIDES[i] + ' = Workshop.build("' + k + '", "' + labels[i] + '")'; }));
      steps.forEach(function (s) {
        if (s[0] === 'join') use.push(SIDES[s[2]] + '.subscribe(' + s[1] + ')');
        else if (s[0] === 'book') use.push('Ledger.get().write(' + SIDES[s[1]] + '.get_coins())');
        else use.push('for i in range(' + rounds[s[1]] + '):', '    ' + SIDES[s[1]] + '.insert_coin()', '    ' + SIDES[s[1]] + '.press()');
      });
      use.push('print(Ledger.get().get_total())');
      function press(i) {
        var k = kinds[i], claw = k === 'claw';
        return num('press of `' + SIDES[i] + '`', news[i], [
          claw ? [need, 'How often is `' + SIDES[i] + '` pressed in its loop?'] : [need, 'Read the word that made `' + SIDES[i] + '`. Does a line of that class call `announce`?'],
          claw ? [0, 'How many prizes does this claw hold, and at which plays does a prize fall?'] : null,
          [prizes, claw ? 'A prize falls at every third play only.' : 'Read the word that made `' + SIDES[i] + '`. Does a line of that class call `announce`?'],
          [3, claw ? 'The first prize falls then. Which prize brings the news?' : 'Read the word that made `' + SIDES[i] + '`. Does a line of that class call `announce`?'],
          [rounds[i], claw ? 'That is the last press of the loop. At which play does the last prize fall?' : 'Read the word that made `' + SIDES[i] + '`. Does a line of that class call `announce`?'],
          [24, claw ? 'Line 7 of the workshop has another number now.' : 'Read the word that made `' + SIDES[i] + '`. Does a line of that class call `announce`?']
        ]);
      }
      function count(who) {
        var ways = 'A watcher prints only when a machine on whose list it stands calls `announce`. Check each of its `subscribe` lines.';
        return num('lines from `' + who + '`', lines[who], [[joined[who], ways], [news.filter(Boolean).length, 'Was `' + who + '` on the list when each of these machines called `announce`?'], [0, ways], [1, ways], [2, ways], [need, 'A claw calls `announce` once: when its last prize has gone.']]);
      }
      var top = screen.length ? screen[0][0] : String(total), firstTraps = [];
      var wrongWho = 'Who stands first on the list of this machine when it calls `announce`?', wrongSide = 'Which machine is the first to call `announce`, and who is on its list at that moment?';
      // a slip in the wording is "nearly" only in the line that is right: in another line it gets the hint of that line
      function trap(who, i, text, near) {
        firstTraps.push([text, !screen.length ? 'Does `' + SIDES[i] + '` call `announce` in this program, and is anybody on its list then?' : screen[0][2] !== i ? wrongSide : screen[0][1] !== who ? wrongWho : near]);
      }
      [0, 1].forEach(function (i) {
        ['phone', 'sign'].forEach(function (who) {
          [1, 2].forEach(function (n) { trap(who, i, line(who, i, n), 'Nearly. How many lines has the sign shown before this one?'); });
          trap(who, i, line(who, i, 1).replace(':', ''), 'Nearly. Read the `print` line of `update`: what stands right behind the first words?');
        });
        trap('phone', i, owner + ': ' + labels[i] + ' is empty', 'Nearly. Read `update` of `Phone`: how does a phone word its line?');
        trap('sign', i, 'sign 1: ' + labels[i] + ' empty', 'Nearly. Read `update` of `Sign`: how does a sign word its line?');
        trap('phone', i, 'phone: ' + labels[i] + ' empty', 'Nearly. A phone prints what its constructor was given, and not the name of the variable.');
      });
      if (screen.length) firstTraps.push([String(total), 'Is that the first thing on the screen? What does a claw do when its last prize has gone?']);
      else firstTraps.push(['nothing', 'The last line of the caller prints something in any case.']);
      firstTraps.push(['prize', 'The loops press, and do not print what comes back. Which line of the classes prints?'], ['slip', 'The loops press, and do not print what comes back. Which line of the classes prints?'], ['empty', screen.length ? 'Nearly. Type the whole line, as `update` prints it.' : 'Does one of the machines call `announce` in this program, and is anybody on its list then?']);
      var L = rounds[0], R = rounds[1], bookSays = {
        both: 'Two lines write into the one book. Which coins does each of them bring?', one: 'How many lines write into the book here?', twice: 'Read the lines that write into the book one by one. Which machine does each of them name?',
        early: 'How many coins does `right` hold at the moment when its coins are written into the book?'
      }[book];
      var boxes = sameWidth([words('the first line', [top], firstTraps, top), words('the last line', [String(total)], [L + R, L, R, 2 * L, 2 * R, 0, need, need * 2].map(function (v) { return [String(v), bookSays]; }).concat(screen.length ? [[screen[screen.length - 1][0], 'Does a line of the caller print after that?']] : []), String(total))]);
      boxes.forEach(function (f) { f.w = 'wide'; });   // one width in every question: a narrow box would say that nobody is told
      var all = screen.map(function (x) { return x[0]; }).concat([String(total)]);
      return {
        spec: { prizes: prizes, use: use },
        stem: [
          P('Every class is as the pages print it, but for one number: line 7 of `Workshop` is `return Claw(label, ' + prizes + ')` now. This caller runs.'),
          CODE('claw_press', { fold: '`press()` of `Claw`, as the book prints it' }), CODE('watchers', FOLD.watchers), LINES(use, 'The caller, in Python')
        ],
        parts: [
          part('Count the presses of each machine from 1. During which press does it call `announce`? Type 0 if it never does', [[press(0)], [press(1)]]),
          part('The lines that each watcher prints in the whole run', [[count('phone'), count('sign')]], {
            show: [TABLE(['', 'its class', 'coins and presses', 'calls `announce`', 'on its list then'], [0, 1].map(function (i) {
              return ['`' + SIDES[i] + '`', starts(kinds[i]), String(rounds[i]), news[i] ? 'during press ' + news[i] : 'never', !news[i] ? MINUS : told[i].length ? told[i].map(tick).join(', ') : 'nobody'];
            }))]
          }),
          part('The screen', [[boxes[0]], [boxes[1]]], { show: [{ t: 'code', lang: 'text', lines: all, cap: 'The whole screen' }] })
        ]
      };
    }
  });
});
