/* The fresh questions of unit B2.4.2, Linear and binary search. Only the page of this unit loads this script: see "Fresh questions" in
   site/README.md. The steps come from site/sims.js, and tools/fresh_answers.py works every answer out again by running the printed
   Python. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var SIMS = typeof module !== 'undefined' && module.exports ? require('../sims.js') : window.SSBD_SIMS;
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, seq = K.seq, MINUS = K.MINUS, nf = K.nf, many = K.many, list = K.list,
    range = K.range, sorted = K.sorted, sameList = K.sameList, P = K.P, TABLE = K.TABLE, ROW = K.ROW;

  // the listings that the unit prints: tools/check-site.js compares each with typeset/gen/b2-0402.json. The last line gives the names there, where they differ
  var CODE = K.listings('B2.4.2', {
    linear_search: ['def linear_search(items, target):', '    for i in range(len(items)):', '        if items[i] == target:', '            return i', '    return -1'],
    binary_search: ['def binary_search(items, target):', '    low = 0', '    high = len(items) - 1', '    while low <= high:', '        mid = (low + high) // 2', '        if items[mid] == target:', '            return mid', '        elif items[mid] < target:', '            low = mid + 1', '        else:', '            high = mid - 1', '    return -1']
  }, { // the Java that the book prints beside the Python
    linear_search: ['static int linearSearch(int[] items, int target) {', '    for (int i = 0; i < items.length; i++) {', '        if (items[i] == target) {', '            return i;', '        }', '    }', '    return -1;', '}'],
    binary_search: ['static int binarySearch(int[] items, int target) {', '    int low = 0;', '    int high = items.length - 1;', '    while (low <= high) {', '        int mid = (low + high) / 2;', '        if (items[mid] == target) {', '            return mid;', '        } else if (items[mid] < target) {', '            low = mid + 1;', '        } else {', '            high = mid - 1;', '        }', '    }', '    return -1;', '}']
  }, { py: { linear_search: 'lin', binary_search: 'py' }, jv: { linear_search: 'jlin', binary_search: 'jv' } });

  function corridor(r, n) { // n flat numbers that go up, with some missing. None holds a 4 and none ends in 13, as on the book's corridor
    var base = r.pick([1, 2, 3, 5, 6, 7, 8, 9]) * 100, pool = [];
    for (var x = base + 1; x < base + 100 && pool.length < n + 12; x++) if (String(x).indexOf('4') < 0 && x % 100 !== 13) pool.push(x);
    var drop = r.sample(range(1, pool.length - 1), 6);
    return pool.filter(function (v, i) { return drop.indexOf(i) < 0; }).slice(0, n);
  }
  function aim(r, items, how) { // a target: a door of the corridor, or a number that is not there
    var n = items.length, gaps = [];
    for (var x = items[0] + 1; x < items[n - 1]; x++) if (items.indexOf(x) < 0) gaps.push(x);
    if (how === 'first') return items[0];
    if (how === 'last') return items[n - 1];
    if (how === 'middle') return items[Math.floor((n - 1) / 2)];
    if (how === 'missing' && gaps.length) return r.pick(gaps);
    if (how === 'below') return items[0] - r.int(1, 2);
    if (how === 'above' || how === 'missing') return items[n - 1] + r.int(1, 2);
    return items[r.int(0, n - 1)];
  }
  function traceTable(items, res, strict, cap) {
    var rows = res.steps.map(function (st, i) {
      return [String(i + 1), String(st.low), String(st.high), String(st.mid), String(items[st.mid]), st.act === 'found' ? 'found: return ' + st.mid : st.act === 'right' ? '`low = mid + 1`' : '`high = mid - 1`'];
    });
    if (res.index < 0) rows.push(['', String(res.low), String(res.high), '', '', (strict ? '`low < high` is false' : '`low` is above `high`') + ': return ' + MINUS + '1']);
    return TABLE(['read', '`low`', '`high`', '`mid`', '`items[mid]`', 'then'], rows, cap);
  }
  function readsUp(items, target) { // the indexes read if the middle were rounded up: a common slip
    var low = 0, high = items.length - 1, out = [], mid;
    while (low <= high && out.length < 40) {
      mid = Math.ceil((low + high) / 2);
      out.push(mid);
      if (items[mid] === target) break;
      if (items[mid] < target) low = mid + 1; else high = mid - 1;
    }
    return out;
  }
  function indexes(reads) { return (reads.length === 1 ? 'index ' : 'indexes ') + list(reads); }
  var FLAT_NOT_INDEX = 'The function returns the index of the door, not the flat number.';
  var NOT_NEAREST = 'The code does not return the nearest door. Look at the return after the loop.';
  var DOORS_UP = 'The door numbers go up from left to right, and some numbers are missing.';
  function doorsRow(items) { return ROW(items, 'The corridor: ' + items.length + ' doors, with the index of each below it'); }

  kind('B2.4.2', {
    id: 'compare', q: 1, land: 1, form: 'Compare', tag: 'the search', keeps: 'the corridor and the target', of: 60,
    make: function (r) {
      var n = r.pick([8, 10, 12, 16, 20]), items = corridor(r, n), target = aim(r, items, r.pick(['first', 'last', 'middle', 'in', 'in', 'in', 'missing', 'above']));
      var lin = SIMS.search.linear(items, target), bin = SIMS.search.binary(items, target), L = lin.reads.length, B = bin.reads.length, found = lin.index >= 0;
      var smaller = items.filter(function (x) { return x < target; }).length, usesOrder = 'Linear search does not use the order of the doors. When does it give up?';
      var options = ['linear search', 'binary search', 'the same number'], fewer = L < B ? options[0] : B < L ? options[1] : options[2];
      return {
        spec: { items: items, target: target },
        stem: [P('You are looking for flat **' + target + '**. ' + DOORS_UP + ' Each search reads one door at a time.'), doorsRow(items), CODE('linear_search', { fold: true }), CODE('binary_search', { fold: true })],
        parts: [part('Doors read before the search returns', [
          [num('linear search', L, found ? [[lin.index, 'That is the index of the flat. The first door has index 0. Count the doors read.']] : [[smaller + 1, usesOrder], [smaller, usesOrder]])],
          [num('binary search', B, [[B - 1, 'Count one read for each value of `mid`, and include the last one.'], [B + 1, 'Count one read for each value of `mid`, and no more.'], B > 1 ? [1, 'Only the middle door is read first. Follow `low`, `high` and `mid` from there.'] : null])],
          [pick('fewer reads', options, fewer, [['binary search', 'Binary search is not the faster one for every flat. Compare your two counts.'], ['linear search', 'Compare your two counts.'], ['the same number', 'Compare your two counts.']])]
        ], { why: (found ? (lin.index === 0 ? 'Linear search reads door 0 and stops: 1 read.' : 'Linear search reads doors 0 to ' + lin.index + ': ' + L + ' reads.') : 'Linear search reads all ' + n + ' doors before it returns ' + MINUS + '1.') +
          ' Binary search reads ' + indexes(bin.reads) + ': ' + many(B, 'read', 'reads') + '.' + (L < B ? ' The flat is near the left-hand end, so linear search wins this time.' : '') })]
      };
    }
  });

  kind('B2.4.2', {
    id: 'jumbled', q: 2, land: 1, form: 'Trace', tag: 'the order of the doors', keeps: 'the code, and a flat that is there', of: 60,
    make: function (r) {
      var items, tries = 0;
      do { items = r.shuffle(corridor(r, 8)); tries++; } while (sameList(items, sorted(items)) && tries < 20);
      var lost = items.filter(function (t) { return SIMS.search.binary(items, t).index < 0; }), lucky = items.filter(function (t) { return lost.indexOf(t) < 0; });
      var target = r.bool(0.8) && lost.length ? r.pick(lost) : lucky.length ? r.pick(lucky) : r.pick(items);
      var res = SIMS.search.binary(items, target), at = items.indexOf(target), gone = null;
      res.steps.forEach(function (st) { if (!gone && ((st.act === 'right' && at <= st.mid) || (st.act === 'left' && at >= st.mid))) gone = st; });
      var rule = ' Binary search may throw half away only when the doors are in order.';
      var why = res.index >= 0 ? 'It found the flat, by luck: every door that it read happened to send it the right way. On a jumbled corridor that cannot be trusted.' + rule
        : 'At index ' + gone.mid + ' it read ' + items[gone.mid] + ', which is ' + (gone.act === 'right' ? 'smaller' : 'bigger') + ' than ' + target + ', so it threw away the ' + (gone.act === 'right' ? 'left' : 'right') + '-hand side. Flat ' + target + ' was there, at index ' + at + '.' + rule;
      return {
        spec: { items: items, target: target },
        stem: [P('These eight doors are **not in order**, and the printed `binary_search` does not know that. It looks for flat **' + target + '**.'), doorsRow(items), CODE('binary_search', { fold: true })],
        parts: [part('What happens', [
          [num('`binary_search` returns', res.index, res.index < 0 ? [[at, 'The code does not read every door. Follow `low`, `high` and `mid`: it throws away the half that holds the flat.'], [target, FLAT_NOT_INDEX]] : [[-1, 'Follow the code. On this corridor it happens to reach the flat.'], [target, FLAT_NOT_INDEX]])],
          [num('flat ' + target + ' is really at index', at, [[at + 1, 'The first door has index 0.']])],
          [num('doors that `linear_search` reads to find it', at + 1, [[at, 'That is the index of the flat. The first door has index 0. Count the doors read.'], [8, 'Linear search stops as soon as it finds the flat.']])]
        ], { show: [traceTable(items, res)], why: why })]
      };
    }
  });

  var STRICT = { edits: [['while low <= high:', 'while low < high:']], java: [['while (low <= high) {', 'while (low < high) {']], cap: 'The sabotaged code: one character of line 4 is gone' };
  kind('B2.4.2', {
    id: 'sabo', q: 3, land: 1, form: 'Sabo', tag: 'one character of the code', keeps: 'the rest of the code', bug: true, of: 60,
    make: function (r) {
      var n = r.pick([4, 5, 6, 7, 8]), items = corridor(r, n), how = r.pick(['bites', 'bites', 'bites', 'safe', 'safe', 'missing']);
      var bites = items.filter(function (t) { return SIMS.search.binary(items, t, true).index < 0; }), safe = items.filter(function (t) { return bites.indexOf(t) < 0; });
      var target = how === 'bites' && bites.length ? r.pick(bites) : how === 'safe' && safe.length ? r.pick(safe) : how === 'missing' ? aim(r, items, 'missing') : r.pick(items);
      var bad = SIMS.search.binary(items, target, true), good = SIMS.search.binary(items, target);
      var why = good.index < 0 ? 'Flat ' + target + ' is not on the corridor, so both versions return ' + MINUS + '1. A test with a missing flat cannot show this fault.'
        : bad.index < 0 ? 'One door is left, index ' + bad.low + ', where `low` and `high` meet. With `<` the loop does not run for it, so the flat is never read.'
          : 'The flat is found at index ' + bad.index + ' while `low` is still below `high`. The fault shows only when the flat is the last door left.';
      return {
        spec: { items: items, target: target, edits: STRICT.edits },
        stem: [P('Line 4 of the printed code has `<=`. Here it has `<`. Both versions look for flat **' + target + '** on this corridor.'), doorsRow(items), CODE('binary_search', STRICT)],
        parts: [part('Looking for flat ' + target, [
          [num('the sabotaged code returns', bad.index, [bad.index < 0 ? [good.index, 'Follow the sabotaged loop to its end. When `low` and `high` are both ' + bad.low + ', is `low < high` still true?'] : [-1, 'On this search the flat is found while `low` is still below `high`. Trace it.'], [target, FLAT_NOT_INDEX]])],
          [num('the printed code returns', good.index, [[target, FLAT_NOT_INDEX], good.index >= 0 ? [-1, 'The printed code is correct, and the flat is on the corridor.'] : [good.low, NOT_NEAREST]])]
        ], { show: [traceTable(items, bad, true, 'The sabotaged code')], why: why })]
      };
    }
  });

  kind('B2.4.2', {
    id: 'where', q: 4, land: 2, form: 'Trace', tag: 'where the target is', keeps: 'the code, and a corridor in order', of: 60,
    make: function (r) {
      var n = r.pick([8, 10, 12, 15, 16]), items = corridor(r, n), target = aim(r, items, r.pick(['in', 'in', 'in', 'first', 'last', 'missing', 'missing', 'above', 'below']));
      var res = SIMS.search.binary(items, target), found = res.index >= 0, last = res.reads[res.reads.length - 1];
      return {
        spec: { items: items, target: target },
        stem: [P('Trace the printed `binary_search` for flat **' + target + '**. ' + DOORS_UP), doorsRow(items), CODE('binary_search', { fold: true })],
        parts: [part('Binary search for flat ' + target, [
          [seq('the indexes that it reads, in order', res.reads, [
            [res.reads.map(function (i) { return items[i]; }), 'Those are the flat numbers on the doors. This blank asks for the indexes: the values of `mid`.'],
            [readsUp(items, target), '`(low + high) // 2` rounds down. Check each value of `mid`.'],
            [res.reads.map(function (i) { return i + 1; }), 'The first door has index 0.']
          ])],
          [num('it returns', res.index, found ? [[target, FLAT_NOT_INDEX], [res.reads.length, 'That is the number of reads. The function returns the index at which it found the flat.'], [res.index + 1, 'The first door has index 0.']]
            : [[last, 'The loop ended with `low` above `high`. Look at the return after the loop.'], [res.high, NOT_NEAREST], [res.low, NOT_NEAREST], [0, 'Index 0 is a real door. Look at the return after the loop.']])]
        ], { show: [traceTable(items, res)] })]
      };
    }
  });

  function worst(n) { return SIMS.search.binary(range(0, n), n).reads.length; } // the target is bigger than every door
  kind('B2.4.2', {
    id: 'size', q: 5, land: 2, form: 'Predict', tag: 'the size of the list', keeps: 'the code; always the worst case',
    list: [8, 16, 31, 33, 50, 100, 127, 128, 129, 200, 250, 500, 1024, 2000, 5000, 100000, 500000],
    make: function (r, n) {
      var w1 = worst(n), w2 = worst(2 * n), left = [], x = n;
      while (x >= 1) { left.push(x); x = Math.floor(x / 2); }
      var chain = left.length > 9 ? list(left.slice(0, 3)) + ', ..., ' + list(left.slice(-3)) : list(left);
      return {
        spec: { n: n },
        stem: [P('A corridor has n doors in order. A search stops when it finds the flat, or when it is sure that the flat is not there.'), CODE('linear_search', { fold: true }), CODE('binary_search', { fold: true })],
        parts: [part('The most doors that a search can need to read', [
          [num('linear search, ' + nf(n) + ' doors', n, [[n / 2, 'That is the average for a flat that is there. The worst case is a flat at the far end, or one that is missing.'], [w1, 'That is binary search. Linear search reads the doors one after the other.']])],
          [num('binary search, ' + nf(n) + ' doors', w1, [[w1 - 1, 'Are any doors still in play after ' + (w1 - 1) + ' reads?'], [Math.floor(n / 2), 'One read throws half of the corridor away. The next read halves what is left, and so on.'],
            [n, 'That is linear search. Each read of binary search throws half of the doors away.'], [w1 + 1, 'Write the number of doors still in play before each read: ' + nf(n) + ', ' + nf(Math.floor(n / 2)) + ' and so on, down to 1.']])],
          [num('binary search, ' + nf(2 * n) + ' doors', w2, [[2 * w1, 'Twice the doors does not mean twice the reads. How many doors does the first read leave?'], [w1, 'The first read of the longer corridor leaves ' + nf(n) + ' doors in play. Then the count goes on as before.']])]
        ], { why: 'In the worst case, the doors still in play before each read of binary search are ' + chain + '. That is ' + w1 + ' numbers, so ' + w1 + ' reads. A corridor of ' + nf(2 * n) + ' doors needs one read to get down to ' + nf(n) + ': ' + w2 + ' reads.' })]
      };
    }
  });

  var DOWN = { edits: [['items[mid] < target', 'items[mid] > target']], java: [['items[mid] < target', 'items[mid] > target']], cap: 'The code with line 8 changed. The printed code has `<` there' };
  kind('B2.4.2', {
    id: 'down', q: 6, land: 2, form: 'Zhng it', tag: 'the direction of the order', keeps: 'the algorithm', of: 60,
    make: function (r) {
      var n = r.pick([8, 10, 12, 16]), items = corridor(r, n).reverse(), target, plain, tries = 0;
      do { target = r.pick(items); plain = SIMS.search.binary(items, target); tries++; } while (plain.index >= 0 && tries < 6);
      var zh = SIMS.search.binary(items, target, false, true), at = items.indexOf(target), m = plain.steps[0], v = items[m.mid];
      var why = plain.index >= 0 ? 'By luck, the flat is the first door that it reads. For any other flat on this corridor it would go the wrong way.'
        : 'It reads index ' + m.mid + ', flat ' + v + '. ' + (v < target ? v + ' is smaller than ' + target + ', so it goes right, where the numbers are smaller still.' : v + ' is bigger than ' + target + ', so it goes left, where the numbers are bigger still.') + ' It never meets the flat.';
      return {
        spec: { items: items, target: target, edits: DOWN.edits },
        stem: [P('In this block the door numbers go **down** from left to right. You are looking for flat **' + target + '**.'), doorsRow(items), CODE('binary_search', DOWN)],
        parts: [part('The printed code, with `<` in line 8', [[num('it returns', plain.index, [[at, 'The printed code acts as if the numbers go up. After its first read it goes the wrong way.'], [target, FLAT_NOT_INDEX]])]], { why: why }),
          part('Zhng it: the code with `>` in line 8', [
            [seq('the indexes that it reads, in order', zh.reads, [[plain.reads, 'Those are the reads of the printed code. With `>` in line 8 it goes the other way after each read.'], [zh.reads.map(function (i) { return items[i]; }), 'Those are the flat numbers on the doors. This blank asks for the indexes.']])],
            [num('it returns', zh.index, [[-1, 'With `>` in line 8 the code goes towards the flat. Trace it to the end.'], [target, FLAT_NOT_INDEX]])]
          ], { show: [traceTable(items, zh, false, 'With `>` in line 8')] })]
      };
    }
  });

  kind('B2.4.2', {
    id: 'repeats', q: 7, land: 2, form: 'Predict', tag: 'repeated values', keeps: 'the code', of: 60,
    make: function (r) {
      var items, target, b, l, tries = 0, first, lastOne;
      do {
        var base = corridor(r, r.int(4, 6)), run = r.int(2, 4), at = r.int(0, base.length - 1);
        target = base[at];
        items = [];
        base.forEach(function (x, i) { for (var k = 0; k < (i === at ? run : 1); k++) items.push(x); });
        b = SIMS.search.binary(items, target);
        l = SIMS.search.linear(items, target);
        tries++;
      } while (b.index === l.index && tries < 4);
      first = items.indexOf(target);
      lastOne = items.lastIndexOf(target);
      var notLeft = 'Binary search stops at the first ' + target + ' that it reads. That need not be the one on the left, or the one on the right.';
      return {
        spec: { items: items, target: target },
        stem: [P('This list holds one number more than once: `items = [' + items.join(', ') + ']`. The target is **' + target + '**.'), ROW(items, 'The list, with the index of each item below it', 'items'), CODE('linear_search', { fold: true }), CODE('binary_search', { fold: true })],
        parts: [part('The index that each search returns', [
          [num('`binary_search`', b.index, [[first, notLeft], [lastOne, notLeft], [target, 'The function returns an index, not the number itself.']])],
          [num('`linear_search`', l.index, [[b.index, 'Linear search reads from the left and stops at the first match.'], [l.index + 1, 'The first item has index 0.']])]
        ], { why: 'Binary search reads ' + indexes(b.reads) + ' and stops at the first ' + target + ' that it meets. Linear search reads from the left, so it returns the first one, at index ' + l.index + '. Both answers are right: each is the index of a ' + target + '.' })]
      };
    }
  });

  // every whole flat number that makes the printed search read these indexes and return this: runs of [first, last]
  function fitting(items, reads, returned) {
    var top = items[items.length - 1] + 3, runs = [], t, res;
    for (t = 1; t <= top; t++) {
      res = SIMS.search.binary(items, t);
      if (res.index !== returned || !sameList(res.reads, reads)) continue;
      if (runs.length && runs[runs.length - 1][1] === t - 1) runs[runs.length - 1][1] = t; else runs.push([t, t]);
    }
    if (runs.length && runs[runs.length - 1][1] === top) runs[runs.length - 1][1] = 99999;   // no upper end
    return runs;
  }
  function runsSay(runs) {
    var says = runs.map(function (run) {
      if (run[1] === 99999) return 'any number above ' + (run[0] - 1);
      if (run[0] === 1 && run[1] > 1) return 'any number below ' + (run[1] + 1);
      if (run[0] === run[1]) return String(run[0]);
      return run[1] === run[0] + 1 ? run[0] + ' or ' + run[1] : 'any number from ' + run[0] + ' to ' + run[1];
    });
    return says.join(runs.every(function (run) { return run[0] === run[1]; }) ? ' or ' : ', or ');
  }
  kind('B2.4.2', {
    id: 'gostan', q: 9, land: 2, form: 'Gostan', tag: 'the direction of the question', keeps: 'the code, and a corridor in order', of: 60,
    make: function (r) {
      var n, items, target, res, tries = 0;
      do {
        n = r.pick([8, 12, 15, 16]);
        items = corridor(r, n);
        target = aim(r, items, r.pick(['in', 'in', 'in', 'missing', 'missing', 'above', 'below']));
        res = SIMS.search.binary(items, target);
        tries++;
      } while (res.reads.length < 2 && tries < 50);
      var found = res.index >= 0, first = res.reads[0], lastDoor = items[res.reads[res.reads.length - 1]];
      var runs = fitting(items, res.reads, res.index), mine = runs.filter(function (run) { return target >= run[0] && target <= run[1]; })[0];
      var others = runs.filter(function (run) { return run !== mine; });
      var story = res.steps.map(function (st, i) {
        return 'index ' + st.mid + ' holds ' + items[st.mid] + (i === res.steps.length - 1 ? (found ? ', and it stopped there' : ', and no door was left to read after it')
          : st.act === 'right' ? ', and it went right, so the target is bigger' : ', and it went left, so the target is smaller');
      }).join('; ');
      var options = ['bigger than ' + items[first], 'smaller than ' + items[first]], bigger = target > items[first];
      var range2 = found ? null : { lo: mine[0], hi: mine[1], step: 1, d: runsSay(runs) };
      if (others.length) range2.also = others;
      return {
        spec: { items: items, reads: res.reads, returned: res.index },
        stem: [P('`binary_search` ran on this corridor. It read ' + (res.reads.length === 1 ? 'index' : 'indexes') + ' **' + list(res.reads) + '**, in that order, and then returned **' + nf(res.index) + '**. The target is not shown.'), doorsRow(items), CODE('binary_search', { fold: true })],
        parts: [part('After its first read', [[pick('the target is', options, options[bigger ? 0 : 1], [[options[bigger ? 1 : 0], 'Its second read was index ' + res.reads[1] + ', to the ' + (res.reads[1] > first ? 'right' : 'left') + ' of index ' + first + '.']])]]),
          part(found ? 'The target' : 'It returned ' + MINUS + '1, so the target is not on the corridor', [[num(found ? 'the target is flat' : 'one flat number that fits', target,
            found ? [[items[first], 'That is the first door that it read. It went on from there.'], [res.index, 'That is the index that it returned. Read the flat number on that door.']]
              : [[lastDoor, 'It read that door and did not stop, so that flat is not the target.']], range2)]],
            { why: 'In order: ' + story + '.' + (found ? ' The target is flat ' + target + '.' : ' The target is not ' + lastDoor + ', so that leaves ' + runsSay(runs) + '.' + (others.length ? ' The reads alone cannot say on which side of ' + lastDoor + ' it is.' : '')) })]
      };
    }
  });
});
