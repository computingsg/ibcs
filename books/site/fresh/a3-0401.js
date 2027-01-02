/* The fresh questions of unit A3.4.1, other stores than linked tables. Only the page of this unit loads this script: see "Fresh
   questions" in site/README.md. This unit prints no program. tools/fresh/a3_0401.py answers each question again: with tables in
   SQLite, with a store that is followed minute by minute, with every ring tried, and with every tractor on its machine. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, seq = K.seq, text = K.text, P = K.P, TABLE = K.TABLE, range = K.range, total = K.sum;
  K.listings('A3.4.1', {}, {});

  function until(f) { var tries = 0, x; do { x = f(); tries += 1; if (tries > 90000) throw new Error('no question after 90,000 tries'); } while (!x); return x; }
  function has(a, x) { return a.indexOf(x) >= 0; }
  function uniq(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }); }
  function others(all, right) { return all.filter(function (x) { return x !== right; }); }
  function and(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function tick(s) { return '`' + s + '`'; }
  function up(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function nf(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function small(a, b) { return a - b; }
  function sameRow(a, b) { return a.length === b.length && a.every(function (x, i) { return x === b[i]; }); }
  function setOf(label, right, wrong) { var f = seq(label, right, wrong); f.set = true; return f; }   // a row of numbers whose order does not count
  function DOCS(lines, cap) { var b = { t: 'code', lang: 'text', lines: lines }; if (cap) b.cap = cap; return b; }
  function json(doc) { return '{ ' + doc.map(function (f) { return '"' + f[0] + '": ' + (typeof f[1] === 'string' ? '"' + f[1] + '"' : f[1]); }).join(', ') + ' }'; }   // doc: [[name, value], ...]
  var COUNT = ['none', 'one', 'two', 'three', 'four', 'five', 'six'];

  // ---------- question 1: one more thing, with details of its own ----------
  // each thing brings its own fields: a whole number between two, or one of some words
  var METAL = ['steel', 'tin', 'copper', 'zinc'], WOOD = ['oak', 'lime', 'pine', 'beech'], MUSIC = ['waltz', 'organ', 'drums', 'march'];
  var THINGS = [
    { say: 'A firm lends out rides for fairs', one: 'ride', more: 'rides', all: [
      ['carousel', { horses: [12, 36], music: MUSIC }], ['dodgems', { cars: [12, 24], minutes: [3, 6] }], ['big wheel', { cabins: [16, 40], height_m: [18, 48] }], ['ghost train', { wagons: [3, 8], minutes: [4, 9] }],
      ['tall slide', { height_m: [9, 17], mats: [20, 60] }], ['flying chairs', { chairs: [24, 48], height_m: [8, 20] }], ['swing boats', { boats: [4, 9] }], ['toy train', { wagons: [3, 6], music: MUSIC }]] },
    { say: 'A theatre makes the weather on its stage by hand', one: 'effect', more: 'effects', all: [
      ['thunder sheet', { metal: METAL, width_cm: [80, 200] }], ['wind drum', { wood: WOOD, cloth_m: [2, 6] }], ['rain box', { wood: WOOD, peas: [200, 900] }], ['hail box', { metal: METAL, peas: [100, 600] }],
      ['fog maker', { litres: [2, 9], minutes: [10, 45] }], ['snow bag', { holes: [60, 300], width_cm: [90, 250] }], ['lightning lamp', { watts: [300, 900] }], ['rainbow lamp', { watts: [60, 250], colours: [5, 7] }]] },
    { say: 'A firm builds mazes for visitors', one: 'maze', more: 'mazes', all: [
      ['hedge maze', { plants: [600, 980], height_m: [2, 4] }], ['mirror maze', { mirrors: [40, 120] }], ['corn maze', { weeks: [8, 12], paths_m: [700, 990] }], ['rope maze', { rope_m: [400, 900], posts: [60, 160] }],
      ['straw maze', { bales: [200, 700], weeks: [3, 8] }], ['ice maze', { blocks: [300, 900], height_m: [2, 4] }], ['bamboo maze', { plants: [200, 590], height_m: [3, 5] }], ['book maze', { books: [500, 990], weeks: [1, 6] }]] }
  ];
  kind('A3.4.1', {
    id: 'more', q: 1, land: 1, form: 'Trace', tag: 'one more thing to keep', keeps: 'one table, or documents', list: range(0, 60),
    make: function (r, item) {
      var scene = THINGS[item % 3], fresh = [1, 2, 0][Math.floor(item / 3) % 3], n = 3 + Math.floor(item / 9) % 2, key = scene.one + '_no';   // fresh: so many of its names have no column yet
      var it = until(function () {
        var things = r.sample(scene.all, n + 1), nos = r.sample(range(11, 99), n + 1);
        var docs = things.map(function (t, i) { return [[key, nos[i]], [scene.one, t[0]]].concat(Object.keys(t[1]).map(function (f) { var v = t[1][f]; return [f, typeof v[0] === 'number' ? r.int(v[0], v[1]) : r.pick(v)]; })); });
        var names = function (ds) { return uniq([].concat.apply([], ds.map(function (d) { return d.map(function (f) { return f[0]; }); }))); };
        var old = names(docs.slice(0, n)), all = names(docs);
        return all.length - old.length === fresh && { docs: docs, old: old, all: all };
      });
      var held = function (ds) { return total(ds.map(function (d) { return d.length; })); }, before = it.docs.slice(0, n), late = it.docs[n], C = it.old.length, D = it.all.length;
      var was = held(before), full = held(it.docs), cells = (n + 1) * D, empty = cells - full, gone = n * C - was, first = before[0][1][1], lastNew = it.all[D - 1];
      var twice = 'Some names stand in more than one document. How many columns does such a name need?', both = 'Every document has a number and a name as well. Do these two need a column?', none = 'does the table need a new column for this ' + scene.one + '? Compare the names.';
      var rows = fresh ? [[0, 'The rows: what does the head of a new column stand over?'], [1, 'The rows: where does a column begin, and where does it end?'], [n + 1, 'The rows: only the old ones count.'], [fresh, 'The rows: that is the number of new columns.']]
        : [[n, 'The rows: ' + none], [n + 1, 'The rows: ' + none], [1, 'The rows: ' + none]];
      var knows = fresh ? 'The documents: does the ' + first + ' have to say that it has no ' + tick(lastNew) + '?' : 'The documents: does the ' + first + ' have to know of the new ' + scene.one + '?';
      return {
        spec: { old: before.map(json), late: json(late) },
        stem: [
          P(scene.say + '. Each ' + scene.one + ' is kept as a document, with details of its own.'), DOCS(before.map(json), up(COUNT[n]) + ' ' + scene.more),
          DOCS([json(late)], 'Then one more comes in'),
          P('Somebody would rather have one table: a row for each ' + scene.one + ', and a column for every name that stands in a document.')
        ],
        parts: [
          part('First without the new ' + scene.one + ': how many columns does the table for the ' + COUNT[n] + ' old ones need?', [[num('columns', C, [
            [was, twice], [C - 2, both], [C - 1, both], [was - 2 * n + 2, twice], [was - 2 * n, twice],
            [D, 'That is with the new ' + scene.one + '.'], [Math.max.apply(null, before.map(function (d) { return d.length; })), 'That is enough for one document. What about the names in the others?'], [n, 'That is the number of rows.'], was - 2 * n + 2 > C && [C + 1, twice]])]], {
            why: 'The names are ' + and(it.old.map(tick)) + '.' + (was - 2 * n + 2 > C ? ' A name that stands in two documents needs only one column.' : '')
          }),
          part('Now the new ' + scene.one + ' goes into the table as well. How many cells has the table, and how many of them are empty?', [
            [num('cells', cells, [[n * D, 'The cells: how many rows are there now?'], fresh && [(n + 1) * C, 'The cells: does the new ' + scene.one + ' have a name that no column has yet?'], [n * C, 'The cells: that is the table before the new ' + scene.one + ' came.'], [D, 'The cells: that is one row.'], [full, 'The cells: those are only the filled ones.']])],
            [num('empty cells', empty, [[full, 'The empty ones: those are the cells that are filled.'], [gone, 'The empty ones: that is the table before the new ' + scene.one + ' came.'], fresh && [gone + D - late.length, 'The empty ones: go down each new column as well, from top to bottom.'],
              [gone + fresh * n, 'The empty ones: go along the new row as well, from left to right.'], fresh && [(n + 1) * C - full, 'The empty ones: does the new ' + scene.one + ' have a name that no column has yet?'], [cells - was, 'The empty ones: the new row is filled in some places.']])]
          ], { why: (n + 1) + ' rows × ' + D + ' columns = ' + cells + ' cells. The ' + COUNT[n + 1] + ' documents hold ' + full + ' values, so ' + empty + ' cells stay empty.' }),
          part('What does the new ' + scene.one + ' change for the ' + COUNT[n] + ' old ones?', [[num('old rows with a new cell', fresh ? n : 0, rows), num('old documents that change', 0, [[n, knows], [1, 'The documents: only the old ones count.'], [n + 1, knows]])]], {
            why: fresh ? (fresh === 1 ? 'A new column runs' : 'New columns run') + ' through every row, so all ' + COUNT[n] + ' old rows grow. A document holds only its own names, so the old ones stay as they are.' : 'The table has a column for each of these names already, so the old rows stay as they are, and so do the old documents.'
          })
        ]
      };
    }
  });

  // ---------- question 3: volunteers type in waterfalls, and one of them makes a mistake ----------
  var SPELT = { height_m: ['heigth_m', 'hieght_m', 'hight_m', 'heightm', 'height'], walk_min: ['wlak_min', 'walk_mins', 'walk_mn', 'walkmin', 'walk'] };
  var FAULT = { name: 'the name of a field', text: 'a text where a number belongs', unit: 'the unit of a number' }, MISSING = 'a field that is missing';
  var REPLY = ['an error message comes at once', 'the row goes in, and no message comes'];
  kind('A3.4.1', {
    id: 'typed', q: 3, land: 1, form: 'Sabo', tag: 'who types the documents', keeps: 'five documents and one question', bug: true, list: range(0, 60),
    make: function (r, item) {
      var what = ['name', 'text', 'unit'][item % 3], ask = Math.floor(item / 3) % 2 ? 'walk_min' : 'height_m', other = ask === 'height_m' ? 'walk_min' : 'height_m', quiet = Math.floor(item / 6) % 5 === 4, tall = ask === 'height_m';   // quiet: the mistake stands in the other field, and this answer does not feel it
      var it = until(function () {
        var limit = tall ? r.pick([20, 25, 30, 35, 40]) : r.pick([20, 25, 30, 35, 45]), nos = r.sample(range(11, 79), 5).sort(small), bad = r.int(0, 4), bare = r.bool(0.6) ? r.pick(others(range(0, 5), bad)) : -1;
        var docs = nos.map(function (no, i) {
          var d = { no: no, height_m: r.int(7, 88), walk_min: r.int(6, 75) };
          if (i === bare) delete d[ask];
          else if (i !== bad && r.bool(0.2)) delete d[other];
          if (r.bool(0.55)) d.drops = r.int(1, 4); else d.swim = r.pick(['yes', 'no']);
          return d;
        });
        var field = quiet ? other : ask, d = docs[bad], unit = { height_m: 100, walk_min: 1 / 60 }[field];
        if (what === 'unit') d[field] = field === 'height_m' ? r.int(7, 60) : 60 * r.int(1, 3);
        var fits = function (x) { return typeof x === 'number' && (tall ? x > limit : x < limit); }, right = docs.filter(function (x) { return fits(x[ask]); }).map(function (x) { return x.no; });
        if (docs.some(function (x) { return Math.abs(x[ask] - limit) < 3; })) return null;
        var typed = docs.map(function (x, i) {                            // the fields as they were typed in
          return Object.keys(x).map(function (f) {
            if (i !== bad || f !== field) return [f, x[f]];
            return what === 'name' ? [r.pick(SPELT[f]), x[f]] : what === 'text' ? [f, x[f] + (f === 'height_m' ? ' m' : ' min')] : [f, x[f] * unit];
          });
        });
        var gives = typed.filter(function (x) { return x.some(function (f) { return f[0] === ask && fits(f[1]); }); }).map(function (x) { return x[0][1]; });
        if (!right.length || !gives.length || right.length > 4 || gives.length > 4 || sameRow(right, gives) !== quiet) return null;
        return { limit: limit, docs: docs, typed: typed, bad: bad, bare: bare, field: field, right: right, gives: gives };
      });
      var no = it.docs[it.bad].no, sets = (tall ? 'more than ' : 'less than ') + it.limit, wrong = typedOf(it.typed[it.bad], it, what), lines = it.typed.map(json);
      var one = 'Go through the documents one by one. Is there a number in ' + tick(ask) + ', and is it ' + sets + '?';
      var idea = quiet ? one : { name: 'The store looks for a field with exactly this name. Read the names letter by letter.', text: 'Is each of them a number for the store? A text is never more or less than a number.', unit: 'The store does not know which unit was meant. It compares the numbers as they stand.' }[what];
      var toggles = function (right, say) { return it.docs.map(function (d) { return [(has(right, d.no) ? others(right, d.no) : right.concat(d.no)).slice().sort(small), say]; }); };
      var turned = it.docs.filter(function (d) { return d[ask] != null && !has(it.right, d.no); }).map(function (d) { return d.no; });
      return {
        spec: { lines: lines, ask: ask, more: tall, limit: it.limit },
        stem: [
          P('Volunteers type in the waterfalls of an island, one document for each. ' + tick('height_m') + ' is the height in metres, and ' + tick('walk_min') + ' is the way from the road in minutes. No waterfall there is higher than 90 metres, and no way is shorter than 5 minutes.'),
          DOCS(lines, 'Five documents'),
          P('**One of the five was typed in with a mistake.** The store took it as it was. Now the app asks the store for all documents in which ' + tick(ask) + ' is ' + sets + '. For the store, a text is never more or less than a number.')
        ],
        parts: [
          part('Which documents does the store give? Write their numbers.', [[setOf('numbers', it.gives, [[it.right, idea], turned.length && [turned, 'Those are the other ones. Which numbers are ' + sets + '?'], it.bare >= 0 && [it.gives.concat(it.docs[it.bare].no).sort(small), 'One of them has no such field. Can the store compare anything there?'], [it.docs.map(function (d) { return d.no; }), 'Those are all five. The app asks for some of them only.']].concat(toggles(it.gives, one)))]]),
          part('Which document holds the mistake, and what is wrong there?', [[
            num('its number', no, it.docs.map(function (d, i) { return [d.no, i === it.bare ? 'Its number: a document may leave a field out. That is no mistake.' : 'Its number: compare every field with the same field in the other documents.']; })),
            pick('what is wrong', [FAULT.name, FAULT.text, FAULT.unit, MISSING], FAULT[what], others([FAULT.name, FAULT.text, FAULT.unit], FAULT[what]).map(function (o) { return [o, 'What is wrong: look at the name, at the value and at its size. Which of them cannot be right?']; }).concat([[MISSING, 'What is wrong: a document may leave a field out. Which one holds something that cannot be right?']]))
          ]], { why: 'Document ' + no + ' says ' + tick(wrong) + '.' }),
          part('The mistake is mended. Which documents does the store give now?', [[setOf('numbers', it.right, [[it.gives, 'That was the answer with the mistake in it.'], [turned, 'Those are the other ones. Which numbers are ' + sets + '?']].concat(toggles(it.right, 'Write the document with the mistake as it was meant. Then go through all five once more.')))]], {
            why: 'Document ' + no + ' should say ' + tick('"' + it.field + '": ' + it.docs[it.bad][it.field]) + '.' + (quiet ? ' This answer stays the same, because nobody asked for that field.' : '')
          }),
          part('Somebody keeps the waterfalls in a table instead, with the columns ' + and(['no', 'height_m', 'walk_min', 'drops', 'swim'].map(tick)) + '. The first four take whole numbers only. A volunteer makes the same mistake there. What happens?', [[
            pick('in the table', REPLY, what === 'unit' ? REPLY[1] : REPLY[0], [what === 'unit' ? [REPLY[0], 'Would the database tell you? Look at what was typed. Can the column take it?'] : [REPLY[1], what === 'name' ? 'Does the table have a column with the name that was typed?' : 'What may stand in this column?']])
          ]], { why: what === 'unit' ? it.typed[it.bad].filter(function (f) { return f[0] === it.field; })[0][1] + ' is a whole number like any other. A table does not know either which unit was meant.' : what === 'name' ? 'A table has its columns, and no others. A document store takes any name, so somebody has to check before it writes.' : 'The column takes whole numbers only. A document store takes any value, so somebody has to check before it writes.' })
        ]
      };
    }
  });

  // ---------- question 5: boards that are kept for some minutes, and a power cut ----------
  var LONG = { 10: 'ten', 12: 'twelve', 15: 'fifteen' };
  function clock(m) { return Math.floor(m / 60) + ':' + (m % 60 < 10 ? '0' : '') + m % 60; }
  kind('A3.4.1', {
    id: 'kept', q: 5, land: 2, form: 'Predict', tag: 'the time, and then a power cut', keeps: 'a store in RAM, tables on a disk', list: range(0, 60),
    make: function (r, item) {
      var group = Math.floor(item / 5), copy = item % 5 > 1, lasts = [10, 15, 12][group % 3], left = copy ? [1, 2, 1 + Math.floor(item / 15) % 2][group % 3] : 0, known = (group + item) % 2 === 0;   // copy: the store wrote a copy of itself to the disk. left: so many boards come back from it
      var it = until(function () {
        var now = 60 * r.int(10, 17) + r.int(16, 50), first = now + r.int(2, 4), cut = first + r.int(1, 2), after = cut + 1, room = lasts - 1 - left - (after - now), saved = copy && room > 0 && now - r.int(1, Math.min(room, 5));
        if (copy && !saved) return null;
        var starts = range(now - lasts + 1, now + 1).filter(function (t) { return t !== saved && !has([first, cut, after], t + lasts); }), safe = starts.filter(function (t) { return t < saved && t + lasts > after; }), rest = starts.filter(function (t) { return !copy || !has(safe, t); });
        if (copy && safe.length < left || rest.length < 5 - left) return null;
        var begun = r.shuffle((copy ? r.sample(safe, left) : []).concat(r.sample(rest, 5 - left))), boards = r.sample(range(2, 30), 5).sort(small), passes = r.sample(range(1101, 9899), 5);
        var rows = boards.map(function (b, i) { return { board: b, pass: String(passes[i]), end: begun[i] + lasts, start: begun[i] }; });
        var till = function (t) { return rows.filter(function (x) { return x.end > t; }); }, back = copy ? till(after).filter(function (x) { return x.start < saved; }) : [];
        if (till(first).length < 2 || till(first).length > 4 || till(after).length < left + 1 || till(after).length < 2) return null;
        var gone = till(after).filter(function (x) { return !has(back, x); });
        return { now: now, first: first, cut: cut, after: after, saved: saved, rows: rows, till: till, back: back, who: r.pick(rows), ask: copy && known ? r.pick(back) : r.pick(gone), other: r.pick(rows), table: r.int(0, 1), turn: r.bool() };
      });
      var number = function (x) { return x.board; }, L = LONG[lasts], on = it.till(it.first).map(number), timed = it.till(it.after).length, inCopy = it.rows.filter(function (x) { return x.start < it.saved; }), knows = has(it.back, it.ask);
      var ram = 'In RAM it is the same, only quicker? What does RAM hold after a minute without power?';
      var sets = it.rows.map(function (x) { return [(has(on, x.board) ? others(on, x.board) : on.concat(x.board)).slice().sort(small), 'Compare the time at the end of each row with ' + clock(it.first) + '.']; });
      var guess = function (n) { return [n, copy ? 'Two things count: was the board asked for before the copy was written, and are its ' + L + ' minutes over?' : ram]; };
      var t = clock(it.who.start), fact = ['the length of board ' + it.other.board, 'who borrowed board ' + it.other.board + ' yesterday'][it.table];
      var facts = (it.turn ? [1, 0] : [0, 1]).map(function (i) { return [
        pick('for whom board ' + it.ask.board + ' is kept', ['yes', 'no'], knows ? 'yes' : 'no', [[knows ? 'no' : 'yes', 'For whom board ' + it.ask.board + ' is kept: ' + (copy ? 'did the copy know that already?' : 'where did this stand, and what is left of it?')]]),
        pick(fact, ['yes', 'no'], 'yes', [['no', up(fact) + ': where does this stand?']])
      ][i]; });
      return {
        spec: { lasts: lasts, now: clock(it.now), rows: it.rows.map(function (x) { return [x.board, x.pass, clock(x.end)]; }), first: clock(it.first), cut: clock(it.cut), after: clock(it.after), saved: copy ? clock(it.saved) : null, pass: it.who.pass, facts: facts.map(function (f) { return f.l; }) },
        stem: [
          P('A club on a lake lends out boards for windsurfing. While you get changed, its app keeps a board for you, for ' + L + ' minutes. A store in RAM holds a key, a value and the time at which it throws both away.'),
          TABLE(['key', 'value', 'ends at'], it.rows.map(function (x) { return [tick('board ' + x.board), tick('pass ' + x.pass), clock(x.end)]; }), 'In the store at ' + clock(it.now)),
          P('Nobody asks for another board after ' + clock(it.now) + '. ' + (copy ? '**At ' + clock(it.saved) + ' the store wrote a copy of itself to a disk.** After a power cut it starts again from this copy.' : '**This store lies in RAM only.** It writes nothing to a disk.'))
        ],
        parts: [
          part('It is ' + clock(it.first) + '. Which boards are still kept for somebody? Write their numbers.', [[setOf('boards', on, [[it.rows.map(number), 'Those are all five. Whose time is over at ' + clock(it.first) + '?'], [it.rows.map(number).filter(function (b) { return !has(on, b); }), 'For those the time is over.']].concat(sets))]]),
          part('When did the person with pass ' + it.who.pass + ' ask for a board?', [[text('at', [t, t.replace(':', '.'), t.replace(':', '')], [[clock(it.who.end), 'That is the end. How long is a board kept?'], [clock(it.who.end + lasts), 'The table has the end, not the start.'], [clock(it.now), 'That is the time of the table.']], t)]], { why: 'It ends at ' + clock(it.who.end) + ', ' + L + ' minutes after it began.' }),
          part('At ' + clock(it.cut) + ' the power is off for a minute. Now it is ' + clock(it.after) + '. How many boards does the store still keep for somebody?', [[num('boards', left, [[timed, copy ? 'That would be right without the power cut. What does the store know after it has started again?' : ram], [inCopy.length, 'Those are the boards in the copy. Whose time is over in the meantime?']].concat(range(0, 6).map(guess)))]], {
            why: copy ? 'The copy of ' + clock(it.saved) + ' has ' + (inCopy.length === 1 ? 'board ' : 'boards ') + and(inCopy.map(number)) + ', which ' + (inCopy.length === 1 ? 'was' : 'were') + ' asked for before that.' + (inCopy.length > left ? ' For ' + and(inCopy.filter(function (x) { return !has(it.back, x); }).map(number)) + ' the time is over.' : '') : 'RAM forgets everything without power, and there is no copy. The store starts empty.'
          }),
          part('The tables Board and Loan are on a disk. Board has the length of every board, and Loan has who borrowed which board, and when. What can the club find out at ' + clock(it.after) + ', from the store and from the tables?', [facts], {
            why: (knows ? 'Board ' + it.ask.board + ' was in the copy, and its time is not over. ' : copy ? 'Board ' + it.ask.board + ' was asked for after the copy was written, so the store knows nothing of it. ' : 'Only the store knew for whom a board is kept, and it lay in RAM. ') + 'The tables on the disk have lost nothing.'
          })
        ]
      };
    }
  });

  // ---------- question 6: from arrows back to what people want ----------
  var TONGUES = ['Arabic', 'French', 'German', 'Hindi', 'Japanese', 'Korean', 'Malay', 'Mandarin', 'Spanish', 'Tamil', 'Thai', 'Vietnamese'];
  var SPOTS = [[34, 0], [68, 23], [55, 60], [13, 60], [0, 23]], WAYS = ['only in a pair', 'only in a ring', 'in both', 'in neither'];
  kind('A3.4.1', {
    id: 'teach', q: 6, land: 2, form: 'Gostan', tag: 'backwards', keeps: 'five people and their arrows', list: range(0, 60),
    make: function (r, item) {
      var way = WAYS[item % 4], FIVE = range(1, 6), more = Math.floor(item / 4) % 3;   // more: so many new arrows at the end
      var it = until(function () {
        var all = r.sample(TONGUES, 6).sort(), can = FIVE.map(function () { return r.sample(all, r.pick([1, 2, 2, 2, 3])).sort(); });
        if (all.some(function (l) { return !can.some(function (c) { return has(c, l); }); })) return null;
        var wants = can.map(function (c) { return r.pick(all.filter(function (l) { return !has(c, l); })); });
        var who = function (l, but) { return FIVE.filter(function (q) { return q !== but && has(can[q - 1], l); }); }, to = wants.map(function (w, i) { return who(w, i + 1); });
        if (to.some(function (t, i) { return !t.length || t.length > 3 || all.filter(function (l) { return !has(can[i], l) && sameRow(who(l, i + 1), t); }).length !== 1; })) return null;
        var arrow = function (a, b) { return has(to[a - 1], b); }, rings = [];
        FIVE.forEach(function (a) { FIVE.forEach(function (b) { FIVE.forEach(function (c) { if (a < b && a < c && b !== c && arrow(a, b) && arrow(b, c) && arrow(c, a)) rings.push([a, b, c]); }); }); });
        var pair = function (p) { return FIVE.some(function (q) { return arrow(p, q) && arrow(q, p); }); }, ring = function (p) { return rings.filter(function (x) { return has(x, p); }); };
        var is = function (p) { return pair(p) ? ring(p).length ? WAYS[2] : WAYS[0] : ring(p).length ? WAYS[1] : WAYS[3]; };
        var asked = FIVE.filter(function (p) { return is(p) === way; }), round = FIVE.filter(function (p) { return ring(p).length === 1; });
        if (!asked.length || !round.length) return null;
        var person = r.pick(asked), one = r.pick(round), learner = r.pick(FIVE), two = r.sample(others(FIVE, learner), 2).sort(small);
        var fresh = FIVE.filter(function (p) { return p !== learner && wants[p - 1] === wants[learner - 1]; }).length;
        if (one === person || fresh !== more || to[two[0] - 1].length + to[two[1] - 1].length < 3) return null;
        var x = ring(one)[0], k = x.indexOf(one);
        return { all: all, can: can, wants: wants, to: to, arrow: arrow, pair: pair, ring: ring, person: person, one: one, chain: [x[(k + 1) % 3], x[(k + 2) % 3]], two: two, learner: learner, fresh: fresh };
      });
      var nodes = {}, links = [];
      FIVE.forEach(function (p) { nodes[p] = { at: SPOTS[p - 1], kind: 'dot', 'in': String(p) }; FIVE.forEach(function (q) { if (it.arrow(p, q) && (p < q || !it.arrow(q, p))) links.push({ a: String(p), b: String(q), arrow: it.arrow(q, p) ? 'both' : 'to' }); }); });
      var want = function (p) {
        var lead = 'Person ' + p + ': ', right = it.wants[p - 1], t = it.to[p - 1];
        return pick('person ' + p, it.all, right, others(it.all, right).map(function (l) {
          return [l, lead + (has(it.can[p - 1], l) ? 'nobody wants a language that they can teach.' : t.some(function (q) { return !has(it.can[q - 1], l); }) ? 'can everybody at the end of an arrow teach that?' : 'somebody else can teach that as well. Is there an arrow to them?')];
        }));
      };
      var pairs = it.pair(it.person), rings = it.ring(it.person).length > 0, wrongWay = others(WAYS, way).map(function (w) {
        var saysPair = w === WAYS[0] || w === WAYS[2], saysRing = w === WAYS[1] || w === WAYS[2];
        return [w, rings && !saysRing ? 'A pair is not the only way. Do the arrows lead back over two others?' : saysPair !== pairs ? 'In a pair, there is an arrow in each direction. Look at each arrow of person ' + it.person + '.' : 'For a ring, follow the arrows over two others. Do they lead back to person ' + it.person + '?'];
      });
      var back = 'Does an arrow lead from the second one back to person ' + it.one + '?', start = 'Begin at person ' + it.one + ', and go the way of the arrows.', wrongRing = [[it.chain.slice().reverse(), start]];
      FIVE.forEach(function (a) { FIVE.forEach(function (b) { if (a !== b && a !== it.one && b !== it.one) wrongRing.push([[a, b], it.arrow(it.one, a) && it.arrow(a, b) ? back : start]); }); });
      var tongue = it.wants[it.learner - 1], wish = FIVE.filter(function (p) { return p !== it.learner && it.wants[p - 1] === tongue; });
      return {
        spec: { can: it.can, links: links.map(function (l) { return [l.a, l.b, l.arrow]; }), two: it.two, person: it.person, one: it.one, learner: it.learner, tongue: tongue },
        stem: [
          P('Five people teach each other languages. Each of them wants to learn one language, and nobody wants one that they can teach. An arrow goes from a person to everybody who can teach what this person wants to learn.'),
          TABLE(['person', 'can teach'], it.can.map(function (c, i) { return [String(i + 1), and(c)]; })),
          { t: 'network', items: [{ p: 'net', nodes: nodes, links: links, cap: 'Who can learn from whom' }] }
        ],
        parts: [
          part('What do persons ' + it.two[0] + ' and ' + it.two[1] + ' want to learn?', [[want(it.two[0])], [want(it.two[1])]], { why: it.two.map(function (p) { return 'Only ' + (it.to[p - 1].length === 1 ? 'person ' : 'persons ') + and(it.to[p - 1]) + ' can teach ' + it.wants[p - 1] + '.'; }).join(' ') }),
          part('Two people who teach each other are a pair. Three can be a ring: the first learns from the second, the second from the third, and the third from the first. In which of the two can person ' + it.person + ' take part?', [[pick('person ' + it.person, WAYS, way, wrongWay)]], { why: way === WAYS[3] ? 'No way along the arrows leads back to person ' + it.person + ' in two or three steps.' : way === WAYS[1] ? 'Nobody has an arrow in both directions with person ' + it.person + '. But there is a ring of three, where each learns from the next one.' : 'Between persons ' + and([it.person].concat(FIVE.filter(function (q) { return it.arrow(it.person, q) && it.arrow(q, it.person); }).slice(0, 1)).sort(small).map(String)) + ' there is an arrow in each direction.' + (way === WAYS[2] ? ' And there is a way round over two others as well.' : '') }),
          part('Person ' + it.one + ' is in one ring of three. Person ' + it.one + ' learns from the first, the first learns from the second, and the second learns from person ' + it.one + '. Write the numbers of the first and the second.', [[seq('first, second', it.chain, wrongRing)]]),
          part('A year later person ' + it.learner + ' has learned ' + tongue + ', and can teach it now. Nobody else has changed. How many new arrows go to person ' + it.learner + '?', [[num('new arrows', it.fresh, [[it.to[it.learner - 1].length, 'Those are the people who can teach ' + tongue + '. Who else wants to learn it?'], [FIVE.filter(function (p) { return it.arrow(p, it.learner); }).length, 'Those arrows are there already. Which new ones come?']].concat(range(0, 6).map(function (n) { return [n, 'Who else wants to learn ' + tongue + '? Read it off the arrows.']; })))]], {
            why: wish.length ? (wish.length === 1 ? 'Person ' + wish[0] + ' wants' : 'Persons ' + and(wish.map(String)) + ' want') + ' to learn ' + tongue + ' as well.' : 'Nobody else wants to learn ' + tongue + '.'
          })
        ]
      };
    }
  });

  // ---------- question 7: first the squares round you, and only then the measuring ----------
  kind('A3.4.1', {
    id: 'near', q: 7, land: 2, form: 'Why like that?', tag: 'nine squares, not the whole map', keeps: 'twelve benches on a map', list: range(0, 60),
    make: function (r, item) {
      var edge = item % 4 === 3, shows = item % 3, own = Math.floor(item / 3) % 2 === 0, many = 2 + Math.floor(item / 2) % 8;   // edge: you stand in a square at the edge of the map. shows: both, one or neither of two. own: the nearest one stands in your square
      var far2 = function (a, b) { return (a[0] - b[0]) * (a[0] - b[0]) + (a[1] - b[1]) * (a[1] - b[1]); }, sq = function (p) { return p.map(function (v) { return Math.floor(v / 100); }); }, inside = function (b) { return b.d2 < 10000; };
      var it = until(function () {
        var spot = function (x0, x1, y0, y1) { return [100 * r.int(x0, x1) + 10 * r.int(2, 8), 100 * r.int(y0, y1) + 10 * r.int(2, 8)]; }, me = spot(1, 4, 1, 3), side = r.int(0, 3), all = [], least = 35, s;
        if (edge) me[side % 2] = [0, 0, 500, 400][side] + 10 * r.int(2, 8);
        s = sq(me);
        var off = function (p) { return Math.max(Math.abs(sq(p)[0] - s[0]), Math.abs(sq(p)[1] - s[1])); }, dist = function (p) { return Math.sqrt(far2(p, me)); }, beside = function (least, most) { var a = 10 * r.int(least, most), b = 10 * r.int(least, most); return [me[0] + (r.bool() ? a : -a), me[1] + (r.bool() ? b : -b)]; };
        var free = function (p) { return p[0] > 0 && p[0] < 600 && p[1] > 0 && p[1] < 500 && p.every(function (v) { return v % 100 >= 20 && v % 100 <= 80; }); };
        var add = function (upto, draw, ok) { for (var t = 0; all.length < upto && t < 200; t += 1) { var p = draw(); if (free(p) && dist(p) >= least && ok(p) && all.every(function (q) { return far2(p, q) >= 2500; })) all.push(p); } return all.length >= upto; };
        // the nearest bench first, then the two that the question is about, then others round you, and at last those that are far away
        if (!add(1, function () { return beside(0, 5); }, function (p) { return dist(p) <= 51 && !off(p) === own; })) return null;
        least = dist(all[0]) + 20;
        if (![shows < 2, shows < 1].every(function (near, i) { return add(2 + i, function () { return beside(2, 9); }, function (p) { return near ? dist(p) <= 96 && Math.abs(p[0] - me[0]) + Math.abs(p[1] - me[1]) > 100 : dist(p) >= 104; }); })) return null;
        if (!own && !add(4, function () { return spot(s[0], s[0], s[1], s[1]); }, function () { return true; })) return null;
        var near = all[0], two = all.slice(1, 3);
        if (!add(r.int(4, edge ? 6 : 8), function () { return spot(Math.max(0, s[0] - 1), Math.min(5, s[0] + 1), Math.max(0, s[1] - 1), Math.min(4, s[1] + 1)); }, function () { return true; }) || all.filter(function (p) { return !off(p); }).length > 3) return null;
        if (!add(12, function () { return spot(0, 5, 0, 4); }, function (p) { return off(p) > 1; })) return null;
        all.sort(function (a, b) { return a[0] - b[0] || b[1] - a[1]; });
        var benches = all.map(function (p, i) { var q = sq(p); return { no: i + 1, at: p, off: off(p), corner: off(p) === 1 && q[0] !== s[0] && q[1] !== s[1], d2: far2(p, me) }; }), taken = benches.filter(function (b) { return b.off < 2; });
        return { me: me, benches: benches, taken: taken, home: taken.filter(function (b) { return !b.off; }), nearest: benches.filter(function (b) { return b.at === near; })[0], two: benches.filter(function (b) { return has(two, b.at); }), big: benches.filter(function (b) { return b.off < 3; }).length };
      });
      var where = function (b) { var x = b.at[0] - it.me[0], y = b.at[1] - it.me[1]; return 'ench ' + b.no + ' stands ' + Math.abs(x) + '\u00a0m to the ' + (x < 0 ? 'left' : 'right') + ' of you and ' + Math.abs(y) + '\u00a0m further ' + (y < 0 ? 'down' : 'up') + ' on the map. '; };
      var sides = function (b) { return [Math.abs(b.at[0] - it.me[0]), Math.abs(b.at[1] - it.me[1])]; }, a = it.two[0], b = it.two[1], OPTS = ['both', 'only bench ' + a.no, 'only bench ' + b.no, 'neither'];
      var says = function (o) { return [o === OPTS[0] || o === OPTS[1], o === OPTS[0] || o === OPTS[2]]; }, right = OPTS.filter(function (o) { return says(o)[0] === inside(a) && says(o)[1] === inside(b); })[0];
      var hint = function (o) {
        var bad = says(o)[0] !== inside(a) ? a : b, s = sides(bad), lead = 'Bench ' + bad.no + ': ', test = ' Compare ' + s[0] + '² + ' + s[1] + '² with 100².';
        return [o, lead + (inside(bad) ? 'the straight line is shorter than ' + s[0] + ' + ' + s[1] + '.' : s[0] + ' and ' + s[1] + ' are each less than 100. But how long is the straight line?') + test];
      };
      var sum = function (b) { var s = sides(b), n = s[0] * s[0] + s[1] * s[1]; return 'Bench ' + b.no + ': ' + s[0] + '² + ' + s[1] + '² = ' + nf(n) + ', which is ' + (n < 10000 ? 'less' : 'more') + ' than 100² = 10,000.'; };
      var still = it.two.filter(function (b) { return !inside(b); }), near = it.nearest;
      return {
        spec: { you: it.me, benches: it.benches.map(function (b) { return [b.no, b.at[0], b.at[1]]; }), two: it.two.map(function (b) { return b.no; }), each: many },
        stem: [
          P('Some people cannot walk far. An app shows them every bench within 100 metres, in a straight line. The map is cut into squares of 100 metres. First the app takes your square and all squares that touch it, at a corner too. Then it measures the way to the benches in these squares, and to no others.'),
          { t: 'ml', items: [{ p: 'dots', x: { name: 'metres', to: 600, step: 100, mm: 0.1 }, y: { name: 'metres', to: 500, step: 100, mm: 0.1 }, dots: it.benches.map(function (b) { return { no: b.no, at: b.at, is: 'dot' }; }).concat([{ at: it.me, is: '?' }]), words: { dot: 'a bench', '?': 'you' }, cap: 'Twelve benches, and you' }] }
        ],
        parts: [
          part('To how many of the 12 benches does the app measure the way?', [[num('benches', it.taken.length, [
            [it.home.length, 'That is your own square only.'], [it.taken.filter(function (b) { return !b.corner; }).length, 'Squares that touch yours at a corner count as well.'], [it.big, 'Some of these squares do not touch yours.'],
            [12, 'That is the whole map. Which squares does the app take?'], [it.taken.length + 1, 'You are not a bench. Or did one square too many come in?'], [it.taken.length - 1, 'Go round your square once more, along the sides and past the corners.']])]], { why: 'These are benches ' + and(it.taken.map(function (b) { return b.no; })) + '.' }),
          part('Here are two of the benches to which the app has measured the way. B' + where(a) + 'B' + where(b) + 'Which of the two does it show?', [[pick('it shows', OPTS, right, others(OPTS, right).map(hint))]], {
            why: sum(a) + ' ' + sum(b) + (still.length ? ' The squares alone are not enough: ' + (still.length === 2 ? 'both benches stand in them and are' : 'bench ' + still[0].no + ' stands in one of them and is') + ' too far away.' : '')
          }),
          part('Which bench is the nearest? And does it stand in your square?', [[
            num('bench', near.no, it.benches.map(function (b) { return [b.no, near.off && !b.off ? 'The bench: one in your square is not always the nearest. Look over the lines as well.' : 'The bench: another one is nearer to you.']; })),
            pick('in your square', ['yes', 'no'], own ? 'yes' : 'no', [[own ? 'no' : 'yes', 'In your square: look at the lines between you and this bench.']])
          ]], { why: own ? '' : 'This is why the app does not stop after your own square.' }),
          part('Two towns have ' + many + ' benches in every square. The small town has 400 squares, and the large one has 40,000. You stand in the middle of each town. To how many benches does the app measure the way?', [[
            num('small town', 9 * many, [[400 * many, 'The small town: those are all its benches. How many squares does the app take?'], [many, 'The small town: that is one square.'], [8 * many, 'The small town: your own square counts as well.'], [5 * many, 'The small town: squares that touch yours at a corner count as well.'], [9, 'The small town: those are the squares. How many benches stand in them?']]),
            num('large town', 9 * many, [[40000 * many, 'The large town: those are all its benches. How many squares does the app take?'], [many, 'The large town: that is one square.'], [900 * many, 'The large town: does your square touch more squares there?'], [8 * many, 'The large town: your own square counts as well.'], [5 * many, 'The large town: squares that touch yours at a corner count as well.'], [9, 'The large town: those are the squares. How many benches stand in them?']])
          ]], { why: 'Nine squares with ' + many + ' benches each, in both towns. The map grows, and the work does not.' })
        ]
      };
    }
  });


  // ---------- question 9: one reading, two keys, and the stretch that each machine has ----------
  var MONTHS = [['May', '05'], ['June', '06'], ['July', '07'], ['August', '08'], ['September', '09']];
  function two(n) { return (n < 10 ? '0' : '') + n; }
  function four(n) { return ('000' + n).slice(-4); }
  kind('A3.4.1', {
    id: 'stretch', q: 9, land: 3, form: 'Zhng it', tag: 'the key of each row', keeps: 'readings in the order of their key', list: range(0, 60),
    make: function (r, item) {
      var M = 3 + item % 4, late = Math.floor(item / 4) % 3 === 2, pair = Math.floor(item / 2) % 3 === 1, whole = Math.floor(item / 4) % 2 === 1;   // M machines. late: some tractors send the readings of several days. pair: a question about a few tractors on two machines. whole: a question about two days on two machines
      var it = until(function () {
        var N = r.pick([900, 1200, 1500, 1800, 2400]), today = r.int(26, 30), month = r.pick(MONTHS), minute = function () { return two(r.int(6, 19)) + ':' + two(r.int(1, 59)); };
        var cut = function (top, step) { var c = range(0, M + 1).map(function (i) { return i % M ? step * Math.round((i + r.int(-3, 3) / 10) * top / M / step) : i * top / M; }); return range(0, M).map(function (i) { return [c[i] + 1, c[i + 1]]; }); };
        var days = cut(today, 1), nos = cut(N, 50), on = function (list, a, b) { return list.reduce(function (t, x, i) { return x[1] >= a && x[0] <= b ? t.concat(i + 1) : t; }, []); };   // the machines that have a piece of the stretch from a to b
        var number = function (i) { return r.int(nos[i][0] + 3, nos[i][1] - 3); }, day = function (i) { return r.int(days[i][0], days[i][1]); }, some = r.sample(range(0, M), 2).sort(small), old = r.sample(range(0, M), 2).sort(small), edge = r.int(0, M - 2), turn = r.int(0, M - 2), own = r.sample(range(0, M), 2);
        if (days.some(function (x) { return x[1] - x[0] < 1; }) || nos.some(function (x) { return x[1] - x[0] < 90; })) return null;
        var x = { N: N, today: today, month: month, now: minute(), then: minute(), moment: minute(), days: days, nos: nos, from: number(late && r.bool() ? some[1] : some[0]), to: number(some[1]), since: late ? day(r.int(Math.max(0, M - 3), M - 2)) : today };
        x.one = number(own[0]); x.day = day(own[1]); x.a = pair ? nos[edge][1] - r.int(4, 24) : number(r.int(0, M - 1)); x.b = pair ? nos[edge][1] + r.int(5, 24) : x.a; x.d1 = day(old[0]); x.d2 = day(old[1]); x.e1 = whole ? days[turn][1] : day(r.int(0, M - 1)); x.e2 = whole ? x.e1 + 1 : x.e1;
        x.late1 = on(days, x.since, today); x.late2 = on(nos, x.from, x.to); x.row1 = on(days, x.day, x.day)[0]; x.row2 = on(nos, x.one, x.one)[0];
        x.A1 = on(days, x.d1, x.d2); x.A2 = on(nos, x.a, x.b); x.B1 = on(days, x.e1, x.e2); x.B2 = range(1, M + 1);
        if (x.to - x.from < 40 || x.late1.length === x.late2.length || x.A1.length === x.A2.length || x.B1.length === M) return null;
        if (x.day === today || x.d2 >= today || x.e2 >= today || x.since < 3 || x.d2 - x.d1 < 3) return null;
        return x;
      });
      var on = function (d) { return d + ' ' + it.month[0]; }, stamp = it.month[1] + '-' + two(it.today) + ' ' + it.now, all = nf(it.N);
      var count = function (label, lead, right, more) { return num(label, right.length, more.map(function (m) { return [m[0], lead + m[1]]; }).concat(range(1, M + 2).map(function (n) { return [n, lead + 'find the machine of the first row and the machine of the last one.']; }))); };
      var of = function (label, lead, right, other, what) { return num(label, right, [[other, lead + 'this key begins with ' + what + '.']].concat(range(1, M + 1).map(function (n) { return [n, lead + 'look for the stretch that holds ' + (what === 'the day' ? on(it.day) : four(it.one)) + '.']; }))); };
      var list = function (ms) { return ms.length === 1 ? 'machine ' + ms[0] : 'machines ' + and(ms); };
      return {
        spec: { days: it.days, numbers: it.nos, send: [it.from, it.to, it.since, it.today], row: [it.one, it.day], A: [it.a, it.b, it.d1, it.d2], B: [it.e1, it.e2] },
        stem: [
          P('A firm rents out ' + all + ' tractors, and every minute each of them sends a reading: where it is, and how much fuel is left. The store keeps the rows in the order of their key. Each of its ' + COUNT[M] + ' machines has one stretch of that order.'),
          DOCS(['first: ' + stamp + ' / ' + four(it.one), 'new:   ' + four(it.one) + ' / ' + stamp], 'The same reading with two keys. The first key begins with the day, and the new one with the number of the tractor'),
          TABLE(['machine', 'first key: days of ' + it.month[0], 'new key: tractors'], range(0, M).map(function (i) { return [String(i + 1), it.days[i][0] + ' to ' + it.days[i][1], four(it.nos[i][0]) + ' to ' + four(it.nos[i][1])]; }), 'Which rows each machine has. Today is ' + on(it.today))
        ],
        parts: [
          part((late ? 'Tractors ' + four(it.from) + ' to ' + four(it.to) + ' were out of reach. Now they send all their readings from ' + on(it.since) + ' until today.' : 'It is ' + it.now + '. Tractors ' + four(it.from) + ' to ' + four(it.to) + ' send the readings of this minute.') + ' How many machines get some of these rows?', [
            [count('first key', 'The first key: ', it.late1, late ? [[1, 'the rows belong to more than one day.'], [it.late2.length, 'this key begins with the day, not with the tractor.']] : [[M, 'all these rows are of today. Where does today stand in the order?'], [it.late2.length, 'this key begins with the day, not with the tractor.']])],
            [count('new key', 'The new key: ', it.late2, [[it.late1.length, 'this key begins with the number of the tractor. Look at the last column.'], [M, 'does each machine have some of these numbers?'], [it.to - it.from + 1, 'those are the tractors. On how many machines do their rows go?']])]
          ], { why: 'With the first key, ' + list(it.late1) + (late ? ' get some of the rows' : ' has to take everything that comes in today') + '. With the new key, ' + (it.late2.length === 1 ? 'all the rows go to ' + list(it.late2) : list(it.late2) + ' share the rows') + '.' }),
          part('On which machine is the reading of tractor ' + four(it.one) + ' of ' + on(it.day) + ', ' + it.then + '?', [[of('first key', 'The first key: ', it.row1, it.row2, 'the day')], [of('new key', 'The new key: ', it.row2, it.row1, 'the number of the tractor')]]),
          part('Two questions for the store. A: all readings of ' + (pair ? 'tractors ' + four(it.a) + ' to ' + four(it.b) : 'tractor ' + four(it.a)) + ' from ' + it.d1 + ' to ' + on(it.d2) + '. B: the readings of all ' + all + ' tractors ' + (whole ? 'on ' + it.e1 + ' and ' + on(it.e2) : 'on ' + on(it.e1) + ' at ' + it.moment) + '. How many machines have some of the rows?', [
            [count('A, first key', 'A, first key: ', it.A1, [[1, 'the rows of one tractor do not stand together here. Look at the days.'], [it.A2.length, 'this key begins with the day. Look at the days.'], [M, 'does each machine have some of these days?']]),
              count('A, new key', 'A, new key: ', it.A2, [[it.A1.length, 'this key begins with the number of the tractor. Do the days still count?']])],
            [count('B, first key', 'B, first key: ', it.B1, [[M, 'this key begins with the day. Where do these rows stand?']]),
              count('B, new key', 'B, new key: ', it.B2, [[1, 'one key is seldom good for every question. Where do the rows of all tractors stand now?'], [it.B1.length, 'one key is seldom good for every question. Where do the rows of all tractors stand now?']])]
          ], { why: 'Question A is quicker with the new key, and question B with the first one. One key is seldom good for every question.' })
        ]
      };
    }
  });

  // ---------- question 10: a few busy days in a year, and a firm in the cloud ----------
  // who: the word for the people; busy: [fewest, most] busy days
  var SHOPS = [
    { say: 'A farm sells fir trees for Christmas on its site', who: 'farm', busy: [25, 35] },
    { say: 'A farm sells fresh asparagus on its site', who: 'farm', busy: [50, 75] },
    { say: 'A shop sells wall calendars on its site', who: 'shop', busy: [35, 55] },
    { say: 'A farm has a maze in a field, and visitors buy their tickets on its site', who: 'farm', busy: [40, 70] }
  ];
  // [right or wrong, the sentence, the question that leads to the truth]
  var AFTER = [
    [true, 'The FARM need not install updates of the database any more.', 'who looks after the database now?'],
    [false, 'The FARM need not decide any more who may read the customers’ addresses.', 'the firm looks after the machines. Who is responsible for the data on them?'],
    [false, 'A helper deletes the list of customers by mistake. The other copies of the database bring it back.', 'copies are not a back-up. What does each copy do when something is deleted?'],
    [true, 'If a machine with the database breaks, another one with a copy can take over.', 'what are copies on other machines good for?'],
    [true, 'The FARM can rent more machines before its busy days, and give them back afterwards.', 'what is the difference between renting and buying?'],
    [false, 'The FARM can reach its database even when its own line to the internet is down.', 'where do the machines with the database stand now?'],
    [true, 'The FARM need not buy new disks when the database grows.', 'whose disks are they?'],
    [false, 'A weak password of a helper does no harm any more.', 'the firm looks after the machines. Who looks after the helpers and their passwords?'],
    [false, 'The law on personal data no longer concerns the FARM.', 'the firm looks after the machines. Whose customers are they?'],
    [true, 'Yesterday’s back-up, kept in another place, can bring back a list that was deleted today.', 'does a back-up in another place change when the database does?'],
    [false, 'The FARM pays the same for every month, however many machines it rents.', 'what does a rented machine cost on a day on which nobody rents it?'],
    [false, 'The firm in the cloud notices when a wrong price was typed in, and mends it.', 'who knows the right price?']
  ];
  kind('A3.4.1', {
    id: 'rent', q: 10, land: 3, form: 'Can or not?', tag: 'who does the work, and what it costs', keeps: 'busy days, and quiet ones', list: range(0, 60),
    make: function (r, item) {
      var shop = SHOPS[item % 4], cheap = Math.floor(item / 2) % 2 === 0, yes = 1 + Math.floor(item / 4) % 3, turn = Math.floor(item / 12);   // cheap: renting costs less. yes: so many of the four sentences are right
      var it = until(function () {
        var N = r.int(4, 12), D = r.int(shop.busy[0], shop.busy[1]), times = r.int(2, 6), own = 365 * N, days = N * D + 365 - D, cost = days * times;
        return cost < own === cheap && Math.abs(cost - own) > 0.12 * own && { N: N, D: D, times: times, own: own, days: days, cost: cost };
      });
      var right = AFTER.filter(function (a) { return a[0]; }), wrong = AFTER.filter(function (a) { return !a[0]; }), four4 = r.shuffle(r.sample(right, yes).concat(r.sample(wrong, 4 - yes))), N = it.N, D = it.D, quiet = 365 - D;
      var judge = four4.map(function (a, i) { return pick('sentence ' + (i + 1), ['right', 'wrong'], a[0] ? 'right' : 'wrong', [[a[0] ? 'wrong' : 'right', 'Sentence ' + (i + 1) + ': ' + a[2]]]); }), word = { 2: 'twice', 3: 'three times', 4: 'four times', 5: 'five times', 6: 'six times' }[it.times];
      return {
        spec: { machines: N, busy: D, times: it.times, sentences: four4.map(function (a) { return a[1]; }) },
        stem: [
          P(shop.say + '. On ' + D + ' days of the year so many people open the site that it needs ' + N + ' machines. On the other ' + quiet + ' days one machine is enough.'),
          P('**Way 1:** the ' + shop.who + ' buys ' + N + ' machines, and they stand there all year, 365 days. **Way 2:** it moves to a firm in the cloud, and rents only the machines that it needs on each day.'),
          TABLE(['no.', 'after the move to the cloud'], four4.map(function (a, i) { return [String(i + 1), a[1].replace('FARM', shop.who)]; }), 'Four sentences about way 2')
        ],
        parts: [
          part('One machine for one day is a machine day. For how many machine days does the ' + shop.who + ' pay with way 1?', [[num('machine days', it.own, [[365, 'That is one machine.'], [N * D, 'Those are the busy days only. Do the machines go away afterwards?'], [it.days, 'That is for the machines that are needed. Which ones stand there?'], [365 + N, 'How many days does each machine stand there?']])]], { why: N + ' × 365 = ' + nf(it.own) + '.' }),
          part('And with way 2?', [[num('machine days', it.days, [[N * D, 'Those are the busy days. And the other days?'], [N * D + 365, 'On a busy day it is ' + N + ' machines altogether, not one more.'], [it.own, 'Does it rent all of them on a quiet day, too?'], [365 - D + N, 'How many days does it need ' + N + ' machines?'], [(N - 1) * D + 365 - D, 'How many machines run on a busy day?'], [quiet, 'Those are the quiet days only.']])]], { why: N + ' × ' + D + ' + ' + quiet + ' = ' + nf(it.days) + '.' }),
          part('A machine day costs the ' + shop.who + ' 1 if the machine is its own. A rented one costs ' + word + ' as much. What does way 2 cost in a year? And which way costs less?', [[
            num('way 2 costs', it.cost, [[it.days, 'The cost: that would be right if a rented day cost 1 as well.'], [it.own * it.times, 'The cost: that is for ' + N + ' rented machines all year.'], [it.own, 'The cost: that is way 1.'], [it.days + it.times, 'The cost: each of the rented days costs more.']]),
            pick('the cheaper one', ['way 1', 'way 2'], cheap ? 'way 2' : 'way 1', [[cheap ? 'way 1' : 'way 2', 'The cheaper one: put the two costs next to each other. With way 1, every machine day costs 1.']])
          ]], { why: it.times + ' × ' + nf(it.days) + ' = ' + nf(it.cost) + ', and way 1 costs ' + nf(it.own) + '.' }),
          part('Read the four sentences about way 2. Are they right or wrong?', [[judge[0], judge[1]], [judge[2], judge[3]]])
        ]
      };
    }
  });

  function typedOf(fields, it, what) { var f = fields.filter(function (f) { return what === 'name' ? SPELT[it.field].indexOf(f[0]) >= 0 : f[0] === it.field; })[0]; return '"' + f[0] + '": ' + (typeof f[1] === 'string' ? '"' + f[1] + '"' : f[1]); }
});
