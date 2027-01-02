/* The fresh questions of flat A1.3.3, Scheduling. Only the page of this flat loads this script: see "Fresh questions" in
   site/README.md. This flat prints no code. tools/fresh/a1_0303.py answers each question again with code/briefings.py,
   the model that the flat's pages were made from. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, pick = K.pick, P = K.P, TABLE = K.TABLE, ROW = K.ROW, nf = K.nf, many = K.many, range = K.range, sum = K.sum;
  // a wrong number without a hint is one that cannot be meant in this question
  function num(label, right, wrong, unit) { return K.num(label, right, wrong.filter(function (t) { return t && t[0] != null && t[1]; }), unit ? { u: unit } : null); }
  K.listings('A1.3.3', {}, {});

  // ---------- rows: one letter for each piece of time ----------
  // A job is { l: its letter, name, n: the pieces that it needs, at: when it comes, no: its number (1 is the most urgent), q: its queue }
  var DOT = '.';
  function job(l, name, n, more) { var j = { l: l, name: name, n: n, at: 0, no: 1, q: 1 }, k; for (k in more || {}) j[k] = more[k]; return j; }
  function needs(jobs) { var left = {}; jobs.forEach(function (j) { left[j.l] = j.n; }); return left; }
  function inOrder(jobs) { return jobs.map(function (j, i) { return [j, i]; }).sort(function (a, b) { return a[0].at - b[0].at || a[1] - b[1]; }).map(function (x) { return x[0]; }); }
  // turns of `slice`, then to the back of the queue. Whoever comes just as a turn ends joins first. cost: pieces of time for each change
  function turns(jobs, slice, cost) {
    var row = [], queue = [], left = needs(jobs), coming = inOrder(jobs), last = null, j, k;
    function come() { while (coming.length && coming[0].at <= row.length) queue.push(coming.shift()); }
    come();
    while (queue.length || coming.length) {
      if (!queue.length) { row.push(' '); come(); continue; }
      j = queue.shift();
      if (cost && last && last !== j.l) for (k = 0; k < cost; k++) row.push(DOT);
      for (k = Math.min(slice, left[j.l]); k > 0; k--) { row.push(j.l); left[j.l]--; }
      last = j.l; come();
      if (left[j.l]) queue.push(j);
    }
    return row;
  }
  function firstCome(jobs, cost) { return turns(jobs, 1000, cost); }
  // the smallest number first. cut: a more urgent one gets its turn at once
  function byNumber(jobs, cut) {
    var row = [], left = needs(jobs), here, j, k;
    while (jobs.some(function (x) { return left[x.l]; })) {
      here = jobs.filter(function (x) { return x.at <= row.length && left[x.l]; });
      if (!here.length) { row.push(' '); continue; }
      j = here.reduce(function (a, b) { return b.no < a.no ? b : a; });
      for (k = cut ? 1 : left[j.l]; k > 0; k--) { row.push(j.l); left[j.l]--; }
    }
    return row;
  }
  // queue 1 in turns of 1. Queue 2 is first come, first served, and only while queue 1 is empty
  function twoQueues(jobs) {
    var row = [], one = [], two = [], left = needs(jobs), coming = inOrder(jobs), j;
    function come() { while (coming.length && coming[0].at <= row.length) { j = coming.shift(); (j.q === 1 ? one : two).push(j); } }
    come();
    while (one.length || two.length || coming.length) {
      var now = one.length ? one.shift() : two[0];
      if (!now) { row.push(' '); come(); continue; }
      row.push(now.l); left[now.l]--;
      if (now.q === 2 && !left[now.l]) two.shift();
      come();
      if (now.q === 1 && left[now.l]) one.push(now);
    }
    return row;
  }
  function start(row, j) { return row.indexOf(j.l); }
  function done(row, j) { return row.lastIndexOf(j.l) + 1; }
  function waits(row, j) { return done(row, j) - j.at - j.n; }
  function runs(row) { var out = []; row.forEach(function (x, i) { if (i && row[i - 1] === x) out[out.length - 1] += x; else out.push(x); }); return out; }
  function changes(row) { return runs(row.filter(function (x) { return x !== DOT; })).length - 1; }
  function same(a, b) { return a.join('') === b.join(''); }
  function unlike(list) { return list.every(function (x, i) { return list.indexOf(x) === i; }); }
  // a row that the learner types. wrong: [[a row, what to look at], ...]
  function rowBox(label, row, wrong) {
    var f = K.words(label, [row.join('')], wrong.map(function (w) { return w && !same(w[0], row) ? [w[0].join(''), w[1]] : null; }), row.join(''));
    f.w = 'wide';
    return f;
  }
  function listed(jobs) { return jobs.map(function (j) { return j.l + ': ' + j.name + '.'; }).join(' '); }   // beside a table of numbers, a column of words would push the numbers out of a small screen
  function and(list) { return list.length < 2 ? list.join('') : list.slice(0, -1).join(', ') + ' and ' + list[list.length - 1]; }
  var COUNT = ['no', 'one', 'two', 'three', 'four', 'five', 'six'], COUNTS = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six'];

  // ---------- question 1: one of the line goes to its end, or to its front ----------
  // Of the 60, the one that moves goes from the front to the end in 15, from the middle to the end in 15, from the end to the front in 15 and from the middle to the front in 15
  var HILL = ['river', 'oak', 'mill', 'marsh', 'quarry', 'chapel', 'bridge', 'birch', 'lake', 'rock'];
  kind('A1.3.3', {
    id: 'line', q: 1, land: 1, form: 'Trace', tag: 'the order', keeps: 'one dog, first come', list: range(0, 60),
    make: function (r, item) {
      var n = item % 3 ? 5 : 4, way = Math.floor(item / 3) % 4, toEnd = way < 2, i, line, next, long = item % 5 < 4, ok, names = r.sample(HILL, n), a, b, all;
      function starts(jobs) { var t = 0; return jobs.map(function (j) { t += j.n; return t - j.n; }); }
      function mean(list) { return sum(list) / list.length; }
      do {
        i = way === 0 ? 0 : way === 2 ? n - 1 : r.int(1, n - 2);
        var others = r.sample(long ? range(2, 9) : range(6, 16), n - 1), own = long ? r.int(11, 24) : r.int(2, 5);
        line = others.map(function (x, k) { return job(String(k), '', x); });
        line.splice(i, 0, job('X', '', own));
        line.forEach(function (j, k) { j.name = names[k]; });
        next = line.slice(); next.splice(i, 1);
        if (toEnd) next.push(line[i]); else next.unshift(line[i]);
        a = starts(line); b = starts(next); all = sum(line.map(function (j) { return j.n; }));
        ok = [a, b].every(function (x) { return Number.isInteger(Math.round(mean(x) * 1000) / 100); }) && unlike(a.slice(1).concat([mean(a), mean(b)]));
      } while (!ok);
      var it = line[i], now = b[next.indexOf(it)], behind = n - 1 - i, name = 'the ' + it.name + ' flock', rest = toEnd ? behind : i;
      var steps = range(2, n).map(function (k) { return nf(a[k - 1]) + ' + ' + line[k - 1].n + ' = ' + nf(a[k]); });
      function rounded(x) { return Math.round(x * 10) / 10; }
      function average(list, other, which) {
        return num('average waiting time', rounded(mean(list)), [[sum(list), 'That is the sum. How many flocks share it?'], [rounded(sum(list) / (n - 1)), 'How many flocks are there? The first one counts as well.'],
          [rounded(mean(list) + all / n), 'Take the waiting times, and not the minutes at which the flocks are down.'], [other, which], [rounded(all / n), 'That is the average of the minutes that the dog needs. How long does each flock wait?']], 'min');
      }
      return {
        spec: { line: line.map(function (j) { return [j.name, j.n]; }), moves: it.name, to: toEnd ? 'end' : 'front' },
        stem: [
          P('Snow is coming, and the flocks of ' + COUNT[n] + ' shepherds have to come down from the hill. There is one sheepdog. It works first come, first served: it brings down one flock after another, in the order in which the shepherds have called. As soon as one flock is down, it sets off for the next. All the flocks wait from minute 0.'),
          TABLE(['flock', 'the dog needs, in minutes'], line.map(function (j) { return [j.name, String(j.n)]; }), 'in the order of the calls')
        ],
        parts: [
          part('The flocks wait', [
            { f: [K.seq('waiting times, in the order of the table', a, [[line.map(function (j, k) { return a[k] + j.n; }), 'Those are the minutes at which the flocks are down. When does the dog set off for each of them?'],
              [line.map(function (j) { return j.n; }), 'That is how long the dog needs for each flock. How long does each one wait before that?'], [a.slice(1).concat([all]), 'How long does the first flock wait?'], [a.slice(1), 'The first flock has a waiting time as well.']])],
              why: 'The first flock waits 0 minutes, and the second one waits ' + line[0].n + '. Then add what comes before: ' + steps.join(', ') + '.' },
            { f: [average(a, null, null)], why: '(' + a.map(nf).join(' + ') + ') ÷ ' + n + ' = ' + nf(rounded(mean(a))) + '.' }]),
          part('Another order: the ' + it.name + ' shepherd had called ' + (toEnd ? 'last' : 'first') + '. The rest stays as it was', [
            { f: [num(name + ' waits', now, [[a[i], 'That is its waiting time in the first order.'], [it.n, 'That is how long the dog needs for it. Which flocks come before it now?'], toEnd ? [all, 'That is when it is down. When does the dog set off for it?'] : [b[1], 'How long does the first one in a line wait?'],
              toEnd && i ? [all - it.n - a[i], 'Count all the flocks that now come before it.'] : null], 'min'),
              average(b, rounded(mean(a)), 'That is the average of the first order.')],
              why: '(' + b.map(nf).join(' + ') + ') ÷ ' + n + ' = ' + nf(rounded(mean(b))) + '.' }], {
            show: [TABLE(['flock', 'needs', 'waited in the first order', 'waits in the new order'], next.map(function (j) { return [j.name, String(j.n), nf(a[line.indexOf(j)]), nf(b[next.indexOf(j)])]; }))],
            why: (toEnd ? COUNTS[rest] + (rest === 1 ? ' flock' : ' flocks') + ' stood behind ' + name + '. ' + (rest === 1 ? 'It waits ' : 'Each of them waits ') + it.n + ' minutes less now, and ' + name + ' waits for everybody.'
              : COUNTS[rest] + (rest === 1 ? ' flock' : ' flocks') + ' stood before ' + name + '. ' + (rest === 1 ? 'It waits ' : 'Each of them waits ') + it.n + ' minutes more now.') + ' The dog still needs ' + nf(all) + ' minutes in all.' })
        ]
      };
    }
  });

  // ---------- question 2: the same processes, and two lengths of a slice ----------
  // One letter is 10 ms. The pairs of slices 1 and 2, 1 and 3, 2 and 3, 2 and 4, 1 and 4 come equally often
  var CAR = [['M', 'the map'], ['R', 'the radio'], ['C', 'the rear camera'], ['D', 'the locks of the doors'], ['F', 'the fan'], ['S', 'the heaters in the seats'], ['W', 'the wipers'], ['P', 'a phone call'], ['L', 'the lamps']];
  var PAIRS = [[1, 2], [1, 3], [2, 3], [2, 4], [1, 4]];
  kind('A1.3.3', {
    id: 'turns', q: 2, land: 1, form: 'Compare', tag: 'the length of a turn', keeps: 'the processes, in turns', list: range(0, 60),
    make: function (r, item) {
      var two = PAIRS[item % 5], n = item % 3 ? 4 : 5, jobs, rows, whole, most, ok, last;
      do {
        jobs = r.sample(CAR, n).map(function (x) { return job(x[0], x[1], r.int(1, 6)); });
        whole = sum(jobs.map(function (j) { return j.n; })); most = Math.max.apply(null, jobs.map(function (j) { return j.n; })); last = jobs[n - 1];
        rows = two.map(function (s) { return turns(jobs, s); });
        ok = whole >= 9 && whole <= 14 && most > two[1] && !same(rows[0], rows[1]) && !same(rows[1], firstCome(jobs)) && start(rows[0], last) !== start(rows[1], last) && changes(rows[0]) !== changes(rows[1]);
      } while (!ok);
      var ms = two.map(function (s) { return 'slices of ' + s * 10 + ' ms'; }), Ms = two.map(function (s) { return 'Slices of ' + s * 10 + ' ms'; });
      function box(k) {
        var s = two[k];
        return rowBox(ms[k], rows[k], [
          [firstCome(jobs), Ms[k] + ': what happens when a slice is over and the process is not done?'],
          [rows[1 - k], Ms[k] + ': how many letters may stand side by side the first time that a process has the core?'],
          [turns(jobs, s + 1), Ms[k] + ': how many letters are ' + s * 10 + ' ms?'],
          [turns(jobs.slice().reverse(), s), Ms[k] + ': in which order do the processes stand in the queue?']
        ]);
      }
      function rounds(k) {   // the row, round by round
        var left = needs(jobs), out = [], text;
        do { text = ''; jobs.forEach(function (j) { var m = Math.min(two[k], left[j.l]); left[j.l] -= m; text += range(0, m).map(function () { return j.l; }).join(''); }); if (text) out.push(text); } while (text);
        return Ms[k] + ', round by round: ' + out.join(', ') + '.';
      }
      function begins(k) {
        var s = start(rows[k], last), before = jobs.slice(0, -1).map(function (j) { return Math.min(two[k], j.n) * 10; });
        return num(ms[k] + ': ' + last.l + ' gets the core for the first time at', s * 10, [[(s + 1) * 10, Ms[k] + ': the first letter of the row begins at 0 ms, and not at 10 ms.'], [s, Ms[k] + ': one letter is 10 ms.'],
          [done(rows[k], last) * 10, Ms[k] + ': that is when ' + last.l + ' is done. When does it begin?'], [(n - 1) * two[k] * 10, Ms[k] + ': does every process before ' + last.l + ' use the whole slice?'],
          [start(firstCome(jobs), last) * 10, Ms[k] + ': do the others keep the core until they are done?']], 'ms');
      }
      function swaps(k) {
        var c = changes(rows[k]);
        return num(ms[k] + ': changes to another process', c, [[c + 1, Ms[k] + ': is there a change before the first letter?'], [whole, Ms[k] + ': count the places at which the letter changes, and not the letters.'],
          [whole - 1, Ms[k] + ': does the letter change after every 10 ms?'], [n - 1, Ms[k] + ': does each process get the core only once?'], [n, Ms[k] + ': does each process get the core only once?']]);
      }
      return {
        spec: { jobs: jobs.map(function (j) { return [j.l, j.n]; }), slices: two },
        stem: [
          P('The computer in the dashboard of a car has one core. At 0 ms, ' + COUNT[n] + ' processes are ready, in the order of the table. The scheduler uses round robin. If a process is done before its slice is over, the next one gets the core at once. Here a switch takes no time.'),
          TABLE(['process', 'works for', 'needs the core for'], jobs.map(function (j) { return [j.l, j.name, j.n * 10 + ' ms']; })),
          P('In a row, one letter stands for 10 ms. AAB is 20 ms for a process A, and then 10 ms for a process B.')
        ],
        parts: [
          part('The two rows', [{ f: [box(0)], why: rounds(0) }, { f: [box(1)], why: rounds(1) }]),
          part('What the rows say', [[begins(0), begins(1)], [swaps(0), swaps(1)]], { why: 'With the shorter slices, ' + last.l + ' gets the core for the first time ' + (start(rows[1], last) - start(rows[0], last)) * 10 + ' ms sooner. The price is a larger number of changes: ' + changes(rows[0]) + ' and not ' + changes(rows[1]) + '.' }),
          part('The maker wants a slice with which no process is ever stopped before it is done', [{ f: [num('the shortest slice that does this', most * 10, [[two[1] * 10, 'Is every process done within that time?'], [whole * 10, 'That is the time of all the processes together. Is such a long slice needed?'], [Math.min.apply(null, jobs.map(function (j) { return j.n; })) * 10, 'That is enough for the shortest process. And for the others?'], [most, 'In ms, please: one letter is 10 ms.'], [(most - 1) * 10, 'Look at the longest process again.']], 'ms')],
            why: 'The longest process needs ' + most * 10 + ' ms. With such a slice, round robin gives the same row as first come, first served.' }])
        ]
      };
    }
  });

  // ---------- question 3: a change takes time ----------
  // A change takes 1 minute in 42 of the 60 questions, and 2 minutes in 18. The turns are 2, 3 or 4 minutes long
  kind('A1.3.3', {
    id: 'cost', q: 3, land: 1, form: 'Predict', tag: 'the change', keeps: 'one rope, in turns', list: range(0, 60),
    make: function (r, item) {
      var slice = 2 + item % 3, cost = Math.floor(item / 3) % 3 === 2 ? 2 : 1, n, jobs, row, ones, plain, ok, whole, last, letters;
      do {
        n = r.int(3, 4); letters = r.sample(['K', 'L', 'M', 'N', 'S', 'T', 'V', 'W'], n).sort();
        jobs = letters.map(function (l) { return job(l, '', r.int(1, 8)); });
        whole = sum(jobs.map(function (j) { return j.n; })); last = jobs[n - 1];
        row = turns(jobs, slice, cost); ones = turns(jobs, 1, cost); plain = firstCome(jobs, cost);
        ok = whole >= 8 && row.length <= 22 && row.length > plain.length && ones.length > row.length && start(row, last) > start(ones, last) && jobs.every(function (j) { return j.n !== slice || r.int(0, 2) === 0; });
      } while (!ok);
      var costs = cost === 1 ? '1 minute' : cost + ' minutes', lost = row.length - whole, bare = row.filter(function (x) { return x !== DOT; }), many1 = ones.length - whole;
      var dots = range(0, cost).map(function () { return DOT; });
      function typed(x) { return x.join(''); }
      var forms = [DOT, '*', '-', '_'].map(function (d) { return typed(row).split(DOT).join(d); });
      var f = K.words('the whole row', forms, [[typed(bare), 'Where are the changes? Type a dot for each of their minutes.'], [typed(row.concat(dots)), 'Is there a change after the last turn?'], [typed(plain), 'What happens when a turn is over, and the climber wants to climb on?'],
        cost > 1 ? [typed(turns(jobs, slice, 1)), 'How many minutes does one change take?'] : null, [typed(ones), 'That is a row with other turns. How long is a turn here?']].map(function (w) { return w && w[0] !== typed(row) ? w : null; }), typed(row));
      f.w = 'wide';
      return {
        spec: { jobs: jobs.map(function (j) { return [j.l, j.n]; }), turn: slice, change: cost },
        stem: [
          P('A climbing wall has one rope for beginners. ' + (n === 3 ? 'Three' : 'Four') + ' of them are there at minute 0, in the order of the table. They climb in turns of ' + slice + ' minutes, round robin. At every change, the rope is tied to the next climber, and that takes ' + costs + '. A climber who has climbed enough leaves, and the change begins at once. If the same climber goes on, there is no change.'),
          TABLE(['climber', 'wants to climb for, in minutes'], jobs.map(function (j) { return [j.l, String(j.n)]; })),
          P('In a row, a letter is a minute on the wall, and a dot is a minute of a change, such as ' + (cost === 1 ? 'AA.B' : 'AA..B') + '.')
        ],
        parts: [
          part('Turns of ' + slice + ' minutes', [{ f: [f], why: 'Without the dots, the row is ' + typed(bare) + '. The letter changes ' + many(changes(row), 'time', 'times') + ', and each change takes ' + costs + '.' },
            { f: [num('the last climber is done at minute', row.length, [[whole, 'That is without the changes.'], [row.length + cost, 'Is there a change after the last turn?'], [plain.length, 'Does everybody climb only once?'], cost > 1 ? [whole + changes(row), 'How many minutes does one change take?'] : null]),
              num('minutes that went to changes', lost, [cost > 1 ? [changes(row), 'That is the number of changes. How long does each of them take?'] : null, [lost + cost, 'Is there a change before the first turn, or after the last one?'], [(n - 1) * cost, 'Does everybody climb only once?'], [whole, 'Those are the minutes on the wall.']])], why: nf(whole) + ' + ' + nf(lost) + ' = ' + nf(row.length) + '.' }]),
          part('No turns: everybody climbs until they have had enough', [[num('the last climber is done at minute', plain.length, [[whole, 'Do the changes cost nothing now?'], [whole + n * cost, 'How many changes are there between ' + n + ' climbers?'], [row.length, 'That is with turns of ' + slice + ' minutes.'], cost > 1 ? [whole + n - 1, 'How many minutes does one change take?'] : null])]],
            { why: 'There are ' + (n - 1) + ' changes: ' + nf(whole) + ' + ' + nf((n - 1) * cost) + ' = ' + nf(plain.length) + '.' }),
          part('Turns of 1 minute', [{ f: [num('minutes that go to changes', many1, [[lost, 'That is with turns of ' + slice + ' minutes.'], cost > 1 ? [changes(ones), 'That is the number of changes. How long does each of them take?'] : null, [(whole - 1) * cost, 'Is there always another climber who still wants to climb?'], [whole * cost, 'Is there a change before the first turn, and always another climber who still wants to climb?'], [ones.length, 'That is when the last climber is done. How many of these minutes are changes?']])],
            why: 'The letters are ' + typed(ones.filter(function (x) { return x !== DOT; })) + '. ' + changes(ones) + ' changes take ' + (cost === 1 ? '' : cost + ' minutes each, which makes ') + nf(many1) + ' minutes.' },
            { f: [num('turns of 1: ' + last.l + ' leaves the ground at minute', start(ones, last), [[n - 1, 'Turns of 1: what happens between two turns?'], [start(ones, last) + 1, 'Turns of 1: the first turn begins at minute 0, and not at minute 1.'], [start(ones, last) - cost, 'Turns of 1: count every change before ' + last.l + '.']]),
              num('turns of ' + slice + ': ' + last.l + ' leaves the ground at minute', start(row, last), [[start(row, last) + 1, 'Turns of ' + slice + ': the first turn begins at minute 0, and not at minute 1.'], [(n - 1) * (slice + cost), 'Turns of ' + slice + ': does everybody before ' + last.l + ' use the whole turn?'], [start(row, last) - cost * (n - 1), 'Turns of ' + slice + ': what happens between two turns?'], [start(plain, last), 'Turns of ' + slice + ': that is without turns.']])],
              why: 'With shorter turns ' + last.l + ' begins sooner. But more minutes go to changes, and everything ends later: at minute ' + nf(ones.length) + ', and not at minute ' + nf(row.length) + '.' }])
        ]
      };
    }
  });

  // ---------- question 4: the smallest number is next ----------
  // One letter is 10 minutes. Nobody calls just as a job ends, in any of the three ways in which the evening is played
  var CALLS = [['B', 'a bathroom door, with a child behind it'], ['D', 'a front door that has fallen shut'], ['C', 'a key that broke in the door of a car'], ['G', 'a garage door that does not open'],
    ['S', 'a safe whose code is forgotten'], ['L', 'a letter box without a key'], ['N', 'four new keys for an office']];   // from the most urgent one to the one that can wait
  kind('A1.3.3', {
    id: 'number', q: 4, land: 2, form: 'Can or not?', tag: 'the rule', keeps: 'one locksmith, one job at a time', list: range(0, 60),
    make: function (r, item) {
      var jobs, plain, cut, first, late, other, left, ok, tries, n = 4;
      function ends(row, list) { return list.map(function (j) { return done(row, j); }); }
      do {
        tries = r.sample(range(0, CALLS.length), n).sort(function (a, b) { return a - b; });
        jobs = tries.map(function (x, k) { return job(CALLS[x][0], CALLS[x][1], r.int(1, 5), { no: k + 1 }); });
        // the most urgent call is a late one. Two of the others are there from the start
        var order = r.shuffle(range(1, n)), times = [0, 0, r.int(1, 7)];
        order.forEach(function (k, i) { jobs[k].at = times[i]; });
        jobs[0].at = r.int(1, 6);
        late = jobs[0]; other = jobs[order[2]];
        plain = byNumber(jobs); cut = byNumber(jobs, true);
        first = jobs.filter(function (j) { return j.l === plain[late.at]; })[0];                   // who has the locksmith when the urgent call comes
        var wish = jobs.map(function (j) { return job(j.l, j.name, j.n, { at: j.at, no: j === other ? 0 : j.no }); }), asked = byNumber(wish);
        left = jobs.filter(function (j) { return j.l === cut[late.at - 1]; })[0];                 // whose job is left for it
        ok = [plain, cut, asked].every(function (x) { return x.indexOf(' ') < 0; }) && plain.length >= 9 && plain.length <= 13 && other.at !== late.at
          && !same(plain, cut) && waits(plain, late) > 0 && left && done(cut, left) > late.at && left !== other
          && jobs.every(function (j) { return j.at === 0 || [plain, cut, asked].every(function (x) { return ends(x, jobs).indexOf(j.at) < 0; }); })
          && waits(asked, other) > 0 && waits(plain, other) > 0 && waits(asked, other) !== waits(plain, other) && done(cut, left) !== done(plain, left);
      } while (!ok);
      var table = jobs.slice().sort(function (a, b) { return a.at - b.at || a.l.localeCompare(b.l); });
      function early(list, turned) { return byNumber(list.map(function (j) { return job(j.l, '', j.n, { at: turned ? j.at : 0, no: turned ? -j.no : j.no }); })); }
      function wait(row, j, label, traps) { return num(label, waits(row, j) * 10, [[(waits(row, j) + j.at) * 10, j.l + ': that is when the job begins. When did the call come?'], [(waits(row, j) + j.n) * 10, j.l + ': that is the time until the job is done. How long is the job itself?'], [waits(row, j), j.l + ': in minutes, please. One letter is 10 minutes.']].concat(traps || []), 'min'); }
      return {
        spec: { calls: table.map(function (j) { return [j.l, j.n, j.at, j.no]; }), late: late.l, other: other.l, left: left.l },
        stem: [
          P('A locksmith works alone. Every call gets a number, and the smallest number is next. A job that has begun goes on until it is done.'),
          TABLE(['call', 'number', 'the job takes', 'the call comes after'], table.map(function (j) { return [j.l, String(j.no), j.n * 10 + ' min', j.at * 10 + ' min']; })),
          P(listed(table)),
          P('In a row, one letter stands for 10 minutes, such as XXXZ.')
        ],
        parts: [
          part('The row of this evening', [{ f: [rowBox('the row', plain, [[cut, 'Does the locksmith leave a job in this part of the question?'], [early(jobs), 'Which calls have come when the first job begins?'], [firstCome(jobs), 'When a job is done, who is next: the longest wait, or the smallest number?'], [early(jobs, true), 'Who is next, the smallest number or the largest?']])],
            why: 'The jobs follow one another: ' + runs(plain).join(', ') + '. When call ' + late.l + ' comes, job ' + first.l + ' is not done yet.' },
            { f: [wait(plain, late, 'call ' + late.l + ' waits', [[0, late.l + ': is the locksmith free when the call comes?']]), wait(plain, other, 'call ' + other.l + ' waits')],
              why: [late, other].map(function (j) { return j.l + ' comes after ' + j.at * 10 + ' minutes, and its job begins after ' + start(plain, j) * 10 + '.'; }).join(' ') }]),
          part('The caller of ' + other.l + ' wants to be the most urgent of all, and gets the number 0. Jobs are still not stopped', [[num('call ' + other.l + ' now waits', waits(asked, other) * 10, [[0, 'Is the locksmith free when the call comes?'], [start(asked, other) * 10, 'That is when the job begins. When did the call come?'], [waits(plain, other) * 10, 'That is without the new number. Who is next after the job that is going on?'], [waits(asked, other), 'In minutes, please. One letter is 10 minutes.']], 'min')]],
            { why: 'The best number does not stop a job. ' + other.l + ' comes after ' + other.at * 10 + ' minutes, and the job that is going on ends after ' + start(asked, other) * 10 + '. Then ' + other.l + ' is next.' }),
          part('Another rule, with the first numbers: the locksmith leaves a job at once when a call with a smaller number comes, and finishes it later', [
            { f: [rowBox('the new row', cut, [[plain, 'What does the locksmith do at the moment at which call ' + late.l + ' comes?'], [early(jobs), 'Which calls have come when the first job begins?'], [firstCome(jobs), 'Who is next: the longest wait, or the smallest number?']])], why: 'The pieces are ' + runs(cut).join(', ') + '.' },
            { f: [num('job ' + left.l + ' is done after', done(cut, left) * 10, [[done(plain, left) * 10, 'That is without the new rule. Who comes in between now?'], [late.at * 10, 'Is the job done when the locksmith leaves it?'], [done(cut, left), 'In minutes, please. One letter is 10 minutes.'], [left.n * 10, 'That is how long the job takes. When does it end, counted from the start of the evening?']], 'min'),
              num('call ' + left.l + ' waits, before its job and during the break', waits(cut, left) * 10, [[start(cut, left) * 10 - left.at * 10, 'That is the wait before the job. How long is the break?'], [(waits(cut, left) + left.n) * 10, 'That is the time until the job is done. How long is the job itself?'], [waits(plain, left) * 10, 'That is without the new rule. What about the break?'], [waits(cut, left), 'In minutes, please. One letter is 10 minutes.']], 'min')],
              why: late.l + ' is served at once, and ' + left.l + ' pays for it. Job ' + left.l + ' takes ' + left.n * 10 + ' minutes and ends after ' + done(cut, left) * 10 + ', and not after ' + done(plain, left) * 10 + '.' }])
        ]
      };
    }
  });

  // ---------- question 5: urgent work that never ends ----------
  // The report starts at the fourth, fifth, sixth or seventh look of the scheduler, 15 times each. In 28 of the 60 questions its number reaches 1 between two looks
  kind('A1.3.3', {
    id: 'age', q: 5, land: 2, form: 'Sabo', tag: 'the line', keeps: 'numbers, and nobody is stopped', bug: true, list: range(0, 60),
    make: function (r, item) {
      var want = 4 + item % 4, between = Math.floor(item / 4) % 2 === 1, p, no, age, need, after, end, seen, ok;
      function now(t) { return Math.max(1, no - Math.floor(t / age)); }
      do {
        p = r.pick([4, 5, 6, 8, 10, 12]); no = r.int(3, 7); age = r.int(3, 40); need = r.int(1, 3);
        var top = (no - 1) * age, begin = Math.ceil(top / p) * p;
        seen = [now(p), now(2 * p), now(3 * p)];
        ok = begin === want * p && (top % p !== 0) === between && seen[0] !== seen[2] && seen[2] > 1;
      } while (!ok);
      after = r.int(6, 15) * p; end = r.int(90, 400) * p;
      var looks = [p, 2 * p, 3 * p];
      return {
        spec: { each: p, number: no, age: age, needs: need, after: after, looks: looks, last: end },
        stem: [
          P('In a storm, many people open the web site of a weather service. From 0 ms on, every ' + p + ' ms another request for the rain map comes in. Each request has number 1 and needs the only core for ' + p + ' ms. The process that writes the report for the newspapers has number ' + no + ' and needs ' + need + ' ms. It is also ready at 0 ms, behind the first request.'),
          P('The smallest number is next. A process that has begun is not stopped.')
        ],
        parts: [
          part('The first ' + after + ' ms', [[num('the requests have had the core for', after, [[after - need, 'Who is next after the first request, and with which number?'], [after - p, 'Is a request there at 0 ms as well?']], 'ms'), num('the report has had the core for', 0, [[need, 'Who is next after the first request, and with which number?'], [p, 'Who is next after the first request, and with which number?']], 'ms')]],
            { why: 'Whenever a request is done, the next one is there, and its number is smaller. The report is ready, and its turn never comes: that is starvation.' }),
          part('Now the scheduler uses ageing. For every full ' + age + ' ms that a process has waited, its number goes down by 1, to 1 at best. If two numbers are the same, the process that came first is next', [
            { f: [K.seq('the number of the report at ' + and(looks.map(String)) + ' ms', seen, [[looks.map(function (t) { return Math.max(1, no - Math.ceil(t / age)); }), 'How many times has the report waited for ' + age + ' full ms?'], [[no - 1, no - 2, no - 3].map(function (x) { return Math.max(1, x); }), 'Does the number go down at every look, or after every ' + age + ' ms?'],
              [looks.map(function (t) { return no + Math.floor(t / age); }), 'Does a longer wait make a process more urgent, or less?'], [looks.map(function (t) { return Math.floor(t / age); }), 'That is how many steps the number has gone down. Where did it begin?']])],
              why: looks.map(function (t) { return 'After ' + t + ' ms: ' + many(Math.floor(t / age), 'step', 'steps') + ' down from ' + no + '.'; }).join(' ') },
            { f: [num('the report starts at', want * p, [between ? [(no - 1) * age, 'Its number is 1 then. Is the core free at that moment?'] : null, [(want + 1) * p, 'If two numbers are the same, which process is next?'], [(want - 1) * p, 'Which number does the report have then, and which one has the request?'], [no * age, 'How many steps is it from ' + no + ' down to 1?'], [after, 'Work out when its number reaches 1.']], 'ms')],
              why: 'Its number reaches 1 after ' + (no - 1) + ' × ' + age + ' = ' + nf((no - 1) * age) + ' ms. ' + (between ? 'The request that has the core then is done at ' + want * p + ' ms.' : 'A request is done just then.') + ' The new request also has number 1, but the report came first.' }]),
          part('When does the report start in these two cases?', [[num('no ageing, and the last request comes at ' + nf(end) + ' ms', end + p, [[end, 'Does the last request need the core as well?'], [end + p + need, 'That is when the report is done. When does it start?'], [want * p, 'That is with ageing.']], 'ms'),
            num('round robin from 0 ms on, with slices of ' + p + ' ms', p, [[0, 'Who stands in front of the report at 0 ms?'], [2 * p, 'Where does the second request join the queue?'], [want * p, 'That is with ageing. Are there numbers in round robin?']], 'ms')]],
            { why: 'Without ageing, the report has to wait for the end of the storm. In round robin, new requests join the queue behind the report, so they cannot pass it.' })
        ]
      };
    }
  });

  // ---------- question 6: from the row back to the rule ----------
  // Each of the six rules is behind 30 of the 180 logs
  var RULES = ['first come, first served', 'round robin, slices of 1 ms', 'round robin, slices of 2 ms', 'round robin, slices of 3 ms', 'round robin, slices of 4 ms', 'the smallest number is next'];
  var TRIOS = [[0, 2, 4], [1, 3, 5], [0, 1, 3], [2, 4, 5], [0, 3, 5], [1, 2, 4], [0, 1, 5], [2, 3, 4], [0, 2, 5], [1, 3, 4], [0, 4, 5], [1, 2, 3], [0, 1, 2], [3, 4, 5], [0, 1, 4], [2, 3, 5], [0, 2, 3], [1, 4, 5], [0, 3, 4], [1, 2, 5]];
  kind('A1.3.3', {
    id: 'rule', q: 6, land: 2, form: 'Gostan', tag: 'backwards', keeps: 'four processes, ready at 0 ms', list: range(0, 60),
    make: function (r, item) {
      var jobs, all, ok, logs = r.shuffle(TRIOS[item % 20]), anew, fourth, names = ['A', 'B', 'C', 'D'];
      do {
        var first = r.shuffle([1, 2, 3, 4]);
        jobs = names.map(function (l, i) { return job(l, '', r.int(1, 6), { no: first[i] }); });
        all = [firstCome(jobs)].concat([1, 2, 3, 4].map(function (s) { return turns(jobs, s); }), [byNumber(jobs)]);
        anew = r.shuffle([1, 2, 3, 4]); fourth = byNumber(jobs.map(function (j, i) { return job(j.l, '', j.n, { no: anew[i] }); }));
        ok = all[0].length >= 11 && all[0].length <= 15 && unlike(all.concat([fourth]).map(function (x) { return x.join(''); })) && anew.join('') !== first.join('');
        var placed = names.map(function (l, i) { return fourth.filter(function (x, k) { return !k || fourth[k - 1] !== x; }).indexOf(l) + 1; });
        ok = ok && placed.join('') === anew.join('') && anew.map(function (x, i) { return anew.indexOf(i + 1) + 1; }).join('') !== anew.join('');
      } while (!ok);
      function differs(a, b) { for (var i = 0; i < a.length; i++) if (a[i] !== b[i]) return i; }
      return {
        spec: { jobs: jobs.map(function (j) { return [j.l, j.n, j.no]; }), logs: logs.map(function (k) { return all[k].join(''); }), fourth: fourth.join('') },
        stem: [
          P('A class has written a scheduler that can work by six different rules. In every test, the same four processes are ready at 0 ms, in the order of the table. Switches take no time. Somebody forgot to write the rule beside the logs.'),
          TABLE(['process', 'needs the core for', 'number'], jobs.map(function (j) { return [j.l, j.n + ' ms', String(j.no)]; }))
        ].concat(logs.map(function (k, i) { return ROW(all[k], 'log ' + (i + 1) + (i ? '' : ': one box for each ms, and under it the time at which it begins'), 'chars'); }), [ROW(fourth, 'log 4', 'chars')]),
        parts: [
          part('Logs 1 to 3: the rule of each test', logs.map(function (k, i) {
            return { f: [pick('log ' + (i + 1), RULES, RULES[k], RULES.map(function (t, m) { return m === k ? null : [t, 'Log ' + (i + 1) + ': by that rule, another process would have the core at ' + differs(all[k], all[m]) + ' ms. Play it up to there.']; }))],
              why: 'Log ' + (i + 1) + ': ' + (k === 0 ? 'every process goes on until it is done, and they run in the order of the table.' : k === 5 ? 'every process goes on until it is done, and they run in the order of their numbers.' : 'while others wait, nobody has the core for more than ' + k + ' ms at a time.') };
          })),
          part('Log 4: the smallest number was next again, but the numbers 1 to 4 had been given out again', [[K.seq('the new numbers of A, B, C and D', anew, [[jobs.map(function (j) { return j.no; }), 'Those are the numbers in the table. Which process runs first in log 4?'], [range(1, 5).map(function (x) { return anew.indexOf(x) + 1; }), 'Begin with A: at which place does it run in log 4?'],
            [anew.map(function (x) { return 5 - x; }), 'Who is next, the smallest number or the largest?'], [jobs.map(function (j) { return j.n; }), 'Those are the times that the processes need.']])]],
            { why: 'The order in log 4 is ' + and(range(1, 5).map(function (x) { return names[anew.indexOf(x)]; })) + '. The first one has number 1, and the last one has number 4.' })
        ]
      };
    }
  });

  // ---------- question 7: two queues ----------
  // In 30 of the 60 a picture is taken later, while queue 2 has the core. The process that changes its queue is from queue 1 in 30 and from queue 2 in 30
  var QUICK = [['F', 'focus on a face'], ['L', 'measure the light'], ['S', 'show the picture on the screen'], ['Z', 'move the zoom'], ['B', 'beep when a button is pressed']];
  var SLOW = [['C', 'copy photos to a phone'], ['T', 'make small copies of all the photos'], ['W', 'write a film clip to the card'], ['D', 'sort the photos by date'], ['N', 'number the photos anew']];
  var ONE = ['move to the next line of the menu', 'put a frame round the smile that it finds', 'switch the flash on at the right moment', 'show the seconds while a clip is filmed', 'make the screen brighter in the sun', 'stop the clip when the button is pressed again', 'turn the picture when the camera is turned'];
  var TWO = ['look for blurred photos in the whole album', 'write a second copy of every photo', 'count the photos of the last year', 'send the album to a computer at home', 'look for an update', 'make a film from 200 photos', 'search the card for damaged files'];
  var QUEUES = ['queue 1', 'queue 2'];
  kind('A1.3.3', {
    id: 'lines', q: 7, land: 2, form: 'Like that also can?', tag: 'the lines', keeps: 'turns, and first come', list: range(0, 60),
    make: function (r, item) {
      var late = item % 2 === 1, fromOne = Math.floor(item / 2) % 2 === 0, jobs, row, moved, it, one, two, ok, asked, n1 = late ? 2 : 2 + Math.floor(item / 4) % 2;
      do {
        one = r.sample(QUICK, n1).map(function (x) { return job(x[0], x[1], r.int(1, 3)); });
        two = r.sample(SLOW, 2).map(function (x) { return job(x[0], x[1], r.int(2, 5), { q: 2 }); });
        jobs = r.shuffle(one.concat(two));
        if (late) jobs.push(job('P', 'take a picture', r.int(1, 2), { at: r.int(3, 9) }));
        row = twoQueues(jobs); it = r.pick(fromOne ? one : two);
        moved = twoQueues(jobs.map(function (j) { return job(j.l, j.name, j.n, { at: j.at, q: j === it ? 3 - j.q : j.q }); }));
        asked = [r.pick(one.filter(function (j) { return j !== it; })), it];
        var open = one.concat(two).filter(function (j) { return row[0] !== j.l || j.n > 1; });
        ok = row.length >= 9 && row.length <= 14 && one.some(function (j) { return j.n > 1; }) && waits(row, it) !== waits(moved, it) && waits(row, asked[0]) !== waits(row, it) && open.length >= 3;
        if (late) { var p = jobs[jobs.length - 1], on = jobs.filter(function (j) { return j.l === row[p.at - 1]; })[0]; ok = ok && on.q === 2 && done(row, on) > p.at && start(moved, p) === p.at; }   // the text says that P gets the core at once, and that holds after the move too
      } while (!ok);
      var alone = jobs.filter(function (j) { return j.q === 2; });
      function wait(x, j, label, more) { return num(label, waits(x, j) * 10, [[done(x, j) * 10, j.l + ': that is when it is done. How long does it need the core itself?'], [start(x, j) * 10, j.l + ': does it keep the core until it is done?'], [waits(x, j), j.l + ': in ms, please. One letter is 10 ms.']].concat(more || []), 'ms'); }
      var pool = [2, 1, 3, 2][item % 4], works = r.shuffle(r.sample(ONE, pool).concat(r.sample(TWO, 4 - pool))), flat = turns(jobs, 1);
      return {
        spec: { jobs: jobs.map(function (j) { return [j.l, j.n, j.at, j.q]; }), waits: asked.map(function (j) { return j.l; }), moves: it.l, works: works },
        stem: [
          P('A digital camera has one core and two queues. Queue 1 uses round robin with slices of 10 ms. Queue 2 works first come, first served, and gets the core only while queue 1 is empty. In each queue, the order is that of the table. A switch takes no time.'),
          TABLE(['process', 'queue', 'needs', 'ready at'], jobs.map(function (j) { return [j.l, String(j.q), j.n * 10 + ' ms', j.at * 10 + ' ms']; })),
          P(listed(jobs)),
          P((late ? 'When process P comes into queue 1, it gets the core at once, and the process of queue 2 goes on later. ' : '') + 'In a row, one letter stands for 10 ms, such as AABC.')
        ],
        parts: [
          part('The row', [{ f: [rowBox('the row', row, [[flat, 'Queue 2 gets the core only while queue 1 is empty. Who is in queue 1?'], [twoQueues(jobs.map(function (j) { return job(j.l, '', j.n, { at: j.at, q: 3 - j.q }); })), 'Which of the two queues goes first?'], [firstCome(jobs), 'Queue 1 has slices of 10 ms. How many letters is that?'],
            [firstCome(one.concat(alone, late ? [jobs[jobs.length - 1]] : [])), 'Queue 1 has slices of 10 ms. How many letters is that?'], late ? [twoQueues(jobs.map(function (j) { return job(j.l, '', j.n, { at: 0, q: j.q }); })), 'When is P ready?'] : null])], why: 'The pieces are ' + runs(row).join(', ') + '.' },
            { f: asked.map(function (j) { return wait(row, j, j.l + ' waits'); }), why: asked.map(function (j) { return j.l + ' is done at ' + done(row, j) * 10 + ' ms and needs ' + j.n * 10 + ' ms itself.'; }).join(' ') }]),
          part('The maker puts ' + it.l + ' into queue ' + (3 - it.q) + '. All the rest stays the same', [[wait(moved, it, it.l + ' now waits', [[waits(row, it) * 10, 'That is in queue ' + it.q + '. Write the new row.']])]],
            { why: 'The new row is ' + moved.join('') + '. ' + it.l + ' waits ' + Math.abs(waits(moved, it) - waits(row, it)) * 10 + ' ms ' + (waits(moved, it) > waits(row, it) ? 'longer' : 'less') + '.' }),
          part('Queue 1 is for short work that somebody waits for. Queue 2 is for long work that can wait', [works.map(function (w) {
            var quick = ONE.indexOf(w) >= 0;
            return pick(w, QUEUES, QUEUES[quick ? 0 : 1], [[QUEUES[quick ? 1 : 0], quick ? 'Would the person with the camera notice a delay of a second here?' : 'Is this short, and does somebody hold the camera and wait for it?']]);
          })], { why: 'What the person sees or hears at once goes into queue 1. Work on many files goes into queue 2.' })
        ]
      };
    }
  });

  // ---------- question 9: how long should a slice be? ----------
  // The longest slice that keeps the promise is the shortest of the three in 20 questions, the one in the middle in 25 and the longest in 15
  var SHARE = { 1: [[1, 50], [3, 25], [4, 20], [9, 10], [19, 5], [24, 4], [49, 2], [99, 1]], 2: [[2, 50], [6, 25], [8, 20], [18, 10], [38, 5], [48, 4], [98, 2], [198, 1]], 5: [[5, 50], [15, 25], [20, 20], [45, 10], [95, 5], [120, 4], [245, 2]], 10: [[10, 50], [30, 25], [40, 20], [90, 10], [190, 5], [240, 4], [490, 2]] };
  kind('A1.3.3', {
    id: 'slice', q: 9, land: 3, form: 'Why like that?', tag: 'the scale', keeps: 'round robin on one core', list: range(0, 60),
    make: function (r, item) {
      var best = [0, 1, 1, 2, 0, 1, 1, 2, 0, 1, 2, 0][item % 12], s = [1, 2, 5, 10][Math.floor(item / 12) % 4], all = SHARE[s], three, users, limit, ok, fit;
      do {
        three = [r.pick(all.slice(0, 3)), r.pick(all.slice(3, 5)), r.pick(all.slice(5))]; users = r.pick([11, 13, 16, 21, 25, 26, 31, 41]);
        limit = r.pick([50, 100, 200, 250, 300, 400, 500, 800, 1000, 1500, 2000, 3000, 5000, 10000, 20000]);
        fit = three.filter(function (x) { return (users - 1) * x[0] <= limit; });
        ok = fit.length === best + 1 && (users - 1) * fit[fit.length - 1][0] + users * s <= limit && users * fit[fit.length - 1][0] !== limit && Math.floor(limit / fit[fit.length - 1][0]) + 1 > users && Math.floor(limit / fit[fit.length - 1][0]) < 1000;
      } while (!ok);
      var others = users - 1, chosen = fit[fit.length - 1], most = Math.floor(limit / chosen[0]) + 1;
      var all3 = three.map(function (x) { return nf(x[0]) + ' ms'; });
      return {
        spec: { users: users, 'switch': s, slices: three.map(function (x) { return x[0]; }), promise: limit },
        stem: [
          P('In an early time-sharing computer, one core works for ' + users + ' people. Each of them types at a typewriter of their own, and all of them have work for the core all the time. They get time slices in turn. A context switch takes ' + s + ' ms.'),
          P('Three lengths of a slice are tried: ' + and(all3) + '. Everybody uses the whole slice.')
        ],
        parts: [
          part('From the end of one slice until the next slice of the same person. Leave the switches out', [[].concat(three.map(function (x, i) {
            return num('slices of ' + all3[i], others * x[0], [[users * x[0], all3[i] + ': does a person also wait for their own slice?'], [x[0], all3[i] + ': how many others come before the next slice?'], [others * x[0] + users * s, all3[i] + ': the switches are left out here.']], 'ms');
          }))], { why: others + ' others come in between: ' + three.map(function (x) { return others + ' × ' + nf(x[0]) + ' = ' + nf(others * x[0]); }).join(', ') + '.' }),
          part('The part of the time that goes to switches: the switch, divided by the slice and the switch together', [[].concat(three.map(function (x, i) {
            return num('slices of ' + all3[i], x[1], [[x[1] / 100, all3[i] + ': that is a fraction. What is it in per cent?'], [Math.round(s / x[0] * 1000) / 10, all3[i] + ': divide by the slice and the switch together.'], [100 - x[1], all3[i] + ': that is the part that does work.']], '%');
          }))], { why: three.map(function (x) { return s + ' ÷ (' + nf(x[0]) + ' + ' + s + ') = ' + x[1] + '%'; }).join(', ') + '.' }),
          part('Everybody should get the core again within ' + nf(limit) + ' ms. Leave the switches out here too', [
            { f: [num('the longest of the three slices that keeps the promise', chosen[0], three.filter(function (x) { return x !== chosen; }).map(function (x) { return [x[0], fit.indexOf(x) >= 0 ? 'That keeps the promise. Does a longer one keep it as well?' : 'How long does a person wait then?']; }), 'ms')], why: 'With ' + nf(chosen[0]) + ' ms a person waits ' + nf(others * chosen[0]) + ' ms.' + (best < 2 ? ' With the next longer one it is ' + nf(others * three[best + 1][0]) + ' ms, and that is too long.' : ' The shorter ones keep the promise too, but they lose more time to switches.') },
            { f: [num('with this slice, the largest number of people for whom it can be kept', most, [[most - 1, 'That many others. Who else uses the computer?'], [users, 'That is how many there are now. Is there room for more?']])], why: nf(limit) + ' ÷ ' + nf(chosen[0]) + ' ' + (limit % chosen[0] ? 'is a little more than ' + nf(most - 1) : '= ' + nf(most - 1)) + '. So ' + nf(most - 1) + ' others may come in between, and with the person who waits that makes ' + nf(most) + '.' }]),
          part('One second of the core', [[num('with this slice, the switches take', chosen[1] * 10, [[chosen[1], 'That is the number of per cent. How many ms are in a second?'], [s, 'That is one switch. How many of them fit into a second?'], [1000 - chosen[1] * 10, 'That is the time for work.']], 'ms')]], { why: chosen[1] + '% of 1,000 ms is ' + chosen[1] * 10 + ' ms.' })
        ]
      };
    }
  });
});
