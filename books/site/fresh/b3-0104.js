/* The fresh questions of flat B3.1.4, Defining classes and creating objects. Only the page of this flat loads this script:
   see "Fresh questions" in site/README.md. tools/fresh/b3_0104.py answers each question again from the printed code. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, said = K.said, sameWidth = K.sameWidth, P = K.P, TABLE = K.TABLE, many = K.many;

  // the class of the flat, as its pages print it
  var CODE = K.listings('B3.1.4', {
    'class': ['class Ride:', '    def __init__(self, tune, seconds):', '        self.tune = tune', '        self.seconds = seconds', '        self.left = 0', '        self.coins = 0', '', '    def insert_coin(self):', '        self.coins = self.coins + 1', '        self.left = self.left + self.seconds', '', '    def tick(self, passed):', '        self.left = self.left - passed', '        if self.left < 0:', '            self.left = 0', '', '    def is_running(self):', '        return self.left > 0']
  }, {
    'class': ['class Ride {', '    String tune;', '    int seconds;', '    int left;', '    int coins;', '', '    Ride(String tune, int seconds) {', '        this.tune = tune;', '        this.seconds = seconds;', '        left = 0;', '        coins = 0;', '    }', '', '    void insertCoin() {', '        coins = coins + 1;', '        left = left + seconds;', '    }', '', '    void tick(int passed) {', '        left = left - passed;', '        if (left < 0) {', '            left = 0;', '        }', '    }', '', '    boolean isRunning() {', '        return left > 0;', '    }', '}']
  });
  function theClass() { return CODE('class', { fold: 'The class `Ride`, as the book prints it' }); }
  // lines that the page does not print, in both languages
  function BOTH(py, jv, cap) { var b = { t: 'code', lang: 'python', lines: py, java: { lines: jv } }; if (cap) b.cap = cap; return b; }

  // ---------- the three rides, and their calls ----------
  var TUNES = { rocket: 'Rasa Sayang', pony: 'Ikan Kekek', boat: 'Mo Li Hua' }, NAMES = ['rocket', 'pony', 'boat'];
  function makes(name, seconds) { return name + ' = Ride("' + TUNES[name] + '", ' + seconds + ')'; }
  function makesJ(name, seconds) { return 'Ride ' + name + ' = new Ride("' + TUNES[name] + '", ' + seconds + ');'; }
  // a call is 'coin' or the seconds of a tick
  function says(name, c) { return name + (c === 'coin' ? '.insert_coin()' : '.tick(' + c + ')'); }
  function saysJ(name, c) { return name + (c === 'coin' ? '.insertCoin();' : '.tick(' + c + ');'); }
  // one ride after one call. how: a slip, for the traps
  function after(ride, seconds, c, how) {
    if (c === 'coin') return { left: how === 'sets' ? seconds : ride.left + seconds, coins: ride.coins + 1 };
    return { left: how === 'below' ? ride.left - c : Math.max(0, ride.left - c), coins: ride.coins };
  }
  function runs(seconds, calls, how) { // a new ride after all of these calls
    return calls.reduce(function (ride, c) { return after(ride, seconds, c, how); }, { left: 0, coins: 0 });
  }
  function pair(ride) { return K.nf(ride.left) + ', ' + ride.coins; }

  // Q1. Outcomes that the sixty mix: the box after a call for another ride (nothing changes), a tick that meets the stop
  // at 0, a tick for a ride that has no seconds left, and a third ride that no line names, or that one line names.
  kind('B3.1.4', {
    id: 'rides', q: 1, land: 1, form: 'Trace', tag: 'the name before the dot', keeps: 'one class, three new rides', of: 60,
    make: function (r) {
      var who = r.shuffle(NAMES), A = who[0], B = who[1], C = who[2], secs = {}, calls, k, mid, tries = 0;
      r.sample([30, 40, 45, 50, 60, 70, 75, 80, 90], 3).forEach(function (s, i) { secs[NAMES[i]] = s; });
      var tickOf = function (left, big) { return left === 0 ? 5 * r.int(3, 8) : big ? left + 5 * r.int(1, 5) : 5 * r.int(2, Math.max(2, Math.floor(left / 5) - 2)); };
      var three = r.pick(['CTC', 'CTC', 'CTC', 'CCT', 'CCT', 'TCT', 'CTT']), third = r.next(), two = third < 0.25 ? r.pick(['CT', 'TC', 'CT', 'CC']) : 'C', one = third < 0.25 ? '' : third < 0.55 ? 'T' : 'C';
      var row = function (name, letters) { // the calls of one ride, with seconds for each tick
        var state = { left: 0, coins: 0 };
        return letters.split('').map(function (x) { var c = x === 'C' ? 'coin' : tickOf(state.left, r.bool(0.4)); state = after(state, secs[name], c); return [name, c]; });
      };
      var own = [row(A, three), row(B, two), row(C, one)];
      do { // the three rows in one, each in its own order
        var left = own.map(function (x) { return x.slice(); }), order = r.shuffle([0, 0, 0].concat(two.split('').map(function () { return 1; }), one.split('').map(function () { return 2; })));
        calls = order.map(function (i) { return left[i].shift(); });
        var states = [], now = {};
        NAMES.forEach(function (n) { now[n] = { left: 0, coins: 0 }; });
        calls.forEach(function (c) { now[c[0]] = after(now[c[0]], secs[c[0]], c[1]); states.push({ rocket: now.rocket, pony: now.pony, boat: now.boat }); });
        var can = [0, 1, 2, 3].filter(function (i) { return states[i][A].coins > 0 && pair(states[i][A]) !== pair(states[4][A]); });
        var others = can.filter(function (i) { return calls[i][0] !== A; });
        mid = others.length && r.bool(0.7) ? r.pick(others) : can.length ? r.pick(can) : -1;
        tries += 1;
      } while (mid < 0 && tries < 200);
      var at = function (i) { return 'line ' + (i + 4); }, upTo = function (i, name) { return calls.slice(0, i + 1).filter(function (c) { return c[0] === name; }).map(function (c) { return c[1]; }); };
      var box = function (name, i, label) { // the two blanks of one box, after line i + 4
        var right = states[i][name], mine = upTo(i, name), all = calls.slice(0, i + 1).map(function (c) { return c[1]; }), any = runs(secs[name], all), before = mine.length ? runs(secs[name], mine.slice(0, -1)) : right;
        var more = upTo(4, name).slice(mine.length);
        return [
          num(label + '`left`', right.left, [
            [runs(secs[name], mine, 'below').left, '`tick` does not let `left` stay below 0: read its `if`.'],
            [runs(secs[name], mine, 'sets').left, 'A coin adds to what is left. It does not set `left` to a new value.'],
            [any.left, 'Read the name in front of each dot, from line 4 to ' + at(i) + '. A call changes only the ride that it names.'],
            [before.left, 'One more call is for the ' + name + ' in those lines. Read the name in front of each dot.'],
            more.length ? [runs(secs[name], mine.concat(more[0])).left, 'Stop after ' + at(i) + ': the lines below it have not run yet.'] : null,
            [right.coins * secs[name], 'Time passes for the ' + name + ' too. Which lines with `tick` name it?']
          ]),
          num(label + '`coins`', right.coins, [
            [any.coins, 'Count only the coins whose line names the ' + name + '.'],
            [right.coins - 1, mine.some(function (c) { return c !== 'coin'; }) ? '`tick` takes seconds away. It does not touch `coins`.' : 'Read the first line of `insert_coin`.'],
            [right.coins + 1, 'Count only the coins whose line names the ' + name + ', from line 4 to ' + at(i) + '.']
          ])
        ];
      };
      var changed = 0, was = { left: 0, coins: 0 };
      calls.forEach(function (c, i) { if (pair(states[i][C]) !== pair(was)) changed += 1; was = states[i][C]; });
      var named = calls.filter(function (c) { return c[0] === C; }).length, lineC = calls.map(function (c) { return c[0]; }).indexOf(C);
      var last = changed ? 'One line names the ' + C + ', and its coin changes both values.' : named ? 'Line ' + (lineC + 4) + ' names the ' + C + ', but the ' + C + ' has no seconds left to take: `left` stays 0.' : 'No line names the ' + C + ', so its box stays as the constructor filled it.';
      var calm = calls[mid][0] !== A;
      return {
        spec: { seconds: NAMES.map(function (n) { return secs[n]; }), calls: calls, ask: [A, mid, B, C] },
        stem: [
          P('The technician has set new times. Lines 1 to 3 make the three rides, and five calls follow.'),
          BOTH(NAMES.map(function (n) { return makes(n, secs[n]); }).concat(calls.map(function (c) { return says(c[0], c[1]); })), NAMES.map(function (n) { return makesJ(n, secs[n]); }).concat(calls.map(function (c) { return saysJ(c[0], c[1]); }))),
          theClass()
        ],
        parts: [
          part('The box of `' + A + '`', [box(A, mid, 'after ' + at(mid) + ': '), box(A, 4, 'after line 8: ')]),
          part('The box of `' + B + '` at the end', [box(B, 4, '')]),
          part('Of lines 4 to 8, the lines that change a value of `' + C + '`', [[
            num('how many lines', changed, [
              [named, 'Line ' + (lineC + 4) + ' names the ' + C + '. Work out its `left` before that line and after it.'],
              [changed + 1, 'Read the name in front of each dot, from line 4 to line 8.'], changed ? [0, 'Read the name in front of each dot, from line 4 to line 8.'] : null,
              [5, 'A call changes only the ride that it names.']
            ])
          ]], {
            show: [TABLE(['after line', '`rocket`', '`pony`', '`boat`'], [['3', '0, 0', '0, 0', '0, 0']].concat(states.map(function (s, i) { return [String(i + 4)].concat(NAMES.map(function (n) { return pair(s[n]); })); })), 'Each pair is `left`, `coins`')],
            why: (calm ? 'L' + at(mid).slice(1) + ' names the ' + calls[mid][0] + ', so the box of the ' + A + ' stays as it was. ' : '') + last
          })
        ]
      };
    }
  });

  // Q4. Outcomes that the sixty mix: runs that end differently because one of them meets the stop at 0, runs that end
  // alike because neither meets it, and runs that lose the same.
  kind('B3.1.4', {
    id: 'order', q: 4, land: 2, form: 'Predict', tag: 'the order of three calls', keeps: 'the same three calls, in two orders', of: 60,
    make: function (r) {
      var name = r.pick(NAMES), secs = 5 * r.int(6, 18), orders, n, m, a, b, tries = 0, want = r.bool(0.65);
      var lost = function (calls) { // the seconds that tick was told to take and could not
        var ride = { left: 0, coins: 0 }, out = 0;
        calls.forEach(function (c) { if (c !== 'coin') out += Math.max(0, c - ride.left); ride = after(ride, secs, c); });
        return out;
      };
      do {
        if (r.bool(0.6)) { n = 5 * r.int(3, Math.floor(secs * 1.7 / 5)); orders = [['coin', 'coin', n], ['coin', n, 'coin'], [n, 'coin', 'coin']]; }
        else { n = 5 * r.int(2, Math.floor(secs * 0.9 / 5)); m = 5 * r.int(2, Math.floor(secs * 1.2 / 5)); orders = n === m ? [] : [['coin', n, m], [n, 'coin', m], [m, 'coin', n], [n, m, 'coin'], ['coin', m, n]]; }
        if (!orders.length) continue;
        orders = r.shuffle(orders); a = orders[0]; b = orders[1];
        tries += 1;
      } while (!a || ((lost(a) !== lost(b)) !== want && tries < 200));
      var endA = runs(secs, a), endB = runs(secs, b), lostA = lost(a), lostB = lost(b);
      var lines = function (calls) { return [makes(name, secs)].concat(calls.map(function (c) { return says(name, c); }), 'print(' + name + '.left, ' + name + '.coins)'); };
      var linesJ = function (calls) { return [makesJ(name, secs)].concat(calls.map(function (c) { return saysJ(name, c); }), 'System.out.println(' + name + '.left + " " + ' + name + '.coins);'); };
      var shows = function (label, calls, other) {
        var end = runs(secs, calls), two = function (left, coins) { return left + ' ' + coins; }, right = two(end.left, end.coins);
        var atTick = calls.filter(function (c, i) { return c !== 'coin' && c > runs(secs, calls.slice(0, i)).left; })[0], where = calls.indexOf(atTick);
        return said(label + ' shows', right, [
          [two(runs(secs, calls, 'below').left, end.coins), atTick != null ? 'Line ' + (where + 2) + ' lets ' + atTick + ' seconds pass. How many are left just before it, and what does `tick` do with a `left` below 0?' : 'Read the `if` of `tick`.'],
          [two(runs(secs, calls, 'sets').left, end.coins), 'A coin adds to what is left. It does not set `left` to a new value.'],
          [two(other.left, other.coins), 'That fits the other run. Follow the lines of this one in their order.'],
          [two(end.coins * secs, end.coins), 'Each `tick` takes seconds away.'],
          [two(end.left, end.coins - 1), '`tick` does not touch `coins`. Count the calls of `insert_coin`.'],
          [two(end.left, end.coins + 1), 'Count the calls of `insert_coin`.'],
          [end.left + ', ' + end.coins, 'The line has a space between its two numbers, and no comma.'],
          [end.left + ',' + end.coins, 'The line has a space between its two numbers, and no comma.'],
          [String(end.left), 'The last line prints two values.']
        ], true);
      };
      var gone = function (label, calls, right, other) {
        var total = calls.reduce(function (t, c) { return c === 'coin' ? t : t + c; }, 0), ticks = calls.filter(function (c) { return c !== 'coin'; }).length;
        var find = ticks === 1 ? 'How many seconds are left just before the `tick` of this run? Set them against the seconds that it is told to take.' : 'Before each `tick`, see how many seconds are left. Set them against the seconds that it is told to take.';
        return num(label, right, [[total, find], [other, find], [0, find], [Math.max(0, total - secs), find], [total - right, 'Those seconds were taken. How many could not be?'], [runs(secs, calls).left, 'That is the `left` at the end of this run.']]);
      };
      return {
        spec: { name: name, seconds: secs, a: a, b: b },
        stem: [
          P('Two runs make a new ride and give it the same three calls, in a different order.'),
          BOTH(lines(a), linesJ(a), 'Run A'), BOTH(lines(b), linesJ(b), 'Run B'), theClass()
        ],
        parts: [
          part('What the last line of each run shows', sameWidth([shows('run A', a, endB), shows('run B', b, endA)]).map(function (f) { return [f]; })),
          part('Seconds that `tick` was told to take away and could not, because `left` stops at 0', [[gone('in run A', a, lostA, lostB), gone('in run B', b, lostB, lostA)]], {
            show: [TABLE(['after line', 'run A', 'run B'], [0, 1, 2, 3].map(function (i) { return [String(i + 1), pair(runs(secs, a.slice(0, i))), pair(runs(secs, b.slice(0, i)))]; }), 'Each pair is `left`, `coins`')],
            why: 'Both runs have ' + many(endA.coins, 'coin', 'coins') + ' and the same ' + (a.filter(function (c) { return c !== 'coin'; }).length === 1 ? '`tick`' : 'two calls of `tick`') + '. ' +
              (lostA === lostB ? (lostA ? 'Each run has ' + lostA + ' seconds that could not be taken, so both end with the same `left`.' : 'Every `tick` finds the seconds that it takes, so the order changes nothing.') :
                'Run ' + (lostA > lostB ? 'A' : 'B') + ' has ' + Math.abs(lostA - lostB) + ' more seconds that could not be taken, so its `left` ends ' + Math.abs(lostA - lostB) + ' higher.')
          })
        ]
      };
    }
  });

  // Q5. Outcomes that the sixty mix: a number that has run from a constructor line or from a tick, a tick that came before
  // the first coin and took nothing, and a ride that no line names. Every question has one way only to fill its gaps.
  kind('B3.1.4', {
    id: 'boxes', q: 5, land: 2, form: 'Gostan', tag: 'the direction', keeps: 'four calls, three rides', of: 60,
    make: function (r, no) {
      var secs, calls, hide, lost, at, ends, tries = 0, fits, all = no % 4 === 0, early = no % 4 === 2;
      var end = function (times, row) {
        var now = {};
        NAMES.forEach(function (n) { now[n] = { left: 0, coins: 0 }; });
        row.forEach(function (c) { now[c[0]] = after(now[c[0]], times[c[0]], c[1]); });
        return now;
      };
      var same = function (x, y) { return NAMES.every(function (n) { return pair(x[n]) === pair(y[n]); }); };
      var ways = function () { // every way to fill the three names and the number, until there are two
        var out = [];
        for (var k = 0; k < 27 && out.length < 2; k++) {
          var names = [NAMES[k % 3], NAMES[Math.floor(k / 3) % 3], NAMES[Math.floor(k / 9)]], row = calls.map(function (c, i) { return hide.indexOf(i) < 0 ? c : [names[hide.indexOf(i)], c[1]]; });
          if (NAMES.some(function (n) { return row.filter(function (c) { return c[0] === n && c[1] === 'coin'; }).length !== ends[n].coins; })) continue;
          for (var v = 5; v <= 200 && out.length < 2; v += 5) {
            var times = { rocket: secs.rocket, pony: secs.pony, boat: secs.boat }, tried = row;
            if (lost === 'made') times[at] = v; else tried = row.map(function (c, i) { return i === at ? [c[0], v] : c; });
            if (same(end(times, tried), ends)) out.push([names, v]);
          }
        }
        return out;
      };
      do {
        secs = {}; r.sample([30, 40, 45, 50, 60, 70, 75, 80, 90], 3).forEach(function (s, i) { secs[NAMES[i]] = s; });
        var two = r.sample(NAMES, 2), third = NAMES.filter(function (n) { return two.indexOf(n) < 0; })[0], kinds = r.shuffle(['coin', 'coin', 'tick', r.pick(['coin', 'coin', 'tick'])]);
        calls = kinds.map(function (c) { var n = r.bool(0.15) ? third : r.pick(two); return [n, c === 'coin' ? 'coin' : 5 * r.int(2, 12)]; });
        if (all || early) { // one coin for each ride, or three coins for two rides and a tick with its name, after the coins of its ride or before them
          var who = r.shuffle(all ? NAMES : [two[0], two[1], r.pick(two)]), place = r.int(0, 3);
          calls = who.map(function (n) { return [n, 'coin']; });
          calls.splice(place, 0, [all ? r.pick(NAMES) : two[0], 5 * r.int(2, 12)]);
        }
        ends = end(secs, calls);
        hide = early ? [0, 1, 2, 3].filter(function (i) { return i !== place; }) : r.sample([0, 1, 2, 3], 3).sort();
        var ticks = [0, 1, 2, 3].filter(function (i) { return calls[i][1] !== 'coin'; }), coined = NAMES.filter(function (n) { return ends[n].coins > 0; });
        lost = early || r.bool() ? 'made' : 'tick';
        at = lost === 'made' ? r.pick(coined) : r.pick(ticks);
        tries += 1;
        fits = coined.length > 1 && new Set(calls.map(function (c) { return c[0]; })).size > 1 && ways().length === 1;
      } while (!fits && tries < 3000);
      var right = lost === 'made' ? secs[at] : calls[at][1], lineOf = lost === 'made' ? NAMES.indexOf(at) + 1 : at + 4, owner = lost === 'made' ? at : calls[at][0], box = ends[owner];
      var line = function (i, full, java) {
        var c = calls[i], name = full || hide.indexOf(i) < 0 ? c[0] : '___', what = !full && lost === 'tick' && i === at ? '___' : c[1];
        return java ? saysJ(name, what) : says(name, what);
      };
      var head = function (n, full, java) { var s = !full && lost === 'made' && n === at ? '___' : secs[n]; return java ? makesJ(n, s) : makes(n, s); };
      var program = function (full, cap) {
        return BOTH(NAMES.map(function (n) { return head(n, full); }).concat([0, 1, 2, 3].map(function (i) { return line(i, full); })), NAMES.map(function (n) { return head(n, full, true); }).concat([0, 1, 2, 3].map(function (i) { return line(i, full, true); })), cap);
      };
      var tick = ticks.length === 1 ? ticks[0] : -1, timed = tick < 0 ? '' : calls[tick][0], whole = timed && ends[timed].left === ends[timed].coins * secs[timed];
      var nameIn = function (i) {
        var c = calls[i], coin = c[1] === 'coin';
        return pick('the name in line ' + (i + 4), NAMES, c[0], NAMES.filter(function (n) { return n !== c[0]; }).map(function (n) {
          var b = ends[n];
          if (b.coins && coin && timed && i < tick && whole && n === timed) return [n, 'If a coin of the ' + n + ' came before the `tick`, some of its time would be gone. Does its box show that?'];
          if (b.coins && coin && timed && i > tick && whole && c[0] === timed) return [n, 'Line ' + (tick + 4) + ' lets time pass for one ride, and the box of that ride shows no time gone. So when did its coins go in?'];
          if (b.coins && coin && timed && i < tick && !whole && c[0] === timed) return [n, 'One box shows that time has passed for its ride. What must that ride have had before the `tick`?'];
          if (!b.coins) return [n, coin ? 'The box of the ' + n + ' shows 0 coins at the end. Did any coin go into it?' : 'The ' + n + ' never had a coin, so a `tick` takes nothing from it. Then which ride did this time pass for?'];
          if (coin) return [n, 'The box of the ' + n + ' shows ' + many(b.coins, 'coin', 'coins') + '. Try that name in this line, and set the three boxes against the lines.'];
          return [n, 'Try that name in this line. What would the box of the ' + n + ' show at the end?'];
        }));
      };
      var mine = calls.filter(function (c) { return c[0] === owner; }), ticked = mine.filter(function (c) { return c[1] !== 'coin'; }).reduce(function (t, c) { return t + c[1]; }, 0);
      var number = num('the number in line ' + lineOf, right, lost === 'made' ? [
        [box.left, ticked ? 'That is what is left at the end. Has any time passed for the ' + owner + '?' : 'That is what ' + box.coins + ' coins bought. What does one buy?'],
        [box.left + ticked, box.coins > 1 ? 'That is what ' + box.coins + ' coins bought. What does one buy?' : 'Which of the lines for the ' + owner + ' ran first?'],
        [box.left / box.coins, 'Has any time passed for the ' + owner + ' since its first coin?'],
        [box.coins, 'That is the count of its coins. The number in the line is what one coin buys, in seconds.']
      ] : [
        [box.left, 'That is what is left at the end. How many seconds did its coins buy?'],
        [secs[owner], 'That is what one coin buys on the ' + owner + '. How much of it is gone at the end?'],
        [box.coins * secs[owner], 'That is what its coins bought. How many of these seconds are left at the end?']
      ]);
      var steps = NAMES.filter(function (n) { return n !== owner; }).map(function (n) {
        var b = ends[n], t = calls.map(function (c, i) { return c[0] === n && c[1] !== 'coin' ? i + 4 : 0; }).filter(Boolean);
        return !b.coins ? 'The ' + n + ' has no coin.' : b.left === b.coins * secs[n] ? 'The ' + n + ' still has all the seconds of its ' + (b.coins === 1 ? 'coin' : b.coins + ' coins') + (t.length ? ': the `tick` in line ' + t[0] + ' came first and took nothing.' : '.') : 'The ' + n + ' has ' + b.left + ' of ' + b.coins * secs[n] + ' seconds left, so ' + (t.length && hide.indexOf(t[0] - 4) < 0 ? 'a coin of it came before the `tick` in line ' + t[0] : 'a `tick` is for it') + '.';
      });
      var full = box.coins * secs[owner], gone = full - box.left;
      steps.push(lost === 'made' ? (gone ? 'The ' + owner + ' has ' + box.left + ' seconds left and ' + gone + ' have passed, so its ' + (box.coins === 1 ? 'coin' : box.coins + ' coins') + ' bought ' + full + (box.coins === 1 ? '.' : ': one coin buys ' + right + '.') :
        'The ' + owner + ' has ' + box.left + ' seconds and ' + many(box.coins, 'coin', 'coins') + ', so one coin buys ' + right + '.') :
        'The ' + owner + ' has ' + box.left + ' of ' + full + ' seconds left, so ' + gone + ' have passed' + (gone === right ? '.' : ' in all.'));
      return {
        spec: { seconds: NAMES.map(function (n) { return lost === 'made' && n === at ? null : secs[n]; }), calls: calls.map(function (c, i) { return [hide.indexOf(i) < 0 ? c[0] : null, lost === 'tick' && i === at ? null : c[1]]; }), ends: NAMES.map(function (n) { return [ends[n].left, ends[n].coins]; }) },
        stem: [
          P('Rain got into the technician\'s notes. Three names and one number have run, and the notes show `___` in their places. The boxes show the three rides after line 7.'),
          program(false),
          K.UML(NAMES.map(function (n) { return { k: 'object', name: n, cls: 'Ride', rows: [['left', String(ends[n].left)], ['coins', String(ends[n].coins)]] }; })),
          theClass()
        ],
        parts: [
          part('The three names', hide.map(function (i) { return [nameIn(i)]; })),
          part('The number that has run', [[number]], { show: [{ t: 'code', lang: 'python', lines: program(true).lines, mark: hide.map(function (i) { return i + 4; }).concat(hide.indexOf(lineOf - 4) < 0 ? [lineOf] : []).sort(), cap: 'The notes before the rain' }], why: steps.join(' ') })
        ]
      };
    }
  });

  // Q8. One `self.` of the Python class, or one `this.` of the Java class, is missing. Outcomes that the sixty mix: a value
  // that stays as it was, an error at the first coin, a `null` or a 0 in Java, and a fault that this program does not show.
  var SELF = { 3: 'tune', 4: 'seconds', 5: 'left', 6: 'coins', 9: 'coins', 10: 'left', 13: 'left', 15: 'left' }, FAULTS = [];
  [[3, 4], [4, 5], [5, 4], [6, 4], [9, 7], [10, 6], [13, 7], [15, 7]].forEach(function (x) { for (var i = 0; i < x[1]; i++) FAULTS.push(['py', x[0], i]); });
  [[8, 8], [9, 8]].forEach(function (x) { for (var i = 0; i < x[1]; i++) FAULTS.push(['jv', x[0], i]); });
  // a new ride after each of these calls, in a class with this fault: a list of { left, coins }, or 'error' from the line that stops
  function faulty(line, seconds, calls) {
    var ride = { left: 0, coins: 0 }, out = [ride], stopped = false;
    calls.forEach(function (c) {
      var next = { left: ride.left, coins: ride.coins };
      if (c === 'coin') {
        if (line === 4 || line === 5 || line === 6) stopped = true;
        if (line !== 9) next.coins += 1;
        if (line !== 10) next.left += seconds;
      } else {
        if (line === 5) stopped = true;
        if (line !== 13) next.left -= c;
        if (next.left < 0 && line !== 15) next.left = 0;
      }
      ride = next;
      out.push(stopped ? 'error' : ride);
    });
    return out;
  }
  kind('B3.1.4', {
    id: 'noself', q: 8, land: 2, form: 'Sabo', tag: 'one name', bug: true, keeps: 'one class, one small word less', list: FAULTS,
    make: function (r, item) {
      var java = item[0] === 'jv', line = item[1], name = r.pick(NAMES), secs = 5 * r.int(7, 18), tune = TUNES[name], calls;
      var big = line === 15 ? item[2] > 1 : r.bool(0.3), less = function (left) { return 5 * r.int(2, Math.floor(left / 5) - 2); };
      calls = r.pick([['C', 'T', 'C'], ['C', 'T', 'C'], ['C', 'C', 'T'], ['C', 'T']]).slice();
      var left = 0;
      calls = calls.map(function (x) { var c = x === 'C' ? 'coin' : big ? left + 5 * r.int(1, 4) : less(left); left = after({ left: left, coins: 0 }, secs, c).left; return c; });
      var printed = CODE('class'), lines = (java ? printed.java.lines : printed.lines).slice(), whole = lines[line - 1], attr = java ? (line === 8 ? 'tune' : 'seconds') : SELF[line];
      var bad = whole.replace(java ? 'this.' : 'self.', '');
      lines[line - 1] = bad;
      var good = runs(secs, calls), states = java ? null : faulty(line, secs, calls), end = java ? null : states[states.length - 1];
      var two = function (ride) { return ride === 'error' ? 'an error' : K.nf(ride.left) + ' ' + ride.coins; }, jTwo = function (t, l) { return t + ' ' + l; };
      var goodSays = java ? jTwo(tune, good.left) : two(good), badSays = java ? (line === 8 ? jTwo('null', good.left) : jTwo(tune, 0)) : two(end);
      // the options: what the program would show with other faults, so that each of them can be right
      var others = java ? [goodSays, jTwo('null', good.left), jTwo(tune, 0), jTwo('null', 0)] : [goodSays].concat(r.shuffle([9, 10, 13, 15]).map(function (x) { var s = faulty(x, secs, calls); return two(s[s.length - 1]); }));
      var options = [badSays];
      others.concat(java ? [] : [two({ left: good.coins * secs, coins: 0 }), two({ left: 0, coins: 0 })]).forEach(function (o) { if (options.indexOf(o) < 0 && options.length < 3) options.push(o); });
      options = r.shuffle(options).concat('an error');
      options = options.filter(function (o, i) { return options.indexOf(o) === i; });
      if (options.length < 4) options = [two({ left: good.left, coins: 0 })].concat(options).filter(function (o, i, all) { return all.indexOf(o) === i; });
      var hidden = badSays === goodSays;
      var program = java ? [makesJ(name, secs)].concat(calls.map(function (c) { return saysJ(name, c); }), 'System.out.println(' + name + '.tune + " " + ' + name + '.left);') :
        [makes(name, secs)].concat(calls.map(function (c) { return says(name, c); }), 'print(' + name + '.left, ' + name + '.coins)');
      var w = whole.trim(), b = bad.trim(), word = java ? '`this.`' : '`self.`';
      var forms = java ? [w, w.slice(0, -1)] : line === 9 ? [w, 'self.coins += 1', 'self.coins = 1 + self.coins'] : line === 10 ? [w, 'self.left += self.seconds', 'self.left = self.seconds + self.left'] : line === 13 ? [w, 'self.left -= passed'] : [w];
      var value = w.split(' = ')[1].replace(';', ''), fromParameter = java || line === 3 || line === 4;
      var typed = K.typedCode('the line as it should be', forms, [
        [b, 'That is the line as it stands in this class. Which of its names should be the attribute of the object?'], java ? [b.slice(0, -1), 'That is the line as it stands in this class. Which of its names should be the attribute of the object?'] : null,
        fromParameter ? [(java ? 'this.' : 'self.') + attr + ' = ' + (java ? 'this.' : 'self.') + attr + (java ? ';' : ''), 'That gives the attribute its own value. The value must come from the parameter.'] : null,
        fromParameter ? [attr + ' = ' + (java ? 'this.' : 'self.') + attr + (java ? ';' : ''), 'The other way round: the attribute gets the value of the parameter.'] : null,
        java ? ['self.' + attr + ' = ' + attr, 'That is Python. Java calls the object `this`.'] : ['this.' + attr + ' = ' + value.replace(/self\./g, 'this.') + ';', 'That is Java. Python calls the object `self`, and writes no semicolon.'],
        !java && /self\./.test(value) ? ['self.' + attr + ' = ' + value.replace(/self\./g, ''), 'In Python every attribute needs its `self.`, on both sides of the `=`.'] : null,
        !java && /self\./.test(value) ? [attr + ' = ' + value.replace(/self\./g, ''), 'In Python every attribute needs its `self.`, on both sides of the `=`.'] : null,
        line === 13 ? ['self.left = self.left - self.passed', '`passed` is a parameter of `tick`, and no attribute, so it has no `self.` in front.'] : null
      ], w);
      typed.w = 'wide';
      var fine = function (n) {
        if (java) return n === 8 || n === 9 ? 'That line has its `this.`, and it needs one.' : 'In that line no parameter has the name of an attribute, so Java needs no `this.` there.';
        if (n === 3 || n === 4) return 'The name on the right of that `=` is the parameter, and a parameter has no `self.` in front.';
        if (n === 13) return 'The parameter `passed` has no `self.` in front. The other names of that line have theirs.';
        if (n === 2 || n === 12 || n === 8 || n === 17) return 'That line is a header. Its names are parameters, with no `self.` in front.';
        return 'In that line every attribute has its `self.` in front.';
      };
      var places = (java ? [8, 9, 10, 11, 15, 16, 20] : [2, 3, 4, 5, 6, 9, 10, 12, 13, 14, 15, 18]).filter(function (n) { return n !== line; });
      var whyNot = function (o) {
        if (o === 'an error') return java ? 'Java compiles the class. An attribute that no line sets holds 0 if it is an `int`, and `null` if it is a `String`.' : 'Python stops when a line reads an attribute that the object does not have. Is there such a line here?';
        if (badSays === 'an error') return 'Python stops when a line reads an attribute that the object does not have. After line 1, does the object have all that the next lines read?';
        if (o === goodSays) return 'That is what the class of the book shows. Which attribute does the line without its ' + word + ' no longer set?';
        if (hidden) return 'Does this program ever run the line that lost its ' + word + ', or read the attribute that it no longer sets?';
        return 'Follow the calls once more. Which attribute is no longer set, and which ones still are?';
      };
      var why = java ? (line === 8 ? '`tune = tune;` gives the parameter its own value. No line sets the attribute, so the ' + name + '\'s `tune` is `null`. Its seconds still count.' : '`seconds = seconds;` gives the parameter its own value. No line sets the attribute, so the ' + name + '\'s `seconds` is 0, and a coin adds 0 to `left`.') : {
        3: 'The object has no `tune`, and no line of this program asks for it. So the fault is there, and the program does not show it.',
        4: 'The object has no `seconds`. The first coin reads `self.seconds` in line 10 of the class, and Python stops there.',
        5: 'The object has no `left`. The first coin reads `self.left` in line 10 of the class, and Python stops there.',
        6: 'The object has no `coins`. The first coin reads `self.coins` in line 9 of the class, and Python stops there.',
        9: 'Line 9 puts the new count into a local name `coins`, which is gone when the call ends. The object\'s own `coins` stays 0.',
        10: 'Line 10 puts the new time into a local name `left`, which is gone when the call ends. A coin no longer adds to the object\'s own `left`.',
        13: 'Line 13 puts its result into a local name `left`, which is gone when the call ends. The object\'s own `left` does not go down.',
        15: hidden ? 'Line 15 runs only when `left` goes below 0, and here it never does. So the fault is there, and the program does not show it.' : 'Line 15 sets a local name `left` to 0. The object\'s own `left` stays below 0.'
      }[line];
      var cell = function (s) { return s === 'error' ? 'an error' : pair(s); };
      var table = java ? null : TABLE(['after line', 'the book\'s class', 'this class'], [''].concat(calls).map(function (c, i) {
        var s = states[i];
        return [String(i + 1), pair(runs(secs, calls.slice(0, i))), i === 0 && line === 5 ? 'no `left`' : i === 0 && line === 6 ? 'no `coins`' : i === 0 && line === 4 ? 'no `seconds`' : cell(s)];
      }).filter(function (row, i, all) { return i === 0 || all[i - 1][2] !== 'an error'; }), 'Each pair is `left`, `coins`');
      return {
        spec: { lang: item[0], line: line, bad: bad, name: name, seconds: secs, calls: calls },
        stem: [
          P('One ' + word + ' is missing from this ' + (java ? 'Java class: the gecko has been at it again. The class still compiles. ' : 'class: the gecko has been at it again. ') + 'The program under it makes a ride, calls its methods and shows two values.'),
          { t: 'code', lang: java ? 'java' : 'python', lines: lines, cap: java ? 'The class, in Java' : 'The class, in Python' },
          { t: 'code', lang: java ? 'java' : 'python', lines: program, cap: 'The program' }
        ],
        parts: [
          part('The line of the class that has lost its ' + word, [[num('its number', line, places.map(function (n) { return [n, fine(n)]; }))], [typed]]),
          part('What the last line of the program shows', [
            [said('with the class of the book', goodSays, [
              hidden ? null : badSays === 'an error' ? null : [badSays.replace('\u2212', '-'), 'That is for the class above. Take the line as it should be.'],
              java ? [String(good.left), 'The last line shows two values.'] : [good.left + ', ' + good.coins, 'The line has a space between its two numbers, and no comma.'],
              java ? [jTwo(tune, good.coins * secs), '`tick` takes seconds away.'] : [two({ left: good.coins * secs, coins: good.coins }), '`tick` takes seconds away.'],
              java ? [jTwo('"' + tune + '"', good.left), 'The screen shows a text without its quotes.'] : null,
              [(java ? tune + ' ' : '') + runs(secs, calls, 'below').left + (java ? '' : ' ' + good.coins), '`tick` does not let `left` stay below 0.']
            ], true)],
            [pick('with the class above', options, badSays, options.map(function (o) { return [o, whyNot(o)]; }))]
          ], java ? { why: why } : { show: [table], why: why })
        ]
      };
    }
  });

  // Q10. Two names that move. Outcomes that the sixty mix: a name that was given the other name's ride and stays there when
  // the other one moves, both names on one ride at the end, a coin through the ride's first name, and a ride that is made on the way.
  kind('B3.1.4', {
    id: 'moves', q: 10, land: 3, form: 'Trace', tag: 'a name that moves', keeps: 'names that move, and three coins', of: 60,
    make: function (r) {
      var NEW = 'new', rows, trail, ok, tries = 0, wantLink = r.bool(0.7), wantNew = r.bool(0.35), wantSame = r.bool(0.25), moves = r.pick([3, 3, 4]);
      // rows: [name, 'coin'], or [name, what it is given]: a ride, the other name, or NEW
      var follow = function (list, how) { // where the names are after each row, and the coins. how: a slip, for the traps
        var at = { rocket: 'rocket', pony: 'pony', boat: 'boat' }, coins = { rocket: 0, pony: 0, boat: 0, new: 0 }, out = [], tied = null;
        list.forEach(function (x) {
          var name = x[0], other = name === 'his' ? 'hers' : 'his', to = null;
          if (x[1] === 'coin') { to = at[name]; if (!(how === 'copy' && (name === 'his' || name === 'hers'))) coins[to] += 1; }
          else { at[name] = x[1] === NEW ? NEW : at[x[1]]; if (how === 'tied' && tied && x[1] !== other) at[other] = at[name]; if (x[1] === other) tied = true; }
          out.push({ his: at.his, hers: at.hers, to: to, coins: { rocket: coins.rocket, pony: coins.pony, boat: coins.boat, new: coins.new } });
        });
        return out;
      };
      do {
        var first = r.pick(['his', 'hers']), second = first === 'his' ? 'hers' : 'his', order = r.shuffle(['m', 'c', 'c', 'c'].concat(moves > 3 ? ['m'] : [])), now = {}, made = false;
        rows = []; ok = true;
        var set = function (name) {
          var other = name === 'his' ? 'hers' : 'his', can = NAMES.concat(now[other] ? [other, other] : [], wantNew && !made ? [NEW, NEW] : []).filter(function (x) { return (x === NEW ? NEW : now[x] || x) !== now[name]; }), x = r.pick(can);
          if (x === NEW) made = true;
          now[name] = x === NEW ? NEW : x === other ? now[other] : x;
          rows.push([name, x]);
        };
        set(first); if (r.bool(0.3)) { rows.push([first, 'coin']); order.splice(order.indexOf('c'), 1); } set(second);
        order.forEach(function (x) { if (x === 'm') set(r.pick(['his', 'hers'])); else rows.push([r.bool(0.18) ? r.pick(NAMES) : r.pick(['his', 'hers']), 'coin']); });
        trail = follow(rows);
        var end = trail[trail.length - 1], link = -1;
        rows.forEach(function (x, i) { // the other name's ride is given, the other name moves, and a coin goes in through the first
          if (x[1] !== 'his' && x[1] !== 'hers') return;
          var moved = false;
          for (var j = i + 1; j < rows.length; j++) { if (rows[j][0] === x[0] && rows[j][1] !== 'coin') break; if (rows[j][0] === x[1] && rows[j][1] !== 'coin') moved = true; if (moved && rows[j][0] === x[0] && rows[j][1] === 'coin') link = i; }
        });
        var idle = rows.some(function (x, i) { // a move that no later line uses, before the name moves again
          if (x[1] === 'coin') return false;
          for (var j = i + 1; j < rows.length; j++) { if (rows[j][0] === x[0] && rows[j][1] !== 'coin') return true; if (rows[j][0] === x[0] || rows[j][1] === x[0]) return false; }
          return false;
        });
        ok = (link >= 0) === wantLink && made === wantNew && (end.his === end.hers) === wantSame && !idle && rows[rows.length - 1][1] === 'coin' &&
          ['rocket', 'pony', 'boat', 'new'].filter(function (x) { return end.coins[x] > 0; }).length > 1 && rows.some(function (x) { return x[0] === 'his' && x[1] === 'coin'; }) && rows.some(function (x) { return x[0] === 'hers' && x[1] === 'coin'; });
        tries += 1;
      } while (!ok && tries < 5000);
      var seen = {};
      var text = function (x) { return x[1] === 'coin' ? x[0] + '.insert_coin()' : x[0] + ' = ' + (x[1] === NEW ? 'Ride("Suriram", 45)' : x[1]); };
      var lines = rows.map(text), linesJ = rows.map(function (x) {
        if (x[1] === 'coin') return x[0] + '.insertCoin();';
        var t = seen[x[0]] ? '' : 'Ride '; seen[x[0]] = true;
        return t + x[0] + ' = ' + (x[1] === NEW ? 'new Ride("Suriram", 45)' : x[1]) + ';';
      });
      var at = function (i) { return 'ine ' + (i + 1); }, OBJ = { rocket: 'the rocket', pony: 'the pony', boat: 'the boat', new: 'a new ride' }, options = [OBJ.rocket, OBJ.pony, OBJ.boat, OBJ.new];
      var newLine = rows.map(function (x) { return x[1]; }).indexOf(NEW), tied = follow(rows, 'tied').pop(), copies = follow(rows, 'copy').pop();
      var holds = function (name) {
        var lastSet = -1; rows.forEach(function (x, i) { if (x[0] === name && x[1] !== 'coin') lastSet = i; });
        return pick('`' + name + '` holds', options, OBJ[end[name]], ['rocket', 'pony', 'boat', 'new'].map(function (o) {
          if (o === 'new' && newLine < 0) return [OBJ[o], 'No line makes a ride here: only the name of the class, with brackets, makes one.'];
          if (o === tied[name]) return [OBJ[o], 'A line gives one of the names a ride, and the other name stays where it is. Which line is the last that gives `' + name + '` a ride?'];
          if (rows[lastSet][1] === 'his' || rows[lastSet][1] === 'hers') return [OBJ[o], 'L' + at(lastSet) + ' gives `' + name + '` the ride that `' + rows[lastSet][1] + '` holds at that moment. Which one is that?'];
          return [OBJ[o], 'Which line is the last that gives `' + name + '` a ride?'];
        }));
      };
      var count = function (n) {
        var right = end.coins[n], own = rows.filter(function (x) { return x[0] === n && x[1] === 'coin'; }).length;
        return num('`coins` of the ' + n, right, [
          [copies.coins[n], 'A line such as `his = rocket` makes no copy: a coin that goes in through `his` or `hers` goes into the ride that the name holds.'],
          [tied.coins[n], 'When one of the two names moves, the other one stays where it is. Follow `his` and `hers` line by line.'],
          [rows.filter(function (x) { return x[1] === 'coin' && end[x[0]] === n; }).length + own, 'Where is the name when the coin goes in? Its place at the end does not count.'],
          [right + 1, 'Take the lines with a coin one by one. Which ride does the name hold at that line?'], right ? [right - 1, 'Take the lines with a coin one by one. Which ride does the name hold at that line?'] : null
        ]);
      };
      var objects = ['rocket', 'pony', 'boat'].concat(newLine < 0 ? [] : ['new']), picture = { k: 'names', names: ['rocket', 'pony', 'boat', 'his', 'hers'], objects: objects.map(function (o) { return { name: null, cls: 'Ride', rows: [['coins', String(end.coins[o])]] }; }), to: [0, 1, 2, objects.indexOf(end.his), objects.indexOf(end.hers)], cap: 'after l' + at(rows.length - 1) };
      var cell = function (o) { return o === undefined ? '' : o === 'new' ? 'the new ride' : 'the ' + o; };
      var why = link >= 0 ? 'L' + at(link) + ' gives `' + rows[link][0] + '` the ride that `' + rows[link][1] + '` holds at that moment. When `' + rows[link][1] + '` moves later, `' + rows[link][0] + '` stays.' : 'A coin goes into the ride that the name holds at that moment. A name that moves takes no coin with it.';
      return {
        spec: { lines: lines },
        stem: [
          P('The boy of six has a favourite ride, and now his sister has one too. The names `his` and `hers` hold them. Before line 1 there are three new rides, held by the names `rocket`, `pony` and `boat`.'),
          BOTH(lines, linesJ)
        ],
        parts: [
          part('After the last line', [[holds('his')], [holds('hers')]]),
          part('The coins at the end', [['rocket', 'pony', 'boat'].map(count)]),
          part('The `Ride` objects that have been made, with the first three', [[num('how many', newLine < 0 ? 3 : 4, [
            [5, 'There are five names. Is each name a ride of its own?'],
            newLine < 0 ? [4, 'A new name is not a new ride. Which line calls `Ride(...)`?'] : [3, 'Look for a line that calls `Ride(...)`.'],
            [newLine < 0 ? 2 : 1, 'Count the three rides that were there before line 1 as well.']
          ])]], {
            show: [TABLE(['line', '`his`', '`hers`', 'the coin goes into'], trail.map(function (t, i) { return [String(i + 1), cell(t.his), cell(t.hers), t.to ? cell(t.to) : '']; })), K.UML([picture])],
            why: why
          })
        ]
      };
    }
  });

  // Q9. Fish of the class Betta. Outcomes that the sixty mix: equal values in two fish (and == says no), a second name for
  // one fish (and == says yes), fish that come to be equal by growing, and one, two or three fish behind three names.
  var FISH = { name: 'Betta', abstract: false, attrs: [{ sign: '+', text: 'colour : String', static: false }, { sign: '+', text: 'months : int', static: false }], ops: [{ sign: '+', text: 'Betta(colour : String, months : int)', static: false }, { sign: '+', text: 'grow() : void', static: false }] };
  kind('B3.1.4', {
    id: 'fish', q: 9, land: 3, form: 'Predict', tag: 'the class', keeps: 'fish that look alike', of: 60,
    make: function (r, no) {
      var ABC = ['a', 'b', 'c'], make, grows, to, fish, tries = 0, ok, one = no % 10 === 0, alike = !one && r.bool(0.75);
      do {
        // what each name gets: a fish of its own [colour, months], or the name whose fish it gets
        var colour = r.pick(['red', 'blue', 'white']), age = 3 + no % 7, own = function () { return [r.bool(0.8) ? colour : r.pick(['red', 'blue', 'white']), age + r.pick([0, 0, 0, -1, 1])]; };
        make = [[colour, age], r.bool(0.7) ? own() : 'a', r.bool(0.65) ? r.pick(['a', 'b', 'b']) : own()];
        if (one) make = [make[0], 'a', r.pick(['a', 'b'])];
        grows = []; for (var g = r.pick([1, 2, 2, 3]); g > 0; g--) grows.push(r.pick(ABC));
        fish = []; to = [];
        make.forEach(function (m, i) { if (typeof m === 'string') to.push(to[ABC.indexOf(m)]); else { fish.push({ colour: m[0], months: m[1] }); to.push(fish.length - 1); } });
        grows.forEach(function (n) { fish[to[ABC.indexOf(n)]].months += 1; });
        var twins = [[0, 1], [1, 2], [0, 2]].some(function (p) { var x = fish[to[p[0]]], y = fish[to[p[1]]]; return x !== y && x.months === y.months && x.colour === y.colour; });
        ok = one || twins === alike && (fish.length === 2 || r.bool(fish.length === 3 ? 0.35 : 0.3));
        tries += 1;
      } while (!ok && tries < 400);
      var months = to.map(function (i) { return fish[i].months; }), n = 3 + grows.length + 1;
      var born = function (i, java) { var m = make[i], x = typeof m === 'string' ? m : (java ? 'new ' : '') + 'Betta("' + m[0] + '", ' + m[1] + ')'; return (java ? 'Betta ' : '') + ABC[i] + ' = ' + x + (java ? ';' : ''); };
      var lines = [born(0), born(1), born(2)].concat(grows.map(function (x) { return x + '.grow()'; }), 'print(a.months, b.months, c.months)');
      var linesJ = [born(0, true), born(1, true), born(2, true)].concat(grows.map(function (x) { return x + '.grow();'; }), 'System.out.println(a.months + " " + b.months + " " + c.months);');
      var start = make.map(function (m, i) { while (typeof m === 'string') m = make[ABC.indexOf(m)]; return m[1]; });
      var single = start.map(function (v, i) { return v + grows.filter(function (x) { return x === ABC[i]; }).length; });   // as if each name had a fish of its own
      var second = make.map(function (m, i) { return typeof m === 'string' ? i : -1; }).filter(function (i) { return i >= 0; });   // the lines that make no fish
      var shared = function () { return 'Count the fish first, and not the names. Line ' + (second[0] + 1) + ' makes no fish: which one does it give to `' + ABC[second[0]] + '`?'; };
      var sameFish = function (i, j) {
        var one = to[i] === to[j], k = one ? (typeof make[j] === 'string' ? j : i) : 0, x = fish[to[i]], y = fish[to[j]];
        return pick('`' + ABC[i] + ' == ' + ABC[j] + '`', ['True', 'False'], one ? 'True' : 'False', [one ? ['False', 'Line ' + (k + 1) + ' makes no fish. Which fish does it give to `' + ABC[k] + '`?'] :
          ['True', x.months === y.months && x.colour === y.colour ? 'The values are equal. Do the two names hold one fish, or two that look alike?' : 'Do the two names hold one fish? Look at the lines that give each name its fish.']]);
      };
      var calls = fish.length, whys = [(calls === 1 ? 'One line calls `Betta(...)`, so there is one fish.' : ['', '', 'Two', 'Three'][calls] + ' lines call `Betta(...)`, so there are ' + ['', '', 'two', 'three'][calls] + ' fish.')];
      if (second.length) whys.push('What grows through one name of a fish shows through its other name too.');
      whys.push('`==` asks whether two names hold the same object' + (alike ? ', and equal values do not make two fish one.' : '.'));
      return {
        spec: { lines: lines },
        stem: [
          P('The fish stall again: one fish to a jar, and the class `Betta`. A call of `grow` adds 1 to `months`. This program runs.'),
          BOTH(lines, linesJ), K.UML([{ k: 'class', d: FISH }])
        ],
        parts: [
          part('The jars that the stall needs for these fish', [[num('jars', calls, [
            [3, 'Three names are not always three fish. Which lines call `Betta(...)`?'],
            [1, 'Each `Betta(...)` makes a new fish, even when the values are the same.'], calls === 3 ? [2, 'Each `Betta(...)` makes a new fish, even when the values are the same.'] : null, [2, 'Count the lines that call `Betta(...)`.'], [n, 'Count the fish, and not the lines.']
          ])]]),
          part('What line ' + n + ' shows', [[said('the line', months.join(' '), [
            [single.join(' '), second.length ? shared() : 'Which fish does each call of `grow` name?'],
            [start.join(' '), 'Each call of `grow` adds 1 to one fish.'],
            [start.map(function (v) { return v + grows.length; }).join(' '), 'A call of `grow` lets one fish grow. Which name stands in front of the dot?'],
            [months.join(', '), 'The line has a space between its numbers, and no comma.'], [months.join(','), 'The line has a space between its numbers, and no comma.']
          ], true)]]),
          part('After the last line, for a class like this one (Java writes `true` and `false`)', [[sameFish(0, 1), sameFish(1, 2), sameFish(0, 2)]], {
            show: [K.UML([{ k: 'names', names: ABC, objects: fish.map(function (f) { return { name: null, cls: 'Betta', rows: [['colour', '"' + f.colour + '"'], ['months', String(f.months)]] }; }), to: to, cap: 'after line ' + n }])],
            why: whys.join(' ')
          })
        ]
      };
    }
  });

  // Q11. One method and two objects: the pail that pours, and the pail that it is given. Outcomes that the sixty mix: a pail
  // poured into itself (its fish are gone), the same through a second name, a second name that does no harm, a pour from an
  // empty pail, and pours that lose nothing.
  var PAIL = ['class Pail:', '    def __init__(self, fish):', '        self.fish = fish', '', '    def pour_into(self, other):', '        other.fish = other.fish + self.fish', '        self.fish = 0'];
  var PAIL_J = ['class Pail {', '    int fish;', '', '    Pail(int fish) {', '        this.fish = fish;', '    }', '', '    void pourInto(Pail other) {', '        other.fish = other.fish + fish;', '        fish = 0;', '    }', '}'];
  kind('B3.1.4', {
    id: 'pails', q: 11, land: 3, form: 'Trace', tag: 'the argument', keeps: 'one method with two lines', of: 60,
    make: function (r, no) {
      var mode = no % 3, pails = ['red', 'blue', 'green'].slice(0, r.bool(0.6) ? 3 : 2), start, second, from, pours, tries = 0, ok;
      var holds = function (n) { return n === 'mine' ? second : n; };
      // the fish under each name after the first `count` pours. how: the slips that the traps are made of
      var after = function (count, how) {
        var now = {}, key = function (n) { return how === 'copy' ? n : holds(n); };
        pails.forEach(function (p) { now[p] = start[p]; });
        for (var i = 0; i <= count; i++) {
          if (how === 'copy' && second && i === from) now.mine = now[second];
          if (i === count) break;
          var a = key(pours[i][0]), b = key(pours[i][1]), f = now[a], t = now[b];
          if (a === b) now[a] = how === 'safe' ? f : how === 'twice' || how === 'keep' ? 2 * f : 0;
          else if (how === 'back') { now[a] = f + t; now[b] = 0; }
          else { now[b] = how === 'over' ? f : f + t; now[a] = how === 'keep' ? f : 0; }
        }
        return now;
      };
      var total = function (now) { return K.sum(pails.map(function (p) { return now[p]; })); };
      var self = function (x) { return holds(x[0]) === holds(x[1]); };
      do {
        start = {}; r.sample([2, 3, 4, 5, 6, 7, 8, 9], pails.length).forEach(function (n, i) { start[pails[i]] = n; });
        if (pails.length === 3 && r.bool(0.3)) start.green = 0;
        second = mode === 2 ? r.pick(pails) : '';
        pours = []; for (var i = mode === 1 || r.bool(0.2) ? 3 : 2; i > 0; i--) pours.push(r.sample(pails, 2));
        var at = r.int(0, pours.length - 1), own = r.pick(pails), next = r.pick(pails.filter(function (p) { return p !== second; }));
        if (mode === 0) pours[at] = [own, own];
        if (mode === 2) pours[at] = r.pick(no % 2 ? [[second, 'mine'], ['mine', second]] : [['mine', next], [next, 'mine']]);
        from = second ? r.int(0, at) : 0;   // the line `mine = ...` comes before this pour
        var states = [0, 1, 2, 3].slice(0, pours.length + 1).map(function (n) { return after(n); });
        var moved = pours.filter(function (p, i) { return !self(p) && states[i][holds(p[0])] > 0; }).length, idle = pours.filter(function (p, i) { return states[i][holds(p[0])] === 0; }).length;
        ok = moved > 0 && idle < 2 && (idle === 0 || r.bool(0.5)) && pair2(states[pours.length]) !== pair2(states[pours.length - 1]);
        tries += 1;
      } while (!ok && tries < 400);
      function pair2(now) { return pails.map(function (p) { return now[p]; }).join(','); }
      var lines = [], linesJ = [], lineOf = [];
      pails.forEach(function (p) { lines.push(p + ' = Pail(' + start[p] + ')'); linesJ.push('Pail ' + p + ' = new Pail(' + start[p] + ');'); });
      pours.forEach(function (x, i) {
        if (second && i === from) { lines.push('mine = ' + second); linesJ.push('Pail mine = ' + second + ';'); }
        lines.push(x[0] + '.pour_into(' + x[1] + ')'); linesJ.push(x[0] + '.pourInto(' + x[1] + ');');
        lineOf.push(lines.length);
      });
      var special = pours.map(function (x, i) { return self(x) || x.indexOf('mine') >= 0 ? i : -1; }).filter(function (i) { return i >= 0; });
      var k = special.length && r.bool(0.75) ? special[0] : r.int(0, pours.length - 1), call = pours[k], mid = pours.length - 1, end = pours.length;
      var said = function (p) { return 'the ' + p + ' pail'; }, options = pails.map(said).concat('a new pail');
      var which = function (label, name, where) {
        return pick(label, options, said(holds(name)), options.map(function (o) {
          return [o, o === 'a new pail' ? 'A parameter is a name, and a name is no new pail: only a call of `Pail(...)` makes one.' : 'Which name stands ' + where + ' in line ' + lineOf[k] + (name === 'mine' ? ', and which pail does it hold?' : '?')];
        }));
      };
      var selfLine = pours.map(function (x, i) { return self(x) ? i : -1; }).filter(function (i) { return i >= 0; });
      var count = function (p, n) {
        var by = function (how) { return after(n, how)[p]; }, hits = selfLine.length && selfLine[0] < n && holds(pours[selfLine[0]][0]) === p;
        return num('`' + p + '.fish` ' + (n === end ? 'at the end' : 'after line ' + lineOf[n - 1]), after(n)[p], [
          hits ? [by('safe'), 'In line ' + lineOf[selfLine[0]] + ' both names of the method hold one pail. Run its two lines on that pail, one after the other.'] : null,
          hits ? [by('twice'), 'The first line of the method doubles the fish of that pail. Then the second line runs too.'] : null,
          second ? [by('copy'), '`mine = ' + second + '` makes no copy. What goes in or out through `mine` goes in or out of the ' + second + ' pail.'] : null,
          [by('back'), 'Which pail pours: the one in front of the dot, or the one in the brackets? The last line of the method tells.'],
          [by('keep'), 'The last line of the method runs too: it empties the pail that pours.'],
          [by('over'), 'The first line of the method adds. What happens to the fish that are there already?'],
          [start[p], 'That is the number at the start. Has this pail poured, or taken any fish, since then?'],
          [0, 'Does any call up to here name this pail?'],
          n === end ? [after(mid)[p], 'That is the number before the last line. What does the last line change?'] : [after(end)[p], 'That is the number after a later line.']
        ]);
      };
      var all = total(start), left = total(after(end)), lost = all - left, big = selfLine.length ? after(selfLine[0])[holds(pours[selfLine[0]][0])] : 0, one = selfLine.length ? holds(pours[selfLine[0]][0]) : '';
      var why = !selfLine.length ? 'Each call takes the fish out of one pail and puts them into another, so there are ' + all + ' fish from start to end.' + (second ? ' `mine` is a second name for the ' + second + ' pail.' : '') :
        'In line ' + lineOf[selfLine[0]] + ' `self` and `other` hold one pail, the ' + one + ' one. ' + (big ? 'The first line of the method doubles its ' + big + ' fish to ' + 2 * big + ', and the second line sets the same pail to 0, so ' + big + ' fish are gone.' : 'It was empty at that moment, so no fish is lost.');
      var names = pails.concat(second ? ['mine'] : [], ['self', 'other']);
      return {
        spec: { cls: PAIL, lines: lines, ask: lineOf[k], mid: lineOf[mid - 1] },
        stem: [
          P('Longkang fishing at a fish farm: the brother has the red pail, and his sister has the blue one.' + (pails.length === 3 ? ' Their cousin has the green one.' : '') + ' The program pours fish from pail to pail.'),
          BOTH(PAIL, PAIL_J, 'The class'), BOTH(lines, linesJ, 'The program')
        ],
        parts: [
          part('While the call in line ' + lineOf[k] + ' runs (Java writes `this` for `self`)', [[which('`self` holds', call[0], 'in front of the dot'), which('`other` holds', call[1], 'in the brackets')]]),
          part('The fish in each pail', [pails.map(function (p) { return count(p, mid); }), pails.map(function (p) { return count(p, end); })]),
          part('The number of fish that the program has lost', [[num('fish', lost, lost ? [
            [0, 'Add up the fish at the start, and the fish at the end. Are the two numbers equal?'],
            [2 * big, 'That is what the pail holds after the first line of the method. How many fish were in it before the call?'],
            [left, 'That is the number of fish at the end. How many were there at the start?'], [all, 'That is the number of fish at the start. Some of them are still in a pail.']
          ] : [
            [after(mid)[holds(pours[mid][0])], 'The last call moves these fish. Are they in a pail at the end?'],
            [start[holds(pours[0][0])], 'Line ' + lineOf[0] + ' moves these fish. Are they in a pail after it?'],
            [all, 'That is the number of fish at the start. Add up the fish at the end.']
          ])]], {
            show: [
              TABLE(['after line'].concat(pails, 'in all'), [[String(pails.length)].concat(pails.map(function (p) { return String(start[p]); }), String(all))].concat(pours.map(function (x, i) {
                var s = after(i + 1);
                return [String(lineOf[i])].concat(pails.map(function (p) { return String(s[p]); }), String(total(s)));
              })), 'The fish in each pail'),
              K.UML([{ k: 'names', names: names, objects: pails.map(function (p) { return { name: null, cls: 'Pail', rows: [['fish', String(after(k + 1)[p])]] }; }),
                to: names.map(function (n) { return pails.indexOf(holds(n === 'self' ? call[0] : n === 'other' ? call[1] : n)); }), cap: 'line ' + lineOf[k] + ': the names while the call runs, and the fish after it' }])
            ],
            why: why
          })
        ]
      };
    }
  });

  // Q12. A loop over a list of rides, with one line to write. Seven jobs take turns: two that add up or count, one that
  // compares coins, two that keep a ride, and two that change every ride or some. Outcomes that the sixty mix: a ride that
  // leaves the list and changes what the loop shows or does not, and a coin through an index that does or does not.
  kind('B3.1.4', {
    id: 'row', q: 12, land: 3, form: 'Zhng it', tag: 'the caller', keeps: 'three rides in a list, and one loop', of: 60,
    make: function (r, no) {
      var job = ['left', 'still', 'least', 'pass', 'more', 'most', 'treat'][(no - 1) % 7], row = r.shuffle(NAMES), noon, limit = r.int(2, 6), passed = 5 * r.int(2, 6), tries = 0, ok;
      var count = job === 'still' || job === 'more', keeps = job === 'least' || job === 'most', changes = job === 'pass' || job === 'treat', gone, taker = r.int(0, 2), removes = r.bool();
      var copy = function (s) { var c = {}; NAMES.forEach(function (n) { c[n] = { seconds: s[n].seconds, left: s[n].left, coins: s[n].coins }; }); return c; };
      // one run of the program over the rides of `names`: what it shows, a row of the trace for each turn, and the rides at the end
      var run = function (state, names) {
        var now = copy(state), turns = [], box = 0, best = names[0];
        names.forEach(function (n) {
          var x = now[n], is = x.left > 0, was = x.left;
          if (job === 'left') box += x.left;
          if (job === 'still' && !is) box += 1;
          if (job === 'more' && x.coins > limit) box += 1;
          if (job === 'least' && x.left < now[best].left) best = n;
          if (job === 'most' && x.left > now[best].left) best = n;
          if (job === 'pass') x.left = Math.max(0, x.left - passed);
          if (job === 'treat' && !is) { x.coins += 1; x.left += x.seconds; }
          turns.push(['the ' + n].concat(job === 'left' ? [String(was), String(box)] : job === 'still' ? [is ? 'True' : 'False', String(box)] : job === 'more' ? [String(x.coins), String(box)] :
            keeps ? [String(was), 'the ' + best] : job === 'pass' ? [String(was), String(x.left)] : [is ? 'True' : 'False', String(x.coins)]));
        });
        var three = function (key) { return NAMES.map(function (n) { return now[n][key]; }); };
        return { shows: keeps ? TUNES[best] : job === 'pass' ? three('left').join(' ') : job === 'treat' ? three('coins').join(' ') : box, turns: turns, end: now };
      };
      var first, second, start;
      do {
        noon = {};
        NAMES.forEach(function (n) {
          var seconds = 5 * r.int(6, 18), coins = r.bool(0.1) ? 0 : r.int(1, 9), still = coins === 0 || r.bool(count || job === 'treat' ? 0.45 : 0.2);
          noon[n] = { seconds: seconds, left: still ? 0 : 5 * r.int(1, Math.floor(Math.min(seconds * coins, 90) / 5)), coins: coins };
        });
        gone = r.pick(NAMES);
        first = run(noon, row);
        if (!removes) { start = copy(first.end); start[row[taker]].coins += 1; start[row[taker]].left += start[row[taker]].seconds; }
        second = removes ? run(noon, row.filter(function (n) { return n !== gone; })) : run(start, row);
        var lefts = NAMES.map(function (n) { return noon[n].left; }), stand = lefts.filter(function (x) { return x === 0; }).length;
        ok = new Set(NAMES.map(function (n) { return noon[n].coins; })).size === 3 && (!keeps || (new Set(lefts).size === 3 && (removes || new Set(NAMES.map(function (n) { return start[n].left; })).size === 3))) &&
          stand < 3 && (job !== 'treat' || stand > 0) && (job !== 'pass' || lefts.some(function (x) { return x > passed; })) && (job !== 'left' || stand < 2);
        tries += 1;
      } while (!ok && tries < 2000);
      var J = function (s) { return s.replace(/is_running/g, 'isRunning').replace(/insert_coin/g, 'insertCoin').replace(/\bnot /g, '!'); };
      // the line to write, and what is said of the slips. A test is given by its condition, any other line by its words
      var test = count || job === 'least', typed, wrong, hint = {
        row: '`row` is the whole list. Which name holds one ride at a time?', one: 'The loop looks at each ride in turn. Which name holds one ride at a time?', bare: 'Whose? The name of the object and a dot stand in front.',
        Ride: 'With a capital letter, that is the class. Which name holds one ride at a time?', self: '`self` is a name inside the class. Which name holds one ride at a time?', call: 'Without its brackets the method is not called.'
      };
      if (job === 'left') {
        typed = ['total = total + ride.left', 'total += ride.left', 'total = ride.left + total'];
        wrong = [['total = total + ride.coins', 'That adds up the coins. Which attribute holds the seconds left?'], ['total = total + 1', 'That counts the rides. Which attribute holds the seconds left?'], ['total = ride.left', 'That keeps the last ride only. What must stay in `total` from ride to ride?'],
          ['total + ride.left', 'That works out a sum and keeps it nowhere. Give it back to `total`.'], ['total = total + left', hint.bare], ['total += left', hint.bare], ['total = total + row.left', hint.row], ['total = total + Ride.left', hint.Ride], ['total = total + self.left', hint.self], ['total = total + ride.seconds', 'That is what one coin buys. Which attribute holds the seconds left?']]
          .concat(NAMES.map(function (n) { return ['total = total + ' + n + '.left', hint.one]; }));
      } else if (job === 'still') {
        typed = ['not ride.is_running()', 'ride.is_running() == False', 'not (ride.is_running())', 'ride.is_running() != True'];
        wrong = [['ride.is_running()', 'That finds the rides that still move. Which word turns a test round?'], ['not ride.is_running', hint.call], ['not is_running(ride)', 'A method is called on its object: the name of the object, a dot, then the method.'], ['not row.is_running()', hint.row], ['not self.is_running()', hint.self], ['not Ride.is_running()', hint.Ride],
          ['ride.left == 0', 'That works. The question asks for the method: let the ride answer for itself.'], ['ride.left <= 0', 'That works. The question asks for the method: let the ride answer for itself.'], ['not is_running()', hint.bare]].concat(NAMES.map(function (n) { return ['not ' + n + '.is_running()', hint.one]; }));
      } else if (job === 'more') {
        typed = ['ride.coins > ' + limit, 'ride.coins >= ' + (limit + 1), limit + ' < ride.coins', (limit + 1) + ' <= ride.coins'];
        wrong = [['ride.coins >= ' + limit, 'That also counts a ride with exactly ' + limit + ' coins.'], ['ride.coins < ' + limit, 'That counts the rides with fewer coins.'], ['ride.coins <= ' + limit, 'That counts the other rides.'], ['coins > ' + limit, hint.bare], ['row.coins > ' + limit, hint.row], ['ride > ' + limit, 'A ride is no number. Which of its attributes is compared?'],
          ['self.coins > ' + limit, hint.self], ['Ride.coins > ' + limit, hint.Ride], ['ride.left > ' + limit, 'That compares the seconds left. Which attribute holds the coins?'], ['total > ' + limit, '`total` counts the rides so far. What does the question compare with ' + limit + '?']].concat(NAMES.map(function (n) { return [n + '.coins > ' + limit, hint.one]; }));
      } else if (job === 'least') {
        typed = ['ride.left < least.left', 'least.left > ride.left', 'ride.left <= least.left', 'least.left >= ride.left'];
        wrong = [['ride.left > least.left', 'That keeps the ride with the most time. Which ride does the program look for?'], ['ride.left < least', '`least` holds a ride, and not a number. Which of its attributes is compared?'], ['ride < least', 'Two rides cannot be compared with `<`. Which attribute is compared?'], ['left < least.left', hint.bare], ['row.left < least.left', hint.row],
          ['ride.left < row[0].left', 'That compares each ride with the first one only. Which name holds the ride with the least time so far?'], ['ride.coins < least.coins', 'That compares coins. Which attribute holds the seconds left?'], ['ride.left < ride.left', 'That compares a ride with itself. Which name holds the ride with the least time so far?'], ['ride.left < 0', 'No ride goes below 0. Which name holds the ride with the least time so far?']];
      } else if (job === 'most') {
        typed = ['most = ride'];
        wrong = [['most = ride.left', 'Then `most` would be a number, and the next test of `most.left` would stop the program. Keep the ride itself.'], ['most = row[0]', 'That is where `most` starts. Which name holds the ride that has just beaten it?'], ['ride = most', 'The other way round: `most` is the name that gets another ride.'],
          ['most.left = ride.left', 'That changes the time of a ride. The name `most` must get another ride.'], ['most = ride.tune', 'The last line asks `most` for its tune, so `most` must be a ride.'], ['most = Ride', hint.Ride], ['most = most', 'That changes nothing. Which name holds the ride that has just beaten `most`?'], ['most = row', hint.row], ['most == ride', 'Two signs compare. One sign gives a name its ride.']]
          .concat(NAMES.map(function (n) { return ['most = ' + n, 'The loop cannot know the winner in advance. Which name holds the ride that it is looking at?']; }));
      } else if (job === 'pass') {
        typed = ['ride.tick(' + passed + ')'];
        wrong = [['ride.tick()', 'How many seconds pass? The method needs that number in its brackets.'], ['ride.tick', hint.call], ['tick(' + passed + ')', hint.bare], ['row.tick(' + passed + ')', hint.row], ['self.tick(' + passed + ')', hint.self], ['Ride.tick(' + passed + ')', hint.Ride], ['tick(ride, ' + passed + ')', 'A method is called on its object: the name of the object, a dot, then the method.'],
          ['ride.left = ride.left - ' + passed, 'That lets `left` go below 0. Which method stops there?'], ['ride.left -= ' + passed, 'That lets `left` go below 0. Which method stops there?']].concat(NAMES.map(function (n) { return [n + '.tick(' + passed + ')', hint.one]; }));
      } else {
        typed = ['ride.insert_coin()'];
        wrong = [['ride.insert_coin', hint.call], ['insert_coin()', hint.bare], ['insert_coin(ride)', 'A method is called on its object: the name of the object, a dot, then the method.'], ['row.insert_coin()', hint.row], ['self.insert_coin()', hint.self], ['Ride.insert_coin()', hint.Ride],
          ['ride.coins = ride.coins + 1', 'That counts a coin and buys no time. Which method does both?'], ['ride.coins += 1', 'That counts a coin and buys no time. Which method does both?'], ['ride.insert_coin(1)', 'The method takes one coin at each call, and it needs nothing in its brackets.']].concat(NAMES.map(function (n) { return [n + '.insert_coin()', hint.one]; }));
      }
      var forms = [], slips = [], add = function (x) { if (forms.indexOf(x) < 0) forms.push(x); };
      typed.forEach(function (x) {
        if (test) ['if ' + x + ':', 'if ' + x, 'if (' + x + '):', 'if (' + J(x).replace('False', 'false').replace('True', 'true') + ') {', 'if (' + J(x).replace('False', 'false').replace('True', 'true') + ')'].forEach(add);
        else [x, J(x) + ';'].forEach(add);
      });
      wrong.forEach(function (w) {
        (test ? ['if ' + w[0] + ':', 'if ' + w[0], 'if (' + J(w[0]) + ') {', 'if (' + J(w[0]) + ')'] : [w[0], J(w[0]) + ';']).forEach(function (x) { slips.push([x, w[1]]); });
      });
      if (job === 'still') slips.push(['if (!ride.is_running()) {', 'Java spells the method `isRunning`.'], ['if not ride.isRunning():', 'Python spells the method `is_running`.']);
      if (job === 'treat') slips.push(['ride.insertCoin()', 'Python spells the method `insert_coin`. In Java the line ends with a semicolon.'], ['ride.insert_coin();', 'Java spells the method `insertCoin`. Python needs no semicolon.']);
      if (job === 'pass') slips.push(['ride.tick();', 'How many seconds pass? The method needs that number in its brackets.']);
      var py = test ? 'if ' + typed[0] + ':' : typed[0], jv = test ? 'if (' + J(typed[0]) + ') {' : J(typed[0]) + ';';
      // the program, with the line or with a gap in its place
      var program = function (line, java) {
        var list = (java ? 'Ride[] row = {' : 'row = [') + row.join(', ') + (java ? '};' : ']'), loop = java ? 'for (Ride ride : row) {' : 'for ride in row:', one = '    ', two = '        ';
        var show = job === 'pass' ? NAMES.map(function (n) { return n + '.left'; }) : job === 'treat' ? NAMES.map(function (n) { return n + '.coins'; }) : [keeps ? job + '.tune' : 'total'];
        var before = changes ? [] : keeps ? [(java ? 'Ride ' : '') + job + ' = row[0]' + (java ? ';' : '')] : [(java ? 'int ' : '') + 'total = 0' + (java ? ';' : '')];
        var inner = job === 'left' || job === 'pass' ? [one + line] : [one + (test ? line : job === 'most' ? (java ? 'if (ride.left > most.left) {' : 'if ride.left > most.left:') : java ? 'if (!ride.isRunning()) {' : 'if not ride.is_running():'),
          two + (count ? 'total = total + 1' + (java ? ';' : '') : job === 'least' ? 'least = ride' + (java ? ';' : '') : line)].concat(java ? [one + '}'] : []);
        return [list].concat(before, loop, inner, java ? ['}', 'System.out.println(' + show.join(' + " " + ') + ');'] : ['print(' + show.join(', ') + ')']);
      };
      var full = program(py), gapAt = program('___').findIndex(function (l) { return l.indexOf('___') >= 0; }) + 1;
      var saysJob = { left: 'The program adds up the seconds that the three rides have left.', still: 'The program counts the rides that stand still.', more: 'The program counts the rides that have taken more than ' + limit + ' coins.', least: 'The program finds the ride with the least time left, and shows its tune.',
        most: 'The program finds the ride with the most time left, and shows its tune.', pass: 'The program lets ' + passed + ' seconds pass for every ride of the row.', treat: 'The program gives a coin to every ride that stands still.' }[job];
      var sumOf = function (s, names, key) { return K.sum(names.map(function (n) { return s[n][key]; })); };
      // the blank for what a run shows. more: traps of this run that come first
      var shown = function (label, state, names, now, more) {
        if (keeps) return pick(label, NAMES.map(function (n) { return TUNES[n]; }), now.shows, more.concat(NAMES.map(function (n) { return [TUNES[n], names.indexOf(n) < 0 ? 'That ride is not in the row any more.' : 'That is the ' + n + ', with ' + many(state[n].left, 'second', 'seconds') + ' left. Is there a ride with ' + (job === 'most' ? 'more' : 'less') + '?']; })));
        if (!changes) return num(label, now.shows, more.concat(job === 'left' ? [[sumOf(state, names, 'coins'), 'That adds up the coins.'], [names.length, 'That counts the rides.'], [state[names[names.length - 1]].left, 'That is the last ride of the row alone. What does `total` keep from ride to ride?'], [sumOf(state, names, 'seconds'), 'That adds up what one coin buys.']] :
          [[names.length - now.shows, job === 'still' ? 'That counts the rides that still move.' : 'That counts the rides that did not take so many.'], [names.length, 'That counts every ride of the row. Does each of them pass the test?'],
            job === 'more' ? [names.filter(function (n) { return state[n].coins >= limit; }).length, 'A ride with exactly ' + limit + ' coins does not have more than ' + limit + '.'] : null, [names.filter(function (n) { return job === 'still' ? state[n].left === 0 : state[n].coins > limit; }).reduce(function (t, n) { return t + state[n].coins; }, 0), 'That adds up coins. What does the line under the test add?']]));
        var key = job === 'pass' ? 'left' : 'coins', three = function (f) { return NAMES.map(f).join(' '); }, values = NAMES.map(function (n) { return now.end[n][key]; });
        return said(label, now.shows, more.concat([
          [three(function (n) { return state[n][key]; }), job === 'pass' ? 'That is the time before the loop ran.' : 'Those are the coins before the loop ran.'],
          job === 'pass' ? [three(function (n) { return names.indexOf(n) < 0 ? state[n].left : state[n].left - passed; }), '`tick` does not let `left` stay below 0.'] : [three(function (n) { return state[n].coins + (names.indexOf(n) < 0 ? 0 : 1); }), 'Only a ride that stands still gets a coin.'],
          [row.map(function (n) { return now.end[n][key]; }).join(' '), 'The last line names the rides in an order of its own.'],
          [values.join(', '), 'The line has a space between its numbers, and no comma.'], [values.join(','), 'The line has a space between its numbers, and no comma.']
        ]), true);
      };
      var out = second.end, takes = row[taker], last;
      if (removes) {
        last = part('A second run starts at noon again, and `row.remove(' + gone + ')` comes after line 1 (in Java the row is then an `ArrayList<Ride>`)', [[
          shown('the program shows', noon, row.filter(function (n) { return n !== gone; }), second, [[first.shows, 'That is the first run. Which ride is no longer in the row?']])
        ].concat(changes ? [] : [num('`' + gone + '.coins` at the end', out[gone].coins, [[0, 'Taking the ' + gone + ' out of the list does not change the ' + gone + '.'], [out[gone].left, 'That is its `left`. The question asks for its `coins`.']])])]);
      } else {
        last = part('After the first run `row[' + taker + ']' + '.insert_coin()` runs, and then the program runs again from line 2 on', [[
          pick('the coin goes into', NAMES.map(function (n) { return 'the ' + n; }), 'the ' + takes, NAMES.map(function (n) { return ['the ' + n, 'The first place of a list is index 0. Which ride stands at index ' + taker + '?']; })),
          shown('the program shows', start, row, second, [[first.shows, 'That is the first run. Is the ride that took a coin as it was?'], [run((function () { var s = copy(first.end), t = row[(taker + 2) % 3]; s[t].coins += 1; s[t].left += s[t].seconds; return s; })(), row).shows, 'The first place of a list is index 0. Which ride took the coin?']])
        ]]);
      }
      var heads = job === 'left' ? ['`ride` holds', '`ride.left`', '`total` after it'] : job === 'still' ? ['`ride` holds', 'is it running?', '`total` after it'] : job === 'more' ? ['`ride` holds', '`ride.coins`', '`total` after it'] :
        keeps ? ['`ride` holds', '`ride.left`', '`' + job + '` after it'] : job === 'pass' ? ['`ride` holds', '`left` before', '`left` after'] : ['`ride` holds', 'is it running?', '`coins` after it'];
      last.show = [K.LINES(full, 'The program', [gapAt]), TABLE(heads, first.turns, 'The first run'), TABLE(heads, second.turns, 'The second run')];
      last.why = removes ? 'The list holds the rides themselves, and not copies. `remove` changes the list, and not the ' + gone + '.' : 'The places of the list start at index 0, so `row[' + taker + ']` is the ' + takes + ' itself, and not a copy. The second run meets it with its new coin.';
      return {
        spec: { job: job, order: row, rides: NAMES.map(function (n) { return [noon[n].seconds, noon[n].left, noon[n].coins]; }), limit: job === 'more' ? limit : job === 'pass' ? passed : null, lines: program('___'), remove: removes ? gone : null, index: removes ? null : taker },
        stem: [
          P('It is noon, and the technician has put the three rides in a list. ' + saysJob + ' One line is missing.'),
          TABLE(['ride', '`seconds`', '`left`', '`coins`'], NAMES.map(function (n) { return ['the ' + n, String(noon[n].seconds), String(noon[n].left), String(noon[n].coins)]; }), 'The rides at noon'),
          BOTH(program('___'), program('___', true)), theClass()
        ],
        parts: [
          part(job === 'still' ? 'The line for the gap. Let each ride answer for itself, with `is_running()`' : job === 'pass' || job === 'treat' ? 'The line for the gap: a call of a method' : 'The line for the gap', [[K.typedCode('the line', forms, slips, py + ' (Python) or ' + jv + ' (Java)')]]),
          part('What the program shows', [[shown('it shows', noon, row, first, [])]]),
          last
        ]
      };
    }
  });
});
