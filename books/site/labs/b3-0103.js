/* The lab of B3.1.3 (Blk 6 #01-03): one copy or three. The row of massage chairs, with a third chair and a coin that buys
   6 minutes, and later 4. The learner decides for two attributes of Chair whether the class keeps them or each chair does.
   The pages start with 5 minutes and two chairs, and they print the class with one design only, so no setting of this lab is a
   question of the book. tools/labs/b3_0103.py runs the very lines of Python that the page shows. */
(function (root) {
  'use strict';
  var node = typeof module !== 'undefined' && module.exports;
  var K = node ? require('../labkit.js') : root.SSBD_LABKIT.kit;
  var OLD = 6, NEW = 4, CHAIRS = [0, 1, 2], NS = 'http://www.w3.org/2000/svg';

  // ---------- the class as the learner has chosen it, in both languages ----------
  function python(S) {
    var m = S.minutes === 'row', l = S.left === 'row', out = ['class Chair:'];
    if (m) out.push('    minutes = ' + OLD);
    if (l) out.push('    left = 0');
    if (m || l) out.push('');
    if (!m || !l) out.push('    def __init__(self):');
    if (!m) out.push('        self.minutes = ' + OLD);
    if (!l) out.push('        self.left = 0');
    if (!m || !l) out.push('');
    var left = (l ? 'Chair' : 'self') + '.left';
    return out.concat(['    def insert_coin(self):', '        ' + left + ' = ' + left + ' + ' + (m ? 'Chair' : 'self') + '.minutes']);
  }
  function java(S) {
    return ['class Chair {', (S.minutes === 'row' ? '    static' : '   ') + ' int minutes = ' + OLD + ';', (S.left === 'row' ? '    static' : '   ') + ' int left = 0;', '',
      '    void insertCoin() {', '        left = left + minutes;', '    }', '}'];
  }
  function newPrice(S) { return (S.minutes === 'row' ? 'Chair' : 'chair1') + '.minutes = ' + NEW; }

  // ---------- what happens: each copy is a number in a list of one or of three ----------
  function run(S) {
    function copies(c, v) { return S[c] === 'row' ? [v] : [v, v, v]; }
    function at(c, i) { return S[c] === 'row' ? 0 : i; }
    var minutes = copies('minutes', OLD), left = copies('left', 0), rows = [];
    function coin(i) { left[at('left', i)] += minutes[at('minutes', i)]; }
    function displays() { rows.push(CHAIRS.map(function (i) { return left[at('left', i)]; })); }
    displays();
    CHAIRS.forEach(coin);
    displays();
    minutes[0] = NEW;                                              // the only copy there is, or the one of chair 1
    displays();
    CHAIRS.forEach(function (i) { if (S.coin[i]) coin(i); });
    if (S.coin.indexOf(1) >= 0) displays();
    var once = {}, each = CHAIRS.map(function () { return {}; });
    [['minutes', minutes], ['left', left]].forEach(function (x) { if (S[x[0]] === 'row') once[x[0]] = x[1][0]; else each.forEach(function (o, i) { o[x[0]] = x[1][i]; }); });
    return { rows: rows, show: rows[rows.length - 1], once: once, each: each, python: python(S), java: java(S) };
  }

  // ---------- the program, and the row with its numbers in their places ----------
  function who(S) { return CHAIRS.filter(function (i) { return S.coin[i]; }).map(function (i) { return i + 1; }); }
  function steps(S) {
    var w = who(S), out = ['three new chairs', 'each chair takes a coin', '`' + newPrice(S) + '`'];
    if (w.length) out.push(w.length === 3 ? 'each chair takes a second coin' : w.length === 2 ? 'chairs ' + w.join(' and ') + ' take a second coin' : 'chair ' + w[0] + ' takes a second coin');
    return out;
  }
  function trace(S, rows, ui) {
    return ui.block({ t: 'table', cap: 'The minutes on each display', head: ['the program', 'chair 1', 'chair 2', 'chair 3'], rows: steps(S).map(function (words, n) {
      return [words].concat(CHAIRS.map(function (i) { return !rows[n] ? '?' : n && rows[n][i] !== rows[n - 1][i] ? '**' + rows[n][i] + '**' : String(rows[n][i]); }));
    }) });
  }
  function chair(n, shows) { // the chair of the booklet, seen from the front, with its display and its coin slot
    function shape(tag, at, text) { var e = document.createElementNS(NS, tag); Object.keys(at).forEach(function (k) { e.setAttribute(k, at[k]); }); if (text !== undefined) e.textContent = text; return e; }
    var g = shape('svg', { viewBox: '0 0 140 174', role: 'img', 'aria-label': 'Chair ' + n + '. Its display shows ' + shows + '.' });
    [['path', { 'class': 'soft', d: 'M27 112V34a32 32 0 0 1 32-32h16a32 32 0 0 1 32 32v78z' }], ['rect', { x: 46, y: 14, width: 34, height: 18, rx: 9 }], ['path', { d: 'M67 42v64' }],
      ['rect', { x: 27, y: 106, width: 80, height: 36, rx: 5 }], ['rect', { 'class': 'soft', x: 35, y: 142, width: 64, height: 30, rx: 8 }],
      ['rect', { x: 2, y: 70, width: 27, height: 76, rx: 10 }], ['rect', { x: 105, y: 70, width: 27, height: 76, rx: 10 }], ['rect', { 'class': 'full', x: 115, y: 96, width: 7, height: 24, rx: 3 }],
      ['rect', { 'class': 'pane', x: 82, y: 30, width: 56, height: 38, rx: 5 }]].forEach(function (x) { g.appendChild(shape(x[0], x[1])); });
    g.appendChild(shape('text', { x: 110, y: 59, 'text-anchor': 'middle' }, String(shows)));
    return g;
  }
  function places(once, each, show, ui, cap) {
    var el = ui.el;
    function box(cls, name, has) {
      var names = Object.keys(has);
      return el('div', cls, [el('p', 'name', name)].concat(names.length ? names.map(function (k) { return el('p', 'copy' + (has[k] === NEW && k === 'minutes' ? ' new' : ''), k + ' = ' + has[k]); }) : [el('p', 'copy none', 'nothing')]));
    }
    return el('div', 'lab-b3-0103', [el('p', 'cap', cap), el('div', 'where', [box('box once', 'Chair', once)]
      .concat(CHAIRS.map(function (i) { return el('div', 'one', [chair(i + 1, show[i]), box('box', 'chair' + (i + 1), each[i])]); })))]);
  }
  function listing(S, ui) {
    function marks(lines) { var out = []; lines.forEach(function (x, i) { if (/minutes = 6|left = 0/.test(x)) out.push(i + 1); }); return out; }
    var py = python(S), jv = java(S);
    return ui.block({ t: 'code', lang: 'python', cap: 'The class, as you have chosen it', lines: py, mark: marks(py), java: { lines: jv, mark: marks(jv) } });
  }

  var KINDS = [['row', 'static: one for the row'], ['each', 'instance: one in each chair']];
  var LAB = {
    code: 'B3.1.3', name: 'Lab: one copy or three', title: 'One copy or three',
    how: 'Three massage chairs stand in a row, and a coin buys 6 minutes. Each chair takes a coin. Then the price goes up, and a coin buys only 4 minutes. After that, some chairs take a second coin. No time runs down here. The class `Chair` has two attributes, `minutes` and `left`. You choose where each of them is kept.',
    start: { minutes: 'row', left: 'each', coin: [0, 1, 0] },
    controls: [
      { c: 'minutes', is: 'pick', label: 'minutes, what a coin buys', options: KINDS },
      { c: 'left', is: 'pick', label: 'left, the time on the display', options: KINDS },
      { c: 'coin', is: 'taps', label: 'Who takes a second coin', n: 3, mark: function (on, i) { return String(i + 1); }, tell: function (i) { return 'chair ' + (i + 1); } }
    ],
    run: run,
    ask: function () { return { q: 'What does the display of chair 2 show at the end?', unit: 'minutes' }; },
    of: function (R) { return R.show[1]; },
    before: function (S, ui) {
      var R = run(S), zero = function (o) { var out = {}; Object.keys(o).forEach(function (k) { out[k] = k === 'left' ? 0 : OLD; }); return out; };
      return [trace(S, [R.rows[0]], ui), places(zero(R.once), R.each.map(zero), R.rows[0], ui, 'What the program keeps at the start'), listing(S, ui)];
    },
    after: function (S, R, ui) { return [trace(S, R.rows, ui), places(R.once, R.each, R.show, ui, 'What the program keeps at the end'), listing(S, ui)]; },
    say: function (S, R) {
      var coins = who(S), row = S.minutes === 'row';
      if (S.left === 'row') {
        var adds = [OLD, OLD, OLD].concat(coins.map(function (n) { return row || n === 1 ? NEW : OLD; }));
        return 'There is one `left` for the row, and every coin adds to it: ' + adds.join(' + ') + ' = **' + R.show[1] + '**.' + (!coins.length ? '' : row ? ' The new price counts for every chair.' : ' The new price is in chair 1 only.');
      }
      if (!S.coin[1]) return 'Chair 2 took one coin, for 6 minutes, so it shows **6**.' + (coins.length ? ' A coin in another chair does not change its `left`.' : ' Nobody took a second coin.');
      return row ? 'Chair 2 took a coin for 6 minutes and a coin for 4: 6 + 4 = **10**. There is one `minutes` for the row, and the new price is in it.'
        : 'Chair 2 took two coins for 6 minutes each: 6 + 6 = **12**. The new price went into chair 1 only, and chair 2 still has a 6 of its own.';
    },
    head: ['`minutes`', '`left`', 'second coin', 'chair 1', 'chair 2', 'chair 3'],
    row: function (S, R) {
      var w = who(S);
      return [S.minutes === 'row' ? 'static' : 'instance', S.left === 'row' ? 'static' : 'instance', w.length === 3 ? 'all three' : w.length ? 'chair' + (w.length > 1 ? 's ' : ' ') + w.join(', ') : 'none'].concat(R.show);
    },
    goals: [
      { ask: 'Only one chair takes a second coin, and all three displays go up.',
        hit: function (S) { return S.left === 'row' && who(S).length === 1; },
        then: 'The coin adds to the only `left` that there is, and every display reads it.',
        by: [{ minutes: 'row', left: 'row', coin: [0, 1, 0] }] },
      { ask: 'Chair 2 takes a second coin after the new price, and still gets 6 minutes for it.',
        hit: function (S) { return S.minutes === 'each' && S.coin[1] === 1; },
        then: 'Each chair has its own `minutes`, and `chair1.minutes = 4` changed only the copy in chair 1.',
        by: [{ minutes: 'each', left: 'each', coin: [0, 1, 0] }] },
      { ask: 'All three chairs take a second coin at the new price, and each display counts only its own two coins.',
        hit: function (S) { return S.minutes === 'row' && S.left === 'each' && who(S).length === 3; },
        then: 'What is the same for the whole row is kept once, by the class. What differs from chair to chair is kept in each object.',
        by: [{ minutes: 'row', left: 'each', coin: [1, 1, 1] }] },
      { ask: 'Two different designs, the same coins, and the same three displays at the end.',
        hit: function (S, R, all) { return all.some(function (t) { return (t.S.minutes !== S.minutes || t.S.left !== S.left) && K.sameList(t.S.coin, S.coin) && K.sameList(t.R.show, R.show); }); },
        then: 'No chair has used an old copy of `minutes` after the new price. The displays differ as soon as chair 2 or chair 3 takes a second coin.',
        by: [{ minutes: 'row', left: 'each', coin: [1, 0, 0] }, { minutes: 'each', left: 'each', coin: [1, 0, 0] }] }
    ],
    more: 'In a library, should the number of days for a loan be kept once for all books, or once in each book? Who would want which?',
    samples: function () {
      var out = [];
      KINDS.forEach(function (m) { KINDS.forEach(function (l) { for (var n = 0; n < 8; n++) out.push({ minutes: m[0], left: l[0], coin: [n >> 2 & 1, n >> 1 & 1, n & 1] }); }); });
      return out;
    }
  };
  if (node) module.exports = LAB; else root.SSBD_LAB = LAB;
})(typeof window === 'undefined' ? globalThis : window);
