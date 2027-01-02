/* The fresh questions of unit A2.4.3, Countermeasures. Only the page of this unit loads this script: see "Fresh questions" in site/README.md.
   This unit prints no code. tools/fresh/a2_0403.py answers each question again, with code/two_checks.py, the model of the unit's pages, where it can. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, P = K.P, TABLE = K.TABLE, nf = K.nf, range = K.range;
  K.listings('A2.4.3', {}, {});
  function until(f) { var tries = 0, x; do { x = f(); tries += 1; if (tries > 60000) throw new Error('no question after 60,000 tries'); } while (!x); return x; }
  function whole(x) { return Math.abs(x - Math.round(x)) < 1e-9; }
  function place(k, item) { return k.order.indexOf(item); }                    // which of the 60 it is for a learner: the kit mixes the list of a kind
  // Spreads scenes over the 60 in the order in which a learner meets them: each about as often as the others, none again soon, and no set twice.
  // choices(item) gives the sets that suit a question, each a list of numbers below size
  function spread(order, size, choices) {
    var used = range(0, size).map(function () { return 0; }), last = range(0, size).map(function () { return -99; }), done = [], plan = {};
    order.forEach(function (item, at) {
      var best = null, least = Infinity;
      choices(item).forEach(function (c) {
        var cost = c.reduce(function (s, i) { return 7 * s + i; }, item) % 13 / 20;
        c.forEach(function (i) { cost += used[i] * used[i] + 40 * Math.max(0, 5 - at + last[i]); });
        if (cost < least && (c.length < 2 || done.indexOf(c.slice().sort().join()) < 0)) { least = cost; best = c; }
      });
      best.forEach(function (i) { used[i] += 1; last[i] = at; });
      done.push(best.slice().sort().join());
      plan[item] = best;
    });
    return plan;
  }

  // ---------- question 1: two checks in a row ----------
  // who checks what, the names of the two sorts on the picture and in a sentence, what one and several are called, and two checks: the question and its seconds
  var ROWS = [
    { say: 'A hospital for dolls gets bills by email. Some of them are false: somebody wants money for nothing.', names: ['false', 'honest'], who: ['false ones', 'honest ones'], one: 'bill', all: 'bills', checks: [['is the account on the list?', [4, 5, 6]], ['is there an order for it?', [8, 10, 12]]] },
    { say: 'Tickets for a bobsleigh race are sold on a page. Programs order some of them, to sell them again for more money.', names: ['programs', 'fans'], who: ['programs', 'fans'], one: 'order', all: 'orders', checks: [['do many come from one place?', [2, 3, 4]], ['is the picture puzzle solved?', [8, 10, 12]]] },
    { say: 'People write about their trip to see whales. Some of the reviews come from people who were never on the boat.', names: ['false', 'honest'], who: ['false ones', 'honest ones'], one: 'review', all: 'reviews', checks: [['is there a booking for it?', [3, 4, 5]], ['does a reader believe it?', [10, 12, 20]]] },
    { say: 'An office counts badgers. People who see one send a report with a photo, and some of the reports are jokes.', names: ['jokes', 'real'], who: ['jokes', 'real ones'], one: 'report', all: 'reports', checks: [['can a badger live there?', [3, 4, 5]], ['is a badger in the photo?', [6, 8, 10]]] },
    { say: 'Customers send their drawings to a maker of mirrors, as files. Some files hold a harmful program.', names: ['harmful', 'harmless'], who: ['harmful ones', 'harmless ones'], one: 'file', all: 'files', checks: [['is it a known harmful file?', [2, 3, 4]], ['does it do harm in a test?', [6, 10, 20]]] },
    { say: 'A course in calligraphy has a page for its members. Strangers try to log in there with stolen passwords.', names: ['strangers', 'members'], who: ['strangers', 'members'], one: 'login', all: 'logins', checks: [['is the country a new one?', [1, 2, 3]], ['is the second code right?', [8, 10, 15]]] }
  ];
  var STOPS = [[1, 2], [3, 5], [3, 4], [4, 5], [9, 10], [19, 20]];             // what a check stops of the false ones
  function rest(n, share) { return n * (share[1] - share[0]) / share[1]; }     // what is left of n when a check stops this share
  function behind(pile, check) { return [rest(pile[0], check.stops), rest(pile[1], [check.mistakes, 100])]; }
  function work(pile, first, second) { var b = behind(pile, first); return (pile[0] + pile[1]) * first.seconds + (b[0] + b[1]) * second.seconds; }
  var PLACE_ROW = null;
  function slower(item) { return Math.floor(item / 4) % 4 === 1; }             // the check that takes longer for each one has to stand first
  // (b) only check 2 is there in 30 of the 60, and in 30 the two change places. In (c) check 1 first takes less time in 30, check 2 first in 30.
  // In 16 the check that takes longer for each one has to stand first
  kind('A2.4.3', {
    id: 'row', q: 1, land: 1, form: 'Trace', tag: 'one check only, or the other order', keeps: 'the rules of the two checks', list: range(0, 60),
    make: function (r, item) {
      PLACE_ROW = PLACE_ROW || spread(this.order, ROWS.length, function (i) { return (slower(i) ? [0, 3, 4] : range(0, ROWS.length)).map(function (j) { return [j]; }); });   // the seconds of these three are near each other
      var s = ROWS[PLACE_ROW[item][0]], alone = item % 2 === 0, firstWins = Math.floor(item / 2) % 2 === 0, slow = slower(item);
      var q = until(function () {
        var two = s.checks.map(function (c) { return { asks: c[0], stops: r.pick(STOPS), mistakes: r.pick([1, 2, 3, 4, 5, 6, 8, 10]), seconds: r.pick(c[1]) }; });
        if (r.bool()) two.reverse();
        var pile = [r.pick([100, 200, 400, 500, 600, 800, 1000, 2000]), r.pick([500, 1000, 1500, 2000, 3000, 4000, 5000])];
        var one = behind(pile, two[0]), other = behind(pile, two[1]), both = behind(one, two[1]), A = work(pile, two[0], two[1]), B = work(pile, two[1], two[0]);
        var all = one.concat(other, both), quick = two[0].seconds < two[1].seconds;
        return all.every(whole) && both[0] > 0 && one[0] !== other[0] && one[1] !== other[1] && two[0].mistakes !== two[1].mistakes &&
          (A < B) === firstWins && Math.abs(A - B) > 0.04 * A && (quick !== (A < B)) === slow && { pile: pile, two: two, one: one, other: other, both: both, A: A, B: B };
      });
      function hint(lead, k, words) { return lead.charAt(0).toUpperCase() + lead.slice(1) + ', ' + s.names[k] + ': ' + words; }
      var N = q.pile[0] + q.pile[1], t = q.two, n0 = s.names[0], n1 = s.names[1], w0 = s.who[0], w1 = s.who[1];
      function gates(filled) { return t.map(function (c, k) { var g = { name: 'check ' + (k + 1), say: c.asks }, a = k ? q.one : q.pile, b = k ? q.both : q.one; if (filled) g.stops = [a[0] - b[0], a[1] - b[1]]; return g; }); }
      function picture(filled) { var it = { p: 'checks', start: q.pile, gates: gates(filled), names: s.names, out: ['stopped', 'held'] }; if (!filled) it.ask = ['left 1', 'check 1', 'check 2', 'end']; return { t: 'network', items: [it] }; }
      function left(lead, k, right, from, more) { // what is left of one sort behind a check: lead names the box
        return num(lead + ': ' + s.names[k], right, [[from - right, hint(lead, k, 'that many are stopped here. How many go on?')]].concat((more || []).map(function (w) { return w[0] > 0 ? [w[0], hint(lead, k, w[1])] : null; })));
      }
      var skip = [q.pile[0] - (q.pile[0] - q.one[0]) - (q.pile[0] - q.other[0]), q.pile[1] - (q.pile[1] - q.one[1]) - (q.pile[1] - q.other[1])];   // each check taken from the whole pile
      function seconds(lead, right, first, second) {
        var b = behind(q.pile, first), box = lead.charAt(0).toUpperCase() + lead.slice(1);
        return num(lead, right, [
          [N * (first.seconds + second.seconds), box + ': does the second check still look at those that the first one has stopped?'],
          [N * first.seconds + (N - b[0] - b[1]) * second.seconds, box + ': the second check looks at those that go on.'],
          [N * first.seconds, box + ': the seconds of the second check are missing.'],
          [q.pile[0] * first.seconds + b[0] * second.seconds, box + ': the ' + w1 + ' are checked, too.'],
          [(b[0] + b[1]) * second.seconds, box + ': the seconds of the first check are missing.']
        ]);
      }
      return {
        spec: { came: q.pile, names: s.names, checks: t.map(function (c) { return { stops: c.stops, mistakes: c.mistakes, seconds: c.seconds }; }), then: alone ? 'check 2 alone' : 'check 2 first' },
        stem: [
          P(s.say + ' Two checks stand in a row. This week **' + nf(N) + ' ' + s.all + '** come.'),
          TABLE(['', 'check 1', 'check 2'], [
            ['it asks'].concat(t.map(function (c) { return c.asks; })),
            ['stops of the ' + w0].concat(t.map(function (c) { return c.stops[0] + ' of ' + c.stops[1]; })),
            ['also stops of the ' + w1].concat(t.map(function (c) { return c.mistakes + ' of 100'; })),
            ['seconds for each ' + s.one].concat(t.map(function (c) { return String(c.seconds); }))
          ]),
          picture(false)
        ],
        parts: [
          part('Check 1 stands first. What is left behind it, and what gets through both checks?', [
            [left('behind check 1', 0, q.one[0], q.pile[0]), left('behind check 1', 1, q.one[1], q.pile[1])],
            [left('through both', 0, q.both[0], q.one[0], [[skip[0], 'how many of them does check 2 still see?'], [q.other[0], 'check 1 has stopped some of them already.']]),
              left('through both', 1, q.both[1], q.one[1], [[skip[1], 'how many of them does check 2 still see?'], [q.other[1], 'check 1 has held back some of them already.']])]
          ], { show: [picture(true)] }),
          alone ? part('Now check 1 is broken, and only **check 2** is there. What gets through?', [
            [left('check 2 alone', 0, q.other[0], q.pile[0], [[q.both[0], 'nobody has stopped any of them before.'], [q.one[0], 'which check is broken?']]),
              left('check 2 alone', 1, q.other[1], q.pile[1], [[q.both[1], 'nobody has held back any of them before.'], [q.one[1], 'which check is broken?']])]
          ], { why: sentence(0) + ' ' + sentence(1) })
            : part('Now the two change places: **check 2** stands first. What is left behind it? And how many ' + w0 + ' get through both checks now?', [
              [left('behind check 2', 0, q.other[0], q.pile[0], [[q.one[0], 'which check stands first now?']]),
                left('behind check 2', 1, q.other[1], q.pile[1], [[q.one[1], 'which check stands first now?']]),
                pick('through both, ' + n0, ['fewer than before', 'just as many as before', 'more than before'], 'just as many as before', ['fewer than before', 'more than before'].map(function (o) { return [o, 'Through both: take the numbers behind check 2, and let check 1 stop its part of them.']; }))]
            ], { why: sentence(0) + ' ' + sentence(1) + ' Check 1 then leaves ' + nf(q.both[0]) + ' and ' + nf(q.both[1]) + '.' }),
          part('Look at the seconds for each ' + s.one + '. How many seconds do the two checks take for all ' + s.all + ', in each order? And which order takes less time?', [
            { f: [seconds('check 1 first', q.A, t[0], t[1])], why: nf(N) + ' × ' + t[0].seconds + ' + ' + nf(q.one[0] + q.one[1]) + ' × ' + t[1].seconds + ' = ' + nf(q.A) },
            { f: [seconds('check 2 first', q.B, t[1], t[0]), pick('less time', ['check 1 first', 'check 2 first'], q.A < q.B ? 'check 1 first' : 'check 2 first', ['check 1 first', 'check 2 first'].map(function (o) { return [o, 'Less time: compare your two numbers.']; }))],
              why: nf(N) + ' × ' + t[1].seconds + ' + ' + nf(q.other[0] + q.other[1]) + ' × ' + t[0].seconds + ' = ' + nf(q.B) }
          ])
        ]
      };
      function sentence(k) { return nf(q.pile[k]) + ' − ' + nf(q.pile[k] - q.other[k]) + ' = ' + nf(q.other[k]) + '.'; }
    }
  });

  // ---------- question 2: one system that tells, or one that holds back ----------
  // the place, an honest event that looks odd and cannot wait, and a harmful one that looks like every other
  var GUARDS = [
    ['A machine bores a tunnel under a town, and its maker looks after it from far away.', 'On a Sunday night, water breaks into the tunnel. An engineer logs in from a hotel abroad to stop the machine.', 'Somebody has stolen an engineer\u2019s laptop, with the password on a note. On Tuesday at ten, when the engineer logs in every day, the thief logs in with it.'],
    ['A firm fills bottles with lemonade, and every machine is on its network.', 'At midnight the bottles jam. A worker sends the machine a new program from home, for the first time.', 'The price list of a supplier comes on the first of the month, as always. Somebody has put a harmful program into it that nobody has seen before.'],
    ['On a farm, silkworms grow in warm rooms. The heating is set over the network.', 'In a cold night the heating fails. The farmer sets it from a new phone, far from home.', 'Somebody has watched the farmer type the password, and logs in at noon on the computer of the farm.'],
    ['A nursery keeps the eggs of sea turtles in warm sand, and the warmth is set over the network.', 'In a storm the warmth falls. A keeper logs in at three in the morning, from a phone that the system does not know.', 'A stranger has found a keeper\u2019s password on a note. The stranger logs in on a quiet afternoon from a computer of the nursery.'],
    ['Two cars of a funicular go up and down a mountain. Somebody in the valley steers them over the network.', 'After a thunderstorm both cars stand still, with people in them. The chief engineer connects from a holiday, late in the evening.', 'The computer of the ticket office has caught a harmful program. It connects in the morning when the office opens, like every day.'],
    ['A drawbridge opens for ships. Whoever opens it sits 20 km away.', 'At two at night a ship without an engine drifts towards the bridge. The order to open comes at once, and the bridge has never been opened at that hour.', 'A stranger has got into the office, and opens the bridge from there, at the hour when it opens every day.'],
    ['In a marble quarry, cranes lift heavy blocks. Their maker reaches them over the network.', 'A block hangs in the air, and its crane does not react. The maker connects at once, from an office that has never connected before.', 'A stranger sits down at a computer in the maker\u2019s office where somebody is still logged in, and connects. It is the day of the monthly check.'],
    ['Ninety stations listen for earthquakes, and send what they hear to one office.', 'The ground shakes near one station. It sends a hundred times as much as on other days.', 'One station has a harmful program. It sends false numbers that look like those of a calm day.']
  ];
  var EVENT = ['gets in at once, and somebody is told', 'gets in at once, and nobody is told', 'waits until somebody has looked'], PLACE_TELL = null;
  // Plan A loses fewer minutes in 30 of the 60, and plan B in 30. The event in (c) is honest and looks odd in 40, and it is harmful and looks like every other in 20
  kind('A2.4.3', {
    id: 'tell', q: 2, land: 1, form: 'Compare', tag: 'tell somebody, or stop it at once', keeps: 'what looks odd to the system', list: range(0, 60),
    make: function (r, item) {
      PLACE_TELL = PLACE_TELL || spread(this.order, GUARDS.length, function () { return range(0, GUARDS.length).map(function (j) { return [j]; }); });
      var s = GUARDS[PLACE_TELL[item][0]], aWins = item % 2 === 0, odd = item % 3 !== 1;
      var q = until(function () {
        var f = r.int(4, 24), a = r.int(2, f - 1), n = 50 * r.int(8, 80), b = r.int(3, 40), H = 10 * r.int(3, 24), G = 5 * r.int(1, 12), A = f * H, B = (f - a) * H + b * G;
        return a !== b && f - a !== a && f - a !== b && f !== b && G !== H && (A < B) === aWins && Math.abs(A - B) >= 0.1 * Math.max(A, B) && { f: f, a: a, n: n, b: b, H: H, G: G, A: A, B: B };
      });
      var miss = q.f - q.a;
      function pair(name, gets, held, more) {
        return [num(name + ': harmful ones that get in', gets, more[0]), num(name + ': honest ones that wait', held, more[1])];
      }
      function happens(name, right, hints) { return pick(name, EVENT, right, EVENT.map(function (o) { return [o, hints]; })); }
      return {
        spec: { harmful: [q.f, q.a], honest: [q.n, q.b], minutes: [q.H, q.G], event: odd ? s[1] : s[2] },
        stem: [
          P(s[0] + ' A system looks at every connection, and marks what looks odd. Last week it was like this:'),
          TABLE(['', 'came', 'marked as odd'], [['harmful', String(q.f), String(q.a)], ['honest', nf(q.n), String(q.b)]]),
          P('**Plan A**: the system lets everything in, and tells somebody about each connection that it marks. **Plan B**: it holds each marked connection back until somebody has looked, and only the honest ones may go on.')
        ],
        parts: [
          part('The same week again, with each plan. How many harmful connections get in, and how many honest ones have to wait?', [
            { f: pair('plan A', q.f, 0, [[[miss, 'Plan A, harmful: does this plan stop anything?'], [q.a, 'Plan A, harmful: some are not marked. What happens to those?'], [0, 'Plan A, harmful: does this plan stop anything?']], [[q.b, 'Plan A, honest: does anybody have to wait in this plan?'], [q.a + q.b, 'Plan A, honest: does anybody have to wait in this plan?'], [q.n, 'Plan A, honest: does anybody have to wait in this plan?']]]), why: 'Plan A stops nothing, and nobody waits.' },
            { f: pair('plan B', miss, q.b, [[[0, 'Plan B, harmful: does the system mark every harmful one?'], [q.a, 'Plan B, harmful: these are held back. Which ones are not?'], [q.f, 'Plan B, harmful: some of them are held back.']], [[q.a + q.b, 'Plan B, honest: some of the marked ones are harmful.'], [q.n, 'Plan B, honest: only what is marked has to wait.'], [0, 'Plan B, honest: what happens to an honest one that looks odd?']]]), why: q.f + ' − ' + q.a + ' = ' + miss + '. A harmful one that does not look odd gets in.' }
          ]),
          part('A harmful connection that gets in costs **' + q.H + ' minutes** of work. An honest one that has to wait costs **' + q.G + ' minutes**. How many minutes does each plan cost in such a week, and which costs less?', [
            { f: [num('plan A', q.A, [[q.B, 'Plan A: which numbers belong to this plan?'], [q.a * q.H, 'Plan A: every harmful one gets in, marked or not.'], [q.A + q.b * q.G, 'Plan A: nobody waits here.']]), num('plan B', q.B, [[miss * q.H, 'Plan B: the honest ones that wait cost time as well.'], [q.b * q.G, 'Plan B: some harmful ones still get in.'], [q.a * q.H + q.b * q.G, 'Plan B: which harmful ones get in here?']]), pick('costs less', ['plan A', 'plan B'], q.A < q.B ? 'plan A' : 'plan B', ['plan A', 'plan B'].map(function (o) { return [o, 'Costs less: compare your two numbers.']; }))],
              why: 'Plan A: ' + q.f + ' × ' + q.H + ' = ' + nf(q.A) + '. Plan B: ' + miss + ' × ' + q.H + ' + ' + q.b + ' × ' + q.G + ' = ' + nf(q.B) + '.' }
          ]),
          part('Then this happens: ' + (odd ? s[1] : s[2]) + ' What becomes of this connection in each plan?', [
            { f: [happens('plan A', odd ? EVENT[0] : EVENT[1], 'Plan A: would the system mark this? And what does this plan do then?'), happens('plan B', odd ? EVENT[2] : EVENT[1], 'Plan B: would the system mark this? And what does this plan do then?')],
              why: odd ? 'It looks odd, and it is honest. The system cannot tell the difference, and plan B makes people wait when they have no time.' : 'Nothing about it looks odd, so neither plan finds it.' }
          ])
        ]
      };
    }
  });

  // ---------- question 3: what part of the stopped ones was honest ----------
  // who has the filter, one and several of what it looks at, the false sort and the honest sort in a sentence
  var FILTERS = [
    ['A scuba school has a filter for its emails.', 'email', 'emails', 'false', 'honest'],
    ['A skateboard shop has a filter for its orders. Some of them are paid with stolen cards.', 'order', 'orders', 'false', 'honest'],
    ['People book hearing tests on a page. Programs fill in the form, too, and a filter looks for them.', 'booking', 'bookings', 'false', 'real'],
    ['People who keep axolotls write to each other on a page. A filter looks for advertisements.', 'message', 'messages', 'unwanted', 'good'],
    ['A sleeper train sells its beds on a page. A filter looks at each login, and tries to find stolen passwords.', 'login', 'logins', 'false', 'honest'],
    ['Firms send files to a marzipan maker. A filter looks for the harmful ones.', 'file', 'files', 'harmful', 'harmless']
  ];
  var MONTHS = [['March', 'April', 'May'], ['June', 'July', 'August'], ['September', 'October', 'November'], ['January', 'February', 'March'], ['May', 'June', 'July']];
  var WORKS = ['it works as well as before', 'it stops a smaller part of the # ones', 'it stops a larger part of the ^ ones'];
  var BECAUSE = {
    fewer: 'The filter is the same. There was less for it to find, and its mistakes stayed as many as before.',
    more: 'The filter is the same. There was more for it to find, and its mistakes stayed as many as before.',
    alike: 'Both sorts have grown in step, and so the part stays the same.'
  };
  var PARTS = null, PLACE_PART = null;
  function months(change) { // pairs of months with the same filter, in which the honest part of the stopped ones is a whole number of percent
    if (!PARTS) {
      PARTS = { fewer: [], more: [], alike: [] };
      [80, 90, 95, 96, 98].forEach(function (p) {
        [1, 2, 3, 4, 5].forEach(function (m) {
          var all = [];
          [50, 100, 150, 200, 250, 300, 400, 500, 600, 800, 1000, 1200, 1500, 2000, 3000, 4000, 5000, 6000].forEach(function (f) {
            [500, 800, 1000, 1200, 1500, 2000, 2500, 3000, 4000, 5000, 6000, 8000].forEach(function (h) {
              var sf = f * p / 100, sh = h * m / 100, part = 100 * sh / (sf + sh);
              if (whole(sf) && whole(sh) && whole(part) && part >= 4 && part <= 90) all.push({ f: f, h: h, sf: sf, sh: sh, part: part });
            });
          });
          all.forEach(function (a) {
            all.forEach(function (b) {
              var set = { p: p, m: m, a: a, b: b };
              if (a.h === b.h && b.f <= a.f / 3 && b.part >= 1.5 * a.part) PARTS.fewer.push(set);
              if (a.h === b.h && b.f >= 3 * a.f && a.part >= 1.5 * b.part) PARTS.more.push(set);
              if (a.f < b.f && a.f * b.h === b.f * a.h) PARTS.alike.push(set);
            });
          });
        });
      });
    }
    return PARTS[change];
  }
  // In the second month there are far fewer false ones in 30 of the 60, far more in 15, and more of both sorts, so that the part stays, in 15.
  // In the third month the filter works as well as before in 20, stops a smaller part of the false ones in 20, and a larger part of the honest ones in 20
  kind('A2.4.3', {
    id: 'part', q: 3, land: 1, form: 'Predict', tag: 'how many false ones there are', keeps: 'the filter, and what it looks for', list: range(0, 60),
    make: function (r, item) {
      PLACE_PART = PLACE_PART || spread(this.order, FILTERS.length, function () { return range(0, FILTERS.length).map(function (j) { return [j]; }); });
      var s = FILTERS[PLACE_PART[item][0]], change = item % 4 < 2 ? 'fewer' : item % 4 === 2 ? 'more' : 'alike', state = item % 3, name = MONTHS[Math.floor(item / 3) % MONTHS.length];
      var fits = function (x) { return x.replace('#', s[3]).replace('^', s[4]); };
      var q = until(function () {
        var set = r.pick(months(change)), p = state === 1 ? r.pick([50, 60, 70, 75, 80, 85].filter(function (x) { return x <= set.p - 10; })) : set.p, m = state === 2 ? set.m * r.pick([2, 3, 4]) : set.m;
        var f = 50 * r.int(1, 60), h = 100 * r.int(4, 90), sf = f * p / 100, sh = h * m / 100;
        // the third month has other numbers than the two before, and it must not be told by the count of the stopped ones alone
        var fair = state === 0 ? sf < 0.7 * set.a.sf || sf > 1.5 * set.a.sf : state === 1 ? sf > 1.1 * set.a.sf : sh < set.a.sh && sh !== set.b.sh;
        return whole(sf) && whole(sh) && f !== set.a.f && f !== set.b.f && h !== set.a.h && h !== set.b.h && fair && m <= 20 && { p: set.p, m: set.m, a: set.a, b: set.b, c: { f: f, h: h, sf: sf, sh: sh } };
      });
      function month(x) {
        var all = x.sf + x.sh;
        return [{ f: [num('stopped in all', all, [[x.sf, 'Stopped in all: the filter stops some ' + s[4] + ' ones as well.'], [x.sh, 'Stopped in all: that is one sort only.'], [x.f + x.h, 'Stopped in all: that is how many came.'], [x.f * q.p / 100 + x.h * q.p / 100, 'Stopped in all: the two sorts have different rules.']])],
          why: nf(x.sf) + ' + ' + nf(x.sh) + ' = ' + nf(all) }, { f: [num(s[4] + ' ones among them, in percent', x.part, [
            [100 - x.part, 'In percent: that is the part of the ' + s[3] + ' ones.'], [q.m, 'In percent: that is their part among the ' + s[4] + ' ones that came. Divide by all that were stopped.'],
            [100 - q.p, 'In percent: what part of the stopped ones is ' + s[4] + '?'], [x.sh, 'In percent: that is a number of ' + s[2] + '.']], { u: '%' })], why: nf(x.sh) + ' of ' + nf(all) + ' are ' + x.part + ' of 100.' }];
      }
      return {
        spec: { stops: q.p, mistakes: q.m, first: [q.a.f, q.a.h], second: [q.b.f, q.b.h], third: { came: [q.c.f, q.c.h], stopped: [q.c.sf, q.c.sh] }, sorts: [s[3], s[4]] },
        stem: [
          P(s[0] + ' It stops **' + q.p + ' of 100** ' + s[3] + ' ' + s[2] + ', and by mistake **' + q.m + ' of 100** ' + s[4] + ' ones.'),
          TABLE([s[2] + ' that came', name[0], name[1]], [[s[3]].concat([q.a.f, q.b.f].map(nf)), [s[4]].concat([q.a.h, q.b.h].map(nf))])
        ],
        parts: [
          part('**' + name[0] + '**: how many ' + s[2] + ' does the filter stop? And what part of these are ' + s[4] + '?', month(q.a)),
          part('**' + name[1] + '**: the same filter, and other numbers. How many does it stop now, and what part of these are ' + s[4] + '?', month(q.b), { why: BECAUSE[change] }),
          part('**' + name[2] + '**: of ' + nf(q.c.f) + ' ' + s[3] + ' ' + s[2] + ' the filter stopped ' + nf(q.c.sf) + ', and of ' + nf(q.c.h) + ' ' + s[4] + ' ones ' + nf(q.c.sh) + '. What about the filter?', [
            { f: [pick('the filter', WORKS.map(fits), fits(WORKS[state]), WORKS.map(function (o) { return [fits(o), 'Work out how many of 100 it stops, for each sort, and compare with its rule.']; }))],
              why: nf(q.c.sf) + ' of ' + nf(q.c.f) + ' are ' + 100 * q.c.sf / q.c.f + ' of 100. ' + nf(q.c.sh) + ' of ' + nf(q.c.h) + ' are ' + 100 * q.c.sh / q.c.h + ' of 100.' }
          ])
        ]
      };
    }
  });

  // ---------- question 4: the gecko's rule for passwords ----------
  function raised(n) { return String(n).split('').map(function (c) { return '\u2070\u00b9\u00b2\u00b3\u2074\u2075\u2076\u2077\u2078\u2079'.charAt(+c); }).join(''); }   // 2 with a small number above it
  var PAGES_WITH_LOGIN = [
    ['A hat shop has a page for its staff.', ['Bowler', 'Ribbon']], ['The crew of an airship has a page for its flights.', ['Airship', 'Clouds']], ['A maker of nougat has a page for its recipes.', ['Almond', 'Nougat']],
    ['A stuntman has a page for the plans of his falls.', ['Helmet', 'Mattress']], ['A steam bath has a page for its bookings.', ['Towel', 'Steam']], ['A ventriloquist has a page for new jokes.', ['Puppet', 'Joker']]
  ];
  var MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function two(n) { return (n < 10 ? '0' : '') + n; }
  // how somebody goes on from password to password: when a new one is due, and password number i
  var HABITS = [
    { due: 'on the first of every month', of: function (w, r) { var n = r.bool() ? 7 : r.int(1, 28), sign = r.pick(['-', '+', '=']); return function (i) { return w + sign + two(n + i); }; } },
    { due: 'every Monday', of: function (w, r) { var n = r.int(0, 21), d = r.int(2, 9); return function (i) { return w + d + '-' + 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.charAt(n + i); }; } },
    { due: 'on the first of every month', of: function (w, r) { var n = r.int(0, 7), y = r.pick([26, 27]); return function (i) { return w + '-' + MONTH_NAMES[n + i] + y; }; } },
    { due: 'on the first of every month', of: function (w, r) { var n = 5 * r.int(1, 15); return function (i) { return w + '%' + (n + 5 * i); }; } },
    { due: 'every three months', of: function (w, r) { var n = r.int(0, 3), y = r.pick([25, 26]); return function (i) { return w + '.Q' + ((n + i) % 4 + 1) + '-' + (y + Math.floor((n + i) / 4)); }; } },
    { due: 'every Monday', of: function (w, r) { var n = r.bool() ? 7 : r.int(1, 40); return function (i) { return (n + i) + '-' + w; }; } },
    { due: 'every three months', of: function (w, r) { var d = r.int(1, 9), sign = r.pick(['!', '?', '+']), n = r.int(1, 2); return function (i) { return w + d + new Array(n + i + 1).join(sign); }; } }
  ];
  // lines of a rule: what a guideline of 2025 asks for, and what it tells people to leave out (NIST SP 800-63B-4)
  var LINES_IN = [
    ['A password has at least 15 signs, if nothing else is asked for.', 'is a long one harder to guess, or only harder to type?'],
    ['Nobody may choose a password from the list of common ones.', 'which passwords does a stranger try first?'],
    ['If a password may have got out, there is a new one at once.', 'who may know the old one by then?'],
    ['A password may be a row of four or five words, with spaces.', 'how long is such a row, and how easy is it to remember?'],
    ['A program that keeps passwords may fill in the box.', 'what kind of passwords can people take when a program remembers them?'],
    ['After some wrong tries, one has to wait for a while.', 'what does this do to somebody who wants to try a million of them?'],
    ['A password may have 64 signs, if somebody likes long ones.', 'does the page lose anything if long ones are allowed?'],
    ['A button shows the signs to the person who types them.', 'what happens when one has to type a long password without seeing it?'],
    ['The page keeps no password, only a number that is worked out from it.', 'what does a stranger find who gets into the page?'],
    ['There are no rules about capital letters or digits.', 'did such a rule make the three old passwords hard to guess?']
  ];
  var LINES_OUT = [
    ['There is a new password every month, whatever happens.', 'what do people do when a new one is due? Look at the three old passwords.'],
    ['There must be a capital letter, a digit and a sign such as `%`.', 'the gecko wanted that, too. Did it make the three old passwords hard to guess?'],
    ['Whoever forgets it can answer a question: who was your first teacher?', 'who else knows the answer?'],
    ['The login page shows a hint, such as \u201cmy cat and a year\u201d.', 'who else can read the hint?'],
    ['A password has at most 10 signs, so that nobody forgets it.', 'what does the page lose if long ones are not allowed?'],
    ['Nobody may paste a password into the box.', 'who pastes a password? Is it a short and easy one?'],
    ['The office keeps a list of all passwords, for those who forget.', 'what happens if the list gets out?'],
    ['All new people start with the same password, and may keep it.', 'who knows the password of a new person?'],
    ['After a wrong try, the page says how many signs were right.', 'whom does that help more, the owner or a stranger?'],
    ['The page looks at the first eight signs only, to save time.', 'how long is a long password then?']
  ];
  var BELONGS = ['belongs in it', 'leave it out'], PLACE_LENGTH = null;
  // In (b) the longer password has more possibilities in 40 of the 60, and the shorter one in 20. In (c) one line of the four belongs in the rule in 15, two in 30, three in 15
  kind('A2.4.3', {
    id: 'length', q: 4, land: 2, form: 'Sabo', bug: true, tag: 'a rule for passwords', keeps: 'a page that only some may see', list: range(0, 60),
    make: function (r, item) {
      PLACE_LENGTH = PLACE_LENGTH || spread(this.order, PAGES_WITH_LOGIN.length, function () { return range(0, PAGES_WITH_LOGIN.length).map(function (j) { return [j]; }); });
      var s = PAGES_WITH_LOGIN[PLACE_LENGTH[item][0]], habit = HABITS[item % 7], longWins = item % 3 !== 2, good = [2, 1, 2, 3][Math.floor(item / 3) % 4];
      var say = habit.of(r.pick(s[1]), r), old = range(0, 3).map(say), next = say(3);
      var q = until(function () {
        var A = { power: 6, length: r.int(7, 12) }, B = { power: r.pick([4, 5]), length: r.int(9, 20) }, d = B.power * B.length - A.power * A.length;
        return B.length > A.length && Math.abs(d) >= 3 && Math.abs(d) <= 40 && d > 0 === longWins && { A: A, B: B, d: d };
      });
      var lines = r.shuffle(r.sample(LINES_IN, good).concat(r.sample(LINES_OUT, 4 - good)));
      function signs(x) { return Math.pow(2, x.power) + ' = 2' + raised(x.power); }
      function bits(x) { return x.power * x.length; }
      var longer = 'the longer one', shorter = 'the shorter one', right = longWins ? longer : shorter;
      function line(i) {
        var fits = LINES_IN.indexOf(lines[i]) >= 0;
        return pick('line ' + (i + 1), BELONGS, BELONGS[fits ? 0 : 1], BELONGS.map(function (o) { return [o, 'Line ' + (i + 1) + ': ' + lines[i][1]]; }));
      }
      return {
        spec: { old: old, pages: [q.A, q.B].map(function (x) { return [Math.pow(2, x.power), x.length]; }), lines: lines.map(function (x) { return x[0]; }) },
        stem: [P(s[0] + ' The gecko has hung up a rule for it: \u201cThere is a new password ' + habit.due + '. It has a capital letter, a digit, and a sign such as `%`.\u201d'),
          P('These four lines are for a new rule, and some of them are as bad as the old one.'),
          TABLE(['line', 'what it says'], lines.map(function (x, i) { return [String(i + 1), x[0]]; }))],
        parts: [
          part('Somebody keeps to the rule. The last three passwords were `' + old.join('`, `') + '`. An old list with these three gets out. Which password does a stranger try first? Type it exactly.', [
            { f: [K.said('the stranger tries', next, [[old[2], 'That one is over. A new one was due.'], [say(4), 'That is one too far.'], [next.toLowerCase(), 'Capital letters count. Look at the three again.'], [old[0], 'That one is over. Look at how they go on.']], true)], why: 'Each new one is the old one and a small step. Changing it often does not help.' }
          ]),
          part('Two pages let a program pick the signs by chance. On page 1 the password has **' + q.A.length + ' signs** out of ' + signs(q.A) + ', on page 2 it has **' + q.B.length + ' signs** out of only ' + signs(q.B) + '. On which page are more passwords possible? And how many times as many, as a power of 2?', [
            { f: [pick('more on', ['page 1', 'page 2'], longWins ? 'page 2' : 'page 1', ['page 1', 'page 2'].map(function (o) { return [o, 'More on: write both numbers as powers of 2, and compare.']; })),
              num('2 to the power of', Math.abs(q.d), [[bits(q.B), 'The power: that is one of the two pages. How many times as many is it?'], [bits(q.A), 'The power: that is one of the two pages. How many times as many is it?'], [q.B.length - q.A.length, 'The power: the signs of the two pages are not worth the same.'], [bits(q.A) + bits(q.B), 'The power: you divide one number by the other. What becomes of the two powers?']])],
              why: 'Page 1: 2' + raised(bits(q.A)) + '. Page 2: 2' + raised(bits(q.B)) + '. Divided, that is 2' + raised(Math.abs(q.d)) + '.' }
          ]),
          part('Now the new rule. Which of the four lines belong in it?', [[line(0), line(1)], [line(2), line(3)]])
        ]
      };
    }
  });

  // ---------- question 5: two proofs at the login ----------
  // a proof, its kind, the places where it can be, and how somebody else learns it
  var PROOFS = [
    { name: 'a password', kind: 0, at: [['head'], ['head', 'phone'], ['head', 'wallet'], ['head', 'desk']], seen: 'somebody sees the password' },
    { name: 'a PIN with six digits', kind: 0, at: [['head'], ['head', 'phone'], ['head', 'wallet']], seen: 'somebody sees the PIN' },
    { name: 'the name of the first teacher', kind: 0, at: [['head']], seen: 'somebody finds out the name' },
    { name: 'a line drawn through nine dots', kind: 0, at: [['head']], seen: 'somebody sees the line' },
    { name: 'a code from an app', kind: 1, at: [['phone']] },
    { name: 'a code that comes as a text message', kind: 1, at: [['phone']] },
    { name: 'a card for a reader', kind: 1, at: [['wallet']] },
    { name: 'a sheet with codes for one use each', kind: 1, at: [['wallet'], ['desk']] },
    { name: 'a small key for the USB port', kind: 1, at: [['desk'], ['wallet']] },
    { name: 'a finger on a sensor', kind: 2, at: [['body']] },
    { name: 'the face in front of a camera', kind: 2, at: [['body']] },
    { name: 'the iris of an eye', kind: 2, at: [['body']] },
    { name: 'the veins of a hand', kind: 2, at: [['body']] }
  ];
  var KINDS_OF = ['something you know', 'something you have', 'something you are'];
  var WHERE = { head: 'in the head', phone: 'on the phone', wallet: 'in the wallet', desk: 'in the desk', body: 'a part of the body' };
  var THEFTS = [['the open phone is stolen', ['phone']], ['the wallet is stolen', ['wallet']], ['the desk is broken open', ['desk']], ['phone and wallet are stolen', ['phone', 'wallet']]];
  var LOGINS = ['A stamp dealer has a page with the offers of all customers.', 'A clockmaker has a page that says where the keys to ten towers are.', 'A blood donor service has a page with the names of its donors.', 'A map shop has a page with maps that are not for sale yet.', 'A maker of xylophones has a page with plans of new ones.', 'A farrier has a page with the addresses of all stables.'];
  var ENTER = ['the thief gets in', 'the thief does not get in'], PLACE_PROOFS = null;
  // Of the three events, none lets the thief in in 15 of the 60, one in 30, two in 15
  kind('A2.4.3', {
    id: 'proofs', q: 5, land: 2, form: 'Zhng it', tag: 'the login', keeps: 'a page that only some may see', list: range(0, 60),
    make: function (r, item) {
      PLACE_PROOFS = PLACE_PROOFS || spread(this.order, LOGINS.length, function () { return range(0, LOGINS.length).map(function (j) { return [j]; }); });
      var say = LOGINS[PLACE_PROOFS[item][0]], open = [0, 1, 1, 2][item % 4];
      var q = until(function () {
        var four = r.sample(PROOFS, 4).map(function (p) { return { name: p.name, kind: p.kind, seen: p.seen, at: r.pick(p.at) }; });
        var counts = range(0, 3).map(function (k) { return four.filter(function (p) { return p.kind === k; }).length; });
        if (counts.filter(function (c) { return c; }).length < 2 || counts[1] === 0) return false;
        var pairs = [];
        four.forEach(function (x, i) { four.forEach(function (y, j) { if (i < j && x.kind !== y.kind) pairs.push([i, j]); }); });
        var two = r.pick(pairs), known = two.map(function (i) { return four[i]; }).filter(function (p) { return p.kind === 0; })[0];
        var all = THEFTS.concat(known ? [[known.seen, [], known.name]] : []), events = r.sample(all, 3);
        function gets(e) { return two.every(function (i) { var p = four[i]; return p.name === e[2] || p.at.some(function (a) { return e[1].indexOf(a) >= 0; }); }); }
        function some(e) { return two.some(function (i) { var p = four[i]; return p.name === e[2] || p.at.some(function (a) { return e[1].indexOf(a) >= 0; }); }); }
        // at least two of the events give the thief something, so that the question is whether it is enough
        return events.filter(gets).length === open && events.filter(some).length >= 2 && { four: four, pairs: pairs.length, two: two, events: events.map(function (e) { return { say: e[0], places: e[1], proof: e[2] || '', in: gets(e) }; }) };
      });
      function sort(p, i) { return pick(p.name.replace(/^(a|an|the) /, ''), KINDS_OF, KINDS_OF[p.kind], KINDS_OF.map(function (o) { return [o, up(p.name) + ': ' + (i % 2 ? 'do you keep it in your head, can you leave it at home, or is it a part of you?' : 'can you forget it, can you lose it, or neither?')]; })); }
      function up(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
      function home(p) { return p.at.map(function (a) { return WHERE[a]; }).join(', and '); }
      var X = q.four[q.two[0]], Y = q.four[q.two[1]];
      return {
        spec: { proofs: q.four.map(function (p) { return { name: p.name, at: p.at }; }), two: [X.name, Y.name], events: q.events.map(function (e) { return e.say; }) },
        stem: [
          P(say + ' Only the staff may open it, and the login wants two proofs. One of the staff could use these four:'),
          TABLE(['the proof', 'where it is'], q.four.map(function (p) { return [p.name, home(p)]; }))
        ],
        parts: [
          part('What kind of proof is each of them?', [[sort(q.four[0], 0), sort(q.four[1], 1)], [sort(q.four[2], 0), sort(q.four[3], 1)]]),
          part('The login takes two proofs only if they are of two different kinds. How many different pairs of these four does it take?', [
            { f: [num('pairs', q.pairs, [[6, 'Is every pair of two different kinds?'], [6 - q.pairs, 'These are the pairs of one kind.'], [2 * q.pairs, 'Did you count each pair twice?'], [4, 'Write the pairs down, one after the other.'], [2, 'Write the pairs down, one after the other.']])], why: 'There are 6 pairs in all, and ' + (6 - q.pairs === 0 ? 'none of them is' : 6 - q.pairs === 1 ? '1 of them is' : 6 - q.pairs + ' of them are') + ' of one kind.' }
          ]),
          part('The login takes **' + X.name + '** and **' + Y.name + '**. Look where they are. Does the thief get in after each of these events?', [
            { f: q.events.map(function (e) { return pick(e.say, ENTER, ENTER[e.in ? 0 : 1], ENTER.map(function (o) { return [o, up(e.say) + ': which of the two proofs does the thief have then?']; })); }),
              why: 'The thief needs both proofs, and ' + (open ? 'has them only when ' + q.events.filter(function (e) { return e.in; }).map(function (e) { return e.say; }).join(', or when ') : 'none of these events gives both') + '.' }
          ])
        ]
      };
    }
  });

  // ---------- question 8: what has been done, and what can still happen ----------
  // [the measure, what has been done, [what it stops, why], [what it leaves open, why]]. Where a case can be argued, there is null
  var DONE = [
    ['HTTPS', 'All that goes between the browser and the page is encrypted, and a certificate names the page.', ['In a cafe, somebody records the Wi-Fi and reads what a guest types.', 'What was recorded is encrypted.'], ['A false page has a certificate for its own name, and asks for the password.', 'A certificate says who owns a name, and not that the owner is honest.']],
    ['HTTPS', 'A lock stands before the address of the shop, and the browser gives no warning.', ['Somebody on the way changes a price before the page arrives.', 'The browser notices any change on the way.'], ['The shop sells the addresses of its customers.', 'The line is safe, and the shop at its end does what it likes.']],
    ['input validation', 'The box for the year takes four digits between 1900 and 2027, and nothing else.', ['Somebody types an order for the database into the box, and the database obeys.', 'An order is no year, so it never gets to the database.'], ['Somebody was born in 1978 and types 1987.', '1987 is a year, and the box cannot know that it is the wrong one.']],
    ['input validation', 'The box for the number of tickets takes a whole number from 1 to 8.', ['A long piece of program goes through the box into the server.', 'The box takes nothing but a small number.'], ['Somebody orders 8 tickets and never comes.', 'The box looks at the number, and not at what the person means to do.']],
    ['content security policy', 'With each page, the server tells the browser where scripts may come from.', ['A comment brings in a script from a stranger\u2019s server, and the browser runs it.', 'The stranger\u2019s server is not among the places.'], ['A comment says something that is not true.', 'The browser asks where a script comes from. It does not read what people write.']],
    ['content security policy', 'The browser has an order from the page: run scripts from this address only.', ['An advertisement loads a script from another address, and it runs.', 'The browser refuses every other address.'], ['A script of the page itself has a mistake, and shows wrong prices.', 'It comes from the right address, and so it runs.']],
    ['DDoS mitigation', 'A service in front of the page takes in a flood of requests, and drops most of it.', null, ['Somebody guesses the password of the shop.', 'One request with the right password is no flood.']],
    ['DDoS mitigation', 'When far too many requests come at once, they are sorted far away, and only a part goes on.', null, ['A real customer is sorted out as well.', 'In a flood, an honest request looks much like the others.']],
    ['updates', 'Last night every program got its newest version.', ['Somebody comes in through the hole that this version has closed.', 'That hole is gone.'], ['Somebody comes in through a hole that the maker does not know yet.', 'Nobody can close a hole that nobody knows.']],
    ['updates', 'The router has had the new program of its maker since this morning.', ['A stranger uses the hole that was mended in the new program.', 'That hole is gone.'], ['A stranger logs in to the router with the password that it had in the shop.', 'A new program does not choose a new password.']],
    ['multi-factor authentication', 'The login wants a password, and then a code from the phone.', ['Somebody logs in who has found the password, and nothing else.', 'The code is missing.'], ['A false page asks for both, and uses them at once.', 'Whoever gives away both proofs has given away the login.']],
    ['multi-factor authentication', 'After the password, a small key has to be put into the computer.', ['Somebody far away has learned the password on the telephone, and logs in.', 'The key is missing.'], ['A thief finds the key and a note with the password in one bag, and logs in.', 'Both proofs were in one place.']],
    ['list of MAC addresses', 'The Wi-Fi asks for the address of each device, and lets in only those on a list.', ['A phone that is not on the list shows its own address, and gets in.', 'Its address is not on the list.'], ['A laptop says that it has an address from the list.', 'A device can say any address, and the list cannot tell.']],
    ['list of MAC addresses', 'Only the 40 tablets of the school may join its Wi-Fi. Their addresses are written down.', ['A guest joins with a new phone that shows its own address.', 'Its address is not among the 40.'], ['One of the tablets has a harmful program, and joins.', 'The list knows the address of a tablet, and nothing about its programs.']],
    ['backup', 'Every night, all files are copied to a disk that is then unplugged.', ['A harmful program locks all files, and the photos of last year are gone for good.', 'They are on the disk, and nothing can reach it.'], ['Somebody puts the files on the internet for everybody to read.', 'A copy brings files back. It keeps nobody from reading them.']],
    ['backup', 'Every Friday the shop copies its orders to a disk, and locks the disk away.', ['The computer breaks, and all orders of the year are gone for good.', 'Up to the last Friday, they are on the disk.'], ['The computer breaks on a Thursday, and the orders of that week are gone.', 'What came after the last copy is on no disk.']],
    ['VPN', 'The laptop sends everything through a closed tunnel to the office first.', ['The owner of the Wi-Fi at the airport reads which files the laptop asks for.', 'The owner sees the tunnel, and not what is in it.'], ['A harmful program on the laptop itself reads the files.', 'The tunnel keeps the way safe. The program sits on the laptop, where the way begins.']],
    ['VPN', 'In a hotel, a worker\u2019s computer is joined to the office as if it stood there, by an encrypted line.', ['Somebody in the hotel reads the work on its way.', 'On its way, the work is encrypted.'], ['Somebody reads the screen over the worker\u2019s shoulder.', 'The line is encrypted, and the screen is not.']],
    ['intrusion detection (IDS)', 'A system looks at all connections and calls somebody when one looks odd. It stops nothing.', null, ['An odd connection reaches the server before anybody has looked.', 'It calls somebody, and the connection goes on.']],
    ['intrusion detection (IDS)', 'A program reads the logs all day, and rings a bell when something looks odd.', null, ['It is a holiday, and nobody hears the bell.', 'A bell helps only when somebody is there.']],
    ['intrusion prevention (IPS)', 'A system looks at all connections, and cuts one off at once when it looks odd.', ['A connection that looks odd to the system goes on for an hour.', 'It is cut off at once.'], ['An honest customer with an unusual order is cut off.', 'Odd is not the same as harmful.']],
    ['intrusion prevention (IPS)', 'A box in the line throws away each packet that looks like a known attack.', ['A packet that looks just like a known attack reaches the server.', 'It is thrown away on the line.'], ['An attack of a new kind gets through.', 'It looks like nothing that the box knows.']],
    ['penetration test', 'In June, the firm paid somebody to break in, and closed each hole that was found.', ['A stranger uses one of the holes that were found in June.', 'Those holes are closed.'], ['In July, a new program brings a new hole.', 'The test saw only what was there in June.']],
    ['penetration test', 'Two people were asked to look for a way in. They found three, and all three are closed now.', null, ['There is a fourth way in, and a stranger finds it.', 'A test shows what was found, and never that there is nothing more.']],
    ['training', 'Everybody in the office has learned how to know a false email.', null, ['On a busy day, somebody presses on the link in a false email.', 'Nobody can be careful all the time.']],
    ['training', 'Once a month the firm sends itself a false email, and explains it later.', null, ['A false email fits today\u2019s work so well that somebody believes it.', 'A very good one can fool anybody.']],
    ['email filter', 'A program reads each email before it arrives, and puts the suspicious ones aside.', null, ['A false email of a kind that nobody has seen before arrives.', 'The program looks for what it knows.']],
    ['email filter', 'Emails from a list of bad senders never arrive.', ['An email arrives from a sender on that list.', 'The list keeps it out.'], ['Somebody sends false emails from a new address, and they arrive.', 'The new address is not on the list yet.']],
    ['password policy', 'The page takes no password with fewer than 15 signs, and none from a list of common ones.', ['Somebody chooses the password `123456`.', 'It is too short, and common as well.'], ['Somebody tells the password to a stranger on the telephone.', 'A good password helps only as long as nobody else knows it.']],
    ['password policy', 'Whoever wants an account has to choose a long password, and not a common one.', ['Somebody takes `sunshine`, which many people have.', 'It is common, and the page refuses it.'], ['Somebody uses the same password on another page, and it gets out there.', 'The page cannot see what people do on other pages.']]
  ];
  // what somebody wants, and the one measure that does it
  var WANTS = [
    ['HTTPS', 'Nobody on the way between a browser and our page may read or change anything.'], ['input validation', 'The box for the age must take an age, and nothing else.'],
    ['content security policy', 'A browser that shows our page must run our own scripts, and no others.'], ['DDoS mitigation', 'Our page must still answer when 50,000 devices call it all at once.'],
    ['updates', 'When the maker has mended a hole, it must be closed on our machines as well.'], ['multi-factor authentication', 'A stolen password alone must not open our page.'],
    ['list of MAC addresses', 'Our Wi-Fi may let in only the devices that we have written down.'], ['backup', 'If a harmful program locks our files, we want them back by the evening.'],
    ['VPN', 'From a hotel, our people want to work as if they sat in the office, and nobody there may read along.'], ['intrusion detection (IDS)', 'When a connection looks odd, somebody must be called, but nothing may be cut off.'],
    ['intrusion prevention (IPS)', 'What looks like an attack must be cut off at once, even at night when nobody is there.'], ['penetration test', 'We want to know how a stranger would get in, before a stranger tries it.'],
    ['training', 'Our people must know a false email when they see one.'], ['email filter', 'Most of the false emails must never reach our people.'],
    ['password policy', 'Nobody may choose a short or a common password.']
  ];
  // what each measure does, for whoever takes it in the wrong place
  var DOES = {
    'HTTPS': 'that encrypts what goes between a browser and a page', 'input validation': 'that looks at what is typed into a box', 'content security policy': 'that tells a browser which scripts it may run',
    'DDoS mitigation': 'that takes in a flood of requests', 'updates': 'that closes holes with a new version of a program', 'multi-factor authentication': 'that asks for two kinds of proof',
    'list of MAC addresses': 'that lets in known devices only', 'backup': 'that is a copy of files', 'VPN': 'that joins a computer to an office from outside',
    'intrusion detection (IDS)': 'that calls somebody, and stops nothing', 'intrusion prevention (IPS)': 'that cuts off what looks like an attack', 'penetration test': 'that lets somebody try to get in, to find the holes',
    'training': 'that teaches people something', 'email filter': 'that keeps some emails from arriving', 'password policy': 'that says which passwords one may choose'
  };
  var STILL = ['it can still happen', 'it cannot happen now'], SETS = null;
  // three of the four fears in a row can still come true in 20 of the 60, two in 30, one in 10
  function alike(a, b) { return a === b || a === 'HTTPS' && b === 'VPN' || a === 'VPN' && b === 'HTTPS'; }   // both of these keep others from reading along on the way
  function pairsOf(i) { var out = []; if (DONE[i][2]) out.push([i, 2]); out.push([i, 3]); return out; }
  kind('A2.4.3', {
    id: 'still', q: 8, land: 3, form: 'Can or not?', tag: 'the measure, and what it leaves open', keeps: 'one measure is in place', list: range(0, 60),
    make: function (r, item) {
      var order = this.order;
      if (!SETS) { // four measures for each question: every row about as often as the others, and none again soon
        var used = {}, last = {}, done = {}, x = 7;
        var next = function (n) { x = x * 16807 % 2147483647; return x % n; };
        SETS = {};
        order.forEach(function (it, at) {
          var open = it % 6 < 2 ? 3 : it % 6 < 5 ? 2 : 1, best = null, least = Infinity, tries, rows, cost, c, k;
          for (tries = 0; tries < 300; tries++) {
            rows = [];
            while (rows.length < 4) { c = pairsOf(next(DONE.length)); rows.push(c[next(c.length)]); }
            if (rows.filter(function (w) { return w[1] === 3; }).length !== open) continue;
            if (rows.some(function (w, i) { return rows.some(function (v, j) { return j < i && alike(DONE[w[0]][0], DONE[v[0]][0]); }); })) continue;
            cost = 0;
            rows.forEach(function (w) { k = w.join(); cost += Math.pow(used[k] || 0, 2) + 30 * Math.max(0, 4 - at + (last[w[0]] == null ? -99 : last[w[0]])); });
            if (cost < least && !done[rows.map(String).sort().join('|')]) { least = cost; best = rows; }
          }
          best.forEach(function (w) { used[w.join()] = (used[w.join()] || 0) + 1; last[w[0]] = at; });
          done[best.map(String).sort().join('|')] = true;
          SETS[it] = best;
        });
      }
      var rows = SETS[item], mine = rows.map(function (w) { return DONE[w[0]][0]; });
      var q = until(function () {
        var two = r.sample(WANTS.filter(function (w) { return mine.indexOf(w[0]) < 0; }), 2);
        var rest = r.sample(WANTS.map(function (w) { return w[0]; }).filter(function (n) { return mine.indexOf(n) < 0 && n !== two[0][0] && n !== two[1][0]; }), 2);
        var names = mine.concat([two[0][0], two[1][0]], rest);   // never only one long name, because it would stand out
        return names.filter(function (n) { return n.length > 20; }).length > 1 && !names.some(function (a, i) { return names.some(function (b, j) { return i < j && alike(a, b); }); }) && { two: two, names: names.sort(function (a, b) { return a.toLowerCase() < b.toLowerCase() ? -1 : 1; }) };
      });
      function name(label, right, ask) { return pick(label, q.names, right, q.names.map(function (n) { return [n, label.charAt(0).toUpperCase() + label.slice(1) + ': ' + DOES[n] + '. ' + ask]; })); }
      return {
        spec: { done: rows.map(function (w) { return DONE[w[0]][1]; }), fears: rows.map(function (w) { return DONE[w[0]][w[1]][0]; }), names: q.names, wants: q.two.map(function (w) { return w[1]; }) },
        stem: [
          P('Four places have one measure each. In each of them, somebody is still afraid of something.'),
          TABLE(['', 'what has been done', 'what somebody is afraid of'], rows.map(function (w, i) { return [String(i + 1), DONE[w[0]][1], DONE[w[0]][w[1]][0]]; }), null, true)
        ],
        parts: [
          part('What is each measure called? And can the thing that somebody is afraid of still happen?', rows.map(function (w, i) {
            var n = i + 1;
            return { f: [name('the measure in row ' + n, mine[i], 'Is this what was done here?'), pick('the fear in row ' + n, STILL, STILL[w[1] === 3 ? 0 : 1], [
              [STILL[0], 'The fear in row ' + n + ': what would this measure do at that moment?'], [STILL[1], 'The fear in row ' + n + ': what does this measure look at, and what does it not see?']])], why: DONE[w[0]][w[1]][1] };
          })),
          part('Two other places have no measure yet. The first one says: \u201c' + q.two[0][1] + '\u201d The second one says: \u201c' + q.two[1][1] + '\u201d Which measure does what they want?', [
            [name('the first place', q.two[0][0], 'Is this what they want?')], [name('the second place', q.two[1][0], 'Is this what they want?')]
          ])
        ]
      };
    }
  });

  // ---------- question 10: one update in steps, and back from the report ----------
  // what there is many of, its name, and how many
  var FLEETS = [
    ['A firm looks after the card machines of nail salons.', 'card machines'],
    ['A firm owns machines that sell ice lollies.', 'machines'],
    ['A city has trolleybuses, with a computer in each of them.', 'trolleybuses'],
    ['A maker has sold clocks that play the radio and wake people up. They are all on the internet.', 'clocks'],
    ['Farmers hire scarecrows that wave and shout. Each of them has a small computer.', 'scarecrows'],
    ['Barges carry sand on a river, and each of them sends its place to an office.', 'barges']
  ];
  var PLAN_NAMES = ['A', 'B', 'C', 'D'], PLACE_STEPS = null;
  function got(q, k, day) { return k === 0 || q.plans[k].days < day ? q.N : q.plans[k].first; }   // how many have the update when a fault shows on this day
  // The report came after plan A in 12 of the 60, and after B, C and D in 16 each. The limits in (b) leave plan B, C and D in 20 each.
  // In (c) the fault shows while the others still wait in both plans in 15, in one of the two in 30, in none in 15
  kind('A2.4.3', {
    id: 'steps', q: 10, land: 3, form: 'Gostan', tag: 'backwards', keeps: 'many machines, and one update', list: range(0, 60),
    make: function (r, item) {
      PLACE_STEPS = PLACE_STEPS || spread(this.order, FLEETS.length, function () { return range(0, FLEETS.length).map(function (j) { return [j]; }); });
      var s = FLEETS[PLACE_STEPS[item][0]], from = item < 12 ? 0 : 1 + item % 3, fit = 1 + Math.floor(item / 20), late = [1, 0, 1, 2][item % 4];   // late: how many of the two plans are already through when the fault shows
      var q = until(function () {
        var N = 100 * r.pick([3, 4, 5, 6, 8, 9, 10, 12, 15, 20]), a = r.int(3, 18), g = r.sample([10, 20, 25, 30, 40, 50, 60, 80, 100, 120, 150, 200, 250, 300], 3).sort(function (x, y) { return x - y; }), d = r.sample(range(1, 11), 3).sort(function (x, y) { return y - x; });
        if (g[2] > N / 2 || a * d[0] > N / 3 || d[0] - d[2] < 4) return false;
        var plans = [{ first: N, days: 0 }].concat(g.map(function (x, i) { return { first: x, days: d[i] }; }));
        var well = plans.map(function (p) { return N - p.first - a * p.days; });
        // no two plans give nearly the same report, and a report with only one of the two losses is nobody else's
        if (well.some(function (w, i) { return well.some(function (v, j) { return i !== j && (Math.abs(w - v) < 6 || N - plans[j].first === w || N - a * plans[j].days === w); }); })) return false;
        var most = [plans[fit].first + r.pick([5, 10, 15]), a * plans[fit].days + r.int(1, a - 1)];
        var fits = plans.filter(function (p) { return p.first <= most[0] && a * p.days <= most[1]; });
        if (fits.length !== 1) return false;
        var ask = r.sample([1, 2, 3], 2).sort(), k = r.int(2, 12), through = ask.filter(function (i) { return plans[i].days < k; }).length;
        if (through !== late || ask.some(function (i) { return plans[i].days === k; })) return false;
        return { N: N, a: a, plans: plans, well: well[from], most: most, ask: ask, k: k };
      });
      var names = PLAN_NAMES, mine = q.plans[from], lost = q.a * mine.days;
      function plan(i) { return 'plan ' + names[i]; }
      function out(i) { var p = q.plans[i]; return 'Plan ' + names[i] + ': ' + nf(q.N) + ' − ' + nf(p.first) + (p.days ? ' − ' + p.days + ' × ' + q.a : '') + ' = ' + nf(q.N - p.first - q.a * p.days) + '.'; }
      function faulty(i) {
        var right = got(q, i, q.k), p = q.plans[i];
        return { f: [num(plan(i), right, [[right === q.N ? p.first : q.N, 'Plan ' + names[i] + ': which comes first, the day of the others or day ' + q.k + '?'], [q.N - p.first, 'Plan ' + names[i] + ': the first ones have it, too.']])],
          why: 'The others get it on day ' + p.days + ', ' + (p.days < q.k ? 'before' : 'after') + ' the fault shows.' };
      }
      return {
        spec: { machines: q.N, aday: q.a, plans: q.plans, well: q.well, most: q.most, shows: q.k, ask: q.ask.map(function (i) { return names[i]; }) },
        stem: [
          P(s[0] + ' All **' + nf(q.N) + ' ' + s[1] + '** need an update that closes a hole. Every day that some still wait for it, strangers use the hole and take over **' + q.a + '** of those.'),
          TABLE(['plan', 'get it on day 0', 'the others'], q.plans.map(function (p, i) { return [names[i], i ? nf(p.first) : 'all ' + nf(q.N), i ? (p.days === 1 ? '1 day later' : p.days + ' days later') : 'none']; })),
          P('If something is wrong with the update, the others get a mended one on their day.')
        ],
        parts: [
          part('The update had a fault: whatever got it went dark at once. In the end, **' + nf(q.well) + '** of the ' + nf(q.N) + ' ' + s[1] + ' were neither dark nor taken over. Which plan was it? How many were dark, and how many were taken over?', [
            { f: [pick('the plan', names.map(function (n) { return 'plan ' + n; }), plan(from), names.map(function (n) { return ['plan ' + n, 'The plan: for each one, work out how many go dark and how many are taken over. What is left of ' + nf(q.N) + '?']; }))], why: q.plans.map(function (p, i) { return out(i); }).join(' ') },
            [num('dark', mine.first, [[lost, 'Dark: these are the ones that got the update with the fault.'], [q.N - q.well, 'Dark: that is both losses together.']]),
              num('taken over', lost, [[mine.days, 'Taken over: that is the number of days.'], [q.a, 'Taken over: that is for one day.'], [mine.first, 'Taken over: that happens to those that wait.'], [q.N - q.well, 'Taken over: that is both losses together.']])]
          ]),
          part('Now there are two limits. With a fault, at most **' + q.most[0] + '** may go dark, and at most **' + q.most[1] + '** may be taken over. Which plan keeps both?', [
            { f: [pick('keeps both', names.map(function (n) { return 'plan ' + n; }), plan(fit), names.map(function (n, i) { return ['plan ' + n, q.plans[i].first > q.most[0] ? 'That plan starts with too many.' : 'That plan lets the others wait too long.']; }))],
              why: 'Plan ' + names[fit] + ': ' + q.plans[fit].first + ' dark at most, and ' + q.plans[fit].days + ' × ' + q.a + ' = ' + q.a * q.plans[fit].days + ' taken over.' }
          ]),
          part('The next update has a fault that shows only on **day ' + q.k + '**. Until then, all looks well. How many have this update when the fault shows, with each of these plans?', q.ask.map(faulty))
        ]
      };
    }
  });

});
