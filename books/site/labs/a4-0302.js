/* The lab of A4.3.2 (Blk 4 #03-02): the gecko turns labels round. The twelve sounds of the flat, and six new ones that the
   pages do not ask about. They are chosen so that every ring passes clear of the sounds, whichever k is set. */
(function (root) {
  'use strict';
  var node = typeof module !== 'undefined' && module.exports;
  var K = node ? require('../labkit.js') : root.SSBD_LABKIT.kit, many = K.many;

  // knocks, gap in tenths of a second, maker: the twelve sounds of code/knocks.json, in their order
  var SOUNDS = [[12, 1, 'pipe'], [8, 3, 'pipe'], [11, 2, 'pipe'], [6, 1, 'pipe'], [8, 5, 'pipe'], [4, 5, 'pipe'], [10, 7, 'pipe'],
    [2, 8, 'person'], [6, 11, 'person'], [5, 10, 'person'], [3, 7, 'person'], [6, 4, 'person']];
  var NEW = [[3, 4], [12, 4], [2, 9], [7, 1], [4, 9], [2, 1]], ACROSS = 'knocks', UP = 'gap';
  function only() { var wrong = [].slice.call(arguments); return SOUNDS.map(function (s, i) { return wrong.indexOf(i + 1) >= 0 ? 1 : 0; }); }   // a list with these labels turned round
  function other(label) { return label === 'pipe' ? 'person' : 'pipe'; }
  function label(S, i) { return S.round[i] ? other(SOUNDS[i][2]) : SOUNDS[i][2]; }
  function vote(labels) { return labels.filter(function (l) { return l === 'person'; }).length; }

  // the sums of the squares, in order, and the first k of them vote: once with the list as it is now, once with the right one
  function run(S) {
    var at = NEW[S.sound - 1], order = SOUNDS.map(function (s, i) { var a = s[0] - at[0], b = s[1] - at[1]; return { i: i, sum: a * a + b * b }; })
      .sort(function (x, y) { return x.sum - y.sum || x.i - y.i; }).slice(0, S.k);
    var persons = vote(order.map(function (x) { return label(S, x.i); })), before = vote(order.map(function (x) { return SOUNDS[x.i][2]; }));
    return { near: order.map(function (x) { return x.i + 1; }), sums: order.map(function (x) { return x.sum; }), persons: persons, pipes: S.k - persons,
      says: 2 * persons > S.k ? 'person' : 'pipe', was: 2 * before > S.k ? 'person' : 'pipe' };
  }
  function turned(S) { return S.round.map(function (x, i) { return x ? i + 1 : 0; }).filter(Boolean); }
  function asked(S, R) { return turned(S).filter(function (n) { return R.near.indexOf(n) >= 0; }); }
  function name(S) { var at = NEW[S.sound - 1]; return many(at[0], 'knock', 'knocks') + ', gap ' + at[1]; }
  function same(a, b) { return K.sameList(a.round, b.round) && a.sound === b.sound; }

  function field(S, R) {
    var at = NEW[S.sound - 1], it = {
      p: 'dots', x: { name: ACROSS, from: 0, to: 13 }, y: { name: UP, from: 0, to: 12 }, unit: 5,
      dots: SOUNDS.map(function (s, i) { var d = { no: i + 1, at: [s[0], s[1]], is: label(S, i) }; if (S.round[i]) d.mark = true; return d; }).concat([{ at: at, is: '?' }]),
      words: { '?': 'the new sound' }, cap: (!R ? 'The list as it is now' : S.k === 1 ? 'The ring holds the nearest one' : 'The ring holds the ' + S.k + ' nearest') + (turned(S).length ? '. In a frame: turned round' : '')
    };
    if (R) it.rings = [{ at: at, k: S.k }];
    return { t: 'ml', items: [it] };
  }

  var LAB = {
    code: 'A4.3.2', name: 'Lab: turn a label round', title: 'Turn a label round',
    how: 'Kaypoh, a box on a ceiling, has a list of twelve sounds: how many knocks, the gap between the first two in tenths of a second, and the label, pipe or person. A new sound gets the label that most of its k nearest have. You are the gecko that walks over the list and turns labels round. What will Kaypoh say now?',
    start: { round: only(), k: 3, sound: 1 },
    controls: [
      { c: 'round', is: 'taps', label: 'Sounds whose label you turn round', n: 12, wide: 6, mark: function (on, i) { return String(i + 1); }, tell: function (i) { return 'Sound ' + (i + 1) + ', from a ' + SOUNDS[i][2]; } },
      { c: 'k', is: 'pick', label: 'Neighbours who vote (k)', options: [[1, '1'], [3, '3'], [5, '5'], [7, '7']] },
      { c: 'sound', is: 'next', label: 'Another new sound', of: 6, says: function (v) { return name({ sound: v }); } }
    ],
    run: run,
    ask: function (S) { return { q: 'The new sound has ' + name(S).replace(', gap', ' and a gap of') + '. What does Kaypoh say?', options: [['pipe', 'pipe'], ['person', 'person']] }; },
    of: function (R) { return R.says; },
    before: function (S, ui) { return [ui.block(field(S, null))]; },
    after: function (S, R, ui) {
      return [ui.block(field(S, R)), ui.table(['nearest', 'knocks', 'gap', 'the sum', 'the list says'], R.near.map(function (n, j) {
        return [String(n), String(SOUNDS[n - 1][0]), String(SOUNDS[n - 1][1]), String(R.sums[j]), label(S, n - 1) + (S.round[n - 1] ? ', turned round' : '')];
      }))];
    },
    say: function (S, R) {
      var mine = turned(S), hit = asked(S, R), pipes = many(R.pipes, 'pipe', 'pipes'), persons = many(R.persons, 'person', 'persons');
      var text = S.k === 1 ? 'Only number ' + R.near[0] + ' votes, and its label is ' + R.says : 'Numbers ' + K.words(R.near) + ' vote: '
        + (!R.persons ? pipes + ' and no person' : !R.pipes ? persons + ' and no pipe' : pipes + ' and ' + persons);
      text += '. So Kaypoh says **' + R.says + '**.';
      if (!mine.length) return text;
      if (!hit.length) return text + ' ' + (mine.length === 1 ? 'The label that you turned round has no vote here.' : 'None of the labels that you turned round has a vote here.');
      return text + ' ' + (R.says === R.was ? 'The right list gives the same answer.' : 'The right list says **' + R.was + '**.');
    },
    head: ['knocks, gap', 'k', 'turned round', 'Kaypoh says', 'right list says'],
    row: function (S, R) { return [NEW[S.sound - 1].join(', '), S.k, turned(S).join(', ') || 'none', R.says, R.was]; },
    goals: [
      { ask: 'No label turned round, and still two different k give two answers about the same sound.',
        hit: function (S, R, all) { return !turned(S).length && all.some(function (t) { return same(t.S, S) && t.R.says !== R.says; }); },
        then: 'No label is wrong here. A few neighbours and many neighbours can give different answers, and the list does not say which k is right.',
        by: [{ round: only(), k: 1, sound: 1 }, { round: only(), k: 3, sound: 1 }] },
      { ask: 'One single label turned round, and Kaypoh says something else than with the right list.',
        hit: function (S, R) { return turned(S).length === 1 && R.says !== R.was; },
        then: 'The sound with the wrong label is one of the nearest, and with the right list only one vote made the difference.',
        by: [{ round: only(12), k: 3, sound: 1 }] },
      { ask: 'At least five wrong labels, and none of them has a vote.',
        hit: function (S, R) { return turned(S).length >= 5 && !asked(S, R).length; },
        then: 'Only the nearest have a vote. A wrong label does harm only when a new sound comes near it.',
        by: [{ round: only(1, 3, 7, 9, 10), k: 3, sound: 1 }] },
      { ask: 'One wrong label that turns the answer with k\u00a0=\u00a01, and does not turn it with k\u00a0=\u00a05.',
        hit: function (S, R, all) { return turned(S).length === 1 && all.some(function (t) { var a = S.k === 1 ? R : t.R, b = S.k === 1 ? t.R : R; return same(t.S, S) && S.k + t.S.k === 6 && S.k !== t.S.k && a.says !== a.was && b.says === b.was; }); },
        then: 'With k\u00a0=\u00a01 the nearest decides alone. Among five it has one vote, and the other four decide without it.',
        by: [{ round: only(3), k: 1, sound: 2 }, { round: only(3), k: 5, sound: 2 }] },
      { ask: 'One single wrong label that turns the answer, although seven neighbours vote.',
        hit: function (S, R) { return S.k === 7 && turned(S).length === 1 && R.says !== R.was; },
        then: 'With the right list the seven are split 4 to 3. Many neighbours help against a wrong label only when most of them agree.',
        by: [{ round: only(5), k: 7, sound: 1 }] }
    ],
    more: 'You want to know whether a film is good. When do you ask the one friend who is most like you, and when do you ask seven others?',
    samples: function () {
      var out = [], lists = [[], [6, 12], [4, 11], [6, 8, 11], [1, 3, 7, 9, 10], [2, 4, 5, 10, 12], [1, 2, 3, 4, 5, 6, 7], [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]];
      for (var n = 1; n <= 12; n++) lists.push([n]);
      lists.forEach(function (l) { [1, 3, 5, 7].forEach(function (k) { [1, 2, 3, 4, 5, 6].forEach(function (sound) {
        out.push({ round: only.apply(null, l), k: k, sound: sound });
      }); }); });
      return out;
    }
  };
  if (node) module.exports = LAB; else root.SSBD_LAB = LAB;
})(typeof window === 'undefined' ? globalThis : window);
