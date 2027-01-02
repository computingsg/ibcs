/* The lab of A2.1.4 (Blk 2 #01-04): lost on the way. A note on six cards goes from the table to letterbox 17-45 by one of the
   two rules of the flat, and the learner taps what gets lost the first time. The notes of the pages are on 1, 2, 3, 4, 5, 10
   and 50 cards, so no setting of this lab is a question of the book. */
(function (root) {
  'use strict';
  var node = typeof module !== 'undefined' && module.exports;
  var K = node ? require('../labkit.js') : root.SSBD_LABKIT.kit, many = K.many, words = K.words;
  var N = 6, WAIT = 3;   // six cards, and three minutes without a tick before a card goes again
  var TABLE = 'your table', BOX = '17-45';

  // By rule A a card goes out for the first time when everything before it is over: 2 minutes for each card before it, and 3
  // more for each loss. By rule B card 4 goes out at minute 3, whatever happens.
  function run(S) {
    var steps = [], came = [], there = null, at = 0, k, tries;
    for (var i = 0; i < N; i++) {
      if (S.rule === 'B') {
        steps.push([i, 'card', i + 1, S.cards[i] ? 0 : 1]);
        if (!S.cards[i]) came.push(i + 1);
        continue;
      }
      tries = 1 + S.cards[i] + S.ticks[i];
      for (k = 0; k < tries; k++) {
        var lands = k >= S.cards[i];
        steps.push([at + k * WAIT, 'card', i + 1, lands ? 1 : 0]);
        if (lands) { came.push(i + 1); steps.push([at + k * WAIT + 1, 'tick', i + 1, k === tries - 1 ? 1 : 0]); }
      }
      if (i === N - 1) there = at + S.cards[i] * WAIT + 1;
      at += (tries - 1) * WAIT + 2;
    }
    if (S.rule === 'B' && !S.cards[N - 1]) there = N;
    return { steps: steps, there: there, came: came, has: came.filter(function (x, i) { return came.indexOf(x) === i; }).length,
      cards: steps.filter(function (s) { return s[1] === 'card'; }).length, ticks: steps.filter(function (s) { return s[1] === 'tick'; }).length };
  }
  function which(list) { return list.map(function (x, i) { return x ? String(i + 1) : ''; }).filter(Boolean); }
  function sum(list) { return list.reduce(function (a, b) { return a + b; }, 0); }
  function losses(S) { return sum(S.cards) + (S.rule === 'A' ? sum(S.ticks) : 0); }
  function inTime(S) { return sum(S.cards) + sum(S.ticks.slice(0, N - 1)); }   // the losses that card 6 has to wait for

  // the picture of the flat: time runs down the page. upto: only what starts before that minute
  function ladder(S, R, upto, rows) {
    var steps = [];
    R.steps.forEach(function (s) {
      if (s[0] >= upto) return;
      var card = s[1] === 'card', step = { from: card ? 0 : 1, to: card ? 1 : 0, kind: s[1], at: s[0], takes: 1, say: s[1] + ' ' + s[2] };
      if (!s[3]) { step.lost = true; if (S.rule === 'A') steps.push({ wait: 0, at: card ? s[0] : s[0] - 1, to: (card ? s[0] : s[0] - 1) + WAIT, say: 'no tick' }); }
      steps.push(step);
    });
    var clock = [];
    for (var m = 0; m <= rows; m++) clock.push([m, m + ' min']);
    return { t: 'network', items: [{ p: 'ladder', who: [{ name: TABLE, kind: 'table' }, { name: BOX, kind: 'block' }], row: 5.4, gap: 34, steps: steps, rows: rows + 0.3, clock: clock }] };
  }
  var RULES = {
    A: '**Rule A, with ticks.** The next card goes when the tick is back. No tick 3 minutes after a card went out? The same card goes again. This is how TCP works, but TCP can have several cards on the way at the same time.',
    B: '**Rule B, without ticks.** A card goes out every minute, and nobody asks. This is how UDP works.'
  };

  var LAB = {
    code: 'A2.1.4', name: 'Lab: lost on the way', title: 'Lost on the way',
    how: 'A note on six cards goes from your table to letterbox 17-45. A helper needs a minute for the way, with a card or with a tick: the slip that says “I have it”. Tap what gets lost the first time, and say what follows.',
    start: { rule: 'A', cards: [0, 0, 0, 0, 0, 0], ticks: [0, 0, 0, 0, 0, 0] },
    controls: [
      { c: 'rule', is: 'pick', label: 'Rule', options: [['A', 'A: with ticks'], ['B', 'B: without ticks']] },
      { c: 'cards', is: 'taps', label: 'Cards that get lost the first time', n: N, mark: function (on, i) { return (i + 1) + (on ? '\u2717' : ''); }, tell: function (i) { return 'card ' + (i + 1) + ' gets lost'; } },
      { c: 'ticks', is: 'taps', label: 'Ticks that get lost the first time', n: N, mark: function (on, i) { return (i + 1) + (on ? '\u2717' : ''); }, tell: function (i) { return 'the tick for card ' + (i + 1) + ' gets lost'; }, when: function (S) { return S.rule === 'A'; } }
    ],
    run: run,
    ask: function (S) { return S.rule === 'A' ? { q: 'At which minute is card 6 there?' } : { q: 'How many of the six cards does 17-45 have in the end?' }; },
    of: function (R, S) { return S.rule === 'A' ? R.there : R.has; },
    before: function (S, ui) {
      return [ui.el('p', '', ui.rich(RULES[S.rule])), ui.block(ladder(S, run(S), 2, 3))];
    },
    after: function (S, R, ui) {
      var end = R.steps[R.steps.length - 1][0] + 1;
      return [ui.el('p', '', ui.rich(RULES[S.rule])), ui.block(ladder(S, R, end, end))];
    },
    say: function (S, R) {
      var L = S.rule === 'A' ? inTime(S) : sum(S.cards);
      if (S.rule === 'B') {
        if (!L) return 'A card goes out every minute, so all **6** are there at minute 6. Nobody tells your table that they came.';
        if (L === N) return 'All six cards got lost, and by rule B nothing goes again. 17-45 has **0** cards, and nobody tells your table.';
        return many(L, 'card', 'cards') + ' got lost, and by rule B nothing goes again. So 17-45 has ' + N + ' \u2212 ' + L + ' = **' + R.has + '** of the cards, and none of them was late.';
      }
      if (!L && !S.ticks[N - 1]) return 'Each card waits for the tick of the card before it, so a card goes out every 2 minutes. Card 6 goes at minute 10 and is there at minute **11**.';
      if (!L) return 'Card 6 is there at minute **11**, as on an evening without a loss. After that its tick got lost, so the card went out once more, and 17-45 got it twice.';
      return 'Without a loss, card 6 is there at minute 11. Each time a card or a tick gets lost before that, your table waits 3 minutes and sends the card again: 11 + ' + (L === 1 ? '3' : L + ' × 3') + ' = **' + R.there + '**.'
        + (S.ticks[N - 1] ? ' The tick for card 6 got lost too, but by then the card was there.' : '');
    },
    head: ['rule', 'cards lost', 'ticks lost', 'trips of helpers', 'card 6 at minute', 'cards at 17-45'],
    row: function (S, R) {
      var copies = R.came.length - R.has;
      return [S.rule, which(S.cards).join(', ') || 'none', S.rule === 'B' ? 'no\u00A0ticks' : which(S.ticks).join(', ') || 'none', R.steps.length,
        R.there === null ? 'never' : R.there, R.has + (copies ? '\u00A0and\u00A0' + copies + '\u00A0' + (copies === 1 ? 'copy' : 'copies') : '')];
    },
    goals: [
      { ask: 'An evening without a loss, once by rule A and once by rule B. What do the ticks cost?',
        hit: function (S, R, all) { return !losses(S) && all.some(function (t) { return !losses(t.S) && t.S.rule !== S.rule; }); },
        then: 'They cost 5 minutes. In return, your table knows that the note is there. By rule B it never knows.',
        by: [{ rule: 'A', cards: [0, 0, 0, 0, 0, 0], ticks: [0, 0, 0, 0, 0, 0] }, { rule: 'B', cards: [0, 0, 0, 0, 0, 0], ticks: [0, 0, 0, 0, 0, 0] }] },
      { ask: 'The same card gets lost by rule A and by rule B. What does a lost card cost?',
        hit: function (S, R, all) { return sum(S.cards) > 0 && all.some(function (t) { return t.S.rule !== S.rule && K.sameList(t.S.cards, S.cards); }); },
        then: 'By rule A it costs 3 minutes, and the note is complete. By rule B it costs the card, and nothing is late.',
        by: [{ rule: 'B', cards: [0, 1, 0, 0, 0, 0], ticks: [0, 0, 0, 0, 0, 0] }, { rule: 'A', cards: [0, 1, 0, 0, 0, 0], ticks: [0, 0, 0, 0, 0, 0] }] },
      { ask: 'Letterbox 17-45 gets a card twice.',
        hit: function (S, R) { return R.came.length > R.has; },
        then: 'The card had come, and then its tick got lost. So your table sent the card again.',
        by: [{ rule: 'A', cards: [0, 0, 0, 0, 0, 0], ticks: [0, 0, 1, 0, 0, 0] }] },
      { ask: 'By rule A something gets lost, and card 6 is still there at minute 11.',
        hit: function (S, R) { return S.rule === 'A' && losses(S) > 0 && R.there === 11; },
        then: 'Only the tick for card 6 can do that. The note is complete at minute 11, and your table does not know it yet.',
        by: [{ rule: 'A', cards: [0, 0, 0, 0, 0, 0], ticks: [0, 0, 0, 0, 0, 1] }] }
    ],
    more: 'In your family, who answers every message with a tick or a word, and who never does? Which messages really need an answer, and which would be better without one?',
    samples: function () {
      var out = [], none = [0, 0, 0, 0, 0, 0], all = [1, 1, 1, 1, 1, 1], i, j;
      function one(a) { return none.map(function (x, k) { return a.indexOf(k) >= 0 ? 1 : 0; }); }
      var sets = [none, all];
      for (i = 0; i < N; i++) { sets.push(one([i])); for (j = i + 1; j < N; j++) sets.push(one([i, j])); }
      sets.push(one([0, 2, 4]), one([1, 3, 5]), one([0, 1, 2, 3, 4]), one([2, 3, 4, 5]));
      sets.forEach(function (c, n) {
        out.push({ rule: 'B', cards: c.slice(), ticks: none.slice() });
        out.push({ rule: 'A', cards: c.slice(), ticks: none.slice() }, { rule: 'A', cards: none.slice(), ticks: c.slice() }, { rule: 'A', cards: c.slice(), ticks: c.slice() }, { rule: 'A', cards: c.slice(), ticks: sets[(n * 7 + 3) % sets.length].slice() });
      });
      return out;
    }
  };
  if (node) module.exports = LAB; else root.SSBD_LAB = LAB;
})(typeof window === 'undefined' ? globalThis : window);
