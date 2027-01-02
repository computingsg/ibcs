/* The fresh questions of unit A4.1.1, the kinds of machine learning. Only the page of this unit loads this script: see "Fresh questions" in
   site/README.md. This unit prints no program. tools/fresh/a4_0101.py answers each question again: with the middle of each village's
   baskets, with photos that are named one by one, with plates that are counted one by one, and by reading the sentences of a question. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, P = K.P, TABLE = K.TABLE, range = K.range, nf = K.nf;
  K.listings('A4.1.1', {}, {});

  var YESNO = ['yes', 'no'];
  function until(f) { var tries = 0, x; do { x = f(); tries += 1; if (tries > 90000) throw new Error('no question after 90,000 tries'); } while (!x); return x; }
  function has(a, x) { return a.indexOf(x) >= 0; }
  function uniq(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }); }
  function others(all, right) { return all.filter(function (x) { return x !== right; }); }
  function yes(x) { return x ? 'yes' : 'no'; }
  function whole(t) { return t[0] === Math.round(t[0]); }      // a wrong number that somebody could write into the box
  function either(label, right, say) { return pick(label, YESNO, yes(right), [[yes(!right), label.charAt(0).toUpperCase() + label.slice(1) + ': ' + say]]); }   // a box with yes or no

  // ---------- question 1: baskets from two villages ----------
  // sep: which of the two numbers parts the villages. lost: what the machine has lost in the last part
  var VILLAGES = ['lake', 'hill'];
  var LOST = {
    villages: { say: 'the column with the villages is lost', name: false, heaps: true, why: 'Only a name needs the villages. To put alike ones together, the machine compares the heights and the stripes.' },
    numbers: { say: 'the heights and the stripes are lost', name: false, heaps: false, why: 'Only the villages are left, and a village does not say what a basket looks like. There is nothing to compare.' },
    order: { say: 'the four rows stand in another order', name: true, heaps: true, why: 'The machine compares numbers. In which order the rows stand does not matter.' }
  };
  kind('A4.1.1', {
    id: 'nearest', q: 1, land: 1, form: 'Trace', tag: 'the new one that comes in', keeps: 'two villages, and two numbers for each basket', list: range(0, 60),
    make: function (r, item) {
      var sep = ['both', 'height', 'stripes'][item % 3], who = [[0, 1], [1, 0], [0, 0], [1, 1]][Math.floor(item / 3) % 4], lost = ['villages', 'numbers', 'order', 'villages', 'numbers'][Math.floor(item / 12)];
      var it = until(function () {
        var high = r.int(0, 1), many = r.int(0, 1), h0 = r.int(24, 36), s0 = r.int(4, 8), first = r.int(0, 1), late = r.int(0, 1);   // first: whose baskets make heap 1. late: whose basket joins a heap
        function one(v) {
          return [sep === 'stripes' ? h0 + r.int(0, 2) : v === high ? r.int(41, 47) : r.int(17, 23), sep === 'height' ? s0 + r.int(0, 2) : v === many ? r.int(12, 14) : r.int(2, 4)];
        }
        var named = [0, 0, 1, 1].map(function (v) { return one(v).concat(v); }), heaps = [first, first, 1 - first, 1 - first].map(function (v, i) { return one(v).concat(i < 2 ? 1 : 2); });
        var fresh = who.map(one), more = one(late);
        if (uniq(named.concat(heaps, fresh, [more]).map(function (x) { return x[0] + '/' + x[1]; })).length < 11) return null;
        return { named: r.shuffle(named), heaps: heaps, fresh: fresh, more: more, heap: late === first ? 1 : 2, late: late };
      });
      var OPTS = VILLAGES.concat('it cannot say'), look = { both: 'which baskets of the first table have numbers like these?', height: 'the stripes are nearly the same in both villages. Look at the height.', stripes: 'the heights are nearly the same in both villages. Look at the stripes.' }[sep];
      function far(a, b) { return Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]); }
      function like(x) { var n = it.named.slice().sort(function (a, b) { return far(a, x) - far(b, x); }); return x[0] + ' and ' + x[1] + (far(n[0], x) < far(n[1], x) ? ' is most like ' + n[0][0] + ' and ' + n[0][1] + '.' : ' is like both baskets of the ' + VILLAGES[n[0][2]] + '.'); }
      var L = LOST[lost];
      return {
        spec: { named: it.named.map(function (x) { return [x[0], x[1], VILLAGES[x[2]]]; }), heaps: it.heaps, fresh: it.fresh, more: it.more, lost: L.say },
        stem: [
          P('Two villages made baskets, one by a lake and one on a hill. A museum has some of them. For each basket it notes the height in centimetres, and how many stripes go round it.'),
          TABLE(['height', 'stripes', 'village'], it.named.map(function (x) { return [String(x[0]), String(x[1]), VILLAGES[x[2]]]; }), 'Four baskets whose village somebody knew'),
          TABLE(['height', 'stripes', 'heap'], it.heaps.map(String).map(function (x) { return x.split(','); }), 'Four more. Nobody knows their village. A machine has put alike ones together'),
          P('The machine gives a new basket the village of the basket that it is most like.')
        ],
        parts: [
          part('Two new baskets come in. Which village does the machine give them?', [it.fresh.map(function (x, i) {
            var label = 'height ' + x[0] + ', ' + x[1] + ' stripes', right = VILLAGES[who[i]];
            return pick(label, OPTS, right, [[others(VILLAGES, right)[0], x[0] + ' and ' + x[1] + ': ' + look], ['it cannot say', x[0] + ' and ' + x[1] + ': the four baskets of the first table have a village. Which of them is most like this one?']]);
          })], { why: it.fresh.map(like).join(' ') }),
          part('One more basket is ' + it.more[0] + ' cm high and has ' + it.more[1] + ' stripes. Nobody knows its village. Which heap does it join? And which village do the baskets of this heap probably come from? You may use both tables.', [
            [num('the heap', it.heap, [[3 - it.heap, 'The heap: lay the new basket beside the two baskets of each heap. Which two are more like it?']])],
            [pick('the village', VILLAGES.concat('nobody can say'), VILLAGES[it.late], [[VILLAGES[1 - it.late], 'The village: compare the heights and the stripes of this heap with the first table.'], ['nobody can say', 'The village: a heap comes without a name. But the first table has villages. Whose numbers are like those of this heap?']])]
          ], { why: 'The heap itself says nothing about a village. You can say it, because the first table holds baskets like these, and somebody knew their village.' }),
          part('Now the machine has the first table alone, and **' + L.say + '**. Can it still do these two things?', [[
            either('give a new basket its village', L.name, { villages: 'where would it get the names from?', numbers: 'what would it compare the new basket with?', order: 'does it look at the place of a row, or at its numbers?' }[lost]),
            either('put alike ones of the four together', L.heaps, { villages: 'what does it compare? Does that need a village?', numbers: 'what is left that it could compare?', order: 'does it look at the place of a row, or at its numbers?' }[lost])
          ]], { why: L.why })
        ]
      };
    }
  });

  // ---------- question 2: who writes the names on the photos ----------
  kind('A4.1.1', {
    id: 'hours', q: 2, land: 1, form: 'Predict', tag: 'how many names it needs', keeps: 'one museum, and the minutes for a name', list: range(0, 60),
    make: function (r, item) {
      var order = [['nothing', 'borrowed', 'alike'], ['alike', 'nothing', 'borrowed'], ['borrowed', 'alike', 'nothing'], ['nothing', 'alike', 'borrowed'], ['borrowed', 'nothing', 'alike'], ['alike', 'borrowed', 'nothing']][item % 6], m = [2, 3, 4, 5, 6, 10, 12][item % 7], hour = 60 / m;
      var it = until(function () {
        var hb = r.int(4, 24), n = hb * hour, times = r.pick([20, 25, 30, 40, 50]), k = r.int(5, 30), D = r.pick([30, 40, 50, 60, 75, 80, 90, 100, 120, 150]);
        if (n < 100 || n > 600 || n * times < 3000 || n * times > 20000 || n % k || n / k < 4 || n / k > 30 || D < 3 * k || n % D || n / D < 2) return null;
        return { hb: hb, n: n, N: n * times, ha: hb * times, k: k, D: D };
      });
      var SAY = { nothing: 'a network that begins at nothing. It needs ' + nf(it.N) + ' photos with a name', borrowed: 'a borrowed network, which has learned from other photos. It needs ' + nf(it.n) + ' photos with a name', alike: 'a program that only puts photos together that look alike' };
      var letter = {}, d = it.n / it.k;
      order.forEach(function (p, i) { letter[p] = 'PQR'.charAt(i); });
      function hours(p) {
        var name = 'Plan ' + letter[p] + ': ', label = 'plan ' + letter[p] + ', hours';
        if (p === 'alike') return [num(label, 0, [it.ha, it.hb, it.ha + it.hb, it.ha - it.hb, 1, m].map(function (x) { return [x, name + 'it only looks for photos that are alike. What does it compare? Does that need a name?']; }))];
        var n = p === 'nothing' ? it.N : it.n, h = n / hour;
        return [num(label, h, [
          [0, name + (p === 'nothing' ? 'how would it know what an engine is called?' : 'it knows photos. Does it know what these engines are called?')], [n * m, name + 'those are minutes.'], [n, name + 'that is the number of photos. How many of them are done in one hour?'],
          [n * hour, name + 'several photos are done in one hour. So are there more hours than photos, or fewer?'], [n / m, name + 'how many photos are done in one hour?'], [n / 60, name + 'how long does one photo take?'], [p === 'nothing' ? it.hb : it.ha, name + 'that is for the other network.']].filter(whole))];
      }
      return {
        spec: { minutes: m, plans: order.map(function (p) { return SAY[p]; }), every: it.D, some: it.k, ask: letter.borrowed },
        stem: [
          P('A railway museum has thousands of old photos of engines, and three plans for a computer. Some plans need photos on which a person has written what the engine is called. For one photo that takes ' + m + ' minutes.'),
          TABLE(['plan', 'what it is'], order.map(function (p) { return [letter[p], SAY[p]]; }))
        ],
        parts: [
          part('For how many hours do people have to write names, for each plan?', order.map(hours), { why: 'In one hour, people write ' + hour + ' names. ' + nf(it.N) + ' ÷ ' + hour + ' = ' + nf(it.ha) + ', and ' + nf(it.n) + ' ÷ ' + hour + ' = ' + it.hb + '. Plan ' + letter.alike + ' compares the photos themselves.' }),
          part('No photo has a name yet. Every day ' + it.D + ' more photos come in, and people write the name on ' + it.k + ' of them. After how many days does plan ' + letter.borrowed + ' have enough names?', [[num('days', d, [
            [it.n / it.D, 'That counts every photo that comes in. How many of them get a name each day?'], [it.n, 'That is the number of names. How many of them are written in one day?'], [it.N / it.k, 'That is for the network that begins at nothing.'], [it.hb, 'Those are the hours of work. The question asks for days.'],
            [it.n / (it.k + it.D), 'Only the photos with a name count. How many are there after one day?'], [d - 1, 'Count on: how many names are there after 1 day, and after 2 days?'], [d + 1, 'Count on: how many names are there after 1 day, and after 2 days?']
          ].filter(whole))]], { why: it.n + ' ÷ ' + it.k + ' = ' + d + '. The other photos come in without a name. They do not show the network what an engine is called.' })
        ]
      };
    }
  });

  // ---------- question 3: a robot that gets points for plates ----------
  var SPEEDS = ['slow', 'medium', 'fast'];
  // the new rules, for an evening on which slow, medium or fast paid best before: in three of ten the same speed stays the best
  var AGAIN = [['lifts', 'free', 'dear', 'lifts', 'free', 'minus', 'double', 'lifts', 'free', 'lifts'], ['lifts', 'double', 'dear', 'minus', 'free', 'double', 'lifts', 'dear', 'double', 'minus'], ['dear', 'minus', 'dear', 'double', 'dear', 'minus', 'lifts', 'dear', 'free', 'dear']];
  kind('A4.1.1', {
    id: 'pays', q: 3, land: 1, form: 'Sabo', bug: true, tag: 'what comes with the examples', keeps: 'one robot and three evenings', list: range(0, 60),
    make: function (r, item) {
      var want = item % 3, rule = AGAIN[want][Math.floor(item / 3) % 10], c = [5, 10][Math.floor(item / 30) % 2], C = r.pick([20, 25, 30]);
      function points(row, kindOf) {
        var a = row[0], b = row[1];
        return { first: a - c * b, lifts: a + b, free: a, dear: a - C * b, minus: -b, double: 2 * a - 2 * c * b }[kindOf];
      }
      function best(rows, kindOf) { var p = rows.map(function (x) { return points(x, kindOf); }), top = Math.max.apply(null, p); return p.filter(function (x) { return x === top; }).length > 1 ? -1 : p.indexOf(top); }
      var it = until(function () {
        var a = r.int(50, 95), b = a + r.int(12, 45), d = b + r.int(12, 50), rows = [[a, r.int(0, 2)], [b, r.int(1, 5)], [d, r.int(3, 14)]];
        if (!(rows[0][1] < rows[1][1] && rows[1][1] < rows[2][1])) return null;
        var p = rows.map(function (x) { return points(x, 'first'); });
        if (best(rows, 'first') !== want || best(rows, rule) < 0 || Math.min.apply(null, p) < 1 || Math.abs(p[0] - p[1]) < 4 || Math.abs(p[1] - p[2]) < 4 || Math.abs(p[0] - p[2]) < 4) return null;
        if (rule === 'dear' && best(rows, rule) !== Math.max(0, want - 1)) return null;
        return { rows: rows, p: p, now: best(rows, rule) };
      });
      var NEW = {
        lifts: '1 point for each plate that the robot lifts, broken or not.', free: '1 point for each plate on the pile. A broken plate costs nothing.', dear: '1 point for each plate on the pile. A broken plate costs ' + C + ' points.',
        minus: 'A plate on the pile brings nothing. A broken plate costs 1 point.', double: '2 points for each plate on the pile. A broken plate costs ' + 2 * c + ' points.'
      }[rule];
      var gone = it.p[want] - it.p[it.now], best1 = SPEEDS[want], best2 = SPEEDS[it.now];
      function boxes(s, i) {
        var a = it.rows[i][0], b = it.rows[i][1], name = s.charAt(0).toUpperCase() + s.slice(1) + ': ';
        return num(s, it.p[i], [[a, name + 'what did the broken plates cost?'], [a + b, name + 'those are all the plates that it lifted. What does a broken one cost?'], [a - b, name + 'one broken plate costs ' + c + ' points.'], [c * b, name + 'that is what the broken ones cost together. What did the plates on the pile bring?'], [a - c, name + 'how many plates are broken?'], [a + c * b, name + 'do the broken plates bring points, or cost points?']]);
      }
      return {
        spec: { rows: it.rows, cost: c, rule: NEW },
        stem: [
          P('In a big kitchen, a robot puts clean plates on a pile. It tries three speeds, one each evening, and gets points for what it did. Every plate that it lifts ends up on the pile or broken.'),
          TABLE(['speed', 'on the pile', 'broken'], SPEEDS.map(function (s, i) { return [s, String(it.rows[i][0]), String(it.rows[i][1])]; }), 'Three evenings'),
          P('**The first rule:** 1 point for each plate on the pile. A broken plate costs ' + c + ' points.')
        ],
        parts: [
          part('How many points does each speed bring by the first rule? The robot keeps to what pays best. Which speed is that?', [SPEEDS.map(boxes), [pick('the speed', SPEEDS, best1, others(SPEEDS, best1).map(function (s) { return [s, s === 'fast' ? 'The speed: fast puts the most plates on the pile. But what do the broken ones cost?' : 'The speed: put your three numbers side by side.']; }))]]),
          part('Then somebody changes the rule. **The new rule:** ' + NEW + ' The robot counts the same three evenings again. Which speed pays best now?', [[pick('the speed now', SPEEDS, best2, others(SPEEDS, best2).map(function (s) { return [s, s === best1 ? 'This speed paid best by the first rule. Count the three evenings again with the new one.' : 'Count the three evenings again with the new rule.']; }))]],
            { show: [TABLE(['speed', 'first rule', 'new rule'], SPEEDS.map(function (s, i) { return [s, String(it.p[i]), String(points(it.rows[i], rule)).replace('-', '−')]; }), 'The points of the three evenings')] }),
          part('From now on the robot works at the speed that pays best by the new rule. Count such an evening by the **first** rule. How many points fewer does it bring than an evening at the speed that it kept at first? Write 0 if the speed is the same.', [[num('points fewer', gone, [
            gone > 0 && [0, 'It works at another speed now. What did an evening at that speed bring by the first rule?'], gone > 0 && [it.p[it.now], 'Those are the points of such an evening. How many fewer are they than before?'],
            [it.p[want], 'Those are the points of the speed that it kept at first. What does an evening bring now, by the first rule?']
          ].concat(range(0, 3).map(function (i) { return it.p[want] - it.p[i] > 0 && it.p[want] - it.p[i] !== gone ? [it.p[want] - it.p[i], 'Which speed pays best by the new rule? Take that one, and no other.'] : null; })).concat([[Math.abs(it.rows[want][0] - it.rows[it.now][0]), 'Those are plates. What do the broken ones cost by the first rule?']])
          )]], { why: gone > 0 ? 'By the first rule, an evening brought ' + it.p[want] + ' points at the speed “' + best1 + '”, and it brings ' + it.p[it.now] + ' at the speed “' + best2 + '”. The robot made no mistake. It does what pays, and the new rule pays for something else.' : 'The speed “' + best1 + '” pays best by both rules, so the robot goes on as before.' })
        ]
      };
    }
  });

  // ---------- question 4: a rule, or examples ----------
  // no: the hint for somebody who wants examples where a rule will do
  var BYRULE = [
    { w: 'ring a bell when a group has been inside for 20 minutes', no: 'it does this alone, but could a clock and one number do it?' },
    { w: 'let nobody in while 12 people are inside', no: 'the gate counts. Which two numbers are left to compare?' },
    { w: 'lock the door at 5 in the afternoon', no: 'it does this alone, but could you set it on an alarm clock?' },
    { w: 'add up what the tickets of a day have brought in', no: 'could you do this yourself with a pencil?' },
    { w: 'send a message when the air is warmer than 14 degrees', no: 'the thermometer gives a number. What does it compare this number with?' },
    { w: 'put the bookings in the order in which they came in', no: 'each booking has a day and a time. What is left to do?' },
    { w: 'switch the lamps off when nobody is inside', no: 'the gate counts. Which number says that nobody is inside?' },
    { w: 'print how many people came in each month', no: 'the gate counts. What is left to do?' },
    { w: 'give every school class the lower price', no: 'the booking says whether it is a school class. What is left to do?' },
    { w: 'keep the cave closed on the first Monday of each month', no: 'could you write this into a calendar?' }
  ];
  // no: the hint for somebody who wants a rule. of: the examples, with what the wish asks for (right), with something else (other), or the bare words
  var BYEXAMPLE = [
    { w: 'tell from a photo whether a red line is paint or a crack', no: 'both are thin red lines. Which number would tell them apart?', one: 'photo', of: 'photos of red lines', right: 'each with the word “paint” or “crack”', other: 'each with the day on which it was taken', bare: 'the words “paint” and “crack”, and no photo' },
    { w: 'say from a photo which animal a painting shows', no: 'try to write down in numbers what a painted horse looks like.', one: 'photo', of: 'photos of painted animals', right: 'each with the name of the animal', other: 'each with the number of the room', bare: 'a list of all animals, and no photo' },
    { w: 'tell by the sound whether a stone has fallen or a door has shut', no: 'both are one short bang. Which number would tell them apart?', one: 'sound', of: 'short sounds', right: 'each with the word “stone” or “door”', other: 'each with the hour of the day', bare: 'the words “stone” and “door”, and no sound' },
    { w: 'type out what visitors write by hand in the guest book', no: 'everybody writes an “a” in another way. What would the rule for an “a” be?', one: 'page', of: 'pages of the guest book', right: 'each typed out by a person', other: 'each with the day on which it was written', bare: 'the 26 letters in print, and no page of the book' },
    { w: 'tell from a photo whether a grey spot is mould or dust', no: 'both are grey spots. Which number would tell them apart?', one: 'photo', of: 'photos of grey spots', right: 'each with the word “mould” or “dust”', other: 'each with the height above the floor', bare: 'the words “mould” and “dust”, and no photo' },
    { w: 'tell by the sound that the fan will soon break', no: 'who could say in numbers how such a fan sounds?', one: 'sound', of: 'sounds of old fans', right: 'each with the days until it broke', other: 'each with the price of the fan', bare: 'a list of the days on which a fan broke, and no sound' },
    { w: 'see in a picture from the camera whether somebody touches the wall', no: 'a hand on the wall and a hand in front of it look nearly the same. Which number would tell them apart?', one: 'picture', of: 'pictures from the camera', right: 'each with “touches” or “does not touch”', other: 'each with the hour and the minute', bare: 'the sentence “Do not touch the wall”, and no picture' },
    { w: 'say from a photo which kind of spider sits on the rock', no: 'try to write down in numbers what one kind of spider looks like.', one: 'photo', of: 'photos of spiders', right: 'each with the name of the kind', other: 'each with the name of the photographer', bare: 'a list of all kinds of spiders, and no photo' }
  ];
  var WAYS = ['a rule will do', 'it has to learn'];
  kind('A4.1.1', {
    id: 'rule', q: 4, land: 2, form: 'Can or not?', tag: 'who can write the rule', keeps: 'one cave, and one computer at its door', list: range(0, 60),
    make: function (r, item) {
      var k = 2 + item % 3, learn = r.shuffle(BYEXAMPLE), rules = r.sample(BYRULE, 6 - k), last = BYEXAMPLE[item % 8];      // k: how many of the six wishes have to be learned. last: the wish of the last part, never one of the six
      var six = until(function () { var s = r.shuffle(learn.filter(function (x) { return x !== last; }).slice(0, k).concat(rules)), runs = range(1, 6).filter(function (i) { return !s[i].of === !s[i - 1].of; }).length; return runs < 4 && s; });
      var right = last.of + ', ' + last.right, none = last.of + ', with nothing written beside them', wrong = last.of + ', ' + last.other, opts = r.shuffle([right, none, wrong, last.bare]);
      function box(x, i) { var ok = WAYS[x.of ? 1 : 0]; return pick('wish ' + (i + 1), WAYS, ok, [[others(WAYS, ok)[0], 'Wish ' + (i + 1) + ': ' + x.no]]); }
      return {
        spec: { wishes: six.map(function (x) { return x.w; }), last: last.w, options: opts },
        stem: [
          P('A cave with very old paintings lets visitors in. A computer at the door has a clock, a thermometer, and a gate that counts how many people go in and come out. It also gets the bookings, and photos and sounds from inside the cave.'),
          TABLE(['', 'six wishes for the computer'], six.map(function (x, i) { return [String(i + 1), x.w]; })),
          P('For some wishes a rule will do: a person writes it down. For the others the computer has to learn from examples.')
        ],
        parts: [
          part('For which wishes will a rule do, and which ones does the computer have to learn?', [0, 2, 4].map(function (i) { return [box(six[i], i), box(six[i + 1], i + 1)]; }), { rule: 'One mark for wishes 1 and 2, one for 3 and 4, one for 5 and 6.', why: 'A clock, a count, a sum or a list: for these a person can write the rule. For a photo, a sound or a page written by hand, nobody can say in numbers what makes the difference.' }),
          part('One more wish comes in: **' + last.w + '**. This one the computer has to learn. Which examples does it need?', [[pick('the examples', opts, right, [
            [none, 'Where would it get the right answer from?'], [wrong, 'Read what stands beside each one. Is that what the wish asks for?'], [last.bare, 'What would it compare a new ' + last.one + ' with?']])]], { why: 'Each example needs two things: what goes in, and the answer that the wish asks for.' })
        ]
      };
    }
  });

  // ---------- question 5: four wishes at a windmill ----------
  // w: the wish, d: what there is to learn from
  var ORDERS = {
    name: [
      { w: 'Is there a stone in this grain?', d: '800 photos of grain, each marked “stone” or “clean”' },
      { w: 'Which kind of grain is in this sack?', d: '900 photos of open sacks, each with the word “wheat”, “rye” or “oats”', pair: 0 },
      { w: 'Will the cloth on the sails tear in this wind?', d: '300 windy days, each with the wind and the word “torn” or “whole”' },
      { w: 'Is this flour fine or coarse?', d: '500 photos of flour, each sorted by the miller into fine or coarse' },
      { w: 'Does the big wheel need oil today?', d: 'the sound of the wheel on 200 mornings, each with “oil” or “no oil”', pair: 1 }
    ],
    number: [
      { w: 'How many sacks will people buy on Saturday?', d: '150 Saturdays, each with the weather and the sacks that were sold' },
      { w: 'How many hours of wind will there be tomorrow?', d: '900 days, each with the air pressure on the evening before and the hours of wind' },
      { w: 'How many kilos of flour will this sack of grain give?', d: '400 sacks, each with how damp the grain was and the kilos of flour that came out' },
      { w: 'How many years will a new cloth last?', d: '60 old cloths, each with its thickness and the years that it lasted' },
      { w: 'How many people will come on the open day?', d: '20 open days, each with the weather and the people who came' }
    ],
    heaps: [
      { w: 'Which customers buy in a similar way?', d: 'what each customer bought in a year, and nothing else' },
      { w: 'Which days are alike in their wind?', d: 'the wind of every hour on 400 days, and nothing else' },
      { w: 'Which sacks of grain are like each other?', d: '900 photos of open sacks, with nothing written on them', pair: 0 },
      { w: 'Which sounds of the big wheel belong together?', d: 'the sound of the wheel on 200 mornings, and nobody has noted anything', pair: 1 },
      { w: 'Which bakers want similar flour?', d: 'what each baker ordered in a year. Nobody has sorted them' }
    ],
    move: [
      { w: 'Lift or lower the upper stone, so that the flour gets fine.', d: 'its own tries, each with a score: plus 10 for a sack of fine flour, minus 50 when the stones touch' },
      { w: 'Turn the sails to the left or to the right, so that they catch the wind.', d: 'its own tries, each with a score: plus 1 for each turn of the stones, minus 200 for torn cloth' },
      { w: 'Open or close the gate for the grain, so that the stones always have enough.', d: 'its own tries, each with a score: plus 1 for a minute with enough grain, minus 5 for an empty one' },
      { w: 'Roll cloth onto the sails or off them, so that they turn well in any wind.', d: 'its own tries, each with a score: plus 1 for a minute at a good speed, minus 10 for one that is too fast' },
      { w: 'Pull the brake or let it go, so that the stones do not get hot.', d: 'its own tries, each with a score: plus 5 for a sack of cool flour, minus 20 for a hot one' }
    ]
  };
  var OUT = { name: 'a name', number: 'a number', heaps: 'heaps', move: 'a move' }, OUTS = ['a name', 'a number', 'heaps', 'a move'], WITHS = ['the right answer', 'nothing at all', 'points for a move'], WITH = { name: WITHS[0], number: WITHS[0], heaps: WITHS[1], move: WITHS[2] };
  var DOES = 'does the computer have to do something at the mill here, or answer a question?', COUNTS = 'what does an answer to “how many” look like?', TRIES = 'does the computer try something out here?';
  var NOT = {        // the hints, by the right kind and the wrong option
    name: { 'a number': 'does somebody want to count something here?', heaps: 'the question is about one thing. What would the computer write on a slip as its answer?', 'a move': DOES, 'nothing at all': 'look at what stands beside each old case. Is that what the wish asks for?', 'points for a move': TRIES },
    number: { 'a name': COUNTS, heaps: COUNTS, 'a move': DOES, 'nothing at all': 'look at what stands beside each old case. Is that what the wish asks for?', 'points for a move': 'what comes out may look like a score. But does the computer try something out here?' },
    heaps: { 'a name': 'nobody asks what they are called. What do people want to see?', 'a number': 'nobody asks how many there are. What do people want to see?', 'a move': DOES, 'the right answer': 'has anybody noted beside the old cases which ones are alike?', 'points for a move': TRIES },
    move: { 'a name': DOES, 'a number': DOES, heaps: DOES, 'the right answer': 'does anybody show it what is best? Or does it only hear how good a try was?', 'nothing at all': 'what does it get after each try?' }
  };
  var MIX = ['name number heaps move', 'name heaps move move', 'number number heaps move', 'name name heaps number', 'heaps number move name', 'name heaps heaps move', 'number heaps heaps name', 'number move move heaps', 'name number number heaps', 'name name move heaps'];
  kind('A4.1.1', {
    id: 'orders', q: 5, land: 2, form: 'Translate', tag: 'the wish', keeps: 'one mill, and the same two questions', list: range(0, 60),
    make: function (r, item) {
      var kinds4 = r.shuffle(MIX[item % 10].split(' ')), pair = item % 4 === 0 ? Math.floor(item / 4) % 2 : -1, used = [];
      var four = kinds4.map(function (k) {
        var pool = ORDERS[k].filter(function (x) { return !has(used, x); }), twins = pool.filter(function (x) { return x.pair === pair; }), x = pair >= 0 && twins.length ? twins[0] : r.pick(pool);      // twins: the same photos or sounds, once with words and once without
        used.push(x);
        return { k: k, w: x.w, d: x.d };
      });
      return {
        spec: { rows: four.map(function (x) { return [x.w, x.d]; }) },
        stem: [
          P('An old windmill grinds flour again. The people who run it have four wishes for a computer.'),
          TABLE(['', 'the wish', 'what it can learn from'], four.map(function (x, i) { return [String(i + 1), x.w, x.d]; })),
          P('What comes out is **a name**, **a number**, **heaps** or **a move**. An answer in words, such as “yes” or “no”, is a name. What comes with the examples is **the right answer**, **nothing** or **points**.')
        ],
        parts: [part('What comes out for each wish, and what comes with the examples?', four.map(function (x, i) {
          var n = 'wish ' + (i + 1) + ', ', N = 'Wish ' + (i + 1) + ', ';
          return [pick(n + 'comes out', OUTS, OUT[x.k], others(OUTS, OUT[x.k]).map(function (o) { return [o, N + 'what comes out: ' + NOT[x.k][o]]; })), pick(n + 'with the examples', WITHS, WITH[x.k], others(WITHS, WITH[x.k]).map(function (o) { return [o, N + 'the examples: ' + NOT[x.k][o]]; }))];
        }), { rule: 'One mark for each wish, with both boxes right.' })]
      };
    }
  });

  // ---------- question 7: one machine, and the names that fit it ----------
  // t: what goes in. S, U, R: what it does and what came with the examples. cols: what its maker chose. bare: the third option of the last part
  var EARS = { photo: { raw: 'It got a photo of each one, dot by dot, and its many layers found out what matters.', before: 'a million photos of everyday things', can: 'find edges and lines in a photo', whole: 'a photo of each one, dot by dot' },
    camera: { raw: 'It got the picture of a camera, dot by dot, and its many layers found out what matters.', before: 'a million photos of everyday things', can: 'find edges and lines in a photo', whole: 'the picture of a camera, dot by dot' },
    sound: { raw: 'It got each sound whole, as a long row of numbers, and its many layers found out what matters.', before: 'thousands of hours of other sounds', can: 'tell a high sound from a low one', whole: 'each sound whole, as a long row of numbers' },
    text: { raw: 'It got every word, and its many layers found out what matters.', before: 'millions of sentences', can: 'tell which words often stand side by side', whole: 'every word of each one' } };
  var NETS = { photo: 'one that has learned from photos', camera: 'one that has learned from photos', sound: 'one that has learned from sounds', text: 'one that has learned from sentences' };
  var SHOWN = [
    { t: 'photo', n: 900, S: ['It says which shape a toy brick has.', 'For each of # bricks, somebody had written down the shape.', 'say which shape a brick has'], U: ['It puts toy bricks together that are alike.', 'It had # bricks, and nobody had sorted them.', 'put alike bricks together'], cols: 'Its maker had chosen three numbers for each brick, and it got only these: length, width and height.', c: 'three', more: 'bricks', bare: 'the names of the shapes, and no photo', bareU: 'the number of bricks, and no photo' },
    { t: 'photo', n: 700, S: ['It looks at the stump of a tree and says how old the tree was.', 'For each of # stumps, somebody had counted the years.', 'say how old a tree was'], U: ['It puts stumps of trees together that are alike.', 'It had # stumps, and nobody had noted anything about them.', 'put alike stumps together'], cols: 'Its maker had chosen three numbers for each stump, and it got only these: width, height and the thickness of the bark.', c: 'three', more: 'stumps', bare: 'the years of each tree, and no photo', bareU: 'the number of stumps, and no photo' },
    { t: 'photo', n: 400, S: ['It looks at a cup of tea and says for how many minutes the bag was in it.', 'For each of # cups, somebody had measured the minutes.', 'say for how long a bag was in the cup'], U: ['It puts cups of tea together that are alike.', 'It had # cups, and nobody had noted anything about them.', 'put alike cups together'], cols: 'Its maker had chosen two numbers for each cup, and it got only these: how dark the tea is and how warm.', c: 'two', more: 'cups', bare: 'the minutes of each cup, and no photo', bareU: 'the number of cups, and no photo' },
    { t: 'sound', n: 800, S: ['It hears one note of a piano and says which key it was.', 'For each of # notes, somebody had written down the key.', 'say which key of a piano it was'], U: ['It puts notes of a piano together that are alike.', 'It had # notes, and nobody had written down a key.', 'put alike notes together'], cols: 'Its maker had chosen two numbers for each note, and it got only these: how high it is and how long it lasts.', c: 'two', more: 'notes', bare: 'the names of the keys, and no sound', bareU: 'the number of notes, and no sound' },
    { t: 'sound', n: 600, S: ['It hears a door shut and says which door of the town hall it was.', 'For each of # bangs, somebody had written down the door.', 'say which door of the town hall it was'], U: ['It puts the bangs of doors together that are alike.', 'It had # bangs, and nobody had written down a door.', 'put alike bangs together'], cols: 'Its maker had chosen two numbers for each bang, and it got only these: how loud it is and how long it lasts.', c: 'two', more: 'bangs', bare: 'a list of the doors, and no sound', bareU: 'the number of bangs, and no sound' },
    { t: 'text', n: 1200, S: ['It reads a recipe and says how many minutes the cooking takes.', 'For each of # recipes, somebody had measured the minutes.', 'say how long the cooking takes'], U: ['It puts recipes together that are alike.', 'It had # recipes, and nobody had sorted them.', 'put alike recipes together'], cols: 'Its maker had chosen three numbers for each recipe, and it got only these: how many steps, how many pots and how many eggs.', c: 'three', more: 'recipes', bare: 'the minutes of each recipe, and no word of it', bareU: 'the number of recipes, and no word of them' },
    { t: 'text', n: 2000, S: ['It reads a joke and says whether people will laugh.', 'For each of # jokes, somebody had noted whether people had laughed.', 'say whether people will laugh'], U: ['It puts jokes together that are alike.', 'It had # jokes, and nobody had sorted them.', 'put alike jokes together'], cols: 'Its maker had chosen two numbers for each joke, and it got only these: how many words and how many questions.', c: 'two', more: 'jokes', bare: 'how many people laughed, and no word of the joke', bareU: 'the number of jokes, and no word of them' },
    { t: 'camera', R: ['It holds a broom upright on a small cart.', 'For each second it got a point, and when the broom fell it lost 50.', 'hold a broom upright'], cols: 'Its maker had chosen two numbers, and it got only these: how far the broom leans and how fast it falls.', c: 'two', more: 'tries', bare: 'the points, and no picture' },
    { t: 'camera', R: ['It builds a tower of wooden blocks.', 'For each block that stayed on the tower it got a point, and when the tower fell it lost 20.', 'build a tower of blocks'], cols: 'Its maker had chosen two numbers, and it got only these: how high the tower is and how far its top leans.', c: 'two', more: 'tries', bare: 'the points, and no picture' },
    { t: 'camera', R: ['It throws paper balls into a basket.', 'For each ball in the basket it got a point, and for each ball on the floor it lost one.', 'throw a ball into a basket'], cols: 'Its maker had chosen two numbers, and it got only these: how far away the basket is and how high it stands.', c: 'two', more: 'tries', bare: 'the points, and no picture' },
    { t: 'camera', R: ['It drives a toy car round a track.', 'For each metre it got a point, and when the car left the track it lost 30.', 'drive a car round a track'], cols: 'Its maker had chosen two numbers, and it got only these: how fast the car is and how far away the edge of the track is.', c: 'two', more: 'tries', bare: 'the points, and no picture' },
    { t: 'text', R: ['It plays a word game against visitors.', 'For each game that it won it got a point, and for each game that it lost it lost one.', 'win the word game'], cols: 'Its maker had chosen two numbers, and it got only these: how many letters are open and how many tries are left.', c: 'two', more: 'games', raw: 'It got every letter and every guess, and its many layers found out what matters.', whole: 'every letter and every guess', bare: 'the points, and no letter of the game' }
  ];
  var CASES = [];
  ['S', 'U', 'R'].forEach(function (k) { range(0, 3).forEach(function (look) { SHOWN.forEach(function (x, i) { if (x[k]) CASES.push([k, look, i]); }); }); });      // look: 0 chosen numbers, 1 many layers from nothing, 2 many layers that were borrowed
  var NAMES = ['supervised', 'unsupervised', 'reinforcement', 'deep', 'transfer'];
  kind('A4.1.1', {
    id: 'five', q: 7, land: 3, form: 'Like that also can?', tag: 'the place and the machine', keeps: 'five names, and three questions', list: range(0, 60),
    make: function (r, item) {
      var c = CASES[item % CASES.length], k = c[0], look = c[1], x = SHOWN[c[2]], ear = EARS[x.t], n = x.n ? x.n + 100 * r.int(-2, 6) : 0, job = x[k], deep = look > 0, moved = look === 2;
      var lines = [job[0], job[1].replace('#', nf(n)), deep ? x.raw || ear.raw : x.cols, moved ? 'Before that, it had learned from ' + ear.before + '.' : 'Before that, it had learned nothing.'];
      var fits = { supervised: k === 'S', unsupervised: k === 'U', reinforcement: k === 'R', deep: deep, transfer: moved };
      var SAYS = {
        supervised: k === 'S' ? 'a machine can have more than one name. Did the right answer come with each example?' : 'did anybody give it the right answers?',
        unsupervised: k === 'U' ? 'what came with its examples?' : 'did its examples really come with nothing?',
        reinforcement: k === 'R' ? 'what did it get for what it did?' : 'did it get points for what it did?',
        deep: deep ? 'who found out what matters, its maker or its layers?' : 'who chose what it looks at?',
        transfer: moved ? 'did it begin at nothing?' : 'did it bring anything from before?'
      };
      var same = 'the same ' + x.c + ' numbers, from many more ' + x.more, whole = x.whole || ear.whole, bare = k === 'U' ? x.bareU : x.bare, nets = uniq(['photo', 'sound', 'text'].map(function (t) { return NETS[t]; }));
      var last = deep
        ? part('Somebody wants to build such a machine too, with far fewer examples. Which network should they borrow?', [[pick('the network', nets, NETS[x.t], others(nets, NETS[x.t]).map(function (o) { return [o, 'What goes into this machine? Which network has seen such things before?']; }))]], { why: 'A borrowed network helps when it has learned from things of the same sort.' })
        : part('Somebody builds a second machine for the same job. A network with many layers is to find out by itself what matters. What should go into it?', [[pick('goes in', r.shuffle([whole, same, bare]), whole, [[same, 'Who has decided what matters, when only these numbers go in?'], [bare, 'What could the network look at then?']])]], { why: 'If people choose the numbers, they have decided already what matters. The network can only find what goes in.' });
      return {
        spec: { lines: lines, can: [ear.can, job[2]], options: last.mk[0].f[0].o },
        stem: [P('In a town hall, people show machines that they have taught something. Each machine has a card. One card says:'), P('“' + lines.join(' ') + '”')],
        parts: [
          part('Which of the five names fit this machine?', [NAMES.slice(0, 3), NAMES.slice(3)].map(function (ns) { return ns.map(function (name) { return either(name, fits[name], SAYS[name]); }); }), { rule: 'One mark for the first three, and one for deep and transfer.' }),
          part('What could this machine do before its first example here?', [
            [either(ear.can, moved, moved ? 'what had it learned from before?' : 'the card says what it had learned before.')],
            [either(job[2], false, moved ? 'it had learned from other things. Had it met this job before?' : 'where would it have learned this, before its first example?')]
          ], { why: moved ? 'It brought with it what it had learned before, and no more. This job it still had to learn.' : 'It began at nothing.' }),
          last
        ]
      };
    }
  });

  // ---------- question 10: six machines in a harbour town ----------
  // each: what it does, what came with the examples (a right answer, 0 nothing, + points), and the hint about the examples
  var USES = ['market basket analysis', 'medical imaging diagnostics', 'natural language processing', 'object detection and classification', 'robotics navigation', 'sentiment analysis'];
  var TOWN = [
    { ask: 'which name is about things that people buy together?', all: [
      ['The fish shop finds that people who buy squid buy lemons too. Nobody had told it what to look for.', '0'],
      ['The shop for sailors finds what lands in one basket: rope with gloves, paint with brushes. It got the receipts, and nothing else.', '0'],
      ['The bakery goes through a year of receipts. People who buy dark bread take salted butter too. Nobody had asked about butter.', '0'],
      ['The kiosk at the ferry puts sun hats beside the sun cream. Its receipts show that people buy both at once. Nobody had marked anything on them.', '0'],
      ['The ticket office finds that people who book a visit to the lighthouse book the boat trip too. It went through old bookings, with no note on any of them.', '0']] },
    { ask: 'who works with such pictures, and what do they show?', all: [
      ['It looks at a picture of the bones in a wrist and says: broken, or not. Doctors had said the same of old pictures.', 'a'],
      ['It looks at a picture of a tooth and says whether it has a hole. Dentists had written “hole” or “no hole” on old pictures.', 'a'],
      ['It puts pictures of sick knees together that look alike, so that doctors can compare them. Nobody had written on them what was wrong.', '0'],
      ['It looks at a picture of a child’s hand and says how old the bones are. Doctors had written the age on old pictures.', 'a'],
      ['It puts scans of backs together that look alike, and doctors go through the groups. No scan had a note on it.', '0']] },
    { ask: 'what goes in, and what comes out? Is it about how people feel?', all: [
      ['Letters come to the harbour office in Greek, and it writes them in English. It had learned from pages that exist in both languages.', 'a'],
      ['It types out what captains say on the radio. People had typed out thousands of old calls by hand.', 'a'],
      ['It puts 10,000 old letters into groups that are about the same thing. Nobody had read them before.', '0'],
      ['It makes two sentences out of a long report on the weather. People had done that by hand with old reports.', 'a'],
      ['It reads a question from a visitor and finds the page of the town guide that answers it. People had done that with 3,000 old questions.', 'a']] },
    { ask: 'it finds things in a picture, shows where they are and says what they are.', all: [
      ['In a photo of the quay it draws a box round each crate and writes “fish” or “ice” on it. In old photos, people had drawn such boxes.', 'a'],
      ['The camera at the gate shows where each truck and each bicycle is. In old pictures, people had marked and named them all.', 'a'],
      ['A camera on the roof finds each gull in the picture, and says whether it is young or old. In old pictures, people had marked every gull.', 'a'],
      ['A camera under water shows where a bag lies, and where a bottle. In old pictures, people had shown each place and named the thing.', 'a']] },
    { ask: 'it has to find its way.', all: [
      ['A robot brings the mail to the ships. It tries ways along the quay, and each bump takes 10 off its score.', '+'],
      ['A robot under water looks for the way into an old wreck. Each metre adds 1 to its score, and getting stuck takes 50 off.', '+'],
      ['A robot takes suitcases from the ferry to the hotel. People had steered it a hundred times, and it learned at which corner they turned.', 'a'],
      ['A robot carries ice through the fish hall. Each minute takes 1 off its score, and each bump takes 20 off.', '+'],
      ['A robot drives round the chairs on the deck of the ferry. People had steered it for a week, and it learned which way they took.', 'a']] },
    { ask: 'the question is how people feel.', all: [
      ['The ferry was late, and 900 messages come in. How many people are angry? Somebody had sorted 300 old messages by hand.', 'a'],
      ['It reads what guests write about the hotel, and says whether they were pleased. People had marked old texts with “pleased” or “not pleased”.', 'a'],
      ['A bridge is planned, and 5,000 people write a letter. How many are glad, and how many are worried? People had sorted old letters in this way.', 'a'],
      ['The museum asks each visitor for one sentence. Does it sound glad, bored or cross? People had put one of these words on 800 old sentences.', 'a'],
      ['It reads messages about the harbour festival, and shows hour by hour how the mood is. People had marked old messages with “good mood” or “bad mood”.', 'a']] }
  ];
  var CAME = { a: WITHS[0], 0: WITHS[1], '+': WITHS[2] };
  var WHY = {        // the hints about the examples, by what came and what was ticked
    a: { 'nothing at all': 'what had people done before the machine began?', 'points for a move': 'does anything here count how good a move was?' },
    0: { 'the right answer': 'had anybody noted what the machine should find?', 'points for a move': 'does anything here count how good a move was?' },
    '+': { 'the right answer': 'does anybody show it the right way? Or does it only hear how good its way was?', 'nothing at all': 'what happens to its score?' }
  };
  kind('A4.1.1', {
    id: 'six', q: 10, land: 3, form: 'Translate', tag: 'the place', keeps: 'the same question each time', list: range(0, 60),
    make: function (r, item) {
      var LET = range(0, 6).map(function (i) { return 'ABCDEF'.charAt(i); });
      var row = until(function () {
        var got = TOWN.map(function (u, i) { var x = r.pick(u.all); return { u: i, say: x[0], came: x[1] }; }), none = got.filter(function (x) { return x.came === '0'; }).length, points = got.filter(function (x) { return x.came === '+'; }).length;
        return none === 1 + item % 3 && points === (Math.floor(item / 3) % 5 < 3 ? 1 : 0) && r.shuffle(got);      // one, two or three machines that got nothing, and points in three of five questions
      });
      if (row.every(function (x, i) { return i === 0 || x.u > row[i - 1].u; })) row.reverse();
      return {
        spec: { rows: row.map(function (x) { return x.say; }), names: USES },
        stem: [
          P('Six machines work in a harbour town. Each does a job with a name of its own.'),
          TABLE(['', 'the names'], USES.map(function (n, i) { return [LET[i], n]; })),
          TABLE(['', 'what the machine does'], row.map(function (x, i) { return [String(i + 1), x.say]; }))
        ],
        parts: [part('Which name fits each machine? Each letter comes once. And what came with its examples: the right answer, nothing or points?', row.map(function (x, i) {
          var n = 'machine ' + (i + 1) + ', ', N = 'Machine ' + (i + 1) + ', ', came = CAME[x.came];
          return [pick(n + 'the letter', LET, LET[x.u], others(LET, LET[x.u]).map(function (o) { return [o, N + 'the letter: ' + TOWN[x.u].ask]; })), pick(n + 'the examples', WITHS, came, others(WITHS, came).map(function (o) { return [o, N + 'the examples: ' + WHY[x.came][o]]; }))];
        }), { rule: 'One mark for each machine, with the letter and what came with the examples.', show: [TABLE(['', 'its name', 'came with the examples'], row.map(function (x, i) { return [String(i + 1), USES[x.u], CAME[x.came]]; }))] })]
      };
    }
  });
});
