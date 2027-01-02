/* The fresh questions of unit A3.2.1, schemas. Only the page of this unit loads this script: see "Fresh questions" in site/README.md.
   This unit prints no program. tools/fresh/a3_0201.py answers each question again: it builds the tables in SQLite, types the rows, makes
   every change, and compares the three schemas as code/three_pages.py does, the model that the unit's pages were made from. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, seq = K.seq, P = K.P, TABLE = K.TABLE, range = K.range;
  K.listings('A3.2.1', {}, {});
  function until(f) { var tries = 0, x; do { x = f(); tries += 1; if (tries > 60000) throw new Error('no question after 60,000 tries'); } while (!x); return x; }
  function setOf(l, a, wrong) { var f = seq(l, a, wrong); f.set = true; return f; }   // a list whose order does not count
  function has(a, x) { return a.indexOf(x) >= 0; }
  function and(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function flat(a) { return [].concat.apply([], a); }
  function once(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }); }
  function low(t) { return t.charAt(0).toLowerCase() + t.slice(1); }
  function tick(s) { return '`' + s + '`'; }
  function all(o, right, say) { return o.filter(function (x) { return x !== right; }).map(function (x) { return [x, say]; }); }   // one hint for every wrong choice
  function DB(items) { return { t: 'db', items: items }; }
  function REL(name, cols, cap) { var it = { p: 'rel', name: name, cols: cols }; if (cap) it.cap = cap; return it; }
  function sortNum(a) { return a.slice().sort(function (x, y) { return x - y; }); }

  // ---------- question 1: one rule in three schemas ----------
  var ONE_MANY = [
    { say: 'A collection keeps pieces of meteorites. Each piece comes from one fall, and one fall can have left many pieces.', one: 'Fall', many: 'Piece', down: 'has', up: 'comes from',
      ones: 'falls', why: 'One piece comes from one fall, so the bar stands at Fall. One fall can have left many pieces, so the toes stand at Piece.', askOne: 'from how many falls does one piece come?', askMany: 'how many pieces can one fall have left?',
      names: ['Hoba', 'Nogata', 'Allende', 'Orgueil', 'Pribram', 'Tissint', 'Murchison', 'Peekskill', 'Ensisheim', 'Sylacauga', 'Bruderheim', 'Chelyabinsk', 'Neuschwanstein'] },
    { say: 'The organ of a concert hall has its pipes in ranks. Each pipe stands in one rank, and one rank has many pipes.', one: 'Rank', many: 'Pipe', down: 'has', up: 'stands in',
      ones: 'ranks', why: 'One pipe stands in one rank, so the bar stands at Rank. One rank has many pipes, so the toes stand at Pipe.', askOne: 'in how many ranks does one pipe stand?', askMany: 'how many pipes does one rank have?',
      names: ['Oboe', 'Flute', 'Gamba', 'Viola', 'Clarion', 'Trumpet', 'Bourdon', 'Bassoon', 'Gemshorn', 'Principal', 'Nachthorn', 'Waldflute', 'Salicional', 'Spitzflute'] },
    { say: 'In a garden, bushes are cut into the shapes of animals. Each bush is one kind of plant, and of one plant there are many bushes.', one: 'Plant', many: 'Bush', down: 'grows as', up: 'is a',
      ones: 'plants', why: 'One bush is one kind of plant, so the bar stands at Plant. Of one plant there are many bushes, so the toes stand at Bush.', askOne: 'how many kinds of plant is one bush?', askMany: 'how many bushes can there be of one plant?',
      names: ['Yew', 'Box', 'Holly', 'Privet', 'Laurel', 'Myrtle', 'Hornbeam', 'Rosemary', 'Barberry', 'Hawthorn', 'Pyracantha', 'Cotoneaster', 'Honeysuckle'] }
  ];
  var BAR = 'a bar', TOES = 'toes';
  // Of the 60, the end with one stands on the left in 30. One name is turned away in 18, two in 24 and three in 18. One name is missing in 30
  kind('A3.2.1', {
    id: 'rule', q: 1, land: 1, form: 'Translate', tag: 'another rule', keeps: 'three schemas', list: range(0, 60),
    make: function (r, item) {
      var s = ONE_MANY[item % 3], oneLeft = Math.floor(item / 3) % 2 === 0, gap = Math.floor(item / 6) % 2 === 0, out = [1, 2, 3, 2, 3, 1, 2, 3, 1, 2][Math.floor(item / 6)], n = 5 + Math.floor(item / 12) % 2;
      var left = oneLeft ? s.one : s.many, right = oneLeft ? s.many : s.one, most, names = until(function () {
        most = r.pick([6, 7, 8, 9, 10]);                             // a name is one word, so its letters are all that is counted
        var fits = s.names.filter(function (x) { return x.length <= most; }), long = s.names.filter(function (x) { return x.length > most; }), edge = fits.filter(function (x) { return x.length === most; });
        if (long.length < out || fits.length < 4 || (item % 2 === 0 && !edge.length)) return false;
        var bad = r.sample(long, out - (gap ? 1 : 0)), good = item % 2 === 0 ? [r.pick(edge)] : [], rest = r.shuffle(fits.filter(function (x) { return !has(good, x); }));
        return r.shuffle(bad.concat(good, rest.slice(0, n - out - good.length), gap ? [''] : []));
      }), boxes = {};
      function at(test) { return range(1, names.length + 1).filter(function (i) { return test(names[i - 1]); }); }
      var away = at(function (x) { return !x || x.length > most; }), long = names.filter(function (x) { return x.length > most; });
      boxes[left] = { at: [0, 0] }; boxes[right] = { at: [54, 0] };
      var type = 'VARCHAR(' + most + ') NOT NULL';
      function sign(box) { var is = box === s.one ? BAR : TOES; return pick('at ' + box, [BAR, TOES], is, [[is === BAR ? TOES : BAR, 'At ' + box + ': ' + (box === s.one ? s.askOne : s.askMany)]]); }
      var inMany = 'a column in ' + s.many, inOne = 'a column in ' + s.one, both = 'a column in both tables', own = 'a table of its own';
      return {
        spec: { says: s.say, left: left, right: right, one: s.one, many: s.many, type: type, names: names },
        stem: [P(s.say), P('In the conceptual schema this is one line. A bar at its end means one, and toes mean many.'), DB([{ p: 'er', boxes: boxes, links: [{ a: left, b: right, say: oneLeft ? s.down : s.up }], ask: ['l1a', 'l1b'] }]),
          TABLE(['', 'name'], names.map(function (x, i) { return [String(i + 1), x || '(nothing)']; }), 'Somebody types these names of ' + s.ones)],
        parts: [
          part('Which sign stands at which end?', [[sign(left), sign(right)]], { why: s.why }),
          part('What does this line become in the logical schema?', [[
            pick('it becomes', [inMany, inOne, both, own], inMany, [[inOne, 'How many numbers would stand in the cell of one ' + low(s.one) + '?'], [both, 'In one of the two tables a single cell is enough. Is a second column needed?'], [own, 'Which signs must stand at the ends for that? Look at yours.']])
          ]], { why: 'One ' + low(s.many) + ' has one ' + low(s.one) + ', so one cell is enough for it. The column is a foreign key.' }),
          part('In the physical schema, the name of a ' + low(s.one) + ' is ' + tick(type) + ': at most ' + most + ' letters, and never empty. Which of the names in the table are turned away? Write their numbers.', [[
            setOf('turned away', away, [
              [at(function (x) { return x.length > most; }), 'Is there a name in every row?'], [at(function (x) { return !x || x.length >= most; }), 'At most ' + most + ' letters. Is a word of ' + most + ' letters too long?'],
              [at(function (x) { return x.length >= most; }), 'Is a word of ' + most + ' letters too long? And is there a name in every row?'], [at(function (x) { return !x; }), 'Count the letters of the words too.'],
              [at(function (x) { return x && x.length <= most; }), 'Those are the ones that are taken.']])
          ]], { why: [long.length ? 'Too long: ' + and(long.map(function (x) { return x + ' (' + x.length + ')'; })) + '.' : '', has(names, '') ? 'In row ' + at(function (x) { return !x; })[0] + ' the name is missing.' : ''].filter(Boolean).join(' ') })
        ]
      };
    }
  });

  // ---------- question 2: from lines to tables ----------
  // five places in two columns. Each line joins two neighbours: [from, to, verb, the signs that make sense]. b is a bar and f are toes
  var SPOT = { A: [0, 0], B: [44, 0], C: [0, 20], D: [44, 20], E: [0, 40] };
  var PLANS = [
    { say: 'A race for sled dogs plans its book.', at: { A: 'Kennel', B: 'Dog', C: 'Race', D: 'Driver', E: 'Town' }, lines: [['A', 'B', 'keeps', ['bf']], ['A', 'C', 'helps at', ['ff', 'bf']], ['B', 'D', 'runs for', ['ff', 'fb']], ['C', 'D', 'has', ['ff', 'bf']], ['C', 'E', 'passes', ['ff', 'bf']]] },
    { say: 'A festival of steelpan bands plans its book.', at: { A: 'Evening', B: 'Band', C: 'Song', D: 'Player', E: 'Writer' }, lines: [['A', 'B', 'has', ['ff', 'bf']], ['A', 'C', 'has', ['ff', 'fb']], ['B', 'D', 'has', ['ff', 'bf']], ['C', 'D', 'needs', ['ff', 'bf']], ['C', 'E', 'is by', ['ff', 'fb']]] },
    { say: 'People who sew quilts plan the book of their shows.', at: { A: 'Show', B: 'Quilt', C: 'Town', D: 'Maker', E: 'Hall' }, lines: [['A', 'B', 'hangs', ['ff', 'bf']], ['A', 'C', 'goes to', ['ff', 'fb']], ['B', 'D', 'is by', ['ff', 'fb']], ['C', 'D', 'has', ['bf']], ['C', 'E', 'has', ['bf']]] }
  ];
  var SHAPES = [[0, 1, 2, 3, 4], [0, 1, 2, 4], [0, 1, 3, 4], [0, 2, 3, 4], [1, 2, 3, 4], [0, 1, 2, 3], [0, 1, 2], [0, 2, 3], [1, 3, 4], [2, 3, 4]];   // which of the five lines are drawn: always one piece
  // Of the 60, one line becomes a table in 32 and two lines in 28. The line of (c) is one of them in 15
  kind('A3.2.1', {
    id: 'count', q: 2, land: 1, form: 'Compare', tag: 'what a line turns into', keeps: 'boxes and lines', list: range(0, 60),
    make: function (r, item) {
      var s = PLANS[item % 3], shape = SHAPES[Math.floor(item / 3) % 10], can = shape.filter(function (i) { return has(s.lines[i][3], 'ff'); }).length, want = Math.min(item < 30 ? 1 : 2, can, shape.length - 1), lines = until(function () {
        var l = shape.map(function (i) { var x = s.lines[i]; return [s.at[x[0]], s.at[x[1]], x[2], r.pick(x[3])]; }), m = l.filter(function (x) { return x[3] === 'ff'; }).length;
        return m === want && m < l.length && l;
      }), used = Object.keys(s.at).filter(function (k) { return lines.some(function (l) { return l[0] === s.at[k] || l[1] === s.at[k]; }); }), boxes = {};
      used.forEach(function (k) { boxes[s.at[k]] = { at: [SPOT[k][0], SPOT[k][1] - (used.indexOf('A') < 0 && used.indexOf('B') < 0 ? 20 : 0)] }; });
      var mm = range(1, lines.length + 1).filter(function (i) { return lines[i - 1][3] === 'ff'; }), om = range(1, lines.length + 1).filter(function (i) { return !has(mm, i); });
      var ask = r.pick(item % 4 === 1 ? mm : om), l = lines[ask - 1], many = l[3] === 'bf' ? l[1] : l[0], one = l[3] === 'bf' ? l[0] : l[1], own = 'a table of its own', both = 'a column in both tables', right = has(mm, ask) ? own : 'a column in ' + many, options = ['a column in ' + l[0], 'a column in ' + l[1], both, own], n = used.length, tables = n + mm.length, stars = om.length + 2 * mm.length;
      var SIGN = { b: 'bar', f: 'foot' }, links = lines.map(function (x, i) { return { a: x[0], b: x[1], say: (i + 1) + ': ' + x[2], 'at-a': SIGN[x[3][0]], 'at-b': SIGN[x[3][1]] }; });
      return {
        spec: { boxes: Object.keys(boxes), links: links, ask: ask },
        stem: [P(s.say + ' This is its conceptual schema. A bar at the end of a line means one, and toes mean many.'), DB([{ p: 'er', boxes: boxes, links: links }])],
        parts: [
          part('In the logical schema, how many tables are there, and how many foreign keys?', [[
            num('tables', tables, [[n, 'Tables: does every line find its place in the tables of the boxes?'], [n + lines.length, 'Tables: does every line need a table?'], [lines.length, 'Tables: count the boxes too.'], [n + om.length, 'Tables: which lines are only a column?']]),
            num('foreign keys', stars, [[lines.length, 'Foreign keys: how many does a line with toes at both ends need?'], [om.length, 'Foreign keys: does a new table point at other tables too?'], [2 * lines.length, 'Foreign keys: how many does a line with a bar need?'], [om.length + mm.length * 1 + 1, 'Foreign keys: go from line to line, and count.'], [2 * mm.length, 'Foreign keys: what does a line with a bar become?']])
          ]], { why: n + ' boxes and ' + K.many(mm.length, 'line', 'lines') + ' with toes at both ends make ' + tables + ' tables. A line with toes at both ends needs two foreign keys, and every other line needs one.' }),
          part('Which lines become a table of their own? Write their numbers.', [[
            setOf('the numbers', mm, [[om, 'Look at the signs: for which lines is one cell in a row enough?'], [range(1, lines.length + 1), 'Look at the signs: for which lines is one cell in a row enough?']].concat(mm.length > 1 ? mm.map(function (i) { return [[i], 'Is that all? Look at both ends of each line.']; }) : om.map(function (i) { return [[i], 'Look at both ends of this line. Is one cell in a row enough?']; })))
          ]], { why: 'Toes at both ends: with one cell in a row, neither of the two tables has room for it.' }),
          part('What does line ' + ask + ' become in the logical schema?', [[
            pick('it becomes', options, right, options.filter(function (x) { return x !== right; }).map(function (x) {
              return [x, x === own ? 'Which signs must stand at the ends for that? Look at line ' + ask + ' again.' : x === both ? 'Would these two columns say the same thing twice? Look at the signs again.' : 'How many numbers would stand in one cell there?']; }))
          ]], { why: right === own ? 'Toes stand at both ends, so one cell is too small in either table.' : 'The toes stand at ' + many + ', and the bar at ' + one + '. So each row of ' + many + ' needs one cell for it.' })
        ]
      };
    }
  });

  // ---------- question 3: what is decided, and who writes again ----------
  var ONLY_P = 'only the physical', L_P = 'the logical and the physical', ALL3 = 'all three', PAGES6 = ['only the conceptual', 'only the logical', ONLY_P, 'the conceptual and the logical', L_P, ALL3];
  // p: the machine only. l: tables and columns. c: things and lines
  var DECIDE = [
    { say: 'A beach hires out its huts. The book has two tables:', rel: [['Hut', ['_hut_no', 'colour', 'steps']], ['Hire', ['_hire_no', 'hut*', 'guest', 'day']]],
      p: ['An index goes on `day` in Hire.', 'The file of Hire moves to a faster disk.', '`guest` grows from `VARCHAR(40)` to `VARCHAR(60)`.', 'The index on `guest` in Hire is taken away.'],
      l: ['Hut gets one more column, `beds`.', '`steps` is now called `stairs`.', '`colour` is not needed any more and goes out of Hut.', 'Hire gets one more column, `price`.'],
      c: ['One hire may now be for several huts.', 'The cleaners come into the book as well, and who cleans which hut.', 'The beaches come into the book as well: each hut is on one of them.'] },
    { say: 'A yard mends gondolas. The book has two tables:', rel: [['Boat', ['_boat_no', 'name', 'built']], ['Repair', ['_repair_no', 'boat*', 'day', 'price']]],
      p: ['An index goes on `day` in Repair.', 'The file of Boat moves to another disk.', '`name` grows from `VARCHAR(20)` to `VARCHAR(30)`.', 'The index on `name` in Boat is taken away.'],
      l: ['Boat gets one more column, `metres`.', '`price` is now called `cost`.', '`built` is not needed any more and goes out of Boat.', 'Repair gets one more column, `hours`.'],
      c: ['One repair may now be for several boats.', 'The owners come into the book as well, and who owns which boat.', 'The workers come into the book as well, and who did which repair.'] },
    { say: 'A club drives steam engines on Sundays. The book has two tables:', rel: [['Engine', ['_engine_no', 'maker', 'built']], ['Trip', ['_trip_no', 'engine*', 'day', 'km']]],
      p: ['An index goes on `day` in Trip.', 'The file of Trip moves to the new disk.', '`maker` grows from `VARCHAR(25)` to `VARCHAR(50)`.', 'The index on `maker` in Engine is taken away.'],
      l: ['Engine gets one more column, `tonnes`.', '`km` is now called `distance`.', '`built` is not needed any more and goes out of Engine.', 'Trip gets one more column, `tickets`.'],
      c: ['One trip may now have two engines.', 'The drivers come into the book as well, and who drove on which trip.', 'The stations come into the book as well, and which trip stops where.'] }
  ];
  var MIX3 = ['plcp', 'lpcl', 'cplp', 'pclp', 'lppc', 'pllc', 'cpll', 'lcpc', 'pplc', 'cclp', 'plpl', 'pcpl', 'ppcl', 'lclp', 'pccl', 'ppcp', 'lplp', 'cppl', 'clpc', 'lpll'];
  kind('A3.2.1', {
    id: 'pages', q: 3, land: 2, form: 'Predict', tag: 'what is decided', keeps: 'the three schemas', list: range(0, 60),
    make: function (r, item) {
      var s = DECIDE[item % 3], mix = MIX3[Math.floor(item / 3)].split(''), left = { p: r.shuffle(s.p), l: r.shuffle(s.l), c: r.shuffle(s.c) }, told = mix.map(function (k) { return left[k].shift(); });
      var IS = { p: ONLY_P, l: L_P, c: ALL3 }, c = mix.filter(function (k) { return k === 'c'; }).length, lo = mix.filter(function (k) { return k === 'l'; }).length;
      function one(i) {
        var k = mix[i], no = (i + 1) + ': ', say = {
          p: no + 'do the tables or their columns change? Do the things?', l: no + 'is there a new thing, or a new line? And must the machine hear of the change?', c: no + 'is there a new box, or a line with other signs? Where does that leave the tables and the machine?' }[k];
        return pick('decision ' + (i + 1), PAGES6, IS[k], all(PAGES6, IS[k], say));
      }
      return {
        spec: { scene: item % 3, tables: s.rel, told: told },
        stem: [P(s.say), DB(s.rel.map(function (x) { return REL(x[0], x[1]); })), P('The conceptual schema shows the things as boxes, and the lines between them. Columns do not stand there.'), TABLE(['', 'It is decided:'], told.map(function (x, i) { return [String(i + 1), x]; }))],
        parts: [
          part('Each decision is carried out alone. Which of the three schemas must be written again?', [[one(0), one(1)], [one(2), one(3)]], { why: 'A new box or a line with other signs changes all three. A change of columns leaves the things and the lines as they are. What only the machine has to know stays in the physical schema.' }),
          part('In the end all four are carried out, one after the other. How many times is the conceptual schema written again, and how many times the logical one?', [[
            num('conceptual', c, [[4, 'Conceptual: which decisions change a box or a line?'], [c + lo, 'Conceptual: does a new column change a box or a line?'], [1, 'Conceptual: count the decisions that change a box or a line.'], [0, 'Conceptual: count the decisions that change a box or a line.']]),
            num('logical', c + lo, [[4, 'Logical: does it speak of disks, indexes and lengths?'], [lo, 'Logical: when a box or a line changes, do the tables stay as they are?'], [c, 'Logical: count the changes of columns too.'], [4 - c - lo, 'Logical: count again. Does it speak of disks, indexes and lengths?']])
          ]], { why: 'A change goes down, never up. So the physical schema is written again each time.' })
        ]
      };
    }
  });

  // ---------- question 4: one word too many (the gecko) ----------
  var TRIES = [
    { say: 'A croquet club lends mallets. This table of the logical schema keeps the loans:', name: 'Loan', cols: ['loan_no', 'mallet', 'guest', 'day'], can: ['many loans of one mallet', 'many loans to one guest', 'many loans on one day'] },
    { say: 'A firm hires out marquees, which are very large tents. This table of the logical schema keeps the hires:', name: 'Hire', cols: ['hire_no', 'marquee', 'client', 'day'], can: ['many hires of one marquee', 'many hires by one client', 'many hires on one day'] },
    { say: 'A workshop repairs barometers. This table of the logical schema keeps the repairs:', name: 'Repair', cols: ['repair_no', 'barometer', 'client', 'day'], can: ['many repairs of one barometer', 'many repairs for one client', 'many repairs on one day'] }
  ], ALL_OK = 'it still allows all three', DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  var BEHIND = [1, 2, 0, 1, 3, 2, 0, 1, 2, 0, 1, 3, 0, 1, 2, 0, 1, 2, 0, 3];   // the column behind which the gecko writes: 0 is the primary key
  // Of the 60, the word breaks a rule in 42, and behind the primary key it changes nothing in 18
  kind('A3.2.1', {
    id: 'unique', q: 4, land: 2, form: 'Sabo', tag: 'one word on the last page', keeps: 'the rows that are typed', bug: true, list: range(0, 60),
    make: function (r, item) {
      var s = TRIES[item % 3], col = BEHIND[Math.floor(item / 3)], other = r.pick([0, 1, 2, 3, 1, 2].filter(function (x) { return x !== col; })), n = r.int(6, 8);
      function values(rows, c) { return once(rows.map(function (x) { return x[c]; })).length; }
      function alone(rows, c) { return rows.filter(function (x) { return rows.filter(function (y) { return y[c] === x[c]; }).length === 1; }).length; }
      var rows = until(function () {
        var a = r.sample(range(1, 10), r.int(3, 5)), b = r.sample(range(21, 40), r.int(3, 6)), start = r.int(0, 3), first = r.int(31, 80), day = 0, out = range(0, n).map(function (i) { if (i && r.bool(0.6)) day += 1; return [first + i, r.pick(a), r.pick(b), DAYS[start + day]]; });
        if (out.some(function (x) { return !x[3]; })) return false;
        var v = [1, 2, 3].map(function (c) { return values(out, c); });
        return v[0] !== v[1] && v.every(function (x) { return x > 1 && x < n; }) && (col && other ? v[col - 1] !== v[other - 1] : true) && out;
      });
      function taken(l, c) {
        var is = values(rows, c), name = s.cols[c];
        return num(l, is, [[n, 'Go down the column `' + name + '`. Does a value come back?'], [alone(rows, c), 'The first row with a value is taken, also when the value comes back later.'], [n - is, 'Count the rows that are taken, not the ones that are turned away.'], [n - 1, 'Go down the whole column `' + name + '`, row by row.'], [is - 1, 'Go down the column `' + name + '` again. The first row is taken too.'], [is + 1, 'Go down the column `' + name + '` again. Did you meet every value before?'], [1, 'Go down the whole column `' + name + '`, row by row.']]);
      }
      var behind = s.cols[col], then = s.cols[other], options = s.can.concat(ALL_OK), right = col ? s.can[col - 1] : ALL_OK, head = s.cols.map(function (x, i) { return (i ? '' : '_') + x + (i === 1 || i === 2 ? '*' : ''); });
      return {
        spec: { table: s.name, cols: s.cols, behind: behind, then: then, can: s.can, rows: rows },
        stem: [P(s.say), DB([REL(s.name, head)]), P('In the physical schema, the gecko has put the word `UNIQUE` behind `' + behind + '`. Now no value can stand in this column twice. A row that breaks this is turned away.'), TABLE(s.cols, rows.map(function (x) { return x.map(String); }), 'The table is still empty, and these rows are typed from top to bottom')],
        parts: [
          part('How many of the ' + n + ' rows are taken?', [[taken('rows', col)]], { why: col ? 'The first row with each value is taken. Every later row with the same value is turned away.' : 'Each row has a number of its own in `' + s.cols[0] + '`.' }),
          part('The plan allows many ' + low(s.name) + 's of one ' + s.cols[1] + ', many ' + s.can[1].split(' ').slice(2).join(' ') + ', and many on one day. What does the table not allow any more?', [[pick('not allowed', options, right, options.filter(function (x) { return x !== right; }).map(function (x) {
            return [x, x === ALL_OK ? 'Which value can stand in one row only now? Try two rows that have it.' : 'Behind which column does the word stand? Try two rows of this kind.']; }))]],
            { why: col ? 'Each of them would be a row with the same value in `' + s.cols[col] + '`, and the word allows only one such row.' : '`' + s.cols[0] + '` is the primary key, so each value could stand there only once anyway.' }),
          part('The gecko takes its word away and puts it behind `' + then + '`. The table is empty again. How many of the same ' + n + ' rows are taken now?', [[taken('rows now', other)]], { why: other ? 'There are ' + values(rows, other) + ' different values in `' + s.cols[other] + '`.' : 'No number comes back in the primary key, so no row is turned away.' })
        ]
      };
    }
  });

  // ---------- question 5: from the last page back to the first ----------
  var NOTES = [
    { say: 'A mine sells its opals.', has: [['Opal', ['_opal_no', 'colour', 'grams']], ['Buyer', ['_buyer_no', 'town']]],
      one: ['Photo', 'photo_no', [['opal', 'Opal']], 'taken_on'], two: ['Sale', 'sale_no', [['opal', 'Opal'], ['buyer', 'Buyer']], 'sold_on'], pair: ['Wish', null, [['opal', 'Opal'], ['buyer', 'Buyer']], null] },
    { say: 'On a beach, teams build large sculptures of sand.', has: [['Sculpture', ['_sculpture_no', 'metres', 'theme']], ['Team', ['_team_no', 'town']]],
      one: ['Prize', 'prize_no', [['team', 'Team']], 'given_on'], two: ['Repair', 'repair_no', [['sculpture', 'Sculpture'], ['team', 'Team']], 'done_on'], pair: ['Work', null, [['sculpture', 'Sculpture'], ['team', 'Team']], null] },
    { say: 'A museum lends old sextants to ships. With a sextant a sailor measures how high the sun stands.', has: [['Sextant', ['_sextant_no', 'maker', 'built']], ['Ship', ['_ship_no', 'name']]],
      one: ['Test', 'test_no', [['sextant', 'Sextant']], 'tested_on'], two: ['Loan', 'loan_no', [['sextant', 'Sextant'], ['ship', 'Ship']], 'lent_on'], pair: ['Voyage', null, [['sextant', 'Sextant'], ['ship', 'Ship']], null] }
  ], BOX1 = 'a box with one line to it', BOX2 = 'a box with two lines to it', LINE_MM = 'a line with toes at both ends', LINE_OM = 'a line with a bar and toes', SHOWS = [BOX1, BOX2, LINE_OM, LINE_MM];
  // Of the 60, the new table is a box with one line in 21, a box with two lines in 21 and a line in 18
  kind('A3.2.1', {
    id: 'back', q: 5, land: 2, form: 'Gostan', tag: 'from the last page to the first', keeps: 'one new table', list: range(0, 60),
    make: function (r, item) {
      var s = NOTES[item % 3], type = ['one', 'two', 'pair'][Math.floor(item / 3) % 3], t = s[type], name = t[0], id = t[1], points = r.shuffle(t[2]), date = t[3], pair = type === 'pair';
      var lines = [], cols = [], f = points.map(function (x) { return x[0]; });
      if (id) { lines.push('`' + id + ' INT NOT NULL`, the primary key'); cols.push('_' + id); }
      points.forEach(function (x) { lines.push('`' + x[0] + ' INT NOT NULL`, ' + (pair ? 'a part of the primary key, ' : '') + 'points at ' + x[1]); cols.push((pair ? '_' : '') + x[0] + '*'); });
      if (date) { lines.push('`' + date + ' DATE`'); cols.push(date); }
      var low3 = r.shuffle(['an index on `' + r.pick(date ? f.concat(date) : f) + '`', 'the file lies on ' + r.pick(['the old disk', 'the fast disk', 'disk 2']), 'a copy of the file is made each night']).slice(0, 1 + Math.floor(item / 9) % 3);
      low3.forEach(function (x) { lines.splice(r.int(1, lines.length), 0, x); });
      var mine = range(1, lines.length + 1).filter(function (i) { return has(low3, lines[i - 1]); });
      function bare(x) { return x.replace(/^_|\*$/g, ''); }
      var flaws = pair ? [
        [cols.map(function (x) { return x.slice(0, -1); }), 'Does this table point at the two others?'], [cols.map(function (x) { return x.slice(1); }), 'What does the note say about the primary key?'],
        [[cols[0], cols[1].slice(1)], 'Is half of the primary key enough? Read both lines of the note.'], [[cols[0], cols[1].slice(0, -1)], 'How many of its columns point at another table?'], [cols.concat('disk'), 'Which of these names is the name of a column in the note?']
      ] : [
        [cols.map(function (x) { return x.replace('*', ''); }), 'Which column of the note points at another table? How is that shown?'],
        [cols.map(function (x, i) { return i === 0 ? bare(x) : i === 1 ? '_' + x : x; }), 'Which column does the note call the primary key?'],
        [cols.map(function (x) { return x === date ? x + '*' : x.replace('*', ''); }), 'Which column of the note points at another table?'],
        [cols.slice(0, -1), 'Is every column of the note there?'], [cols.concat('index'), 'Which of these names is the name of a column in the note?']
      ];
      var four = r.shuffle([[cols, '']].concat(r.sample(flaws, 3))), letters = ['A', 'B', 'C', 'D'], right = letters[four.findIndex(function (x) { return x[1] === ''; })], shows = { one: BOX1, two: BOX2, pair: LINE_MM }[type];
      return {
        spec: { table: name, note: lines, four: four.map(function (x) { return x[0]; }) },
        stem: [P(s.say + ' Two of the tables in the logical schema:'), DB(s.has.map(function (x) { return REL(x[0], x[1]); })), P('Somebody has added a table, ' + name + ', but wrote it down in the physical schema only:'), TABLE(['line', 'the note about ' + name], lines.map(function (x, i) { return [String(i + 1), x]; })),
          P('Four ways to write it in the logical schema. An underlined column is in the primary key, and a star marks a foreign key.'), DB(four.map(function (x, i) { return REL(name, x[0], letters[i]); }))],
        parts: [
          part('Which one says the same as the note?', [[pick('the letter', letters, right, four.map(function (x, i) { return x[1] && [letters[i], letters[i] + ': ' + low(x[1])]; }))]]),
          part('What must ' + name + ' be in the conceptual schema?', [[pick('it is', SHOWS, shows, all(SHOWS, shows, pair ? 'Does one row of ' + name + ' stand for a thing of its own? Look at its primary key.' : 'Does ' + name + ' have a number of its own? And at how many tables does it point?'))]],
            { why: pair ? 'A row only says which two belong together, and each of the two can come back in other rows.' : 'It has a primary key of its own, so it is a thing. Each foreign key is one line to another box.' }),
          part('Which lines of the note stand in no other schema? Write their numbers.', [[setOf('the numbers', mine, range(1, lines.length + 1).map(function (i) { return [[i], has(mine, i) ? 'Are there more? Which lines name no column of their own?' : 'A column stands in the logical schema too. Which lines name no column of their own?']; }).concat([[range(1, lines.length + 1).filter(function (i) { return !has(mine, i); }), 'Those are the lines with a column, and columns stand in the logical schema too.']]))]], { why: 'They say how the machine keeps the rows. What the rows say stays the same.' })
        ]
      };
    }
  });

  // ---------- question 6: what an app notices ----------
  var APPS = [
    { say: 'The sign at a toll bridge shows what each lane costs. Its program asks this table for three columns by their names: `lane`, `price` and `since`.', name: 'Toll', cols: ['toll_no', 'lane', 'price', 'since', 'colour'], asks: ['lane', 'price', 'since'], also: 'camera', names: { lane: 'lane_no', price: 'fee', since: 'from_day' }, others: 'Tolls', kin: 'Driver' },
    { say: 'In a clinic for speech therapy, an app shows who is in which room. It asks this table for three columns by their names: `room`, `starts` and `helper`.', name: 'Visit', cols: ['visit_no', 'room', 'starts', 'helper', 'phone'], asks: ['room', 'starts', 'helper'], also: 'minutes', names: { room: 'room_no', starts: 'begins', helper: 'therapist' }, others: 'Visits', kin: 'Toy' },
    { say: 'In a bakery for pretzels, a screen shows what is in the oven. Its program asks this table for three columns by their names: `shape`, `ready_at` and `trays`.', name: 'Batch', cols: ['batch_no', 'shape', 'ready_at', 'trays', 'salt'], asks: ['shape', 'ready_at', 'trays'], also: 'baker', names: { shape: 'form', ready_at: 'done_at', trays: 'plates' }, others: 'Batches', kin: 'Shop' }
  ], YES = 'yes', NO = 'no';
  // what somebody does, in words. y: the program still gets its answer. m: only the machine hears of it
  function CHANGE(s, k, x) {
    var free = s.cols[4];
    return {
      index: ['an index on `' + x + '`', 1, 1], drop: ['the index on `' + x + '` goes', 1, 1], disk: ['the file of ' + s.name + ' moves to another disk', 1, 1], longer: ['`' + x + '` may be longer: `VARCHAR(40)` in place of `VARCHAR(20)`', 1, 1], copy: ['a copy of the file is made each night', 1, 1],
      more: [s.name + ' gets one more column, `' + s.also + '`', 1, 0], table: ['there is a new table, ' + s.kin, 1, 0], out: ['the column `' + free + '` goes', 1, 0], call: ['`' + free + '` is now called `' + free + '_1`', 1, 0],
      name: ['`' + x + '` is now called `' + s.names[x] + '`', 0, 0], lose: ['the column `' + x + '` goes', 0, 0], move: ['`' + x + '` moves into a table of its own', 0, 0], tables: ['the table ' + s.name + ' is now called ' + s.others, 0, 0]
    }[k];
  }
  var CALM = ['more', 'table', 'out', 'call'], LOUD = ['name', 'lose', 'move', 'tables'], DEEP = ['index', 'drop', 'disk', 'longer', 'copy'];
  // Of the 60, the program stops working after one change in 15, after two in 30 and after three in 15. One to three of the five are physical
  kind('A3.2.1', {
    id: 'app', q: 6, land: 3, form: 'Can or not?', tag: 'what an app notices', keeps: 'the names that it asks for', list: range(0, 60),
    make: function (r, item) {
      var s = APPS[item % 3], bad = [2, 1, 2, 3][Math.floor(item / 3) % 4], deep = Math.min(5 - bad, 1 + Math.floor(item / 12) % 3), five = r.shuffle(r.sample(LOUD, bad).concat(r.sample(DEEP, deep), r.sample(CALM, 5 - bad - deep)));
      var names = r.shuffle(s.asks), told = five.map(function (k) { if (k === 'index' || k === 'drop' || k === 'longer') return [k, r.pick(s.asks)]; if (k === 'name' || k === 'lose' || k === 'move') return [k, names.pop()]; return [k]; });
      var what = told.map(function (x) { return CHANGE(s, x[0], x[1]); }), mine = range(1, 6).filter(function (i) { return what[i - 1][2]; });
      function one(i) {
        var k = told[i][0], no = (i + 1) + ': ', right = what[i][1] ? YES : NO;
        return pick('change ' + (i + 1), [YES, NO], right, [[right === YES ? NO : YES, no + (right === NO ? 'for which names does the program ask? Are they all still in this table?' : what[i][2] ? 'does the program ask how the rows are kept?' : 'does the change take away a name that the program asks for?')]]);
      }
      var calm = range(1, 6).filter(function (i) { return what[i - 1][1]; });
      return {
        spec: { table: s.name, cols: s.cols, asks: s.asks, told: what.map(function (x) { return x[0]; }) },
        stem: [P(s.say), DB([REL(s.name, s.cols.map(function (x, i) { return (i ? '' : '_') + x; }))]), TABLE(['', 'Somebody changes one thing:'], what.map(function (x, i) { return [String(i + 1), x[0]]; }), 'Each change is made alone, and undone before the next')],
        parts: [
          part('Nobody touches the program. Does it still get its answer?', [[one(0), one(1)], [one(2)], [one(3), one(4)]], { why: 'It asks by the names of the table and of its columns. As long as these names are there, it gets its answer.' }),
          part('Which changes are made in the physical schema only? Write their numbers.', [[setOf('the numbers', mine, [
            [calm, 'What the program notices is another question. After which changes are all tables, columns and names still the same?'], [range(1, 6).filter(function (i) { return !what[i - 1][1]; }), 'After which changes are all tables, columns and names still the same?']
          ].concat(range(1, 6).map(function (i) { return [[i], has(mine, i) ? 'Are there more? After which changes are all tables, columns and names still the same?' : 'Would this change be seen in the line with the columns above?']; })))]], { why: 'They leave the tables, the columns and the names as they were.' })
        ]
      };
    }
  });
});
