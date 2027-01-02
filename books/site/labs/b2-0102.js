/* The lab of B2.1.2 (Blk 5 #01-02): two cuts. A word on its ruler, and a slice with a start and an end. The pages cut
   mooncake and the lines of a chat, and the fresh questions cut ten more words. This lab has six others, so no setting
   of it is a question of the book. */
(function (root) {
  'use strict';
  var node = typeof module !== 'undefined' && module.exports;
  var K = node ? require('../labkit.js') : root.SSBD_LABKIT.kit, many = K.many, shown = K.shown;
  var LOW = -6, HIGH = 12;   // the ends of the two dials. Every word has 7 to 10 letters, so 12 is past the end of each of them

  // the words, and the English words of three letters or more that a learner may find in each
  var WORDS = [
    ['rambutan', 'ram but tan'],
    ['carpark', 'car carp par park ark'],
    ['badminton', 'bad admin min mint into ton'],
    ['kingfisher', 'kin king kingfish fish fisher ish she her'],
    ['earphones', 'ear earphone pho phone phones hon hone hones one ones'],
    ['firefly', 'fir fire ire ref fly']
  ];
  function wordOf(S) { return WORDS[S.w - 1][0]; }

  // Each number names a gap between two letters. Gap 0 is in front of the word. A number with a minus counts from the
  // right, and a number past the end means the gap after the last letter
  function gap(v, n) { return v < 0 ? Math.max(0, n + v) : Math.min(v, n); }
  function run(S) {
    var word = wordOf(S), a = gap(S.a, word.length), b = gap(S.b, word.length), piece = '', i;
    for (i = a; i < b; i++) piece += word.charAt(i);
    return { start: a, end: b, piece: piece, letters: piece.length };
  }
  function code(S) { return '`word[' + S.a + ':' + S.b + ']`'; }
  function quoted(piece) { return '`"' + piece + '"`'; }

  // ---------- the picture ----------
  function svg(tag, at, text) {
    var e = document.createElementNS('http://www.w3.org/2000/svg', tag), k;
    for (k in at) e.setAttribute(k, at[k]);
    if (text !== undefined) e.textContent = text;
    return e;
  }
  // the word in boxes, with the positions from the left above them and those from the right below. R: with its two cuts
  function ruler(S, R) {
    var word = wordOf(S), n = word.length, BOX = 26, OPEN = 11, EDGE = 5, wide = 2 * EDGE + n * BOX + 2 * OPEN, tall = 92;
    var pic = svg('svg', { viewBox: '0 0 ' + wide + ' ' + tall, role: 'img' });
    var first = R ? Math.min(R.start, R.end) : n, second = R ? Math.max(R.start, R.end) : n, i;
    function left(i) { return EDGE + i * BOX + (i >= first ? OPEN : 0) + (i >= second ? OPEN : 0); }   // the word opens at its cuts
    function words(x, y, text, size, colour, bold, anchor, mono) {
      var t = svg('text', { x: x, y: y, 'text-anchor': anchor || 'middle', 'font-size': size, 'font-weight': bold ? 700 : 400 }, text);
      t.style.fill = colour;
      t.style.fontFamily = mono === false ? 'var(--sans)' : 'var(--mono)';
      pic.appendChild(t);
    }
    for (i = 0; i < n; i++) {
      var on = !!R && i >= R.start && i < R.end, box = svg('rect', { x: left(i), y: 32, width: BOX, height: 28, 'stroke-width': on ? 1.6 : 1 }), mid = left(i) + BOX / 2;
      box.style.fill = on ? 'var(--tint)' : 'var(--card)';
      box.style.stroke = on ? 'var(--deep)' : 'var(--soft)';
      pic.appendChild(box);
      words(mid, 51.5, word.charAt(i), 16, R && !on ? 'var(--soft)' : 'var(--ink)', on);
      words(mid, 27, String(i), 11, 'var(--soft)');
      words(mid, 72, shown(i - n), 11, 'var(--soft)');
    }
    function cut(at, place, name, v, above) { // place: 0 for the gap on the left, 1 for the gap on the right
      var x = EDGE + at * BOX + OPEN / 2 + place * OPEN, line = svg('line', { x1: x, x2: x, y1: above ? 14 : 29, y2: above ? 63 : 78, 'stroke-width': 3 });
      line.style.stroke = 'var(--deep)';
      pic.appendChild(line);
      words(x < 34 ? Math.max(1, x - 8) : x > wide - 34 ? Math.min(wide - 1, x + 8) : x, above ? 11 : 89, name + ' ' + shown(v), 12, 'var(--deep)', true, x < 34 ? 'start' : x > wide - 34 ? 'end' : 'middle', false);
    }
    if (R) {
      cut(R.start, R.start <= R.end ? 0 : 1, 'start', S.a, true);
      cut(R.end, R.start <= R.end ? 1 : 0, 'end', S.b, false);
    }
    pic.setAttribute('aria-label', R ? word + ' with two cuts. The start, ' + shown(S.a) + ', cuts ' + where(R.start, n) + '. The end, ' + shown(S.b) + ', cuts ' + where(R.end, n) + '. The slice is ' + (R.piece || 'empty') + '.'
      : word + ' in boxes, one letter in each. Above them are the positions from the left, 0 to ' + (n - 1) + ', and below them the positions from the right, ' + shown(-n) + ' to ' + shown(-1) + '.');
    pic.style.display = 'block';
    pic.style.width = Math.round(wide * 1.35) + 'px';
    pic.style.maxWidth = '100%';
    pic.style.height = 'auto';
    return pic;
  }
  function where(g, n) { return g === n ? 'after the last letter' : 'before position ' + g; }

  // what the two numbers mean in this word, when they are not simply positions in it
  function meant(S, R) {
    var n = wordOf(S).length, out = [];
    if (S.a < 0 && S.b < 0 && S.a !== S.b) out.push('Counted from the right, ' + shown(S.a) + ' is position ' + R.start + ' and ' + shown(S.b) + ' is position ' + R.end + '.');
    else if (S.a < 0 || S.b < 0) out.push('Counted from the right, ' + shown(Math.min(S.a, S.b)) + ' is position ' + (S.a < 0 ? R.start : R.end) + '.');
    if (S.a > n && S.b > n && S.a !== S.b) out.push('The word has ' + n + ' letters, so ' + S.a + ' and ' + S.b + ' both cut after the last one.');
    else if (S.a > n || S.b > n) out.push('The word has ' + n + ' letters, so ' + Math.max(S.a, S.b) + ' cuts after the last one.');
    return out;
  }

  var LAB = {
    code: 'B2.1.2', name: 'Lab: two cuts', title: 'Two cuts in a word',
    how: 'In Python, a slice such as `word[2:5]` gives a piece of a word. Each letter has its position above it. Below it, with a minus, is its position counted from the right. Set the start and the end, and say how many letters the slice gives.',
    start: { a: 2, b: 5, w: 1 },
    controls: [
      { c: 'a', is: 'dial', label: 'Start', min: LOW, max: HIGH, says: shown },
      { c: 'b', is: 'dial', label: 'End', min: LOW, max: HIGH, says: shown },
      { c: 'w', is: 'next', label: 'Another word', of: WORDS.length, says: function (v) { return v + ' of ' + WORDS.length; } }
    ],
    run: run,
    ask: function (S) { return { q: 'How many letters does ' + code(S) + ' give?' }; },
    of: function (R) { return R.letters; },
    before: function (S, ui) { return [ui.el('p', 'cap', ui.rich('`word` holds ' + quoted(wordOf(S)))), ruler(S)]; },
    after: function (S, R, ui) {
      var n = wordOf(S).length, out = [ui.el('p', 'cap', ui.rich('`word` still holds ' + quoted(wordOf(S)))), ruler(S, R)];
      if (S.a >= 0 && S.a <= S.b && S.b <= n) out.push(ui.el('p', 'soft', ui.rich('The same slice in Java: `word.substring(' + S.a + ', ' + S.b + ')`')));
      return out;
    },
    say: function (S, R) {
      var n = wordOf(S).length, a = R.start, b = R.end, out = meant(S, R);
      if (a === b) out.push('The slice stops where it starts, so it gives **0** letters: an empty string, and no error.');
      else if (b < a) out.push('The end lies to the left of the start, so the slice gives **0** letters: an empty string, and no error.');
      else out.push('The slice starts at position ' + a + (b === n ? ' and runs to the end of the word: ' : ' and stops before position ' + b + ': ') + b + ' ' + K.MINUS + ' ' + a + ' = **' + R.letters + '** ' + (R.letters === 1 ? 'letter' : 'letters') + ', `' + R.piece + '`.');
      return out.join(' ');
    },
    head: ['word', 'slice', 'it gives', 'letters'],
    row: function (S, R) { return [wordOf(S), '`[' + S.a + ':' + S.b + ']`', quoted(R.piece), R.letters]; },
    goals: [
      { ask: 'Cut out a shorter English word, with three letters or more.',
        hit: function (S, R) { return WORDS[S.w - 1][1].split(' ').indexOf(R.piece) >= 0; },
        then: 'The end position itself is never in the piece. The slice stops before it.',
        by: [{ a: 3, b: 6, w: 1 }] },
      { ask: 'A slice that gives nothing at all.',
        hit: function (S, R) { return R.letters === 0; },
        then: 'A slice runs to the right from its start. Here the end does not lie to the right of the start, so there is nothing to take. Python gives an empty string, and no error.',
        by: [{ a: 6, b: 3, w: 1 }] },
      { ask: 'The same piece from the same place in one word, with two different pairs of numbers.',
        hit: function (S, R, all) { return R.letters > 0 && all.some(function (t) { return t.S.w === S.w && (t.S.a !== S.a || t.S.b !== S.b) && t.R.start === R.start && t.R.end === R.end; }); },
        then: 'A gap between two letters has two numbers: one from the left and, with a minus, one from the right. And every number past the last letter means the end of the word.',
        by: [{ a: 1, b: 7, w: 2 }, { a: 1, b: 12, w: 2 }] },
      { ask: 'The last three letters of two words that are not equally long, with the same two numbers both times.',
        hit: function (S, R, all) {
          function last(t) { return t.R.letters === 3 && t.R.end === wordOf(t.S).length; }
          return last({ S: S, R: R }) && all.some(function (t) { return t.S.a === S.a && t.S.b === S.b && last(t) && wordOf(t.S).length !== wordOf(S).length; });
        },
        then: 'A start of ' + K.MINUS + '3 counts from the right, so it fits every word. An end that is too large does no harm. In a program you can leave it out: `word[-3:]`.',
        by: [{ a: -3, b: 12, w: 3 }, { a: -3, b: 12, w: 4 }] }
    ],
    more: 'Think of a code that you see often, such as the number on a parcel or on a class list. Which part of it could you cut out by its position, and when would that go wrong?',
    samples: function () {
      var out = [], a, b;
      for (a = LOW; a <= HIGH; a++) for (b = LOW; b <= HIGH; b++) out.push({ a: a, b: b, w: 1 });
      [2, 3, 4, 5, 6].forEach(function (w) { [-6, -3, 0, 4, 12].forEach(function (a) { [-6, -1, 0, 4, 7, 9, 12].forEach(function (b) { out.push({ a: a, b: b, w: w }); }); }); });
      return out;
    }
  };
  if (node) module.exports = LAB; else root.SSBD_LAB = LAB;
})(typeof window === 'undefined' ? globalThis : window);
