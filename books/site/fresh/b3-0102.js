/* The fresh questions of flat B3.1.2, Designing classes with UML. Only the page of this flat loads this script: see
   "Fresh questions" in site/README.md. tools/fresh/b3_0102.py answers each question again: it runs the printed class,
   or reads a class box off code with code/uml_model.py. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, seq = K.seq, held = K.held, typedCode = K.typedCode, sameWidth = K.sameWidth, P = K.P, TABLE = K.TABLE, UML = K.UML, range = K.range, list = K.list;

  // the class of the worked example, as the pages print it
  var CODE = K.listings('B3.1.2', {
    'class': ['class Weigher:', '    def __init__(self, tickets):', '        self.coins = 0', '        self.tickets = tickets', '        self.paid = False', '', '    def insert_coin(self):', '        self.coins += 1', '        self.paid = True', '', '    def weigh(self, grams):', '        if not self.paid or self.tickets == 0:', '            return "No ticket"', '        self.paid = False', '        self.tickets -= 1', '        return str(grams) + " g"']
  }, {
    'class': ['class Weigher {', '    int coins = 0;', '    int tickets;', '    boolean paid = false;', '', '    Weigher(int tickets) {', '        this.tickets = tickets;', '    }', '', '    void insertCoin() {', '        coins++;', '        paid = true;', '    }', '', '    String weigh(int grams) {', '        if (!paid || tickets == 0) {', '            return "No ticket";', '        }', '        paid = false;', '        tickets--;', '        return grams + " g";', '    }', '}']
  });
  function theClass() { return CODE('class', { fold: 'The class `Weigher`, as the book prints it' }); }

  // text boxes of one width in every question of a kind, so that a wide box never tells that a long answer is among them
  function longBoxes(blanks) { blanks.forEach(function (f) { f.w = 'long'; }); return blanks; }

  // every way to take n of the items, each in the order of the list
  function choices(items, n) {
    if (!n) return [[]];
    return items.length < n ? [] : choices(items.slice(1), n - 1).map(function (x) { return [items[0]].concat(x); }).concat(choices(items.slice(1), n));
  }

  // ---------- a program that makes weighing machines and calls their methods ----------
  // made: [[name, tickets], ...]. calls: [name, 0] puts a coin in, and [name, grams] weighs. Gives back the lines in both
  // languages and what each line leaves behind: { line, name, say, before, after } with the three values of its object
  function weighers(made, calls) {
    var py = [], jv = [], now = {}, steps = [], copy = function (m) { return { coins: m.coins, tickets: m.tickets, paid: m.paid }; };
    made.forEach(function (m) {
      py.push(m[0] + ' = Weigher(' + m[1] + ')');
      jv.push('Weigher ' + m[0] + ' = new Weigher(' + m[1] + ');');
      now[m[0]] = { coins: 0, tickets: m[1], paid: false };
    });
    calls.forEach(function (c) {
      var m = now[c[0]], was = copy(m), say = '';
      if (c[1]) {
        py.push('print(' + c[0] + '.weigh(' + c[1] + '))');
        jv.push('System.out.println(' + c[0] + '.weigh(' + c[1] + '));');
        say = m.paid && m.tickets > 0 ? c[1] + ' g' : 'No ticket';
        if (say !== 'No ticket') { m.paid = false; m.tickets -= 1; }
      } else {
        py.push(c[0] + '.insert_coin()');
        jv.push(c[0] + '.insertCoin();');
        m.coins += 1; m.paid = true;
      }
      steps.push({ line: py.length, name: c[0], grams: c[1], say: say, before: was, after: copy(m) });
    });
    return { py: py, jv: jv, steps: steps, end: now };
  }
  function program(p) { return { t: 'code', lang: 'python', lines: p.py, java: { lines: p.jv } }; }
  function refused(s) { return s.say === 'No ticket'; }
  // weights of watermelons, all different
  function melons(r, n) { return r.sample(range(32, 90), n).map(function (x) { return x * 100; }); }

  // ---------- Q7: one machine, and another row of calls ----------
  // Six cases take turns, so that two neighbours never come out the same way: a roll that runs out while a coin waits
  // (20 of the 60), a coin on top of a waiting coin (20), a weighing before any coin (10), and a row in which every
  // weighing gets its ticket (10).
  kind('B3.1.2', {
    id: 'calls', q: 7, land: 2, form: 'Predict', tag: 'the calls', keeps: 'one machine, and the class of the worked example', of: 60,
    make: function (r, no) {
      var want = ['roll', 'pile', 'early', 'roll', 'all', 'pile'][no % 6], p, shape, tickets, kilos, seen, i;
      for (i = 0; i < 400; i++) {
        shape = r.shuffle(r.bool() ? ['C', 'C', 'C', 'W', 'W'] : ['C', 'C', 'W', 'W', 'W']);
        tickets = want === 'roll' ? r.pick([1, 1, 2]) : r.int(12, 60);
        kilos = melons(r, 3);
        p = weighers([['a', tickets]], shape.map(function (x) { return ['a', x === 'W' ? kilos.shift() : 0]; }));
        seen = p.steps.filter(function (s) { return s.grams; });
        var out = seen.filter(refused), empty = out.some(function (s) { return s.before.paid; }), pile = p.steps.some(function (s) { return !s.grams && s.before.paid; });
        if (out.length === seen.length) continue;   // at least one ticket comes out
        if (want === 'roll' ? empty : want === 'early' ? refused(seen[0]) && !empty : want === 'pile' ? pile && out.length && !refused(seen[0]) : !out.length) break;
      }
      var last = seen[seen.length - 1], end = p.end.a, end7 = p.py.length + 1, coins = end.coins, gone = tickets - end.tickets;
      p.py.push('print(a.coins, a.tickets)');
      p.jv.push('System.out.println(a.coins + " " + a.tickets);');
      var prints = longBoxes(seen.map(function (s, k) {
        var wrong = refused(s)
          ? [[s.grams + ' g', s.before.paid ? 'A coin is waiting at this line. `weigh` tests one more thing before it gives a ticket.' : k ? 'Has a coin gone in since the last ticket came out? Follow `paid` down to this line.' : 'Has a coin gone in before this line?'],
            ['none', 'The method always hands back some text: read its two `return` lines.']]
          : [['No ticket', 'Follow `paid` down to this line, and count the tickets on the roll.']];
        seen.forEach(function (o) { if (o !== s) wrong.push([o.grams + ' g', 'That is the weight of another line. Which number does this line hand in?']); });
        wrong.push([String(s.grams), 'A ticket shows the unit too: read the last line of `weigh`. Then check that there is a ticket.']);
        return held('line ' + s.line + ' prints', s.say, wrong);
      }));
      var table = TABLE(['line', '`coins`', '`tickets`', '`paid`', 'prints'], [['1', '0', String(tickets), 'false', '']].concat(p.steps.map(function (s) {
        return [String(s.line), String(s.after.coins), String(s.after.tickets), String(s.after.paid), s.say];
      })));
      var dry = seen.filter(function (s) { return refused(s) && s.before.paid; })[0], noCoin = seen.filter(function (s) { return refused(s) && !s.before.paid; })[0];
      var heaped = p.steps.filter(function (s) { return !s.grams && s.before.paid; })[0];
      var why = dry ? 'At line ' + dry.line + ' a coin is waiting, but the roll is empty. The machine counts the coin and gives no ticket.'
        : noCoin && heaped && noCoin.line > heaped.line ? '`paid` is true or false, so it cannot count. The coin of line ' + heaped.line + ' goes on top of one that is waiting, and both are good for one ticket.'
        : noCoin ? 'At line ' + noCoin.line + ' no coin is waiting. `weigh` leaves the three values as they are.'
        : 'Each weighing finds a coin waiting and a ticket on the roll, so each one gives a ticket.';
      return {
        spec: { py: p.py, jv: p.jv, at: last.line },
        stem: [
          P('One machine of the worked example takes another row of coins and watermelons. Predict what the program prints.'),
          theClass(), program(p)
        ],
        parts: [
          part('What the weighings print', prints.map(function (f) { return [f]; })),
          part('The object just before line ' + last.line + ', the last weighing', [[
            pick('`paid`', ['true', 'false'], String(last.before.paid), [[String(!last.before.paid), 'A coin sets `paid` to true, and a ticket sets it to false. Which of the two came last before this line?']]),
            num('`tickets`', last.before.tickets, [
              [last.after.tickets, 'That is the roll after this line. The question asks for the moment before it.'],
              [tickets - (seen.length - 1), 'A weighing without a ticket leaves the roll as it is.'],
              [tickets, 'Has a ticket come out before this line?'],
              [last.before.tickets - 1, 'Count the tickets that came out before this line.'],
              [last.before.coins, 'Those are the coins. The question asks for the tickets that are left.']
            ])
          ]]),
          part('The two numbers that line ' + end7 + ' prints', [[
            seq('line ' + end7, [coins, end.tickets], [
              [[end.tickets, coins], 'Line ' + end7 + ' prints `coins` first.'],
              [[coins, tickets - seen.length], 'Count the tickets that came out, not the weighings.'],
              [[gone, end.tickets], '`coins` counts the coins that went in, not the tickets that came out.'],
              [[coins - p.steps.filter(function (s) { return !s.grams && s.before.paid; }).length, end.tickets], 'Each call of `insert_coin` adds 1 to `coins`, also when a coin is waiting already.'],
              [[coins, tickets], 'Did no ticket come out at all?'],
              [[1, end.tickets], 'Count every call of `insert_coin`.']
            ])
          ]], { show: [table], why: why })
        ]
      };
    }
  });

  // ---------- Q1: two or three machines, and the one that each call acts on ----------
  // In 45 of the 60 a weighing finds no coin in its own machine while a coin waits in another one, so the call changes
  // nothing. In the other 15 every weighing gets its ticket. 24 have a third machine, which at times gets no call at all.
  kind('B3.1.2', {
    id: 'acts', q: 1, land: 1, form: 'Trace', tag: 'the object that a call acts on', keeps: 'the class `Weigher`', of: 60,
    make: function (r, no) {
      var names = no % 5 < 2 ? ['a', 'b', 'c'] : ['a', 'b'], cross = no % 4 !== 1, rolls, calls, p, kilos, k, idle, miss;
      for (k = 0; k < 600; k++) {
        rolls = r.sample([3, 5, 8, 12, 15, 20, 25, 30, 40, 50], names.length);
        kilos = melons(r, 4);
        calls = range(0, 4).map(function (i) { return [r.pick(names), r.bool(i ? 0.45 : 0.85) ? 0 : kilos.pop()]; });
        p = weighers(names.map(function (n, i) { return [n, rolls[i]]; }), calls);
        var weighs = p.steps.filter(function (s) { return s.grams; }), given = weighs.filter(function (s) { return !refused(s); });
        idle = names.filter(function (n) { return !calls.some(function (c) { return c[0] === n; }); });
        miss = p.steps.filter(function (s, i) { // no coin in this machine, and one waits in another
          if (!refused(s) || s.before.paid) return false;
          return names.some(function (n) { var m = null; p.steps.slice(0, i).forEach(function (t) { if (t.name === n) m = t.after; }); return n !== s.name && m && m.paid; });
        });
        if (weighs.length < 2 || weighs.length > 3 || !given.length || idle.length > names.length - 2) continue;
        if (cross ? miss.length : given.length === weighs.length) break;
      }
      var none = names.length === 2 ? 'neither' : 'none', options = names.concat([none]);
      var changed = p.steps.map(function (s) { return refused(s) ? none : s.name; });
      var which = p.steps.map(function (s, i) {
        var wrong = names.filter(function (n) { return n !== s.name; }).map(function (n) { return [n, 'The name before the dot says which object a call acts on. Then ask whether the call changes it.']; });
        wrong.push(refused(s) ? [s.name, 'Is a coin waiting in this machine at line ' + s.line + '? If not, read which values `weigh` changes.'] : [none, s.grams ? 'Follow `paid` of this machine down to line ' + s.line + '. Then read the last lines of `weigh`.' : 'Read the two lines of `insert_coin`.']);
        return pick('line ' + s.line, options, changed[i], wrong);
      });
      // the two machines asked for: one that was called in vain, or never, and the busiest one
      var calm = miss.length ? miss[0].name : idle.length ? idle[0] : null;
      var busy = names.filter(function (n) { return n !== calm; }).sort(function (x, y) { return calls.filter(function (c) { return c[0] === y; }).length - calls.filter(function (c) { return c[0] === x; }).length; });
      var asked = (calm ? [calm, busy[0]] : busy.slice(0, 2)).sort();
      var all = { coins: K.sum(names.map(function (n) { return p.end[n].coins; })), gone: given.length };
      var ends = asked.map(function (n) {
        var m = p.end[n], roll = rolls[names.indexOf(n)], other = asked[asked[0] === n ? 1 : 0], o = p.end[other], mine = p.steps.filter(function (s) { return s.name === n; });
        return [
          num('object `' + n + '`: `coins`', m.coins, [
            [all.coins, 'Each object counts its own coins. Look for the calls with `' + n + '` before the dot.'],
            [o.coins, 'That is the count of the other machine.'],
            [m.coins + 1, 'Count the calls of `insert_coin` with `' + n + '` before the dot.'],
            [m.coins - 1, 'Count the calls of `insert_coin` with `' + n + '` before the dot.']
          ].filter(function (t) { return t[0] >= 0; })),
          num('object `' + n + '`: `tickets`', m.tickets, [
            [o.tickets, 'That is the roll of the other machine. Each object has a roll of its own.'],
            [rolls[names.indexOf(other)], 'That is the roll of the other machine. Each object has a roll of its own.'],
            [roll - mine.filter(function (s) { return s.grams; }).length, 'Count the tickets that came out of this machine, not the weighings.'],
            [roll, 'Did a ticket come out of this machine?'],
            [roll - all.gone, 'Only the tickets of this machine leave its roll.'],
            [m.tickets - 1, 'Count the tickets that came out of this machine.']
          ]),
          pick('object `' + n + '`: `paid`', ['true', 'false'], String(m.paid), [[String(!m.paid), 'A coin sets `paid` to true, and a ticket sets it to false. Follow the calls with `' + n + '` before the dot only.']])
        ];
      });
      var oneMiss = miss[0], coinIn = oneMiss && p.steps.filter(function (s) { return s.line < oneMiss.line && !s.grams && s.name !== oneMiss.name; }).pop();
      var why = oneMiss ? 'Line ' + oneMiss.line + ' acts on `' + oneMiss.name + '`, and no coin is waiting there. The coin of line ' + coinIn.line + ' went into `' + coinIn.name + '`.'
        : idle.length ? 'No line calls a method of `' + idle[0] + '`, so it stays as line ' + (names.indexOf(idle[0]) + 1) + ' made it.'
        : 'Each call changes only the object before the dot. The other machine keeps its values.';
      return {
        spec: { py: p.py, jv: p.jv, names: names, asked: asked, none: none },
        stem: [
          P((names.length === 2 ? 'Two' : 'Three') + ' machines are made from the class of the worked example. Each of the last four lines calls a method of one of them.'),
          theClass(), program(p)
        ],
        parts: [
          part('The object whose values each line changes', [[which[0], which[1]], [which[2], which[3]]], {
            show: [TABLE(['line', 'acts on', 'changes', 'prints'], p.steps.map(function (s) {
              return [String(s.line), '`' + s.name + '`', refused(s) ? 'nothing' : s.grams ? '`paid`, `tickets`' : s.before.paid ? '`coins`' : '`coins`, `paid`', s.say];
            }))]
          }),
          part('The objects after line ' + p.py.length, ends, {
            show: [UML(names.map(function (n) { var m = p.end[n]; return { k: 'object', name: n, cls: 'Weigher', rows: [['coins', String(m.coins)], ['tickets', String(m.tickets)], ['paid', String(m.paid)]] }; }), 'The objects after line ' + p.py.length)],
            why: why
          })
        ]
      };
    }
  });

  // ---------- members of a class, and the lines that a learner types for them ----------
  // A member: { name, type, sign } for an attribute, and { name, params: [[name, type], ...], type, sign } for a method.
  // A constructor has the name of its class, its parameters and ctor: true, and no type.
  function inside(m) { return m.params.map(function (x) { return x[0] + ' : ' + x[1]; }).join(', '); }
  function textOf(m) { return m.name + (m.params ? '(' + inside(m) + ')' : '') + (m.type ? ' : ' + m.type : ''); }   // as a class box writes it, without its sign
  function signOf(m) { return m.sign || '+'; }
  function drawn(m, text) { return { sign: signOf(m), text: text || textOf(m), static: !!m.shared }; }
  function snake(name) { return name.replace(/[A-Z]/g, function (c) { return '_' + c.toLowerCase(); }); }
  var PYTHON_TYPE = { int: 'int', String: 'str', boolean: 'bool', 'void': 'None' };
  var JAVA_TYPES = 'The boxes of these pages use the types of Java, as the code in Java spells them.';
  var BACK = { int: 'a whole number', String: 'text', boolean: 'true or false', 'void': 'nothing' };
  // A typed line of a class box. tells: what the question says of the type, { type: a question that leads to it }
  // the parameters of a method with one type wrong: [the parameters as `write` spells them, the name of the wrong one]
  function otherTypes(m, write) {
    var out = [];
    m.params.forEach(function (x, i) { ['int', 'String', 'boolean'].forEach(function (t) { if (t !== x[1]) out.push([m.params.map(function (y, j) { return write(j === i ? [y[0], t] : y); }), x[0]]); }); });
    return out;
  }
  function typedMember(label, m, tells, more) {
    var s = signOf(m), t = m.type, wrong = [], args = m.params ? m.params.map(function (x) { return x[0] + ':' + x[1]; }).join(',') : '', lead = (tells && tells.type) || (m.params ? 'What does the method give back?' : 'What kind of value does `' + m.name + '` hold?');
    var others = ['int', 'String', 'boolean', 'void'].filter(function (x) { return x !== t && (m.params || x !== 'void'); });
    var python = { int: ['integer', 'Integer', 'number'], String: ['str', 'string', 'text'], boolean: ['bool', 'Boolean'], 'void': ['None', 'none', 'nothing', 'Void'] };
    if (!m.params) {
      wrong = [[m.name + ':' + t, 'A line starts with its sign.'], [s + m.name, 'An attribute needs a colon and its type.'], [s + t + ' ' + m.name, 'In a class box the name comes first, then a colon, then the type.'],
        [s + 'self.' + m.name + ':' + t, 'The box leaves out `self.`: it names the attribute only.'], [s + m.name + '():' + t, 'Brackets belong to a method. Is this something that the object does, or something that it keeps?'],
        [s + m.name + '=0', 'A line of a class box gives the type after a colon, and not a value.'], [s + m.name + '=false', 'A line of a class box gives the type after a colon, and not a value.']];
      others.forEach(function (x) { wrong.push([s + m.name + ':' + x, lead]); });
      python[t].forEach(function (x) { wrong.push([s + m.name + ':' + x, JAVA_TYPES]); });
    } else {
      var head = s + m.name + '(' + args + ')';
      if (m.ctor) {
        wrong = [[head + ':void', 'Look at the end of the line: what follows a constructor in a class box?'], [head + ':' + m.name, 'Look at the end of the line: what follows a constructor in a class box?'], [s + '__init__(' + args + ')', 'In a class box the constructor is named after its class.']];
      } else {
        wrong = [[head, 'What comes back from the method? Its type stands after the brackets, and `void` stands for nothing.'], [s + t + ' ' + m.name + '(' + m.params.map(function (x) { return x[1] + ' ' + x[0]; }).join(',') + ')', 'That is the order of Java. A class box writes the type that comes back last, after a colon.'],
          [s + m.name + ':' + t, 'A method needs its brackets, even when nothing goes in.'], [s + m.name + '(self' + (args ? ',' + args : '') + '):' + t, 'The box leaves out `self`: no caller hands it in.']];
        if (snake(m.name) !== m.name) wrong.push([s + snake(m.name) + '(' + args + '):' + t, 'A class box spells a name of two words as Java does, with a capital letter inside.']);
        others.forEach(function (x) { wrong.push([head + ':' + x, lead]); });
        python[t].forEach(function (x) { wrong.push([head + ':' + x, JAVA_TYPES]); });
      }
      var end = m.ctor ? '' : ':' + t;
      wrong.push([m.name + '(' + args + ')' + end, 'A line starts with its sign.']);
      if (m.params.length) {
        wrong.push([s + m.name + '(' + m.params.map(function (x) { return x[1] + ' ' + x[0]; }).join(',') + ')' + end, 'Inside the brackets too, the name comes first, then a colon, then the type.'],
          [s + m.name + '(' + m.params.map(function (x) { return x[0]; }).join(',') + ')' + end, 'Each thing in the brackets needs a colon and its type.'],
          [s + m.name + '()' + end, 'What must a caller hand in? It stands in the brackets.'],
          [s + m.name + '(' + m.params.map(function (x) { return x[0] + ':' + PYTHON_TYPE[x[1]]; }).join(',') + ')' + end, JAVA_TYPES]);
        if (m.params.length > 1) wrong.push([s + m.name + '(' + m.params.map(function (x) { return x[0] + ':' + x[1]; }).join(' ') + ')' + end, 'A comma parts the things in the brackets.']);
        if (tells && tells.into) otherTypes(m, function (x) { return x[0] + ':' + x[1]; }).forEach(function (o) { wrong.push([s + m.name + '(' + o[0].join(',') + ')' + end, tells.into(o[1])]); });
      }
    }
    ['+', '-', '#'].forEach(function (x) { if (x !== s) wrong.push([x + textOf(m), (tells && tells.sign) || 'Look at the sign again. Which code may use this member?']); });
    var f = K.typedLine(label, [s + textOf(m)].concat(more || []), ((tells && tells.first) || []).concat(wrong), s + ' ' + textOf(m));
    f.w = 'line';   // tools/check-site.js asks for one width for every typed line of a class box
    return f;
  }

  // ---------- Q4: another box that was drawn in a hurry ----------
  // Each box has six lines. Two to four of them break the notation, each in another way, and the rest are right. A right
  // line may look odd: a constructor with nothing after its brackets, a method that gives back void, a private member.
  var FAULT = { ok: 'nothing is wrong', value: 'a value where the type belongs', order: 'the type before the name', ctor: 'a type after the constructor', nobr: 'no brackets after the name', notype: 'no type after the brackets', attbr: 'brackets after an attribute' };
  var HURRIED = [
    { box: 'weigher', say: 'Another student drew the box of the worked example from memory.', name: 'Weigher',
      attrs: [{ name: 'coins', type: 'int', value: '0', means: 'the coins that a machine has taken' }, { name: 'tickets', type: 'int', value: '50', means: 'the tickets that are left on the roll' }, { name: 'paid', type: 'boolean', value: 'false', means: 'whether a coin is waiting' }],
      ops: [{ name: 'Weigher', ctor: true, params: [['tickets', 'int']], means: 'a new machine, which is told the tickets on its roll' }, { name: 'insertCoin', params: [], type: 'void', means: 'a coin goes in, and nothing comes back' }, { name: 'weigh', params: [['grams', 'int']], type: 'String', means: 'something of so many grams is weighed, and the words of the ticket come back' }] },
    { box: 'signs', say: 'Somebody at the factory copied six lines from the design of next year\'s machine. The signs are as the factory wants them.', name: 'Weigher',
      attrs: [{ name: 'coins', type: 'int', sign: '-', value: '0', means: 'the coins that a machine has taken' }, { name: 'tickets', type: 'int', sign: '#', value: '50', means: 'the tickets that are left on the roll' }, { name: 'paid', type: 'boolean', sign: '-', value: 'false', means: 'whether a coin is waiting' }],
      ops: [{ name: 'Weigher', ctor: true, params: [['tickets', 'int']], means: 'a new machine, which is told the tickets on its roll' }, { name: 'getCoins', params: [], type: 'int', means: 'it gives back the number of coins' }, { name: 'printTicket', sign: '-', params: [['text', 'String']], type: 'void', means: 'it prints the words that it is handed, and nothing comes back' }] },
    { box: 'stapler', say: 'A program keeps track of the stapler on a teacher\'s desk. A student drew its class box in a hurry.', name: 'Stapler',
      attrs: [{ name: 'staples', type: 'int', value: '100', means: 'the staples that are left' }, { name: 'jammed', type: 'boolean', value: 'false', means: 'whether it is jammed' }, { name: 'room', type: 'String', value: '"4A"', means: 'the name of the classroom where it belongs' }],
      ops: [{ name: 'Stapler', ctor: true, params: [['room', 'String']], means: 'a new stapler, which is told the name of its classroom' }, { name: 'staple', params: [['sheets', 'int']], type: 'boolean', means: 'so many sheets go in, and it says whether they hold together' }, { name: 'clearJam', params: [], type: 'void', means: 'the jam is taken out, and nothing comes back' }] },
    { box: 'table', say: 'A program books the table tennis tables of a community club. A student drew the class box of one table in a hurry.', name: 'TennisTable',
      attrs: [{ name: 'number', type: 'int', value: '3', means: 'the number painted on the table' }, { name: 'free', type: 'boolean', value: 'true', means: 'whether nobody plays there now' }, { name: 'group', type: 'String', value: '"Blk 12"', means: 'the name of the group that plays there' }],
      ops: [{ name: 'TennisTable', ctor: true, params: [['number', 'int']], means: 'a new table, which is told its number' }, { name: 'book', params: [['group', 'String'], ['minutes', 'int']], type: 'boolean', means: 'a group, given by its name, asks for so many minutes, and the table says whether it gets them' }, { name: 'leave', params: [], type: 'void', means: 'the group goes home, and nothing comes back' }] }
  ];
  // the text of a member with one mistake in it
  function spoilt(m, fault, r) {
    var turned = m.params && m.params.map(function (x) { return x[1] + ' ' + x[0]; }).join(', ');
    if (fault === 'value') return m.name + ' = ' + m.value;
    if (fault === 'order') return !m.params ? m.type + ' ' + m.name : m.params.length && (m.ctor || r.bool()) ? m.name + '(' + turned + ')' + (m.type ? ' : ' + m.type : '') : m.type + ' ' + m.name + '(' + inside(m) + ')';
    if (fault === 'ctor') return textOf(m) + ' : ' + r.pick(['void', m.name]);
    if (fault === 'nobr') return m.name + ' : ' + m.type;
    if (fault === 'notype') return m.name + '(' + inside(m) + ')';
    return m.name + '() : ' + m.type;   // attbr
  }
  function hintFor(right, chosen, L, m, text) {
    var here = 'line ' + L, Here = 'Line ' + L, attr = !m.params;
    if (chosen === 'ok') return { value: 'What must stand after the name in ' + here + ', behind a colon?', order: 'Java writes a member in this order. How does a line of a class box read?', ctor: Here + ' is named after the class. Look at what follows its brackets.',
      nobr: 'As drawn, ' + here + ' reads as an attribute. What does a method need after its name?', notype: 'Does ' + here + ' say what comes back?', attbr: Here + ' stands among the attributes. Which part of it would make it a method?' }[right];
    if (chosen === 'value') return right === 'ok' || text.indexOf(' : ') > 0 ? 'Look at the word after the colon in ' + here + '. Is it a type or a value?' : 'The first word of ' + here + ' is a type, and not a value.';
    if (chosen === 'order') return right === 'value' ? 'No type stands in ' + here + ' at all. What stands in its place?' : 'Read ' + here + ' from the left. Which comes first, the name or the type?';
    if (chosen === 'ctor') return m.ctor ? 'Nothing follows the brackets of ' + here + '.' + (right === 'ok' ? '' : ' Look inside them.') : Here + ' is not named after the class, so it is no constructor.';
    if (chosen === 'nobr') return attr ? (right === 'attbr' ? Here + ' has brackets. Which members need them?' : Here + ' stands among the attributes, and an attribute has no brackets.') : Here + ' has its brackets. Look at what stands in them and after them.';
    if (chosen === 'notype') return m.ctor ? Here + ' is named after the class. Does a type follow such a line?' : attr ? Here + ' is no method. Read it from the left: name, colon, type.' : right === 'nobr' ? Here + ' gives a type. Look at what stands before the colon.' : right === 'order' ? Here + ' gives the type that comes back. Look at the order of its words.' : 'Look after the brackets of ' + here + '. `void` counts as a type.';
    return attr ? 'Does ' + here + ' have brackets?' : Here + ' stands among the methods, and a method needs its brackets.';   // attbr
  }
  kind('B3.1.2', {
    id: 'wrong', q: 4, land: 2, form: 'Sabo', tag: 'the notation', keeps: 'six lines, and the way in which each one should read', bug: true, of: 60,
    make: function (r, no) {
      var H = HURRIED[no % 4], members = H.attrs.concat(H.ops), count = [2, 3, 3, 4][r.int(0, 3)], faults, k;
      for (k = 0; k < 200; k++) {
        var places = r.sample(range(0, 6), count), used = [];
        faults = members.map(function (m, i) {
          if (places.indexOf(i) < 0) return 'ok';
          var can = (!m.params ? ['value', 'order', 'attbr'] : m.ctor ? ['ctor', 'ctor', 'order'] : ['nobr', 'notype', 'order']).filter(function (f) { return used.indexOf(f) < 0; });
          var f = can.length ? r.pick(can) : 'none';
          used.push(f);
          return f;
        });
        if (faults.indexOf('none') < 0) break;
      }
      var texts = members.map(function (m, i) { return faults[i] === 'ok' ? textOf(m) : spoilt(m, faults[i], r); });
      var options = ['ok', 'value', 'order', 'ctor', 'nobr', 'notype', 'attbr'];
      var picks = members.map(function (m, i) {
        return pick('line ' + 'ABCDEF'[i], options.map(function (f) { return FAULT[f]; }), FAULT[faults[i]], options.filter(function (f) { return f !== faults[i]; }).map(function (f) { return [FAULT[f], hintFor(faults[i], f, 'ABCDEF'[i], m, texts[i])]; }));
      });
      // one member to write out, named by what it is for: most of the time a line that is wrong, and the question does not say so
      var bad = range(0, 6).filter(function (i) { return faults[i] !== 'ok'; }), good = range(0, 6).filter(function (i) { return faults[i] === 'ok'; });
      var target = r.pick(r.bool(0.75) ? bad : good), t = members[target];
      var line = typedMember('the whole line, with its sign', t, { type: t.params ? 'Read the words again: what comes back?' : 'Read the words again: is it a number, text, or yes or no?', sign: 'Look at the sign that the box gives this member.' });
      var box = function (list, letters, mark, cap) { var it = { k: 'class', d: { name: H.name, attrs: list.slice(0, 3), ops: list.slice(3) } }; if (letters) it.letters = true; if (mark && mark.length) it.mark = mark; if (cap) it.cap = cap; return it; };
      var marks = bad.map(function (i) { return i < 3 ? 'a' + (i + 1) : 'o' + (i - 2); });
      return {
        spec: { box: H.box, lines: members.map(function (m, i) { return signOf(m) + ' ' + texts[i]; }), means: t.means },
        stem: [
          P(H.say + ' Some of its lines break the notation, and the others are right.'),
          UML([box(members.map(function (m, i) { return drawn(m, texts[i]); }), true)])
        ],
        parts: [
          part('What is wrong with each line', [[picks[0], picks[1]], [picks[2], picks[3]], [picks[4], picks[5]]], {
            show: [UML([box(members.map(function (m, i) { return drawn(m, texts[i]); }), true, marks, 'as drawn'), box(members.map(function (m) { return drawn(m); }), true, marks, 'in the notation')])]
          }),
          part('The line of the box for this: ' + t.means, [[line]])
        ]
      };
    }
  });

  // ---------- Q6: from the box to a header, and back ----------
  // Methods that somebody may ask for. code: what the line of the box does not tell
  var ASKED = [
    { name: 'ticketsLeft', params: [], type: 'int', code: 'it leaves the roll as it is' },
    { name: 'lastWeight', params: [], type: 'int', code: 'it gives 0 before the first weighing' },
    { name: 'setNote', params: [['text', 'String']], type: 'void', code: 'it cuts a long text short' },
    { name: 'canWeigh', params: [['grams', 'int']], type: 'boolean', code: 'it refuses more than 150 kg' },
    { name: 'greeting', params: [['language', 'String']], type: 'String', code: 'it knows four languages' },
    { name: 'isOpen', params: [['hour', 'int']], type: 'boolean', code: 'it is false from 10 at night' },
    { name: 'priceFor', params: [['grams', 'int']], type: 'int', code: 'it asks more for a heavy thing' },
    { name: 'heavier', params: [['first', 'int'], ['second', 'int']], type: 'int', code: 'it gives 0 for two equal weights' },
    { name: 'showText', params: [['text', 'String'], ['seconds', 'int']], type: 'void', code: 'it shows the text in red' },
    { name: 'sameWeight', params: [['first', 'int'], ['second', 'int']], type: 'boolean', code: 'it lets a difference of 50 g pass' },
    { name: 'printAgain', params: [], type: 'String', code: 'it writes COPY on the ticket' },
    { name: 'lockUp', params: [], type: 'void', code: 'it also switches the light off' },
    { name: 'setShop', params: [['name', 'String']], type: 'void', code: 'it prints the name in capitals' },
    { name: 'takeOut', params: [['coins', 'int']], type: 'boolean', code: 'it refuses to give more than it has' },
    { name: 'needsPaper', params: [], type: 'boolean', code: 'it is true below 10 tickets' }
  ];
  var TAKES = { '': 'it needs nothing from its caller', int: 'it takes a whole number', String: 'it takes some text', 'int,int': 'it takes two whole numbers', 'String,int': 'it takes some text and a whole number' };
  var GIVES = { int: 'it gives back a whole number', String: 'it gives back some text', boolean: 'it gives back true or false', 'void': 'it gives nothing back' };
  function takes(m) { return TAKES[m.params.map(function (x) { return x[1]; }).join(',')]; }
  function javaHead(m, type, names) { return (type == null ? m.type : type) + ' ' + m.name + '(' + m.params.map(names || function (x) { return x[1] + ' ' + x[0]; }).join(', ') + ')'; }
  function pythonHead(m, hinted, back, name) { return 'def ' + (name || snake(m.name)) + '(' + ['self'].concat(m.params.map(function (x) { return x[0] + (hinted ? ': ' + PYTHON_TYPE[x[1]] : ''); })).join(', ') + ')' + (back ? ' -> ' + PYTHON_TYPE[m.type] : ''); }
  function javaForms(m) { return [javaHead(m) + ' {', javaHead(m), javaHead(m) + ' {}', 'public ' + javaHead(m) + ' {', 'public ' + javaHead(m), 'public ' + javaHead(m) + ' {}']; }
  // the name stands as Python writes it, or as the box prints it
  function pythonForms(m) {
    var out = [];
    [snake(m.name), m.name].forEach(function (name, i) {
      if (i && name === snake(name)) return;
      [false, true].forEach(function (hinted) { if (hinted && !m.params.length) return; [false, true].forEach(function (back) { out.push(pythonHead(m, hinted, back, name) + ':', pythonHead(m, hinted, back, name)); }); });
    });
    return out;
  }
  // slips in a Java header. each stands with its brace and without
  function javaSlips(m, back, into) {
    var out = [], put = function (head, say) { out.push([head + ' {', say], [head, say]); };
    put(m.name + '(' + m.params.map(function (x) { return x[1] + ' ' + x[0]; }).join(', ') + ')', 'In Java the type that comes back stands first.');
    ['void', 'int', 'boolean', 'String'].forEach(function (x) { if (x !== m.type) put(javaHead(m, x), back); });
    if (m.type === 'boolean') put(javaHead(m, 'bool'), 'Java spells this type in full, as the box does.');
    if (m.type === 'String') put(javaHead(m, 'string'), 'Java writes this type with a capital letter, as the box does.');
    if (m.params.length) {
      put(javaHead(m, null, function (x) { return x[0]; }), 'Java needs the type of every parameter, and writes it before the name.');
      put(javaHead(m, null, function (x) { return x[0] + ': ' + x[1]; }), 'That is the order of the box. Java writes the type before the name.');
      put(m.type + ' ' + m.name + '()', 'What must a caller hand in? It goes into the header too.');
      otherTypes(m, function (x) { return x[1] + ' ' + x[0]; }).forEach(function (o) { put(m.type + ' ' + m.name + '(' + o[0].join(', ') + ')', into(o[1])); });
    }
    if (snake(m.name) !== m.name) put(m.type + ' ' + snake(m.name) + '(' + m.params.map(function (x) { return x[1] + ' ' + x[0]; }).join(', ') + ')', 'Java spells a name of two words with a capital letter inside, as the box does.');
    ['', '+ '].forEach(function (x) { out.push([x + textOf(m), 'That is the line of the box. Write the header as your language writes it.']); });
    return out;
  }
  function pythonSlips(m) {
    var out = [], sn = snake(m.name), names = m.params.map(function (x) { return x[0]; }), put = function (head, say) { out.push([head + ':', say], [head, say]); };
    (sn === m.name ? [sn] : [sn, m.name]).forEach(function (name) {
      put('def ' + name + '(' + names.join(', ') + ')', 'A method of a Python class takes `self` first.');
      if (names.length) put('def ' + name + '(self)', 'The box shows what goes in. In Python it stands after `self`.');
    });
    if (sn !== m.name) put('def ' + m.name.toLowerCase() + '(' + ['self'].concat(names).join(', ') + ')', 'Nearly. Copy the name as the box prints it, or write it with an underscore, as `insert_coin` in the worked example.');
    if (names.length) put('def ' + sn + '(self, ' + m.params.map(function (x) { return x[1] + ' ' + x[0]; }).join(', ') + ')', 'Python writes no type before a name. The box keeps the types.');
    return out;
  }
  // The 60 mix headers that take nothing, one thing and two, with each of the four types that come back. In 15 of them both
  // sentences of the last part are told by the box, and in the others one of the two is not.
  kind('B3.1.2', {
    id: 'typed', q: 6, land: 2, form: 'Translate', tag: 'the language', keeps: 'what each header says', of: 60,
    make: function (r, no) {
      var set, k;
      for (k = 0; k < 200; k++) {
        set = r.sample(ASKED, 3);
        if (set[2].params.length && set[0].params.length + set[1].params.length > 0 && set[0].type !== set[1].type && !(set[0].params.length && set[1].params.length && r.bool(0.6))) break;
      }
      var heads = set.slice(0, 2).map(function (m) {
        var f = typedCode('the header of `' + m.name + '`', pythonForms(m).concat(javaForms(m)), pythonSlips(m).concat(javaSlips(m, 'The box says what comes back: read the end of its line.', function (x) { return 'The box gives a type for `' + x + '`. Read it again.'; })), 'Python: ' + pythonHead(m) + ': · Java: ' + javaHead(m) + ' {');
        f.alone = true; f.w = 'wide';
        return f;
      });
      var back = set[2], about = set[r.int(0, 1)];
      var told = r.shuffle([takes(about), GIVES[about.type]]), says = no % 4 === 2 ? told : r.shuffle([told[0], about.code]);
      return {
        spec: { lines: set.slice(0, 2).map(function (m) { return '+ ' + textOf(m); }), header: javaHead(back) + ' {', about: about.name, says: says },
        stem: [
          P('The technician asks for more methods of the weighing machine. A designer adds these two lines to its box:'),
          UML(set.slice(0, 2).map(function (m) { return { k: 'line', m: drawn(m) }; }))
        ],
        parts: [
          part('The header of each method, in your language', heads.map(function (f) { return [f]; }), { why: 'Python: `self` first, and no types. The name as the box prints it earns the mark too. Java: the type that comes back first, then the name, then each parameter with its type. A missing colon or brace costs no mark.' }),
          part('The line of the box for a third method. Its Java header is `' + javaHead(back) + ' {`', [[typedMember('its line of the box', back, { type: 'The Java header starts with the type that comes back. Read it again.', into: function (x) { return 'The Java header gives a type for `' + x + '`. Read it again.'; }, sign: 'This Java header has no keyword in front. Which sign do these pages draw for that?' })]]),
          part('Who tells this about `' + about.name + '`: its line in the box, or only its code?', [says.map(function (x) {
            return pick(x, ['the box', 'only the code'], x === about.code ? 'only the code' : 'the box', [x === about.code ? ['the box', 'A box shows names and types. Which of them says this?'] : ['only the code', 'Read its line again: what stands in the brackets, and what stands after them?']]);
          })], { why: 'The box tells what goes in and what comes back. What happens inside a method is in its code: two machines with the same box may differ there.' })
        ]
      };
    }
  });

  // ---------- Q9: from Python to the box ----------
  // Small classes of other things, each with the methods that it may have. need: the type of this value shows only in some
  // of the methods, so one of them (fixes) is always printed.
  var THINGS = [
    { name: 'BookDrop', say: 'The library has a book drop at its door: a slot in the wall for returned books. This is its class.', take: ['room', 'int'], own: ['books', 'int', '0'],
      methods: [
        { name: 'drop', params: [], type: 'void', body: ['self.books += 1'] },
        { name: 'full', params: [], type: 'boolean', body: ['return self.books >= self.room'], fixes: true },
        { name: 'space', params: [], type: 'int', body: ['return self.room - self.books'], fixes: true },
        { name: 'sign', params: [], type: 'String', body: ['return "Books inside: " + str(self.books)'] },
        { name: 'fits', params: [['more', 'int']], type: 'boolean', body: ['return self.books + more <= self.room'], fixes: true },
        { name: 'takeOut', params: [['count', 'int']], type: 'void', body: ['self.books -= count'] },
        { name: 'emptyOut', params: [], type: 'int', body: ['taken = self.books', 'self.books = 0', 'return taken'] }] },
    { name: 'Metronome', say: 'A metronome clicks so many times a minute while somebody practises the piano. This is its class.', take: ['beats', 'int'], own: ['on', 'boolean', 'False'],
      methods: [
        { name: 'press', params: [], type: 'void', body: ['self.on = not self.on'] },
        { name: 'slower', params: [['by', 'int']], type: 'void', body: ['self.beats -= by'], fixes: true },
        { name: 'isFast', params: [], type: 'boolean', body: ['return self.beats > 120'], fixes: true },
        { name: 'label', params: [], type: 'String', body: ['return str(self.beats) + " a minute"'] },
        { name: 'gap', params: [], type: 'int', body: ['return 60000 // self.beats'], fixes: true },
        { name: 'agrees', params: [['other', 'int']], type: 'boolean', body: ['return self.beats - other == 0'], fixes: true }] },
    { name: 'RiceBin', say: 'A family keeps its rice in a bin and counts it in cups. This is the class of the bin.', take: ['cups', 'int'], own: ['kind', 'String', '"brown"'],
      methods: [
        { name: 'scoop', params: [['cups', 'int']], type: 'void', body: ['self.cups -= cups'], fixes: true },
        { name: 'topUp', params: [['bags', 'int']], type: 'void', body: ['self.cups += bags * 25'] },
        { name: 'isLow', params: [], type: 'boolean', body: ['return self.cups < 4'], fixes: true },
        { name: 'days', params: [['eachDay', 'int']], type: 'int', body: ['return self.cups // each_day'], fixes: true },
        { name: 'note', params: [], type: 'String', body: ['return self.kind + " rice"'] },
        { name: 'feeds', params: [['people', 'int']], type: 'boolean', body: ['return self.cups >= people * 2'] }] },
    { name: 'Pump', say: 'A hand sanitizer pump stands at the door of the canteen. This is its class.', take: ['place', 'String'], own: ['presses', 'int', '500'],
      methods: [
        { name: 'press', params: [], type: 'void', body: ['self.presses -= 1'] },
        { name: 'isEmpty', params: [], type: 'boolean', body: ['return self.presses == 0'] },
        { name: 'used', params: [], type: 'int', body: ['return 500 - self.presses'] },
        { name: 'label', params: [], type: 'String', body: ['return "Pump at " + self.place'], fixes: true },
        { name: 'refill', params: [['more', 'int']], type: 'void', body: ['self.presses += more'] },
        { name: 'report', params: [['day', 'String']], type: 'String', body: ['return day + ", " + self.place'], fixes: true },
        { name: 'lasts', params: [['people', 'int']], type: 'boolean', body: ['return self.presses >= people * 2'] }] }
  ];
  // The 60 mix two cases: an attribute with a first value and two methods are missing (40), or the constructor, the
  // attribute that it fills and one method (20). Each type follows from the lines that are printed.
  kind('B3.1.2', {
    id: 'box', q: 9, land: 3, form: 'Gostan', tag: 'the direction', keeps: 'how a line of the box reads', of: 60,
    make: function (r, no) {
      var T = THINGS[no % 4], filled = no % 3 === 0;
      var sets = choices(T.methods, 3).filter(function (s) {
        return s.some(function (m) { return m.fixes; }) && s.some(function (m) { return m.params.length; }) && new Set(s.map(function (m) { return m.type; })).size > 1;
      });
      var methods = r.shuffle(sets[Math.floor(no / 4) * 7 % sets.length]);   // another set in each question of a class
      var ctor = { name: T.name, ctor: true, params: [T.take] }, attrs = [{ name: T.take[0], type: T.take[1] }, { name: T.own[0], type: T.own[1] }], ops = [ctor].concat(methods);
      var code = ['class ' + T.name + ':', '    def __init__(self, ' + T.take[0] + '):', '        self.' + T.take[0] + ' = ' + T.take[0], '        self.' + T.own[0] + ' = ' + T.own[2]];
      methods.forEach(function (m) { code.push('', '    ' + pythonHead({ name: m.name, params: m.params.map(function (x) { return [snake(x[0]), x[1]]; }) }) + ':'); m.body.forEach(function (l) { code.push('        ' + l); }); });
      // the lines that are missing: the one with a parameter always
      var order = [0, 1, 2].sort(function (x, y) { return methods[y].params.length - methods[x].params.length || x - y; }), gone = (filled ? [order[0]] : [order[0], order[1]]).sort();
      var hide = (filled ? ['a1', 'o1'] : ['a2']).concat(gone.map(function (i) { return 'o' + (i + 2); }));
      var letter = function (key) { return 'ABCDEFGH'[(key[0] === 'a' ? -1 : 1) + Number(key[1])]; };
      var member = function (key) { return (key[0] === 'a' ? attrs : ops)[key[1] - 1]; };
      var into = function (x) { return 'Look at what the code does with `' + snake(x) + '`. Which type must it be?'; };
      var typed = hide.map(function (key) {
        var m = member(key), lead = m.params ? 'Read what comes after `return` in this method, or whether there is a `return` at all. Which type is that?' : T.own[0] === m.name ? 'Look at the first value that the code gives `' + m.name + '`, and at what it does with it.' : 'Look at what the methods do with `' + m.name + '`. Which type must it be?';
        var more = m === attrs[1] ? [signOf(m) + textOf(m) + ' = ' + T.own[2].toLowerCase()] : [];
        return typedMember('line ' + letter(key) + ', ' + (m.ctor ? 'the constructor' : m.params ? 'the method `' + snake(m.name) + '`' : 'the attribute `' + m.name + '`'), m, { type: lead, into: into, sign: 'Nothing in this code keeps other code away from it, so these pages draw it with another sign.' }, more);
      });
      var asked = methods[order[0]];
      var header = typedCode('the Java header', javaForms(asked), javaSlips(asked, 'Read what comes after `return` in this method, or whether there is a `return` at all. Which type is that?', into).concat(
        pythonForms(asked).map(function (x) { return [x, 'That is a Python header. Write the Java one.']; })), javaHead(asked) + ' {');
      header.w = 'wide';
      var box = { name: T.name, attrs: attrs.map(function (m) { return drawn(m); }), ops: ops.map(function (m) { return drawn(m); }) };
      var open = {};   // the lines that the page shows, for the second answering
      ['a1', 'a2', 'o1', 'o2', 'o3', 'o4'].forEach(function (key) { if (hide.indexOf(key) < 0) open[key] = signOf(member(key)) + ' ' + textOf(member(key)); });
      return {
        spec: { code: code, hide: hide, open: open, java: snake(asked.name) },
        stem: [
          P(T.say + ' Python shows no types, but each type follows from what the code does.'),
          K.LINES(code, 'Python'),
          P('Somebody began to draw its class box. Three lines are still missing.'),
          UML([{ k: 'class', d: box, letters: true, hide: hide }])
        ],
        parts: [
          part('The missing lines of the box', typed.map(function (f) { return [f]; }), { show: [UML([{ k: 'class', d: box, letters: true, mark: hide, cap: 'the whole box' }])] }),
          part('The header of `' + snake(asked.name) + '` in Java', [[header]], { why: 'The types of the header are those of the box: what goes in, and what comes back. A missing brace costs no mark.' })
        ]
      };
    }
  });

  // ---------- Q5: the same members, other signs ----------
  // Who uses a member. out: another program. sub: a class that is built on this one. own: this class. twin: this class, for
  // another object
  var USES = {
    coins: { out: ['the owner\'s program sets `coins` to 0', 'the owner\'s program reads `coins`'], sub: ['a method of `LoudWeigher` reads `coins`', 'a method of `LoudWeigher` adds 5 to `coins`'], own: ['`insertCoin` adds 1 to `coins`'], twin: ['a new method of `Weigher` reads `coins` of another machine'] },
    tickets: { out: ['the owner\'s program sets `tickets` to 500', 'the owner\'s program reads `tickets`'], sub: ['a method of `LoudWeigher` reads `tickets`', 'a method of `LoudWeigher` takes 1 from `tickets`'], own: ['`weigh` takes 1 from `tickets`'], twin: ['a new method of `Weigher` reads `tickets` of another machine'] },
    paid: { out: ['the owner\'s program sets `paid` to true', 'the owner\'s program reads `paid`'], sub: ['a method of `LoudWeigher` reads `paid`', 'a method of `LoudWeigher` sets `paid` to false'], own: ['`weigh` sets `paid` to false'], twin: ['a new method of `Weigher` reads `paid` of another machine'] },
    getCoins: { out: ['the owner\'s program calls `getCoins()`'], sub: ['a method of `LoudWeigher` calls `getCoins()`'] },
    printTicket: { out: ['the owner\'s program calls `printTicket("free")`'], sub: ['a method of `LoudWeigher` calls `printTicket("2 kg")`'], own: ['`weigh` calls `printTicket`'] }
  };
  // New members, by the sign that fits
  var NEEDS = {
    '+': ['`showPrice`: the app of the shop calls it', '`lastTicket`: any program may ask for it', '`switchOff`: the caretaker\'s program calls it at night', '`printTotal`: the owner\'s program calls it once a month'],
    '−': ['`roundOff`: `weigh` calls it, and no other class may', '`secretCode`: only the methods of `Weigher` may read it', '`motorSteps`: no code outside `Weigher` may touch it, `LoudWeigher` included', '`jams`: only `weigh` uses it, and all other classes must not'],
    '#': ['`volume`: `LoudWeigher` sets it too, and no program may', '`warmUp`: this class and the classes built on it call it, and no others', '`paperLeft`: `LoudWeigher` reads it too, and a program must not', '`beep`: `LoudWeigher` calls it too, and the owner\'s program must not']
  };
  var STRICT = ['+', '#', '−'];
  function lets(sign, who) { return sign === '+' || who === 'own' || who === 'twin' || (sign === '#' && who === 'sub'); }
  // The signs change from question to question and the members stay. Of the four uses, one is allowed (20 of the 60), two
  // (20) or three (20). In 15 questions one object reads a value of another, which every sign allows inside the class.
  kind('B3.1.2', {
    id: 'signs', q: 5, land: 2, form: 'Why like that?', tag: 'the sign', keeps: 'the members of the class', of: 60,
    make: function (r, no) {
      var names = ['coins', 'tickets', 'paid', 'getCoins', 'printTicket'], extra = no % 4 === 1 ? 'twin' : no % 4 === 3 ? 'own' : null, signs, uses, k;
      for (k = 0; k < 2000; k++) {
        signs = {};
        names.forEach(function (n) { signs[n] = r.pick(n === 'getCoins' ? ['+', '+', '#'] : ['+', '-', '-', '#']); });
        if (new Set(names.map(function (n) { return signs[n]; })).size < 3 || (signs.coins === '+' && signs.getCoins !== '+')) continue;
        uses = r.shuffle(extra ? ['out', 'out', 'sub', extra] : ['out', 'out', 'sub', 'sub']).map(function (who) { return { who: who, name: r.pick(names) }; });
        if (uses.some(function (u) { return !USES[u.name][u.who]; }) || new Set(uses.map(function (u) { return u.name; })).size < 3) continue;
        if (new Set(uses.map(function (u) { return u.who + u.name; })).size < 4) continue;
        if (extra === 'twin' && uses.some(function (u) { return u.who === 'twin' && signs[u.name] === '+'; })) continue;
        if (!uses.some(function (u) { return signs[u.name] === '#'; })) continue;
        if (uses.filter(function (u) { return lets(signs[u.name], u.who); }).length === no % 3 + 1) break;
      }
      var box = {
        name: 'Weigher',
        attrs: [{ name: 'coins', type: 'int' }, { name: 'tickets', type: 'int' }, { name: 'paid', type: 'boolean' }].map(function (m) { m.sign = signs[m.name]; return drawn(m); }),
        ops: [{ name: 'Weigher', ctor: true, params: [['tickets', 'int']] }, { name: 'insertCoin', params: [], type: 'void' }, { name: 'weigh', params: [['grams', 'int']], type: 'String' }, { name: 'getCoins', params: [], type: 'int' }, { name: 'printTicket', params: [['text', 'String']], type: 'void' }].map(function (m) { m.sign = signs[m.name]; return drawn(m); })
      };
      var asks = uses.map(function (u) {
        var sign = signs[u.name], ok = lets(sign, u.who), read = 'Read the sign in front of `' + u.name + '`. ';
        var say = u.who === 'twin' ? 'The sign asks in which class the code stands. It does not ask which machine the value belongs to.'
          : u.who === 'own' ? 'In which class does the code of this method stand? Then read the sign again.'
            : sign === '+' ? read + 'Which code does it keep out?'
              : u.who === 'sub' ? read + (ok ? 'What does it say about a class that is built on this one?' : '`LoudWeigher` is built on `Weigher`, but does its code stand inside `Weigher`?')
                : read + (sign === '#' ? 'Which code does it let in besides the class itself?' : 'Does the owner\'s program stand inside `Weigher`?');
        return pick(r.pick(USES[u.name][u.who]), ['allowed', 'not allowed'], ok ? 'allowed' : 'not allowed', [[ok ? 'not allowed' : 'allowed', say]]);
      });
      var turn = Math.floor(no / 2), two = r.shuffle(STRICT.filter(function (x, i) { return i !== turn % 3; }));
      var fits = two.map(function (sign, i) {
        return pick(NEEDS[sign][(turn + i) % 4], ['+', '−', '#'], sign, STRICT.filter(function (x) { return x !== sign; }).map(function (x) {
          return [x, STRICT.indexOf(x) > STRICT.indexOf(sign) ? 'That sign would keep out code that needs the member. Read the line again: who uses it?' : 'That sign would let in code that must stay out. Read the line again.'];
        }));
      });
      var lines = box.attrs.concat(box.ops).map(function (m) { return m.sign + ' ' + m.text; });
      return {
        spec: { lines: lines, uses: asks.map(function (f) { return f.l; }), needs: fits.map(function (f) { return f.l; }) },
        stem: [
          P('Another factory builds the weighing machine with the same members. Its designer chose these signs, and not all of them are wise.'),
          UML([{ k: 'class', d: box }]),
          P('The factory also plans a `LoudWeigher`, which reads the weight aloud. That class is built on `Weigher`.')
        ],
        parts: [
          part('What these signs allow', [asks.slice(0, 2), asks.slice(2)], {
            show: [TABLE(['where the code stands', '`+`', '`#`', '`−`'], [['in the class itself', 'allowed', 'allowed', 'allowed'], ['in a class built on it', 'allowed', 'allowed', 'not allowed'], ['anywhere else', 'allowed', 'not allowed', 'not allowed']])],
            why: 'Two things settle each use: the sign of the member, and the class in which the code stands.'
          }),
          part('The sign that fits each new member of the machine', [fits], { why: 'Take the strictest sign that still lets in all the code that needs the member.' })
        ]
      };
    }
  });

  // ---------- Q10: where a value lives ----------
  // rest: another attribute of the class. method: the one that needs the value. A: the value comes in at every call.
  // B: each object keeps its own. C: one value for all the objects
  var LIVES = [
    { cls: 'Stapler', value: ['limit', 'int'], rest: ['staples', 'int'], method: ['staple', [['sheets', 'int']], 'boolean'], one: 'a stapler', all: 'all staplers', say: 'A stapler must not get more sheets than its `limit`.',
      A: ['one stapler, and its limit changes with the paper from push to push', 'every teacher who borrows the stapler brings another limit'],
      B: ['the small stapler stops at 10 sheets, and the big one beside it at 60', 'each stapler gets a limit on the day it is bought, and keeps it'],
      C: ['one line of code lowers the limit of every stapler in the school', 'no two staplers may ever have different limits'] },
    { cls: 'TennisTable', value: ['minutes', 'int'], rest: ['free', 'boolean'], method: ['book', [['group', 'String']], 'boolean'], one: 'a table', all: 'all tables', say: 'A booking of a table tennis table ends after so many `minutes`.',
      A: ['at one table, the first group gets 30 minutes and the next one 45', 'every group says how long it wants to play'],
      B: ['the table at the door gives 30 minutes, and the one at the back 60', 'each table is set up with a time of its own, which stays'],
      C: ['before a contest, one line of code makes the bookings of every table shorter', 'no two tables may ever give different times'] },
    { cls: 'Weigher', value: ['price', 'int'], rest: ['tickets', 'int'], method: ['weigh', [['grams', 'int']], 'String'], one: 'a machine', all: 'all machines', say: 'A weighing costs a `price` in coins.',
      A: ['at one machine, this customer pays 1 coin and the next one 2', 'the stallholder types a price in for every customer'],
      B: ['the machine at the market asks 1 coin, and the one at the harbour 3', 'each machine gets a price when it is set up, and keeps it'],
      C: ['from Monday, one line of code sets a new price on every machine', 'no two machines may ever ask different prices'] },
    { cls: 'Pump', value: ['dose', 'int'], rest: ['presses', 'int'], method: ['press', [], 'void'], one: 'a pump', all: 'all pumps', say: 'A hand sanitizer pump gives a `dose` at each press.',
      A: ['at one pump, a child gets less than the adult who comes next', 'every user chooses how much comes out'],
      B: ['the pump in the kitchen gives 2 ml, and the one in the clinic 4 ml', 'each pump is set once, when it is hung up, and keeps its dose'],
      C: ['one line of code changes the dose of every pump', 'no two pumps may ever give different doses'] },
    { cls: 'Metronome', value: ['beats', 'int'], rest: ['on', 'boolean'], method: ['start', [], 'void'], one: 'a metronome', all: 'all metronomes', say: 'A metronome clicks at a speed of so many `beats` a minute.',
      A: ['one metronome, slow for this piece of music and fast for the next', 'the teacher names a speed at every start'],
      B: ['the metronome at home stays at 60, and the one at school at 90', 'each pupil gets a metronome that is set to a speed of its own'],
      C: ['one line of code sets a new speed on every metronome of the band', 'no two metronomes of the band may ever differ in speed'] },
    { cls: 'BookDrop', value: ['language', 'String'], rest: ['books', 'int'], method: ['thank', [], 'String'], one: 'a book drop', all: 'all book drops', say: 'A book drop of the library says thanks in a `language`.',
      A: ['at one drop, the thanks come in Tamil now and in Malay a minute later', 'every reader presses a flag first, and the next reader may press another'],
      B: ['the drop at one library speaks Mandarin, and the drop at the next Tamil', 'each drop gets a language when it is built in, and keeps it'],
      C: ['for one week, one line of code makes every drop speak Malay', 'no two drops may ever speak different languages'] },
    { cls: 'RiceBin', value: ['low', 'int'], rest: ['cups', 'int'], method: ['isLow', [], 'boolean'], one: 'a bin', all: 'all bins', say: 'A rice bin warns when it holds fewer cups than the number `low`.',
      A: ['before a party the cook asks with a higher number, for that once', 'the same bin is asked twice in a row, with 4 cups and then with 10'],
      B: ['the bin of a big family warns at 12 cups, and the one of a couple at 4', 'each bin is set for its family when it is bought, and stays so'],
      C: ['one line of code moves the warning of every bin', 'no two bins may ever warn at different numbers'] }
  ];
  // The 60 mix the line that is missing (the method of design A in 30, the constructor of design B in 30) and the needs:
  // four of them, so at least one design is the answer twice, and in some questions one design fits none.
  kind('B3.1.2', {
    id: 'lives', q: 10, land: 3, form: 'Like that also can?', tag: 'where a value lives', keeps: 'what the value is for', of: 60,
    make: function (r, no) {
      var L = LIVES[no % 7], v = L.value, ofA = no % 2 === 1;
      var rest = { name: L.rest[0], type: L.rest[1] }, ctor = { name: L.cls, ctor: true, params: [] }, filled = { name: L.cls, ctor: true, params: [v] };
      var bare = { name: L.method[0], params: L.method[1], type: L.method[2] }, told = { name: bare.name, params: bare.params.concat([v]), type: bare.type };
      var designs = [
        { attrs: [rest], ops: [ctor, told] },
        { attrs: [rest, { name: v[0], type: v[1] }], ops: [filled, bare] },
        { attrs: [rest, { name: v[0], type: v[1], shared: true }], ops: [ctor, bare] }
      ].map(function (d) { return { name: L.cls, attrs: d.attrs.map(function (m) { return drawn(m); }), ops: d.ops.map(function (m) { return drawn(m); }) }; });
      var at = ofA ? 0 : 1, gone = ofA ? 'o2' : 'o1', m = ofA ? told : filled;
      var first = ofA
        ? [['+' + textOf(bare), 'That is the line of the other two designs. In A nothing keeps `' + v[0] + '`: how does the method get it?']]
        : [['+' + textOf(ctor), 'That is the constructor of the other two designs. In B a new object must learn its `' + v[0] + '`.']];
      if (ofA && !bare.params.length) first.push(['+' + told.name + '():' + told.type, first[0][1]]);
      var line = typedMember('the line that is missing in design ' + 'AB'[at], m, {
        first: first, type: 'The method gives back the same as in the other two designs.', sign: 'All the members of these boxes have one sign. Use it here too.',
        into: function (x) { return 'Look for `' + x + '` in the other boxes. Which type has it there?'; }
      }, ofA && bare.params.length ? ['+' + textOf({ name: told.name, params: [v].concat(bare.params), type: told.type })] : []);
      var needs = [], k;
      ['A', 'B', 'C'].forEach(function (d) { L[d].forEach(function (x) { needs.push([x, d]); }); });
      needs = r.shuffle(choices(needs, 4)[(Math.floor(no / 14) * 4 + no) % 15]);   // another choice in each question of a class
      var HINT = {
        A: { B: 'With B, ' + L.one + ' keeps one value for as long as it is used. Does the value stay the same here?', C: 'With C, one value holds for ' + L.all + '. Does the value stay the same here from one call to the next?' },
        B: { A: 'With A, every call hands the value in again. Does it change from call to call here?', C: 'With C, one value holds for ' + L.all + '. May they differ here?' },
        C: { A: 'With A, nothing keeps the value, and every call may hand in another. Does that fit?', B: 'With B, each object has a value of its own. Could two of them differ then?' }
      };
      var asks = needs.map(function (x) { return pick(x[0], ['A', 'B', 'C'], x[1], ['A', 'B', 'C'].filter(function (d) { return d !== x[1]; }).map(function (d) { return [d, HINT[x[1]][d]]; })); });
      var pictures = function (mark) { return designs.map(function (d, i) { var c = { k: 'class', d: d, cap: 'Design ' + 'ABC'[i] }; if (i === at) c[mark ? 'mark' : 'hide'] = [gone]; return c; }); };
      return {
        spec: { boxes: designs.map(function (d, i) { return d.attrs.concat(d.ops).map(function (x, j) { return i === at && j === d.attrs.length + Number(gone[1]) - 1 ? null : [x.sign + ' ' + x.text, x.static]; }); }), cls: L.cls, value: v[0], needs: needs.map(function (x) { return x[0]; }) },
        stem: [
          P(L.say + ' Three designs keep it in three places. In A the method is told it at every call. In B each object gets its own when it is made. In C all the objects share one.'),
          UML(pictures(false))
        ],
        parts: [
          part('One line is missing', [[line]], { show: [UML([pictures(true)[at]])], why: ofA ? 'In A no attribute keeps the value, so it stands in the brackets of the method that needs it.' : 'In B the constructor takes the value, and the new object keeps it in its attribute.' }),
          part('The design that fits each need best', [asks.slice(0, 2), asks.slice(2)], { why: 'Ask how long the value lasts, and for whom. New at every call: A. It stays, and each object has its own: B. One for all of them, as the underline says: C.' })
        ]
      };
    }
  });
});
