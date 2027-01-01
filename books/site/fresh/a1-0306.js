/* The fresh questions of unit A1.3.6, Control system components. Only the page of this unit loads this script: see "Fresh questions" in site/README.md.
   This unit prints no code. tools/fresh/a1_0306.py answers each question again with code/blind_walk.py, the model that the unit's pages were made from. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, seq = K.seq, P = K.P, TABLE = K.TABLE, nf = K.nf, range = K.range;
  K.listings('A1.3.6', {}, {});

  function until(f) { var tries = 0, x; do { x = f(); tries += 1; if (tries > 60000) throw new Error('no question after 60,000 tries'); } while (!x); return x; }
  function side(x) { return x > 0 ? 1 : x < 0 ? -1 : 0; }
  function and(list) { return list.length < 2 ? String(list[0]) : list.slice(0, -1).join(', ') + ' and ' + list[list.length - 1]; }
  function field(rows, key) { return rows.map(function (r) { return r[key]; }); }
  // A loop, look by look: read the value, compare it with the set point, give one order, and one step follows. An order may arrive some looks late
  function loop(o) {
    var v = o.start, said = [], out = [], late = o.late || 0, i, reads, order, does;
    for (i = 1; i <= o.looks; i++) {
      reads = v + (o.wrong || 0); order = -side(reads - o.set); said.push(order);
      does = i > late ? said[i - 1 - late] : 0;
      v += does * o.step + ((o.push || {})[i] || 0);
      out.push({ look: i, reads: reads, order: order, does: does, value: v });
    }
    return out;
  }

  // ---------- question 1: a program made for one pitch, and another pitch ----------
  // On the second pitch the wheels slip the other way in 15 questions, not at all in 15, twice as far in 15, and two metres later in 15
  var DAYS = ['other', 'flat', 'twice', 'later'];
  kind('A1.3.6', {
    id: 'pitch', q: 1, land: 1, form: 'Predict', tag: 'the drift', keeps: 'one program, twelve metres', list: range(0, 60),
    make: function (r, item) {
      var day = DAYS[item % 4], ask = Math.floor(item / 4) % 4, set = r.pick([40, 50, 60, 80]), step = r.pick([1, 2, 3]), way = r.pick([-1, 1]), slips = r.pick([[3, 7], [4, 8], [2, 6], [3, 8], [2, 7]]);
      var steers = slips.map(function (m) { return m + 1; }), push = {}, by = way * step * (day === 'other' ? -1 : day === 'twice' ? 2 : 1), now = slips.map(function (m) { return day === 'later' ? m + 2 : m; });
      if (day !== 'flat') now.forEach(function (m) { push[m] = by; });
      function drive(pushes, steering) { var v = set; return range(1, 13).map(function (m) { v += (pushes[m] || 0) + (steering && steers.indexOf(m) >= 0 ? -way * step : 0); return v; }); }
      var metres = now.concat(steers).sort(function (a, b) { return a - b; }), path = drive(push, true), first = {}; slips.forEach(function (m) { first[m] = way * step; });
      function at(p) { return metres.map(function (m) { return p[m - 1]; }); }
      var end = path[11], led = loop({ set: set, step: step, start: set, looks: 12, push: push }), far = Math.max.apply(null, field(led, 'value').map(function (v) { return Math.abs(v - set); }));
      var TO = way < 0 ? 'towards the edge' : 'away from the edge', BACK = way < 0 ? 'away from the edge' : 'towards the edge', m2 = and(now), s2 = and(slips);
      var TODAY = {
        other: 'There the ground slopes the other way: in metres ' + m2 + ' the wheels slip ' + step + ' cm ' + BACK + '.',
        flat: 'There the ground is flat, and the wheels never slip.',
        twice: 'There the ground is steeper: in metres ' + m2 + ' the wheels slip ' + 2 * step + ' cm ' + TO + '.',
        later: 'There the same slope comes later: the wheels slip ' + step + ' cm ' + TO + ' in metres ' + m2 + '.'
      }[day];
      var WHY = {
        other: 'In metres ' + m2 + ' the wheels slip ' + step + ' cm ' + BACK + ', and in metres ' + and(steers) + ' the program steers ' + step + ' cm more the same way. That makes ' + 4 * step + ' cm in all.',
        flat: 'Nothing slips, but the program still steers ' + step + ' cm ' + BACK + ' twice. That makes ' + 2 * step + ' cm in all.',
        twice: 'Each slip takes the robot ' + 2 * step + ' cm ' + TO + ', and the program gives back only ' + step + ' cm. That leaves ' + 2 * step + ' cm in all.',
        later: 'Each step of the program now comes before its slip. The end is right, but in between the line is ' + step + ' cm off.'
      }[day];
      var OPEN = ['the robot with the program', 'the robot with the sensor', 'both of them', 'neither of them'], LABEL = ['the open loop', 'the closed loop', 'the loop with feedback', 'the loop without feedback'][ask], right = ask === 0 || ask === 3 ? OPEN[0] : OPEN[1];
      return {
        spec: { set: set, step: step, slips: slips, way: way, today: push, metres: metres, ask: LABEL },
        stem: [
          P('A robot paints a line on a hockey pitch, 12 metres long. All of it should lie ' + set + ' cm from the edge of the grass, and there the robot starts. On the first pitch the ground slopes, and in metres ' + s2 + ' the wheels slip ' + step + ' cm ' + TO + '. So its program steers ' + step + ' cm ' + BACK + ' in metres ' + and(steers) + ', and the line ends in the right place.'),
          P('Now the robot runs the same program on a second pitch. ' + TODAY)
        ],
        parts: [
          part('The line on the second pitch, by program', [
            [seq('distance from the edge after metres ' + and(metres) + ', in cm', at(path), [
              [at(drive(first, true)), 'Distances: that is the first pitch. What do the wheels do on this one?'], [at(drive(push, false)), 'Distances: the robot still follows its program. What does that do in metres ' + and(steers) + '?'],
              [at(field(led, 'value')), 'Distances: that is a robot that notices every slip. Does this one measure anything?'], [metres.map(function () { return set; }), 'Distances: what happens in each of these metres?']])],
            [num('at the end of the line, in cm', end, [[set, 'The end: would the robot notice that it is off?'], [drive(push, false)[11], 'The end: those are the slips alone. What does the program add to them?'], [drive({}, true)[11], 'The end: that is the program alone. What do the wheels do?'], [2 * set - end, 'The end: is it nearer to the edge now, or further away?']])]
          ], { why: WHY, show: [TABLE(['metre', 'the wheels slip', 'the program steers', 'from the edge'], metres.map(function (m) { return [String(m), push[m] ? Math.abs(push[m]) + ' cm ' + (push[m] < 0 ? 'towards it' : 'away') : 'none', steers.indexOf(m) >= 0 ? step + ' cm ' + (way < 0 ? 'away' : 'towards it') : 'none', path[m - 1] + ' cm']; }))] }),
          part('Another robot has no program. Before every metre its sensor reads the distance, and if that is not ' + set + ' cm, the robot steers ' + step + ' cm back towards it.', [[
            num('its line on the second pitch ends at, in cm', set, [[end, 'The end: that is the robot with the program. What does this one do after a slip?'], [set + by, 'The end: what does the sensor read before the next metre?']]),
            num('the farthest that this line is off, in cm', far, [[0, 'Off: can the robot mend a slip before it happens?'], [2 * far, 'Off: how many slips come before the robot can steer back?'], [Math.abs(end - set), 'Off: that is the end of the other line. What does the sensor see after the first slip?'], [step, day === 'twice' ? 'Off: how far do the wheels slip at once on this pitch?' : 'Off: what makes this robot leave the line on this pitch?']])
          ]], { why: day === 'flat' ? 'Nothing slips, so the sensor always reads ' + set + ' cm, and the robot has nothing to mend.' : 'The sensor sees each slip before the next metre, and the robot steers back' + (day === 'twice' ? ', ' + step + ' cm in a metre.' : ' at once.') }),
          part('Open or closed', [[pick(LABEL + ' is', OPEN, right, OPEN.map(function (o) { return [o, 'Which robot measures what its steering has done?']; }))]], { why: 'The robot with the program never measures where it is. Nothing comes back to it, so its loop is open. The other robot reads its distance again and again.' })
        ]
      };
    }
  });

  // ---------- question 2: a truck behind a truck, and a push from outside ----------
  // One push in 40 questions, two pushes in 20. The first one makes the gap smaller in 30 and larger in 30
  var PARTS = ['the reading of the radar', 'the order to go faster or slower', 'the gap that the makers chose', 'the engine and the brakes', 'the truck in front'];
  var WORD = [['the input of the chip', 0, 'what goes into the chip?'], ['the output of the chip', 1, 'what does the chip give out?'], ['the set point', 2, 'which value do the makers want?'], ['the actuator', 3, 'what carries out the order?']];
  kind('A1.3.6', {
    id: 'gap', q: 2, land: 1, form: 'Trace', tag: 'the push', keeps: 'the radar and the rule', list: range(0, 60),
    make: function (r, item) {
      var two = item % 3 === 2, way = Math.floor(item / 3) % 2 ? 1 : -1, set = r.pick([20, 25, 30, 40]), step = r.pick([1, 2, 3]), from = r.pick([2, 3, 4]), n = two ? 6 : 5, it = until(function () {
        var push = {}, k = r.int(2, 4); push[from] = way * k * step;
        if (two) push[from + r.int(1, 2)] = r.pick([-1, 1]) * r.int(1, 2) * step;
        var rows = loop({ set: set, step: step, start: set, looks: 12, push: push }).slice(from - 1), home = rows.filter(function (x, i) { return rows.slice(i).every(function (y) { return y.value === set; }); })[0];
        return home && home.look <= from + n - 1 && home.look >= from + 2 && { push: push, rows: rows.slice(0, n), home: home.look };
      });
      var rows = it.rows, L = function (o) { return o < 0 ? 'F' : o > 0 ? 'S' : '0'; }, secs = Object.keys(it.push).map(Number), reads = field(rows, 'reads'), gaps = field(rows, 'value'), orders = field(rows, 'order').map(L), words = r.sample(WORD, 2), last = from + n - 1;
      function says(s, i) { var x = it.push[s]; return (i ? 'In second ' + s + ', again just after the reading, it ' : 'In second ' + s + ', just after the reading, the truck in front ') + (x < 0 ? 'brakes, and the gap gets ' : 'goes faster, and the gap gets ') + nf(Math.abs(x)) + (Math.abs(x) === 1 ? ' metre ' : ' metres ') + (x < 0 ? 'smaller.' : 'larger.'); }
      var M = step === 1 ? '1 metre' : step + ' metres';
      return {
        spec: { set: set, step: step, push: it.push, from: from, seconds: n, words: words.map(function (w) { return w[0]; }) },
        stem: [
          P('A truck follows another truck by itself and keeps ' + set + ' metres behind it. Once a second its radar reads the gap, and a chip gives an order. **More than ' + set + ': faster (F). Less than ' + set + ': slower (S). Exactly ' + set + ': no order (0).** In the same second, “faster” makes the gap ' + M + ' smaller, and “slower” makes it ' + M + ' larger.'),
          P('The gap is ' + set + ' metres. ' + secs.map(says).join(' '))
        ],
        parts: [
          part('Seconds ' + from + ' to ' + last, [
            [seq('the radar reads, in metres', reads, [[gaps, 'Readings: that is the gap after each second. What does the radar read before it?'], [rows.map(function () { return set; }), 'Readings: what does the other truck do just after the first of them?']]),
             seq('the order: F, S or 0', orders, [[orders.map(function (o) { return o === 'F' ? 'S' : o === 'S' ? 'F' : o; }), 'Orders: when the gap is too small, should the truck go faster?'], [orders.slice(1).concat(['0']), 'Orders: in the first of these seconds, has the push come yet when the radar reads?']])],
            [seq('the gap after each second, in metres', gaps, [[reads, 'Gaps: that is what the radar reads at the start of each second.'], [[gaps[0]].concat(rows.slice(1).map(function () { return set; })), 'Gaps: how many metres does one order mend?'], [rows.map(function () { return gaps[0]; }), 'Gaps: what does an order do to the gap?']])]
          ], { show: [TABLE(['second', 'the radar reads', 'the order', 'the push', 'the gap then'], rows.map(function (x) { var p = it.push[x.look]; return [String(x.look), String(x.reads), L(x.order), p ? (p < 0 ? '\u2212' : '+') + Math.abs(p) : 'none', String(x.value)]; }))] }),
          part('The words of the loop', [words.map(function (w) { return pick(w[0], PARTS, PARTS[w[1]], PARTS.map(function (o) { return [o, w[0].charAt(0).toUpperCase() + w[0].slice(1) + ': ' + w[2]]; })); })]),
          part('The first push', [[
            num('the chip first acts on it in second', from + 1, [[from, 'Acts: in that second, what comes first, the reading or the push?'], [from + 2, 'Acts: when does the radar read again after the push?']]),
            num('the gap is back at ' + set + ' metres, and stays there, after second', it.home, [[it.home + 1, 'Stays: that is when the radar reads it. After which second is it so?'], [it.home - 1, 'Stays: how large is the gap after that second?'], [from + 1, 'Stays: how many metres does one order mend?'], [from, 'Stays: how large is the gap after that second?']])
          ]], { why: 'In second ' + from + ' the radar read the gap before the push came. It reads again in second ' + (from + 1) + '.' })
        ]
      };
    }
  });

  // ---------- question 3: a sensor that reads too high or too low ----------
  // Too high in 30 questions and too low in 30
  var BATHS = [
    ['A bowl keeps melted chocolate at 31 \u00b0C, so that strawberries can be dipped into it', 'the chocolate', 31], ['A box keeps bread dough at 27 \u00b0C while it rises', 'the dough', 27], ['A pot keeps wax at 75 \u00b0C, ready for making candles', 'the wax', 75],
    ['A yoghurt maker keeps milk at 43 \u00b0C through the night', 'the milk', 43], ['A tray in a darkroom keeps the developer for photos on film at 20 \u00b0C', 'the developer', 20], ['A tank keeps dye at 60 \u00b0C for colouring cotton', 'the dye', 60]
  ];
  var FINDS = ['compare the display with a second thermometer', 'put the sensor into melting ice, where it should read 0 \u00b0C', 'let another sensor measure at the same place'];
  var BLIND = ['look at the display again an hour later', 'see whether the display reaches the set temperature', 'set the machine 5 degrees higher, and see whether the display follows', 'switch the machine off and on again', 'see whether the heater goes on when the display is too low'];
  kind('A1.3.6', {
    id: 'bath', q: 3, land: 1, form: 'Sabo', tag: 'the eyes', bug: true, keeps: 'the rule, and no push at all', list: range(0, 60),
    make: function (r, item) {
      var b = BATHS[item % 6], set = b[2], d = (Math.floor(item / 6) % 5 + 1) * (Math.floor(item / 30) ? 1 : -1), it = b[1], size = Math.abs(d), DEG = size === 1 ? '1 degree' : size + ' degrees';
      var rows = loop({ set: set, step: 1, start: set, looks: 20, wrong: d }), real = rows[19].value, finds = r.pick(FINDS), tests = r.shuffle([finds].concat(r.sample(BLIND, 3)));
      return {
        spec: { set: set, wrong: d, tests: tests },
        stem: [
          P(b[0] + '. Once a minute a chip reads the sensor, and a display shows the reading. **Below ' + set + ': warm it by 1 degree. Above ' + set + ': cool it by 1 degree. At ' + set + ': do nothing.** Nothing else warms or cools it.'),
          P('The sensor has been knocked, and now it always reads ' + DEG + ' too ' + (d > 0 ? 'high' : 'low') + '. Nobody knows. At the start, ' + it + ' is at ' + set + ' \u00b0C.')
        ],
        parts: [
          part('What the display shows, and what is true', [
            [num('the first reading, in \u00b0C', set + d, [[set, 'The first reading: that is the true temperature. What does this sensor make of it?'], [set - d, 'The first reading: does this sensor read too high, or too low?']]),
             num('minutes until the display stands still', size, [[0, 'Minutes: what does the chip do after the first reading?'], [size + 1, 'Minutes: how far is the first reading from the set point, and how far does one minute bring it?'], [20, 'Minutes: does the chip go on after the display shows the set point?']])],
            [num('then the display shows, in \u00b0C', set, [[set + d, 'The display: that is the first reading. What does the chip do about it?'], [real, 'The display: at which number is the chip content?']]),
             num('and the true temperature is, in \u00b0C', real, [[set, 'The truth: what does this sensor do to every reading?'], [set + d, 'The truth: does this sensor show more than the truth, or less?']])]
          ], { why: 'The chip is content when the display shows ' + set + '. This sensor shows ' + DEG + ' too ' + (d > 0 ? 'much' : 'little') + ', so the truth is ' + set + (d > 0 ? ' \u2212 ' : ' + ') + size + ' = ' + real + ' \u00b0C.' }),
          part('A new sensor comes next week. Until then, ' + it + ' has to be at ' + set + ' \u00b0C.', [[num('so set the machine to, in \u00b0C', set + d, [[set, 'Set to: where does this bring the true temperature?'], [real, 'Set to: try it. What does the display show when the truth is ' + set + '?']])]], { why: 'When the truth is ' + set + ', this sensor shows ' + (set + d) + '. So the chip has to be content at ' + (set + d) + '.' }),
          part('A test that finds such a fault', [[pick('the test', tests, finds, tests.map(function (t) { return [t, 'The test: would a sensor that reads too ' + (d > 0 ? 'high' : 'low') + ' fail it?']; }))]], { why: 'The loop itself cannot notice the fault, because all that it knows comes from this sensor. Something else has to measure too.' })
        ]
      };
    }
  });

  // ---------- question 4: a balloon that follows an order late ----------
  // An order arrives one minute late in 30 questions and two minutes late in 30. The balloon starts too high in 30 and too low in 30
  kind('A1.3.6', {
    id: 'balloon', q: 4, land: 2, form: 'Compare', tag: 'the call', keeps: 'the pilot\u2019s rule', list: range(0, 60),
    make: function (r, item) {
      var late = item % 2 + 1, up = Math.floor(item / 2) % 2 ? 1 : -1, off = Math.floor(item / 4) % 3 + 1, set = r.pick([200, 250, 300, 400, 500]), step = r.pick([5, 10, 20]), start = set + up * off * step;
      var fast = loop({ set: set, step: step, start: start, looks: 4 }), slow = loop({ set: set, step: step, start: start, looks: 60, late: late }), N = 8, rows = slow.slice(0, N), L = function (o) { return o < 0 ? 'V' : o > 0 ? 'B' : '0'; };
      var heights = field(rows, 'value'), orders = field(rows, 'order').map(L), there = slow.filter(function (x) { return x.value === set; })[0], next = slow[there.look], given = slow[next.look - 1 - late], tail = field(slow.slice(20), 'value');
      var low = Math.min.apply(null, tail), high = Math.max.apply(null, tail), round = range(1, 20).filter(function (k) { return tail.slice(0, 20).every(function (v, i) { return v === tail[i + k]; }); })[0];
      var atOnce = loop({ set: set, step: step, start: start, looks: 60 });
      return {
        spec: { set: set, step: step, start: start, late: late, minutes: N },
        stem: [
          P('A balloon should float ' + set + ' metres up. Once a minute its pilot reads the height and gives one order. **Below ' + set + ': burn (B). Above ' + set + ': open the vent (V). At ' + set + ': neither (0).** An order moves this balloon ' + step + ' metres, up or down.'),
          P('But hot air is slow. The balloon follows every order ' + (late === 1 ? 'one minute' : 'two minutes') + ' late: the order of minute 1 moves it in minute ' + (1 + late) + '. Before that, it stays where it is. It starts at ' + start + ' metres, and there is no wind.')
        ],
        parts: [
          part('First, a balloon that follows at once', [[seq('its height after minutes 1 to 4, in metres', field(fast, 'value'), [[[start].concat(field(fast, 'value').slice(0, 3)), 'Heights: this one moves in the same minute.'], [heights.slice(0, 4), 'Heights: that is the slow balloon.']])]], { why: 'It reaches ' + set + ' metres and stays there.' }),
          part('The slow balloon, minutes 1 to ' + N, [
            [seq('the orders: B, V or 0', orders, [[field(atOnce.slice(0, N), 'order').map(L), 'Orders: those belong to a balloon that follows at once. What does this pilot read in minute 2?'], [orders.map(function (o) { return o === 'B' ? 'V' : o === 'V' ? 'B' : o; }), 'Orders: which way does burning move a balloon?'], [field(rows, 'does').map(L), 'Orders: those are the orders that arrive. Which ones does the pilot give?']])],
            [seq('the height after each minute, in metres', heights, [[field(atOnce.slice(0, N), 'value'), 'Heights: that is a balloon that follows at once. Which order arrives in minute 1?'], [field(rows, 'reads'), 'Heights: that is what the pilot reads in each minute. Where is the balloon after it?']])]
          ], { show: [TABLE(['minute', 'the pilot reads', 'the order given', 'the order that arrives', 'the height then'], rows.map(function (x) { return [String(x.look), String(x.reads), L(x.order), x.look > late ? L(x.does) : 'none yet', String(x.value)]; }))] }),
          part('The slow balloon comes to ' + set + ' metres, and does not stop there.', [[
            num('it is at ' + set + ' metres for the first time after minute', there.look, [[there.look + 1, 'The first time: that is when the pilot reads it. After which minute is it so?'], [there.look - late, 'The first time: that is a balloon that follows at once.'], [there.look - 1, 'The first time: look at the heights of the slow balloon.']]),
            num('the order that moves it on in the next minute was given in minute', given.look, [[next.look, 'The order: that is when it arrives. When was it given?'], [there.look - late, 'The order: count back from the minute in which the balloon moves on.'], [there.look, 'The order: how late does an order arrive?'], [1, 'The order: when does the order of minute 1 arrive?']]),
            num('the pilot had just read, in metres', given.reads, [[set, 'The reading: what is the order at ' + set + ' metres?'], [next.value, 'The reading: that is where the balloon goes. What did the pilot see before the order?'], [start, 'The reading: that is the height at the start.']])
          ]], { why: 'The order was right for the height at which it was given. By the time it arrives, the balloon is somewhere else.' }),
          part('The slow balloon never comes to rest. After a while, the same heights come again and again.', [[
            num('the lowest of them, in metres', low, [[set, 'The lowest: does it turn round there?'], [start, 'The lowest: leave out the start. Where does the balloon turn round later?'], [set - step * (late + 1), 'The lowest: follow the balloon until it turns round.'], [set - step * (late - 1), 'The lowest: follow the balloon until it turns round.']]),
            num('the highest of them, in metres', high, [[set, 'The highest: does it turn round there?'], [start, 'The highest: leave out the start. Where does the balloon turn round later?'], [set + step * (late + 1), 'The highest: follow the balloon until it turns round.'], [set + step * (late - 1), 'The highest: follow the balloon until it turns round.']]),
            num('minutes for one whole swing', round, [[round / 2, 'Minutes: is the balloon then at the same height and on the same way?'], [late, 'Minutes: that is how late an order is.'], [round - 1, 'Minutes: count from one height to the next time that the same height comes on the same way.'], [round + 1, 'Minutes: count from one height to the next time that the same height comes on the same way.']])
          ]])
        ]
      };
    }
  });

  // ---------- question 5: on at one level, off at another ----------
  // The numbers change in four ways, 15 questions each: on at a higher level, on at a lower one, off at a higher one, off at a lower one
  var CHANGE = ['on up', 'on down', 'off up', 'off down'];
  kind('A1.3.6', {
    id: 'bilge', q: 5, land: 2, form: 'Zhng it', tag: 'the band', keeps: 'one leak, one pump', list: range(0, 60),
    make: function (r, item) {
      var how = CHANGE[item % 4];
      function turn(on, off, leak, fall) { var up = (on - off) * leak, down = (on - off) / fall, all = up + down; return down === Math.floor(down) && 1440 % all === 0 && { on: on, off: off, up: up, down: down, all: all, starts: 1440 / all, runs: 1440 / all * down }; }
      var it = until(function () {
        var leak = r.pick([2, 3, 4, 5, 7, 8, 9, 11]), fall = r.pick([1, 2]), off = r.int(2, 8), on = off + r.int(2, 16), on2 = on, off2 = off, d = r.int(2, 12);
        if (how === 'on up') on2 += d; if (how === 'on down') on2 -= d; if (how === 'off up') off2 += d; if (how === 'off down') off2 -= d;
        if (off2 < 1 || on2 - off2 < 2 || on > 24 || on2 > 30) return null;
        var a = turn(on, off, leak, fall), b = turn(on2, off2, leak, fall);
        return a && b && a.starts >= 4 && b.starts >= 4 && a.starts <= 240 && b.starts <= 240 && a.up !== a.down && { leak: leak, fall: fall, a: a, b: b };
      });
      var a = it.a, b = it.b, OFTEN = ['more often than before', 'less often than before', 'as often as before'], DEEP = ['deeper than before', 'less deep than before', 'as deep as before'], often = b.starts > a.starts ? 0 : 1, deep = b.on > a.on ? 0 : b.on < a.on ? 1 : 2;
      return {
        spec: { on: a.on, off: a.off, leak: it.leak, fall: it.fall, on2: b.on, off2: b.off },
        stem: [
          P('An old sailing ship lies in a harbour, and water leaks into its hull day and night: 1 cm in ' + it.leak + ' minutes. A float measures how deep the water is. **At ' + a.on + ' cm a chip switches a pump on. At ' + a.off + ' cm it switches the pump off.** While the pump runs, the water falls by ' + it.fall + ' cm a minute, although it still leaks.')
        ],
        parts: [
          part('On at ' + a.on + ' cm, off at ' + a.off + ' cm', [
            [num('minutes from “off” to the next “on”', a.up, [[a.on * it.leak, 'Until “on”: does the pump empty the hull?'], [a.on - a.off, 'Until “on”: those are centimetres. How long does the leak need for one?'], [a.down, 'Until “on”: that is how long the pump runs.'], [Math.round((a.on - a.off) / it.leak), 'Until “on”: how many minutes does the leak need for one centimetre?']]),
             num('minutes from “on” to “off”', a.down, [[Math.round(a.on / it.fall), 'Until “off”: does the pump empty the hull?'], [a.up, 'Until “off”: how fast does the water fall while the pump runs?'], [(a.on - a.off) * it.fall, 'Until “off”: how many centimetres does the water fall in a minute?']])],
            [num('starts of the pump in 24 hours', a.starts, [[Math.floor(1440 / a.up), 'Starts: what else has to happen between two starts?'], [24, 'Starts: how long does one round of filling and pumping take?'], [a.all, 'Starts: that is one round, in minutes. How many of them fit into a day?'], [Math.floor(1440 / a.down), 'Starts: what else has to happen between two starts?'], [2 * a.starts, 'Starts: a stop is not a start.']])]
          ], { why: a.on + ' \u2212 ' + a.off + ' = ' + (a.on - a.off) + ' cm. They need ' + a.up + ' minutes to leak in and ' + a.down + (a.down === 1 ? ' minute' : ' minutes') + ' to be pumped out. One round takes ' + a.all + ' minutes, and 1,440 \u00f7 ' + a.all + ' = ' + a.starts + '.' }),
          part('The harbour master chooses new numbers: on at ' + b.on + ' cm, off at ' + b.off + ' cm.', [
            [num('starts of the pump in 24 hours now', b.starts, [[a.starts, 'Starts now: how long does one round take with the new numbers?'], [b.all, 'Starts now: that is one round, in minutes.'], [Math.floor(1440 / b.up), 'Starts now: what else has to happen between two starts?']])],
            [num('minutes that the pump runs in 24 hours, with the old numbers', a.runs, [[a.starts, 'Old numbers: that is how often it starts. How long does it run each time?'], [a.down, 'Old numbers: that is one run. How many are there in a day?'], [1440 - a.runs, 'Old numbers: that is how long it rests.']]),
             num('and with the new numbers', b.runs, [[b.starts, 'New numbers: that is how often it starts. How long does it run each time?'], [b.down, 'New numbers: that is one run. How many are there in a day?'], [1440 - b.runs, 'New numbers: that is how long it rests.']])]
          ], { why: 'One round now takes ' + b.up + ' + ' + b.down + ' = ' + b.all + ' minutes, and 1,440 \u00f7 ' + b.all + ' = ' + b.starts + '. The pump runs just as long in a day as before, because just as much water leaks in.' }),
          part('So what does the change do?', [[
            pick('the pump starts', OFTEN, OFTEN[often], OFTEN.map(function (o) { return [o, 'Compare the starts in 24 hours.']; })),
            pick('the deepest water is', DEEP, DEEP[deep], DEEP.map(function (o) { return [o, 'At which level does the pump go on, before and now?']; }))
          ]], { why: (often ? 'A wider' : 'A narrower') + ' band means ' + (often ? 'fewer' : 'more') + ' starts. The water never gets deeper than the level at which the pump goes on.' })
        ]
      };
    }
  });

  // ---------- question 6: three rules for one motor ----------
  // The rule that never comes to rest is A, B, C or none of them, 15 questions each. The note is too high in 28 questions and too low in 32
  var RULES = [
    ['1 Hz, always', function () { return 1; }], ['2 Hz, always', function () { return 2; }], ['3 Hz, always', function () { return 3; }], ['4 Hz, always', function () { return 4; }],
    ['as much as is missing, but at most 2 Hz', function (n) { return Math.min(n, 2); }], ['as much as is missing, but at most 3 Hz', function (n) { return Math.min(n, 3); }], ['as much as is missing, but at most 4 Hz', function (n) { return Math.min(n, 4); }],
    ['half of what is missing, rounded up to whole hertz', function (n) { return Math.ceil(n / 2); }]
  ];
  kind('A1.3.6', {
    id: 'harp', q: 6, land: 2, form: 'Like that also can?', tag: 'the rule', keeps: 'good ears, orders in time', list: range(0, 60),
    make: function (r, item) {
      var never = item % 4, up = Math.floor(item / 4) % 2 ? 1 : -1, set = r.pick([131, 147, 165, 196, 220, 262, 294, 330]);
      function tune(rule, start, looks) { var v = start, out = []; for (var i = 0; i < looks; i++) { if (v !== set) v -= side(v - set) * rule[1](Math.abs(v - set)); out.push(v); } return out; }
      var it = until(function () {
        var off = r.int(3, 8), start = set + up * off, rules = r.sample(RULES, 3), walks = rules.map(function (x) { return tune(x, start, 30); }), needs = walks.map(function (w) { var i = w.indexOf(set); return i < 0 ? 99 : i + 1; });
        var lost = needs.map(function (n, i) { return n === 99 ? i : -1; }).filter(function (i) { return i >= 0; }), best = Math.min.apply(null, needs);
        return (never === 3 ? lost.length === 0 : lost.length === 1 && lost[0] === never) && best >= 2 && best <= 4 && needs.filter(function (n) { return n === best; }).length === 1 && { off: off, start: start, rules: rules, walks: walks, needs: needs, best: best, first: needs.indexOf(best) };
      });
      var N = ['rule A', 'rule B', 'rule C'], NONE = N.concat(['no rule']);
      function row(w) { return w.slice(0, 4); }
      return {
        spec: { set: set, start: it.start, rules: it.rules.map(function (x) { return x[0]; }) },
        stem: [
          P('A small motor tunes a string of a harp. A microphone hears how many hertz the note is away from ' + set + ' Hz. If it is right, nothing happens. If not, the motor changes the note towards ' + set + ' Hz, and the microphone listens again. How much one order changes depends on the rule:'),
          TABLE(['the rule', 'one order changes the note by'], it.rules.map(function (x, i) { return [N[i], x[0]]; })),
          P('Now the string sounds at ' + it.start + ' Hz.')
        ],
        parts: [
          part('The note after each of the first four orders, in Hz. Once it is right, it stays.', it.rules.map(function (x, i) {
            var others = [0, 1, 2].filter(function (j) { return j !== i; }), L = N[i].charAt(0).toUpperCase() + N[i].slice(1) + ': ', two = it.walks[i];
            return [seq(N[i], row(two), others.map(function (j) { return [row(it.walks[j]), L + 'that is another rule.']; }).concat([
              [[it.start].concat(two.slice(0, 3)), L + 'start with the note after the first order.'], [range(1, 5).map(function (k) { return it.start - up * k * x[1](it.off); }), L + (/always/.test(x[0]) ? 'what happens when the note is on the other side of ' + set + '?' : 'how much is missing after the first order?')],
              [range(1, 5).map(function (k) { return Math.max(0, it.off - k * x[1](it.off)) * up + set; }), L + 'work out the order again from what is missing now.']]))];
          })),
          part('The three rules from this note', [[
            pick('the rule that never comes to rest', NONE, NONE[never], NONE.map(function (o, i) { return [o, i === 3 ? 'Never: look for a row that swings to and fro.' : 'Never: does this rule reach ' + set + ' Hz at some time?']; })),
            pick('the first to be right', N, N[it.first], N.map(function (o) { return [o, 'First: after how many orders is each note right?']; }))
          ]], { why: N.map(function (o, i) { return o.charAt(0).toUpperCase() + o.slice(1) + (it.needs[i] === 99 ? ' swings between ' + Math.min(it.walks[i][28], it.walks[i][29]) + ' and ' + Math.max(it.walks[i][28], it.walks[i][29]) + ' Hz.' : ' needs ' + it.needs[i] + ' orders.'); }).join(' ') })
        ]
      };
    }
  });

  // ---------- question 7: the record of a tank with a broken part ----------
  // Each of the four faults in 15 questions. It shows first in line 3, 4 or 5 of the record, 20 questions each
  var FAULTS = ['the sensor: it shows the same number again and again', 'the sensor: it is wrong by the same amount every time', 'the rule: it is the wrong way round', 'the sprayer: it gets the order, and nothing comes out'];
  kind('A1.3.6', {
    id: 'record', q: 7, land: 2, form: 'Gostan', tag: 'the broken part', keeps: 'read, compare, order', list: range(0, 60),
    make: function (r, item) {
      var fault = item % 4, shows = 3 + item % 3, N = 7, it = until(function () {
        var set = r.pick([70, 75, 80, 85]), step = r.pick([3, 4, 5]), h = set + step * r.int(0, 3), from = r.int(2, 5), off = r.pick([-1, 1]) * r.pick([2, 6, 7, 8, 9, 10]), rows = [], sees, order, last = null, i;
        for (i = 1; i <= N + 1; i++) {
          sees = i < from || fault > 1 ? h : fault === 0 ? last : h + off; last = sees;
          order = (sees < set) !== (fault === 2 && i >= from) ? 'spray' : 'none';
          rows.push({ line: i, meter: h, sees: sees, order: order });
          h += order === 'spray' && !(fault === 3 && i >= from) ? step : -step;
        }
        var first = rows.filter(function (x, k) { var was = rows[k - 1]; return x.sees !== x.meter || x.order !== (x.sees < set ? 'spray' : 'none') || (was && x.meter !== was.meter + (was.order === 'spray' ? step : -step)); })[0];
        return first && first.line === shows && rows.every(function (x) { return x.meter > 20 && x.meter < 97 && x.sees > 10 && x.sees < 99; }) && off % step !== 0 && { set: set, step: step, rows: rows };
      });
      var set = it.set, step = it.step, rows = it.rows.slice(0, N), next = it.rows[N], end = rows[N - 1], mended = until(function () { var x = set + r.pick([-1, 1]) * r.int(3, 7) * step; return x !== next.meter && Math.abs(set - x) / step * 10 !== set && x > 20 && x < 98 && x; }), k = Math.abs(set - mended) / step, ORDER = ['spray', 'none'];
      return {
        spec: { set: set, step: step, record: rows.map(function (x) { return [x.meter, x.sees, x.order]; }), mended: mended },
        stem: [
          P('A glass tank for tree frogs has to stay damp. Every ten minutes a chip reads a sensor. **Below ' + set + ' %: one short spray. At ' + set + ' % or more: no spray.** A spray makes the humidity rise by ' + step + ' until the next reading, and without a spray it falls by ' + step + '.'),
          P('This morning a part broke. Here is the record of the chip, and beside it what a keeper read on a good meter at the same moments.'),
          TABLE(['line', 'the keeper\u2019s meter', 'the sensor', 'the order'], rows.map(function (x) { return [String(x.line), x.meter + ' %', x.sees + ' %', x.order]; }))
        ],
        parts: [
          part('Back from the record to the fault', [
            [pick('the broken part', FAULTS, FAULTS[fault], FAULTS.map(function (f, i) { return [f, i < 2 ? (fault < 2 ? 'The part: compare the sensor in the last three lines. Does its number change?' : 'The part: does the sensor ever differ from the meter?') : i === 2 ? 'The part: do the orders fit the numbers of the sensor?' : 'The part: after an order to spray, does the meter rise?']; }))],
            [num('the first line that cannot come from a tank in good order', shows, [[1, 'The line: compare line 1 with the rule. What is wrong there?'], [shows - 1, 'The line: is the sensor right there, does the order fit, and does the meter fit the order before?'], [shows + 1, 'The line: is there nothing wrong in an earlier line?']])]
          ], { why: ['The sensor shows ' + end.sees + ' % again and again, while the meter goes on moving.', 'From line ' + shows + ' on, the sensor shows ' + Math.abs(end.sees - end.meter) + ' ' + (end.sees > end.meter ? 'more' : 'less') + ' than the meter.', 'The sensor is right, but from line ' + shows + ' on every order is the opposite of what the rule says.', 'The sensor and the orders are right. But after the order of line ' + (shows - 1) + ' the humidity falls, and it should rise.'][fault] }),
          part('Line ' + (N + 1) + ', ten minutes after line ' + N + ', if nobody mends it', [
            [num('the keeper\u2019s meter, in %', next.meter, [[end.meter, 'The meter: does the humidity stand still for ten minutes?'], [2 * end.meter - next.meter, 'The meter: look at the last order. Was it carried out?'], [next.sees, 'The meter: that is the sensor. Is it right?']]),
             num('the sensor, in %', next.sees, [[next.meter, 'The sensor: does this sensor tell the truth?'], [end.sees, 'The sensor: does this one show the same number again and again?'], [2 * next.meter - next.sees, 'The sensor: does it show more than the meter, or less?']])],
            [pick('the order', ORDER, next.order, ORDER.map(function (o) { return [o, fault === 2 ? 'The order: what has this rule done with such a number before?' : 'The order: what does the chip read, and what does its rule say then?']; }))]
          ]),
          part('On another day a part is mended while the meter shows ' + mended + ' %.', [[num('minutes until the meter shows ' + set + ' %', k * 10, [[k, 'Minutes: that is the number of readings. How much time lies between two of them?'], [Math.abs(set - mended), 'Minutes: that is how much is missing. How far does it move in ten minutes?'], [(k - 1) * 10, 'Minutes: count the steps of ' + step + ' from ' + mended + ' to ' + set + '.'], [(k + 1) * 10, 'Minutes: count the steps of ' + step + ' from ' + mended + ' to ' + set + '.']])]], { why: 'From ' + mended + ' to ' + set + ' it takes ' + k + ' steps of ' + step + ', and each of them needs ten minutes.' })
        ]
      };
    }
  });

  // ---------- question 9: ten machines in the words of the loop, and a second machine ----------
  // The second machine has an open loop in 30 questions and a closed one in 30
  var MACHINES = [
    ['A solar panel stands on a pole and turns with the sun. Two small cells on its left and right edge measure the light. A chip compares them, and a motor turns the pole until both cells get the same light. But the sun moves on all day.', 'the two small cells', 'the chip', 'the motor at the pole', 'the same light on both edges', 'the sun moves on'],
    ['A running machine holds the heart of its runner at 140 beats a minute. A belt round the chest counts the beats. A small computer compares, and the motor under the mat goes faster or slower. After a while the runner gets tired, and the heart beats faster.', 'the belt round the chest', 'the small computer', 'the motor under the mat', '140 beats a minute', 'the runner gets tired'],
    ['A wind turbine should look straight into the wind. A vane on its roof shows by how many degrees it looks past the wind. A computer reads the vane, and a motor turns the head until the vane shows 0 degrees. An hour later the wind turns.', 'the vane', 'the computer', 'the motor that turns the head', '0 degrees', 'the wind turns'],
    ['A sailing boat steers itself to the east. A compass shows where the bow points. A box in the cabin compares that with 90 degrees, and a metal arm moves the rudder. Waves push the bow to the side.', 'the compass', 'the box in the cabin', 'the metal arm', '90 degrees', 'the waves'],
    ['The boiler of a coffee machine holds water at 93 \u00b0C. A probe in the water tells how hot it is. A chip compares, and a coil in the water goes on and off. After every cup, cold water runs in.', 'the probe in the water', 'the chip', 'the coil in the water', '93 \u00b0C', 'the cold water that runs in'],
    ['The processor of a laptop should stay at 70 \u00b0C. A tiny probe beside it measures how hot it gets. A chip on the board compares, and a fan turns faster or slower. Then somebody starts a game, and the processor has to work hard.', 'the tiny probe', 'the chip on the board', 'the fan', '70 \u00b0C', 'the game that somebody starts'],
    ['A microscope films a drop of pond water for a whole day. The drop has to stay 2 mm in front of the lens. A laser measures the distance, a computer compares, and a motor lifts or lowers the table. As the room gets warmer, the table sinks a little.', 'the laser', 'the computer', 'the motor at the table', '2 mm', 'the room gets warmer'],
    ['Somebody with diabetes wears a small machine. A thread under the skin measures the sugar. A program compares it with the level that the doctor has chosen, and a pump gives more insulin or less. Then comes a banana.', 'the thread under the skin', 'the program', 'the pump', 'the level that the doctor has chosen', 'the banana'],
    ['A paper mill makes paper that is 0.1 mm thick. Behind the rollers a gauge measures the paper. A computer compares, and a press pushes the rollers together or lets them go. Now and then the pulp is wetter than usual.', 'the gauge behind the rollers', 'the computer', 'the press', '0.1 mm', 'the wetter pulp'],
    ['The seat of a wheelchair stays level on a slope. A tilt meter under the seat shows by how many degrees it leans. A small computer compares, and two pistons lift the seat in front or behind, until the meter shows 0 degrees. Then the path goes downhill.', 'the tilt meter', 'the small computer', 'the two pistons', '0 degrees', 'the path goes downhill']
  ];
  var WORDS = ['sensor', 'controller', 'actuator', 'set point', 'drift or push'], ASKS = ['what would it measure?', 'does it compare a reading with the value that is wanted?', 'does it carry out an order?', 'is this a value that somebody wants?', 'does this come from outside, and move the value away?'];
  // [the machine, what it might measure, which of these it does measure, is its loop closed?]
  var CLOCK = 'nothing: it has only a clock';
  var SECOND = [
    ['A lamp in a park has a light sensor on its roof that looks up at the sky. At dusk it switches the lamp on. The light of the lamp never reaches it.', ['the light of the sky', 'the light on the path', CLOCK], 0, false],
    ['Lamps hang over a drawing table. A sensor on the table measures all the light that falls there. When a cloud comes, the lamps get brighter.', ['the light on the table', 'the light outside', CLOCK], 0, true],
    ['The heating of an old church has its thermometer on the outside wall. The colder it is there, the hotter the water in the pipes.', ['the air in the church', 'the air outside', 'the water in the pipes'], 1, false],
    ['The heating of an old church has its thermometer beside the organ. When it is too cold there, more hot water runs through the pipes.', ['the air in the church', 'the air outside', 'the water in the pipes'], 0, true],
    ['The sprinklers of a golf course run every night from 3.00 to 3.20 a.m.', ['how wet the soil is', 'how much water has run', CLOCK], 2, false],
    ['The sprinklers of a golf course have a probe in the soil. They start when it finds the soil too dry, and stop when it finds it wet enough.', ['how wet the soil is', 'how much water has run', CLOCK], 0, true],
    ['A dishwasher washes for 70 minutes, whatever is in it.', ['how clear the water is', 'how many plates it holds', CLOCK], 2, false],
    ['A dishwasher sends light through its water again and again. It goes on washing until the water stays clear.', ['how clear the water is', 'how many plates it holds', CLOCK], 0, true],
    ['A machine fills bottles with syrup. For every bottle a valve opens for two seconds.', ['the weight of the bottle', 'how many bottles are full', CLOCK], 2, false],
    ['A machine fills bottles with syrup. Each bottle stands on a scale, and the valve shuts when the scale shows 500 grams.', ['the weight of the bottle', 'how many bottles are full', CLOCK], 0, true],
    ['A moving staircase stands still until somebody steps on a mat in front of it. Then it runs for a minute.', ['a foot on the mat', 'the speed of the steps', CLOCK], 0, false],
    ['A moving staircase has to run at half a metre a second, also when it is full. A wheel under the steps measures the speed, and the motor gets more power or less.', ['a foot on the mat', 'the speed of the steps', CLOCK], 1, true]
  ];
  kind('A1.3.6', {
    id: 'words', q: 9, land: 3, form: 'Translate', tag: 'the setting', keeps: 'the five words of a loop', list: range(0, 60),
    make: function (r, item) {
      var m = MACHINES[item % 10], second = SECOND[(item * 7 + Math.floor(item / 10) * 5) % 12], five = r.shuffle([0, 1, 2, 3, 4]), LOOP = ['open', 'closed'];
      function ask(i) { var t = m[i + 1]; return pick(t, WORDS, WORDS[i], WORDS.map(function (w, j) { return [w, t.charAt(0).toUpperCase() + t.slice(1) + ': ' + ASKS[j]]; })); }
      var b = five.map(ask);
      return {
        spec: { machine: m[0], things: five.map(function (i) { return m[i + 1]; }), second: second[0] },
        stem: [P('**The first machine.** ' + m[0]), P('**The second machine.** ' + second[0])],
        parts: [
          part('The first machine: what is what?', [[b[0]], [b[1]], [b[2]], [b[3], b[4]]], { show: [TABLE(['in this machine', 'in the words of a loop'], five.map(function (i) { return [m[i + 1], WORDS[i]]; }))] }),
          part('The second machine', [
            [pick('it measures', second[1], second[1][second[2]], second[1].map(function (o) { return [o, 'It measures: which words of the text speak of a sensor?']; }))],
            [pick('its loop is', LOOP, LOOP[second[3] ? 1 : 0], LOOP.map(function (o) { return [o, 'Its loop: does a sensor measure what this machine changes?']; }))]
          ], { why: second[3] ? 'Its sensor measures what the machine itself changes, so the result comes back to it.' : second[2] === 2 ? 'It has no sensor, so nobody measures the result.' : 'It has a sensor, but that one does not measure what the machine changes. The result never comes back.' })
        ]
      };
    }
  });

  // ---------- question 10: a lens that moves against the shaking of a hand ----------
  // The sensor feels the camera in 30 questions (an open loop), and it looks at the finished picture in 30 (a closed one)
  kind('A1.3.6', {
    id: 'shake', q: 10, land: 3, form: 'Why like that?', tag: 'the time', keeps: 'a signal that must not be late', list: range(0, 60),
    make: function (r, item) {
      var sees = item % 2 === 1, all = [10, 20, 25, 50][Math.floor(item / 2) % 4], worst = 500 / all, slow = r.sample([1, 2, 4, 5].filter(function (f) { return f < worst / 3; }), 2), three = r.shuffle(slow.concat([worst])), best = Math.min.apply(null, slow);
      var a = r.int(1, Math.floor(all / 3)), b = r.int(1, Math.floor(all / 3)), c = all - a - b, HZ = three.map(function (f) { return f + ' Hz'; }), half = three.map(function (f) { return 500 / f; }), LOOP = ['open', 'closed'];
      function wave(f) { return num('half a wave at ' + f + ' Hz, in ms', 500 / f, [[1000 / f, f + ' Hz: that is a whole wave.'], [f, f + ' Hz: that is how often the picture shakes in a second. How long does one time last?'], [f / 2, f + ' Hz: how many milliseconds has a second?'], [0.5 / f, f + ' Hz: that is in seconds.'], [250 / f, f + ' Hz: that is a quarter of a wave.']]); }
      return {
        spec: { times: [a, b, c], shakes: three, sensor: sees ? 'picture' : 'camera' },
        stem: [
          P('A hand is never quite still, and a photo of a distant bird gets blurred. So in some cameras a sensor measures the shaking, a chip works out the opposite, and a tiny motor moves a piece of glass the other way. The two movements should cancel out.'),
          P('In this camera the sensor needs ' + a + ' ms, the chip ' + b + ' ms and the motor ' + c + ' ms. If the glass moves half a wave too late, both movements go the same way, and the picture shakes twice as much.')
        ],
        parts: [
          part('From the shake to the glass', [[num('the glass moves too late by, in ms', all, [[Math.max(a, b, c), 'Too late: do the three work at the same time, or one after the other?'], [all - c, 'Too late: the motor needs time too.'], [all - a, 'Too late: the sensor needs time too.']])]], { why: a + ' + ' + b + ' + ' + c + ' = ' + all + ' ms, one after the other.' }),
          part('Three kinds of shaking. At ' + three[0] + ' Hz the picture moves to and fro ' + (three[0] === 1 ? 'once' : three[0] + ' times') + ' a second.', [[wave(three[0])], [wave(three[1]), wave(three[2])]], { why: three.map(function (f) { return '1,000 \u00f7 ' + f + ' \u00f7 2 = ' + nf(500 / f); }).join('. ') + '.' }),
          part('So what does this camera do?', [
            [pick('the picture shakes twice as much at', HZ, worst + ' Hz', HZ.map(function (h) { return [h, 'Twice as much: for which shaking is the delay half a wave?']; }))],
            [pick('the glass helps most at', HZ, best + ' Hz', HZ.map(function (h) { return [h, 'Helps most: where is the delay the smallest part of a wave?']; }))]
          ], { why: 'The delay is always ' + all + ' ms. At ' + worst + ' Hz that is half a wave, and at ' + best + ' Hz it is only a small part of one.' }),
          part(sees ? 'In another camera the sensor looks at the finished picture, behind the moving glass.' : 'In this camera the sensor feels how the camera itself turns. It does not look at the picture.', [[pick('the loop that holds the picture still is', LOOP, LOOP[sees ? 1 : 0], LOOP.map(function (o) { return [o, 'Does the sensor measure what the glass has done?']; }))]], { why: sees ? 'The sensor sees what is left of the shaking after the glass has moved. That is feedback.' : 'The sensor knows the shaking, but not what the glass has made of it.' })
        ]
      };
    }
  });
});
