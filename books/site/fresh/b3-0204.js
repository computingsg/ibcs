/* The fresh questions of flat B3.2.4, Composition and aggregation. Only the page of this flat loads this script: see
   "Fresh questions" in site/README.md. tools/fresh/b3_0204.py answers each question again by running the printed classes. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, seq = K.seq, P = K.P, TABLE = K.TABLE, many = K.many, sum = K.sum;

  // the classes of the flat and the two methods that classmates add, as its pages print them
  var CODE = K.listings('B3.2.4', {
    CoinBox: ['class CoinBox:', '    def __init__(self):', '        self.__coins = 0', '', '    def drop(self):', '        self.__coins += 1', '', '    def count(self):', '        return self.__coins', '', '    def empty(self):', '        taken = self.__coins', '        self.__coins = 0', '        return taken'],
    Machine: ['class Machine(ABC):', '    def __init__(self, label):', '        self.__label = label', '        self.__coins = 0', '        self.__box = CoinBox()', '', '    def insert_coin(self):', '        self.__coins += 1', '        self.__box.drop()', '', '    @abstractmethod', '    def press(self):', '        pass', '', '    def get_label(self):', '        return self.__label', '', '    def get_coins(self):', '        return self.__coins', '', '    def collect(self):', '        return self.__box.empty()'],
    Row: ['class Row:', '    def __init__(self):', '        self.__machines = []', '', '    def add(self, machine):', '        self.__machines.append(machine)', '', '    def remove(self, machine):', '        self.__machines.remove(machine)', '', '    def size(self):', '        return len(self.__machines)', '', '    def collect(self):', '        total = 0', '        for m in self.__machines:', '            total += m.collect()', '        return total'],
    q4: ['    def get_machines(self):', '        return self.__machines'],
    q5: ['    def set_box(self, box):', '        self.__box = box']
  });
  function theClass(name) { return CODE(name, { fold: 'The class `' + name + '`, as the book prints it' }); }
  // lines that no page prints, in both languages
  function BOTH(py, jv, cap) { var b = { t: 'code', lang: 'python', lines: py, java: { lines: jv } }; if (cap) b.cap = cap; return b; }
  function and(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function texts(a) { return a.map(String); }
  function capital(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  // a list of sixty for a kind, with each entry as many times as its number says. The kit shuffles it
  function mix(counts) { var out = []; Object.keys(counts).forEach(function (key) { for (var i = 0; i < counts[key]; i += 1) out.push(key); }); return out; }


  // Q1. The same word "has", and only the code settles which kind it is. The many parts are made by a loop, or added later. The
  // single part is made by the constructor (at times from a value that comes in), or it is handed in.
  var THINGS = {
    clock: { cls: 'WallClock', a: 'A wall clock', many: ['Hand', 'hand', 'hands', [2, 3]], one: ['Battery', 'battery', 'size', ['"AA"', '"D"'], 'String'] },
    lamp: { cls: 'DeskLamp', a: 'A desk lamp', many: ['Arm', 'arm', 'arms', [2, 3, 4]], one: ['Bulb', 'bulb', 'watts', ['5', '7', '9'], 'int'] },
    abacus: { cls: 'Abacus', a: 'An abacus', many: ['Rod', 'rod', 'rods', [7, 9, 10, 13]], one: ['Frame', 'frame', 'colour', ['"brown"', '"black"'], 'String'] },
    train: { cls: 'ToyTrain', a: 'A toy train', many: ['Wagon', 'wagon', 'wagons', [3, 4, 5, 6]], one: ['Engine', 'engine', 'colour', ['"red"', '"green"'], 'String'], adds: true },
    kit: { cls: 'DrumKit', a: 'A drum kit', many: ['Drum', 'drum', 'drums', [3, 4, 5, 6]], one: ['Cymbal', 'cymbal', 'size', ['35', '40', '45'], 'int'], adds: true },
    bracelet: { cls: 'Bracelet', a: 'A charm bracelet', many: ['Charm', 'charm', 'charms', [5, 6, 7, 8]], one: ['Clasp', 'clasp', 'colour', ['"silver"', '"gold"'], 'String'], adds: true }
  };
  // one class as code. loop: how many parts it makes itself (0: they are added). single: 'made', 'from' a value, or 'handed' in
  function wholeClass(t, loop, single, oneFirst) {
    var M = t.many, O = t.one, takes = single === 'made' ? '' : single === 'from' ? O[2] : O[1], pad = '        ';
    var manyPy = [pad + 'self.__' + M[2] + ' = []'].concat(loop ? [pad + 'for i in range(' + loop + '):', pad + '    self.__' + M[2] + '.append(' + M[0] + '())'] : []);
    var onePy = [pad + 'self.__' + O[1] + ' = ' + (single === 'made' ? O[0] + '()' : single === 'from' ? O[0] + '(' + O[2] + ')' : O[1])];
    var manyJv = loop ? [pad + 'for (int i = 0; i < ' + loop + '; i++) {', pad + '    ' + M[2] + '.add(new ' + M[0] + '());', pad + '}'] : [];
    var oneJv = single === 'made' ? [] : [pad + (single === 'from' ? O[1] + ' = new ' + O[0] + '(' + O[2] + ');' : 'this.' + O[1] + ' = ' + O[1] + ';')];
    var fields = ['    private ArrayList<' + M[0] + '> ' + M[2] + ' = new ArrayList<>();', '    private ' + O[0] + ' ' + O[1] + (single === 'made' ? ' = new ' + O[0] + '()' : '') + ';'];
    var two = function (x, y) { return oneFirst ? y.concat(x) : x.concat(y); };
    return {
      py: ['class ' + t.cls + ':', '    def __init__(self' + (takes ? ', ' + takes : '') + '):'].concat(two(manyPy, onePy), loop ? [] : ['', '    def add(self, ' + M[1] + '):', pad + 'self.__' + M[2] + '.append(' + M[1] + ')']),
      jv: ['class ' + t.cls + ' {'].concat(oneFirst ? [fields[1], fields[0]] : fields, ['', '    public ' + t.cls + '(' + (takes ? (single === 'from' ? O[4] : O[0]) + ' ' + takes : '') + ') {'], two(manyJv, oneJv), ['    }'],
        loop ? [] : ['', '    public void add(' + M[0] + ' ' + M[1] + ') {', pad + M[2] + '.add(' + M[1] + ');', '    }'], ['}'])
    };
  }
  function an(word) { return (/^[aeiou]/.test(word) ? 'an ' : 'a ') + word; }
  function bare(name) { return { name: name, abstract: false, attrs: [], ops: [], bare: true }; }
  kind('B3.2.4', {
    id: 'relation', q: 1, land: 1, form: 'Compare', tag: 'the statement', keeps: 'one whole with two kinds of part',
    list: mix({ 'loop handed': 20, 'loop made': 7, 'loop from': 8, 'added handed': 13, 'added made': 6, 'added from': 6 }),
    make: function (r, plan) {
      var adds = plan.indexOf('added') === 0, single = plan.split(' ')[1], v = r.pick(Object.keys(THINGS).filter(function (key) { return !adds || THINGS[key].adds; })), t = THINGS[v], M = t.many, O = t.one;
      var loop = adds ? 0 : r.pick(M[3]), code = wholeClass(t, loop, single, r.bool()), more = adds ? (single === 'handed' ? 2 : r.int(2, 3)) : 0, names = ['first', 'second', 'third'].slice(0, more);
      var use = [], useJ = [], line;
      if (single === 'handed') { use.push(O[1] + ' = ' + O[0] + '()'); useJ.push(O[0] + ' ' + O[1] + ' = new ' + O[0] + '();'); }
      var hand = single === 'handed' ? O[1] : single === 'from' ? r.pick(O[3]) : '';
      use.push(v + ' = ' + t.cls + '(' + hand + ')'); useJ.push(t.cls + ' ' + v + ' = new ' + t.cls + '(' + hand + ');'); line = use.length;
      names.forEach(function (n) { use.push(n + ' = ' + M[0] + '()', v + '.add(' + n + ')'); useJ.push(M[0] + ' ' + n + ' = new ' + M[0] + '();', v + '.add(' + n + ');'); });
      var made = loop + (single === 'handed' ? 0 : 1), right = 1 + made, askMany = r.bool(0.6), A = askMany ? M : O, inside = askMany ? !!loop : single !== 'handed';
      var KINDS = ['composition', 'aggregation'], fill = inside ? 'filled' : 'hollow', number = askMany ? (loop ? String(loop) : '0..*') : '1';
      var DIAMONDS = ['filled, at ' + t.cls, 'filled, at ' + A[0], 'hollow, at ' + t.cls, 'hollow, at ' + A[0]];
      var place = function (to) { return (to[0] === M[0] ? !!loop : single !== 'handed') ? 'composition' : 'aggregation'; };
      var links = [{ kind: place(M), from: t.cls, to: M[0], mult: [loop ? '1' : null, loop ? String(loop) : '0..*'] }, { kind: place(O), from: t.cls, to: O[0], mult: [single === 'handed' ? null : '1', '1'] }];
      var boxes = {};
      [M[0], t.cls, O[0]].forEach(function (n) { boxes[n] = bare(n); });
      var ends = number === '0..*' ? [
        ['1..*', 'A new ' + v + ' has no ' + M[1] + ' yet. Which number of ' + M[2] + ' is the smallest?'], ['1', 'How many ' + M[2] + ' can one ' + v + ' take? Read `add`.'], [String(more), 'That is how many this program adds. How many could another program add?'],
        ['n', 'Nearly. How does the third worked example of the book write "any number"?'], ['0..n', 'Nearly. How does the third worked example of the book write "any number"?'], ['many', 'Nearly. How does the third worked example of the book write "any number"?'], ['0-*', 'Nearly. How does the third worked example of the book write "any number"?']
      ] : number === '1' ? [
        ['0..1', 'Can ' + an(v) + ' be made without one? Read the constructor.'],
        loop ? [String(loop), 'That is the number for the ' + M[2] + '. Which part is asked for here?'] : [String(more), 'That is how many ' + M[2] + ' this program adds. Which part is asked for here?'],
        ['0..*', loop ? 'How many of them does one ' + v + ' keep? Read the attribute.' : 'That is the number for the ' + M[2] + '. Which part is asked for here?'], ['*', loop ? 'How many of them does one ' + v + ' keep? Read the attribute.' : 'That is the number for the ' + M[2] + '. Which part is asked for here?']
      ] : [
        ['1', 'How many times does the loop run, and what does each turn make?'], ['0..*', 'Does the number change from one ' + v + ' to the next? Read the loop.'], ['*', 'Does the number change from one ' + v + ' to the next? Read the loop.'], ['1..' + loop, 'Does the number change from one ' + v + ' to the next? Read the loop.'], ['n', 'The loop says how many. Which number is it?']
      ];
      return {
        spec: { py: code.py, jv: code.jv, use: use, line: line, whole: t.cls, parts: [M[0], O[0]], ask: A[0] },
        stem: [
          P(t.a + ' has ' + M[2] + ' and ' + an(O[1]) + '. This is one way to write the class. `' + M[0] + '` and `' + O[0] + '` are two small classes of their own, and no method of any class hands a part out.'),
          BOTH(code.py, code.jv),
          P(use.length > 1 ? 'Then these lines run.' : 'Then this line runs.'),
          BOTH(use, useJ)
        ],
        parts: [
          part('Line ' + line + ' makes the ' + v, [[
            num('objects of the three classes that line ' + line + ' makes', right, [
              right > 1 ? [1, 'The line runs the constructor of `' + t.cls + '`. Which of its lines call another constructor?'] : [2, 'Read the constructor of `' + t.cls + '`. Does any of its lines call the constructor of a part?'],
              right > 1 ? [right - 1, 'Count the ' + v + ' itself as well.'] : [0, 'The line calls the constructor of `' + t.cls + '`. What does that make?'],
              loop ? [right - loop + 1, 'One line of the constructor stands in a loop. How many times does it run?'] : null,
              single === 'handed' ? [right + 1, 'The ' + O[1] + ' comes in. Which line of the program made it?'] : loop ? [right - 1, 'Each part that the constructor makes counts.'] : null,
              adds ? [right + more, 'Which lines make the ' + M[2] + '? Count what line ' + line + ' makes.'] : null
            ])
          ]]),
          part('The two kinds of "has" in this code', [
            [pick('the ' + v + ' and its ' + M[2], KINDS, place(M), [loop ? ['aggregation', 'A list can hold parts of either kind. Which line makes ' + an(M[1]) + ', and where does it stand?'] : ['composition', 'Who makes the ' + M[2] + ': a line of `' + t.cls + '`, or a line of the program outside?']])],
            [pick('the ' + v + ' and its ' + O[1], KINDS, place(O), [single === 'handed' ? ['composition', 'Which line calls the constructor of `' + O[0] + '`? Is it a line of `' + t.cls + '`?']
              : ['aggregation', single === 'from' ? 'What comes in from outside: ' + an(O[1]) + ', or a value to make one from?' : 'Which line makes the ' + O[1] + ': a line of `' + t.cls + '`, or a line of the program outside?']])]
          ]),
          part('The line between `' + t.cls + '` and `' + A[0] + '` in a class diagram', [
            [pick('its diamond is', DIAMONDS, fill + ', at ' + t.cls, [
              [(inside ? 'hollow' : 'filled') + ', at ' + t.cls, 'Which of the two kinds of "has" is filled, and which is hollow? Look at who makes the part.'],
              [fill + ', at ' + A[0], 'At which end does the diamond stand: at the whole, or at the part?'],
              [(inside ? 'hollow' : 'filled') + ', at ' + A[0], 'At which end does the diamond stand? And who makes the part?']
            ])],
            [K.words('the number at `' + A[0] + '`', number === '0..*' ? ['0..*', '*'] : [number], ends, number)]
          ], { show: [
            K.UML([{ k: 'diagram', rows: [[M[0], t.cls, O[0]]], boxes: boxes, links: links }], 'The two lines as a diagram')
          ], why: (loop ? 'The loop makes the ' + M[2] + ' inside the ' + v + '. ' : 'The ' + M[2] + ' are made outside and handed to `add`. ') +
            (single === 'handed' ? 'The ' + O[1] + ' is made outside and handed to the constructor.' : 'The constructor makes the ' + O[1] + (single === 'from' ? ' itself: only its ' + O[2] + ' comes in.' : ' itself.')) })
        ]
      };
    }
  });


  // ---------- programs that hand machines to rows ----------
  // A line is a list: ['add', row, machine], ['remove', row, machine], ['coin', machine], ['del', name], or
  // ['print', [[object, method], ...]].
  var MACHINES = ['rocket', 'claw', 'chair'], JAVA = { insert_coin: 'insertCoin', get_coins: 'getCoins' };
  function inPython(l) {
    if (l[0] === 'add' || l[0] === 'remove') return l[1] + '.' + l[0] + '(' + l[2] + ')';
    if (l[0] === 'coin') return l[1] + '.insert_coin()';
    if (l[0] === 'del') return 'del ' + l[1];
    return 'print(' + l[1].map(function (a) { return a[0] + '.' + a[1] + '()'; }).join(', ') + ')';
  }
  function inJava(l) {
    if (l[0] === 'del') return l[1] + ' = null;';
    if (l[0] === 'print') return 'System.out.println(' + l[1].map(function (a) { return a[0] + '.' + (JAVA[a[1]] || a[1]) + '()'; }).join(' + " " + ') + ');';
    return inPython(l).replace('insert_coin', 'insertCoin') + ';';
  }
  function program(lines) { return BOTH(lines.map(inPython), lines.map(inJava)); }
  // Follows the lines from start, a list of [machine, row or null, coins]. Gives the state after each line, what each print
  // line prints, and the coins that were lost with a machine. how: one slip of a reader, for the traps
  function follow(start, lines, how) {
    var rows = { row: [], other: [] }, box = {}, meter = {}, named = {}, stay = { row: 0, other: 0 }, lost = 0, out = [], states = [], asked = false;
    var there = function (m) { return named[m] || ['row', 'other'].some(function (x) { return rows[x] && rows[x].indexOf(m) >= 0; }); };
    var note = function () { var s = { row: rows.row && rows.row.slice(), other: rows.other && rows.other.slice(), box: {}, named: {} }; start.forEach(function (x) { s.box[x[0]] = there(x[0]) ? box[x[0]] : null; s.named[x[0]] = named[x[0]]; }); return s; };
    start.forEach(function (x) { box[x[0]] = x[2]; meter[x[0]] = x[2]; named[x[0]] = true; if (x[1]) rows[x[1]].push(x[0]); });
    states.push(note());
    lines.forEach(function (l) {
      var before = start.map(function (x) { return there(x[0]); }), at;
      if (l[0] === 'add') {
        if (how === 'one place') ['row', 'other'].forEach(function (x) { if (x !== l[1] && rows[x]) rows[x] = rows[x].filter(function (m) { return m !== l[2]; }); });
        if (there(l[2]) && !(how === 'no twice' && rows[l[1]].indexOf(l[2]) >= 0)) rows[l[1]].push(l[2]);
      } else if (l[0] === 'remove') {
        at = rows[l[1]].indexOf(l[2]);
        if (how === 'every place') rows[l[1]] = rows[l[1]].filter(function (m) { return m !== l[2]; });
        else if (how !== 'stays listed' && at >= 0) rows[l[1]].splice(at, 1);
        if (how === 'coins stay') { stay[l[1]] += box[l[2]]; box[l[2]] = 0; }
      } else if (l[0] === 'coin') {
        if (!(how === 'no late coin' && asked)) { box[l[1]] += 1; meter[l[1]] += 1; }
      } else if (l[0] === 'del') {
        if (rows[l[1]]) {
          if (how === 'row takes') rows[l[1]].forEach(function (m) { named[m] = false; });
          rows[l[1]] = null;
        } else {
          named[l[1]] = false;
          if (how === 'name takes') ['row', 'other'].forEach(function (x) { if (rows[x]) rows[x] = rows[x].filter(function (m) { return m !== l[1]; }); });
        }
      } else {
        out.push(l[1].map(function (a) {
          var list = rows[a[0]], total = 0;
          if (a[1] === 'size') return list.length;
          if (a[1] === 'meters') return sum(list.map(function (m) { return meter[m]; }));
          list.forEach(function (m) { total += box[m]; if (how !== 'not emptied') box[m] = 0; });
          total += stay[a[0]]; stay[a[0]] = 0;
          return total;
        }));
        asked = true;
      }
      start.forEach(function (x, i) { if (before[i] && !there(x[0])) lost += box[x[0]]; });
      states.push(note());
    });
    return { out: out, states: states, lost: lost, meter: meter };
  }
  function places(s, m) { // where a machine is in one state
    return s.row && s.row.indexOf(m) >= 0 ? 'in the list of row' : s.other && s.other.indexOf(m) >= 0 ? 'in the list of other' : s.named[m] ? 'in no list' : 'gone';
  }
  // the states as a table: what each row holds, and the coins in each box
  function statesOf(names, run) {
    var holds = function (list) { return !list ? 'gone' : list.length ? list.join(', ') : 'empty'; };
    return TABLE(['after line', '`row`', '`other`'].concat(names), run.states.map(function (s, i) {
      return [i ? String(i) : 'start', holds(s.row), holds(s.other)].concat(names.map(function (m) { return s.box[m] == null ? 'gone' : String(s.box[m]); }));
    }), 'The machines in each list, and the coins in the box of each machine');
  }

  // Q2. A week of moves: M one machine moves to the other row, S one goes to the scrap dealer, G a shop gives up its row, J a
  // machine of that row joins the other one, N a name goes and its machine does not, C a coin, P a print line. Outcomes that the
  // sixty mix: see the counts in the hand-back of the kind, and below: where each machine ends, and what is lost with one.
  var SHOP = { row: 'the mama shop', other: 'the other shop' };
  function aWeek(r, plan) { // the start and the lines of one week, or null when a step of the plan cannot be taken
    var coins = r.sample([1, 2, 3, 4, 5, 6], 3), start = MACHINES.map(function (m, i) { return [m, r.pick(['row', 'other']), coins[i]]; });
    var where = {}, named = { rocket: true, claw: true, chair: true }, alive = ['row', 'other'], lines = [], story = [], does = {};
    start.forEach(function (x) { where[x[0]] = x[1]; });
    var can = plan.split('').every(function (step) {
      var at = lines.length + 1, free = MACHINES.filter(function (m) { return named[m]; }), m, x;
      var standing = free.filter(function (n) { return where[n]; }), loose = free.filter(function (n) { return !where[n]; });
      if (step === 'P') { lines.push(['print', ['size', 'collect'].map(function (what) { return [x = x || r.pick(alive), what]; })]); return true; }
      if (step === 'C') { m = r.pick(free); lines.push(['coin', m]); does.coin = at; return true; }
      if (step === 'G') {
        x = r.pick(alive); alive = alive.filter(function (y) { return y !== x; });
        does.gave = x; does.gives = at; does.stood = MACHINES.filter(function (n) { return where[n] === x; });
        does.stood.forEach(function (n) { where[n] = null; });
        lines.push(['del', x]); story.push('Line ' + at + ': ' + SHOP[x] + ' gives up its row.');
        return true;
      }
      if (step === 'J') {
        if (!loose.length) return false;
        m = r.pick(loose); where[m] = alive[0]; lines.push(['add', alive[0], m]); does.joined = m;
        return true;
      }
      if (!standing.length) return false;
      m = r.pick(standing); x = where[m];
      if (step === 'M') {
        if (alive.length < 2) return false;
        where[m] = x === 'row' ? 'other' : 'row'; lines.push(['remove', x, m], ['add', where[m], m]);
        does.moved = m; does.moves = at;
      } else {
        named[m] = false; does.lost = m;
        if (step === 'S') { where[m] = null; lines.push(['remove', x, m], ['del', m]); does.scraps = at; story.push('Lines ' + at + ' and ' + (at + 1) + ': the ' + m + ' goes to the scrap dealer.'); }
        else { lines.push(['del', m]); does.forgets = at; story.push('Line ' + at + ': the program does not need the name `' + m + '` any more.'); }
      }
      return true;
    });
    return can ? { start: start, lines: lines, story: story, does: does } : null;
  }
  kind('B3.2.4', {
    id: 'week', q: 2, land: 1, form: 'Trace', tag: 'the week', keeps: 'three machines, two rows, and the coins that went in',
    list: mix({ MPCSP: 6, SPMCP: 5, PMCSP: 4, MCSPP: 3, PGJCP: 5, MPCGP: 5, MGPCP: 4, PCGJP: 4, MPCSGP: 5, SPGJCP: 5, PSCGJP: 5, NPMCP: 3, PNMCP: 3, MNPGP: 3 }),
    make: function (r, plan) {
      var w, run, tries = 0, good, someLost = plan.indexOf('S') < plan.indexOf('P') || r.bool(0.6), someLeft = r.bool(0.75);   // a box that leaves before any collection is never empty
      var inBoxes = function (run) { var s = run.states[run.states.length - 1]; return sum(MACHINES.map(function (m) { return s.box[m] || 0; })); };
      do {
        w = aWeek(r, plan); tries += 1; good = false;
        if (!w) continue;
        run = follow(w.start, w.lines);
        good = run.out.every(function (o) { return o[0] > 0; }) && run.out[0][1] > 0 && (run.out[1][1] > 0 || r.bool(0.15)) &&
          (!w.does.scraps || (run.lost > 0) === someLost) && (inBoxes(run) > 0) === someLeft && (!w.does.gives || w.does.stood.length > 0) &&
          ['coins stay', 'not emptied', 'row takes', 'name takes'].some(function (how) { return !K.sameList(follow(w.start, w.lines, how).out[1], run.out[1]); });
      } while (!good && tries < 900);
      var D = w.does, end = run.states[run.states.length - 1], prints = [], slip = {};
      w.lines.forEach(function (l, i) { if (l[0] === 'print') prints.push(i + 1); });
      ['coins stay', 'not emptied', 'row takes', 'name takes', 'stays listed', 'no late coin'].forEach(function (how) { slip[how] = follow(w.start, w.lines, how); });
      var says = function (p) { // the numbers of one print line
        var line = prints[p], x = w.lines[line - 1][1][0][0], not = x === 'row' ? 'other' : 'row', was = run.states[line - 1], right = run.out[p];
        var of = function (how, say) { return [texts(slip[how].out[p]), say]; };
        return seq('line ' + line + ' prints', texts(right), [
          D.moved && D.moves < line ? of('coins stay', 'A coin box sits inside its machine. Lines ' + D.moves + ' and ' + (D.moves + 1) + ' move the ' + D.moved + ': where are its coins now?') : null,
          p ? of('not emptied', 'Line ' + prints[0] + ' has collected already. What did it leave in the boxes that it asked?') : null,
          D.gives < line ? of('row takes', 'Line ' + D.gives + ' removes the row `' + D.gave + '`. Does it remove the machines that stood in it?') : null,
          D.forgets < line ? of('name takes', 'Line ' + D.forgets + ' removes a name. What does the list of the row still hold?') : null,
          of('stays listed', 'Which machines stand in `' + x + '` at this line? Read each `add` and each `remove` above it.'),
          D.coin < line ? of('no late coin', 'One coin goes in on the way, at line ' + D.coin + '. Whose box does it drop into?') : null,
          was[not] ? [[String(was[not].length), String(sum(was[not].map(function (m) { return was.box[m]; })))], 'That fits the other row. Which row does this line ask?'] : null,
          [texts(right).reverse(), 'This line prints the size of the row first, and the coins after it.']
        ]);
      };
      var OPTIONS = ['in the list of row', 'in the list of other', 'in no list', 'gone'];
      var place = function (m) { // where one machine is at the end
        var right = places(end, m), touched = w.lines.some(function (l) { return l[2] === m; });
        var follows = touched ? 'Follow the lines with `add` and `remove` that name the ' + m + ', in their order.' : 'Which line takes the ' + m + ' off its list, or puts it on another one?';
        return pick('the ' + m, OPTIONS, right, OPTIONS.map(function (o) {
          if (o === 'gone') return [o, D.lost === m ? 'The name `' + m + '` is gone. Does a list still hold the machine?' : D.gives && D.stood.indexOf(m) >= 0 ? 'Line ' + D.gives + ' removes the row. Does the name `' + m + '` go with it?' : 'Does the name `' + m + '` still lead to the machine?'];
          if (o === 'in no list') return [o, right === 'gone' ? 'Is there still a name for the ' + m + '? Read the lines with ' + (D.scraps ? 'the scrap dealer' : 'a name that goes') + ' again.' : follows];
          return [o, D.gives && o === 'in the list of ' + D.gave ? 'Line ' + D.gives + ' removes the row `' + D.gave + '`. What happens to its list?' : follows];
        }));
      };
      var alive = MACHINES.filter(function (m) { return end.box[m] != null; }), left = sum(alive.map(function (m) { return end.box[m]; })), goneNow = MACHINES.filter(function (m) { return end.box[m] == null; })[0];
      var hadAtStart = goneNow ? w.start[MACHINES.indexOf(goneNow)][2] : 0, ends = function (how) { var s = slip[how].states[slip[how].states.length - 1]; return MACHINES.filter(function (m) { return s.box[m] != null; }); };
      var inRow = D.gives ? sum(D.stood.map(function (m) { return run.states[D.gives - 1].box[m]; })) : 0;
      var why = [];
      if (D.scraps) why.push('The coin box was made inside the ' + D.lost + ', so it went to the scrap dealer too' + (run.lost ? ', with ' + many(run.lost, 'coin', 'coins') + ' in it.' : '. It was empty by then.'));
      if (D.forgets) why.push(goneNow ? 'After line ' + D.forgets + ' only the list of `' + D.gave + '` led to the ' + D.lost + ', so the ' + D.lost + ' went with that row, and its box with it.' : 'The name `' + D.lost + '` went, but a list still leads to the machine, so its row still counts it and asks it.');
      if (D.gives && !(D.forgets && goneNow)) why.push('Line ' + D.gives + ' took away the row and its list. ' + (D.stood.length > 1 ? 'Its machines were' : 'The ' + D.stood[0] + ' was') + ' only handed to it, and ' + (D.stood.length > 1 ? 'are' : 'is') + ' still there.');
      if (!why.length) why.push('A coin box goes where its machine goes.');
      return {
        spec: { start: w.start, lines: w.lines.map(inPython) },
        stem: [
          P('Two shops have a row for coin machines: `row` at the mama shop and `other` at the other shop. The table shows where a rocket ride, a claw machine and a massage chair stand when the week starts. Nobody has collected yet.'),
          TABLE(['machine', 'stands in', 'coins in its box'], w.start.map(function (x) { return ['`' + x[0] + '`', '`' + x[1] + '`', String(x[2])]; })),
          P('Then these lines run. ' + w.story.join(' ')),
          program(w.lines), theClass('Machine'), theClass('Row')
        ],
        parts: [
          part('What lines ' + prints[0] + ' and ' + prints[1] + ' print', [[says(0)], [says(1)]]),
          part('Where each machine is at the end. "Gone" means that no name and no list leads to it any more', [MACHINES.map(place)]),
          part('The coin boxes at the end, and their coins', [
            [num('coin boxes that are not gone', alive.length, [
              goneNow ? [3, 'Every machine has one box inside it. Is every machine still there?'] : null,
              D.gives ? [ends('row takes').length, 'Line ' + D.gives + ' removes a row. Did the row make the machines that stood in it?'] : null,
              D.forgets ? [2, 'Line ' + D.forgets + ' removes a name. Does a list still hold the machine?'] : null,
              [alive.length + (D.gives ? 1 : 2), 'A row makes no coin box. Which class makes one in its constructor?'],
              [alive.filter(function (m) { return places(end, m).indexOf('in the list') === 0; }).length, 'That counts the machines in the lists. Does a machine in no list still have its box?']
            ])],
            [num('coins in these boxes', left, [
              [left + run.lost, 'That counts the coins of every box. Is every box still there?'],
              [sum(ends('not emptied').map(function (m) { return slip['not emptied'].states[w.lines.length].box[m]; })), 'Two lines have collected. What did they leave in the boxes that they asked?'],
              D.gives ? [sum(ends('row takes').map(function (m) { return slip['row takes'].states[w.lines.length].box[m]; })), 'Line ' + D.gives + ' removes a row. Does the coin box of each machine still sit in its machine?'] : null,
              D.coin ? [sum(ends('no late coin').map(function (m) { return slip['no late coin'].states[w.lines.length].box[m]; })), 'One coin goes in on the way, at line ' + D.coin + '. Whose box does it drop into?'] : null
            ]), num('coins that went with a machine, never collected', run.lost, [
              run.lost ? [0, 'Is there a machine that nothing leads to at the end? What was in its box?'] : null,
              goneNow ? [hadAtStart, 'That was in its box at the start. What happened to that box before the machine went?'] : null,
              D.gives ? [inRow, 'Line ' + D.gives + ' removes the row and not its machines. Can the program still ask them?'] : null,
              [left, 'Those coins are still in a box that the program can ask.'],
              goneNow ? null : [Math.max.apply(null, w.start.map(function (x) { return x[2]; })), 'Is any machine gone at the end?']
            ])]
          ], { show: [statesOf(MACHINES, run)], why: why.join(' ') })
        ]
      };
    }
  });


  // Q3. Who stands where: one machine in both rows, two machines in both rows, one machine twice in one row, or no machine
  // counted twice, at times because a line takes it off again. In a third of them the owners collect before they read the
  // meters, and a meter does not go back.
  var METERS = {
    py: ['    def meters(self):', '        total = 0', '        for m in self.__machines:', '            total += m.get_coins()', '        return total'],
    jv: ['    public int meters() {', '        int total = 0;', '        for (Machine m : machines) {', '            total += m.getCoins();', '        }', '        return total;', '    }']
  };
  function twoRows(r, plan) { // the lines that fill the two rows
    var m = r.shuffle(MACHINES), x = r.pick(['row', 'other']), y = x === 'row' ? 'other' : 'row', adds, off = [];
    if (plan === 'one') adds = r.pick([[[x, 0], [y, 0], [x, 1], [y, 2]], [[x, 0], [y, 0], [x, 1], [x, 2]], [[x, 0], [y, 0], [x, 1], [y, 2]]]);
    else if (plan === 'two') adds = [[x, 0], [y, 0], [x, 1], [y, 1], [x, 2]];
    else if (plan === 'none') adds = [[x, 0], [y, 1], [x, 2]];
    else if (plan === 'twice') adds = r.pick([[[x, 0], [x, 0], [x, 1], [y, 2]], [[x, 0], [x, 0], [y, 1], [y, 2]]]);
    else if (plan === 'taken off') { adds = [[x, 0], [y, 0], [x, 1], [y, 2]]; off = [[r.pick([x, y]), 0]]; }
    else if (plan === 'one of two') { adds = [[x, 0], [x, 0], [x, 1], [y, 2]]; off = [[x, 0]]; }
    else { adds = [[x, 0], [y, 0], [x, 1], [y, 1], [x, 2]]; off = [[r.pick([x, y]), 0]]; }   // 'two, one off'
    adds = r.shuffle(adds);
    if (r.bool(0.6)) adds = adds.filter(function (a) { return a[0] === 'row'; }).concat(adds.filter(function (a) { return a[0] === 'other'; }));
    return adds.map(function (a) { return ['add', a[0], m[a[1]]]; }).concat(off.map(function (a) { return ['remove', a[0], m[a[1]]]; }));
  }
  kind('B3.2.4', {
    id: 'shared', q: 3, land: 2, form: 'Predict', tag: 'the scale', keeps: 'three machines and two owners who add up',
    list: mix({ one: 25, two: 7, twice: 10, none: 5, 'taken off': 5, 'one of two': 4, 'two, one off': 4 }),
    make: function (r, plan) {
      var coins = r.sample([1, 2, 3, 4, 5, 6, 7, 8, 9], 3), start = MACHINES.map(function (m, i) { return [m, null, coins[i]]; }), fills = twoRows(r, plan), k = fills.length;
      var early = r.bool(0.35), first = r.bool(0.35) ? 'other' : 'row', second = first === 'row' ? 'other' : 'row';
      var size = ['print', [['row', 'size'], ['other', 'size']]], meters = ['print', [['row', 'meters'], ['other', 'meters']]], collects = ['print', [[first, 'collect'], [second, 'collect']]];
      var lines = fills.concat(early ? [size, collects, meters] : [size, meters, collects]), at = { size: k + 1, meters: early ? k + 3 : k + 2, collects: early ? k + 2 : k + 3 };
      var run = follow(start, lines), slip = {}, full = run.states[k], count = function (x, m) { return full[x].filter(function (y) { return y === m; }).length; };
      ['one place', 'no twice', 'every place', 'stays listed', 'not emptied'].forEach(function (how) { slip[how] = follow(start, lines, how); });
      var out = { size: run.out[0], meters: run.out[early ? 2 : 1], collects: run.out[early ? 1 : 2] }, off = lines.filter(function (l) { return l[0] === 'remove'; })[0];
      var of = function (how, what, say) { return [texts(slip[how].out[what === 'size' ? 0 : (what === 'meters') === early ? 2 : 1]), say]; };
      var stands = MACHINES.map(function (m) { return count('row', m) + count('other', m); }), all = sum(coins), claimed = sum(out.meters), much = claimed - all;
      var again = MACHINES.filter(function (m, i) { return stands[i] > 1; }), twice = again.filter(function (m) { return count('row', m) > 1 || count('other', m) > 1; })[0];
      var lists = function (what) { return [
        of('one place', what, 'Does `add` take a machine off the other row? Read its one line.'),
        of('no twice', what, 'How many times do the lines above hand the same machine to one row? Does `add` test for that?'),
        off ? of('every place', what, 'Line ' + k + ' takes one item off one list. How many times did that list hold the machine before it?') : null,
        off ? of('stays listed', what, 'Line ' + k + ' changes one of the lists. Which one?') : null
      ]; };
      var collected = [], boxes = {};
      start.forEach(function (x) { boxes[x[0]] = x[2]; });
      [first, second].forEach(function (x) { full[x].forEach(function (m) { collected.push(['`' + x + '`', 'the ' + m, String(boxes[m])]); boxes[m] = 0; }); });
      var counted = again.length ? (twice ? 'The ' + twice + ' stands twice in `' + (count('row', twice) > 1 ? 'row' : 'other') + '`' : 'The ' + and(again) + (again.length > 1 ? ' stand' : ' stands') + ' in both rows') + ', so the meters count ' + (again.length > 1 ? 'their coins twice. Each has' : 'its coins twice. It has') + ' only one box, and that box is empty when it is asked again.'
        : 'Each machine stands in one row only, and only once, so every coin is counted once.';
      return {
        spec: { method: METERS.py, start: start, lines: lines.map(inPython), ask: at },
        stem: [
          P('Two owners each fill a row of machines. Each owner wants to know how many coins the machines of the row have taken, so `Row` gets a new method.'),
          BOTH(METERS.py, METERS.jv, 'New in `Row`'),
          P('Three machines have taken coins, and nobody has collected yet. `row` and `other` are still empty.'),
          TABLE(['machine', 'coins taken'], start.map(function (x) { return ['`' + x[0] + '`', String(x[2])]; })),
          P('Then these lines run.'),
          program(lines), theClass('Row'), theClass('Machine')
        ],
        parts: [
          part('The sizes and the meters', [
            [seq('line ' + at.size + ' prints', texts(out.size), lists('size').concat([[texts([full.row.length + full.other.length, full.row.length + full.other.length]), 'Each row counts the items of its own list.'], [texts(out.size).reverse(), 'Which row does this line ask first?']]))],
            [seq('line ' + at.meters + ' prints', texts(out.meters), lists('meters').concat([early ? [['0', '0'], 'Line ' + at.collects + ' has emptied the boxes. Does `collect()` change a meter?'] : null, [texts(out.size), 'Those are the sizes. Which method of each machine does `meters()` ask?'], [texts(out.meters).reverse(), 'Which row does this line ask first?']]))]
          ]),
          part('The owners add the two numbers of line ' + at.meters + ', and call the sum the coins of all three machines', [[
            num('coins that the three machines have taken', all, [[claimed, 'Is a machine counted more than once in that sum? The table gives the coins of each machine.'], [all - Math.min.apply(null, coins), 'Add the coins of all three machines in the table.']]),
            num('the sum of the owners is too high by', much, [
              much ? [0, 'Does a machine stand in the lists more than once?'] : [Math.max.apply(null, coins), 'Does any machine stand in the lists more than once when line ' + at.meters + ' runs?'],
              much ? [2 * much, 'Count such a machine once for the true number. What is left over in the sum of the owners?'] : null,
              [claimed, 'That is the sum itself. By how much is it higher than the coins of the three machines?'], [all, 'That is the true number. By how much is the sum of the owners higher?']
            ])
          ]]),
          part('The two rows collect', [
            [seq('line ' + at.collects + ' prints', texts(out.collects), [
              of('not emptied', 'collects', 'Is a box asked more than once here? What does `collect()` leave in it the first time?'),
              [texts(out.collects).reverse(), 'Which row does this line ask first?'],
              off ? of('every place', 'collects', 'Line ' + k + ' takes one item off one list. How many times did that list hold the machine before it?') : null,
              off ? of('stays listed', 'collects', 'Line ' + k + ' changes one of the lists. Which one?') : null,
              again.length && !twice ? [texts([out.collects[0] - sum(again.map(function (m) { return coins[MACHINES.indexOf(m)]; })), out.collects[1] + sum(again.map(function (m) { return coins[MACHINES.indexOf(m)]; }))]), 'The values of a print are worked out from left to right. Which row asks first?'] : null,
              of('one place', 'collects', 'Does `add` take a machine off the other row? Read its one line.')
            ])]
          ], { show: [
            TABLE(['machine', 'coins', 'times in `row`', 'times in `other`'], MACHINES.map(function (m, i) { return [m, String(coins[i]), String(count('row', m)), String(count('other', m))]; }), 'After line ' + k),
            TABLE(['row', 'asks', 'and gets'], collected, 'Line ' + at.collects + ', box by box')
          ], why: counted })
        ]
      };
    }
  });


  // Q4. Four getters: two give the list of the row itself (one of them through a second name), and two give a new list. Both kinds
  // of list hold the same machines: a change of the list tells them apart, and a coin does not.
  var HEAD_J = '    public ArrayList<Machine> getMachines() {';
  var GETTERS = {
    own: { py: CODE('q4').lines, jv: [HEAD_J, '        return machines;', '    }'] },
    named: { py: ['    def get_machines(self):', '        copy = self.__machines', '        return copy'], jv: [HEAD_J, '        ArrayList<Machine> copy = machines;', '        return copy;', '    }'] },
    made: { py: ['    def get_machines(self):', '        return list(self.__machines)'], jv: [HEAD_J, '        return new ArrayList<>(machines);', '    }'] },
    loop: { py: ['    def get_machines(self):', '        copy = []', '        for m in self.__machines:', '            copy.append(m)', '        return copy'],
      jv: [HEAD_J, '        ArrayList<Machine> copy = new ArrayList<>();', '        for (Machine m : machines) {', '            copy.add(m);', '        }', '        return copy;', '    }'] }
  };
  // The gecko's steps with its list: ['coin', place], ['clear'], ['remove', machine] or ['add', machine]. gives: what the getter
  // gives back. how: a slip ("other machines": a new list is taken to hold copies of the machines)
  function gecko(start, steps, gives, how) {
    var row = ['rocket', 'claw'], mine = gives === 'own' ? row : row.slice(), box = {}, states, got = 0;
    start.forEach(function (x) { box[x[0]] = x[1]; });
    var note = function () { return [row.slice(), mine.slice(), { rocket: box.rocket, claw: box.claw, chair: box.chair }]; };
    states = [note()];
    steps.forEach(function (s) {
      if (s[0] === 'coin') { if (!(how === 'other machines' && gives === 'new') && how !== 'no coin') box[mine[s[1]]] += 1; }
      else if (how !== 'no change') {
        if (s[0] === 'clear') mine.length = 0;
        else if (s[0] === 'add') mine.push(s[1]);
        else mine.splice(mine.indexOf(s[1]), 1);
      }
      states.push(note());
    });
    row.forEach(function (m) { got += box[m]; });
    return { size: [row.length, mine.length], got: got, states: states, all: box };
  }
  var STEPS = [['coin', 'clear'], ['coin', 'clear'], ['coin', 'remove'], ['coin', 'remove'], ['remove', 'coin'], ['coin', 'add'], ['add', 'coin'], ['remove', 'add'], ['coin', 'coin'], ['coin', 'coin']];
  kind('B3.2.4', {
    id: 'handed', q: 4, land: 2, form: 'Sabo', tag: 'the risk', bug: true, keeps: 'the same lines of the gecko, with two getters',
    list: mix({ 'own new': 22, 'new own': 22, 'own own': 8, 'new new': 8 }),
    make: function (r, plan) {
      var coins = r.sample([1, 2, 3, 4, 5, 6], 3), start = MACHINES.map(function (m, i) { return [m, coins[i]]; }), kinds = plan.split(' '), length = 2;
      var A = kinds[0] === 'own' ? r.pick(['own', 'named']) : r.pick(['made', 'loop']), B = kinds[1] === 'own' ? r.pick(['own', 'named']) : r.pick(['made', 'loop']);
      if (kinds[0] === kinds[1]) { A = r.bool() ? (kinds[0] === 'own' ? 'own' : 'made') : (kinds[0] === 'own' ? 'named' : 'loop'); B = { own: 'named', named: 'own', made: 'loop', loop: 'made' }[A]; }
      var steps = r.pick(STEPS).map(function (what) {
        if (what === 'coin') return ['coin', r.int(0, length - 1)];
        if (what === 'clear') { length = 0; return ['clear']; }
        if (what === 'add') { length += 1; return ['add', 'chair']; }
        length -= 1; return ['remove', r.pick(['rocket', 'claw'])];
      });
      var py = ['mine = row.get_machines()'], jv = ['ArrayList<Machine> mine = row.getMachines();'];
      steps.forEach(function (s) {
        py.push(s[0] === 'coin' ? 'mine[' + s[1] + '].insert_coin()' : s[0] === 'clear' ? 'mine.clear()' : s[0] === 'add' ? 'mine.append(chair)' : 'mine.remove(' + s[1] + ')');
        jv.push(s[0] === 'coin' ? 'mine.get(' + s[1] + ').insertCoin();' : s[0] === 'clear' ? 'mine.clear();' : s[0] === 'add' ? 'mine.add(chair);' : 'mine.remove(' + s[1] + ');');
      });
      py.push('print(row.size(), len(mine))', 'print(row.collect())');
      jv.push('System.out.println(row.size() + " " + mine.size());', 'System.out.println(row.collect());');
      var coinLines = steps.map(function (s, i) { return s[0] === 'coin' ? i + 2 : 0; }).filter(Boolean), listLines = steps.map(function (s, i) { return s[0] === 'coin' ? 0 : i + 2; }).filter(Boolean);
      var two = py.length - 1, one = two + 1, lineWord = function (a) { return (a.length > 1 ? 'Lines ' : 'Line ') + and(texts(a)); };
      var itself = kinds[0] === 'own' ? (kinds[1] === 'own' ? 'both' : 'getter A') : kinds[1] === 'own' ? 'getter B' : 'neither';
      var run = function (gives) { // what the two print lines give with one getter
        var right = gecko(start, steps, gives), other = gecko(start, steps, gives === 'own' ? 'new' : 'own'), ask = function (how) { return gecko(start, steps, gives, how); };
        var which = 'What does this getter give back: the list that the attribute holds, or one that it has just made?';
        return [
          [seq('line ' + two + ' prints', texts(right.size), [
            [texts(other.size), which],
            listLines.length ? [texts(ask('no change').size), lineWord(listLines) + (listLines.length > 1 ? ' change' : ' changes') + ' the list `mine`. Which lists are changed by that?'] : [['2', '3'], 'Does a coin change the length of a list?'],
            [texts(right.size).reverse(), 'Which of the two lengths does this line print first?'],
            [[String(right.size[1]), String(right.size[1])], which]
          ])],
          [num('line ' + one + ' prints', right.got, [
            listLines.length ? [other.got, 'Which machines stand in the list of the row when this line runs?'] : null,
            coinLines.length ? [ask('other machines').got, lineWord(coinLines) + (coinLines.length > 1 ? ' drop coins' : ' drops a coin') + ' into a machine. Is the machine in `mine` another one than the machine in the row?'] : null,
            coinLines.length ? [ask('no coin').got, lineWord(coinLines) + (coinLines.length > 1 ? ' drop coins' : ' drops a coin') + ' into a machine. Whose box does it reach?'] : null,
            [ask('no change').got, 'Which machines stand in the list of the row when this line runs?'], [sum(MACHINES.map(function (m) { return right.all[m]; })), 'Only the machines in the list of the row are asked.'], [2 * right.got - ask('no coin').got, 'The row and `mine` lead to the same machine. How many boxes does that machine have?']
          ])]
        ];
      };
      var states = function (gives, cap) {
        return TABLE(['after line', '`row` holds', '`mine` holds', 'rocket', 'claw', 'chair'], gecko(start, steps, gives).states.map(function (s, i) {
          return [String(i + 1), s[0].join(', ') || 'nothing', s[1].join(', ') || 'nothing', String(s[2].rocket), String(s[2].claw), String(s[2].chair)];
        }), cap);
      };
      var why = itself === 'both' ? 'Both getters give back the one list that the row has, so a change of `mine` is a change of the row.' + (A === 'named' || B === 'named' ? ' `copy` is only a second name for it.' : '')
        : itself === 'neither' ? 'Both getters give back a new list, so the row keeps its own. Both lists hold the same machines, so a coin reaches the box of the machine in the row.'
          : 'Getter ' + itself.slice(-1) + ' gives back the one list that the row has' + ((itself === 'getter A' ? A : B) === 'named' ? ', under a second name' : '') + '. The other getter gives back a new list, and that list holds the same machines: a coin reaches them, and a change of the list does not reach the row.';
      return {
        spec: { start: start, getters: [GETTERS[A].py, GETTERS[B].py], lines: py },
        stem: [
          P('Two classmates each write a getter for the class `Row`.' + (A === 'made' || B === 'made' ? ' `list(...)` in Python and `new ArrayList<>(...)` in Java make a new list and put the same items into it.' : '')),
          BOTH(GETTERS[A].py, GETTERS[A].jv, 'Getter A'), BOTH(GETTERS[B].py, GETTERS[B].jv, 'Getter B'),
          P('The rocket and the claw stand in `row`, in this order. The chair stands in no row. Nobody has collected yet.'),
          TABLE(['machine', 'coins in its box'], start.map(function (x) { return ['`' + x[0] + '`', String(x[1])]; })),
          P('The gecko writes these lines. They run once with getter A. Then everything is set up again as in the table, and they run with getter B.'),
          BOTH(py, jv), theClass('Row')
        ],
        parts: [
          part('What the getters give back', [[
            pick('the list of the row itself is given back by', ['getter A', 'getter B', 'both', 'neither'], itself, ['getter A', 'getter B', 'both', 'neither'].map(function (o) {
              return [o, o === 'neither' ? 'Which line of each getter makes a new list? Look for one.' : o === 'both' ? 'Does one of the getters make a new list? Look for the line that does.' : itself === 'both' || itself === 'neither' ? 'Compare the other getter with this one: where does its list come from?' : 'Read the lines of g' + o.slice(1) + '. Is there one that makes a new list?'];
            }))
          ]]),
          part('The lines of the gecko with getter A', run(kinds[0])),
          part('The lines of the gecko with getter B', run(kinds[1]), { show: [states(kinds[0], 'With getter A: the two lists, and the coins in each box'), states(kinds[1], 'With getter B')], why: why })
        ]
      };
    }
  });


  // Q5. Some days with two loose boxes, red and blue. 'one': one machine whose box is changed, and changed back. 'two': two machines
  // and boxes that go to one of them or to both. 'collect': on two evenings the claw is asked for its coins. A box that is taken
  // out keeps its coins, the meter counts every coin, and the box that a machine was made with has no name of its own.
  function someDays(r, plan) { // [{ set: [machine, box] or null, coins: { rocket, claw }, collect: true }, ...]
    var n = plan === 'one' ? r.int(4, 5) : 4, days = [], i, boxes = r.shuffle(['red', 'blue']), at;
    for (i = 0; i < n; i += 1) days.push({ set: null, coins: { rocket: plan === 'two' ? r.int(1, 5) : 0, claw: r.int(1, 6) } });
    if (plan === 'two') {
      at = r.pick([[0, 1, 2], [0, 1, 3], [1, 2, 3], [0, 2, 3]]);
      var moves = r.pick([[['rocket', 0], ['claw', 1], ['claw', 0]], [['rocket', 0], ['claw', 0], ['rocket', 1]], [['claw', 0], ['rocket', 0], ['claw', 1]], [['claw', 0], ['rocket', 1], ['rocket', 0]], [['rocket', 0], ['claw', 0], ['claw', 1]]]);
      at.forEach(function (d, j) { days[d].set = [moves[j][0], boxes[moves[j][1]]]; });
    } else {
      at = r.pick(n === 5 ? [[0, 1, 3], [1, 2, 3], [0, 2, 3], [1, 2, 4], [0, 2, 4], [0, 1, 4]] : [[0, 1, 2], [1, 2, 3], [0, 1, 3], [0, 2, 3]]);
      at.forEach(function (d, j) { days[d].set = ['claw', boxes[j % 2]]; });
      if (plan === 'collect') r.sample([0, 1, 2], 1).concat(3).forEach(function (d) { days[d].collect = true; });
    }
    return days;
  }
  // how: a slip ("coins move": the coins go over into the new box. "taken out": a box that one machine gets leaves the other one)
  function daysRun(days, how) {
    var box = { red: 0, blue: 0, 'first rocket': 0, 'first claw': 0 }, inside = { rocket: 'first rocket', claw: 'first claw' }, meter = { rocket: 0, claw: 0 }, got = [], states = [], lost = 0, now;
    days.forEach(function (d) {
      if (d.set) {
        now = inside[d.set[0]];
        if (how === 'coins move' && now !== d.set[1]) { box[d.set[1]] += box[now]; box[now] = 0; }
        if (how === 'taken out') ['rocket', 'claw'].forEach(function (m) { if (m !== d.set[0] && inside[m] === d.set[1]) inside[m] = 'first ' + m; });
        if (how === 'emptied') box[now] = 0;
        inside[d.set[0]] = d.set[1];
      }
      ['rocket', 'claw'].forEach(function (m) { box[inside[m]] += d.coins[m]; meter[m] += d.coins[m]; });
      if (d.collect) { got.push(box[inside.claw]); if (how === 'every box') got[got.length - 1] = box.red + box.blue; box[inside.claw] = 0; }
      states.push({ red: box.red, blue: box.blue, rocket: box['first rocket'], claw: box['first claw'], meter: meter.claw, rmeter: meter.rocket, inside: { rocket: inside.rocket, claw: inside.claw } });
    });
    ['rocket', 'claw'].forEach(function (m) { if (inside[m] !== 'first ' + m) lost += box['first ' + m]; });
    return { box: box, inside: inside, meter: meter, got: got, states: states, lost: lost };
  }
  kind('B3.2.4', {
    id: 'swap', q: 5, land: 2, form: 'Like that also can?', tag: 'who decides', keeps: 'the setter of question 5, and what a box does',
    list: mix({ one: 24, two: 18, collect: 18 }),
    make: function (r, plan) {
      var days, run, tries = 0, wantLost = r.bool(0.5), both = plan === 'two';
      do { days = someDays(r, plan); run = daysRun(days); tries += 1; } while (((run.lost > 0) !== wantLost || run.box.red === run.box.blue) && tries < 300);
      var slip = function (how) { return daysRun(days, how); }, n = days.length, sets = days.map(function (d) { return d.set; }), says = function (s) { return s ? '`' + s[0] + '.set_box(' + s[1] + ')`' : 'nothing'; };
      var mine = function (b) { // the days on which coins drop into this box
        return days.filter(function (d, i) { var s = run.states[i].inside; return s.rocket === b && both || s.claw === b; }).length;
      };
      var inBox = function (b) {
        var not = b === 'red' ? 'blue' : 'red', last = 0, all = 0, i, inside, emptied = 'Which evening empties this box, and what drops into it after that?';
        for (i = 0; i < n; i += 1) { inside = run.states[i].inside; if (inside.claw === b || (both && inside.rocket === b)) last = days[i].coins.claw; all += (inside.claw === b ? days[i].coins.claw : 0) + (both && inside.rocket === b ? days[i].coins.rocket : 0); }
        return num('coins in `' + b + '`', run.box[b], [
          [slip('coins move').box[b], 'What does `set_box` do with the coins of the box that it takes out? Read its one line.'],
          [slip('emptied').box[b], 'A box that is taken out is not emptied: no line calls its `empty()`. What does it hold when it comes back?'],
          both ? [slip('taken out').box[b], 'Does a machine lose its box when another machine is handed the same one?'] : null,
          all !== run.box[b] ? [all, emptied] : null, mine(b) > 1 || all !== run.box[b] ? [last, all !== run.box[b] ? emptied : 'On which days does the coin slot lead to this box?'] : null,
          [run.box[not], 'That is the other box. On which days does the coin slot lead to this one?'],
          [run.meter.claw, 'That is every coin of the claw. Into which box did the coins of each day drop?']
        ]);
      };
      var parts = [], why, heads, rows;
      var meterOf = num('`claw.get_coins()` gives', run.meter.claw, [
        [run.box[run.inside.claw], 'That is what the box holds. `get_coins()` reads the meter of the machine.'],
        [run.box.red + run.box.blue, 'The meter does not read a box. Which method of `Machine` moves it, and when?'],
        both ? [run.meter.claw + run.meter.rocket, 'Each machine has a meter of its own.'] : [run.meter.claw - run.lost, 'Did the claw count the coins of every day?'],
        [0, 'Does any line set the meter back?']
      ]);
      var ofTwo = 'Each machine had a box of its own at the start. Which of the two boxes are still in a machine?';
      var lostOf = num(both ? 'coins in such boxes, all together' : 'coins in such a box', run.lost, [
        both ? [run.box['first claw'], ofTwo] : null, both ? [run.box['first rocket'], ofTwo] : null,
        run.lost ? [0, both ? 'Which boxes were in the machines before the first `set_box`, and do they have names?' : 'Which box was in the machine before the first `set_box`, and does it have a name?'] : [days[0].coins.claw, 'Into which box did the coins of day 1 drop, and does it have a name?'],
        [run.box.red, 'The name `red` still leads to that box.'], [run.box.blue, 'The name `blue` still leads to that box.'], [run.lost + run.box[run.inside.claw], 'The box that is in the machine now can still be asked.']
      ]);
      if (plan === 'collect') {
        var evenings = days.map(function (d, i) { return d.collect ? i + 1 : 0; }).filter(Boolean);
        parts.push(part('The two evenings with a collection', [
          [num('the evening of day ' + evenings[0] + ' gives', run.got[0], [
            [sum(days.slice(0, evenings[0]).map(function (d) { return d.coins.claw; })), 'That is every coin so far. Which box does `collect()` ask?'], [days[evenings[0] - 1].coins.claw, 'Those are the coins of that day. Were there coins in this box before it?'],
            [run.states[evenings[0] - 1].inside.claw === 'red' ? run.states[evenings[0] - 1].blue : run.states[evenings[0] - 1].red, 'That is a box that lies outside. Which box is in the claw on that evening?'], [slip('coins move').got[0], 'Do the coins of the old box go over into the new one? Read the one line of `set_box`.']
          ]), num('the evening of day ' + evenings[1] + ' gives', run.got[1], [
            [sum(days.slice(evenings[0]).map(function (d) { return d.coins.claw; })), 'Were all of those coins dropped into the box that is in the claw on that evening?'], [days[evenings[1] - 1].coins.claw, 'Those are the coins of that day. Were there coins in this box before it?'],
            [run.got[0] + run.got[1], 'The coins of the first collection have gone already.'], [slip('coins move').got[1], 'Do the coins of the old box go over into the new one? Read the one line of `set_box`.']
          ])]
        ]), part('The two loose boxes and the meter after the last evening', [[inBox('red')], [inBox('blue')], [meterOf]]));
      } else {
        parts.push(part('The two loose boxes at the end of day ' + n, [[inBox('red')], [inBox('blue')]]));
        parts.push(part('The meter of the claw, and the coins in ' + (both ? 'the boxes' : 'a box') + ' that no name and no machine leads to any more', [[meterOf], [lostOf]]));
      }
      heads = both ? ['after day', 'in the rocket', 'in the claw', '`red`', '`blue`', 'meter of the claw'] : ['after day', 'in the claw', '`red`', '`blue`', 'its first box', 'meter'];
      rows = run.states.map(function (s, i) {
        var name = function (b) { return b.indexOf('first') === 0 ? 'its first box' : b; };
        return both ? [String(i + 1), name(s.inside.rocket), name(s.inside.claw), String(s.red), String(s.blue), String(s.meter)] : [String(i + 1), name(s.inside.claw), String(s.red), String(s.blue), String(s.claw), String(s.meter)];
      });
      why = both ? 'A box that is handed to a second machine stays in the first one as well, until that one gets another box. ' : 'A box that is taken out keeps its coins, and takes more when it comes back. ';
      why += plan === 'collect' ? '`collect()` empties the box that is in the claw, and no other.' : run.lost ? 'The box that ' + (both ? 'a machine' : 'the claw') + ' was made with has no name outside, so nothing leads to it once it is taken out.' : 'The meter counts every coin, whatever box it drops into.';
      parts[parts.length - 1].show = [TABLE(heads, rows, 'The coins in each box' + (days.some(function (d) { return d.collect; }) ? ', after the collection of that evening' : ''))];
      parts[parts.length - 1].why = why;
      var cols = both ? ['day', 'in the morning', 'coins in the rocket', 'coins in the claw'] : plan === 'collect' ? ['day', 'in the morning', 'coins in the claw', 'in the evening'] : ['day', 'in the morning', 'coins in the claw'];
      return {
        spec: { days: days.map(function (d) { return [d.set ? d.set[0] + '.set_box(' + d.set[1] + ')' : '', d.coins.rocket, d.coins.claw, d.collect ? 'claw.collect()' : '']; }), setter: CODE('q5').lines, two: both },
        stem: [
          P('`Machine` has the setter of question 5, so a coin box can be changed. Two new boxes are made outside the machines: `red` and `blue`.'),
          BOTH(['red = CoinBox()', 'blue = CoinBox()'], ['CoinBox red = new CoinBox();', 'CoinBox blue = new CoinBox();']),
          P((both ? 'The rocket and the claw are new, and each has the box that it made itself.' : 'The claw is new, and has the box that it made itself.') + ' On each day the statement runs in the morning. Then the coins go in.' + (plan === 'collect' ? ' On two evenings the claw is asked for its coins.' : '')),
          TABLE(cols, days.map(function (d, i) { return [String(i + 1), says(d.set)].concat(both ? [String(d.coins.rocket), String(d.coins.claw)] : [String(d.coins.claw)], plan === 'collect' ? [d.collect ? '`claw.collect()`' : 'nothing'] : []); }), 'In Java: `' + sets.filter(Boolean)[0].join('.setBox(') + ');` and so on', true),
          BOTH(CODE('q5').lines, ['    public void setBox(CoinBox box) {', '        this.box = box;', '    }'], 'The setter, new in `Machine`'), theClass('CoinBox'), theClass('Machine')
        ],
        parts: parts
      };
    }
  });


  // Q8. Two kolams: a lamp stands on one of them, on both or on none. 'once': every lamp is lit once. 'dark': one lamp is never lit,
  // and the numbers placed say where it is. 'twice': one lamp is lit a second time, and nothing moves.
  kind('B3.2.4', {
    id: 'lamps', q: 8, land: 3, form: 'Gostan', tag: 'from the answers back to the lamps', keeps: 'lamps that are handed to a kolam, and a log',
    list: mix({ once: 20, dark: 22, twice: 18 }),
    make: function (r, plan) {
      var n = plan === 'once' ? r.int(3, 5) : r.int(4, 6), names = ['a', 'b', 'c', 'd', 'e', 'f'].slice(0, n), most = n > 4 ? 4 : 3, WAYS = ['door', 'lobby', 'both', 'none'], on, door, lobby, tries = 0;
      var stands = function (x, k) { return on[x] === k || on[x] === 'both'; };
      do {
        on = {};
        names.forEach(function (x) { on[x] = r.pick(WAYS); });
        door = names.filter(function (x) { return stands(x, 'door'); }); lobby = names.filter(function (x) { return stands(x, 'lobby'); });
        tries += 1;
      } while ((door.length < 2 || door.length > most || !lobby.length || lobby.length > most || door.length === n || lobby.length === n || K.sameList(door, lobby) || names.every(function (x) { return on[x] === 'door' || on[x] === 'lobby'; })) && tries < 300);
      var steps = r.shuffle(names), dark = null, again = null, gives = [], lit = {}, count;
      if (plan === 'dark') dark = steps.pop();
      if (plan === 'twice') { if (r.bool(0.6)) dark = steps.pop(); again = steps[r.int(0, steps.length - 2)]; steps.splice(r.int(steps.indexOf(again) + 2, steps.length), 0, again); }
      count = function (k) { return names.filter(function (x) { return lit[x] && stands(x, k); }).length; };
      steps.forEach(function (x) { lit[x] = true; gives.push([count('door'), count('lobby')]); });
      var burning = names.filter(function (x) { return lit[x]; }).length, first = function (x) { return steps.indexOf(x) + 1; };
      var seen = function (k) { return names.filter(function (x) { return lit[x] && stands(x, k); }); };
      var NUMBER = ['no', 'one', 'two', 'three', 'four', 'five'];
      var places = function (k, right, other) { // the lamps on one kolam
        var found = seen(k), none = names.filter(function (x) { return right.indexOf(x) < 0; }), t = [];
        if (dark && right.indexOf(dark) >= 0) {
          t.push([found, 'You have ' + many(found.length, 'lamp', 'lamps') + '. How many were placed on `' + k + '`, and which lamp does no step light?']);
          none.forEach(function (x) { t.push([found.concat(x).sort(), 'Step ' + first(x) + ' lights `' + x + '`. Did the number of `' + k + '` move at that step?']); });
        } else if (dark) t.push([right.concat(dark).sort(), 'No step lights `' + dark + '`. How many lamps were placed on `' + k + '`?']);
        if (again && right.indexOf(again) >= 0) t.push([right.filter(function (x) { return x !== again; }), 'One lamp is lit at two steps. Which of the two steps shows whether it stands here?']);
        t.push([other, 'That fits the other kolam. Which column of the log is asked for here?']);
        t.push([names.filter(function (x) { return stands(x, 'door') || stands(x, 'lobby'); }), 'That counts the lamps of both kolams. Read one column at a time.']);
        none.forEach(function (x) { if (x !== dark) t.push([right.concat(x).sort(), 'Step ' + first(x) + ' lights `' + x + '`. Did the number of `' + k + '` move at that step?']); });
        if (right.length > 1) right.forEach(function (x) { if (x !== dark) t.push([right.filter(function (y) { return y !== x; }), 'One lamp is missing: ' + NUMBER[right.length] + ' were placed on `' + k + '`. At which steps does its number go up?']); });
        var f = seq('on `' + k + '`', right, t.filter(function (x) { return !K.sameList(x[0], right); }));
        f.set = true;
        return f;
      };
      var rows = names.map(function (x) {
        var i = first(x) - 1, before = i > 0 ? gives[i - 1] : [0, 0], up = i < 0 ? [] : ['door', 'lobby'].filter(function (k, j) { return gives[i][j] > before[j]; });
        var says = i < 0 ? 'no step lights it: count the lamps that were placed' : 'step ' + (i + 1) + ': ' + (up.length === 2 ? 'both numbers go up' : up.length ? 'only `' + up[0] + '` goes up' : 'no number moves');
        return ['`' + x + '`', says, stands(x, 'door') ? 'yes' : 'no', stands(x, 'lobby') ? 'yes' : 'no'];
      });
      return {
        spec: { lamps: names, placed: [door.length, lobby.length], steps: steps, gives: gives },
        stem: [
          P('Two kolams are drawn in one block for Deepavali, with oil lamps on them: `door` at the door of a flat, and `lobby` at the lift lobby. A kolam is handed its lamps by `place(lamp)`, and `lit()` counts those that burn.'),
          P('Flour has smudged the lines that placed the lamps `a` to `' + names[n - 1] + '`. ' + NUMBER[door.length].charAt(0).toUpperCase() + NUMBER[door.length].slice(1) + ' of them were placed on `door`, and ' + NUMBER[lobby.length] + ' on `lobby`. A lamp can stand on both, or on none. No lamp burns before step 1.'),
          TABLE(['step', 'the statement', '`door.lit()` gives', '`lobby.lit()` gives'], steps.map(function (x, i) { return [String(i + 1), '`' + x + '.light()`', String(gives[i][0]), String(gives[i][1])]; }))
        ],
        parts: [
          part('The lamps on each kolam, in any order', [[places('door', door, lobby)], [places('lobby', lobby, door)]]),
          part('The kolam at the door is swept away after the last step: `del door` (Java: `door = null;`)', [[
            num('lamps that still burn', burning, [
              [0, 'Do the names of the lamps go with the kolam?'],
              [burning - seen('door').length, 'The lamps of `door` were only handed to it. What still leads to them?'],
              [seen('lobby').length, 'Count the lamps that burn on no kolam too.'],
              dark ? [n, 'Does a step light every lamp?'] : again ? [steps.length, 'Count lamps, and not steps.'] : null
            ]),
            num('`lobby.lit()` then gives', gives[gives.length - 1][1], [
              [names.filter(function (x) { return lit[x] && on[x] === 'lobby'; }).length, 'Does a lamp that stood on both leave `lobby` when the other kolam goes?'],
              [lobby.length, 'Does every lamp of `lobby` burn by then?'], [0, 'Which kolam was swept away?'], [gives[gives.length - 1][0], 'That was the number of the other kolam.'], [burning, 'Count only the lamps that stand on `lobby`.']
            ])
          ]], { show: [TABLE(['lamp', 'what the log says', 'on `door`', 'on `lobby`'], rows)], why: 'A kolam holds the lamps themselves, so a lamp that is lit by its name burns on its kolam too. The lamps were only handed in, so they stay when a kolam goes.' })
        ]
      };
    }
  });


  // Q10. One part of a whole changes sides: it was made inside and is now handed in, or the other way round. The learner types the
  // two lines that change, in Python or in Java, says what becomes of the diamond, and counts the objects of a run.
  // in: why the part is handed in from now on. out: why each whole makes its own from now on
  var WHOLES = {
    phone: { cls: 'Phone', part: ['SimCard', 'sim', 'SIM card', 'data', 'int', [10, 30, 50, 80]], made: ['Camera', 'cameras', 'camera', ['front', 'back'], 'int', [[8, 12, 16], [32, 48, 64]]], has: 'a SIM card and two cameras',
      in: 'Customers keep their SIM card when they buy the next phone.', out: 'The new phones have the SIM card built in, and nobody can take it out.' },
    brush: { cls: 'Toothbrush', part: ['Handle', 'handle', 'handle', 'colour', 'String', ['"white"', '"blue"', '"green"']], made: ['Head', 'brush heads', 'brush head', ['bristles'], 'String', [['"soft"', '"medium"', '"firm"']]], has: 'a handle and a brush head',
      in: 'One handle can serve a whole family, and each of them has a brush head.', out: 'The new toothbrush is glued together, and all of it is thrown away at once.' },
    drink: { cls: 'Drink', part: ['Cup', 'cup', 'cup', 'size', 'int', [300, 400, 500]], made: ['Tea', 'teas', 'tea', ['sugar'], 'int', [[0, 1, 2, 3]]], has: 'a cup and the tea in it',
      in: 'Customers may bring their own cup, and use it for the next drink too.', out: 'The stall sells for takeaway only now, and each drink gets a paper cup of its own.' },
    diary: { cls: 'Diary', part: ['Cover', 'cover', 'cover', 'colour', 'String', ['"brown"', '"black"', '"red"']], made: ['Booklet', 'booklets', 'booklet', ['one', 'two'], 'int', [[90, 100, 110], [120, 130, 140]]], has: 'a cover and two booklets, one for each half of the year',
      in: 'Its owner keeps the leather cover, and puts it on the next diary too.', out: 'The next diary has a printed cover, and it is glued on.' }
  };
  kind('B3.2.4', {
    id: 'glasses', q: 10, land: 3, form: 'Zhng it', tag: 'what the program is for', keeps: 'a part that the customer keeps, and parts made for one whole',
    list: mix((function () { var m = {}; Object.keys(WHOLES).forEach(function (w) { m[w + ' in whole'] = 5; m[w + ' in name'] = 3; m[w + ' out whole'] = 7; }); return m; })()),
    make: function (r, plan) {
      var w = plan.split(' '), t = WHOLES[w[0]], inward = w[1] === 'in', goes = w[2], A = t.part, B = t.made, others = B[3], per = others.length, last = r.bool(0.4), pad = '        ', the = 'the ' + A[2];
      var order = function (x, rest) { return last ? rest.concat(x) : x.concat(rest); }, own = function (x) { return 'self.__' + x; };
      var headPy = function (names) { return 'def __init__(self, ' + names.join(', ') + '):'; }, headJv = function (names) { return t.cls + '(' + names.join(', ') + ') {'; };
      var othersJ = others.map(function (x) { return B[4] + ' ' + x; }), attrs = per > 1 ? others : [B[0].toLowerCase()];
      var thing = [A[1], A[0] + ' ' + A[1]], value = [A[3], A[4] + ' ' + A[3]];                       // the parameter, in Python and in Java
      var made = [own(A[1]) + ' = ' + A[0] + '(' + A[3] + ')', A[1] + ' = new ' + A[0] + '(' + A[3] + ');'], kept = [own(A[1]) + ' = ' + A[1], 'this.' + A[1] + ' = ' + A[1] + ';'];
      var whole = function (x, line) { return ['class ' + t.cls + ':', '    ' + headPy(order([x[0]], others))].concat(order([pad + line[0]], attrs.map(function (a, i) { return pad + own(a) + ' = ' + B[0] + '(' + others[i] + ')'; }))); };
      var wholeJ = function (x, line) {
        return ['class ' + t.cls + ' {'].concat(order(['    private ' + A[0] + ' ' + A[1] + ';'], attrs.map(function (a) { return '    private ' + B[0] + ' ' + a + ';'; })), ['', '    public ' + headJv(order([x[1]], othersJ))],
          order([pad + line[1]], attrs.map(function (a, i) { return pad + (a === others[i] ? 'this.' : '') + a + ' = new ' + B[0] + '(' + others[i] + ');'; })), ['    }', '}']);
      };
      var was = inward ? value : thing, is = inward ? thing : value, before = inward ? made : kept, after = inward ? kept : made, firstPy = whole(was, before), firstJ = wholeJ(was, before);
      // the run
      var shape = inward ? r.pick([[0, 0], [0, 0, 0], [0, 1, 0], [0, 1, 1], [0, 1]]) : r.pick([[0, 0], [0, 0, 0]]), keys = [A[1], 'spare'], n = Math.max.apply(null, shape) + 1, sizes = r.sample(A[5], n), names = ['first', 'second', 'third'], use = [], useJ = [];
      if (inward) keys.slice(0, n).forEach(function (k, i) { use.push(k + ' = ' + A[0] + '(' + sizes[i] + ')'); useJ.push(A[0] + ' ' + k + ' = new ' + A[0] + '(' + sizes[i] + ');'); });
      shape.forEach(function (k, i) { var v = order([inward ? keys[k] : String(r.pick(A[5]))], others.map(function (x, j) { return String(r.pick(B[5][j])); })).join(', '); use.push(names[i] + ' = ' + t.cls + '(' + v + ')'); useJ.push(t.cls + ' ' + names[i] + ' = new ' + t.cls + '(' + v + ');'); });
      var target = goes === 'whole' ? 'first' : A[1], N = shape.length, inside = N * per, outs = inward ? n : N, lost = goes === 'name' ? 0 : 1 + per + (inward ? 0 : 1), held = shape.filter(function (k) { return k === 0; }).length;
      var theirs = per > 1 ? 'the ' + B[1] : 'the ' + B[2], twice = per > 1 ? 'the two ' + B[1] : 'the ' + B[2];
      // the two lines to type, with the slips
      var place = '`' + is[0] + '` takes the place of `' + was[0] + '`. Where does `' + was[0] + '` stand in the first design?', old = 'That is the head of the first design. What comes in now, in place of `' + was[0] + '`?';
      var need = capital(theirs) + (per > 1 ? ' are still made inside. Which parameters do they need?' : ' is still made inside. Which parameter does it need?');
      var both = inward ? 'The ' + A[2] + ' that comes in has its ' + A[3] + ' already. Which parameter is not needed now?' : 'Each `' + t.cls + '` object makes its own ' + A[2] + ' now. Which parameter is not needed any more?';
      var turn = function (x, rest) { return last ? x.concat(rest) : rest.concat(x); }, newPy = headPy(order([is[0]], others)), newJ = headJv(order([is[1]], othersJ)), oldPy = headPy(order([was[0]], others)), oldJ = headJv(order([was[1]], othersJ));
      var head = K.typedCode('the head of the constructor', [newPy, 'public ' + newJ, newJ], [
        [oldPy, old], ['public ' + oldJ, old], [oldJ, old],
        [headPy([is[0]]), need], ['public ' + headJv([is[1]]), need],
        [headPy(order([is[0], was[0]], others)), both], [headPy(order([was[0], is[0]], others)), both], ['public ' + headJv(order([is[1], was[1]], othersJ)), both], ['public ' + headJv(order([was[1], is[1]], othersJ)), both],
        [newPy.replace('self, ', ''), 'A method of a Python class takes the object itself as its first parameter. Which word is missing?'],
        ['public ' + headJv(order([(inward ? A[4] : A[0]) + ' ' + is[0]], othersJ)), inward ? capital(the) + ' is an object of the class `' + A[0] + '`. Which type does its parameter need?' : 'No `' + A[0] + '` object comes in any more. Which type has the new parameter?'],
        ['public ' + headJv(order([is[0]], others)), 'In Java, each parameter has its type in front of its name.'],
        [headPy(turn([is[0]], others)), place], ['public ' + headJv(turn([is[1]], othersJ)), place]
      ], newPy);
      var still = 'That is the line of the first design: a new ' + A[2] + ' for every `' + t.cls + '` object. What should the attribute refer to now?', again = 'That makes a new ' + A[2] + ' out of the one that came in. What should the attribute refer to?', same = 'Both names in this line mean the parameter, so the object keeps nothing. How does a method name an attribute of its own object?';
      var keeps = 'That is the line of the first design: it keeps ' + an(A[2]) + ' that comes in. What comes in now, and what has to be made out of it?', only = 'That keeps `' + A[3] + '` itself. Which call makes a `' + A[0] + '` object out of it?', dashes = 'Nearly. How does the first design write the name of a private attribute?';
      var line = inward ? K.typedCode('the line that keeps ' + the, kept, [
        [made[0], still], [made[1], still], ['this.' + made[1], still],
        [own(A[1]) + ' = ' + A[0] + '(' + A[1] + ')', again], [A[1] + ' = new ' + A[0] + '(' + A[1] + ');', again], ['this.' + A[1] + ' = new ' + A[0] + '(' + A[1] + ');', again],
        ['self.' + A[1] + ' = ' + A[1], dashes], [A[1] + ' = ' + A[1], same], [A[1] + ' = ' + A[1] + ';', same],
        [own(A[1]) + ' = ' + A[3], 'What comes in now is ' + the + ' itself. Under which name does it come in?'], [A[1] + ' = ' + own(A[1]), 'This line stores the other way round. Which side of `=` is changed?']
      ], kept[0]) : K.typedCode('the line that makes ' + the, [made[0], made[1], 'this.' + made[1]], [
        [kept[0], keeps], [kept[1], keeps], [A[1] + ' = ' + A[1] + ';', keeps],
        [own(A[1]) + ' = ' + A[3], only], ['this.' + A[1] + ' = ' + A[3] + ';', only], [A[1] + ' = ' + A[3] + ';', only],
        ['self.' + A[1] + ' = ' + A[0] + '(' + A[3] + ')', dashes], [A[1] + ' = ' + A[0] + '(' + A[3] + ')', 'In Python this name is gone when the constructor ends. How does a method name an attribute of its own object?'],
        [own(A[1]) + ' = new ' + A[0] + '(' + A[3] + ')', 'That mixes two languages. Python makes an object without the word `new`.'],
        [A[1] + ' = ' + A[0] + '(' + A[3] + ');', 'In Java, one word stands in front of the name of the class when an object is made. Which?'], ['this.' + A[1] + ' = ' + A[0] + '(' + A[3] + ');', 'In Java, one word stands in front of the name of the class when an object is made. Which?'],
        [A[0] + ' ' + made[1], 'With the type in front, that is a new name inside the constructor, and the attribute gets nothing. Which word has to go?'],
        [own(A[1]) + ' = ' + A[0] + '(' + A[1] + ')', 'No ' + A[2] + ' comes in any more. Which parameter took its place?'], [A[1] + ' = new ' + A[0] + '(' + A[1] + ');', 'No ' + A[2] + ' comes in any more. Which parameter took its place?']
      ], made[0]);
      [head, line].forEach(function (f) { f.prog = 'the constructor'; f.in = f.a.map(function (x) { return /self|^def/.test(x) ? 'p' : 'j'; }).join(''); });
      // the diamond, before and after
      var D = ['filled becomes hollow', 'hollow becomes filled', 'it stays filled', 'it stays hollow'], madeIn = 'a line of `' + t.cls + '` makes ' + the + '. Which diamond stands for that?', comesIn = the + ' comes in from outside. Which diamond stands for that?';
      var diamond = pick('the diamond on the line to `' + A[0] + '`', D, inward ? D[0] : D[1], [
        [inward ? D[1] : D[0], 'That is the way back. Who makes ' + the + ' in the first design, and who in the new one?'],
        [D[2], inward ? 'In the new design ' + comesIn : 'In the first design ' + comesIn], [D[3], inward ? 'In the first design ' + madeIn : 'In the new design ' + madeIn]
      ]);
      var boxes = {}, links = [{ kind: inward ? 'aggregation' : 'composition', from: t.cls, to: A[0], mult: [inward ? null : '1', '1'] }, { kind: 'composition', from: t.cls, to: B[0], mult: ['1', String(per)] }];
      [A[0], t.cls, B[0]].forEach(function (x) { boxes[x] = bare(x); });
      var lastPy = 'del ' + target, lastJ = target + ' = null;';
      return {
        spec: { way: w[1], py: firstPy, jv: firstJ, whole: t.cls, part: A[0], attribute: A[1], goes: was[0], comes: is, made: B[0], use: use, last: lastPy },
        stem: [
          P('In the first design, a `' + t.cls + '` object has ' + t.has + '. ' + (inward ? 'It makes ' + (per > 1 ? 'all three' : 'both') + ' itself.' : 'It makes ' + theirs + ' itself, and ' + the + ' is handed in.')),
          BOTH(firstPy, firstJ, 'The first design'),
          P(t[w[1]] + ' So ' + (inward ? the + ' is now handed in: the parameter `' + A[1] + '`' : 'a `' + t.cls + '` object now makes its own `' + A[0] + '` object: the parameter `' + A[3] + '` (in Java `' + value[1] + '`)') + ' takes the place of `' + was[0] + '`. The attributes keep their names, and nothing else changes.'),
          P('With the new design, these lines run.'),
          BOTH(use, useJ)
        ],
        parts: [
          part('The two lines that change. Write both in one language, Python or Java', K.sameWidth([head, line]).map(function (f) { return [f]; }), { show: [
            K.LINES(whole(is, after), 'The new design in Python', [2, last ? 3 + per : 3]), { t: 'code', lang: 'java', lines: wholeJ(is, after), cap: 'The same in Java' }
          ], why: (inward ? 'The attribute refers to the very object that comes in. ' : 'Each `' + t.cls + '` object now makes ' + an(A[2]) + ' of its own. ') + capital(theirs) + (per > 1 ? ' are' : ' is') + ' made inside as before.' }),
          part('What the change does to the class diagram', [[diamond]], { show: [K.UML([{ k: 'diagram', rows: [[A[0], t.cls, B[0]]], boxes: boxes, links: links }], 'The diagram after the change')] }),
          part('The run with the new design', [
            [num('`' + A[0] + '` objects that the lines make', outs, inward ? [
              [N, 'Which lines call the constructor of `' + A[0] + '` now?'], [N + n, 'Does a `' + t.cls + '` object still make one of its own?'], [0, 'Read the first line of the run. What does it make?'], [3 - n, 'Count the lines that call the constructor of `' + A[0] + '`.']
            ] : [
              [0, 'No line of the run names `' + A[0] + '`. What does the constructor of `' + t.cls + '` do?'], [1, 'One ' + A[2] + ' for all was possible in the first design. What does the constructor do each time now?'], [N + inside, 'Count the two classes one by one.']
            ]), num('`' + B[0] + '` objects that the lines make', inside, [
              [per > 1 ? N : n, per > 1 ? 'How many does one `' + t.cls + '` object make?' : 'How many `' + t.cls + '` objects do the lines make, and what does each of them make?'],
              [0, 'The constructor of `' + t.cls + '` still makes them inside.'], [per, 'That is for one `' + t.cls + '` object. How many do the lines make?'], [inside + outs, 'Count the two classes one by one.']
            ])],
            [num('one more line, `' + lastPy + '` (Java: `' + lastJ + '`): objects that nothing leads to any more', lost, goes === 'name' ? [
              [1, 'The name goes. Which attributes still refer to ' + the + '?'], [1 + held, 'Does a whole go when the name of its part goes?'], [n, 'Only one name goes. What else leads to ' + the + '?']
            ] : inward ? [
              [0, 'The first `' + t.cls + '` object has no name now. Does anything else lead to it?'], [1, 'What did this `' + t.cls + '` object make for itself?'], [2 + per, 'Does a name still lead to ' + the + '?'], [per, 'Count the `' + t.cls + '` object itself as well.']
            ] : [
              [0, 'The first `' + t.cls + '` object has no name now. Does anything else lead to it?'], [1, 'What did this `' + t.cls + '` object make for itself?'], [1 + per, 'Count every part that this object made, ' + the + ' as well, and the object itself.'], [2, 'Count every part that this object made.']
            ])]
          ], { why: goes === 'name' ? 'The name `' + A[1] + '` goes, but an attribute of ' + (held > 1 ? 'each `' + t.cls + '` object that was handed it' : 'the first `' + t.cls + '` object') + ' still refers to ' + the + '. So nothing goes.'
            : 'The `' + t.cls + '` object goes with ' + (inward ? '' : the + ' and ') + twice + ' that it made.' + (inward ? ' ' + capital(the) + ' was handed in, and the name `' + A[1] + '` still leads to it.' : ' Nothing else leads to them.') })
        ]
      };
    }
  });

  // ===== more kinds above this line =====
});
