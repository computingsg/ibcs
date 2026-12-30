/* Fresh questions for the flats of Blk B2 floor 04.
   Each kind follows one question of a flat's stairs: the same form and the same dial, with new numbers.
   A question is made from its number alone, so "No. 7" of a kind is the same question for everyone, and
   tools/check-site.js can check every one of them before the page is published: the answers here come from
   site/sims.js, and tools/fresh_answers.py works them out again by running the printed Python.
   A question is { n, of, spec, stem: [BLOCK], parts: [PART] }: the same parts and blanks as in site/data, so
   the page marks it the same way. "spec" is what fresh_answers.py needs to answer it without this file. */
(function (root) {
  'use strict';
  var node = typeof module !== 'undefined' && module.exports;
  var SIMS = node ? require('./sims.js') : root.SSBD_SIMS;
  var BIGO = ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)', 'O(n²)', 'O(2ⁿ)'];
  var MINUS = '\u2212';

  // ---------- the printed listings (tools/check-site.js compares each with typeset/gen) ----------
  var PY = {
    count_dish: ['def count_dish(dishes, name):', '    count = 0', '    for dish in dishes:', '        if dish == name:', '            count = count + 1', '    return count'],
    has_repeat: ['def has_repeat(dishes):', '    n = len(dishes)', '    for i in range(n):', '        for j in range(i + 1, n):', '            if dishes[i] == dishes[j]:', '                return True', '    return False'],
    linear_search: ['def linear_search(items, target):', '    for i in range(len(items)):', '        if items[i] == target:', '            return i', '    return -1'],
    binary_search: ['def binary_search(items, target):', '    low = 0', '    high = len(items) - 1', '    while low <= high:', '        mid = (low + high) // 2', '        if items[mid] == target:', '            return mid', '        elif items[mid] < target:', '            low = mid + 1', '        else:', '            high = mid - 1', '    return -1'],
    bubble_sort: ['def bubble_sort(a):', '    n = len(a)', '    for p in range(n - 1):', '        for i in range(n - 1 - p):', '            if a[i] > a[i + 1]:', '                a[i], a[i + 1] = a[i + 1], a[i]'],
    selection_sort: ['def selection_sort(a):', '    n = len(a)', '    for i in range(n - 1):', '        small = i', '        for j in range(i + 1, n):', '            if a[j] < a[small]:', '                small = j', '        if small != i:', '            a[i], a[small] = a[small], a[i]'],
    bubble_sort_stop: ['def bubble_sort_stop(a):', '    n = len(a)', '    for p in range(n - 1):', '        swapped = False', '        for i in range(n - 1 - p):', '            if a[i] > a[i + 1]:', '                a[i], a[i + 1] = a[i + 1], a[i]', '                swapped = True', '        if not swapped:', '            return'],
    lunch: ['def lunch(n):', '    if n == 0:', '        print("makan!")', '        return', '    print("take off tier", n)', '    lunch(n - 1)', '    print("put back tier", n)'],
    off: ['def off(n):', '    if n == 0:', '        return', '    print("off", n)', '    off(n - 1)'],
    back: ['def back(n):', '    if n == 0:', '        return', '    back(n - 1)', '    print("back", n)'],
    echo: ['def echo(word):', '    if word == "":', '        return', '    print(word)', '    echo(word[1:])'],
    wash: ['def wash(floor):', '    if floor == 0:', '        print("water off")', '        return', '    print("wash floor", floor)', '    wash(floor - 1)', '    print("take sign", floor)'],
    more: ['def more(empties):', '    if empties < 10:', '        return 0', '    cans = empties // 10', '    return cans + more(cans + empties % 10)'],
    side: ['def side(a, b):', '    if b == 0:', '        return a', '    return side(b, a % b)'],
    plates: ['def plates(dishes, take):', '    if take == 0 or take == dishes:', '        return 1', '    with_it = plates(dishes - 1, take - 1)', '    without = plates(dishes - 1, take)', '    return with_it + without']
  };
  var JV = { // the Java that the book prints beside the Python
    has_repeat: ['static boolean hasRepeat(String[] dishes) {', '    int n = dishes.length;', '    for (int i = 0; i < n; i++) {', '        for (int j = i + 1; j < n; j++) {', '            if (dishes[i].equals(dishes[j])) {', '                return true;', '            }', '        }', '    }', '    return false;', '}'],
    linear_search: ['static int linearSearch(int[] items, int target) {', '    for (int i = 0; i < items.length; i++) {', '        if (items[i] == target) {', '            return i;', '        }', '    }', '    return -1;', '}'],
    binary_search: ['static int binarySearch(int[] items, int target) {', '    int low = 0;', '    int high = items.length - 1;', '    while (low <= high) {', '        int mid = (low + high) / 2;', '        if (items[mid] == target) {', '            return mid;', '        } else if (items[mid] < target) {', '            low = mid + 1;', '        } else {', '            high = mid - 1;', '        }', '    }', '    return -1;', '}'],
    bubble_sort: ['static void bubbleSort(int[] a) {', '    int n = a.length;', '    for (int p = 0; p < n - 1; p++) {', '        for (int i = 0; i < n - 1 - p; i++) {', '            if (a[i] > a[i + 1]) {', '                int spare = a[i];', '                a[i] = a[i + 1];', '                a[i + 1] = spare;', '            }', '        }', '    }', '}'],
    selection_sort: ['static void selectionSort(int[] a) {', '    int n = a.length;', '    for (int i = 0; i < n - 1; i++) {', '        int small = i;', '        for (int j = i + 1; j < n; j++) {', '            if (a[j] < a[small]) {', '                small = j;', '            }', '        }', '        if (small != i) {', '            int spare = a[i];', '            a[i] = a[small];', '            a[small] = spare;', '        }', '    }', '}'],
    bubble_sort_stop: ['static void bubbleSortStop(int[] a) {', '    int n = a.length;', '    for (int p = 0; p < n - 1; p++) {', '        boolean swapped = false;', '        for (int i = 0; i < n - 1 - p; i++) {', '            if (a[i] > a[i + 1]) {', '                int spare = a[i];', '                a[i] = a[i + 1];', '                a[i + 1] = spare;', '                swapped = true;', '            }', '        }', '        if (!swapped) {', '            return;', '        }', '    }', '}'],
    lunch: ['static void lunch(int n) {', '    if (n == 0) {', '        System.out.println("makan!");', '        return;', '    }', '    System.out.println("take off tier " + n);', '    lunch(n - 1);', '    System.out.println("put back tier " + n);', '}'],
    wash: ['static void wash(int floor) {', '    if (floor == 0) {', '        System.out.println("water off");', '        return;', '    }', '    System.out.println("wash floor " + floor);', '    wash(floor - 1);', '    System.out.println("take sign " + floor);', '}'],
    more: ['static int more(int empties) {', '    if (empties < 10) {', '        return 0;', '    }', '    int cans = empties / 10;', '    return cans + more(cans + empties % 10);', '}']
  };

  // ---------- chance from a number, so that a question can be made again ----------
  function hash(s) {
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function chance(seed) {
    var a = seed >>> 0;
    function next() {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }
    var r = {
      next: next,
      int: function (lo, hi) { return lo + Math.floor(next() * (hi - lo + 1)); },
      pick: function (list) { return list[Math.floor(next() * list.length)]; },
      bool: function (p) { return next() < (p == null ? 0.5 : p); },
      shuffle: function (list) {
        var b = list.slice();
        for (var i = b.length - 1; i > 0; i--) { var j = Math.floor(next() * (i + 1)), t = b[i]; b[i] = b[j]; b[j] = t; }
        return b;
      },
      sample: function (list, k) { return r.shuffle(list).slice(0, k); }
    };
    return r;
  }

  // ---------- words and numbers ----------
  function nf(n) { // 1,000,000 and −1
    var s = String(Math.abs(n)).split('.');
    s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return (n < 0 ? MINUS : '') + s.join('.');
  }
  function many(n, one, more) { return nf(n) + ' ' + (n === 1 ? one : more); }
  function list(a) { return a.map(function (x) { return typeof x === 'number' ? nf(x) : x; }).join(', '); }
  function sum(a) { return a.reduce(function (x, y) { return x + y; }, 0); }
  function range(a, b) { var out = []; for (var i = a; i < b; i++) out.push(i); return out; }
  function sorted(a) { return a.slice().sort(function (x, y) { return x - y; }); }
  function sameList(a, b) { return a.length === b.length && a.every(function (x, i) { return x === b[i]; }); }

  // ---------- blanks, parts and blocks, in the shapes of site/data ----------
  function traps(right, wrong, keep) { // [[value, hint], ...]: without the right answer and without repeats
    var out = [], seen = [JSON.stringify(right)];
    (wrong || []).forEach(function (t) {
      if (!t) return;
      var key = JSON.stringify(t[0]);
      if (seen.indexOf(key) >= 0 || (keep && !keep(t[0]))) return;
      seen.push(key);
      out.push({ v: t[0], say: t[1] });
    });
    return out;
  }
  function num(l, a, wrong, more) {
    var f = { k: 'num', l: l, a: a }, key;
    if (more) for (key in more) f[key] = more[key];
    var t = traps(a, wrong, function (v) {
      return typeof v === 'number' && isFinite(v) && !(f.lo != null && v >= f.lo && v <= f.hi) && !(f.also || []).some(function (run) { return v >= run[0] && v <= run[1]; });
    });
    if (t.length) f.t = t;
    return f;
  }
  function pick(l, o, right, wrong) { // the right option and the traps are named by their words
    var f = { k: 'pick', l: l, o: o, a: [o.indexOf(right)] };
    var t = traps(right, wrong, function (v) { return o.indexOf(v) >= 0; }).map(function (x) { return { v: o.indexOf(x.v), say: x.say }; });
    if (t.length) f.t = t;
    return f;
  }
  function seq(l, a, wrong) {
    var s = a.map(String), f = { k: 'seq', l: l, a: s };
    var t = traps(s, (wrong || []).map(function (x) { return x && [x[0].map(String), x[1]]; }), function (v) { return v.length > 0; });
    if (t.length) f.t = t;
    return f;
  }
  function text(l, answers, wrong, shown) {
    var f = { k: 'text', l: l, a: answers };
    if (shown) f.d = shown;
    var t = traps(null, wrong, function (v) { return answers.indexOf(v) < 0; });
    if (t.length) f.t = t;
    return f;
  }
  function part(say, marks, more) { // marks: the things to mark. Each is a list of blanks, or { f: blanks, why: the working }
    var p = { say: say, m: marks.length, mk: marks.map(function (m) { return Array.isArray(m) ? { f: m } : m; }) }, key;
    if (more) for (key in more) p[key] = more[key];
    return p;
  }
  function P(x) { return { t: 'p', x: x }; }
  function TABLE(head, rows, cap) { var b = { t: 'table', head: head, rows: rows }; if (cap) b.cap = cap; return b; }
  function ROW(cells, cap, what) { var b = { t: 'row', cells: cells.map(String), what: what || 'doors' }; if (cap) b.cap = cap; return b; }
  // a listing. edits: [[old, new], ...], each changing the one line that holds "old"; the changed lines are marked
  function edited(lines, edits) {
    var out = lines.slice(), mark = [];
    (edits || []).forEach(function (e) {
      var at = -1;
      out.forEach(function (line, i) { if (line.indexOf(e[0]) >= 0) { if (at >= 0) throw new Error('two lines hold ' + e[0]); at = i; } });
      if (at < 0) throw new Error('no line holds ' + e[0]);
      out[at] = out[at].replace(e[0], e[1]);
      if (mark.indexOf(at + 1) < 0) mark.push(at + 1);
    });
    return { lines: out, mark: mark.sort(function (a, b) { return a - b; }) };
  }
  // name: a printed listing. more: { cap, fold: true to keep it closed until asked for, edits, java: the same edits in the Java, mark }
  function CODE(name, more) {
    more = more || {};
    var py = edited(PY[name], more.edits);
    var b = { t: 'code', lang: 'python', lines: py.lines };
    var mark = more.mark || py.mark;
    if (mark.length) b.mark = mark;
    if (more.cap) b.cap = more.cap;
    if (more.fold) b.fold = more.fold === true ? 'The code, as the book prints it: `' + name + '`' : more.fold;
    if (JV[name] && (!more.edits || more.java)) {
      var jv = edited(JV[name], more.java), jmark = more.jmark || (more.mark ? [] : jv.mark);
      b.java = { lines: jv.lines };
      if (jmark.length) b.java.mark = jmark;
    }
    return b;
  }
  function LINES(lines, cap, mark) { var b = { t: 'code', lang: 'python', lines: lines }; if (cap) b.cap = cap; if (mark) b.mark = mark; return b; }

  // ---------- the kinds ----------
  var KINDS = {};
  function kind(code, k) { k.code = code; (KINDS[code] = KINDS[code] || []).push(k); }
  function find(code, id) {
    var ks = KINDS[code] || [];
    for (var i = 0; i < ks.length; i++) if (ks[i].id === id) return ks[i];
    return null;
  }
  function make(code, id, n) { // question number n of a kind. The numbers go round: after the last comes No. 1
    var k = find(code, id);
    if (!k) return null;
    if (k.list && !k.order) { k.order = chance(hash(code + '/' + id)).shuffle(k.list); k.of = k.order.length; }
    n = Math.floor(Number(n));
    if (!isFinite(n)) n = 1;   // a number that was stored wrongly: start again at No. 1
    var no = ((n - 1) % k.of + k.of) % k.of + 1;
    var q = k.make(chance(hash(code + '/' + id + '/' + no)), k.order ? k.order[no - 1] : no);
    q.spec.k = code + '/' + id;
    q.n = no;
    q.of = k.of;
    return q;
  }

  // ===================== B2.4.1 Big O: how algorithms scale =====================
  var DISHES = ['fried bee hoon', 'chicken curry', 'agar-agar', 'sambal eggs', 'fruit', 'ondeh-ondeh', 'mee siam', 'chicken wings'];
  var STEPS = {
    '+1': { code: 'i = i + 1', op: '+', k: 1 }, '+2': { code: 'i = i + 2', op: '+', k: 2 }, '+3': { code: 'i = i + 3', op: '+', k: 3 },
    '+5': { code: 'i = i + 5', op: '+', k: 5 }, '+10': { code: 'i = i + 10', op: '+', k: 10 },
    '*2': { code: 'i = i * 2', op: '*', k: 2 }, '*3': { code: 'i = i * 3', op: '*', k: 3 }, '*10': { code: 'i = i * 10', op: '*', k: 10 }
  };
  function loopLines(step) { return ['i = 1', 'while i < n:', '    ' + STEPS[step].code]; }
  function after(step, t) { var s = STEPS[step]; return s.op === '*' ? Math.pow(s.k, t) : 1 + s.k * t; } // i after t turns
  function walk(step, t) { // the values of i: "1, 3, 5, ..., 99, 101"
    var v = t <= 6 ? range(0, t + 1) : [0, 1, 2, -1, t - 1, t];
    return v.map(function (x) { return x < 0 ? '...' : nf(after(step, x)); }).join(', ');
  }
  function turnField(name, step, n) {
    var s = STEPS[step], t = SIMS.count.loop(n, s.op, s.k);
    var wrong = [
      [t - 1, 'After ' + many(t - 1, 'turn', 'turns') + ' `i` is ' + nf(after(step, t - 1)) + ', which is still below ' + nf(n) + '. One more turn.'],
      [t + 1, 'After ' + many(t, 'turn', 'turns') + ' `i` is ' + nf(after(step, t)) + '. That is not below ' + nf(n) + ', so the loop has stopped.']
    ];
    if (s.op === '+') {
      wrong.push(s.k === 1 ? [n, '`i` starts at 1, and the loop stops when `i` reaches n. That is n ' + MINUS + ' 1 turns.']
        : [n - 1, 'That is the count for adding 1. This loop adds ' + s.k + ' each turn, so divide by ' + s.k + '.']);
      if (s.k > 1) wrong.push([n, 'That is about the count for adding 1. This loop adds ' + s.k + ' each turn.'], [Math.floor(n / s.k), '`i` starts at 1, not at 0, so the gap to cover is ' + nf(n - 1) + '. Divide that by ' + s.k + ' and round up.']);
    } else {
      wrong.push([Math.floor(n / s.k), 'That divides n once. Count how many times `i` is multiplied by ' + s.k + ' before it reaches ' + nf(n) + ': 1, ' + s.k + ', ' + s.k * s.k + ' and so on.'],
        [n - 1, 'That is the count for adding 1. Multiplying gets there far sooner: 1, ' + s.k + ', ' + s.k * s.k + ' and so on.']);
    }
    return { f: [num(name, t, wrong)], why: 'In ' + name + ', `i` goes ' + walk(step, t) + ': ' + many(t, 'turn', 'turns') + '.' };
  }
  function bigField(name, step) {
    var s = STEPS[step];
    return pick(name, BIGO, s.op === '*' ? 'O(log n)' : 'O(n)', s.op === '*'
      ? [['O(n)', 'Twice the n does not mean twice the turns here. Each time n is ' + s.k + ' times bigger, the loop needs only one more turn.'], ['O(n²)', 'There is one loop only, and it turns far fewer than n times.']]
      : [['O(log n)', s.k > 1 ? 'Adding ' + s.k + ' divides the turns by ' + s.k + '. That is a constant, and Big O drops constants.' : 'The turns grow in step with n: twice the n, twice the turns.'], ['O(1)', 'The turns grow when n grows, so it cannot be O(1).']]);
  }
  kind('B2.4.1', {
    id: 'turns', q: 1, land: 1, form: 'Compare', tag: 'one symbol of the loop', keeps: 'where `i` starts, and the test `i < n`',
    list: (function () {
      var out = [];
      [['+2', '*2', [16, 20, 64, 100, 128, 1000, 1024]], ['+3', '*3', [27, 30, 81, 100, 243, 1000]], ['+10', '*10', [100, 1000, 5000, 10000, 1000000]],
        ['+1', '+2', [17, 51, 100, 1001]], ['+2', '+5', [21, 51, 101, 1000]], ['*2', '*3', [81, 100, 729, 1000, 4096]], ['*2', '*10', [100, 1000, 10000, 1000000]],
        ['+1', '*2', [20, 128, 500, 4096]]].forEach(function (c) { c[2].forEach(function (n, i) { out.push(i % 2 ? [c[1], c[0], n] : [c[0], c[1], n]); }); });
      return out;
    })(),
    make: function (r, c) {
      var a = STEPS[c[0]], b = STEPS[c[1]], n = c[2], why;
      if (a.op !== b.op) why = 'Adding makes the turns grow in step with n: O(n). Multiplying makes `i` race, and the turns grow by one each time n is ' + (a.op === '*' ? a.k : b.k) + ' times bigger: O(log n).';
      else if (a.op === '+') why = 'Both loops add, so both are O(n). One makes fewer turns than the other by a fixed factor, and Big O drops that constant.';
      else why = 'Both loops multiply, so both are O(log n). A bigger multiplier changes the base of the log by a fixed factor, and Big O drops that constant.';
      return {
        spec: { n: n, a: a.code, b: b.code },
        stem: [P('The two loops are the same except for line 3. Count the turns of each for **n = ' + nf(n) + '**.'), LINES(loopLines(c[0]), 'Loop A', [3]), LINES(loopLines(c[1]), 'Loop B', [3])],
        parts: [part('Turns for n = ' + nf(n), [turnField('loop A', c[0], n), turnField('loop B', c[1], n)]),
          part('The Big O of each loop', [[bigField('loop A', c[0]), bigField('loop B', c[1])]], { why: why })]
      };
    }
  });

  function sheetWith(names, twin, i, j) { // the dishes in order, with the twin at places i and j
    var rest = names.filter(function (x) { return x !== twin; }), out = [], k = 0;
    for (var p = 0; p < names.length + 1; p++) out.push(p === i || p === j ? twin : rest[k++]);
    return out;
  }
  function roundsSay(s, i, j, c) { // how has_repeat reaches the pair at places i and j
    if (i === 0) return 'Place 0 is compared with places 1 to ' + j + ', and place ' + j + ' is its twin: ' + many(c, 'comparison', 'comparisons') + '.';
    var terms = range(0, i).map(function (x) { return s - 1 - x; });
    return (i === 1 ? 'The round for place 0 finds nothing: ' + terms[0] + ' comparisons.' : 'The rounds for places 0 to ' + (i - 1) + ' find nothing: ' + terms.join(' + ') + ' = ' + sum(terms) + ' comparisons.') +
      ' Then place ' + i + ' meets its twin at place ' + j + ' after ' + (j - i) + ' more: ' + c + ' in all.';
  }
  kind('B2.4.1', {
    id: 'lucky', q: 2, land: 1, form: 'Sabo', tag: 'the list itself', keeps: 'the code, the dishes and the size of the list', of: 60,
    make: function (r) {
      var s = r.pick([5, 6, 6, 7]), names = r.sample(DISHES, s - 1), twin = r.pick(names), most = s * (s - 1) / 2;
      var pairs = [], A, B, tries = 0;
      range(0, s).forEach(function (i) { range(i + 1, s).forEach(function (j) { pairs.push([i, j]); }); });
      var count = function (p) { return SIMS.count.hasRepeat(sheetWith(names, twin, p[0], p[1])).looks; };
      do { A = r.pick(pairs); B = r.pick(pairs); tries++; } while (Math.abs(count(A) - count(B)) < 3 && tries < 200);
      var sa = sheetWith(names, twin, A[0], A[1]), sb = sheetWith(names, twin, B[0], B[1]), ca = count(A), cb = count(B);
      var field = function (name, p, c) {
        return { f: [num(name, c, [
          p[0] > 0 ? [p[1] - p[0], 'That counts the last round only. Add the rounds before it, which found nothing.'] : null,
          [most, 'The code returns as soon as it finds the pair. It does not finish the loops.'],
          [p[1], 'That is the place of the second ' + twin + '. Count the comparisons that the code makes before it reaches that pair.'],
          [c + 1, 'One too many. The comparison that finds the pair is the last one: the code returns at once.']
        ])], why: roundsSay(s, p[0], p[1], c) };
      };
      var terms = range(1, s).reverse();
      return {
        spec: { a: sa, b: sb, size: s },
        stem: [P('Sheets A and B hold the same ' + s + ' dishes in a different order. On each sheet, ' + twin + ' is there twice.'),
          TABLE(['place', 'sheet A', 'sheet B'], range(0, s).map(function (i) { return [String(i), sa[i], sb[i]]; })), CODE('has_repeat', { fold: true })],
        parts: [part('Comparisons before `has_repeat` returns', [field('sheet A', A, ca), field('sheet B', B, cb)]),
          part('The most comparisons that any sheet of ' + s + ' dishes can need', [{ f: [num('the most', most, [
            [s * s, 'The inner loop starts at `i + 1`: no dish is compared with itself, and no pair is compared twice.'],
            [s * (s - 1), 'Each pair is compared once only. Halve that.'],
            [s - 1, 'That is the first round only. Every dish is compared with all the dishes after it.'],
            [Math.max(ca, cb), 'A sheet with no repeat at all makes the code compare every pair.']
          ])], why: terms.join(' + ') + ' = ' + most + ', which is ' + s + ' × ' + (s - 1) + ' ÷ 2. A sheet with no repeat needs them all, and Big O describes this worst case.' }])]
      };
    }
  });

  function noRepeat(n) { return SIMS.count.hasRepeat(range(0, n)).looks; } // every pair of n different dishes
  kind('B2.4.1', {
    id: 'predict', q: 4, land: 2, form: 'Predict', tag: 'the size of the list', keeps: 'the code; always the worst case',
    list: (function () {
      var out = [];
      [10, 12, 15, 20, 24, 25, 30, 40, 50, 60, 80, 120].forEach(function (n) { [2, 3, 10].forEach(function (f) { if (!(n === 10 && f === 10) && !(n === 100)) out.push([n, f]); }); });
      return out;
    })(),
    make: function (r, c) {
      var n = c[0], f = c[1], m = n * f, c1 = noRepeat(n), c2 = noRepeat(m), ratio = c2 / c1;
      var wrong = function (x) { return [[x * x, 'The inner loop starts at `i + 1`, so no pair is compared twice: about half of n × n.'], [x * (x - 1), 'Each pair is compared once only. Halve that.'], [x - 1, 'That is the first round only. The code goes on to compare every pair.'], [x * (x + 1) / 2, 'The first dish has ' + nf(x - 1) + ' dishes after it, not ' + nf(x) + '.']]; };
      return {
        spec: { n: n, f: f },
        stem: [P('A potluck sheet has **no repeat**, so `has_repeat` compares every pair of dishes before it returns `False`.'), CODE('has_repeat', { fold: true })],
        parts: [part('Comparisons', [[num(nf(n) + ' dishes', c1, wrong(n))], [num(nf(m) + ' dishes', c2, wrong(m))]],
          { why: nf(n) + ' × ' + nf(n - 1) + ' ÷ 2 = ' + nf(c1) + ', and ' + nf(m) + ' × ' + nf(m - 1) + ' ÷ 2 = ' + nf(c2) + '.' }),
          part('The second sheet is ' + f + ' times longer. The work is', [[num('about', f * f, [
            [f, 'That is how the work of an O(n) loop grows. Divide your second count by your first.'],
            [2 * f, 'Divide your second count by your first.']
          ], { lo: f * f, hi: Math.ceil(ratio * 100) / 100, u: 'times more', d: 'about ' + f * f })]],
            { why: nf(c2) + ' ÷ ' + nf(c1) + ' is about ' + ratio.toFixed(1) + '. For O(n²), ' + f + ' times the dishes means about ' + f + ' × ' + f + ' = ' + f * f + ' times the work.' })]
      };
    }
  });

  var GROW = ['stay the same', 'go up by a fixed amount', 'double', 'a little more than double', 'grow 4 times', 'are squared'];
  var GROWS = {
    one: { grow: 'stay the same', big: 'O(1)' }, log: { grow: 'go up by a fixed amount', big: 'O(log n)' },
    line: { grow: 'double', big: 'O(n)' }, square: { grow: 'grow 4 times', big: 'O(n²)' }
  };
  function stepsOf(p, n) { // the steps of a hidden program for a list of n
    if (p.kind === 'one') return p.k;
    if (p.kind === 'log') return p.k * SIMS.count.loop(n, '*', 2);
    if (p.kind === 'line') return p.k * n;
    return p.half ? n * (n - 1) / 2 : n * n;
  }
  function mysteryPart(name, p, sizes, next) {
    var v = sizes.map(function (n) { return stepsOf(p, n); }), g = GROWS[p.kind], exact = stepsOf(p, next), last = v[2], more = null, why, wrong;
    if (p.kind === 'one') { why = 'The steps never change: O(1). For n = ' + nf(next) + ' they are still ' + nf(exact) + '.'; wrong = [[2 * last, 'The steps did not change when n doubled before. They do not change now.']]; }
    else if (p.kind === 'log') { why = 'Each time n doubles, ' + (v[1] - v[0]) + ' is added: O(log n). For n = ' + nf(next) + ': ' + nf(last) + ' + ' + (v[1] - v[0]) + ' = ' + nf(exact) + '.'; wrong = [[2 * last, 'Each doubling of n added ' + (v[1] - v[0]) + ' to the steps. It did not double them.'], [last, 'One more doubling of n adds ' + (v[1] - v[0]) + ' once more.']]; }
    else if (p.kind === 'line') { why = 'Each time n doubles, the steps double: O(n). For n = ' + nf(next) + ': 2 × ' + nf(last) + ' = ' + nf(exact) + '.'; wrong = [[4 * last, 'The steps doubled each time n doubled. They double once more.'], [last + (v[2] - v[1]), 'The steps double. They do not go up by a fixed amount: ' + nf(v[1] - v[0]) + ' was added, then ' + nf(v[2] - v[1]) + '.']]; }
    else {
      why = 'Each time n doubles, the steps grow about 4 times: O(n²). For n = ' + nf(next) + ': about 4 × ' + nf(last) + ' = ' + nf(4 * last) + (p.half ? '. The exact count is ' + nf(next) + ' × ' + nf(next - 1) + ' ÷ 2 = ' + nf(exact) + '.' : '.');
      wrong = [[2 * last, 'The steps grew about 4 times each time n doubled, not 2 times.'], [last * last, 'Squared would be O(2ⁿ). Here the steps grow about 4 times.']];
      if (p.half) more = { lo: 4 * last, hi: exact, d: 'about ' + nf(4 * last) };
    }
    var growWrong = { one: [], log: [['double', 'From ' + nf(v[0]) + ' to ' + nf(v[1]) + ' is not double. Subtract instead of dividing: the same amount is added each time.'], ['stay the same', 'The steps do change: by the same small amount each time.']],
      line: [['grow 4 times', nf(v[1]) + ' ÷ ' + nf(v[0]) + ' is 2, not 4.'], ['go up by a fixed amount', 'From ' + nf(v[0]) + ' to ' + nf(v[1]) + ' adds ' + nf(v[1] - v[0]) + ', and the next doubling adds ' + nf(v[2] - v[1]) + '. The amount is not fixed.']],
      square: [['double', nf(v[1]) + ' ÷ ' + nf(v[0]) + ' is about 4, not 2.'], ['are squared', 'Squared would take ' + nf(v[0]) + ' to ' + nf(v[0] * v[0]) + '. The steps grow about 4 times.']] }[p.kind];
    var bigWrong = { one: [['O(n)', 'The steps never change, whatever n is.']], log: [['O(n)', 'O(n) would double when n doubles. Here a fixed amount is added.'], ['O(1)', 'O(1) would not change at all. Here the steps go up, by a fixed amount.']],
      line: [['O(n²)', 'O(n²) would grow 4 times when n doubles. Here the steps only double. The size of the numbers does not matter.'], ['O(log n)', 'O(log n) would add a fixed amount. Here the steps double.']],
      square: [['O(n)', 'O(n) would double when n doubles. Here the steps grow about 4 times.'], ['O(2ⁿ)', 'O(2ⁿ) would square the steps when n doubles. Here they grow about 4 times.']] }[p.kind];
    return { part: part('Program ' + name, [[pick('when n doubles, the steps', GROW, g.grow, growWrong), pick('Big O', BIGO, g.big, bigWrong)], { f: [num('steps for n = ' + nf(next), exact, wrong, more)], why: why }]), v: v };
  }
  kind('B2.4.1', {
    id: 'gostan', q: 7, land: 2, form: 'Gostan', tag: 'the direction of the question', keeps: 'the doubling test',
    list: (function () { // every two programs that grow in different ways, on short lists and on longer ones
      var progs = [], out = [];
      [1, 4, 12, 20, 50].forEach(function (k) { progs.push({ kind: 'one', k: k }); });
      [1, 3, 5].forEach(function (k) { progs.push({ kind: 'log', k: k }); });
      [1, 2, 5, 7].forEach(function (k) { progs.push({ kind: 'line', k: k }); });
      [true, false].forEach(function (half) { progs.push({ kind: 'square', half: half }); });
      progs.forEach(function (p) { progs.forEach(function (q) { if (p.kind !== q.kind) [0, 1].forEach(function (longer) { out.push([p, q, longer]); }); }); });
      return out;
    })(),
    make: function (r, c) {
      var prog = [c[0], c[1]], hasLog = c[0].kind === 'log' || c[1].kind === 'log', n0 = (hasLog ? [64, 128] : [50, 100])[c[2]];
      var sizes = [n0, 2 * n0, 4 * n0], next = 8 * n0;
      var p = mysteryPart('P', prog[0], sizes, next), q = mysteryPart('Q', prog[1], sizes, next);
      return {
        spec: { sizes: sizes, next: next, p: prog[0], q: prog[1] },
        stem: [P('Two programs were run on lists of three sizes, and their steps were counted. Their code is not shown.'),
          TABLE(['n', 'steps of program P', 'steps of program Q'], sizes.map(function (n, i) { return [nf(n), nf(p.v[i]), nf(q.v[i])]; }))],
        parts: [p.part, q.part]
      };
    }
  });

  var JOINED = {
    after: { lines: function () { return ['for dish in dishes:', '    compare(dish, "fruit")', 'for dish in dishes:', '    compare(dish, "agar-agar")']; }, what: 'compare', unit: 'comparisons', of: 'n dishes', c: 2, big: 'O(n)',
      say: function () { return 'The committee counts two dishes on a sheet of n dishes.'; }, sizes: [8, 15, 24, 40],
      yes: 'The loops run one after the other, so their steps are added. It is O(n).', no: 'There are two loops, so it is O(n²).',
      one: 'That is one walk of the sheet. The code walks it twice.', sq: 'The loops are not one inside the other. They run one after the other, so their steps are added.',
      why: 'The loops run one after the other, so their steps are added: n + n = 2n. Big O drops the 2.' },
    outer: { lines: function () { return ['for wanted in ["fruit", "agar-agar", "mee siam"]:', '    for dish in dishes:', '        compare(wanted, dish)']; }, what: 'compare', unit: 'comparisons', of: 'n dishes', c: 3, big: 'O(n)',
      say: function () { return 'The committee looks for three dishes on a sheet of n dishes.'; }, sizes: [8, 12, 25, 40],
      yes: 'The outer loop always turns 3 times, so it is O(n).', no: 'A loop inside a loop is always O(n²).',
      one: 'That is one walk of the sheet. There is a walk for each of the three dishes.', sq: 'Only the inner loop grows with n. The outer loop always turns 3 times.',
      why: 'The outer loop turns 3 times, however long the sheet is: 3 × n = 3n. Big O drops the 3.' },
    fixed: { lines: function (c) { return ['for floor in range(n):', '    for flat in range(' + c + '):', '        knock(floor, flat)']; }, what: 'knock', unit: 'knocks', of: 'n floors', big: 'O(n)',
      say: function (c) { return 'A block has n floors, and every floor has ' + c + ' flats. A volunteer knocks on every door.'; }, sizes: [5, 9, 15, 20, 30, 40],
      yes: 'The inner loop never grows with n, so it is O(n).', no: 'A loop inside a loop is always O(n²).',
      one: function (c) { return 'That is one knock on each floor. Every floor has ' + c + ' doors.'; }, sq: function (c) { return 'Only the outer loop grows with n. The inner loop always turns ' + c + ' times.'; },
      why: function (c) { return 'The inner loop always turns ' + c + ' times, however many floors there are: ' + c + ' × n = ' + c + 'n. Big O drops the ' + c + '.'; } },
    nested: { lines: function () { return ['for a in dishes:', '    for b in dishes:', '        compare(a, b)']; }, what: 'compare', unit: 'comparisons', of: 'n dishes', big: 'O(n²)',
      say: function () { return 'For every dish on a sheet of n dishes, the code walks the whole sheet again.'; }, sizes: [8, 10, 12, 20, 30],
      yes: 'For each of the n dishes the inner loop turns n times, so it is O(n²).', no: 'Each loop is O(n), so the two together are O(n).',
      why: 'The inner loop turns n times for each of the n dishes, so the steps are multiplied: n × n = n².' }
  };
  kind('B2.4.1', {
    id: 'joined', q: 5, land: 2, form: 'Can or not?', tag: 'how two loops are joined', keeps: 'what is counted: one step for each comparison or knock',
    list: (function () {
      var out = [], flats = [4, 6, 8, 10, 16, 20];
      ['after', 'outer', 'fixed', 'nested'].forEach(function (shape) { JOINED[shape].sizes.forEach(function (n, i) { out.push([shape, i % 2 === 0, n, flats[i % flats.length]]); }); });
      return out;
    })(),
    make: function (r, c) {
      var J = JOINED[c[0]], right = c[1], n = c[2], k = J.c || c[3], sq = c[0] === 'nested';
      var say = function (x) { return typeof x === 'function' ? x(k) : x; };
      var steps = sq ? n * n : k * n, forms = sq ? ['n^2', 'n*n', 'nxn', 'n**2'] : [k + 'n', k + '*n', 'n*' + k, k + 'xn', 'nx' + k].concat(k === 2 ? ['n+n'] : k === 3 ? ['n+n+n'] : []);
      var lines = J.lines(k);
      return {
        spec: { lines: lines, n: n, what: J.what, claim: right ? J.big : (sq ? 'O(n)' : 'O(n²)') },
        stem: [P(J.say(k)), LINES(lines)],
        parts: [part('Count the ' + J.unit, [[num('for n = ' + n, steps, sq
          ? [[2 * n, 'For each of the ' + n + ' dishes the inner loop turns ' + n + ' times. Multiply.'], [n * (n - 1) / 2, 'This inner loop starts at the first dish every time, so every dish meets every dish: n × n.'], [n * (n - 1), 'A dish is also compared with itself here: n × n.']]
          : [[n * n, say(J.sq)], [n, say(J.one)], [n + k, 'Multiply: ' + k + ' × ' + n + '.']])]]),
          part('For any n', [[text(J.unit + ' for ' + J.of, forms, sq ? [['2n', 'For each of the n dishes the inner loop turns n times. The steps are multiplied.'], ['n', 'That is one walk of the sheet. There are n walks.']]
            : [['n^2', say(J.sq)], ['n*n', say(J.sq)], ['n', say(J.one)], ['n+' + k, 'Multiply: ' + k + ' × n.']], sq ? 'n²' : k + 'n'),
            pick('its Big O', BIGO, J.big, sq ? [['O(n)', 'The steps are multiplied, not added: n × n.']] : [['O(n²)', say(J.sq)], ['O(1)', 'The steps grow when n grows.']])]]),
          part('A neighbour says: "' + (right ? J.yes : J.no) + '"', [[pick('can or not?', ['can', 'cannot'], right ? 'can' : 'cannot', [[right ? 'cannot' : 'can', 'Look at your own count: ' + (sq ? 'n²' : k + 'n') + '.']])]], { why: (right ? 'Can. ' : 'Cannot. ') + say(J.why) })]
      };
    }
  });

  // ===================== B2.4.2 Linear and binary search =====================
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
  var NOT_NEAREST = 'The code does not return the nearest door. When the flat is not there, line 12 returns ' + MINUS + '1.';
  var DOORS_UP = 'The door numbers go up from left to right, and some numbers are missing.';
  function doorsRow(items) { return ROW(items, 'The corridor: ' + items.length + ' doors, with the index of each below it'); }

  kind('B2.4.2', {
    id: 'compare', q: 1, land: 1, form: 'Compare', tag: 'the search', keeps: 'the corridor and the target', of: 60,
    make: function (r) {
      var n = r.pick([8, 10, 12, 16, 20]), items = corridor(r, n), target = aim(r, items, r.pick(['first', 'last', 'middle', 'in', 'in', 'in', 'missing', 'above']));
      var lin = SIMS.search.linear(items, target), bin = SIMS.search.binary(items, target), L = lin.reads.length, B = bin.reads.length, found = lin.index >= 0;
      var smaller = items.filter(function (x) { return x < target; }).length, usesOrder = 'Linear search does not use the order of the doors. It reads every door before it returns ' + MINUS + '1.';
      var options = ['linear search', 'binary search', 'the same number'], fewer = L < B ? options[0] : B < L ? options[1] : options[2];
      return {
        spec: { items: items, target: target },
        stem: [P('You are looking for flat **' + target + '**. ' + DOORS_UP + ' Each search reads one door at a time.'), doorsRow(items), CODE('linear_search', { fold: true }), CODE('binary_search', { fold: true })],
        parts: [part('Doors read before the search returns', [
          [num('linear search', L, found ? [[lin.index, 'Index ' + lin.index + ' is door number ' + (lin.index + 1) + ' from the left. Count the doors read, not the index.']] : [[smaller + 1, usesOrder], [smaller, usesOrder]])],
          [num('binary search', B, [[B - 1, 'Count one read for each value of `mid`, and include the last one.'], [B + 1, 'One too many. Count one read for each value of `mid`.'], B > 1 ? [1, 'Only the middle door is read first. Follow `low`, `high` and `mid` from there.'] : null])],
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
          [num('doors that `linear_search` reads to find it', at + 1, [[at, 'Index ' + at + ' is door number ' + (at + 1) + ' from the left.'], [8, 'Linear search stops as soon as it finds the flat.']])]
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
            : [[last, 'The loop ended with `low` above `high`: the flat is not there, and line 12 returns ' + MINUS + '1.'], [res.high, NOT_NEAREST], [res.low, NOT_NEAREST], [0, 'Index 0 is a real door. When the flat is not there, line 12 returns ' + MINUS + '1.']])]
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
          [num('binary search, ' + nf(n) + ' doors', w1, [[w1 - 1, 'After ' + (w1 - 1) + ' reads one door is still in play, and it must be read too.'], [Math.floor(n / 2), 'One read throws half of the corridor away. The next read halves what is left, and so on.'],
            [n, 'That is linear search. Each read of binary search throws half of the doors away.'], [w1 + 1, 'One too many. Write the number of doors still in play before each read: ' + nf(n) + ', ' + nf(Math.floor(n / 2)) + ' and so on, down to 1.']])],
          [num('binary search, ' + nf(2 * n) + ' doors', w2, [[2 * w1, 'Twice the doors is one more halving, so one more read.'], [w1, 'The first read of the longer corridor leaves ' + nf(n) + ' doors in play. Then the count goes on as before.']])]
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
      var range2 = found ? null : { lo: mine[0], hi: mine[1], d: runsSay(runs) };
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

  // ===================== B2.4.3 Bubble sort and selection sort =====================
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
  var ONCE = 'Selection sort only remembers a place during its walk. It swaps at most once, after the walk.';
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
        part('Swaps made in pass 1', [[num('bubble sort', bs, [[b.swaps, 'That is the count for the whole sort. This is pass 1 only.']]),
          num('selection sort', ss, [[bs, ONCE], ss === 0 ? [1, 'The smallest pair already stands in the first place, so line 8 finds nothing to swap.'] : null])]],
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
            ? [[finds, ONCE], sw === 0 ? [1, 'The smallest pair that is left already stands in its place, so line 8 finds nothing to swap.'] : null]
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
        return num('`small` in pass ' + k, e.j, [[v, '`small` holds an index, not a size. ' + v + ' stands at index ' + e.j + '.'],
          k > 1 && stale !== e.j ? [stale, 'That fits the row as it stood at the start. Earlier passes have changed it: use the row after pass ' + (k - 1) + '.'] : null]);
      });
      var swaps = passes.map(function (k) {
        var e = ends[k - 1], was = before(k), says = 'In pass ' + k + ', `small` is ' + e.j + ' and `i` is ' + e.i;
        return pick('pass ' + k + ' ends with', ['a swap', 'no swap'], e.yes ? 'a swap' : 'no swap', [e.yes
          ? ['no swap', says + '. They differ, so line 9 swaps ' + was[e.i] + ' and ' + was[e.j] + '.']
          : ['a swap', says + ', so line 8 skips the swap. ' + was[e.i] + ' is already in its place.']]);
      });
      function after(k) {
        return seq('the row after pass ' + k, res.rows[k - 1], [[res.rows[k - 2], 'That is the row after pass ' + (k - 1) + '. Walk once more.'], [res.rows[k], 'That is the row after pass ' + (k + 1) + '. Stop one pass earlier.'],
          [alt.rows[k - 1], 'That is the row after pass ' + k + ' of bubble sort.'], [up, AT_END + ' Stop after pass ' + k + '.']]);
      }
      return {
        spec: { row: row },
        stem: [P('Trace the printed `selection_sort` on this row of slippers by its variables. For `small`, write the value that it holds when the walk of the pass has ended, at line 8.'), pairsRow(row, 'The row at the start'), CODE('selection_sort', { fold: true })],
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
          [num('selection sort', s.swaps, [[b.swaps, 'That is the count for bubble sort. Selection sort swaps at most once in a pass, so never more than ' + (n - 1) + ' times.'], [n - 1, 'It swaps only in a pass where the smallest pair that is left is not yet in its place.']])]
        ]), part('Comparisons, whatever the start', [[num('by each sort, for ' + n + ' pairs', most, [[stop.looks, noFlag], [0, noFlag], [n - 1, 'That is pass 1 only. Add the passes: ' + terms + '.'],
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
      var walks = 'There are still n ' + MINUS + ' 1 = ' + (n - 1) + ' walks, and each one now makes ' + (n - 1) + ' looks.';
      var terms = range(0, n - 1).map(function (p) { return w.looks(n, p); }).filter(function (x) { return x > 0; }).join(' + ');
      return {
        spec: { row: row, edits: edits },
        stem: [P('A classmate changes line 4 of `bubble_sort`. ' + w.says + ' The changed code runs on this row of slippers.'), pairsRow(row, 'The row at the start'),
          CODE('bubble_sort', { edits: edits, java: [['i < n - 1 - p', w.jv]], cap: 'The changed line is marked' })],
        parts: [part('The changed code on this row', [
          [pick('does the row come out in order?', ['yes', 'no'], ok ? 'yes' : 'no', [ok
            ? ['no', 'The extra looks compare pairs that are already in place. Nothing is swapped wrongly.']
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
      var w = WALKS.past, s = bubbleWalks(range(0, n), w.looks).stops, edits = [['range(n - 1 - p)', w.py]], early = 'The very first walk already goes one look too far.';
      return {
        spec: { n: n, edits: edits },
        stem: [P('Another classmate decides that the `- 1` in line 4 of `bubble_sort` is a typing slip, and deletes it. Sabo this version: follow it on any row of **' + n + ' pairs**. It stops with an error.'),
          CODE('bubble_sort', { edits: edits, java: [['i < n - 1 - p', w.jv]], cap: 'The changed line is marked' })],
        parts: [part('Where the changed code stops, on a row of ' + n + ' pairs', [
          [num('it stops in pass', s.pass, [[2, early], [n - 1, early], [n, early]]),
            num('when `i` is', s.i, [[n, 'The walk stops when `i` is ' + (n - 1) + '. That is when line 5 reads `a[i + 1]`, which is `a[' + n + ']`.'],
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
          [num('passes made', st.passes, [[0, 'It must walk once to learn that nothing needs a swap.'], quiet ? [st.passes - 1, 'After its last swap it needs one more pass, with no swap at all, before it can stop.'] : null,
            st.passes < n - 1 ? [n - 1, 'The flag lets it stop early here. Find the first pass with no swap.'] : [1, 'A swap in a pass means that it must walk again.']])],
          [num('comparisons made', st.looks, [[most, 'That is the count without the flag. Add only the passes that were made.'], [st.passes, 'Each pass makes several comparisons: ' + (n - 1) + ' in pass 1, then one fewer each time.'], [st.swaps, 'Count the looks, not the swaps.']])]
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
          [num('the ' + COUNT[k] + ' passes', some, [[k * (n - 1), 'Each pass is one look shorter than the last: ' + terms + '.'],
            [k * n, 'A pass over ' + nf(n) + ' scores makes ' + nf(n - 1) + ' comparisons, and each pass is one look shorter than the last.']])],
          [num('the full sort', full, [[n * n, 'The passes get shorter: ' + nf(n - 1) + ' + ' + nf(n - 2) + ' + … + 1, which is ' + nf(n) + ' × ' + nf(n - 1) + ' ÷ 2.'],
            [n * (n - 1), 'Each two scores are compared once: ' + nf(n) + ' × ' + nf(n - 1) + ' ÷ 2.']])]
        ], { why: terms + ' = ' + nf(some) + '. The full sort makes ' + nf(full) + ' comparisons, about ' + nf(Math.round(full / some)) + ' times as many, and the machine shows the same ' + COUNT[k] + ' scores.' })]
      };
    }
  });

  // ===================== B2.4.4 Recursion: functions that call themselves =====================
  var PRINTS = { lunch: { base: 'makan!', first: 'take off tier', last: 'put back tier' }, wash: { base: 'water off', first: 'wash floor', last: 'take sign' } };
  function lastWord(s) { return s.split(' ').pop(); }
  kind('B2.4.4', {
    id: 'where', q: 1, land: 1, form: 'Compare', tag: 'where the print sits', keeps: 'the base case and the call',
    list: [2, 4, 5, 6, 7],
    make: function (r, n) {
      var down = SIMS.calls.off(n).map(lastWord), up = SIMS.calls.back(n).map(lastWord);
      return {
        spec: { n: n },
        stem: [P('`off` and `back` are the same except for one thing: where the `print` stands.'), CODE('off', { mark: [4], cap: '`off`: print, then call' }), CODE('back', { mark: [5], cap: '`back`: call, then print' })],
        parts: [part('The numbers that each prints, in order', [
          [seq('`off(' + n + ')`', down, [[up, 'In `off` the print stands before the call, so the biggest number is printed first.'], [down.concat(['0']), '`off(0)` returns at once. It prints nothing.']])],
          [seq('`back(' + n + ')`', up, [[down, 'In `back` the print stands after the call. Every call waits for the calls below it, so the smallest number is printed first.'], [['0'].concat(up), '`back(0)` returns at once. It prints nothing.']])]
        ]),
        part('Before `back(' + n + ')` prints its first line', [[num('calls made so far', n + 1, [[n, 'Count `back(0)` too: it is called, prints nothing and returns.'], [1, 'No call prints until the calls below it have returned. Count them all.'], [0, 'A line is printed by a call, and that call waited for others first.']])]],
          { why: '`back(' + n + ')` calls `back(' + (n - 1) + ')`, and so on down to `back(0)`: ' + (n + 1) + ' calls. Only then does `back(1)` print the first line.' })]
      };
    }
  });

  kind('B2.4.4', {
    id: 'pile', q: 3, land: 1, form: 'Trace', tag: 'how the trace is kept', keeps: 'the code',
    list: (function () {
      var out = [];
      ['lunch', 'wash'].forEach(function (fn) { [3, 4].forEach(function (n) { range(1, 2 * n + 2).forEach(function (k) { out.push([fn, n, k]); }); }); });
      return out;
    })(),
    make: function (r, c) {
      var fn = c[0], n = c[1], k = c[2], res = SIMS.calls[fn](n), line = res.lines[k - 1], texts = res.lines.map(function (x) { return x.text; }), options = r.shuffle(texts);
      var coming = k > n + 1, flipped = coming ? line.text.replace(/\d+$/, String(n + 1 - line.by)) : null;   // a line printed on the way back up, and the same line counted from the top
      return {
        spec: { fn: fn, n: n, line: k },
        stem: [P('`' + fn + '(' + n + ')` prints ' + (2 * n + 1) + ' lines. Follow the calls down, and then back up.'), CODE(fn, { fold: true })],
        parts: [part('Line ' + k + ' of what `' + fn + '(' + n + ')` prints', [
          [pick('line ' + k + ' is', options, line.text, [flipped ? [flipped, 'On the way back up, the last call to wait is the first to go on. So the line with 1 comes first.'] : null,
            [texts[k - 2], 'That is line ' + (k - 1) + '.'], [texts[k], 'That is line ' + (k + 1) + '.']])],
          [num('printed by the call `' + fn + '` of', line.by, coming ? [[0, '`' + fn + '(0)` printed "' + PRINTS[fn].base + '" and returned. This line comes from a call that was waiting.'], [n + 1 - line.by, 'On the way back up, the last call to wait is the first to go on.']] : [[k, 'The first call is `' + fn + '(' + n + ')`, and each call after it has a number that is 1 smaller.']]),
          num('calls on the pile at that moment', line.pile.length, [[line.pile.length - 1, 'Count the call that prints the line too.'], coming ? [n + 1, 'Some calls have returned by now, and a call that returns leaves the pile.'] : null, [k, 'Count the calls that have started and have not yet returned.']])]
        ], { show: [TABLE(['line', 'printed', 'by', 'the pile, from the first call up'], res.lines.map(function (x, i) { return [String(i + 1), x.text, '`' + fn + '(' + x.by + ')`', x.pile.join(', ')]; }))] })]
      };
    }
  });

  kind('B2.4.4', {
    id: 'size', q: 5, land: 2, form: 'Predict', tag: 'the size', keeps: 'the code',
    list: (function () {
      var out = [], big = [300, 600, 800, 2000, 3000, 8000];
      [4, 6, 7, 8, 9, 12, 15, 20, 30, 40, 60, 100].forEach(function (n, i) { out.push([i % 2 ? 'wash' : 'lunch', n, big[i % big.length]]); });
      return out;
    })(),
    make: function (r, c) {
      var fn = c[0], n = c[1], m = c[2], res = SIMS.calls[fn](n), fits = m < 1000, options = ['finishes', 'stops with a RecursionError'];
      var need = 'Its pile ' + (fits ? 'grows to ' : 'would need ') + nf(m + 1) + ' calls.';
      return {
        spec: { fn: fn, n: n, big: m },
        stem: [P(fn === 'lunch' ? 'A tingkat has **' + n + ' tiers**. `lunch(' + n + ')` takes it apart and puts it back.' : 'A block has **' + n + ' floors**. `wash(' + n + ')` washes it from the top floor down, and takes the signs on the way back up.'), CODE(fn, { fold: true })],
        parts: [part('`' + fn + '(' + n + ')`: the counts', [
          [num('calls made', res.calls, [[n, 'Count the call with 0 too. It is the base case, and it prints "' + PRINTS[fn].base + '".'], [2 * n + 1, 'That is the number of lines. Count the calls.']])],
          [num('lines printed', res.lines.length, [[2 * n, 'Each of the ' + n + ' calls above the base case prints two lines, and the base case prints one more.'], [n + 1, 'That is the number of calls. Each call above the base case prints two lines.'], [2 * n + 2, 'The base case prints one line only.']])],
          [num('the tallest pile of calls', res.pile, [[n, 'Count the call with 0 too. While it runs, all the others wait below it.'], [1, 'Every call waits for the call that it made, so the calls pile up.'], [2 * n + 1, 'That is the number of lines. The pile holds calls.']])]
        ], { why: 'The calls go from ' + n + ' down to 0: ' + (n + 1) + ' calls. Each prints two lines, and the base case prints one: 2 × ' + n + ' + 1 = ' + (2 * n + 1) + '. While the base case runs, every call is on the pile: ' + (n + 1) + '.' }),
        part('A much bigger one. Python lets about 1,000 calls wait at one time', [[pick('`' + fn + '(' + m + ')`', options, options[fits ? 0 : 1], [[options[fits ? 1 : 0], need + ' Is that under the limit?']])]],
          { why: need + (fits ? ' That is under the limit.' : ' Python stops it when about 1,000 are waiting, long before the base case.') })]
      };
    }
  });

  kind('B2.4.4', {
    id: 'first', q: 6, land: 2, form: 'Can or not?', tag: 'the first call', keeps: 'the tingkat and its three lines',
    list: [['==', 1, 0], ['==', 1, -1], ['==', 1, 3], ['==', 1, -3], ['==', 2, 6], ['==', 2, 5], ['==', 2, 8], ['==', 2, 7], ['==', 2, 1], ['==', 3, 9], ['==', 3, 7], ['==', 3, 8], ['==', 3, 6],
      ['<=', 1, -2], ['<=', 1, 3], ['<=', 2, 5], ['<=', 2, 7], ['<=', 2, 6], ['<=', 3, 7], ['<=', 3, 8], ['<=', 3, 10]],
    make: function (r, c) {
      var test = c[0], step = c[1], v = c[2], edits = [], java = [], args = [], n = v, stops = false;
      if (test === '<=') { edits.push(['if n == 0:', 'if n <= 0:']); java.push(['if (n == 0) {', 'if (n <= 0) {']); }
      if (step > 1) { edits.push(['lunch(n - 1)', 'lunch(n - ' + step + ')']); java.push(['lunch(n - 1);', 'lunch(n - ' + step + ');']); }
      while (args.length < 60) { args.push(n); if (test === '<=' ? n <= 0 : n === 0) { stops = true; break; } n -= step; }
      var four = args.slice(0, 4), options = ['it stops by itself', 'it never reaches the base case'], above = four.filter(function (x) { return x > 0; });
      var why = stops ? (args.length === 1 ? '`n` is ' + nf(v) + ', and the test in line 2 is true at once: one call.' : 'The values of `n` go ' + list(args) + '. The test in line 2 is true for ' + nf(args[args.length - 1]) + ', so it stops after ' + args.length + ' calls.')
        : 'The values of `n` go ' + list(four) + ' and on down. None of them is exactly 0, so the test in line 2 is never true. Python stops it with a RecursionError when about 1,000 calls are waiting.';
      return {
        spec: { edits: edits, first: v },
        stem: [P((edits.length ? 'This is `lunch` with ' + (edits.length === 1 ? 'one line' : 'two lines') + ' changed.' : 'This is `lunch` as the book prints it.') + ' Someone calls **`lunch(' + v + ')`**.'),
          CODE('lunch', edits.length ? { edits: edits, java: java, cap: edits.length === 1 ? 'The changed line is marked' : 'The changed lines are marked' } : {})],
        parts: [part('Follow `lunch(' + v + ')`', [
          [seq('the values of `n` in its first four calls, or in all of them if it makes fewer', four, [step > 1 ? [[v, v - 1, v - 2, v - 3], 'Line 6 now takes ' + step + ' away each time.'] : null,
            !stops && above.length && above.length < 4 ? [above, 'The test `n == 0` is not true for ' + above[above.length - 1] + ', so that call goes on and makes another.'] : null, [four.slice(1), 'Start with the first call: `n` is ' + nf(v) + '.']])],
          [pick('then', options, options[stops ? 0 : 1], [[options[stops ? 1 : 0], stops ? 'Write the values of `n` until the test in line 2 is true.' : 'Write the values of `n`: ' + list(four) + ' and so on. Is one of them exactly 0?']])]
        ], { why: why })]
      };
    }
  });

  // The three lines of the recursive case in every order but the printed one, which is ACB: A and B print, and C is the call
  var ORDERS = ['ABC', 'BAC', 'BCA', 'CAB', 'CBA'];
  function reordered(fn, n, order) { // what fn(n) prints with its three lines in that order
    var w = PRINTS[fn], out = [];
    (function go(k) {
      if (k === 0) { out.push(w.base); return; }
      order.split('').forEach(function (line) { if (line === 'C') go(k - 1); else out.push((line === 'A' ? w.first : w.last) + ' ' + k); });
    })(n);
    return out;
  }
  kind('B2.4.4', {
    id: 'order', q: 7, land: 2, form: 'Gostan', tag: 'the direction of the question', keeps: 'the same three lines',
    list: (function () {
      var out = [];
      [['lunch', 2], ['wash', 2], ['lunch', 3], ['wash', 3]].forEach(function (f) {
        ORDERS.forEach(function (x, i) {
          ORDERS.slice(i + 1).forEach(function (y) { if (!(f[0] === 'lunch' && f[1] === 2 && x === 'ABC' && y === 'CAB')) out.push([f[0], f[1], x, y]); });   // not the book's own pair
        });
      });
      return out;
    })(),
    make: function (r, c) {
      var fn = c[0], n = c[1], flip = r.bool(), orders = flip ? [c[3], c[2]] : [c[2], c[3]], w = PRINTS[fn], places = ['first', 'second', 'third'];
      var outs = orders.map(function (o) { return reordered(fn, n, o); });
      function read(name, order, lines) { // one output, read backwards: where the call stood, and which print stood before the other
        var at = order.indexOf('C'), base = lines.indexOf(w.base), front = order.replace('C', '').charAt(0) === 'A' ? w.first : w.last, other = front === w.first ? w.last : w.first;
        var where = base === 0 ? 'is the first line' : base === lines.length - 1 ? 'is the last line' : 'stands in the middle';
        var so = at === 0 ? 'So every call called again before it printed anything.' : at === 2 ? 'So every call finished its two prints before it called.' : 'So every call printed one line, called, and printed its other line after that call came back.';
        var hint = 'In ' + name + ', "' + w.base + '" ' + where + '. ' + so;
        return {
          f: [pick(name + ': the call was the', places, places[at], places.filter(function (p) { return p !== places[at]; }).map(function (p) { return [p, hint]; })),
            pick(name + ': of the two prints, the first in the code was', [w.first, w.last], front, [[other, 'Find the two lines of one call, such as the two that end in ' + n + '. The one that is printed first stands first in the code.']])],
          why: name + ': "' + w.base + '" ' + where + ', so the call was the ' + places[at] + ' of the three lines. "' + front + ' ' + n + '" is printed before "' + other + ' ' + n + '", so that print stood before the other.'
        };
      }
      var X = read('X', orders[0], outs[0]), Y = read('Y', orders[1], outs[1]);
      return {
        spec: { fn: fn, n: n, x: outs[0], y: outs[1] },
        stem: [P('Gostan means reverse. The three marked lines of `' + fn + '` were put in another order, and `' + fn + '(' + n + ')` printed X. A third order printed Y. Work back to the code.'),
          CODE(fn, { mark: [5, 6, 7], jmark: [6, 7, 8], cap: 'The three lines of the recursive case, in the order of the book' }),
          TABLE(['X', 'Y'], outs[0].map(function (line, i) { return [line, outs[1][i]]; }), 'What `' + fn + '(' + n + ')` printed')],
        parts: [part('The order of the three lines', [{ f: X.f }, { f: Y.f }], { why: X.why + ' ' + Y.why })]
      };
    }
  });

  kind('B2.4.4', {
    id: 'echo', q: 10, land: 3, form: 'Translate', tag: 'the data', keeps: 'a base case and a smaller problem',
    list: ['LIFT', 'WAIT', 'KEYS', 'RAIN', 'COMING', 'DINNER', 'MAKAN', 'UP', 'HOME', 'STAIRS'],
    make: function (r, w) {
      var res = SIMS.calls.echo(w), n = w.length, cut = range(0, n).map(function (i) { return w.slice(0, n - i); });
      return {
        spec: { word: w },
        stem: [P('A toy echo in the stairwell: each time the word comes back, it has lost its first letter. In Python, `word[1:]` is the word without its first letter.'), CODE('echo')],
        parts: [part('What `echo("' + w + '")` does', [
          [seq('the lines that it prints, in order', res.lines, [[cut, '`word[1:]` is the word without its first letter. The last letter stays.'], [res.lines.slice().reverse(), 'The print stands before the call, so the whole word is printed first.'], [w.split(''), 'Each call prints the whole word that it was given, not one letter.']])],
          [num('calls made', res.calls, [[n, 'Count the last call too: `echo("")` is made, prints nothing and returns.'], [n - 1, 'There is a call for each line, and one more: `echo("")`, the base case.']])]
        ], { why: 'Each call prints its word, then calls `echo` with the first letter gone. `echo("")` is the base case, so ' + n + ' letters need ' + (n + 1) + ' calls.' })]
      };
    }
  });

  // ===================== B2.4.5 Tracing recursive algorithms =====================
  var CANS = 'Ten empties pay for one more can, and that can is returned too. `more(empties)` returns how many more cans a heap of empties pays for in the end.';
  function moreTable(calls, need) { // the worked table of the calls of more, with what each returns
    var d = need || 10, back = [0], rows = [], i, tail = need ? ', ' + need : '';
    for (i = calls.length - 2; i >= 0; i--) back.unshift(Math.floor(calls[i] / d) + back[0]);
    calls.forEach(function (e, j) {
      var name = '`more(' + e + tail + ')`';
      if (j === calls.length - 1) rows.push([name, '', '', 'the base case: no call', '0']);
      else rows.push([name, String(Math.floor(e / d)), String(e % d), '`more(' + calls[j + 1] + tail + ')`', Math.floor(e / d) + ' + ' + back[j + 1] + ' = ' + back[j]]);
    });
    return { table: TABLE(['the call', 'cans from this trip', 'empties left over', 'it asks', 'it returns'], rows), back: back };
  }
  function noLeftovers(e, d) { // the calls if the empties left over were thrown away: a common slip
    var out = [e];
    while (e >= d) { e = Math.floor(e / d); out.push(e); }
    return out;
  }
  var LEFT_OVER = 'The empties left over go back in with the new cans: the next call is `more(cans + empties % 10)`.';
  var FIRST_TRIP = 'That is the first trip only. The cans from that trip become empties too.';

  kind('B2.4.5', {
    id: 'trips', q: 1, land: 1, form: 'Compare', tag: 'what is added on the way up', keeps: 'the calls',
    of: 60,
    make: function (r) {
      var e;
      do { e = r.bool(0.6) ? r.int(100, 999) : r.int(1000, 4999); } while ([365, 730, 1000].indexOf(e) >= 0);
      var m = SIMS.calls.more(e), trips = m.calls.length - 1, cans = m.calls.slice(0, -1).map(function (x) { return Math.floor(x / 10); });
      return {
        spec: { empties: e, edits: [['def more(empties):', 'def trips(empties):'], ['return cans + more(cans + empties % 10)', 'return 1 + trips(cans + empties % 10)']] },
        stem: [P(CANS), P('`trips` is `more` with one change in its last line. Both make the same calls.'),
          CODE('more', { edits: [['def more(empties):', 'def trips(empties):'], ['return cans + more(cans + empties % 10)', 'return 1 + trips(cans + empties % 10)']],
            java: [['static int more(int empties) {', 'static int trips(int empties) {'], ['return cans + more(cans + empties % 10);', 'return 1 + trips(cans + empties % 10);']], cap: '`trips`: the last line adds 1' }), CODE('more', { fold: true })],
        parts: [part('For ' + nf(e) + ' empties', [
          [num('`more(' + e + ')` returns', m.value, [[trips, 'That is `trips`. `more` adds the cans of each trip on the way up.'], [Math.floor(e / 10), FIRST_TRIP], [sum(noLeftovers(e, 10).slice(1)), LEFT_OVER]])],
          [num('`trips(' + e + ')` returns', trips, [[m.calls.length, 'The base case returns 0, not 1. Count only the calls that go to the machine.'], [m.value, 'That is `more`. `trips` adds 1 on the way up, not the cans.'], [trips - 1, 'Each call that is not the base case adds 1. Count them: ' + list(m.calls.slice(0, -1)) + '.']])]
        ], { why: 'The calls have ' + list(m.calls) + ' empties. `more` adds the cans of each trip: ' + cans.join(' + ') + ' = ' + m.value + '. `trips` adds 1 for each call that is not the base case: ' + many(trips, 'trip', 'trips') + ' to the machine.' })]
      };
    }
  });

  kind('B2.4.5', {
    id: 'sums', q: 2, land: 1, form: 'Trace', tag: 'how the trace is kept', keeps: 'the code', of: 60,
    make: function (r) {
      var e;
      do { e = r.bool(0.7) ? r.int(100, 999) : r.int(1000, 3999); } while ([365, 730, 1000, 128].indexOf(e) >= 0);
      var m = SIMS.calls.more(e), t = moreTable(m.calls), plain = noLeftovers(e, 10);
      return {
        spec: { empties: e },
        stem: [P(CANS), CODE('more', { fold: true })],
        parts: [part('The calls of `more(' + e + ')`', [
          [seq('the number of empties in each call, in order', m.calls, [[plain, LEFT_OVER], [m.calls.slice(0, -1), 'Count the last call too. It is the base case, and it returns 0.'], [m.calls.slice(1), 'Start with the first call: ' + nf(e) + ' empties.']])],
          [num('`more(' + e + ')` returns', m.value, [[sum(plain.slice(1)), 'You left out the empties that were left over. They join the new cans for the next trip.'], [Math.floor(e / 10), FIRST_TRIP], [m.calls.length, 'That is the number of calls. Add the cans of each trip.']])]
        ], { show: [t.table] })]
      };
    }
  });

  kind('B2.4.5', {
    id: 'size', q: 5, land: 2, form: 'Predict', tag: 'the size', keeps: 'the code',
    list: [100, 200, 500, 2000, 10000, 20000, 50000, 100000, 500000, 10000000],
    make: function (r, e) {
      var m = SIMS.calls.more(e), big = SIMS.calls.more(10 * e), c = m.calls.length, c10 = big.calls.length, cans = m.calls.slice(0, -1).map(function (x) { return nf(Math.floor(x / 10)); });
      return {
        spec: { empties: e },
        stem: [P(CANS), CODE('more', { fold: true })],
        parts: [part('`more(' + e + ')`: ' + nf(e) + ' empties', [
          [num('it returns', m.value, [[e / 10, FIRST_TRIP], [e / 10 + e / 100, 'Go on: those cans become empties too, until fewer than 10 are left.']])],
          [num('calls made', c, [[c - 1, 'Count the last call too. It is the base case.'], [m.value, 'That is the number of cans. Count the calls: one for each trip, and one for the base case.']])]
        ], { why: 'The calls have ' + list(m.calls) + ' empties: ' + c + ' calls. The cans add up: ' + cans.join(' + ') + ' = ' + nf(m.value) + '.' }),
        part('Ten times as many empties: `more(' + 10 * e + ')`', [[num('calls made', c10, [[10 * c, 'Ten times the empties is not ten times the calls. Each call works on about a tenth of the empties of the call before it.'], [c, 'One more trip is needed to bring ' + nf(10 * e) + ' empties down to ' + nf(e) + '.']])]],
          { why: 'Each call works on about a tenth of the empties of the call before it. Ten times the empties is ' + (c10 - c === 1 ? 'one more call' : (c10 - c) + ' more calls') + ', so the pile of calls stays short.' })]
      };
    }
  });

  var NEED = { edits: [['def more(empties):', 'def more(empties, need):'], ['empties < 10', 'empties < need'], ['empties // 10', 'empties // need'], ['more(cans + empties % 10)', 'more(cans + empties % need, need)']],
    java: [['static int more(int empties) {', 'static int more(int empties, int need) {'], ['empties < 10', 'empties < need'], ['empties / 10', 'empties / need'], ['more(cans + empties % 10)', 'more(cans + empties % need, need)']],
    cap: '`more` with a second input: `need` empties pay for one can' };
  kind('B2.4.5', {
    id: 'need', q: 6, land: 2, form: 'Zhng it', tag: 'a second input', keeps: 'the rule',
    list: (function () { // every heap of 12 to 60 empties that takes three to six calls, but not the book's own
      var out = [];
      [3, 4, 5, 6, 8].forEach(function (d) { range(12, 61).forEach(function (e) { var c = SIMS.calls.more(e, d).calls.length; if (c >= 3 && c <= 6 && !(e === 30 && d === 5)) out.push([e, d]); }); });
      return out;
    })(),
    make: function (r, c) {
      var e = c[0], d = c[1], m = SIMS.calls.more(e, d);
      var t = moreTable(m.calls, d), plain = noLeftovers(e, d);
      return {
        spec: { empties: e, need: d, edits: NEED.edits },
        stem: [P('A smaller can costs **' + d * 10 + ' cents** with the deposit, so ' + d + ' empties pay for one. `more` gets a second input, `need`, for that number.'), CODE('more', NEED)],
        parts: [part('`more(' + e + ', ' + d + ')`: ' + e + ' empties, and ' + d + ' empties pay for one can', [
          [seq('the number of empties in each call, in order', m.calls, [[plain, 'The empties left over go back in with the new cans: the next call has `cans + empties % need` empties.'], [m.calls.slice(0, -1), 'Count the last call too. It is the base case, and it returns 0.']])],
          [num('it returns', m.value, [[sum(plain.slice(1)), 'You left out the empties that were left over. They join the new cans for the next trip.'], [Math.floor(e / d), FIRST_TRIP], [SIMS.calls.more(e).value, 'That is the answer when 10 empties pay for a can. Here `need` is ' + d + '.']])]
        ], { show: [t.table] })]
      };
    }
  });

  kind('B2.4.5', {
    id: 'gostan', q: 8, land: 2, form: 'Gostan', tag: 'the direction of the question', keeps: 'the code; 10 empties a can', of: 60,
    make: function (r) {
      var e, m, back;
      do { e = r.int(100, 999); m = SIMS.calls.more(e); back = SIMS.chain([e]).says.split(', ').map(Number); }
      while (m.calls.length < 3 || m.calls.length > 4 || e === 365 || e === 730 || back.join() === '0,1,12');   // not the book's own
      var top = back[back.length - 1], below = back[back.length - 2], cans = top - below;
      var fits = range(cans * 10, cans * 10 + 10).filter(function (x) { return SIMS.chain([x]).says === back.join(', '); });
      var run = fits.length === 10 ? 'for every one of them' : fits.length === 1 ? 'only for ' + fits[0] : fits[fits.length - 1] - fits[0] === fits.length - 1 ? 'for ' + fits[0] + ' to ' + fits[fits.length - 1] : 'for ' + list(fits);
      return {
        spec: { back: back, example: e },
        stem: [P(CANS), P('`more` was called with a number of empties that is not shown. On the way up, its calls returned **' + back.slice(0, -1).join(', ') + ' and then ' + top + '**.'), CODE('more', { fold: true })],
        parts: [part('The first trip to the machine', [[num('cans from the first trip', cans, [[top, 'That is everything, from all the trips. Take away what the call below sent back.'], [below, 'That is what the call below sent back. The first call added its own cans to it.']])]],
          { why: 'The first call returns its own cans plus what the call below sent back: ' + top + ' ' + MINUS + ' ' + below + ' = ' + cans + '.' }),
        part('The first call', [[{ k: 'own', l: 'one first call that fits: `more` of', n: 1, sim: 'chain', want: { says: back.join(', ') }, tell: '`more({x})` sends back {says} on the way up.', a: [String(e)], d: 'one that works: ' + e }]],
          { why: many(cans, 'can needs', 'cans need') + ' ' + cans * 10 + ' to ' + (cans * 10 + 9) + ' empties. The calls below must send back ' + back.slice(0, -1).join(' and then ') + ', and that happens ' + run + '.' })]
      };
    }
  });

  kind('B2.4.5', {
    id: 'side', q: 9, land: 3, form: 'Why like that?', tag: 'the job', keeps: 'a base case and a smaller problem', of: 60,
    make: function (r) {
      var a, b, s, t;
      do {
        a = r.int(8, 60);
        b = r.int(6, 60);
        if (r.bool(0.75) && a < b) { t = a; a = b; b = t; }
        s = SIMS.calls.side(a, b);
      } while (a === b || s.calls.length < 4 || s.calls.length > 6 || (a === 21 && b === 15) || (s.value === 1 && !r.bool(0.2)));
      var c = s.calls, swapped = a < b;
      return {
        spec: { a: a, b: b },
        stem: [P('A tray of agar-agar is ' + a + ' cm by ' + b + ' cm. The cook wants square pieces of one size, as large as possible, with nothing left over. `side(' + a + ', ' + b + ')` returns the side of those squares.'), CODE('side')],
        parts: [part('The calls of `side(' + a + ', ' + b + ')`', [
          [seq('the second call: `side` of', c[1], [[[c[1][1], c[1][0]], 'The order matters: the next call is `side(b, a % b)`.'], swapped ? [[a, b], 'When `a` is smaller than `b`, `a % b` is `a` itself. So the first call only swaps the two numbers.'] : [[b, a - b], '`%` gives what is left after dividing, not after taking away once.']])],
          [seq('the third call: `side` of', c[2], [[[c[2][1], c[2][0]], 'The order matters: the next call is `side(b, a % b)`.'], [c[1], 'That is the second call.']])],
          [num('calls made in all', c.length, [[c.length - 1, 'Count the last call too. In it `b` is 0, and it is the base case.']]), num('it returns', s.value, [[0, 'The base case returns `a`. In the last call `b` is 0, and `a` is the answer.'], [c[c.length - 2][0], 'In that call `b` is not 0 yet, so it makes one more call.']])]
        ], { show: [TABLE(['the call', '`a % b`', 'then'], c.map(function (x, i) { return ['`side(' + x[0] + ', ' + x[1] + ')`', x[1] === 0 ? '' : String(x[0] % x[1]), x[1] === 0 ? '`b` is 0: return ' + x[0] : 'call `side(' + c[i + 1][0] + ', ' + c[i + 1][1] + ')`']; }))],
          why: 'Every call hands the answer of the next call back unchanged, so the answer of the last call is the answer of them all: ' + s.value + '. The second input gets smaller each time, so it must reach 0.' })]
      };
    }
  });

  kind('B2.4.5', {
    id: 'tree', q: 10, land: 3, form: 'Like that also can?', tag: 'the shape of the calls', keeps: 'a base case and a smaller problem',
    list: (function () {
      var out = [];
      range(3, 7).forEach(function (d) { range(1, d).forEach(function (t) { if (!(d === 4 && t === 2)) out.push([d, t]); }); });
      return out;
    })(),
    make: function (r, c) {
      var d = c[0], t = c[1], p = SIMS.calls.plates(d, t), v = p.value;
      return {
        spec: { dishes: d, take: t },
        stem: [P('At the cai png stall there are ' + d + ' dishes today, and you take ' + t + '. `plates(' + d + ', ' + t + ')` counts the different plates. One call makes two calls, so the calls form a tree.'), CODE('plates', { fold: true })],
        parts: [part('The tree of `plates(' + d + ', ' + t + ')`', [
          [num('it returns', v, [[d * t, 'Follow the code: the answer is the sum of the two calls below, all the way down to the base cases.'], [p.calls, 'That is the number of calls. Add up what the calls return.']])],
          [num('calls that are a base case', v, [[p.calls, 'That counts every call. Count only the ones that return 1 at line 3.'], [2, 'Line 2 has two tests, and many calls pass one of them.']])],
          [num('calls made in all', p.calls, [[v, 'That counts the base cases only. Count the calls above them too.'], [2 * v, 'One fewer. Above ' + v + ' base cases stand ' + (v - 1) + ' calls that each made two calls.']])]
        ], { why: 'Every base case returns 1, and the 1s are added on the way up. So the answer, ' + v + ', is also the number of base cases. Each of the other calls makes two calls, and that gives ' + v + ' ' + MINUS + ' 1 = ' + (v - 1) + ' of them: ' + p.calls + ' calls in all.' })]
      };
    }
  });

  // ===== more kinds above this line =====

  var FRESH = {
    kinds: function (code) { // what the page shows of each kind before a question is made
      return (KINDS[code] || []).map(function (k) {
        if (k.list && !k.order) { k.order = chance(hash(code + '/' + k.id)).shuffle(k.list); k.of = k.order.length; }
        return { id: k.id, q: k.q, p: k.p || '', land: k.land, form: k.form, tag: k.tag, keeps: k.keeps, of: k.of, bug: !!k.bug };
      });
    },
    flats: function () { return Object.keys(KINDS); },
    make: make,
    code: { py: PY, jv: JV },
    dishes: DISHES
  };
  if (node) module.exports = FRESH; else root.SSBD_FRESH = FRESH;
})(typeof window !== 'undefined' ? window : this);
