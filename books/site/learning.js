/* Machine learning on the marking pages, drawn from data: a field of dots, a tree of questions, a matrix of four numbers,
   curves, and the cut through Blk 31. It is the site's half of typeset/learning.typ: the same dictionaries, the same numbers
   in millimetres, the same places for every word. index.html loads it beside tables.js.

   A block of a stem or of a model answer: { t: "ml", items: [ item, ... ] }. An item has "p" and may have "cap":
     { p: "dots", x: { name: "knocks", to: 13 }, y: { name: "gap", to: 13 }, dots: [{ no: 1, at: [12, 1], is: "pipe" }, ...], ... }
           a field of dots, and on it line, lines, errors, cuts, areas, rings, centres, steps
     { p: "questions", ask: "knocks 7 or more?", yes: { leaf: "pipe", counts: [5, 0] }, no: { ask: ..., yes: ..., no: ... } }
           a tree of questions: yes always leads to the right
     { p: "matrix", yes: "person", no: "pipe", tp: 6, fp: 4, fn: 2, tn: 28, sums: true }
           what the visit found at the left, what the box said on top, and the sums, which are worked out here
     { p: "curves", x: { name: "k", at: [1, 3, 5, 11] }, y: { name: "right, in %" }, lines: [{ name: "...", at: [5, 6, 7, 5], of: 8 }] }
     { p: "cut", heard: [3, 4], suspects: ["child", "ghost", "pipe"], out: ["ghost"] }
           the block: who heard the knock, and who is still on the list
   What stands in them is said key by key in typeset/learning.typ. null is Typst's none: a place for the learner to fill in.
   An answer never stands beside its own blank: what "ask" names is null or left out, or the picture is refused.
   A matrix is a real table of the page, so a screen reader reads it cell by cell. The other kinds have their words in a fold:
   they tell what the eye sees, and not what it means, because a question may ask for that. */
