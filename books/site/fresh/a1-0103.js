/* The fresh questions of flat A1.1.3, CPU and GPU side by side (HL). Only the page of this flat loads this script: see
   "Fresh questions" in site/README.md. tools/fresh/a1_0103.py answers each question again: it plays the job with code/teams.py. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, P = K.P, TABLE = K.TABLE, range = K.range, nf = K.nf, sum = K.sum;
  var MINUS = '\u2212', TEAMS = ['the champions', 'the eighty'], SIDE = 'Put the seconds of the two teams side by side.';
  K.listings('A1.1.3', {});   // the flat prints no code

  function up(a, b) { return Math.ceil(a / b); }
  function spread(list, count, from) { return range(0, count).map(function (i) { return list[(Math.floor((i + 0.5) * list.length / count) + (from || 0)) % list.length]; }); }   // evenly over the whole list
  function near(v, say) { return [100, 10, 1].map(function (p) { return [Math.round(p * v) / p, say]; }); }   // a slip that is no whole number, as it may be typed: with two decimals, with one, or rounded
  function byKey(list, key) { var by = {}; list.forEach(function (x) { var k = key(x); (by[k] = by[k] || []).push(x); }); return by; }
  // the seconds of the eighty: a briefing, and 5 seconds for every round of 80
  function rounds(n) { return up(n, 80); }
  function eighty(n, briefing) { return briefing + 5 * rounds(n); }

  // ----- question 2: another briefing, and then one thing changes.
  // Done first before and after the change, in 60 questions: the four pairs of outcomes 15 times each
  var AFTER = {
    twice: function () { return 'Now there are twice as many wristbands'; },
    half: function () { return 'Now there are only half as many wristbands'; },
    known: function () { return 'Now the eighty know the job already, and nobody briefs them'; },
    boxes: function (k) { return 'Now the same wristbands come in ' + k + ' equal boxes, and the eighty are briefed again before each box'; }
  };
  function changed(n, b, how, k) { // [seconds of the champions, seconds of the eighty] after the change
    return how === 'twice' ? [n / 2, eighty(2 * n, b)] : how === 'half' ? [n / 8, eighty(n / 2, b)] : how === 'known' ? [n / 4, eighty(n, 0)] : [n / 4, k * eighty(n / k, b)];
  }
  var BRIEFINGS = (function () {
    var fit = [], out = [];
    [10, 15, 20, 25, 30, 35, 40, 45, 50, 70, 75, 90, 100, 110].forEach(function (b) { for (var n = 100; n <= 1400; n += 20) Object.keys(AFTER).forEach(function (how) { (how === 'boxes' ? [2, 3, 4, 5] : [0]).forEach(function (k) {
      if (n === 320 || n === 800 || (k && n % (4 * k)) || (how === 'half' && n % 8) || n / 4 - 5 * rounds(n) < 10 || n / 4 - 5 * rounds(n) === b) return;
      var c = n / 4, e = eighty(n, b), then = changed(n, b, how, k);
      if (Math.abs(c - e) < 4 || Math.abs(then[0] - then[1]) < 4) return;
      fit.push([n, b, how, k, (c < e ? 'c' : 'e') + (then[0] < then[1] ? 'c' : 'e')]);
    }); }); });
    var by = byKey(fit, function (f) { return f[4]; });
    ['cc', 'ce', 'ec', 'ee'].forEach(function (key) {
      var ways = byKey(by[key], function (f) { return f[2]; }), names = Object.keys(AFTER).filter(function (h) { return ways[h]; });
      names.forEach(function (h, i) { out = out.concat(spread(ways[h], Math.floor((15 + names.length - 1 - i) / names.length), 7 * i)); });
    });
    return out;
  })();
  kind('A1.1.3', {
    id: 'brief', q: 2, land: 1, form: 'Predict', tag: 'the briefing', keeps: 'both teams, and their pace', list: BRIEFINGS,
    make: function (r, item) {
      var n = item[0], b = item[1], how = item[2], k = item[3], c = n / 4, turns = rounds(n), e = eighty(n, b), tie = c - 5 * turns;
      var then = changed(n, b, how, k), n2 = how === 'twice' ? 2 * n : how === 'half' ? n / 2 : n, c2 = then[0], e2 = then[1];
      function first(x, y) { return pick('done first', TEAMS, x < y ? TEAMS[0] : TEAMS[1], TEAMS.map(function (t) { return [t, SIDE]; })); }
      function some(m) { return m % 80 ? [[5 * Math.floor(m / 80), 1]] : []; }
      var slips = how === 'twice' ? [[2 * e, 'Do the eighty need a second briefing?'], [e, 'There are more rounds now.'], [e + b, 'Do the eighty need a second briefing?']]
        : how === 'half' ? [[e / 2, 'Does the briefing get shorter too?'], [e, 'There are fewer rounds now.'], [b / 2 + 5 * rounds(n2), 'The briefing is as long as before.']]
          : how === 'known' ? [[e, 'Nobody briefs them this time.'], [5, 'That is one round. How many rounds do the wristbands need?'], [turns, 'That is the number of rounds. How long does each one take?']]
            : [[e, 'How often are the eighty briefed now?'], [b + 5 * k * rounds(n / k), 'How often are the eighty briefed now?'], [k * e, 'Each box holds only a part of the wristbands.'],
              [k * b + 5 * turns, 'Count the rounds of one box first. Is the last of them full?'], [eighty(n / k, b), 'That is one box. How many boxes are there?']];
      return {
        spec: { wristbands: n, briefing: b, then: AFTER[how](k) },
        stem: [
          P('At a telematch, ' + nf(n) + ' paper wristbands need one stamp each. Two teams can do the job. Four champions stamp one wristband a second each. Eighty children do 80 wristbands in a round, one each, all at the same moment.'),
          P('A round takes the eighty 5 seconds, also when some of them have no wristband. Before the first round they are briefed for ' + b + ' seconds.')
        ],
        parts: [
          part('The time of each team', [
            [num('seconds: the champions', c, [
              [n, 'All four of them work at the same time.'],
              [4 * n, 'Four champions are quicker than one. Divide.'],
              [turns, 'The champions do not work in rounds of 80.'],
              [n / 80, 'The champions do not work in rounds of 80.'],
              [n / 2, 'How many champions are there?']])],
            [num('seconds: the eighty', e, [
              [5 * turns, 'Do the eighty begin at once?'],
              [b + turns, 'Each round takes more than one second.'],
              [n % 80 ? b + 5 * Math.floor(n / 80) : null, 'After that time, some wristbands have no stamp yet.'],
              [n % 80 ? b + n / 16 : null, 'A round takes 5 seconds, also when some children have no wristband.'],
              [b + 5, 'That is one round. How many rounds do the wristbands need?'],
              [b + n / 4, 'How many wristbands get their stamp in one round?']]),
            first(c, e)]
          ], { why: 'The champions: ' + nf(n) + ' ÷ 4 = ' + nf(c) + '. The eighty: ' + nf(n) + ' ÷ 80 ' + (n % 80 ? 'is ' + nf(n / 80) + ', so ' + turns + ' rounds' : '= ' + turns + ' rounds') + ', and ' + b + ' + ' + turns + ' × 5 = ' + nf(e) + '.' }),
          part('With a briefing of another length, both teams would be done with this job at the same moment', [[
            num('seconds for that briefing', tie, [
              [c, 'Then the eighty would begin their first round when the champions are done.'],
              [c - turns, 'Each round takes more than one second.'],
              [Math.abs(c - e), 'That is how far apart the two teams are now. How long may the briefing be?'],
              [c + 5 * turns, 'The rounds come after the briefing. Is there more time for it then, or less?'],
              [b, Math.abs(c - e) === tie ? 'With that briefing one team is done first.' : 'With that briefing the two teams are ' + Math.abs(c - e) + ' seconds apart.']])
          ]], { why: 'The champions need ' + nf(c) + ' seconds, and the ' + turns + ' rounds take ' + 5 * turns + '. That leaves ' + nf(c) + ' ' + MINUS + ' ' + 5 * turns + ' = ' + nf(tie) + ' seconds for the briefing.' }),
          part(AFTER[how](k), [[
            num('seconds: the champions', c2, [
              [how === 'twice' || how === 'half' ? c : null, how === 'twice' ? 'There are more wristbands now.' : 'There are fewer wristbands now.'],
              [how === 'known' && c > b ? c - b : null, 'Nobody has briefed the champions before. What changes for them?'],
              [how === 'known' ? n / 2 : null, 'How many champions are there?'],
              [how === 'boxes' ? c / k : null, 'The champions have to stamp all the boxes.'],
              [how === 'boxes' ? c + k * b : null, 'The champions need no briefing.'],
              [how === 'twice' ? c / 2 : how === 'half' ? 2 * c : null, 'Do more wristbands take more time, or less?'],
              [n2, 'All four of them work at the same time.']]),
            num('seconds: the eighty', e2, slips),
            first(c2, e2)
          ]], { why: 'The champions: ' + nf(n2) + ' ÷ 4 = ' + nf(c2) + '. The eighty: ' + (how === 'boxes' ? 'a box holds ' + nf(n) + ' ÷ ' + k + ' = ' + nf(n / k) + ' wristbands and takes ' + b + ' + ' + rounds(n / k) + ' × 5 = ' + nf(eighty(n / k, b)) + ' seconds, and ' + k + ' × ' + nf(eighty(n / k, b)) + ' = ' + nf(e2) + '.'
            : how === 'known' ? turns + ' × 5 = ' + nf(e2) + '.' : b + ' + ' + rounds(n2) + ' × 5 = ' + nf(e2) + '.') +
            (how === 'twice' ? ' The one briefing serves more wristbands now.' : how === 'half' ? ' The briefing is as long as before, for fewer wristbands.' : how === 'boxes' ? ' Each new briefing costs the eighty ' + b + ' seconds.' : '') })
        ]
      };
    }
  });

  // ----- question 3: several kinds of stamp in every round, mixed or sorted.
  // The fastest way, in 60 questions: the champions 20, the eighty with mixed rounds 20, the eighty after the sorting 20
  var STAMPS = ['sun', 'moon', 'fish', 'tree'];
  var MIXES = [[40, 40], [70, 10], [79, 1], [60, 20], [50, 30], [50, 20, 10], [40, 20, 20], [78, 1, 1], [30, 30, 20], [60, 10, 10], [20, 20, 20, 20], [50, 10, 10, 10], [77, 1, 1, 1], [40, 20, 10, 10]];
  function sortedRounds(mix, R) { return sum(mix.map(function (a) { return up(a * R, 80); })); }
  var FASTEST = ['the champions', 'the eighty, mixed', 'the eighty, sorted'];
  var SORTS = (function () {
    var fit = [], out = [];
    MIXES.forEach(function (mix, mi) { [8, 10, 12, 16, 20, 24].forEach(function (R) { [20, 30, 40, 50, 75, 90].forEach(function (b) { [20, 30, 40, 60, 80, 100, 120].forEach(function (s) {
      var t = [20 * R, b + 5 * mix.length * R, s + b + 5 * sortedRounds(mix, R)], least = Math.min.apply(null, t), next = K.sorted(t)[1];
      if (next - least >= 5) fit.push([mi, R, b, s, t.indexOf(least), mix.length]);
    }); }); }); });
    [0, 1, 2].forEach(function (who) {   // the numbers of kinds in turn, as far as they can give this outcome
      var by = byKey(fit.filter(function (f) { return f[4] === who; }), function (f) { return f[5]; }), names = Object.keys(by);
      names.forEach(function (k, i) { out = out.concat(spread(by[k], Math.floor((20 + names.length - 1 - i) / names.length), 5 * i)); });
    });
    return out;
  })();
  kind('A1.1.3', {
    id: 'kinds', q: 3, land: 2, form: 'Sabo', tag: 'the kinds of stamp', keeps: 'one call at a time for the eighty', list: SORTS,
    make: function (r, item) {
      var mix = MIXES[item[0]], R = item[1], b = item[2], s = item[3], k = mix.length, n = 80 * R, names = STAMPS.slice(0, k);
      var order = r.shuffle(mix), ask = r.int(0, k - 1), sorted = sortedRounds(mix, R), mixed = b + 5 * k * R, after = s + b + 5 * sorted, champs = n / 4;
      var t = [champs, mixed, after], best = FASTEST[t.indexOf(Math.min.apply(null, t))];
      return {
        spec: { round: names.map(function (w, i) { return [w, order[i]]; }), rounds: R, briefing: b, sorting: s, waits_at: names[ask] },
        stem: [
          P('At a telematch, eighty children stamp wristbands in rounds of 80. There are several kinds of stamp, and the caller names one kind at a time. The children who need it stamp, in 5 seconds, and all the others wait. Then the caller names the next kind.'),
          TABLE(['stamp', 'children who need it, in every round'], names.map(function (w, i) { return [w, String(order[i])]; })),
          P('There are ' + R + ' rounds, so ' + nf(n) + ' wristbands. Before the first round the eighty are briefed for ' + b + ' seconds.')
        ],
        parts: [
          part('One round', [[
            num('calls in one round', k, [
              [1, 'After the first call, have all the children stamped?'],
              [80, 'The children with the same stamp all work at one call.'],
              [Math.max.apply(null, mix), 'The children with the same stamp all work at one call.'],
              [R, 'That is the number of rounds. How many kinds does the caller name in one of them?']]),
            num('children who wait while the caller names the ' + names[ask], 80 - order[ask], [
              [order[ask], 'Those are the children who stamp.'],
              [0, 'What does a child with another kind do at this call?'],
              [79, 'How many children need this kind?'],
              [80, 'Does nobody need this kind?']])
          ]], { why: 'Each of the ' + k + ' kinds needs a call of its own, however few children need it. At this call ' + order[ask] + (order[ask] === 1 ? ' child stamps' : ' children stamp') + ', and 80 ' + MINUS + ' ' + order[ask] + ' = ' + (80 - order[ask]) + ' wait.' }),
          part('All the rounds, with the kinds mixed as in the table', [[
            num('seconds: the eighty, mixed', mixed, [
              [b + 5 * R, 'How many calls does each round need?'],
              [5 * k * R, 'Do the eighty begin at once?'],
              [b + k * R, 'Each call takes 5 seconds.'],
              [R * (b + 5 * k), 'How often are the eighty briefed?'],
              [b + 5 * k, 'That is the first round alone.']])
          ]], { why: R + ' rounds × ' + k + ' calls = ' + R * k + ' calls, and ' + b + ' + ' + R * k + ' × 5 = ' + nf(mixed) + ' seconds.' }),
          part('A helper first sorts all the wristbands by stamp, which takes ' + s + ' seconds. Then the eighty are briefed, and no round holds two kinds', [[
            num('rounds after the sorting', sorted, [
              [R === sorted ? null : R, 'The last round of a kind may not be full. Work out the rounds kind by kind.'],
              [k, 'How many wristbands does each kind have in all? One round takes 80 of them.'],
              [k * R, 'That is the number of calls without the sorting.'],
              [R === sorted ? R + k : sorted + 1, 'Work out the rounds kind by kind: 80 wristbands fill a round.']]),
            num('seconds: the eighty, sorted', after, [
              [b + 5 * sorted, 'Who sorts the wristbands, and how long does that take?'],
              [s + 5 * sorted, 'Are the eighty briefed?'],
              [s + mixed, 'After the sorting, how many calls does a round need?'],
              [s + b + sorted, 'Each round takes 5 seconds.'],
              [mixed - s, 'Does the sorting take time, or give some back?']])
          ]], { show: [TABLE(['stamp', 'wristbands', 'rounds'], names.map(function (w, i) { return [w, nf(order[i] * R), String(up(order[i] * R, 80))]; }))],
            why: 'After the sorting, every round needs one call. ' + s + ' + ' + b + ' + ' + sorted + ' × 5 = ' + nf(after) + ' seconds.' }),
          part('Four champions do the same job. Each finds the right stamp at once, and does one wristband a second', [[
            num('seconds: the champions', champs, [
              [n, 'All four of them work at the same time.'],
              [k * champs, 'Does a champion wait for a call?'],
              [R, 'The champions do not work in rounds of 80.']].concat(near(champs / k, 'Does a champion wait for a call?'))),
            pick('the fastest way', FASTEST, best, FASTEST.map(function (f) { return [f, 'Put your three numbers of seconds side by side.']; }))
          ]], { why: nf(n) + ' ÷ 4 = ' + nf(champs) + ' seconds. The three ways take ' + nf(champs) + ', ' + nf(mixed) + ' and ' + nf(after) + ' seconds.' })
        ]
      };
    }
  });

  // ----- question 4: what runs short, the time or the raisins. Each of the four answers is right 15 times in each choice
  var WHO = ['both teams', 'only the champions', 'only the eighty', 'neither team'];
  function within(limit, c, e) { return c < limit ? (e < limit ? 0 : 1) : e < limit ? 2 : 3; }
  var LIMITS = (function () {
    var fit = { }, out = [], i, j;
    [200, 240, 280, 360, 400, 440, 480, 560, 600, 720, 960, 1200, 2000, 2400, 3200].forEach(function (n) { [20, 30, 40, 50, 70, 80].forEach(function (b) { [4, 6, 8, 10].forEach(function (pc) { [10, 12, 15, 16, 20, 24].forEach(function (pe) {
      if (pe <= pc) return;
      var tc = n / 4, te = eighty(n, b), ec = tc * pc, ee = te * pe;
      [[30, 10], [50, 10], [60, 10], [80, 10], [100, 10], [120, 10], [150, 10], [200, 10], [300, 10], [500, 10]].forEach(function (d) {
        [400, 600, 800, 1000, 1500, 2000, 3000, 4000, 5000].forEach(function (food) {
          if (Math.min(Math.abs(d[0] - tc), Math.abs(d[0] - te)) < 5 || Math.min(Math.abs(food - ec), Math.abs(food - ee)) < 40) return;
          if (d[0] > 2.5 * Math.max(tc, te) || d[0] < 0.4 * Math.min(tc, te) || food > 2.5 * Math.max(ec, ee) || food < 0.4 * Math.min(ec, ee)) return;
          var key = within(d[0], tc, te) + '' + within(food, ec, ee);
          (fit[key] = fit[key] || []).push([n, b, pc, pe, d[0], food]);
        });
      });
    }); }); }); });
    // time and raisins are two questions: every answer to the one goes with every answer to the other, as far as the teams allow it
    var plan = { '00': 4, '01': 4, '02': 3, '03': 4, '10': 6, '11': 5, '13': 4, '20': 2, '21': 4, '22': 6, '23': 3, '30': 3, '31': 2, '32': 6, '33': 4 };
    Object.keys(plan).forEach(function (key) { if (!fit[key]) throw new Error('no case for ' + key); out = out.concat(spread(fit[key], plan[key])); });
    return out;
  })();
  kind('A1.1.3', {
    id: 'save', q: 4, land: 2, form: 'Like that also can?', tag: 'what you save', keeps: 'both teams, and one stamp', list: LIMITS,
    make: function (r, item) {
      var n = item[0], b = item[1], pc = item[2], pe = item[3], limit = item[4], food = item[5], tc = n / 4, te = eighty(n, b), ec = tc * pc, ee = te * pe;
      function who(l, x, c, e, what) {
        var right = within(x, c, e);
        return pick(l, WHO, WHO[right], WHO.map(function (w, i) {
          var champs = (i === 0 || i === 1) !== (right === 0 || right === 1);   // the first team that the answer has wrong
          return [w, 'Compare the ' + what + ' of ' + (champs ? 'the champions' : 'the eighty') + ' with the ' + nf(x) + ' again.'];
        }));
      }
      return {
        spec: { wristbands: n, briefing: b, raisins_a_second: [pc, pe], seconds_allowed: limit, raisins_there: food },
        stem: [
          P('At a telematch, ' + nf(n) + ' wristbands need one stamp each, and stamping makes people hungry. Four champions stamp one wristband a second each. Together they eat ' + pc + ' raisins a second.'),
          P('Eighty children are first briefed for ' + b + ' seconds. Then they do 80 wristbands in every round of 5 seconds. Together they eat ' + pe + ' raisins a second, also during the briefing.')
        ],
        parts: [
          part('What the job costs each team', [
            [num('the champions: seconds', tc, [[n, 'All four of them work at the same time.'], [te, 'That is not their time. How many wristbands do four champions stamp in a second?'], [n / 80, 'The champions do not work in rounds of 80.']]),
              num('the champions: raisins', ec, [[n * pc, 'For how many seconds do they eat?'], [tc, 'That is the number of seconds. How many raisins do they eat in each?'], [4 * ec, 'The ' + pc + ' raisins are for all four together.'], [tc * pe, 'That is the appetite of the other team.'], [n, 'Count the raisins, not the wristbands.']])],
            [num('the eighty: seconds', te, [[te - b, 'Do the eighty begin at once?'], [b + rounds(n), 'Each round takes 5 seconds.'], [b + 5, 'That is one round. How many rounds do the wristbands need?'],
              [n % 80 ? b + 5 * Math.floor(n / 80) : null, 'After that time, some wristbands have no stamp yet.']]),
              num('the eighty: raisins', ee, [[(te - b) * pe, 'Do they eat during the briefing too?'], [te * pc, 'That is the appetite of the other team.'], [te, 'That is the number of seconds. How many raisins do they eat in each?'], [80 * ee, 'The ' + pe + ' raisins are for all eighty together.']])]
          ], { why: 'The champions: ' + nf(n) + ' ÷ 4 = ' + nf(tc) + ' seconds, and ' + nf(tc) + ' × ' + pc + ' = ' + nf(ec) + ' raisins. The eighty: ' + b + ' + ' + rounds(n) + ' × 5 = ' + nf(te) + ' seconds, and ' + nf(te) + ' × ' + pe + ' = ' + nf(ee) + ' raisins.' }),
          part('The stamps are needed within ' + nf(limit) + ' seconds, and there are plenty of raisins', [[who('who can do it', limit, tc, te, 'seconds')]], { why: 'Only the seconds count here: ' + nf(tc) + ' for the champions and ' + nf(te) + ' for the eighty.' }),
          part('There are only ' + nf(food) + ' raisins, and nobody is in a hurry', [[who('who can do it', food, ec, ee, 'raisins')]], { why: 'Only the raisins count here: ' + nf(ec) + ' for the champions and ' + nf(ee) + ' for the eighty.' })
        ]
      };
    }
  });

  // ----- question 5: a group of cores takes one step at a time. One core with other work makes its whole group slower.
  // In 60 questions the slow group is A, B or C 20 times each. Without that core the GPU is done sooner in 30, and no sooner in 30,
  // because another group still needs both kinds of steps
  var WORLDS = [
    { name: 'chickens', say: 'A game shows an old village. Each core looks after one yard, and the table has the number of chickens in it.', none: 'A yard without chickens', some: 'A yard with chickens' },
    { name: 'snow', say: 'A game lets it snow on Singapore. Each core looks after one square of the ground, and the table has the snow on it in cm.', none: 'A bare square', some: 'A square with snow' },
    { name: 'islands', say: 'A game draws a map of islands. Each core looks after one square of the map, and the table has its height in metres.', none: 'A square of sea, with the height 0,', some: 'A square of land' }
  ];
  var STEPS = [[6, 9], [4, 7], [8, 5], [3, 10], [9, 4], [7, 12], [5, 8], [12, 5], [10, 3], [6, 11], [4, 9], [11, 6], [5, 12], [8, 3], [7, 4], [9, 6], [3, 8], [12, 7], [10, 7], [5, 9]];
  var GROUPS = range(0, 60).map(function (i) {
    var block = Math.floor(i / 4);
    return { world: i % 3, slow: (i + Math.floor(i / 3)) % 3, most: (i + block) % 2, others: ['one of each', 'none and both', 'one of each', 'some and both'][i % 4], core: (5 * i + Math.floor(i / 8)) % 8, steps: STEPS[(7 * i + Math.floor(i / 20)) % 20] };
  });
  kind('A1.1.3', {
    id: 'branch', q: 5, land: 2, form: 'Can or not?', tag: 'from the game to the machine', keeps: 'many workers, one order', list: GROUPS,
    make: function (r, item) {
      var w = WORLDS[item.world], y = item.steps[0], z = item.steps[1], both = y + z, LETTERS = ['A', 'B', 'C'];
      function some() { return r.int(1, 9); }   // one digit, so that the nine columns fit on a small phone
      function row(kinds) { return kinds.map(function (k) { return k ? some() : 0; }); }
      function full(k) { return row(range(0, 8).map(function () { return k; })); }
      function mix() { var n = r.int(2, 6); return row(r.shuffle(range(0, 8).map(function (i) { return i < n ? 0 : 1; }))); }
      var rest = r.shuffle(item.others === 'one of each' ? [full(0), full(1)] : item.others === 'none and both' ? [full(0), mix()] : [full(1), mix()]);
      var slow = row(range(0, 8).map(function (i) { return i === item.core ? 1 - item.most : item.most; })), groups = [];
      LETTERS.forEach(function (l, i) { groups.push(i === item.slow ? slow : rest.shift()); });
      function zeros(g) { return g.filter(function (x) { return x === 0; }).length; }
      function steps(g) { return (zeros(g) ? y : 0) + (zeros(g) < 8 ? z : 0); }
      var left = item.most ? z : y, gone = item.most ? y : z, others = groups.filter(function (g, i) { return i !== item.slow; }).map(steps);
      var later = Math.max(left, others[0], others[1]), total = sum(groups.map(steps)), value = slow[item.core];
      return {
        spec: { world: w.name, steps: { none: y, some: z }, groups: groups },
        stem: [
          P('In a small GPU, the cores work in groups of 8. All the cores of a group take the same step at the same moment, and a core that does not need this step waits.'),
          P(w.say + ' ' + w.none + ' needs ' + y + ' steps. ' + w.some + ' needs ' + z + ' other steps.'),
          TABLE(['core'].concat(range(1, 9).map(String)), groups.map(function (g, i) { return ['group ' + LETTERS[i]].concat(g.map(String)); }))
        ],
        parts: [
          part('The steps that each group needs', groups.map(function (g, i) {
            var n = zeros(g), one = n === 0 || n === 8;
            return [num('steps: group ' + LETTERS[i], steps(g), one
              ? [[both, 'Does any core of this group need the other steps?'], [8 * steps(g), 'The cores that need a step take it at the same moment.'], [n ? z : y, 'Look at the row of this group again.']]
              : [[y, 'Do all the cores of this group need the same steps?'], [z, 'Do all the cores of this group need the same steps?'], [n * y + (8 - n) * z, 'The cores that need a step take it at the same moment.'], [Math.abs(y - z), 'Can a core do its own steps while the others do theirs?']])];
          }), { why: groups.map(function (g, i) { var n = zeros(g); return 'Group ' + LETTERS[i] + ': ' + (n === 8 ? y + ' steps, the same for all.' : n === 0 ? z + ' steps, the same for all.' : y + ' + ' + z + ' = ' + both + ', because it has both kinds.'); }).join(' ') + ' Where both kinds are in one group, some cores wait during every step.' }),
          part('In one of the groups, a single core makes the whole group slower', [[
            pick('its group', LETTERS, LETTERS[item.slow], LETTERS.map(function (l) { return [l, 'Take any one core out of this group. Does the group need fewer steps then?']; })),
            num('its core, from 1 to 8', item.core + 1, [[item.core, item.core ? 'The first core is number 1.' : 'No core has that number.'], [8 - item.core, 'Count from the left.'], [value, 'That is the number in the table. Which core has it?'], [7, 'Those are the cores that agree. Which one is different?']]),
            num('steps of this group, if that core had nothing to do', left, [[both, 'Which steps does nobody in the group need then?'], [gone, 'Which kind do all the other cores have?'], [both - 1, 'All the steps that only this core needs fall away.']])
          ]], { why: 'In group ' + LETTERS[item.slow] + ', only core ' + (item.core + 1) + ' needs the ' + gone + ' steps. The 7 other cores wait for them, and without that core the group needs only ' + left + '.' }),
          part('All three groups begin at the same moment, and the GPU is done when its last group is done', [[
            num('steps now', both, [[total, 'Does one group wait for another?'], [Math.min.apply(null, groups.map(steps)), 'Is the last group done then?'], [Math.max(y, z), 'Is the last group done then?']]),
            num('steps, if that core had nothing to do', later, [[later === both ? left : both, later === both ? 'Is the last group done then?' : 'Which group still needs that many?'], [left + others[0] + others[1], 'Does one group wait for another?'], [Math.min(y, z), 'Is the last group done then?'], [later === both ? Math.max(y, z) : null, 'Is the last group done then?']])
          ]], { why: later === both ? 'Another group still needs both kinds of steps, so the GPU is done no sooner: after ' + both + ' steps.' : 'Now the last group is done after ' + both + ' steps. Without that core no group needs both kinds, and ' + later + ' steps are enough.' })
        ]
      };
    }
  });

  // ----- question 6: a new CPU, a new GPU, or both. Each of the four answers is right 15 times.
  // The pace is set by the CPU in 25 questions, by the GPU in 25, and by both alike in 10
  var SCENES = {
    cpu: [['an ant hill', 'This game shows an ant hill, and each of its 3,000 ants decides for itself where to walk.'], ['a bazaar', 'This game shows a bazaar, where 2,000 buyers and sellers bargain with one another.'],
      ['ferries', 'In this game, 400 ferries find their own way between the islands, and none of them may bump into another.']],
    gpu: [['clouds', 'This game is a flight through clouds, with the sun behind them.'], ['a forest', 'This game is a walk through a forest, where every leaf throws a shadow.'],
      ['a cave', 'This game is a boat ride through a cave, where the water mirrors a thousand candles.']],
    both: [['a carnival', 'This game shows a carnival at night, with 1,000 visitors who go where they like, and 1,000 lamps.'], ['birds', 'This game shows 2,000 birds over the sea. Each bird steers itself, and every wave shines.']]
  };
  var TAKES = ['a new CPU', 'a new GPU', 'both new parts', 'more than both'], PACE = { cpu: 'the CPU', gpu: 'the GPU', both: 'both alike' };
  function pace(c, g) { return 1000 / Math.max(c, g); }
  var BUYS = (function () {
    var MS = [4, 5, 8, 10, 12.5, 20, 25, 40, 50], fit = {}, out = [];
    MS.forEach(function (co) { MS.forEach(function (cn) { MS.forEach(function (go) { MS.forEach(function (gn) {
      if (cn >= co || 4 * cn < co || gn >= go || 4 * gn < go || (co === 25 && go === 10) || (co === 5 && go === 20)) return;
      var now = pace(co, go), c = pace(cn, go), g = pace(co, gn), b = pace(cn, gn);
      [30, 45, 60, 75, 90, 120, 144, 180, 240].forEach(function (least) {
        if (least <= now || [now, c, g, b].indexOf(least) >= 0 || least > 1.6 * b) return;
        var key = (c > least ? 0 : g > least ? 1 : b > least ? 2 : 3) + (co > go ? 'cpu' : co < go ? 'gpu' : 'both');
        (fit[key] = fit[key] || []).push([co, cn, go, gn, least]);
      });
    }); }); }); });
    var plan = { '0cpu': 15, '1gpu': 15, '2cpu': 5, '2gpu': 5, '2both': 5, '3cpu': 5, '3gpu': 5, '3both': 5 };
    Object.keys(plan).forEach(function (key) { spread(fit[key], plan[key]).forEach(function (f, i) { out.push(f.concat(key.slice(1), i)); }); });
    return out;
  })();
  kind('A1.1.3', {
    id: 'part', q: 6, land: 3, form: 'Zhng it', tag: 'which part is new', keeps: 'one game, and its player', list: BUYS,
    make: function (r, item) {
      var co = item[0], cn = item[1], go = item[2], gn = item[3], least = item[4], slow = item[5], scene = SCENES[slow][item[6] % SCENES[slow].length];
      var now = pace(co, go), c = pace(cn, go), g = pace(co, gn), b = pace(cn, gn), takes = c > least ? 0 : g > least ? 1 : b > least ? 2 : 3;
      function ms(x) { return nf(x) + ' ms'; }
      function shown(l, x, y, more) {   // pictures a second, when the CPU needs x ms and the GPU y ms
        return num(l, pace(x, y), [[1000 / Math.min(x, y), 'A picture is shown only when the slower part is done too.']].concat(more, [[Math.max(x, y), 'Those are the ms for one picture. How many pictures fit in 1,000 ms?']],
          near(1000 / (x + y), 'While the GPU draws one picture, the CPU works out the next.')));
      }
      function row(l, x, y) { return [l, ms(x), ms(y), '1,000 ÷ ' + nf(Math.max(x, y)) + ' = ' + nf(pace(x, y))]; }
      return {
        spec: { game: scene[0], cpu: [co, cn], gpu: [go, gn], at_least: least },
        stem: [
          P('For each picture of a game, the CPU works out what happens, and then the GPU draws it. While the GPU draws one picture, the CPU works out the next. So the slower of the two sets the pace.'),
          P(scene[1] + ' The table has the time that each part needs for one picture. 1,000 ms are one second.'),
          TABLE(['part', 'now', 'a new one'], [['CPU', ms(co), ms(cn)], ['GPU', ms(go), ms(gn)]])
        ],
        parts: [
          part('With the two parts of now', [[
            pick('the pace is set by', [PACE.cpu, PACE.gpu, PACE.both], PACE[slow], [[PACE.cpu, 'Which part needs more ms for a picture?'], [PACE.gpu, 'Which part needs more ms for a picture?'], [PACE.both, 'Compare the ms of the two parts.']]),
            shown('pictures a second', co, go, [])
          ]], { why: (slow === 'both' ? 'Both parts need ' + ms(co) + ' for a picture' : 'The slower part needs ' + ms(Math.max(co, go))) + ', and 1,000 ÷ ' + nf(Math.max(co, go)) + ' = ' + nf(now) + '.' }),
          part('With new parts', [
            [shown('pictures a second: only the CPU is new', cn, go, [[now, 'The CPU is new. Which of the two parts is the slower one then?']]),
              shown('pictures a second: only the GPU is new', co, gn, [[now, 'The GPU is new. Which of the two parts is the slower one then?']])],
            [shown('pictures a second: both are new', cn, gn, [[c, 'Now the GPU is new as well.'], [g, 'Now the CPU is new as well.']])]
          ], { show: [TABLE(['new', 'CPU', 'GPU', 'pictures a second'], [row('only the CPU', cn, go), row('only the GPU', co, gn), row('both', cn, gn)])],
            why: [c === now ? 'A new CPU alone changes nothing here, because the GPU is as slow as before.' : '', g === now ? 'A new GPU alone changes nothing here, because the CPU is as slow as before.' : ''].filter(Boolean).join(' ') }),
          part('The player wants at least ' + least + ' pictures a second, and buys no more than that needs', [[
            pick('what it takes', TAKES, TAKES[takes], [[TAKES[0], 'Compare your number for a new CPU with ' + least + '.'], [TAKES[1], 'Compare your number for a new GPU with ' + least + '.'],
              [TAKES[2], takes === 3 ? 'Compare your number for both new parts with ' + least + '.' : 'Is one of your other two numbers enough already?'], [TAKES[3], 'Compare your number for both new parts with ' + least + '.']])
          ]], { why: 'With a new CPU there are ' + nf(c) + ' pictures a second, with a new GPU ' + nf(g) + ', and with both ' + nf(b) + '.' })
        ]
      };
    }
  });

  // ----- question 7: a card with more room, or a card that reads faster. Each is the better one in 30 of 60 questions.
  // The model fits on the card of now in 22. In 8 a little of it does not fit, and the faster card is still the better one
  var JOBS = [['photos', 'describes photos to people who cannot see them'], ['captions', 'writes captions under a film, for people who cannot hear it'], ['menus', 'translates the menus of restaurants'], ['notes', 'answers questions about the notes of its user']];
  function reads(M, room, B, R) { var on = Math.min(M, room); return [on * 1000 / B, (M - on) * 1000 / R]; }
  var CARDS = (function () {
    var fit = {}, out = [], whole = function (x) { return Math.abs(x - Math.round(x)) < 1e-9; };
    [200, 250, 400, 500, 800, 1000].forEach(function (B) { [20, 25, 40, 50, 80, 100].forEach(function (R) { [4, 6, 8, 10, 12, 16, 20, 24].forEach(function (C) { for (var M = 2; M <= 40; M++) {
      if (M === 12 || B < 4 * R || 2 * M <= C || M > 2.5 * C || M === C || M === 2 * C) continue;
      var now = reads(M, C, B, R), p = reads(M, 2 * C, B, R), q = reads(M, C, 2 * B, R), tp = p[0] + p[1], tq = q[0] + q[1];
      if (!now.concat(p, q).every(whole) || Math.abs(tp - tq) < 2 || tp + tq > 1500) continue;
      var key = M < C ? 'fits' : tq < tp ? 'nearly' : M < 2 * C ? 'half' : 'large';
      (fit[key] = fit[key] || []).push([M, C, B, R]);
    } }); }); });
    var plan = { fits: 22, nearly: 8, half: 20, large: 10 };
    Object.keys(plan).forEach(function (key) { out = out.concat(spread(fit[key], plan[key])); });
    return out.map(function (x, i) { return x.concat(i % 4); });
  })();
  kind('A1.1.3', {
    id: 'room', q: 7, land: 3, form: 'Why like that?', tag: 'the room on the card', keeps: 'the program, and the RAM', list: CARDS,
    make: function (r, item) {
      var M = item[0], C = item[1], B = item[2], R = item[3], job = JOBS[item[4]], on = Math.min(M, C), rest = M - on, now = reads(M, C, B, R), a = now[0], z = now[1];
      var p = reads(M, 2 * C, B, R), tp = p[0] + p[1], onP = Math.min(M, 2 * C), tq = a / 2 + z;
      function time(gb, speed) { return '1,000 × ' + gb + ' ÷ ' + nf(speed) + ' = ' + nf(gb * 1000 / speed) + ' ms'; }
      return {
        spec: { program: job[0], model: M, card: C, card_speed: B, ram_speed: R },
        stem: [
          P('A program on your own computer ' + job[1] + '. For every word that it writes, it reads its whole model, ' + M + ' GB of numbers.'),
          P('The graphics card first reads the part that fits in its own memory. Then the rest comes from RAM. 1,000 ms are one second.'),
          TABLE(['memory', 'room', 'read in a second'], [['on the card', C + ' GB', nf(B) + ' GB'], ['RAM', 'enough', R + ' GB']])
        ],
        parts: [
          part('Where the model is', [[
            num('GB on the card', on, [[M, 'Is there room for all of it on the card?'], [C, 'The model is smaller than the room for it.'], [rest || null, 'That is what does not fit.'], [0, 'Is there no room on the card?']]),
            num('GB in RAM', rest, [[rest ? 0 : C - M, rest ? 'Does the whole model fit on the card?' : 'That is room on the card that stays empty.'], [M, rest ? 'A part of the model is on the card.' : 'Does the model fit on the card?'], [C, 'That is the room on the card. What is left over?']])
          ]], { why: rest ? 'The card has room for ' + C + ' GB, and ' + M + ' ' + MINUS + ' ' + C + ' = ' + rest + ' GB are left for RAM.' : 'The model needs ' + M + ' GB, and the card has room for ' + C + ' GB. Nothing is left for RAM.' }),
          part('The time for one word', [[
            num('ms for the part on the card', a, [[on * 1000 / R, 'That is the speed of RAM.'], [rest ? M * 1000 / B : null, 'Only a part of the model is on the card.'], [C * 1000 / B, 'The model does not fill the card.'], [on, 'Those are GB. How many ms does each GB take?']].concat(near(B / on, 'Divide the GB by the speed. Then turn the seconds into ms.'))),
            num('ms for the part in RAM', z, rest ? [[rest * 1000 / B, 'That is the speed of the memory on the card.'], [M * 1000 / R, 'Only a part of the model is in RAM.'], [rest, 'Those are GB. How many ms does each GB take?']]
              : [[M * 1000 / R, 'How much of the model is in RAM?'], [1000 / R, 'How much of the model is in RAM?'], [a, 'How much of the model is in RAM?']])
          ]], { why: 'On the card: ' + time(on, B) + '. ' + (rest ? 'In RAM: ' + time(rest, R) + '. One word takes ' + nf(a) + ' + ' + nf(z) + ' = ' + nf(a + z) + ' ms.' + (rest < on && z > a ? ' The smaller part of the model takes more of the time.' : '') : 'Nothing is in RAM, so that is the time for the whole word.') }),
          part('Two other cards. Card P has room for twice as much. Card Q has the same room as now, and reads its own memory twice as fast', [
            { f: [num('ms for one word: card P', tp, rest ? [[a + z, 'More of the model fits on card P.'], [(a + z) / 2, 'Does card P read faster?'], [a, 'Card P has more to read than that.'], [p[0], 'Does the whole model fit on card P?']].concat(near(M * 1000 / (2 * B), 'Does card P read faster?'))
              : [[a / 2, 'Does card P read faster?'], [2 * a, 'The model is as large as before.']])],
              why: 'Card P: ' + (rest ? onP + ' GB fit, and ' + time(onP, B) + '.' + (p[1] ? ' The other ' + (M - onP) + ' GB come from RAM: ' + time(M - onP, R) + ', and ' + nf(p[0]) + ' + ' + nf(p[1]) + ' = ' + nf(tp) + '.' : '') : 'the model fitted before, so it still takes ' + nf(tp) + ' ms.') },
            { f: [num('ms for one word: card Q', tq, [[a + z, 'Which part of the time gets shorter?'], [rest ? (a + z) / 2 : null, 'Does card Q make RAM faster too?'], [rest ? a / 2 : null, 'The part in RAM has to be read too.'], [2 * a + z, 'Does a faster memory need more time, or less?']]),
              pick('the better card for this program', ['card P', 'card Q'], tp < tq ? 'card P' : 'card Q', [['card P', 'Put the ms of the two cards side by side.'], ['card Q', 'Put the ms of the two cards side by side.']])],
              why: 'Card Q: ' + nf(a) + ' ÷ 2 = ' + nf(a / 2) + ' ms.' + (rest ? ' The part in RAM takes as long as before, and ' + nf(a / 2) + ' + ' + nf(z) + ' = ' + nf(tq) + '.' : '')
                + (M < C ? ' Room that stays empty does not help.' : tp < tq ? ' Here RAM takes most of the time, so less of the model should be there.' : ' Only ' + rest + ' GB did not fit, so the speed of the card counts for more here.') }
          ])
        ]
      };
    }
  });
});
