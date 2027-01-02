/* The fresh questions of unit A3.3.1, SQL's languages: DDL, DML, DCL and TCL. Only the page of this unit loads this script: see "Fresh questions"
   in site/README.md. tools/fresh/a3_0301.py answers each question again: it builds the tables, and code/slips.py, the model that the unit's pages
   were made from, runs every statement on them. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, P = K.P, TABLE = K.TABLE, range = K.range;
  K.listings('A3.3.1', {}, {});

  function until(f) { var tries = 0, x; do { x = f(); tries += 1; if (tries > 60000) throw new Error('no question after 60,000 tries'); } while (!x); return x; }
  function total(a) { return a.reduce(function (x, y) { return x + y; }, 0); }
  function and(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function tick(t) { return '`' + t + '`'; }
  function copy(x) { return JSON.parse(JSON.stringify(x)); }
  function others(all, right) { return all.filter(function (x) { return x !== right; }); }
  function last(a) { return a[a.length - 1]; }
  function SQL(lines, cap) { var b = { t: 'code', lang: 'file', lines: lines }; if (cap) b.cap = cap; return b; }   // as what a file holds: on a phone a long line goes on in the next one, and its number stays
  function DB(t) { var b = { p: 'table' }, k; for (k in t) b[k] = t[k]; return { t: 'db', items: [b] }; }
  function value(v) { return typeof v === 'number' ? String(v) : "'" + v + "'"; }
  function tuple(row) { return '(' + row.map(value).join(', ') + ')'; }
  function rel(name, cols) { return tick(name + '(' + cols.join(', ') + ')'); }
  var LANGS = ['DDL', 'DML', 'DCL', 'TCL'];
  var OF = { CREATE: 'DDL', ALTER: 'DDL', RENAME: 'DDL', TRUNCATE: 'DDL', DROP: 'DDL', SELECT: 'DML', INSERT: 'DML', UPDATE: 'DML', DELETE: 'DML', GRANT: 'DCL', REVOKE: 'DCL', COMMIT: 'TCL', ROLLBACK: 'TCL' };
  var WORDS = Object.keys(OF);
  function place(k, item) { return k.order.indexOf(item); }          // which of the 60 it is for a learner: neighbours then get different scenes
  function firstWord(sql) { return sql.split(/[ ;]/)[0]; }

  // ---------- question 1: six wishes, six first words ----------
  // Each scene has a wish for every first word but RENAME, and two for ALTER. # is a number that changes. Beside the wish stands one way to write it
  var SCENES = [
    { say: 'A tool library lends tools to its members, as other libraries lend books.', rels: [['Tool', ['tool_no', 'kind', 'shelf']], ['Loan', ['loan_no', 'tool_no', 'due']], ['Member', ['member_no', 'street']]],
      SELECT: ['Which ladders do we have?', "SELECT tool_no FROM Tool WHERE kind = 'ladder';"],
      INSERT: ['Somebody has given us one more saw. Put it on the list, on shelf #b.', "INSERT INTO Tool VALUES (#a, 'saw', #b);"],
      UPDATE: ['Drill #a lies on shelf #b now.', 'UPDATE Tool SET shelf = #b WHERE tool_no = #a;'],
      DELETE: ['Ladder #a is broken. Take it off the list.', 'DELETE FROM Tool WHERE tool_no = #a;'],
      CREATE: ['Nobody writes down the repairs. From now on there should be a list of them.', 'CREATE TABLE Repair (tool_no INTEGER, day DATE, price INTEGER);'],
      ADD: ['How heavy is each tool? There is no place to write that down yet. Make one.', 'ALTER TABLE Tool ADD weight_kg INTEGER;'],
      CUT: ['The shelves are gone. So take the shelf out of the list, for every tool.', 'ALTER TABLE Tool DROP COLUMN shelf;'],
      DROP: ['The members are kept somewhere else now. Nobody needs their list here, not even empty.', 'DROP TABLE Member;'],
      TRUNCATE: ['The year is over. Empty the list of loans, and let its numbers begin at 1 again.', 'TRUNCATE TABLE Loan;'],
      GRANT: ['From today the login counter may look at the loans.', 'GRANT SELECT ON Loan TO counter;'],
      REVOKE: ['The login helper2 is not in use any more. It should not see the loans.', 'REVOKE SELECT ON Loan FROM helper2;'],
      COMMIT: ['I have read through all that I typed today. It is right, so it should count.', 'COMMIT;'],
      ROLLBACK: ['The last three lines that I typed are wrong. Go back to where the last COMMIT was.', 'ROLLBACK;'] },
    { say: 'A firm hires out pedal boats on a lake.', rels: [['Boat', ['boat_no', 'shape', 'seats']], ['Trip', ['trip_no', 'boat_no', 'minutes']], ['Jetty', ['jetty_no', 'side']]],
      SELECT: ['Which boats have #b seats?', 'SELECT boat_no FROM Boat WHERE seats = #b;'],
      INSERT: ['A new boat has come. It is a whale with #b seats.', "INSERT INTO Boat VALUES (#a, 'whale', #b);"],
      UPDATE: ['We have put one more seat into boat #a, so it has #b now.', 'UPDATE Boat SET seats = #b WHERE boat_no = #a;'],
      DELETE: ['Boat #a has sunk. It should not be on the list any more.', 'DELETE FROM Boat WHERE boat_no = #a;'],
      CREATE: ['We have life jackets now, and no list for them. Make one.', 'CREATE TABLE Jacket (jacket_no INTEGER, size CHAR(2));'],
      ADD: ['The list should also say what colour each boat has. So far it cannot.', 'ALTER TABLE Boat ADD colour VARCHAR(12);'],
      CUT: ['Every trip is #c minutes long now. The minutes can leave the list of trips.', 'ALTER TABLE Trip DROP COLUMN minutes;'],
      DROP: ['There is only one jetty left. We do not need a list of jetties any more, not even an empty one.', 'DROP TABLE Jetty;'],
      TRUNCATE: ['A new summer begins. No old trip stays on the list, and the first new one gets the number 1.', 'TRUNCATE TABLE Trip;'],
      GRANT: ['The login kiosk should be able to type in new trips.', 'GRANT INSERT ON Trip TO kiosk;'],
      REVOKE: ['It is autumn, and the kiosk is closed. Its login should not type in trips any more.', 'REVOKE INSERT ON Trip FROM kiosk;'],
      COMMIT: ['A storm is coming, and the power may fail. What I typed so far must not get lost.', 'COMMIT;'],
      ROLLBACK: ['I had the wrong day in front of me. Forget all that I typed since the last COMMIT.', 'ROLLBACK;'] },
    { say: 'A brass band lends horns to its players.', rels: [['Horn', ['horn_no', 'kind', 'made']], ['Concert', ['day', 'town']], ['Uniform', ['uniform_no', 'size']], ['Loan', ['loan_no', 'horn_no', 'player_no']]],
      SELECT: ['How many tubas are there?', "SELECT COUNT(*) FROM Horn WHERE kind = 'tuba';"],
      INSERT: ['We play one more concert, on #d May in the town of Sundal.', "INSERT INTO Concert VALUES ('2027-05-#d', 'Sundal');"],
      UPDATE: ['Horn #a is from 1962, and not from 1926.', 'UPDATE Horn SET made = 1962 WHERE horn_no = #a;'],
      DELETE: ['The concert of #d June will not take place.', "DELETE FROM Concert WHERE day = '2027-06-#d';"],
      CREATE: ['Our sheet music has no list at all. It should get one.', 'CREATE TABLE Music (music_no INTEGER, title VARCHAR(40));'],
      ADD: ['For each concert we have to know when the bus leaves. So far the list has only the day and the town.', 'ALTER TABLE Concert ADD bus TIME;'],
      CUT: ['Nobody is sure when our horns were made. Take the year out, for all of them.', 'ALTER TABLE Horn DROP COLUMN made;'],
      DROP: ['We have given the old uniforms away. Their list is of no use, not even empty.', 'DROP TABLE Uniform;'],
      TRUNCATE: ['The trial with the loans is over. Tomorrow the same list starts empty, with loan number 1.', 'TRUNCATE TABLE Loan;'],
      GRANT: ['The login conductor should be able to read the list of concerts.', 'GRANT SELECT ON Concert TO conductor;'],
      REVOKE: ['The login guest should no longer see who has which horn.', 'REVOKE SELECT ON Loan FROM guest;'],
      COMMIT: ['All the new dates are right. They should stay, whatever happens next.', 'COMMIT;'],
      ROLLBACK: ['Those were the dates of last year. Undo everything since the last COMMIT.', 'ROLLBACK;'] },
    { say: 'A waxworks shows famous people made of wax.', rels: [['Figure', ['figure_no', 'room', 'height_cm']], ['Repair', ['repair_no', 'figure_no', 'part']], ['Lamp', ['lamp_no', 'colour']]],
      SELECT: ['Which figures are taller than 1#c cm?', 'SELECT figure_no FROM Figure WHERE height_cm > 1#c;'],
      INSERT: ['The nose of figure #a has melted. Write it down as repair #b.', "INSERT INTO Repair VALUES (#b, #a, 'nose');"],
      UPDATE: ['Last night we carried figure #a into the room of the singers.', "UPDATE Figure SET room = 'singers' WHERE figure_no = #a;"],
      DELETE: ['Figure #a stood too close to a heater. There is nothing left of it, so take it off the list.', 'DELETE FROM Figure WHERE figure_no = #a;'],
      CREATE: ['Each figure has several costumes now. The costumes need a list of their own.', 'CREATE TABLE Costume (costume_no INTEGER, figure_no INTEGER, colour VARCHAR(12));'],
      ADD: ['The list does not say who made a figure. From now on it should, for each of them.', 'ALTER TABLE Figure ADD maker VARCHAR(30);'],
      CUT: ['Nobody asks how tall a figure is. That number can go, for all of them.', 'ALTER TABLE Figure DROP COLUMN height_cm;'],
      DROP: ['Another firm looks after the lamps now. We do not need a list of them, not even an empty one.', 'DROP TABLE Lamp;'],
      TRUNCATE: ['All repairs are done. Clear their list, and give the next repair the number 1.', 'TRUNCATE TABLE Repair;'],
      GRANT: ['The workshop has a login of its own now. It should be able to read the repairs.', 'GRANT SELECT ON Repair TO workshop;'],
      REVOKE: ['The login guard has changed rooms by mistake. From now on it should only read them.', 'REVOKE UPDATE ON Figure FROM guard;'],
      COMMIT: ['I have checked every new room. Now all these changes should count for good.', 'COMMIT;'],
      ROLLBACK: ['I have mixed up two rooms, in ten lines. It should be as it was at the last COMMIT.', 'ROLLBACK;'] },
    { say: 'A farm takes visitors for walks with its alpacas.', rels: [['Alpaca', ['alpaca_no', 'colour', 'age']], ['Walk', ['walk_no', 'day', 'guests']], ['Path', ['path_no', 'km']]],
      SELECT: ['How old is alpaca #a?', 'SELECT age FROM Alpaca WHERE alpaca_no = #a;'],
      INSERT: ['One more walk on #d March, please, for #b guests.', "INSERT INTO Walk VALUES (#a, '2027-03-#d', #b);"],
      UPDATE: ['It is the birthday of alpaca #a. It is #b years old now.', 'UPDATE Alpaca SET age = #b WHERE alpaca_no = #a;'],
      DELETE: ['There will be a storm on Saturday. Walk #a will not take place.', 'DELETE FROM Walk WHERE walk_no = #a;'],
      CREATE: ['We begin to sell wool, and nothing in the database has to do with wool yet.', 'CREATE TABLE Wool (wool_no INTEGER, colour VARCHAR(12), grams INTEGER);'],
      ADD: ['Some alpacas spit. For each one the list should say if it does, and there is no room for that yet.', 'ALTER TABLE Alpaca ADD spits CHAR(3);'],
      CUT: ['We do not count the guests any more. Their number can leave the list of walks altogether.', 'ALTER TABLE Walk DROP COLUMN guests;'],
      DROP: ['We only use one path now. The list of paths has no use, not even empty.', 'DROP TABLE Path;'],
      TRUNCATE: ['A new season begins. All old walks go, and the count of the walks starts at 1 again.', 'TRUNCATE TABLE Walk;'],
      GRANT: ['The login tourist_office may look at our walks from now on.', 'GRANT SELECT ON Walk TO tourist_office;'],
      REVOKE: ['The login tourist_office has typed in walks that do not exist. It may still read them, and no longer add any.', 'REVOKE INSERT ON Walk FROM tourist_office;'],
      COMMIT: ['That is the plan for March. From now on nobody should be able to take it back.', 'COMMIT;'],
      ROLLBACK: ['That was the plan for May, and we have March. Undo it all, up to the last COMMIT.', 'ROLLBACK;'] }
  ];
  // what leads from a wrong first word to the right one. _ stands for every other wrong word
  var LEADS = {
    SELECT: { _: 'does anything in the database have to change for this wish?' },
    INSERT: { CREATE: 'is a whole table missing, or a row in one that is there?', ALTER: 'does every row get something, or does one more row come in?', UPDATE: 'does this row stand in the table already?', SELECT: 'is it enough to look?', _: 'what is there afterwards that was not there before?' },
    UPDATE: { INSERT: 'is this a new row, or one that is there already?', DELETE: 'should the row go, or say something else?', ALTER: 'does every row get another shape, or one cell another value?', SELECT: 'is it enough to look?', _: 'which cell does not say the truth any more?' },
    DELETE: { DROP: 'what would happen to all the other rows?', TRUNCATE: 'what would happen to all the other rows?', ALTER: 'is it a row or a column that has to go?', UPDATE: 'should the row stay, with another value in it?', REVOKE: 'that takes away a right. What has to go here?', ROLLBACK: 'that takes back what was typed last. Was this row typed just now?', _: 'what has to happen to one row?' },
    CREATE: { INSERT: 'is there a table to write a row in?', ALTER: 'does this belong into a table that is there already?', _: 'what does the database not have yet?' },
    ADD: { INSERT: 'one more row, or one more value in every row?', CREATE: 'is a whole table missing?', UPDATE: 'is there a place for this value yet?', _: 'what should every row get?' },
    CUT: { DELETE: 'is it a row or a column that has to go?', DROP: 'does the whole table go, or a part of each row?', TRUNCATE: 'do the rows go, or a part of each row?', UPDATE: 'would the place still be there afterwards?', _: 'what should every row lose?' },
    DROP: { DELETE: 'what would still be there afterwards?', TRUNCATE: 'what would still be there afterwards?', ALTER: 'does any part of the table stay?', REVOKE: 'that takes away a right. What has to go here?', _: 'what should not be there any more?' },
    TRUNCATE: { DELETE: 'which number would the next row get?', DROP: 'is the table still needed?', _: 'what has to go, and what has to stay?' },
    GRANT: { REVOKE: 'does this login get something, or does it lose something?', _: 'is this about the data, or about what a login may do?' },
    REVOKE: { GRANT: 'does this login get something, or does it lose something?', ROLLBACK: 'that takes back what was typed. What is taken back here?', _: 'is this about the data, or about what a login may do?' },
    COMMIT: { ROLLBACK: 'should the changes stay or go?', _: 'everything is typed already. What is still missing?' },
    ROLLBACK: { COMMIT: 'should the changes stay or go?', REVOKE: 'that takes back a right. What is taken back here?', DELETE: 'would that undo a row that was changed?', _: 'everything is typed already. What should happen to it?' }
  };
  // two wishes that take something away, two that bring something, and two others. No first word comes twice, and nobody wants to keep and undo at once
  var AWAY = ['DELETE', 'CUT', 'DROP', 'REVOKE', 'ROLLBACK'], BRING = ['INSERT', 'ADD', 'CREATE', 'GRANT'], REST = ['UPDATE', 'SELECT', 'COMMIT', 'TRUNCATE'];
  function pairs(a) { var out = []; a.forEach(function (x, i) { a.slice(i + 1).forEach(function (y) { out.push([x, y]); }); }); return out; }
  var WISHES = (function () {
    var all = [], used = {}, done = {}, out = [];
    pairs(AWAY).forEach(function (a) { pairs(BRING).forEach(function (b) { pairs(REST).forEach(function (c) {
      var set = a.concat(b, c), clash = function (x, y) { return set.indexOf(x) >= 0 && set.indexOf(y) >= 0; };
      if (!clash('ADD', 'CUT') && !clash('COMMIT', 'ROLLBACK')) all.push(set);
    }); }); });
    range(0, 60).forEach(function (i) {                                 // each wish about as often as the others in its group, and no set twice
      var best = null, least = Infinity;
      all.forEach(function (set, j) {
        var cost = total(set.map(function (x) { var n = used[x] || 0, here = used[x + i % SCENES.length] || 0; return n * n + 3 * here * here; })) + ((j * 37 + i * 11) % 101) / 200;
        if (!done[j] && cost < least) { least = cost; best = j; }
      });
      done[best] = true;
      all[best].forEach(function (x) { used[x] = (used[x] || 0) + 1; used[x + i % SCENES.length] = (used[x + i % SCENES.length] || 0) + 1; });
      out.push(all[best]);
    });
    return out;
  })();
  kind('A3.3.1', {
    id: 'word', q: 1, land: 1, form: 'Translate', tag: 'from a wish to its first word', keeps: 'one small database', list: range(0, 60),
    make: function (r, item) {
      var at = place(this, item), s = SCENES[at % SCENES.length], set = r.shuffle(WISHES[at]);
      var mine = set.map(function (x) {
        var n = { a: r.int(21, 89), b: r.int(3, 9), c: r.int(45, 89), d: r.int(11, 28) };
        var fill = function (t) { return t.replace(/#([abcd])/g, function (m, k) { return String(n[k]); }); };
        return { x: x, say: fill(s[x][0]), sql: fill(s[x][1]), word: firstWord(s[x][1]) };
      });
      var mark = function (i) {
        var w = mine[i], L = 'ABCDEF'.charAt(i), lead = LEADS[w.x];
        return [
          pick(L + ': first word', WORDS, w.word, others(WORDS, w.word).map(function (x) { return [x, L + ': ' + (lead[x] || lead._)]; })),
          pick(L + ': language', LANGS, OF[w.word], others(LANGS, OF[w.word]).map(function (x) { return [x, L + ', language: in which line of the table of the four languages does your first word stand?']; }))
        ];
      };
      return {
        spec: { scene: at % SCENES.length, wishes: mine.map(function (w) { return w.say; }), does: mine.map(function (w) { return w.sql; }) },
        stem: [P(s.say + ' Its tables are ' + and(s.rels.map(function (x) { return rel(x[0], x[1]); })) + '.'), TABLE(['', 'who wants what'], mine.map(function (w, i) { return ['ABCDEF'.charAt(i), '“' + w.say + '”']; }), 'Six wishes')],
        parts: [part('With which word does the statement for each wish begin, and to which language does it belong?', [mark(0).concat(mark(1)), mark(2).concat(mark(3)), mark(4).concat(mark(5))],
          { rule: 'One mark for A and B, one for C and D, and one for E and F.', show: [TABLE(['wish', 'one way to write it'], mine.map(function (w, i) { return ['ABCDEF'.charAt(i), tick(w.sql)]; }))] })]
      };
    }
  });

  // ---------- small databases for the questions 2 and 3 ----------
  // In each, the first table is shown with its rows: a number, a sort in words, and one more number. Two others are only counted. Then a table
  // that could be made, with two rows for it, and a column that could be added, with values for it
  var WORLDS = [
    { say: 'A tool library lends tools to its members, as other libraries lend books.', name: 'Tool', cols: ['tool_no', 'kind', 'shelf'], sorts: ['drill', 'saw', 'ladder', 'sander'], lo: 1, hi: 9, other: [['Member', ['member_no', 'street']], ['Opening', ['day', 'opens', 'closes']]],
      made: ['Repair', [['tool_no', 'INTEGER'], ['fault', 'VARCHAR(20)'], ['price', 'INTEGER']], [[41, 'blade', 12], [44, 'cable', 9]]], add: ['weight_kg', 'INTEGER', [2, 3, 5, 8]] },
    { say: 'A firm hires out pedal boats on a lake.', name: 'Boat', cols: ['boat_no', 'shape', 'seats'], sorts: ['swan', 'duck', 'whale', 'car'], lo: 2, hi: 6, other: [['Jetty', ['jetty_no', 'side']], ['Price', ['minutes', 'adults', 'children']]],
      made: ['Jacket', [['jacket_no', 'INTEGER'], ['size', 'CHAR(2)']], [[1, 'S'], [2, 'L']]], add: ['colour', 'VARCHAR(12)', ['white', 'red', 'blue']] },
    { say: 'A brass band lends horns to its players.', name: 'Horn', cols: ['horn_no', 'kind', 'made'], sorts: ['tuba', 'trombone', 'cornet', 'euphonium'], lo: 1950, hi: 2019, other: [['Player', ['player_no', 'part']], ['Concert', ['day', 'town', 'starts']]],
      made: ['Mute', [['mute_no', 'INTEGER'], ['kind', 'VARCHAR(10)'], ['metal', 'VARCHAR(10)']], [[1, 'cup', 'copper'], [2, 'straight', 'brass']]], add: ['weight_kg', 'INTEGER', [2, 3, 9]] },
    { say: 'A park tells its flamingos apart by the numbers on their rings.', name: 'Flamingo', cols: ['ring_no', 'pond', 'hatched'], sorts: ['north', 'south', 'island', 'reeds'], lo: 1990, hi: 2025, other: [['Keeper', ['keeper_no', 'phone']], ['Feed', ['day', 'kind', 'kilos']]],
      made: ['Visit', [['ring_no', 'INTEGER'], ['day', 'DATE'], ['reason', 'VARCHAR(20)']], [[17, '2027-01-04', 'left leg'], [23, '2027-01-08', 'new ring']]], add: ['height_cm', 'INTEGER', [118, 127, 131]] },
    { say: 'A team draws pictures of light in the night sky with small drones.', name: 'Drone', cols: ['drone_no', 'light', 'flights'], sorts: ['red', 'green', 'white', 'blue'], lo: 0, hi: 90, other: [['Picture', ['picture_no', 'title']], ['Evening', ['day', 'town', 'starts', 'wind']]],
      made: ['Fault', [['drone_no', 'INTEGER'], ['day', 'DATE']], [[12, '2027-01-02'], [19, '2027-01-03']]], add: ['battery', 'VARCHAR(8)', ['new', 'old']] },
    { say: 'A waxworks writes down which wax figure stands in which room.', name: 'Figure', cols: ['figure_no', 'room', 'height_cm'], sorts: ['kings', 'singers', 'sport', 'space'], lo: 148, hi: 205, other: [['Lamp', ['lamp_no', 'colour']], ['Guide', ['guide_no', 'speaks', 'phone']]],
      made: ['Costume', [['costume_no', 'INTEGER'], ['figure_no', 'INTEGER'], ['colour', 'VARCHAR(12)']], [[1, 31, 'gold'], [2, 36, 'black']]], add: ['made_in', 'INTEGER', [1998, 2011, 2024]] },
    { say: 'A farm takes visitors for walks with its alpacas.', name: 'Alpaca', cols: ['alpaca_no', 'colour', 'age'], sorts: ['white', 'brown', 'black', 'grey'], lo: 2, hi: 17, other: [['Path', ['path_no', 'km']], ['Walk', ['day', 'starts', 'guests']]],
      made: ['Wool', [['alpaca_no', 'INTEGER'], ['day', 'DATE'], ['grams', 'INTEGER']], [[3, '2027-05-02', 2100], [8, '2027-05-02', 1850]]], add: ['spits', 'CHAR(3)', ['yes', 'no']] },
    { say: 'A rope course in a forest lends helmets to its visitors.', name: 'Helmet', cols: ['helmet_no', 'size', 'bought'], sorts: ['S', 'M', 'L', 'XL'], lo: 2016, hi: 2026, other: [['Bridge', ['bridge_no', 'metres']], ['Season', ['year', 'opens', 'closes']]],
      made: ['Glove', [['glove_no', 'INTEGER'], ['size', 'CHAR(2)'], ['bought', 'INTEGER'], ['side', 'CHAR(5)']], [[1, 'M', 2026, 'left'], [2, 'M', 2026, 'right']]], add: ['colour', 'VARCHAR(12)', ['red', 'green', 'white']] }
  ];
  // The rows of the first table. Each sort that stands in it is there once at least
  function rowsOf(w, r, n) { var no = r.int(11, 40); return range(0, n).map(function () { no += r.int(1, 3); return [no, r.pick(w.sorts), r.int(w.lo, w.hi)]; }); }
  function count(rows, x) { return rows.filter(function (row) { return row[1] === x; }).length; }
  function shown(w, rows, more) { return DB({ name: w.name, sub: rows.length + ' rows', cols: ['_' + w.cols[0], w.cols[1], w.cols[2]], rows: copy(rows) }); }

  // ---------- question 2: five slips, and three numbers after each ----------
  // s is the database: each table by its name, with its columns and its rows, or only how many rows it has
  function size(t) { return t.rows ? t.rows.length : t.n; }
  function three(s) { var k = Object.keys(s); return [k.length, total(k.map(function (x) { return s[x].cols.length; })), total(k.map(function (x) { return size(s[x]); }))]; }
  // Each slip gives its statement, says what it touches, changes s, and has the numbers that a wrong idea leads to, each with its hint: tables, columns, rows.
  // b holds the three numbers before the slip
  var SLIPS = {
    insert: function (c, k) {
      var t = c.s[c.w.name], no = Math.max.apply(null, t.rows.map(function (x) { return x[0]; })), wide = t.cols.length, b = three(c.s);
      var rows = range(0, k).map(function () { no += 1; return t.cols.map(function (col) { var i = c.w.cols.indexOf(col); return i === 0 ? no : i === 1 ? c.r.pick(c.w.sorts) : i === 2 ? c.r.int(c.w.lo, c.w.hi) : c.r.pick(c.w.add[2]); }); });
      t.rows = t.rows.concat(rows);
      return { sql: 'INSERT INTO ' + c.w.name + ' VALUES ' + rows.map(tuple).join(', ') + ';', does: k === 1 ? 'one row more' : k + ' rows more', traps: rowsIn(b, k, wide) };
    },
    fill: function (c, k) {
      var m = c.w.made, t = c.s[m[0]], rows = m[2].slice(0, k), b = three(c.s);
      t.n += k;
      return { sql: 'INSERT INTO ' + m[0] + ' VALUES ' + rows.map(tuple).join(', ') + ';', does: k === 1 ? 'one row more' : k + ' rows more', traps: rowsIn(b, k, t.cols.length) };
    },
    pick: function (c) {                                                // DELETE with a WHERE, on the table that is shown
      var t = c.s[c.w.name], b = three(c.s), n = t.rows.length, x = c.r.pick(c.w.sorts.filter(function (v) { var m = count(t.rows, v); return m >= 2 && m <= n - 2; })), m = count(t.rows, x), first = count(c.rows, x);
      t.rows = t.rows.filter(function (row) { return row[1] !== x; });
      return { sql: 'DELETE FROM ' + c.w.name + ' WHERE ' + c.w.cols[1] + ' = ' + value(x) + ';', does: m + ' rows fewer', traps: [
        [[b[0] - 1, 'does the table go, or something in it?']], [[b[1] - t.cols.length, 'does the table lose its columns?'], [b[1] - 1, 'does the table lose a column?']],
        [[b[2] - first, 'look at the rows that came in with an earlier slip as well.'], [b[2] - 1, 'how many rows does WHERE pick?'], [b[2] - n, 'which rows does WHERE pick?'], [b[2], 'what does DELETE take away?']]] };
    },
    empty: function (c) {                                               // DELETE without a WHERE, on another table
      var name = c.free.pop(), t = c.s[name], b = three(c.s), n = t.n;
      t.n = 0;
      return { sql: 'DELETE FROM ' + name + ';', does: n + ' rows fewer, and the table stays', traps: gone(b, t.cols.length, n, 'does the table go, or what stands in it?', 'does an empty table still have its columns?', 'is there a WHERE that picks only some of the rows?') };
    },
    truncate: function (c) {
      var name = c.free.pop(), t = c.s[name], b = three(c.s), n = t.n;
      t.n = 0;
      return { sql: 'TRUNCATE TABLE ' + name + ';', does: n + ' rows fewer, and the table is there again', traps: gone(b, t.cols.length, n, 'is there a table with this name afterwards?', 'does an empty table still have its columns?', 'which rows does TRUNCATE leave?') };
    },
    drop: function (c) {
      var name = c.free.pop(), t = c.s[name], b = three(c.s), wide = t.cols.length, n = t.n;
      delete c.s[name];
      return { sql: 'DROP TABLE ' + name + ';', does: 'one table fewer, with its ' + wide + ' columns and its ' + n + ' rows', traps: [
        [[b[0], 'what does DROP do with the table?']], [[b[1], 'where are the columns of a table that is gone?'], [b[1] - 1, 'how many columns did this table have?']],
        [[b[2], 'where are the rows of a table that is gone?'], [b[2] - 1, 'how many rows did this table have?'], [b[2] - wide, 'those are its columns. How many rows did it have?']]] };
    },
    create: function (c) {
      var m = c.w.made, wide = m[1].length, b = three(c.s);
      c.s[m[0]] = { cols: m[1].map(function (x) { return x[0]; }), n: 0 };
      return { sql: 'CREATE TABLE ' + m[0] + ' (' + m[1].map(function (x) { return x.join(' '); }).join(', ') + ');', does: 'one table more, with ' + wide + ' columns and no rows', traps: [
        [[b[0], 'what does CREATE TABLE do?']], [[b[1], 'does the new table have columns?'], [b[1] + 1, 'how many columns does the new table have?']],
        [[b[2] + 1, 'what stands in a table that has just been made?'], [b[2] + wide, 'those are columns. What stands in a table that has just been made?']]] };
    },
    add: function (c) {
      var t = c.s[c.w.name], b = three(c.s);
      t.cols = t.cols.concat([c.w.add[0]]); t.rows = t.rows.map(function (row) { return row.concat(['']); });
      return { sql: 'ALTER TABLE ' + c.w.name + ' ADD ' + c.w.add[0] + ' ' + c.w.add[1] + ';', does: 'one column more', traps: [
        [[b[0] + 1, 'is there a new table?']], [[b[1], 'what does ADD bring?'], [b[1] + t.rows.length, 'every row gets a cell. How many columns are that?']],
        [[b[2] + 1, 'has a new row come in?'], [b[2] + t.rows.length, 'every row gets one cell more. Do they become more rows?']]] };
    },
    cut: function (c) {
      var t = c.s[c.w.name], b = three(c.s), at = t.cols.indexOf(c.w.cols[2]), wide = t.cols.length;
      t.cols = t.cols.filter(function (x, i) { return i !== at; }); t.rows = t.rows.map(function (row) { return row.filter(function (x, i) { return i !== at; }); });
      return { sql: 'ALTER TABLE ' + c.w.name + ' DROP COLUMN ' + c.w.cols[2] + ';', does: 'one column fewer', traps: [
        [[b[0] - 1, 'does the table go, or a part of it?']], [[b[1], 'what does DROP COLUMN take away?'], [b[1] - wide, 'how many of its columns does the table lose?']],
        [[b[2] - t.rows.length, 'every row loses a cell. Does the row go?'], [b[2] - 1, 'every row loses a cell. Does a row go?']]] };
    },
    update: function (c) {
      var t = c.s[c.w.name], b = three(c.s), x = c.r.pick(c.w.sorts.filter(function (v) { return count(t.rows, v) >= 1; })), m = count(t.rows, x), v = c.r.int(c.w.lo, c.w.hi);
      return { sql: 'UPDATE ' + c.w.name + ' SET ' + c.w.cols[2] + ' = ' + v + ' WHERE ' + c.w.cols[1] + ' = ' + value(x) + ';', does: 'other values, and none of the three numbers', traps: [
        [[b[0] + 1, 'has a table come or gone?']], [[b[1] + 1, 'is there a new column, or a new value in one that is there?']],
        [[b[2] + m, 'are these new rows, or rows that are there already?'], [b[2] - m, 'does a row go when its value changes?'], [b[2] + 1, 'has a new row come in?']]] };
    },
    select: function (c) {
      var t = c.s[c.w.name], b = three(c.s), x = c.r.pick(c.w.sorts.filter(function (v) { return count(t.rows, v) >= 1; })), m = count(t.rows, x);
      return { sql: 'SELECT ' + c.w.cols[0] + ' FROM ' + c.w.name + ' WHERE ' + c.w.cols[1] + ' = ' + value(x) + ';', does: 'nothing: it only shows', traps: [
        [[b[0] + 1, 'does the database keep what it has shown?']], [[b[1] + 1, 'does the database keep what it has shown?'], [b[1] - 1, 'does a column go when somebody looks at it?'], [b[1] - 2, 'do the columns go that are not shown?']],
        [[b[2] - m, 'do rows go when somebody looks at them?'], [b[2] + m, 'does the database keep what it has shown?']]] };
    },
    grant: function (c) {
      var b = three(c.s);
      return { sql: 'GRANT SELECT ON ' + c.w.name + ' TO office;', does: 'a right, and none of the three numbers', traps: [
        [[b[0] + 1, 'does a right stand in one of these tables?']], [[b[1] + 1, 'does a right stand in one of these tables?']], [[b[2] + 1, 'does a right stand in one of these tables?'], [b[2] - 1, 'does a right take anything out of a table?']]] };
    }
  };
  function rowsIn(b, k, wide) {
    return [[[b[0] + 1, 'does INSERT make a table?']], [[b[1] + wide, 'do the values bring columns with them?'], [b[1] + k, 'does a new row bring a new column?']],
      [[b[2] + k * wide, 'how many rows does one bracket make?'], k > 1 ? [b[2] + 1, 'how many brackets stand behind VALUES?'] : null, [b[2] + wide, 'how many rows does one bracket make?'], [b[2], 'what does INSERT bring?']]];
  }
  function gone(b, wide, n, a, c, d) { return [[[b[0] - 1, a]], [[b[1] - wide, c]], [[b[2] - 1, d], [b[2], 'what stands in this table afterwards?'], [b[2] - n - 1, 'how many rows did the table have?']]]; }
  // 12 rows of five slips. Every row has an INSERT and two or three that change a shape, and most have one that moves none of the three numbers
  var ROUNDS = [
    ['create', 'insert2', 'update', 'pick', 'drop'], ['insert1', 'add', 'select', 'empty', 'create'], ['drop', 'insert3', 'grant', 'pick', 'add'], ['update', 'truncate', 'add', 'insert2', 'create'],
    ['pick', 'create', 'fill1', 'cut', 'select'], ['add', 'pick', 'insert2', 'drop', 'update'], ['select', 'insert3', 'cut', 'truncate', 'create'], ['create', 'pick', 'fill2', 'grant', 'add'],
    ['truncate', 'update', 'create', 'insert1', 'drop'], ['insert2', 'drop', 'select', 'add', 'pick'], ['cut', 'insert1', 'create', 'grant', 'empty'], ['grant', 'create', 'pick', 'insert3', 'truncate']
  ];
  kind('A3.3.1', {
    id: 'three', q: 2, land: 1, form: 'Trace', tag: 'the slips', keeps: 'tables, columns and rows', list: range(0, 60),
    make: function (r, item) {
      var w = WORLDS[place(this, item) % 8], round = ROUNDS[item % 12];
      var q = until(function () {
        var rows = rowsOf(w, r, r.int(6, 9)), s = {}, c = { w: w, r: r, s: s, rows: rows, free: r.shuffle(w.other.map(function (o) { return o[0]; })) };
        if (!w.sorts.some(function (x) { var m = count(rows, x); return m >= 2 && m <= rows.length - 3; })) return null;
        s[w.name] = { cols: w.cols.slice(), rows: copy(rows) };
        w.other.forEach(function (o) { s[o[0]] = { cols: o[1], n: r.int(5, 38) }; });
        var begin = copy(s), from = three(s), steps = [], ok = round.every(function (x) {
          var k = Number(/\d?$/.exec(x)[0]), name = x.replace(/\d$/, ''), t = s[w.name];
          if (name === 'pick' && !w.sorts.some(function (v) { var m = count(t.rows, v); return m >= 2 && m <= t.rows.length - 2; })) return false;
          var step = SLIPS[name](c, k);
          step.now = three(s);
          steps.push(step);
          return true;
        });
        return ok ? { rows: rows, begin: begin, from: from, steps: steps } : null;
      });
      var WHAT = ['tables', 'columns', 'rows'];
      var three3 = function (i) {
        return WHAT.map(function (what, j) {
          var lead = 'Slip ' + (i + 1) + ', ' + what + ': ', right = q.steps[i].now[j], before = i ? q.steps[i - 1].now[j] : q.from[j];
          var wrong = q.steps[i].traps[j].filter(Boolean).map(function (t) { return [t[0], lead + t[1]]; });
          if (i && q.from[j] !== before) wrong.push([q.from[j], lead + 'start from the numbers after slip ' + i + '.']);
          return num((i + 1) + ': ' + what, right, wrong.filter(function (t) { return t[0] >= 0; }));
        });
      };
      return {
        spec: { tables: Object.keys(q.begin).map(function (name) { var t = q.begin[name]; return [name, t.cols, t.rows || t.n]; }), slips: q.steps.map(function (x) { return x.sql; }) },
        stem: [
          P(w.say + ' This is its database: ' + q.from[0] + ' tables, ' + q.from[1] + ' columns, ' + q.from[2] + ' rows.'),
          TABLE(['table', 'rows'], Object.keys(q.begin).map(function (name) { return [rel(name, q.begin[name].cols), String(size(q.begin[name]))]; })),
          shown(w, q.rows),
          SQL(q.steps.map(function (x) { return x.sql; }), 'Five slips, one after the other')
        ],
        parts: [part('How many tables, columns and rows does the database have after each slip? Count all tables, all their columns and all their rows.', [three3(0), three3(1).concat(three3(2)), three3(3), three3(4)], {
          rule: 'One mark for slip 1, one for slips 2 and 3, one for slip 4, and one for slip 5.',
          show: [TABLE(['slip', 'tables', 'columns', 'rows', 'what changes'], [['0'].concat(q.from.map(String), ['the start'])].concat(q.steps.map(function (x, i) { return [String(i + 1)].concat(x.now.map(String), [x.does]); })))]
        })]
      };
    }
  });

  // ---------- question 3: COMMIT and ROLLBACK among the changes ----------
  // i and j bring one row and two, d takes some away, C is COMMIT and R is ROLLBACK. Then the three lines that the question asks for.
  // In the first four the last line finds nothing to take back, in the next four it takes something back, and in the last four it is no ROLLBACK
  var TIMES = [
    ['diCjRdCR', 2, 5, 8], ['iCdRjiCR', 3, 4, 8], ['dCijRdCR', 4, 5, 8], ['jRdiCdCR', 2, 4, 8],
    ['dCidRjdR', 4, 5, 8], ['idCRjdiR', 4, 6, 8], ['djRiCdiR', 2, 5, 8], ['jCidRdiR', 4, 5, 8],
    ['idRdCjRi', 3, 7, 8], ['dRjCdiRd', 2, 7, 8], ['CdiRjdCi', 4, 6, 8], ['iCdRjCdC', 4, 5, 8]
  ];
  kind('A3.3.1', {
    id: 'moment', q: 3, land: 2, form: 'Predict', tag: 'where COMMIT stands', keeps: 'one line, one change', list: range(0, 60),
    make: function (r, item) {
      var w = WORLDS[(place(this, item) * 3 + 1) % 8], time = TIMES[item % 12], code = time[0].split(''), asks = time.slice(1), n = 0;
      var q = until(function () {
        var rows = rowsOf(w, r, r.int(6, 9)), now = copy(rows), saved = copy(rows), no = last(rows)[0], lines = [], after = [], from = [], ok = true;
        var mark = 0, undone = [], since = [];                          // since: the lines with changes after the last COMMIT or ROLLBACK
        code.forEach(function (x, i) {
          if (!ok) return;
          if (x === 'C') { saved = copy(now); lines.push('COMMIT;'); undone.push(null); since = []; }
          else if (x === 'R') { from[i] = now.length; now = copy(saved); lines.push('ROLLBACK;'); undone.push(since); since = []; }
          else {
            if (x === 'd') {
              var fit = w.sorts.filter(function (v) { var m = count(now, v); return m >= 1 && m <= now.length - 2; }), v;
              if (!fit.length) { ok = false; return; }
              v = r.pick(fit); now = now.filter(function (row) { return row[1] !== v; });
              lines.push('DELETE FROM ' + w.name + ' WHERE ' + w.cols[1] + ' = ' + value(v) + ';');
            } else {
              var add = range(0, x === 'i' ? 1 : 2).map(function () { no += 1; return [no, r.pick(w.sorts), r.int(w.lo, w.hi)]; });
              now = now.concat(add);
              lines.push('INSERT INTO ' + w.name + ' VALUES ' + add.map(tuple).join(', ') + ';');
            }
            undone.push(null); since = since.concat([i]);
          }
          after.push(now.length);
        });
        if (!ok) return null;
        // every ROLLBACK that takes something back moves the number, and the three answers are not all the same
        if (code.some(function (x, i) { return x === 'R' && undone[i].length && from[i] === after[i]; })) return null;
        if (asks[0] && after[asks[0] - 1] === after[asks[1] - 1] && after[asks[1] - 1] === after[asks[2] - 1]) return null;
        return { rows: rows, lines: lines, after: after, undone: undone };
      });
      n = q.rows.length;
      var at = function (i) { return i < 0 ? n : q.after[i]; };         // the rows after line i, counted from 0
      var blank = function (line) {
        var i = line - 1, x = code[i], lead = 'After line ' + line + ': ', right = at(i), wrong = [], back = i - 1, seen = 0;
        if (x === 'R' && q.undone[i].length) {
          wrong.push([at(i - 1), 'what does ROLLBACK do with the lines before it?'], [at(i - 2), 'that takes back one line only. How far back does ROLLBACK go?'], [n, 'where does ROLLBACK stop on its way back?'], [n - 1, 'where does ROLLBACK stop on its way back?']);
        } else if (x === 'R') {
          while (back >= 0 && code[back] !== 'C') back -= 1;
          wrong.push([at(back - 1), 'what has line ' + (back + 1) + ' done for the change before it?'], [at(back - 2), 'what has line ' + (back + 1) + ' done for the changes before it?'], [n, 'where does ROLLBACK stop on its way back?']);
        } else if (x === 'C') {
          wrong.push([at(i - 2), 'does COMMIT take anything back?'], [n, 'does COMMIT take anything back?'], [right + 1, 'does COMMIT bring a row?']);
        } else {
          wrong.push([at(i - 1), 'what does this line do?']);
          if (x === 'j') wrong.push([at(i - 1) + 1, 'how many brackets stand behind VALUES?']);
          if (x === 'd') wrong.push([at(i - 1) - 1, 'how many rows does WHERE pick at this moment?'], [at(i - 1) - count(q.rows, (/= '(.*)'/.exec(q.lines[i]) || [])[1]), 'which rows are there at this moment?']);
          range(0, i).forEach(function (k) { if (code[k] === 'R' && q.undone[k].length) seen += at(k - 1) - at(k); });
          if (seen) wrong.push([right + seen, 'what has ROLLBACK taken back before this line?']);
        }
        wrong.push([right + 1, 'count once more, line by line.'], [right - 1, 'count once more, line by line.']);
        return num('after line ' + line, right, wrong.filter(function (t) { return t[0] >= 0; }).map(function (t) { return [t[0], lead + t[1]]; }));
      };
      var why = range(0, 8).filter(function (i) { return code[i] === 'R'; }).map(function (i) {
        var u = q.undone[i].map(function (k) { return k + 1; });
        return 'Line ' + (i + 1) + (u.length ? ' takes back line' + (u.length > 1 ? 's ' : ' ') + and(u) + '.' : ' finds nothing to take back.');
      }).join(' ');
      return {
        spec: { table: w.name, cols: w.cols, rows: q.rows, lines: q.lines, asks: asks },
        stem: [P(w.say + ' This is its table ' + tick(w.name) + '. All its rows count for good.'), shown(w, q.rows), P('Then these lines come in, and every one of them works.'), SQL(q.lines)],
        parts: [part('How many rows does ' + tick(w.name) + ' have after each of these lines?', asks.map(function (line) { return [blank(line)]; }), {
          show: [TABLE(['line'].concat(range(1, 9).map(String)), [['rows'].concat(q.after.map(String))])], why: why })]
      };
    }
  });

  // ---------- question 4: the friend's trial, and the line that the gecko changed ----------
  // Of the 60, TRUNCATE stands where a DELETE stood in 20, COMMIT where ROLLBACK stood in 20, and the WHERE is gone in 20
  var HOW = ['takes line 2 back, so all is as before', 'is too late: line 2 counted at once', 'makes line 2 count for good', 'takes back line 3, but not line 2'];
  kind('A3.3.1', {
    id: 'trial', q: 4, land: 2, form: 'Sabo', tag: 'a trial run at noon', keeps: 'one table, and three looks at it', bug: true, list: range(0, 60),
    make: function (r, item) {
      var w = WORLDS[(place(this, item) * 5 + 2) % 8], bug = ['truncate', 'commit', 'where'][item % 3];
      var rows = until(function () { var a = rowsOf(w, r, r.int(6, 9)); return w.sorts.some(function (v) { var m = count(a, v); return m >= 2 && m <= a.length - 2; }) && a; });
      var n = rows.length, x = r.pick(w.sorts.filter(function (v) { var m = count(rows, v); return m >= 2 && m <= n - 2; })), m = count(rows, x), T = w.name, col = w.cols[1];
      var look = 'SELECT * FROM ' + T + ';', all = 'DELETE FROM ' + T, some = all + ' WHERE ' + col + ' = ' + value(x);
      var lines = [look, bug === 'truncate' ? 'TRUNCATE TABLE ' + T + ';' : bug === 'where' ? all + ';' : some + ';', look, bug === 'commit' ? 'COMMIT;' : 'ROLLBACK;', look];
      var see = bug === 'commit' ? [n, n - m, n - m] : bug === 'truncate' ? [n, 0, 0] : [n, 0, n], line = bug === 'commit' ? 4 : 2;
      var was = bug === 'commit' ? 'ROLLBACK' : bug === 'where' ? some : all, form = function (t) { return [t + ';', t]; }, quoted = function (t) { return form(t).concat(form(t.replace(/'/g, '"'))); };
      var typed = K.words('line ' + line + ' was', bug === 'where' ? quoted(was) : form(was), [].concat.apply([], [
        bug === 'commit' ? [['COMMIT', 'The line: that is how the gecko left it.'], ['REVOKE', 'The line: that takes back a right.'], ['SELECT * FROM ' + T, 'The line: what takes a change back?'], ['INSERT INTO ' + T, 'The line: must every row be typed again?']] :
          [['TRUNCATE TABLE ' + T, 'The line: ' + (bug === 'truncate' ? 'that is how the gecko left it.' : 'which rows should go?')], ['DROP TABLE ' + T, 'The line: what would line 3 find then?'], ['DELETE * FROM ' + T, 'The line: DELETE takes whole rows, so it needs no star.'], ['DELETE ' + T, 'The line: one small word is missing before the name of the table.'],
            ['DELETE TABLE ' + T, 'The line: should the table go, or what stands in it?']].concat(bug === 'where' ? [[all, 'The line: that is how the gecko left it.'], ['DELETE FROM ' + T + ' WHERE ' + x, 'The line: in which column does this word stand?']] : [[some, 'The line: should some rows go, or all of them?']])
      ].map(function (l) { return l.reduce(function (o, t) { return o.concat([[t[0] + ';', t[1]], [t[0], t[1]]]); }, []); })), was + ';');
      typed.l = 'the line was';
      typed.w = 'wide';
      var right = bug === 'truncate' ? HOW[1] : bug === 'commit' ? HOW[2] : HOW[0];
      var wish = bug === 'truncate' ? 'empties the table' : 'takes out every row with ' + tick(col + ' = ' + value(x));
      var LINE = { 1: 'looking does no harm.', 3: 'looking does no harm.', 5: 'looking does no harm.' };
      LINE[line === 2 ? 4 : 2] = bug === 'truncate' ? 'ROLLBACK is the right word for taking something back. Which line does it not take back?' : bug === 'where' ? 'does line 5 show every row again?' : 'does line 3 show what the friend wanted to see?';
      return {
        spec: { table: T, cols: w.cols, rows: rows, lines: lines, wish: wish, options: HOW },
        stem: [P(w.say + ' A friend has written a trial for its table ' + tick(T) + '. It ' + wish + ', looks at what is left, and takes everything back. Then the gecko changed one line.'), shown(w, rows), SQL(lines, 'The trial, with the changed line in it')],
        parts: [
          part('How many rows does each ' + tick('SELECT') + ' show?', [
            [num('line 1', see[0], [[0, 'Line 1: nothing has happened yet.'], [n - m, 'Line 1: nothing has happened yet.']]),
              num('line 3', see[1], [[n, 'Line 3: what has line 2 done?'], [n - m, 'Line 3: read line 2 to its end. Which rows go?'], [m, 'Line 3: those are the rows that go. How many are left?'], [0, 'Line 3: which rows does WHERE pick?']])],
            [num('line 5', see[2], [[n, 'Line 5: what has line 4 done with the change?'], [0, 'Line 5: what does line 4 do with line 2?'], [n - m, 'Line 5: what does line 4 do with line 2?'], [m, 'Line 5: what does line 4 do with line 2?']])]
          ], { rule: 'One mark for lines 1 and 3, and one for line 5.' }),
          part('What does line 4 do here?', [[pick('line 4', HOW, right, [[HOW[0], 'Compare line 5 with line 1.'], [HOW[1], bug === 'commit' ? 'Is line 4 the word that takes something back?' : 'To which language does line 2 belong, and when does this language count?'], [HOW[2], 'What does the word in line 4 do with the changes before it?'], [HOW[3], 'Does line 3 change anything?']])]]),
          part('Which line did the gecko change, and what stood there before?', [[num('line', line, [1, 2, 3, 4, 5].filter(function (k) { return k !== line; }).map(function (k) { return [k, 'The number: ' + LINE[k]]; })), typed]], { rule: 'One mark for both.' })
        ]
      };
    }
  });

  // ---------- question 5: two logins, before and after ----------
  // each scene: two logins, its table and a second one, what happens in between, and a statement for each word. # is a number of the table
  var PLACES = [
    { say: 'Helpers in boats count walruses on the beaches, and a station keeps the list.', T: 'Seen', cols: ['seen_no', 'beach', 'walruses'], U: ['Boat', ['boat_no', 'helper']], a: 'boat2', b: 'station', when: 'noon: the boats come home',
      SELECT: 'SELECT beach FROM Seen WHERE walruses > 40;', INSERT: "INSERT INTO Seen VALUES (#, 'north', 12);", UPDATE: 'UPDATE Seen SET walruses = 14 WHERE seen_no = #;', DELETE: 'DELETE FROM Seen WHERE seen_no = #;', ALTER: 'ALTER TABLE Seen ADD wind INTEGER;', DROP: 'DROP TABLE Seen;' },
    { say: 'A rope course in a forest lends helmets to its visitors.', T: 'Helmet', cols: ['helmet_no', 'size', 'state'], U: ['Bridge', ['bridge_no', 'metres']], a: 'gate', b: 'office', when: 'six o\'clock: the gate closes',
      SELECT: "SELECT helmet_no FROM Helmet WHERE size = 'M';", INSERT: "INSERT INTO Helmet VALUES (#, 'M', 'new');", UPDATE: "UPDATE Helmet SET state = 'old' WHERE helmet_no = #;", DELETE: 'DELETE FROM Helmet WHERE helmet_no = #;', ALTER: 'ALTER TABLE Helmet ADD colour VARCHAR(12);', DROP: 'DROP TABLE Helmet;' },
    { say: 'A team draws pictures of light in the night sky with small drones.', T: 'Place', cols: ['drone_no', 'metres', 'light'], U: ['Picture', ['picture_no', 'title']], a: 'pilot1', b: 'planner', when: 'eight o\'clock: the show begins',
      SELECT: 'SELECT metres FROM Place WHERE drone_no = #;', INSERT: "INSERT INTO Place VALUES (#, 80, 'red');", UPDATE: 'UPDATE Place SET metres = 95 WHERE drone_no = #;', DELETE: 'DELETE FROM Place WHERE drone_no = #;', ALTER: 'ALTER TABLE Place ADD battery CHAR(3);', DROP: 'DROP TABLE Place;' },
    { say: 'A workshop repairs old barrel organs.', T: 'Repair', cols: ['repair_no', 'organ', 'hours'], U: ['Organ', ['organ', 'pipes']], a: 'bench', b: 'counter', when: 'Friday: the festival begins',
      SELECT: "SELECT hours FROM Repair WHERE organ = 'Anton';", INSERT: "INSERT INTO Repair VALUES (#, 'Anton', 3);", UPDATE: 'UPDATE Repair SET hours = 5 WHERE repair_no = #;', DELETE: 'DELETE FROM Repair WHERE repair_no = #;', ALTER: 'ALTER TABLE Repair ADD part VARCHAR(20);', DROP: 'DROP TABLE Repair;' },
    { say: 'A park feeds its lemurs by a plan.', T: 'Meal', cols: ['meal_no', 'food', 'grams'], U: ['Lemur', ['lemur_no', 'born']], a: 'keeper', b: 'kitchen', when: 'October: the lemurs move indoors',
      SELECT: "SELECT grams FROM Meal WHERE food = 'figs';", INSERT: "INSERT INTO Meal VALUES (#, 'figs', 250);", UPDATE: 'UPDATE Meal SET grams = 300 WHERE meal_no = #;', DELETE: 'DELETE FROM Meal WHERE meal_no = #;', ALTER: 'ALTER TABLE Meal ADD starts TIME;', DROP: 'DROP TABLE Meal;' },
    { say: 'A waxworks moves its figures into other rooms at night.', T: 'Figure', cols: ['figure_no', 'room', 'height_cm'], U: ['Lamp', ['lamp_no', 'room']], a: 'guard', b: 'workshop', when: 'ten o\'clock: the doors close',
      SELECT: "SELECT figure_no FROM Figure WHERE room = 'kings';", INSERT: "INSERT INTO Figure VALUES (#, 'kings', 181);", UPDATE: "UPDATE Figure SET room = 'kings' WHERE figure_no = #;", DELETE: 'DELETE FROM Figure WHERE figure_no = #;', ALTER: 'ALTER TABLE Figure ADD maker VARCHAR(30);', DROP: 'DROP TABLE Figure;' }
  ];
  var ROWWORDS = ['SELECT', 'INSERT', 'UPDATE', 'DELETE'];
  // what happens between before and after: one word is taken back (24), one is added (12), a word goes from one login to the other (16), or two are taken back (8).
  // Whoever may change or delete rows may also read them, because in many databases a WHERE reads
  var EVENTS = ['less', 'hand', 'less', 'more', 'less', 'hand', 'two', 'less', 'more', 'hand', 'less', 'more', 'hand', 'two', 'less'];
  kind('A3.3.1', {
    id: 'rights', q: 5, land: 3, form: 'Can or not?', tag: 'who may do what, and until when', keeps: 'two logins and one table', list: range(0, 60),
    make: function (r, item) {
      var s = PLACES[place(this, item) % 6], event = EVENTS[item % 15], other = (item + Math.floor(item / 15)) % 3 === 0;
      var q = until(function () {
        var sets = {}, fine = function (a) { return a.indexOf('SELECT') >= 0 || (a.indexOf('UPDATE') < 0 && a.indexOf('DELETE') < 0); };
        sets[s.a] = ROWWORDS.filter(function () { return r.bool(0.55); }); sets[s.b] = ROWWORDS.filter(function () { return r.bool(0.65); });
        if (!sets[s.a].length || !sets[s.b].length || sets[s.a].join() === sets[s.b].join() || sets[s.b].length === 4 && sets[s.a].length === 4) return null;
        var A = r.bool() ? s.a : s.b, B = A === s.a ? s.b : s.a, lines = [], goes = [], comes = [], then = copy(sets), word;
        if (event === 'less' || event === 'hand') goes = [r.pick(sets[A])];
        if (event === 'two') { if (sets[A].length < 3) return null; goes = ROWWORDS.filter(function (x) { return x !== 'SELECT' && sets[A].indexOf(x) >= 0; }).slice(0, 2); if (goes.length < 2) return null; }
        if (event === 'more') { word = others(ROWWORDS, 'SELECT').filter(function (x) { return sets[A].indexOf(x) < 0; }); if (!word.length) return null; comes = [A, r.pick(word)]; }
        if (event === 'hand') { if (sets[B].indexOf(goes[0]) >= 0) return null; comes = [B, goes[0]]; }
        then[A] = then[A].filter(function (x) { return goes.indexOf(x) < 0; });
        if (comes.length) then[comes[0]] = ROWWORDS.filter(function (x) { return then[comes[0]].indexOf(x) >= 0 || x === comes[1]; });
        if (![sets[A], sets[B], then[A], then[B]].every(fine)) return null;
        lines = [[s.a, sets[s.a]], [s.b, sets[s.b]]].map(function (x) { return 'GRANT ' + x[1].join(', ') + ' ON ' + s.T + ' TO ' + x[0] + ';'; });
        lines.push('-- ' + s.when);
        if (goes.length) lines.push('REVOKE ' + goes.join(', ') + ' ON ' + s.T + ' FROM ' + A + ';');
        if (comes.length) lines.push('GRANT ' + comes[1] + ' ON ' + s.T + ' TO ' + comes[0] + ';');
        // the four statements: at least one that the change is about, one that nobody was given, and one or two that stay as they are
        var all = [];
        [s.a, s.b].forEach(function (who) { ROWWORDS.concat(['ALTER', 'DROP']).forEach(function (x) { all.push({ who: who, word: x, sql: s[x].replace('#', String(r.int(12, 48))), was: sets[who].indexOf(x) >= 0, now: then[who].indexOf(x) >= 0 }); }); });
        var moved = all.filter(function (x) { return x.was !== x.now; }), stays = all.filter(function (x) { return x.was && x.now; }), never = all.filter(function (x) { return !x.was && !x.now; });
        if (!moved.length || !stays.length || never.length < 2) return null;
        var four = r.sample(moved, Math.min(moved.length, 2)).concat(r.sample(stays, 1));
        if (other) { var who = r.pick([s.a, s.b].filter(function (x) { return sets[x].indexOf('SELECT') >= 0; }).concat([null])); if (!who) return null; four.push({ who: who, word: 'SELECT', sql: 'SELECT * FROM ' + s.U[0] + ';', was: false, now: false, table: true }); }
        four = four.concat(r.sample(never, 4 - four.length));
        if (four.length !== 4 || [s.a, s.b].some(function (x) { return !four.some(function (y) { return y.who === x; }); })) return null;
        return { lines: lines, four: r.shuffle(four), goes: goes, A: A, comes: comes };
      });
      var end = q.lines.length, change = end === 4 ? 'does line 4' : 'do lines 4 and 5';
      var mark = function (x, i) {
        var L = 'ABCD'.charAt(i), before = L + ', before: ', after = L + ', after: ', given = x.table ? 'on which table does this login have its rights?' : x.word === 'ALTER' || x.word === 'DROP' ? 'does a line give anybody this word?' : 'does line 1 or line 2 give this login this word?';
        return [
          pick(L + ': before', ['can', 'not'], x.was ? 'can' : 'not', [[x.was ? 'not' : 'can', before + (x.was ? 'which words does this login get in line ' + (x.who === s.a ? 1 : 2) + '?' : given)]]),
          pick(L + ': after', ['can', 'not'], x.now ? 'can' : 'not', [[x.now ? 'not' : 'can', after + (x.was && x.now ? change + ' take this word from this login?' : x.was ? 'what does line 4 take back, and from whom?' : x.now ? 'what does line ' + end + ' give, and to whom?' : x.table ? given : 'has this login been given this word since?')]])
        ];
      };
      return {
        spec: { lines: q.lines, asks: q.four.map(function (x) { return [x.who, x.sql]; }) },
        stem: [P(s.say + ' It has two tables, ' + rel(s.T, s.cols) + ' and ' + rel(s.U[0], s.U[1]) + ', and two logins. A login can do only what a line has granted.'), SQL(q.lines, 'What has been granted and taken back'),
          TABLE(['', 'login', 'statement'], q.four.map(function (x, i) { return ['ABCD'.charAt(i), tick(x.who), tick(x.sql)]; }), 'Four tries')],
        parts: [part('Which of them can be done before line 3, and which after ' + (end === 4 ? 'line 4' : 'line 5') + '?', q.four.map(mark), {
          rule: 'One mark for each statement.', show: [TABLE(['', 'login', 'word', 'before', 'after'], q.four.map(function (x, i) { return ['ABCD'.charAt(i), tick(x.who), tick(x.word) + (x.table ? ' on ' + tick(s.U[0]) : ''), x.was ? 'can' : 'not', x.now ? 'can' : 'not']; }))] })]
      };
    }
  });

  // ---------- question 6: two slips that both have to work ----------
  // each scene: its table with a number, a second and a third column; a column that is missing, a table that is missing, and a next wish for each language
  var SHOPS = [
    { say: 'A shop sells banjos.', T: 'Banjo', cols: ['banjo_no', 'strings', 'price'], lo: [4, 6], hi: [90, 900], add: ['wood', 'VARCHAR(12)', 'maple'], made: ['Repair', 'repair_no INTEGER, banjo_no INTEGER, hours INTEGER', 3],
      DML: 'One more banjo comes in.', DDL: 'The year in which a banjo was made should stand beside its price.', DCL: 'The new helper should be able to look at the banjos.', TCL: 'All that was typed today should count for good.' },
    { say: 'A workshop builds kaleidoscopes.', T: 'Scope', cols: ['scope_no', 'mirrors', 'length_cm'], lo: [2, 5], hi: [12, 40], add: ['colour', 'VARCHAR(12)', 'blue'], made: ['Mirror', 'mirror_no INTEGER, width_mm INTEGER', 2],
      DML: 'Scope 12 was sold, so its row can go.', DDL: 'A list of the customers is needed as well, and there is none.', DCL: 'The shop next to the workshop should no longer see the list.', TCL: 'The last lines were typed by mistake. Undo them.' },
    { say: 'A theatre looks after its chandeliers.', T: 'Chandelier', cols: ['lamp_no', 'arms', 'height_m'], lo: [6, 24], hi: [5, 19], add: ['cleaned', 'DATE', '2027-01-04'], made: ['Bulb', 'bulb_no INTEGER, lamp_no INTEGER, watts INTEGER', 3],
      DML: 'The chandelier with the number 3 hangs a metre lower now.', DDL: 'Nobody needs the height any more, for any of them.', DCL: 'The electrician should be allowed to correct the list.', TCL: 'The list is right now. It should stay like that, whatever comes.' },
    { say: 'A club of people who live on narrowboats keeps a list.', T: 'Narrowboat', cols: ['boat_no', 'cabins', 'length_m'], lo: [1, 4], hi: [9, 21], add: ['engine', 'VARCHAR(12)', 'diesel'], made: ['Visitor', 'visitor_no INTEGER, day DATE, nights INTEGER, boat_no INTEGER', 4],
      DML: 'Which boats are longer than 15 metres?', DDL: 'For each boat the list should say when it was painted. There is no place for that yet.', DCL: 'The harbour office may read the list from now on.', TCL: 'Half of the lines were wrong. Go back to the last moment that counts.' },
    { say: 'A club fills the old phone boxes of villages with books for everybody.', T: 'Phonebox', cols: ['box_no', 'shelves', 'books'], lo: [2, 6], hi: [20, 180], add: ['village', 'VARCHAR(20)', 'Aldham'], made: ['Gift', 'gift_no INTEGER, box_no INTEGER', 2],
      DML: 'Box 7 has lost all its books in a storm. Write 0 for it.', DDL: 'The list of gifts is not used by anybody. It can go, with everything in it.', DCL: 'The school should not change the list any more, only read it.', TCL: 'These new numbers are checked. Make them count.' },
    { say: 'A factory makes kazoos.', T: 'Kazoo', cols: ['model_no', 'colours', 'made'], lo: [1, 9], hi: [100, 900], add: ['weight_g', 'INTEGER', 14], made: ['Machine', 'machine_no INTEGER, hall INTEGER, bought DATE', 3],
      DML: 'A new model is made from Monday on.', DDL: 'For each model the list should say if it squeaks. There is no place for that yet.', DCL: 'The login of a former partner should not see the models any more.', TCL: 'Somebody else needs the laptop now, and these changes should not be lost.' }
  ];
  // c: the statement that changes the shape stands first in 24, the other one in 18, and in 18 the order does not matter
  var CASES = ['newcol', 'same3', 'free1', 'newtab', 'cutcol', 'free2', 'four', 'same3', 'free3', 'newcol', 'askcol', 'free1', 'newtab', 'same3', 'free2', 'four', 'cutcol', 'free3', 'newcol', 'newtab'];
  kind('A3.3.1', {
    id: 'order', q: 6, land: 3, form: 'Zhng it', tag: 'a new rule, and a table without room', keeps: 'two slips and one table', list: range(0, 60),
    make: function (r, item) {
      var s = SHOPS[place(this, item) % 6], what = CASES[item % 20], n = r.int(14, 88), no = r.int(5, n), wide = 3, T = s.T, c = s.cols;
      var two = r.int(s.lo[0], s.lo[1]), third = r.int(s.hi[0], s.hi[1]), on = T, now = [3, n], dml, ddl, first;
      var addIt = 'ALTER TABLE ' + T + ' ADD ' + s.add[0] + ' ' + s.add[1] + ';', cutIt = 'ALTER TABLE ' + T + ' DROP COLUMN ' + c[1] + ';', makeIt = 'CREATE TABLE ' + s.made[0] + ' (' + s.made[1] + ');';
      var row = [n + 1, two, third], given = s.made[1].split(', ').map(function (x, i) { return /DATE/.test(x) ? '2027-01-0' + r.int(2, 9) : i === 0 ? 1 : r.int(2, 9); });
      if (what === 'newcol') { dml = 'UPDATE ' + T + ' SET ' + s.add[0] + ' = ' + value(s.add[2]) + ' WHERE ' + c[0] + ' = ' + no + ';'; ddl = addIt; first = 'ddl'; now = [4, n]; }
      if (what === 'newtab') { dml = 'INSERT INTO ' + s.made[0] + ' VALUES ' + tuple(given) + ';'; ddl = makeIt; first = 'ddl'; on = s.made[0]; now = [s.made[2], 1]; }
      if (what === 'four') { dml = 'INSERT INTO ' + T + ' VALUES ' + tuple(row.concat([s.add[2]])) + ';'; ddl = addIt; first = 'ddl'; now = [4, n + 1]; }
      if (what === 'same3') { dml = 'INSERT INTO ' + T + ' VALUES ' + tuple(row) + ';'; ddl = addIt; first = 'dml'; now = [4, n + 1]; }
      if (what === 'cutcol') { dml = 'UPDATE ' + T + ' SET ' + c[2] + ' = ' + third + ' WHERE ' + c[1] + ' = ' + two + ';'; ddl = cutIt; first = 'dml'; now = [2, n]; }
      if (what === 'askcol') { dml = 'SELECT ' + c[0] + ' FROM ' + T + ' WHERE ' + c[1] + ' > ' + two + ';'; ddl = cutIt; first = 'dml'; now = [2, n]; }
      if (what === 'free1') { dml = 'UPDATE ' + T + ' SET ' + c[2] + ' = ' + third + ' WHERE ' + c[0] + ' = ' + no + ';'; ddl = addIt; first = 'free'; now = [4, n]; }
      if (what === 'free2') { dml = 'DELETE FROM ' + T + ' WHERE ' + c[0] + ' = ' + no + ';'; ddl = makeIt; first = 'free'; now = [3, n - 1]; }
      if (what === 'free3') { dml = 'DELETE FROM ' + T + ' WHERE ' + c[0] + ' = ' + no + ';'; ddl = addIt; first = 'free'; now = [4, n - 1]; }
      var dmlIs = r.bool() ? 'P' : 'Q', ddlIs = dmlIs === 'P' ? 'Q' : 'P', ORDER = ['only P, then Q', 'only Q, then P', 'either order'], go = function (a) { return a === 'P' ? ORDER[0] : ORDER[1]; };
      var right = first === 'free' ? ORDER[2] : go(first === 'ddl' ? ddlIs : dmlIs);
      var ask = { newcol: 'if ' + dmlIs + ' runs first, does it find the column ' + tick(s.add[0]) + '?', newtab: 'if ' + dmlIs + ' runs first, does it find the table ' + tick(s.made[0]) + '?', four: 'if ' + dmlIs + ' runs first, how many values does it bring, and for how many columns?',
        same3: 'if ' + dmlIs + ' runs second, how many values does it bring, and for how many columns?', cutcol: 'if ' + dmlIs + ' runs second, does it still find the column ' + tick(c[1]) + '?', askcol: 'if ' + dmlIs + ' runs second, does it still find the column ' + tick(c[1]) + '?' }[what] || 'try the other order as well. What would be missing?';
      var next = LANGS[(item + Math.floor(item / 20)) % 4], both = [['P', dmlIs === 'P' ? dml : ddl], ['Q', dmlIs === 'Q' ? dml : ddl]], start = on === T ? [wide, n] : [0, 0];
      var lang = function (L) { var is = L === ddlIs ? 'DDL' : 'DML'; return pick(L + ' is', LANGS, is, others(LANGS, is).map(function (x) { return [x, L + ': what does it touch, the shape of a table or its rows?']; })); };
      var adds = /ADD/.test(ddl), cuts = /DROP/.test(ddl), fills = /^INSERT/.test(dml), takes = /^DELETE/.test(dml);
      var why = { newcol: 'The column has to be there before a value can go into it.', newtab: 'The table has to be there before a row can go into it.', four: 'The row brings four values, so the fourth column has to be there first.', same3: 'The row brings three values. After ' + ddlIs + ' the table has four columns, and the database would refuse it.',
        cutcol: dmlIs + ' looks for its rows in the column that ' + ddlIs + ' takes away.', askcol: dmlIs + ' looks for its rows in the column that ' + ddlIs + ' takes away.' }[what] || 'Neither of them needs what the other one makes or takes away.';
      return {
        spec: { table: T, cols: c, rows: n, P: both[0][1], Q: both[1][1], asks: on, next: s[next] },
        stem: [P(s.say + ' Its table is ' + rel(T, c) + ' with ' + n + ' rows. Two slips are ready, and both of them have to work.'), TABLE(['slip', 'statement'], both.map(function (x) { return [x[0], tick(x[1])]; }))],
        parts: [
          part('In which order do both of them work? And to which languages do they belong?', [[pick('order', ORDER, right, others(ORDER, right).map(function (x) { return [x, 'The order: ' + ask]; }))], [lang('P'), lang('Q')]], { rule: 'One mark for the order, and one for both languages.', why: why }),
          part('After both, how many columns and rows does ' + tick(on) + ' have? Then there is one more wish: “' + s[next] + '” Which language does it need?', [
            [num('columns', now[0], [[start[0] === now[0] ? now[0] + 1 : start[0], adds ? 'Columns: what does ADD bring?' : cuts ? 'Columns: what does DROP COLUMN take away?' : on === T ? 'Columns: does one of them change the shape of this table?' : 'Columns: count them in the CREATE TABLE.'], [adds ? 5 : cuts ? 1 : now[0] + 1, adds ? 'Columns: does the other slip bring one as well?' : cuts ? 'Columns: how many does it take away?' : 'Columns: count once more.']]),
              num('rows', now[1], [[on === T ? n : 0, fills ? 'Rows: what does INSERT bring?' : 'Rows: what does DELETE take away?'], [now[1] + 1, fills ? 'Rows: how many rows does one bracket make?' : 'Rows: does a new row come in?'], [now[1] - 1, takes ? 'Rows: how many rows have this number?' : 'Rows: does a row go?'], [fills && on !== T ? s.made[2] : 2 * n, fills && on !== T ? 'Rows: how many rows does one bracket make?' : 'Rows: does a new column bring new rows?']])],
            [pick('the wish needs', LANGS, next, others(LANGS, next).map(function (x) { return [x, 'The wish: what does it touch? The shape of a table, its rows, a right, or the moment when changes count?']; }))]
          ], { rule: 'One mark for both numbers, and one for the language.' })
        ]
      };
    }
  });

  // ---------- question 7: the numbers that the database gives ----------
  // fit: the word that is right there. In the first four scenes the numbers stand on things, in the next four each day begins with 1, and in the last three nobody reads them
  var COUNTS = [
    { fit: 'DELETE', T: 'Kazoo', cols: ['kazoo_no', 'colour'], sorts: ['red', 'blue', 'silver', 'green'], say: 'A factory stamps the number of its row into every kazoo. At the end of the year the rows go into an archive, and the table is emptied.', ask: 'where do the old numbers still stand?', why: 'The old kazoos carry their numbers. After TRUNCATE two kazoos would have the same one.' },
    { fit: 'DELETE', T: 'Ocarina', cols: ['ocarina_no', 'holes'], sorts: ['four', 'six', 'ten', 'twelve'], say: 'A potter scratches the number of its row into the clay of every ocarina. Each spring the rows go into an archive, and the table is emptied.', ask: 'where do the old numbers still stand?', why: 'The old ocarinas carry their numbers. After TRUNCATE two of them would have the same one.' },
    { fit: 'DELETE', T: 'Booking', cols: ['booking_no', 'boat'], sorts: ['Heron', 'Otter', 'Lily', 'Willow'], say: 'Whoever books a narrowboat gets a letter with the number of the booking. In winter all bookings go into an archive, and the table is emptied. Some guests write only in spring, and name that number.', ask: 'who still writes an old number?', why: 'A guest may still name an old number. After TRUNCATE it would also belong to somebody else.' },
    { fit: 'DELETE', T: 'Ring', cols: ['ring_no', 'colour'], sorts: ['blue', 'white', 'yellow', 'green'], say: 'Each young peacock of a park gets a ring with the number of its row. When the list is full, its rows go into an archive, and the table is emptied. A peacock wears its ring for life.', ask: 'where do the old numbers still stand?', why: 'The old peacocks still wear their rings. After TRUNCATE two of them would have the same number.' },
    { fit: 'TRUNCATE', T: 'Queue', cols: ['queue_no', 'guests'], sorts: ['two', 'three', 'four', 'five'], say: 'Whoever wants a pedal boat gets a slip of paper with the number of a row. The table is emptied every evening, and every morning the first guest has to get number 1.', ask: 'which number would the first guest of tomorrow get?', why: 'Only TRUNCATE lets the count begin again.' },
    { fit: 'TRUNCATE', T: 'Turn', cols: ['turn_no', 'organ'], sorts: ['Anton', 'Berta', 'Carlo', 'Dora'], say: 'At a festival the barrel organs play in the order of their rows. The table is emptied every night, and on each day the first organ has to be number 1.', ask: 'which number would the first organ of tomorrow get?', why: 'Only TRUNCATE lets the count begin again.' },
    { fit: 'TRUNCATE', T: 'Team', cols: ['team_no', 'people'], sorts: ['three', 'four', 'five', 'six'], say: 'A rope course sends its visitors up in teams, and the number of the row stands on their backs. The table is emptied every evening, and each morning the first team has to be number 1.', ask: 'which number would the first team of tomorrow get?', why: 'Only TRUNCATE lets the count begin again. The numbers on the backs come off in the evening.' },
    { fit: 'TRUNCATE', T: 'Trick', cols: ['trick_no', 'level'], sorts: ['easy', 'hard', 'mad', 'new'], say: 'On a yo-yo day the tricks are shown in the order of their rows. The table is emptied after each of the three rounds, and every round has to begin with number 1.', ask: 'which number would the first trick of the next round get?', why: 'Only TRUNCATE lets the count begin again.' },
    { fit: 'both fit', T: 'Trial', cols: ['trial_no', 'word'], sorts: ['aaa', 'test', 'hello', 'xyz'], say: 'A page for a village phone box full of books is ready. Its table holds only trial rows, and they have to go before the page opens. Nobody has seen their numbers, and nobody will ever need them.', ask: 'does it matter here if a number comes twice, or if a few are left out?', why: 'The trial rows go in both cases, and nobody will ever read a number.' },
    { fit: 'both fit', T: 'Step', cols: ['step_no', 'minute'], sorts: ['one', 'two', 'six', 'nine'], say: 'A clock in a lemur house writes a row each time a lemur steps on a plate. Once a week somebody reads how many rows there are, and empties the table. Nobody looks at the numbers of the rows.', ask: 'does it matter here if a number comes twice, or if a few are left out?', why: 'Only how many rows there are is read, and both words leave none.' },
    { fit: 'both fit', T: 'Wind', cols: ['wind_no', 'knots'], sorts: ['two', 'five', 'nine', 'twelve'], say: 'Before each show of light in the sky, a drone writes down the wind every second. After the show the table is emptied. The numbers of its rows are never used.', ask: 'does it matter here if a number comes twice, or if a few are left out?', why: 'The rows go in both cases, and nobody uses their numbers.' }
  ];
  kind('A3.3.1', {
    id: 'count', q: 7, land: 3, form: 'Compare', tag: 'two ways to empty a table', keeps: 'numbers given by the database', list: range(0, 60),
    make: function (r, item) {
      var s = COUNTS[[0, 5, 2, 8, 4, 1, 9, 6, 3, 10, 7][place(this, item) % 11]], k = r.int(2, 6), L = r.int(38, 960), gaps = r.int(3, 20), rows = L - gaps, a = L - r.int(2, 3), b = L - 1, FIT = ['DELETE', 'TRUNCATE', 'both fit'];
      return {
        spec: { table: s.T, cols: s.cols, last: L, rows: rows, more: k, say: s.say },
        stem: [P(s.say), DB({ name: s.T, sub: rows + ' rows', cols: ['_' + s.cols[0], s.cols[1]], rows: [[a, r.pick(s.sorts)], [b, r.pick(s.sorts)], [L, r.pick(s.sorts)]], more: (rows - 3) + ' rows before them', cap: 'The last three rows' }),
          P('The database gives the numbers itself. Its count lives as long as the table does. ' + gaps + ' rows were taken out long ago.')],
        parts: [
          part('The table is emptied, and then ' + k + ' new rows come in. Which number does the last of them get?', [
            [num('after ' + 'DELETE', L + k, [[k, 'After DELETE: is it still the same table? How long does its count live?'], [L + 1, 'After DELETE: that is the first of the new rows.'], [L, 'After DELETE: this number was given to an old row.'], [rows + k, 'After DELETE: does the database count its rows, or does it go on from its last number?'], [L + k - 1, 'After DELETE: which number does the first new row get?'], [L + k + 1, 'After DELETE: which number does the first new row get?']])],
            [num('after ' + 'TRUNCATE', k, [[L + k, 'After TRUNCATE: what does this word do with the old table?'], [1, 'After TRUNCATE: that is the first of the new rows.'], [k - 1, 'After TRUNCATE: with which number does a new count begin?'], [k + 1, 'After TRUNCATE: with which number does a new count begin?'], [L + 1, 'After TRUNCATE: what does this word do with the old table?']])]
          ], { why: 'After ' + tick('DELETE FROM ' + s.T + ';') + ' the table is the same one, and its count goes on with ' + (L + 1) + '. ' + tick('TRUNCATE TABLE ' + s.T + ';') + ' builds the table again, and the count begins at 1.' }),
          part('Which of the two words fits here?', [[pick('it is', FIT, s.fit, others(FIT, s.fit).map(function (x) { return [x, 'The word: ' + s.ask]; }))]], { why: s.why })
        ]
      };
    }
  });
});
