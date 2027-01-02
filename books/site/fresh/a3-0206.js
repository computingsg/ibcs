/* The fresh questions of unit A3.2.6, normalizing a real database. Only the page of this unit loads this script: see "Fresh questions" in
   site/README.md. This unit prints no code. tools/fresh/a3_0206.py answers each question again: it types the printed rows into real tables,
   cuts them and joins them with SQL, and for the lists it reads the rules and tries every set of columns (code/normal_forms.py). */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, seq = K.seq, P = K.P, TABLE = K.TABLE, range = K.range, nf = K.nf, many = K.many;
  K.listings('A3.2.6', {}, {});

  function until(f) { var tries = 0, x; do { x = f(); tries += 1; if (tries > 60000) throw new Error('no question after 60,000 tries'); } while (!x); return x; }
  function others(all, right) { return all.filter(function (x) { return x !== right; }); }
  function has(a, x) { return a.indexOf(x) >= 0; }
  function uniq(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }); }
  function and(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function mono(t) { return '`' + t + '`'; }
  function up(a) { return a.slice().sort(function (x, y) { return x - y; }); }
  function most(a) { return Math.max.apply(null, a); }
  function count(a, f) { return a.filter(f).length; }
  function DB(items) { return { t: 'db', items: items }; }
  function REL(name, cols) { return { p: 'rel', name: name, cols: cols }; }
  function ROWS(name, cols, rows) { return { p: 'table', name: name, cols: cols, rows: rows.map(function (row) { return row.map(String); }) }; }
  function setOf(label, right, wrong) { var f = seq(label, right, wrong); f.set = true; return f; }   // a row whose order does not count

  // ---------- question 1: a log becomes four tables, and each of them gets so many rows ----------
  var CHANNELS = ['north', 'south', 'east', 'west', 'middle'];
  // the buoys of the next trip: how many of them are new, and does one of the new ones lie in a channel that the log does not have
  var NEXT = [[0, 0], [1, 0], [1, 1], [2, 0], [2, 1]];
  kind('A3.2.6', {
    id: 'rows', q: 1, land: 1, form: 'Predict', tag: 'tables that nobody has filled yet', keeps: 'the log of a boat', list: range(0, 60),
    make: function (r, item) {
      var next = NEXT[item % 5], T = 3 + Math.floor(item / 5) % 2;
      var it = until(function () {
        var names = r.shuffle(CHANNELS), C = r.int(2, 3), B = r.int(4, 6), nos = up(r.sample(range(11, 60), B + 2)), old = r.shuffle(nos).slice(0, B), deep = r.sample(range(6, 19), C);
        var lies = {}; old.forEach(function (b, i) { lies[b] = i < C ? i : r.int(0, C - 1); });
        var trips = range(0, T).map(function () { return up(r.sample(old, r.int(1, 3))); }), R = trips.reduce(function (n, t) { return n + t.length; }, 0), M = most(trips.map(function (t) { return t.length; }));
        var seen = uniq([].concat.apply([], trips)), ways = uniq(seen.map(function (b) { return lies[b]; }));
        if (seen.length !== B || ways.length !== C || R < 6 || R > 8 || R === B || M < 2 || T === B) return null;
        var k = M + r.int(1, 2), known = r.sample(old, k - next[0]), news = nos.filter(function (b) { return !has(old, b); }).slice(0, next[0]);
        if (known.length !== k - next[0] || k > 5) return null;
        var to = news.map(function (b, i) { return i === 0 && next[1] ? names[C] : names[r.int(0, C - 1)]; });
        if (next[0] === 2 && next[1] && r.bool()) to.reverse();
        if (k === next[0] + 1 && next[0] > 1) return null;
        return { trips: trips, lies: lies, names: names, deep: deep, B: B, C: C, R: R, M: M, k: k, first: r.int(4, 40), day: r.int(2, 9), goes: up(known.concat(news)), news: news, to: to };
      });
      var log = [];
      it.trips.forEach(function (t, i) { t.forEach(function (b) { log.push([it.first + i, it.day + 3 * i + ' May', b, it.names[it.lies[b]], it.deep[it.lies[b]]]); }); });
      var seen = up(uniq(log.map(function (x) { return x[2]; }))), ways = uniq(log.map(function (x) { return x[3]; })), no = it.first + T, lying = it.news.map(function (b, i) { return b + ' lies in the ' + it.to[i] + ' channel'; });
      var say = 'On trip ' + no + ' the boat checks the buoys ' + and(it.goes.map(String)) + '. ' + (it.news.length === 0 ? 'None of them is new.' : it.news.length === 1 ? 'Buoy ' + it.news[0] + ' is new. It lies in the ' + it.to[0] + ' channel.' : 'Two of them are new: ' + and(lying) + '.');
      function rows(name, right, wrong) { return num(mono(name), right, wrong.map(function (w) { return w && [w[0], name + ': ' + w[1]]; })); }
      return {
        spec: { log: log, next: { trip: no, buoys: it.goes, news: it.news.map(function (b, i) { return [b, it.to[i]]; }) }, wide: it.M },
        stem: [
          P('A boat checks the buoys of a bay. Each buoy lies in one channel, and each channel has one depth. The log has a row for each buoy that was checked on a trip.'),
          DB([ROWS('Log', ['_trip', 'day', '_buoy', 'channel', 'depth_m'], log)]),
          P('The log becomes four tables:'),
          DB([REL('Trip', ['_trip', 'day']), REL('Visit', ['_trip*', '_buoy*']), REL('Buoy', ['_buoy', 'channel*']), REL('Channel', ['_channel', 'depth_m'])])
        ],
        parts: [
          part('How many rows does each table get?', [
            [rows('Trip', T, [[it.R, 'do some trips fill more than one row of the log?'], [it.B, 'that is the number of buoys. What does one row of this table stand for?'], [1, 'how many trips stand in the log?'], [it.C, 'count the numbers in the column `trip`, each of them once.']]),
              rows('Visit', it.R, [[T, 'a trip checks more than one buoy. What does one row of this table stand for?'], [it.B, 'some buoys were checked on more than one trip.'], [T + it.B, 'one row holds one trip and one buoy.'], [T * it.B, 'not every trip went to every buoy.']])],
            [rows('Buoy', it.B, [[it.R, 'does a buoy get another row each time it is checked?'], [it.C, 'that is the number of channels. What does one row of this table stand for?'], [T, 'that is the number of trips. What does one row of this table stand for?']]),
              rows('Channel', it.C, [[it.B, 'some of the buoys lie in the same channel.'], [it.R, 'does a channel get a row for each row of the log?'], [T, 'that is the number of trips. What does one row of this table stand for?']])]
          ], { why: 'A table gets one row for each value of its key. The trips are ' + and(range(0, T).map(function (i) { return String(it.first + i); })) + ', the buoys ' + and(seen.map(String)) + ', the channels ' + and(ways) + '. `Visit` has the key of the log, so it gets as many rows as the log.' }),
          part(say + ' How many **new** rows does each table get? Write 0 where there are none.', [
            [rows('Trip', 1, [[0, 'is trip ' + no + ' in this table already?'], [it.k, 'how many trips is that?'], [T + 1, 'count only the new rows.']]),
              rows('Visit', it.k, [[1, 'how many buoys fit into one row?'], [it.news.length, 'the boat also goes to the buoys that it knows already.'], [it.k - it.news.length, 'the boat goes to the new ' + (it.news.length === 1 ? 'buoy' : 'buoys') + ' as well.'], [it.R + it.k, 'count only the new rows.']])],
            [rows('Buoy', it.news.length, [[it.k, 'which of these buoys have a row already?'], [0, 'which of these buoys have no row yet?'], [1, 'how many of these buoys have no row yet?'], [it.B + it.news.length, 'count only the new rows.']]),
              rows('Channel', next[1], [[it.news.length, 'does every new buoy lie in a channel that is new?'], [it.k, 'which channels have a row already?'], [1, 'which channels have a row already?'], [0, 'does the log know every channel that is named here?'], [it.C + next[1], 'count only the new rows.']])]
          ], { why: 'The new trip needs one row in `Trip`, and one row in `Visit` for each of its ' + it.k + ' buoys. Only what is new gets a row in `Buoy` and in `Channel`.' }),
          part('Before, there was a sheet with one line for each trip, and with the columns ' + and(range(1, it.M + 1).map(function (i) { return '`buoy_' + i + '`'; })) + '. How many more columns does trip ' + no + ' need: in this sheet, and in the four tables together?', [[
            num('in the sheet', it.k - it.M, [[it.k, 'The sheet: some of these columns are there already.'], [0, 'The sheet: how many buoys fit into one line so far?'], [it.news.length, 'The sheet: every buoy of the trip needs a place in the line, new or not.'], [1, 'The sheet: how many buoys fit into one line so far, and how many does this trip have?'], [it.M, 'The sheet: those columns are there already.']]),
            num('in the four tables', 0, [[it.k - it.M, 'The four tables: does one more buoy of a trip make a table wider, or longer?'], [it.k, 'The four tables: does each buoy get a column there, or a row?'], [1, 'The four tables: what would this column say that no column says now?']])
          ]], { why: 'In the sheet a longer trip makes the table wider. In the four tables it makes `Visit` longer, and no column changes.' })
        ]
      };
    }
  });

  // ---------- question 2: three tables, and the lines of the sheet that they came from ----------
  var SHAPES = ['teapot', 'snail', 'castle', 'cow', 'shoe', 'owl', 'dragon', 'bottle', 'elephant', 'crown', 'whale', 'robot'];
  kind('A3.2.6', {
    id: 'back', q: 2, land: 1, form: 'Gostan', tag: 'from the tables back to the sheet', keeps: 'one flight, one line', list: range(0, 60),
    make: function (r, item) {
      var pairs = item % 3 < 2, lines = 1 + Math.floor(item / 3) % 4;      // pairs: two balloons have the shape that is asked for. lines: in so many lines of the sheet stands the height that was wrong
      var it = until(function () {
        var shapes = r.sample(SHAPES, 3), high = r.sample(range(18, 35), 3), nos = r.sample(range(2, 30), 5), first = r.int(31, 60);
        var of = [0, pairs ? 0 : 1, 1, 2, r.pick(pairs ? [1, 2] : [1, 2, 2])], seats = r.sample(range(3, 13), 5), N = 7;
        var flights = range(0, N).map(function (i) { return { no: first + i, min: r.int(36, 85), b: r.int(0, 4) }; });
        function of_(s) { return flights.filter(function (f) { return of[f.b] === s; }); }
        var A = of_(0), W = of_(1), flown = uniq(A.map(function (f) { return f.b; }));
        if (A.length < 2 || A.length > 4 || (pairs && flown.length < 2) || W.length !== lines || uniq(flights.map(function (f) { return f.min; })).length < N) return null;
        var X = r.pick(flights.filter(function (f) { return f !== flights[0] && f.min !== f.no; }));
        return { shapes: shapes, high: high, nos: nos, of: of, seats: seats, flights: flights, A: A, W: W, X: X };
      });
      var S = it.shapes, order = range(0, 5).sort(function (a, b) { return it.nos[a] - it.nos[b]; }), list = r.shuffle([0, 1, 2]), X = it.X, sx = it.of[X.b], own = it.nos[X.b];
      var ofA = range(0, 5).filter(function (b) { return it.of[b] === 0; }), ofW = range(0, 5).filter(function (b) { return it.of[b] === 1; }), no = it.A.map(function (f) { return f.no; });
      var wrong = [[ofA.map(function (b) { return it.nos[b]; }), 'Those are numbers of balloons. Which flights did they make?']];
      ofA.forEach(function (b) { wrong.push([it.A.filter(function (f) { return f.b === b; }).map(function (f) { return f.no; }), 'Does only one balloon have this shape?']); });
      [1, 2].forEach(function (s) { wrong.push([it.flights.filter(function (f) { return it.of[f.b] === s; }).map(function (f) { return f.no; }), 'Which balloons have the shape ' + S[0] + '?']); });
      no.forEach(function (x) { wrong.push([others(no, x), 'One flight is missing. Go through the column `balloon_no` of Flight once more.']); });
      it.flights.forEach(function (f) { if (!has(no, f.no)) wrong.push([no.concat([f.no]), 'One flight is too many. Which balloon made it, and which shape does that one have?']); });
      return {
        spec: { flight: it.flights.map(function (f) { return [f.no, f.min, it.nos[f.b]]; }), balloon: order.map(function (b) { return [it.nos[b], it.seats[b], S[it.of[b]]]; }), shape: list.map(function (s) { return [S[s], it.high[s]]; }), ask: X.no, beside: S[0], wrong: S[1] },
        stem: [
          P('At a festival of hot-air balloons one sheet used to hold everything, with a line for each flight. Now there are three tables:'),
          DB([ROWS('Flight', ['_flight_no', 'minutes', 'balloon_no*'], it.flights.map(function (f) { return [f.no, f.min, it.nos[f.b]]; }))]),
          DB([ROWS('Balloon', ['_balloon_no', 'seats', 'shape*'], order.map(function (b) { return [it.nos[b], it.seats[b], S[it.of[b]]]; })), ROWS('Shape', ['_shape', 'height_m'], list.map(function (s) { return [S[s], it.high[s]]; }))])
        ],
        parts: [
          part('What stood in the line of flight ' + X.no + ' in the old sheet?', [
            [num('minutes', X.min, it.flights.map(function (f) { return [f.min, 'Minutes: that is another flight. Look for flight ' + X.no + '.']; })),
              num('seats', it.seats[X.b], it.seats.map(function (s) { return [s, 'Seats: which balloon made flight ' + X.no + '? Look for its row in Balloon.']; }))],
            [pick('shape', list.map(function (s) { return S[s]; }), S[sx], others(S, S[sx]).map(function (s) { return [s, 'Shape: which balloon made flight ' + X.no + '? Look for its row in Balloon.']; })),
              num('height in metres', it.high[sx], it.high.map(function (h) { return [h, 'Height: follow the shape of this balloon into the table Shape.']; }))]
          ], { why: 'Flight ' + X.no + ' was made by balloon ' + own + '. Balloon ' + own + ' has the shape ' + S[sx] + ', and this shape is ' + it.high[sx] + ' m high.' }),
          part('The shape **' + S[0] + '** stood in the lines of some flights in the old sheet. Which flights were they? Type their numbers, in any order.', [[setOf('flights', no, wrong)]],
            { why: ofA.length === 1 ? 'Balloon ' + it.nos[ofA[0]] + ' has this shape. Its number stands in the rows of these flights.' : 'The balloons ' + and(up(ofA.map(function (b) { return it.nos[b]; })).map(String)) + ' have this shape. Their numbers stand in the rows of these flights.' }),
          part('The height of the shape **' + S[1] + '** was measured wrongly. How many cells have to be changed: in the old sheet, and in the three tables?', [[
            num('in the old sheet', it.W.length, [[ofW.length, 'The old sheet: count the flights, not the balloons.'], [1, 'The old sheet: how many lines had this height in them?'], [0, 'The old sheet: how many lines had this height in them?'], [7, 'The old sheet: not every flight was made by this shape.'], [3, 'The old sheet: which flights were made by this shape?']]),
            num('in the three tables', 1, [[it.W.length, 'The three tables: how often does this height stand there?'], [ofW.length, 'The three tables: does the height stand beside each balloon?'], [3, 'The three tables: does each of them hold the height?'], [0, 'The three tables: where does the height stand?']])
          ]], { why: 'The old sheet had this height in the ' + (it.W.length === 1 ? 'line of flight ' : 'lines of the flights ') + and(it.W.map(function (f) { return String(f.no); })) + '. In the tables a height is a fact about a shape, and it stands in one cell.' })
        ]
      };
    }
  });

  // ---------- question 3: one word, and two people who mean two different facts ----------
  // the first list: how it is today, and how it was on the day of a call. The second list: the same word for two different things
  var TODAY = [
    ['grade', 'the grade that the dog has today', 'the grade that the dog had on the day of the call'],
    ['weight', 'how heavy the dog is today', 'how heavy the dog was on the day of the call'],
    ['kennel', 'the kennel in which the dog lives now', 'the kennel in which the dog lived on the day of the call'],
    ['vest', 'the size of the vest that the dog wears now', 'the size of the vest that the dog wore at the call']
  ], WORDS = [
    ['place', 'Dog', 'the place where the dog was born', 'Call', 'the place that was searched'],
    ['photo', 'Dog', 'a photo of the dog', 'Call', 'a photo of the place that was searched'],
    ['cost', 'Dog', 'what the team paid for the dog', 'Call', 'what the search cost'],
    ['phone', 'Handler', 'the number at which the team reaches the handler', 'Call', 'the number from which somebody called for help'],
    ['time', 'Handler', 'the time from which the handler may be woken in the morning', 'Call', 'the time at which the call for help came'],
    ['hours', 'Breed', 'how many hours a dog of this breed can search without a break', 'Call', 'how many hours the search took'],
    ['born_on', 'Dog', 'the day on which the dog was born', 'Handler', 'the day on which the handler was born'],
    ['language', 'Dog', 'the language in which the dog was trained', 'Handler', 'the language that the handler speaks at home'],
    ['last_exam', 'Dog', 'the day of the last exam of the dog', 'Handler', 'the day of the last exam of the handler'],
    ['height', 'Dog', 'how tall this dog is', 'Breed', 'how tall a dog of this breed can grow'],
    ['food', 'Dog', 'the food that this dog must not have', 'Breed', 'how much food a dog of this breed needs in a day'],
    ['coat', 'Dog', 'the colour of the coat of this dog', 'Breed', 'how long the coat of this breed grows']
  ], FOUR = ['Breed', 'Dog', 'Handler', 'Call'];
  var ASK = { // the right table and the one that was chosen
    'Dog Call': 'would the same value be typed again at each call of this dog?', 'Dog Breed': 'do all dogs of one breed have the same value?', 'Dog Handler': 'a handler can have two dogs. Is it the same for both?',
    'Call Dog': 'one dog has one row there, and many calls. Is it the same value at each call?', 'Call Handler': 'one handler has one row there, and many calls. Is it the same value at each call?', 'Call Breed': 'is it the same value for each dog of the breed, at each call?',
    'Handler Dog': 'when a handler has two dogs, would the same value be typed twice?', 'Handler Call': 'would the same value be typed again at each call?', 'Handler Breed': 'is it a fact about a breed?',
    'Breed Dog': 'when the team has two dogs of one breed, would the same value be typed twice?', 'Breed Call': 'would the same value be typed again at each call?', 'Breed Handler': 'is it a fact about a handler?'
  };
  kind('A3.2.6', {
    id: 'same', q: 3, land: 2, form: 'Compare', tag: 'the same word, asked by two people', keeps: 'four tables', list: range(0, 60),
    make: function (r, item) {
      var now = TODAY[item % 4], more = 2 + Math.floor(item / 4) % 4;
      var two = until(function () { var w = r.sample(WORDS, 2), t = [w[0][1], w[0][3], w[1][1], w[1][3]]; return has(t, 'Breed') && has(t, 'Handler') ? w : null; });
      var dogs = up(r.sample(range(2, 20), 4)), calls = until(function () { var c = range(0, 7).map(function () { return r.pick(dogs); }), m = count(c, function (d) { return d === c[2]; }); return uniq(c).length >= 3 && m >= 1 && m <= 3 && c[2] !== m + more ? c : null; });
      var dog = calls[2], m = count(calls, function (d) { return d === dog; }), first = r.int(41, 80), day = r.int(1, 6), at = day;
      var rows = calls.map(function (d, i) { if (i) at += r.int(1, 4); return [first + i, at + ' June', d]; });
      var words = [[now[0], ['Dog', now[1]], ['Call', now[2]]]].concat(two.map(function (w) { return [w[0], [w[1], w[2]], [w[3], w[4]]]; })).map(function (w) { return r.bool() ? w : [w[0], w[2], w[1]]; });
      function choice(label, name, right) { return pick(label, FOUR, right, others(FOUR, right).map(function (t) { return [t, label + ': ' + ASK[right + ' ' + t]]; })); }
      var place = words[0][1][0] === 'Dog' ? 0 : 1, labels = ['First wish', 'Second wish'];
      function holds(i) { // the values that the column of wish i holds for this dog, after the new calls
        var label = labels[i], lead = label + ': ';
        return i === place ? num(label, 1, [[m + more, lead + 'how many rows does this dog have in the table of this wish?'], [m, lead + 'how many rows does this dog have in the table of this wish?'], [more, lead + 'does the table of this wish get a new row at a call?'], [more + 1, lead + 'the new value is written over the old one.'], [0, lead + 'the dog has a row in this table.']])
          : num(label, m + more, [[more, lead + 'the dog has been out before. Look at the table Call.'], [m, lead + 'that is today. Count the new calls too.'], [1, lead + 'how many rows does this dog have in the table of this wish?'], [7 + more, lead + 'count only the calls of dog ' + dog + '.']]);
      }
      return {
        spec: { words: words.map(function (w) { return [w[0], w[1][1], w[2][1]]; }), call: rows, dog: dog, more: more },
        stem: [
          P('Dogs look for people who are lost in the mountains. Each call for help sends out one dog, and each dog works with one person, its handler.'),
          DB([REL('Breed', ['_breed', 'country']), REL('Dog', ['_dog_no', 'breed*', 'handler_no*']), REL('Handler', ['_handler_no', 'town'])]),
          DB([ROWS('Call', ['_call_no', 'day', 'dog_no*'], rows)]),
          P('Everybody in the team may wish for one more column. Two people often use the same word.')
        ],
        parts: words.map(function (w, i) {
          return part('Two people ask for a column ' + mono(w[0]) + '. The first wants to see ' + w[1][1] + '. The second wants to see ' + w[2][1] + '. Which table gets each column?', [[choice(labels[0], w[0], w[1][0]), choice(labels[1], w[0], w[2][0])]],
            i === 0 ? { why: 'How it is today is a fact about the dog. How it was on a day is a fact about a call, and it stays true when the dog changes.' } : undefined);
        }).concat([
          part('Dog ' + dog + ' goes out on ' + more + ' more calls. How many values do the two columns for ' + mono(now[0]) + ' hold for this dog then?', [[holds(0), holds(1)]],
            { why: 'Dog ' + dog + ' has one row in `Dog`, and that stays so. In `Call` it has ' + many(m, 'row', 'rows') + ' today, and ' + more + ' more then. The two columns have the same name and hold two different facts.' })
        ])
      };
    }
  });

  // ---------- question 5: one list and three tables, rows times columns ----------
  var OWN = ['day', 'gate', 'minutes', 'litres'], PLANE = ['wing_m2', 'seats', 'engines', 'tail_m'], TRUCK = ['tank_l', 'arm_m', 'lamps'];
  kind('A3.2.6', {
    id: 'cells', q: 5, land: 2, form: 'Trace', tag: 'the cells of one table and of several', keeps: 'rows times columns', list: range(0, 60),
    make: function (r, item) {
      var small = item % 5 === 4, less = ['tables', 'list', 'list', 'tables', 'list', 'same'][Math.floor(item / 5) % 6];      // small: an airfield where nearly every plane is of another type. less: who needs fewer cells after the first day
      var it = until(function () {
        var own = OWN.filter(function () { return r.bool(0.7); }), plane = PLANE.slice(0, r.int(1, 4)), truck = TRUCK.slice(0, r.int(1, 3));
        if (own.length < 2) return null;
        var all = 1 + own.length + 1 + plane.length + 1 + truck.length, job = 1 + own.length + 2, a = 1 + plane.length, b = 1 + truck.length;
        function sum(d) { return d[0] * job + d[1] * a + d[2] * b; }
        var one = [r.int(4, 12), r.int(2, 6), r.int(1, 3)], all2 = small ? [r.int(14, 24), r.int(12, 20), r.int(2, 4)] : [10 * r.int(20, 90), r.int(7, 15), r.int(3, 6)];
        if (one[1] > one[0] || all2[1] > all2[0] || all2[1] <= one[1] || all2[2] < one[2] || all2[0] <= one[0]) return null;
        var l = one[0] * all, t = sum(one), l2 = all2[0] * all, t2 = sum(all2);
        if ((l < t ? 'list' : l > t ? 'tables' : 'same') !== less || (small ? l2 >= t2 : l2 <= t2)) return null;
        return { own: own, plane: plane, truck: truck, all: all, job: job, a: a, b: b, days: [one, all2], list: [l, l2], tables: [t, t2] };
      });
      var WHO = ['the list', 'the three tables', 'both the same'], when = ['After the first day', 'After the winter'];
      function cells(i) {
        var d = it.days[i], lead = when[i] + ', ';
        return [num('the list', it.list[i], [[d[0] * it.job, lead + 'the list: how many columns does List have?'], [d[0] * (it.all - 1), lead + 'the list: the number of the job is a column too.'], [d[0] + it.all, lead + 'the list: rows times columns.'], [it.tables[i], lead + 'the list: that is the sum for the three tables.']]),
          num('the three tables', it.tables[i], [[d[0] * it.job, lead + 'the three tables: that is Job alone.'], [d[0] * it.job + d[1] * (it.a - 1) + d[2] * (it.b - 1), lead + 'the three tables: the key of a table is a column too.'], [d[0] * (it.job - 2) + d[1] * it.a + d[2] * it.b, lead + 'the three tables: a foreign key is a column of Job too.'],
            [d[0] * it.job + d[0] * it.a + d[0] * it.b, lead + 'the three tables: does each job get a row in Plane and in Truck?'], [(d[0] + d[1] + d[2]) * it.all, lead + 'the three tables: each of them has its own number of columns.'], [it.list[i], lead + 'the three tables: count each of them alone, and then add.']])];
      }
      function fewer(i) {
        var l = it.list[i], t = it.tables[i], right = WHO[l < t ? 0 : l > t ? 1 : 2];
        return pick(when[i].toLowerCase(), WHO, right, others(WHO, right).map(function (w) { return [w, when[i] + ': put your two numbers side by side.']; }));
      }
      var d1 = it.days[0], d2 = it.days[1];
      function work(d) { return nf(d[0]) + ' × ' + it.job + ' + ' + d[1] + ' × ' + it.a + ' + ' + d[2] + ' × ' + it.b; }
      return {
        spec: { own: it.own, plane: it.plane, truck: it.truck, days: it.days },
        stem: [
          P('Before a plane takes off in winter, a truck sprays the ice off its wings. An airport keeps a list with a row for each job:'),
          DB([REL('List', ['_job_no'].concat(it.own, ['type'], it.plane, ['truck_no'], it.truck))]),
          P('In 3NF there are three tables:'),
          DB([REL('Job', ['_job_no'].concat(it.own, ['type*', 'truck_no*'])), REL('Plane', ['_type'].concat(it.plane)), REL('Truck', ['_truck_no'].concat(it.truck))]),
          TABLE(['', 'jobs', 'types of plane', 'trucks'], [['after the first day'].concat(d1.map(nf)), ['after the winter'].concat(d2.map(nf))])
        ],
        parts: [
          part('How many cells are filled after the first day? Count rows times columns, without the heads.', [cells(0)], { why: 'The list: ' + nf(d1[0]) + ' × ' + it.all + ' = ' + nf(it.list[0]) + '. The three tables: ' + work(d1) + ' = ' + nf(it.tables[0]) + '.' }),
          part('And how many after the winter?', [cells(1)], { why: 'The list: ' + nf(d2[0]) + ' × ' + it.all + ' = ' + nf(it.list[1]) + '. The three tables: ' + work(d2) + ' = ' + nf(it.tables[1]) + '.' }),
          part('Which needs fewer cells?', [[fewer(0), fewer(1)]], { why: small ? 'Here nearly every plane is of another type, so Plane stays nearly as long as Job. Room is not the reason for the cut: in the three tables each fact about a plane or a truck stands in one place.' : 'The more jobs there are, the more often the list repeats the same facts about a plane and a truck. In the three tables each of these facts stands in one place, and that is the reason for the cut, more than the room.' }),
          part('One more plane is cleared of ice. Its type and its truck are known already. How many more cells get filled?', [[
            num('in the list', it.all, [[1, 'The list: how many cells does one row have?'], [it.job, 'The list: count the columns of List.'], [it.all - 1, 'The list: the number of the job is a column too.'], [2, 'The list: does it leave out what it has written before?']]),
            num('in the three tables', it.job, [[it.job + it.a + it.b, 'The three tables: do Plane and Truck get a new row?'], [it.all, 'The three tables: which table gets a new row, and how wide is it?'], [it.job - 2, 'The three tables: a foreign key is a column of Job too.'], [it.job + it.a, 'The three tables: is the type of the plane new?'], [it.job - 1, 'The three tables: the number of the job is a column too.'], [3, 'The three tables: do all of them get a new row?'], [1, 'The three tables: how many cells does one row have?']])
          ]])
        ]
      };
    }
  });

  // ---------- question 6: a list is cut into two tables that share one column ----------
  // on: the column that both tables keep. lucky: today this column would do, but not on every day
  var OVENS = ['A', 'B', 'C', 'D'], HOURS = ['7:30', '8:15', '9:00', '9:45', '10:30', '11:15', '12:00', '13:30', '14:15', '15:00'];
  var WHEN = { load: 'on every day', oven: 'only while no oven has a second load', starts: 'only while no two loads start at the same time' };
  kind('A3.2.6', {
    id: 'forgot', q: 6, land: 2, form: 'Sabo', bug: true, tag: 'one column that was forgotten', keeps: 'two tables and one column that both have', list: range(0, 60),
    make: function (r, item) {
      var on = ['oven', 'starts', 'oven', 'load', 'oven', 'starts'][item % 6], lucky = on !== 'load' && Math.floor(item / 6) % 5 === 4 || item % 12 === 4;
      var it = until(function () {
        var L = r.int(3, 4), loads = range(1, L + 1).map(function (n) { return { n: n, oven: r.pick(OVENS.slice(0, L)), h: 0 }; }), h = 0;
        loads.forEach(function (l, i) { if (i && !(on === 'starts' && r.bool(0.5))) h += r.int(1, 2); l.h = h; });
        if (h > 8 || uniq(loads.map(function (l) { return l.oven + l.h; })).length < L) return null;
        function key(l) { return on === 'load' ? l.n : on === 'oven' ? l.oven : l.h; }
        var twice = uniq(loads.map(key)).length < L, ovens = uniq(loads.map(function (l) { return l.oven; })).length, hours = uniq(loads.map(function (l) { return l.h; })).length;
        if (on !== 'load' && twice === lucky) return null;
        if (on === 'load' && (ovens === L || (item % 12 < 6 && hours === L && r.bool(0.7)))) return null;
        if (on === 'oven' && hours < L) return null;      // a second meaning is kept out: here only the oven can come twice
        if (on === 'starts' && ovens < 2) return null;
        var nos = up(r.sample(range(11, 70), 9)), trays = [], sizes = loads.map(function () { return r.int(1, 3); }), N = sizes.reduce(function (a, b) { return a + b; }, 0);
        if (N < 6 || N > 8) return null;
        var some = r.shuffle(nos.slice(0, N)), at = 0;
        loads.forEach(function (l, i) { up(some.slice(at, at + sizes[i])).forEach(function (t) { trays.push({ no: t, l: l }); }); at += sizes[i]; });
        function out(ls, ts) { return ls.reduce(function (s, l) { return s + count(ts, function (t) { return key(t.l) === key(l); }); }, 0); }
        var cold = r.pick(loads), named = count(trays, function (t) { return key(t.l) === key(cold); }), real = count(trays, function (t) { return t.l === cold; });
        if (twice && named === real) return null;
        // one more load: it takes an oven, or a time, that another load has today
        var like = r.pick(loads), extra = { n: L + 1, oven: on === 'starts' ? r.pick(OVENS.slice(0, L)) : like.oven, h: on === 'starts' ? like.h : h + r.int(1, 1) };
        if (on === 'starts' && loads.some(function (l) { return l.h === extra.h && l.oven === extra.oven; })) return null;
        if (on === 'starts' && like.h !== h) return null;      // the last hour of the list: later than that nobody can begin at the same time
        var k = r.int(1, 2), late = nos.slice(N, N + k).map(function (t) { return { no: t, l: extra }; });
        if (late.length < k) return null;
        var all = loads.concat([extra]), every = trays.concat(late);
        return { loads: loads, trays: trays, N: N, out: out(loads, trays), cold: cold, named: named, real: real, extra: extra, late: late, k: k, then: out(all, every), twice: twice };
      });
      var bad = it.out - it.N, bad2 = it.then - it.N - it.k, more = it.extra, col = mono(on);
      function H(l) { return HOURS[l.h]; }
      var Load = REL('Load', ['_load', 'oven', 'starts']), Tray = REL('Tray', ['_tray', on + (on === 'load' ? '*' : '')]), ts = it.late.map(function (t) { return String(t.no); });
      var WAYS_ = [WHEN.load, WHEN.oven, WHEN.starts];
      return {
        spec: { clean: it.trays.map(function (t) { return [t.no, t.l.n, t.l.oven, H(t.l)]; }), on: on, cold: it.cold.n, late: it.late.map(function (t) { return [t.no, t.l.n, t.l.oven, H(t.l)]; }) },
        stem: [
          P('A hospital cleans its instruments with hot steam. They lie on trays, and the trays go into an oven. All trays that are in an oven together are one **load**. An oven takes one load at a time.'),
          DB([ROWS('List', ['_tray', 'load', 'oven', 'starts'], it.trays.map(function (t) { return [t.no, t.l.n, t.l.oven, H(t.l)]; }))]),
          P('Somebody cuts this list into two tables, with each row once, and throws the list away:'),
          DB([Load, Tray]),
          P('To get the list back, every row of `Load` is put beside every row of `Tray` that says the same in the column ' + col + '.')
        ],
        parts: [
          part('How many rows come out?', [[num('rows', it.out, [[it.N, 'Take the loads one by one. For each of them, count the trays that fit in the column ' + col + '.'], [it.N * it.loads.length, 'Only rows that agree in the column ' + col + ' are put together.'], [it.loads.length, 'A load can have more than one tray.'], [it.N + it.loads.length, 'The rows are put side by side, not one under the other.']])]],
            { show: [TABLE(['load', 'the trays that are put beside it', 'rows'], it.loads.map(function (l) { var fit = it.trays.filter(function (t) { return on === 'load' ? t.l === l : on === 'oven' ? t.l.oven === l.oven : t.l.h === l.h; }); return [String(l.n), and(fit.map(function (t) { return String(t.no); })), String(fit.length)]; }))] }),
          part('How many of these rows never happened?', [[num('rows', bad, [[it.out, 'Some of these rows stand in the list too.'], [it.N, 'Those are the rows of the list. They did happen.'], [0, 'Does a tray come out beside more than one load?'], [it.loads.length, 'Take away the rows that stand in the list.'], [bad + 1, 'Take away the rows that stand in the list.'], [bad - 1, 'Take away the rows that stand in the list.'], [1, 'Put each tray beside its own load first. What is left?']])]],
            { why: 'The list had ' + it.N + ' rows, and ' + it.out + (it.out === 1 ? ' comes' : ' come') + ' out. ' + (bad ? 'A tray now stands beside a load that it was never in.' : 'Each tray stands beside its own load, as in the list.') }),
          part('Load ' + it.cold.n + ' did not get hot enough, and its trays have to come back. How many trays do the two tables name for it? And how many were really in it?', [[
            num('named', it.named, [[it.real, 'Named: the list is gone. Use the column ' + col + ' of the two tables.'], [it.out, 'Named: look at load ' + it.cold.n + ' only.'], [it.N, 'Named: that would be all trays of the day.'], [1, 'Named: how many trays fit to this load in the column ' + col + '?'], [0, 'Named: how many trays fit to this load in the column ' + col + '?']]),
            num('really in it', it.real, [[it.named, 'Really: count in the list at the top.'], [it.N, 'Really: that would be all trays of the day.'], [1, 'Really: count in the list at the top.'], [0, 'Really: count in the list at the top.']])
          ]], { why: it.named === it.real ? 'The right trays come back.' : 'Too many trays come back, and nobody can say which of them are the right ones.' }),
          part('There is one more load on this day: load ' + more.n + ', at ' + H(more) + ' in oven ' + more.oven + ', with ' + (it.k === 1 ? 'tray ' : 'the trays ') + and(ts) + '. How many rows come out of the two tables then, and how many of them never happened?', [[
            num('come out', it.then, [[it.out + it.k, 'Come out: does the new load fit to other trays as well, and the new ' + (it.k === 1 ? 'tray' : 'trays') + ' to other loads?'], [it.out, 'Come out: the new ' + (it.k === 1 ? 'tray makes' : 'trays make') + ' rows too.'], [it.N + it.k, 'Come out: for each load, count the trays that fit in the column ' + col + '.'], [it.out + 1, 'Come out: for each load, count the trays that fit in the column ' + col + '.']]),
            num('never happened', bad2, [[bad, 'Never happened: does the new load change something for the others?'], [0, 'Never happened: is there a tray beside a load that it was not in?'], [it.then, 'Never happened: some of these rows did happen.'], [it.k, 'Never happened: the new ' + (it.k === 1 ? 'tray was' : 'trays were') + ' really in the new load.'], [it.N + it.k, 'Never happened: those are the rows that did happen.']])
          ]]),
          part('When does this cut give the right list back?', [[pick('the right list', WAYS_, WHEN[on], others(WAYS_, WHEN[on]).map(function (w) { return [w, w === WHEN.load ? 'Look at your answers for the later load. Did every row really happen?' : 'The two tables meet in the column ' + col + '. When can a tray fit to two loads?']; }))]],
            { why: on === 'load' ? '`load` is the key of `Load`, so each tray fits to one load only. A cut is safe when the column that both tables keep is the key of one of them.' : 'The column ' + col + ' is no key of `Load`, so two loads can have the same value there. `Tray` has to keep `load`, the key of the other table, as its foreign key.' + (bad ? '' : ' Today the cut looked right only by luck.') })
        ]
      };
    }
  });

  // ---------- question 7: a price in the shop, and a price on an order ----------
  var WOODS = ['oak', 'birch', 'beech', 'ash', 'spruce', 'maple'], DATES = ['12 May', '14 May', '15 May', '18 May', '20 May', '21 May', '25 May'];
  // what else stands in Line: nothing more, the kind of the wood, the day of the order, or what the line comes to
  var EXTRA = ['none', 'kind', 'sum', 'none', 'day', 'sum'], FORM = { none: '3NF', kind: '1NF', day: '1NF', sum: '2NF' };
  kind('A3.2.6', {
    id: 'once', q: 7, land: 3, form: 'Why like that?', tag: 'one name, two tables', keeps: 'one value, its key', list: range(0, 60),
    make: function (r, item) {
      var x = EXTRA[item % 6];
      var it = until(function () {
        var kinds = r.sample(WOODS, 4), nos = up(r.sample(range(1, 10), 4)), now = r.sample(range(7, 18), 4), first = r.int(11, 60), lines = [];
        range(0, 3).forEach(function (o) { up(r.sample([0, 1, 2, 3], 2)).forEach(function (w) { lines.push({ o: first + o, w: w, n: r.int(2, 6), p: now[w] }); }); });
        var old = {}; lines.forEach(function (l) { if (l.o === first) { old[l.w] = now[l.w] + r.pick([-3, -2, -1, 1, 2]); l.p = old[l.w]; } else if (l.o === first + 1 && old[l.w] !== undefined && r.bool()) l.p = old[l.w]; });
        var mine = lines.slice(0, 2), other = lines.slice(2), back = r.pick(mine);
        var paid = mine[0].n * mine[0].p + mine[1].n * mine[1].p, today = mine[0].n * now[mine[0].w] + mine[1].n * now[mine[1].w];
        var later = now[back.w] + r.pick([1, 2, 3]);
        if (paid === today || later === back.p || mine[0].p === mine[1].p || mine[0].n === mine[1].n || other.every(function (l) { return !has([mine[0].w, mine[1].w], l.w); })) return null;
        if (now.some(function (p) { return p < 5; }) || back.p < 4 || has([mine[0].n, mine[1].n], back.p)) return null;
        return { kinds: kinds, nos: nos, now: now, lines: lines, mine: mine, back: back, paid: paid, today: today, later: later, first: first, days: r.sample(range(0, 7), 3).sort() };
      });
      var cols = ['_order_no*', '_wood_no*'].concat(x === 'day' ? ['day'] : x === 'kind' ? ['kind'] : [], ['baskets', 'price'], x === 'sum' ? ['sum'] : []), o = it.first, b = it.back, A = it.mine, k = it.kinds;
      var rows = it.lines.map(function (l) { return [l.o, it.nos[l.w]].concat(x === 'day' ? [DATES[it.days[l.o - o]]] : x === 'kind' ? [k[l.w]] : [], [l.n, l.p], x === 'sum' ? [l.n * l.p] : []); });
      var FORMS = ['1NF', '2NF', '3NF'], left = ['baskets', 'price'].concat(x === 'none' ? [] : [x]).sort(), leave = left.concat(['none']), goes = x;
      function calc(f) { return A.map(function (l) { return l.n + ' × ' + f(l); }).join(' + '); }
      return {
        spec: { wood: k.map(function (name, i) { return [it.nos[i], name, it.now[i]]; }), cols: cols.map(function (c) { return c.replace(/[_*]*$/, '').replace(/^_/, ''); }), line: rows, order: o, kind: k[b.w], later: it.later },
        stem: [
          P('A shop sells firewood by the basket. Its prices go up and down. Two of its tables:'),
          DB([ROWS('Wood', ['_wood_no', 'kind', 'price'], k.map(function (name, i) { return [it.nos[i], name, it.now[i]]; })), ROWS('Line', cols, rows)]),
          P('`price` is the price of one basket, in dollars. Wood has the prices of today.' + (x === 'sum' ? ' `sum` is `baskets` times `price`.' : ''))
        ],
        parts: [
          part('From tomorrow a basket of **' + k[b.w] + '** costs $' + it.later + '. Next week the customer of order ' + o + ' brings one basket of ' + k[b.w] + ' back, and gets back what was paid for it. How much is that?', [[
            num('dollars', b.p, [[it.later, 'That is the price of next week. Which price was paid?'], [it.now[b.w], 'That is the price of today. Which price was paid?'], [b.p * b.n, 'That is for all baskets of this line. One of them comes back.'], [A[0] === b ? A[1].p : A[0].p, 'That is the other line of this order.'], [b.n, 'That is the number of baskets.']])
          ]], { why: 'The row of order ' + o + ' in `Line` says what one basket cost at that time. It does not change when the shop writes a new price into `Wood`.' }),
          part('A helper says: “The price stands twice,” and wants to take `price` out of Line and look it up in Wood. What did order ' + o + ' cost? And what would come out for it today?', [
            [num('it cost', it.paid, [[it.today, 'It cost: those are the prices of today. What was paid?'], [A[0].p + A[1].p, 'It cost: each line has more than one basket.'], [A[0].n * A[0].p, 'It cost: the order has two lines.'], [A[1].n * A[1].p, 'It cost: the order has two lines.']])],
            [num('comes out today', it.today, [[it.paid, 'Today: look up each price in Wood.'], [it.now[A[0].w] + it.now[A[1].w], 'Today: each line has more than one basket.'], [A[0].n * it.now[A[0].w], 'Today: the order has two lines.'], [A[1].n * it.now[A[1].w], 'Today: the order has two lines.']])]
          ], { why: 'It cost ' + calc(function (l) { return l.p; }) + ' = ' + it.paid + ' dollars. With the prices of today it is ' + calc(function (l) { return it.now[l.w]; }) + ' = ' + it.today + '. So the two columns have one name and hold two facts: what a basket costs now, and what it cost in this order.' }),
          part('Which is the highest form that Line has reached? And which column has to leave for the third form?', [[
            pick('form', FORMS, FORM[x], others(FORMS, FORM[x]).map(function (f) { return [f, x === 'none' ? 'Form: on what does each column depend? Ask this about `price` too.' : f === '3NF' ? 'Form: is there a column that does not need the whole key, or that can be found from other columns?' : x === 'sum' ? 'Form: is there a column that needs only a part of the key?' : 'Form: does each column need the whole key?']; })),
            pick('has to leave', leave, goes, others(leave, goes).map(function (c) { return [c, 'Leave: ' + (c === 'price' ? 'does the price in this order change when the shop changes its price?' : c === 'baskets' ? 'can the number of baskets be found without the whole key?' : 'can each value be found only with the whole key, and not from other columns?')]; }))
          ]], { why: { none: 'The price in `Line` depends on the whole key, the order with the wood, just as the number of baskets does.', kind: '`kind` depends on `wood_no` alone, which is a part of the key. `price` depends on the whole key and stays.', day: '`day` depends on `order_no` alone, which is a part of the key. It belongs into the table of the orders. `price` depends on the whole key and stays.', sum: '`sum` depends on `baskets` and `price`, which are no key: it can be worked out at any time. `price` depends on the whole key and stays.' }[x] })
        ]
      };
    }
  });

  // ---------- question 9: a list, its rules, and four tables ----------
  // one and two: a table, its key, and the words for one of its things. by: both together. top: the table that comes in the third step.
  // link: which of the first two tables the third one hangs on, and the rule that says so. cols: a column, the table it belongs to, the rule,
  // and how one asks for it, where “the weight_t of a machine” would not do. A rule never goes against what everybody knows: a text has
  // one author and a machine one owner, whatever the list says, so these two are not in here
  var LISTS = [
    { say: 'A list of space flights has a row for each astronaut on each flight:', name: 'Crew', one: ['Flight', 'flight_no', 'flight'], two: ['Astronaut', 'astronaut_no', 'astronaut'], by: 'Flies', top: ['Agency', 'agency', 'agency'],
      link: { two: 'Each astronaut works for one agency.', one: 'Each flight is run by one agency.' },
      lost: { by: 'who was on which flight', two: 'who an astronaut works for', one: 'which agency runs a flight' },
      cols: [['starts_on', 'one', 'Each flight starts on one day.', 'on which day a flight starts'], ['rocket', 'one', 'Each flight uses one rocket.'], ['job', 'by', 'On each flight an astronaut gets one job.'], ['job', 'two', 'An astronaut has the same job on every flight.'], ['seat', 'by', 'On each flight an astronaut gets one seat.'],
        ['suit', 'two', 'Each astronaut has one suit, for all flights.'], ['suit', 'by', 'For each flight an astronaut gets a new suit.'], ['patch', 'one', 'Each flight has one patch for the sleeves of its crew.'], ['patch', 'top', 'Each agency has one patch for the sleeves of its people.'], ['head_office', 'top', 'Each agency has its head office in one town.', 'in which town an agency has its head office'], ['language', 'top', 'Each agency works in one language.'], ['language', 'one', 'On each flight the whole crew speaks one language.']] },
    { say: 'A firm runs fireworks. Its list has a row for each kind of rocket in each show:', name: 'Fired', one: ['Show', 'show_no', 'show'], two: ['Rocket', 'rocket_no', 'kind of rocket'], by: 'Uses', top: ['Maker', 'maker', 'maker'],
      link: { two: 'Each kind of rocket comes from one maker.', one: 'All rockets of a show come from one maker.' },
      lost: { by: 'which kinds of rocket a show had', two: 'who makes a kind of rocket', one: 'who made the rockets of a show' },
      cols: [['day', 'one', 'Each show is on one day.'], ['music', 'one', 'Each show has one piece of music.'], ['pieces', 'by', 'For each show the firm buys a number of rockets of each kind.'], ['colour', 'two', 'A kind of rocket always has the same colour.'], ['height_m', 'two', 'A kind of rocket always climbs to the same height.', 'how high a kind of rocket climbs'], ['height_m', 'one', 'For each show the city allows one greatest height.', 'how high rockets may climb in a show'],
        ['price', 'top', 'A maker asks the same price for all its rockets.', 'what a maker asks for a rocket'], ['price', 'two', 'A kind of rocket always has the same price.'], ['price', 'by', 'For each show the price of each kind is agreed again.'], ['goes_up_at', 'by', 'In each show a kind of rocket goes up at one moment.'], ['country', 'top', 'Each maker is in one country.'], ['phone', 'top', 'Each maker has one telephone.', 'the telephone of a maker']] },
    { say: 'Zoos send animals to one another. Their list has a row for each animal on each trip:', name: 'Moved', one: ['Trip', 'trip_no', 'trip'], two: ['Animal', 'animal_no', 'animal'], by: 'Rides', top: ['Zoo', 'zoo', 'zoo'],
      link: { two: 'Each animal belongs to one zoo.', one: 'Each trip goes to one zoo.' },
      lost: { by: 'which animals were on a trip', two: 'to which zoo an animal belongs', one: 'to which zoo a trip went' },
      cols: [['day', 'one', 'Each trip is on one day.'], ['lorry', 'one', 'Each trip uses one lorry.'], ['weight_kg', 'by', 'Before each trip an animal is weighed again.'], ['crate', 'two', 'Each animal has one crate, for all its trips.'], ['crate', 'by', 'For each trip an animal gets another crate.'], ['born_on', 'two', 'Each animal was born on one day.', 'when an animal was born'],
        ['country', 'top', 'Each zoo is in one country.'], ['phone', 'top', 'Each zoo has one telephone.', 'the telephone of a zoo'], ['phone', 'one', 'On each trip there is one telephone on board.', 'the telephone on board of a trip'], ['vet', 'top', 'Each zoo has one vet.'], ['vet', 'one', 'One vet goes with each trip.', 'which vet went with a trip'], ['food', 'two', 'An animal always gets the same food.'], ['food', 'by', 'For each trip the food of each animal is chosen again.']] },
    { say: 'A school keeps a list of its exams, with a row for each text in each exam:', name: 'Given', one: ['Exam', 'exam_no', 'exam'], two: ['Text', 'text_no', 'text'], by: 'Holds', top: ['Teacher', 'teacher', 'teacher'],
      link: { two: 'Each text was found by one teacher.', one: 'Each exam has one teacher in charge.' },
      lost: { by: 'which texts were in an exam', two: 'which teacher found a text', one: 'who is in charge of an exam' },
      cols: [['day', 'one', 'Each exam is on one day.'], ['hall', 'one', 'Each exam is in one hall.'], ['minutes', 'one', 'Each exam lasts a number of minutes.', 'how long an exam lasts'], ['minutes', 'by', 'In each exam a text gets a number of minutes.'], ['place', 'by', 'In each exam a text stands at one place.'], ['points', 'by', 'For each exam the points of each text are set again.'],
        ['points', 'two', 'A text always brings the same number of points.', 'how many points a text brings'], ['words', 'two', 'Each text has a number of words.', 'how long a text is'], ['title', 'two', 'Each text has one title.'], ['language', 'top', 'Each teacher teaches one language.', 'which language a teacher teaches'], ['room', 'top', 'Each teacher has one room.'], ['phone', 'top', 'Each teacher has one telephone.', 'the telephone of a teacher']] },
    { say: 'A firm makes talking books. Its list has a row for each voice in each book:', name: 'Heard', one: ['Book', 'book_no', 'book'], two: ['Voice', 'voice_no', 'voice'], by: 'Reads', top: ['Studio', 'studio', 'studio'],
      link: { two: 'Each voice works in one studio.', one: 'Each book is recorded in one studio.' },
      lost: { by: 'which voices read a book', two: 'in which studio a voice works', one: 'where a book was recorded' },
      cols: [['title', 'one', 'Each book has one title.'], ['comes_out', 'one', 'Each book comes out on one day.', 'when a book comes out'], ['role', 'by', 'In each book a voice reads one role.'], ['minutes', 'by', 'In each book a voice speaks for a number of minutes.'], ['minutes', 'one', 'Each book lasts a number of minutes.', 'how long a book lasts'], ['fee', 'two', 'A voice gets the same fee for every book.'], ['fee', 'top', 'A studio pays everybody the same fee.', 'what a studio pays'], ['fee', 'by', 'For each book the fee of each voice is agreed again.'],
        ['language', 'one', 'Each book is read in one language.'], ['town', 'top', 'Each studio is in one town.'], ['microphone', 'top', 'A studio has one kind of microphone for everybody.', 'which microphones a studio has'], ['microphone', 'two', 'Each voice always brings the same microphone.']] },
    { say: 'Roads are mended with hired machines. A list has a row for each machine at each site:', name: 'Worked', one: ['Site', 'site_no', 'site'], two: ['Machine', 'machine_no', 'machine'], by: 'Stands', top: ['Firm', 'firm', 'firm'],
      link: { two: 'Each machine belongs to one firm.', one: 'At each site one firm does the work.' },
      lost: { by: 'which machines were at a site', two: 'to which firm a machine belongs', one: 'which firm works at a site' },
      cols: [['road', 'one', 'Each site is on one road.'], ['begins_on', 'one', 'At each site the work begins on one day.', 'when the work at a site begins'], ['days', 'by', 'At each site a machine stays for a number of days.'], ['days', 'one', 'At each site the work takes a number of days.', 'how many days the work at a site takes'], ['price', 'two', 'A machine always has the same price for a day.'], ['price', 'by', 'For each site the price of each machine is agreed again.'],
        ['phone', 'top', 'Each firm has one telephone.', 'the telephone of a firm'], ['phone', 'one', 'Each site has one telephone.', 'the telephone of a site'], ['weight_t', 'two', 'A machine always has the same weight.', 'how heavy a machine is'], ['driver', 'by', 'At each site a machine gets one driver.'], ['driver', 'two', 'A machine has the same driver at every site.'],
        ['town', 'top', 'Each firm has its office in one town.', 'in which town a firm has its office'], ['helmet', 'top', 'Each firm has helmets of one colour.', 'which helmets a firm has'], ['helmet', 'one', 'At each site all helmets have one colour.', 'which helmets a site has']] }
  ];
  kind('A3.2.6', {
    id: 'four', q: 9, land: 3, form: 'Translate', tag: 'from a list to four tables', keeps: 'rules in sentences', list: range(0, 60),
    make: function (r, item) {
      var s = LISTS[item % 6], hangs = Math.floor(item / 6) % 5 < 3 ? 'two' : 'one', tops = 1 + Math.floor(item / 6) % 2, gone = ['top', 'one', 'two'][Math.floor(item / 12) % 3];      // gone: the column that the friend forgets
      var it = until(function () {
        var c = r.sample(s.cols, 4), own = c.map(function (x) { return x[1]; }), n = function (w) { return count(own, function (x) { return x === w; }); };
        return uniq(c.map(function (x) { return x[0]; })).length === 4 && n('top') === tops && n('by') >= 1 && n('one') + n('two') >= 1 ? c : null;
      });
      var TOP = s.top[0], fk = s.top[1], first = { one: s.one[0], two: s.two[0], by: s.by, top: s[hangs][0] }, cols = r.shuffle(it.concat([[fk, hangs, s.link[hangs]]])), three = [s.one[0], s.two[0], s.by], four = three.concat([TOP]);
      function choice(c) { // after the second step
        var name = mono(c[0]), right = first[c[1]], lead = name + ': ', via = c[1] === 'top';
        return pick(name, three, right, others(three, right).map(function (t) {
          if (via) return [t, lead + 'it hangs on ' + mono(fk) + '. In which table does ' + mono(fk) + ' stand after this step?'];
          if (c[1] === 'by') return [t, lead + 'can it be found from the ' + (t === s.one[0] ? s.one[2] : s.two[2]) + ' alone?'];
          return [t, lead + (t === s.by ? 'does it need both numbers of the key?' : 'is it a fact about the ' + (c[1] === 'one' ? s.one[2] : s.two[2]) + ' or about the ' + (c[1] === 'one' ? s.two[2] : s.one[2]) + '?')];
        }));
      }
      function step(c) { // in the third step
        var name = mono(c[0]), moves = 'moves to ' + TOP, stays = 'stays', right = c[1] === 'top' ? moves : stays;
        return pick(name, [moves, stays], right, [[right === moves ? stays : moves, name + ': ' + (right === moves ? 'can it be found from ' + mono(fk) + ', which is no key of its table?' : 'does its rule say anything about the ' + s.top[2] + '?')]]);
      }
      var rest = it.slice(), keep = { top: [fk, first.top, s.lost[hangs]], one: [s.one[1], s.by, s.lost.by], two: [s.two[1], s.by, s.lost.by] }[gone];
      var still = r.pick(it.filter(function (c) { return c[1] !== 'by'; })), thing = s[still[1]][2];      // a fact that can still be found
      var ends4 = three.map(function (t) { return t + ' and ' + TOP; }).concat(['only ' + TOP]), lost = r.shuffle([s.lost[hangs], s.lost.by, still[3] || 'the ' + still[0] + ' of ' + (/^[aeiou]/.test(thing) ? 'an ' : 'a ') + thing]), ends = {};
      four.forEach(function (t) { ends[t] = []; });
      it.forEach(function (c) { ends[c[1] === 'top' ? TOP : first[c[1]]].push(c[0]); });
      ends[first.top].push(fk + '*');
      var model = [REL(s.one[0], ['_' + s.one[1]].concat(ends[s.one[0]])), REL(s.two[0], ['_' + s.two[1]].concat(ends[s.two[0]])), REL(s.by, ['_' + s.one[1] + '*', '_' + s.two[1] + '*'].concat(ends[s.by])), REL(TOP, ['_' + fk].concat(ends[TOP]))];
      return {
        spec: { list: [s.one[1], s.two[1]].concat(cols.map(function (c) { return c[0]; })), rules: cols.map(function (c) { return [c[0], c[2]]; }), three: [[s.one[0], s.one[1]], [s.two[0], s.two[1]]], both: s.by, top: TOP, asked: rest.map(function (c) { return c[0]; }), gone: [keep[0], keep[1]], lost: lost },
        stem: [
          P(s.say),
          DB([REL(s.name, ['_' + s.one[1], '_' + s.two[1]].concat(cols.map(function (c) { return c[0]; })))]),
          TABLE(['column', 'its rule'], cols.map(function (c) { return [mono(c[0]), c[2]]; }), 'The rules for the other five columns')
        ],
        parts: [
          part('In the step to 2NF, what needs only a part of the key moves out. Then there are three tables: ' + s.one[0] + ' with the key ' + mono(s.one[1]) + ', ' + s.two[0] + ' with the key ' + mono(s.two[1]) + ', and ' + s.by + ' with both. Where does each column stand now? One mark for the first two, and one for the other three.',
            [[choice(cols[0]), choice(cols[1])], [choice(cols[2]), choice(cols[3]), choice(cols[4])]]),
          part('In the step to 3NF a fourth table comes, ' + TOP + ', with the key ' + mono(fk) + '. What happens to the other four columns? One mark for the first two, and one for the last two.', [[step(rest[0]), step(rest[1])], [step(rest[2]), step(rest[3])]]),
          part('At the end, which tables have the column ' + mono(fk) + '?', [[pick('the column stands in', ends4, first.top + ' and ' + TOP, others(ends4, first.top + ' and ' + TOP).map(function (t) { return [t, t === 'only ' + TOP ? 'Then no other table could say which ' + s.top[2] + ' belongs to its rows. Which one has to?' : 'Read the rule for ' + mono(fk) + ' once more. What has one ' + s.top[2] + '?']; }))]],
            { show: [DB(model)], why: 'It is the key of ' + TOP + ', and it stays behind in ' + first.top + ' as a foreign key. There it says which ' + s.top[2] + ' belongs to each row.' }),
          part('A friend makes the same four tables, but ' + (gone === 'top' ? mono(fk) + ' stands only in ' + TOP : 'forgets ' + mono(keep[0]) + ' in ' + keep[1]) + '. What can nobody find out any more?', [[pick('lost', lost, keep[2], others(lost, keep[2]).map(function (l) { return [l, 'Which table says that? Is everything for it still there?']; }))]],
            { why: 'Without ' + mono(keep[0]) + ', no row of ' + keep[1] + ' says any more to which row of ' + (gone === 'top' ? TOP : gone === 'one' ? s.one[0] : s.two[0]) + ' it belongs.' })
        ]
      };
    }
  });
});
