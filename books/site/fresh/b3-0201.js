/* The fresh questions of flat B3.2.1, Inheritance. Only the page of this flat loads this script: see "Fresh questions"
   in site/README.md. tools/fresh/b3_0201.py answers each question again from the printed code. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, seq = K.seq, said = K.said, P = K.P, TABLE = K.TABLE, UML = K.UML, list = K.list, range = K.range;

  // the three classes of the flat. Its pages print them in Python only
  var CODE = K.listings('B3.2.1', {
    Machine: ['class Machine:', '    def __init__(self, label):', '        self.__label = label', '        self.__coins = 0', '', '    def insert_coin(self):', '        self.__coins += 1', '', '    def press(self):', '        return "nothing"', '', '    def get_label(self):', '        return self.__label', '', '    def get_coins(self):', '        return self.__coins'],
    Ride: ['class Ride(Machine):', '    def __init__(self, label, tune, seconds):', '        super().__init__(label)', '        self.__tune = tune', '        self.__seconds = seconds', '        self.__left = 0', '', '    def insert_coin(self):', '        super().insert_coin()', '        self.__left += self.__seconds', '', '    def press(self):', '        if self.__left == 0:', '            return "no coin"', '        return self.__tune', '', '    def get_left(self):', '        return self.__left'],
    Claw: ['class Claw(Machine):', '    def __init__(self, label, prizes):', '        super().__init__(label)', '        self.__prizes = prizes', '        self.__plays = 0', '', '    def press(self):', '        if self.__plays == self.get_coins():', '            return "no coin"', '        self.__plays += 1', '        if self.__plays % 3 == 0 and self.__prizes > 0:', '            self.__prizes -= 1', '            return "prize"', '        return "slip"', '', '    def get_prizes(self):', '        return self.__prizes']
  });
  function printed(names) { return names.map(function (x) { return CODE(x, { fold: 'The class `' + x + '`, as the book prints it' }); }); }
  var tick = function (x) { return '`' + x + '`'; };
  // lines that the pages do not print as they stand here, in both languages
  function BOTH(py, jv, cap, mark, jmark) {
    var b = { t: 'code', lang: 'python', lines: py, java: { lines: jv } };
    if (cap) b.cap = cap;
    if (mark && mark.length) { b.mark = mark; b.java.mark = jmark || mark; }
    return b;
  }

  // ---------- the family, for the answers: who writes which method, and what a call does to one machine ----------
  var UP = { Ride: 'Machine', Claw: 'Machine' }, WRITES = { Machine: ['insert_coin', 'press', 'get_label', 'get_coins'], Ride: ['insert_coin', 'press', 'get_left'], Claw: ['press', 'get_prizes'] };
  var JAVA = { insert_coin: 'insertCoin', press: 'press', get_label: 'getLabel', get_coins: 'getCoins', get_left: 'getLeft', get_prizes: 'getPrizes' };
  function writer(cls, method) { // the class whose lines run first, or null
    for (var c = cls; c; c = UP[c]) if (WRITES[c].indexOf(method) >= 0) return c;
    return null;
  }
  function machine(cls, values) { // what the constructor hands in, and the attributes that start at 0
    return { cls: cls, label: values[0], tune: cls === 'Ride' ? values[1] : null, seconds: cls === 'Ride' ? values[2] : 0, prizes: cls === 'Claw' ? values[1] : 0, coins: 0, left: 0, plays: 0 };
  }
  function call(m, method) { // what the call gives back
    if (method === 'insert_coin') { m.coins += 1; m.left += m.seconds; return null; }
    if (method === 'press') {
      if (m.cls === 'Machine') return 'nothing';
      if (m.cls === 'Ride') return m.left === 0 ? 'no coin' : m.tune;
      if (m.plays === m.coins) return 'no coin';
      m.plays += 1;
      if (m.plays % 3 === 0 && m.prizes > 0) { m.prizes -= 1; return 'prize'; }
      return 'slip';
    }
    return m[method.slice(4)];
  }
  function made(name, cls, values) { // the line that makes a machine, in Python and in Java
    var inside = values.map(function (v) { return typeof v === 'number' ? String(v) : '"' + v + '"'; }).join(', ');
    return [name + ' = ' + cls + '(' + inside + ')', cls + ' ' + name + ' = new ' + cls + '(' + inside + ');'];
  }
  function asked(name, method, shown) { // a call as one line, in Python and in Java
    var py = name + '.' + method + '()', jv = name + '.' + JAVA[method] + '()';
    return shown ? ['print(' + py + ')', 'System.out.println(' + jv + ');'] : [py, jv + ';'];
  }

  // ---------- question 1: the object before the dot ----------
  // The names x, y and z say nothing: lines 1 to 3 say which class each object was made from. Every question has a coin for a ride
  // (lines of two classes run), a call on a child that only the parent writes, and a press. Of the 60 extra calls, 24 find no class.
  kind('B3.2.1', {
    id: 'bench', q: 1, land: 1, form: 'Trace', tag: 'the object before the dot', keeps: 'the three classes', of: 60,
    make: function (r, no) {
      var NAMES = ['x', 'y', 'z'], classes = r.shuffle(['Ride', 'Claw', r.pick(['Machine', 'Machine', 'Machine', 'Ride', 'Claw'])]), seen = {}, secs = r.sample([30, 40, 45, 50, 75, 80, 90], 2), prizes = r.sample([3, 4, 5, 6, 7, 9, 10, 12], 2);
      var row = classes.map(function (cls, i) { // a second ride or claw has a label, and values, of its own
        var again = seen[cls] ? 1 : 0;
        seen[cls] = true;
        return [NAMES[i], cls, cls === 'Ride' ? [again ? 'M30' : 'M1', again ? 'Ikan Kekek' : 'Rasa Sayang', secs[again]] : cls === 'Claw' ? [again ? 'M31' : 'M2', prizes[again]] : ['M0']];
      });
      var MAY = { Machine: ['insert_coin', 'insert_coin', 'press', 'press', 'get_label'], Ride: ['insert_coin', 'insert_coin', 'insert_coin', 'press', 'press', 'get_label', 'get_left'], Claw: ['insert_coin', 'insert_coin', 'press', 'press', 'press', 'get_label', 'get_prizes'] };
      var calls, first, gives, after, last, tries = 0, is = function (method) { return function (c) { return c[1] === method; }; };
      // what the last press gives: a tune, a slip, no coin, or the word of the plain machine
      var out = ['tune', 'slip', 'no coin', 'tune', 'slip', 'no coin', classes.indexOf('Machine') >= 0 ? 'nothing' : 'slip'][no % 7];
      do {
        if (++tries > 20000) throw new Error('no such calls');
        calls = range(0, 4).map(function () { var i = r.int(0, 2); return [i, r.pick(MAY[classes[i]])]; });
        first = calls.map(function (c) { return writer(classes[c[0]], c[1]); });
        var ms = row.map(function (x) { return machine(x[1], x[2]); });
        gives = []; after = [];
        calls.forEach(function (c) { gives.push(call(ms[c[0]], c[1])); after.push(ms.map(function (m) { return m.coins; })); });
        last = calls.map(function (c) { return c[1]; }).lastIndexOf('press');
      } while (calls.filter(is('insert_coin')).length < 2 || last < 0 || (out === 'tune' ? ms[calls[last][0]].tune !== gives[last] : gives[last] !== out) || new Set(first).size < 2 || new Set(calls.map(function (c) { return c[0]; })).size < 2 ||
        !calls.some(function (c) { return c[1] === 'insert_coin' && classes[c[0]] === 'Ride'; }) || !calls.some(function (c, k) { return classes[c[0]] !== 'Machine' && first[k] === 'Machine'; }) ||
        calls.some(function (c, k) { return k && c[1] !== 'insert_coin' && calls[k - 1][0] === c[0] && calls[k - 1][1] === c[1]; }));
      // one more call: with no class that writes it (24 of 60), one that the parent writes (18), one that the class of the object writes (18)
      var want = no % 5 < 2 ? 'none' : no % 2 ? 'parent' : 'own', rest = [];
      range(0, 3).forEach(function (i) {
        ['get_label', 'get_coins', 'get_left', 'get_prizes'].forEach(function (m) {
          var by = writer(classes[i], m);
          if ((by === null ? 'none' : by === classes[i] ? 'own' : 'parent') === want && classes[i] !== (want === 'own' ? 'Machine' : '') && !calls.some(function (c) { return c[0] === i && c[1] === m; })) rest.push([i, m]);
        });
      });
      var more = r.pick(rest), by = writer(classes[more[0]], more[1]), cls = classes[more[0]];
      var end = after[3], total = end.reduce(function (a, b) { return a + b; }, 0), at = calls[last], who = classes[at[0]];
      var firstHint = function (i, method, wrong) { // the slip behind a wrong class
        if (wrong !== classes[i] && wrong !== UP[classes[i]]) return 'Which class was `' + NAMES[i] + '` made from? Read lines 1 to 3.';
        return wrong === classes[i] ? 'Look for `' + method + '` in the listing of `' + wrong + '`. Is it written there?' : 'Python starts in the class of the object. Does that class write `' + method + '` itself?';
      };
      var O = ['Machine', 'Ride', 'Claw'];
      var fields = calls.map(function (c, k) { return pick('line ' + (k + 4), O, first[k], O.map(function (o) { return [o, firstHint(c[0], c[1], o)]; })); });
      var runs = function (c) { // every class whose lines run, in order: a method may call one of the parent
        var w = writer(classes[c[0]], c[1]);
        return w === 'Ride' && c[1] === 'insert_coin' || w === 'Claw' && c[1] === 'press' ? w + ', then Machine' : w;
      };
      var own = 'Read the `press()` of the class that `' + NAMES[at[0]] + '` was made from.';
      var saidTraps = ['nothing', 'no coin', 'slip', 'prize'].concat(ms.map(function (m) { return m.tune; })).filter(Boolean).map(function (t) {
        if (t === 'nothing') return [t, 'That is what a plain machine gives back. Does the class of `' + NAMES[at[0]] + '` write `press` again?'];
        if (t === 'no coin') return [t, who === 'Machine' ? own : 'Count the coins that went into `' + NAMES[at[0]] + '` before this line.'];
        if (t === 'slip' || t === 'prize') return [t, who !== 'Claw' ? own : t === 'prize' ? 'Only every third play can give a prize.' : 'Read line 8 of `Claw`. Is a coin waiting in `' + NAMES[at[0]] + '`?'];
        return [t, who !== 'Ride' ? own : ms[at[0]].tune === t ? 'A ride plays when `left` is above 0. Did a coin go into `' + NAMES[at[0]] + '` before this line?' : 'That is the tune of another ride. Read lines 1 to 3.'];
      });
      var withoutChild = end.map(function (n, i) { return classes[i] === 'Claw' ? 0 : n; }), withoutRide = end.map(function (n, i) { return classes[i] === 'Ride' ? 0 : n; });
      var code = row.map(function (x) { return made(x[0], x[1], x[2]); }).concat(calls.map(function (c) { return asked(NAMES[c[0]], c[1], c[1] !== 'insert_coin'); }));
      return {
        spec: { made: row, calls: calls.map(function (c) { return [NAMES[c[0]], c[1]]; }), more: [NAMES[more[0]], more[1]] },
        stem: [
          P('Three machines are made from the classes of the book, and four calls follow. The names `x`, `y` and `z` do not say what kind of machine each one is.'),
          BOTH(code.map(function (c) { return c[0]; }), code.map(function (c) { return c[1]; }))
        ].concat(printed(['Machine', 'Ride', 'Claw'])),
        parts: [
          part('The class whose lines run first in each call', [[fields[0], fields[1]], [fields[2], fields[3]]]),
          part('The last press and the coins', [[said('line ' + (last + 4) + ' prints', gives[last], saidTraps)], [
            seq('the coins of `x`, `y` and `z` at the end, in this order', end, [
              [withoutChild, 'The listing of `Claw` has no line that counts coins. Which lines run when a coin goes into a claw?'],
              [withoutRide, 'Read line 9 of `Ride`. Which method does it call?'],
              [[total, total, total], 'Each object counts its own coins. Read the name in front of each dot.'],
              [end.slice().reverse(), 'The order is `x`, `y`, `z`.'],
              [after[2], 'The coins are asked for after line 7.']
            ])
          ]], { show: [TABLE(['line', 'the object is a', 'runs lines of', 'coins of x, y, z'], calls.map(function (c, k) { return [String(k + 4), classes[c[0]], runs(c), list(after[k])]; }))] }),
          part('After line 7 comes one more line, `' + asked(NAMES[more[0]], more[1], true)[0] + '`', [[
            pick('it runs lines of', O.concat('no class'), by || 'no class', O.map(function (o) {
              if (by === null) return [o, o === cls || o === UP[cls] ? 'Look for `' + more[1] + '` in the listing of `' + o + '`.' : 'Which class was `' + NAMES[more[0]] + '` made from? Read lines 1 to 3.'];
              return [o, firstHint(more[0], more[1], o)];
            }).concat([['no class', 'Look in the class of `' + NAMES[more[0]] + '`, and then in the class above it' + (cls === 'Machine' ? ', if there is one' : '') + '.']]))
          ]], { why: by === null ? '`' + NAMES[more[0]] + '` is a `' + cls + '`, and `' + more[1] + '` is written in `' + (more[1] === 'get_left' ? 'Ride' : 'Claw') + '` only. Python stops at this line. Java does not compile it.'
            : by === cls ? '`' + NAMES[more[0]] + '` is a `' + cls + '`, and that class writes `' + more[1] + '` itself.' : '`' + NAMES[more[0]] + '` is a `' + cls + '`, which has no lines for `' + more[1] + '`. So Python looks in the parent, and the lines of `Machine` run.' })
        ]
      };
    }
  });

  // ---------- question 3: from the answers back to the class ----------
  // The family has a child of a child: it stands under Ride in half of the questions, and under Claw in the other half. Each machine
  // shows two of its four answers, and they fit one class only. The lost answers that are asked for are about a class above the
  // machine's own (yes), a class below it, or a class beside it (no).
  kind('B3.2.1', {
    id: 'asks', q: 3, land: 1, form: 'Gostan', tag: 'from the answers back to the class', keeps: 'yes or no to every class', of: 60,
    make: function (r, no) {
      var top = no % 2 ? 'Ride' : 'Claw', side = top === 'Ride' ? 'Claw' : 'Ride', low = top === 'Ride' ? 'NightRide' : 'NightClaw', ALL = ['Machine', 'Ride', 'Claw', low], up = { Ride: 'Machine', Claw: 'Machine' }, ABC = ['a', 'b', 'c'];
      up[low] = top;
      var above = function (cls) { return up[cls] ? [up[cls]].concat(above(up[cls])) : []; }, says = function (cls, q) { return cls === q || above(cls).indexOf(q) >= 0; }, word = function (yes) { return yes ? 'yes' : 'no'; };
      var classes = r.bool(0.7) ? r.sample(ALL, 3) : r.shuffle(r.sample(ALL, 2).concat(r.pick(ALL)));
      var rows = classes.map(function (cls) { // two answers that leave one class only
        var must = cls === 'Machine' ? ['Ride', 'Claw'] : cls === top ? [top, low] : [cls, r.pick(ALL.filter(function (q) { return q !== cls; }))];
        var lost = ALL.filter(function (q) { return must.indexOf(q) < 0; }), yes = lost.filter(function (q) { return says(cls, q); }), not = lost.filter(function (q) { return !says(cls, q); });
        return { cls: cls, shown: must, ask: r.pick(!not.length || yes.length && r.bool(0.6) ? yes : not) };
      });
      var cell = function (cls, q) { return word(says(cls, q)); };
      var fields = rows.map(function (x, i) {
        var name = 'machine ' + ABC[i];
        return [
          pick(name + ': its class', ALL, x.cls, ALL.filter(function (o) { return o !== x.cls; }).map(function (o) {
            return [o, 'Try it: ask a `' + o + '` object the two questions that are still answered in row ' + ABC[i] + '. Does it give the same two answers?'];
          })),
          pick(name + ': its answer to "a ' + x.ask + '?"', ['yes', 'no'], cell(x.cls, x.ask), ['yes', 'no'].map(function (w) {
            return [w, 'Find the class of machine ' + ABC[i] + ' in the diagram, and follow its line up. Which classes do you meet?'];
          }))
        ];
      });
      // three more rows: two that a class gives, and one that no class gives, for one of two reasons
      var two = r.bool(), bits = function (yes) { return ALL.map(function (q) { return word(yes.indexOf(q) >= 0); }); };
      var bad = two ? r.pick([['Machine', 'Ride', 'Claw'], ['Machine', 'Ride', 'Claw'], ALL]) : r.pick([['Machine', low], ['Machine', low], [top], [side], [top, low]]);
      var good = r.sample(ALL, 2).map(function (cls) { return { yes: [cls].concat(above(cls)), cls: cls }; }), three = r.shuffle([{ yes: bad, cls: null }].concat(good)), DEF = ['d', 'e', 'f'], where = three.map(function (x) { return x.cls; }).indexOf(null);
      var WHY = ['yes to a child, no to its parent', 'yes to two that are side by side'];
      // what a Java variable may hold: every machine in ten questions, two or one in the others
      var type, held, tries = 0;
      do { type = no % 6 === 0 ? 'Machine' : r.pick(['Ride', 'Claw', low, top]); held = ABC.filter(function (x, i) { return says(classes[i], type); }); } while (!held.length && ++tries < 200);
      if (!held.length) { type = 'Machine'; held = ABC.slice(); }
      var below = ABC.filter(function (x, i) { return classes[i] === type; }), wider = ABC.filter(function (x, i) { return says(classes[i], type) || says(type, classes[i]); });
      var may = seq('`' + type + ' m` may hold', held, [
        [below, 'Did you look at the classes below `' + type + '` too?'], [wider, 'Ask it of each machine: is it a kind of `' + type + '`?'],
        [ABC, 'Ask it of each machine: is it a kind of `' + type + '`?'], [ABC.filter(function (x) { return held.indexOf(x) < 0; }), 'Take one of these machines. Is it a kind of `' + type + '`?']
      ].concat(held.length < 2 ? [] : held.map(function (x) { return [held.filter(function (y) { return y !== x; }), 'Ask it of each machine again. Follow its line up: do you meet `' + type + '`?']; })));
      may.set = true;
      var bare = function (name) { return { name: name, abstract: false, attrs: [], ops: [], bare: true }; }, boxes = {};
      ALL.forEach(function (n) { boxes[n] = bare(n); });
      return {
        spec: { child: [low, top], rows: rows.map(function (x) { return ALL.map(function (q) { return x.shown.indexOf(q) < 0 ? null : says(x.cls, q); }); }), ask: rows.map(function (x) { return x.ask; }), more: three.map(function (x) { return ALL.map(function (q) { return x.yes.indexOf(q) >= 0; }); }), type: type },
        stem: [
          P('The family has four classes now. Each machine under the cloth was made from one of them, and two machines can be of one class. Each was asked four questions, such as `isinstance(a, Ride)`. (Java: `a instanceof Ride`, where `a` is a variable of the type `Machine`.) Two answers of each machine are lost.'),
          UML([{ k: 'diagram', rows: [['Machine'], ['Ride', 'Claw'], [low]], boxes: boxes, links: [{ kind: 'inherits', from: 'Ride', to: 'Machine' }, { kind: 'inherits', from: 'Claw', to: 'Machine' }, { kind: 'inherits', from: low, to: top }] }]),
          TABLE([''].concat(ALL.map(function (q) { return 'a ' + q + '?'; })), rows.map(function (x, i) { return ['**' + ABC[i] + '**'].concat(ALL.map(function (q) { return x.shown.indexOf(q) < 0 ? 'lost' : cell(x.cls, q); })); }), 'The machines under the cloth'),
          TABLE([''].concat(ALL.map(function (q) { return 'a ' + q + '?'; })), three.map(function (x, i) { return ['**' + DEF[i] + '**'].concat(bits(x.yes)); }), 'Three more rows, typed by hand')
        ],
        parts: [
          part('The class of each machine, and one of its lost answers', fields, { show: [TABLE(['', 'its class', 'and so it is also'], rows.map(function (x, i) { return ['**' + ABC[i] + '**', x.cls, above(x.cls).join(', ') || 'nothing more']; }))] }),
          part('The row that no machine of this family can give, and the two answers in it that cannot stand together', [[
            pick('the row', ['d', 'e', 'f'], DEF[where], three.map(function (x, i) { return [DEF[i], 'This row fits one of the four classes. Look for it in the diagram.']; })),
            pick('it says', WHY, WHY[two ? 1 : 0], WHY.map(function (w) { return [w, 'Take the classes with a yes in this row. Is there a line between two of them in the diagram?']; }))
          ]], { why: two ? 'Nothing in this family is a kind of `Ride` and of `Claw` at once: no class stands under both.' : 'A child is a kind of its parent, so a yes to the child brings a yes to the parent.' }),
          part('Java has a variable `m` of the type `' + type + '`. The machines of the first table that it may hold', [[may]], { why: 'A variable of the type `' + type + '` may hold ' + (type === 'Machine' ? 'every machine of the family.' : type === low || type === side ? 'a `' + type + '` object only, because no class stands under it.' : 'a `' + type + '` object, and a `' + low + '` object too.') })
        ]
      };
    }
  });

  // ---------- question 4: the call to the parent's constructor ----------
  // The call is gone from Ride in half of the questions, and from Claw in the other half. The program uses a machine of the whole class
  // too. It reaches its end in 12 of 60. In Java, what Machine offers decides: 20 do not compile, 20 get a label that Machine writes, 20 none.
  kind('B3.2.1', {
    id: 'built', q: 4, land: 2, form: 'Predict', tag: 'the call to the parent’s constructor', keeps: 'every other line', of: 60,
    make: function (r, no) {
      var gone = no % 2 ? 'Claw' : 'Ride', whole = gone === 'Ride' ? 'Claw' : 'Ride', NAME = { Ride: 'rocket', Claw: 'claw' }, obj = NAME[gone], kindOf = gone === 'Ride' ? 'ride' : 'claw';
      var values = { Ride: ['M1', r.pick(['Rasa Sayang', 'Mo Li Hua', 'Ikan Kekek', 'Suriram']), r.pick([30, 40, 45, 50, 60, 75, 90])], Claw: ['M2', r.int(3, 12)] };
      var NEEDS = { get_label: 'label', get_coins: 'coins', insert_coin: 'coins', press: gone === 'Claw' ? 'coins' : 'none', get_left: 'none', get_prizes: 'none' };
      var own = gone === 'Ride' ? ['get_left', 'press', 'get_coins', 'insert_coin'] : ['press', 'get_coins', 'insert_coin'];
      var alone = r.shuffle(gone === 'Ride' ? ['get_label'].concat(r.sample(own, 3)) : ['get_label', 'get_prizes'].concat(r.sample(own, 2)));
      // five statements. The damaged object does something that works, and the whole one does something that the damaged one could not
      var toEnd = no % 5 === 4, lines, tries = 0, CALLS = { Ride: ['press', 'press', 'get_left', 'get_label', 'get_coins', 'insert_coin'], Claw: ['press', 'press', 'get_prizes', 'get_label', 'get_coins', 'insert_coin'] }, stop, gives, all;
      var SAFE = { Ride: ['press', 'get_left'], Claw: ['get_prizes'] };
      do {
        if (++tries > 20000) throw new Error('no such program');
        lines = range(0, 5).map(function () { var cls = r.pick(['Ride', 'Claw']); return [cls, r.pick(toEnd && cls === gone ? SAFE[gone] : CALLS[cls])]; });
        var ms = { Ride: machine('Ride', values.Ride), Claw: machine('Claw', values.Claw) };
        all = lines.map(function (x) { return call(ms[x[0]], x[1]); });     // what the lines give when no line is gone
        stop = -1;
        lines.forEach(function (x, k) { if (stop < 0 && x[0] === gone && NEEDS[x[1]] !== 'none') stop = k; });
        // a damaged ride never gets seconds, and a damaged claw never plays: what they give before the stop
        ms = { Ride: machine('Ride', values.Ride), Claw: machine('Claw', values.Claw) };
        gives = lines.slice(0, stop < 0 ? 5 : stop).map(function (x) { return call(ms[x[0]], x[1]); });
      } while ((toEnd ? stop >= 0 : stop < 2) || !gives.some(function (g) { return g !== null; }) || !lines.slice(0, stop < 0 ? 5 : stop).some(function (x) { return x[0] === gone; }) ||
        !lines.slice(0, stop < 0 ? 5 : stop).some(function (x) { return x[0] === whole && (x[1] === 'get_label' || x[1] === 'insert_coin' || x[1] === 'get_coins'); }) ||
        lines.some(function (x, k) { return k && x[1] !== 'insert_coin' && lines.slice(0, k).some(function (y) { return y[0] === x[0] && y[1] === x[1] && x[1] !== 'press'; }); }) ||
        lines.some(function (x, k) { return k && lines[k - 1][0] === x[0] && lines[k - 1][1] === x[1]; }) || (!toEnd && lines.slice(stop + 1).every(function (x) { return x[0] !== whole; }) && stop < 4));
      var shown = gives.filter(function (g) { return g !== null; }), lastOut = shown[shown.length - 1];
      var stopsAt = stop < 0 ? 'the end' : 'line ' + (stop + 3), STOPS = range(1, 8).map(function (k) { return 'line ' + k; }).concat(['the end']);
      var makes = 'Python makes the ' + kindOf + ' without complaint, because the other lines of its constructor still run. Which later line needs something that was never made?';
      var stopHint = function (k) { // k: the number of the line that the learner chose
        if (k < 3) return k === (gone === 'Ride' ? 1 : 2) ? makes : 'This line makes `' + NAME[whole] + '`. Is a line gone from the class of that machine?';
        var x = lines[k - 3];
        if (x[0] === whole) return 'This line asks `' + NAME[whole] + '`. Is a line gone from the class of that machine?';
        if (NEEDS[x[1]] === 'none') return 'Read the lines that this call runs. Which attributes do they use, and does `' + gone + '` still make them?';
        return 'Read each line above this one. Does one of them need something that was never made?';
      };
      // Java: what the class Machine offers
      var spare = r.pick(['new', 'spare']), way = no % 3, second = r.bool(), plain = '    private String label;', own0 = '    private int coins = 0;';
      var withValue = ['    public Machine(String label) {', '        this.label = label;', '    }'], empty = function (line) { return ['', '    public Machine() {'].concat(line ? ['        ' + line] : [], ['    }']); };
      var java = ['class Machine {'].concat(
        second && way < 2 ? ['    private String label = "' + spare + '";', own0] : [plain, second ? '    private int coins;' : own0],
        way === 0 ? [] : empty(way === 1 && !second ? 'label = "' + spare + '";' : way === 2 && second ? 'coins = 0;' : ''), [''], withValue);
      var A = 'a ' + kindOf + ' ', O = ['it does not compile', A + 'with the label "' + values[gone][0] + '"', A + 'with the label "' + spare + '"', A + 'without a label'], right = O[[0, 2, 3][way]];
      var code = [made('rocket', 'Ride', values.Ride), made('claw', 'Claw', values.Claw)].concat(lines.map(function (x) { return asked(NAME[x[0]], x[1], x[1] !== 'insert_coin'); })).map(function (x) { return x[0]; });
      var asksFor = function (cls) { return lines.some(function (x) { return x[0] === cls && x[1] === 'press'; }); };
      var reads = { Ride: { press: 'left', get_left: 'left' }, Claw: { get_prizes: 'prizes' } }[gone];
      return {
        spec: { gone: gone, values: values, alone: alone, lines: lines.map(function (x) { return [NAME[x[0]], x[1]]; }), java: java },
        stem: [
          P('In this copy of `' + gone + '`, the call to the parent’s constructor is gone: line 3 is only a comment now. `Machine` and `' + whole + '` are whole.'),
          CODE(gone, { edits: [['super().__init__(label)', '# the call to the parent is gone']], mark: [3], cap: 'One line is gone' }),
          K.LINES(code, 'The program'),
          P('In Java the same call, `super(label);`, is gone from `' + gone + '`. There the class `Machine` starts like this:'),
          { t: 'code', lang: 'java', lines: java, cap: 'The top of `Machine` in Java' }
        ].concat(printed(['Machine', whole])),
        parts: [
          part('Each call is tried on its own, on a new ' + kindOf + ' of the damaged class. The attribute that Python looks for and does not find, or none', [alone.slice(0, 2), alone.slice(2)].map(function (two) {
            return two.map(function (m) {
              return pick('`' + obj + '.' + m + '()`', ['label', 'coins', 'none'], NEEDS[m], ['label', 'coins', 'none'].map(function (o) {
                if (NEEDS[m] === 'none') return [o, 'Read the lines that this call runs. Do they use `' + o + '`?'];
                return [o, o === 'none' ? 'Which class writes the lines that this call runs, and which attributes do they use? The line that is gone made two attributes.' : 'Read the lines that this call runs, one after the other. At which attribute does Python stop?'];
              }));
            });
          }), { show: [TABLE(['call', 'it reads', 'is that in the object?'], alone.map(function (m) { return ['`' + m + '()`', NEEDS[m] === 'none' ? '`' + reads[m] + '`' : (gone === 'Claw' && m === 'press' ? '`plays`, then ' : '') + '`' + NEEDS[m] + '`', NEEDS[m] === 'none' ? 'yes: `' + gone + '` makes it' : (gone === 'Claw' && m === 'press' ? '`plays` yes, `coins` no' : 'no') + ': only `Machine` makes ' + (gone === 'Claw' && m === 'press' ? 'the coins' : 'it')]; }))] }),
          part('The whole program runs, from line 1', [[
            pick('Python stops at', STOPS, stopsAt, STOPS.map(function (o, k) { return [o, o === 'the end' ? 'Take the lines that use `' + obj + '`, one by one. Which attribute does each of them read?' : stopHint(k + 1)]; }))
          ], [
            said('the last thing that it prints', lastOut, all.map(function (v, k) { // every other value that a line gives, or would give
              if (v === null || String(v) === String(lastOut)) return null;
              v = String(v);
              if (k === stop) return [v, 'That is what the line would print with the whole class. Does this line run to its end here?'];
              return [v, stop >= 0 && k > stop ? 'Does Python reach the line that prints this?' : 'Is that the last thing? Follow the program line by line.'];
            }).concat([
              asksFor('Ride') ? [values.Ride[1], 'Did a coin reach `rocket` before that press?'] : null,
              asksFor('Claw') ? ['slip', 'Did a coin reach `claw` before that press?'] : null,
              asksFor('Ride') || asksFor('Claw') ? ['nothing', 'That is what a plain machine gives. Which machine does each line use?'] : null,
              ['M1', 'Does this run print the label of `rocket` last?'], ['M2', 'Does this run print the label of `claw` last?']
            ]))
          ]], { why: stop < 0 ? 'The program reaches its end. The calls on `' + obj + '` use only what the lines of `' + gone + '` still make.' : 'Line ' + (stop + 3) + ' needs `' + NEEDS[lines[stop][1]] + '`, which only the constructor of `Machine` makes. Python finds that out when the line runs, and not when the ' + kindOf + ' is made.' }),
          part('In Java, what `new ' + made('x', gone, values[gone])[0].slice(4) + '` gives', [[
            pick('it gives', O, right, [
              [O[0], 'Java puts in `super()` without values by itself. Look for a constructor of `Machine` that takes no values.'],
              [O[1], 'Which line would hand that label to `Machine`? Is it still there?'],
              [O[2], way === 0 ? 'Java puts in `super()` without values by itself. Look for a constructor of `Machine` that takes no values.' : 'Read the constructor without values, and the two lines of the attributes. Does one of them write a label?'],
              [O[3], way === 0 ? 'Java puts in `super()` without values by itself. Look for a constructor of `Machine` that takes no values.' : 'Read the constructor without values, and the two lines of the attributes. Does one of them write a label?']
            ])
          ]], { why: 'Java puts in `super()` without values when a constructor does not call its parent. ' + (way === 0 ? '`Machine` has no constructor without values, so Java refuses the class.' : way === 1 ? '`Machine` has a constructor without values, and every ' + kindOf + ' gets the label "' + spare + '" from `Machine`.' : '`Machine` has a constructor without values, and nothing there writes a label.') })
        ]
      };
    }
  });

  // ---------- question 5: the getter becomes the attribute's name ----------
  // One new method, in the class that owns the attribute (20 of 60: it works), or in another one: a line that only sets makes one more
  // attribute there (20), and a line that reads first stops (20). The other class is a child in some questions, and the parent in others.
  var OWNER = { label: 'Machine', coins: 'Machine', left: 'Ride', prizes: 'Claw' };
  var JOBS = [ // the method, the value it takes, its line, and what it is for
    { py: 'clear', jv: 'clear', at: 'coins', line: '= 0', does: 'set the coins back to 0' },
    { py: 'rename', jv: 'rename', at: 'label', takes: 'label', line: '= label', does: 'give the machine a new label' },
    { py: 'stop', jv: 'stop', at: 'left', line: '= 0', does: 'end the ride, with no seconds left' },
    { py: 'refill', jv: 'refill', at: 'prizes', takes: 'prizes', line: '= prizes', does: 'set the number of prizes' },
    { py: 'free_turn', jv: 'freeTurn', at: 'coins', line: '+= 1', does: 'add 1 to the coins, for a free turn' },
    { py: 'take_back', jv: 'takeBack', at: 'coins', line: '-= 1', does: 'take 1 off the coins' },
    { py: 'add_time', jv: 'addTime', at: 'left', takes: 'seconds', line: '+= seconds', does: 'add seconds to the time that is left' },
    { py: 'add_prizes', jv: 'addPrizes', at: 'prizes', takes: 'number', line: '+= number', does: 'put more prizes in' }
  ];
  var JLINES = [['coins = 0;', 'coins', true], ['label = "M30";', 'label', true], ['left = 0;', 'left', true], ['prizes = 5;', 'prizes', true], ['int n = getCoins();', 'coins'], ['String s = getLabel();', 'label'], ['int n = getLeft();', 'left'], ['int n = getPrizes();', 'prizes']];
  kind('B3.2.1', {
    id: 'meter', q: 5, land: 2, form: 'Sabo', tag: 'the getter becomes the attribute’s name', bug: true, keeps: 'two underscores', of: 60,
    make: function (r, no) {
      var way = no % 3, job = r.pick(JOBS.filter(function (j) { return way === 0 || (j.line.charAt(0) === '=') === (way === 2); })), owner = OWNER[job.at];
      var cls = way === 0 ? owner : owner === 'Machine' ? r.pick(['Ride', 'Claw']) : 'Machine';
      var kindOf = owner !== 'Machine' ? owner : cls !== 'Machine' ? cls : r.pick(['Ride', 'Claw']), obj = kindOf === 'Ride' ? 'rocket' : 'claw';
      var values = kindOf === 'Ride' ? ['M1', r.pick(['Rasa Sayang', 'Mo Li Hua', 'Ikan Kekek', 'Suriram']), r.pick([20, 30, 40, 45, 50, 60])] : ['M2', r.int(3, 9)];
      var coins = job.at === 'prizes' ? 1 : r.int(2, 3), given = { label: 'M' + r.int(30, 49), prizes: r.int(10, 20), seconds: r.pick([10, 15, 25]), number: r.int(2, 6) }[job.takes];
      var m = machine(kindOf, values);
      range(0, coins).forEach(function () { call(m, 'insert_coin'); });
      var old = m[job.at], want = job.takes ? (job.line.charAt(0) === '=' ? given : old + given) : job.line === '= 0' ? 0 : job.line === '+= 1' ? old + 1 : old - 1, end = way === 0 ? want : old;
      var head = 'def ' + job.py + '(self' + (job.takes ? ', ' + job.takes : '') + '):', set = 'self.__' + job.at + ' ' + job.line, getter = 'get_' + job.at;
      var inside = job.takes ? typeof given === 'number' ? String(given) : '"' + given + '"' : '';
      var typed = [made(obj, kindOf, values)[0]].concat(range(0, coins).map(function () { return obj + '.insert_coin()'; }), [obj + '.' + job.py + '(' + inside + ')', 'print(' + obj + '.' + getter + '())']), at = typed.length - 1;
      var used = '_' + cls + '__' + job.at, kept = '_' + owner + '__' + job.at, RULE = 'Python puts an underscore and the name of a class in front of a name with two underscores. Look at the example with `_Chair__minutes`.';
      var nameField = function (label, right, other, hint) {
        var full = [right, 'self.' + right, obj + '.' + right];
        return K.typedCode(label, full, [other !== right ? [other, hint] : null, other !== right ? ['self.' + other, hint] : null].concat(
          ['Machine', 'Ride', 'Claw'].filter(function (c) { return c !== cls && c !== owner; }).map(function (c) { return ['_' + c + '__' + job.at, hint]; }),
          [['__' + job.at, RULE], ['self.__' + job.at, RULE], [job.at, RULE], ['self.' + job.at, RULE], [getter + '()', 'That is the getter. Which name does its line use in the object?'],
            [right.replace('__', '_'), 'Nearly. Count the underscores in the example, before the class and after it.'], [right.slice(1), 'Nearly. Count the underscores in the example, before the class and after it.']]), right);
      };
      var two = K.sameWidth([
        nameField('the marked line uses', used, kept, 'The name of the class in front is that of the class where the line stands. In which class does the marked line stand?'),
        nameField('`' + getter + '()` reads', kept, used, 'The name of the class in front is that of the class where the line stands. Which class writes `' + getter + '`?')
      ]);
      var O = ['does its job', 'stops with a message', 'makes one more attribute'], right = O[[0, 1, 2][way]];
      var HINT = {
        'does its job': 'Compare the two full names above. Does the marked line reach the value that the getter reads?',
        'stops with a message': way === 0 ? 'Compare the two full names above. Is the marked line in a class that has this attribute?' : 'A line with `=` alone does not read the old value. Does Python need to find the name first?',
        'makes one more attribute': way === 0 ? 'Compare the two full names above. Would a second name be made here?' : 'A line with `' + job.line.slice(0, 2) + '` reads the old value first. Is there a value under that name?'
      };
      var wrongs = [[want, 'That is what the method was meant to do. Does the marked line change the value that the getter reads?'], [old, 'That is the value before line ' + at + '. Does the marked line change it?']];
      if (job.at === 'coins') wrongs.push([0, 'Count the coins that went in, line by line.'], [coins + 1, 'Count the coins that went in, line by line.'], [coins - 1, 'Count the coins that went in, line by line.']);
      if (job.at === 'left') wrongs.push([values[2], 'How many coins went in? Each one adds the seconds again.'], [0, 'How many coins went in? Each one adds the seconds again.'], [old + values[2], 'Count the coins that went in, line by line.']);
      if (job.at === 'prizes') wrongs.push([values[1] - 1, 'Does a prize fall without a press?'], [0, 'Read line 1: how many prizes are in the claw?'], [values[1] + 1, 'Read line 1: how many prizes are in the claw?']);
      if (job.at === 'label') wrongs.push(['label', 'That is the name of the value, and not the value.']);
      var last = job.at === 'label' ? K.held('line ' + (at + 1) + ' prints', end, wrongs) : num('line ' + (at + 1) + ' prints', end, wrongs);
      // what the object holds at the end, under the names that Python uses
      var holds = [['_Machine__label', '"' + m.label + '"'], ['_Machine__coins', m.coins]].concat(kindOf === 'Ride' ? [['_Ride__tune', '"' + m.tune + '"'], ['_Ride__seconds', m.seconds], ['_Ride__left', m.left]] : [['_Claw__prizes', m.prizes], ['_Claw__plays', 0]]);
      var fresh = typeof want === 'number' ? want : '"' + want + '"';
      if (way === 0) holds = holds.map(function (h) { return h[0] === kept ? [kept, fresh] : h; });
      if (way === 2) holds.push([used, fresh]);
      // Java: four lines, each alone in a method of another class
      var jcls = r.pick(['Machine', 'Ride', 'Claw'].filter(function (c) { return c !== cls; })), ok = function (x) { return x[2] ? OWNER[x[1]] === jcls : OWNER[x[1]] === jcls || OWNER[x[1]] === 'Machine'; };
      var yes = r.int(1, 3), four = r.shuffle(r.sample(JLINES.filter(ok), yes).concat(r.sample(JLINES.filter(function (x) { return !ok(x); }), 4 - yes))), good = range(1, 5).filter(function (n) { return ok(four[n - 1]); });
      var bad = four.filter(function (x) { return !ok(x); }), badAt = bad.some(function (x) { return x[2]; });
      var whose = jcls === 'Machine' ? 'is it a method that `Machine` writes' : 'is it a method of `' + jcls + '` or of its parent', WHICH = 'An attribute that is private belongs to one class. Which class has the line that declares it?', GET = 'Look at the lines with a getter. A getter is public, but ' + whose + '?';
      var compile = seq('the lines that compile', good, [
        [range(1, 5).filter(function (n) { return good.indexOf(n) < 0; }), 'Take one of these lines. Which class declares the name in it, and is the name private there?'],
        [range(1, 5), badAt ? WHICH : GET],
        [range(1, 5).filter(function (n) { return !four[n - 1][2]; }), 'A getter is public, but ' + whose + '? And may a class name its own attributes?'],
        [range(1, 5).filter(function (n) { return four[n - 1][2]; }), badAt ? WHICH : GET],
        [range(1, 5).filter(function (n) { return OWNER[four[n - 1][1]] === jcls; }), 'Which methods does `' + jcls + '` get from its parent?'],
        [range(1, 5).filter(function (n) { return OWNER[four[n - 1][1]] === jcls || OWNER[four[n - 1][1]] === 'Machine'; }), 'An attribute that is private belongs to one class. Is that class `' + jcls + '`?']
      ]);
      compile.set = true;
      return {
        spec: { cls: cls, method: [head, '    ' + set], typed: typed, getter: getter, java: { cls: jcls, lines: four.map(function (x) { return x[0]; }) } },
        stem: [
          P('The technician adds one method to the class `' + cls + '`. It should ' + job.does + '.'),
          K.LINES(['class ' + cls + (cls === 'Machine' ? '' : '(Machine)') + ':', '    # ... the lines of the book', '    ' + head, '        ' + set], 'The new method', [4]),
          P('Then she types these lines at the Python prompt, one by one. When a line stops with a message, she can still type the next one.'),
          K.LINES(typed, 'Typed at the prompt', [at]),
          P('Python keeps a name with two underscores under a longer name: in a line of a class `Chair`, `self.__minutes` is `_Chair__minutes` in the object.'),
          { t: 'code', lang: 'java', lines: four.map(function (x) { return x[0]; }), cap: 'For the last part: four lines of Java, each alone in a new method of `' + jcls + '`' }
        ].concat(printed(['Machine', 'Ride', 'Claw'])),
        parts: [
          part('The full names in the object, with their underscores', [[two[0]], [two[1]]]),
          part('What the run shows', [[
            pick('line ' + at + ' (`' + obj + '.' + job.py + '(' + inside + ')`)', O, right, O.map(function (o) { return [o, HINT[o]]; }))
          ], [last]], { show: [TABLE(['the name in the object', 'its value'], holds.map(function (h) { return ['`' + h[0] + '`', String(h[1])]; }), 'What `' + obj + '` holds at the end')],
            why: way === 0 ? 'The marked line stands in the class that makes the attribute, so the two names are the same.' : way === 1 ? '`' + job.line.slice(0, 2) + '` reads the old value first. Under `' + used + '` there is none, so Python stops and the count stays as it was.'.replace('the count', 'the value') : 'A line that only sets a value does not look for the old one. Python makes `' + used + '`, and the getter still reads `' + kept + '`.' }),
          part('The numbers of the lines that Java compiles in `' + jcls + '`', [[compile]], { why: 'In Java, a private attribute can be named in its own class only. A getter with no object in front of it must be a method of `' + jcls + '`' + (jcls === 'Machine' ? ' itself: a parent does not get the methods of its children.' : ' or of its parent.') })
        ]
      };
    }
  });

  // ---------- question 8: a child of the child ----------
  // Seven new classes, each with one or two methods of its own, in both languages. Two of them write a constructor (24 of 60 questions).
  // Some of their methods call the parent's version and some do not, one calls it twice, and one turns a getter into minutes.
  var LINES_OF = { // what the lines of each class do. up() runs the parent's version, and ask(name) starts again at the class of the object
    Machine: { insert_coin: function (m) { m.coins += 1; }, press: function () { return 'nothing'; }, get_label: function (m) { return m.label; }, get_coins: function (m) { return m.coins; } },
    Ride: { insert_coin: function (m, up) { up(); m.left += m.seconds; }, press: function (m) { return m.left === 0 ? 'no coin' : m.tune; }, get_left: function (m) { return m.left; } },
    Claw: {
      press: function (m, up, ask) {
        if (m.plays === ask('get_coins')) return 'no coin';
        m.plays += 1;
        if (m.plays % 3 === 0 && m.prizes > 0) { m.prizes -= 1; return 'prize'; }
        return 'slip';
      },
      get_prizes: function (m) { return m.prizes; }
    },
    TalkingRide: { press: function (m, up) { return 'hold tight: ' + up(); } },
    CameraRide: { insert_coin: function (m, up) { up(); m.photos += 2; }, get_photos: function (m) { return m.photos; } },
    MinuteRide: { get_left: function (m, up) { return Math.floor(up() / 60); } },
    ShutClaw: { press: function () { return 'shut for cleaning'; } },
    HappyClaw: { insert_coin: function (m, up) { up(); up(); } },
    KindClaw: { press: function (m, up) { var answer = up(); return answer === 'slip' ? 'so near' : answer; } },
    CountingClaw: { press: function (m, up) { m.presses += 1; return up(); }, get_presses: function (m) { return m.presses; } }
  };
  var ABOVE = { Ride: 'Machine', Claw: 'Machine', TalkingRide: 'Ride', CameraRide: 'Ride', MinuteRide: 'Ride', ShutClaw: 'Claw', HappyClaw: 'Claw', KindClaw: 'Claw', CountingClaw: 'Claw' };
  function run(cls, m, method) { // what the call gives back, and the classes whose lines run, in order and each once
    var trail = [];
    function go(from, name) {
      var c = from;
      while (c && !LINES_OF[c][name]) c = ABOVE[c];
      if (trail.indexOf(c) < 0) trail.push(c);
      return LINES_OF[c][name](m, function () { return go(ABOVE[c], name); }, function (other) { return go(cls, other); });
    }
    var gives = go(cls, method);
    return { gives: gives, trail: trail };
  }
  var JHEAD = { Ride: ['String label, String tune, int seconds', 'super(label, tune, seconds);'], Claw: ['String label, int prizes', 'super(label, prizes);'] };
  function javaClass(name, top, set, methods) { // the Java of a child: a private attribute or none, the constructor that passes the values on, and the methods
    var up = ABOVE[name], h = JHEAD[up];
    return ['class ' + name + ' extends ' + up + ' {'].concat(top ? ['    ' + top, ''] : [], ['    public ' + name + '(' + h[0] + ') {', '        ' + h[1], '    }'], methods.map(function (x) { return [''].concat(x.map(function (l) { return '    ' + l; })); }).reduce(function (a, b) { return a.concat(b); }, []), ['}']);
  }
  var NEWCLASS = {
    TalkingRide: { says: 'says two words before its tune', py: ['class TalkingRide(Ride):', '    def press(self):', '        return "hold tight: " + super().press()'], jv: javaClass('TalkingRide', null, null, [['@Override', 'public String press() {', '    return "hold tight: " + super.press();', '}']]), asks: ['get_coins', 'get_left'] },
    CameraRide: { says: 'takes two photos for each coin', own: true, py: ['class CameraRide(Ride):', '    def __init__(self, label, tune, seconds):', '        super().__init__(label, tune, seconds)', '        self.__photos = 0', '', '    def insert_coin(self):', '        super().insert_coin()', '        self.__photos += 2', '', '    def get_photos(self):', '        return self.__photos'], jv: javaClass('CameraRide', 'private int photos = 0;', null, [['@Override', 'public void insertCoin() {', '    super.insertCoin();', '    photos += 2;', '}'], ['public int getPhotos() {', '    return photos;', '}']]), asks: ['get_photos', 'get_left'] },
    MinuteRide: { says: 'tells its time in minutes', py: ['class MinuteRide(Ride):', '    def get_left(self):', '        return super().get_left() // 60'], jv: javaClass('MinuteRide', null, null, [['@Override', 'public int getLeft() {', '    return super.getLeft() / 60;', '}']]), asks: ['get_coins', 'get_left'] },
    ShutClaw: { says: 'is shut for a day', py: ['class ShutClaw(Claw):', '    def press(self):', '        return "shut for cleaning"'], jv: javaClass('ShutClaw', null, null, [['@Override', 'public String press() {', '    return "shut for cleaning";', '}']]), asks: ['get_coins', 'get_prizes'] },
    HappyClaw: { says: 'has happy hour: one coin buys two plays', py: ['class HappyClaw(Claw):', '    def insert_coin(self):', '        super().insert_coin()', '        super().insert_coin()'], jv: javaClass('HappyClaw', null, null, [['@Override', 'public void insertCoin() {', '    super.insertCoin();', '    super.insertCoin();', '}']]), asks: ['get_coins', 'get_prizes'] },
    KindClaw: { says: 'has a kinder word for a slip', py: ['class KindClaw(Claw):', '    def press(self):', '        answer = super().press()', '        if answer == "slip":', '            return "so near"', '        return answer'], jv: javaClass('KindClaw', null, null, [['@Override', 'public String press() {', '    String answer = super.press();', '    if (answer.equals("slip")) {', '        return "so near";', '    }', '    return answer;', '}']]), asks: ['get_coins', 'get_prizes'] },
    CountingClaw: { says: 'counts every press', own: true, py: ['class CountingClaw(Claw):', '    def __init__(self, label, prizes):', '        super().__init__(label, prizes)', '        self.__presses = 0', '', '    def press(self):', '        self.__presses += 1', '        return super().press()', '', '    def get_presses(self):', '        return self.__presses'], jv: javaClass('CountingClaw', 'private int presses = 0;', null, [['@Override', 'public String press() {', '    presses++;', '    return super.press();', '}'], ['public int getPresses() {', '    return presses;', '}']]), asks: ['get_presses', 'get_coins'] }
  };
  var JNAME = function (m) { return m.replace(/_(\w)/g, function (a, b) { return b.toUpperCase(); }); };
  kind('B3.2.1', {
    id: 'family', q: 8, land: 2, form: 'Trace', tag: 'a child of the child', keeps: '`Machine`, `Ride` and `Claw`', of: 60,
    make: function (r, no) {
      var name = no % 5 < 2 ? ['CameraRide', 'CountingClaw'][no % 2] : r.pick(['TalkingRide', 'TalkingRide', 'MinuteRide', 'ShutClaw', 'HappyClaw', 'HappyClaw', 'KindClaw', 'KindClaw']), N = NEWCLASS[name], up = ABOVE[name], side = up === 'Ride' ? 'Claw' : 'Ride', label = 'M' + r.int(30, 49);
      var values = up === 'Ride' ? [label, r.pick(['Rasa Sayang', 'Mo Li Hua', 'Ikan Kekek', 'Suriram', 'Chan Mali Chan']), name === 'MinuteRide' ? r.pick([60, 90, 120, 150, 180]) : r.pick([30, 40, 45, 50, 75, 90])] : [label, r.int(2, 9)];
      var program = r.pick(name === 'KindClaw' ? ['CPPA', 'CCCPPPA', 'PCPA', 'CCPA'] : name === 'HappyClaw' ? ['CPPPA', 'CCPPPA', 'PCPPA'] : name === 'CountingClaw' ? ['PCPA', 'CPPA', 'PPCPA'] : ['PCPA', 'CPCA', 'CCPA', 'CPPA', 'PCCPA']).split('').map(function (c) { return { C: 'insert_coin', P: 'press', A: 'ask' }[c]; });
      var m = machine(up, values), steps = [], shown = [];
      m.photos = 0; m.presses = 0;
      program.forEach(function (s) {
        if (s === 'ask') { var two = N.asks.map(function (a) { return run(name, m, a); }); steps.push({ call: 'ask', gives: two.map(function (x) { return x.gives; }), coins: m.coins, more: up === 'Ride' ? m.left : m.plays }); return; }
        var x = run(name, m, s);
        steps.push({ call: s, gives: x.gives, coins: m.coins, more: up === 'Ride' ? m.left : m.plays });
        if (s === 'press') shown.push({ line: steps.length + 1, gives: x.gives });
      });
      var made1 = made('x', name, values), two = steps[steps.length - 1].gives;
      var py = [made1[0]], jv = [made1[1]];
      program.forEach(function (s) {
        if (s === 'ask') { py.push('print(' + N.asks.map(function (a) { return 'x.' + a + '()'; }).join(', ') + ')'); jv.push('System.out.println(' + N.asks.map(function (a) { return 'x.' + JNAME(a) + '()'; }).join(' + " " + ') + ');'); return; }
        var both = asked('x', s, s === 'press'); py.push(both[0]); jv.push(both[1]);
      });
      // (a) the constructors, in the order in which they start, or reach their last line
      var start = (N.own ? [name] : []).concat([up, 'Machine']), finish = r.bool(), ctor = finish ? start.slice().reverse() : start;
      var head = seq(finish ? 'they reach their last line in this order' : 'they start in this order', ctor, [
        [ctor.slice().reverse(), finish ? 'Read line 3 of `' + up + '`: it waits until the constructor of `Machine` is done. Which one is done first?' : 'Python looks for `__init__` in the class of the object first. Then line 3 of a constructor calls the next one.'],
        [finish ? ['Machine', up, name] : [name, up, 'Machine'], 'Read the listing of `' + name + '`. Does it write `__init__`?'], [finish ? [up, 'Machine', name] : [name, 'Machine', up], 'Python goes one class up at a time. Which class stands above `' + name + '`?'],
        [finish ? ['Machine', up] : [up, 'Machine'], 'Read the listing of `' + name + '`. Does it write `__init__`?'], [[name], 'Does a line of that constructor call another one?'], [[up], 'Does a line of that constructor call another one?'], [['Machine'], 'Where does Python look first for the `__init__` of `x`?'],
        [finish ? ['Machine', side, up] : [up, side, 'Machine'], 'Only the classes above `' + name + '` count. `' + side + '` stands beside them.']
      ]);
      // (b) what each press gives, and the last line
      var KNOW = { 'no coin': 'Did a coin go in before this line?', nothing: 'That is the `press()` of `Machine`. Which class above `x` writes `press` last?', prize: 'A prize falls only at every third play.' };
      var pressFields = shown.map(function (s) {
        var plain = s.gives.replace(/^hold tight: /, ''), forms = [];
        if (name === 'TalkingRide') forms = [[plain, '`' + name + '` adds its words to whatever the `press()` of `Ride` gives.'], ['hold tight: ' + (plain === 'no coin' ? m.tune : 'no coin'), 'Did a coin go in before this line? The parent’s `press()` decides what comes after the words.'], ['hold tight', '`super().press()` gives a text too. Which one?'], ['hold tight: nothing', 'Which class writes the `press()` that `super()` reaches from `TalkingRide`?'], [m.tune, 'Did a coin go in before this line? Then add what `' + name + '` says.']];
        else if (name === 'ShutClaw') forms = [['slip', 'Does the `press()` of `ShutClaw` call the one of `Claw`?'], ['no coin', 'Does the `press()` of `ShutClaw` call the one of `Claw`?'], ['prize', 'Does the `press()` of `ShutClaw` call the one of `Claw`?'], ['nothing', KNOW.nothing]];
        else if (up === 'Ride') forms = [[m.tune, 'Did a coin go in before this line?'], ['no coin', 'Did a coin go in before this line?'], ['nothing', KNOW.nothing]];
        else forms = [['no coin', name === 'HappyClaw' ? 'How many plays does one coin buy here?' : KNOW['no coin']], ['slip', name === 'KindClaw' ? 'The `press()` of `KindClaw` looks at that answer before it gives one.' : 'Count the plays. Is there a coin for this one, and is it a third play?'], ['prize', KNOW.prize + ' Count the plays so far.'], name === 'KindClaw' ? ['so near', 'Count the plays. Is there a coin for this one, and is it a third play?'] : null, ['nothing', KNOW.nothing]];
        return said('line ' + s.line, s.gives, forms);
      });
      var coins = program.filter(function (s) { return s === 'insert_coin'; }).length, presses = shown.length, TWO = [];
      if (name === 'MinuteRide') TWO = [[[two[0], values[2] * coins], 'Which `get_left()` runs? `MinuteRide` writes one of its own.'], [[two[0], two[1] * 60], 'Minutes or seconds? Read the line of `MinuteRide`.'], [[two[0], values[2] * coins / 60], '`//` leaves the part after the point out. (Java: `/` between two whole numbers does the same.)'], [[0, two[1]], 'Read line 9 of `Ride`: whose lines count the coin?']];
      else if (name === 'CameraRide') TWO = [[[coins, two[1]], 'How many photos does one coin buy?'], [[0, two[1]], 'Read the last line of `insert_coin` in `CameraRide`.'], [[two[0], values[2]], 'How many coins went in? Each one adds the seconds again.'], [[two[0], 0], '`super().insert_coin()` runs the lines of `Ride` too. What do they add?']];
      else if (name === 'TalkingRide') TWO = [[[two[0], values[2]], 'How many coins went in? Each one adds the seconds again.'], [[two[0], 0], 'A press does not use the seconds up in these classes. What did the coins add?'], [[0, two[1]], 'Read line 9 of `Ride`: whose lines count the coin?']];
      else if (name === 'HappyClaw') TWO = [[[coins, two[1]], 'How often does one coin run `insert_coin()` of the parent here?'], [[two[0], values[1]], 'Count the plays. Did a third one come?'], [[two[0], values[1] - 1], 'Count the plays. Did a third one come?'], [[0, two[1]], '`Claw` writes no `insert_coin`. Whose lines run then?']];
      else if (name === 'CountingClaw') TWO = [[[presses - 1, two[1]], 'Does the count wait for a coin? Read the first line of `press` in `CountingClaw`.'], [[coins, two[1]], 'The first number counts the presses.'], [[two[0], presses], 'The second number is the coins.'], [[two[0], 0], '`CountingClaw` and `Claw` write no `insert_coin`. Whose lines run then?']];
      else TWO = [[[0, two[1]], '`' + name + '` and `Claw` write no `insert_coin`. Whose lines run then?'], [[two[0], values[1] - 1], name === 'ShutClaw' ? 'Does a prize fall when the claw is shut?' : 'Count the plays. Did a third one come?'], [[two[0], values[1]], 'Count the plays. Did a third one come?']];
      TWO.push([two.slice().reverse(), 'Which of the two is asked for first?'], [[coins + 1, two[1]], 'Count the lines that put a coin in.']);
      var lastField = seq('line ' + (program.length + 1) + ', two numbers', two, TWO);
      // (c) the lines behind two calls
      var getter = up === 'Ride' ? 'get_left' : 'get_prizes', CALLS = ['insert_coin', 'press', getter, 'get_label'], trails = CALLS.map(function (c) { var y = machine(up, values); y.photos = 0; y.presses = 0; return run(name, y, c).trail; });
      var picks;
      do { picks = r.sample(range(0, 4), 2); } while (trails[picks[0]].length + trails[picks[1]].length < (name === 'ShutClaw' ? 2 : 3) || trails[picks[0]].concat(trails[picks[1]]).indexOf(name) < 0);
      picks.sort();
      var chain = [name, up, 'Machine'];
      var trailFields = picks.map(function (i) {
        var t = trails[i], c = CALLS[i], nameHas = !!LINES_OF[name][c], out = [
          [t.slice().reverse(), 'Python starts at the class of the object and looks upwards. Which class does it reach first that writes `' + c + '`?'],
          nameHas ? null : [[name].concat(t), 'Read the listing of `' + name + '`. Does it write `' + c + '`?'],
          t.length > 1 ? [t.slice(0, 1), 'Read the lines of that `' + c + '`. Does one of them call a method of a class above?'] : null,
          t.length > 2 ? [t.slice(0, 2), 'Read the lines of the second class too. Does one of them call a method?'] : null,
          nameHas ? [t.slice(1), 'Read the listing of `' + name + '`. Does it write `' + c + '`?'] : null,
          [chain, 'Not every class has lines for this call. Look for `' + c + '` in each listing.'], [[up, 'Machine'], 'Look for `' + c + '` in the listing of each class.'], [['Machine'], LINES_OF.Machine[c] ? 'Is there a class below `Machine` that writes `' + c + '` too?' : 'Look for `' + c + '` in the listing of `Machine`. Is it written there?'], [[name], 'Look for `' + c + '` in the listing of `' + name + '`, and read its lines.'], [[up], 'Look for `' + c + '` in the listing of `' + up + '`, and read its lines.']
        ];
        return seq('`x.' + c + '()`', t, out);
      });
      return {
        spec: { lines: N.py, made: [name, values], program: py, calls: picks.map(function (i) { return CALLS[i]; }), finish: finish },
        stem: [
          P('`' + name + '` is a new child of `' + up + '`. It ' + N.says + '.'),
          BOTH(N.py, N.jv, 'The new class'),
          BOTH(py, jv, 'The program')
        ].concat(printed(['Machine', up])),
        parts: [
          part('Python runs line 1. The classes whose `__init__` runs', [[head]], { why: (N.own ? '`' + name + '` writes `__init__`, and its first line calls that of `' + up + '`, which calls that of `Machine`.' : '`' + name + '` writes no `__init__`, so Python takes the one of `' + up + '`, and that one calls the one of `Machine`.') + (finish ? ' The one that is called last is done first.' : '') + (N.own ? '' : ' In Java, `' + name + '` needs a constructor of its own, so there the list has three classes.') }),
          part('What the program prints', [K.sameWidth(pressFields), [lastField]], { show: [TABLE(['after line', 'coins', up === 'Ride' ? 'left' : 'plays', 'it prints'], steps.map(function (s, k) { return [String(k + 2), String(s.coins), String(s.more), s.call === 'ask' ? s.gives.join(' ') : s.gives === undefined ? '' : s.gives]; }))] }),
          part('The classes whose lines run at each call, in order, each class once', [[trailFields[0]], [trailFields[1]]], { why: 'Python takes the nearest class that writes the method, starting at the class of the object. `super()` goes one class up from the class where the line is written.' })
        ]
      };
    }
  });

  // ---------- question 9: the language ----------
  // One new child class, whole in one language and with three gaps in the other: half of the questions go from Java to Python, half the
  // other way. The head and the call of the parent's constructor are always gaps, and the third one changes.
  function child(name, up, more, body) { // a child class in both languages. more: its own attribute, [name, Java type, 0 when it starts by itself]. body: [Python, Java] of each method
    var P0 = { Machine: [['label'], ['String label']], Ride: [['label', 'tune', 'seconds'], ['String label', 'String tune', 'int seconds']], Claw: [['label', 'prizes'], ['String label', 'int prizes']] }[up], given = more[2] === undefined;
    var names = P0[0].concat(given ? [more[0]] : []).join(', '), typesOf = P0[1].concat(given ? [more[1] + ' ' + more[0]] : []).join(', ');
    return {
      name: name, up: up, values: P0[0],
      py: ['class ' + name + '(' + up + '):', '    def __init__(self, ' + names + '):', '        super().__init__(' + P0[0].join(', ') + ')', '        self.__' + more[0] + ' = ' + (given ? more[0] : more[2])].concat(body.reduce(function (a, b) { return a.concat([''], b[0].map(function (l) { return '    ' + l; })); }, [])),
      jv: ['class ' + name + ' extends ' + up + ' {', '    private ' + more[1] + ' ' + more[0] + (given ? '' : ' = ' + more[2]) + ';', '', '    public ' + name + '(' + typesOf + ') {', '        super(' + P0[0].join(', ') + ');'].concat(given ? ['        this.' + more[0] + ' = ' + more[0] + ';'] : [], ['    }'], body.reduce(function (a, b) { return a.concat([''], b[1].map(function (l) { return '    ' + l; })); }, []), ['}'])
    };
  }
  var PRESS = function (word, more) { return [['def press(self):', '    if self.get_coins() == 0:', '        return "no coin"', '    return ' + (more ? 'self.__' + more + ' + ' : '') + '"' + word + '"'], ['@Override', 'public String press() {', '    if (getCoins() == 0) {', '        return "no coin";', '    }', '    return ' + (more ? more + ' + ' : '') + '"' + word + '";', '}']]; };
  var GETTER = function (n, type) { return [['def get_' + n + '(self):', '    return self.__' + n], ['public ' + type + ' get' + n.charAt(0).toUpperCase() + n.slice(1) + '() {', '    return ' + n + ';', '}']]; };
  var COIN = function (n, by) { return [['def insert_coin(self):', '    super().insert_coin()', '    self.__' + n + ' += ' + by], ['@Override', 'public void insertCoin() {', '    super.insertCoin();', '    ' + n + ' += ' + by + ';', '}']]; };
  var CHILDREN = { // the class, with a number or a word that changes, and what it is
    Pinball: [function (w) { return child('Pinball', 'Machine', ['balls', 'int'], [PRESS(w), GETTER('balls', 'int')]); }, ['play on', 'ball one', 'off you go'], 'a pinball table: a coin buys some balls'],
    BubbleMachine: [function (w) { return child('BubbleMachine', 'Machine', ['bubbles', 'int', 0], [COIN('bubbles', w), GETTER('bubbles', 'int')]); }, [20, 50, 80], 'a machine that blows soap bubbles for a coin'],
    BumperCar: [function (w) { return child('BumperCar', 'Ride', ['colour', 'String'], [[['def press(self):', '    return self.__colour + "' + w + '" + super().press()'], ['@Override', 'public String press() {', '    return colour + "' + w + '" + super.press();', '}']]]); }, [' car: ', ' bumper car: ', ' goes: '], 'a bumper car: a ride with a colour'],
    CameraRide: [function (w) { return child('CameraRide', 'Ride', ['photos', 'int', 0], [COIN('photos', w), GETTER('photos', 'int')]); }, [1, 2, 3], 'a ride with a camera'],
    CountingClaw: [function (w) { return child('CountingClaw', 'Claw', [w, 'int', 0], [[['def press(self):', '    self.__' + w + ' += 1', '    return super().press()'], ['@Override', 'public String press() {', '    ' + w + '++;', '    return super.press();', '}']], GETTER(w, 'int')]); }, ['presses', 'tries', 'pushes'], 'a claw machine that counts every press'],
    HeavyClaw: [function (w) { return child('HeavyClaw', 'Claw', [w, 'int'], [GETTER(w, 'int')]); }, ['weight', 'limit', 'grams'], 'a claw machine for heavy prizes. It can say how much it lifts']
  };
  // the third gap: the line in both languages, and every other right form of it
  var THIRD = [
    ['self.__', /^ +self\.__(\w+) = \1$/, /^ +this\.(\w+) = \1;$/, 'the line that keeps the value'],
    ['if', /^ +if self\.get_coins\(\) == 0:$/, /^ +if \(getCoins\(\) == 0\) \{$/, 'the line that asks for the coins'],
    ['up', /^ +super\(\)\.insert_coin\(\)$/, /^ +super\.insertCoin\(\);$/, 'the line that counts the coin'],
    ['back', /^ +return .*super\(\)\.press\(\)$/, /^ +return .*super\.press\(\);$/, 'the return line of `press`'],
    ['own', /^ +return self\.__\w+$/, /^ +return \w+;$/, 'the return line of the getter'],
    ['head', /^ +def (press|insert_coin)\(self\):$/, /^ +public (String|void) (press|insertCoin)\(\) \{$/, 'the head of the method that is there again']
  ];
  kind('B3.2.1', {
    id: 'typed', q: 9, land: 3, form: 'Translate', tag: 'the language', keeps: 'what the class does', of: 60,
    make: function (r, no) {
      var name = ['Pinball', 'BumperCar', 'BubbleMachine', 'CameraRide', 'HeavyClaw', 'CountingClaw'][Math.floor((no - 1) / 2) % 6], toPy = no % 2 === 1, item = CHILDREN[name], c = item[0](item[1][0]), w, whole, lines = (toPy ? c.py : c.jv).slice();
      var at = function (test) { return lines.map(function (l, k) { return test.test(l) ? k : -1; }).filter(function (k) { return k >= 0; }); };
      var others = THIRD.filter(function (t) { return at(t[toPy ? 1 : 2]).length; }), step = (Math.floor((no - 1) / 12) * 7 + (no - 1) % 12) % (3 * others.length), t = others[Math.floor(step / 3)];
      w = item[1][step % 3]; c = item[0](w); whole = toPy ? c.jv : c.py; lines = (toPy ? c.py : c.jv).slice();   // the word and the third gap: no two questions have the same pair
      var third = at(t[toPy ? 1 : 2])[0];
      var iUp = at(toPy ? /^ +super\(\)\.__init__/ : /^ +super\(/)[0], gaps = [0, iUp, third], order = gaps.slice().sort(function (a, b) { return a - b; });
      var line = function (k) { return lines[k].trim(); }, up = c.up, vals = c.values.join(', '), all = toPy ? c.py[1].replace(/^.*self, |\):$/g, '') : vals, own = (toPy ? c.py : c.jv).join('\n').match(toPy ? /self\.__(\w+) =/ : /private \w+ (\w+)/)[1];
      var headOf = function () {
        return toPy
          ? K.typedCode('', [line(0)], [['class ' + name + ' extends ' + up + ':', 'That is the word of Java. Where does Python put the name of the parent?'], ['class ' + name + ' extends ' + up + ' {', 'That is the head in Java. Where does Python put the name of the parent?'], ['class ' + name + ':', 'Nothing in this head names the parent.'], ['class ' + up + '(' + name + '):', 'Which of the two classes is the child?'], ['class ' + name + '(self):', '`self` stands in the brackets of a method. What stands in the brackets of a class head?']], line(0))
          : K.typedCode('', [line(0), 'public ' + line(0)], [['class ' + name + '(' + up + ') {', 'Brackets hold the parent in Python. Java has a word for it.'], ['class ' + name + '(' + up + '):', 'That is the head in Python. Java has a word for it.'], ['class ' + name + ' {', 'Nothing in this head names the parent.'], ['class ' + up + ' extends ' + name + ' {', 'Which of the two classes is the child?'], ['class ' + name + ' implements ' + up + ' {', 'That word is for an interface. What is `' + up + '`?'], ['class ' + name + ' inherits ' + up + ' {', 'Nearly. Java has another word for it.']], line(0));
      };
      var upOf = function () {
        var more = all !== vals ? all : vals + ', ' + own;
        return toPy
          ? K.typedCode('', [line(iUp), up + '.__init__(self, ' + vals + ')', 'super(' + name + ', self).__init__(' + vals + ')'], [['super(' + vals + ')', 'That is the call in Java. Which method of the parent must run? Name it after `super()`.'], ['super().__init__()', 'Which values does the constructor of `' + up + '` ask for?'], ['super().__init__(self, ' + vals + ')', '`super()` hands `self` in by itself.'], ['super().__init__(' + more + ')', 'Which values does the constructor of `' + up + '` ask for? The others stay in this class.'], ['self.__label = label', 'A line of `' + name + '` cannot reach the label of `Machine`. Which constructor sets it?'], ['super.__init__(' + vals + ')', 'Nearly. In Python, `super` is called like a function.']], line(iUp))
          : K.typedCode('', [line(iUp)], [['super().__init__(' + vals + ');', 'Java names no method here. The word `super` itself is called.'], ['super();', 'Which values does the constructor of `' + up + '` ask for?'], ['super(' + vals + ', ' + own + ');', 'Which values does the constructor of `' + up + '` ask for? The others stay in this class.'], [up + '(' + vals + ');', 'Java reaches the constructor of the parent by one word, and not by the name of the class.'], ['super.' + up + '(' + vals + ');', 'Java names no method here. The word `super` itself is called.'], ['this.label = label;', 'A line of `' + name + '` cannot reach the label of `Machine`. Which constructor sets it?']], line(iUp));
      };
      var thirdOf = function () {
        var s = line(third), forms = [s], wrong = [], put = s.match(/"([^"]*)"/), pre = (toPy ? 'self.__colour' : 'colour') + ' + "' + (put ? put[1] : '') + '" + ';
        if (t[0] === 'self.__') wrong = toPy ? [['this.' + own + ' = ' + own, 'That is how Java says it. Which word does Python use for the object?'], ['self.' + own + ' = ' + own, 'The attribute is private in the Java. How does Python write that?'], ['__' + own + ' = ' + own, 'Which word in front says that the name belongs to the object?']] : [['self.' + own + ' = ' + own + ';', 'That is how Python says it. Which word does Java use for the object?'], [own + ' = ' + own + ';', 'Here both names are the parameter. Which word in front says that the first one is the attribute?'], ['this.__' + own + ' = ' + own + ';', 'Java needs no underscores. The attribute is declared as private.']];
        if (t[0] === 'if') {
          var g = toPy ? ['self.get_coins()', 'super().get_coins()'] : ['getCoins()', 'this.getCoins()', 'super.getCoins()'], put2 = function (x) { return toPy ? 'if ' + x + ':' : 'if (' + x + ') {'; };
          forms = [].concat.apply([], g.map(function (x) { return [x + ' == 0', x + ' < 1', x + ' <= 0', '0 == ' + x].map(put2); })).concat(toPy ? ['if not self.get_coins():', 'if (self.get_coins() == 0):'] : []);
          wrong = toPy ? [['if self.__coins == 0:', 'The coins are private to `Machine`. What does a child class call in place of the name?'], ['if get_coins() == 0:', 'Whose coins? Python needs the object in front of the dot.'], ['if self.get_coins() = 0:', 'One equals sign sets a value. How does Python compare?'], ['if self.getCoins() == 0:', 'That is the name in Java. How is it written in Python?']] : [['if (coins == 0) {', 'The coins are private to `Machine`. What does a child class call in place of the name?'], ['if (getCoins() = 0) {', 'One equals sign sets a value. How does Java compare?'], ['if getCoins() == 0 {', 'Nearly. Java puts the question of an `if` in brackets.'], ['if (get_coins() == 0) {', 'That is the name in Python. How is it written in Java?']];
        }
        if (t[0] === 'up') { if (toPy) forms.push(up + '.insert_coin(self)', 'super(' + name + ', self).insert_coin()'); wrong = toPy ? [['self.insert_coin()', 'This method would call itself, again and again. Whose version is meant?'], ['super.insertCoin()', 'That is the call in Java. How does Python write it?'], ['super().insertCoin()', 'That is the name in Java. How is it written in Python?'], ['self.__coins += 1', 'The coins are private to `Machine`. Whose method may count them?']] : [['insertCoin();', 'This method would call itself, again and again. Whose version is meant?'], ['this.insertCoin();', 'This method would call itself, again and again. Whose version is meant?'], ['super().insertCoin();', 'Nearly. In Java, `super` stands without brackets in front of a dot.'], ['super().insert_coin();', 'That is the call in Python. How does Java write it?'], ['coins++;', 'The coins are private to `Machine`. Whose method may count them?']]; }
        if (t[0] === 'back') {
          if (!put) { if (toPy) forms.push('return ' + up + '.press(self)', 'return super(' + name + ', self).press()'); } else if (toPy) forms.push('return ' + pre + up + '.press(self)', 'return ' + pre + 'super(' + name + ', self).press()'); else forms.push('return this.' + pre + 'super.press();');
          wrong = toPy ? [[s.replace('super()', 'self'), 'This method would call itself, again and again. Whose version is meant?'], [s.replace('super()', 'super'), 'Nearly. In Python, `super` is called like a function.'], [s.replace('return ', ''), 'The answer must come back to the line that asked.']] : [[s.replace('super.', ''), 'This method would call itself, again and again. Whose version is meant?'], [s.replace('super.', 'super().'), 'Nearly. In Java, `super` stands without brackets in front of a dot.'], [s.replace('return ', ''), 'The answer must come back to the line that asked.']];
          if (put) wrong.push(toPy ? [s.replace('self.__', ''), 'Whose colour? It is an attribute, and a private one.'] : [s.replace('colour', 'self.colour'), 'That is the word of Python. How does Java name an attribute?']);
        }
        if (t[0] === 'own') { if (!toPy) forms.push('return this.' + own + ';'); wrong = toPy ? [['return ' + own, 'Whose ' + own + '? It is an attribute, and a private one.'], ['return self.' + own, 'The attribute is private in the Java. How does Python write that?'], ['self.__' + own, 'The value must come back to the line that asked.'], ['return this.' + own, 'That is the word of Java. Which word does Python use for the object?']] : [['return self.' + own + ';', 'That is the word of Python. How does Java name an attribute?'], ['return this.__' + own + ';', 'Java needs no underscores. The attribute is declared as private.'], [own + ';', 'The value must come back to the line that asked.']]; }
        if (t[0] === 'head') {
          var m = s.match(toPy ? /def (\w+)/ : /(\w+)\(\)/)[1];
          wrong = toPy ? [['def ' + m + '():', 'Each method of a Python class takes the object itself first.'], ['public String ' + m + '(self):', 'That is half Java. Which word starts a method in Python?'], ['def ' + (m === 'press' ? 'pressed' : 'insertCoin') + '(self):', 'It takes the place of a method of the parent only when the name is the same, letter by letter.'], [m + '(self):', 'Which word starts a method in Python?']] : [[s.replace('public ', ''), 'The parent’s method is public, and the new one may not be less open.'], [s.replace('String', 'void'), 'What does the method give back?'], [s.replace('void', 'int'), 'Does the method give a number back?'], [s.replace('public ', 'private '), 'The parent’s method is public, and the new one may not be less open.'], ['def ' + m + '(self):', 'That is the head in Python. Java says what comes back, and uses no `self`.'], [s.replace('()', '(self)'), 'Java hands the object in by itself.']];
        }
        return K.typedCode('', forms, wrong.filter(function (x) { return forms.indexOf(x[0]) < 0; }), s);
      };
      var fields = gaps.map(function (g, k) { var f = [headOf, upOf, thirdOf][k](); f.l = 'gap ' + (order.indexOf(g) + 1); return [order.indexOf(g), f]; }).sort(function (a, b) { return a[0] - b[0]; }).map(function (x) { return x[1]; });
      order.forEach(function (g, k) { lines[g] = lines[g].match(/^ */)[0] + '[gap ' + (k + 1) + ']'; });
      var LANG = toPy ? ['Java', 'Python'] : ['Python', 'Java'], blocks = [{ t: 'code', lang: LANG[0].toLowerCase(), lines: whole, cap: 'The whole class in ' + LANG[0] }, { t: 'code', lang: LANG[1].toLowerCase(), lines: lines, cap: 'The same class in ' + LANG[1] + ', with three gaps' }];
      return {
        spec: { name: name, word: w, to: LANG[1], gaps: ['class', 'super', t[0]], whole: whole, lines: lines },
        stem: [P('`' + name + '` is ' + item[2] + '. It is written in ' + LANG[0] + '. In ' + LANG[1] + ', three lines are missing.')].concat(blocks).concat(printed(['Machine'].concat(up === 'Machine' ? [] : [up]))),
        parts: [part('The three missing lines of ' + LANG[1], K.sameWidth(fields).map(function (f) { return [f]; }), { why: toPy ? 'Python names the parent in brackets, and `super()` is followed by the name of the method. The parent’s constructor gets the values that the parent asks for.' : 'Java names the parent after `extends`, and the constructor of the parent is called by the word `super` alone. It gets the values that the parent asks for.' })]
      };
    }
  });

  // ---------- question 13: words to a diagram ----------
  // Four notes from a notebook. Each is a new kind of machine (a child of Machine, Ride or Claw), the same kind with other values (an
  // object), or nothing that belongs to the family. Every question has at least one object and two new classes. The bank below is in
  // tools/fresh/b3_0201.py too, with what makes each note true.
  var NOTES = [ // [the note, where it goes, the name of the new class]
    ['a claw machine with happy hour: one coin buys two plays', 'Claw', 'HappyClaw'], ['a claw machine that says "so near" in place of "slip"', 'Claw', 'KindClaw'], ['one more claw machine. It counts every press, also a press without a coin', 'Claw', 'CountingClaw'],
    ['one more ride, with a camera. It takes two photos for each coin, and can say how many it took', 'Ride', 'CameraRide'], ['a ride that says "hold tight" before its tune', 'Ride', 'TalkingRide'], ['a ride that tells the time that is left in minutes', 'Ride', 'MinuteRide'],
    ['a pinball table. It takes coins, has a button and counts its balls. No tune, no prizes', 'Machine', 'Pinball'], ['a machine that takes coins and blows soap bubbles at a press. No tune, no prizes', 'Machine', 'BubbleMachine'],
    ['a ride that plays Mo Li Hua. One coin buys 90 seconds', 'object', 'Ride'], ['one more ride, for small children. It plays Suriram, and a coin buys 30 seconds', 'object', 'Ride'],
    ['a claw machine with 20 prizes, for the other end of the row', 'object', 'Claw'], ['one more claw machine. It has the label M44, and no prizes yet', 'object', 'Claw'],
    ['a bench for the parents who wait', 'none'], ['a lamp over the machines that goes on when it gets dark', 'none'], ['a wishing well: people throw coins in, and it has no label and no button', 'none']
  ];
  kind('B3.2.1', {
    id: 'notes', q: 13, land: 4, form: 'Translate', tag: 'words to a diagram', keeps: 'the family so far', of: 60,
    make: function (r) {
      var WORD = { Machine: 'a child of Machine', Ride: 'a child of Ride', Claw: 'a child of Claw', object: 'only an object', none: 'not in this family' }, O = ['Machine', 'Ride', 'Claw', 'object', 'none'].map(function (k) { return WORD[k]; });
      var of = function (where) { return NOTES.filter(function (n) { return n[1] === where; }); }, kids = r.sample(['Machine', 'Ride', 'Claw', 'Ride', 'Claw'], 2);
      var four = [], add = function (bank) { four.push(r.pick(bank.filter(function (n) { return four.indexOf(n) < 0; }))); };
      kids.forEach(function (k) { add(of(k)); });
      add(of('object'));
      add(r.pick([of('object'), of('none'), of('none'), of('Machine'), of(r.pick(['Ride', 'Claw']))]));
      four = r.shuffle(four);
      var where = four.map(function (n) { return n[1]; }), cls = function (n) { return n[1] === 'object' ? n[2] : n[1]; }; // the class of the book that the thing is made from, or stands under
      // a method goes into one class. Which of the four things have it then?
      var into = r.pick(['Machine', 'Ride', 'Claw', 'Ride', 'Claw'].filter(function (c) { return four.some(function (n) { return n[1] !== 'none' && (c === 'Machine' || cls(n) === c); }); })), METHOD = { Machine: 'get_weight()', Ride: 'get_speed()', Claw: 'get_height()' }[into];
      var has = range(1, 5).filter(function (k) { var n = four[k - 1]; return n[1] !== 'none' && (into === 'Machine' || cls(n) === into); });
      var only = function (test) { return range(1, 5).filter(function (k) { return test(four[k - 1]); }); };
      var WHY = {
        Machine: 'It has coins and a button, and a label like every machine. Is there a tune in it, or are there prizes?', Ride: 'Which of the three classes already does most of what this note asks for?', Claw: 'Which of the three classes already does most of what this note asks for?'
      };
      var fields = four.map(function (n, i) {
        return pick('note ' + (i + 1), O, WORD[n[1]], O.map(function (o) {
          var said2 = ['Machine', 'Ride', 'Claw', 'object', 'none'][O.indexOf(o)];
          if (n[1] === 'object') return [o, said2 === 'none' ? 'Does one of the three classes already do all that the note says?' : 'Read the values that the constructors take. Does this note ask for anything that they cannot say?'];
          if (n[1] === 'none') return [o, 'Say it as a sentence: is this thing a kind of machine, with a label, coins and a button?'];
          if (said2 === 'object') return [o, 'Which value of a constructor would say that? If there is none, what does the class need?'];
          if (said2 === 'none') return [o, 'Say it as a sentence: is this thing a kind of machine, with a label, coins and a button?'];
          return [o, WHY[n[1]]];
        }));
      });
      var set = seq('the notes whose things have it', has, [
        [range(1, 5), 'Is each of the four a kind of `' + into + '`?'],
        [only(function (n) { return n[1] === 'object' && (into === 'Machine' || n[2] === into); }), 'A child class has the methods of its parent too.'],
        [only(function (n) { return n[1] === into; }), 'Do the objects that are made from `' + into + '` have it?'],
        [only(function (n) { return n[1] !== 'none'; }), 'Is a class beside `' + into + '` a kind of `' + into + '`?'],
        [only(function (n) { return n[1] !== 'object'; }), 'Say it for each note: is this thing a kind of `' + into + '`?'], [only(function (n) { return n[1] !== 'none' && cls(n) !== into; }), 'Say it for each note: is this thing a kind of `' + into + '`?']
      ]);
      set.set = true;
      var bare = function (name) { return { name: name, abstract: false, attrs: [], ops: [], bare: true }; }, boxes = {}, links = [], row2 = ['Ride', 'Claw'], row3 = [];
      ['Machine', 'Ride', 'Claw'].forEach(function (n) { boxes[n] = bare(n); });
      links.push({ kind: 'inherits', from: 'Ride', to: 'Machine' }, { kind: 'inherits', from: 'Claw', to: 'Machine' });
      var small = [{ k: 'diagram', rows: [['Machine'], ['Ride', 'Claw']], boxes: { Machine: boxes.Machine, Ride: boxes.Ride, Claw: boxes.Claw }, links: links.slice() }];
      ['Ride', 'Claw', 'Machine'].forEach(function (up) { four.forEach(function (n) { if (n[1] === up) { boxes[n[2]] = bare(n[2]); links.push({ kind: 'inherits', from: n[2], to: up }); (up === 'Machine' ? row2 : row3).push(n[2]); } }); });
      return {
        spec: { notes: four.map(function (n) { return n[0]; }), into: into },
        stem: [
          P('Next year’s plans stand in the technician’s notebook. Her family of classes has three boxes so far, and a machine is made by `Machine(label)`, `Ride(label, tune, seconds)` or `Claw(label, prizes)`.'),
          UML(small),
          TABLE(['', 'the notebook says'], four.map(function (n, i) { return ['**' + (i + 1) + '**', n[0]]; }))
        ].concat(printed(['Machine', 'Ride', 'Claw'])),
        parts: [
          part('What each note needs: a new class under one of the boxes, only one more object of a class that is there, or nothing in this family', [[fields[0], fields[1]], [fields[2], fields[3]]], {
            show: [UML([{ k: 'diagram', rows: [['Machine'], row2].concat(row3.length ? [row3] : []), boxes: boxes, links: links }], 'The family with its new boxes. The names are ours')],
            why: 'A new class is needed when the thing does what no class does yet. Other values make one more object, and an object gets no box in a class diagram.'
          }),
          part('Later, `' + into + '` gets one more method, `' + METHOD + '`', [[set]], { why: into === 'Machine' ? 'A method of `Machine` is a method of every class below it, and of every object that is made from them.' : 'A method of `' + into + '` is a method of its objects and of its children. `Machine` and the classes beside `' + into + '` do not get it.' })
        ]
      };
    }
  });
});
