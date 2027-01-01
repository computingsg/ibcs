/* The fresh questions of flat A1.1.8, Compression. Only the page of this flat loads this script: see "Fresh questions" in site/README.md.
   This flat prints no code. tools/fresh/a1_0108.py answers each question again with code/shout.py, the model that the flat's pages were made from. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, seq = K.seq, P = K.P, TABLE = K.TABLE, nf = K.nf, range = K.range, sum = K.sum;
  K.listings('A1.1.8', {}, {});

  // ---------- the two games: caps in runs, and a rope in pairs ----------
  var MOST = 9, CAPS = 'RWBGY', COLOUR = { R: 'red', W: 'white', B: 'blue', G: 'green', Y: 'yellow' };
  function runs(row) {   // [[count, cap], ...]. A count is one digit, so it stops at 9
    var out = [];
    row.split('').forEach(function (c) { var last = out[out.length - 1]; if (last && last[1] === c && last[0] < MOST) last[0] += 1; else out.push([1, c]); });
    return out;
  }
  function call(row) { return runs(row).map(function (x) { return x[0] + x[1]; }).join(''); }
  function longest(row) { return Math.max.apply(null, runs(row).map(function (x) { return x[0]; })); }
  function until(f) { var tries = 0, x; do { x = f(); tries += 1; if (tries > 60000) throw new Error('no question after 60,000 tries'); } while (!x); return x; }
  function nth(n) { return n + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th'); }

  // ---------- question 1: a block of players, called in rows or in columns ----------
  // Of the 60, the shortest call goes row by row in 20, column by column in 20, and one by one in 20
  var WAYS = ['by rows', 'by columns', 'one by one'], SIZE = [[3, 4], [3, 5], [4, 4], [4, 5], [3, 6], [5, 4]];
  kind('A1.1.8', {
    id: 'scan', q: 1, land: 1, form: 'Compare', tag: 'the order of the caps', keeps: 'the players, and where they stand', list: range(0, 60),
    make: function (r, item) {
      var want = item % 3, size = SIZE[Math.floor(item / 3) % 6], high = size[0], wide = size[1], n = high * wide, it = until(function () {
        var use = r.sample(CAPS.split(''), r.int(2, 3)), stripe = range(0, want === 0 ? high : wide).map(function () { return r.pick(use); }), rows, across, down, a, b, best;
        rows = range(0, high).map(function (y) { return range(0, wide).map(function (x) { return want === 2 || r.bool(0.16) ? r.pick(use) : stripe[want === 0 ? y : x]; }).join(''); });
        across = rows.join(''); down = range(0, wide).map(function (x) { return rows.map(function (row) { return row.charAt(x); }).join(''); }).join('');
        a = 2 * runs(across).length; b = 2 * runs(down).length; best = Math.min(a, b, n);
        return use.every(function (c) { return across.indexOf(c) >= 0; }) && [a, b, n].filter(function (x) { return x === best; }).length === 1 && [a, b, n].indexOf(best) === want && longest(across) < MOST && longest(down) < MOST && a !== b && best >= 6
          && { rows: rows, across: across, down: down, a: a, b: b, use: use.length };
      });
      function fresh(rows) { return sum(rows.map(function (row) { return runs(row).length; })); }   // the runs when every row, or every column, starts again
      function blanks(way, row, other, parts) {
        var k = runs(row).length, label = way === 0 ? 'Row by row' : 'Column by column';
        return [num('runs', k, [[fresh(parts), label + ': a run may go on from the end of one ' + (way ? 'column' : 'row') + ' to the start of the next.'], [runs(other).length, label + ': look again at the way in which you go through the block.'],
          [it.use, label + ': a run ends wherever the cap changes.'], [2 * k, label + ': that is the number of shouts.'], [k + 1, label + ': count again, and mark each place where the cap changes.'], [k - 1, label + ': count again, and mark each place where the cap changes.']]),
        num('shouts', 2 * k, [[k, label + ': each run takes two shouts.'], [n, label + ': that is one by one.'], [2 * fresh(parts), label + ': a run may go on from the end of one ' + (way ? 'column' : 'row') + ' to the start of the next.'], [2 * runs(other).length, label + ': look again at the way in which you go through the block.'], [k + n, label + ': each run takes its count and one letter.']])];
      }
      var columns = range(0, wide).map(function (x) { return it.rows.map(function (row) { return row.charAt(x); }).join(''); }), cost = [it.a, it.b, n];
      return {
        spec: { rows: it.rows },
        stem: [
          P('The players stand in a block, ' + high + ' rows of ' + wide + '. The caller can go through the caps row by row, from the left to the right, or column by column, from the front to the back. A run may go on from the end of one row or column to the start of the next.'),
          TABLE([''].concat(range(1, wide + 1).map(String)), it.rows.map(function (row, i) { return ['row ' + (i + 1)].concat(row.split('')); }))
        ],
        parts: [
          part('Called in runs, row by row', [blanks(0, it.across, it.down, it.rows)], { why: 'The call is `' + call(it.across) + '`.' }),
          part('Called in runs, column by column', [blanks(1, it.down, it.across, columns)], { why: 'The call is `' + call(it.down) + '`.' }),
          part('One by one, the ' + n + ' caps take ' + n + ' shouts.', [[pick('the shortest call goes', WAYS, WAYS[want], WAYS.map(function (w) { return [w, 'Compare the three numbers of shouts.']; }))]],
            { show: [TABLE(['', 'shouts'], WAYS.map(function (w, i) { return [w, String(cost[i])]; }))], why: want === 2 ? 'Both ways have so many short runs that the counts cost more than they save.' : 'Nobody has moved. Only the order in which the caps are called makes the runs long or short.' })
        ]
      };
    }
  });

  // ---------- question 2: the gecko swaps one cap in a row of several runs ----------
  // CHANGE: what the swap does to the number of runs. Of the 60: two more in 12, one more in 12, none in 12, one fewer in 12 and two fewer in 12
  var CHANGE = [2, 1, 0, -1, -2];
  kind('A1.1.8', {
    id: 'swap', q: 2, land: 1, form: 'Sabo', tag: 'one cap in a long run', bug: true, keeps: 'the number of caps', list: range(0, 60),
    make: function (r, item) {
      var want = CHANGE[item % 5], it = until(function () {
        var use = r.sample(CAPS.split(''), 3), n = r.int(9, 12), row = '', k, to, after;
        while (row.length < n) { var c = r.pick(use.filter(function (x) { return x !== row.slice(-1); })); row += range(0, Math.min(n - row.length, r.int(1, 5))).map(function () { return c; }).join(''); }
        k = r.int(0, n - 1); to = r.pick(use.filter(function (x) { return x !== row.charAt(k); })); after = row.slice(0, k) + to + row.slice(k + 1);
        return runs(row).length >= 3 && runs(row).length <= 6 && runs(after).length - runs(row).length === want && longest(after) <= MOST && longest(row) >= 3 && { row: row, k: k, to: to, after: after };
      });
      var was = it.row.charAt(it.k), left = it.row.charAt(it.k - 1), right = it.row.charAt(it.k + 1), n = it.row.length;
      function bare(row) { return runs(row).map(function (x) { return (x[0] > 1 ? x[0] : '') + x[1]; }).join(''); }
      function caller(label, row, other) {
        var right = call(row), f = K.words('the call', [right], [
          [bare(row), 'The call: every run has a count, also a run of 1.'], [row, 'The call: that is one by one. Call each run, its count first and then its cap.'],
          [runs(row).map(function (x) { return x[1] + x[0]; }).join(''), 'The call: the count comes first, then the cap.'],
          [other, label ? 'The call: that is the row before the swap. Which runs does the new cap touch?' : 'The call: look again at the place of the swap. What stood there before?'],
          label ? [call(it.row.slice(0, it.k) + it.to + it.row.slice(it.k)), 'The call: a swap does not make the row longer. Count the caps in your call.'] : null], right);
        f.w = 'long';
        return f;
      }
      function cost(row, other, label) {
        var k = runs(row).length;
        return num('shouts', 2 * k, [[k, 'Shouts: each run takes two.'], [n, 'Shouts: that is one by one.'], [bare(row).length, 'Shouts: a run of 1 has a count as well.'], label ? [2 * runs(other).length, 'Shouts: count the runs of the new row. Did their number change?'] : null, [2 * k + 1, 'Shouts: each run takes two, so can the number be odd?'], [2 * k + 2, 'Shouts: count the runs again.']]);
      }
      var story = want === 2 ? 'The cap stood inside a run. Now there are two runs of ' + COLOUR[was] + ' caps with the new one between them: two runs more.'
        : want === 1 ? 'The cap stood at the end of a run, and the new one is unlike its neighbour: one run more.'
          : want === 0 ? (left === it.to || right === it.to ? 'One run became shorter, and the one beside it longer. The number of runs is the same.' : 'A run of 1 is still a run of 1, in another colour.')
            : want === -1 ? 'A run of 1 is gone. Its cap now belongs to the run beside it: one run fewer.' : 'The cap was a run of its own between two runs of ' + COLOUR[it.to] + ' caps. All of them are one run now: two runs fewer.';
      return {
        spec: { row: it.row, place: it.k + 1, to: it.to },
        stem: [
          P('The caller is ready with a row of ' + n + ' caps. Then the gecko swaps the ' + nth(it.k + 1) + ' cap from the left for a ' + COLOUR[it.to] + ' one.'),
          K.ROW(it.row.split(''), 'the row before the swap', 'letters')
        ],
        parts: [
          part('Before the swap', [[caller(false, it.row, call(it.after)), cost(it.row, it.after, false)]], {}),
          part('After the swap', [[caller(true, it.after, call(it.row))], [cost(it.after, it.row, true)]], { show: [TABLE(['', 'the row', 'the call'], [['before', it.row, call(it.row)], ['after', it.after, call(it.after)]])], why: story })
        ]
      };
    }
  });

  // ---------- the rope: players in pairs, each pair with an average and a step ----------
  function hands(p) { return (p.a + p.s) + ' ' + (p.a - p.s); }
  function PAIRS(rows, cap) { return TABLE(['pair'].concat(range(1, rows[0].length).map(String)), rows, cap); }

  // ---------- question 4: a caller with little time, and the steps that still fit ----------
  // least: the smallest step that is called. Of the 60 it is 1 in 15, so that nothing is lost, 2 in 15, 3 in 15 and 4 in 15. In 30 the rope has five pairs, and in 30 six
  kind('A1.1.8', {
    id: 'steps', q: 4, land: 2, form: 'Trace', tag: 'one line of the method', keeps: 'averages and steps, in pairs', list: range(0, 60),
    make: function (r, item) {
      var least = item % 4 + 1, n = 5 + Math.floor(item / 4) % 2, it = until(function () {
        var ps = range(0, n).map(function () { var a = r.int(1, 8); return { a: a, s: r.int(0, Math.min(4, a, 9 - a)) }; }), steps = ps.map(function (x) { return x.s; });
        function from(k) { return steps.filter(function (x) { return x > 0 && x >= k; }).length; }
        var low = n + 2 * from(least), high = Math.min(2 * n - 1, least > 1 ? n + 2 * from(least - 1) - 1 : 2 * n - 1);
        return steps.indexOf(least) >= 0 && (least === 1 || steps.indexOf(least - 1) >= 0) && steps.some(function (x) { return x > 1; }) && low <= high && { ps: ps, steps: steps, from: from, time: r.int(low, high) };
      });
      var c = it.from(least), cost = n + 2 * c, off = least - 1, sums = it.ps.map(function (x) { return 2 * x.a; }), chosen = it.ps.map(function (x, i) { return x.s >= least ? i + 1 : 0; }).filter(Boolean);
      var far = it.ps.map(function (x) { return hands({ a: x.a, s: x.s >= least ? x.s : 0 }); });
      return {
        spec: { hands: it.ps.reduce(function (all, x) { return all.concat([x.a + x.s, x.a - x.s]); }, []), time: it.time },
        stem: [
          P('One by one, this rope takes ' + 2 * n + ' shouts, and the caller has time for ' + it.time + '. So the caller calls the ' + n + ' averages and only the larger steps. A step takes 2 shouts: its pair and its size. A step of 0 is never called.'),
          PAIRS([['hands'].concat(it.ps.map(hands))], 'the rope, pair by pair')
        ],
        parts: [
          part('The rope as averages and steps', [
            [seq('the ' + n + ' averages', it.ps.map(function (x) { return x.a; }), [[sums, 'Averages: add the two marks, and then halve the sum.'], [it.steps, 'Averages: those are the steps.'], [it.ps.map(function (x) { return x.a + x.s; }), 'Averages: that is the first hand of each pair.']])],
            [seq('the ' + n + ' steps', it.steps, [[it.steps.map(function (x) { return 2 * x; }), 'Steps: that is from hand to hand. A step goes from the average to one hand.'], [it.ps.map(function (x) { return x.a; }), 'Steps: those are the averages.']])]
          ], { show: [PAIRS([['average'].concat(it.ps.map(function (x) { return String(x.a); })), ['step'].concat(it.steps.map(String))])] }),
          part('The rule that loses least and still fits into ' + it.time + ' shouts', [
            [num('call every step of this size or more', least, [
              [least - 1, least === 1 ? 'The size: a step of 0 is never called.' : 'The size: count the shouts of that rule. Are they more than ' + it.time + '?'], [least - 2 > 0 ? least - 2 : null, 'The size: count the shouts of that rule. Are they more than ' + it.time + '?'],
              [least + 1, 'The size: that fits. Does a smaller size fit as well?'], [least + 2, 'The size: that fits. Does a smaller size fit as well?'], [least + 3, 'The size: that fits. Does a smaller size fit as well?']].filter(function (t) { return t[0] != null; }))],
            [num('shouts that it takes', cost, [
              [n + c, 'Shouts: a step that is called takes 2.'], [2 * c, 'Shouts: count the averages as well.'], [it.time, 'Shouts: that is the time. How many does your rule use?'], [2 * n, 'Shouts: that is one by one.'], [c, 'Shouts: count the averages as well, and 2 for each step.'], [n, 'Shouts: count the steps that are called as well.'],
              [n + 2 * it.from(1), 'Shouts: that is for every step above 0.']]),
             num('marks that a hand is off, at most', off, [
              [least, 'Marks off: a step of that size is called, so both hands of its pair are right.'], [2 * off, 'Marks off: that is from hand to hand.'], off > 0 ? [0, 'Marks off: look at the pairs whose step is not called.'] : null,
              [Math.max.apply(null, it.steps), 'Marks off: is the largest step called?'], [1, off === 0 ? 'Marks off: which steps are not called, and how large are they?' : 'Marks off: which is the largest step that is not called?']])]
          ], { show: [PAIRS([['your rope'].concat(it.ps.map(hands)), ['the far team'].concat(far)])], why: 'With every step of ' + least + ' or more, ' + (c === 1 ? 'pair ' + chosen[0] + ' is called' : 'pairs ' + chosen.slice(0, -1).join(', ') + ' and ' + chosen[c - 1] + ' are called') + ': ' + n + ' + ' + c + ' \u00d7 2 = ' + cost + '. '
              + (least === 1 ? 'Every step above 0 is called, so nothing is lost.' : 'With every step of ' + (least - 1) + ' or more it would be ' + (n + 2 * it.from(least - 1)) + '. The largest step that is left out is ' + off + '.') })
        ]
      };
    }
  });

  // ---------- question 5: from the far rope back to the call, and to the ropes that it may have been ----------
  // MAY: which of the ropes P, Q and R may have been the original. Of the 180 ropes, 98 may and 82 cannot. None of the three in 2 questions, one in 24, two in 28 and all three in 6
  var MAY = ['100', '011', '010', '101', '001', '110', '111', '000', '100', '011', '010', '101', '001', '110', '100'];
  kind('A1.1.8', {
    id: 'far', q: 5, land: 2, form: 'Gostan', tag: 'the direction', keeps: 'averages, steps, the rule for steps', list: range(0, 60),
    make: function (r, item) {
      var keep = 2 + item % 2, heard = 1 + Math.floor(item / 2) % 2, may = MAY[Math.floor(item / 4)], it;
      // in the second half of the list, yes and no change places
      if (item >= 30) may = may.split('').map(function (x) { return x === '1' ? '0' : '1'; }).join('');
      it = until(function () {
        var at = r.sample(range(0, 4), heard), ps = range(0, 4).map(function (i) { var a = r.int(1, 8); return { a: a, s: at.indexOf(i) >= 0 ? (Math.min(4, a, 9 - a) >= keep ? r.int(keep, Math.min(4, a, 9 - a)) : 0) : 0 }; });
        if (ps.filter(function (x) { return x.s; }).length !== heard) return null;
        var ropes = may.split('').map(function (ok) { return ok === '1' ? possible(ps) : spoilt(ps); });
        return ropes.every(Boolean) && ropes.every(function (x, i) { return ropes.every(function (y, j) { return i === j || x.text !== y.text; }); }) && { ps: ps, ropes: ropes };
      });
      function inside(x) { return x.a + x.s <= 9 && x.a + x.s >= 0 && x.a - x.s <= 9 && x.a - x.s >= 0; }
      function possible(ps) {   // the same averages and the same large steps, and other small steps in two pairs or more
        var q = ps.map(function (x) { return { a: x.a, s: x.s || r.pick([0, 0, 1, -1].concat(keep > 2 ? [2, -2] : [])) }; });
        if (!q.every(inside) || q.filter(function (x, i) { return x.s !== ps[i].s; }).length < (heard === 2 ? 1 : 2)) return null;
        return { q: q, text: q.map(hands).join('|'), why: 'has the same averages and the same large steps. Its other steps are too small to be called' };
      }
      function spoilt(ps) {   // one pair is wrong: another average, a step that would be called, or another large step
        var base = possible(ps), sort = r.int(0, 2), i, x, s;
        if (!base) return null;
        i = r.pick(range(0, 4).filter(function (k) { return sort === 2 ? ps[k].s : sort === 1 ? !ps[k].s : true; })); x = base.q[i];
        if (sort === 0) x.a += r.pick([-1, 1]);
        else { s = r.pick(range(keep, 5)); if (s === x.s) return null; x.s = s; }   // the first hand is the higher one, as in the rule of the page: a large step downwards would have two answers
        if (!base.q.every(inside)) return null;
        return { q: base.q, text: base.q.map(hands).join('|'), why: sort === 0 ? 'has the average ' + x.a + ' in pair ' + (i + 1) + ', and not ' + ps[i].a : sort === 1 ? 'has a step of ' + Math.abs(x.s) + ' in pair ' + (i + 1) + ', and that step would be called' : 'has a step of ' + x.s + ' in pair ' + (i + 1) + ', and not ' + ps[i].s };
      }
      var ps = it.ps, averages = ps.map(function (x) { return x.a; }), steps = [], names = ['P', 'Q', 'R'];
      ps.forEach(function (x, i) { if (x.s) steps.push(i + 1, x.s); });
      var firsts = ps.map(function (x) { return x.a + x.s; }), swapped = [], twice = [];
      steps.forEach(function (x, i) { swapped[i % 2 ? i - 1 : i + 1] = x; twice.push(i % 2 ? 2 * x : x); });
      return {
        spec: { far: ps.reduce(function (all, x) { return all.concat([x.a + x.s, x.a - x.s]); }, []), keep: keep, ropes: it.ropes.map(function (o) { return o.q.reduce(function (all, x) { return all.concat([x.a + x.s, x.a - x.s]); }, []); }) },
        stem: [
          P('The judge has missed the call and sees only the rope of the far team. Steps of ' + keep + ' or more were called, each with its pair. The judge\u2019s notes show three ropes. Decide for each of them if it may have been the original: none, some or all of them may.'),
          PAIRS([['the far team'].concat(ps.map(hands))].concat(it.ropes.map(function (o, i) { return ['rope ' + names[i]].concat(o.q.map(hands)); })))
        ],
        parts: [
          part('The call', [
            [seq('the four averages', averages, [[firsts, 'Averages: that is the first hand of each pair.'], [ps.map(function (x) { return 2 * x.a; }), 'Averages: add the two marks, and then halve the sum.']])],
            [seq('the steps: each pair, and then its step', steps, [[swapped, 'Steps: the pair comes first, and then the size of its step.'], [twice, 'Steps: that is from hand to hand. A step goes from the average to one hand.'], [steps.filter(function (x, i) { return i % 2; }), 'Steps: which pair does each step belong to?'], heard > 1 ? [steps.slice(0, 2), 'Steps: in how many pairs are the two hands not level?'] : null])]
          ], { why: 'A pair whose hands are level had no step in the call.' }),
          part('This rope may have been the original', it.ropes.map(function (o, i) {
            var ok = may.charAt(i) === '1', label = 'Rope ' + names[i] + ': ';
            return [pick('rope ' + names[i], ['yes', 'no'], ok ? 'yes' : 'no', [['yes', label + 'work out its averages and its steps, and call it. Is it the same call?'], ['no', label + 'work out its averages and its steps. Which of its steps would be called?']])];
          }), { show: [TABLE(['', 'averages', 'steps'], it.ropes.map(function (o, i) { return ['rope ' + names[i], o.q.map(function (x) { return x.a; }).join(' '), o.q.map(function (x) { return Math.abs(x.s); }).join(' ')]; }))], why: it.ropes.map(function (o, i) { return 'Rope ' + names[i] + ' ' + o.why + '.'; }).join(' ') })
        ]
      };
    }
  });

  // ---------- question 6: a picture, and the runs in its rows ----------
  // Of the 60, the file gets smaller in 20, keeps its size in 20 and gets larger in 20. PRICE: bytes of a colour and of a count
  var PRICE = [[3, 1], [1, 1], [2, 1], [4, 1], [2, 2], [3, 2], [1, 2]], SIZES = ['gets smaller', 'keeps its size', 'gets larger'];
  var FEW = ['a bar chart', 'a plan of a bus interchange', 'a page of a calendar', 'a cartoon of a cat', 'a poster with large letters', 'a drawing of a house'],
    SOME = ['a scan of a page in small print', 'a map with many thin lines', 'a drawing of a striped cloth', 'a photo of the moon in a black sky', 'a page of a comic', 'a photo of a tiled wall'],
    MANY = ['a photo of a crowd', 'a photo of leaves', 'a photo of a plate of noodles', 'a photo of rain on a window', 'a photo of a pebble beach', 'a photo of a stone wall'];
  kind('A1.1.8', {
    id: 'bytes', q: 6, land: 3, form: 'Can or not?', tag: 'from the game to the machine', keeps: 'runs, each with a count', list: range(0, 60),
    make: function (r, item) {
      var want = item % 3, price = PRICE[Math.floor(item / 3) % 7], c = price[0], k = price[1], it = until(function () {
        var w = r.pick([60, 80, 90, 100, 120, 150, 160, 180, 200, 240, 250]), h = 10 * r.int(4, 24), even = w * c / (c + k), n;
        if (even !== Math.floor(even)) return null;
        n = want === 1 ? even : want === 0 ? r.int(Math.ceil(w / 15), Math.floor(even * 0.9)) : r.int(Math.ceil(even * 1.1), Math.floor(w * 0.95));
        return n <= w && { w: w, h: h, even: even, n: n };
      });
      var w = it.w, h = it.h, n = it.n, plain = w * c, packed = n * (c + k), share = n / w, name = r.pick(share < 0.25 ? FEW : share < 0.65 ? SOME : MANY);
      function bytes(x) { return K.many(x, 'byte', 'bytes'); }
      return {
        spec: { wide: w, high: h, runs: n, colour: c, count: k },
        stem: [
          P('This picture is ' + name + ', with ' + h + ' rows of ' + w + ' pixels. One by one, each pixel takes ' + bytes(c) + ' for its colour. As runs, each run takes ' + bytes(k) + ' for its count and ' + bytes(c) + ' for its colour. A run never goes over the end of a row. On average, a row has ' + n + ' runs.')
        ],
        parts: [
          part('One row, in bytes', [[
            num('one by one', plain, [[w, 'One by one: that is the number of pixels. How many bytes does each take?'], [w * (c + k), 'One by one: no pixel has a count.'], [plain * h, 'One by one: that is the whole picture.']]),
            num('as runs', packed, [[n * c, 'As runs: each run has a count as well.'], [w * (c + k), 'As runs: how many runs does a row have?'], [n * k, 'As runs: each run has a colour as well.'], [2 * n, 'As runs: how many bytes do a count and a colour take together?'], [n, 'As runs: that is the number of runs. How many bytes does each take?'], [packed * h, 'As runs: that is the whole picture.']])
          ]], { why: 'One by one: ' + w + ' \u00d7 ' + c + ' = ' + nf(plain) + '. As runs: ' + n + ' \u00d7 (' + k + ' + ' + c + ') = ' + nf(packed) + '.' }),
          part('The whole picture, stored as runs', [
            [num('bytes', packed * h, [[packed, 'Bytes: that is one row.'], [plain * h, 'Bytes: that is the picture one by one.'], [n * c * h, 'Bytes: each run has a count as well.'], [n * h, 'Bytes: that is the number of runs in the picture.']]),
             pick('the file', SIZES, SIZES[want], SIZES.map(function (x) { return [x, 'The file: compare one row as runs with one row, pixel by pixel.']; }))]
          ], { why: nf(packed) + ' \u00d7 ' + h + ' = ' + nf(packed * h) + ' bytes, against ' + nf(plain * h) + ' one by one.' }),
          part('In a picture of this width, a row takes the same number of bytes both ways', [
            [num('when it has this many runs', it.even, [[n, 'A row of this picture has that many runs. Are the two numbers of bytes equal?'], [w / 2, 'On the court, a count costs as much as a cap. What does it cost here?'], [w, 'Then every pixel is a run of its own. Which way takes more bytes?'], [plain, 'That is bytes. How many bytes does one run take?'],
              [w / (c + k), 'How many bytes does the row take, one by one?'], [plain / k, 'A run takes a colour and a count. How many bytes is that?'], [it.even - 1, 'How many bytes does a row of that many runs take?'], [it.even + 1, 'How many bytes does a row of that many runs take?']].filter(function (t) { return t[0] === Math.floor(t[0]); }))]
          ], { why: nf(plain) + ' \u00f7 (' + k + ' + ' + c + ') = ' + it.even + '. With fewer runs the row gets smaller, and with more it gets larger.' })
        ]
      };
    }
  });

  // ---------- question 7: files with their use, and what one changed value would do ----------
  // FILES: [the file and its use, the place of its answer in COPY, why]. Each question has four files, and each answer comes at least once. Of the 240 files, 80 have each answer
  var COPY = ['lossy: the change is hard to notice', 'lossless: or it may not run', 'lossless: or a wrong value looks right'];
  var FILES = [
    ['a photo of a cake, for the family chat', 0, 'The eye does not see a small change of colour.'],
    ['music for the warm-up, played on a loudspeaker', 0, 'The ear does not miss the finest sounds on a noisy court.'],
    ['a video of the finals, for the web page of a school', 0, 'Nobody compares single pixels while the picture moves.'],
    ['a photo of the night sky, for a poster', 0, 'On a poster, nobody measures how bright a star is.'],
    ['a voice message that says \u201cI am late\u201d', 0, 'The words can still be understood.'],
    ['the picture behind the icons of a phone', 0, 'The eye does not see a small change of colour.'],
    ['the sound of rain in an app for better sleep', 0, 'One drop more or less changes nothing for the listener.'],
    ['holiday photos for a digital picture frame', 0, 'The eye does not see a small change of colour.'],
    ['a radio show to listen to on a walk', 0, 'The words can still be understood.'],
    ['a film to watch on a long bus ride', 0, 'Nobody compares single pixels while the picture moves.'],
    ['the moving background of a game\u2019s menu', 0, 'The player looks at the menu, and the eye does not see a small change.'],
    ['a photo of a chessboard, for the page of a club', 0, 'Every piece can still be seen.'],
    ['the program of a parking gate', 1, 'One changed instruction can stop the gate.'],
    ['an update for the operating system of a phone', 1, 'The phone may not start after it.'],
    ['an app for a smart watch', 1, 'One changed instruction can stop the app.'],
    ['the source code of a quiz game', 1, 'One changed letter, and the code may not be translated.'],
    ['the program inside a washing machine', 1, 'One changed instruction can stop the machine.'],
    ['the program that steers a drone', 1, 'One changed instruction can bring the drone down.'],
    ['the program of a lift', 1, 'One changed instruction can stop the lift.'],
    ['a script that prints 300 certificates', 1, 'One changed letter, and the script may stop.'],
    ['the JavaScript of a web page', 1, 'One changed letter, and the page may do nothing.'],
    ['the program of a ticket machine', 1, 'One changed instruction can stop the sale.'],
    ['the software that lets a laptop use a printer', 1, 'One changed instruction can stop the printer.'],
    ['the program of a pacemaker', 1, 'Every instruction of this program must be right.'],
    ['the marks of an examination', 2, 'A 71 that became 77 looks like any other mark.'],
    ['the phone numbers of a clinic\u2019s patients', 2, 'A number with one wrong digit still looks like a phone number.'],
    ['the doses in a hospital\u2019s list of medicines', 2, 'A wrong dose looks like a dose.'],
    ['the amounts on a bank statement', 2, 'A wrong amount looks like an amount.'],
    ['the departure times of a ferry', 2, 'A wrong time looks like a time, and people miss the boat.'],
    ['a photo of the night sky, to measure how bright a star is', 2, 'The measurement uses every value, and a changed one looks like any other.'],
    ['the prices in a bakery\u2019s till', 2, 'A wrong price looks like a price.'],
    ['the birth dates of a school\u2019s students', 2, 'A wrong date looks like a date.'],
    ['the votes of an election, table by table', 2, 'A wrong number of votes looks like a number of votes.'],
    ['the grams of salt in the recipes of a canteen', 2, 'Nobody sees a wrong amount before the soup is tasted.'],
    ['the seat numbers on 2,000 concert tickets', 2, 'A wrong seat looks like a seat, until somebody sits there.'],
    ['the moves of a famous chess game, as text', 2, 'A wrong move looks like a move.']
  ];
  kind('A1.1.8', {
    id: 'copy', q: 7, land: 3, form: 'Why like that?', tag: 'what a small change means', keeps: 'a copy that must be smaller', list: range(0, 60),
    make: function (r, item) {
      var twice = item % 3, sorts = r.shuffle([0, 1, 2, twice]), turn = Math.floor(item / 3), mine = {};
      // every file of a sort comes about as often as the others
      [0, 1, 2].forEach(function (s) { var all = FILES.filter(function (f) { return f[1] === s; }), n = all.length; mine[s] = [all[(turn * 5 + item % 3 * 7 + s * 2) % n], all[(turn * 5 + item % 3 * 7 + s * 2 + 1 + turn % 3) % n]]; });
      var four = sorts.map(function (s) { return mine[s].shift(); });
      return {
        spec: { files: four.map(function (f) { return f[0]; }) },
        stem: [
          P('Each of these files must become smaller before it is sent. A lossy copy changes some of the values a little. Which kind of compression fits each file, and why?')
        ],
        parts: [
          part('Each file with its use', four.map(function (f) {
            return [pick(f[0], COPY, COPY[f[1]], [
              [COPY[0], f[1] === 1 ? 'Who reads this file: an eye, an ear or a processor?' : f[1] === 2 ? 'Somebody will use these values. Would a small change be seen?' : ''],
              [COPY[1], f[1] === 0 ? 'Is this file a program? Who will see or hear it?' : 'Is this file a program? What is in it?'],
              [COPY[2], f[1] === 0 ? 'Does anybody read an exact value from this file?' : 'This file holds instructions. What does a processor do with a wrong one?']].filter(function (t) { return t[1]; }))];
          }), { show: [TABLE(['the file', 'why'], four.map(function (f) { return [f[0], f[2]]; }))] })
        ]
      };
    }
  });
});
