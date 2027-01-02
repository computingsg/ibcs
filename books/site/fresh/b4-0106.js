/* The fresh questions of unit B4.1.6, Hash tables. Only the page of this unit loads this script: see "Fresh questions"
   in site/README.md. tools/fresh/b4_0106.py answers each question again with the printed classes of the unit. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, seq = K.seq, P = K.P, TABLE = K.TABLE, nf = K.nf, range = K.range, sum = K.sum, sorted = K.sorted, sameList = K.sameList;

  var PY = {
    put: ['def put(self, key, value):', '    i = self.home(key)', '    while self.slots[i] is not None:', '        if self.slots[i].key == key:', '            self.slots[i].value = value', '            return', '        i = (i + 1) % self.size', '    self.slots[i] = Entry(key, value)'],
    get: ['def get(self, key):', '    i = self.home(key)', '    while self.slots[i] is not None:', '        if self.slots[i].key == key:', '            return self.slots[i].value', '        i = (i + 1) % self.size', '    return None'],
    word_home: ['def home(self, word):', '    h = 0', '    for c in word:', '        h = 2 * h + (ord(c) - 96)', '        h = h % self.size', '    return h']
  };
  var JV = {
    put: ['void put(int key, String value) {', '    int i = home(key);', '    while (slots[i] != null) {', '        if (slots[i].key == key) {', '            slots[i].value = value;', '            return;', '        }', '        i = (i + 1) % size;', '    }', '    slots[i] = new Entry(key, value);', '}'],
    get: ['String get(int key) {', '    int i = home(key);', '    while (slots[i] != null) {', '        if (slots[i].key == key) {', '            return slots[i].value;', '        }', '        i = (i + 1) % size;', '    }', '    return null;', '}'],
    word_home: ['int home(String word) {', '    int h = 0;', '    for (char c : word.toCharArray()) {', '        h = 2 * h + (c - 96);', '        h = h % size;', '    }', '    return h;', '}']
  };
  var CODE = K.listings('B4.1.6', PY, JV);

  // ---------- a table, and what happens in it ----------
  function probe(order, size) {   // linear probing: the key in each slot, or null
    var t = range(0, size).map(function () { return null; });
    order.forEach(function (k) { var i = k % size; while (t[i] !== null) i = (i + 1) % size; t[i] = k; });
    return t;
  }
  function chain(order, size) { return range(0, size).map(function (s) { return order.filter(function (k) { return k % size === s; }); }); }
  function search(t, key) {   // the slots that get(key) reads, and the keys that it compares
    var i = key % t.length, at = [i];
    while (t[i] !== null && t[i] !== key) { i = (i + 1) % t.length; at.push(i); }
    return { found: t[i] === key, slots: at, met: at.filter(function (s) { return t[s] !== null; }).map(function (s) { return t[s]; }) };
  }
  function wraps(t) { return t.some(function (k, s) { return k !== null && s < k % t.length; }); }   // a key has passed the last slot
  function setOf(l, a, wrong) { var f = seq(l, a, wrong); f.set = true; return f; }   // a list whose order does not count
  function mix(rows) { var out = []; rows.forEach(function (x) { range(0, x[1]).forEach(function () { out.push(x[0]); }); }); return out; }   // [[item, how many], ...]
  function and(a) { return a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : String(a[0]); }
  function slotsOf(a) { return (a.length === 1 ? 'slot ' : 'slots ') + and(a); }
  function capital(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function until(make, ok, most) { var x, n = 0; do { x = make(); n += 1; } while (!ok(x) && n < (most || 60000)); if (!ok(x)) throw new Error('no such table'); return x; }

  // ---------- pictures ----------
  function cells(t) { return t.map(function (k) { return k === null ? [] : Array.isArray(k) ? k : [k]; }); }
  function slots(t, cap, more) {   // the keys as they stand: null or a key with linear probing, a list with chaining
    var it = { p: 'slots', keys: cells(t), kind: Array.isArray(t[0]) ? 'chain' : 'probe', w: Math.min(9, Math.floor(800 / t.length) / 10) }, key;   // at most 80 mm, so that a phone shows all of it
    if (cap) it.cap = cap;
    if (more) for (key in more) it[key] = more[key];
    return it;
  }
  function ADT(items) { return { t: 'adt', items: items }; }

  // ---------- question 1: the same boards on another day ----------
  // [slots, does a board pass the last slot, how many slots get() reads]
  kind('B4.1.6', {
    id: 'order', q: 1, land: 1, form: 'Trace', tag: 'the order of the keys', keeps: 'the five boards and the rule',
    list: [].concat.apply([], [8, 9, 10, 11, 12, 13].map(function (size) { return [[true, 3], [true, 4], [true, 2], [false, 2], [false, 3], [false, 4], [false, 3], [false, 2], [size % 2 === 0, 5], [false, 4]].map(function (x) { return [size].concat(x); }); })),
    make: function (r, item) {
      var size = item[0], read = item[2];
      var x = until(function () {
        var mon = r.sample(range(12, 99), 5), tue = r.shuffle(mon), a = probe(mon, size), b = probe(tue, size), la = chain(mon, size), lb = chain(tue, size);
        return {
          mon: mon, tue: tue, a: a, b: b, la: la, lb: lb,
          moved: mon.filter(function (k) { return a.indexOf(k) !== b.indexOf(k); }).length,
          key: tue.filter(function (k) { return search(b, k).slots.length === read; })[0],
          slot: range(0, size).filter(function (s) { return lb[s].length > 1 && !sameList(la[s], lb[s]); })[0]
        };
      }, function (x) { return x.key !== undefined && x.slot !== undefined && x.moved >= 2 && wraps(x.b) === item[1]; }, 400000);
      var key = x.key, way = search(x.b, key), list = x.lb[x.slot], others = way.slots.slice(0, -1);
      function slotOf(k) {
        var at = x.b.indexOf(k), home = k % size, steps = search(x.b, k).slots;
        return num('board ' + k, at, [
          home === at ? null : [home, 'That is its home slot. Is it still empty when ' + k + ' comes?'],
          [x.a.indexOf(k), 'That is its slot on Monday. Which boards are there already when ' + k + ' comes on Tuesday?']
        ].concat(steps.slice(1, -1).map(function (s) { return [s, 'On its way ' + k + ' comes to this slot. Is it still empty at that moment?']; }), [
          [size, 'The slots have the numbers 0 to ' + (size - 1) + '.'],
          [(at + 1) % size, 'Does ' + k + ' meet an empty slot before this one?'],
          [Math.floor(k / size), 'That is how often ' + size + ' goes into ' + k + '. What is left over?']
        ]));
      }
      return {
        spec: { size: size, monday: x.mon, tuesday: x.tue, get: key, list: x.slot },
        stem: [
          P('A surf school hires out boards. A hash table with ' + size + ' slots keeps them by number. The home slot is the remainder of the number ÷ ' + size + '. Linear probing handles a collision: it tries the next slot, and after slot ' + (size - 1) + ' comes slot 0.'),
          P('On Monday the boards came in the order ' + x.mon.join(', ') + '.'),
          ADT([slots(x.a, 'the table on Monday')]),
          P('On Tuesday the same boards come into an empty table, in the order **' + x.tue.join(', ') + '**.')
        ],
        parts: [
          part('The slot of each board on Tuesday', [x.tue.slice(0, 3).map(slotOf), x.tue.slice(3).map(slotOf)], {
            why: 'The home slots are ' + and(x.tue.map(function (k) { return k % size + ' for ' + k; })) + '.',
            show: [ADT([slots(x.b, 'the table on Tuesday')])]
          }),
          part('In the table of Tuesday, `get(' + key + ')` looks for a board', [[seq('the slots that it reads, in order', way.slots, [
            [[way.slots[way.slots.length - 1]], 'Where does this search start, and what stands there?'],
            [others, 'It reads the slot of the board that it wants too.'],
            [search(x.a, key).slots, 'That is the way on Monday. Where does ' + key + ' stand on Tuesday?'],
            [range(0, x.b.indexOf(key) + 1), 'A search starts at the home slot, and not at slot 0.'],
            [way.slots.slice().reverse(), 'In which slot does the search start?']
          ])]], { why: 'The home slot of ' + key + ' is ' + key % size + '. ' + capital(slotsOf(others)) + (others.length === 1 ? ' holds another board' : ' hold other boards') + ', and slot ' + x.b.indexOf(key) + ' holds ' + key + '.' }),
          part('Now with chaining: the boards come into another empty table in the order of Tuesday, and a new key goes to the end of its list', [[seq('the list of slot ' + x.slot + ', from its start', list, [
            [x.la[x.slot], 'That is the order on Monday. Which of them comes first on Tuesday?'],
            [sorted(list), 'The list is not sorted. Which of them comes first on Tuesday?'],
            [list.slice().reverse(), 'A new key goes to the end of the list. Which of them comes first?'],
            [list.slice(0, 1), 'Which other boards have this home slot?'],
            [x.b[x.slot] === null ? [] : [x.b[x.slot]], 'That board stands there with linear probing. Which boards have this home slot?']
          ])]], { show: [ADT([slots(x.lb, 'the table of Tuesday, with chaining')])] })
        ]
      };
    }
  });

  // ---------- question 2: one search in two tables ----------
  // The sorts of search: home and away (the key is there, in its home slot or in another one of table B), full (not there, and the
  // list of its home slot has keys), guest (not there, its list is empty, and in table B another key stands in its home slot), empty
  kind('B4.1.6', {
    id: 'looks', q: 2, land: 1, form: 'Compare', tag: 'the way to handle a collision', keeps: 'the six kimonos and their order',
    list: mix([[['away', 'full', 'guest'], 12], [['away', 'guest', 'home'], 9], [['away', 'full', 'empty'], 9], [['home', 'full', 'guest'], 9], [['away', 'empty', 'guest'], 9], [['away', 'home', 'full'], 6], [['away', 'away', 'guest'], 6]]),
    make: function (r, sorts) {
      var x = until(function () {
        var size = r.int(8, 12), order = r.sample(range(12, 99), 6), a = chain(order, size), b = probe(order, size);
        function sort(k) {
          var home = k % size;
          return order.indexOf(k) >= 0 ? (b[home] === k ? 'home' : 'away') : a[home].length ? 'full' : b[home] !== null ? 'guest' : 'empty';
        }
        var wants = [];
        r.shuffle(sorts).forEach(function (s) { var all = range(12, 99).filter(function (k) { return sort(k) === s && wants.indexOf(k) < 0; }); wants.push(all.length ? r.pick(all) : null); });
        if (wants.indexOf(null) >= 0) return null;
        return { size: size, order: order, a: a, b: b, wants: wants, inA: wants.map(function (k) { var l = a[k % size], at = l.indexOf(k); return at < 0 ? l : l.slice(0, at + 1); }), inB: wants.map(function (k) { return search(b, k).met; }) };
      }, function (x) { return x && x.inB.some(function (m, i) { return m.length > x.inA[i].length + 1; }) && x.a.some(function (l) { return l.length > 1; }); });
      var size = x.size;
      function there(k) { return x.order.indexOf(k) >= 0; }
      function met(l) { return l.length ? l.join(', ') : 'none'; }
      return {
        spec: { size: size, order: x.order, wants: x.wants },
        stem: [
          P('A shop hires out kimonos by number. Two hash tables hold the same six kimonos, which came in the same order. Each table has ' + size + ' slots, and the home slot is the remainder of the number ÷ ' + size + '.'),
          ADT([slots(x.a, 'table A: chaining'), slots(x.b, 'table B: linear probing')]),
          P('A search compares the key that it wants with one key after another. It stops when it finds the key, or when it knows that the key is not there.')
        ],
        parts: [
          part('How many keys does each search compare? If it finds the key, count that one too. An empty slot has no key.', x.wants.map(function (k, i) {
            var home = k % size, a = x.inA[i].length, b = x.inB[i].length, tail = a === b ? null : [b, 'With chaining only the list of slot ' + home + ' counts.'];
            return [
              num('`get(' + k + ')` in A', a, [
                there(k) && a > 1 ? [a - 1, 'If the search finds the key, count that one too.'] : null, tail,
                there(k) ? [x.a[home].length, 'Does the search go on after it has found ' + k + '?'] : a ? [a + 1, 'How many keys are in the list of slot ' + home + '? The end of a list is no key.'] : [1, 'Look at slot ' + home + ' of table A. Is there a key to compare?'],
                a ? [0, 'Look at slot ' + home + ' of table A. Is there a key to compare?'] : null
              ]),
              num('`get(' + k + ')` in B', b, [
                there(k) && b > 1 ? [b - 1, 'If the search finds the key, count that one too.'] : null,
                there(k) ? null : [b + 1, 'An empty slot has no key, so it does not count.'],
                [a, 'In table B the search starts at slot ' + home + '. At which slot does it end?'],
                b ? [0, 'Look at slot ' + home + ' of table B. Is there a key to compare?'] : null,
                [x.b.filter(function (q) { return q !== null; }).length, 'Does the search come to every key? It starts at slot ' + home + '.']
              ])
            ];
          }), { show: [TABLE(['the search', 'keys compared in A', 'keys compared in B'], x.wants.map(function (k, i) { return ['`get(' + k + ')`', met(x.inA[i]), met(x.inB[i])]; }))] })
        ]
      };
    }
  });

  // ---------- question 3: one entry is set to nothing ----------
  // [how many costumes get lost, is the one with the new price among them]
  kind('B4.1.6', {
    id: 'lost', q: 3, land: 1, form: 'Sabo', tag: 'one entry is removed', keeps: '`get` and `put`, as they are', bug: true,
    list: mix([[[1, true], 12], [[2, true], 16], [[3, true], 12], [[1, false], 8], [[2, false], 8], [[3, false], 4]]),
    make: function (r, item) {
      var x = until(function () {
        var size = r.int(8, 10), order = r.sample(range(12, 99), r.int(5, 6)), t = probe(order, size), gone = r.pick(order), gap = t.indexOf(gone), after = t.slice();
        after[gap] = null;
        var lost = order.filter(function (k) { return k !== gone && !search(after, k).found; }), found = order.filter(function (k) { return k !== gone && lost.indexOf(k) < 0; });
        return { size: size, order: order, t: t, gone: gone, gap: gap, after: after, lost: lost, found: found };
      }, function (x) { return x.lost.length === item[0] && x.found.length && search(x.t, x.gone).slots.length <= 3; });
      var size = x.size, t = x.t, gone = x.gone, gap = x.gap;
      var again = item[1] ? r.pick(x.lost) : r.pick(x.found), price = r.int(5, 18) * 5, old = t.indexOf(again), to = item[1] ? gap : old, twice = item[1] ? 2 : 1;
      var marked = t.slice(); marked[gap] = 'mark';
      var way = search(marked, gone).slots, end = way[way.length - 1], full = [], i = gap;
      while (t[i] !== null) { if (i !== gap) full.push(t[i]); i = (i + 1) % size; }   // the costumes that stand behind the gap, up to the next empty slot
      return {
        spec: { size: size, order: x.order, slots: t, gone: gone, again: again },
        stem: [
          P('A shop hires out costumes. A hash table with ' + size + ' slots keeps them by number, and the home slot is the remainder of the number ÷ ' + size + '. Linear probing handles a collision.'),
          ADT([slots(t, 'the table before the call')]),
          P('The gecko has written `remove`. It finds the entry as `get` does, and sets its slot to `None`. Costume ' + gone + ' is worn out, and `remove(' + gone + ')` runs.'),
          CODE('get', { fold: true }), CODE('put', { fold: true })
        ],
        parts: [
          part('One or more costumes are still in the table, and `get` no longer finds them', [[setOf('all their numbers, in any order', x.lost, [
            [full, 'Start at the home slot of each of them. Does every search meet the empty slot?'],
            [[gone], gone + ' was taken out. The question is about the costumes that are still in the table.'],
            [x.lost.concat([gone]), gone + ' was taken out. The question is about the costumes that are still in the table.'],
            [x.order.filter(function (k) { return k !== gone && t[k % size] !== k; }), 'These do not stand in their home slot. Which searches come to the empty slot?'],
            x.lost.length > 1 ? [x.lost.slice(0, 1), 'Try every costume that stands behind the empty slot.'] : null,
            x.lost.length > 1 ? [x.lost.slice(1), 'Try every costume that stands behind the empty slot.'] : null
          ])]], { show: [ADT([slots(x.after, 'the table after the call')])] }),
          part('`get` looks for such a costume and gives up', [[num('the slot at which it stops', gap, [
            [end, 'Does the search come as far as this slot?'],
            [gone % size, 'Is there a key in this slot? Then the search goes on.'],
            [x.lost[0] % size, 'Is there a key in this slot? Then the search goes on.'],
            [t.indexOf(x.lost[0]), 'That is where the costume stands. Does the search come so far?']
          ])]]),
          part('Then costume ' + again + ' gets a new price, with `put(' + again + ', "$' + price + '")`', [[
            num('the slot that `put` writes to', to, [
              [old, 'That is where ' + again + ' stands. Does `put` come so far?'],
              [gap, 'Does `put` meet the key ' + again + ' before it comes to this slot?'],
              [again % size, 'That is the home slot of ' + again + '. What stands there now?'],
              [end, 'Is there an empty slot before this one?']
            ]),
            num('slots that now hold the key ' + again, twice, [
              [3 - twice, item[1] ? 'Is the old entry of ' + again + ' gone?' : 'Did `put` find the key ' + again + ' on its way?'],
              [0, '`put` has just run. Which key does it write?']
            ])
          ]], { why: item[1]
            ? '`put` stops at the first empty slot, which is slot ' + gap + ', and writes a new entry there. The old entry is still in slot ' + old + '.'
            : 'The search for ' + again + ' does not meet the empty slot. So `put` finds the key in slot ' + old + ' and changes the value there.' }),
          part('Back to the first picture. Now `remove` is repaired: it writes a mark into the slot, and `get` goes past a mark. `remove(' + gone + ')` runs, and then `get(' + gone + ')`', [[seq('the slots that `get` reads, in order', way, [
            [way.slice(0, way.indexOf(gap) + 1), 'A mark is not an empty slot. Does the search stop there?'],
            [way.slice(0, -1), 'The search ends at an empty slot, and it reads that one too.'],
            [way.slice(way.indexOf(gap)), 'A search starts at the home slot. What stands there?'],
            [way.slice(way.indexOf(gap) + 1), 'A search starts at the home slot, and it reads the mark too.'],
            [way.filter(function (s) { return s !== gap; }), 'To go past the mark, the search must read it.']
          ])]], { why: 'The home slot of ' + gone + ' is ' + gone % size + '. The search goes past the mark and ends at the first empty slot, which is slot ' + end + '.', show: [ADT([slots(marked, 'the table with a mark', { w: 8.6 })])] })
        ]
      };
    }
  });

  // ---------- question 4: keys with a pattern ----------
  // what the keys are, the first key, the step, the last key, and six pairs of sizes
  var FAMILIES = [
    ['A calendar program keeps the leap years from 2000 to 2096. The key is the year: 2000, 2004, 2008 and so on.', 2000, 4, 2096, [[8, 11], [12, 13], [9, 16], [16, 10], [14, 8], [15, 12]]],
    ['A bus leaves at every quarter hour, day and night. The key is the minute of the day: 0, 15, 30 and so on, up to 1425.', 0, 15, 1425, [[10, 11], [12, 14], [8, 9], [9, 13], [12, 10], [16, 12]]],
    ['A choir sings on every Monday of 2027. The key is the number of the day in the year: 4, 11, 18 and so on, up to 361.', 4, 7, 361, [[14, 13], [14, 15], [12, 14], [14, 9], [8, 14], [14, 16]]],
    ['An egg farm sells by the dozen. In its price list the key is the number of eggs: 12, 24, 36 and so on, up to 360.', 12, 12, 360, [[8, 11], [9, 13], [16, 9], [11, 10], [14, 8], [15, 11]]],
    ['A thick book is sewn from sections of 16 pages. The key is the first page of each section: 1, 17, 33 and so on, up to 369.', 1, 16, 369, [[12, 11], [10, 9], [13, 12], [14, 15], [8, 13], [10, 12]]],
    ['All prices in a shop end in 0 or 5. The key is the price in cents: 50, 55, 60 and so on, up to 495.', 50, 5, 495, [[10, 11], [15, 14], [10, 9], [12, 15], [15, 10], [8, 10]]],
    ['A tower has 24 floors. The key is the number of the first room on each floor: 101, 201, 301 and so on, up to 2401.', 101, 100, 2401, [[8, 9], [12, 11], [10, 13], [16, 15], [9, 12], [14, 8]]],
    ['A film shows 24 pictures in a second. The key is the number of the first picture of each second: 0, 24, 48 and so on, up to 1416.', 0, 24, 1416, [[9, 11], [16, 13], [10, 16], [14, 9], [11, 8], [15, 14]]],
    ['Digital instruments number the notes from 0 to 127. The key is the number of each C: 0, 12, 24 and so on, up to 120.', 0, 12, 120, [[8, 9], [16, 11], [10, 8], [11, 9], [15, 16], [14, 10]]],
    ['Numbers stand side by side in memory, and each takes 8 bytes. The key is the place where a number begins: 4096, 4104, 4112 and so on, up to 4600.', 4096, 8, 4600, [[16, 11], [12, 13], [9, 10], [14, 12], [8, 15], [10, 16]]]
  ];
  kind('B4.1.6', {
    id: 'crowd', q: 4, land: 2, form: 'Predict', tag: 'the keys', keeps: 'chaining, and the remainder',
    list: [].concat.apply([], FAMILIES.map(function (f, i) { return f[4].map(function (two, j) { return [i, two, j % 3]; }); })),
    make: function (r, item) {
      var f = FAMILIES[item[0]], two = item[1], all = range(0, (f[3] - f[1]) / f[2] + 1).map(function (i) { return f[1] + i * f[2]; });
      function longest(t) { return Math.max.apply(null, t.map(function (l) { return l.length; })); }
      function used(t) { return t.filter(function (l) { return l.length; }).length; }
      var x = until(function () {
        var six = sorted(r.sample(all, 6)), t = two.map(function (s) { return chain(six, s); });
        return { six: six, t: t, top: t.map(longest) };
      }, function (x) { return item[2] === 0 ? Math.abs(x.top[0] - x.top[1]) > 1 : item[2] === 1 ? x.top[0] !== x.top[1] : x.top[0] + x.top[1] > 3; }, 400);
      var every = two.map(function (s) { return used(chain(all, s)); });
      function table(i) {
        var s = two[i], t = x.t[i], top = x.top[i], u = used(t);
        return part('The six keys in the table with ' + s + ' slots', [[
          num('keys in the longest list', top, [[6, 'Do all six keys leave the same remainder ÷ ' + s + '?'], [x.top[1 - i], 'Is that the table with ' + s + ' slots?'], [u, 'That is how many slots have a key. How many keys does the longest list have?'], [1, 'Do two of the keys leave the same remainder ÷ ' + s + '?'], top > 1 ? [top - 1, 'Work out all six remainders ÷ ' + s + ', and count how often each one comes.'] : null, [top + 1, 'Work out all six remainders ÷ ' + s + ', and count how often each one comes.']]),
          num('slots that stay empty', s - u, [[u, 'That is how many slots have a key. How many have none?'], [s - 6, 'Do six keys always take six slots?'], [0, 'Does every slot get one of the six keys?']])
        ]], { show: [TABLE(['slot', 'its list'], range(0, s).filter(function (n) { return t[n].length; }).map(function (n) { return [String(n), t[n].join(', ')]; }), 'the table with ' + s + ' slots, without its empty slots')] });
      }
      function can(i) {
        var s = two[i], e = every[i];
        return [num('of the ' + s + ' slots', e, [
          [s, 'Work out the remainders ÷ ' + s + ' of the first few keys, in their order. Which ones come back?'],
          e > 1 && e < s ? [s / e, 'That is the step from one used slot to the next one. How many slots are used?'] : null,
          [used(x.t[i]), 'Can other keys of this kind find one more slot?'],
          [all.length, all.length > s ? 'The table has only ' + s + ' slots.' : 'Do two of the keys share a slot?'],
          e < s ? [s - e, 'That is how many slots never get a key. How many do?'] : [0, 'Every key has a home slot. Which one has the first key?']
        ])];
      }
      function cycle(i) {
        var s = two[i], e = every[i], first = range(0, e).map(function (n) { return all[n] % s; });
        return 'With ' + s + ' slots ' + (e === s ? 'every remainder from 0 to ' + (s - 1) + ' comes.' : e === 1 ? 'every key leaves the remainder ' + first[0] + '.' : 'the remainders are ' + and(first) + ', and then they start again.');
      }
      return {
        spec: { first: f[1], step: f[2], last: f[3], keys: x.six, sizes: two },
        stem: [
          P(f[0]),
          P('Two hash tables with chaining keep such keys, one with ' + two[0] + ' slots and one with ' + two[1] + '. The home slot is the remainder of the key ÷ the number of slots. First, six of the keys go into each table: **' + x.six.join(', ') + '**.')
        ],
        parts: [
          table(0), table(1),
          part('In the end all ' + all.length + ' keys are in each table. How many slots have at least one key?', [can(0), can(1)], { why: cycle(0) + ' ' + cycle(1) })
        ]
      };
    }
  });

  // ---------- question 5: the table grows ----------
  // [slots, the limit, entries, how many keys find their new home slot taken]
  var LOADS = [[8, 0.75, 6], [8, 0.7, 5], [8, 0.6, 4], [8, 0.5, 4], [10, 0.6, 6], [10, 0.5, 5], [10, 0.4, 4], [5, 0.6, 3]];
  kind('B4.1.6', {
    id: 'grow', q: 5, land: 2, form: 'Trace', tag: 'the number of slots', keeps: 'the entries and linear probing',
    list: [].concat.apply([], LOADS.map(function (x, i) { return [0, 1, 2, 1, 0, 1, 2].concat(i % 2 ? [] : [1]).map(function (n) { return x.concat([n]); }); })),
    make: function (r, item) {
      var size = item[0], limit = item[1], n = item[2], big = 2 * size;
      var x = until(function () {
        var all = r.sample(range(21, 99), n + 1), next = all[n], old = probe(all.slice(0, n), size), row = old.filter(function (k) { return k !== null; }), now = probe(row, big), end = probe(row.concat([next]), big);
        return { old: old, row: row, next: next, now: now, end: end, late: all.filter(function (k) { return end[k % big] !== k; }).length, moved: row.filter(function (k) { return old.indexOf(k) !== now.indexOf(k); }).length, off: row.filter(function (k) { return old[k % size] !== k; }).length };
      }, function (x) { return x.late === item[3] && x.moved > 1 && x.off > 0; });
      var next = x.next, home = next % big, at = x.end.indexOf(next);
      function slotOf(k) {
        var to = x.now.indexOf(k);
        return num('ticket ' + k, to, [
          k % big === to ? null : [k % big, 'That is its new home slot. Is it still empty when ' + k + ' goes in?'],
          [x.old.indexOf(k), 'That is its slot in the old table. How many slots are there now?'],
          [k % size, 'That is the remainder of ' + k + ' ÷ ' + size + '. How many slots are there now?'],
          [big, 'The slots of the new table begin with 0.'],
          [(to + 1) % big, 'Does ' + k + ' meet an empty slot before this one?'],
          [Math.floor(k / big), 'That is how often ' + big + ' goes into ' + k + '. What is left over?']
        ]);
      }
      var half = Math.ceil(n / 2);
      function halves(t) { return [slots(t.slice(0, size), 'slots 0 to ' + (size - 1)), slots(t.slice(size), 'slots ' + size + ' to ' + (big - 1), { first: size })]; }
      return {
        spec: { size: size, limit: limit, old: x.old, next: next },
        stem: [
          P('A shop that repairs bicycles keeps its jobs in a hash table. The key is the number of the ticket, and the home slot is the remainder of this number ÷ the number of slots. Linear probing handles a collision.'),
          ADT([slots(x.old, 'the table now')]),
          P('Before a new entry goes in, the program works out the load factor as if this entry were in already. If it is more than ' + limit + ', the table grows first: it gets twice as many slots, and every old entry is put in again. The program takes the old entries from slot 0 up.')
        ],
        parts: [
          part('The load factor of the old table, as a decimal', [[
            num('now', n / size, [[(n + 1) / size, 'That counts one entry more. How many are in now?'], [n, 'That is the number of entries. What is the other number that you need?'], [limit, 'That is the limit. How many entries are in now?'], [(size - n) / size, 'Count the slots that are taken, and not the empty ones.']]),
            num('with one more entry', (n + 1) / size, [[n / size, 'That is the load factor now. How many entries would be in?'], [(n + 1) / big, 'That is with the new slots. How many slots has the old table?'], [limit, 'That is the limit. How many entries would be in?'], [n + 1, 'That is the number of entries. What is the other number that you need?']])
          ]], { why: n + ' ÷ ' + size + ' = ' + n / size + ', and ' + (n + 1) + ' ÷ ' + size + ' = ' + (n + 1) / size + '. That is more than ' + limit + ', so the table grows.' }),
          part('Ticket ' + next + ' comes, so the table grows. The new slot of each old entry', [x.row.slice(0, half).map(slotOf), x.row.slice(half).map(slotOf)], {
            why: 'Now the table has ' + big + ' slots. The new home slots are ' + and(x.row.map(function (k) { return k % big + ' for ' + k; })) + '.', show: [ADT(halves(x.now))]
          }),
          part('Only now ticket ' + next + ' goes in', [[
            num('its home slot', home, [[next % size, 'How many slots has the table now?'], [at, 'Is that the remainder of ' + next + ' ÷ the number of slots?'], [Math.floor(next / big), 'That is how often ' + big + ' goes into ' + next + '. What is left over?']]),
            num('the slot that it gets', at, [[home, 'Look at this slot in the new table. Is it still empty?'], [(at + 1) % big, 'Look at the slot before this one. Is it taken?'], [next % size, 'How many slots has the table now?']])
          ]], { why: next + ' ÷ ' + big + ' leaves ' + home + (at === home ? ', and this slot is still empty.' : '. That slot is taken, and slot ' + at + ' is the next empty one.') })
        ]
      };
    }
  });

  // ---------- question 8: back from the table to the order ----------
  function orders(a) { return a.length < 2 ? [a] : [].concat.apply([], a.map(function (k, i) { return orders(a.slice(0, i).concat(a.slice(i + 1))).map(function (rest) { return [k].concat(rest); }); })); }
  function runOf(t) {   // the longest run of full slots, which may go round from the last slot to slot 0
    var best = [];
    t.forEach(function (k, s) { var run = [], i = s; if (k === null || t[(s + t.length - 1) % t.length] !== null) return; while (t[i] !== null) { run.push(i); i = (i + 1) % t.length; } if (run.length > best.length) best = run; });
    return best;
  }
  var SURE = ['possible', 'not possible'];
  // [how many are not in their home slot, the two answers of the last part: 1 is possible]
  kind('B4.1.6', {
    id: 'back', q: 8, land: 2, form: 'Gostan', tag: 'the direction', keeps: 'the rule and linear probing',
    list: [].concat.apply([], ['10', '01', '11', '00'].map(function (two) { return mix([[[1, two], two === '00' ? 0 : 4], [[2, two], two === '00' ? 8 : 6], [[3, two], two === '00' ? 7 : 5]]); })),
    make: function (r, item) {
      var x = until(function () {
        var size = r.int(8, 12), order = r.sample(range(12, 99), 5), t = probe(order, size), off = order.filter(function (k) { return t[k % size] !== k; }), run = runOf(t);
        if (off.length !== item[0] || run.length < 3) return null;
        var all = orders(sorted(order)).filter(function (p) { return sameList(probe(p, size), t); }), mine = run.map(function (s) { return t[s]; }), lasts = [];
        all.forEach(function (p) { var l = p.filter(function (k) { return mine.indexOf(k) >= 0; }).pop(); if (lasts.indexOf(l) < 0) lasts.push(l); });
        if (lasts.length !== 1) return null;
        var pairs = { 0: [], 1: [] };
        order.forEach(function (a) { order.forEach(function (b) { if (a !== b && mine.indexOf(a) >= 0) pairs[+all.some(function (p) { return p.indexOf(a) < p.indexOf(b); })].push([a, b]); }); });
        var one = r.pick(pairs[item[1].charAt(0)]), two = r.pick(pairs[item[1].charAt(1)]);
        if (!one || !two || sameList(sorted(one), sorted(two)) || (one.indexOf(lasts[0]) >= 0 && two.indexOf(lasts[0]) >= 0)) return null;
        return { size: size, t: t, off: off, run: run, mine: mine, last: lasts[0], all: all, pairs: [one, two] };
      }, function (x) { return x; });
      var size = x.size, t = x.t;
      function passed(k) { return search(t, k).slots.slice(0, -1).map(function (s) { return t[s]; }); }   // the keys that k went past
      function went(k) { var p = passed(k); return k + ' went past ' + and(p) + ', so ' + (p.length === 1 ? 'that one was' : 'these were') + ' there before it.'; }
      function can(a, b) { return x.all.filter(function (p) { return p.indexOf(a) < p.indexOf(b); })[0]; }
      function reason(pair) {
        var a = pair[0], b = pair[1], order = can(a, b), by;
        if (order) return 'The order ' + order.join(', ') + ' gives this table, so ' + a + ' can come before ' + b + '.';
        if (passed(a).indexOf(b) >= 0) return a + ' went past ' + b + ', so ' + b + ' was there first.';
        by = passed(a).filter(function (m) { return !can(m, b); })[0];
        return a + ' came after ' + by + ', and ' + by + ' came after ' + b + '.';
      }
      var both = x.all.filter(function (p) { return x.pairs.every(function (q) { return p.indexOf(q[0]) < p.indexOf(q[1]); }); })[0];   // one order that shows both pairs
      return {
        spec: { slots: t, run: x.run, pairs: x.pairs },
        stem: [
          P('A diving centre hires out wetsuits. A hash table with ' + size + ' slots keeps them by number. The home slot is the remainder of the number ÷ ' + size + ', and linear probing handles a collision.'),
          P('Five wetsuits came into the empty table, one after the other. Nothing was removed, and the table did not grow. Nobody knows their order any more.'),
          ADT([slots(t, 'the table now')])
        ],
        parts: [
          part('One or more of the keys are not in their home slot', [[setOf('all of these keys, in any order', x.off, [
            [t.filter(function (k, s) { return k !== null && k % size === s; }), 'These are in their home slot. What about the others?'],
            [x.off.concat([x.mine[0]]), 'Work out ' + x.mine[0] + ' ÷ ' + size + ' again. What is left over?'],
            x.off.length > 1 ? [x.off.slice(1), 'Work out the home slot of all five.'] : null,
            x.off.length > 1 ? [x.off.slice(0, -1), 'Work out the home slot of all five.'] : null
          ])]], { why: 'The home slots are ' + and(t.filter(function (k) { return k !== null; }).map(function (k) { return k % size + ' for ' + k; })) + '.' }),
          part('One of the keys in ' + slotsOf(x.run) + ' must have come after all the others there', [[num('this key', x.last, x.mine.map(function (k) { return [k, 'If ' + k + ' came last, the others came without it. Would each of them still get its slot?']; }).concat([[x.run[x.mine.indexOf(x.last)], 'That is the number of its slot. Which key stands there?']]))]], {
            why: x.mine.filter(function (k) { return passed(k).length; }).map(went).join(' ')
          }),
          part('Is this possible?', [x.pairs.map(function (p) {
            var right = SURE[can(p[0], p[1]) ? 0 : 1], say = 'Put ' + p[0] + ' in while ' + p[1] + ' is not there yet. Can both still get the slots that they have?';
            return pick(p[0] + ' came before ' + p[1], SURE, right, [[SURE[0], say], [SURE[1], say]]);
          })], { why: both ? 'The order ' + both.join(', ') + ' gives this table. In it ' + x.pairs.map(function (p) { return p[0] + ' comes before ' + p[1]; }).join(', and ') + '.' : x.pairs.map(reason).join(' ') })
        ]
      };
    }
  });

  // ---------- question 11: which way to keep the entries ----------
  var HOW = ['a hash table', 'a search tree', 'neither'];
  // the whole key is given; the order of the keys decides; the question is not about the key, or not about its beginning
  var JOBS = [[
    'A table of airports has the code of three letters as its key. Which airport is HEL?',
    'A gate at a ski lift reads the number of a pass, which is the key. Is this pass good for today?',
    'A lost cat has a chip under its skin. The key is the number of the chip. Whose cat is it?',
    'A phrase book has the English word as its key. What is \u201cbridge\u201d in Danish?',
    'Somebody counts the birds at a feeder. The key is the kind of bird. A robin comes, and its count goes up by 1.',
    'A car park notes when each car came in. The key is the number plate. Now this car wants to leave. How long was it there?',
    'A cinema notes the number of each ticket that was used. The number is the key. Was the ticket in this hand used before?',
    'A table of the chemical elements has the sign as its key. What is the name of the element Sb?',
    'A telephone keeps names. The key is the telephone number. It rings and shows a number. Who is calling?',
    'Each wristband in a gym opens one door. The key is the number in the wristband. Which door does this one open?',
    'A program reads Morse code. The key is the row of dots and dashes. Which letter is dot, dash, dot?',
    'A browser keeps the pages that it has loaded. The key is the address. Somebody types an address. Is this page there already?',
    'A paint shop mixes colours. The key is the number of the colour. How much blue goes into colour 3051?',
    'The key is the ending of a web address, such as .jp for Japan. Which country has the ending .is?',
    'A quiz on the web keeps the points. The key is the name of the player. One player wins 10 points more.',
    'A concert hall keeps its seats. The key is the letter of the row with the number of the seat. Is seat F12 free?',
    'A tailor keeps the sizes of the customers. The key is the number of the customer. How long are the arms of customer 388?',
    'A cake shop keeps its orders. The key is the number of the order. Somebody brings the slip of order 207. Which cake is it?'
  ], [
    'The key is the time of a high tide. All high tides of the year are there. When is the next one after this minute?',
    'The key is a word of a dictionary. Which words begin with \u201csn\u201d?',
    'A factory has set hundreds of alarms. The key is the time of each. Which alarm rings first?',
    'The numbers of the houses in a long street have many gaps. The key is the number. Which house is the nearest to number 200?',
    'A film has hundreds of scenes. The key is the second at which a scene begins. Which scene is on at second 4,830?',
    'A stadium numbers all its seats. The key is the first number of each row. In which row is seat 2,650?',
    'A thick book has many chapters. The key is the first page of a chapter. In which chapter is page 214?',
    'A long path has many huts. The key is the kilometre at which a hut stands. Which hut comes next after kilometre 31?',
    'A long list names the kings and queens of one country. The key is the year in which each began to reign. Who reigned in 1750?',
    'Many people guess how many beans are in a jar. The key is the guess. Which guess is the nearest to 4,821?',
    'A telephone book has the name as its key. Somebody has typed \u201cMar\u201d so far. Which names can it be?',
    'Each new box in a cold store gets the next number, which is the key. The boxes leave in any order. Which box is the oldest?',
    'A diary has the date as its key, and many days are missing. Which is the last entry before 1 May?',
    'A radio keeps its stations. The key is the frequency. Somebody turns the knob up from 95.0. Which station comes first?',
    'A drill goes through many layers of rock. The key is the depth at which a layer begins. Which layers begin between 300 m and 320 m?',
    'The log of a rocket has the second after the start as its key. What was the last thing that it noted before second 140?',
    'A workshop keeps its screws by length. The key is the length in mm. Which is the shortest screw that is longer than 42 mm?',
    'A game has hundreds of levels. The key is the number of points at which a level begins. Which level do 63,000 points give?'
  ], [
    'The key is the number of a song. Which songs are shorter than two minutes?',
    'The key is a word of a dictionary. Which words end in \u201cing\u201d?',
    'The key is the name of a mountain. Which mountains are higher than 6,000 m?',
    'The key is the name of a recipe. Which recipes need no eggs?',
    'The key is the number of a stamp. Which stamps show a bird?',
    'The key is the number of a customer. Who has a birthday today?',
    'The key is the name of a tea. Which tea is the cheapest?',
    'The key is the number of a taxi. Which taxis are on their way to the airport?',
    'The key is the name of a player. Who has the most points?',
    'The key is the number plate of a car. Which plates have 88 in the middle?',
    'The key is the number of a flight. Which flights go to Oslo?',
    'The key is the address of a building. Which building has the most floors?',
    'The key is the time at which a message was sent. Which messages contain the word \u201ccake\u201d?',
    'The key is a telephone number, and the value is a name. Which number belongs to the bakery?',
    'The key is the name of a lighthouse. Which ones flash every ten seconds?',
    'The key is the number of a dog in a show. Which dogs are older than ten?',
    'The key is a word with five letters. Which words have an x in the middle?',
    'The key is the date, and the value is the rain of that day. Which day was the wettest?'
  ]];
  // two jobs of one sort and one of each other sort, dealt out so that every job comes four or five times
  var dealt = [0, 0, 0], DEALT = mix([[[0, 0, 1, 2], 20], [[0, 1, 1, 2], 20], [[0, 1, 2, 2], 20]]).map(function (sorts) {
    return sorts.map(function (s) { var c = dealt[s]++; return [JOBS[s][(c * 7 + Math.floor(c / 18) * 5) % 18], s]; });
  });
  kind('B4.1.6', {
    id: 'jobs', q: 11, land: 3, form: 'Can or not?', tag: 'the job', keeps: 'the two ways to keep entries',
    list: DEALT,
    make: function (r, item) {
      var jobs = r.shuffle(item);   // each: [the job, 0 to 2 for its place in HOW]
      return {
        spec: { jobs: jobs.map(function (j) { return j[0]; }) },
        stem: [
          P('Four programs keep many entries, each by its key. A program may use a hash table or a low (balanced) search tree.'),
          P('Which one can do the job, on average, without going through all the entries and without trying out keys? If both can, choose the hash table. If neither can, choose \u201cneither\u201d.')
        ],
        parts: jobs.map(function (j) {
          var s = j[1], inside = /end in|in the middle/.test(j[0]), hash = 'Which key would you put into the hash function here?';
          return part(j[0], [[pick('the way to keep the entries', HOW, HOW[s], [
            s ? [HOW[0], hash] : [HOW[1], 'Is the whole key given here? Then read the rule about two ways that can both do it.'],
            s === 1 ? [HOW[2], 'Would it help if the keys stood in order?'] : s === 2 ? [HOW[1], inside ? 'In a search tree the words stand in order from their first letter on. Would these words stand side by side?' : 'A search tree has the keys in order. Is this a question about the order of the keys?'] : [HOW[2], 'What is given here? Is it the whole key?']
          ])]], {
            why: s === 0 ? 'The whole key is given, so the hash function leads to its home slot at once.' : s === 1 ? (/begin with|so far|begin between/.test(j[0]) ? 'The keys that are wanted stand side by side in the order of the keys.' : 'The key that is wanted is not given, only its place among the others.') + ' A search tree has the keys in order, and a hash table does not.'
              : inside ? 'The keys stand in order from their first letter on, so these keys are spread over the whole tree. In a hash table they can be in any slot.' : 'The question is about the value, and not about the key. Neither way helps, so the program must look at every entry.'
          });
        })
      };
    }
  });

  // ---------- question 13: a word becomes a slot ----------
  var WORDS = 'stop spot, earth heart, night thing, ocean canoe, team meat, study dusty, below elbow, lamp palm, wolf flow, note tone, salt last, horse shore, bread beard, cheap peach, read dear, seat east, form from, plug gulp, time item, mean name, north thorn, swap paws, race care, rose sore, sing sign, step pest, late tale, part trap, worth throw, cola coal, could cloud, tide diet, life file, inch chin, knee keen, lips slip, shoe hose, steak skate, south shout, spoon snoop, taste state, there three, trail trial, tried tired, serve verse, stew west, march charm, pool loop, leaf flea, wrong grown, ample maple, plane panel, plate petal, quiet quite, star rats, snail nails, snake sneak, pears spear, ring grin, waits waist'.split(', ');
  function number(c) { return c.charCodeAt(0) - 96; }
  kind('B4.1.6', {
    id: 'word', q: 13, land: 3, form: 'Trace', tag: 'the key', keeps: 'the remainder at the end',
    list: WORDS.map(function (w, i) { return [w.split(' '), 8 + (i * 5 + Math.floor(i / 6)) % 6, i % 4 ? 1 : 0]; }),
    make: function (r, item) {
      var one = item[0][0], two = item[0][1], size = item[1], many = item[2] ? size + r.int(2, 14) : size - r.int(0, 3), over = Math.max(0, many - size);
      var letters = two.split(''), numbers = letters.map(number), total = sum(numbers), first = total % size, h = 0;
      var rounds = letters.map(function (c, i) { var old = h, full = 2 * old + numbers[i]; h = full % size; return { c: c, old: old, full: full, h: h }; }), end = h;
      var other = one.split('').reduce(function (x, c) { return (2 * x + number(c)) % size; }, 0), rows = letters.slice().sort().filter(function (c, i, a) { return a.indexOf(c) === i; });
      function home(w, h2) { return num('home slot of \u201c' + w + '\u201d', first, [[total, 'That is the sum. What is left over when you divide it by ' + size + '?'], [h2, 'Rule 1 only adds. It does not double anything.'], [Math.floor(total / size), 'That is how often ' + size + ' goes into the sum. What is left over?'], [size, 'The slots have the numbers 0 to ' + (size - 1) + '.'], [total % 10, 'Is that the remainder of the sum ÷ ' + size + '?']]); }
      function round(x, i) {
        var n = numbers[i];
        return num('round ' + (i + 1) + ', with ' + x.c, x.h, [
          [x.full, 'The last line of the loop keeps only the remainder ÷ ' + size + '.'],
          i ? [(x.old + n) % size, 'The code doubles the old `h` before it adds the number of the letter.'] : null,
          i ? [2 * (x.old + n) % size, 'The code doubles only the old `h`, and not the number of the letter.'] : [2 * n % size, 'What is `h` before the first round?'],
          i ? [n % size, 'The round begins with the `h` of the round before.'] : null,
          [n, 'That is the number of the letter. What do the two lines of the loop do with it?'],
          [Math.floor(x.full / size), 'That is how often ' + size + ' goes into it. What is left over?']
        ]);
      }
      var cut = Math.ceil(letters.length / 2);
      return {
        spec: { words: [one, two], size: size, many: many },
        stem: [
          P('Letter magnets stick to a fridge door. Somebody makes the word \u201c' + one + '\u201d, and later \u201c' + two + '\u201d with the same magnets. A program counts how often each word stands there. The key is the word, and the hash table has ' + size + ' slots. Each letter has a number, from a = 1 to z = 26:'),
          TABLE(rows, [rows.map(function (c) { return String(number(c)); })]),
          P('**Rule 1** adds the numbers of all letters. The home slot is the remainder of the sum ÷ ' + size + '.'),
          P('**Rule 2** is the method `home`. There `ord(c) - 96`, in Java `c - 96`, is the number of the letter `c`.'),
          CODE('word_home')
        ],
        parts: [
          part('Rule 1', [[home(one, other), home(two, end)]], { why: numbers.join(' + ') + ' = ' + total + ', and ' + total + ' ÷ ' + size + ' leaves ' + first + '. The two words have the same letters, so they have the same sum.' }),
          part('Rule 2, for the word \u201c' + two + '\u201d: `h` at the end of each round', [rounds.slice(0, cut).map(round), rounds.slice(cut).map(function (x, i) { return round(x, i + cut); })], {
            why: 'So \u201c' + two + '\u201d has the home slot ' + end + '. For \u201c' + one + '\u201d the same rule gives ' + other + (other === end ? ', so here the two words still collide.' : ', because with rule 2 the order of the letters counts.'),
            show: [TABLE(['letter', 'its number', '2 × h + number', 'new h'], rounds.map(function (x, i) { return [x.c, String(numbers[i]), '2 × ' + x.old + ' + ' + numbers[i] + ' = ' + x.full, String(x.h)]; }))]
          }),
          part('Rule 3 is the best rule that anybody can find. With it ' + many + ' different words go into the empty table, with chaining', [[num('words that must find a key in their home slot, at least', over, [
            [many, 'Does the first word find a key in its slot?'], [size, 'That is the number of slots. How many words can have a slot of their own?'], [1, 'How many words can have a slot of their own, at best?'], [many - 1, 'The best rule puts as many words as it can into slots of their own.'], [0, 'There are ' + many + ' words and ' + size + ' slots. Can every word have a slot of its own?'], [Math.abs(many - size), 'How many words can have a slot of their own, at best?']
          ])]], { why: over ? 'At best the first ' + size + ' words take the ' + size + ' slots. Each word after them finds a key there: ' + many + ' \u2212 ' + size + ' = ' + over + '.' : 'There are ' + size + ' slots for ' + many + ' words, so the best rule can give each word a slot of its own.' })
        ]
      };
    }
  });
});
