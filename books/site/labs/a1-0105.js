/* The lab of A1.1.5 (Blk 1 #01-05): rain on one board. The crew of the flat adds two numbers, and a board is washed clean
   between two whistles. The cards, the pails and the numbers are not those of the pages, and no question of the book wipes one board in
   the middle of a card. */
(function (root) {
  'use strict';
  var node = typeof module !== 'undefined' && module.exports;
  var K = node ? require('../labkit.js') : root.SSBD_LABKIT.kit;

  var CARDS = ['LOAD 12', 'ADD 13', 'STORE 15', 'HALT'], FROM = 4, NUMBERS = { 12: 34, 13: 27 }, BOARDS = ['PC', 'MAR', 'MDR', 'IR', 'AC'];
  var LEFT = { PC: FROM, MAR: 7, MDR: 'HALT', IR: 'HALT', AC: 48 };   // what the boards show from the game before

  // the small steps of a card. needs: the boards that somebody has to look at. on: the board that gets something new.
  // is: what happens. should: the same, when it cannot happen
  function small(stage, needs, on, is, should, go) { return { stage: stage, needs: needs, on: on, is: is, should: should, go: go }; }
  var OUT = ['runners take the number on MAR and the word \u201cread\u201d to the pails', 'the runners should take the number on MAR to the pails'];
  var FETCH = [
    small('fetch', ['PC'], 'MAR', 'PC is copied to MAR', 'PC should be copied to MAR', function (m) { m.MAR = m.PC; }),
    small('fetch', ['MAR'], '', OUT[0], OUT[1], function (m) { m.pail = m.MAR; }),
    small('fetch', [], 'MDR', 'a runner brings a copy of the card in that pail to MDR', '', function (m) { m.MDR = CARDS[m.pail - FROM]; }),
    small('fetch', ['MDR'], 'IR', 'MDR is copied to IR', 'MDR should be copied to IR', function (m) { m.IR = m.MDR; }),
    small('fetch', ['PC'], 'PC', 'PC goes up by 1', 'PC should go up by 1', function (m) { m.PC += 1; }),
    small('decode', ['IR'], '', 'the caller reads the card on IR', 'the caller should read the card on IR', function () {})
  ];
  var NAMED = small('execute', ['IR'], 'MAR', 'the number on the card is copied from IR to MAR', 'the number on the card should be copied from IR to MAR', function (m) { m.MAR = Number(m.IR.split(' ')[1]); });
  var READ = [
    small('execute', ['MAR'], '', OUT[0], OUT[1], function (m) { m.pail = m.MAR; }),
    small('execute', [], 'MDR', 'a runner brings a copy of the number in that pail to MDR', '', function (m) { m.MDR = NUMBERS[m.pail]; })
  ];
  var WORK = {
    LOAD: [NAMED].concat(READ, [small('execute', ['MDR'], 'AC', 'MDR is copied to AC', 'MDR should be copied to AC', function (m) { m.AC = m.MDR; })]),
    ADD: [NAMED].concat(READ, [small('execute', ['AC', 'MDR'], 'AC', 'the calculator adds MDR to AC', 'the calculator should add MDR to AC', function (m) { m.AC += m.MDR; })]),
    STORE: [NAMED,
      small('execute', ['AC'], 'MDR', 'AC is copied to MDR', 'AC should be copied to MDR', function (m) { m.MDR = m.AC; }),
      small('execute', ['MAR', 'MDR'], '', 'runners take the numbers on MAR and MDR and the word \u201cwrite\u201d to the pails', 'the runners should take the numbers on MAR and MDR to the pails', function (m) { m.score = m.MDR; })],
    HALT: [small('execute', [], '', 'the crew stops', '', function () {})]
  };
  function stepsOf(card) { return FETCH.concat(WORK[card.split(' ')[0]]); }
  function boards(m) { var b = {}; BOARDS.forEach(function (x) { b[x] = m[x]; }); return b; }
  function which(S) { return ['LOAD', 'ADD', 'STORE'].indexOf(S.card); }

  // plays the game to its end. At the moment of the rain one board gets blank, and a crew that needs a blank board is stuck
  function run(S) {
    var m = K.copy(LEFT), at = which(S), R = { boards: null, where: 'nowhere', card: -1, at: 0, anew: 0, end: null, score: null }, c, w, steps, x;
    m.score = null;
    function blank(b) { return m[b] === ''; }
    for (c = 0; c < CARDS.length && R.where === 'nowhere'; c++) {
      steps = stepsOf(CARDS[c]);
      for (w = 1; w <= steps.length; w++) {
        x = steps[w - 1];
        if (x.needs.some(blank)) { R.where = x.stage; R.card = c; R.at = w; break; }
        x.go(m);
        if (c === at && w > S.w && x.on === S.b && !R.anew) R.anew = w;
        if (c === at && w === S.w) { R.boards = boards(m); m[S.b] = ''; }
      }
    }
    R.end = boards(m);
    R.score = m.score;
    return R;
  }

  // ---------- the picture ----------
  function court(ui, shown, wet, cap, lost) {   // the five boards. lost: what the wet one has shown
    return ui.el('div', 'court', [ui.el('p', 'cap', cap), ui.el('div', 'boards', BOARDS.map(function (b) {
      var blank = shown[b] === '';
      return ui.el('div', 'board' + (b === wet ? ' wet' : ''), [ui.el('b', '', b), ui.el('span', blank ? 'blank' : 'written', blank ? 'blank' : String(shown[b])), lost && b === wet ? ui.el('span', 'lost', 'was ' + lost) : null]);
    }))]);
  }
  function list(S, R, ui) {   // the whistles of the card, and what the rain does to them. R: null before the run
    var c = which(S), steps = stepsOf(CARDS[c]), here = R && R.card === c, body = ui.el('tbody');
    function line(w, x, cls, note) {
      var sign = cls === 'past' || cls === 'done' || cls === 'anew' ? ['w-ok', '\u2713', ' done '] : cls === 'stuck' ? ['w-not', '\u2717', ' stuck '] : null;
      ui.add(body, ui.el('tr', cls ? 'w-' + cls : '', [ui.el('td', 'w-no', [sign ? [ui.el('span', sign[0], sign[1]), ui.el('span', 'vh', sign[2])] : null, String(w)]), ui.el('td', 'w-stage', x.stage),
        ui.el('td', '', [x.is, note ? ui.el('span', 'w-note', note) : null])]));
    }
    function band(text, cls) { var td = ui.el('td', '', text); td.colSpan = 3; ui.add(body, ui.el('tr', cls, td)); }
    steps.forEach(function (x, i) {
      var w = i + 1, cls = w <= S.w ? 'past' : !R ? '' : here && w === R.at ? 'stuck' : here && w > R.at ? 'never' : w === R.anew ? 'anew' : 'done';
      line(w, x, cls, cls === 'stuck' ? S.b + ' is blank: the crew is stuck' : cls === 'anew' ? S.b + ' gets something new' : '');
      if (w === S.w) band('Rain washes ' + S.b + ' clean', 'w-rain');
    });
    if (R && R.card > c) { band('The next card', 'w-next'); line(R.at, FETCH[R.at - 1], 'stuck', S.b + ' is blank: the crew is stuck'); }
    var head = ui.el('thead', '', ui.el('tr', '', ['whistle', 'stage', 'what happens'].map(function (h) { var th = ui.el('th', '', h); th.scope = 'col'; return th; })));
    return ui.el('div', '', [ui.el('p', 'cap', ui.rich('The crew carries out `' + CARDS[c] + '`')), ui.el('table', 't', [head, body])]);
  }
  function pails(S, R, ui) {
    var c = which(S), rows = CARDS.map(function (card, i) {
      var says = i < c || (R && (R.card < 0 || i < R.card)) ? '\u2713 done' : R ? (i === R.card ? '\u2717 stuck' : 'not reached') : i === c ? 'at work' : '';
      return [String(FROM + i), '`' + card + '`', says];
    });
    Object.keys(NUMBERS).forEach(function (p) { rows.push([p, String(NUMBERS[p]), '']); });
    rows.push(['15', R && R.score !== null ? '**' + R.score + '**' : 'empty', R && R.score !== null ? 'the score' : '']);
    var t = ui.el('table', 't');
    ui.add(t, ui.el('thead', '', ui.el('tr', '', ['pail', 'in it', 'so far'].map(function (h) { var th = ui.el('th', '', h); th.scope = 'col'; return th; }))));
    ui.add(t, ui.el('tbody', '', rows.map(function (r) { return ui.el('tr', /not reached/.test(r[2]) ? 'w-never' : '', r.map(function (x) { return ui.el('td', '', ui.rich(x)); })); })));
    return ui.el('div', '', [ui.el('p', 'cap', 'The pails'), t]);
  }

  var LAB = {
    code: 'A1.1.5', name: 'Lab: rain on one board', title: 'Rain on one board',
    how: 'A crew plays the part of a computer. The pails are its memory: they hold numbers, and cards with instructions. The five boards are its registers. At each whistle one small thing happens. The crew is adding 34 and 27 when rain washes one board clean. Say in which stage the crew gets stuck, if it does.',
    start: { w: 3, b: 'MDR', card: 'ADD' },
    controls: [
      { c: 'w', is: 'dial', label: 'The rain comes after whistle', min: 1, max: 9, says: function (v) { return v + ', in the ' + (v < 6 ? 'fetch' : v < 7 ? 'decode' : 'execute') + ' stage'; } },
      { c: 'b', is: 'pick', label: 'It washes clean', options: BOARDS.map(function (b) { return [b, b]; }) },
      { c: 'card', is: 'pick', label: 'The card at work', options: [['LOAD', CARDS[0]], ['ADD', CARDS[1]], ['STORE', CARDS[2]]] }
    ],
    run: run,
    ask: function (S) { return { q: 'The rain has washed ' + S.b + ' clean. Where does the crew get stuck?', options: [['fetch', 'Fetch'], ['decode', 'Decode'], ['execute', 'Execute'], ['nowhere', 'Nowhere']] }; },
    of: function (R) { return R.where; },
    before: function (S, ui) {
      var now = run(S).boards, lost = now[S.b];
      now[S.b] = '';
      return [ui.el('div', 'lab-a1-0105', [court(ui, now, S.b, 'The five boards after whistle ' + S.w + ' and the rain', lost), list(S, null, ui), pails(S, null, ui)])];
    },
    after: function (S, R, ui) {
      return [ui.el('div', 'lab-a1-0105', [court(ui, R.end, R.end[S.b] === '' ? S.b : '', R.where === 'nowhere' ? 'The five boards when the crew has stopped at HALT' : 'The five boards when the crew is stuck'), list(S, R, ui), pails(S, R, ui)])];
    },
    say: function (S, R) {
      var c = which(S), card = '`' + CARDS[c] + '`', last = S.w === stepsOf(CARDS[c]).length, x = R.card < 0 ? null : stepsOf(CARDS[R.card])[R.at - 1];
      if (R.card > c) return (last ? card + ' is done. ' : 'Nobody needs PC for the rest of ' + card + ', so that card is carried out. ') + 'Then ' + x.should + ' for the next card, but PC is blank. The crew gets stuck in the **fetch** stage of the next card' + (R.score === null ? ', and no score gets into pail 15.' : '. The score is already in pail 15.');
      if (x) return 'At whistle ' + R.at + ' ' + x.should + ', but ' + S.b + ' is blank. The crew gets stuck in the **' + R.where + '** stage, and no score gets into pail 15.';
      return (R.anew ? S.b + ' gets something new at whistle ' + R.anew + ', and nobody looks at it before that. ' : S.b === 'AC' ? '`STORE` has already copied AC to MDR, so nobody needs AC now. ' : 'Nobody looks at ' + S.b + ' again for this card. ')
        + 'The crew gets stuck **nowhere**, and the score is right: ' + R.score + ' in pail 15.';
    },
    head: ['card', 'washed clean', 'after whistle', 'stuck'],
    row: function (S, R) { return ['`' + S.card + '`', S.b, S.w, R.where === 'nowhere' ? 'nowhere' : R.where + (R.card > which(S) ? ', next card' : ', whistle ' + R.at)]; },
    goals: [
      { ask: 'Keep the board and the card, and change only the whistle: once the crew gets stuck, and once it does not.',
        hit: function (S, R, all) { return all.some(function (t) { return t.S.b === S.b && t.S.card === S.card && (t.R.where === 'nowhere') !== (R.where === 'nowhere'); }); },
        then: 'It is the moment that counts. A board matters only while it holds something that still has to be used.',
        by: [{ w: 9, b: 'MDR', card: 'ADD' }, { w: 5, b: 'MDR', card: 'ADD' }] },
      { ask: 'The crew still finishes the card at work, and gets stuck at the next one.',
        hit: function (S, R) { return R.card > which(S); },
        then: 'PC says where the next card is. Nobody needs it to decode a card, or to carry it out.',
        by: [{ w: 7, b: 'PC', card: 'ADD' }] },
      { ask: 'Rain on AC, and the crew gets stuck nowhere.',
        hit: function (S, R) { return S.b === 'AC' && R.where === 'nowhere'; },
        then: 'The number on AC is not needed all the time. `LOAD` writes over it, and `STORE` needs it only until it has been copied to MDR.',
        by: [{ w: 4, b: 'AC', card: 'LOAD' }] },
      { ask: 'The caller has read the card already, and the crew still gets stuck because IR is blank.',
        hit: function (S, R) { return S.b === 'IR' && S.w >= 6 && R.where !== 'nowhere'; },
        then: 'The caller knows what to do, but not with which pail: that number is copied from IR to MAR only in the execute stage.',
        by: [{ w: 6, b: 'IR', card: 'STORE' }] }
    ],
    more: 'In the middle of a match a new referee takes over. What do they have to be told, and what can they see without being told?',
    samples: function () {
      var out = [];
      ['LOAD', 'ADD', 'STORE'].forEach(function (card) { BOARDS.forEach(function (b) { for (var w = 1; w <= 9; w++) out.push({ w: w, b: b, card: card }); }); });
      return out;
    }
  };
  if (node) module.exports = LAB; else root.SSBD_LAB = LAB;
})(typeof window === 'undefined' ? globalThis : window);
