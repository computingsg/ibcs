/* The fresh questions of flat B3.1.1, Why objects? Only the page of this flat loads this script: see "Fresh questions"
   in site/README.md. tools/fresh/b3_0101.py answers each question again from the printed code. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, seq = K.seq, said = K.said, held = K.held, typedCode = K.typedCode, sameWidth = K.sameWidth, P = K.P, TABLE = K.TABLE, LINES = K.LINES, list = K.list, range = K.range, many = K.many;

  // the two programs of the flat, as its pages print them
  var CODE = K.listings('B3.1.1', {
    a: ['names = ["rocket", "claw", "chair"]', 'boxes = [40, 60, 50]', 'coins = [8, 12, 49]', '', 'def insert_coin(i):', '    coins[i] = coins[i] + 1', '', 'insert_coin(0)'],
    b: ['rocket = CoinMachine("rocket", 40, 8)', 'claw = CoinMachine("claw", 60, 12)', 'chair = CoinMachine("chair", 50, 49)', 'rocket.insert_coin()']
  }, {
    a: ['static String[] names = {"rocket", "claw", "chair"};', 'static int[] boxes = {40, 60, 50};', 'static int[] coins = {8, 12, 49};', '', 'static void insertCoin(int i) {', '    coins[i] = coins[i] + 1;', '}', '', 'insertCoin(0);'],
    b: ['CoinMachine rocket = new CoinMachine("rocket", 40, 8);', 'CoinMachine claw = new CoinMachine("claw", 60, 12);', 'CoinMachine chair = new CoinMachine("chair", 50, 49);', 'rocket.insertCoin();']
  });
  var quoted = function (names) { return names.map(function (x) { return '"' + x + '"'; }).join(', '); };
  // the row of a question: two to four machines of the row outside the mama shop
  var MACHINES = { rocket: 'a rocket ride', claw: 'a claw machine', chair: 'a massage chair', weigher: 'a weighing machine', pony: 'a pony ride', train: 'a train ride' }, ROW = Object.keys(MACHINES);
  var tick = function (x) { return '`' + x + '`'; };
  // lines that the pages do not print as they stand here, in both languages
  function BOTH(py, jv, cap) { var b = LINES(py, cap); b.java = { lines: jv }; return b; }
  // the coins of a row, no two of them the same: a number then belongs to one machine only
  function apart(r, boxes, draw) {
    for (var tries = 0; tries < 500; tries++) { var coins = boxes.map(draw); if (new Set(coins).size === coins.length) return coins; }
    throw new Error('no such row');
  }
  // both programs with another row of machines. last: what stands in the place of the last line, [Python, Java]
  function program(which, names, boxes, coins, fold, last, more) {
    var old = ['rocket', 'claw', 'chair'];
    last = last || ['# the coins of the table', '// the coins of the table'];
    more = more || {};
    if (which === 'a') {
      var all = quoted(names);
      return CODE('a', { cap: more.cap || 'Program A', fold: fold, mark: more.mark, jmark: more.jmark, edits: (more.edits || []).concat([['names = ["rocket", "claw", "chair"]', 'names = [' + all + ']'], ['boxes = [40, 60, 50]', 'boxes = [' + boxes.join(', ') + ']'], ['coins = [8, 12, 49]', 'coins = [' + coins.join(', ') + ']'], ['insert_coin(0)', last[0]]]),
        java: (more.java || []).concat([['names = {"rocket", "claw", "chair"}', 'names = {' + all + '}'], ['boxes = {40, 60, 50}', 'boxes = {' + boxes.join(', ') + '}'], ['coins = {8, 12, 49}', 'coins = {' + coins.join(', ') + '}'], ['insertCoin(0);', last[1]]]) });
    }
    var made = function (i, java) { return (java ? 'CoinMachine ' : '') + names[i] + ' = ' + (java ? 'new ' : '') + 'CoinMachine("' + names[i] + '", ' + boxes[i] + ', ' + coins[i] + ')' + (java ? ';' : ''); };
    var was = [[40, 8], [60, 12], [50, 49]].map(function (v, i) { return old[i] + ' = CoinMachine("' + old[i] + '", ' + v.join(', ') + ')'; });
    var wasJ = [[40, 8], [60, 12], [50, 49]].map(function (v, i) { return 'CoinMachine ' + old[i] + ' = new CoinMachine("' + old[i] + '", ' + v.join(', ') + ');'; });
    return CODE('b', { cap: more.cap || 'Program B', fold: fold, mark: more.mark, jmark: more.jmark, edits: [0, 1, 2].map(function (i) { return [was[i], made(i)]; }).concat([['rocket.insert_coin()', last[0]]]),
      java: [0, 1, 2].map(function (i) { return [wasJ[i], made(i, true)]; }).concat([['rocket.insertCoin();', last[1]]]) });
  }

  // ---------- question 1: another job, as a function of Program A and as a method of Program B ----------
  // Eight jobs, each on all three places of the row. Four give a value back and four change one. Five need only the index, so that
  // the method's brackets are empty, and three need one more value, which stays in them. Three use two lists, and five use one.
  // body: line 6 in Python and in Java. more: the second value that the job needs. sets: the list that it changes. does: the result
  var JOBS = [
    { py: 'room', jv: 'room', type: 'int', body: 'return boxes[i] - coins[i]', uses: ['boxes', 'coins'], does: function (m) { return m.box - m.coins; } },
    { py: 'take_out', jv: 'takeOut', type: 'void', body: 'coins[i] = coins[i] - n', more: true, uses: ['coins'], sets: 'coins', does: function (m, n) { return m.coins - n; } },
    { py: 'is_full', jv: 'isFull', type: 'boolean', body: 'return coins[i] == boxes[i]', uses: ['boxes', 'coins'], does: function (m) { return m.coins === m.box; } },
    { py: 'empty_box', jv: 'emptyBox', type: 'void', body: 'coins[i] = 0', uses: ['coins'], sets: 'coins', does: function () { return 0; } },
    { py: 'label', jv: 'label', type: 'String', body: 'return names[i] + " " + str(coins[i])', java: 'return names[i] + " " + coins[i]', uses: ['names', 'coins'], does: function (m) { return m.name + ' ' + m.coins; } },
    { py: 'new_box', jv: 'newBox', type: 'void', body: 'boxes[i] = n', more: true, uses: ['boxes'], sets: 'boxes', does: function (m, n) { return n; } },
    { py: 'is_low', jv: 'isLow', type: 'boolean', body: 'return coins[i] < n', more: true, uses: ['coins'], does: function (m, n) { return m.coins < n; } },
    { py: 'double_box', jv: 'doubleBox', type: 'void', body: 'boxes[i] = boxes[i] * 2', uses: ['boxes'], sets: 'boxes', does: function (m) { return m.box * 2; } }
  ];
  kind('B3.1.1', {
    id: 'where', q: 1, land: 1, form: 'Compare', tag: 'where the job lives', keeps: 'one job, as a function and as a method', list: range(0, 60),
    make: function (r, item) {
      var job = JOBS[item % JOBS.length], at = Math.floor(item / JOBS.length) % 3, alone = !job.more;
      var names = r.sample(ROW, 3), boxes = r.sample([30, 40, 50, 60, 80], 3), coins = apart(r, boxes, function (b, i) { return job.py === 'is_full' && Math.floor(item / JOBS.length) % 2 && i === at ? b : r.int(4, b - 6); });
      var n = job.py === 'take_out' ? r.int(2, Math.min(9, coins[at] - 1)) : job.py === 'new_box' ? r.pick([20, 70, 90, 100]) : coins[at] + r.pick([-3, -1, 0, 1, 4]);
      var machine = function (i) { return { name: names[i], box: boxes[i], coins: coins[i] }; }, does = function (i) { return job.does(machine(i), n); };
      var who = names[at], given = job.type !== 'void', args = alone ? String(at) : at + ', ' + n, rest = alone ? '' : String(n);
      var call = [job.py + '(' + args + ')', job.jv + '(' + args + ')'];
      var last = given ? ['print(' + call[0] + ')', 'System.out.println(' + call[1] + ');'] : [call[0], call[1] + ';'];
      var head = alone ? ['i', 'int i'] : ['i, n', 'int i, int n'];
      var options = ROW.filter(function (x) { return names.indexOf(x) >= 0; });
      var mine = [who + '.' + job.py + '(' + rest + ')', who + '.' + job.jv + '(' + rest + ')' + (given ? '' : ';')];
      var forms = given ? [mine[0], mine[1], mine[1] + ';'].filter(function (x, i, all) { return all.indexOf(x) === i; }) : [mine[0], mine[0] + ';', mine[1]];   // as in question 2 of the stairs
      var wrong = names.filter(function (x) { return x !== who; }).map(function (x) { return [x + '.' + job.py + '(' + rest + ')', 'The call of Program A names index ' + at + '. The first place of each list is index 0.']; }).concat([
        [call[0], 'That is the call of Program A. In Program B the object is asked: its name, a dot, then the method.'],
        [who + '.' + call[0], 'The object stands before the dot already. Does its method still need an index?'],
        alone ? null : [who + '.' + job.py + '()', 'The object knows its own box and coins. What does it not know?'],
        [who + '.' + job.py, 'A call needs its brackets, even when they are empty.'],
        given ? ['print(' + mine[0] + ')', 'Type the call alone, without `print`.'] : null,
        given ? ['System.out.println(' + mine[1] + ');', 'Type the call alone, without the print.'] : null,
        [(job.sets || job.uses[0]) + '.' + job.py + '(' + rest + ')', 'Program B has no lists. Which object is asked?'],
        ['CoinMachine.' + job.py + '(' + rest + ')', 'That asks the class. Whose box is it? Name the object.']
      ]);
      var all3 = ['names', 'boxes', 'coins'], others = all3.filter(function (l) { return job.uses.indexOf(l) < 0; });
      var lists = seq('the lists, in any order', job.uses, job.uses.length === 2
        ? [[[job.uses[0]], 'Read line 6 to its end: each `[i]` stands behind the name of a list.'], [[job.uses[1]], 'Read line 6 from its start: each `[i]` stands behind the name of a list.'], [all3, 'The program has three lists. Does line 6 name them all?']]
        : [[others.indexOf('names') >= 0 ? ['names'].concat(job.uses) : null, 'You look the machine up in `names`. Does the function do that too? Read line 6.'], [all3, 'The program has three lists. Does line 6 name them all?'],
          [job.uses.concat(others.filter(function (l) { return l !== 'names'; })), 'Read line 6 once more, and count the lists that stand in it.']]);
      lists.set = true;
      var right = does(at), near = [0, 1, 2].filter(function (i) { return i !== at; }), slip = 'Those numbers belong to another machine. The first place of each list is index 0.', result, label = given ? 'what it prints' : '`' + job.sets + '[' + at + ']` now';
      if (job.type === 'boolean') {
        result = pick('what it prints (Java uses small letters)', ['True', 'False'], right ? 'True' : 'False', [[right ? 'False' : 'True',
          'Put the numbers at index ' + at + ' into line 6, and read it again.']]);
      } else if (job.type === 'String') {
        result = said(label, right, near.map(function (i) { return [does(i), 'That is another machine. The first place of each list is index 0.']; }).concat([
          [who, 'The line adds something after the name.'], [names[at] + ' ' + boxes[at], 'That is the box. Which list does line 6 name last?'], [names[at] + coins[at], 'Line 6 puts a space between the two.']]));
      } else {
        result = num(label, right, near.map(function (i) { return [does(i), slip]; }).concat(
          job.py === 'room' ? [[coins[at], 'Those are the coins in the box now. How many more does it take?'], [boxes[at], 'That is the whole box. Some coins are in it.'], [boxes[at] + coins[at], 'Line 6 takes the coins away from the box.']]
            : job.py === 'take_out' ? [[coins[at], 'That is the number before the call.'], [coins[at] + n, 'Line 6 takes coins out.'], [n, 'That is the number of coins taken out. How many stay?']]
              : job.py === 'empty_box' ? [[coins[at], 'That is the number before the call.'], [coins[at] - 1, 'Read line 6: it takes nothing away from the old number. What does it put there?'], [1, 'Read line 6: which number does it put into the list?']]
                : job.py === 'new_box' ? [[boxes[at], 'That is the number before the call.'], [boxes[at] + n, 'Line 6 adds nothing. The new number takes the place of the old one.'], [coins[at], 'Those are the coins. Which list does line 6 change?']]
                  : [[boxes[at], 'That is the number before the call.'], [coins[at] * 2, 'Those are the coins. Which list does line 6 change?'], [boxes[at] + 2, 'Line 6 has a `*`, not a `+`.']]));
      }
      var away = alone ? 'The object before the dot holds its own values, so nothing is left for the brackets.' : 'The object before the dot holds its own values, so the index goes. The ' + n + ' stays: no object holds it.';
      return {
        spec: { names: names, boxes: boxes, coins: coins, head: 'def ' + job.py + '(' + head[0] + '):', body: job.body, last: last[0], java: job.jv },
        stem: [
          P('The owner takes `insert_coin` out of Program A and puts another job in its place. The last line calls it once.'),
          program('a', names, boxes, coins, false, last, { mark: [5, 6, 8], jmark: [5, 6, 9],
            edits: [['def insert_coin(i):', 'def ' + job.py + '(' + head[0] + '):'], ['coins[i] = coins[i] + 1', job.body]],
            java: [['static void insertCoin(int i) {', 'static ' + job.type + ' ' + job.jv + '(' + head[1] + ') {'], ['coins[i] = coins[i] + 1;', (job.java || job.body) + ';']] })
        ],
        parts: [
          part('The machine that this call is about', [[pick('the machine', options, who, names.map(function (x, i) { return i === at ? null : [x, 'The ' + x + ' stands at index ' + i + ' of `names`. Which index does the call give?']; }))]]),
          part('Every list that the function reads or changes', [[lists]], { why: job.uses.indexOf('names') >= 0 ? 'Line 6 names `names` and `coins`. The box does not matter for this job.' : 'Line 6 names ' + (job.uses.length === 2 ? '`boxes` and `coins`' : '`' + job.uses[0] + '` only') + '. You need `names` to know which machine it is. The function does not.' }),
          part('Program B gets the same job as a method of its class, with the same name. Its call for this machine, in Python or in Java', [[sameWidth([typedCode('the call' + (given ? ', without the print' : ''), forms, wrong, mine[0])])[0]]], { why: away }),
          part(given ? 'The last line of Program A' : 'After the call', [[result]], { why: job.type === 'boolean' ? 'At index ' + at + ' stand ' + (job.more ? coins[at] + ' coins, and ' + coins[at] + ' is ' + (right ? '' : 'not ') + 'less than ' + n + '.' : coins[at] + ' coins in a box for ' + boxes[at] + '.') : null })
        ].map(function (p) { if (p.why == null) delete p.why; return p; })
      };
    }
  });

  kind('B3.1.1', {
    id: 'coins', q: 2, land: 1, form: 'Trace', tag: 'the program', keeps: 'three coins, one job, two programs', of: 60,
    make: function (r) {
      var names = r.shuffle(['rocket', 'claw', 'chair']), boxes = r.sample([30, 40, 50, 60, 80], 3), full = r.int(0, 2), other = (full + r.int(1, 2)) % 3, last = 3 - full - other;
      var twice = r.bool(), calls = r.shuffle(twice ? [full, full, other] : [full, other, r.bool() ? other : last]);   // the full box gets one coin or two
      var coins = boxes.map(function (b, i) { return i === full ? b - (twice ? 2 : 1) : i === other && r.bool(0.4) ? b - 3 : r.int(3, b - 12); });   // at times one more box is almost full
      var after = [], now = coins.slice();
      calls.forEach(function (i) { now[i] += 1; after.push(now.slice()); });
      var order = '`' + names.join('`, `') + '`', at = function (i) { return names[i]; };
      var b2 = at(calls[1]), i3 = calls[2];
      var wrongName = names.filter(function (x) { return x !== b2; }).map(function (x) { return [x + '.insert_coin()', 'Program A puts coin 2 in at index ' + calls[1] + '. Which name stands there in `names`? The first place is index 0.']; });
      var wrongPlace = [0, 1, 2, 3].filter(function (i) { return i !== i3; }).map(function (i) { return ['insert_coin(' + i + ')', 'Find `"' + at(i3) + '"` in `names`, and count the places from 0.']; });
      var gaps = sameWidth([
        typedCode('gap 1, in Program B', [b2 + '.insert_coin()', b2 + '.insert_coin();', b2 + '.insertCoin();'], wrongName.concat([
          ['insert_coin(' + calls[1] + ')', 'That is the call of Program A. In Program B the object is asked: its name, a dot, then the method.'],
          ['insert_coin()', 'Whose coin is it? In Program B the name of the object stands in front of the dot.'],
          [b2 + '.insert_coin(' + calls[1] + ')', 'This object keeps its own coins, so its method needs no index.'],
          [b2 + '.insert_coin', 'Without brackets the method is named and not called.']
        ]), b2 + '.insert_coin()'),
        typedCode('gap 2, in Program A', ['insert_coin(' + i3 + ')', 'insert_coin(' + i3 + ');', 'insertCoin(' + i3 + ');'], wrongPlace.concat([
          [at(i3) + '.insert_coin()', 'That is the call of Program B. Program A has no objects: it has a function and three lists.'],
          ['insert_coin("' + at(i3) + '")', '`i` is a place in the lists, and a name is not a place. Where does the name stand?'],
          ['insert_coin(' + at(i3) + ')', '`i` is a place in the lists. Program A has nothing called `' + at(i3) + '`.']
        ]), 'insert_coin(' + i3 + ')')
      ]);
      var slip = function (k) { // the coin in the next place, as one who counts from 1 would put it
        var wrong = (k ? after[k - 1] : coins).slice(), to = calls[k] - 1;
        if (to < 0) return null;
        wrong[to] += 1;
        return [wrong, 'The first place of each list is index 0.'];
      };
      var A = function (i) { return '`insert_coin(' + i + ')`'; }, B = function (i) { return '`' + at(i) + '.insert_coin()`'; };
      return {
        spec: { names: names, boxes: boxes, coins: coins, calls: calls },
        stem: [
          P('On another day the row starts like this. Three coins go in, and each row of the table is one coin for both programs.'),
          program('a', names, boxes, coins), program('b', names, boxes, coins),
          TABLE(['coin', 'Program A', 'Program B'], [['1', A(calls[0]), B(calls[0])], ['2', A(calls[1]), 'gap 1'], ['3', 'gap 2', B(calls[2])]], null, true)
        ],
        parts: [
          part('The two gaps, in Python or in Java', [[gaps[0]], [gaps[1]]]),
          part('The coins in the boxes of ' + order + ', in this order', [[
            seq('after coin 1', after[0], [slip(0), [coins, 'That is the row before coin 1.']]),
            seq('after coin 3', after[2], [slip(2), [after[1], 'That is the row after coin 2.']])
          ]], { show: [TABLE(['after coin'].concat(names.map(function (x) { return '`' + x + '`'; })), after.map(function (row, k) { return [String(k + 1)].concat(row.map(String)); }))] }),
          part('The box that is full after coin 3', [[
            pick('the full box', ['rocket', 'claw', 'chair'], at(full), [0, 1, 2].filter(function (i) { return i !== full; }).map(function (i) { return [at(i), 'The ' + at(i) + ' holds ' + after[2][i] + ' coins. How many does its box take?']; }))
          ]], { why: 'The box of the ' + at(full) + ' takes ' + boxes[full] + ' coins, and ' + after[2][full] + ' are in it. In Program B the object `' + at(full) + '` holds both numbers. In Program A they stand at index ' + full + ' of two lists: ' + list(boxes) + ' and ' + list(after[2]) + '.' })
        ]
      };
    }
  });

  // ---------- question 3: one list of Program A is sorted alone, before the report ----------
  // A different list each time. Of 60 reports, 24 have no true line left, 18 have one by luck, 9 have two, and in 9 the list was in
  // order already, so that every line is still true and the mistake does not show.
  var WISH = { names: 'the names in alphabetical order', coins: 'the machine with the fewest coins first', boxes: 'the machine with the smallest box first' };
  kind('B3.1.1', {
    id: 'report', q: 3, land: 2, form: 'Sabo', bug: true, tag: 'the order of one list', keeps: 'Program A and its report', list: range(0, 60),
    make: function (r, item) {
      var sortedList = ['names', 'coins', 'boxes'][item % 3], goal = [0, 1, 0, 2, 1, 0, 9, 1, 0, 2, 0, 1, 0, 1, 9, 2, 0, 1, 0, 9][Math.floor(item / 3)];   // 9: all of them
      var size = goal === 2 ? 4 : 3 + item % 2, names, boxes, coins, now, same, tries = 0;
      var inOrder = function (a) { return typeof a[0] === 'number' ? K.sorted(a) : a.slice().sort(); };
      do {
        if (++tries > 5000) throw new Error('no such row');
        names = r.sample(ROW, size); boxes = r.sample([20, 30, 40, 50, 60, 70, 80], size); coins = boxes.map(function (b) { return r.int(3, b); });
        now = { names: names.slice(), boxes: boxes.slice(), coins: coins.slice() };
        now[sortedList] = inOrder(now[sortedList]);
        same = range(0, size).filter(function (i) { return now[sortedList][i] === { names: names, boxes: boxes, coins: coins }[sortedList][i]; });
      } while (new Set(coins).size < size || same.length !== (goal === 9 ? size : goal));
      // the machine that the question asks for: most often one whose line has gone wrong
      var lost = range(0, size).filter(function (i) { return same.indexOf(i) < 0; }), was = lost.length && (r.bool(0.75) || !same.length) ? r.pick(lost) : r.pick(same), who = names[was];
      var at = now.names.indexOf(who), what = { names: 'name', coins: 'coins', boxes: 'box' }[sortedList];
      var before = { names: names, boxes: boxes, coins: coins }[sortedList], down = now[sortedList].slice().reverse();
      var own = function (list, what2) { return [list[was], 'That is the ' + what2 + ' of the ' + who + ' before the new line. Write the three lists under each other as they are now, and find the ' + who + '.']; };
      var first = names.map(function (x, i) { return { name: x, box: boxes[i], coins: coins[i] }; }).sort(function (x, y) { return x[what] < y[what] ? -1 : 1; })[0];
      var over = range(0, size).filter(function (i) { return now.coins[i] > now.boxes[i]; })[0];
      var luck = same.length === size ? 'The list was in this order before the line, so nothing moved. The mistake is there, and today nobody sees it.'
        : same.length ? 'Still true: ' + same.map(function (i) { return now.names[i]; }).join(', ') + '. ' + (same.length === 1 ? 'Its value' : 'Their values') + ' in `' + sortedList + '` stood in the right place already. That is luck.'
          : 'None. Every value of `' + sortedList + '` has moved to another index.';
      if (over != null) luck += ' And read the line of the ' + now.names[over] + ': ' + now.coins[over] + ' coins in a box for ' + now.boxes[over] + ' cannot be true at all.';
      return {
        spec: { names: names, boxes: boxes, coins: coins, sort: sortedList, who: who },
        stem: [
          P('At closing time Program A prints a report. Each line has the name, the coins and the box of one index, such as `bumboat 3 of 20`.'),
          P('The owner wants ' + WISH[sortedList] + ', and adds the last line of this program before the report. (In Java it needs an import.)'),
          program('a', names, boxes, coins, false, [sortedList + '.sort()', 'Arrays.sort(' + sortedList + ');'], { mark: [8], jmark: [9] })
        ],
        parts: [
          part('The list `' + sortedList + '` after the new line', [[seq('`' + sortedList + '`', now[sortedList], [[before, 'That is the list before the new line.'], [down, sortedList === 'names' ? 'In alphabetical order, a comes before z.' : 'The smallest number comes first.']])]]),
          part('What the report says of the ' + who, [[
            num('the coins', now.coins[at], [sortedList === 'boxes' ? null : own(coins, 'number of coins')].concat(now.coins.map(function (c, i) { return i === at ? null : [c, 'Read one index in all three lists: the one where the ' + who + ' stands now.']; }))),
            num('the box', now.boxes[at], [sortedList === 'coins' ? null : own(boxes, 'box')].concat(now.boxes.map(function (b, i) { return i === at ? null : [b, 'Read one index in all three lists: the one where the ' + who + ' stands now.']; })))
          ]], { show: [TABLE(['index'].concat(range(0, size).map(String)), [['`names`'].concat(now.names.map(function (x) { return '"' + x + '"'; })), ['`boxes`'].concat(now.boxes.map(String)), ['`coins`'].concat(now.coins.map(String))], 'Program A after the new line')] }),
          part('The report has ' + size + ' lines', [[num('how many of them are still true', same.length, range(0, size + 1).filter(function (k) { return k !== same.length; }).map(function (k) {
            return [k, k === size ? 'Take each name, and compare its numbers in the report with its numbers in the program above.' : 'Go through the names one by one. A line is true when its name still meets its own coins and its own box.'];
          }))]], { why: luck }),
          part('Program B holds its objects in one list, and sorts the objects by `' + what + '`. The first line of its report', [[
            pick('the name', names, first.name, names.filter(function (x) { return x !== first.name; }).map(function (x) { return [x, 'The objects are in order of `' + what + '` now. Which one comes first?']; })),
            num('the coins', first.coins, [now.coins[0] !== first.coins ? [now.coins[0], 'That stands at index 0 of Program A. An object brings its own coins along.'] : null].concat(coins.map(function (c) { return c === first.coins ? null : [c, 'Whose coins are they? Look for the machine in the program above.']; }))),
            num('the box', first.box, [now.boxes[0] !== first.box ? [now.boxes[0], 'That stands at index 0 of Program A. An object brings its own box along.'] : null].concat(boxes.map(function (b) { return b === first.box ? null : [b, 'Whose box is it? Look for the machine in the program above.']; })))
          ]], { why: 'Sorting objects moves whole machines. Each one brings its name, its box and its coins along, so every line of this report is true.' })
        ]
      };
    }
  });

  // ---------- question 4: one more machine joins, and one of its three values is forgotten ----------
  // Any of the three lists can be the short one. Four lines follow, and the program stops at line 1 (6 questions), 2 (15), 3 (15),
  // 4 (9) or not at all (15), because no line asks the short list for the new machine. Lines that come after the stop never run.
  var SHORT = ['names', 'boxes', 'coins'], VALUE = { names: 'its name', boxes: 'its box', coins: 'its coins' };
  var pyLine = { coin: function (i) { return 'insert_coin(' + i + ')'; }, room: function (i) { return 'print(boxes[' + i + '] - coins[' + i + '])'; }, both: function (i, a, b) { return 'print(' + a + '[' + i + '], ' + b + '[' + i + '])'; }, one: function (i, a) { return 'print(' + a + '[' + i + '])'; } };
  var jvLine = { coin: function (i) { return 'insertCoin(' + i + ');'; }, room: function (i) { return 'System.out.println(boxes[' + i + '] - coins[' + i + ']);'; }, both: function (i, a, b) { return 'System.out.println(' + a + '[' + i + '] + " " + ' + b + '[' + i + ']);'; }, one: function (i, a) { return 'System.out.println(' + a + '[' + i + ']);'; } };
  function askLine(what, i, a, b) { // one line that the program goes on with, and the lists that it asks for place i
    return { py: pyLine[what](i, a, b), jv: jvLine[what](i, a, b), i: i, coin: what === 'coin', asks: what === 'coin' ? ['coins'] : what === 'room' ? ['boxes', 'coins'] : what === 'both' ? [a, b] : [a] };
  }
  kind('B3.1.1', {
    id: 'joins', q: 4, land: 2, form: 'Zhng it', tag: 'one more machine', keeps: 'both programs, a row of three', list: range(0, 60),
    make: function (r, item) {
      var stop = [2, 3, 0, 4, 2, 3, 0, 1, 2, 3, 0, 4, 2, 3, 0, 1, 2, 3, 0, 4][item % 20], short = SHORT[Math.floor(item / 20)];   // stop 0: no line stops the program
      var four = r.sample(ROW, 4), names = four.slice(0, 3), now = four[3], all = r.sample([20, 30, 40, 50, 60, 70, 80], 4), boxes = all.slice(0, 3), box = all[3];
      var coins = apart(r, boxes, function (b) { return r.int(5, b - 8); }), has = r.bool(0.3) ? 0 : r.int(2, 9);
      var lists = { names: names.concat(now), boxes: boxes.concat(box), coins: coins.concat(has) };
      lists[short] = lists[short].slice(0, 3);
      var at = r.int(0, 2), who = names[at];   // the machine whose coins are counted at the end
      var every = [askLine('coin', 3), askLine('room', 3), askLine('both', 3, 'names', 'boxes'), askLine('both', 3, 'names', 'coins'), askLine('one', 3, 'names'), askLine('one', 3, 'boxes'), askLine('one', 3, 'coins')];
      var safe = r.shuffle(every.filter(function (l) { return l.asks.indexOf(short) < 0; })), ends = r.shuffle(every.filter(function (l) { return l.asks.indexOf(short) >= 0; }));
      var coin = askLine('coin', at), other = askLine('one', (at + r.int(1, 2)) % 3, r.pick(['boxes', 'coins'])), lines;
      if (stop === 0) lines = r.shuffle([coin, r.bool() ? coin : other, safe[0], safe[1]]);
      else if (stop === 1) lines = [ends[0]].concat(r.shuffle([coin, r.bool() ? coin : other, safe[0]]));
      else if (stop === 2) lines = [r.bool(0.7) ? coin : safe[0], ends[0]].concat(r.shuffle([coin, r.bool() ? other : ends[1]]));
      else if (stop === 3) lines = r.shuffle([coin, safe[0]]).concat([ends[0], coin]);
      else lines = r.shuffle([coin, r.bool() ? coin : other, safe[0]]).concat([ends[0]]);
      var ran = stop ? lines.slice(0, stop - 1) : lines, hits = function (ls) { return ls.filter(function (l) { return l.coin && l.i === at; }).length; };
      var end = coins[at] + hits(ran), asked = coins[at] + hits(lines);
      var option = function (k) { return k ? 'line ' + k : 'none'; }, options = [1, 2, 3, 4, 0].map(option);
      var place = function (l) { return l.asks.map(tick).join(' and of '); };
      var lineTraps = [1, 2, 3, 4, 0].filter(function (k) { return k !== stop; }).map(function (k) {
        var l = lines[k - 1];
        if (!k) return [option(0), 'Look for the lines that ask a list for index 3. Does each of those lists have four values?'];
        if (stop && k > stop && l.asks.indexOf(short) >= 0 && l.i === 3) return [option(k), 'That line cannot run to its end either. Does the program come as far as this line?'];
        return [option(k), l.i === 3 ? 'That line asks for index 3 of ' + place(l) + '. Count the values there.' : 'That line asks for index ' + l.i + '. Every list has a value there.'];
      });
      var told = has ? 'Its box holds ' + box + ' coins, and ' + has + ' are in it.' : 'Its box holds ' + box + ' coins, and it is empty.';
      if (has && r.bool()) told = has + ' coins are in it, and its box holds ' + box + '.';
      var made = [now + ' = CoinMachine("' + now + '", ' + box + ', ' + has + ')', 'CoinMachine ' + now + ' = new CoinMachine("' + now + '", ' + box + ', ' + has + ');'];
      var swapped = 'Look at a line of Program B above. Which of its two numbers is the box, and which is the coins?', two = 'A machine remembers three values. Count the values in your brackets.';
      var wrong = [
        [now + ' = CoinMachine("' + now + '", ' + has + ', ' + box + ')', swapped], ['CoinMachine ' + now + ' = new CoinMachine("' + now + '", ' + has + ', ' + box + ');', swapped],
        [now + ' = CoinMachine("' + now + '", ' + box + ')', two], ['CoinMachine ' + now + ' = new CoinMachine("' + now + '", ' + box + ');', two],
        [now + ' = CoinMachine(' + now + ', ' + box + ', ' + has + ')', 'The name is a piece of text, so it stands in quotes.'], ['CoinMachine ' + now + ' = new CoinMachine(' + now + ', ' + box + ', ' + has + ');', 'The name is a piece of text, so it stands in quotes.'],
        ['CoinMachine("' + now + '", ' + box + ', ' + has + ')', 'This makes an object and gives it no name. How would the next line find it?'], ['new CoinMachine("' + now + '", ' + box + ', ' + has + ');', 'This makes an object and gives it no name. How would the next line find it?'],
        [now + ' = new CoinMachine("' + now + '", ' + box + ', ' + has + ')', 'That is half Python and half Java. Python has no `new`, and Java needs the class in front and a semicolon.'], [now + ' = new CoinMachine("' + now + '", ' + box + ', ' + has + ');', 'In Java the class also stands in front of the object\'s name.'],
        [made[0] + ';', 'Python needs no semicolon here, and Java needs more: read its line for the ' + names[0] + '.'],
        ['CoinMachine ' + now + ' = CoinMachine("' + now + '", ' + box + ', ' + has + ');', 'In Java the word `new` makes the object.']
      ];
      var gone = short, message = 'an `IndexError` in Python, an `ArrayIndexOutOfBoundsException` in Java';
      return {
        spec: { names: names, boxes: boxes, coins: coins, joins: [now, box, has], lists: lists, lines: lines.map(function (l) { return l.py; }), who: who },
        stem: [
          P('One more machine joins the row: ' + MACHINES[now] + '. ' + told + ' The owner adds it to the lists of Program A and forgets one of its values.'),
          program('a', lists.names, lists.boxes, lists.coins, false, ['# then the four lines', '// then the four lines'], { mark: [1, 2, 3], jmark: [1, 2, 3] }),
          BOTH(lines.map(function (l) { return l.py; }), lines.map(function (l) { return l.jv; }), 'The four lines that come next'),
          program('b', names, boxes, coins, 'Program B, for the last part', ['# the new line comes here', '// the new line comes here'], { mark: [4], jmark: [4] })
        ],
        parts: [
          part('The value of the ' + now + ' that the owner forgot', [[pick('the value', ['its name', 'its box', 'its coins'], VALUE[short], SHORT.filter(function (l) { return l !== short; }).map(function (l) { return [VALUE[l], 'Count the values of `' + l + '`. Is that the list that is too short?']; }))]]),
          part('The four lines run in order. The first one that stops the program', [[pick('it stops at', options, option(stop), lineTraps)]], { why: stop
            ? (lines[stop - 1].coin ? 'Line ' + stop + ' calls the function for index 3, and `' + gone + '[3]` is not there: ' : 'Line ' + stop + ' asks for `' + gone + '[3]`, which is not there: ') + message + '. The message points at the line that asked, and not at the list that is one value short.'
            : 'No line asks for `' + gone + '[3]`. The mistake is there all the same, and it waits for the first line that needs the value.' }),
          part('The coins in the box of the ' + who + ' when the program ends', [[num('coins', end, [[asked, stop ? 'Nothing runs after the line that stops the program.' : 'Count the lines that give the ' + who + ' a coin.'],
            [coins[at], 'Look for the ' + who + '\'s index among the lines that ran.'], [end + 1, 'Count the calls for index ' + at + ' among the lines that ran.'], [coins[(at + 1) % 3], 'That is another machine. The first place of each list is index 0.'], [coins[(at + 2) % 3], 'That is another machine. The first place of each list is index 0.']])]]),
          part('Program B needs one new line for the ' + now + ', with all its values. Call the object `' + now + '`', [[sameWidth([typedCode('the line, in Python or in Java', made, wrong, made[0])])[0]]], { why: 'In Program B a forgotten value cannot wait. Without one of the three, this line itself stops with a `TypeError` in Python, and Java refuses to compile it.' })
        ]
      };
    }
  });

  // ---------- question 5: a new kind of value for every machine, and then more machines ----------
  // The learner counts the lines that change, for other numbers. Of 60 questions, Program A changes in fewer lines in 24, Program B
  // in 24, and both in the same number in 12. Half of them count the class in Python and half in Java.
  var VALUES = [['year', 'the year it was bought'], ['colour', 'its colour'], ['tested', 'the day of its last test'], ['socket', 'the number of its power socket']];
  kind('B3.1.1', {
    id: 'value', q: 5, land: 2, form: 'Predict', tag: 'one more value', keeps: 'both programs, other numbers of machines', list: range(0, 60),
    make: function (r, item) {
      var goal = ['A', 'B', 'A', 'B', 'same'][item % 5], java = Math.floor(item / 5) % 2 === 1, lang = java ? 'Java' : 'Python', n, v, m, c, a, b, tries = 0;
      do {
        if (++tries > 5000) throw new Error('no such numbers');
        n = r.int(4, 12); v = r.int(1, 2); m = r.int(1, 8);
        c = java ? 1 + 2 * v : 1 + v;                      // the constructor's first line, and for each value one new line in Python and two in Java
        a = [v, m * (3 + v)]; b = [n + c, m];
      } while ((a[0] + a[1] < b[0] + b[1] ? 'A' : a[0] + a[1] > b[0] + b[1] ? 'B' : 'same') !== goal);
      var kinds = r.sample(VALUES, v), sums = [a[0] + a[1], b[0] + b[1]], other = n + (java ? 1 + v : 1 + 2 * v), names = { A: 'Program A', B: 'Program B', same: 'the same' };
      var add = 'Add both changes for each program, and compare the two sums.';
      return {
        spec: { machines: n, values: kinds.map(function (k) { return k[0]; }), lang: lang, join: m },
        stem: [
          P('The row has grown to ' + n + ' machines. Each list of Program A holds ' + n + ' values, and ' + n + ' lines of Program B make a machine.'),
          P('**First** every machine must also remember ' + kinds.map(function (k) { return k[1]; }).join(' and ') + '. For this, the class of Program B changes in ' + c + ' lines in ' + lang + '. **Later** ' + many(m, 'more machine joins', 'more machines join, one at a time') + '.'),
          P('Count the lines that are new or changed. A line that changes again counts again.'),
          CODE('a', { cap: 'Program A', fold: 'Program A, as the book prints it' }), CODE('b', { cap: 'Program B', fold: 'Program B, as the book prints it' })
        ],
        parts: [
          part('The first change, in ' + lang, [
            [num('Program A', a[0], [[n, 'Look at the line of `boxes` in Program A. Does it hold one machine, or one kind of value?'], [n * v, 'Look at the line of `boxes` in Program A. How many values can one line hold?'], [3 + v, 'No machine joins yet, so the three old lists stay as they are.'],
              [3, 'The three old lists stay as they are. Where do the new values stand?'], [0, 'The new values must stand somewhere.'], [v === 1 ? 2 : 1, 'Count the kinds of value that are new.']])],
            [num('Program B with its class', b[0], [[n, 'Those are the lines that make the machines. Does the class stay as it is?'], [c, 'Those are the lines of the class. Who gives each machine its own value?'], [v === 2 ? 2 * n + c : null, 'A line that gets two new values is still one changed line.'],
              [other, 'That is the count for ' + (java ? 'Python' : 'Java') + '. Read how many lines of the class change in ' + lang + '.'], [1 + c, 'How many lines make a machine now? Each of them must give the new value.'], [3 + c, 'The book\'s row had three machines. How many has this one?']])]
          ], { why: 'Program A gets ' + many(v, 'new list', 'new lists') + '. In Program B each of the ' + n + ' lines that make a machine changes, and ' + c + ' lines of the class: ' + n + ' + ' + c + ' = ' + b[0] + '.' }),
          part(m === 1 ? 'The machine that joins later' : 'The ' + m + ' machines that join later', [[
            num('Program A', a[1], [[3 * m, 'After the first change Program A has more than three lists.'], [m, 'In Program A a new machine needs a place in every list.'], [3 + v, 'That is for one machine. How many join?'], [v * m, 'The old lists get a value for each new machine too.'], [3, 'Count the lists that Program A has by now, and the machines that join.']]),
            num('Program B', b[1], [[m * (3 + v), 'That is Program A. What does Program B need for one more machine?'], [m + c, 'The class stays as it is when a machine joins.'], [m * (1 + c), 'The class stays as it is when a machine joins.'], [n + m, 'The lines of the old machines stay as they are.'], [1, 'That is for one machine. How many join?'], [0, 'Each new machine must be made somewhere.']])
          ]], { why: 'Program A has ' + (3 + v) + ' lists by now, and all of them change for each machine: ' + m + ' × ' + (3 + v) + ' = ' + a[1] + '. Program B needs one new line for each.' }),
          part('Both changes together', [[pick('fewer new or changed lines', ['Program A', 'Program B', 'the same'], names[goal], ['A', 'B', 'same'].filter(function (g) { return g !== goal; }).map(function (g) { return [names[g], add]; }))]],
            { why: 'Program A: ' + a[0] + ' + ' + a[1] + ' = ' + sums[0] + '. Program B: ' + b[0] + ' + ' + b[1] + ' = ' + sums[1] + '. A new kind of value costs Program B more, and a new machine costs Program A more. So it depends on what joins, and how often.' })
        ]
      };
    }
  });

  // ---------- question 6: from three lists to one card, and back ----------
  // Half of the questions stay at the cobbler's, and the others go to a watch stall, a picture framer and a bookbinder (ten each).
  // The card in part (b) always shares one value with a second thing and the other value with a third, so that one value is not enough.
  var SHOPS = [
    { say: 'A cobbler\'s program keeps each pair of shoes in three lists, joined by the index.', one: 'pair', lists: ['tags', 'repairs', 'prices'], own: ['tag', 'repair', 'price'], words: ['heel', 'sole', 'strap', 'zip'], numbers: [6, 8, 9, 12, 15], called: ['boots', 'sandals', 'slippers'] },
    { say: 'A watch stall changes straps, glass and batteries. Its program keeps each watch in three lists, joined by the index.', one: 'watch', lists: ['tickets', 'parts', 'prices'], own: ['ticket', 'part', 'price'], words: ['strap', 'glass', 'pin', 'battery'], numbers: [5, 8, 10, 14, 18], called: ['gift', 'diver', 'alarm'] },
    { say: 'A picture framer\'s program keeps each picture in three lists, joined by the index. The widths are in centimetres.', one: 'picture', lists: ['orders', 'frames', 'widths'], own: ['order', 'frame', 'width'], words: ['oak', 'black', 'gold', 'white'], numbers: [20, 30, 40, 50, 60], called: ['sunset', 'orchid', 'harbour'] },
    { say: 'A bookbinder gives old books new covers. The program keeps each book in three lists, joined by the index.', one: 'book', lists: ['numbers', 'covers', 'prices'], own: ['number', 'cover', 'price'], words: ['red', 'blue', 'green', 'grey'], numbers: [25, 30, 35, 45, 60], called: ['atlas', 'diary', 'poems'] }
  ];
  kind('B3.1.1', {
    id: 'card', q: 6, land: 3, form: 'Like that also can?', tag: 'the notation', keeps: 'three lists, one card for each thing', list: range(0, 60),
    make: function (r, item) {
      var shop = SHOPS[[0, 1, 0, 2, 0, 3][item % 6]], size = 4 + Math.floor(item / 6) % 2, places = r.shuffle(range(0, size)), t = places[0], sameWord = places[1], sameNumber = places[2];
      var w = r.shuffle(shop.words), v = r.shuffle(shop.numbers), base = r.int(21, 88), ids = range(0, size).map(function (i) { return base + i; });
      var texts = [], numbers = [];
      texts[t] = texts[sameWord] = w[0]; texts[sameNumber] = w[1]; numbers[t] = numbers[sameNumber] = v[0]; numbers[sameWord] = v[1];
      places.slice(3).forEach(function (p, k) { texts[p] = w[2 + k]; numbers[p] = v[2 + k]; });
      var at = r.pick(places.slice(1)), third = r.pick(range(0, size).filter(function (i) { return i !== at; })), k = r.int(0, 2), called = r.pick(shop.called);
      var lists = [ids, texts, numbers], L = shop.lists, A = shop.own, ordinal = ['first', 'second', 'third', 'fourth', 'fifth'];
      var slip = function (i) { return 'That is the ' + shop.one + ' at index ' + i + '. Count the places of each list from 0.'; };
      var near = function (list) { return range(0, size).filter(function (i) { return i !== at && list[i] !== list[at]; }).map(function (i) { return [list[i], slip(i)]; }); };
      var inList = L[k] + '[' + third + ']', inObject = called + '.' + A[k];
      var ways = sameWidth([
        typedCode('in the lists', [inList], [
          [L[k] + '[' + (third + 1) + ']', 'Count the places from 0: the first ' + shop.one + ' stands at index 0.'], [L[k] + '(' + third + ')', 'An index goes in square brackets.'], [A[k] + '[' + third + ']', 'Read the names of the lists again, to the last letter.'],
          [L[(k + 1) % 3] + '[' + third + ']', 'That list holds something else. Which one holds each ' + A[k] + '?'], [L[(k + 2) % 3] + '[' + third + ']', 'That list holds something else. Which one holds each ' + A[k] + '?'],
          [inObject, 'That is how an object is asked. A list needs an index.'], [L[k] + '.' + third, 'A list takes its index in square brackets.'], [L[k], 'That is the whole list. Which place of it?']
        ], inList),
        typedCode('with an object called `' + called + '`', [inObject], [
          [called + '.' + L[k], 'One object holds one value. Read the names of the attributes again.'], [called + '[' + third + ']', 'An object has no index. A dot reaches its attribute.'], [called + '.' + A[k] + '()', 'Brackets call a method. This is a value that the object holds.'],
          [A[k] + '.' + called, 'The object comes first, then the dot, then its attribute.'], [inList, 'That asks the list. The object holds its own ' + A[k] + '.'], [A[k], 'Whose ' + A[k] + '? Name the object first.'], [called + '[' + A[k] + ']', 'A dot reaches an attribute. Square brackets are for a list.'],
          [called + '.' + A[(k + 1) % 3], 'That is another attribute of the card.'], [called + '.' + A[(k + 2) % 3], 'That is another attribute of the card.']
        ], inObject)
      ]);
      return {
        spec: { lists: [[L[0], ids], [L[1], texts], [L[2], numbers]], own: A, at: at, card: [texts[t], numbers[t]], asks: [k, third], called: called },
        stem: [
          P(shop.say),
          BOTH([L[0] + ' = [' + ids.join(', ') + ']', L[1] + ' = [' + quoted(texts) + ']', L[2] + ' = [' + numbers.join(', ') + ']'],
            ['int[] ' + L[0] + ' = {' + ids.join(', ') + '};', 'String[] ' + L[1] + ' = {' + quoted(texts) + '};', 'int[] ' + L[2] + ' = {' + numbers.join(', ') + '};'], 'The three lists'),
          P('Another way is one object for each ' + shop.one + '. Its card has three attributes: `' + A[0] + '`, `' + A[1] + '` and `' + A[2] + '`.')
        ],
        parts: [
          part('The card of the ' + shop.one + ' at index ' + at, [
            [num('`' + A[0] + '`', ids[at], near(ids)), held('`' + A[1] + '`', texts[at], near(texts))],
            [num('`' + A[2] + '`', numbers[at], near(numbers))]
          ], { why: 'The same index in all three lists gives the three values of one ' + shop.one + '. A card can also say what the ' + shop.one + ' can do. A list cannot.' }),
          part('Another card has the `' + A[1] + '` "' + texts[t] + '" and the `' + A[2] + '` ' + numbers[t], [[num('its index in the lists', t, [
            [sameWord, 'Its `' + A[1] + '` is right. Is its `' + A[2] + '` right too?'], [sameNumber, 'Its `' + A[2] + '` is right. Is its `' + A[1] + '` right too?'], [t + 1, 'Count the places from 0.'], [ids[t], 'That is a value of the card. The blank asks for its place in the lists.']])]]),
          part('The `' + A[k] + '` of the ' + ordinal[third] + ' ' + shop.one + ', written in two ways', [[ways[0], ways[1]]], { why: 'The list needs the index. The object needs the name of its attribute, which stands for one value and has no s.' })
        ]
      };
    }
  });
});
