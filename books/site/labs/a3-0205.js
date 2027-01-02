/* The lab of A3.2.5 (Blk 3 #02-05): one fact, and the cells in which it stands. The log of the flat on another evening, with one to
   six swaps: as one table (1NF), as the three tables of 2NF, or as the five of 3NF. Its rows are not those of the pages, so no
   setting of this lab is a question of the book. */
(function (root) {
  'use strict';
  var node = typeof module !== 'undefined' && module.exports;
  var K = node ? require('../labkit.js') : root.SSBD_LABKIT.kit, many = K.many;

  // ---------- the evening: swap, time, copy, giver, taker. Each swap moves two copies ----------
  // In swap 1 a number was typed wrong: copy 104 went to collector 4, who also gives it away in swap 3
  var MOVES = [
    [1, '19:10', 104, 1, 5], [1, '19:10', 108, 4, 1],
    [2, '19:15', 107, 2, 3], [2, '19:15', 103, 3, 2],
    [3, '19:25', 106, 2, 4], [3, '19:25', 104, 4, 2],
    [4, '19:35', 107, 3, 5], [4, '19:35', 112, 5, 3],
    [5, '19:45', 110, 3, 1], [5, '19:45', 102, 1, 3],
    [6, '20:05', 110, 1, 4], [6, '20:05', 106, 4, 1]
  ];
  var CARD_OF = { 102: '007', 103: '007', 104: '012', 106: '003', 107: '003', 108: '023', 110: '028', 112: '007' };
  var CARDS = [['003', 'Ice ball', 'Food'], ['007', 'House gecko', 'Animals'], ['012', 'Chapteh', 'Games'], ['019', 'Dragon playground', 'Places'],
    ['023', 'Five stones', 'Games'], ['028', 'Rice dumpling', 'Food'], ['034', 'Lift that skips floors', 'Places'], ['041', 'Myna with a chip', 'Animals']];
  var SERIES = [['Animals', 'green leaves'], ['Food', 'red dots'], ['Games', 'yellow zigzags'], ['Places', 'blue waves']];
  function find(rows, key) { return rows.filter(function (r) { return r[0] === key; })[0]; }
  function once(rows) { var seen = {}; return rows.filter(function (r) { var k = r.join('|'), is = seen[k]; seen[k] = true; return !is; }); }
  function byFirst(a, b) { return a[0] - b[0]; }

  // ---------- the log after n swaps, in its first, second or third form. The tables that hold what the cards are come first ----------
  var COLS = {
    1: { Log: ['_swap', 'time', '_copy_id', 'card_no', 'title', 'series', 'border', 'giver', 'taker'] },
    2: { Copy: ['_copy_id', 'card_no', 'title', 'series', 'border'], Moved: ['_swap*', '_copy_id*', 'giver', 'taker'], Swap: ['_swap', 'time'] },
    3: { Series: ['_series', 'border'], Card: ['_card_no', 'title', 'series*'], Copy: ['_copy_id', 'card_no*'], Moved: ['_swap*', '_copy_id*', 'giver', 'taker'], Swap: ['_swap', 'time'] }
  };
  function tables(S) {
    var moves = MOVES.filter(function (m) { return m[0] <= S.n; });
    function card(m) { return find(CARDS, CARD_OF[m[2]]); }
    function border(m) { return find(SERIES, card(m)[2])[1]; }
    if (S.form === 1) return { Log: moves.map(function (m) { return [m[0], m[1], m[2]].concat(card(m), border(m), m[3], m[4]); }) };
    var T = {
      Copy: once(moves.map(function (m) { return S.form === 2 ? [m[2]].concat(card(m), border(m)) : [m[2], card(m)[0]]; })).sort(byFirst),
      Moved: moves.map(function (m) { return [m[0], m[2], m[3], m[4]]; }),
      Swap: once(moves.map(function (m) { return [m[0], m[1]]; }))
    };
    if (S.form === 3) { T.Series = SERIES; T.Card = CARDS; }
    return T;
  }

  // ---------- the facts that change. of: in which table each form keeps it. when: which rows of that table hold it ----------
  var FACTS = {
    time: { short: 'a time', says: 'the time of swap 1', col: 'time', was: '19:10', now: '19:05', of: { 1: 'Log', 2: 'Swap', 3: 'Swap' }, when: { swap: 1 },
      ask: 'Swap 1 was at 19:05, and not at 19:10.' },
    taker: { short: 'a taker', says: 'who took copy 104 in swap 1', col: 'taker', was: 5, now: 4, of: { 1: 'Log', 2: 'Moved', 3: 'Moved' }, when: { swap: 1, copy_id: 104 },
      ask: 'In swap 1 collector 4 took copy 104, and not collector 5.' },
    title: { short: 'a title', says: 'the title of card 003', col: 'title', was: 'Ice ball', now: 'Sweet ice ball', of: { 1: 'Log', 2: 'Copy', 3: 'Card' }, when: { card_no: '003' },
      ask: 'Card 003 gets a new title, Sweet ice ball.' },
    border: { short: 'a border', says: 'the border of Food', col: 'border', was: 'red dots', now: 'red squares', of: { 1: 'Log', 2: 'Copy', 3: 'Series' }, when: { series: 'Food' },
      ask: 'The series Food gets a new border, red squares.' }
  };
  function plain(c) { return c.replace(/^_|\*$/g, ''); }
  function run(S) {
    var F = FACTS[S.what], T = tables(S), where = F.of[S.form], cols = COLS[S.form][where].map(plain), at = [], after;
    after = T[where].map(function (r, i) {
      var is = Object.keys(F.when).every(function (c) { return r[cols.indexOf(c)] === F.when[c]; });
      if (!is) return r;
      at.push(i + 1);
      return r.map(function (v, c) { return cols[c] === F.col ? F.now : v; });
    });
    return { cells: at.length, where: where, at: at, tables: T, after: after };
  }

  function table(S, t, rows, more) { // a table of the page: the picture `table` of site/tables.js
    var d = { p: 'table', name: t, cols: COLS[S.form][t], rows: rows, pad: 1.1 }, k;
    for (k in more || {}) d[k] = more[k];
    return d;
  }

  // on a phone a table is wider than the screen: slide it until the changed cells stand in its frame
  function inView(box) {
    root.requestAnimationFrame(function () {
      var cell = box.querySelector('.d-on'), frame = cell && cell.closest('.d-pic');
      if (frame) frame.scrollLeft = Math.max(0, cell.getBoundingClientRect().right - frame.getBoundingClientRect().right + 8);
    });
    return box;
  }

  var LAB = {
    code: 'A3.2.5', name: 'Lab: one fact, how many cells?', title: 'One fact, how many cells?',
    how: 'People swap picture cards of their estate. A log holds every copy that changes hands, in one table or cut into several. Choose what changes, and say how many cells of the log have to be changed.',
    start: { n: 5, form: 1, what: 'border' },
    controls: [
      { c: 'n', is: 'dial', label: 'Swaps so far', min: 1, max: 6, says: function (v) { return many(v, 'swap', 'swaps'); } },
      { c: 'form', is: 'pick', label: 'The log', options: [[1, '1NF: one table'], [2, '2NF: three tables'], [3, '3NF: five tables']] },
      { c: 'what', is: 'pick', label: 'What changes', options: ['time', 'taker', 'title', 'border'].map(function (w) { return [w, FACTS[w].short]; }) }
    ],
    run: run,
    ask: function (S) { return { q: FACTS[S.what].ask + ' How many cells have to be changed?', unit: 'cells' }; },
    of: function (R) { return R.cells; },
    before: function (S, ui) {
      var T = tables(S);
      return [ui.block({ t: 'db', items: Object.keys(COLS[S.form]).map(function (t) { return table(S, t, T[t]); }) })];
    },
    after: function (S, R, ui) {
      var F = FACTS[S.what], col = COLS[S.form][R.where].map(plain).indexOf(F.col) + 1, rest = Object.keys(COLS[S.form]).filter(function (t) { return t !== R.where; });
      return [
        ui.el('p', 'cap', ui.rich(R.cells ? '`' + F.col + '` was **' + F.was + '** and is now **' + F.now + '**' : 'There is no row for it in ' + R.where)),
        inView(ui.block({ t: 'db', items: [table(S, R.where, R.after, { on: R.at.map(function (r) { return 'r' + r + 'c' + col; }) })] })),
        rest.length ? ui.el('p', 'soft', 'Nothing changes in the other tables: ' + K.words(rest) + '.') : null
      ];
    },
    say: function (S, R) {
      var n = R.cells, cells = '**' + n + '** ' + (n === 1 ? 'cell' : 'cells'), miss = n > 1 ? ' Miss one of them, and the log gives two answers.' : '';
      var title = S.what === 'title', one = title ? 'copy of card 003' : 'Food card', some = title ? 'copies of card 003' : 'Food cards';
      if (S.what === 'time') return S.form === 1 ? 'Swap 1 moved two copies, so it has two rows, and its time stands in each of them: ' + cells + '.' + miss
        : 'The time depends on the swap alone, so it stands in the table Swap. There swap 1 has one row: ' + cells + '.';
      if (S.what === 'taker') return (S.form === 1 ? 'Only one row holds swap 1 together with copy 104: ' + cells + '.' : 'Who took a copy depends on the swap and the copy together, so it stands in Moved, in one row: ' + cells + '.') +
        (S.n > 2 ? ' Copy 104 changes hands again in swap 3, but that is another fact.' : '');
      if (S.form === 1) return n === 0 ? 'No ' + one + ' has changed hands yet. A row of the log needs a swap and a copy, so the ' + S.what + ' has no place: ' + cells + '.'
        : n === 1 ? 'So far one row holds a ' + one + ': ' + cells + '.'
        : 'Of the ' + R.tables.Log.length + ' rows, ' + n + ' hold a ' + one + ', and each of them says the ' + S.what + ' again: ' + cells + '.' + miss;
      if (S.form === 2) return 'Copy has a row for each copy that was swapped, ' + (n === 0 ? 'and no ' + one + ' is among them. So the ' + S.what + ' has no place: ' : n === 1 ? 'and one of them is a ' + one + ': ' : 'and ' + n + ' of them are ' + some + ': ') + cells + '.' + miss;
      return (title ? 'Card has one row for card 003' : 'Series has one row for Food') + (S.n === 1 ? ', although no ' + (title ? 'copy of it' : one) + ' has changed hands yet: '
        : title ? ', however often its copies change hands: ' : ', however many Food cards change hands: ') + cells + '.';
    },
    head: ['the log', 'swaps', 'what changes', 'cells'],
    row: function (S, R) { return [S.form + 'NF', S.n, FACTS[S.what].says, R.cells]; },
    goals: [
      { ask: 'A change that takes more than 5 cells.',
        hit: function (S, R) { return R.cells > 5; },
        then: 'In one table a fact is written again in every row that needs it. The longer the evening, the more cells.',
        by: [{ n: 6, form: 1, what: 'border' }] },
      { ask: 'A change for which the log has no place at all: 0 cells.',
        hit: function (S, R) { return R.cells === 0; },
        then: 'Nothing can be written about a card before somebody swaps it. In 3NF the cards and the series have tables of their own, so the place is there from the start.',
        by: [{ n: 1, form: 2, what: 'border' }] },
      { ask: 'One table, more than 2 swaps, and a change that takes only 1 cell.',
        hit: function (S, R) { return S.form === 1 && S.n > 2 && R.cells === 1; },
        then: 'Who took the copy depends on the whole key, this swap with this copy. Such a fact stands once, in one table too.',
        by: [{ n: 4, form: 1, what: 'taker' }] },
      { ask: 'After the same number of swaps: a change that takes more than 1 cell in 1NF, and only 1 in 2NF.',
        hit: function (S, R, all) { return pair(S, all, 1, 2) && count(S, all, 1) > 1 && count(S, all, 2) === 1; },
        then: 'The time depends on a part of the key. That is what the step to 2NF moves out.',
        by: [{ n: 3, form: 1, what: 'time' }, { n: 3, form: 2, what: 'time' }] },
      { ask: 'After the same number of swaps: a change that takes more than 1 cell in 2NF, and only 1 in 3NF.',
        hit: function (S, R, all) { return pair(S, all, 2, 3) && count(S, all, 2) > 1 && count(S, all, 3) === 1; },
        then: 'The title depends on `card_no`, and the border on `series`. Neither of them is a key of Copy. That is what the step to 3NF moves out.',
        by: [{ n: 6, form: 2, what: 'title' }, { n: 6, form: 3, what: 'title' }] }
    ],
    more: 'A family moves to another block. In how many places will the old address still stand a year later, and who could change them all?',
    samples: function () {
      var out = [];
      [1, 2, 3, 4, 5, 6].forEach(function (n) { [1, 2, 3].forEach(function (form) { Object.keys(FACTS).forEach(function (what) { out.push({ n: n, form: form, what: what }); }); }); });
      return out;
    }
  };
  // the same change after the same swaps in two forms: was the other one tried too, and how many cells did it take?
  function tried(S, all, form) { return all.filter(function (t) { return t.S.form === form && t.S.n === S.n && t.S.what === S.what; })[0]; }
  function pair(S, all, a, b) { return (S.form === a || S.form === b) && !!tried(S, all, a) && !!tried(S, all, b); }
  function count(S, all, form) { return tried(S, all, form).R.cells; }

  if (node) module.exports = LAB; else root.SSBD_LAB = LAB;
})(typeof window === 'undefined' ? globalThis : window);
