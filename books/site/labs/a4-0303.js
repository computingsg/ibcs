/* The lab of A4.3.3 (Blk 4 #03-03): where the line is drawn. The flat compares three votes of five with four votes of
   five. Here nine neighbours vote about 25 other sounds, so no setting of this lab is a question of the book.

   The votes were not made up: in tools/labs/a4_0303.py a real vote of the nine nearest sounds gives them, after 40, 200 and
   1,000 learned sounds. This file holds the lists: how many of the new sounds got 0, 1, 2 ... 9 votes for "person". */
(function (root) {
  'use strict';
  var node = typeof module !== 'undefined' && module.exports;
  var K = node ? require('../labkit.js') : root.SSBD_LABKIT.kit;
  var VOTES = {
    40: { person: [0, 0, 2, 0, 0, 1, 4, 0, 1, 2], pipe: [7, 4, 2, 0, 1, 0, 1, 0, 0, 0] },
    200: { person: [0, 0, 1, 0, 1, 0, 1, 2, 2, 3], pipe: [11, 0, 1, 2, 0, 0, 0, 1, 0, 0] },
    1000: { person: [0, 0, 0, 1, 0, 0, 1, 0, 2, 6], pipe: [10, 4, 0, 0, 0, 0, 1, 0, 0, 0] }
  };
  function sum(list) { return list.reduce(function (a, b) { return a + b; }, 0); }
  function run(S) {
    var v = VOTES[S.known], tp = sum(v.person.slice(S.need)), fp = sum(v.pipe.slice(S.need)), fn = sum(v.person) - tp, tn = sum(v.pipe) - fp;
    return { found: tp, accused: fp, missed: fn, peace: tn, right: tp + tn, precision: tp / (tp + fp), recall: tp / (tp + fn), accuracy: (tp + tn) / (tp + fp + fn + tn) };
  }
  function dec(x) { return K.num(Math.round(100 * x) / 100); }                      // two decimals, as on the pages

  // ---------- the picture: each sound stands over or under the number of its votes. The line cuts the sounds into four groups ----------
  var COL = 29, LEFT = 55, ROW = 14, TOP = 40, PERSONS = 3, PIPES = 6;              // two signs beside each other in a column
  function svg(tag, attrs, kids) {
    var e = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    (kids || []).forEach(function (c) { e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return e;
  }
  function picture(S, R, ui, kit) {
    var v = VOTES[S.known], axis = TOP + PERSONS * ROW + 15, foot = axis + 15 + PIPES * ROW + 4, end = LEFT + 10 * COL, line = LEFT + S.need * COL, out = [];
    function text(x, y, words, side, bad, soft) {
      var t = svg('text', { x: x, y: y, 'font-size': 13, 'text-anchor': side || 'start' }, [words]);
      if (bad || soft) t.style.fill = bad ? 'var(--notyet)' : 'var(--soft)';
      out.push(t);
    }
    function sign(kind, x, y, wrong) {
      var e = kind === 'person' ? svg('circle', { 'class': 'm-sign m-open', cx: x, cy: y, r: 4.9, 'stroke-width': 1.9 }) : svg('rect', { 'class': 'm-sign m-full', x: x - 4.9, y: y - 4.9, width: 9.8, height: 9.8 });
      if (wrong && kind === 'person') { e.style.stroke = 'var(--notyet)'; e.style.fill = 'var(--notyet-bg)'; } else if (wrong) e.style.fill = 'var(--notyet)';
      out.push(e);
    }
    out.push(svg('rect', { 'class': 'm-area', x: line, y: TOP - 6, width: end - line, height: foot - TOP + 6 }));
    [axis - 10, axis + 10].forEach(function (y) { out.push(svg('line', { 'class': 'm-grid', x1: LEFT, y1: y, x2: end, y2: y, 'stroke-width': 1 })); });
    text(LEFT, 11, 'Kaypoh says “pipe”'); text(end, 11, 'Kaypoh says “person”', 'end');
    sign('person', 6, axis - 22); text(15, axis - 17.5, 'person'); sign('pipe', 6, axis + 22); text(15, axis + 26.5, 'pipe');
    text(0, axis + 4.5, 'votes', 'start', false, true);
    for (var n = 0; n < 10; n++) {
      var mid = LEFT + (n + 0.5) * COL;
      text(mid, axis + 4.5, String(n), 'middle', false, n < S.need);
      ['person', 'pipe'].forEach(function (kind) {
        var many = v[kind][n], up = kind === 'person' ? -1 : 1, wrong = R && (kind === 'person' ? n < S.need : n >= S.need);
        for (var i = 0; i < many; i++) sign(kind, mid + (i === many - 1 && i % 2 === 0 ? 0 : i % 2 ? 6.6 : -6.6), axis + up * (22 + Math.floor(i / 2) * ROW), wrong);
      });
    }
    out.push(svg('line', { 'class': 'm-cut', x1: line, y1: TOP - 8, x2: line, y2: foot + 2, 'stroke-width': 3.2 }));
    [['missed', LEFT, 28, 'start', true], ['found', end, 28, 'end'], ['left in peace', LEFT, foot + 17, 'start'], ['accused wrongly', end, foot + 17, 'end', true]].forEach(function (c) {
      var n = R ? R[c[0].split(' ')[0] === 'left' ? 'peace' : c[0].split(' ')[0]] : null;      // before the run the four groups have only their names
      text(c[1], c[2], c[0] + ': ' + (R ? n : '?'), c[3], R && c[4] && n > 0, !R);
    });
    var told = ['person', 'pipe'].map(function (kind) {
      return (kind === 'person' ? 'Persons: ' : 'Pipes: ') + K.words(v[kind].map(function (many, n) { return many ? many + ' with ' + K.many(n, 'vote', 'votes') : ''; }).filter(Boolean)) + '.';
    }).join(' ');
    var e = svg('svg', { viewBox: '0 0 ' + (end + 3) + ' ' + (foot + 22), role: 'img', 'aria-label': 'The 25 new sounds, by their votes for “person”. ' + told + ' Kaypoh says “person” from ' + K.many(S.need, 'vote', 'votes') + ' on.' }, out);
    e.style.width = '100%'; e.style.minWidth = '17rem'; e.style.maxWidth = '27rem'; e.style.display = 'block';
    return [ui.el('p', 'cap', 'The 25 new sounds, by their votes for “person”'), kit.frame(ui.el('div', 'm-pic', e), 'The 25 new sounds and the line', 'votes')];
  }

  var LAB = {
    code: 'A4.3.3', name: 'Lab: where to draw the line', title: 'Where do you draw the line?',
    how: 'Kaypoh is a box on the ceiling. It counts knocks at night and says who made them: a person, or a pipe. For each of 25 new sounds the nine nearest sounds that it has learned vote, and you know who really made it. Choose how many votes it takes before Kaypoh says “person”.',
    start: { need: 5, known: 40 },
    controls: [
      { c: 'need', is: 'dial', label: 'Votes needed for “person”', min: 1, max: 9, says: function (v) { return v + ' of 9'; } },
      { c: 'known', is: 'pick', label: 'Kaypoh has learned', options: [[40, '40 sounds'], [200, '200'], [1000, '1,000']] }
    ],
    run: run,
    ask: function () {
      return { q: 'Which is higher now: precision (how many of its “person” answers are true), or recall (how many of the persons it finds)?',
        options: [['precision', 'Precision'], ['recall', 'Recall'], ['equal', 'They are equal']] };
    },
    of: function (R) { return R.accused === R.missed ? 'equal' : R.accused < R.missed ? 'precision' : 'recall'; },
    before: function (S, ui, kit) { return picture(S, null, ui, kit); },
    after: function (S, R, ui, kit) {
      var said = R.found + R.accused, persons = R.found + R.missed;
      return [ui.el('div', 'labcols', [
        ui.el('div', 'labcol', picture(S, R, ui, kit)),
        ui.el('div', 'labcol', ui.block({ t: 'ml', items: [{ p: 'matrix', yes: 'person', no: 'pipe', left: 'it was', top: 'Kaypoh said', tp: R.found, fn: R.missed, fp: R.accused, tn: R.peace, sums: true, names: true }] }))]),
      kit.bars([
        { name: 'precision', v: R.precision, says: R.found + ' ÷ ' + said + ' = ' + dec(R.precision) },
        { name: 'recall', v: R.recall, says: R.found + ' ÷ ' + persons + ' = ' + dec(R.recall) },
        { name: 'accuracy', v: R.accuracy, says: R.right + ' ÷ 25 = ' + dec(R.accuracy), k: 2 }], 1)];
    },
    say: function (S, R) {
      var p = dec(R.precision), r = dec(R.recall);
      if (R.accused === R.missed) return 'Both are **' + p + '**. There are as many mistakes of one kind as of the other: ' + R.accused + ' accused wrongly and ' + R.missed + ' missed.';
      var accused = R.accused === 1 ? 'the one accused wrongly pulls precision down' : 'the ' + R.accused + ' accused wrongly pull precision down';
      var missed = R.missed === 1 ? 'the one missed pulls recall down' : 'the ' + R.missed + ' missed pull recall down';
      return (R.accused < R.missed ? '**Precision** is higher: it is ' + p + ', and recall is ' + r : '**Recall** is higher: it is ' + r + ', and precision is ' + p) + '. '
        + (!R.accused ? 'Nobody is accused wrongly, and ' + missed : !R.missed ? 'Nobody is missed, and ' + accused : accused.charAt(0).toUpperCase() + accused.slice(1) + ', and ' + missed) + '.';
    },
    head: ['learned', 'votes needed', 'found', 'missed', 'accused wrongly', 'right of 25', 'precision', 'recall'],
    row: function (S, R) { return [K.num(S.known), S.need, R.found, R.missed, R.accused, R.right, dec(R.precision), dec(R.recall)]; },
    goals: [
      { ask: 'Miss nobody: you want to know about every person who knocks at night.',
        hit: function (S, R) { return R.missed === 0; },
        then: 'Recall is 1 now. With these votes that has a price: somebody is accused wrongly.',
        by: [{ need: 2, known: 40 }] },
      { ask: 'Accuse nobody wrongly: the Auntie upstairs was scolded for years for knocks that were not hers.',
        hit: function (S, R) { return R.accused === 0; },
        then: 'Precision is 1 now, and some persons are missed. With these votes nobody can have both.',
        by: [{ need: 7, known: 40 }] },
      { ask: 'Find two lines for the same Kaypoh with equally many right answers, but different mistakes.',
        hit: function (S, R, all) { return all.some(function (t) { return t.S.known === S.known && t.R.right === R.right && t.R.accused !== R.accused; }); },
        then: 'Accuracy is the same both times. It counts the mistakes, and it does not say who has to live with them.',
        by: [{ need: 2, known: 40 }, { need: 6, known: 40 }] },
      { ask: 'Miss fewer persons than in an earlier try, and accuse fewer wrongly as well.',
        hit: function (S, R, all) { return all.some(function (t) { return R.missed < t.R.missed && R.accused < t.R.accused; }); },
        then: 'Moving the line only trades one mistake for the other. For fewer of both, Kaypoh had to learn more sounds.',
        by: [{ need: 3, known: 40 }, { need: 5, known: 1000 }] },
      { ask: 'Ask for one vote more, and get a lower precision from the same Kaypoh.',
        hit: function (S, R, all) { return all.some(function (t) { return t.S.known === S.known && (S.need === t.S.need + 1 && R.precision < t.R.precision || t.S.need === S.need + 1 && t.R.precision < R.precision); }); },
        then: 'This step lost one person and no pipe. When more votes are needed, recall never rises. Precision often does, but it can fall, too.',
        by: [{ need: 5, known: 40 }, { need: 6, known: 40 }] }
    ],
    more: 'The sliding door of a shop opens when somebody walks up to it. Shall it also open for people who only walk past, or let somebody stand in front of closed glass now and then? Where would you draw the line, and would the owner say the same?',
    samples: function () {
      var out = [];
      [40, 200, 1000].forEach(function (known) { for (var need = 1; need < 10; need++) out.push({ need: need, known: known }); });
      return out;
    }
  };
  if (node) module.exports = LAB; else root.SSBD_LAB = LAB;
})(typeof window === 'undefined' ? globalThis : window);
