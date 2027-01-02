/* The lab of B1.1.4 (playground 4): three charts to test. The block of the unit gets its new paint, and a notice says when
   the painters come to each flat. Three charts draw the notice, and each has one fault: a wrong word, a wrong sign, an
   arrow that leads to the wrong box. None of these charts is on a page. site/chart.js walks them and draws them. */
(function (root) {
  'use strict';
  var node = typeof module !== 'undefined' && module.exports;
  var K = node ? require('../labkit.js') : root.SSBD_LABKIT.kit, CHART = node ? require('../chart.js') : root.SSBD_CHART;

  // the notice as a chart without a fault. A box is [column, row, kind, words], an arrow [from, to, label, way]
  var RIGHT = {
    n: {
      1: [0, 0, 'end', 'START'], 2: [0, 1, 'io', 'INPUT floor, flat'], 3: [0, 2, 'ask', 'floor \u2264 6 ?'], 4: [0, 3, 'box', 'day \u2190 "Mon"'],
      5: [2.9, 2, 'ask', 'floor \u2264 11 ?'], 6: [2.9, 3, 'box', 'day \u2190 "Tue"'], 7: [5.5, 3, 'box', 'day \u2190 "Wed"'],
      8: [0, 4, 'ask', 'flat \u2264 4 ?'], 9: [0, 5, 'box', 'time \u2190 "9 am"'], 10: [2.9, 5, 'box', 'time \u2190 "2 pm"'],
      11: [0, 6, 'io', 'OUTPUT day, time'], 12: [0, 7, 'end', 'END']
    },
    e: [
      ['1', '2', ''], ['2', '3', ''], ['3', '4', 'yes'], ['3', '5', 'no'], ['5', '6', 'yes'], ['5', '7', 'no', { via: [[5.5, 2]] }],
      ['4', '8', ''], ['6', '8', '', { via: [[2.9, 3.5]], join: [0, 3.5] }], ['7', '8', '', { via: [[5.5, 3.5]], join: [2.9, 3.5] }],
      ['8', '9', 'yes'], ['8', '10', 'no', { via: [[2.9, 4]] }], ['9', '11', ''], ['10', '11', '', { via: [[2.9, 5.5]], join: [0, 5.5] }], ['11', '12', '']
    ],
    gap: { 3: 4.8, 5: 4.8 }
  };
  var CHARTS = {
    1: CHART.withBox(RIGHT, '7', 'day \u2190 "Tue"'),
    2: CHART.withBox(RIGHT, '8', 'flat < 4 ?'),
    3: CHART.withArrow(RIGHT, ['4', '8', ''], ['4', '9', '', { via: [[-1.75, 3], [-1.75, 5]] }])
  };
  // where the fault stands. A learner reads it only after a try that shows it
  var WHERE = { 1: 'box 7 sets the day to Tue', 2: '4 < 4 is false, so box 8 sends flat 4 to box 10', 3: 'the arrow from box 4 leads past box 8, the question about the flat' };
  function notice(S) { return (S.floor <= 6 ? 'Mon' : S.floor <= 11 ? 'Tue' : 'Wed') + ', ' + (S.flat <= 4 ? '9 am' : '2 pm'); }
  function run(S) {
    var w = CHART.walk(CHARTS[S.chart], [S.floor, S.flat]);
    return { path: CHART.path(w), said: w.outputs[0], due: notice(S) };
  }

  // ---------- which arrows did a try walk? An arrow is its place in the list of the chart ----------
  function arrows(S, R) {
    return R.path.slice(1).map(function (to, i) { var at = -1; CHARTS[S.chart].e.forEach(function (e, n) { if (e[0] === R.path[i] && e[1] === to) at = n; }); return at; });
  }
  function unit(S) { return '#' + ('0' + S.floor).slice(-2) + '-0' + S.flat; }
  function fits(R) { return R.said === R.due; }
  function bound(t) { return t.replace(' am', '\u00a0am').replace(' pm', '\u00a0pm'); }   // in a narrow table 9 am stays on one line
  function three(S, all) { // the last three tries, if they are of this chart and walk every arrow of it
    var last = all.slice(-3), seen = {};
    if (last.length < 3 || last.some(function (t) { return t.S.chart !== S.chart; })) return null;
    last.forEach(function (t) { arrows(t.S, t.R).forEach(function (a) { seen[a] = true; }); });
    return Object.keys(seen).length === CHARTS[S.chart].e.length ? last : null;
  }

  // ---------- the picture: the chart with the arrows that were walked, and the notice ----------
  // the whole way of an arrow, also the part that it shares with the arrow on which it ends, and the tips on that way
  function whole(d, L, i) {
    var pts = L.routes[i].pts, tips = [i], end = pts[pts.length - 1], j, k, p, q, rest;
    function between(a, b, c) { return Math.min(a, b) - 0.05 <= c && c <= Math.max(a, b) + 0.05; }
    if (!(d.e[i][3] && d.e[i][3].join)) return { pts: pts, tips: tips };
    for (j = 0; j < d.e.length; j++) for (k = 1; j !== i && d.e[j][1] === d.e[i][1] && k < L.routes[j].pts.length; k++) {
      p = L.routes[j].pts[k - 1]; q = L.routes[j].pts[k];
      if (between(p[0], q[0], end[0]) && between(p[1], q[1], end[1])) { rest = whole(d, L, j); return { pts: pts.concat(rest.pts.slice(k)), tips: tips.concat(rest.tips) }; }
    }
    return { pts: pts, tips: tips };
  }
  function picture(S, R, ui, kit) {
    var d = CHARTS[S.chart], now = R ? arrows(S, R) : [], box = ui.block({ t: 'chart', charts: [{ d: d, cap: 'Chart ' + S.chart }] }), pic = box.querySelector('svg.fc');
    var L = CHART.place(d, { numbers: true }), tips = pic.querySelectorAll('.fc-tip'), first = tips[tips.length - 1], left;
    if (!document.querySelector('.labbox .tries')) kit.walked = {};          // no try in the table: nobody has walked yet
    var was = kit.walked[S.chart] = kit.walked[S.chart] || {};
    now.forEach(function (i) { was[i] = true; });
    function trace(i, look) {
      var w = whole(d, L, i), line = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
      line.setAttribute('class', 'fc-line ' + look);
      line.setAttribute('points', w.pts.map(function (p) { return (p[0] - L.x0).toFixed(2) + ',' + (p[1] - L.y0).toFixed(2); }).join(' '));
      pic.insertBefore(line, first.nextSibling);
      first = line;
      w.tips.forEach(function (t) { tips[t].classList.add(look); });
    }
    Object.keys(was).forEach(function (i) { trace(Number(i), 'was'); });
    now.forEach(function (i) { trace(i, 'now'); });
    left = d.e.filter(function (e, i) { return !was[i]; }).sort(function (a, b) { return a[0] - b[0]; }).map(function (e) { return e[0] + (e[2] ? ' (' + e[2] + ')' : ''); });
    return ui.el('div', 'lab-b1-0104', [
      ui.el('div', 'side', [ui.el('p', 'cap', 'The notice'), ui.el('div', 'both', [
        ui.block({ t: 'table', head: ['floors', 'day'], rows: [['1 to 6', 'Mon'], ['7 to 11', 'Tue'], ['12', 'Wed']] }),
        ui.block({ t: 'table', head: ['flats', 'time'], rows: [['1 to 4', '9 am'], ['5 to 8', '2 pm']] })])]),
      ui.el('div', 'side', [box, ui.el('p', 'soft', left.length === d.e.length ? 'No try has walked through this chart yet.' : left.length ? 'Dashed, because no try has walked there yet: ' + (left.length === 1 ? 'the arrow that leaves box ' : 'the arrows that leave boxes ') + K.words(left) + '.' : 'Every arrow of this chart has been walked.')])]);
  }

  var LAB = {
    code: 'B1.1.4', name: 'Lab: three charts to test', title: 'Three charts to test',
    how: 'Blk 15 gets its new coat of paint, and a notice says when the painters come to each flat. Three people drew the notice as a flowchart, and every chart has one fault. Choose a flat (#03-02 is flat 2 on floor 3) and a chart. Will this try show the fault?',
    start: { floor: 3, flat: 2, chart: 1 },
    controls: [
      { c: 'floor', is: 'dial', label: 'Floor', min: 1, max: 12 },
      { c: 'flat', is: 'dial', label: 'Flat on this floor', min: 1, max: 8 },
      { c: 'chart', is: 'pick', label: 'Chart', options: [[1, '1'], [2, '2'], [3, '3']] }
    ],
    run: run,
    ask: function (S) { return { q: 'Will ' + unit(S) + ' show the fault of chart ' + S.chart + ', or hide it?', options: [['show', 'show it'], ['hide', 'hide it']] }; },
    of: function (R) { return fits(R) ? 'hide' : 'show'; },
    before: function (S, ui, kit) { return [picture(S, null, ui, kit)]; },
    after: function (S, R, ui, kit) { return [picture(S, R, ui, kit)]; },
    say: function (S, R) {
      return fits(R) ? 'For ' + unit(S) + ' the chart says **' + R.said + '**, and so does the notice. This try hides the fault.'
        : 'For ' + unit(S) + ' the chart says **' + R.said + '**, and the notice says **' + R.due + '**. This try shows the fault: ' + WHERE[S.chart] + '.';
    },
    head: ['try', 'path, boxes 3 to 10', 'chart says', 'notice says'],
    row: function (S, R) { return ['chart\u00a0' + S.chart + ', ' + unit(S), R.path.slice(2, -2).join('\u00a0'), bound(R.said), bound(R.due)]; },
    goals: [
      { ask: 'A flat that shows the fault of chart 1.',
        hit: function (S, R) { return S.chart === 1 && !fits(R); },
        then: 'Only the 8 flats of floor 12 walk through box 7. The other 88 flats of the block hide this fault.',
        by: [{ floor: 12, flat: 2, chart: 1 }] },
      { ask: 'Every arrow of one chart walked, in three tries one after the other.',
        hit: function (S, R, all) { return !!three(S, all); },
        then: 'Three boxes set the day, and a try walks through only one of them. So fewer than three tries can never be enough here.',
        by: [{ floor: 2, flat: 3, chart: 1 }, { floor: 9, flat: 7, chart: 1 }, { floor: 12, flat: 1, chart: 1 }] },
      { ask: 'Every arrow of one chart walked in three tries one after the other, and all three hide the fault.',
        hit: function (S, R, all) { var last = three(S, all); return !!last && last.every(function (t) { return fits(t.R); }); },
        then: 'So it is not enough to walk every arrow. The fault waits for other numbers.',
        by: [{ floor: 2, flat: 3, chart: 2 }, { floor: 9, flat: 7, chart: 2 }, { floor: 12, flat: 1, chart: 2 }] },
      { ask: 'Two tries with the same path through one chart: one shows the fault, the other hides it.',
        hit: function (S, R, all) { return all.some(function (t) { return t.S.chart === S.chart && fits(t.R) !== fits(R) && K.sameList(t.R.path, R.path); }); },
        then: 'Only the numbers differ. So try the last number before each change in the notice and the first one after it, such as flat 4 and flat 5.',
        by: [{ floor: 8, flat: 6, chart: 2 }, { floor: 8, flat: 4, chart: 2 }] }
    ],
    more: 'Think of a machine that you use every week, such as a lift or a ticket gate. Which of its arrows has perhaps nobody ever walked?',
    samples: function () {
      var out = [], f, u, c;
      for (c = 1; c <= 3; c++) for (f = 1; f <= 12; f++) for (u = 1; u <= 8; u++) out.push({ floor: f, flat: u, chart: c });
      return out;
    }
  };
  if (node) module.exports = LAB; else root.SSBD_LAB = LAB;
})(typeof window === 'undefined' ? globalThis : window);
