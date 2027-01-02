/* Databases on the marking pages, drawn from data: a table with its keys, a schema in one line, a join and a diagram of
   entities. It is the site's half of typeset/tables.typ: the same dictionaries. index.html loads it beside adt.js.

   A block of a stem or of a model answer: { t: "db", items: [ item, ... ] }. An item has "p" and may have "cap":
     { p: "table", name: "Copy", cols: ["_copy_id", "card_no*"], rows: [[101, "007"]], ... }    a table: the keys of `table-of`
     { p: "rel", name: "Copy", cols: ["_copy_id", "card_no*"] }                                 a schema in one line: what `rel` takes
     { p: "join", left: {a table}, right: {a table}, on: ["card_no", "card_no"], ... }          two tables and what comes out: `join-of`
     { p: "er", boxes: { Card: { at: [0, 0] }, ... }, links: [...], ... }                       entities and their links: `er`
     { p: "star", name: "Swap", fields: [...], round: { Card: [...], ... }, ... }               a table and those round it: `er(star-schema(...))`
     { p: "depends", name: "Moved", cols: [...], deps: [{ from, to, mark }, ...] }              which columns decide which: `depends`
   What stands in them is said key by key in typeset/tables.typ. null is Typst's none, and a length is a number of millimetres.
   Of a table, a schema or a join, what only print needs (size, w, row, write, gap, result-at) may stand there and changes
   nothing here. In a diagram every key counts as it does in print, because its places are those of the printed page.
   An answer never stands beside its own blank: a cell, a name or a key that is named in `ask` is null, "" or left out, and a
   link or a lane with `hide` has no ends, or the picture is refused.
   A table is a real table of the page, so a screen reader reads it cell by cell. The other kinds have their words in a fold. */
