/* The fresh questions of unit A1.3.7, Control systems in the real world. Only the page of this unit loads this script: see "Fresh questions" in site/README.md.
   This unit prints no code. tools/fresh/a1_0307.py answers each question again with code/helper_machines.py, the model that the unit's pages were made from. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, seq = K.seq, P = K.P, TABLE = K.TABLE, range = K.range;
  K.listings('A1.3.7', {}, {});

  function until(f) { var tries = 0, x; do { x = f(); tries += 1; if (tries > 60000) throw new Error('no question after 60,000 tries'); } while (!x); return x; }
  function and(list) { return list.length < 2 ? String(list[0]) : list.slice(0, -1).join(', ') + ' and ' + list[list.length - 1]; }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function count(list, f) { return list.filter(f).length; }
  function each(options, say) { return options.map(function (o, i) { return [o, typeof say === 'string' ? say : say(o, i)]; }); }

  // ---------- question 1: one sensor in two places ----------
  // [what it notices, [place, what it does there, a false alarm, a miss] where a false alarm is cheap, the same where it is dear, what the two false alarms cost]
  var PAIRS = [
    ['A beam of light notices when something breaks it.',
      ['in the door of a lift', 'it opens the door once more', 'A balloon floats into the beam, and the door opens once more.', 'A dog walks in on a thin lead, and the door shuts on the lead.'],
      ['at the end of a race', 'it stops the clock', 'A moth flies into the beam, and the clock stops before the first runner is there.', 'The winner jumps over the beam, and the clock runs on.'],
      'In the lift it costs a few seconds, and at the race the time of the winner.'],
    ['A sensor behind glass notices drops of water on it.',
      ['on a car', 'it makes the wipers wipe once', 'A bird leaves a white spot on the glass, and the wipers wipe under a blue sky.', 'Fine drizzle covers the glass, and the driver has to switch on the wipers by hand.'],
      ['on the roof of an open-air theatre', 'it stops the play and closes the roof', 'A bird leaves a white spot on the glass, and the play stops under a clear sky.', 'Fine drizzle falls on the actors for half an hour, and the roof stays open.'],
      'On the car it costs one wipe, and in the theatre it stops the play.'],
    ['A microphone notices a short, loud sound.',
      ['in a bedroom', 'it switches on a lamp', 'A book falls on the floor, and the lamp goes on.', 'Somebody claps with gloves on, and it stays dark.'],
      ['behind the window of a jeweller', 'it calls the police', 'A tray of glasses falls in the caf\u00e9 next door, and the police come.', 'A thief cuts a hole into the window without a sound, and nobody comes.'],
      'In the bedroom it costs a little light, and at the jeweller\u2019s a drive of the police.'],
    ['A camera and a program look for faces.',
      ['in an app for photos', 'they draw a frame round every face', 'The bark of a tree looks a little like a face, and it gets a frame.', 'A friend with a scarf over the mouth gets no frame.'],
      ['at the door of a laboratory', 'they open it for the people who work there', 'A stranger holds up a photo of the professor, and the door opens.', 'The professor has a new beard and stands in the rain, because the door stays shut.'],
      'In the app it costs one frame too many, and at the laboratory it lets in a stranger.'],
    ['A sensor notices the touch of skin.',
      ['in a table lamp', 'it switches on the light', 'A cat brushes past the lamp, and it shines in an empty room.', 'Somebody touches the lamp with a mitten on, and it stays dark.'],
      ['in an electric saw', 'it stops the blade at once and uses up a brake', 'The wood is wet, so the blade stops, and the saw needs a new brake.', 'A finger in a thick glove comes too close, and the blade turns on.'],
      'At the lamp it costs a little electricity, and at the saw a new brake.'],
    ['A sensor notices when a thing leans over.',
      ['in an electric heater', 'it switches off the heat', 'Somebody lifts the heater to sweep the floor, and it goes off.', 'The heater falls against a sofa, leans only a little, and goes on heating.'],
      ['in a motorbike', 'it calls an ambulance', 'The owner lays the motorbike on its side to mend it, and an ambulance comes.', 'After an accident the motorbike leans against a tree, and nobody is called.'],
      'At the heater it costs one press of a button, and at the motorbike the drive of an ambulance.'],
    ['A sensor notices when the heart beats too fast.',
      ['in a sports watch', 'it makes the watch buzz', 'The strap is loose, and the watch buzzes on the arm of a calm runner.', 'The watch has slipped, and it stays silent while the heart races.'],
      ['in an implant beside the heart', 'it gives the heart an electric shock', 'The heart is well, but a wire is loose, and the implant gives a painful shock.', 'The heart races dangerously, and the implant does nothing.'],
      'On the watch it costs a buzz, and in the implant a painful shock.'],
    ['A sensor notices a sudden movement.',
      ['in a phone', 'it lights up the screen', 'The bus drives over a bump, and the screen lights up in a bag.', 'Somebody lifts the phone very slowly, and the screen stays dark.'],
      ['in the steering wheel of a car', 'it blows up an airbag', 'The car drives over a high kerb, and the airbag blows up.', 'The car slides into a wall sideways, and the airbag stays folded.'],
      'In the phone it costs a little of the battery, and in the car it can hurt the driver.'],
    ['A float notices how high the water stands.',
      ['in a garden pond', 'it lets in fresh water when the pond is too low', 'A frog sits down on the float, and water runs into a full pond.', 'Weeds hold up the float. The pond gets lower and lower, and no water runs in.'],
      ['in the river below a dam', 'it sounds a siren when the river is too high, and a whole village climbs a hill', 'A branch lifts the float, and at three in the morning the village climbs the hill.', 'The float is stuck in the mud. The river rises, and no siren sounds.'],
      'In the pond it costs a little water, and at the river the sleep of a whole village.'],
    ['A plate notices weight.',
      ['under a doormat', 'it says hello', 'Somebody puts a parcel on the mat, and the mat says hello to it.', 'A small child steps on the mat and hears nothing.'],
      ['in front of a famous painting', 'it locks all doors of the museum', 'A cleaner puts down a bucket, and all doors of the museum lock.', 'A thief lies down flat, so that the plate feels too little, and the doors stay open.'],
      'At the mat it costs a friendly word, and in the museum it locks in every visitor.']
  ];
  var COST_ASK = ['it may react to the smallest sign without much harm', 'a false alarm costs far more here'];
  kind('A1.3.7', {
    id: 'costs', q: 1, land: 1, form: 'Compare', tag: 'the place', keeps: 'one sensor, two places', list: range(0, 60),
    make: function (r, item) {
      var p = PAIRS[item % 10], turn = Math.floor(item / 10) % 2, ask = Math.floor(item / 20) % 2 ^ (item % 2), two = turn ? [p[2], p[1]] : [p[1], p[2]], WHAT = ['a false alarm', 'a miss'];
      var OPTIONS = [].concat.apply([], two.map(function (x) { return WHAT.map(function (w) { return w + ' ' + x[0]; }); })), PLACES = two.map(function (x) { return x[0]; });
      var four = r.shuffle([[0, 0], [0, 1], [1, 0], [1, 1]]), cheap = two.indexOf(p[1]), right = ask ? 1 - cheap : cheap;
      function one(c, i) { return pick('case ' + (i + 1), OPTIONS, OPTIONS[c[0] * 2 + c[1]], OPTIONS.map(function (o, k) { return [o, 'Case ' + (i + 1) + ': ' + (Math.floor(k / 2) !== c[0] ? 'which of the two machines is it about?' : 'did the machine act? And was there a reason for it?')]; })); }
      var b = four.map(one);
      return {
        spec: { sensor: p[0], machines: two.map(function (x) { return [x[0], x[1]]; }), cases: four.map(function (c) { return two[c[0]][2 + c[1]]; }), ask: COST_ASK[ask] },
        stem: [
          P('**' + p[0] + '** Two machines use that. ' + two.map(function (x) { return cap(x[0]) + ' ' + x[1] + '.'; }).join(' ')),
          TABLE(['case', 'what happens'], four.map(function (c, i) { return [String(i + 1), two[c[0]][2 + c[1]]]; }))
        ],
        parts: [
          part('Which mistake is it, and where?', [[b[0], b[1]], [b[2], b[3]]], { why: 'A false alarm: the machine acts without a reason. A miss: there is a reason, and the machine does not act.' }),
          part('The two places', [[pick(COST_ASK[ask], PLACES, PLACES[right], each(PLACES, 'Compare the two false alarms. What does each of them cost?'))]], { why: 'A false alarm is not equally bad in both places. ' + p[3] })
        ]
      };
    }
  });

  // ---------- question 2: bats, one beam and two ----------
  // At the end the red counter (one beam) is nearer to the truth in 20 questions, the blue one (two beams) in 20, and both are equally far off in 20
  var NEAR = ['the red one', 'the blue one', 'neither'], LEFT = ['bats that fly side by side count as one', 'a bat that flies back in counts as one more', 'a bat that flies out counts twice', 'a slow bat is not counted'], WORDS = ['', 'One bat', 'Two bats', 'Three bats', 'Four bats'];
  kind('A1.3.7', {
    id: 'bats', q: 2, land: 1, form: 'Trace', tag: 'a second beam', keeps: 'the same evening', list: range(0, 60),
    make: function (r, item) {
      var want = item % 3, n = 5 + Math.floor(item / 3) % 2, it = until(function () {
        var flights = range(0, n).map(function (k) { return [k ? r.pick([1, 1, 2, 2, 3, 4]) : Math.floor(item / 6) % 4 + 1, k ? r.pick(['out', 'out', 'out', 'back']) : 'out']; }), here = 0, two = 0, one = [], pair = [], ok = true;
        flights.forEach(function (f, i) { here += f[1] === 'out' ? f[0] : -f[0]; two += f[1] === 'out' ? 1 : -1; if (here < 0 || two < 0) ok = false; one.push(i + 1); pair.push(two); });
        var a = Math.abs(n - here), b = Math.abs(two - here), backs = count(flights, function (f) { return f[1] === 'back'; }), groups = count(flights, function (f) { return f[0] > 1; });
        return ok && backs >= 1 && backs <= 2 && groups >= 1 && here > 0 && two !== here && (a < b ? 0 : a > b ? 1 : 2) === want && { flights: flights, one: one, pair: pair, here: here, a: a, b: b };
      });
      var steps = []; it.flights.reduce(function (h, f) { var x = h + (f[1] === 'out' ? f[0] : -f[0]); steps.push(x); return x; }, 0);
      function says(f) { return WORDS[f[0]] + (f[0] > 1 ? (f[1] === 'out' ? ' fly out side by side.' : ' fly back in side by side.') : (f[1] === 'out' ? ' flies out.' : ' flies back in.')); }
      var heads = it.flights.reduce(function (t, f) { return t + f[0]; }, 0), last = it.pair[n - 1];
      return {
        spec: { flights: it.flights },
        stem: [
          P('Bats sleep under the roof of an old mill, and in the evening they fly out through a hole. How many are outside? A student hangs up two counters, and both start at 0.'),
          P('**The red counter has one beam of light. Whenever something breaks it, it adds one.** The blue counter has two beams: A is inside, and B is outside. **First A, then B: it adds one. First B, then A: it takes one away.** Bats that fly side by side break a beam only once.'),
          TABLE(['flight', 'this evening'], it.flights.map(function (f, i) { return [String(i + 1), says(f)]; }))
        ],
        parts: [
          part('The two counters', [[
            seq('the red counter after each flight', it.one, [[it.pair, 'Red: that is the counter with two beams.'], [steps, 'Red: that is the truth. How often does something break the beam?'], [it.flights.map(function (f, i) { return it.flights.slice(0, i + 1).reduce(function (t, g) { return t + g[0]; }, 0); }), 'Red: how often do bats that fly side by side break the beam?']]),
            seq('the blue counter after each flight', it.pair, [[it.one, 'Blue: that is the counter with one beam.'], [steps, 'Blue: that is the truth. How often is each beam broken?']])
          ]], { show: [TABLE(['flight', 'bats outside', 'red counter', 'blue counter'], it.flights.map(function (f, i) { return [String(i + 1), String(steps[i]), String(it.one[i]), String(it.pair[i])]; }))] }),
          part('And the truth?', [[
            num('bats outside at the end', it.here, [[heads, 'Outside: those are all the flights. Which bats are in the mill again?'], [n, 'Outside: that is what the red counter says. Count the bats.'], [last, 'Outside: that is what the blue counter says. Count the bats.']]),
            pick('nearer to the truth at the end', NEAR, NEAR[want], each(NEAR, 'Nearer: how many bats is each counter away from the truth?')),
            pick('the mistake that two beams still make', LEFT, LEFT[0], each(LEFT, function (o, i) { return i === 1 ? 'The mistake: which beam does such a bat break first, and what does the blue counter do then?' : 'The mistake: when does the blue counter say something other than the truth?'; }))
          ]], { why: 'The red counter is ' + it.a + ' away from the truth, and the blue one is ' + it.b + ' away.' + (want === 1 ? '' : ' Two beams make one mistake fewer. But two mistakes can cancel out by chance, and then the red counter looks ' + (want ? 'just as good.' : 'better.')) })
        ]
      };
    }
  });

  // ---------- question 3: a limit for a sound ----------
  // The low limit costs least in 20 questions, the middle one in 20, and the high one in 20
  kind('A1.3.7', {
    id: 'saws', q: 3, land: 2, form: 'Predict', tag: 'the limit of the alarm', keeps: 'the sounds of one week', list: range(0, 60),
    make: function (r, item) {
      var want = item % 3, it = until(function () {
        var limits = [r.int(25, 35), r.int(45, 55), r.int(65, 75)], saws = r.sample(range(30, 99), r.int(4, 6)).sort(sortUp), rest = r.sample(range(8, 82), r.int(6, 8)).sort(sortUp), drive = r.int(1, 5), lost = r.int(1, 9);
        if (limits.some(function (l) { return saws.indexOf(l) >= 0 || rest.indexOf(l) >= 0; }) || saws.some(function (s) { return rest.indexOf(s) >= 0; }) || drive === lost) return null;
        var F = limits.map(function (l) { return count(rest, function (x) { return x > l; }); }), M = limits.map(function (l) { return count(saws, function (x) { return x <= l; }); }), cost = limits.map(function (l, i) { return F[i] * drive + M[i] * lost; }), low = Math.min.apply(null, cost);
        return cost.indexOf(low) === want && count(cost, function (c) { return c === low; }) === 1 && low !== drive && low !== lost && M[1] > 0 && F[1] > 0 && M[2] > M[1] && F[0] > F[1] && rest[rest.length - 1] > saws[0] && { limits: limits, saws: saws, rest: rest, drive: drive, lost: lost, F: F, M: M, cost: cost };
      });
      var LIMITS = it.limits.map(function (l) { return 'limit ' + l; });
      function H(n, one) { return n + (n === 1 ? ' hour' : ' hours') + (one || ''); }
      return {
        spec: { limits: it.limits, saws: it.saws, others: it.rest, drive: it.drive, lost: it.lost },
        stem: [
          P('In a forest nobody may cut down trees. Microphones hang in the branches, and a program gives each sound a number: the more it sounds like a chainsaw, the higher. **Above the limit, a ranger gets a message and drives there.**'),
          TABLE(['the sounds of one week', 'their numbers'], [['chainsaws', it.saws.join(', ')], ['thunder, motorbikes and woodpeckers', it.rest.join(', ')]])
        ],
        parts: [
          part('Three limits', [
            [seq('false alarms at ' + and(it.limits), it.F, [[it.M, 'False alarms: those are the misses. A false alarm needs a message.'], [it.limits.map(function (l, i) { return it.rest.length - it.F[i]; }), 'False alarms: at which sounds does the ranger drive out, above the limit or below it?'], [it.limits.map(function (l, i) { return it.F[i] + it.saws.length - it.M[i]; }), 'False alarms: those are all the messages. Which of them were right?']])],
            [seq('misses at ' + and(it.limits), it.M, [[it.F, 'Misses: those are the false alarms. At a miss nobody gets a message.'], [it.limits.map(function (l, i) { return it.saws.length - it.M[i]; }), 'Misses: those are the chainsaws that are noticed.'], [it.limits.map(function (l, i) { return it.M[i] + it.rest.length - it.F[i]; }), 'Misses: those are all the sounds without a message. Which of them matter?']])]
          ]),
          part('A drive for nothing takes ' + H(it.drive) + '. A chainsaw that nobody notices costs ' + H(it.lost) + ' of work in the forest.', [[
            pick('this week it costs least to take', LIMITS, LIMITS[want], each(LIMITS, 'Work out the hours for each of the three limits: false alarms and misses together.')),
            num('hours that are lost then', it.cost[want], [[it.F[want] * it.drive, 'Hours: those are the false alarms. What do the misses cost?'], [it.M[want] * it.lost, 'Hours: those are the misses. What do the false alarms cost?'], [it.F[want] + it.M[want], 'Hours: that is the number of mistakes. What does each of them cost?'], [it.F[want] * it.lost + it.M[want] * it.drive, 'Hours: which mistake costs ' + H(it.drive) + ', and which ' + H(it.lost) + '?']])
          ]], { why: it.limits.map(function (l, i) { return 'Limit ' + l + ': ' + it.F[i] + ' \u00d7 ' + it.drive + ' + ' + it.M[i] + ' \u00d7 ' + it.lost + ' = ' + it.cost[i]; }).join('. ') + '.' })
        ]
      };
    }
  });
  function sortUp(a, b) { return a - b; }

  // ---------- question 4: a float in the wrong trough ----------
  // The cows drink more in 30 questions, and the goats in 30. Their trough is empty for the first time on morning 3, 4 or 5, 20 questions each
  var WRONG = ['it is right, but it speaks for one trough only', 'it lies halfway between the two troughs', 'it is too high for both troughs', 'it comes a day too late'];
  kind('A1.3.7', {
    id: 'troughs', q: 4, land: 2, form: 'Sabo', tag: 'the place of the probe', bug: true, keeps: 'one pump, two troughs', list: range(0, 60),
    make: function (r, item) {
      var empty = 3 + item % 3, much = Math.floor(item / 3) % 2, NAMES = ['cows', 'goats'], N = 6, it = until(function () {
        var loses = [0, 0], start = r.int(6, 12) * 5, below = r.int(3, 8) * 5, water = r.int(4, 10) * 5; loses[much] = r.int(3, 6) * 5; loses[1 - much] = r.int(1, 3) * 5;
        var wet = [start, start], log = [[], []], runs = [], k;
        for (k = 1; k <= N; k++) {
          log[0].push(wet[0]); log[1].push(wet[1]);
          if (wet[1 - much] < below) { runs.push(k); wet = [wet[0] + water, wet[1] + water]; }
          wet = [Math.max(0, wet[0] - loses[0]), Math.max(0, wet[1] - loses[1])];
        }
        return loses[much] > loses[1 - much] && start > below && log[much].indexOf(0) + 1 === empty && runs.length && runs[0] >= 3 && Math.max.apply(null, log[0].concat(log[1])) <= 70 && water > loses[much] && log[1 - much].every(function (w) { return w > 0; }) && { loses: loses, start: start, below: below, water: water, log: log, runs: runs };
      });
      var thirsty = NAMES[much], calm = NAMES[1 - much], A = it.log[0], B = it.log[1], L = it.loses;
      return {
        spec: { start: it.start, loses: { cows: L[0], goats: L[1] }, below: it.below, water: it.water, float: calm, mornings: N },
        stem: [
          P('On a farm one pump fills two troughs, one for the cows and one for the goats. Every morning at 6 a float tells how deep the water is. **Below ' + it.below + ' cm, the pump adds ' + it.water + ' cm to both troughs.** During the day the cows drink ' + L[0] + ' cm from theirs, and the goats ' + L[1] + ' cm, as long as there is water.'),
          P('The float belongs in the trough of the ' + thirsty + '. Somebody has cleaned both troughs and put it back into the one of the ' + calm + '. On morning 1 both troughs are ' + it.start + ' cm deep.')
        ],
        parts: [
          part('The water at 6, before the pump can run, on mornings 1 to ' + N, [
            [seq('the trough of the cows, in cm', A, [[B, 'Cows: that is the other trough.'], [A.map(function (x, i) { return Math.max(0, it.start - i * L[0]); }), 'Cows: does the pump never run? Look at the trough with the float.']]),
             seq('the trough of the goats, in cm', B, [[A, 'Goats: that is the other trough.'], [B.map(function (x, i) { return Math.max(0, it.start - i * L[1]); }), 'Goats: does the pump never run? Look at the trough with the float.']])],
            [num('the pump first runs on morning', it.runs[0], [[it.runs[0] - 1, 'The pump: how deep is the trough with the float on that morning?'], [it.runs[0] + 1, 'The pump: is the trough with the float below ' + it.below + ' cm earlier?'], [it.log[much].map(function (x) { return x < it.below; }).indexOf(true) + 1, 'The pump: in which trough does the float stand?']]),
             num('the trough of the ' + thirsty + ' is empty for the first time on morning', empty, [[it.runs[0], 'Empty: that is when the pump first runs.'], [empty - 1, 'Empty: how deep is it on that morning?'], [empty + 1, 'Empty: is it empty on an earlier morning?']])]
          ], { why: 'The pump waits until the trough of the ' + calm + ' is below ' + it.below + ' cm, on morning ' + it.runs[0] + '. Nobody tells it about the other one.' }),
          part('The pump, the float and the program all work as they should.', [[pick('the reading of the float', WRONG, WRONG[0], each(WRONG, 'The reading: compare it with the water in its own trough, and then with the other trough.'))]], { why: 'A sensor says what is so at its own place. Here the machine takes that for the whole farm.' })
        ]
      };
    }
  });

  // ---------- question 5: what the machine does, and what it should do ----------
  // [the machine, above or below, the limit, a unit, [what is going on, the lowest and the highest reading, does it have a reason to act?]: two false alarms, two misses, one right act, one right silence]
  var JOBS = [
    ['At the door of a court, visitors walk through a frame. **Above 40 it beeps.** It should find knives.', 'above', 40, '', [['a belt with a large buckle', 48, 75], ['a bunch of keys', 44, 58], ['a knife of stone, without any metal', 1, 6], ['a tiny pocket knife', 18, 36], ['a steel knife in a boot', 50, 90], ['a wooden comb', 0, 3]]],
    ['At the door of a clothes shop stands a gate. **Above 30 it beeps.** It should notice things that nobody has paid for.', 'above', 30, '', [['a paid coat with the tag still on it', 40, 70], ['a book with a tag from the library', 34, 50], ['an unpaid shirt in a bag of metal foil', 2, 12], ['an unpaid hat that has lost its tag', 0, 4], ['an unpaid scarf with its tag', 42, 80], ['somebody with an umbrella', 0, 5]]],
    ['A bicycle lamp measures the light around it. **Below 50 lux it goes on.** It should shine in the dark.', 'below', 50, ' lux', [['noon, and a mitten hangs over the sensor', 2, 15], ['noon, and there is mud on the sensor', 5, 30], ['midnight, and a car shines on the sensor', 70, 160], ['midnight, for a moment under a street lamp', 60, 90], ['late in the evening on a lonely road', 3, 40], ['noon on a cloudy day', 5000, 9000]]],
    ['A bird feeder can shut its little door. **Above 400 grams it shuts.** It should keep out squirrels.', 'above', 400, ' g', [['two pigeons at once', 560, 720], ['a fat crow', 430, 540], ['a young squirrel', 180, 320], ['a squirrel that stands with two paws on a branch', 200, 380], ['a grown squirrel', 480, 650], ['a robin', 16, 22]]],
    ['Beside a railway, sensors feel how the ground shakes. **Above 80, all trains brake.** They should notice earthquakes.', 'above', 80, '', [['a lorry drives into the wall beside the sensor', 85, 180], ['workers blow up a rock nearby', 90, 200], ['an earthquake near the track, but far from the sensor', 35, 70], ['an earthquake, and the sensor stands on a soft mat', 30, 60], ['a strong earthquake near the sensor', 100, 300], ['a cow walks past', 5, 20]]],
    ['At a bridge, a thermometer measures the air. **Below 0 \u00b0C, a sign says \u201cIce!\u201d** It should warn drivers when the road is icy.', 'below', 0, ' \u00b0C', [['cold air, but the road is dry', -7, -2], ['cold air, and salt has melted all the ice', -5, -1], ['the air is mild, but the road is still frozen', 1, 3], ['mild rain freezes on a cold road', 1, 2], ['wet snow has frozen on the road', -6, -1], ['a warm day in spring', 12, 19]]],
    ['Near a forest, a sensor in the ground feels heavy steps. **Above 60, a bell wakes the farmers.** It should notice elephants on their way to the fields.', 'above', 60, '', [['a herd of cows', 66, 90], ['a tractor on its way home', 95, 150], ['a young elephant on soft ground', 30, 55], ['an elephant that passes far from the sensor', 20, 50], ['two grown elephants', 85, 140], ['a dog', 1, 6]]],
    ['A cable car stops when the wind is strong. **Above 60 km/h it stops.** Its wind meter stands at the top of the mountain, and it should protect the cabins in the valley too.', 'above', 60, ' km/h', [['a helicopter lands beside the meter, and there is no wind', 70, 120], ['the meter is broken and shows too much on a calm day', 64, 110], ['a storm in the valley only', 10, 35], ['a storm everywhere, and ice slows down the meter', 20, 50], ['a storm on the whole mountain', 80, 130], ['a light breeze everywhere', 5, 20]]],
    ['A pillow with a microphone shakes its sleeper. **Above 45 decibels it shakes.** It should stop people who snore.', 'above', 45, ' dB', [['thunder, and everybody breathes quietly', 60, 80], ['a dog barks next door, and nobody snores', 50, 70], ['somebody snores softly', 32, 42], ['somebody snores into a thick blanket', 25, 40], ['somebody snores loudly', 55, 75], ['somebody breathes quietly', 15, 25]]],
    ['A camera in a lorry measures for how long the eyes of the driver are shut. **Above 20 tenths of a second, an alarm sounds.** It should wake a driver who falls asleep.', 'above', 20, ' tenths', [['the driver laughs with narrow eyes', 24, 38], ['the driver squints into the low sun', 26, 50], ['the driver sleeps with eyes half open', 2, 10], ['the driver sleeps behind dark glasses', 0, 4], ['the driver nods off', 30, 60], ['the driver blinks', 1, 4]]]
  ];
  // One false alarm and one miss in 20 questions, two and one in 20, one and two in 20. The new limit brings fewer mistakes in 20, as many in 20, and more in 20
  var SAYS = ['right to act', 'a false alarm', 'right to rest', 'a miss'];
  function minus(x) { return (x < 0 ? '\u2212' : '') + K.nf(Math.abs(x)); }
  kind('A1.3.7', {
    id: 'cases', q: 5, land: 2, form: 'Can or not?', tag: 'from the game to the machine', keeps: 'a reading, and what is really there', list: range(0, 60),
    make: function (r, item) {
      var j = JOBS[item % 10], mode = Math.floor(item / 10) % 3, change = (item % 10 + 2 * Math.floor(item / 10)) % 3 - 1, above = j[1] === 'above', it = until(function () {
        var which = mode === 0 ? [r.int(0, 1), r.int(2, 3), 4, 5] : mode === 1 ? [0, 1, r.int(2, 3), r.int(4, 5)] : [r.int(0, 1), 2, 3, r.int(4, 5)];
        var four = r.shuffle(which).map(function (w) { var c = j[4][w], x = r.int(c[1], c[2]); if (x >= 1000) x = Math.round(x / 100) * 100; return { text: c[0], x: x, real: w === 2 || w === 3 || w === 4 }; });
        function acts(x, l) { return above ? x > l : x < l; }
        function now(l) { return { F: count(four, function (c) { return !c.real && acts(c.x, l); }), M: count(four, function (c) { return c.real && !acts(c.x, l); }) }; }
        var most = Math.max.apply(null, four.map(function (c) { return c.x >= 1000 ? 0 : c.x; })), least = Math.min.apply(null, four.map(function (c) { return c.x; })), moved = r.int(Math.min(least - 1, j[2]), Math.max(most + 1, j[2])), a = now(j[2]), b = now(moved);
        if (j[2] >= 10 && moved < 1) return null;
        return moved !== j[2] && four.every(function (c) { return c.x !== moved && c.x !== j[2]; }) && (a.F !== b.F || a.M !== b.M) && Math.sign(b.F + b.M - a.F - a.M) === change && { four: four, a: a, b: b, moved: moved, says: four.map(function (c) { return acts(c.x, j[2]) ? (c.real ? 0 : 1) : c.real ? 3 : 2; }) };
      });
      var four = it.four, U = j[3], word = above ? 'above' : 'below', far = it.moved - j[2];
      function one(c, i) {
        var ok = it.says[i], acted = ok < 2;
        return pick('case ' + (i + 1), SAYS, SAYS[ok], each(SAYS, function (o, k) { return 'Case ' + (i + 1) + ': ' + ((k < 2) !== acted ? 'compare the reading with the limit. Does the machine act?' : 'is there a reason to act?'); }));
      }
      var b = four.map(one);
      return {
        spec: { machine: j[0], acts: word, limit: j[2], cases: four.map(function (c) { return [c.text, c.x]; }), moved: it.moved },
        stem: [P(j[0]), TABLE(['case', 'what is going on', 'the reading'], four.map(function (c, i) { return [String(i + 1), c.text, minus(c.x) + U]; }))],
        parts: [
          part('What does the machine do, and is that right?', [[b[0], b[1]], [b[2], b[3]]], { show: [TABLE(['case', 'the machine', 'is there a reason?', 'so it is'], four.map(function (c, i) { return [String(i + 1), it.says[i] < 2 ? 'acts' : 'rests', c.real ? 'yes' : 'no', SAYS[it.says[i]]]; }))] }),
          part('The makers move the limit from ' + minus(j[2]) + ' to ' + minus(it.moved) + U + '. The same four cases come again.', [[
            num('false alarms now', it.b.F, [[it.a.F, 'False alarms: that is the number at the old limit. Which readings lie ' + word + ' the new one?'], [it.b.M, 'False alarms: those are the misses. In which cases does the machine act without a reason?'], [count(four, function (c) { return above ? c.x > it.moved : c.x < it.moved; }), 'False alarms: that is how often the machine acts now. How often is it right?']]),
            num('misses now', it.b.M, [[it.a.M, 'Misses: that is the number at the old limit. Which readings lie ' + word + ' the new one?'], [it.b.F, 'Misses: those are the false alarms. In which cases is there a reason, and the machine does nothing?'], [count(four, function (c) { return above ? c.x < it.moved : c.x > it.moved; }), 'Misses: that is how often the machine does nothing now. How often is that right?']])
          ]], { why: 'Mistakes before: ' + (it.a.F + it.a.M) + '. Mistakes now: ' + (it.b.F + it.b.M) + '. With ' + minus(it.moved) + U + ' the machine acts ' + ((above ? far < 0 : far > 0) ? 'sooner than before. That never brings more misses, and never fewer false alarms.' : 'later than before. That never brings more false alarms, and never fewer misses.') })
        ]
      };
    }
  });

  // ---------- question 6: from an odd act back to the reading and the rule ----------
  // [what somebody sees, what the machine has measured (the first one is right), its rule (the first one is right)]. Each of the twelve comes in 15 questions
  var ODD = [
    ['The fan in a bathroom runs, but nobody has had a shower. It is a foggy day, and the window is open.', ['how damp the air is', 'whether somebody has a shower', 'how warm the water is'], ['damp air: run', 'somebody in the shower: run', 'an open window: run']],
    ['At noon a garden lamp shines under a bucket.', ['how much light falls on it', 'what time it is', 'whether somebody is near'], ['hardly any light: switch on', 'after sunset: switch on', 'somebody is near: switch on']],
    ['Somebody puts headphones on a melon, and the music starts.', ['whether something is close', 'whether somebody listens', 'how warm an ear is'], ['something close: play', 'somebody who listens: play', 'something warm: play']],
    ['A kettle with an open lid boils on and on. It does not switch itself off.', ['how much steam reaches it', 'how long it has been on', 'whether the lid is shut'], ['steam at the switch: go off', 'three minutes over: go off', 'the lid shut: go off']],
    ['A bicycle stands on its saddle. Somebody spins the front wheel, and the little computer on it shows 18 km/h.', ['how often the wheel turns', 'how fast the road goes by', 'how hard somebody pedals'], ['one turn: two metres of road', 'one push on a pedal: two metres of road', 'one minute: two metres of road']],
    ['After one minute an oven says, \u201cThe roast is ready.\u201d The probe has slipped out of the meat and lies on the hot tin.', ['how hot the tip of the probe is', 'how soft the meat is', 'how long the meat has been in'], ['the tip at 70 \u00b0C: say \u201cready\u201d', 'one minute over: say \u201cready\u201d', 'the meat soft: say \u201cready\u201d']],
    ['Thunder rolls over a car park, and the alarm of a locked car begins to hoot.', ['whether the car shakes', 'whether somebody opens a door', 'how loud it is outside'], ['the car shakes: hoot', 'a door opens: hoot', 'rain falls: hoot']],
    ['A sports watch is strapped round a roll of paper. It sends out green light, and it shows a pulse of 74.', ['how much light comes back', 'how often a heart beats', 'how warm the skin is'], ['the light gets weaker once: one beat', 'the heart beats once: one beat', 'the arm moves once: one beat']],
    ['The door of a fridge stands open. Somebody presses a small button in the frame, and the light in the fridge goes out.', ['whether the button is pressed', 'whether the door is shut', 'how cold it is inside'], ['button pressed: light off', 'cold enough: light off', 'nobody there: light off']],
    ['A tumble dryer with a single sock in it stops after five minutes, and the sock is still wet.', ['whether wet cloth touches it', 'whether the sock is dry', 'how heavy the sock is'], ['nothing wet touches it: stop', 'the whole sock is dry: stop', 'only one sock is in it: stop']],
    ['A robot cuts the grass. A ball rolls against it, and it turns round and drives away.', ['whether something pushes it', 'where the grass ends', 'how long the grass is'], ['a push at the front: turn round', 'no more grass: turn round', 'a round thing: turn round']],
    ['A machine counts the coins of a shop. Somebody drops in a metal ring, and it counts 50 cents more.', ['how wide and how heavy a piece is', 'what is printed on a piece', 'what a piece is worth'], ['this width and this weight: 50 cents', 'a 50 on the front: 50 cents', 'any piece of metal: 50 cents']]
  ];
  var JUMPS = [[1, 5], [2, 7], [3, 4], [1, 8], [2, 5]];
  kind('A1.3.7', {
    id: 'odd', q: 6, land: 3, form: 'Gostan', tag: 'from an odd act back to the reading', keeps: 'no part is broken', list: range(0, 60),
    make: function (r, item) {
      var a = item % 12, j = JUMPS[Math.floor(item / 12)], three = r.shuffle([a, a + j[0], a + j[1]]).map(function (i) { var o = ODD[i % 12]; return { see: o[0], measured: r.shuffle(o[1]), rules: r.shuffle(o[2]), right: [o[1][0], o[2][0]] }; });
      return {
        spec: { odd: three.map(function (o) { return [o.see, o.measured, o.rules]; }) },
        stem: [P('None of these machines is broken, and none of them has a bug. Each one measures something and follows its rule. Go back from what it does to what it has measured.')],
        parts: three.map(function (o) {
          return part(o.see, [[
            pick('it measures', o.measured, o.right[0], each(o.measured, 'It measures: can a sensor in this machine notice that? And would it be different here?')),
            pick('its rule', o.rules, o.right[1], each(o.rules, 'Its rule: does this rule lead to what somebody sees here?'))
          ]]);
        })
      };
    }
  });

  // ---------- question 7: how long should a gas alarm wait? ----------
  // The smallest n without a false alarm is 2 in 20 questions, 3 in 20 and 4 in 20. In most evenings a number lies exactly on the limit, which is not above it
  var WAITS = [1, 2, 3, 4], STOPS = ['false alarms', 'misses'], WORSE = ['a real leak is noticed later', 'the siren sounds for nothing more often', 'the sensor measures less often'];
  kind('A1.3.7', {
    id: 'wait', q: 7, land: 3, form: 'Why like that?', tag: 'a real case', keeps: 'a wait against false alarms', list: range(0, 60),
    make: function (r, item) {
      var best = item % 3 + 2, limit = r.pick([20, 25, 30, 40]), every = r.pick([2, 5, 10]), N = 16;
      function runs(list) { var out = [], k = 0; list.concat([0]).forEach(function (x) { if (x > limit) k += 1; else { if (k) out.push(k); k = 0; } }); return out; }
      function firstWith(list, n) { var k = 0, i; for (i = 0; i < list.length; i++) { k = list[i] > limit ? k + 1 : 0; if (k === n) return i; } return -1; }
      var it = until(function () {
        var up = function () { return r.int(limit + 2, limit + 30); }, low = function () { return r.int(1, limit - 3); }, day = range(0, N).map(function () { return r.int(0, 9) < 4 ? up() : r.int(0, 6) ? low() : limit; }), R = runs(day);
        var leak = range(0, 8).map(function (i) { return i < 2 ? low() : limit + (i - 1) * r.int(4, 9); }), dip = r.int(0, 2) === 0; if (dip) leak[3] = limit - r.int(2, 5);
        var start = firstWith(leak, 1);
        return Math.max.apply(null, R) === best - 1 && R.length >= 3 && R.length <= 6 && count(R, function (x) { return x >= 2; }) !== R.length && day[0] < limit && day[N - 1] < limit && firstWith(leak, 4) > 0 && { day: day, leak: leak, runs: R, start: start, dip: dip };
      });
      var F = [1, 2, 3].map(function (n) { return count(it.runs, function (x) { return x >= n; }); }), ups = count(it.day, function (x) { return x > limit; });
      return {
        spec: { limit: limit, every: every, evening: it.day, leak: it.leak },
        stem: [
          P('In the kitchen of a hotel a sensor sniffs for gas and gives a number every ' + every + ' seconds. **Above ' + limit + ', n times in a row: a chip shuts off the gas and sounds a siren.** The siren goes on until a number is ' + limit + ' or lower. How large should n be?'),
          TABLE(['when', 'the numbers'], [['an evening without a leak', it.day.join(', ')], ['a real leak', it.leak.join(', ')]])
        ],
        parts: [
          part('The evening without a leak', [
            [seq('false alarms with n = 1, 2 and 3', F, [[[1, 2, 3].map(function (n) { return count(it.runs, function (x) { return x === n; }); }), 'False alarms: with a smaller n, does a longer row count too?'], [[1, 2, 3].map(function (n) { return count(runs(it.day.map(function (x) { return x === limit ? limit + 1 : x; })), function (x) { return x >= n; }); }), 'False alarms: is ' + limit + ' above ' + limit + '?'], [[1, 2, 3].map(function (n) { return n === 1 ? ups : Math.floor(ups / n); }), 'False alarms: the siren goes on while the numbers stay above ' + limit + '. So how often does it start?']])],
            [num('the smallest n without a false alarm', best, [[best - 1, 'The smallest n: does the siren stay silent all evening?'], [best + 1, 'The smallest n: would a smaller one do?']])]
          ], { why: best === 2 ? 'No two numbers above ' + limit + ' stand side by side.' : 'At most ' + (best - 1) + ' numbers above ' + limit + ' stand side by side.' }),
          part('The real leak: how long after the first number above ' + limit + ' does the siren sound?', [[
            seq('seconds with n = 1, 2, 3 and 4', WAITS.map(function (n) { return (firstWith(it.leak, n) - it.start) * every; }), [
              [WAITS.map(function (n) { return n * every; }), 'Seconds: with n = 1, does the chip wait for another number?'], [WAITS.map(function (n) { return firstWith(it.leak, n) - it.start; }), 'Seconds: those are steps from one number to the next. How long does one take?'],
              [WAITS.map(function (n) { return (n - 1) * every; }), 'Seconds: is every number after the first one above ' + limit + '? If not, the count starts again.'], [WAITS.map(function (n) { return (firstWith(it.leak, n) + 1) * every; }), 'Seconds: count from the first number above ' + limit + '.'], [WAITS.map(function (n) { return firstWith(it.leak, n) * every; }), 'Seconds: count from the first number above ' + limit + '.']])
          ]], { why: 'With n = 4 the siren sounds at the number ' + it.leak[firstWith(it.leak, 4)] + ', and the first number above ' + limit + ' is ' + it.leak[it.start] + '.' + (it.dip ? ' One number in between is not above ' + limit + ', so the count starts again.' : '') }),
          part('What such a wait does', [[pick('a wait is meant to prevent', STOPS, STOPS[0], each(STOPS, 'To prevent: which mistake does the chip make when it acts at once?')), pick('its price', WORSE, WORSE[0], each(WORSE, 'Its price: look at part (b).'))]], { why: 'A longer wait brings fewer false alarms, and a real danger gets more time. Somebody has to weigh the two, and has to say who watches in the meantime.' })
        ]
      };
    }
  });
});
