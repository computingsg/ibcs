/* The lab of A1.2.4 (Blk 1 #02-04): two referees, each with a rule on a card. The first card is one of six, and the
   learner builds the second one. The pages ask about rules with three inputs, and about (C AND S) OR (C AND NOT S):
   none of the six cards stands in the book. */
(function (root) {
  'use strict';
  var node = typeof module !== 'undefined' && module.exports;
  var K = node ? require('../labkit.js') : root.SSBD_LABKIT.kit, many = K.many;

  // a rule: 'C', 'S', ['NOT', x], ['AND', x, y], ['OR', x, y] or ['XOR', x, y]
  var CARDS = [
    ['NOT', ['AND', 'C', 'S']],
    ['AND', ['NOT', 'C'], ['NOT', 'S']],
    ['OR', 'C', ['AND', ['NOT', 'C'], 'S']],
    ['NOT', ['OR', 'C', ['NOT', 'S']]],
    ['AND', 'C', ['OR', ['NOT', 'C'], 'S']],
    ['AND', ['OR', 'C', 'S'], ['NOT', ['AND', 'C', 'S']]]];
  var CASES = [[0, 0], [0, 1], [1, 0], [1, 1]];
  function own(S) { // the rule that the three places for NOT and the gate make
    var x = [S.g, S.n[0] ? ['NOT', 'C'] : 'C', S.n[1] ? ['NOT', 'S'] : 'S'];
    return S.n[2] ? ['NOT', x] : x;
  }
  function value(x, c, s) {
    if (x === 'C') return c;
    if (x === 'S') return s;
    var a = value(x[1], c, s), b = x[0] === 'NOT' ? 0 : value(x[2], c, s);
    return x[0] === 'NOT' ? 1 - a : x[0] === 'AND' ? a * b : x[0] === 'OR' ? Math.max(a, b) : a === b ? 0 : 1;
  }
  function words(x) { // a NOT of one letter needs no bracket
    function part(p) { return p.length === 3 ? '(' + words(p) + ')' : words(p); }
    return typeof x === 'string' ? x : x[0] === 'NOT' ? 'NOT ' + part(x[1]) : part(x[1]) + ' ' + x[0] + ' ' + part(x[2]);
  }
  function gates(x) { return typeof x === 'string' ? 0 : 1 + gates(x[1]) + (x[2] ? gates(x[2]) : 0); }
  function card(x) { return { rule: words(x), gates: gates(x), flag: CASES.map(function (c) { return value(x, c[0], c[1]); }) }; }
  function run(S) {
    var a = card(CARDS[S.card - 1]), b = card(own(S));
    return { first: a, yours: b, differ: a.flag.filter(function (v, i) { return v !== b.flag[i]; }).length };
  }

  // ---------- drawings ----------
  var SVG = 'http://www.w3.org/2000/svg';
  function flag(up) { // the flag of the human gates on #02-03: up for a 1, down for a 0
    var s = document.createElementNS(SVG, 'svg');
    function put(tag, cls, o) { var e = document.createElementNS(SVG, tag); e.setAttribute('class', cls); Object.keys(o).forEach(function (k) { e.setAttribute(k, o[k]); }); s.appendChild(e); }
    s.setAttribute('viewBox', '0 0 8 9.4'); s.setAttribute('aria-hidden', 'true');
    K.dress(s, 'width:1.5rem;height:1.76rem;vertical-align:middle;margin-right:0.35rem');
    if (up) { put('path', 'g-pole', { d: 'M0.9 9.2L1.6 0.4' }); put('path', 'g-up', { d: 'M1.6 0.4L7.5 1.2L6.7 5L1.2 4.6Z' }); }
    else { put('path', 'g-pole', { d: 'M0.9 0.2L1.6 9' }); put('path', 'g-down', { d: 'M1.25 4.4L7.1 4.6L7.4 8.4L1.55 8.6Z' }); }
    return s;
  }
  function circuit(x, at) { // the rule as a picture of gates, in the form that the page draws. at: a case, whose 0s and 1s stand on the wires
    var g = {}, made = {}, n = 0, on = at ? { C: at[0], S: at[1] } : null, c;
    function build(p) {
      var key = JSON.stringify(p), from;
      if (typeof p === 'string') return p;
      if (!made[key]) { from = p.slice(1).map(build); made[key] = String(n += 1); g[made[key]] = [p[0]].concat(from); if (on) on[made[key]] = value(p, at[0], at[1]); }
      return made[key];
    }
    c = { p: 'circuit', 'in': ['C', 'S'], out: { Q: build(x) }, g: g };
    if (on) { c.values = on; c.live = true; }
    return c;
  }
  function differs(R) { // the first case in which the two flags differ, or null
    return CASES.filter(function (c, i) { return R.first.flag[i] !== R.yours.flag[i]; })[0] || null;
  }
  function whole(t) { return t.replace(/NOT /g, 'NOT\u00a0').replace(/ = /g, '\u00a0=\u00a0'); }   // no line ends behind a NOT or inside C = 0
  function cards(S, R, ui, at) {
    var row = ui.el('div');
    K.dress(row, 'display:flex;flex-wrap:wrap;gap:12px');
    [['The first referee\u2019s card', R.first, CARDS[S.card - 1]], ['Your card', R.yours, own(S)]].forEach(function (c) {
      var box = ui.el('div', '', [ui.el('p', 'cap', c[0]), ui.el('p', '', [ui.el('strong', '', whole(c[1].rule)), ui.el('span', 'soft', ' \u00b7 ' + many(c[1].gates, 'gate', 'gates'))]), ui.block({ t: 'gates', items: [circuit(c[2], at)] })]);
      K.dress(box, 'flex:1 1 15rem;min-width:0;background:var(--card);border:1.5px solid var(--ink);border-radius:6px;padding:0.55rem 0.8rem');
      ui.add(row, box);
    });
    return row;
  }
  function cases(R, done, ui, kit) { // the four cases, with the flags of the first referee, and after the run with both
    var t = ui.el('table', 'gt'), head = [['C', 'clean'], ['S', 'on chair'], ['first', 'flag'], ['yours', 'flag']].concat(done ? [['', '']] : []);
    function cell(v) { return ui.el('td', '', [flag(v), ui.el('strong', '', String(v))]); }
    ui.add(t, ui.el('thead', '', ui.el('tr', '', head.map(function (h, i) { var th = ui.el('th', i === 2 ? 'first' : '', h[0] ? [h[0], ui.el('small', '', h[1])] : ui.el('span', 'vh', 'the two flags')); th.scope = 'col'; return th; }))));
    ui.add(t, ui.el('tbody', '', CASES.map(function (c, i) {
      var a = cell(R.first.flag[i]), b = done ? cell(R.yours.flag[i]) : ui.el('td', '', '?'), differ = R.first.flag[i] !== R.yours.flag[i];
      a.className = 'first';
      return ui.el('tr', done && differ ? 'on' : '', [ui.el('td', '', String(c[0])), ui.el('td', '', String(c[1])), a, b, done ? ui.el('td', '', differ ? ui.el('strong', '', 'differ') : 'same') : null].filter(Boolean));
    })));
    return kit.frame(t, 'The four cases, and the flags', 'cases');
  }

  var LAB = {
    code: 'A1.2.4', name: 'Lab: two referees', title: 'Two referees',
    how: 'Two courts have two referees. Each of them has a card that says when the flag goes up (Q\u00a0=\u00a01). C is 1 if the catch is clean, and S is 1 if the catcher is still on the chair. You write the second card. Change its rule, and say in how many of the four cases the two referees disagree.',
    start: { n: [1, 1, 0], g: 'AND', card: 1 },
    controls: [
      { c: 'n', is: 'taps', label: 'NOT on your card', n: 3, mark: function (on, i) { var t = ['C', 'S', '(\u00a0)'][i]; return '\u00a0' + (on ? 'NOT\u00a0' : '') + t + '\u00a0'; }, tell: function (i) { return 'NOT in front of ' + ['C', 'S', 'the whole rule'][i]; } },
      { c: 'g', is: 'pick', label: 'Gate on your card', options: [['AND', 'AND'], ['OR', 'OR'], ['XOR', 'XOR']] },
      { c: 'card', is: 'next', label: 'Another card for the first referee', of: 6, says: function (v) { return 'card ' + v + ' of 6'; } }
    ],
    run: run,
    ask: function () { return { q: 'In how many of the four cases do the two referees disagree?', unit: 'cases' }; },
    of: function (R) { return R.differ; },
    before: function (S, ui, kit) { var R = run(S); return [cards(S, R, ui), cases(R, false, ui, kit)]; },
    after: function (S, R, ui, kit) { // the flags of all four cases, and the first case that differs on the wires of both circuits
      var at = differs(R);
      return [cards(S, R, ui, at), at ? ui.el('p', 'soft', whole('The 0s and 1s on the wires belong to the case C = ' + at[0] + ' and S = ' + at[1] + '. A thick wire carries a 1.')) : null, cases(R, true, ui, kit)].filter(Boolean);
    },
    say: function (S, R) {
      var at = differs(R);
      if (!R.differ) return R.first.rule === R.yours.rule ? 'Both cards say the same words, so the flags go up in the same cases: they disagree in **0** cases.'
        : 'The flags go up in the same cases, so they disagree in **0** cases. The rules look different, and they are **equivalent**.';
      if (R.differ === 4) return 'They disagree in all **4** cases. Whenever one flag goes up, the other one stays down.';
      return whole('They disagree in **' + R.differ + '** ' + (R.differ === 1 ? 'case: with' : 'cases. One of them: with') + ' C = ' + at[0] + ' and S = ' + at[1] + ' the first flag ' + (value(CARDS[S.card - 1], at[0], at[1]) ? 'goes up, and yours stays down.' : 'stays down, and yours goes up.'));
    },
    head: ['first referee', 'your card', 'your gates', 'cases that differ'],
    row: function (S, R) { return ['card\u00a0' + S.card, whole(R.yours.rule), R.yours.gates, R.differ]; },
    goals: [
      { ask: 'The two referees disagree in every case.',
        hit: function (S, R) { return R.differ === 4; },
        then: 'Your rule now says the opposite of the first one. NOT in front of a whole rule turns every answer round.',
        by: [{ n: [0, 0, 0], g: 'AND', card: 1 }] },
      { ask: 'They agree in every case, and the two rules do not look the same.',
        hit: function (S, R) { return R.differ === 0 && R.first.rule !== R.yours.rule; },
        then: 'Two rules are equivalent if they agree in every row. To show that two rules are not, one row is enough.',
        by: [{ n: [1, 1, 0], g: 'OR', card: 1 }] },
      { ask: 'They agree in every case, and your rule needs fewer gates.',
        hit: function (S, R) { return R.differ === 0 && R.yours.gates < R.first.gates; },
        then: 'That is what it means to simplify a rule: the same table, with fewer gates.',
        by: [{ n: [0, 0, 1], g: 'OR', card: 2 }] },
      { ask: 'Two cards of your own with the same flags in every case, one with AND and the other with OR.',
        hit: function (S, R, all) { return all.some(function (t) { return t.S.g !== S.g && K.sameList(t.R.yours.flag, R.yours.flag); }); },
        then: 'Every rule with AND has such a twin with OR: change the gate and all three places for NOT, and no flag changes. This is De Morgan\u2019s law.',
        by: [{ n: [1, 0, 0], g: 'AND', card: 1 }, { n: [0, 1, 1], g: 'OR', card: 1 }] },
      { ask: 'They agree in every case, and your rule needs one gate where the first one needs four.',
        hit: function (S, R) { return R.differ === 0 && R.yours.gates === 1 && R.first.gates === 4; },
        then: 'The long rule says \u201cone of the two, and not both\u201d. One XOR gate says the same.',
        by: [{ n: [0, 0, 0], g: 'XOR', card: 6 }] }
    ],
    more: 'One sign says \u201cNo food and drinks\u201d. Another says \u201cNo food or drinks\u201d. Do people read them in two ways? What would a circuit make of each?',
    samples: function () {
      var out = [];
      CARDS.forEach(function (x, i) { ['AND', 'OR', 'XOR'].forEach(function (g) { [0, 1, 2, 3, 4, 5, 6, 7].forEach(function (k) { out.push({ n: [k >> 2 & 1, k >> 1 & 1, k & 1], g: g, card: i + 1 }); }); }); });
      return out;
    }
  };
  if (node) module.exports = LAB; else root.SSBD_LAB = LAB;
})(typeof window === 'undefined' ? globalThis : window);
