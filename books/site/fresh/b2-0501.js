/* The fresh questions of unit B2.5.1, Reading and writing files. Only the page of this unit loads this script: see "Fresh questions"
   in site/README.md. Each answer comes from the few lines of JavaScript beside its kind, and tools/fresh_answers.py works it out again
   by running the printed Python. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, seq = K.seq, words = K.words, typedCode = K.typedForms, sameWidth = K.sameWidth,
    nf = K.nf, many = K.many, sum = K.sum, P = K.P, TABLE = K.TABLE;

  // the listings that the unit prints: tools/check-site.js compares each with typeset/gen/b2-0501.json. The last line gives the names there, where they differ
  var PY = {
    // the programs that read and write files. packets is printed with three gaps
    count: ['reader = open("count.txt", "r")', 'text = reader.readline()', 'reader.close()', 'count = int(text) + 1', 'writer = open("count.txt", "w")', 'writer.write(str(count) + "\\n")', 'writer.close()', 'print("Good morning number", count)'],
    mornings: ['reader = open("chat.txt", "r")', 'count = 0', 'line = reader.readline()', 'while line != "":', '    if "Good morning" in line:', '        count = count + 1', '    line = reader.readline()', 'reader.close()', 'print(count)'],
    lines_for: ['reader = open("chat.txt", "r")', 'lines = 0', 'for line in reader:', '    lines = lines + 1', 'reader.close()', 'print(lines)'],
    packets: ['reader = open("packet.txt", "r")', 'total = 0', 'skipped = 0', 'line = reader.readline()', 'while __A__:', '    try:', '        total = total + __B__', '    except ValueError:', '        skipped = skipped + 1', '    line = __C__', 'reader.close()', 'print(total, skipped)']
  };
  var JV = { // the Java that the book prints beside the Python
    count: ['BufferedReader reader = new BufferedReader(', '        new FileReader("count.txt"));', 'String text = reader.readLine();', 'reader.close();', 'int count = Integer.parseInt(text) + 1;', 'FileWriter writer = new FileWriter("count.txt");', 'writer.write(count + "\\n");', 'writer.close();', 'System.out.println("Good morning number " + count);'],
    mornings: ['BufferedReader reader = new BufferedReader(', '        new FileReader("chat.txt"));', 'int count = 0;', 'String line = reader.readLine();', 'while (line != null) {', '    if (line.contains("Good morning")) {', '        count = count + 1;', '    }', '    line = reader.readLine();', '}', 'reader.close();', 'System.out.println(count);'],
    lines_for: ['Scanner reader = new Scanner(new File("chat.txt"));', 'int lines = 0;', 'while (reader.hasNextLine()) {', '    String line = reader.nextLine();', '    lines = lines + 1;', '}', 'reader.close();', 'System.out.println(lines);'],
    packets: ['BufferedReader reader = new BufferedReader(', '        new FileReader("packet.txt"));', 'int total = 0;', 'int skipped = 0;', 'String line = reader.readLine();', 'while (__A__) {', '    try {', '        total = total + __B__;', '    } catch (NumberFormatException e) {', '        skipped = skipped + 1;', '    }', '    line = __C__;', '}', 'reader.close();', 'System.out.println(total + " " + skipped);']
  };
  var CODE = K.listings('B2.5.1', PY, JV, { py: { lines_for: 'py_for' }, jv: { lines_for: 'jv_scanner' } });

  var END_TOO51 = 'The line end is a character of the file too. Write it as `\\n`.';
  var W_FIRST51 = 'Opening with `"w"` empties the file first, so only the new count is in it.';
  var SLASH51 = 'A line end is written with a backslash: `\\n`.';
  var EMPTY51 = ['empty', 'nothing', '""', "''"];
  var WORKED51 = 'The worked program, as the first page prints it';
  function nl51(s) { return s + '\\n'; }                       // text as the page writes it, with \n for its line end
  function digits51(n) { return String(n).length; }
  function times51(k) { return k === 1 ? 'once' : k === 2 ? 'twice' : ['three', 'four', 'five', 'six', 'seven'][k - 3] + ' times'; }
  function rep51(s, k) { var out = ''; while (k-- > 0) out += s; return out; }

  var STARTS51 = [0, 7, 8, 18, 19, 41, 98, 108, 189, 199, 365, 998, 999, 2026, 9998, 9999, 12345, 99998];   // not the counts of the page: 9, 99 and 1402
  kind('B2.5.1', {
    id: 'count', q: 1, land: 1, form: 'Predict', tag: 'the count', keeps: 'the lines of the program', list: STARTS51,
    make: function (r, n) {
      var a = n + 1, b = n + 2, c0 = digits51(n) + 1, ca = digits51(a) + 1, cb = digits51(b) + 1;
      var first = 'The bot turns the text into a number first, then adds 1 to it.';
      var grows = function (c, was, morning) { return c !== was ? [was, 'For the characters: how many digits has the count on morning ' + morning + '? Add the line end.'] : null; };
      var files = sameWidth([
        words('after morning 1: the file holds', [nl51(a)], [[String(a), END_TOO51], [nl51(n) + nl51(a), W_FIRST51], [a + '/n', SLASH51], [nl51(n), 'The bot writes the new count back, with a line end.']], nl51(a)),
        words('after morning 2: the file holds', [nl51(b)], [[String(b), END_TOO51], [nl51(a) + nl51(b), W_FIRST51], [nl51(n) + nl51(a) + nl51(b), W_FIRST51], [b + '/n', SLASH51],
          [nl51(a), 'That was morning 1. On morning 2 the bot reads that count, adds 1 and writes the new one back.']], nl51(b))
      ]);
      return {
        spec: { start: n },
        stem: [P('On another laptop, `count.txt` holds `' + n + '` and a line end. The worked program runs on two mornings. Write `\\n` for a line end.'), CODE('count', { fold: WORKED51 })],
        parts: [
          part('The screen and the file', [
            [num('after morning 1: the screen shows `Good morning number`', a, [[n, 'The bot adds 1 to the count that it read, and prints the new count.'], [Number(n + '1'), first]]),
              files[0],
              num('after morning 1: characters in the file', ca, [grows(ca, c0, 1), [ca - 1, 'For the characters: the line end is one of them.'], [c0 + ca, W_FIRST51]])],
            [num('after morning 2: the screen shows `Good morning number`', b, [[a, 'That was morning 1. On morning 2 the bot reads the count that it wrote on morning 1.'], [Number(a + '1'), first], [n, 'The file changes every morning. What did morning 1 leave in it?']]),
              files[1],
              num('after morning 2: characters in the file', cb, [grows(cb, ca, 2), [cb - 1, 'For the characters: the line end is one of them.'], [ca + cb, W_FIRST51], [c0 + ca + cb, W_FIRST51]])]
          ], { show: [TABLE(['when', 'the screen shows', 'the file holds', 'characters in the file'], [
            ['at the start', 'nothing yet', '`' + nl51(n) + '`', String(c0)],
            ['after morning 1', '`Good morning number ' + a + '`', '`' + nl51(a) + '`', String(ca)],
            ['after morning 2', '`Good morning number ' + b + '`', '`' + nl51(b) + '`', String(cb)]], null, true)] }),
          part('On morning 2, the number of characters that `text` holds', [[
            num('in Python', ca, [[ca - 1, 'Python\'s `readline` gives the line end too.'], cb !== ca ? [cb, 'For Python: what did the bot write on morning 1? That is what it reads on morning 2.'] : null, c0 !== ca ? [c0, 'For Python: the file has changed since the start. What did morning 1 leave in it?'] : null]),
            num('in Java', ca - 1, [[ca, 'Java\'s `readLine` leaves the line end out.'], cb !== ca ? [cb - 1, 'For Java: what did the bot write on morning 1? `readLine` gives it without the line end.'] : null, c0 !== ca ? [c0 - 1, 'For Java: the file has changed since the start. What did morning 1 leave in it?'] : null])
          ]], { why: 'On morning 2 the file holds `' + a + '` and a line end. Python\'s `readline` gives the line end too, and Java\'s `readLine` leaves it out.' })
        ]
      };
    }
  });

  var NOTES51 = [];   // [what the note holds, what a program writes, the program that the fifth one follows, how many times it adds]. Not the page's ok and hi
  [['on', 'off'], ['up', 'down'], ['yes', 'no'], ['in', 'out'], ['red', 'blue'], ['one', 'two'], ['cat', 'dog'], ['am', 'pm']].forEach(function (p, i) {
    [0, 1, 2].forEach(function (j) { NOTES51.push([p[0], p[1], 1 + (i + j) % 4, 2 + (i + 2 * j) % 3]); });
  });
  kind('B2.5.1', {
    id: 'mode', q: 2, land: 1, form: 'Compare', tag: 'the mode', keeps: 'a note of one line', list: NOTES51,
    make: function (r, item) {
      var old = item[0], neu = item[1], p = item[2], k = item[3];
      var row = function (n, mode, writes) { return 'program ' + n + ': `"' + mode + '"`, ' + (writes ? 'then it writes `' + nl51(neu) + '`' : 'and it writes nothing'); };
      var emptied = 'Program 3: what does `"w"` do to the file at `open`, before anything is written?';
      var holds = sameWidth([
        words(row(1, 'w', true), [nl51(neu)], [[nl51(old) + nl51(neu), 'Program 1: what does `"w"` do to the old text at `open`?'], [neu, 'Program 1 writes `' + neu + '` and a line end. ' + SLASH51], [neu + '/n', SLASH51]], nl51(neu)),
        words(row(2, 'a', true), [nl51(old) + nl51(neu)], [[nl51(neu), 'Program 2: what does `"a"` do with the old text?'], [old + nl51(neu), 'Program 2: the old text ends with a line end.'],
          [nl51(neu) + nl51(old), 'Program 2: `"a"` writes after the end of the old text, not in front of it.'], [nl51(old) + neu, 'Program 2 writes a line end after `' + neu + '` as well.']], nl51(old) + nl51(neu)),
        words(row(3, 'w', false), EMPTY51, [[nl51(old), emptied], [old, emptied]], 'empty'),
        words(row(4, 'a', false), [nl51(old)], EMPTY51.map(function (e) { return [e, 'Program 4: what does `"a"` do with the old text?']; }).concat([[old, 'Program 4: the old text has a line end too. ' + SLASH51]]), nl51(old))
      ]);
      var before = [1, 2, 0, 1][p - 1], lines = before + 1, run = rep51(neu, k);
      var second = '`write` adds no line end by itself. Where does the second `' + neu + '` go?';
      var was = ['`' + neu + '`', '`' + old + '` and `' + neu + '`', '', '`' + old + '`'][p - 1];
      return {
        spec: { holds: old, writes: neu, after: p, times: k },
        stem: [
          P('`note.txt` holds `' + old + '` and a line end. Four programs each start from this file. Each one opens the file, writes or does not write, and closes it.'),
          TABLE(['program', 'it opens with', 'then it writes'], [['1', '`"w"`', '`' + nl51(neu) + '`'], ['2', '`"a"`', '`' + nl51(neu) + '`'], ['3', '`"w"`', 'nothing'], ['4', '`"a"`', 'nothing']]),
          P('Write `\\n` for a line end, and "empty" for a file with no characters.')
        ],
        parts: [
          part('What the file holds after each program', [[holds[0], holds[1]], [holds[2], holds[3]]], { show: [TABLE(['program', 'it opens with', 'then it writes', 'the file holds, afterwards'], [
            ['1', '`"w"`', '`' + nl51(neu) + '`', '`' + nl51(neu) + '`'], ['2', '`"a"`', '`' + nl51(neu) + '`', '`' + nl51(old) + nl51(neu) + '`'], ['3', '`"w"`', 'nothing', 'empty'], ['4', '`"a"`', 'nothing', '`' + nl51(old) + '`']])] }),
          part('After program ' + p + ', a fifth program adds `' + neu + '` ' + times51(k) + ', with no line end', [[
            num('lines in the file', lines, [
              [before + k, second],
              before ? [before, 'The text that program ' + p + ' left ends with a line end. Where does the new text start?'] : [0, 'Program ' + p + ' left the file empty. What does the fifth program add?'],
              [k, second],
              [lines + 1, 'Count the lines that program ' + p + ' left, and the line of the new text. No line comes after it.']
            ])
          ]], { why: before ? 'The file holds ' + was + ', and then `' + run + '` on one line.' : 'Program 3 left the file empty, so it holds one line: `' + run + '`.' })
        ]
      };
    }
  });

  var STUCK51 = [[6, 2], [6, 4], [29, 3], [29, 5], [99, 2], [99, 4], [250, 3], [250, 5], [999, 2], [999, 4], [1999, 3], [1999, 5], [2026, 2], [2026, 4], [4999, 3], [4999, 5]];   // [the count in the file, the mornings]. Not the page's 1402
  kind('B2.5.1', {
    id: 'append', q: 3, land: 1, form: 'Sabo', bug: true, tag: 'one letter', keeps: 'every other line', list: STUCK51,
    make: function (r, item) {
      var n = item[0], m = item[1], a = n + 1;
      var stuck = 'Which line of the file does the bot read every morning? Add 1 to that one.';
      var oldest = 'For the first line: `"a"` writes after the end, so the start of the file stays as it was.';
      return {
        spec: { start: n, mornings: m },
        stem: [
          P('The gecko changes one letter of the worked program again: the `"w"` becomes `"a"`. In Java it adds `, true` after the file\'s name. This time the file holds `' + n + '` and a line end, and the bot runs on ' + m + ' mornings.'),
          CODE('count', { fold: 'The worked program, after the gecko', edits: [['"w"', '"a"']], java: [['FileWriter("count.txt")', 'FileWriter("count.txt", true)']] })
        ],
        parts: [
          part('After the ' + m + ' mornings', [
            [num('lines in the file', m + 1, [[1, 'With `"a"` nothing is emptied. Each morning adds a line.'], [m, 'Each morning adds a line. What did the file hold before the first morning?']])],
            [num('the first line', n, [[a, oldest], [n + m, oldest]]),
              num('the last line', a, [[n + m, 'For the last line: ' + lower51(stuck)], [n + m - 1, 'For the last line: ' + lower51(stuck)], [n, 'For the last line: the bot adds 1 to the count that it read, and writes the new count after the end.']])]
          ], { why: 'The file holds `' + n + '`, and then `' + a + '` ' + times51(m) + '.' }),
          part('On morning ' + m, [[
            num('the screen shows `Good morning number`', a, [[n + m, stuck], [n + m - 1, stuck], [n, 'The bot still adds 1 to the line that it reads.']])
          ]], { why: 'The count is stuck at ' + a + ', and the file grows by one line a day.' }),
          part('The worked program with its `"w"`, on the same ' + m + ' mornings', [[
            num('on morning ' + m + ' the screen shows `Good morning number`', n + m, [[a, 'With `"w"` the file holds the newest count only, so the bot reads a new count every morning.'], [n + m + 1, 'Morning 1 shows one more than the file held. Each later morning adds 1.'], [n + m - 1, 'Morning 1 shows one more than the file held. Each later morning adds 1.']]),
            num('lines in the file afterwards', 1, [[m + 1, 'For the lines: what does `"w"` do to the old text at `open`?'], [m, 'For the lines: what does `"w"` do to the old text at `open`?']])
          ]], { why: 'With `"w"` the file always holds one line, the newest count. After ' + m + ' mornings that is `' + (n + m) + '`.' })
        ]
      };
    }
  });

  // ---- question 4: the loop on another chat
  function FILE(lines, cap) { var b = { t: 'code', lang: 'file', lines: lines }; if (cap) b.cap = cap; return b; }   // what a file holds, line by line. The numbers are those of its lines
  var GREET51 = 'Good morning';
  var CHAT51 = {   // messages of the block's chat. None is a line of the page
    once: ['Good morning everyone', 'Good morning! Rain again today', 'Good morning to all', 'Good morning from the lift'],
    twice: ['Good morning! Good morning! Good morning!', 'Good morning auntie! Good morning uncle!'],
    inside: ['Good mornings are back'],
    miss: ['good morning everyone', 'GOOD MORNING!', 'Good Morning all', 'Morning! Good to see the sun'],
    plain: ['Lift B is working again', 'Who left a trolley in the lift?', 'The juice machine has cups again', 'Found a key at the letterboxes']
  };
  var DOORS51 = ['#06-02', '#07-06', '#08-01', '#10-05', '#11-03', '#12-07', '#06-08', '#09-06'];   // other households of the block: no flat of this book, and not the #09-04 of the page
  var HOLDS51 = ['a line end: "\\n"', 'the empty text: ""', 'null: no text at all'];
  var BOOL51 = ['true', 'false'];
  function greets51(line) { return line.indexOf(GREET51) >= 0; }
  function greetings51(line) { return line.split(GREET51).length - 1; }                      // how often the greeting stands in the line
  function nearly51(line) { return /good/i.test(line) && /morning/i.test(line); }            // a greeting for a reader who does not mind the letters, the space or the order
  function wordly51(line) { return /Good morning(?![a-z])/.test(line); }                     // a greeting for a reader who wants it to end as a word
  function clock51(m) { return '0' + (6 + Math.floor(m / 60)) + ':' + (m % 60 < 10 ? '0' : '') + (m % 60); }
  function chat51(r) { // a chat of 3 to 5 lines: one blank line, a greeting, and a line that tests the reader
    var n = r.int(3, 5), tricky = r.pick(['twice', 'inside', 'miss', 'miss']), kinds = [tricky], pool = {}, k;
    if (tricky === 'miss') kinds.push('once');
    while (kinds.length < n - 1) kinds.push(r.pick(['once', 'plain', 'miss', 'plain', 'twice']));
    kinds = r.shuffle(kinds);
    for (k in CHAT51) pool[k] = r.shuffle(CHAT51[k]);
    var doors = r.sample(DOORS51, n - 1), minute = r.int(0, 4), blank = r.int(0, n - 1), lines = [], i = 0;
    kinds.forEach(function (kd) {
      var text = pool[kd].length ? pool[kd].pop() : pool.plain.pop();
      lines.push(clock51(minute) + ' ' + doors[i++] + ': ' + text);
      minute += r.int(1, 9);
    });
    lines.splice(blank, 0, '');
    return lines;
  }
  kind('B2.5.1', {
    id: 'greet', q: 4, land: 2, form: 'Trace', tag: 'the file', keeps: 'the loop that reads to the end', of: 36,
    make: function (r) {
      var lines = chat51(r), n = lines.length, blank = lines.indexOf('') + 1, count = 0, counts = [], rows = [];
      lines.forEach(function (line, i) {
        if (greets51(line)) count++;
        counts.push(count);
        rows.push([String(i + 1), line ? '`' + line + '`' : 'a blank line', 'true', String(count)]);
      });
      counts.push(count);
      rows.push([String(n + 1), 'no line is left', 'false', String(count)]);
      var total = count;
      var run = function (adds) { var c = 0, out = lines.map(function (line) { c += adds(line); return c; }); out.push(c); return out; };
      var often = run(greetings51), nearly = run(function (line) { return nearly51(line) ? 1 : 0; }), wordly = run(function (line) { return wordly51(line) ? 1 : 0; });
      var insideAt = lines.findIndex(function (line) { return greets51(line) && !wordly51(line); }) + 1;
      var twiceAt = lines.findIndex(function (line) { return greetings51(line) > 1; }) + 1, missAt = lines.findIndex(function (line) { return nearly51(line) && !greets51(line); }) + 1;
      var blankIsLine = 'The blank line: a blank line is a line too. Is the reader at the end of the file?';
      var atEnd = 'The last call: no line is left. Should the loop go on?';
      return {
        spec: { lines: lines },
        stem: [
          P('On another morning `chat.txt` holds these ' + n + ' lines, each with a line end. Line ' + blank + ' is blank. The program of question 4 runs on this file. Trace it as in question 4, with one row for each call of `readline`, which Java spells `readLine`. The count of a row is `count` after the `if` has looked at what that call met.'),
          FILE(lines, '`chat.txt`'),
          CODE('mornings', { fold: 'The program of question 4' })
        ],
        parts: [
          part('The calls, one after the other', [
            [seq('`count` of each row, from the first call to the last', counts, [
              twiceAt ? [often, 'Line ' + twiceAt + ' greets more than once, but the `if` asks only whether a greeting is in the line. It adds 1.'] : null,
              missAt ? [nearly, 'The test looks for `Good morning` exactly: a capital G, a small m and one space between the two words. Line ' + missAt + ' does not hold that.'] : null,
              insideAt ? [wordly, 'Line ' + insideAt + ' holds `Good morning` inside `Good mornings`. The test asks only whether these letters are in the line, so the line counts.'] : null,
              [[0].concat(counts.slice(0, n)), 'A row gives `count` after the `if` has looked at the line of that call, not before.'],
              [counts.slice(0, n), 'One more call finds the end of the file. That call has a row too.'],
              blank < n ? [counts.slice(0, blank), 'A blank line is a line, so the loop goes on after call ' + blank + '.'] : null,
              [counts.slice(0, blank - 1).concat(counts.slice(blank)), 'The blank line gets a call of its own: call ' + blank + '. The count stays as it is there.']
            ])],
            [pick('at the blank line: the loop\'s test', BOOL51, 'true', [['false', blankIsLine]]),
              pick('at the last call: the loop\'s test', BOOL51, 'false', [['true', atEnd]])]
          ], { show: [TABLE(['call', 'what it meets in the file', 'the loop\'s test', '`count`, afterwards'], rows, null, true)] }),
          part('What `line` holds', [
            [pick('in Python, at the blank line', HOLDS51, HOLDS51[0], [[HOLDS51[1], 'Python, the blank line: `""` is the sign for the end of the file. Which character does a blank line still hold?'], [HOLDS51[2], 'Python, the blank line: Python has no `null`. Which character does a blank line still hold?']]),
              pick('in Python, at the last call', HOLDS51, HOLDS51[1], [[HOLDS51[0], 'Python, the last call: that is what it gives for a blank line. Now no line is left, not even a blank one.'], [HOLDS51[2], 'Python, the last call: Python has no `null`. Its `readline` always gives a text.']])],
            [pick('in Java, at the blank line', HOLDS51, HOLDS51[1], [[HOLDS51[0], 'Java, the blank line: `readLine` leaves the line end out. What is left of a blank line?'], [HOLDS51[2], 'Java, the blank line: `null` is the sign for the end of the file. A blank line is a line.']]),
              pick('in Java, at the last call', HOLDS51, HOLDS51[2], [[HOLDS51[1], 'Java, the last call: that is what it gives for a blank line. Now no line is left.'], [HOLDS51[0], 'Java, the last call: `readLine` never gives a line end.']])]
          ], { why: 'Python: `"\\n"`, then `""`. Java: `""`, then `null`. The loop\'s test must tell a blank line from the end of the file.' }),
          part('The loop on this file', [[
            num('the body of the loop runs', n, [[n - 1, 'For the body: the blank line is a line too.'], [n + 1, 'For the body: does it run after the call that finds no line?'], [total, 'For the body: it runs for every line, with a greeting or without.']], { u: 'times' }),
            num('the program asks for a line', n + 1, [[n, 'For the calls: how does the program find out that no line is left?'], [n + 2, 'For the calls: one call for each line. How many more calls find the end?']], { u: 'times' })
          ]], { why: many(n, 'line', 'lines') + ', and one more call that finds the end.' })
        ]
      };
    }
  });

  // ---- question 5: the close, gone or in the wrong place
  var CLOSE51 = [];   // [what the gecko does, the count in the file]. Not the page's 1402
  [41, 365, 999, 2026, 9999, 120].forEach(function (n, i) { ['writer', 'reader', 'early'].forEach(function (what, j) { CLOSE51.push([what, n + j * (i + 1)]); }); });
  kind('B2.5.1', {
    id: 'close', q: 5, land: 2, form: 'Why like that?', tag: 'the close', keeps: 'the worked program and its file', list: CLOSE51,
    make: function (r, item) {
      var what = item[0], n = item[1], a = n + 1, b = n + 2, c0 = digits51(n) + 1, c1 = digits51(a) + 1;
      var py = PY.count.slice(), jv = JV.count.slice(), code = { t: 'code', lang: 'python', cap: 'The worked program, after the gecko' }, did, t;
      if (what === 'early') {
        t = py[5]; py[5] = py[6]; py[6] = t;
        t = jv[6]; jv[6] = jv[7]; jv[7] = t;
        code.mark = [6, 7];
        did = 'The gecko swaps two lines of the worked program: now `writer.close()` comes before the line that writes.';
      } else {
        py.splice(py.indexOf(what + '.close()'), 1);
        jv.splice(jv.indexOf(what + '.close();'), 1);
        did = 'The gecko deletes one line of the worked program: `' + what + '.close()`.';
      }
      code.lines = py;
      code.java = what === 'early' ? { lines: jv, mark: [7, 8] } : { lines: jv };
      var shows = ['Good morning number ' + a, 'Good morning number ' + n, 'an error and no greeting'];
      var next = ['prints the count ' + b, 'starts again from 1', 'stops with an error'];
      var noOne = 'No line of the program sets the count to 1.', end = 'For Python: the line end is a character too.';
      var screen, pyFile, jvFile, pyNext, jvNext, why1, why2;
      if (what === 'writer') {
        screen = pick('the screen shows', shows, shows[0], [[shows[1], 'The bot adds 1 to the count that it read, and prints the new count.'], [shows[2], 'Every line that is left runs without an error. The trouble is in the file, not on the screen.']]);
        pyFile = num('in Python, characters in the file afterwards', c1, [[0, 'On this laptop Python closed the file by itself when the program ended, so the count reached the file.'], [c1 - 1, end], c0 !== c1 ? [c0, 'For Python: the file holds the new count now. How many digits has it? Add the line end.'] : null]);
        jvFile = num('in Java, characters in the file afterwards', 0, [[c1, 'Java\'s writer still held the text in memory when the program ended. With no `close`, the text never reached the file.'], c0 !== c1 ? [c0, 'For Java: that was the old count. What did opening to write do to it?'] : null]);
        pyNext = pick('the Python program', next, next[0], [[next[2], 'Python: on this laptop it saved the count when the program ended. What does the next morning read?'], [next[1], noOne]]);
        jvNext = pick('the Java program', next, next[2], [[next[0], 'Java: the count ' + a + ' never reached the file. What does `readLine` give from that file?'], [next[1], noOne + ' Java tries to turn what it read into a number. What did it read?']]);
        why1 = 'Opening to write empties the file at once. `write` hands the text to the writer, and the writer sends it to the file when it is closed. On this laptop Python closed the file by itself at the end. Java did not.';
        why2 = 'Java reads an empty file: `readLine` gives `null`, and `null` cannot be turned into a number. Python\'s own tutorial warns not to count on the closing that saved its count.';
      } else if (what === 'reader') {
        screen = pick('the screen shows', shows, shows[0], [[shows[1], 'The bot adds 1 to the count that it read, and prints the new count.'], [shows[2], 'Every line that is left runs. A reader that stays open stops nothing here.']]);
        pyFile = num('in Python, characters in the file afterwards', c1, [[0, 'The writer is closed, so its text reached the file. The line that is gone closed the reader, and a reader holds no text to save.'], [c1 - 1, end]]);
        jvFile = num('in Java, characters in the file afterwards', c1, [[0, 'In Java too the writer is closed, so its text reached the file. Only the reader stays open.'], [c1 - 1, 'For Java: the line end is a character too.']]);
        pyNext = pick('the Python program', next, next[0], [[next[2], 'Python: the writer was closed. What does its file hold for the next morning?'], [next[1], noOne]]);
        jvNext = pick('the Java program', next, next[0], [[next[2], 'Java: the writer was closed. What does its file hold for the next morning?'], [next[1], noOne + ' What does Java read, and what does it add?']]);
        why1 = 'The text of a writer waits in memory until `close`. A reader has nothing that waits, so the count is saved in both languages.';
        why2 = 'The program works without `reader.close()`. Close a reader anyway: closing frees what the system keeps for an open file.';
      } else {
        screen = pick('the screen shows', shows, shows[2], [[shows[0], 'The line that prints is the last one. Can the line that writes run with a closed writer?'], [shows[1], 'Can the line that writes run with a closed writer?']]);
        pyFile = num('in Python, characters in the file afterwards', 0, [[c1, 'For Python: the writer is closed before it is given the text. Does the text reach the file?'], c0 !== c1 ? [c0, 'For Python: that was the old count. What did opening to write do to it, before the error?'] : null]);
        jvFile = num('in Java, characters in the file afterwards', 0, [[c1, 'For Java: the writer is closed before it is given the text. Does the text reach the file?'], c0 !== c1 ? [c0, 'For Java: that was the old count. What did opening to write do to it, before the exception?'] : null]);
        pyNext = pick('the Python program', next, next[2], [[next[0], 'Python: what does `readline` give from that file? Can it be turned into a number?'], [next[1], noOne + ' Python tries to turn what it read into a number. What did it read?']]);
        jvNext = pick('the Java program', next, next[2], [[next[0], 'Java: what does `readLine` give from that file? Can it be turned into a number?'], [next[1], noOne + ' Java tries to turn what it read into a number. What did it read?']]);
        why1 = 'A closed writer cannot write: Python raises a `ValueError` and Java throws an `IOException`. By then the file is empty, because opening to write emptied it.';
        why2 = 'The count is lost in both languages. The next morning has nothing to read.';
      }
      return {
        spec: { gecko: what, start: n },
        stem: [P('On another laptop `count.txt` holds `' + n + '` and a line end. ' + did + ' The program runs this morning, and again on the next morning.'), code],
        parts: [
          part('This morning', [[screen], [pyFile, jvFile]], { why: why1 }),
          part('On the next morning', [[pyNext, jvNext]], { why: why2 })
        ]
      };
    }
  });

  // ---- question 6: more steps, and whether each runs
  var RUNS51 = ['it runs', 'it stops'];
  var NOT_THERE51 = 'A file that is opened to write or to add is made when it is not there. It starts empty.';
  var STEPS51 = {   // Python and Java agree on every step here: each was run in both. page: a row of the page's own table
    'read-missing': { say: 'opening, to read, a file that is not there', note: 'It stops: there is nothing to read.', hint: 'There is nothing to read, so both languages stop with an exception.', page: true,
      names: ['FileNotFoundError', 'FileNotFoundException'] },
    'add-missing': { say: 'opening, to add, a file that is not there', runs: true, note: 'It runs, and makes an empty file.', hint: NOT_THERE51, page: true },
    'write-missing': { say: 'opening, to write, a file that is not there', runs: true, note: 'It runs, and makes an empty file.', hint: NOT_THERE51 },
    'read-at-end': { say: 'reading a line when the place mark is at the end of the file', runs: true, note: 'It runs: the reader gives `""` in Python and `null` in Java.',
      hint: 'Reading at the end is no error. The reader gives `""` in Python and `null` in Java, and that is how a loop knows when to stop.', page: true },
    'read-empty': { say: 'reading a line from a file that is empty', runs: true, note: 'It runs: the end is reached at once, so the reader gives `""` in Python and `null` in Java.',
      hint: 'Reading from an empty file is no error. The reader gives the sign for the end at once.' },
    'read-closed': { say: 'reading a line from a reader that has been closed', note: 'It stops: `ValueError` in Python, `IOException` in Java.', hint: 'A closed reader cannot read. Python raises a `ValueError` and Java throws an `IOException`.', page: true },
    'write-closed': { say: 'writing with a writer that has been closed', note: 'It stops: `ValueError` in Python, `IOException` in Java.', hint: 'A closed writer cannot write. Python raises a `ValueError` and Java throws an `IOException`.' },
    'open-w-full': { say: 'opening, with `"w"`, a file that holds a year of chat', runs: true, note: 'It runs. That is the danger: nothing warns, and the file is empty.', hint: 'Nothing stops it and nothing warns. That is the danger.', page: true },
    'open-a-full': { say: 'opening, with `"a"`, a file that holds a year of chat', runs: true, note: 'It runs, and the year of chat stays. New text would go after its end.', hint: 'Opening to add empties nothing and stops nothing. The year of chat stays.' },
    'open-r-empty': { say: 'opening, to read, a file that is empty', runs: true, note: 'It runs. An empty file is still a file.', hint: 'An empty file is there, so it can be opened. Only a file that is not there stops the program.' },
    'close-twice': { say: 'closing a reader that is closed already', runs: true, note: 'It runs. Closing again does nothing.', hint: 'Closing a reader again does nothing, in Python and in Java. Nothing stops.' },
    'int-blank': { say: 'turning a blank line into a whole number', note: 'It stops: `ValueError` in Python, `NumberFormatException` in Java.', hint: 'A blank line holds no digits, so it cannot be turned into a number. Both languages stop with an exception.',
      names: ['ValueError', 'NumberFormatException'] },
    'int-word': { say: 'turning the line `ten` into a whole number', note: 'It stops: `ValueError` in Python, `NumberFormatException` in Java.', hint: 'The word `ten` is not written in digits, so it cannot be turned into a number. Both languages stop with an exception.',
      names: ['ValueError', 'NumberFormatException'] }
  };
  var GOES51 = [['add-missing', 'write-missing'], ['read-at-end', 'read-empty'], ['open-w-full', 'open-a-full'], ['open-r-empty'], ['close-twice']];   // at most one of each pair of look-alikes
  var NAMED51 = [['read-missing'], ['int-blank', 'int-word']];   // the steps whose exception a learner should name
  var ASKS51 = { 'read-missing': 'A program opens, to read, a file that is not there', 'int-blank': 'A program turns a blank line into a whole number', 'int-word': 'A program turns the line `ten` into a whole number' };
  function steps51(r) { // five steps: one to three of them stop, and at least three are not rows of the page
    for (;;) {
      var named = r.pick([NAMED51[0], NAMED51[1], []]), stops = r.sample(['read-closed', 'write-closed'], r.int(named.length ? 0 : 1, 2));
      if (named.length) stops.push(r.pick(named));
      var runs = r.sample(GOES51, 5 - stops.length).map(function (pair) { return r.pick(pair); }), all = r.shuffle(stops.concat(runs));
      if (all.filter(function (id) { return !STEPS51[id].page; }).length >= 3) return all;
    }
  }
  function lower51(s) { return s.charAt(0).toLowerCase() + s.slice(1); }
  var MISSING51 = [['ioexception', 'That is its family in Java. This one has a name of its own, which says what is missing.'], ['oserror', 'That is its family in Python. This one has a name of its own, which says what is missing.'],
    ['ioerror', 'That is an older name for its family in Python. This one has a name of its own, which says what is missing.'], ['valueerror', 'A `ValueError` is for a value that cannot be used, such as text that spells no number. Here a file is missing.'],
    ['filenotfound', 'Nearly. The name ends in `Error` in Python and in `Exception` in Java.'], ['nosuchfileexception', 'That one comes from another Java class, `Files`. A `FileReader` throws a `FileNotFoundException`.']];
  var NO_NUMBER51 = [['typeerror', 'A `TypeError` is for a value of the wrong type. Here the type is right, text, but the text spells no number.'], ['numberformaterror', 'Nearly. Python names it `ValueError`, and Java `NumberFormatException`.'],
    ['valueexception', 'Nearly. Python names it `ValueError`, and Java `NumberFormatException`.'], ['filenotfounderror', 'The file is there, and the line was read. What fails is turning the text into a number.'],
    ['filenotfoundexception', 'The file is there, and the line was read. What fails is turning the text into a number.'], ['exception', 'That is the family of them all. This one has a name of its own.'],
    ['numberformat', 'Nearly. In Java the name ends in `Exception`: `NumberFormatException`.'], ['inputmismatchexception', 'That one comes from a `Scanner`. `Integer.parseInt` throws a `NumberFormatException`.']];
  kind('B2.5.1', {
    id: 'steps', q: 6, land: 2, form: 'Can or not?', tag: 'the step, and whether the file is there', keeps: 'one small step at a time', of: 40,
    make: function (r) {
      var ids = steps51(r), old = r.pick([12, 30, 52, 365]), writes = r.int(0, 3);
      // the second part opens a full file, so it takes the mode that no row asks about: it must not say that such a row runs
      var mode = ids.indexOf('open-w-full') >= 0 ? 'a' : ids.indexOf('open-a-full') >= 0 ? 'w' : r.pick(['w', 'a']);
      // the exception to name belongs to a step that is no row here, so that the last part says nothing about a row
      var free = NAMED51.filter(function (pair) { return !pair.some(function (id) { return ids.indexOf(id) >= 0; }); }), ask = r.pick(r.pick(free)), names = STEPS51[ask].names;
      var ticks = ids.map(function (id, i) { var s = STEPS51[id]; return pick('row ' + (i + 1) + ': ' + s.say, RUNS51, RUNS51[s.runs ? 0 : 1], [[RUNS51[s.runs ? 1 : 0], 'Row ' + (i + 1) + ': ' + lower51(s.hint)]]); });
      var left = mode === 'w' ? writes : old + writes, lines = many(old, 'line', 'lines');
      var wrong = mode === 'w'
        ? [[old + writes, 'What does `"w"` do to a file at `open`, whatever it holds?'], [old, 'What does `"w"` do to a file at `open`, whatever it holds?'],
          writes ? [0, 'The file is emptied when it is opened. What does the program do after that?'] : null]
        : [[writes, 'What does `"a"` do with the old lines?'], writes ? [old, 'The program writes as well. Where do the new lines go?'] : null];
      return {
        spec: { steps: ids, name: ask, file: { lines: old, mode: mode, writes: writes } },
        stem: [P('Each row is one step of a program. Python and Java agree on every row.')],
        parts: [
          part('Does each step run, or does it stop with an error?', [ticks.slice(0, 3), ticks.slice(3)], { show: [TABLE(['row', 'the step', 'what happens'], ids.map(function (id, i) { return [String(i + 1), STEPS51[id].say, STEPS51[id].note]; }))] }),
          part('A file holds ' + lines + '. A program opens it with `"' + mode + '"`, writes ' + (writes ? many(writes, 'line', 'lines') : 'nothing') + ' and closes it', [[num('lines in the file afterwards', left, wrong)]],
            { why: mode === 'w' ? '`"w"` empties the file first, so it holds only what is written afterwards.' : '`"a"` keeps the ' + lines + ' and writes after them.' }),
          part(ASKS51[ask] + '. The exception, in your language', [sameWidth([words('its name', names, ask === 'read-missing' ? MISSING51 : NO_NUMBER51, names[0] + ' (Python) or ' + names[1] + ' (Java)')])])
        ]
      };
    }
  });

  // ---- question 7: the three loops on files of other shapes
  var SHAPES51 = ['W\n\nW\n', 'W\nW\nW', 'W\nW\n\n', '\nW\nW\n', 'W\n\n\nW\n', 'W\n\nW', '\n\n\n', 'W', '', 'W\nW\n\nW', '\n', 'W\nW\nW\nW\n', '\nW\n\nW\n', 'W\n\n', 'W\nW', '\n\n'];   // W: a word. The last line may have no line end
  var LOOP51 = ['runs once and stops', 'never ends', 'never starts'];
  kind('B2.5.1', {
    id: 'loops', q: 7, land: 3, form: 'Like that also can?', tag: 'the loop', keeps: 'a visit to every line', list: SHAPES51,
    make: function (r, shape) {
      var pool = r.shuffle(['hi', 'ok', 'yes', 'no', 'bye', 'wait']), text = shape.replace(/W/g, function () { return pool.pop(); });
      var open = text !== '' && text.charAt(text.length - 1) !== '\n';             // the last line has no line end
      var lines = text === '' ? [] : (open ? text : text.slice(0, -1)).split('\n'), n = lines.length;
      var ends = text.split('\n').length - 1, filled = lines.filter(function (l) { return l !== ''; }).length, shown = text.replace(/\n/g, '\\n');
      var named = lines.map(function (l) { return l ? '`' + l + '`' : 'a blank line'; }), tell;
      if (!n) tell = 'No characters, so no lines. Both loops end before their first round.';
      else if (n > 1 && !filled) tell = 'The file holds ' + n + ' lines, ' + (n === 2 ? 'both' : 'all') + ' blank.';
      else tell = 'The file holds ' + many(n, 'line', 'lines') + ': ' + (n === 1 ? named[0] : named.slice(0, -1).join(', ') + ' and ' + named[n - 1]) + '.' + (open ? ' The last line has no line end, but it is still a line.' : '');
      var first = lines[0] === '' ? 'Question 4: the read before the loop gives the first line, a blank one. Is that the sign for the end?'
        : 'Question 4: the read before the loop is still there. What does the test say in the first round?';
      var whileLoop = n ? pick('question 4, without the reading line in its loop: the loop', LOOP51, LOOP51[1], [[LOOP51[0], 'Question 4: nothing changes `line` inside the loop now. What does the test say in the second round?'], [LOOP51[2], first]])
        : pick('question 4, without the reading line in its loop: the loop', LOOP51, LOOP51[2], [[LOOP51[1], 'Question 4: the file is empty, so the read before the loop gives the sign for the end. What does the test say then?'], [LOOP51[0], 'Question 4: the file is empty. What does the test say before the first round?']]);
      var scanLoop = n ? pick('Java\'s `Scanner` loop, without `reader.nextLine()`: the loop', LOOP51, LOOP51[1], [[LOOP51[0], 'The `Scanner` loop: without `nextLine` the reader never moves on. What does `hasNextLine` say in the second round?'], [LOOP51[2], 'The `Scanner` loop: the file holds a line. What does `hasNextLine` say in the first round?']])
        : pick('Java\'s `Scanner` loop, without `reader.nextLine()`: the loop', LOOP51, LOOP51[2], [[LOOP51[1], 'The `Scanner` loop: the file is empty. What does `hasNextLine` say before the first round?'], [LOOP51[0], 'The `Scanner` loop: no line is in the file. What does `hasNextLine` say before the first round?']]);
      return {
        spec: { text: text },
        stem: [
          P((n || text ? '`chat.txt` holds these characters, where `\\n` is one line end: `' + shown + '`.' : '`chat.txt` is empty: it holds no characters.') + ' The two programs of question 7 run on this file. So does the program of question 4.'),
          CODE('lines_for', { fold: 'The two programs of question 7' }),
          CODE('mornings', { fold: 'The program of question 4' })
        ],
        parts: [
          part('The two programs of question 7', [[num('each of them prints', n, [
            open ? [ends, 'The text after the last line end is a line too, although no line end follows it.'] : null,
            !open && n ? [n + 1, 'A line end ends a line. Nothing comes after the last one, so no line starts there.'] : null,
            !n ? [1, 'The file holds no characters. Does it hold a line?'] : null,
            filled !== n ? [filled, 'A blank line is a line, and both loops visit it.'] : null
          ])]], { why: tell }),
          part('The program of question 4', [[num('the number of times that it asks for a line', n + 1, n ? [[n, 'How does the program find out that no line is left?'], [n + 2, 'One call for each line. How many more calls find the end?']] : [[0, 'The read before the loop is a call too.'], [2, 'What does the first call find in an empty file?']])]],
            { why: n ? 'Once for each line, and once more to find the end.' : 'One call, which finds the end at once.' }),
          part('Each loop loses the line that reads', [[whileLoop, scanLoop]],
            { why: n ? 'Neither loop moves on without its reading line, so each test stays true for ever. Python\'s `for` has no such line to lose: it takes the next line by itself.'
              : 'On an empty file each test is false the first time, so the missing line is never needed. The mistake hides until the file has a line.' })
        ]
      };
    }
  });

  // ---- question 8: the same program on another file of amounts
  var AMOUNTS51 = [2, 6, 8, 10, 12, 16, 20, 28, 50, 88];
  var NOT_WHOLE51 = [['$5', 5, 'the sign in front is no digit'], ['$12', 12, 'the sign in front is no digit'], ['six', null, 'a word is no number for `int`'], ['two', null, 'a word is no number for `int`'], ['6.50', 6.5, 'a point is not part of a whole number'],
    ['8 dollars', 8, 'the word after the number is not part of a number'], ['1,000', 1000, 'a comma is not part of a number'], ['2x', 2, 'the letter is not part of a number']];   // [the line, the number that a kind reader sees in it, why the program cannot use it]. Python and Java refuse each one
  function gapped51(lines) { return lines.map(function (l) { return l.replace(/__([A-C])__/g, '[gap $1]'); }); }
  function packets51(r) { // five to seven lines: amounts, one blank line with an amount after it, and one or two more lines that are no whole numbers
    for (;;) {
      var n = r.int(5, 7), bad = r.sample(NOT_WHOLE51, r.int(1, 2)), good = r.sample(AMOUNTS51, n - 1 - bad.length);
      var lines = r.shuffle(bad.map(function (b) { return b[0]; }).concat(good.map(String), ['']));
      var at = lines.indexOf('');
      if (at > 0 && lines.slice(at + 1).some(function (l) { return /^\d+$/.test(l); }) && lines.slice(0, at).some(function (l) { return /^\d+$/.test(l); })) return lines;
    }
  }
  kind('B2.5.1', {
    id: 'amounts', q: 8, land: 3, form: 'Zhng it', tag: 'the lines', keeps: 'a read before and in the loop', of: 40,
    make: function (r) {
      var lines = packets51(r), n = lines.length, blank = lines.indexOf('') + 1, total = 0, before = 0, skipped = [], added = [], why = {};
      NOT_WHOLE51.forEach(function (b) { why[b[0]] = b; });
      lines.forEach(function (l, i) {
        if (!/^\d+$/.test(l)) { skipped.push(i + 1); return; }
        total += Number(l);
        added.push(i + 1);
        if (i + 1 < blank) before += Number(l);
      });
      var seen = skipped.filter(function (k) { return k !== blank && why[lines[k - 1]][1] != null; });   // the skipped lines in which a reader sees a number
      var no = function (k) { var b = why[lines[k - 1]]; return 'Line ' + k + ' holds `' + b[0] + '`, and ' + b[2] + '. Can it be turned into a whole number?'; };
      var kindly = total + sum(seen.map(function (k) { return why[lines[k - 1]][1]; }));
      var blankToo = 'Can a blank line be turned into a number?';
      return {
        spec: { lines: lines },
        stem: [
          P('`packet.txt` now holds these ' + n + ' lines, each with a line end. Line ' + blank + ' is blank. The program of question 8 runs on this file, with its three gaps filled correctly. It prints its total, and the number of lines skipped.'),
          FILE(lines, '`packet.txt`'),
          { t: 'code', lang: 'python', lines: gapped51(PY.packets), java: { lines: gapped51(JV.packets) }, fold: 'The program of question 8, with its three gaps' }
        ],
        parts: [
          part('What the program prints', [[
            num('the total', total, seen.map(function (k) { return [total + why[lines[k - 1]][1], no(k)]; }).concat([seen.length > 1 ? [kindly, no(seen[0])] : null,
              [before, 'The loop does not stop at the blank line. It goes on to the lines after it.']])),
            num('the number of lines skipped', skipped.length, [[skipped.length - 1, blankToo], [skipped.length + 1, 'The call at the end of the file gives the sign for the end, and the loop stops. Nothing is skipped there.'],
              [added.length, 'That is the number of lines that are added. Count the lines that are no whole numbers.']])
          ]], { show: [TABLE(['line', 'what it holds', 'the program'], lines.map(function (l, i) { return [String(i + 1), l ? '`' + l + '`' : 'a blank line', /^\d+$/.test(l) ? 'adds it' : 'skips it']; }))],
            why: added.map(function (k) { return lines[k - 1]; }).join(' + ') + ' = ' + total + '.' }),
          part('The lines that it skips', [[seq('their line numbers, in order', skipped, [[skipped.filter(function (k) { return k !== blank; }), blankToo], [added, 'Those lines are whole numbers. They are added, not skipped.'],
            [skipped.map(function (k) { return k - 1; }), 'The first line of a file is line 1.']])]],
            { why: 'None of these lines can be turned into a whole number, so each raises the exception that the loop catches.' }),
          part('The calls', [[num('the program asks for a line', n + 1, [[n, 'How does the program find out that no line is left?'], [added.length + 1, 'A skipped line was asked for and read as well.'], [n + 2, 'One call for each line. How many more calls find the end?']], { u: 'times' })]],
            { why: 'Once for each of the ' + n + ' lines, and once more to find the end.' })
        ]
      };
    }
  });

  // ---- question 9: from the size of the file back to the mornings
  var GROW51 = [   // [the count at the start, how many characters more, three lengths of time]. Not the page's 1402
    [7, 1, ['3 days', '3 weeks', '3 months']], [41, 2, ['3 months', '3 years', '30 years']], [365, 1, ['2 months', '2 years', '20 years']], [88, 1, ['2 days', '2 weeks', '2 months']],
    [2026, 1, ['2 years', '20 years', '200 years']], [999, 1, ['1 day', '1 week', '1 month']], [7, 2, ['3 days', '3 weeks', '3 months']], [365, 2, ['3 years', '30 years', '300 years']],
    [41, 1, ['2 weeks', '2 months', '2 years']], [500, 1, ['1 month', '1 year', '10 years']], [2026, 2, ['3 years', '30 years', '300 years']], [70, 2, ['3 weeks', '3 months', '3 years']],
    [5000, 1, ['1 year', '10 years', '100 years']], [990, 2, ['2 years', '25 years', '250 years']], [940, 1, ['2 days', '2 weeks', '2 months']], [9000, 1, ['3 months', '3 years', '30 years']]
  ];
  var DAYS51 = { day: 1, week: 7, month: 365.25 / 12, year: 365.25 };
  function days51(option) { var p = option.split(' '); return Number(p[0]) * DAYS51[p[1].replace(/s$/, '')]; }   // "3 weeks" in days
  function span51(option) { // "3 weeks are 21 mornings."
    var p = option.split(' '), exact = /^(day|week)s?$/.test(p[1]), d = Math.round(days51(option));
    return option + (p[0] === '1' ? ' is ' : ' are ') + (exact ? '' : 'about ') + many(d, 'morning', 'mornings') + '.';
  }
  function about51(m) { // 959 mornings, as a length of time
    var one = function (x) { var v = Math.round(x * 10) / 10; return v >= 100 ? nf(Math.round(v)) : String(v); };
    if (m < 28) return many(m, 'day', 'days');
    return m < 330 ? 'about ' + one(m / DAYS51.month) + ' months' : 'about ' + one(m / DAYS51.year) + ' years';
  }
  kind('B2.5.1', {
    id: 'digits', q: 9, land: 3, form: 'Gostan', tag: 'the direction', keeps: 'the worked program', list: GROW51,
    make: function (r, item) {
      var start = item[0], more = item[1], options = item[2], d = digits51(start), c = d + 1, target = Math.pow(10, d + more - 1), m = target - start;
      var gap = function (o) { return Math.abs(Math.log(m / days51(o))); }, right = options.slice().sort(function (x, y) { return gap(x) - gap(y); })[0];
      var from = 'Each morning adds 1. Take ' + start + ' away from your count of part (a).';
      return {
        spec: { start: start, more: more, options: options },
        stem: [P('On another laptop the file holds `' + start + '` and a line end: ' + c + ' characters. Later the file holds ' + (c + more) + ' characters for the first time.'), CODE('count', { fold: WORKED51 })],
        parts: [
          part('The file holds ' + (c + more) + ' characters for the first time', [[num('the count in the file', target, [
            [target - 1, '`' + (target - 1) + '` and a line end are ' + (c + more - 1) + ' characters, one too few.'],
            [target * 10, 'That count has ' + (d + more + 1) + ' digits. With its line end the file would hold ' + (c + more + 1) + ' characters.'],
            start + 1 < target - 1 ? [start + 1, '`' + (start + 1) + '` and a line end are still ' + c + ' characters.'] : null,
            more > 1 ? [target / 10, '`' + (target / 10) + '` and a line end are ' + (c + 1) + ' characters. The file must grow by ' + more + ' characters.'] : null
          ])]], { why: many(d + more, 'digit', 'digits') + ' and a line end. ' + target + ' is the first count that needs them.' }),
          part('Starting from the file with `' + start + '`', [[num('mornings on which the bot has run', m, [[m + 1, from], m > 1 ? [m - 1, from] : null, [target, 'The file started at ' + start + ', not at 0.'],
            m > 100 && m % 100 ? [Math.round(m / 100) * 100, 'Work it out exactly: take ' + start + ' away from your count of part (a).'] : null])]], { why: target + ' \u2212 ' + start + ' = ' + m + '.' }),
          part('At one greeting a day', [[pick('nearer to', options, right, options.filter(function (o) { return o !== right; }).map(function (o) { return [o, span51(o)]; }))]],
            { why: (m === 1 ? 'One morning is 1 day: the file grows on the very next morning.' : nf(m) + ' mornings are ' + about51(m) + '.') })
        ]
      };
    }
  });

  // ---- question 10: other sentences, as lines of code
  var FILES51 = ['scores.txt', 'log.txt', 'menu.txt', 'diary.txt', 'orders.txt', 'visits.txt'];   // none is a file of the pages
  var NUMBERS51 = ['total', 'tally', 'points', 'steps'], TEXTS51 = ['row', 'entry', 'message', 'first'];   // no name is a file's name without its ending
  function quotes51(code) { return code.indexOf('"') < 0 ? [code] : [code, code.replace(/"/g, "'")]; }   // a line of Python: with double quotes, and with single ones
  var SEMI51 = 'A line of Java ends with a semicolon.';
  function java51(code, type) { return type ? [code, type + ' ' + code] : [code]; }   // a line of Java, also with the type in front
  function with51(f, mode, who) { return quotes51('with open("' + f + '"' + (mode ? ', "' + mode + '"' : '') + ') as ' + who + ':'); }   // Python's way that closes the file by itself
  function try51(code, type) { return ['try (' + type + ' ' + code.slice(0, -1) + ') {']; }   // and Java's
  function bare51(code, type) { return java51(code, type).map(function (c) { return [c.slice(0, -1), SEMI51]; }); }   // the same lines without their semicolon
  function either51(wrong) { var out = []; wrong.forEach(function (w) { quotes51(w[0]).forEach(function (c) { out.push([c, w[1]]); }); }); return out; }   // a trap is met in either kind of quotes
  var SAY51 = {   // each sentence: its words, the Python, the Java, and the lines that go wrong. Capital letters count, so every line is spelt as its language wants it
    openRead: function (f) {
      var py = 'reader = open("' + f + '", "r")', jv = 'reader = new BufferedReader(new FileReader("' + f + '"));';
      return { say: 'open `' + f + '` to read', py: py, jv: jv, forms: quotes51(py).concat(quotes51('reader = open("' + f + '")'), with51(f, 'r', 'reader'), with51(f, '', 'reader'), java51(jv, 'BufferedReader'), try51(jv, 'BufferedReader')), wrong: [
        ['reader = open("' + f + '", "w")', '`"w"` opens the file to write, and empties it. Which mode reads?'], ['reader = open("' + f + '", "a")', '`"a"` opens the file to add at its end. Which mode reads?'],
        ['open("' + f + '", "r")', 'Keep what `open` gives in `reader`. Without a name, nothing can read from the file.'], ['writer = open("' + f + '", "r")', 'A file that is opened to read is read from. Keep it in `reader`.'],
        ['reader = open(' + f + ', "r")', 'The name of the file is text, so it needs its quotes.'], ['reader = open("' + f + '", r)', 'The mode is text, so it needs its quotes: `"r"`.'],
        ['reader = new FileReader("' + f + '");', 'A `FileReader` has no `readLine`. The worked program wraps it in a reader that has one.'],
        ['reader = new Scanner(new File("' + f + '"));', 'That is the reader of question 7. Here the reader is a `BufferedReader`, as in the worked program.']].concat(bare51(jv, 'BufferedReader')) };
    },
    openWrite: function (f) {
      var py = 'writer = open("' + f + '", "w")', jv = 'writer = new FileWriter("' + f + '");', jf = 'writer = new FileWriter("' + f + '", false);';
      return { say: 'open `' + f + '` to write, so that it starts empty', py: py, jv: jv, forms: quotes51(py).concat(with51(f, 'w', 'writer'), java51(jv, 'FileWriter'), java51(jf, 'FileWriter'), try51(jv, 'FileWriter')), wrong: [
        ['writer = open("' + f + '", "a")', '`"a"` keeps the old text. Which mode empties the file first?'], ['writer = new FileWriter("' + f + '", true);', 'With `, true` the old text is kept. For a file that starts empty, leave it out.'],
        ['open("' + f + '", "w")', 'Keep what `open` gives in `writer`. Without a name, nothing can write to the file.'], ['writer = open("' + f + '", "r")', '`"r"` opens the file to read. Which mode empties it and writes?'],
        ['reader = open("' + f + '", "w")', 'A file that is opened to write is written to. Keep it in `writer`.'], ['writer = open(' + f + ', "w")', 'The name of the file is text, so it needs its quotes.'],
        ['writer = open("' + f + '", w)', 'The mode is text, so it needs its quotes: `"w"`.'], ['writer = open("' + f + '")', 'Without a mode, `open` opens the file to read. Which mode empties it and writes?']].concat(bare51(jv, 'FileWriter'), bare51(jf, 'FileWriter')) };
    },
    openAdd: function (f) {
      var py = 'writer = open("' + f + '", "a")', jv = 'writer = new FileWriter("' + f + '", true);';
      return { say: 'open `' + f + '` to add at its end', py: py, jv: jv, forms: quotes51(py).concat(with51(f, 'a', 'writer'), java51(jv, 'FileWriter'), try51(jv, 'FileWriter')), wrong: [
        ['writer = open("' + f + '", "w")', '`"w"` empties the file. Which mode writes after the end?'], ['writer = new FileWriter("' + f + '");', 'That empties the file. To add at its end, `FileWriter` takes a second value.'],
        ['open("' + f + '", "a")', 'Keep what `open` gives in `writer`. Without a name, nothing can write to the file.'], ['writer = open("' + f + '", "r")', '`"r"` opens the file to read. Which mode writes after the end?'],
        ['reader = open("' + f + '", "a")', 'A file that is opened to add is written to. Keep it in `writer`.'], ['writer = open(' + f + ', "a")', 'The name of the file is text, so it needs its quotes.'],
        ['writer = open("' + f + '", a)', 'The mode is text, so it needs its quotes: `"a"`.'], ['writer = open("' + f + '", "a+")', 'That opens the file to add and to read as well. The sentence asks only to add: `"a"`.']].concat(bare51(jv, 'FileWriter')) };
    },
    read: function (f, v) {
      var py = v + ' = reader.readline()', jv = v + ' = reader.readLine();', small = 'Java spells this call `readLine`, with a capital L.';
      return { say: 'read the next line into `' + v + '`', py: py, jv: jv, forms: [py, py + '.strip()', py + '.rstrip()'].concat(quotes51(py + '.rstrip("\\n")'), java51(jv, 'String')), wrong: [
        [v + ' = reader.readLine()', 'Python spells this call `readline`, with a small l. ' + SEMI51], [v + ' = reader.readline();', small + ' Python needs no semicolon.'],
        ['String ' + v + ' = reader.readline();', small], ['String ' + v + ' = reader.readLine()', SEMI51],
        ['reader.readline()', 'Keep the line that the reader gives: `' + v + ' = ...`'], ['reader.readLine();', 'Keep the line that the reader gives: `' + v + ' = ...`'], [v + ' = reader.read()', 'That reads all that is left of the file, not one line.'],
        [v + ' = readline()', 'Say whose line: the reader\'s.'], [v + ' = reader.nextLine();', 'That is the call of a `Scanner`. This reader is a `BufferedReader`.'],
        [v + ' = input()', 'That waits for the keyboard. The line comes from the file, so ask the reader.'], [v + ' = reader.readlines()', 'With an s, that gives all the lines that are left, as a list.'],
        [v + ' = writer.readline()', 'A writer cannot read. Ask the reader.'], [v + ' = reader.readline', 'A call needs its brackets: `()`.']] };
    },
    writeNumber: function (f, v) {
      var py = 'writer.write(str(' + v + ') + "\\n")', jv = 'writer.write(' + v + ' + "\\n");';
      return { say: 'write the number in `' + v + '`, and a line end', py: py, jv: jv, forms: quotes51(py).concat(quotes51('writer.write(f"{' + v + '}\\n")'), ['print(' + v + ', file=writer)', jv, 'writer.write(String.valueOf(' + v + ') + "\\n");', 'writer.write(Integer.toString(' + v + ') + "\\n");', 'writer.write("" + ' + v + ' + "\\n");',
          'writer.write(' + v + ' + System.lineSeparator());', 'writer.append(' + v + ' + "\\n");']), wrong: [
        ['writer.write(' + v + ' + "\\n")', 'In Python, `write` takes text only, so the number needs `str( )`. ' + SEMI51],
        ['writer.write(str(' + v + ') + "\\n");', 'Java has no `str( )`: it joins a number to text by itself. Python needs no semicolon.'],
        ['writer.write(' + v + ')', 'The line end is missing. And `write` takes text, so the number must become text first.'], ['writer.write(str(' + v + '))', 'The line end is missing: add `"\\n"`.'],
        ['writer.write("' + v + '\\n")', 'In quotes, `' + v + '` is ' + many(v.length, 'letter', 'letters') + ' and not the number that the variable holds.'], ['print(' + v + ')', 'That writes to the screen. The file needs `writer.write`.'],
        ['writer.write(str(' + v + ') + "/n")', SLASH51], ['writer.write(' + v + ' + "/n")', SLASH51], ['writer.write(str(' + v + ') + \\n)', 'The line end is text, so it needs its quotes: `"\\n"`.'],
        ['writer.write(' + v + ', "\\n")', '`write` takes one text. Join the two with `+`.'], ['writer.write(str(' + v + '), "\\n")', '`write` takes one text. Join the two with `+`.']],
        // in Java, single quotes make a character, and a number plus a character is a number
        last: [['writer.write(' + v + " + '\\n');", 'In Java, `\'\\n\'` in single quotes is one character, and a number plus a character is a number. Use double quotes: `"\\n"`.']] };
    },
    writeText: function (f, v) {
      var py = 'writer.write(' + v + ' + "\\n")', jv = 'writer.write(' + v + ' + "\\n");';
      return { say: 'write the text in `' + v + '`, and a line end', py: py, jv: jv,
        forms: quotes51(py).concat(quotes51('writer.write(f"{' + v + '}\\n")'), quotes51('writer.write(str(' + v + ') + "\\n")'), ['print(' + v + ', file=writer)', jv, 'writer.write(' + v + " + '\\n');", 'writer.write(' + v + ' + System.lineSeparator());', 'writer.append(' + v + ' + "\\n");']), wrong: [
          ['writer.write(' + v + ')', 'The line end is missing: add `"\\n"`.'], ['writer.write("' + v + '\\n")', 'In quotes, `' + v + '` is ' + many(v.length, 'letter', 'letters') + ' and not the text that the variable holds.'],
          ['print(' + v + ')', 'That writes to the screen. The file needs `writer.write`.'], ['writer.write(' + v + ' + "/n")', SLASH51], ['writer.write(' + v + ' + \\n)', 'The line end is text, so it needs its quotes: `"\\n"`.'],
          ['writer.write(' + v + ', "\\n")', '`write` takes one text. Join the two with `+`.'], ['reader.write(' + v + ' + "\\n")', 'A reader cannot write. Give the text to the writer.']] };
    },
    closeWriter: function () {
      return { say: 'close the writer', py: 'writer.close()', jv: 'writer.close();', forms: ['writer.close()', 'writer.close();'], wrong: [
        ['writer.close', 'A call needs its brackets: `()`.'], ['close(writer)', '`close` is a call of the writer. Write the writer first, and then a dot.'], ['reader.close()', 'The sentence asks to close the writer.'], ['reader.close();', 'The sentence asks to close the writer.'],
        ['close()', 'Say what to close.'], ['writer.end()', 'The call is named `close`.'], ['writer.stop()', 'The call is named `close`.']] };
    },
    closeReader: function () {
      return { say: 'close the reader', py: 'reader.close()', jv: 'reader.close();', forms: ['reader.close()', 'reader.close();'], wrong: [
        ['reader.close', 'A call needs its brackets: `()`.'], ['close(reader)', '`close` is a call of the reader. Write the reader first, and then a dot.'], ['writer.close()', 'The sentence asks to close the reader.'], ['writer.close();', 'The sentence asks to close the reader.'],
        ['close()', 'Say what to close.'], ['reader.end()', 'The call is named `close`.'], ['reader.stop()', 'The call is named `close`.']] };
    }
  };
  var SETS51 = [['openWrite', 'writeNumber', 'closeWriter'], ['openRead', 'read', 'closeReader'], ['openAdd', 'writeText', 'closeWriter'], ['read', 'openWrite', 'writeText'], ['openAdd', 'writeNumber', 'closeWriter'], ['openRead', 'read', 'writeNumber']];
  kind('B2.5.1', {
    id: 'say', q: 10, land: 3, form: 'Translate', tag: 'the notation', keeps: 'open, read, write and close', of: 36,
    make: function (r, n) {
      var set = SETS51[(n - 1) % SETS51.length], file = FILES51[(n - 1 + Math.floor((n - 1) / SETS51.length)) % FILES51.length], number = r.pick(NUMBERS51), texts = r.sample(TEXTS51, 2);
      var name = function (what) { return what === 'writeNumber' ? number : what === 'read' ? texts[0] : texts[1]; };   // the line that is read and the text that is written have names of their own
      var lines = set.map(function (what) { return SAY51[what](file, name(what)); });
      var blanks = sameWidth(lines.map(function (s) { var f = typedCode(s.say, s.forms, (s.last || []).concat(either51(s.wrong)), s.py + ' (Python) or ' + s.jv + ' (Java)'); f.alone = true; return f; }));   // each sentence is a line of its own, not one program
      return {
        spec: { lines: set.map(function (what) { return [what, file, name(what)]; }) },
        stem: [P('Write one line of code for each sentence, in your language. A reader is kept in `reader` and a writer in `writer`, as in the worked program. In Java the reader is a `BufferedReader` and the writer a `FileWriter`. Capital letters count, as they do in a program. Extra spaces do not.')],
        parts: [part('One line of code for each sentence', blanks.map(function (f) { return [f]; }),
          { show: [TABLE(['the sentence', 'Python', 'Java'], lines.map(function (s) { return [s.say, '`' + s.py + '`', '`' + s.jv + '`']; }), null, true)] })]
      };
    }
  });
});
