// Class boxes, object boxes, and names with arrows to their objects, drawn from data: what typeset/uml.typ prints
// in the booklets of Blk 6. site/book.js draws a block { t: "uml", items: [...] } with it, in a model answer and
// in the stem of a fresh question. tools/check-site.js and tools/test-site.js load this file too.
//
// A block holds one to three pictures, side by side where there is room. Each picture is one of
//   { k: "class", d, letters, hide, mark, cap }
//        d        the design that code/uml_model.py reads off the printed code (its box()):
//                 { name, attrs, ops }. name is null for a line to write the name on. attrs and ops are lists of
//                 members { sign: "+" | "-" | "#", text: "tune : String", static: false }, or a number: that many
//                 lines to write on
//        letters  true puts A, B, C ... beside the members, down the box
//        hide     members that are left out as lines to write on: "a1" is the first attribute, "o2" the second method
//        mark     members on a tint, named in the same way
//   { k: "object", name, cls, rows, mark, cap }
//        name     null for an object that no name is written on
//        rows     each [attribute, value]; a value is text as the code would print it, or null for a blank
//        mark     attributes on a tint, by name
//   { k: "names", names, objects, to, cap }
//        names    the names, top to bottom
//        objects  the objects, top to bottom, each { name, cls, rows, mark } as above
//        to       for each name the place of its object in the list (0 is the first), or null: no arrow
//   { k: "line", m, cap }
//        m        one member, set alone as one line of a class box
//   { k: "diagram", rows, boxes, links, opts, reading, cap }
//        several classes with the lines between them, as class-diagram of typeset/uml.typ prints them
//        rows     the rows, top to bottom: each a list of keys of boxes. A parent stands in a row above its children
//        boxes    key -> the design of a class, as "d" above
//        opts     key -> { letters, hide, mark } for that box
//        links    the lines, each { kind, from, to, label, mult, arrow, draw }
//                 kind   "inherits" (from the child to its parent: a hollow triangle at the parent), "implements"
//                        (the same, dashed), "association" (a plain line), "aggregation" (a hollow diamond at
//                        from, the whole), "composition" (a filled diamond at from, the whole), "uses" (dashed,
//                        with an open arrowhead at to)
//                 from, to   keys of boxes: two neighbours in one row, or two boxes in neighbouring rows
//                 label  a word beside the middle of the line
//                 mult   [at from, at to]: the numbers at the two ends, as text ("1", "0..*"), or null
//                 arrow  true puts an open arrowhead at "to" of an association
//                 draw   "all" (the default), "line" (the line without its mark), "none" (nothing is drawn or said)
//        reading  false: the words under the picture say which mark each line carries and not what the mark
//                 means, for a question that asks for the meaning
// cap is a short label above a picture, such as "Design B".
// A design may also carry
//        abstract  true for an abstract class: its name is slanted and {abstract} stands under it. A member with
//                  abstract: true is slanted too, and {abstract} follows it
//        keyword   "interface": the word stands in guillemets above the name
//        bare      true for a box with its name only: the diagram says nothing about the members of the class
//
// The boxes are text, not pictures: a class box is two lists under its name, and a screen reader gets each sign by
// its name (plus, minus, hash), the word "underlined" after a static member, and each arrow in a sentence. A sign
// is read as the mark that it is, not as what it means: the meaning is what some questions ask for.
// The lines of a diagram are laid over its boxes from where the boxes stand, and laid again when they move. Under
// the picture the same diagram stands in words, row by row and line by line, for a reader who cannot see it.
// On a narrow screen a long line of a class box goes on in the next line, after a comma or before the colon of its
// return type, and a picture that is still too wide slides sideways in its frame: then the frame takes a keyboard
// stop, and a line under it says so.
//
// A line of a class box that a learner types is compared as notation. plain() turns a typed minus sign of any
// kind into the one on the keyboard; site/book.js then compares the line token by token, as it does a line of
// code: spaces do not count, capital letters do. parse() reads a line, and gives null for one that is not in the
// notation: the page then says how a line reads.
(function (root) {
  'use strict';
  var node = typeof module !== 'undefined' && module.exports;
  var UML = {};
  var SIGN_NAMES = { '+': 'plus', '-': 'minus', '#': 'hash' };
  var LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  var NAME = '[A-Za-z_][A-Za-z0-9_]*';
  var TYPE = NAME + '(?:\\s*<[A-Za-z0-9_<>,? \\[\\]]+>)?(?:\\s*\\[\\s*\\])*';
  var KINDS = ['inherits', 'implements', 'association', 'aggregation', 'composition', 'uses'];
  var ABSTRACT = '{abstract}';
  UML.SIGNS = SIGN_NAMES;
  UML.KINDS = KINDS;
  UML.NOT_A_LINE = 'A line of a class box reads: sign, name, colon, type. A method has brackets after its name, and each thing inside them has a colon and a type too.';

  // ---------- the notation ----------
  // a typed line with the minus sign of the keyboard, whatever kind of minus or dash was typed
  UML.plain = function (t) { return String(t).replace(/[\u2212\u2013\u2014\u2010\u2011]/g, '-'); };
  // the sign as a box shows it: a true minus for "-"
  UML.sign = function (s) { return s === '-' ? '\u2212' : s; };
  function splitTop(text) {   // at the commas that are not inside < >
    var out = [], deep = 0, from = 0, i, c;
    for (i = 0; i < text.length; i += 1) {
      c = text.charAt(i);
      if (c === '<') deep += 1; else if (c === '>') deep -= 1;
      else if (c === ',' && deep === 0) { out.push(text.slice(from, i)); from = i + 1; }
    }
    out.push(text.slice(from));
    return out;
  }
  // One line of a class box: { sign, name, op, params: [[name, type] ...], type, value }, or null when it is not
  // in the notation. The sign may be left out. An attribute needs its type; a method needs its brackets, and a
  // type for each parameter; the type after the brackets may be left out, as it is for a constructor.
  UML.parse = function (line) {
    var t = UML.plain(line).trim(), m, out = { sign: null, name: null, op: false, params: [], type: null, value: null }, rest, close, inside, parts, i;
    m = /^([+\-#])\s*/.exec(t);
    if (m) { out.sign = m[1]; t = t.slice(m[0].length); }
    m = new RegExp('^(' + NAME + ')\\s*').exec(t);
    if (!m) return null;
    out.name = m[1];
    rest = t.slice(m[0].length);
    if (rest.charAt(0) === '(') {
      close = rest.indexOf(')');
      if (close < 0) return null;
      out.op = true;
      inside = rest.slice(1, close).trim();
      if (inside) {
        parts = splitTop(inside);
        for (i = 0; i < parts.length; i += 1) {
          m = new RegExp('^(' + NAME + ')\\s*:\\s*(' + TYPE + ')$').exec(parts[i].trim());
          if (!m) return null;
          out.params.push([m[1], m[2].replace(/\s+/g, '')]);
        }
      }
      rest = rest.slice(close + 1).trim();
      if (rest === '') return out;
      m = new RegExp('^:\\s*(' + TYPE + ')$').exec(rest);
      if (!m) return null;
      out.type = m[1].replace(/\s+/g, '');
      return out;
    }
    m = new RegExp('^:\\s*(' + TYPE + ')\\s*(?:=\\s*(\\S.*))?$').exec(rest);
    if (!m) return null;
    out.type = m[1].replace(/\s+/g, '');
    out.value = m[2] || null;
    return out;
  };
  // The pieces of a member's text that stay whole when a narrow box must go on in the next line:
  // "Cabinet(block : String," "padsYear : int)" and ": void". An attribute is one piece.
  UML.pieces = function (text) {
    var open = text.indexOf('('), close = text.lastIndexOf(')'), out, inside, rest;
    if (open < 0 || close < open) return [text];
    inside = splitTop(text.slice(open + 1, close));
    out = inside.map(function (p, i) { return (i === 0 ? text.slice(0, open + 1) : '') + p.trim() + (i === inside.length - 1 ? ')' : ','); });
    rest = text.slice(close + 1).trim();
    if (rest) out.push(rest);
    return out;
  };

  // ---------- what a block may hold ----------
  function need(ok, say) { if (!ok) throw new Error(say); }
  function isName(s) { return typeof s === 'string' && new RegExp('^' + NAME + '$').test(s); }
  function clean(s) { return typeof s === 'string' && s !== '' && s === s.trim() && !/ {2}|\t|[\u2013\u2014]/.test(s); }
  function listOf(part) { var out = [], i; if (typeof part === 'number') { for (i = 0; i < part; i += 1) out.push(null); return out; } return part; }
  function member(m, at) {
    need(m && typeof m === 'object', at + ': not a member');
    need(Object.prototype.hasOwnProperty.call(SIGN_NAMES, m.sign), at + ': the sign is "+", "-" or "#", and not ' + JSON.stringify(m.sign));
    need(clean(m.text), at + ': its text is empty or padded, or has a double space or a long dash');
    need(!/^[+\-#\u2212]/.test(m.text), at + ': the sign stands in "sign", not in the text "' + m.text + '"');
    need(typeof m.static === 'boolean', at + ': "static" is true or false');
    need(m.abstract == null || typeof m.abstract === 'boolean', at + ': "abstract" is true, false or left out');
    need(!(m.abstract && m.static), at + ': a member that belongs to the class is not abstract');
    need(UML.pieces(m.text).join(' ') === m.text, at + ': "' + m.text + '" does not read back from its pieces. Write one space after each comma and before the colon that follows the brackets');
  }
  function keys(list, at, d, what) {
    need(list == null || Array.isArray(list), at + ': "' + what + '" is a list');
    (list || []).forEach(function (key, i) {
      var m = /^([ao])([1-9][0-9]*)$/.exec(key), part = m && listOf(m[1] === 'a' ? d.attrs : d.ops);
      need(m && part[m[2] - 1], at + ': "' + what + '" names ' + JSON.stringify(key) + ', which is not a printed member of the box');
      need(list.indexOf(key) === i, at + ': "' + what + '" names ' + key + ' twice');
    });
  }
  function classBox(it, at) {
    var d = it.d, all;
    need(d && typeof d === 'object', at + ': a class box needs its design, "d"');
    need(d.name === null || isName(d.name), at + ': the name of the class is a name, or null for a line to write it on');
    ['attrs', 'ops'].forEach(function (p) {
      need((Number.isInteger(d[p]) && d[p] >= 0 && d[p] <= 12) || Array.isArray(d[p]), at + ': "' + p + '" is a list of members, or a number of lines to write on');
      if (Array.isArray(d[p])) d[p].forEach(function (m, i) { member(m, at + ', ' + p + ' ' + (i + 1)); });
    });
    all = listOf(d.attrs).concat(listOf(d.ops));
    need(d.name !== null || all.length, at + ': a box with no name and no line');
    need(d.abstract == null || typeof d.abstract === 'boolean', at + ': "abstract" is true, false or left out');
    need(d.keyword == null || d.keyword === 'interface', at + ': the keyword above a name is "interface", or left out');
    need(d.bare == null || typeof d.bare === 'boolean', at + ': "bare" is true, false or left out');
    need(!d.bare || (d.name !== null && !all.length && !it.letters && !(it.hide || []).length && !(it.mark || []).length), at + ': a box with its name only has a name and no member, letter or mark');
    need(!(d.abstract && d.keyword), at + ': an interface is not marked abstract as well');
    need(it.letters == null || typeof it.letters === 'boolean', at + ': "letters" is true or left out');
    need(!it.letters || all.length <= LETTERS.length, at + ': more members than letters');
    keys(it.hide, at, d, 'hide');
    keys(it.mark, at, d, 'mark');
  }
  function objectBox(o, at) {
    need(o && typeof o === 'object', at + ': not an object');
    need(isName(o.cls), at + ': an object needs the name of its class');
    need(o.name == null || isName(o.name), at + ': the name on an object is a name, or null');
    need(Array.isArray(o.rows), at + ': "rows" is a list of [attribute, value]');
    o.rows.forEach(function (r, i) {
      need(Array.isArray(r) && r.length === 2 && isName(r[0]) && (r[1] === null || clean(r[1])), at + ', row ' + (i + 1) + ': an attribute and its value as text, or null for a blank');
      need(o.rows.findIndex(function (x) { return x[0] === r[0]; }) === i, at + ': the attribute ' + r[0] + ' is there twice');
    });
    need(o.mark == null || (Array.isArray(o.mark) && o.mark.every(function (a) { return o.rows.some(function (r) { return r[0] === a; }); })), at + ': "mark" names attributes of the object');
  }
  function namesPic(it, at) {
    need(Array.isArray(it.names) && it.names.length >= 1 && it.names.length <= 6 && it.names.every(isName), at + ': one to six names');
    need(new Set(it.names).size === it.names.length, at + ': a name is there twice');
    need(Array.isArray(it.objects) && it.objects.length >= 1 && it.objects.length <= 4, at + ': one to four objects');
    it.objects.forEach(function (o, i) { objectBox(o, at + ', object ' + (i + 1)); });
    need(Array.isArray(it.to) && it.to.length === it.names.length, at + ': "to" says for each name where its arrow leads, or null');
    it.to.forEach(function (j, i) { need(j === null || (Number.isInteger(j) && j >= 0 && j < it.objects.length), at + ': the arrow of ' + it.names[i] + ' leads to no object of the picture'); });
  }
  // where each box of a diagram stands: key -> [row, place in the row]
  function places(it) {
    var at = {};
    it.rows.forEach(function (r, i) { r.forEach(function (key, j) { at[key] = [i, j]; }); });
    return at;
  }
  function has(o, key) { return Object.prototype.hasOwnProperty.call(o, key); }
  function diagram(it, at) {
    var keys, seen = {}, where, pairs = {}, nameless = 0;
    need(it.boxes && typeof it.boxes === 'object' && !Array.isArray(it.boxes), at + ': a diagram needs its boxes, each under a key');
    keys = Object.keys(it.boxes);
    need(keys.length >= 2 && keys.length <= 10, at + ': a diagram has two to ten boxes');
    need(Array.isArray(it.rows) && it.rows.length >= 1 && it.rows.length <= 4, at + ': one to four rows');
    it.rows.forEach(function (r, i) {
      need(Array.isArray(r) && r.length >= 1 && r.length <= 5, at + ', row ' + (i + 1) + ': one to five boxes in a row');
      r.forEach(function (key) {
        need(typeof key === 'string' && has(it.boxes, key), at + ', row ' + (i + 1) + ': ' + JSON.stringify(key) + ' is not a box of the diagram');
        need(!seen[key], at + ': the box ' + key + ' stands in the rows twice');
        seen[key] = true;
      });
    });
    need(it.opts == null || (typeof it.opts === 'object' && !Array.isArray(it.opts) && Object.keys(it.opts).every(function (k) { return has(it.boxes, k); })), at + ': "opts" names boxes of the diagram');
    keys.forEach(function (key) {
      var o = (it.opts || {})[key] || {};
      need(seen[key], at + ': the box ' + key + ' stands in no row');
      need(Object.keys(o).every(function (k) { return ['letters', 'hide', 'mark'].indexOf(k) >= 0; }), at + ', box ' + key + ': its options are letters, hide and mark');
      classBox({ d: it.boxes[key], letters: o.letters, hide: o.hide, mark: o.mark }, at + ', box ' + key);
      if (it.boxes[key].name === null) nameless += 1;
    });
    need(nameless <= 1, at + ': more than one box without a name, so the words could not tell them apart');
    need(it.reading == null || typeof it.reading === 'boolean', at + ': "reading" is false or left out');
    need(it.links == null || (Array.isArray(it.links) && it.links.length <= 10), at + ': "links" is a list of at most ten lines');
    where = places(it);
    (it.links || []).forEach(function (l, i) {
      var la = at + ', line ' + (i + 1), a, b, pair;
      need(l && typeof l === 'object', la + ': not a line');
      need(KINDS.indexOf(l.kind) >= 0, la + ': a line is one of ' + KINDS.join(', ') + ', and not ' + JSON.stringify(l.kind));
      need(has(it.boxes, l.from) && has(it.boxes, l.to), la + ': it joins ' + JSON.stringify(l.from) + ' and ' + JSON.stringify(l.to) + ', and one of them is not a box of the diagram');
      need(l.from !== l.to, la + ': a box is not joined to itself');
      a = where[l.from]; b = where[l.to];
      need(a[0] === b[0] ? Math.abs(a[1] - b[1]) === 1 : Math.abs(a[0] - b[0]) === 1, la + ': ' + l.from + ' and ' + l.to + ' are not neighbours in one row, and not in neighbouring rows');
      pair = [l.from, l.to].sort().join(' ');
      need(!pairs[pair], la + ': ' + l.from + ' and ' + l.to + ' are joined twice');
      pairs[pair] = true;
      need(l.label == null || (clean(l.label) && l.label.length <= 24), la + ': its label is empty, padded or longer than 24 letters');
      need(l.mult == null || (Array.isArray(l.mult) && l.mult.length === 2 && l.mult.every(function (m) { return m === null || (clean(m) && /^[0-9*.a-z]{1,6}$/.test(m)); })), la + ': "mult" is the two numbers at its ends, each as text such as "1" or "0..*", or null');
      need(l.arrow == null || (typeof l.arrow === 'boolean' && (!l.arrow || l.kind === 'association')), la + ': only an association takes "arrow"');
      need(l.draw == null || ['all', 'line', 'none'].indexOf(l.draw) >= 0, la + ': "draw" is all, line or none');
    });
  }
  // Is this a block that the page can draw? Throws an Error that says what is wrong. Gives the count of each kind.
  UML.check = function (b) {
    var n = { classes: 0, objects: 0, names: 0, lines: 0, diagrams: 0 };
    need(b && Array.isArray(b.items) && b.items.length >= 1 && b.items.length <= 3, 'one to three pictures stand side by side');
    b.items.forEach(function (it, i) {
      var at = 'picture ' + (i + 1);
      need(it && typeof it === 'object', at + ': not a picture');
      need(it.cap == null || clean(it.cap), at + ': its label is empty or padded');
      need(it.cap == null || it.cap.indexOf('`') < 0, at + ': its label holds a backtick, and the page shows a label as plain text');
      if (it.k === 'class') { classBox(it, at); n.classes += 1; }
      else if (it.k === 'object') { objectBox(it, at); n.objects += 1; }
      else if (it.k === 'names') { namesPic(it, at); n.names += 1; }
      else if (it.k === 'line') { member(it.m, at); n.lines += 1; }
      else if (it.k === 'diagram') { diagram(it, at); n.diagrams += 1; }
      else need(false, at + ': a picture of kind ' + JSON.stringify(it.k));
    });
    return n;
  };

  // ---------- the pictures in words ----------
  function some(n, one, many) { return n === 0 ? 'no ' + many : n === 1 ? '1 ' + one : n + ' ' + many; }
  function objectLabel(o) { return o.name == null ? 'an object of class ' + o.cls : 'the object ' + o.name + ' of class ' + o.cls; }
  function capital(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  // the name that a screen reader gets for a picture
  UML.label = function (it) {
    var a, o, gaps;
    if (it.k === 'class') {
      a = listOf(it.d.attrs); o = listOf(it.d.ops);
      gaps = a.concat(o).some(function (m, i) { return !m || (it.hide || []).indexOf((i < a.length ? 'a' + (i + 1) : 'o' + (i - a.length + 1))) >= 0; });
      return (it.d.name === null ? 'A class box with its name left out' : 'The class box of ' + it.d.name) + ': ' + some(a.length, 'line', 'lines') + ' for attributes and ' + some(o.length, 'line', 'lines') + ' for methods' + (gaps ? ', some of them left out' : '');
    }
    if (it.k === 'object') return capital(objectLabel(it)) + ', with ' + some(it.rows.length, 'value', 'values');
    if (it.k === 'names') return capital(some(it.names.length, 'name', 'names')) + ' and ' + some(it.objects.length, 'object', 'objects') + ', with the arrows from the names to the objects';
    if (it.k === 'diagram') return 'A class diagram of ' + Object.keys(it.boxes).length + ' classes' + (shown(it).length ? ' and ' + some(shown(it).length, 'line', 'lines') + ' between them' : '');
    return 'One line of a class box';
  };
  // the lines of a diagram that are drawn: one with draw "none" is left for the learner, and nothing tells of it
  function shown(it) { return (it.links || []).filter(function (l) { return l.draw !== 'none'; }); }
  function called(it, key) { return it.boxes[key].name === null ? 'the box without a name' : it.boxes[key].name; }
  function lineInWords(it, l) {
    var a = called(it, l.from), b = called(it, l.to), read = it.reading !== false, marked = (l.draw || 'all') === 'all', m = l.mult || [null, null], s;
    var line = l.kind === 'implements' || l.kind === 'uses' ? 'A dashed line' : 'A line';
    function says(words) { return read ? ': ' + words : ''; }
    if (l.kind === 'association' && !l.arrow) s = line + ' joins ' + a + ' and ' + b + '.';
    else if (!marked) s = line + ' joins ' + a + ' and ' + b + '. Its mark is left out.';
    else if (l.kind === 'inherits') s = line + ' runs from ' + a + ' to a hollow triangle at ' + b + says(a + ' is a kind of ' + b) + '.';
    else if (l.kind === 'implements') s = line + ' runs from ' + a + ' to a hollow triangle at ' + b + says(a + ' promises the methods of ' + b) + '.';
    else if (l.kind === 'aggregation') s = line + ' runs from a hollow diamond at ' + a + ' to ' + b + says('aggregation, ' + b + ' is a part of ' + a + ' and stays when ' + a + ' goes') + '.';
    else if (l.kind === 'composition') s = line + ' runs from a filled diamond at ' + a + ' to ' + b + says('composition, ' + b + ' is a part of ' + a + ' and goes with it') + '.';
    else if (l.kind === 'uses') s = line + ' runs from ' + a + ' to an open arrowhead at ' + b + says(a + ' uses ' + b) + '.';
    else s = line + ' runs from ' + a + ' to an open arrowhead at ' + b + says(a + ' knows ' + b) + '.';
    if (m[0] !== null && m[1] !== null) s += ' At ' + a + ' it carries ' + m[0] + ', and at ' + b + ' ' + m[1] + '.';
    else if (m[0] !== null) s += ' At ' + a + ' it carries ' + m[0] + '.';
    else if (m[1] !== null) s += ' At ' + b + ' it carries ' + m[1] + '.';
    if (l.label != null) s += ' Its label is ' + l.label + '.';
    return s;
  }
  // the arrows of a picture of names and objects, one sentence for each name
  // and a diagram of several classes: its rows, then one sentence for each line
  UML.inWords = function (it) {
    if (it.k === 'diagram') {
      return it.rows.map(function (r, i) {
        return (it.rows.length === 1 ? 'One row: ' : 'Row ' + (i + 1) + ': ') + r.map(function (key) {
          var d = it.boxes[key], notes = [d.keyword, d.abstract ? 'abstract' : null, d.bare ? 'its name only' : null].filter(Boolean);
          return called(it, key) + (notes.length ? ' (' + notes.join(', ') + ')' : '');
        }).join(', ') + '.';
      }).concat(shown(it).map(function (l) { return lineInWords(it, l); }));
    }
    if (it.k !== 'names') return [];
    return it.names.map(function (n, i) { return it.to[i] === null ? 'No arrow leads from ' + n + '.' : 'An arrow leads from ' + n + ' to object ' + (it.to[i] + 1) + '.'; });
  };

  // ---------- drawing (in a browser) ----------
  function h(tag, cls, kids) {
    var e = root.document.createElement(tag);
    if (cls) e.className = cls;
    [].concat(kids == null ? [] : kids).forEach(function (k) { if (k != null) e.appendChild(typeof k === 'string' ? root.document.createTextNode(k) : k); });
    return e;
  }
  function said(tag, cls, words) {   // a mark with no letters of its own, which a screen reader reads as these words
    var e = h(tag, cls);
    e.setAttribute('role', 'img');
    e.setAttribute('aria-label', words);
    return e;
  }
  function signOf(m) {
    var s = h('span', 'usg', UML.sign(m.sign));
    s.setAttribute('role', 'img');
    s.setAttribute('aria-label', SIGN_NAMES[m.sign]);
    return s;
  }
  function wordsOf(m) {   // the text of a member in its pieces, underlined when it is static
    var t = h('span', m.static ? 'umt ust' : 'umt'), pieces = UML.pieces(m.text);
    pieces.forEach(function (p, i) { if (i) t.appendChild(root.document.createTextNode(' ')); t.appendChild(h('span', 'useg', p)); });
    if (m.abstract) {   // slanted, and after it the word that a hand can write
      t.className += ' uab';
      t.appendChild(root.document.createTextNode(' '));
      t.appendChild(h('span', 'uabw', ABSTRACT));
    }
    return m.static ? [t, h('span', 'vh', ', underlined')] : [t];
  }
  function part(list, from, key, it, name) {
    var ul = h('ul', 'upart');
    ul.setAttribute('role', 'list');
    ul.setAttribute('aria-label', name);
    if (!list.length) { ul.appendChild(h('li', 'um none', h('span', 'vh', 'none'))); return ul; }
    list.forEach(function (m, i) {
      var k = key + (i + 1), gap = !m || (it.hide || []).indexOf(k) >= 0, on = (it.mark || []).indexOf(k) >= 0;
      var li = h('li', 'um' + (gap ? ' gap' : '') + (on ? ' on' : ''));
      if (it.letters) li.appendChild(h('span', 'ulet', LETTERS.charAt(from + i)));
      if (gap) li.appendChild(said('span', 'uwr', 'a line that is left out'));
      else { li.appendChild(signOf(m)); wordsOf(m).forEach(function (x) { li.appendChild(x); }); }
      if (on) li.appendChild(h('span', 'vh', ', marked'));
      ul.appendChild(li);
    });
    return ul;
  }
  function drawClass(it) {
    var d = it.d, a = listOf(d.attrs), o = listOf(d.ops), box = h('div', d.bare ? 'ucls ubare' : 'ucls');
    box.appendChild(d.name === null ? h('div', 'uhead none', said('span', 'uwr', 'the name is left out')) : h('div', 'uhead', [
      d.keyword ? h('span', 'ukw', '\u00ab' + d.keyword + '\u00bb') : null,
      h('span', d.abstract ? 'ucn uab' : 'ucn', d.name),
      d.abstract ? h('span', 'uabw', ABSTRACT) : null,
      d.bare ? h('span', 'vh', ', the box shows the name only') : null]));
    if (d.bare) return box;   // nothing about its members: empty parts would say that it has none
    box.appendChild(part(a, 0, 'a', it, 'Attributes'));
    box.appendChild(part(o, a.length, 'o', it, 'Methods'));
    return box;
  }
  function drawObject(o, label) {
    var box = h('div', 'uobj'), ul = h('ul', 'upart');
    if (label) { box.setAttribute('role', 'group'); box.setAttribute('aria-label', label); }
    box.appendChild(h('div', 'uhead', h('span', 'uon', (o.name == null ? '' : o.name + ' ') + ': ' + o.cls)));
    ul.setAttribute('role', 'list');
    ul.setAttribute('aria-label', 'Values');
    if (!o.rows.length) ul.appendChild(h('li', 'um none', h('span', 'vh', 'none')));
    o.rows.forEach(function (r) {
      var on = (o.mark || []).indexOf(r[0]) >= 0;
      ul.appendChild(h('li', 'um' + (on ? ' on' : ''), [h('span', 'umt', r[0] + ' = '), r[1] === null ? said('span', 'ubl', 'blank') : h('span', 'uval', r[1]), on ? h('span', 'vh', ', marked') : null]));
    });
    box.appendChild(ul);
    return box;
  }
  function svgEl(tag, attrs) {
    var e = root.document.createElementNS('http://www.w3.org/2000/svg', tag), k;
    for (k in attrs) if (Object.prototype.hasOwnProperty.call(attrs, k)) e.setAttribute(k, attrs[k]);
    return e;
  }
  // The arrows of one picture of names and objects, from where its boxes stand now. An arrow starts at the right
  // of its name and ends at the left of its object, near the object's head. Arrows that share an object end a
  // little apart, in the order of their names (as in typeset/uml.typ). Gives the number of arrows drawn.
  UML.arrows = function (pic) {
    var svg = pic.querySelector('svg.uar'), to = JSON.parse(pic.getAttribute('data-to') || '[]');
    var box = pic.getBoundingClientRect(), tags = pic.querySelectorAll('.untag'), objs = pic.querySelectorAll('.unobjs > .uobj'), drawn = 0;
    if (!svg || !box.width || !box.height) return 0;
    svg.setAttribute('width', Math.ceil(box.width));
    svg.setAttribute('height', Math.ceil(box.height));
    svg.setAttribute('viewBox', '0 0 ' + Math.ceil(box.width) + ' ' + Math.ceil(box.height));
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    to.forEach(function (j, i) {
      if (j === null || !tags[i] || !objs[j]) return;
      var same = [], t = tags[i].getBoundingClientRect(), o = objs[j].getBoundingClientRect(), rank, x0, y0, x1, y1, len, ux, uy, bx, by;
      to.forEach(function (x, k) { if (x === j) same.push(k); });
      rank = same.indexOf(i);
      x0 = t.right - box.left + 3; y0 = (t.top + t.bottom) / 2 - box.top;
      x1 = o.left - box.left - 2; y1 = o.top - box.top + Math.min(o.height / 2, 22) + (rank - (same.length - 1) / 2) * 9;
      len = Math.sqrt((x1 - x0) * (x1 - x0) + (y1 - y0) * (y1 - y0)) || 1;
      ux = (x1 - x0) / len; uy = (y1 - y0) / len;
      bx = x1 - 9 * ux; by = y1 - 9 * uy;
      svg.appendChild(svgEl('line', { 'class': 'ua-line', x1: x0.toFixed(1), y1: y0.toFixed(1), x2: bx.toFixed(1), y2: by.toFixed(1), 'data-from': i, 'data-to': j }));
      svg.appendChild(svgEl('polygon', { 'class': 'ua-tip', points: [x1, y1, bx - 3.6 * uy, by + 3.6 * ux, bx + 3.6 * uy, by - 3.6 * ux].map(function (v) { return v.toFixed(1); }).join(' ') }));
      drawn += 1;
    });
    pic.classList.add('drawn');
    return drawn;
  };
  // A frame whose picture is wider than its place slides sideways: then the keyboard can reach the frame, and the
  // line under it says so (as site/book.js does for a flowchart).
  function slides(frame) {
    var on = frame.scrollWidth > frame.clientWidth + 1;
    if (on) frame.tabIndex = 0; else frame.removeAttribute('tabindex');
    if (frame.parentNode) frame.parentNode.classList.toggle('slides', on);
  }
  // One watcher for every frame and every picture: a picture changes its size when a font arrives or the reader
  // sets a larger text, and a frame when the window does. Then the arrows are laid again, and the frame is asked
  // again whether it slides.
  var watch = null;
  function watched(e) {
    if (!root.ResizeObserver) return false;
    if (!watch) watch = new root.ResizeObserver(function (list) {
      list.forEach(function (x) {
        var t = x.target;
        if (!t.isConnected) { watch.unobserve(t); return; }   // a question that was replaced takes its pictures with it
        var dia = t.classList.contains('udia') ? t : t.classList.contains('ucls') ? t.closest('.udia') : null;
        var frame = t.classList.contains('umpic') ? t : t.closest('.umpic');
        if (t.classList.contains('unames')) UML.arrows(t);
        if (dia) UML.lines(dia);
        if (frame) slides(frame);
      });
    });
    watch.observe(e);
    return true;
  }
  function drawNames(it) {
    var pic = h('div', 'unames'), tags = h('ul', 'untags'), objs = h('div', 'unobjs'), svg = svgEl('svg', { 'class': 'uar', 'aria-hidden': 'true', focusable: 'false' });
    var words = h('ul', 'uwords', UML.inWords(it).map(function (line) { return h('li', '', line); }));
    tags.setAttribute('role', 'list');
    tags.setAttribute('aria-label', 'Names');
    it.names.forEach(function (n) { tags.appendChild(h('li', '', h('span', 'untag', n))); });
    it.objects.forEach(function (o, i) { objs.appendChild(drawObject(o, 'Object ' + (i + 1) + ': ' + objectLabel(o))); });
    pic.setAttribute('data-to', JSON.stringify(it.to));
    pic.appendChild(tags); pic.appendChild(objs); pic.appendChild(svg); pic.appendChild(words);
    if (watched(pic)) words.className = 'uwords vh';   // a browser that cannot watch the boxes draws no arrows: there the sentences stay in view
    return pic;
  }
  // A diagram of several classes: its rows of class boxes. A row whose line carries words leaves room for them.
  function drawDiagram(it) {
    var pic = h('div', 'udia'), at = places(it), drawn = shown(it);
    it.rows.forEach(function (r, i) {
      var row = h('div', 'urow'), room = 0;
      drawn.forEach(function (l) {
        var m = l.mult || [null, null];
        if (at[l.from][0] !== i || at[l.to][0] !== i) { if (l.label != null || m[0] !== null || m[1] !== null) pic.classList.add('tall'); return; }
        if (l.label != null) room = Math.max(room, l.label.length + 3);
        if (m[0] !== null || m[1] !== null) room = Math.max(room, (m[0] || '').length + (m[1] || '').length + 8);
      });
      if (room) row.style.columnGap = Math.max(room, 6) + 'ch';   // through the CSSOM, which the page's Content Security Policy lets through
      r.forEach(function (key) {
        var o = (it.opts || {})[key] || {}, d = it.boxes[key], box = drawClass({ d: d, letters: o.letters, hide: o.hide, mark: o.mark });
        box.setAttribute('data-key', key);
        box.setAttribute('role', 'group');
        box.setAttribute('aria-label', d.name === null ? 'The box without a name' : 'Class ' + d.name);
        row.appendChild(box);
      });
      pic.appendChild(row);
    });
    pic.setAttribute('data-links', JSON.stringify(drawn));
    pic.appendChild(svgEl('svg', { 'class': 'uar', 'aria-hidden': 'true', focusable: 'false' }));
    return pic;
  }
  // The lines of one diagram, from where its boxes stand now, on the routes of typeset/uml.typ. Two boxes of one
  // row: a level line between the sides that face each other, at half the height of the lower box. Two boxes of
  // neighbouring rows: from the bottom of the upper box to the top of the lower one. A line of inheritance joins
  // the middles of its boxes, and turns 45% of the gap above the lower row, so that the children of one parent
  // meet on one level line (a child that stands almost under the middle of its parent goes straight up to it).
  // Any other line goes straight down where its boxes stand over each other, or turns 72% of the gap above the
  // lower row. A hollow mark is not filled, so its line ends where the mark begins.
  // The marks are as large as the letters ask: their sizes are in em. Gives the number of lines drawn.
  var TRI = [0.9, 0.52], DIA = [1.3, 0.4], OPEN = [0.75, 0.36], CLEAR = 3;   // length and half the width in em, and the px that words keep from a line
  UML.lines = function (pic) {
    var svg = pic.querySelector('svg.uar'), links = JSON.parse(pic.getAttribute('data-links') || '[]');
    var box = pic.getBoundingClientRect(), at = {}, top = [], bottom = [], em, drawn = 0;
    if (!svg || !box.width || !box.height) return 0;
    em = parseFloat(root.getComputedStyle(pic).fontSize) || 13;
    [].forEach.call(pic.querySelectorAll('.urow'), function (row, i) {
      top[i] = Infinity; bottom[i] = -Infinity;
      [].forEach.call(row.children, function (b) {
        var r = b.getBoundingClientRect();
        at[b.getAttribute('data-key')] = { x: r.left - box.left, y: r.top - box.top, w: r.width, h: r.height, row: i };
        top[i] = Math.min(top[i], r.top - box.top); bottom[i] = Math.max(bottom[i], r.bottom - box.top);
      });
    });
    svg.setAttribute('width', Math.ceil(box.width));
    svg.setAttribute('height', Math.ceil(box.height));
    svg.setAttribute('viewBox', '0 0 ' + Math.ceil(box.width) + ' ' + Math.ceil(box.height));
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    function route(l) {
      var a = at[l.from], b = at[l.to], tree = l.kind === 'inherits' || l.kind === 'implements', level, u, lo, o0, o1, xu, xl, yb, pts;
      if (a.row === b.row) {
        level = Math.max(a.y, b.y) + Math.min(a.h, b.h) / 2;
        return a.x < b.x ? [[a.x + a.w, level], [b.x, level]] : [[a.x, level], [b.x + b.w, level]];
      }
      u = a.row < b.row ? a : b; lo = a.row < b.row ? b : a;
      o0 = Math.max(u.x, lo.x); o1 = Math.min(u.x + u.w, lo.x + lo.w);
      xu = u.x + u.w / 2; xl = lo.x + lo.w / 2;
      if (!tree && o1 - o0 >= 24) xu = xl = (o0 + o1) / 2;
      // a child that stands almost under the middle of its parent: its line goes straight, without a small step
      if (tree && Math.abs(xu - xl) < 1.2 * em) { if (b === u && xu > lo.x + 6 && xu < lo.x + lo.w - 6) xl = xu; else if (b === lo && xl > u.x + 6 && xl < u.x + u.w - 6) xu = xl; }
      if (Math.abs(xu - xl) < 1) xl = xu;
      yb = lo.y - (top[lo.row] - bottom[u.row]) * (tree ? 0.45 : 0.72);
      pts = xu === xl ? [[xu, u.y + u.h], [xl, lo.y]] : [[xu, u.y + u.h], [xu, yb], [xl, yb], [xl, lo.y]];
      return a.row < b.row ? pts : pts.reverse();
    }
    function unit(p, q) { var len = Math.sqrt((q[0] - p[0]) * (q[0] - p[0]) + (q[1] - p[1]) * (q[1] - p[1])) || 1; return [(q[0] - p[0]) / len, (q[1] - p[1]) / len]; }
    function list(pts) { return pts.map(function (q) { return q[0].toFixed(1) + ',' + q[1].toFixed(1); }).join(' '); }
    function ahead(p, d, far, side) { return [p[0] + d[0] * far - d[1] * side, p[1] + d[1] * far + d[0] * side]; }
    links.forEach(function (l) {
      var pts = route(l), n = pts.length, d0 = unit(pts[0], pts[1]), d1 = unit(pts[n - 2], pts[n - 1]), back = [-d1[0], -d1[1]];
      var marked = (l.draw || 'all') === 'all', tri = marked && (l.kind === 'inherits' || l.kind === 'implements'), dia = marked && (l.kind === 'aggregation' || l.kind === 'composition');
      var open = marked && (l.kind === 'uses' || (l.kind === 'association' && l.arrow === true)), m = l.mult || [null, null], line = pts.slice();
      var g = svgEl('g', { 'class': 'ul', 'data-kind': l.kind, 'data-from': l.from, 'data-to': l.to }), longest = 0, len = -1, p, q, mid;
      svg.appendChild(g);
      if (tri) line[n - 1] = ahead(pts[n - 1], back, TRI[0] * em, 0);
      if (dia) line[0] = ahead(pts[0], d0, DIA[0] * em, 0);
      g.appendChild(svgEl('polyline', { 'class': l.kind === 'implements' || l.kind === 'uses' ? 'ua-line dash' : 'ua-line', points: list(line) }));
      if (tri) g.appendChild(svgEl('polygon', { 'class': 'ua-tri', points: list([pts[n - 1], ahead(pts[n - 1], back, TRI[0] * em, TRI[1] * em), ahead(pts[n - 1], back, TRI[0] * em, -TRI[1] * em)]) }));
      if (dia) g.appendChild(svgEl('polygon', { 'class': l.kind === 'composition' ? 'ua-dia full' : 'ua-dia', points: list([pts[0], ahead(pts[0], d0, DIA[0] * em / 2, DIA[1] * em), ahead(pts[0], d0, DIA[0] * em, 0), ahead(pts[0], d0, DIA[0] * em / 2, -DIA[1] * em)]) }));
      if (open) g.appendChild(svgEl('polyline', { 'class': 'ua-open', points: list([ahead(pts[n - 1], back, OPEN[0] * em, OPEN[1] * em), pts[n - 1], ahead(pts[n - 1], back, OPEN[0] * em, -OPEN[1] * em)]) }));
      // the words of a line stand in a box of their own size: `place` gives the corner of that box from its size
      function word(text, where, place) {
        var t = svgEl('text', { 'class': 'ua-word', 'data-at': where, x: 0, y: 0 }), bb, c;
        t.appendChild(root.document.createTextNode(text));
        g.appendChild(t);
        bb = t.getBBox();
        c = place(bb.width, bb.height);
        t.setAttribute('x', (c[0] - bb.x).toFixed(1));
        t.setAttribute('y', (c[1] - bb.y).toFixed(1));
      }
      // a number at an end: above a level line, or to the right of an upright one, clear of the mark of that end
      [[pts[0], d0, dia ? DIA[0] * em : 0, m[0], 'from'], [pts[n - 1], back, tri ? TRI[0] * em : open ? OPEN[0] * em : 0, m[1], 'to']].forEach(function (e) {
        var at0 = e[0], d = e[1], far = e[2] + 0.45 * em;
        if (e[3] === null || e[3] === undefined) return;
        word(e[3], e[4], function (w, hh) {
          return Math.abs(d[0]) > 0.5 ? [d[0] > 0 ? at0[0] + far : at0[0] - far - w, at0[1] - CLEAR - hh] : [at0[0] + CLEAR + 1, d[1] > 0 ? at0[1] + far : at0[1] - far - hh];
        });
      });
      // the label: under the middle of the longest part when that part is level, to its left when it is upright
      if (l.label != null) {
        pts.forEach(function (x, i) { var size; if (!i) return; size = Math.abs(x[0] - pts[i - 1][0]) + Math.abs(x[1] - pts[i - 1][1]); if (size > len) { len = size; longest = i; } });
        p = pts[longest - 1]; q = pts[longest]; mid = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
        word(l.label, 'label', function (w, hh) { return Math.abs(p[1] - q[1]) < 0.5 ? [mid[0] - w / 2, mid[1] + CLEAR] : [mid[0] - CLEAR - 1 - w, mid[1] - hh / 2]; });
      }
      drawn += 1;
    });
    pic.classList.add('drawn');
    return drawn;
  };
  function drawLine(it) {
    var line = h('span', 'uline', signOf(it.m));
    wordsOf(it.m).forEach(function (x) { line.appendChild(x); });
    return line;
  }
  // one picture: a figure with its label, and a frame that site/book.js lets slide when the picture is too wide
  UML.picture = function (it) {
    var pic = it.k === 'class' ? drawClass(it) : it.k === 'object' ? drawObject(it) : it.k === 'names' ? drawNames(it) : it.k === 'diagram' ? drawDiagram(it) : drawLine(it);
    var fig = h('figure', 'um1 um-' + it.k), frame = h('div', 'umpic', pic), words;
    if (it.cap) fig.appendChild(h('figcaption', 'fctag', it.cap));
    frame.setAttribute('role', 'group');
    frame.setAttribute('aria-label', (it.cap ? it.cap + '. ' : '') + UML.label(it));
    fig.appendChild(frame);
    fig.appendChild(h('p', 'fcslide', 'Slide the picture sideways to see the rest of it.'));
    if (!watched(frame)) frame.tabIndex = 0;   // a browser that cannot watch: the keyboard can always reach the frame
    if (it.k !== 'names') watched(pic);
    if (it.k === 'diagram') {
      // the same diagram in words, as a flowchart has it: for a reader who cannot see the lines, and for one who
      // would rather read them. A browser that cannot watch the boxes draws no lines: there the words stand open
      words = h('details', 'fold fcwords', [h('summary', '', it.cap && !/[.:,?]|(\S+ ){5}/.test(it.cap) ? it.cap + ' in words' : 'The diagram in words'), h('ol', '', UML.inWords(it).map(function (line) { return h('li', '', line); }))]);
      if (root.ResizeObserver) [].forEach.call(pic.querySelectorAll('.ucls'), watched); else words.open = true;
      fig.appendChild(words);
    }
    return fig;
  };
  // a block: its pictures side by side
  UML.draw = function (b) {
    UML.check(b);
    return h('div', 'ums', b.items.map(UML.picture));
  };

  if (node) module.exports = UML; else root.SSBD_UML = UML;
})(typeof window !== 'undefined' ? window : this);
