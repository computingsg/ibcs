/* The fresh questions of unit B4.1.1, What makes an ADT? Only the page of this unit loads this script: see "Fresh questions"
   in site/README.md. tools/fresh/b4_0101.py answers each question again from the two classes of the unit. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, P = K.P, TABLE = K.TABLE, LINES = K.LINES, nf = K.nf, many = K.many, sum = K.sum, range = K.range;

  // the first lines of the gecko's pay, as question 3 prints them
  var HEAD = {
    py: ['def pay(self, name, dollars):', '    if dollars >= self.owes(name):', '        return False'],
    jv: ['public boolean pay(String name, int dollars) {', '    if (dollars >= owes(name)) {', '        return false;', '    }']
  };
  K.listings('B4.1.1', { q3: HEAD.py }, { q3: HEAD.jv });
  var ROLES = ['baker', 'barber', 'painter', 'plumber', 'teacher', 'guard', 'florist', 'singer'];
  var TF = ['true', 'false'];
  function mix(rows) { var out = []; rows.forEach(function (x) { range(0, x[1]).forEach(function () { out.push(x[0]); }); }); return out; }   // [[item, how many], ...]
  function BOTH(py, jv, cap) { var b = LINES(py, cap); b.java = { lines: jv }; return b; }
  function cash(n) { return n < 0 ? '\u2212$' + (-n) : '$' + n; }

  // ---------- the calls of a credit book ----------
  // A step is [call, customer, dollars]. A fourth value true: the line prints what the call gives back
  function write(s, java) {
    var call = 'book.' + s[0] + '("' + s[1] + '"' + (s[0] === 'owes' ? '' : ', ' + s[2]) + ')';
    return java ? (s[3] ? 'System.out.println(' + call + ');' : call + ';') : s[3] ? 'print(' + call + ')' : call;
  }
  function keep(steps) {   // what each step gives back, and what the two classes hold after it
    var total = {}, entries = 0;
    return steps.map(function (s) {
      var due = total[s[1]] || 0, back = null, held = {};
      if (s[0] === 'buy') { total[s[1]] = due + s[2]; entries += 1; }
      if (s[0] === 'pay') { back = s[2] <= due; if (back) { total[s[1]] = due - s[2]; entries += 1; } }
      if (s[0] === 'owes') back = due;
      Object.keys(total).forEach(function (n) { held[n] = total[n]; });
      return { due: due, back: back, total: held, entries: entries };
    });
  }

  // ---------- question 2: a new program, and what each class holds ----------
  // Ten programs, six times each. Two payments are printed: refused and taken (18 questions), taken and refused (18), both taken (12),
  // both refused (12). A refused payment asks for more than the debt, comes from somebody who never bought, or is fine for the old debt
  // and too large for what is left. Up to two more lines follow, and a payment there says nothing, so that the learner must
  // find out whether it is taken. The last line asks for the debt of one customer
  function over(r, debt) { return debt + r.int(1, 6); }
  var PROGRAMS = {
    over: function (r, a, b, c) { var x = r.int(8, 19); return [['buy', a, x], ['buy', b, r.int(4, 9)], ['pay', a, over(r, x), true], ['pay', a, r.int(2, x - 2), true], a]; },
    exact: function (r, a, b, c) { var x = r.int(6, 15); return [['buy', a, x], ['buy', b, r.int(4, 9)], ['pay', a, x, true], ['pay', a, r.int(1, 4), true], ['buy', a, r.int(3, 9)], a]; },
    left: function (r, a, b, c) { var x = r.int(6, 12), y = r.int(4, 8), p = r.int(5, x + y - 4); return [['buy', a, x], ['buy', b, r.int(4, 9)], ['buy', a, y], ['pay', a, p, true], ['pay', a, r.int(x + y - p + 1, x + y), true], a]; },
    stranger: function (r, a, b, c) { var x = r.int(7, 14); return [['buy', b, r.int(5, 12)], ['pay', a, r.int(2, 6), true], ['buy', a, x], ['pay', a, r.int(2, x - 2), true], a]; },
    again: function (r, a, b, c) { var x = r.int(5, 11), p = over(r, x); return [['buy', a, x], ['buy', b, r.int(4, 9)], ['pay', a, p, true], ['buy', a, p - x + r.int(1, 5)], ['pay', a, p, true], a]; },
    parts: function (r, a, b, c) { var x = r.int(8, 15), y = r.int(8, 15); return [['buy', a, x], ['buy', b, y], ['pay', b, r.int(2, y - 2), true], ['pay', a, r.int(2, x - 2), true], ['buy', a, r.int(2, 6)], a]; },
    both: function (r, a, b, c) { var x = r.int(8, 15), y = r.int(4, 7); return [['buy', a, x], ['buy', b, y], ['pay', b, r.int(y + 1, x), true], ['pay', a, over(r, x), true], a]; },
    rest: function (r, a, b, c) { var x = r.int(8, 16), p = r.int(3, x - 3); return [['buy', a, x], ['buy', b, r.int(4, 9)], ['pay', a, p, true], ['pay', a, x - p, true], a]; },
    nobody: function (r, a, b, c) { var y = r.int(4, 9); return [['buy', b, y], ['pay', c, r.int(2, y), true], ['buy', a, r.int(4, 9)], ['pay', b, over(r, y), true], c]; },
    swap: function (r, a, b, c) { var x = r.int(9, 15), y = r.int(4, 7); return [['buy', a, x], ['buy', b, y], ['pay', a, x, true], ['pay', b, r.int(y + 1, x), true], a]; }
  };
  kind('B4.1.1', {
    id: 'calls', q: 2, land: 1, form: 'Trace', tag: 'the implementation', keeps: 'the calls and the promise',
    list: mix(Object.keys(PROGRAMS).map(function (x) { return [x, 6]; })),
    make: function (r, what) {
      var who = r.sample(ROLES, 3), a = who[0], b = who[1], steps = PROGRAMS[what](r, who[0], who[1], who[2]), asks = steps.pop(), now = keep(steps).pop().total, busy = steps.filter(function (s) { return s[1] === b; }).length, more = Math.min(busy > 1 ? r.int(0, 1) : r.int(1, 2), 7 - steps.length);
      range(0, more).forEach(function () {
        var due = now[b], shape = r.pick(due > 3 ? ['buy', 'pay', 'over'] : ['buy']), n = shape === 'buy' ? r.int(2, 9) : shape === 'pay' ? r.int(1, due) : over(r, due);
        steps.push([shape === 'buy' ? 'buy' : 'pay', b, n]);
        now = keep(steps).pop().total;
      });
      steps.push(['owes', asks, 0, true]);
      var rows = keep(steps), end = rows[rows.length - 1], line = function (i) { return i + 2; }, says = [], n = steps.length;
      steps.forEach(function (s, i) { if (s[0] === 'pay' && s[3]) says.push(i); });
      var bought = function (name) { return sum(steps.map(function (s) { return s[0] === 'buy' && s[1] === name ? s[2] : 0; })); };
      var offered = function (name) { return sum(steps.map(function (s) { return s[0] === 'pay' && s[1] === name ? s[2] : 0; })); };
      var last = function (name, call) { var x = 0; steps.forEach(function (s) { if (s[0] === call && s[1] === name) x = s[2]; }); return x; };
      var debt = function (name) { return end.total[name] || 0; };
      function slips(name, other) {   // the slips of somebody who works out one customer's debt
        return [
          [bought(name) - offered(name), 'Which payments of the ' + name + ' were taken? Only those lower a debt.'],
          [bought(name), 'Did the ' + name + ' pay something back that was taken?'],
          [last(name, 'buy'), 'A purchase is added to the debt that is there already.'],
          [last(name, 'pay'), 'That is the amount of a payment. What does the ' + name + ' still owe?'],
          [debt(other), 'That is what the ' + other + ' owes. Whose debt is asked for?']
        ].filter(function (x) { return x[0] !== 0 || debt(name) === 0; });
      }
      var purchases = steps.filter(function (s) { return s[0] === 'buy'; }).length, payments = steps.filter(function (s) { return s[0] === 'pay'; }).length, taken = end.entries - purchases;
      var refused = function (silent) { return steps.map(function (s, i) { return s[0] === 'pay' && !s[3] === silent && !rows[i].back ? 'Line ' + line(i) + ' offers ' + cash(s[2]) + ' for a debt of ' + cash(rows[i].due) + ', so it is refused.' : ''; }).filter(String).join(' '); };
      var names = who.filter(function (x) { return steps.some(function (s) { return s[1] === x; }); });
      return {
        spec: { use: ['book = TotalBook()'].concat(steps.map(function (s) { return write(s); })), java: ['CreditBook book = new TotalBook();'].concat(steps.map(function (s) { return write(s, true); })), of: b },
        stem: [
          P('A credit book keeps what customers owe. `buy` adds to a debt. `pay` takes a payment up to the debt, and refuses a larger one. This program runs twice: as it stands, and with `EntryBook()` in line 1.'),
          BOTH(['book = TotalBook()'].concat(steps.map(function (s) { return write(s); })), ['CreditBook book = new TotalBook();'].concat(steps.map(function (s) { return write(s, true); })), 'The program')
        ],
        parts: [
          part('What the program prints in each run (Python writes `True`, `False`)', says.map(function (i) {
            var s = steps[i], right = TF[rows[i].back ? 0 : 1];
            return [pick('line ' + line(i), TF, right, [[TF[rows[i].back ? 1 : 0], 'What does the ' + s[1] + ' owe just before line ' + line(i) + '? Compare it with the payment.']])];
          }).concat([[num('line ' + line(n - 1), end.back, slips(asks, asks === a ? b : a))]]), { why: refused(false) || 'Lines ' + line(says[0]) + ' and ' + line(says[1]) + ' offer no more than the debt at that moment, so both payments are taken.' }),
          part('What each class holds after the last line', [
            [num('the ' + b + '\u2019s number in `TotalBook`', debt(b), slips(b, a))],
            [num('entries in `EntryBook`', end.entries, [
              [purchases + payments, 'Does a refused payment change the book?'],
              [purchases, 'A payment that is taken makes an entry too.'],
              [end.entries + 1, 'The last line only asks. Does a question make an entry?'],
              [Object.keys(end.total).length, 'That is one for each customer. What does `EntryBook` make an entry for?'],
              [n, 'Go through the lines one by one. Does each of them change the book?']
            ])]
          ], {
            why: (refused(true) ? refused(true) + ' ' : '') + 'There is one entry for each purchase (' + purchases + ') and one for each payment that was taken (' + taken + ').',
            show: [TABLE(['line', 'gives back'].concat(names, ['entries']), steps.map(function (s, i) {
              return [String(line(i)), rows[i].back === null ? 'nothing' : typeof rows[i].back === 'number' ? String(rows[i].back) : TF[rows[i].back ? 0 : 1]].concat(names.map(function (x) { return x in rows[i].total ? String(rows[i].total[x]) : 'none'; }), [String(rows[i].entries)]);
            }), 'After each line: the numbers in `TotalBook`, and how many entries `EntryBook` has')]
          })
        ]
      };
    }
  });

  // ---------- question 3: another sign in pay ----------
  // Five changes of one sign. below, exact and above are the payments of the three tests against the debt. Of the three tests none shows
  // the fault in 13 questions, one in 19, two in 16 and all three in 12. At the end the learner finds a payment that does show it
  var REST = {
    py: ['    self.__total[name] -= dollars', '    return True'],
    jv: ['    total.put(name, owes(name) - dollars);', '    return true;', '}']
  };
  var SIGNS = {
    ge: { sign: '>=', says: 'The sign `>=` refuses a payment that is equal to the debt as well.' },
    lt: { sign: '<', says: 'The sign `<` refuses what is below the debt, and takes what is above it.' },
    eq: { sign: '==', says: 'The sign `==` refuses only a payment that is equal to the debt. A larger one is taken, and the debt falls below 0.' },
    ne: { sign: '!=', says: 'The sign `!=` refuses every payment that is not equal to the debt.' },
    plus: { sign: '>', adds: true, says: 'With `+`, a payment makes the debt larger. What `pay` gives back still looks right.' }
  };
  function gecko(what, debt, paid) {
    var g = SIGNS[what], no = { '>=': paid >= debt, '<': paid < debt, '==': paid === debt, '!=': paid !== debt, '>': paid > debt }[g.sign];
    return { back: !no, debt: no ? debt : g.adds ? debt + paid : debt - paid };
  }
  function promised(debt, paid) { return { back: paid <= debt, debt: paid <= debt ? debt - paid : debt }; }
  kind('B4.1.1', {
    id: 'gecko', q: 3, land: 2, form: 'Sabo', tag: 'one sign in `pay`', keeps: 'the operations and their names', bug: true,
    list: [].concat.apply([], [
      ['ge', 'bba', 3], ['ge', 'baa', 3], ['ge', 'bea', 5], ['ge', 'bbe', 2],
      ['lt', 'bea', 4], ['lt', 'bbe', 1], ['lt', 'eaa', 1], ['lt', 'bba', 3], ['lt', 'baa', 3],
      ['eq', 'bbb', 2], ['eq', 'bba', 2], ['eq', 'bbe', 2], ['eq', 'bea', 2], ['eq', 'baa', 1], ['eq', 'eaa', 3],
      ['ne', 'eaa', 3], ['ne', 'bea', 2], ['ne', 'baa', 2], ['ne', 'bba', 2], ['ne', 'bbe', 1], ['ne', 'bbb', 1],
      ['plus', 'aaa', 2], ['plus', 'baa', 2], ['plus', 'eaa', 2], ['plus', 'bea', 2], ['plus', 'bba', 2], ['plus', 'bbe', 2]
    ].map(function (x) { return range(0, x[2]).map(function () { return [x[0], x[1]]; }); })),
    make: function (r, item) {
      var what = item[0], g = SIGNS[what], who = r.pick(ROLES), debt = r.int(8, 19), other = debt + r.pick([-5, -4, -3, 3, 4, 5, 6]), low = r.sample(range(2, debt - 1), 3), high = r.sample(range(debt + 1, debt + 9), 3);
      var tests = r.shuffle(item[1].split('').map(function (x, i) { return x === 'e' ? debt : x === 'b' ? low[i] : high[i]; }));
      var does = tests.map(function (p) { return gecko(what, debt, p); }), says = tests.map(function (p) { return promised(debt, p); });
      var shows = function (d, p) { var x = gecko(what, d, p), y = promised(d, p); return x.back !== y.back || x.debt !== y.debt; };
      var count = tests.filter(function (p) { return shows(debt, p); }).length, seen = tests.filter(function (p, i) { return does[i].back !== says[i].back; }).length;
      var lines = function (lang) { return HEAD[lang].map(function (x) { return x.replace('>=', g.sign); }).concat(REST[lang].map(function (x) { return g.adds ? x.replace(' - dollars', ' + dollars').replace('-= dollars', '+= dollars') : x; })); };
      var open = 99999, fits = { ge: null, lt: [1, other - 1, [[other + 1, open]], '1 to ' + (other - 1) + ', or more than ' + other], eq: [other, open, null, other + ' or more'], ne: [1, other - 1, null, '1 to ' + (other - 1)], plus: [1, other, null, '1 to ' + other] }[what];
      var range2 = fits ? { lo: fits[0], hi: fits[1], step: 1, d: fits[3] } : undefined;
      if (fits && fits[2]) range2.also = fits[2];
      var twice = 'Work it out twice: once with the promise, and once with the lines of `GeckoBook`.';
      return {
        spec: { py: lines('py'), java: lines('jv'), debt: debt, tests: tests, other: other },
        stem: [
          P('The gecko copied `TotalBook` as `GeckoBook` and changed one sign in `pay`. The promise says: a payment up to the debt is taken. A larger one is refused, and the book stays as it is.'),
          BOTH(lines('py'), lines('jv'), 'The method `pay` in `GeckoBook`')
        ],
        parts: [
          part('Three tests. Each time, the ' + who + ' owes $' + debt + ' in a new `GeckoBook` and pays once', tests.map(function (p, i) {
            return [
              pick('pays $' + p + ': `pay` gives back', TF, TF[does[i].back ? 0 : 1], [[TF[does[i].back ? 1 : 0], 'Put ' + p + ' and ' + debt + ' into the `if` of line 2. Which line runs next?']]),
              num('the debt after it', does[i].debt, [
                [says[i].debt, 'That is what the promise says. What do the lines of `GeckoBook` do?'],
                [debt, 'That is the debt before the payment. Is the line that changes the total reached?'],
                [debt - p, 'Is the line that changes the total reached? If so, read its sign.'],
                [debt + p, 'Is the line that changes the total reached? If so, read its sign.'],
                [p, 'That is the payment. Which number does the book keep?']
              ])
            ];
          })),
          part('Compare the three tests with the promise', [[num('tests that show the fault', count, [
            [seen, 'A test can show the fault in what comes back, or in the debt after it. Compare both.'],
            [count + 1, 'For each test, what would the promise give? Compare both numbers of the test with it.'],
            [count - 1, 'For each test, what would the promise give? Compare both numbers of the test with it.'],
            [3, 'A fault can hide. For which payments does `GeckoBook` do what the promise says?'],
            [0, 'Work out each test with the promise as well.']
          ].filter(function (x) { return x[0] >= 0 && x[0] <= 3; }))]], {
            why: g.says,
            show: [TABLE(['payment', 'the promise', '`GeckoBook`'], tests.map(function (p, i) { return ['$' + p, TF[says[i].back ? 0 : 1] + ', then ' + cash(says[i].debt), TF[does[i].back ? 0 : 1] + ', then ' + cash(does[i].debt)]; }), 'What comes back, and the debt after it')]
          }),
          part('A test of your own: in a new book, the ' + who + ' owes $' + other, [[num('a payment that shows the fault', fits ? (what === 'lt' ? other - 1 : fits[0]) : other, [other - 1, other, other + 1].filter(function (p) { return !shows(other, p); }).map(function (p) { return [p, twice]; }).concat([[0, 'Nobody pays nothing. Which whole number of dollars do you choose?']]), range2)]])
        ]
      };
    }
  });

  // ---------- question 4: three new operations ----------
  // B: both classes have stored what the operation needs, E: only EntryBook has, N: neither has. Of the 180 operations that are asked for,
  // 61, 61 and 58 are of these sorts, and a question has any mix of them. Two of the three are worked out from the calls first. Those
  // of the last sort without a number ("none") ask for something that no call ever tells the book
  var OPS = {
    debts: { of: 'B', does: 'the sum of all debts now' },
    most: { of: 'B', does: 'the largest debt now' },
    debtors: { of: 'B', does: 'how many customers owe something now' },
    gap: { of: 'B', two: true, does: 'the difference between the two debts now' },
    room: { of: 'B', one: true, does: 'how many dollars more the customer may owe, up to $30' },
    spent: { of: 'E', one: true, does: 'the sum of the customer\u2019s purchases, paid or not' },
    paid: { of: 'E', one: true, does: 'the sum of the customer\u2019s payments that were taken' },
    largest: { of: 'E', one: true, does: 'the customer\u2019s largest single purchase' },
    times: { of: 'E', one: true, does: 'how often the customer has bought' },
    newest: { of: 'E', does: 'the dollars of the newest purchase' },
    refused: { of: 'N', does: 'how many payments were refused' },
    missed: { of: 'N', does: 'the sum of all payments that were refused' },
    asked: { of: 'N', does: 'how often `owes` was called' },
    goods: { of: 'N', one: true, none: true, does: 'the goods that the customer took' },
    days: { of: 'N', one: true, none: true, does: 'how many days ago the customer last paid' }
  };
  var WHO = { B: 'both classes', T: 'TotalBook only', E: 'EntryBook only', N: 'neither class' }, WHICH = [WHO.B, WHO.T, WHO.E, WHO.N];
  var WRONG = {
    B: [[WHO.E, 'Could you work it out from one number for each customer?'], [WHO.T, 'What do you get when you add up the entries of a customer?'], [WHO.N, 'Which numbers does the answer need? Look for them in each class.']],
    E: [[WHO.B, 'A debt of $9 can come from one purchase or from five. Can `TotalBook` tell which?'], [WHO.T, 'What is left of a single purchase or payment in `TotalBook`?'], [WHO.N, 'What does `EntryBook` write down at each purchase, and at each payment that is taken?']],
    N: [[WHO.B, 'Which call of this program writes that into a book?'], [WHO.T, 'Which call of this program writes that into a book?'], [WHO.E, 'Is there an entry that tells you this?']]
  };
  function values(steps, rows, a, b) {   // what each operation gives back after the calls, and the slips that lead to other numbers
    var end = rows[rows.length - 1].total, owe = function (n) { return end[n] || 0; }, names = Object.keys(end);
    function got(call, name, want) { return steps.filter(function (s, i) { return s[0] === call && (!name || s[1] === name) && (want == null || rows[i].back === want); }).map(function (s) { return s[2]; }); }
    var bought = got('buy', a), all = got('buy'), paid = got('pay', a, true), no = got('pay', null, false), most = function (x) { return x.length ? Math.max.apply(null, x) : 0; }, debts = names.map(owe);
    var notNow = 'Some of that is paid. What is owed now?', whole = 'That counts every customer. Whose purchases are asked for?', bad = 'Which payments were taken, and which were refused?';
    return {
      debts: [sum(debts), [[sum(all), notNow], [sum(all) - sum(got('pay')), bad], [owe(a), 'That is the debt of one customer.'], [most(debts), 'That is the largest debt. Add up all of them.']]],
      most: [most(debts), [[sum(debts), 'That is all of it together. Who owes the most?'], [most(all), 'That is a purchase. Work out what each customer owes now.'], [most(names.map(function (n) { return sum(got('buy', n)); })), notNow], [Math.min.apply(null, debts), 'Is there a customer who owes more?']]],
      debtors: [debts.filter(function (x) { return x > 0; }).length, [[names.length, 'Does each of them owe something now?'], [all.length, 'Those are the purchases. Count customers.'], [names.length - 1, 'Work out the debt of each customer, one after the other.'], [0, 'Work out the debt of each customer, one after the other.']]],
      gap: [Math.abs(owe(a) - owe(b)), [[owe(a) + owe(b), 'That is the sum of the two debts.'], [owe(a), 'That is one of the two debts. How far apart are they?'], [owe(b), 'That is one of the two debts. How far apart are they?'], [Math.abs(sum(bought) - sum(got('buy', b))), notNow]]],
      room: [30 - owe(a), [[owe(a), 'That is the debt. How much more may it grow?'], [30 - sum(bought), notNow], [30, 'Does the ' + a + ' owe something already?'], [30 - sum(bought) + sum(got('pay', a)), bad]]],
      spent: [sum(bought), [[owe(a), 'That is the debt now. What was paid counts here as well.'], [most(bought), 'That is one purchase. Are there more?'], [sum(all), whole]]],
      paid: [sum(paid), [[sum(got('pay', a)), bad], [sum(bought), 'That is what was bought. Look at the lines with `pay`.'], [owe(a), 'That is what is still owed.'], [sum(got('pay', null, true)), 'That counts every customer. Whose payments are asked for?']]],
      largest: [most(bought), [[sum(bought), 'That is all of it together. Which single one is the largest?'], [most(all), whole], [bought[bought.length - 1], 'That is the newest purchase. Is it the largest?'], [owe(a), 'That is the debt now. Look at the lines with `buy`.']]],
      times: [bought.length, [[all.length, whole], [got('buy', a).length + got('pay', a).length, 'A payment is no purchase.'], [names.length, 'That is the number of customers.']]],
      newest: [all[all.length - 1], [[most(all), 'That is the largest purchase. Which one came last?'], [all[0], 'That is the first one.'], [bought[bought.length - 1], 'Did somebody buy something after that?'], [steps[steps.length - 1][2] || null, 'Is the last line a purchase?']]],
      refused: [no.length, [[got('pay').length, 'Compare each payment with the debt just before it.'], [no.length + 1, 'Compare each payment with the debt just before it.'], [no.length - 1, 'Compare each payment with the debt just before it.']].filter(function (x) { return x[0] >= 0; })],
      missed: [sum(no), [[sum(got('pay')), bad], [sum(got('pay', null, true)), 'Those were taken. Look for the others.'], [no.length, 'That is how many there were. Add up their dollars.'], [0, 'Compare each payment with the debt just before it.']]],
      asked: [got('owes').length, [[got('owes').length + got('pay').length, 'Count the lines that call `owes`.'], [names.length, 'That is the number of customers. Count calls.'], [got('owes').length + 1, 'Count the lines that call `owes`.'], [0, 'Look for the lines that only ask.']]]
    };
  }
  kind('B4.1.1', {
    id: 'more', q: 4, land: 2, form: 'Zhng it', tag: 'one more operation', keeps: 'the first three operations',
    list: mix([['BBB', 1], ['BBE', 7], ['BBN', 7], ['BEE', 7], ['BEN', 17], ['BNN', 6], ['EEE', 1], ['EEN', 7], ['ENN', 6], ['NNN', 1]]),
    make: function (r, sorts) {
      var who = r.sample(ROLES, 3), a = who[0], b = who[1], three = r.bool(0.4) ? who : who.slice(0, 2), steps, rows, ops, out, ask, tries = 0;
      var numbers = function (list) { return list.filter(function (x) { return !OPS[x].none; }); };
      do {
        var bags = {};
        ops = sorts.split('').map(function (s) { bags[s] = bags[s] || r.shuffle(Object.keys(OPS).filter(function (x) { return OPS[x].of === s; })); return bags[s].pop(); });
      } while (numbers(ops).length < 2);
      ops = r.shuffle(ops);
      do {
        var shape = r.shuffle(['buy', 'buy', 'pay', 'pay', 'owes', r.pick(['buy', 'pay']), r.pick(['buy', 'owes'])]);
        var now = {};
        steps = shape.map(function (x) {
          var name = r.pick(x === 'buy' ? three : [a, a, b]), due = now[name] || 0, n = x === 'buy' ? r.int(3, 14) : x === 'pay' ? (due > 2 && r.bool(0.6) ? r.pick([due, r.int(1, due), r.int(1, due)]) : due + r.int(1, 6)) : 0;
          if (x === 'buy') now[name] = due + n; else if (x === 'pay' && n <= due) now[name] = due - n;
          return [x, name, n, x === 'owes'];
        });
        rows = keep(steps);
        out = values(steps, rows, a, b);
      } while (++tries < 3000 && !(steps[0][0] === 'buy' && three.every(function (n) { return n in now; }) && now[a] !== now[b] && steps.filter(function (s) { return s[0] === 'buy' && s[1] === a; }).length > 1 &&
        rows.some(function (x) { return x.back === true; }) && (r.bool(0.15) || rows.some(function (x) { return x.back === false; })) && Object.keys(now).every(function (n) { return now[n] <= 28; }) &&
        new Set(numbers(ops).map(function (x) { return out[x][0]; })).size > 1));
      if (tries >= 3000) throw new Error('no such program');
      ask = numbers(ops);
      if (ask.length === 3) ask.splice(r.int(0, 2), 1);
      var call = function (x) { return '`' + x + '(' + (OPS[x].two ? '"' + a + '", "' + b + '"' : OPS[x].one ? '"' + a + '"' : '') + ')`'; };
      var cell = { B: ['yes', 'yes'], E: ['no', 'yes'], N: ['no', 'no'] };
      var unsaid = [['refused', 'a refused payment'], ['missed', 'a refused payment'], ['asked', 'the calls of `owes`'], ['goods', 'the goods'], ['days', 'the day of a payment']].filter(function (x) { return ops.indexOf(x[0]) >= 0; }).map(function (x) { return x[1]; }).filter(function (x, i, all) { return all.indexOf(x) === i; });
      return {
        spec: { use: steps.map(function (s) { return write(s); }), java: steps.map(function (s) { return write(s, true); }), ops: ops.map(function (x) { return call(x).slice(1, -1); }), ask: ask.map(function (x) { return call(x).slice(1, -1); }) },
        stem: [
          P('A new credit book got the calls below, once as a `TotalBook` and once as an `EntryBook`. Then the shop asked for three more operations. A class can offer one only if it has stored what the answer needs.'),
          BOTH(steps.map(function (s) { return write(s); }), steps.map(function (s) { return write(s, true); }), 'The calls'),
          TABLE(['the new operation', 'what it gives back'], ops.map(function (x) { return [call(x), OPS[x].does]; }))
        ],
        parts: [
          part('What these two should give back after the last line', ask.map(function (x) { return [num(call(x), out[x][0], out[x][1].filter(function (t) { return t[0] !== null; }))]; })),
          part('Who has stored what the operation needs?', ops.map(function (x) { return [pick(call(x), WHICH, WHO[OPS[x].of], WRONG[OPS[x].of])]; }), {
            why: '`TotalBook` knows each debt of now and nothing of the past. `EntryBook` knows every purchase and every payment that was taken.' + (unsaid.length ? ' Neither class writes down ' + unsaid.join(' or ') + '.' : ''),
            show: [TABLE(['the operation', '`TotalBook`', '`EntryBook`'], ops.map(function (x) { return ['`' + x + '`'].concat(cell[OPS[x].of]); }), 'Has the class stored what it needs?')]
          })
        ]
      };
    }
  });

  // ---------- question 5: how many entries a call looks at ----------
  // Three calls in a row on a long list. Twelve rows of calls, five times each: owes looks at every entry, buy at none, and pay at every entry,
  // because it asks owes. An entry is added by buy and by a payment that is taken, so the list has grown by none (5 questions), one (30)
  // or two entries (25) at the end. The customer's own entries stand first, last or in the middle, and a new customer has none
  var CALLS = ['own buy own', 'buy new take', 'take own buy', 'over own take', 'buy buy own', 'take over new', 'over over buy', 'own new over', 'buy take own', 'new buy over', 'take take own', 'over buy new'];
  kind('B4.1.1', {
    id: 'looks', q: 5, land: 2, form: 'Predict', tag: 'the number of entries', keeps: 'the promise and both classes',
    list: mix(CALLS.map(function (x) { return [x, 5]; })),
    make: function (r, row) {
      var who = r.sample(ROLES, 2), a = who[0], b = who[1], n = r.pick([60, 90, 120, 150, 180, 240, 300, 360, 450]), own = r.int(4, 12), debt = own + r.int(6, 20), customers = r.pick([10, 15, 20, 30, 40]);
      var from = r.pick([1, n - own + 1, 10 * r.int(2, Math.floor((n - own) / 10) - 1) + 1]), now = debt, size = n, looks = [], sizes = [];
      var steps = row.split(' ').map(function (x) {
        var s;
        if (x === 'own') s = ['owes', a];
        else if (x === 'new') s = ['owes', b];
        else if (x === 'buy') { s = ['buy', r.bool(0.7) ? a : b, r.int(2, 9)]; if (s[1] === a) now += s[2]; }
        else if (x === 'take') { s = ['pay', a, r.int(2, Math.max(2, Math.floor(now / 2)))]; now -= s[2]; }
        else s = ['pay', a, now + r.int(1, 9)];
        looks.push(s[0] === 'buy' ? 0 : size);
        sizes.push(size);
        if (x === 'buy' || x === 'take') size += 1;
        return s;
      });
      var where = from === 1 ? 'the first ' + own : from === n - own + 1 ? 'the last ' + own : 'numbers ' + from + ' to ' + (from + own - 1);
      var grown = 'Which of the calls before it added an entry?', short = function (s) { return write(s).replace('book.', ''); };
      return {
        spec: { entries: n, from: from, own: own, debt: debt, name: a, fresh: b, customers: customers, use: steps.map(function (s) { return write(s); }), java: steps.map(function (s) { return write(s, true); }) },
        stem: [
          P('An `EntryBook` has ' + n + ' entries. The ' + a + ' owes $' + debt + ', and the ' + a + '\u2019s entries are ' + where + '. The ' + b + ' is a new customer.'),
          P('`owes` goes through the list and adds up the entries that have the right name. `pay` calls `owes` once, and then adds one entry if the payment is taken. `buy` only adds one entry.'),
          BOTH(steps.map(function (s) { return write(s); }), steps.map(function (s) { return write(s, true); }), 'Three calls, one after the other')
        ],
        parts: [
          part('Entries that each call looks at', steps.map(function (s, i) {
            var right = looks[i], wrong;
            if (s[0] === 'buy') wrong = [[sizes[i], 'Does `buy` need to know the debt before it writes?'], [1, '`buy` writes one entry. Does it look at one?'], [own, 'Whose entries does `buy` have to read?']];
            else wrong = [
              [own, 'Those are the entries of the ' + a + '. How does `owes` find out which ones they are?'],
              [0, s[0] === 'pay' ? '`pay` must know the debt first. Where does it get it from?' : s[1] === b ? 'How does `owes` find out that the ' + b + ' has no entry?' : 'Which entries must `owes` read to add them up?'],
              [from + own - 1, 'Can `owes` know at that place that no more entries of the ' + a + ' will follow?'],
              i ? [sizes[i] + 1, grown] : null, i ? [sizes[i] - 1, grown] : null, [n, grown], [n + i, grown],
              [1, 'One entry is one purchase or one payment. Is that enough to know a debt?']
            ];
            return [num('`' + short(s) + '`', right, wrong)];
          }), {
            show: [TABLE(['the call', 'looks at', 'entries after it'], steps.map(function (s, i) { return ['`' + short(s) + '`', String(looks[i]), String(i < 2 ? sizes[i + 1] : size)]; }))],
            why: 'An entry of the customer can stand anywhere, so `owes` goes through the whole list, and `pay` does so through `owes`. `buy` reads nothing.'
          }),
          part('After these calls the shop has ' + customers + ' customers, and asks `owes` once for each of them', [
            [num('entries that `EntryBook` looks at', size * customers, [
              [n * customers, 'How many entries are in the list after the three calls?'], [size, 'That is one call. How many calls are there?'], [customers, 'That is one entry for each customer. How many does one call look at?'],
              [own * customers, 'How many entries does one call look at?'], [size + customers, 'Each call goes through the list again.']
            ])],
            [num('numbers that `TotalBook` looks up', customers, [
              [1, 'That is one call. How many calls are there?'], [size * customers, 'What does `TotalBook` have for each customer?'], [size, '`TotalBook` has no entries. What does it have for each customer?'], [0, 'Where does `TotalBook` find the debt of one customer?']
            ])]
          ], { why: nf(size) + ' times ' + customers + ' against ' + customers + ' times one. The answers are the same, and the work is not.' })
        ]
      };
    }
  });

  // ---------- question 6: from a notice to the rules ----------
  // Four sorts of notice, 15 questions each. any: all things are alike, and anybody may take one. each: one for each person. number: every
  // thing has its number. both: one for each person, by its number. Of the three people who come, those who are refused are mixed in every
  // way that can happen, and 84 of the 180 get what they want (with things that are all alike, nobody can be refused before and
  // after one who is not)
  var NOTICES = {
    any: [
      { one: 'picnic mat', more: 'picnic mats', at: 'At the gate of a park', rule: 'Take any one.' },
      { one: 'shopping basket', more: 'shopping baskets', at: 'At the door of a shop', rule: 'Take any one.' },
      { one: 'step stool', more: 'step stools', at: 'Beside the shelves of a library', rule: 'Take any one.' }
    ],
    each: [
      { one: 'garden spade', more: 'garden spades', at: 'In the shed of a village garden', rule: 'One for each gardener. Say your name.' },
      { one: 'egg box', more: 'egg boxes', at: 'On the counter of a farm', rule: 'One for each customer. Say your name.' },
      { one: 'oven glove', more: 'oven gloves', at: 'In the kitchen of a cooking class', rule: 'One for each pupil. Say your name.' }
    ],
    number: [
      { one: 'cake tin', more: 'cake tins', at: 'In a library of things', rule: 'Each has a different shape and a number. Say the number that you want.' },
      { one: 'hand puppet', more: 'hand puppets', at: 'In a library of toys', rule: 'Each has a different face and a number. Say the number that you want.' }
    ],
    both: [
      { one: 'sewing pattern', more: 'sewing patterns', at: 'In the cupboard of a sewing club', rule: 'Each has a number. One for each member. Say your name and the number that you want.' },
      { one: 'sleeping bag', more: 'sleeping bags', at: 'In the hall of a youth hostel', rule: 'Each has a number. One for each guest. Say your name and the number that you want.' }
    ]
  };
  var TOLD = ['nothing', 'the name of the person', 'the number of the thing', 'the name and the number'], TELL = { any: TOLD[0], each: TOLD[1], number: TOLD[2], both: TOLD[3] };
  kind('B4.1.1', {
    id: 'notice', q: 6, land: 3, form: 'Translate', tag: 'the form', keeps: 'operations, each with a rule',
    list: [].concat.apply([], ['any', 'each', 'number', 'both'].map(function (sort) { return mix([['110', 2], ['101', 2], ['011', 2], ['100', sort === 'any' ? 3 : 2], ['010', sort === 'any' ? 0 : 2], ['001', sort === 'any' ? 3 : 2], ['111', 1], ['000', 2]]).map(function (x, i) { return [sort, x, i % NOTICES[sort].length]; }); })),
    make: function (r, item) {
      var sort = item[0], way = item[1], n0 = NOTICES[sort][item[2]], n, out, who, start, events, after, tries = 0, back;
      var numbered = sort === 'number' || sort === 'both', begins = '';
      function has(x) { return out.indexOf(x) >= 0; }
      function and(list) { return list.length > 1 ? list.slice(0, -1).join(', ') + ' and ' + list[list.length - 1] : String(list[0]); }
      function state(o, has1) {   // who or what is out, in words
        if (sort === 'any') return o.length === 0 ? 'all ' + n + ' are in' : o.length === n ? 'none is left' : (n - o.length) + ' of ' + n + (n - o.length === 1 ? ' is left' : ' are left');
        if (!o.length) return 'nothing is out';
        if (sort === 'each') return and(o.map(function (x) { return 'the ' + x; })) + (o.length === 1 ? ' has one' : ' have one each');
        if (sort === 'both') return and(Object.keys(has1).map(function (x) { return 'the ' + x + ' has number ' + has1[x]; }));
        return (o.length === 1 ? 'number ' : 'numbers ') + and(o.slice().sort(function (x, y) { return x - y; })) + (o.length === 1 ? ' is out' : ' are out');
      }
      do {   // out: the people or the numbers that are out. For things that are all alike it counts only how many there are
        n = sort === 'each' ? r.int(3, 5) : r.int(8, 20);
        who = r.shuffle(ROLES);
        out = sort === 'any' ? range(0, r.pick([0, 1, n - 2, n - 1, n])) : sort === 'each' ? who.slice(0, r.int(Math.max(1, n - 2), n)) : r.sample(range(1, n + 1), sort === 'both' ? 2 : 3).sort(function (x, y) { return x - y; });
        var has1 = {};   // both: who has which number
        if (sort === 'both') out.forEach(function (k, i) { has1[who[i]] = k; });
        start = out.slice(); events = []; after = []; back = ''; begins = '';
        var people = sort === 'each' ? r.sample(who.slice(0, n + 1), 3) : sort === 'both' ? r.sample(who.slice(0, 4), 3) : who.slice(0, 3);
        if ((sort === 'each' || sort === 'both') && r.bool(0.4)) people[2] = people[r.int(0, 1)];
        begins = state(start, has1);
        people.forEach(function (name, i) {
          var take = r.bool(0.6), key = sort === 'any' ? i : sort === 'each' ? name : r.bool(0.55) ? r.pick(start) : r.int(1, n);
          if (sort === 'both' && !take && has(key) && has1[name] !== key) key = has1[name] || 0;   // nobody brings what somebody else has
          var ok = take ? (numbered ? !has(key) && !(sort === 'both' && has1[name]) : out.length < n && !(sort === 'each' && has(key))) : sort === 'any' ? out.length > 0 : has(key);
          if (ok && take) { out = out.concat([key]); has1[name] = key; }
          if (ok && !take) { out = sort === 'any' ? out.slice(1) : out.filter(function (o) { return o !== key; }); delete has1[name]; }
          events.push('The ' + name + (take ? (numbered ? ' wants number ' + key : ' takes one') : numbered ? ' brings number ' + key : ' brings one') + '.');
          after.push(state(out, has1)); back += ok ? '1' : '0';
        });
      } while (++tries < 9000 && (back !== way || new Set(events).size < 3 || events.some(function (e) { return / 0\.$/.test(e); })));
      if (tries >= 9000) throw new Error('no such morning: ' + sort + ' ' + way);
      var least = ['one whole number', 'the names of those who have one', 'true or false for each ' + n0.one, 'the names, each with its number'];
      var ask = { any: 'How many are left at that moment, and how many are out?', each: 'Who has one at that moment, and is one left? Read the notice again.', number: 'Which numbers are out at that moment?', both: 'Who has which number at that moment? Read the notice again.' }[sort];
      var toldTraps = {
        any: [[TOLD[1], 'Does this notice treat two people differently?'], [TOLD[2], 'Does it matter which one you get?'], [TOLD[3], 'Which rule of the notice uses a name or a number?']],
        each: [[TOLD[0], 'Is it the same whoever comes? Read the first rule.'], [TOLD[2], 'Does it matter which one you get?'], [TOLD[3], 'Which of the two does a rule of this notice use?']],
        number: [[TOLD[0], 'Is one as good as another here?'], [TOLD[1], 'What does a person have to say here?'], [TOLD[3], 'Which of the two does a rule of this notice use?']],
        both: [[TOLD[0], 'Is one as good as another here, and everybody treated alike?'], [TOLD[1], 'Does it matter which one you get?'], [TOLD[2], 'Which rule is about people?']]
      }[sort];
      var leastTraps = {
        any: [[least[1], 'Does a rule ask who has one?'], [least[2], 'All are alike. What must `take` know before it gives one out?'], [least[3], 'Does a rule ask who has which one?']],
        each: [[least[0], 'Is there a rule that asks for more than how many are left?'], [least[2], 'All are alike. Which rule is about people?'], [least[3], 'Which of the two does no rule ask for?']],
        number: [[least[0], 'Somebody asks for number ' + r.int(1, n) + '. Can one number tell whether it is there?'], [least[1], 'Does a rule ask who has one?'], [least[3], 'Which of the two does no rule ask for?']],
        both: [[least[0], 'Which rules ask for more than how many are left?'], [least[1], 'Somebody asks for number ' + r.int(1, n) + '. Do the names tell whether it is there?'], [least[2], 'Which rule is about people?']]
      }[sort];
      var notice = n0.rule + ' We have ' + n + (numbered ? ', from 1 to ' + n + '. Is it out? Choose another one.' : '. None left? Please wait.') + ' We take back only what we lent.';
      return {
        spec: { notice: notice, have: n, start: begins, events: events, thing: n0.one },
        stem: [
          P(n0.at + ' hangs a notice about ' + n0.more + ': "' + notice + '"'),
          P('A program keeps these rules with two operations, `take` and `give`. Each gives back true if it is done, and false if it is refused. At the start, ' + begins + '.')
        ],
        parts: [
          part('The heading of `take`', [[pick('the least that it must be told', TOLD, TELL[sort], toldTraps)]]),
          part('Three people come, one after the other. What does the operation give back?', events.map(function (e, i) {
            return [pick(e.slice(0, -1), TF, TF[back.charAt(i) === '1' ? 0 : 1], [[TF[back.charAt(i) === '1' ? 1 : 0], ask]])];
          }), { show: [TABLE(['who comes', 'gives back', 'after it'], events.map(function (e, i) { return [e.slice(0, -1), TF[back.charAt(i) === '1' ? 0 : 1], after[i]]; }))] }),
          part('The implementation', [[pick('the least that it must store', least, least[{ any: 0, each: 1, number: 2, both: 3 }[sort]], leastTraps)]], {
            why: { any: 'Nobody asks who has one or which one it is. How many are left decides every call, and the number ' + n + ' never changes.',
              each: 'Somebody who has one already is refused, so the program must know who that is. How many are left follows from the number of names.',
              number: 'Each call is about one number, and is decided by whether that one is out. Nobody asks who has it.',
              both: 'A number that is out is refused, and so is somebody who has one already. So the program must know who has which one.' }[sort]
          })
        ]
      };
    }
  });

  // ---------- question 7: an ADT or not ----------
  // A bank of 28 descriptions, seven of each sort. A question takes four of them, and any sort can come twice or not at all. What decides:
  // are there operations, are there rules for them, and does it say how the data is stored
  var SORTS = { A: 'an ADT', I: 'one implementation', N: 'names without rules', D: 'data without operations' }, SORT = [SORTS.A, SORTS.I, SORTS.N, SORTS.D];
  var TEXTS = {
    A: [
      'A parking meter: `add(minutes)` puts time on. `left()` gives back the minutes that are left, and never less than 0.',
      'A stamp collection: `add(stamp)` changes nothing if the stamp is there already. `has(stamp)` gives back true or false.',
      'A guest book: `sign(name)` adds a name. `newest()` gives back the name that was signed last, and is refused while there is none.',
      'A bird list: `seen(bird)` counts one more of that bird. `count(bird)` gives back how many, and 0 for a bird that nobody saw.',
      'A tea tin: `fill(grams)` is refused if the tin would hold more than 200. `take(grams)` is refused if there is less.',
      'A bathtub: `run(litres)` adds water, up to 150 litres. `drain()` lets all of it out. `level()` gives back the litres.',
      'A timer for sunscreen: `rub()` starts two hours. `safe()` gives back true until they are over, and false after that.'
    ],
    I: [
      'A Java class for a parking meter, with one private number for the minutes and the code of its methods `add` and `left`.',
      'Two Python lists, one of stamps and one of years, and a function that looks a stamp up in both.',
      'An array of 24 numbers, one for each hour of a bell tower, and a method that adds 1 at the place of the hour.',
      'A file with one line for each guest, and the code of `sign` and `newest`, which write and read its lines.',
      'A Python dictionary from birds to numbers, and the lines that add 1 for a bird.',
      'A class for a bathtub, with `self.__litres = 0` in its constructor and all its methods written out.',
      'A list of the times at which somebody rubbed in sunscreen, and the code that compares the last one with the clock.'
    ],
    N: [
      '`fill`, `drain` and `level`, on a note for a program about a bathtub. What they do is still to be agreed.',
      'A Java interface for a bell tower, with the headings of `ring` and `rings`. No comment says what they do.',
      'Four words for the buttons of a sundial app: `north`, `turn`, `shade`, `save`. Nothing else is written yet.',
      'Three methods for a film camera: `load()`, `shoot()`, `rewind()`. Each has a name and two brackets, and no more.',
      '`pick(number)` and `hang(number)` for a hymn board, without a word on what is refused or given back.',
      'A plan for a beehive: `open`, `feed`, `close`. The team meets tomorrow to say what they mean.',
      '`cut(pattern)` and `sew(pattern)`, for a sewing program. Nobody has said yet what a call changes.'
    ],
    D: [
      'A tide table: for each day of the month, the times of high and low water.',
      'Ten hymn numbers in an array, in the order in which they are sung.',
      'A list of egg boxes: for each one its size, its colour and its price.',
      'The dates of the full moons of next year in a file, one on each line.',
      'One whole number: the grams of tea that are in a tin.',
      'A table of nail polish: one row for each bottle, with its colour and its number.',
      'An array of 30 true or false values, one for each step of a rope ladder: safe or not.'
    ]
  };
  var HINTS = {
    A: { I: 'Does the text say how anything is stored?', N: 'Does the text say what a call changes, refuses or gives back?', D: 'Is there something that a program can call?' },
    I: { A: 'Does it leave open how the data is stored?', N: 'Is there more here than the names?', D: 'What stands beside the data?' },
    N: { A: 'What does a call change, refuse or give back? Look for a rule.', I: 'Where are the stored data and the code?', D: 'Which data is stored here?' },
    D: { A: 'What can a program call here?', I: 'Is there code that works on the data?', N: 'Which operation has a name here?' }
  };
  kind('B4.1.1', {
    id: 'case', q: 7, land: 3, form: 'Can or not?', tag: 'the borderline case', keeps: 'the question: an ADT or not',
    list: mix([['AIND', 18]].concat(['AAIN', 'AAID', 'AAND', 'IIAN', 'IIAD', 'IIND', 'NNAI', 'NNAD', 'NNID', 'DDAI', 'DDAN', 'DDIN'].map(function (x) { return [x, 3]; }), ['AAII', 'AANN', 'AADD', 'IINN', 'IIDD', 'NNDD'].map(function (x) { return [x, 1]; }))),
    make: function (r, sorts) {
      var bags = {}, cases = r.shuffle(sorts.split('')).map(function (x) { bags[x] = bags[x] || r.shuffle(TEXTS[x]); return [x, bags[x].pop()]; }), letter = function (i) { return '(' + 'abcd'.charAt(i) + ')'; };
      var cells = { A: ['yes', 'yes', 'left open'], I: ['yes', 'in the code', 'yes'], N: ['yes', 'no', 'no'], D: ['no', 'no', 'yes'] };
      return {
        spec: { texts: cases.map(function (c) { return c[1]; }) },
        stem: [P('Four descriptions. An ADT names operations and states their rules. It leaves open how the data is stored.'), TABLE(['', 'the description'], cases.map(function (c, i) { return [letter(i), c[1]]; }))],
        parts: [part('What is each of them?', cases.map(function (c, i) {
          return [pick(letter(i), SORT, SORTS[c[0]], Object.keys(HINTS[c[0]]).map(function (x) { return [SORTS[x], HINTS[c[0]][x]]; }))];
        }), { show: [TABLE(['', 'operations', 'their rules', 'how it is stored'], cases.map(function (c, i) { return [letter(i)].concat(cells[c[0]]); }))], why: 'Two questions settle each case. Are there operations with rules? Does it say how the data is stored?' })]
      };
    }
  });
});
