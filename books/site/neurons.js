/* Neurons and networks, sheets of numbers with a window, and trays with holes on the marking pages, drawn from data. It is
   the site's half of typeset/neurons.typ: the same dictionaries, the same millimetres. index.html loads it beside adt.js.
   tools/check-site.js compares its sizes, its places and its sums with those of the printed half.

   A block of a stem or of a model answer: { t: "nn", items: [ item, ... ] }. An item has "p" and may have "cap":
     { p: "layers", layers: [["knocks", "gap"], 1], w: [1, -1], b: 2, f: "step", at: [6, 1], print: ["sum"], ... }
           one neuron with its two halves, or a network: the options of `layers-of`
     { p: "window", rows: [[0, 1], ...], filter: [...], window: { row: 1, col: 2 }, pool: { size: 2 }, ... }
           a picture with its window, the filter, the map and the pooled map: the options of `window-of`
     { p: "tray", rows: ["S..#", ".o..", "..#G"], way: "EESES", values: [...], arrows: [...], ... }
           a tray with a start, a goal, holes and walls: the options of `tray-of`
   What each option does is said in typeset/neurons.typ and, for writers, in site/README.md. Nothing else may stand in an
   item. A length is a number of millimetres, and a null is Typst's none. What can be worked out is worked out here (sums,
   outputs, maps, the squares of a way), so it does not stand in the data, and a place in ask is a box or a line to write
   on. An answer that stands beside its own place is refused, each time with one sentence. */
