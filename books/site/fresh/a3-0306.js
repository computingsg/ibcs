/* The fresh questions of unit A3.3.6, transactions and ACID. Only the page of this unit loads this script: see "Fresh questions" in site/README.md.
   Here the answers come from walking through the lines by hand. tools/fresh/a3_0306.py answers each question again with real
   transactions in SQLite, and never reads this script. The typed SQL runs on the rows of code/inks.json and code/donkeys.json. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, seq = K.seq, P = K.P, TABLE = K.TABLE, range = K.range, MINUS = '\u2212';
  K.listings('A3.3.6', {}, {});

  function until(f) { var tries = 0, x; do { x = f(); tries += 1; if (tries > 60000) throw new Error('no question after 60,000 tries'); } while (!x); return x; }
  function has(a, x) { return a.indexOf(x) >= 0; }
  function uniq(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }); }
  function and(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function total(a) { return a.reduce(function (x, y) { return x + y; }, 0); }
  function code(t) { return '`' + t + '`'; }
  function setOf(l, a, wrong) { var f = seq(l, a, wrong); f.set = true; return f; }   // a row whose order does not count
  function TYPED(lines, cap) { return TABLE(['line', 'the SQL'], lines.map(function (l, i) { return [String(i + 1), code(l)]; }), cap); }   // one statement to a row: on a phone it goes on in the next line
  function DB(items) { return { t: 'db', items: items }; }
  function rowsOf(name, cols, rows, more) { var it = { p: 'table', name: name, cols: cols, rows: rows }, key; for (key in more) it[key] = more[key]; return it; }

  // ---------- question 1: one change of two rows, typed in three ways. The third part is typed in SQL, on the rows of code/inks.json ----------
  var TANKS = [[1, 'black', 240], [2, 'black', 90], [3, 'blue', 160], [4, 'blue', 75], [5, 'red', 130], [6, 'red', 210]];
  var PAIRS = [[1, 2], [4, 3], [5, 6], [2, 1], [3, 4], [6, 5]];
  // B: BEGIN, C: COMMIT, x: the line of the tank that gives, y: the line of the tank that gets
  var WHOLE = ['BxyC', 'ByxC'], HALVES = [['BxCy', 'ByCx'], ['xByC', 'yBxC'], ['BxCByC', 'ByCBxC']];
  function stays(way, dark) { // which of x and y are in the table when the power goes after this line
    var open = false, waits = '', stay = '';
    way.slice(0, dark).split('').forEach(function (c) {
      if (c === 'B') open = true;
      else if (c === 'C') { stay += waits; waits = ''; open = false; }
      else if (open) waits += c;
      else stay += c;
    });
    return stay.split('').sort().join('');
  }
  kind('A3.3.6', {
    id: 'typed', q: 1, land: 1, form: 'Sabo', bug: true, tag: 'three ways to type the same change', keeps: 'ink that goes from tank to tank', list: range(0, 60),
    make: function (r, item) {
      var pair = PAIRS[item % 6], a = pair[0], b = pair[1], n = 10 + 5 * (Math.floor(item / 6) % 10), F = TANKS[a - 1][2], T = TANKS[b - 1][2], ink = TANKS[a - 1][1];
      var it = until(function () {
        var fam = r.sample(HALVES, 2), ways = r.shuffle(item % 2 ? [r.pick(WHOLE), r.pick(fam[0]), r.pick(fam[1])] : WHOLE.concat([r.pick(HALVES[Math.floor(item / 2) % 3])]));
        var dark = ways.map(function (w) { return has(WHOLE, w) ? r.pick([2, 3, 3, 3, 4]) : w.length === 4 ? r.int(2, 3) : r.int(2, 5); });
        var after = ways.map(function (w, i) { return stays(w, dark[i]); });
        return uniq(after).length < 2 || after.filter(function (x) { return x === 'xy'; }).length > 1 ? null : { ways: ways, dark: dark, after: after };
      });
      var said = { B: '`BEGIN`', C: '`COMMIT`', x: 'tank ' + a + ': ' + MINUS + n, y: 'tank ' + b + ': +' + n }, tankOf = { x: a, y: b };
      var litres = function (s, back) { return [F + (has(s, 'x') ? (back ? n : -n) : 0), T + (has(s, 'y') ? (back ? -n : n) : 0)]; };
      var safe = function (w) { return has(WHOLE, w); };
      var half = it.ways.map(function (w, i) {
        var L = 'Way ' + (i + 1) + ': ';
        if (safe(w)) return pick('way ' + (i + 1), ['yes', 'no'], 'no', [['yes', L + (w === 'ByxC' ? 'the two lines stand the other way round. When does the first of them count, and when the second?' : 'what does the database do with a line that has no COMMIT yet?')]]);
        return pick('way ' + (i + 1), ['yes', 'no'], 'yes', [['no', L + (w.length > 4 ? 'there are two COMMITs. What does the table say between them?' : 'which line stands outside BEGIN and COMMIT? When does it count?')]]);
      });
      var left = it.ways.map(function (w, i) {
        var L = 'Way ' + (i + 1) + ': ', k = it.dark[i], now = it.after[i], typed = w.slice(0, k), t = [];
        ['', 'x', 'y', 'xy'].forEach(function (s) {
          if (s === now) return;
          var more = s.split('').filter(function (c) { return !has(now, c); })[0], less = now.split('').filter(function (c) { return !has(s, c); })[0];
          t.push([litres(s), L + (more && !has(typed, more) ? 'has the line of tank ' + tankOf[more] + ' been typed by then?' : more ? 'the line of tank ' + tankOf[more] + ' has been typed. What does it still wait for?'
            : safe(w) ? 'which line was the last one before the power went?' : w.length > 4 ? 'has a COMMIT been typed by then? What came before it?' : w[0] === 'B' ? 'which line stands above the COMMIT?' : 'when does a line count that stands above BEGIN?')]);
        });
        if (now) t.push([litres(now, true), L + 'which tank gives ink, and which one gets it?']);
        return seq('way ' + (i + 1), litres(now), t);
      });
      var because = function (w) { return { BxyC: 'both lines stand in one transaction', ByxC: 'both lines stand in one transaction, and their order does not matter', BxCy: 'the line of tank ' + b + ' comes after COMMIT', ByCx: 'the line of tank ' + a + ' comes after COMMIT', xByC: 'the line of tank ' + a + ' comes before BEGIN', yBxC: 'the line of tank ' + b + ' comes before BEGIN', BxCByC: 'these are two transactions', ByCBxC: 'these are two transactions' }[w]; };
      var x = 'UPDATE Tank SET litres = litres - ' + n + ' WHERE tank_id = ' + a + ';', y = 'UPDATE Tank SET litres = litres + ' + n + ' WHERE tank_id = ' + b + ';', lines = ['BEGIN TRANSACTION;', x, y, 'COMMIT;'], most = Math.max.apply(null, it.ways.map(function (w) { return w.length; }));
      return {
        spec: { give: a, get: b, litres: n, ways: it.ways, dark: it.dark },
        stem: [
          P('A factory keeps its printing ink in six tanks. Today ' + n + ' litres of ' + ink + ' ink are pumped from tank ' + a + ' into tank ' + b + '.'),
          DB([rowsOf('Tank', ['_tank_id', 'colour', 'litres'], TANKS, { cap: 'The table Tank before the change' })]),
          TABLE(['line', 'way 1', 'way 2', 'way 3'], range(0, most).map(function (i) { return [String(i + 1)].concat(it.ways.map(function (w) { return w[i] ? said[w[i]] : ''; })); }), 'The change, typed in three ways'),
          P('“tank ' + a + ': ' + MINUS + n + '” stands for the `UPDATE` that takes ' + n + ' litres off the row of tank ' + a + '. A line that stands outside a transaction counts at once.')
        ],
        parts: [
          part('Can a power cut leave half of this change in the table?', [half], { show: [TABLE(['', 'half of it', 'because'], it.ways.map(function (w, i) { return ['way ' + (i + 1), safe(w) ? 'no' : 'yes', because(w)]; }))] }),
          part('The power goes, in way 1 after line ' + it.dark[0] + ', in way 2 after line ' + it.dark[1] + ' and in way 3 after line ' + it.dark[2] + '. What does the table say when the machine runs again? Type the litres of tank ' + a + ', then those of tank ' + b + '.', [[left[0], left[1]], [left[2]]], {
            rule: 'One mark for ways 1 and 2, and one for way 3.',
            show: [TABLE(['', 'what stays', 'tank ' + a, 'tank ' + b], it.ways.map(function (w, i) { var s = it.after[i], v = litres(s); return ['way ' + (i + 1), s === '' ? 'nothing' : s === 'xy' ? 'both lines' : 'the line of tank ' + tankOf[s], String(v[0]), String(v[1])]; }))]
          }),
          part('Type the change in SQL so that no power cut can leave half of it. The box begins with the line of tank ' + a + '.', [[K.SQL('your SQL', lines, { db: 'inks', kind: 'whole', start: [x], bad: [
            [x + '\n' + y, 'half', 'Which words say that the two lines belong together?'],
            [['BEGIN TRANSACTION;', x, y].join('\n'), 'open', 'Which word says: now it counts?'],
            [lines.join('\n').replace('litres - ' + n, String(F - n)).replace('litres + ' + n, String(T + n)), 'second', 'Your numbers are right for the rows above only. How do you say: ' + n + ' less than there is?'],
            [lines.join('\n').replace(' WHERE tank_id = ' + a, ''), 'toomany', 'Which tanks have less ink now?'],
            [lines.join('\n').replace('litres - ', 'litres # ').replace('litres + ', 'litres - ').replace('litres # ', 'litres + '), 'tables', 'Which tank gives ink, and which one gets it?'],
            [['BEGIN TRANSACTION;', x, 'COMMIT;'].join('\n'), 'tables', 'Where has the ink gone?']
          ] })]])
        ]
      };
    }
  });

  // ---------- question 2: a place inside a transaction to go back to ----------
  var SIZES = ['small', 'medium', 'large'];
  // B: BEGIN, U: an UPDATE, 1 and 2: a savepoint, a and b: back to savepoint 1 or 2, C: COMMIT
  var PLANS = ['BU1UaC', 'BU1UUaC', 'BUU1UaC', 'BU1U2UbC', 'BU1U2UaC', 'BU1UaUC', 'BUU1UaUC', 'BU1U2UbUC'], MARKS = { 1: 'one', 2: 'two', a: 'one', b: 'two' };
  function play(plan, sets, start, upto, r) { // the prices in the table when the lines up to this one have run. r: what stands in the place of the line that goes back
    var table = start.slice(), work = null, kept = {}, u = 0;
    plan.slice(0, upto).split('').forEach(function (c) {
      if (c === 'U') { var s = sets[u]; u += 1; (work || table)[s[0]] = s[1]; }
      if (c === 'B') work = table.slice();
      if (c === '1' || c === '2') kept[c] = work.slice();
      if (c === 'a' || c === 'b') { if (r === 'only') work = null; else if (r !== 'out') work = kept[c === 'a' ? '1' : '2'].slice(); }
      if (c === 'C' && work) { table = work; work = null; }
    });
    return { table: table, open: work };
  }
  kind('A3.3.6', {
    id: 'back', q: 2, land: 1, form: 'Zhng it', tag: 'a place to go back to', keeps: 'one transaction, three new prices', list: range(0, 60),
    make: function (r, item) {
      var plan = PLANS[item % PLANS.length], back = plan.search(/[ab]/), last = plan.length, first = plan.indexOf('1'), edge = plan[back + 1] === 'C' && item % 3 !== 2 ? 'only' : 'out';
      var it = until(function () {
        var old = [5 * r.int(6, 9), 5 * r.int(10, 13), 5 * r.int(14, 18)], n = plan.replace(/[^U]/g, '').length, now = old.slice(), dark = r.int(first + 1, last - 1);
        var sets = range(0, n).map(function () { var s = r.int(0, 2), v; do { v = old[s] + 5 * r.int(-1, 4); } while (v === now[s] || v === old[s]); now[s] = v; return [s, v]; });
        var run = function (upto, how) { return play(plan, sets, old, upto, how).table; }, end = run(last), late = run(last, edge), all = run(last, 'out');
        var x = [end, old, late].map(String), again = plan.slice(back).indexOf('U') >= 0;
        if (uniq([String(end), String(old), String(all)]).length < 3 || (again && sets[n - 1][0] === sets[0][0]) || end[sets[0][0]] !== (plan[2] === 'U' && sets[1][0] === sets[0][0] ? sets[1][1] : sets[0][1])) return null;
        if (plan[2] === 'U' && sets[1][0] === sets[0][0]) return null;      // the two lines before the savepoint change two prices
        if (item % 4 === 0 && !sets.slice(1).some(function (s) { return s[0] === sets[0][0]; })) return null;      // once in four the price of line 2 changes again, and goes back
        return { old: old, sets: sets, dark: dark, end: end, late: late, all: all, x: x };
      });
      var u = -1, lines = plan.split('').map(function (c) {
        if (c === 'U') { u += 1; return 'UPDATE Price SET dollars = ' + it.sets[u][1] + " WHERE size = '" + SIZES[it.sets[u][0]] + "';"; }
        return c === 'B' ? 'BEGIN TRANSACTION;' : c === 'C' ? 'COMMIT;' : (/[12]/.test(c) ? 'SAVEPOINT ' : 'ROLLBACK TO ') + MARKS[c] + ';';
      });
      var line = function (c) { return plan.indexOf(c) + 1; }, b = back + 1, at = function (upto) { return play(plan, it.sets, it.old, upto).open; }, atMark = at(line(plan[back] === 'a' ? '1' : '2')), other = /2/.test(plan) ? at(line(plan[back] === 'a' ? '2' : '1')) : null;
      var t1 = [[it.all, 'Case 1: what does line ' + b + ' take back?'], [it.old, 'Case 1: how far back does line ' + b + ' go?'], [atMark, 'Case 1: a line stands below line ' + b + ' too. Does it count?']].concat(other ? [[other, 'Case 1: which of the two places does line ' + b + ' name?']] : []);
      var t2 = [[at(it.dark), 'Case 2: which line has not been typed yet?'], [at(first + 1), 'Case 2: a savepoint is a place inside a transaction. What becomes of a transaction that has no COMMIT?'], [it.end, 'Case 2: which line has not been typed yet?'], [it.all, 'Case 2: which line has not been typed yet?']];
      var t3 = edge === 'only' ? [[it.end, 'Case 3: how far back does ROLLBACK go when it names no place?'], [it.all, 'Case 3: what does ROLLBACK do with the lines since BEGIN?']]
        : [[it.end, 'Case 3: does anything go back now?'], [it.old, 'Case 3: is there still a COMMIT?']];
      var L = function (c) { return 'line ' + c; };
      return {
        spec: { old: it.old, lines: lines, dark: it.dark, back: b, edge: edge },
        stem: [
          P('A hairdresser for dogs types the new prices for small, medium and large dogs. A savepoint marks a place inside a transaction, and `ROLLBACK TO` goes back to it.'),
          DB([rowsOf('Price', ['_size', 'dollars'], SIZES.map(function (s, i) { return [s, it.old[i]]; }), { cap: 'The table Price before line 1' })]),
          TYPED(lines, 'What is typed'),
          TABLE(['case', 'what happens'], [['1', 'All lines run.'], ['2', 'The power goes after line ' + it.dark + ', and the machine starts again.'], ['3', edge === 'only' ? 'All lines run, but line ' + b + ' says only `ROLLBACK;`.' : 'All lines run, but line ' + b + ' is missing.']], 'Three cases')
        ],
        parts: [
          part('What are the three prices at the end of each case? Type them in the order small, medium, large. Each case begins with the table Price as it stands above.', [[seq('case 1', it.end, t1)], [seq('case 2', it.old, t2)], [seq('case 3', it.late, t3)]], {
            show: [TABLE(['case', 'what counts', 'the prices'], [['1', 'every change but ' + gone(plan, back), it.end.join(', ')], ['2', 'nothing, for there is no COMMIT yet', it.old.join(', ')], ['3', edge === 'only' ? 'nothing: this goes back to BEGIN' : 'every change', it.late.join(', ')]])]
          }),
          part('After which line can a power cut no longer take back the change of line 2?', [[num('line', last, [[first + 1, 'Line ' + (first + 1) + ' marks a place. The power goes right after it: what becomes of the transaction?'], [2, 'The change has been typed then. Does it count already?'], [b, 'What is still missing after line ' + b + '?'], [last - 1, 'What is still missing after line ' + (last - 1) + '?']].concat(/2/.test(plan) ? [[line('2'), 'Line ' + line('2') + ' marks a place. The power goes right after it: what becomes of the transaction?']] : []))]])
        ]
      };
    }
  });
  function gone(plan, back) { // the lines that are taken back, in words
    var from = plan.indexOf(plan[back] === 'a' ? '1' : '2'), out = range(from, back).filter(function (i) { return plan[i] === 'U'; }).map(function (i) { return String(i + 1); });
    return out.length > 1 ? 'those of lines ' + and(out) : 'that of line ' + out[0];
  }

  // ---------- question 4: two phones, two steps each, and one row ----------
  var ORDERS = ['AL AW BL BW', 'AL BL AW BW', 'AL BL BW AW', 'BL AL AW BW', 'BL AL BW AW', 'BL BW AL AW'];
  function booked(order, n, most, size) { // the row at the end, and how many people have a yes
    var seen = {}, row = n, yes = n, said = {};
    order.split(' ').forEach(function (s) {
      var who = s[0];
      if (s[1] === 'L') seen[who] = row;
      else if (seen[who] + size[who] <= most) { row = seen[who] + size[who]; yes += size[who]; said[who] = true; }
      else said[who] = false;
    });
    return { row: row, yes: yes, both: said.A && said.B, seen: seen, said: said };
  }
  kind('A3.3.6', {
    id: 'two', q: 4, land: 2, form: 'Predict', tag: 'two at once, and one row', keeps: 'a walk to the seals, two groups', list: range(0, 60),
    make: function (r, item) {
      var room = item % 3 === 2, it = until(function () {
        var most = r.pick([10, 12, 14, 15, 16, 18, 20]), a = r.int(2, 6), b = r.int(2, 6), n = r.int(1, most - 1);
        if (a === b || n + Math.max(a, b) > most || (n + a + b <= most) !== room) return null;
        var size = { A: a, B: b }, serial = r.pick([['AL AW BL BW'], ['BL BW AL AW'], ['AL AW BL BW', 'BL BW AL AW']]), mixed = r.sample(ORDERS.slice(1, 5), 3 - serial.length), three = r.shuffle(serial.concat(mixed));
        return { most: most, n: n, size: size, three: three, out: three.map(function (o) { return booked(o, n, most, size); }) };
      });
      var size = it.size, n = it.n, serial = range(0, 3).filter(function (i) { return /^(..) .. (..) ..$/.test(it.three[i]) && it.three[i][0] === it.three[i][3]; }), both = ORDERS.filter(function (o) { return booked(o, n, it.most, size).both; }).length;
      var blank = function (o, i) {
        var L = 'Order ' + (i + 1) + ', the row: ', Y = 'Order ' + (i + 1) + ', the people: ', x = it.out[i], steps = o.split(' '), first = steps[0][0], second = first === 'A' ? 'B' : 'A', lastW = steps[3][0], other = lastW === 'A' ? 'B' : 'A', inTurn = has(serial, i);
        var rowT = [[n + size.A + size.B, L + (inTurn ? 'what does phone ' + second + ' read when it looks? Do its people still fit?' : 'phone ' + lastW + ' writes what it has read, plus its people. What had it read?')], [n + size[other], L + (inTurn ? 'do the people of phone ' + second + ' still fit?' : 'which phone writes last?')], [n + size[second], L + 'which phone looks first? Is there room then?'], [n + size[first], L + (inTurn ? 'do the people of phone ' + second + ' still fit?' : 'phone ' + first + ' looks first. Does it write last?')], [n, L + 'does nobody write?']];
        var yesT = [[x.row, Y + 'who has got a yes? Count the people, and not what the row says.'], [n + size[first], Y + (inTurn ? 'do the people of phone ' + second + ' still fit?' : 'what does phone ' + second + ' read when it looks? Does it say yes?')], [n + size[second], Y + 'does phone ' + first + ' say yes too?'], [n + size.A + size.B, Y + 'what does phone ' + second + ' read when it looks? Does it say yes?'], [size.A + size.B, Y + 'some people had booked before.'], [it.most, Y + 'does anything stop them at ' + it.most + '?']];
        return [num('order ' + (i + 1) + ': the row', x.row, rowT), num('order ' + (i + 1) + ': people with a yes', x.yes, yesT)];
      };
      var tell = function (x, who) { return 'reads ' + x.seen[who] + ', ' + (x.said[who] ? 'yes' : 'no'); }, right = serial.map(function (i) { return String(i + 1); });
      return {
        spec: { most: it.most, booked: n, a: size.A, b: size.B, orders: it.three },
        stem: [
          P('A ranger takes at most ' + it.most + ' people to a beach where seals rest. The row of this evening says how many have booked. In the same minute, ' + size.A + ' people book on phone A and ' + size.B + ' people on phone B.'),
          DB([rowsOf('Walk', ['_walk_id', 'booked', 'most'], [[30 + item % 9, n, it.most]], { cap: 'This evening' })]),
          P('Each phone does two steps. **Look** (AL for phone A, BL for phone B): it reads how many have booked. **Write** (AW, BW): if its people still fit, it writes what it has read plus its people, and says yes to them. If they do not fit, it says no and writes nothing.'),
          TABLE(['', 'the steps, one after the other'], it.three.map(function (o, i) { return ['order ' + (i + 1), o]; }), 'Three of the orders in which this can happen')
        ],
        parts: [
          part('What does the row say at the end of each order, and how many people have a yes? Count those who had booked before too.', it.three.map(blank), {
            show: [TABLE(['', 'phone A', 'phone B', 'the row', 'people'], it.three.map(function (o, i) { var x = it.out[i]; return [String(i + 1), tell(x, 'A'), tell(x, 'B'), String(x.row), String(x.yes)]; }))]
          }),
          part('Now a phone that looks also locks the row, until it has written or said no. Meanwhile the other phone cannot even look. Which of the three orders can still happen?', [[setOf('orders', right, [[['1', '2', '3'], 'Go through the steps one by one. Where does a phone look while the row is locked?']].concat(range(0, 3).map(function (i) { return [[String(i + 1)], has(serial, i) ? 'That one can. Is it the only one?' : 'Order ' + (i + 1) + ': who looks second, and has the first one finished by then?']; }), serial.length > 1 ? [] : range(0, 3).filter(function (i) { return !has(serial, i); }).map(function (i) { return [[serial[0] + 1, i + 1].sort().map(String), 'Order ' + (i + 1) + ': who looks second, and has the first one finished by then?']; })))]]),
          part('Without a lock there are six possible orders. In how many of them do both groups get a yes?', [[num('orders', both, room ? [[4, 'Do both groups fit, if one comes after the other?'], [2, 'Do both groups fit, if one comes after the other?'], [3, 'Write down all six. In which of them does a group get a no?']] : [[6, 'One phone may be done before the other one looks. What does the second one read then?'], [2, 'In how many of the six does a group get a no?'], [3, 'Write down all six. In which of them does a group get a no?'], [0, 'Both phones may look before one of them writes. What does each of them say then?']])]], {
            show: [TABLE(['order', 'both get a yes'], ORDERS.map(function (o) { return [o, booked(o, n, it.most, size).both ? 'yes' : 'no']; }))]
          })
        ]
      };
    }
  });

  // ---------- question 6: what the log says when the power has gone ----------
  kind('A3.3.6', {
    id: 'log', q: 6, land: 2, form: 'Trace', tag: 'from the log to the rows', keeps: 'three matches, and one power cut', list: range(0, 60),
    make: function (r, item) {
      var done = 1 + item % 2, again = item % 3 === 0, it = until(function () {
        var players = r.sample(range(1, 9), 8), points = {}, log = [], left, held = {}, fate = r.shuffle([true, done === 2, false]), left0;
        players.forEach(function (p) { points[p] = r.int(18, 49); });
        var who = [[players[0], players[1]], [players[2], players[3]], [players[4], players[5]]], size = [r.int(3, 9), r.int(3, 9), r.int(3, 9)];
        if (again) { var c = fate.indexOf(true), o = fate.lastIndexOf(false); who[o][r.int(0, 1)] = who[c][r.int(0, 1)]; }
        var start = JSON.parse(JSON.stringify(points)), rest = who.map(function (w, m) { var two = r.shuffle([[w[0], size[m]], [w[1], -size[m]]]); return ['BEGIN'].concat(fate[m] ? two.concat(['COMMIT']) : two.slice(0, r.int(1, 2))); });
        left0 = total(rest.map(function (x) { return x.length; }));
        for (left = left0; left; left -= 1) {
          var can = range(0, 3).filter(function (m) { var s = rest[m][0]; return s !== undefined && (typeof s === 'string' || held[s[0]] === undefined || held[s[0]] === m); });
          if (!can.length) return null;
          var m = r.pick(can), s = rest[m].shift();
          if (typeof s === 'string') { log.push({ m: m + 1, what: s }); if (s === 'COMMIT') Object.keys(held).forEach(function (p) { if (held[p] === m) delete held[p]; }); }
          else { log.push({ m: m + 1, who: s[0], old: points[s[0]], now: points[s[0]] + s[1] }); points[s[0]] += s[1]; held[s[0]] = m; }
        }
        var ends = range(0, log.length).filter(function (i) { return log[i].what === 'COMMIT'; });
        if (!ends.every(function (i) { return log.slice(0, i).some(function (l) { return !fate[l.m - 1]; }); })) return null;      // somebody else has begun before each COMMIT
        var changed = uniq(log.filter(function (l) { return l.who; }).map(function (l) { return l.who; })), twice = changed.filter(function (p) { return log.filter(function (l) { return l.who === p; }).length > 1; });
        if (changed.length < 4 || (again && !twice.length) || (!again && twice.length)) return null;
        var four = r.sample(changed, 4).sort(function (a, b) { return a - b; }), safe = function (p) { return log.some(function (l) { return l.who === p && fate[l.m - 1]; }); };
        if (!four.some(safe) || four.every(safe) || (again && !has(four, twice[0]))) return null;
        var end = item % 10 === 7 ? ends[1] : r.pick(ends), late = item % 5 === 4, mine = r.pick(log.slice(0, end).filter(function (l) { return l.who && l.m === log[end].m; })), at = late ? end + 1 : r.int(log.indexOf(mine) + 1, end);
        if (item % 10 === 7) { if (log.indexOf(mine) > ends[0]) return null; at = ends[0] + 1; }      // that line is the COMMIT of another match
        return { start: start, log: log, fate: fate, four: four, at: at, who: mine.who, mine: mine };
      });
      var log = it.log, kept = {}, open = range(1, 4).filter(function (m) { return !it.fate[m - 1]; }).map(String), changes = log.filter(function (l) { return l.who; });
      Object.keys(it.start).forEach(function (p) { kept[p] = it.start[p]; });
      changes.forEach(function (l) { if (it.fate[l.m - 1]) kept[l.who] = l.now; });
      var back = changes.filter(function (l) { return !it.fate[l.m - 1]; }), cut = log[it.at - 1], sure = log.slice(0, it.at).some(function (l) { return l.what === 'COMMIT' && l.m === it.mine.m; });
      var subsets = [['1'], ['2'], ['3'], ['1', '2'], ['1', '3'], ['2', '3'], ['1', '2', '3']].filter(function (s) { return String(s) !== String(open); });
      return {
        spec: { log: log.map(function (l) { return l.what ? [l.m, l.what] : [l.m, l.who, l.old, l.now]; }), players: it.four, at: it.at, who: it.who },
        stem: [
          P('In an arm-wrestling league, the loser of a match gives some points to the winner. One transaction changes the points of both. Three matches are typed in at the same time, and then the power goes.'),
          P('The database writes each step into its log first. This is the log on the disk. When the machine runs again, the database reads it and puts the points right.'),
          TABLE(['line', 'match', 'what', 'old', 'new'], log.map(function (l, i) { return [String(i + 1), String(l.m), l.what ? code(l.what) : 'player ' + l.who, l.what ? '' : String(l.old), l.what ? '' : String(l.now)]; }), 'The log, up to the power cut')
        ],
        parts: [
          part('How many points do these four players have when the machine runs again?', [[0, 1], [2, 3]].map(function (two) {
            return two.map(function (i) {
              var p = it.four[i], mine = changes.filter(function (l) { return l.who === p; }), hint = 'Player ' + p + ': ' + (mine.length > 1 ? 'two matches changed these points. How far did each of them get in the log?' : 'which match changed these points, and how far did it get in the log?');
              return num('player ' + p, kept[p], [[mine[mine.length - 1].now, hint], [mine[0].old, hint], [mine[0].now, hint]]);
            });
          }), { rule: 'One mark for the first two players, and one for the other two.', show: [TABLE(['player', 'changed in', 'so it says'], it.four.map(function (p) { var m = uniq(changes.filter(function (l) { return l.who === p; }).map(function (l) { return l.m; })); return [String(p), m.map(function (x) { return 'match ' + x + (it.fate[x - 1] ? ', which has its COMMIT' : ', which has none'); }).join('; '), String(kept[p])]; }))] }),
          part('Which matches does the database take back?', [[setOf('matches', open, subsets.map(function (s) { var m = s.filter(function (x) { return !has(open, x); })[0]; return [s, m ? 'Match ' + m + ': how far did it get in the log?' : 'One is missing. How far did each of the others get in the log?']; }))]]),
          part('What if the power had gone right after line ' + it.at + ' already? How many points would player ' + it.who + ' have when the machine runs again?', [[num('points', sure ? it.mine.now : it.mine.old, [[sure ? it.mine.old : it.mine.now, sure ? 'Line ' + it.at + ' is in the log by then. What does it say?' : cut.what === 'COMMIT' ? 'Line ' + it.at + ' is a COMMIT. Which match does it belong to?' : 'How far did match ' + it.mine.m + ' get up to line ' + it.at + '?']])]]),
          part('How many changes of points in this log are taken back in all?', [[num('changes', back.length, [[changes.length, 'Does every match go back?'], [changes.length - back.length, 'Which matches do these changes belong to?'], [open.length, 'That is the number of matches. How many changes of points do they have in the log?'], [back.length + open.length, 'A BEGIN changes no points. How many lines are left without it?']])]], { show: [P('They stand in ' + (back.length === 1 ? 'line ' : 'lines ') + and(back.map(function (l) { return String(log.indexOf(l) + 1); })) + '.')] })
        ]
      };
    }
  });

  // ---------- question 7: from a wrong sum back to the move that was made meanwhile ----------
  kind('A3.3.6', {
    id: 'sum', q: 7, land: 3, form: 'Gostan', tag: 'back from a wrong sum', keeps: 'four sheds, read one after the other', list: range(0, 60),
    make: function (r, item) {
      var down = item % 3 === 2, place = function (s) { return down ? 5 - s : s; }, effect = function (m) { return place(m[0]) < place(m[1]) ? m[2] : -m[2]; };
      var it = until(function () {
        var rows = range(0, 4).map(function () { return 10 * r.int(4, 12); }), n = 5 * r.int(2, 6), other = 5 * r.int(2, 7), pairs = [];
        range(1, 5).forEach(function (a) { range(1, 5).forEach(function (b) { if (a !== b) pairs.push([a, b]); }); });
        var three = r.sample(pairs, 3), moves = r.shuffle([three[0].concat([n]), three[1].concat([n]), three[2].concat([other])]);
        if (uniq(rows).length < 4 || other === n || uniq(moves.map(effect)).length < 3 || !moves.every(function (m) { return rows[m[0] - 1] > m[2] + 10; })) return null;
        if (three[0][0] === three[1][1] && three[0][1] === three[1][0]) return null;      // not one move and the same move back
        var twins = moves.filter(function (m) { return m[2] === n; }), first = r.pick(twins), second = item % 2 ? twins.filter(function (m) { return m !== first; })[0] : moves.filter(function (m) { return m[2] !== n; })[0];
        return { rows: rows, moves: moves, asked: r.bool(0.5) && !(item % 2) ? [second, first] : [first, second] };
      });
      var T = total(it.rows), NAME = ['A', 'B', 'C'], says = it.asked.map(function (m) { return T + effect(m); }), nameOf = function (m) { return NAME[it.moves.indexOf(m)]; };
      var read = function (m, how) { return it.rows.map(function (x, i) { var s = i + 1, early = place(s) < place(s === m[0] ? m[1] : m[0]), hit = how === 'after' || (how === 'wrong' ? !early : early); return s === m[0] && hit ? x - m[2] : s === m[1] && hit ? x + m[2] : x; }); };
      var which = function (i) {
        var m = it.asked[i], S = 'The sum ' + says[i] + ': ';
        return pick('the sum ' + says[i], ['move A', 'move B', 'move C'], 'move ' + nameOf(m), it.moves.filter(function (x) { return x !== m; }).map(function (x) {
          return ['move ' + nameOf(x), S + (x[2] === m[2] ? 'is that too many sacks or too few? Which row of move ' + nameOf(x) + ' does the program read first?' : 'how many sacks are too many, or too few?')];
        }));
      };
      var f = it.asked[0], now = read(f, 'wrong');
      return {
        spec: { rows: it.rows, moves: it.moves, down: down, says: says },
        stem: [
          P('A harbour keeps sacks of lentils in four sheds. A program reads the four rows one after the other, from shed ' + (down ? '4 to shed 1' : '1 to shed 4') + ', and adds them up. Meanwhile, sacks are moved from one shed to another. One transaction changes both rows of a move.'),
          DB([rowsOf('Shed', ['_shed', 'sacks'], it.rows.map(function (x, i) { return [i + 1, x]; }), { cap: 'The table Shed before the move' })]),
          TABLE(['', 'from', 'to', 'sacks'], it.moves.map(function (m, i) { return ['move ' + NAME[i], 'shed ' + m[0], 'shed ' + m[1], String(m[2])]; }), 'Three moves. Only one of them is made, and it is made while the program reads'),
        ],
        parts: [
          part('The program says ' + says[0] + '. Which move was made meanwhile? And which one would it have been if the program had said ' + says[1] + '?', [[which(0)], [which(1)]], {
            show: [TABLE(['', 'read first', 'so the sum is'], it.moves.map(function (m, i) { var e = effect(m); return ['move ' + NAME[i], e > 0 ? 'shed ' + m[0] + ', which gives' : 'shed ' + m[1] + ', which gets', Math.abs(e) + (e > 0 ? ' too high' : ' too low')]; }))]
          }),
          part('Which four numbers had the program read when it said ' + says[0] + '? Type them in the order shed 1 to shed 4.', [[seq('the four numbers', now, [[it.rows, 'These are the numbers before the move. What do they make?'], [read(f, 'after'), 'These are the numbers after the move. What do they make?'], [read(f, 'other'), 'What do these four make?']])]]),
          part('Now the program sees all rows as they were when it began. What does it say then, whichever move is made meanwhile?', [[num('the sum', T, [[says[0], 'May it still read one row before the move and one after it?'], [says[1], 'May it still read one row before the move and one after it?']])]])
        ]
      };
    }
  });

  // ---------- question 9: four jobs, and which of them need BEGIN and COMMIT. One of them is typed in SQL, on the rows of code/donkeys.json ----------
  var DONKEYS = [[1, 'north', 2], [2, 'north', 1], [3, 'south', 3], [4, 'south', 0], [5, 'west', 1], [6, 'west', 1]];
  var SPONSORS = [[11, 'York'], [12, 'Leeds'], [13, 'Bath'], [14, 'Hull'], [15, 'Derby']];
  var GIFTS = [[1, 11, 5], [1, 14, 10], [2, 12, 8], [3, 11, 6], [3, 12, 12], [3, 15, 20], [5, 13, 7], [6, 14, 15]];
  var PAIRED = [[1, 11], [1, 14], [2, 12], [3, 12], [5, 13], [6, 14]];      // the gifts that stand in both sets of rows
  var NEWLY = [[1, 13], [1, 15], [2, 11], [2, 14], [2, 15], [3, 13], [3, 14], [4, 11], [4, 12], [4, 13], [4, 14], [5, 11], [5, 12], [5, 14], [6, 12], [6, 13], [6, 15]];      // those that stand in neither
  var CHANGE = [[1, 11, [2, 4, 5]], [1, 14, [2, 3, 4, 5]], [2, 12, [4, 5, 6]], [3, 12, [4, 5, 6]], [5, 13, [1, 3, 4, 6]], [6, 14, [2, 3, 4, 5]]];
  function adds(d, n) { return 'UPDATE Donkey SET sponsors = sponsors ' + (n > 0 ? '+' : '-') + ' 1 WHERE donkey_id = ' + d + ';'; }
  // each job: what it is about, in words, and its statements. together: it needs BEGIN and COMMIT. why: the rows that it changes
  var JOB = {
    pay: { together: true, draw: function (r) { var p = r.pick(NEWLY); return [p[0], p[1], r.pick([5, 9, 10, 15, 25])]; }, donkeys: function (v) { return [v[0]]; }, say: function (v) { return 'Sponsor ' + v[1] + ' begins to pay ' + v[2] + ' dollars a month for donkey ' + v[0] + '.'; },
      does: function (v) { return ['INSERT INTO Gift VALUES (' + v.join(', ') + ');', adds(v[0], 1)]; }, why: function (v) { return 'a new row in Gift, and the number of donkey ' + v[0]; } },
    stop: { together: true, draw: function (r) { return r.pick(PAIRED).slice(); }, donkeys: function (v) { return [v[0]]; }, say: function (v) { return 'Sponsor ' + v[1] + ' stops paying for donkey ' + v[0] + '.'; },
      does: function (v) { return ['DELETE FROM Gift WHERE donkey_id = ' + v[0] + ' AND sponsor_id = ' + v[1] + ';', adds(v[0], -1)]; }, why: function (v) { return 'a row of Gift goes, and the number of donkey ' + v[0] + ' changes'; } },
    turn: { together: true, draw: function (r) { var p = r.pick(CHANGE); return [p[0], p[1], r.pick(p[2])]; }, donkeys: function (v) { return [v[0], v[2]]; }, say: function (v) { return 'Sponsor ' + v[1] + ' stops paying for donkey ' + v[0] + ' and pays the same for donkey ' + v[2] + '.'; },
      does: function (v) { return ['UPDATE Gift SET donkey_id = ' + v[2] + ' WHERE donkey_id = ' + v[0] + ' AND sponsor_id = ' + v[1] + ';', adds(v[0], -1), adds(v[2], 1)]; }, why: function (v) { return 'a row of Gift, and the numbers of donkeys ' + v[0] + ' and ' + v[2]; } },
    join: { together: true, draw: function (r) { return [r.int(1, 6), r.pick(['York', 'Leeds', 'Bath', 'Hull', 'Derby']), r.pick([5, 9, 10, 15, 25])]; }, donkeys: function (v) { return [v[0]]; }, say: function (v) { return 'A new sponsor, number 16 from ' + v[1] + ', pays ' + v[2] + ' dollars a month for donkey ' + v[0] + '.'; },
      does: function (v) { return ["INSERT INTO Sponsor VALUES (16, '" + v[1] + "');", 'INSERT INTO Gift VALUES (' + v[0] + ', 16, ' + v[2] + ');', adds(v[0], 1)]; }, why: function (v) { return 'a new row in Sponsor and in Gift, and the number of donkey ' + v[0]; } },
    raise: { draw: function (r) { return [r.int(1, 5)]; }, say: function (v) { return 'Every sponsor pays ' + K.many(v[0], 'dollar', 'dollars') + ' more for each donkey.'; }, does: function (v) { return ['UPDATE Gift SET dollars = dollars + ' + v[0] + ';']; }, why: function () { return 'many rows, but one statement'; } },
    town: { draw: function (r) { var s = r.int(11, 15), t; do { t = r.pick(SPONSORS)[1]; } while (t === SPONSORS[s - 11][1] || t === TOWNS2[s - 11]); return [s, t]; }, say: function (v) { return 'Sponsor ' + v[0] + ' moves to ' + v[1] + '.'; }, does: function (v) { return ["UPDATE Sponsor SET town = '" + v[1] + "' WHERE sponsor_id = " + v[0] + ';']; }, why: function () { return 'one row, and one statement'; } },
    stable: { draw: function (r) { return [r.pick(['north', 'south', 'west'])]; }, say: function (v) { return 'All donkeys of the ' + v[0] + ' stable move to the new east stable.'; }, does: function (v) { return ["UPDATE Donkey SET stable = 'east' WHERE stable = '" + v[0] + "';"]; }, why: function () { return 'many rows, but one statement'; } },
    dollars: { draw: function (r) { var p = r.pick(PAIRED); return [p[0], p[1], r.pick([11, 12, 18, 22, 24])]; }, say: function (v) { return 'Sponsor ' + v[1] + ' now pays ' + v[2] + ' dollars a month for donkey ' + v[0] + '.'; }, does: function (v) { return ['UPDATE Gift SET dollars = ' + v[2] + ' WHERE donkey_id = ' + v[0] + ' AND sponsor_id = ' + v[1] + ';']; }, why: function () { return 'one row, and one statement'; } },
    donkey: { draw: function (r) { return [r.pick(['north', 'south', 'west'])]; }, say: function (v) { return 'Donkey 7 comes to the ' + v[0] + ' stable. Nobody pays for it yet.'; }, does: function (v) { return ["INSERT INTO Donkey VALUES (7, '" + v[0] + "', 0);"]; }, why: function () { return 'one new row, and one statement'; } },
    sponsor: { draw: function (r) { return [r.pick(['York', 'Leeds', 'Bath', 'Hull', 'Derby'])]; }, say: function (v) { return 'Sponsor 16 from ' + v[0] + ' is new, and has not chosen a donkey yet.'; }, does: function (v) { return ["INSERT INTO Sponsor VALUES (16, '" + v[0] + "');"]; }, why: function () { return 'one new row, and one statement'; } }
  };
  var TOWNS2 = ['Bath', 'York', 'Hull', 'Derby', 'Leeds'];      // where sponsors 11 to 15 live in the second set of rows
  var WRITTEN = ['pay', 'stop', 'turn', 'raise', 'join', 'stop', 'pay', 'stable', 'turn', 'join', 'pay', 'dollars', 'stop', 'turn', 'join', 'town'];
  function inSQL(j, v) { // the model, where the box begins, and the wrong answers that get a hint
    var s = JOB[j].does(v), whole = JOB[j].together ? ['BEGIN TRANSACTION;'].concat(s, 'COMMIT;') : s, put = function (from, to) { var t = whole.join('\n'); if (t.indexOf(from) < 0) throw new Error(from); return t.replace(from, to); }, bad = [];
    if (JOB[j].together) {
      var d = JOB[j].donkeys(v), up = j !== 'stop', last = d[d.length - 1], n = DONKEYS[last - 1][2] + (up ? 1 : -1), count = s[s.length - 1];
      bad.push([s.join('\n'), 'half', 'Could a power cut leave only a part of this job in the tables?'], [whole.slice(0, -1).join('\n'), 'open', 'Which word says: now it counts?']);
      bad.push([put(count, count.replace(/= sponsors . 1/, '= ' + n)), 'second', 'The number that you typed is right for the rows above only. How do you say: one ' + (up ? 'more' : 'less') + ' than there is?']);
      bad.push([put(count, count.replace(/ WHERE.*;/, ';')), 'toomany', 'Look at the numbers of the other donkeys. Which of them should change?']);
      bad.push([['BEGIN TRANSACTION;'].concat(s.slice(0, -1), 'COMMIT;').join('\n'), 'tables', 'What does the sign at the stable of donkey ' + last + ' say now?']);
      if (j === 'turn') bad.push([['BEGIN TRANSACTION;', s[0], s[2], 'COMMIT;'].join('\n'), 'tables', 'What does the sign at the stable of donkey ' + v[0] + ' say now?']);
      if (j === 'stop') bad.push([put(' AND sponsor_id = ' + v[1], ''), v[0] === 1 || v[0] === 3 ? 'toomany' : 'second', 'Who else may pay for donkey ' + v[0] + '?']);
    }
    if (j === 'raise') bad = [[whole[0].replace(';', ' WHERE dollars <= 20;'), 'second', 'That is right for the rows above only. Which gifts go up?'], [whole[0].replace('dollars + ', ''), 'tables', 'What does everybody pay now?']];
    if (j === 'town') bad = [[whole[0].replace(/WHERE.*;/, "WHERE town = '" + SPONSORS[v[0] - 11][1] + "';"), 'second', 'Who else may live in ' + SPONSORS[v[0] - 11][1] + ' one day?'], [whole[0].replace(/ WHERE.*;/, ';'), 'toomany', 'Who lives in ' + v[1] + ' now?']];
    if (j === 'stable') bad = [[whole[0].replace(/WHERE.*;/, 'WHERE donkey_id IN (' + DONKEYS.filter(function (x) { return x[1] === v[0]; }).map(function (x) { return x[0]; }).join(', ') + ');'), 'second', 'These numbers are right for the rows above only. How do you say: all donkeys of the ' + v[0] + ' stable?'], [whole[0].replace(/ WHERE.*;/, ';'), 'toomany', 'Who is in the east stable now?']];
    if (j === 'dollars') bad = [[whole[0].replace(/WHERE.*;/, 'WHERE dollars = ' + GIFTS.filter(function (g) { return g[0] === v[0] && g[1] === v[1]; })[0][2] + ';'), 'second', 'That finds the gift in the rows above only. What makes a row of Gift different from all others?'], [whole[0].replace(/ AND.*;/, ';'), v[0] === 1 || v[0] === 3 ? 'toomany' : 'second', 'Who else may pay for donkey ' + v[0] + '?']];
    return K.SQL('your SQL', whole, { db: 'donkeys', kind: 'whole', bad: bad });
  }
  kind('A3.3.6', {
    id: 'jobs', q: 9, land: 3, form: 'Can or not?', tag: 'with BEGIN and COMMIT, or without', keeps: 'four jobs in a home for donkeys', list: range(0, 60),
    make: function (r, item) {
      var typed = WRITTEN[item % WRITTEN.length], need = [2, 1, 2, 3][Math.floor(item / 2) % 4], one = Object.keys(JOB).filter(function (j) { return !JOB[j].together; }), more = Object.keys(JOB).filter(function (j) { return JOB[j].together; });
      var it = until(function () {
        var names = r.sample(more, need).concat(r.sample(one, 4 - need)), seen = [];
        if (!has(names, typed) || (has(names, 'join') && has(names, 'sponsor'))) return null;
        var jobs = r.shuffle(names).map(function (j) { var v = JOB[j].draw(r); if (JOB[j].donkeys) seen = seen.concat(JOB[j].donkeys(v)); return { j: j, v: v }; });
        var gift = jobs.filter(function (x) { return x.j === 'dollars'; })[0];
        return uniq(seen).length < seen.length || (gift && has(seen, gift.v[0])) ? null : jobs;
      });
      var needs = it.map(function (x) { return Boolean(JOB[x.j].together); }), k = it.map(function (x) { return x.j; }).indexOf(typed), pairs = item % 5 > 2, dark = pairs ? 2 * r.int(1, 2) : r.int(2, 4);
      var yesno = function (i) { return pick('job ' + (i + 1), ['yes', 'no'], needs[i] ? 'yes' : 'no', [[needs[i] ? 'no' : 'yes', 'Job ' + (i + 1) + ': how many statements does it take?' + (needs[i] ? ' Look at the column sponsors too.' : ' Can one statement be cut in half?')]]); };
      return {
        spec: { jobs: it.map(function (x) { return [x.j].concat(x.v); }), write: k + 1, dark: dark, share: pairs ? 2 : 4 },
        stem: [
          P('In a home for old donkeys, sponsors pay some dollars a month for a donkey that they choose. Each gift is a row of the table Gift. The column `sponsors` in Donkey says how many people pay for a donkey, and the sign at its stable shows this number.'),
          DB([rowsOf('Donkey', ['_donkey_id', 'stable', 'sponsors'], DONKEYS), rowsOf('Gift', ['_donkey_id*', '_sponsor_id*', 'dollars'], GIFTS), rowsOf('Sponsor', ['_sponsor_id', 'town'], SPONSORS)]),
          TABLE(['job', 'what has to be done'], it.map(function (x, i) { return [String(i + 1), JOB[x.j].say(x.v)]; }), 'Four jobs for the database')
        ],
        parts: [
          part('Does the job need BEGIN and COMMIT?', [[yesno(0), yesno(1)], [yesno(2), yesno(3)]], { rule: 'One mark for jobs 1 and 2, and one for jobs 3 and 4.', show: [TABLE(['job', 'needed', 'what changes'], it.map(function (x, i) { return [String(i + 1), needs[i] ? 'yes' : 'no', JOB[x.j].why(x.v)]; }))] }),
          part('Write job ' + (k + 1) + ' in SQL, with BEGIN and COMMIT if it needs them.', [[inSQL(typed, it[k].v)]]),
          part('The four jobs are done one after the other, each in its own transaction. In the middle of job ' + dark + ' it goes dark. How many of the jobs are in the tables when the machine runs again? And how many if ' + (pairs ? 'jobs 1 and 2 share one transaction, and jobs 3 and 4 another one' : 'all four jobs are in one transaction') + '?', [[
            num('each in its own', dark - 1, [[dark, 'Each in its own: had job ' + dark + ' come to its end?'], [0, 'Each in its own: which jobs were done when it went dark?'], [4, 'Each in its own: had all four come to their end?']]),
            pairs ? num('two and two', dark - 2, [[dark - 1, 'Two and two: where does the COMMIT for job ' + (dark - 1) + ' stand now?'], [dark, 'Two and two: had job ' + dark + ' come to its end?'], dark === 2 ? [4, 'Two and two: had any COMMIT been typed by then?'] : [0, 'Two and two: which of the two transactions was done?']])
              : num('all in one', 0, [dark - 1, dark, 1].map(function (x) { return [x, 'All in one: where does the only COMMIT stand?']; }).concat([[4, 'All in one: had the COMMIT been typed by then?']]))
          ]])
        ]
      };
    }
  });

  // ---------- question 10: from a report to a letter ----------
  // each report: its letter, what somebody writes, and for an I the question that leads to it
  var TWO = 'what did each of the two see when they looked?', WROTE = 'what did each of the two read before they wrote?', LIST = 'at what moment was the list printed?', COUNT = 'at what moment did somebody add up?';
  var DESKS = [
    ['The left-luggage office of a station keeps its shelves, bags and payments in a database. Travellers write to it.', [
      ['A', 'Your computer stopped in the middle. I have paid for three days, and your list has no bag of mine.'], ['A', 'My bag was to go from shelf 4 to shelf 9. Then the power went. Now your list has it on no shelf at all.'],
      ['C', 'Your list says that I fetch my bag on Tuesday and bring it on Wednesday.'], ['C', 'On my receipt, my bag weighs minus 12 kilograms.'],
      ['I', 'Two of us were sent to shelf 6 in the same second. It was free, and now it has two bags.', TWO], ['I', 'While my bag was moved from shelf 2 to shelf 7, somebody printed the list. It shows my bag twice.', LIST],
      ['D', 'The screen said that my bag was in your list. After the power cut it was not there any more.'], ['D', 'I have your message that my payment has arrived. Then your machine went dark, and today I am asked to pay again.']]],
    ['A shop hires out snowshoes, and keeps the pairs and the bookings in a database. Customers write to it.', [
      ['A', 'Your computer stopped while I brought my pair back. I have paid, and the pair is still in my name.'], ['A', 'I changed from size 44 to size 40, and the power went. The 44 is back in your list, and the 40 is not in my name.'],
      ['C', 'On my receipt I have hired a pair of size 400.'], ['C', 'By your list, my pair is due back two days before I fetch it.'],
      ['I', 'My sister and I both got the last pair of size 38, on two phones and in the same second.', TWO], ['I', 'Somebody counted all pairs while I was bringing mine back. The sum has my pair twice.', COUNT],
      ['D', 'I have your message that four pairs are booked for us. After the power cut, nobody could find the booking.'], ['D', 'Your screen said that my pair was back. That night the power went, and now you write that it is missing.']]],
    ['A chocolate factory sells places on its tours, and keeps them in a database. Visitors write to it.', [
      ['A', 'Your page stopped in the middle. Six places on the tour are gone, and I have no ticket.'], ['A', 'I moved our group from Friday to Saturday, and it went dark. On Friday we have no places any more, and on Saturday none either.'],
      ['C', 'My ticket is for the 31st of June.'], ['C', 'Your page sold me a ticket for minus one child.'],
      ['I', 'One place was left on the tour at ten. My friend and I both got it, at the same moment.', TWO], ['I', 'While I was moved from the tour at ten to the one at noon, the guides printed their lists. I am on both.', LIST],
      ['D', 'Your page said: your tour is booked. Then came the power cut, and at the gate nobody knew of us.'], ['D', 'I had changed our group to 30 people, and your page said: saved. Since the power cut it is 20 again.']]],
    ['A passport office keeps its applications and appointments in a database. People write to it.', [
      ['A', 'Your system stopped while I applied. The fee is paid, and there is no application.'], ['A', 'It went dark when you changed my address. The old one is gone from your list, and the new one is not there.'],
      ['C', 'My new passport ends before it begins.'], ['C', 'By your list I was born on 30 February.'],
      ['I', 'Two clerks saw in the same second that 9:20 was free. One gave it to me, and one to somebody else.', TWO], ['I', 'One clerk changed my address and another one my phone number, both at the same time. Now only the phone number is new.', WROTE],
      ['D', 'The screen said: application received. After the power cut you asked me to apply again.'], ['D', 'You had confirmed my appointment. An hour later your machines had no power, and now you have no appointment for me.']]],
    ['A garage keeps the winter tyres of its customers in two halls, and the list of them in a database. Customers write to it.', [
      ['A', 'The power went while my tyres changed halls. Hall 1 has crossed them out in your list, and hall 2 does not have them.'], ['A', 'Your computer stopped when I handed in my tyres. My money is in your list, and my tyres are not.'],
      ['C', 'By your list I have left minus four tyres with you.'], ['C', 'By your list, you gave my tyres back two weeks before I brought them.'],
      ['I', 'Two of your people chose shelf 30 at the same moment. For both of them it was free, and now two sets belong on it.', TWO], ['I', 'Somebody added up both halls while a set went from hall 1 to hall 2. The sum was four tyres too high.', COUNT],
      ['D', 'Your screen said that my tyres had arrived. In the evening the power went, and now you have never seen them.'], ['D', 'I have your receipt for the money. Since the power cut, your list says that I have not paid.']]],
    ['A test centre for cars keeps its appointments and results in a database. Drivers write to it.', [
      ['A', 'It went dark while you noted my result. My old test is crossed out, and there is no new one.'], ['A', 'I moved my test from Monday to Thursday, and your system stopped. Monday is free again, and Thursday is not mine.'],
      ['C', 'By your list, my car passed its test a year before it was built.'], ['C', 'In your list my car has no number plate. The field is empty.'],
      ['I', 'Two cars stood at gate 2 at ten o’clock. Both drivers had booked it in the same second, when it was free.', TWO], ['I', 'One inspector wrote about my brakes and another one about my lights, in the same row at the same time. The line about the brakes is gone.', WROTE],
      ['D', 'The screen said: passed, saved. After the power cut, my car has no test.'], ['D', 'I had cancelled my test, and you confirmed it. Then the power went, and now I have to pay for it.']]]
  ];
  var FAR = ['it had not begun', 'half done', 'done and confirmed'], HELPS = { A: 'one transaction for the whole change', C: 'a rule in the table, such as CHECK', I: 'a lock on the rows until COMMIT', D: 'a log on the disk before COMMIT' };
  var REASON = { A: 'only a part of the work was done', C: 'the row breaks a rule by itself', I: 'two did something at the same time', D: 'it had been confirmed, and then it was gone' };
  kind('A3.3.6', {
    id: 'letter', q: 10, land: 3, form: 'Translate', tag: 'from a complaint to a letter', keeps: 'A, C, I and D', list: range(0, 60),
    make: function (r, item) {
      var desk = DESKS[item % 6], it = until(function () {
        var five = r.sample(desk[1], 5), stopped = range(0, 5).filter(function (i) { return /[AD]/.test(five[i][0]); }), rest;
        if (stopped.length < 2 || stopped.length > 3) return null;
        var two = r.sample(stopped, 2).sort();
        rest = range(0, 5).filter(function (i) { return !has(two, i) && five[i][0] !== 'A'; });
        if (!rest.length || (item % 3 === 0 && five[two[0]][0] === five[two[1]][0]) || uniq(five.map(function (x) { return x[0]; })).length < 3) return null;
        return { five: five, two: two, z: r.pick(rest) };
      });
      var five = it.five, letter = function (i) {
        var x = five[i], hint = (i + 1) + ': ' + { A: 'how much of the work was done when the machine stopped?', C: 'would this be right if nobody else were there, and nothing had stopped?', D: 'what had been said or sent before the power went?', I: x[2] }[x[0]];
        return pick('report ' + (i + 1), ['A', 'C', 'I', 'D'], x[0], ['A', 'C', 'I', 'D'].filter(function (l) { return l !== x[0]; }).map(function (l) { return [l, hint]; }));
      };
      var far = it.two.map(function (i) { var a = five[i][0] === 'A' ? 1 : 2; return pick('report ' + (i + 1), FAR, FAR[a], FAR.filter(function (f, j) { return j !== a; }).map(function (f) { return [f, (i + 1) + ': ' + (a === 1 ? 'what is there by now, and what is missing?' : 'what had been said or sent before the power went?')]; })); });
      var z = five[it.z][0], order = r.shuffle(['A', 'C', 'I', 'D']), why = {
        C: { A: 'It was written as a whole. What is wrong with it all the same?', I: 'A lock makes others wait. Was anybody else there?', D: 'The log notes what happens. Does it turn anything down?' },
        I: { A: 'Each of the two did its own work to the end. What came between them?', C: 'Is there anything wrong with one of the rows by itself?', D: 'The log notes what happens. Does it make anybody wait?' },
        D: { A: 'It was done as a whole, and confirmed. What does the machine need when it starts again?', C: 'Was there anything wrong with the row itself?', I: 'A lock makes others wait. Was anybody else there?' }
      }[z];
      return {
        spec: { desk: item % 6, reports: five.map(function (x) { return x[1]; }), stopped: it.two.map(function (i) { return i + 1; }), help: it.z + 1 },
        stem: [P(desk[0] + ' Which promise was broken each time: A, C, I or D?'), TABLE(['', 'the report'], five.map(function (x, i) { return [String(i + 1), '“' + x[1] + '”']; }))],
        parts: [
          part('Choose a letter for each report.', [[letter(0), letter(1)], [letter(2), letter(3)], [letter(4)]], { rule: 'One mark for reports 1 and 2, one for 3 and 4, and one for 5.', show: [TABLE(['', 'letter', 'because'], five.map(function (x, i) { return [String(i + 1), x[0], REASON[x[0]]]; }))] }),
          part('In reports ' + (it.two[0] + 1) + ' and ' + (it.two[1] + 1) + ' a machine stopped. How far had the work got each time?', [far]),
          part('What keeps a trouble like that of report ' + (it.z + 1) + ' away?', [[pick('it needs', order.map(function (l) { return HELPS[l]; }), HELPS[z], order.filter(function (l) { return l !== z; }).map(function (l) { return [HELPS[l], why[l]]; }))]])
        ]
      };
    }
  });
});
