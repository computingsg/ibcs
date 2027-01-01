/* The fresh questions of unit A1.3.4, Polling or interrupts? Only the page of this unit loads this script: see "Fresh questions" in site/README.md.
   This unit prints no code. tools/fresh/a1_0304.py answers each question again with code/doorbell_model.py, the model that the unit's pages were made from. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, P = K.P, TABLE = K.TABLE, nf = K.nf, many = K.many, range = K.range;
  K.listings('A1.3.4', {}, {});

  var SECOND = 1000000, DAY = 86400;   // millionths of a second in a second, and seconds in a day
  function until(f) { var tries = 0, x; do { x = f(); tries += 1; if (tries > 60000) throw new Error('no question after 60,000 tries'); } while (!x); return x; }
  function round(x) { return Math.round(x * 1e6) / 1e6; }   // 0.1 and not 0.1000000001
  function whole(x) { return Math.abs(x - Math.round(x)) < 1e-9; }
  function up(x, step) { return Math.ceil(x / step) * step; }   // the first check at x or after it

  // ---------- question 1: another machine, polled or interrupted ----------
  // [the machine, what the CPU looks at, when this sends its signal, how long the machine is on, in hours, what happens in this time (# times), how often, the shortest one in seconds]
  var WATCH = [
    ['A cat flap keeps a list of the times when a cat goes in or out.', 'the flap', 'each time that it opens', [24], 'the flap opens #', [8, 40], [1, 2]],
    ['A letterbox sends a message to a phone when somebody lifts its lid.', 'the lid', 'each time that it is lifted', [24], 'the lid is lifted #', [2, 9], [1, 1.5, 2]],
    ['An alarm on a fishing rod beeps when a fish pulls at the line.', 'the line', 'each time that a fish pulls', [2, 3, 4, 5], 'a fish pulls #', [3, 15], [0.6, 0.8]],
    ['A drawer with snacks in an office lights up when somebody opens it.', 'the drawer', 'each time that it is opened', [8, 9, 10], 'the drawer is opened #', [6, 45], [1, 2]],
    ['A lamp beside a bed goes on or off when a hand touches its foot.', 'the foot of the lamp', 'each time that a hand touches it', [24], 'a hand touches it #', [4, 30], [0.6, 0.7]],
    ['The fridge of a caravan switches its lamp on when somebody opens the door.', 'the door', 'each time that it is opened', [24], 'the door is opened #', [5, 35], [1, 2]]
  ];
  kind('A1.3.4', {
    id: 'count', q: 1, land: 1, form: 'Compare', tag: 'the method', keeps: 'the machine, its day and what happens', list: range(0, 60),
    make: function (r, item) {
      var w = WATCH[(item + Math.floor(item / 6)) % 6], per = [2, 4, 5, 10, 20, 50][Math.floor(item / 6) % 6], h = r.pick(w[3]), n = r.int(w[5][0], w[5][1]), us = r.pick([10, 20, 30, 40, 60]), held = r.pick(w[6]);
      var checks = per * 3600 * h, gap = round(1 / per), it = w[1], busy = per * us;
      return {
        spec: { per: per, hours: h, events: n, us: us, held: held },
        stem: [
          P(w[0] + ' The computer inside can be built in two ways. **Version P** polls: its CPU looks at ' + it + ' ' + per + ' times a second. **Version I** uses an interrupt: ' + it + ' signals the CPU ' + w[2] + '.'),
          P('The machine is switched on for ' + h + ' hours. In this time ' + w[4].replace('#', n + ' times') + ', for ' + held + ' s or longer each time. One check takes ' + us + ' millionths of a second.')
        ],
        parts: [
          part('Version P', [
            [num('checks in all ' + h + ' hours', checks, [
              [per * 3600, 'The checks: that is one hour. For how long is the machine on?'], [per * 60 * h, 'The checks: how many seconds does an hour have?'], [3600 * h, 'The checks: that would be one check a second.'],
              [h === 24 ? null : per * DAY, 'The checks: is the machine on all day?'], [n, 'The checks: those are the ones that find something.']].filter(function (t) { return t[0] !== null; })),
             num('checks that find nothing new', checks - n, [[checks, 'Nothing new: do all of the checks find nothing?'], [n, 'Nothing new: those are the checks that find something.'], [0, 'Nothing new: the CPU checks again and again. How often is there something to find?']])],
            [num('longest wait until version P knows of it, in seconds', gap, [
              [per, 'The wait: that is how many checks there are in a second. How long is it from one check to the next?'], [round(gap / 2), 'The wait: that is the wait on average. Think of something that happens just after a check.'],
              [held, 'The wait: that is how long it lasts. How long is it from one check to the next?'], [1, 'The wait: how many checks are there in this second?']]),
             num('CPU time for the checks in each second, in millionths of a second', busy, [
               [us, 'CPU time: that is one check. How many are there in a second?'], [round(busy / SECOND), 'CPU time: that is in seconds. Type it in millionths of a second.'], [round(us / per), 'CPU time: more checks take more time, not less.']])]
          ], { why: per + ' \u00d7 3,600 \u00d7 ' + h + ' = ' + nf(checks) + ' checks, and ' + nf(checks) + ' \u2212 ' + n + ' = ' + nf(checks - n) + ' of them find nothing new. From one check to the next it is 1 \u00f7 ' + per + ' = ' + gap + ' s. The checks of one second take ' + per + ' \u00d7 ' + us + ' = ' + nf(busy) + ' millionths of it.' }),
          part('Version I', [
            [num('times that the CPU is called', n, [[0, 'Called: how else would it know that something has happened?'], [checks, 'Called: this version does not check. What calls it?'], [1, 'Called: each time sends a signal of its own.'], [2 * n, 'Called: one signal is enough for each.']]),
             num('calls for nothing', 0, [[n, 'For nothing: a signal comes only when something has happened.'], [checks - n, 'For nothing: this version does not check.']])]
          ])
        ]
      };
    }
  });

  // ---------- question 2: a ring, a bent wire and five touches ----------
  // Of the 60, version P misses none of the five touches in 6, one in 18, two in 18 and three in 18
  var MISS = [1, 2, 3, 1, 2, 3, 0, 1, 2, 3];
  kind('A1.3.4', {
    id: 'missed', q: 2, land: 1, form: 'Sabo', tag: 'the press', keeps: 'the game and both versions', bug: true, list: range(0, 60),
    make: function (r, item) {
      var gap = [20, 40, 50, 100][Math.floor(item / 10 + item) % 4], want = MISS[item % 10], bounce = r.int(3, 12), it = until(function () {
        var at = r.int(3, gap), list = [], i, lasts, first, free = -9;
        for (i = 0; i < 5; i++) {
          lasts = r.bool(0.5) ? r.int(4, gap - 3) : r.int(gap + 2, Math.floor(gap * 2.2)); first = up(at, gap);
          if (at % gap < 2 || at % gap > gap - 3 || (at + lasts) % gap < 2 || (at + lasts) % gap > gap - 2) return null;   // no touch begins or ends within a hair of a check
          if (first <= at + lasts) { if (first <= free + gap) return null; free = Math.floor((at + lasts) / gap) * gap; list.push({ at: at, lasts: lasts, seen: first, wait: first - at }); }   // between two touches that it notices, a check finds the ring free
          else list.push({ at: at, lasts: lasts, seen: null, next: first });
          at += lasts + r.int(Math.ceil(gap / 2), gap * 3);
        }
        var seen = list.filter(function (x) { return x.seen !== null; }), most = Math.max.apply(null, seen.map(function (x) { return x.wait; }));
        return list.filter(function (x) { return x.seen === null; }).length === want && seen.filter(function (x) { return x.wait === most; }).length === 1 && { list: list, most: most, which: list.map(function (x) { return x.wait; }).indexOf(most) + 1 };
      });
      var T = it.list, which = it.which, held = 5 - want;
      return {
        spec: { gap: gap, touches: T.map(function (x) { return [x.at, x.lasts]; }), bounce: bounce },
        stem: [
          P('In a game for a steady hand, a player leads a ring along a bent wire. Every touch of the wire closes a circuit, and the game should count it. Here are the five touches of one player.'),
          TABLE(['touch', 'begins at', 'lasts'], T.map(function (x, i) { return [String(i + 1), nf(x.at), nf(x.lasts)]; }), 'in thousandths of a second'),
          P('**Version P** looks at the circuit every ' + gap + ' thousandths of a second: at ' + gap + ', ' + 2 * gap + ', ' + 3 * gap + ' and so on. In **version I**, every touch signals the CPU.')
        ],
        parts: [
          part('Version P', [
            [num('touches that no check finds', want, [[held, 'Not found: those are the ones that a check finds.'],
              [T.filter(function (x) { return x.lasts < gap; }).length, 'Not found: a short touch can still be found, if a check falls into it. Look at where each one begins and ends.'], [0, 'Not found: for each touch, write down when it begins and ends. Is there a check in between?'], [5, 'Not found: for each touch, write down when it begins and ends. Is there a check in between?']])],
            [num('of the others, the touch that waits longest for its check', which, range(1, 6).filter(function (n) { return n !== which; }).map(function (n) { return [n, T[n - 1].seen === null ? 'The longest wait: no check finds this touch at all.' : 'The longest wait: how far is it from the beginning of this touch to the next check? Do the same for the others.']; })),
             num('its wait, in thousandths of a second', it.most, [[gap, 'The wait: that is the longest that it could ever be. How long is it here?'], [T[which - 1].lasts, 'The wait: that is how long the touch lasts. When is the first check after its beginning?'], [T[which - 1].seen, 'The wait: that is the time of the check. When did the touch begin?'], [gap - it.most, 'The wait: that is the time since the check before. How long is it to the next one?']])]
          ], { show: [TABLE(['touch', 'from', 'to', 'next check', 'found', 'wait'], T.map(function (x, i) { return [String(i + 1), nf(x.at), nf(x.at + x.lasts), nf(x.seen === null ? x.next : x.seen), x.seen === null ? 'no' : 'yes', x.seen === null ? 'none' : String(x.wait)]; }))] }),
          part('The handle gets loose. Now every touch sends ' + bounce + ' signals, all in its first thousandth of a second. Version I counts every signal as a touch.', [
            [num('touches that version I counts', 5 * bounce, [[5, 'Version I: it does not know which signals belong together.'], [bounce, 'Version I: that is one touch.'], [held, 'Version I: it needs no check.'], [5 + bounce, 'Version I: each of the five touches sends so many.'], [held * bounce, 'Version I: it needs no check. How many touches signal it?']]),
             num('touches that version P counts', held, [[held * bounce, 'Version P: what does it look at, the signals or the circuit?'], [5 * bounce, 'Version P: what does it look at, the signals or the circuit?'], [5, 'Version P: does a check find them all?'], [want, 'Version P: those are the ones that it does not find.']])]
          ], { why: '5 \u00d7 ' + bounce + ' = ' + 5 * bounce + ' signals. At its next check, version P still finds only a closed circuit, as before.' })
        ]
      };
    }
  });

  // ---------- question 3: two needs, and the longest gap that meets both ----------
  // [the machine, what the CPU looks at, one press, its plural, what nobody should wait for]
  var PEDALS = [
    ['A pedal turns the pages of a score on a tablet.', 'the pedal', 'step', 'steps', 'the next page'], ['A safe in a hotel room is opened with a code.', 'the keys', 'press of a key', 'presses', 'the beep that follows each key'],
    ['A camera for divers has one large button.', 'the button', 'press', 'presses', 'the photo'], ['A remote control opens a garage door when its button is pressed.', 'the button', 'press', 'presses', 'the lamp that says \u201copening\u201d'],
    ['A tap in a mountain hut gives water when a hand touches it.', 'the tap', 'touch', 'touches', 'the water'], ['A toy mouse squeaks when a cat jumps on it.', 'the mouse\u2019s back', 'jump', 'jumps', 'the squeak']
  ];
  var LADDER = [0.01, 0.02, 0.05, 0.1, 0.2, 0.25, 0.5, 1, 2];
  // Of the 60, the press sets the limit in 30 and the wait in 30
  kind('A1.3.4', {
    id: 'gap', q: 3, land: 2, form: 'Predict', tag: 'the gap between checks', keeps: 'the machine, and both needs', list: range(0, 60),
    make: function (r, item) {
      var press = item % 2 === 0, m = PEDALS[(item + Math.floor(item / 6)) % 6], it = until(function () {
        var i = r.int(0, 5), gaps = LADDER.slice(i, i + 4);
        if (r.bool(0.5) && i < 5) { gaps = [LADDER[i], LADDER[i + 1], LADDER[i + 2], LADDER[i + 4]]; }
        function need() { return r.pick([0.03, 0.04, 0.06, 0.08, 0.12, 0.15, 0.3, 0.4, 0.6, 0.7, 0.8, 1.5]); }
        var held = need(), wait = need(), a = gaps.filter(function (g) { return g < held; }).length, b = gaps.filter(function (g) { return g < wait; }).length;
        return held <= 0.8 && wait >= 0.04 && a >= 1 && b >= 1 && (press ? a < b : b < a) && { gaps: gaps, held: held, wait: wait, a: a, b: b };
      });
      var gaps = it.gaps, held = it.held, wait = it.wait, best = gaps[Math.min(it.a, it.b) - 1], checks = Math.round(3600 / best), O = gaps.map(function (g) { return g + ' s'; });
      return {
        spec: { gaps: gaps, held: held, wait: wait },
        stem: [
          P(m[0] + ' Its CPU polls ' + m[1] + '. Two needs must be met: even the shortest ' + m[2] + ', which lasts ' + held + ' s, is never missed, and nobody waits longer than ' + wait + ' s for ' + m[4] + '.'),
          P('The gap between two checks can be ' + O.slice(0, 3).join(', ') + ' or ' + O[3] + '. Leave out the time that a check itself takes.')
        ],
        parts: [
          part('Each need by itself: how many of the four gaps meet it?', [
            [num('no ' + m[2] + ' is ever missed', it.a, range(0, 5).filter(function (n) { return n !== it.a; }).map(function (n) { return [n, 'Never missed: compare each gap with the ' + held + ' s. Does a ' + m[2] + ' fit between two checks?']; })),
             num('nobody waits too long', it.b, range(0, 5).filter(function (n) { return n !== it.b; }).map(function (n) { return [n, 'The wait: think of a ' + m[2] + ' that begins just after a check. How long is it to the next one?']; }))]
          ], { show: [TABLE(['gap', 'a ' + m[2] + ' of ' + held + ' s', 'the longest wait'], gaps.map(function (g) { return [g + ' s', g < held ? 'is always found' : 'can be missed', g + ' s, ' + (g < wait ? 'short enough' : 'too long')]; }))] }),
          part('Both needs together', [
            [pick('the longest gap that meets both', O, best + ' s', gaps.map(function (g) { return [g + ' s', g < best ? 'The longest gap: this one meets both. Is there a longer one that does so too?' : g > held ? 'The longest gap: can a ' + m[2] + ' begin and end between two checks?' : 'The longest gap: how long can the wait get with this one?']; }))],
            [num('checks in one hour with this gap', checks, [[Math.round(60 / best), 'The checks: that is one minute.'], [round(1 / best), 'The checks: that is one second.'], [round(3600 * best), 'The checks: a shorter gap means more checks. Divide by the gap.'], [3600, 'The checks: that is one check a second.']].concat(gaps.filter(function (g) { return g !== best; }).map(function (g) { return [Math.round(3600 / g), 'The checks: that is for a gap of ' + g + ' s.']; })))]
          ], { why: 'With a longer gap, ' + (press ? 'a ' + m[2] + ' could fall between two checks' : 'somebody could wait too long') + '. With a shorter one, the CPU would check more often than it has to. An hour has 3,600 seconds, and 3,600 \u00f7 ' + best + ' = ' + nf(checks) + '.' })
        ]
      };
    }
  });

  // ---------- question 4: a coin cell, and the energy of a CPU that sleeps ----------
  // [the machine, what calls the CPU, # times a day, how often]
  var CELLS = [
    ['A collar counts how often a dog barks.', 'The dog barks # times a day', [60, 400]], ['A bottle counts how often its owner drinks.', 'The owner drinks # times a day', [10, 50]], ['A jewel box plays a tune when its lid is opened.', 'The lid is opened # times a day', [2, 12]],
    ['A toy mouse squeaks when a cat jumps on it.', 'The cat jumps on it # times a day', [20, 150]], ['A gate on a farm counts the cows that go through it.', 'Cows go through # times a day', [60, 300]], ['A tap in a mountain hut gives water when a hand touches it.', 'Hands touch it # times a day', [80, 400]]
  ];
  // Of the 60, both versions last long enough in 20, only version I in 20, neither of them in 20
  kind('A1.3.4', {
    id: 'cell', q: 4, land: 2, form: 'Can or not?', tag: 'the power source', keeps: 'the machine, and how often it is used', list: range(0, 60),
    make: function (r, item) {
      var want = item % 3, m = CELLS[(item + Math.floor(item / 6)) % 6], it = until(function () {
        var per = r.pick([2, 4, 5, 8, 10]), p = r.pick([20, 25, 30, 40, 50, 60, 80, 100, 120, 150]), k = r.int(2, 5), n = r.int(m[2][0], m[2][1]), day = r.pick([7200, 8000, 8640, 9600, 10800, 12000, 14400, 16000, 17280, 18000, 21600, 24000]);
        var all = per * DAY * p, i = all / day, sleep = day - n * k, must = r.pick([14, 30, 60, 90, 100, 180, 200, 365, 500, 730, 1000, 1500, 2000, 2500, 3000]);
        return whole(i) && i >= 300 && i <= 2400 && sleep >= 2000 && Math.abs(must - p) > 0.15 * p && Math.abs(must - i) > 0.1 * i && (must < p ? 0 : must < i ? 1 : 2) === want && { per: per, p: p, k: k, n: n, day: day, all: all, i: i, sleep: sleep, must: must };
      });
      var CAN = ['can', 'cannot'], each = it.per * DAY, pCan = it.must < it.p, iCan = it.must < it.i;
      return {
        spec: { cell: it.all, per: it.per, uses: it.n, cost: it.k, asleep: it.sleep, must: it.must },
        stem: [
          P(m[0] + ' ' + m[1].replace('#', String(it.n)) + '. The energy in its coin cell is enough for ' + nf(it.all) + ' checks.'),
          P('**Version P** checks ' + it.per + ' times a second, day and night. **Version I** sleeps until an interrupt wakes it. One interrupt costs as much energy as ' + it.k + ' checks, and a whole day of sleep costs as much as ' + nf(it.sleep) + ' checks.')
        ],
        parts: [
          part('How long does the cell last? Leave out everything that is not named above.', [
            [num('version P, in days', it.p, [[round(it.all / it.per / 3600), 'Version P: that is in hours.'], [round(it.all / DAY), 'Version P: how many checks are there in each second?'], [it.i, 'Version P: that is the other version.']])],
            [num('version I, in days', it.i, [[it.all / (it.n * it.k), 'Version I: what does the CPU need while it sleeps?'], [it.all / it.sleep, 'Version I: what do the interrupts cost?'], [it.all / (it.n + it.sleep), 'Version I: one interrupt costs more than one check.'], [it.p, 'Version I: that is the other version.']].filter(function (t) { return whole(t[0]); }))]
          ], { why: 'Version P: ' + it.per + ' \u00d7 86,400 = ' + nf(each) + ' checks a day, and ' + nf(it.all) + ' \u00f7 ' + nf(each) + ' = ' + nf(it.p) + '. Version I: ' + it.n + ' \u00d7 ' + it.k + ' + ' + nf(it.sleep) + ' = ' + nf(it.day) + ' checks a day, and ' + nf(it.all) + ' \u00f7 ' + nf(it.day) + ' = ' + nf(it.i) + '.' }),
          part('The cell must last for ' + nf(it.must) + ' days.', [
            [pick('with version P, it', CAN, CAN[pCan ? 0 : 1], CAN.map(function (c) { return [c, 'Version P: compare its days with the ' + nf(it.must) + '.']; })), pick('with version I, it', CAN, CAN[iCan ? 0 : 1], CAN.map(function (c) { return [c, 'Version I: compare its days with the ' + nf(it.must) + '.']; }))]
          ])
        ]
      };
    }
  });

  // ---------- question 5: how many events make the two versions cost the same? ----------
  // [the sensor, one event, its plural, the quiet place, events a minute there, the busy place, events a minute there]
  var CLICKS = [
    ['A Geiger counter clicks for every particle that it catches', 'click', 'clicks', 'On an empty table', [10, 40], 'Beside an old watch with glowing hands', [90, 600]], ['A sensor under a glass roof clicks for every hailstone', 'click', 'clicks', 'At the edge of a storm', [5, 50], 'In the middle of the storm', [90, 600]],
    ['A wind gauge sends one signal for each of its turns', 'turn', 'turns', 'In a light wind', [10, 60], 'In a strong wind', [120, 500]], ['A sensor at the wheel of a racing bicycle sends one signal for each turn', 'turn', 'turns', 'Up a steep hill', [55, 95], 'Down the same hill', [250, 440]]
  ];
  // Of the 60, version I needs less energy in both places in 20, version P in both in 20, and each of them in one place in 20
  kind('A1.3.4', {
    id: 'even', q: 5, land: 2, form: 'Gostan', tag: 'how often the button is pressed', keeps: 'the cell and both versions', list: range(0, 60),
    make: function (r, item) {
      var m = CLICKS[(item + Math.floor(item / 4)) % 4], want = item % 3, it = until(function () {
        var per = r.pick([1, 2, 4, 5, 10, 20, 25, 40]), k = r.pick([2, 3, 4, 5, 6, 8, 10, 12]), even = per * 60 / k, low = r.int(m[4][0], m[4][1]), high = r.int(m[6][0], m[6][1]);
        function far(n) { return Math.abs(n - even) >= 0.2 * even; }
        return whole(even) && far(low) && far(high) && (high < even ? 0 : low > even ? 1 : 2) === want && { per: per, k: k, even: even, low: low, high: high };
      });
      var WHO = ['version P', 'version I'], turned = r.bool(), places = [[m[3], it.low], [m[5], it.high]];
      if (turned) places.reverse();
      function ask(x) { return pick(x[0].charAt(0).toLowerCase() + x[0].slice(1) + ', ' + x[1] + ' ' + m[2] + ' a minute', WHO, WHO[x[1] < it.even ? 1 : 0], WHO.map(function (w) { return [w, x[0] + ': is that more or fewer ' + m[2] + ' than the number that makes them equal?']; })); }
      return {
        spec: { per: it.per, cost: it.k, places: places.map(function (x) { return x[1]; }) },
        stem: [
          P(m[0] + ', and a small chip counts. **Version P** reads this chip ' + (it.per === 1 ? 'once' : it.per === 2 ? 'twice' : it.per + ' times') + ' a second and takes all the new ' + m[2] + ' at once. In **version I**, every ' + m[1] + ' interrupts the CPU. One interrupt costs as much energy as ' + it.k + ' reads.')
        ],
        parts: [
          part('Gostan: from equal energy back to the ' + m[2], [
            [num(m[2] + ' a minute that make both versions cost the same', it.even, [[it.per * 60, 'The same: that is how often version P reads in a minute. One interrupt costs more than one read.'], [it.per * 60 * it.k, 'The same: one interrupt costs as much as ' + it.k + ' reads. Are fewer ' + m[2] + ' enough, or are more needed?'], [round(it.per / it.k), 'The same: that is in one second.']])]
          ], { why: 'In a minute version P reads ' + it.per + ' \u00d7 60 = ' + nf(it.per * 60) + ' times, and ' + nf(it.per * 60) + ' \u00f7 ' + it.k + ' = ' + nf(it.even) + '.' }),
          part('Which version needs less energy?', [places.map(ask)], { why: 'Version P pays the same for every minute. Version I pays for each ' + m[1] + ', so it wins as long as there are fewer than ' + nf(it.even) + ' a minute.' })
        ]
      };
    }
  });

  // ---------- question 6: a program that can use the news only at fixed moments ----------
  // [the game, what it reads, what the player does]
  var GAMES = [
    ['A dancing game', 'the mat', 'steps on an arrow'], ['A tennis game', 'the racket', 'hits the ball'], ['A racing game', 'the pedals', 'steps on the brake'], ['A jumping game', 'the controller', 'presses \u201cjump\u201d'], ['A game for two thumbs', 'the two buttons', 'presses the left one']
  ];
  // what the player notices: on the screen (it must wait for a picture), or not
  var SCREEN = ['the score on the screen goes up', 'a star lights up on the screen', 'a figure on the screen waves', 'the screen shows \u201cGood!\u201d'], ELSE = ['a loudspeaker gives a click', 'a lamp on the controller lights up', 'the controller shakes', 'a small bell in the box rings'];
  // Of the 120 answers of the last part, 60 are on the screen and 60 are not: both on the screen in 15 questions, none in 15, one of them in 30
  kind('A1.3.4', {
    id: 'frame', q: 6, land: 3, form: 'Why like that?', tag: 'how predictable the events are', keeps: 'the choice between the two methods', list: range(0, 60),
    make: function (r, item) {
      var g = GAMES[(item + Math.floor(item / 5)) % 5], T = [20, 25, 40, 50][(item + Math.floor(item / 4)) % 4], two = [[0, 0], [0, 1], [1, 0], [1, 1]][item % 4], at = until(function () { var t = r.int(T * 2, T * 9); return t % T > 2 && t % T < T - 2 && t % T !== T / 2 && t; });
      var picture = Math.ceil(at / T), wait = picture * T - at, says = two.map(function (s, i) { return i === 1 && two[0] === s ? null : r.pick([SCREEN, ELSE][s]); });
      if (says[1] === null) says[1] = until(function () { var x = r.pick([SCREEN, ELSE][two[1]]); return x !== says[0] && x; });
      function ask(s, i) {
        return num(says[i], s ? wait : 0, [[s ? 0 : wait, s ? 'Number ' + (i + 1) + ': must this one wait for the next picture?' : 'Number ' + (i + 1) + ': the game knows sooner, yes. When can the player see it?'], [at, 'Number ' + (i + 1) + ': that is the time of the press. How much sooner does the player notice something?'], [T, 'Number ' + (i + 1) + ': that is the time from one picture to the next.'], [T - wait, 'Number ' + (i + 1) + ': that is the time since the last picture.']]);
      }
      return {
        spec: { every: T, at: at, needs_picture: two.map(function (s) { return s === 0; }) },
        stem: [
          P(g[0] + ' draws a new picture every ' + T + ' thousandths of a second: picture 1 at ' + T + ', picture 2 at ' + 2 * T + ', picture 3 at ' + 3 * T + ' and so on. It polls ' + g[1] + ' once just before each picture. At ' + at + ' thousandths of a second, the player ' + g[2] + '.')
        ],
        parts: [
          part('With polling', [
            [num('the first picture that can show it: number', picture, [[picture - 1, 'The picture: was it drawn before the player did anything?'], [picture + 1, 'The picture: is there one that comes sooner?'], [round(at / T), 'The picture: there is no picture between two pictures. Which one comes next?']]),
             num('wait until the game knows of it, in thousandths of a second', wait, [[T - wait, 'The wait: that is the time since the last picture. How long is it to the next one?'], [T, 'The wait: that is the longest that it can be.'], [picture * T, 'The wait: that is the time of the picture. When did the player do it?'], [0, 'The wait: when does the game look next?']])]
          ], { why: 'Picture ' + picture + ' comes at ' + picture + ' \u00d7 ' + T + ' = ' + picture * T + ', and ' + picture * T + ' \u2212 ' + at + ' = ' + wait + '.' }),
          part('With an interrupt, the game knows at once. How many thousandths of a second sooner does the player notice each of these?', [
            [ask(two[0], 0), ask(two[1], 1)]
          ], { why: 'What is on the screen waits for the next picture, whatever the game knows. Only what needs no picture comes sooner.' })
        ]
      };
    }
  });

  // ---------- question 7: an interrupt for every event, and somebody else who sends the events ----------
  // [the computer and its real work, one event, its plural, who sends too many, the time that one interrupt takes, events a second on an ordinary day, and on a bad one]
  var FLOODS = [
    ['A computer in a wind turbine keeps its blades at the right angle. A disc on the shaft sends a signal for every small step of a turn, and each signal interrupts the CPU.', 'signal', 'signals', 'The plug of the disc has come loose, and it sends', [2, 4, 5, 8, 10, 20], [2000, 60000], [20000, 900000]],
    ['A server runs an online race. Every message from a player\u2019s machine interrupts the CPU.', 'message', 'messages', 'Somebody has written a program that pretends to be many players. Now the server gets', [2, 4, 5, 8, 10, 20], [2000, 60000], [20000, 900000]],
    ['A computer in a printing house steers a press. A disc on the roller sends a signal for every small step of a turn, and each signal interrupts the CPU.', 'signal', 'signals', 'A wire of the disc rubs on the metal of the press, and it sends', [2, 4, 5, 8, 10, 20], [2000, 60000], [20000, 900000]],
    ['A computer under a touch table in a museum draws a pond with fish. Every finger on the glass interrupts the CPU many times a second.', 'signal', 'signals', 'Two school classes put all their hands on the table, and it sends', [10, 20, 25], [500, 6000], [8000, 72000]]
  ];
  // Of the 60, the real work still gets done in 24. In 18 it does not because the interrupts need more than the whole second, and in 18 because they leave too little of it
  kind('A1.3.4', {
    id: 'flood', q: 7, land: 3, form: 'Can or not?', tag: 'who sends the events', keeps: 'one interrupt for every event', list: range(0, 60),
    make: function (r, item) {
      var want = [0, 1, 2, 0, 1, 2, 0, 1, 2, 0][item % 10], m = FLOODS[(item + Math.floor(item / 4)) % 4], it = until(function () {
        var us = r.pick(m[4]), work = r.pick([30, 40, 50, 60, 70, 75, 80, 90]), share = r.int(1, Math.min(12, 95 - work)), usual = share * 10000 / us, most = (100 - work) * 10000 / us, flood = 1000 * r.int(m[6][0] / 1000, m[6][1] / 1000), need = flood * us;
        var sort = need > SECOND ? 1 : need > (100 - work) * 10000 ? 2 : 0;
        return whole(usual) && whole(most) && usual >= m[5][0] && usual <= m[5][1] && flood >= 3 * usual && sort === want && Math.abs(flood - most) >= 0.1 * most && Math.abs(need - SECOND) >= 0.1 * SECOND && { us: us, work: work, share: share, usual: usual, most: most, flood: flood, need: need };
      });
      var CAN = ['can', 'cannot'], left = (100 - it.work) * 10000;
      return {
        spec: { us: it.us, work: it.work, usual: it.usual, flood: it.flood },
        stem: [
          P(m[0] + ' One interrupt takes ' + it.us + ' millionths of a second. Its real work needs ' + it.work + '% of every second.')
        ],
        parts: [
          part('On an ordinary day ' + nf(it.usual) + ' ' + m[2] + ' arrive each second.', [
            [num('the interrupts take, in millionths of every second', it.usual * it.us, [[it.usual, 'The time: those are the ' + m[2] + '. How long does each of them take?'], [round(it.usual / it.us), 'The time: multiply by the time for each. Do not divide.'], [it.share, 'The time: that is the percentage.']]),
             num('which is, in %', it.share, [[round(it.share / 100), 'In %: that is the fraction. Type it as a percentage.'], [it.share * 10, 'In %: a second has 1,000,000 millionths.'], [it.work, 'In %: that is the real work.']])]
          ]),
          part(m[3] + ' ' + nf(it.flood) + ' ' + m[2] + ' a second.', [
            [num('for one second of these ' + m[2] + ' the interrupts need, in millionths of a second', it.need, [[it.flood, 'Now: those are the ' + m[2] + '. How long does each of them take?'], [round(it.need / SECOND), 'Now: that is in seconds. Type it in millionths.'], [round(it.flood / it.us), 'Now: multiply by the time for each. Do not divide.'], [SECOND, 'Now: that is a whole second. Work out what they ask for.']]),
             pick('the CPU ... still do all its real work', CAN, CAN[want ? 1 : 0], [['can', want === 1 ? 'Can or not: how long is a second?' : 'Can or not: how much of the second is left, and how much does the real work need?'], ['cannot', 'Can or not: how much of the second is left, and how much does the real work need?']])]
          ], { why: nf(it.flood) + ' \u00d7 ' + it.us + ' = ' + nf(it.need) + '. The real work needs ' + nf(it.work * 10000) + ' of the 1,000,000 millionths, so the interrupts may take ' + nf(left) + '.' }),
          part('The limit', [
            [num('the most ' + m[2] + ' a second that leave enough time for the real work', it.most, [[SECOND / it.us, 'The limit: then nothing is left for the real work.'], [it.work * 10000 / it.us, 'The limit: that is the time of the real work. How much is left for the interrupts?'], [left, 'The limit: that is a time. How many interrupts fit into it?']])]
          ], { why: nf(left) + ' \u00f7 ' + it.us + ' = ' + nf(it.most) + '.' })
        ]
      };
    }
  });
});
