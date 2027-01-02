/* Logic on the marking pages: gates, circuits, truth tables, Karnaugh maps and players who act as gates, drawn from
   data. It is the site's half of code/logic_model.py and typeset/gates.typ: the same expressions, the same drawings.
   index.html loads it beside uml.js. tools/check-site.js compares its sums and its drawings with the model's.

   A block of a stem or of a model answer: { t: "gates", items: [ item, ... ] }. An item has "p" and may have "cap":
     { p: "circuit", in: ["A","B"], g: {"1": ["NOT","B"], "2": ["AND","A","1"]}, out: {"Q": "2"} }   what picture() of
        the model gives, without "at". Its options, each by the names of the wires:
          values  {"A": 1, "1": 0}   printed values           live   true: a wire that carries a 1 is drawn thick
          ask     ["1", "Q"]         a box to write in        names  {"1": "P"}  a letter for an inner wire
          hide    {"2": "X"}         a letter in place of a gate, "" an empty box     named  true: names in the gates
          broken  {"1": 0}           a wire that is stuck     words  {"A": "lid is shut"}  words at an input or an output
          layout  {"cols": {...}, "move": {...}, "spots": false}   as in place() of the model
          shapes  true: the words under the picture tell the shape of each gate and not its name, for a question that
                  asks for the name
     { p: "gate", kind: "NAND", ins: ["A","B"], out: "Q", named: true, values: {...} }   one gate by itself. Its words
          tell its shape, and its name only when the picture shows it
     { p: "truth", in: ["A","B"], cols: ["P","Q"], rows: [[0,0,1,1], ...] }   what table() and wire_table() give.
          blank: ["Q"] empties a column, cells: [[2, "P"]] single cells (rows from 0), mark: [3] sets rows on a tint,
          split: 2 halves a table of 16 rows, words: {"A": "lid"} a few words under a letter of the head
     { p: "map", side: ["A"], top: ["B","C"], rows, cols, cells, groups }   what map_picture() gives.
          blank: true empties the cells, numbers: true prints the numbers of the rows of the truth table
     { p: "players", row: [{name: "A", flag: 1}, {name: "P", sees: ["A","B"], card: "AND", flag: null}, ...] }
          human gates: a flag up is a 1, a flag down is a 0. flag: null is a box to write in

   A blank that takes an expression: a field { k: "text", a: ["A AND (B OR C)"], bool: { vars: "ABC", most: 2 } }.
   Any expression that agrees with the first right one in every row is right, in words or in signs. most: with so many
   gates at most. only: ["NAND"]: with these gates and no other. judgeTyped() says what is wrong in one sentence. */
