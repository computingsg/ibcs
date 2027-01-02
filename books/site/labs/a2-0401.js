/* The lab of A2.4.1 (Blk 2 #04-01): five slips on a board. The guard of the flat reads them from the top. The slips, the
   postboxes and the six evenings are others than on the pages, so no setting of this lab is a question of the book. */
(function (root) {
  'use strict';
  var node = typeof module !== 'undefined' && module.exports;
  var K = node ? require('../labkit.js') : root.SSBD_LABKIT.kit;

  // the slips: from which postbox, for which box ('' fits every one), and what the guard does with the note
  var SLIPS = [
    { slip: 'V', from: '', box: 'clues', goes: 'in' },
    { slip: 'W', from: '45', box: '', goes: 'in' },
    { slip: 'X', from: '30', box: '', goes: 'back' },
    { slip: 'Y', from: '', box: 'gifts', goes: 'back' },
    { slip: 'Z', from: '', box: '', goes: 'back' }
  ], LAST = 4;
  // six evenings with six notes each: the postbox, and the box that the note is for
  var EVENINGS = [
    [['61', 'clues'], ['45', 'gifts'], ['30', 'clues'], ['12', 'gifts'], ['45', 'notes'], ['30', 'notes']],
    [['45', 'clues'], ['30', 'gifts'], ['88', 'notes'], ['45', 'gifts'], ['61', 'clues'], ['30', 'clues']],
    [['30', 'clues'], ['12', 'notes'], ['30', 'notes'], ['61', 'gifts'], ['45', 'notes'], ['30', 'gifts']],
    [['88', 'clues'], ['30', 'clues'], ['12', 'clues'], ['45', 'gifts'], ['61', 'clues'], ['88', 'gifts']],
    [['12', 'notes'], ['61', 'gifts'], ['30', 'notes'], ['88', 'gifts'], ['45', 'clues'], ['12', 'gifts']],
    [['45', 'gifts'], ['30', 'gifts'], ['45', 'notes'], ['30', 'clues'], ['45', 'clues'], ['30', 'notes']]
  ];
  function fits(slip, note) { return (!slip.from || slip.from === note[0]) && (!slip.box || slip.box === note[1]); }
  function inWords(s) { return '**' + s.slip + '** from ' + (s.from ? 'Postbox ' + s.from : 'anybody') + ', for ' + (s.box ? 'the ' + s.box : 'any box') + ': **' + s.goes + '**'; }
  function note(n) { return 'Postbox ' + n[0] + ', ' + n[1]; }

  // For each note and each slip, from the top of the board: 'no' (read, and it does not fit), 'in' or 'back' (it decides),
  // '(in)' or '(back)' (it would fit too, and is not read), or nothing at all
  function run(S) {
    var out = { marks: [], by: [], goes: [], come: 0 };
    EVENINGS[S.evening - 1].forEach(function (note) {
      var by = null;
      out.marks.push(S.order.map(function (at) {
        var slip = SLIPS[at], fit = fits(slip, note);
        if (by) return fit ? '(' + slip.goes + ')' : '';
        if (fit) by = slip;
        return fit ? slip.goes : 'no';
      }));
      out.by.push(by.slip);
      out.goes.push(by.goes);
      if (by.goes === 'in') out.come++;
    });
    return out;
  }
  function board(S) { return S.order.map(function (at) { return SLIPS[at].slip; }); }
  function decided(S, R) { return board(S).map(function (x) { return R.by.filter(function (y) { return y === x; }).length; }); }   // how many notes each slip decides about
  function telling(S, R) { // the note that shows best what the order does: it fits slips that say different things, and not only Z. One that gets in goes before one that does not
    var list = EVENINGS[S.evening - 1].map(function (n, i) {
      var fit = SLIPS.filter(function (s) { return fits(s, n); }), yes = fit.some(function (s) { return s.goes === 'in'; }), no = fit.some(function (s) { return s.goes === 'back' && s.slip !== 'Z'; });
      return { i: i, worth: (yes && no ? 4 : 0) + (yes ? 2 : 0) + (R.goes[i] === 'in' ? 1 : 0) };
    });
    return list.reduce(function (a, b) { return b.worth > a.worth ? b : a; }).i;
  }
  function idle(S, R) { // the slips that fit a note of this evening and decide about none
    return S.order.filter(function (at) { return R.by.indexOf(SLIPS[at].slip) < 0 && EVENINGS[S.evening - 1].some(function (note) { return fits(SLIPS[at], note); }); });
  }
  function neighbours(a, b) { // do two boards differ only in one swap of neighbours?
    var d = [];
    a.forEach(function (x, i) { if (x !== b[i]) d.push(i); });
    return d.length === 2 && d[1] === d[0] + 1 && a[d[0]] === b[d[1]] && a[d[1]] === b[d[0]];
  }
  function swapped(S, R, all, changed) { // was there a run on this evening, one swap of neighbours away, in which so many notes went another way?
    return all.some(function (t) { return t.S.evening === S.evening && neighbours(t.S.order, S.order) && t.R.goes.filter(function (g, i) { return g !== R.goes[i]; }).length === changed; });
  }
  function above(S, a, b) { var on = board(S); return on.indexOf(a) < on.indexOf(b); }

  function sheet(S, ui, kit, words, cells, last) { // a row for each note, and a column for each slip
    var grid = kit.grid({
      head: ['note'].concat(board(S)), says: 'The notes of this evening and the slips on the board',
      rows: EVENINGS[S.evening - 1].map(function (n, i) { return { name: note(n), cells: cells(i) }; }).concat(last || [])
    });
    [].forEach.call(grid.querySelectorAll('td'), function (td) { td.style.minWidth = 'clamp(2rem, 10vw, 2.5rem)'; td.style.fontSize = '0.8rem'; });   // room for the word "back", and all five columns on a narrow phone
    return ui.el('div', '', [ui.el('p', 'cap', words), grid]);
  }

  var LAB = {
    code: 'A2.4.1', name: 'Lab: five slips on a board', title: 'Five slips on a board',
    how: 'Notes come in for your club. Each says from which postbox it comes, and for which of your boxes it is: notes, gifts or clues. The guard reads the board from the top, and the first slip that fits decides. Put the slips in another order, and say how many of the six notes get in. A firewall reads its rules in the same way.',
    start: { order: [0, 1, 2, 3, 4], evening: 1 },
    controls: [
      { c: 'order', is: 'order', label: 'The board, from the top', items: function () { return SLIPS.map(inWords); } },
      { c: 'evening', is: 'next', label: 'Another evening', of: 6, says: function (v) { return 'evening ' + v + ' of 6'; } }
    ],
    run: run,
    ask: function () { return { q: 'How many of the six notes get in?', unit: 'notes' }; },
    of: function (R) { return R.come; },
    before: function (S, ui, kit) {
      return [sheet(S, ui, kit, 'The six notes of this evening, and a column for each slip, from the top of the board', function () { return [null, null, null, null, null]; })];
    },
    after: function (S, R, ui, kit) {
      return [sheet(S, ui, kit, 'The guard reads each row from the left. Crossed out: this slip fits too, but the guard does not get that far', function (i) {
        return R.marks[i].map(function (m) { return !m ? null : m === 'no' ? { t: 'no', k: 0 } : m.charAt(0) === '(' ? { t: m.slice(1, -1), k: 'x' } : { t: m, k: m === 'in' ? 4 : 'w' }; });
      }, [{ name: '**decides about**', cells: decided(S, R).map(function (n) { return { t: String(n), k: 0 }; }) }])];
    },
    say: function (S, R) {
      var i = telling(S, R), n = EVENINGS[S.evening - 1][i], fit = S.order.filter(function (at) { return fits(SLIPS[at], n); }).map(function (at) { return SLIPS[at].slip; });
      return (R.come ? '**' + R.come + '** of the six notes ' + (R.come === 1 ? 'gets' : 'get') + ' in. ' : '**None** of the six notes gets in. ')
        + (fit.length === 2 ? 'Two' : 'Three') + ' slips fit the note from Postbox ' + n[0] + ' for the ' + n[1] + ': ' + K.words(fit) + '. ' + R.by[i] + ' is read first, so the note ' + (R.goes[i] === 'in' ? 'comes in.' : 'goes back.');
    },
    head: ['evening', 'the board, from the top', 'notes that get in'],
    row: function (S, R) { return [S.evening, board(S).join(' '), R.come]; },
    goals: [
      { ask: 'Two neighbouring slips change places, and all six notes go the same way as before.',
        hit: function (S, R, all) { return swapped(S, R, all, 0); },
        then: 'None of these six notes tells the two boards apart. That is no proof for the next evening.',
        by: [{ order: [0, 1, 2, 3, 4], evening: 1 }, { order: [1, 0, 2, 3, 4], evening: 1 }] },
      { ask: 'Two neighbouring slips change places, and exactly one note goes another way.',
        hit: function (S, R, all) { return swapped(S, R, all, 1); },
        then: 'For that one note, another slip is now the first that fits.',
        by: [{ order: [1, 0, 2, 3, 4], evening: 1 }, { order: [1, 2, 0, 3, 4], evening: 1 }] },
      { ask: 'A board that sends all six notes back.',
        hit: function (S, R) { return R.come === 0; },
        then: 'Slip Z fits every note. Whatever hangs under it is never read.',
        by: [{ order: [4, 0, 1, 2, 3], evening: 1 }] },
      { ask: 'Z hangs at the bottom. Another slip fits a note of this evening, and still decides about none.',
        hit: function (S, R) { return S.order[4] === LAST && idle(S, R).some(function (at) { return at !== LAST; }); },
        then: 'For every note that it fits, another slip was read first. It hangs on the board and does nothing.',
        by: [{ order: [2, 0, 1, 3, 4], evening: 3 }] },
      { ask: 'A board that is right on every evening: all gifts go back, and so does everything from Postbox 30. Clues come in from all the others, and notes only from Postbox 45.',
        hit: function (S) { return above(S, 'X', 'V') && above(S, 'Y', 'W') && S.order[4] === LAST; },
        then: 'Six of the 120 orders do this. In all six, Z hangs at the bottom.',
        by: [{ order: [3, 2, 0, 1, 4], evening: 2 }] }
    ],
    more: 'Two rules for your home: no phone at dinner, and always answer when a grandparent calls. Tonight both fit. Which one is higher on your board, and would your friend say the same?',
    samples: function () { // every order of the five slips on every evening
      var orders = [[]], out = [];
      for (var n = 0; n < 5; n++) orders = [].concat.apply([], orders.map(function (o) { return [0, 1, 2, 3, 4].filter(function (x) { return o.indexOf(x) < 0; }).map(function (x) { return o.concat([x]); }); }));
      for (var e = 1; e <= 6; e++) orders.forEach(function (o) { out.push({ order: o.slice(), evening: e }); });
      return out;
    }
  };
  if (node) module.exports = LAB; else root.SSBD_LAB = LAB;
})(typeof window === 'undefined' ? globalThis : window);
