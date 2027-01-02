/* Lists, arrays, trees, the slots of a hash table and two sets in circles on the marking pages, drawn from data. It is the
   site's half of typeset/lists.typ, trees.typ, slots.typ and circles.typ: the same dictionaries, the same millimetres.
   index.html loads it beside network.js. tools/check-site.js compares its sizes with those of the printed half.

   A block of a stem or of a model answer: { t: "adt", items: [ item, ... ] }. An item has "p" and may have "cap":
     { p: "list", values: ["bag", "cap"], ... }                     a row of nodes: the options of `chain` in lists.typ
     { p: "list", size: [84, 28], boxes: [...], arrows: [...] }     any picture of a list, as `linked` takes it, with cells and places
     { p: "array", values: ["bag", "cap", ""], start: 1, ... }      boxes side by side: the options of `slots` in lists.typ
     { p: "tree", nodes: [{ key, parent, side }, ...], ... }        a tree: the options of `tree` in trees.typ. In place of nodes,
           grow: [38, 24, 65] is the search tree that grows when these keys come in one by one
     { p: "slots", keys: [[], [26, 34]], kind: "chain", ... }       a hash table: the dictionary of slots.typ
     { p: "circles", names, first, both, second, ... }              two sets: the dictionary of circles.typ
   What stands in them is said option by option at the heads of those files, and nothing else may stand in them. In place of a
   Typst length there is a number of millimetres, and a null is Typst's none. An answer never stands beside its own blank.
   A picture in which boxes lie on each other, or an arrow runs through a box or through words, is refused. So is a key in
   two slots, and an item in two parts of the circles. loose: true lets one pass that somebody has looked at, such as a
   picture with a planted mistake. */
