/* A flowchart as plain data: this file walks it and draws it.
   The data is that of books/code/flowchart_model.py, which made the pages of flat B1.1.4:
     n     boxes by id: [column, row, kind, text]. kind is end, box, io, ask or dot (a connector).
           A column is in centimetres from the main line. A row counts from the top.
     e     arrows: [from, to, label, way]. label is "yes" or "no" on the two arrows that leave an ask.
           way.via is the corners in order, each [column, row]. A half row is the gap below that row.
           way.join is a point where the arrow ends on another line, in place of the side of the box that it leads to.
     run   only for a box written in plain words: what it does, in the notation of the model
     gap   optional: the gap in millimetres below a row, by row number
   walk() follows a chart as run() of the model does. tools/check-site.js walks charts with both and compares them
   step for step. place() puts every shape and every arrow where books/typeset/flowchart.typ puts it on paper.
   A character of the mono font is 0.6 em wide, so the size of a shape comes from its words alone: it is the same
   in a browser and in a test. One thing differs from the model: a whole number that comes out of a division that
   was not whole is written as 5 here and as 5.0 there. So ÷ belongs in a question of a diamond, never in an OUTPUT. */
(function (root) {
  'use strict';
  var node = typeof module !== 'undefined' && module.exports;
  var KINDS = ['end', 'box', 'io', 'ask', 'dot'];
  var WORDS = ['and', 'or', 'not', 'mod', 'div', 'INPUT', 'OUTPUT', 'START', 'END'];
  function has(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
  function copy(x) { return JSON.parse(JSON.stringify(x)); }

  // ---------- reading the words of a box ----------
  function tokens(text) {
    var re = /\s*(?:(\d+)|"([^"]*)"|([A-Za-z_][A-Za-z_0-9]*)|(←|≠|≤|≥|=|<|>|\+|−|×|÷|\(|\)|,|\?))/y, out = [], at = 0, m;
    text = String(text).split(/\s+/).filter(Boolean).join(' ');
    while (at < text.length) {
      re.lastIndex = at;
      m = re.exec(text);
      if (!m) throw new Error('cannot read "' + text.slice(at) + '" in "' + text + '"');
      at = re.lastIndex;
      if (m[1] !== undefined) out.push(['num', parseInt(m[1], 10)]);
      else if (m[2] !== undefined) out.push(['str', m[2]]);
      else if (m[3] !== undefined) out.push([WORDS.indexOf(m[3]) >= 0 ? 'op' : 'name', m[3]]);
      else out.push(['op', m[4]]);
    }
    return out;
  }
  // reads a value from tokens: the usual order of operations, worked out as it reads
  function Reader(toks, values, calls, box) { this.t = toks; this.i = 0; this.values = values; this.calls = calls; this.box = box; }
  Reader.prototype = {
    peek: function () { return this.i < this.t.length ? this.t[this.i] : [null, null]; },
    more: function () { return this.i < this.t.length; },
    take: function (kind, value) {
      var p = this.peek();
      if (p[0] !== kind || (value != null && p[1] !== value)) throw new Error('box ' + this.box + ': expected ' + (value || kind) + ', found ' + JSON.stringify(p[1]));
      this.i++;
      return p[1];
    },
    sign: function () {
      var p = this.peek(), k;
      if (p[0] === 'op') for (k = 0; k < arguments.length; k++) if (arguments[k] === p[1]) { this.i++; return p[1]; }
      return null;
    },
    value: function () {
      var a = this.both(), b;
      while (this.sign('or')) { b = this.both(); a = this.truth(a) || this.truth(b); }
      return a;
    },
    both: function () {
      var a = this.negated(), b;
      while (this.sign('and')) { b = this.negated(); a = this.truth(a) && this.truth(b); }
      return a;
    },
    negated: function () { return this.sign('not') ? !this.truth(this.negated()) : this.compared(); },
    compared: function () {
      var a = this.summed(), s = this.sign('=', '≠', '<', '≤', '>', '≥'), b;
      if (!s) return a;
      b = this.summed();
      if (typeof a !== typeof b) throw new Error('box ' + this.box + ': cannot compare ' + JSON.stringify(a) + ' with ' + JSON.stringify(b));
      return s === '=' ? a === b : s === '≠' ? a !== b : s === '<' ? a < b : s === '≤' ? a <= b : s === '>' ? a > b : a >= b;
    },
    summed: function () {
      var a = this.multiplied(), s, b;
      for (;;) {
        s = this.sign('+', '−');
        if (!s) return a;
        b = this.multiplied();
        a = s === '+' ? this.number(a) + this.number(b) : this.number(a) - this.number(b);
      }
    },
    multiplied: function () {
      var a = this.signed(), s, x, y;
      for (;;) {
        s = this.sign('×', '÷', 'div', 'mod');
        if (!s) return a;
        x = this.number(a);
        y = this.number(this.signed());
        if (s === '×') a = x * y;
        else if (y === 0) throw new Error('box ' + this.box + ': a division by 0');
        else if (s === 'mod') a = x - y * Math.floor(x / y);
        else a = s === 'div' || x - y * Math.floor(x / y) === 0 ? Math.floor(x / y) : x / y;
      }
    },
    signed: function () { return this.sign('−') ? 0 - this.number(this.signed()) : this.atom(); },
    atom: function () {
      var p = this.peek(), k = p[0], v = p[1], args, a;
      if (k === 'num' || k === 'str') { this.i++; return v; }
      if (k === 'name') {
        this.i++;
        if (this.sign('(')) {
          args = [];
          if (!this.sign(')')) {
            args.push(this.value());
            while (this.sign(',')) args.push(this.value());
            this.take('op', ')');
          }
          if (!has(this.calls, v)) throw new Error('box ' + this.box + ': no helper called ' + v);
          return this.calls[v].apply(null, args);
        }
        if (!has(this.values, v)) throw new Error('box ' + this.box + ': ' + v + ' has no value yet');
        return this.values[v];
      }
      if (this.sign('(')) { a = this.value(); this.take('op', ')'); return a; }
      throw new Error('box ' + this.box + ': a value was expected, found ' + JSON.stringify(v));
    },
    number: function (a) { if (typeof a !== 'number') throw new Error('box ' + this.box + ': ' + JSON.stringify(a) + ' is not a number'); return a; },
    truth: function (a) { if (typeof a !== 'boolean') throw new Error('box ' + this.box + ': ' + JSON.stringify(a) + ' is not yes or no'); return a; }
  };
  function show(v) { return v === true ? 'yes' : v === false ? 'no' : String(v); }   // a value as OUTPUT writes it

  // ---------- walking a chart ----------
  function exits(chart, box) { return chart.e.filter(function (e) { return e[0] === box; }); }
  function start(chart) {
    var first = Object.keys(chart.n).filter(function (i) { return chart.n[i][2] === 'end' && chart.n[i][3] === 'START'; });
    if (first.length !== 1) throw new Error('a chart has one START');
    return first[0];
  }
  function twin(chart, dot) {   // the connector with the same letter where the flow goes on
    var letter = chart.n[dot][3];
    var others = Object.keys(chart.n).filter(function (i) { return chart.n[i][2] === 'dot' && chart.n[i][3] === letter && i !== dot && exits(chart, i).length; });
    if (others.length !== 1) throw new Error('connector ' + letter + ' needs one place to go on');
    return others[0];
  }
  // the shape of a chart: one START, an END, every box with the right arrows, and every box on a path from START
  function check(chart) {
    var nodes = chart.n, ids = Object.keys(nodes), seen = {}, todo, box;
    ids.forEach(function (id) {
      var n = nodes[id], out = exits(chart, id);
      if (KINDS.indexOf(n[2]) < 0) throw new Error('box ' + id + ': kind ' + n[2]);
      if (n[2] === 'ask') { if (out.map(function (e) { return e[2]; }).sort().join() !== 'no,yes') throw new Error('box ' + id + ': an ask needs one yes and one no'); }
      else if (n[2] === 'end' && n[3] === 'END') { if (out.length) throw new Error('box ' + id + ': nothing leaves END'); }
      else if (n[2] === 'dot') { if (out.length > 1) throw new Error('connector ' + id + ': one way on at most'); if (!out.length) twin(chart, id); }
      else if (out.length !== 1 || out[0][2]) throw new Error('box ' + id + ': one arrow without a label leaves it');
    });
    chart.e.forEach(function (e) { if (!has(nodes, e[0]) || !has(nodes, e[1])) throw new Error('arrow ' + e[0] + ' to ' + e[1] + ': both ends must be boxes'); });
    if (!ids.some(function (id) { return nodes[id][2] === 'end' && nodes[id][3] === 'END'; })) throw new Error('a chart has an END');
    todo = [start(chart)];
    while (todo.length) {
      box = todo.pop();
      if (seen[box]) continue;
      seen[box] = true;
      exits(chart, box).forEach(function (e) { todo.push(e[1]); });
      if (nodes[box][2] === 'dot' && !exits(chart, box).length) todo.push(twin(chart, box));
    }
    ids.forEach(function (id) { if (!seen[id]) throw new Error('no path from START reaches box ' + id); });
    return true;
  }
  // walks the chart from START. Gives the steps, the outputs, and why it stopped: END, limit or no input
  function walk(chart, inputs, calls, limit) {
    var nodes = chart.n, waiting = (inputs || []).slice(), values = {}, steps = [], outputs = [], why = null, here = start(chart);
    var mine = {}, kind, text, step, nxt, r, toks, names, items, said, k;
    for (k in calls || {}) mine[k] = calls[k];
    if (!has(mine, 'MORE')) mine.MORE = function () { return waiting.length > 0; };
    if (limit == null) limit = 5000;
    while (why === null) {
      if (steps.length >= limit) { why = 'limit'; break; }
      kind = nodes[here][2];
      text = chart.run && has(chart.run, here) ? chart.run[here] : nodes[here][3];
      step = { box: here, kind: kind, said: null, set: {}, read: {}, out: null };
      nxt = null;
      if (kind === 'end') {
        if (text === 'END') why = 'END';
      } else if (kind === 'dot') {
        if (!exits(chart, here).length) nxt = twin(chart, here);
      } else if (kind === 'ask') {
        r = new Reader(tokens(text), values, mine, here);
        said = r.truth(r.value()) ? 'yes' : 'no';
        r.take('op', '?');
        if (r.more()) throw new Error('box ' + here + ': nothing follows the question mark');
        step.said = said;
        nxt = exits(chart, here).filter(function (e) { return e[2] === said; })[0][1];
      } else if (kind === 'io') {
        toks = tokens(text);
        if (!toks.length) throw new Error('box ' + here + ': INPUT or OUTPUT');
        if (toks[0][0] === 'op' && toks[0][1] === 'INPUT') {
          names = toks.slice(1).filter(function (t) { return t[0] === 'name'; }).map(function (t) { return t[1]; });
          if (toks.length !== 2 * names.length || !names.length) throw new Error('box ' + here + ': INPUT takes names with commas between them');
          if (waiting.length < names.length) { why = 'no input'; break; }
          for (k = 0; k < names.length; k++) values[names[k]] = step.read[names[k]] = waiting.shift();
        } else {
          if (!(toks[0][0] === 'op' && toks[0][1] === 'OUTPUT')) throw new Error('box ' + here + ': INPUT or OUTPUT');
          r = new Reader(toks.slice(1), values, mine, here);
          items = [r.value()];
          while (r.sign(',')) items.push(r.value());
          if (r.more()) throw new Error('box ' + here + ': cannot read the end of the OUTPUT');
          step.out = items.map(show).join(', ');
          outputs.push(step.out);
        }
      } else {
        text.split('\n').forEach(function (line) {
          var t = tokens(line), rd;
          if (t.length > 1 && t[1][0] === 'op' && t[1][1] === '←') {
            rd = new Reader(t.slice(2), values, mine, here);
            values[t[0][1]] = step.set[t[0][1]] = rd.value();
          } else {
            rd = new Reader(t, values, mine, here);
            rd.value();
          }
          if (rd.more()) throw new Error('box ' + here + ': cannot read the end of "' + line + '"');
        });
      }
      steps.push(step);
      if (why === null) here = nxt !== null ? nxt : exits(chart, here)[0][1];
    }
    return { steps: steps, outputs: outputs, ended: why === 'END', why: why, values: values, left: waiting };
  }
  function path(result) { return result.steps.map(function (s) { return s.box; }); }   // the boxes in the order of the walk
  function visits(result) {   // how many times the walk came to each box
    var n = {};
    result.steps.forEach(function (s) { n[s.box] = (n[s.box] || 0) + 1; });
    return n;
  }
  /* A trace table: one row for the values set before the loop, then one row for each pass that changes a value.
     head is the box where a pass begins. Every row holds the value of every name at the end of the pass, also of a
     name that the pass left alone. An output is written in the row of the pass where it happened. When the last
     question says no and an output follows, it goes in the last row. */
  function table(result, head, names) {
    var rows = [], now = {}, changed = false, outs = [];
    names.forEach(function (n) { now[n] = ''; });
    function close() {
      var row, last;
      if (changed || (outs.length && !rows.length)) {
        row = {};
        names.forEach(function (n) { row[n] = now[n]; });
        row.OUTPUT = outs.join('; ');
        rows.push(row);
      } else if (outs.length) {
        last = rows[rows.length - 1];
        last.OUTPUT = [last.OUTPUT].concat(outs).filter(function (x) { return x; }).join('; ');
      }
      changed = false;
      outs = [];
    }
    result.steps.forEach(function (s) {
      if (s.box === head) close();
      [s.read, s.set].forEach(function (o) {
        Object.keys(o).forEach(function (name) {
          if (has(now, name)) now[name] = o[name];
          changed = true;
        });
      });
      if (s.out !== null) outs.push(s.out);
    });
    close();
    return rows;
  }
  // a copy of the chart with one arrow changed: old and new are [from, to, label] and more
  function withArrow(chart, old, neu) {
    var c = copy(chart), found = [];
    c.e.forEach(function (e, i) { if (e[0] === old[0] && e[1] === old[1] && (e[2] || '') === (old[2] || '')) found.push(i); });
    if (found.length !== 1) throw new Error('no arrow from ' + old[0] + ' to ' + old[1]);
    c.e[found[0]] = neu.slice();
    return c;
  }
  // a copy of the chart with new words in one box
  function withBox(chart, box, text) {
    var c = copy(chart);
    c.n[box][3] = text;
    if (c.run) delete c.run[box];
    return c;
  }
  // a copy of the chart without one box: every arrow that led to it leads to the box after it
  function withoutBox(chart, box) {
    var c = copy(chart), out = exits(c, box);
    if (out.length !== 1) throw new Error('box ' + box + ': only a box with one way out can be taken out');
    c.e = c.e.filter(function (e) { return e[0] !== box; }).map(function (e) { return e[1] === box ? [e[0], out[0][1], e[2] || ''] : e; });
    delete c.n[box];
    if (c.run) delete c.run[box];
    return c;
  }

  // ---------- placing a chart: every length is in millimetres, as on paper ----------
  var SIZE = 7 * 0.3528, EM = 0.6, GAP = 2.8;   // words of 7 pt, a character 0.6 em wide, and the gap below a row
  function same(u, v) { return Math.abs(u - v) < 0.05; }
  function place(d, o) {
    o = o || {};
    var numbers = o.numbers !== false, unit = d.unit || 10, gaps = d.gap || {}, lh = SIZE * 1.36, ids = Object.keys(d.n), shape = {}, r;
    ids.forEach(function (id) {
      var n = d.n[id], kind = n[2], opt = n[4] || {}, ls = String(n[3]).split('\n');
      var tw = Math.max.apply(null, ls.map(function (l) { return l.length * EM * SIZE; })), th = ls.length * lh, w, h, slant = 0, a, b;
      if (kind === 'end') { w = Math.max(tw + 6, 13); h = 4.5; }
      else if (kind === 'box') { w = Math.max(tw + 4.6, 14.5); h = th + 1.5; }
      else if (kind === 'io') { w = Math.max(tw + 7.4, 16.5); h = th + 1.5; slant = 2.0; }
      else if (kind === 'ask') { b = th / 2 + 3.0; a = (tw / 2 + 0.7) / (1 - ((th - 1.2) / 2) / b); w = 2 * Math.max(a, 9.5); h = 2 * b; }
      else { w = 5.2; h = 5.2; }
      if (opt.w) w = opt.w;
      if (opt.h) h = opt.h;
      shape[id] = { id: id, kind: kind, lines: ls, w: w, h: h, slant: slant, col: n[0], row: n[1], blank: !!opt.blank };
    });
    // rows: every row is as high as its highest shape, and a half row is the middle of the gap below it
    var lastRow = Math.max.apply(null, ids.map(function (id) { return shape[id].row; })), band = [], tops = [0];
    for (r = 0; r <= lastRow; r++) band.push(Math.max.apply(null, [0].concat(ids.filter(function (id) { return shape[id].row === r; }).map(function (id) { return shape[id].h; }))));
    var gapBelow = function (row) { return has(gaps, String(row)) ? gaps[String(row)] : GAP; };
    for (r = 0; r < lastRow; r++) tops.push(tops[r] + band[r] + gapBelow(r));
    var centre = function (row) { return tops[row] + band[row] / 2; };
    var yOf = function (row) {
      if (row <= 0) return centre(0) + row * (band[0] + GAP);
      if (row >= lastRow) return centre(lastRow) + (row - lastRow) * (band[lastRow] + GAP);
      var k = Math.floor(row), t = row - k, mid = tops[k] + band[k] + gapBelow(k) / 2;
      return t === 0 ? centre(k) : t <= 0.5 ? centre(k) + (mid - centre(k)) * t * 2 : mid + (centre(k + 1) - mid) * (t - 0.5) * 2;
    };
    ids.forEach(function (id) { shape[id].x = shape[id].col * unit; shape[id].y = yOf(shape[id].row); });
    var side = function (s, to) {
      return to === 'n' ? [s.x, s.y - s.h / 2] : to === 's' ? [s.x, s.y + s.h / 2] : to === 'w' ? [s.x - s.w / 2 + s.slant / 2, s.y] : [s.x + s.w / 2 - s.slant / 2, s.y];
    };
    // the corners of every arrow
    var routes = d.e.map(function (e) {
      var a = shape[e[0]], b = shape[e[1]], way = e[3] || {};
      var via = (way.via || []).map(function (p) { return [p[0] * unit, yOf(p[1])]; });
      var join = way.join ? [way.join[0] * unit, yOf(way.join[1])] : null;
      var first = via.length ? via[0] : join ? join : [b.x, b.y], pts = [], p;
      if (same(first[0], a.x)) pts.push(side(a, first[1] > a.y ? 's' : 'n'));
      else if (same(first[1], a.y)) pts.push(side(a, first[0] > a.x ? 'e' : 'w'));
      else if (a.kind === 'ask') { pts.push(side(a, first[0] > a.x ? 'e' : 'w')); pts.push([first[0], a.y]); }
      else { pts.push(side(a, first[1] > a.y ? 's' : 'n')); pts.push([a.x, first[1]]); }
      pts = pts.concat(via);
      if (join) pts.push(join);
      else {
        p = pts[pts.length - 1];
        if (same(p[0], b.x)) pts.push(side(b, p[1] < b.y ? 'n' : 's'));
        else if (same(p[1], b.y)) pts.push(side(b, p[0] < b.x ? 'w' : 'e'));
        else throw new Error('flowchart: the arrow from ' + e[0] + ' to ' + e[1] + ' needs a corner');
      }
      return { pts: pts, label: e[2] || '' };
    });
    // a box that an arrow reaches from the left carries its number a little higher, clear of the arrow's tip
    ids.forEach(function (id) {
      var s = shape[id], west = side(s, 'w');
      s.lift = s.kind !== 'ask' && routes.some(function (rt) { var p = rt.pts, tip = p[p.length - 1], from = p[p.length - 2]; return same(tip[0], west[0]) && same(tip[1], west[1]) && from[0] < tip[0]; }) ? 1.7 : 0;
    });
    // the room that the picture needs
    var xs = [], ys = [0, tops[lastRow] + band[lastRow]];
    ids.forEach(function (id) { var s = shape[id]; xs.push(s.x - s.w / 2 - (numbers ? 3.4 : 0)); xs.push(s.x + s.w / 2); if (numbers && s.lift) ys.push(s.y - s.h / 2 - s.lift); });
    routes.forEach(function (rt) { rt.pts.forEach(function (p) { xs.push(p[0]); ys.push(p[1]); }); });
    var x0 = Math.min.apply(null, xs) - 0.5, y0 = Math.min.apply(null, ys) - 0.5;
    return { shape: shape, routes: routes, x0: x0, y0: y0, wide: Math.max.apply(null, xs) + 0.5 - x0, high: Math.max.apply(null, ys) + 0.5 - y0, numbers: numbers, lh: lh };
  }

  // ---------- a chart in words: one line for each box, for a reader who cannot see the picture ----------
  function inWords(d) {
    var name = function (id) { return d.n[id][2] === 'dot' ? 'circle ' + d.n[id][3] : 'box ' + id; };
    return Object.keys(d.n).map(function (id) {
      var n = d.n[id], out = exits(d, id), text = String(n[3]).split('\n').join('; '), to = function (label) { return name(out.filter(function (e) { return (e[2] || '') === label; })[0][1]); };
      if (n[2] === 'dot') return out.length ? 'Circle ' + n[3] + ': the flow comes in here from the other circles ' + n[3] + '. Then ' + name(out[0][1]) + '.' : 'Circle ' + n[3] + ': go on at the circle ' + n[3] + ' that has an arrow out.';
      if (n[2] === 'ask') return 'Box ' + id + ', a diamond: ' + text + ' Yes: ' + to('yes') + '. No: ' + to('no') + '.';
      if (n[2] === 'end' && n[3] === 'END') return 'Box ' + id + ': END.';
      return 'Box ' + id + ': ' + text + '. Then ' + name(out[0][1]) + '.';
    });
  }

  // ---------- drawing a chart as a picture (in a browser only) ----------
  // Pixels for a millimetre. Where there is room a chart stands at SCALE, and its words of 7 pt come out near 13 px.
  // In a narrower place it shrinks to fit, but not below FLOOR, where its words are 9 px: a chart that is still too
  // wide keeps that size, and the frame that the page puts round it scrolls sideways
  var NS = 'http://www.w3.org/2000/svg', SCALE = 5.2, FLOOR = 3.65;
  function f(v) { return String(Math.round(v * 100) / 100); }
  function svg(tag, attrs, text) {
    var e = document.createElementNS(NS, tag), k;
    for (k in attrs) e.setAttribute(k, attrs[k]);
    if (text != null) e.textContent = text;
    return e;
  }
  function draw(d, o) {
    var L = place(d, o), x0 = L.x0, y0 = L.y0, small = 6.3 * 0.3528, cap = 0.69;
    var pic = svg('svg', { 'class': 'fc', viewBox: '0 0 ' + f(L.wide) + ' ' + f(L.high), width: f(L.wide * SCALE), height: f(L.high * SCALE), role: 'img',
      'aria-label': (o && o.label ? o.label + ': a' : 'A') + ' flowchart of ' + Object.keys(d.n).length + ' shapes. The same chart is given in words under the picture.' });
    pic.style.minWidth = f(L.wide * FLOOR) + 'px';
    var pt = function (p) { return f(p[0] - x0) + ',' + f(p[1] - y0); };
    // arrows first, so that every shape covers the end of its lines
    L.routes.forEach(function (r) {
      var p = r.pts, tip = p[p.length - 1], from = p[p.length - 2], dx = tip[0] - from[0], dy = tip[1] - from[1], far = Math.max(Math.abs(dx), Math.abs(dy));
      var ux = dx / far, uy = dy / far, bx = tip[0] - ux * 1.9, by = tip[1] - uy * 1.9, a = p[0], b = p[1];
      pic.appendChild(svg('polyline', { 'class': 'fc-line', points: p.map(pt).join(' ') }));
      pic.appendChild(svg('polygon', { 'class': 'fc-tip', points: [tip, [bx - uy * 0.8, by + ux * 0.8], [bx + uy * 0.8, by - ux * 0.8]].map(pt).join(' ') }));
      if (!r.label) return;
      if (same(a[0], b[0])) pic.appendChild(svg('text', { 'class': 'fc-lab', x: f(a[0] + 1.0 - x0), y: f((b[1] > a[1] ? a[1] + 0.1 : a[1] - 2.6) + cap * small - y0), 'font-size': f(small) }, r.label));
      else if (b[0] > a[0]) pic.appendChild(svg('text', { 'class': 'fc-lab', x: f(a[0] + 0.5 - x0), y: f(a[1] - 2.9 + cap * small - y0), 'font-size': f(small) }, r.label));
      else pic.appendChild(svg('text', { 'class': 'fc-lab', x: f(a[0] - 0.5 - x0), y: f(a[1] - 2.9 + cap * small - y0), 'font-size': f(small), 'text-anchor': 'end' }, r.label));
    });
    Object.keys(L.shape).forEach(function (id) {
      var s = L.shape[id], lx = s.x - s.w / 2 - x0, ty = s.y - s.h / 2 - y0, cls = 'fc-' + s.kind + (s.blank ? ' fc-blank' : ''), n = s.lines.length;
      if (s.kind === 'end') pic.appendChild(svg('rect', { 'class': cls, x: f(lx), y: f(ty), width: f(s.w), height: f(s.h), rx: f(s.h / 2) }));
      else if (s.kind === 'box') pic.appendChild(svg('rect', { 'class': cls, x: f(lx), y: f(ty), width: f(s.w), height: f(s.h) }));
      else if (s.kind === 'io') pic.appendChild(svg('polygon', { 'class': cls, points: [[lx + s.slant, ty], [lx + s.w, ty], [lx + s.w - s.slant, ty + s.h], [lx, ty + s.h]].map(function (p) { return f(p[0]) + ',' + f(p[1]); }).join(' ') }));
      else if (s.kind === 'ask') pic.appendChild(svg('polygon', { 'class': cls, points: [[lx + s.w / 2, ty], [lx + s.w, ty + s.h / 2], [lx + s.w / 2, ty + s.h], [lx, ty + s.h / 2]].map(function (p) { return f(p[0]) + ',' + f(p[1]); }).join(' ') }));
      else pic.appendChild(svg('circle', { 'class': cls, cx: f(s.x - x0), cy: f(s.y - y0), r: f(s.w / 2) }));
      if (!s.blank) s.lines.forEach(function (line, i) {
        pic.appendChild(svg('text', { 'class': 'fc-w fc-w-' + s.kind, x: f(s.x - x0), y: f(s.y - y0 + (i - (n - 1) / 2) * L.lh + 0.345 * SIZE), 'font-size': f(SIZE), 'text-anchor': 'middle' }, line));
      });
      if (L.numbers && s.kind !== 'dot' && /^\d+$/.test(id)) {
        if (s.kind === 'ask') pic.appendChild(svg('text', { 'class': 'fc-no', x: f(s.x - s.w * 0.27 - 0.4 - x0), y: f(s.y - s.h * 0.27 - 2.9 + cap * small - y0), 'font-size': f(small), 'text-anchor': 'end' }, id));
        else pic.appendChild(svg('text', { 'class': 'fc-no', x: f(lx - 0.6), y: f(ty + 0.1 + cap * small - s.lift), 'font-size': f(small), 'text-anchor': 'end' }, id));
      }
    });
    return pic;
  }

  var CHART = {
    tokens: tokens, check: check, walk: walk, path: path, visits: visits, table: table, exits: exits,
    withArrow: withArrow, withBox: withBox, withoutBox: withoutBox, copy: copy,
    place: place, inWords: inWords, draw: draw, scale: SCALE, floor: FLOOR
  };
  if (node) module.exports = CHART; else root.SSBD_CHART = CHART;
})(typeof window !== 'undefined' ? window : this);
