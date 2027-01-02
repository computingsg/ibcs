/* The fresh questions of unit B2.4.5, Tracing recursive algorithms. Only the page of this unit loads this script: see "Fresh
   questions" in site/README.md. The steps come from site/sims.js, and tools/fresh_answers.py works every answer out again by running
   the printed Python. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var SIMS = typeof module !== 'undefined' && module.exports ? require('../sims.js') : window.SSBD_SIMS;
  var kind = K.kind, part = K.part, num = K.num, seq = K.seq, MINUS = K.MINUS, nf = K.nf, many = K.many, list = K.list, sum = K.sum,
    range = K.range, P = K.P, TABLE = K.TABLE;

  // the listings that the unit prints: tools/check-site.js compares each with typeset/gen/b2-0405.json
  var CODE = K.listings('B2.4.5', {
    more: ['def more(empties):', '    if empties < 10:', '        return 0', '    cans = empties // 10', '    return cans + more(cans + empties % 10)'],
    side: ['def side(a, b):', '    if b == 0:', '        return a', '    return side(b, a % b)'],
    plates: ['def plates(dishes, take):', '    if take == 0 or take == dishes:', '        return 1', '    with_it = plates(dishes - 1, take - 1)', '    without = plates(dishes - 1, take)', '    return with_it + without']
  }, { // the Java that the book prints beside the Python
    more: ['static int more(int empties) {', '    if (empties < 10) {', '        return 0;', '    }', '    int cans = empties / 10;', '    return cans + more(cans + empties % 10);', '}']
  });

  var CANS = 'Ten empties pay for one more can, and that can is returned too. `more(empties)` returns how many more cans a heap of empties pays for in the end.';
  function moreTable(calls, need) { // the worked table of the calls of more, with what each returns
    var d = need || 10, back = [0], rows = [], i, tail = need ? ', ' + need : '';
    for (i = calls.length - 2; i >= 0; i--) back.unshift(Math.floor(calls[i] / d) + back[0]);
    calls.forEach(function (e, j) {
      var name = '`more(' + e + tail + ')`';
      if (j === calls.length - 1) rows.push([name, '', '', 'the base case: no call', '0']);
      else rows.push([name, String(Math.floor(e / d)), String(e % d), '`more(' + calls[j + 1] + tail + ')`', Math.floor(e / d) + ' + ' + back[j + 1] + ' = ' + back[j]]);
    });
    return { table: TABLE(['the call', 'cans from this trip', 'empties left over', 'it asks', 'it returns'], rows), back: back };
  }
  function noLeftovers(e, d) { // the calls if the empties left over were thrown away: a common slip
    var out = [e];
    while (e >= d) { e = Math.floor(e / d); out.push(e); }
    return out;
  }
  var LEFT_OVER = 'The empties left over go back in with the new cans: the next call is `more(cans + empties % 10)`.';
  var FIRST_TRIP = 'That is the first trip only. The cans from that trip become empties too.';

  kind('B2.4.5', {
    id: 'trips', q: 1, land: 1, form: 'Compare', tag: 'what is added on the way up', keeps: 'the calls',
    of: 60,
    make: function (r) {
      var e;
      do { e = r.bool(0.6) ? r.int(100, 999) : r.int(1000, 4999); } while ([365, 730, 1000].indexOf(e) >= 0);
      var m = SIMS.calls.more(e), trips = m.calls.length - 1, cans = m.calls.slice(0, -1).map(function (x) { return Math.floor(x / 10); });
      return {
        spec: { empties: e, edits: [['def more(empties):', 'def trips(empties):'], ['return cans + more(cans + empties % 10)', 'return 1 + trips(cans + empties % 10)']] },
        stem: [P(CANS), P('`trips` is `more` with one change in its last line. Both make the same calls.'),
          CODE('more', { edits: [['def more(empties):', 'def trips(empties):'], ['return cans + more(cans + empties % 10)', 'return 1 + trips(cans + empties % 10)']],
            java: [['static int more(int empties) {', 'static int trips(int empties) {'], ['return cans + more(cans + empties % 10);', 'return 1 + trips(cans + empties % 10);']], cap: '`trips`: the last line adds 1' }), CODE('more', { fold: true })],
        parts: [part('For ' + nf(e) + ' empties', [
          [num('`more(' + e + ')` returns', m.value, [[trips, 'Read the last line of `more`. What does it add on the way up?'], [Math.floor(e / 10), FIRST_TRIP], [sum(noLeftovers(e, 10).slice(1)), LEFT_OVER]])],
          [num('`trips(' + e + ')` returns', trips, [[m.calls.length, 'The base case returns 0, not 1. Count only the calls that go to the machine.'], [m.value, 'Read the last line of `trips`. What does it add on the way up?'], [trips - 1, 'Each call that is not the base case adds 1. Count those calls again.']])]
        ], { why: 'The calls have ' + list(m.calls) + ' empties. `more` adds the cans of each trip: ' + cans.join(' + ') + ' = ' + m.value + '. `trips` adds 1 for each call that is not the base case: ' + many(trips, 'trip', 'trips') + ' to the machine.' })]
      };
    }
  });

  kind('B2.4.5', {
    id: 'sums', q: 2, land: 1, form: 'Trace', tag: 'how the trace is kept', keeps: 'the code', of: 60,
    make: function (r) {
      var e;
      do { e = r.bool(0.7) ? r.int(100, 999) : r.int(1000, 3999); } while ([365, 730, 1000, 128].indexOf(e) >= 0);
      var m = SIMS.calls.more(e), t = moreTable(m.calls), plain = noLeftovers(e, 10);
      return {
        spec: { empties: e },
        stem: [P(CANS), CODE('more', { fold: true })],
        parts: [part('The calls of `more(' + e + ')`', [
          [seq('the number of empties in each call, in order', m.calls, [[plain, LEFT_OVER], [m.calls.slice(0, -1), 'Count the last call too. It is the base case, and it returns 0.'], [m.calls.slice(1), 'Start with the first call: ' + nf(e) + ' empties.']])],
          [num('`more(' + e + ')` returns', m.value, [[sum(plain.slice(1)), 'You left out the empties that were left over. They join the new cans for the next trip.'], [Math.floor(e / 10), FIRST_TRIP], [m.calls.length, 'That is the number of calls. Add the cans of each trip.']])]
        ], { show: [t.table] })]
      };
    }
  });

  kind('B2.4.5', {
    id: 'size', q: 5, land: 2, form: 'Predict', tag: 'the size', keeps: 'the code',
    list: [100, 200, 500, 2000, 10000, 20000, 50000, 100000, 500000, 10000000],
    make: function (r, e) {
      var m = SIMS.calls.more(e), big = SIMS.calls.more(10 * e), c = m.calls.length, c10 = big.calls.length, cans = m.calls.slice(0, -1).map(function (x) { return nf(Math.floor(x / 10)); });
      return {
        spec: { empties: e },
        stem: [P(CANS), CODE('more', { fold: true })],
        parts: [part('`more(' + e + ')`: ' + nf(e) + ' empties', [
          [num('it returns', m.value, [[e / 10, FIRST_TRIP], [e / 10 + e / 100, 'Go on: those cans become empties too, until fewer than 10 are left.']])],
          [num('calls made', c, [[c - 1, 'Count the last call too. It is the base case.'], [m.value, 'Count the calls and not the cans: one call for each trip, and one for the base case.']])]
        ], { why: 'The calls have ' + list(m.calls) + ' empties: ' + c + ' calls. The cans add up: ' + cans.join(' + ') + ' = ' + nf(m.value) + '.' }),
        part('Ten times as many empties: `more(' + 10 * e + ')`', [[num('calls made', c10, [[10 * c, 'Ten times the empties is not ten times the calls. Each call works on about a tenth of the empties of the call before it.'], [c, 'How many trips bring ' + nf(10 * e) + ' empties down to ' + nf(e) + '?']])]],
          { why: 'Each call works on about a tenth of the empties of the call before it. Ten times the empties is ' + (c10 - c === 1 ? 'one more call' : (c10 - c) + ' more calls') + ', so the pile of calls stays short.' })]
      };
    }
  });

  var NEED = { edits: [['def more(empties):', 'def more(empties, need):'], ['empties < 10', 'empties < need'], ['empties // 10', 'empties // need'], ['more(cans + empties % 10)', 'more(cans + empties % need, need)']],
    java: [['static int more(int empties) {', 'static int more(int empties, int need) {'], ['empties < 10', 'empties < need'], ['empties / 10', 'empties / need'], ['more(cans + empties % 10)', 'more(cans + empties % need, need)']],
    cap: '`more` with a second input: `need` empties pay for one can' };
  kind('B2.4.5', {
    id: 'need', q: 6, land: 2, form: 'Zhng it', tag: 'a second input', keeps: 'the rule',
    list: (function () { // every heap of 12 to 60 empties that takes three to six calls, but not the book's own
      var out = [];
      [3, 4, 5, 6, 8].forEach(function (d) { range(12, 61).forEach(function (e) { var c = SIMS.calls.more(e, d).calls.length; if (c >= 3 && c <= 6 && !(e === 30 && d === 5)) out.push([e, d]); }); });
      return out;
    })(),
    make: function (r, c) {
      var e = c[0], d = c[1], m = SIMS.calls.more(e, d);
      var t = moreTable(m.calls, d), plain = noLeftovers(e, d);
      return {
        spec: { empties: e, need: d, edits: NEED.edits },
        stem: [P('A smaller can costs **' + d * 10 + ' cents** with the deposit, so ' + d + ' empties pay for one. `more` gets a second input, `need`, for that number.'), CODE('more', NEED)],
        parts: [part('`more(' + e + ', ' + d + ')`: ' + e + ' empties, and ' + d + ' empties pay for one can', [
          [seq('the number of empties in each call, in order', m.calls, [[plain, 'The empties left over go back in with the new cans: the next call has `cans + empties % need` empties.'], [m.calls.slice(0, -1), 'Count the last call too. It is the base case, and it returns 0.']])],
          [num('it returns', m.value, [[sum(plain.slice(1)), 'You left out the empties that were left over. They join the new cans for the next trip.'], [Math.floor(e / d), FIRST_TRIP], [SIMS.calls.more(e).value, 'That is the answer when 10 empties pay for a can. Here `need` is ' + d + '.']])]
        ], { show: [t.table] })]
      };
    }
  });

  kind('B2.4.5', {
    id: 'gostan', q: 8, land: 2, form: 'Gostan', tag: 'the direction of the question', keeps: 'the code; 10 empties a can', of: 60,
    make: function (r) {
      var e, m, back;
      do { e = r.int(100, 999); m = SIMS.calls.more(e); back = SIMS.chain([e]).says.split(', ').map(Number); }
      while (m.calls.length < 3 || m.calls.length > 4 || e === 365 || e === 730 || back.join() === '0,1,12');   // not the book's own
      var top = back[back.length - 1], below = back[back.length - 2], cans = top - below;
      var fits = range(cans * 10, cans * 10 + 10).filter(function (x) { return SIMS.chain([x]).says === back.join(', '); });
      var run = fits.length === 10 ? 'for every one of them' : fits.length === 1 ? 'only for ' + fits[0] : fits[fits.length - 1] - fits[0] === fits.length - 1 ? 'for ' + fits[0] + ' to ' + fits[fits.length - 1] : 'for ' + list(fits);
      return {
        spec: { back: back, example: e },
        stem: [P(CANS), P('`more` was called with a number of empties that is not shown. On the way up, its calls returned **' + back.slice(0, -1).join(', ') + ' and then ' + top + '**.'), CODE('more', { fold: true })],
        parts: [part('The first trip to the machine', [[num('cans from the first trip', cans, [[top, 'That is everything, from all the trips. Take away what the call below sent back.'], [below, 'That is what the call below sent back. The first call added its own cans to it.']])]],
          { why: 'The first call returns its own cans plus what the call below sent back: ' + top + ' ' + MINUS + ' ' + below + ' = ' + cans + '.' }),
        part('The first call', [[{ k: 'own', l: 'one first call that fits: `more` of', n: 1, sim: 'chain', want: { says: back.join(', ') }, tell: '`more({x})` sends back {says} on the way up.', a: [String(e)], d: 'one that works: ' + e }]],
          { why: many(cans, 'can needs', 'cans need') + ' ' + cans * 10 + ' to ' + (cans * 10 + 9) + ' empties. The calls below must send back ' + back.slice(0, -1).join(' and then ') + ', and that happens ' + run + '.' })]
      };
    }
  });

  kind('B2.4.5', {
    id: 'side', q: 9, land: 3, form: 'Why like that?', tag: 'the job', keeps: 'a base case and a smaller problem', of: 60,
    make: function (r) {
      var a, b, s, t;
      do {
        a = r.int(8, 60);
        b = r.int(6, 60);
        if (r.bool(0.75) && a < b) { t = a; a = b; b = t; }
        s = SIMS.calls.side(a, b);
      } while (a === b || s.calls.length < 4 || s.calls.length > 6 || (a === 21 && b === 15) || (s.value === 1 && !r.bool(0.2)));
      var c = s.calls, swapped = a < b;
      return {
        spec: { a: a, b: b },
        stem: [P('A tray of agar-agar is ' + a + ' cm by ' + b + ' cm. The cook wants square pieces of one size, as large as possible, with nothing left over. `side(' + a + ', ' + b + ')` returns the side of those squares.'), CODE('side')],
        parts: [part('The calls of `side(' + a + ', ' + b + ')`', [
          [seq('the second call: `side` of', c[1], [[[c[1][1], c[1][0]], 'The order matters: the next call is `side(b, a % b)`.'], swapped ? [[a, b], 'Here `a` is smaller than `b`. What is left when you divide `a` by `b`?'] : [[b, a - b], '`%` gives what is left after dividing, not after taking away once.']])],
          [seq('the third call: `side` of', c[2], [[[c[2][1], c[2][0]], 'The order matters: the next call is `side(b, a % b)`.'], [c[1], 'That is the second call.']])],
          [num('calls made in all', c.length, [[c.length - 1, 'Count the last call too. In it `b` is 0, and it is the base case.']]), num('it returns', s.value, [[0, 'The base case returns `a`, and not `b`. What is `a` in the last call?'], [c[c.length - 2][0], 'In that call `b` is not 0 yet, so it makes one more call.']])]
        ], { show: [TABLE(['the call', '`a % b`', 'then'], c.map(function (x, i) { return ['`side(' + x[0] + ', ' + x[1] + ')`', x[1] === 0 ? '' : String(x[0] % x[1]), x[1] === 0 ? '`b` is 0: return ' + x[0] : 'call `side(' + c[i + 1][0] + ', ' + c[i + 1][1] + ')`']; }))],
          why: 'Every call hands the answer of the next call back unchanged, so the answer of the last call is the answer of them all: ' + s.value + '. The second input gets smaller each time, so it must reach 0.' })]
      };
    }
  });

  kind('B2.4.5', {
    id: 'tree', q: 10, land: 3, form: 'Like that also can?', tag: 'the shape of the calls', keeps: 'a base case and a smaller problem',
    list: (function () {
      var out = [];
      range(3, 7).forEach(function (d) { range(1, d).forEach(function (t) { if (!(d === 4 && t === 2)) out.push([d, t]); }); });
      return out;
    })(),
    make: function (r, c) {
      var d = c[0], t = c[1], p = SIMS.calls.plates(d, t), v = p.value;
      return {
        spec: { dishes: d, take: t },
        stem: [P('At the cai png stall there are ' + d + ' dishes today, and you take ' + t + '. `plates(' + d + ', ' + t + ')` counts the different plates. One call makes two calls, so the calls form a tree.'), CODE('plates', { fold: true })],
        parts: [part('The tree of `plates(' + d + ', ' + t + ')`', [
          [num('it returns', v, [[d * t, 'Follow the code: the answer is the sum of the two calls below, all the way down to the base cases.'], [p.calls, 'Add up what the calls return, and not the calls.']])],
          [num('calls that are a base case', v, [[p.calls, 'Count only the calls that return 1 at line 3.'], [2, 'Line 2 has two tests, and many calls pass one of them.']])],
          [num('calls made in all', p.calls, [[v, 'Count the calls above the base cases too.'], [2 * v, 'How many calls stand above the base cases? Count them in your tree.']])]
        ], { why: 'Every base case returns 1, and the 1s are added on the way up. So the answer, ' + v + ', is also the number of base cases. Each of the other calls makes two calls, and that gives ' + v + ' ' + MINUS + ' 1 = ' + (v - 1) + ' of them: ' + p.calls + ' calls in all.' })]
      };
    }
  });
});
