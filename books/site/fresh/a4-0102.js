/* The fresh questions of flat A4.1.2, Hardware for machine learning. Only the page of this flat loads this script: see "Fresh questions" in site/README.md.
   All speeds, watts and prices are made up, and the questions say so. tools/fresh/a4_0102.py answers each question again in another way:
   it lets the belt run, adds up the electricity day by day, and reads the plans and the small ads sentence by sentence. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, seq = K.seq, P = K.P, TABLE = K.TABLE, nf = K.nf, range = K.range;
  K.listings('A4.1.2', {}, {});

  function until(f) { var tries = 0, x; do { x = f(); tries += 1; if (tries > 60000) throw new Error('no question after 60,000 tries'); } while (!x); return x; }
  function dec(x) { return Number(x.toFixed(6)); }                       // 0.1 and not 0.1000000001
  function whole(x) { return Math.abs(x - Math.round(x)) < 1e-9; }
  function near(x, places) { return Number(x.toFixed(places)); }         // as a learner would type a number that does not come out even
  function capital(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
  function zeros(l, v) { return [[dec(v * 10), l + 'count the zeros.'], [dec(v / 10), l + 'count the zeros.']]; }
  function and(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }

  // ---------- question 1: one small network, three machines, two jobs ----------
  // Of the 60, the chip is fast enough for both jobs, for deciding alone, for learning alone and for neither in 15 each
  var WEAR = [
    { open: 'A boxing glove has a chip that names each punch: straight, hook or uppercut.', one: 'punch', all: 'punches', chip: 'the chip in the glove', own: 'the laptop of the club', place: 'the glove', shut: 'The club is closed for ', ask: 'One punch lands.' },
    { open: 'A tap shoe has a chip that names each step: toe, heel or flap.', one: 'step', all: 'steps', chip: 'the chip in the shoe', own: 'the laptop of the theatre', place: 'the shoe', shut: 'The theatre is closed for ', ask: 'The dancer makes one step.' }
  ];
  var ENOUGH = ['deciding and learning', 'deciding, not learning', 'learning, not deciding', 'neither of the two'];
  kind('A4.1.2', {
    id: 'times', q: 1, land: 1, form: 'Compare', tag: 'learning, or deciding', keeps: 'one small network', list: range(0, 60),
    make: function (r, item) {
      var want = item % 4, can = want < 2, learns = want === 0 || want === 2, s = WEAR[Math.floor(item / 4) % 2], it = until(function () {
        var c = r.pick([4, 5, 8, 10, 20, 25, 40, 50]), gap = r.pick([0.1, 0.15, 0.2, 0.3, 0.4, 0.5]), hours = r.int(2, 24), night = r.int(6, 10), rounds = r.pick([20, 25, 30, 40, 50, 60]);
        var own = r.pick([500, 600, 800, 900, 1000, 1200, 1500, 2000, 3000, 4000]), looks = hours * 3600 * c, rows = looks / rounds, minutes = looks / own / 60;
        return (1 / c < gap) === can && Math.abs(1 / c - gap) > 0.01 && (hours < night) === learns && hours !== night && rows % 100 === 0 && rows >= 2000 && rows <= 60000 && whole(minutes) && minutes >= 3 && minutes <= 90 && minutes !== hours
          && { c: c, gap: gap, hours: hours, night: night, rounds: rounds, own: own, gpu: r.pick([50, 80, 100, 120, 200]) * 1000, looks: looks, rows: rows, minutes: minutes };
      });
      var one = dec(1 / it.c), chip = 'The chip: ', own = 'The laptop: ', again = 'how often does the network look at each ' + s.one + '?';
      var wrong = function (w) {   // the first of the two jobs that the choice gets wrong
        var d = (w < 2) !== can;
        return [ENOUGH[w], d ? 'Deciding: put your answer to the first question beside the time until the next ' + s.one + '.' : 'Learning: put your hours beside the hours in which the place is closed.'];
      };
      return {
        spec: { looks: [it.c, it.own, it.gpu], rows: it.rows, rounds: it.rounds, gap: it.gap, night: it.night },
        stem: [
          P(s.open + ' A small network does it, from the numbers of a sensor. When one ' + s.one + ' goes through the network once, we call that a look. Three machines could do the looks. The speeds are our own numbers.'),
          TABLE(['', s.chip, s.own, 'a rented GPU'], [['looks a second', nf(it.c), nf(it.own), nf(it.gpu)]])
        ],
        parts: [
          part(s.ask + ' How long does the chip need to decide which one it was?', [[num('the chip needs', one, [
            [it.c, 'That is how many looks it makes in a second. How long does one of them take?'], [1, 'In one second the chip makes more than one look.'],
            [it.rounds, 'To decide, how often does it look?'], [dec(it.rounds / it.c), 'To decide, how often does it look?'],
            [dec(one * 10), 'How many of these would fit into one second? Compare with the table.'], [dec(one / 10), 'How many of these would fit into one second? Compare with the table.'],
            whole(20000 / it.own) ? [dec(1 / it.own), 'That is the laptop.'] : null], { u: 'seconds' })]], { why: 'It makes ' + it.c + ' looks a second, and one ' + s.one + ' is one look: 1 ÷ ' + it.c + '.' }),
          part('Before that, the network had to learn from ' + nf(it.rows) + ' ' + s.all + ', each with its name, with ' + it.rounds + ' looks at each. How long does that take on the chip? And on the laptop?', [
            [num('on the chip', it.hours, [[it.hours * 3600, chip + 'those are seconds.'], [it.hours * 60, chip + 'those are minutes.'], [near(it.rows / it.c / 3600, 2), chip + again], [near(it.rows / it.c, 2), chip + again]].concat(zeros(chip, it.hours)), { u: 'hours' })],
            [num('on the laptop', it.minutes, [[it.minutes * 60, own + 'those are seconds.'], [near(it.minutes / 60, 2), own + 'those are hours.'], [near(it.rows / it.own / 60, 2), own + again], [near(it.rows / it.own, 2), own + again]].concat(zeros(own, it.minutes)), { u: 'minutes' })]
          ], { why: nf(it.rows) + ' × ' + it.rounds + ' = ' + nf(it.looks) + ' looks. The chip: ' + nf(it.looks) + ' ÷ ' + it.c + ' = ' + nf(it.hours * 3600) + ' seconds, and ÷ 3,600 makes hours. The laptop: ' + nf(it.looks) + ' ÷ ' + nf(it.own) + ' = ' + nf(it.minutes * 60) + ' seconds, and ÷ 60 makes minutes.' }),
          part('The next ' + s.one + ' may come after ' + it.gap + ' seconds, and the chip has to be ready for it. ' + s.shut + it.night + ' hours each night, and there is no other time for learning. For what is the chip fast enough?', [
            [pick('fast enough for', ENOUGH, ENOUGH[want], range(0, 4).map(wrong))]
          ], { why: 'Deciding takes ' + one + ' seconds, and the next ' + s.one + ' may come after ' + it.gap + '. Learning takes ' + it.hours + ' hours, and a night has ' + it.night + '. ' + [
            'Here the chip can do both.', 'So the laptop learns, and the finished network goes into ' + s.place + '.', 'It could learn in one night, but each name would come too late.', 'So ' + s.place + ' needs a faster chip, and another machine has to learn.'][want] })
        ]
      };
    }
  });

  // ---------- question 2: a plan in five lines, and a promise ----------
  // Of the 60, the line that breaks the promise is 2 in 25, 3 in 15, 4 in 10 and 5 in 10. While the line is down, hours are lost in 30
  var WATCH = [
    { open: 'A camera looks down on the breakfast room of a hotel. On each picture, a small network counts the free tables.', who: 'The hotel has promised its guests', house: 'the hotel', counts: 'counts the free tables', from: 6, to: 11 },
    { open: 'A camera hangs above a famous painting in a museum. On each picture, a small network counts the people who stand there.', who: 'The museum has promised its visitors', house: 'the museum', counts: 'counts the people', from: 10, to: 18 },
    { open: 'A camera looks at the terrace on top of a skyscraper. On each picture, a small network counts the people up there.', who: 'The owner has promised the visitors', house: 'the tower', counts: 'counts the people', from: 9, to: 21 }
  ];
  var PLANS = ['out', 'out', 'out', 'cable', 'cable', 'cable', 'proof', 'proof', 'teach', 'teach', 'look', 'look'], BREAKS = { out: 2, cable: 3, proof: 5, teach: 4, look: 2 };
  function clock(h) { return h === 12 ? 'noon' : h < 12 ? h + ' am' : h - 12 + ' pm'; }
  function planOf(sort, s, a) {
    var takes = 'The camera takes ' + a + ' pictures a second.', cable = 'They go through a cable to a small computer in the cellar of ' + s.house + '.', count = 'There the network ' + s.counts + ' on each of them.';
    var evening = 'At 11 pm it sends the numbers of the day to the head office';
    return {
      out: [takes, 'A small computer beside the camera sends them to a rented machine.', count, 'The rented machine writes down one number for each hour, and forgets the pictures.', evening + '.'],
      cable: [takes, cable, 'This computer sends them to a rented machine, where the network ' + s.counts + '.', 'The rented machine writes down one number for each hour, and forgets the pictures.', evening + '.'],
      proof: [takes, cable, count, 'The computer writes down one number for each hour.', evening + ', with one picture beside each number.'],
      teach: [takes, cable, 'There the network ' + s.counts + ' on each of them, and the computer writes down one number for each hour.', 'On Sundays it sends 500 of the pictures to the maker of the network, who uses them for more learning.', evening + '.'],
      look: [takes, 'A small computer in the cellar keeps them for a day, and the head office can look at them at any time.', 'In the same computer the network ' + s.counts + ' on each picture.', 'It writes down one number for each hour.', evening + '.']
    }[sort];
  }
  kind('A4.1.2', {
    id: 'where', q: 2, land: 1, form: 'Sabo', bug: true, tag: 'where the work is done', keeps: 'one day, one network', list: range(0, 60),
    make: function (r, item) {
      var sort = PLANS[item % 12], s = WATCH[Math.floor(item / 12) % 3], out = sort === 'out' || sort === 'cable', bad = BREAKS[sort], fits = (Math.floor(item / 2) + Math.floor(item / 12)) % 2 === 0, it = until(function () {
        var a = r.int(2, 8), each = r.int(4, 40) * 10000, line = r.pick([500, 600, 800, 1000, 1200, 1500, 2000]) * 1000, hours = r.int(2, 4), start = r.int(s.from, s.to - hours);
        return (a * each < line) === fits && Math.abs(a * each - line) > line / 8 && a * each < 3 * line && { a: a, each: each, line: line, hours: hours, start: start, all: a * each };
      });
      var plan = planOf(sort, s, it.a), hint = function (i) {
        if (i === 1) return 'Without pictures nobody can count. Does one of them leave ' + s.house + ' here?';
        if (i > bad && out) return 'Before this line, the pictures have left ' + s.house + ' already.';
        if (i === 5) return 'What travels here, a picture or a number?';
        if (plan[i - 1].indexOf('cable') >= 0) return 'Where does the cable end?';
        return 'Where does this happen? Does a picture go out here?';
      };
      return {
        spec: { plan: plan, down: [it.start, it.start + it.hours], a_second: it.a, each: it.each, line: it.line },
        stem: [
          P(s.open + ' ' + s.who + ' that no picture leaves ' + s.house + '. The head office is in another town, and it wants one number for each hour.'),
          P('Here is the plan for a day. The gecko has changed one line of it. The plan still looks clever.'),
          TABLE(['', 'the plan'], plan.map(function (x, i) { return [String(i + 1), x]; }))
        ],
        parts: [
          part('Which line breaks the promise?', [[num('the line', bad, range(1, 6).map(function (i) { return [i, hint(i)]; }))]], { why: {
            out: 'From there on, every picture is on its way out of ' + s.house + '. It does not help that the rented machine forgets them later.',
            cable: 'The cable ends in the cellar, so line 2 keeps the promise. In line 3 every picture goes out of ' + s.house + '.',
            proof: 'The counting stays in ' + s.house + ', and numbers may travel. But one picture for each hour goes out with them.',
            teach: 'The counting stays in ' + s.house + '. The pictures for more learning go out.',
            look: 'The pictures stay in the cellar, but whoever looks at them from another town gets them over the line.' }[sort] }),
          part('On a Monday the line from ' + s.house + ' to the outside is down from ' + clock(it.start) + ' to ' + clock(it.start + it.hours) + '. What cannot be sent in that time is lost. For how many hours does the head office get no number?', [[num('hours without a number', out ? it.hours : 0, [
            [out ? 0 : it.hours, out ? 'Where does the network count in this plan? Do the pictures get there?' : 'Where does the network count in this plan? And when do the numbers travel?'],
            [it.hours + 1, 'How long is the line down?'], [it.hours - 1, 'How long is the line down?'],
            [s.to - s.from, 'Is the line down the whole day?'], [24, 'Is the line down the whole day?']])]],
          { why: out ? 'The network counts at the other end of the line. No picture gets there in these hours, so there is nothing to count.' : 'The network counts inside ' + s.house + ', also without a line. The numbers travel at 11 pm, when the line is back.' }),
          part('The line carries ' + nf(it.line) + ' bytes a second. Each picture has ' + nf(it.each) + ' bytes. Could the line carry all the pictures of the camera?', [[
            num('all pictures of a second', it.all, [[it.each, 'The bytes: that is one picture. How many come in a second?'], [it.a, 'The bytes: that is the number of pictures.'], [it.all * 60, 'The bytes: that is a minute.']].concat(zeros('The bytes: ', it.all)), { u: 'bytes' }),
            pick('the line can carry them', ['yes', 'no'], fits ? 'yes' : 'no', [[fits ? 'no' : 'yes', 'The line: put the two numbers side by side. Which one is larger?']])]],
          { why: it.a + ' × ' + nf(it.each) + ' = ' + nf(it.all) + ', and the line carries ' + nf(it.line) + '. ' + (fits ? 'They would fit. But a fast line does not keep the promise.' : 'They would not fit. And a faster line would not keep the promise.') })
        ]
      };
    }
  });

  // ---------- question 3: the better network on the same chip, beside a belt ----------
  // Of the 60, the large network keeps up in 24, sees every second thing in 12, every third in 12, every fourth in 6 and every fifth in 6
  var BELT = [{ all: 'chocolates', one: 'chocolate', bad: 'broken' }, { all: 'pencils', one: 'pencil', bad: 'crooked' }, { all: 'floor tiles', one: 'tile', bad: 'cracked' }];
  var EVERY = [1, 1, 2, 3, 1, 1, 2, 3, 4, 5], ORDER = ['', 'next one', 'second one', 'third one', 'fourth one', 'fifth one'];
  kind('A4.1.2', {
    id: 'large', q: 3, land: 2, form: 'Predict', tag: 'how large the network is', keeps: 'one chip beside one belt', list: range(0, 60),
    make: function (r, item) {
      var every = EVERY[item % 10], s = BELT[Math.floor(item / 10) % 3], it = until(function () {
        var look = r.pick([0.5, 2, 2.5, 4, 5, 8, 10, 12.5, 20]), pause = r.int(2, 6), times = r.pick([20, 25, 40, 50, 80, 100, 200, 250, 400, 500]), c = times / look;
        return !whole(look / pause) && Math.ceil(look / pause) === every && whole(c) && c >= 4 && c <= 100 && { look: look, pause: pause, times: times, c: c, large: dec(1 / look), small: r.pick([70, 75, 80, 85]), better: r.pick([92, 95, 98]) };
      });
      var seen = 60 / every, L = 'The looks: ', O = 'One look: ', keeps = every === 1, passed = range(1, every).map(function (i) { return i * it.pause; });
      return {
        spec: { c: it.c, times: it.times, pause: it.pause, small: it.small, better: it.better },
        stem: [
          P('A belt carries ' + s.all + ' past a camera, one every ' + it.pause + ' seconds. A chip beside the belt looks for ' + s.bad + ' ones. It can run a small network or a large one. For one look, the large one needs ' + it.times + ' times as many sums as the small one. The speed and the shares are our own numbers.'),
          TABLE(['', 'the small network', 'the large network'], [['looks a second on the chip', nf(it.c), '?'], ['of 100 ' + s.bad + ' ' + s.all + ' that it looks at, it finds', String(it.small), String(it.better)]])
        ],
        parts: [
          part('How many looks a second does the chip make with the large network? And how long does one look take?', [[
            num('looks a second', it.large, [[it.c * it.times, L + 'more sums for each look. Does the chip get faster, or slower?'], [it.c, L + 'that is the small network.'], [it.look, L + 'that is how long one of them takes. Turn it round.'], [it.times, L + 'that is how many times as many sums one look needs.']].concat(zeros(L, it.large))),
            num('one look takes', it.look, [[it.large, O + 'that is how many fit into a second. Turn it round.'], [it.times, O + 'that is how many times as many sums it needs.'], [dec(1 / it.c), O + 'that is the small network.']].concat(zeros(O, it.look)), { u: 'seconds' })]],
          { why: it.c + ' ÷ ' + it.times + ' = ' + it.large + ' looks a second, and 1 ÷ ' + it.large + ' = ' + it.look + ' seconds.' }),
          part('While the chip looks at one ' + s.one + ', the belt does not stop. When the chip is ready, it takes the next one that comes by. At how many of 60 ' + s.all + ' does it look with the large network?', [[num('it looks at', seen, keeps ? [
            [30, 'Is the chip ready before the next one comes by?'], [20, 'Is the chip ready before the next one comes by?'], [15, 'Is the chip ready before the next one comes by?'], [dec(60 * it.large), 'So many looks fit into a minute. But what comes by?'], [dec(60 / it.pause), 'So many come by in a minute. The question is not about a minute.'], [0, 'How long does one look take, and when does the next one come?']]
            : [[60, 'How long does one look take, and when does the next one come?'], [60 - seen, 'Those pass without a look.'], [every, 'It looks at one of so many. How many is that out of 60?'], [60 / (every - 1), 'Is the chip ready when that one comes by? Write down the seconds.'], [60 / (every + 1), 'The chip is ready earlier than that. Write down the seconds.'], [dec(60 * it.large), 'So many looks fit into a minute. But what comes by?'], [dec(60 / it.pause), 'So many come by in a minute. The question is not about a minute.']])]],
          { why: keeps ? 'One look takes ' + it.look + ' seconds, and the next ' + s.one + ' comes after ' + it.pause + '. The chip is ready in time, so it misses none.'
            : 'One look takes ' + it.look + ' seconds. ' + (every === 2 ? 'The next ' + s.one + ' comes after ' + it.pause + ' seconds and passes' : 'After ' + and(passed.map(String)) + ' seconds the next ones come by and pass') + ' without a look. So the chip looks at every ' + ORDER[every] + ': 60 ÷ ' + every + '.' }),
          part('Which network finds more of the ' + s.bad + ' ' + s.all + ' on this belt?', [[pick('it is', ['the small one', 'the large one'], keeps ? 'the large one' : 'the small one', [
            [keeps ? 'the small one' : 'the large one', keeps ? 'With which network does the chip miss none? And which of the two has the larger share in the table?' : 'The large one is better only at those that it looks at. How many are these?']])]],
          { why: keeps ? 'Both networks get to look at every ' + s.one + '. Then the better one wins: ' + it.better + ' of 100 against ' + it.small + '.'
            : 'Of 100 ' + s.bad + ' ones, the large network gets to look at about ' + near(100 / every, 0) + ', and it cannot find more than these. The small one keeps up, looks at all of them and finds ' + it.small + '.' })
        ]
      };
    }
  });

  // ---------- question 4: the electricity of one learning and of many days ----------
  // Of the 60, more has gone into the days with both machines in 24, with the small computer alone in 24, and with neither in 12
  kind('A4.1.2', {
    id: 'power', q: 4, land: 2, form: 'Gostan', tag: 'the electricity', keeps: 'one learning, many days', list: range(0, 60),
    make: function (r, item) {
      var want = [0, 1, 0, 1, 2][item % 5], it = until(function () {
        var watts = r.pick([400, 500, 600, 800, 900, 1200, 1500, 2000, 2400, 3000, 6000, 8000]), minutes = r.pick([10, 15, 20, 30, 40, 45, 50, 90, 100, 150]), box = r.pick([10, 15, 20, 25, 30, 40]), chip = r.pick([0.5, 1, 1.5, 2, 2.5]), hours = r.int(2, 8), days = r.pick([50, 100, 150, 200]);
        var learn = watts * minutes / 60, boxDay = box * hours, chipDay = dec(chip * hours), until1 = learn / chipDay, until2 = learn / boxDay;
        return whole(learn) && whole(until1) && until1 >= 5 && until1 <= 2500 && (until1 < days) === (want === 0) && (until2 < days) === (want < 2) && Math.abs(until1 - days) > days / 5 && Math.abs(until2 - days) > days / 5
          && { watts: watts, minutes: minutes, box: box, chip: chip, hours: hours, days: days, learn: learn, boxDay: boxDay, chipDay: chipDay, equal: Math.round(until1) };
      });
      var A = 'The small computer: ', B = 'The chip: ', SIDES = ['the learning', 'the ' + it.days + ' days'], after = function (l, lab, day) {
        var right = day * it.days > it.learn ? 1 : 0;
        return pick(l, SIDES, SIDES[right], [[SIDES[1 - right], lab + 'how much is it after ' + it.days + ' days? Put it beside the learning.']]);
      };
      return {
        spec: { watts: [it.watts, it.box, it.chip], minutes: it.minutes, hours: it.hours, days: it.days },
        stem: [
          P('A robot mower stops when a small network sees a hedgehog in the grass. It has learned once, on a rented machine. In the mower it can run on a small computer or on a chip. 1 watt for 1 hour is 1 watt-hour (Wh). All numbers are made up.'),
          TABLE(['', 'watts', 'how long'], [['the learning', nf(it.watts), it.minutes + ' minutes, once'], ['the small computer', String(it.box), it.hours + ' hours every day'], ['the chip', String(it.chip), it.hours + ' hours every day']])
        ],
        parts: [
          part('How much electricity did the learning take?', [[num('the learning', it.learn, [[it.watts * it.minutes, 'You counted in minutes. How many of them make an hour?'], [it.watts, 'That would be a whole hour.'], [it.minutes, 'Those are the minutes.'], [near(it.watts * 60 / it.minutes, 2), 'What part of an hour is it? More minutes take more.'], [near(it.watts / it.minutes, 2), 'What part of an hour is it? More minutes take more.']].concat([[dec(it.learn * 10), 'Count the zeros.'], [dec(it.learn / 10), 'Count the zeros.']]), { u: 'Wh' })]],
            { why: nf(it.watts) + ' × ' + it.minutes + ' ÷ 60.' }),
          part('How much does the network in the mower take in one day?', [[
            num('with the small computer', it.boxDay, [[it.box, A + 'that is one hour.'], [near(it.box / it.hours, 2), A + 'you divided. Does a longer day take less?'], [it.boxDay * 60, A + 'the time is in hours here, not in minutes.']].concat(zeros(A, it.boxDay)), { u: 'Wh' }),
            num('with the chip', it.chipDay, [[it.chip, B + 'that is one hour.'], [near(it.hours / it.chip, 2), B + 'you divided. Look at the small computer: what did you do there?'], [it.hours, B + 'that would be one watt.'], [dec(it.chipDay * 60), B + 'the time is in hours here, not in minutes.']].concat(zeros(B, it.chipDay)), { u: 'Wh' })]],
          { why: it.box + ' × ' + it.hours + ' and ' + it.chip + ' × ' + it.hours + '.' }),
          part('Go backwards: after how many days has the chip taken as much as the learning?', [[num('days', it.equal, [[dec(it.learn * it.chipDay), 'You multiplied. How often does one day fit into the learning?'], [near(it.chipDay / it.learn, 4), 'The other way round: how often does one day fit into the learning?'], [near(it.learn / it.boxDay, 2), 'That is the small computer.'], [dec(it.learn / it.chip), 'That is the number of hours. How many of them has a day?'], [it.equal * 10, 'Count the zeros.'], [dec(it.equal / 10), 'Count the zeros.']])]],
            { why: nf(it.learn) + ' ÷ ' + it.chipDay + '.' }),
          part('“The learning takes most of the electricity.” Look back after ' + it.days + ' days. What has taken more?', [[after('with the small computer', A, it.boxDay), after('with the chip', B, it.chipDay)]],
            { why: 'In ' + it.days + ' days the small computer takes ' + nf(it.boxDay * it.days) + ' Wh, the chip ' + nf(dec(it.chipDay * it.days)) + ' Wh. The learning took ' + nf(it.learn) + ' Wh, once.' })
        ]
      };
    }
  });

  // ---------- question 5: three wishes, and the number that decides ----------
  // Of the 60, none of the three wishes can come true in 3, one in 27, two in 27 and all in 3
  var HASTE = [
    { open: 'In a table football game, a robot moves the goalkeeper. A camera looks at the table, and a small network sees where the ball will go.', box: 'the chip in the table', quick: 'A rented machine decides where the goalkeeper goes. In every game, its answer has to come within ', slow: 'After each goal, a rented machine says how fast the ball was. In every game, the players want to know it within ', shut: 'while the room is closed', things: 'shots', list: 'a film of the ten best goals of the day', who: 'The players want to see it ' },
    { open: 'In a school workshop, a circular saw stops when a finger comes too near. A camera looks at the blade, and a small network sees the finger.', box: 'the chip in the saw', quick: 'A rented machine decides, and stops the blade. Every time, the blade has to stop within ', slow: 'After each stop, a rented machine says whether it was a finger or a piece of wood. Every time, the teacher wants to know it within ', shut: 'while the school is closed', things: 'pictures', list: 'a list of all the stops of the day', who: 'The teachers want to read it ' },
    { open: 'At the entrance of a bank, a revolving door stops when somebody is caught in it. A camera looks at the door, and a small network sees it.', box: 'the chip in the door', quick: 'A rented machine decides, and stops the door. Every time, the door has to stop within ', slow: 'After each stop, a rented machine says whether it was a person or a bag. Every time, the guard wants to know it within ', shut: 'while the bank is closed', things: 'pictures', list: 'a list of all the stops of the day', who: 'The guards want to read it ' }
  ];
  var THIRD = ['chip', 'list', 'chip', 'send'];
  kind('A4.1.2', {
    id: 'soon', q: 5, land: 2, form: 'Can or not?', tag: 'how soon it has to be done', keeps: 'one small network', list: range(0, 60),
    make: function (r, item) {
      var bits = [1, 2, 4, 3, 5, 6, 1, 2, 4, 3, 5, 6, 0, 7, 1, 6, 2, 5, 4, 3][item % 20], s = HASTE[Math.floor(item / 20) % 3], third = THIRD[(Math.floor(item / 2) + Math.floor(item / 20)) % 4];
      // over the line: a wish in a hurry, or one that can wait. Nobody would trust a saw or a door to a line, so only the goalkeeper's hurry can come true
      var reach = (bits & 1) > 0, hurry = reach ? Math.floor(item / 20) % 3 === 0 && r.bool() : r.bool(0.6), bad = hurry ? reach ? r.pick([0.3, 0.35, 0.4]) : r.pick([1.5, 2.5, 4, 5, 6]) : reach ? r.pick([4, 5, 6, 8, 10]) : r.pick([40, 45, 50, 90]);
      var c = r.pick([5, 8, 10, 20, 25, 40, 50]), one = dec(1 / c), good = r.pick(bad < 1 ? [0.1, 0.15] : [0.1, 0.15, 0.2, 0.25]);
      var wishes = { line: function (can) {
          var limit = hurry ? can ? r.pick([0.5, 0.6]) : r.pick([0.4, 0.5, 0.6, 0.8]) : r.pick([15, 20, 30]);
          return { w: 'line', can: can, limit: limit, number: bad, unit: 'seconds', say: (hurry ? s.quick : s.slow) + limit + ' seconds.', l: 'the answer comes after',
            traps: [[good, 'that is a good day. Does it have to work on a bad one, too?'], [one, 'that is ' + s.box + '. This wish asks the rented machine.'], [limit, 'that is the time that it has. How long does it take at worst?'], [dec(good + bad), 'a good day and a bad one do not come together.']],
            why: 'Even on a bad day it has to work. Then the answer comes after ' + bad + ' seconds, and there are ' + limit + '.' };
        },
        chip: function (can) {
          var limit = until(function () { var x = r.pick([0.01, 0.02, 0.03, 0.05, 0.06, 0.08, 0.1, 0.15, 0.3]); return (one < x) === can && one !== x && x; });
          return { w: 'chip', can: can, limit: limit, number: one, unit: 'seconds', say: capital(s.box) + ' decides, without any line. For each picture it has ' + limit + ' seconds.', l: 'one look takes',
            traps: [[c, 'that is how many looks it makes in a second. How long does one take?'], [limit, 'that is the time that it has. How long does it need?'], [good, 'that is the rented machine.'], [bad, 'that is the rented machine.'], [dec(one * 10), 'count the zeros.'], [dec(one / 10), 'count the zeros.']],
            why: 'One look takes 1 ÷ ' + c + ' = ' + one + ' seconds, and there are ' + limit + '.' };
        },
        learn: function (can) {
          var x = until(function () {
            var hours = r.int(4, 20), from = r.int(5, 10), to = r.int(6, 9), rounds = r.pick([20, 25, 30, 40, 50, 60]), rows = hours * 3600 * c / rounds;
            return (hours < to - from + 12) === can && hours !== to - from + 12 && rows % 100 === 0 && rows >= 1000 && rows <= 30000 && { hours: hours, from: from, to: to, rounds: rounds, rows: rows, free: to - from + 12 };
          });
          return { w: 'learn', can: can, rows: x.rows, rounds: x.rounds, from: x.from, to: x.to, number: x.hours, unit: 'hours', say: 'For a better network, ' + s.box + ' learns from ' + nf(x.rows) + ' new ' + s.things + ', with ' + x.rounds + ' looks at each, ' + s.shut + ' from ' + x.from + ' pm to ' + x.to + ' am.', l: 'the learning needs',
            traps: [[x.free, 'that is the time that it has. How long does it need?'], [x.hours * 3600, 'those are seconds.'], [x.hours * 60, 'those are minutes.'], [near(x.hours / x.rounds, 2), 'how many looks are there at each of them?'], [x.hours * 10, 'count the zeros.'], [dec(x.hours / 10), 'count the zeros.']],
            why: nf(x.rows) + ' × ' + x.rounds + ' = ' + nf(x.rows * x.rounds) + ' looks, ÷ ' + c + ' = ' + nf(x.hours * 3600) + ' seconds: ' + x.hours + ' hours. From ' + x.from + ' pm to ' + x.to + ' am there are ' + x.free + '.' };
        },
        list: function (can) {
          var need = r.pick([15, 20, 25, 35, 40, 45]), free = until(function () { var x = r.pick([10, 30, 60]); return (need < x) === can && x; });
          return { w: 'list', can: can, limit: free, number: need, unit: 'minutes', say: 'In the evening, ' + s.shut.replace('while', 'when').replace('is closed', 'closes') + ', a rented machine starts to make ' + s.list + '. That takes ' + need + ' minutes. ' + s.who + free + ' minutes after closing.', l: 'the machine is ready after',
            traps: [[free, 'that is the time that it has. How long does it need?'], [need * 60, 'those are seconds.'], [near(need / 60, 2), 'those are hours.'], [bad, 'that is one answer on a bad day.'], [good, 'that is one answer on a good day.']],
            why: 'It is ready ' + need + ' minutes after closing, and they want it after ' + free + '.' };
        },
        send: function (can) {
          var x = until(function () {
            var hours = r.int(4, 15), line = r.pick([100, 200, 250, 500]) * 1000, each = r.pick([50, 60, 80, 90, 100, 120, 150, 180, 200]) * 1000, rows = hours * 3600 * line / each, free = r.int(8, 11);
            return (hours < free) === can && hours !== free && rows % 1000 === 0 && rows <= 200000 && { hours: hours, line: line, each: each, rows: rows, free: free };
          });
          return { w: 'send', can: can, limit: x.free, rows: x.rows, each: x.each, line: x.line, number: x.hours, unit: 'hours', say: 'All the ' + nf(x.rows) + ' pictures of a day, each of ' + nf(x.each) + ' bytes, go to a rented machine in one night. The line carries ' + nf(x.line) + ' bytes a second, and the night has ' + x.free + ' hours.', l: 'the sending takes',
            traps: [[x.free, 'that is the time that it has. How long does it need?'], [x.hours * 3600, 'those are seconds.'], [x.hours * 60, 'those are minutes.'], [x.hours * 10, 'count the zeros.'], [dec(x.hours / 10), 'count the zeros.']],
            why: nf(x.rows) + ' × ' + nf(x.each) + ' ÷ ' + nf(x.line) + ' = ' + nf(x.hours * 3600) + ' seconds: ' + x.hours + ' hours. The night has ' + x.free + '.' };
        } };
      var three = r.shuffle([['line', 1], [third, 2], ['learn', 4]].map(function (x) { return wishes[x[0]]((bits & x[1]) > 0); }));
      return {
        spec: { c: c, good: good, bad: bad, wishes: three.map(function (x) { var o = {}; ['w', 'limit', 'rows', 'rounds', 'from', 'to', 'each', 'line'].forEach(function (k) { if (x[k] != null) o[k] = x[k]; }); if (x.w === 'list') o.need = x.number; return o; }) },
        stem: [
          P(s.open + ' The speeds are our own numbers.'),
          TABLE(['', 'how fast'], [[s.box, c + ' looks a second'], ['a rented machine, from the picture to the answer', good + ' seconds on a good day, ' + bad + ' seconds on a bad one']]),
          TABLE(['', 'the wish'], three.map(function (x, i) { return [String(i + 1), '“' + x.say + '”']; }))
        ],
        parts: [part('Three wishes: can or cannot? Write down the number that decides, too. One mark for each wish, with both.', three.map(function (x, i) {
          var L = 'Wish ' + (i + 1) + ': ', a = x.can ? 'can' : 'cannot', b = x.can ? 'cannot' : 'can';
          return { f: [pick('wish ' + (i + 1), ['can', 'cannot'], a, [[b, L + 'how long does it need, and how long does it have?']]), num(x.l, x.number, x.traps.map(function (t) { return [t[0], L + t[1]]; }), { u: x.unit })], why: x.why };
        }))]
      };
    }
  });

  // ---------- question 6: an app on most days, and on one special day ----------
  // Of the 60, the photos fit the GPUs without a rest on both days in 15, only on the special day in 15, only on most days in 15, and on neither in 15
  var APPS = [
    { open: 'You hold your phone up to a flag, and an app names the country.', day: 'on the opening day of a world championship', short: 'on the opening day', name: 'country' },
    { open: 'You hold your phone up to a cloud, and an app names its kind.', day: 'on the day of a big storm', short: 'on the day of the storm', name: 'kind' },
    { open: 'You hold your phone up to a plane in the sky, and an app names its type.', day: 'on the day of an air show', short: 'on the day of the air show', name: 'type' }
  ];
  kind('A4.1.2', {
    id: 'many', q: 6, land: 3, form: 'Like that also can?', tag: 'how many people ask at once', keeps: 'one network that has learned', list: range(0, 60),
    make: function (r, item) {
      var even0 = item % 4 < 2, even1 = item % 2 === 0, s = APPS[Math.floor(item / 4) % 3], it = until(function () {
        var each = r.pick([200, 250, 300, 400, 500, 600, 800]), few = r.int(2, 48) * 50, lots = r.int(20, 180) * 100, hours = r.int(3, 12), rent = r.int(2, 5), phone = r.int(4, 9), large = r.int(1, 3);
        var a = Math.ceil(few / each), b = Math.ceil(lots / each);
        return whole(few / each) === even0 && whole(lots / each) === even1 && a >= 2 && a <= 6 && b >= 10 && b <= 40 && { each: each, few: few, lots: lots, hours: hours, rent: rent, phone: phone, large: large, a: a, b: b, more: b - a };
      });
      var A = 'Most days: ', B = capital(s.short.replace('on ', '')) + ': ', count = function (l, lab, photos, n, other) {
        return num(l, n, [[near(photos / it.each, 2), lab + 'can you rent a part of a machine?'], [n - 1, lab + 'how many photos can so many GPUs answer in a minute?'], [n + 1, lab + 'what would the last one do?'], [photos, lab + 'those are the photos.']].concat(other).concat(zeros(lab, n)));
      };
      return {
        spec: { each: it.each, photos: [it.few, it.lots], hours: it.hours, rent: it.rent, wrong: [it.phone, it.large] },
        stem: [
          P(s.open + ' The network has learned, and now it runs on rented GPUs. Each of them answers ' + it.each + ' photos a minute and costs $' + it.rent + ' an hour. All numbers are made up.'),
          TABLE(['', 'photos a minute'], [['on most days', nf(it.few)], [s.day + ', for ' + it.hours + ' hours', nf(it.lots)]])
        ],
        parts: [
          part('How many GPUs does the app need, so that nobody has to wait?', [[
            count('on most days', A, it.few, it.a, []),
            count(s.short, B, it.lots, it.b, [[near(it.lots / it.few, 2), B + 'you compared the two days. How many photos can one GPU answer in a minute?'], [it.more, B + 'that is how many more it needs than on most days.']])]],
          { why: nf(it.few) + ' ÷ ' + it.each + ' = ' + near(it.few / it.each, 2) + ' and ' + nf(it.lots) + ' ÷ ' + it.each + ' = ' + near(it.lots / it.each, 2) + '.' + (even0 && even1 ? '' : ' A part of a GPU is not for rent, so round up.') }),
          part('“Let us buy enough GPUs for that day.” How many of them would have nothing to do on most days?', [[num('GPUs without work', it.more, [[it.b, 'Those are all of them. How many have work on most days?'], [it.a, 'Those have work.'], [0, 'On most days fewer photos come. What do the other GPUs do then?'], [it.more + 1, 'Take your two numbers of GPUs, and compare them.'], [it.more - 1, 'Take your two numbers of GPUs, and compare them.']])]],
            { why: it.b + ' − ' + it.a + '. They are paid for, and stand idle on nearly every day.'.replace('−', '\u2212') }),
          part('Another way: rent the extra GPUs only for these ' + it.hours + ' hours. What does that cost?', [[num('the extra GPUs cost', it.more * it.hours * it.rent, [[it.more * it.rent, 'That is one hour.'], [it.b * it.hours * it.rent, 'The GPUs of most days are there already. How many come on top?'], [it.more * it.hours, 'Those are the hours of all of them. What does one hour cost?'], [it.hours * it.rent, 'That is one GPU.'], [it.more * it.hours * it.rent * 10, 'Count the zeros.'], [dec(it.more * it.hours * it.rent / 10), 'Count the zeros.']], { u: 'dollars' })]],
            { why: it.more + ' × ' + it.hours + ' × $' + it.rent + '.' }),
          part('A third way: a smaller network in each phone, without any rented machine. Of 100 photos it names ' + it.phone + ' wrong, and the large network on the GPUs names ' + it.large + ' wrong. How many more wrong names a minute does that make ' + s.short + '?', [[num('more wrong names', it.lots / 100 * (it.phone - it.large), [[it.lots / 100 * it.phone, 'So many does the small one get wrong. And the large one?'], [it.lots / 100 * it.large, 'That is the large one.'], [it.lots / 100 * (it.phone + it.large), 'How many more is that? Take one from the other.'], [it.phone - it.large, 'That is for 100 photos. How many come in a minute?'], [near(it.few / 100 * (it.phone - it.large), 2), 'That is on most days.'], [it.lots * (it.phone - it.large) / 10, 'Count the zeros.'], [it.lots * (it.phone - it.large) / 1000, 'Count the zeros.']])]],
            { why: it.phone + ' \u2212 ' + it.large + ' = ' + (it.phone - it.large) + ' of 100, and ' + nf(it.lots) + ' ÷ 100 × ' + (it.phone - it.large) + '. Each way has its price: money, or mistakes.' })
        ]
      };
    }
  });

  // ---------- question 7: four small ads, and five names ----------
  // Of the 60, each of the five names is left over in 12. Two machines decide on the spot in 36, one in 24
  var NAMES = ['ASIC', 'cloud', 'FPGA', 'HPC centre', 'laptop'];
  var ADS = {
    ASIC: [
      ['Maker of smoke alarms', 'builds three million alarms a year. A chip in each tells burnt toast from a fire. It never gets another job, and it must be cheap.'],
      ['Maker of toothbrushes', 'needs five million equal chips. Each one sits in a brush and notices when somebody presses too hard. It does nothing else, and must cost a few cents.'],
      ['Maker of earphones', 'builds ten million pairs. A chip in each takes the noise of the street out of the sound. It will do only this, for years, from a tiny battery.'],
      ['Maker of light switches', 'needs eight million equal chips. Each one sits behind a switch and listens for the word “light”. It does nothing else, and must cost very little.'],
      ['Maker of phones', 'builds forty million phones. A chip in each finds the faces in a picture, so that they come out sharp. It does this one job for ever, with little power.'],
      ['Maker of doorbells', 'builds two million bells. A chip in each tells a person from a cat. It will never do anything else, and it must be cheap.']
    ],
    FPGA: [
      ['Racing team', 'has two cars. A fast chip on board hears how worn the tyres are. The rules change every year, and then the same chip must do another job.'],
      ['Observatory', 'has forty telescopes. A chip at each camera throws blurred pictures away at once. Next year it has to look for something else, and nobody wants to put in new chips.'],
      ['Maker of robots for the deep sea', 'builds six robots. A fast chip in each looks through the pictures down there. Before each dive the same chip is made ready for another job.'],
      ['TV station', 'has twelve cameras for live sport. A fast chip in each makes the picture sharper. When a new kind of picture comes, the chip stays in the camera and must work in another way.'],
      ['Physics laboratory', 'has 300 cameras. A chip at each decides in a millionth of a second which picture to keep. After every experiment the same chip gets another job.'],
      ['Maker of scanners for hospitals', 'builds ninety scanners. A fast chip in each makes the picture clear while the patient waits. When doctors find a better way, the chip that is built in has to follow.']
    ],
    laptop: [
      ['Teacher', 'wants to show the class tomorrow how a small network learns. Has 80 drawings and no money.'],
      ['Collector of old keys', 'has 200 photos and a free weekend, and wants to find out whether the idea works at all. Will spend nothing.'],
      ['Hobby baker', 'has notes on 150 loaves of bread, each good or flat. Wants to try a small network at home this evening, for nothing.'],
      ['Pupil', 'needs a small project for the science fair. Has 240 rows, one afternoon and no money.'],
      ['Choir', 'has 90 short recordings. Wants a first small try tonight, before anybody pays for anything.'],
      ['Rowing club', 'has 300 rows of numbers from its own boat. Nobody is in a hurry, and nobody wants to pay. A small network will do.']
    ],
    cloud: [
      ['Film studio', 'puts colour into one old film a year. Needs two hundred GPUs for three days, and none for the rest of the year.'],
      ['Exam office', 'has a helper on its page that answers questions. On one day of the year it has a hundred times as many visitors as on the others. Wants to pay only for what it uses.'],
      ['Young firm', 'does not know whether ten people or a million will use its network next month. Wants to grow within minutes, and to buy nothing.'],
      ['Map maker', 'goes through new pictures of all roads twice a year, for two days. Has no room for big machines, and no work for them in between.'],
      ['Language school', 'teaches its network again every summer. Needs forty GPUs for one day, and does not want to own machines that stand still for the rest of the year.'],
      ['Law firm', 'has to look through four million pages in one week, for a single case. One laptop would need two years. After that week the firm needs no machines any more.']
    ],
    'HPC centre': [
      ['Earthquake researchers', 'want one model of the ground under a whole country. 3,000 machines share the work for a month, and after each step each of them needs the numbers of its neighbours.'],
      ['Ocean researchers', 'want one model of all the currents of the sea. 4,000 machines share the work for six weeks and pass numbers on all the time. Can wait for their turn.'],
      ['Star researchers', 'want to see two galaxies run into each other, in one huge sum. 5,000 machines share it for three weeks, and pass numbers on all the time.'],
      ['Builder of aeroplanes', 'wants to know how the air flows round a whole plane, in one huge sum. 2,500 machines share it for a month, and wait for one another after each step.'],
      ['University', 'wants one huge network to learn from all the books of a library. 6,000 machines share the work for two months, and pass numbers on after each step. Can wait for its turn.'],
      ['Heart researchers', 'want to follow one heart through a single beat, in one huge sum. 3,500 machines share it for two weeks, and each needs the numbers of the others.']
    ]
  };
  var BECAUSE = { ASIC: 'One job for ever, in millions of equal chips that have to be cheap.', FPGA: 'The chip that is built in has to take on another job.', laptop: 'Little data, a small network, and nobody wants to pay: a try at home is enough.', cloud: 'Many machines for a short time, and none in between: rent them by the hour.', 'HPC centre': 'One huge job that thousands of machines share, and they pass numbers on all the time.' };
  function look(at, name) {   // what to look at again, when the ad asks for one name and the learner takes another
    var chip = name === 'ASIC' || name === 'FPGA';
    if (at === 'ASIC') return name === 'FPGA' ? 'this one can take on another job. Does the ad ask for that? And what may a chip cost?' : 'where do the data come in? What has to sit there?';
    if (at === 'FPGA') return name === 'ASIC' ? 'read the end of the ad again. Can this one do that?' : 'where do the data come in? What has to sit there?';
    if (at === 'laptop') return chip ? 'that is a chip which somebody builds into a thing. What is to be done here?' : name === 'cloud' ? 'what would this cost? And how much data is there?' : 'how large is this job?';
    if (at === 'cloud') return chip ? 'that is a chip. What would it do after the job is done?' : name === 'laptop' ? 'how much work is it, and how long would one laptop need?' : 'is this one huge job for weeks, or work that comes and goes?';
    return chip ? 'that is a chip. Who shares one huge job among thousands?' : name === 'laptop' ? 'how many machines share this job?' : 'rented machines are for work that comes and goes. What do these do all the time?';
  }
  kind('A4.1.2', {
    id: 'ads', q: 7, land: 3, form: 'Translate', tag: 'who needs the machine', keeps: 'five names for a machine', list: range(0, 60),
    make: function (r, item) {
      var left = NAMES[item % 5], turn = Math.floor(item / 5), ads = r.shuffle(NAMES.filter(function (x) { return x !== left; })).map(function (x) { var i = NAMES.indexOf(x); return { name: x, ad: ADS[x][(turn * (i % 2 ? 1 : 5) + i + Math.floor(turn / 6) * (i + 1)) % 6] }; });
      var spot = range(0, 4).filter(function (i) { return ads[i].name === 'ASIC' || ads[i].name === 'FPGA'; }).map(function (i) { return i + 1; }), sets = [];
      range(1, 5).forEach(function (a) { sets.push([a]); range(a + 1, 5).forEach(function (b) { sets.push([a, b]); }); });
      var where = seq('the numbers', spot, sets.map(function (x) {
        var extra = x.filter(function (i) { return spot.indexOf(i) < 0; })[0];
        return [x, extra ? 'Ad ' + extra + ': where does this machine stand, and where do its data come from?' : 'Go through all four ads. Where do the data come in, and what sits there?'];
      }));
      where.set = true;
      return {
        spec: { ads: ads.map(function (x) { return x.ad[1]; }) },
        stem: [
          P('Four small ads for a machine, and five names: ' + NAMES.slice(0, 4).join(', ') + ' and ' + NAMES[4] + '. Each name fits one ad at most, so one name is left over.'),
          TABLE(['', 'who', 'the ad'], ads.map(function (x, i) { return [String(i + 1), x.ad[0], x.ad[1]]; }), null, true)
        ],
        parts: [
          part('Which machine does each of them need? One mark for each ad.', ads.map(function (x, i) {
            return { f: [pick('ad ' + (i + 1), NAMES, x.name, NAMES.filter(function (y) { return y !== x.name; }).map(function (y) { return [y, 'Ad ' + (i + 1) + ': ' + look(x.name, y)]; }))], why: BECAUSE[x.name] };
          })),
          part('Some of these machines decide on the spot, where the data come in. Such a machine is an edge device. Which ads ask for one? Type the numbers of the ads, with commas.', [[where]], { why: 'An edge device is not one more kind of chip. The word says where the machine works. ' + (spot.length > 1 ? 'Here one is an ASIC, and one an FPGA.' : 'Here it is an ' + (left === 'ASIC' ? 'FPGA' : 'ASIC') + '.') })
        ]
      };
    }
  });
});
