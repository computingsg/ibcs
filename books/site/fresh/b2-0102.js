/* The fresh questions of unit B2.1.2, Slicing and dicing strings. Only the page of this unit loads this script: see "Fresh questions"
   in site/README.md. Each answer comes from the few lines of JavaScript beside its kind, and tools/fresh_answers.py works it out again
   by running the printed Python. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, seq = K.seq, said = K.said, held = K.held, sameWidth = K.sameWidth, MINUS = K.MINUS, P = K.P,
    TABLE = K.TABLE, ROW = K.ROW, LINES = K.LINES, fine = K.fine;

  // the listings that the unit prints: tools/check-site.js compares each with typeset/gen/b2-0102.json
  var PY = {
    mark: ['line = "07:06 #10-123: Not me."', 'cut = line.find(": ")', 'unit = line[6:cut]', 'message = line[cut + 2:]', 'floor = unit[1:3]', 'label = "floor " + floor', 'print(line.replace(unit, label))', 'print(message.upper())']
  };
  var CODE = K.listings('B2.1.2', PY, {});

  // Lines for the block's chat. None of them is a line of the book. Beside each message: a word in it, and a word to put in its place.
  var CHAT = {
    times: ['06:52', '08:15', '12:05', '13:20', '18:30', '19:55', '21:14', '22:41'],
    units: ['#03-11', '#05-17', '#09-33', '#12-08', '#07-145', '#11-204', '#06-118', '#08-52'],
    says: [['Umbrella found.', 'found', 'lost'], ['Whose bicycle?', 'bicycle', 'scooter'], ['Lights are out.', 'out', 'on'], ['Too much noise!', 'noise', 'fun'],
      ['Water is back.', 'back', 'off'], ['Gate is stuck.', 'stuck', 'open'], ['Corridor is wet.', 'wet', 'dry'], ['Thank you all!', 'all', 'too']]
  };
  function chatLine(r) {
    var t = r.pick(CHAT.times), u = r.pick(CHAT.units), m = r.pick(CHAT.says)[0];
    return { time: t, unit: u, says: m, line: t + ' ' + u + ': ' + m, end: 6 + u.length };
  }
  function RULER(text, cap, bare) { return ROW(text.split(''), cap, bare ? 'letters' : 'chars'); }
  var RULER_SAYS = 'Each character has a box, and its position is under the box. The box of a space is grey.';

  kind('B2.1.2', {
    id: 'slice', q: 1, land: 1, form: 'Predict', tag: 'one number of the slice', keeps: 'the line and its ruler', of: 60,
    make: function (r) {
      var c = chatLine(r), L = c.line, e = c.end, m = e + 2, ws = c.says.split(' ');
      var near = r.sample([[6, e - 1], [7, e], [6, e + 1], [8, e]], 2), far = [[m, m + ws[0].length], [L.length - ws[ws.length - 1].length, null]];
      var code = function (s) { return 'line[' + s[0] + ':' + (s[1] == null ? '' : s[1]) + ']'; };
      var cut = function (a, b) { return b == null ? L.slice(a) : L.slice(a, b); };
      var fields = function (s) {
        var a = s[0], b = s[1], v = cut(a, b);
        var wrong = b == null
          ? [[cut(a + 1), 'Position ' + a + ' is taken: a slice starts at its first number.'], [cut(a - 1), 'Count the positions from 0. This slice starts at position ' + a + '.']]
          : [[cut(a, b + 1), 'A slice stops **before** its end: position ' + b + ' is not taken.'], [cut(a + 1, b + 1), 'Count the positions from 0. This slice starts at position ' + a + ' and stops before position ' + b + '.'], [cut(a - 1, b), 'Count the positions from 0. This slice starts at position ' + a + '.']];
        return [held('`' + code(s) + '` gives', v, fine(wrong), true),
          num('characters in `' + code(s) + '`', v.length, b == null ? [[v.length - 1, 'Position ' + a + ' is taken too.'], [L.length, 'That is the length of the whole line. Count from position ' + a + ' to the end.']]
            : [[v.length + 1, 'The slice stops before position ' + b + '. Count the characters that it takes.'], [b, 'That is where the slice stops. Count the characters that it takes, from position ' + a + '.']])];
      };
      return {
        spec: { line: L, slices: near.concat(far).map(code) },
        stem: [P('The bot keeps this line of the chat in a variable called `line`. ' + RULER_SAYS), RULER(L),
          P('`line[6:' + e + ']` gives `' + c.unit + '`, the unit: ' + (e - 6) + ' characters. Fill in what each slice gives. Here the capital letters count.')],
        parts: [
          part('Two slices beside the example', [sameWidth(fields(near[0]).concat(fields(near[1])))]),
          part('Two words of the message', [sameWidth(fields(far[0]).concat(fields(far[1])))],
            { why: 'A slice starts at its first number and stops before its second, so `line[a:b]` takes b ' + MINUS + ' a characters. With no second number it runs to the end of the line.' })
        ]
      };
    }
  });

  kind('B2.1.2', {
    id: 'find', q: 2, land: 1, form: 'Compare', tag: 'the text that `find` looks for', keeps: 'the line and its ruler', of: 60,
    make: function (r) {
      var c = chatLine(r), L = c.line, e = c.end, m = e + 2, cap = L.charAt(m), low = cap.toLowerCase(), last = L.length - 1;
      var own = c.says.slice(-1), first = r.pick(['#', '-', ' ']), mark = r.bool() ? own : r.pick(['?', '!', '.'].filter(function (x) { return x !== own; })), lowAt = L.indexOf(low), markAt = L.indexOf(mark), none = 'The question says what `find` gives when there is no match.';
      var F = function (piece, wrong) { return num('`line.find("' + piece + '")`', L.indexOf(piece), wrong); };
      var one = 'Count the positions from 0: the first character is at position 0.';
      return {
        spec: { line: L, finds: [first, ':', ': ', cap, low, mark].map(function (x) { return 'line.find("' + x + '")'; }) },
        stem: [P('`find` looks for a piece of text, and gives the position where it starts. It gives ' + MINUS + '1 when there is no match. ' + RULER_SAYS), RULER(L)],
        parts: [
          part('Marks in the line', [[
            F(first, first === ' ' ? [[e + 1, '`find` gives the first match from the left. The first space stands between the time and the unit.'], [6, one]] : [[L.indexOf(first) + 1, one]]),
            F(':', [[e, '`find` gives the first match from the left. The first colon is inside the time.'], [3, one]]),
            F(': ', [[2, 'The colon at position 2 has a digit after it. This search needs a colon with a space after it.'], [e + 1, '`find` gives the position where the match **starts**: the colon.']])
          ]], { why: '`find(":")` gives 2, the colon inside the time. `find(": ")` gives ' + e + ', where the unit ends. That is why the bot looks for a colon **and a space**.' }),
          part('Letters, and a mark at the end', [[
            F(cap, [[m + 1, one], lowAt >= 0 ? [lowAt, '`find` tells a capital letter from a small one. Look for the capital ' + cap + '.'] : null]),
            F(low, [[m, '`find` tells a capital letter from a small one. Is the letter at that position a small ' + low + '?'], lowAt < 0 ? [0, none] : [lowAt + 1, one]]),
            F(mark, markAt < 0 ? [[0, none], [last, 'This line ends with another mark. Is there a match anywhere?'], [L.length, none]]
              : [[L.length, 'That is the length of the line. The positions start at 0, so what is the last one?'], [-1, 'This mark is in the line: look at its end.']])
          ]])
        ]
      };
    }
  });

  function botRun(L) { // what the eight lines of the worked example hold and print for a line
    var cut = L.indexOf(': '), unit = cut < 0 ? L.slice(6, -1) : L.slice(6, cut), message = L.slice(cut + 2), floor = unit.slice(1, 3), label = 'floor ' + floor;
    return { cut: cut, unit: unit, message: message, floor: floor, label: label, first: L.replace(unit, label), second: message.toUpperCase() };
  }
  function botCode(L) { return CODE('mark', { edits: [[PY.mark[0], 'line = "' + L + '"']] }); }
  var OWN_COLON = ['Found: one slipper', 'For sale: rice cooker', 'Notice: lift 2 is slow', 'Lost: blue umbrella'];   // messages with a colon and a space of their own
  kind('B2.1.2', {
    id: 'bot', q: 3, land: 1, form: 'Trace', tag: 'the input', keeps: 'the eight lines of the method', of: 60,
    make: function (r) {
      var c = chatLine(r), e = c.end, own = r.pick([true, false, false]) ? r.pick(OWN_COLON) : '';   // one question in three has a second marker, inside its message
      var L = own ? c.line.slice(0, e + 2) + own : c.line, b = botRun(L), second = own ? L.indexOf(': ', e + 1) : -1;
      return {
        spec: { line: L },
        stem: [P('At ' + c.time + ' the neighbour in ' + c.unit + ' writes. Trace the eight lines of the worked example for this line. ' + RULER_SAYS), RULER(L), botCode(L)],
        parts: [
          part('`cut` and `unit`', [[
            num('after line 2: `cut`', b.cut, [own ? [second, 'This line has two places with a colon and a space. `find` gives the first one from the left.'] : null, [2, 'That colon is inside the time. Line 2 looks for a colon **and a space**.'], [e + 1, '`find` gives the position where the marker starts: the colon.'], [e + 2, 'That is where the message starts. `cut` is the position of the colon.']]),
            held('after line 3: `unit`', b.unit, [[b.unit + ':', 'A slice stops before its end. Is the character at position `cut` taken?'], [b.unit.slice(1), 'The slice starts at position 6, and position 6 holds the #.']], true)
          ]]),
          part('`message`, `floor` and `label`', [sameWidth([
            held('after line 4: `message`', b.message, [own ? [L.slice(second + 2), 'Line 4 starts at `cut + 2`, right after the **first** colon and space. The second pair belongs to the message.'] : null, [': ' + b.message, 'Line 4 starts at `cut + 2`. It jumps over the colon and the space.'], [L, 'Line 4 takes a slice of the line: from `cut + 2` to the end.']], true),
            held('after line 5: `floor`', b.floor, [[b.unit.slice(0, 3), 'Position 0 of `unit` holds the #. The slice starts at position 1.'], [b.unit.slice(1, 4), 'The slice stops before position 3: it takes positions 1 and 2.'], [b.unit.slice(0, 2), 'Position 0 of `unit` holds the #. The slice starts at position 1.']]),
            held('after line 6: `label`', b.label, [[b.floor, 'Line 6 joins the text "floor " and `floor`.'], ['floor', 'Line 6 joins the text "floor " and `floor`.']], true)
          ])]),
          part('The two lines that are printed', [[
            said('line 7 prints', b.first, [[L, 'Line 7 prints what `replace` gives back: the line with `label` in place of `unit`.'], [c.time + ' ' + b.label, 'Only `unit` is replaced. The rest of the line stays.']], true),
            said('line 8 prints', b.second, [[b.message, '`upper` gives back the message in capital letters, and line 8 prints that.'], [L.toUpperCase(), 'Line 8 prints `message` in capital letters, not the whole line.']], true)
          ]], { why: '`replace` and `upper` each give back a new string, and `print` shows it. `line` and `message` themselves have not changed.' })
        ]
      };
    }
  });

  kind('B2.1.2', {
    id: 'nomark', q: 4, land: 2, form: 'Predict', tag: 'the line', keeps: 'the eight lines of the method',
    list: (function () {
      var out = [], rests = ['joined the chat', 'muted the chat', 'changed the icon', 'pinned a notice', 'added #02-41',
        'set the topic: Cleaning day', 'renamed the chat: Level 3 and up', 'pinned: Keep the stairs clear', 'started a poll: Saturday or Sunday?'];
      rests.forEach(function (rest, i) { [0, 1].forEach(function (j) { out.push([CHAT.times[(i + 3 * j) % 8], CHAT.units[(2 * i + 5 * j + 1) % 8], rest]); }); });
      return out;
    })(),
    make: function (r, c) {
      var L = c[0] + ' ' + c[1] + ' ' + c[2], e = 6 + c[1].length, b = botRun(L), none = b.cut < 0, good = c[0] + ' floor ' + c[1].slice(1, 3) + ' ' + c[2];
      return {
        spec: { line: L },
        stem: [P('The chat itself adds this line. No colon stands after the unit. Trace the eight lines of the worked example for it. ' + RULER_SAYS), RULER(L), botCode(L)],
        parts: [
          part('The marker', [[num('after line 2: `cut`', b.cut, none
            ? [[0, '0 would mean that the marker starts at position 0. What does `find` give when there is no match?'], [2, 'The colon at position 2 has a digit after it. The marker is a colon **and a space**. Look for it in the rest of the line.'], [e, 'No colon stands after the unit in this line.']]
            : [[2, 'The colon at position 2 has a digit after it. The marker is a colon **and a space**. Look for it in the rest of the line.'], [-1, 'This line has the marker, further along: a colon with a space after it.'], [b.cut + 1, '`find` gives the position of the colon, where the marker starts.'], [e, 'No colon stands after the unit in this line. The marker comes later.']])]]),
          part('The slice `line[6:cut]`', [[held('after line 3: `unit`', b.unit, fine([[c[1], 'That is what the bot should take. Follow the slice `line[6:cut]` with this value of `cut`.'],
            none ? [L.slice(6), 'Follow the slice `line[6:cut]` with your value of `cut`. A slice stops before its end.'] : [L.slice(6, b.cut + 1), 'A slice stops before its end, so the colon is not taken.']]), true)]]),
          part('The two lines that are printed', [
            [said('line 7 prints', b.first, fine([[good, 'That would be right. But `unit` holds more than the unit here, and `replace` swaps all of it for the label.'], [L, 'Line 7 prints what `replace` gives back: the line with `label` in place of `unit`.']]), true)],
            [said('line 8 prints', b.second, fine(none
              ? [[L.toUpperCase(), '`message` is `line[cut + 2:]`. Which position is `cut + 2` here?'], [c[2].toUpperCase(), '`message` is `line[cut + 2:]`. Which position is `cut + 2` here?']]
              : [[L.toUpperCase(), '`message` is the slice from `cut + 2` to the end.'], [c[2].toUpperCase(), '`message` starts after the marker. Where does the marker stand in this line?']]), true)]
          ], { why: 'No error stops the program. It prints a line that looks like an answer and is wrong, because the marker is not where the method expects it.' })
        ]
      };
    }
  });

  var KEEPS = [ // lines 2 to 4 of a small program. a: a word of the message, b: the word to put in its place
    function (a, b) { return ['message.upper()', 'message = message.replace("' + a + '", "' + b + '")', 'print(message)']; },
    function (a, b) { return ['message = message.upper()', 'message.replace("' + a + '", "' + b + '")', 'print(message)']; },
    function (a, b) { return ['shout = message.upper()', 'message.replace("' + a + '", "' + b + '")', 'print(shout)']; },
    function (a, b) { return ['message.replace("' + a + '", "' + b + '")', 'message = message.upper()', 'print(message)']; },
    function (a, b) { return ['message = message.replace("' + a + '", "' + b + '")', 'message.upper()', 'print(message)']; },
    function (a, b) { return ['message.upper()', 'message.replace("' + a + '", "' + b + '")', 'print(message.lower())']; },
    function (a, b) { return ['message = message.upper()', 'message = message.replace("' + a + '", "' + b + '")', 'print(message)']; },
    function (a, b) { return ['message.lower()', 'shout = message.upper()', 'print(shout)']; }
  ];
  function keepRun(lines) { // the four lines, followed one by one: what is printed, and which of lines 2 and 3 leave every variable as it was
    var names = { message: /^message = "(.*)"$/.exec(lines[0])[1] }, same = [], out = null;
    var value = function (code) {
      var m = /^message\.(upper|lower|replace)\((?:"([^"]*)", "([^"]*)")?\)$/.exec(code), s = names.message;
      if (!m) return names[code];
      return m[1] === 'upper' ? s.toUpperCase() : m[1] === 'lower' ? s.toLowerCase() : s.split(m[2]).join(m[3]);
    };
    lines.slice(1).forEach(function (line, i) {
      var p = /^print\((.*)\)$/.exec(line), g = /^(\w+) = (.*)$/.exec(line);
      if (p) out = value(p[1]);
      else if (g) { if (names[g[1]] === value(g[2])) same.push(i + 2); names[g[1]] = value(g[2]); }
      else same.push(i + 2);
    });
    return { prints: out, same: same };
  }
  kind('B2.1.2', {
    id: 'keep', q: 7, land: 2, form: 'Why like that?', tag: 'the result', keeps: '`upper` and `replace`',
    list: (function () { var out = []; CHAT.says.forEach(function (s, i) { KEEPS.forEach(function (k, j) { out.push([i, j]); }); }); return out; })(),
    make: function (r, c) {
      var s = CHAT.says[c[0]], M = s[0], swap = M.split(s[1]).join(s[2]), U = M.toUpperCase(), k = c[1];
      var lines = ['message = "' + M + '"'].concat(KEEPS[k](s[1], s[2])), run = keepRun(lines);
      var lost = '`upper`, `lower` and `replace` do not change a string. Each gives back a new string, and that string is lost unless a line keeps it in a variable.';
      var caps = 'What does `message` hold after line 2?', small = '`replace` looks for "' + s[1] + '" in small letters. Does `message` hold that text after line 2?';
      var wrong = k === 5 ? [[M, 'Line 4 prints what `lower` gives back.'], [U, lost], [swap, lost], [swap.toLowerCase(), lost], [swap.toUpperCase(), lost]]
        : k === 6 ? [[M, caps], [swap, caps], [swap.toUpperCase(), small]]
        : k === 7 ? [[M, 'Line 4 prints `shout`. What did line 3 give to it?'], [M.toLowerCase(), lost]]
        : [[M, 'One line keeps its new string: it starts with a name and `=`.'], [U, lost], [swap, lost], [swap.toUpperCase(), lost]];
      var rowWrong = run.same.length === 2 ? [[[2], 'Look at line 3 too. Does it keep its new string?'], [[3], 'Look at line 2 too. Does it keep its new string?']]
        : k === 6 ? [[[2, 3], caps + ' Is that the same text as before?'], [[2], caps + ' Is that the same text as before?']]
        : [[[2, 3], 'A line that starts with a name and `=` keeps the new string in that name.'], [run.same[0] === 2 ? [3] : [2], 'Look for the line that only makes a new string, and gives it to no name.']];
      var row = seq('of lines 2 and 3, the lines that change nothing', run.same, rowWrong);
      row.set = true;
      var why = k === 5 ? 'Lines 2 and 3 each make a new string and give it to no name. Line 4 prints the small letters, and keeps nothing either.'
        : k === 6 ? 'Line 3 does keep its result. But `replace` finds no "' + s[1] + '" in the capital letters of line 2, so it gives back the same text.'
        : 'A string never changes. `upper`, `lower` and `replace` each make a new string, and only a line that starts with a name and `=` keeps it.';
      return {
        spec: { lines: lines },
        stem: [P('The bot wants to change a message. A line **changes nothing** when every variable holds the same text after it as before it.'), LINES(lines)],
        parts: [
          part('What the program prints', [[said('it prints', run.prints, wrong, true)]]),
          part('Lines 2 and 3', [[row]], { why: why })
        ]
      };
    }
  });

  var SLICED = [ // a word, and the words inside it: at its start, at its end, in its middle. Each stands in the word once
    ['playground', ['play'], ['ground', 'round'], ['lay']], ['staircase', ['stair'], ['case'], ['air']], ['raincoat', ['rain'], ['coat', 'oat'], ['in']],
    ['bookshelf', ['book', 'books'], ['shelf', 'elf'], ['she']], ['sunflower', ['sun'], ['flower', 'lower'], ['flow', 'low']], ['keyboard', ['key'], ['board'], ['boa', 'oar']],
    ['homework', ['home'], ['work'], ['me']], ['wardrobe', ['ward', 'war'], ['robe'], ['rob']], ['waterfall', ['water'], ['fall', 'all'], ['ate']], ['rainbow', ['rain'], ['bow'], ['in']]
  ];
  kind('B2.1.2', {
    id: 'gostan', q: 10, land: 3, form: 'Gostan', tag: 'the direction', keeps: 'the rule of the slice',
    list: (function () {
      var out = [];
      SLICED.forEach(function (w) { w[1].forEach(function (a) { w[2].forEach(function (b) { w[3].forEach(function (c) { out.push([w[0], a, b, c]); }); }); }); });
      return out;
    })(),
    make: function (r, c) {
      var w = c[0], n = w.length, pre = c[1], suf = c[2], mid = c[3], at = w.indexOf(mid), sufAt = n - suf.length;
      var once = w.split('').filter(function (x) { return w.indexOf(x) === w.lastIndexOf(x); }), ch = r.pick(once), chAt = w.indexOf(ch);
      var from0 = 'Count the positions from 0, not from 1.';
      var N = function (label, v, wrong) { return num(label, v, wrong, { lo: v, hi: v, also: [[v - n, v - n]], d: v + ' (' + MINUS + (n - v) + ' is right too)' }); };
      var stops = function (b) { return [[b - 1, 'A slice stops **before** its end. Would this end still take the last letter?']]; };
      return {
        spec: { word: w, gaps: [{ slice: 'word[a:b]', gives: pre }, { slice: 'word[a:]', gives: suf }, { slice: 'word[a:b]', gives: mid }, { slice: 'word[a]', gives: ch }] },
        stem: [P('Gostan means reverse. Here `word = "' + w + '"`. Each slice gave the piece beside it. Count the positions from 0, then fill in the numbers.'), RULER(w, null, true),
          TABLE(['the slice', 'it gave'], [['`word[a:b]`', '`' + pre + '`'], ['`word[a:]`', '`' + suf + '`'], ['`word[a:b]`', '`' + mid + '`'], ['`word[a]`', '`' + ch + '`']])],
        parts: [
          part('`' + pre + '` and `' + suf + '`', [[
            N('`' + pre + '`: a, the start', 0, [[1, from0]]), N('`' + pre + '`: b, the end', pre.length, stops(pre.length)),
            N('`' + suf + '`: a, the start', sufAt, [[sufAt + 1, from0], [suf.length, 'That is the number of letters in `' + suf + '`. The slice needs the position of its first letter.']])
          ]]),
          part('`' + mid + '` and `' + ch + '`', [[
            N('`' + mid + '`: a, the start', at, [[at + 1, from0]]), N('`' + mid + '`: b, the end', at + mid.length, stops(at + mid.length)),
            N('`' + ch + '`: a, the position', chAt, [[chAt + 1, from0]])
          ]], { why: 'In `word[a:b]`, a is the position of the first letter taken, and b is one more than the position of the last. A position can also be counted from the end: ' + MINUS + '1 is the last letter.' })
        ]
      };
    }
  });
});
