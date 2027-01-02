/* The fresh questions of flat B3.1.3, Static vs instance members. Only the page of this flat loads this script: see
   "Fresh questions" in site/README.md. tools/fresh/b3_0103.py answers each question again from the printed code. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, seq = K.seq, P = K.P, TABLE = K.TABLE, UML = K.UML, list = K.list, sum = K.sum;

  // the classes of the flat as its pages print them, and the cart of the problem set of this level
  var CODE = K.listings('B3.1.3', {
    chair: ['class Chair:', '    minutes = 5', '    sessions = 0', '', '    def __init__(self):', '        self.coins = 0', '        self.left = 0', '', '    def insert_coin(self):', '        self.coins = self.coins + 1', '        self.left = self.left + Chair.minutes', '        Chair.sessions = Chair.sessions + 1', '', '    @staticmethod', '    def buys(n):', '        return n * Chair.minutes', '', 'print(Chair.buys(4))', 'chair1 = Chair()', 'chair2 = Chair()', 'chair1.insert_coin()', 'chair1.insert_coin()', 'chair2.insert_coin()', 'print(Chair.sessions)'],
    bib: ['class Bib:', '    next_number = 1', '', '    def __init__(self):', '        self.number = Bib.next_number', '        Bib.next_number = Bib.next_number + 1'],
    'b3-01-party/cart': ['class Cart:', '    sticks = 4', '', '    def __init__(self, colour, scoops):', '        self.colour = colour', '        self.__scoops = scoops', '', '    def spin(self):', '        if self.__scoops > 0 and Cart.sticks > 0:', '            self.__scoops -= 1', '            Cart.sticks -= 1', '', '    def get_scoops(self):', '        return self.__scoops']
  }, {
    chair: ['class Chair {', '    static int minutes = 5;', '    static int sessions = 0;', '    int coins;', '    int left;', '', '    Chair() {', '        coins = 0;', '        left = 0;', '    }', '', '    void insertCoin() {', '        coins = coins + 1;', '        left = left + minutes;', '        sessions = sessions + 1;', '    }', '', '    static int buys(int n) {', '        return n * minutes;', '    }', '}', '', 'System.out.println(Chair.buys(4));', 'Chair chair1 = new Chair();', 'Chair chair2 = new Chair();', 'chair1.insertCoin();', 'chair1.insertCoin();', 'chair2.insertCoin();', 'System.out.println(Chair.sessions);'],
    bib: ['class Bib {', '    static int nextNumber = 1;', '    int number;', '', '    Bib() {', '        number = nextNumber;', '        nextNumber = nextNumber + 1;', '    }', '}'],
    'b3-01-party/cart': ['class Cart {', '    public static int sticks = 4;', '    public String colour;', '    private int scoops;', '', '    public Cart(String colour, int scoops) {', '        this.colour = colour;', '        this.scoops = scoops;', '    }', '', '    public void spin() {', '        if (scoops > 0 && sticks > 0) {', '            scoops--;', '            sticks--;', '        }', '    }', '', '    public int getScoops() {', '        return scoops;', '    }', '}']
  });
  // the class `Chair` without the statements that stand under it in the worked example: 16 lines of Python, 21 of Java
  function chair(more) { var b = CODE('chair', more); b.lines = b.lines.slice(0, 16); b.java.lines = b.java.lines.slice(0, 21); return b; }
  // the statements of a question, in both languages: [[Python, Java], ...], line by line the same
  function program(lines, cap) { var b = K.LINES(lines.map(function (x) { return x[0]; }), cap); b.java = { lines: lines.map(function (x) { return x[1]; }) }; return b; }
  // the outcomes that a kind mixes: [[outcome, how many of its questions], ...]. The kit shuffles the list
  function mix(ways) { var out = []; ways.forEach(function (w) { K.range(0, w[1]).forEach(function () { out.push(w[0]); }); }); return out; }
  var newChair = function (n) { return ['chair' + n + ' = Chair()', 'Chair chair' + n + ' = new Chair();']; };
  var coin = function (n) { return ['chair' + n + '.insert_coin()', 'chair' + n + '.insertCoin();']; };
  // today's minutes for a coin, on line 2 of the class
  function today(m) { return { fold: 'The class `Chair` of the worked example, with `minutes = ' + m + '` on line 2', edits: [['    minutes = 5', '    minutes = ' + m]], java: [['int minutes = 5;', 'int minutes = ' + m + ';']] }; }

  // Q1: a row of calls on three chairs. The third chair is made on the way, and in some questions it takes no coin at all.
  // The line of part (a) is at times the line that makes it: nothing else changes there. Four to six coins go in.
  kind('B3.1.3', {
    id: 'chairs', q: 1, land: 1, form: 'Trace', tag: 'the object', keeps: 'the class `Chair`', of: 60,
    make: function (r) {
      var m = r.pick([3, 4, 6, 8, 10]), total = r.pick([4, 5, 5, 6]), third = r.int(1, 3), calls, n;
      do { // chair 3 takes a coin only after it is made
        calls = K.range(0, total).map(function (i) { return i < third ? r.int(1, 2) : r.pick([1, 2, 3, 3]); });
        n = [1, 2, 3].map(function (c) { return calls.filter(function (x) { return x === c; }).length; });
      } while (Math.max(n[0], n[1], n[2]) > 3 || n[2] > 2 || (n[2] === 0 && r.bool(0.6)));
      var does = [0, 0].concat(calls.slice(0, third), [0], calls.slice(third)), made = third + 3;    // what each line does: a coin into that chair, or 0 for a new chair
      var lines = does.map(function (c, i) { return c ? coin(c) : newChair(i < 2 ? i + 1 : 3); }), end = lines.length;
      var rows = [], left = [0, 0, null], sessions = 0;
      does.forEach(function (c, i) {
        if (i + 1 === made) left[2] = 0;
        if (c) { left[c - 1] += m; sessions += 1; }
        rows.push({ left: left.slice(), sessions: sessions });
      });
      var mid = r.bool(0.4) ? made : r.pick(K.range(4, end).filter(function (x) { return x !== made; }));
      var there = function (k) { return rows[k - 1].left.filter(function (x) { return x !== null; }); };
      var names = function (k) { return k >= made ? 'chair 1, chair 2, chair 3' : 'chair 1, chair 2'; };
      var slips = function (k) {
        var now = there(k), all = rows[k - 1].sessions;
        return [
          [now.map(function () { return all * m; }), 'Each chair has a `left` of its own. Which chair does each coin go into?'],
          [now.map(function (x) { return x / m * 5; }), 'In the worked example a coin bought 5 minutes. What does line 2 of the class say today?'],
          [now.map(function (x) { return x / m; }), 'Those are the coins. Each coin adds `Chair.minutes` to the display of its chair.'],
          k >= made && now[2] === 0 ? [[now[0], now[1], m], 'A new chair has taken no coin yet. Read what the constructor gives `left`.'] : null,
          [there(k - 1), 'That is the row one line earlier.'],
          [now.length === 3 ? [now[1], now[0], now[2]] : [now[1], now[0]], 'Read the name before each dot again. Which chair is it?']
        ];
      };
      var counts = function (k) {
        var s = rows[k - 1].sessions, per = [1, 2, 3].map(function (c) { return does.slice(0, k).filter(function (x) { return x === c; }).length; });
        return [
          [s + (k >= made ? 3 : 2), 'Making a chair is not a session. Which method adds 1 to the count?'],
          [s * m, 'The count goes up by 1 with every coin, however many minutes the coin buys.'],
          k >= made ? [s - rows[made - 1].sessions, '`sessions` belongs to the class. A new chair does not set it back.'] : null,
          [Math.max.apply(null, per), 'That is the count of one chair. The class counts the coins of the whole row.'],
          [s - 1, 'Count the calls of `insert_coin` again, up to this line.'], [s + 1, 'Count the calls of `insert_coin` again, up to this line.']
        ];
      };
      var box = r.pick([0, 1, 2].filter(function (c) { return n[c] > 0; }));
      return {
        spec: { minutes: m, lines: lines.map(function (x) { return x[0]; }), mid: mid, box: box + 1 },
        stem: [
          P('On another day a coin buys ' + m + ' minutes, and a third chair joins the row while the program runs. Trace the minutes left on each chair, and the count that the class keeps.'),
          chair(today(m)), program(lines, 'The program')
        ],
        parts: [
          part('After line ' + mid, [[seq('minutes left: ' + names(mid), there(mid), slips(mid)), num('`Chair.sessions`', rows[mid - 1].sessions, counts(mid))]]),
          part('After line ' + end + ', the last one', [[seq('minutes left: ' + names(end), there(end), slips(end))], [num('`Chair.sessions`', rows[end - 1].sessions, counts(end))]], {
            show: [TABLE(['after line', 'chair 1', 'chair 2', 'chair 3', '`sessions`'], rows.slice(1).map(function (x, i) { return [String(i + 2)].concat(x.left.map(function (v) { return v === null ? '' : String(v); }), [String(x.sessions)]); }), 'An empty cell: chair 3 is not made yet.')]
          }),
          part('The coin box of chair ' + (box + 1) + ' after line ' + end, [[num('coins in it', n[box], [
            [total, 'Those are the coins of the whole row. Which of the calls name this chair?'],
            [n[box] * m, 'Those are its minutes. Count its coins.'],
            [n[(box + 1) % 3], 'Read the name before each dot again. Which calls are for this chair?'], [n[(box + 2) % 3], 'Read the name before each dot again. Which calls are for this chair?'],
            [n[box] + 1, 'The line that makes the chair puts no coin in.']
          ])]], { why: 'Each call changes the `coins` and the `left` of one chair, and the one count of the class. The line that makes chair 3 changes no other chair, and it does not touch the count.' })
        ]
      };
    }
  });

  // Q8: a third candy floss cart. The class is the one of the problem set of this level: a tub of sugar for each cart, one cup of sticks
  // for all. Mixed: the cup runs out (12 of 60), a tub runs out (18), both run out (6), the cup runs out and a helper puts more
  // sticks in (18), nothing runs out (6). Part (a) asks what the new cart finds in the cup: never a full one. In a third of
  // the questions the cup is empty at the end. The call that did nothing comes first or last in part (c).
  var CARTS = ['pink', 'blue', 'green'], SPUN = ['it made a candy floss', 'no stick was left', 'no sugar was left'];
  function evening(cup, tubs, does, more) { // does: the cart of each line, or 'new' for the line that makes the green cart, or 'more'
    var left = [tubs[0], tubs[1], null], sticks = cup;
    return does.map(function (d) {
      var before = { tubs: left.slice(), sticks: sticks }, did = null;
      if (d === 'new') left[2] = tubs[2];
      else if (d === 'more') sticks += more;
      else if (left[d] > 0 && sticks > 0) { left[d] -= 1; sticks -= 1; did = 0; }
      else did = left[d] > 0 ? 1 : sticks > 0 ? 2 : 3;      // 3: neither sugar nor a stick. No question asks about such a line
      return { before: before, tubs: left.slice(), sticks: sticks, did: did };
    });
  }
  kind('B3.1.3', {
    id: 'cart', q: 8, land: 3, form: 'Trace', tag: 'the setting', keeps: 'one copy, and own copies',
    list: mix([['cup', 12], ['tub', 18], ['both', 6], ['more', 18], ['none', 6]]),
    make: function (r, want) {
      var cup, tubs, does, more, rows, at, ok, tries = 0;
      do {
        if (++tries > 4000) throw new Error('no evening for ' + want);
        cup = r.int(5, 9); tubs = [r.int(2, 4), r.int(2, 4), r.int(2, 5)]; more = want === 'more' ? r.int(2, 4) : 0;
        var first = K.range(0, r.int(2, 4)).map(function () { return r.int(0, 1); }), then = K.range(0, r.int(5, 6)).map(function () { return r.pick([0, 1, 2, 2]); });
        if (more) then.splice(r.int(3, 4), 0, 'more');
        does = first.concat(['new'], then); at = first.length;
        rows = evening(cup, tubs, does, more);
        var did = rows.map(function (x) { return x.did; }), none = function (k) { return did.indexOf(k) < 0; }, late = did.slice(at + 1);
        ok = none(3) && [0, 1, 2].every(function (c) { return then.indexOf(c) >= 0; }) && then.filter(function (x) { return x === 2; }).length >= 2 && first.indexOf(0) >= 0 && first.indexOf(1) >= 0 && rows[at].sticks > 0;
        ok = ok && (want === 'cup' ? !none(1) && none(2) : want === 'tub' ? none(1) && !none(2) : want === 'both' ? !none(1) && !none(2) : want === 'none' ? none(1) && none(2)
          : rows[does.indexOf('more')].before.sticks === 0 && did.slice(0, does.indexOf('more')).indexOf(1) >= 0 && did.slice(does.indexOf('more')).indexOf(0) >= 0);
        ok = ok && late.indexOf(0) >= 0 && (want !== 'tub' && want !== 'none' || rows[rows.length - 1].sticks > 0);
      } while (!ok);
      // the two calls of part (c): one that did nothing, where there is one, and one that did something else
      var calls = K.range(at + 1, does.length).filter(function (i) { return rows[i].did !== null; }), idle = calls.filter(function (i) { return rows[i].did > 0; });
      var one = idle.length ? r.pick(idle) : r.pick(calls), rest = calls.filter(function (i) { return i !== one && (!idle.length || rows[i].did !== rows[one].did); });
      var after = rest.filter(function (i) { return i > one; });
      var asked = [one, r.pick(after.length && r.bool(0.7) ? after : rest)].sort(function (a, b) { return a - b; });
      var lines = [['pink = Cart("pink", ' + tubs[0] + ')', 'Cart pink = new Cart("pink", ' + tubs[0] + ');'], ['blue = Cart("blue", ' + tubs[1] + ')', 'Cart blue = new Cart("blue", ' + tubs[1] + ');']].concat(does.map(function (d) {
        return d === 'new' ? ['green = Cart("green", ' + tubs[2] + ')', 'Cart green = new Cart("green", ' + tubs[2] + ');'] : d === 'more' ? ['Cart.sticks = Cart.sticks + ' + more, 'Cart.sticks = Cart.sticks + ' + more + ';'] : [CARTS[d] + '.spin()', CARTS[d] + '.spin();'];
      }));
      var no = function (i) { return i + 3; }, last = rows[rows.length - 1], joins = no(at), used = cup - rows[at].sticks;   // the number of a line: the two carts are made on lines 1 and 2
      var spins = function (c) { return does.filter(function (d) { return d === c; }).length; }, spun = function (c) { return tubs[c] - last.tubs[c]; };
      var all = does.filter(function (d) { return typeof d === 'number'; }).length, fit = function (list) { return list.every(function (x) { return x >= 0; }) ? list : null; };
      var slip = function (a, hint) { return a ? [a, hint] : null; };
      var did = function (i) {
        return pick('line ' + no(i) + ', `' + CARTS[does[i]] + '.spin()`', SPUN, SPUN[rows[i].did], [
          [SPUN[0], 'Follow the tub and the cup up to the line before. Are both tests of the `if` true?'],
          [SPUN[1], 'How many sticks are in the cup just before this line?'],
          [SPUN[2], 'How much sugar is in the tub of this cart just before this line?']
        ]);
      };
      var told = function (i) {
        var b = rows[i].before;
        return 'Just before line ' + no(i) + ' the cup holds ' + K.many(b.sticks, 'stick', 'sticks') + ', and the tub of the ' + CARTS[does[i]] + ' cart ' + K.many(b.tubs[does[i]], 'scoop', 'scoops') + '.';
      };
      return {
        spec: { cup: cup, lines: lines.map(function (x) { return x[0]; }), asked: asked.map(no) },
        stem: [
          P('At a block party, candy floss comes from a pink cart and a blue cart. On line ' + joins + ' a third cart joins them, a green one. Each cart has its own tub of sugar. All the carts take their sticks from one cup, and it holds ' + cup + ' at the start. Follow the sugar in each tub, and the sticks in the cup.' + (more ? ' On line ' + no(does.indexOf('more')) + ' a helper puts more sticks into the cup.' : '')),
          P('In the class, `-= 1` (in Java `--`) takes 1 away. The underscores of `__scoops`, and the word `private`, keep other code away from a tub. Inside the class they change nothing.'),
          CODE('b3-01-party/cart', { cap: 'The class `Cart`', edits: [['    sticks = 4', '    sticks = ' + cup]], java: [['int sticks = 4;', 'int sticks = ' + cup + ';']] }),
          program(lines, 'The program')
        ],
        parts: [
          part('Right after line ' + joins + ', when the green cart is there', [[num('sticks in the cup', rows[at].sticks, [
            [cup, 'The cup belongs to the class. Count the sticks that the other two carts took before this line.'],
            [rows[at].sticks - 1, 'Making a cart takes no stick. Which method does?'],
            [used, 'That many sticks are gone. How many are left?'],
            [tubs[2], 'That is the sugar in the tub of the green cart.'],
            [rows[at].sticks + 1, 'Count the calls of `spin` before this line again.']
          ])]]),
          part('After the last line', [[seq('scoops left: pink, blue, green', last.tubs, [
            slip(fit([0, 1, 2].map(function (c) { return Math.max(0, tubs[c] - spins(c)); })), 'When the cup is empty, `spin` takes no sugar either. Read both tests of its `if`.'),
            [[0, 1, 2].map(spun), 'That is how much candy floss each cart made. How much sugar is left?'],
            [tubs, 'That is the sugar at the start.'],
            [[last.tubs[1], last.tubs[0], last.tubs[2]], 'Read the name before each dot again. The pink cart comes first here.'],
            slip(fit(rows[rows.length - 2].tubs), 'That is the row one line earlier.')
          ])], [num('sticks in the cup', last.sticks, [
            more ? [last.sticks - more, 'A helper put more sticks into the cup on the way.'] : null,
            all < cup + more ? [cup + more - all, 'A call that makes no candy floss takes no stick.'] : null,
            [cup + more - spun(2), 'There is one cup for all the carts. Count the sticks that the other two took as well.'],
            [cup, 'That is the cup at the start. Each candy floss takes a stick from it.'],
            [sum(last.tubs), 'That is the sugar that is left, in scoops.'],
            [last.sticks + 1, 'Go through the program once more, and write the cup beside each line.']
          ])]], {
            show: [TABLE(['after line', 'pink', 'blue', 'green', 'the cup'], [['2', String(tubs[0]), String(tubs[1]), '', String(cup)]].concat(rows.map(function (x, i) { return [String(no(i))].concat(x.tubs.map(function (v) { return v === null ? '' : String(v); }), [String(x.sticks)]); })), 'The scoops in each tub, and the sticks in the cup. An empty cell: the green cart is not made yet.'),
              UML([0, 1, 2].map(function (c) { return { k: 'object', name: CARTS[c], cls: 'Cart', rows: [['colour', '"' + CARTS[c] + '"'], ['scoops', String(last.tubs[c])]] }; }), 'The three objects at the end. The class keeps `sticks` once: ' + last.sticks + '.')],
            why: 'The green cart brings a tub of its own and no sticks. The class keeps `sticks` once, so every cart finds what the others have left.'
          }),
          part('What two of the calls did', [[did(asked[0]), did(asked[1])]], { why: asked.map(told).join(' ') })
        ]
      };
    }
  });

  // Q2: one assignment, and a coin into each chair. Mixed: it sets the minutes of the class (24 of 60), what one chair shows (18),
  // the count of the class (10) or the coins of one chair (8). It comes before both coins, or between them (4 in 10): then
  // the first coin went in under the old number. Both chairs always agree on what the next coin buys.
  kind('B3.1.3', {
    id: 'notice', q: 2, land: 1, form: 'Predict', tag: 'what is set', keeps: 'two chairs, and a coin into each',
    list: mix([['minutes', 24], ['left', 18], ['sessions', 10], ['coins', 8]]),
    make: function (r, what) {
      var m = r.pick([3, 4, 5, 6, 8, 10]), had = [r.int(0, 4), r.int(1, 4)];
      if (r.bool()) had.reverse();
      var whose = r.int(0, 1), to, count = had[0] + had[1], turn = r.shuffle([0, 1]), at = r.bool(0.4) ? 1 : 0;      // turn: the chair of each coin. at: the place of the assignment among the three lines
      if (what === 'coins' && had[whose] === 0) whose = 1 - whose;
      to = what === 'minutes' ? r.pick([2, 3, 4, 5, 6, 8, 10].filter(function (x) { return x !== m; })) : what === 'left' ? r.pick([0, 1, 2, 7, 9, 12].filter(function (x) { return x !== had[whose] * m && x !== m; })) : 0;
      var set = what === 'minutes' || what === 'sessions' ? 'Chair.' + what + ' = ' + to : 'chair' + (whose + 1) + '.' + what + ' = ' + to;
      var does = turn.slice(); does.splice(at, 0, -1);      // -1: the assignment
      var now = { minutes: m, sessions: count, coins: had.slice(), left: had.map(function (c) { return c * m; }) };
      does.forEach(function (c) {
        if (c < 0) { if (what === 'minutes' || what === 'sessions') now[what] = to; else now[what][whose] = to; return; }
        now.coins[c] += 1; now.left[c] += now.minutes; now.sessions += 1;
      });
      var lines = does.map(function (c) { return c < 0 ? [set, set + ';'] : coin(c + 1); }), line = at + 1;
      var kept = function (x) { return [['the class', '`minutes`', String(x.minutes)], ['the class', '`sessions`', String(x.sessions)], ['`chair1`', '`coins`', String(x.coins[0])], ['`chair1`', '`left`', String(x.left[0])], ['`chair2`', '`coins`', String(x.coins[1])], ['`chair2`', '`left`', String(x.left[1])]]; };
      var first = { minutes: m, sessions: count, coins: had, left: had.map(function (c) { return c * m; }) };
      var late = function (c) { return does.indexOf(c) > at; };     // whether the coin of this chair comes after the assignment
      var shows = function (c) { // the minutes of one chair
        var l = had[c] * m, out = [[l, 'This chair takes a coin as well.']];
        if (what === 'minutes') out.push(
          late(c) ? [l + m, 'Which number does `insert_coin` add to `left`? Look at what `Chair.minutes` says by then.'] : [l + to, 'This coin went in before line ' + line + '. What did `Chair.minutes` say at that time?'],
          [(had[c] + 1) * to, 'The display adds the minutes that a coin buys at that moment. Nothing works out the earlier coins again.'],
          [to, 'The assignment sets what a coin buys. Did this chair have minutes left before it?']);
        else if (what === 'left' && c === whose) out.push(
          late(c) ? [l + m, 'Line ' + line + ' put a new number on this display. To which number does the coin add?'] : [l + m, 'Line ' + line + ' comes after this coin. What does an assignment do to the number that was there?'],
          late(c) ? [to, 'After line ' + line + ' this chair takes a coin.'] : [to + m, 'In which order do the lines run? The coin of this chair went in first.']);
        else if (what === 'left') out.push([to + m, 'Read the name before the dot on line ' + line + '. Which chair is it?'], [to, 'Read the name before the dot on line ' + line + '. Which chair is it?'], [l + to, 'Read the name before the dot on line ' + line + '. Which chair is it?']);
        else out.push([m, 'The coin adds to the minutes that were left.'], [0, 'Does line ' + line + ' set `left`?']);
        out.push([had[1 - c] * m + m, 'That belongs to the other chair.'], [l + 5, 'That was in the worked example. What does `Chair.minutes` say when this coin goes in?'], [l + 2 * m, 'Each chair takes one coin in these lines.']);
        return num('chair ' + (c + 1), now.left[c], out);
      };
      var box = function (c) {
        return num('`chair' + (c + 1) + '.coins`', now.coins[c], [
          what === 'coins' && c === whose ? [had[c] + 1, 'Line ' + line + ' sets this number. Which lines change it after that?'] : [had[c], 'This chair takes a coin as well.'],
          what === 'coins' && c === whose ? [late(c) ? 0 : 1, 'In which order do the lines run: the coin of this chair, or line ' + line + '?'] : [0, 'Which number does line ' + line + ' set, and whose is it?'],
          [count + 2, 'That many coins went into both chairs together.'], [now.left[c], 'Those are its minutes. Count its coins.'], [had[c] + 2, 'Each chair takes one coin in these lines.']
        ]);
      };
      var right = what === 'minutes' || what === 'sessions' ? 'the one copy of the class' : 'the copy of chair ' + (whose + 1);
      var dot = 'Read the name before the dot on line ' + line + '. Is it the class, or one of its objects?';
      var next = function (c) {
        return num('on chair ' + (c + 1), now.minutes, [
          [what === 'minutes' ? m : to, 'Read the line of `insert_coin` that changes `left`. Which number does it add, and what is that number now?'],
          [5, 'That was in the worked example. What does `Chair.minutes` say at the end?'], [1, 'A coin adds 1 to `coins`. What does it add to `left`?'],
          [now.left[c] + now.minutes, 'That is what the display would show. How much more is it than before the coin?']
        ]);
      };
      return {
        spec: { minutes: m, had: had, lines: lines.map(function (x) { return x[0]; }), line: line, box: whose + 1 },
        stem: [
          P('At noon, the program of the two massage chairs keeps the numbers of the table. Then three more lines run: one of them sets a number, and each chair takes a coin. Work out the numbers at the end.'),
          TABLE(['kept by', 'name', 'value'], kept(first), 'What the program keeps at noon'),
          chair(m === 5 ? { fold: 'The class `Chair` of the worked example' } : today(m)), program(lines, 'The next three lines')
        ],
        parts: [
          part('The minutes left at the end', [[shows(0), shows(1)]]),
          part('The coins of one chair, and the count of the class', [[box(whose), num('`Chair.sessions`', now.sessions, [
            what === 'sessions' ? [count + 2, 'Line ' + line + ' sets this count. Which lines change it after that?'] : [count, 'The coins of these lines count as well.'],
            what === 'sessions' ? [at ? 2 : 1, 'In which order do the lines run? Count the coins that come after line ' + line + '.'] : [count + 1, 'How many coins go in, in these three lines?'],
            [0, what === 'sessions' ? 'A coin after line ' + line + ' counts again.' : 'Which number does line ' + line + ' set? Is it this one?'], [Math.max(now.coins[0], now.coins[1]), 'The class counts the coins of the whole row.'], [now.sessions * m, 'The class counts coins, not minutes.']
          ])]], { show: [TABLE(['kept by', 'name', 'value'], kept(now), 'What the program keeps at the end')] }),
          part('Line ' + line + ' wrote into', [[pick('line ' + line, ['the one copy of the class', 'the copy of chair 1', 'the copy of chair 2', 'a copy in every chair'], right, [
            ['the one copy of the class', dot], ['the copy of chair 1', dot], ['the copy of chair 2', dot],
            ['a copy in every chair', what === 'minutes' || what === 'sessions' ? 'Where is `' + what + '` made: at the top of the class, or in the constructor?' : dot]
          ])]]),
          part('Each chair then takes one more coin: the minutes that it adds', [[next(0), next(1)]], {
            why: what === 'minutes' ? 'The class keeps one `minutes`, and both chairs read it when they take a coin. The minutes that a display already showed did not change.'
              : what === 'sessions' ? 'The class keeps one count. Line ' + line + ' set it, and every coin after that line adds 1. What a coin buys did not change.'
                : 'Line ' + line + ' names one chair, so it changes one copy. What a coin buys belongs to the class, and it is still ' + m + ' minutes on both chairs.'
          })
        ]
      };
    }
  });

  // Q4: the counting line with `self` in front, in three forms. `self` on both sides (30 of 60): each chair counts its own coins.
  // `self` on the left only (16): each chair holds the class's number and 1 more, however many coins it took. `self` on the right
  // only (14): the line looks odd and the count is right. In half of the questions the count starts above 0. With three chairs
  // one of them often takes no coin: then it has no number of its own, and Python reads the one of the class.
  var TIDY = { both: ['self.sessions = self.sessions + 1', 'this.sessions = this.sessions + 1;'], left: ['self.sessions = Chair.sessions + 1', 'this.sessions = Chair.sessions + 1;'], right: ['Chair.sessions = self.sessions + 1', 'Chair.sessions = this.sessions + 1;'] };
  kind('B3.1.3', {
    id: 'count', q: 4, land: 2, form: 'Sabo', tag: 'the counting line', bug: true, keeps: 'the rest of the class',
    list: mix([[['both', 0], 15], [['both', 1], 15], [['left', 0], 7], [['left', 1], 9], [['right', 0], 7], [['right', 1], 7]]),
    make: function (r, way) {
      var form = way[0], start = way[1] ? r.int(6, 20) : 0, n = r.int(2, 3), total = r.int(3, 5), calls, took;
      do {
        calls = K.range(0, total).map(function () { return r.int(1, n); });
        took = K.range(1, n + 1).map(function (c) { return calls.filter(function (x) { return x === c; }).length; });
      } while (Math.max.apply(null, took) < 2 || Math.max.apply(null, took) > 3 || took.filter(function (x) { return x === 0; }).length > (n === 3 && took.length ? 1 : 0) || (n === 3 && took.indexOf(0) < 0 && r.bool(0.6)));
      var own = took.map(function (t) { return t === 0 || form === 'right' ? null : form === 'both' ? start + t : start + 1; }), cls = form === 'right' ? start + total : start;
      var shown = own.map(function (x) { return x === null ? cls : x; }), copies = 1 + own.filter(function (x) { return x !== null; }).length, java = start + total;
      var edits = { edits: [['Chair.sessions = Chair.sessions + 1', TIDY[form][0]]], java: [['        sessions = sessions + 1;', '        ' + TIDY[form][1]]], cap: 'The class with the changed line' };
      if (start) { edits.edits.unshift(['    sessions = 0', '    sessions = ' + start]); edits.java.unshift(['int sessions = 0;', 'int sessions = ' + start + ';']); }
      var lines = K.range(1, n + 1).map(newChair).concat(calls.map(coin), K.range(1, n + 1).map(function (c) { return ['print(chair' + c + '.sessions)', 'System.out.println(chair' + c + '.sessions);']; }), [['print(Chair.sessions)', 'System.out.println(Chair.sessions);']]);
      var side = 'Read the changed line from the right: whose `sessions` does it read, and into which one does it write?';
      var mine = function (c) {
        var t = took[c], a = '`chair' + (c + 1) + '.sessions`';
        return num(a, shown[c], [
          [java, form === 'right' ? null : 'The count of the whole row needs one copy that every coin changes. Into which object does the changed line write?'],
          [cls, 'To read ' + a + ', Python looks in the object first. Did the changed line write a `sessions` there?'],
          [start + t, t ? side : null], [start + 1, t ? side : null],
          [t, t ? 'At its first coin, which `sessions` does Python find for this chair? Look at line 3 of the class.' : 'No coin went into this chair, so no line wrote a `sessions` there. Where does Python look next?'],
          [0, t ? 'To read ' + a + ', Python looks in the object first, and then in its class.' : 'No coin went into this chair, so no line wrote a `sessions` there. Where does Python look next?'],
          [took[(c + 1) % n] + start, 'Read the name before each dot again. Which coins went into this chair?']
        ].filter(function (w) { return w[1]; }));
      };
      var object = function (c) { return { k: 'object', name: 'chair' + (c + 1), cls: 'Chair', rows: [['coins', String(took[c])], ['left', String(took[c] * 5)]].concat(own[c] === null ? [] : [['sessions', String(own[c])]]), mark: own[c] === null ? [] : ['sessions'] }; };
      var names = K.range(1, n + 1).map(function (c) { return '`chair' + c + '`'; });
      return {
        spec: { line: TIDY[form][0], start: start, lines: lines.map(function (x) { return x[0]; }) },
        stem: [
          P('A helper changes the line that counts a session, to make it look tidy. ' + (start ? 'The count starts at ' + start + ' today, on line 3 of the class. ' : '') + 'Find out what the count has become in Python, and what it is in Java.'),
          P('Python\'s rule: to read `chair1.sessions`, Python looks in the object first, and then in its class. To set `self.sessions`, it writes into that one object, and makes a new attribute there if it must.'),
          chair(edits), program(lines, 'The program')
        ],
        parts: [
          part('What the Python prints', [K.range(0, n).map(mine), [num('`Chair.sessions`', cls, [
            [java, form === 'right' ? null : 'That needs a line that writes into the class. Read the left side of the changed line.'],
            [start, 'Read the left side of the changed line. Which copy does it write into?'], [start + 1, side], [Math.max.apply(null, shown), 'Read the left side of the changed line. Which copy does it write into?'],
            [total, 'Look at line 3 of the class: where does the count start?'], [0, 'Look at line 3 of the class: where does the count start?'], [java - 1, form === 'right' ? 'Count the coins again.' : null]
          ].filter(function (w) { return w[1]; }))]], {
            show: [UML(K.range(0, n).map(object), 'In the Python at the end: what each chair keeps. The class keeps `sessions = ' + cls + '`.')],
            why: form === 'both' ? 'At its first coin a chair has no `sessions` of its own, so Python reads the ' + start + ' of the class, and writes ' + (start + 1) + ' into the chair. From then on the chair counts its own coins. The class stays at ' + start + '.'
              : form === 'left' ? 'The line reads the ' + start + ' of the class every time, and writes ' + (start + 1) + ' into the chair. Nothing writes into the class, so it stays at ' + start + '.'
                : 'The line writes into the class. No line writes a `sessions` into a chair, so `self.sessions` reads the one of the class. The line looks odd, and the count is right.'
          }),
          part('Numbers called `sessions` that the Python program keeps at the end', [[num('with the one of the class', copies, [
            [n + 1, form === 'right' ? 'Read the left side of the changed line. Does it write into a chair?' : 'Did the changed line run for every chair?'],
            [copies - 1, 'The class keeps its own as well.'], [n, form === 'right' ? 'Read the left side of the changed line. Does it write into a chair?' : 'Count the chairs that ran the changed line, and then the class.'],
            [1, 'To set `self.sessions`, Python writes into that one object.'], [total, 'That is the number of coins. How many copies of `sessions` are there?']
          ])]], { why: form === 'right' ? 'Only the class keeps one.' : 'The class keeps one, and so does each chair that took a coin: ' + list(names.filter(function (x, i) { return own[i] !== null; })) + '.' }),
          part('What the Java prints', [[num('on every line', java, [
            [start, 'In Java, `this.sessions` is the count of the class under another name.'], [total, 'Look at line 3 of the class: where does the count start?'],
            [start + Math.max.apply(null, took), 'A Java object keeps no copy of a static attribute. How many coins went into the row?'], [java - 1, 'Count the coins again.'], [java + n, 'Making a chair is not a session.']
          ])]], { why: 'A Java object keeps no copy of a static attribute, so `this.sessions` and `Chair.sessions` are one number.' })
        ]
      };
    }
  });

  // Q5: `minutes` is set through the name of a chair, through the class, or through both, in either order. Mixed: one chair (14 of
  // 60), the class alone (8: then both languages agree), the chair and then the class (14), the class and then the chair (12),
  // both chairs (12). In Java every such line sets the one number of the class, so the last one counts.
  kind('B3.1.3', {
    id: 'before', q: 5, land: 2, form: 'Predict', tag: 'the name before the dot', keeps: 'the class, in both languages',
    list: mix([[['a'], 14], [['class'], 8], [['a', 'class'], 14], [['class', 'a'], 12], [['a', 'b'], 12]]),
    make: function (r, way) {
      var m = r.pick([3, 4, 5, 6, 8, 10]), a = r.int(1, 2), b = 3 - a, to = r.sample([2, 3, 4, 5, 6, 8, 9, 10, 12].filter(function (x) { return x !== m; }), 2), sits = r.int(1, 2);
      var sets = way.map(function (w, i) { return [w === 'class' ? 'Chair' : 'chair' + (w === 'a' ? a : b), to[i]]; });
      var cls = m, own = { 1: null, 2: null }, java = m;
      sets.forEach(function (x) { if (x[0] === 'Chair') cls = x[1]; else own[x[0].slice(-1)] = x[1]; java = x[1]; });
      var lines = [newChair(1), newChair(2)].concat(sets.map(function (x) { var t = x[0] + '.minutes = ' + x[1]; return [t, t + ';']; }));
      var say = function (x) { return ['print(' + x + ')', 'System.out.println(' + x + ');']; }, at = lines.length + 1;      // at: the line that prints the minutes of chair 1
      lines = lines.concat([say('chair1.minutes'), say('chair2.minutes'), coin(sits), say('chair' + sits + '.left')]);
      var reads = function (c) { return own[c] === null ? cls : own[c]; }, set = sets.map(function (x) { return x[1]; });
      var look = 'To read `chair1.minutes`, Python looks in that object first, and then in its class. Write down what each of them holds.';
      var python = function (c) {
        return num('line ' + (at + c - 1) + ', `chair' + c + '.minutes`', reads(c), [
          [m, 'Line 2 of the class says ' + m + '. Did a later line write another number where Python looks for this one?'], [reads(3 - c), 'Read the name before each dot: this print asks for chair ' + c + '.'],
          [cls, 'Python looks in the object before it looks in the class. Did a line write a `minutes` into chair ' + c + '?'], [java, look.replace('chair1', 'chair' + c)], [0, 'That is what `left` starts with. This line prints `minutes`.']
        ].concat(set.map(function (x) { return [x, look.replace('chair1', 'chair' + c)]; })));
      };
      var javas = function (c) {
        return num('line ' + (at + c - 1) + ', `chair' + c + '.minutes`', java, [
          [m, 'In Java, which copy does a line that sets `minutes` write into? There is only one.'], [reads(c), 'A Java object cannot get a `minutes` of its own here. Which copy does the name `chair' + c + '.minutes` stand for?'], [0, 'That is what `left` starts with. This line prints `minutes`.']
        ].concat(set.map(function (x) { return [x, 'There is one `minutes` in Java, and two lines set it. Which of them runs last?']; })));
      };
      var object = function (c) { return { k: 'object', name: 'chair' + c, cls: 'Chair', rows: [['coins', c === sits ? '1' : '0'], ['left', String(c === sits ? cls : 0)]].concat(own[c] === null ? [] : [['minutes', String(own[c])]]), mark: own[c] === null ? [] : ['minutes'] }; };
      var mine = [1, 2].filter(function (c) { return own[c] !== null; }).map(function (c) { return 'chair ' + c; });
      return {
        spec: { minutes: m, lines: lines.map(function (x) { return x[0]; }) },
        stem: [
          P('Two new chairs are made. Then ' + (sets.length === 2 ? 'two lines set' : 'one line sets') + ' `minutes`, and a coin goes in. Work out what the program prints in Python, and what it prints in Java.'),
          P('Python\'s rule: to read `chair1.minutes`, Python looks in the object first, and then in its class. To set it, Python writes into that one object, and makes a new attribute there if it must.'),
          chair(today(m)), program(lines, 'The program')
        ],
        parts: [
          part('What the Python prints', [[python(1), python(2)], [num('line ' + (at + 3) + ', `chair' + sits + '.left`', cls, [
            own[sits] !== null ? [own[sits], 'Read `insert_coin`. Whose `minutes` does it add: the one of the chair, or the one of the class?'] : null,
            own[3 - sits] !== null ? [own[3 - sits], 'Read `insert_coin`. Whose `minutes` does it add?'] : null,
            [m, 'Did a line set the `minutes` of the class?'], [java, 'Read `insert_coin`. Whose `minutes` does it add?'], [0, 'The chair takes a coin before this print.'], [1, 'That is its coin. How many minutes does it add to `left`?'], [cls + m, 'The chair is new, so its `left` starts at 0.']
          ])]], {
            show: [UML([object(1), object(2)], 'In the Python at the end. The class keeps `minutes = ' + cls + '`.')],
            why: (mine.length ? 'Python wrote a new `minutes` into ' + mine.join(' and into ') + '. ' : 'The line names the class, so no chair has a `minutes` of its own. ') + '`insert_coin` adds `Chair.minutes`, the one of the class, whatever a chair keeps.'
          }),
          part('What the Java prints', [[javas(1), javas(2)], [num('line ' + (at + 3) + ', `chair' + sits + '.left`', java, [
            [cls, 'Which lines set the `minutes` of the class in Java?'], [m, 'Which lines set the `minutes` of the class in Java?'], [0, 'The chair takes a coin before this print.'], [1, 'That is its coin. How many minutes does it add to `left`?'], [java + m, 'The chair is new, so its `left` starts at 0.']
          ].concat(set.map(function (x) { return [x, 'Which line sets `minutes` last?']; })))]], {
            why: 'A Java object keeps no copy of a static attribute. There `chair1.minutes`, `chair2.minutes` and `Chair.minutes` are one number' + (sets.length === 2 ? ', and the last line that sets it counts.' : '.')
          })
        ]
      };
    }
  });

  // Q9: back from the screen to the moment when a helper set the next number back. The numbers of the bibs rise until then, fall
  // once and rise again. Mixed evenly: the helper's line ran between the first two bibs, between the last two, or after all three,
  // and the number that part (c) asks about was given out once, or twice, because an old bib keeps its number.
  kind('B3.1.3', {
    id: 'back', q: 9, land: 3, form: 'Gostan', tag: 'the direction', keeps: 'the class `Bib`',
    list: mix([[[0, 1], 10], [[0, 2], 10], [[1, 1], 10], [[1, 2], 10], [[2, 1], 10], [[2, 2], 10]]),
    make: function (r, way) {
      var start = r.pick([1, 1, 101, 201, 301]), to, when = way[0], copies = way[1], early, middle, late, next, known, ask, guard = 0;
      do {
        to = start + (r.bool(0.6) ? 0 : r.int(4, 9));
        early = start + r.int(3, 14);
        if (when === 0) { middle = to + r.int(1, 8); late = middle + r.int(2, 9); next = late + r.int(1, 5); known = early; }
        if (when === 1) { middle = early + r.int(3, 12); late = to + r.int(1, 8); next = late + r.int(1, 6); known = middle; }
        if (when === 2) { middle = early + r.int(2, 9); late = middle + r.int(2, 9); next = to + r.int(2, 12); known = late; }
        // a number that surely was given out before the helper's line: once more after it, or not
        ask = K.range(start, known + 1).filter(function (x) { return (x >= to && x < next) === (copies === 2); });
        if (++guard > 500) throw new Error('no bibs');
      } while (early < to || (when === 0 ? middle >= early - 1 : when === 1 ? late >= middle - 1 : next >= late) || !ask.length);
      ask = r.pick(ask);
      var O = ['between early and middle', 'between middle and late', 'after late'];
      var hint = 'Without the helper, each number on the screen is higher than the one above it. Where is that not so?';
      return {
        spec: { start: start, to: to, shown: [early, middle, late], next: next, ask: ask },
        stem: [
          P('Bibs for a race are given out at a table. A new bib takes the next number of the class, and the class adds 1. At one moment a helper set the next number back. Find out when, from what the screen shows.'),
          CODE('bib', start === 1 ? { cap: 'The class `Bib`' } : { cap: 'The class `Bib`', edits: [['    next_number = 1', '    next_number = ' + start]], java: [['int nextNumber = 1;', 'int nextNumber = ' + start + ';']] }),
          P('The helper ran `Bib.next_number = ' + to + '` once (in Java, `Bib.nextNumber = ' + to + ';`). Many bibs were made in all. The names `early`, `middle` and `late` stand for three of them, in the order in which they were made.'),
          TABLE(['at the end, the program prints', 'and the screen shows'], [['`early.number`', String(early)], ['`middle.number`', String(middle)], ['`late.number`', String(late)], ['the next number of the class', String(next)]])
        ],
        parts: [
          part('The moment of the helper\'s line, and the bibs made since then', [[pick('the line ran', O, O[when], O.map(function (o) { return [o, hint]; }))], [num('bibs made since then', next - to, [
            [next, 'The screen shows the number that the next bib will get. Which number did the first bib after the helper get?'], [next - to + 1, 'Nobody wears the next number yet.'],
            [next - to - 1, 'The first bib after the helper\'s line counts as well.'], [next - 1, 'From which number did the bibs start again?'], [late - to, 'That is for the numbers up to `late`. Look at the next number of the class.'],
            [next - start, 'From which number did the bibs start again?']
          ])]], { why: 'A bib keeps the number that it was given. So the numbers on the screen rise, and they fall once: there the line ran. Since then the bibs ' + to + ' to ' + (next - 1) + ' were made.' }),
          part('Bibs that were made before `early`', [[num('bibs', early - start, [
            [early, 'That counts `early` itself' + (start === 1 ? '.' : ', and the numbers do not start at 1.')], [early - 1, start === 1 ? null : 'The numbers do not start at 1. Look at line 2 of the class.'], [early - start + 1, 'That counts `early` itself.'],
            [early - to, 'The helper\'s line came later. With which number did the class start?'], [early - start - 1, 'Count from the first number of the class.']
          ].filter(function (w) { return w[1]; }))]]),
          part('Bibs that carry the number ' + ask, [[num('bibs', copies, [
            [3 - copies, copies === 2 ? 'The helper\'s line changes the next number, and no bib that is made. Did this number come up again?' : 'Which numbers have been given out since the helper\'s line? Is this one of them?'],
            [0, 'This number was given out before the helper\'s line. Can a bib lose its number?'], [3, 'The numbers were set back only once.']
          ])]], { why: copies === 2 ? 'The first ' + ask + ' was given out before the helper\'s line, and a second one after it. Setting the class back changes no bib.' : ask + ' was given out once. Since the helper\'s line, the numbers have gone from ' + to + ' to ' + (next - 1) + ' only.' })
        ]
      };
    }
  });

  // Q10: the test of the three facts on values of daily life. Each thing has two cases, and the case decides: the limit of a treadmill can be
  // static in one gym and not in another. Some cases carry a decoy: "every family pays the same" is about one pit, as "every car"
  // was about one charge zone, and a value that changes for all at once still needs one copy only. One of the four rows can be static
  // (18 of 60), or two (24), or three (18). tools/fresh/b3_0103.py keeps the same sentences, each with the values that two objects
  // need: change a sentence in both.
  var THINGS = [
    ['Treadmill', 'the longest run, in minutes', 'treadmills', 'The gym lets nobody run for more than 30 minutes, on any treadmill. At busy times it changes the limit for all of them.', 'At one treadmill, every runner gets the same time. The treadmills by the window stop after 20 minutes, and the others after 40.'],
    ['ChessClock', 'the minutes at the start', 'chess clocks', 'Every game of the tournament starts with 10 minutes for each player. Last year it was 15.', 'Two groups play in one hall. The clocks of the beginners start with 15 minutes, and the others with 10.'],
    ['Pit', 'the fee for an evening', 'barbecue pits', 'All the barbecue pits of the park cost the same. In December the fee goes up at every pit on the same day.', 'At one barbecue pit, every family pays the same. A pit with a shelter costs $8 more than a pit without one.'],
    ['Microscope', 'the strongest zoom', 'microscopes', 'The laboratory has one model of microscope only. Each of them makes things up to 400 times larger.', 'The old microscopes make things up to 400 times larger, and the new ones up to 1,000 times.'],
    ['SnookerTable', 'the price of an hour', 'snooker tables', 'An hour costs the same at every table of the club. After 6 p.m. the price goes up at all the tables.', 'At one table, every player pays the same. An hour at a new table costs $4 more than an hour at an old one.'],
    ['Kart', 'the top speed', 'go-karts', 'Before each race, the marshal sets one top speed for all the go-karts on the track.', 'Two kinds of go-kart share the track. Those for children stop at 20 km/h, and the others at 50 km/h.'],
    ['TennisTable', 'the minutes of a booking', 'table tennis tables', 'A booking lasts 30 minutes, whichever table of the hall it is for.', 'The table by the door may be booked for 60 minutes at a time, and the other tables for 30.'],
    ['Jar', 'the days between two waterings', 'glass jars', 'The club grows moss in glass jars, as small gardens. All the jars are watered on the same day, once in 14 days.', 'The club grows small gardens in glass jars. The jars with ferns get water every 7 days, and those with a cactus every 30 days.'],
    ['Pod', 'the minutes until the lamp goes off', 'study pods', 'In every study pod of the library, the lamp goes off 5 minutes after the last movement. The library set this once, for all the pods.', 'In a study pod the lamp goes off by itself. Each person who sits down sets the minutes for that pod.'],
    ['Skates', 'the price of hiring a pair', 'pairs of skates', 'At the ice rink, a pair of skates costs the same to hire in every size. On Mondays all the pairs cost less.', 'At the ice rink, hockey skates cost $2 more to hire than figure skates, in every size.']
  ];
  kind('B3.1.3', {
    id: 'whose', q: 10, land: 3, form: 'Can or not?', tag: 'the borderline case', keeps: 'the test: own copy, or one?',
    list: mix([[1, 18], [2, 24], [3, 18]]),
    make: function (r, statics) {
      var can = r.shuffle([0, 1, 2, 3]).slice(0, statics), rows = r.sample(THINGS, 4).map(function (t, i) { return { thing: t, can: can.indexOf(i) >= 0 }; });
      var asked, many = r.sample([4, 5, 6, 8, 9, 12, 15, 20], 2);
      do asked = r.sample([0, 1, 2, 3], 2).sort(); while (rows[asked[0]].can === rows[asked[1]].can && r.bool());      // most often one of each, and not always: part (b) tells nothing about part (a)
      var line = function (i) { return rows[i].thing[rows[i].can ? 3 : 4]; };
      var O = ['can', 'cannot'], can4 = function (i) {
        return pick('row ' + (i + 1) + ', `' + rows[i].thing[0] + '`', O, rows[i].can ? 'can' : 'cannot', [
          ['can', 'Look for two objects of this class that need different values at the same time.'], ['cannot', 'Is there a moment when two objects of this class need different values?']
        ]);
      };
      var copies = function (i, n) {
        return num('row ' + (i + 1) + ': ' + n + ' ' + rows[i].thing[2], rows[i].can ? 1 : n, [
          [rows[i].can ? n : 1, rows[i].can ? 'That many copies would all hold the same value. How many does a static attribute need?' : 'With one copy, every object of the class would have to use the same value.'],
          [2, rows[i].can ? 'Who keeps a static attribute, and how often?' : 'Two different values do not make two copies. Each object keeps its own, also where the values agree.'],
          [n + 1, rows[i].can ? 'The objects keep no copy of a static attribute.' : 'The class keeps no copy of an instance attribute.'], [0, 'The value must be kept somewhere.']
        ]);
      };
      return {
        spec: { rows: rows.map(function (x, i) { return [x.thing[0], x.thing[1], line(i)]; }), asked: asked.map(function (i, k) { return [i + 1, many[k]]; }) },
        stem: [
          P('Use this test on four classes: does each object need its own copy? If one copy serves all, the value can be static. Read each case to its end.'),
          TABLE(['row', 'class', 'the value', 'the case'], rows.map(function (x, i) { return [String(i + 1), '`' + x.thing[0] + '`', x.thing[1], line(i)]; }), null, true)
        ],
        parts: [
          part('Can the value be static?', [[can4(0), can4(1)], [can4(2), can4(3)]], {
            why: rows.map(function (x, i) { return 'Row ' + (i + 1) + ': ' + (x.can ? 'one copy serves all the ' + x.thing[2] + '.' : 'two of the ' + x.thing[2] + ' can need different values at the same time.'); }).join(' ')
          }),
          part('The copies of the value that the program keeps, when the value is static where it can be', [[copies(asked[0], many[0])], [copies(asked[1], many[1])]], { why: 'A static attribute has one copy, kept by the class. An instance attribute has a copy in every object, also where two of them hold the same value.' })
        ]
      };
    }
  });
});
