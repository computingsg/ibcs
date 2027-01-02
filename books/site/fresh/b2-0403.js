/* The fresh questions of unit B2.4.3, Bubble sort and selection sort. Only the page of this unit loads this script: see "Fresh
   questions" in site/README.md. The steps come from site/sims.js, and tools/fresh_answers.py works every answer out again by running
   the printed Python. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var SIMS = typeof module !== 'undefined' && module.exports ? require('../sims.js') : window.SSBD_SIMS;
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, seq = K.seq, MINUS = K.MINUS, nf = K.nf, many = K.many, range = K.range,
    sorted = K.sorted, sameList = K.sameList, P = K.P, TABLE = K.TABLE, ROW = K.ROW;

  // the listings that the unit prints: tools/check-site.js compares each with typeset/gen/b2-0403.json. The last line gives the names there, where they differ
  var CODE = K.listings('B2.4.3', {
    bubble_sort: ['def bubble_sort(a):', '    n = len(a)', '    for p in range(n - 1):', '        for i in range(n - 1 - p):', '            if a[i] > a[i + 1]:', '                a[i], a[i + 1] = a[i + 1], a[i]'],
    selection_sort: ['def selection_sort(a):', '    n = len(a)', '    for i in range(n - 1):', '        small = i', '        for j in range(i + 1, n):', '            if a[j] < a[small]:', '                small = j', '        if small != i:', '            a[i], a[small] = a[small], a[i]'],
    bubble_sort_stop: ['def bubble_sort_stop(a):', '    n = len(a)', '    for p in range(n - 1):', '        swapped = False', '        for i in range(n - 1 - p):', '            if a[i] > a[i + 1]:', '                a[i], a[i + 1] = a[i + 1], a[i]', '                swapped = True', '        if not swapped:', '            return']
  }, { // the Java that the book prints beside the Python
    bubble_sort: ['static void bubbleSort(int[] a) {', '    int n = a.length;', '    for (int p = 0; p < n - 1; p++) {', '        for (int i = 0; i < n - 1 - p; i++) {', '            if (a[i] > a[i + 1]) {', '                int spare = a[i];', '                a[i] = a[i + 1];', '                a[i + 1] = spare;', '            }', '        }', '    }', '}'],
    selection_sort: ['static void selectionSort(int[] a) {', '    int n = a.length;', '    for (int i = 0; i < n - 1; i++) {', '        int small = i;', '        for (int j = i + 1; j < n; j++) {', '            if (a[j] < a[small]) {', '                small = j;', '            }', '        }', '        if (small != i) {', '            int spare = a[i];', '            a[i] = a[small];', '            a[small] = spare;', '        }', '    }', '}'],
    bubble_sort_stop: ['static void bubbleSortStop(int[] a) {', '    int n = a.length;', '    for (int p = 0; p < n - 1; p++) {', '        boolean swapped = false;', '        for (int i = 0; i < n - 1 - p; i++) {', '            if (a[i] > a[i + 1]) {', '                int spare = a[i];', '                a[i] = a[i + 1];', '                a[i + 1] = spare;', '                swapped = true;', '            }', '        }', '        if (!swapped) {', '            return;', '        }', '    }', '}']
  }, { py: { bubble_sort: 'py_bubble', selection_sort: 'py_selection', bubble_sort_stop: 'py_stop' }, jv: { bubble_sort: 'jv_bubble', selection_sort: 'jv_selection', bubble_sort_stop: 'jv_stop' } });

  var SORTS = { bubble: 'bubble sort', selection: 'selection sort' };
  var SORT_CODE = { bubble: 'bubble_sort', selection: 'selection_sort' };
  function slippers(r, n) { return r.sample(range(24, 46), n); } // n pairs of slippers with different sizes
  function startRow(r, n, how) { // a row with a known kind of start
    var up = sorted(slippers(r, n)), i, t;
    if (how === 'backwards') return up.reverse();
    if (how === 'bigfirst') return [up[n - 1]].concat(up.slice(0, n - 1));
    if (how === 'smalllast') return up.slice(1).concat([up[0]]);
    if (how === 'oneswap') { i = r.int(0, n - 2); t = up[i]; up[i] = up[i + 1]; up[i + 1] = t; return up; }
    if (how === 'inorder') return up;
    do { up = r.shuffle(up); } while (sameList(up, sorted(up)));
    return up;
  }
  function pairsRow(row, cap) { return ROW(row, cap, 'pairs'); }
  function swapsIn(name, res, pass) { // the swaps of one pass
    return res.events.filter(function (e) { return e.pass === pass && e.yes && e.t === (name === 'bubble' ? 'look' : 'end'); }).length;
  }
  function firstSwapOnly(row) { // a walk that stops at its first swap: a common slip
    var a = row.slice(), t;
    for (var i = 0; i < a.length - 1; i++) if (a[i] > a[i + 1]) { t = a[i]; a[i] = a[i + 1]; a[i + 1] = t; break; }
    return a;
  }
  function walkFromRight(row) { // one walk from the right, which carries the smallest pair to the front: a common mix-up
    var a = row.slice(), t;
    for (var i = a.length - 1; i > 0; i--) if (a[i] < a[i - 1]) { t = a[i]; a[i] = a[i - 1]; a[i - 1] = t; }
    return a;
  }
  function smallestToFront(row) { // the smallest pair moved to the front, with the others pushed along: not what a swap does
    var a = row.slice(), m = a.indexOf(Math.min.apply(null, a));
    a.splice(m, 1);
    return [row[m]].concat(a);
  }
  function permutations(a) {
    if (a.length <= 1) return [a];
    var out = [];
    a.forEach(function (x, i) { permutations(a.slice(0, i).concat(a.slice(i + 1))).forEach(function (p) { out.push([x].concat(p)); }); });
    return out;
  }
  var ONCE = 'Selection sort only remembers a place during its walk. When does it swap?';
  var AT_END = 'That is the row at the very end.';

  kind('B2.4.3', {
    id: 'pass1', q: 1, land: 1, form: 'Compare', tag: 'the sort', keeps: 'the row; pass 1 only', of: 60,
    make: function (r) {
      var n = r.pick([5, 6]), row = startRow(r, n, 'mess'), b = SIMS.sorts.bubble(row), s = SIMS.sorts.selection(row), end = sorted(row);
      var bs = swapsIn('bubble', b, 1), ss = swapsIn('selection', s, 1);
      return {
        spec: { row: row },
        stem: [P('Pairs of slippers stand in a row outside the flat, and the numbers are their sizes. Each printed sort makes **one pass** over the row.'), pairsRow(row, 'The row at the start'), CODE('bubble_sort', { fold: true }), CODE('selection_sort', { fold: true })],
        parts: [part('The row after pass 1', [
          [seq('bubble sort', b.rows[0], [[s.rows[0], 'That is the row after pass 1 of selection sort.'], [end, AT_END + ' This is pass 1 only.'], [firstSwapOnly(row), 'A pass is one whole walk. Do not stop at the first swap: carry on to the end of the row.'],
            [walkFromRight(row), 'A pass of this bubble sort carries the biggest pair to the right-hand end. It does not bring the smallest pair to the front.']])],
          [seq('selection sort', s.rows[0], [[b.rows[0], 'That is the row after pass 1 of bubble sort.'], [end, AT_END + ' This is pass 1 only.'], [smallestToFront(row), 'Selection sort swaps the smallest pair with the pair in the first place. The pairs between them do not move.']])]
        ]),
        part('Swaps made in pass 1', [[num('bubble sort', bs, [[b.swaps, 'That is the count for the whole bubble sort. This is pass 1 only.']]),
          num('selection sort', ss, [[bs, ONCE], ss === 0 ? [1, 'Where does the smallest pair stand at the start? What does the last `if` of the code do then?'] : null])]],
        { show: [TABLE(['', 'the row after pass 1', 'swaps'], [['bubble sort', b.rows[0].join(' '), String(bs)], ['selection sort', s.rows[0].join(' '), String(ss)]])],
          why: 'Bubble sort swapped neighbours and carried ' + end[n - 1] + ', the biggest pair, to the end. Selection sort looked for ' + end[0] + ', the smallest pair, and ' + (ss ? 'swapped it into the first place.' : 'found it in the first place already.') })]
      };
    }
  });

  kind('B2.4.3', {
    id: 'passk', q: 2, land: 1, form: 'Trace', tag: 'the pass', keeps: 'the row and the sort', of: 60,
    make: function (r) {
      var n = r.pick([5, 6]), name = r.pick(['bubble', 'selection']), other = name === 'bubble' ? 'selection' : 'bubble', k = r.pick([2, 3]), row, res, tries = 0;
      do { row = startRow(r, n, 'mess'); res = SIMS.sorts[name](row); tries++; } while (sameList(res.rows[k - 2], sorted(row)) && tries < 20);
      var alt = SIMS.sorts[other](row), sw = swapsIn(name, res, k);
      var finds = res.events.filter(function (e) { return e.pass === k && e.t === 'look' && e.yes; }).length;
      return {
        spec: { row: row, sort: name, pass: k },
        stem: [P('Follow the printed `' + SORT_CODE[name] + '` on this row of slippers, pass by pass.'), pairsRow(row, 'The row at the start'), CODE(SORT_CODE[name], { fold: true })],
        parts: [part('Pass ' + k + ' of ' + SORTS[name], [
          [seq('the row after pass ' + k, res.rows[k - 1], [[res.rows[k - 2], 'That is the row after pass ' + (k - 1) + '. Walk once more.'], res.rows[k] ? [res.rows[k], 'That is the row after pass ' + (k + 1) + '. Stop one pass earlier.'] : null,
            [alt.rows[k - 1], 'That is the row after pass ' + k + ' of ' + SORTS[other] + '.'], [sorted(row), AT_END + ' Stop after pass ' + k + '.']])],
          [num('swaps made in pass ' + k, sw, name === 'selection'
            ? [[finds, ONCE], sw === 0 ? [1, 'Where does the smallest pair that is left stand? What does the last `if` of the code do then?'] : null]
            : [[res.swaps, 'That is the count for the whole sort.'], [n - k, 'That is the number of looks in pass ' + k + '. Count only the looks that end in a swap.']])]
        ], { show: [TABLE(['', 'the row', 'swaps'], range(1, k + 1).map(function (p) { return ['after pass ' + p, res.rows[p - 1].join(' '), String(swapsIn(name, res, p))]; }))] })]
      };
    }
  });

  kind('B2.4.3', {
    id: 'small', q: 3, land: 1, form: 'Trace', tag: 'how the trace is kept', keeps: 'the row; selection sort', of: 60,
    make: function (r) {
      var n = 5, row, res, ends, quiet, tries = 0;
      do { // one pass or two that swap nothing, and a row that is not yet in order after pass 2
        row = startRow(r, n, 'mess');
        res = SIMS.sorts.selection(row);
        ends = res.events.filter(function (e) { return e.t === 'end'; });
        quiet = ends.filter(function (e) { return !e.yes; }).length;
        tries++;
      } while ((quiet < 1 || quiet > 2 || sameList(res.rows[1], sorted(row))) && tries < 400);
      var alt = SIMS.sorts.bubble(row), up = sorted(row), passes = range(1, n);
      function before(k) { return k === 1 ? row : res.rows[k - 2]; }
      var smalls = passes.map(function (k) {
        var e = ends[k - 1], v = before(k)[e.j], rest = row.slice(e.i), stale = e.i + rest.indexOf(Math.min.apply(null, rest));   // stale: the answer of someone who still reads the row at the start
        return num('`small` in pass ' + k, e.j, [[v, '`small` holds an index, not a size. At which index does ' + v + ' stand?'],
          k > 1 && stale !== e.j ? [stale, 'That fits the row as it stood at the start. Earlier passes have changed it: use the row after pass ' + (k - 1) + '.'] : null]);
      });
      var swaps = passes.map(function (k) {
        var yes = ends[k - 1].yes;
        return pick('pass ' + k + ' ends with', ['a swap', 'no swap'], yes ? 'a swap' : 'no swap', [[yes ? 'no swap' : 'a swap', 'Pass ' + k + ': compare `small` and `i` when the walk has ended. What does the last `if` of the code do then?']]);
      });
      function after(k) {
        return seq('the row after pass ' + k, res.rows[k - 1], [[res.rows[k - 2], 'That is the row after pass ' + (k - 1) + '. Walk once more.'], [res.rows[k], 'That is the row after pass ' + (k + 1) + '. Stop one pass earlier.'],
          [alt.rows[k - 1], 'That is the row after pass ' + k + ' of bubble sort.'], [up, AT_END + ' Stop after pass ' + k + '.']]);
      }
      return {
        spec: { row: row },
        stem: [P('Trace the printed `selection_sort` on this row of slippers by its variables. For `small`, write the value that it holds when the walk of the pass has ended.'), pairsRow(row, 'The row at the start'), CODE('selection_sort', { fold: true })],
        parts: [part('Selection sort on this row, passes 1 to ' + (n - 1), [smalls, swaps, [after(2), after(3)]],
          { show: [TABLE(['pass', '`i`', '`small`', 'swap', 'the row after the pass'], passes.map(function (k) {
            var e = ends[k - 1], was = before(k);
            return [String(k), String(e.i), String(e.j), e.yes ? was[e.i] + ' and ' + was[e.j] : 'no swap', res.rows[k - 1].join(' ')];
          }))] })]
      };
    }
  });

  kind('B2.4.3', {
    id: 'start', q: 5, land: 2, form: 'Predict', tag: 'the starting order', keeps: 'both sorts, and the number of pairs', of: 60,
    make: function (r) {
      var n = r.pick([5, 6, 7]), how = r.pick(['inorder', 'backwards', 'bigfirst', 'smalllast', 'oneswap', 'mess', 'mess', 'backwards', 'bigfirst', 'smalllast']), row = startRow(r, n, how);
      var b = SIMS.sorts.bubble(row), s = SIMS.sorts.selection(row), stop = SIMS.sorts.bubbleStop(row), most = n * (n - 1) / 2, terms = range(1, n).reverse().join(' + ');
      var noFlag = 'The printed sorts have no flag. They make every comparison, whatever the start.';
      return {
        spec: { row: row },
        stem: [P('Both printed sorts put this row of slippers in order. Guess first, then count.'), pairsRow(row, 'The row at the start'), CODE('bubble_sort', { fold: true }), CODE('selection_sort', { fold: true })],
        parts: [part('Swaps to put the row in order', [
          [num('bubble sort', b.swaps, [[s.swaps, 'That is the count for selection sort. Bubble sort moves a pair one place with each swap.'],
            how === 'backwards' ? [n - 1, 'Bubble sort swaps neighbours only. In a row that stands backwards, every size has every smaller size on its right: count them all.'] : [most, 'That is the count for a row that stands backwards. This row is not as bad.']])],
          [num('selection sort', s.swaps, [[b.swaps, 'That is the count for bubble sort. Selection sort swaps at most once in a pass.'], [n - 1, 'It swaps only in a pass where the smallest pair that is left is not yet in its place.']])]
        ]), part('Comparisons, whatever the start', [[num('by each sort, for ' + n + ' pairs', most, [[stop.looks, noFlag], [0, noFlag], [n - 1, 'That is pass 1 only. Add the looks of the later passes.'],
          [n * n, 'Pass 1 makes ' + (n - 1) + ' comparisons, and each later pass makes one fewer.'], [b.swaps, 'Count the looks, not the swaps.']])]],
        { why: 'Count the times that a bigger size stands somewhere to the left of a smaller one: ' + b.swaps + '. Bubble sort repairs one of those with each swap. Selection sort swaps at most once in a pass: ' + s.swaps + ' here. Both make ' + terms + ' = ' + most + ' comparisons, because neither looks at how the row starts.' })]
      };
    }
  });

  // bubble sort with line 4 changed: the walk of pass p (counted from 0) makes looks(n, p) looks
  var WALKS = {
    far: { py: 'range(n - 1)', jv: 'i < n - 1', looks: function (n) { return n - 1; }, says: 'Every walk now goes to the end of the row.' },
    short: { py: 'range(n - 2 - p)', jv: 'i < n - 2 - p', looks: function (n, p) { return n - 2 - p; }, says: 'Every walk now stops one look earlier.' },
    past: { py: 'range(n - p)', jv: 'i < n - p', looks: function (n, p) { return n - p; } }
  };
  function bubbleWalks(row, looks) {
    var a = row.slice(), n = a.length, made = 0, t;
    for (var p = 0; p < n - 1; p++) {
      for (var i = 0; i < looks(n, p); i++) {
        if (i + 1 > n - 1) return { row: a, looks: made, stops: { pass: p + 1, i: i, index: i + 1 } };   // line 5 reads past the end of the row
        made++;
        if (a[i] > a[i + 1]) { t = a[i]; a[i] = a[i + 1]; a[i + 1] = t; }
      }
    }
    return { row: a, looks: made };
  }

  kind('B2.4.3', {
    id: 'walkend', q: 6, land: 2, form: 'Can or not?', tag: 'where each walk ends', keeps: 'the rest of bubble sort', of: 60,
    make: function (r) {
      var how = r.pick(['far', 'short']), w = WALKS[how], n = r.pick(how === 'far' ? [4, 5, 7, 8] : [4, 5, 6, 7]), row, up, tries = 0;
      do { row = startRow(r, n, 'mess'); up = sorted(row); tries++; } while (row[n - 1] === up[n - 1] && tries < 50);   // the biggest pair does not start in the last place
      var res = bubbleWalks(row, w.looks), most = n * (n - 1) / 2, ok = sameList(res.row, up), last = row[n - 1], edits = [['range(n - 1 - p)', w.py]];
      var walks = 'There are still n ' + MINUS + ' 1 walks. How many looks does each one make now?';
      var terms = range(0, n - 1).map(function (p) { return w.looks(n, p); }).filter(function (x) { return x > 0; }).join(' + ');
      return {
        spec: { row: row, edits: edits },
        stem: [P('A classmate changes line 4 of `bubble_sort`. ' + w.says + ' The changed code runs on this row of slippers.'), pairsRow(row, 'The row at the start'),
          CODE('bubble_sort', { edits: edits, java: [['i < n - 1 - p', w.jv]], cap: 'The changed line is marked' })],
        parts: [part('The changed code on this row', [
          [pick('does the row come out in order?', ['yes', 'no'], ok ? 'yes' : 'no', [ok
            ? ['no', 'Which pairs do the extra looks compare? Would any of them swap?']
            : ['yes', 'No walk reaches the last place now, so ' + last + ' stays there. The biggest size, ' + up[n - 1] + ', belongs in that place.']])],
          [num('comparisons made on these ' + n + ' pairs', res.looks, how === 'far'
            ? [[most, 'That is the count of the printed code. Without `- p`, a later walk is no shorter than the first one.'], [n * (n - 1), walks], [n * n, walks]]
            : [[most, 'That is the count of the printed code. Each walk is now one look shorter.'], [most - 1, 'Every walk loses a look, not only the first one.']])]
        ], { why: how === 'far'
          ? 'Each of the ' + (n - 1) + ' walks now makes ' + (n - 1) + ' looks: ' + (n - 1) + ' × ' + (n - 1) + ' = ' + res.looks + '. The ' + (res.looks - most) + ' extra looks compare pairs that are already in place, so they never swap.'
          : 'The walks now make ' + terms + (n > 3 ? ' = ' + res.looks : '') + ' looks. None of them reaches the last place, so ' + last + ' never moves. The row comes out as ' + res.row.join(', ') + '.' })]
      };
    }
  });

  kind('B2.4.3', {
    id: 'toofar', q: 7, land: 2, form: 'Sabo', tag: 'one number in line 4', keeps: 'the rest of bubble sort', bug: true,
    list: [4, 5, 7, 8, 10, 12, 20, 50, 100],
    make: function (r, n) {
      var w = WALKS.past, s = bubbleWalks(range(0, n), w.looks).stops, edits = [['range(n - 1 - p)', w.py]], early = 'Follow the very first walk. Does it stay inside the row?';
      return {
        spec: { n: n, edits: edits },
        stem: [P('Another classmate thinks that the `- 1` in line 4 of `bubble_sort` is a typing mistake, and deletes it. Sabo this version: follow it on any row of **' + n + ' pairs**. It stops with an error.'),
          CODE('bubble_sort', { edits: edits, java: [['i < n - 1 - p', w.jv]], cap: 'The changed line is marked' })],
        parts: [part('Where the changed code stops, on a row of ' + n + ' pairs', [
          [num('it stops in pass', s.pass, [[2, early], [n - 1, early], [n, early]]),
            num('when `i` is', s.i, [[n, 'Line 5 also reads `a[i + 1]`. At which `i` does that go past the end of the row?'],
              [n - 2, 'When `i` is ' + (n - 2) + ', line 5 reads `a[' + (n - 1) + ']`. That is the last pair, and it is still in the row.']])],
          [num('the index that line 5 cannot read', s.index, [[n - 1, 'Index ' + (n - 1) + ' is the last one in a row of ' + n + ' pairs, and line 5 can read it. Line 5 also reads `a[i + 1]`.']])]
        ], { why: 'A row of ' + n + ' pairs has the indexes 0 to ' + (n - 1) + '. In pass 1 the walk now goes on until `i` is ' + (n - 1) + ', and line 5 reads `a[i + 1]`, which is `a[' + n + ']`. No pair stands there. Python stops with an IndexError, and Java with an ArrayIndexOutOfBoundsException.' })]
      };
    }
  });

  kind('B2.4.3', {
    id: 'flag', q: 8, land: 2, form: 'Like that also can?', tag: 'one flag', keeps: 'the walks of bubble sort', of: 60,
    make: function (r) {
      var n = r.pick([5, 6]), how = r.pick(['inorder', 'oneswap', 'bigfirst', 'smalllast', 'mess', 'mess', 'backwards', 'oneswap', 'bigfirst', 'smalllast']), row = startRow(r, n, how);
      var st = SIMS.sorts.bubbleStop(row), b = SIMS.sorts.bubble(row), most = n * (n - 1) / 2;
      var per = range(1, st.passes + 1).map(function (p) { return swapsIn('bubble', b, p); }), looks = range(1, st.passes + 1).map(function (p) { return n - p; });
      var quiet = per[per.length - 1] === 0;   // the last pass made no swap, so the flag ended the sort
      return {
        spec: { row: row },
        stem: [P('`bubble_sort_stop` is bubble sort with a flag. It returns after a pass that made no swap.'), pairsRow(row, 'The row at the start'), CODE('bubble_sort_stop', { mark: [4, 8, 9, 10], jmark: [4, 10, 13, 14, 15], cap: 'The lines of the flag are marked' })],
        parts: [part('`bubble_sort_stop` on this row', [
          [num('passes made', st.passes, [[0, 'How does the function learn that nothing needs a swap?'], quiet ? [st.passes - 1, 'That pass still makes a swap, so `swapped` is `True` at its end. Does the function stop there?'] : null,
            st.passes < n - 1 ? [n - 1, 'The flag lets it stop early here. Find the first pass with no swap.'] : [1, 'A swap in a pass means that it must walk again.']])],
          [num('comparisons made', st.looks, [[most, 'That is the count without the flag. Add only the passes that were made.'], [st.passes, 'Each pass makes several comparisons. How many does pass 1 make?'], [st.swaps, 'Count the looks, not the swaps.']])]
        ], { why: 'Swaps in each pass: ' + per.join(', ') + '. ' + (quiet ? 'Pass ' + st.passes + ' made no swap, so the flag stayed `False` and the function returned.' : 'Every pass made a swap, so the flag never stopped it early.') +
          ' Comparisons: ' + looks.join(' + ') + (looks.length > 1 ? ' = ' + st.looks : '') + '.' })]
      };
    }
  });

  kind('B2.4.3', {
    id: 'gostan', q: 10, p: 'a', land: 2, form: 'Gostan', tag: 'the direction of the question', keeps: 'two passes of one sort', of: 60,
    make: function (r) {
      var row, b, s, name, up, shown, ok, tries = 0;
      do { // the second row must carry the mark of one sort only
        row = startRow(r, 6, 'mess');
        b = SIMS.sorts.bubble(row);
        s = SIMS.sorts.selection(row);
        up = sorted(row);
        name = r.pick(['bubble', 'selection']);
        shown = (name === 'bubble' ? b : s).rows[1];
        ok = !sameList(b.rows[1], s.rows[1]) && !sameList(b.rows[2], s.rows[2]) && !sameList(shown, up) &&
          (name === 'bubble' ? !(shown[0] === up[0] && shown[1] === up[1]) : !(shown[4] === up[4] && shown[5] === up[5]));
        tries++;
      } while (!ok && tries < 300);
      var res = name === 'bubble' ? b : s, other = name === 'bubble' ? s : b, otherName = name === 'bubble' ? 'selection' : 'bubble';
      return {
        spec: { row: row, shown: shown },
        stem: [P('One of the two printed sorts made **two passes** over the first row of slippers and left the second row.'), pairsRow(row, 'The row at the start'), pairsRow(shown, 'The row after two passes'), CODE('bubble_sort', { fold: true }), CODE('selection_sort', { fold: true })],
        parts: [part('Which sort made the second row?', [[pick('the sort', ['bubble sort', 'selection sort'], SORTS[name],
          [[SORTS[otherName], 'Two passes of bubble sort put the two biggest pairs in place at the right-hand end. Two passes of selection sort put the two smallest pairs in place in front. Which do you see?']])]],
        { why: name === 'bubble' ? 'The two biggest pairs, ' + up[4] + ' and ' + up[5] + ', stand in place at the right-hand end, and the two smallest are not both in place in front. Two passes of bubble sort do that.'
          : 'The two smallest pairs, ' + up[0] + ' and ' + up[1] + ', stand in place in front, and the two biggest are not both in place at the end. Two passes of selection sort do that.' }),
        part('One more pass of the same sort', [[seq('the row after pass 3', res.rows[2], [[other.rows[2], 'That is pass 3 of the other sort.'], [shown, 'That is the row after pass 2. Walk once more.'], [up, AT_END + ' One more pass only.']])]])]
      };
    }
  });

  kind('B2.4.3', {
    id: 'own', q: 10, p: 'b', land: 2, form: 'Gostan', tag: 'the direction of the question', keeps: 'both sorts',
    list: (function () { // for rows of four and of five: each pair of counts that some row gives, with the rows that give it
      var out = [];
      [4, 5].forEach(function (n) {
        var seen = {};
        permutations(range(1, n + 1)).forEach(function (p) { var sw = SIMS.swaps(p), key = sw.bubble + '/' + sw.selection; (seen[key] = seen[key] || []).push(p); });
        Object.keys(seen).forEach(function (key) {
          var bs = +key.split('/')[0], ss = +key.split('/')[1];
          if (bs >= 2 && !(n === 4 && bs === 3 && ss === 1)) out.push([n, bs, ss, seen[key]]);   // not the book's own, and not the ones with a single swap
        });
      });
      return out;
    })(),
    make: function (r, c) {
      var n = c[0], bs = c[1], ss = c[2], up = sorted(slippers(r, n)), example = r.pick(c[3]).map(function (x) { return up[x - 1]; }), word = n === 4 ? 'four' : 'five';
      return {
        spec: { n: n, want: { bubble: bs, selection: ss }, example: example },
        stem: [P('Make a row of your own. The page runs both printed sorts on it and counts their swaps.'), CODE('bubble_sort', { fold: true }), CODE('selection_sort', { fold: true })],
        parts: [part('A row of ' + word + ' sizes on which bubble sort makes exactly ' + many(bs, 'swap', 'swaps') + ' and selection sort exactly ' + many(ss, 'swap', 'swaps'),
          [[{ k: 'own', l: 'your row of ' + word + ' sizes', n: n, sim: 'swaps', want: { bubble: bs, selection: ss }, tell: 'On your row, bubble sort makes {bubbleSays} and selection sort makes {selectionSays}.', a: example.map(String), d: 'one that works: ' + example.join(', ') }]],
          { why: 'Bubble sort makes one swap each time a bigger size stands somewhere to the left of a smaller one, so the row needs exactly ' + bs + ' of those. Selection sort swaps once in every pass where the smallest pair that is left is not yet in its place.' })]
      };
    }
  });

  var COUNT = { 2: 'two', 3: 'three', 5: 'five', 10: 'ten' };
  kind('B2.4.3', {
    id: 'topk', q: 13, p: 'b', land: 3, form: 'Predict', tag: 'how much must be in order', keeps: 'selection sort',
    list: (function () {
      var out = [];
      [100, 200, 400, 500, 800, 1000].forEach(function (n) { [2, 3, 5, 10].forEach(function (k) { if (!(n === 1000 && k === 3)) out.push([n, k]); }); });   // not the book's own
      return out;
    })(),
    make: function (r, c) {
      var n = c[0], k = c[1], some = k * (n - 1) - k * (k - 1) / 2, full = n * (n - 1) / 2;
      var terms = k <= 3 ? range(1, k + 1).map(function (p) { return nf(n - p); }).join(' + ') : nf(n - 1) + ' + ' + nf(n - 2) + ' + … + ' + nf(n - k);
      var edits = [['range(n - 1)', 'range(' + k + ')'], ['a[j] < a[small]', 'a[j] > a[small]']];
      return {
        spec: { n: n, top: k, edits: edits },
        stem: [P('An arcade machine keeps the score of every game of the day, in no order. At closing time it shows only the **' + COUNT[k] + ' best scores**. Today there were **' + nf(n) + ' games**.'),
          P('The machine uses `selection_sort` with two lines changed. Each pass now finds the biggest score that is left, and the sort stops after ' + COUNT[k] + ' passes.'),
          CODE('selection_sort', { edits: edits, java: [['i < n - 1', 'i < ' + k], ['a[j] < a[small]', 'a[j] > a[small]']], cap: 'The two changed lines are marked' })],
        parts: [part('Comparisons for ' + nf(n) + ' games', [
          [num('the ' + COUNT[k] + ' passes', some, [[k * (n - 1), 'Each pass is one look shorter than the one before.'],
            [k * n, 'No score is compared with itself, and each pass is one look shorter than the one before.']])],
          [num('the full sort', full, [[n * n, 'The passes get shorter each time, from ' + nf(n - 1) + ' looks down to 1.'],
            [n * (n - 1), 'That compares every two scores twice.']])]
        ], { why: terms + ' = ' + nf(some) + '. The full sort makes ' + nf(full) + ' comparisons, about ' + nf(Math.round(full / some)) + ' times as many, and the machine shows the same ' + COUNT[k] + ' scores.' })]
      };
    }
  });
});
