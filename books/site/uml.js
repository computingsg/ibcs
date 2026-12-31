// Class boxes, object boxes, and names with arrows to their objects, drawn from data: what typeset/uml.typ prints
// in the booklets of Blk B3. site/book.js draws a block { t: "uml", items: [...] } with it, in a model answer and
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
// cap is a short label above a picture, such as "Design B".
//
// The boxes are text, not pictures: a class box is two lists under its name, and a screen reader gets each sign by
// its name (plus, minus, hash), the word "underlined" after a static member, and each arrow in a sentence. A sign
// is read as the mark that it is, not as what it means: the meaning is what some questions ask for.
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
  UML.SIGNS = SIGN_NAMES;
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
  // Is this a block that the page can draw? Throws an Error that says what is wrong. Gives the count of each kind.
  UML.check = function (b) {
    var n = { classes: 0, objects: 0, names: 0, lines: 0 };
    need(b && Array.isArray(b.items) && b.items.length >= 1 && b.items.length <= 3, 'one to three pictures stand side by side');
    b.items.forEach(function (it, i) {
      var at = 'picture ' + (i + 1);
      need(it && typeof it === 'object', at + ': not a picture');
      need(it.cap == null || clean(it.cap), at + ': its label is empty or padded');
      if (it.k === 'class') { classBox(it, at); n.classes += 1; }
      else if (it.k === 'object') { objectBox(it, at); n.objects += 1; }
      else if (it.k === 'names') { namesPic(it, at); n.names += 1; }
      else if (it.k === 'line') { member(it.m, at); n.lines += 1; }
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
    return 'One line of a class box';
  };
  // the arrows of a picture of names and objects, one sentence for each name
  UML.inWords = function (it) {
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
    var d = it.d, a = listOf(d.attrs), o = listOf(d.ops), box = h('div', 'ucls');
    box.appendChild(d.name === null ? h('div', 'uhead none', said('span', 'uwr', 'the name is left out')) : h('div', 'uhead', h('span', 'ucn', d.name)));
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
        if (t.classList.contains('unames')) UML.arrows(t);
        slides(t.classList.contains('umpic') ? t : t.parentNode);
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
  function drawLine(it) {
    var line = h('span', 'uline', signOf(it.m));
    wordsOf(it.m).forEach(function (x) { line.appendChild(x); });
    return line;
  }
  // one picture: a figure with its label, and a frame that site/book.js lets slide when the picture is too wide
  UML.picture = function (it) {
    var pic = it.k === 'class' ? drawClass(it) : it.k === 'object' ? drawObject(it) : it.k === 'names' ? drawNames(it) : drawLine(it);
    var fig = h('figure', 'um1 um-' + it.k), frame = h('div', 'umpic', pic);
    if (it.cap) fig.appendChild(h('figcaption', 'fctag', it.cap));
    frame.setAttribute('role', 'group');
    frame.setAttribute('aria-label', (it.cap ? it.cap + '. ' : '') + UML.label(it));
    fig.appendChild(frame);
    fig.appendChild(h('p', 'fcslide', 'Slide the picture sideways to see the rest of it.'));
    if (!watched(frame)) frame.tabIndex = 0;   // a browser that cannot watch: the keyboard can always reach the frame
    if (it.k !== 'names') watched(pic);
    return fig;
  };
  // a block: its pictures side by side
  UML.draw = function (b) {
    UML.check(b);
    return h('div', 'ums', b.items.map(UML.picture));
  };

  if (node) module.exports = UML; else root.SSBD_UML = UML;
})(typeof window !== 'undefined' ? window : this);