(function (root) {
  'use strict';
  var node = typeof module !== 'undefined' && module.exports;
  var A = {};
  var PT = 0.3528;                                    // a point in millimetres
  var CELL = 3.2;                                     // the part of a node that holds a reference, in mm
  // how wide each sign of ASCII is in Fira Sans Condensed, from the space on, in hundredths of its size
  var SIGNS = [21, 23, 42, 51, 50, 79, 69, 22, 30, 30, 42, 48, 23, 38, 23, 47, 55, 42, 46, 47, 51, 49, 52, 43, 53, 52, 23, 23, 47, 47, 47, 44, 92, 54, 56, 52, 60, 47, 44, 59, 60, 27, 29, 58, 46, 72, 60, 63, 54, 63, 56, 52, 49, 59, 52, 77, 53, 54, 49, 30, 47, 30, 51, 47, 32, 50, 54, 44, 54, 51, 33, 50, 52, 26, 26, 51, 27, 76, 52, 53, 54, 54, 37, 44, 35, 52, 47, 69, 47, 48, 42, 29, 33, 29, 47];
  function keys(o) { return Object.keys(o || {}); }
  function has(a, x) { return list(a).indexOf(x) >= 0; }
  function need(ok, say) { if (!ok) throw new Error(say); }
  function or(v, d) { return v == null ? d : v; }
  function list(v) { return v == null || v === false ? [] : Array.isArray(v) ? v : [v]; }
  function most(a) { return Math.max.apply(null, a); }
  function least(a) { return Math.min.apply(null, a); }
  function one(v) { return Math.round(v * 10) / 10; }
  function range(n) { return Array.from({ length: n }, function (x, i) { return i; }); }
  function wide(s, pt) { return Array.from(String(s)).reduce(function (w, c) { return w + or(SIGNS[c.charCodeAt(0) - 32], 52); }, 0) / 100 * pt * PT; }   // words in mm
  function thin(s, pt) { return wide(s, pt) * 0.925; }                       // the same in the narrower face that trees and tables have
  function code(s, pt) { return Array.from(String(s)).length * 0.6 * pt * PT; }
  function fit(s, room, pt, how) { while (pt > 5 && how(s, pt) > room) pt -= 0.2; return pt; }   // words get smaller until they fit, as in print
  function meet(p, q, air) { return p[0] + air < q[2] && q[0] + air < p[2] && p[1] + air < q[3] && q[1] + air < p[3]; }
  function within(r, p, air) { return r[0] + air < p[0] && p[0] < r[2] - air && r[1] + air < p[1] && p[1] < r[3] - air; }

  // ---------- 1. a list: nodes with their references, the starts (head, tail) and the end ----------
  // a row of nodes as a picture, number for number as chain-data() in lists.typ
  function chain(it) {
    var v = it.values, n = v.length, two = !!it.double, ring = !!it.ring, h = or(it.h, 7), gap = or(it.gap, 8), sw = or(it['start-w'], 10), ew = or(it['end-w'], 11), air = 0.5;
    var notes = list(it.notes), y = it.places != null ? 4 : 0, x = 0, up = two ? y + h * 0.3 : y + h / 2, down = two ? y + h * 0.7 : up, boxes = [], lines = [], x0, right, bottom, last, deep, far, near;
    var w = it.w == null ? most([13].concat(v.map(function (s) { return s == null ? 0 : Math.ceil(wide(s, 8.2)) + 4; }))) + (it.cells ? (two ? 2 : 1) * CELL : 0) : it.w;
    function word(k, usual, left) { var s = k in it ? it[k] : left; return s === true ? usual : or(s || null, null); }
    function shows(ref) { return or(it.arrows, true) === true || it.arrows === ref; }
    function from(p) { return it.cells ? null : p; }                         // with cells the program finds where an arrow starts
    var head = word('head', 'head', true), tail = word('tail', 'tail', false), end = 'end' in it ? it.end : 'None', front = or(it.front, null);
    if (two && front !== null && head === null) { boxes.push({ id: 'front', holds: front, x: 0, y: y, w: ew, h: h, kind: 'end' }); x = ew + gap; }
    if (head !== null) {
      boxes.push({ id: 'head', holds: head, x: 0, y: y, w: sw, h: h, kind: 'start' });
      x = sw + gap * 0.8;
      lines.push({ from: 'head', to: '0', ref: 'head', path: [[sw + air, y + h / 2], [x - air, y + h / 2]] });
    }
    x0 = x;
    v.forEach(function (s, i) {
      var at = x0 + i * (w + gap);
      boxes.push({ id: String(i), holds: s, x: at, y: y, w: w, h: h, kind: 'node', place: it.places == null ? null : it.places + i, note: or(notes[i], null), 'new': has(it['new'], i), gone: has(it.gone, i) });
      if (i + 1 < n && shows('next')) lines.push({ from: String(i), to: String(i + 1), ref: 'next', path: [from([at + w + air, up]), [at + w + gap - air, up]] });
      if (i > 0 && two && shows('prev')) lines.push({ from: String(i), to: String(i - 1), ref: 'prev', path: [from([at - air, down]), [at - gap + air, down]] });
    });
    right = x0 + n * w + (n - 1) * gap;
    bottom = y + h + (notes.some(function (s) { return s != null; }) ? 4 : 0);
    if (two && front !== null && head === null && shows('prev')) lines.push({ from: '0', to: 'front', ref: 'prev', path: [from([x0 - air, down]), [ew + air, down]] });
    if (!ring && end != null) {
      boxes.push({ id: 'end', holds: end, x: right + gap, y: y, w: ew, h: h, kind: 'end' });
      if (shows('next')) lines.push({ from: String(n - 1), to: 'end', ref: 'next', path: [from([right + air, up]), [right + gap - air, up]] });
      right += gap + ew;
    }
    if (tail !== null && (ring || end == null)) {
      boxes.push({ id: 'tail', holds: tail, x: right + gap * 0.8, y: y, w: sw, h: h, kind: 'start' });
      lines.push({ from: 'tail', to: String(n - 1), ref: 'tail', path: [[right + gap * 0.8 - air, y + h / 2], [right + air, y + h / 2]] });
      right += gap * 0.8 + sw;
    }
    if (ring && shows('next')) {
      last = x0 + (n - 1) * (w + gap); deep = bottom + 5.5;
      far = it.cells ? last + w - CELL / 2 : last + w - 4; near = it.cells ? x0 + (two ? CELL + 2 : 4) : x0 + 4;
      lines.push({ from: String(n - 1), to: '0', ref: 'next', path: [from([far, y + h + air]), [far, deep], [near, deep], [near, y + h + air]] });
      bottom += 6.5;
      if (two && shows('prev')) {
        far = it.cells ? x0 + CELL / 2 : x0 + 8; near = it.cells ? last + w - CELL - 2 : last + w - 8;
        lines.push({ from: '0', to: String(n - 1), ref: 'prev', path: [from([far, y + h + air]), [far, deep - 2.5], [near, deep - 2.5], [near, y + h + air]] });
      }
    }
    return { size: [right, bottom], boxes: boxes, arrows: lines, cells: it.cells ? (two ? 'both' : 'next') : null, places: it.places != null };
  }
  A.chain = chain;
  function pictureOf(it) { return it.values ? chain(it) : it; }
  function drawn(a) { return !a.blank && a.from != null; }
  function boxOf(p, id) { return p.boxes.filter(function (b) { return b.id === id; })[0]; }
  function middle(b) { return [b.x + b.w / 2, b.y + b.h / 2]; }
  function edge(b, to) {                              // where a line from the middle of a box towards a point leaves the box, with a little air
    var c = middle(b), dx = to[0] - c[0], dy = to[1] - c[1], far = Math.sqrt(dx * dx + dy * dy), t = Math.min(dx ? b.w / 2 / Math.abs(dx) : 1e9, dy ? b.h / 2 / Math.abs(dy) : 1e9);
    return [c[0] + dx * t + dx / far * 0.5, c[1] + dy * t + dy / far * 0.5];
  }
  function spot(p, b, ref) {                          // where a reference starts inside its node, when the nodes show their parts
    if (!p.cells || b.kind !== 'node') return null;
    if (p.cells === 'next') return ref === 'next' ? [b.x + b.w - CELL / 2, b.y + b.h / 2] : null;
    return ref === 'next' ? [b.x + b.w - CELL / 2, b.y + b.h * 0.3] : ref === 'prev' ? [b.x + CELL / 2, b.y + b.h * 0.7] : null;
  }
  function wayOf(p, a) {                              // the points of an arrow, its tip at the last
    var from = boxOf(p, a.from), to = boxOf(p, a.to), start = spot(p, from, a.ref), pts, s, n;
    if (!a.path) { s = start || edge(from, middle(to)); return [s, start ? edge(to, s) : edge(to, middle(from))]; }
    pts = a.path.slice(); n = pts.length;
    if (pts[0] === null) pts[0] = start || edge(from, pts[1]);
    if (pts[n - 1] === null) pts[n - 1] = edge(to, pts[n - 2]);
    return pts;
  }
  function longest(pts) {                             // the middle of the longest stretch of a line
    var best = [0, pts[0]];
    pts.slice(1).forEach(function (q, i) { var p = pts[i], l = Math.sqrt(Math.pow(q[0] - p[0], 2) + Math.pow(q[1] - p[1], 2)); if (l > best[0]) best = [l, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]]; });
    return best[1];
  }
  function dots(pts) {                                // points along a line, half a millimetre apart
    var out = [];
    pts.slice(1).forEach(function (q, i) { var p = pts[i], n = Math.max(1, Math.ceil(Math.sqrt(Math.pow(q[0] - p[0], 2) + Math.pow(q[1] - p[1], 2)) / 0.5)), k; for (k = 0; k <= n; k += 1) out.push([p[0] + (q[0] - p[0]) * k / n, p[1] + (q[1] - p[1]) * k / n]); });
    return out;
  }
  function frameOf(b) { return [b.x, b.y, b.x + b.w, b.y + b.h]; }
  function wordsOf(p, b) {                            // the words round a box, each as a rectangle: its place, its note, its letter
    var c = b.x + b.w / 2, out = [], w;
    if (p.places && b.place != null) { w = code(b.place, 6.6) / 2; out.push([c - w, b.y - 3.1, c + w, b.y - 0.5]); }
    if (b.note != null && b.note !== false) { w = wide(b.note, 7.2) / 2; out.push([c - w, b.y + b.h + 1, c + w, b.y + b.h + 3.9]); }
    if (b.letter) out.push([b.x - 1.9, b.y - 1.9, b.x + 1.9, b.y + 1.9]);
    return out;
  }
  function stepOf(a, way) { var m = a.label || longest(way); return a.step == null ? null : [m[0] - 1.75, m[1] - 1.75, m[0] + 1.75, m[1] + 1.75]; }
  function listFlaws(p) {
    var bad = [], all = (p.arrows || []).filter(drawn), ways = all.map(function (a) { return wayOf(p, a); }), called = namesOf(p);
    function line(a) { return 'the arrow from ' + called[a.from] + ' to ' + called[a.to]; }
    p.boxes.forEach(function (a, i) { p.boxes.slice(i + 1).forEach(function (b) { if (meet(frameOf(a), frameOf(b), 0.1)) bad.push(called[a.id] + ' and ' + called[b.id] + ' lie on each other'); }); });
    all.forEach(function (a, i) {
      var pts = dots(ways[i]), number = stepOf(a, ways[i]);
      p.boxes.forEach(function (b) {
        if (b.id !== a.from && b.id !== a.to && pts.some(function (q) { return within(frameOf(b), q, 0.2); })) bad.push(line(a) + ' runs through ' + called[b.id]);
        if (wordsOf(p, b).some(function (r) { return pts.some(function (q) { return within(r, q, 0.1); }); })) bad.push(line(a) + ' runs through the words at ' + called[b.id]);
        if (number && meet(number, frameOf(b), 0.2)) bad.push('the number ' + a.step + ' lies on ' + called[b.id] + ': give it a label, two numbers that say where it stands');
      });
      if (number) all.forEach(function (b, j) { if (i !== j && dots(ways[j]).some(function (q) { return within(number, q, 0.3); })) bad.push(line(b) + ' runs through the number ' + a.step); });
    });
    return bad;
  }
  function listReach(p) {
    var r = [[0, 0, p.size[0], p.size[1]]];
    p.boxes.forEach(function (b) { r.push(frameOf(b)); r = r.concat(wordsOf(p, b)); });
    (p.arrows || []).filter(drawn).forEach(function (a) { var way = wayOf(p, a), n = stepOf(a, way); if (n) r.push(n); way.forEach(function (q) { r.push([q[0] - 0.6, q[1] - 0.6, q[0] + 0.6, q[1] + 0.6]); }); });
    return r;
  }

  // ---------- 2. an array: boxes side by side ----------
  function arrayPlan(it) {
    var w = or(it.w, 11), h = or(it.h, 7.5), gap = or(it.gap, 0), n = it.values.length, start = 'start' in it ? it.start : 0, over = list(it.moves).length ? 5 : 0, row = start === null ? 0 : 3.6, above = or(it.numbers, 'above') === 'above';
    return { w: w, h: h, n: n, start: start, over: over, y: over + (above ? row : 0), numbers: above ? over : over + h + 0.5, x: function (i) { return i * (w + gap); }, size: [n * w + (n - 1) * gap, over + row + h] };
  }

  // ---------- 3. a tree: every node has a column of its own, in the order of a walk in order ----------
  function grow(all) {                                // the search tree of these keys: smaller to the left, the others to the right
    var nodes = [];
    all.forEach(function (k) {
      var parent = null, side = null, here = nodes.length ? nodes[0].key : null;
      function under(s) { return nodes.filter(function (n) { return n.parent === parent && n.side === s; })[0]; }
      while (here !== null) { parent = here; side = k < here ? 'left' : 'right'; here = under(side) ? under(side).key : null; }
      nodes.push({ key: k, parent: parent, side: side });
    });
    return nodes;
  }
  A.grow = grow;
  function nodesOf(it) { return it.grow ? grow(it.grow) : it.nodes; }
  function treePlan(it) {
    var nodes = nodesOf(it), small = !!it.small, step = or(it.step, small ? 8 : 11), rise = or(it.rise, small ? 6.9 : 9.2), h = or(it.h, small ? 5.2 : 6.2), left = it.heights ? 7 : 0, at = {}, order = [], rows, T;
    function kid(key, side) { return nodes.filter(function (n) { return n.parent === key && n.side === side; })[0]; }
    function walk(n, row) { if (!n) return; walk(kid(n.key, 'left'), row + 1); at[n.key] = { row: row, col: order.length }; order.push(n); walk(kid(n.key, 'right'), row + 1); }
    walk(nodes.filter(function (n) { return n.parent === null; })[0], 0);
    rows = order.length ? most(order.map(function (n) { return at[n.key].row; })) + 1 : 0;
    T = { nodes: nodes, order: order, at: at, rows: rows, step: step, rise: rise, h: h, pt: it.h == null ? small ? 7.6 : 9 : 9 * h / 6.2, size: [left + nodes.length * step, h + (rows - 1) * rise] };
    T.x = function (key) { return left + (at[key].col + 0.5) * step; };
    T.y = function (key) { return h / 2 + at[key].row * rise; };
    T.w = function (key) { return has(it.blank, key) ? h + 3 : Math.max(h, thin(key, T.pt) + 2.6); };
    T.box = function (key) { return [T.x(key) - T.w(key) / 2, T.y(key) - h / 2, T.x(key) + T.w(key) / 2, T.y(key) + h / 2]; };
    T.tag = function (n) {                            // the words on the link to a node, in the strip between the two rows. A steep link has them beside it
      var w = thin(it.words[n.key], 7.4) + 1.4, x = (T.x(n.parent) + T.x(n.key)) / 2, y = (T.y(n.parent) + T.y(n.key)) / 2, steep = Math.abs(at[n.key].col - at[n.parent].col) < 2;
      x += !steep ? -w / 2 : n.side === 'right' ? 1.3 : -w - 1.3; y -= steep ? 0.9 : 0;
      return [x, y - 1.7, x + w, y + 1.7];
    };
    T.note = function (n) {                           // a letter at the shoulder of a node. The link to a left child comes from the right, so its letter stands at the left
      var b = T.box(n.key), w = wide(it.notes[n.key], 7.4);
      return n.side === 'left' ? [b[0] - 0.3 - w, b[1] - 1.2, b[0] - 0.3, b[1] + 1.6] : [b[2] + 0.3, b[1] - 1.2, b[2] + 0.3 + w, b[1] + 1.6];
    };
    return T;
  }
  A.places = function (it) { return treePlan(it).at; };   // the row and the column of every node, as tree-places() in trees.typ
  function treeFlaws(it) {
    var T = treePlan(it), bad = [], tags = T.nodes.filter(function (n) { return keys(it.words).indexOf(String(n.key)) >= 0; }), notes = T.nodes.filter(function (n) { return keys(it.notes).indexOf(String(n.key)) >= 0; });
    T.nodes.forEach(function (a, i) { T.nodes.slice(i + 1).forEach(function (b) { if (meet(T.box(a.key), T.box(b.key), 0.1)) bad.push(a.key + ' and ' + b.key + ' lie on each other: give the columns more room with step'); }); });
    tags.forEach(function (a, i) {
      T.nodes.forEach(function (b) { if (meet(T.tag(a), T.box(b.key), 0.2)) bad.push('the words on the link to ' + a.key + ' lie on ' + b.key); });
      tags.slice(i + 1).forEach(function (b) { if (meet(T.tag(a), T.tag(b), 0.1)) bad.push('the words on the links to ' + a.key + ' and ' + b.key + ' lie on each other'); });
    });
    notes.forEach(function (a) { T.nodes.forEach(function (b) { if (b.key !== a.key && meet(T.note(a), T.box(b.key), 0.2)) bad.push('the letter at ' + a.key + ' lies on ' + b.key); }); });
    return bad;
  }
  function treeReach(it) {
    var T = treePlan(it), r = [[0, 0, T.size[0], T.size[1]]].concat(T.nodes.map(function (n) { return T.box(n.key); }));
    T.nodes.forEach(function (n) { if (n.key in Object(it.words)) r.push(T.tag(n)); if (n.key in Object(it.notes)) r.push(T.note(n)); });
    return r;
  }

  // ---------- 4. the slots of a hash table ----------
  function slotsPlan(it) {
    var n = it.keys.length, chain = it.kind === 'chain', w = or(it.w, 9.6), first = or(it.first, 0), top = 3.6;
    var rows = chain ? most([or(it.rows, 1), 1].concat(it.keys.map(function (k) { return k.length; }))) : 1, tall = chain ? 2 + rows * 4.8 + (rows - 1) * 1.6 : 7;
    return {
      n: n, chain: chain, w: w, first: first, top: top, rows: rows, tall: tall, size: [n * w, top + tall + (keys(it.under).length ? 3.8 : 0)],
      row: function (r) { return top + 1 + r * 6.4; },                         // the upper edge of a key in a chain
      asked: function (i) { return it.ask === 'all' || has(it.ask, i + first); },
      under: function (i) { return or(Object(it.under)[i + first], null); }, mark: function (i) { return or(Object(it.mark)[i + first], null); }
    };
  }
  function slotsFlaws(it) {
    var S = slotsPlan(it), bad = [];
    it.keys.forEach(function (all, i) {
      var word = S.under(i), next = S.under(i + 1);
      all.forEach(function (k) { if (thin(k, S.chain ? 9 : 9.6) > S.w - (S.chain ? 2.8 : 1.4)) bad.push('the key ' + k + ' is too wide for its slot: make the slots wider with w'); });
      if (word && next && (thin(word, 7.8) + thin(next, 7.8)) / 2 > S.w - 0.8) bad.push('the words under the slots ' + (i + S.first) + ' and ' + (i + S.first + 1) + ' run into each other');
    });
    return bad;
  }
  function slotsReach(it) {
    var S = slotsPlan(it), r = [[0, 0, S.size[0], S.size[1]]];
    it.keys.forEach(function (all, i) {
      var x = i * S.w, w = S.under(i) ? thin(S.under(i), 7.8) / 2 : 0;
      if (w) r.push([x + S.w / 2 - w, S.top, x + S.w / 2 + w, S.size[1]]);
      if (S.mark(i) !== null) r.push([x + S.w - 2.7, S.top - 2.4, x + S.w + 0.9, S.top + 1.2]);
    });
    return r;
  }

  // ---------- 5. two sets as two circles ----------
  function ringsPlan(it) {
    var small = !!it.small, inside = !!it.inside, r = small ? 5 : 20, names = small ? [null, null] : or(it.names, [null, null]), head = names.some(function (x) { return x != null; }) ? 5.6 : 0, y = 0.5 + head + r;
    // the middles stand one radius apart. Inside: the first circle is smaller, and stands a little to the left
    var A = { x: 0.5 + (inside ? 0.74 : 1) * r, y: y, r: (inside ? 0.62 : 1) * r }, B = { x: 0.5 + (inside ? 1 : 2) * r, y: y, r: r }, R;
    R = { small: small, inside: inside, r: r, A: A, B: B, names: names, parts: inside ? ['both', 'second'] : ['first', 'both', 'second'], size: [(inside ? 2 : 3) * r + 1, 2 * r + head + 1] };
    R.mid = inside ? { both: A.x, second: (A.x + A.r + B.x + B.r) / 2 } : { first: 0.5 + 0.5 * r, both: 0.5 + 1.5 * r, second: 0.5 + 2.5 * r };
    R.low = function (part) { return inside && part === 'both' && names[0] != null; };   // the name of an inner circle stands inside it, so its items move down and closer together
    R.item = function (part, i, n) { var low = R.low(part); return [R.mid[part], y + (low ? 2.6 : 0) + (i - (n - 1) / 2) * (low ? 6.2 : 7.5)]; };
    R.reach = function (p, q) { var d = p.r * p.r - Math.pow(q - y, 2); return d > 0 ? Math.sqrt(d) : 0; };      // how far a circle reaches to each side of its middle at this height
    R.rule = function (part, i, n) {                  // a line to write on. All lines of a part have one length, and each end stays 1 mm or more away from the circles
      var x = R.mid[part], top = y + (R.low(part) ? 2.6 : 0) + 2.6, at = function (k) { return top + (k - (n - 1) / 2) * 8.9; }, half = least(range(n).map(function (k) {
        var a = R.reach(A, at(k)), b = R.reach(B, at(k)), left = part === 'first' || inside && part === 'both' ? A.x - a : part === 'both' ? B.x - b : A.x + a, right = part === 'first' ? B.x - b : part === 'both' ? A.x + a : B.x + b;
        return Math.min(x - left, right - x) - 1;
      }).concat(0.31 * r));
      return [x - half, at(i), 2 * half];
    };
    R.name = function (k) { return inside && !k ? [A.x, y - A.r + 3.6, 8.6] : [inside ? B.x : k ? B.x + 0.12 * r : A.x - 0.12 * r, 0.5 + head - 2.9, 9.4]; };
    R.holds = function (part, p) {                    // does a point lie in this part? How far it is from the nearest line, in mm: less than 0 is outside
      var a = A.r - Math.sqrt(Math.pow(p[0] - A.x, 2) + Math.pow(p[1] - y, 2)), b = r - Math.sqrt(Math.pow(p[0] - B.x, 2) + Math.pow(p[1] - y, 2));
      return part === 'first' ? Math.min(a, -b) : part === 'second' ? Math.min(b, -a) : Math.min(a, b);
    };
    return R;
  }
  function plain(s, pt) { return wide(s, pt) * 1.13; }                         // the same words in Fira Sans, as the items of a set have them
  function ringsFlaws(it) {
    var R = ringsPlan(it), bad = [];
    R.parts.forEach(function (part) {
      var all = list(it[part]), n = or(Object(it.ask)[part], 0);
      all.forEach(function (s, i) {
        var q = R.item(part, i, all.length), w = plain(s, 10) / 2;
        if (least([[-w, -1.5], [w, -1.5], [-w, 1.5], [w, 1.5]].map(function (d) { return R.holds(part, [q[0] + d[0], q[1] + d[1]]); })) < 0.2) bad.push(s + ' does not fit into its part of the circles');
      });
      if (n && R.rule(part, 0, n)[2] < 7) bad.push('there is no room for ' + n + ' lines to write on in one part');
    });
    if (R.names[0] != null && R.names[1] != null && !R.inside && wide(R.names[0], 9.4) / 2 + wide(R.names[1], 9.4) / 2 > 1.24 * R.r - 1.5) bad.push('the two names run into each other');
    if (R.names[0] != null && R.inside && wide(R.names[0], 8.6) > 14) bad.push('the name ' + R.names[0] + ' does not fit into the inner circle');
    return bad;
  }
  function ringsReach(it) {
    var R = ringsPlan(it);
    return [[0, 0, R.size[0], R.size[1]]].concat(R.names.map(function (s, k) { var q = R.name(k), w = wide(or(s, ''), q[2]) / 2; return s == null ? [0, 0, 1, 1] : [q[0] - w, 0, q[0] + w, 1]; }));
  }
  function hatch(R, part) {                           // slanting lines across a part, so that it is seen without its colour: for each line the stretches that lie in the part, as in print
    var gap = R.small ? 0.95 : 1.7, s = Math.SQRT2, out = [], A = R.A, B = R.B, k, a, b, p, q;
    function through(c) { var off = k - (c.x + c.y) / s, half = Math.sqrt(Math.max(0, c.r * c.r - off * off)), mid = (c.x - c.y) / s; return half ? [mid - half, mid + half] : null; }
    function put(from, to) { if (to > from) out.push([(k + from) / s, (k - from) / s, (k + to) / s, (k - to) / s]); }
    for (k = Math.min(A.x, B.x) / s + A.y / s - B.r + gap / 2; k < Math.max(A.x, B.x) / s + A.y / s + B.r; k += gap) {
      a = through(A); b = through(B); p = part === 'second' ? b : a; q = part === 'second' ? a : b;
      if (part === 'both') { if (a && R.inside) put(a[0], a[1]); else if (a && b) put(Math.max(a[0], b[0]), Math.min(a[1], b[1])); }
      else if (p && (!q || q[1] <= p[0] || q[0] >= p[1])) put(p[0], p[1]);
      else if (p) { put(p[0], q[0]); put(q[1], p[1]); }
    }
    return out;
  }

  // ---------- all kinds together ----------
  var SIZE = { list: function (it) { return pictureOf(it).size; }, array: function (it) { return arrayPlan(it).size; }, tree: function (it) { return treePlan(it).size; }, slots: function (it) { return slotsPlan(it).size; }, circles: function (it) { return ringsPlan(it).size; } };
  var REACH = { list: function (it) { return listReach(pictureOf(it)); }, array: function (it) { var s = arrayPlan(it).size; return [[0, 0, s[0], s[1]]]; }, tree: treeReach, slots: slotsReach, circles: ringsReach };
  var FLAWS = {
    list: function (it) { return listFlaws(pictureOf(it)); }, tree: treeFlaws, slots: slotsFlaws, circles: ringsFlaws,
    array: function (it) { var w = arrayPlan(it).w; return it.values.filter(function (v) { return v != null && wide(v, 5) > w - 1.4; }).map(function (v) { return v + ' is too wide for its box: make the boxes wider with w'; }); }
  };
  A.size = function (it) { return SIZE[it.p](it); };                           // width and height in mm, as in print
  A.reach = function (it) {                                                    // what the picture covers: letters and words may stand over the edge of that size
    var r = REACH[it.p](it);
    return [0, 1, 2, 3].map(function (k) { return (k < 2 ? least : most)(r.map(function (q) { return q[k]; })); });
  };
  A.flaws = function (it) { return FLAWS[it.p](it); };

  // ---------- data that is not sound is refused, with a sentence that says what is wrong ----------
  var TAKES = {
    row: ['p', 'cap', 'loose', 'values', 'double', 'ring', 'head', 'tail', 'end', 'front', 'w', 'h', 'gap', 'start-w', 'end-w', 'cells', 'arrows', 'places', 'notes', 'new', 'gone'],
    picture: ['p', 'cap', 'loose', 'size', 'boxes', 'arrows', 'cells', 'places', 'changed'],   // changed: how many references were set, for the words of a page. It is not drawn
    box: ['id', 'holds', 'x', 'y', 'w', 'h', 'kind', 'place', 'note', 'letter', 'new', 'gone'], arrow: ['from', 'to', 'ref', 'path', 'strong', 'step', 'label', 'old', 'blank'],
    array: ['p', 'cap', 'loose', 'values', 'start', 'numbers', 'w', 'h', 'gap', 'mark', 'blank', 'moves'],
    tree: ['p', 'cap', 'loose', 'nodes', 'grow', 'small', 'step', 'rise', 'h', 'way', 'new', 'gone', 'blank', 'words', 'notes', 'heights'], node: ['key', 'parent', 'side'],
    slots: ['p', 'cap', 'loose', 'keys', 'kind', 'new', 'under', 'ask', 'mark', 'rows', 'w', 'first'],
    circles: ['p', 'cap', 'loose', 'names', 'first', 'both', 'second', 'fill', 'ask', 'inside', 'small']
  };
  function only(o, what, where) { need(o && typeof o === 'object' && !Array.isArray(o), where + ' is not there'); keys(o).forEach(function (k) { need(has(TAKES[what], k), where + ' has no option "' + k + '"'); }); }
  function amount(v) { return typeof v === 'number' && isFinite(v); }
  function whole(v, a, b) { return amount(v) && Math.floor(v) === v && v >= a && v <= b; }
  function point(p) { return Array.isArray(p) && p.length === 2 && p.every(amount); }
  function oneOf(v, all, where) { need(v == null || has(all, v), where + ' "' + v + '" is not known'); }
  function sign(v) { return (typeof v === 'string' && v !== '') || amount(v); }   // a word or a number
  function sizes(it, all) { all.forEach(function (k) { need(it[k] == null || (amount(it[k]) && it[k] >= (k === 'gap' ? 0 : 1) && it[k] <= 200), k + ' is a number of millimetres'); }); }
  function places(it, all, n) { all.forEach(function (k) { list(it[k]).forEach(function (i) { need(whole(i, 0, n - 1), k + ': there is no box ' + i + ', they are counted from 0 to ' + (n - 1)); }); }); }
  var CHECK = {
    list: function (it) {
      var ids, p = it;
      if (it.values) {
        only(it, 'row', 'this row'); need(Array.isArray(it.values) && it.values.length, 'a row without nodes'); need(it.values.every(function (v) { return v === null || sign(v); }), 'values takes words and numbers, and null for a line to write on');
        sizes(it, ['w', 'h', 'gap', 'start-w', 'end-w']); places(it, ['new', 'gone'], it.values.length); oneOf(it.arrows, [true, false, 'next', 'prev'], 'arrows');
        need(it.places == null || whole(it.places, 0, 1e4), 'places takes the number of the first node'); need(list(it.notes).length <= it.values.length, 'there are more notes than nodes');
        need(!it.tail || it.ring || ('end' in it && it.end === null), 'a row shows its end or its tail: give end: null'); need(it.front == null || (it.double && it.head === null), 'front is for a row with double: true and head: null');
        need(!it.ring || it.values.length > 1 || it.loose, 'a ring of one node is drawn as a picture with boxes');
        return;
      }
      only(p, 'picture', 'this picture'); need(point(p.size) && Array.isArray(p.boxes) && p.boxes.length, 'a picture of a list needs its size and its boxes'); oneOf(p.cells, ['next', 'both'], 'cells');
      ids = p.boxes.map(function (b) { return b.id; });
      p.boxes.forEach(function (b, i) {
        var where = 'the box ' + b.id;
        only(b, 'box', where); need(sign(b.id) && ids.indexOf(b.id) === i, where + ': every box has an id of its own'); need([b.x, b.y, b.w, b.h].every(amount) && b.w > 2 && b.h > 2, where + ': x, y, w and h are numbers'); oneOf(b.kind, ['node', 'start', 'end', 'block'], where + ': the kind');
        need(b.holds == null || b.holds === '' || sign(b.holds), where + ': holds is a word or a number');
      });
      (p.arrows || []).forEach(function (a) {
        var where = 'the arrow from ' + a.from + ' to ' + a.to;
        only(a, 'arrow', where); need(a.from == null ? a.blank : has(ids, a.from), where + ' starts at no box'); oneOf(a.ref, ['next', 'prev', 'head', 'tail'], where + ': the reference');
        if (a.blank) { need(a.to == null && !a.path, where + ' is left for the learner, and its answer stands in the data'); return; }
        need(has(ids, a.to) && a.to !== a.from, where + ' ends at no other box'); need(a.step == null || sign(a.step), where + ': step is a number'); need(a.label == null || point(a.label), where + ': label takes two numbers');
        need(a.path == null || (Array.isArray(a.path) && a.path.length > 1 && a.path.every(function (q, i) { return point(q) || (q === null && (i === 0 || i === a.path.length - 1)); }) && a.path.some(point)), where + ': the points of its path are two numbers each, and only the first and the last may be null');
      });
    },
    array: function (it) {
      only(it, 'array', 'this array'); need(Array.isArray(it.values) && it.values.length, 'an array without boxes');
      var n = it.values.length;
      need(it.values.every(function (v) { return v === null || v === '' || sign(v); }), 'values takes words and numbers, "" for an empty box and null for a line to write on');
      sizes(it, ['w', 'h', 'gap']); places(it, ['mark', 'blank'], n); oneOf(it.numbers, ['above', 'below'], 'numbers'); need(it.start == null || whole(it.start, 0, 1e6), 'start is the number of the first box, or null');
      list(it.blank).forEach(function (i) { need(it.values[i] === null || it.values[i] === '', 'box ' + i + ' is left for the learner, and its answer stands in the data'); });
      list(it.moves).forEach(function (m) { need(point(m) && whole(m[0], 0, n - 1) && whole(m[1], 0, n - 1) && m[0] !== m[1], 'moves takes pairs of boxes, counted from 0: [3, 2] is the way from box 3 to box 2'); });
    },
    tree: function (it) {
      var all, ids, seen = 0, roots;
      only(it, 'tree', 'this tree'); need(!it.nodes !== !it.grow, 'a tree has nodes, or grow'); sizes(it, ['step', 'rise', 'h']);
      if (it.grow) need(Array.isArray(it.grow) && it.grow.length && it.grow.every(function (k) { return sign(k) && typeof k === typeof it.grow[0]; }), 'grow takes keys, all of them numbers or all of them words');
      all = it.grow || it.nodes.map(function (n) { only(n, 'node', 'a node'); return n.key; });
      need(Array.isArray(all) && all.length && all.every(function (k, i) { return sign(k) && all.map(String).indexOf(String(k)) === i; }), 'every node has a key of its own'); ids = all.map(String);
      all = nodesOf(it); roots = all.filter(function (n) { return n.parent == null; });
      need(roots.length === 1, roots.length ? 'a tree has one root, and here ' + roots.length + ' nodes have no parent' : 'a tree needs a root, a node without a parent');
      all.forEach(function (n) {
        if (n.parent == null) return;
        need(has(all.map(function (m) { return m.key; }), n.parent), 'the parent of ' + n.key + ' is not in the tree'); need(n.side === 'left' || n.side === 'right', n.key + ' is a left or a right child');
        need(all.filter(function (m) { return m.parent === n.parent && m.side === n.side; }).length === 1, n.parent + ' has two children on its ' + n.side + ' side');
      });
      (function walk(key) { seen += 1; all.forEach(function (n) { if (n.parent === key && n.parent != null) walk(n.key); }); })(roots[0].key);
      need(seen === all.length, 'some nodes do not hang on the root');
      ['way', 'new', 'gone', 'blank'].forEach(function (k) { list(it[k]).forEach(function (key) { need(has(ids, String(key)), k + ': there is no node ' + key + ' in this tree'); }); });
      ['words', 'notes'].forEach(function (k) { keys(it[k]).forEach(function (key) { need(has(ids, key), k + ': there is no node ' + key + ' in this tree'); need(k === 'notes' || key !== String(roots[0].key), 'words stand on the line to a parent, and ' + key + ' has none'); }); });
      list(it.blank).forEach(function (key) { need(typeof key === 'string' && !/^\d/.test(key) && !it.grow, 'a node for the learner to fill in has a key such as "x", and ' + key + ' looks like its answer'); });
    },
    slots: function (it) {
      var S, all;
      only(it, 'slots', 'this table'); need(Array.isArray(it.keys) && it.keys.length && it.keys.every(Array.isArray), 'keys has a list for each slot'); oneOf(it.kind, ['probe', 'chain'], 'the kind'); sizes(it, ['w']);
      need(it.first == null || whole(it.first, 0, 1e6), 'first is the number of the first slot'); need(it.rows == null || whole(it.rows, 1, 12), 'rows is a small number');
      S = slotsPlan(it); all = [].concat.apply([], it.keys);
      need(all.every(sign), 'a key is a word or a number'); need(it.loose || all.every(function (k, i) { return all.indexOf(k) === i; }), 'a key stands in one slot only');
      it.keys.forEach(function (k, i) { need(S.chain || k.length < 2, 'slot ' + (i + S.first) + ' has two keys. Only a table with kind: "chain" takes that'); need(!S.asked(i) || !k.length, 'slot ' + (i + S.first) + ' is left for the learner, and its answer stands in the data'); });
      need(it.ask == null || it.ask === 'all' || Array.isArray(it.ask), 'ask takes "all" or a list of slots');
      keys(it.under).concat(keys(it.mark), it.ask === 'all' ? [] : list(it.ask)).forEach(function (i) { need(whole(+i, S.first, S.first + S.n - 1), 'there is no slot ' + i + ' in this table'); });
      list(it['new']).forEach(function (k) { need(has(all, k), 'new: there is no key ' + k + ' in this table'); });
    },
    circles: function (it) {
      var R;
      only(it, 'circles', 'this picture'); need(it.names == null || (Array.isArray(it.names) && it.names.length === 2), 'names takes two words, one for each circle');
      R = ringsPlan(it);
      list(it.fill).forEach(function (x) { need(has(R.parts, x), 'fill: there is no part "' + x + '" here'); });
      keys(it.ask).forEach(function (x) { need(has(R.parts, x) && whole(it.ask[x], 1, 5), 'ask takes a number of lines for a part: first, both or second'); need(!list(it[x]).length, 'the part "' + x + '" is left for the learner, and its answer stands in the data'); });
      ['first', 'both', 'second'].forEach(function (x) { need(it[x] == null || (Array.isArray(it[x]) && it[x].every(sign)), x + ' is a list of words or numbers'); });
      need(!R.inside || !list(it.first).length, 'the first circle lies in the second, so all its items stand in "both"');
      if (R.small) need(!it.ask && !it.names && !list(it.first).concat(list(it.both), list(it.second)).length, 'a small sign has no names and no items');
      var all = list(it.first).concat(list(it.both), list(it.second)); need(it.loose || all.every(function (x, i) { return all.indexOf(x) === i; }), 'an item stands in one part only');
    }
  };
  A.check = function (b) {
    need(b && b.t === 'adt' && Array.isArray(b.items) && b.items.length, 'a block of lists and trees without items');
    b.items.forEach(function (it) {
      need(it && CHECK[it.p], 'there is no picture "' + (it && it.p) + '"');
      CHECK[it.p](it);
      need(it.cap == null || typeof it.cap === 'string', 'cap is a line of words');
      var bad = it.loose ? [] : A.flaws(it);
      need(!bad.length, 'the drawing has a flaw: ' + bad[0]);
    });
    return true;
  };

  // ---------- the same thing in words. A blank is called a blank, and nothing tells its answer ----------
  function andList(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function capital(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
  function quote(t) { return '\u201c' + t + '\u201d'; }
  function howMany(n) { return ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'][n] || String(n); }
  function some(n, one, more) { return howMany(n) + ' ' + (n === 1 ? one : more || one + 's'); }
  function isNode(b) { return or(b.kind, 'node') === 'node'; }
  function reading(p) {                               // the boxes in rows, as a page is read: from the top, and from the left in each row
    var rows = [];
    p.boxes.slice().sort(function (a, b) { return middle(a)[1] - middle(b)[1]; }).forEach(function (b) {
      var last = rows[rows.length - 1];
      if (last && middle(b)[1] - middle(last[0])[1] < last[0].h / 2) last.push(b); else rows.push([b]);
    });
    rows.forEach(function (r) { r.sort(function (a, b) { return a.x - b.x; }); });
    return rows;
  }
  function namesOf(p) {                               // what each box is called in a sentence. Two with one name have a number behind it: the one that stands over the box, or a first and a second
    var out = {}, seen = {};
    [].concat.apply([], reading(p)).forEach(function (b) {
      var name = b.holds == null ? 'the ' + (isNode(b) ? 'node' : 'box') + ' to fill in' : b.holds === '' ? 'an empty box' : String(b.holds);
      out[b.id] = name; if (b.kind !== 'end') (seen[name] = seen[name] || []).push(b.id);
    });
    keys(seen).forEach(function (x) { if (seen[x].length > 1) seen[x].forEach(function (id, i) { var place = p.places ? boxOf(p, id).place : null; out[id] = x + ' (' + or(place, i + 1) + ')'; }); });
    return out;
  }
  // A list whose nodes stand in its own order, with nothing but plain arrows, is told from its start to its end. Any other
  // picture is told box by box, in the order in which the boxes stand, so that the words do not put the list in order
  function plainly(p, nodes, lines, called) {
    var n = nodes.length, out = [], start, last, back, names = nodes.map(function (b) { return called[b.id]; });
    function to(b, ref) { return lines.filter(function (a) { return a.from === b.id && a.ref === ref; }).map(function (a) { return boxOf(p, a.to); }); }
    var ahead = nodes.map(function (b) { return to(b, 'next'); });
    if (!n || lines.some(function (a) { return a.old || a.strong || a.step != null || (isNode(boxOf(p, a.from)) ? !has(['next', 'prev'], a.ref) : !has(['head', 'tail'], a.ref)) || (a.ref === 'head' && a.to !== nodes[0].id); })) return null;
    if (!ahead.every(function (t, i) { return t.length === 1 && (i + 1 < n ? t[0] === nodes[i + 1] : t[0].kind === 'end' || t[0] === nodes[0]); })) return null;
    back = nodes.map(function (b) { return to(b, 'prev'); }); last = ahead[n - 1][0]; start = lines.filter(function (a) { return a.ref === 'head'; });
    if (back.some(function (t) { return t.length; }) && !back.every(function (t, i) { return i ? t.length === 1 && t[0] === nodes[i - 1] : !t.length || (t.length === 1 && (t[0].kind === 'end' || t[0] === nodes[n - 1])); })) return null;
    out.push('From ' + (start.length ? called[start[0].from] : 'the left') + ': ' + names.join(', then ') + (last.kind === 'end' ? ', then the end, ' + called[last.id] : ', and from there back to ' + names[0]) + '.');
    if (n > 1 && back[1].length) out.push((n > 2 ? 'Each node' : 'The second node') + ' also leads back to the one before it, by prev.');
    if (back[0].length) out.push('From ' + names[0] + ', prev leads ' + (back[0][0].kind === 'end' ? 'to ' + called[back[0][0].id] : 'round to ' + names[n - 1]) + '.');
    lines.forEach(function (a) { if (a.ref === 'tail') out.push(called[a.from] + ' leads to ' + called[a.to] + '.'); });
    return out;
  }
  var WORDS = {
    list: function (it) {
      var p = pictureOf(it), rows = reading(p), all = [].concat.apply([], rows), nodes = all.filter(isNode), lines = (p.arrows || []).filter(drawn), called = namesOf(p), out = plainly(p, nodes, lines, called), alone, pick;
      function names(a) { return andList(a.map(function (b) { return called[b.id]; })); }
      function manner(a) { var m = a.old ? ['dashed and crossed out'] : a.strong ? ['thick'] : []; if (a.step != null) m.push('number ' + a.step); return called[a.to] + (m.length ? ' (' + m.join(', ') + ')' : ''); }
      if (!out) {
        out = [(rows.length > 1 ? 'The boxes, row by row and from the left: ' : 'The boxes from the left: ') + all.map(function (b) { return called[b.id]; }).join(', ') + '.'];
        all.forEach(function (b) {
          var mine = lines.filter(function (a) { return a.from === b.id; }), refs = mine.map(function (a) { return a.ref; }).filter(function (r, i, x) { return x.indexOf(r) === i; });
          if (!mine.length) return;
          if (!isNode(b)) out.push(called[b.id] + ' leads to ' + andList(mine.map(manner)) + '.');
          else out.push('From ' + called[b.id] + ': ' + refs.map(function (r) { return (r || 'an arrow') + ' leads to ' + andList(mine.filter(function (a) { return a.ref === r; }).map(manner)); }).join(', ') + '.');
        });
        alone = all.filter(function (b) { return b.kind !== 'end' && b.kind !== 'block' && !lines.some(function (a) { return a.from === b.id; }); });
        if (alone.length) out.push(alone.length > 1 && alone.length === nodes.length && alone.every(isNode) ? 'No arrows are drawn between the nodes.' : 'No arrow is drawn from ' + names(alone) + '.');
      }
      if (it.double && has(['next', 'prev'], it.arrows)) out.push('Only the arrows of ' + it.arrows + ' are drawn.');
      pick = all.filter(function (b) { return p.places && b.place != null; });
      if (pick.length) out.push('The numbers over the boxes: ' + pick.map(function (b) { return b.place + ' over ' + called[b.id].replace(/ \(\d+\)$/, ''); }).join(', ') + '.');
      if (p.cells) out.push(p.cells === 'both' ? 'Each node has three parts: prev, its value and next.' : 'Each node has two parts: its value and next.');
      pick = all.filter(function (b) { return b['new']; }); if (pick.length) out.push('New, with a thick edge: ' + names(pick) + '.');
      pick = all.filter(function (b) { return b.gone; }); if (pick.length) out.push('Gone, crossed out: ' + names(pick) + '.');
      all.forEach(function (b) { if (b.letter) out.push('The letter ' + b.letter + ' stands at ' + called[b.id] + '.'); if (b.note) out.push('Under ' + called[b.id] + ' stands ' + quote(b.note) + '.'); });
      return out;
    },
    array: function (it) {
      var R = arrayPlan(it), out, mark = list(it.mark);
      function name(i) { return R.start === null ? 'box ' + (i + 1) + ' from the left' : 'box ' + (R.start + i); }
      out = [capital(some(R.n, 'box', 'boxes')) + (R.n > 1 ? or(it.gap, 0) ? ' in a row, apart from each other' : ' side by side' : '') + ': ' + it.values.map(function (v, i) { return v === null || has(it.blank, i) ? 'a line to write on' : v === '' ? 'an empty box' : String(v); }).join(', ') + '.'];
      if (R.start !== null) out.push((or(it.numbers, 'above') === 'above' ? 'Over' : 'Under') + ' them stand' + (R.n > 1 ? ' the numbers ' + R.start + (R.n === 2 ? ' and ' : ' to ') + (R.start + R.n - 1) : 's the number ' + R.start) + '.');
      if (mark.length) out.push(capital(andList(mark.map(name))) + (mark.length > 1 ? ' have' : ' has') + ' a thick edge.');
      if (list(it.moves).length) out.push('Small arrows over the boxes lead ' + andList(it.moves.map(function (m) { return 'from ' + name(m[0]) + ' to ' + name(m[1]); })) + '.');
      return out;
    },
    tree: function (it) {
      var T = treePlan(it), called = {}, blanks = [], out = [], way = list(it.way), some1 = T.nodes.slice().sort(function (a, b) { return T.at[a.key].row - T.at[b.key].row || T.at[a.key].col - T.at[b.key].col; });
      some1.forEach(function (n) { if (has(it.blank, n.key)) blanks.push(n.key); });
      T.nodes.forEach(function (n) { called[n.key] = !has(blanks, n.key) ? String(n.key) : blanks.length > 1 ? 'empty circle ' + (blanks.indexOf(n.key) + 1) : 'the empty circle'; });
      some1.forEach(function (n) {                    // one line for a node, from the top row down
        var open = has(blanks, n.key), place = n.parent == null ? 'the root' : 'the ' + n.side + ' child of ' + called[n.parent];
        out.push(open ? capital(place) + ' is ' + called[n.key].replace('the ', 'an ') + ', for you to fill in.' : called[n.key] + ' is ' + place + '.');
      });
      if (way.length) out.push('Thick, with the lines between them: ' + way.map(function (k) { return called[k]; }).join(', then ') + '.');
      if (list(it['new']).length) out.push('New, with a thick edge and a thick line: ' + andList(it['new'].map(function (k) { return called[k]; })) + '.');
      if (list(it.gone).length) out.push('Gone, in dashes, with the line to it: ' + andList(it.gone.map(function (k) { return called[k]; })) + '.');
      some1.forEach(function (n) { if (n.key in Object(it.words)) out.push('On the line to ' + called[n.key] + ' stands ' + quote(it.words[n.key]) + '.'); if (n.key in Object(it.notes)) out.push('At ' + called[n.key] + ' stands ' + quote(it.notes[n.key]) + '.'); });
      if (it.heights) out.push('The rows are numbered from the top: 0 to ' + (T.rows - 1) + '.');
      return out;
    },
    slots: function (it) {
      var S = slotsPlan(it), out = [], empty = [], open = [];
      function slots(a) { return a.length === 1 ? 'slot ' + a[0] : 'slots ' + andList(a.map(String)); }
      out.push(S.first ? capital(some(S.n, 'slot')) + ' of a longer table, ' + S.first + ' to ' + (S.first + S.n - 1) + '.' : 'A table of ' + some(S.n, 'slot') + ', 0 to ' + (S.n - 1) + '.');
      it.keys.forEach(function (all, i) {
        var s = i + S.first, more = (S.under(i) ? '. Under it stands ' + quote(S.under(i)) : '') + (S.mark(i) !== null ? '. The letter ' + S.mark(i) + ' stands at it' : '');
        if (S.asked(i)) open.push(s); else if (!all.length && !more) empty.push(s);
        if (all.length || more) out.push('Slot ' + s + (S.asked(i) ? ': for you to fill in' : all.length ? ': ' + all.map(function (k) { return k + (has(it['new'], k) ? ' (new, with a thick edge)' : ''); }).join(', then ') : ': empty') + more + '.');
      });
      if (empty.length) out.push('Empty: ' + (empty.length === S.n ? 'all of them' : slots(empty)) + '.');
      if (open.length) out.push('For you to fill in: ' + (open.length === S.n ? 'all of them' : slots(open)) + (S.rows > 1 ? ', each with ' + some(S.rows, 'line') : '') + '.');
      return out;
    },
    circles: function (it) {
      var R = ringsPlan(it), a = R.names[0] != null ? R.names[0] : 'the first circle', b = R.names[1] != null ? R.names[1] : 'the second circle', fill = list(it.fill), out = [], inner = R.inside;
      var where = { first: 'only in ' + a, both: inner ? 'in ' + a + ', so in both' : 'in both', second: 'only in ' + b };
      var part = { first: 'the part of ' + a + ' that lies outside ' + b, both: inner ? 'all of ' + a : 'the part that lies in both circles', second: 'the part of ' + b + ' that lies outside ' + a };
      out.push(inner ? 'Two circles, one in the other: ' + a + ' lies inside ' + b + '.' : 'Two circles that overlap: ' + a + ' at the left, ' + b + ' at the right.');
      R.parts.forEach(function (x) { var n = Object(it.ask)[x], all = list(it[x]); if (n) out.push(capital(where[x]) + ': ' + some(n, 'line') + ' to write on.'); else if (all.length) out.push(capital(where[x]) + ': ' + all.join(', ') + '.'); else if (!R.small && R.parts.some(function (y) { return list(it[y]).length || Object(it.ask)[y]; })) out.push(capital(where[x]) + ': nothing.'); });
      if (fill.length) out.push('Shaded: ' + (fill.length === R.parts.length ? 'everything in the circles' : andList(R.parts.filter(function (x) { return has(fill, x); }).map(function (x) { return part[x]; }))) + '.');
      return out;
    }
  };
  A.inWords = function (it) { return WORDS[it.p](it); };
  A.label = function (it) {                           // for a screen reader. It does not say what kind of list this is: a question may ask for that
    var n, R;
    if (it.p === 'list') { R = pictureOf(it); n = R.boxes.filter(isNode).length; return capital(n ? some(n, 'node') : some(R.boxes.length, 'box', 'boxes')) + ((R.arrows || []).some(drawn) ? ' with arrows' : ''); }
    if (it.p === 'array') return capital(some(it.values.length, 'box', 'boxes')) + ' in a row';
    if (it.p === 'tree') return 'A tree of ' + some(nodesOf(it).length, 'node');
    if (it.p === 'slots') return 'A table of ' + some(it.keys.length, 'slot');
    R = ringsPlan(it); return 'Two circles' + (R.names[0] != null && R.names[1] != null ? ', ' + R.names[0] + ' and ' + R.names[1] : '');
  };

  // ---------- drawing, in a browser only. SCALE pixels to a millimetre where there is room. A picture does not shrink
  // below the size at which its smallest words are LEAST px high: then it slides in its frame ----------
  var SCALE = 5.2, FLOOR = 3.65, LEAST = 9, EDGE = 0.4, NS = 'http://www.w3.org/2000/svg';
  function f(v) { return String(Math.round(v * 100) / 100); }
  function h(tag, cls, kids) {
    var e = root.document.createElement(tag);
    if (cls) e.className = cls;
    [].concat(kids == null ? [] : kids).forEach(function (k) { if (k != null) e.appendChild(typeof k === 'string' ? root.document.createTextNode(k) : k); });
    return e;
  }
  function pen(it) {                                  // an empty picture, and the marks that every drawing is made of
    var r = A.reach(it), w = r[2] - r[0] + 2 * EDGE, high = r[3] - r[1] + 2 * EDGE, svg = root.document.createElementNS(NS, 'svg'), small = 99, P;
    function put(tag, cls, attrs, text) {
      var e = root.document.createElementNS(NS, tag);
      if (cls) e.setAttribute('class', cls);
      keys(attrs).forEach(function (k) { e.setAttribute(k, typeof attrs[k] === 'number' ? f(attrs[k]) : attrs[k]); });
      if (text != null) e.textContent = text;
      svg.appendChild(e);
      return e;
    }
    svg.setAttribute('class', 'gk');
    svg.setAttribute('viewBox', [r[0] - EDGE, r[1] - EDGE, w, high].map(f).join(' '));
    svg.setAttribute('width', f(w * SCALE)); svg.setAttribute('height', f(high * SCALE));
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', A.label(it) + '. The same is given in words under the picture.');
    P = {
      line: function (cls, x1, y1, x2, y2) { put('line', cls, { x1: x1, y1: y1, x2: x2, y2: y2 }); },
      path: function (cls, d, more) { var a = more || {}; a.d = d.map(function (v) { return typeof v === 'number' ? f(v) : v; }).join(' '); put('path', cls, a); },
      rect: function (cls, x, y, ww, hh, rr) { put('rect', cls, { x: x, y: y, width: ww, height: hh, rx: rr || 0 }); },
      dot: function (cls, x, y, rr) { put('circle', cls, { cx: x, cy: y, r: rr }); },
      text: function (cls, x, y, pt, words, end) {    // words in points, as on the page. y is the middle of their capitals
        var mm = pt * PT;
        small = Math.min(small, mm);
        put('text', cls, { x: x, y: y + 0.345 * mm, 'font-size': mm, 'text-anchor': end || 'middle' }, String(words));
      },
      cross: function (cls, x, y, rr) { P.path('a-cross' + cls, ['M', x - rr, y - rr, 'L', x + rr, y + rr, 'M', x - rr, y + rr, 'L', x + rr, y - rr]); },
      route: function (cls, pts, long, slim) {        // a line through points, with its tip at the last one
        var n = pts.length, q = pts[n - 1], p = pts[n - 2], dx = q[0] - p[0], dy = q[1] - p[1], far = Math.sqrt(dx * dx + dy * dy), x = dx / far, y = dy / far, s = long * slim, d = [];
        pts.slice(0, n - 1).concat([[q[0] - x * long * 0.8, q[1] - y * long * 0.8]]).forEach(function (v, i) { d.push(i ? 'L' : 'M', v[0], v[1]); });
        P.path('a-line' + cls, d);
        P.path('a-head' + cls, ['M', q[0], q[1], 'L', q[0] - x * long - y * s, q[1] - y * long + x * s, 'L', q[0] - x * long + y * s, q[1] - y * long - x * s, 'Z']);
      },
      letter: function (x, y, r, pt, words) { P.dot('a-ring', x, y, r); P.text('a-let', x, y, pt, words); },
      done: function () { svg.style.minWidth = f(w * Math.max(FLOOR, LEAST / small)) + 'px'; return svg; }
    };
    return P;
  }
  var DRAW = {
    list: function (it) {
      var P = pen(it), p = pictureOf(it), lines = (p.arrows || []).filter(drawn).map(function (a, i) { return { a: a, i: i, late: a.old ? 0 : a.strong ? 2 : 1, way: wayOf(p, a) }; });
      p.boxes.forEach(function (b) {
        var kind = or(b.kind, 'node'), state = b.gone ? ' gone' : b['new'] ? ' new' : '', sides = kind === 'node' && p.cells ? [p.cells === 'both' ? CELL : 0, CELL] : [0, 0], room = b.w - sides[0] - sides[1], c = b.x + sides[0] + room / 2, m = b.y + b.h / 2, coded = kind === 'start' || kind === 'end';
        P.rect('a-box ' + kind + state, b.x, b.y, b.w, b.h, kind === 'block' ? 0 : kind === 'end' ? b.h / 2 : 1.1);
        ['prev', 'next'].forEach(function (ref, k) {  // the parts that hold the references, with the spot where an arrow starts
          var x = k ? b.x + b.w - CELL : b.x + CELL, s = sides[k] ? spot(p, b, ref) : null;
          if (!s) return;
          P.line('a-cut' + state, x, b.y, x, b.y + b.h);
          if (lines.some(function (l) { return l.a.from === b.id && l.a.ref === ref; })) P.dot('a-spot', s[0], s[1], 0.65);
        });
        if (b.holds == null) P.line('a-rule', c - (room - 3) / 2, b.y + b.h - 1.3, c + (room - 3) / 2, b.y + b.h - 1.3);
        else if (b.holds !== '') P.text((coded ? 'a-code ' : 'a-name ') + kind + state, c, m, fit(b.holds, room - 1.2, coded ? 7.4 : 8.2, coded ? code : wide), b.holds);
        if (p.places && b.place != null) P.text('a-code', b.x + b.w / 2, b.y - 1.6, 6.6, b.place);
        if (b.note) P.text('a-note', b.x + b.w / 2, b.y + b.h + 2.2, 7.2, b.note);
        if (b.letter) P.letter(b.x, b.y, 1.9, 7, b.letter);
        if (b.gone) P.cross(' gone', b.x + b.w / 2, m, b.h / 2 - 0.6);
      });
      lines.sort(function (a, b) { return a.late - b.late || a.i - b.i; }).forEach(function (l) {   // the old arrows first, the new ones on top
        var m = l.a.label || longest(l.way);
        if (l.a.old) { P.route(' old', l.way, 1.8, 0.52); P.cross('', longest(l.way)[0], longest(l.way)[1], 1.25); }
        else if (l.a.strong) P.route(' strong', l.way, 2.7, 0.56);
        else P.route('', l.way, 2.1, 0.52);
        if (l.a.step != null) { P.dot('a-step', m[0], m[1], 1.75); P.text('a-num', m[0], m[1], 6.6, l.a.step); }
      });
      return P.done();
    },
    array: function (it) {
      var P = pen(it), R = arrayPlan(it);
      function box(i) {
        var x = R.x(i), m = x + R.w / 2, v = it.values[i];
        P.rect('a-box block' + (has(it.mark, i) ? ' new' : ''), x, R.y, R.w, R.h);
        if (v === null || has(it.blank, i)) P.line('a-rule', x + 1.5, R.y + R.h - 1.3, x + R.w - 1.5, R.y + R.h - 1.3); else if (v !== '') P.text('a-name', m, R.y + R.h / 2, fit(v, R.w - 1.4, 8.2, wide), v);
        if (R.start !== null) P.text('a-code', m, R.numbers + 1.55, 6.6, R.start + i);
      }
      range(R.n).filter(function (i) { return !has(it.mark, i); }).forEach(box);
      list(it.mark).forEach(box);                     // the thick edges lie over those of their neighbours
      list(it.moves).forEach(function (m) {
        var s = m[0] > m[1] ? 1.2 : -1.2, from = R.x(m[0]) + R.w / 2 - s, to = R.x(m[1]) + R.w / 2 + s;
        P.route('', [[from, R.over - 0.4], [from, 1], [to, 1], [to, R.over - 0.3]], 1.8, 0.52);
      });
      return P.done();
    },
    tree: function (it) {
      var P = pen(it), T = treePlan(it);
      function on(n) { return has(it.way, n.key); }
      if (it.heights) range(T.rows).forEach(function (r) { var y = T.h / 2 + r * T.rise; P.line('a-row', 5, y, T.size[0], y); P.text('a-code', 4, y, 6.6, r, 'end'); });
      T.nodes.forEach(function (n) { if (n.parent != null) P.line('a-link' + (has(it.gone, n.key) ? ' gone' : has(it['new'], n.key) || (on(n) && has(it.way, n.parent)) ? ' on' : ''), T.x(n.parent), T.y(n.parent), T.x(n.key), T.y(n.key)); });
      T.nodes.forEach(function (n) { var q; if (!(n.key in Object(it.words))) return; q = T.tag(n); P.rect('a-back', q[0], q[1], q[2] - q[0], q[3] - q[1], 0.3); P.text('a-word', (q[0] + q[2]) / 2, (q[1] + q[3]) / 2, 7.4, it.words[n.key]); });
      T.nodes.forEach(function (n) {
        var q = T.box(n.key), state = has(it.gone, n.key) ? ' gone' : has(it['new'], n.key) ? ' new' : on(n) ? ' on' : '';
        P.rect('a-node' + state, q[0], q[1], q[2] - q[0], T.h, T.h / 2);
        if (!has(it.blank, n.key)) P.text('a-key' + state, T.x(n.key), T.y(n.key), T.pt, n.key);
        if (n.key in Object(it.notes)) { q = T.note(n); P.text('a-mark', (q[0] + q[2]) / 2, (q[1] + q[3]) / 2, 7.4, it.notes[n.key]); }
      });
      return P.done();
    },
    slots: function (it) {
      var P = pen(it), S = slotsPlan(it), y = S.top, low = S.top + S.tall;
      it.keys.forEach(function (all, i) {
        var x = i * S.w, ask = S.asked(i);
        P.text('a-code', x + S.w / 2, 1.55, 6.8, i + S.first);
        P.rect('a-slot' + (ask || all.length ? '' : ' empty'), x, y, S.w, S.tall);
        if (ask) range(S.rows).forEach(function (r) { var q = S.chain ? S.row(r) + 4.3 : low - 1.3; P.line('a-rule', x + 1.2, q, x + S.w - 1.2, q); });
      });
      it.keys.forEach(function (all, i) {
        var x = i * S.w, m = x + S.w / 2, word = S.under(i), next = S.under(i + 1), from, to;
        all.forEach(function (k, r) {
          var on = has(it['new'], k) ? ' new' : '', q = S.chain ? S.row(r) : y;
          if (S.chain) P.rect('a-in' + on, x + 1.1, q, S.w - 2.2, 4.8, 0.9); else if (on) P.rect('a-in new', x + 0.35, y + 0.35, S.w - 0.7, S.tall - 0.7, 0.9);
          P.text('a-key', m, q + (S.chain ? 2.4 : S.tall / 2), S.chain ? 9 : 9.6, k);
          if (r) { P.line('a-line', m, q - 1.6, m, q - 0.5); P.path('a-head', ['M', m - 0.75, q - 1.15, 'L', m + 0.75, q - 1.15, 'L', m, q - 0.05, 'Z']); }
        });
        if (word) P.text('a-word', m, low + 2.15, 7.8, word);
        if (word && next) {                           // the way from one try to the next
          from = m + thin(word, 7.8) / 2 + 0.5; to = m + S.w - thin(next, 7.8) / 2 - 0.5;
          if (to - from > 1.2) { P.line('a-try', from, low + 2.25, to - 0.9, low + 2.25); P.path('a-head soft', ['M', to - 1.1, low + 1.6, 'L', to, low + 2.25, 'L', to - 1.1, low + 2.9, 'Z']); }
        }
      });
      it.keys.forEach(function (all, i) { if (S.mark(i) !== null) P.letter((i + 1) * S.w - 0.9, S.top - 0.6, 1.8, 6.8, S.mark(i)); });
      return P.done();
    },
    circles: function (it) {
      var P = pen(it), R = ringsPlan(it), a = R.A, b = R.B, r = R.r, far = r * Math.sqrt(3) / 2, x = (a.x + b.x) / 2, up = a.y - far, down = a.y + far, size = R.small ? ' small' : '';
      function round(c) { return ['M', c.x - c.r, c.y, 'A', c.r, c.r, 0, 1, 1, c.x + c.r, c.y, 'A', c.r, c.r, 0, 1, 1, c.x - c.r, c.y, 'Z']; }
      var shape = R.inside ? { both: round(a), second: round(b).concat(round(a)) } : {
        first: ['M', x, up, 'A', r, r, 0, 1, 0, x, down, 'A', r, r, 0, 0, 1, x, up, 'Z'], both: ['M', x, up, 'A', r, r, 0, 0, 1, x, down, 'A', r, r, 0, 0, 1, x, up, 'Z'], second: ['M', x, up, 'A', r, r, 0, 1, 1, x, down, 'A', r, r, 0, 0, 0, x, up, 'Z'] };
      list(it.fill).forEach(function (part) { P.path('a-part', shape[part], { 'fill-rule': 'evenodd' }); hatch(R, part).forEach(function (q) { P.line('a-hatch' + size, q[0], q[1], q[2], q[3]); }); });
      [a, b].forEach(function (c) { P.dot('a-circle' + size, c.x, c.y, c.r); });
      R.names.forEach(function (s, k) { var q = R.name(k); if (s == null) return; if (R.inside && !k && has(it.fill, 'both')) P.rect('a-back tint', q[0] - wide(s, q[2]) / 2 - 0.5, q[1] - 1.7, wide(s, q[2]) + 1, 3.4, 0.4); P.text('a-name', q[0], q[1], q[2], s); });
      R.parts.forEach(function (part) {
        var all = list(it[part]), n = or(Object(it.ask)[part], 0);
        all.forEach(function (s, i) { var q = R.item(part, i, all.length), w = plain(s, 10) + 0.8; if (has(it.fill, part)) P.rect('a-back tint', q[0] - w / 2, q[1] - 2, w, 4, 0.4); P.text('a-item', q[0], q[1], 10, s); });
        range(n).forEach(function (i) { var q = R.rule(part, i, n); P.line('a-rule', q[0], q[1], q[0] + q[2], q[1]); });
      });
      return P.done();
    }
  };
  var CALLED = { list: 'The nodes', array: 'The boxes', tree: 'The tree', slots: 'The table', circles: 'The circles' };
  // one picture in its frame, with its words under it. watch: a function that makes the frame slide, as for the flowcharts
  A.picture = function (it, watch) {
    var fig = h('figure', 'fc1 a1'), frame = h('div', 'fcpic', DRAW[it.p](it)), name = it.cap || CALLED[it.p];
    if (it.cap) fig.appendChild(h('figcaption', 'fctag', it.cap));
    frame.setAttribute('role', 'group');
    frame.setAttribute('aria-label', name + ', as a picture');
    fig.appendChild(frame);
    fig.appendChild(h('p', 'fcslide', 'Slide the picture sideways to see the rest of it.'));
    if (watch) watch(frame); else frame.tabIndex = 0;
    fig.appendChild(h('details', 'fold fcwords', [h('summary', '', (/[.:,?]|(\S+ ){5}/.test(name) ? 'The picture' : name) + ' in words'), h('ol', '', A.inWords(it).map(function (line) { return h('li', '', line); }))]));
    return fig;
  };
  A.draw = function (b, watch) {
    A.check(b);
    return h('div', 'fcs', b.items.map(function (it) { return A.picture(it, watch); }));
  };

  if (node) module.exports = A; else root.SSBD_ADT = A;
})(typeof window !== 'undefined' ? window : this);
