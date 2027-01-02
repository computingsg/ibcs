/* The fresh questions of unit A4.4.1, ethics of machine learning. Only the page of this unit loads this script: see "Fresh questions" in site/README.md.
   This unit prints no program. tools/fresh/a4_0401.py answers each question again in its own way: it sends every thing past the machine one
   by one, tries every number, and reads the sentences with a list of its own. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, seq = K.seq, P = K.P, TABLE = K.TABLE, range = K.range, nf = K.nf, total = K.sum, many = K.many;
  K.listings('A4.4.1', {}, {});

  function until(f) { var tries = 0, x; do { x = f(); tries += 1; if (tries > 60000) throw new Error('no question after 60,000 tries'); } while (!x); return x; }
  function has(a, x) { return a.indexOf(x) >= 0; }
  function uniq(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }); }
  function and(a) { a = a.map(String); return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function capital(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
  function quoted(t) { return '“' + t + '”'; }
  function place(k, item) { return k.order.indexOf(item); }                    // which of the 60 it is for a learner: the kit mixes the list of a kind
  function setOf(label, right, wrong) { var f = seq(label, right, wrong); f.set = true; return f; }   // a row whose order does not count
  var WORD = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];

  // ---------- question 1: the same machine, and more or fewer of what it looks for ----------
  // when: four times, and the word that stands before them. none, half, all: what comes in at the third time. as: what stays at the fourth
  var WATCH = [
    { open: 'One lane of a road is only for cars with two people or more in them. A camera looks at each car in this lane and says “alone” or “not alone”. Whoever gets “alone” has to pay a fine.',
      says: 'alone', more: 'cars', yes: 'driver alone', no: 'not alone', at: 'In', when: ['March', 'April', 'May', 'June'], N: [400, 600, 800, 1200, 2000],
      none: 'no driver is alone', half: 'half of the drivers are alone', all: 'every driver is alone', as: 'As many drivers are alone as' },
    { open: 'A fair gives a prize for the heaviest pumpkin. Some people fill theirs with water. A scanner looks at each pumpkin and says “water” or “no water”. Whoever gets “water” is sent home.',
      says: 'water', more: 'pumpkins', yes: 'with water', no: 'without water', at: 'At', when: ['fair 1', 'fair 2', 'fair 3', 'fair 4'], N: [200, 300, 400],
      none: 'no pumpkin has water in it', half: 'half of the pumpkins have water in them', all: 'every pumpkin has water in it', as: 'As many pumpkins have water in them as' },
    { open: 'A shop takes shoes back if nobody has walked in the street with them. A program looks at photos of each pair and says “worn” or “not worn”. Whoever gets “worn” gets no money back.',
      says: 'worn', more: 'pairs', yes: 'worn', no: 'not worn', at: 'In', when: ['week 1', 'week 2', 'week 3', 'week 4'], N: [300, 400, 500, 600, 800],
      none: 'no pair has been worn', half: 'half of the pairs have been worn', all: 'every pair has been worn', as: 'As many pairs have been worn as' },
    { open: 'Children pay less for the metro. At the gate a camera looks at everybody who comes with a ticket for children, and says “adult” or “child”. Whoever gets “adult” is stopped and has to show a pass.',
      says: 'adult', more: 'people', yes: 'adults', no: 'children', at: 'On', when: ['Monday', 'Tuesday', 'Wednesday', 'Thursday'], N: [300, 500, 800, 1200],
      none: 'no adult is among them', half: 'half of them are adults', all: 'all of them are adults', as: 'As many adults are among them as' },
    { open: 'On a page people sell handbags that they no longer use. Some bags have a false label. A program looks at the photos of each bag and says “false” or “real”. Whoever gets “false” may not sell there again.',
      says: 'false', more: 'bags', yes: 'false label', no: 'real label', at: 'In', when: ['July', 'August', 'September', 'October'], N: [400, 500, 600, 1200],
      none: 'no label is false', half: 'half of the labels are false', all: 'every label is false', as: 'As many labels are false as' },
    { open: 'In a park each dog has to be on a leash. A camera at the gate looks at each dog and says “free” or “on a leash”. The owner of a dog that gets “free” has to pay a fine.',
      says: 'free', more: 'dogs', yes: 'not on a leash', no: 'on a leash', at: 'In', when: ['week 1', 'week 2', 'week 3', 'week 4'], N: [200, 300, 500, 600],
      none: 'every dog is on a leash', half: 'half of the dogs are not on a leash', all: 'not one dog is on a leash', as: 'As many dogs are not on a leash as' }
  ];
  function called(n, x) { return { right: x * 9 / 10, wrong: (n - x) / 10, all: x * 9 / 10 + (n - x) / 10 }; }
  kind('A4.4.1', {
    id: 'rare', q: 1, land: 1, form: 'Predict', tag: 'what comes in', keeps: 'right 9 times in 10', list: range(0, 60),
    make: function (r, item) {
      var s = WATCH[place(this, item) % WATCH.length], third = ['none', 'half', 'all'][item % 3], few = Math.floor(item / 3) % 2;
      var it = until(function () {
        var n = r.pick(s.N), a = 10 * r.int(1, Math.floor(n / 80)), b = 10 * r.int(Math.ceil(n / 50), Math.floor(n / 12.5)), x = few ? [b, a] : [a, b];
        var c = x.map(function (v) { return called(n, v); }), ten = c.map(function (v) { return 10 * v.wrong / v.all; }), near = ten.map(Math.round);
        if (b === n / 2 || near[0] === near[1] || ten.some(function (v, i) { return Math.abs(v - near[i]) > 0.3 || near[i] < 1; })) return null;
        return { n: n, x: x, c: c, ten: ten, near: near };
      });
      var n = it.n, x = it.x, c = it.c, W = s.when, word = quoted(s.says), big = 10 * n, then = { none: 0, half: n / 2, all: n }[third], t3 = called(n, then), last = called(big, x[few ? 1 : 0]), F = few ? 1 : 0;
      function counts(i) {
        var L = W[i] + ', ', v = c[i];
        return [
          num(W[i] + ': rightly', v.right, [[x[i], L + 'rightly: that is how many there are. It is right with 9 of every 10 of them.'], [n * 9 / 10, L + 'rightly: it is right so often in all. Here only those count that get the word ' + word + '.']]),
          num(W[i] + ': wrongly', v.wrong, [[x[i] / 10, L + 'wrongly: these should get ' + word + ', and do not. Look at the other sort.'], [n / 10, L + 'wrongly: it is wrong so often in all. How many of these get ' + word + '?']]),
          num(W[i] + ': in all', v.all, [[x[i], L + 'in all: so many there are. How many get the word?'], [v.right, L + 'in all: those who get it wrongly get it, too.']])
        ];
      }
      function share(i) {
        var L = W[i] + ': ', right = it.near[i], one = Math.round(it.ten[i] * 10) / 10;
        return num(W[i], right, [[one, L + 'yes, and now the nearest whole number.'], [1, L + 'it is wrong with 1 of every 10 that it looks at. Now look only at those that get ' + word + '.'], [10 - right, L + 'so many get it rightly.']]);
      }
      return {
        spec: { all: n, real: x, third: third, tenfold: big, like: F, says: s.says },
        stem: [
          P(s.open),
          P('It is right **9 times in 10**, with both sorts. So many came in:'),
          TABLE(['', s.more, s.yes, s.no], W.slice(0, 2).map(function (w, i) { return [w, nf(n), nf(x[i]), nf(n - x[i])]; }))
        ],
        parts: [
          part('How many get ' + word + ' rightly, how many wrongly, and how many in all? One mark for each line of the table.', [counts(0), counts(1)], {
            show: [TABLE(['', 'rightly', 'wrongly', 'in all'], c.map(function (v, i) { return [W[i], '9 of every 10 of ' + nf(x[i]) + ': ' + nf(v.right), '1 of every 10 of ' + nf(n - x[i]) + ': ' + nf(v.wrong), nf(v.all)]; }))]
          }),
          part('Of every ten that get ' + word + ', about how many get it wrongly? Give whole numbers.', [[share(0), share(1)]], {
            why: c.map(function (v, i) { return W[i] + ': ' + nf(v.wrong) + ' ÷ ' + nf(v.all) + ' × 10 is about ' + (Math.round(it.ten[i] * 10) / 10) + '.'; }).join(' ')
          }),
          part(s.at + ' ' + W[2] + ' there are ' + nf(n) + ' ' + s.more + ' again, and ' + s[third] + '. How many get ' + word + ', and of every ten of these how many get it wrongly?', [[
            num('get ' + word, t3.all, [[0, 'Get ' + word + ': is it right each time?'], [then || null, 'Get ' + word + ': so many should. With how many of them is it right?'], third === 'half' ? [n * 0.45, 'Get ' + word + ': and the other half?'] : null].filter(function (t) { return t && t[0] !== null; })),
            num('of every ten, wrongly', 10 * t3.wrong / t3.all, [third === 'half' ? null : [1, 'Of every ten: who gets ' + word + ' this time? Is one of the two sorts missing?'], [third === 'none' ? 0 : 10, 'Of every ten: which sort are they?'], third === 'half' ? [5, 'Of every ten: half of all that come in. And how many of those that get ' + word + '?'] : null].filter(Boolean))
          ]], { why: { none: 'Each ' + word + ' is a mistake, because there is nothing to find.', half: nf(n * 0.45) + ' rightly and ' + nf(n * 0.05) + ' wrongly. With as many of one sort as of the other, it is right with nine of every ten that get ' + word + '. With fewer to find, it is right with fewer.', all: 'Nobody can get ' + word + ' wrongly this time.' }[third] }),
          part(s.at + ' ' + W[3] + ' ten times as many come in, ' + nf(big) + ' ' + s.more + '. ' + s.as + ' ' + s.at.toLowerCase() + ' ' + W[F] + '. How many get ' + word + ' rightly, and how many wrongly?', [[
            num('rightly', last.right, [[10 * last.right, 'Rightly: ten times as many come in. But how many of them are of the sort that it looks for?'], [x[F], 'Rightly: it does not find all of them.']]),
            num('wrongly', last.wrong, [[c[F].wrong, 'Wrongly: that is the number of ' + W[F] + '.'], [10 * c[F].wrong, 'Wrongly: of ' + nf(big) + ', how many are of the other sort this time?'], [big / 10, 'Wrongly: first take away those that are of the sort that it looks for.']])
          ]], { why: 'Just as many are found, and far more get ' + word + ' wrongly. So before you believe “right 9 times in 10”, ask how common the thing is.' })
        ]
      };
    }
  });

  // ---------- question 2: who is hurt by which mistake ----------
  // x and y: what it says. Mistake A says x where y is true, mistake B says y where x is true. is: x and y as a sentence. A, B, R: what people live through, R without a mistake
  var TWO = [
    { open: 'Above a lake a camera says each winter morning whether the ice is “thin” or “thick”. After “thin” nobody may go on the ice.', it: 'the camera', x: 'thin', y: 'thick', is: ['the ice is thin', 'the ice is thick'],
      once: ['In one winter it looks at the ice on ', ' mornings. On ', ' of them the ice is thin.'], n: [80, 90, 100, 120], few: [4, 12],
      A: ['The lake is empty all day. The ice would have held a lorry.', 'A class has to stay at school. The ice on the lake is half a metre thick.'],
      B: ['A man goes out on the ice as he is allowed to, and it breaks under him.', 'Two skaters start at nine. At five past nine they fall into the water.'],
      R: ['Nobody is on the ice. At noon it breaks by itself.', 'The lake is full of skaters all day, and the ice holds.'] },
    { open: 'Before a roller coaster starts, a camera says of each belt whether it is “open” or “closed”. After “open” the train waits, and a helper looks at the belt.', it: 'the camera', x: 'open', y: 'closed', is: ['the belt is open', 'the belt is closed'],
      once: ['In one day it looks at ', ' belts. ', ' of them are open.'], n: [400, 600, 800, 900], few: [3, 12],
      A: ['The train waits. The helper comes to seat 4 and finds the belt closed.', 'Thirty people wait for ten minutes, because of a belt that was closed all the time.'],
      B: ['The train starts. In the first bend a girl sees that her belt is open, and holds on to her father.', 'A man rides through the loop with an open belt.'],
      R: ['The train waits. The helper closes the belt at seat 9.', 'The train starts at once. All the way each belt is closed.'] },
    { open: 'Beside a mountain road a sensor listens day and night. At each noise it says “stones” or “wind”. After “stones” the road is closed for an hour.', it: 'the sensor', x: 'stones', y: 'wind', is: ['stones have fallen on the road', 'it was the wind'],
      once: ['In one month it hears ', ' noises. ', ' of them are stones that fall on the road.'], n: [60, 90, 120, 150], few: [3, 11],
      A: ['The road is closed, and two nurses come late to work. No stone lies on it.', 'A bus waits for an hour because of the wind.'],
      B: ['The road stays open, and a van drives into a stone.', 'A woman on a motorbike rides round the bend. There lies a rock that nobody has told her about.'],
      R: ['The road is closed, and workers take six stones away.', 'The road stays open. It was a windy night, and no stone has fallen.'] },
    { open: 'At night a camera in a car looks at the side of the road. When it sees a dark shape, it says “deer” or “bush”. After “deer” the car brakes by itself.', it: 'the camera', x: 'deer', y: 'bush', is: ['it is a deer', 'it is a bush'],
      once: ['In one winter it sees ', ' dark shapes. ', ' of them are deer.'], n: [200, 300, 500, 700], few: [4, 18],
      A: ['The car brakes hard beside a bush, and hot coffee runs over the driver’s legs.', 'A car brakes for a bush. The driver behind it cannot stop in time.'],
      B: ['The car goes on at full speed, and a deer runs into its door.', 'The driver pulls the wheel round at the last moment. The car has not braked for the deer.'],
      R: ['The car brakes, and a deer walks across the road.', 'The car drives past a bush and does not brake.'] },
    { open: 'An app looks at photos of mushrooms and says of each whether it is “poisonous” or “good to eat”. In this story people do what the app says. In real life nobody should.', it: 'the app', x: 'poisonous', y: 'good to eat', is: ['the mushroom is poisonous', 'the mushroom is good to eat'],
      once: ['On one Sunday it looks at ', ' mushrooms. ', ' of them are poisonous.'], n: [150, 250, 400, 600], few: [6, 22],
      A: ['A cook throws a whole basket away. Every mushroom in it was good.', 'A family leaves the best mushrooms of the wood where they are, and goes home hungry.'],
      B: ['After supper three people are brought to hospital.', 'A man eats mushroom soup and is ill for a week.'],
      R: ['A woman does not take a mushroom. One bite of it would have made her ill.', 'Two friends fry their mushrooms and sleep well.'] },
    { open: 'In a fish factory a camera looks at each piece of fish and says “bone” or “clean”. After “bone” the piece goes into the food for cats.', it: 'the camera', x: 'bone', y: 'clean', is: ['there is a bone in the piece', 'the piece is clean'],
      once: ['In one hour it looks at ', ' pieces. ', ' of them have a bone in them.'], n: [500, 800, 900, 1500], few: [5, 30],
      A: ['A piece without one bone goes into the food for cats.', 'The factory sells less today. Good, clean pieces have gone to the cats.'],
      B: ['At lunch a boy gets a bone in his throat. He bought the fish from this factory.', 'A cook finds a bone in a piece that the factory has sold to her.'],
      R: ['A piece with two bones goes into the food for cats.', 'A guest eats the fish of this factory and finds no bone.'] },
    { open: 'Where a road crosses the railway, a camera says before each train “car on the rails” or “free”. After “car on the rails” the train stops.', it: 'the camera', x: 'car on the rails', y: 'free', is: ['a car stands on the rails', 'the rails are free'],
      once: ['In one month it looks at the rails before ', ' trains. ', ' times a car stands there.'], n: [300, 450, 700, 900], few: [2, 9],
      A: ['Four hundred people sit in a train that waits. Nothing is on the rails.', 'A train stops for a plastic bag. Many passengers come home late.'],
      B: ['A train does not stop, and hits a car on the rails.', 'A woman leaps out of her car on the rails. The train comes at full speed.'],
      R: ['A train stops, and a tractor pulls a car off the rails.', 'A train goes by at full speed. The rails are free.'] },
    { open: 'The door of a large freezer for ice cream locks itself in the evening. Before that a sensor says “somebody inside” or “empty”. After “somebody inside” the door stays open.', it: 'the sensor', x: 'somebody inside', y: 'empty', is: ['somebody is inside', 'nobody is inside'],
      once: ['In one year the door is to be locked on ', ' evenings. On ', ' of them somebody is still inside.'], n: [200, 250, 300, 350], few: [2, 9],
      A: ['The door stays open all night for nobody, and the ice cream melts.', 'A guard has to drive to the freezer at night, because its door is open. Nobody was inside.'],
      B: ['The door locks itself. A worker has to walk up and down in the cold until the morning.', 'A driver looks for the last box. Behind him the door locks itself.'],
      R: ['The door stays open, and a little later a worker comes out.', 'The door locks itself. Everybody has gone home.'] }
  ];
  var SORTS = ['mistake A', 'mistake B', 'no mistake'], MIX = [[2, 1, 1], [1, 2, 1], [1, 1, 2], [2, 2, 0]];
  kind('A4.4.1', {
    id: 'hurt', q: 2, land: 1, form: 'Why like that?', tag: 'which of the two mistakes', keeps: 'one machine, and people who do what it says', list: range(0, 60),
    make: function (r, item) {
      var s = TWO[place(this, item) % TWO.length], mix = MIX[item % 4], careful = Math.floor(item / 4) % 2 === 0, no = Math.floor(item / 8) % 2 === 0;
      var n = r.pick(s.n), x = r.int(s.few[0], s.few[1]), X = quoted(s.x), Y = quoted(s.y), It = capital(s.it);
      var rows = until(function () {
        var a = r.shuffle(r.sample(s.A, mix[0]).map(function (t) { return [t, 0]; }).concat(r.sample(s.B, mix[1]).map(function (t) { return [t, 1]; }), r.sample(s.R, mix[2]).map(function (t) { return [t, 2]; })));
        return a[0][1] === a[1][1] && a[2][1] === a[3][1] ? null : a;
      });
      function which(i) {
        var right = rows[i][1], L = (i + 1) + ': ';
        return pick(String(i + 1), SORTS, SORTS[right], SORTS.map(function (o, k) {
          return k === right ? null : [o, L + (k === 2 ? 'what has ' + s.it + ' said, and was it so?' : 'what do people do here? So what has ' + s.it + ' said? And what was true?')];
        }));
      }
      var right = no ? n - x : x, a = no ? 0 : n - x, b = no ? x : 0, said = no ? Y : X;
      return {
        spec: { says: [s.x, s.y], rows: rows.map(function (v) { return v[0]; }), more: careful ? 'careful' : 'eager', box: no ? s.y : s.x, n: n, few: x },
        stem: [
          P(s.open),
          P('There are two mistakes. **Mistake A:** it says ' + X + ', and ' + s.is[1] + '. **Mistake B:** it says ' + Y + ', and ' + s.is[0] + '.'),
          TABLE(['', 'what people tell'], rows.map(function (v, i) { return [String(i + 1), v[0]]; }), 'Four days')
        ],
        parts: [
          part('Which mistake has ' + s.it + ' made on each of these days, if any? One mark for 1 and 2, one for 3 and 4.', [[which(0), which(1)], [which(2), which(3)]], {
            show: [TABLE(['', 'it said', 'so it was'], rows.map(function (v, i) { return [String(i + 1), v[1] === 0 ? X : v[1] === 1 ? Y : has([s.R[0]], v[0]) ? X : Y, SORTS[v[1]]]; }))]
          }),
          part(careful ? 'The makers change it. From now on it says ' + X + ' only when it is very sure. Which mistake becomes rarer, and which more common?' : 'The makers change it. From now on it says ' + X + ' even when it is not very sure. Which mistake becomes rarer, and which more common?', [[
            pick('rarer', SORTS.slice(0, 2), careful ? 'mistake A' : 'mistake B', [[careful ? 'mistake B' : 'mistake A', 'Rarer: does it say ' + X + ' more often now, or less often? In which mistake does it say ' + X + '?']]),
            pick('more common', SORTS.slice(0, 2), careful ? 'mistake B' : 'mistake A', [[careful ? 'mistake A' : 'mistake B', 'More common: does it say ' + Y + ' more often now, or less often? In which mistake does it say ' + Y + '?']])
          ]], { why: 'It says ' + X + (careful ? ' less often now. So it says it wrongly less often, and it misses more.' : ' more often now. So it misses less, and it says it wrongly more often.') + ' Somebody has to choose which people are hurt less.' }),
          part(s.once[0] + nf(n) + s.once[1] + x + s.once[2] + ' Somebody sells a box that says ' + said + ' every time. How often would it have been right, and how often would it have made each mistake?', [[
            num('right', right, [[n, 'Right: is there nothing else among the ' + nf(n) + '?'], [n - right, 'Right: what does the box say every time? How often is that so?']]),
            num('mistake A', a, [[b, 'Mistake A: in this mistake it says ' + X + '. Does the box ever say that?'], [n, 'Mistake A: is it wrong every time?']]),
            num('mistake B', b, [[a, 'Mistake B: in this mistake it says ' + Y + '. Does the box ever say that?'], [n, 'Mistake B: is it wrong every time?']])
          ]], { why: no ? 'It is right ' + nf(right) + ' times in ' + nf(n) + ', and it misses each of the ' + x + ' that matter. Being right often is not enough.' : 'It misses nothing, and it gives a false alarm ' + nf(n - x) + ' times. A box that says the same every time tells you nothing.' })
        ]
      };
    }
  });

  // ---------- question 4: a bare number, or a reason ----------
  // lines: what the program looks at, and the points for each one: [least, most]. The last line takes points away. more: the line of which one can do more
  var ASKS = [
    { open: 'A harbour has one free place for a small boat.', lines: ['years on the list', 'mornings of help', 'people in the boat', 'bills paid late'], n: [[3, 9], [2, 9], [2, 6], [1, 4]], more: 1 },
    { open: 'A town has one free stall at its flower market.', lines: ['years at other markets', 'kinds of flowers', 'days of help', 'market days missed'], n: [[2, 8], [3, 9], [2, 9], [1, 4]], more: 2 },
    { open: 'A workshop gives away a bicycle that it has repaired.', lines: ['hours of help', 'kilometres to school', 'weeks on the list', 'bicycles already got'], n: [[2, 9], [3, 9], [2, 8], [1, 3]], more: 0 },
    { open: 'A library lends its microscope for a month.', lines: ['weeks on the list', 'evenings of the course', 'people who want to use it', 'things brought back late'], n: [[2, 8], [2, 9], [2, 7], [1, 4]], more: 1 },
    { open: 'A hall gives its stage to one group for an evening.', lines: ['people in the group', 'weeks on the list', 'evenings of help', 'evenings left untidy'], n: [[4, 9], [2, 8], [2, 9], [1, 4]], more: 2 }
  ];
  function signed(n) { return n < 0 ? nf(n) : '+' + nf(n); }
  kind('A4.4.1', {
    id: 'why', q: 4, land: 2, form: 'Compare', tag: 'what it says when you ask why', keeps: 'one no, and two answers', list: range(0, 60),
    make: function (r, item) {
      var s = ASKS[place(this, item) % ASKS.length], yes = item % 2 === 0, first = Math.floor(item / 2) % 2, against = has([7, 21, 35, 49, 53], item), bad = Math.floor(item / 4) % 4;
      var it = until(function () {
        var has1 = s.n.map(function (v) { return r.int(v[0], v[1]); }), each = [r.int(2, 5), r.int(2, 5), r.int(2, 5), -r.int(2, 5)], real = has1.slice(), L = 5 * r.int(6, 14);
        real[bad] = r.int(s.n[bad][0], s.n[bad][1]);
        var sum = function (a) { return total(a.map(function (v, i) { return v * each[i]; })); }, was = sum(has1), now = sum(real);
        if (real[bad] === has1[bad] || was >= L || (now > was) === against || (now >= L) !== yes || now === L || L - was > 25) return null;
        var m = s.more, rest = L - (now - real[m] * each[m]);
        if (rest % each[m] || rest / each[m] < 2 || rest / each[m] > 15 || rest / each[m] === real[m]) return null;
        // somebody else, whose facts are right: one line is not counted as in the first answer
        var other = s.n.map(function (v) { return r.int(v[0], v[1]); }), odd = r.int(0, 3), pts = other.map(function (v, i) { return v * (each[i] + (i === odd ? r.pick(each[i] < 0 ? [-1, 1] : each[i] > 2 ? [-1, 1] : [1]) : 0)); });
        if (each[odd] === -2 && pts[odd] === -other[odd]) return null;
        if (other.some(function (v, i) { return v === has1[i]; }) || total(pts) < L) return null;
        return { has: has1, each: each, real: real, L: L, was: was, now: now, from: rest / each[m], other: other, pts: pts, odd: odd };
      });
      var sure = r.int(81, 97), lab = s.lines, m = s.more, A = 'answer ' + (first + 1), B = 'answer ' + (2 - first), bare = quoted('No. I am ' + sure + '% sure.');
      return {
        spec: { lines: lab, has: it.has, points: it.has.map(function (v, i) { return v * it.each[i]; }), papers: it.real, yes: it.L, more: lab[m], other: it.other, otherPoints: it.pts, bare: 2 - first },
        stem: [
          P(s.open + ' Many people want it. A program gives points, and from **' + it.L + ' points** on it says yes. To you it says no, and you ask: “Why me?” Two versions of the program answer.'),
          P([bare, quoted('No. You have ' + it.was + ' points, and here are the lines.')].map(function (x, i, a) { return '**Answer ' + (i + 1) + ':** ' + a[first ? i : 1 - i]; }).join(' ')),
          TABLE(['', 'it says', 'points', 'your papers say'], lab.map(function (l, i) { return [l, String(it.has[i]), signed(it.has[i] * it.each[i]), String(it.real[i])]; }), 'The lines of answer ' + (first + 1)),
          TABLE(['', 'it says', 'points'], lab.map(function (l, i) { return [l, String(it.other[i]), signed(it.pts[i])]; }), 'What the same program writes to somebody else, who gets a yes')
        ],
        parts: [
          part('Which answer can you check, and in which line is it wrong? Your papers are right.', [[
            pick('you can check', ['answer 1', 'answer 2'], A, [[B, 'You can check: to be sure is no reason. Which of your papers could you lay beside this answer?']]),
            pick('the wrong line', lab, lab[bad], lab.map(function (l, i) { return i === bad ? null : [l, 'The wrong line: compare this line with your papers.']; }))
          ]], { why: 'A number such as ' + sure + '% names nothing that you could look up. ' + capital(lab[bad]) + ': it says ' + it.has[bad] + ', and your papers say ' + it.real[bad] + '.' }),
          part('Within a line each one counts the same. How many points do you have with the right number, and what does the program have to say now?', [[
            num('points', it.now, [[it.was, 'Points: that is the old sum.'], [it.was + it.real[bad] - it.has[bad], 'Points: how many points does each one give in this line?'], [it.was - (it.now - it.was), 'Points: more points than before, or fewer?']]),
            pick('the program', ['yes', 'no'], yes ? 'yes' : 'no', [[yes ? 'no' : 'yes', 'The program: compare your new sum with ' + it.L + '.']])
          ]], { why: capital(lab[bad]) + ': ' + signed(it.has[bad] * it.each[bad]) + ' ÷ ' + it.has[bad] + ' = ' + signed(it.each[bad]) + ' for each. ' + it.real[bad] + ' × ' + (it.each[bad] < 0 ? '(' + nf(it.each[bad]) + ')' : it.each[bad]) + ' = ' + nf(it.real[bad] * it.each[bad]) + ', and in all ' + it.now + '.' + (against ? ' This time the mistake was good for you. Whoever checks a reason may find that, too.' : '') }),
          part('A reason also shows what you can change. Take the numbers of your papers, and leave the other lines as they are. What is the smallest number of ' + lab[m] + ' that gives a yes?', [[
            num(lab[m], it.from, [[it.from - 1, capital(lab[m]) + ': how many points would that be in all?'], [it.from + 1, capital(lab[m]) + ': would one less not do as well?'], [Math.abs(it.from - it.real[m]), capital(lab[m]) + ': that is the difference. How many are there in all?'], [it.each[m] * it.from, capital(lab[m]) + ': those are points. How many points does each one give?']])
          ]], { why: 'The other lines give ' + nf(it.now - it.real[m] * it.each[m]) + ' points. ' + nf(it.L - it.now + it.real[m] * it.each[m]) + ' are missing, and each one gives ' + it.each[m] + '.' }),
          part('And a reason shows whether all are treated alike. In which line does the program count differently for the other person?', [[
            pick('the line', lab, lab[it.odd], lab.map(function (l, i) { return i === it.odd ? null : [l, 'The line: divide the points by the number, in both tables. Is it the same?']; }))
          ]], { why: capital(lab[it.odd]) + ': each one gives ' + signed(it.pts[it.odd] / it.other[it.odd]) + ' there, and ' + signed(it.each[it.odd]) + ' for you. Without the lines nobody could see that.' })
        ]
      };
    }
  });

  // ---------- question 5: a program far from where it learned ----------
  // three words that it can say, and kinds that come here and that it does not know
  // The stroke in a word is a place where the table may break it on a narrow phone
  var FAR = [
    { open: 'A team in Vienna has taught a program to name the instrument in a recording. Now a radio station in Singapore uses it for its old recordings.', one: 'recording', more: 'recordings', here: 'at this station', words: ['vio|lin', 'flute', 'piano', 'harp', 'trum|pet'], others: ['erhu', 'sitar', 'tabla', 'ang|klung'] },
    { open: 'A firm in Madrid has taught a program to name the fruit that lies on the scales. Now a fruit shop in Singapore uses it.', one: 'bag', more: 'bags of fruit', here: 'in this shop', words: ['apple', 'pear', 'plum', 'cher|ry', 'grape'], others: ['ram|butan', 'lon|gan', 'du|rian', 'chiku'] },
    { open: 'A program in Paris learned which language somebody speaks on the telephone. Now a hotel in Singapore uses it, so that each call goes to somebody who speaks the language.', one: 'call', more: 'calls', here: 'in this hotel', words: ['Eng|lish', 'French', 'Span|ish', 'Ger|man', 'Ital|ian'], others: ['Tamil', 'Malay', 'Hok|kien', 'Taga|log'] },
    { open: 'A newspaper in London has taught a program to name the sport in a photo. Now a school in Singapore uses it for the photos of its sports days.', one: 'photo', more: 'photos', here: 'at this school', words: ['foot|ball', 'ten|nis', 'rugby', 'hock|ey', 'crick|et'], others: ['silat', 'cap|teh', 'floor|ball', 'kabad|di'] },
    { open: 'A firm in Chicago has taught a program to name the festival in a family photo. Now a library in Singapore uses it for its collection.', one: 'photo', more: 'photos', here: 'in this library', words: ['Christ|mas', 'Easter', 'Hallow|een', 'Thanks|giving'], others: ['Deepa|vali', 'Vesak Day', 'Hari Raya', 'Qing Ming'] },
    { open: 'A film school in Rome has taught a program to name the dance in a film. Now an arts centre in Singapore uses it for its old films.', one: 'film', more: 'films', here: 'in this centre', words: ['waltz', 'tango', 'ballet', 'fla|menco'], others: ['joget', 'bhan|gra', 'zapin', 'kathak'] }
  ];
  kind('A4.4.1', {
    id: 'learned', q: 5, land: 2, form: 'Gostan', tag: 'where the program learned', keeps: 'right 95 times in 100 with what it knows', list: range(0, 60),
    make: function (r, item) {
      var s = FAR[place(this, item) % FAR.length], A = r.sample(s.words, 3).concat(r.sample(s.others, 2)), soft = A.map(function (x) { return x.replace('|', '\u00ad'); }), names = A.map(function (x) { return x.replace('|', ''); }), W = names.slice(0, 3), U = names.slice(3), truth = item % 3, ask = Math.floor(item / 3) % 3;
      var it = until(function () {
        var know = [0, 1, 2].map(function (i) { var n = 20 * r.int(1, 4), miss = n / 20, a = r.int(0, miss), row = [0, 0, 0], o = [0, 1, 2].filter(function (j) { return j !== i; }); row[i] = n - miss; row[o[0]] = a; row[o[1]] = miss - a; return row; });
        var u = [20 * r.int(1, 3), r.int(6, 38)], off = u.map(function (n) { var main = r.int(0, 2), a = r.int(Math.ceil(n * 0.5), n), b = r.int(0, n - a), row = [0, 0, 0], o = [0, 1, 2].filter(function (j) { return j !== main; }); row[main] = a; row[o[0]] = b; row[o[1]] = n - a - b; return row; });
        var rows = know.concat(off), col = [0, 1, 2].map(function (j) { return total(rows.map(function (x) { return x[j]; })); }), sizes = rows.map(total);
        if (uniq(sizes).length < 5 || col[ask] - rows[ask][ask] < 8 || rows[ask][ask] / col[ask] > 0.85) return null;
        return { rows: rows, col: col, sizes: sizes, u: u };
      });
      var right = it.rows[0][0] + it.rows[1][1] + it.rows[2][2], known = total(it.sizes.slice(0, 3)), all = total(it.sizes), w = W[ask], plus = it.u[0] * 0.95, kinds = W.concat(U), none = it.u[0] + it.u[1], under = 10 * Math.ceil((100 * right / all + 3) / 10);
      var TRUE = [
        'Right fewer than ' + under + ' times in 100, ' + s.here + '.',
        'Right 95 times in 100, with ' + and(W) + '.',
        'Wrong every time with ' + U[0] + ' and ' + U[1] + '.'
      ];
      var FALSE = r.sample([
        ['Right 95 times in 100, ' + s.here + '.', 'Of all ' + s.more + ' of this week, how many did it name rightly?'],
        ['Right 95 times in 100, with ' + and([W[0], W[1], U[0]]) + '.', 'Look at each of the three rows: how often was it right there?'],
        ['When it says ' + quoted(w) + ', it is right 95 times in 100.', 'Go down the column ' + quoted(w) + '. How many of these are right?'],
        ['Right every second time with ' + U[0] + '.', 'Go along the row ' + U[0] + '. Can it say this word?'],
        ['Right every time with ' + w + '.', 'Go along the row ' + w + '.']
      ], 3);
      var lines = r.shuffle([[TRUE[truth], null]].concat(FALSE)), OPT = ['line 1', 'line 2', 'line 3', 'line 4'], at = lines.findIndex ? lines.findIndex(function (x) { return !x[1]; }) : lines.map(function (x) { return !x[1]; }).indexOf(true);
      var can = r.shuffle(W.concat([U[r.int(0, 1)]])), never = can.filter(function (x) { return has(U, x); })[0];
      return {
        spec: { words: W, kinds: kinds, rows: it.rows, ask: w, can: can, lines: lines.map(function (x) { return x[0]; }), more: U[0] },
        stem: [
          P(s.open + ' It can say only three words: ' + and(W.map(quoted)) + '. With these three kinds it is right 95 times in 100, here too.'),
          TABLE(['what it was', 'how many'].concat(soft.slice(0, 3).map(function (x) { return 'it said ' + quoted(x); })), it.rows.map(function (row, i) { return [soft[i], String(it.sizes[i])].concat(row.map(String)); }), 'One week ' + s.here),
          TABLE(['line', 'what could stand on its box'], lines.map(function (x, i) { return [String(i + 1), x[0]]; }))
        ],
        parts: [
          part('Go backwards. It has said ' + quoted(w) + ': how many times in this week, and how many of these were something else?', [[
            num('times ' + quoted(w), it.col[ask], [[it.sizes[ask], 'Times: that is the row. So often it was ' + w + '. How often did it say so?'], [it.rows[ask][ask], 'Times: it has said the word for other things, too.']]),
            num('something else', it.col[ask] - it.rows[ask][ask], [[it.rows[ask][ask], 'Something else: so many were ' + w + '.'], [it.sizes[ask] - it.rows[ask][ask], 'Something else: that is the row. So often it was ' + w + ', and it said another word.']])
          ]], { why: 'The column ' + quoted(w) + ': ' + it.rows.map(function (x) { return x[ask]; }).join(' + ') + ' = ' + it.col[ask] + '. Only ' + it.rows[ask][ask] + ' of these were ' + w + '.' }),
          part('Which of these words can it never say? And for how many ' + s.more + ' of this week did it have no word?', [[
            pick('it can never say', can, never, can.map(function (x) { return x === never ? null : [x, 'It can never say: look at the heads of the table.']; })),
            num('no word for', none, [[it.u[0], 'No word for: there is one more kind that it has never met.'], [it.u[1], 'No word for: there is one more kind that it has never met.'], [all - right, 'No word for: that is how often it was wrong. Some of these are kinds that it knows.']])
          ]], { why: 'It has never met ' + U[0] + ' or ' + U[1] + ', and it cannot say “I do not know”. So it says the word that seems nearest.' }),
          part('How often was it right in this week, and how many ' + s.more + ' came in?', [[
            num('right', right, [[known, 'Right: it is not right each time with the kinds that it knows.'], [all, 'Right: that is how many came in.']]),
            num('came in', all, [[known, 'Came in: the kinds that it does not know came in, too.']])
          ]], { why: it.rows[0][0] + ' + ' + it.rows[1][1] + ' + ' + it.rows[2][2] + ' = ' + right + ', of ' + all + '. That is about ' + Math.round(100 * right / all) + ' of every 100, and not 95.' }),
          part('Only one of the four lines for the box is true. Which one?', [[
            pick('true is', OPT, OPT[at], lines.map(function (x, i) { return x[1] ? [OPT[i], capital(OPT[i]) + ': ' + x[1].charAt(0).toLowerCase() + x[1].slice(1)] : null; }))
          ]], { why: 'An honest line says with which kinds, or where, it was tested.' }),
          part('Somebody teaches it ' + U[0] + ' as well. It is then right with 95 of every 100 of these, too, and everything else stays as it was. How often would it have been right in this week?', [[
            num('right', right + plus, [[right + it.u[0], 'Right: it will not be right with each of them.'], [plus, 'Right: that is what comes on top.'], [right, 'Right: now it has a word for ' + U[0] + '.']])
          ]], { why: '95 of every 100 of ' + it.u[0] + ' are ' + plus + '. ' + right + ' + ' + plus + ' = ' + (right + plus) + '. Examples of what comes in here help more than any number on the box.' })
        ]
      };
    }
  });

  // ---------- question 7: a score, and a column that nobody should be judged by ----------
  // group: the column, its two words and how the rule speaks of the first. two: two more columns, each with two words
  var HIRES = [
    { open: 'A firm lends large tents for parties.', back: 'a tent', group: ['home', 'island', 'mainland', 'lives on the island'], not: 'do not', two: [['pays by', 'card', 'app'], ['asks by', 'phone', 'mail']] },
    { open: 'A firm lends popcorn machines.', back: 'a machine', group: ['home', 'hill', 'valley', 'lives on the hill'], not: 'do not', two: [['fetches it by', 'van', 'bicycle'], ['asks by', 'chat', 'phone']] },
    { open: 'A firm lends chocolate fountains.', back: 'a fountain', group: ['born in', 'winter', 'summer', 'was born in winter'], not: 'were not', two: [['pays by', 'app', 'card'], ['comes', 'before noon', 'after noon']] },
    { open: 'A firm lends ladders.', back: 'a ladder', group: ['works', 'at night', 'by day', 'works at night'], not: 'do not', two: [['comes', 'before noon', 'after noon'], ['pays by', 'phone', 'card']] }
  ];
  var RULES = [[2, 4, 6], [1, 2, 3], [2, 4, 8], [3, 6, 9], [1, 3, 4], [2, 2, 6], [1, 2, 4], [3, 3, 9]];   // points for each time late, points for the group, and from how many one has to pay
  function said(c) { return c[0] + ' ' + c[1]; }
  kind('A4.4.1', {
    id: 'column', q: 7, land: 3, form: 'Can or not?', tag: 'which column counts', keeps: 'a score that people believe', list: range(0, 60),
    make: function (r, item) {
      var s = HIRES[place(this, item) % HIRES.length], rule = RULES[Math.floor(item / 2) % RULES.length], tells = item % 2, all8 = Math.floor(item / 4) % 2 === 0, g = s.group;
      var it = until(function () {
        var inside = r.shuffle([1, 1, 1, 1, 0, 0, 0, 0]), late = inside.map(function () { return r.int(0, 4); }), slip = all8 ? -1 : r.int(0, 7);
        var tied = inside.map(function (v, i) { return i === slip ? 1 - v : v; }), loose = inside.map(function () { return r.int(0, 1); }), fits = total(loose.map(function (v, i) { return v === inside[i] ? 1 : 0; }));
        if (fits < 3 || fits > 5 || has([0, 8], total(loose))) return null;
        var score = late.map(function (v, i) { return v * rule[0] + inside[i] * rule[1]; }), pay = range(0, 8).filter(function (i) { return score[i] >= rule[2]; }), fair = pay.filter(function (i) { return late[i] * rule[0] >= rule[2]; });
        if (pay.length < 3 || pay.length > 6 || !fair.length || fair.length === pay.length) return null;
        // two customers who are alike but for the group, and two with one high score that comes from different things
        var twins = [], equal = [];
        range(0, 8).forEach(function (i) { range(0, 8).forEach(function (j) {
          if (inside[i] && !inside[j] && late[i] === late[j] && late[i] > 0 && score[i] >= rule[2] && score[j] < rule[2]) twins.push([i, j]);
          if (inside[i] && !inside[j] && score[i] === score[j] && score[i] >= rule[2]) equal.push([i, j]);
        }); });
        if (!twins.length || !equal.length) return null;
        return { inside: inside, late: late, tied: tied, loose: loose, fits: [8 - (slip < 0 ? 0 : 1), fits], score: score, pay: pay, fair: fair, twins: r.shuffle(r.pick(twins)), equal: r.shuffle(r.pick(equal)) };
      });
      var cols = tells ? [it.loose, it.tied] : [it.tied, it.loose], fits = tells ? [it.fits[1], it.fits[0]] : it.fits, T = it.twins, E = it.equal, who = function (i) { return 'customer ' + (i + 1); }, names = function (a) { return a.map(function (i) { return String(i + 1); }); };
      function points(i) { return num(who(i), it.score[i], [[it.late[i] * rule[0], capital(who(i)) + ': look at the column “' + g[0] + '”, too.'], [it.late[i] * rule[0] + rule[1], capital(who(i)) + ': do the extra points count for this one?']]); }
      function late(i) { return num(who(i), it.late[i] * rule[0], [[it.score[i], capital(who(i)) + ': some of these points come from the column “' + g[0] + '”.'], [it.late[i], capital(who(i)) + ': that is how often. How many points does each time give?']]); }
      function guess(k) {
        var c = s.two[k];
        return num(c[0] + ' ' + c[1], fits[k], [[8 - fits[k], capital(c[0]) + ' ' + c[1] + ': so many times the guess is wrong.'], [total(cols[k].map(function (v, i) { return v && it.inside[i] ? 1 : 0; })), capital(c[0]) + ' ' + c[1] + ': the guess is also right when neither of the two is so.']]);
      }
      return {
        spec: { rule: rule, rows: range(0, 8).map(function (i) { return [it.late[i], it.inside[i] ? g[1] : g[2]].concat(s.two.map(function (c, k) { return cols[k][i] ? c[1] : c[2]; })); }), heads: ['late', g[0], s.two[0][0], s.two[1][0]], first: [g[1], s.two[0][1], s.two[1][1]], twins: T.map(function (i) { return i + 1; }), equal: E.map(function (i) { return i + 1; }) },
        stem: [
          P(s.open + ' A program gives each customer a risk score: **' + many(rule[0], 'point', 'points') + '** for each time that ' + s.back + ' came back late, and **' + many(rule[1], 'point', 'points') + '** more for whoever ' + g[3] + '. Whoever has **' + rule[2] + ' points or more** has to pay $300 in advance.'),
          TABLE(['', 'late', g[0], s.two[0][0], s.two[1][0]], range(0, 8).map(function (i) { return [String(i + 1), String(it.late[i]), it.inside[i] ? g[1] : g[2]].concat(s.two.map(function (c, k) { return cols[k][i] ? c[1] : c[2]; })); }), 'Eight customers')
        ],
        parts: [
          part('Customers ' + (T[0] + 1) + ' and ' + (T[1] + 1) + ' were late equally often. How many points does each of them get?', [[points(T[0]), points(T[1])]], {
            why: 'The same thing, ' + many(it.late[T[0]], 'time', 'times') + ' late, and only one of the two has to pay, for something that has nothing to do with being late.'
          }),
          part('Who has to pay in advance? Type the numbers of these customers.', [[
            setOf('they pay', names(it.pay), [[names(it.fair), 'They pay: there are two sorts of points.'], [names(range(0, 8).filter(function (i) { return it.score[i] > rule[2]; })), 'They pay: what happens with exactly ' + rule[2] + ' points?'], [names(range(0, 8).filter(function (i) { return it.inside[i]; })), 'They pay: that is the column “' + g[0] + '” alone. Work out the points.']])
          ]], { show: [TABLE(['', 'points'], range(0, 8).map(function (i) { return [String(i + 1), it.late[i] + ' × ' + rule[0] + (it.inside[i] ? ' + ' + rule[1] : '') + ' = ' + it.score[i]]; }))] }),
          part('The firm takes out the column “' + g[0] + '”. Could the program guess it from another column? Guess 1: whoever ' + said(s.two[0]) + ' ' + g[3] + ', and the others ' + s.not + '. Guess 2: the same with whoever ' + said(s.two[1]) + '. For how many of the eight is each guess right, and which column still tells it?', [[
            guess(0), guess(1),
            pick('the column that tells it', [s.two[0][0], s.two[1][0]], s.two[tells][0], [[s.two[1 - tells][0], 'The column that tells it: which guess is right more often? With four of eight one could toss a coin.']])
          ]], { why: 'Right for ' + fits[0] + ' and for ' + fits[1] + ' of the eight. So it is not enough to take out one column, if another one tells nearly the same.' }),
          part('A clerk looks at each high score, and sees only the number. Customers ' + (E[0] + 1) + ' and ' + (E[1] + 1) + ' have the same score. How many points does each of them have for being late?', [[late(E[0]), late(E[1])]], {
            why: 'Both have ' + it.score[E[0]] + ' points. The clerk cannot see that one of them has ' + rule[1] + ' of these for something else. Whoever checks a score has to see where it comes from.'
          }),
          part('Now only being late gives points, and the limit stays. Who still has to pay in advance?', [[
            setOf('they still pay', names(it.fair), [[names(it.pay), 'They still pay: this is the old list.'], [names(range(0, 8).filter(function (i) { return it.late[i] > 0; })), 'They still pay: how many points does it take?']])
          ]], { why: many(it.pay.length - it.fair.length, 'customer', 'customers') + ' had to pay only because of the column “' + g[0] + '”.' })
        ]
      };
    }
  });

  // ---------- question 9: one false thing, and the people who pass it on ----------
  var FALSE_THINGS = [
    'A picture shows a car park full of penguins. There were no penguins. A machine drew the picture.',
    'A picture shows a horse on the roof of a bus. There was no horse. A machine drew the picture.',
    'A picture shows a town hall whose tower leans to one side. The tower stands as straight as before. A machine drew the picture.',
    'A picture shows a hole in a road, as large as a tennis court. The road is whole. A machine drew the picture.',
    'A short film shows pink rain over a school. There was no pink rain. A machine made the film.',
    'A picture shows a beach with palm trees under deep snow. No snow fell there. A machine drew the picture.'
  ];
  // what people do with it. KNOWS: they know that it is false and show it as true. BELIEVES: they take it for true. TELLS: they say that it is false
  var KNOWS = [
    'A travel firm let the machine make it, and puts it on its page as real, to get more clicks.',
    'A man has read that it is false. He still sends it on as real, because it brings him many hearts.',
    'The woman who made it sells copies of it and says that it is real.',
    'A shop owner knows that nothing of it is true. He shows it to customers as real, so that they stay away from that place.',
    'A girl believed it yesterday. Today she knows that it is false, and posts it once more as real, for fun.'
  ];
  var BELIEVES = [
    'A grandfather is worried, because he believes it. He sends it to his family as a warning.',
    'A taxi driver takes it for real and shows it to other drivers.',
    'A nurse believes that it really happened, and puts it up in the staff room.',
    'A boy thinks that it is real, and sends it to his whole class.',
    'A radio host takes it for real and tells it in the morning show.'
  ];
  var TELLS = [
    'A newspaper prints it and writes below it: “This is false.”',
    'A teacher shows it in class, as an example of what a machine can make up.',
    'Somebody went there to look, and posts it with the words: “I was there. It is not true.”',
    'The town sends it to everybody who lives there, with the words: “Please do not believe this.”'
  ];
  var WHO = ['disinformation', 'misinformation', 'neither'];
  var POSTS = { no: ['A cat drives a tram through the town', 'On Friday the moon will be green', 'Ice cream is free everywhere on Monday', 'A man has built a bicycle that flies'],
    yes: ['The swimming baths open on Sunday, too', 'How to mend a flat tyre', 'A lost parrot is back home', 'A choir sings on the steps of the museum', 'The library has new chairs', 'The old cinema shows films again'] };
  kind('A4.4.1', {
    id: 'spread', q: 9, land: 3, form: 'Compare', tag: 'who sends it on, and why', keeps: 'one false thing', list: range(0, 60),
    make: function (r, item) {
      var at = place(this, item), what = FALSE_THINGS[at % FALSE_THINGS.length], mix = [[1, 1, 2], [2, 1, 1], [1, 2, 1], [2, 2, 0]][item % 4], change = Math.floor(item / 4) % 5 !== 2, show = 1000 * r.int(4, 40);
      var rows = r.shuffle(r.sample(KNOWS, mix[0]).map(function (x) { return [x, 0]; }).concat(r.sample(BELIEVES, mix[1]).map(function (x) { return [x, 1]; }), r.sample(TELLS, mix[2]).map(function (x) { return [x, 2]; })));
      var seen = until(function () { var a = rows.map(function () { return 10 * r.int(2, 90); }); return uniq(a).length === 4 && a; });
      var feed = until(function () {
        var n = r.int(1, 2), list = [[what.split('. ')[0], 'false']].concat(r.sample(POSTS.no, n).map(function (x) { return [x, 'false']; }), r.sample(POSTS.yes, 4 - n).map(function (x) { return [x, 'true']; }));
        list = r.shuffle(list).map(function (x) { return x.concat(r.int(3, 39)); });
        if (uniq(list.map(function (x) { return x[2]; })).length < 5) return null;
        var top = function (a) { return a.slice().sort(function (x, y) { return y[2] - x[2]; }).slice(0, 2).map(function (x) { return list.indexOf(x); }).sort(); }, one = top(list), two = top(list.filter(function (x) { return x[1] === 'true'; }));
        var falses = one.filter(function (i) { return list[i][1] === 'false'; }).length;
        return (falses > 0) === change && { list: list, one: one, two: two, falses: falses };
      });
      var sum = [0, 1, 2].map(function (k) { return total(rows.map(function (x, i) { return x[1] === k ? seen[i] : 0; })); }), names = function (a) { return a.map(function (i) { return String(i + 1); }); };
      function sort(i) {
        var right = rows[i][1], L = (i + 1) + ': ';
        return pick(String(i + 1), WHO, WHO[right], WHO.map(function (w, k) { return k === right ? null : [w, L + (k === 2 ? 'what will people believe after this?' : right === 2 ? 'does anybody here say that it is real?' : 'is it known here that the thing is false?')]; }));
      }
      var least = feed.list.map(function (x, i) { return [x[2], i]; }).sort(function (x, y) { return x[0] - y[0]; }).slice(0, 2).map(function (x) { return x[1]; }).sort();
      return {
        spec: { rows: rows.map(function (x) { return x[0]; }), seen: seen, feed: feed.list, show: show },
        stem: [
          P(what),
          P('**Disinformation** is false, and whoever spreads it as real knows that. **Misinformation** is false, and whoever spreads it believes it.'),
          TABLE(['', 'who passes it on', 'people who see it'], rows.map(function (x, i) { return [String(i + 1), x[0], String(seen[i])]; })),
          TABLE(['post', 'what it shows', 'people stop for', 'two checkers say'], feed.list.map(function (x, i) { return [String(i + 1), x[0], x[2] + ' s', x[1]]; }), 'Five posts on a site')
        ],
        parts: [
          part('What is it in each case? One mark for 1 and 2, one for 3 and 4.', [[sort(0), sort(1)], [sort(2), sort(3)]], {
            why: 'Ask two things each time: is it shown as real, and does this person know better?'
          }),
          part('How many people see it because of somebody who knows better and still shows it as real? And how many because of somebody who believes it?', [[
            num('from those who know better', sum[0], [[sum[0] + sum[2], 'From those who know better: some know it and say so.'], [sum[1], 'From those who know better: do these people know it?'], [sum[0] + sum[1], 'From those who know better: some of these believe it.']]),
            num('from those who believe it', sum[1], [[sum[0], 'From those who believe it: do these people believe it?'], [sum[1] + sum[2], 'From those who believe it: some say that it is false.'], [sum[0] + sum[1], 'From those who believe it: some of these know better.']])
          ]], { why: 'Nobody in the second group means any harm, but people still believe the false thing.' }),
          part('The program of the site shows two posts to ' + nf(show) + ' more people: those for which people stop longest. Which two?', [[
            setOf('posts', names(feed.one), [[names(least), 'Posts: that is the shortest time.'], [names(feed.two), 'Posts: this rule looks only at the seconds.']])
          ]], { why: feed.falses === 2 ? 'Both are false. The program means no harm: somebody told it to look only at the seconds.' : feed.falses === 1 ? 'One of the two is false. The program means no harm: somebody told it to look only at the seconds.' : 'This time both are true. But nothing in this rule made sure of that.' }),
          part('The firm changes the rule: a post that two checkers call false is not shown to more people. Which two are it now?', [[
            setOf('posts', names(feed.two), [[names(feed.one), 'Posts: look at the last column.'], [names(range(0, 5).filter(function (i) { return feed.list[i][1] === 'true'; })), 'Posts: two of these, and which ones?']])
          ]], { why: 'People chose the first rule, and people can choose another one. They are responsible for it.' })
        ]
      };
    }
  });

  // ---------- question 10: what the pictures of a machine cost ----------
  // thing: what has to be on the picture. real: ways that show it, take no picture of a machine and ask everybody
  var WISHES = [
    { open: 'A woman carves spoons out of wood. She wants a picture of her spoons for her page.', thing: 'spoons', real: ['She puts three of her spoons on a table and takes a photo with her phone.', 'She asks a friend to draw one of her spoons, and the friend says yes.'], copy: 'She copies a photo of spoons from the page of another carver, who knows nothing of it.' },
    { open: 'A family lets a room to guests. It wants a picture of the room for its page.', thing: 'room', real: ['The family tidies the room and takes a photo with a phone.', 'A neighbour likes to take photos. The family asks, and he takes one of the room.'], copy: 'The family copies the photo of a hotel room from the web without asking.' },
    { open: 'A man sells his old motorbike. He wants a picture of it for his offer.', thing: 'motorbike', real: ['He washes the motorbike and takes a photo of it with his phone.', 'His daughter takes a photo of the motorbike, and he asks her whether he may use it.'], copy: 'He copies a photo of the same model, which a stranger once put on the web.' },
    { open: 'An animal home looks for a family for a dog with three legs. It wants a picture of the dog.', thing: 'dog', real: ['A helper takes a photo of the dog in the garden.', 'A visitor has taken a good photo of the dog. The home asks, and may use it.'], copy: 'The home copies the photo of a dog from somebody’s page and does not ask.' },
    { open: 'A farm sells carrots that have grown crooked. It wants a picture of them for its stall.', thing: 'carrots', real: ['The farmer takes a photo of one box of these carrots.', 'A customer draws three of these carrots and gives the drawing to the farm.'], copy: 'The farmer copies a photo of carrots from a cookbook and asks nobody.' },
    { open: 'A group dances in wooden shoes. It wants a picture of itself for a poster.', thing: 'dancers', real: ['At the next evening somebody from the group takes a photo of all who want to be on it.', 'A guest took a photo of the group. They ask the guest and everybody on it, and all say yes.'], copy: 'The group copies a photo of other dancers from a newspaper. It asks nobody.' },
    { open: 'A man knits gloves. He wants a picture of them for the market.', thing: 'gloves', real: ['He puts on a pair of his gloves and takes a photo of his hand.', 'His sister takes photos at weddings. He asks her, and she takes one of the gloves.'], copy: 'He copies a photo of gloves from the page of a shop without asking.' },
    { open: 'A woman lends her wheelbarrow to neighbours. She wants a picture of it for a notice.', thing: 'wheelbarrow', real: ['She takes a photo of the wheelbarrow in her garden.', 'A neighbour took a photo of the wheelbarrow last week. She asks, and may use it.'], copy: 'She copies a photo of a newer wheelbarrow from a catalogue and asks nobody.' }
  ];
  var FROM = ['a firm that sells photos', 'the pages of photographers', 'the albums of families', 'the photos of a newspaper', 'the page of a museum', 'the pages of cooks and gardeners'];
  kind('A4.4.1', {
    id: 'watt', q: 10, land: 3, form: 'Like that also can?', tag: 'what one picture costs', keeps: 'it learned from photos of others', list: range(0, 60),
    make: function (r, item) {
      var at = place(this, item), s = WISHES[at % WISHES.length], real = s.real[Math.floor(at / WISHES.length) % 2], lamp = [3, 4, 5, 6, 10, 12][item % 6], no = 2 + item % 2;
      var it = until(function () {
        var t = 20 * r.int(2, 18), a = r.int(11, t - 9);
        if (t === 200 || 3 * t % lamp || a % 10 === 0 || Math.abs(2 * a - t) < 4) return null;
        var yes = r.shuffle(range(0, 4).map(function (i) { return i >= no; })), law = yes.map(function (y) { return y || r.bool(0.6); }), n = yes.map(function () { return 1000 * r.int(3, 90); });
        var closed = total(law.map(function (l) { return l ? 0 : 1; }));
        if (uniq(n).length < 4 || closed < 1 || closed === no) return null;
        return { t: t, a: a, yes: yes, law: law, n: n };
      });
      var from = r.sample(FROM, 4), t = it.t, wh = 3 * t, sum = function (f) { return total(it.n.map(function (v, i) { return f(i) ? v : 0; })); };
      var asked = sum(function (i) { return !it.yes[i]; }), allowed = sum(function (i) { return !it.yes[i] && it.law[i]; });
      var the = s.thing, some = /s$/.test(the);
      var ways = r.shuffle([
        [real, null],
        ['The machine goes on until its ' + the + (some ? ' look like the real ones.' : ' looks like the real one.'), 'does it take any more pictures from the machine?'],
        [s.copy, 'who made this photo, and did this person say yes?'],
        ['The best picture of the machine goes up as it is. It is more beautiful than the real ' + the + '.', 'will people get what they see on it?']
      ]), OPT = ['way 1', 'way 2', 'way 3', 'way 4'], good = ways.map(function (x) { return !x[1]; }).indexOf(true);
      return {
        spec: { tries: [it.a, t - it.a], each: 3, phone: 20, lamp: lamp, photos: it.n, yes: it.yes, law: it.law, ways: ways.map(function (x) { return x[0]; }) },
        stem: [
          P(s.open + ' First a machine draws pictures, ' + it.a + ' on one day and ' + (t - it.a) + ' on the next. One such picture takes about **3 watt-hours**, a study found. To charge a phone takes about **20 watt-hours**.'),
          TABLE(['the machine learned from', 'photos', 'did they say yes?', 'does the law allow it?'], from.map(function (f, i) { return [f, nf(it.n[i]), it.yes[i] ? 'yes' : 'no', it.law[i] ? 'yes' : 'no']; }), 'One machine and the law of its country, made up'),
          TABLE(['way', 'what could be done now'], ways.map(function (x, i) { return [String(i + 1), x[0]]; }))
        ],
        parts: [
          part('How many watt-hours did all these pictures take, and how many times could a phone be charged with that?', [[
            num('watt-hours', wh, [[t, 'Watt-hours: that is the number of pictures.'], [3 * it.a, 'Watt-hours: that is the first day only.'], [3 * (t - it.a), 'Watt-hours: that is the second day only.']]),
            num('phone charges', wh / 20, [[wh * 20, 'Phone charges: how many times do 20 watt-hours go into your number?'], [t / 20, 'Phone charges: one picture takes more than one watt-hour.'], [wh, 'Phone charges: those are watt-hours.']])
          ]], { why: it.a + ' + ' + (t - it.a) + ' = ' + t + ' pictures. ' + t + ' × 3 = ' + nf(wh) + ', and ' + nf(wh) + ' ÷ 20 = ' + wh / 20 + '.' }),
          part('A lamp takes ' + lamp + ' watt-hours in each hour. How many hours could it give light with that?', [[
            num('hours', wh / lamp, [[t / lamp, 'Hours: take the watt-hours, and not the pictures.'], [wh * lamp, 'Hours: each hour takes a part away. How many parts are there?'], [wh / 20, 'Hours: that is for the phone.']])
          ]], { why: nf(wh) + ' ÷ ' + lamp + ' = ' + nf(wh / lamp) + '.' }),
          part('How many of the photos that it learned from were used although nobody had said yes? And for how many of these does the law still allow it?', [[
            num('without a yes', asked, [[allowed, 'Without a yes: count those, too, for which the law says no.'], [total(it.n) - asked, 'Without a yes: for these they said yes.'], [total(it.n), 'Without a yes: some did say yes.']]),
            num('allowed anyway', allowed, [[asked - allowed, 'Allowed anyway: for these the law says no.'], [allowed + total(it.n) - asked, 'Allowed anyway: only among those without a yes.'], [asked, 'Allowed anyway: does the law allow each of these?']])
          ]], { why: 'What the law allows need not be fair: for ' + nf(allowed) + ' photos it is allowed, and still nobody asked.' }),
          part('Which way takes no more pictures from the machine, shows the real ' + the + ', and takes nothing from anybody without a yes?', [[
            pick('the best way', OPT, OPT[good], ways.map(function (x, i) { return x[1] ? [OPT[i], capital(OPT[i]) + ': ' + x[1]] : null; }))
          ]], { why: 'Each of the other three fails in at least one of these points.' })
        ]
      };
    }
  });
});
