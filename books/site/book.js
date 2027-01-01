/* The workbook's pages on the site (computing.sg/ibcs/books).
   With no ?u= in the address this script adds the door-code box and the floors to the landing page.
   With ?u=B2.4.2 it draws the page of that flat from site/data/<door>.json: the learner marks the work
   in the book, and the answers and marks stay in this browser (localStorage, key ssbd.v1). They are not sent anywhere.
   No answer is shown before an attempt. That is a nudge and not a lock: the data files are public.
   With &do=fresh the page of a flat gives fresh questions of each kind (site/fresh.js makes them), and with
   &do=lab it opens the flat's lab (site/labs.js). Both are marked by the same code as the book's questions. */
(function () {
  'use strict';
  var me = document.currentScript;
  var V = ((me && me.src.match(/[?&]v=([^&#]+)/)) || [])[1] || '';
  var KEY = 'ssbd.v1';
  var SVG = 'http://www.w3.org/2000/svg';
  var INDEX = null;
  var mem = { flats: {} };

  // ---------- small helpers ----------
  function add(e, kids) {
    if (kids == null || kids === false) return e;
    if (Array.isArray(kids)) kids.forEach(function (k) { add(e, k); });
    else if (typeof kids === 'string' || typeof kids === 'number') e.appendChild(document.createTextNode(String(kids)));
    else e.appendChild(kids);
    return e;
  }
  function el(tag, cls, kids) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    return add(e, kids);
  }
  function svg(tag, attrs, kids) {
    var e = document.createElementNS(SVG, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    return add(e, kids);
  }
  // text from the data: `code` between backticks, **bold** between stars; everything else is plain text
  function rich(s) {
    var f = document.createDocumentFragment();
    var code = function (x) { return el('code', x.length <= 18 ? 'whole' : '', x.slice(1, -1)); }; // a short piece of code is not broken at its spaces
    var plain = function (to, x) { // a door such as #03-02 is not broken at its hyphen
      x.split(/(#\d\d-\d{2,3})/).forEach(function (y, i) { if (y) to.appendChild(i % 2 ? el('span', 'nb', y) : document.createTextNode(y)); });
    };
    String(s).split(/(`[^`]+`|\*\*[^*]+\*\*)/).forEach(function (bit) {
      if (!bit) return;
      if (bit.charAt(0) === '`') f.appendChild(code(bit));
      else if (bit.slice(0, 2) === '**') { // bold, which may hold code
        var b = el('strong');
        bit.slice(2, -2).split(/(`[^`]+`)/).forEach(function (x) {
          if (!x) return;
          if (x.charAt(0) === '`') b.appendChild(code(x)); else plain(b, x);
        });
        f.appendChild(b);
      } else plain(f, bit);
    });
    return f;
  }
  // a table cell that holds lines of code, one under the other: its text has a line break between the lines.
  // In a narrow column a call goes on in the next line after its bracket, or after a dot when the bracket holds nothing, and not inside a name
  function cellText(s) {
    var f = document.createDocumentFragment();
    String(s).split('\n').forEach(function (line, i) { if (i) f.appendChild(el('br')); f.appendChild(rich(line)); });
    [].forEach.call(f.querySelectorAll('code:not(.whole)'), function (c) {
      var t = c.textContent, bits = t.replace(/\((?!\))/.test(t) ? /\((?!\))/g : /\.(?=[A-Za-z_])/g, '$&\u200b').split('\u200b');
      if (bits.length < 2) return;
      c.textContent = '';
      bits.forEach(function (bit, i) { if (i) c.appendChild(el('wbr')); c.appendChild(document.createTextNode(bit)); });
    });
    return f;
  }
  function num(n) {
    var s = String(n).split('.');
    s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return s.join('.');
  }
  function two(n) { return (n < 10 ? '0' : '') + n; }
  function marksWord(n) { return n === 1 ? '1 mark' : n + ' marks'; }
  function getJSON(path) {
    return fetch(path + (V ? '?v=' + V : ''), { credentials: 'same-origin' }).then(function (r) {
      if (!r.ok) throw new Error(path + ': ' + r.status);
      return r.json();
    });
  }
  function flatOf(code) {
    for (var i = 0; i < INDEX.flats.length; i++) if (INDEX.flats[i][0] === code) return INDEX.flats[i];
    return null;
  }
  function parts(code) { // "B2.4.2" gives block B2, floor 4, flat 2
    var m = /^([AB]\d)\.(\d+)(?:\.(\d+))?$/.exec(code);
    return m ? { block: m[1], floor: +m[2], flat: m[3] ? +m[3] : 0 } : null;
  }
  function address(code) { var p = parts(code); return '#' + two(p.floor) + '-' + two(p.flat); }
  function openFlat(code) {
    for (var i = 0; i < INDEX.open.length; i++) if (INDEX.open[i].code === code) return INDEX.open[i];
    return null;
  }
  function openParty(code) {
    var ps = INDEX.parties || [];
    for (var i = 0; i < ps.length; i++) if (ps[i].code === code) return ps[i];
    return null;
  }
  function unitHref(code) { return '?u=' + code; }
  // A top floor with one flat has nothing to mix: its block party is the mixed review of the whole block.
  function wholeParty(code) {
    var p = parts(code), here = 0, above = false;
    INDEX.flats.forEach(function (f) {
      var q = parts(f[0]);
      if (q.block !== p.block) return;
      if (q.floor === p.floor) here++; else if (q.floor > p.floor) above = true;
    });
    return here === 1 && !above;
  }
  function partyName(code) { var p = parts(code); return wholeParty(code) ? 'Blk ' + p.block + ', all together' : 'Floor ' + two(p.floor) + ', all together'; }
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function editionDate(iso) { var d = iso.split('-'); return Number(d[2]) + ' ' + MONTHS[Number(d[1]) - 1] + ' ' + d[0]; }   // 2027-01-01 gives 1 January 2027
  function booklet(floorCode) { return (INDEX.booklets || {})[floorCode]; }
  function bookletLink(b, text, page) {
    var a = link(b.file + (page ? '#page=' + page : ''), text);
    a.target = '_blank';
    a.rel = 'noopener';
    return a;
  }
  function inBooklet(d) { // the line under the title of a flat or a party: the same pages on paper
    var b = booklet(d.block + '.' + d.floor);
    if (!b) return null;
    return el('p', 'inbook', [bookletLink(b, b.sample ? 'Open the sample pages of this unit' : d.kind === 'party' ? 'Open the booklet at this review' : 'Open the booklet at this unit', d.at[0]),
      el('span', '', 'pages ' + d.at[0] + ' to ' + d.at[1] + ' · PDF, in a new tab · edition of ' + editionDate(b.date))]);
  }
  function today(ts) {
    var d = new Date(ts);
    return d.getDate() + ' ' + ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][d.getMonth()] + ' ' + d.getFullYear();
  }

  // ---------- what this browser keeps ----------
  function loadStore() {
    try {
      var s = JSON.parse(localStorage.getItem(KEY));
      if (s && typeof s === 'object' && s.flats && typeof s.flats === 'object') mem = s;
    } catch (e) { /* no storage: the marks last until the page is closed */ }
  }
  function saveStore() {
    try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) { /* the same */ }
  }
  function flatState(door) {
    if (!mem.flats[door] || typeof mem.flats[door] !== 'object') mem.flats[door] = { items: {} };
    if (!mem.flats[door].items) mem.flats[door].items = {};
    return mem.flats[door];
  }

  // ---------- drawings that the book also has ----------
  function plate(text, small) {
    return el('span', 'plate' + (small ? ' sm' : ''), [el('i'), el('span', '', text), el('i')]);
  }
  function windowSvg(lit, label) {
    var s = svg('svg', { viewBox: '0 0 96 80', 'class': 'window' + (lit ? ' lit' : ''), role: 'img', 'aria-label': label });
    add(s, svg('rect', { 'class': 'pane', x: 6, y: 3, width: 84, height: 66, rx: 2 }));
    if (lit) add(s, svg('path', { 'class': 'shine', d: 'M14 58 L40 11 M32 62 L58 11 M54 62 L80 14' }));
    add(s, svg('path', { 'class': 'bar', d: 'M48 3 V69 M6 30 H90' }));
    add(s, svg('rect', { 'class': 'sill', x: 0, y: 69, width: 96, height: 6 }));
    return s;
  }
  function chopSvg(door, on) {
    var s = svg('svg', { viewBox: '0 0 120 120', 'class': 'chop' + (on ? '' : ' off'), role: 'img', 'aria-label': on ? 'Stamp: confirm plus chop, ' + door : 'An empty place for the stamp' });
    add(s, svg('circle', { 'class': 'ring', cx: 60, cy: 60, r: 56 }));
    add(s, svg('circle', { 'class': 'inner', cx: 60, cy: 60, r: 46 }));
    add(s, svg('text', { 'class': 'cw', x: 60, y: 49 }, 'CONFIRM'));
    add(s, svg('text', { 'class': 'cw', x: 60, y: 72 }, 'PLUS CHOP'));
    add(s, svg('text', { 'class': 'cd', x: 60, y: 90 }, door));
    return s;
  }
  function stairsSvg(n) {
    var s = svg('svg', { viewBox: '0 0 54 30', 'class': 'steps', 'aria-hidden': 'true' });
    for (var i = 0; i < 4; i++) {
      var h = (i + 1) * 7;
      add(s, svg('rect', { 'class': i < n ? 'on' : '', x: 1 + i * 13, y: 29 - h, width: 13, height: h }));
    }
    return s;
  }
  function tick() {
    var s = svg('svg', { viewBox: '0 0 16 16', 'class': 'tick', 'aria-hidden': 'true' });
    add(s, svg('path', { d: 'M2.5 8.5 L6.5 12.5 L13.5 3.5' }));
    return s;
  }

  // ---------- marking ----------
  var NEARLY = 'Nearly. Here the capital letters and the spaces count. Check each one.';
  var NEARLY_CODE = 'Nearly. In code the capital letters count. Check each one.';
  var NEARLY_SPACE = 'Nearly. Check the spaces. They count between two words, inside quotes, and inside a sign such as !=.';
  var NEARLY_UML = 'Nearly. In a class box the capital letters count. Check each one.';
  var NEARLY_UML_SPACE = 'Nearly. Check the spaces: a space inside a name or a type cuts it in two.';
  var LANDING_SAYS = ['two cases, one difference', 'one dial moves, the rest stay', 'the same idea in a new place', 'several things change at once, as in an exam'];

  // A typed line of code is compared token by token. Capital letters count. A space counts only where it parts two
  // tokens that would run together without it (two words, or two signs that would make one, as in "- -") and inside quotes.
  var CODE_SIGNS = ['>>>=', '**=', '//=', '<<=', '>>=', '>>>', '...', '==', '!=', '<=', '>=', '+=', '-=', '*=', '/=', '%=', '&=', '|=', '^=', '&&', '||', '++', '--', '**', '//', '<<', '>>', '->', '::', ':='];
  function codeTokens(t) {
    var out = [], i = 0, c, j, k, sign;
    t = String(t);
    while (i < t.length) {
      c = t.charAt(i);
      if (/\s/.test(c)) { i += 1; continue; }
      if (c === '"' || c === "'") {                                  // text in quotes is one token, kept as it is typed
        j = i + 1;
        while (j < t.length && t.charAt(j) !== c) j += t.charAt(j) === '\\' ? 2 : 1;
        out.push(t.slice(i, j + 1)); i = j + 1; continue;
      }
      if (/[A-Za-z0-9_]/.test(c)) {                                  // a word or a number
        j = i;
        while (j < t.length && /[A-Za-z0-9_]/.test(t.charAt(j))) j += 1;
        if (!/^(f|r|b|u|fr|rf|br|rb)$/i.test(t.slice(i, j)) || (t.charAt(j) !== '"' && t.charAt(j) !== "'")) { out.push(t.slice(i, j)); i = j; continue; }
        c = t.charAt(j);                                             // Python's f"..." is one token: no space may follow the f
        k = j + 1;
        while (k < t.length && t.charAt(k) !== c) k += t.charAt(k) === '\\' ? 2 : 1;
        out.push(t.slice(i, k + 1)); i = k + 1; continue;
      }
      sign = c;
      for (k = 0; k < CODE_SIGNS.length; k += 1) if (t.substr(i, CODE_SIGNS[k].length) === CODE_SIGNS[k]) { sign = CODE_SIGNS[k]; break; }
      out.push(sign); i += sign.length;
    }
    return out;
  }
  function codeForm(t) {                                             // the tokens, with a space only where two would run together
    var out = '', last = '', toks = codeTokens(t), i, two;
    for (i = 0; i < toks.length; i += 1) {
      two = last === '' ? null : codeTokens(last + toks[i]);
      out += (two && !(two.length === 2 && two[0] === last && two[1] === toks[i]) ? ' ' : '') + toks[i];
      last = toks[i];
    }
    return out;
  }
  function loose(t) { return t.toLowerCase().replace(/\s+/g, '').replace(/[×·]/g, '*').replace(/²/g, '^2').replace(/\u2212/g, '-').replace(/÷/g, '/'); }
  function norm(f, raw) { // what the learner typed, in the form that the answers are kept in
    var t = String(raw == null ? '' : raw).trim().replace(/[\u201c\u201d]/g, '"').replace(/[\u2018\u2019]/g, "'"); // a phone types curly quotes
    if (t === '') return null;
    if (f.k === 'num') {
      t = t.replace(/[\u2212\u2013\u2014]/g, '-').replace(/^-\s+/, '-');   // a minus sign, or the dash that a phone's keyboard may put for it
      // a comma, or a space, may stand before each group of three digits, and nowhere else: 1,250 is a number, and 12,50 and 1 2 are not
      return /^-?(\d+|\d{1,3}(,\d{3})+|\d{1,3}(\s\d{3})+)?(\.\d+)?$/.test(t) && /\d/.test(t) ? parseFloat(t.replace(/[\s,]/g, '')) : NaN;
    }
    if (f.k === 'pick') return parseInt(t, 10);
    if (f.k === 'text' && f.bool) return window.SSBD_GATES ? window.SSBD_GATES.typed(f, t) : loose(t);   // an expression of logic: in words, however it was typed
    if (f.k === 'text' && f.code) return codeForm(f.uml && window.SSBD_UML ? window.SSBD_UML.plain(t) : t);   // a line of code, or of a class box (uml): capital letters count, and so do the spaces that code needs
    if (f.k === 'text' && f.exact) return t.replace(/\s+/g, ' '); // capital letters and spaces count: a run of spaces is one space
    if (f.k === 'text') return loose(t);
    // seq, own: a row may be typed as a program shows a list, with brackets round it and quotes round each item
    t = t.toLowerCase().replace(/\u2212/g, '-');
    if (/^[\[({].*[\])}]$/.test(t)) t = t.slice(1, -1);
    if (f.bits && /^[01\s,;]+$/.test(t)) return t.replace(/[^01]/g, '').split('');   // a column of a truth table, with or without spaces
    return t.split(/[\s,;]+/).filter(Boolean).map(function (x) { var q = /^(["'])(.+)\1$/.exec(x); return q ? q[2] : x; });
  }
  function same(a, b) {
    if (Array.isArray(a)) return Array.isArray(b) && a.length === b.length && a.every(function (x, i) { return String(x).toLowerCase() === String(b[i]).toLowerCase(); });
    return a === b;
  }
  var WHOLE = 'The answer here is a whole number.';
  var COMMAS = 'Check the commas. One stands before each group of three digits, as in 1,250. You may leave them out.';
  function sorted(row) { // a row whose order does not count: capital letters must not change the order
    return row.map(function (x) { return String(x).toLowerCase(); }).sort();
  }
  // Where things are counted only whole numbers are right (step 1), and a display with two places shows hundredths (step 0.01)
  function onStep(f, v) { var n = v / f.step; return Math.abs(n - Math.round(n)) < 1e-6; }
  // a column of a truth table: how many rows are not right, and never which ones, because 0 and 1 are the only two answers
  function bitsHint(a, v, cells) { // cells: a row of a Karnaugh map, in place of a column of a truth table
    var n = a.filter(function (x, i) { return x !== v[i]; }).length, what = cells ? 'cells' : 'rows';
    if (v.length !== a.length || v.some(function (x) { return x !== '0' && x !== '1'; })) return 'Type one digit, 0 or 1, for each of the ' + a.length + ' ' + what + (cells ? ', from left to right.' : ', from the top row down.');
    return n + ' of the ' + a.length + ' ' + what + ' ' + (n === 1 ? 'is' : 'are') + ' not right yet.';
  }
  function judge(f, raw) { // { ok, hint }
    var v = norm(f, raw), ok = false, hint = null;
    if (v === null) return { blank: true };
    if (f.bool && window.SSBD_GATES) return window.SSBD_GATES.judgeTyped(f, raw);   // any expression with the same truth table is right
    if (f.k === 'num') {
      if (isNaN(v)) return { ok: false, hint: String(raw).indexOf(',') >= 0 ? COMMAS : 'Type a number only, such as 12.' };
      ok = f.lo != null ? (v >= f.lo && v <= f.hi) || (f.also || []).some(function (run) { return v >= run[0] && v <= run[1]; }) : v === f.a;
      if (f.step && !onStep(f, v)) { ok = false; hint = f.stepsay || WHOLE; }
    } else if (f.k === 'pick') ok = f.a.indexOf(v) >= 0;
    else if (f.k === 'text') ok = f.a.indexOf(v) >= 0;
    else if (f.k === 'own') return judgeOwn(f, v);
    else ok = f.set ? same(sorted(v), sorted(f.a)) : [f.a].concat(f.or || []).some(function (row) { return same(v, row); });   // "or": other rows that are right too
    if (!ok) (f.t || []).forEach(function (t) { if (f.set ? same(sorted(t.v), sorted(v)) : same(t.v, v)) hint = t.say; });
    if (!ok && !hint && f.bits) hint = bitsHint(f.a, v, f.bits === 'cells');
    if (!ok && !hint && f.exact && f.a.some(function (a) { return loose(a) === loose(v); })) hint = NEARLY;
    if (!ok && !hint && f.code && f.a.some(function (a) { return a.toLowerCase() === v.toLowerCase(); })) hint = f.uml ? NEARLY_UML : NEARLY_CODE;   // only capital letters differ
    if (!ok && !hint && f.code && f.a.some(function (a) { return a.replace(/\s+/g, '') === v.replace(/\s+/g, ''); })) hint = f.uml ? NEARLY_UML_SPACE : NEARLY_SPACE;   // only spaces differ
    if (!ok && !hint && f.code) (f.t || []).forEach(function (t) { if (!hint && loose(t.v) === loose(v)) hint = t.say; });   // a trap of a line of code is also met without its capital letters
    if (!ok && !hint && f.uml && window.SSBD_UML && !window.SSBD_UML.parse(String(raw))) hint = window.SSBD_UML.NOT_A_LINE;   // not a line of a class box at all: say how a line reads
    if (!ok && !hint && f.k === 'seq' && /\d,\d{3}(?!\d)/.test(String(raw)) && f.a.some(function (x) { return /^-?\d{4,}$/.test(x); })) hint = 'In a row, type a long number without its comma: 5000, not 5,000.';
    return { ok: ok, hint: hint };
  }
  // Gaps that belong to one program are one answer, so they are in one language. "prog" names the program. "in" says of each right
  // form whether it is Python (p), Java (j) or right in both (b). The language is that of a gap that has its mark already, and
  // else the one that most of the right gaps are in, or the first of them. A gap in the other language is not yet right.
  var MIXED = {
    p: 'That is Java, and the rest of your program is in Python. One program is written in one language.',
    j: 'That is Python, and the rest of your program is in Java. One program is written in one language.'
  };
  function langOf(f, raw) {
    var v = norm(f, raw), l = f.k === 'num' ? f['in'][String(v)] : f['in'].charAt(f.a.indexOf(v));
    return l === 'p' || l === 'j' ? l : '';
  }
  function judgeItem(item, st) { // what the page says of every blank of a question: { the blank's key: { ok, hint } }
    var out = {}, progs = {};
    item.parts.forEach(function (p, pi) { p.mk.forEach(function (mk, mi) { (mk.f || []).forEach(function (f, fi) {
      var key = pi + '.' + mi, fk = key + '.' + fi, raw = st.v && st.v[fk] != null ? st.v[fk] : '', had = st.st ? st.st[key] : '';
      out[fk] = judge(f, raw);
      var l = f.prog && out[fk].ok ? langOf(f, raw) : '';
      if (!l) return;
      var g = progs[f.prog] || (progs[f.prog] = { kept: '', first: l, p: [], j: [] });
      if (had === 'r' || had === 'f') g.kept = g.kept || l; else g[l].push([fk, f.mix || MIXED]);
    }); }); });
    Object.keys(progs).forEach(function (name) {
      var g = progs[name], main = g.kept || (g.p.length === g.j.length ? g.first : g.p.length > g.j.length ? 'p' : 'j');
      g[main === 'p' ? 'j' : 'p'].forEach(function (x) { out[x[0]] = { ok: false, hint: x[1][main] }; });
    });
    return out;
  }
  // a row that the learner made up: the page runs the printed code on it and says what happened
  function judgeOwn(f, v) {
    var row = v.map(Number);
    if (row.length !== f.n || row.some(function (x) { return isNaN(x); })) return { ok: false, hint: f.n === 1 ? 'Type one whole number.' : 'Type ' + f.n + ' numbers, with a space after each.' };
    var sim = window.SSBD_SIMS && window.SSBD_SIMS[f.sim];
    if (!sim) return { ok: false, hint: 'This check did not load. Load the page again.' };
    var out = sim(row);
    var tell = f.tell.replace(/\{(\w+)\}/g, function (m, k) { return out[k]; });
    var ok = Object.keys(f.want).every(function (k) { return out[k] === f.want[k]; });
    return { ok: ok, hint: ok ? null : tell, tell: tell };
  }
  function answerOf(f) { // the right answer, as the page shows it
    if (f.d) return f.d;
    if (f.k === 'num') return num(f.a).replace('-', '\u2212');
    if (f.k === 'pick') return f.o[f.a[0]];
    if (f.k === 'text') return f.a[0];
    return f.a.join(', ');
  }
  // what a guess is checked against: a count when every guess is a number, otherwise an answer
  function guessWord(mks) {
    var fs = [];
    mks.forEach(function (mk) { (mk.f || []).forEach(function (f) { if (f.guess) fs.push(f); }); });
    return fs.length && fs.every(function (f) { return f.k === 'num'; }) ? 'count' : 'answer';
  }
  function isGuess(mk) { return !!(mk.f && mk.f.length && mk.f.every(function (f) { return f.guess; })); }

  // what one thing to mark has earned: 'r' at the first check, 'f' after a second look, '' nothing
  function earned(mk, key, st) {
    var fs = st.st ? st.st[key] : '';
    var ticked = !!(st.ticks && st.ticks[key]);
    if (mk.f && mk.pt) return ticked && (fs === 'r' || fs === 'f') ? fs : '';
    if (mk.f) return fs === 'r' || fs === 'f' ? fs : '';
    return ticked ? 'r' : '';
  }
  function partScore(part, pi, st) {
    var first = 0, second = 0;
    part.mk.forEach(function (mk, mi) {
      var e = earned(mk, pi + '.' + mi, st);
      if (e === 'r') first++; else if (e === 'f') second++;
    });
    var got = Math.min(part.m, first);
    return { got: got, second: Math.min(part.m - got, second), max: part.m };
  }
  function itemScore(item, st) {
    var s = { got: 0, second: 0, max: 0 };
    item.parts.forEach(function (p, pi) {
      var x = partScore(p, pi, st);
      s.got += x.got; s.second += x.second; s.max += x.max;
    });
    return s;
  }
  function autoKeys(item) { // the things to mark that have blanks
    var keys = [];
    item.parts.forEach(function (p, pi) { p.mk.forEach(function (mk, mi) { if (mk.f && mk.f.length) keys.push([pi + '.' + mi, mk]); }); });
    return keys;
  }
  function hasPoints(item) {
    return item.parts.some(function (p) { return p.mk.some(function (mk) { return !!mk.pt; }); });
  }
  function settled(item, st) {
    return autoKeys(item).every(function (k) { return st.st && st.st[k[0]]; });
  }
  function itemDone(item, st) { return !!st.open && settled(item, st); }
  // what the marks say about one goal of a flat. A part names its own goals when its question tests more than one
  function goalScore(d, fs, goal) {
    var t = { got: 0, second: 0, max: 0, n: 0, of: 0, names: [] };   // n of its parts are marked, and it has `of` parts
    d.stairs.forEach(function (q) {
      var st = fs.items['q' + q.q] || {}, done = itemDone(q, st), here = [];
      q.parts.forEach(function (p, pi) {
        if ((p.can || q.can).indexOf(goal) < 0) return;
        var x = partScore(p, pi, st);
        here.push(p.p);
        t.of++;
        if (done) t.n++;
        t.got += x.got; t.second += x.second; t.max += x.max;
      });
      if (here.length) t.names.push(q.q + (here.length === q.parts.length ? '' : here.every(Boolean) ? '(' + here.join(', ') + ')' : ' (in part)'));   // some questions have parts without letters
    });
    return t;
  }
  var GOAL_AT = 0.85;   // this part of the marks is enough for the two better words
  function goalWord(t) { return t.got >= GOAL_AT * t.max ? 'ready for a new example' : t.got + t.second >= GOAL_AT * t.max ? 'corrected' : 'marked'; }

  // ---------- one question, door, letter or small room ----------
  // u: { id, item: { parts }, head: function (score, done) -> node, state: function () -> saved state, changed: function () }
  function drawItem(u, focus) {
    var st = u.state();
    var item = u.item;
    var done = itemDone(item, st);
    var score = itemScore(item, st);
    var art = el('article', 'q' + (done ? ' done' : ''));
    art.id = u.id;
    add(art, u.head(score, done));
    item.parts.forEach(function (part, pi) { add(art, drawPart(u, part, pi, st, done)); });
    add(art, drawActions(u, st, done, score));
    if (u.node && u.node.parentNode) u.node.parentNode.replaceChild(art, u.node);
    u.node = art;
    if (focus) {
      var target = art.querySelector(focus);
      if (target) target.focus();
    }
    return art;
  }

  function drawPart(u, part, pi, st, done) {
    var box = el('div', 'part');
    var multi = u.item.parts.length > 1 || part.p;
    var head = el('div', 'phead');
    if (part.p) add(head, el('span', 'pl', '(' + part.p + ')'));
    add(head, el('span', 'say', rich(part.say)));
    if (part.m > 0 && multi) add(head, el('span', 'marks', '[' + part.m + ']'));
    add(box, head);
    if (part.rule) add(box, el('p', 'rule-note', rich(part.rule)));
    var askedTick = false;
    part.mk.forEach(function (mk, mi) {
      var key = pi + '.' + mi;
      var wrap = el('div', 'mk');
      var fs = st.st ? st.st[key] : '';
      if (mk.f && mk.f.length) {
        var row = el('div', 'flds');
        var hints = [];
        mk.f.forEach(function (f, fi) {
          var fk = key + '.' + fi;
          var raw = st.v && st.v[fk] != null ? st.v[fk] : '';
          var last = st.last && st.last[fk];
          add(row, drawField(u, f, fk, raw, fs, last));
          if (!fs && last && last.hint) hints.push(last.hint);
        });
        add(wrap, row);
        if (hints.length) add(wrap, el('ul', 'hints', hints.map(function (h) { return el('li', '', rich(h)); })));
      }
      if (fs && mk.why) add(wrap, el('p', 'why', [el('span', 'tag', fs === 'g' ? 'the ' + guessWord([mk]) : 'working'), rich(mk.why)]));
      if (mk.pt && st.open) {
        if (part.m > 0) {
          if (!askedTick) { add(wrap, el('p', 'tickask', 'Tick what your answer has')); askedTick = true; }
          var lab = el('label', 'pt' + (st.ticks && st.ticks[key] ? ' on' : ''));
          var cb = el('input');
          cb.type = 'checkbox';
          cb.checked = !!(st.ticks && st.ticks[key]);
          cb.addEventListener('change', function () {
            var s2 = u.state();
            if (!s2.ticks) s2.ticks = {};
            if (cb.checked) s2.ticks[key] = 1; else delete s2.ticks[key];
            u.changed();
            drawItem(u, 'input[data-key="' + key + '"]');
          });
          cb.setAttribute('data-key', key);
          add(lab, [cb, el('span', 'tx hand', rich(mk.pt)), part.mk.length > 1 ? el('span', 'one', '[1]') : null]);
          add(wrap, lab);
        } else {
          add(wrap, el('div', 'pt plain', el('span', 'tx hand', rich(mk.pt))));
        }
      }
      if (done && mk.src) add(wrap, el('p', 'src', ['from ', mk.src.map(function (c, i) { return [i ? ' and ' : '', flatLink(c)]; })]));
      if (wrap.childNodes.length) add(box, wrap);
    });
    if (done) {
      if (part.show) add(box, el('div', 'shows', part.show.map(drawShow)));
      if (part.why) add(box, el('p', 'why', [el('span', 'tag', 'working'), rich(part.why)]));
    }
    return box;
  }

  // The number pad of a phone may have no minus sign. Where a negative number is an answer of a question, or a slip
  // that the page knows, every number box of that question gets the full keyboard, so that the keyboard does not say which box.
  function signed(item) {
    return (item.parts || []).some(function (p) { return (p.mk || []).some(function (mk) { return (mk.f || []).some(function (f) {
      return f.k === 'num' && ((typeof f.a === 'number' && f.a < 0) || (f.lo != null && f.lo < 0) || (f.t || []).some(function (t) { return typeof t.v === 'number' && t.v < 0; }));
    }); }); });
  }
  function drawField(u, f, fk, raw, fs, last) {
    var lab = el('label', 'fld');
    add(lab, el('span', '', rich(f.l)));
    var row = el('span', 'row');
    var input;
    if (f.k === 'pick') {
      input = el('select');
      add(input, el('option', '', 'choose'));
      input.firstChild.value = '';
      f.o.forEach(function (o, i) {
        var op = el('option', '', o);
        op.value = String(i);
        add(input, op);
      });
      input.value = raw;
    } else {
      input = el('input');
      input.type = 'text';
      input.autocomplete = 'off';
      input.setAttribute('autocapitalize', 'off');
      input.spellcheck = false;
      if (f.k === 'num') input.inputMode = signed(u.item) ? 'text' : 'decimal';   // one width for every number: a longer box would say that its answer is a long one
      if (f.k === 'seq' || f.k === 'own') input.className = 'wide';
      if (f.k === 'text') { // room for the longest answer that is expected, right or wrong, so that the width does not give the answer away
        var most = Math.max.apply(null, f.a.concat(f.d ? [f.d] : [], (f.t || []).map(function (t) { return String(t.v); })).map(function (a) { return a.length; }));
        if (f.w) input.className = f.bool ? f.w + ' logic' : f.w;   // the data sets the width where boxes of one question would still differ
        else if (most > 16) input.className = 'wide'; else if (most > 9) input.className = 'long';
      }
      input.value = raw;
    }
    if (f.box) input.className = (input.className ? input.className + ' ' : '') + 'thick';
    input.setAttribute('data-fk', fk);
    var save = function () {
      var s = u.state();
      if (!s.v) s.v = {};
      s.v[fk] = input.value;
      if (s.last) delete s.last[fk];
      lab.className = 'fld';
      if (verdict.parentNode) verdict.parentNode.removeChild(verdict);
      saveStore();
    };
    input.addEventListener('input', save);
    input.addEventListener('change', save);
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && input.tagName === 'INPUT') {
        e.preventDefault();
        var b = u.node && u.node.querySelector('.btn.check');
        if (b) b.click();
      }
    });
    add(row, input);
    if (f.u) add(row, el('span', 'un', f.u));
    var verdict = el('span', 'verdict');
    if (fs) {
      input.disabled = true;
      var j = fs === 's' ? judgeItem(u.item, u.state())[fk] : judge(f, raw);
      if (fs === 'g') {
        add(row, el('span', 'ans hand', (f.k === 'num' ? 'the count: ' : 'the answer: ') + answerOf(f)));
      } else if (j.ok) {
        lab.className = 'fld ok';
        add(verdict, [tick(), ' right']);
        add(row, verdict);
        if (j.tell) add(row, el('span', 'told hand', j.tell));
      } else {
        lab.className = 'fld no';
        add(row, el('span', 'ans hand', answerOf(f) + (f.u && !f.d ? ' ' + f.u : '')));
      }
    } else if (last) {
      lab.className = 'fld ' + (last.ok ? 'ok' : 'no');
      add(verdict, last.ok ? [tick(), ' right'] : 'not yet');
      add(row, verdict);
    }
    add(lab, row);
    return lab;
  }

  var listings = [];   // every listing on the page that comes in Python and in Java: { node, set }
  function setLanguage(lang) {
    mem.lang = lang;
    saveStore();
    listings = listings.filter(function (x) { return document.documentElement.contains(x.node); });
    listings.forEach(function (x) { x.set(lang); });
  }
  function listing(lines, mark, from, file) {
    var ol = el('ol');
    if (from) ol.style.counterReset = 'ln ' + (from - 1);
    lines.forEach(function (line, i) { add(ol, el('li', mark && mark.indexOf(i + 1) >= 0 ? 'new' : '', line || ' ')); });
    return el('div', file ? 'listing file' : 'listing', ol);
  }
  function codeBlock(b) {
    var holder = el('div', 'code2');
    if (b.lang === 'text') return add(holder, el('div', 'listing screen', b.lines.map(function (line) { return el('div', '', line || ' '); })));   // what a screen shows: no line numbers
    if (b.lang === 'file') return add(holder, listing(b.lines, b.mark, b.from, true));   // what a file holds, line by line: the numbers are those of its lines
    if (!b.java) return add(holder, listing(b.lines, b.mark, b.from));
    var bar = el('div', 'langs');
    bar.setAttribute('role', 'group');
    bar.setAttribute('aria-label', 'The language of the listing');
    var body = el('div');
    var buttons = [['py', 'Python'], ['jv', 'Java']].map(function (x) {
      var bt = el('button', 'lang', x[1]);
      bt.type = 'button';
      bt.addEventListener('click', function () { setLanguage(x[0]); });
      add(bar, bt);
      return [x[0], bt];
    });
    function set(lang) {
      var jv = lang === 'jv';
      body.textContent = '';
      add(body, jv ? listing(b.java.lines, b.java.mark) : listing(b.lines, b.mark, b.from));
      buttons.forEach(function (x) { x[1].setAttribute('aria-pressed', x[0] === (jv ? 'jv' : 'py') ? 'true' : 'false'); });
    }
    set(mem.lang);
    if (listings.length > 30) listings = listings.filter(function (x) { return document.documentElement.contains(x.node); });   // a lab draws its listing again at every step
    listings.push({ node: holder, set: set });
    return add(holder, [bar, body]);
  }
  // a block of the data. plain: a paragraph that sets a question, in print and not in pen
  function drawShow(b, plain) {
    var box = el('div');
    if (b.t === 'p') return el('p', plain ? 'stemp' : 'hand', rich(b.x));
    if (b.t === 'code' && b.fold) {
      var fold = el('details', 'fold');
      add(fold, el('summary', '', rich(b.fold)));
      if (b.cap) add(fold, el('p', 'cap', rich(b.cap)));
      return add(fold, codeBlock(b));
    }
    if (b.cap) add(box, el('p', 'cap', rich(b.cap)));
    if (b.t === 'grid') {
      var g = el('div', 'sq');
      g.style.gridTemplateColumns = 'repeat(' + b.rows[0].length + ', 1.15rem)';
      var on = 0;
      b.rows.forEach(function (r) { r.split('').forEach(function (c) { if (c === '#') on++; add(g, el('i', c === '#' ? 'on' : '')); }); });
      g.setAttribute('role', 'img');
      g.setAttribute('aria-label', (b.cap ? b.cap + ': ' : '') + on + ' squares shaded of ' + b.rows.length * b.rows[0].length);
      add(box, g);
    } else if (b.t === 'code') {
      add(box, codeBlock(b));
    } else if (b.t === 'row') {
      add(box, strip(b.cells, b.what));
    } else if (b.t === 'table') {
      var t = el('table', b.stack ? 't stack' : 't');   // "stack": on a narrow screen each row stands as a small card, cell under cell, so that long code is not cut inside a word
      var isNumber = function (c) { return /^[-\u2212]?[\d,]+(\.\d+)?$/.test(c); };
      // a column stands to the right when it holds numbers and nothing else, apart from empty cells
      var numbers = b.head.map(function (h, i) { return b.rows.some(function (r) { return isNumber(r[i]); }) && b.rows.every(function (r) { return !r[i] || r[i] === '\u2212' || isNumber(r[i]); }); });
      add(t, el('thead', '', el('tr', '', b.head.map(function (h, i) { return el('th', numbers[i] ? 'num' : '', rich(h)); }))));
      add(t, el('tbody', '', b.rows.map(function (r) { return el('tr', '', r.map(function (c, i) {
        var td = el('td', (numbers[i] ? 'num' : '') + (c.replace(/[`*]/g, '').length <= 9 ? ' nw' : ''), cellText(c));
        if (b.stack) td.setAttribute('data-h', b.head[i].replace(/[`*]/g, ''));   // the column's head, shown above the cell when the rows stack
        return td;
      })); })));
      add(box, el('div', 'tbl', t));
    } else if (b.t === 'ul') {
      add(box, el('ul', plain ? 'stemp' : 'hand', b.items.map(function (x) { return el('li', '', rich(x)); })));
    } else if (b.t === 'chart') {
      add(box, flowcharts(b));
    } else if (b.t === 'uml') {
      box.className = 'umwrap';
      add(box, umls(b));
    } else if (b.t === 'gates') {   // circuits, truth tables, Karnaugh maps, human gates: site/gates.js draws them
      add(box, window.SSBD_GATES ? window.SSBD_GATES.draw(b, watchFrame) : el('p', 'hand', 'The picture did not load. Load the page again.'));
    }
    return box;
  }
  // one flowchart or more, side by side where there is room. Under each picture, the same chart in words:
  // a reader who cannot see the picture gets every box and where its arrows lead.
  // A chart does not shrink below the size at which its words can be read (site/chart.js sets that width). In a
  // place that is narrower, its frame scrolls sideways: then the keyboard can reach the frame, and a line under it says so
  function slides(frame) {
    var on = frame.scrollWidth > frame.clientWidth + 1;
    if (on) frame.tabIndex = 0; else frame.removeAttribute('tabindex');
    if (frame.parentNode) frame.parentNode.classList.toggle('slides', on);
  }
  var frames = window.ResizeObserver ? new window.ResizeObserver(function (list) {
    list.forEach(function (e) { if (e.target.isConnected) slides(e.target); else frames.unobserve(e.target); });   // a question that was replaced takes its frames with it
  }) : null;
  function watchFrame(frame) { if (frames) frames.observe(frame); else frame.tabIndex = 0; }
  function flowcharts(b) {
    var CH = window.SSBD_CHART, row = el('div', 'fcs');
    b.charts.forEach(function (c) {
      var fig = el('figure', 'fc1'), frame = el('div', 'fcpic', CH.draw(c.d, { numbers: c.numbers !== false, label: c.cap }));
      if (c.cap) add(fig, el('figcaption', 'fctag', c.cap));
      frame.setAttribute('role', 'group');
      frame.setAttribute('aria-label', (c.cap || 'The flowchart') + ', as a picture');
      add(fig, frame);
      add(fig, el('p', 'fcslide', 'Slide the chart sideways to see the rest of it.'));
      watchFrame(frame);
      var words = el('details', 'fold fcwords');
      add(words, el('summary', '', c.cap ? c.cap + ' in words' : 'The chart in words'));
      add(words, el('ol', '', CH.inWords(c.d).map(function (line) { return el('li', '', line); })));
      add(fig, words);
      add(row, fig);
    });
    return row;
  }
  // Class boxes, object boxes, and names with arrows to their objects: site/uml.js draws them as text, and lets
  // a picture that is wider than its place slide sideways in its frame, as a flowchart does.
  function umls(b) {
    return window.SSBD_UML ? window.SSBD_UML.draw(b) : el('p', 'hand', 'The picture did not load. Load the page again.');
  }
  // a row of doors, pairs or items, each with its index below it.
  // "chars" is a string on a ruler: one character in each box, a grey box for a space, the position below.
  // "letters" is the same with no positions, for a learner who must count them.
  function strip(cells, what) {
    var text = what === 'chars' || what === 'letters';
    var ol = el('ol', 'strip ' + (what || 'doors') + (what === 'items' && cells.length > 18 ? ' many' : ''));   // a long list gets narrow boxes, so that its last indexes are in view on a computer
    cells.forEach(function (c, i) {
      var v = el('span', c === ' ' ? 'v sp' : 'v', c === ' ' ? el('span', 'vh', 'space') : String(c));
      add(ol, el('li', '', what === 'letters' ? v : [v, el('span', 'i', [el('span', 'vh', text ? ', position ' : ', index '), String(i)])]));
    });
    var wrap = el('div', text ? 'stripwrap ruler' : 'stripwrap', ol);
    if (!text) wrap.tabIndex = 0;   // it scrolls sideways on a narrow screen, so the keyboard must reach it. A ruler wraps
    wrap.setAttribute('role', 'group');
    wrap.setAttribute('aria-label', text ? 'The text, one character in each box' + (what === 'chars' ? ', with its position' : '')
      : (what === 'pairs' ? 'The row' : what === 'items' ? 'The list' : 'The corridor') + ', from left to right');
    return wrap;
  }

  function drawActions(u, st, done, score) {
    var item = u.item;
    var box = el('div', 'acts');
    var auto = autoKeys(item);
    var status = el('p', 'status');
    status.setAttribute('role', 'status');
    status.tabIndex = -1;
    if (done) {
      status.className = 'status good';
      if (score.max > 0) {
        add(status, 'Marked.');
        var res = el('span', 'result', score.got + ' of ' + marksWord(score.max));
        if (score.second) add(res, el('small', '', '+' + score.second + ' on a second look'));
        add(box, [status, res]);
      } else {
        add(status, auto.length && auto.every(function (k) { return isGuess(k[1]); }) ? 'Guess kept.' : 'Done.');
        add(box, status);
      }
      if (u.extra) add(box, u.extra());
      var again = el('button', 'btn link', u.again || 'Mark it again');
      again.type = 'button';
      again.addEventListener('click', function () { u.reset(); u.changed(); drawItem(u, '.btn'); });
      add(box, again);
      if (u.after) add(box, u.after());
      return box;
    }
    if (st.msg) { add(status, st.msg[1]); status.className = 'status ' + st.msg[0]; add(box, status); }
    if (auto.length && !settled(item, st)) {
      var check = el('button', 'btn check', st.checks ? 'Check again' : (auto.every(function (k) { return isGuess(k[1]); }) ? 'See the ' + guessWord(auto.map(function (k) { return k[1]; })) : 'Check'));
      check.type = 'button';
      check.addEventListener('click', function () { checkItem(u); });
      add(box, check);
      if (st.checks) {
        var show = el('button', 'btn ghost show', 'Show the answers');
        show.type = 'button';
        show.addEventListener('click', function () {
          var s = u.state();
          if (!s.st) s.st = {};
          auto.forEach(function (k) { if (!s.st[k[0]]) s.st[k[0]] = isGuess(k[1]) ? 'g' : 's'; });
          s.open = 1; delete s.msg; delete s.last;
          u.changed();
          drawItem(u, '.status');
        });
        add(box, show);
      }
    } else {
      var cmp = el('button', 'btn compare', item.parts.every(function (p) { return p.m === 0; }) ? 'Compare with ours' : 'Compare with a model answer');
      cmp.type = 'button';
      cmp.addEventListener('click', function () {
        var s = u.state();
        s.open = 1; delete s.msg;
        u.changed();
        drawItem(u, '.pt input, .status');
      });
      add(box, cmp);
    }
    return box;
  }

  function checkItem(u) {
    var st = u.state();
    var blank = 0, wrong = 0, right = 0;
    if (!st.st) st.st = {};
    if (!st.bad) st.bad = {};
    st.last = {};
    st.checks = (st.checks || 0) + 1;
    var all = judgeItem(u.item, st);
    autoKeys(u.item).forEach(function (k) {
      var key = k[0], mk = k[1];
      if (st.st[key]) return;
      var res = mk.f.map(function (f, fi) { return all[key + '.' + fi]; });
      if (res.some(function (r) { return r.blank; })) { blank++; res.forEach(function (r, fi) { if (!r.blank && !isGuess(mk)) st.last[key + '.' + fi] = r; }); return; }
      if (isGuess(mk)) { st.st[key] = 'g'; return; }
      res.forEach(function (r, fi) { st.last[key + '.' + fi] = r; });
      if (res.every(function (r) { return r.ok; })) { st.st[key] = st.bad[key] ? 'f' : 'r'; right++; } else { st.bad[key] = (st.bad[key] || 0) + 1; wrong++; }
    });
    if (settled(u.item, st)) {
      st.open = 1; delete st.msg; delete st.last;
      u.changed();
      drawItem(u, hasPoints(u.item) ? '.pt input, .status' : '.status');
      return;
    }
    st.msg = wrong ? ['notyet', 'Not yet. Look again at the boxes marked "not yet", or see the answers.'] : ['notyet', 'Fill in the empty boxes, or see the answers.'];
    u.changed();
    drawItem(u, wrong ? '.fld.no input, .fld.no select' : '.status');
  }

  // ---------- the page of a flat ----------
  function flatPage(root, d, view) {
    var fs = flatState(d.door);
    var p = parts(d.code);
    var units = [];      // every item on the page
    var tallies = [];    // functions that redraw a number when marks change
    var floorCode = d.block + '.' + d.floor;
    var kinds = window.SSBD_FRESH ? window.SSBD_FRESH.kinds(d.code) : [];   // the kinds of fresh question for this flat
    var lab = window.SSBD_LABS && window.SSBD_LABS[d.code];
    if ((view === 'fresh' && !kinds.length) || (view === 'lab' && !lab)) view = '';
    root.className = 'wrap blk-' + d.block;
    document.title = address(d.code) + ' ' + d.title + (view === 'fresh' ? ' · Fresh questions' : view === 'lab' ? ' · ' + lab.name : '') + ' · Workbook';

    function unit(id, item, head) {
      var u = {
        id: id, item: item, head: head,
        state: function () { return fs.items[id] || (fs.items[id] = {}); },
        reset: function () { delete fs.items[id]; },
        changed: function () { stamp(); saveStore(); tallies.forEach(function (t) { t(); }); }
      };
      units.push(u);
      return u;
    }
    function stairsDone() { return d.stairs.every(function (q) { return itemDone(q, fs.items['q' + q.q] || {}); }); }
    function stamp() { if (stairsDone()) { if (!fs.done) fs.done = Date.now(); } else delete fs.done; }
    function total(list, prefix, idOf, onlyDone) {
      var s = { got: 0, second: 0, max: 0, n: 0, of: list.length };
      list.forEach(function (it) {
        var st = fs.items[prefix + idOf(it)] || {};
        var dn = itemDone(it, st);
        if (dn) s.n++;
        if (onlyDone && !dn) return;
        var x = itemScore(it, st);
        s.got += x.got; s.second += x.second; s.max += x.max;
      });
      return s;
    }
    var qId = function (q) { return q.q; }, dId = function (x) { return x.door; }, lId = function (x) { return x.from; };

    // the head
    var title = d.title.split(': ');
    add(root, el('p', 'crumbs', [link('./', 'Workbook'), ' › Blk ' + d.block + ' › Floor ' + two(d.floor) + ': ' + INDEX.floors[floorCode]]));
    add(root, el('div', 'fhead', [plate(address(d.code)), el('div', '', [
      el('p', 'over', 'Blk ' + d.block + ' · ' + INDEX.blocks[d.block] + ' · Floor ' + two(d.floor)),
      el('h1', '', [title[0], title[1] ? [el('i', 'vh', ': '), el('span', '', title.slice(1).join(': '))] : null]),
      el('p', 'meta', [el('span', 'mini', d.code), d.level + ' · ' + d.pages + ' pages · ', el('span', 'nb', 'door code ' + d.door)])
    ])]));
    add(root, inBooklet(d));
    if (kinds.length || lab) {
      var views = el('nav', 'views');
      views.setAttribute('aria-label', 'What to do in this flat');
      [['', 'Mark my book'], kinds.length ? ['fresh', 'Fresh questions'] : null, lab ? ['lab', lab.name] : null].forEach(function (v) {
        if (!v) return;
        var a = link(unitHref(d.code) + (v[0] ? '&do=' + v[0] : ''), v[1]);
        if (v[0] === (view || '')) a.setAttribute('aria-current', 'page');
        add(views, a);
      });
      add(root, views);
    }
    if (view === 'fresh') { freshView(root, d, fs, kinds); return; }
    if (view === 'lab') { labView(root, d, lab); return; }
    add(root, el('div', 'how', [el('h2', '', 'Mark your work'), el('ol', '', [
      el('li', '', 'Do the question in your book first.'),
      el('li', '', ['Type what you wrote and press ', el('strong', '', 'Check'), '. After a check you may see the answers.']),
      el('li', '', 'For an answer in words, compare yours with the model answer and tick each point that yours has.')
    ]), el('p', 'soft', 'Your answers and marks stay in this browser. They are not sent anywhere.')]));

    // the row of rooms
    var nav = el('nav', 'rooms');
    nav.setAttribute('aria-label', 'The rooms of this flat');
    add(root, nav);
    function room(id, label, plain, says, count, short) {
      var a = link('#' + id, short || label);
      if (count) { var b = el('b'); a.appendChild(b); tallies.push(function () { b.textContent = count(); }); }
      add(nav, a);
      var sec = el('section', 'room');
      sec.id = id;
      add(sec, el('h2', '', [el('span', 'lab', label), plain]));
      if (says) add(sec, el('p', 'says', says));
      add(root, sec);
      return sec;
    }
    function simpleHead(text) { return function () { return text ? el('div', 'qhead', el('span', 'dial', text)) : null; }; }

    // Agak-agak and Your turn
    if (d.agak.length) add(room('agak', 'Agak-agak', 'guess first', 'No marks. Type your guess, then see the ' + guessWord(d.agak.reduce(function (all, part) { return all.concat(part.mk); }, [])) + '.'), drawItem(unit('agak', { parts: d.agak }, simpleHead(''))));
    if (d.turn.length) add(room('turn', 'Your turn', 'after the worked example', 'No marks.'), drawItem(unit('turn', { parts: d.turn }, simpleHead(''))));

    // the stairs
    var st = room('stairs', 'Same same but different', 'the stairs', null, function () { var t = total(d.stairs, 'q', qId); return t.got + '/' + t.max; }, 'The stairs');
    [1, 2, 3, 4].forEach(function (n) {
      var qs = d.stairs.filter(function (q) { return q.land === n; });
      if (!qs.length) return;
      var got = el('span', 'got');
      tallies.push(function () { var t = total(qs, 'q', qId); got.textContent = t.got + ' of ' + t.max; });
      add(st, el('div', 'landing', [stairsSvg(n), el('span', 'n', 'Landing ' + n), el('span', 'nm', INDEX.landings[n - 1].name), el('span', 'sy', LANDING_SAYS[n - 1]), got]));
      qs.forEach(function (q) {
        var like = kinds.filter(function (k) { return k.q === q.q; });
        var uq = unit('q' + q.q, q, function () {
          var h = el('div', 'qhead', [el('span', 'qn', String(q.q)), el('span', 'form', q.label || q.form)]);
          if (q.kiasu) add(h, el('span', 'form', 'Kiasu round'));
          if (q.bug) { var g = el('img'); g.src = 'typeset/art/cicak.svg'; g.alt = 'A gecko: this question hides a bug'; g.width = 14; g.height = 21; g.className = 'gecko'; add(h, g); }
          if (q.tag) add(h, el('span', 'dial', ['changes: ', el('b', '', rich(q.tag))]));
          add(h, el('span', 'end', [el('span', 'pg', 'page ' + q.page), el('span', 'marks', '[' + q.marks + ']')]));
          return [h, q.keeps ? el('p', 'keeps', ['keeps: ', rich(q.keeps)]) : null];
        });
        if (like.length) uq.after = function () {
          var href = function (k) { return unitHref(d.code) + '&do=fresh#k-' + k.id; };
          if (like.length === 1) return el('p', 'more', link(href(like[0]), 'A fresh question of this kind'));
          return el('p', 'more', ['Fresh questions of this kind: ', like.map(function (k, i) { return [i ? ', ' : '', link(href(k), k.p ? 'part (' + k.p + ')' : 'kind ' + (i + 1))]; })]);
        };
        add(st, drawItem(uq));
      });
    });

    // the doors
    if (d.doors.length) {
      var dr = room('doors', 'Knock next door', 'other points of view', 'Mark the doors that you knocked on. The book asks for at least ' + (d.pages === 4 ? 'one.' : 'two.'),
        function () { var t = total(d.doors, 'd', dId, true); return t.n ? t.got + '/' + t.max : ''; }, 'Doors');
      d.doors.forEach(function (x) {
        var who = INDEX.doors[x.door - 1];
        add(dr, drawItem(unit('d' + x.door, x, function () {
          return el('div', 'qhead', [el('span', 'qn door', '#' + two(x.door)), el('span', 'who', who.who), el('span', 'asks', who.asks), el('span', 'form', x.form),
            el('span', 'end', [el('span', 'pg', 'page ' + x.page), el('span', 'marks', '[' + x.marks + ']')])]);
        })));
      });
    }
    // the chute
    if (d.chute.length) add(room('chute', 'Down the chute', 'ideas to throw away', 'No marks. Each sentence below sounds right and is wrong. Compare your true sentence with ours.', null, 'Chute'),
      drawItem(unit('chute', { parts: d.chute }, simpleHead(''))));
    // the letterbox
    if (d.letters.length) {
      var lb = room('letters', 'Letterbox', 'mail from other flats', null, function () { var t = total(d.letters, 'l', lId); return t.max ? t.got + '/' + t.max : ''; });
      d.letters.forEach(function (x) {
        if (!x.parts.length) { add(lb, el('article', 'q', el('div', 'qhead', [el('span', 'form', 'from'), el('span', 'who', x.label), x.hl ? el('span', 'hl', 'HL') : null, el('span', 'asks note', 'A note to read. Nothing to mark.')]))); return; }
        add(lb, drawItem(unit('l' + x.from, x, function () {
          return el('div', 'qhead', [el('span', 'form', 'from'), el('span', 'who', x.label), x.hl ? el('span', 'hl', 'HL') : null,
            el('span', 'end', [el('span', 'pg', 'page ' + x.page), el('span', 'marks', '[' + x.marks + ']')])]);
        })));
      });
    }

    // the game or the joke, where it asks for something
    if (d.relak && d.relak.length) add(room('relak', 'Relak one corner', 'a game or a joke', 'No marks.', null, 'Relak'), drawItem(unit('relak', { parts: d.relak }, simpleHead(''))));

    // Double confirm
    var dc = room('confirm', 'Double confirm', 'check yourself');
    var board = el('div', 'confirm');
    add(dc, board);
    tallies.push(function () {
      board.textContent = '';
      var s = total(d.stairs, 'q', qId), k = total(d.doors, 'd', dId, true), l = total(d.letters, 'l', lId);
      var rows = [];
      [1, 2, 3, 4].forEach(function (n) {
        var qs = d.stairs.filter(function (q) { return q.land === n; });
        if (!qs.length) return;
        var t = total(qs, 'q', qId);
        rows.push(['Landing ' + n + ': ' + INDEX.landings[n - 1].name, t.n + ' of ' + t.of, t.got + ' of ' + t.max]);
      });
      rows.push(['**The stairs**', s.n + ' of ' + s.of, '**' + s.got + ' of ' + s.max + '**']);
      if (d.doors.length) rows.push(['Knock next door', k.n + ' of ' + k.of + ' doors', k.n ? k.got + ' of ' + k.max : '']);
      if (d.letters.length) rows.push(['Letterbox', l.n + ' of ' + d.letters.filter(function (x) { return x.parts.length; }).length + ' letters', l.got + ' of ' + l.max]);
      var col = el('div', 'col');
      add(col, drawShow({ t: 'table', head: ['', 'marked', 'marks'], rows: rows }));
      var second = s.second + k.second + l.second;
      if (second) add(col, el('p', 'soft', second === 1 ? '1 more mark came on a second look. It is not counted above.' : second + ' more marks came on a second look. They are not counted above.'));
      // "I can": what the marks say about each goal. Each goal counts the parts that test it, and no other part
      var canRows = d.can.map(function (c, ci) {
        var t = goalScore(d, fs, ci);
        return [c, t.names.join(', '), t.n ? t.got + ' of ' + t.max : '', t.n < t.of ? '' : goalWord(t)];
      });
      add(col, drawShow({ t: 'table', head: ['I can', 'questions', 'marks', 'your marks say'], rows: canRows }));
      add(col, el('ul', 'soft says', ['**ready for a new example**: at least 85% of the marks at the first check', '**corrected**: at least 85% with the second look', '**marked**: less than that'].map(function (s) { return el('li', '', rich(s)); })));
      add(col, el('p', 'soft', [kinds.length ? ['To tick "can teach it" in your book, explain the idea to somebody, or get ', link(unitHref(d.code) + '&do=fresh', 'a fresh question'), ' right on another day.'] : 'To tick "can teach it" in your book, explain the idea to somebody on another day.', ' You decide.']));
      add(board, col);
      var lit = !!fs.done;
      add(board, el('div', 'chopbox', [windowSvg(lit, lit ? 'A lit window' : 'A dark window'), chopSvg(d.door, lit),
        el('p', '', lit ? 'All the stairs are marked: ' + today(fs.done) + '. Colour the window in your book when every tick there is in the last column.' : 'Mark every question of the stairs to light the window. ' + (s.of - s.n) + ' to go.')]));
    });

    // next door along
    var nx = d.next, np = parts(nx);
    var nextBox = el('div', 'next', el('span', 'n', 'Next door along'));
    var partyWay = function (code, more) { return [el('span', 'mini', 'BLOCK PARTY'), openParty(code) ? link(unitHref(code), partyName(code) + more) : el('strong', '', partyName(code) + more)]; };
    var flatWay = function (code) { return [plate(address(code), true), openFlat(code) ? link(unitHref(code), flatOf(code)[2]) : el('strong', '', flatOf(code)[2])]; };
    if (d.sl) {
      nextBox.className = 'next ways';
      add(nextBox, [el('p', 'way', [el('span', 'hl', 'SL'), partyWay(d.sl.code, ', questions ' + d.sl.from + ' to ' + d.sl.to)]), el('p', 'way', [el('span', 'hl', 'HL'), flatWay(nx)])]);
    } else add(nextBox, np.flat ? [flatWay(nx), flatOf(nx)[3] ? [' ', el('span', 'hl', 'HL')] : null] : partyWay(nx, ''));
    if (np.flat && !openFlat(nx) && !(d.sl && openParty(d.sl.code))) add(nextBox, el('p', 'way', link('./', 'All the flats that are here')));   // a sample flat has no neighbour on the site
    add(dc, nextBox);
    if (d.bye && d.bye.length) add(dc, drawItem(unit('bye', { parts: d.bye }, simpleHead('The question at the foot of the last page. No marks.'))));
    var wipe = el('button', 'btn link', 'Clear my marks for this flat');
    wipe.type = 'button';
    wipe.addEventListener('click', function () {
      if (wipe.getAttribute('data-sure')) { delete mem.flats[d.door]; saveStore(); location.reload(); return; }
      wipe.setAttribute('data-sure', '1');
      wipe.textContent = 'Press again to clear every mark of this flat';
    });
    add(dc, el('div', 'sidebyside', [
      el('span', '', ['The lesson for this flat: ', link('../lesson.html?q=' + floorCode + '#' + d.code, d.code + ' on Mira\'s Code Quest')]),
      wipe
    ]));
    tallies.forEach(function (t) { t(); });
    if (location.hash) { var at = document.getElementById(location.hash.slice(1)); if (at) at.scrollIntoView(); }
  }
  function link(href, text) {
    var a = el('a', '', text);
    a.href = href;
    return a;
  }
  function flatLink(code) { // a small door plate that opens the flat's page
    var a = link(unitHref(code), plate(address(code), true));
    a.className = 'doorlink';
    a.title = flatOf(code)[2];
    a.setAttribute('aria-label', 'Flat ' + address(code) + ', ' + flatOf(code)[2]);
    return a;
  }

  // ---------- fresh questions: the same kinds as the stairs, with new numbers ----------
  function freshView(root, d, fs, kinds) {
    var FRESH = window.SSBD_FRESH;
    if (!fs.fresh || typeof fs.fresh !== 'object') fs.fresh = {};
    add(root, el('div', 'how', [el('h2', '', 'Fresh questions'), el('ol', '', [
      el('li', '', 'Each kind follows one question of the stairs: the same idea, with new values.'),
      el('li', '', ['Work it out on paper, type your answers and press ', el('strong', '', 'Check'), '. Then take another one.']),
      el('li', '', 'Three right in a row at the first check is enough for today. Go on to the next kind, and come back to this one on another day.')
    ]), el('p', 'soft', 'Questions with no kind here stay in the book: most of them are answered in words. Your answers stay in this browser. They are not sent anywhere.')]));
    var nav = el('nav', 'rooms');
    nav.setAttribute('aria-label', 'The kinds of fresh question');
    add(root, nav);
    var name = function (k) { return String(k.q) + (k.p || ''); };
    [1, 2, 3, 4].forEach(function (n) {
      var ks = kinds.filter(function (k) { return k.land === n; });
      if (!ks.length) return;
      add(root, el('div', 'landing', [stairsSvg(n), el('span', 'n', 'Landing ' + n), el('span', 'nm', INDEX.landings[n - 1].name), el('span', 'sy', LANDING_SAYS[n - 1])]));
      ks.forEach(function (k) {
        var chip = link('#k-' + k.id, name(k) + ' ' + k.form), row = el('b');
        chip.appendChild(row);
        add(nav, chip);
        add(root, freshKind(d, fs, k, FRESH, function (ks2) { row.textContent = ''; if (ks2.row >= 3) add(row, [tick(), el('span', 'vh', ' three in a row')]); }));
      });
    });
    add(root, el('p', 'soft kindfoot', ['The numbers go round: after the last question of a kind comes No. 1 again. ', link(unitHref(d.code), 'Back to marking my book')]));
    if (location.hash) { var at = document.getElementById(location.hash.slice(1)); if (at) at.scrollIntoView(); }
  }
  function freshKind(d, fs, k, FRESH, told) {
    var ks = fs.fresh[k.id] && typeof fs.fresh[k.id] === 'object' ? fs.fresh[k.id] : (fs.fresh[k.id] = { n: 1 });
    var sec = el('section', 'kind');
    sec.id = 'k-' + k.id;
    sec.setAttribute('aria-label', 'Fresh questions like question ' + k.q + (k.p ? '(' + k.p + ')' : '') + ': ' + k.form);
    var from = d.stairs.filter(function (q) { return q.q === k.q; })[0];
    var q, stem;
    var u = {
      id: 'kq-' + k.id, again: 'Try this one again',
      state: function () { return ks.item || (ks.item = {}); },
      reset: function () { delete ks.item; },
      changed: function () {
        var st = ks.item || {};
        if (itemDone(u.item, st) && !ks.counted) {   // each question counts once, at its first marking
          var sc = itemScore(u.item, st);
          ks.counted = 1;
          ks.total = (ks.total || 0) + 1;
          if (sc.got === sc.max) { ks.right = (ks.right || 0) + 1; ks.row = (ks.row || 0) + 1; } else ks.row = 0;
        }
        saveStore();
        told(ks);
      },
      head: function () {
        var h = el('div', 'qhead', [el('span', 'qn', String(k.q) + (k.p || '')), el('span', 'form', k.form)]);
        if (k.bug) { var g = el('img'); g.src = 'typeset/art/cicak.svg'; g.alt = 'A gecko: this question hides a bug'; g.width = 14; g.height = 21; g.className = 'gecko'; add(h, g); }
        add(h, el('span', 'dial', ['changes: ', el('b', '', rich(k.tag))]));
        add(h, el('span', 'end', el('span', 'pg', 'No. ' + q.n + ' of ' + q.of)));
        var row = ks.row || 0;
        var streak = el('p', 'streak', [el('span', 'boxes', [0, 1, 2].map(function (i) { return el('i', i < row ? 'on' : ''); })),
          row >= 3 ? 'Three right in a row. Go on to another kind, and come back to this one on another day.' : 'right in a row: ' + row + ' of 3']);
        return [h, el('p', 'keeps', ['keeps: ', rich(k.keeps), from ? [' · like question ' + k.q + (k.p ? '(' + k.p + ')' : '') + ' on page ' + from.page + ' of the booklet'] : null]), streak, stem];
      },
      extra: function () {
        var b = el('button', 'btn another', 'Another one');
        b.type = 'button';
        b.addEventListener('click', function () {
          ks.n = ks.n % q.of + 1;
          delete ks.item;
          delete ks.counted;
          saveStore();
          fresh();
          var first = sec.querySelector('input, select');
          if (first) first.focus({ preventScroll: true });
          sec.scrollIntoView();
        });
        return b;
      }
    };
    function fresh() { // the question with the kind's current number
      q = FRESH.make(d.code, k.id, ks.n || 1);
      ks.n = q.n;
      stem = el('div', 'stem', q.stem.map(function (b) { return drawShow(b, true); }));
      u.item = { parts: q.parts };
      if (u.node && u.node.parentNode) u.node.parentNode.removeChild(u.node);
      u.node = null;
      add(sec, drawItem(u));
    }
    fresh();
    told(ks);
    return sec;
  }

  // ---------- the lab of a flat: site/labs.js draws it with these helpers ----------
  function labView(root, d, lab) {
    var box = el('div', 'labbox');
    add(root, box);
    lab.mount(box, { el: el, add: add, rich: rich, link: link, num: num, table: function (head, rows) { return drawShow({ t: 'table', head: head, rows: rows }); },
      strip: strip, tick: tick, block: function (b) { return drawShow(b, true); }, back: unitHref(d.code), fresh: unitHref(d.code) + '&do=fresh' });
  }

  // ---------- the page of a block party ----------
  function partyPage(root, d) {
    var fs = flatState(d.door);
    var tallies = [];
    var floorCode = d.code;
    root.className = 'wrap blk-' + d.block;
    document.title = 'Block party, ' + (d.whole ? 'Blk ' + d.block : 'floor ' + two(d.floor)) + ' · Workbook';
    // A floor whose flats are all HL has one paper, for HL: no question on it is an extra one, and it has none for SL
    var hlPaper = d.questions.every(function (q) { return q.hl; });
    function extra(q) { return !!q.hl && !hlPaper; }
    var sl = d.questions.filter(function (q) { return !extra(q); }), hl = d.questions.filter(extra);   // the paper, and the questions that HL learners add to it
    // The windows: one for each flat of the floor. A party that mixes the whole block has one for each floor.
    var units = [];
    d.flats.forEach(function (code) {
      var n = parts(code).floor;
      if (!d.whole) units.push({ code: code, has: function (c) { return c === code; } });
      else if (!units.some(function (u) { return u.floor === n; })) units.push({ floor: n, has: function (c) { return parts(c).floor === n; } });
    });
    var place = d.whole ? 'floor' : 'flat';

    function stateOf(q) { return fs.items['q' + q.q] || {}; }
    function stamp() { if (sl.every(function (q) { return itemDone(q, stateOf(q)); })) { if (!fs.done) fs.done = Date.now(); } else delete fs.done; }
    function unit(q) {
      var id = 'q' + q.q;
      return {
        id: id, item: q,
        head: function (score, done) {
          var h = el('div', 'qhead', [el('span', 'qn', String(q.q)), el('span', 'form', q.form), extra(q) ? el('span', 'hl', 'HL') : null,
            el('span', 'end', [el('span', 'pg', 'page ' + q.page), el('span', 'marks', '[' + q.marks + ']')])]);
          if (!done) return h;
          return [h, el('p', 'camefrom', ['This question came from ', q.from.map(function (c, i) { return [i ? ' ' : '', flatLink(c), ' ', flatOf(c)[2].split(':')[0]]; })])];
        },
        state: function () { return fs.items[id] || (fs.items[id] = {}); },
        reset: function () { delete fs.items[id]; },
        changed: function () { stamp(); saveStore(); tallies.forEach(function (t) { t(); }); }
      };
    }
    function total(list) {
      var t = { got: 0, second: 0, max: 0, n: 0, of: list.length };
      list.forEach(function (q) {
        var st = stateOf(q), x = itemScore(q, st);
        if (itemDone(q, st)) t.n++;
        t.got += x.got; t.second += x.second; t.max += x.max;
      });
      return t;
    }
    // what the marks say about one window: the marks that came from its flat or its floor, and how many of them are won.
    // An extra question for HL counts only once it is marked, so that an SL learner can light every SL window.
    function ofUnit(u) {
      var r = { max: 0, got: 0, open: 0, lost: [], later: [] };
      d.questions.forEach(function (q) {
        var st = stateOf(q), dn = itemDone(q, st), lostHere = false, here = 0;
        q.parts.forEach(function (part, pi) {
          part.mk.forEach(function (mk, mi) {
            if (!mk.src.some(u.has)) return;
            here++;
            if (extra(q) && !dn) return;
            r.max++;
            if (!dn) { r.open++; return; }
            if (earned(mk, pi + '.' + mi, st)) r.got++; else lostHere = true;
          });
        });
        if (lostHere) r.lost.push(q.q);
        if (extra(q) && !dn && here) r.later.push(q.q);
      });
      return r;
    }

    // the head
    add(root, el('p', 'crumbs', [link('./', 'Workbook'), ' › Blk ' + d.block + ' › Floor ' + two(d.floor) + ': ' + INDEX.floors[floorCode]]));
    add(root, el('div', 'fhead', [plate('#' + two(d.floor), false), el('div', '', [
      el('p', 'over', 'Blk ' + d.block + ' · ' + INDEX.blocks[d.block] + (d.whole ? ' · floors ' + two(units[0].floor) + ' to ' + two(units[units.length - 1].floor) : '') + ' · the block party'),
      el('h1', '', [d.whole ? 'Blk ' + d.block : 'Floor ' + two(d.floor), el('i', 'vh', ', '), el('span', '', 'all together')]),
      el('p', 'meta', [el('span', 'mini', d.code), (hlPaper ? 'HL only · ' + d.time.hl : d.time.sl === d.time.hl ? d.time.sl : 'SL ' + d.time.sl + ', HL ' + d.time.hl) + ' · ' + d.pages + ' pages · ', el('span', 'nb', 'door code ' + d.door)])
    ])]));
    add(root, inBooklet(d));
    add(root, el('div', 'how', [el('h2', '', 'Mark your party'), el('ol', '', [
      el('li', '', 'First add up your boxes with a thick edge. The page in your book says what they should make.'),
      el('li', '', ['Then type what you wrote and press ', el('strong', '', 'Check'), '. After a check you may see the answers.']),
      el('li', '', 'A marked question says which flat each mark came from. A window lights when every mark from that ' + place + ' is yours.' + (hl.length ? ' The HL question counts once you have marked it.' : ''))
    ]), d.zero ? el('p', '', ['As in your book, a zero has a stroke on this page: ', el('code', '', '0'), ' The letter O has none: ', el('code', '', 'O')]) : null,
    el('p', 'soft', 'Your answers and marks stay in this browser. They are not sent anywhere.')]));
    if (d.zero) root.classList.add('zero');

    var nav = el('nav', 'rooms');
    nav.setAttribute('aria-label', 'The parts of this page');
    add(root, nav);
    function room(id, label, plain, says, count, short) {
      var a = link('#' + id, short || label);
      if (count) { var b = el('b'); a.appendChild(b); tallies.push(function () { b.textContent = count(); }); }
      add(nav, a);
      var sec = el('section', 'room');
      sec.id = id;
      add(sec, el('h2', '', [el('span', 'lab', label), plain]));
      if (says) add(sec, el('p', 'says', says));
      add(root, sec);
      return sec;
    }
    var qs = room('questions', 'The party', d.whole ? 'questions from the whole block' : 'questions from the whole floor', 'No question says which flat it is from. Working that out is part of the question.',
      function () { var t = total(sl); return t.got + '/' + t.max; }, 'Questions');
    sl.forEach(function (q) { add(qs, drawItem(unit(q))); });
    if (hl.length) {
      var hs = room('hl', 'HL', 'one more question', null, function () { var t = total(hl); return t.n ? t.got + '/' + t.max : ''; }, 'HL');
      hl.forEach(function (q) { add(hs, drawItem(unit(q))); });
    }

    // Double confirm: the marks, and a window for each flat (for each floor, when the party mixes the whole block)
    var dc = room('confirm', 'Double confirm', 'which ' + place + ' to visit again');
    var board = el('div', 'confirm party');
    add(dc, board);
    tallies.push(function () {
      board.textContent = '';
      var a = total(sl), b = total(hl);
      var rows = [['Questions ' + sl[0].q + ' to ' + sl[sl.length - 1].q, a.n + ' of ' + a.of, '**' + a.got + ' of ' + a.max + '**']];
      if (hl.length) rows.push(['Question ' + hl.map(function (q) { return q.q; }).join(', ') + ', for HL', b.n + ' of ' + b.of, b.n ? b.got + ' of ' + b.max : '']);
      var col = el('div', 'col');
      add(col, drawShow({ t: 'table', head: ['', 'marked', 'marks'], rows: rows }));
      var second = a.second + b.second;
      if (second) add(col, el('p', 'soft', second === 1 ? '1 more mark came on a second look. It is not counted above, but it counts for the windows.' : second + ' more marks came on a second look. They are not counted above, but they count for the windows.'));
      add(board, col);
      var wins = el('div', 'wins');
      units.forEach(function (u) {
        var r = ofUnit(u);
        var lit = r.max > 0 && r.got === r.max;
        var hlq = 'question' + (r.later.length > 1 ? 's ' : ' ') + r.later.join(', ');
        var say = lit ? (r.later.length ? 'Every mark so far is yours. Colour its window. For HL, ' + hlq + ' has more.' : 'Every mark from this ' + place + ' is yours. Colour its window.')
          : r.lost.length ? 'Visit again: question' + (r.lost.length > 1 ? 's ' : ' ') + r.lost.join(', ') + ' lost a mark that came from here.'
            : !r.max ? 'For HL: its marks are in ' + hlq + '.'
              : r.open === r.max ? 'Nothing marked yet.' : r.got + ' of ' + r.max + ' marks so far.';
        var card = el('a', 'win' + (lit ? ' lit' : r.lost.length ? ' again' : ''));
        if (u.code) {
          var f = flatOf(u.code);
          card.href = unitHref(u.code);
          add(card, [windowSvg(lit, lit ? 'A lit window' : 'A dark window'), plate(address(u.code), true), el('span', 't', [f[2], f[3] ? [' ', el('span', 'hl', 'HL')] : null]), el('span', 's', say)]);
        } else {   // a floor: its window opens the floor's own party, or the one flat of this floor
          var fl = d.block + '.' + u.floor;
          card.href = u.floor === d.floor ? unitHref(d.flats.filter(u.has)[0]) : openParty(fl) ? unitHref(fl) : './';
          add(card, [windowSvg(lit, lit ? 'A lit window' : 'A dark window'), plate('#' + two(u.floor), true), el('span', 't', INDEX.floors[fl]), el('span', 's', say)]);
        }
        add(wins, card);
      });
      add(board, wins);
    });
    var up = d.block + '.' + (d.floor + 1), ids = Object.keys(INDEX.blocks), along = ids[ids.indexOf(d.block) + 1];
    var way = function (says, name, test) { // the first flat there, once it is open
      var first = INDEX.open.filter(function (o) { return test(parts(o.code)); })[0];
      add(dc, el('div', 'next', [el('span', 'n', says), first ? [plate(address(first.code), true), link(unitHref(first.code), name)] : el('strong', '', name)]));
    };
    if (INDEX.floors[up]) way('One floor up', 'Floor ' + two(d.floor + 1) + ': ' + INDEX.floors[up], function (p) { return p.block + '.' + p.floor === up; });
    else if (along) way('Next block along', 'Blk ' + along + ': ' + INDEX.blocks[along], function (p) { return p.block === along; });
    var wipe = el('button', 'btn link', 'Clear my marks for this party');
    wipe.type = 'button';
    wipe.addEventListener('click', function () {
      if (wipe.getAttribute('data-sure')) { delete mem.flats[d.door]; saveStore(); location.reload(); return; }
      wipe.setAttribute('data-sure', '1');
      wipe.textContent = 'Press again to clear every mark of this party';
    });
    add(dc, el('div', 'sidebyside', [el('span', '', ['The lessons for ' + (d.whole ? 'floor ' + two(d.floor) : 'this floor') + ': ', link('../lesson.html?q=' + floorCode, floorCode + ' on Mira\'s Code Quest')]), wipe]));
    tallies.forEach(function (t) { t(); });
    if (location.hash) { var at = document.getElementById(location.hash.slice(1)); if (at) at.scrollIntoView(); }
  }

  // ---------- the landing page ----------
  function findUnit(text) { // a door code (B2-0402, or B2-04 for a party) or a syllabus code (B2.4.2), typed in any way
    var t = String(text).toUpperCase().replace(/[^A-Z0-9.]/g, '');
    var hit = null;
    INDEX.flats.forEach(function (f) {
      if (f[1].replace('-', '') === t.replace(/\./g, '') || f[0] === t) hit = f;
    });
    return hit;
  }
  function findFloor(text) { // the code of a floor, for its block party: B2-04 or B2.4
    var t = String(text).toUpperCase().replace(/[^A-Z0-9.]/g, '');
    var m = /^([AB]\d)(\d\d)$/.exec(t) || /^([AB]\d)\.(\d+)$/.exec(t);
    var code = m ? m[1] + '.' + Number(m[2]) : '';
    return INDEX.floors[code] ? code : '';
  }
  function noParty(code) {
    var p = parts(code);
    return 'Floor ' + two(p.floor) + ' of Blk ' + p.block + ', "' + INDEX.floors[code] + '", has no block party on the site yet.';
  }
  function home() {
    var slot = document.getElementById('doorcode');
    if (slot) {
      var form = el('form', 'codeform');
      var input = el('input');
      input.type = 'text'; input.id = 'code'; input.autocomplete = 'off'; input.spellcheck = false; input.maxLength = 12;
      input.setAttribute('autocapitalize', 'characters');
      var msg = el('p', 'codemsg');
      msg.setAttribute('role', 'status');
      var lab = el('label', '', ['Door code', input]);
      lab.htmlFor = 'code';
      var go = el('button', 'btn', 'Open the door');
      go.type = 'submit';
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var f = findUnit(input.value), floor = findFloor(input.value);
        if (floor && openParty(floor)) location.href = unitHref(floor);
        else if (floor) msg.textContent = noParty(floor);
        else if (!input.value.trim()) msg.textContent = 'Key in the code that is printed on the first page of the flat, such as B2-0402.';
        else if (!f) msg.textContent = 'No flat has that code. A door code looks like B2-0402.';
        else if (!openFlat(f[0])) msg.textContent = address(f[0]) + ' in Blk ' + parts(f[0]).block + ', "' + f[2] + '", has no answers on the site yet.';
        else location.href = unitHref(f[0]);
      });
      add(form, [lab, go]);
      add(slot, [form, msg]);
      slot.hidden = false;
    }
    var floors = document.getElementById('floors');
    if (floors) {
      var byFloor = {};
      INDEX.open.forEach(function (o) { var p = parts(o.code); var k = p.block + '.' + p.floor; (byFloor[k] = byFloor[k] || []).push(o); });
      Object.keys(byFloor).forEach(function (k) {
        var p = parts(k);
        var panel = el('div', 'panel blk-' + p.block);
        add(panel, el('h2', '', [el('span', 'lab', 'Blk ' + p.block + ' · floor ' + two(p.floor)), INDEX.floors[k]]));
        var b = booklet(k);
        if (b) add(panel, el('p', 'inbook', [bookletLink(b, b.sample ? 'Sample pages to print' : 'Booklet to print'), el('span', '', b.pages + ' pages · PDF, in a new tab · edition of ' + editionDate(b.date))]));
        var grid = el('div', 'floor');
        byFloor[k].forEach(function (o) {
          var f = flatOf(o.code), fs = mem.flats[o.door] || {};
          var a = el('a', 'ucard');
          a.href = unitHref(o.code);
          var lit = !!fs.done;
          add(a, [windowSvg(lit, lit ? 'A lit window: marked' : 'A dark window: not marked yet'), plate(address(o.code), true), el('span', 't', [f[2], f[3] ? [' ', el('span', 'hl', 'HL')] : null]),
            el('span', 's', lit ? 'Marked on ' + today(fs.done) : f[4] + ' pages · ' + marksWord(o.marks.flat))]);
          add(grid, a);
        });
        var party = openParty(k);
        if (party) {
          var a2 = el('a', 'ucard party');
          a2.href = unitHref(k);
          var ps = mem.flats[party.door] || {};
          add(a2, [windowSvg(!!ps.done, ps.done ? 'A lit window: marked' : 'A dark window: not marked yet'), el('span', 'mini', 'BLOCK PARTY'), el('span', 't', partyName(k)),
            el('span', 's', ps.done ? 'Marked on ' + today(ps.done) : wholeParty(k) ? 'mixed questions from the whole block' : 'mixed questions from the whole floor')]);
          add(grid, a2);
        }
        add(panel, grid);
        add(floors, panel);
      });
    }
    var keep = document.getElementById('keep');
    if (keep) keepPanel(keep);
  }

  // save the marks to a file, load them from a file, or clear them
  function keepPanel(keep) {
    var msg = el('p', 'codemsg');
    msg.setAttribute('role', 'status');
    var save = el('button', 'btn ghost', 'Save my marks to a file');
    save.type = 'button';
    save.addEventListener('click', function () {
      var blob = new Blob([JSON.stringify({ what: 'Same Same But Different: marks', key: KEY, saved: new Date().toISOString(), data: mem })], { type: 'application/json' });
      var a = el('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'same-same-but-different-marks.json';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
      msg.textContent = 'Saved. Load the file on another device to carry on there.';
    });
    var file = el('input');
    file.type = 'file'; file.accept = 'application/json,.json'; file.id = 'marksfile';
    var lab = el('label', 'btn ghost', 'Load marks from a file');
    lab.htmlFor = 'marksfile';
    file.className = 'vh';
    file.addEventListener('change', function () {
      var f = file.files && file.files[0];
      if (!f) return;
      var r = new FileReader();
      r.onload = function () {
        try {
          var j = JSON.parse(String(r.result));
          if (!j || j.key !== KEY || !j.data || typeof j.data.flats !== 'object') throw new Error('not a marks file');
          mem = { flats: j.data.flats };
          saveStore();
          location.reload();
        } catch (e) { msg.textContent = 'That file does not hold marks from this workbook.'; }
      };
      r.readAsText(f);
    });
    var clear = el('button', 'btn link', 'Clear every mark on this device');
    clear.type = 'button';
    clear.addEventListener('click', function () {
      if (clear.getAttribute('data-sure')) { mem = { flats: {} }; saveStore(); location.reload(); return; }
      clear.setAttribute('data-sure', '1');
      clear.textContent = 'Press again to clear every mark';
    });
    add(keep, [el('div', 'acts', [save, lab, file, clear]), msg]);
    keep.hidden = false;
  }

  // ---------- start ----------
  function countVisit() { // our own copy of GoatCounter's script, as on the other pages of the site: see ../terms.html
    if (location.protocol === 'file:' || /^(localhost|127\.|\[::1\])/.test(location.host)) return;
    var s = document.createElement('script');
    s.async = true;
    s.src = '../lib/goatcounter/count.js';
    s.setAttribute('data-goatcounter', 'https://ibcssg.goatcounter.com/count');
    document.head.appendChild(s);
  }
  // some flats keep their fresh questions in a script of their own. Without it the page still marks the book
  function ownKinds(f) {
    if (!f.fresh || !window.SSBD_FRESH) return Promise.resolve();
    return new Promise(function (done) {
      var s = document.createElement('script');
      s.src = 'site/fresh/' + f.door.toLowerCase() + '.js' + (V ? '?v=' + V : '');
      s.onload = s.onerror = function () { done(); };
      document.head.appendChild(s);
    });
  }
  function start() {
    loadStore();
    countVisit();
    var query = new URLSearchParams(location.search), u = query.get('u'), view = query.get('do') || '';
    var homeEl = document.getElementById('home'), unitEl = document.getElementById('unit');
    getJSON('site/data/index.json').then(function (ix) {
      INDEX = ix;
      var code = u ? String(u).toUpperCase() : '';
      var f = code && (openFlat(code) || openParty(code));
      if (!u) { home(); return null; }
      if (!f) {
        document.documentElement.classList.remove('on-flat');
        home();
        var known = flatOf(code), floor = findFloor(code);
        var note = el('p', 'oops', known ? address(code) + ' in Blk ' + parts(code).block + ', "' + known[2] + '", has no answers on the site yet. The flats below are open.'
          : floor ? noParty(floor) + ' The flats below are open.' : 'No flat has the code ' + code + '. The flats below are open.');
        note.setAttribute('role', 'status');
        homeEl.insertBefore(note, homeEl.children[2] || null);
        return null;
      }
      return Promise.all([getJSON('site/data/' + f.door.toLowerCase() + '.json'), ownKinds(f)]).then(function (got) {
        var d = got[0];
        homeEl.hidden = true;
        unitEl.hidden = false;
        if (d.kind === 'party') partyPage(unitEl, d); else flatPage(unitEl, d, view === 'fresh' || view === 'lab' ? view : '');
      });
    }).catch(function (e) {
      if (window.console) console.error(e);
      document.documentElement.classList.remove('on-flat');
      var note = el('p', 'oops', 'The page could not load its data. Check the connection and load the page again.');
      note.setAttribute('role', 'alert');
      unitEl.hidden = true;
      homeEl.hidden = false;
      homeEl.insertBefore(note, homeEl.firstChild);
    });
  }
  start();
})();