(function (root) {
  'use strict';
  var node = typeof module !== 'undefined' && module.exports;
  var T = {};
  var PT = 0.3528;                                    // a point in millimetres
  function keys(o) { return Object.keys(o || {}); }
  function or(v, d) { return v == null ? d : v; }
  function list(v) { return v == null || v === false ? [] : Array.isArray(v) ? v : [v]; }
  function has(a, x) { return list(a).indexOf(x) >= 0; }
  function need(ok, say) { if (!ok) throw new Error(say); }
  function range(n) { return Array.from({ length: n }, function (x, i) { return i; }); }
  function andList(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function howMany(n) { return ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'][n] || String(n); }
  function some(n, one, more) { return howMany(n) + ' ' + (n === 1 ? one : more || one + 's'); }
  function capital(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
  function nothing(v) { return v == null || v === ''; }

  // ---------- 1. columns, keys and places in a table ----------
  // a column is a word or a dictionary: "_copy_id" is in the primary key, "card_no*" is a foreign key, null is a name to write
  function colOf(c) {
    var pk, fk;
    if (c == null) return { id: null };
    if (typeof c !== 'string') return c;
    pk = c.charAt(0) === '_'; fk = c.length > 1 && c.charAt(c.length - 1) === '*';
    return { id: c.slice(pk ? 1 : 0, fk ? -1 : c.length), key: [pk ? 'pk' : '', fk ? 'fk' : ''].join(' ').trim() || null };
  }
  function keysOf(c) { return Array.isArray(c.key) ? c.key : String(or(c.key, '')).split(' ').filter(Boolean); }
  var TAGS = { pk: ['PK', 'primary key'], fk: ['FK', 'foreign key'], uq: ['UQ', 'unique'] };
  function keySays(c, pks) {                          // the tags of a column in words. pks: how many columns the primary key has
    return andList(keysOf(c).map(function (k) { return (k === 'pk' && pks > 1 ? 'part of the ' : '') + TAGS[k][1] + (k === 'fk' && c.to ? ' to ' + c.to : ''); }));
  }
  // "r2c3" a cell, "r2" a row, "c3" a column, "h3" the name of a column, "k3" its tag, "keys", "name", "rows". Counted from 1
  function placeOf(s) {
    var m = /^r(\d+)c(\d+)$/.exec(s), q;
    if (m) return { k: 'cell', r: +m[1], c: +m[2] };
    q = /^([rchk])(\d+)$/.exec(s);
    if (q) return q[1] === 'r' ? { k: 'row', r: +q[2], c: 0 } : { k: { c: 'col', h: 'head', k: 'key' }[q[1]], r: 0, c: +q[2] };
    return has(['name', 'keys', 'rows'], s) ? { k: s, r: 0, c: 0 } : null;
  }
  function places(v) { return list(v).map(placeOf); }
  function hit(all, r, c) { return all.some(function (p) { return p.k === 'rows' || (p.k === 'cell' && p.r === r && p.c === c) || (p.k === 'row' && p.r === r) || (p.k === 'col' && p.c === c); }); }
  function named(all, k, n) { return all.some(function (p) { return p.k === k && (k === 'row' ? p.r : p.c) === n; }); }

  // everything about a table that its drawing and its check ask for
  function plan(t) {
    var P = { cols: list(t.cols).map(colOf), rows: list(t.rows), ask: places(t.ask), mark: places(t.mark), on: places(t.on), fresh: places(t['new']), gone: places(t.gone) };
    P.n = P.cols.length;
    P.open = function (r, c) { return hit(P.ask, r, c); };
    P.askKey = function (c) { return P.ask.some(function (p) { return p.k === 'keys' || (p.k === 'key' && p.c === c); }); };
    P.tags = t.keys !== false && (P.cols.some(function (c) { return keysOf(c).length; }) || P.ask.some(function (p) { return p.k === 'key' || p.k === 'keys'; }));
    P.pks = P.cols.filter(function (c) { return has(keysOf(c), 'pk'); }).length;
    P.letter = function (i) { return t.letters === true ? 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.charAt(i) : or(list(t.letters)[i], null); };
    P.letters = list(t.letters).length > 0;
    P.signs = P.on.some(function (p) { return p.k === 'row'; }) || P.fresh.length + P.gone.length > 0;
    P.right = function (c) {                          // a column of numbers stands at the right, as in print
      var v = P.rows.map(function (r) { return r[c]; }).filter(function (x) { return !nothing(x); });
      return P.cols[c].align ? P.cols[c].align === 'right' : v.length > 0 && !keysOf(P.cols[c]).length && v.every(function (x) { return typeof x === 'number'; });
    };
    return P;
  }

  T.right = function (t) { var P = plan(t); return range(P.n).filter(P.right); };   // the columns that stand at the right, for tools/check-site.js

  // ---------- 2. a join: which rows meet, and what comes out ----------
  function cut(it) {                                  // `rows` names rows of the left table by their first values: these, in this order
    var o = {}, t = {};
    if (!it.rows) return it;
    keys(it).forEach(function (k) { if (k !== 'rows') o[k] = it[k]; }); keys(it.left).forEach(function (k) { t[k] = it.left[k]; });
    t.rows = it.rows.map(function (v) { return it.left.rows.filter(function (r) { return r[0] === v; })[0]; }); o.left = t;
    return o;
  }
  function atCol(t, id) { return t.cols.map(function (c) { return colOf(c).id; }).indexOf(id); }
  // [[row of the left table, row of the right one], ...], both from 0, in the order of the left table. NULL meets nothing
  T.pairs = function (it) {
    it = cut(it);
    var a = it.on ? atCol(it.left, it.on[0]) : -1, b = it.on ? atCol(it.right, it.on[1]) : -1, out = [];
    it.left.rows.forEach(function (x, i) { it.right.rows.forEach(function (y, j) { if (!it.on || (!nothing(x[a]) && x[a] === y[b])) out.push([i, j]); }); });
    return out;
  };
  function pick(it, name) {                           // "title", or "Card.card_no" where both tables have a column of that name
    var cut = name.indexOf('.'), t = cut < 0 ? null : name.slice(0, cut), id = name.slice(cut + 1);
    return [it.left, it.right].map(function (x, side) { return (t === null || x.name === t) && atCol(x, id) >= 0 ? { side: side, at: atCol(x, id), id: id, col: colOf(x.cols[atCol(x, id)]) } : null; }).filter(Boolean);
  }
  T.result = function (it) {                          // the third table, as a dictionary of a table. With ask: "result" its cells are places to write
    it = cut(it);
    var met = T.pairs(it), from = it.result.map(function (name) { return pick(it, name)[0]; }), out = [];
    it.left.rows.forEach(function (x, i) {
      var mine = met.filter(function (p) { return p[0] === i; });
      if (!mine.length && it.kind === 'left') mine = [[i, null]];
      mine.forEach(function (p) { out.push(from.map(function (q) { return q.side ? (p[1] === null ? null : it.right.rows[p[1]][q.at]) : x[q.at]; })); });
    });
    var heads = it.result.map(function (name, k) { return keysOf(from[k].col).length ? { id: name, align: 'left' } : { id: name }; });   // the number of a row is no amount: it stays at the left
    if (it.ask === 'result') return { cols: heads, rows: range(or(it.room, it.left.rows.length)).map(function () { return from.map(function () { return null; }); }), ask: ['rows'] };
    return { cols: heads, rows: out };
  };

  // ---------- 3. entities and their links: number for number as er-plan() in typeset/tables.typ. Lengths in millimetres ----------
  var REACH = { one: 4.4, 'none-one': 6.2, many: 5, 'none-many': 6.2, bar: 3, foot: 3.6, blank: 8 };   // how far the sign at an end stands out from its box
  var WAY = { left: [-1, 0], right: [1, 0], top: [0, -1], bottom: [0, 1] };
  function mono(s, pt) { return Array.from(String(s)).length * pt * 0.6 * PT; }
  function verb(s) { return Array.from(String(s)).length * 8 * 0.47 * PT; }
  function level(side) { return side === 'left' || side === 'right'; }
  function near(x, y) { return Math.abs(x - y) < 0.05; }
  function most(a) { return Math.max.apply(null, a); }
  function least(a) { return Math.min.apply(null, a); }
  function one(v) { return Math.round(v * 10) / 10; }
  // one box: its fields and its size. b.at is its middle
  function boxPlan(name, b, d) {
    var size = or(d.size, 7.6), ask = list(d.ask), keyed = d.keys !== false, all = has(ask, name + '.keys'), B = { name: name, size: size };
    B.rows = list(b.fields).map(colOf).map(function (f, i) {
      var R = { f: f, noName: f.id == null || has(ask, name + '.' + (i + 1)), noKey: keyed && (all || has(ask, name + '.k' + (i + 1))), noType: !!d.types && (has(ask, name + '.t' + (i + 1)) || ('type' in f && f.type === null)) };
      R.h = R.noName || R.noType ? 6.4 : R.noKey ? 5.6 : 4.4;
      return R;
    });
    function wide(f) { return most([0].concat(B.rows.map(f))); }
    B.title = 'name' in b ? b.name : name; B.noTitle = B.title == null || has(ask, name);
    B.tagW = keyed ? wide(function (r) { return r.noKey ? 9 : keysOf(r.f).length * 5.2; }) : 0;
    B.nameW = wide(function (r) { return r.noName ? 18 : mono(r.f.id, size); });
    B.typeW = d.types ? wide(function (r) { return r.noType ? 17 : r.f.type == null ? 0 : mono(r.f.type, 7); }) : 0;
    B.least = Math.max(B.noTitle ? 24 : mono(B.title, size + 0.6) + 6, B.rows.length ? 1.8 + B.tagW + B.nameW + (B.typeW ? 2.4 + B.typeW : 0) + 1.8 : 20);
    B.w = or(b.w, B.least);
    B.headH = B.rows.length ? (B.noTitle ? 7 : 5.2) : or(b.h, 9);
    B.h = B.headH + (B.rows.length ? B.rows.reduce(function (s, r) { return s + r.h; }, 0) + 1 : 0);
    B.x = b.at ? b.at[0] : 0; B.y = b.at ? b.at[1] : 0;
    B.x0 = B.x - B.w / 2; B.x1 = B.x + B.w / 2; B.y0 = B.y - B.h / 2; B.y1 = B.y + B.h / 2;
    return B;
  }
  function erPlan(d) {
    var P = { B: {}, links: list(d.links), diamond: d.style === 'diamond' }, ask = list(d.ask);
    keys(d.boxes).forEach(function (name) { P.B[name] = boxPlan(name, d.boxes[name], d); });
    P.all = keys(P.B).map(function (k) { return P.B[k]; });
    P.marks = P.links.map(function (l, i) { return ['a', 'b'].map(function (e) { return has(ask, 'l' + (i + 1) + e) ? 'blank' : or(l['at-' + e], null); }); });
    P.reach = function (i, e) { var m = P.marks[i][e]; return m === null ? 0 : P.diamond ? 7 : REACH[m]; };
    P.sides = P.links.map(function (l) {              // the sides where a line leaves and arrives
      var A = P.B[l.a], C = P.B[l.b], gx = Math.max(C.x0 - A.x1, A.x0 - C.x1), gy = Math.max(C.y0 - A.y1, A.y0 - C.y1);
      var s = gx > 0 && (gy <= 0 || gx >= gy) ? (C.x0 >= A.x1 ? ['right', 'left'] : ['left', 'right']) : C.y0 >= A.y1 ? ['bottom', 'top'] : ['top', 'bottom'];
      return [or(l['side-a'], s[0]), or(l['side-b'], s[1])];
    });
    function endsAt(name, side) {                     // the ends on one side of a box, in the order of the boxes that they lead to
      var here = [], k = level(side) ? 'y' : 'x';
      P.links.forEach(function (l, i) { [0, 1].forEach(function (e) { if ((e ? l.b : l.a) === name && P.sides[i][e] === side) here.push({ i: i, e: e, far: P.B[e ? l.a : l.b][k] }); }); });
      return here.sort(function (p, q) { return p.far - q.far || p.i - q.i || p.e - q.e; });
    }
    var first = P.links.map(function (l, i) {         // alone in the middle of a side, several evenly spread
      return [0, 1].map(function (e) {
        var name = e ? l.b : l.a, side = P.sides[i][e], here = endsAt(name, side), b = P.B[name], from = level(side) ? b.y0 : b.x0, long = level(side) ? b.h : b.w, hand = l[e ? 'slide-b' : 'slide-a'], k = 0;
        here.forEach(function (p, n) { if (p.i === i && p.e === e) k = n; });
        return { at: hand != null ? from + long / 2 + hand : from + long * (k + 1) / (here.length + 1), free: here.length === 1 && hand == null, lo: from + 2.4, hi: from + long - 2.4 };
      });
    });
    P.paths = P.links.map(function (l, i) {
      var sa = P.sides[i][0], sb = P.sides[i][1], p = first[i][0], q = first[i][1], pa = p.at, qa = q.at, lo, hi, a, b, t = or(l.bend, 0.5), m;
      function point(x, side, at) { return { left: [x.x0, at], right: [x.x1, at], top: [at, x.y0], bottom: [at, x.y1] }[side]; }
      if (level(sa) === level(sb) && sa !== sb) {     // a straight line where there can be one
        lo = Math.max(p.lo, q.lo); hi = Math.min(p.hi, q.hi);
        if (p.free && q.free) { if (lo <= hi) pa = qa = Math.max(lo, Math.min(hi, (pa + qa) / 2)); }
        else if (p.free) { if (qa >= p.lo && qa <= p.hi) pa = qa; }
        else if (q.free) { if (pa >= q.lo && pa <= q.hi) qa = pa; }
      }
      a = point(P.B[l.a], sa, pa); b = point(P.B[l.b], sb, qa);
      if (level(sa) && level(sb)) { m = a[0] + (b[0] - a[0]) * t; return near(a[1], b[1]) ? [a, b] : [a, [m, a[1]], [m, b[1]], b]; }
      if (!level(sa) && !level(sb)) { m = a[1] + (b[1] - a[1]) * t; return near(a[0], b[0]) ? [a, b] : [a, [a[0], m], [b[0], m], b]; }
      return level(sa) ? [a, [b[0], a[1]], b] : [a, [a[0], b[1]], b];
    });
    P.says = P.links.map(function (l, i) {            // the words of a link stand on its longest piece, between the signs of its ends
      var asked = has(ask, 'l' + (i + 1) + 'say'), word = or(l.say, null), pts = P.paths[i], k, p, q, from, to, f, S, wide;
      if (l.hide || (word === null && !asked && !P.diamond)) return null;
      k = longest(pts); p = pts[k]; q = pts[k + 1];
      from = k === 0 ? P.reach(i, 0) : 0; to = long(pts, k) - (k === pts.length - 2 ? P.reach(i, 1) : 0); f = (from + to) / 2 / long(pts, k);
      S = { i: i, x: p[0] + (q[0] - p[0]) * f, y: p[1] + (q[1] - p[1]) * f, level: near(p[1], q[1]), asked: asked, word: word, free: to - from };
      wide = asked ? 17 : word === null ? 0 : verb(word);
      if (P.diamond) { S.w = Math.max(16, wide + 11); S.h = 10; return S; }
      S.w = wide + (asked ? 0 : 3); S.h = asked ? 6 : 3.6;
      S.turn = S.level ? (q[0] > p[0] ? 'right' : 'left') : q[1] > p[1] ? 'down' : 'up';
      if (S.level) S.y -= asked ? 3.6 : 2.5; else S.x += 1.4 + S.w / 2;
      return S;
    });
    return P;
  }
  function beside(p, w) { return w[1] ? [p[0] + 3, p[1] + 3.4 * w[1]] : [p[0] + 3.4 * w[0], p[1] - 3.2]; }   // where the 1 or the N of an end stands, in the style with diamonds
  function long(pts, k) { return Math.abs(pts[k + 1][0] - pts[k][0]) + Math.abs(pts[k + 1][1] - pts[k][1]); }
  function longest(pts) { var best = 0; range(pts.length - 1).forEach(function (k) { if (long(pts, k) > long(pts, best)) best = k; }); return best; }
  // a star is a diagram too: one table in the middle, two to six round it
  function star(d) {
    var names = keys(d.round), n = names.length, out = {}, mid, sizes, beside, dx, dy, high, rows, gem = d.style === 'diamond', say = d.say == null ? 0 : verb(d.say), wide = gem ? Math.max(16, 11 + say) : 0;
    var gap = or(d.gap, gem ? wide + 15 : d.say == null ? 17 : Math.max(17, say + 15)), bend = gem ? Math.min(0.9, (wide + 7.5) / gap) : d.say == null ? 0.5 : Math.max(0.5, 1 - 6.8 / gap);   // the line turns behind its verb
    var spots = { 2: [[-1, 0], [1, 0]], 3: [[-1, -1], [1, -1], [0, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] }[n];
    function given(f) { var o = {}; if (Array.isArray(f)) o.fields = f; else keys(f).forEach(function (k) { o[k] = f[k]; }); return o; }
    function sizeOf(k, f) { var b = boxPlan(k, given(f), d); return [b.w, b.h]; }
    need(spots, 'a star has two to six tables round its middle');
    mid = sizeOf(d.name, d.fields); sizes = names.map(function (k) { return sizeOf(k, d.round[k]); }); beside = sizes.filter(function (s, i) { return spots[i][0] !== 0; });
    dx = or(d.dx, mid[0] / 2 + gap + most(beside.map(function (s) { return s[0]; })) / 2); high = most(beside.map(function (s) { return s[1]; }));
    dy = or(d.dy, n < 4 ? 0 : n === 6 ? high + 4 : high / 2 + 3);
    rows = most([-1, 1].map(function (x) { return spots.filter(function (s) { return s[0] === x; }).length; }));
    out.boxes = {}; out.links = []; out.boxes[d.name] = given(d.fields); out.boxes[d.name].at = [0, 0];
    if (!out.boxes[d.name].fields && out.boxes[d.name].h == null) out.boxes[d.name].h = Math.max(9, 4 * (rows + 1) + 0.5);
    names.forEach(function (k, i) {
      var x = spots[i][0], l = { a: k, b: d.name, 'at-a': 'one', 'at-b': 'none-many', bend: bend };
      out.boxes[k] = given(d.round[k]); out.boxes[k].at = [x * dx, x ? spots[i][1] * dy : spots[i][1] * (mid[1] / 2 + (gem ? 26 : d.say == null ? 14 : 16) + sizes[i][1] / 2)];
      if (d.say != null) l.say = d.say;
      if (x) { l['side-a'] = x < 0 ? 'right' : 'left'; l['side-b'] = x < 0 ? 'left' : 'right'; }
      out.links.push(l);
    });
    ['types', 'ask', 'size', 'style', 'keys', 'loose', 'unkeyed'].forEach(function (k) { if (k in d) out[k] = d[k]; });
    return out;
  }
  function diagram(it) { return it.p === 'star' ? star(it) : it; }
  T.reach = function (it) {                           // the edges of a diagram: left, top, right, bottom
    if (it.p === 'depends') return [0, 0, hangs(it).w, hangs(it).h];
    var P = erPlan(diagram(it)), xs = [], ys = [];
    P.all.forEach(function (b) { xs.push(b.x0, b.x1); ys.push(b.y0, b.y1); });
    P.links.forEach(function (l, i) {
      if (!l.hide) P.paths[i].forEach(function (p) { xs.push(p[0]); ys.push(p[1]); });
      [0, 1].forEach(function (e) {
        var p = P.paths[i][e ? P.paths[i].length - 1 : 0], w = WAY[P.sides[i][e]], n;
        if (P.marks[i][e] !== 'blank' || l.hide) return;
        if (P.diamond) { n = beside(p, w); xs.push(n[0] - 2.9, n[0] + 2.9); ys.push(n[1] - 3.1, n[1] + 2.7); return; }
        xs.push(p[0] + 4.2 * w[0] - 3.7, p[0] + 4.2 * w[0] + 3.7); ys.push(p[1] + 4.2 * w[1] - 3.7, p[1] + 4.2 * w[1] + 3.7);
      });
    });
    P.says.forEach(function (s) { if (s) { xs.push(s.x - s.w / 2, s.x + s.w / 2); ys.push(s.y - s.h / 2, s.y + s.h / 2); } });
    return [least(xs) - 0.3, least(ys) - 0.3, most(xs) + 0.3, most(ys) + 0.3];
  };
  T.size = function (it) { var r = T.reach(it); return [one(r[2] - r[0]), one(r[3] - r[1])]; };
  // what is wrong with a diagram, as sentences. loose: true lets one pass that somebody has looked at
  function erFlaws(d) {
    var P = erPlan(d), bad = [];
    function on(s, b) { return s.x - s.w / 2 < b.x1 - 0.1 && s.x + s.w / 2 > b.x0 + 0.1 && s.y - s.h / 2 < b.y1 - 0.1 && s.y + s.h / 2 > b.y0 + 0.1; }
    P.all.forEach(function (a, i) { P.all.slice(i + 1).forEach(function (b) { if (a.x0 < b.x1 + 2 && b.x0 < a.x1 + 2 && a.y0 < b.y1 + 2 && b.y0 < a.y1 + 2) bad.push('the boxes ' + a.name + ' and ' + b.name + ' touch, or stand less than 2 mm apart'); }); });
    P.links.forEach(function (l, i) {
      var pts = P.paths[i], who = 'link ' + (i + 1) + ' (' + l.a + ' to ' + l.b + ')', s = P.says[i], room = [P.reach(i, 0), P.reach(i, 1)], size;
      if (l.hide) return;
      range(pts.length - 1).forEach(function (k) {
        var p = pts[k], q = pts[k + 1];
        P.all.forEach(function (b) { if (Math.min(p[0], q[0]) < b.x1 - 0.1 && Math.max(p[0], q[0]) > b.x0 + 0.1 && Math.min(p[1], q[1]) < b.y1 - 0.1 && Math.max(p[1], q[1]) > b.y0 + 0.1) bad.push(who + ' runs through the box ' + b.name); });
      });
      if (pts.length === 2) { if (long(pts, 0) < room[0] + room[1] + 1) bad.push(who + ' is ' + one(long(pts, 0)) + ' mm long, and its ends need ' + one(room[0] + room[1] + 1) + ': move the boxes apart'); }
      else [0, 1].forEach(function (e) { var has1 = long(pts, e ? pts.length - 2 : 0); if (has1 < room[e]) bad.push(who + ': its end at ' + (e ? l.b : l.a) + ' has ' + one(has1) + ' mm, and needs ' + room[e]); });
      if (!s) return;
      P.all.forEach(function (b) { if (on(s, b)) bad.push('the words of ' + who + ' lie on the box ' + b.name); });
      size = s.level ? s.w : s.h;
      if (size > s.free + 0.05) bad.push((P.diamond ? 'the diamond' : 'the words') + ' of ' + who + ' need ' + one(size) + ' mm, and the signs at the ends leave ' + one(Math.max(0, s.free)) + ': a longer line, or fewer words');
      P.says.forEach(function (o, j) { if (j > i && o && Math.abs(s.x - o.x) < (s.w + o.w) / 2 && Math.abs(s.y - o.y) < (s.h + o.h) / 2) bad.push('the words of links ' + (i + 1) + ' and ' + (j + 1) + ' lie on each other'); });
    });
    var pieces = [].concat.apply([], P.paths.map(function (pts, i) {
      return P.links[i].hide ? [] : range(pts.length - 1).map(function (k) { var p = pts[k], q = pts[k + 1]; return { i: i, x0: Math.min(p[0], q[0]), x1: Math.max(p[0], q[0]), y0: Math.min(p[1], q[1]), y1: Math.max(p[1], q[1]) }; });
    }));
    pieces.forEach(function (u, m) {                  // lines that run on each other, and a line through the words of another
      pieces.slice(m + 1).forEach(function (v) {
        function along(a, b) { return near(u[a + '0'], u[a + '1']) && near(v[a + '0'], v[a + '1']) && Math.abs(u[a + '0'] - v[a + '0']) < 1.2 && Math.min(u[b + '1'], v[b + '1']) - Math.max(u[b + '0'], v[b + '0']) > 0.3; }
        if (u.i !== v.i && (along('y', 'x') || along('x', 'y'))) bad.push('links ' + (u.i + 1) + ' and ' + (v.i + 1) + ' run on top of each other: another bend for one of them');
      });
      P.says.forEach(function (s) { if (s && s.i !== u.i && u.x0 < s.x + s.w / 2 - 0.1 && u.x1 > s.x - s.w / 2 + 0.1 && u.y0 < s.y + s.h / 2 - 0.1 && u.y1 > s.y - s.h / 2 + 0.1) bad.push('link ' + (u.i + 1) + ' runs through the words of link ' + (s.i + 1)); });
    });
    P.all.forEach(function (b) {                      // two signs on one side of a box
      keys(WAY).forEach(function (side) {
        var here = [];
        P.links.forEach(function (l, i) { if (!l.hide) [0, 1].forEach(function (e) { var p = P.paths[i][e ? P.paths[i].length - 1 : 0]; if ((e ? l.b : l.a) === b.name && P.sides[i][e] === side) here.push([p[level(side) ? 1 : 0], P.marks[i][e] === 'blank' && !P.diamond ? 3.8 : 2]); }); });
        here.sort(function (p, q) { return p[0] - q[0]; });
        here.slice(1).forEach(function (v, k) { var u = here[k]; if (v[0] - u[0] < u[1] + v[1] - 0.05) bad.push('two lines at the ' + side + ' of ' + b.name + ' are ' + one(v[0] - u[0]) + ' mm apart, and their signs need ' + one(u[1] + v[1]) + ': a higher or wider box (h, w), or another side'); });
      });
    });
    if (!d.unkeyed && P.all.some(function (b) { return b.rows.some(function (r) { return has(keysOf(r.f), 'fk'); }); })) P.all.forEach(function (b) {   // where foreign keys are shown, every link that ends in many needs one
      var n = P.links.filter(function (l, i) { return [0, 1].some(function (e) { return (e ? l.b : l.a) === b.name && has(['many', 'none-many', 'foot'], P.marks[i][e]) && has(['one', 'none-one', 'bar'], P.marks[i][1 - e]); }); }).length, have = b.rows.filter(function (r) { return has(keysOf(r.f), 'fk'); }).length;
      if (b.rows.length && have < n && !b.rows.some(function (r) { return r.noKey || r.noName; })) bad.push(b.name + ' is the many end of ' + n + (n === 1 ? ' link' : ' links') + ' and has ' + have + (have === 1 ? ' foreign key' : ' foreign keys') + ' (unkeyed: true, if that is meant)');
    });
    return bad;
  }
  T.plan = function (it) {                            // the numbers of a diagram, for tools/check-site.js
    if (it.p === 'depends') { var Z = hangs(it); return { edges: T.reach(it), lanes: range(Z.deps.length).map(function (i) { return Z.deps[i].hide ? [] : Z.touch(i); }), letters: Z.letters }; }
    var P = erPlan(diagram(it));
    return { edges: T.reach(it), boxes: P.all.map(function (b) { return [b.x0, b.y0, b.x1, b.y1]; }), paths: P.paths, says: P.says.map(function (s) { return s && [s.x, s.y, s.w, s.h]; }) };
  };
  T.flaws = function (it) { return it.p === 'er' || it.p === 'star' ? erFlaws(diagram(it)) : []; };

  // ---------- 3b. what hangs on what: the head of a table, and a lane for each dependency. Number for number as dp-plan() in print ----------
  var WIDE = { pk: 4.178, fk: 3.924, uq: 4.405 };     // a tag in print, in mm
  function hangs(d) {
    var P = plan(d), size = or(d.size, 8), pad = or(d.pad, 1.9), head = Math.max(7, size - 0.6), x = 0, deps = list(d.deps), have, Z;
    Z = { P: P, size: size, head: head, pad: pad, gap: or(d.gap, 5), name: d.name, top: named(P.ask, 'name', 0) ? 6.6 : d.name != null ? 4.8 : 0, tagH: P.tags ? (P.ask.some(function (p) { return p.k === 'key' || p.k === 'keys'; }) ? 6 : 4) : 0 };
    Z.open = P.cols.map(function (c, i) { return c.id == null || named(P.ask, 'head', i + 1); });
    Z.nameH = Z.open.some(Boolean) ? 6.6 : P.tags ? 4 : 4.8;
    Z.h0 = Z.top + Z.tagH + Z.nameH;
    Z.widths = P.cols.map(function (c, i) {
      var tags = !P.tags ? 0 : P.askKey(i + 1) ? 8 : keysOf(c).reduce(function (sum, k) { return sum + WIDE[k] + 0.8; }, 0);
      return Math.max(Z.open[i] ? 15 : mono(c.id, head), tags) + 2 * pad + 0.2;
    });
    have = Z.widths.reduce(function (a, b) { return a + b; }, 0);
    if (d.w != null) Z.widths = Z.widths.map(function (w) { return w + (d.w - have) / P.n; });
    Z.xs = Z.widths.map(function (w) { x += w; return x - w; }); Z.w0 = x;
    Z.deps = deps.map(function (p) { return { from: list(p.from).map(function (id) { return atCol(d, id); }), to: list(p.to).map(function (id) { return atCol(d, id); }), mark: or(p.mark, null), hide: !!p.hide }; });
    // every column shares its width among the lines that touch it, from left to right in the order of the lanes
    Z.uses = range(P.n).map(function (k) { return range(deps.length).filter(function (i) { return !Z.deps[i].hide && (has(Z.deps[i].from, k) || has(Z.deps[i].to, k)); }); });
    Z.x = function (k, i) { var u = Z.uses[k]; return Z.xs[k] + Z.widths[k] / 2 + (u.indexOf(i) - (u.length - 1) / 2) * Math.min(2.8, (Z.widths[k] - 1.6) / Math.max(1, u.length - 1)); };
    Z.touch = function (i) { return Z.deps[i].from.concat(Z.deps[i].to).map(function (k) { return Z.x(k, i); }); };
    Z.letters = Z.deps.map(function (p, i) {           // the letter of a lane stands in the widest stretch that no other line crosses, or at the end
      var own, at, best = [0, 0];
      if (p.mark === null) return null;
      if (p.hide) return Z.w0 + 3.9;
      own = Z.touch(i);
      at = [].concat.apply([], range(deps.length - i).map(function (j) { return Z.deps[i + j].hide ? [] : Z.touch(i + j); })).filter(function (v) { return v >= least(own) && v <= most(own); }).sort(function (a, b) { return a - b; });
      at.slice(1).forEach(function (v, k) { if (v - at[k] > best[0] + 1e-9) best = [v - at[k], (v + at[k]) / 2]; });
      return best[0] >= 5.4 ? best[1] : Z.w0 + 3.9;
    });
    Z.w = Z.w0 + (Z.letters.some(function (v) { return v !== null && v > Z.w0; }) ? 6 : 0);
    Z.h = Z.h0 + (deps.length ? 0.9 + deps.length * Z.gap + (Z.letters[deps.length - 1] !== null ? 1 : 0) : 0);
    return Z;
  }

  // ---------- 4. what may stand in an item. A wrong item throws one plain sentence, and nothing is drawn ----------
  var TABLE = ['name', 'sub', 'cols', 'rows', 'ask', 'mark', 'on', 'new', 'gone', 'letters', 'types', 'keys', 'more', 'size', 'w', 'widths', 'row', 'write', 'pad', 'groups'];
  var TAKES = {
    table: ['p', 'cap', 'loose'].concat(TABLE), side: ['p', 'cap'].concat(TABLE), rel: ['p', 'cap', 'name', 'cols', 'keys', 'size', 'rows', 'sub'],
    join: ['p', 'cap', 'left', 'right', 'on', 'rows', 'lines', 'result', 'ask', 'room', 'kind', 'gap', 'size', 'show-on', 'result-at'],
    er: ['p', 'cap', 'loose', 'unkeyed', 'boxes', 'links', 'ask', 'types', 'keys', 'style', 'size'], star: ['p', 'cap', 'loose', 'unkeyed', 'name', 'fields', 'round', 'dx', 'dy', 'gap', 'say', 'ask', 'types', 'keys', 'style', 'size'],
    depends: ['p', 'cap', 'name', 'cols', 'deps', 'size', 'w', 'keys', 'pad', 'ask', 'gap'], dep: ['from', 'to', 'mark', 'hide'], column: ['id', 'key', 'to', 'type', 'align'], box: ['at', 'fields', 'w', 'h', 'name'], link: ['a', 'b', 'at-a', 'at-b', 'say', 'side-a', 'side-b', 'slide-a', 'slide-b', 'bend', 'mark', 'hide']
  };
  function only(o, what, where) { need(o && typeof o === 'object' && !Array.isArray(o), where + ' is not there'); keys(o).forEach(function (k) { need(has(TAKES[what], k), where + ' has no option "' + k + '"'); }); }
  function amount(v) { return typeof v === 'number' && isFinite(v); }
  function oneOf(v, all, where) { need(v == null || has(all, v), where + ' "' + v + '" is not known'); }
  function column(c, where) {
    var x = colOf(c);
    need(c === null || (typeof c === 'string' && c !== '') || (typeof c === 'object' && !Array.isArray(c)), where + ': a column is a word, a dictionary, or null for a name to write');
    only(x, 'column', where); need(x.id === null || x.id === undefined || (typeof x.id === 'string' && x.id !== ''), where + ': id is a word');
    keysOf(x).forEach(function (k) { need(TAGS[k], where + ' has a key "' + k + '". It is pk, fk or uq'); }); oneOf(x.align, ['left', 'right', 'center'], where + ': align');
    need(x.type == null || typeof x.type === 'string', where + ': type is a word');
  }
  function open_(what, ok) { need(ok, what + ' is left for the learner, and its answer stands in the data'); }
  function checkTable(t, where) {
    var P, free;
    need(Array.isArray(t.cols) && t.cols.length, where + ' has no columns'); need(t.rows == null || Array.isArray(t.rows), where + ': rows is a list of rows');
    t.cols.forEach(function (c, i) { column(c, where + ', column ' + (i + 1)); });
    list(t.rows).forEach(function (r, i) {
      need(Array.isArray(r) && r.length === t.cols.length, 'row ' + (i + 1) + ' of ' + where + ' has ' + (Array.isArray(r) ? r.length : 'no') + ' values for ' + t.cols.length + ' columns');
      r.forEach(function (v) { need(v === null || has(['string', 'number', 'boolean'], typeof v), where + ', row ' + (i + 1) + ': a value is a word, a number, true, false or null'); });
    });
    ['ask', 'mark', 'on', 'new', 'gone'].forEach(function (k) {
      list(t[k]).forEach(function (s) {
        var p = typeof s === 'string' ? placeOf(s) : null, takes = { ask: null, mark: ['cell', 'row', 'col', 'head', 'name'], on: ['cell', 'row', 'col'], 'new': ['row', 'cell'], gone: ['row'] }[k];
        need(p && (!takes || has(takes, p.k)), k + ': there is no place "' + s + '" to take here'); need(p.r <= list(t.rows).length && p.c <= t.cols.length && (!/\d/.test(s) || !/[a-z]0/.test(s)), k + ': ' + where + ' has no place ' + s + '. Rows and columns are counted from 1');
      });
    });
    P = plan(t); free = P.ask;
    need(t.letters == null || typeof t.letters === 'boolean' || (Array.isArray(t.letters) && t.letters.length <= P.rows.length), where + ': letters is true, or a list with one for each row');
    need(t.widths == null || (Array.isArray(t.widths) && t.widths.length === P.n && t.widths.every(function (v) { return v === null || amount(v); })), where + ': widths has a number of millimetres or null for each column');
    need(t.more == null || typeof t.more === 'boolean' || typeof t.more === 'string', where + ': more is true or a few words');
    P.rows.forEach(function (r, i) { r.forEach(function (v, c) { open_('the cell r' + (i + 1) + 'c' + (c + 1), !P.open(i + 1, c + 1) || nothing(v)); need(!(named(P.fresh, 'row', i + 1) && named(P.gone, 'row', i + 1)), 'row ' + (i + 1) + ' of ' + where + ' is new and gone at the same time'); }); });
    P.cols.forEach(function (c, i) {
      if (named(free, 'head', i + 1)) open_('the name of column ' + (i + 1), c.id == null);
      if (P.askKey(i + 1)) open_('the key of column ' + (i + 1), !keysOf(c).length && c.to == null);
    });
    if (named(free, 'name', 0)) open_('the name of the table', t.name == null);
  }
  var CHECK = {
    table: function (it) { only(it, 'table', 'this table'); checkTable(it, it.name == null ? 'this table' : 'the table ' + it.name); },
    rel: function (it) {
      only(it, 'rel', 'this schema'); need(Array.isArray(it.cols) && it.cols.length, 'a schema without columns'); need(it.name == null || amount(it.name) || (typeof it.name === 'string' && it.name !== ''), 'the name of a schema is a word, or null for a line to write on');
      it.cols.forEach(function (c, i) { if (!amount(c)) column(c, 'column ' + (i + 1)); });
    },
    join: function (it) {
      var P, cols;
      only(it, 'join', 'this join');
      ['left', 'right'].forEach(function (k) { only(it[k], 'side', 'the table at the ' + k); checkTable(it[k], 'the table at the ' + k); need(list(it[k].rows).length && !it[k].widths, 'the table at the ' + k + ' needs rows, and no widths'); });
      need(it.on == null || (Array.isArray(it.on) && it.on.length === 2), 'on takes two names, a column of each table, or null for every row with every row');
      if (it.on) [it.left, it.right].forEach(function (t, k) { var at = atCol(t, it.on[k]); need(at >= 0, 'on: the table ' + t.name + ' has no column "' + it.on[k] + '"'); need(t.rows.every(function (r, i) { return !plan(t).open(i + 1, at + 1); }), 'on: a join needs every value of ' + t.name + '.' + it.on[k]); });
      list(it.rows).forEach(function (v) { need(it.left.rows.some(function (r) { return r[0] === v; }), 'rows: the table ' + it.left.name + ' has no row that begins with ' + v); });
      oneOf(it.kind, ['inner', 'left'], 'the kind'); oneOf(it['result-at'], ['right', 'below'], 'result-at'); oneOf(it.ask, ['result'], 'ask'); need(it.room == null || (amount(it.room) && it.room >= 1 && it.room <= 20), 'room is a small number of rows');
      need(it.ask == null || it.result, 'ask: "result" needs the names of its columns in result');
      if (!it.result) return;
      need(Array.isArray(it.result) && it.result.length, 'result takes names of columns');
      it.result.forEach(function (name) { var hits = typeof name === 'string' ? pick(it, name) : []; need(hits.length, 'result: there is no column "' + name + '"'); need(hits.length === 1, 'result: both tables have a column "' + name + '". Say ' + it.left.name + '.' + name + ' or ' + it.right.name + '.' + name); });
    },
    er: function (it) { only(it, 'er', 'this diagram'); need(it.boxes && typeof it.boxes === 'object' && keys(it.boxes).length, 'a diagram without boxes'); checkEr(it); },
    depends: function (it) {
      var ids, Z;
      only(it, 'depends', 'this drawing'); checkTable({ name: it.name, cols: it.cols, ask: it.ask, keys: it.keys }, it.name == null ? 'this table' : 'the table ' + it.name); need(it.deps == null || Array.isArray(it.deps), 'deps is a list');
      ids = it.cols.map(function (c) { return colOf(c).id; });
      list(it.deps).forEach(function (p, i) {
        var who = 'dependency ' + (i + 1), from = list(p.from), to = list(p.to);
        only(p, 'dep', who);
        if (p.hide) { open_(who, !from.length && !to.length); return; }
        from.concat(to).forEach(function (id) { need(id != null && has(ids, id), who + ': there is no column "' + id + '"'); }); need(from.length && to.length, who + ' has a column to start from and one that it leads to');
        to.forEach(function (id) { need(!has(from, id), who + ': "' + id + '" stands on both sides'); });
      });
      Z = hangs(it); Z.uses.forEach(function (u, k) { need(u.length < 2 || (u.length - 1) * 2.4 <= Z.widths[k] - 1.6, 'the column "' + ids[k] + '" is too narrow for ' + u.length + ' lines: a larger pad or w'); });
    },
    star: function (it) { only(it, 'star', 'this star'); need(typeof it.name === 'string' && it.round && typeof it.round === 'object', 'a star has the name of its middle, and round it at least two tables'); checkEr(star(it)); }
  };
  function checkEr(d) {
    var P, ask = list(d.ask), names = keys(d.boxes);
    oneOf(d.style, ['crow', 'diamond'], 'the style'); need(d.links == null || Array.isArray(d.links), 'links is a list');
    names.forEach(function (name) {
      var b = d.boxes[name], who = 'the box ' + name, mine;
      only(b, 'box', who); need(Array.isArray(b.at) && b.at.length === 2 && b.at.every(amount), who + ': at takes two numbers, the place of its middle'); need(b.fields == null || Array.isArray(b.fields), who + ': fields is a list of columns');
      list(b.fields).forEach(function (c, i) {
        var f = colOf(c), n = i + 1;
        column(c, who + ', field ' + n);
        if (has(ask, name + '.' + n)) open_('field ' + n + ' of ' + name, f.id == null);
        if (has(ask, name + '.keys') || has(ask, name + '.k' + n)) open_('the key of field ' + n + ' of ' + name, !keysOf(f).length && f.to == null);
        if (has(ask, name + '.t' + n)) open_('the type of field ' + n + ' of ' + name, f.type == null);
      });
      if (has(ask, name) || ('name' in b && b.name == null)) need(/^(box|entity|[a-z])[ -]?\d*$/i.test(name), 'the box ' + name + ' is to be named by the learner. Its key is a letter or "box1", because ' + name + ' looks like the answer');
      mine = boxPlan(name, b, d); need(b.w == null || b.w >= mine.least - 0.3, who + ' needs ' + one(mine.least) + ' mm, and w gives it ' + b.w);
    });
    list(d.links).forEach(function (l, i) {
      var who = 'link ' + (i + 1);
      only(l, 'link', who); [l.a, l.b].forEach(function (x) { need(has(names, x), who + ' names a box that is not there: ' + x); }); need(l.a !== l.b, who + ' leads from ' + l.a + ' to itself');
      ['at-a', 'at-b'].forEach(function (k, e) { need(l[k] == null || REACH[l[k]], who + ': an end is one of ' + keys(REACH).join(', ') + ', and not "' + l[k] + '"'); if (has(ask, 'l' + (i + 1) + 'ab'.charAt(e))) open_('the end of link ' + (i + 1) + ' at ' + (e ? l.b : l.a), l[k] == null || l[k] === 'blank'); });
      oneOf(l['side-a'], keys(WAY), who + ': the side'); oneOf(l['side-b'], keys(WAY), who + ': the side');
      if (has(ask, 'l' + (i + 1) + 'say')) open_('the verb of link ' + (i + 1), l.say == null);
      need(!l.hide || d.loose, who + ' is for the learner to draw, and its answer stands in the data: leave it out');
    });
    ask.forEach(function (a) {
      var m = /^l(\d+)(a|b|say)$/.exec(a), dot = String(a).indexOf('.'), name = dot < 0 ? a : a.slice(0, dot), rest = dot < 0 ? null : a.slice(dot + 1), q = /^[kt]?(\d+)$/.exec(rest);
      need(m ? +m[1] >= 1 && +m[1] <= list(d.links).length : has(names, name) && (rest === null || rest === 'keys' || (q && +q[1] >= 1 && +q[1] <= list(d.boxes[name].fields).length)), 'ask: there is no place "' + a + '"');
    });
    if (!d.loose) names.forEach(function (name) {     // a foreign key points at a key that is there
      list(d.boxes[name].fields).map(colOf).forEach(function (f) {
        var to = f.to == null ? null : String(f.to).split('.'), there;
        if (!to) return;
        need(has(names, to[0]), name + '.' + f.id + ' points at a box that is not there: ' + f.to); there = boxPlan(to[0], d.boxes[to[0]], d).rows;
        need(!there.length || there.some(function (r) { return to[1] ? r.f.id === to[1] : has(keysOf(r.f), 'pk') || r.noKey || r.noName; }), name + '.' + f.id + ' points at ' + f.to + (to[1] ? ', and there is no such column' : ', which has no primary key'));
      });
    });
  }
  T.takes = TAKES;                                    // for tools/db-printed.js, which tells a table of the pages from other data
  T.check = function (b) {
    need(b && b.t === 'db' && Array.isArray(b.items) && b.items.length, 'a block of tables without items');
    b.items.forEach(function (it) {
      need(it && CHECK[it.p], 'there is no picture "' + (it && it.p) + '"');
      CHECK[it.p](it);
      need(it.cap == null || typeof it.cap === 'string', 'cap is a line of words');
      need(it.size == null || (amount(it.size) && it.size >= 7), 'the letters of a picture are 7 pt or larger, and not ' + it.size);
      var bad = it.loose ? [] : T.flaws(it);
      need(!bad.length, 'the drawing has a flaw: ' + bad[0]);
    });
    return true;
  };

  // ---------- 5. the same thing in words. They tell the shape of a sign, and not what it means: a question may ask for that ----------
  var SHAPE = { one: 'two bars', 'none-one': 'a ring and a bar', many: 'a bar and a crow\u2019s foot', 'none-many': 'a ring and a crow\u2019s foot', bar: 'one bar', foot: 'a crow\u2019s foot', blank: 'a place to fill in' };
  function rowName(t, i) {                            // a row is called by its primary key, or by its first value
    var P = plan(t), at = P.cols.map(function (c) { return has(keysOf(c), 'pk'); }).indexOf(true), v = t.rows[i][P.pks === 1 ? at : 0];
    return 'row ' + (P.letter(i) || (nothing(v) || P.pks > 1 ? i + 1 : v)) + ' of ' + (t.name || 'the table');
  }
  function called(it, side) { return it[side].name || 'the table at the ' + side; }
  var WORDS = {
    join: function (it) {
      it = cut(it);
      var met = T.pairs(it), out = ['Two tables side by side: ' + called(it, 'left') + ' and ' + called(it, 'right') + '.'];
      if (it.lines === false) out.push('No lines are drawn between their rows.');
      else if (!it.on) out.push('A line leads from every row of ' + called(it, 'left') + ' to every row of ' + called(it, 'right') + '.');
      else it.left.rows.forEach(function (r, i) {
        var mine = met.filter(function (p) { return p[0] === i; }).map(function (p) { return rowName(it.right, p[1]); });
        out.push(capital(rowName(it.left, i)) + (mine.length ? ' has ' + (mine.length > 1 ? 'lines' : 'a line') + ' to ' + andList(mine) : ' has no line') + '.');
      });
      if (it.result) out.push(it.ask === 'result' ? 'Under them stands a third table, for you to fill in.' : 'Under them stands the table that comes out.');
      return out;
    },
    depends: function (it) {
      var P = plan(it), asked = P.ask.some(function (p) { return p.k === 'name'; });
      function column(c, i) { var k = keySays(c, P.pks); return (c.id == null ? 'a name to fill in' : c.id) + (P.askKey(i + 1) ? ' (key to fill in)' : k && it.keys !== false ? ' (' + k + ')' : ''); }
      return [(asked ? 'A table without a name' : it.name != null ? 'The table ' + it.name : 'A table') + ' with its columns: ' + P.cols.map(column).join(', ') + '.'].concat(list(it.deps).map(function (p, i) {
        var who = p.mark != null ? 'Line ' + p.mark : 'Line ' + (i + 1);
        return p.hide ? who + ': an empty line for you to draw on.' : who + ' starts at ' + andList(list(p.from)) + (list(p.from).length > 1 ? ' together' : '') + ' and leads to ' + andList(list(p.to)) + '.';
      }));
    },
    er: function (it) {
      var P = erPlan(it), out = [], open = P.all.filter(function (b) { return b.noTitle; }), lines = P.links.map(function (l, i) { return { l: l, i: i }; }).filter(function (x) { return !x.l.hide; });
      function name(b) { return b.noTitle ? (open.length > 1 ? 'box ' + (open.indexOf(b) + 1) + ' without a name' : 'the box without a name') : b.title; }
      function field(r, b) { var k = keySays(r.f, b.rows.filter(function (x) { return has(keysOf(x.f), 'pk'); }).length); return (r.noName ? 'a field to fill in' : r.f.id) + (r.noType ? ', type to fill in' : it.types && r.f.type ? ', ' + r.f.type : '') + (r.noKey ? ' (key to fill in)' : k && it.keys !== false ? ' (' + k + ')' : ''); }
      P.all.forEach(function (b) { out.push(capital(name(b)) + (b.rows.length ? ': ' + b.rows.map(function (r) { return field(r, b); }).join('; ') : ': a box without fields') + '.'); });
      lines.forEach(function (x) {
        var a = P.B[x.l.a], b = P.B[x.l.b], m = P.marks[x.i], s = P.says[x.i], both = m[0] !== null && m[1] !== null;
        function sign(e) { var many = has(['many', 'none-many', 'foot'], m[e]); return m[e] === null ? 'no sign' : m[e] === 'blank' ? SHAPE.blank : P.diamond ? (many ? (e === 0 && has(['many', 'none-many', 'foot'], m[1]) ? 'the letter M' : 'the letter N') : 'the number 1') : SHAPE[m[e]]; }
        out.push('A line from ' + name(a) + ' to ' + name(b) + (s && s.asked ? ', with a place for its verb' : s && s.word !== null ? ', with the word \u201c' + s.word + '\u201d' + (P.diamond ? ' in a diamond' : '') : P.diamond ? ', with an empty diamond' : '') + (x.l.mark ? ', marked ' + x.l.mark : '') + (both || m[0] !== null || m[1] !== null ? '. At ' + name(a) + ': ' + sign(0) + '. At ' + name(b) + ': ' + sign(1) + '.' : '.'));
      });
      if (!lines.length && P.all.length > 1) out.push('No lines are drawn between the boxes.');
      return out;
    }
  };
  T.inWords = function (it) { return it.p === 'star' ? WORDS.er(star(it)) : WORDS[it.p] ? WORDS[it.p](it) : []; };
  T.label = function (it) {
    var d, n, m;
    if (it.p === 'join') return 'Lines between the rows of two tables';
    if (it.p === 'depends') return 'The columns of a table' + (list(it.deps).length ? ' and ' + some(list(it.deps).length, 'line') + ' under them' : '');
    d = diagram(it); n = keys(d.boxes).length; m = list(d.links).filter(function (l) { return !l.hide; }).length;
    return capital(some(n, 'box', 'boxes')) + (m ? ' and ' + some(m, 'line') + ' between them' : '');
  };

  // ---------- 6. drawing, in a browser only ----------
  var SCALE = 5.2, FLOOR = 3.65, LEAST = 9, EDGE = 0.4, NS = 'http://www.w3.org/2000/svg';
  function f(v) { return String(Math.round(v * 100) / 100); }
  function into(e, kids) { [].concat(kids == null ? [] : kids).forEach(function (k) { if (k != null && k !== '') e.appendChild(typeof k === 'object' ? k : root.document.createTextNode(String(k))); }); return e; }
  function h(tag, cls, kids) { var e = root.document.createElement(tag); if (cls) e.className = cls.trim(); return into(e, kids); }
  function hidden(say) { return h('span', 'vh', say); }
  function s(tag, attrs, kids) { var e = root.document.createElementNS(NS, tag); keys(attrs).forEach(function (k) { e.setAttribute(k, typeof attrs[k] === 'number' ? f(attrs[k]) : attrs[k]); }); return into(e, kids); }

  // a table of the page. The heights of its rows are fixed (in rem), so that the lines of a join meet them
  var HIGH = { bar: 1.8, group: 1.45, tags: 1.3, names: 1.4, types: 1.15, row: 1.8, write: 2.15 };
  function rem(e, what, v) { e.style[what] = f(v) + 'rem'; return e; }
  function gap(say, cls) { return h('span', 'd-gap' + (cls ? ' ' + cls : ''), hidden(say)); }
  function headHigh(t, P) { return (list(t.groups).length ? HIGH.group : 0) + (P.tags ? HIGH.tags : 0) + HIGH.names + (t.types ? HIGH.types : 0) + 0.15; }
  function bar(t, P) { return t.name != null || named(P.ask, 'name', 0); }
  function rowHigh(t, P, i) { return t.cols.some(function (c, j) { return P.open(i + 1, j + 1); }) ? HIGH.write : HIGH.row; }
  function rowTop(t, P, i) { return (bar(t, P) ? HIGH.bar : 0) + headHigh(t, P) + range(i).reduce(function (sum, k) { return sum + rowHigh(t, P, k); }, 0); }
  var SIGN = { on: ['picked', 'M1.5 0.5L9 5L1.5 9.5Z'], fresh: ['new', 'M4 0.5H6V4H9.5V6H6V9.5H4V6H0.5V4H4Z'], gone: ['gone', 'M0.5 4H9.5V6H0.5Z'] };
  function value(v) { return v === null ? h('span', 'd-null', 'NULL') : v === '' ? hidden('empty') : v === true ? 'TRUE' : v === false ? 'FALSE' : String(v); }
  function tableOf(t) {
    var P = plan(t), cols = P.cols, n = P.n, lead = P.letters || P.signs, keyed = t.keys !== false, fixed = list(t.widths).length > 0, head, body, table, idAt = P.pks === 1 ? cols.map(function (c) { return has(keysOf(c), 'pk'); }).indexOf(true) : -1;
    function side(c) { return cols[c].align === 'center' ? ' mid' : P.right(c) ? ' num' : ''; }
    function ring(e, sides, say) { e.className += ' d-ring ' + sides; into(e, hidden(' (' + say + ')')); }
    function tags(c, i) {
      if (!P.tags) return null;
      if (P.askKey(i + 1)) return h('span', 'd-tags', gap('key to fill in', 'tag'));
      return h('span', 'd-tags', keysOf(c).map(function (k) { var e = h('span', 'd-tag ' + k, TAGS[k][0]); e.setAttribute('aria-hidden', 'true'); return e; }));
    }
    head = h('tr', '', cols.map(function (c, i) {
      var open = c.id == null || named(P.ask, 'head', i + 1), says = keyed ? keySays(c, P.pks) : '', th = h('th', side(i) + (i ? '' : ' d-first')), stack = h('span', 'd-stack', [
        tags(c, i), h('span', 'd-id' + (keyed && has(keysOf(c), 'pk') ? ' pk' : ''), open ? gap('name to fill in') : c.id), says ? hidden(', ' + says) : null,
        t.types ? h('span', 'd-type', 'type' in c && c.type === null ? gap('type to fill in') : c.type ? c.type : null) : null]);
      th.setAttribute('scope', 'col'); into(th, stack);
      if (named(P.mark, 'head', i + 1)) ring(th, 't r b l', 'ringed'); if (named(P.mark, 'col', i + 1)) into(th, hidden(' (ringed column)'));
      if (fixed && t.widths[i] != null) { rem(th, 'width', t.widths[i] * 0.34); th.className += ' wrap'; }
      return th;
    }));
    rem(head, 'height', headHigh(t, P) - (list(t.groups).length ? HIGH.group : 0));
    body = P.rows.map(function (r, i) {
      var fresh = named(P.fresh, 'row', i + 1), gone = named(P.gone, 'row', i + 1), on = named(P.on, 'row', i + 1), sign = fresh ? 'fresh' : gone ? 'gone' : on ? 'on' : null, whole = named(P.mark, 'row', i + 1), letter = P.letter(i), tr = h('tr', gone ? 'd-gone' : ''), first;
      r.forEach(function (v, c) {
        var open = P.open(i + 1, c + 1), lit = !open && (hit(P.on, i + 1, c + 1) || hit(P.fresh, i + 1, c + 1)), cell = h(c === idAt && !open && !letter ? 'th' : 'td', side(c) + (c ? '' : ' d-first') + (lit ? ' d-on' : '') + (open ? ' d-open' : '') + (fixed && t.widths[c] != null ? ' wrap' : ''), open ? gap('to fill in') : value(v)), col = named(P.mark, 'col', c + 1);
        if (cell.tagName === 'TH') cell.setAttribute('scope', 'row');
        if (named(P.mark, 'rows', 0) || P.mark.some(function (p) { return p.k === 'cell' && p.r === i + 1 && p.c === c + 1; })) ring(cell, 't r b l', 'ringed');
        else if (whole || col) { cell.className += ' d-ring' + (whole || i === 0 ? ' t' : '') + (whole || i === P.rows.length - 1 ? ' b' : '') + (col || c === 0 ? ' l' : '') + (col || c === n - 1 ? ' r' : ''); if (whole && !c) into(cell, hidden(' (ringed row)')); }
        if (!c) first = cell;
        tr.appendChild(cell);
      });
      if (sign && !lead) into(first, hidden(' (' + SIGN[sign][0] + ')'));
      if (lead) {
        first = h(letter ? 'th' : 'td', 'd-lead', [letter ? h('span', 'd-let', letter) : null, sign ? h('span', 'd-sign', s('svg', { viewBox: '0 0 10 10', 'aria-hidden': 'true' }, s('path', { d: SIGN[sign][1] }))) : null, sign ? hidden((letter ? ', ' : '') + SIGN[sign][0]) : null]);
        if (letter) first.setAttribute('scope', 'row');
        tr.insertBefore(first, tr.firstChild);
      }
      return fixed ? tr : rem(tr, 'height', rowHigh(t, P, i));
    });
    if (t.more) body.push(h('tr', 'd-more', [lead ? h('td', 'd-lead') : null, span(h('td', 'd-first', t.more === true ? 'and so on' : t.more), n)]));
    if (lead) head.insertBefore(h('td', 'd-lead'), head.firstChild);
    function span(e, k) { if (k > 1) e.setAttribute('colspan', k); return e; }
    function groups() {                               // a word over some columns, from and to
      var out = [lead ? h('td', 'd-lead') : null], at = 1;
      t.groups.forEach(function (g) { var e; if (g[1] > at) out.push(span(h('td', 'd-none' + (at === 1 ? ' d-first' : '')), g[1] - at)); e = span(h('th', 'd-group' + (g[1] === 1 ? ' d-first' : ''), g[0]), g[2] - g[1] + 1); e.setAttribute('scope', 'colgroup'); out.push(e); at = g[2] + 1; });
      if (at <= n) out.push(span(h('td', 'd-none'), n + 1 - at));
      return rem(h('tr', '', out), 'height', HIGH.group);
    }
    table = h('table', 'd-t' + (P.letters ? ' letters' : '') + (P.signs ? ' signs' : '') + (bar(t, P) ? '' : ' nobar') + (t.pad != null && t.pad < 1.5 ? ' tight' : ''), [
      bar(t, P) ? rem(h('caption', (named(P.ask, 'name', 0) ? 'open' : '') + (named(P.mark, 'name', 0) ? ' d-ring t r b l' : ''), h('span', 'd-bar', [named(P.ask, 'name', 0) ? gap('name of the table to fill in', 'long') : h('span', 'd-name', t.name), t.sub ? h('span', 'd-sub', t.sub) : null])), 'height', HIGH.bar) : null,
      h('thead', '', [list(t.groups).length ? groups() : null, head]), h('tbody', '', body)]);
    return table;
  }
  // a schema in one line, as text that wraps after its commas
  function schemaOf(it) {
    var cols = it.cols.map(function (c) { return amount(c) ? { long: c } : colOf(c); }), pks = cols.filter(function (c) { return has(keysOf(c), 'pk'); }).length, out = [];
    function line(long, say) { return rem(gap(say), 'width', Math.max(3, or(long, 20) * 0.3)); }
    cols.forEach(function (c, i) {
      var k = it.keys === false ? [] : keysOf(c), says = k.length ? keySays(c, pks) : '', last = i === cols.length - 1;
      out.push(h('span', 'd-part', [
        i ? null : typeof it.name === 'string' ? h('b', '', it.name) : line(amount(it.name) ? it.name : 24, 'name to fill in'), i ? null : '(',
        c.id == null ? line(c.long, 'column to fill in') : h(has(k, 'pk') ? 'u' : 'span', '', c.id), says ? hidden(' (' + says + ')') : null, has(k, 'fk') ? star_() : null, last ? ')' : ',']));
      if (!last) out.push(' ');
    });
    return h('p', 'd-rel', out);
  }
  function star_() { var e = h('span', '', '*'); e.setAttribute('aria-hidden', 'true'); return e; }
  // two tables with lines between the rows that meet, and under them what comes out
  function joinOf(it) {
    it = cut(it);
    var both = [it.left, it.right].map(function (t, k) { var o = {}; keys(t).forEach(function (x) { o[x] = t[x]; }); if (it.on && it['show-on'] !== false) o.on = list(t.on).concat('c' + (atCol(t, it.on[k]) + 1)); return o; }), P = both.map(plan), wide = 4.4, out, high, svg, ends;
    high = most(both.map(function (t, k) { return rowTop(t, P[k], t.rows.length); }));
    svg = s('svg', { 'class': 'd-lines', viewBox: '0 0 ' + f(wide * 10) + ' ' + f(high * 10), 'aria-hidden': 'true' });
    rem(rem(svg, 'width', wide), 'height', high);
    if (it.lines !== false) T.pairs(it).forEach(function (p) {
      ends = [0, 1].map(function (k) { return [k ? wide * 10 - 3 : 3, 10 * (rowTop(both[k], P[k], p[k]) + rowHigh(both[k], P[k], p[k]) / 2)]; });
      into(svg, [s('line', { x1: ends[0][0], y1: ends[0][1], x2: ends[1][0], y2: ends[1][1] })].concat(ends.map(function (q) { return s('circle', { cx: q[0], cy: q[1], r: 1.5 }); })));
    });
    out = [h('div', 'd-pair', [tableOf(both[0]), svg, tableOf(both[1])])];
    if (it.result) out.push(h('div', 'd-then', [s('svg', { viewBox: '0 0 10 14', 'aria-hidden': 'true' }, s('path', { d: 'M4 0H6V8H9.5L5 14L0.5 8H4Z' })), hidden('What comes out:')]), tableOf(T.result(it)));
    return h('div', 'd-join', out);
  }
  function pen(it) {                                  // an empty picture, and the marks that a diagram is made of
    var r = T.reach(it), w = r[2] - r[0] + 2 * EDGE, high = r[3] - r[1] + 2 * EDGE, small = 99, P, svg = s('svg', { 'class': 'gk', viewBox: [r[0] - EDGE, r[1] - EDGE, w, high].map(f).join(' '), width: w * SCALE, height: high * SCALE, role: 'img', 'aria-label': T.label(it) + '. The same is given in words under the picture.' });
    P = {
      put: function (tag, cls, attrs, text) { attrs['class'] = 'd-' + cls; svg.appendChild(s(tag, attrs, text)); },
      line: function (cls, x1, y1, x2, y2) { P.put('line', cls, { x1: x1, y1: y1, x2: x2, y2: y2 }); },
      path: function (cls, d) { P.put('path', cls, { d: d.map(function (v) { return typeof v === 'number' ? f(v) : v; }).join(' ') }); },
      rect: function (cls, x, y, ww, hh, rr) { P.put('rect', cls, { x: x, y: y, width: ww, height: hh, rx: rr || 0 }); },
      dot: function (cls, x, y, rr) { P.put('circle', cls, { cx: x, cy: y, r: rr }); },
      text: function (cls, x, y, pt, words, end) { var mm = pt * PT; small = Math.min(small, mm); P.put('text', cls, { x: x, y: y + 0.345 * mm, 'font-size': mm, 'text-anchor': end || 'middle' }, String(words)); },   // y is the middle of the capitals
      done: function () { svg.style.minWidth = f(w * Math.max(FLOOR, LEAST / small)) + 'px'; return svg; }
    };
    return P;
  }
  function diagramOf(it) {
    var d = diagram(it), E = erPlan(d), P = pen(it);
    function shown(l) { return !l.hide; }
    function end(i, e) { var pts = E.paths[i]; return { p: pts[e ? pts.length - 1 : 0], w: WAY[E.sides[i][e]], m: E.marks[i][e] }; }
    function sign(q) {                                // the marks at the end of a line: q.p lies on the edge of the box, q.w leads away from it
      function at(far, off) { return [q.p[0] + q.w[0] * far - q.w[1] * off, q.p[1] + q.w[1] * far + q.w[0] * off]; }
      function stroke(a, b) { P.line('wire', a[0], a[1], b[0], b[1]); }
      function bar(far) { stroke(at(far, -1.6), at(far, 1.6)); }
      function ring(far) { P.dot('zero', at(far, 0)[0], at(far, 0)[1], 1.15); }
      function foot() { stroke(at(3.3, 0), at(0, -1.8)); stroke(at(3.3, 0), at(0, 1.8)); }
      if (q.m === 'one') { bar(2.2); bar(3.8); } else if (q.m === 'none-one') { bar(2.2); ring(4.7); } else if (q.m === 'many') { foot(); bar(4.5); } else if (q.m === 'none-many') { foot(); ring(4.6); }
      else if (q.m === 'bar') bar(2.4); else if (q.m === 'foot') foot();
      else if (q.m === 'blank') { P.dot('blank', at(4.2, 0)[0], at(4.2, 0)[1], 3.7); P.line('thin', at(0, 0)[0], at(0, 0)[1], at(7.9, 0)[0], at(7.9, 0)[1]); }
    }
    E.links.forEach(function (l, i) {
      if (!shown(l)) return;
      P.path('wire', [].concat.apply([], E.paths[i].map(function (p, k) { return [k ? 'L' : 'M', p[0], p[1]]; })));
      if (!E.diamond) [0, 1].forEach(function (e) { if (end(i, e).m !== null) sign(end(i, e)); });
    });
    E.all.forEach(function (b) {
      var y = b.y0 + b.headH + 0.5, x = b.x0 + 1.8 + b.tagW, low = b.y0 + b.headH - (b.rows.length ? 1.3 : 2.2);
      P.rect('ground', b.x0, b.y0, b.w, b.h, 0.9);
      if (b.noTitle) P.line('rule', b.x0 + 2, low, b.x1 - 2, low);
      else { P.path('head', ['M', b.x0 + 0.9, b.y0, 'H', b.x1 - 0.9, 'Q', b.x1, b.y0, b.x1, b.y0 + 0.9].concat(b.rows.length ? ['V', b.y0 + b.headH, 'H', b.x0] : ['V', b.y1 - 0.9, 'Q', b.x1, b.y1, b.x1 - 0.9, b.y1, 'H', b.x0 + 0.9, 'Q', b.x0, b.y1, b.x0, b.y1 - 0.9], ['V', b.y0 + 0.9, 'Q', b.x0, b.y0, b.x0 + 0.9, b.y0, 'Z'])); P.text('title', b.x, b.y0 + b.headH / 2, b.size + 0.6, b.title); }
      if (b.rows.length) P.line('cut', b.x0, b.y0 + b.headH, b.x1, b.y0 + b.headH);
      b.rows.forEach(function (r) {
        var m = y + r.h / 2, tx = x + b.nameW + 2.4, w = mono(r.f.id || '', b.size), k = keysOf(r.f);
        if (r.noKey) P.rect('askbox', b.x0 + 1.2, m - 2.2, 8, 4.4, 0.5);
        else if (b.tagW) k.forEach(function (tag, n) { P.rect('key ' + tag, b.x0 + 1.5 + n * 4.9, m - 1.5, 4.3, 3, 0.5); P.text('keyname ' + tag, b.x0 + 3.65 + n * 4.9, m, 7, TAGS[tag][0]); });
        if (r.noName) P.line('rule', x, y + r.h - 1.3, x + b.nameW, y + r.h - 1.3);
        else { P.text('field', x, m, b.size, r.f.id, 'start'); if (has(k, 'pk') && d.keys !== false) P.line('under', x, m + 0.345 * b.size * PT + 0.55, x + w, m + 0.345 * b.size * PT + 0.55); }
        if (r.noType) P.line('rule', tx, y + r.h - 1.3, tx + b.typeW, y + r.h - 1.3); else if (d.types && r.f.type) P.text('kind', tx, m, 7, r.f.type, 'start');
        y += r.h;
      });
      P.rect('frame', b.x0, b.y0, b.w, b.h, 0.9);
    });
    E.says.forEach(function (q) {
      var x, m;
      if (!q) return;
      x = q.x - q.w / 2; m = q.y;
      if (E.diamond) { P.path('diamond', ['M', x, m, 'L', q.x, m - q.h / 2, 'L', x + q.w, m, 'L', q.x, m + q.h / 2, 'Z']); if (q.asked) P.line('rule', q.x - 6, m + 1.6, q.x + 6, m + 1.6); else if (q.word !== null) P.text('verb', q.x, m, 8, q.word); return; }
      if (q.asked) { P.line('rule', x, m + 1.8, x + q.w, m + 1.8); return; }
      if (q.turn === 'left') { P.path('way', ['M', x + 1.7, m - 0.95, 'L', x, m, 'L', x + 1.7, m + 0.95, 'Z']); P.text('verb', x + 2.5, m, 8, q.word, 'start'); return; }
      P.text('verb', x + q.w - 2.4, m, 8, q.word, 'end'); x += q.w - 1.8;
      P.path('way', q.turn === 'right' ? ['M', x, m - 0.95, 'L', x + 1.7, m, 'L', x, m + 0.95, 'Z'] : q.turn === 'down' ? ['M', x, m - 0.85, 'L', x + 1.9, m - 0.85, 'L', x + 0.95, m + 0.85, 'Z'] : ['M', x, m + 0.85, 'L', x + 1.9, m + 0.85, 'L', x + 0.95, m - 0.85, 'Z']);
    });
    E.links.forEach(function (l, i) {
      var k, pts = E.paths[i], ends = [end(i, 0), end(i, 1)];
      function many(m) { return has(['many', 'none-many', 'foot'], m); }
      if (!shown(l)) return;
      if (E.diamond) ends.forEach(function (q, e) {   // 1 and N beside the line, and M and N where both ends are many
        var x = beside(q.p, q.w)[0], y = beside(q.p, q.w)[1];
        if (q.m === 'blank') P.rect('askbox', x - 2.9, y - 3.1, 5.8, 5.8, 0.5); else if (q.m !== null) P.text('number', x, y, 9.6, !many(q.m) ? '1' : e === 0 && many(ends[1].m) ? 'M' : 'N');
      });
      if (l.mark != null) { k = longest(pts); P.dot('ringlet', (pts[k][0] + pts[k + 1][0]) / 2, (pts[k][1] + pts[k + 1][1]) / 2, 1.85); P.text('letter', (pts[k][0] + pts[k + 1][0]) / 2, (pts[k][1] + pts[k + 1][1]) / 2, 7, l.mark); }
    });
    return P.done();
  }
  function hangsOf(it) {
    var P = pen(it), Z = hangs(it), y0 = Z.top + Z.tagH, keyed = it.keys !== false;
    Z.deps.map(function (p, i) { return i; }).reverse().forEach(function (i) {   // the lowest lane first: a line on its way down passes under the lanes above it, and a gap says that they do not meet
      var p = Z.deps[i], y = Z.h0 + (i + 1) * Z.gap, all;
      if (p.hide) P.line('rule', 0, y, Z.w0, y);
      else {
        all = Z.touch(i);
        P.line('under-lane', least(all), y, most(all), y); P.line('wire', least(all), y, most(all), y);
        p.from.forEach(function (k) { var x = Z.x(k, i); P.line('wire', x, Z.h0 + 1.2, x, y); P.dot('start', x, Z.h0 + 1.3, 0.8); });
        p.to.forEach(function (k) { var x = Z.x(k, i); P.line('wire', x, Z.h0 + 2, x, y); P.path('tip', ['M', x, Z.h0 + 0.3, 'L', x + 1.05, Z.h0 + 2.5, 'L', x - 1.05, Z.h0 + 2.5, 'Z']); });
      }
      if (p.mark !== null) { P.dot('ringlet', Z.letters[i], y, 1.85); P.text('letter', Z.letters[i], y, 7, p.mark); }
    });
    P.rect('ground', 0, 0, Z.w0, Z.h0, 0.9); P.rect('pale', 0, Z.top, Z.w0, Z.h0 - Z.top);
    if (named(Z.P.ask, 'name', 0)) P.line('rule', 1.5, Z.top - 1.2, Z.w0 - 1.5, Z.top - 1.2);
    else if (Z.top) { P.path('black', ['M', 0, Z.top, 'V', 0.9, 'Q', 0, 0, 0.9, 0, 'H', Z.w0 - 0.9, 'Q', Z.w0, 0, Z.w0, 0.9, 'V', Z.top, 'Z']); P.text('title on', Z.pad, Z.top / 2, 8, it.name, 'start'); }
    Z.P.cols.forEach(function (c, i) {
      var x = Z.xs[i] + Z.pad, m = y0 + Z.nameH / 2, at = x, k = keyed ? keysOf(c) : [];
      if (i) P.line('grey', Z.xs[i], Z.top, Z.xs[i], Z.h0);
      if (Z.tagH && Z.P.askKey(i + 1)) P.rect('askbox', x, Z.top + 1, 7.4, 4, 0.5);
      else if (Z.tagH) k.forEach(function (tag) { P.rect('key ' + tag, at, Z.top + Z.tagH / 2 - 1.25, WIDE[tag], 3, 0.5); P.text('keyname ' + tag, at + WIDE[tag] / 2, Z.top + Z.tagH / 2 + 0.25, 7, TAGS[tag][0]); at += WIDE[tag] + 0.8; });
      if (Z.open[i]) P.line('rule', x - 0.3, y0 + Z.nameH - 1.2, Z.xs[i] + Z.widths[i] - Z.pad + 0.3, y0 + Z.nameH - 1.2);
      else { P.text('field', x, m, Z.head, c.id, 'start'); if (has(k, 'pk')) P.line('under', x, m + 0.345 * Z.head * PT + 0.55, x + mono(c.id, Z.head), m + 0.345 * Z.head * PT + 0.55); }
    });
    P.rect('frame', 0, 0, Z.w0, Z.h0, 0.9);
    return P.done();
  }
  var DRAW = { table: tableOf, join: joinOf, er: diagramOf, star: diagramOf, depends: hangsOf };
  // one picture in its frame. watch: a function that makes the frame slide, as for the flowcharts. A schema is a line of text and needs no frame
  T.picture = function (it, watch) {
    var fig = h('figure', 'fc1 d1' + (it.p === 'rel' ? ' line' : it.p === 'table' || it.p === 'join' ? '' : ' er')), table = it.p === 'table', name = it.cap || (table ? (it.name ? 'The table ' + it.name : 'The table') : it.p === 'join' ? 'The two tables' : 'The diagram'), frame;
    if (it.cap) fig.appendChild(h('figcaption', 'fctag', it.cap));
    if (it.p === 'rel') { fig.appendChild(schemaOf(it)); return fig; }
    frame = h('div', 'fcpic d-pic', DRAW[it.p](it));
    frame.setAttribute('role', 'group');
    frame.setAttribute('aria-label', name + (table ? '' : ', as a picture'));
    fig.appendChild(frame);
    fig.appendChild(h('p', 'fcslide', 'Slide the ' + (table ? 'table' : 'picture') + ' sideways to see the rest of it.'));
    if (watch) watch(frame); else frame.tabIndex = 0;
    if (!table) fig.appendChild(h('details', 'fold fcwords', [h('summary', '', (/[.:,?]|(\S+ ){5}/.test(name) ? 'The picture' : name) + ' in words'), h('ol', '', T.inWords(it).map(function (line) { return h('li', '', line); }))]));
    return fig;
  };
  T.draw = function (b, watch) {
    T.check(b);
    return h('div', 'fcs', b.items.map(function (it) { return T.picture(it, watch); }));
  };

  if (node) module.exports = T; else root.SSBD_TABLES = T;
})(typeof window !== 'undefined' ? window : this);
