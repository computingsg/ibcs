/* The fresh questions of flat A1.1.4, Primary memory: registers, cache, RAM and ROM. Only the page of this flat loads this
   script: see "Fresh questions" in site/README.md. tools/fresh/a1_0104.py answers each question again with code/pouch.py,
   the model that the flat's pages were made from, or step by step. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, seq = K.seq, P = K.P, TABLE = K.TABLE, nf = K.nf, many = K.many, sum = K.sum, range = K.range, sameList = K.sameList;
  K.listings('A1.1.4', {}, {});   // this flat prints no code

  // ---------- the game "Fetch it!", followed call by call ----------
  var THINGS = ['b', 'c', 'r', 's', 'f'], FIVE = 'On the table are a ball (b), a cap (c), a rope (r), a spoon (s) and a fan (f).';
  var LOOK = 1, RUN = 10;   // seconds
  // The pouch is a row with the top pocket first. stays: the slip in which a thing that is called again stays where it was
  function follow(calls, pockets, stays) {
    var pouch = [];
    return calls.map(function (c) {
      var at = pouch.indexOf(c), hit = at >= 0;
      if (hit && !stays) pouch.splice(at, 1);
      if (!hit && pockets && pouch.length === pockets) pouch.pop();
      if (pockets && !(hit && stays)) pouch.unshift(c);
      return { call: c, hit: hit, pouch: pouch.slice() };
    });
  }
  function hitsOf(rows) { return rows.filter(function (x) { return x.hit; }).length; }
  function marksOf(rows) { return rows.map(function (x) { return x.hit ? 'H' : 'M'; }); }
  function endOf(rows) { return rows[rows.length - 1].pouch; }
  function once(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }); }
  // n calls of "kinds" different things, and never the same thing twice running: that would be a hit without a thought
  function draw(r, n, kinds) {
    var things, calls;
    do {
      things = r.sample(THINGS, kinds); calls = [];
      while (calls.length < n) { var c = r.pick(things); if (c !== calls[calls.length - 1]) calls.push(c); }
    } while (once(calls).length < kinds);
    return calls;
  }
  function CALLS(calls, cap) { return TABLE(['call'].concat(calls.map(function (c, i) { return String(i + 1); })), [['thing'].concat(calls)], cap); }
  var PLACES = { 1: ['the pocket'], 2: ['top', 'bottom'], 3: ['top', 'middle', 'bottom'], 4: ['top', 'second', 'third', 'bottom'] };
  function POUCH(calls, pockets, name) {   // the table of the flat's own working: the pouch after each call
    var rows = follow(calls, pockets);
    return TABLE([name].concat(calls), PLACES[pockets].map(function (place, i) { return [place].concat(rows.map(function (x) { return x.pouch[i] || ''; })); }).concat([['hit or miss'].concat(marksOf(rows))]));
  }

  // ---------- question 1: another order of calls ----------
  // The order decides: 0 to 4 of the eight calls are hits. Then two calls that stand side by side change places, and the new
  // round takes less time in 20 questions, the same time in 20, and more time in 20. In 48 of the 60 the slip "a thing that is called again
  // stays where it was" gives another row of hits and misses.
  kind('A1.1.4', {
    id: 'pouch', q: 1, land: 1, form: 'Trace', tag: 'the order of the calls', keeps: 'the pouch of three pockets, and its rule', list: range(0, 60),
    make: function (r, item) {
      var want = ['shorter', 'the same', 'longer'], turn = item % 3;
      // four different things need four runs, so eight calls have at most four hits
      var hitsWanted = [[0, 1, 2, 3, 1, 2, 3, 2, 0, 1], [1, 2, 3, 0, 4, 2, 3, 1, 2, 3], [1, 2, 3, 4, 2, 3, 1, 4, 3, 2]][turn][Math.floor(item / 3) % 10];
      var calls, other, at, rows, rows2, stay, hits, hits2, tries = 0, ok;
      do {
        calls = draw(r, 8, r.pick([4, 4, 5]));
        at = r.int(1, 5);   // the first of the two calls that change places, counted from 0
        other = calls.slice(); other[at] = calls[at + 1]; other[at + 1] = calls[at];
        rows = follow(calls, 3); rows2 = follow(other, 3); stay = follow(calls, 3, true);
        hits = hitsOf(rows); hits2 = hitsOf(rows2);
        ok = hits === hitsWanted && (hits2 > hits ? 0 : hits2 === hits ? 1 : 2) === turn && !other.some(function (c, i) { return i && c === other[i - 1]; });
        if (ok && hits && item % 5 !== 4 && tries < 3000) ok = !sameList(marksOf(rows), marksOf(stay));
        tries += 1;
        if (tries > 100000) throw new Error('no such round');
      } while (!ok);
      var end = endOf(rows), time = 8 * LOOK + (8 - hits) * RUN, time2 = 8 * LOOK + (8 - hits2) * RUN, last = calls.slice(5).reverse();
      var came = end.slice().sort(function (x, y) { return calls.lastIndexOf(x) - calls.lastIndexOf(y); });   // the bottom pocket first
      var see = 'Follow the new round from call ' + (at + 1) + '. Which of the later calls still find their thing in the pouch?';
      return {
        spec: { calls: calls, swap: at + 1 },
        stem: [
          P('You play a round of “Fetch it!”. ' + FIVE + ' Your pouch has three pockets, and it is empty at the start. A look through it takes 1 second, and a run to the table and back takes 10.'),
          P('The latest call goes into the top pocket, and the others keep their order below it. When the pouch is full and a new thing comes, the bottom one goes back to the table.'),
          P('The caller names eight things, one at a time:'),
          CALLS(calls)
        ],
        parts: [
          part('Follow the eight calls', [[
            seq('H (hit) or M (miss) for the eight calls', marksOf(rows), [
              [marksOf(stay), 'A thing that is called again moves to the top pocket. Which thing is at the bottom then?'],
              [marksOf(follow(calls, 5)), 'The pouch has three pockets. What happens when a fourth thing comes?'],
              [marksOf(follow(calls, 2)), 'The pouch has three pockets, so three things can wait in it.'],
              [calls.map(function () { return 'M'; }), 'Before each call, look at what is in the pouch. Is the thing that is called there?']
            ])
          ], [
            seq('in the pouch at the end, from the top', end, [
              [came, 'Write the top pocket first.'],
              [endOf(stay), 'A thing that is called again moves to the top pocket.'],
              once(last).length < 3 ? [last, 'There is one of each thing, so it cannot be in two pockets. Which thing was called before these?'] : null,
              [[end[0], end[2], end[1]], 'The top pocket is right. Which of the other two things was called later?'],
              [once(calls).slice(-3).reverse(), 'Those are the three newest things. Which thing has been called again since it came?']
            ])
          ]], { show: [POUCH(calls, 3, 'call')] }),
          part('The time of the whole round', [[
            num('seconds', time, [
              [hits * LOOK + (8 - hits) * RUN, 'At a miss you look first and then run. How long do the two take together?'],
              [(8 - hits) * RUN, 'That counts the runs. A look takes time at every call.'],
              [8 * LOOK + (8 - hitsOf(stay)) * RUN, 'A thing that is called again moves to the top pocket. Count the hits once more.'],
              [8 * (LOOK + RUN), 'That is the time of eight misses. Is every call a miss?'],
              [8 * LOOK + hits * RUN, 'At which calls do you run to the table: at the hits or at the misses?']
            ])
          ]], { why: many(hits, 'hit', 'hits') + ' and ' + many(8 - hits, 'miss', 'misses') + ': ' + hits + ' × 1 + ' + (8 - hits) + ' × 11 = ' + time + '.' }),
          part('In the next round, call ' + (at + 1) + ' and call ' + (at + 2) + ' change places. All the other calls stay as they are', [[
            pick('the time of the next round is', want, want[turn], [[want[0], see], [want[1], see], [want[2], see]])
          ]], { show: [POUCH(other, 3, 'call')], why: 'Now ' + (hits2 === 0 ? 'no call is a hit' : hits2 === 1 ? 'one call is a hit' : hits2 + ' calls are hits') + ', so the round takes ' + time2 + ' seconds. ' + (hits2 === hits ? 'The number of misses has not changed.' : (hits2 > hits ? 'Each extra hit saves a run.' : 'Each lost hit costs a run.')) })
        ]
      };
    }
  });

  // ---------- question 3: four ways to carry things, and looks that take longer in a larger one ----------
  // No pouch, the small pouch, the large pouch and the bag are each the fastest in 15 of the 60 questions. What decides is
  // whether the hits save more seconds of running than the looks cost, so the way to the table is long at times and short at times.
  var WAYS = ['no pouch', 'the small pouch', 'the large pouch', 'the bag'], HEADS = ['No pouch', 'Small pouch', 'Large pouch', 'Bag'];
  kind('A1.1.4', {
    id: 'pockets', q: 3, land: 2, form: 'Predict', tag: 'the number of pockets', keeps: 'the rule of the pouch', list: range(0, 60),
    make: function (r, item) {
      var best = item % 4, needs = best && item % 3 ? 1 : 0, calls, run, sizes, looks, kinds, h, time, tries = 0, ok;
      do {
        kinds = r.pick([4, 5, 5]); calls = draw(r, 8, kinds); run = r.pick([6, 8, 10, 12, 15]);
        sizes = [0, r.pick([1, 2, 2, 3]), 0, kinds];
        if (sizes[1] > kinds - 2) sizes[1] = 2;
        sizes[2] = r.int(sizes[1] + 1, kinds - 1);
        looks = [0, 1, r.int(2, 3), 0]; looks[3] = looks[2] + r.int(1, 3);
        h = sizes.map(function (n) { return n ? hitsOf(follow(calls, n)) : 0; });
        time = h.map(function (n, i) { return 8 * looks[i] + (8 - n) * run; });
        // a larger one always has more hits, and it is not always the faster one
        ok = looks[3] < run && h[1] >= needs && h[2] > h[1] && h[3] > h[2] && once(time).length === 4 && Math.min.apply(null, time) === time[best];
        tries += 1;
        if (tries > 200000) throw new Error('no such round');
      } while (!ok);
      var room = function (n) { return many(n, 'thing', 'things'); }, secs = function (n) { return many(n, 'second', 'seconds'); };
      var stay = sizes.map(function (n) { return n ? hitsOf(follow(calls, n, true)) : 0; });
      var hitBlank = function (i) {
        return num('hits, ' + WAYS[i], h[i], [
          [stay[i], HEADS[i] + ': a thing that is called again moves to the top. Follow the calls once more.'],
          [h[3], HEADS[i] + ': it has room for ' + room(sizes[i]) + '. What happens when one more comes?'],
          [8, HEADS[i] + ': it is empty at the start. Can the first call be a hit?'],
          [8 - h[i], HEADS[i] + ': those are the misses. Count the calls that find their thing in the pouch.'],
          [h[3 - i], HEADS[i] + ': is that the count of the other pouch?']
        ]);
      };
      var timeBlank = function (i) {
        if (!i) return num('seconds, no pouch', time[0], [
          [8 * (LOOK + run), 'No pouch: there is nothing to look through.'],
          [kinds * run, 'No pouch: can you keep a thing for a later call?'],
          [8 * RUN, 'No pouch: how long does a run take in this round?']
        ]);
        return num('seconds, ' + WAYS[i], time[i], [
          [h[i] * looks[i] + (8 - h[i]) * run, HEADS[i] + ': at a miss you look first and then run.'],
          [(8 - h[i]) * run, HEADS[i] + ': that counts the runs. A look takes time at every call.'],
          [8 * LOOK + (8 - h[i]) * run, HEADS[i] + ': how long does one look through it take?'],
          [8 * looks[i] + h[i] * run, HEADS[i] + ': do you run to the table at a hit or at a miss?'],
          [8 * looks[i], HEADS[i] + ': that counts the looks. How many runs does the round need?'],
          i < 3 ? [8 * looks[i] + (8 - stay[i]) * run, HEADS[i] + ': a thing that is called again moves to the top. Count the hits once more.'] : null
        ]);
      };
      var why = [h[1] ? 'Each of the others saves some runs, and its looks take more time than that.' : 'The small pouch never gives a hit. The others save runs, and their looks take more time than that.',
        'Its looks are the shortest. The larger ones save more runs, and their looks take more time than that.',
        'It saves more runs than the small pouch. The bag saves even more, and its looks take more time than that.',
        'Its looks take the longest, and it saves so many runs that it still wins.'];
      return {
        spec: { calls: calls, small: sizes[1], large: sizes[2], looks: looks.slice(1), run: run },
        stem: [
          P('You play a round of “Fetch it!”. ' + FIVE + ' This time a run to the table and back takes ' + run + ' seconds. The caller names eight things, one at a time:'),
          CALLS(calls),
          P('There are four ways to carry things, and you choose one for the whole round. A look takes longer in a larger pouch.'),
          TABLE(['way', 'room for', 'one look takes'], [['no pouch', 'nothing', 'no time'], ['the small pouch', room(sizes[1]), secs(looks[1])], ['the large pouch', room(sizes[2]), secs(looks[2])], ['the bag', 'all five things', secs(looks[3])]]),
          P('The pouches and the bag are empty at the start. The latest call goes to the top. When there is no room for a new thing, the one at the bottom goes back.')
        ],
        parts: [
          part('The calls that find their thing', [[hitBlank(1), hitBlank(2)]]),
          part('The time of the round', [[timeBlank(0), timeBlank(1)], [timeBlank(2), timeBlank(3)]],
            { show: [TABLE([''].concat(WAYS), [['hits'].concat(h.map(String)), ['seconds of looking'].concat(looks.map(function (x) { return String(8 * x); })), ['seconds of running'].concat(h.map(function (n) { return String((8 - n) * run); })), ['seconds in all'].concat(time.map(String))])] }),
          part('The fastest way in this round', [[
            pick('the fastest way', WAYS, WAYS[best], WAYS.map(function (w) { return [w, 'Compare the four times that you found. Which one is the smallest?']; }))
          ]], { why: why[best] })
        ]
      };
    }
  });

  // ---------- question 2: memories without labels, and a test with the power off and on ----------
  // Forward, one memory is named and its two readings are asked for: RAM, ROM and the SSD 20 times each. Backward, the notes
  // of three tests have holes, so a test may leave two kinds open. Over the 180 tests: RAM 46, ROM 38, SSD 26, RAM or SSD 33, ROM or SSD 37.
  var KINDS2 = ['RAM', 'ROM', 'SSD', 'RAM or SSD', 'ROM or SSD'], LOST = '?', NONE = 'nothing';
  // what one test reads. wrote: null when the test wrote nothing. Gives [right after, after the power was off and on]
  function reads(kindOf, held, wrote) {
    var now = kindOf === 'ROM' || wrote === null ? held : wrote;
    return [now, kindOf === 'RAM' ? null : now];
  }
  // The seven ways in which the notes can have their hole. w: the test wrote a number. see: which of the two readings was noted
  var NOTES = [
    { is: 'RAM or SSD', by: 'RAM', w: true, see: 0 }, { is: 'ROM', by: 'ROM', w: true, see: 0 }, { is: 'RAM', by: 'RAM', w: true, see: 1 }, { is: 'SSD', by: 'SSD', w: true, see: 1 },
    { is: 'ROM', by: 'ROM', w: true, see: 1 }, { is: 'ROM or SSD', by: 'ROM', w: false, see: 1 }, { is: 'RAM', by: 'RAM', w: false, see: 1 }
  ];
  // the hints of a choice, by what the notes show
  function doubts(name, n) {
    var ram = name + ': what is in RAM when the power comes on?', rom = name + ': can a running program write a new number into ROM?';
    if (n.is === 'RAM or SSD') return [['RAM', name + ': is RAM the only one of the three that takes a new number?'], ['SSD', name + ': is the SSD the only one of the three that takes a new number?'], ['ROM', rom], ['ROM or SSD', rom]];
    if (n.is === 'ROM or SSD') return [['ROM', name + ': is ROM the only one of the three that keeps its number without power?'], ['SSD', name + ': is the SSD the only one of the three that keeps its number without power?'], ['RAM', ram], ['RAM or SSD', ram]];
    if (n.is === 'SSD') return [['RAM', ram], ['RAM or SSD', ram], ['ROM', rom], ['ROM or SSD', rom]];
    if (n.is === 'RAM') return [['ROM', name + ': what does ROM hold after a night without power?'], ['SSD', name + ': what does an SSD hold after a night without power?'], ['RAM or SSD', name + ': what does an SSD hold after a night without power?'], ['ROM or SSD', name + ': what is reading 2?']];
    var took = name + ': the test wrote a new number. Is that the number that it read?';
    return [['RAM', took], ['SSD', took], ['RAM or SSD', took], ['ROM or SSD', name + ': the test wrote a new number. What would an SSD give back?']];
  }
  kind('A1.1.4', {
    id: 'after', q: 2, land: 1, form: 'Compare', tag: 'the kind of memory', keeps: 'RAM and ROM, and the power off and on again', list: range(0, 60),
    make: function (r, item) {
      var known = ['RAM', 'ROM', 'SSD'][item % 3], nums = r.sample(range(11, 100), 8), held = nums[0], wrote = nums[1], tests, kindsSeen;
      do {
        tests = r.sample(range(0, 7), 3).map(function (i) { return NOTES[i]; });
        kindsSeen = once(tests.map(function (n) { return n.is; }));
      } while (kindsSeen.length < 3 || !tests.some(function (n) { return n.is.length > 3; }));   // three different answers, and at least one that leaves two kinds open
      var names = ['Q', 'R', 'S'], rows = tests.map(function (n, i) {
        var a = nums[2 + 2 * i], b = n.w ? nums[3 + 2 * i] : null, got = reads(n.by, a, b);
        return { name: names[i], held: a, wrote: b, first: n.see === 0 ? got[0] : 'lost', last: n.see === 1 ? got[1] : 'lost' };
      });
      var say = function (v) { return v === 'lost' ? LOST : v === null ? NONE : String(v); };
      var got = reads(known, held, wrote), options = [String(held), String(wrote), NONE], the = known === 'SSD' ? 'an SSD' : known;
      var first = got[0] === held ? [[String(wrote), 'Can a running program write a new number into ' + the + '?'], [NONE, 'The power is still on at this reading.']]
        : [[String(held), 'Can a running program write a new number into ' + the + '?'], [NONE, 'The power is still on at this reading.']];
      var keep = 'What happens to the contents of ' + the + ' when the power goes?', back = 'Which number was in it just before the power went?';
      var last = known === 'RAM' ? [[String(wrote), keep], [String(held), keep]] : [[NONE, keep], [String(got[0] === held ? wrote : held), back]];
      var why = { RAM: 'RAM takes the new number, and it is volatile: without power it loses everything.', ROM: 'A running program cannot write to ROM, and ROM is non-volatile. So both readings give the old number.', SSD: 'An SSD takes the new number, and it is non-volatile. So both readings give the new number.' };
      return {
        spec: { known: known, held: held, wrote: wrote, tests: rows.map(function (x) { return [x.held, x.wrote, x.first, x.last]; }) },
        stem: [
          P('The labels have come off the memories of a machine. Each memory is RAM, ROM or an SSD, and two of them may be of the same kind. Each one holds a number, and the power is on.'),
          P('A test writes a new number into a memory and reads it. That is reading 1. Then the power goes off and on, and the memory is read again. That is reading 2.'),
          P('These are the notes of three tests. A question mark stands for a reading that nobody noted.' + (rows.some(function (x) { return x.wrote === null; }) ? ' In one test no number was written.' : '')),
          TABLE(['', 'at first', 'written', 'reading 1', 'reading 2'], rows.map(function (x) { return [x.name, String(x.held), x.wrote === null ? 'none' : String(x.wrote), say(x.first), say(x.last)]; }))
        ],
        parts: [
          part('Memory P is ' + the + '. It holds ' + held + ', and the test writes ' + wrote, [[
            pick('reading 1', options, say(got[0]), first),
            pick('reading 2', options, say(got[1]), last)
          ]], { why: why[known] }),
          part('What each of the other three can be, by these notes', rows.map(function (x, i) {
            return [pick('memory ' + x.name, KINDS2, tests[i].is, doubts(x.name, tests[i]))];
          }), { show: [TABLE(['', 'RAM', 'ROM', 'an SSD', 'notes'], rows.map(function (x) {
            return [x.name].concat(['RAM', 'ROM', 'SSD'].map(function (k) { return reads(k, x.held, x.wrote).map(say).join(', '); }), say(x.first) + ', ' + say(x.last));
          }), 'What each kind would give, and what was noted: reading 1, then reading 2')], why: 'A kind is possible when it would give the reading that was noted. Where two kinds are possible, the other reading would settle it.' })
        ]
      };
    }
  });

  // ---------- question 4: a machine whose makers put one thing into the wrong memory ----------
  // What goes wrong is one of four things, 15 times each. The four things of a list are not one for each memory, so the
  // memory that is missing from the list does not tell which thing is in the wrong place.
  var MEMORY = ['a register', 'RAM', 'ROM', 'the SSD'];
  var WRONG = ['it is gone when the power comes back', 'it cannot be changed', 'there is no room for it', 'the CPU waits too long for it'];
  var START = 'the first instructions that run when the power comes on', SUM = 'the number that the CPU is adding to at this moment';
  // now: what the program works with (RAM), each far more than one value, so that none fits into a register. kept: what must still
  // be there next year (the SSD), first a small thing, then a large one. Only the small one is ever put into RAM or ROM: for the
  // large one there would be no room either, and then two things would go wrong
  var MACHINES = [
    { name: 'a game console', now: ['the picture that goes to the screen next', 'the places of all the players on the field', 'the next second of the music'], kept: ['the best scores of every player, this year and last', 'the 14 games that were bought'] },
    { name: 'the ticket machine of a ferry', now: ['the list of seats that are free on the next ferry', 'the ticket that is being drawn for the printer', 'the map that is on the screen now'], kept: ['the prices, which change once a year', 'the photos of all the islands'] },
    { name: 'a kiosk that prints photos', now: ['the photo that a customer is making brighter', 'the page that goes to the printer next', 'the small pictures that are on the screen now'], kept: ['the number of prints on each day of the year', 'the orders of the last three months, with their photos'] },
    { name: 'the score screen of a mini golf course', now: ['the scores of the games that are being played', 'the names that are being typed for the next game', 'the picture that is on the screen now'], kept: ['the best scores of each year', 'the film clips that it shows between two games'] },
{ name: 'the computer of a laser show', now: ['the picture that the laser is drawing now', 'the list of lines for the next second of the show', 'the next second of the music'], kept: ['the number of visitors at each show', 'the 40 shows that were made so far'] }
  ];
  var HOME = { start: 2, sum: 0, now: 1, kept: 3 };   // the memory where each belongs
  // the one thing that goes wrong, by [what it is, the memory where it stands]. Pairs with two faults, or with one that could be argued, are left out
  var FAULTS = [
    [['start', 1], ['kept', 1], ['start', 1], ['kept', 1]],   // gone without power
    [['kept', 2], ['now', 2], ['kept', 2]],                   // ROM takes nothing new
    [['now', 0]],                                             // a register holds one value
    [['sum', 1], ['now', 3], ['sum', 3]]                      // far from the CPU
  ];
  kind('A1.1.4', {
    id: 'place', q: 4, land: 2, form: 'Sabo', tag: 'where the first steps are kept', keeps: 'the four memories', bug: true, list: range(0, 60),
    make: function (r, item) {
      var fault = item % 4, turn = Math.floor(item / 4), m = MACHINES[turn % MACHINES.length], bad = FAULTS[fault][(turn + Math.floor(turn / 5)) % FAULTS[fault].length];
      var types;
      do { types = r.pick([['start', 'now', 'now', 'kept'], ['start', 'now', 'kept', 'kept'], ['start', 'sum', 'now', 'kept'], ['sum', 'now', 'now', 'kept'], ['start', 'now', 'now', 'now'], ['sum', 'now', 'kept', 'kept']]); } while (types.indexOf(bad[0]) < 0);
      var now = r.shuffle(m.now), kept = bad[0] === 'kept' ? m.kept.slice() : r.shuffle(m.kept), done = false;
      var things = r.shuffle(types.map(function (t) {
        var wrong = t === bad[0] && !done; if (wrong) done = true;
        return { type: t, text: t === 'start' ? START : t === 'sum' ? SUM : t === 'now' ? now.shift() : kept.shift(), at: wrong ? bad[1] : HOME[t], wrong: wrong };
      }));
      var letters = ['A', 'B', 'C', 'D'], at = things.findIndex(function (x) { return x.wrong; }), right = HOME[bad[0]];
      // what the learner is asked about a thing that stands where it should, by its type
      var ask = { start: 'It never changes, and it must be there when the power comes on. Which memory is made for that?', sum: 'The CPU works on it at this very moment. Which memory is inside the CPU?', now: 'It changes all the time, and nobody needs it tomorrow. Which memory is made for that?', kept: 'It must still be there next year. Which memory keeps things without power and takes new ones?' };
      var place = MEMORY[bad[1]];
      var hint = [bad[1] < 2 ? 'Does anybody need it after the power was off?' : 'What is left in ' + place + ' after the power was off?', 'Can a running program write to ' + place + '?', 'Is this more than ' + place + ' can hold?',
        bad[1] === 2 ? 'Can a running program put it into ROM at all?' : 'Is ' + place + ' slower than the memory where this belongs?'];
      var home = ['A register holds one value, for the step that the CPU is doing.', bad[0] === 'sum' ? 'RAM is outside the CPU. Where is a number while the CPU is adding to it?' : 'Is it something that the program works with now, and that nobody needs tomorrow?', 'Is it something that never changes?',
        bad[0] === 'start' ? 'Can the CPU read from the SSD before its first instruction?' : 'Is it something to keep for a long time?'];
      var whys = [
        bad[0] === 'start' ? 'RAM is volatile. It is empty when the power comes on, and then there is no first instruction to fetch. ROM keeps them.' : 'RAM is volatile, so they are lost when the power goes. The SSD keeps them.',
        bad[0] === 'kept' ? 'A running program cannot write to ROM, so nothing new can be saved there. The SSD takes what is new and keeps it.' : 'It changes while the program runs, and a running program cannot write to ROM. It belongs in RAM.',
        'A register holds one value. This is far more, so it belongs in RAM.',
        bad[0] === 'sum' ? 'The CPU needs it at this moment, so it belongs in a register, inside the CPU.' : 'The program uses it all the time, and the SSD is far slower than RAM.'
      ];
      return {
        spec: { things: things.map(function (x) { return [x.text, MEMORY[x.at]]; }) },
        stem: [
          P('Here is the memory plan of ' + m.name + '. One of the four things is in the wrong memory.'),
          TABLE(['', 'what', 'where it is kept'], things.map(function (x, i) { return [letters[i], x.text, MEMORY[x.at]]; }))
        ],
        parts: [
          part('The thing in the wrong memory', [[
            pick('the letter', letters, letters[at], things.map(function (x, i) { return x.wrong ? null : [letters[i], letters[i] + ': ' + ask[x.type]]; }))
          ]]),
          part('What goes wrong with it, and where it belongs', [[
            pick('with this plan', WRONG, WRONG[fault], WRONG.map(function (w, i) { return [w, hint[i]]; }))
          ], [
            pick('it belongs in', MEMORY, MEMORY[right], MEMORY.map(function (w, i) {
              return [w, i === bad[1] ? 'That is where it stands in the plan.' : home[i]];
            }))
          ]], { show: [TABLE(['', 'it belongs in', 'because'], things.map(function (x, i) {
            return [letters[i], MEMORY[HOME[x.type]], { start: 'it never changes, and it must be there when the power comes on', sum: 'the CPU works on it at this moment', now: 'the program works with it now, and it changes', kept: 'it must still be there next year' }[x.type]];
          }))], why: whys[fault] })
        ]
      };
    }
  });

  // ---------- question 6: one laptop on two days, and more RAM ----------
  // On a day the open programs fit already (the new RAM cannot help), or they do not fit and then do, or they do not fit even
  // with the new RAM, and less of them is kept on the SSD. Of the 120 days: 60, 24 and 36.
  var LIGHT = [['a browser with 9 tabs', 2], ['a video call', 1], ['the music player', 1], ['the script of the film', 1], ['the chat with the team', 1]];
  var HEAVY = [['the drawing program', 5], ['the sound editor', 4], ['the 3D scene', 11], ['the program that cuts the film', 9], ['the program that adds rain and smoke', 14]];
  kind('A1.1.4', {
    id: 'more', q: 6, land: 3, form: 'Can or not?', tag: 'how much of the RAM is in use', keeps: 'one laptop, and the new RAM', list: range(0, 60),
    make: function (r, item) {
      var want = [[0, 1], [1, 0], [0, 2], [2, 0], [0, 0], [1, 2], [0, 2], [2, 0], [2, 1], [0, 0]][item % 10], days = r.pick([['Monday', 'Friday'], ['Tuesday', 'Friday'], ['Sunday', 'Tuesday']]);
      var ram, plus, list, open, needs, sort, tries = 0, ok;
      do {
        ram = r.pick([8, 8, 16]); plus = r.pick(ram === 8 ? [4, 8] : [8, 16]);
        list = [['the operating system', r.pick([3, 4])]].concat(r.sample(LIGHT, 2), r.sample(HEAVY, 3)).map(function (x) { return [x[0], x[1]]; });
        open = [0, 1].map(function () { return list.map(function (x, i) { return i === 0 || r.bool(0.5); }); });
        needs = open.map(function (o) { return sum(list.map(function (x, i) { return o[i] ? x[1] : 0; })); });
        sort = needs.map(function (x) { return x <= ram ? 0 : x <= ram + plus ? 1 : 2; });
        ok = sort[0] === want[0] && sort[1] === want[1] && needs[0] !== needs[1] && open.every(function (o) { return o.filter(Boolean).length >= 3; }) && list.every(function (x, i) { return open[0][i] || open[1][i]; });
        ok = ok && needs.every(function (x) { return x <= ram + plus + 9 && x !== ram && x >= 0.6 * ram; });   // a day that fits is not far from full
        tries += 1;
        if (tries > 200000) throw new Error('no such days');
      } while (!ok);
      var all = sum(list.map(function (x) { return x[1]; })), over = function (x, room) { return Math.max(0, x - room); };
      var blanks = function (d) {
        var x = needs[d], day = days[d], first = over(x, ram), last = over(x, ram + plus), os = list[0][1], other = needs[1 - d];
        return [[
          num('GB that do not fit now', first, [
            [over(x - os, ram), day + ': is the operating system in RAM as well?'],
            [over(all, ram), day + ': count only the programs that are open on that day.'],
            [x, day + ': that is all that is in use. How much of it does not fit?'],
            [over(other, ram), day + ': is that the column of the other day?'],
            [ram - x > 0 ? ram - x : null, day + ': that is the RAM that is still free.']
          ]),
          num('GB that do not fit with the new RAM', last, [
            [over(x, plus), day + ': the old RAM stays in the laptop. How much is there in all?'],
            [first, day + ': that is the number without the new RAM.'],
            [over(all, ram + plus), day + ': count only the programs that are open on that day.'],
            [over(other, ram + plus), day + ': is that the column of the other day?'],
            [ram + plus - x > 0 ? ram + plus - x : null, day + ': that is the RAM that is still free.']
          ])
        ], [
          pick('the new RAM ... make the laptop faster', ['can', 'cannot'], first > last ? 'can' : 'cannot', [['can', day + ': how much of the RAM is free without the new one?'], ['cannot', day + ': where are the gigabytes that do not fit, and how fast is it there?']])
        ]];
      };
      var tell = function (d) {
        var x = needs[d], first = over(x, ram), last = over(x, ram + plus);
        return x + ' GB are in use. ' + (!first ? 'They fit in ' + ram + ' GB already, so the new RAM would stand empty.' : !last ? first + ' GB ' + (first === 1 ? 'is' : 'are') + ' kept on the SSD, which is far slower. With ' + (ram + plus) + ' GB of RAM everything fits.' : first + ' GB ' + (first === 1 ? 'is' : 'are') + ' kept on the slower SSD now, and ' + last + ' GB with the new RAM. That is less waiting, but not the end of it.');
      };
      return {
        spec: { ram: ram, plus: plus, needs: list.map(function (x) { return x[1]; }), open: open.map(function (o) { return o.map(Number); }) },
        stem: [
          P('A student makes short animated films on a laptop with ' + ram + ' GB of RAM, and can add ' + plus + ' GB of new RAM to it. The table shows what is open on two days, and how much RAM each program needs.'),
          TABLE(['', 'GB', days[0], days[1]], list.map(function (x, i) { return [x[0], String(x[1]), open[0][i] ? 'open' : '', open[1][i] ? 'open' : '']; })),
          P('What does not fit in RAM is kept on the SSD.')
        ],
        parts: [
          part('On ' + days[0], blanks(0), { why: tell(0) }),
          part('On ' + days[1], blanks(1), { why: tell(1) })
        ]
      };
    }
  });

  // ---------- question 7: 100 values from four places, and two ways to make the chip faster ----------
  // The place that takes the most of the time is L1, L2, L3 or RAM. Of the two changes the first saves more in 25 questions,
  // the second in 25, and both save as much in 10: what counts is how often a place is asked, and how much each answer saves.
  var WHERE = ['L1', 'L2', 'L3', 'RAM'];
  kind('A1.1.4', {
    id: 'levels', q: 7, land: 3, form: 'Why like that?', tag: 'where a value is found', keeps: '100 values, and four places to look for them', list: range(0, 60),
    make: function (r, item) {
      var most = [3, 0, 2, 3, 1][item % 5], result = [0, 1, 0, 1, 2][Math.floor(item / 5) % 5], ns, n, rows, total, changes, totals, tries = 0, ok;
      // A change, or null when this chip has no room for it. saves: for each of the 100 values that it touches, in ns
      var one = function (kindOf) {
        var d, m;
        if (kindOf === 'ram') { d = r.pick([10, 20, 30, 40]); return ns[3] - d >= 40 ? { place: 3, ns: ns[3] - d, saves: n[3] * d } : null; }
        if (kindOf === 'first') return ns[0] === 2 ? { place: 0, ns: 1, saves: n[0] } : null;
        if (kindOf === 'big') {   // a larger L1 finds more, and takes longer for every value
          if (ns[0] !== 1) return null;
          m = r.int(3, Math.max(3, Math.min(20, n[1] - 1)));
          return m < n[1] ? { from: 1, to: 0, n: m, place: 0, ns: 2, saves: m * (ns[1] - 2) - n[0] } : null;
        }
        if (n[kindOf] < 2) return null;   // some values move one place nearer to the CPU, and at least one stays
        m = r.int(1, Math.min(8, n[kindOf] - 1));
        return { from: kindOf, to: kindOf - 1, n: m, saves: m * (ns[kindOf] - ns[kindOf - 1]) };
      };
      do {
        ns = [r.pick([1, 1, 2]), r.pick([3, 4, 5, 6]), r.pick([10, 12, 15, 20]), r.pick([60, 70, 80, 90, 100])];
        n = [0, r.int(4, 30), r.int(2, 14), r.int(1, 5)]; n[0] = 100 - n[1] - n[2] - n[3];
        rows = n.map(function (x, i) { return x * ns[i]; }); total = sum(rows);
        changes = r.sample(['ram', 'first', 'big', 2, 3], 2).map(one);
        ok = n[0] > n[1] && rows.every(function (x, i) { return i === most || x < rows[most]; }) && !!changes[0] && !!changes[1];
        ok = ok && (changes[0].saves > changes[1].saves ? 0 : changes[0].saves < changes[1].saves ? 1 : 2) === result && Math.max(changes[0].saves, changes[1].saves) >= 10 && Math.abs(changes[0].saves) >= 5 && Math.abs(changes[1].saves) >= 5;
        tries += 1;
        if (tries > 500000) throw new Error('no such chip');
      } while (!ok);
      var name = ['change A', 'change B'];
      var tell = function (c, i) {
        var head = ['Change A: ', 'Change B: '][i];
        if (c.from == null) return head + 'a faster ' + WHERE[c.place] + '. It gives a value in ' + c.ns + ' ns, and not in ' + ns[c.place] + '.';
        return head + 'a larger ' + WHERE[c.to] + '. Now ' + (c.n === 1 ? 'one' : c.n) + ' of the values that came from ' + WHERE[c.from] + (c.n === 1 ? ' is' : ' are') + ' found in ' + WHERE[c.to] + '.' +
          (c.place == null ? '' : ' A larger ' + WHERE[c.to] + ' is also slower: it takes ' + c.ns + ' ns for each value.');
      };
      totals = changes.map(function (c) { return total - c.saves; });
      var blank = function (c, i) {
        var wrong = [c.saves > 0 ? [c.saves, 'With ' + name[i] + ': that is the time that it saves. How long do all 100 values take?'] : null, [total, 'With ' + name[i] + ': that is the time before the change.']];
        if (c.from == null) wrong.push([total - (ns[c.place] - c.ns), 'With ' + name[i] + ': how many of the 100 values come from ' + WHERE[c.place] + '?']);
        else if (c.place != null) wrong.push([total - c.n * (ns[1] - ns[0]), 'With ' + name[i] + ': how long does each value from L1 take now?'], [total - c.n * ns[1] + c.n * c.ns, 'With ' + name[i] + ': the values that were in L1 before take longer as well.'],
          [total + n[0], 'With ' + name[i] + ': how many values does L2 still give?']);
        else wrong.push([total - c.n * ns[c.from], 'With ' + name[i] + ': the values that moved still take time in their new place.'], [total + c.n * ns[c.to], 'With ' + name[i] + ': are the values that moved still found in the old place as well?'], [total - (ns[c.from] - ns[c.to]), 'With ' + name[i] + ': how many values have moved?']);
        return num('with ' + name[i], totals[i], wrong, { u: 'ns' });
      };
      var saving = changes.map(function (c, i) {
        var who = ['A', 'B'][i];
        if (c.from == null) return who + ' saves ' + n[c.place] + ' × ' + (ns[c.place] - c.ns) + ' = ' + nf(c.saves) + ' ns';
        if (c.place == null) return who + ' saves ' + c.n + ' × ' + (ns[c.from] - ns[c.to]) + ' = ' + nf(c.saves) + ' ns';
        return who + ' saves ' + c.n + ' × ' + (ns[1] - c.ns) + ' = ' + c.n * (ns[1] - c.ns) + ' ns on the values that moved, and loses ' + n[0] + ' ns on the others in L1';
      });
      var after = function (c) {
        return n.map(function (x, i) { return (x + (c.from == null ? 0 : i === c.to ? c.n : i === c.from ? -c.n : 0)) + ' × ' + (i === c.place ? c.ns : ns[i]); });
      };
      return {
        spec: { ns: ns, n: n, changes: changes.map(function (c) { var out = {}; ['place', 'ns', 'from', 'to', 'n'].forEach(function (key) { if (c[key] != null) out[key] = c[key]; }); return out; }) },
        stem: [
          P('A program asks for 100 values, one after the other. The table shows where the chip finds them, and how long one value takes from there (1 ns is a billionth of a second).'),
          TABLE(['found in', 'time for one value, ns', 'values found there'], WHERE.map(function (w, i) { return [w, String(ns[i]), String(n[i])]; })),
          P('The makers can afford one of two changes.'),
          P(tell(changes[0], 0)), P(tell(changes[1], 1))
        ],
        parts: [
          part('The chip as it is now', [[
            num('all 100 values', total, [
              [sum(ns), 'That is one value from each place. How many of each are there?'],
              [total - rows[3], 'The values from RAM take time as well.'],
              [100 * ns[3], 'That is the time if every value came from RAM.'],
              [100 * ns[0], 'That is the time if every value were found in L1.']
            ], { u: 'ns' })
          ], [
            pick('the place that takes the most of this time', WHERE, WHERE[most], WHERE.map(function (w, i) {
              return [w, i === 0 ? 'L1 is asked most often. Multiply by the time for one value, and compare the four rows.' : i === 3 ? 'RAM is the slowest. Multiply by the number of values, and compare the four rows.' : 'Multiply the time for one value by the number of values, and compare the four rows.'];
            }))
          ]], { show: [TABLE(['found in', 'values × ns', 'time, ns'], WHERE.map(function (w, i) { return [w, n[i] + ' × ' + ns[i], nf(rows[i])]; }).concat([['all', '', nf(total)]]))] }),
          part('The same 100 values after one change', [[blank(changes[0], 0)], [blank(changes[1], 1)], [
            pick('the better change', ['A', 'B', 'both alike'], ['A', 'B', 'both alike'][result], ['A', 'B', 'both alike'].map(function (w) { return [w, 'Compare the two new times.']; }))
          ]], { show: [TABLE(['found in', 'with A', 'with B'], WHERE.map(function (w, i) { return [w, after(changes[0])[i], after(changes[1])[i]]; }).concat([['all, ns', nf(totals[0]), nf(totals[1])]]))],
            why: saving[0] + '. ' + saving[1] + '.' })
        ]
      };
    }
  });
});