(function (root) {
  'use strict';
  var node = typeof module !== 'undefined' && module.exports;
  var N = {};
  var PT = 0.352778;                                  // a point in millimetres
  // how wide each sign of ASCII is in Fira Sans Condensed SemiBold, in which print sets these words, from the space on, in thousandths of its size
  var SIGNS = [215, 229, 415, 499, 494, 780, 685, 219, 298, 298, 415, 476, 224, 373, 227, 468, 539, 416, 459, 468, 507, 483, 516, 420, 522, 508, 227, 227, 466, 466, 466, 438, 924, 539, 557, 520, 592, 475, 441, 586, 604, 268, 286, 570, 460, 718, 602, 629, 539, 629, 558, 513, 485, 588, 521, 767, 520, 532, 486, 293, 468, 293, 504, 471, 310, 496, 541, 434, 543, 504, 323, 492, 524, 258, 257, 498, 271, 765, 524, 533, 541, 543, 362, 435, 347, 520, 465, 680, 463, 470, 413, 292, 340, 292, 466];
  function keys(o) { return Object.keys(o || {}); }
  function list(v) { return v == null || v === false ? [] : Array.isArray(v) ? v : [v]; }
  function has(a, x) { return list(a).indexOf(x) >= 0; }
  function need(ok, say) { if (!ok) throw new Error(say); }
  function or(v, d) { return v == null ? d : v; }
  function most(a) { return Math.max.apply(null, a); }
  function least(a) { return Math.min.apply(null, a); }
  function flat(a) { return [].concat.apply([], a); }
  function range(n) { return Array.from({ length: n }, function (x, i) { return i; }); }
  function sum(a) { return a.reduce(function (t, x) { return t + x; }, 0); }
  function amount(v) { return typeof v === 'number' && isFinite(v); }
  function whole(v, lo, hi) { return amount(v) && Math.floor(v) === v && v >= lo && v <= hi; }
  function round(v, digits) { var t = Math.pow(10, or(digits, 4)), r = Math.round(Math.abs(v) * t + 1e-9) / t; return v < 0 && r ? -r : r; }
  // a number as the pages print it: a true minus sign, and no more places than it needs
  function num(v) { return v == null ? '' : amount(v) ? (round(v) < 0 ? '\u2212' : '') + Math.abs(round(v)) : String(v); }
  function wide(s, pt) { return Array.from(String(s)).reduce(function (w, c) { return w + or(SIGNS[c.charCodeAt(0) - 32], 520) + 20; }, 0) / 1000 * pt * PT; }   // words in mm
  function mono(v, pt) { return Array.from(num(v)).length * 0.6 * pt * PT; }                                                                                       // numbers in mm
  function touch(a, b, gap) { return a[0] < b[2] + gap && b[0] < a[2] + gap && a[1] < b[3] + gap && b[1] < a[3] + gap; }
  function through(a, b, r) {                         // does the line from a to b run through the box r?
    var t0 = 0, t1 = 1, dx = b[0] - a[0], dy = b[1] - a[1], out = false;
    [[-dx, a[0] - r[0]], [dx, r[2] - a[0]], [-dy, a[1] - r[1]], [dy, r[3] - a[1]]].forEach(function (q) { if (q[0] === 0) { if (q[1] < 0) out = true; } else if (q[0] < 0) t0 = Math.max(t0, q[1] / q[0]); else t1 = Math.min(t1, q[1] / q[0]); });
    return !out && t0 < t1;
  }
  function andList(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function howMany(n) { return ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'][n] || String(n); }
  function some(n, one, more) { return howMany(n) + ' ' + (n === 1 ? one : more || one + 's'); }
  function capital(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
  function raw(v) { return amount(v) ? num(v) : JSON.stringify(v); }                 // as it stands in the data, for the sentences that refuse
  function quote(t) { return '\u201c' + t + '\u201d'; }

  // ---------- 1. a neuron or a network: layers of places with a weight on every line ----------
  var BENDS = { step: 'a step', relu: 'level, then a line that rises', sigmoid: 'an S', tanh: 'an S round zero', line: 'a straight line' };
  function fire(f, s) { return f === 'step' ? (s > 0 ? 1 : 0) : f === 'relu' ? Math.max(0, s) : f === 'sigmoid' ? round(1 / (1 + Math.exp(-s)), 2) : f === 'tanh' ? round(Math.tanh(s), 2) : s; }
  // the full names of a place as it may be written: "w1" of a single neuron is "w2.1.1", "sum" is "s2.1", "w" are all weights
  function placesOf(s, n) {
    var last = n.length - 1, one = last === 1 && n[1] === 1, m = /^w(\d+)$/.exec(s), out, all;
    function every(k) { return flat(range(last).map(function (l) { return range(n[l + 1]).map(function (j) { return k + (l + 2) + '.' + (j + 1); }); })); }
    function inputs(k) { return range(n[0]).map(function (i) { return k + (i + 1); }); }
    var weights = flat(range(last).map(function (l) { return flat(range(n[l + 1]).map(function (j) { return range(n[l]).map(function (i) { return 'w' + (l + 2) + '.' + (j + 1) + '.' + (i + 1); }); })); }));
    all = weights.concat(every('b'), every('s'), every('o'), every('f'), every('n'), inputs('i'), inputs('h'), range(n.length).map(function (l) { return 'head' + (l + 1); }));
    out = s === 'w' ? weights : s === 'b' || s === 'f' ? every(s) : s === 'sum' || s === 'sums' ? every('s') : s === 'out' || s === 'outs' ? every('o') : s === 'i' || s === 'h' ? inputs(s) : one && m ? ['w2.1.' + m[1]] : [s];
    out.forEach(function (x) { need(has(all, x), 'there is no place "' + s + '" in this network of ' + n.join(' - ') + ': the places are ' + (one ? 'w1, b, sum, out, f, i1, h1 and head1' : 'w2.1.3 (into neuron 1 of layer 2, from place 3), b2.1, s2.1, o2.1, f2.1, n3.1, i2, h2 and head1')); });
    return out;
  }
  function layersPlan(it) {
    need(Array.isArray(it.layers) && it.layers.length > 1, 'a network has inputs and at least one layer of neurons: layers is a list');
    var L = it.layers.map(function (x) { return amount(x) ? range(x).map(function () { return null; }) : Array.isArray(x) ? x : x == null ? [] : [x]; });
    need(L.every(function (x) { return x.length > 0; }), 'a layer without a place');
    var n = L.map(function (x) { return x.length; }), last = n.length - 1, one = last === 1 && n[1] === 1, inside = or(it.inside, one), P = { L: L, n: n, last: last, one: one, inside: inside };
    function places(k) { return flat(list(it[k]).map(function (s) { return placesOf(s, n); })); }
    var asks = P.asks = places('ask'), shows = P.prints = places('print');
    function asked(s) { return asks.indexOf(s) >= 0; }
    shows.forEach(function (s) { need(!asked(s), 'the network prints "' + s + '" and asks for it too'); });
    function nones(k) { return range(k).map(function () { return null; }); }
    function bare(x) { return x.every(function (v) { return !Array.isArray(v); }); }
    // the weights: one entry for each layer of neurons, in it one row for each neuron. A layer with one neuron may leave its row bare
    var W = it.w, w = null, B = it.b, b, at = it.at == null ? null : list(it.at);
    if (W != null) {
      need(Array.isArray(W), 'w is a list of weights');
      if (one && bare(W)) W = [W];
      need(W.length === last, 'there ' + (last === 1 ? 'is one layer' : 'are ' + last + ' layers') + ' of neurons, and w has weights for ' + W.length);
      w = W.map(function (rows, l) {
        rows = rows == null ? range(n[l + 1]).map(function () { return nones(n[l]); }) : n[l + 1] === 1 && bare(rows) ? [rows] : rows;
        need(rows.length === n[l + 1], 'layer ' + (l + 2) + ' has ' + n[l + 1] + ' neurons, and w has ' + rows.length + ' rows for it');
        rows.forEach(function (r, j) { need(Array.isArray(r) && r.length === n[l], 'neuron ' + (j + 1) + ' of layer ' + (l + 2) + ' needs ' + n[l] + ' weights, one for each place of the layer before it'); });
        return rows;
      });
    }
    if (B == null) b = range(last).map(function (l) { return nones(n[l + 1]); });
    else {
      if (one && !Array.isArray(B)) B = [B];
      need(Array.isArray(B) && B.length === last, 'there ' + (last === 1 ? 'is one layer' : 'are ' + last + ' layers') + ' of neurons, and b has an entry for ' + list(B).length);
      b = B.map(function (x, l) { x = Array.isArray(x) ? x : x == null ? nones(n[l + 1]) : [x]; need(x.length === n[l + 1], 'layer ' + (l + 2) + ' has ' + n[l + 1] + ' neurons, and b has ' + x.length + ' numbers for it'); return x; });
    }
    var f = range(last).map(function (l) { return or(Array.isArray(it.f) ? it.f[l] : it.f, null); });
    f.forEach(function (x) { need(x === null || BENDS[x], 'there is no function "' + x + '". It is step, relu, sigmoid, tanh or line'); });
    need(at === null || at.length === n[0], 'there ' + (n[0] === 1 ? 'is one input' : 'are ' + n[0] + ' inputs') + ', and at has ' + list(at).length + ' values');
    // nothing that is asked for stands in the data
    function clean(s, v) { need(!asked(s) || v == null, 'the network asks for "' + s + '", and ' + raw(v) + ' stands there in the data'); }
    L[0].forEach(function (v, i) { clean('h' + (i + 1), v); });
    L.slice(1).forEach(function (x, l) { x.forEach(function (v, j) { clean('n' + (l + 2) + '.' + (j + 1), v); }); });
    list(at).forEach(function (v, i) { clean('i' + (i + 1), v); });
    list(w).forEach(function (rows, l) { rows.forEach(function (r, j) { r.forEach(function (v, i) { clean('w' + (l + 2) + '.' + (j + 1) + '.' + (i + 1), v); }); }); });
    b.forEach(function (x, l) { x.forEach(function (v, j) { clean('b' + (l + 2) + '.' + (j + 1), v); }); });
    f.forEach(function (x, l) { range(n[l + 1]).forEach(function (j) { clean('f' + (l + 2) + '.' + (j + 1), x); }); });
    // what every neuron adds up and gives out, where that can be told
    var sums = [], outs = [at === null ? nones(n[0]) : at];
    range(last).forEach(function (l) {
      var s = range(n[l + 1]).map(function (j) {
        var ws = w === null ? [null] : w[l][j], xs = outs[l], bias = asked('b' + (l + 2) + '.' + (j + 1)) ? null : or(b[l][j], 0);
        return ws.concat(xs, [bias]).every(amount) ? round(sum(ws.map(function (a, i) { return a * xs[i]; })) + bias) : null;
      });
      sums.push(s); outs.push(s.map(function (v) { return v === null || f[l] === null ? null : fire(f[l], v); }));
    });
    // told: a sum or an output by hand, for a question that goes backwards. It is compared with what can be worked out, unless check is false
    function spot(s) { var q = s.slice(1).split('.').map(Number); return [q[0] - 1, q[1] - 1]; }
    function known(s) { var q = spot(s); return s.charAt(0) === 's' ? sums[q[0] - 1][q[1]] : outs[q[0]][q[1]]; }
    var told = {};
    keys(it.told).forEach(function (s) {
      var id = placesOf(s, n), own;
      need(id.length === 1 && /^[so]\d/.test(id[0]), 'told gives one sum or one output, such as "sum" or "o2.1", and not "' + s + '"');
      need(!asked(id[0]), 'the network tells "' + id[0] + '" and asks for it too');
      own = known(id[0]); need(own === null || own === it.told[s] || it.check === false, 'told says that "' + id[0] + '" is ' + num(it.told[s]) + ', and the drawing works out ' + num(own));
      told[id[0]] = it.told[s];
    });
    // a sum that is left to the learner does not stand in the output beside it
    asks.filter(function (s) { return /^s\d/.test(s); }).forEach(function (s) {
      var q = spot(s), o = 'o' + s.slice(1);
      if (has(['relu', 'line'], f[q[0] - 1]) && (has(shows, o) || told[o] !== undefined)) need(f[q[0] - 1] === 'relu' && known(s) !== null && known(s) <= 0, 'the network asks for the sum "' + s + '", and the output beside it is the same number: ask for the output too');
    });
    shows.forEach(function (s) { need(!/^[so]\d/.test(s) || known(s) !== null, 'the network cannot print "' + s + '": an input, a weight, a bias or the function that it needs is not in the data'); });

    // ----- the places in mm. The inputs stand at x = 0, and the middle of every layer at y = 0
    function starts(all, k, l) { return all.some(function (s) { return s.indexOf(k + (l + 1) + '.') === 0; }); }
    function widest(all) { return most([0].concat(all.map(function (v) { return v == null ? 0 : mono(v, 8.6); }))); }
    var inAsked = asks.some(function (s) { return /^i/.test(s); }), hasValues = at !== null || inAsked, headsAsked = asks.some(function (s) { return /^head/.test(s); }), seen = shows.concat(keys(told));
    P.valued = hasValues; P.w = w; P.b = b; P.f = f; P.at = at; P.sums = sums; P.outs = outs; P.asked = asked; P.told = told;
    P.shown = function (s) { return has(seen, s); };
    P.worth = function (s) { return told[s] !== undefined ? told[s] : known(s); };      // the number of a sum or an output
    function printed(k, l) { return widest(range(n[l]).map(function (j) { var s = k + (l + 1) + '.' + (j + 1); return P.shown(s) ? P.worth(s) : null; })); }
    var boxes = P.boxes = range(last + 1).map(function (l) {
      var a, r, open;
      if (!l) return inAsked ? { w: 12, h: 7.4 } : hasValues ? { w: Math.max(9, widest(list(at)) + 2), h: 6.4 } : { w: 5.6, h: 5.6 };
      if (!inside) { r = Math.max(starts(asks, 'o', l) ? 5.2 : 4, printed('o', l) / 2 + 0.9); return { w: 2 * r, h: 2 * r }; }
      open = starts(asks, 's', l); a = Math.max(open || (l < last && starts(asks, 'o', l)) ? 14 : 10.6, printed('s', l) + 3.4); return { w: a + 11.2, h: open ? 12.6 : 11.4, a: a };
    });
    P.hasBias = function (l, j) { return l > 0 && (b[l - 1][j] != null || asked('b' + (l + 1) + '.' + (j + 1))); };
    // what hangs under a neuron: its bias at the left, and in a hidden layer what it gives out at the right
    var under = P.under = range(last + 1).map(function (l) {
      if (!l) return 0;
      return Math.max(range(n[l]).some(function (j) { return P.hasBias(l, j); }) ? (starts(asks, 'b', l) ? 10.4 : 6.4) : 0, inside && l < last && starts(asks.concat(seen), 'o', l) ? (starts(asks, 'o', l) ? 10.4 : 6.4) : 0);
    });
    var gaps = range(last).map(function (k) {
      var own = starts(asks, 'w', k + 1) ? 26 : w !== null ? 20 : 16;
      return Array.isArray(it.gap) ? it.gap[k] : it.gap != null ? it.gap : headsAsked ? Math.max(own, 25 - (boxes[k].w + boxes[k + 1].w) / 2) : own;
    }), xs = P.xs = [0];
    range(last).forEach(function (k) { xs.push(xs[k] + boxes[k].w / 2 + gaps[k] + boxes[k + 1].w / 2); });
    function dy(l) { return Array.isArray(it.dy) ? it.dy[l] : it.dy != null ? it.dy : boxes[l].h + under[l] + 4; }
    function weight(l, j, i) { return 'w' + (l + 1) + '.' + (j + 1) + '.' + (i + 1); }
    var drop = P.drop = places('drop');
    drop.forEach(function (s) { need(/^w/.test(s), 'drop leaves out lines, such as "w2.1.3", and "' + s + '" is none'); need(!asked(s), 'the line "' + s + '" is left out and asked for'); });
    function attempt(k, steps) {
      var ys = range(last + 1).map(function (l) { return range(n[l]).map(function (j) { return (j - (n[l] - 1) / 2) * dy(l) * k; }); }), ok = true, strict = true, labels = [];
      var lines = range(last).map(function (q) {
        var l = q + 1, into = boxes[l].h / 2, r0 = q ? boxes[q].h / 2 : 0;
        return flat(range(n[l]).map(function (j) {
          return range(n[q]).map(function (i) {
            var ax = xs[q] + boxes[q].w / 2 - r0, ay = ys[q][i], tx = xs[l] - boxes[l].w / 2 + into, ty = ys[l][j], x = tx - ax, y = ty - ay, far = Math.sqrt(x * x + y * y);
            return { l: l, j: j, i: i, a: [ax + x / far * r0, ay + y / far * r0], b: [tx - x / far * (into + 0.2), ty - y / far * (into + 0.2)] };
          });
        })).filter(function (e) { return !has(drop, weight(e.l, e.j, e.i)); });
      });
      lines.forEach(function (here, q) {
        var want = here.map(function (e) { var id = weight(e.l, e.j, e.i), v = w === null ? null : w[q][e.j][e.i], ask = asked(id); return { id: id, v: v, ask: ask, q: e, w: ask ? 10.4 : mono(v, 8) + 1.3, h: ask ? 6.8 : 3.8 }; }).filter(function (x) { return x.ask || x.v != null; });
        function put(t) { return want.map(function (x) { var X = x.q.a[0] + (x.q.b[0] - x.q.a[0]) * t, Y = x.q.a[1] + (x.q.b[1] - x.q.a[1]) * t; return { id: x.id, v: x.v, ask: x.ask, q: x.q, w: x.w, h: x.h, x: X, y: Y, box: [X - x.w / 2, Y - x.h / 2, X + x.w / 2, Y + x.h / 2] }; }); }
        function apart(all) { return all.every(function (a, i) { return all.slice(0, i).every(function (c) { return !touch(a.box, c.box, 0.7); }); }); }
        function clear(all) { return all.every(function (p) { return here.every(function (e) { return (e.i === p.q.i && e.j === p.q.j) || !through(e.a, e.b, [p.box[0] - 0.3, p.box[1] - 0.3, p.box[2] + 0.3, p.box[3] + 0.3]); }); }); }
        var tries, best;
        if (!want.length) return;
        tries = (it.t != null ? [it.t] : steps).map(put);
        best = tries.filter(function (p) { return apart(p) && clear(p); })[0];
        if (!best) { best = tries.filter(apart)[0]; strict = false; }
        if (!best) ok = false; else labels = labels.concat(best);
      });
      // what hangs under a neuron stands free of the lines
      range(last).forEach(function (q) { range(n[q + 1]).forEach(function (j) {
        var l = q + 1, x, r, y1 = ys[l][j] + boxes[l].h / 2, box;
        if (!P.hasBias(l, j)) return;
        x = inside ? xs[l] - boxes[l].w / 2 + boxes[l].a / 2 + 0.5 : xs[l]; r = asked('b' + (l + 1) + '.' + (j + 1)) ? 5.2 : (7.4 + mono(b[q][j], 8)) / 2; box = [x - r, y1 + 2.6, x + r, y1 + (starts(asks, 'b', l) ? 10 : 6.4)];
        if (flat(lines).some(function (e) { return through(e.a, e.b, box); })) strict = false;
      }); });
      return { ys: ys, lines: flat(lines), labels: labels, ok: ok, strict: strict };
    }
    // first with no line through a weight or a bias, and only if that cannot be had, with weights that at least do not touch
    var found = null, near = [0.5, 0.45, 0.55, 0.4, 0.6, 0.35, 0.65], wider = near.concat([0.3, 0.7, 0.25, 0.75]);
    [[near, true], [wider, true], [wider, false]].forEach(function (q) { (it.dy == null ? [1, 1.15, 1.3, 1.5, 1.7] : [1]).forEach(function (k) { var t; if (found) return; t = attempt(k, q[0]); if (t.ok && (t.strict || !q[1])) found = t; }); });
    need(found, 'the weights of this network touch each other: a larger gap (the length of the lines) or dy (from neuron to neuron)');
    P.ys = found.ys; P.lines = found.lines; P.labels = found.labels;
    // lines that do not belong in the network, for a sketch with a fault
    P.extra = list(it.add).map(function (e) {
      var q = (Array.isArray(e) ? e : []).map(function (s) { var m = /^(\d+)\.(\d+)$/.exec(s); need(m && m[1] >= 1 && m[1] <= last + 1 && m[2] >= 1 && m[2] <= n[m[1] - 1], 'there is no place "' + s + '" to draw a line from or to. "2.1" is place 1 of layer 2'); return [m[1] - 1, m[2] - 1]; }), a, z, from, to, d, x, y, far, r;
      need(q.length === 2, 'add takes pairs of places, such as ["2.1", "2.2"]');
      a = [xs[q[0][0]], found.ys[q[0][0]][q[0][1]]]; z = [xs[q[1][0]], found.ys[q[1][0]][q[1][1]]];
      if (q[0][0] === q[1][0]) { d = z[1] > a[1] ? 1 : -1; r = boxes[q[0][0]].h / 2; from = [a[0], a[1] + d * r]; to = [z[0], z[1] - d * (r + 0.2)]; }
      else { x = z[0] - a[0]; y = z[1] - a[1]; far = Math.sqrt(x * x + y * y); r = boxes[q[0][0]].w / 2; from = [a[0] + x / far * r, a[1] + y / far * r]; r = boxes[q[1][0]].w / 2 + 0.2; to = [z[0] - x / far * r, z[1] - y / far * r]; }
      return { from: [q[0][0] + 1, q[0][1] + 1], to: [q[1][0] + 1, q[1][1] + 1], a: from, b: to };
    });

    keys(it.mark).forEach(function (k) { need(placesOf(it.mark[k], n).length >= 1 && !/^head/.test(it.mark[k]), 'a letter stands at a part of the network, and not over a layer'); });

    // ----- the frame: names at the left of the inputs, heads over the layers, and at the right what comes out
    var heads = P.heads = it.heads == null ? null : it.heads;
    need(heads === null || (Array.isArray(heads) && heads.length === n.length), 'there are ' + n.length + ' layers, and heads has ' + list(heads).length + ' words');
    list(heads).forEach(function (v, l) { clean('head' + (l + 1), v); });
    P.top = least(range(last + 1).map(function (l) { return P.ys[l][0] - boxes[l].h / 2; })) - (it.mark ? 4.4 : 0);
    P.bottom = most(range(last + 1).map(function (l) { return P.ys[l][n[l] - 1] + boxes[l].h / 2 + under[l]; }));
    P.headHigh = heads !== null || headsAsked ? (headsAsked ? 9 : 5.4) : 0;
    function names(k, all) { return most([0].concat(all.map(function (v, i) { return asked(k + (i + 1)) ? 20 : v == null ? 0 : wide(v, 8.4); }))); }
    var before = names('h', L[0]), after = names('n' + (last + 1) + '.', L[last]), left = boxes[0].w / 2 + (before ? before + 1.6 : 0);
    P.outW = Math.max(8, printed('o', last) + 1.6);      // the square of an output
    var right = xs[last] + boxes[last].w / 2 + 8 + (inside && starts(asks, 'o', last) ? 12.4 : inside && starts(seen, 'o', last) ? P.outW + 1.4 : 0) + (after ? after + 1.4 : 0);
    var over = list(heads).map(function (v) { return v == null ? 0 : wide(v, 8) / 2; });
    over.forEach(function (w0, l) { if (!w0) return; left = Math.max(left, w0 - xs[l]); right = Math.max(right, xs[l] + w0); need(!l || xs[l] - xs[l - 1] >= w0 + over[l - 1] + 1.5, 'the words over layers ' + l + ' and ' + (l + 1) + ' touch: a larger gap'); });
    range(last + 1).forEach(function (l) { if (!asked('head' + (l + 1))) return; left = Math.max(left, 11 - xs[l]); right = Math.max(right, xs[l] + 11); });      // a line to write on, over a layer
    P.left = left; P.right = right;
    return P;
  }

  // ---------- 2. a sheet of numbers or dots with its window, the filter, the products, the map and the pooled map ----------
  var ORDER = ['p', 'f', 's', 'm', 'r', 'q', 'd'], SHEET = { p: 'the picture', f: 'the filter', s: 'the sheet of products', m: 'the map', r: 'the map after relu', q: 'the pooled map', d: 'the column' };
  // the map of a filter: at every stop of the window, number by number, multiplied and added up. null where a number is missing
  N.slide = function (p, f, step) {
    var s = or(step, 1), down = Math.floor((p.length - f.length) / s) + 1, over = Math.floor((p[0].length - f[0].length) / s) + 1;
    return range(down).map(function (r) { return range(over).map(function (c) {
      var all = flat(f.map(function (row, i) { return row.map(function (v, j) { var x = p[r * s + i][c * s + j]; return v === null || x === null ? null : v * x; }); }));
      return has(all, null) ? null : round(sum(all));
    }); });
  };
  N.pooled = function (m, size, step, by) {           // the largest number of each field, or their average
    var s = or(step, size), down = Math.floor((m.length - size) / s) + 1, over = Math.floor((m[0].length - size) / s) + 1;
    return range(down).map(function (r) { return range(over).map(function (c) {
      var all = flat(range(size).map(function (i) { return m[r * s + i].slice(c * s, c * s + size); }));
      return has(all, null) ? null : by === 'average' ? round(sum(all) / all.length, 2) : most(all);
    }); });
  };
  // "m.r1c2" is a cell of the map, "m.r1" a row, "m.c2" a column, "m" all of it, "sum" the products added up
  function sheetPlace(s) {
    var m = typeof s === 'string' ? /^([pfsmrqd])(?:\.(?:r(\d+))?(?:c(\d+))?)?$/.exec(s) : null;
    if (s === 'sum') return { k: 'sum', r: 0, c: 0 };
    need(m && (s.length === 1 || m[2] || m[3]), 'there is no place "' + s + '" beside a window: p, f, s, m, r, q and d are whole sheets (picture, filter, products, map, after relu, pooled, column), and "m.r1c2" is one cell');
    return { k: m[1], r: m[2] ? +m[2] : 0, c: m[3] ? +m[3] : 0 };
  }
  function cells(rows, name) {
    need(Array.isArray(rows) && rows.length && rows.every(function (r) { return Array.isArray(r) && r.length; }), name + ' is a list of rows');
    need(rows.every(function (r) { return r.length === rows[0].length; }), name + ' has rows of different lengths: ' + rows.map(function (r) { return r.length; }).join(', '));
    rows.forEach(function (r) { r.forEach(function (v) { need(v === null || amount(v), name + ' holds numbers, and not "' + v + '"'); }); });
    return rows;
  }
  function windowPlan(it) {
    var p = cells(it.rows, SHEET.p), step = or(it.step, 1), pool = or(it.pool, null), S = { p: { rows: p } }, asks = list(it.ask).map(sheetPlace), rings = list(it.ring).map(sheetPlace), given = list(it.given), hide = list(it.hide), f = null, m, wins, order, look = or(it.look, 'numbers'), size, by, from;
    need(whole(step, 1, 9), 'step is a whole number, the cells from one stop of the window to the next');
    if (it.filter != null) {
      f = cells(it.filter, SHEET.f);
      need(f.length <= p.length && f[0].length <= p[0].length, 'the filter is larger than the picture');
      m = it.map != null ? cells(it.map, SHEET.m) : N.slide(p, f, step);
      var hr = Math.floor((p.length - f.length) / step) + 1, hc = Math.floor((p[0].length - f[0].length) / step) + 1;
      need(m.length === hr && m[0].length === hc, 'a window of ' + f.length + ' by ' + f[0].length + ' with step ' + step + ' makes a map of ' + hr + ' by ' + hc + ', and `map` has ' + m.length + ' by ' + m[0].length);
      if (it.map != null && it.check !== false) N.slide(p, f, step).forEach(function (r, i) { r.forEach(function (v, j) { need(v === null || m[i][j] === null || m[i][j] === v, '`map` has ' + num(m[i][j]) + ' in row ' + (i + 1) + ', column ' + (j + 1) + ', and the filter gives ' + num(v) + ': check: false if the question is about a fault in the map'); }); });
      S.f = { rows: f }; S.m = { rows: m };
      if (it.relu) S.r = { rows: m.map(function (r) { return r.map(function (v) { return v === null ? null : Math.max(0, v); }); }) };
    } else need(it.map == null && !it.relu, 'a map needs a filter');
    if (pool !== null) {
      from = it.relu ? 'r' : f ? 'm' : 'p'; size = or(pool.size, 2); by = or(pool.by, 'largest');
      need(whole(size, 1, 9) && whole(or(pool.step, size), 1, 9), 'pool takes a size and a step, whole numbers'); need(by === 'largest' || by === 'average', 'pooling takes the largest or the average, not "' + by + '"');
      need(S[from].rows.length >= size && S[from].rows[0].length >= size, 'the pooling window of ' + size + ' by ' + size + ' is larger than the sheet');
      S.q = { rows: N.pooled(S[from].rows, size, or(pool.step, size), by), from: from };
    }
    // the whole network in one picture: the cells of the last sheet in one column, and a line from every one of them to every neuron
    var dense = it.dense == null ? [] : Array.isArray(it.dense) ? it.dense : [it.dense];
    if (dense.length) {
      from = ['q', 'r', 'm', 'p'].filter(function (k) { return S[k]; })[0];
      need(flat(S[from].rows).length <= 12, SHEET[from] + ' has ' + flat(S[from].rows).length + ' cells, and a column has room for 12: pool first');
      S.d = { rows: flat(S[from].rows).map(function (v) { return [v]; }), from: from };
    }
    wins = list(it.window).map(function (w) {
      var of = or(w.of, f === null && pool !== null ? 'q' : 'm'), on, h, l, go, rows;
      need(of === 'm' || of === 'q', 'the window is of a map or of the pooled map, m or q'); need(of !== 'q' || pool !== null, 'a window of "q" needs pool');
      on = of === 'q' ? S.q.from : 'p'; h = of === 'q' ? size : f ? f.length : Array.isArray(w.size) ? w.size[0] : or(w.size, 3); l = of === 'q' ? size : f ? f[0].length : Array.isArray(w.size) ? w.size[1] : or(w.size, 3);
      go = of === 'q' ? or(pool.step, size) : step; rows = S[on].rows;
      need(whole(w.row, 1, 99) && whole(w.col, 1, 99) && w.row + h - 1 <= rows.length && w.col + l - 1 <= rows[0].length, 'the window at row ' + w.row + ', column ' + w.col + ' does not fit on ' + SHEET[on] + ', which has ' + rows.length + ' by ' + rows[0].length + ' cells');
      need(!S[of] || ((w.row - 1) % go === 0 && (w.col - 1) % go === 0), 'with step ' + go + ' the window never stops at row ' + w.row + ', column ' + w.col);
      return { on: on, r: w.row, c: w.col, h: h, l: l, to: S[of] ? [of, (w.row - 1) / go + 1, (w.col - 1) / go + 1] : null };
    });
    if (it.products) {
      need(f && wins.length && wins[0].on === 'p', 'the sheet of products needs a filter and a window on the picture');
      S.s = { rows: range(wins[0].h).map(function (i) { return range(wins[0].l).map(function (j) { var a = p[wins[0].r - 1 + i][wins[0].c - 1 + j], b = f[i][j]; return a === null || b === null ? null : round(a * b); }); }) };
      S.s.sum = has(flat(S.s.rows), null) ? null : round(sum(flat(S.s.rows)));
    }
    order = ORDER.filter(function (k) { return S[k] && !has(hide, k); });
    need(order.length, 'every sheet is hidden');
    asks.concat(rings).forEach(function (a) {
      if (a.k === 'sum') { need(it.products, 'the place "sum" belongs to products'); return; }
      need(has(order, a.k), 'there is no "' + a.k + '" in this picture: it has ' + order.join(', ')); var rows = S[a.k].rows;
      need(a.r <= rows.length && a.c <= rows[0].length, SHEET[a.k] + ' has ' + rows.length + ' rows and ' + rows[0].length + ' columns: there is no r' + a.r + 'c' + a.c);
    });
    rings.forEach(function (a) { need(a.r && a.c, 'a ring stands round one cell, such as "m.r1c2"'); });
    function open(k, r, c) { return asks.some(function (a) { return a.k === k && (!a.r || a.r === r) && (!a.c || a.c === c); }); }
    // what is asked for does not stand in the data, and a sheet that is made from it is not shown, unless given says so
    [['p', 'rows', p], ['f', 'filter', f], ['m', 'map', it.map]].forEach(function (q) { list(q[2]).forEach(function (r, i) { r.forEach(function (v, j) { need(!open(q[0], i + 1, j + 1) || v === null, SHEET[q[0]] + ' asks for row ' + (i + 1) + ', column ' + (j + 1) + ', and ' + raw(v) + ' stands there in `' + q[1] + '`: leave it out, as null'); }); }); });
    function asked(k) { return asks.some(function (a) { return a.k === k; }); }
    [['r', 'm'], ['q', S.q ? S.q.from : 'm'], ['d', S.d ? S.d.from : 'm']].forEach(function (q) { need(!has(order, q[0]) || !asked(q[1]) || asked(q[0]) || has(given, q[0]), SHEET[q[0]] + ' is made from ' + SHEET[q[1]] + ', where something is asked for, so it gives part of the answer away'); });
    var to = it.products && wins[0].to;               // the sum under the products and the cell of the map that it goes into are one number
    if (to && has(order, 'm') && has(order, 's')) need(asked('sum') === open('m', to[1], to[2]), 'the sum under the products and row ' + to[1] + ', column ' + to[2] + ' of the map are the same number, and only one of them is asked for: ask for both, or hide the map');
    need(has(['numbers', 'dots', 'both'], look), 'a picture looks like numbers, dots or both, not "' + look + '"');
    order.forEach(function (k) { if (k !== 's') S[k].rows.forEach(function (r, i) { r.forEach(function (v, j) { need(v !== null || open(k, i + 1, j + 1), SHEET[k] + ' has nothing at row ' + (i + 1) + ', column ' + (j + 1) + ': give the number, or ask for it'); }); }); });
    // the sizes in mm
    var u = or(it.u, 5.4), names = { p: 'picture', f: 'filter', s: 'window \u00d7 filter', m: 'map', r: 'after relu', q: 'pooled map', d: 'one column' };
    keys(it.names).forEach(function (k) { need(names[k], 'names: there is no sheet "' + k + '"'); names[k] = it.names[k]; });
    var all = order.map(function (k) {
      var rows = S[k].rows, cell = k === 'd' ? Math.min(asked(k) ? 7.4 : u, 44 / rows.length) : asked(k) ? Math.max(or(it.write, 7.4), u) : u, long = k === 'p' && look === 'dots' ? 0 : most(flat(rows).map(function (v) { return v === null ? 0 : num(v).length; }));
      var pt = long * 0.6 * 8 * PT + 0.7 <= cell ? 8 : long * 0.6 * 7 * PT + 0.5 <= cell ? 7 : 0;
      need(pt, SHEET[k] + ' has a number of ' + long + ' signs, which needs cells of ' + round(long * 0.6 * 7 * PT + 0.5, 1) + ' mm: give u');
      return { k: k, rows: rows, u: cell, size: pt, w: rows[0].length * cell, h: rows.length * cell, name: names[k], sum: or(S[k].sum, null) };
    });
    return { sheets: all, wins: wins, open: open, look: look, rings: rings, asks: asks, step: step, dense: dense };
  }
  // where the sheets stand: in a row as in print, or (two: true) with at most two side by side, for a phone
  function windowPlaces(it, P, two) {
    var titles = or(it.titles, P.sheets.length > 1 || !!it.names), sizes = or(it.sizes, true), index = !!it.index, gap = or(it.gap, 9), i3 = index ? 3.4 : 0, head = (titles ? (sizes ? 8 : 4.6) : 0) + i3, lead = (it.y != null ? 5 : 0) + i3, lines = [], top = 0, right = 0, out = [], middles = [];
    function name(s) { return !titles || s.name == null ? 0 : wide(s.name, 8); }
    if (two) P.sheets.forEach(function (s, i) { if (i % 2) lines[lines.length - 1].push(s); else lines.push([s]); }); else lines = [P.sheets];
    lines.forEach(function (line, n) {
      var tall = most(line.map(function (s) { return s.h; })), x = 0, first = !n;
      var foot = most([first && it.x != null ? (tall + line[0].h) / 2 + 5.4 - tall : 0].concat(line.map(function (s) { return s.k === 's' ? (tall + s.h) / 2 + 9 - tall : 0; })));
      line.forEach(function (s, i) {
        var mine = i ? i3 : first ? lead : i3, w = Math.max(s.w + mine, name(s));
        out.push({ s: s, x: x + (i ? (w - s.w + i3) / 2 : Math.max(mine, (w - s.w) / 2)), y: top + head + (tall - s.h) / 2, line: n });
        x += w + gap;
      });
      if (P.dense.length && n === lines.length - 1) { x += 24 + most(P.dense.map(function (v) { return v == null ? 20 : wide(v, 8.4); })); tall = Math.max(tall, P.dense.length * 11 - 3); }   // the last neurons, at the right of the column
      right = Math.max(right, x - gap); middles.push(top + head + tall / 2); top += head + tall + foot + (two ? 7 : 0);
    });
    return { all: out, mid: middles, w: right + 1.2, h: top - (two ? 7 : 0) + 1.2, titles: titles, sizes: sizes, index: i3 };
  }

  // ---------- 3. a tray with a start, a goal, holes and walls ----------
  var WAY = { N: [-1, 0], E: [0, 1], S: [1, 0], W: [0, -1] }, TO = { N: 'up', E: 'right', S: 'down', W: 'left' }, ON = { S: 'the start', G: 'the goal', o: 'a hole', '#': 'a wall', '.': 'free' }, LINES = { solid: 'full', dashes: 'dashed', dots: 'dotted' };
  function square(s, what) { var m = typeof s === 'string' ? /^r(\d+)c(\d+)$/.exec(s) : null; need(m, what + ' is a square such as "r2c3", and not "' + s + '"'); return [+m[1] - 1, +m[2] - 1]; }
  function trayPlan(it) {
    need(Array.isArray(it.rows) && it.rows.length, 'a tray is a list of rows');
    var G = it.rows.map(function (r) { return Array.isArray(r) ? r : Array.from(String(r)); }), n = G.length, m = G[0].length, starts = [];
    need(m && G.every(function (r) { return r.length === m; }), 'the rows of the tray have different lengths: ' + G.map(function (r) { return r.length; }).join(', '));
    G.forEach(function (r, i) { r.forEach(function (v, j) { need(ON[v], 'row ' + (i + 1) + ' of the tray has "' + v + '". S is the start, G the goal, o a hole, # a wall and . a free square'); if (v === 'S') starts.push([i, j]); }); });
    function inside(q) { return q[0] >= 0 && q[0] < n && q[1] >= 0 && q[1] < m; }
    // the ways: letters N, E, S, W, one for each tilt, and J, a hop over one wall in the direction of the tilt before. They begin at S, or at from
    var ways = list(it.way).concat(list(it.ways)).map(function (w, k) {
      var go, at, stops, name, letters, end, told = [], last = null;
      if (typeof w === 'string') w = { way: w }; else only(w, 'walk', 'a way');
      go = w.way; need(typeof go === 'string' && go, 'a way is a word of the letters N, E, S, W and J'); name = 'the way "' + go + '"'; letters = Array.from(go);
      need(w.line == null || LINES[w.line], 'the line of a way is solid, dashes or dots, not "' + w.line + '"');
      if (w.from != null) { at = square(w.from, 'from'); need(inside(at), 'from: the tray has no square ' + w.from); } else { need(starts.length === 1, 'the tray has ' + starts.length + ' squares S, and a way needs one to begin at, or its own from'); at = starts[0]; }
      stops = [at];
      letters.forEach(function (x, t) {
        var hop = x === 'J', d;
        need(hop || WAY[x], name + ' has the letter "' + x + '": a tilt is N, E, S or W, and J hops over a wall');
        need(!hop || last, name + ' begins with a hop, and a hop goes on in the direction of the tilt before it');
        if (!hop) last = x;
        d = WAY[last];
        if (hop) { at = [at[0] + d[0], at[1] + d[1]]; need(inside(at) && G[at[0]][at[1]] === '#', name + ' hops with tilt ' + (t + 1) + ', and there is no wall in front of it'); }
        at = [at[0] + d[0], at[1] + d[1]];
        need(inside(at), name + ' leaves the tray with tilt ' + (t + 1));
        need(G[at[0]][at[1]] !== '#', name + ' runs into a wall with tilt ' + (t + 1) + ': J hops over one');
        need(G[at[0]][at[1]] !== 'o' || t + 1 === letters.length, name + ' falls into a hole with tilt ' + (t + 1) + ', and goes on');
        stops.push(at); told.push(hop ? 'a hop ' + TO[last] + ' over the wall' : TO[x]);
      });
      end = G[at[0]][at[1]];
      need(end === 'G' || w.open, name + ' ends at row ' + (at[0] + 1) + ', column ' + (at[1] + 1) + ' and not at the goal: open: true if that is meant');
      return { way: go, stops: stops, line: or(w.line, ['solid', 'dashes', 'dots'][Math.min(k, 2)]), told: told };
    });
    var asks = list(it.ask).map(function (s) {
      var q;
      if (s === 'values' || s === 'arrows') return { k: s.charAt(0), r: 0, c: 0 };
      q = typeof s === 'string' ? /^([ra])(\d+)c(\d+)$/.exec(s) : null;
      need(q, 'there is no place "' + s + '" in a tray. "r2c3" is a value, "a2c3" an arrow, "values" and "arrows" are all of them');
      need(+q[2] >= 1 && +q[2] <= n && +q[3] >= 1 && +q[3] <= m, 'the tray has ' + n + ' rows and ' + m + ' columns: there is no "' + s + '"');
      need(!has(['#', 'o'], G[q[2] - 1][q[3] - 1]), 'the tray asks for something in row ' + q[2] + ', column ' + q[3] + ', where there is ' + ON[G[q[2] - 1][q[3] - 1]]);
      return { k: q[1] === 'r' ? 'v' : 'a', r: +q[2], c: +q[3] };
    });
    function free(i, j) { return G[i][j] === 'S' || G[i][j] === '.'; }
    function open(k, i, j) { return asks.some(function (a) { return a.k === k && ((!a.r && free(i, j)) || (a.r === i + 1 && a.c === j + 1)); }); }
    function sheet(v, what) {
      if (v == null) return range(n).map(function () { return range(m).map(function () { return null; }); });
      need(Array.isArray(v), what + ' are a list of rows'); v = v.map(function (r) { return Array.isArray(r) ? r : Array.from(String(r)).map(function (x) { return x === '.' || x === ' ' ? null : x; }); });
      need(v.length === n && v.every(function (r) { return r.length === m; }), what + ' have another shape than the tray, which has ' + some(n, 'row') + ' and ' + some(m, 'column')); return v;
    }
    var values = sheet(it.values, 'the values'), arrows = sheet(it.arrows, 'the arrows');
    values.forEach(function (r, i) { r.forEach(function (v, j) {
      var a = arrows[i][j], at = 'row ' + (i + 1) + ', column ' + (j + 1);
      need(!open('v', i, j) || v === null, 'the tray asks for the value in ' + at + ', and it stands in the data: leave it out, as null'); need(!open('a', i, j) || a === null, 'the tray asks for the arrow in ' + at + ', and it stands in the data: leave it out, as null');
      need(a === null || WAY[a], 'an arrow in a tray is N, E, S or W, not "' + a + '"'); need((v === null && a === null) || !has(['#', 'o'], G[i][j]), 'something stands in ' + at + ', where there is ' + ON[G[i][j]]);
    }); });
    function any(k, v) { return asks.some(function (a) { return a.k === k; }) || flat(v).some(function (x) { return x !== null; }); }
    var hasV = any('v', values), hasA = any('a', arrows), askV = asks.some(function (a) { return a.k === 'v'; }), u = or(it.u, askV && ways.length ? 12.6 : askV ? 11.4 : hasV && hasA ? 11 : hasV ? 10 : 9), lead = it.index ? 4 : 0;
    var mark = keys(it.mark).map(function (l) { var q = square(it.mark[l], 'the place of the letter ' + l); need(inside(q), 'mark: the tray has no square ' + it.mark[l]); return { l: l, at: q }; });
    return { G: G, n: n, m: m, u: u, ways: ways, values: values, arrows: arrows, open: open, asks: asks, hasV: hasV, hasA: hasA, askV: askV, lead: lead, x: lead + 1.6, y: lead + 1.6, w: lead + 1.6 + m * u + 1.6, h: lead + 1.6 + n * u + 1.6, mark: mark };
  }

  // ---------- 4. what may stand in an item. A wrong item throws one plain sentence, and nothing is drawn ----------
  var TAKES = {
    layers: ['p', 'cap', 'loose', 'layers', 'w', 'b', 'f', 'inside', 'at', 'print', 'told', 'check', 'ask', 'heads', 'mark', 'drop', 'add', 'gap', 'dy', 't'],
    window: ['p', 'cap', 'loose', 'rows', 'look', 'filter', 'step', 'window', 'products', 'relu', 'pool', 'dense', 'ask', 'map', 'check', 'given', 'hide', 'ring', 'names', 'sizes', 'titles', 'x', 'y', 'index', 'u', 'write', 'gap'],
    tray: ['p', 'cap', 'loose', 'rows', 'way', 'ways', 'values', 'arrows', 'ask', 'mark', 'index', 'u'],
    frame: ['row', 'col', 'size', 'of'], pool: ['size', 'step', 'by'], walk: ['way', 'from', 'line', 'open']
  };
  function only(o, what, where) { need(o && typeof o === 'object' && !Array.isArray(o), where + ' is not there'); keys(o).forEach(function (k) { need(has(TAKES[what], k), where + ' has no key "' + k + '": it knows ' + TAKES[what].join(', ')); }); }
  var PLAN = { layers: layersPlan, window: windowPlan, tray: trayPlan };
  N.takes = TAKES;                                    // for tools/neurons-printed.js, which tells these pictures from other data
  N.plan = function (it) { return PLAN[it.p](it); };
  N.reach = function (it) {                           // the edges of a picture in mm
    var P = N.plan(it), q;
    if (it.p === 'layers') return [-P.left - 0.3, P.top - P.headHigh - 0.4, P.right + 0.3, P.bottom + 0.4];
    if (it.p === 'window') { q = windowPlaces(it, P); return [-0.6, -0.6, q.w - 0.6, q.h - 0.6]; }
    return [0, 0, P.w, P.h];
  };
  N.size = function (it) { var r = N.reach(it); return [r[2] - r[0], r[3] - r[1]]; };
  // more than two sheets that are too wide for a phone have a second shape, with two side by side
  N.two = function (it) { return it.p === 'window' && N.size(it)[0] > 62 && windowPlan(it).sheets.length > 2; };
  N.upright = function (it) { var q = windowPlaces(it, windowPlan(it), true); return [q.w, q.h]; };
  N.check = function (b) {
    need(b && b.t === 'nn' && Array.isArray(b.items) && b.items.length, 'a block of neurons and sheets without items');
    b.items.forEach(function (it) {
      need(it && PLAN[it.p], 'there is no picture "' + (it && it.p) + '"');
      only(it, it.p, { layers: 'a network', window: 'a sheet with a window', tray: 'a tray' }[it.p]);
      need(it.cap == null || typeof it.cap === 'string', 'cap is a line of words');
      N.reach(it);
    });
    return true;
  };

  // ---------- 5. the same thing in words. A place to fill in is called one. What a letter in a ring points at is told by where it stands, because a question may ask for its name ----------
  var FILL = 'to fill in';
  function shape(f) { return f == null ? '' : f + ', with its curve (' + BENDS[f] + ')'; }
  function spans(a) {                                 // 1, 2, 3, 5 becomes "1 to 3 and 5"
    var out = [];
    a.forEach(function (v) { var l = out[out.length - 1]; if (l && v === l[1] + 1) l[1] = v; else out.push([v, v]); });
    return andList(out.map(function (q) { return q[0] === q[1] ? String(q[0]) : q[1] === q[0] + 1 ? q[0] + ' and ' + q[1] : q[0] + ' to ' + q[1]; }));
  }
  function rowsIn(rows, say) {                        // equal rows stand together
    var out = [];
    rows.forEach(function (r, i) { var t = r.map(say).join(', '), same = out.filter(function (q) { return q.t === t; })[0]; if (same) same.at.push(i + 1); else out.push({ t: t, at: [i + 1] }); });
    return out.map(function (q) { return (q.at.length > 1 ? 'rows ' : 'row ') + spans(q.at) + (q.at.length > 1 ? ', each' : '') + ': ' + q.t; });
  }
  function firstOf(P) { return P.L[0].map(function (v, i) { return P.asked('h' + (i + 1)) || v == null ? 'input ' + (i + 1) : String(v); }); }
  function neuron(P, l, j) { return P.one ? 'the neuron' : 'neuron ' + (j + 1) + ' of layer ' + (l + 1); }
  var WORDS = {
    layers: function (it) {
      var P = layersPlan(it), names = firstOf(P), out = [], n = P.n, kinds = range(P.last + 1).map(function (l) { return l ? some(n[l], 'neuron') : some(n[l], 'input'); });
      function from(l, i) { return l === 1 ? names[i] : (n[l - 1] === 1 ? 'the neuron' : 'neuron ' + (i + 1)) + ' of layer ' + l; }
      out.push(P.one ? 'One neuron with ' + kinds[0] + '.' : 'A network of ' + some(P.last + 1, 'layer') + ', from the left: ' + kinds.join(', then ') + '.');
      if (P.headHigh) out.push('Over the layers stand, from the left: ' + range(P.last + 1).map(function (l) { return P.asked('head' + (l + 1)) ? 'a line ' + FILL : or(list(P.heads)[l], null) === null ? 'nothing' : quote(P.heads[l]); }).join(', ') + '.');
      if (P.valued || P.L[0].some(function (v, i) { return v != null || P.asked('h' + (i + 1)); })) out.push('The inputs, from the top: ' + names.map(function (v, i) {
        var open = P.asked('h' + (i + 1)), x = P.asked('i' + (i + 1)) ? 'its value ' + FILL : P.at !== null ? 'its value ' + num(P.at[i]) : '';
        return v + (open ? ' (its name ' + FILL + (x ? ', ' + x : '') + ')' : x ? ' (' + x + ')' : '');
      }).join(', ') + '.');
      var plain = P.w === null && !P.asks.some(function (s) { return /^w/.test(s); });
      if (plain && !P.drop.length) out.push(P.one ? 'A line leads from every input to the neuron.' : 'A line leads from every place of a layer to every neuron of the next one.');
      range(P.last).forEach(function (q) { range(n[q + 1]).forEach(function (j) {
        var l = q + 1, id = (l + 1) + '.' + (j + 1), who = capital(neuron(P, l, j)), bits = [], mine = P.lines.filter(function (e) { return e.l === l && e.j === j ; }), func = P.f[q], halves;
        if (!plain || P.drop.length) bits.push('into it ' + (mine.length ? 'lead ' + mine.map(function (e) { var lb = P.labels.filter(function (x) { return x.q === e; })[0]; return from(l, e.i) + (!lb ? '' : lb.ask ? ' (its weight ' + FILL + ')' : ' (its weight ' + num(lb.v) + ')'); }).join(' and ') : 'leads no line'));
        if (P.hasBias(l, j)) bits.push('from below comes the bias' + (P.asked('b' + id) ? ', ' + FILL : ' ' + num(P.b[q][j])));
        if (P.inside) {
          halves = 'its left half is the sum' + (P.asked('s' + id) ? ', ' + FILL : P.shown('s' + id) ? ', ' + num(P.worth('s' + id)) : '') + ', and its right half is ' + (P.asked('f' + id) ? FILL : func === null ? 'empty' : shape(func));
          if (P.one || P.asked('s' + id) || P.shown('s' + id) || P.asked('f' + id)) bits.push(halves);
        }
        if (P.asked('o' + id)) bits.push('what it gives out is ' + FILL); else if (P.shown('o' + id)) bits.push('it gives out ' + num(P.worth('o' + id)));
        if (l === P.last && (P.L[l][j] != null || P.asked('n' + id))) bits.push('beside the line that leads out of it ' + (P.asked('n' + id) ? 'is a name ' + FILL : 'stands ' + quote(P.L[l][j])));
        if (bits.length) out.push(who + ': ' + bits.join('; ') + '.');
      }); });
      if (P.inside && !P.one) out.push('Every neuron has two halves: at the left the sum' + (P.f.every(function (x) { return x === P.f[0]; }) && P.f[0] !== null && !P.asks.some(function (s) { return /^f/.test(s); }) ? ', at the right ' + shape(P.f[0]) : ', at the right its function') + '.');
      P.extra.forEach(function (e) { out.push('One more line leads from ' + placeName(P, e.from) + ' to ' + placeName(P, e.to) + '.'); });
      keys(it.mark).forEach(function (k) { out.push('The letter ' + k + ' stands ' + whereIs(P, placesOf(it.mark[k], n)[0], from) + '.'); });
      return out;
    },
    window: function (it) {
      var P = windowPlan(it), Q = windowPlaces(it, P), out = [], called = {};
      P.sheets.forEach(function (s, i) { called[s.k] = Q.titles && s.name != null ? s.name : P.sheets.length > 1 ? 'sheet ' + (i + 1) : 'the sheet'; });
      function size(s) { return s.rows.length + ' by ' + s.rows[0].length; }
      if (P.sheets.length > 1) out.push(capital(some(P.sheets.length, 'sheet')) + ' with an arrow from each to the next: ' + P.sheets.map(function (s) { return called[s.k] + ' (' + size(s) + ')'; }).join(', ') + '.');
      P.sheets.forEach(function (s) {
        var dots = s.k === 'p' && P.look === 'dots';
        out.push(capital(called[s.k]) + (P.sheets.length > 1 ? '' : ', ' + size(s)) + '. ' + capital(rowsIn(s.rows.map(function (r, a) { return r.map(function (v, b) { return P.open(s.k, a + 1, b + 1) ? FILL : dots ? (v ? 'filled' : 'empty') : num(v); }); }), function (t) { return t; }).join('; ')) + '.');
        if (s.k === 'p' && P.look === 'both') out.push('Every cell of ' + called.p + ' that is not 0 is filled.');
        if (s.k === 's') out.push('Under ' + called.s + ' stands \u201cadded up\u201d: ' + (P.asks.some(function (a) { return a.k === 'sum'; }) ? FILL : num(s.sum)) + '.');
      });
      P.wins.forEach(function (w, i) {
        var bits = [];
        if (called[w.on]) bits.push((w.h > 1 ? 'rows ' + w.r + ' to ' + (w.r + w.h - 1) : 'row ' + w.r) + (w.l > 1 ? ' and columns ' + w.c + ' to ' + (w.c + w.l - 1) : ' and column ' + w.c) + ' of ' + called[w.on]);
        if (w.to && called[w.to[0]]) bits.push('row ' + w.to[1] + ', column ' + w.to[2] + ' of ' + called[w.to[0]]);
        if (bits.length) out.push((i ? 'A thick dashed frame' : 'A thick frame') + ' lies round ' + bits.join(', and another one round ') + '.');
      });
      P.rings.forEach(function (g) { out.push('A ring stands round row ' + g.r + ', column ' + g.c + ' of ' + called[g.k] + '.'); });
      if (it.x != null) out.push('Under ' + called[P.sheets[0].k] + ' an arrow leads to the right: ' + it.x + '.');
      if (it.y != null) out.push('Beside ' + called[P.sheets[0].k] + ' an arrow leads upwards: ' + it.y + '.');
      if (P.dense.length) out.push('At the right ' + (P.dense.length === 1 ? 'stands one neuron' : 'stand ' + some(P.dense.length, 'neuron')) + ', and a line leads from every cell of ' + called[P.sheets[P.sheets.length - 1].k] + ' to ' + (P.dense.length === 1 ? 'it' : 'every one of them') + '. ' + (P.dense.length === 1 ? 'The word beside it: ' : 'The words beside them, from the top: ') + P.dense.map(function (v) { return v == null ? 'a line ' + FILL : quote(v); }).join(', ') + '.');
      return out;
    },
    tray: function (it) {
      var P = trayPlan(it), out = [];
      function put(v, k) { return P.G.map(function (r, i) { return r.map(function (x, j) { return P.open(k, i, j) ? FILL : v[i][j] === null ? 'nothing' : k === 'a' ? TO[v[i][j]] : num(v[i][j]); }); }); }
      out.push('A tray with ' + some(P.n, 'row') + ' and ' + some(P.m, 'column') + ', from the top. ' + capital(rowsIn(P.G, function (x) { return ON[x]; }).join('; ')) + '.');
      P.ways.forEach(function (w) {
        var end = w.stops[w.stops.length - 1], what = P.G[end[0]][end[1]], first = w.stops[0];
        out.push('A ' + LINES[w.line] + ' line leads from ' + (P.G[first[0]][first[1]] === 'S' ? 'the start' : 'row ' + (first[0] + 1) + ', column ' + (first[1] + 1)) + ': ' + w.told.join(', ') + '. It ends ' + (what === 'G' ? 'at the goal' : what === 'o' ? 'in a hole' : 'in row ' + (end[0] + 1) + ', column ' + (end[1] + 1)) + '.');
      });
      if (P.hasV) out.push('The numbers in the squares. ' + capital(rowsIn(put(P.values, 'v'), function (t) { return t; }).join('; ')) + '.');
      if (P.hasA) out.push('The arrows in the squares. ' + capital(rowsIn(put(P.arrows, 'a'), function (t) { return t; }).join('; ')) + '.');
      P.mark.forEach(function (q) { out.push('The letter ' + q.l + ' stands in row ' + (q.at[0] + 1) + ', column ' + (q.at[1] + 1) + '.'); });
      return out;
    }
  };
  function placeName(P, q) { return q[0] === 1 ? firstOf(P)[q[1] - 1] : neuron(P, q[0] - 1, q[1] - 1); }
  // where a letter stands, without the name of the part
  function whereIs(P, id, from) {
    var k = id.charAt(0), q = id.replace(/^[a-z]+/, '').split('.').map(Number), who;
    if (k === 'i') return 'at the square of ' + firstOf(P)[q[0] - 1];
    if (k === 'h') return 'beside the square of ' + firstOf(P)[q[0] - 1];
    who = neuron(P, q[0] - 1, q[1] - 1);
    if (k === 'w') return 'on the line from ' + from(q[0] - 1, q[2] - 1) + ' to ' + who;
    return k === 's' ? (P.inside ? 'over the left half of ' + who : 'over ' + who) : k === 'f' ? (P.inside ? 'over the right half of ' + who : 'over ' + who) : k === 'b' ? 'beside the arrow that comes into ' + who + ' from below' : 'at the line that leads out of ' + who;
  }
  N.inWords = function (it) { return WORDS[it.p](it); };
  N.label = function (it) {                           // for a screen reader. It gives no number: a question may ask for one
    if (it.p === 'layers') return layersPlan(it).one ? 'A neuron with its inputs' : 'Layers of neurons with lines between them';
    if (it.p === 'tray') return 'A tray with squares';
    return windowPlan(it).sheets.length > 1 ? 'Sheets with cells, side by side' : 'A sheet with cells';
  };

  // ---------- 6. drawing, in a browser only. SCALE pixels to a millimetre where there is room. A picture does not shrink
  // below the size at which its smallest words are LEAST px high: then it slides in its frame ----------
  // SMALL: the points of its smallest words, a little more than in print, because the letters of this page are narrower. So one
  // neuron with its names fits a phone of 360 px
  var SCALE = 5.2, FLOOR = 3.47, LEAST = 9, SMALL = 7.35, EDGE = 0.4, NS = 'http://www.w3.org/2000/svg';
  function f2(v) { return String(Math.round(v * 100) / 100); }
  function into(e, kids) { list(kids).forEach(function (k) { if (k != null && k !== '') e.appendChild(typeof k === 'object' ? k : root.document.createTextNode(String(k))); }); return e; }
  function h(tag, cls, kids) { var e = root.document.createElement(tag); if (cls) e.className = cls; return into(e, kids); }
  function s(tag, attrs, kids) { var e = root.document.createElementNS(NS, tag); keys(attrs).forEach(function (k) { e.setAttribute(k, typeof attrs[k] === 'number' ? f2(attrs[k]) : attrs[k]); }); return into(e, kids); }
  // an empty picture that reaches over r, and the marks that it is made of. Lengths are mm, letters are points
  function pen(it, r, form) {
    var w = r[2] - r[0] + 2 * EDGE, high = r[3] - r[1] + 2 * EDGE, small = 99, P, svg = s('svg', { 'class': 'gk' + (form ? ' ' + form : ''), viewBox: [r[0] - EDGE, r[1] - EDGE, w, high].map(f2).join(' '), width: w * SCALE, height: high * SCALE, role: 'img', 'aria-label': N.label(it) + '. The same is given in words under the picture.' });
    P = {
      put: function (tag, cls, attrs, text) { attrs['class'] = 'nn-' + cls; svg.appendChild(s(tag, attrs, text)); },
      line: function (cls, x1, y1, x2, y2) { P.put('line', cls, { x1: x1, y1: y1, x2: x2, y2: y2 }); },
      path: function (cls, d) { P.put('path', cls, { d: d.map(function (v) { return typeof v === 'number' ? f2(v) : v; }).join(' ') }); },
      rect: function (cls, x, y, ww, hh, rr) { P.put('rect', cls, { x: x, y: y, width: ww, height: hh, rx: rr || 0 }); },
      dot: function (cls, x, y, rr) { P.put('circle', cls, { cx: x, cy: y, r: rr }); },
      text: function (cls, x, y, pt, words, end, on, more) {   // y is the middle of the capitals. on: words that share the line of larger ones
        var mm = pt * PT, a = more || {};
        small = Math.min(small, mm); a.x = x; a.y = y + 0.345 * or(on, pt) * PT; a['font-size'] = mm; a['text-anchor'] = end || 'middle';
        P.put('text', cls, a, String(words));
      },
      head: function (cls, x, y, dx, dy, long) { var bx = x - dx * long, by = y - dy * long, q = long * 0.46; P.path(cls, ['M', x, y, 'L', bx - dy * q, by + dx * q, 'L', bx + dy * q, by - dx * q, 'Z']); },
      arrow: function (cls, a, b, long) {
        var dx = b[0] - a[0], dy = b[1] - a[1], far = Math.max(Math.sqrt(dx * dx + dy * dy), 0.001), x = dx / far, y = dy / far;
        P.line('line' + cls, a[0], a[1], b[0] - x * long * 0.8, b[1] - y * long * 0.8); P.head('head', b[0], b[1], x, y, long);
      },
      write: function (x, y, w0, h0) { P.rect('box', x - w0 / 2, y - h0 / 2, w0, h0, 0.6); },            // a box to write in, round its middle
      rule: function (x1, y, x2) { P.line('rule', x1, y, x2, y); },                                       // a line to write on
      letter: function (x, y, l) { P.dot('ring', x, y, 2); P.text('let', x, y, 7.4, l); },
      done: function () { svg.style.minWidth = f2(w * Math.max(FLOOR, LEAST / small)) + 'px'; return svg; }
    };
    return P;
  }
  function curveOf(P, f, x, y, w, hh) {
    var x0 = x - w / 2, y0 = y - hh / 2, x1 = x + w / 2, y1 = y + hh / 2, low = f === 'tanh' || f === 'line' ? y : y1 - 0.5, foot = f === 'tanh' ? y1 - 0.5 : low - 0.3;
    P.line('axis', x0, low, x1, low); P.line('axis', x, y0, x, y1);
    P.path('curve', f === 'step' ? ['M', x0 + 0.4, low, 'L', x, low, 'L', x, y0 + 0.9, 'L', x1 - 0.4, y0 + 0.9] : f === 'relu' ? ['M', x0 + 0.4, low, 'L', x, low, 'L', x1 - 0.6, y0 + 0.7] : f === 'line' ? ['M', x0 + 0.6, y1 - 0.6, 'L', x1 - 0.6, y0 + 0.6]
      : ['M', x0 + 0.3, foot, 'C', x - 0.2, foot, x + 0.2, y0 + 0.7, x1 - 0.3, y0 + 0.7]);
  }
  var DRAW = {
    layers: function (it) {
      var L = layersPlan(it), P = pen(it, N.reach(it)), busy = most(L.n.slice(0, L.last)) > 3;
      L.lines.concat(L.extra).forEach(function (q) { if (busy) P.line('line thin', q.a[0], q.a[1], q.b[0], q.b[1]); else P.arrow('', q.a, q.b, 1.8); });
      L.labels.forEach(function (x) { if (x.ask) P.write(x.x, x.y, x.w, x.h); else { P.rect('ground', x.x - x.w / 2, x.y - x.h / 2, x.w, x.h, 0.5); P.text('num', x.x, x.y, 8, num(x.v)); } });
      if (L.headHigh) range(L.last + 1).forEach(function (l) {
        if (L.asked('head' + (l + 1))) P.rule(L.xs[l] - 11, L.top - 2.6, L.xs[l] + 11); else if (L.heads !== null && L.heads[l] != null) P.text('word', L.xs[l], L.top - L.headHigh + 1.6, 8, L.heads[l]);
      });
      range(L.n[0]).forEach(function (j) {
        var B = L.boxes[0], y = L.ys[0][j], i = 'i' + (j + 1), edge = -B.w / 2 - 1.6;
        P.rect('in' + (L.asked(i) ? ' open' : ''), -B.w / 2, y - B.h / 2, B.w, B.h, 0.6);
        if (L.at !== null && !L.asked(i)) P.text('num', 0, y, 8.6, num(L.at[j]));
        if (L.asked('h' + (j + 1))) P.rule(edge - 20, y + 1.6, edge); else if (L.L[0][j] != null) P.text('word', edge, y, 8.4, L.L[0][j], 'end');
      });
      range(L.last).forEach(function (q) { range(L.n[q + 1]).forEach(function (j) {
        var l = q + 1, B = L.boxes[l], y = L.ys[l][j], x0 = L.xs[l] - B.w / 2, x1 = x0 + B.w, y0 = y - B.h / 2, y1 = y + B.h / 2, func = L.f[q], split = x0 + or(B.a, 0), sx = x0 + or(B.a, 0) / 2 + 0.5, fx = (split + x1) / 2 - 0.5, bx, edge, gx, r = B.h / 2, all, v;
        function id(k) { return k + (l + 1) + '.' + (j + 1); }
        if (L.inside) {
          P.rect('cell', x0, y0, B.w, B.h, r); P.path('half', ['M', split, y0, 'H', x0 + r, 'A', r, r, 0, 0, 0, x0 + r, y1, 'H', split, 'Z']); P.line('cut', split, y0, split, y1);
          if (L.asked(id('s'))) { P.text('word', sx, y0 + 2.5, SMALL, 'sum'); P.write(sx, y0 + 7.8, B.a - 4.4, 6.6); }
          else if (L.shown(id('s'))) { P.text('word', sx, y0 + 3, SMALL, 'sum'); P.text('num', sx, y0 + 7.3, 8.6, num(L.worth(id('s')))); } else P.text('word', sx, y, 8.4, 'sum');
          if (func !== null && !L.asked(id('f'))) { P.text('word', fx, y0 + 2.6, SMALL, func); curveOf(P, func, fx, y0 + 4.6 + (B.h - 6) / 2, 6.6, B.h - 6); }
        } else { P.dot('cell', L.xs[l], y, B.w / 2); if (L.shown(id('o'))) P.text('num', L.xs[l], y, 8.6, num(L.worth(id('o')))); }
        if (L.hasBias(l, j)) {                        // the bias comes in from below
          bx = L.inside ? sx : L.xs[l]; v = num(L.b[q][j]);
          P.arrow('', [bx, y1 + 3], [bx, y1 + 0.2], 1.6);
          if (L.asked(id('b'))) { P.write(bx, y1 + 6.4, 10.4, 6.6); P.text('word', bx + 1, y1 + 1.8, SMALL, 'bias', 'start'); }
          else { all = wide('bias', SMALL) + 1 + mono(v, 8); P.text('word', bx - all / 2, y1 + 4.8, SMALL, 'bias', 'start', 8); P.text('num', bx + all / 2, y1 + 4.8, 8, v, 'end'); }
        }
        if (l === L.last) {                           // what goes out
          P.arrow(' out', [x1 + 0.2, y], [x1 + 7.2, y], 2); edge = x1 + 8;
          if (L.inside && L.asked(id('o'))) { P.write(edge + 5.5, y, 11, 6.8); edge += 12.4; }
          else if (L.inside && L.shown(id('o'))) { P.rect('in', edge, y - 3.2, L.outW, 6.4, 0.6); P.text('num', edge + L.outW / 2, y, 8.6, num(L.worth(id('o')))); edge += L.outW + 1.4; }
          if (L.asked(id('n'))) P.rule(edge, y + 1.6, edge + 20); else if (L.L[l][j] != null) P.text('word', edge, y, 8.4, L.L[l][j], 'start');
        } else if (L.inside && (L.asked(id('o')) || L.shown(id('o')))) {
          gx = split + 6.2; P.arrow('', [gx, y1 + 0.2], [gx, y1 + 3], 1.6);
          if (L.asked(id('o'))) P.write(gx, y1 + 6.4, 10.4, 6.6); else P.text('num', gx, y1 + 4.8, 8, num(L.worth(id('o'))));
        }
      }); });
      keys(it.mark).forEach(function (k) { var q = markAt(L, placesOf(it.mark[k], L.n)[0]); P.letter(q[0], q[1], k); });
      return P.done();
    },
    window: function (it, form) {
      var W = windowPlan(it), Q = windowPlaces(it, W, form === 'tall'), P = pen(it, [-0.6, -0.6, Q.w - 0.6, Q.h - 0.6], form), i3 = Q.index, first = Q.all[0], g;
      Q.all.forEach(function (q, i) {
        var sh = q.s, pic = sh.k === 'p' && W.look !== 'numbers', u = sh.u, mid = q.x + sh.w / 2, next = Q.all[i + 1], a, b;
        if (Q.titles && sh.name != null) { P.text('word', mid, q.y - i3 - (Q.sizes ? 6 : 2.6), 8, sh.name); if (Q.sizes) P.text('word soft', mid, q.y - i3 - 2.4, 7.2, sh.rows.length + ' by ' + sh.rows[0].length); }
        sh.rows.forEach(function (r, y) { r.forEach(function (v, x) {
          var blank = W.open(sh.k, y + 1, x + 1), dark = pic && v !== null && v !== 0 && !blank, here = W.wins.some(function (w) { return (w.on === sh.k && y + 1 >= w.r && y + 1 < w.r + w.h && x + 1 >= w.c && x + 1 < w.c + w.l) || (w.to && w.to[0] === sh.k && w.to[1] === y + 1 && w.to[2] === x + 1); });
          P.rect('sq' + (pic ? ' pic' : '') + (blank ? ' open' : dark ? ' dark' : here ? ' here' : ''), q.x + x * u, q.y + y * u, u, u);
          if (!blank && v !== null && (!pic || W.look === 'both')) P.text('num' + (dark ? ' on' : pic ? ' off' : ''), q.x + (x + 0.5) * u, q.y + (y + 0.5) * u, sh.size, num(v));
        }); });
        P.rect('sheet', q.x, q.y, sh.w, sh.h);
        if (i3) { range(sh.rows[0].length).forEach(function (x) { P.text('word soft', q.x + (x + 0.5) * u, q.y - 1.7, 7, x + 1); }); range(sh.rows.length).forEach(function (y) { P.text('word soft', q.x - 1.9, q.y + (y + 0.5) * u, 7, y + 1); }); }
        W.wins.forEach(function (w, n) {              // the frame of a window, and of the cell that it fills
          var cls = 'win' + (pic ? ' pic' : '') + (n ? ' two' : '');
          if (w.on === sh.k && pic) P.rect('halo', q.x + (w.c - 1) * u, q.y + (w.r - 1) * u, w.l * u, w.h * u);      // so that it can be seen on dark cells too
          if (w.on === sh.k) P.rect(cls, q.x + (w.c - 1) * u, q.y + (w.r - 1) * u, w.l * u, w.h * u); if (w.to && w.to[0] === sh.k) P.rect(cls, q.x + (w.to[2] - 1) * u, q.y + (w.to[1] - 1) * u, u, u);
        });
        W.rings.forEach(function (c) { if (c.k === sh.k) P.dot('loop' + (pic ? ' pic' : ''), q.x + (c.c - 0.5) * u, q.y + (c.r - 0.5) * u, u * 0.62); });
        if (sh.k === 's') { P.text('word', mid - 4, q.y + sh.h + 4.4, 7.2, 'added up'); if (W.asks.some(function (c) { return c.k === 'sum'; })) P.write(mid + 8.4, q.y + sh.h + 4.6, 10.4, 6.8); else if (sh.sum !== null) P.text('num', mid + 6.4, q.y + sh.h + 4.4, 8.6, num(sh.sum)); }
        if (!next) return;
        if (next.line === q.line) { a = q.x + sh.w; b = next.x - i3; P.arrow(' out', [(a + b) / 2 - 3, Q.mid[q.line]], [(a + b) / 2 + 3, Q.mid[q.line]], 2.1); }
        else { b = next.y - i3 - (Q.titles ? (Q.sizes ? 8 : 4.6) : 0); P.arrow(' out', [next.x + next.s.w / 2, b - 6.4], [next.x + next.s.w / 2, b - 0.8], 2.1); }   // on a phone the next two sheets stand under these
      });
      W.dense.forEach(function (v, j) {                // the last neurons, each with a line from every cell of the column
        var q = Q.all[Q.all.length - 1], x0 = q.x + q.s.w, x1 = x0 + 17, y = Q.mid[q.line] + (j - (W.dense.length - 1) / 2) * 11;
        q.s.rows.forEach(function (r, a) { P.line('line thin', x0, q.y + (a + 0.5) * q.s.u, x1, y); });
        P.dot('cell', x1, y, 3.4);
        if (v == null) P.rule(x1 + 5, y + 1.6, x1 + 25); else P.text('word', x1 + 4.6, y, 8.4, v, 'start');
      });
      if (it.x != null) { P.arrow('', [first.x, first.y + first.s.h + 1.6], [first.x + first.s.w, first.y + first.s.h + 1.6], 1.8); P.text('word', first.x + first.s.w / 2, first.y + first.s.h + 4.2, 7.4, it.x); }
      if (it.y != null) { g = first.x - i3; P.arrow('', [g - 1.6, first.y + first.s.h], [g - 1.6, first.y], 1.8); P.text('word', g - 3.5, first.y + first.s.h / 2, 7.4, it.y, 'middle', 7.4, { transform: 'rotate(-90 ' + f2(g - 3.5) + ' ' + f2(first.y + first.s.h / 2) + ')' }); }
      return P.done();
    },
    tray: function (it) {
      var T = trayPlan(it), P = pen(it, [0, 0, T.w, T.h]), u = T.u, ox = T.x, oy = T.y, lead = T.lead, k = T.ways.length;
      function each(does) { T.G.forEach(function (r, i) { r.forEach(function (v, j) { does(v, i, j, ox + j * u, oy + i * u, ox + (j + 0.5) * u, oy + (i + 0.5) * u); }); }); }
      P.rect('rim', lead, lead, T.m * u + 3.2, T.n * u + 3.2, 2); P.rect('floor', ox, oy, T.m * u, T.n * u, 0.6);
      range(T.n).slice(1).forEach(function (i) { P.line('grid', ox, oy + i * u, ox + T.m * u, oy + i * u); }); range(T.m).slice(1).forEach(function (j) { P.line('grid', ox + j * u, oy, ox + j * u, oy + T.n * u); });
      each(function (v, i, j, x, y, cx, cy) {
        if (v === '#') { P.rect('wall', x, y, u, u); range(Math.floor(2 * u / 1.9)).forEach(function (t) { var d = (t + 1) * 1.9, a = Math.max(0, d - u), b = Math.min(d, u); if (b - a > 1) P.line('hatch', x + b - 0.3, y + d - b + 0.3, x + a + 0.3, y + d - a - 0.3); }); }
        if (v === 'o') P.dot('hole', cx, cy, u * 0.34);
        if (v === 'G') P.rect('goal', x + 0.5, y + 0.5, u - 1, u - 1, 0.6);
      });
      T.ways.forEach(function (w, n) {                // a little apart where they share a square
        var off = (k === 1 ? 0 : (n - (k - 1) / 2) * Math.min(1.9, u / (k + 2))) - (T.hasV ? 1.4 : 0), pts = w.stops.map(function (q) { return [ox + (q[1] + 0.5) * u + off, oy + (q[0] + 0.5) * u + off]; }), a = pts[pts.length - 2], b = pts[pts.length - 1], dx = Math.sign(round(b[0] - a[0])), dy = Math.sign(round(b[1] - a[1])), end = w.stops[w.stops.length - 1], back = T.G[end[0]][end[1]] === 'G' ? u / 2 - 1.6 : u * 0.2, stop = [ox + (end[1] + 0.5) * u - dx * back + (dx ? 0 : off), oy + (end[0] + 0.5) * u - dy * back + (dy ? 0 : off)];   // at the goal it stops just inside the edge
        P.path('way ' + w.line, flat(pts.slice(0, -1).concat([[stop[0] - dx * 2, stop[1] - dy * 2]]).map(function (q, i) { return [i ? 'L' : 'M', q[0], q[1]]; })));
        P.head('tip', stop[0], stop[1], dx, dy, 2.8);
        pts.slice(1, -1).forEach(function (q) { P.dot('stop', q[0], q[1], 0.75); });
      });
      // the marble at the start, the word at the goal: in the middle of an empty square, in a corner where a number stands.
      // Where ways run through the middle (tuck), the numbers stand in the lower right corner
      each(function (v, i, j, x, y, cx, cy) {
        var val = T.values[i][j], arr = T.arrows[i][j], askV = T.open('v', i, j), askA = T.open('a', i, j), num1 = val !== null || askV, arr1 = arr !== null || askA, tuck = k > 0, corner = !tuck && (num1 || arr1), both = num1 && arr1, q, ay, ax, l;
        if (v === 'S') { q = corner ? [x + 1.9, y + 1.9, 1.3] : tuck && T.hasV ? [cx - 1.4, cy - 1.4, askV ? Math.max(0.9, Math.min(u * 0.18, u / 2 - 4.55)) : u * 0.18] : [cx, cy, u * 0.24]; P.dot('marble', q[0], q[1], q[2]); P.dot('glint', q[0] - q[2] * 0.28, q[1] - q[2] * 0.38, q[2] * 0.22); }
        if (v === 'G') {
          if (corner) P.text('word deep', x + 1, y + 2.5, 7, 'goal', 'start'); else if (tuck && num1) P.text('word deep', x + u - 0.7, y + u - (askV ? 8.2 : 6.3) + 1.3, 7, 'goal', 'end'); else P.text('word deep', cx, tuck ? cy + 0.5 : cy, 7.4, 'goal');
        }
        if (tuck && askV) P.write(x + u - 4.1, y + u - 3.2, 7, 5.2);
        else if (tuck && val !== null) P.text('num', x + u - 0.7, y + u - 1.9, 7.6, num(val), 'end');
        else if (askV) P.write(cx, both ? y + u - 3.3 : v === 'S' || v === 'G' ? y + u - 3.7 : cy, u - 1.8, both ? 5.2 : 6.2);
        else if (val !== null) P.text('num', cx, both ? y + u - 2.6 : corner && (v === 'S' || v === 'G') ? cy + 1.5 : cy, 8.4, num(val));
        ay = both ? y + 3 : cy; ax = cx + (v === 'S' ? 1.2 : 0);
        if (askA) P.dot('askring', ax, ay, 2.2); else if (arr !== null) { l = both ? 2 : 2.6; P.arrow(' best', [ax - WAY[arr][1] * l, ay - WAY[arr][0] * l], [ax + WAY[arr][1] * l, ay + WAY[arr][0] * l], 2.2); }
      });
      if (lead) { range(T.m).forEach(function (j) { P.text('word soft', ox + (j + 0.5) * u, 1.6, 7, j + 1); }); range(T.n).forEach(function (i) { P.text('word soft', 1.6, oy + (i + 0.5) * u, 7, i + 1); }); }
      T.mark.forEach(function (q) { P.letter(ox + (q.at[1] + 1) * u - 2.4, oy + q.at[0] * u + 2.4, q.l); });
      return P.done();
    }
  };
  // where the ring of a letter stands
  function markAt(L, id) {
    var k = id.charAt(0), q = id.replace(/^[a-z]+/, '').split('.').map(Number), e, lb, B, x0, y;
    if (k === 'i') return [0, L.ys[0][q[0] - 1] - L.boxes[0].h / 2 - 2.4];
    if (k === 'h') return [-L.boxes[0].w / 2 - 4, L.ys[0][q[0] - 1] - 4.2];
    if (k === 'w') { lb = L.labels.filter(function (x) { return x.id === id; })[0]; if (lb) return [lb.x, lb.y - lb.h / 2 - 2.4]; e = L.lines.filter(function (x) { return x.l === q[0] - 1 && x.j === q[1] - 1 && x.i === q[2] - 1; })[0]; return [(e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2]; }
    B = L.boxes[q[0] - 1]; x0 = L.xs[q[0] - 1] - B.w / 2; y = L.ys[q[0] - 1][q[1] - 1];
    if (k === 's') return [L.inside ? x0 + B.a / 2 + 0.5 : x0 + B.w / 2, y - B.h / 2 - 2.4];
    if (k === 'f') return [L.inside ? x0 + B.a + (B.w - B.a) / 2 - 0.5 : x0 + B.w / 2, y - B.h / 2 - 2.4];
    return k === 'b' ? [x0 + (L.inside ? B.a / 2 + 0.5 : B.w / 2) + 8.6, y + B.h / 2 + 4.8] : [x0 + B.w + 3.4, y - 3];
  }
  function called(it) { return it.p === 'layers' ? (layersPlan(it).one ? 'The neuron' : 'The network') : it.p === 'tray' ? 'The tray' : windowPlan(it).sheets.length > 1 ? 'The sheets' : 'The sheet'; }
  // one picture in its frame, with its words under it. watch: a function that makes the frame slide, as for the flowcharts.
  // Of two shapes the page shows one
  N.picture = function (it, watch) {
    var name = it.cap || called(it), two = N.two(it), fig = h('figure', 'fc1 nn1' + (two ? ' forms' : '')), frame = h('div', 'fcpic', two ? [DRAW.window(it, 'flat'), DRAW.window(it, 'tall')] : DRAW[it.p](it));
    if (it.cap) fig.appendChild(h('figcaption', 'fctag', it.cap));
    frame.setAttribute('role', 'group');
    frame.setAttribute('aria-label', name + ', as a picture');
    fig.appendChild(frame);
    fig.appendChild(h('p', 'fcslide', 'Slide the picture sideways to see the rest of it.'));
    if (watch) watch(frame); else frame.tabIndex = 0;
    fig.appendChild(h('details', 'fold fcwords', [h('summary', '', (/[.:,?]|(\S+ ){5}/.test(name) ? 'The picture' : name) + ' in words'), h('ol', '', N.inWords(it).map(function (line) { return h('li', '', line); }))]));
    return fig;
  };
  N.draw = function (b, watch) {
    N.check(b);
    return h('div', 'fcs', b.items.map(function (it) { return N.picture(it, watch); }));
  };

  if (node) module.exports = N; else root.SSBD_NEURONS = N;
})(typeof window !== 'undefined' ? window : this);
