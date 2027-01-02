/* The kit for the fresh questions. The questions themselves stand in site/fresh/<door>.js, one script for each unit, such as
   site/fresh/b3-0101.js, and a page loads the kit and the script of its own unit. Nothing else loads them.
   Each kind follows one question of a unit's stairs: the same form and the same dial, with new values.
   A question is made from its number alone, so "No. 7" of a kind is the same question for everyone, and
   tools/check-site.js can check every one of them before the page is published. Each script says where its answers come from:
   from site/sims.js, from a model, or from the few lines of JavaScript beside each kind. tools/fresh_answers.py works every
   answer out again: by running the printed Python, or, where a unit prints no code, with the model that its pages were made
   from (books/code). The second answers of B1 and B2 stand in that file, and those of the other units in tools/fresh/.
   A question is { n, of, spec, stem: [BLOCK], parts: [PART] }: the same parts and blanks as in site/data, so
   the page marks it the same way. "spec" is what fresh_answers.py needs to answer it without this file. */
(function (root) {
  'use strict';
  var node = typeof module !== 'undefined' && module.exports;
  var MINUS = '\u2212';

  // ---------- chance from a number, so that a question can be made again ----------
  function hash(s) {
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function chance(seed) {
    var a = seed >>> 0;
    function next() {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }
    var r = {
      next: next,
      int: function (lo, hi) { return lo + Math.floor(next() * (hi - lo + 1)); },
      pick: function (list) { return list[Math.floor(next() * list.length)]; },
      bool: function (p) { return next() < (p == null ? 0.5 : p); },
      shuffle: function (list) {
        var b = list.slice();
        for (var i = b.length - 1; i > 0; i--) { var j = Math.floor(next() * (i + 1)), t = b[i]; b[i] = b[j]; b[j] = t; }
        return b;
      },
      sample: function (list, k) { return r.shuffle(list).slice(0, k); }
    };
    return r;
  }

  // ---------- words and numbers ----------
  function nf(n) { // 1,000,000 and −1
    var s = String(Math.abs(n)).split('.');
    s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return (n < 0 ? MINUS : '') + s.join('.');
  }
  function many(n, one, more) { return nf(n) + ' ' + (n === 1 ? one : more); }
  function list(a) { return a.map(function (x) { return typeof x === 'number' ? nf(x) : x; }).join(', '); }
  function sum(a) { return a.reduce(function (x, y) { return x + y; }, 0); }
  function range(a, b) { var out = []; for (var i = a; i < b; i++) out.push(i); return out; }
  function sorted(a) { return a.slice().sort(function (x, y) { return x - y; }); }
  function sameList(a, b) { return a.length === b.length && a.every(function (x, i) { return x === b[i]; }); }

  // ---------- blanks, parts and blocks, in the shapes of site/data ----------
  function traps(right, wrong, keep) { // [[value, hint], ...]: without the right answer and without repeats
    var out = [], seen = [JSON.stringify(right)];
    (wrong || []).forEach(function (t) {
      if (!t) return;
      var key = JSON.stringify(t[0]);
      if (seen.indexOf(key) >= 0 || (keep && !keep(t[0]))) return;
      seen.push(key);
      out.push({ v: t[0], say: t[1] });
    });
    return out;
  }
  function num(l, a, wrong, more) {
    var f = { k: 'num', l: l, a: a }, key;
    if (more) for (key in more) f[key] = more[key];
    var t = traps(a, wrong, function (v) {
      return typeof v === 'number' && isFinite(v) && !(f.lo != null && v >= f.lo && v <= f.hi) && !(f.also || []).some(function (run) { return v >= run[0] && v <= run[1]; });
    });
    if (t.length) f.t = t;
    return f;
  }
  function pick(l, o, right, wrong) { // the right option and the traps are named by their words
    var f = { k: 'pick', l: l, o: o, a: [o.indexOf(right)] };
    var t = traps(right, wrong, function (v) { return o.indexOf(v) >= 0; }).map(function (x) { return { v: o.indexOf(x.v), say: x.say }; });
    if (t.length) f.t = t;
    return f;
  }
  function seq(l, a, wrong) {
    var s = a.map(String), f = { k: 'seq', l: l, a: s };
    var t = traps(s, (wrong || []).map(function (x) { return x && [x[0].map(String), x[1]]; }), function (v) { return v.length > 0; });
    if (t.length) f.t = t;
    return f;
  }
  function text(l, answers, wrong, shown) {
    var f = { k: 'text', l: l, a: answers };
    if (shown) f.d = shown;
    var t = traps(null, wrong, function (v) { return answers.indexOf(v) < 0; });
    if (t.length) f.t = t;
    return f;
  }
  // text that a program holds or prints, as a learner types it
  function loose(t) { return String(t).toLowerCase().replace(/\s+/g, '').replace(/[×·]/g, '*').replace(/²/g, '^2').replace(/\u2212/g, '-').replace(/÷/g, '/'); } // the form in which the page compares typed text
  function tidy(t) { return String(t).trim().replace(/\s+/g, ' '); }   // the form where capital letters and spaces count
  // forms: every way of typing the answer. strict: capital letters and spaces count, when the answer has any
  function words(l, forms, wrong, shown, strict) {
    var exact = !!strict && forms.some(function (a) { return loose(a) !== tidy(a); }), form = exact ? tidy : loose;
    var f = text(l, forms.map(form), (wrong || []).map(function (w) { var v = w ? String(w[0]) : ''; return v && v === tidy(v) ? [form(v), w[1]] : null; }), String(shown).replace(/^-(?=\d)/, MINUS));
    if (exact) f.exact = true;
    return f;
  }
  function said(l, value, wrong, strict) { return words(l, [value], wrong, value, strict); }   // what a program prints
  function held(l, value, wrong, strict) { return words(l, [value, '"' + value + '"', "'" + value + "'"], wrong, value, strict); }   // a piece of text: with its quotes or without
  // a line of code that the learner types: capital letters count, and so do the spaces that code needs (between two words, inside quotes).
  // The page meets a trap as it is typed, and failing that without its capital letters and spaces

  // ----- the form of a typed line of code: the same lines as in site/book.js, and tools/check-site.js compares the two -----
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
  // ----- end of the form of a typed line of code -----
  function typedCode(l, forms, wrong, shown) {
    var f = text(l, forms.map(codeForm), (wrong || []).map(function (w) { return w ? [codeForm(w[0]), w[1]] : null; }), shown);
    f.code = true;
    return f;
  }
  // text blanks whose boxes must not differ in width, because the width would say which answer is which
  function sameWidth(blanks) {
    var most = 0, texts = blanks.filter(function (f) { return f.k === 'text'; });
    texts.forEach(function (f) { f.a.concat(f.d ? [f.d] : [], (f.t || []).map(function (t) { return String(t.v); })).forEach(function (a) { most = Math.max(most, a.length); }); });
    if (most > 9) texts.forEach(function (f) { f.w = most > 16 ? 'wide' : 'long'; });
    return blanks;
  }
  function part(say, marks, more) { // marks: the things to mark. Each is a list of blanks, or { f: blanks, why: the working }
    var p = { say: say, m: marks.length, mk: marks.map(function (m) { return Array.isArray(m) ? { f: m } : m; }) }, key;
    if (more) for (key in more) p[key] = more[key];
    return p;
  }
  function P(x) { return { t: 'p', x: x }; }
  function TABLE(head, rows, cap, stack) { var b = { t: 'table', head: head, rows: rows }; if (cap) b.cap = cap; if (stack) b.stack = true; return b; }   // stack: on a phone, each row is a small card (for long code)
  function ROW(cells, cap, what) { var b = { t: 'row', cells: cells.map(String), what: what || 'doors' }; if (cap) b.cap = cap; return b; }
  // a listing. edits: [[old, new], ...], each changing the one line that holds "old"; the changed lines are marked
  function edited(lines, edits) {
    var out = lines.slice(), mark = [];
    (edits || []).forEach(function (e) {
      var at = -1;
      out.forEach(function (line, i) { if (line.indexOf(e[0]) >= 0) { if (at >= 0) throw new Error('two lines hold ' + e[0]); at = i; } });
      if (at < 0) throw new Error('no line holds ' + e[0]);
      out[at] = out[at].replace(e[0], e[1]);
      if (mark.indexOf(at + 1) < 0) mark.push(at + 1);
    });
    return { lines: out, mark: mark.sort(function (a, b) { return a - b; }) };
  }
  // name: a printed listing. more: { cap, fold: true to keep it closed until asked for, edits, java: the same edits in the Java, mark }
  function listing(name, pyLines, jvLines, more) {
    more = more || {};
    var py = edited(pyLines, more.edits);
    var b = { t: 'code', lang: 'python', lines: py.lines };
    var mark = more.mark || py.mark;
    if (mark.length) b.mark = mark;
    if (more.cap) b.cap = more.cap;
    if (more.fold) b.fold = more.fold === true ? 'The code, as the book prints it: `' + name + '`' : more.fold;
    if (jvLines && (!more.edits || more.java)) {
      var jv = edited(jvLines, more.java), jmark = more.jmark || (more.mark ? [] : jv.mark);
      b.java = { lines: jv.lines };
      if (jmark.length) b.java.mark = jmark;
    }
    return b;
  }
  function LINES(lines, cap, mark) { var b = { t: 'code', lang: 'python', lines: lines }; if (cap) b.cap = cap; if (mark) b.mark = mark; return b; }

  // ---------- the kinds ----------
  var KINDS = {};
  function kind(code, k) { k.code = code; (KINDS[code] = KINDS[code] || []).push(k); }
  function find(code, id) {
    var ks = KINDS[code] || [];
    for (var i = 0; i < ks.length; i++) if (ks[i].id === id) return ks[i];
    return null;
  }
  function make(code, id, n) { // question number n of a kind. The numbers go round: after the last comes No. 1
    var k = find(code, id);
    if (!k) return null;
    if (k.list && !k.order) { k.order = chance(hash(code + '/' + id)).shuffle(k.list); k.of = k.order.length; }
    n = Math.floor(Number(n));
    if (!isFinite(n)) n = 1;   // a number that was stored wrongly: start again at No. 1
    var no = ((n - 1) % k.of + k.of) % k.of + 1;
    var q = k.make(chance(hash(code + '/' + id + '/' + no)), k.order ? k.order[no - 1] : no);
    q.spec.k = code + '/' + id;
    q.n = no;
    q.of = k.of;
    return q;
  }

  // ---------- small things that two units or more of the playground and Blk 5 share ----------
  function fine(wrong) { return wrong.filter(function (w) { return w && w[0] !== '' && w[0] === tidy(w[0]); }); }   // the page drops spaces at the two ends, so such an answer cannot be typed
  var COUNT_WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'];
  function QS(t) { return '"' + t + '"'; }
  function pyList(a) { return '[' + a.map(function (x) { return typeof x === 'number' ? String(x) : QS(x); }).join(', ') + ']'; }
  function andAll(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function longBoxes(blanks) { blanks.forEach(function (f) { if (f.k === 'text') f.w = 'long'; }); return blanks; }   // one width for every box, so that no box says how long its answer is
  // every order of adds (A) and takes (T) in which each take leaves `least` items or more
  function callOrders(adds, takes, least) {
    var out = [];
    (function grow(s, a, t) {
      if (a === adds && t === takes) { out.push(s); return; }
      if (a < adds) grow(s + 'A', a + 1, t);
      if (t < takes && a - t - 1 >= least) grow(s + 'T', a, t + 1);
    })('', 0, 0);
    return out;
  }
  // a line of items: what each take gives, and what is left after it. front: true takes from the front (a queue), false from the back (a stack)
  function lineRun(order, names, front) {
    var line = [], next = 0, takes = [];
    order.split('').forEach(function (c, i) {
      if (c === 'A') line.push(names[next++]);
      else takes.push({ at: i, gives: front ? line.shift() : line.pop(), left: line.slice() });
    });
    return { takes: takes, left: line };
  }
  function capital(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
  var CAN = ['can', 'cannot'];
  function BOTH(py, jv, cap, mark, jmark) { // lines that the pages do not print as they stand here, in both languages. jmark: the marked lines of the Java, when they are not the same
    var b = LINES(py, cap, mark);
    b.java = { lines: jv };
    if (mark) b.java.mark = jmark || mark;
    return b;
  }
  var ESTATE111 = ['11', '12', '13', '14', '15', '16', '17', '18'];   // the eight blocks of the estate in the story
  function two111(n) { return ('0' + n).slice(-2); }
  function most111(a) { return Math.max.apply(null, a); }
  function and111(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }   // A, B and F
  function count113(a, test) { return a.filter(test).length; }
  function once113(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }); }   // each thing once, in the order of its first coming

  // ---------- what the script of a unit gets ----------
  // The kinds of a unit stand in site/fresh/<door>.js, one script for each unit, and a page loads only its own. Such a
  // script is a function of this kit: (function (kinds) { ... })(function (K) { K.kind('B3.1.1', { ... }); }).
  var OWN = {};   // the listings of each unit: { py: { name: lines }, jv: { name: lines }, as: the names in typeset/gen that differ }
  // A typed line counts as on the stairs: a line of Java with or without its semicolon, and a head with or without its brace or colon
  function spare(forms) {
    var out = [];
    forms.forEach(function (f) { [f, f.replace(/\s*[;{:]\s*$/, '')].forEach(function (x) { if (out.indexOf(x) < 0) out.push(x); }); });
    return out;
  }
  var KIT = {
    kind: kind, part: part, num: num, pick: pick, seq: seq, text: text, words: words, said: said, held: held, sameWidth: sameWidth,
    typedCode: function (l, forms, wrong, shown) { return typedCode(l, spare(forms), wrong, shown); },
    typedForms: typedCode,   // the same, with the forms that are named and no other
    P: P, TABLE: TABLE, ROW: ROW, LINES: LINES, nf: nf, many: many, list: list, sum: sum, range: range, sorted: sorted, sameList: sameList,
    // a typed line of a class box: a line of code in the notation of the diagram. Its boxes have one width
    typedLine: function (l, forms, wrong, shown) { var f = typedCode(l, forms, wrong, shown); f.uml = true; f.w = 'line'; return f; },
    UML: function (items, cap) { var b = { t: 'uml', items: items }; if (cap) b.cap = cap; return b; },   // pictures as site/uml.js draws them
    edited: edited,
    MINUS: MINUS, loose: loose,
    // for the units of the playground and Blk 5
    fine: fine, COUNT_WORDS: COUNT_WORDS, QS: QS, pyList: pyList, andAll: andAll, longBoxes: longBoxes, callOrders: callOrders, lineRun: lineRun,
    capital: capital, CAN: CAN, BOTH: BOTH, ESTATE111: ESTATE111, two111: two111, most111: most111, and111: and111, count113: count113,
    once113: once113,
    // a box for SQL, one mark. lines: the model, a clause to a line. more: { db, kind, order, start, before, bad }, as the head of
    // site/sql-judge.js has them. Without more, a query on the rows of the cards. The second answer comes from tools/sql_rows.py
    SQL: function (l, lines, more) { var f = { k: 'sql', l: l, db: 'cards', kind: 'query', lines: lines }, key; for (key in more) f[key] = more[key]; return f; },
    // the listings that this unit prints, by the names that they have in typeset/gen without "py_" and "jv_". as: { py: { name: the
    // key there }, jv: { ... } } for those that have another name there. Gives back CODE for them
    listings: function (code, py, jv, as) { OWN[code] = { py: py, jv: jv || {}, as: as || {} }; return function (name, more) { return listing(name, py[name], (jv || {})[name], more); }; },
    own: function (code) { return OWN[code]; }
  };

  var FRESH = {
    kinds: function (code) { // what the page shows of each kind before a question is made
      return (KINDS[code] || []).map(function (k) {
        if (k.list && !k.order) { k.order = chance(hash(code + '/' + k.id)).shuffle(k.list); k.of = k.order.length; }
        return { id: k.id, q: k.q, p: k.p || '', land: k.land, form: k.form, tag: k.tag, keeps: k.keeps, of: k.of, bug: !!k.bug };
      });
    },
    flats: function () { return Object.keys(KINDS); },
    codeForm: codeForm, codeTokens: codeTokens,   // for tools/check-site.js
    make: make,
    own: OWN, kit: KIT
  };
  if (node) module.exports = FRESH; else root.SSBD_FRESH = FRESH;
})(typeof window !== 'undefined' ? window : this);
