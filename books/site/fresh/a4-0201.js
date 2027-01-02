/* The fresh questions of unit A4.2.1, data cleaning. Only the page of this unit loads this script: see "Fresh questions" in site/README.md.
   This unit prints no program. tools/fresh/a4_0201.py answers each question again in another way: it reads the times as people wrote
   them and lets a clock run hour by hour, it goes through the steps of a plan line by line on the table, and it works with whole
   fractions where this script works with decimals. Every scene and every number here was made up for practice. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, text = K.text, P = K.P, TABLE = K.TABLE, range = K.range, nf = K.nf, many = K.many;
  K.listings('A4.2.1', {}, {});

  function until(f) { var tries = 0, x; do { x = f(); tries += 1; if (tries > 60000) throw new Error('no question after 60,000 tries'); } while (!x); return x; }
  function others(all, right) { return all.filter(function (x) { return x !== right; }); }
  function has(a, x) { return a.indexOf(x) >= 0; }
  function uniq(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }); }
  function total(a) { return a.reduce(function (x, y) { return x + y; }, 0); }
  function two(n) { return (n < 10 ? '0' : '') + n; }
  function dec(x) { return Math.round(x * 100000) / 100000; }                             // without the dust of binary fractions
  function places(x, n) { var k = Math.pow(10, n); return Math.abs(Math.round(x * k) - x * k) < 1e-7; }      // has x at most n places after the point?

  // ---------- question 1: the times of one night, each written in its own way ----------
  var EVENING = { 18: 'six', 19: 'seven', 20: 'eight', 21: 'nine' };
  function shown(t) { return two(Math.floor(t / 60) % 24) + ':' + two(t % 60); }          // t: minutes since the midnight before the evening
  function twelve(t) { return (Math.floor(t / 60) + 11) % 12 + 1; }
  var WAYS = {
    dot: function (t) { return twelve(t) + '.' + two(t % 60) + (Math.floor(t / 60) % 24 > 11 ? ' pm' : ' am'); },
    h: function (t) { return two(Math.floor(t / 60) % 24) + two(t % 60) + 'h'; },
    past: function (t) { var m = t % 60, to = m > 30, k = to ? 60 - m : m; return (k === 15 ? 'quarter' : k === 30 ? 'half' : k) + (to ? ' to ' + twelve(t + 60) : ' past ' + twelve(t)); },
    mid: function (t) { return Math.abs(1440 - t) + ' min ' + (t < 1440 ? 'before' : 'after') + ' midnight'; }
  };
  var THREE = (function () { var w = ['dot', 'h', 'past', 'mid'], out = []; w.forEach(function (a) { w.forEach(function (b) { w.forEach(function (c) { if (a !== b && b !== c && a !== c && c !== 'mid') out.push([a, b, c]); }); }); }); return out; }());
  kind('A4.2.1', {
    id: 'clock', q: 1, land: 1, form: 'Translate', tag: 'the way of writing a time', keeps: 'the time that is meant', list: range(0, 60),
    make: function (r, item) {
      var S = 18 + item % 4, open = S * 60, ways = THREE[(item * 7) % THREE.length], over = item % 4 !== 3;      // over: the two times of the last part lie on both sides of midnight
      function some(from, to) { return r.int(Math.ceil((from + 5) / 5), Math.floor((to - 5) / 5)) * 5; }             // never on the full hour: see "fits"
      function fits(t) { return t % 60 !== 0; }
      var it = until(function () {
        var late = some(ways[0] === 'mid' ? 1380 : Math.max(open, 1200), 1440), lines = [[late, ways[0]], [some(1440, 1500), ways[1]], [some(1500, 1790), ways[2]]];
        if (!lines.every(function (x) { return fits(x[0]); })) return null;
        var first = item % 3 === 0 ? some(open + 60, 1440) : some(1440, 1560), second = some(1560, 1790), model = some(open + 60, 1430);
        if (![first, second, model].every(fits)) return null;
        var a = over ? some(Math.max(open, 1260), 1440) : r.bool() ? some(open, 1320) : some(1440, 1620), b = over ? some(1440, 1560) : a + r.int(13, 29) * 5;
        if (!fits(a) || !fits(b) || Math.floor(a / 60) === Math.floor(b / 60) || (!over && a < 1440 && b >= 1440) || b > 1790) return null;
        var all = lines.map(function (x) { return x[0]; }).concat([first, second, model, a, b]);
        if (uniq(all).length < all.length) return null;
        return { lines: r.shuffle(lines), ask: [first, second], model: model, pair: [a, b] };
      });
      function count(t) { return Math.floor((t - open) / 60); }
      function hour(t) { return Math.floor(t / 60) % 24; }
      function typed(x, i) {
        var t = x[0], way = x[1], H = hour(t), M = two(t % 60), right = shown(t), forms = H < 10 ? [right, H + ':' + M] : [right], L = 'Line ' + (i + 1) + ': ', h12 = twelve(t);
        var colon = L + 'write hours and minutes with a colon, as in the example.', half = L + (way === 'dot' ? 'in which half of the day is ' + (H > 11 ? 'pm' : 'am') + '?' : 'is that in the ' + (H > 11 ? 'morning, or in the evening?' : 'afternoon, or in the night?')), w = [];
        w.push([two(H) + '.' + M, colon], [H + '.' + M, colon], [two(H) + M, colon], [two(H) + M + 'h', colon], [h12 + '.' + M, colon]);
        if (H === 0) w.push(['12:' + M, L + 'that is after noon. Which number does a 24-hour clock show after 23:59?'], ['24:' + M, L + 'which number does a 24-hour clock show after 23:59?']);
        else w.push([(H > 11 ? H - 12 : H + 12) + ':' + M, half], [two(H > 11 ? H - 12 : H + 12) + ':' + M, half]);
        if (way === 'past' && t % 60 > 30) { var n = hour(t + 60), k = two(60 - t % 60); w.push([two(n) + ':' + k, L + '“to” means before the full hour, and not after it.'], [n + ':' + k, L + '“to” means before the full hour, and not after it.'], [twelve(t + 60) + ':' + k, L + '“to” means before the full hour, and not after it.'], [two(n) + ':' + M, L + 'has this hour begun yet?'], [n + ':' + M, L + 'has this hour begun yet?']); }
        if (way === 'mid') { var back = shown(2880 - t); w.push([back, L + 'is that before midnight, or after it?'], [back.replace(/^0/, ''), L + 'is that before midnight, or after it?']); }
        return text('line ' + (i + 1), forms, w, right);
      }
      function counted(t) {
        var n = count(t), H = hour(t), L = shown(t) + ': ', word = EVENING[S];
        return num(shown(t), n, [[H, L + 'that is the hour of the clock. Begin to count at ' + word + ' in the evening.'], [n + 1, L + 'only whole hours count. Has the next one gone by?'], [n - 1, L + 'count once more, hour by hour, from ' + word + ' in the evening.'],
          [H - S, L + 'a night runs over midnight.'], [n + 12, L + 'begin in the evening, not in the morning.'], [dec(n + t % 60 / 60), L + 'only whole hours count.']]);
      }
      var a = it.pair[0], b = it.pair[1], by = Math.abs(hour(a) - hour(b)), on = count(b) - count(a), real = dec((b - a) / 60);
      return {
        spec: { from: EVENING[S], lines: it.lines.map(function (x) { return WAYS[x[1]](x[0]); }), ask: it.ask.map(shown), pair: it.pair.map(shown) },
        stem: [
          P('A nature club asks people to write down when they heard an owl. Everybody means the same night, from ' + EVENING[S] + ' in the evening to six in the morning. And everybody writes the time in their own way.'),
          TABLE(['line', 'heard at'], it.lines.map(function (x, i) { return [String(i + 1), WAYS[x[1]](x[0])]; }), 'Three lines of the list')
        ],
        parts: [
          part('Write the three times with hours and minutes on a 24-hour clock, such as 09:05.', [it.lines.map(typed)]),
          part('A night runs over midnight. So the club counts the whole hours after ' + EVENING[S] + ' in the evening, and ' + shown(it.model) + ' gets a ' + count(it.model) + '. Which number do these two times get?', it.ask.map(function (t) { return [counted(t)]; }),
            { why: 'From ' + EVENING[S] + ' in the evening to midnight it is ' + many(24 - S, 'hour', 'hours') + '. After midnight the count goes on.' }),
          part('One person hears an owl at ' + shown(a) + ', and again at ' + shown(b) + '. How far apart are the two if you take only the hour of the clock, ' + hour(a) + ' and ' + hour(b) + '? And on the scale of the club?', [[
            num('by the hour of the clock', by, [[-by, 'By the clock: how far apart, whichever comes first?'], [on, 'By the clock: take one of the two hours away from the other, as a program would.'], [real, 'By the clock: take one of the two hours away from the other, as a program would.'], [0, 'By the clock: take one of the two hours away from the other.']]),
            num('on the scale of the club', on, [[by, 'On the scale: which numbers do the two get when you count from ' + EVENING[S] + ' in the evening?'], [real, 'On the scale: there are only whole numbers on it.'], [count(b), 'On the scale: that is the number of ' + shown(b) + '. How far is it from the other one?'], [-on, 'On the scale: how far apart, whichever comes first?'], [0, 'On the scale: which numbers do the two get?']])
          ]], { why: over ? 'The hour of the clock jumps from 23 to 0 in the middle of the night. The count of the club goes on.' : 'Both times lie on the same side of midnight. So the hour of the clock does no harm here.' })
        ]
      };
    }
  });

  // ---------- question 2: lines that look alike ----------
  var PAIRS = [['copy', 'who'], ['day', 'way'], ['way', 'hour'], ['who', 'day'], ['hour', 'copy'], ['way', 'who'], ['day', 'hour'], ['copy', 'day'], ['who', 'way'], ['copy', 'way'],
    ['hour', 'who'], ['copy', 'hour'], ['day', 'copy'], ['way', 'day'], ['who', 'hour'], ['hour', 'way'], ['day', 'who'], ['who', 'copy'], ['way', 'copy'], ['hour', 'day']];
  var LISTS = [
    { open: 'After a storm a weather service asks people how large the hailstones were. Every sender has a number.', col: 'size', month: 'June', from: 13, to: 19,
      value: function (r) { return r.pick([15, 20, 25, 30, 35, 40, 45, 50]); }, one: function (v) { return v + ' mm'; }, other: function (v) { return v / 10 + ' cm'; },
      say: { copy: 'every box says the same', way: 'one report, written in two ways', who: 'two people saw this hail', day: 'it hailed on two days', hour: 'it hailed twice on this day', same: 'the size is the same in both' },
      saw: 'hail of the same size', it: 'the same hail', equal: 'the same size' },
    { open: 'An office collects what people write about strange lights in the evening sky. Every sender has a number.', col: 'lights', month: 'July', from: 18, to: 21,
      value: function (r) { return r.int(2, 9); }, one: function (v) { return String(v); }, other: function (v) { return ['two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'][v - 2]; },
      say: { copy: 'every box says the same', way: 'one report, written in two ways', who: 'two people saw these lights', day: 'lights came on two days', hour: 'lights came twice on this day', same: 'the number is the same in both' },
      saw: 'the same number of lights', it: 'the same lights', equal: 'the same number' }
  ];
  var LOOK = {
    copy: 'The reason: read every box of the two lines. Do all of them say the same?', way: 'The reason: look for what differs between the two lines. Is it only the way of writing?', who: 'The reason: look at the numbers of the senders.',
    day: 'The reason: look at the days.', hour: 'The reason: look at the times.', same: 'The reason: that is only one box. What do the others say?'
  };
  kind('A4.2.1', {
    id: 'pairs', q: 2, land: 1, form: 'Compare', tag: 'two pairs of lines', keeps: 'one list of reports', list: range(0, 60),
    make: function (r, item) {
      var s = LISTS[item % 2], want = PAIRS[(item * 3 + Math.floor(item / 20)) % 20];
      var it = until(function () {
        function report() { return { who: r.int(101, 399), day: r.int(1, 28), time: r.int(s.from * 12, s.to * 12 - 1) * 5, v: s.value(r), clock: false, word: false }; }
        function like(a, sort) {
          var b = { who: a.who, day: a.day, time: a.time, v: a.v, clock: a.clock, word: a.word };
          if (sort === 'who') b.who = r.int(101, 399);
          if (sort === 'day') b.day = a.day + r.int(1, 6);
          if (sort === 'hour') b.time = a.time + r.int(24, 60) * 5;
          if (sort === 'way') { if (r.bool()) b.clock = true; else b.word = true; }
          return b;
        }
        var a = report(), c = report(), b = like(a, want[0]), d = like(c, want[1]), rest = [report(), report()], all = [a, b, c, d].concat(rest);
        if (b.day > 30 || d.day > 30 || b.time >= 1435 || d.time >= 1435) return null;
        if (uniq([a.who, c.who, rest[0].who, rest[1].who].concat(want[0] === 'who' ? [b.who] : [], want[1] === 'who' ? [d.who] : [])).length < 4 + (want[0] === 'who') + (want[1] === 'who')) return null;
        if (uniq([a, c, rest[0], rest[1]].map(function (x) { return x.v; })).length < 4 || uniq([a, c, rest[0], rest[1]].map(function (x) { return x.time; })).length < 4) return null;      // nobody else has the same number or the same time
        if (uniq([a.day, b.day, c.day, d.day, rest[0].day, rest[1].day]).length < (want[0] === 'day') + (want[1] === 'day') + 4) return null;
        var order = r.shuffle(range(0, 6)), at = range(0, 6).map(function (i) { return order.indexOf(i) + 1; });
        return { rows: order.map(function (i) { return all[i]; }), pairs: [[at[0], at[1]].sort(), [at[2], at[3]].sort()], of: [[a, b], [c, d]] };
      });
      function time(x) { return x.clock ? twelve(x.time) + '.' + two(x.time % 60) + (x.time < 720 ? ' am' : ' pm') : shown(x.time); }
      function value(x) { return x.word ? s.other(x.v) : s.one(x.v); }
      var extra = r.shuffle(['copy', 'way', 'who', 'day', 'hour'].filter(function (x) { return !has(want, x); })), keys = r.shuffle(want.concat(['same', extra[0]])), options = keys.map(function (k) { return s.say[k]; });
      function why(sort, p) {
        var a = p[0], b = p[1];
        return sort === 'copy' ? 'One report was sent twice. The second line says nothing new.' :
          sort === 'way' ? (b.clock ? shown(a.time) + ' and ' + time(b) + ' are the same time.' : value(a) + ' and ' + value(b) + ' are ' + s.equal + '.') + ' So one report was sent twice.' :
            sort === 'who' ? 'Two people saw ' + s.it + '. That makes two reports, and both stay.' :
              sort === 'day' ? 'One person saw ' + s.saw + ' on two days. Both reports stay.' : 'One person saw ' + s.saw + ' at ' + shown(a.time) + ' and at ' + shown(b.time) + '. Both reports stay.';
      }
      function ask(i, open) {
        var sort = want[i], gone = sort === 'copy' || sort === 'way';
        return part(open + ' lines ' + it.pairs[i][0] + ' and ' + it.pairs[i][1] + '. Do you delete one of the two? And what is the reason?', [
          [pick('delete one', ['yes', 'no'], gone ? 'yes' : 'no', [[gone ? 'no' : 'yes', 'Yes or no: would the list lose anything without one of these two lines?']])],
          [pick('the reason', options, s.say[sort], others(keys, sort).map(function (k) { return [s.say[k], LOOK[k]]; }))]
        ], { why: why(sort, it.of[i]) });
      }
      return {
        spec: { col: s.col, rows: it.rows.map(function (x) { return [x.who, x.day + ' ' + s.month, time(x), value(x)]; }), pairs: it.pairs },
        stem: [P(s.open), TABLE(['line', 'sender', 'day', 'time', s.col], it.rows.map(function (x, i) { return [String(i + 1), String(x.who), x.day + ' ' + s.month, time(x), value(x)]; }), 'Six lines of the list')],
        parts: [ask(0, 'A program looks for lines that are alike. First it shows you'), ask(1, 'Then it shows you')]
      };
    }
  });

  // ---------- question 3: two columns on one scale ----------
  kind('A4.2.1', {
    id: 'scale', q: 3, land: 2, form: 'Trace', tag: 'the scale of a column', keeps: 'the icebergs of one summer', list: range(0, 60),
    make: function (r, item) {
      var sort = ['above', 'below', 'above', 'inside', 'below', 'above', 'inside', 'below', 'above', 'inside'][item % 10], N = r.int(14, 38), goal = [0, 1, -1, 2, -2, 0][item % 6];
      var it = until(function () {
        var lo = r.int(6, 12) * 10, R = r.pick([100, 200, 400, 500]), step = R / 20, mean = r.int(22, 40), sd = r.pick([4, 5, 8, 10]), up = r.int(1, 9), down = -r.int(1, 9), unit = sd === 4 ? 1 : sd === 8 ? 2 : 1;
        var k = [r.int(2, 18), r.int(2, 18)], m = sort === 'above' ? r.int(22, 30) : sort === 'below' ? -r.int(1, 8) : r.int(3, 17);
        var len = k.map(function (x) { return lo + x * step; }), high = r.shuffle([mean + up * unit, mean + down * unit]), next = lo + m * step, other = mean + goal * sd;
        if (k[0] === k[1] || has(k, m) || next < 15 || high.some(function (h, i) { return h < 6 || h > len[i] * 0.5 || Math.abs(h - mean) > 2.4 * sd || h === other; }) || other < 5 || uniq(high.map(function (h) { return Math.abs(h - mean); })).length < 2) return null;
        if (Math.abs(high[0] - mean) === sd && Math.abs(high[1] - mean) === sd) return null;
        return { lo: lo, hi: lo + R, R: R, mean: mean, sd: sd, len: len, high: high, next: next, other: other };
      });
      function mm(v) { return dec((v - it.lo) / it.R); }
      function z(v) { return dec((v - it.mean) / it.sd); }
      function long(name, v) {
        var L = name + ', length: ';
        return num(name + ': length', mm(v), [[dec(v / it.R), L + 'take the smallest value away before you divide.'], [dec(Math.round(v / it.R * 100) / 100), L + 'take the smallest value away before you divide.'], [dec(Math.round((v - it.lo) / it.hi * 100) / 100), L + 'divide by the largest minus the smallest, and not by the largest.'],
          [dec(Math.round(v / it.hi * 100) / 100), L + 'take the smallest value away twice: from the value, and from the largest.'], [v - it.lo, L + 'divide by the largest minus the smallest.'], [dec(1 - mm(v)), L + 'begin to count at the smallest value, not at the largest.'], [dec(mm(v) * 100), L + 'the scale goes from 0 to 1, not to 100.']]);
      }
      function tall(name, v) {
        var L = name + ', height: ', d = v - it.mean;
        return num(name + ': height', z(v), [[-z(v), L + 'is ' + v + ' above the mean, or below it?'], [d, L + 'how many standard deviations is that?'], [-d, L + 'how many standard deviations is that, and is ' + v + ' above the mean or below it?'], [dec(v / it.sd), L + 'take the mean away first.'], [dec(Math.round(v / it.mean * 100) / 100), L + 'take the mean away, and do not divide by it.']]);
      }
      var far = mm(it.next), options = ['it is longer than all ' + N + ' in the list', 'it is shorter than all ' + N + ' in the list', 'it lies between the shortest and the longest', 'somebody has made a mistake'], right = options[sort === 'above' ? 0 : sort === 'below' ? 1 : 2];
      var ends = 'The number tells you: where do 0 and 1 lie in metres?';
      return {
        spec: { n: N, lengths: [it.lo, it.hi], mean: it.mean, sd: it.sd, bergs: [[it.len[0], it.high[0]], [it.len[1], it.high[1]]], z: goal, next: it.next },
        stem: [
          P('A ship measures icebergs, so that other ships can keep away from them. This summer it has measured ' + N + '. Their lengths go from ' + it.lo + ' to ' + it.hi + ' m. Their heights above the water have a mean of ' + it.mean + ' m and a standard deviation of ' + it.sd + ' m.'),
          TABLE(['iceberg', 'length in m', 'height in m'], [['A', String(it.len[0]), String(it.high[0])], ['B', String(it.len[1]), String(it.high[1])]], 'Two icebergs of the list'),
          P('**Min-max:** (value − smallest) ÷ (largest − smallest). **Z-score:** (value − mean) ÷ standard deviation.')
        ],
        parts: [
          part('Work out min-max for the two lengths, and the z-score for the two heights.', [[long('A', it.len[0]), long('B', it.len[1])], [tall('A', it.high[0]), tall('B', it.high[1])]], {
            show: [TABLE(['', 'length, min-max', 'height, z-score'], [0, 1].map(function (i) { return ['AB'.charAt(i), '(' + it.len[i] + ' − ' + it.lo + ') ÷ ' + it.R + ' = ' + nf(mm(it.len[i])), '(' + it.high[i] + ' − ' + it.mean + ') ÷ ' + it.sd + ' = ' + nf(z(it.high[i]))]; }))],
            rule: 'One mark for the two lengths, and one for the two heights.'
          }),
          part('Another iceberg of the list has a height with a z-score of ' + nf(goal) + '. How high is it?', [[num('height in m', it.other, [[goal, 'That is the z-score. Which height gets it?'], [it.sd, 'That is one standard deviation.'], [goal ? it.mean - goal * it.sd : it.mean + it.sd, 'Work out the z-score of your answer. Is it ' + nf(goal) + '?'], [it.mean, 'Work out the z-score of your answer. Is it ' + nf(goal) + '?'], [it.mean + goal, 'How many metres is one standard deviation?'], [goal * it.sd, 'Count from the mean, not from 0.']])]],
            { why: goal ? 'A z-score counts in standard deviations from the mean: ' + it.mean + (goal > 0 ? ' + ' : ' − ') + Math.abs(goal) + ' × ' + it.sd + ' = ' + it.other + '.' : 'A z-score of 0 is the mean.' }),
          part('The next day the ship measures an iceberg of ' + it.next + ' m. What does min-max make of its length, with the same smallest and largest value as before? And what does this number tell you?', [
            [num('min-max', far, [[1, 'Min-max: put ' + it.next + ' into the rule, and believe what comes out.'], [0, 'Min-max: put ' + it.next + ' into the rule, and believe what comes out.'], [-far, 'Min-max: which is larger, ' + it.next + ' or ' + it.lo + '?'], [dec(it.next / it.R), 'Min-max: take the smallest value away before you divide.'], [dec(Math.round(it.next / it.hi * 100) / 100), 'Min-max: take the smallest value away twice: from the value, and from the largest.'], [it.next - it.lo, 'Min-max: divide by the largest minus the smallest.'], [dec(1 - far), 'Min-max: begin to count at the smallest value, not at the largest.']])],
            [pick('the number tells you', options, right, others(options, right).map(function (o) { return [o, o === options[3] ? 'The number tells you: can the sea bring an iceberg that is not like those in the list?' : ends]; }))]
          ], { why: '(' + it.next + ' − ' + it.lo + ') ÷ ' + it.R + ' = ' + nf(far) + '. ' + (sort === 'above' ? 'The largest value was only the largest of the ' + N + ' in the list. So min-max can go above 1.' : sort === 'below' ? 'The smallest value was only the smallest of the ' + N + ' in the list. So min-max can go below 0.' : 'A number between 0 and 1 means a length between the shortest and the longest in the list.') })
        ]
      };
    }
  });

  // ---------- question 4: one column in two units ----------
  kind('A4.2.1', {
    id: 'unit', q: 4, land: 2, form: 'Predict', tag: 'the unit of one column', keeps: 'one new starfish, two kinds', list: range(0, 60),
    make: function (r, item) {
      var mm = item % 2 === 1, U = mm ? 1000 : 100, name = mm ? 'millimetres' : 'centimetres', short = mm ? 'mm' : 'cm';
      var want = ['AB', 'BA', 'AB', 'AA', 'BA', 'BB'][Math.floor(item / 2) % 6], last = want === 'AA' ? 'A' : want === 'BB' ? 'B' : ['A', 'B'][Math.floor(item / 12) % 2 ^ item % 2];      // who is nearer in metres, in the small unit, and after min-max
      var it = until(function () {
        var la = r.pick([5, 6]), lw = r.pick([1, 2]), arms = [0, 1, 2].map(function () { return r.int(la, la + 10); }), wide = [0, 1, 2].map(function () { return r.int(lw, lw + 5); });      // the widths in tenths of a metre
        var da = [Math.abs(arms[1] - arms[0]), Math.abs(arms[2] - arms[0])], dw = [Math.abs(wide[1] - wide[0]), Math.abs(wide[2] - wide[0])];
        if (da[0] < 1 || da[1] < 1 || dw[0] < 1 || dw[1] < 1 || da[0] > 6 || da[1] > 6 || da[0] === da[1] || dw[0] === dw[1] || arms[0] === la || wide[0] === lw) return null;
        function near(f) { var x = f(0), y = f(1); return Math.abs(x - y) < 1e-9 ? '' : x < y ? 'A' : 'B'; }
        var m = near(function (i) { return da[i] * da[i] + dw[i] * dw[i] / 100; }), s = near(function (i) { return da[i] * da[i] + Math.pow(dw[i] * U / 10, 2); }), c = near(function (i) { return da[i] * da[i] / 100 + Math.pow(dw[i] * 2 / 10, 2); });
        return m + s === want && c === last ? { la: la, lw: lw, arms: arms, wide: wide, da: da, dw: dw } : null;
      });
      function sum(i, u) { return dec(it.da[i] * it.da[i] + Math.pow(it.dw[i] * u / 10, 2)); }
      function w(i, u) { return nf(dec(it.wide[i] * u / 10)); }
      var a = it.da[0], b = it.dw[0], B = b * U / 10, d = b / 10, sm = sum(0, 1), sc = sum(0, U), no = ['A', 'B'];
      var first = num('with metres', sm, [[dec(a + d), 'With metres: square both differences before you add them.'], [dec(a * a + d), 'With metres: square the difference in the width as well.'], [dec(a + d * d), 'With metres: square the difference in the arms as well.'], [a * a, 'With metres: the widths differ, too.'], [dec(d * d), 'With metres: the arms differ, too.'],
        [dec(a * a + d * d * 10), 'With metres: count the places after the point in ' + nf(d) + ' × ' + nf(d) + '.'], [dec(a * a + d * d / 10), 'With metres: count the places after the point in ' + nf(d) + ' × ' + nf(d) + '.'], [dec(Math.pow(a + d, 2)), 'With metres: square each difference alone, and add then.']]);
      var then = num('with ' + name, sc, [[a + B, 'With ' + name + ': square both differences before you add them.'], [a * a + B, 'With ' + name + ': square the difference in the width as well.'], [B * B, 'With ' + name + ': the arms differ, too.'], [dec(sm * U), 'With ' + name + ': change the unit first, and square then.'], [dec(a * a + d * d * U), 'With ' + name + ': change the unit first, and square then.'],
        [sm, 'With ' + name + ': how many ' + name + ' are ' + nf(d) + ' m?'], [a * a + B * B / 10, 'With ' + name + ': count the zeros of ' + nf(B) + ' × ' + nf(B) + '.'], [a * a + B * B * 10, 'With ' + name + ': count the zeros of ' + nf(B) + ' × ' + nf(B) + '.'], [Math.pow(a + B, 2), 'With ' + name + ': square each difference alone, and add then.']]);
      function nearer(label, right, say) { return pick(label, no, right, [[right === 'A' ? 'B' : 'A', say]]); }
      function arm(i) { return dec((it.arms[i] - it.la) / 10); }
      function width(i) { return dec((it.wide[i] - it.lw) / 5); }
      var lo = it.lw / 10, hi = lo + 0.5, lo2 = it.lw * U / 10, hi2 = lo2 + U / 2, x = it.wide[0], on = width(0);
      function scaled(label, v, l, h) {
        var L = 'From ' + label + ': ', R = h - l;
        return num('from ' + label, on, [[dec(v / R), L + 'take the smallest value away before you divide.'], [dec(Math.round(v / h * 100) / 100), L + 'take the smallest value away twice: from the value, and from the largest.'], [dec(Math.round((v - l) / h * 100) / 100), L + 'divide by the largest minus the smallest, and not by the largest.'], [dec(v - l), L + 'divide by the largest minus the smallest.'], [dec(1 - on), L + 'begin to count at the smallest value, not at the largest.']]);
      }
      var s1 = dec(Math.pow(arm(0) - arm(1), 2) + Math.pow(on - width(1), 2)), s2 = dec(Math.pow(arm(0) - arm(2), 2) + Math.pow(on - width(2), 2)), ea = dec(Math.abs(arm(0) - arm(1))), ew = dec(Math.abs(on - width(1)));
      return {
        spec: { arms: it.arms, metres: it.wide.map(function (v) { return v / 10; }), per: U, other: [sum(1, 1), sum(1, U)], from: [[it.la, it.la + 10], [lo, dec(hi)]] },
        stem: [
          P('A diver has found a starfish. Which of two kinds, A or B, is it more like? For each kind a program squares the difference in arms, squares the difference in width, and adds the two. The smaller sum is the nearer kind.'),
          TABLE(['', 'arms', 'width in m', 'width in ' + short], ['the new one', 'kind A', 'kind B'].map(function (n, i) { return [n, String(it.arms[i]), w(i, 1), w(i, U)]; })),
          P('For kind B the sum is ' + nf(sum(1, 1)) + ' with metres, and ' + nf(sum(1, U)) + ' with ' + name + '.')
        ],
        parts: [
          part('Work out the sum for kind A, first with metres and then with ' + name + '.', [[first], [then]], { why: 'With metres it is ' + a + '² + ' + nf(d) + '² = ' + a * a + ' + ' + nf(dec(d * d)) + '. With ' + name + ' it is ' + a + '² + ' + nf(B) + '² = ' + a * a + ' + ' + nf(B * B) + '.' }),
          part('Which kind does the program name?', [[nearer('with metres', want.charAt(0), 'With metres: which kind has the smaller sum?'), nearer('with ' + name, want.charAt(1), 'With ' + name + ': which kind has the smaller sum?')]],
            { why: 'In ' + name + ' the numbers of the widths are ' + nf(U) + ' times as large, and the numbers of the arms are the same as before. So ' + (mm ? 'the width alone decides.' : 'the width counts far more than the arms.') + (want.charAt(0) === want.charAt(1) ? ' This time both columns name the same kind, and that is luck.' : ' Nothing but the unit has changed the answer.') }),
          part('Now the widths go through min-max. They go from ' + nf(lo) + ' to ' + nf(dec(hi)) + ' m, and that is from ' + nf(lo2) + ' to ' + nf(hi2) + ' ' + short + '. What becomes of the width of the new one?', [[scaled('metres', x / 10, lo, hi), scaled(name, x * U / 10, lo2, hi2)]],
            { why: 'Min-max is (value − smallest) ÷ (largest − smallest). In ' + name + ' both differences are ' + nf(U) + ' times as large. So the result stays the same.', rule: 'One mark for both numbers.' }),
          part('The arms go through min-max as well. Now kind A is (' + nf(arm(1)) + ',\u00a0' + nf(width(1)) + ') and kind B is (' + nf(arm(2)) + ',\u00a0' + nf(width(2)) + '), with the arms first. The new one has ' + nf(arm(0)) + ' for its arms. Work out the sum for kind A once more. For kind B it is now ' + nf(s2) + '. Which kind is nearer?', [[
            num('sum for kind A', s1, [[dec(ea + ew), 'The sum: square both differences before you add them.'], [dec(ea * ea + ew), 'The sum: square the difference in the width as well.'], [dec(ea + ew * ew), 'The sum: square the difference in the arms as well.'], [dec(ea * ea), 'The sum: the widths differ, too.'], [dec(ew * ew), 'The sum: the arms differ, too.'], [dec((ea * ea + ew * ew) * 10), 'The sum: count the places after the point.'], [s2, 'The sum: that is kind B.']]),
            nearer('the nearer kind', last, 'The nearer kind: which of the two sums is the smaller one now?')
          ]], { why: nf(ea) + '² + ' + nf(ew) + '² = ' + nf(dec(ea * ea)) + ' + ' + nf(dec(ew * ew)) + ' = ' + nf(s1) + '. On one scale both columns count, in every unit. In the drawing the nearer kind lies inside the dashed line.',
            show: [{ t: 'ml', items: [{ p: 'dots', x: { name: 'arms, min-max', to: 1, step: 0.2, mm: 45 }, y: { name: 'width, min-max', to: 1, step: 0.2, mm: 45 }, words: { '?': 'the new one', one: 'kind A', two: 'kind B' },
              dots: ['?', 'one', 'two'].map(function (sign, i) { return { at: [arm(i), width(i)], is: sign }; }), rings: [{ at: [arm(0), width(0)], k: 1 }], cap: 'All three on one scale' }] }] })
        ]
      };
    }
  });

  // ---------- question 5: four steps in another order ----------
  var BOATS = ['Blue Wave', 'North Wind', 'Silver Fin', 'Red Anchor', 'Old Friend', 'Morning Sun', 'Lucky Day', 'White Gull', 'Green Island', 'Long Night'];
  var ORDERS = ['2134', '1243', '2143', '1342', '2134', '1243', '3124', '1423', '2143', '2314', '1432', '1324'];
  var STEPS = ['Write all names of boats in one way.', 'Take out lines that stand there twice.', 'Empty every box with 999.', 'Fill every empty box with the mean of the numbers in its column.'];
  kind('A4.2.1', {
    id: 'order', q: 5, land: 2, form: 'Sabo', bug: true, tag: 'the order of the steps', keeps: 'one list, four steps', list: range(0, 60),
    make: function (r, item) {
      var order = ORDERS[item % 12].split('').map(Number), twin = Math.floor(item / 12) % 2 === 1, more = Math.floor(item / 24) % 2 === 1 || item % 5 === 0;      // twin: one copy is written exactly like its line. more: one more number
      function at(k) { return order.indexOf(k); }
      var late = at(2) < at(1), full = at(4) < at(3), early = at(4) < at(2);      // late: names are still written in many ways when step 2 works. full: 999 stands there when step 4 works. early: copies stand there when step 4 works
      var it = until(function () {
        var b = r.sample(BOATS, 5), d = r.int(1, 24), n = [r.int(8, 60), r.int(8, 60), r.int(8, 60)], other = r.pick([b[0].toLowerCase(), b[0].toUpperCase(), b[0].replace(' ', '')]);
        var rows = [[b[0], d, n[0]], [other, d, n[0]], [b[1], d + r.int(0, 2), 999], [b[2], d + r.int(0, 2), null], [b[3], d + r.int(0, 2), n[1]]], known = [n[0], n[1]];
        if (twin) rows.push([b[0], d, n[0]]);
        if (more) { rows.push([b[4], d + r.int(0, 2), n[2]]); known.push(n[2]); }
        if (uniq(known).length < known.length || (total(known) % known.length)) return null;
        var copies = late ? (early ? (twin ? 2 : 1) : 1) : early ? (twin ? 2 : 1) : 0;      // how many copies stand there when step 4 works
        var then = known.concat(range(0, copies).map(function () { return n[0]; }), full ? [999] : []), a = total(known) / known.length, g = total(then) / then.length;
        if (!places(g, 2) || g >= 1000 || (Math.abs(a - g) < 0.01) !== (!copies && !full) || has(known, a) || has(known, g)) return null;
        return { rows: r.shuffle(rows), known: known, then: then, a: a, g: dec(g), copies: twin ? 2 : 1 };
      });
      var out = late ? (twin ? 1 : 0) : it.copies, lines = it.rows.length, code = it.rows.map(function (x) { return x[2]; }).indexOf(999) + 1, none = it.rows.map(function (x) { return x[2]; }).indexOf(null) + 1, G = 'In the order of the gecko: ', Y = 'In the plan: ';
      var boxes = total(it.known) + 999, plain = dec(total(it.then) / (it.then.length + 1));
      function mean(list) { return dec(total(list) / list.length); }
      var both = it.known.concat([999]), dup = it.known.concat(range(0, it.copies).map(function () { return it.rows.filter(function (x) { return x[2] !== null && x[2] !== 999; }).map(function (x) { return x[2]; }).filter(function (v, i, all) { return all.indexOf(v) !== i; })[0]; }));
      var filled = num('in the plan', it.a, [[it.g, Y + 'go through the four steps of the plan one by one. Which numbers stand there when step 4 works?'], [mean(both), Y + 'has step 3 had its turn when step 4 works?'], [mean(dup), Y + 'has step 2 had its turn when step 4 works?'], [dec(Math.round(total(it.known) / (it.known.length + 1) * 100) / 100), Y + 'an empty box is not a 0. Divide by the boxes that have a number.'], [dec(Math.round(total(it.known) / (it.known.length + 2) * 100) / 100), Y + 'an empty box is not a 0. Divide by the boxes that have a number.'], [total(it.known), Y + 'that is the sum.']]
        .filter(function (w) { return places(w[0], 2); }));
      var wrong = num('in the order of the gecko', it.g, [[it.a, G + (full || it.copies ? 'go through its four steps one by one. Which numbers stand there when step 4 works?' : '')], full ? [mean(it.then.filter(function (v) { return v !== 999; })), G + 'has step 3 had its turn when step 4 works?'] : [mean(it.then.concat([999])), G + 'has step 3 had its turn when step 4 works?'],
        [mean(full ? both : it.known), G + 'which lines stand there when step 4 works?'], [dec(Math.round(plain * 100) / 100), G + 'an empty box is not a 0. Divide by the boxes that have a number.'], [total(it.then), G + 'that is the sum.'], [boxes, G + 'that is a sum.']].filter(function (w) { return places(w[0], 2); }));
      var END = ['still 999', 'an empty box', 'a 0', 'a filled number'], end = full ? 'an empty box' : 'a filled number';
      var tell = [late ? 'When step 2 works, the names are still written in different ways. So it does not find every copy.' : '', full && early && !late ? 'When step 4 works, 999 and the copies still stand there, and the program counts them all.' : full ? 'When step 4 works, 999 still stands there, and the program takes it for a number.' : early && !late ? 'When step 4 works, the copies still stand there, and their number counts more than once.' : ''].filter(Boolean);
      return {
        spec: { order: order, rows: it.rows.map(function (x) { return [x[0], x[1] + ' May', x[2]]; }), line: code },
        stem: [
          P('A harbour counts the lobsters that its boats bring in. 999 means that nobody has counted.'),
          TABLE(['line', 'boat', 'day', 'lobsters'], it.rows.map(function (x, i) { return [String(i + 1), x[0], x[1] + ' May', x[2] === null ? '(empty)' : String(x[2])]; }), ['Five', 'Six', 'Seven'][lines - 5] + ' lines of the list'),
          TABLE(['step', 'the plan'], STEPS.map(function (s, i) { return [String(i + 1), s]; })),
          P('The gecko has changed the order. Now the steps come in the order **' + order.join(', ') + '**.')
        ],
        parts: [
          part('How many lines does step 2 take out?', [
            [num('in the plan', it.copies, [[0, Y + 'after step 1 all names are written in one way. Which lines say the same then?'], [1, Y + 'after step 1 all names are written in one way. Is there only one copy?'], [it.copies + 1, Y + 'one of the equal lines stays.'], [2, Y + 'one of the equal lines stays.'], [lines - it.copies, Y + 'those are the lines that are left.']])],
            [num('in the order of the gecko', out, [[0, G + 'which lines are written in exactly the same way when step 2 works?'], [1, G + 'which lines are written in exactly the same way when step 2 works?'], [2, G + 'which lines are written in exactly the same way when step 2 works?'], [3, G + 'one of the equal lines stays.'], [lines - out, G + 'those are the lines that are left.']])]
          ]),
          part('Which number does step 4 write into an empty box?', [[filled], [wrong]], { why: (tell.length ? tell.join(' ') : 'This time the other order does no harm: step 2 still comes after step 1, and step 4 still comes last.') }),
          part('In the order of the gecko, what do you find under lobsters in line ' + code + ' in the end?', [[pick('in line ' + code, END, end, others(END, end).map(function (o) { return [o, o === 'still 999' ? 'What does step 3 do with this box?' : o === 'an empty box' ? 'Is this box empty when step 4 works?' : o === 'a 0' ? 'Does any step write a 0?' : 'Was this box empty when step 4 worked?']; }))]],
            { why: full ? 'The box was full when step 4 worked. Step 3 empties it later, and nobody fills it any more.' : 'Step 3 empties the box, and step 4 fills it. Nobody has counted these lobsters. So write beside the number that it is filled in.' })
        ]
      };
    }
  });

  // ---------- question 8: one gap, three ways to fill it ----------
  var SIZES = ['the largest', 'the smallest', 'the largest', 'in the middle', 'the largest', 'the smallest'];
  kind('A4.2.1', {
    id: 'gap', q: 8, land: 3, form: 'Like that also can?', tag: 'what a gap is filled from', keeps: 'one gap, five panes', list: range(0, 60),
    make: function (r, item) {
      var place = SIZES[item % 6], rate = [10, 15, 20, 25][Math.floor(item / 6) % 4], want = place === 'the largest' ? (item % 9 < 3 ? 'two two' : 'one two') : place === 'the smallest' ? (item % 9 < 3 ? 'one one' : 'two one') : ['one one', 'two two', 'two one', 'one two'][Math.floor(item / 6) % 4];      // who carries it: with the mean, and with the number from the area
      var it = until(function () {
        var all = range(0, 5).map(function () { return r.int(2, Math.floor(480 / rate)); }).sort(function (x, y) { return x - y; });      // the areas in tenths of a square metre
        if (uniq(all).length < 5) return null;
        var gap = place === 'the largest' ? all[4] : place === 'the smallest' ? all[0] : r.pick(all.slice(1, 4)), known = r.shuffle(all.filter(function (x) { return x !== gap; })), kg = known.map(function (x) { return dec(x * rate / 10); }), g = dec(gap * rate / 10);
        var s = kg.slice().sort(function (x, y) { return x - y; }), mean = total(kg) / 4, mid = (s[1] + s[2]) / 2;
        if (kg.concat([g, mean]).some(function (x) { return !places(x, 1); }) || !places(mid, 2) || Math.max.apply(null, kg.concat([g])) > 48 || Math.min.apply(null, kg.concat([g])) < 3) return null;
        if (Math.abs(mean - mid) < 0.6 || has(kg, mean) || has(kg, mid) || [mean, mid, g].some(function (x) { return Math.abs(x - 25) < 0.8; }) || Math.abs(mean - g) < 1 || Math.abs(mid - g) < 1) return null;
        if ((mean > 25 ? 'two' : 'one') + ' ' + (g > 25 ? 'two' : 'one') !== want) return null;
        return { known: known, kg: kg, gap: gap, g: g, mean: dec(mean), mid: dec(mid), s: s };
      });
      function m2(x) { return (x / 10).toFixed(1); }
      var sum = dec(total(it.kg)), people = ['one', 'two'], far = { mean: dec(Math.abs(it.mean - it.g)), mid: dec(Math.abs(it.mid - it.g)) };
      function hands(label, v, say) { var right = v > 25 ? 'two' : 'one'; return pick(label, people, right, [[right === 'one' ? 'two' : 'one', label.charAt(0).toUpperCase() + label.slice(1) + ': ' + say]]); }
      return {
        spec: { areas: it.known.map(function (x) { return x / 10; }).concat([it.gap / 10]), kg: it.kg, rate: rate, limit: 25 },
        stem: [
          P('A glazier sends five panes of glass to a building site. One person may carry up to 25 kg, and a heavier pane needs two. The scales broke before the last pane was weighed.'),
          TABLE(['pane', 'area in m²', 'weight in kg'], it.known.map(function (x, i) { return [String(i + 1), m2(x), nf(it.kg[i])]; }).concat([['5', m2(it.gap), '(empty)']]))
        ],
        parts: [
          part('Fill the gap with the mean of the four weights.', [[num('the mean, in kg', it.mean, [[sum, 'That is the sum. How many panes were weighed?'], [dec(sum / 5), 'How many panes were weighed?'], [it.mid, 'That is the median. The mean shares out the sum.']])]], { why: nf(sum) + ' ÷ 4 = ' + nf(it.mean) + '.' }),
          part('One square metre of this glass weighs ' + rate + ' kg. Fill the gap from the area.', [[num('from the area, in kg', it.g, [[dec(it.g * 10), 'Count the places after the point.'], [dec(it.g / 10), 'Count the places after the point.'], [rate, 'That is one square metre.'], [dec(rate / (it.gap / 10)), 'Multiply, or divide? Compare your answer with the other rows.']])]], { why: m2(it.gap) + ' × ' + rate + ' = ' + nf(it.g) + '.' }),
          part('“Then take the median in place of the mean.” Work it out.', [[num('the median, in kg', it.mid, [[it.s[1], 'With four values the median lies between the two in the middle.'], [it.s[2], 'With four values the median lies between the two in the middle.'], [dec(it.s[1] + it.s[2]), 'That is the sum of the two in the middle.'], [dec((it.kg[1] + it.kg[2]) / 2), 'Put the four weights in order first.'], [it.mean, 'That is the mean. For the median, put the four weights in order.']])]],
            { why: 'In order the four weights are ' + it.s.map(nf).join(', ') + '. The median knows the area of pane 5 as little as the mean does.' }),
          part('How many people go to carry pane 5 if the building site trusts the mean? And if it trusts the number from the area?', [[hands('with the mean', it.mean, 'what may one person carry?'), hands('from the area', it.g, 'what may one person carry?')]],
            { why: 'Pane 5 is ' + (place === 'in the middle' ? 'neither the largest nor the smallest' : place) + ' of the five. The mean is ' + nf(far.mean) + ' kg away from the number that fits its area, and the median ' + nf(far.mid) + ' kg. ' + 'But every filled number is a guess. So weigh the pane before somebody lifts it.' })
        ]
      };
    }
  });

  // ---------- question 10: from the scaled value back ----------
  kind('A4.2.1', {
    id: 'back', q: 10, land: 3, form: 'Gostan', tag: 'from the scaled value back', keeps: 'the weights of one list of bears', list: range(0, 60),
    make: function (r, item) {
      var want = ['first', 'second', 'first', 'second', 'same'][item % 5];
      var it = until(function () {
        var lo = (8 + item % 8) * 10, R = [300, 400, 500][Math.floor(item / 8) % 3], mean = (r.int(6, 11) * 3 + Math.floor(item / 24)) * 10,      // no two lists are the same
           sd = r.pick([40, 50, 60, 80, 100]), a = r.pick([-15, -10, -5, 5, 10, 15, 20]) / 10, v = mean + a * sd;
        var z = r.pick([-15, -12, -8, -6, -5, -4, -2, 2, 4, 5, 6, 8, 12, 15, 18]) / 10, m = r.int(1, 19) / 20, w = lo + r.int(1, 19) * R / 20, x = mean + z * sd, y = lo + m * R, t = want === 'same' ? null : r.int(4, 18) / 20;
        if (sd < R / 7 || sd > R / 3.5 || mean < lo + R * 0.3 || mean > lo + R * 0.6) return null;      // as the weights of many animals lie
        if (!places(x, 0) || !places(y, 0) || !places(w, 0) || v <= lo + 20 || v >= lo + R || x <= lo + 20 || x >= lo + R || v === w || z === a || Math.abs(dec(m) - dec((w - lo) / R)) < 0.01) return null;
        if (t === null) { t = (mean - lo) / (R - sd); if (!places(t, 2) || t <= 0 || t > 1.5) return null; }      // the one number for which both machines mean the same weight
        var p = mean + t * sd, q = lo + t * R;
        if (!places(p, 1) || !places(q, 1) || has([z, m, a, dec((w - lo) / R)].map(dec), dec(t))) return null;
        var side = Math.abs(p - q) < 1e-6 ? 'same' : p > q ? 'first' : 'second';
        return side === want && (want === 'same' || Math.abs(p - q) >= 10) ? { lo: lo, R: R, mean: mean, sd: sd, v: dec(v), a: a, w: dec(w), b: dec((w - lo) / R), z: z, m: dec(m), x: dec(x), y: dec(y), t: dec(t), p: dec(p), q: dec(q) } : null;
      });
      var hi = it.lo + it.R, side = ['the first machine', 'the second machine', 'neither of them'], right = side[want === 'first' ? 0 : want === 'second' ? 1 : 2], gap = dec(Math.abs(it.p - it.q));
      var Z = 'The z-score: ', M = 'Min-max: ', A = 'The first machine: ', B = 'The second machine: ';
      return {
        spec: { mean: it.mean, sd: it.sd, ends: [it.lo, hi], known: [it.v, it.w], said: [it.z, it.m], both: it.t },
        stem: [
          P('Two machines look at photos of brown bears by a river and say how heavy each bear is. They have learned from the weights of many bears. These go from ' + it.lo + ' to ' + hi + ' kg, with a mean of ' + it.mean + ' kg and a standard deviation of ' + it.sd + ' kg.'),
          P('The first machine has learned from z-scores: (value − mean) ÷ standard deviation. The second one has learned from min-max: (value − smallest) ÷ (largest − smallest). So their answers are scaled, too.')
        ],
        parts: [
          part('One of these bears weighs ' + nf(it.v) + ' kg, and another one ' + nf(it.w) + ' kg. Which number did the first machine get for the ' + nf(it.v) + ' kg? And the second machine for the ' + nf(it.w) + ' kg?', [
            [num('the z-score', it.a, [[-it.a, Z + 'is ' + nf(it.v) + ' above the mean, or below it?'], [it.a * it.sd, Z + 'how many standard deviations is that?'], [-it.a * it.sd, Z + 'how many standard deviations is that, and is ' + nf(it.v) + ' above the mean or below it?'], [dec(it.v / it.sd), Z + 'take the mean away first.'], [dec(Math.round((it.v - it.lo) / it.R * 100) / 100), Z + 'that is min-max. The first machine has the other rule.']])],
            [num('min-max', it.b, [[dec(it.w / it.R), M + 'take the smallest value away before you divide.'], [dec(Math.round(it.w / hi * 100) / 100), M + 'take the smallest value away twice: from the value, and from the largest.'], [dec(Math.round((it.w - it.lo) / hi * 100) / 100), M + 'divide by the largest minus the smallest, and not by the largest.'], [it.w - it.lo, M + 'divide by the largest minus the smallest.'], [dec(1 - it.b), M + 'begin to count at the smallest value, not at the largest.'], [dec(Math.round((it.w - it.mean) / it.sd * 100) / 100), M + 'that is the z-score. The second machine has the other rule.']])]
          ], { why: '(' + nf(it.v) + ' − ' + it.mean + ') ÷ ' + it.sd + ' = ' + nf(it.a) + ', and (' + nf(it.w) + ' − ' + it.lo + ') ÷ ' + it.R + ' = ' + nf(it.b) + '.' }),
          part('Then come two photos of bears that nobody has weighed. The first machine says ' + nf(it.z) + ' for one of them, and the second machine says ' + nf(it.m) + ' for the other. How heavy are the two, in kilograms?', [
            [num('the first machine', it.x, [[dec(it.mean - it.z * it.sd), A + 'is ' + nf(it.z) + ' above the mean, or below it?'], [dec(it.z * it.sd), A + 'count from the mean, not from 0.'], [dec(it.lo + it.z * it.R), A + 'that is the way back from min-max.'], [dec(it.mean + it.z), A + 'how many kilograms is one standard deviation?'], [dec(it.mean * it.z), A + 'what does a z-score count in?']])],
            [num('the second machine', it.y, [[dec(it.m * it.R), B + 'count from the smallest weight, not from 0.'], [dec(it.m * hi), B + 'from the smallest to the largest weight: how many kilograms is that?'], [dec(it.lo + it.m * hi), B + 'from the smallest to the largest weight: how many kilograms is that?'], [dec(it.mean + it.m * it.sd), B + 'that is the way back from a z-score.'], [dec(hi - it.m * it.R), B + 'count from the smallest weight, not from the largest.'], [dec(it.lo + it.m), B + 'from the smallest to the largest weight: how many kilograms is that?']])]
          ], { why: it.mean + (it.z > 0 ? ' + ' : ' − ') + nf(Math.abs(it.z)) + ' × ' + it.sd + ' = ' + nf(it.x) + ', and ' + it.lo + ' + ' + nf(it.m) + ' × ' + it.R + ' = ' + nf(it.y) + '.' }),
          part('At last both machines look at one and the same photo, and both say ' + nf(it.t) + '. Which of them means the heavier bear, and how many kilograms lie between the two?', [[
            pick('the heavier bear', side, right, others(side, right).map(function (o) { return [o, 'The heavier bear: take the number of each machine back to kilograms.']; })),
            num('kilograms between them', gap, [[it.p, 'Between them: that is the weight that the first machine means.'], [it.q, 'Between them: that is the weight that the second machine means.'], [0, 'Between them: take the number of each machine back to kilograms.'], [dec(it.p + it.q), 'Between them: take one weight away from the other.'], [-gap, 'Between them: how far apart, whichever is heavier?']])
          ]], { why: 'The first machine means ' + nf(it.p) + ' kg, and the second one ' + nf(it.q) + ' kg. ' + (want === 'same' ? 'For this one number the two scales meet. For every other number they do not.' : 'A scaled number says nothing until you know how it was scaled.') })
        ]
      };
    }
  });
});
