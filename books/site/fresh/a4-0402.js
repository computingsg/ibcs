/* The fresh questions of unit A4.4.2, living with everyday technology. Only the page of this unit loads this script: see "Fresh questions" in
   site/README.md. This unit prints no program. tools/fresh/a4_0402.py answers each question again by another way: with two worlds that give the same
   lists, with every strip held against every sentence, with a car that is followed hour by hour, with files that are made year by year.
   Nobody is asked what there is at home, and none of these numbers was measured. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, seq = K.seq, text = K.text, P = K.P, TABLE = K.TABLE, ROW = K.ROW, range = K.range, total = K.sum;
  K.listings('A4.4.2', {}, {});

  function until(f) { var tries = 0, x; do { x = f(); tries += 1; if (tries > 90000) throw new Error('no question after 90,000 tries'); } while (!x); return x; }
  function has(a, x) { return a.indexOf(x) >= 0; }
  function others(all, right) { return all.filter(function (x) { return x !== right; }); }
  function and(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function up(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function clock(m) { return Math.floor(m / 60) + ':' + ('0' + m % 60).slice(-2); }
  function setOf(label, right, wrong) { var f = seq(label, right, wrong); f.set = true; return f; }   // letters whose order does not count
  function turned(all, right) { return all.map(function (x) { return has(right, x) ? others(right, x) : all.filter(function (y) { return y === x || has(right, y); }); }); }   // the right letters with one more or one less
  var L = ['A', 'B', 'C', 'D', 'E'];

  // ---------- question 1: one thing, counted twice ----------
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var LONG = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31], FIRST = LONG.map(function (d, i) { return total(LONG.slice(0, i)); });   // day 0 is 1 January
  function monthOf(d) { var m = 11; while (FIRST[m] > d) m -= 1; return m; }
  function dayNo(d) { return d - FIRST[monthOf(d)] + 1; }
  function date(d) { return dayNo(d) + ' ' + MONTHS[monthOf(d)]; }
  function dates(a, b) { return 'from ' + (monthOf(a) === monthOf(b) ? dayNo(a) : date(a)) + ' to ' + date(b); }
  // how: the question after a number. most: after “On which day”. same: a question about one person
  var COUNTERS = [
    { say: 'In the hall of a station stands a piano that anybody may play. A small box counts how often somebody sits down at it.', how: 'How often did somebody sit down at the piano', most: 'did somebody sit down at the piano most often', same: 'Did the same person sit down at the piano twice' },
    { say: 'A hotel has a revolving door that counts how often somebody enters.', how: 'How often did somebody enter the hotel', most: 'did somebody enter the hotel most often', same: 'Did the same person enter the hotel twice' },
    { say: 'In the hall of a hospital stands a machine that sells flowers. It counts the bunches that it sells.', how: 'How many bunches were sold', most: 'were most bunches sold', same: 'Did the same person buy two bunches' },
    { say: 'A park has a swing for grown-ups. It counts how often somebody sits down on it.', how: 'How often did somebody sit down on the swing', most: 'did somebody sit down on the swing most often', same: 'Did the same person sit down on the swing twice' },
    { say: 'At the mouth of an ice cave, a beam of light counts how often somebody goes in.', how: 'How often did somebody go into the cave', most: 'did somebody go into the cave most often', same: 'Did the same person go into the cave twice' }
  ];
  // how long one number stands for: the larger the rank, the longer. 0 is a few minutes, and no list is as fine as that
  var RANK = { 'quarter of an hour': 1, hour: 2, day: 3, month: 4 }, A_DAY = { 'quarter of an hour': 96, hour: 24, day: 1 };
  var TWO = [['day', 'hour'], ['month', 'day'], ['month', 'hour'], ['day', 'quarter of an hour']];
  var BY = ['both lists', 'only list A', 'only list B', 'neither list'];
  // the sorts of questions that give each answer, for each pair of lists
  var SORTS = [
    [['day in', 'days in', 'top day in'], ['day out', 'days out', 'top day out'], ['hours in', 'top hour in'], ['hours out', 'minutes in', 'who in']],
    [['month in'], ['month out', 'months out'], ['day in', 'days in', 'top day in'], ['day out', 'hours in', 'who in']],
    [['month in'], ['month out', 'months out'], ['day in', 'days in', 'top day in', 'hours in', 'top hour in'], ['day out', 'minutes in', 'who in']],
    [['day in', 'days in', 'top day in'], ['day out', 'days out', 'top day out'], ['hours in', 'half in', 'top hour in'], ['hours out', 'minutes in', 'who in']]
  ];
  var WANTED = [[0, 1, 2, 3], [0, 2, 3, 3], [1, 2, 0, 2]];
  function asked(r, sort, s, A, B) { // one question. a, b: its first and its last day. unit: how fine a list has to be
    var inside = / in$/.test(sort), what = sort.replace(/ (in|out)$/, ''), a, b, t, q;
    if (what === 'month' || what === 'months') {
      a = until(function () { var m = r.int(monthOf(A.a), monthOf(A.b)), full = FIRST[m] >= B.a && FIRST[m] + LONG[m] - 1 <= B.b; return full === inside && [m]; })[0];
      if (what === 'month') return { ask: 'sum', unit: 4, a: FIRST[a], b: FIRST[a] + LONG[a] - 1, say: s.how + ' in ' + MONTHS[a] + '?' };
      b = until(function () { var m = r.int(monthOf(A.a), monthOf(A.b)); return Math.abs(m - a) > 0 && Math.abs(m - a) < 4 && [m]; })[0];
      t = [Math.min(a, b), Math.max(a, b)];
      return { ask: 'sum', unit: 4, a: FIRST[t[0]], b: FIRST[t[1]] + LONG[t[1]] - 1, say: s.how + ' from ' + MONTHS[t[0]] + ' to ' + MONTHS[t[1]] + '?' };
    }
    if (what === 'days' || what === 'top day') {
      q = until(function () {
        var x = inside ? r.int(B.a, B.b) : r.int(A.a, A.b), y = x + r.int(2, inside ? 6 : 12), within = x >= B.a && y <= B.b;
        return y <= A.b && within === inside && !(dayNo(x) === 1 && dayNo(y) === LONG[monthOf(y)]) && { a: x, b: y };
      });
      q.unit = 3; q.ask = what === 'days' ? 'sum' : 'top day';
      q.say = what === 'days' ? s.how + ' ' + dates(q.a, q.b) + '?' : 'On which day ' + dates(q.a, q.b) + ' ' + s.most + '?';
      return q;
    }
    a = until(function () { var d = inside ? r.int(B.a, B.b) : r.int(A.a, A.b); return (d >= B.a && d <= B.b) === inside && [d]; })[0];
    if (what === 'day') return { ask: 'sum', unit: 3, a: a, b: a, say: s.how + ' on ' + date(a) + '?' };
    if (what === 'top hour') return { ask: 'top hour', unit: 2, a: a, b: a, say: 'In which hour of ' + date(a) + ' ' + s.most + '?' };
    if (what === 'who') return { ask: 'who', unit: -1, a: a, b: a, say: s.same + ' on ' + date(a) + '?' };
    b = r.int(8, 18) * 60;
    t = what === 'hours' ? [b, b + 60 * r.int(2, 4)] : what === 'half' ? [b + 15, b + 45] : B.each === 'hour' ? [b + 20, b + 40] : [b + 5, b + 10];
    return { ask: 'sum', unit: what === 'hours' ? 2 : what === 'half' ? 1 : 0, a: a, b: a, from: t[0], to: t[1], say: s.how + ' on ' + date(a) + ' from ' + clock(t[0]) + ' to ' + clock(t[1]) + '?' };
  }
  function able(list, q) { return q.unit >= RANK[list.each] && q.a >= list.a && q.b <= list.b; }   // does this list settle it?
  function pieces(list, q) { return list.each === 'month' ? monthOf(q.b) - monthOf(q.a) + 1 : (q.b - q.a + 1) * A_DAY[list.each]; }
  kind('A4.4.2', {
    id: 'often', q: 1, land: 1, form: 'Compare', tag: 'how often it counts', keeps: 'one thing, and nobody’s name', list: range(0, 60),
    make: function (r, item) {
      var pair = item % 4, s = COUNTERS[Math.floor(item / 4) % 5], wanted = WANTED[Math.floor(item / 20)], each = TWO[pair];
      var it = until(function () {
        var m = r.int(0, 6), n = r.int(4, 6), mid = r.int(m + 1, m + n - 2), A = { each: each[0], a: FIRST[m], b: FIRST[m + n - 1] + LONG[m + n - 1] - 1 }, B = { each: each[1] }, days;
        if (each[0] === 'month') { B.a = FIRST[mid]; B.b = FIRST[mid] + LONG[mid] - 1; }
        else { days = pair === 0 ? r.pick([7, 10, 14]) : r.pick([3, 4, 5, 7]); B.a = FIRST[mid] + r.int(2, LONG[mid] - days - 2); B.b = B.a + days - 1; }
        var left = SORTS[pair].map(function (x) { return r.shuffle(x); });
        var qs = r.shuffle(wanted).map(function (w) { return left[w].length ? [w, asked(r, left[w].shift(), s, A, B)] : null; });
        return qs.every(Boolean) && { A: A, B: B, qs: qs };
      });
      var A = it.A, B = it.B, whole = function (list) { return 'a whole ' + list.each; }, ends = 'On which day does list B begin, and on which does it end?';
      var cut = function (list) { return 'A number of list ' + (list === A ? 'A' : 'B') + ' stands for ' + whole(list) + '. Does it say anything about a part of that time?'; };
      return {
        spec: { a: [A.each, A.a, A.b], b: [B.each, B.a, B.b], asks: it.qs.map(function (x) { var q = x[1]; return [q.ask, q.a, q.b, q.from == null ? 0 : q.from, q.to == null ? 1440 : q.to]; }) },
        stem: [
          P(s.say + ' Two lists of its numbers are on the internet, for anybody to read.'),
          TABLE(['list', 'one number for each', 'from', 'to'], [['A', A.each, A.each === 'month' ? MONTHS[monthOf(A.a)] : date(A.a), A.each === 'month' ? MONTHS[monthOf(A.b)] : date(A.b)], ['B', B.each, date(B.a), date(B.b)]]),
          P('Which list can answer each question for sure, whatever its numbers are?')
        ],
        parts: it.qs.map(function (x) {
          var q = x[1], can = [able(A, q), able(B, q)], right = can[0] ? (can[1] ? 0 : 1) : can[1] ? 2 : 3, out = q.a < B.a || q.b > B.b, t, why;
          if (right !== x[0]) throw new Error('another answer than was wanted: ' + q.say);
          if (right === 0) {
            t = [[BY[1], 'List B cuts the time into smaller pieces. What can you do with several of its numbers?'], [BY[2], 'For how long does one number of list A stand? Compare that with the question.'], [BY[3], 'Is there a number for exactly this time, or are there several that make it up?']];
            why = q.ask === 'top day' ? 'List A has a number for each of these days. In list B, the ' + A_DAY[B.each] + ' numbers of each day can be added up.'
              : (pieces(A, q) === 1 ? 'List A has this number.' : 'In list A, ' + pieces(A, q) + ' numbers add up to it.') + ' In list B, ' + K.nf(pieces(B, q)) + ' numbers add up to it.';
          } else if (right === 1) {
            t = [[BY[0], ends], [BY[2], ends], [BY[3], 'Look at the first and the last day of each list. Which of them goes that far?']];
            why = 'List B has numbers ' + dates(B.a, B.b) + ' only.';
          } else if (right === 2) {
            t = [[BY[0], cut(A)], [BY[1], cut(A)], [BY[3], 'List B has a number for each ' + B.each + '. Which of its numbers would you need here?']];
            why = 'A number of list A stands for ' + whole(A) + ', and nobody can cut it up.';
          } else if (q.ask === 'who') {
            t = BY.slice(0, 3).map(function (o) { return [o, 'What does one number of a list say, and what does it leave out?']; });
            why = 'The lists only count. They never say who it was.';
          } else if (out) {
            t = [[BY[0], ends], [BY[2], ends], [BY[1], cut(A)]];
            why = 'List A has only one number for the whole ' + A.each + ', and list B has none for this day.';
          } else {
            t = [[BY[0], cut(B)], [BY[2], cut(B)], [BY[1], cut(A)]];
            why = 'Even a number of list B stands for ' + whole(B) + ', and nobody can cut it up.';
          }
          return part(q.say, [[pick('can be answered with', BY, BY[right], t)]], { why: why });
        })
      };
    }
  });

  // ---------- question 2: three strips, and no name on them ----------
  // each sentence: its words, and the hours in which water has to run (wet) or must not run (dry), or the hour with the most water (top)
  var HOMES = [
    { one: 'house', more: 'houses', say: 'Three holiday houses stand by a lake. Each has its own water meter, which writes down the litres of every hour.', know: {
      out: function (a, b) { return 'In one house, everybody was out on the lake from ' + a + ':00 to ' + b + ':00.'; },
      late: function (a, b) { return 'In one house, there was a party, and somebody washed glasses until ' + b + ':00 at night.'; },
      early: function (a) { return 'In one house, somebody got up before all the others and had a shower at ' + a + ':00.'; },
      long: function (a, b) { return 'In one house, people cooked and washed up without a break from ' + a + ':00 to ' + b + ':00.'; },
      tub: function (a) { return 'In one house, somebody filled a bath at ' + a + ':00. Nothing else took so much water there that day.'; } } },
    { one: 'studio', more: 'studios', say: 'Three artists have their studios in an old factory. Each studio has its own water meter, which writes down the litres of every hour.', know: {
      out: function (a, b) { return 'One artist was out from ' + a + ':00 to ' + b + ':00, to sell a picture.'; },
      late: function (a, b) { return 'One artist washed brushes until ' + b + ':00 at night.'; },
      early: function (a) { return 'One artist came before the others and mixed plaster with water at ' + a + ':00.'; },
      long: function (a, b) { return 'One artist gave a course for children from ' + a + ':00 to ' + b + ':00, and all the time somebody washed paint off their hands.'; },
      tub: function (a) { return 'One artist filled a tub for wet paper at ' + a + ':00. Nothing else took so much water there that day.'; } } }
  ];
  var KNOWN = ['out', 'late', 'early', 'long', 'tub'], THREE = ['P', 'Q', 'R'];
  function fits(f, strip) { // does the sentence f fit this strip? Where a tap drips, its water does not count
    var base = Math.min.apply(null, strip), part_ = strip.slice(f.a, f.b), dry = function (v) { return v === base; }, wet = function (v) { return v > base; };
    return f.k === 'out' ? part_.every(dry) : f.k === 'tub' ? strip.every(function (v, h) { return h === f.a || v < strip[f.a]; }) : f.k === 'early' ? strip.slice(0, f.a).every(dry) && wet(strip[f.a]) : part_.every(wet);
  }
  function runs(strip, from, to) { // the times without water from one hour to another: [first empty hour, first hour with water again]
    var out = [], h = from, s;
    while (h < to) { if (strip[h] === 0) { s = h; while (h < to && strip[h] === 0) h += 1; out.push([s, h]); } else h += 1; }
    return out;
  }
  kind('A4.4.2', {
    id: 'strip', q: 2, land: 1, form: 'Predict', tag: 'what the strip looks like', keeps: 'litres, and no name', list: range(0, 60),
    make: function (r, item) {
      var s = HOMES[item % 2], it = until(function () {
        var which = r.sample(KNOWN, 3), order = r.shuffle([0, 1, 2]), leak = order[0], empty = order[1], m = r.int(2, 9);   // leak: the strip with the tap. empty: the strip of part (a)
        if (which[empty] === 'out') return null;
        var facts = which.map(function (k) {
          var a = k === 'late' ? 0 : k === 'early' ? r.int(3, 5) : k === 'tub' ? r.int(18, 21) : k === 'long' ? r.int(9, 15) : r.int(8, 13);
          return { k: k, a: a, b: k === 'late' ? r.int(2, 3) : k === 'long' ? a + r.int(3, 4) : k === 'out' ? a + r.int(3, 6) : a + 1 };
        });
        var gap = r.int(8, 13); gap = [gap, gap + r.int(4, 7)];
        var strips = facts.map(function (f, i) {
          var wake = f.k === 'early' ? f.a : r.int(6, 7), bed = r.int(20, 23), big = function () { return r.int(3, 32); };
          return range(0, 24).map(function (h) {
            var v = h >= wake && h < bed && r.bool(0.72) ? big() : 0;
            if (f.k === 'late' || f.k === 'long') v = h >= f.a && h < f.b ? r.int(8, 38) : v;
            if (f.k === 'out') v = h >= f.a && h < f.b ? 0 : h === f.a - 1 || h === f.b ? big() : v;
            if (f.k === 'early') v = h === f.a ? r.int(20, 38) : v;
            if (i === empty && h >= gap[0] && h < gap[1]) v = 0;
            if (i === empty && (h === gap[0] - 1 || h === gap[1])) v = v || big();
            if (f.k === 'tub' && h === f.a) v = r.int(66, 88);
            return v + (i === leak ? m : 0);
          });
        });
        if (Math.min.apply(null, strips[leak]) !== m || strips.some(function (x, i) { return i !== leak && Math.min.apply(null, x) > 0; })) return null;
        if (facts.some(function (f, i) { return strips.some(function (x, j) { return fits(f, x) !== (i === j); }); })) return null;   // each sentence fits its own strip, and no other
        var holes = runs(strips[empty], 6, 22);
        holes = holes.filter(function (x) { return x[1] - x[0] > 1; });
        if (holes.length !== 1 || holes[0][0] < 7 || holes[0][1] > 21) return null;
        var dry = strips[leak].filter(function (v) { return v === m; }).length;
        return dry < 20 && { facts: facts, strips: strips, leak: leak, empty: empty, m: m, hole: holes[0], dry: dry, say: r.shuffle([0, 1, 2]) };
      });
      var name = function (i) { return s.one + ' ' + THREE[i]; }, sum = total(it.strips[it.leak]), top = Math.max.apply(null, [].concat.apply([], it.strips)), a = it.hole[0], b = it.hole[1];
      return {
        spec: { one: s.one, strips: it.strips, empty: it.empty, facts: it.say.map(function (i) { var f = it.facts[i]; return [f.k, f.a, f.b]; }) },
        stem: [P(s.say + ' Here is one day.')].concat(it.strips.map(function (x, i) { var b = ROW(x, name(i) + (i ? '' : ': the litres of each hour, and under them the time at which the hour begins'), 'hours'); b.top = top; return b; }), [
          P('No name stands on the strips. But somebody who lives nearby knows three things about that day:'),
          TABLE(['', 'what somebody knows'], it.say.map(function (i, n) { var f = it.facts[i]; return [String(n + 1), s.know[f.k](f.a, f.b)]; }))
        ]),
        parts: [
          part('In ' + name(it.empty) + ', nobody used any water for a long time between 6:00 and 22:00. From when to when?', [[
            num('from', a, [[a - 1, 'From: is the number of that hour 0?'], [a + 1, 'From: look at the hour before that one as well.'], [b, 'From: that is when the water runs again.'], [b - 1, 'From: that is the last hour without water. Which one is the first?']], { u: ':00', d: a + ':00' }),
            num('until', b, [[b - 1, 'Until: that is when the last hour without water begins. When does it end?'], [b + 1, 'Until: in which hour does the water run again?'], [a, 'Until: that is when it begins.'], [b - a, 'Until: that is how many hours it lasts. At what time does it end?']], { u: ':00', d: b + ':00' })
          ]], { why: 'The hours from ' + a + ' to ' + (b - 1) + ' have a 0, and the last of them ends at ' + b + ':00. Most likely nobody was there, and a stranger can see that, too.' }),
          part('In one of the ' + s.more + ', a tap drips all day and all night, always at the same speed. Where is it, and how much water does it lose in these 24 hours?', [[
            pick('the tap drips in', THREE.map(function (x, i) { return name(i); }), name(it.leak), others([0, 1, 2], it.leak).map(function (i) { return [name(i), 'The tap: it never stops. Are there hours without any water in this strip?']; })),
            num('litres', 24 * it.m, [[it.m, 'The litres: that is for one hour.'], [sum, 'The litres: that is all the water of the day. How much of it comes from the tap?'], [it.m * it.dry, 'The litres: does the tap stop when somebody uses water?'], [60 * it.m, 'The litres: how many hours has a day?'], [it.m * (24 - it.dry), 'The litres: does the tap drip at night as well?'], [sum - 24 * it.m, 'The litres: that is what the people used.']])
          ]], { why: 'In ' + name(it.leak) + ', no hour has a 0, and the smallest number is ' + it.m + '. So the tap loses ' + it.m + ' litres an hour: ' + it.m + ' × 24 = ' + 24 * it.m + '.' }),
          part('Which strip fits which sentence?', [it.say.map(function (i, n) {
            return pick('sentence ' + (n + 1), THREE, THREE[i], others([0, 1, 2], i).map(function (j) { return [THREE[j], 'Sentence ' + (n + 1) + ': which hours does it speak of? Look at these hours in strip ' + THREE[j] + '.']; }));
          })], { why: 'Nobody has written a name on the strips. Still, one sentence about each ' + s.one + ' is enough to find out whose strip it is.' })
        ]
      };
    }
  });

  // ---------- question 3: one yes, and four wishes ----------
  // yes: the data and the purposes that the yes names. no: data that the thing has as well. good, bad: purposes that the yes does not name
  var THINGS = [
    { say: 'A clinic lends insoles to 300 people. They count the steps, measure how hard each foot comes down, and know when and where somebody walks.', who: 'the clinic', other: ['another clinic', 'a clinic in the next town'],
      yes: ['the steps of each person', 'how hard each foot comes down'], no: ['the streets where each person walks', 'the hours at which each person is out'], to: ['to choose the next exercise', 'to make insoles that fit better'],
      good: ['to find out who may soon have a bad fall', 'to find out who is getting ill'], bad: ['to choose advertisements for shoes', 'to sell walking holidays'], sum: ['how many steps all 300 people took, added up', 'how many steps the 300 people took on average'] },
    { say: 'A home for students puts a new lamp beside each of its 200 beds. The lamps note when somebody falls asleep and gets up, how loud the room is, and whose voices they hear.', who: 'the home', other: ['another home', 'a home in the next town'],
      yes: ['the hour when each student falls asleep', 'how loud each room is'], no: ['the hour when each student gets up', 'the voices in each room'], to: ['to switch the lamps off', 'to choose a quieter room for somebody'],
      good: ['to find out who is unhappy and needs help', 'to find out who is getting ill'], bad: ['to choose advertisements for pillows', 'to find out who is lazy'], sum: ['at what hour the 200 students fall asleep on average', 'how many hours all 200 students slept, added up'] },
    { say: 'A sports club gives a drinking bottle to each of its 150 runners. It counts the sips, notes the hour of each sip, and knows where it is.', who: 'the club', other: ['another club', 'a club in the next town'],
      yes: ['the number of sips of each runner', 'the hour of each sip'], no: ['the place where each bottle is', 'the way that each runner takes'], to: ['to tell somebody to drink more', 'to plan the water for the next race'],
      good: ['to find out who may have a weak heart', 'to find out who is getting ill'], bad: ['to choose advertisements for fruit juice', 'to sell running shoes'], sum: ['how many sips all 150 runners took, added up', 'how many sips the 150 runners take on average'] },
    { say: 'An office buys new chairs for its 120 people. The chairs note when people come, how long they sit, how often they stand up, and how heavy they are.', who: 'the office', other: ['the maker of the chairs', 'another office of the firm'],
      yes: ['how long each person sits', 'how often each person stands up'], no: ['how heavy each person is', 'the hour when each person comes'], to: ['to remind somebody to stand up', 'to set a chair to the right height'],
      good: ['to find out whose back may soon hurt', 'to find out who is unhappy at work'], bad: ['to find out who is lazy', 'to choose who has to leave'], sum: ['how many hours all 120 people sat, added up', 'how many hours the 120 people sit on average'] },
    { say: 'A swimming school lends goggles to its 90 pupils. They count the lengths, take the time for each length, and film what somebody sees under water.', who: 'the school', other: ['another school', 'a school in the next town'],
      yes: ['the number of lengths of each pupil', 'the time for each length'], no: ['the films', 'the faces in the films'], to: ['to plan the next lesson', 'to put the pupils into groups'],
      good: ['to find out who is afraid of water', 'to find out who is getting ill'], bad: ['to choose advertisements for swimsuits', 'to sell a book'], sum: ['how many lengths all 90 pupils swam, added up', 'how many lengths the 90 pupils swim on average'] }
  ];
  var MAY = ['can: the yes covers it', 'can: it shows no single person', 'ask first: other data', 'ask first: a new purpose', 'ask first: somebody else wants them', 'ask first: the yes has run out'];
  var LEAD = ['Hold the wish beside the yes, word for word: when, who, which data, what for.', 'Does the wish speak of one number for everybody, or of each single person?', 'The data: what does the yes name?', 'The purpose: what does the yes say that the data are for?', 'Who wants them, and who stands in the yes?', 'In which month does the wish come, and until when does the yes hold?'];
  var ROUNDS = [[0, 3, 4, 5], [0, 2, 3, 1], [0, 3, 3, 5], [0, 0, 3, 2], [1, 3, 4, 0], [0, 2, 4, 3], [1, 0, 3, 5], [0, 3, 2, 5], [0, 0, 4, 3], [1, 3, 5, 2], [0, 4, 5, 2], [1, 0, 2, 4]];
  kind('A4.4.2', {
    id: 'cover', q: 3, land: 2, form: 'Can or not?', tag: 'what the numbers are used for', keeps: 'one thing, and one yes', list: range(0, 60),
    make: function (r, item) {
      var s = THINGS[item % 5], sorts = r.shuffle(ROUNDS[Math.floor(item / 5)]), start = r.int(0, 2), end = start + r.int(3, 5);   // the months of the yes
      var used = { good: 0 }, nice = r.shuffle(s.good.concat(s.bad[0])), rest = r.shuffle([[0, 0], [0, 1], [1, 0], [1, 1]]), no = r.shuffle(s.no), sum = r.shuffle(s.sum), other = r.shuffle(s.other);
      if (nice[0] === s.bad[0]) nice.reverse();   // the first new purpose is a good one
      var wishes = sorts.map(function (k) {
        var month = k === 5 ? r.int(end + 1, Math.min(11, end + 3)) : r.int(start + 1, end), pair = rest.shift(), data = s.yes[pair[0]], to = s.to[pair[1]], who = s.who;
        if (k === 1) return { k: k, month: month, who: 'a newspaper', data: sum.shift(), to: '' };
        if (k === 2) data = no.shift();
        if (k === 3) to = nice[used.good++];
        if (k === 4) who = other.shift();
        return { k: k, month: month, who: who, data: data, to: to };
      });
      var all = /\b(\d+)\b/.exec(s.say)[1], people = { 300: 'people', 200: 'students', 150: 'runners', 120: 'people', 90: 'pupils' }[all];
      return {
        spec: { yes: { who: s.who, data: s.yes, to: s.to, from: start, until: end }, wishes: wishes.map(function (w) { return { month: w.month, who: w.who, data: w.data, to: w.to }; }) },
        stem: [
          P(s.say),
          P('In ' + MONTHS[start] + ', all ' + all + ' ' + people + ' say yes to this: **“' + up(s.who) + ' may use ' + s.yes[0] + ' and ' + s.yes[1] + ', ' + s.to[0] + ' and ' + s.to[1] + '. This holds until the end of ' + MONTHS[end] + '.”**'),
          P('The rule there: what the yes does not name has to be asked for. One number for all ' + all + ' ' + people + ' together needs no yes, because it shows no single person.'),
          P('Four wishes come in. Which of them can be done, and for which must the ' + people + ' be asked first?')
        ],
        parts: wishes.map(function (w) {
          var say = 'In ' + MONTHS[w.month] + ', ' + w.who + ' wants to ' + (w.k === 1 ? 'know ' : 'use ') + w.data + (w.to ? ' ' + w.to : '') + '.', fine = w.k === 3 && has(s.good, w.to);
          return part(say, [[pick('the wish', MAY, MAY[w.k], others(range(0, 6), w.k).map(function (o) { return [MAY[o], fine && o === 0 ? 'It may do some good. Does the yes speak of it?' : LEAD[o]]; }))]], {
            why: ['Who, the data, the purpose and the month all stand in the yes.', 'It is one number for all ' + all + ' together.', 'The yes does not name these data.', fine ? 'The yes does not name this purpose. It may be a good one, and it is still a new one.' : 'The yes does not name this purpose.', 'The yes names ' + s.who + ', and nobody else.', 'The yes holds until the end of ' + MONTHS[end] + '.'][w.k]
          });
        })
      };
    }
  });

  // ---------- question 4: people who sail alone make the rule themselves ----------
  // ok: pressed “all is well” in time. port: pressed “in a harbour”. quick, slow: forgot it, and answer in time or too late. hurt: cannot answer
  function timed(l, m, wrong) { // a time, typed with a colon, a dot or nothing in between, or as people say it in the evening
    var all = function (x) { var h = Math.floor(x / 60), n = ('0' + x % 60).slice(-2); return [h + ':' + n, h + '.' + n, h + n, (h - 12) + ':' + n + 'pm', (h - 12) + '.' + n + 'pm', (h - 12) + ':' + n, (h - 12) + '.' + n]; };
    return text(l, all(m), [].concat.apply([], (wrong || []).map(function (w) { return all(w[0]).slice(0, 2).map(function (x) { return [x, w[1]]; }); })), clock(m));
  }
  var CREWS = [['ok', 'port', 'quick', 'slow', 'hurt'], ['ok', 'port', 'quick', 'quick', 'hurt'], ['ok', 'ok', 'port', 'quick', 'hurt'], ['port', 'port', 'quick', 'slow', 'hurt'], ['ok', 'quick', 'quick', 'slow', 'hurt'], ['ok', 'port', 'slow', 'slow', 'hurt']];
  var WELL = { ok: ['well'], port: ['well, asleep', 'well, at dinner on land'], quick: ['well, was reading', 'well, was cooking', 'well, was singing'], slow: ['well, was asleep', 'well, was mending a sail'], hurt: ['has broken a leg', 'has a high fever', 'has hurt both hands'] };
  kind('A4.4.2', {
    id: 'alarm', q: 4, land: 2, form: 'Zhng it', tag: 'who is asked', keeps: 'the same good purpose', list: range(0, 60),
    make: function (r, item) {
      var crew = r.shuffle(CREWS[item % 6]), at = [19, 20, 21][Math.floor(item / 6) % 3] * 60, wait = r.pick([15, 20, 30, 40]), pool = {};
      Object.keys(WELL).forEach(function (k) { pool[k] = r.shuffle(WELL[k]); });
      var times = r.sample(range(5, 29), 5), boats = crew.map(function (k, i) {
        var press = at - 5 * times[i], n = k === 'quick' ? r.int(2, wait - 4) : k === 'slow' ? wait + r.int(6, 50) : k === 'hurt' ? null : k === 'ok' ? r.int(2, 9) : r.pick([null, wait + r.int(6, 50)]);
        return { k: k, press: k === 'ok' ? ['all is well', press] : k === 'port' ? ['in a harbour', press] : null, answer: n, is: pool[k].shift() || WELL[k][0] };
      });
      var letters = function (test) { return L.filter(function (x, i) { return test(boats[i].k); }); }, out = letters(function (k) { return k !== 'ok'; }), ring = letters(function (k) { return k !== 'ok' && k !== 'port'; });
      var tell = letters(function (k) { return k === 'slow' || k === 'hurt'; }), hurt = letters(function (k) { return k === 'hurt'; })[0], T = clock(at), n = out.length;
      return {
        spec: { at: at, wait: wait, boats: boats.map(function (b) { return [b.press ? b.press[0] : '', b.press ? b.press[1] : -1, b.answer == null ? -1 : b.answer, /^well/.test(b.is)]; }) },
        stem: [
          P('Some people sail alone for weeks. Every evening they press a button on board that says “all is well”.'),
          P('**The old rule:** for everybody who has not pressed “all is well” by ' + T + ', a lifeboat goes out at ' + T + '. The sailors were never asked.'),
          P('**The new rule,** made by the sailors: at ' + T + ', the phones of these people ring. If a sailor does not answer within ' + wait + ' minutes, a friend gets a message, one whom the sailor has named. Whoever has pressed “in a harbour” that day gets no call.'),
          TABLE(['boat', 'pressed', 'would answer the phone', 'the sailor'], boats.map(function (b, i) { return [L[i], b.press ? b.press[0] + ', ' + clock(b.press[1]) : 'nothing', b.answer == null ? 'not at all' : 'after ' + b.answer + ' min', b.is]; }), 'One evening, five boats')
        ],
        parts: [
          part('The old rule: how many lifeboats go out that evening, and how many of them for nothing?', [[
            num('lifeboats', n, [[ring.length, 'The lifeboats: does the old rule know the button “in a harbour”?'], [tell.length, 'The lifeboats: under the old rule, nobody calls first.'], [1, 'The lifeboats: does the old rule know who is hurt?'], [5, 'The lifeboats: who has pressed “all is well”?'], [5 - n, 'The lifeboats: those are the boats for which none goes out.']]),
            num('for nothing', n - 1, [[n, 'For nothing: is there somebody who needs help?'], [1, 'For nothing: that is the one that is needed.'], [0, 'For nothing: look at the last column of the table.']])
          ]], { why: 'They go out for ' + and(out) + '. Only the sailor on boat ' + hurt + ' needs one.' }),
          part('The new rule: how many phones ring at ' + T + ', and for which boats does a friend get a message?', [[
            num('phones', ring.length, [[n, 'The phones: who has pressed “in a harbour”?'], [5, 'The phones: who has pressed “all is well”?'], [tell.length, 'The phones: some sailors answer in time. Do their phones ring?'], [5 - ring.length, 'The phones: those are the ones that do not ring.']]),
            setOf('a friend hears of', tell, [[ring, 'The friends: what happens when a sailor answers within ' + wait + ' minutes?'], [[hurt], 'The friends: does the rule know who is hurt? Go through the minutes in the table.'], [out, 'The friends: whose phone rings, and who answers in time?']].concat(turned(L, tell).filter(function (x) { return x.length; }).map(function (x) { return [x, 'The friends: go from boat to boat. Does the phone ring, and is there an answer within ' + wait + ' minutes?']; })))
          ]], { why: 'The phones of ' + and(ring) + ' ring. ' + (tell.length === ring.length ? 'None of them is answered within ' + wait + ' minutes.' : and(tell) + (tell.length === 1 ? ' does' : ' do') + ' not answer within ' + wait + ' minutes.') }),
          part('At what time does somebody else hear that something may be wrong on boat ' + hurt + '?', [[
            timed('old rule', at, [[at + wait, 'The old rule: that is the new one.']]), timed('new rule', at + wait, [[at, 'The new rule: what rings first, and how long does it ring?']])
          ]], { why: 'These ' + wait + ' minutes are the price of the new rule. In return, no lifeboat goes out before somebody has asked, and the sailors have said yes to it.' })
        ]
      };
    }
  });

  // ---------- question 5: a hire car goes to the next driver with its memory ----------
  var ROADS = ['12 Hill Road', '3 Mill Lane', '40 Bridge Street', '25 Park Road', '7 Lake View', '18 Station Road', '9 Garden Street', '31 North Lane'], WEEK = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], FULL = { Mon: 'Monday', Tue: 'Tuesday', Wed: 'Wednesday', Thu: 'Thursday', Fri: 'Friday' };
  kind('A4.4.2', {
    id: 'rides', q: 5, land: 2, form: 'Sabo', tag: 'where the thing goes next', keeps: 'one thing and its memory', bug: true, list: range(0, 60),
    make: function (r, item) {
      var places = r.sample(ROADS, 4), home = places[0], work = places[1], out = places[2], far = places[3], days = 4 + item % 2;
      var late = r.int(0, days - 1), away = until(function () { var d = r.int(0, days - 2); return d !== late && [d]; })[0], rides = [], t;   // late: the evening out. away: the night at another place
      range(0, days).forEach(function (d) {
        t = 5 * r.int(91, 102); rides.push([d, t, t + 5 * r.int(3, 9), work]);
        t = 5 * r.int(196, 212); rides.push([d, t, t + 5 * r.int(4, 10), d === away ? far : home]);
        if (d === late) { t = 5 * r.int(226, 236); rides.push([d, t, t + 5 * r.int(2, 6), out]); t = 5 * r.int(262, 276); rides.push([d, t, t + 5 * r.int(2, 6), home]); }
      });
      var back = rides.filter(function (x) { return x[0] === late; })[3], went = rides.filter(function (x) { return x[0] === late; })[2], all = r.shuffle(places), day = WEEK[r.pick(others(range(0, days), away))];
      var gone = function (x) { return 'all rides to ' + x + ' are deleted'; }, off = 'the car is switched off for a night', cut = Math.floor(item / 2) % 2 ? 'all rides of ' + FULL[day] + ' are deleted' : 'all the times are deleted', wrong = gone(r.pick([work, far]));
      return {
        spec: { rides: rides.map(function (x) { return [WEEK[x[0]], x[1], x[2], x[3]]; }), cuts: [gone(home), wrong, cut, off] },
        stem: [
          P('A family has had a hire car from Monday to ' + FULL[WEEK[days - 1]] + '. Now the firm has fetched the car and washed it, and it goes to the next driver. On its screen, it still shows all the rides of the family:'),
          TABLE(['day', 'leaves', 'arrives', 'at this address'], rides.map(function (x) { return [WEEK[x[0]], clock(x[1]), clock(x[2]), x[3]]; }))
        ],
        parts: [
          part('What can the next driver find out? At which address does the car stand on most nights?', [[pick('most nights', all, home, [[work, 'Where does the last ride of a day end? This address is the end of the first ride.'], [out, 'For how long does the car stand there? Look at the next ride.'], [far, 'Go through the nights one by one. How often is the last ride of a day to this address?']])]], {
            why: 'The last ride of a day ends there on every day but ' + FULL[WEEK[away]] + '. So the family most likely lives there.'
          }),
          part('On one evening, the car leaves that address again. On which day is that, and at what time is it back?', [[
            pick('the day', WEEK.slice(0, days).map(function (d) { return FULL[d]; }), FULL[WEEK[late]], others(range(0, days), late).map(function (d) { return [FULL[WEEK[d]], 'The day: how many rides are there on that day?']; })),
            timed('back at', back[2], [[back[1], 'The time: that is when it leaves for home.'], [went[2], 'The time: that is when it arrives at the other place.'], [went[1], 'The time: that is when it leaves.']])
          ]], { why: 'On ' + FULL[WEEK[late]] + ' it is away from ' + clock(went[1]) + ' to ' + clock(back[2]) + '. So a stranger knows more than an address: also when nobody may be at home.' }),
          part('Something should have been done before the car was handed on. After which of these would the address of the first question be gone from the screen?', [[pick('it is gone when', r.shuffle([gone(home), wrong, cut, off]), gone(home), [[wrong, 'Cross these rides out in the table. Which addresses are left?'], [cut, 'Cross this out in the table. Which addresses are left?'], [off, 'Does a car forget its list when it has no power? Think of the kind of memory.']])]], {
            why: 'The address stands in every ride that ends there, and in no other. A car keeps its list when it is switched off. It would be best to delete all rides.'
          })
        ]
      };
    }
  });

  // ---------- question 6: a sign names a thing, and it has a reason ----------
  // things: [the thing, does the sign name it, does it do what the sign is there to stop]. wrong: other signs, each with the things that it keeps out
  var SIGNS = [
    { at: 'At the door of a concert hall hangs a sign: **NO SWEETS**. It is there because their paper crackles and everybody hears it.', does: ['it does not crackle', 'it crackles'], ask: 'does it crackle?', good: 'Nothing that crackles',
      things: [['a bag of crisps that crackles at every touch', 0, 1], ['a sweet with no paper round it', 1, 0], ['a banana', 0, 0], ['a raincoat that crackles at every step', 0, 1], ['a sweet in gold paper that crackles', 1, 1], ['a scarf made of wool', 0, 0]],
      wrong: [['Nothing to eat', [0, 1, 2, 4]], ['No sweets and no crisps', [0, 1, 4]], ['No sweets and no coats', [1, 3, 4]]] },
    { at: 'At the door of an old castle hangs a sign: **NO HIGH HEELS**. It is there because small hard points press holes into the old wooden floor.', does: ['it has no small hard point', 'it has a small hard point'], ask: 'could it press a hole into the floor?', good: 'Nothing with small hard points',
      things: [['a stick for walking that ends in a steel point', 0, 1], ['a pair of shoes with high heels, and a wide soft cap under each heel', 1, 0], ['a pair of flat shoes made of soft leather', 0, 0], ['a stand for a camera, on three steel points', 0, 1], ['a pair of shoes with high heels as thin as a pencil', 1, 1], ['a bag made of cloth', 0, 0]],
      wrong: [['Nothing for the feet', [1, 2, 4]], ['No high heels and no sticks', [0, 1, 4]], ['No high heels and no bags', [1, 4, 5]]] },
    { at: 'At the gate of a monastery garden hangs a sign: **NO RADIOS**. It is there because people come to the garden for the quiet.', does: ['nobody else can hear it', 'others can hear it'], ask: 'can others hear it?', good: 'Nothing that others can hear',
      things: [['a loudspeaker as small as an egg, which plays songs for everybody', 0, 1], ['a radio that plays songs only into somebody’s earphones', 1, 0], ['a book about birds', 0, 0], ['a toy dog that barks when somebody pulls it', 0, 1], ['a radio that plays songs for everybody', 1, 1], ['a warm blanket', 0, 0]],
      wrong: [['Nothing that plays songs', [0, 1, 4]], ['No radios and no toys', [1, 3, 4]], ['No radios and no books', [1, 2, 4]]] },
    { at: 'Beside a swimming pool hangs a sign: **NO GLASS BOTTLES**. It is there because broken pieces cut bare feet.', does: ['it cannot break into sharp pieces', 'it can break into sharp pieces'], ask: 'can it break, and what are the pieces like?', good: 'Nothing that breaks into sharp bits',
      things: [['jam in a glass jar', 0, 1], ['water in a bottle made of steel', 0, 0], ['cake on a china plate', 0, 1], ['tea in a paper cup', 0, 0], ['lemonade in a glass bottle', 1, 1], ['a glass mirror with no frame', 0, 1]],
      wrong: [['Nothing that is made of glass', [0, 4, 5]], ['No glass bottles and no glass jars', [0, 4]], ['No bottles, no cups and no plates', [1, 2, 3, 4]]] },
    { at: 'At the door of a barn full of hay hangs a sign: **NO CANDLES**. It is there because one flame is enough to set the hay on fire.', does: ['it has no flame', 'it has a flame'], ask: 'is there a flame?', good: 'Nothing with a flame',
      things: [['a gas cooker with a small blue flame', 0, 1], ['a lamp that runs on a battery and stays cold', 0, 0], ['a stick that burns at one end', 0, 1], ['a thick blanket', 0, 0], ['a burning candle in a glass', 1, 1], ['an old oil lamp with a flame behind glass', 0, 1]],
      wrong: [['Nothing that runs on gas', [0]], ['No candles and no lamps', [1, 4, 5]], ['No candles and no sticks', [2, 4]]] }
  ];
  var YES = ['yes', 'no'];
  function fails(sign, things, three) { return three.filter(function (i) { return has(sign[1], i) !== !!things[i][2]; }); }   // the things that this sign gets wrong
  SIGNS.forEach(function (s) { // every three things with a gap in the old sign and something harmless, for which the first of the other signs is wrong, and one more
    s.sets = [];
    range(0, 6).forEach(function (a) { range(a + 1, 6).forEach(function (b) { range(b + 1, 6).forEach(function (c) {
      var t = [a, b, c].map(function (i) { return s.things[i]; }), wrong = s.wrong.filter(function (w) { return fails(w, s.things, [a, b, c]).length; });
      if (t.some(function (x) { return !x[1] && x[2]; }) && t.some(function (x) { return !x[2]; }) && wrong.length > 1 && wrong[0] === s.wrong[0]) s.sets.push([a, b, c]);
    }); }); });
    s.sets.sort(function (x, y) { var names = function (q) { return q.some(function (i) { return s.things[i][1]; }) ? 0 : 1; }; return names(x) - names(y); });   // those with something that the sign names come first
  });
  kind('A4.4.2', {
    id: 'sign', q: 6, land: 3, form: 'Translate', tag: 'what the rule names', keeps: 'the reason for the rule', list: range(0, 60),
    make: function (r, item) {
      var s = SIGNS[item % 5], set = s.sets[Math.floor(item / 5) % s.sets.length], three = r.shuffle(set), bad = [s.wrong[0], r.pick(s.wrong.slice(1).filter(function (w) { return fails(w, s.things, three).length; }))];
      var signs = r.shuffle([s.good].concat(bad.map(function (w) { return w[0]; })));
      return {
        spec: { sign: /\*\*(.+)\*\*/.exec(s.at)[1], things: three.map(function (i) { return s.things[i][0]; }), signs: signs },
        stem: [P(s.at + ' Three people come along. Each of them has one of these:'), TABLE(['', 'the thing'], three.map(function (i, n) { return [String(n + 1), s.things[i][0]]; }))],
        parts: [
          part('May it come in? Answer once by the words of the sign, and once by its reason.', three.map(function (i, n) {
            var t = s.things[i], N = 'Thing ' + (n + 1);
            return { f: [
              pick('thing ' + (n + 1) + ', by the words', YES, YES[t[1]], [[YES[1 - t[1]], N + ', by the words: does the sign name this thing?']]),
              pick('thing ' + (n + 1) + ', by the reason', YES, YES[t[2]], [[YES[1 - t[2]], N + ', by the reason: ' + s.ask]])
            ], why: N + ': the sign ' + (t[1] ? 'names it' : 'does not name it') + (t[1] === t[2] ? ', and ' : ', but ') + s.does[t[2]] + '.' };
          })),
          part('Somebody writes a new sign. Which one is right for all three things, by the reason?', [[pick('the new sign', signs, s.good, bad.map(function (w) {
            return [w[0], 'Try this sign on thing ' + (three.indexOf(fails(w, s.things, three)[0]) + 1) + '. What does the sign say, and what does the reason say?'];
          }))]], { why: 'It names what it is there to stop, and not a thing. So it also holds for things that nobody has thought of yet.' })
        ]
      };
    }
  });

  // ---------- question 7: copies with an old lock ----------
  // soon, late: files that may be known before the computer comes, and long after it: [the file, in how many years it may be known, or a word]. yearly: a list that is made anew every year
  var NOW = 2027, PLACES = [
    { who: 'a court', yearly: 'the court writes a list of its witnesses', soon: [['a judgement that is read out tomorrow', 'tomorrow'], ['the plan for a new court house', [2, 3, 4, 5]], ['the wages of the judges', [1, 2, 3]]],
      late: [['the place where a witness lives', [30, 35, 40, 45]], ['the names of children who spoke in court', [60, 65, 70, 75]], ['the papers of a case of spies', [50, 52, 54]]] },
    { who: 'a firm that makes mustard', yearly: 'the firm writes a list of what it pays to each farmer', soon: [['the prices of next week', 'next week'], ['the contract with a farmer', [3, 4, 5]], ['the picture on a new jar', [1, 2]]],
      late: [['the recipe of the mustard', [40, 45, 50]], ['the doctor’s letters about the workers', [60, 65, 70]], ['a loan that the firm has to pay back', [20, 25, 30]]] },
    { who: 'a quiz show', yearly: 'the show writes a list of all players with their addresses', soon: [['the questions of tonight', 'tomorrow'], ['the contract with the quizmaster', [2, 3, 4, 5]], ['the plan for a new show', [1, 2, 3]]],
      late: [['the home of somebody who won a million', [30, 35, 40]], ['what a player has told the doctor of the show', [60, 65, 70]], ['a letter about a player who cheated', [20, 24, 25]]] },
    { who: 'a museum', yearly: 'the museum writes a list of the people who gave money in secret', soon: [['the way that a gold cup takes next week', 'in two weeks'], ['what was paid for a picture', [3, 4, 5]], ['the plan for the next show', [1, 2]]],
      late: [['a plan of the alarm and its wires', [20, 25, 30]], ['the name of somebody who gave a million in secret', [50, 55, 60]], ['the letters of a family that is still alive', [70, 75, 80]]] },
    { who: 'a lawyer', yearly: 'the lawyer writes a list of everybody who came for advice', soon: [['an offer that goes out tomorrow', 'tomorrow'], ['the contract for a new bridge', [2, 3, 4, 5]], ['the sale of a farm', [1, 2, 3]]],
      late: [['somebody’s last will', [30, 35, 40, 45]], ['the papers of a divorce', [60, 65, 70]], ['a letter about a child and its real father', [75, 80, 85]]] }
  ];
  kind('A4.4.2', {
    id: 'secret', q: 7, land: 3, form: 'Why like that?', tag: 'how long it has to stay secret', keeps: 'one kind of lock', list: range(0, 60),
    make: function (r, item) {
      var s = PLACES[item % 5], way = Math.floor(item / 5) % 4, much = [2, 1, 3][Math.floor(item / 20)];   // way: what the yearly list is like. much: so many of the four files are a danger
      var it = until(function () {
        var z = NOW + r.int(7, 14), years = r.int(3, 16), first = Math.max(NOW, z - years + 1), lock = NOW + r.int(2, z - NOW);   // z: from that year on, every lock of today opens
        var files = r.shuffle(r.sample(s.soon, 4 - much).concat(r.sample(s.late, much))).map(function (f) { return [f[0], typeof f[1] === 'string' ? f[1] : NOW + r.pick(f[1])]; });
        var want = way === 3 ? first === NOW : way === 2 ? lock <= first && first < z : first > NOW && lock > first;
        return want && { z: z, files: files, years: years, first: first, lock: lock };
      });
      var z = it.z, letters = function (test) { return L.slice(0, 4).filter(function (x, i) { return test(it.files[i][1]); }); }, late = function (k) { return typeof k === 'number' && k > z; };
      var danger = letters(late), known = Math.max.apply(null, it.files.map(function (f) { return late(f[1]) ? f[1] : 0; })), one = letters(function (k) { return k === known; })[0], n = Math.max(0, it.lock - it.first), known1 = NOW + it.years;
      return {
        spec: { now: NOW, opens: z, known: it.files.map(function (f) { return f[1]; }), years: it.years, lock: it.lock },
        stem: [
          P('It is ' + NOW + '. Somebody has copied four locked files of ' + s.who + ', and cannot open them. Let us say that from ' + z + ' on, a quantum computer opens every lock of today.'),
          TABLE(['', 'the file', 'may be known from'], it.files.map(function (f, i) { return [L[i], f[0], String(f[1])]; }))
        ],
        parts: [
          part('Which of the copies are a danger? And take the file that has to stay secret longest: for how many years can its copy be read too early?', [
            [setOf('a danger', danger, [[letters(function (k) { return !late(k); }), 'Those are the other ones. When may each of them be known, and when does its lock open?'], [L.slice(0, 4), 'In ' + z + ', are all four still secret?']].concat(turned(L.slice(0, 4), danger).filter(function (x) { return x.length; }).map(function (x) { return [x, 'Go from file to file. When may it be known, and when does its lock open?']; })))],
            [num('years', known - z, [[known - NOW, 'The years: in the first of them, nobody can open the copy.'], [z - NOW, 'The years: in those years, nobody can open the copy.'], [known - z + 1, 'The years: in ' + known + ' itself, everybody may know it.']])]
          ], { why: and(danger) + (danger.length === 1 ? ' has' : ' have') + ' to stay secret for longer than the lock holds. ' + one + ' can be read from ' + z + ' on, and it may be known only from ' + known + ' on: ' + known + ' \u2212 ' + z + ' = ' + (known - z) + '.' }),
          part('Every year from ' + NOW + ' on, ' + s.yearly + '. The list of ' + NOW + ' may be known from ' + known1 + ' on, the list of ' + (NOW + 1) + ' from ' + (known1 + 1) + ' on, and so on. Each list is locked and copied in its own year. Which is the first list that is a danger?', [[num('the list of', it.first, [
            [it.first - 1, it.first === NOW ? 'There was no list in that year yet.' : 'From when on may that list be known? Is it still secret in ' + z + '?'], [it.first + 1, 'Look at the list of the year before as well. Is it still secret in ' + z + '?'], [NOW, 'From when on may the list of ' + NOW + ' be known? Is it still secret in ' + z + '?'],
            [z, 'In that year, the computer is there. Which older lists are still secret then?'], [z - it.years, 'There was no list in that year yet.'], [known1, 'That is when a list may be known, and not the year of the list.']], { d: String(it.first) })]], {
            why: 'The list of ' + it.first + ' may be known from ' + (it.first + it.years) + ' on. In ' + z + ' it is still secret.' + (it.first === NOW ? '' : ' The list of ' + (it.first - 1) + ' may be known from ' + (it.first - 1 + it.years) + ' on, just in time.')
          }),
          part('From ' + it.lock + ' on, every new list gets a new lock, one that holds. How many lists are still a danger?', [[num('lists', n, [
            [0, 'The lists of the years before have been copied. Which lock do these copies have?'], [it.lock - NOW, 'That is every list with an old lock. Are all of them still secret in ' + z + '?'], [n + 1, 'Which lock does the list of ' + it.lock + ' have?'], [z - it.first, 'Which lists get the new lock?'], n > 1 && [n - 1, 'Count the first one as well.']])]], {
            why: n ? (n === 1 ? 'That is the list of ' + it.first + '. Its copy keeps the old lock for ever.' : 'Those are the lists of ' + and(range(it.first, it.lock).map(String)) + '. Their copies keep the old lock for ever.') + ' So the time to change a lock is long before ' + z + '.'
              : 'The first list that would be a danger is that of ' + it.first + ', and it has the new lock. Here the change comes in time: ' + (z - it.lock) + ' years before the computer.'
          })
        ]
      };
    }
  });
});
