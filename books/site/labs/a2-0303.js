/* The lab of A2.3.3 (Blk 2 #03-03): the size of a card. The letter of question 6 has 240 words, and one card of it gets
   lost. Here it has 360, and a card gets lost up to eight times, so no setting of this lab is a question of the book. */
(function (root) {
  'use strict';
  var node = typeof module !== 'undefined' && module.exports;
  var K = node ? require('../labkit.js') : root.SSBD_LABKIT.kit, many = K.many, num = K.num;
  var WORDS = 360, SIZES = [10, 20, 30, 40, 60, 90, 120, 180, 360], MOST = SIZES.length - 1, SQUARE = 10;   // every size fills its cards

  // cuts the letter, card by card, and adds up what the runners carry
  function run(S) {
    var size = SIZES[S.size], left = WORDS, R = { cards: 0, labels: 0, again: 0, all: 0 }, i;
    for (; left > 0; left -= size) { R.cards++; R.labels += S.label; }
    for (i = 0; i < S.lost; i++) R.again += size + S.label;
    R.all = WORDS + R.labels + R.again;
    return R;
  }
  function like(S, t) { return t.S.lost === S.lost && t.S.label === S.label; }   // two runs that differ at most in the size
  function tried(S, all, size) { return all.filter(function (t) { return like(S, t) && t.S.size === size; })[0]; }
  function less(S, all, a, b) { // both sizes were tried, this run is one of them, and a carries fewer words than b
    var x = tried(S, all, SIZES.indexOf(a)), y = tried(S, all, SIZES.indexOf(b));
    return !!x && !!y && (S.size === x.S.size || S.size === y.S.size) && x.R.all < y.R.all;
  }
  function times(n) { return n === 1 ? 'once' : n === 2 ? 'twice' : n + ' times'; }
  // a product and a sum with their results: the spaces keep each of them on one line
  function product(a, b, is) { return a + '\u00a0×\u00a0' + b + '\u00a0=\u00a0**' + num(is) + '**'; }
  function sum(list, is) { return list.map(num).join(' + ') + '\u00a0=\u00a0**' + num(is) + '**'; }

  // ---------- the cards, drawn with squares: one square is ten words ----------
  function styled(e, s) { for (var k in s) e.style[k] = s[k]; return e; }
  function cards(ui, n, size, label, again) {
    var row = styled(ui.el('div'), { display: 'flex', flexWrap: 'wrap' }), i, q;
    row.setAttribute('role', 'img');
    row.setAttribute('aria-label', many(n, 'card', 'cards') + (again ? ' written again' : '') + ', each with a label of ' + label + ' words and ' + size + ' words of the letter');
    for (i = 0; i < n; i++) {
      var card = styled(ui.el('span'), { display: 'flex', flexWrap: 'wrap', maxWidth: '100%', boxSizing: 'border-box', margin: '0 5px 5px 0', padding: '1px 0 0 1px', border: '1px solid var(--ink)', borderRadius: '2px', background: 'var(--card)' });
      for (q = 0; q < (label + size) / SQUARE; q++) {
        var named = q < label / SQUARE;
        ui.add(card, styled(ui.el('span'), { width: '11px', height: '11px', margin: '0 1px 1px 0', background: named ? 'var(--deep)' : again ? 'var(--notyet-bg)' : 'var(--tint)', boxShadow: named ? 'none' : 'inset 0 0 0 1px var(--' + (again ? 'notyet' : 'main') + ')' }));
      }
      ui.add(row, card);
    }
    return row;
  }
  function letter(S, R, ui) {
    return ui.el('div', '', [ui.el('p', 'cap', 'The letter on ' + many(R.cards, 'card', 'cards') + '. A square is 10 words, and the filled ones are labels'), cards(ui, R.cards, SIZES[S.size], S.label)]);
  }

  var LAB = {
    code: 'A2.3.3', name: 'Lab: the size of a card', title: 'The size of a card',
    how: 'A letter of 360 words goes to the next estate, cut into cards. Each card needs a label, with the addresses and its number. A card that gets lost is written again, with its label. Change the size of the cards, and say what adds more words. In a network, the cards are packets and the labels are headers.',
    start: { size: 6, lost: 1, label: 10 },
    controls: [
      { c: 'size', is: 'dial', label: 'Words of the letter on a card', min: 0, max: MOST, says: function (v) { return SIZES[v] + ' words'; } },
      { c: 'lost', is: 'dial', label: 'A card gets lost', min: 0, max: 8, says: function (v) { return v ? times(v) : 'never'; } },
      { c: 'label', is: 'pick', label: 'Words on a label', options: [[10, '10'], [20, '20']] }
    ],
    run: run,
    ask: function () { return { q: 'What adds more to the 360 words of the letter: the labels, or writing again?', options: [['labels', 'the labels'], ['again', 'writing again'], ['same', 'both the same']] }; },
    of: function (R) { return R.labels > R.again ? 'labels' : R.labels < R.again ? 'again' : 'same'; },
    before: function (S, ui) { return [letter(S, run(S), ui)]; },
    after: function (S, R, ui, kit) {
      return [letter(S, R, ui),
        S.lost ? ui.el('div', '', [ui.el('p', 'cap', 'Written again'), cards(ui, S.lost, SIZES[S.size], S.label, true)]) : null,
        kit.bars([{ name: 'letter', v: WORDS, says: num(WORDS), k: 2 }, { name: 'labels', v: R.labels, says: num(R.labels) }, { name: 'again', v: R.again, says: num(R.again), k: 'w' }], null, 'Words that are carried')].filter(Boolean);
    },
    say: function (S, R) {
      var size = SIZES[S.size], one = size + S.label, lost;
      if (!S.lost) lost = 'Nothing gets lost, so nothing is written again.';
      else if (S.lost === 1) lost = (R.cards === 1 ? 'The' : 'One') + ' card is written again, with its label: ' + sum([size, S.label], one) + '.';
      else lost = (R.cards === 1 ? 'The' : 'A') + ' card is written again ' + times(S.lost) + ', with its label: ' + product(S.lost, one, R.again) + '.';
      return (R.cards === 1 ? 'One card needs one label of **' + S.label + '** words. ' : R.cards + ' cards need ' + R.cards + ' labels: ' + product(R.cards, S.label, R.labels) + ' words. ')
        + lost + ' In all, ' + sum(S.lost ? [WORDS, R.labels, R.again] : [WORDS, R.labels], R.all) + ' words are carried.';
    },
    head: ['words on a card', 'label', 'lost', 'words in all'],
    row: function (S, R) { return [SIZES[S.size], S.label, S.lost, num(R.all)]; },
    goals: [
      { ask: 'Nothing gets lost, and no other size carries fewer words.',
        hit: function (S) { return !S.lost && S.size === MOST; },
        then: 'One card with one label. As long as nothing gets lost, every cut only adds labels.',
        by: [{ size: MOST, lost: 0, label: 10 }] },
      { ask: 'The labels take as much room as the whole letter, or more.',
        hit: function (S, R) { return R.labels >= WORDS; },
        then: 'On each of these cards, the label is at least as long as the words beside it.',
        by: [{ size: 0, lost: 1, label: 10 }] },
      { ask: 'A best size in the middle: one step smaller and one step larger both carry more words. Run all three.',
        hit: function (S, R, all) {
          return [S.size - 1, S.size, S.size + 1].some(function (at) {
            var a = tried(S, all, at - 1), m = tried(S, all, at), b = tried(S, all, at + 1);
            return !!a && !!m && !!b && m.R.all < a.R.all && m.R.all < b.R.all;
          });
        },
        then: 'Smaller cards need more labels. When a larger card gets lost, more is written again. So the best size lies in between.',
        by: [{ size: 3, lost: 1, label: 10 }, { size: 5, lost: 1, label: 10 }, { size: 4, lost: 1, label: 10 }] },
      { ask: 'With 20 words on a card, fewer words are carried than with 30. Run both, and change nothing else.',
        hit: function (S, R, all) { return less(S, all, 20, 30); },
        then: 'The more often a card gets lost, the smaller the best cards are.',
        by: [{ size: 2, lost: 8, label: 10 }, { size: 1, lost: 8, label: 10 }] },
      { ask: 'A card gets lost, and still fewer words are carried with 90 words on a card than with 60. Run both, and change nothing else.',
        hit: function (S, R, all) { return S.lost > 0 && less(S, all, 90, 60); },
        then: 'A long label makes every cut cost more, so the best cards are larger.',
        by: [{ size: 4, lost: 1, label: 20 }, { size: 5, lost: 1, label: 20 }] }
    ],
    more: 'You come home with eight shopping bags. Do you carry them all in one trip, or do you walk twice? What would have to happen before you change your mind?',
    samples: function () { // every setting
      var out = [];
      SIZES.forEach(function (x, size) { for (var lost = 0; lost <= 8; lost++) [10, 20].forEach(function (label) { out.push({ size: size, lost: lost, label: label }); }); });
      return out;
    }
  };
  if (node) module.exports = LAB; else root.SSBD_LAB = LAB;
})(typeof window === 'undefined' ? globalThis : window);