(function (root) {
  'use strict';
  var node = typeof module !== 'undefined' && module.exports;
  var M = {};
  var PT = 0.3528;                                    // a point in millimetres
  function keys(o) { return Object.keys(o || {}); }
  function or(v, d) { return v == null ? d : v; }
  function list(v) { return v == null || v === false ? [] : Array.isArray(v) ? v : [v]; }
  function has(a, x) { return list(a).indexOf(x) >= 0; }
  function need(ok, say) { if (!ok) throw new Error(say); }
  function range(n) { return Array.from({ length: n }, function (x, i) { return i; }); }
  function most(a) { return Math.max.apply(null, a); }
  function total(a) { return a.reduce(function (s, v) { return s + v; }, 0); }
  function one(v) { return Math.round(v * 10) / 10; }
  function f(v) { return String(Math.round(v * 100) / 100); }
  function amount(v) { return typeof v === 'number' && isFinite(v); }
  function whole(v) { return amount(v) && v >= 0 && Math.round(v) === v; }
  function word(v) { return typeof v === 'string' && v !== ''; }
  function andList(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function howMany(n) { return ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'][n] || String(n); }
  function some(n, a, more) { return howMany(n) + ' ' + (n === 1 ? a : more || a + 's'); }
  function capital(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
  function num(v) { return typeof v === 'number' ? (v < 0 ? '\u2212' : '') + String(Math.round(Math.abs(v) * 10000) / 10000) : v == null ? '' : String(v); }   // a number as the pages print it
  function count(v) { return typeof v === 'number' && Math.abs(v) >= 1000 && v % 1 === 0 ? (v < 0 ? '\u2212' : '') + String(Math.abs(v)).replace(/\B(?=(\d{3})+$)/g, ',') : num(v); }   // a count, with a comma at the thousands
  // how wide words are in print, in millimetres: the letters of Fira Sans Condensed from the space to "~", in thousandths of their size
  var LETTERS = {
    500: [221, 229, 406, 491, 490, 772, 678, 215, 296, 296, 413, 470, 223, 371, 226, 468, 533, 409, 455, 463, 500, 476, 510, 415, 515, 501, 226, 226, 462, 462, 462, 434, 924, 535, 554, 517, 589, 476, 441, 582, 606, 268, 283, 561, 456, 717, 605, 628, 534, 628, 555, 507, 480, 590, 518, 762, 512, 523, 481, 292, 468, 292, 499, 471, 301, 495, 539, 433, 542, 501, 318, 486, 525, 257, 257, 489, 270, 767, 525, 532, 539, 542, 359, 433, 342, 521, 461, 673, 457, 465, 408, 292, 345, 292, 459],
    600: [215, 229, 415, 499, 494, 780, 685, 219, 298, 298, 415, 476, 224, 373, 227, 468, 539, 416, 459, 468, 507, 483, 516, 420, 522, 508, 227, 227, 466, 466, 466, 438, 924, 539, 557, 520, 592, 475, 441, 586, 604, 268, 286, 570, 460, 718, 602, 629, 539, 629, 558, 513, 485, 588, 521, 767, 520, 532, 486, 293, 468, 293, 504, 471, 310, 496, 541, 434, 543, 504, 323, 492, 524, 258, 257, 498, 271, 765, 524, 533, 541, 543, 362, 435, 347, 520, 465, 680, 463, 470, 413, 292, 340, 292, 466],
    700: [208, 230, 425, 508, 498, 788, 692, 224, 300, 300, 417, 483, 226, 375, 229, 468, 546, 423, 463, 473, 514, 491, 523, 426, 528, 517, 229, 229, 470, 470, 470, 443, 924, 543, 559, 524, 595, 474, 441, 590, 602, 269, 290, 581, 465, 720, 599, 630, 544, 630, 562, 519, 490, 587, 525, 772, 530, 542, 492, 295, 468, 295, 510, 471, 319, 497, 543, 436, 545, 507, 329, 497, 524, 259, 259, 509, 273, 763, 524, 534, 543, 545, 366, 438, 352, 519, 470, 687, 469, 476, 418, 293, 333, 293, 474]
  };
  function small(words, weight, pt) { return total(Array.from(num(words)).map(function (c) { return LETTERS[weight || 500][c.charCodeAt(0) - 32] || 467; })) * (pt || 7.2) * PT / 1000; }

  // ---------- 1. a drawing is a list of marks, each with its class and its place. Lengths in millimetres, strokes in points as in print ----------
  function sheet(w, h) {
    var S = { marks: [], w: w, h: h };
    function put(t, c, a, o) {
      var m = { t: t, c: c, a: a };
      if (o && o.w) a['stroke-width'] = o.w * PT;
      if (o && o.dash) a['stroke-dasharray'] = o.dash.map(function (v) { return f(v * PT); }).join(' ');
      if (o && o.cap) a['stroke-linecap'] = o.cap;
      if (o && o.room) m.room = o.room;               // what sticks out of this place is cut off
      S.marks.push(m);
      return m;
    }
    S.line = function (c, x1, y1, x2, y2, o) { return put('line', c, { x1: x1, y1: y1, x2: x2, y2: y2 }, o); };
    S.rect = function (c, x, y, w, h, r, o) { return put('rect', c, { x: x, y: y, width: w, height: h, rx: r || 0 }, o); };
    S.circle = function (c, x, y, r, o) { return put('circle', c, { cx: x, cy: y, r: r }, o); };
    S.path = function (c, d, o) { return put('path', c, { d: Array.isArray(d) ? d.map(function (v) { return amount(v) ? f(v) : v; }).join(' ') : d }, o); };
    S.text = function (c, x, y, pt, words, end) { var m = put('text', c, { x: x, y: y }); m.pt = pt; m.words = num(words); m.end = end || 'middle'; return m; };   // y is the middle of the capitals
    return S;
  }
  var DOTTED = { w: 0.9, dash: [1, 1.9] };            // a line to write on: a little heavier than in print, so that it is seen on a screen

  // ---------- 2. a field of dots. Number for number as ln-dots-plan in typeset/learning.typ: where everything stands, and a free place for every word ----------
  var KINDS = { pipe: 'pipe', person: 'person', '?': 'not known yet', dot: 'a sound', one: 'group 1', two: 'group 2', three: 'group 3' };
  var SORTS = { pipe: 'a full square', person: 'an empty circle', '?': 'a question mark', dot: 'a full dot', one: 'a full triangle', two: 'an empty diamond', three: 'a cross of two lines' };
  function sort(p) { return or(p.is, 'dot'); }
  function crosses(p, q, r) {                         // does the piece of line p q cross the box r?
    var t0 = 0, t1 = 1, dx = q[0] - p[0], dy = q[1] - p[1], ok = true;
    [[-dx, p[0] - r[0]], [dx, r[2] - p[0]], [-dy, p[1] - r[1]], [dy, r[3] - p[1]]].forEach(function (c) { if (Math.abs(c[0]) < 1e-6) { if (c[1] < 0) ok = false; } else if (c[0] < 0) t0 = Math.max(t0, c[1] / c[0]); else t1 = Math.min(t1, c[1] / c[0]); });
    return ok && t0 <= t1;
  }
  function norm(x, y) { return Math.sqrt(x * x + y * y); }
  function ringed(m, q, r) { return norm(Math.max(r[0] - m[0], 0, m[0] - r[2]), Math.max(r[1] - m[1], 0, m[1] - r[3])) <= q + 0.2 && norm(Math.max(Math.abs(r[0] - m[0]), Math.abs(r[2] - m[0])), Math.max(Math.abs(r[1] - m[1]), Math.abs(r[3] - m[1]))) >= q - 0.2; }
  function meets(a, b) { return a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3]; }
  function round(t, w, h) { return [t[0] - w / 2, t[1] - h / 2, t[0] + w / 2, t[1] + h / 2]; }   // the box round a middle
  function axis(a, unit) {
    var o = { name: 'name' in a ? a.name : '', from: or(a.from, 0), to: a.to, step: or(a.step, 1), mm: or(a.mm, unit) };
    o.len = (o.to - o.from) * o.mm; o.ticks = range(Math.floor((o.to - o.from) / o.step + 0.0001) + 1).map(function (i) { return o.from + i * o.step; });
    return o;
  }
  function clip(m, c, X, Y) {                         // the piece of y = m x + c that lies in the field, or null
    var a = X.from, b = X.to, u, v;
    if (m === 0) { if (c < Y.from || c > Y.to) return null; } else { u = (Y.from - c) / m; v = (Y.to - c) / m; a = Math.max(a, Math.min(u, v)); b = Math.min(b, Math.max(u, v)); }
    return a >= b ? null : [[a, m * a + c], [b, m * b + c]];
  }
  function line(l) { return Array.isArray(l) ? { m: l[0], c: l[1] } : l; }
  function dotOf(p) { return Array.isArray(p) ? { at: p } : p; }
  function place(at) { return '(' + num(at[0]) + ', ' + num(at[1]) + ')'; }
  function dotsPlan(d) {
    var unit = or(d.unit, 5), X = axis(d.x, unit), Y = axis(d.y, unit), asks = list(d.ask), P = { X: X, Y: Y, asks: asks }, strokes = [], taken, known, left, top, words, there;
    function thin(T, room) { var pitch = T.step * T.mm, n = [1, 2, 5, 10, 20].filter(function (k) { return k * pitch >= room; })[0]; return n || 50; }   // every second number, or every fifth, where they would run into each other
    P.every = [thin(X, most(X.ticks.map(function (v) { return small(v); })) + 0.9), thin(Y, 2.7)];
    left = P.left = most(Y.ticks.map(function (v) { return small(v); })) + 1.5; top = P.top = Y.name !== '' ? 5.2 : 1.7;
    function px(v) { return left + (v - X.from) * X.mm; }
    function py(v) { return top + (Y.to - v) * Y.mm; }
    function inside(at) { return at[0] >= X.from && at[0] <= X.to && at[1] >= Y.from && at[1] <= Y.to; }
    function spot(at) { return [px(at[0]), py(at[1])]; }
    P.px = px; P.py = py;
    P.dots = list(d.dots).map(dotOf).map(function (p, i) {
      var call = 'dot ' + (p.no != null ? p.no : (i + 1) + ' of the list');
      need(inside(p.at), call + ' at ' + place(p.at) + ' is outside the field');
      return { no: p.no == null ? null : p.no, at: p.at, kind: sort(p), side: p.side, write: or(p.write, has(asks, 'kinds')), mark: !!p.mark, call: call, x: px(p.at[0]), y: py(p.at[1]) };
    });
    P.dots.forEach(function (a, i) {
      need(!a.write || a.kind === 'dot' || a.kind === '?', a.call + ' has a place to write its kind, and the kind stands in the data');
      P.dots.slice(i + 1).forEach(function (b) { need(norm(a.x - b.x, a.y - b.y) >= 2.9, a.call + ' and ' + b.call + ' lie on each other'); });
    });
    known = P.known = P.dots.filter(function (p) { return p.kind !== '?'; });
    P.lines = (d.line != null ? [d.line] : []).concat(list(d.lines)).map(line).map(function (l) {
      var cut = clip(l.m, l.c, X, Y);
      need(cut, 'the line y = ' + num(l.m) + 'x + ' + num(l.c) + ' does not meet the field');
      return { m: l.m, c: l.c, name: or(l.name, null), dash: !!l.dash, above: or(l.above, null), below: or(l.below, null), ends: cut, p: spot(cut[0]), q: spot(cut[1]) };
    });
    P.errors = [];
    if (d.errors) {
      need(P.lines.length, 'errors need a line'); need(!Array.isArray(d.errors) || d.errors.length === known.length, 'errors has ' + list(d.errors).length + ' names for ' + known.length + ' dots');
      P.errors = known.map(function (p, i) { return { of: p, x: p.x, y0: p.y, y1: py(P.lines[0].m * p.at[0] + P.lines[0].c), say: Array.isArray(d.errors) ? or(d.errors[i], null) : null }; });
      P.errors.forEach(function (e) { need(e.y1 >= top - 0.01 && e.y1 <= top + Y.len + 0.01, 'the error of ' + e.of.call + ' runs out of the field'); });
      P.errors = P.errors.filter(function (e) { return Math.abs(e.y1 - e.y0) > 0.3; });
    }
    P.cuts = list(d.cuts).map(function (k) {
      var up = 'x' in k, T = up ? X : Y, O = up ? Y : X, v = up ? k.x : k.y, a = or(k.from, O.from), b = or(k.to, O.to), p, q;
      need(up !== ('y' in k), 'a cut stands on x or on y'); need(v > T.from && v < T.to && a >= O.from && b <= O.to && a < b, 'the cut at ' + num(v) + ' is outside the field');
      p = up ? [px(v), py(a)] : [px(a), py(v)]; q = up ? [px(v), py(b)] : [px(b), py(v)];
      P.dots.forEach(function (s) { need(!crosses(p, q, [s.x - 1, s.y - 1, s.x + 1, s.y + 1]), 'the cut at ' + num(v) + ' runs through ' + s.call + '. Put it between two numbers, as ' + num(v - 0.5)); });
      return { p: p, q: q, up: up, v: v, a: a, b: b, whole: a === O.from && b === O.to, name: or(k.name, null), dash: !!k.dash };
    });
    P.areas = list(d.areas).map(function (a) { var xs = a.x || [X.from, X.to], ys = a.y || [Y.from, Y.to]; return { r: [px(xs[0]), py(ys[1]), px(xs[1]), py(ys[0])], xs: xs, ys: ys, kind: or(a.is, null), name: or(a.name, or(a.is, null)) }; });
    P.rings = list(d.rings).map(function (r) {        // halfway between the last one inside and the first one outside
      var m = spot(r.at), all = known.filter(function (p) { return p.at[0] !== r.at[0] || p.at[1] !== r.at[1]; }).map(function (p) { return { p: p, far: norm(p.x - m[0], p.y - m[1]) }; }).sort(function (a, b) { return a.far - b.far; }), last, next;
      need(r.k >= 1 && r.k <= all.length, 'a ring round ' + r.k + ' dots, and there are ' + all.length);
      last = all[r.k - 1].far; next = r.k < all.length ? all[r.k].far : last + 3;
      need(next - last > 0.05, 'a ring round ' + r.k + ' is not possible: number ' + r.k + ' and number ' + (r.k + 1) + ' are equally far');
      return { m: m, at: r.at, k: r.k, r: (last + next) / 2, name: or(r.name, null), holds: all.slice(0, r.k).map(function (x) { return x.p; }) };
    });
    P.centres = list(d.centres).map(function (k) {
      var m = spot(k.at), name = num(or(k.name, ''));
      need(inside(k.at), 'the centre ' + name + ' is outside the field'); P.dots.forEach(function (s) { var far = norm(s.x - m[0], s.y - m[1]); need(far < 0.3 || far >= 3.6, 'the centre ' + name + ' touches ' + s.call); });   // a dot may stand in it, and nothing else
      return { m: m, at: k.at, name: name, path: list(k.path).map(spot), way: list(k.path) };
    });
    P.steps = list(d.steps).map(function (s) { return { p: spot(s.from), q: spot(s.to), from: s.from, to: s.to, x: s.x == null ? null : num(s.x), y: s.y == null ? null : num(s.y) }; });
    // the words look for a place where nothing else is
    P.lines.forEach(function (l) { strokes.push([l.p, l.q]); }); P.cuts.forEach(function (k) { strokes.push([k.p, k.q]); }); P.errors.forEach(function (e) { strokes.push([[e.x, e.y0], [e.x, e.y1]]); });
    P.centres.forEach(function (k) { var w = k.path.concat([k.m]); w.slice(1).forEach(function (q, i) { strokes.push([w[i], q]); }); });
    P.steps.forEach(function (s) { strokes.push([s.p, [s.q[0], s.p[1]]], [[s.q[0], s.p[1]], s.q]); });
    taken = P.dots.map(function (p) { var r = p.mark ? 2.3 : 1.45; return [p.x - r, p.y - r, p.x + r, p.y + r]; }).concat(P.centres.map(function (k) { return [k.m[0] - 2.2, k.m[1] - 2.2, k.m[0] + 2.2, k.m[1] + 2.2]; }));
    function clear(r, own) {
      return r[0] >= left + 0.3 && r[1] >= top - 1.4 && r[2] <= left + X.len + 1.6 && r[3] <= top + Y.len - 0.3 && taken.every(function (t, i) { return i === own || !meets(r, t); }) &&
        strokes.every(function (s) { return !crosses(s[0], s[1], r); }) && P.rings.every(function (g) { return !ringed(g.m, g.r, r); });
    }
    P.says = [];
    function look(tries, w, h, own, air, first) {        // the first free place, and before it the first free one that is also the best
      var all = tries.map(function (t) { return round(t, w, h); }).filter(function (r) { return clear(air ? [r[0] - air, r[1] - air, r[2] + air, r[3] + air] : r, own); });
      return first && all.filter(first)[0] || all[0];
    }
    function say(r, t, body, what, more) { var o = { r: r, t: t, body: body }; need(r, what); taken.push([r[0] - 0.5, r[1], r[2] + 0.5, r[3]]); keys(more).forEach(function (k) { o[k] = more[k]; }); P.says.push(o); }
    function pairs(ts, f) { return [].concat.apply([], ts.map(function (t) { return [1, -1].map(function (s) { return f(t, s); }); })); }
    P.centres.forEach(function (k, i) {
      if (k.name !== '') say(look([[1, 1], [1, -1], [-1, 1], [-1, -1]].map(function (s) { return [k.m[0] + s[0] * 2.95, k.m[1] - s[1] * 2.95]; }), 2.9, 2.9, P.dots.length + i), 'centre', k.name, 'the number ' + k.name + ' of a centre finds no free place');
    });
    P.dots.forEach(function (p, i) {
      var w, h, ex, ey, tries, out = p.mark ? 1.1 : 0;
      if (p.no == null && !p.write) return;
      w = (p.no == null ? 0 : small(p.no, 500, 7) + 0.5) + (p.write ? 4.6 : 0); h = p.write ? 3.6 : 2.3; ex = 1.35 + out + w / 2; ey = 1 + out + h / 2;
      tries = p.side ? [[p.x + p.side[0] * ex, p.y - p.side[1] * ey]] : [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(function (s) { return [p.x + s[0] * ex, p.y - s[1] * ey]; }).concat([[p.x + 1.75 + out + w / 2, p.y], [p.x - 1.75 - out - w / 2, p.y], [p.x, p.y - 1.6 - out - h / 2], [p.x, p.y + 1.6 + out + h / 2]]);
      function mine(r) { var m = [(r[0] + r[2]) / 2, (r[1] + r[3]) / 2], near = norm(m[0] - p.x, m[1] - p.y); return P.dots.every(function (o, j) { return j === i || norm(m[0] - o.x, m[1] - o.y) * 0.8 >= near; }); }   // nearer to its own dot than to any other
      say(look(tries, w, h, i, 0, mine), 'no', p.no, 'the number of ' + p.call + ' finds no free place' + (p.side ? ' at the side that you gave it. Leave side out, and it looks for one itself' : '. Give the field more room (unit), or leave something out'), { write: p.write, of: p });
    });
    P.errors.forEach(function (e) {
      var w, y, beyond;
      if (e.say == null) return;
      w = small(e.say, 700) + 0.7; y = (e.y0 + e.y1) / 2; beyond = e.y0 > e.y1 ? 2.9 : -2.9;
      say(look([].concat.apply([], [0.7, 1.7, 2.6].map(function (s) { return [].concat.apply([], [y, e.y1, e.y0].map(function (v) { return [[e.x + s + w / 2, v], [e.x - s - w / 2, v]]; })); })).concat([[e.x, e.y0 + beyond]]), w, 2.3), 'error', e.say, 'the name "' + e.say + '" of an error finds no free place', { of: e.of });
    });
    P.steps.forEach(function (s) {
      [[s.x, [(s.p[0] + s.q[0]) / 2, s.p[1]]], [s.y, [s.q[0], (s.p[1] + s.q[1]) / 2]]].forEach(function (k) {
        var w, at = k[1];
        if (k[0] === null) return;
        w = small(k[0], 700) + 0.7; say(look([[at[0], at[1] - 1.9], [at[0], at[1] + 1.9], [at[0] + 1 + w / 2, at[1]], [at[0] - 1 - w / 2, at[1]]], w, 2.3), 'step', k[0], 'the number "' + k[0] + '" of a step finds no free place');
      });
    });
    P.lines.forEach(function (l) {
      var w, ux, uy, n, off;
      if (l.name === null) return;
      w = small(l.name, 700) + 0.8; ux = l.q[0] - l.p[0]; uy = l.q[1] - l.p[1]; n = norm(ux, uy); ux /= n; uy /= n; off = Math.abs(uy) * w / 2 + Math.abs(ux) * 1.2 + 0.8;
      say(look(pairs([0.86, 0.94, 0.75, 0.6, 0.45, 0.3, 0.15], function (t, s) { return [l.p[0] + t * n * ux + s * uy * off, l.p[1] + t * n * uy - s * ux * off]; }), w, 2.4), 'line', l.name, 'the name "' + l.name + '" of a line finds no free place');
    });
    P.lines.forEach(function (l) {                    // the words on the two sides of a line that divides the field
      var ux = l.q[0] - l.p[0], uy = l.q[1] - l.p[1], n = norm(ux, uy);
      ux /= n; uy /= n;
      [[l.above, 1], [l.below, -1]].forEach(function (k) {
        var s = k[1], w, off;
        if (k[0] === null) return;
        w = small(k[0], 700, 7.4) + 2.6; off = Math.abs(uy) * w / 2 + Math.abs(ux) * 1.7;
        say(look([].concat.apply([], [2, 4.5, 8, 12, 17].map(function (far) { return [0.9, 0.78, 0.66, 0.5, 0.35, 0.2, 0.1].map(function (t) { return [l.p[0] + t * n * ux + s * uy * (off + far), l.p[1] + t * n * uy - s * ux * (off + far)]; }); })), w, 3.4, null, 0.4), 'area', k[0], 'the word "' + k[0] + '" beside a line finds no free place');
      });
    });
    P.rings.forEach(function (g) {                    // on the ring itself, so the ring does not count here
      var w;
      if (g.name === null) return;
      w = small(g.name, 700) + 1;
      say([90, 60, 120, 45, 135, 270, 300, 240, 30, 150, 0, 180].map(function (a) { a *= Math.PI / 180; return round([g.m[0] + g.r * Math.cos(a), g.m[1] - g.r * Math.sin(a)], w, 2.4); }).filter(function (r) { return r[0] >= left + 0.3 && r[2] <= left + X.len && r[1] >= top && r[3] <= top + Y.len - 0.3 && taken.every(function (t) { return !meets(r, t); }) && strokes.every(function (s) { return !crosses(s[0], s[1], r); }) && P.rings.every(function (o) { return o === g || !ringed(o.m, o.r, r); }); })[0], 'ring', g.name, 'the name "' + g.name + '" of a ring finds no free place');
    });
    P.cuts.forEach(function (k) {
      var w, x0, x1, y0, y1;
      if (k.name === null) return;
      w = small(k.name, 700) + 1; x0 = k.p[0]; x1 = k.q[0]; y0 = Math.max(k.p[1], k.q[1]); y1 = Math.min(k.p[1], k.q[1]);
      say(look(k.up ? pairs([0.06, 0.15, 0.3, 0.5, 0.7, 0.9], function (t, s) { return [x0 + s * (0.7 + w / 2), y1 + t * (y0 - y1)]; }) : pairs([0.94, 0.06, 0.8, 0.2, 0.5], function (t, s) { return [Math.min(Math.max(x0 + t * (x1 - x0), x0 + w / 2 + 0.3), x1 - w / 2 - 0.3), k.p[1] - s * 1.9]; }), w, 2.4), 'cut', num(k.name), 'the name "' + num(k.name) + '" of a cut finds no free place');
    });
    P.areas.forEach(function (a) {
      var w, r = a.r, mx = (r[0] + r[2]) / 2;
      if (a.name === null) return;
      w = small(a.name, 700, 7.4) + 2.6;
      say(look([[r[2] - w / 2 - 0.6, r[1] + 2.2], [r[0] + w / 2 + 0.6, r[1] + 2.2], [r[2] - w / 2 - 0.6, r[3] - 2.2], [r[0] + w / 2 + 0.6, r[3] - 2.2], [mx, r[1] + 2.2], [mx, r[3] - 2.2], [mx, (r[1] + r[3]) / 2], [r[0] + w / 2 + 0.6, (r[1] + r[3]) / 2], [r[2] - w / 2 - 0.6, (r[1] + r[3]) / 2]], w, 3.4, null, 0.4), 'area', a.name, 'the name "' + a.name + '" of an area finds no free place');
    });
    words = d.words || {}; there = keys(KINDS).filter(function (k) { return P.dots.some(function (p) { return p.kind === k; }) && (k !== 'dot' || k in words); });
    P.key = d.key === false ? [] : there.map(function (k) { return [k, or(words[k], KINDS[k])]; });
    P.w = left + X.len + 2; P.h = top + Y.len + 3.5 + (X.name !== '' ? 3.8 : 0) + (P.key.length ? 4.6 : 0);
    return P;
  }
  function dotsSheet(d) {
    var P = dotsPlan(d), X = P.X, Y = P.Y, S = sheet(P.w, P.h), x0 = P.left, x1 = x0 + X.len, y0 = P.top + Y.len, y1 = P.top, x = x0;
    P.areas.forEach(function (a) { S.rect('area', a.r[0], a.r[1], a.r[2] - a.r[0], a.r[3] - a.r[1]); });
    X.ticks.forEach(function (v, i) { S.line('grid', P.px(v), y0, P.px(v), y1, { w: 0.35 }); if (i % P.every[0] === 0) { S.line('axis', P.px(v), y0, P.px(v), y0 + 0.8, { w: 0.6 }); S.text('num', P.px(v), y0 + 2.3, 7.2, num(v)); } });
    Y.ticks.forEach(function (v, i) { S.line('grid', x0, P.py(v), x1, P.py(v), { w: 0.35 }); if (i % P.every[1] === 0) { S.line('axis', x0 - 0.8, P.py(v), x0, P.py(v), { w: 0.6 }); S.text('num', x0 - 1.4, P.py(v), 7.2, num(v), 'end'); } });
    S.line('axis long', x0, y0 + 0.17, x0, y1, { w: 1 }); S.line('axis long', x0, y0, x1, y0, { w: 1 });
    if (X.name === null) S.line('rule', x1 - 26, y0 + 7, x1, y0 + 7, DOTTED); else if (X.name !== '') S.text('axname', x1, y0 + 5.7, 7.8, X.name, 'end');
    if (Y.name === null) S.line('rule', 0, 3.2, 26, 3.2, DOTTED); else if (Y.name !== '') S.text('axname', 0, 1.7, 7.8, Y.name, 'start');
    P.cuts.forEach(function (k) { S.line('cut', k.p[0], k.p[1], k.q[0], k.q[1], { w: 1.5, dash: k.dash ? [3, 3] : null }); });
    P.rings.forEach(function (g) { S.circle('ring', g.m[0], g.m[1], g.r, { w: 1, dash: [2.6, 1.8], room: [x0, y1, X.len, Y.len] }); });
    P.steps.forEach(function (s) { S.line('step', s.p[0], s.p[1], s.q[0], s.p[1], { w: 0.9, dash: [1.6, 1.4] }); S.line('step', s.q[0], s.p[1], s.q[0], s.q[1], { w: 0.9, dash: [1.6, 1.4] }); });
    P.lines.forEach(function (l) { S.line('fit', l.p[0], l.p[1], l.q[0], l.q[1], { w: 1.2, dash: l.dash ? [3, 3] : null, cap: 'round' }); });
    P.errors.forEach(function (e) { S.line('error', e.x, e.y0, e.x, e.y1, { w: 1.5 }); S.line('end', e.x - 0.8, e.y1, e.x + 0.8, e.y1, { w: 1 }); });
    P.centres.forEach(function (k) { var w = k.path.concat([k.m]), x = k.m[0], y = k.m[1]; w.slice(1).forEach(function (q, i) { S.line('step', w[i][0], w[i][1], q[0], q[1], { w: 0.9, dash: [1.6, 1.4] }); }); k.path.forEach(function (p) { S.circle('was', p[0], p[1], 0.9, { w: 0.8 }); });
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (a) { S.line('tick', x + a[0] * 2, y + a[1] * 2, x + a[0] * 3, y + a[1] * 3, { w: 1.3 }); });
      S.circle('centre', x, y, 2.1, { w: 1.3 }); S.line('tick', x - 0.7, y, x + 0.7, y, { w: 0.9 }); S.line('tick', x, y - 0.7, x, y + 0.7, { w: 0.9 }); });
    P.says.forEach(function (s) {
      var a = s.r[0], b = s.r[1], w = s.r[2] - a, h = s.r[3] - b, m = b + h / 2, n;
      if (s.t === 'centre') { S.circle('numbered', a + w / 2, m, w / 2); S.text('on', a + w / 2, m, 7.2, s.body); return; }
      if (s.t === 'area') S.rect('frame', a, b, w, h, 0.6, { w: 0.6 }); else S.rect('back', a, b, w, h);
      if (s.t === 'no') {
        n = s.body == null ? 0 : small(s.body, 500, 7);
        if (s.write) S.rect('askbox', s.r[2] - 4.1, m - 1.7, 4, 3.4, 0.4, { w: 0.6 });
        if (s.body != null) S.text('no', s.write ? a + 0.1 + n / 2 : a + w / 2, m, 7, num(s.body));
      } else S.text(s.t === 'line' ? 'said' : 'said deep', a + w / 2, m, s.t === 'area' ? 7.4 : 7.2, num(s.body));
    });
    P.dots.forEach(function (p) { if (p.mark) S.rect('marked', p.x - 2.25, p.y - 2.25, 4.5, 4.5, 0.8, { w: 1.3 }); sign(S, p.kind, p.x, p.y, 1); });
    P.key.forEach(function (k) { sign(S, k[0], x + 1.35, P.h - 1.8, 0.9, 'key'); S.text('keyword', x + 3.7, P.h - 1.8, 7.6, k[1], 'start'); x += 3.7 + small(k[1], 700, 7.6) + 4.5; });
    S.w = Math.max(P.w, P.key.length ? x - 4.5 : 0);
    return S;
  }
  // a sign, with its middle at (x, y). s: its size against the one in the field
  function sign(S, kind, x, y, s, more) {
    var c = (more ? more + ' ' : '') + kind, a = x - 1.5 * s, b = y - 1.5 * s;
    function at(pts) { return pts.map(function (p, i) { return (i ? 'L' : 'M') + f(a + p[0] * s) + ' ' + f(b + p[1] * s); }).join('') + 'Z'; }
    if (kind === 'pipe') S.rect('sign full ' + c, x - 1.2 * s, y - 1.2 * s, 2.4 * s, 2.4 * s); else if (kind === 'person') S.circle('sign open ' + c, x, y, 1.2 * s, { w: 1.1 * s });
    else if (kind === '?') S.text('sign unknown' + (more ? ' ' + more : ''), x, y, 11.5 * s, '?'); else if (kind === 'one') S.path('sign full ' + c, at([[1.5, 0.05], [2.95, 2.65], [0.05, 2.65]])); else if (kind === 'two') S.path('sign open ' + c, at([[1.5, 0.1], [2.9, 1.5], [1.5, 2.9], [0.1, 1.5]]), { w: 1 * s });
    else if (kind === 'three') S.path('sign strokes ' + c, 'M' + f(a + 0.4 * s) + ' ' + f(b + 0.4 * s) + 'L' + f(a + 2.6 * s) + ' ' + f(b + 2.6 * s) + 'M' + f(a + 2.6 * s) + ' ' + f(b + 0.4 * s) + 'L' + f(a + 0.4 * s) + ' ' + f(b + 2.6 * s), { w: 1.5 * s }); else S.circle('sign full ' + c, x, y, 0.95 * s);
  }

  // ---------- 3. a tree of questions, as ln-tree-node. Yes always goes to the right ----------
  var CAP = 0.689 * PT;                               // the height of a capital of one point, in millimetres
  function broken(words, room, weight, pt) {          // words in a box: a new line where the next word does not fit any more
    var out = [];
    String(words).split(' ').forEach(function (w) { var last = out[out.length - 1]; if (last != null && small(last + ' ' + w, weight, pt) <= room + 1e-6) out[out.length - 1] = last + ' ' + w; else out.push(w); });
    return out;
  }
  function tall(lines, pt, lead) { return lines * CAP * pt + (lines - 1) * lead; }
  function treeNode(n, o, path) {
    var call = path.length ? 'the box after ' + path.join(', ') : 'the first question', word, counted = 'counts' in n, inner, G, a, b, apart, first, mid;
    need(('ask' in n) !== ('leaf' in n), call + ' is a question (ask, yes, no) or an end (leaf)');
    need(!counted || n.counts === null || (Array.isArray(n.counts) && n.counts.length === o.kinds.length), call + ': counts has one number for each of ' + o.kinds.join(', '));
    if ('leaf' in n) {
      word = n.leaf;
      G = { t: 'leaf', word: word, lines: [word], w: Math.max(word === null ? o.lw : small(word, 600, 7.8) + 4 + (word in KINDS ? 3.6 : 0), counted ? o.kinds.length * 7.6 + 1.5 : 0, 15), h: counted ? 9.6 : 5.8, kids: [] };
      G.bw = G.w; G.bh = G.h; G.mid = G.w / 2;
    } else {
      ['yes', 'no'].forEach(function (k) { need(k in n && n[k] && typeof n[k] === 'object', call + ' has no box for ' + k); });
      word = n.ask; inner = o.qw - 4.6; G = { t: 'ask', word: word, lines: word === null ? [null] : broken(word, inner + 0.4, 600, 7.8), drop: 7 };
      G.tw = word === null ? inner : Math.min(small(word, 600, 7.8), inner); G.bw = G.tw + 4.6; G.bh = Math.max(6, (word === null ? 3 : tall(G.lines.length, 7.8, 1.15)) + 3.4) + (counted ? 3.6 : 0);
      a = treeNode(n.no, o, path.concat('no')); b = treeNode(n.yes, o, path.concat('yes'));
      apart = Math.max(a.w - a.mid + 3 + b.mid, 15); first = Math.max(a.mid, G.bw / 2 - apart / 2); mid = first + apart / 2;   // the two ways stand under the question, as near to each other as their boxes allow
      G.w = Math.max(first + apart + b.w - b.mid, mid + G.bw / 2); G.h = G.bh + G.drop + Math.max(a.h, b.h); G.mid = mid;
      G.kids = [{ way: 'no', x: first - a.mid, at: first, n: a }, { way: 'yes', x: first + apart - b.mid, at: first + apart, n: b }];
    }
    G.counts = or(n.counts, null); G.counted = counted; G.mark = or(n.mark, null); G.path = path;
    return G;
  }
  function treePlan(d) {
    var o = { qw: or(d.qw, 36), lw: or(d.lw, 22), kinds: or(d.kinds, ['pipe', 'person']) }, P = { way: or(d.way, null), kinds: o.kinds, root: treeNode(d, o, []), boxes: [] };
    P.edge = P.root.mark !== null ? 1.6 : 0.3; P.w = P.root.w + 1; P.h = P.root.h + P.edge + 0.5;
    (function walk(n, x, y) { n.x = x + n.mid - n.bw / 2; n.y = y; n.left = x; P.boxes.push(n); n.kids.forEach(function (k) { walk(k.n, x + k.x, y + n.bh + n.drop); }); })(P.root, 0.5, P.edge);
    P.hot = function (path) { return P.way !== null && path.length <= P.way.length && path.every(function (p, i) { return p === P.way[i]; }); };   // is this box on the way that is drawn bold?
    return P;
  }
  function treeSheet(d) {
    var P = treePlan(d), S = sheet(P.w, P.h);
    P.boxes.forEach(function (n) { n.kids.forEach(function (k) { var x0 = n.left + n.mid, y0 = n.y + n.bh, x1 = n.left + k.at, hot = P.hot(k.n.path); S.path(hot ? 'branch hot' : 'branch', ['M', x0, y0, 'L', x0, y0 + 1.8, 'L', x1, y0 + 1.8, 'L', x1, y0 + n.drop], { w: hot ? 2.2 : 0.9, cap: 'round' }); }); });
    P.boxes.forEach(function (n) {
      var hot = P.hot(n.path), mid = n.x + n.bw / 2, sum = n.counted ? 1.3 + CAP * 7.4 : 0, wordsHigh = n.word === null ? 3 : tall(n.lines.length, 7.8, 1.15), y = n.y + (n.bh - wordsHigh - sum) / 2, has1, w, x;
      n.kids.forEach(function (k) { var on = P.hot(k.n.path), x = n.left + k.at, w = small(k.way, 700, 7.8) + 1.4; S.rect('back', x - w / 2, n.y + n.bh + 4.3 - 1.55, w, 3.1); S.text(on ? 'way hot' : 'way', x, n.y + n.bh + 4.3, 7.8, k.way); });
      S.rect((n.t === 'ask' ? 'ask' : 'leaf') + (hot ? ' hot' : ''), n.x, n.y, n.bw, n.bh, n.t === 'ask' ? 2.8 : 0.6, { w: hot ? 1.8 : 1 });
      if (n.word === null) S.line('rule', n.x + 2.5, y + 3, n.x + n.bw - 2.5, y + 3, DOTTED);
      else {
        has1 = n.t === 'leaf' && n.word in KINDS; w = small(n.word, 700, 7.8);
        if (has1) sign(S, n.word, mid - (w + 3.5) / 2 + 1.35, y + wordsHigh / 2, 0.9, 'word');
        n.lines.forEach(function (say, i) { S.text(n.t === 'ask' ? 'question' : 'leafname', has1 ? mid + (w + 3.5) / 2 - w / 2 : mid, y + CAP * 7.8 / 2 + i * (CAP * 7.8 + 1.15), 7.8, say); });
      }
      if (n.counted) {                                // how many of each kind came down to here: 5 and a square, 0 and a circle
        y += wordsHigh + 1.3 + CAP * 7.4 / 2;
        w = P.kinds.map(function (k, i) { var v = n.counts === null ? null : n.counts[i]; return { k: k, v: v, a: v === null ? 4 : small(v, 700, 7.4), b: k in KINDS ? 2.4 : small(k, 700, 7) }; });
        x = mid - (total(w.map(function (q) { return q.a + 0.7 + q.b; })) + 2.2 * (w.length - 1)) / 2;
        w.forEach(function (q) { if (q.v === null) S.line('rule', x, y + 1.3, x + 4, y + 1.3, DOTTED); else S.text('count', x + q.a / 2, y, 7.4, num(q.v)); x += q.a + 0.7; if (q.k in KINDS) sign(S, q.k, x + 1.2, y, 0.8, 'of'); else S.text('kind', x, y, 7, q.k, 'start'); x += q.b + 2.2; });
      }
      if (n.mark !== null) { S.circle('ringlet', n.x + 0.25, n.y + 0.25, 1.85, { w: 0.8 }); S.text('letter', n.x + 0.25, n.y + 0.25, 7, n.mark); }
    });
    return S;
  }

  // ---------- 4. the matrix: what the visit found against what the box said. Its numbers; it is a table of the page ----------
  var FOUR = ['tp', 'fn', 'fp', 'tn'], FULL = { tp: 'true positive', fn: 'false negative', fp: 'false positive', tn: 'true negative' };
  function add(v) { return v.some(function (x) { return x == null; }) ? null : total(v); }
  function fourPlan(d) {                              // the sums are worked out here, and a sum with a blank in it stays blank
    var o = { yes: or(d.yes, 'person'), no: or(d.no, 'pipe'), left: or(d.left, 'the visit found'), top: or(d.top, 'the box said') }, v = FOUR.map(function (k) { return or(d[k], null); }), s = d.sums;
    o.cells = v; o.want = { rows: [add([v[0], v[1]]), add([v[2], v[3]])], cols: [add([v[0], v[2]]), add([v[1], v[3]])], all: add(v) };
    o.sums = s === true ? o.want : s === null ? { rows: [null, null], cols: [null, null], all: null } : !s ? null : { rows: or(s.rows, [null, null]), cols: or(s.cols, [null, null]), all: or(s.all, null) };
    return o;
  }

  // ---------- 5. curves over the same steps, as ln-curve-plan ----------
  function curvesPlan(d) {
    var xs = d.x.at, n = xs.length, P = { n: n, xs: xs, scale: !!d.x.scale, name: or(d.x.name, '') }, have, field, w = or(d.w, 84), h = or(d.h, 34), floor, spots, pieces;
    P.lines = list(d.lines).map(function (l, i) {
      need(Array.isArray(l.at) && l.at.length === n, 'line ' + (i + 1) + ' has ' + list(l.at).length + ' values for ' + n + ' steps of x');
      return { name: or(l.name, null), at: l.at.map(function (v) { return v === null ? null : l.of != null ? v / l.of * 100 : v; }), dash: l.dash == null ? i > 0 : l.dash, i: i };
    });
    have = [].concat.apply([], P.lines.map(function (l) { return l.at.filter(function (v) { return v !== null; }); }));
    P.Y = { name: '', from: 0, to: have.length ? most(have) : 100, step: 20 }; keys(d.y).forEach(function (k) { P.Y[k] = d.y[k]; });
    P.lines.forEach(function (l) { l.at.forEach(function (v) { need(v === null || (v >= P.Y.from - 0.001 && v <= P.Y.to + 0.001), 'the value ' + num(one(or(v, 0))) + ' lies outside y, which runs from ' + num(P.Y.from) + ' to ' + num(P.Y.to)); }); });
    P.ticks = range(Math.floor((P.Y.to - P.Y.from) / P.Y.step + 0.0001) + 1).map(function (i) { return P.Y.from + i * P.Y.step; });
    P.left = most(P.ticks.map(function (v) { return small(v); })) + 1.5; P.top = P.Y.name === '' ? 1.8 : 5.4;
    P.wide = most([0].concat(P.lines.map(function (l) { return l.name === null ? 0 : Math.min(30, small(l.name, 700, 7.6)); })));
    field = P.field = w - P.left - 3 - (P.wide > 0 ? P.wide + 2 : 0);
    need(field >= 7 * (n - 1), 'the field is ' + one(field) + ' mm wide for ' + n + ' steps. Give the drawing a larger w, or shorter names');
    P.px = function (i) { return P.left + 2 + (P.scale ? (xs[i] - xs[0]) / (xs[n - 1] - xs[0]) * (field - 2) : i * (field - 2) / Math.max(1, n - 1)); };
    P.py = function (v) { return P.top + (P.Y.to - v) / (P.Y.to - P.Y.from) * h; };
    P.lines.forEach(function (l) { l.points = range(n).filter(function (i) { return l.at[i] !== null; }).map(function (i) { return [P.px(i), P.py(l.at[i]), i, l.at[i]]; }); l.words = l.name === null ? [] : broken(l.name, P.wide, 700, 7.6); });
    // the names stand at the ends and push each other apart, and what ran out at the bottom moves back up
    P.spots = P.lines.filter(function (l) { return l.name !== null && l.points.length; }).map(function (l) { return { i: l.i, y: l.points[l.points.length - 1][1], h: tall(l.words.length, 7.6, 1) + 1 }; }).sort(function (a, b) { return a.y - b.y || a.i - b.i; });
    P.spots.forEach(function (k, j) { var up = P.spots[j - 1]; if (up) k.y = Math.max(k.y, up.y + up.h / 2 + k.h / 2 + 0.6); });
    floor = P.top + h + 1; P.spots.slice().reverse().forEach(function (k) { if (k.y + k.h / 2 > floor) k.y = floor - k.h / 2; floor = k.y - k.h / 2 - 0.6; });
    need(!P.spots.length || P.spots[0].y - P.spots[0].h / 2 > -0.5, 'the names at the ends need more height (h)');
    P.spots.forEach(function (k) { var p = P.lines[k.i].points; need(Math.abs(k.y - p[p.length - 1][1]) < 9, 'the name of line ' + (k.i + 1) + ' stands too far from its end. Give the drawing more height (h)'); });
    P.marks = list(d.marks).map(function (m) { var i = xs.indexOf(m.x); need(i >= 0, 'marks: there is no step ' + num(m.x)); return { i: i, name: or(m.name, null) }; });
    // the numbers at the dots and the names of the marks look for a place where no curve runs
    spots = [].concat.apply([], P.lines.map(function (l) { return l.points.map(function (p) { return [p[0] - 1.3, p[1] - 1.3, p[0] + 1.3, p[1] + 1.3]; }); })); pieces = [].concat.apply([], P.lines.map(function (l) { return l.points.slice(1).map(function (q, k) { return [l.points[k], q]; }); })); P.says = []; P.named = [];
    function clear(r) { return spots.every(function (b) { return !meets(r, b); }) && pieces.every(function (k) { return !crosses(k[0], k[1], r); }); }
    if (d.values) P.lines.forEach(function (l) { l.points.forEach(function (p) {
      var v = num(one(p[3])), w = small(v, 700) + 0.6, r = [].concat.apply([], (l.i ? [1, -1] : [-1, 1]).map(function (s) { return [[0, s * 2.7], [1 + w / 2, s * 2.5], [-1 - w / 2, s * 2.5], [1.7 + w / 2, s * 1.2], [-1.7 - w / 2, s * 1.2]]; })).map(function (t) { return round([p[0] + t[0], p[1] + t[1]], w, 2.3); }).filter(function (r) { return r[0] >= P.left + 0.2 && r[1] >= P.top - 2.2 && r[3] <= P.top + h - 0.2 && clear(r); })[0];
      need(r, 'the number ' + v + ' finds no free place. Give the drawing more height (h), or leave values out'); spots.push(r); P.says.push({ r: r, i: l.i, say: v });
    }); });
    spots.push([0, 0, P.Y.name === '' ? 0 : small(P.Y.name, 700, 7.8) + 1, 3.4]);
    P.marks.forEach(function (m) {
      var w, x = P.px(m.i), r;
      if (m.name === null) return;
      w = small(m.name, 700) + 0.8; r = [[x, P.top - 2.4]].concat([].concat.apply([], [0.08, 0.2, 0.35, 0.5, 0.65, 0.8, 0.92].map(function (t) { return [[x + 0.8 + w / 2, P.top + t * h], [x - 0.8 - w / 2, P.top + t * h]]; }))).map(function (t) { return round(t, w, 2.4); }).filter(function (r) { return r[0] >= P.left + 0.2 && r[2] <= P.left + field + 1.5 && clear(r); })[0];
      need(r, 'the name "' + m.name + '" of a mark finds no free place. Give the drawing more height (h)'); spots.push(r); P.named.push({ r: r, name: m.name });
    });
    P.values = !!d.values; P.fh = h; P.w = w; P.h = P.top + h + 3.6 + (P.name !== '' ? 3.8 : 0);
    return P;
  }
  function curvesSheet(d) {
    var P = curvesPlan(d), S = sheet(P.w, P.h), x0 = P.left, x1 = P.left + P.field + 1.5, y0 = P.top + P.fh, y1 = P.top;
    function tone(l) { return l.i === 1 ? ' two' : l.i === 2 ? ' three' : ''; }
    P.ticks.forEach(function (v) { S.line('grid', x0, P.py(v), x1, P.py(v), { w: 0.35 }); S.text('num', x0 - 1.4, P.py(v), 7.2, num(v), 'end'); });
    range(P.n).forEach(function (i) { S.line('axis', P.px(i), y0, P.px(i), y0 + 0.9, { w: 0.7 }); S.text('num', P.px(i), y0 + 2.5, 7.2, num(P.xs[i])); });
    P.marks.forEach(function (m) { S.line('mark', P.px(m.i), y0, P.px(m.i), y1 - 0.8, { w: 1.1, dash: [1, 1.6] }); });
    P.named.forEach(function (m) { S.rect('back', m.r[0], m.r[1], m.r[2] - m.r[0], 2.4); S.text('said deep', (m.r[0] + m.r[2]) / 2, (m.r[1] + m.r[3]) / 2, 7.2, m.name); });
    S.line('axis long', x0, y0 + 0.17, x0, y1, { w: 1 }); S.line('axis long', x0, y0, x1, y0, { w: 1 });
    if (P.Y.name !== '') S.text('axname', 0, 1.7, 7.8, P.Y.name, 'start'); if (P.name !== '') S.text('axname', x1, y0 + 5.9, 7.8, P.name, 'end');
    P.lines.forEach(function (l) {
      l.points.slice(1).forEach(function (b, k) { var a = l.points[k]; if (b[2] === a[2] + 1) S.line('curve' + tone(l), a[0], a[1], b[0], b[1], { w: 1.5, cap: 'round', dash: !l.dash ? null : l.i === 2 ? [0.3, 2.6] : [3.4, 2.6] }); });
      l.points.forEach(function (p) { if (l.i === 2) S.rect('spot open three', p[0] - 1.05, p[1] - 1.05, 2.1, 2.1, 0, { w: 1.1 }); else S.circle((l.dash ? 'spot open' : 'spot') + tone(l), p[0], p[1], 1.15, { w: 1.1 }); });
    });
    P.says.forEach(function (k) { S.rect('back', k.r[0], k.r[1], k.r[2] - k.r[0], 2.3); S.text('value' + (k.i === 1 ? ' two' : ''), (k.r[0] + k.r[2]) / 2, (k.r[1] + k.r[3]) / 2, 7.2, k.say); });
    P.spots.forEach(function (k) {
      var l = P.lines[k.i], end = l.points[l.points.length - 1], y = k.y - tall(l.words.length, 7.6, 1) / 2 + CAP * 7.6 / 2;
      if (Math.abs(k.y - end[1]) > 0.8 || end[2] < P.n - 1) S.line('lead', end[0] + 1.5, end[1], x1 + 1.3, k.y, { w: 0.5 });
      l.words.forEach(function (say, i) { S.text('curvename' + tone(l), x1 + 1.8, y + i * (CAP * 7.6 + 1), 7.6, say, 'start'); });
    });
    return S;
  }

  // ---------- 6. the cut through Blk 31, as cut-of draws it: the block, who heard the knock, and who is still on the list ----------
  var WHO = { auntie: 'the Auntie', child: 'a child', ghost: 'a ghost', pipe: 'the pipe', pump: 'the pump', lift: 'the lift', chair: 'a chair', mortar: 'a mortar', washer: 'a washing machine', robot: 'a robot', slippers: 'slippers', marble: 'a marble' };
  function face(S, who, x0, y0, size) {               // a person or a thing in a field of 10 by 10 small units
    var u = size / 10;
    function X(v) { return x0 + v * u; }
    function Y(v) { return y0 + v * u; }
    function way(d) { return d.map(function (v, i, all) { var k, n = 0; if (typeof v === 'string') return v; for (k = i - 1; typeof all[k] !== 'string'; k--) n++; return f(n % 2 ? Y(v) : X(v)); }).join(' '); }
    function L(a, b, c, d, w) { S.line('ink', X(a), Y(b), X(c), Y(d), { w: w || 0.8, cap: 'round' }); }
    function O(a, b, r, full) { S.circle(full ? 'black' : 'white', X(a), Y(b), r * u, full ? null : { w: 0.7 }); }
    function R(a, b, w, h, full, r) { S.rect(full ? 'black' : 'white', X(a), Y(b), w * u, h * u, (r || 0) * u, full ? null : { w: 0.7 }); }
    function P(c, d, w, dash) { S.path(c, way(d), w ? { w: w, dash: dash } : null); }
    var DRAWN = {
      auntie: function () { O(5, 1.1, 1, true); P('tinted', ['M', 1, 9.6, 'Q', 1.2, 6.2, 5, 6.2, 'Q', 8.8, 6.2, 9, 9.6, 'Z'], 0.7); O(5, 3.9, 2.25); P('black', ['M', 2.75, 3.9, 'Q', 2.7, 1.5, 5, 1.5, 'Q', 7.3, 1.5, 7.25, 3.9, 'Q', 6.2, 2.7, 5, 2.75, 'Q', 3.8, 2.7, 2.75, 3.9, 'Z']); O(3.2, 8.5, 0.38, true); O(5, 7.9, 0.38, true); O(6.8, 8.5, 0.38, true); },
      child: function () { O(5, 2.5, 1.75); P('black', ['M', 3.4, 2, 'Q', 3.5, 0.6, 5, 0.6, 'Q', 6.5, 0.6, 6.6, 2, 'Q', 5.4, 1.2, 3.4, 2, 'Z']); L(5, 4.4, 5, 7, 1.5); L(5, 5.2, 2.2, 3.6); L(5, 5.2, 7.8, 3.6); L(5, 7, 3, 9.6); L(5, 7, 7.2, 9.4); },
      ghost: function () { P('white', ['M', 1.8, 9.5, 'L', 1.8, 5, 'Q', 1.8, 0.7, 5, 0.7, 'Q', 8.2, 0.7, 8.2, 5, 'L', 8.2, 9.5, 'Q', 7.1, 7.7, 6.1, 9.4, 'Q', 5, 7.7, 3.9, 9.4, 'Q', 2.9, 7.7, 1.8, 9.5, 'Z'], 0.8); O(3.8, 4.3, 0.62, true); O(6.2, 4.3, 0.62, true); },
      pipe: function () { R(3.7, 0.2, 2.9, 9.6); R(6.6, 5.4, 2.9, 1.9); R(2.8, 1.6, 4.7, 1.3, true); R(2.8, 7.9, 4.7, 1.3, true); },
      pump: function () { R(6, 1, 1.9, 4); R(0.9, 8.5, 8.2, 1.1, true); O(4.8, 5.4, 3); P('black', ['M', 3.5, 3.6, 'L', 3.5, 7.2, 'L', 7, 5.4, 'Z']); },
      lift: function () { R(1.5, 0.4, 7, 9.2); L(5, 0.4, 5, 9.6, 0.7); P('black', ['M', 3.25, 3.6, 'L', 4.2, 5.4, 'L', 2.3, 5.4, 'Z']); P('black', ['M', 6.75, 5.4, 'L', 7.7, 3.6, 'L', 5.8, 3.6, 'Z']); },
      chair: function () { L(2.6, 0.7, 2.6, 9.5, 1.3); L(2.6, 5.6, 7.9, 5.6, 1.5); L(7.9, 5.6, 7.9, 9.5, 1.3); L(2.6, 2.1, 4, 2.1, 0.9); L(4, 1, 4, 5.4, 0.9); },
      mortar: function () { L(5.2, 5.2, 8.6, 1.2, 2.3); P('black', ['M', 1.1, 4.6, 'L', 8.9, 4.6, 'Q', 8.6, 8, 6.7, 8.6, 'L', 7.3, 9.6, 'L', 2.7, 9.6, 'L', 3.3, 8.6, 'Q', 1.4, 8, 1.1, 4.6, 'Z']); },
      washer: function () { R(1.2, 0.5, 7.6, 9.1, false, 0.5); L(1.2, 2.6, 8.8, 2.6, 0.6); O(5, 6.1, 2.4); O(5, 6.1, 1.3, true); O(7.4, 1.55, 0.5, true); },
      robot: function () { L(5, 2.2, 5, 0.9, 0.7); O(5, 0.8, 0.6, true); R(1.9, 2.3, 6.2, 4.3, false, 0.8); O(3.7, 4.3, 0.65, true); O(6.3, 4.3, 0.65, true); R(2.9, 7.4, 4.2, 2.2, true, 0.4); L(1.2, 7.9, 2.4, 7.9); L(7.6, 7.9, 8.8, 7.9); },
      slippers: function () { [0.7, 5.3].forEach(function (x) { R(x, 1.2, 4, 8, false, 2); P('ink', ['M', x + 0.1, 5.4, 'Q', x + 0.6, 3.4, x + 2, 3, 'Q', x + 3.4, 3.4, x + 3.9, 5.4], 1.3); }); },
      marble: function () { O(6.9, 6.9, 2.3); P('ink', ['M', 5.9, 7.9, 'Q', 6.6, 5.9, 8, 6.3], 0.8); P('ink', ['M', 0.8, 8.8, 'Q', 2.2, 1, 4, 6], 0.7, [1.2, 1.2]); }
    };
    DRAWN[who]();
  }
  function cutPlan(d) {
    var o = { floors: 12, box: 3, you: 3, auntie: 4, pipe: true, marble: null, lift: Math.min(9, or(d.floors, 12)), head: 'On the list', name: 'Kaypoh', say: 'tok', h: 46, w: 50 }, fh, n, wide;
    keys(d).forEach(function (k) { o[k] = d[k]; });
    ['heard', 'quiet', 'lit', 'suspects', 'out', 'new', 'ask'].forEach(function (k) { o[k] = list(d[k]); });
    if (has(o.ask, 'box')) o.box = null;
    o.roof = 7.4; o.ground = 0.8; fh = o.fh = (o.h - o.roof - o.ground) / (o.floors + 0.2); n = o.n = o.suspects.length; o.foot = o.box !== null ? 4.8 : 0;
    o.row = n ? Math.min(5.6, (o.h - 4.4 - o.foot) / n) : 0; o.B = { tower: 6.9, home: 8.1, shaft: 2.5, poles: 3.2 }; wide = o.wide = o.B.tower + 2 * o.B.home + o.B.shaft;
    o.full = n || o.box !== null ? o.w : wide + o.B.poles; o.list = wide + o.B.poles + 0.8;
    o.y = function (f) { return o.roof + (o.floors - f) * fh; };   // the top of a floor: floor 1 is a little higher than the rest
    need(o.lift >= 1 && o.lift <= o.floors, 'the lift stands on floor ' + o.lift + ' of ' + o.floors); need(o.you === null || o.you !== o.auntie, 'the student and the Auntie live on two floors'); need(o.marble === null || !has(o.quiet, o.marble), 'a marble bounces on floor ' + o.marble + ', and the floor is quiet');
    need(fh >= 2.7, 'floors of ' + one(fh) + ' mm are too low for their numbers: h of at least ' + Math.ceil(o.roof + o.ground + 2.7 * (o.floors + 0.2)) + ', or fewer floors');
    need(!n || o.row >= 4.1, n + ' names on the list need a drawing of ' + Math.ceil(4.4 + o.foot + n * 4.1) + ' mm. Give it that h, or leave one out');
    need(!n || o.w - wide - o.B.poles - 0.8 >= 18, 'the list needs 18 mm beside the block: w of at least ' + Math.ceil(wide + o.B.poles + 18.8));
    o.over = o.marble !== null && (o.marble === o.you || o.marble === o.auntie); o.face = n ? Math.min(4.4, o.row - 0.75) : 4;   // over: the marble bounces in the home at the left of the pipe
    return o;
  }
  function cutSheet(d) {
    var P = cutPlan(d), S = sheet(P.full, P.h), B = P.B, fh = P.fh, y = P.y, n = P.floors, x1 = B.tower, x2 = x1 + B.home, x3 = x2 + B.shaft, x4 = P.wide, base = P.h - P.ground, top = P.roof, low = y(1), lx = P.list, size;
    function R(c, x, yy, w, h, o, r) { S.rect(c, x, yy, w, h, r || 0, o); }
    // the roof: the house of the lift, the tank on its legs, the pump
    R('wall2', 0, 1.9, B.tower, top - 1.9, { w: 0.7 }); [1.1, 3.1, 5.1].forEach(function (x) { R('white', x, 3.2, 0.9, 1.5, { w: 0.4 }); });
    R('white', x2 - 4.6, 1, 9.6, 3.6, { w: 0.8 }, 0.3); [1, 2, 3].forEach(function (k) { S.line('faint', x2 - 4.6 + k * 2.4, 1, x2 - 4.6 + k * 2.4, 4.6, { w: 0.4 }); }); [x2 - 3.9, x2 + 3.5].forEach(function (x) { R('black', x, 4.6, 0.8, top - 5.1); });
    face(S, 'pump', x3 + 4.1, 3.7, 3.1);
    // the homes, and the void deck under them
    range(n - 1).forEach(function (i) {
      var f = i + 2, on = has(P.heard, f), t = y(f);
      [[x1, 0], [x3, 1]].forEach(function (q) {
        R(on ? 'home on' : 'home', q[0], t, B.home, fh);
        if (on || ((f === P.you || f === P.auntie) && q[1] === 1) || (f === P.marble && q[1] === (P.over ? 0 : 1))) return;
        [0, 1].forEach(function (k) {                 // the windows at the back: curtains, a cross in the frame, or a lamp that is on
          var wx = q[0] + 1.15 + k * 3.35;
          R(has(P.lit, f) && q[1] === 1 ? 'window on' : 'window', wx, t + 0.75, 2.45, fh - 1.55, { w: 0.45 });
          if ((f * 7 + q[1] * 5 + k * 3) % 4 < 2) S.line('faint', wx + 1.22, t + 0.75, wx + 1.22, t + fh - 0.8, { w: 0.45 }); else R('blind', wx, t + 0.75, 2.45, (fh - 1.55) * 0.45, { w: 0.45 });
        });
      });
    });
    R('deck', x1, low, x4 - x1, base - low); [x1 + 0.1, x1 + 5.2, x2 + 0.1, x3 - 1, x3 + 4.4, x4 - 1].forEach(function (x) { R('black', x, low, 0.9, base - low); });
    [0, 1, 2].forEach(function (k) { [0, 1].forEach(function (j) { R('white', x1 + 1.7 + k, low + 1 + j, 0.85, 0.85, { w: 0.3 }); }); }); R('black', x3 + 1, base - 1.4, 2.6, 0.45); R('black', x3 + 1.9, base - 1.1, 0.8, 1.1);
    // the lift, and the numbers of the floors, as they are painted beside its doors
    R('wall', 0, top, B.tower, base - top, { w: 0.7 }); S.line('ink', 2.7, top, 2.7, base, { w: 0.6 }); S.line('ink', 1.35, top, 1.35, y(P.lift) + 0.5, { w: 0.5 }); R('black', 0.45, y(P.lift) + 0.5, 1.8, fh - 0.8, null, 0.2);
    range(n).forEach(function (i) {
      var f = i + 1, t = y(f), hh = f === 1 ? base - t : fh, on = has(P.heard, f);
      if (on) R('black plate', 2.7, t, B.tower - 2.7, hh);
      S.text(on ? 'floorno on' : 'floorno', (2.7 + B.tower) / 2, t + hh / 2, on ? 8 : 7, f);
    });
    range(n).forEach(function (i) { var f = i + 1; S.line('ink', f === n ? 0 : x1, y(f), x4, y(f), { w: f === n ? 1.5 : 1 }); });
    S.line('ink', x1, top - 0.9, x1, base, { w: 1.2 }); S.line('ink', x4, top - 1.3, x4, low, { w: 1.2 }); [x2, x3].forEach(function (x) { S.line('ink', x, top, x, low, { w: 0.8 }); });
    P.heard.forEach(function (f) { if (has(P.heard, f + 1)) [[x1, x2], [x3, x4]].forEach(function (q) { S.line('sound', q[0] + 0.2, y(f), q[1] - 0.2, y(f), { w: 1 }); }); });   // the slab between two floors that are lit stays dark at night
    // who heard it: the word beside the pipe, and the sound that comes out of it
    P.heard.forEach(function (f) {
      var t = y(f) + fh / 2;
      [[x2, -1], [x3, 1]].forEach(function (q) { [0.75, 1.45].forEach(function (k) { var x = q[0] + q[1] * k, a = 0.45 + k * 0.3; S.path('sound', ['M', x, t - a, 'Q', x + q[1] * 0.55, t, x, t + a], { w: 0.8 }); }); });
      if (P.say !== null && !(P.over && f === P.marble)) S.text('tok', x1 + 3.2, t, 7.4, P.say);
      if (P.say !== null && !has([P.you, P.auntie, P.marble], f)) S.text('tok', x4 - 3.2, t, 7.4, P.say);
    });
    P.quiet.forEach(function (f) { var t = y(f); R('home', x1 + 0.4, t + 0.3, B.home - 0.8, fh - 0.5); S.text('quiet', x1 + 3.2, t + fh / 2, 7.4, 'quiet'); });
    if (P.pipe) { R('white tube', (x2 + x3) / 2 - 0.55, 4.6, 1.1, base - 4.6, { w: 0.7 }); range(n).forEach(function (i) { R('black', (x2 + x3) / 2 - 0.95, y(i + 1) + 0.35, 1.9, 0.55); }); }
    // a student in bed on one floor, the Auntie on her feet on the next, the box on the ceiling
    if (P.you !== null) (function (b, c) {
      R(c, x3 + 2.3, b - 0.75, 5, 0.55); R(c, x3 + 2.3, b - 0.3, 0.35, 0.35); R(c, x3 + 6.95, b - 1.35, 0.35, 1.4);
      S.path(c === 'night' ? 'deep late' : 'deep', ['M', x3 + 2.5, b - 0.75, 'Q', x3 + 2.7, b - 1.5, x3 + 5.2, b - 1.25, 'L', x3 + 5.3, b - 0.75, 'Z']); S.circle(c, x3 + 6, b - 1.22, 0.5);
    })(y(P.you) + fh - 0.25, has(P.heard, P.you) ? 'night' : 'black');
    if (P.auntie !== null) (function (b, x, c) { S.path(c === 'night' ? 'deep late' : 'deep', ['M', x - 0.75, b, 'L', x - 0.35, b - 1.35, 'L', x + 0.35, b - 1.35, 'L', x + 0.75, b, 'Z']); S.circle(c, x, b - 1.72, 0.48); S.circle(c, x, b - 2.28, 0.22); })(y(P.auntie) + fh - 0.2, x3 + 4.9, has(P.heard, P.auntie) ? 'night' : 'black');
    if (P.box !== null) (function (late) { R('deep' + late, x3 + 4, y(P.box) + 0.25, 1.9, 0.7); S.circle('eye' + late, x3 + 4.98, y(P.box) + 0.6, 0.18); })(has(P.heard, P.box) ? ' late' : '');
    if (P.marble !== null) (function (b, c) {         // from the far wall towards the pipe
      function to(v) { return P.over ? x1 + 0.7 + v : x4 - 0.7 - v; }
      S.circle(c, to(5.2), b - 0.55, 0.5); S.path(c === 'night' ? 'sound' : 'ink', ['M', to(0), b - 1.9, 'Q', to(1), b - 2.2, to(1.5), b, 'Q', to(2.4), b - 3.4, to(3.3), b, 'Q', to(3.9), b - 2, to(4.5), b - 0.2], { w: 0.7, dash: [1.1, 1] });
    })(y(P.marble) + fh - 0.45, has(P.heard, P.marble) ? 'night' : 'black');
    // poles with the washing, as at every block
    [[n - 1, [0, 1]], [n - 4, [1, 0]], [n - 6, [0, 0]]].forEach(function (q) {
      var t;
      if (q[0] < 5) return;
      t = y(q[0]) + 0.95; S.line('ink', x4, t, x4 + B.poles, t - 0.35, { w: 0.6 });
      q[1].forEach(function (w, k) {
        var x = x4 + 0.55 + k * 1.3;
        if (w === 0) S.path(k ? 'dull' : 'deep', ['M', x, t, 'L', x + 1.1, t - 0.1, 'L', x + 1.1, t + 0.45, 'L', x + 0.85, t + 0.45, 'L', x + 0.85, t + 1.3, 'L', x + 0.25, t + 1.3, 'L', x + 0.25, t + 0.45, 'L', x, t + 0.45, 'Z']);
        else S.path(k ? 'main' : 'black', ['M', x + 0.1, t, 'L', x + 1, t - 0.1, 'L', x + 1, t + 1.5, 'L', x + 0.65, t + 1.5, 'L', x + 0.55, t + 0.5, 'L', x + 0.45, t + 1.5, 'L', x + 0.1, t + 1.5, 'Z']);
      });
    });
    S.line('ink', -0.6, base, x4 + B.poles, base, { w: 1.3 });
    if (P.n) {                                        // the list
      S.text('said deep', lx, 1.5, 7.4, P.head, 'start'); S.line('under', lx, 3.5, P.full, 3.5, { w: 0.8 }); size = P.face;
      P.suspects.forEach(function (w, i) {
        var t = 4.5 + i * P.row, gone = has(P.out, w), fresh = has(P['new'], w), room = P.full - lx - size - 1.2 - (fresh ? 6 : 0) - (has(P.ask, 'out') ? 3.6 : 0), lines = broken(WHO[w], room, 700, 7.6), x = lx + size + 1.2, m = t + size / 2;
        face(S, w, lx, t, size);
        lines.forEach(function (say, k) { var at = m + (k - (lines.length - 1) / 2) * (CAP * 7.6 + 0.85); S.text(gone ? 'name gone' : 'name', x, at, 7.6, say, 'start'); if (gone) S.line('strike', x - 0.4, at, x + 0.4 + small(say, 700, 7.6), at, { w: 0.8 }); });
        if (gone) [['halo', 2.2], ['under', 1.2]].forEach(function (k) { S.line(k[0], lx - 0.1, t + size, lx + size + 0.1, t, { w: k[1] }); });
        if (fresh) { S.rect('tag', P.full - 5.4, m - 1.45, 5.4, 2.9, 0.5); S.text('on', P.full - 2.7, m, 7, 'new'); }
        if (has(P.ask, 'out')) S.rect('askbox', P.full - 3.2, m - 1.5, 3, 3, 0.3, { w: 0.7 });
      });
    }
    if (P.box !== null) { R('deep', lx + 0.2, P.h - 2.5, 3.4, 1.3); S.circle('eye', lx + 1.9, P.h - 1.85, 0.3); S.text('said deep', lx + P.face + 1.2, P.h - 1.85, 7.6, P.name, 'start'); }
    return S;
  }

  var SHEET = { dots: dotsSheet, questions: treeSheet, curves: curvesSheet, cut: cutSheet };
  M.sheet = function (it) { return SHEET[it.p](it); };
  M.size = function (it) { var S = M.sheet(it); return [S.w, S.h]; };
  // the numbers of a drawing, for tools/check-site.js, which holds them against tools/learning-sizes.json, the numbers of typeset/learning.typ
  M.plan = function (it) {
    var P, S;
    function r2(v) { return Math.round(v * 100) / 100; }
    if (it.p === 'matrix') { P = fourPlan(it); return { sums: P.sums }; }
    S = M.sheet(it);
    if (it.p === 'dots') {
      P = dotsPlan(it);
      return (function (at, both) {
        return { size: [P.w, P.h].map(r2), field: [P.X.len, P.Y.len].map(r2), every: P.every, dots: P.dots.map(function (p) { return at([p.x, p.y]); }), lines: P.lines.map(function (l) { return both(l.p, l.q); }), errors: P.errors.map(function (e) { return both([e.x, e.y0], [e.x, e.y1]); }), cuts: P.cuts.map(function (k) { return both(k.p, k.q); }), areas: P.areas.map(function (a) { return both(a.r.slice(0, 2), a.r.slice(2)); }), rings: P.rings.map(function (g) { return at(g.m).concat(r2(g.r)); }), centres: P.centres.map(function (k) { return at(k.m); }), says: P.says.map(function (s) { return both(s.r.slice(0, 2), s.r.slice(2)); }), key: P.key.map(function (k) { return k[0]; }) };
      })(function (p) { return [r2(p[0] - P.left), r2(p[1] - P.top)]; }, function (p, q) { return [p, q].reduce(function (all, v) { return all.concat([r2(v[0] - P.left), r2(v[1] - P.top)]); }, []); });
    }
    if (it.p === 'questions') { P = treePlan(it); return { size: [P.w, P.h].map(r2), boxes: P.boxes.map(function (n) { return [n.x - 0.5, n.y - P.edge, n.bw, n.bh].map(r2); }) }; }
    if (it.p === 'curves') { P = curvesPlan(it); return { size: [P.w, P.h].map(r2), points: P.lines.map(function (l) { return l.points.map(function (p) { return [r2(p[0] - P.left), r2(p[1] - P.top)]; }); }), spots: P.spots.map(function (k) { return r2(k.y - P.top); }), says: P.says.concat(P.named).map(function (k) { return [r2(k.r[0] - P.left), r2(k.r[1] - P.top), r2(k.r[2] - P.left), r2(k.r[3] - P.top)]; }) }; }
    P = cutPlan(it); return { size: [P.full, P.h].map(r2), floors: range(P.floors).map(function (i) { return r2(P.y(i + 1)); }), row: r2(P.row), over: P.over };
  };

  // ---------- 7. the same thing in words. They tell what the eye sees: where a dot lies, where a line begins and ends. What it means, and what follows from it, a question may ask ----------
  function spotSay(d, at) { return (d.x.name || 'x') + ' ' + num(at[0]) + ', ' + (d.y.name || 'y') + ' ' + num(at[1]); }
  function axisSay(way, A) { return 'The axis ' + way + (A.name ? ' is \u201c' + A.name + '\u201d, from ' : ' runs from ') + num(A.from) + ' to ' + num(A.to) + (A.name === null ? ', and its name is for you to fill in.' : '.'); }
  function called(d, k) { return k === 'dot' ? '' : ' (' + or((d.words || {})[k], KINDS[k]) + ')'; }
  function dotsNamed(all) {                           // in the order of their numbers, because which one is nearest may be the question
    var nos = all.filter(function (p) { return p.no !== null; }).map(function (p) { return p.no; }).sort(function (a, b) { return amount(a) && amount(b) ? a - b : String(a) < String(b) ? -1 : 1; }), rest = all.length - nos.length;
    return nos.length ? (nos.length > 1 ? 'dots ' : 'dot ') + andList(nos.concat(rest ? [some(rest, 'dot') + ' without a number'] : [])) : some(rest, 'dot');
  }
  var LEFT = { line: 'A line is for you to draw.', errors: 'The errors are for you to draw.', cuts: 'A cut is for you to draw.', rings: 'A ring is for you to draw.', centres: 'The centres are for you to draw.', dots: 'There is room for dots that you draw.', marks: 'There is something for you to mark.' };
  var BLANK = 'a place to fill in';
  var WORDS = {
    dots: function (d) {
      var P = dotsPlan(d), out = [];
      out.push(axisSay('to the right', P.X) + ' ' + axisSay('upwards', P.Y));
      P.areas.forEach(function (a) { out.push('A tinted area' + (a.name !== null ? ' with the name ' + a.name : '') + ': ' + (P.X.name || 'x') + ' from ' + num(a.xs[0]) + ' to ' + num(a.xs[1]) + ', ' + (P.Y.name || 'y') + ' from ' + num(a.ys[0]) + ' to ' + num(a.ys[1]) + '.'); });
      P.dots.forEach(function (p) { out.push((p.no !== null ? 'Dot ' + num(p.no) + ', ' + SORTS[p.kind] : capital(SORTS[p.kind])) + called(d, p.kind) + (p.mark ? ', in a frame' : '') + ': ' + spotSay(d, p.at) + (p.write ? ', with ' + BLANK : '') + '.'); });
      P.cuts.forEach(function (k) { out.push((k.up ? 'An upright line at ' + (P.X.name || 'x') : 'A level line at ' + (P.Y.name || 'y')) + ' ' + num(k.v) + (k.name !== null ? ', with the name ' + k.name : '') + (k.whole ? ', right across the field.' : ', from ' + ((k.up ? P.Y.name : P.X.name) || (k.up ? 'y' : 'x')) + ' ' + num(k.a) + ' to ' + num(k.b) + '.')); });
      P.lines.forEach(function (l) { out.push((l.dash ? 'A dashed line' : 'A straight line') + (l.name !== null ? ' with the name ' + l.name : '') + ', from ' + spotSay(d, l.ends[0]) + ' to ' + spotSay(d, l.ends[1]) + '.' + (l.above !== null ? ' Above it stands the word \u201c' + l.above + '\u201d.' : '') + (l.below !== null ? ' Below it stands the word \u201c' + l.below + '\u201d.' : '')); });
      if (d.errors) out.push('A thick upright piece leads from ' + (P.errors.length === P.known.length ? 'every dot' : some(P.errors.length, 'dot')) + ' to the line.' + P.errors.filter(function (e) { return e.say !== null; }).map(function (e, i) { return (i ? ', ' : ' ') + 'The one at ' + (P.X.name || 'x') + ' ' + num(e.of.at[0]) + ' has the name ' + e.say; }).join('').replace(/, The/g, ', the') + (P.errors.some(function (e) { return e.say !== null; }) ? '.' : ''));
      P.rings.forEach(function (r) { out.push('A dashed ring' + (r.name !== null ? ' with the name ' + r.name : '') + ', its middle at ' + spotSay(d, r.at) + '. Inside ' + (r.k === 1 ? 'lies ' : 'lie ') + dotsNamed(r.holds) + '.'); });
      P.centres.forEach(function (c) { out.push('A centre' + (c.name ? ' with the name ' + c.name : '') + ': ' + spotSay(d, c.at) + '.' + (c.way.length ? ' Dashes lead to it from its earlier places: ' + c.way.map(function (at) { return spotSay(d, at); }).join(', then ') + '.' : '')); });
      P.steps.forEach(function (s) { out.push('A dashed way from ' + spotSay(d, s.from) + ' to ' + spotSay(d, s.to) + ', first level' + (s.x !== null ? ' (' + s.x + ')' : '') + ', then upright' + (s.y !== null ? ' (' + s.y + ')' : '') + '.'); });
      P.asks.forEach(function (a) { if (LEFT[a]) out.push(LEFT[a]); });
      return out;
    },
    questions: function (d) {
      var P = treePlan(d), asks = P.boxes.filter(function (n) { return n.t === 'ask'; }), out = [];
      function marked(n) { return n.mark !== null ? ', marked ' + n.mark : ''; }
      function counts(n) { return !n.counted ? '' : ' (' + P.kinds.map(function (k, i) { var v = n.counts === null ? null : n.counts[i]; return v === null ? k + ' to fill in' : num(v) + ' ' + k; }).join(', ') + ')'; }
      function leads(n) { return n.t === 'ask' ? 'question ' + (asks.indexOf(n) + 1) : (n.word === null ? BLANK : 'the end \u201c' + n.word + '\u201d') + counts(n) + marked(n); }
      asks.forEach(function (n, i) { out.push('Question ' + (i + 1) + marked(n) + ': ' + (n.word === null ? BLANK + '.' : n.word + (/[?.!]$/.test(n.word) ? '' : '.')) + (n.counted ? ' Under it stands' + counts(n).replace(/[()]/g, '') + '.' : '') + ' No leads to ' + leads(n.kids[0].n) + '. Yes leads to ' + leads(n.kids[1].n) + '.'); });
      if (P.way !== null) out.push('One way is drawn in bold: ' + P.way.join(', then ') + '.');
      return out;
    },
    curves: function (d) {
      var P = curvesPlan(d), out = ['The axis to the right ' + (P.name ? 'is \u201c' + P.name + '\u201d: ' : 'has the steps ') + andList(P.xs.map(num)) + '. ' + axisSay('upwards', P.Y)];
      P.lines.forEach(function (l) { out.push((!l.dash ? 'A full curve' : l.i === 2 ? 'A dotted curve' : 'A dashed curve') + (l.name !== null ? ', \u201c' + l.name + '\u201d' : '') + ': ' + andList(l.points.map(function (p) { return (P.values ? num(one(p[3])) : 'about ' + num(Math.abs(P.Y.to - P.Y.from) > 20 ? Math.round(p[3]) : one(p[3]))) + ' at ' + num(P.xs[p[2]]); })) + '.'); });
      P.marks.forEach(function (m) { out.push('A dotted upright line at ' + num(P.xs[m.i]) + (m.name !== null ? ', with the word \u201c' + m.name + '\u201d' : '') + '.'); });
      if (has(d.ask, 'best')) out.push('There is something for you to mark.'); if (has(d.ask, 'lines')) out.push('The curves are for you to draw.');
      return out;
    },
    cut: function (d) {
      var P = cutPlan(d), left, out = ['A block with ' + P.floors + ' floors. Homes begin on floor 2.' + (P.pipe ? ' One pipe runs from the roof down through all of them.' : '')];
      function floors(a) { a = a.slice().sort(function (x, y) { return x - y; }); return (a.length > 1 ? 'floors ' : 'floor ') + andList(a); }
      function named(a) { return andList(a.map(function (w) { return WHO[w]; })); }
      if (P.heard.length) out.push('The knock is heard on ' + floors(P.heard) + '.'); if (P.quiet.length) out.push('The word \u201cquiet\u201d stands on ' + floors(P.quiet) + '.');
      if (P.you !== null) out.push('A student lies in bed on floor ' + P.you + '.'); if (P.auntie !== null) out.push('The Auntie stands on floor ' + P.auntie + '.'); if (P.marble !== null) out.push('A marble bounces on floor ' + P.marble + '.');
      if (P.lit.length) out.push('A lamp is on in a home on ' + floors(P.lit) + '.'); if (P.box !== null) out.push(capital(P.name) + (P.name === 'the box' ? '' : ', the box,') + ' hangs under the ceiling of floor ' + P.box + '.');
      left = P.suspects.filter(function (w) { return !has(P.out, w); });
      if (left.length) out.push(/[?!.]$/.test(P.head) ? P.head + ' ' + capital(named(left)) + '.' : P.head + ': ' + named(left) + '.'); else if (P.n) out.push('Nobody is left on the list.'); if (P.out.length) out.push('Struck off the list: ' + named(P.out) + '.'); if (P['new'].length) out.push('New on the list: ' + named(P['new']) + '.');
      P.ask.forEach(function (a) { out.push({ heard: 'The floors that heard the knock are for you to mark.', out: 'The names to strike off the list are for you to mark.', box: 'The box is for you to hang up.' }[a]); });
      return out;
    }
  };
  M.inWords = function (it) { return WORDS[it.p] ? WORDS[it.p](it) : []; };
  M.label = function (it) {
    if (it.p === 'dots') return 'A field' + (list(it.dots).length ? ' with ' + some(list(it.dots).length, 'dot') : '') + (it.x.name && it.y.name ? ', ' + it.x.name + ' by ' + it.y.name : '');
    if (it.p === 'questions') return 'A tree with ' + some(treePlan(it).boxes.filter(function (n) { return n.t === 'ask'; }).length, 'question');
    if (it.p === 'curves') return list(it.lines).length ? capital(some(it.lines.length, 'curve')) : 'A field for curves';
    return it.p === 'matrix' ? 'A table of four numbers' : 'A cut through the block';
  };

  // ---------- 8. what may stand in an item. A wrong item throws one plain sentence, and nothing is drawn ----------
  var TAKES = {
    dots: ['p', 'cap', 'x', 'y', 'unit', 'dots', 'line', 'lines', 'errors', 'cuts', 'areas', 'rings', 'centres', 'steps', 'key', 'ask', 'words'], axis: ['name', 'from', 'to', 'step', 'mm'], dot: ['no', 'at', 'is', 'side', 'write', 'mark'], line: ['m', 'c', 'name', 'dash', 'above', 'below'], 'a cut': ['x', 'y', 'from', 'to', 'name', 'dash'], area: ['x', 'y', 'is', 'name'], ring: ['at', 'k', 'name'], centre: ['at', 'name', 'path'], step: ['from', 'to', 'x', 'y'],
    questions: ['p', 'cap', 'ask', 'yes', 'no', 'leaf', 'counts', 'mark', 'qw', 'kinds', 'way', 'lw'], node: ['ask', 'yes', 'no', 'leaf', 'counts', 'mark', 'write'],
    matrix: ['p', 'cap', 'yes', 'no', 'tp', 'fp', 'fn', 'tn', 'sums', 'left', 'top', 'letters', 'names', 'plain', 'cw', 'ask'], sums: ['rows', 'cols', 'all'],
    curves: ['p', 'cap', 'x', 'y', 'lines', 'w', 'h', 'values', 'marks', 'ask'], 'x of curves': ['name', 'at', 'scale'], 'y of curves': ['name', 'from', 'to', 'step'], curve: ['name', 'at', 'of', 'dash'], mark: ['x', 'name', 'line'],
    cut: ['p', 'cap', 'floors', 'heard', 'quiet', 'box', 'you', 'auntie', 'lit', 'pipe', 'marble', 'lift', 'suspects', 'out', 'new', 'head', 'name', 'say', 'h', 'w', 'ask']
  };
  M.takes = TAKES;                                    // for tools/learning-printed.js, which tells a drawing of the pages from other data
  function only(o, what, where) { need(o && typeof o === 'object' && !Array.isArray(o), where + ' is not there'); keys(o).forEach(function (k) { need(has(TAKES[what], k), where + ': there is no key "' + k + '". There are ' + TAKES[what].join(', ')); }); }
  function pair(v, where) { need(Array.isArray(v) && v.length === 2 && v.every(amount), where + ' takes two numbers, the one of the lower axis first'); }
  function lists(o, names, where) { names.forEach(function (k) { need(o[k] == null || Array.isArray(o[k]), where + ': ' + k + ' is a list'); }); }
  function either(asks, all) { asks.forEach(function (a) { need(has(all, a), 'ask: there is no place "' + a + '". There are ' + all.join(', ')); }); }
  var CHECK = {
    dots: function (d) {
      var ask = list(d.ask), nos = [];
      only(d, 'dots', 'this field'); lists(d, ['dots', 'lines', 'cuts', 'areas', 'rings', 'centres', 'steps'], 'this field'); either(ask, ['line', 'errors', 'cuts', 'rings', 'centres', 'dots', 'kinds']);
      ['x', 'y'].forEach(function (k) { var a = d[k], who = 'the axis ' + k; need(a && typeof a === 'object' && amount(a.to), who + ' needs a dictionary with at least to, as { name: "knocks", to: 13 }'); only(a, 'axis', who); need(a.to > or(a.from, 0), who + ' runs from ' + num(or(a.from, 0)) + ' to ' + num(a.to) + ': it ends at a larger number than it starts'); need(or(a.step, 1) > 0 && or(a.mm, 1) > 0, who + ': step and mm are larger than 0'); need(!('name' in a) || a.name === null || typeof a.name === 'string', who + ': its name is a word, or null for a line to write on'); });
      need(d.unit == null || (amount(d.unit) && d.unit > 0), 'unit is a number of millimetres');
      ask.forEach(function (a) { ({ line: ['line', 'lines'], errors: ['errors'], cuts: ['cuts', 'areas'], rings: ['rings'], centres: ['centres'] }[a] || []).forEach(function (k) { need(!(k in d), 'the learner draws the ' + a + ', and ' + k + ' stands in the data'); }); });
      list(d.dots).map(dotOf).forEach(function (p, i) { var who = p && p.no != null ? 'dot ' + p.no : 'dot ' + (i + 1) + ' of the list'; only(p, 'dot', who); pair(p.at, who + ': at'); need(SORTS[sort(p)], who + ' is "' + p.is + '". A dot is one of ' + keys(SORTS).join(', ')); if (p.side != null) pair(p.side, who + ': side'); need(p.no == null || !has(nos, p.no), 'two dots have the number ' + p.no); nos.push(p.no); });
      (d.line != null ? [d.line] : []).concat(list(d.lines)).map(line).forEach(function (l) { only(l, 'line', 'a line'); need(amount(l.m) && amount(l.c), 'a line takes two numbers, m and c of y = m x + c'); });
      list(d.cuts).forEach(function (c) { only(c, 'a cut', 'a cut'); }); list(d.areas).forEach(function (a) { only(a, 'area', 'an area'); if (a.x) pair(a.x, 'an area: x'); if (a.y) pair(a.y, 'an area: y'); need(a.is == null || KINDS[a.is], 'an area is "' + a.is + '", and nobody knows that kind'); });
      list(d.rings).forEach(function (r) { only(r, 'ring', 'a ring'); pair(r.at, 'a ring: at'); need(whole(r.k), 'a ring: k is a whole number'); }); list(d.centres).forEach(function (c) { only(c, 'centre', 'a centre'); pair(c.at, 'a centre: at'); list(c.path).forEach(function (p) { pair(p, 'a centre: path'); }); });
      list(d.steps).forEach(function (s) { only(s, 'step', 'a step'); pair(s.from, 'a step: from'); pair(s.to, 'a step: to'); });
      keys(d.words).forEach(function (k) { need(KINDS[k], 'words: nobody knows the kind "' + k + '"'); });
    },
    questions: function (d) {
      only(d, 'questions', 'this tree');
      (function walk(n, path) {
        var call = path.length ? 'the box after ' + path.join(', ') : 'the first question';
        if (path.length) only(n, 'node', call); need(n.ask == null || word(n.ask), call + ': a question is a line of words, or null for a place to write'); need(n.leaf == null || word(n.leaf), call + ': an end is a word, or null for a place to write'); need(n.mark == null || word(n.mark), call + ': mark is a letter');
        if (Array.isArray(n.counts)) n.counts.forEach(function (v) { need(v === null || whole(v), call + ': counts takes whole numbers, or null for a place to write'); }); if (!('leaf' in n)) ['no', 'yes'].forEach(function (k) { if (n[k]) walk(n[k], path.concat(k)); });
      })(d, []);
      need(or(d.qw, 36) >= 20, 'qw, the width of a question, is at least 20'); need(d.way == null || (Array.isArray(d.way) && d.way.every(function (w) { return w === 'yes' || w === 'no'; })), 'way is a list of the words yes and no');
    },
    matrix: function (d) {
      var P, ask = list(d.ask);
      only(d, 'matrix', 'this matrix'); ask.forEach(function (a) { need(has(FOUR, a), 'ask: there is no cell "' + a + '". There are ' + FOUR.join(', ')); need(d[a] == null, 'the cell ' + a + ' is left for the learner, and its number stands in the data'); });
      FOUR.forEach(function (k) { need(d[k] == null || whole(d[k]), 'the cell ' + k + ' is a whole number from 0, or null for a place to write'); }); need(d.letters == null || (Array.isArray(d.letters) && d.letters.length === 4), 'letters has one letter for each of tp, fn, fp, tn, in this order');
      need(or(d.yes, 'person') !== or(d.no, 'pipe'), 'yes and no are two different words'); if (d.sums && d.sums !== true) { only(d.sums, 'sums', 'sums'); ['rows', 'cols'].forEach(function (k) { need(d.sums[k] == null || (Array.isArray(d.sums[k]) && d.sums[k].length === 2), 'sums: ' + k + ' takes two numbers'); }); }
      P = fourPlan(d);
      if (P.sums) [['row 1', P.sums.rows[0], P.want.rows[0]], ['row 2', P.sums.rows[1], P.want.rows[1]], ['column 1', P.sums.cols[0], P.want.cols[0]], ['column 2', P.sums.cols[1], P.want.cols[1]], ['the whole', P.sums.all, P.want.all]].forEach(function (s) { need(s[1] == null || s[2] === null || s[1] === s[2], 'the sum of ' + s[0] + ' is ' + s[2] + ' and not ' + s[1]); });
    },
    curves: function (d) {
      var ask = list(d.ask);
      only(d, 'curves', 'these curves'); only(d.x, 'x of curves', 'x'); if (d.y != null) only(d.y, 'y of curves', 'y'); lists(d, ['lines', 'marks'], 'these curves'); either(ask, ['best', 'lines']);
      need(Array.isArray(d.x.at) && d.x.at.length > 1, 'x needs at, a list of two steps or more'); need(list(d.lines).length <= 3, 'three curves at most. Draw two pictures'); need(!has(ask, 'best') || !('marks' in d), 'the learner marks the best, and marks stands in the data'); need(!has(ask, 'lines') || !list(d.lines).length, 'the learner draws the curves, and lines stands in the data');
      list(d.lines).forEach(function (l, i) { only(l, 'curve', 'line ' + (i + 1)); need(Array.isArray(l.at) && l.at.every(function (v) { return v === null || amount(v); }), 'line ' + (i + 1) + ': at is a list of numbers'); need(l.of == null || l.of > 0, 'line ' + (i + 1) + ': of is larger than 0'); }); list(d.marks).forEach(function (m) { only(m, 'mark', 'a mark'); });
    },
    cut: function (d) {
      var n = or(d.floors, 12), ask = list(d.ask);
      function lives(k, v) { need(whole(v) && v >= 2 && v <= n, k + ': nobody lives on floor ' + v + '. Homes are on floors 2 to ' + n); }
      only(d, 'cut', 'this block'); lists(d, ['heard', 'quiet', 'lit', 'suspects', 'out', 'new'], 'this block'); need(whole(n) && n >= 4 && n <= 16, 'a block of ' + n + ' floors. There are 4 to 16'); either(ask, ['heard', 'out', 'box']);
      need(!has(ask, 'heard') || !(list(d.heard).length + list(d.quiet).length), 'the learner marks the floors that heard it, and heard or quiet stands in the data'); need(!has(ask, 'out') || !(list(d.out).length + list(d['new']).length), 'the learner strikes names from the list, and out or new stands in the data'); need(!has(ask, 'box') || !('box' in d), 'the learner hangs up the box, and box stands in the data');
      ['heard', 'quiet', 'lit'].forEach(function (k) { list(d[k]).forEach(function (v) { lives(k, v); }); }); ['box', 'you', 'auntie', 'marble'].forEach(function (k) { if (d[k] != null) lives(k, d[k]); });
      list(d.heard).forEach(function (v) { need(!has(d.quiet, v), 'floor ' + v + ' heard it and did not hear it'); });
      list(d.suspects).forEach(function (w, i, all) { need(WHO[w], 'nobody knows "' + w + '". There are ' + keys(WHO).join(', ')); need(all.indexOf(w) === i, 'somebody stands on the list twice'); }); ['out', 'new'].forEach(function (k) { list(d[k]).forEach(function (w) { need(has(d.suspects, w), k + ': "' + w + '" is not on the list'); }); });
    }
  };
  M.check = function (b) {
    need(b && b.t === 'ml' && Array.isArray(b.items) && b.items.length, 'a block of drawings without items');
    b.items.forEach(function (it) { need(it && CHECK[it.p], 'there is no picture "' + (it && it.p) + '"'); need(it.cap == null || word(it.cap), 'cap is a line of words'); CHECK[it.p](it); if (SHEET[it.p]) M.sheet(it); });   // what touches or finds no place is said by the drawing itself
    return true;
  };

  // ---------- 9. drawing, in a browser only ----------
  var SCALE = 5.2, FLOOR = 3.65, LEAST = 9, EDGE = 0.4, NS = 'http://www.w3.org/2000/svg';
  function into(e, kids) { [].concat(kids == null ? [] : kids).forEach(function (k) { if (k != null && k !== '') e.appendChild(typeof k === 'object' ? k : root.document.createTextNode(String(k))); }); return e; }
  function h(tag, cls, kids) { var e = root.document.createElement(tag); if (cls) e.className = cls.trim(); return into(e, kids); }
  function hidden(say) { return h('span', 'vh', say); }
  function s(tag, attrs, kids) { var e = root.document.createElementNS(NS, tag); keys(attrs).forEach(function (k) { e.setAttribute(k, typeof attrs[k] === 'number' ? f(attrs[k]) : attrs[k]); }); return into(e, kids); }
  function marksInto(svg, marks) {
    marks.forEach(function (m) {
      var a = { 'class': m.c.split(' ').map(function (c) { return 'm-' + c; }).join(' ') }, e, mm = m.pt * PT;
      keys(m.a).forEach(function (k) { a[k] = m.a[k]; });
      if (m.t === 'text') { a.y = m.a.y + 0.345 * mm; a['font-size'] = mm; a['text-anchor'] = m.end; }
      e = s(m.t, a, m.words);
      svg.appendChild(m.room ? s('svg', { 'class': 'm-room', x: m.room[0], y: m.room[1], width: m.room[2], height: m.room[3], viewBox: m.room.map(f).join(' ') }, e) : e);
    });
    return svg;
  }
  // the room that a drawing needs: the size of print, and more where a mark of it sticks out, as the ring with a letter at the corner of a box
  M.room = function (S) {
    var b = [0, 0, S.w, S.h];
    S.marks.forEach(function (m) {
      var a = m.a, t = (a['stroke-width'] || 0) / 2, w = m.pt ? small(m.words, 700, m.pt) : 0, r = m.room ? null : m.t === 'line' ? [Math.min(a.x1, a.x2) - t, Math.min(a.y1, a.y2) - t, Math.max(a.x1, a.x2) + t, Math.max(a.y1, a.y2) + t] : m.t === 'rect' ? [a.x - t, a.y - t, a.x + a.width + t, a.y + a.height + t] : m.t === 'circle' ? [a.cx - a.r - t, a.cy - a.r - t, a.cx + a.r + t, a.cy + a.r + t] : m.t === 'text' ? [a.x - (m.end === 'middle' ? w / 2 : m.end === 'end' ? w : 0), a.y, a.x + (m.end === 'middle' ? w / 2 : m.end === 'end' ? 0 : w), a.y] : null;
      if (r) b = [Math.min(b[0], r[0]), Math.min(b[1], r[1]), Math.max(b[2], r[2]), Math.max(b[3], r[3])];
    });
    return [b[0] - EDGE, b[1] - EDGE, b[2] - b[0] + 2 * EDGE, b[3] - b[1] + 2 * EDGE];
  };
  function svgOf(it) {
    var S = M.sheet(it), box = M.room(S), w = box[2], high = box[3], small1 = Math.min.apply(null, S.marks.map(function (m) { return m.pt ? m.pt * PT : 99; }));
    var svg = marksInto(s('svg', { 'class': 'gk', viewBox: box.map(f).join(' '), width: w * SCALE, height: high * SCALE, role: 'img', 'aria-label': M.label(it) + '. The same is given in words under the picture.' }), S.marks);
    svg.style.minWidth = f(w * Math.max(FLOOR, LEAST / small1)) + 'px';
    return svg;
  }
  // the matrix is a real table of the page. What was found stands at the left and what was said on top, always, and the words say so
  function matrixOf(d) {
    var P = fourPlan(d), two = [P.yes, P.no], sums = P.sums;
    function th(say, scope, cls, over) { var e = h('th', cls, say); e.setAttribute('scope', scope); if (over) e.setAttribute('colspan', over); return e; }
    function gap() { return h('span', 'm-gap', hidden('to fill in')); }
    function named(k) { var S = sheet(3, 3); if (!(k in KINDS)) return k; sign(S, k, 1.5, 1.5, 1); return [marksInto(s('svg', { 'class': 'm-kind', viewBox: '-0.2 -0.2 3.4 3.4', 'aria-hidden': 'true' }), S.marks), k]; }
    function cell(i) { var k = FOUR[i], v = P.cells[i], e = h('td', 'm-cell' + ((i === 0 || i === 3) && !d.plain ? ' m-hit' : ''), [d.letters ? h('span', 'm-let', d.letters[i]) : null, v === null ? gap() : h('b', '', count(v)), d.names ? h('span', 'm-full', FULL[k]) : null]); return e; }
    function sum(v) { return h('td', 'm-sum', v == null ? gap() : count(v)); }
    return h('table', 'm-x', [
      h('thead', '', [h('tr', '', [h('td', 'm-none'), th(P.top, 'colgroup', 'm-side m-top', 2), sums ? h('td', 'm-none') : null]), h('tr', '', [h('td', 'm-side', P.left)].concat(two.map(function (k) { return th([hidden(P.top + ': ')].concat(named(k)), 'col', 'm-head'); }), sums ? [th('in all', 'col', 'm-sum')] : []))]),
      h('tbody', '', [0, 1].map(function (r) { return h('tr', '', [th([hidden(P.left + ': ')].concat(named(two[r])), 'row', 'm-head'), cell(2 * r), cell(2 * r + 1), sums ? sum(sums.rows[r]) : null]); }).concat(sums ? [h('tr', '', [th('in all', 'row', 'm-sum'), sum(sums.cols[0]), sum(sums.cols[1]), sum(sums.all)])] : []))]);
  }
  // one picture in its frame. watch: a function that makes the frame slide, as for the flowcharts
  M.picture = function (it, watch) {
    var table = it.p === 'matrix', fig = h('figure', 'fc1 m1' + (table ? '' : ' pic')), name = it.cap || (table ? 'The table' : 'The picture'), frame;
    if (it.cap) fig.appendChild(h('figcaption', 'fctag', it.cap));
    frame = h('div', 'fcpic m-pic', table ? matrixOf(it) : svgOf(it));
    frame.setAttribute('role', 'group'); frame.setAttribute('aria-label', name + (table ? '' : ', as a picture'));
    fig.appendChild(frame);
    fig.appendChild(h('p', 'fcslide', 'Slide the ' + (table ? 'table' : 'picture') + ' sideways to see the rest of it.'));
    if (watch) watch(frame); else frame.tabIndex = 0;
    if (!table) fig.appendChild(h('details', 'fold fcwords', [h('summary', '', (/[.:,?]|(\S+ ){5}/.test(name) ? 'The picture' : name) + ' in words'), h('ol', '', M.inWords(it).map(function (say) { return h('li', '', say); }))]));
    return fig;
  };
  M.draw = function (b, watch) {
    M.check(b);
    return h('div', 'fcs', b.items.map(function (it) { return M.picture(it, watch); }));
  };

  if (node) module.exports = M; else root.SSBD_LEARNING = M;
})(typeof window !== 'undefined' ? window : this);
