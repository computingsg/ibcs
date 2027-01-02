/* The lab of A3.3.2 (Blk 3 #03-02): a JOIN gives one row for each pair that ON lets through. The table Collector of the flat, with
   none to four people in Blk 23, and beside it a small table Poster that the pages do not have, so no setting of this lab is a
   question of the book. */
(function (root) {
  'use strict';
  var node = typeof module !== 'undefined' && module.exports;
  var K = node ? require('../labkit.js') : root.SSBD_LABKIT.kit, many = K.many;

  // the dials say how many of the people and of the posters of Blk 23 are there. With two people it is the table of the pages
  var PEOPLE = [[1, 'Uncle', '21'], [4, 'Kakak', '21'], [5, 'Ah Boy', '26'], [6, 'Paati', '26']], MORE = [[2, 'Auntie', '23'], [3, 'Uncle', '23'], [7, 'Uncle', '23'], [8, 'Nenek', '23']];
  var POSTERS = [[1, '21'], [5, '28']], HUNG = [[2, '23'], [3, '23'], [4, '23'], [6, '23']];
  var ON = { block: ['Collector.block', 'Poster.block'], number: ['Collector.collector_id', 'Poster.poster_no'] };
  function byFirst(a, b) { return a[0] - b[0]; }
  function collectors(S) { return PEOPLE.concat(MORE.slice(0, S.c)).sort(byFirst); }
  function posters(S) { return POSTERS.concat(HUNG.slice(0, S.p)).sort(byFirst); }
  function fits(on, a, b) { return on === 'none' || (on === 'block' ? a[2] === b[1] : a[0] === b[0]); }

  // every row of one table meets every row of the other, and ON keeps some of the pairs
  function run(S) {
    var A = collectors(S), B = posters(S), pairs = [], near = 0;
    A.forEach(function (a) { B.forEach(function (b) { if (fits(S.on, a, b)) pairs.push([a[0], b[0]]); if (fits('block', a, b)) near++; }); });
    return { rows: pairs.length, pairs: pairs, near: near, collectors: A.length, posters: B.length,
      alone: A.map(function (a) { return a[0]; }).filter(function (id) { return !pairs.some(function (p) { return p[0] === id; }); }) };
  }

  function query(S) { // the last line is broken where a narrow phone would cut it
    var narrow = root.matchMedia('(max-width: ' + (S.on === 'number' ? 30 : 22) + 'rem)').matches;
    return ['SELECT *', 'FROM Collector'].concat(S.on === 'none' ? 'JOIN Poster;' : ['JOIN Poster'].concat(('ON ' + ON[S.on].join(narrow ? '\n   = ' : ' = ') + ';').split('\n')));
  }
  function code(S, ui) { return ui.block({ t: 'code', lang: 'sql', lines: query(S) }); }
  function table(name, cols, rows, more) { var d = { p: 'table', name: name, cols: cols, rows: rows }, k; for (k in more || {}) d[k] = more[k]; return d; }

  // the pairs as squares: a line for each collector, a column for each poster, both sorted by block, so that a block is a rectangle
  function squares(S, R, ui, kit) {
    function byBlock(at) { return function (a, b) { return a[at] < b[at] ? -1 : a[at] > b[at] ? 1 : a[0] - b[0]; }; }
    var A = collectors(S).sort(byBlock(2)), B = posters(S).sort(byBlock(1)), el = ui.el, t = el('table', 'labgrid');
    function head(first, of) {
      var lead = el('th', '', first), tr;
      lead.scope = 'row'; lead.style.textAlign = 'right'; lead.style.paddingRight = '0.6rem';
      tr = el('tr', '', [lead].concat(B.map(function (b) { var th = el('th', '', of(b)); th.scope = 'col'; return th; })));
      return tr;
    }
    ui.add(t, [
      el('thead', '', [head('poster', function (b) { return String(b[0]); }), head('hangs in Blk', function (b) { return b[1]; })]),
      el('tbody', '', A.map(function (a) {
        var th = el('th', '', a[0] + ' ' + a[1] + ', Blk ' + a[2]);
        th.scope = 'row';
        return el('tr', '', [th].concat(B.map(function (b) { var on = fits(S.on, a, b); return el('td', on ? 'k-on' : '', on ? '\u2713' : ''); })));
      }))]);
    return [el('p', 'cap', 'Every collector beside every poster. A square with a tick is a row that comes back'), kit.frame(t, 'Every collector beside every poster', 'squares')];
  }

  var SHOW = 12;
  var LAB = {
    code: 'A3.3.2', name: 'Lab: who sees which poster?', title: 'Who sees which poster?',
    how: 'Collectors of picture cards live in some blocks of an estate, and posters for their next evening hang in some blocks. A query puts collectors and posters together. Change the tables or what ON asks for, and say how many rows come back.',
    start: { c: 2, p: 1, on: 'block' },
    controls: [
      { c: 'p', is: 'dial', label: 'Posters in Blk 23', min: 0, max: 4, says: function (v) { return v ? many(v, 'poster', 'posters') : 'none'; } },
      { c: 'c', is: 'dial', label: 'Collectors in Blk 23', min: 0, max: 4, says: function (v) { return v ? many(v, 'collector', 'collectors') : 'none'; } },
      { c: 'on', is: 'pick', label: 'ON asks for', options: [['block', 'the same block'], ['number', 'the same number'], ['none', 'nothing: no ON']] }
    ],
    run: run,
    ask: function () { return { q: 'How many rows come back?', unit: 'rows' }; },
    of: function (R) { return R.rows; },
    before: function (S, ui) {
      return [code(S, ui), ui.block({ t: 'db', items: [table('Collector', ['_collector_id', 'called', 'block'], collectors(S)), table('Poster', ['_poster_no', 'block'], posters(S))] })];
    },
    after: function (S, R, ui, kit) {
      var A = collectors(S), B = posters(S), rows = R.pairs.map(function (p) {
        var a = A.filter(function (x) { return x[0] === p[0]; })[0], b = B.filter(function (x) { return x[0] === p[1]; })[0];
        return a.concat(b);
      });
      var back = ui.block({ t: 'db', items: [table('what comes back', ['collector_id', 'called', 'block', 'poster_no', { id: 'block' }].map(function (c) { return { id: c.id || c, align: 'left' }; }),
        rows.slice(0, rows.length > SHOW ? SHOW - 2 : SHOW), { keys: false, pad: 1.1, sub: many(R.rows, 'row', 'rows'), groups: [['Collector', 1, 3], ['Poster', 4, 5]], more: rows.length > SHOW ? (rows.length - SHOW + 2) + ' more rows' : false })] });
      var both = ui.el('div', 'labcols', [[squares(S, R, ui, kit), 18], [back, 25]].map(function (x) { // side by side where there is room
        var col = ui.el('div', 'labcol', x[0]);
        col.style.flexBasis = x[1] + 'rem';
        col.style.marginRight = 0;
        return col;
      }));
      both.style.columnGap = '1.2rem';
      return [code(S, ui), both];
    },
    say: function (S, R) {
      var n = '**' + R.rows + '**', here = many(S.c, 'collector', 'collectors'), there = many(S.p, 'poster', 'posters');
      if (S.on === 'none') return 'Without ON every collector stands beside every poster: ' + R.collectors + ' × ' + R.posters + ' = ' + n + ' rows. Only ' + R.near + ' of these pairs share a block.';
      if (S.on === 'number') return 'ON compares the number of a collector with the number of a poster. The two tables share ' + R.rows + ' numbers, so ' + n + ' rows come back. One of them puts collector 5, who lives in Blk 26, beside poster 5, which hangs in Blk 28.';
      if (S.c && S.p) return 'Blk 21 gives 2 pairs and Blk 23 gives ' + S.c + ' × ' + S.p + ' = ' + S.c * S.p + ', so ' + n + ' rows come back. Blk 26 has no poster and Blk 28 no collector, so nothing comes back from there.';
      return 'Only Blk 21 gives pairs, so ' + n + ' rows come back. Blk 23 has ' + (S.c ? here + ' and no poster.' : S.p ? there + ' and no collector.' : 'neither a collector nor a poster.');
    },
    head: ['collectors', 'posters', 'ON', 'rows'],
    row: function (S, R) { return [R.collectors, R.posters, { block: 'the same block', number: 'the same number', none: 'no ON' }[S.on], R.rows]; },
    goals: [
      { ask: 'With the same block: somebody collects in Blk 23, and nobody from there comes back.',
        hit: function (S) { return S.on === 'block' && S.c > 0 && S.p === 0; },
        then: 'No poster hangs in their block. A row that finds no partner is left out, and the database does not say so.',
        by: [{ c: 2, p: 0, on: 'block' }] },
      { ask: 'More than 40 rows.',
        hit: function (S, R) { return R.rows > 40; },
        then: 'Without ON everybody stands beside every poster. Most of these pairs do not share a block.',
        by: [{ c: 4, p: 4, on: 'none' }] },
      { ask: 'With the same block: more rows come back than either table has.',
        hit: function (S, R) { return S.on === 'block' && R.rows > R.collectors && R.rows > R.posters; },
        then: 'Each poster of Blk 23 comes back once for every collector there. The two numbers are multiplied.',
        by: [{ c: 3, p: 3, on: 'block' }] },
      { ask: 'With the same block: as many rows come back as there are collectors, and still somebody is missing.',
        hit: function (S, R) { return S.on === 'block' && R.rows === R.collectors; },
        then: 'The two collectors of Blk 26 are missing, and others come back more than once. A row is a pair, not a person.',
        by: [{ c: 2, p: 2, on: 'block' }] },
      { ask: 'The same two tables, and the same number of rows: once with the same block, once with the same number.',
        hit: function (S, R, all) { return S.on !== 'none' && all.some(function (t) { return t.S.on !== 'none' && t.S.on !== S.on && t.S.c === S.c && t.S.p === S.p && t.R.rows === R.rows; }); },
        then: 'Both queries give as many rows, but not the same pairs. The number of rows does not show whether ON is right.',
        by: [{ c: 1, p: 1, on: 'block' }, { c: 1, p: 1, on: 'number' }] }
    ],
    more: 'Think of two lists at your school that could be joined, such as clubs and rooms. Who would be missing from the answer, and would anybody notice?',
    samples: function () {
      var out = [];
      [0, 1, 2, 3, 4].forEach(function (c) { [0, 1, 2, 3, 4].forEach(function (p) { ['block', 'number', 'none'].forEach(function (on) { out.push({ c: c, p: p, on: on }); }); }); });
      return out;
    }
  };
  if (node) module.exports = LAB; else root.SSBD_LAB = LAB;
})(typeof window === 'undefined' ? globalThis : window);
