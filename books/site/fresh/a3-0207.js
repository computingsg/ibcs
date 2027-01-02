/* The fresh questions of unit A3.2.7, when to denormalize. Only the page of this unit loads this script: see "Fresh questions" in site/README.md.
   This unit prints no code. tools/fresh/a3_0207.py answers each question again: it builds the tables, reads the screens row by row and
   plays the steps and the hours, and it counts what it meets on the way.
   As on the pages, a row that is found by its key counts as one row. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, seq = K.seq, P = K.P, TABLE = K.TABLE, range = K.range, nf = K.nf;
  K.listings('A3.2.7', {}, {});

  function until(f) { var tries = 0, x; do { x = f(); tries += 1; if (tries > 60000) throw new Error('no question after 60,000 tries'); } while (!x); return x; }
  function others(all, right) { return all.filter(function (x) { return x !== right; }); }
  function has(a, x) { return a.indexOf(x) >= 0; }
  function and(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function mono(t) { return '`' + t + '`'; }
  function DB(items) { return { t: 'db', items: items }; }
  function REL(name, cols) { return { p: 'rel', name: name, cols: cols }; }
  function clock(m) { return Math.floor(m / 60) + ':' + (m % 60 < 10 ? '0' : '') + m % 60; }

  // ---------- question 1: a line of a screen comes from three tables, and some of its columns are copied into the first ----------
  // main: the table with one row for each line. one and two: a table, its key, its other columns, and the words for one of its rows
  var SCREENS = [
    { say: 'A boatyard has a screen at its gate, with one line for each job.', main: ['Job', '_job_no'], many: 'jobs',
      one: ['Boat', 'boat_no', ['colour', 'length'], 'another boat'], two: ['Dock', 'dock_no', ['pier', 'crane'], 'another dock'] },
    { say: 'A workshop cleans chandeliers. Its screen has one line for each piece of work.', main: ['Work', '_work_no'], many: 'pieces of work',
      one: ['Chandelier', 'chandelier_no', ['arms', 'weight'], 'another chandelier'], two: ['Hook', 'hook_no', ['hall', 'height'], 'another hook'] },
    { say: 'Narrowboats on a canal are for hire. The screen in the office has one line for each trip.', main: ['Trip', '_trip_no'], many: 'trips',
      one: ['Narrowboat', 'boat_no', ['beds', 'colour'], 'another boat'], two: ['Lock', 'lock_no', ['village', 'opens_at'], 'another lock'] }
  ];
  kind('A3.2.7', {
    id: 'copied', q: 1, land: 1, form: 'Zhng it', tag: 'two more columns are copied', keeps: 'the screen and its lines', list: range(0, 60),
    make: function (r, item) {
      var s = SCREENS[Math.floor(item / 3) % 3], n = r.int(7, 32);
      var it = until(function () {
        var shown = [s.one, s.two].map(function (t) { return r.sample(t[2], r.int(1, 2)); }).map(function (c, i) { return [s.one, s.two][i][2].filter(function (x) { return has(c, x); }); });
        var copied = shown.map(function (c) { return c.filter(function () { return r.bool(0.6); }); });
        var need = [0, 1].filter(function (i) { return shown[i].some(function (c) { return !has(copied[i], c); }); });
        if (need.length !== item % 3 || !(copied[0].length + copied[1].length) || shown[0].length + shown[1].length < 3) return null;
        return { shown: shown, copied: copied, need: need };
      });
      var T = [s.one, s.two], M = s.main[0], all = it.shown[0].concat(it.shown[1]), now = it.copied[0].concat(it.copied[1]), right = n * (1 + it.need.length);
      var keys = [s.main[1], s.one[1] + '*', s.two[1] + '*'];
      var cells = function (i) { // the row gets another boat, dock, hook ...: its key is written, and what was copied from there
        var c = it.copied[i].length, o = it.copied[1 - i].length, lead = T[i][3].charAt(0).toUpperCase() + T[i][3].slice(1) + ': ', thing = T[i][3].replace('another ', '');
        return num(T[i][3], 1 + c, [
          c === 1 ? [1, lead + 'its number is one cell. What else in this row says something about the ' + thing + '?'] : null,
          c ? [c, lead + 'those are the copies. Which cell says which ' + thing + ' it is?'] : null,
          c ? [1, lead + 'which of the copied columns say something about the ' + thing + '?'] : null,
          [1 + c + o, lead + 'does each copied column say something about the ' + thing + '?'],
          [1 + o, lead + 'which of the copied columns say something about the ' + thing + '?'],
          [1 + it.shown[i].length, lead + 'which of these columns stand in ' + M + ' now?']
        ]);
      };
      return {
        spec: { lines: n, main: M, tables: T.map(function (t) { return [t[0], t[1], t[2]]; }), shown: it.shown, copied: it.copied },
        stem: [
          P(s.say + ' A line shows ' + and(all.map(mono)) + '.'),
          DB([REL(M, keys), REL(s.one[0], ['_' + s.one[1]].concat(s.one[2])), REL(s.two[0], ['_' + s.two[1]].concat(s.two[2]))]),
          P('Today there are ' + n + ' ' + s.many + '. For each row of ' + M + ' the machine finds one row of ' + s.one[0] + ' and one of ' + s.two[0] + ', by their keys. Then a helper copies ' + and(now.map(mono)) + ' into ' + M + ' as well:'),
          DB([REL(M, keys.concat(now))]),
          P('The machine looks only into the tables that it needs for a line.')
        ],
        parts: [
          part('How many rows does the machine look at for one reading of the screen?', [
            [num('before the copies', 3 * n, [[n, 'That is ' + M + ' alone. From where do the columns of a line come?'], [2 * n, 'How many tables does one line need?'], [3, 'That is one line. How many lines has the screen?'], [n * all.length, 'Count rows, not columns.']])],
            [num('with the copies', right, [
              [3 * n, 'Go through the columns of a line one by one. In which table does the machine find each of them now?'],
              [2 * n, it.need.length ? 'For each of the two other tables: do all its columns that a line shows stand in ' + M + ' now?' : 'Go through the columns of a line one by one. In which table does the machine find each of them now?'],
              [n, 'Does every column of a line stand in ' + M + ' now?'],
              [n * (1 + all.length - now.length), 'Count rows, not columns. Two columns of one row are found together.']])]
          ], { show: [TABLE(['column of a line', 'the machine finds it now in'], all.map(function (c) { return [mono(c), has(now, c) ? M : has(it.shown[0], c) ? s.one[0] : s.two[0]]; }))] }),
          part('In one row of ' + M + ' the number of the ' + T[0][3].slice(8) + ' is corrected, in another row the number of the ' + T[1][3].slice(8) + '. How many cells of the row have to be written each time, with the copies?', [[cells(0), cells(1)]], { why: 'The key, and each column that was copied from the same table.' })
        ]
      };
    }
  });

  // ---------- question 2: how many changes use up what the copies save ----------
  var NICK = ['Soup Bowl', 'Left Ear', 'Coat Button', 'Old Boot', 'Frying Pan', 'Bottle Cap', 'Broken Plate', 'Sleepy Eye', 'Door Knob', 'Egg Cup', 'Bath Plug', 'Flat Hat'];
  kind('A3.2.7', {
    id: 'gain', q: 2, land: 1, form: 'Predict', tag: 'how often the original changes', keeps: 'what the copies save in a day', list: range(0, 60),
    make: function (r, item) {
      var pays = item % 2 === 0, size = 2 + Math.floor(item / 2) % 4;      // size: the photos of the crater that the question is about
      var it = until(function () {
        var n = r.int(size + 4, size + 7), reads = r.int(3, 14), gain = n * reads;
        if (gain % size || n > 11) return null;
        var even = gain / size, busy = Math.round(even * (pays ? 0.5 + 0.35 * r.next() : 1.15 + 0.5 * r.next()));
        if (busy < 3 || busy === even || (busy < even) !== pays) return null;
        var craters = r.sample(range(1, 10), 4).sort(), one = r.pick(craters), rest = others(craters, one), of = range(0, size).map(function () { return one; });
        rest.forEach(function (c) { of.push(c); });
        while (of.length < n) of.push(r.pick(rest));
        if (rest.some(function (c) { return of.filter(function (x) { return x === c; }).length === size && r.bool(0.6); })) return null;
        var nick = r.sample(NICK, 4), no = r.int(101, 480), rows = r.shuffle(of).map(function (c) { no += r.int(1, 9); return [no, c, nick[craters.indexOf(c)]]; });
        return { n: n, reads: reads, gain: gain, even: even, busy: busy, one: one, rows: rows };
      });
      var more = it.busy * size;
      return {
        spec: { rows: it.rows, reads: it.reads, crater: it.one, busy: it.busy },
        stem: [
          P('A team looks for a place to land on the Moon. Its list has one line for each photo, with the nickname of the crater. The nicknames stand in Crater, and they are copied into Photo:'),
          DB([REL('Crater', ['_crater_no', 'nickname']), { p: 'table', name: 'Photo', cols: ['_photo_no', 'crater_no*', 'nickname'], rows: it.rows }]),
          P('The list is read ' + it.reads + ' times a day. Each time the copies save ' + it.n + ' rows, one for each photo. That is ' + it.gain + ' rows in a day. A row that is written counts like a row that is looked at.')
        ],
        parts: [
          part('Crater ' + it.one + ' gets another nickname. How many rows have to be written, in both tables together?', [[num('rows', 1 + size, [
            [size, 'Is there one more place where this nickname stands?'], [1, 'That is the row in Crater. Where else does the nickname stand?'],
            [it.n + 1, 'Does every photo show crater ' + it.one + '?'], [it.n, 'Does every photo show crater ' + it.one + '?'], [2, 'Go down the column ' + mono('crater_no') + ', photo by photo.']])]], { why: 'One row in Crater, and ' + size + ' in Photo.' }),
          part('Without the copies, such a change writes one row. How many of these changes in one day use up the ' + it.gain + ' rows?', [[num('changes', it.even, [
            [Math.floor(it.gain / (size + 1)), 'One of the rows is written without the copies as well. Count only what the copies add.'], [Math.ceil(it.gain / (size + 1)), 'One of the rows is written without the copies as well. Count only what the copies add.'], [it.gain, 'How many rows do the copies add to one change?'],
            [it.reads, 'That is how often the list is read.'], [it.gain * size, 'Each change uses up a few of the rows. How many times is that possible?']])]], { why: it.gain + ' ÷ ' + size + ' = ' + it.even + '.' }),
          part('One day the team cannot agree. Crater ' + it.one + ' gets ' + it.busy + ' new nicknames, one after the other.', [[
            num('rows that the copies add on that day', more, [[it.busy * (size + 1), 'Rows that the copies add: one row of each change is written without them as well.'], [it.busy, 'Rows that the copies add: each change writes more than one of them.'], [it.gain, 'Rows that the copies add: that is what they save.']]),
            pick('the copies pay on that day', ['yes', 'no'], pays ? 'yes' : 'no', [[pays ? 'no' : 'yes', 'The copies pay: which is more on that day, what they save or what they add?']])]], { why: nf(more) + (pays ? ' is less than ' : ' is more than ') + it.gain + '.' })
        ]
      };
    }
  });

  // ---------- question 3: two plans for one screen, read at different times ----------
  var EVERY = [2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 30];
  var CARRY = [[['road'], 2], [['channel'], 2], [['road', 'channel'], 1]];      // what plan 2 copies, and the rows that a line then needs
  kind('A3.2.7', {
    id: 'often', q: 3, land: 2, form: 'Like that also can?', tag: 'how often it is read', keeps: 'one line for each snow plough', list: range(0, 60),
    make: function (r, item) {
      var first = item % 2 === 0, odd = item % 4 === 3;      // first: plan 1 looks at fewer rows. odd: plan 2 is read more often and still looks at fewer
      var it = until(function () {
        var n = r.int(5, 24), x = r.pick(EVERY), y = r.pick(EVERY), c = r.pick(CARRY), a = 3 * n * 3600 / x, b = c[1] * n * 3600 / y, q = a / b;
        if (x === y || a % 1 || b % 1 || a === 3600 || b === 3600 || (a < b) !== first || q > 2.6 || q < 0.38 || (q > 0.85 && q < 1.18)) return null;
        if ((y < x) !== (first || odd)) return null;
        return { n: n, x: x, y: y, c: c, a: a, b: b };
      });
      var late = first ? it.x : it.y, name = first ? 'plan 1' : 'plan 2';
      var count = function (p, rows, every, right) {
        var lead = 'Plan ' + p + ': ', reads = 3600 / every;
        return num('plan ' + p, right, [
          [3 * it.n * reads, lead + 'which table does a line not need any more?'], [it.n * reads, lead + 'that is Plough alone. What else does a line need?'], [2 * it.n * reads, lead + 'how many rows does the machine look at for one line?'],
          [rows * it.n, lead + 'that is one reading. How many readings are there in an hour?'], [reads, lead + 'that is the number of readings. How many rows does each of them take?'],
          [rows * it.n * 60 / every, lead + 'an hour has 3,600 seconds.'], [rows * it.n * every, lead + 'a longer wait makes fewer readings, not more.'], [rows * reads, lead + 'that is one line. How many lines has the screen?']]);
      };
      return {
        spec: { ploughs: it.n, every: [it.x, it.y], copies: it.c[0] },
        stem: [
          P('It snows. A screen in the depot has one line for each of the ' + it.n + ' snow ploughs of a town: the road that it clears, and the channel of the driver’s radio.'),
          DB([REL('Plough', ['_plough_no', 'road_no*', 'driver_no*']), REL('Road', ['_road_no', 'road', 'length']), REL('Driver', ['_driver_no', 'channel'])]),
          P('For each line the machine looks at one row of Plough, and at one row of Road and one of Driver if the line needs something from there. There are two plans:'),
          TABLE(['plan', 'copied into Plough', 'the screen is read'], [['1', 'nothing', 'every ' + it.x + ' seconds'], ['2', and(it.c[0].map(mono)), 'every ' + it.y + ' seconds']])
        ],
        parts: [
          part('How many rows does the machine look at in one hour? Count the reading only, not the writing.', [[count(1, 3, it.x, it.a)], [count(2, it.c[1], it.y, it.b)]],
            { show: [TABLE(['plan', 'rows for a line', 'rows for a reading', 'readings in an hour', 'rows in an hour'], [['1', '3', String(3 * it.n), nf(3600 / it.x), nf(it.a)], ['2', String(it.c[1]), String(it.c[1] * it.n), nf(3600 / it.y), nf(it.b)]])] }),
          part('Which plan looks at fewer rows? A plough is sent to another road directly after a reading. After how many seconds does the screen show it, with that plan?', [[
            pick('the plan', ['plan 1', 'plan 2'], name, [[first ? 'plan 2' : 'plan 1', 'The plan: compare your two numbers for one hour.']]),
            num('seconds', late, [[first ? it.y : it.x, 'Seconds: how often is the screen read with the plan that looks at fewer rows?'], [late / 2, 'Seconds: the change comes directly after a reading. When is the next one?'], [0, 'Seconds: does the screen ask the tables all the time?']])]], { why: 'The next reading comes ' + late + ' seconds later.' })
        ]
      };
    }
  });

  // ---------- question 4: one of two places is corrected ----------
  var LICHEN = ['Map lichen', 'Wolf lichen', 'Cup lichen', 'Dog lichen', 'Beard lichen', 'Shield lichen', 'Orange lichen', 'Reindeer lichen', 'Script lichen', 'Wall lichen'];
  // what can happen to the rows of the kind. Each gives the new numbers of old and of new names
  var WHEN = ['step 3', 'step 5', 'step 7', 'not yet'];
  kind('A3.2.7', {
    id: 'places', q: 4, land: 2, form: 'Trace', tag: 'one of two places is corrected', keeps: 'one name in two tables', list: range(0, 60),
    make: function (r, item) {
      var end = [0, 1, 2, 3, 1, 2, 3, 2, 0, 2][item % 10];
      var it = until(function () {
        var kinds = r.sample(range(1, 10), 3).sort(), names = r.sample(LICHEN, 4), k = r.pick(kinds), was = names[kinds.indexOf(k)], is = names[3], n = r.int(1, 4), no = r.int(11, 60);
        var of = range(0, n).map(function () { return k; }).concat(range(0, r.int(3, 4)).map(function (i) { return others(kinds, k)[i % 2]; }));
        var rows = r.shuffle(of).map(function (x) { no += r.int(1, 6); return [no, x, names[kinds.indexOf(x)]]; }), now = rows.map(function (x) { return x.slice(); }), steps = [], seen = [], words = [], fixed = 0;
        var count = function (name) { return now.filter(function (x) { return x[2] === name; }).length; };
        var types = r.sample(['N', 'N', 'L', 'D', 'D', 'H', 'H', 'R', 'O'], 3);
        seen.push([count(was), count(is)]);
        for (var i = 0; i < 3; i += 1) {
          var t = types[i], old = now.filter(function (x) { return x[2] === was; }), other = now.filter(function (x) { return x[1] !== k; }), row = null;
          if (t === 'N' || t === 'L') { no += r.int(1, 6); row = [no, k, t === 'N' ? is : was]; now.push(row); words.push('Sample ' + no + ' comes in. It is of kind ' + k + '. ' + (t === 'N' ? 'Its name is taken from Kind.' : 'Its name is typed from the old label on the box: ' + was + '.')); }
          if (t === 'D' || t === 'H' || t === 'O') {
            if (!(t === 'O' ? other : old).length) return null;
            row = r.pick(t === 'O' ? other : old);
            if (t === 'H') { row[2] = is; words.push('Somebody writes ' + is + ' into the row of sample ' + row[0] + '.'); }
            else { now = now.filter(function (x) { return x !== row; }); words.push('Sample ' + row[0] + ' goes to another museum. Its row is deleted.'); }
          }
          if (t === 'R') { now.forEach(function (x) { if (x[1] === k) x[2] = is; }); words.push('All names in Sample are written again from Kind.'); }
          steps.push([t, row ? row[0] : 0]);
          seen.push([count(was), count(is)]);
        }
        var ok = [1, 2, 3].filter(function (j) { return seen[j][0] === 0; })[0];
        if ((ok || 4) !== end + 1 || (end !== 0 && seen[1][0] === seen[2][0] && seen[1][1] === seen[2][1])) return null;
        return { k: k, was: was, is: is, n: n, rows: rows, types: types, words: words, steps: steps, seen: seen };
      });
      var mark = function (i) { // the reading in step 2, 4 or 6
        var s = 2 * i + 2, a = it.seen[i], b = i ? it.seen[i - 1] : [0, it.n], L = function (w) { return 'Step ' + s + ', ' + w + ': '; };
        var see = i ? 'what did step ' + (s - 1) + ' do to the rows of Sample?' : 'which table does the list read, and which one was corrected?';
        var near = function (x, w) { return [b[x], x ? a[1] + a[0] : 0, a[x] + 1, a[x] - 1].filter(function (v) { return v >= 0; }).map(function (v) { return [v, L(w) + see]; }); };
        return [num('step ' + s + ': ' + it.was, a[0], near(0, it.was)), num('step ' + s + ': ' + it.is, a[1], near(1, it.is))];
      };
      var story = ['The name of kind ' + it.k + ' is corrected in Kind: ' + it.was + ' becomes ' + it.is + '.', 'The list is read.', it.words[0], 'The list is read.', it.words[1], 'The list is read.', it.words[2]];
      return {
        spec: { kind: it.k, was: it.was, is: it.is, rows: it.rows, steps: it.steps },
        stem: [
          P('A museum collects lichens. The name of each kind stands in Kind, and it is copied beside each sample. The list in the hall shows every row of Sample, with the name that stands there.'),
          DB([REL('Kind', ['_kind_no', 'name']), { p: 'table', name: 'Sample', cols: ['_sample_no', 'kind_no*', 'name'], rows: it.rows }]),
          P('Seven things happen in this order:'),
          TABLE(['step', 'what happens'], story.map(function (x, i) { return [String(i + 1), x]; }))
        ],
        parts: [
          part('How many lines of the list say each of the two names? One mark for each reading.', [mark(0), mark(1), mark(2)],
            { show: [TABLE(['step', it.was, it.is], [0, 1, 2].map(function (i) { return [String(2 * i + 2), String(it.seen[i][0]), String(it.seen[i][1])]; }))] }),
          part('After which step does every row of Sample agree with Kind again? Give the first such step.', [[pick('the first step', WHEN, WHEN[end], others(range(0, 4), end).map(function (w) { return [WHEN[w], w < end ? 'Is there still a row in Sample that says ' + it.was + ' then?' : 'Go back step by step. Was every row right before that?']; }))]])
        ]
      };
    }
  });

  // ---------- question 5: the original, and a copy that is written again at fixed hours ----------
  var PATTERN = ['wrong right', 'wrong wrong', 'right right', 'before wrong', 'before right'];
  kind('A3.2.7', {
    id: 'late', q: 5, land: 2, form: 'Why like that?', tag: 'two sentences in the plan', keeps: 'one original, and one copy', list: range(0, 60),
    make: function (r, item) {
      var pattern = PATTERN[item % 5];
      var it = until(function () {
        var every = r.pick([2, 3, 4, 6, 8]), from = r.int(0, every - 1), runs = range(0, 24).filter(function (h) { return h >= from && (h - from) % every === 0; }).map(function (h) { return 60 * h; });
        var m = function (lo, hi) { return 5 * r.int(Math.ceil(lo / 5), Math.floor(hi / 5)); };
        var next = function (t) { return runs.filter(function (x) { return x > t; })[0]; };
        var at = m(380, 1150), a = r.int(1, 4), b = r.int(a + 1, 5), fix = next(at);
        if (!fix || at % 60 === 0 || fix - at < 25 || has(runs, at)) return null;
        var reads = range(0, 4).map(function () { return m(at - 120, Math.min(1430, fix + 240)); }).sort(function (x, y) { return x - y; });
        var old = reads.filter(function (t) { return t > at && t < fix; }).length, gaps = reads.every(function (t, i) { return t !== at && !has(runs, t) && (!i || t - reads[i - 1] >= 20); });
        if (!gaps || reads[0] > at || reads[3] < fix || old !== 1 + item % 2) return null;      // one reading before the change, one after the copy is right again
        // another day: somebody writes into the copy only
        var at2 = m(420, 1080), fix2 = next(at2), was = r.int(1, 5), typed = r.pick(others([1, 2, 3, 4, 5], was)), t1, t2;
        if (!fix2 || has(runs, at2) || fix2 - at2 < 40) return null;
        var p = pattern.split(' '), when = function (w) { return w === 'before' ? m(at2 - 150, at2 - 15) : w === 'wrong' ? m(at2 + 10, fix2 - 10) : m(fix2 + 10, Math.min(1430, fix2 + 300)); };
        t1 = when(p[0]); t2 = when(p[1]);
        if (!(t2 - t1 >= 15) || t2 > 1430 || has(runs, t1) || has(runs, t2)) return null;
        return { every: every, from: from, runs: runs, at: at, a: a, b: b, fix: fix, reads: reads, old: old, at2: at2, was: was, typed: typed, asks: [t1, t2] };
      });
      var v = r.int(1, 6), hut = r.int(11, 39), wait = it.fix - it.at, last = it.runs.filter(function (x) { return x < it.at; }).pop(), p2 = it.asks.map(function (t) { var run = it.runs.filter(function (x) { return x > it.at2 && x < t; }).length; return t < it.at2 || run ? it.was : it.typed; });
      var hhmm = Math.floor(it.fix / 60) * 100 - (Math.floor(it.at / 60) * 100 + it.at % 60);      // the clock times taken away from each other as if an hour had 100 minutes
      return {
        spec: { from: it.from, every: it.every, at: it.at, levels: [it.a, it.b], reads: it.reads, copy: [it.at2, it.was, it.typed], asks: it.asks },
        stem: [
          P('The danger of avalanches has five levels, from 1 to 5. The level of each valley stands in Valley: that is the original. It is copied into Hut, because the screens of the huts are read all day.'),
          DB([REL('Valley', ['_valley_no', 'level']), REL('Hut', ['_hut_no', 'valley_no*', 'level'])]),
          P('The plan says: “At ' + clock(60 * it.from) + ' and then every ' + it.every + ' hours, all levels in Hut are written again from Valley.”')
        ],
        parts: [
          part('At ' + clock(it.at) + ' the level of valley ' + v + ' goes from ' + it.a + ' to ' + it.b + ' in Valley. For how many minutes does Hut still say ' + it.a + '?', [[num('minutes', wait, [
            [60 * it.every, 'That is the time between two writings. When does the next one come after ' + clock(it.at) + '?'], [last == null ? null : it.at - last, 'That is the time since the last writing. When does the next one come?'],
            [wait + 60 * it.every, 'Is there a writing before that one?'], [hhmm, 'An hour has 60 minutes.'], [wait + 60, 'Count the hours once more, from one clock time to the other.'], [wait - 60, 'Count the hours once more, from one clock time to the other.'], [0, 'Who tells Hut that the level in Valley is another one?']])]], { why: 'Hut is written again at ' + clock(it.fix) + '.' }),
          part('On that day, the screen of a hut in valley ' + v + ' is read at ' + and(it.reads.map(clock)) + '. How many of these readings show ' + it.a + ' although Valley already says ' + it.b + '?', [[num('readings', it.old, [
            [it.old + 1, 'Two times count: when Valley changed, and when Hut was written again. Which readings lie between them?'], [4, 'Two times count: when Valley changed, and when Hut was written again. Which readings lie between them?'], [it.old - 1, 'Two times count: when Valley changed, and when Hut was written again. Which readings lie between them?'], [3, 'Two times count: when Valley changed, and when Hut was written again. Which readings lie between them?'], [0, 'Hut does not change together with Valley. When is it written?']])]]),
          part('On another day, both tables say ' + it.was + ' for hut ' + hut + ' in the morning. At ' + clock(it.at2) + ' somebody writes ' + it.typed + ' into the row of this hut and leaves Valley alone. Which level does the screen of the hut show?', [it.asks.map(function (t, i) {
            var right = p2[i], lead = 'At ' + clock(t) + ': ';
            return num('at ' + clock(t), right, others([1, 2, 3, 4, 5], right).map(function (w) { return [w, lead + (w === it.was || w === it.typed ? 'what was written into this row last, before then?' : 'this level is written nowhere on that day.')]; }));
          })], { why: 'The next writing puts the original back, whatever stands in the copy.' })
        ]
      };
    }
  });

  // ---------- question 6: a copy, or a fact of its own ----------
  // what changes in the first place, then two second places that hold the same value: one that has to follow, and one that tells how it was
  var TWICE = [
    ['The speed limit of a road goes down.', ['the limit beside each road, in an app that warns drivers', 'How fast may somebody drive there tomorrow?'], ['the limit on each speeding fine of last year', 'How fast was allowed on the day of the fine?']],
    ['A ticket for a museum costs more from today.', ['the price beside the museum, on a page for visitors', 'What does the next visitor pay?'], ['the price on each receipt of last month', 'What did these visitors pay?']],
    ['A bakery puts less salt into one of its breads.', ['the salt in each bread, in the list for new labels', 'What is in the bread that gets the next label?'], ['the salt in each batch, in the diary of the bakers', 'What went into the dough on that day?']],
    ['A patient is weighed again, and weighs 3 kg less.', ['the weight from which a pump works out the next dose', 'For which weight is the next dose?'], ['the weight beside each dose of last week', 'Why was the dose as large as it was?']],
    ['A concert hall takes out its last row of seats.', ['the number of seats beside each concert to come', 'How many tickets may be sold?'], ['the number of seats beside each concert of last year', 'How full was the hall on that evening?']],
    ['A river gate has to close at a lower level of the water.', ['the level in the table that the motor of the gate reads', 'When does the motor close the gate tonight?'], ['the level beside each night on which the gate closed', 'At which level did the gate close on that night?']],
    ['A dancer needs shoes of a larger size.', ['the size in the list for the next order of shoes', 'Which shoes should come?'], ['the size beside each pair that the dancer has worn', 'How large was that pair?']],
    ['Somebody in a judo club moves up to the green belt.', ['the belt in the list of groups for the next training', 'Who trains together next time?'], ['the belt beside each fight of last season', 'Which belt was worn in that fight?']],
    ['A lighthouse gets another signal: three flashes in place of two.', ['the signal beside the lighthouse, in the charts for the next voyage', 'What will a ship see tonight?'], ['the signal in the diary of a ship, from last winter', 'What did the crew see on that night?']],
    ['A village has 40 people more than before.', ['the number beside the village, in the plan for new wells', 'How many people will need water?'], ['the number in the report on a storm two years ago', 'How many people lived there when the storm came?']],
    ['A vet gets another telephone number.', ['the number beside each pet, in the list of the night helper', 'Whom does the helper reach tonight?'], ['the number beside each call of last month', 'Which number was called on that day?']],
    ['A swimmer is faster than ever before, and has a new best time.', ['the best time of each swimmer, in the list for the next race', 'How fast can this swimmer be?'], ['the best time up to then, beside each race of last year', 'What was the best time on the day of that race?']],
    ['A bridge may carry only lighter lorries from now on.', ['the weight on the sign that drivers see before the bridge', 'Which lorries may cross tonight?'], ['the weight in the report of each test of the bridge', 'What did the bridge have to carry on the day of the test?']]
  ];
  kind('A3.2.7', {
    id: 'second', q: 6, land: 3, form: 'Can or not?', tag: 'what the second place is for', keeps: 'one value in two places', list: range(0, 60),
    make: function (r, item) {
      var yes = [2, 2, 1, 3, 2, 1, 3, 2, 2, 1][item % 10], follow = r.shuffle([0, 1, 2, 3].map(function (i) { return i < yes; }));
      var rows = r.sample(TWICE, 4).map(function (t, i) { return { first: t[0], place: t[follow[i] ? 1 : 2][0], ask: t[follow[i] ? 1 : 2][1], yes: follow[i] }; });
      return {
        spec: { places: rows.map(function (x) { return [x.first, x.place]; }) },
        stem: [
          P('Each of these values stands in two places, and it changes in the first one.'),
          TABLE(['', 'what changes in the first place', 'the second place'], rows.map(function (x, i) { return ['PQRS'.charAt(i), x.first, x.place]; }))
        ],
        parts: [
          part('Must the second place change as well? One mark for each row.', rows.map(function (x, i) {
            var L = 'PQRS'.charAt(i);
            return [pick('row ' + L, ['yes', 'no'], x.yes ? 'yes' : 'no', [[x.yes ? 'no' : 'yes', 'Row ' + L + ': what does somebody want to know there? ' + x.ask]])];
          }), { why: 'A copy has to follow. A note about a day stays as it is, also when the value is another one today.' })
        ]
      };
    }
  });

  // ---------- question 7: does the copy pay? ----------
  // what is copied, then the smallest and the largest number: read in a day, rows saved each time, changed in a day, rows more each time
  var BESIDE = [
    ['the number of free beds of a hospital, copied beside each ambulance', [20, 900], [4, 20], [20, 120], [5, 40]],
    ['the height of the tide, copied beside each berth of a harbour', [10, 400], [10, 60], [24, 96], [20, 120]],
    ['the temperature of a store, copied beside each pallet in it', [5, 300], [50, 200], [24, 144], [100, 500]],
    ['the score of an ice hockey match, copied beside each player', [5, 2000], [10, 40], [5, 12], [20, 40]],
    ['the number of visitors in a palace, copied beside each of its rooms', [20, 900], [10, 40], [200, 900], [10, 60]],
    ['the name of a road, copied beside each of its trees', [2, 60], [50, 400], [1, 2], [200, 900]],
    ['the place of a van, copied beside each parcel that it carries', [100, 3000], [1, 3], [50, 300], [40, 120]],
    ['the gate of a flight, copied beside each passenger', [50, 3000], [1, 3], [1, 5], [100, 300]],
    ['the water level of a lake, copied beside each of its boats for hire', [10, 300], [10, 50], [12, 48], [20, 90]],
    ['the height of the snow on a hill, copied beside each sledge for hire', [10, 400], [10, 60], [6, 48], [30, 150]]
  ];
  function round(v) { return v >= 1000 ? 100 * Math.round(v / 100) : v >= 100 ? 10 * Math.round(v / 10) : v >= 40 ? 5 * Math.round(v / 5) : Math.round(v); }
  kind('A3.2.7', {
    id: 'day', q: 7, land: 3, form: 'Compare', tag: 'how often read, how often changed', keeps: 'one copied column', list: range(0, 60),
    make: function (r, item) {
      var many = [1, 2, 1, 2, 0, 1, 2, 1, 2, 3][item % 10], pays = r.shuffle([0, 1, 2].map(function (i) { return i < many; }));
      var of = function (b) { return round(b[0] * Math.pow(b[1] / b[0], r.next())); };      // as many small numbers as large ones
      var rows = r.sample(BESIDE, 3).map(function (t, i) {
        return until(function () {
          var x = { what: t[0], read: of(t[1]), save: of(t[2]), change: of(t[3]), extra: of(t[4]) }, a = x.read * x.save, b = x.change * x.extra, q = a / b;
          if ((a > b) !== pays[i] || (q > 0.8 && q < 1.25) || q > 12 || q < 0.08 || a === b) return null;
          if (r.bool(0.5) && (x.read > x.change) === pays[i] && (x.save > x.extra) === pays[i]) return null;      // both numbers larger would show it without a calculation
          x.saved = a; x.cost = b; return x;
        });
      });
      var L = function (i) { return 'PQR'.charAt(i); }, good = [0, 1, 2].filter(function (i) { return rows[i].saved > rows[i].cost; }).map(L), right = good.length ? good : ['none'];
      var wrong = [[['none'], 'Compare your two numbers in each row.']];
      [0, 1, 2].forEach(function (i) {
        if (has(good, L(i))) { if (good.length > 1) wrong.push([others(good, L(i)), 'What you have is right. Compare your two numbers in the other rows once more.']); }
        else wrong.push([good.concat(L(i)).sort(), 'Row ' + L(i) + ': which of your two numbers is larger?']);
      });
      wrong.push([['P', 'Q', 'R'], 'Compare your two numbers in each row.']);
      var bad = ['P', 'Q', 'R'].filter(function (x) { return !has(good, x); });
      if (bad.length) wrong.push([bad, 'A copy pays when it saves more rows than it costs.']);
      var which = seq('letters', right, wrong.map(function (w) { return [w[0].slice().sort(), w[1]]; })); which.set = true;
      return {
        spec: { rows: rows.map(function (x) { return [x.read, x.save, x.change, x.extra]; }) },
        stem: [
          P('Three values are copied, so that fewer rows have to be looked at. Each copy has to be written again when the value changes. All numbers are for one day.'),
          TABLE(['', 'what is copied', 'read', 'rows saved each time', 'changed', 'extra rows to write each time'], rows.map(function (x, i) { return [L(i), x.what, nf(x.read) + ' times', String(x.save), x.change === 1 ? 'once' : nf(x.change) + ' times', String(x.extra)]; }), null, true)
        ],
        parts: [
          part('Work out the rows for one day. One mark for each row of the table.', rows.map(function (x, i) {
            var s = L(i) + ', saved: ', c = L(i) + ', extra: ';
            return [
              num(L(i) + ': rows saved', x.saved, [[x.cost, s + 'that is what the changes cost.'], [x.read + x.save, s + 'these rows are saved again with each reading.'], [x.read * x.extra, s + 'which number belongs to one reading?'], [x.read, s + 'that is how often it is read.'], [x.save, s + 'that is one reading.']]),
              num(L(i) + ': extra rows to write', x.cost, [[x.saved, c + 'that is what the copy saves.'], [x.change + x.extra, c + 'these rows are written again with each change.'], [x.change * x.save, c + 'which number belongs to one change?'], [x.change, c + 'that is how often it changes.'], [x.extra, x.change === 1 ? c + 'how often does it change?' : c + 'that is one change.']])
            ];
          })),
          part('Which of the three copies pay? Type their letters, or none.', [[which]], { show: [TABLE(['', 'rows saved', 'extra rows to write', 'pays'], rows.map(function (x, i) { return [L(i), nf(x.saved), nf(x.cost), x.saved > x.cost ? 'yes' : 'no']; }))] })
        ]
      };
    }
  });
});
