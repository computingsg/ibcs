/* The workbook's pages on the site (computing.sg/ibcs/books).
   With no ?u= in the address this script adds three things to the landing page: the box for a code or an address,
   the picture of the estate, and the list of the units that are open.
   With ?u=B2.4.2 it draws the page of that unit from site/data/<door>.json: the learner marks the work
   in the book, and the answers and marks stay in this browser (localStorage, key ssbd.v1). They are not sent anywhere.
   No answer is shown before an attempt. That is a nudge and not a lock: the data files are public.
   With &do=fresh the page of a unit gives fresh questions of each kind (site/fresh/ makes them, with the kit site/fresh.js), and
   with &do=lab it opens the unit's lab (site/labs/, with site/labkit.js). Both are marked by the same code as the book's questions.
   The landing page loads only site/places.js and this script. What a page needs beyond that, such as the script that draws its
   networks, is named for it in site/data/index.json, and comes before the page is drawn.
   SQL that a learner types is run by a small database in a worker (site/sql.js) and marked by what it gives.
   In the code and in the data files a unit has the kind "flat" and a problem set the kind "party". <door> is the old
   door code of a unit, such as b2-0402. It names the data file and the marks that a browser keeps, and no page shows it. */
(function () {
  'use strict';
  var me = document.currentScript;
  var V = ((me && me.src.match(/[?&]v=([^&#]+)/)) || [])[1] || '';
  var KEY = 'ssbd.v1';
  var SVG = 'http://www.w3.org/2000/svg';
  var INDEX = null;
  var P = null;          // where every unit and problem set stands: site/places.js reads it out of the index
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
  // the signs for sets are read aloud as words
  var SPOKEN = { '\u222a': 'union', '\u2229': 'intersection', '\u2286': 'is a subset of' };
  function spoken(y) {
    var e = el('span', '', y);
    e.setAttribute('role', 'img');
    e.setAttribute('aria-label', SPOKEN[y]);
    return e;
  }
  // text from the data: `code` between backticks, **bold** between stars; everything else is plain text
  function rich(s) {
    var f = document.createDocumentFragment();
    var code = function (x) { return el('code', x.length <= 18 ? 'whole' : '', x.slice(1, -1)); }; // a short piece of code is not broken at its spaces
    var plain = function (to, x) { // an address, such as Blk 1 #03-04 or Playground 2, is not broken at its spaces or its hyphen
      x.split(/((?:Blk \d+ )?#\d\d-\d{2,3}|\b(?:Blk|Level|Playground) \d+\b|[\u2229\u222a\u2286])/).forEach(function (y, i) { if (y) to.appendChild(i % 2 ? SPOKEN[y] ? spoken(y) : el('span', 'nb', y) : document.createTextNode(y)); });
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
  function unitHref(code) { return '?u=' + code; }
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function editionDate(iso) { var d = iso.split('-'); return Number(d[2]) + ' ' + MONTHS[Number(d[1]) - 1] + ' ' + d[0]; }   // 2027-01-01 gives 1 January 2027
  function bookletLink(b, text, page) {
    var a = link(b.file + (page ? '#page=' + page : ''), text);
    a.target = '_blank';
    a.rel = 'noopener';
    return a;
  }
  function inBooklet(d) { // the line under the title of a unit or a problem set: the same pages on paper
    var b = P.booklet(P.section(d.code), P.isSet(d.code));
    if (!b) return null;
    return el('p', 'inbook', [bookletLink(b, P.isSet(d.code) ? 'Open the booklet at these problems' : 'Open the booklet at this unit', d.at[0]),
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
  // the window of a flat, or the round lamp of a unit in the playground: lit when the learner has marked it
  function lightOf(code, lit, more) {
    var lamp = !P.building(code).no, label = (lit ? 'A lit ' : 'A dark ') + (lamp ? 'lamp' : 'window') + (more || '');
    var s = svg('svg', { viewBox: '0 0 96 80', 'class': 'window' + (lamp ? ' lamp' : '') + (lit ? ' lit' : ''), role: 'img', 'aria-label': label });
    if (lamp) {
      add(s, svg('path', { 'class': 'sill', d: 'M44 58 H52 V70 H62 V75 H34 V70 H44 Z' }));
      add(s, svg('circle', { 'class': 'pane', cx: 48, cy: 32, r: 27 }));
      if (lit) add(s, svg('path', { 'class': 'shine', d: 'M32 42 L50 14 M46 48 L64 20' }));
      return s;
    }
    add(s, svg('rect', { 'class': 'pane', x: 6, y: 3, width: 84, height: 66, rx: 2 }));
    if (lit) add(s, svg('path', { 'class': 'shine', d: 'M14 58 L40 11 M32 62 L58 11 M54 62 L80 14' }));
    add(s, svg('path', { 'class': 'bar', d: 'M48 3 V69 M6 30 H90' }));
    add(s, svg('rect', { 'class': 'sill', x: 0, y: 69, width: 96, height: 6 }));
    return s;
  }
  function chopSvg(code, on) {
    var s = svg('svg', { viewBox: '0 0 120 120', 'class': 'chop' + (on ? '' : ' off'), role: 'img', 'aria-label': on ? 'Stamp: confirm plus chop, ' + code : 'An empty place for the stamp' });
    add(s, svg('circle', { 'class': 'ring', cx: 60, cy: 60, r: 56 }));
    add(s, svg('circle', { 'class': 'inner', cx: 60, cy: 60, r: 46 }));
    add(s, svg('text', { 'class': 'cw', x: 60, y: 49 }, 'CONFIRM'));
    add(s, svg('text', { 'class': 'cw', x: 60, y: 72 }, 'PLUS CHOP'));
    add(s, svg('text', { 'class': 'cd', x: 60, y: 90 }, code));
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
  function loose(t) { return t.toLowerCase().replace(/\s+/g, '').replace(/[×·]/g, '*').replace(/²/g, '^2').replace(/[\u2212\u2013\u2014]/g, '-').replace(/÷/g, '/'); }   // a phone may put a dash where a minus sign is meant
  function norm(f, raw) { // what the learner typed, in the form that the answers are kept in
    var t = String(raw == null ? '' : raw).trim().replace(/[\u201c\u201d]/g, '"').replace(/[\u2018\u2019]/g, "'"); // a phone types curly quotes
    if (t === '') return null;
    if (f.k === 'num') {
      t = t.replace(/[\u2212\u2013\u2014]/g, '-').replace(/^-\s+/, '-');   // a minus sign, or the dash that a phone's keyboard may put for it
      // a comma, or a space, may stand before each group of three digits, and nowhere else: 1,250 is a number, and 12,50 and 1 2 are not
      return /^-?(\d+|\d{1,3}(,\d{3})+|\d{1,3}(\s\d{3})+)?(\.\d+)?$/.test(t) && /\d/.test(t) ? parseFloat(t.replace(/[\s,]/g, '')) : NaN;
    }
    if (f.k === 'pick') return parseInt(t, 10);
    if (f.k === 'text' && f.bool) return window.SSBD_GATES ? window.SSBD_GATES.typed(f, t) : t.toUpperCase().replace(/\s+/g, ' ');   // an expression of logic: in words, however it was typed
    if (f.k === 'text' && (f.v4 || f.v6)) return window.SSBD_NETWORK ? window.SSBD_NETWORK.typed(f, t) : loose(t);   // an address of a network: in one form, however it was typed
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
  var WHOLE = 'The answer here is a whole number.', UNJUDGED = 'This check did not load. Load the page again.';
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
    if ((f.v4 || f.v6) && window.SSBD_NETWORK) return window.SSBD_NETWORK.judgeTyped(f, raw);   // an address is compared by its value
    if (f.nest && window.SSBD_NETWORK) return window.SSBD_NETWORK.judgeChosen(f, raw);   // letterboxes: tapped, or typed as "32 to 47"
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
    if (!ok && !hint && (f.bool || f.v4 || f.v6 || f.nest)) hint = UNJUDGED;   // the script that judges it did not come (see above): the page knows the model answer, and no other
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
      out[fk] = f.k === 'sql' ? judgeSql(f, st, fk) : judge(f, raw);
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
    if (!sim) return { ok: false, hint: UNJUDGED };
    var out = sim(row);
    var tell = f.tell.replace(/\{(\w+)\}/g, function (m, k) { return out[k]; });
    var ok = Object.keys(f.want).every(function (k) { return out[k] === f.want[k]; });
    return { ok: ok, hint: ok ? null : tell, tell: tell };
  }
  // ---------- SQL: run by SQLite in a worker (site/sql.js) and marked by what it gives (site/sql-judge.js) ----------
  // The marks of such a part share one box. It stands in the first of them, and "by" of each mark says which one that is.
  // A right query earns them all, less one for each check at which it was wrong. Where the learner asks for the answer, or the
  // database does not start, the marks are the clauses of the model, one by one, for the learner to tick
  function isSql(mk) { return !!(mk.f && mk.f[0] && mk.f[0].k === 'sql'); }
  function hasSql(item) { return item.parts.some(function (p) { return p.mk.some(isSql); }); }
  function typedIn(f, st, fk) { return st.v && st.v[fk] != null ? st.v[fk] : (f.start || []).join('\n'); }   // what stands in the box
  function judgeSql(f, st, fk) { // what the database said of this text. It is kept with the answer, for a page that is loaded again
    var text = typedIn(f, st, fk), j = st.sql && st.sql[fk];
    if (!text.trim()) return { blank: true };
    return j && j.t === text ? { ok: j.ok, hint: j.ok ? null : j.say, free: j.free || j.same, stop: j.free } : { ok: false, hint: null, free: 1 };   // stop: it did not run
  }
  function rightSql(mk, pi, st) { var s = mk.by != null && st.st && st.st[pi + '.' + mk.by]; return s === 'r' || s === 'f'; }
  function answerOf(f) { // the right answer, as the page shows it
    if (f.k === 'sql') return f.lines.join('\n');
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
    if (mk.by != null) {
      var at = key.split('.'), slips = (st.bad && st.bad[at[0] + '.' + mk.by]) || 0;
      return rightSql(mk, at[0], st) ? (at[1] - mk.by < slips ? 'f' : 'r') : ticked ? 'r' : '';
    }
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
  function autoKeys(item, st) { // the things to mark that have blanks. SQL is not among them when the database does not start
    var keys = [];
    item.parts.forEach(function (p, pi) { p.mk.forEach(function (mk, mi) { if (mk.f && mk.f.length && !(st.off && isSql(mk))) keys.push([pi + '.' + mi, mk]); }); });
    return keys;
  }
  function hasPoints(item) {
    return item.parts.some(function (p) { return p.mk.some(function (mk) { return !!mk.pt; }); });
  }
  function settled(item, st) {
    return autoKeys(item, st).every(function (k) { return st.st && st.st[k[0]]; });
  }
  function openUp(item, st) { // the answers come out. SQL that the page could not run is ticked clause by clause
    st.open = 1;
    if (st.off) item.parts.forEach(function (p, pi) { p.mk.forEach(function (mk, mi) { if (isSql(mk)) { if (!st.st) st.st = {}; if (!st.st[pi + '.' + mi]) st.st[pi + '.' + mi] = 's'; } }); });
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
      if (here.length) t.names.push(q.q + (here.length === q.parts.length ? '' : here.every(Boolean) ? '(' + here.filter(function (x, i) { return here.indexOf(x) === i; }).join(', ') + ')' : ' (in part)'));   // some questions have parts without letters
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
    if (!u.node && st.off && !st.open) { delete st.off; delete st.msg; }   // the page was loaded again: the database gets another chance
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
        var row = el('div', isSql(mk) ? 'flds sqlrow' : 'flds');
        var hints = [];
        mk.f.forEach(function (f, fi) {
          var fk = key + '.' + fi;
          var raw = st.v && st.v[fk] != null ? st.v[fk] : '';
          var last = st.last && st.last[fk];
          add(row, drawField(u, f, fk, raw, fs, last));
          if (!fs && last && last.hint && last.hint !== hints[hints.length - 1]) hints.push(last.hint);   // two boxes, one after the other, with the same hint: it is said once
        });
        add(wrap, row);
        if (hints.length) {
          var told = add(wrap, el('ul', 'hints', hints.map(function (h) { return el('li', '', rich(h)); }))).lastChild;
          if (isSql(mk)) { told.id = u.id + '-' + key + '-told'; row.querySelector('textarea').setAttribute('aria-describedby', told.id); }
        }
      }
      if (fs && mk.why) add(wrap, el('p', 'why', [el('span', 'tag', fs === 'g' ? 'the ' + guessWord([mk]) : 'working'), rich(mk.why)]));
      if (mk.pt && st.open && !rightSql(mk, pi, st)) {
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
      // a mark with words only, and no box: its note stands under the words, once the model answer is open
      if (mk.pt && mk.why && st.open && !(mk.f && mk.f.length)) add(wrap, el('p', 'why', [el('span', 'tag', 'note'), rich(mk.why)]));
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
    if (f.k === 'sql') return drawSql(u, f, fk, fs, last);
    var nest = f.nest && window.SSBD_NETWORK;   // letterboxes to choose: a picture with boxes to tap stands over the line to type in
    var lab = el(nest ? 'div' : 'label', 'fld');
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
        if (f.v4 || f.v6) input.className = f.v6 ? 'line' : 'long';   // one width for every address of a version, with room for the longest
        else if (f.w) input.className = f.bool ? f.w + ' logic' : f.w;   // the data sets the width where boxes of one question would still differ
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
    if (nest) {
      input.setAttribute('aria-label', lab.textContent + ', typed');
      add(lab, nest.boxes(f, input, watchFrame, !!fs));
      add(row, el('span', 'nbor', fs ? 'your boxes:' : 'or type them, such as ' + nest.sample(f.nest) + ':'));
    }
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

  // ---------- a box for SQL ----------
  // The box grows with its text: the same text stands behind it, unseen, in a list whose numbers are the numbers of the lines.
  // So a long line wraps on a phone, its number stays beside it, and nothing has to slide
  var sqlFirst = '';   // the first box for SQL that waits for an answer says what its two buttons do
  function drawSql(u, f, fk, fs, last) {
    var st = u.state(), id = u.id + '-' + fk, mine = (st.sql && st.sql[fk]) || {}, text = typedIn(f, st, fk);
    var box = el('div', 'fld sql'), name = el('span', '', rich(f.l)), lines = el('ol'), verdict = el('span', 'verdict');
    var input = el('textarea');
    name.id = id + '-name';
    lines.setAttribute('aria-hidden', 'true');
    input.rows = 1;
    input.autocomplete = 'off';
    input.spellcheck = false;
    input.setAttribute('autocapitalize', 'off');
    input.setAttribute('autocorrect', 'off');
    input.setAttribute('aria-labelledby', name.id);
    input.setAttribute('data-fk', fk);
    input.readOnly = !!fs;
    input.value = text;
    var number = function () { lines.textContent = ''; add(lines, input.value.split('\n').map(function (x) { return el('li', '', x || '\u200b'); })); };
    var save = function () {
      var s = u.state();
      if (!s.v) s.v = {};
      s.v[fk] = input.value;
      if (s.last) delete s.last[fk];
      box.className = 'fld sql';
      if (verdict.parentNode) verdict.parentNode.removeChild(verdict);
      number();
      saveStore();
    };
    input.oninput = input.onchange = save;
    number();
    add(box, name);
    if (!fs && (!sqlFirst || sqlFirst === id)) {
      sqlFirst = id;
      add(box, el('p', 'sqlnote', rich('**Run** shows what your SQL does with the rows in your book. It is not a try, so use it as often as you like. **Check** marks it, and tries it on other rows too. The database here is SQLite. Other databases write a few things in another way.')));
    }
    add(box, el('div', 'sqlbox', [lines, input]));
    var run = runner(f, function () { return input.value; }, 'Run', u, fk), bar = el('div', 'sqlbar', run.button);
    input.onkeydown = function (e) { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); run.button.click(); } };
    if (f.start && !fs) {
      var back = el('button', 'btn link', 'Put the first text back');
      back.type = 'button';
      back.addEventListener('click', function () { input.value = f.start.join('\n'); save(); input.focus(); });
      add(bar, back);
    }
    if (fs) {
      box.className = 'fld sql ' + (fs === 's' ? 'no' : 'ok');
      if (fs !== 's') add(bar, add(verdict, [tick(), ' right']));
    } else if (last && last.hint !== null) {
      box.className = 'fld sql ' + (last.ok ? 'ok' : 'no');
      add(bar, add(verdict, last.ok ? [tick(), ' right'] : last.stop ? 'does not run' : 'not yet'));
    }
    add(box, [bar, run.out]);
    if (fs && fs !== 's') {
      if (mine.note) add(box, el('p', 'sqlnote', rich(mine.note)));
      var bare = function (x) { return x.toLowerCase().replace(/\s+/g, ' ').replace(/ ?;? ?$/, '').trim(); };
      if (bare(text) !== bare(answerOf(f))) add(box, el('div', 'sqlours', [el('p', 'cap', 'Another way to write it'), listing(f.lines)]));
    } else if (fs) {
      var ours = runner(f, function () { return answerOf(f); }, 'Run ours', u, fk + ' ours');
      add(box, el('div', 'sqlours ans', [el('p', 'cap', 'One way to write it'), listing(f.lines), el('div', 'sqlbar', ours.button), ours.out]));
    }
    return box;
  }
  // a button that runs SQL on the rows in the book, and the place for what comes out: a sentence that a screen reader says,
  // and a table for each answer. It stays when the question is drawn again with the same text, and it is not saved
  function runner(f, text, word, u, name) {
    var b = el('button', 'btn ghost small run', word), said = el('p', 'sqlsay'), shown = el('div', 'sqlshown'), turn = 0, kept = u.ran || (u.ran = {});
    b.type = 'button';
    said.setAttribute('role', 'status');
    var clear = function () { shown.textContent = ''; said.textContent = ''; said.className = 'sqlsay'; };
    var show = function (r) {
      clear();
      if (!r.ok) { said.className = 'sqlsay no'; add(said, rich(r.say)); return; }
      add(said, rich(r.shows.map(sqlSays).join(' ')));
      add(shown, r.shows.map(sqlTable));
    };
    b.addEventListener('click', function () {
      var t = ++turn, sql = text(), slow = setTimeout(function () { if (t === turn) said.textContent = 'The database is starting or working.'; }, 250);
      clear();
      (sql.trim() ? sqlDoes('run', f, sql) : Promise.resolve({ ok: false, say: 'Type your SQL first.' })).then(function (r) {
        clearTimeout(slow);
        if (t !== turn) return;
        kept[name] = { t: sql, f: f, r: r };
        show(r);
      });
    });
    if (kept[name] && kept[name].t === text() && kept[name].f === f) show(kept[name].r);
    return { button: b, out: [said, shown] };
  }
  function sqlDoes(job, f, text) { return window.SSBD_SQL ? window.SSBD_SQL[job](f, text) : Promise.resolve({ ok: false, code: 'off', say: 'The database did not load. Check the connection.' }); }
  function some(n, word) { return (n ? num(n) : 'no') + ' ' + word + (n === 1 ? '' : 's'); }
  var SQL_ROWS = 50;   // so many rows of an answer are drawn
  function sqlSays(x) {
    if (x.t === 'say') return x.x;
    if (x.t === 'made') return 'The ' + x.what + ' `' + x.name + '` is made' + (x.what === 'table' ? ', with the columns ' + x.cols.map(function (c) { return '`' + c[0] + '`'; }).join(', ') + ' and no rows yet' : '') + '.';
    if (x.t === 'change') {
      var g = x.gone.length, c = x.came.length;
      return 'In `' + x.table + '`, ' + (g === c ? some(g, 'row') + ' changed' : [g ? some(g, 'row') + ' went' : '', c ? some(c, 'row') + ' came' : ''].filter(Boolean).join(' and ')) + '.';
    }
    var n = x.rows.length;
    return (x.of ? '`' + x.of + '` shows ' : 'It shows ') + some(n, 'row') + ' and ' + some(x.cols.length, 'column') + (n > SQL_ROWS ? ', and the first ' + SQL_ROWS + ' rows stand here' : '') + '.';
  }
  function sqlTable(x) {
    if (x.t !== 'rows' && x.t !== 'change') return null;
    var change = x.t === 'change', rows = x.rows, head = change ? [''].concat(x.cols) : x.cols;
    if (change) { // rows that came and went. Where each one has its partner with the same key, the two stand one under the other
      var g = x.gone, c = x.came, first = function (list) { return list.map(function (r) { return String(r[0]); }); }, one = function (list) { return list.every(function (k, i) { return list.indexOf(k) === i; }); };
      var pairs = g.length && one(first(g)) && one(first(c)) && first(g).slice().sort().join() === first(c).slice().sort().join();
      var both = g.length && c.length, went = function (r) { return [both ? 'before' : 'gone'].concat(r); }, came = function (r) { return [both ? 'after' : 'new'].concat(r); };
      rows = pairs ? [].concat.apply([], g.map(function (r) { return [went(r), came(c[first(c).indexOf(String(r[0]))])]; })) : g.map(went).concat(c.map(came));
    }
    var t = el('table', 't'), numbers = head.map(function (h, i) { return rows.length > 0 && rows.every(function (r) { return r[i] === null || typeof r[i] === 'number'; }); });
    add(t, el('caption', change ? '' : 'vh', change ? x.table : 'What the SQL gives'));
    add(t, el('thead', '', el('tr', '', head.map(function (h, i) { var th = el('th', numbers[i] ? 'num' : '', h || el('span', 'vh', 'when')); th.scope = 'col'; return th; }))));
    add(t, el('tbody', '', rows.slice(0, SQL_ROWS).map(function (r, n) {
      return el('tr', change ? 'is-' + r[0] : '', r.map(function (v, i) {
        var said = v === null ? el('i', '', 'NULL') : typeof v === 'number' ? String(v).replace('-', '\u2212') : String(v);
        return el('td', (numbers[i] ? 'num' : '') + (v !== null && String(v).length <= 24 ? ' nw' : ''), pairs && n % 2 && i && v !== rows[n - 1][i] ? el('b', '', said) : said);
      }));
    })));
    var frame = el('div', 'tbl', t);
    frame.setAttribute('role', 'group');
    frame.setAttribute('aria-label', change ? 'The rows of ' + x.table + ' that changed' : 'What the SQL gives');
    watchFrame(frame);
    return frame;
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
      add(box, strip(b.cells, b.what, b.top));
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
      add(box, window.SSBD_GATES ? window.SSBD_GATES.draw(b, watchFrame) : undrawn('gates'));
    } else if (b.t === 'network') {   // maps of networks, ladders of messages, labels, bits, letterboxes: site/network.js draws them
      add(box, window.SSBD_NETWORK ? window.SSBD_NETWORK.draw(b, watchFrame) : undrawn('network'));
    } else if (b.t === 'adt') {       // lists, arrays, trees, hash tables, sets as circles: site/adt.js draws them
      add(box, window.SSBD_ADT ? window.SSBD_ADT.draw(b, watchFrame) : undrawn('adt'));
    } else if (b.t === 'nn') {        // neurons and networks, sheets of numbers with a window, trays with holes: site/neurons.js draws them
      add(box, window.SSBD_NEURONS ? window.SSBD_NEURONS.draw(b, watchFrame) : undrawn('neurons'));
    } else if (b.t === 'db') {        // tables with their keys, schemas, joins, diagrams of entities: site/tables.js draws them
      add(box, window.SSBD_TABLES ? window.SSBD_TABLES.draw(b, watchFrame) : undrawn('tables'));
    } else if (b.t === 'ml') {        // dots, trees of questions, tables of hits and misses, curves, the cut through Blk 31: site/learning.js draws them
      add(box, window.SSBD_LEARNING ? window.SSBD_LEARNING.draw(b, watchFrame) : undrawn('learning'));
    }
    return box;
  }
  // the script that draws a picture did not come, or site/data/index.json does not name it for this page (tools/uses.js writes that list)
  function undrawn(name) {
    if (window.console) console.error('site/' + name + '.js is not there, and a picture on this page needs it');
    return el('p', 'hand', 'The picture did not load. Load the page again.');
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
    if (!CH) return undrawn('chart');
    b.charts.forEach(function (c) {
      var fig = el('figure', 'fc1'), frame = el('div', 'fcpic', CH.draw(c.d, { numbers: c.numbers !== false, label: c.cap }));
      if (c.cap) add(fig, el('figcaption', 'fctag', c.cap));
      frame.setAttribute('role', 'group');
      frame.setAttribute('aria-label', (c.cap || 'The flowchart') + ', as a picture');
      add(fig, frame);
      add(fig, el('p', 'fcslide', 'Slide the chart sideways to see the rest of it.'));
      watchFrame(frame);
      var words = el('details', 'fold fcwords');
      add(words, el('summary', '', c.cap && !/[.:,?]|(\S+ ){5}/.test(c.cap) ? c.cap + ' in words' : 'The chart in words'));
      add(words, el('ol', '', CH.inWords(c.d).map(function (line) { return el('li', '', line); })));
      add(fig, words);
      add(row, fig);
    });
    return row;
  }
  // Class boxes, object boxes, and names with arrows to their objects: site/uml.js draws them as text, and lets
  // a picture that is wider than its place slide sideways in its frame, as a flowchart does.
  function umls(b) {
    return window.SSBD_UML ? window.SSBD_UML.draw(b) : undrawn('uml');
  }
  // a row of doors, pairs or items, each with its index below it.
  // "chars" is a string on a ruler: one character in each box, a grey box for a space, the position below.
  // "letters" is the same with no positions, for a learner who must count them.
  // "hours" is a number for each hour of a day: a bar, the number, and the hour under it. top is the number of the highest bar, so that several rows have one scale.
  function strip(cells, what, top) {
    var text = what === 'chars' || what === 'letters', hours = what === 'hours';
    if (hours) top = top || Math.max.apply(null, cells.map(Number)) || 1;
    var ol = el('ol', 'strip ' + (what || 'doors') + (what === 'items' && cells.length > 18 ? ' many' : ''));   // a long list gets narrow boxes, so that its last indexes are in view on a computer
    cells.forEach(function (c, i) {
      var v = el('span', c === ' ' ? 'v sp' : 'v', c === ' ' ? el('span', 'vh', 'space') : String(c)), bar;
      if (hours) {
        bar = el('span', 'bar');
        bar.style.height = (3.4 * Number(c) / top).toFixed(2) + 'rem';
        add(ol, el('li', '', [v, bar, el('span', 'i', [el('span', 'vh', ', hour '), String(i)])]));
        return;
      }
      add(ol, el('li', '', what === 'letters' ? v : [v, el('span', 'i', [el('span', 'vh', text ? ', position ' : ', index '), String(i)])]));
    });
    var wrap = el('div', text || hours ? 'stripwrap ruler' : 'stripwrap', ol);
    if (!text && !hours) wrap.tabIndex = 0;   // it scrolls sideways on a narrow screen, so the keyboard must reach it. A ruler wraps
    wrap.setAttribute('role', 'group');
    wrap.setAttribute('aria-label', hours ? 'One number for each hour, from 0 to 23' : text ? 'The text, one character in each box' + (what === 'chars' ? ', with its position' : '')
      : (what === 'pairs' ? 'The row' : what === 'items' ? 'The list' : 'The corridor') + ', from left to right');
    return wrap;
  }

  function drawActions(u, st, done, score) {
    var item = u.item;
    var box = el('div', 'acts');
    var auto = autoKeys(item, st);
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
      if (answersOut(item, st)) {
        var show = el('button', 'btn ghost show', 'Show the answers');
        show.type = 'button';
        show.addEventListener('click', function () {
          var s = u.state();
          if (!s.st) s.st = {};
          auto.forEach(function (k) { if (!s.st[k[0]]) s.st[k[0]] = isGuess(k[1]) ? 'g' : 's'; });
          openUp(item, s); delete s.msg; delete s.last;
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
        openUp(item, s); delete s.msg;
        u.changed();
        drawItem(u, '.pt input, .status');
      });
      add(box, cmp);
    }
    return box;
  }

  // the answers are on offer after the first check, and where SQL is typed after the second
  function answersOut(item, st) { return (st.checks || 0) >= (hasSql(item) && !st.off ? 2 : 1); }
  // SQL is asked of the database first, one box after the other. Everything else is marked at once
  function checkItem(u) {
    var st = u.state(), jobs = [];
    if (u.busy) return;
    autoKeys(u.item, st).forEach(function (k) {
      if (!isSql(k[1]) || (st.st && st.st[k[0]])) return;
      k[1].f.forEach(function (f, fi) {
        var fk = k[0] + '.' + fi, text = typedIn(f, st, fk), old = st.sql && st.sql[fk];
        if (!text.trim()) return;
        if (old && old.t === text && !old.again) old.same = 1;   // the same text once more is no second slip
        else jobs.push([f, fk, text]);
      });
    });
    if (!jobs.length) { markItem(u); return; }
    u.busy = true;
    u.node.setAttribute('aria-busy', 'true');
    var check = u.node.querySelector('.btn.check'), boxes = [].slice.call(u.node.querySelectorAll('textarea:not([readonly])'));
    var word = check.textContent, slow = setTimeout(function () { check.textContent = 'Checking'; }, 250);
    boxes.forEach(function (x) { x.readOnly = true; });
    jobs.reduce(function (before, j) {
      return before.then(function () { return st.off ? null : sqlDoes('judge', j[0], j[2]); }).then(function (r) {
        if (!r) return;
        if (r.code === 'off') { st.off = r.say; return; }
        if (!st.sql) st.sql = {};
        st.sql[j[1]] = { t: j[2], ok: r.ok ? 1 : 0, say: r.say };
        if (r.note) st.sql[j[1]].note = r.note;
        if (/^(error|empty|slow|broken)$/.test(r.code)) st.sql[j[1]].free = 1;    // it did not run: no wrong answer
        if (/^(slow|broken)$/.test(r.code)) st.sql[j[1]].again = 1;
      });
    }, Promise.resolve()).then(function () {
      clearTimeout(slow);
      check.textContent = word;
      boxes.forEach(function (x) { x.readOnly = false; });
      u.busy = false;
      u.node.removeAttribute('aria-busy');
      if (u.state() === st) markItem(u);
    });
  }
  function markItem(u) {
    var st = u.state();
    var blank = 0, wrong = 0, right = 0, free = 0;
    if (!st.st) st.st = {};
    if (!st.bad) st.bad = {};
    st.last = {};
    st.checks = (st.checks || 0) + 1;
    var all = judgeItem(u.item, st), auto = autoKeys(u.item, st);
    auto.forEach(function (k) {
      var key = k[0], mk = k[1];
      if (st.st[key]) return;
      var res = mk.f.map(function (f, fi) { return all[key + '.' + fi]; });
      if (res.some(function (r) { return r.blank; })) { blank++; res.forEach(function (r, fi) { if (!r.blank && !isGuess(mk)) st.last[key + '.' + fi] = r; }); return; }
      if (isGuess(mk)) { st.st[key] = 'g'; return; }
      res.forEach(function (r, fi) { st.last[key + '.' + fi] = r; });
      if (res.every(function (r) { return r.ok; })) { st.st[key] = st.bad[key] ? 'f' : 'r'; right++; }
      else if (res.some(function (r) { return r.free; })) free++;
      else { st.bad[key] = (st.bad[key] || 0) + 1; wrong++; }
    });
    var off = st.off && hasSql(u.item) ? st.off + ' Compare your SQL with ours, clause by clause.' : '';
    if (off && !auto.length) { st.msg = ['notyet', off]; u.changed(); drawItem(u, '.btn.compare'); return; }   // as with an answer in words: the model comes when the learner asks for it
    if (settled(u.item, st)) {
      openUp(u.item, st); delete st.msg; delete st.last;
      u.changed();
      drawItem(u, hasPoints(u.item) ? '.pt input, .status' : '.status');
      return;
    }
    var see = answersOut(u.item, st) ? ', or see the answers.' : '.', sqlOnly = auto.every(function (k) { return isSql(k[1]); });
    st.msg = ['notyet', (off ? off + ' ' : '') + (wrong ? (sqlOnly ? 'Not yet. Change your SQL and check it again' : 'Not yet. Look again at the boxes marked "not yet"') : free ? 'This check does not count. Change your SQL and check it again' : 'Fill in the empty boxes') + see];
    u.changed();
    var finger = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;   // on a phone a box for SQL with the focus brings up the keyboard, which would cover what the page says
    drawItem(u, !wrong && !free || finger && sqlOnly ? '.status' : '.fld.no [data-box][tabindex="0"], .fld.no input, .fld.no select, .fld.no textarea');
  }

  // the way from the landing page to this page, with a link to the block in the picture of the estate
  function crumbs(code) {
    var b = P.building(code), at = P.spot(code);
    return el('p', 'crumbs', [link('./', 'Workbook'), ' › ', link('./#' + P.id(b), P.title(b) + (b.no ? ': ' + b.title : '')), b.no ? ' › Level ' + at.level : null]);
  }

  // ---------- the page of a unit ----------
  // view: '' for the book, 'fresh' or 'lab'. lost: the fresh questions were asked for, and did not come
  function flatPage(root, d, view, lost) {
    var fs = flatState(d.door);
    var here = P.building(d.code), w = P.word(d.code);   // the block or the playground, and what a unit is called there
    var units = [];      // every item on the page
    var tallies = [];    // functions that redraw a number when marks change
    var kinds = view === 'fresh' ? window.SSBD_FRESH.kinds(d.code) : (d.kinds || []).map(function (k) { return { id: k[0], q: k[1], p: k[2] || '' }; });   // the kinds of fresh question for this unit. To link to them, the page needs no more than their names
    var lab = P.isOpen(d.code).lab || '';   // the name of the unit's lab
    root.className = 'wrap ' + P.id(here);
    document.title = P.plate(d.code) + (here.no ? ' ' : ': ') + d.title + (view === 'fresh' ? ' · Fresh questions' : view === 'lab' ? ' · ' + lab : '') + ' · Workbook';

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
    add(root, crumbs(d.code));
    add(root, el('div', 'fhead', [plate(P.plate(d.code)), el('div', '', [
      el('p', 'over', here.no ? 'Blk ' + here.no + ' · Level ' + P.spot(d.code).level + ' · ' + INDEX.floors[P.section(d.code)] : here.title),
      el('h1', '', [title[0], title[1] ? [el('i', 'vh', ': '), el('span', '', title.slice(1).join(': '))] : null]),
      el('p', 'meta', [el('span', 'mini', d.code), d.level + ' · ' + d.pages + ' pages'])
    ])]));
    add(root, inBooklet(d));
    if (kinds.length || lab) {
      var views = el('nav', 'views');
      views.setAttribute('aria-label', 'What to do in this ' + w);
      [['', 'Mark my book'], kinds.length ? ['fresh', 'Fresh questions'] : null, lab ? ['lab', lab] : null].forEach(function (v) {
        if (!v) return;
        var a = link(unitHref(d.code) + (v[0] ? '&do=' + v[0] : ''), v[1]);
        if (v[0] === (view || '')) a.setAttribute('aria-current', 'page');
        add(views, a);
      });
      add(root, views);
    }
    if (view === 'fresh') { freshView(root, d, fs, kinds); return; }
    if (lost) { var gone = el('p', 'oops', 'The fresh questions did not load. Check the connection and load the page again.'); gone.setAttribute('role', 'alert'); add(root, gone); }
    if (view === 'lab') { labView(root, d, kinds.length > 0); return; }
    add(root, el('div', 'how', [el('h2', '', 'Mark your work'), el('ol', '', [
      el('li', '', 'Do the question in your book first.'),
      el('li', '', ['Type what you wrote and press ', el('strong', '', 'Check'), '. After a check you may see the answers.']),
      el('li', '', 'For an answer in words, compare yours with the model answer and tick each point that yours has.')
    ]), el('p', 'soft', 'Your answers and marks stay in this browser. They are not sent anywhere.')]));

    // the row of rooms
    var nav = el('nav', 'rooms');
    nav.setAttribute('aria-label', 'The rooms of this ' + w);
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
      var lb = room('letters', 'Letterbox', 'mail from other ' + w + 's', null, function () { var t = total(d.letters, 'l', lId); return t.max ? t.got + '/' + t.max : ''; });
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
      var lit = !!fs.done, light = here.no ? 'window' : 'lamp';
      add(board, el('div', 'chopbox', [lightOf(d.code, lit), chopSvg(d.code, lit),
        el('p', '', lit ? 'All the stairs are marked: ' + today(fs.done) + '. Colour the ' + light + ' in your book when every tick there is in the last column.' : 'Mark every question of the stairs to light the ' + light + '. ' + (s.of - s.n) + ' to go.')]));
    });

    // the way on: the next flat of the level, and after the last one the lift, up to the problem set of the level
    var nx = d.next, along = here.no ? 'Next door along' : 'Next in the playground', up = here.no ? 'Up the lift' : 'After the last unit';
    var nextBox = el('div', 'next');
    var flatWay = function (code) { return [plate(P.plate(code), true), P.openUnit(code) ? link(unitHref(code), P.name(code)) : el('strong', '', P.name(code))]; };
    var setWay = function (code, more) { return [here.no ? plate(P.plate(code), true) : null, P.openSet(code) ? link(unitHref(code), P.setName(code) + more) : el('strong', '', P.setName(code) + more)]; };
    if (d.sl) {   // the next flat is for HL only. SL goes on to the next flat of the level that is for both, or takes the lift now
      nextBox.className = 'next ways';
      var lift = P.isSet(d.sl.code);
      add(nextBox, [el('span', 'n', along + (lift ? ', or ' + up.toLowerCase() : '')),
        el('p', 'way', [el('span', 'hl', 'SL'), lift ? setWay(d.sl.code, ', questions ' + d.sl.from + ' to ' + d.sl.to) : flatWay(d.sl.code)]), el('p', 'way', [el('span', 'hl', 'HL'), flatWay(nx)])]);
    } else if (P.isSet(nx)) add(nextBox, [el('span', 'n', up), setWay(nx, '')]);
    else add(nextBox, [el('span', 'n', here.no && P.level(nx) !== P.level(d.code) ? 'Up to Level ' + P.level(nx) : along), flatWay(nx),   // a level with one unit leads up to the next level
       P.unit(nx)[3] ? [' ', el('span', 'hl', 'HL')] : null]);
    if (!(P.isSet(nx) ? P.openSet(nx) : P.openUnit(nx)) && !(d.sl && (P.isSet(d.sl.code) ? P.openSet(d.sl.code) : P.openUnit(d.sl.code)))) add(nextBox, el('p', 'way', link('./', 'All the units that are here')));   // the next one is not on the site yet
    add(dc, nextBox);
    if (d.bye && d.bye.length) add(dc, drawItem(unit('bye', { parts: d.bye }, simpleHead('The question at the foot of the last page. No marks.'))));
    var wipe = el('button', 'btn link', 'Clear my marks for this ' + w);
    wipe.type = 'button';
    wipe.addEventListener('click', function () {
      if (wipe.getAttribute('data-sure')) { delete mem.flats[d.door]; saveStore(); location.reload(); return; }
      wipe.setAttribute('data-sure', '1');
      wipe.textContent = 'Press again to clear every mark of this ' + w;
    });
    add(dc, el('div', 'sidebyside', [
      el('span', '', ['The lesson for this ' + w + ': ', link('../lesson.html?q=' + P.section(d.code) + '#' + d.code, d.code + ' on Mira\'s Code Quest')]),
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
  function flatLink(code) { // a small door plate that opens the unit's page
    var a = link(unitHref(code), plate(P.plate(code), true));
    a.className = 'doorlink';
    a.title = P.unit(code)[2];
    a.setAttribute('aria-label', (P.building(code).no ? 'Flat ' : '') + P.plate(code) + ', ' + P.unit(code)[2]);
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
          var first = sec.querySelector('input, select, textarea');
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

  // ---------- the lab of a unit: site/labs/<door>.js, drawn by site/labkit.js with these helpers ----------
  function labView(root, d, fresh) {
    var box = el('div', 'labbox'), waits = el('p', 'soft', 'The lab is loading.');
    add(box, waits);
    add(root, box);
    scriptsFor(d, 'lab').then(function (came) {
      var LK = window.SSBD_LABKIT, lab = window.SSBD_LAB;
      if (came.indexOf(false) >= 0 || !LK || !lab || lab.code !== d.code) { waits.textContent = 'The lab did not load. Check the connection and load the page again.'; waits.className = 'oops'; return; }
      box.textContent = '';
      var ui = { el: el, add: add, rich: rich, link: link, num: num, table: function (head, rows) { return drawShow({ t: 'table', head: head, rows: rows }); },
        typed: function (raw) { return norm({ k: 'num' }, raw); }, watch: watchFrame,
        strip: strip, tick: tick, block: function (b) { return drawShow(b, true); }, back: unitHref(d.code), fresh: fresh ? unitHref(d.code) + '&do=fresh' : '' };
      if (lab.mount) lab.mount(box, ui, LK.helpers(box, ui)); else LK.mount(lab, box, ui);
    });
  }

  // ---------- the page of a problem set ----------
  function partyPage(root, d) {
    var fs = flatState(d.door);
    var tallies = [];
    var here = P.building(d.code), light = here.no ? 'window' : 'lamp';
    root.className = 'wrap ' + P.id(here);
    document.title = (here.no ? P.address(d.code) + ' ' : '') + P.setName(d.code) + ' · Workbook';
    // A level whose units are all HL has one paper, for HL: no question on it is an extra one, and it has none for SL
    var hlPaper = d.questions.every(function (q) { return q.hl; });
    function extra(q) { return !!q.hl && !hlPaper; }
    var sl = d.questions.filter(function (q) { return !extra(q); }), hl = d.questions.filter(extra);   // the paper, and the questions that HL learners add to it
    // The windows: one for each unit of the level. A set that mixes the whole block has one for each level.
    var units = [];
    d.flats.forEach(function (code) {
      var sec = P.section(code);
      if (!d.whole) units.push({ code: code, has: function (c) { return c === code; } });
      else if (!units.some(function (u) { return u.sec === sec; })) units.push({ sec: sec, has: function (c) { return P.section(c) === sec; } });
    });
    var place = d.whole ? 'level' : P.word(d.code);
    function questionNos(nos) { return 'question' + (nos.length > 1 ? 's ' + nos.slice(0, -1).join(', ') + ' and ' : ' ') + nos[nos.length - 1]; }   // question 6, or questions 6 and 7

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
          return [h, el('p', 'camefrom', ['This question came from ', q.from.map(function (c, i) { return [i ? ' ' : '', flatLink(c), ' ', P.unit(c)[2].split(':')[0]]; })])];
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
    // what the marks say about one window: the marks that came from its unit or its level, and how many of them are won.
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
    add(root, crumbs(d.code));
    add(root, el('div', 'fhead', [plate(P.plate(d.code)), el('div', '', [
      el('p', 'over', here.no ? 'Blk ' + here.no + ' · Level ' + P.spot(d.code).level + ': Problems' : here.title),
      el('h1', '', [P.setName(d.code), el('i', 'vh', ': '), el('span', '', d.title)]),
      el('p', 'meta', [el('span', 'mini', d.code), (hlPaper ? 'HL only · ' + d.time.hl : d.time.sl === d.time.hl ? d.time.sl : 'SL ' + d.time.sl + ', HL ' + d.time.hl) + ' · ' + d.pages + ' pages'])
    ])]));
    add(root, inBooklet(d));
    add(root, el('div', 'how', [el('h2', '', 'Mark your problem set'), el('ol', '', [
      el('li', '', 'First add up your boxes with a thick edge. The page in your book says what they should make.'),
      el('li', '', ['Then type what you wrote and press ', el('strong', '', 'Check'), '. After a check you may see the answers.']),
      el('li', '', 'A marked question says which ' + P.word(d.code) + ' each mark came from. A ' + light + ' lights when every mark from ' + (d.whole ? 'its' : 'that') + ' ' + place + ' is yours.' + (hl.length > 1 ? ' The HL questions count once you have marked them.' : hl.length ? ' The HL question counts once you have marked it.' : ''))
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
    var qs = room('questions', 'Problems', 'mixed questions from ' + (d.whole ? 'the whole block' : here.no ? 'the whole of Level ' + P.level(d.code) : 'the whole playground'), 'No question says which ' + P.word(d.code) + ' it is from. Working that out is part of the question.',
      function () { var t = total(sl); return t.got + '/' + t.max; }, 'Questions');
    sl.forEach(function (q) { add(qs, drawItem(unit(q))); });
    if (hl.length) {
      var hs = room('hl', 'HL', hl.length === 1 ? 'one more question' : hl.length === 2 ? 'two more questions' : hl.length + ' more questions', null, function () { var t = total(hl); return t.n ? t.got + '/' + t.max : ''; }, 'HL');
      hl.forEach(function (q) { add(hs, drawItem(unit(q))); });
    }

    // Double confirm: the marks, and a window for each unit (for each level, when the set mixes the whole block)
    var dc = room('confirm', 'Double confirm', 'which ' + place + ' to visit again');
    var board = el('div', 'confirm party');
    add(dc, board);
    tallies.push(function () {
      board.textContent = '';
      var a = total(sl), b = total(hl);
      var rows = [['Questions ' + sl[0].q + ' to ' + sl[sl.length - 1].q, a.n + ' of ' + a.of, '**' + a.got + ' of ' + a.max + '**']];
      if (hl.length) rows.push([questionNos(hl.map(function (q) { return q.q; })).replace('q', 'Q') + ', for HL', b.n + ' of ' + b.of, b.n ? b.got + ' of ' + b.max : '']);
      var col = el('div', 'col');
      add(col, drawShow({ t: 'table', head: ['', 'marked', 'marks'], rows: rows }));
      var second = a.second + b.second;
      if (second) add(col, el('p', 'soft', second === 1 ? '1 more mark came on a second look. It is not counted above, but it counts for the windows.' : second + ' more marks came on a second look. They are not counted above, but they count for the windows.'));
      add(board, col);
      var wins = el('div', 'wins');
      units.forEach(function (u) {
        var r = ofUnit(u);
        var lit = r.max > 0 && r.got === r.max;
        var hlq = questionNos(r.later);
        var say = lit ? (r.later.length ? 'Every mark so far is yours. Colour its ' + light + '. For HL, ' + hlq + (r.later.length > 1 ? ' have more.' : ' has more.') : 'Every mark from this ' + place + ' is yours. Colour its ' + light + '.')
          : r.lost.length ? 'Visit again: ' + questionNos(r.lost) + ' lost a mark that came from here.'
            : !r.max ? 'For HL: its marks are in ' + hlq + '.'
              : r.open === r.max ? 'Nothing marked yet.' : r.got + ' of ' + r.max + ' marks so far.';
        var card = el('a', 'win' + (lit ? ' lit' : r.lost.length ? ' again' : ''));
        if (u.code) {
          var f = P.unit(u.code);
          card.href = unitHref(u.code);
          add(card, [lightOf(u.code, lit), plate(P.plate(u.code), true), el('span', 't', [f[2], f[3] ? [' ', el('span', 'hl', 'HL')] : null]), el('span', 's', say)]);
        } else {   // a level: its window opens the level's own problem set, or the one unit of this level
          card.href = u.sec === d.code ? unitHref(d.flats.filter(u.has)[0]) : P.openSet(u.sec) ? unitHref(u.sec) : './';
          add(card, [lightOf(u.sec, lit), plate('Level ' + P.level(u.sec), true), el('span', 't', INDEX.floors[u.sec]), el('span', 's', say)]);
        }
        add(wins, card);
      });
      add(board, wins);
    });
    // the way on: the next section of the syllabus is the next level of this block, or the first one of the next block or of the playground
    var all = Object.keys(INDEX.floors), then = all[all.indexOf(d.code) + 1], there = then && P.building(then);
    if (then) {
      var near = there === here, first = INDEX.open.filter(function (o) { return near ? P.section(o.code) === then : P.building(o.code) === there; })[0];   // the first unit there, once it is open
      var name = near ? P.levelName(then) : (there.no ? P.title(there) + ': ' : '') + there.title;
      add(dc, el('div', 'next', [el('span', 'n', near ? 'Down the lift' : there.no ? 'Next block along' : 'On to the playground'),
        first ? [plate(P.plate(first.code), true), link(unitHref(first.code), name)] : [el('strong', '', name), el('p', 'way', link('./', 'All the units that are here'))]]));
    } else add(dc, el('div', 'next', [el('span', 'n', 'The last stop'), el('strong', '', 'Above this level there is only the roof.'), el('p', 'way', link('./', 'All the units that are here'))]));
    var wipe = el('button', 'btn link', 'Clear my marks for this problem set');
    wipe.type = 'button';
    wipe.addEventListener('click', function () {
      if (wipe.getAttribute('data-sure')) { delete mem.flats[d.door]; saveStore(); location.reload(); return; }
      wipe.setAttribute('data-sure', '1');
      wipe.textContent = 'Press again to clear every mark of this problem set';
    });
    add(dc, el('div', 'sidebyside', [el('span', '', ['The lessons for ' + (here.no ? 'Level ' + P.level(d.code) : 'the playground') + ': ', link('../lesson.html?q=' + d.code, d.code + ' on Mira\'s Code Quest')]), wipe]));
    tallies.forEach(function (t) { t(); });
    if (location.hash) { var at = document.getElementById(location.hash.slice(1)); if (at) at.scrollIntoView(); }
  }

  // ---------- the landing page: the box for a code or an address ----------
  // what the box says: a sentence, and the pages to choose from
  function answerTo(r) {
    var open = (r.from || []).filter(P.isOpen), rest = (r.from || []).length - open.length;
    return [el('p', '', r.say), open.length ? el('ul', 'choices', open.map(function (c) { return el('li', '', link(unitHref(c), [el('span', 'nb', P.address(c)), P.isSet(c) && !P.building(c).no ? ': its problems' : ': ' + P.name(c)])); })) : null,
      rest ? el('p', 'soft', open.length ? (rest === 1 ? 'The other one has' : 'The others have') + ' no answers on the site yet.' : 'None of them has answers on the site yet.') : null];
  }

  // ---------- the landing page: the picture of the estate ----------
  function doneOn(code) { var o = P.isOpen(code); return (o && (mem.flats[o.door] || {}).done) || 0; }   // when the learner finished it, or 0
  // One bay of the picture: a link when the unit or the set is open, and lit once it is marked. It shows the number of the flat, and
  // the rest of its name is there for a screen reader: "#03-04 Polling or interrupts?, not marked yet"
  function bay(code, cls) {
    var at = P.spot(code), full = P.plate(code) + ' ' + P.name(code), short = at.playground ? String(at.playground) : two(at.flat), hl = !P.isSet(code) && P.unit(code)[3];
    if (at.playground && P.isSet(code)) { full = P.name(code); short = 'Problems'; }   // the board of the playground has no number
    var state = doneOn(code) ? 'marked' : P.isOpen(code) ? 'not marked yet' : 'not on the site yet', from = full.indexOf(short);
    var e = el(P.isOpen(code) ? 'a' : 'span', 'bay' + (cls ? ' ' + cls : '') + (hl ? ' hlx' : '') + (doneOn(code) ? ' lit' : P.isOpen(code) ? '' : ' later'),
      [from ? el('span', 'vh', full.slice(0, from)) : null, short, el('span', 'vh', full.slice(from + short.length) + (hl ? ', HL only' : '') + ', ' + state)]);
    if (P.isOpen(code)) e.href = unitHref(code);
    e.title = P.name(code);
    return e;
  }
  function storey(no, level, name, bays, cls) { // one level of a block: its units, then the neighbours or the void deck
    var codes = Object.keys(INDEX.places.units).concat(Object.keys(INDEX.places.problems)).filter(function (c) { var at = P.spot(c); return at.block === no && at.level === level; });
    codes.sort(function (x, y) { return P.spot(x).flat - P.spot(y).flat; });
    var row = el('ul', 'bays', codes.map(function (c) { return el('li', '', bay(c)); })), left = bays - codes.length;
    var rest = function (cls2, text) { var li = el('li', cls2, text); li.setAttribute('aria-hidden', 'true'); add(row, li); return li; };
    if (level === 1 && left > 0) rest('deck', left > 3 ? el('span', '', 'void deck') : null).style.gridColumn = 'span ' + left;
    else for (; left > 0; left--) rest('next-door');
    return el('div', 'storey' + cls, [el('p', 'lv', [el('b', '', 'Level ' + level), ' ', name]), row]);
  }
  // the four pieces of the playground, and the board with its problem set
  var PIECES = {
    'the swings': [['wood', 'M14 66 L24 14 L34 66 M66 66 L76 14 L86 66 M24 14 H76'], ['rope', 'M42 14 L38 50 M60 14 L64 46'], ['red', 'M31 50 H45'], ['blue', 'M57 46 H71']],
    'the slide': [['wood', 'M20 66 V12 M36 66 V12 M20 22 H36 M20 33 H36 M20 44 H36 M20 55 H36'], ['teal', 'M36 14 C58 18 54 60 86 65']],
    'the see-saw': [['wood', 'M50 42 L41 66 H59 Z'], ['pink', 'M14 54 L86 30'], ['rope', 'M22 51 V43 M78 32 V24']],
    'the climbing frame': [['violet', 'M20 66 V14 H80 V66 M40 14 V66 M60 14 V66 M20 31 H80 M20 48 H80']],
    'board': [['wood', 'M28 66 V24 M72 66 V24'], ['sheet', 'M18 12 H82 V46 H18 Z'], ['rope', 'M28 22 H72 M28 30 H72 M28 38 H56']]
  };
  function pieceSvg(name) {
    return svg('svg', { viewBox: '0 0 100 70', 'class': 'piece', 'aria-hidden': 'true' }, (PIECES[name] || []).map(function (x) { return svg('path', { 'class': 'pc-' + x[0], d: x[1] }); }));
  }
  function estate(slot) {
    var bays = INDEX.places.bays, hood = el('div', 'hood');
    P.buildings().forEach(function (b) {
      var box = el('section', 'eblk ' + P.id(b), el('h3', '', [plate(b.no ? 'Blk ' + b.no : 'Playground', true), ' ', el('span', 'et', b.title)]));
      box.id = P.id(b);
      if (b.no) {
        var rows = [storey(b.no, b.problems, 'Problems', bays, ' top')];
        for (var n = b.levels.length; n > 0; n--) rows.push(storey(b.no, n, INDEX.floors[b.levels[n - 1]], bays, ''));
        add(box, el('div', 'tower', rows));
      } else {
        var here = Object.keys(INDEX.places.units).filter(function (c) { return P.building(c) === b; }).concat(b.levels);
        add(box, el('ul', 'lawn', here.map(function (c) {
          var name = P.isSet(c) ? 'board' : b.pieces[c];
          return el('li', '', [bay(c, P.isSet(c) ? 'board' : 'lamp'), pieceSvg(name), el('span', 'pn', P.isSet(c) ? 'the notice board' : name)]);
        })));
      }
      add(hood, box);
    });
    var sets = INDEX.parties || [], done = function (list) { return list.filter(function (o) { return doneOn(o.code); }).length; };
    var skip = link('#floors', 'Skip the picture. The same units are in the list below it, with their titles.');
    skip.className = 'skip';
    var all = INDEX.open.length === INDEX.flats.length;   // is every unit of the course open?
    var key = el('ul', 'key', [['lit', 'marked'], ['', all ? 'not marked yet' : 'open, and not marked yet'], all ? null : ['later', 'its pages are not here yet'], ['hlx', 'for HL only'], ['next-door', 'a neighbour who is not in the syllabus']].filter(Boolean).map(function (k) {
      var i = el('i', k[0] === 'next-door' ? k[0] : 'bay ' + k[0]);
      i.setAttribute('aria-hidden', 'true');
      return el('li', '', [i, k[1]]);
    }));
    add(slot, [skip, hood, key, el('p', 'tally', 'Marked so far: ' + done(INDEX.open) + ' of the ' + INDEX.open.length + (all ? ' units, and ' : ' units that are open, and ') + done(sets) + ' of the ' + sets.length + ' problem sets.')]);
    slot.hidden = false;
  }

  // ---------- the landing page: the lists of units, level by level ----------
  function card(code) {
    var o = P.isOpen(code), f = P.unit(code), on = doneOn(code), m = o.marks;
    var a = el('a', 'ucard' + (P.isSet(code) ? ' party' : ''));
    var more = P.isSet(code) ? (m.sl ? marksWord(m.sl) + (m.hl ? ', and ' + m.hl + ' more for HL' : '') : marksWord(m.hl) + ', for HL only')
      : f[4] + ' pages · ' + marksWord(m.flat) + (o.fresh ? ' · fresh questions' : '') + (o.lab ? ' · a lab' : '');
    a.href = unitHref(code);
    add(a, [lightOf(code, !!on, on ? ': marked' : ': not marked yet'), plate(P.isSet(code) && !P.building(code).no ? 'Problems' : P.plate(code), true),
      el('span', 't', [P.name(code), f && f[3] ? [' ', el('span', 'hl', 'HL')] : null]), el('span', 's', code + ' · ' + (on ? 'marked on ' + today(on) : more))]);
    return a;
  }
  function lists(floors) {
    var panel = function (b, lab, title, bk, codes) { // one booklet: its link, and a card for each unit or problem set in it
      var box = el('div', 'panel ' + P.id(b), el('h2', '', [el('span', 'lab', lab), ' ', title]));
      if (bk) add(box, el('p', 'inbook', [bookletLink(bk, 'Booklet to print'), el('span', '', bk.pages + ' pages · PDF, in a new tab · edition of ' + editionDate(bk.date))]));
      add(floors, add(box, el('div', 'floor', codes.map(card))));
    };
    P.buildings().forEach(function (b) {
      var sets = b.levels.filter(P.openSet);
      b.levels.forEach(function (sec) {
        var units = INDEX.open.map(function (o) { return o.code; }).filter(function (c) { return P.section(c) === sec; });
        if (!units.length) return;
        if (b.no) panel(b, 'Blk ' + b.no + ' · Level ' + P.level(sec), INDEX.floors[sec], P.booklet(sec, false), units);
        else panel(b, 'Playground', b.title, P.booklet(sec, false), units.concat(sets));
      });
      if (b.no && sets.length) panel(b, 'Blk ' + b.no + ' · Level ' + b.problems, 'Problems', P.booklet(sets[0], true), sets);
    });
  }

  // every lab, block by block: its name, and the unit that it belongs to
  function labList(box) {
    P.buildings().forEach(function (b) {
      var here = INDEX.open.filter(function (o) { return o.lab && P.building(o.code) === b; });
      if (!here.length) return;
      add(box, [el('h3', '', (b.no ? 'Blk ' + b.no : 'The playground') + ': ' + b.title), el('ul', 'lablist', here.map(function (o) {
        var name = o.lab.replace(/^Lab: /, '');
        return el('li', '', [link(unitHref(o.code) + '&do=lab', name.charAt(0).toUpperCase() + name.slice(1)), ' ', el('span', 's', [(b.no ? P.plate(o.code) + ' ' : '') + P.name(o.code), P.unit(o.code)[3] ? [' ', el('span', 'hl', 'HL')] : null])]);
      }))]);
      box.hidden = false;
    });
  }

  function home() {
    var slot = document.getElementById('doorcode');
    if (slot) {
      var form = el('form', 'codeform');
      var input = el('input');
      input.type = 'text'; input.id = 'code'; input.autocomplete = 'off'; input.spellcheck = false; input.maxLength = 40;
      input.setAttribute('autocapitalize', 'characters');
      var msg = el('div', 'codemsg');
      msg.setAttribute('role', 'status');
      var lab = el('label', '', ['Code or address', input]);
      lab.htmlFor = 'code';
      var go = el('button', 'btn', 'Open the door');
      go.type = 'submit';
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var open = /^#blk-(\d+)$/.exec(location.hash), r = P.find(input.value, open ? Number(open[1]) : 0);   // #03-04 alone is in the block that is open
        if (r.go) { location.href = unitHref(r.go); return; }
        msg.textContent = '';
        add(msg, answerTo(r));
      });
      add(form, [lab, go]);
      add(slot, [form, msg]);
      slot.hidden = false;
    }
    var picture = document.getElementById('estate'), floors = document.getElementById('floors');
    if (picture) estate(picture);
    if (floors) lists(floors);
    var labs = document.getElementById('labs');
    if (labs) labList(labs);
    var keep = document.getElementById('keep');
    if (keep) keepPanel(keep);
    if (location.hash) { var to = document.getElementById(location.hash.slice(1)); if (to) to.scrollIntoView(); }   // ./#blk-5 comes from the pages of Blk 5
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
  // ---------- the scripts that a page needs beyond this one ----------
  // Each is asked for once. Those that are asked for together run in the order of asking, because some stand on others: a unit's
  // fresh questions on their kit. Each says whether it came, and when one did not, the page goes on without it
  var asked = {};
  function ownScript(path) {
    return asked[path] || (asked[path] = new Promise(function (done) {
      var s = document.createElement('script');
      s.async = false;
      s.src = path + (V ? '?v=' + V : '');
      s.onload = function () { done(true); };
      s.onerror = function () { done(false); };
      document.head.appendChild(s);
    }));
  }
  // A view of a unit is its book, its fresh questions or its lab. site/data/index.json names for each of them the scripts that
  // draw its pictures, judge its typed answers or follow its programs ("uses"). A lab that works with the printed listings also
  // names "fresh": the script of the unit's fresh questions, which holds them
  function scriptsFor(d, view) {
    var door = d.door.toLowerCase(), list = ((P.isOpen(d.code).uses || {})[view] || []).slice(), paths = [];
    if (view === 'fresh') list.push('fresh');
    list.forEach(function (n) { if (n === 'fresh') paths.push('site/fresh.js', 'site/fresh/' + door + '.js'); else paths.push('site/' + n + '.js'); });
    if (view === 'lab') paths.push('site/labkit.js', 'site/labs/' + door + '.js');
    return Promise.all(paths.map(ownScript));
  }
  function start() {
    loadStore();
    countVisit();
    var query = new URLSearchParams(location.search), u = query.get('u'), view = query.get('do') || '';
    var homeEl = document.getElementById('home'), unitEl = document.getElementById('unit');
    getJSON('site/data/index.json').then(function (ix) {
      INDEX = ix;
      P = window.SSBD_PLACES(ix);
      var code = u ? String(u).toUpperCase() : '';
      var f = code && P.isOpen(code);
      if (!u) { home(); return null; }
      if (!f) {
        var r = P.find(u);
        if (r.go) { location.replace(unitHref(r.go) + (view === 'fresh' || view === 'lab' ? '&do=' + view : '')); return null; }   // an old door code, or an address
        document.documentElement.classList.remove('on-flat');
        home();
        var note = el('div', 'oops', [answerTo(r), el('p', '', 'The units below are open.')]);
        note.setAttribute('role', 'status');
        homeEl.insertBefore(note, homeEl.children[2] || null);
        return null;
      }
      var see = view === 'fresh' && f.fresh ? 'fresh' : view === 'lab' && f.lab ? 'lab' : 'book';
      return Promise.all([getJSON('site/data/' + f.door.toLowerCase() + '.json'), scriptsFor(f, see)]).then(function (got) {
        // a fresh question is drawn and judged by all of its scripts. Without one of them the page still marks the book
        var lost = see === 'fresh' && (got[1].indexOf(false) >= 0 || !(window.SSBD_FRESH && window.SSBD_FRESH.kinds(f.code).length));
        return lost ? scriptsFor(f, 'book').then(function () { return [got[0], '', true]; }) : [got[0], see === 'book' ? '' : see, false];
      }).then(function (got) {
        homeEl.hidden = true;
        unitEl.hidden = false;
        if (got[0].kind === 'party') partyPage(unitEl, got[0]); else flatPage(unitEl, got[0], got[1], got[2]);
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
