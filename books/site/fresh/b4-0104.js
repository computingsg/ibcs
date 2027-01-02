/* The fresh questions of unit B4.1.4, Binary search trees. Only the page of this unit loads this script: see "Fresh questions"
   in site/README.md. tools/fresh/b4_0104.py answers each question again by running the printed methods of the unit. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var part = K.part, num = K.num, pick = K.pick, seq = K.seq, P = K.P, range = K.range, sorted = K.sorted, list = K.list;
  function kind(k) { K.kind('B4.1.4', k); }

  var CODE = K.listings('B4.1.4', {
    walk: ['def walk(self, here):', '    if here is not None:', '        # place 1', '        self.walk(here.left)', '        # place 2', '        self.walk(here.right)', '        # place 3'],
    long_enough: ['best = None', 'here = self.root', 'while here is not None:', '    if here.key < need:', '        # (a) one line', '    else:', '        # (b) two lines', 'return best']
  }, {
    walk: ['void walk(Node here) {', '    if (here != null) {', '        // place 1', '        walk(here.left);', '        // place 2', '        walk(here.right);', '        // place 3', '    }', '}'],
    long_enough: ['Node best = null;', 'Node here = root;', 'while (here != null) {', '    if (here.key < need) {', '        // (a) one line', '    } else {', '        // (b) two lines', '    }', '}', 'return best;']
  });
  var SIDES = ['left child', 'right child'], OTHER = { left: 'right', right: 'left' };

  // hints that several kinds share
  var NOT_ITSELF = 'Is the new node there already while the program looks for its place?';
  var LINKS = 'That counts nodes. Height counts the links between them.';
  var NODES = 'That counts links. A search counts the nodes that it looks at, the root included.';
  var ONE_WAY = 'A search goes one way down, and looks at no more than one node on each row.';
  var NO_NONE = 'An empty side has no node. Count the nodes only.';
  var ROOT_TOO = 'Count the root too.';
  var FIRST = 'The first one first: at which node does the program start?';

  // ---------- numbers and words ----------
  function mix(rows) { var out = []; rows.forEach(function (x) { range(0, x[1]).forEach(function () { out.push(x[0]); }); }); return out; }   // [[item, how many], ...]
  function numbers(r, n, lo, hi, gap) {   // n numbers from lo to hi, in order, and no two of them nearer than gap
    return sorted(r.sample(range(0, hi - lo - (n - 1) * (gap - 1) + 1), n)).map(function (x, i) { return lo + x + i * (gap - 1); });
  }
  function until(r, make) {   // the first of many tries that gives something
    for (var i = 0; i < 20000; i++) { var x = make(); if (x) return x; }
    throw new Error('no tree of this shape');
  }
  function and(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function words(a) { return a.map(String); }
  function except(a, x) { return a.filter(function (v) { return v !== x; }); }
  function same(a, b) { return JSON.stringify(a) === JSON.stringify(b); }

  // ---------- a search tree: null, or { key, left, right }. No function changes the tree that it is given ----------
  function node(key, left, right) { return { key: key, left: left, right: right }; }
  function put(t, key) { return !t ? node(key, null, null) : key < t.key ? node(t.key, put(t.left, key), t.right) : node(t.key, t.left, put(t.right, key)); }
  function grow(keys) { return keys.reduce(function (t, k) { return put(t, k); }, null); }
  function looks(t, key) { var seen = []; while (t) { seen.push(t.key); if (t.key === key) break; t = key < t.key ? t.left : t.right; } return seen; }   // the nodes that a search looks at
  function height(t) { return t ? 1 + Math.max(height(t.left), height(t.right)) : -1; }
  function walk(t, place) { if (!t) return []; var a = walk(t.left, place), b = walk(t.right, place); return place === 1 ? [t.key].concat(a, b) : place === 2 ? a.concat(t.key, b) : a.concat(b, t.key); }
  function size(t) { return t ? 1 + size(t.left) + size(t.right) : 0; }
  function at(t, key) { while (t && t.key !== key) t = key < t.key ? t.left : t.right; return t; }
  function kid(t, side) { return t && t[side] ? String(t[side].key) : 'none'; }
  function above(t, key) { var way = looks(t, key), p = way[way.length - 2]; return { key: p, side: key < p ? 'left' : 'right' }; }   // the parent of a key that is not the root
  function least(t) { while (t.left) t = t.left; return t.key; }
  function without(t, key) {   // a leaf just goes, one child moves up, and with two children the smallest key of the right part takes the place
    if (key < t.key) return node(t.key, without(t.left, key), t.right);
    if (key > t.key) return node(t.key, t.left, without(t.right, key));
    return t.left && t.right ? node(least(t.right), t.left, without(t.right, least(t.right))) : t.left || t.right;
  }
  function nodes(t, parent, side) { return t ? [{ key: t.key, parent: parent == null ? null : parent, side: side || null }].concat(nodes(t.left, t.key, 'left'), nodes(t.right, t.key, 'right')) : []; }
  function rows(t) { var out = [], row = [t]; while (row.length) { out = out.concat(row.map(function (n) { return n.key; })); row = [].concat.apply([], row.map(function (n) { return [n.left, n.right].filter(Boolean); })); } return out; }   // the keys row by row
  function longest(t) { if (!t) return []; var a = longest(t.left), b = longest(t.right); return [t.key].concat(b.length > a.length ? b : a); }
  function deepest(t) { return walk(t, 2).filter(function (k) { return looks(t, k).length === height(t) + 1; }); }
  function TREES(items) { return { t: 'adt', items: items.map(function (x) { var it = { p: 'tree' }; Object.keys(x).forEach(function (k) { it[k] = x[k]; }); return it; }) }; }

  // ---------- sentences about a tree ----------
  function turns(t, key) {   // "left at 57, right at 34 and right at 41": the way of a key that is not there yet
    return and(looks(t, key).map(function (k) { return (key < k ? 'left' : 'right') + ' at ' + k; }));
  }
  function wayDown(t) { return (deepest(t).length > 1 ? 'A longest way down is ' : 'The longest way down is ') + list(longest(t)) + ': ' + (height(t) + 1) + ' nodes, with ' + height(t) + ' links between them.'; }
  function parents(l, keys, key, right, hints) { return pick(l, words(sorted(except(keys, key))), String(right), hints); }
  function fromInserts(order, key) {   // what is wrong with each other parent of a key: [[the parent, a hint], ...]
    var before = grow(order.slice(0, order.indexOf(key))), way = looks(before, key);
    return except(order, key).map(function (v) {
      return [String(v), order.indexOf(v) > order.indexOf(key) ? v + ' comes in after ' + key + '. A new node goes in below a node that is there already.'
        : way.indexOf(v) >= 0 ? 'On its way ' + key + ' comes past ' + v + '. To which side does it go there, and which node does it meet next?'
        : 'Start at the root, and compare ' + key + ' with each node that it meets. Does it come to ' + v + '?'];
    });
  }
  function sideOf(key, side) { return pick(key + ' is a', SIDES, side + ' child', [[OTHER[side] + ' child', 'Compare ' + key + ' with the node above it. Is it smaller or larger?']]); }

  // ---------- question 1: the same rule, and the rings come in in another order ----------
  // Six rings go into an empty tree, then a seventh. The height at the end is 2 in 6 questions, 3 in 26, 4 in 18 and 5 in 10. The seventh
  // ring makes the tree higher in 24 of them. The root has a child on one side only in 16, so "none" is right there
  kind({
    id: 'grow', q: 1, land: 1, form: 'Trace', tag: 'the order of the inserts', keeps: 'the rule for a new key',
    list: mix([[[2, false, false], 6], [[3, false, false], 12], [[3, false, true], 10], [[3, true, false], 4], [[4, false, false], 6], [[4, false, true], 6], [[4, true, false], 4], [[4, true, true], 2], [[5, false, true], 4], [[5, true, false], 4], [[5, true, true], 2]]),
    make: function (r, what) {
      var x = until(r, function () {
        var keys = r.shuffle(numbers(r, 7, 11, 98, 3)), six = keys.slice(0, 6), t = grow(six), all = put(t, keys[6]);
        return height(all) === what[0] && (!t.left || !t.right) === what[1] && height(all) > height(t) === what[2] && looks(t, keys[6]).length > 1 && { six: six, t: t, next: keys[6], all: all };
      });
      var six = x.six, t = x.t, root = six[0], next = x.next, way = looks(t, next), h = height(x.all), last = way[way.length - 1];
      var deep = r.pick(six.filter(function (k) { return looks(t, k).length > 2; })), up = above(t, deep);
      function child(side) {
        var word = side === 'left' ? 'smaller' : 'larger';
        return pick(side + ' child of ' + root, ['none'].concat(words(sorted(except(six, root)))), kid(t, side), except(six, root).map(function (k) {
          return [String(k), k < root === (side === 'left') ? 'Was ' + k + ' the first of the ' + word + ' rings to come in?' : 'Is ' + k + ' ' + word + ' than ' + root + '?'];
        }).concat([['none', 'Is there no ring with a ' + word + ' number than ' + root + '?']]));
      }
      return {
        spec: { order: six, of: deep, next: next },
        stem: [
          P('At a wetland reserve, birds carry a ring with a number. When a bird is caught again, `insert` puts its number into a binary search tree. This morning the tree was empty, and the rings came in this order: **' + list(six) + '**.'),
          P('Draw the tree on paper first.')
        ],
        parts: [
          part('The tree with these six rings', [[child('left'), child('right')], [sideOf(deep, up.side), parents('the parent of ' + deep, six, deep, up.key, fromInserts(six, deep))]], {
            why: root + ' came first, so it is the root. The first smaller number to come in is its left child, and the first larger one is its right child. ' + deep + ' goes ' + turns(grow(six.slice(0, six.indexOf(deep))), deep) + '. That side is empty, and ' + deep + ' goes in there.',
            show: [TREES([{ grow: six, step: 9 }])]
          }),
          part('One more ring comes in: ' + next, [[seq('the nodes that the program looks at, the first one first', way, [
            [way.concat(next), NOT_ITSELF],
            [way.slice().reverse(), FIRST],
            [way.slice(0, -1), 'At ' + way[way.length - 2] + ', is the side free that ' + next + ' needs?'],
            [way.slice(1), 'At which node does the program start?'],
            [[last], 'Which nodes does the program look at before it comes to ' + last + '?']
          ])]], { why: next + ' goes ' + turns(t, next) + '. That side is empty, so the program stops and puts it in there.' }),
          part('The tree with all seven rings', [[num('its height (links on the longest way down)', h, [
            [h + 1, LINKS],
            [height(t), 'That was the height before ' + next + ' came in. Is the longest way still the same?'],
            [way.length, 'That is the way to ' + next + '. Is there a longer one?'],
            [7, 'That is the number of all nodes. Count the links on one way only.'],
            [6, 'Do all nodes stand on one way? Count the links on the longest way only.'],
            [2, 'That would take seven nodes in three full rows. Follow the longest way in your drawing.']
          ])]], { why: wayDown(x.all), show: [TREES([{ grow: six.concat(next), step: 9, way: longest(x.all) }])] })
        ]
      };
    }
  });

  // ---------- question 2: the same hydrants in a low tree and in a deep one ----------
  // A search looks at fewer nodes in the low tree in 90 of the 180 searches, in the deep tree in 48, and at the same number in 42.
  // The third search finds nothing. The low tree is tree A in 30 questions and tree B in 30
  kind({
    id: 'shapes', q: 2, land: 1, form: 'Compare', tag: 'the shape of the tree', keeps: 'the keys and the search',
    list: [].concat.apply([], [[-1, 1, -1, 6], [-1, 1, 0, 3], [-1, 1, 1, 3], [-1, 0, -1, 6], [-1, 0, 0, 2], [-1, 0, 1, 1], [-1, -1, 1, 2], [-1, -1, 0, 1], [0, 1, -1, 6]].map(function (x) { return mix([[['A', x[0], x[1], x[2]], x[3]], [['B', x[0], x[1], x[2]], x[3]]]); })),
    make: function (r, what) {
      var x = until(r, function () {
        var keys = numbers(r, r.int(6, 7), 11, 98, 4), a = r.shuffle(keys), b = r.shuffle(keys), low = grow(a), deep = grow(b), used = {};
        if (height(low) > 3 || height(deep) < Math.max(4, height(low) + 2)) return null;
        var by = function (list, sign) { return list.filter(function (k) { return !used[k] && Math.sign(looks(low, k).length - looks(deep, k).length) === sign; }); };
        var gaps = range(keys[0] - 5, keys[keys.length - 1] + 6).filter(function (k) { return keys.every(function (v) { return Math.abs(v - k) > 1; }); });
        var find = [what[1], what[2]].map(function (sign) { var all = by(keys, sign), k = all.length ? r.pick(all) : null; used[k] = true; return k; }), none = by(gaps, what[3]);
        return find[0] !== null && find[1] !== null && none.length && { a: a, b: b, low: low, deep: deep, keys: keys, find: r.shuffle(find), none: r.pick(none) };
      });
      var n = x.keys.length, A = what[0] === 'A', order = A ? [x.a, x.b] : [x.b, x.a], tree = A ? [x.low, x.deep] : [x.deep, x.low], find = x.find.concat(x.none);
      function count(t, name, k) {
        var c = looks(t, k).length, there = looks(t, k)[c - 1] === k;
        return num('nodes in tree ' + name, c, [
          [c - 1, c === 1 ? there ? ROOT_TOO : 'How does the program find out that ' + k + ' is not there?' : NODES],
          [there ? null : c + 1, NO_NONE],
          [n, there ? ONE_WAY : 'Does a search that finds nothing have to look at every node? It goes one way down.'],
          [0, there ? ROOT_TOO : 'How does the program find out that ' + k + ' is not there?'],
          [there ? c + 1 : null, 'The search stops as soon as it finds the key.']
        ].filter(function (t) { return t[0] !== null; }));
      }
      return {
        spec: { a: order[0], b: order[1], find: find },
        stem: [
          P('The hydrants of a town have numbers. Two fire engines each keep the same ' + n + ' hydrants in a search tree, but the order of the inserts was not the same. How many nodes does each search look at? Count the root, and the node that it finds.'),
          TREES([{ grow: order[0], cap: 'Tree A', small: true }, { grow: order[1], cap: 'Tree B', small: true }])
        ],
        parts: find.map(function (k, i) {
          var a = looks(tree[0], k), b = looks(tree[1], k), more = { why: 'In tree A the search looks at ' + and(a) + ', in tree B at ' + and(b) + '.' + (i < 2 ? '' : ' Then the side is empty on which ' + k + ' would stand, and the search stops.') };
          if (i === 2) more.show = [TREES([{ grow: order[0], cap: 'The way in tree A', small: true, way: a }, { grow: order[1], cap: 'The way in tree B', small: true, way: b }])];
          return part('A search for ' + k + (i < 2 ? '' : ', which is in neither tree'), [[count(tree[0], 'A', k), count(tree[1], 'B', k)]], more);
        })
      };
    }
  });

  // ---------- question 3: one pipe that fits its parent and no more ----------
  // The pipe breaks the rule at the root in 42 questions and at a node between the root and its parent in 18. It stands three rows down in 26,
  // four rows down in 34. Half of the time it is too large for a left part, half of the time too small for a right part
  kind({
    id: 'odd', q: 3, land: 1, form: 'Sabo', tag: 'one key', keeps: 'each child fits its own parent', bug: true,
    list: [].concat.apply([], ['left', 'right'].map(function (side) { return mix([[[side, 2, 0], 13], [[side, 3, 0], 8], [[side, 3, 1], 9]]); })),
    make: function (r, what) {
      var x = until(r, function () {
        var t = grow(r.shuffle(numbers(r, 6, 11, 98, 4))), all = walk(t, 2), spots = [];
        nodes(t).forEach(function (n) { ['left', 'right'].forEach(function (side) { if (!at(t, n.key)[side] && looks(t, n.key).length === what[1]) spots.push([n.key, side]); }); });
        if (!spots.length) return null;
        var spot = r.pick(spots), down = looks(t, spot[0]), broken = down[what[2]], fits = range(11, 99).filter(function (k) {
          return all.every(function (v) { return Math.abs(v - k) > 1; }) && k < spot[0] === (spot[1] === 'left') && looks(t, k).length > 1 && down.slice(0, -1).every(function (v, i) {
            var side = down[i + 1] < v ? 'left' : 'right';
            return k < v === (side === 'left') === (v !== broken) && (v !== broken || side === what[0]);
          });
        });
        return fits.length && { t: t, key: r.pick(fits), under: spot[0], side: spot[1], down: down, broken: broken };
      });
      var t = x.t, key = x.key, way = looks(t, key), last = way[way.length - 1], goes = key < last ? 'left' : 'right', others = walk(t, 2), drawn = nodes(t).concat({ key: key, parent: x.under, side: x.side });
      return {
        spec: { nodes: drawn },
        stem: [
          P('An organ builder has a search tree with the numbers of the pipes that are in tune. The gecko has put one of them in by hand, without `insert`. Every left child is smaller than its parent, and every right child is larger. Yet `search` cannot find one of the pipes.'),
          TREES([{ nodes: drawn, step: 10.6 }])
        ],
        parts: [
          part('The pipe that cannot be found', [[num('its number', key, others.map(function (k) { return [k, 'Search for ' + k + ', from the root down. Does the program come to it?']; }))]],
            { why: 'The search for ' + key + ' comes to ' + x.broken + ' and goes ' + OTHER[what[0]] + ', because ' + key + ' is ' + (what[0] === 'left' ? 'larger' : 'smaller') + '. The pipe stands in the ' + what[0] + ' part of ' + x.broken + '.' }),
          part('The search for this pipe', [[seq('the nodes that it looks at, the first one first', way, [
            [x.down.concat(key), 'That is the way in the drawing. Compare the pipe with each node on it: to which side does `search` go?'],
            [x.down, 'Compare the pipe with each node on this way: to which side does `search` go?'],
            [way.concat(key), 'The program comes to an empty side and stops. Does it ever look at the pipe itself?'],
            [way.slice().reverse(), FIRST],
            [way.slice(0, -1), 'The search goes on until a side is empty. Is it empty after ' + way[way.length - 2] + '?'],
            [way.slice(1), 'At which node does the program start?']
          ])]], { why: key + ' goes ' + turns(t, key) + '. That side is empty, so the search ends without the pipe.' }),
          part('The pipe is taken out by hand, and comes in again with `insert`', [[
            pick('now it is a', SIDES, goes + ' child', [[OTHER[goes] + ' child', 'Compare the pipe with the node above it. Is it smaller or larger?']]),
            pick('its parent is', words(others), String(last), others.map(function (v) {
              return [String(v), v === x.under ? 'That is where the gecko put it. `insert` starts at the root, as `search` does.'
                : way.indexOf(v) >= 0 ? 'The program comes past ' + v + '. To which side does it go there, and is the place free?'
                : 'The program never comes to ' + v + '. `insert` takes the same way as `search`.'];
            }))
          ]], { why: '`insert` takes the way of the search, and the ' + goes + ' side of ' + last + ' is free.', show: [TREES([{ nodes: nodes(put(t, key)), step: 9, way: way.concat(key), 'new': [key] }])] }),
          part('The gecko compared this pipe with its parent only. In the tree as it is drawn, the pipe breaks the rule of one node further up', [[pick('the node', words(others), String(x.broken), others.map(function (v) {
            return [String(v), v === x.under ? 'That is its parent, and the gecko has looked at that. The rule is about every key in a part of a node.'
              : x.down.indexOf(v) >= 0 ? 'The pipe stands below ' + v + ', and on the side where it belongs. Look at the other nodes above it.'
              : 'The rule is about the parts of a node. Does the pipe stand below ' + v + '?'];
          }))]], { why: key + ' is ' + (what[0] === 'left' ? 'larger' : 'smaller') + ' than ' + x.broken + ', but it stands in its ' + what[0] + ' part. The rule is for the whole part, not for the child alone.' })
        ]
      };
    }
  });

  // ---------- question 4: the line that prints stands at place 1, 2 or 3 ----------
  // Every question has a tree of its own with six or seven nodes. Each of the six orders of the three places comes ten times
  var PLACES = {
    1: ['Place 1 stands before both calls. Which key is printed first?', 'Place 1 stands before both calls, so each key is printed before the two parts below it. This is the pre-order walk.'],
    2: ['Place 2 stands between the two calls. What must be over before a key is printed there?', 'Place 2 stands between the two calls, so each key is printed after its left part and before its right part. This is the walk in order: the keys go up.'],
    3: ['Place 3 stands after both calls. What must be over before a key is printed there?', 'Place 3 stands after both calls, so each key is printed after the two parts below it. This is the post-order walk, and the root comes last.']
  };
  kind({
    id: 'walks', q: 4, land: 2, form: 'Predict', tag: 'the place of one line', keeps: 'the tree and the method',
    list: mix([[[1, 2, 3], 10], [[1, 3, 2], 10], [[2, 1, 3], 10], [[2, 3, 1], 10], [[3, 1, 2], 10], [[3, 2, 1], 10]]),
    make: function (r, what) {
      var order = until(r, function () {
        var keys = r.shuffle(numbers(r, r.int(6, 7), 31, 98, 3)), t = grow(keys), all = [walk(t, 1), walk(t, 2), walk(t, 3), rows(t)], h = height(t);
        return h > 1 && h < 5 && t.left && t.right && all.every(function (a, i) { return all.every(function (b, j) { return i === j || !same(a, b); }); }) && keys;
      }), t = grow(order);
      function mirror(n, place) { if (!n) return []; var a = mirror(n.right, place), b = mirror(n.left, place); return place === 1 ? [n.key].concat(a, b) : place === 2 ? a.concat(n.key, b) : a.concat(b, n.key); }   // the right part first
      return {
        spec: { order: order, places: what },
        stem: [
          P('The control points of an orienteering map have numbers, and they stand in this search tree. The line `print(here.key)`, in Java `System.out.println(here.key);`, goes into the method once: at place 1, 2 or 3. The walk starts at the root. What does it print?'),
          TREES([{ grow: order, step: 10.6 }]),
          CODE('walk', { cap: 'The method' })
        ],
        parts: what.map(function (place) {
          return part('The line stands at place ' + place, [[seq('the walk prints', walk(t, place), [
            [rows(t), 'That goes row by row. The method goes through the whole left part before it comes to the right part.'],
            [mirror(t, place), 'Which part does the method go through first, wherever the line stands?']
          ].concat(except([1, 2, 3], place).map(function (p) { return [walk(t, p), PLACES[place][0]]; })))]], { why: PLACES[place][1] });
        })
      };
    }
  });

  // ---------- question 5: a cover goes out of the tree ----------
  // Each question takes out a leaf, a node with one child, and two nodes with two children, each time from the tree as it is drawn, and in
  // changing order. In `next` the smallest key of the right part is the right child itself, in `deep` it stands further down. The node of
  // `deep` is the root in 30 questions. Its smallest key has a child of its own in 30, which moves up
  kind({
    id: 'out', q: 5, land: 2, form: 'Predict', tag: 'the children of the node that goes', keeps: 'the tree of nine nodes',
    list: [].concat.apply([], [true, false].map(function (root) { return [].concat.apply([], [true, false].map(function (child) { return mix([[[root, child, 'left'], 8], [[root, child, 'right'], 7]]); })); })),
    make: function (r, what) {
      var x = until(r, function () {
        var order = r.shuffle(numbers(r, 9, 11, 98, 4)), t = grow(order), by = { leaf: [], one: [], next: [], deep: [] };
        if (height(t) > 4) return null;
        order.forEach(function (k) {
          var n = at(t, k), heir = n.left && n.right ? at(t, least(n.right)) : null;
          if (!n.left && !n.right) { if (k !== order[0]) by.leaf.push(k); }
          else if (!heir) { if (n[what[2]]) by.one.push(k); }
          else if (heir === n.right) by.next.push(k);
          else if (!!heir.right === what[1] && k === order[0] === what[0]) by.deep.push(k);
        });
        return by.leaf.length && by.one.length && by.next.length && by.deep.length && { order: order, t: t, goes: [r.pick(by.leaf), r.pick(by.one), r.pick(by.next), r.pick(by.deep)] };
      });
      var t = x.t, options = ['none'].concat(words(sorted(x.order)));
      function gone(key) {
        var n = at(t, key), after = without(t, key), heir = n.left && n.right ? least(n.right) : null, GONE = [String(key), key + ' has gone out.'];
        function box(l, right, hints) { return pick(l, options, right, [GONE].concat(hints)); }
        function all(say) { return sorted(except(x.order, key)).map(function (k) { return [String(k), say(k)]; }); }
        if (!n.left && !n.right) {
          var p = above(t, key), now = at(after, p.key);
          return part(key + ' goes out', [['left', 'right'].map(function (side) {
            return box('the ' + side + ' child of ' + p.key + ' is now', kid(now, side), side === p.side
              ? all(function (k) { return k === p.key ? 'Can a node be its own child?' : 'A leaf just goes. Does any other node move?'; })
              : [['none', 'Only ' + key + ' has gone out. What stood on that side of ' + p.key + '?']].concat(all(function (k) { return k === p.key ? 'Can a node be its own child?' : 'Whose child is ' + k + ' in the drawing? No other node moves.'; })));
          })], { why: key + ' is a leaf, so it just goes. Nothing else moves.', show: [TREES([{ grow: x.order, gone: [key], step: 7, rise: 9.6 }])] });
        }
        if (!heir) {
          var up = n.left || n.right;
          return part(key + ' goes out', [[
            box('in its place now stands', String(up.key), [['none', key + ' is not a leaf. Does everything below it go out too?']].concat(all(function (k) { return at(n, k) && k !== up.key ? 'How many children has ' + key + ', and which rule is that?' : k === up.key ? '' : 'Only a node from below ' + key + ' can move up. Does ' + k + ' stand there?'; })))
          ].concat(['left', 'right'].map(function (side) {
            return box('its ' + side + ' child', kid(up, side), [['none', 'A node that moves up takes everything below it along.'], [String(up.key), 'Can a node be its own child?']].concat(all(function () { return 'What stood below the node that moves up? Nothing there changes.'; })));
          }))], { why: key + ' has one child, ' + up.key + '. It moves up, and takes everything below it along.', show: [TREES([{ nodes: nodes(after), 'new': [up.key], step: 7.9, rise: 9.6 }])] });
        }
        var near = heir === n.right.key, spot = at(after, heir), lefts = walk(n.left, 2), down = at(after, n.right.key), child = kid(at(t, heir), 'right');
        var place = box('in its place now stands', String(heir), [['none', key + ' has two children. Which rule is that?']].concat(all(function (k) {
          return k === lefts[lefts.length - 1] ? 'That would keep the rule of the tree as well. Here it is the smallest key of the right part.'
            : lefts.indexOf(k) >= 0 ? 'The key comes from the right part. Is ' + k + ' in that part?'
            : at(n, k) ? 'It is in the right part, but is it the smallest key there?' : 'Only a key from below ' + key + ' can take its place. Does ' + k + ' stand there?';
        })));
        return part(key + ' goes out', [[place].concat(near ? [
          box('its left child', kid(spot, 'left'), [['none', 'Only one node goes out. What stood on the left of it?'], [String(heir), 'Can a node be its own child?']].concat(all(function (k) {
            return lefts.indexOf(k) >= 0 ? 'Does anything move in the left part?' : at(n, k) ? 'Is ' + k + ' smaller than the key that stands there now?' : 'A child of this node stood below ' + key + ' before. Did ' + k + '?';
          }))),
          box('its right child', kid(spot, 'right'), [['none', 'The key that moved up had a child of its own. Does that go out too?'], [String(heir), 'Can a node stand in two places?']].concat(all(function () { return 'What stood below the key that moved up?'; })))
        ] : [
          box('its right child', kid(spot, 'right'), [['none', 'Only one node goes out. What stood on the right of it?'], [String(heir), 'Can a node stand in two places?']].concat(all(function (k) {
            return lefts.indexOf(k) >= 0 ? 'Is ' + k + ' larger than the key that stands there now?' : 'What stood on the right of ' + key + ' before? Does that node move?';
          }))),
          box('and the left child of that one', kid(down, 'left'), [['none', kid(at(t, n.right.key), 'left') === String(heir) ? 'The key that moved up had a child of its own. Where does that child go?' : 'Which key has moved up? Was it a child of this node?'], [String(heir), 'Can a node stand in two places?']].concat(all(function () {
            return 'What stood on that side before? Has it moved up?';
          })))
        ])], {
          why: key + ' has two children. The smallest key of its right part is ' + heir + ', and it takes the place. ' + (child === 'none' ? 'The old node of ' + heir + ' was a leaf, so it just goes.' : 'The old node of ' + heir + ' goes out, so its child ' + child + ' moves up.'),
          show: [TREES([{ nodes: nodes(after), 'new': [heir].concat(child === 'none' ? [] : [+child]), step: 7.9, rise: 9.6 }])]
        });
      }
      var goes = r.shuffle(x.goes);
      return {
        spec: { order: x.order, goes: goes },
        stem: [
          P('The manhole covers of a town have numbers. Those that nobody has checked this year stand in this search tree, and a cover that has been checked goes out. If its node has two children, the smallest key of the right part takes the place.'),
          TREES([{ grow: x.order, step: 8.3, rise: 9.6 }]),
          P('Start each part again from the tree as it is drawn. Choose “none” for a side with no child.')
        ],
        parts: goes.map(gone)
      };
    }
  });

  // ---------- question 7: the loop of the search looks for the bouquet that fits best ----------
  // Four jobs, 15 questions each. `best` changes twice in 36 questions and three times in 24. The last call returns nothing in 20 questions, for
  // `over` and `under` also where the amount is a price of the tree. In 24 the amount is a price and a bouquet is found, in 16 it is none
  var JOBS = {
    at_least: { test: '<', away: 'right', on: 'left', find: 'the cheapest bouquet that costs the amount or more', fits: function (x) { return 'cost ' + x + ' or more'; } },
    at_most: { test: '>', away: 'left', on: 'right', find: 'the dearest bouquet that costs the amount or less', fits: function (x) { return 'cost ' + x + ' or less'; } },
    over: { test: '<=', away: 'right', on: 'left', find: 'the cheapest bouquet that costs more than the amount', fits: function (x) { return 'cost more than ' + x; } },
    under: { test: '>=', away: 'left', on: 'right', find: 'the dearest bouquet that costs less than the amount', fits: function (x) { return 'cost less than ' + x; } }
  };
  var LINES = ['best = here', 'best = here.key', 'here = here.left', 'here = here.right', 'return best'];
  function unfit(test, key, amount) { return test === '<' ? key < amount : test === '>' ? key > amount : test === '<=' ? key <= amount : key >= amount; }
  kind({
    id: 'nearest', q: 7, land: 2, form: 'Zhng it', tag: 'the job', keeps: 'the loop of the search',
    list: [].concat.apply([], Object.keys(JOBS).map(function (job) { return [[job, 2, 'none'], [job, 2, 'none'], [job, 2, 'none'], [job, 3, 'none'], [job, 3, 'none'], [job, 2, 'equal'], [job, 2, 'equal'], [job, 2, 'equal'], [job, 2, 'equal'], [job, 3, 'equal'], [job, 3, 'equal'], [job, 2, 'other'], [job, 2, 'other'], [job, 3, 'other'], [job, 3, 'other']]; })),
    make: function (r, what) {
      var job = JOBS[what[0]];
      function run(t, amount) {   // the nodes that the loop looks at, and those that it keeps
        var seen = [], kept = [], here = t;
        while (here) { var no = unfit(job.test, here.key, amount); seen.push(here.key); if (!no) kept.push(here.key); here = here[no ? job.away : job.on]; }
        return { seen: seen, kept: kept };
      }
      var x = until(r, function () {
        var order = r.shuffle(numbers(r, 7, 14, 92, 4)), t = grow(order), low = least(t), high = walk(t, 2)[6];
        if (height(t) > 4) return null;
        var first = range(low - 3, high + 4).filter(function (a) { return order.indexOf(a) < 0 && run(t, a).kept.length === what[1]; });
        if (!first.length) return null;
        var one = r.pick(first), end = run(t, one).kept.pop(), two = range(low - 6, high + 7).filter(function (a) {
          var got = run(t, a).kept;
          return Math.abs(a - one) > 3 && (what[2] === 'none' ? !got.length : got.length && got.pop() !== end && order.indexOf(a) >= 0 === (what[2] === 'equal'));
        });
        if (what[2] === 'none' && r.bool()) two = two.filter(function (a) { return order.indexOf(a) >= 0; }).concat(two).slice(0, 1);   // the price at the end of the row, where the job is strict
        return two.length && { order: order, t: t, one: one, two: r.pick(two) };
      });
      var t = x.t, name = what[0], a = run(t, x.one), b = run(t, x.two), all = walk(t, 2), cheap = job.on === 'left', found = b.kept.length ? b.kept[b.kept.length - 1] : null, test = 'here.key ' + job.test + ' amount';
      var go = 'here = here.' + job.away, on = 'here = here.' + job.on;
      function call(amount) { return '`' + name + '(' + amount + ')`'; }
      return {
        spec: { job: name, order: x.order, calls: [x.one, x.two] },
        stem: [
          P('A flower shop keeps its bouquets in a search tree, by price in dollars. No two cost the same. The method `' + name + '(amount)` returns the node of **' + job.find + '**. In `best` it keeps the best node so far.'),
          TREES([{ grow: x.order, step: 9 }]),
          CODE('long_enough', { cap: 'The body of the method', edits: [['here.key < need', test]], java: [['here.key < need', test]], mark: [] })
        ],
        parts: [
          part('Place (a)', [[pick('the one line', LINES, go, [
            [on, cheap ? 'This bouquet does not cost enough. On which side do the dearer ones stand?' : 'This bouquet costs too much. On which side do the cheaper ones stand?'],
            ['best = here', 'This bouquet does not fit. Should the method keep it?'],
            ['best = here.key', 'This bouquet does not fit. Should the method keep its price?'],
            ['return best', 'One bouquet does not fit. Does that say anything about all the others?']
          ])]], { why: 'Here the bouquet costs too ' + (cheap ? 'little' : 'much') + ', so only the ' + (cheap ? 'dearer' : 'cheaper') + ' ones can fit. They stand on the ' + job.away + '.' }),
          part('Place (b), in the right order', [[
            pick('the first line', LINES, 'best = here', [
              ['best = here.key', 'The method returns a node, and this keeps a price.'],
              [go, 'Then `best` would get the next node, and not this one. Which line must come first?'],
              [on, 'Then `best` would get the next node, and not this one. Which line must come first?'],
              ['return best', 'This bouquet fits. Is it in `best` already?']
            ]),
            pick('the second line', LINES, on, [
              ['best = here', 'One line keeps the node. What must the other line do, so that the loop goes on?'],
              ['best = here.key', 'The method returns a node, and this keeps a price.'],
              [go, 'This bouquet fits. Which bouquets would be better still, the cheaper ones or the dearer ones?'],
              ['return best', 'There may be a better bouquet. Where must the method look for it?']
            ])
          ]], { why: 'This bouquet fits, so `best` keeps its node. Only a ' + (cheap ? 'cheaper' : 'dearer') + ' one can be better, and those stand on the ' + job.on + '.' }),
          part('The call ' + call(x.one), [[seq('the nodes that `best` holds, one after the other, by price', a.kept, [
            [a.seen, 'Those are all the nodes that the loop looks at. Which of them does it keep in `best`?'],
            [a.kept.slice(-1), 'That is the node at the end. What did `best` hold before that?'],
            [a.kept.slice().reverse(), 'In order: which node does the loop keep first?'],
            [a.seen.filter(function (k) { return a.kept.indexOf(k) < 0; }), 'Do these bouquets fit? Look at the test in the loop.']
          ])]], { why: 'The loop looks at ' + and(a.seen) + '. It keeps ' + and(a.kept) + ', because ' + (a.kept.length === 1 ? 'this one costs' : 'these cost') + job.fits('$' + x.one).slice(4) + '.' }),
          part('The call ' + call(x.two), [[pick('it returns the node of', ['no bouquet'].concat(all.map(function (k) { return '$' + k; })), found === null ? 'no bouquet' : '$' + found, [
            ['no bouquet', 'Does no bouquet ' + job.fits('$' + x.two) + '?']
          ].concat(all.map(function (k) {
            return ['$' + k, unfit(job.test, k, x.two) ? 'Does the bouquet for $' + k + ' ' + job.fits('$' + x.two) + '?' : 'It fits. Is there a ' + (cheap ? 'cheaper' : 'dearer') + ' one that fits too?'];
          })))]], {
            why: found === null ? 'The loop looks at ' + and(b.seen) + '. ' + (b.seen.length === 1 ? 'That one does not fit' : 'None of them fits') + ', so `best` never changes, and the method returns `None` (Java: `null`).'
              : 'The loop looks at ' + and(b.seen) + ', and `best` holds ' + b.kept.join(', then ') + '.'
          })
        ]
      };
    }
  });

  // ---------- question 8: from a walk back to the tree ----------
  // The file comes from a pre-order walk in 40 questions and from a post-order walk in 20. The root has one child only in 9. Then two other
  // orders go into an empty tree: the first gives the same tree in 31 questions, the second in 31, both of them in 10 and none in 8.
  // The parent that is asked for first never stands next to its child in the file
  kind({
    id: 'back', q: 8, land: 2, form: 'Gostan', tag: 'the direction', keeps: 'the rule',
    list: [].concat.apply([], [[1, 2], [3, 1]].map(function (w) { return mix([[[w[0], true, false, false], 7 * w[1]], [[w[0], false, true, false], 7 * w[1]], [[w[0], true, true, false], 2 * w[1]], [[w[0], true, true, true], w[1] + (w[0] === 1 ? 0 : 1)], [[w[0], false, false, false], w[0] === 1 ? 2 : 1], [[w[0], false, false, true], w[0] === 1 ? 4 : 1]]); })),
    make: function (r, what) {
      var place = what[0], pre = place === 1;
      function later(t) {   // the keys of a tree in an order in which every parent comes before its children, which grows the same tree
        var out = [], open = [t];
        while (open.length) { var n = r.pick(open); open = except(open, n).concat([n.left, n.right].filter(Boolean)); out.push(n.key); }
        return out;
      }
      function swapped(t) {   // one child comes in just before its parent, or before the root
        var out = later(t), c = r.pick(out.slice(1)), p = above(t, c).key, i = out.indexOf(p);
        out = except(out, c); out.splice(i, 0, c);
        return out;
      }
      var x = until(r, function () {
        var t = grow(r.shuffle(numbers(r, 7, 102, 985, 15))), file = walk(t, place), root = t.key;
        if (height(t) > 4 || height(t) < 3 || (!t.left || !t.right) !== what[3]) return null;
        var deep = file.filter(function (k) { return looks(t, k).length > 2; }), far = deep.filter(function (k) { return file[file.indexOf(k) + (pre ? -1 : 1)] !== above(t, k).key; });
        if (!far.length) return null;
        var of = r.pick(far), orders = [what[1], what[2]].map(function (keep) { return keep ? later(t) : swapped(t); });
        if (orders.some(function (o) { return same(o, file) || same(o, file.slice().reverse()); }) || same(orders[0], orders[1])) return null;
        var moved = orders.map(function (o) { var g = grow(o); return o.slice(1).filter(function (k) { return k === root || above(g, k).key !== above(t, k).key; }); });
        var ask = orders.map(function (o, i) {
          var still = o.slice(1).filter(function (k) { return moved[i].indexOf(k) < 0 && k !== of; });
          return moved[i].length && r.next() < 0.7 ? r.pick(moved[i]) : still.length ? r.pick(still) : null;
        });
        return ask[0] !== null && ask[1] !== null && ask[0] !== ask[1] && { t: t, file: file, of: of, orders: orders, ask: ask };
      });
      var t = x.t, file = x.file, root = t.key, all = sorted(file), up = above(t, x.of);
      function child(side) {
        var word = side === 'left' ? 'smaller' : 'larger';
        return pick('its ' + side + ' child', ['none'].concat(words(all)), kid(t, side), [['none', 'Is no key ' + word + ' than the root?'], [String(root), 'Can a node be its own child?']].concat(all.map(function (k) {
          return [String(k), k < root === (side === 'left') ? k + ' is ' + word + ' than the root, but it stands further down. Which of the ' + word + ' keys comes ' + (pre ? 'first' : 'last') + ' in the file?'
            : 'On the ' + side + ' of a node stand ' + word + ' keys. Is ' + k + ' ' + word + ' than the root?'];
        })));
      }
      return {
        spec: { walk: pre ? 'pre-order' : 'post-order', file: file, of: x.of, orders: x.orders, ask: x.ask },
        stem: [
          P('A shop for embroidery threads keeps the numbers of its colours in a search tree. In the evening a **' + (pre ? 'pre-order' : 'post-order') + '** walk writes them to a file: **' + list(file) + '**. In the morning the tree is built again from the file.'),
          P('Draw the tree on paper first.')
        ],
        parts: [
          part('The tree', [[
            pick('the root', words(all), String(root), all.map(function (k) { return [String(k), pre ? 'Pre-order means: first the node, then its two parts. Which key does the walk write first?' : 'Post-order means: first the two parts, then the node. Which key does the walk write last?']; })),
            child('left'), child('right')
          ], [sideOf(x.of, up.side), parents('the parent of ' + x.of, file, x.of, up.key, except(file, x.of).map(function (v) {
            var before = file.indexOf(v) < file.indexOf(x.of);
            return [String(v), before !== pre ? (pre ? 'A pre-order walk writes a parent before its children. Does ' + v + ' stand before ' : 'A post-order walk writes a parent after its children. Does ' + v + ' stand after ') + x.of + ' in the file?'
              : looks(t, x.of).indexOf(v) >= 0 ? x.of + ' stands below ' + v + ', but further down. Which key comes between the two?'
              : 'Start at the root, and compare ' + x.of + ' with each node that it meets. Does it come to ' + v + '?'];
          }))]], {
            why: (pre ? 'A pre-order walk writes the root first. ' : 'A post-order walk writes the root last. ') + 'The smaller keys are its left part and the larger ones its right part, and each part begins anew: its own root stands ' + (pre ? 'first' : 'last') + ' in it.',
            show: [TREES([{ nodes: nodes(t), step: 9 }])]
          })
        ].concat(x.orders.map(function (order, i) {
          var g = grow(order), keep = same(g, t), late = order.filter(function (k) { return k !== root && order.indexOf(k) < order.indexOf(above(t, k).key); })[0];
          return part('The same keys go into an empty tree in the order **' + list(order) + '**', [[
            parents('now the parent of ' + x.ask[i] + ' is', order, x.ask[i], above(g, x.ask[i]).key, fromInserts(order, x.ask[i])),
            pick('and the tree is', ['the same as before', 'another one'], keep ? 'the same as before' : 'another one', [
              ['another one', 'The order is another one. Does any key get another parent?'],
              ['the same as before', 'Put the keys in one by one. Does each key get the parent that it had before?']
            ])
          ]], keep ? { why: 'Here too, each key comes in after the key that was its parent. So each key finds its old place.' }
            : { why: above(t, late).key + ' was the parent of ' + late + '. Here ' + late + ' comes in first, so the tree is another one.', show: [TREES([{ nodes: nodes(g), step: 9 }])] });
        }))
      };
    }
  });

  // ---------- question 9: plots that are typed in by a pattern ----------
  // Six patterns: from the smallest to the largest (12 questions), the other way (10), from both ends to the middle (12), the middle first and then
  // up (10), the middle first and then from there to both ends (8), every second one and then the rest (8). Five to ten numbers, so the smallest
  // height is 2 in 34 questions and 3 in 26. The search finds nothing in 16
  var PATTERNS = {
    up: function (k) { return k; },
    down: function (k) { return k.slice().reverse(); },
    ends: function (k) { var out = []; range(0, k.length).forEach(function (i) { out.push(i % 2 ? k[k.length - 1 - (i - 1) / 2] : k[i / 2]); }); return out; },
    middle: function (k) { var m = Math.floor(k.length / 2); return [k[m]].concat(except(k, k[m])); },
    out: function (k) { var m = Math.floor(k.length / 2), out = [k[m]]; range(1, k.length).forEach(function (i) { if (m - i >= 0) out.push(k[m - i]); if (m + i < k.length) out.push(k[m + i]); }); return out; },
    second: function (k) { return k.filter(function (x, i) { return i % 2 === 0; }).concat(k.filter(function (x, i) { return i % 2; })); }
  };
  var SHAPES = {
    up: function () { return 'Each new number is larger than all that are there, so it always goes right. The tree is one long line. '; },
    down: function () { return 'Each new number is smaller than all that are there, so it always goes left. The tree is one long line. '; },
    ends: function () { return 'Each new number lies between the last two, so it goes in below the last one. The tree is one long line that turns at each node. '; },
    middle: function (k) { return k + ' comes first. After it the smaller numbers make a line in its left part, and the larger ones make a line in its right part. '; },
    out: function (k) { return k + ' comes first. After it each smaller number is the smallest so far, and each larger number the largest so far. That makes two lines. '; },
    second: function () { return 'The numbers that come first go up, so they make a line to the right. Each of the others goes in on the left of the next larger one. '; }
  };
  function lowest(n) { var h = 0; while (Math.pow(2, h + 1) - 1 < n) h += 1; return h; }   // the smallest height that has room for n nodes
  kind({
    id: 'line', q: 9, land: 2, form: 'Predict', tag: 'the order of the inserts', keeps: 'the insert and the counting',
    list: [].concat.apply([], [['up', [5, 6, 7, 7, 8, 9]], ['down', [5, 6, 7, 8, 9]], ['ends', [5, 6, 7, 7, 8, 9]], ['middle', [6, 7, 8, 9, 10]], ['out', [6, 7, 9, 10]], ['second', [7, 7, 9, 9]]].map(function (x, i) {
      return [].concat.apply([], x[1].map(function (n, j) { return [[x[0], n, ['there', 'missing'][(i + j) % 2]], [x[0], n, 'there']]; }));
    })),
    make: function (r, what) {
      var n = what[1], low = lowest(n), x = until(r, function () {
        var keys = numbers(r, n, 11, 98, 4), order = PATTERNS[what[0]](keys), t = grow(order), pool, good, near;
        var gaps = range(keys[0] + 2, keys[n - 1] - 1).filter(function (k) { return keys.every(function (v) { return Math.abs(v - k) > 1; }) && looks(t, k).length > 1; });
        var finds = what[2] === 'missing' ? gaps : keys.filter(function (k) { return looks(t, k).length > 2; });
        for (var i = 0; i < 400 && !good; i++) { var o = r.shuffle(keys); if (height(grow(o)) === low) good = o; }
        if (!finds.length || !good) return null;
        for (i = 0; i < 400 && !near; i++) { var a = r.int(1, n - 1), b = r.int(1, n - 1), c = good.slice(); c[a] = good[b]; c[b] = good[a]; if (height(grow(c)) === low + 1) near = c; }
        pool = Object.keys(PATTERNS).filter(function (p) { return p !== what[0] && p !== 'up'; }).map(function (p) { return PATTERNS[p](keys); }).filter(function (o) { return height(grow(o)) > low; });
        return near && pool.length && { keys: keys, order: order, t: t, find: r.pick(finds), good: good, orders: r.shuffle([good, near, r.pick(pool)]) };
      });
      var t = x.t, h = height(t), way = looks(t, x.find), c = way.length, there = way[c - 1] === x.find, three = 'Put in the first three numbers one by one. To which side does each new one go?';
      function name(o, i) { return 'order ' + (i + 1); }
      return {
        spec: { order: x.order, find: x.find, orders: x.orders },
        stem: [
          P('An allotment garden has numbered plots. Somebody types in the plots that are still free, and `insert` puts each number into a search tree that was empty before. The numbers come in ' + ({ up: 'from the smallest to the largest: ', down: 'from the largest to the smallest: ' }[what[0]] || 'this order: ') + '**' + list(x.order) + '**.'),
          P('Height counts links. A search counts the nodes that it looks at, the root included.')
        ],
        parts: [
          part('The tree that these ' + n + ' numbers make', [[num('its height', h, [
            [h + 1, LINKS],
            [n - 1, what[0] === 'second' ? 'Do all nodes stand on one way? Some of them have two children.' : 'Do all nodes stand on one way? Some go to the left of ' + x.order[0] + ' and some to the right.'],
            [n, 'That is the number of all nodes. Count the links on one way only.'],
            [low, three], [low + 1, three], [1, three]
          ])]], { why: SHAPES[what[0]](x.order[0]) + wayDown(t), show: [TREES([{ grow: x.order, small: true, way: longest(t) }])] }),
          part('A search for ' + x.find + (there ? '' : ', which is not in the tree'), [[num('nodes that it looks at', c, [
            [c - 1, NODES],
            [there ? c + 1 : null, 'The search stops as soon as it finds the number.'], [there ? null : c + 1, NO_NONE],
            [n, there ? ONE_WAY : 'Does a search that finds nothing have to look at every node? It goes one way down.'],
            [1, 'The program starts at the root. Which number came in first?'],
            [0, there ? ROOT_TOO : 'How does the program find out that ' + x.find + ' is not there?'],
            [low + 1, 'Each step leaves out half only if the two parts of a node are equally large. Follow the links of this tree.']
          ].filter(function (w) { return w[0] !== null; }))]], { why: 'It looks at ' + and(way) + '.' + (there ? '' : ' Then the side is empty on which ' + x.find + ' would stand, and the search stops.') }),
          part('The same ' + n + ' numbers may come in any order', [[num('the smallest height that is possible', low, [
            [low + 1, 'That counts the rows. Height counts the links between them.'],
            [low - 1, (low === 1 ? 'One row has' : 'In ' + low + ' rows there') + ' is room for ' + (Math.pow(2, low) - 1) + ' nodes only.'],
            [n - 1, 'Could a number from the middle of the list come in first?'],
            [Math.floor(n / 2), 'A node can have two children. How many nodes have room in the first three rows?'],
            [0, 'That is the height of a tree of one node.']
          ])]], { why: (low + 1) + ' full rows have room for ' + (Math.pow(2, low + 1) - 1) + ' nodes, and ' + low + ' rows for ' + (Math.pow(2, low) - 1) + ' only. So ' + n + ' nodes need ' + (low + 1) + ' rows, with ' + low + ' links from the first to the last.' }),
          part('One of these orders gives this height. ' + x.orders.map(function (o, i) { return '**Order ' + (i + 1) + ':** ' + list(o) + '.'; }).join(' '), [[pick('it is', x.orders.map(name), name(x.good, x.orders.indexOf(x.good)), x.orders.map(function (o, i) {
            return [name(o, i), 'Put its numbers in one by one. The longest way down in this tree has ' + height(grow(o)) + ' links.'];
          }))]], { why: wayDown(grow(x.good)) + ' No order of these ' + n + ' numbers can do better.', show: [TREES([{ grow: x.good, small: true }])] })
        ]
      };
    }
  });
});