(function (root) {
  'use strict';
  var node = typeof module !== 'undefined' && module.exports;
  var G = {};
  var KINDS = ['NOT', 'AND', 'OR', 'NAND', 'NOR', 'XOR', 'XNOR'];
  var SIGNS = { '\u00b7': 'AND', '.': 'AND', '*': 'AND', '\u2227': 'AND', '&': 'AND', '+': 'OR', '\u2228': 'OR', '|': 'OR', '\u2295': 'XOR', '^': 'XOR', '\u00ac': 'NOT', '!': 'NOT', '~': 'NOT' };
  function keys(o) { return Object.keys(o || {}); }
  function has(list, x) { return list.indexOf(x) >= 0; }
  function need(ok, say) { if (!ok) throw new Error(say); }
  function isGate(x) { return Array.isArray(x); }

  // ---------- expressions: a tree is "A", 0, 1, ["NOT", x] or ["AND", x, y, ...] ----------
  G.read = function (text, inputs) {
    var toks = [], t = String(text).toUpperCase().replace(/\u2019/g, "'"), i = 0, at = 0, ch, j, word, touch;
    function stop(say) { throw new Error(say); }
    while (i < t.length) {
      ch = t.charAt(i); touch = i > 0 && !/\s/.test(t.charAt(i - 1));
      if (/\s/.test(ch)) i += 1;
      else if (has("()'", ch)) { toks.push([ch, touch]); i += 1; }
      else if (Object.prototype.hasOwnProperty.call(SIGNS, ch)) { toks.push([SIGNS[ch], touch]); i += 1; }
      else if (ch === '0' || ch === '1') { toks.push([+ch, touch]); i += 1; }
      else if (ch >= 'A' && ch <= 'Z') {
        j = i;
        while (j < t.length && t.charAt(j) >= 'A' && t.charAt(j) <= 'Z') j += 1;
        word = t.slice(i, j);
        if (has(KINDS, word)) toks.push([word, touch]);
        else if (inputs == null ? word.length === 1 : word.split('').every(function (x) { return has(inputs, x); })) word.split('').forEach(function (x, k) { toks.push([{ i: x }, touch || k > 0]); });
        else stop('"' + word + '" is neither an input nor a gate.');
        i = j;
      } else stop('"' + ch + '" has no meaning here.');
    }
    function peek() { return at < toks.length ? toks[at][0] : null; }
    function called(k) { return k && k.i ? k.i : k; }
    function loose() { stop('"' + called(peek()) + '" is not joined to what stands before it. Is a gate missing?'); }
    function one() {
      var k = peek(), x;
      if (k === null) stop('The expression stops too early.');
      at += 1;
      if (k === 'NOT') return ['NOT', one()];
      if (k === '(') {
        x = level(0);
        if (peek() === null) stop('A bracket is not closed.');
        if (peek() !== ')') loose();
        at += 1;
      } else if (k && k.i) x = k.i;
      else if (k === 0 || k === 1) x = k;
      else stop('"' + k + '" stands where an input or a bracket should be.');
      while (peek() === "'") { at += 1; x = ['NOT', x]; }
      return x;
    }
    function touches() { var k = peek(); return at < toks.length && toks[at][1] && (k === '(' || k === 'NOT' || k === 0 || k === 1 || !!k.i); }
    function level(n) {
      var kinds = [['OR', 'NOR', 'XOR', 'XNOR'], ['AND', 'NAND']][n], parts = [n ? one() : level(1)], used = [], k, turned;
      while (has(kinds, peek()) || (n === 1 && touches())) {
        k = 'AND';
        if (has(kinds, peek())) { k = peek(); at += 1; }
        used.push(k);
        parts.push(n ? one() : level(1));
      }
      if (!used.length) return parts[0];
      turned = used.filter(function (x) { return x === 'NAND' || x === 'NOR' || x === 'XNOR'; });
      if (!turned.length && used.some(function (x) { return x !== used[0]; })) turned = ['XOR'];   // XOR beside OR: books do not agree on which comes first
      if (used.length > 1 && turned.length) stop('Put brackets round each ' + turned[0] + ', so that it is clear what belongs together.');
      if (used[0] === 'XOR') return parts.slice(1).reduce(function (x, p) { return ['XOR', x, p]; }, parts[0]);
      return [used[0]].concat(parts);
    }
    if (!toks.length) stop('There is nothing to read yet.');
    var x = level(0);
    if (at < toks.length) { if (peek() === ')') stop('A bracket is closed that was never opened.'); loose(); }
    return x;
  };
  G.tree = function (x) { return typeof x === 'string' && !/^[A-Z]$/.test(x) ? G.read(x) : x; };
  G.words = function (x) {
    x = G.tree(x);
    if (!isGate(x)) return String(x);
    if (x[0] === 'NOT') return 'NOT ' + (!isGate(x[1]) || x[1][0] === 'NOT' ? G.words(x[1]) : '(' + G.words(x[1]) + ')');
    return x.slice(1).map(function (p) { return !isGate(p) || p[0] === 'NOT' ? G.words(p) : '(' + G.words(p) + ')'; }).join(' ' + x[0] + ' ');
  };
  G.gate = function (kind, v) {
    if (kind === 'NOT') return 1 - v[0];
    var all = v.every(function (x) { return x === 1; }), any = has(v, 1);
    var r = kind === 'AND' || kind === 'NAND' ? +all : kind === 'OR' || kind === 'NOR' ? +any : v[0] ^ v[1];
    return kind === 'NAND' || kind === 'NOR' || kind === 'XNOR' ? 1 - r : r;
  };
  G.value = function (x, env) {
    x = G.tree(x);
    return typeof x === 'string' ? +env[x] : isGate(x) ? G.gate(x[0], x.slice(1).map(function (p) { return G.value(p, env); })) : x;
  };
  function list(inputs) { return typeof inputs === 'string' ? inputs.split('') : inputs; }
  G.rows = function (inputs) {                       // every combination of the inputs, counted up in binary
    var v = list(inputs), out = [], r;
    for (r = 0; r < Math.pow(2, v.length); r += 1) out.push(v.reduce(function (env, x, i) { env[x] = r >> (v.length - 1 - i) & 1; return env; }, {}));   // eslint-disable-line no-loop-func
    return out;
  };
  G.column = function (x, inputs) { x = G.tree(x); return G.rows(inputs).map(function (env) { return G.value(x, env); }); };
  G.ones = function (x, inputs) { return G.column(x, inputs).reduce(function (out, v, r) { if (v) out.push(r); return out; }, []); };
  G.inputsOf = function (x) { x = G.tree(x); var s = {}; (function go(p) { if (isGate(p)) p.slice(1).forEach(go); else if (typeof p === 'string') s[p] = 1; })(x); return Object.keys(s).sort(); };
  G.same = function (x, y, inputs) { inputs = inputs || G.inputsOf(['AND', G.tree(x), G.tree(y)]); return G.column(x, inputs).join('') === G.column(y, inputs).join(''); };
  G.gates = function (x) { x = G.tree(x); return isGate(x) ? x.slice(1).reduce(function (n, p) { return n + G.gates(p); }, x[0] === 'NOT' ? 1 : x.length - 2) : 0; };
  G.kindsIn = function (x) { x = G.tree(x); return isGate(x) ? x.slice(1).reduce(function (a, p) { return a.concat(G.kindsIn(p)); }, [x[0]]) : []; };
  G.table = function (inputs, cols) {                 // cols: [[head, expression], ...]
    return { 'in': list(inputs), cols: cols.map(function (c) { return c[0]; }), rows: G.rows(inputs).map(function (env) { return list(inputs).map(function (v) { return env[v]; }).concat(cols.map(function (c) { return G.value(c[1], env); })); }) };
  };
  function andList(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  // what somebody typed, written in words when it can be read: so the answers and the traps of a blank are kept
  G.typed = function (f, raw) { try { return G.words(G.read(raw, list(f.bool.vars))); } catch (e) { return String(raw).toUpperCase().replace(/\s+/g, ' ').trim(); } };
  // a typed expression against the field that asks for it: { ok, hint }
  G.judgeTyped = function (f, raw) {
    var x, vars = list(f.bool.vars), want = G.column(f.a[0], vars), got, r, k, env, trap;
    try { x = G.read(raw, vars); } catch (e) { return { ok: false, hint: e.message }; }
    got = G.column(x, vars);
    for (r = 0; r < want.length && got[r] === want[r]; r += 1);
    if (r < want.length) {
      trap = (f.t || []).filter(function (t) { return G.same(t.v, x, vars); })[0];
      env = G.rows(vars)[r];
      return { ok: false, hint: trap ? trap.say : 'Test one row: with ' + andList(vars.map(function (v) { return v + ' = ' + env[v]; })) + ', yours gives ' + got[r] + '. It should give ' + want[r] + '.' };
    }
    if (f.bool.only) {
      k = G.kindsIn(x).filter(function (g) { return !has(f.bool.only, g); })[0];
      if (k) return { ok: false, hint: 'Right in every row, but it uses ' + (/^[AOX]/.test(k) ? 'an ' : 'a ') + k + ' gate. Here only ' + andList(f.bool.only) + ' may be used.' };
    }
    k = G.gates(x);
    if (f.bool.most != null && k > f.bool.most) return { ok: false, hint: 'Right in every row, but it takes ' + k + ' gates. It can be done with fewer.' };
    return { ok: true, hint: null };
  };

  // ---------- circuits ----------
  G.circuit = function (x, out, inputs) {             // the circuit of an expression; a part that is written twice is built once. inputs: their order, else the alphabet
    var g = {}, made = {}, c = { 'in': inputs ? list(inputs) : G.inputsOf(x), g: g, out: {} };
    need(c['in'].slice().sort().join() === G.inputsOf(x).slice().sort().join(), 'the inputs ' + c['in'] + ' are not those of the expression');
    c.out[out || 'Q'] = (function build(p) {
      if (!isGate(p)) { need(typeof p === 'string', 'a circuit has no input that is always 0 or always 1'); return p; }
      var key = JSON.stringify(p), src, name;
      if (made[key]) return made[key];
      src = p.slice(1).map(build); name = String(keys(g).length + 1);
      g[name] = [p[0]].concat(src); made[key] = name;
      return name;
    })(G.tree(x));
    return c;
  };
  // The names of the gates in an order that can be worked out. An object in JavaScript lists names that are numbers
  // by their size, so the order does not hang on how the data was written: the model's check() sorts in the same way.
  G.order = function (c) {
    var names = c['in'].concat(keys(c.g)), done = {}, out = [], fed = {}, left = keys(c.g), ready;
    need(names.length === names.filter(function (n, i) { return names.indexOf(n) === i; }).length, 'two wires have one name');
    left.forEach(function (n) {
      var g = c.g[n], k = g.length - 1;
      need(has(KINDS, g[0]), 'gate ' + n + ': there is no gate ' + g[0]);
      need(g[0] === 'NOT' ? k === 1 : k === 2 || ((k === 3 || k === 4) && g[0] !== 'XOR' && g[0] !== 'XNOR'), 'gate ' + n + ': ' + g[0] + ' with ' + k + ' inputs');
      g.slice(1).forEach(function (s) { need(has(names, s), 'gate ' + n + ': there is no wire ' + s); fed[s] = 1; });
    });
    c['in'].forEach(function (n) { done[n] = 1; });
    while (left.length) {
      ready = left.filter(function (n) { return c.g[n].slice(1).every(function (s) { return done[s]; }); });   // eslint-disable-line no-loop-func
      need(ready.length, 'the circuit runs in a ring');
      ready.forEach(function (n) { done[n] = 1; out.push(n); });   // eslint-disable-line no-loop-func
      left = left.filter(function (n) { return !done[n]; });   // eslint-disable-line no-loop-func
    }
    keys(c.out).forEach(function (q) { need(has(names, c.out[q]) && !has(names, q), 'the output ' + q); fed[c.out[q]] = 1; });
    names.forEach(function (n) { need(fed[n], 'nothing takes ' + n); });
    return out;
  };
  G.run = function (c, env, stuck, swap) {            // the value on every wire
    var w = {}; stuck = stuck || {}; swap = swap || {};
    c['in'].forEach(function (v) { w[v] = v in stuck ? stuck[v] : +env[v]; });
    G.order(c).forEach(function (n) { var g = c.g[n]; w[n] = n in stuck ? stuck[n] : G.gate(swap[n] || g[0], g.slice(1).map(function (s) { return w[s]; })); });
    keys(c.out).forEach(function (q) { w[q] = w[c.out[q]]; });
    return w;
  };
  G.treeOf = function (c, wire) {
    wire = c.out[wire] || wire;
    return has(c['in'], wire) ? wire : [c.g[wire][0]].concat(c.g[wire].slice(1).map(function (s) { return G.treeOf(c, s); }));
  };
  G.wireTable = function (c, inner, names, stuck, swap) {
    var cols = (inner || []).concat(keys(c.out));
    return { 'in': c['in'], cols: cols.map(function (w) { return names && names[w] || w; }), rows: G.rows(c['in']).map(function (env) { var w = G.run(c, env, stuck, swap); return c['in'].map(function (v) { return env[v]; }).concat(cols.map(function (k) { return w[k]; })); }) };
  };

  // ---------- where the parts of a drawing go, in millimetres: place() of the model, step for step ----------
  var BODY = 9.2, ROUND = 1.7, CURVE = 1.3, TALL = { 1: 6.6, 2: 8, 3: 11.6, 4: 15.4 }, PIN = { 1: [0], 2: [-2.1, 2.1], 3: [-3.9, 0, 3.9], 4: [-5.7, -1.9, 1.9, 5.7] };
  var TRIANGLE = 6, APART = 7.8, LABEL = 5, SPOT = 6.2, NO_SPOT = 1.8, TRACK = 2.2, LEAD = 2.4, AIR = 1, NEAR = 1, ROW = 3.8;
  var TRIES = [2.0, 3.1, 4.2, 5.3, 2.6, 3.7, 4.8, 6.4, 7.5, 5.8, 8.6, 9.7];
  G.sizeOf = function (kind, n) {
    if (kind === 'NOT') return [TRIANGLE + ROUND, TALL[1]];
    return [BODY + (kind === 'NAND' || kind === 'NOR' || kind === 'XNOR' ? ROUND : 0) + (kind === 'XOR' || kind === 'XNOR' ? CURVE : 0), TALL[n]];
  };
  function reach(kind, n, i) { var t; if (kind === 'AND' || kind === 'NAND' || kind === 'NOT') return 0; t = (1 - 2 * PIN[n][i] / TALL[n]) / 2; return 2 * t * (1 - t) * 2.6; }
  function near(a, b, d) { return Math.abs(a - b) < d; }
  function by(f) { return function (a, b) { var x = f(a), y = f(b), i; for (i = 0; i < x.length; i += 1) if (x[i] !== y[i]) return x[i] < y[i] ? -1 : 1; return 0; }; }
  function orders(a) {                                // every order of a list, in the order of Python's permutations
    if (a.length < 2) return [a];
    return a.reduce(function (out, x, i) { return out.concat(orders(a.slice(0, i).concat(a.slice(i + 1))).map(function (r) { return [x].concat(r); })); }, []);
  }
  G.place = function (c) {
    var o = c.layout || {}, sound = null, p, i;
    for (i = 0; i < TRIES.length; i += 1) {
      p = placeWith(c, o.spots !== false, o.cols || {}, o.move || {}, TRIES[i]);
      if (!G.flaws(p).length) {
        sound = sound || p;
        if (!keys(p.wires).some(function (s) { return p.wires[s].some(function (q) { return q[0][0] === q[1][0] && Math.abs(q[0][1] - q[1][1]) < 1.3; }); })) return p;   // eslint-disable-line no-loop-func
      }
    }
    return sound || p;
  };
  function placeWith(c, spots, cols, move, air) {
    var order = G.order(c), g = {}, last = 0, lines = [], seen = {}, here = 0, at = {}, pins = {}, height = {}, outs = [], wantUp = {}, flat = {}, track = {}, k;
    function isIn(s) { return has(c['in'], s); }
    order.forEach(function (n) {
      var src = c.g[n].slice(1), size = G.sizeOf(c.g[n][0], src.length);
      g[n] = { kind: c.g[n][0], src: src, w: size[0], h: size[1], col: Math.max.apply(null, src.map(function (s) { return 1 + (g[s] ? g[s].col : 0); }).concat([cols[n] || 1])) };
      last = Math.max(last, g[n].col);
    });
    // 1. heights
    function visit(n) {
      var q = g[n], before = null, pin = PIN[q.src.length], own, far, first;
      seen[n] = 1;
      q.src.forEach(function (s, i) {
        var leaf = isIn(s);
        if (leaf) {
          if (lines.length) here += before === 'leaf' ? pin[i] - pin[i - 1] : APART;
          lines.push([s, n, i, here]);
        } else if (!seen[s]) visit(s);
        before = leaf ? 'leaf' : 'gate';
      });
      own = lines.filter(function (l) { return l[1] === n; }).map(function (l) { return [l[3], l[2]]; });
      far = q.src.filter(function (s) { return g[s] && g[s].y != null; }).map(function (s) { return g[s].y; });
      if (q.src.length === 1) q.y = own.length ? own[0][0] : far[0];
      else if (own.length) { first = isIn(q.src[0]) ? own[0] : own[own.length - 1]; q.y = first[0] - pin[first[1]]; }
      else q.y = far.reduce(function (a, b) { return a + b; }, 0) / far.length;
    }
    keys(c.out).forEach(function (q) {
      var s = c.out[q];
      if (g[s]) { if (!seen[s]) visit(s); } else { here += lines.length ? APART : 0; lines.push([s, null, 0, here]); }
    });
    for (k = 1; k <= last; k += 1) {
      order.filter(function (n) { return g[n].col === k; }).sort(by(function (n) { return [g[n].y, order.indexOf(n)]; })).forEach(function (b, i, col) {   // eslint-disable-line no-loop-func
        var a = col[i - 1], gap;
        if (!i) return;
        gap = (g[a].h + g[b].h) / 2 + air;
        if (g[b].y - g[a].y < gap) g[b].y = g[a].y + gap;
      });
    }
    keys(move).forEach(function (n) { g[n].y += move[n]; });
    lines.forEach(function (l) { if (!(l[0] in at)) at[l[0]] = l[1] === null ? l[3] : g[l[1]].y + PIN[g[l[1]].src.length][l[2]]; });
    keys(at).sort(by(function (s) { return [at[s], c['in'].indexOf(s)]; })).forEach(function (b, i, all) { var a = all[i - 1]; if (i && at[b] - at[a] < ROW) at[b] = at[a] + ROW + 0.6; });
    // 2. every line from a source to a pin
    order.forEach(function (n) { g[n].src.forEach(function (s, i) { (pins[s] = pins[s] || []).push([g[n].col, g[n].y + PIN[g[n].src.length][i], n, i]); }); });
    keys(c.out).forEach(function (q) { var s = c.out[q]; (pins[s] = pins[s] || []).push([last + 1, null, q, 0]); });
    function start(s) { return isIn(s) ? at[s] : g[s].y; }
    function home(s) { return isIn(s) ? 0 : g[s].col; }
    keys(c.out).forEach(function (q) { var y = start(c.out[q]); while (outs.some(function (t) { return near(y, t, 3.6); })) y += 3.8; outs.push(y); height[q] = y; });   // eslint-disable-line no-loop-func
    function free(y, a, b) { return order.every(function (n) { var q = g[n]; return !(a <= q.col && q.col <= b) || Math.abs(y - q.y) >= q.h / 2 + AIR - 0.001; }); }
    function up(gap, s, ys) { wantUp[gap] = wantUp[gap] || {}; wantUp[gap][s] = (wantUp[gap][s] || []).concat(ys.filter(function (y) { return !has(wantUp[gap][s] || [], y); })); }
    c['in'].concat(order).forEach(function (s) {
      var h0 = home(s), y0 = start(s);
      flat[s] = [];
      pins[s].forEach(function (q) {
        var col = q[0], y = q[1] === null ? height[q[2]] : q[1], a = h0 + 1, b = col - 1, lanes, lane;
        if (near(y, y0, 0.005) && free(y0, a, b)) { flat[s].push([h0, col, y0, q[2], q[3]]); return; }
        if (free(y, a, b)) { up(h0, s, [y0, y]); flat[s].push([h0, col, y, q[2], q[3]]); return; }
        if (free(y0, a, b)) { up(col - 1, s, [y0, y]); flat[s].push([h0, col, y, q[2], q[3], y0]); return; }
        lanes = [];
        order.forEach(function (n) { var r = g[n]; if (a <= r.col && r.col <= b) [-1, 1].forEach(function (d) { var v = Math.floor((r.y + d * (r.h / 2 + AIR + 0.6)) * 1000 + 0.5) / 1000; if (!has(lanes, v)) lanes.push(v); }); });
        lane = lanes.sort(by(function (t) { return [Math.abs(t - y0) + Math.abs(t - y), t]; })).filter(function (t) { return free(t, a, b); })[0];
        up(h0, s, [y0, lane]); up(col - 1, s, [lane, y]);
        flat[s].push([h0, col, y, q[2], q[3], lane]);
      });
    });
    // 3. the order of the upright wires in a gap
    function arrives(s, gap, y) { return (home(s) === gap && near(y, start(s), 0.005)) || flat[s].some(function (f) { return f.length === 6 && f[1] - 1 === gap && home(s) < gap && near(y, f[5], 0.005); }); }
    function leaves(s, gap, y) {
      return flat[s].some(function (f) { return near(y, f[2], 0.005) && ((f.length === 5 && home(s) === gap) || (f.length === 6 && f[1] - 1 === gap)); }) ||
        flat[s].some(function (f) { return f.length === 6 && home(s) === gap && f[1] - 1 !== gap && near(y, f[5], 0.005); });
    }
    keys(wantUp).forEach(function (gapName) {
      var gap = +gapName, ups = wantUp[gapName], names = keys(ups).sort(by(function (s) { return [Math.min.apply(null, ups[s]), s]; })), least = Infinity, pick = names;
      if (names.length <= 6) orders(names).forEach(function (p) {
        var bad = 0;
        p.forEach(function (s, i) { p.forEach(function (t, j) {
          if (s === t) return;
          var lo = Math.min.apply(null, ups[t]), hi = Math.max.apply(null, ups[t]);
          ups[s].forEach(function (y) { if ((arrives(s, gap, y) && j < i) || (leaves(s, gap, y) && j > i)) bad += near(y, lo, NEAR) || near(y, hi, NEAR) ? 100 : lo < y && y < hi ? 1 : 0; });
        }); });
        if (bad < least) { least = bad; pick = p; }
      });
      track[gapName] = pick;
    });
    // 4. from heights and orders to millimetres
    var x = LABEL, left = {}, tx = {}, end, runs = {}, wires = {}, dots = [], cross = [], low = -Infinity, top = Infinity, dy, out;
    function r2(v) { return Math.floor(v * 100 + 0.5) / 100; }
    for (k = 0; k <= last; k += 1) {
      if (k) { left[k] = x; x += Math.max.apply(null, order.filter(function (n) { return g[n].col === k; }).map(function (n) { return g[n].w; })); }   // eslint-disable-line no-loop-func
      x += spots ? SPOT : NO_SPOT;
      (track[k] || []).forEach(function (s, i) { tx[k + ' ' + s] = x + i * TRACK; });   // eslint-disable-line no-loop-func
      x += Math.max((track[k] || []).length - 1, 0) * TRACK + ((track[k] || []).length || k < last ? LEAD : 1.2);
    }
    end = x;
    function tip(s) { return isIn(s) ? LABEL : left[g[s].col] + g[s].w; }
    keys(flat).forEach(function (s) {
      var x0 = tip(s), h0 = home(s), y0 = start(s), segs = [];
      flat[s].forEach(function (f) {
        var col = f[1], y = f[2], n = f[3], xe = n in c.out ? end : left[col] + reach(g[n].kind, g[n].src.length, f[4]), a = tx[h0 + ' ' + s], b = tx[col - 1 + ' ' + s], pts;
        if (f.length === 5 && near(y, y0, 0.005)) pts = [[x0, y0], [xe, y0]];
        else if (f.length === 5) pts = [[x0, y0], [a, y0], [a, y], [xe, y]];
        else if (near(f[5], y0, 0.005)) pts = [[x0, y0], [b, y0], [b, y], [xe, y]];
        else pts = [[x0, y0], [a, y0], [a, f[5]], [b, f[5]], [b, y], [xe, y]];
        pts.forEach(function (q, i) { if (i && (q[0] !== pts[i - 1][0] || q[1] !== pts[i - 1][1])) segs.push([pts[i - 1], q]); });
        pts.forEach(function (q) { low = Math.max(low, q[1]); top = Math.min(top, q[1]); });
      });
      runs[s] = join(segs);
    });
    keys(runs).forEach(function (s) {
      var met = {};
      runs[s].forEach(function (q) { q.forEach(function (e) { met[e[0] + ' ' + e[1]] = e; }); });
      keys(met).map(function (m) { return met[m]; }).sort(by(function (e) { return e; })).forEach(function (e) { if (runs[s].reduce(function (n, q) { return n + arms(q[0], q[1], e); }, 0) >= 3) dots.push(e); });
      runs[s].forEach(function (q) { keys(runs).forEach(function (t) { runs[t].forEach(function (r) {
        if (s !== t && q[0][0] === q[1][0] && r[0][1] === r[1][1] && Math.min(q[0][1], q[1][1]) < r[0][1] - 0.005 && r[0][1] + 0.005 < Math.max(q[0][1], q[1][1]) && Math.min(r[0][0], r[1][0]) + 0.005 < q[0][0] && q[0][0] < Math.max(r[0][0], r[1][0]) - 0.005) cross.push([q[0][0], r[0][1]]);
      }); }); });
    });
    keys(at).forEach(function (v) { top = Math.min(top, at[v] - 2.2); low = Math.max(low, at[v] + 2.2); });
    order.forEach(function (n) { top = Math.min(top, g[n].y - g[n].h / 2); low = Math.max(low, g[n].y + g[n].h / 2); });
    keys(height).forEach(function (q) { top = Math.min(top, height[q] - 2.2); low = Math.max(low, height[q] + 2.2); });
    dy = -top + 0.4;
    function pt(q) { return [r2(q[0]), r2(q[1] + dy)]; }
    out = { w: r2(end + LABEL), h: r2(low - top + 0.8), 'in': {}, out: {}, g: {}, wires: wires, dots: dots.map(pt), cross: [], spots: {} };
    c['in'].forEach(function (v) { out['in'][v] = [r2(LABEL), r2(at[v] + dy)]; });
    keys(c.out).forEach(function (q) { out.out[q] = [r2(end), r2(height[q] + dy)]; });
    order.forEach(function (n) { var q = g[n]; out.g[n] = { kind: q.kind, n: q.src.length, x: r2(left[q.col]), y: r2(q.y + dy), w: r2(q.w), h: r2(q.h) }; });
    keys(runs).forEach(function (s) { wires[s] = runs[s].map(function (q) { return q.map(pt); }); out.spots[s] = [r2(tip(s) + (spots ? SPOT / 2 : 0.9)), r2(start(s) + dy)]; });
    cross.map(pt).sort(by(function (e) { return e; })).forEach(function (e, i, all) { if (!i || e[0] !== all[i - 1][0] || e[1] !== all[i - 1][1]) out.cross.push(e); });
    return out;
  }
  function join(segs) {                               // joins the pieces of one wire that lie on each other
    var out = [];
    [false, true].forEach(function (upright) {
      var k = upright ? 0 : 1, rows = {};
      segs.forEach(function (q) {
        var a = q[0], b = q[1], key;
        if ((a[0] === b[0]) !== upright) return;
        if (by(function (e) { return e; })(a, b) > 0) { key = a; a = b; b = key; }
        key = a[k].toFixed(4);
        (rows[key] = rows[key] || []).push([a, b]);
      });
      keys(rows).sort(function (a, b) { return a - b; }).forEach(function (key) {
        var some = rows[key].sort(by(function (q) { return [q[0][0], q[0][1], q[1][0], q[1][1]]; })), now = some[0];
        some.slice(1).forEach(function (q) {
          if (q[0][1 - k] <= now[1][1 - k] + 1e-9) now = [now[0], q[1][1 - k] > now[1][1 - k] ? q[1] : now[1]];
          else { out.push(now); now = q; }
        });
        out.push(now);
      });
    });
    return out;
  }
  function arms(a, b, p) {                            // in how many directions the piece a to b leaves the point p
    var k = a[0] === b[0] && a[0] === p[0] ? 1 : a[1] === b[1] && a[1] === p[1] ? 0 : -1, lo, hi;
    if (k < 0) return 0;
    lo = Math.min(a[k], b[k]); hi = Math.max(a[k], b[k]);
    return p[k] < lo - 1e-9 || p[k] > hi + 1e-9 ? 0 : (p[k] > lo + 1e-9 ? 1 : 0) + (p[k] < hi - 1e-9 ? 1 : 0);
  }
  G.flaws = function (p) {                            // wires that lie on each other or run through a gate, gates that touch
    var bad = [], flat = [], names = keys(p.g);
    keys(p.wires).forEach(function (s) { p.wires[s].forEach(function (q) { flat.push([s, q[0], q[1]]); }); });
    flat.forEach(function (u, i) { flat.slice(i + 1).forEach(function (v) {
      if (u[0] === v[0]) return;
      [0, 1].forEach(function (k) {
        var a = u[1], b = u[2], d = v[1], e = v[2];
        if (a[k] === b[k] && d[k] === e[k] && Math.abs(a[k] - d[k]) < 0.8 &&
          Math.min(Math.max(a[1 - k], b[1 - k]), Math.max(d[1 - k], e[1 - k])) - Math.max(Math.min(a[1 - k], b[1 - k]), Math.min(d[1 - k], e[1 - k])) > 0.05) bad.push('the wires ' + u[0] + ' and ' + v[0] + ' lie on each other');
      });
    }); });
    flat.forEach(function (u) { names.forEach(function (n) {
      var q = p.g[n], a = u[1], b = u[2];
      if (Math.max(a[0], b[0]) > q.x + 1.9 && Math.min(a[0], b[0]) < q.x + q.w - 0.05 && Math.max(a[1], b[1]) > q.y - q.h / 2 + 0.05 && Math.min(a[1], b[1]) < q.y + q.h / 2 - 0.05) bad.push('the wire ' + u[0] + ' runs through gate ' + n);
    }); });
    p.dots.forEach(function (d) { if (p.cross.some(function (x) { return x[0] === d[0] && x[1] === d[1]; })) bad.push('a dot stands where two wires only cross'); });
    names.forEach(function (m, i) { names.slice(i + 1).forEach(function (n) {
      var a = p.g[m], b = p.g[n];
      if (a.x < b.x + b.w && b.x < a.x + a.w && Math.abs(a.y - b.y) < (a.h + b.h) / 2 + 0.5) bad.push('the gates ' + m + ' and ' + n + ' touch');
    }); });
    return bad;
  };

  // ---------- Karnaugh maps ----------
  var GRAY = { 1: ['0', '1'], 2: ['00', '01', '11', '10'] };
  G.kmap = function (inputs, on, side) {
    var v = list(inputs), n = v.length, k = side || Math.floor(n / 2);
    need(n >= 2 && n <= 4 && GRAY[k] && GRAY[n - k], 'a map has 2, 3 or 4 inputs, at most two at the side and at most two on top');
    return { side: v.slice(0, k), top: v.slice(k), rows: GRAY[k], cols: GRAY[n - k], cells: GRAY[k].map(function (r) { return GRAY[n - k].map(function (c) { var no = parseInt(r + c, 2); return [no, +has(on, no)]; }); }) };
  };
  function up1(a, b) { return a - b; }
  function within(a, b) { return a.every(function (x) { return has(b, x); }); }
  function union(lists) { var s = {}; lists.forEach(function (l) { l.forEach(function (x) { s[x] = 1; }); }); return keys(s).map(Number).sort(up1); }
  function combos(a, k) { if (!k) return [[]]; return a.reduce(function (out, x, i) { return out.concat(combos(a.slice(i + 1), k - 1).map(function (r) { return [x].concat(r); })); }, []); }
  G.cellsOf = function (inputs, term) { return G.rows(inputs).reduce(function (out, env, r) { if (keys(term).every(function (v) { return env[v] === term[v]; })) out.push(r); return out; }, []); };
  G.termOf = function (inputs, group) {               // the product that a group stands for, or null when the cells are no group
    var all = G.rows(inputs), term = {};
    list(inputs).forEach(function (v) { if (group.every(function (r) { return all[r][v] === all[group[0]][v]; })) term[v] = all[group[0]][v]; });
    return G.cellsOf(inputs, term).join() === union([group]).join() ? term : null;
  };
  G.groupsOf = function (inputs, on) {                // every group of 1s that cannot be made larger, the largest first
    var v = list(inputs), found = [], size;
    function look(some) {
      var r, term, g;
      for (r = 0; r < Math.pow(2, some.length); r += 1) {
        term = {}; some.forEach(function (x, i) { term[x] = r >> (some.length - 1 - i) & 1; });   // eslint-disable-line no-loop-func
        g = G.cellsOf(v, term);
        if (within(g, on) && !found.some(function (h) { return within(g, h); })) found.push(g);   // eslint-disable-line no-loop-func
      }
    }
    for (size = 0; size <= v.length; size += 1) combos(v, size).forEach(look);
    return found.sort(by(function (g) { return [-g.length].concat(g); }));
  };
  function cells(some) { return some.reduce(function (n, g) { return n + g.length; }, 0); }
  G.best = function (inputs, on) {                    // every best grouping: the fewest groups, and among those the largest
    var large, k, fit, most;
    on = union([on]);
    if (!on.length) return [[]];
    large = G.groupsOf(inputs, on);
    for (k = 1; k <= large.length; k += 1) {
      fit = combos(large, k).filter(function (some) { return union(some).length === on.length; });   // eslint-disable-line no-loop-func
      if (fit.length) { most = Math.max.apply(null, fit.map(cells)); return fit.filter(function (some) { return cells(some) === most; }); }   // eslint-disable-line no-loop-func
    }
    return [];
  };
  G.product = function (term, inputs) {
    var parts = list(inputs).filter(function (v) { return v in term; }).map(function (v) { return term[v] ? v : ['NOT', v]; });
    return !parts.length ? 1 : parts.length === 1 ? parts[0] : ['AND'].concat(parts);
  };
  G.simplest = function (inputs, on) {                // the simplest sums of products, one for every best grouping
    var v = list(inputs);
    return G.best(v, on).map(function (some) {
      var terms = some.map(function (g) { return G.termOf(v, g); }).sort(by(function (t) { return v.reduce(function (out, x) { return out.concat(x in t ? [0, 1 - t[x]] : [1, 0]); }, []); }));
      var parts = terms.map(function (t) { return G.product(t, v); });
      return !parts.length ? 0 : parts.length === 1 ? parts[0] : ['OR'].concat(parts);
    });
  };
  G.pieces = function (m, group) {                    // the boxes of a group: [first row, last row, first column, last column, open sides]
    var rs = [], cs = [];
    m.cells.forEach(function (row, r) { row.forEach(function (cell, k) { if (has(group, cell[0])) { rs.push(r); cs.push(k); } }); });
    function parts(used, low, high) {
      var u = union([used]), cut;
      for (cut = 1; cut < u.length && u[cut] === u[cut - 1] + 1; cut += 1);
      return cut >= u.length ? [[u[0], u[u.length - 1], []]] : [[u[0], u[cut - 1], [low]], [u[cut], u[u.length - 1], [high]]];
    }
    return parts(rs, 'top', 'bottom').reduce(function (out, a) { return out.concat(parts(cs, 'left', 'right').map(function (b) { return [a[0], a[1], b[0], b[1], a[2].concat(b[2])]; })); }, []);
  };
  G.goesOver = function (m, group) { return G.pieces(m, group).some(function (p) { return p[4].length > 0; }); };
  G.judge = function (inputs, on, groups, side) {     // what is wrong with somebody's groups; see judge() of the model for the kinds
    var m = G.kmap(inputs, on, side), out = [], large = G.groupsOf(inputs, on), sound = [], left, good;
    groups.forEach(function (g, i) {
      var c = union([g]), zero = c.filter(function (r) { return !has(on, r); }), more, flat;
      if (zero.length) { out.push({ what: 'holds a 0', group: i, cells: zero }); return; }
      if (!has([1, 2, 4, 8, 16], c.length)) { out.push({ what: 'size', group: i, cells: c }); return; }
      if (!G.termOf(inputs, c)) { out.push({ what: 'shape', group: i, cells: c }); return; }
      sound.push(i);
      more = large.filter(function (h) { return h.length > c.length && within(c, h); });
      flat = more.filter(function (h) { return !G.goesOver(m, h); });
      if (more.length) out.push({ what: flat.length ? 'larger' : 'over an edge', group: i, cells: (flat.length ? flat : more)[0] });
    });
    sound.forEach(function (i) {
      var others = union(sound.filter(function (j) { return j !== i; }).map(function (j) { return groups[j]; }));
      if (within(groups[i], others) && !out.some(function (f) { return f.group === i; })) out.push({ what: 'not needed', group: i, cells: union([groups[i]]) });
    });
    left = union([on]).filter(function (r) { return !sound.some(function (i) { return has(groups[i], r); }); });
    if (left.length) out.push({ what: 'left out', group: null, cells: left });
    if (!out.length) {
      good = G.best(inputs, on);
      if (groups.length > good[0].length || cells(groups.map(function (g) { return union([g]); })) < cells(good[0])) out.push({ what: 'more than needed', group: null, cells: [] });
    }
    return out;
  };

  // ---------- what the data must hold: tools/check-site.js calls this for every block ----------
  var OPTIONS = ['values', 'live', 'ask', 'names', 'hide', 'broken', 'words', 'named', 'shapes', 'layout'];
  G.check = function (b) {
    need(b && b.t === 'gates' && Array.isArray(b.items) && b.items.length, 'a block of logic without items');
    b.items.forEach(function (it) {
      var wires, heads, seen = {};
      function bit(v) { return v === 0 || v === 1; }
      if (it.p === 'circuit') {
        G.order(it);
        wires = it['in'].concat(keys(it.g), keys(it.out));
        keys(it).forEach(function (k) { need(has(['p', 'cap', 'in', 'g', 'out'].concat(OPTIONS), k), 'a circuit has no option "' + k + '"'); });
        ['values', 'names', 'broken', 'words'].forEach(function (k) { keys(it[k]).forEach(function (w) { need(has(wires, w), k + ': there is no wire ' + w); need(k === 'names' || k === 'words' ? it[k][w] : bit(it[k][w]), k + ': ' + w); }); });
        keys(it.hide).forEach(function (w) { need(it.g[w], 'hide: there is no gate ' + w); });
        (it.ask || []).forEach(function (w) { need(has(wires, w), 'ask: there is no wire ' + w); });
        need(!G.flaws(G.place(it)).length, 'the drawing has a flaw: ' + G.flaws(G.place(it))[0]);
      } else if (it.p === 'gate') {
        need(has(KINDS, it.kind) && (!it.ins || it.kind === 'NOT' ? (it.ins || [1]).length === 1 : it.ins.length >= 2 && it.ins.length <= 4), 'a gate ' + it.kind);
        keys(it.values).forEach(function (w) { need(bit(it.values[w]), 'values: ' + w); });
      } else if (it.p === 'truth') {
        heads = it['in'].concat(it.cols);
        need(it.cols.length && it.rows.length === Math.pow(2, it['in'].length), 'a truth table of ' + it['in'].length + ' inputs with ' + it.rows.length + ' rows');
        it.rows.forEach(function (r, i) { need(r.length === heads.length && r.every(bit) && parseInt(r.slice(0, it['in'].length).join(''), 2) === i, 'row ' + i + ' of a truth table'); });
        if (it.blank !== 'all') (it.blank || []).forEach(function (x) { need(has(heads, x), 'blank: there is no column ' + x); });
        (it.cells || []).forEach(function (x) { need(it.rows[x[0]] && has(heads, x[1]), 'cells: ' + x); });
        (it.mark || []).forEach(function (r) { need(it.rows[r], 'mark: there is no row ' + r); });
      } else if (it.p === 'map') {
        need(it.cells.length === it.rows.length && it.cells.every(function (r, i) { return r.length === it.cols.length && r.every(function (c, k) { return bit(c[1]) && c[0] === parseInt(it.rows[i] + it.cols[k], 2); }); }), 'the cells of a map');
        need(it.rows.join() === GRAY[it.side.length].join() && it.cols.join() === GRAY[it.top.length].join(), 'the order of the labels of a map');
        (it.groups || []).forEach(function (g) { need(g.cells.length && G.termOf(it.side.concat(it.top), g.cells), 'a group that is not one block'); });
      } else if (it.p === 'players') {
        it.row.forEach(function (q) { need(q.name && !seen[q.name] && (q.flag == null || bit(q.flag)), 'a player ' + q.name); seen[q.name] = 1; });
        it.row.forEach(function (q) { (q.sees || []).forEach(function (s) { need(seen[s] && s !== q.name, q.name + ' watches ' + s); }); });
      } else need(false, 'there is no picture "' + it.p + '"');
    });
    return true;
  };

  // ---------- the same thing in words ----------
  function a(kind) { return (/^[AOX]/.test(kind) ? 'an ' : 'a ') + kind; }
  function capital(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
  function look(kind) {
    var round = kind === 'NAND' || kind === 'NOR' || kind === 'XNOR' ? ', with a small circle at its tip' : '';
    return kind === 'NOT' ? 'a triangle with a small circle at its tip' : (kind === 'AND' || kind === 'NAND' ? 'a shape like a D' : kind === 'OR' || kind === 'NOR' ? 'a shape with a curved back and a pointed front' : 'a shape with a curved back, a second curve behind it and a pointed front') + round;
  }
  function nameOf(it, s) { return has(it['in'], s) ? s : it.names && it.names[s] ? it.names[s] : 'gate ' + s; }
  G.label = function (it) {
    if (it.p === 'circuit') return 'A circuit of ' + (keys(it.g).length === 1 ? 'one gate' : keys(it.g).length + ' gates') + ', from ' + andList(it['in']) + ' to ' + andList(keys(it.out));
    if (it.p === 'gate') return it.named ? capital(a(it.kind)) + ' gate' : 'The shape of a gate';
    if (it.p === 'map') return 'A Karnaugh map of ' + andList(it.side.concat(it.top));
    return it.p === 'players' ? 'A row of players with flags: ' + andList(it.row.map(function (q) { return q.name; })) : 'A truth table';
  };
  G.inWords = function (it) {
    var out = [], given, n;
    if (it.p === 'gate') {
      out.push(capital(look(it.kind)) + '.' + (it.named ? ' It is marked ' + it.kind + '.' : '') + ' ' + andList(it.ins || ['A', 'B'].slice(0, it.kind === 'NOT' ? 1 : 2)) + (it.kind === 'NOT' ? ' leads' : ' lead') + ' in, and ' + (it.out || 'Q') + ' leads out.');
      keys(it.values).forEach(function (w) { out.push(w + ' is ' + it.values[w] + '.'); });
      return out;
    }
    if (it.p === 'circuit') {
      keys(it.words).forEach(function (w) { out.push(w + ' means: ' + it.words[w] + '.'); });
      G.order(it).forEach(function (g) {
        var h = it.hide || {}, src = it.g[g].slice(1), by_ = it.names && it.names[g];
        var twice = src.length === 2 && src[0] === src[1];
        out.push(capital(g in h ? h[g] ? 'gate ' + g + ' is hidden: a box with the letter ' + h[g] + ' stands for it. It' : 'gate ' + g + ' is left out: an empty box stands for it. It' : 'gate ' + g + ' is ' + (it.shapes ? look(it.g[g][0]) : a(it.g[g][0]) + ' gate') + '. It') +
          ' takes ' + (twice ? nameOf(it, src[0]) + ' on both inputs' : andList(src.map(function (s) { return nameOf(it, s); }))) + (by_ ? ', and its output is called ' + by_ : '') + '.');
      });
      keys(it.out).forEach(function (q) { var s = it.out[q]; out.push(q + ' is the output of ' + (has(it['in'], s) ? 'the line ' + s : 'gate ' + s) + '.'); });
      keys(it.broken).forEach(function (w) { out.push('The wire ' + (has(it['in'], w) ? 'from ' + w : 'behind gate ' + w) + ' is broken: it always carries ' + it.broken[w] + '.'); });
      given = keys(it.values).filter(function (w) { return !has(keys(it.out), w) || !(it.out[w] in it.values); });
      if (given.length) out.push('Values: ' + given.map(function (w) { return nameOf(it, w in it.g || has(it['in'], w) ? w : it.out[w]) + ' = ' + it.values[w]; }).join(', ') + '.');
      given = (it.ask || []).filter(function (w) { return !(w in (it.values || {})); });
      if (given.length) out.push((given.length === 1 ? 'An empty box stands' : 'Empty boxes stand') + ' at ' + andList(given.map(function (w) { return w in it.out ? w : nameOf(it, w); })) + '.');
      return out;
    }
    if (it.p === 'map') {
      n = it.side.join(''); given = it.top.join('');
      out.push(n + ' stands at the side, and ' + given + ' on top.');
      if (it.blank) out.push('The cells are empty.');
      else it.cells.forEach(function (r, i) { out.push('Row ' + n + ' = ' + it.rows[i] + ': ' + r.map(function (c, k) { return it.cols[k] + ' holds ' + c[1]; }).join(', ') + '.'); });
      (it.groups || []).forEach(function (g, i) {
        out.push((it.groups.length > 1 ? 'Group ' + (g.tag || i + 1) : 'One group') + ' holds ' + (g.cells.length === 1 ? 'the cell ' : 'the ' + g.cells.length + ' cells ') +
          andList(g.cells.map(function (no) { var at; it.cells.forEach(function (r, j) { r.forEach(function (c, k) { if (c[0] === no) at = n + ' = ' + it.rows[j] + ' with ' + given + ' = ' + it.cols[k]; }); }); return at; })) + '.' + (G.goesOver(it, g.cells) ? ' It goes over the edge of the map.' : ''));
      });
      return out;
    }
    if (it.p === 'players') return it.row.map(function (q) {
      var sees = q.sees && q.sees.length;
      return q.name + (sees ? ' watches ' + andList(q.sees) + (q.card ? ', wears the card ' + q.card : q.card === '' ? ', wears an empty card' : '') + ', and' : '') +
        (q.flag == null ? ' has an empty box for the flag.' : ' holds the flag ' + (q.flag ? 'up: 1.' : 'down: 0.'));
    });
    return [];
  };

  // ---------- drawing, in a browser only. Sizes are millimetres of the printed page: SCALE pixels to each where there
  // is room, and no less than FLOOR, where the smallest word is 9 px (TIGHT for the word NOT inside its triangle); a
  // picture that is still too wide slides ----------
  var SCALE = 5.2, FLOOR = 3.65, TIGHT = 4.75, NS = 'http://www.w3.org/2000/svg';
  function f(v) { return String(Math.round(v * 100) / 100); }
  function h(tag, cls, kids) {
    var e = root.document.createElement(tag);
    if (cls) e.className = cls;
    [].concat(kids == null ? [] : kids).forEach(function (k) { if (k != null) e.appendChild(typeof k === 'string' ? root.document.createTextNode(k) : k); });
    return e;
  }
  function pen(pic, down) {                           // the few marks that every drawing is made of. down: everything stands this much lower
    if (down) { var inner = root.document.createElementNS(NS, 'g'); inner.setAttribute('transform', 'translate(0 ' + f(down) + ')'); pic.appendChild(inner); pic = inner; }
    function put(tag, cls, attrs, text) {
      var e = root.document.createElementNS(NS, tag);
      e.setAttribute('class', cls);
      keys(attrs).forEach(function (k) { e.setAttribute(k, typeof attrs[k] === 'number' ? f(attrs[k]) : attrs[k]); });
      if (text != null) e.textContent = text;
      pic.appendChild(e);
      return e;
    }
    var P = {
      put: put,
      line: function (cls, x1, y1, x2, y2) { put('line', cls, { x1: x1, y1: y1, x2: x2, y2: y2 }); },
      path: function (cls, d) { put('path', cls, { d: d.map(function (v) { return typeof v === 'number' ? f(v) : v; }).join(' ') }); },
      rect: function (cls, x, y, w, hh, r) { put('rect', cls, { x: x, y: y, width: w, height: hh, rx: r || 0 }); },
      dot: function (cls, x, y, r) { put('circle', cls, { cx: x, cy: y, r: r }); },
      text: function (cls, x, y, size, words, end) { return put('text', cls, { x: x, y: y + 0.345 * size, 'font-size': size, 'text-anchor': end || 'middle' }, words); },   // y is the middle of the capitals
      value: function (v, x, y) { P.rect('g-v' + v, x - 1.75, y - 1.75, 3.5, 3.5, 0.8); P.text('g-t' + v, x, y, 2.8, String(v)); },
      box: function (x, y, w, hh, v) { P.rect('g-ask', x - w / 2, y - hh / 2, w, hh, 0.6); if (v != null) P.text('g-hand', x, y, 3.3, String(v)); }
    };
    return P;
  }
  function shape(P, kind, n, x, y, named) {           // one gate: x is its left edge, y its middle
    var H = TALL[n], t = y - H / 2, b = y + H / 2, x0 = kind === 'XOR' || kind === 'XNOR' ? CURVE : 0, X = x + x0, r = Math.min(H / 2, 4.4), k = 0.5523, tip, w;
    if (kind === 'NOT') { P.path('g-body', ['M', x, t, 'L', x + TRIANGLE, y, 'L', x, b, 'Z']); tip = x + TRIANGLE; }
    else if (kind === 'AND' || kind === 'NAND') {
      P.path('g-body', ['M', x, t, 'L', x + BODY - r, t, 'C', x + BODY - r + k * r, t, x + BODY, y - H / 2 * k, x + BODY, y, 'C', x + BODY, y + H / 2 * k, x + BODY - r + k * r, b, x + BODY - r, b, 'L', x, b, 'Z']);
      tip = x + BODY;
    } else {
      P.path('g-body', ['M', X, t, 'L', X + BODY * 0.22, t, 'C', X + BODY * 0.6, t, X + BODY * 0.84, t + H * 0.22, X + BODY, y, 'C', X + BODY * 0.84, t + H * 0.78, X + BODY * 0.6, b, X + BODY * 0.22, b, 'L', X, b, 'Q', X + 2.6, y, X, t, 'Z']);
      if (x0) P.path('g-curve', ['M', x, b, 'Q', x + 2.6, y, x, t]);
      tip = X + BODY;
    }
    if (kind === 'NOT' || kind === 'NAND' || kind === 'NOR' || kind === 'XNOR') P.dot('g-body', tip + ROUND / 2, y, ROUND / 2);
    if (named) { w = kind === 'NOT' ? x + 2.15 : kind === 'AND' || kind === 'NAND' ? x + 4.4 : X + 4.9; P.text('g-name', w, y, kind === 'NOT' ? 1.9 : 2.5, kind); }
  }
  function picture(it, w, hh) {
    var svg = root.document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'gk');
    svg.setAttribute('viewBox', '0 0 ' + f(w) + ' ' + f(hh));
    svg.setAttribute('width', f(w * SCALE)); svg.setAttribute('height', f(hh * SCALE));
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', G.label(it) + '. The same is given in words under the picture.');
    svg.style.minWidth = f(w * (it.named && it.g && keys(it.g).some(function (n) { return it.g[n][0] === 'NOT' && !(n in (it.hide || {})); }) ? TIGHT : FLOOR)) + 'px';
    return svg;
  }
  // words beside an input or an output, about 1.45 mm to a letter: in two lines if they are long and no other words stand near
  function twoLines(t) { var w = t.split(' '), i, a1, best = [t], m = t.length; for (i = 1; i < w.length; i += 1) { a1 = [w.slice(0, i).join(' '), w.slice(i).join(' ')]; if (Math.max(a1[0].length, a1[1].length) < m) { m = Math.max(a1[0].length, a1[1].length); best = a1; } } return t.length > 12 ? best : [t]; }
  function wordLines(words, ends, v) { return keys(ends).some(function (u) { return u !== v && words[u] && Math.abs(ends[u][1] - ends[v][1]) < 6.8; }) ? [words[v]] : twoLines(words[v]); }
  function room(words, ends) { return keys(ends).reduce(function (m, v) { return words[v] ? Math.max(m, 1.5 * Math.max.apply(null, wordLines(words, ends, v).map(function (l) { return l.length; })) + 1.5) : m; }, 0); }
  function drawCircuit(it) {
    var p = G.place(it), o = it, said = o.words || {}, L = room(said, p['in']), R = room(said, p.out), svg, P, up = 0, down = 0;
    var values = o.values || {}, names = o.names || {}, hide = o.hide || {}, broken = o.broken || {}, ask = o.ask || [], outOf = {};
    keys(it.out).forEach(function (q) { outOf[it.out[q]] = q; });
    function val(s) { return s in values ? values[s] : outOf[s] in values ? values[outOf[s]] : null; }
    function asks(s) { return has(ask, s) || has(ask, outOf[s]); }
    function isTight(s) { return has(it['in'], s) || (asks(s) && keys(p.spots).some(function (t) { return t !== s && Math.abs(p.spots[t][0] - p.spots[s][0]) < 4 && Math.abs(p.spots[t][1] - p.spots[s][1]) < 5; })); }
    function lift(s) { return s in broken ? 3.3 : asks(s) ? (isTight(s) ? 1.75 : 2.2) + 1.9 : val(s) !== null ? 3.6 : 2.1; }   // how far above its wire a name stands
    keys(names).forEach(function (s) { up = Math.max(up, lift(s) + 1.9 - p.spots[s][1]); });
    [p['in'], p.out].forEach(function (ends) { keys(ends).forEach(function (v) { if (said[v] && wordLines(said, ends, v).length > 1) { up = Math.max(up, 3.6 - ends[v][1]); down = Math.max(down, ends[v][1] + 3.6 - p.h); } }); });
    svg = picture(it, L + p.w + R, up + p.h + Math.max(down, o.broken ? 1.5 : 0)); P = pen(svg, up);
    function lines(ends, v, x, y, end) { var t = wordLines(said, ends, v); t.forEach(function (l, i) { P.text('g-say', x, y + (i - (t.length - 1) / 2) * 3.2, 2.8, l, end); }); }
    keys(p.wires).forEach(function (s) { p.wires[s].forEach(function (q) { P.line(o.live && val(s) === 1 ? 'g-wire on' : 'g-wire', L + q[0][0], q[0][1], L + q[1][0], q[1][1]); }); });
    p.dots.forEach(function (d) { P.dot('g-dot', L + d[0], d[1], 0.75); });
    keys(p.g).forEach(function (n) {
      var g = p.g[n];
      if (!(n in hide)) { shape(P, g.kind, g.n, L + g.x, g.y, o.named); return; }
      P.rect(hide[n] ? 'g-body' : 'g-body g-none', L + g.x, g.y - g.h / 2, g.w, g.h, 1.2);
      if (hide[n]) P.text('g-let', L + g.x + g.w / 2, g.y, 3.9, hide[n]);
    });
    it['in'].forEach(function (v) { var q = p['in'][v]; P.text('g-let', L + q[0] - 1.1, q[1], 3.7, v, 'end'); if (said[v]) lines(p['in'], v, L + q[0] - 4.6, q[1], 'end'); });
    keys(it.out).forEach(function (v) { var q = p.out[v]; P.text('g-let', L + q[0] + 1.1, q[1], 3.7, v, 'start'); if (said[v]) lines(p.out, v, L + q[0] + 4.8, q[1], 'start'); });
    keys(p.spots).forEach(function (s) {
      var x = L + p.spots[s][0], y = p.spots[s][1], v = val(s);
      if (s in broken) {
        P.dot('g-ask', x, y, 1.35); P.line('g-cut', x - 0.95, y - 0.95, x + 0.95, y + 0.95); P.line('g-cut', x - 0.95, y + 0.95, x + 0.95, y - 0.95);
        P.text('g-note', x, y + 3.2, 2.6, 'always ' + broken[s]);
      } else if (asks(s)) P.box(x, y, 4.4, isTight(s) ? 3.5 : 4.4, v);
      else if (v !== null) P.value(v, x, y);
      if (names[s]) P.text('g-let', x, y - lift(s), 3.2, names[s]);
    });
    return svg;
  }
  function drawGate(it) {
    var ins = it.ins || ['A', 'B'].slice(0, it.kind === 'NOT' ? 1 : 2), n = ins.length, s = G.sizeOf(it.kind, n), lead = 5, H = Math.max(s[1], 8), svg = picture(it, 2 * (4 + lead) + s[0], H + 0.6), P = pen(svg), v = it.values || {}, out = it.out == null ? 'Q' : it.out, m = H / 2 + 0.3;
    PIN[n].forEach(function (d, i) { P.line('g-wire', 4, m + d, 4 + lead + reach(it.kind, n, i), m + d); P.text('g-let', 3.1, m + d, 3.4, ins[i], 'end'); });
    P.line('g-wire', 4 + lead + s[0] - 0.1, m, 4 + 2 * lead + s[0], m); P.text('g-let', 4.9 + 2 * lead + s[0], m, 3.4, out, 'start');
    shape(P, it.kind, n, 4 + lead, m, it.named);
    ins.forEach(function (x, i) { if (x in v) P.value(v[x], 4 + lead / 2 - 0.2, m + PIN[n][i]); });
    if (out in v) P.value(v[out], 4 + lead + s[0] + lead / 2, m);
    return svg;
  }
  function outline(xa, ya, xb, yb, open, r) {         // a box with round corners and without its open sides
    var sides = ['top', 'right', 'bottom', 'left'].map(function (s) { return !has(open, s); }), P = [[xa, ya], [xb, ya], [xb, yb], [xa, yb]], D = [[1, 0], [0, 1], [-1, 0], [0, -1]], d = [], first = 0, i, k, a1, b1, shut;
    for (i = 0; i < 4; i += 1) if (sides[i] && !sides[(i + 3) % 4]) first = i;
    for (i = 0; i < 4; i += 1) {
      k = (first + i) % 4;
      if (!sides[k]) continue;
      a1 = P[k]; b1 = P[(k + 1) % 4]; shut = sides[(k + 3) % 4];
      if (!i || !shut) d = d.concat(['M', a1[0] + (shut ? r * D[k][0] : 0), a1[1] + (shut ? r * D[k][1] : 0)]);
      if (sides[(k + 1) % 4]) d = d.concat(['L', b1[0] - r * D[k][0], b1[1] - r * D[k][1], 'Q', b1[0], b1[1], b1[0] + r * D[(k + 1) % 4][0], b1[1] + r * D[(k + 1) % 4][1]]);
      else d = d.concat(['L', b1[0], b1[1]]);
    }
    return d;
  }
  function drawMap(it) {
    var cw = 9.6, ch = 8.4, x0 = 10, y0 = 9, W = it.cols.length * cw, H = it.rows.length * ch, groups = it.groups || [], parts = groups.map(function (g) { return G.pieces(it, g.cells); });
    var over = parts.some(function (q) { return q.some(function (b) { return b[4].length; }); }) ? 2 : 0, svg = picture(it, x0 + W + over + 0.4, y0 + H + over + 0.4), P = pen(svg), tags = [];
    P.line('g-wire', 2.6, 2.3, x0, y0);
    P.text('g-let', 3, y0 - 2.3, 3.4, it.side.join('')); P.text('g-let', x0 - 4.4, 2, 3.4, it.top.join(''), 'start');
    it.cols.forEach(function (l, k) { P.text('g-mono', x0 + (k + 0.5) * cw, y0 - 3.4, 3.1, l); });
    it.rows.forEach(function (l, r) { P.text('g-mono', x0 - 2, y0 + (r + 0.5) * ch, 3.1, l, 'end'); });
    it.cells.forEach(function (row, r) { row.forEach(function (c, k) {
      P.rect('g-cell', x0 + k * cw, y0 + r * ch, cw, ch);
      if (it.numbers) P.text('g-no', x0 + (k + 1) * cw - 0.7, y0 + (r + 1) * ch - 1.3, 2.5, String(c[0]), 'end');
      if (!it.blank) P.text(c[1] ? 'g-one' : 'g-zero', x0 + (k + 0.5) * cw, y0 + (r + 0.5) * ch, 3.9, String(c[1]));
    }); });
    P.rect('g-curve', x0, y0, W, H);
    parts.forEach(function (ps, i) {
      var d = 0.7 + 0.72 * (i % 4), corners = [['left', 'top'], ['right', 'top'], ['left', 'bottom'], ['right', 'bottom']], n, found = null;
      ps.forEach(function (b) {
        P.path('g-group g-g' + (i % 4 + 1), outline(has(b[4], 'left') ? x0 - 1.5 : x0 + b[2] * cw + d, has(b[4], 'top') ? y0 - 1.5 : y0 + b[0] * ch + d, has(b[4], 'right') ? x0 + W + 1.5 : x0 + (b[3] + 1) * cw - d, has(b[4], 'bottom') ? y0 + H + 1.5 : y0 + (b[1] + 1) * ch - d, b[4], 2));
      });
      for (n = 0; n < 4 && !found; n += 1) ps.forEach(function (b) { var q = corners[(n + i) % 4]; if (!found && !has(b[4], q[0]) && !has(b[4], q[1])) found = [q, b]; });   // eslint-disable-line no-loop-func
      if (found && groups.length > 1) tags.push([found[0][0] === 'left' ? x0 + found[1][2] * cw + d + 0.35 : x0 + (found[1][3] + 1) * cw - d - 0.35, found[0][1] === 'top' ? y0 + found[1][0] * ch + d + 0.35 : y0 + (found[1][1] + 1) * ch - d - 0.35, String(groups[i].tag || i + 1)]);
    });
    tags.forEach(function (t) { P.dot('g-ask', t[0], t[1], 1.35); P.text('g-name', t[0], t[1], 2.5, t[2]); });
    return svg;
  }
  function drawPlayers(it) {
    var pitch = 19, ground = 26, where = {}, deep = 0, svg, P, wide = 18.5 + (it.row.length - 1) * pitch;
    function x(i) { return 7 + i * pitch; }
    it.row.forEach(function (q, i) { where[q.name] = i; });
    it.row.forEach(function (q, i) { (q.sees || []).forEach(function (s) { deep = Math.max(deep, Math.abs(i - where[s])); }); });
    svg = picture(it, wide, ground + (deep ? 4.6 + 3 * deep : 1) + 0.5); P = pen(svg);
    P.line('g-wire', 0, ground, wide, ground);
    it.row.forEach(function (q, i) {
      (q.sees || []).forEach(function (s, k, all) {
        var from = where[s], side = from < i ? -1 : 1, xa = x(from) - side * 1.2, xe = x(i) + side * (1.2 + 2 * (all.length - 1 - k)), d = 4.4 + 2.9 * Math.abs(i - from);
        P.path('g-look', ['M', xa, ground + 0.8, 'C', xa, ground + d, xe, ground + d, xe, ground + 2.4]);
        P.path('g-tip', ['M', xe, ground + 0.9, 'L', xe + 0.9, ground + 2.8, 'L', xe - 0.9, ground + 2.8, 'Z']);
      });
    });
    it.row.forEach(function (q, i) {
      var X = x(i), sees = (q.sees || []).length, w;
      function limb(a1, b1, c1, d1, cls) { P.line(cls || 'g-limb', X + a1, ground + b1, X + c1, ground + d1); }
      limb(-1.1, -5.6, -1.1, 0); limb(1.1, -5.6, 1.1, 0); limb(-2.4, -12.2, -4, -7.6);
      if (q.flag === 1) {
        limb(2.4, -12.2, 4.4, -16.6); limb(4.2, -15.4, 5, -24.2, 'g-pole');
        P.path('g-up', ['M', X + 5, ground - 24.2, 'L', X + 10.85, ground - 23.3, 'L', X + 10.05, ground - 19.5, 'L', X + 4.57, ground - 20, 'Z']);
      } else if (q.flag === 0) {
        limb(2.4, -12.2, 4.3, -8.2); limb(4, -9.4, 5.4, -0.9, 'g-pole');
        P.path('g-down', ['M', X + 4.75, ground - 5.1, 'L', X + 10.35, ground - 5.2, 'L', X + 10.65, ground - 1.3, 'L', X + 5.4, ground - 0.9, 'Z']);
      } else limb(2.4, -12.2, 4, -7.6);
      P.rect(sees ? 'g-shirt on' : 'g-shirt', X - 2.7, ground - 13.2, 5.4, 8, 1.6);
      P.dot('g-body', X, ground - 15.3, 1.9);
      if (q.card != null) { w = Math.max(8.4, q.card.length * 1.75 + 2); P.rect(q.card ? 'g-body' : 'g-body g-none', X - w / 2, ground - 11.5, w, 4.6, 0.5); if (q.card) P.text('g-name', X, ground - 9.2, 2.6, q.card); }
      P.text('g-let', X, ground - 19.5, 3.4, q.name);
      if (q.flag == null) P.box(X + 5.4, ground - 21.2, 4.8, 4.8);
    });
    return svg;
  }
  function drawTable(it) {
    var heads = it['in'].concat(it.cols), n = it['in'].length, halves = it.split === 2 ? 2 : 1, per = it.rows.length / halves, out = [], k;
    function empty(r, i) { return (i >= n && (it.blank === 'all' || has(it.blank || [], heads[i]))) || (it.cells || []).some(function (c) { return c[0] === r && c[1] === heads[i]; }); }
    function half(from) {
      return h('table', 'gt', [
        h('thead', '', h('tr', '', heads.map(function (x, i) { var t = h('th', i === n ? 'first' : '', [x, it.words && it.words[x] ? h('small', '', it.words[x]) : null]); t.setAttribute('scope', 'col'); return t; }))),
        h('tbody', '', it.rows.slice(from, from + per).map(function (r, j) {
          return h('tr', has(it.mark || [], from + j) ? 'on' : '', r.map(function (v, i) { var gap = empty(from + j, i); return h('td', (i === n ? 'first' : '') + (gap ? ' gap' : v && i >= n ? ' one' : ''), gap ? h('span', 'vh', 'empty') : String(v)); }));
        }))]);
    }
    for (k = 0; k < halves; k += 1) out.push(half(k * per));
    return h('div', 'gts', out);
  }
  // One picture or table with its heading. watch(frame) is the page's own: it lets a frame that is too narrow slide.
  G.picture = function (it, watch) {
    var fig = h('figure', 'fc1 g1'), table = it.p === 'truth', frame = h('div', table ? 'fcpic gtpic' : 'fcpic', { circuit: drawCircuit, gate: drawGate, map: drawMap, players: drawPlayers, truth: drawTable }[it.p](it)), name = it.cap || { circuit: 'The circuit', gate: 'The gate', map: 'The map', players: 'The players', truth: 'The truth table' }[it.p];
    if (it.cap) fig.appendChild(h('figcaption', 'fctag', it.cap));
    frame.setAttribute('role', 'group');
    frame.setAttribute('aria-label', name + (table ? '' : ', as a picture'));
    fig.appendChild(frame);
    fig.appendChild(h('p', 'fcslide', 'Slide the ' + (table ? 'table' : 'picture') + ' sideways to see the rest of it.'));
    if (watch) watch(frame); else frame.tabIndex = 0;
    if (!table) fig.appendChild(h('details', 'fold fcwords', [h('summary', '', (/[.:,?]|(\S+ ){5}/.test(name) ? 'The picture' : name) + ' in words'), h('ol', '', G.inWords(it).map(function (line) { return h('li', '', line); }))]));
    return fig;
  };
  G.draw = function (b, watch) {
    G.check(b);
    return h('div', 'fcs', b.items.map(function (it) { return G.picture(it, watch); }));
  };

  if (node) module.exports = G; else root.SSBD_GATES = G;
})(typeof window !== 'undefined' ? window : this);
