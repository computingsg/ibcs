/* The lab of A1.3.6 (Blk 1 #03-06): left, left, stop. The walk of the flat with a caller who lets small errors be, and with a
   runner who brings each call late. The pages have a runner who is one whistle late and walks that start in lane 7, so this lab has
   neither. */
(function (root) {
  'use strict';
  var node = typeof module !== 'undefined' && module.exports;
  var K = node ? require('../labkit.js') : root.SSBD_LABKIT.kit, many = K.many;
  var BELL = 5, LANES = 9, LAST = 24;

  // whistle by whistle. The caller begins when the player is `band` lanes off, and goes on until the reading is 5
  function run(S) {
    var lanes = [S.start], calls = [], heard = [], calling = false, far = Math.abs(S.start - BELL), side = S.start > BELL ? 1 : -1;
    for (var t = 0; t < LAST; t++) {
      var off = lanes[t] - BELL;
      calling = off !== 0 && (calling || Math.abs(off) >= S.band);
      calls.push(calling ? (off > 0 ? -1 : 1) : 0);
      heard.push(t >= S.late ? calls[t - S.late] : 0);
      lanes.push(lanes[t] + heard[t]);
    }
    // the end, without playing on: the calls that are on their way at lane 5 take the player `late` lanes past it, and if that is far
    // enough for this caller, it all begins again from there
    var R = { lanes: lanes, calls: calls, heard: heard, count: calls.filter(Boolean).length };
    if (far < S.band) { R.end = 'beside'; R.low = R.high = S.start; }
    else if (S.late >= S.band) { R.end = 'swing'; R.low = BELL - S.late; R.high = BELL + S.late; }
    else { R.end = S.late ? 'beside' : 'five'; R.low = R.high = BELL - side * S.late; }
    return R;
  }
  function called(S) { return Math.abs(S.start - BELL) >= S.band; }
  function off(S) { return many(S.band, 'lane', 'lanes'); }
  function rule(S) {
    return 'This caller is silent until the player is **' + off(S) + '** off. Then the caller calls one lane at every whistle, until the player is in lane 5. '
      + (S.late ? 'The call of whistle 1 reaches the player at whistle ' + (1 + S.late) + '.' : 'The player hears each call at once.');
  }

  // ---------- the court from above, as in the flat: the lanes lie across, and the whistles go to the right ----------
  function court(S, R, ui, kit) {
    var SVG = 'http://www.w3.org/2000/svg', el = ui.el, add = ui.add, t, l;
    var small = root.innerWidth < 600, W = small ? 11 : 20, H = small ? 16 : 20, NAMES = small ? 3.3 : 6.2;   // on a phone the whole walk is seen at once. One whistle and one lane in pixels, and the width of the names in rem
    function s(tag, attrs, look) { var e = document.createElementNS(SVG, tag), k; for (k in attrs) e.setAttribute(k, attrs[k]); for (k in look) e.style[k] = look[k]; return e; }
    function x(i) { return (i + 0.5) * W; }
    function y(lane) { return (lane - 0.5) * H; }
    var wide = (LAST + 1) * W, high = LANES * H, pic = s('svg', { viewBox: '0 0 ' + (wide + 26) + ' ' + high, role: 'img' }, { display: 'block', width: (wide + 26) / 16 + 'rem', height: high / 16 + 'rem' });
    pic.setAttribute('aria-label', R ? 'The lane of the player at the start and after each whistle: ' + R.lanes.join(', ') : 'The player stands in lane ' + S.start + ', and the bell is at the end of lane 5.');
    pic.appendChild(s('rect', { x: 0, y: 0, width: wide, height: high }, { fill: 'var(--card)' }));
    pic.appendChild(s('rect', { x: 0, y: (BELL - S.band) * H, width: wide, height: (2 * S.band - 1) * H }, { fill: 'var(--tint)' }));
    for (l = 1; l < LANES; l++) pic.appendChild(s('line', { x1: 0, x2: wide, y1: l * H, y2: l * H }, { stroke: 'var(--rule)', strokeWidth: '1' }));
    for (t = 1; t <= LAST; t++) pic.appendChild(s('line', { x1: t * W, x2: t * W, y1: 0, y2: high }, { stroke: 'var(--rule)', strokeWidth: '1' }));
    pic.appendChild(s('line', { x1: 0, x2: wide, y1: y(BELL), y2: y(BELL) }, { stroke: 'var(--ink)', strokeWidth: '1', strokeDasharray: '2 5' }));
    pic.appendChild(s('rect', { x: 0.75, y: 0.75, width: wide - 1.5, height: high - 1.5 }, { fill: 'none', stroke: 'var(--ink)', strokeWidth: '1.5' }));
    pic.appendChild(s('path', { d: 'M1 16C5 12 2 2 10 2C18 2 15 12 19 16Z', transform: 'translate(' + (wide + 5) + ' ' + (y(BELL) - 11) + ')' }, { fill: 'var(--lit)', stroke: 'var(--ink)', strokeWidth: '1.3' }));
    pic.appendChild(s('circle', { cx: wide + 15, cy: y(BELL) + 7.5, r: 2.2 }, { fill: 'var(--ink)' }));
    var walk = R ? R.lanes : [S.start];
    pic.appendChild(s('polyline', { points: walk.map(function (lane, i) { return x(i) + ',' + y(lane); }).join(' ') }, { fill: 'none', stroke: 'var(--deep)', strokeWidth: '2.5', strokeLinejoin: 'round' }));
    walk.forEach(function (lane, i) { pic.appendChild(s('circle', { cx: x(i), cy: y(lane), r: (i ? 4 : 5.5) - (small ? 1 : 0) }, { fill: i ? 'var(--deep)' : 'var(--card)', stroke: 'var(--deep)', strokeWidth: i ? '0' : '2.5' })); });

    function cell(tag, text, cls) { var c = el(tag, cls || '', text || ''); c.style.width = c.style.minWidth = '0'; return c; }   // the columns have their width from <col>
    var cols = [NAMES];
    for (t = 0; t <= LAST; t++) cols.push(W / 16);
    cols.push(26 / 16);
    var head = [cell('th', small ? '' : 'whistle')];
    head[0].style.textAlign = 'left';
    for (t = 0; t <= LAST; t++) { // on a phone every fourth number, which may be wider than its column
      var num = el('span', '', small && t % 4 ? '' : String(t));
      if (small) { num.style.margin = '0 -1rem'; num.style.whiteSpace = 'nowrap'; }
      head.push(cell('th', num));
    }
    head.push(cell('td'));
    head[head.length - 1].style.border = '0';
    head.forEach(function (h) { if (h.tagName === 'TH') h.scope = 'col'; });
    var names = el('div');
    for (l = 1; l <= LANES; l++) { var n = el('div', '', l === BELL ? el('b', '', 'lane ' + l) : 'lane ' + l); n.style.height = n.style.lineHeight = H / 16 + 'rem'; if (small) n.style.fontSize = '0.8rem'; add(names, n); }
    var hold = cell('td', pic); hold.colSpan = LAST + 2; hold.style.border = '0'; hold.style.height = 'auto';
    function words(name, list, late) { // L, R, or a dot for silence. A call that is out of date when it arrives is marked
      var th = cell('th', name); th.scope = 'row';
      var cells = [th, cell('td')];
      for (t = 0; t < LAST; t++) cells.push(R ? cell('td', list[t] ? (list[t] < 0 ? 'L' : 'R') : '\u00B7', late && list[t] && list[t] !== R.calls[t] ? 'k-w' : '') : cell('td'));
      return el('tr', '', cells);
    }
    var side = cell('th', names); side.scope = 'row';
    var table = el('table', 'labgrid', [el('colgroup', '', cols.map(function (c) { var e = el('col'); e.style.width = c + 'rem'; return e; })), el('thead', '', el('tr', '', head)), el('tbody', '', [el('tr', '', [side, hold]), words(small ? 'calls' : 'caller calls', R && R.calls), words(small ? 'hears' : 'player hears', R && R.heard, true)])]);
    table.style.tableLayout = 'fixed';
    if (small) table.style.fontSize = '0.74rem';
    table.style.width = cols.reduce(function (a, b) { return a + b; }, 0) + 'rem';
    return kit.frame(table, 'The court from above, and the calls', 'court');
  }

  var LAB = {
    code: 'A1.3.6', name: 'Lab: left, left, stop!', title: 'Left, left, stop!',
    how: 'A player with a blindfold walks to a bell at the end of lane 5, one step forward at every whistle. Nothing pushes the player this time. A caller sees the lane and calls “left” or “right”, but a runner may bring each call late. Change the caller and the runner, and say how the walk ends.',
    start: { late: 0, band: 1, start: 8 },
    controls: [
      { c: 'late', is: 'pick', label: 'Each call is late by this many whistles', options: [[0, '0'], [2, '2'], [3, '3']] },
      { c: 'band', is: 'dial', label: 'The caller begins when the player is off by', min: 1, max: 4, says: function (v) { return many(v, 'lane', 'lanes'); } },
      { c: 'start', is: 'pick', label: 'The player starts in lane', options: [[1, '1'], [4, '4'], [6, '6'], [8, '8']] }
    ],
    run: run,
    ask: function () { return { q: 'How does the walk end?', options: [['five', 'The player stays in lane 5'], ['beside', 'The player stays in another lane'], ['swing', 'The player keeps swinging']] }; },
    of: function (R) { return R.end; },
    before: function (S, ui, kit) { return [ui.el('p', '', ui.rich(rule(S))), court(S, null, ui, kit), ui.el('p', 'soft', 'The tinted lanes: there this caller does not begin to call.')]; },
    after: function (S, R, ui, kit) { return [ui.el('p', '', ui.rich(rule(S))), court(S, R, ui, kit), ui.el('p', 'soft', 'The tinted lanes: there this caller does not begin to call.' + (S.late && R.count ? ' Marked letters: the call is out of date when it arrives.' : ''))]; },
    say: function (S, R) {
      var far = Math.abs(S.start - BELL);
      if (!called(S)) return 'The player starts ' + many(far, 'lane', 'lanes') + ' off, and this caller says nothing before it is ' + S.band + '. So nobody calls, and the player stays in **lane ' + S.start + '**.';
      if (!S.late) return 'Each call is heard at once, so the caller sees what it has done before the next one. ' + (far === 1 ? '1 call brings' : far + ' calls bring') + ' the player to **lane 5**, and there the caller falls silent.';
      var past = S.start > BELL ? BELL - S.late : BELL + S.late, way = 'When the player comes to lane 5, ' + S.late + ' calls are still on their way. They take the player on to lane ' + past + '. ';
      if (R.end === 'swing') return way + 'That is far enough for this caller to call again, and on the other side the same thing happens. So the walk swings between **lanes ' + R.low + ' and ' + R.high + '**, for as long as the game goes on.';
      return way + 'That is ' + S.late + ' lanes off, and this caller says nothing before it is ' + S.band + '. So the player stays in **lane ' + past + '**.';
    },
    head: ['whistles late', 'caller begins at', 'start', 'calls in 24 whistles', 'at the end'],
    row: function (S, R) { return [S.late, off(S), 'lane ' + S.start, R.count, R.low === R.high ? 'lane ' + R.low : 'lanes ' + R.low + ' to ' + R.high].map(function (c) { return String(c).replace(/ /g, '\u00A0'); }); },
    goals: [
      { ask: 'A player who keeps swinging from side to side.',
        hit: function (S, R) { return R.end === 'swing'; },
        then: 'This caller sees too late what the calls have done. They take the player past lane 5, and it begins again from the other side.',
        by: [{ late: 2, band: 1, start: 8 }] },
      { ask: 'Nobody calls, and the player is not in lane 5.',
        hit: function (S, R) { return !R.count; },
        then: 'For this caller the player is near enough. That is the price of patience: the error stays.',
        by: [{ late: 0, band: 2, start: 6 }] },
      { ask: 'Two walks in which only the caller is different. One player keeps swinging, and the other one stays in a lane after at least one call.',
        hit: function (S, R, all) { return R.count > 0 && S.late > 0 && all.some(function (t) { return t.S.late === S.late && t.S.start === S.start && t.R.count > 0 && (t.R.end === 'swing') !== (R.end === 'swing'); }); },
        then: 'With the more patient caller there is no swing. That player goes past lane 5 too, but not far enough for a new call.',
        by: [{ late: 2, band: 1, start: 8 }, { late: 2, band: 3, start: 8 }] },
      { ask: 'Two players who start in different lanes, and then swing between the same two lanes.',
        hit: function (S, R, all) { return R.end === 'swing' && all.some(function (t) { return t.R.end === 'swing' && t.S.start !== S.start && t.R.low === R.low; }); },
        then: 'How far the player swings does not come from the start. It comes from the runner: 2 lanes to each side when a call is 2 whistles late, and 3 when it is 3.',
        by: [{ late: 2, band: 1, start: 8 }, { late: 2, band: 1, start: 4 }] },
      { ask: 'Calls that come 3 whistles late, and a player who stays in a lane after them.',
        hit: function (S, R) { return S.late === 3 && R.count > 0 && R.end !== 'swing'; },
        then: 'That takes a caller who waits until it is 4 lanes: one more than the 3 whistles. The player stays 3 lanes off.',
        by: [{ late: 3, band: 4, start: 1 }] }
    ],
    more: 'Think of something that answers late: an oven, an air conditioner, a friend who reads messages once a day. When do you try again, and when do you wait?',
    samples: function () {
      var out = [];
      [0, 2, 3].forEach(function (late) { [1, 2, 3, 4].forEach(function (band) { [1, 4, 6, 8].forEach(function (start) { out.push({ late: late, band: band, start: start }); }); }); });
      return out;
    }
  };
  if (node) module.exports = LAB; else root.SSBD_LAB = LAB;
})(typeof window === 'undefined' ? globalThis : window);
