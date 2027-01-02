/* The lab of A4.3.9 (Blk 4 #03-09): a window that slides. The pictures of Kaypoh, 7 dots wide and 5 high, and two
   windows that the pages do not have: one for a line that rises, one for a line that falls. The pages use the upright and
   the level one, so no setting of this lab is a question of the book. */
(function (root) {
  'use strict';
  var node = typeof module !== 'undefined' && module.exports;
  var K = node ? require('../labkit.js') : root.SSBD_LABKIT.kit, many = K.many, shown = K.shown;
  var HIGH = 5, WIDE = 7, UP = 3, ALONG = 5;            // the picture, and the map: the places where a window of 3 by 3 can lie
  var WINDOWS = { up: [[-1, -1, 2], [-1, 2, -1], [2, -1, -1]], down: [[2, -1, -1], [-1, 2, -1], [-1, -1, 2]] };
  var NAMES = { up: 'a rising line', down: 'a falling line' }, EMPTY = '.......';

  // the numbers of the window that lie on black dots when its corner is at row r, column c (from 0)
  function under(S, r, c) {
    var out = [];
    WINDOWS[S.win].forEach(function (line, i) { line.forEach(function (w, j) { if (S.pic[(r + i) * WIDE + c + j]) out.push(w); }); });
    return out;
  }
  // from every black dot to the places that it counts for: there it adds the number that lies on it.
  // The largest number of a map is never below 0: no picture of 5 by 7 dots makes all fifteen sums negative
  function run(S) {
    var w = WINDOWS[S.win], map = [], where = [], dots = 0, most, best, r, c;
    for (r = 0; r < UP; r++) map.push([0, 0, 0, 0, 0]);
    S.pic.forEach(function (on, at) {
      if (!on) return;
      dots++;
      w.forEach(function (line, i) { line.forEach(function (v, j) { var y = Math.floor(at / WIDE) - i, x = at % WIDE - j; if (y >= 0 && y < UP && x >= 0 && x < ALONG) map[y][x] += v; }); });
    });
    most = Math.max.apply(null, map.map(function (line) { return Math.max.apply(null, line); }));
    for (r = 0; r < UP; r++) for (c = 0; c < ALONG; c++) if (map[r][c] === most) where.push([r, c]);
    best = under(S, where[0][0], where[0][1]);
    return { map: map, most: most, where: where, dots: dots, on: best.filter(function (v) { return v > 0; }).length, beside: best.filter(function (v) { return v < 0; }).length };
  }

  // the same dots, moved by some rows and columns. null if one of them would fall off the picture
  function moved(pic, down, right) {
    var out = pic.map(function () { return 0; }), all = true;
    pic.forEach(function (on, at) {
      var y = Math.floor(at / WIDE) + down, x = at % WIDE + right;
      if (on && y >= 0 && y < HIGH && x >= 0 && x < WIDE) out[y * WIDE + x] = 1; else if (on) all = false;
    });
    return all ? out : null;
  }
  function elsewhere(a, b) { // are these the same dots at another place?
    var y, x, m;
    for (y = 1 - HIGH; y < HIGH; y++) for (x = 1 - WIDE; x < WIDE; x++) if (y || x) { m = moved(a, y, x); if (m && K.sameList(m, b)) return true; }
    return false;
  }
  function apart(a, b) { return a.filter(function (on, i) { return on !== b[i]; }).length; }   // in how many dots do two pictures differ?
  function place(w) { return 'row ' + (w[0] + 1) + ', column ' + (w[1] + 1); }
  function sum(list) { // 2 + 2 − 1 = 3
    var total = list.reduce(function (t, v) { return t + v; }, 0);
    if (!list.length) return 'no black dot lies under the filter, so the sum is **0**';
    return list.map(function (v, i) { return i === 0 ? shown(v) : (v < 0 ? K.MINUS : '+') + ' ' + Math.abs(v); }).join(' ') + (list.length > 1 ? ' = **' + shown(total) + '**' : '');
  }
  function dots() { // a picture from rows such as '..#....'
    return [].slice.call(arguments).join('').split('').map(function (c) { return c === '#' ? 1 : 0; });
  }

  // ---------- the window on the picture that is tapped, and the map under it. Before the run the map is empty ----------
  // The kit draws the picture, a grid of cells to tap. Here it gets the frame of the window, and buttons that move all its dots
  function dress(S, ui, kit) {
    var box = document.querySelector('.ctrl [data-c="pic"]'), arrows = [['\u2190', 0, -1, 'to the left'], ['\u2192', 0, 1, 'to the right'], ['\u2191', -1, 0, 'up'], ['\u2193', 1, 0, 'down']], line;
    if (!box.querySelector('.frame')) {
      box.classList.add('lab-a4-0309');
      ui.add(box.querySelector('.taps'), ui.el('div', 'frame'));
      line = ui.el('div', 'seg', ui.el('span', 'seglab', 'Move all dots'));
      arrows.forEach(function (a) {
        var b = kit.button('btn ghost small one', a[0], function () { var to = b.to(); if (to) kit.set('pic', to); });
        b.to = function () { return S.pic.some(Boolean) ? moved(S.pic, a[1], a[2]) : null; };
        b.className += ' move';
        b.setAttribute('aria-label', 'Move all dots ' + a[3]);
        ui.add(line, b);
      });
      ui.add(box, ui.add(line, kit.button('btn link', 'Wipe', function () { kit.set('pic', dots(EMPTY, EMPTY, EMPTY, EMPTY, EMPTY)); })));
    }
    [].forEach.call(box.querySelectorAll('.move'), function (b) { b.setAttribute('aria-disabled', b.to() ? 'false' : 'true'); });   // not disabled: the keyboard would lose its place
    return box;
  }
  function sheet(S, R, ui, kit) {
    var el = ui.el, add = ui.add, w = WINDOWS[S.win], box = dress(S, ui, kit), cells = box.querySelectorAll('[data-tap]'), frame = box.querySelector('.frame'), keys = [], told = el('p', 'told'), map = el('div', 'map');
    told.setAttribute('role', 'status');
    function lay(r, c) { // the window on one place of the picture
      var list = under(S, r, c);
      [].forEach.call(cells, function (d, at) {
        var y = Math.floor(at / WIDE) - r, x = at % WIDE - c, here = y >= 0 && y < 3 && x >= 0 && x < 3;
        d.textContent = here ? shown(w[y][x]) : '';
        d.classList.toggle('here', here);
      });
      frame.style.left = 100 * c / WIDE + '%';
      frame.style.top = 100 * r / HIGH + '%';
      keys.forEach(function (b, i) { b.setAttribute('aria-pressed', i === r * ALONG + c ? 'true' : 'false'); });
      told.textContent = '';
      add(told, ui.rich('Row ' + (r + 1) + ', column ' + (c + 1) + ': ' + (R ? sum(list) : list.length ? many(list.length, 'black dot lies', 'black dots lie') + ' under the filter' : 'no black dot lies under the filter') + '.'));
    }
    function key(r, c) { // one number of the map, or one place while it is empty
      var v = R ? R.map[r][c] : null, b = kit.button('tap' + (R && v > 0 ? v === R.most ? ' most' : ' some' : ''), R ? shown(v) : '', function () { lay(r, c); });
      b.setAttribute('aria-label', 'Row ' + (r + 1) + ', column ' + (c + 1) + ' of the map' + (R ? ': ' + shown(v) : ''));
      keys.push(b);
      add(map, b);
    }
    for (var i = 0; i < UP * ALONG; i++) key(Math.floor(i / ALONG), i % ALONG);
    map.setAttribute('role', 'group');
    map.setAttribute('aria-label', 'The map, 3 rows of 5 numbers');
    if (R) lay(R.where[0][0], R.where[0][1]); else lay(0, 0);
    return el('div', 'lab-a4-0309', [el('p', 'cap', R ? 'The map. Press a number to see where the filter wrote it' : 'The map is still empty. Press a place to lay the filter there'), map, told]);
  }

  var LAB = {
    code: 'A4.3.9', name: 'Lab: the window that slides', title: 'The window that slides',
    how: 'Kaypoh, a box on the ceiling, turns sounds into pictures: time runs to the right, pitch goes up. A filter, a window of nine numbers, slides over the picture. At each place it adds up the numbers that lie on black dots, and writes the sum into the feature map. Tap some dots and choose a filter. What will the map hold?',
    start: { pic: dots('.......', '..#....', '.#.....', '.......', '.......'), win: 'up' },
    controls: [
      { c: 'pic', is: 'taps', label: 'The picture: tap a dot to change it', n: HIGH * WIDE, wide: WIDE, tell: function (at) { return 'row ' + (Math.floor(at / WIDE) + 1) + ', dot ' + (at % WIDE + 1); } },
      { c: 'win', is: 'pick', label: 'Filter for', options: [['up', NAMES.up], ['down', NAMES.down]] }
    ],
    run: run,
    ask: function () { return { q: 'What is the largest number in the map?' }; },
    of: function (R) { return R.most; },
    before: function (S, ui, kit) { return [sheet(S, null, ui, kit)]; },
    after: function (S, R, ui, kit) { return [sheet(S, R, ui, kit)]; },
    say: function (S, R) {
      if (!R.dots) return 'There is no black dot in the picture, so every sum is **0**.';
      if (R.most === 0) return 'Nothing in the map is above **0**: wherever the filter lies, its \u22121s take away at least as much as its 2s give.';
      return 'Where the filter fits best, ' + many(R.on, 'black dot lies', 'black dots lie') + ' under its 2s and ' + (R.beside || 'none') + ' under its \u22121s: ' + R.on + ' × 2' + (R.beside ? ' \u2212 ' + R.beside : '') + ' = **' + R.most + '**.'
        + (R.where.length > 1 ? ' This number stands at ' + R.where.length + ' places of the map.' : '');
    },
    head: ['filter', 'black dots', 'largest number', 'its place in the map'],
    row: function (S, R) { return [S.win === 'up' ? 'rising' : 'falling', R.dots, R.most, place(R.where[0]) + (R.where.length > 1 ? ', and ' + (R.where.length - 1) + ' more' : '')]; },
    goals: [
      { ask: 'A map with a 6 in it.',
        hit: function (S, R) { return R.most === 6; },
        then: '6 is the most that this filter can write, however long the line is. It never sees more than nine dots at a time.',
        by: [{ pic: dots('...#...', '..#....', '.#.....', '.......', '.......'), win: 'up' }] },
      { ask: 'Two pictures with the same dots at different places, and the same filter. What happens to the map?',
        hit: function (S, R, all) { return R.dots > 0 && all.some(function (t) { return t.S.win === S.win && elsewhere(t.S.pic, S.pic); }); },
        then: 'The filter has the same nine numbers at every place. So the same dots give the same numbers, moved as far as the dots. Only at the edge of the map can a number come or go.',
        by: [{ pic: dots('.......', '...#...', '..#....', '.......', '.......'), win: 'up' }, { pic: dots('.......', '.......', '.....#.', '....#..', '.......'), win: 'up' }] },
      { ask: 'Two pictures that differ in one dot: the first gives a 6, the second a 5.',
        hit: function (S, R, all) { return R.most === 5 && all.some(function (t) { return t.S.win === S.win && t.R.most === 6 && apart(t.S.pic, S.pic) === 1; }); },
        then: 'One black dot beside the line takes 1 away. So a 5 still says: here is a line, and something black beside it.',
        by: [{ pic: dots('...#...', '..#....', '.#.....', '.......', '.......'), win: 'up' }, { pic: dots('...#...', '..#....', '.##....', '.......', '.......'), win: 'up' }] },
      { ask: 'Five black dots or more, and no number above 0.',
        hit: function (S, R) { return R.dots >= 5 && R.most === 0; },
        then: 'So black dots alone are not enough. A filter finds what looks like its own numbers: black under the 2s, and white under the \u22121s.',
        by: [{ pic: dots('...#...', '...#...', '...#...', '...#...', '...#...'), win: 'up' }] },
      { ask: 'One picture that gives a 6 with both filters.',
        hit: function (S, R, all) { return R.most === 6 && all.some(function (t) { return t.S.win !== S.win && t.R.most === 6 && K.sameList(t.S.pic, S.pic); }); },
        then: 'Where one filter writes a 6, the other one writes a 0. That is why a layer has many filters, and each makes its own map.',
        by: [{ pic: dots('..#.#..', '.#...#.', '#.....#', '.......', '.......'), win: 'up' }, { pic: dots('..#.#..', '.#...#.', '#.....#', '.......', '.......'), win: 'down' }] }
    ],
    more: 'Stand still for a minute near your home and listen. Which sounds get higher, which get lower, and which would be a black wall in a picture like this?',
    samples: function () {
      var list = [
        dots('.......', '..#....', '.#.....', '.......', '.......'), dots('.......', '.......', '.......', '.......', '.......'), dots('#######', '#######', '#######', '#######', '#######'),
        dots('...#...', '...#...', '...#...', '...#...', '...#...'), dots('.......', '.......', '#######', '.......', '.......'), dots('....#..', '...#...', '..#....', '.#.....', '#......'),
        dots('#......', '.#.....', '..#....', '...#...', '....#..'), dots('..#.#..', '.#...#.', '#.....#', '.......', '.......'), dots('#.....#', '.#...#.', '..#.#..', '...#...', '..#.#..'),
        dots('#......', '.......', '.......', '.......', '.......'), dots('......#', '.......', '.......', '.......', '.......'), dots('.......', '.......', '.......', '.......', '#......'),
        dots('.......', '.......', '.......', '.......', '......#'), dots('.......', '.......', '...#...', '.......', '.......'), dots('...##..', '..##...', '.##....', '##.....', '#......'),
        dots('.......', '.......', '..###..', '.......', '.......'), dots('.......', '..##...', '..##...', '.......', '.......'), dots('#.#.#.#', '.#.#.#.', '#.#.#.#', '.#.#.#.', '#.#.#.#')
      ], out = [], seed, luck, i;
      for (seed = 1; seed <= 24; seed++) { luck = K.chance(seed); list.push([]); for (i = 0; i < HIGH * WIDE; i++) list[list.length - 1].push(luck() < 0.1 + seed % 6 * 0.12 ? 1 : 0); }
      list.forEach(function (pic) { ['up', 'down'].forEach(function (win) { out.push({ pic: pic.slice(), win: win }); }); });
      return out;
    }
  };
  if (node) module.exports = LAB; else root.SSBD_LAB = LAB;
})(typeof window === 'undefined' ? globalThis : window);
