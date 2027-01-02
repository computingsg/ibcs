/* The fresh questions of unit B1.1.1, Writing a problem specification. Only the page of this unit loads this script: see "Fresh
   questions" in site/README.md. This unit prints no code. Each answer comes from the few lines of JavaScript beside its kind, and
   tools/fresh_answers.py works it out again with code/trolley_model.py, the model that the unit's pages were made from. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, seq = K.seq, nf = K.nf, many = K.many, sum = K.sum, range = K.range,
    sorted = K.sorted, sameList = K.sameList, P = K.P, TABLE = K.TABLE, ESTATE111 = K.ESTATE111, two111 = K.two111, most111 = K.most111,
    and111 = K.and111;
  K.listings('B1.1.1', {}, {});

  var WEEK111 = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  function money111(cents) { return '$' + nf(Math.floor(cents / 100)) + '.' + two111(cents % 100); }   // $1,020.50
  function count111(a, test) { return a.filter(test).length; }

  // ----- question 1: two weeks of counts with one average
  function week111(r, shape, k) { // seven counts at 07:00 that add up to 7k
    var a = [k, k, k, k, k, k, k], days = r.shuffle(range(0, 7)), total = 7 * k, rest, high;
    if (shape === 'steady') {                      // every morning is near the average
      a[days[0]] += 1; a[days[1]] -= 1;
      if (r.bool()) { a[days[2]] += 1; a[days[3]] -= 1; }
      return a;
    }
    a = [0, 0, 0, 0, 0, 0, 0];
    if (shape === 'peak') {                        // one morning has nearly all of them
      rest = r.int(1, k + 1);
      if (rest >= 2 && (k === 1 || r.bool())) { a[days[1]] = 1; a[days[2]] = rest - 1; } else a[days[1]] = rest;   // with an average of 1, a second morning of 2 would be a second busy morning
      a[days[0]] = total - rest;
      return a;
    }
    high = Math.ceil(total / 2) + r.int(0, 1);     // two mornings share most of them
    rest = r.int(0, k);
    a[days[0]] = high; a[days[1]] = total - high - rest; a[days[2]] = rest;
    return a;
  }
  function usual111(a) { // the count that comes most often, when one count does
    var best = [], times = 0;
    a.forEach(function (c) {
      var n = count111(a, function (x) { return x === c; });
      if (n > times) { best = [c]; times = n; } else if (n === times && best.indexOf(c) < 0) best.push(c);
    });
    return best.length === 1 ? best[0] : null;
  }
  function weekBlanks111(name, a) { // the four columns of one block
    var total = sum(a), average = total / 7, most = most111(a), none = count111(a, function (c) { return c === 0; });
    var ones = count111(a, function (c) { return c === 1; }), usual = usual111(a), at = 'For ' + name + ', ';
    return [
      num(name + ': total', total, [[most, at + 'that is the count of one morning. Add all seven counts.'], [7, at + 'that is the number of mornings. Add the seven counts.']]),
      num(name + ': average', average, [[total, at + 'that is the total. An average shares it out over the mornings.'],
        [most, at + 'that is one morning alone. Share the total of the week out over the 7 mornings.'],
        [usual, at + usual + ' is the count that comes most often. An average shares the total out over all the mornings.']]),
      num(name + ': most on one morning', most, [[total, at + 'that is the whole week. Which single morning had the most?'], [average, at + 'that is the average. The column asks for the largest count of one morning.']]),
      num(name + ': mornings with none', none, [[7 - none, at + 'that is the number of mornings with trolleys. The column asks for the mornings with none.'],
        [ones ? none + ones : null, at + 'read the row again, morning by morning. Is every small count a 0?']])
    ];
  }
  kind('B1.1.1', {
    id: 'spread', q: 1, land: 1, form: 'Compare', tag: 'the spread', keeps: 'the average, and the grumble', of: 60,
    make: function (r) {
      var shapes, k, rows, tops, top, ok;
      do {
        shapes = r.shuffle(r.pick([['steady', 'peak'], ['steady', 'two'], ['peak', 'two'], ['steady', 'peak']]));
        k = r.pick([1, 2, 2, 3, 3]);
        rows = shapes.map(function (shape) { return week111(r, shape, k); });
        tops = rows.map(most111);
        top = tops[0] > tops[1] ? 0 : 1;
        ok = tops[0] !== tops[1] && count111(rows[top], function (c) { return c === tops[top]; }) === 1 && shapes.every(function (shape, i) {
          var down = sorted(rows[i]).reverse();   // a week with two busy mornings: the second one must stand out too
          return shape !== 'two' || (down[1] < down[0] && down[1] > down[2] && down[1] >= 2);
        });
      } while (!ok);
      var names = sorted(r.sample([0, 1, 2, 3, 5, 6, 7], 2)).map(function (i) { return 'Blk ' + ESTATE111[i]; });   // not Blk 15: the card is about that block
      var other = 1 - top, day = rows[top].indexOf(tops[top]), otherDay = rows[other].indexOf(tops[other]), says = r.int(0, 1);
      var none = count111(rows[says], function (c) { return c === 0; }), ones = count111(rows[says], function (c) { return c === 1; });
      var hides = { steady: none ? 'a few trolleys stand there on most mornings' : 'a few trolleys stand there morning after morning', peak: 'the trouble comes on one morning of the week', two: 'the trouble comes on two mornings of the week' };
      return {
        spec: { blocks: names.map(function (n) { return n.slice(4); }), rows: rows, says: names[says].slice(4) },
        stem: [
          P('Two other blocks have the same grumble in their chats: “Trolleys everywhere!” A resident of each block counts at 07:00 for one week. The van clears every trolley at 08:00, so each count is what one day left behind.'),
          TABLE(['the morning', names[0], names[1]], WEEK111.map(function (d, i) { return [d, String(rows[0][i]), String(rows[1][i])]; }))
        ],
        parts: [
          part('For each block: the total, the average, the most on one morning, and the number of mornings with none', [weekBlanks111(names[0], rows[0]), weekBlanks111(names[1], rows[1])],
            { rule: 'One mark for each block.', why: 'The two blocks have the same total and the same average. Only the last two numbers tell them apart.' }),
          part('The shop can send one early van a week, to one block on one morning: where it clears the most trolleys', [[
            pick('the block', names, names[top], [[names[other], 'The largest count at ' + names[other] + ' is ' + tops[other] + '. Is there a larger count in the table?']]),
            pick('the morning', WEEK111, WEEK111[day], WEEK111.map(function (d, i) {
              return [d, i === otherDay ? 'That is the morning with the most trolleys at ' + names[other] + '. One count at the other block is larger.'
                : Math.max(rows[0][i], rows[1][i]) === 0 ? 'On ' + d + ' morning no trolley stood at either block. Look for the largest count in the table.'
                  : 'On ' + d + ' morning neither block had more than ' + many(Math.max(rows[0][i], rows[1][i]), 'trolley', 'trolleys') + '. One count in the table is larger.'];
            }))
          ]], { why: 'On ' + WEEK111[day] + ' morning ' + tops[top] + ' of the ' + 7 * k + ' trolleys of the week stand at ' + names[top] + '. No other count in the table is as large.' }),
          part('The two numbers that the problem statement for ' + names[says] + ' needs', [[
            num('mornings out of 7 with no trolley at the void deck', none, [[7 - none, 'That is the number of mornings with trolleys. The statement counts the mornings with none.'],
              [ones ? none + ones : null, 'Read the row of ' + names[says] + ' again, morning by morning. Is every small count a 0?']]),
            num('trolleys on the busiest morning', tops[says], [[7 * k, 'That is the total of the week. The statement asks for one morning alone.'], [k, 'That is the average. The statement asks for the busiest morning.']])
          ]], { why: 'The statement now says what the average hides: at ' + names[says] + ' ' + hides[shapes[says]] + '.' })
        ]
      };
    }
  });

  // ----- question 2: lines of a card, and the piece that each has lost
  var PARTS111 = ['Goal', 'Constraint', 'Output', 'Criterion'];
  var PART_A111 = { Goal: 'a goal', Constraint: 'a constraint', Output: 'an output', Criterion: 'a criterion' };
  var LOST111 = ['a number', 'a unit', 'a date', 'a reader', 'nothing'];
  // whole: the line as the committee wrote it. bite: the line without one piece, and the vague word that stands in its place.
  // has: the pieces of the whole line, for the hints. no: why the line never needed a piece. The lines stand in the order of the card
  var LINES111 = [
    { part: 'Goal', whole: 'From 1 March 2027, at least 9 of every 10 trolleys are back at the shop by 09:00.',
      bite: { number: ['From 1 March 2027, most trolleys are back at the shop by 09:00.', 'most'], date: ['Before long, at least 9 of every 10 trolleys are back at the shop by 09:00.', 'before long'] },
      has: { number: '9 of every 10', unit: 'trolleys', date: 'from 1 March 2027' } },
    { part: 'Goal', whole: 'By 1 June 2027, at most 3 trolleys stand at Blk 16 at 07:00.',
      bite: { number: ['By 1 June 2027, few trolleys stand at Blk 16 at 07:00.', 'few'], unit: ['By 1 June 2027, at most 3 stand at Blk 16 at 07:00.'], date: ['One day, at most 3 trolleys stand at Blk 16 at 07:00.', 'one day'] },
      has: { number: '3', unit: 'trolleys', date: 'by 1 June 2027' } },
    { part: 'Goal', whole: 'By 1 March 2027, the van\'s round of the estate takes at most 40 minutes.',
      bite: { number: ['By 1 March 2027, the van\'s round of the estate takes only a few minutes.', 'a few'], unit: ['By 1 March 2027, the van\'s round of the estate takes at most 40.'], date: ['Before long, the van\'s round of the estate takes at most 40 minutes.', 'before long'] },
      has: { number: '40', unit: 'minutes', date: 'by 1 March 2027' } },
    { part: 'Constraint', whole: 'The trial at Blk 15 must end by 31 January 2027.',
      bite: { date: ['The trial at Blk 15 must end soon.', 'soon'] },
      has: { date: 'by 31 January 2027' }, no: { number: 'no count is missing. The rule is about a day.', unit: 'it has no number, so no unit is missing.' } },
    { part: 'Constraint', whole: 'After the first year, the shop pays at most $600 a year.',
      bite: { number: ['After the first year, the shop pays only a few dollars a year.', 'a few'], unit: ['After the first year, the shop pays at most 600 a year.'] },
      has: { number: '600', unit: 'dollars', date: 'after the first year' } },
    { part: 'Constraint', whole: 'A report takes at most 4 taps on a phone.',
      bite: { number: ['A report takes only a few taps on a phone.', 'a few'], unit: ['A report takes at most 4 on a phone.'] },
      has: { number: '4', unit: 'taps' }, no: { date: 'the rule holds for every report, on every day. No date is missing.' } },
    { part: 'Output', whole: 'For the cleaners, every evening: a list of the blocks with more than 5 trolleys.',
      bite: { reader: ['Every evening: a list of the blocks with more than 5 trolleys.'], number: ['For the cleaners, every evening: a list of the blocks with many trolleys.', 'many'], unit: ['For the cleaners, every evening: a list of the blocks with more than 5.'] },
      has: { number: '5', unit: 'trolleys', date: 'every evening', reader: 'the cleaners' } },
    { part: 'Output', whole: 'For the committee, on the first day of each month: the number of reports from each block.',
      bite: { reader: ['On the first day of each month: the number of reports from each block.'], date: ['For the committee, from time to time: the number of reports from each block.', 'from time to time'] },
      has: { date: 'on the first day of each month', reader: 'the committee' },
      no: { number: 'it sets no target, so no number is missing. It promises counts to read.', unit: 'it names what is counted: reports. No unit is missing.' } },
    { part: 'Output', whole: 'For the driver, at 06:00: a map of the estate with the count at each block.',
      bite: { reader: ['At 06:00: a map of the estate with the count at each block.'] },
      has: { date: 'at 06:00', reader: 'the driver' }, no: { number: 'it promises a map and sets no target. No number is missing.', unit: 'it has no number, so no unit is missing.' } },
    { part: 'Criterion', whole: 'A new user sends a report in under 20 seconds.',
      bite: { number: ['A new user sends a report in a few seconds.', 'a few'], unit: ['A new user sends a report in under 20.'] },
      has: { number: '20', unit: 'seconds' }, no: { date: 'it can be checked on any day: time a new user. No date is missing.' } },
    { part: 'Criterion', whole: 'The list is right, give or take 1 trolley a block.',
      bite: { number: ['The list is right, give or take a few trolleys a block.', 'a few'], unit: ['The list is right, give or take 1 a block.'] },
      has: { number: '1', unit: 'trolleys' }, no: { date: 'it must hold every morning, so no date is missing.' } },
    { part: 'Criterion', whole: 'In March 2027, at least 8 of 10 residents who are asked say that the ramp is clear.',
      bite: { number: ['In March 2027, most residents who are asked say that the ramp is clear.', 'most'], date: ['Some day, at least 8 of 10 residents who are asked say that the ramp is clear.', 'some day'] },
      has: { number: '8 of 10', unit: 'residents', date: 'in March 2027' } }
  ];
  kind('B1.1.1', {
    id: 'lost', q: 2, p: 'a', land: 1, form: 'Sabo', tag: 'the bug', keeps: 'the trolley problem', bug: true, of: 60,
    make: function (r) {
      var all = range(0, LINES111.length), at, truths;
      do {   // one line of each part of the card and a fifth line, with one or two of them whole
        at = PARTS111.map(function (p) { return r.pick(all.filter(function (i) { return LINES111[i].part === p; })); });
        at.push(r.pick(all.filter(function (i) { return at.indexOf(i) < 0; })));
        at = sorted(at);
        var whole = r.sample(range(0, 5), r.bool(0.6) ? 1 : 2);
        truths = at.map(function (i, n) { return whole.indexOf(n) >= 0 ? 'nothing' : 'a ' + r.pick(Object.keys(LINES111[i].bite)); });
      } while (truths.filter(function (t, i) { return t !== 'nothing' && truths.indexOf(t) === i; }).length < 2);
      var shown = at.map(function (i, n) { return truths[n] === 'nothing' ? LINES111[i].whole : LINES111[i].bite[truths[n].slice(2)][0]; });
      var fields = at.map(function (i, n) {
        var line = LINES111[i], truth = truths[n], here = 'Line ' + (n + 1), vague = truth === 'nothing' ? '' : line.bite[truth.slice(2)][1];
        var twins = count111(at, function (j) { return LINES111[j].part === line.part; }) > 1;
        var tail = truth === 'a number' ? ' Which word in it could nobody count?' : truth === 'a date' ? ' What would you ask the committee about “' + vague + '”?' : '';
        var wrong = ['number', 'unit', 'date', 'reader'].map(function (w) {
          var say;
          if (w === 'reader') say = line.part === 'Output' ? here + ' names its reader: ' + line.has.reader + '.' : here + ' is ' + PART_A111[line.part] + '. Only a line about an output names its reader.';
          else if (line.has[w]) say = here + (w === 'date' ? ' says when: ' : ' has its ' + w + ': ') + line.has[w] + '.';
          else say = here + ': ' + line.no[w];
          if (truth === 'a unit' && w === 'number') say += ' What is it ' + line.has.number + ' of?';
          return ['a ' + w, say + tail];
        });
        wrong.push(['nothing', truth === 'a number' ? here + ': two people could count and still disagree about “' + vague + '”.'
          : truth === 'a unit' ? here + ': ' + line.has.number + ' of what? The line does not say.'
            : truth === 'a date' ? here + ': next week and next year can both be called “' + vague + '”.'
              : here + ' says when and what. What else does a line about an output say?']);
        return pick('line ' + (n + 1) + ', ' + (twins ? PART_A111[line.part] : 'the ' + line.part.toLowerCase()), LOST111, truth, wrong);
      });
      return {
        spec: { lines: at.map(function (i, n) { return [LINES111[i].part, shown[n]]; }) },
        stem: [
          P('The residents\' committee adds five lines to the card. The gecko has bitten a piece off some of them: a number, a unit, a date or a reader. The same piece may be gone from more than one line, and a line may be whole.'),
          TABLE(['line', 'part', 'the line'], at.map(function (i, n) { return [String(n + 1), LINES111[i].part, shown[n]]; }))
        ],
        parts: [part('What each of the five lines has lost', [fields.slice(0, 3), fields.slice(3)], {
          rule: 'One mark for lines 1 to 3, and one for lines 4 and 5.',
          show: [TABLE(['line', 'before the gecko came'], at.map(function (i, n) { return [String(n + 1), LINES111[i].whole]; }))],
          why: 'A number that nobody could count, a number without its unit and a day that never comes cannot be checked. An output without a reader is written for nobody.'
        })]
      };
    }
  });

  // ----- question 3: reports at the gate of the program
  var INPUTS111 = ['block', 'count', 'date', 'time'];
  // [the value, why the program refuses it, the kind of fault: outside what the card allows, not the card's form, or a thing that does not exist]
  var BAD111 = {
    block: ['19', '10', '20', '9', '21', '7', '81', '51'].map(function (b) { return [b, 'the estate has no block `' + b + '`', 'range']; }),
    count: [['0', 'the count `0` is below 1', 'range'], ['41', 'the count `41` is above 40', 'range'], ['45', 'the count `45` is above 40', 'range'], ['50', 'the count `50` is above 40', 'range'],
      ['100', 'the count `100` is above 40', 'range'], ['-3', 'the count `-3` is below 1', 'range'], ['2.5', '`2.5` is not a whole number', 'form'], ['1.5', '`1.5` is not a whole number', 'form'],
      ['six', '`six` is a word, and the card asks for a whole number', 'form'], ['ten', '`ten` is a word, and the card asks for a whole number', 'form']],
    date: [['2026-11-31', 'November has 30 days, so `2026-11-31` is no date', 'exist'], ['2026-04-31', 'April has 30 days, so `2026-04-31` is no date', 'exist'], ['2026-06-31', 'June has 30 days, so `2026-06-31` is no date', 'exist'],
      ['2026-09-31', 'September has 30 days, so `2026-09-31` is no date', 'exist'], ['2026-02-30', 'February never has 30 days, so `2026-02-30` is no date', 'exist'],
      ['2027-02-29', '2027 is not a leap year, so `2027-02-29` is no date', 'exist'], ['2026-13-01', 'a year has 12 months, so `2026-13-01` is no date', 'exist'],
      ['02-11-2026', '`02-11-2026` is not in the form `YYYY-MM-DD`', 'form'], ['14-12-2026', '`14-12-2026` is not in the form `YYYY-MM-DD`', 'form'], ['2026/11/02', '`2026/11/02` is not in the form `YYYY-MM-DD`', 'form'],
      ['2026-11-2', '`2026-11-2` is not in the form `YYYY-MM-DD`: the day needs two digits', 'form']],
    time: [['7.05pm', '`7.05pm` is not in the form `HH:MM`', 'form'], ['6.55am', '`6.55am` is not in the form `HH:MM`', 'form'], ['19.05', '`19.05` is not in the form `HH:MM`', 'form'], ['0705', '`0705` is not in the form `HH:MM`', 'form'],
      ['7:05', '`7:05` is not in the form `HH:MM`: the hour needs two digits', 'form'], ['25:10', 'a day has the hours 00 to 23, so `25:10` is no time', 'exist'], ['24:30', 'a day has the hours 00 to 23, so `24:30` is no time', 'exist'],
      ['07:60', 'an hour has the minutes 00 to 59, so `07:60` is no time', 'exist'], ['23:61', 'an hour has the minutes 00 to 59, so `23:61` is no time', 'exist']]
  };
  // values at the edge of what the card allows: [the input, the value, why the card takes it]
  var EDGE111 = [['count', '40', '40 is the top of the range, and the range takes it in.'], ['count', '1', '1 is the bottom of the range, and the range takes it in.'],
    ['date', '2028-02-29', '2028 is a leap year, so `2028-02-29` is a real day. The card sets no latest day.'], ['date', '2026-12-31', 'December has 31 days, so `2026-12-31` is a real day.'],
    ['time', '00:00', '`00:00` is midnight on the 24-hour clock, in the form `HH:MM`.'], ['time', '23:59', '`23:59` is the last minute of the day, in the form `HH:MM`.'],
    ['time', '03:10', 'The card sets a form for the time, not an hour of the day. `03:10` is in that form.']];
  var MISSED111 = { form: 'a person can read all four inputs. The program compares each one with the form that the card sets.',
    range: 'every input has the right form. One value is outside what the card allows.', exist: 'every input is in the right form. A form can still hold something that does not exist.' };
  function good111(r, input) { // a value that obeys the card, far from every edge
    if (input === 'block') return r.pick(ESTATE111);
    if (input === 'count') return String(r.int(2, 39));
    if (input === 'date') return r.pick(['2026-11-', '2026-12-', '2027-01-']) + two111(r.int(1, 30));
    return two111(r.int(5, 22)) + ':' + two111(r.int(0, 59));
  }
  function fine111(input, v) { // why a good value is good
    return input === 'block' ? '`' + v + '` is one of the eight blocks of the card.' : input === 'count' ? '`' + v + '` is a whole number from 1 to 40.'
      : input === 'date' ? '`' + v + '` is a real day, in the form `YYYY-MM-DD`.' : '`' + v + '` is a time on the 24-hour clock, in the form `HH:MM`.';
  }
  kind('B1.1.1', {
    id: 'gate', q: 3, p: 'a', land: 1, form: 'Can or not?', tag: 'the test', keeps: 'the input lines of the card', of: 60,
    make: function (r) {
      var bad = r.pick([3, 4, 4]), order = r.shuffle(INPUTS111), broken, pool = {}, edges = r.shuffle(EDGE111), plans, i;
      if (bad === 4) broken = r.bool() ? order : order.slice(0, 3).concat([order[r.int(0, 2)]]);   // an input may break two reports
      else broken = r.bool(0.6) ? order.slice(0, 3) : [order[0], order[1], order[r.int(0, 1)]];
      INPUTS111.forEach(function (k) { pool[k] = r.shuffle(BAD111[k]); });
      plans = broken.map(function (k) { return { bad: k }; });
      for (i = 0; i < 6 - bad; i++) plans.push({ edge: i === 0 || r.bool(0.4) });   // an accepted report may hold a value at the edge of its range
      plans = r.shuffle(plans);
      var reports = plans.map(function (plan, n) {
        var vals = {}, edgeSay = {}, fault = null, edge, here = 'Report ' + (n + 1) + ': ';
        INPUTS111.forEach(function (k) { vals[k] = good111(r, k); });
        if (plan.bad) { fault = pool[plan.bad].pop(); vals[plan.bad] = fault[0]; }
        if (plan.edge || (plan.bad && r.bool(0.25))) {
          edge = edges.filter(function (e) { return e[0] !== plan.bad; })[0];
          edges.splice(edges.indexOf(edge), 1);
          vals[edge[0]] = edge[1]; edgeSay[edge[0]] = edge[2];
        }
        var wrong = INPUTS111.map(function (k) { return ['refused: ' + k, here + (edgeSay[k] || fine111(k, vals[k]))]; });
        if (fault) wrong.push(['accepted', here + MISSED111[fault[2]]]);
        var row = INPUTS111.map(function (k) { return vals[k]; });
        return { row: row, shows: fault ? 'refused: ' + fault[1] : 'accepted',
          f: pick('report ' + (n + 1) + ': `' + row.join('` `') + '`', ['accepted', 'refused: block', 'refused: count', 'refused: date', 'refused: time'], fault ? 'refused: ' + plan.bad : 'accepted', wrong) };
      });
      var fields = reports.map(function (x) { return x.f; });
      return {
        spec: { reports: reports.map(function (x) { return x.row; }) },
        stem: [
          P('Part 4 of the card: a report has four inputs. `block`: one of ' + ESTATE111.join(', ') + '. `count`: a whole number from 1 to 40. `date`: a real day, `YYYY-MM-DD`. `time`: `HH:MM`, on the 24-hour clock.'),
          P('Six reports reach the program. It accepts a report only when all four inputs obey the card. Choose for each report: accepted, or the one input that breaks the card.')
        ],
        parts: [part('Accepted or refused, and the input that breaks the card', [fields.slice(0, 3), fields.slice(3)], {
          rule: 'One mark for reports 1 to 3, and one for reports 4 to 6.',
          show: [TABLE(['report', 'the program'], reports.map(function (x, n) { return [String(n + 1), x.shows]; }))],
          why: 'One input that breaks the card is enough to refuse a report, even when a person can read it. A value at the edge of its range obeys the card.'
        })]
      };
    }
  });

  // ----- question 4: six ideas and three rules
  // [letter, the idea, an extra step for customers, keeps personal data, the lowest and the highest first-year cost, the step between two costs]
  var IDEAS111 = [
    ['A', 'Residents report trolleys in the estate\'s app.', false, false, 200, 900, 20],
    ['B', 'A tracker tag on each of the shop\'s 60 trolleys.', false, false, 2400, 3000, 100],
    ['C', 'A camera films each void deck and counts trolleys.', false, true, 3000, 4500, 100],
    ['D', 'Customers register before they take a trolley.', true, true, 300, 900, 20],
    ['E', 'Volunteers photograph whoever leaves a trolley.', false, true, 0, 0, 20],
    ['F', 'Cleaners send a count from each block at 06:00.', false, false, 200, 900, 20]
  ];
  var COLUMN111 = { money: 'first-year cost', step: 'extra step for customers?', data: 'keeps personal data?' };
  kind('B1.1.1', {
    id: 'rules', q: 4, land: 2, form: 'Predict', tag: 'the rules', keeps: 'six ideas on the table', of: 60,
    make: function (r) {
      var six = range(0, 6), costs, order, limit, changed, low, high, ok;
      var obeys = function (i, rule, lim) { return rule === 'money' ? costs[i] <= lim : rule === 'step' ? !IDEAS111[i][2] : !IDEAS111[i][3]; };
      var left = function (rules, lim) { return six.filter(function (i) { return rules.every(function (rule) { return obeys(i, rule, lim); }); }); };
      do {
        costs = IDEAS111.map(function (idea) { return idea[4] + idea[6] * r.int(0, (idea[5] - idea[4]) / idea[6]); });
        order = r.shuffle(['money', 'step', 'data']);
        limit = r.bool(0.35) ? costs[r.pick([0, 1, 3, 5])] : r.pick([300, 450, 550, 700, 1000, 2000, 2500, 2800, 3500, 5000]);   // at times the limit is the cost of an idea: "at most" takes it in
        low = Math.min(costs[0], costs[5]); high = Math.max(costs[0], costs[5]);   // A, B and F obey the two rules that are not about money
        changed = r.pick([low - 50, low, 10 * Math.round((low + high) / 20), high, 1500, costs[1], costs[1] + 500]);
        ok = left(order, limit).length >= 1 && changed !== limit && !(limit === 2000 && order[0] === 'money' && order[1] === 'step');   // the last one is the printed question
      } while (!ok);
      var text = { money: 'the shop pays at most $' + nf(limit) + ' in the first year', step: 'a customer who returns a trolley has nothing extra to do', data: 'no personal data is kept' };
      var short = { money: 'at most $' + nf(limit), step: 'no extra step', data: 'no personal data' };
      var stage = [1, 2, 3].map(function (n) { return left(order.slice(0, n), limit); }), n1 = stage[0].length, n2 = stage[1].length, n3 = stage[2].length;
      var out2 = six.length - left([order[1]], limit).length, out3 = six.length - left([order[2]], limit).length;   // what rules 2 and 3 cross out when each stands alone
      var letters = function (list) { return list.map(function (i) { return IDEAS111[i][0]; }); };
      var exact = function (list, lim) { return count111(list, function (i) { return costs[i] === lim; }); };   // ideas that cost exactly the limit
      var takesIn = function (lim) { return '“At most $' + nf(lim) + '” takes in $' + nf(lim) + ' itself. An idea that costs exactly $' + nf(lim) + ' obeys the rule.'; };
      var money = order.indexOf('money');   // the stage at which the money rule comes in
      var again = 'An idea that is crossed out already cannot be crossed out again. Count the ideas that are still left.';
      var after = [
        num('after rule 1', n1, [[money === 0 && exact(stage[0], limit) ? n1 - exact(stage[0], limit) : null, takesIn(limit)],
          [6 - n1, 'That is the number of ideas that rule 1 crosses out. The blank asks how many are left.']]),
        num('after rules 1 and 2', n2, [[money === 1 && exact(stage[1], limit) ? n2 - exact(stage[1], limit) : null, takesIn(limit)],
          [6 - out2, 'Rule 1 still holds. The ideas that it crossed out stay crossed out when rule 2 comes.'],
          [n1, 'Look down the column “' + COLUMN111[order[1]] + '”. Does rule 2 cross out an idea that is still left?'], [n1 - out2 >= 0 ? n1 - out2 : null, again]]),
        num('after all three', n3, [[money === 2 && exact(stage[2], limit) ? n3 - exact(stage[2], limit) : null, takesIn(limit)],
          [n2, 'Look at the column “' + COLUMN111[order[2]] + '” for each idea that is still left.'], [6 - n3, 'That is the number of ideas crossed out. The blank asks how many are left.'],
          [n2 - out3 >= 0 ? n2 - out3 : null, again]])
      ];
      var keep = seq('the letters of the ideas that are left', letters(stage[2]), [[letters(stage[1]), 'Rule 3 has not been used yet.'],
        [letters(six.filter(function (i) { return stage[2].indexOf(i) < 0; })), 'Those are the ideas that are crossed out. The blank asks for the ideas that are left.']]);
      keep.set = true;
      var then = left(order, changed), paid = count111(six, function (i) { return costs[i] <= changed; });
      return {
        spec: { costs: costs, order: order, limit: limit, changed: changed, table: IDEAS111.map(function (idea, i) { return [idea[0], idea[1], '$' + nf(costs[i]), idea[2] ? 'yes' : 'no', idea[3] ? 'yes' : 'no']; }) },
        stem: [
          P('New quotes have come in for the six ideas, and the residents\' committee has written the three rules again. Every idea must obey all three. **Rule 1:** ' + text[order[0]] + '. **Rule 2:** ' + text[order[1]] + '. **Rule 3:** ' + text[order[2]] + '.'),
          TABLE(['idea', 'what it is', 'first-year cost', 'extra step for customers?', 'keeps personal data?'], IDEAS111.map(function (idea, i) { return [idea[0], idea[1], '$' + nf(costs[i]), idea[2] ? 'yes' : 'no', idea[3] ? 'yes' : 'no']; }), null, true)
        ],
        parts: [
          part('The number of ideas left, rule by rule', [[after[0]], [after[1], after[2]]], {
            rule: 'One mark for the number after rule 1, and one for the other two.',
            show: [TABLE(['rule', 'ideas left'], [1, 2, 3].map(function (n) { return [n + ': ' + short[order[n - 1]], letters(stage[n - 1]).join(', ')]; }))]
          }),
          part('The ideas that obey all three rules', [[keep]], { why: 'A rule fences the ideas in. It does not say which of the ideas that are left is the best.' }),
          part('With the limit of rule ' + (money + 1) + ' ' + (changed < limit ? 'cut' : 'raised') + ' to $' + nf(changed), [[
            num('ideas left', then.length, [[exact(then, changed) ? then.length - exact(then, changed) : null, takesIn(changed)],
              [n3, 'That was the answer with the limit at $' + nf(limit) + '. Check each cost against $' + nf(changed) + '.'],
              [paid, 'That many ideas cost at most $' + nf(changed) + '. Check them against the other two rules as well.']])
          ]], { why: then.length ? 'With the limit at $' + nf(changed) + ', ' + (then.length === 1 ? 'idea ' : 'ideas ') + and111(letters(then)) + (then.length === 1 ? ' is' : ' are') + ' left.'
            : 'Rules that leave no idea are a finding too: as it stands, the specification cannot be met.' })
        ]
      };
    }
  });

  // ----- question 5: one line of a card, read in three ways
  // how many reports of each sort: [yesterday before 06:00, yesterday from 06:00 on, today, two days ago]. The printed question is [0, 3, 2, 0]
  var SORTS111 = [[1, 2, 2, 0], [1, 1, 3, 0], [1, 3, 1, 0], [2, 1, 2, 0], [2, 2, 1, 0], [0, 2, 2, 1], [0, 1, 3, 1], [0, 3, 1, 1], [1, 1, 2, 1], [1, 2, 1, 1], [2, 1, 1, 1],
    [1, 2, 2, 1], [2, 2, 2, 0], [1, 3, 2, 0], [1, 2, 3, 0], [2, 2, 1, 1], [2, 1, 2, 1]];
  kind('B1.1.1', {
    id: 'lastday', q: 5, p: 'a', land: 2, form: 'Why like that?', tag: 'the reader', keeps: 'five reports and one morning', of: 60,
    make: function (r) {
      var sorts = r.pick(SORTS111), today = r.int(0, 6);   // 0: Monday 9 November 2026
      var dayName = function (back) { return WEEK111[(today - back + 7) % 7]; }, W = dayName(0), Y = dayName(1);
      var minutes = function (lo, hi, n) { return sorted(r.sample(range(lo / 5, hi / 5 + 1), n)).map(function (m) { return m * 5; }); };   // n times of day, in minutes, each on a multiple of 5
      var near = r.bool(0.6);   // reports close to 06:00 yesterday, on both sides of it
      var times = [
        near && sorts[0] ? minutes(5, 300, sorts[0] - 1).concat([r.pick([340, 345, 350, 355])]) : minutes(5, 355, sorts[0]),
        near ? [r.pick([365, 370, 375, 380])].concat(minutes(420, 1435, sorts[1] - 1)) : minutes(365, 1435, sorts[1]),
        minutes(5, 355, sorts[2]),
        minutes(480, 1435, sorts[3])
      ];
      var back = [1, 1, 0, 2], reports = [];
      [3, 0, 1, 2].forEach(function (s) {   // in the order of time: two days ago, yesterday, today
        times[s].forEach(function (m) {
          var hhmm = two111(Math.floor(m / 60)) + ':' + two111(m % 60);
          reports.push({ sort: s, count: r.int(1, 4), when: '2026-11-' + two111(9 + today - back[s]) + 'T' + hhmm, shown: dayName(back[s]) + ' ' + hhmm });
        });
      });
      var of = function (kinds) { return reports.filter(function (x) { return kinds.indexOf(x.sort) >= 0; }); };
      var n = function (kinds) { return of(kinds).length; }, t = function (kinds) { return sum(of(kinds).map(function (x) { return x.count; })); };
      var all = [0, 1, 2, 3], p1 = 'For programmer 1, ', p2 = 'For programmer 2, ', p3 = 'For programmer 3, ';
      var add = 'that is the number of reports. Add the trolleys that they count.';
      var old = 'a report sent before 06:00 on ' + Y + ' is more than 24 hours old.', cut = 'midnight does not cut the 24 hours. The reports sent after midnight are inside them too.';
      var reach = 'the last 24 hours reach back to 06:00 on ' + Y + ', not only to midnight.';
      var began = 'today began at midnight. Some of those reports were sent before that.', notToday = 'today is ' + W + '. Those reports were sent on ' + Y + '.';
      var early = 'yesterday began at midnight, not at 06:00. Look at the first reports of ' + Y + '.', notYet = 'yesterday was ' + Y + '. Those reports were sent on ' + W + '.';
      var ended = 'yesterday ended at midnight. The reports sent after it are not on this list.', twoDays = 'yesterday was ' + Y + '. A report of ' + dayName(2) + ' is two days old.';
      return {
        spec: { now: '2026-11-' + two111(9 + today) + 'T06:00', today: W, reports: reports.map(function (x) { return [x.when, x.count, x.shown]; }) },
        stem: [
          P('An earlier card said: “The driver\'s list at 06:00 shows the reports of the last day.” Three programmers read “the last day” in three ways: programmer 1 as the last 24 hours, programmer 2 as today\'s date, and programmer 3 as yesterday\'s date.'),
          P('It is now 06:00 on ' + W + ', with ' + ['', '', '', '', '', 'five', 'six'][reports.length] + ' reports.'),
          TABLE(['sent on', 'trolleys'], reports.map(function (x) { return [x.shown, String(x.count)]; }))
        ],
        parts: [part('What each programmer\'s list shows', [[
          num('programmer 1, the last 24 hours: reports', n([1, 2]), [[n(all), p1 + 'the 24 hours before 06:00 on ' + W + ' began at 06:00 on ' + Y + '. Not every report is that new.'], [n([0, 1]), p1 + cut], [n([2]), p1 + reach], [n([0, 1, 2]), p1 + old]]),
          num('programmer 1: trolleys', t([1, 2]), [[n([1, 2]), p1 + add], [t(all), p1 + old], [t([0, 1]), p1 + cut], [t([2]), p1 + reach], [t([0, 1, 2]), p1 + old]])
        ], [
          num('programmer 2, today\'s date: reports', n([2]), [[n([1, 2]), p2 + began], [n([0, 1]), p2 + notToday], [n(all), p2 + began]]),
          num('programmer 2: trolleys', t([2]), [[n([2]), p2 + add], [t([1, 2]), p2 + began], [t([0, 1]), p2 + notToday], [t(all), p2 + began]]),
          num('programmer 3, yesterday\'s date: reports', n([0, 1]), [[n([1]), p3 + early], [n([2]), p3 + notYet], [n([1, 2]), p3 + ended], [n([0, 1, 3]), p3 + twoDays], [n(all), p3 + ended]]),
          num('programmer 3: trolleys', t([0, 1]), [[n([0, 1]), p3 + add], [t([1]), p3 + early], [t([2]), p3 + notYet], [t([1, 2]), p3 + ended], [t([0, 1, 3]), p3 + twoDays], [t(all), p3 + ended]])
        ]], {
          rule: 'One mark for programmer 1, and one for programmers 2 and 3.',
          why: 'Programmer 1 takes every report from 06:00 on ' + Y + ' to 06:00 on ' + W + '. Programmer 2 takes those sent since midnight. Programmer 3 takes all of ' + Y + ', from midnight to midnight. One line, three programs, three lists.'
        })]
      };
    }
  });

  // ----- question 6: from an output back to its inputs
  var NEEDS111 = ['none of the four', 'block', 'count', 'date', 'time', 'block and count', 'block and date', 'block and time', 'count and date', 'count and time', 'date and time',
    'block, count and date', 'block, count and time', 'block, date and time', 'count, date and time', 'all four'];
  function needs111(inputs) { // the words of a choice: the inputs in the order of the card
    var a = INPUTS111.filter(function (k) { return inputs.indexOf(k) >= 0; });
    return a.length === 0 ? NEEDS111[0] : a.length === 4 ? 'all four' : and111(a);
  }
  // say: what the shop wants. needs: the inputs that make it. lack: a nudge towards a needed input. spare: why another input is not needed.
  // none: why no input of the card can make it. printed: a row of the printed question
  var WANTS111 = {
    blocktotal: { say: 'the total number of trolleys reported at each block', needs: ['block', 'count'], printed: true,
      lack: { block: 'the count says how many. Which input says where?', count: 'the block says where. Which input says how many trolleys?' },
      spare: { date: 'the total is over every date, so the date is not needed.', time: 'the total is over the whole day, so the time is not needed.' } },
    weekday: { say: 'the trolleys reported on each day of the week', needs: ['count', 'date'], printed: true,
      lack: { count: 'the date gives the day of the week. Which input says how many trolleys?', date: 'the count says how many. Which input gives the day of the week?' },
      spare: { block: 'the output adds up all the blocks, so the block is not needed.', time: 'the day of the week comes from the date. The time of day is not needed.' } },
    busyhour: { say: 'the hour of the day with the most reports', needs: ['time'], printed: true,
      lack: { time: 'which input says in which hour a report was sent?' },
      spare: { block: 'the output counts the reports of all the blocks together.', count: 'the output counts reports, not trolleys. A report is one report, whatever its count.', date: 'the hour of the day comes from the time. The date is not needed.' } },
    perdate: { say: 'the number of reports sent on each date', needs: ['date'],
      lack: { date: 'which input says on which date a report was sent?' },
      spare: { block: 'the output counts the reports of all the blocks together.', count: 'the output counts reports, not trolleys. A report is one report, whatever its count.', time: 'the output is for the whole date, whatever the time.' } },
    busyblock: { say: 'the block with the most reports', needs: ['block'],
      lack: { block: 'which input says where a report came from?' },
      spare: { count: 'the output counts reports, not trolleys. A report is one report, whatever its count.', date: 'the output is over every date, so the date is not needed.', time: 'the output is over the whole day, so the time is not needed.' } },
    largest: { say: 'the largest count in a single report', needs: ['count'],
      lack: { count: 'which input holds the number of trolleys of a report?' },
      spare: { block: 'the output looks at every report, wherever it came from.', date: 'the output looks at every report, whenever it was sent.', time: 'the output looks at every report, whenever it was sent.' } },
    early: { say: 'the total number of trolleys reported at each block before 07:00', needs: ['block', 'count', 'time'],
      lack: { block: 'which input says where the trolleys stand?', count: 'which input says how many trolleys?', time: 'which input says whether a report was sent before 07:00?' },
      spare: { date: 'the total is over every date, so the date is not needed.' } },
    late: { say: 'the number of reports sent after 22:00 on each date', needs: ['date', 'time'],
      lack: { date: 'which input says on which date a report was sent?', time: 'which input says whether a report was sent after 22:00?' },
      spare: { block: 'the output counts the reports of all the blocks together.', count: 'the output counts reports, not trolleys. A report is one report, whatever its count.' } },
    latest: { say: 'for each block, the date and the time of its latest report', needs: ['block', 'date', 'time'],
      lack: { block: 'which input says which block a report is about?', date: 'the latest report may be from another day. Which input says so?', time: 'two reports may come on one date. Which input says which is the later one?' },
      spare: { count: 'the output says when the latest report came, not how many trolleys it counted.' } },
    blockdate: { say: 'the total number of trolleys reported at each block on each date', needs: ['block', 'count', 'date'],
      lack: { block: 'which input says where the trolleys stand?', count: 'which input says how many trolleys?', date: 'which input says on which date a report was sent?' },
      spare: { time: 'the total is for the whole date, whatever the time.' } },
    hourly: { say: 'the number of trolleys reported in each hour of the day', needs: ['count', 'time'],
      lack: { count: 'the time gives the hour. Which input says how many trolleys?', time: 'the count says how many. Which input gives the hour of the day?' },
      spare: { block: 'the output adds up all the blocks, so the block is not needed.', date: 'the hour of the day comes from the time. The date is not needed.' } },
    full: { say: 'every report with a count above 20, shown in full', needs: ['block', 'count', 'date', 'time'],
      lack: { block: 'a report that is shown in full shows its block too.', count: 'which input says whether a report counts more than 20 trolleys?', date: 'a report that is shown in full shows its date too.', time: 'a report that is shown in full shows its time too.' },
      spare: {} },
    branch: { say: 'the branch of the shop that each trolley came from', needs: [], printed: true, none: '`block` is the block of flats where the trolley stands. No input says which branch it came from.' },
    sender: { say: 'the name of the person who sent each report', needs: [], none: 'a report has a block, a count, a date and a time. No input says who sent it, and the card keeps no personal data.' },
    owned: { say: 'the number of trolleys that the shop owns', needs: [], none: '`count` is the number of trolleys that somebody saw at one block. No input says how many the shop owns.' },
    reason: { say: 'the reason why each trolley was left at the block', needs: [], none: 'a report says where, how many and when. No input says why.' }
  };
  kind('B1.1.1', {
    id: 'needs', q: 6, p: 'a', land: 2, form: 'Gostan', tag: 'the direction', keeps: 'the four inputs of the card', of: 60,
    make: function (r) {
      var ids = Object.keys(WANTS111), can = ids.filter(function (id) { return WANTS111[id].needs.length; }), cannot = ids.filter(function (id) { return !WANTS111[id].needs.length; }), chosen, none;
      do {   // four outputs. At most two of them are rows of the printed question, and they do not all need the same inputs
        none = r.pick([0, 1, 1, 1, 2]);
        chosen = r.shuffle(r.sample(can, 4 - none).concat(r.sample(cannot, none)));
      } while (count111(chosen, function (id) { return WANTS111[id].printed; }) > 2 || chosen.map(function (id) { return needs111(WANTS111[id].needs); }).filter(function (x, i, a) { return a.indexOf(x) === i; }).length < 3);
      var fields = chosen.map(function (id, n) {
        var want = WANTS111[id], here = 'Row ' + (n + 1) + ': ', right = needs111(want.needs);
        var wrong = NEEDS111.map(function (option, o) {
          var inputs = o === 0 ? [] : o === 15 ? INPUTS111 : INPUTS111.filter(function (k) { return option.indexOf(k) >= 0; });
          if (!want.needs.length) return [option, here + want.none];
          if (!inputs.length) return [option, here + 'the card can make this output. Start with what it counts or shows.'];
          var lack = want.needs.filter(function (k) { return inputs.indexOf(k) < 0; }), spare = inputs.filter(function (k) { return want.needs.indexOf(k) < 0; });
          if (lack.length > 1 && lack.length === want.needs.length) return [option, here + 'work backwards from the output. What does it count, and what does it sort the counts by?'];   // nothing of the choice is needed
          return [option, here + (lack.length ? want.lack[lack[0]] : want.spare[spare[0]])];
        });
        return pick('row ' + (n + 1) + ': ' + want.say, NEEDS111, right, wrong);
      });
      return {
        spec: { wants: chosen.map(function (id) { return [id, WANTS111[id].say]; }) },
        stem: [
          P('The shop asks for four more outputs. A report has four inputs: `block`, `count`, `date` and `time`. Work backwards: which inputs of the card make each output?'),
          P('Choose for each row every input that the output needs, and no other. If no input of the card can make the output, choose “none of the four”.')
        ],
        parts: [part('The inputs that each output is made from', [fields.slice(0, 2), fields.slice(2)], {
          rule: 'One mark for rows 1 and 2, and one for rows 3 and 4.',
          show: [TABLE(['the shop wants', 'made from'], chosen.map(function (id) {
            var a = WANTS111[id].needs;
            return [WANTS111[id].say, a.length ? and111(a.map(function (k) { return '`' + k + '`'; })) : 'none of the four inputs'];
          }), null, true)],
          why: 'Work backwards from each output: what must the program be given to make it? An input that the output never looks at is not needed.' + (none ? ' For an output that no input can make, the card needs one more input.' : '')
        })]
      };
    }
  });

  // ----- question 7: one week of counts and five wordings of "it worked"
  var VERDICTS111 = ['met', 'not met', 'cannot tell'];
  var FEEL111 = [['Residents are happier with their void deck.', 'residents are happier'], ['The driver likes the new list.', 'the driver likes the list'], ['The shop is pleased with the trial.', 'the shop is pleased']];
  kind('B1.1.1', {
    id: 'done', q: 7, land: 2, form: 'Compare', tag: 'the wording', keeps: 'one week of counts', of: 60,
    make: function (r) {
      var A, counts, before, lines, ok, i, days, moves;
      var line = function (w, n, m) { // one wording: its words, its short form, whether the week meets it, and the hints for a wrong verdict
        var total = sum(counts), top = most111(counts), zero = count111(counts, function (c) { return c === 0; }), calm = count111(counts, function (c) { return c <= n; }), feel;
        if (w === 'atmost') return { w: w, n: n, text: 'The average at 07:00 is at most ' + n + '.', label: 'the average is at most ' + n, met: A <= n,
          how: 'Work out the average of the week and compare it with ' + n + '.', edge: A === n ? '“at most ' + n + '” takes in ' + n + ' itself.' : '' };
        if (w === 'under') return { w: w, n: n, text: 'The average at 07:00 is under ' + n + '.', label: 'the average is under ' + n, met: A < n,
          how: 'Work out the average of the week and compare it with ' + n + '.', edge: A === n ? '“under ' + n + '” leaves out ' + n + ' itself.' : '' };
        if (w === 'nomore') return { w: w, text: 'No morning has more than ' + many(n, 'trolley', 'trolleys') + ' at 07:00.', label: 'no morning has more than ' + n, met: top <= n,
          how: 'It is about every single morning, not about the average. Look for the largest count.', edge: top === n ? 'the largest count is ' + n + ', and “more than ' + n + '” leaves out ' + n + ' itself.' : '' };
        if (w === 'fewer') return { w: w, text: 'There are fewer trolleys than before.', label: 'fewer trolleys than before', met: A < before,
          how: 'Before the trial the average was ' + before + '. Compare it with this week.', edge: A === before ? 'the average is the same as before, and “fewer” leaves that out.' : '' };
        if (w === 'half') return { w: w, text: 'The average at 07:00 is less than half of the average before.', label: 'less than half of the average before', met: 2 * A < before,
          how: 'Half of the average before is ' + before / 2 + '. Compare the average of this week with it.', edge: 2 * A === before ? 'half of ' + before + ' is ' + A + ', and “less than half” leaves out the half itself.' : '' };
        if (w === 'none') return { w: w, text: 'At least ' + many(n, 'morning has', 'mornings have') + ' no trolley at 07:00.', label: 'at least ' + many(n, 'morning', 'mornings') + ' with no trolley', met: zero >= n,
          how: 'Count the mornings with no trolley and compare with ' + n + '.', edge: zero === n ? '“at least ' + n + '” takes in ' + n + ' itself.' : '' };
        if (w === 'total') return { w: w, text: 'The total of the week is under ' + n + ' trolleys.', label: 'the total is under ' + n, met: total < n,
          how: 'Add the seven counts and compare the total with ' + n + '.', edge: total === n ? '“under ' + n + '” leaves out ' + n + ' itself.' : '' };
        if (w === 'calm') return { w: w, text: 'At least ' + m + ' of the 7 mornings have ' + many(n, 'trolley', 'trolleys') + ' or fewer at 07:00.', label: 'at least ' + m + ' mornings with ' + n + ' or fewer', met: calm >= m,
          how: 'Count the mornings with ' + many(n, 'trolley', 'trolleys') + ' or fewer and compare with ' + m + '.', edge: calm === m ? '“at least ' + m + '” takes in ' + m + ' itself.' : '' };
        feel = FEEL111[n];
        return { w: w, text: feel[0], label: feel[1], met: null };
      };
      do {
        A = r.pick([1, 2, 2, 3, 3]);
        counts = [A, A, A, A, A, A, A];
        moves = r.int(2, 4);
        for (i = 0; i < moves; i++) { days = r.sample(range(0, 7), 2); if (counts[days[1]] > 0) { counts[days[0]] += 1; counts[days[1]] -= 1; } }
        before = r.bool(0.2) ? r.pick([A, 2 * A]) : r.int(A + 2, A + 5);   // at times no better than before, or exactly half
        var top = most111(counts), zero = count111(counts, function (c) { return c === 0; }), n, calm;
        lines = [];
        n = r.pick([A, A, A + 1]);                                         // the average lines stand at the edge more often than not
        if (r.bool()) lines.push(line('atmost', n), line('under', n)); else lines.push(line(r.pick(['atmost', 'under']), r.pick([A, A, A + 1, Math.max(A - 1, 1)])));
        lines.push(line('feel', r.int(0, 2)));
        r.shuffle(['nomore', 'fewer', 'fewer', 'half', 'none', 'total', 'calm']).filter(function (w, at, a) { return a.indexOf(w) === at; }).slice(0, 5 - lines.length).forEach(function (w) {
          if (w === 'nomore') lines.push(line(w, r.pick([top, top, top - 1, top + 1])));
          else if (w === 'none') lines.push(line(w, Math.max(1, r.pick([zero, zero + 1]))));
          else if (w === 'total') lines.push(line(w, r.pick([7 * A, 7 * A + 1, 7 * (A + 1)])));
          else if (w === 'calm') { n = r.pick([A, Math.max(A - 1, 1)]); calm = count111(counts, function (c) { return c <= n; }); lines.push(line(w, n, Math.min(7, Math.max(1, r.pick([calm, calm, calm + 1, calm - 1]))))); }
          else lines.push(line(w));
        });
        lines = r.shuffle(lines);
        ok = lines.some(function (l) { return l.met === true; }) && lines.some(function (l) { return l.met === false; })
          && !(sameList(counts, [1, 2, 1, 2, 2, 3, 3]) && before === 6);   // the last one is the printed week
      } while (!ok);
      var verdict = function (l) { return l.met === null ? 'cannot tell' : l.met ? 'met' : 'not met'; };
      var fields = lines.map(function (l, at) {
        var here = 'Line ' + (at + 1) + ': ', v = verdict(l);
        if (l.met === null) return pick('line ' + (at + 1) + ': ' + l.label, VERDICTS111, v, [['met', here + 'the counts say how many trolleys stood there. They do not say what anybody thinks.'],
          ['not met', here + 'nobody has been asked, so the counts cannot say that it is not met either.']]);
        return pick('line ' + (at + 1) + ': ' + l.label, VERDICTS111, v, [[l.met ? 'not met' : 'met', here + (l.edge || l.how.charAt(0).toLowerCase() + l.how.slice(1))], ['cannot tell', here + 'the counts can tell. ' + l.how]]);
      });
      var asks = lines.map(function (l, at) { return { l: l, at: at }; }).filter(function (x) { return x.l.w === 'atmost' || x.l.w === 'under'; });
      var largest = asks.map(function (x) {
        var n = x.l.n, under = x.l.w === 'under', right = under ? 7 * n - 1 : 7 * n, here = 'Line ' + (x.at + 1) + ': ';
        return num('line ' + (x.at + 1) + ', “' + (under ? 'under ' : 'at most ') + n + '”: the largest total', right, under
          ? [[7 * n, here + 'a week of ' + 7 * n + ' trolleys has an average of exactly ' + n + ', and “under ' + n + '” leaves out ' + n + ' itself.'],
            [7 * (n - 1), here + 'an average need not be a whole number. A week with a few trolleys more still has an average under ' + n + '.'], [n, here + 'that is the average. Seven mornings share the total.']]
          : [[7 * n - 1, here + '“at most ' + n + '” takes in ' + n + ' itself. A week with one trolley more still meets the line.'], [7 * n + 1, here + 'that week has an average above ' + n + '.'], [n, here + 'that is the average. Seven mornings share the total.']]);
      });
      return {
        spec: { counts: counts, before: before, lines: lines.map(function (l) { return l.text; }), ask: asks.map(function (x) { return x.at + 1; }) },
        stem: [
          P('An idea is tried for one week at another block. The counts at 07:00 are ' + counts.join(', ') + '. Before the trial the average was ' + before + '. Five people have each written what “it worked” means.'),
          TABLE(['line', '“It worked” means'], lines.map(function (l, at) { return [String(at + 1), l.text]; }))
        ],
        parts: [
          part('The average of the week, and a verdict for each of the five lines', [[
            num('the average of the week', A, [[7 * A, 'That is the total of the week. Share it out over the 7 mornings.'], [most111(counts), 'That is the largest count. An average shares the total out over the 7 mornings.']])
          ].concat(fields.slice(0, 2)), fields.slice(2)], {
            rule: 'One mark for the average and lines 1 and 2, and one for lines 3 to 5.',
            why: 'The same week passes one wording and fails the next. A criterion must say which number counts, and whether the edge is inside or outside.'
          }),
          part(asks.length > 1 ? 'Lines ' + asks.map(function (x) { return x.at + 1; }).join(' and ') + ', each by itself: the largest total of one week that still meets the line' : 'The largest total of one week that still meets line ' + (asks[0].at + 1), [largest],
            { why: 'Seven mornings share the total. A week of ' + 7 * asks[0].l.n + ' trolleys has an average of exactly ' + asks[0].l.n + ': “at most ' + asks[0].l.n + '” takes it in, and “under ' + asks[0].l.n + '” leaves it out.' })
        ]
      };
    }
  });

  // ----- question 8: the inputs of a lift
  var PLATES111 = [[8, 545], [10, 680], [15, 1020], [17, 1155], [20, 1360], [24, 1635]];   // persons and kilograms. Not 13 persons, 885 kg: that is the printed lift
  var RATES111 = [['Once a second', 'once a second'], ['Twice a second', 'twice a second'], ['Four times a second', 'four times a second'], ['Ten times a second', 'ten times a second']];
  var OFTEN111 = ['once a second', 'twice a second', 'four times a second', 'ten times a second', 'each time the doors close', 'each time a button is pressed'];
  var TYPES111 = ['text', 'whole number', 'decimal number', 'true or false'], UNITS111 = ['persons', 'kg', 'seconds', 'no unit'];
  var DOES111 = ['no buzzer', 'the buzzer sounds', 'outside the range'];
  kind('B1.1.1', {
    id: 'sensor', q: 8, land: 3, form: 'Translate', tag: 'the setting', keeps: 'inputs, outputs and their ranges', of: 60,
    make: function (r) {
      var plate = r.pick(PLATES111), persons = plate[0], limit = plate[1], top = r.pick([1500, 2000, 2500, 3000].filter(function (m) { return m >= limit + 300; }));
      var rate = r.int(0, 3), storeys = r.pick([12, 16, 20, 25, 30, 40]), which = r.pick(['load', 'floor']);
      var others = RATES111.map(function (x) { return x[1]; }).filter(function (x, i) { return i !== rate; });
      var row = which === 'load' ? [[
        pick('type', TYPES111, 'whole number', [['decimal number', 'Read the question again: which kind of number does the sensor send?'], ['text', 'The program must compare the load with the limit, so it needs a number.'],
          ['true or false', 'Overloaded or not is what the program works out. The sensor sends the load itself.']]),
        pick('unit', UNITS111, 'kg', [['persons', 'The plate names persons too, but a sensor under the floor weighs. It cannot count heads.'], ['seconds', 'Seconds belong to the last column: how often the sensor sends.'],
          ['no unit', 'A load is a weight, and a weight needs its unit.']])
      ], [
        num('range: from', 0, [[1, 'An empty lift has a load too. What does the sensor send then?']]),
        num('range: to', top, [[limit, 'That is the limit on the plate. The range holds every value that the sensor can send, and the loads over the limit are the reason for the program.'],
          [persons, 'That is the number of persons on the plate. The range is about the load.'], [storeys, 'That is the highest storey. The range of `load` is about the weight in the lift.']]),
        pick('how often', OFTEN111, RATES111[rate][1], others.map(function (x) { return [x, 'Read the question again: how many times does the sensor send in one second?']; }).concat([
          ['each time the doors close', 'The sensor does not wait for the doors. The question says how often it sends.'], ['each time a button is pressed', 'Nobody presses anything for this input. The sensor sends by itself.']]))
      ]] : [[
        pick('type', TYPES111, 'whole number', [['text', 'A storey is sent as a number, so that the program can compare and count.'], ['decimal number', 'There is no storey 7.5. Which kind of number counts storeys?'],
          ['true or false', 'True or false could tell two storeys apart, and this lift serves ' + storeys + '.']]),
        pick('unit', UNITS111, 'no unit', [['kg', 'Kilograms belong to `load`. The number of a storey measures nothing.'], ['persons', 'The plate counts persons. The number of a storey measures nothing.'],
          ['seconds', 'Seconds belong to how often `load` is sent. The number of a storey measures nothing.']])
      ], [
        num('range: from', 1, [[0, 'The question says which storeys the lift serves. The lowest of them is 1.']]),
        num('range: to', storeys, [[top, 'That is the top of the range of `load`. Which storeys does the lift serve?'], [limit, 'That is the limit on the plate, in kilograms. Which storeys does the lift serve?'],
          [persons, 'That is the number of persons on the plate. Which storeys does the lift serve?']]),
        pick('how often', OFTEN111, 'each time a button is pressed', RATES111.map(function (x, i) {
          return [x[1], i === rate ? 'That is how often the sensor sends `load`. A button sends only when somebody presses it.' : 'A button does not send by the clock. It sends only when somebody presses it.'];
        }).concat([['each time the doors close', 'The doors do not send this input. Somebody inside the lift does.']]))
      ]];
      var inside = 'The range of `load` runs from 0 to ' + nf(top) + ', and this reading is inside it.';
      var cases = {
        limit: [limit, 'no buzzer', [['the buzzer sounds', '“Above ' + nf(limit) + ' kg” leaves out ' + nf(limit) + ' itself.'], ['outside the range', inside]]],
        over: [limit + 1, 'the buzzer sounds', [['no buzzer', nf(limit + 1) + ' is above ' + nf(limit) + ', if only by 1 kg.'], ['outside the range', inside]]],
        below: [limit - 1, 'no buzzer', [['the buzzer sounds', nf(limit - 1) + ' is not above ' + nf(limit) + '.'], ['outside the range', inside]]],
        empty: [0, 'no buzzer', [['outside the range', 'An empty lift sends 0, and the range starts at 0.'], ['the buzzer sounds', 'A load of 0 kg is far below the limit.']]],
        top: [top, 'the buzzer sounds', [['outside the range', 'The range runs up to ' + nf(top) + ', and ' + nf(top) + ' itself is inside it.'], ['no buzzer', nf(top) + ' kg is above the limit of ' + nf(limit) + ' kg.']]],
        minus: [-r.pick([1, 5, 40, 120]), 'outside the range', [['no buzzer', 'The reading is below the limit. Look at the range of the input first: can the sensor send this value?'],
          ['the buzzer sounds', 'The reading is not above the limit. Look at the range of the input: can the sensor send this value?']]],
        heavy: [limit + 10 * r.int(3, 25), 'the buzzer sounds', [['no buzzer', 'Compare the reading with the limit on the plate: ' + nf(limit) + ' kg.'], ['outside the range', inside]]],
        light: [10 * r.int(20, 50), 'no buzzer', [['the buzzer sounds', 'Compare the reading with the limit on the plate: ' + nf(limit) + ' kg.'], ['outside the range', inside]]]
      };
      var chosen = r.shuffle(['limit'].concat(r.bool(0.75) ? ['minus'].concat(r.sample(['over', 'below', 'empty', 'top', 'heavy', 'light'], 3)) : r.sample(['over', 'below', 'empty', 'top', 'heavy', 'light'], 4)));
      var readings = chosen.map(function (c) { return pick('a reading of `' + cases[c][0] + '`', DOES111, cases[c][1], cases[c][2]); });
      var minus = chosen.indexOf('minus') >= 0;
      return {
        spec: { persons: persons, limit: limit, top: top, rate: [1, 2, 4, 10][rate], storeys: storeys, row: which, readings: chosen.map(function (c) { return cases[c][0]; }) },
        stem: [
          P('The plate in the lift of another block says: ' + persons + ' persons, ' + nf(limit) + ' kg. ' + RATES111[rate][0] + ', a sensor under the floor sends `load`: a whole number of kilograms from 0 to ' + nf(top) + '. Above ' + nf(limit) + ' kg, a buzzer sounds, a sign shows OVERLOAD and the doors stay open.'),
          P('The lift serves storeys 1 to ' + storeys + '. Each time somebody inside presses a button, the program gets `floor`: the number of that storey. Nobody types anything.')
        ],
        parts: [
          part('The row of the input specification for `' + which + '`', row, { rule: 'One mark for the type and the unit, and one for the range and how often.',
            why: 'Nobody types this input. It still needs a type, a unit if it measures something, and a range, so that the program knows what it may be sent.' }),
          part('What the specification says for each reading of `load`', [readings.slice(0, 3), readings.slice(3)], { rule: 'One mark for the first three readings, and one for the last two.',
            why: 'The limit of ' + nf(limit) + ' kg is inside the range, and “above ' + nf(limit) + '” leaves out ' + nf(limit) + ' itself.'
              + (minus ? ' A reading below 0 is no load at all. The specification must say what the program does with it, or the lift will take it for an empty lift.' : ' The range says what the sensor may send: 0 to ' + nf(top) + '.') })
        ]
      };
    }
  });

  // ----- question 9: a bill with ++, shared equally
  kind('B1.1.1', {
    id: 'bill', q: 9, land: 3, form: 'Zhng it', tag: 'the setting', keeps: 'what goes in and what comes out', of: 60,
    make: function (r) {
      var people, food, service, both, gst, total, share, ok;
      do {   // no half cent to round, in the GST or in a share, and the GST does need rounding
        people = r.int(3, 8);
        food = 10 * r.int(835, 2400);                     // in cents: $83.50 to $240.00, in steps of 10 cents
        service = food / 10;
        both = food + service;
        gst = Math.floor((9 * both + 50) / 100);
        total = both + gst;
        share = Math.floor((2 * total + people) / (2 * people));
        ok = (9 * both) % 100 !== 50 && (2 * total) % (2 * people) !== people && (9 * both) % 100 !== 0 && !(food === 8640 && people === 4);   // the last one is the printed bill
      } while (!ok);
      var foodOnly = Math.floor((9 * food + 50) / 100);   // 9% of the food alone, the usual slip
      var gstWrong = (9 * both) % 100 < 50 ? gst + 1 : gst - 1, shareWrong = total % people === 0 ? null : (total % people) * 2 < people ? share + 1 : share - 1;
      var all = share * people, over = all - total, short = total - Math.floor(total / people) * people;   // cents too many, and cents missing when every share is rounded down
      var differ = over > 0 ? 'too much' : over < 0 ? 'too little' : 'neither', usd = function (cents) { return cents / 100; };
      var exact = String(9 * both), gst4 = '$' + (exact.length > 4 ? exact.slice(0, -4) : '0') + '.' + ('000' + exact).slice(-4);   // the GST before it is rounded, to four decimal places
      return {
        spec: { food: (food / 100).toFixed(2), people: people },
        stem: [P(['Three', 'Four', 'Five', 'Six', 'Seven', 'Eight'][people - 3] + ' neighbours share a restaurant bill equally. The prices on the menu end with ++: a 10% service charge is added to the food, then 9% GST on both together. The food costs '
          + money111(food) + '. A program works out each share to the nearest cent.')],
        parts: [
          part('The service charge, the GST and the total', [[
            num('service charge, in $', usd(service), [[usd(both), 'That is the food and the service charge together. The blank asks for the charge alone.'], [usd(foodOnly), 'That is 9% of the food. The service charge is 10%.']], { d: money111(service) })
          ], [
            num('GST to the nearest cent, in $', usd(gst), [[usd(foodOnly), 'GST is charged on the food and the service charge together, not on the food alone.'],
              [usd(gstWrong), 'The GST has more than two decimal places. The third one decides which way the cents go.']], { d: money111(gst) }),
            num('total, in $', usd(total), [[usd(both + foodOnly), 'That adds 9% of the food alone. The GST is worked out on the food and the service charge together.'], [usd(both), 'That is the food and the service charge. GST comes on top.'],
              [usd(both + gstWrong), 'This total holds a GST that was rounded the wrong way. Work the GST out to four decimal places first.']], { d: money111(total) })
          ]], { rule: 'One mark for the service charge, and one for the GST and the total.',
            why: '10% of ' + money111(food) + ' is ' + money111(service) + '. The GST is 9% of ' + money111(both) + ', which is ' + gst4 + ': ' + money111(gst) + ' to the nearest cent.' }),
          part('One share, all the shares and the difference', [[
            num('a share to the nearest cent, in $', usd(share), [[shareWrong === null ? null : usd(shareWrong), 'Divide the total by ' + people + ' and look at the third decimal place of the answer. It decides which way the cents go.'],
              [usd(total), 'That is the whole bill. Divide it by ' + people + '.']], { d: money111(share) }),
            num(people + ' shares, in $', usd(all), [[over ? usd(total) : null, 'That is the bill. Multiply the rounded share by ' + people + '.']], { d: money111(all) })
          ], [
            pick('together, the ' + people + ' shares are', ['too much', 'too little', 'neither'], differ, over === 0
              ? [['too much', 'This time the ' + people + ' shares make exactly the bill.'], ['too little', 'This time the ' + people + ' shares make exactly the bill.']]
              : [[over > 0 ? 'too little' : 'too much', 'Compare the two amounts again: which is larger, the ' + people + ' shares or the bill?'], ['neither', 'The ' + people + ' rounded shares are not quite the bill. Compare the two amounts.']]),
            num('by how many cents', Math.abs(over), [[over ? 0 : null, 'The ' + people + ' rounded shares are not quite the bill. Take one amount from the other.'], [usd(Math.abs(over)), 'The blank asks for cents, not for dollars.'],
              [over > 0 ? short : null, 'That many cents are missing when each share is rounded down. This program rounds to the nearest cent.']])
          ]], { rule: 'One mark for the two amounts, and one for the difference.',
            why: over ? 'The ' + people + ' shares of ' + money111(share) + ' make ' + money111(all) + ', and the bill is ' + money111(total) + '. The program did what its specification said, and the shares are still wrong by ' + many(Math.abs(over), 'cent', 'cents')
              + '. The specification never said what a share is when the total does not divide.'
              : 'This total divides by ' + people + ' exactly. Most totals do not, and a specification must say what a share is then.' })
        ]
      };
    }
  });
});
