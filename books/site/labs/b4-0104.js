/* The lab of B4.1.4 (Blk 6 #03-04): the same strips in another order make another tree. Six strips of wood wait in a queue.
   The learner puts the queue in order and says how high the search tree will be. No page of the flat has these six strips
   together, so no setting of this lab is a question of the book. */
(function (root) {
  'use strict';
  var node = typeof module !== 'undefined' && module.exports;
  var K = node ? require('../labkit.js') : root.SSBD_LABKIT.kit;

  var KEYS = [17, 32, 48, 59, 74, 86];                                            // the lengths in cm, from the shortest to the longest
  var WHEN = ['1st', '2nd', '3rd', '4th', '5th', '6th'];
  function queue(S) { return S.order.map(function (i) { return KEYS[i]; }); }

  // Nobody grows a tree here. The strip above a new one is one of two that came before it: the nearest shorter one or the
  // nearest longer one, whichever came later
  function run(S) {
    var keys = queue(S).slice(0, S.n), above = [], row = [];
    keys.forEach(function (k, i) {
      var there = keys.slice(0, i), less = there.filter(function (x) { return x < k; }), more = there.filter(function (x) { return x > k; });
      var a = less.length ? keys.indexOf(Math.max.apply(null, less)) : -1, b = more.length ? keys.indexOf(Math.min.apply(null, more)) : -1, up = Math.max(a, b);
      above.push(up < 0 ? null : keys[up]);
      row.push(up < 0 ? 0 : row[up] + 1);
    });
    var height = Math.max.apply(null, row), ends = keys.filter(function (k, i) { return row[i] === height; }), way = [Math.min.apply(null, ends)];
    while (above[keys.indexOf(way[0])] !== null) way.unshift(above[keys.indexOf(way[0])]);
    return { keys: keys, tree: KEYS.filter(function (k) { return keys.indexOf(k) >= 0; }).map(function (k) { return [k, above[keys.indexOf(k)]]; }),
      height: height, way: way, ends: ends.length,
      left: keys.filter(function (k) { return k < keys[0]; }).length, right: keys.filter(function (k) { return k > keys[0]; }).length };
  }
  function goes(n, name) { return (!n ? 'none' : name ? K.many(n, 'strip', 'strips') : n) + (n > 1 ? ' go' : ' goes'); }   // 1 strip goes, 2 go, none goes
  function sameStrips(a, b) { return a.length === b.length && a.every(function (k) { return b.indexOf(k) >= 0; }); }
  function begins(a, b) { return a.length === b.length + 1 && b.every(function (k, i) { return a[i] === k; }); }   // a is b and one strip more
  function falls(list) { return list.every(function (k, i) { return !i || k < list[i - 1]; }); }
  function rises(list) { return list.every(function (k, i) { return !i || k > list[i - 1]; }); }

  // the queue: a strip stands as high as it is long. Who is pressed goes to the end
  function line(S, ui, K) {
    var box = ui.el('div', 'queue', S.order.map(function (at, i) {
      var wood = ui.el('span', 'wood'), b = K.button('strip' + (i < S.n ? '' : ' later'), [ui.el('span', 'cm', String(KEYS[at])), wood, ui.el('span', 'when', WHEN[i])], function () {
        K.set('order', S.order.filter(function (x) { return x !== at; }).concat([at]));
      }, 'strip-' + at);
      wood.style.height = KEYS[at] * 1.2 + 'px';
      b.setAttribute('aria-label', WHEN[i] + ': ' + KEYS[at] + ' cm' + (i < S.n ? '' : ', not in yet') + '. Send it to the end of the queue');
      return b;
    }));
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', 'The queue');
    return ui.el('div', 'lab-b4-0104', [ui.el('p', 'cap', 'The queue, in cm'), box,
      ui.el('p', 'soft', 'Press a strip, and it goes to the end of the queue.' + (S.n < 6 ? ' The dashed ones are not in yet.' : ''))]);
  }

  var LAB = {
    code: 'B4.1.4', name: 'Lab: six strips in a queue', title: 'Six strips in a queue',
    how: 'Six strips of wood wait in a queue to go into a search tree. The first one is the root. Each of the others starts at the root and goes down, left if it is shorter and right if it is longer, until a place is free. Change the queue, and say how high the tree will be.',
    start: { order: [0, 1, 3, 2, 5, 4], n: 4 },
    controls: [
      { c: 'order', is: 'order', label: 'The queue, the first one at the top', items: function (S) { return KEYS.map(function (k, i) { return k + ' cm' + (S.order.indexOf(i) < S.n ? '' : ', not in yet'); }); } },
      { c: 'n', is: 'dial', label: 'Strips that have come in', min: 2, max: 6, says: function (v) { return v + ' of 6'; } }
    ],
    run: run,
    ask: function () { return { q: 'How high is the tree, in links on the longest way down?', unit: 'links' }; },
    of: function (R) { return R.height; },
    before: function (S, ui, K) { return [line(S, ui, K)]; },
    after: function (S, R, ui, K) {
      var notes = {};
      R.keys.forEach(function (k, i) { notes[k] = WHEN[i]; });
      return [ui.block({ t: 'adt', items: [{ p: 'tree', cap: 'The tree', grow: R.keys, way: R.way, heights: true, notes: notes, step: 9.8 }] }),
        ui.el('p', 'soft', '1st, 2nd and so on say when a strip came in. The numbers at the left count the links from the root.' + (R.ends > 1 ? ' One of the longest ways is thick.' : ' The longest way is thick.')),
        line(S, ui, K)];
    },
    say: function (S, R) {
      return 'The strip of ' + R.keys[0] + ' cm came in first and is the root: ' + goes(R.left, true) + ' to its left, and ' + goes(R.right, !R.left) + ' to its right. ' +
        (R.ends > 1 ? 'A longest way down is ' : 'The longest way down is ') + R.way.join(', ') + '. That makes ' + K.many(R.height, 'link', 'links') + ', and a search looks at ' + (R.height + 1) + ' strips at most.';
    },
    head: ['the queue', 'height', 'a search looks at'],
    row: function (S, R) { return [R.keys.join(', '), R.height, (R.height + 1) + ' at most']; },
    goals: [
      { ask: 'The same strips in another order, and another height.',
        hit: function (S, R, all) { return all.some(function (t) { return sameStrips(t.R.keys, R.keys) && t.R.height !== R.height; }); },
        then: 'Only the order changed. The first strip is the root, and each of the others hangs on a strip that came in before it.',
        by: [{ order: [0, 1, 3, 2, 5, 4], n: 4 }, { order: [1, 0, 3, 2, 5, 4], n: 4 }] },
      { ask: 'One strip more comes in, and the tree is no higher.',
        hit: function (S, R, all) { return all.some(function (t) { return (begins(R.keys, t.R.keys) || begins(t.R.keys, R.keys)) && t.R.height === R.height; }); },
        then: 'The new strip found a free place in a row that was there already.',
        by: [{ order: [1, 0, 3, 2, 5, 4], n: 4 }, { order: [1, 0, 3, 2, 5, 4], n: 5 }] },
      { ask: 'Two orders of the same strips, and both make the same tree.',
        hit: function (S, R, all) { return all.some(function (t) { return String(t.R.tree) === String(R.tree) && String(t.R.keys) !== String(R.keys); }); },
        then: 'In both orders every strip comes in after the strip above it. That is all that counts.',
        by: [{ order: [1, 0, 3, 2, 5, 4], n: 4 }, { order: [1, 3, 0, 2, 5, 4], n: 4 }] },
      { ask: 'All six strips are in, and no order could make the tree lower.',
        hit: function (S, R) { return S.n === 6 && R.height === 2; },
        then: 'One of the two middle strips came first, so there are only two or three strips on each side of it. A search looks at 3 of the 6 at most.',
        by: [{ order: [3, 1, 4, 0, 2, 5], n: 6 }] },
      { ask: 'All six strips hang in one line, and the queue is not sorted, neither up nor down.',
        hit: function (S, R) { return S.n === 6 && R.height === 5 && !rises(R.keys) && !falls(R.keys); },
        then: 'Each strip was the shortest or the longest of those still to come. The line has a bend, and a search may have to look at all six.',
        by: [{ order: [0, 5, 1, 4, 2, 3], n: 6 }] }
    ],
    more: 'Think of the last table where you ate with others. Who would have sat where if the same people had come in another order?',
    samples: function () {
      var all = [], out = [];
      (function put(done, left) { if (!left.length) all.push(done); left.forEach(function (x) { put(done.concat([x]), left.filter(function (y) { return y !== x; })); }); })([], [0, 1, 2, 3, 4, 5]);
      all.forEach(function (o, i) { if (i % 5 === 0) out.push({ order: o, n: 2 + i / 5 % 5 }); });                  // 144 of the 720 orders
      [[0, 1, 2, 3, 4, 5], [5, 4, 3, 2, 1, 0], [0, 5, 1, 4, 2, 3], [5, 0, 4, 1, 3, 2], [3, 1, 4, 0, 2, 5], [2, 4, 0, 1, 3, 5]].forEach(function (o) { [2, 3, 4, 5, 6].forEach(function (n) { out.push({ order: o, n: n }); }); });
      return out;
    }
  };
  if (node) module.exports = LAB; else root.SSBD_LAB = LAB;
})(typeof window === 'undefined' ? globalThis : window);
