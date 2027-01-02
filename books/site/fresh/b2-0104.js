/* The fresh questions of unit B2.1.4, Debugging like a detective. Only the page of this unit loads this script: see "Fresh questions"
   in site/README.md. Each answer comes from the few lines of JavaScript beside its kind, and tools/fresh_answers.py works it out again
   by running the printed Python. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, seq = K.seq, P = K.P, TABLE = K.TABLE, LINES = K.LINES, COUNT_WORDS = K.COUNT_WORDS;

  // the listings that the unit prints: tools/check-site.js compares each with typeset/gen/b2-0104.json. The last line gives the names there, where they differ
  var PY = {
    highest: ['def highest(jumps):', '    level = 0', '    best = 0', '    for jump in jumps:', '        if jump == "Y":', '            level = level + 1', '            best = max(best, level)', '        else:', '            level = 0', '    return best'],
    prints: ['def highest(jumps):', '    level = 0', '    best = 0', '    for jump in jumps:', '        if jump == "Y":', '            level = level + 1', '            best = max(best, level)', '            print("A", jump, level, best)', '        print("B", jump, level, best)', '    print("C", jump, level, best)', '    return best']
  };
  var CODE = K.listings('B2.1.4', PY, {}, { py: { highest: 'py_zero' }, jv: {} });

  // The ten lines of `highest`, read line by line, so that a changed line can be run here too.
  function pyExpr(e, s) { // the few expressions that these lines use
    var m;
    if (/^\d+$/.test(e)) return Number(e);
    if (/^[a-z]+$/.test(e)) return s[e];
    if ((m = /^([a-z]+) ([+-]) (\d+)$/.exec(e))) return m[2] === '+' ? s[m[1]] + Number(m[3]) : s[m[1]] - Number(m[3]);
    if ((m = /^(max|min)\(([a-z]+), ([a-z]+)\)$/.exec(e))) return Math[m[1]](s[m[2]], s[m[3]]);
    throw new Error('cannot read ' + e);
  }
  function pyDo(line, s) { var m = /^([a-z]+) = (.+)$/.exec(line.trim()); if (!m) throw new Error('cannot run ' + line); s[m[1]] = pyExpr(m[2], s); }
  function pyTest(line, s) { var m = /^if jump (==|!=) "(.)":$/.exec(line.trim()); if (!m) throw new Error('cannot test ' + line); return (s.jump === m[2]) === (m[1] === '=='); }
  function hiRun(lines, log) { // level and best at the end of each pass, the level each time line 6 or line 9 is reached, and what is returned
    var s = {}, rows = [], at6 = [], at9 = [];
    pyDo(lines[1], s); pyDo(lines[2], s);
    log.split('').forEach(function (j) {
      s.jump = j;
      if (pyTest(lines[4], s)) { at6.push(s.level); pyDo(lines[5], s); pyDo(lines[6], s); } else { at9.push(s.level); pyDo(lines[8], s); }
      rows.push([j, s.level, s.best]);
    });
    return { rows: rows, value: s.best, at6: at6, at9: at9 };
  }
  function hiWith(n, text) { var lines = PY.highest.slice(), old = lines[n - 1]; lines[n - 1] = old.slice(0, old.length - old.trim().length) + text; return lines; }
  function logsOf(lengths) { // every log of these lengths, in a fixed order
    var out = [];
    lengths.forEach(function (n) { for (var i = 0; i < (1 << n); i++) { var t = ''; for (var b = n - 1; b >= 0; b--) t += (i >> b) & 1 ? 'N' : 'Y'; out.push(t); } });
    return out;
  }
  function spread(list, n) { var out = []; for (var i = 0; i < n && i < list.length; i++) out.push(list[Math.floor(i * list.length / Math.min(n, list.length))]); return out; }
  var COUNTS = 'That counts the clean jumps. A miss sends the rope back to level 0, and the score is the highest level that it reached.';
  var RULES = 'A turn at zero point is written as a log: Y for a clean jump, N for a miss. A clean jump takes the rope up one level. A miss sends it back to level 0. The score is the highest level that the rope reached.';

  kind('B2.1.4', {
    id: 'score', q: 1, land: 1, form: 'Predict', tag: 'the log of jumps', keeps: 'the mended function', of: 60,
    make: function (r) {
      var Y = function (n) { return new Array(n + 1).join('Y'); }, N = function (n) { return new Array(n + 1).join('N'); };
      var a = r.int(1, 3), b = r.int(1, 3), c = r.int(1, 2), mid = r.shuffle([Y(a) + 'N' + Y(b + (a === b ? 1 : 0)), (r.bool() ? 'N' : '') + Y(c + 1) + 'N' + Y(c) + (r.bool() ? 'N' : 'NY')]);
      var ends = r.shuffle([Y(r.int(2, 6)), N(r.int(2, 4))]), long = r.int(4, 6), from = r.bool() ? 0 : 1, alt = '', short = r.pick(['', 'Y', 'N']), i;
      for (i = 0; i < long; i++) alt += (i + from) % 2 ? 'N' : 'Y';     // jump, miss, jump, miss: two misses at least
      var last = r.shuffle([alt, short]);
      var blank = function (log) {
        var run = hiRun(PY.highest, log), ys = log.split('Y').length - 1, end = run.rows.length ? run.rows[run.rows.length - 1][1] : 0, wrong = [[ys, COUNTS]];
        if (log && ys === 0) wrong = [[log.length, 'Every jump is a miss. How high does the rope get?']];
        else if (log === alt) wrong.push([2, 'Each miss sends the rope back to level 0. How high does the next jump take it?']);
        wrong.push([end, 'That is the level at the end of the turn. The score is the highest level that the rope reached.'], [log.length, 'That is the number of jumps. The score is the highest level that the rope reached.']);
        return num('`"' + log + '"`', run.value, wrong);
      };
      var why = short === '' ? 'For the empty log the loop never runs, and the function returns the 0 that `best` started with.'
        : short === 'N' ? 'For one miss, line 9 sets the level to 0, and `best` is still the 0 that it started with.' : 'One clean jump takes the level to 1, and line 7 takes `best` to 1 with it.';
      return {
        spec: { logs: mid.concat(ends, last) },
        stem: [P(RULES + ' Fill in what `highest` returns for each log.'), CODE('highest', { mark: [] })],
        parts: [
          part('A miss in the middle', [mid.map(blank)]),
          part('All clean, and all misses', [ends.map(blank)]),
          part('Jump and miss in turn, and a very short log', [last.map(blank)], { why: why })
        ]
      };
    }
  });

  // changes that are shown, and traced: [what changed, the lines, how the hints say it]
  var FAULTS = [
    { id: 'swap', lines: function () { var l = PY.highest.slice(), t = l[5]; l[5] = l[6]; l[6] = t; return l; }, mark: [6, 7], says: 'Lines 6 and 7 have changed places.', does: 'line 6 works out `best` before line 7 takes `level` up' },
    { id: 'less', lines: function () { return hiWith(9, 'level = level - 1'); }, mark: [9], says: 'Line 9 has changed.', does: 'a miss takes one level off, and does not send the rope back to 0' },
    { id: 'twos', lines: function () { return hiWith(6, 'level = level + 2'); }, mark: [6], says: 'Line 6 has changed.', does: 'a clean jump takes the rope up two levels' },
    { id: 'min', lines: function () { return hiWith(7, 'best = min(best, level)'); }, mark: [7], says: 'Line 7 has changed.', does: '`min` keeps the smaller of the two numbers' }
  ];
  function firstWrong(mine, rules) { // the first row where a value differs, and the columns that differ in it
    for (var i = 0; i < mine.length; i++) {
      var lv = mine[i][1] !== rules[i][1], bs = mine[i][2] !== rules[i][2];
      if (lv || bs) return { row: i + 1, col: lv && bs ? 'both' : lv ? 'level' : 'best' };
    }
    return null;
  }
  kind('B2.1.4', {
    id: 'fault', q: 3, land: 1, form: 'Trace', tag: 'the bug', keeps: 'the trace table and its columns',
    list: (function () {
      var out = [];
      FAULTS.forEach(function (f, i) {
        var lines = f.lines(), fit = logsOf([3, 4, 5]).filter(function (log) {
          var mine = hiRun(lines, log), rules = hiRun(PY.highest, log);
          return mine.value !== rules.value && log.indexOf('N') >= 0 && log.split('N').length <= 3;     // a wrong score, and one or two misses
        });
        spread(fit, 6).forEach(function (log) { out.push([i, log]); });
      });
      return out;
    })(),
    make: function (r, c) {
      var f = FAULTS[c[0]], log = c[1], lines = f.lines(), mine = hiRun(lines, log), rules = hiRun(PY.highest, log), w = firstWrong(mine.rows, rules.rows);
      var col = function (rows, k) { return rows.map(function (x) { return x[k]; }); }, n = log.length;
      var isRules = 'Trace the changed version as it is written: ' + f.does + '.', isMine = 'This one is about the rules, not about the changed version.';
      var names = { level: '`level`', best: '`best`', both: 'both' }, other = w.col === 'level' ? 'best' : 'level';
      var colWrong = w.col === 'both' ? [['level', 'Compare the other column at that row too.'], ['best', 'Compare the other column at that row too.']]
        : [[other, 'Compare each column of your two tables at that row.'], ['both', 'Compare each column of your two tables at that row.']];
      return {
        spec: { lines: lines, log: log },
        stem: [P(RULES), P('A helper changes the mended function. ' + f.says + ' Trace this version for the log `' + log + '`. A row of the table holds the values at the end of one pass of the loop.'), LINES(lines, null, f.mark)],
        parts: [
          part('The table, for the log `' + log + '`', [
            [seq('`level`, row by row', col(mine.rows, 1), [[col(rules.rows, 1), isRules]]), seq('`best`, row by row', col(mine.rows, 2), [[col(rules.rows, 2), isRules]]),
              num('this version returns', mine.value, [[rules.value, isRules], [mine.rows[n - 1][1], 'Line 10 returns `best`, not `level`.']])],
            [seq('`level` by the rules, row by row', col(rules.rows, 1), [[col(mine.rows, 1), isMine]]), seq('`best` by the rules, row by row', col(rules.rows, 2), [[col(mine.rows, 2), isMine], [col(rules.rows, 1), 'A miss sets the level back. `best` keeps the highest level so far.']])]
          ]),
          part('The first wrong row', [[
            num('row', w.row, [[n, 'The wrong return shows last. Go down the rows from the top: where does a value first differ from the rules?'], w.row < n ? [w.row + 1, 'Compare the two tables row by row from the top, and stop at the first difference.'] : null]),
            pick('the column that differs', ['level', 'best', 'both'], w.col, colWrong)
          ]], { why: 'The wrong return shows last, but the fault acts in row ' + w.row + '. The first difference is the place to look.' })
        ]
      };
    }
  });

  function printsRun(log) { // the first version with its three prints: every line on the screen, and the pass of the loop that printed it
    var level = 0, best = 0, out = [], jump = '';
    log.split('').forEach(function (x, pass) {
      jump = x;
      if (x === 'Y') { level++; best = Math.max(best, level); out.push({ says: ['A', x, level, best], pass: pass }); }
      out.push({ says: ['B', x, level, best], pass: pass });
    });
    out.push({ says: ['C', jump, level, best], pass: log.length - 1 });
    return out;
  }
  kind('B2.1.4', {
    id: 'prints', q: 4, land: 2, form: 'Predict', tag: 'where the print stands', keeps: 'the first version and its log',
    list: logsOf([2, 3, 4]).filter(function (log) { return log !== 'YNY' && printsRun(log).length <= 7; }),
    make: function (r, log) {
      var out = printsRun(log), mended = hiRun(PY.highest, log).rows, extra = r.pick(['Y', 'N']), more = printsRun(log + extra).length;
      var blanks = out.map(function (o, i) {
        var line = o.says, wrong = [], m = mended[o.pass];
        if (m[1] !== line[2] || m[2] !== line[3]) wrong.push([[line[0], line[1], m[1], m[2]], 'This is the first version. Nothing sets `level` back at a miss.']);
        if (line[0] === 'B' && line[1] === 'N') wrong.push([['A', line[1], line[2], line[3]], 'Look at where print A stands. Does it run for a miss?']);
        if (line[0] === 'A') wrong.push([['B', line[1], line[2], line[3]], 'Two prints run for a clean jump. Which one comes first?']);
        if (line[0] === 'B' && i > 0 && out[i - 1].says[0] === 'A' && out[i + 1].says[0] !== 'C') wrong.push([out[i + 1].says, 'Look at where print B stands. Does it run for a clean jump too?']);
        if (line[0] === 'C') wrong.push([['C', line[3]], 'Print C shows the same three variables: `jump` still holds the last jump.'], [['C', line[2], line[3]], 'Print C shows the same three variables: `jump` still holds the last jump.']);
        var b = seq('line ' + (i + 1), line, wrong);
        b.d = line.join(' ');
        return b;
      });
      var half = Math.ceil(blanks.length / 2), n = out.length;
      return {
        spec: { log: log, more: log + extra },
        stem: [P('The first version of `highest` has no line that sets the level back at a miss. Three prints, A, B and C, were put into it. The call is `highest("' + log + '")`. Each line on the screen has four items, such as `A Y 1 1`.'),
          CODE('prints', { mark: [8, 9, 10] })],
        parts: [
          part('The ' + COUNT_WORDS[n] + ' lines that the screen shows', [blanks.slice(0, half), blanks.slice(half)]),
          part('One more jump at the end: `highest("' + log + extra + '")`', [[num('lines on the screen', more, extra === 'Y'
            ? [[n + 1, 'Which prints run for a clean jump?'], [n + 3, 'Print C still runs once, after the loop.'], [n, 'One more pass of the loop prints more lines.']]
            : [[n + 2, 'For a miss the `if` is false. Which prints run then?'], [n, 'One more pass of the loop prints more lines.']])]],
            { why: 'Print A runs for each clean jump, print B in every pass, and print C once, after the loop.' })
        ]
      };
    }
  });

  kind('B2.1.4', {
    id: 'pauses', q: 9, land: 3, form: 'Like that also can?', tag: 'the tool', keeps: 'the mended function',
    list: (function () { // logs of six to eight jumps with two or three misses, the first of them after a clean jump
      var out = [], n, i, j, k;
      for (n = 6; n <= 8; n++) for (i = 1; i <= n - 3; i++) for (j = i + 1; j <= n - 1; j++) {
        out.push([n, [i, j]]);
        if (n > 6) for (k = j + 1; k <= n - 1; k++) out.push([n, [i, j, k]]);
      }
      return spread(out, 60);
    })(),
    make: function (r, c) {
      var n = c[0], at = c[1], m = at.length, i = at[0], log = '', k;
      for (k = 0; k < n; k++) log += at.indexOf(k) >= 0 ? 'N' : 'Y';
      var run = hiRun(PY.highest, log), next = log.charAt(i + 1), after = next === 'Y' ? [4, 5, 6] : [4, 5, 9], ys = run.at6.length, lastY = run.at6[ys - 1];
      var before = 'The program pauses before the line runs, so `level` is not yet set back.', count = 'Line 9 runs only for a miss. Count the misses in the log.';
      var bestThen = at[m - 1] ? run.rows[at[m - 1] - 1][2] : 0;
      return {
        spec: { log: log },
        stem: [P('A breakpoint makes the program pause each time it reaches a line, **before** that line runs. The call is `highest("' + log + '")`, with the mended function.'), CODE('highest', { mark: [] })],
        parts: [
          part('One breakpoint on line 9', [[
            num('pauses', m, [[n, count], [n - m, count], [m === 2 ? 3 : 2, count]]),
            num('`level` at the first pause', run.at9[0], [[0, before], [run.at9[0] + 1, 'Count the clean jumps before the first miss.']]),
            num('`level` at the last pause', run.at9[m - 1], [[0, before], [run.at9[0], 'That was the first pause. Count the clean jumps since the miss before the last one.'], [bestThen, 'That is `best`. A miss sent `level` back to 0, and it has gone up again since then.'], [run.at9[m - 1] + 1, 'Count the clean jumps since the miss before the last one.']])
          ]], { why: 'The pauses show the level that each run of clean jumps reached, just before the miss sets it back.' }),
          part('From the first pause, step on', [[seq('line 9 runs, and then lines', after, next === 'Y'
            ? [[[4, 5, 8], 'The next jump is a Y. What does the test on line 5 say, and which line comes next?'], [[10], 'The log is not over: more jumps follow the first miss.'], [[5, 6, 7], 'After line 9 the loop must first take the next jump. Which line does that?']]
            : [[[4, 5, 8], 'Line 8 only says `else:`, and a step does not stop there. Which line acts for a miss?'], [[4, 5, 6], 'The next jump is an N, so the test on line 5 is false.'], [[10], 'The log is not over: more jumps follow the first miss.'], [[5, 9, 4], 'After line 9 the loop must first take the next jump. Which line does that?']])]]),
          part('The breakpoint moves to line 6', [[
            num('pauses', ys, [[n, 'Line 6 runs only for a clean jump.'], [m, 'Line 6 runs for each clean jump, and not for a miss.']]),
            num('`level` at the last pause', lastY, [[lastY + 1, 'The program pauses before line 6 runs, so `level` has not gone up yet.'], [run.rows[n - 1][2], 'That is `best`. The question asks for `level`, just before the last clean jump is counted.']])
          ]], { why: 'A breakpoint shows the values before its line runs. The same variable reads one less on line 6 than after it.' })
        ]
      };
    }
  });

  // changes that a helper might make to one line, by line number. tools/fresh_answers.py holds the same list
  var HELPERS = { 2: ['level = 1'], 3: ['best = 1'], 5: ['if jump == "y":', 'if jump != "Y":', 'if jump == "N":'],
    6: ['level = level + 2', 'level = 1', 'level = best + 1', 'best = level + 1'],
    7: ['best = level', 'best = min(best, level)', 'best = best + 1', 'level = max(best, level)'],
    9: ['best = 0', 'level = 1', 'level = level - 1', 'level = best'] };
  var HIDDEN = [[6, 'level = 1'], [6, 'level = best + 1'], [6, 'best = level + 1'], [7, 'best = best + 1'], [9, 'level = 1'], [9, 'level = best']];   // the changes that the questions hide
  function screenOf(lines, log) { return hiRun(lines, log).rows.map(function (x) { return x.join(' '); }); }
  function whoShows(log, screen) { // every change of the list that gives this screen for this log
    var out = [], want = screen.join('|');
    Object.keys(HELPERS).forEach(function (n) { HELPERS[n].forEach(function (t) { if (screenOf(hiWith(Number(n), t), log).join('|') === want) out.push([Number(n), t]); }); });
    return out;
  }
  function otherLines(h, log) { // the other changes of the same line that give another screen for this log
    var screen = screenOf(hiWith(h[0], h[1]), log).join('|');
    return HELPERS[h[0]].filter(function (t) { return screenOf(hiWith(h[0], t), log).join('|') !== screen; });
  }
  function standsOut(right, wrong) { return right.length >= 12 && right.length > 1.3 * Math.max.apply(null, wrong.map(function (t) { return t.length; })); }   // the right choice must not be the only long one
  kind('B2.1.4', {
    id: 'screen', q: 10, land: 3, form: 'Gostan', tag: 'the direction', keeps: 'the print at the end of the loop',
    list: (function () {
      var out = [];
      HIDDEN.forEach(function (h, i) {
        var fit = logsOf([4, 5]).filter(function (log) {
          var screen = screenOf(hiWith(h[0], h[1]), log), who = whoShows(log, screen);
          return log.indexOf('N') >= 0 && log.indexOf('Y') >= 0 && screen.join('|') !== screenOf(PY.highest, log).join('|') && who.every(function (x) { return x[0] === h[0]; })   // one line only can give this screen
            && otherLines(h, log).length >= 2 && !standsOut(h[1], otherLines(h, log).concat([PY.highest[h[0] - 1].trim()]));
        });
        spread(fit, 10).forEach(function (log) { out.push([i, log]); });
      });
      return out;
    })(),
    make: function (r, c) {
      var h = HIDDEN[c[0]], log = c[1], line = h[0], lines = hiWith(line, h[1]), screen = screenOf(lines, log), rules = screenOf(PY.highest, log), row = 0;
      while (screen[row] === rules[row]) row++;
      var was = PY.highest[line - 1].trim(), pool = otherLines(h, log), others = r.sample(pool, 2);
      if (standsOut(h[1], others.concat([was]))) { // take the longest of the other changes, so that the length says nothing
        var big = pool.slice().sort(function (a, b) { return b.length - a.length; })[0];
        others = [big, others[0] === big ? others[1] : others[0]];
      }
      var options = r.shuffle([h[1], was].concat(others)), mine = hiRun(lines, log).rows[row], want = hiRun(PY.highest, log).rows[row];
      var miss = mine[0] === 'N', lineWrong = [[10, 'Line 10 runs once, after the loop. The screen is wrong before that.'], [8, 'Line 8 only says `else:`. Which line acts for a miss?']];
      if (miss) lineWrong.push([6, 'Line 6 runs for a clean jump. Which jump do the wrong values come from?'], [7, 'Line 7 runs for a clean jump. Which jump do the wrong values come from?']);
      else lineWrong.push([9, 'Line 9 runs for a miss. Which jump do the wrong values come from?'], [line === 6 ? 7 : 6, 'Look at the first wrong row. Which variable is wrong there, and which line gives it its value?']);
      return {
        spec: { log: log, screen: screen, options: options },
        stem: [P(RULES), P('A helper changed **one** line of the mended function, and put `print(jump, level, best)` at the end of each pass of the loop. The call was `highest("' + log + '")`.'),
          TABLE(['row', 'the screen'], screen.map(function (x, i) { return [String(i + 1), '`' + x + '`']; })), CODE('highest', { mark: [], cap: 'The mended function, before the helper changed it' })],
        parts: [
          part('The first wrong row', [[
            num('row', row + 1, [[screen.length, 'Go down the rows from the top, and stop at the first one that breaks the rules.'], row + 2 <= screen.length ? [row + 2, 'Go down the rows from the top, and stop at the first one that breaks the rules.'] : null]),
            seq('by the rules it says', want, [[mine, 'That is what the screen shows. Fill in what the rules say for this row.']])
          ]]),
          part('The line that the helper changed', [[num('line', line, lineWrong), pick('it now says', options, h[1], [[was, 'That is the line as it was. It gives the rows that the rules say.']])]],
            { why: 'The first wrong row shows which kind of jump the changed line acts on, and which variable it spoils. Each other choice gives another screen for this log.' })
        ]
      };
    }
  });
});
