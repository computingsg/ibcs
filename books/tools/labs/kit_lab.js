/* A lab that no learner sees: it has every kind of control, odd values and long words, so that tools/test-labs.js can try
   the kit itself (site/labkit.js). "node books/tools/test-site.js labs kit" puts it in the place of the lab
   of B4.1.6, whose page loads site/adt.js: one of the pictures is drawn with it. */
(function (root) {
  'use strict';
  var node = typeof module !== 'undefined' && module.exports;
  var K = node ? require('../../site/labkit.js') : root.SSBD_LABKIT.kit;
  function sum(S) { return S.cells.reduce(function (a, b) { return a + b; }, 0); }
  var LAB = {
    code: 'B4.1.6', name: 'Lab: the kit itself', title: 'The kit itself', minus: true,
    how: 'Every kind of control is here once.',
    start: { way: 'ask', tenth: 0, many: 3, cells: [1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], row: [0, 1, 2, 3], card: 1 },
    controls: [
      { c: 'way', is: 'pick', label: 'Way', options: [['ask', 'With a number'], ['pick', '`Kopi` or `kopi`, a choice with many words'], ['live', 'Without a question']] },
      { c: 'tenth', is: 'dial', label: 'Tenths', min: -1, max: 1, step: 0.1 },
      { c: 'many', is: 'dial', label: 'How many of them', min: 1, max: 12, says: function (v) { return v === 7 ? 'seven, and this takes many more words' : K.many(v, 'thing', 'things'); } },
      { c: 'cells', is: 'taps', label: 'Squares', n: 16, wide: 8, mark: function (on) { return on ? '\u25CF' : ''; }, tell: function (i) { return 'row ' + (Math.floor(i / 8) + 1) + ', square ' + (i % 8 + 1); } },
      { c: 'row', is: 'order', label: 'The order', items: function () { return ['the first', 'the second with `code`', 'the third', 'the fourth']; }, when: function (S) { return S.many > 1; } },
      { c: 'card', is: 'next', label: 'Another card', of: 6, says: function (v) { return 'card ' + v + ' of 6'; } }
    ],
    run: function (S) { return { out: Math.round(1000 * S.tenth * S.many) + sum(S), on: sum(S), row: S.many > 1 ? S.row.slice() : [], way: S.way, card: S.card }; },
    ask: function (S) { return S.way === 'live' ? null : S.way === 'ask' ? { q: 'What comes out?', unit: 'points' } : { q: 'More squares on than off?', options: [['yes', 'yes, more on'], ['no', 'no, as many or fewer']] }; },
    of: function (R, S) { return S.way === 'pick' ? (R.on > 8 ? 'yes' : 'no') : R.out; },
    before: function (S, ui, kit) { return LAB.picture(S, null, ui, kit); },
    after: function (S, R, ui, kit) { return LAB.picture(S, R, ui, kit); },
    picture: function (S, R, ui, kit) {
      var head = ['time'], cells = [], i;
      for (i = 1; i <= 24; i++) { head.push(String(i)); cells.push(i % 7 === 0 ? null : i % 5 === 0 ? { t: '\u00B7', k: 'w' } : i % 6 === 0 ? { t: 'F', k: 'x' } : i % 4 === 0 ? { t: '', k: 'on' } : { t: String(i % 4), k: i % 4 }); }
      return [
        kit.grid({ cap: 'A wide row of cells', head: head, rows: [{ name: 'a row with a name', cells: cells }], mark: 4, says: 'A wide row of cells' }),
        kit.bars([{ name: 'a bar with a long name', v: R ? Math.abs(R.out) : 0, says: R ? K.num(R.out) + ' points in all of them' : 'not yet' }, { name: 'half', v: 500, says: '500', k: 2 }], 1000, 'Two bars'),
        ui.el('p', '', [3, 5].map(function (v) { return kit.button('btn ghost small', 'make it ' + v, function () { kit.set('many', v); }, 'make-' + v); })),
        ui.block({ t: 'adt', items: [{ p: 'slots', keys: [[20], [], [S.many]] }] })
      ];
    },
    say: function (S, R) { return 'Out come **' + K.num(R.out) + '** with ' + K.many(S.many, 'thing', 'things') + (S.many > 6 ? ', and here the sentence goes on for quite a while, so that it takes two lines on a phone and sometimes three' : '') + '.'; },
    head: ['tenths', 'things', 'squares on', 'out'],
    row: function (S, R) { return [K.num(S.tenth), S.many, R.on, K.num(R.out)]; },
    goals: [
      { ask: 'Make more than 1,000.', hit: function (S, R) { return R.out > 1000; }, then: 'That is more than 1,000.', by: [{ way: 'ask', tenth: 1, many: 3, cells: [1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], row: [0, 1, 2, 3], card: 1 }] },
      { ask: 'Two tries with another order.', hit: function (S, R, all) { return all.some(function (t) { return !K.sameList(t.S.row, S.row); }); }, then: 'The order has changed.', by: [{ way: 'ask', tenth: 0, many: 3, cells: [1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], row: [0, 1, 2, 3], card: 1 }, { way: 'ask', tenth: 0, many: 3, cells: [1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], row: [1, 0, 2, 3], card: 1 }] },
      { ask: 'Make it less than nothing.', hit: function (S, R) { return R.out < 0; }, then: 'That is less than nothing.', by: [{ way: 'ask', tenth: -1, many: 3, cells: [1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], row: [0, 1, 2, 3], card: 1 }] }
    ],
    samples: function () { return []; }
  };
  if (node) module.exports = LAB; else root.SSBD_LAB = LAB;
})(typeof window === 'undefined' ? globalThis : window);
