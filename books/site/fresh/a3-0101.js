/* The fresh questions of unit A3.1.1, relational databases: features, benefits and limits. Only the page of this unit loads this script:
   see "Fresh questions" in site/README.md.
   This unit prints no program. tools/fresh/a3_0101.py answers each question again in another way: it types the rows of each question into
   SQLite and follows the keys with joins, writes every row of a book to count its cells, and reads the stories and the kinds of data as words. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, seq = K.seq, P = K.P, TABLE = K.TABLE, range = K.range, nf = K.nf, sorted = K.sorted;
  K.listings('A3.1.1', {}, {});

  function until(f) { var tries = 0, x; do { x = f(); tries += 1; if (tries > 60000) throw new Error('no question after 60,000 tries'); } while (!x); return x; }
  function others(all, right) { return all.filter(function (x) { return x !== right; }); }
  function has(a, x) { return a.indexOf(x) >= 0; }
  function uniq(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }); }
  function times(a, x) { return a.filter(function (y) { return y === x; }).length; }
  function total(a) { return a.reduce(function (x, y) { return x + y; }, 0); }
  function and(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function mono(t) { return '`' + t + '`'; }
  function capital(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
  function DB(items) { return { t: 'db', items: items }; }
  function T(name, cols, rows, more) { var t = { p: 'table', name: name, cols: cols, rows: rows }, k; for (k in more || {}) t[k] = more[k]; return t; }
  function setOf(label, right, wrong) { var f = seq(label, right, wrong.map(function (w) { return [w[0].slice(), w[1]]; })); f.set = true; return f; }   // a row whose order does not count
  function wrongs(all, right, say) { return others(all, right).map(function (o) { return [o, say(o)]; }); }

  // ---------- question 1: a key is followed from either end ----------
  var HELMETS = ['horns', 'a beak', 'wings', 'a crown', 'a lion', 'a dragon', 'an eagle', 'spikes', 'a moustache', 'a unicorn', 'feathers', 'a sun'];
  var MADE = ['Augsburg', 'Greenwich', 'Innsbruck', 'Milan', 'Nuremberg', 'Toledo'], WHO = ['film', 'festival', 'museum', 'opera', 'school'];
  var TOWNS = ['Basel', 'Bergen', 'Cork', 'Ghent', 'Graz', 'Leeds', 'Lyon', 'Porto', 'Tartu', 'Turin'];
  kind('A3.1.1', {
    id: 'follow', q: 1, land: 1, form: 'Trace', tag: 'the end at which you start', keeps: 'three tables and their keys', list: range(0, 60),
    make: function (r, item) {
      var form = item % 3, twin = item % 2 === 0;      // twin: the borrower of part (a) shares its first word with another one
      var it = until(function () {
        var no = sorted(r.sample(range(1, 13), 7)), heads = r.sample(HELMETS, 7), from = r.sample(MADE, 3);
        var suits = no.map(function (n, i) { return [n, heads[i], r.pick(from)]; });
        var two = r.pick(WHO), who = r.shuffle([two, two].concat(r.sample(others(WHO, two), 3))), at = r.sample(TOWNS, 5);
        var people = who.map(function (w, i) { return [i + 1, w, at[i]]; }), first = r.int(31, 78), lent = r.sample(no, 5);
        var loans = lent.map(function (n, i) { return [first + i, n, r.int(1, 5), r.int(3, 28)]; });
        var A = r.pick(loans), B = r.pick(loans), town = r.pick(from), home = suits.filter(function (s) { return s[2] === town; });
        function of(p) { return loans.filter(function (l) { return l[2] === p; }).length; }
        if (uniq(suits.map(function (s) { return s[2]; })).length < 3 || range(1, 6).every(function (p) { return of(p) < 2; })) return null;
        if (A === B || A[1] === A[2] || (people[A[2] - 1][1] === two) !== twin || A[2] === B[2] || B[1] === B[2]) return null;
        if (form === 1 && of(B[2]) !== 1) return null;
        if (form === 2 && (home.length < 2 || !home.some(function (s) { return has(lent, s[0]); }))) return null;
        return { suits: suits, loans: loans, people: people, A: A, B: B, town: town, home: home, lent: lent, two: two };
      });
      function suit(n) { return it.suits.filter(function (s) { return s[0] === n; })[0]; }
      var heads = it.suits.map(function (s) { return s[1]; }), from = uniq(it.suits.map(function (s) { return s[2]; })).sort(), who = uniq(it.people.map(function (p) { return p[1]; })).sort(), at = it.people.map(function (p) { return p[2]; }).sort();
      var a = it.A, s = suit(a[1]), p = it.people[a[2] - 1], b = it.B, sb = suit(b[1]), pb = it.people[b[2] - 1], out = it.home.filter(function (x) { return has(it.lent, x[0]); }).length;
      function loan(no, hint) {
        return num('loan', no, [[sb[0], 'The loan: that is the number of the suit. In which row of Loan does it stand?'], [b[2], 'The loan: that is the number of the borrower. In which row of Loan does it stand?']]
          .concat(others(it.loans.map(function (l) { return l[0]; }), no).map(function (n) { return [n, hint]; })));
      }
      function helmet(right, lentTo, which) {
        return pick('helmet', heads, right, wrongs(heads, right, function (o) {
          var n = it.suits[heads.indexOf(o)][0];
          return n === lentTo ? 'The helmet: ' + n + ' is the number of the borrower here. Which number leads to Suit?' : 'The helmet: which number stands in `suit_no` beside ' + which + '? Look for it in Suit.';
        }));
      }
      function town(right, person, which) {
        return pick('town', at, right, wrongs(at, right, function (o) {
          var x = it.people.filter(function (y) { return y[2] === o; })[0];
          return 'The town: ' + (x[1] === person[1] ? 'there are two ' + x[1] + 's in Borrower. Which number stands in `lent_to` beside ' + which + '?' : 'which number stands in `lent_to` beside ' + which + '? Read its row in Borrower to the end.');
        }));
      }
      return {
        spec: { suits: it.suits, loans: it.loans, borrowers: it.people, loan: a[0], ask: form === 0 ? { helmet: sb[1] } : form === 1 ? { who: pb[1], town: pb[2] } : { made_in: it.town } },
        stem: [
          P('A castle lends out its suits of armour. These are its three tables today.'),
          DB([T('Suit', ['_suit_no', 'helmet', 'made_in'], it.suits), T('Loan', ['_loan_no', 'suit_no*', 'lent_to*', 'days'], it.loans), T('Borrower', ['_borrower_id', 'who', 'town'], it.people)]),
          P('In Loan, `suit_no` leads to Suit, and `lent_to` leads to Borrower. A suit that is not in Loan stands in the castle.')
        ],
        parts: [
          part('Loan ' + a[0] + ': which suit is it, and who has it now?', [
            [helmet(s[1], a[2], 'loan ' + a[0]), pick('made in', from, s[2], wrongs(from, s[2], function () { return 'Made in: read on in the row of Suit that `suit_no` leads to.'; }))],
            [pick('borrower', who, p[1], wrongs(who, p[1], function (o) { var x = it.people[a[1] - 1]; return x && x[1] === o ? 'The borrower: ' + a[1] + ' is the number of the suit here. Which number leads to Borrower?' : 'The borrower: which number stands in `lent_to` beside loan ' + a[0] + '?'; })), town(p[2], p, 'loan ' + a[0])]
          ], { rule: 'One mark for the suit, and one for the borrower.', why: 'Loan ' + a[0] + ' holds suit ' + a[1] + ' and borrower ' + a[2] + '.' }),
          form === 0 ? part('Who has the suit whose helmet has ' + sb[1] + '?', [[loan(b[0], 'The loan: which number does the suit with this helmet have? Look for it in `suit_no`.'), town(pb[2], pb, 'this loan')]], { why: 'Suit ' + b[1] + ' stands in loan ' + b[0] + ', and the borrower there is ' + b[2] + '.' })
            : form === 1 ? part('The ' + pb[1] + ' in ' + pb[2] + ' has one suit. Which loan is it, and what does the helmet have?', [[loan(b[0], 'The loan: which number does this borrower have? Look for it in `lent_to`.'), helmet(sb[1], b[2], 'this loan')]], { why: 'Borrower ' + b[2] + ' stands in loan ' + b[0] + ', and the suit there is ' + b[1] + '.' })
              : part('Look at the suits that were made in ' + it.town + '. How many of them are out on loan, and how many stand in the castle?', [[
                num('on loan', out, [[it.home.length, 'On loan: look for the number of each of them in Loan.'], [5, 'On loan: those are all loans. Which suits were made in ' + it.town + '?'], [0, 'On loan: look for the number of each of them in Loan.']].concat(range(1, 5).map(function (n) { return [n, 'On loan: write down the numbers of the suits from ' + it.town + ' first. Which of them stand in Loan?']; }))),
                num('in the castle', it.home.length - out, [[2, 'In the castle: those are all suits that are not in Loan. Which of them come from ' + it.town + '?'], [it.home.length, 'In the castle: does none of them stand in Loan?'], [7 - it.home.length, 'In the castle: those are the suits from other towns.']].concat(range(0, 6).map(function (n) { return [n, 'In the castle: take the suits from ' + it.town + ' one by one. Which of their numbers are not in Loan?']; })))
              ]], { why: 'From ' + it.town + ' come the suits ' + and(it.home.map(function (x) { return String(x[0]); })) + '. In Loan ' + (out === 1 ? 'stands ' : 'stand ') + and(it.home.filter(function (x) { return has(it.lent, x[0]); }).map(function (x) { return String(x[0]); })) + '.' })
        ]
      };
    }
  });

  // ---------- question 2: cells in one sheet and in three tables ----------
  kind('A3.1.1', {
    id: 'cells', q: 2, land: 1, form: 'Predict', tag: 'the number of rows', keeps: 'one sheet, and three tables', list: range(0, 60),
    make: function (r, item) {
      var comes = item % 3, nights = 1 + Math.floor(item / 3) % 2, wide = Math.floor(item / 6) % 4;      // comes: nobody is new, the hedgehog is new, the helper is new as well
      var hog = ['garden', 'cage'].concat(wide % 2 ? [r.pick(['found_on', 'age'])] : []), helper = ['called'].concat(wide < 2 ? ['phone'] : []), more = ['day', 'grams'].concat(r.bool() ? [r.pick(['eaten', 'hour'])] : []);
      var sheet = ['weighing_no'].concat(more, ['hedgehog_no'], hog, ['helper'], helper.slice(1)), S = sheet.length, H = 1 + hog.length, L = 1 + helper.length, W = 3 + more.length;
      var h = r.int(6, 12), k = r.int(2, 4), w = h * nights, h2 = r.pick([20, 30, 40, 50, 60]), k2 = r.int(5, 9), w2 = h2 * r.pick([20, 30, 40, 50]);
      var small = h * H + k * L + w * W, big = [S * w2, W * w2, H * h2, L * k2], all = big[1] + big[2] + big[3], fresh = W + (comes > 0 ? H : 0) + (comes > 1 ? L : 0);
      function product(rows, cols) { return nf(rows) + ' × ' + cols; }
      return {
        spec: { sheet: sheet, tables: [['Hedgehog', ['hedgehog_no'].concat(hog)], ['Helper', ['helper_id'].concat(helper)], ['Weighing', ['weighing_no', 'hedgehog_no', 'helper_id'].concat(more)]], first: [h, k, w], winter: [h2, k2, w2], comes: comes },
        stem: [
          P('A clinic weighs its hedgehogs in the evening. Its book can be one sheet, with a row for each weighing:'),
          DB([{ p: 'rel', name: 'Sheet', cols: sheet }]),
          P('Or it can be three tables:'),
          DB([{ p: 'rel', name: 'Hedgehog', cols: ['_hedgehog_no'].concat(hog) }, { p: 'rel', name: 'Helper', cols: ['_helper_id'].concat(helper) }, { p: 'rel', name: 'Weighing', cols: ['_weighing_no', 'hedgehog_no*', 'helper_id*'].concat(more) }])
        ],
        parts: [
          part((nights === 1 ? 'On the first evening there are ' : 'After two evenings there are ') + h + ' hedgehogs and ' + k + ' helpers, and each animal has been weighed ' + (nights === 1 ? 'once' : 'twice') + '. How many cells have been filled in?', [[
            num('in the sheet', S * w, [[w, 'The sheet: that is the number of its rows. How many cells does each row have?'], [S, 'The sheet: that is one row. How many rows are there?'], nights === 2 && [S * h, 'The sheet: how many rows does each hedgehog have after two evenings?'], [(S + 1) * w, 'The sheet: how many columns does it have?'], [(S - 1) * w, 'The sheet: how many columns does it have?'], [small, 'The sheet: that is the number for the tables.'], [S * (h + k), 'The sheet: what does a row stand for?']]),
            num('in the three tables', small, [[w * W, 'The tables: the other two have cells as well.'], [h * H + k * L, 'The tables: and the cells of Weighing?'], [h * H + w * W, 'The tables: and the cells of Helper?'], [k * L + w * W, 'The tables: and the cells of Hedgehog?'], nights === 2 && [h * H + k * L + h * W, 'The tables: how many rows does Weighing have after two evenings?'], [S * w, 'The tables: that is the number for the sheet.'], [(H + L + W) * w, 'The tables: does each of them have a row for each weighing?'], [h + k + w, 'The tables: those are the rows. How many cells does each row have?']])
          ]], { why: 'The sheet: ' + product(w, S) + ' = ' + nf(S * w) + '. The tables: ' + product(h, H) + ' + ' + product(k, L) + ' + ' + product(w, W) + ' = ' + nf(small) + '. ' + (small > S * w ? 'So far the tables have more cells, because each hedgehog and each helper has a row there as well.' : small < S * w ? 'The sheet has more cells already: each garden stands there twice.' : 'So far both have the same number of cells.') }),
          part('After the winter there have been ' + h2 + ' hedgehogs, ' + k2 + ' helpers and ' + nf(w2) + ' weighings. How many cells have been filled in by now?', [
            [num('the sheet', big[0], [[w2, 'The sheet: that is the number of its rows. How many cells does each row have?'], [(S + 1) * w2, 'The sheet: how many columns does it have?'], [(S - 1) * w2, 'The sheet: how many columns does it have?'], [big[1], 'The sheet: that is the number for Weighing. Which columns does the sheet have besides?'], [S * h2, 'The sheet: what does a row stand for?']]),
              num('Weighing', big[1], [[w2, 'Weighing: that is the number of its rows. How many cells does each row have?'], [(W + 1) * w2, 'Weighing: how many columns does this table have?'], [(W - 1) * w2, 'Weighing: how many columns does this table have?'], [(W - 2) * w2, 'Weighing: the two numbers that lead to the other tables are cells too.'], [big[0], 'Weighing: that is the number for the sheet. Where does the garden stand in the tables?'], [W * h2, 'Weighing: what does a row of this table stand for?']])],
            [num('Hedgehog', big[2], [[h2, 'Hedgehog: that is the number of its rows. How many cells does each row have?'], [H * w2, 'Hedgehog: does an animal get a new row at each weighing?'], [(H - 1) * h2, 'Hedgehog: how many columns does this table have?'], [(H + 1) * h2, 'Hedgehog: how many columns does this table have?'], [h * H, 'Hedgehog: that was at the start. How many animals have there been by now?']]),
              num('Helper', big[3], [[k2, 'Helper: that is the number of its rows. How many cells does each row have?'], [L * w2, 'Helper: does a helper get a new row at each weighing?'], [(L - 1) * k2, 'Helper: how many columns does this table have?'], [(L + 1) * k2, 'Helper: how many columns does this table have?'], [k * L, 'Helper: that was at the start. How many helpers have there been by now?']]),
              num('the three together', all, [[big[1] + big[2], 'Together: one of the three is missing.'], [big[1] + big[3], 'Together: one of the three is missing.'], [big[2] + big[3], 'Together: one of the three is missing.'], [all + big[0], 'Together: only the three tables, without the sheet.'], [big[0], 'Together: that is the number for the sheet.']])]
          ], { rule: 'One mark for the sheet and Weighing, and one for the other three.', why: 'The sheet: ' + product(w2, S) + '. The tables: ' + product(w2, W) + ', ' + product(h2, H) + ' and ' + product(k2, L) + '. The sheet writes the garden of an animal again at each weighing.' }),
          part(['One more weighing: this hedgehog and this helper are in the book already.', 'A new hedgehog comes in, and a helper who is in the book already weighs it for the first time.', 'A new hedgehog comes in, and a new helper weighs it for the first time.'][comes] + ' How many new cells are filled in?', [[
            num('new cells in the sheet', S, [[1, 'The sheet: that is one row. How many cells does it have?'], [2, 'The sheet: how many new rows does one weighing bring?'], [S + 1, 'The sheet: how many columns does it have?'], [S - 1, 'The sheet: how many columns does it have?'], [W, 'The sheet: that is a row of Weighing. Which columns does the sheet have besides?'], [2 * S, 'The sheet: how many new rows does one weighing bring?'], [S * (comes + 1), 'The sheet: how many new rows does one weighing bring?']]),
            num('new cells in the tables', fresh, [
              [W, 'The tables: that is the new row of Weighing. Who is new to the book?'], [W + H, comes === 0 ? 'The tables: is the hedgehog new to the book?' : 'The tables: who else is new to the book?'], [W + H + L, comes === 0 ? 'The tables: is the hedgehog new to the book? Is the helper?' : 'The tables: is the helper new to the book?'], [W + L, comes === 0 ? 'The tables: is the helper new to the book?' : 'The tables: who is new to the book, the hedgehog or the helper?'],
              [H, 'The tables: and the new row of Weighing?'], [H + L, 'The tables: and the new row of Weighing?'], [1, 'The tables: that is a row. How many cells does it have?'], [comes + 1, 'The tables: those are the rows. How many cells does each of them have?'], [S, 'The tables: that is the row of the sheet. What stands in a row of Weighing?'], [fresh + 1, 'The tables: how many columns does each of them have?'], [fresh - 1, 'The tables: how many columns does each of them have?']
            ])
          ]], { why: ['One new row in Weighing, and nothing else: the rows of the hedgehog and of the helper are there.', 'A new row in Hedgehog (' + H + ' cells), and one in Weighing (' + W + ').', 'A new row in Hedgehog (' + H + ' cells), one in Helper (' + L + ') and one in Weighing (' + W + ').'][comes] })
        ]
      };
    }
  });

  // ---------- question 3: what has no row in the sheet ----------
  var DOORS = ['red', 'blue', 'green', 'yellow', 'white', 'orange', 'black', 'brown'];
  kind('A3.1.1', {
    id: 'norow', q: 3, land: 2, form: 'Why like that?', tag: 'what is looked for', keeps: 'the same facts, in a sheet and in tables', list: range(0, 60),
    make: function (r, item) {
      var free = [1, 2, 1, 0, 1, 2][item % 6], lost = [1, 0, 1, 2][Math.floor(item / 6) % 4], N = 6 + Math.floor(item / 24) % 2, less = item % 5 > 0 && free + lost > 0;      // free: yurts without a stay. lost: yurts that the sheet loses with the two stays. less: the family finds fewer in the sheet
      var it = until(function () {
        var all = range(1, N + 1), none = sorted(r.sample(all, free)), used = all.filter(function (y) { return !has(none, y); }), M = r.int(8, 9), first = r.int(21, 64), doors = r.sample(DOORS, N), family = r.int(3, 5);
        var at = r.shuffle(used.concat(range(0, M - used.length).map(function () { return r.pick(used); })));
        var yurts = all.map(function (y, i) { return [y, doors[i], r.int(2, 7)]; }), stays = at.map(function (y, i) { return [first + i, y, r.int(1, 6)]; });
        var two = sorted(r.sample(range(0, M), 2)), left = at.filter(function (y, i) { return !has(two, i); }), gone = used.filter(function (y) { return !has(left, y); });
        if (gone.length !== lost || at.some(function (y, i) { return i && y === at[i - 1]; })) return null;
        var fits = all.filter(function (y) { return yurts[y - 1][2] >= family; }), seen = fits.filter(function (y) { return has(left, y); }), before = fits.filter(function (y) { return has(at, y); });
        if (!seen.length || fits.length > 5 || has([seen.length, fits.length], family) || less !== (seen.length < fits.length) || (less && lost && seen.length === before.length)) return null;
        return { none: none, used: used, yurts: yurts, stays: stays, at: at, two: two, left: left, gone: gone, fits: fits, seen: seen, before: before, family: family };
      });
      var nos = it.two.map(function (i) { return it.stays[i][0]; }), right = it.none.length ? it.none.map(String) : ['none'], f = it.family, rowsSeen = it.left.filter(function (y) { return has(it.fits, y); }).length;
      var wrong = it.none.length > 1 ? it.none.map(function (y) { return [[y], 'Yurt ' + y + ' is right. Look for the other numbers in Stay once more.']; }) : [];
      wrong = wrong.concat(it.used.map(function (y) { return [[y], 'Yurt ' + y + ': look for this number in the column `yurt_no` of Stay.']; }));
      if (it.none.length) wrong = wrong.concat(it.used.map(function (y) { return [sorted(it.none.concat([y])), 'Yurt ' + y + ': look for this number in the column `yurt_no` of Stay.']; }), [[['none'], 'Go through the numbers of the yurts one by one. Does each of them stand in Stay?'], [[0], 'Go through the numbers of the yurts one by one. Does each of them stand in Stay?']]);
      else wrong = wrong.concat([[[0], 'Type the word none when every yurt is there.']]);
      return {
        spec: { yurts: it.yurts, stays: it.stays, cancelled: nos, family: f },
        stem: [
          P('Guests rent the yurts on a meadow. A yurt is a round tent of felt. These are the two tables:'),
          DB([T('Yurt', ['_yurt_no', 'door', 'beds'], it.yurts), T('Stay', ['_stay_no', 'yurt_no*', 'nights'], it.stays)]),
          P('A friend of the owner has the same stays in one sheet, with a row for each stay: `stay_no`, `nights`, `yurt_no`, `door`, `beds`.')
        ],
        parts: [
          part('Which yurts stand nowhere in the sheet? Type the numbers, or none.', [[setOf('yurts', right, wrong)]], { why: 'A row of the sheet stands for a stay. ' + (it.none.length ? 'A yurt without a stay has no row there, so nobody can read how many beds it has.' : 'So far each yurt has a stay, so each of them has a row there.') }),
          part('Stays ' + and(nos.map(String)) + ' are cancelled, and their two rows go. Then a family asks for a yurt with ' + f + ' beds or more. How many such yurts can you still find?', [[
            num('in the sheet', it.seen.length, [
              [rowsSeen, 'The sheet: count the yurts, and not the rows.'], [it.fits.length, 'The sheet: does each of these yurts still have a stay?'], [it.before.length, 'The sheet: that was before the two rows went.'], [it.yurts.length, 'The sheet: how many beds does the family need?'], [0, 'The sheet: go through the stays that are left. How many beds does each of these yurts have?']
            ].concat(range(1, 6).map(function (n) { return [n, 'The sheet: go through the stays that are left. How many beds does each of these yurts have?']; }))),
            num('in the tables', it.fits.length, [
              [it.seen.length, 'The tables: does a yurt lose its row in Yurt when a stay is cancelled?'], [it.yurts.length, 'The tables: how many beds does the family need?'], [it.yurts.filter(function (y) { return y[2] > f; }).length, 'The tables: a yurt with exactly ' + f + ' beds will do as well.'], [it.yurts.filter(function (y) { return y[2] === f; }).length, 'The tables: a yurt with more beds will do as well.'], [0, 'The tables: look at `beds` in Yurt.']
            ].concat(range(1, 7).map(function (n) { return [n, 'The tables: look at `beds` in Yurt.']; })))
          ]], {
            show: [TABLE(['yurt', 'beds', 'stays', 'after the two go'], it.yurts.map(function (y) { return [String(y[0]), String(y[2]), String(times(it.at, y[0])), String(times(it.left, y[0]))]; }))],
            why: it.seen.length < it.fits.length ? 'In the tables a yurt keeps its row, with or without a stay. In the sheet it stands only beside a stay.' : 'This time each of these yurts still has a stay, so the sheet shows them all.'
          })
        ]
      };
    }
  });

  // ---------- question 4: what the pigeons are called, in place of their numbers ----------
  var CALLED = ['Ash', 'Bolt', 'Cloud', 'Clover', 'Comet', 'Ember', 'Nutmeg', 'Pebble', 'Pepper', 'Thunder'], FEATHERS = ['grey', 'white', 'black', 'brown', 'red', 'silver', 'spotted', 'blue'], LOFTS = ['mill', 'church', 'harbour', 'school', 'farm', 'tower', 'bridge', 'station'];
  var ONCE = [[1, 0, 0], [0, 1, 1], [0, 1, 0], [1, 0, 1], [0, 0, 1], [1, 1, 0], [0, 0, 0], [1, 1, 1]];
  kind('A3.1.1', {
    id: 'unclear', q: 4, land: 2, form: 'Sabo', bug: true, tag: 'what stands in the foreign key', keeps: 'the same flights', list: range(0, 60),
    make: function (r, item) {
      var same = [[2], [2, 2], [2], [3], [2], [2, 2]][item % 6], forgot = ['known', 'new', 'known', 'double'][Math.floor(item / 6) % 4], once = ONCE[(item + Math.floor(item / 8)) % 8];      // once: does no value of colour, loft and hatched stand twice
      var it = until(function () {
        var N = 7, pool = r.shuffle(CALLED), names = [];
        same.forEach(function (n) { var w = pool.pop(); range(0, n).forEach(function () { names.push(w); }); });
        while (names.length < N) names.push(pool.pop());
        names = r.shuffle(names);
        function column(values, alone) { var v = r.sample(values, alone ? N : N - r.int(1, 2)); while (v.length < N) v.push(r.pick(v)); return r.shuffle(v); }
        var days = column(sorted(r.sample(range(1, 29), 9)), once[2]), rings = sorted(r.sample(range(11, 90), N)), month = r.pick(['April', 'May', 'June']);
        var colour = column(FEATHERS, once[0]), loft = column(LOFTS, once[1]), birds = rings.map(function (n, i) { return [n, names[i], colour[i], loft[i], days[i] + ' ' + month]; });
        var M = 10, at = r.shuffle(range(0, N).concat(range(0, M - N).map(function () { return r.int(0, N - 1); }))), first = r.int(201, 480);
        var flights = at.map(function (i, j) { return [first + j, names[i], 5 * r.int(8, 80)]; }), dim = at.filter(function (i) { return times(names, names[i]) > 1; }).length;
        var clear = uniq(names).filter(function (w) { return times(names, w) === 1; }), twice = uniq(names).filter(function (w) { return times(names, w) > 1; });
        var late = r.pick(forgot === 'known' ? clear : forgot === 'double' ? twice : pool), ring = r.int(11, 89), plus = forgot === 'known' ? flights.filter(function (f) { return f[1] === late; }).length : 0;
        var sure = [2, 3, 4].every(function (c, k) { return once[k] || birds.some(function (b) { return has(clear, b[1]) && birds.filter(function (x) { return x[c] === b[c]; }).length > 1; }); });      // a bird that has flown for certain shares its colour, its loft or its day
        if (has(rings, ring) || dim > 7 || !sure) return null;
        return { birds: birds, flights: flights, names: names, dim: dim, late: late, ring: ring, plus: plus, twice: twice };
      });
      var M = it.flights.length, cols = ['colour', 'loft', 'hatched'];
      function rowsOf(w) { return it.flights.filter(function (f) { return f[1] === w; }).length; }
      return {
        spec: { pigeons: it.birds, flights: it.flights, forgotten: [it.ring, it.late] },
        stem: [
          P('A club lets its pigeons race home. In the table Flight, `pigeon` held the number on the ring of the bird. Last night somebody typed in what each bird is called instead.'),
          DB([T('Pigeon', ['_ring_no', 'called', 'colour', 'loft', 'hatched'], it.birds), T('Flight', ['_flight_no', 'pigeon', 'km'], it.flights)])
        ],
        parts: [
          part('For how many of the ' + M + ' flights can nobody say any more which pigeon it was?', [[num('flights', it.dim, [
            [it.twice.length, 'How many flights do they have together?'], [total(it.twice.map(function (w) { return times(it.names, w); })), 'Is that the number of the pigeons? How many flights do they have?'], [M - it.dim, 'Those are the flights that are still clear.'], [M, 'Some pigeons are called like no other. Their flights are still clear.'], [0, 'Look down the column `called` of Pigeon. Is each word there only once?']
          ].concat(it.twice.map(function (w) { return [rowsOf(w), 'Look down the column `called` of Pigeon once more. Which other word stands there twice?']; }), range(1, 10).map(function (n) { return [n, 'Which words stand more than once in `called`? Count the flights with these words.']; })))]],
            { show: [DB([T('Flight', ['_flight_no', 'pigeon', 'km'], it.flights, { on: it.flights.map(function (f, i) { return has(it.twice, f[1]) ? 'r' + (i + 1) : ''; }).filter(Boolean), cap: 'The flights that are not clear' })])], why: it.twice.map(function (w, i) { return (i ? 'two are' : { 2: 'Two', 3: 'Three' }[times(it.names, w)] + ' pigeons are') + ' called ' + w; }).join(', and ') + '.' }),
          part('Suppose that Flight held the colour, the loft or the day of hatching in place of the number. With these ' + it.birds.length + ' pigeons, would every flight be clear?', [cols.map(function (c, j) {
            var v = it.birds.map(function (b) { return b[j + 2]; }), yes = uniq(v).length === v.length;
            return pick(mono(c), ['yes', 'no'], yes ? 'yes' : 'no', [[yes ? 'no' : 'yes', mono(c) + ': read down this column of Pigeon. Does one value stand there twice?']]);
          })], { why: 'A column will do when none of its values stands twice. Today that may be luck. The number on the ring is made so that it never happens.' }),
          part('The row of one pigeon was forgotten: ring ' + it.ring + ', called ' + it.late + '. With this row in Pigeon, for how many of the ' + M + ' flights can nobody say which pigeon it was?', [[num('flights', it.dim + it.plus, [
            [it.dim, 'Which flights were clear until now, and are not clear any more?'], it.plus ? [it.plus, 'Those are the flights that come on top. What about the others?'] : null, [it.dim + 1, it.plus ? 'How many flights say ' + it.late + '?' : 'Was one of the flights clear before, and is not clear now?'], [M, 'Some pigeons are still called like no other.'], [rowsOf(it.late), 'What about the flights that were unclear before?'], [0, 'What about the flights that were unclear before?']
          ].concat(range(1, 10).map(function (n) { return [n, 'Begin with your answer to (a). Was anything that says ' + it.late + ' clear until now?']; })))]],
            { why: it.plus ? 'Until now one pigeon was called ' + it.late + ', and now there are two. So ' + (it.plus === 1 ? 'one more flight is' : it.plus + ' more flights are') + ' unclear.' : has(it.twice, it.late) ? 'The flights that say ' + it.late + ' were unclear before.' : 'No flight says ' + it.late + ', so nothing changes.' })
        ]
      };
    }
  });

  // ---------- question 5: a table between two others ----------
  var CARTS = [['green', 'the green cart'], ['blue', 'the blue cart'], ['yellow', 'the yellow cart'], ['striped', 'the striped cart'], ['with a bell', 'the cart with the bell'], ['with a flag', 'the cart with the flag'], ['with a lamp', 'the cart with the lamp'], ['with a horn', 'the cart with the horn'], ['with a roof', 'the cart with the roof']];
  var PLACES = ['opera', 'bus station', 'old gate', 'bridge', 'cinema', 'market hall', 'fountain', 'harbour', 'museum', 'library'];
  var RULES = {
    both: 'A cart may have several corners, and several carts may share a corner.',
    corner: 'A cart may have several corners, but each corner is for one cart only.',
    cart: 'Several carts may share a corner, but each cart gets one corner only.'
  };
  kind('A3.1.1', {
    id: 'link', q: 5, land: 2, form: 'Translate', tag: 'a table between two others', keeps: 'two tables, and the numbers in them', list: range(0, 60),
    make: function (r, item) {
      var rule = ['both', 'corner', 'cart'][item % 3], shape = { both: [[1, 2], [1, 1], [2, 1], [1, 3]], corner: [[1, 2], [1, 1], [1, 2], [1, 2]], cart: [[2, 1], [1, 1], [2, 1], [2, 1]] }[rule][Math.floor(item / 3) % 4];
      var it = until(function () {
        var carts = r.sample(CARTS, 6).map(function (c, i) { return [i + 1, c[0], c[1]]; }), nos = sorted(r.sample(range(1, 10), 7)), at = r.sample(PLACES, 7), places = nos.map(function (n, i) { return [n, at[i]]; });
        var rows = rule === 'corner' ? r.sample(nos, 5).map(function (n) { return [r.int(1, 6), n]; }) : rule === 'cart' ? r.sample(range(1, 7), 4).map(function (c) { return [c, r.pick(nos)]; }) : range(0, 7).map(function () { return [r.int(1, 6), r.pick(nos)]; });
        var c = rows.map(function (x) { return x[0]; }), n = rows.map(function (x) { return x[1]; }), keys = rows.map(String);
        if (uniq(keys).length < rows.length || (uniq(c).length < c.length) !== (rule !== 'cart') || (uniq(n).length < n.length) !== (rule !== 'corner')) return null;
        rows.sort(function (x, y) { return x[0] - y[0] || x[1] - y[1]; });
        var read = r.pick(rows), other = carts[read[1] - 1];
        if (read[0] === read[1] || !other || !has(nos, read[0])) return null;      // read the wrong way round, the row names a cart and a corner too
        var who = sorted(r.sample(range(1, 7), shape[0])), where = sorted(r.sample(nos, shape[1]));
        if (who.some(function (x) { return where.some(function (y) { return has(keys, x + ',' + y); }); })) return null;
        if (rule === 'corner' && where.some(function (y) { return has(n, y); })) return null;
        if (rule === 'cart' && who.some(function (x) { return has(c, x); })) return null;
        if (who.join() === where.join()) return null;
        return { carts: carts, places: places, rows: rows, read: read, who: who, where: where, nos: nos };
      });
      var looks = it.carts.map(function (c) { return c[1]; }), at = it.places.map(function (p) { return p[1]; }), count = it.who.length * it.where.length;
      function place(n) { return it.places.filter(function (p) { return p[0] === n; })[0][1]; }
      function phrase(n) { return it.carts[n - 1][2]; }
      var names = it.who.map(phrase), to = it.where.map(function (n) { return 'at the ' + place(n); });
      var news = capital(and(names)) + (it.who.length > 1 ? ' both get' : ' gets') + (it.where.length > 1 ? ' the corners ' : ' the corner ') + and(to) + '.';
      var look = it.read[0], spot = it.read[1], key = { both: 'both together', corner: 'corner_no alone', cart: 'cart_no alone' }[rule], KEYS = ['cart_no alone', 'corner_no alone', 'both together'];
      function list(label, right, all, what, swapped) {
        var wrong = [[swapped, capital(what) + ': those are the numbers for the other column.']];
        if (right.length > 1) right.forEach(function (x) { wrong.push([[x], capital(what) + ': the sentence names more than one.']); });
        all.forEach(function (x) { if (!has(right, x)) { if (right.length === 1) wrong.push([[x], capital(what) + ': which number does it have in its own table?']); wrong.push([sorted(right.concat([x])), capital(what) + ': does the sentence name number ' + x + '?']); } });
        return setOf(label, right, wrong);
      }
      return {
        spec: { carts: it.carts.map(function (c) { return [c[0], c[1]]; }), corners: it.places, stands: it.rows, rule: RULES[rule], row: it.read, news: news },
        stem: [
          P('In winter, carts sell hot chestnuts at the corners of a town. The table Stands says which cart may stand at which corner.'),
          DB([T('Cart', ['_cart_no', 'looks'], it.carts.map(function (c) { return [c[0], c[1]]; })), T('Corner', ['_corner_no', 'place'], it.places), T('Stands', [{ id: 'cart_no', key: 'fk', to: 'Cart' }, { id: 'corner_no', key: 'fk', to: 'Corner' }], it.rows)]),
          P('The town has a rule. ' + RULES[rule])
        ],
        parts: [
          part('What does the row ' + mono(look + ', ' + spot) + ' of Stands say?', [[
            pick('the cart', looks, looks[look - 1], wrongs(looks, looks[look - 1], function (o) { return looks.indexOf(o) === spot - 1 ? 'The cart: ' + spot + ' stands under `corner_no`. Which number stands under `cart_no`?' : 'The cart: which number stands under `cart_no`? Look for it in Cart.'; })),
            pick('may stand at the', at, place(spot), wrongs(at, place(spot), function (o) { return o === place(look) ? 'The corner: ' + look + ' stands under `cart_no`. Which number stands under `corner_no`?' : 'The corner: which number stands under `corner_no`? Look for it in Corner.'; }))
          ]]),
          part(news + ' What is new in Stands? Type each number once, with a comma between two numbers.', [[
            num('new rows', count, [[0, 'Rows: where does the database keep this?'], [1, 'Rows: can one cell hold two numbers?'], [count + 1, 'Rows: one row says one cart and one corner.'], [it.who.length + it.where.length, 'Rows: one row says one cart and one corner.'], [2, 'Rows: one row says one cart and one corner.'], [3, 'Rows: one row says one cart and one corner.']]),
            list('cart_no', it.who, range(1, 7), 'the cart', it.where), list('corner_no', it.where, it.nos, 'the corner', it.who)
          ]], { show: [DB([T('Stands', [{ id: 'cart_no', key: 'fk', to: 'Cart' }, { id: 'corner_no', key: 'fk', to: 'Corner' }], [].concat.apply([], it.who.map(function (x) { return it.where.map(function (y) { return [x, y]; }); })), { cap: count === 1 ? 'The new row' : 'The new rows' })])] }),
          part('What is the primary key of Stands by the rule of the town, with no column too many?', [[pick('the key', KEYS, key, [
            rule !== 'cart' && ['cart_no alone', 'Look at the rule. May one cart stand in two rows?'], rule !== 'corner' && ['corner_no alone', 'Look at the rule. May one corner stand in two rows?'], rule !== 'both' && ['both together', 'Look at the rule. Would one of the two columns be enough?']
          ])]], { why: { both: 'A cart may come twice, and so may a corner. Only the pair stands there once.', corner: 'A corner never comes twice, so its number alone names the row. A cart may come twice.', cart: 'A cart never comes twice, so its number alone names the row. A corner may come twice.' }[rule] })
        ]
      };
    }
  });

  // ---------- question 6: what was missing ----------
  var GIVES = [['Concurrency', 'many people write at once, and nothing is lost'], ['Security', 'each person sees only what they may see'], ['Integrity', 'a row that points at nothing is turned down'], ['Scalability', 'it still works with a hundred times the data'], ['Transactions', 'a job is done as a whole, or not at all'], ['Less redundancy', 'each fact stands in one place']];
  var ASKS = ['how many people had the list open?', 'no data were lost here, and none were wrong. What did this person see?', 'what does this number point at?', 'what has changed since the early days: the facts, or how many there are?', 'how far had the job got when it stopped?', 'in how many places did this one fact stand?'];
  var HOUSES = [
    { say: 'An opera house had no database for a long time. Four things went wrong.', one: 'The opera house', child: 'Ticket', parents: [['show', 'Show'], ['guest', 'Guest']], most: [[40, 96], [1200, 4800]], lines: [
      ['Two tills had the plan of the seats open. After the second one had saved, the seats that the first one had sold were free again.', 'The bar and the cloakroom both typed in who works tonight. After both had saved, only the names of the bar were there.', 'Two people typed gifts into the list at the same time. In the evening the gifts of one of them were gone.'],
      ['A student who sells programmes for one evening opened a list, and read what each singer earns.', 'A carpenter looked up a delivery, and could read what the doctor writes about the tenor’s throat.', 'Whoever works at the coats could open the list of guests, with the address of each.'],
      ['A ticket was printed for show 178. There is no show 178.', 'A wig is down for singer 55. There is no singer 55.', 'The plan gives Friday’s lamps to helper 31. There is no helper 31.'],
      ['The list was made for 500 guests. With 50,000 guests it does not open any more.', 'The sheet took a second to open in the first year. After 20 years of tickets it takes ten minutes.', 'The list was fine for one small hall. Now it has to hold the seats of 40 halls, and it takes no new row.'],
      ['Two seats were to move from Friday to Sunday. Friday was crossed out, then the power failed. The guests have no seats at all.', 'Two singers were to change roles. After the first half the laptop crashed. Now both have the same role.', '$200 was to go from the wigs to the shoes. It was taken off the wigs, then the power failed. The shoes never got it.'],
      ['The telephone number of the tenor stands in 41 lines. It was changed in 40 of them.', 'The price of the best seats stood in six lists. After the change, one of them still had the old price.', 'The title of an opera stands beside each of its 900 tickets. It was spelt wrongly, and corrected on most of them.']
    ] },
    { say: 'A night train with beds had no database for a long time. Four things went wrong.', one: 'The night train', child: 'Booking', parents: [['trip', 'Trip'], ['passenger', 'Passenger']], most: [[120, 480], [2100, 8600]], lines: [
      ['Two offices had the list of beds open. One sold bed 14, the other saved after it, and bed 14 was free again.', 'The cook and the guard both changed the list of breakfasts. After both had saved, the changes of the cook were gone.', 'Two helpers typed in lost things at the same time. In the morning the things of one of them were missing.'],
      ['A helper in the kitchen looked for an allergy, and could read the passport number of each passenger.', 'A student who makes the beds opened a list, and read what the drivers earn.', 'Whoever sells coffee on the train could open the letters of the passengers who complain.'],
      ['A ticket was sold for carriage 19. There is no carriage 19.', 'A breakfast is down for passenger 9410. There is no passenger 9410.', 'The plan sends driver 88 to Tuesday’s train. There is no driver 88.'],
      ['The list was made for one train a week. Now it has to hold 60 trains a night, and it takes ten minutes to open.', 'The file was made for 300 passengers. With three million it does not open any more.', 'After eleven years of tickets the sheet is so long that it takes no new row.'],
      ['A passenger was to move from Monday to Tuesday. Monday was crossed out, then the power failed. The passenger is on neither list.', 'Two passengers were to change beds. After the first half the laptop crashed. Now both have bed 7.', '$90 was to go back to a passenger. It was taken off the list of the firm, then the power failed. The passenger never got it.'],
      ['The hour of departure stood in seven lists. After the change, two of them still had the old hour.', 'A station has a new name. It stands in 800 rows, and 790 of them have been changed.', 'The telephone number of a driver stands beside each trip of this driver. On some trips it is still the old one.']
    ] }
  ];
  kind('A3.1.1', {
    id: 'missing', q: 6, land: 3, form: 'Gostan', tag: 'what was missing', keeps: 'data that many people rely on', list: range(0, 60),
    make: function (r, item) {
      var h = HOUSES[item % 2], refuse = [1, 2, 0, 1, 2, 3][Math.floor(item / 2) % 6], which = r.sample(range(0, 6), 4), lines = which.map(function (w) { return r.pick(h.lines[w]); }), names = GIVES.map(function (g, i) { return 'ABCDEF'.charAt(i) + ' ' + g[0]; });
      var top = h.most.map(function (m) { return r.int(m[0], m[1]); });
      function slip(meant) { // a digit too many, a digit too few, or two digits that change places
        var s = String(meant), i = r.int(0, s.length - 2), how = r.int(0, 2);
        return Number(how === 0 ? s + r.pick(['0', s.charAt(s.length - 1)]) : how === 1 ? s.slice(0, i) + s.slice(i + 1) : s.slice(0, i) + s.charAt(i + 1) + s.charAt(i) + s.slice(i + 2));
      }
      var slips = until(function () {
        var p = r.shuffle([0, 1, r.int(0, 1)]), x = p.map(function (j) { var meant = r.int(Math.ceil(top[j] / 3), top[j]); return { j: j, meant: meant, typed: slip(meant) }; });
        if (x.some(function (y) { return y.typed === y.meant || y.typed < 2 || (y.typed > top[y.j] && y.typed < top[y.j] * 1.15) || (y.typed <= top[y.j] && y.typed > top[y.j] * 0.95); })) return null;
        if (uniq(x.map(function (y) { return y.typed; })).length < 3 || x.filter(function (y) { return y.typed > top[y.j]; }).length !== refuse) return null;
        return x;
      });
      var WHAT = ['gets in', 'is turned down'];
      function blank(w, i) { return pick(String(i + 1), names, names[w], wrongs(names, names[w], function () { return (i + 1) + ': ' + ASKS[w]; })); }
      return {
        spec: { lines: lines, tops: [[h.parents[0][0], top[0]], [h.parents[1][0], top[1]]], slips: slips.map(function (x) { return [h.parents[x.j][0], x.typed, x.meant]; }) },
        stem: [
          P(h.say),
          TABLE(['', 'what went wrong'], lines.map(function (l, i) { return [String(i + 1), l]; })),
          P('A relational database gives you six things:'),
          TABLE(['', 'what you get'], GIVES.map(function (g, i) { return ['ABCDEF'.charAt(i), '**' + g[0] + ':** ' + g[1]]; }))
        ],
        parts: [
          part('Which of the six was missing each time?', [[blank(which[0], 0), blank(which[1], 1)], [blank(which[2], 2), blank(which[3], 3)]], { rule: 'One mark for 1 and 2, and one for 3 and 4.' }),
          part(h.one + ' has a database now. Each row of ' + h.child + ' points at a row of ' + h.parents[0][1] + ' and at a row of ' + h.parents[1][1] + '. There are ' + h.parents[0][0] + 's 1 to ' + top[0] + ' and ' + h.parents[1][0] + 's 1 to ' + top[1] + '. Three numbers are typed wrongly. What happens to each row?', [slips.map(function (x) {
            var n = h.parents[x.j][0], out = x.typed > top[x.j], l = n + ' ' + x.typed + ' in place of ' + x.meant;
            return pick(l, WHAT, out ? WHAT[1] : WHAT[0], [[out ? WHAT[0] : WHAT[1], capital(n) + ' ' + x.typed + ': is there a ' + n + ' with this number?']]);
          })], { why: 'The database looks whether the number leads to a row. It cannot know that another number was meant.' })
        ]
      };
    }
  });

  // ---------- question 7: which data sit well in a table ----------
  // a hint for each: what one row looks like, which columns there would be, whether they stay, how you get from row to row
  var KINDS = {
    A: [
      ['four million lottery tickets: number, day and shop', 'what does each ticket have?'], ['the minute of the sunrise in 300 towns, day by day', 'what does one day of one town look like, and what does the next one look like?'],
      ['the bills of a dentist, with no day of payment where nobody has paid yet', 'do all bills have the same heads? May a cell stay empty?'], ['the weight and the length of each baby in a hospital, with some lengths missing', 'what does each baby have? May a cell stay empty?'],
      ['all glasses that an optician has sold: frame, day and price', 'what does each pair have?'], ['2,000 mountains: height, country, and the day of the first climb where it is known', 'what does each mountain have? May a cell stay empty?'],
      ['900,000 eggs of a farm: day, barn and weight', 'what does each egg have?'], ['the goals of 50 years of handball: match, minute and shirt number', 'what does each goal have?']
    ],
    B: [
      ['3,000 photos of the cracks in a dam', 'photos'], ['400 children tell a dream, each in words of their own', 'dreams'], ['frogs at night: an hour of sound from each of 50 ponds', 'sounds'], ['the speeches at 200 weddings, filmed by the guests', 'speeches'],
      ['30 years of sketches by a hat maker', 'sketches'], ['200 hours of film from the den of a fox', 'films'], ['old love letters from an attic, written by hand', 'letters'], ['the calls of street sellers in ten cities, recorded', 'calls']
    ].map(function (x) { return [x[0], 'which columns would a table of ' + x[1] + ' have?']; }),
    C: [
      ['the things in a junk shop: for a lamp its watts, for a coat its size, for the next thing something new', 'do the facts about the next thing fit under the same heads?'], ['what toys with a chip send: each make has other fields, and every week there are new makes', 'do the fields of the next make fit under the same heads?'],
      ['the notes of patients who think up new things to note every day', 'do the notes of tomorrow fit under the heads of today?'], ['the figures of a game whose players invent new powers every day', 'do the powers of tomorrow fit under the heads of today?'],
      ['the results of a laboratory that tries out new tests every week', 'do the tests of next week fit under the same heads?'], ['small ads to which every seller adds new fields: age, smell, luck', 'do the facts of the next ad fit under the same heads?']
    ],
    D: [
      ['race horses: the parents of each, back over 30 generations', 'from one horse to the grandparents of its grandparents'], ['which stream runs into which, from each spring to the sea', 'from one spring to the sea'], ['which part of a plane sits in which other part, down to the last screw', 'from the plane to one screw'],
      ['who told a joke to whom, from the first person to the last', 'from the last person to the first'], ['which folder lies in which, 40 levels deep', 'from the first folder to the deepest one'], ['a quarrel online: who answered whom, reply upon reply', 'from the last reply to the first'],
      ['violin makers: who learned from whom, over 300 years', 'from a maker of today to the first one'], ['old words, and the older words that they come from, back to the first', 'from a word of today to the first one']
    ].map(function (x) { return [x[0], 'how do you get ' + x[1] + '?']; })
  };
  var FITS = [['A', 'It sits well in a table.'], ['B', 'There are no columns to split it into.'], ['C', 'The columns would change all the time.'], ['D', 'Each row leads to the next, many steps deep.']];
  var MIXES = ['AABCD', 'ABBCD', 'ABCCD', 'ABCDD', 'AABBD', 'AACCD', 'AAABC', 'ABBDD', 'AABDD', 'ACCDD', 'BBCDD', 'AABBC'];
  // yes: a column holds what is asked for. no: one has to look or listen
  var FILES = [
    { say: 'A swimming school films the dives of its pupils.', T: 'Film', cols: ['_film_no', 'pupil_no', 'day', 'seconds', 'film'], yes: ['Which films are longer than 20 seconds?', 'How many films were made in May?', 'Which films show pupil 12?'], no: ['On which films does somebody lose their cap?', 'Which dive makes the biggest splash?', 'On how many films is somebody afraid?'] },
    { say: 'A newspaper keeps photos of its town.', T: 'Photo', cols: ['_photo_no', 'street', 'taken_on', 'photo'], yes: ['How many photos come from Mill Street?', 'Which photos were taken before 1990?', 'From which street are there the most photos?'], no: ['On which photos is it raining?', 'How many people are on photo 8?', 'On which photos does a dog run past?'] },
    { say: 'A collector records the bells of front doors.', T: 'Bell', cols: ['_bell_no', 'country', 'seconds', 'sound'], yes: ['Which bells ring for more than 4 seconds?', 'How many bells come from Spain?', 'Which country has the most bells?'], no: ['Which bell sounds the most friendly?', 'Which two bells sound alike?', 'Behind which bells does a dog bark?'] },
    { say: 'A library keeps pictures of old letters, written by hand.', T: 'Letter', cols: ['_letter_no', 'written_on', 'pages', 'picture'], yes: ['Which letters have more than three pages?', 'Which is the oldest letter?', 'How many letters were written in 1911?'], no: ['Which letters speak of a storm?', 'Which letters are sad?', 'Which letters were written by the same hand?'] },
    { say: 'A contest keeps the drawings that children send in.', T: 'Drawing', cols: ['_drawing_no', 'school', 'came_on', 'drawing'], yes: ['Which school sent the most drawings?', 'Which drawings came after 1 June?', 'How many drawings come from school 7?'], no: ['On which drawings is there a dragon?', 'Which drawing is the funniest?', 'How many houses are on drawing 30?'] },
    { say: 'A forest office takes pictures from a plane.', T: 'View', cols: ['_view_no', 'forest', 'taken_on', 'picture'], yes: ['How many pictures of forest 3 are there?', 'Which pictures were taken in August?', 'Of which forest is picture 15?'], no: ['On which pictures is there smoke?', 'How many trees are on picture 15?', 'On which pictures has a storm gone through?'] }
  ];
  kind('A3.1.1', {
    id: 'sits', q: 7, land: 3, form: 'Can or not?', tag: 'the kind of data', keeps: 'the wish to keep it in a table', list: range(0, 60),
    make: function (r, item) {
      var mix = r.shuffle(MIXES[item % 12].split('')), left = {}, rows = mix.map(function (k) { left[k] = left[k] || r.shuffle(KINDS[k]); return left[k].pop(); }), F = FILES[Math.floor(item / 2) % 6], yes = 1 + item % 2;
      var asks = r.shuffle(r.sample(F.yes, yes).map(function (q) { return [q, 'yes']; }).concat(r.sample(F.no, 3 - yes).map(function (q) { return [q, 'no']; }))), L = ['A', 'B', 'C', 'D'];
      function blank(k, i) { return pick(String(i + 1), L, k, wrongs(L, k, function () { return (i + 1) + ': ' + rows[i][1]; })); }
      return {
        spec: { kept: rows.map(function (x) { return x[0]; }), cols: F.cols.map(function (c) { return c.replace(/^_/, ''); }), asks: asks.map(function (q) { return q[0]; }) },
        stem: [
          P('Five kinds of data. Can each of them be kept well in a relational database?'),
          TABLE(['', 'what is to be kept'], rows.map(function (x, i) { return [String(i + 1), x[0]]; })),
          TABLE(['', 'does it sit well?'], FITS.map(function (f) { return f.slice(); })),
          P(F.say + ' Each of them lies as a whole in one cell of this table:'),
          DB([{ p: 'rel', name: F.T, cols: F.cols }]),
          TABLE(['', 'question'], asks.map(function (q, i) { return ['PQR'.charAt(i), q[0]]; }))
        ],
        parts: [
          part('Which letter goes with each of the five? A letter may come more than once, or not at all.', [range(0, 3).map(function (i) { return blank(mix[i], i); }), range(3, 5).map(function (i) { return blank(mix[i], i); })], { rule: 'One mark for the first three, and one for the last two.', why: 'Many rows are no trouble, and a row may have a gap. What counts is that every row has the same columns.' }),
          part('Which of the questions P, Q and R can the database answer with the table ' + F.T + '?', [asks.map(function (q, i) { var l = 'PQR'.charAt(i); return pick(l, ['yes', 'no'], q[1], [[q[1] === 'yes' ? 'no' : 'yes', l + ': which column would it have to look at?']]); })], { why: 'The database can compare what stands in the columns. It cannot look or listen into a file that lies in one cell.' })
        ]
      };
    }
  });
});
