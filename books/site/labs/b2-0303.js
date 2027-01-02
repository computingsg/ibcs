/* The lab of B2.3.3 (Blk 5 #03-03): one more wafer? The program of the flat's first page, with four tests to choose from.
   The pages and the fresh questions have a ladle of 20 ml, and this lab has none of that size, so no setting of it is a
   question of the book. */
(function (root) {
  'use strict';
  var node = typeof module !== 'undefined' && module.exports;
  var K = node ? require('../labkit.js') : root.SSBD_LABKIT.kit, many = K.many, shown = K.shown;
  var FULL = 150;   // what the bowl holds, in ml

  // the four tests. words: on the button. says: how the program writes it. put: the same with its numbers
  var TESTS = {
    any: { words: 'more than 0 ml', says: 'batter > 0', put: function (b) { return b + ' > 0'; } },
    enough: { words: 'a ladle or more', says: 'batter >= ladle', put: function (b, l) { return b + ' >= ' + l; } },
    more: { words: 'more than a ladle', says: 'batter > ladle', put: function (b, l) { return b + ' > ' + l; } },
    not: { words: 'anything but 0 ml', says: 'batter != 0', put: function (b) { return b + ' != 0'; } }
  };

  // How many wafers there is batter for, and how many the loop counts. The four tests differ only at the end: when the
  // ladle empties the bowl exactly (rest 0), and when it does not.
  //   film: [the batter, is the test true?] each time the test is asked. A loop that never ends is shown for three passes
  //   after the last full ladle
  function run(S) {
    var enough = Math.floor(S.bowl / S.ladle), rest = S.bowl % S.ladle, ends = S.test !== 'not' || !rest, film = [], i;
    var made = S.test === 'more' && enough && !rest ? enough - 1 : S.test === 'any' && rest ? enough + 1 : enough;
    for (i = 0; i < (ends ? made : enough + 3); i++) film.push([S.bowl - i * S.ladle, true]);
    if (ends) film.push([S.bowl - made * S.ladle, false]);
    return { enough: enough, film: film, made: ends ? made : null, left: ends ? S.bowl - made * S.ladle : null, count: !ends ? 'never' : made > enough ? 'more' : made < enough ? 'fewer' : 'right' };
  }
  function put(S, batter) { return '`' + TESTS[S.test].put(batter, S.ladle) + '`'; }

  // ---------- the pictures ----------
  // one property after the other: the page's Content Security Policy may stop a whole style attribute
  function style(e, css) {
    css.split(';').forEach(function (x) { var at = x.indexOf(':'); if (at > 0) e.style.setProperty(x.slice(0, at).trim(), x.slice(at + 1).trim()); });
    return e;
  }
  function svg(tag, at, css) {
    var e = document.createElementNS('http://www.w3.org/2000/svg', tag), k;
    for (k in at) e.setAttribute(k, at[k]);
    return style(e, css || '');
  }
  // the bowl, with its batter and the height of one ladle, drawn to scale
  function bowl(S, batter, size) {
    var W = 56, H = 50, TOP = 3, level = (H - TOP) * Math.max(0, batter) / FULL, dash = H - (H - TOP) * S.ladle / FULL;
    var pic = svg('svg', { viewBox: '0 0 ' + (W + 4) + ' ' + (H + 3), 'aria-hidden': 'true' }, 'display: block; margin: 0 auto; width: ' + size + 'px; max-width: 100%; height: auto');
    var shape = 'M2 ' + TOP + ' V' + (H - 9) + ' Q2 ' + H + ' 11 ' + H + ' H' + (W - 7) + ' Q' + (W + 2) + ' ' + H + ' ' + (W + 2) + ' ' + (H - 9) + ' V' + TOP;
    var clip = 'bowl' + Math.round(batter) + '-' + S.ladle + '-' + size;
    var cut = svg('clipPath', { id: clip });
    cut.appendChild(svg('path', { d: shape + ' Z' }));
    pic.appendChild(cut);
    if (level > 0) {
      pic.appendChild(svg('rect', { x: 0, y: H - level, width: W + 4, height: level, 'clip-path': 'url(#' + clip + ')' }, 'fill: var(--tint)'));
      pic.appendChild(svg('line', { x1: 2, x2: W + 2, y1: H - level, y2: H - level, 'stroke-width': 2 }, 'stroke: var(--deep)'));
    }
    pic.appendChild(svg('line', { x1: 2, x2: W + 2, y1: dash, y2: dash, 'stroke-width': 1.4, 'stroke-dasharray': '3 3' }, 'stroke: var(--ink)'));
    pic.appendChild(svg('path', { d: shape, fill: 'none', 'stroke-width': 2.2 }, 'stroke: var(--ink)'));
    return pic;
  }
  // one frame for each time the test is asked. wrong: here the program goes on without batter for it, or stops too early
  function film(S, R, ui) {
    var list = style(ui.el('ol'), 'list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(5.4rem, 1fr)); grid-gap: 0.5rem');
    R.film.forEach(function (f, i) {
      var wrong = f[1] ? f[0] < S.ladle : f[0] >= S.ladle;
      ui.add(list, style(ui.el('li', '', [
        style(ui.el('span', '', 'test ' + (i + 1)), 'display: block; font-size: 0.82rem; color: var(--soft)'),
        bowl(S, f[0], 60),
        style(ui.el('span', 'mono', TESTS[S.test].put(f[0], S.ladle).replace('-', K.MINUS)), 'display: block; margin-top: 0.25rem; white-space: nowrap'),
        ui.el('span', '', [ui.el('strong', '', f[1] ? 'true' : 'false'), f[1] ? ': pour' : ': stop'])
      ]), 'text-align: center; padding: 0.35rem 0.2rem 0.4rem; border-radius: 6px; line-height: 1.3; border: 1.5px solid var(' + (wrong ? '--notyet' : '--rule') + '); background: var(' + (wrong ? '--notyet-bg' : '--card') + ')'));
    });
    if (R.count === 'never') ui.add(list, style(ui.el('li', '', 'and so on, without an end'), 'align-self: center; text-align: center; color: var(--notyet); font-weight: 700; line-height: 1.3'));
    return list;
  }
  function program(S) {
    var t = TESTS[S.test].says;
    return { t: 'code', cap: 'The program', mark: [4],
      lines: ['batter = ' + S.bowl, 'ladle = ' + S.ladle, 'made = 0', 'while ' + t + ':', '    batter = batter - ladle', '    made = made + 1', 'print(made, batter)'],
      java: { mark: [4], lines: ['int batter = ' + S.bowl + ';', 'int ladle = ' + S.ladle + ';', 'int made = 0;', 'while (' + t + ') {', '    batter = batter - ladle;', '    made = made + 1;', '}', 'System.out.println(made + " " + batter);'] } };
  }
  function dashed(S) { return 'The dashed line is the height of one ladle, ' + S.ladle + ' ml.'; }

  var LAB = {
    code: 'B2.3.3', name: 'Lab: one more wafer?', title: 'Is there enough for one more?',
    how: 'Every wafer takes one ladle of batter out of the bowl. The loop asks its test before each wafer, and goes on as long as the test is true. Choose the test, the bowl and the ladle. Does the program count as many wafers as there is batter for?',
    start: { test: 'any', bowl: 100, ladle: 30 },
    controls: [
      { c: 'test', is: 'pick', label: 'Pour while the bowl holds', options: Object.keys(TESTS).map(function (t) { return [t, TESTS[t].words]; }) },
      { c: 'bowl', is: 'dial', label: 'Batter in the bowl', min: 0, max: FULL, step: 5, says: function (v) { return v + ' ml'; } },
      { c: 'ladle', is: 'pick', label: 'One ladle', options: [15, 25, 30, 40, 50].map(function (v) { return [v, v + ' ml']; }) }
    ],
    run: run,
    ask: function () { return { q: 'Does the program count the wafers right?', options: [['right', 'Yes'], ['more', 'No, one too many'], ['fewer', 'No, one too few'], ['never', 'It never ends']] }; },
    of: function (R) { return R.count; },
    before: function (S, ui) {
      var pic = ui.el('div', 'labcol', [ui.el('p', 'cap', 'The bowl at the start: ' + S.bowl + ' ml'), style(ui.el('div', '', bowl(S, S.bowl, 130)), 'width: 130px'), ui.el('p', 'soft', dashed(S))]);
      return [ui.el('div', 'labcols', [style(ui.el('div', 'labcol code', ui.block(program(S))), 'margin-right: 1.2rem'), pic])];
    },
    after: function (S, R, ui) {
      return [ui.el('p', 'cap', 'The bowl, each time the test is asked'), film(S, R, ui), ui.el('p', 'soft', dashed(S)),
        ui.el('p', '', ui.rich(R.made === null ? 'The program never comes to its last line, so it prints nothing. In Java an `int` that passes its smallest value turns positive, after many millions of passes. There the loop may hit 0 after all, and print a count that makes no sense.'
          : 'The program prints `' + R.made + ' ' + R.left + '`.'))];
    },
    say: function (S, R) {
      var last = R.film[R.film.length - 1][0], rest = S.bowl % S.ladle, n = many(R.enough, 'wafer', 'wafers'), after = 'After ' + n + ', ', once = R.enough ? ' once more' : '';
      var sum = R.enough ? 'There is batter for ' + n + ', and the program counts **' + R.made + '**.' : 'There is not enough for one wafer, and the program counts **' + R.made + '**.';
      if (R.count === 'never') return (R.enough ? after + rest + ' ml is left. ' : 'The bowl holds ' + rest + ' ml. ') + put(S, rest) + ' is true, so the program pours' + once + ', and `batter` jumps over 0 to ' + shown(rest - S.ladle) + '. It is never exactly 0, so the loop never ends.';
      if (R.count === 'more') return (R.enough ? after + rest + ' ml is left. ' : 'The bowl holds ' + rest + ' ml. ') + put(S, rest) + ' is true, so the program pours' + once + '. ' + sum;
      if (R.count === 'fewer') return (R.made ? 'After ' + many(R.made, 'wafer', 'wafers') + ', ' + last + ' ml is left, just enough for one more. But ' : 'The bowl holds ' + last + ' ml, just enough for one wafer. But ') + put(S, last) + ' is false, so the loop ' + (R.made ? 'ends' : 'does not even start') + '. ' + sum;
      if (!S.bowl) return 'The bowl is empty. ' + put(S, 0) + ' is false, so the loop does not even start. The program counts **0**, and that is right.';
      if (!R.enough) return 'The bowl holds ' + last + ' ml. ' + put(S, last) + ' is false, so the loop does not even start. ' + sum;
      return after + (last ? last + ' ml is left. ' : 'the bowl is empty. ') + put(S, last) + ' is false, so the loop ends. ' + sum;
    },
    head: ['test', 'bowl', 'ladle', 'enough for', 'it counts'],
    row: function (S, R) { return ['`' + TESTS[S.test].says + '`', S.bowl + ' ml', S.ladle + ' ml', many(R.enough, 'wafer', 'wafers'), R.made === null ? 'no end' : R.made]; },
    goals: [
      { ask: 'There is batter in the bowl, and the loop does not go round even once.',
        hit: function (S, R) { return S.bowl > 0 && R.film.length === 1; },
        then: 'The test comes before the first wafer. It was false at once, so the body was skipped.',
        by: [{ test: 'enough', bowl: 10, ladle: 30 }] },
      { ask: 'A loop that never ends.',
        hit: function (S, R) { return R.count === 'never'; },
        then: 'The batter goes past 0 without being 0, so `batter != 0` never turns false.',
        by: [{ test: 'not', bowl: 100, ladle: 30 }] },
      { ask: 'The same test in two runs: once the program counts right, and once it does not.',
        hit: function (S, R, all) { return all.some(function (t) { return t.S.test === S.test && (t.R.count === 'right') !== (R.count === 'right'); }); },
        then: 'One right count does not prove that the test is right. Try a bowl that the ladle empties exactly, and one that it does not.',
        by: [{ test: 'any', bowl: 100, ladle: 30 }, { test: 'any', bowl: 100, ladle: 50 }] },
      { ask: 'One bowl and one ladle with which all four tests count right.',
        hit: function (S, R, all) {
          return Object.keys(TESTS).every(function (x) { return all.some(function (t) { return t.S.test === x && t.S.bowl === S.bowl && t.S.ladle === S.ladle && t.R.count === 'right'; }); });
        },
        then: 'Only an empty bowl does that. It is worth a try, but it cannot show which of the tests is the right one.',
        by: [{ test: 'any', bowl: 0, ladle: 25 }, { test: 'enough', bowl: 0, ladle: 25 }, { test: 'more', bowl: 0, ladle: 25 }, { test: 'not', bowl: 0, ladle: 25 }] }
    ],
    more: 'Think of something at home that runs out, such as rice or shampoo. Who notices that there is not enough for one more time, and is that before or after?',
    samples: function () {
      var out = [], b;
      Object.keys(TESTS).forEach(function (t) { [15, 25, 30, 40, 50].forEach(function (l) { for (b = 0; b <= FULL; b += 5) out.push({ test: t, bowl: b, ladle: l }); }); });
      return out;
    }
  };
  if (node) module.exports = LAB; else root.SSBD_LAB = LAB;
})(typeof window === 'undefined' ? globalThis : window);
