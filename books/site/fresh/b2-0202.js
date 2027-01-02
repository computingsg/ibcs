/* The fresh questions of unit B2.2.2, Arrays and lists (1D and 2D). Only the page of this unit loads this script: see "Fresh
   questions" in site/README.md. Each answer comes from the few lines of JavaScript beside its kind, and tools/fresh_answers.py works
   it out again by running the printed Python. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, seq = K.seq, text = K.text, held = K.held, sameWidth = K.sameWidth, MINUS = K.MINUS, many = K.many,
    sum = K.sum, range = K.range, sorted = K.sorted, sameList = K.sameList, loose = K.loose, P = K.P, ROW = K.ROW, edited = K.edited,
    LINES = K.LINES, pyList = K.pyList, longBoxes = K.longBoxes, capital = K.capital;

  // the listings that the unit prints: tools/check-site.js compares each with typeset/gen/b2-0202.json
  var PY = {
    game: ['jump = [0, 10, 2, 13, 4, 5, 15, 7, 8, 9, 10, 11, 12, 13, 14, 15, 5, 7, 18, 2, 20]', 'rolls = [3, 4, 6, 2, 5]', 'trail = []', 'place = 0', 'for roll in rolls:', '    place = jump[place + roll]', '    trail.append(place)', 'print(trail)', 'print(trail[0], len(trail))'],
    floor: ['board = [[20, 19, 18, 17, 16],', '         [11, 12, 13, 14, 15],', '         [10,  9,  8,  7,  6],', '         [ 1,  2,  3,  4,  5]]', 'place = 13', 'floor = 0', 'for row in range(len(board)):', '    for col in range(len(board[row])):', '        if board[row][col] == place:', '            floor = len(board) - row', 'print(floor)'],
    walk: ['seen = []', 'for row in range(len(board)):', '    for col in range(len(board[row])):', '        seen.append(board[row][col])'],
    walk_cols: ['seen = []', 'for col in range(len(board[0])):', '    for row in range(len(board)):', '        seen.append(board[row][col])'],
    gecko: ['total = 0', 'for row in range(len(pages)):', '    for col in range(len(pages[0])):', '        total = total + pages[row][col]']
  };
  var CODE = K.listings('B2.2.2', PY, {});

  var JUMP = JSON.parse(PY.game[0].replace('jump = ', '')), LAST = JUMP.length - 1;                 // the game's list, as the book prints it
  var BOARD = JSON.parse(PY.floor.slice(0, 4).join(' ').replace('board = ', ''));                    // 4 rows of 5 flats
  function jumpStrip() { return ROW(JUMP, 'The list `jump`, with the index under each item', 'items'); }
  function boardLines() { return LINES(PY.floor.slice(0, 4)); }
  function isFoot(i) { return JUMP[i] > i; }
  function footOrMouth(i) { return 'Place ' + i + ' is the ' + (isFoot(i) ? 'foot of a staircase' : 'mouth of a chute'); }
  function fromZero(i) { return 'Count the indexes from 0: index ' + i + ' is item number ' + (i + 1) + '.'; }
  var SPECIAL = range(0, LAST + 1).filter(function (i) { return JUMP[i] !== i; });                   // the feet and the mouths
  var ENDS_ON = SPECIAL.map(function (i) { return JUMP[i]; });                                       // the flats where a staircase or a chute ends: each sits at two indexes
  var PLAIN = range(1, LAST + 1).filter(function (i) { return JUMP[i] === i; });

  kind('B2.2.2', {
    id: 'ask', q: 1, land: 1, form: 'Compare', tag: 'the question', keeps: 'the list `jump`', of: 60,
    make: function (r) {
      var asked = r.shuffle([r.pick(SPECIAL.filter(isFoot)), r.pick(SPECIAL.filter(function (i) { return !isFoot(i); })), r.pick(PLAIN)]);
      var twice = r.pick(ENDS_ON), at = range(0, LAST + 1).filter(function (i) { return JUMP[i] === twice; }), from = at.filter(function (i) { return i !== twice; })[0];
      var other = r.bool() ? r.pick(SPECIAL) : r.pick(PLAIN.filter(function (i) { return ENDS_ON.indexOf(i) < 0; })), count = JUMP.filter(function (v) { return v === other; }).length;
      var row = seq('`' + twice + '` sits at the indexes', at, [
        [[twice], 'There is a second ' + twice + ': look for a ' + (isFoot(from) ? 'staircase' : 'chute') + ' that ends on flat ' + twice + '.'],
        [at.map(function (i) { return i + 1; }), 'Count the indexes from 0: the first item has index 0.']]);
      row.set = true;
      return {
        spec: { index: asked, twice: twice, other: other },
        stem: [P('A program can ask the list `jump` two kinds of question.'), jumpStrip()],
        parts: [
          part('By index', [asked.map(function (i) {
            return num('`jump[' + i + ']`', JUMP[i], [[JUMP[i] !== i ? i : null, footOrMouth(i) + '. The value at index ' + i + ' is where the counter ends.'], [JUMP[i - 1], fromZero(i)]]);
          })]),
          part('By value', [[row, num('the number of indexes that hold the value `' + other + '`', count, count
            ? [[0, 'Read the value at index ' + other + '. Does a staircase or a chute start there?'], [2, 'Does a staircase or a chute end on flat ' + other + '?']]
            : [[1, footOrMouth(other) + ', so another value sits at index ' + other + '. Is there a ' + other + ' anywhere in the row of values?']])]],
            { why: 'An index goes straight to one place. A value could be anywhere, more than once or not at all, so the program must look along the list.' })
        ]
      };
    }
  });

  function rollsOf(n) { return n === 0 ? [[]] : [].concat.apply([], rollsOf(n - 1).map(function (head) { return [1, 2, 3, 4, 5, 6].map(function (x) { return head.concat(x); }); })); }
  // a game: the index that line 6 asks for and the place after each roll. stop: the roll, counted from 1, whose index is past the end
  function gameRun(rolls) {
    var place = 0, asked = [], places = [], i;
    for (i = 0; i < rolls.length; i++) {
      if (place + rolls[i] > LAST) return { asked: asked, places: places, stop: i + 1, index: place + rolls[i] };
      asked.push(place + rolls[i]);
      place = JUMP[place + rolls[i]];
      places.push(place);
    }
    return { asked: asked, places: places, stop: 0 };
  }
  function jumpsIn(g) { return g.asked.filter(function (a, i) { return a !== g.places[i]; }).length; }
  function sumsOf(rolls) { return rolls.map(function (x, i) { return sum(rolls.slice(0, i + 1)); }); }
  // games of three to five rolls that stay on the board and meet two staircases or chutes or more, but not the book's own two
  var GAMES = [].concat(rollsOf(3), rollsOf(4), rollsOf(5)).filter(function (rolls) { var g = gameRun(rolls); return !g.stop && jumpsIn(g) >= 2 && ['6,2,5,6', '3,4,6,2,5'].indexOf(String(rolls)) < 0; });

  kind('B2.2.2', {
    id: 'rolls', q: 2, land: 1, form: 'Trace', tag: 'the rolls', keeps: 'the board and the nine lines', of: 60,
    make: function (r) {
      var rolls = r.pick(GAMES), g = gameRun(rolls), n = rolls.length, G = PY.game, edits = [[G[1], 'rolls = ' + pyList(rolls)]], sums = sumsOf(rolls);
      var moved = 'A staircase or a chute moves the counter, and the next roll starts from the new place.';
      return {
        spec: { lines: edited(G, edits).lines },
        stem: [P('A new game. Trace lines 5 to 7.'), jumpStrip(), CODE('game', { edits: edits })],
        parts: [
          part('For each roll', [
            [seq('`place + roll`, the index that line 6 asks for', g.asked, [[sums, moved], [g.places, 'Those are the places after each move. Line 6 first asks for the index `place + roll`.']])],
            [seq('`place`, which line 7 adds to `trail`', g.places, [[g.asked, 'Line 6 stores the value at that index. At the foot of a staircase or the mouth of a chute, the value is another place.'], [sums, moved]])]
          ]),
          part('After the loop', [[
            num('`trail[0]`', g.places[0], [[g.asked[0], 'That is the index that the first roll asks for. `trail` holds the place after the move.'], [g.places[n - 1], '`trail[0]` is the first item of the list.'], [rolls[0], 'That is the first roll. `trail` holds places.']]),
            num('`len(trail)`', n, [[g.places[n - 1], 'That is the last place. `len` counts the items: one for each roll.'], [n - 1, 'That is the last index. `len` counts the items: one for each roll.']]),
            num('the index of the last item of `trail`, counted from 0', n - 1, [[n, 'The last index is one less than the length.']])
          ]])
        ]
      };
    }
  });

  // games that end near the top: the next roll can ask for an index past the end
  var NEAR_HOME = [].concat(rollsOf(2), rollsOf(3), rollsOf(4)).filter(function (rolls) { var g = gameRun(rolls); return !g.stop && g.places[rolls.length - 1] >= LAST - 5; });
  kind('B2.2.2', {
    id: 'past', q: 3, land: 1, form: 'Sabo', tag: 'one roll too many', keeps: 'the worked game', bug: true, of: 60,
    make: function (r) {
      var head = r.pick(NEAR_HOME), g = gameRun(head), place = g.places[head.length - 1], over = r.pick(range(1, 7).filter(function (x) { return place + x > LAST; }));
      var rolls = head.concat([over], range(0, r.int(0, 2)).map(function () { return r.int(1, 6); })), n = rolls.length, k = head.length + 1, index = place + over;
      var G = PY.game, edits = [[G[1], 'rolls = ' + pyList(rolls)]];
      return {
        spec: { lines: edited(G, edits).lines },
        stem: [P('The gecko has written a new line 2, and the program stops with an error.'), jumpStrip(), CODE('game', { edits: edits })],
        parts: [
          part('Where the program stops', [[
            num('it stops at roll number', k, [
              [k < n ? n : null, 'The loop does not get to the last roll. Find the first roll for which `place + roll` is past the last index, ' + LAST + '.'],
              [k - 1, 'Roll ' + (k - 1) + ' still finds its item: index ' + g.asked[k - 2] + ' is in the list.']]),
            num('at that roll, line 6 asks for index', index, [
              [over, 'That is the roll. Line 6 asks for index `place + roll`.'],
              [LAST, 'Index ' + LAST + ' is the last item, and it is there. Line 6 asks for an index past it.'],
              [JUMP.length, 'That is the length of `jump`. Line 6 asks for index `place + roll`.']])
          ]]),
          part('When it stops', [[
            num('`len(trail)`', k - 1, [
              [k, 'At roll ' + k + ', line 6 stops the program before line 7 can add a place.'],
              [n, 'The rolls after the stop are never used.'],
              [0, 'A program that stops does not empty its lists.']]),
            num('the last place in `trail`', place, [
              [index, 'There is no place ' + index + '. Line 6 stopped before `place` could change.'],
              [LAST, 'The counter never reaches flat ' + LAST + '. Which place did line 7 add last?']])
          ]], { why: 'The indexes of `jump` are 0 to ' + LAST + '. At roll ' + k + ' line 6 asks for index ' + index + ', so Python stops there with an `IndexError`. Lines 8 and 9 never run, and nothing is printed.' })
        ]
      };
    }
  });

  var TRAILS = rollsOf(4).filter(function (rolls) { var g = gameRun(rolls); return !g.stop && jumpsIn(g) >= 2 && String(rolls) !== '1,4,5,4'; });   // not the book's own trail
  kind('B2.2.2', {
    id: 'trail', q: 4, land: 2, form: 'Gostan', tag: 'the direction', keeps: 'the board and its `jump`', of: 60,
    make: function (r) {
      var rolls = r.pick(TRAILS), g = gameRun(rolls), before = function (i) { return i ? g.places[i - 1] : 0; };
      var gaps = g.places.map(function (p, i) { return p - before(i); });
      return {
        spec: { trail: g.places },
        stem: [P('Work back from the trail. A game of four rolls left `trail = ' + pyList(g.places) + '`. The counter started on place 0, and each move was `place = jump[place + roll]`.'), jumpStrip()],
        parts: [
          part('The index that `jump` was asked for at each roll', [[seq('the four indexes', g.asked, [
            [g.places, 'Those are the values that `jump` gave back. Where the counter jumped, the index was the foot of a staircase or the mouth of a chute.']])]]),
          part('The rolls', [[seq('the four rolls', rolls, [
            [gaps, 'A roll is from 1 to 6. A bigger step, or a step back, is a staircase or a chute: take the index that was asked for, less the place before.']])]],
            { why: rolls.map(function (x, i) { return g.asked[i] + ' ' + MINUS + ' ' + before(i) + ' = ' + x; }).join(', ') + '. No other rolls leave this trail.' })
        ]
      };
    }
  });

  kind('B2.2.2', {
    id: 'cells', q: 5, land: 2, form: 'Predict', tag: 'the shape', keeps: 'the same 20 flats', of: 60,
    make: function (r) {
      var R = BOARD.length, C = BOARD[0].length, all = [], fr, fc;
      BOARD.forEach(function (line, i) { line.forEach(function (v, j) { all.push([i, j]); }); });
      var cells = r.sample(all, 4), row = r.int(0, R - 1), flat = r.int(1, R * C);
      BOARD.forEach(function (line, i) { if (line.indexOf(flat) >= 0) { fr = i; fc = line.indexOf(flat); } });
      var cell = function (rc) {
        var i = rc[0], j = rc[1];
        return num('`board[' + i + '][' + j + ']`', BOARD[i][j], [
          [BOARD[j] && BOARD[j][i], 'The row comes first: row ' + i + ', then column ' + j + '.'],
          [BOARD[R - 1 - i][j], 'Row 0 is the top line of the listing, `' + pyList(BOARD[0]) + '`.'],
          [i && j ? BOARD[i - 1][j - 1] : null, 'Count the rows and the columns from 0.'],
          [BOARD[i][C - 1 - j], 'Column 0 is the left end of the row, as the listing writes it.']]);
      };
      return {
        spec: { cells: cells, row: row, flat: flat },
        stem: [P('The list of lists `board` holds the ' + R * C + ' flats of the block, row by row. Predict each value.'), boardLines()],
        parts: [
          part('Four flats', [[cell(cells[0]), cell(cells[1])], [cell(cells[2]), cell(cells[3])]]),
          part('A whole row, and where a flat is', [[
            seq('`board[' + row + ']`', BOARD[row], [
              [BOARD[R - 1 - row], 'Row 0 is the top line of the listing.'],
              [BOARD.map(function (line) { return line[row]; }), '`board[' + row + ']` is one inner list: a whole row of ' + C + ' flats.']]),
            seq('flat ' + flat + ' is `board[r][c]`: r, c', [fr, fc], [
              [[fc, fr], 'The row comes first, then the column.'],
              [[R - 1 - fr, fc], 'Row 0 is the top line of the listing.'],
              [[fr + 1, fc + 1], 'Count the rows and the columns from 0.']])
          ]], { why: '`board` is a list of ' + R + ' rows, and each row is a list of ' + C + ' flats. The first index picks the row, and the second picks the flat in it.' })
        ]
      };
    }
  });

  function walkSeen(byColumn) { // the list `seen` after each of the two walks
    var seen = [], i, j;
    if (byColumn) { for (j = 0; j < BOARD[0].length; j++) for (i = 0; i < BOARD.length; i++) seen.push(BOARD[i][j]); }
    else for (i = 0; i < BOARD.length; i++) for (j = 0; j < BOARD[i].length; j++) seen.push(BOARD[i][j]);
    return seen;
  }
  // every two indexes at which the two walks hold different flats
  var WALK_PAIRS = (function () {
    var A = walkSeen(false), B = walkSeen(true), differ = range(1, A.length).filter(function (k) { return A[k] !== B[k]; }), out = [];
    differ.forEach(function (a) { differ.forEach(function (b) { if (a < b) out.push([a, b]); }); });
    return out;
  })();
  kind('B2.2.2', {
    id: 'walks', q: 6, land: 2, form: 'Trace', tag: 'the outer loop', keeps: 'the board and the inner line', list: WALK_PAIRS,
    make: function (r, ks) {
      var A = walkSeen(false), B = walkSeen(true), flat = r.pick(A.filter(function (v) { return A.indexOf(v) !== B.indexOf(v); }));
      var isA = 'In walk A the outer loop takes a row, and the inner loop goes along it.', isB = 'In walk B the outer loop takes a column, and the inner loop goes down the rows.';
      var at = function (name, mine, theirs, say, k) {
        return num('walk ' + name + ': `seen[' + k + ']`', mine[k], [[theirs[k], 'That is walk ' + (name === 'A' ? 'B' : 'A') + '. ' + say], [mine[k - 1], fromZero(k)]]);
      };
      var where = function (name, mine, theirs, say) {
        return num('walk ' + name + ': its index', mine.indexOf(flat), [[theirs.indexOf(flat), 'That is walk ' + (name === 'A' ? 'B' : 'A') + '. ' + say], [mine.indexOf(flat) + 1, 'Count the indexes from 0: the first item of `seen` has index 0.']]);
      };
      return {
        spec: { ks: ks, flat: flat },
        stem: [P('Two walks through `board`. Both start with an empty list `seen`, and line 4 is the same in both.'), boardLines(), CODE('walk', { cap: 'Walk A' }), CODE('walk_cols', { cap: 'Walk B' })],
        parts: [
          part('After walk A', [[at('A', A, B, isA, ks[0]), at('A', A, B, isA, ks[1])]]),
          part('After walk B', [[at('B', B, A, isB, ks[0]), at('B', B, A, isB, ks[1])]]),
          part('The index of flat ' + flat + ' in `seen`', [[where('A', A, B, isA), where('B', B, A, isB)]],
            { why: 'Line 4 runs ' + A.length + ' times in each walk, once for each flat. Walk A goes along each corridor in turn, and walk B goes down each column.' })
        ]
      };
    }
  });

  var STOPS_PY = ['stops', 'stop', 'it stops', 'error', 'IndexError'], STOPS_JV = ['stops', 'stop', 'it stops', 'error', 'exception'];
  function valueOrStops(l, value, java, wrong) { // a blank that takes a value, or the word "stops" when value is null
    var stops = value === null, forms = (stops ? (java ? STOPS_JV : STOPS_PY) : [String(value)]).map(loose);
    return text(l, forms, (wrong || []).map(function (w) { return w && w[0] !== null && w[0] !== undefined ? [loose(String(w[0])), w[1]] : null; }), stops ? 'stops' : String(value));
  }
  function pyAt(i, j) { // what Python reads at board[i][j]: a negative index counts from the end. null: it stops
    var R = BOARD.length, C = BOARD[0].length;
    return i < -R || i >= R || j < -C || j >= C ? null : BOARD[(i + R) % R][(j + C) % C];
  }
  function javaAt(i, j) { return i >= 0 && i < BOARD.length && j >= 0 && j < BOARD[0].length ? BOARD[i][j] : null; }
  kind('B2.2.2', {
    id: 'inside', q: 7, land: 2, form: 'Can or not?', tag: 'the index', keeps: 'a board of 4 rows by 5 columns', of: 60,
    make: function (r) {
      var R = BOARD.length, C = BOARD[0].length, row = function () { return r.int(0, R - 1); }, col = function () { return r.int(0, C - 1); };
      var negative = function () { return r.pick([[-r.int(1, R), col()], [-r.int(1, R), col()], [row(), -r.int(1, C)], [-r.int(1, R), -r.int(1, C)]]); };
      var items;
      do { // one inside, one past the end, one below 0, and one more: four that differ
        items = r.shuffle([
          [row(), col()],
          r.bool() ? [R, col()] : [row(), C],
          negative(),
          r.pick([negative(), [-R - 1, col()], [row(), -C - 1], [-1, C], [row(), col()]])
        ]);
      } while (items.some(function (x, a) { return items.some(function (y, b) { return a < b && String(x) === String(y); }); }));
      var one = function (it) {
        var i = it[0], j = it[1], name = '`board[' + i + '][' + j + ']`', py = pyAt(i, j), jv = javaAt(i, j), neg = i < 0 || j < 0, why, pyWrong, jvWrong;
        var rows = 'The rows are 0 to ' + (R - 1) + ' and the columns 0 to ' + (C - 1) + '.';
        if (jv !== null) {
          why = 'Row ' + i + ', column ' + j + ': both languages read flat ' + jv + '.';
          pyWrong = [['stops', rows + ' Row ' + i + ' and column ' + j + ' are both inside the board.'], [j ? BOARD[i][j - 1] : null, 'Count the columns from 0.'], [BOARD[j] && BOARD[j][i], 'The row comes first.']];
          jvWrong = [['stops', rows + ' That holds in Java as well.'], [j ? BOARD[i][j - 1] : null, 'Count the columns from 0.']];
        } else if (py !== null) {
          var ri = (i + R) % R, cj = (j + C) % C;
          why = 'In Python a negative index counts from the end, so this is `board[' + ri + '][' + cj + ']`, flat ' + py + '. Java has no index below 0.';
          pyWrong = [['stops', 'Python counts a negative index from the end: `-1` is the last one.'],
            [pyAt(i < 0 ? i - 1 : i, j < 0 ? j - 1 : j), '`-1` is the last one itself, so `-2` is the one before it.'],
            [pyAt(i < 0 ? -i : i, j < 0 ? -j : j), 'The minus sign counts from the end of the list.']];
          jvWrong = [[py, 'That is Python. Java has no index below 0.']];
        } else if (!neg) {
          why = i >= R ? rows + ' `board[' + i + ']` asks for a row that is not there.' : rows + ' Column ' + j + ' is past the end of the row.';
          pyWrong = i >= R ? [[BOARD[R - 1][j], 'The rows are 0 to ' + (R - 1) + '. Is there a row ' + R + '?'], [BOARD[0][j], 'The rows are 0 to ' + (R - 1) + '. Is there a row ' + R + '?']]
            : [[BOARD[i][C - 1], 'Row ' + i + ' has the columns 0 to ' + (C - 1) + '. Is there a column ' + C + '?'], [BOARD[i][0], 'Row ' + i + ' has the columns 0 to ' + (C - 1) + '. Is there a column ' + C + '?']];
          jvWrong = pyWrong;
        } else {
          why = i < -R ? 'From the end, Python has the rows `-1` to `-' + R + '`. There is no row `' + i + '`. Java has no index below 0.'
            : j < -C ? 'From the end, Python has the columns `-1` to `-' + C + '`. There is no column `' + j + '`. Java has no index below 0.'
            : 'In Python `board[' + i + ']` is the last row, but column ' + j + ' is past its end. Java has no index below 0.';
          pyWrong = i < -R ? [[BOARD[R - 1][(j + C) % C], 'From the end, the rows are `-1` to `-' + R + '`.'], [BOARD[0][(j + C) % C], 'From the end, the rows are `-1` to `-' + R + '`.']]
            : j < -C ? [[BOARD[i][C - 1], 'From the end, the columns are `-1` to `-' + C + '`.'], [BOARD[i][0], 'From the end, the columns are `-1` to `-' + C + '`.']]
            : [[BOARD[R - 1][C - 1], 'The last row has the columns 0 to ' + (C - 1) + '.']];
          jvWrong = [];
        }
        return { f: [valueOrStops(name + ' in Python', py, false, pyWrong), valueOrStops(name + ' in Java', jv, true, jvWrong)], why: why };
      };
      var marks = items.map(one);
      sameWidth([].concat.apply([], marks.map(function (m) { return m.f; })));   // a wider box would say "stops"
      return {
        spec: { items: items },
        stem: [P('Can the program read each item? Write the value, or write "stops". Python counts a negative index from the end of a list, so `-1` is the last item. Java has no such rule.'), boardLines()],
        parts: [part('The value, or "stops"', marks)]
      };
    }
  });

  var RESTS = sorted(JUMP.filter(function (v, i) { return JUMP.indexOf(v) === i && v !== LAST; }));   // the places where a counter can wait for its turn
  kind('B2.2.2', {
    id: 'players', q: 9, land: 2, form: 'Zhng it', tag: 'the players', keeps: 'the board and the move', of: 60,
    make: function (r) {
      var players = r.shuffle(['red', 'blue', 'green', 'yellow']), places = r.sample(RESTS, 4), i = r.int(0, 3), who = players[i];
      var rolls = range(1, 7).filter(function (x) { return places[i] + x <= LAST; }), jumping = rolls.filter(function (x) { return JUMP[places[i] + x] !== places[i] + x; });
      var roll = jumping.length && r.bool(0.7) ? r.pick(jumping) : r.pick(rolls), asked = places[i] + roll, after = places.slice(), plain = places.slice();
      after[i] = JUMP[asked];
      plain[i] = asked;
      var j = r.int(0, 2), leaver = players[j], next = players[j + 1], left = after.slice(0, j).concat(after.slice(j + 1)), other = i === 3 ? 2 : i + 1, slip = places.slice();
      slip[other] = JUMP[places[other] + roll > LAST ? LAST : places[other] + roll];
      var index = 'The indexes of `players` start at 0.';
      return {
        spec: { players: players, places: places, who: who, roll: roll, leaver: leaver },
        stem: [P('Four can play. The colour at an index of `players` owns the place at the same index of `places`.'), LINES(['players = ' + pyList(players), 'places = ' + pyList(places)]), jumpStrip()],
        parts: [
          part(capital(who) + ' rolls a ' + roll + '. The move is `places[i] = jump[places[i] + ' + roll + ']`', [
            [num('`i`, the index of "' + who + '"', i, [[i + 1, index]]),
              num('the index that `jump` is asked for', asked, [
                [roll, 'The roll is added to the place of ' + who + '.'],
                [JUMP[asked], 'That is the value that `jump` gives back. The index is the place before the move, plus the roll.']])],
            [seq('`places` after the move', after, [
              [plain, footOrMouth(asked) + '.'],
              [slip, 'Only the place of ' + who + ' changes. ' + index]])]
          ]),
          part(capital(leaver) + ' is called home for dinner: `players.remove("' + leaver + '")`, then `places.pop(j)`', [
            [num('`j`', j, [[j + 1, index]]),
              seq('`places` after the pop', left, [
                [after, 'The pop takes out one item: the place of ' + leaver + '.'],
                [after.slice(0, j + 1).concat(after.slice(j + 2)), 'The pop takes out the place of ' + leaver + ', not the one behind it.']])],
            longBoxes([held('the player who is now at index ' + j, next, [
              [leaver, capital(leaver) + ' has been taken out. Every name after it moves down one index.'],
              j < 2 ? [players[j + 2], 'Every name after "' + leaver + '" moves down by one index only.'] : null]),
              num('without the `pop`, the place that "' + next + '" would read', after[j], [
                [after[j + 1], 'That is the place of ' + next + ' itself, which would stay at index ' + (j + 1) + ' of `places`. After the `remove`, "' + next + '" is at index ' + j + ' of `players`.']])])
          ], { why: 'Two lists that go together must change together. Without the `pop`, every player after ' + leaver + ' would read the place of the player before.' })
        ]
      };
    }
  });

  // wallets of six vouchers and the voucher that is spent. Python and Java must leave different lists, and the book's own wallet is left out.
  // Every wallet in order of value is here, and one in thirty of the others. A few are kept where Java takes out another voucher of the same value.
  function without(list, i) { return list.slice(0, i).concat(list.slice(i + 1)); }
  var WALLETS = (function () {
    var all = [], out = [], lucky = 0, mixed = 0;
    (function grow(head) { if (head.length === 6) { all.push(head); return; } [2, 5, 10].forEach(function (x) { grow(head.concat(x)); }); })([]);
    [5, 2].forEach(function (v) {
      all.forEach(function (w) {
        if (w.indexOf(v) < 0 || String(w) === '2,2,5,5,10,10' || sameList(without(w, w.indexOf(v)), without(w, v))) return;
        if (sameList(w, sorted(w)) || (w[v] === v ? lucky++ % 25 === 0 : mixed++ % 30 === 0)) out.push([w, v]);
      });
    });
    return out;
  })();
  kind('B2.2.2', {
    id: 'remove', q: 10, land: 3, form: 'Why like that?', tag: 'the language', keeps: 'six vouchers, one call', list: WALLETS,
    make: function (r, item) {
      var wallet = item[0], v = item[1];
      var py = without(wallet, wallet.indexOf(v)), jv = without(wallet, v), w = wallet[v];
      return {
        spec: { vouchers: wallet, value: v },
        stem: [P('CDC vouchers come in $2, $5 and $10. A wallet app keeps one household\'s vouchers in `vouchers = ' + pyList(wallet) + '`, and a $' + v + ' voucher has just been spent.')],
        parts: [
          part('In Python, after `vouchers.remove(' + v + ')`', [[
            seq('the list that is left', py, [
              [jv, 'That is what Java leaves. In Python `remove` takes a value: the first item that is ' + v + '.'],
              [wallet.filter(function (x) { return x !== v; }), '`remove` takes out one item only: the first that matches.']]),
            num('the wallet now shows, in dollars', sum(py), [[sum(wallet), 'A $' + v + ' voucher has been spent.'], [sum(jv), 'That is the sum in Java, which took out the item at index ' + v + '.']])
          ]]),
          part('In Java, where `vouchers` is an `ArrayList<Integer>`, after the same call', [[
            seq('the list that is left', jv, [
              [py, 'That is Python. In Java, `remove(' + v + ')` with an `int` takes out the item at index ' + v + '.'],
              [wallet.slice(0, v - 1).concat(wallet.slice(v)), 'Count the indexes from 0: index ' + v + ' is item number ' + (v + 1) + '.']]),
            num('the wallet now shows, in dollars', sum(jv), [[sum(py), 'That is the sum in Python. Which voucher sits at index ' + v + '?'], [sum(wallet), 'One voucher has gone: the item at index ' + v + '.']])
          ]], { why: 'Java took the ' + v + ' to be an index, and took out the item at index ' + v + (w === v
            ? '. That item is a $' + v + ' voucher as well, so the sum is right this time, by luck. The list is not the one that Python leaves.'
            : ', a $' + w + ' voucher. The wallet shows $' + Math.abs(w - v) + (w > v ? ' too little.' : ' too much.')) })
        ]
      };
    }
  });

  // one digit on the front of a bus: five rows of three lamps, row after row. No 1: its shape differs from sign to sign
  var FONT = { 0: '111101101101111', 2: '111001111100111', 3: '111001111001111', 4: '101101111001001', 5: '111100111001111', 6: '111100111101111', 7: '111001001001001', 8: '111101111101111', 9: '111101111001111' };
  var DIGITS = Object.keys(FONT).map(Number), LAMP_ROWS = ['top', 'second', 'middle', 'fourth', 'bottom'], LAMP_COLS = ['left', 'middle', 'right'];
  function lampRows(d) { return range(0, 5).map(function (i) { return FONT[d].slice(i * 3, i * 3 + 3).split('').map(Number); }); }
  function lampLines(d) { return lampRows(d).map(function (row, i) { return (i ? '         ' : 'lamps = [') + '[' + row.join(', ') + ']' + (i < 4 ? ',' : ']'); }); }
  function lampDiffs(a, b) { // the lamps that change from digit a to digit b
    return range(0, 15).filter(function (k) { return FONT[a].charAt(k) !== FONT[b].charAt(k); }).map(function (k) { return { r: Math.floor(k / 3), c: k % 3, to: Number(FONT[b].charAt(k)) }; });
  }
  function lookAlikes(d, say) { // digits one or two lamps away, each with the lamp that tells them apart
    return DIGITS.filter(function (n) { return n !== d && lampDiffs(d, n).length <= 2; }).map(function (n) {
      var x = lampDiffs(d, n)[0];
      return [n, (say || '') + 'In ' + (n === 8 ? 'an ' : 'a ') + n + ', the lamp at row ' + x.r + ', column ' + x.c + ' is ' + (x.to ? 'on. Here it is off.' : 'off. Here it is on.')];
    });
  }
  // from one digit to another by one lamp, or by one lamp off and one lamp on. Not the book's own 2 to 3
  var LAMP_CHANGES = [].concat.apply([], DIGITS.map(function (a) { return DIGITS.filter(function (b) {
    var d = a === b ? [] : lampDiffs(a, b);
    return (d.length === 1 || (d.length === 2 && d[0].to !== d[1].to)) && !(a === 2 && b === 3);
  }).map(function (b) { return [a, b]; }); }));
  function rc(x) { return [x.r, x.c]; }
  function rcTraps(x, more) { return [[[x.c, x.r], 'The row comes first, then the column.'], [[x.r + 1, x.c + 1], 'Count the rows and the columns from 0.']].concat(more || []); }

  kind('B2.2.2', {
    id: 'lamps', q: 11, land: 3, form: 'Translate', tag: 'the view', keeps: 'the row first, then the column', list: LAMP_CHANGES,
    make: function (r, item) {
      var a = item[0], b = item[1], d = lampDiffs(a, b), off = d.filter(function (x) { return !x.to; })[0], on = d.filter(function (x) { return x.to; })[0];
      var nr = r.int(0, 4), nc = r.int(0, 2), lit = lampRows(a)[nr][nc], article = b === 8 ? 'an ' : 'a ';
      var change = d.length === 1
        ? [seq('the lamp that changes: row, column', rc(d[0]), rcTraps(d[0])), num('its new value: 1 for on, 0 for off', d[0].to, [[1 - d[0].to, d[0].to ? 'In ' + article + b + ' this lamp is on, and 1 is on.' : 'In ' + article + b + ' this lamp is off, and 0 is off.']])]
        : [seq('the lamp that goes off: row, column', rc(off), rcTraps(off, [[rc(on), 'That lamp is off already.']])),
          seq('the lamp that comes on: row, column', rc(on), rcTraps(on, [[rc(off), 'That lamp is on already.']]))];
      return {
        spec: { lines: lampLines(a), to: b, lamp: [LAMP_ROWS[nr], LAMP_COLS[nc]] },
        stem: [P('The number on the front of a bus is made of small lamps. One digit is five rows of three lamps: 1 is on and 0 is off.'), LINES(lampLines(a))],
        parts: [
          part('The digit that the lamps show', [[num('the digit', a, lookAlikes(a))]]),
          part((d.length === 1 ? 'One line turns it into ' : 'Two lines turn it into ') + article + b, [change]),
          part('The line that turns ' + (lit ? 'off' : 'on') + ' the ' + LAMP_COLS[nc] + ' lamp of the ' + LAMP_ROWS[nr] + ' row is `lamps[r][c] = ' + (lit ? 0 : 1) + '`', [[
            seq('r, c', [nr, nc], [[[nc, nr], 'The row comes first, then the column.'], [[nr + 1, nc + 1], 'Count the rows and the columns from 0: the top row is row 0.']])]])
        ]
      };
    }
  });

  kind('B2.2.2', {
    id: 'run', q: 12, land: 3, form: 'Like that also can?', tag: 'the shape', keeps: 'the lamps and what they show', of: 60,
    make: function (r) {
      var d = r.pick(DIGITS), run = FONT[d].split('').map(Number), R = r.int(1, 4), C = r.int(0, 2), at = R * 3 + C, I, q, m;
      do { I = r.int(3, 14); } while (I === at);
      q = Math.floor(I / 3);
      m = I % 3;
      var left = 'Divide ' + I + ' by 3: the whole part is the row, and what is left over is the column.';
      return {
        spec: { line: 'run = ' + pyList(run), cell: [R, C], index: I },
        stem: [P('A technician says that the 15 lamps of a digit are wired one after another, row after row, so one list will do. The lamp at row `r` and column `c` is then `run[r * 3 + c]`.'), LINES(['run = ' + pyList(run)])],
        parts: [
          part('From two indexes to one', [[
            num('row ' + R + ', column ' + C + ' is `run[` ... `]`', at, [
              [R + C, 'The row is multiplied by 3, the number of lamps in a row.'],
              [C * 3 + R, 'The row is multiplied by 3, not the column.'],
              [R * 3, 'The column is added too.'],
              [(R + 1) * 3 + C, 'Rows are counted from 0, so ' + many(R, 'full row comes', 'full rows come') + ' before row ' + R + '.']]),
            num('that lamp: 1 for on, 0 for off', run[at], [[1 - run[at], 'Count along `run` from index 0 to the index of this lamp.']])
          ]]),
          part('From one index to two', [[
            num('`run[' + I + ']`: the row', q, [[m, left], [q + 1, 'Rows are counted from 0.']]),
            num('`run[' + I + ']`: the column', m, [[q, left], [m + 1, 'Columns are counted from 0.']])
          ]]),
          part('The digit that `run` shows', [[num('the digit', d, lookAlikes(d, 'Cut `run` into five rows of three. '))]],
            { why: 'In rows of three: ' + lampRows(d).map(function (row) { return row.join(' '); }).join(' / ') + '.' })
        ]
      };
    }
  });

  kind('B2.2.2', {
    id: 'rows', q: 13, land: 3, form: 'Sabo', tag: 'the rows', keeps: 'a loop inside a loop', bug: true, of: 60,
    make: function (r) {
      var n = r.int(4, 5), first = r.int(2, 4), s = r.int(2, n - 1), l = r.int(1, s - 1), few = r.int(1, first - 1);
      var lens = range(0, n).map(function (i) { return i === l ? first + 1 : i === s ? few : i > s ? r.int(1, 5) : first; });
      var pages = lens.map(function (len) { return range(0, len).map(function () { return r.pick([4, 6, 6, 8]); }); });
      var total = sum(pages.slice(0, s).map(function (row) { return sum(row.slice(0, first)); })) + sum(pages[s]);
      var lines = ['pages = [' + pages.map(pyList).join(', ') + ']'].concat(PY.gecko);
      return {
        spec: { lines: lines },
        stem: [P('Another block of the estate has flats on ' + n + ' levels. `pages` holds the number of pages of each flat, level by level. The gecko adds them up.'), LINES(lines, null, [4])],
        parts: [
          part('Three lengths', [[
            num('`len(pages)`', n, [[sum(lens), '`len(pages)` counts the rows. The flats are inside them.'], [n - 1, 'Count the inner lists: each is one row.']]),
            num('`len(pages[' + l + '])`', first + 1, [[first, 'That is the length of row 0. Count the items of row ' + l + '.'], [n, '`len(pages[' + l + '])` counts the flats in row ' + l + '.']]),
            num('`len(pages[' + s + '])`', few, [[first, 'That is the length of row 0. Count the items of row ' + s + '.'], [pages[s][few - 1], 'That is the value of an item. `len` counts the items.']])
          ]]),
          part('One flat is skipped before the program stops', [
            [seq('the flat that is skipped: row, column', [l, first], [
              [[first, l], 'The row comes first.'],
              [[l, first + 1], 'Count the columns from 0. At which column does line 4 stop in every row?']])],
            [seq('line 5 stops at: row, column', [s, few], [
              [[few, s], 'The row comes first.'],
              [[s, few - 1], 'That item is there: it is ' + pages[s][few - 1] + '.'],
              [[s, first - 1], 'The inner loop starts each row at column 0. Which is the first column that row ' + s + ' does not have?']])]
          ]),
          part('`total` when the program stops', [[num('`total`', total, [
            [total + pages[l][first], 'One flat is skipped, so its pages are not added.'],
            [total - sum(pages[s]), 'The row where the program stops is read as far as it goes, and those pages are added first.']])]],
            { why: 'Line 4 takes the length of row 0 for every row.' + (s < n - 1 ? ' The program stops in row ' + s + ', so it never reaches ' + (s === n - 2 ? 'row ' + (n - 1) : 'rows ' + (s + 1) + ' and ' + (n - 1)) + '.' : '')
              + ' `for col in range(len(pages[row])):` reads every row to its own end.' })
        ]
      };
    }
  });
});
