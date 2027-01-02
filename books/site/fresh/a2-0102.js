/* The fresh questions of unit A2.1.2, Modern digital infrastructure. Only the page of this unit loads this script: see "Fresh questions" in site/README.md.
   This unit prints no code. tools/fresh/a2_0102.py answers each question again, with code/round_trip.py, the model of the unit's pages, where it can. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, P = K.P, TABLE = K.TABLE, nf = K.nf, range = K.range;
  K.listings('A2.1.2', {}, {});
  function until(f) { var tries = 0, x; do { x = f(); tries += 1; if (tries > 60000) throw new Error('no question after 60,000 tries'); } while (!x); return x; }
  function round(x) { return Math.round(x * 1000000) / 1000000; }
  function whole(x) { return Math.abs(x - Math.round(x)) < 1e-9; }
  function two(x) { return whole(x * 100); }                                   // no more than two places behind the point
  function clock(m) { return Math.floor(m / 60) + '.' + (m % 60 < 10 ? '0' : '') + m % 60; }

  // ---------- question 1: a job that cannot wait, and three places where it could be done ----------
  // [the job, with L for its limit, what is sent, the small computer on the spot, the limit in ms from and to]
  var JOBS = [
    ['Used glass bottles ride on a belt. A camera takes a photo of each one, and a computer names its colour. The answer must be there within **L ms**, before the bottle reaches the flap that sorts it.', 'photo', 'a small computer at the belt', 200, 500],
    ['A small hammer taps every new china cup. A microphone takes up the sound, and a computer hears whether the cup has a crack. The answer must be there within **L ms**, before the next cup comes.', 'sound', 'a small computer beside the hammer', 300, 800],
    ['A camera beside a dartboard takes a photo after every throw, and a computer adds up the points. The players want to see them within **L ms**.', 'photo', 'a small computer behind the board', 500, 1500],
    ['Glasses with a camera read street signs aloud to people who are blind. After the photo, the voice must begin within **L ms**.', 'photo', 'a small computer in the glasses', 400, 1000],
    ['Nuts fall past a camera, and a puff of air blows every bit of shell away. In each photo a computer tells nut from shell. The answer must be there within **L ms**, because the nuts go on falling.', 'photo', 'a small computer beside the camera', 90, 200],
    ['A camera takes a photo of the pool below a water slide, and a computer says whether the pool is clear for the next child. The answer must be there within **L ms**, so that the queue moves on.', 'photo', 'a small computer at the pool', 500, 2000]
  ];
  // Of the 60, the first answer comes from the small computer in 20, from the near data centre in 20 and from the far one in 20.
  // One, two and all three places keep the limit: 20 each, in every mix with the line above
  kind('A2.1.2', {
    id: 'way', q: 1, land: 1, form: 'Trace', tag: 'the job', keeps: 'three places, and the time that light needs', list: range(0, 60),
    make: function (r, item) {
      var first = item % 3, keep = 1 + Math.floor(item / 20), job = JOBS[(item + Math.floor(item / 6)) % 6], what = job[1];
      var q = until(function () {
        var L = 10 * r.int(job[3] / 10, job[4] / 10), near = 100 * r.int(1, 6), far = 1000 * r.int(4, 16), send = 10 * r.int(1, Math.min(40, L / 20));
        var work = [10 * r.int(2, L / 5), 5 * r.int(1, L / 8), 5 * r.int(1, 30)], ways = [0, near / 100 + 10, far / 100 + 10];
        var all = work.map(function (w, i) { return w + ways[i] + (i ? send : 0); }), best = Math.min.apply(null, all);
        var apart = all.every(function (a, i) { return Math.abs(a - L) >= 5 && all.every(function (b, j) { return i === j || Math.abs(a - b) >= 5; }); });
        return apart && all.indexOf(best) === first && all.filter(function (a) { return a <= L; }).length === keep && Math.max.apply(null, all) <= 2 * L && { L: L, near: near, far: far, send: send, work: work, ways: ways, all: all };
      });
      var names = ['the small computer', 'the data centre ' + nf(q.near) + ' km away', 'the data centre ' + nf(q.far) + ' km away'], faster = q.all[2] - q.send + q.send / 10;
      function way(i, km) {
        return num('to the data centre ' + nf(km) + ' km away', q.ways[i], [[km / 200 + 10, 'The way: that is there, and not back.'], [km / 100, 'The way: what do the machines on the way add?'], [km / 200, 'The way: there and back, and then the machines on the way.'], [10, 'The way: that is for the machines alone. How long is the light on its way?'], [q.ways[i] + 10, 'The way: the 10 ms of the machines are for there and back together.'], [q.ways[3 - i], 'The way: that is the other data centre.']]);
      }
      function sum(i) {
        if (!i) return num(names[0], q.all[0], [[q.all[0] + q.send, 'The small computer: does the ' + what + ' have to go anywhere?'], [q.all[0] + 10, 'The small computer: are there any machines on the way?']]);
        return num(names[i], q.all[i], [[q.ways[i] + q.work[i], 'Together: the ' + what + ' has to be sent, too.'], [q.send + q.work[i], 'Together: the way there and back is missing.'], [q.ways[i] + q.send, 'Together: the work is missing.'], [q.ways[i] + 2 * q.send + q.work[i], 'Together: the ' + what + ' is sent once. What comes back is only a word or two.']]);
      }
      return {
        spec: { limit: q.L, near: q.near, far: q.far, send: q.send, work: q.work },
        stem: [
          P(job[0].replace('L ms', nf(q.L) + ' ms')),
          P('Light needs 1 ms for 200 km of glass fibre. The machines on the way add 10 ms to the way there and back, near or far. The computers in the three places are not equally fast.'),
          TABLE(['all times in ms', 'sending the ' + what, 'the work'], [[job[2], 'none', nf(q.work[0])], ['a data centre ' + nf(q.near) + ' km away', String(q.send), nf(q.work[1])], ['a data centre ' + nf(q.far) + ' km away', String(q.send), nf(q.work[2])]])
        ],
        parts: [
          part('The way there and back, in ms', [[way(1, q.near), way(2, q.far)]], { why: nf(q.near) + ' km there and as many back are ' + nf(2 * q.near) + ' km, so the light needs ' + q.near / 100 + ' ms. ' + nf(q.far) + ' km there and back are ' + nf(2 * q.far) + ' km, so it needs ' + q.far / 100 + ' ms. The machines add 10 ms each time.' }),
          part('The way, the sending and the work together, in ms', [[sum(0), sum(1), sum(2)]], { show: [TABLE(['all times in ms', 'way', 'send', 'work', 'sum'], [['on the spot', 'none', 'none', nf(q.work[0]), nf(q.all[0])]].concat([1, 2].map(function (i) { return [nf(i === 1 ? q.near : q.far) + ' km away', String(q.ways[i]), String(q.send), nf(q.work[i]), nf(q.all[i])]; })))] }),
          part('The choice', [[
            pick('the first answer comes from', names, names[first], [[names[0], 'The first answer: it has no way to go. But how long does its work take?'], [names[1], 'The first answer: its way is short. Compare the three sums.'], [names[2], 'The first answer: compare the three sums.']]),
            num('places that keep the limit of ' + nf(q.L) + ' ms', keep, [0, 1, 2, 3].map(function (n) { return [n, 'The limit: compare each of the three sums with ' + nf(q.L) + ' ms.']; }))
          ]]),
          part('A new line carries ten times as many bits in a second. Nothing else changes.', [[
            num('from ' + nf(q.far) + ' km away, all together, in ms', faster, [[round(q.all[2] / 10), 'The new line: does light get faster, or the work?'], [q.all[2], 'The new line: one of the three parts gets shorter. Which one?'], [q.all[2] - q.send, 'The new line: the sending gets shorter, but it does not take no time.'], [round(q.ways[2] / 10 + q.send / 10 + q.work[2]), 'The new line: a longer way takes longer, however many bits the line carries.']])
          ]], { why: 'Only the sending gets shorter: ' + q.send + ' \u00f7 10 = ' + q.send / 10 + '. The light needs as long as before, and so does the work: ' + q.ways[2] + ' + ' + q.send / 10 + ' + ' + q.work[2] + ' = ' + faster + '.' })
        ]
      };
    }
  });

  // ---------- question 2: one door in two versions, and a line that is cut ----------
  var DOORS = ['A cage for bicycles stands at a station. Its door opens for the cards of its members.', 'Some neighbours share a workshop for wood. Its door opens for the cards of the members.', 'A fencing club has a hall of its own. Its door opens for the cards of the members.', 'A music school has rooms with pianos for its members. The door of the house opens for their cards.'];
  var LONG = ['a member since last year', 'a member for three years', 'one of the first members', 'a member since the spring', 'a member for ten years'];
  // how many of the four visits version A gets wrong, and version B: A is wrong less often in 20 of the 60, as often in 20 and more often in 20
  var WRONG = [[0, 1], [2, 2], [1, 0], [1, 2], [1, 1], [2, 0], [0, 2], [2, 2], [2, 1], [1, 3], [1, 1], [3, 1]];
  kind('A2.1.2', {
    id: 'cut', q: 2, land: 1, form: 'Compare', tag: 'the line', keeps: 'one door and its list of members', list: range(0, 60),
    make: function (r, item) {
      var want = WRONG[item % 12], door = DOORS[(item + Math.floor(item / 12)) % 4], OPEN = ['opens', 'stays shut'];
      var q = until(function () {
        var copy = 60 * r.int(6, 8), from = 5 * r.int((copy + 60) / 5, 130), to = from + 5 * r.int(5, 15), times = [];
        while (times.length < 4) { var t = r.int(copy + 25, 715); if (Math.abs(t - from) >= 4 && Math.abs(t - to) >= 4 && times.every(function (x) { return Math.abs(x - t) >= 8; })) times.push(t); }
        times.sort(function (a, b) { return a - b; });
        var who = times.map(function (t) {
          var sort = r.pick(['long', 'long', 'joined', 'joined', 'left', 'left']), at = sort === 'long' ? null : 5 * r.int((copy - 50) / 5, (t - 10) / 5);
          return { t: t, sort: sort, at: at, now: sort !== 'left', then: sort === 'long' || (sort === 'joined') === (at < copy), up: t < from || t > to };
        });
        who.forEach(function (w) { w.A = w.up && w.now; w.B = w.then; });
        var inside = who.filter(function (w) { return !w.up; }).length, late = who.filter(function (w) { return w.sort !== 'long'; });
        var good = inside >= 1 && inside <= 3 && late.length >= 2 && late.length <= 3 && late.every(function (w) { return Math.abs(w.at - copy) >= 10; }) &&
          who.filter(function (w) { return w.A !== w.now; }).length === want[0] && who.filter(function (w) { return w.B !== w.now; }).length === want[1];
        var at = late.map(function (w) { return w.at; });
        return good && at.every(function (x, i) { return at.indexOf(x) === i; }) && { copy: copy, from: from, to: to, who: who };
      });
      var long = r.shuffle(LONG), says = q.who.map(function (w) { return w.sort === 'long' ? long.pop() : w.sort === 'joined' ? 'somebody who joined at ' + clock(w.at) + ' this morning' : 'somebody whose membership ended at ' + clock(w.at) + ' this morning'; });
      function ask(version) {
        return q.who.map(function (w, i) {
          var hint = version === 'A' ? (w.up ? 'Visit ' + (i + 1) + ': the line is there. What does the list in the data centre say at that time?' : 'Visit ' + (i + 1) + ': whom can version A ask at that time?') : 'Visit ' + (i + 1) + ': what did the list say when version B copied it?';
          return pick('visit ' + (i + 1) + ', at ' + clock(w.t), OPEN, OPEN[w[version] ? 0 : 1], OPEN.map(function (o) { return [o, hint]; }));
        });
      }
      function count(v, n, other) { return num('wrong decisions of version ' + v, n, [0, 1, 2, 3, 4].map(function (x) { return [x, 'Version ' + v + ': go through the four visits. Who is a member at that moment, and what does the door do?']; })); }
      return {
        spec: { copy: q.copy, cut: [q.from, q.to], visits: q.who.map(function (w, i) { return { at: w.t, who: says[i] }; }) },
        stem: [
          P(door + ' Two versions are tried. **Version A** asks a data centre about every card, and without an answer the door stays shut. **Version B** has a chip. It copies the list of members every day at ' + clock(q.copy) + ', and then it asks nobody.'),
          P('This morning the line to the internet is cut from **' + clock(q.from) + ' to ' + clock(q.to) + '**. Four people hold a card to the door.'),
          TABLE(['visit', 'time', 'who it is'], q.who.map(function (w, i) { return [String(i + 1), clock(w.t), says[i]]; }))
        ],
        parts: [
          part('What does the door do in version A?', [ask('A')]),
          part('What does the door do in version B?', [ask('B')]),
          part('A door decides wrongly when it stays shut for a member, or opens for somebody who is not a member at that moment.', [[count('A', want[0]), count('B', want[1])]], {
            why: 'Version A knows every change at once, but only while the line is there. Version B goes on without the line, but it does not know what has changed since its copy.',
            show: [TABLE(['visit', 'a member then?', 'version A', 'version B'], q.who.map(function (w, i) { return [String(i + 1), w.now ? 'yes' : 'no', OPEN[w.A ? 0 : 1], OPEN[w.B ? 0 : 1]]; }))]
          })
        ]
      };
    }
  });

  // ---------- question 3: a crowd of jobs, and computers that are rented ----------
  // [the service, who rents, one job, several, when the crowd comes, when it is quiet]
  var CROWDS = [
    ['A web site cuts the sun out of photos of an eclipse, and joins them into one film.', 'The site', 'photo', 'photos', 'In the hour of the eclipse', 'A week later'],
    ['An app names the stars in a photo of the night sky.', 'Its maker', 'photo', 'photos', 'In a night full of shooting stars', 'In a night full of clouds'],
    ['A zoo lets people vote on the web for the name of a baby giraffe.', 'The zoo', 'vote', 'votes', 'In the last hour', 'In the first night'],
    ['An insurance firm gets photos of cars from its customers, and a program looks for dents.', 'The firm', 'photo', 'photos', 'On the day after a hailstorm', 'In a week of fine weather'],
    ['A web site checks whether a photo is good enough for a passport.', 'The site', 'photo', 'photos', 'In the week before the holidays', 'In November'],
    ['A web site turns photos of old family letters into typed text.', 'The site', 'photo', 'photos', 'On the evening when it is on television', 'A month later']
  ];
  // Nothing is left over in 20 of the 60. The computers that are just enough have no work to spare in 20, and some in 40
  kind('A2.1.2', {
    id: 'crowd', q: 3, land: 2, form: 'Predict', tag: 'how much work comes in', keeps: 'one computer, one job after the other', list: range(0, 60),
    make: function (r, item) {
      var c = CROWDS[(item + Math.floor(item / 6)) % 6], none = item % 3 === 0, exact = item < 20;
      var q = until(function () {
        var ms = r.pick([5, 10, 20, 25, 40, 50, 100, 125, 200, 250]), each = 1000 / ms, n = r.int(5, 48), peak = exact ? n * each : n * each - r.int(1, each - 1), spare = r.int(0, 4), broken = r.int(1, 6), works = n + spare - broken;
        var left = Math.max(0, peak - works * each), quiet = r.int(1, Math.max(2, Math.floor(peak / 8))), few = Math.ceil(quiet / each);
        return peak >= 60 && works > 0 && (left === 0) === none && quiet >= 3 && few < n && quiet % 10 !== 0 && peak !== left && few !== broken && { ms: ms, each: each, n: n, peak: peak, spare: spare, broken: broken, left: left, quiet: quiet, few: few };
      });
      var works = q.n + q.spare - q.broken, ones = c[3];
      return {
        spec: { ms: q.ms, peak: q.peak, spare: q.spare, broken: q.broken, quiet: q.quiet },
        stem: [P(c[0] + ' ' + c[1] + ' rents computers in a data centre. Each computer takes one ' + c[2] + ' after the other, and needs **' + q.ms + ' ms** for each of them.')],
        parts: [
          part(c[4] + ', ' + nf(q.peak) + ' ' + ones + ' arrive every second.', [[
            num(ones + ' that one computer can do in a second', q.each, [[q.ms, 'One computer: that is the time for one ' + c[2] + '. How many times does it fit into a second?'], [round(1 / q.ms), 'One computer: a second has 1,000 ms.'], [q.ms * 1000, 'One computer: how many times does ' + q.ms + ' ms fit into 1,000 ms?']]),
            num('fewest computers that leave nothing over', q.n, [[q.n - 1, 'The fewest: is anything left over at the end of each second?'], [q.n + 1, 'The fewest: would one computer less do as well?'], [round(q.peak / q.each), 'The fewest: you cannot rent a part of a computer.'], [round(q.peak / q.ms), 'The fewest: divide by what one computer can do in a second.']])
          ]], { why: '1,000 \u00f7 ' + q.ms + ' = ' + q.each + '. ' + q.n + ' computers can do ' + nf(q.n * q.each) + ' a second, and ' + (q.n - 1) + ' can do only ' + nf((q.n - 1) * q.each) + '.' }),
          part(c[1] + ' rents ' + (q.spare ? q.spare + ' more than that, to be safe' : 'just as many as that') + '. Then ' + (q.broken === 1 ? 'one of them breaks' : q.broken + ' of them break') + ' down.', [[
            num(ones + ' left over in every second', q.left, [[q.broken * q.each, 'Left over: that is what the broken ones would have done. Is all of it missed?'], [works * q.each, 'Left over: that is what the others can do. How many arrive?'], [q.peak, 'Left over: the other computers go on.'], [q.broken, 'Left over: those are computers. Count ' + ones + '.'], [0, 'Left over: how many computers still work, and how much can they do in a second?'], [Math.abs(q.broken - q.spare) * q.each, 'Left over: work out what the computers that are left can do, and compare it with what arrives.']])
          ]], { why: works + ' computers still work, and they can do ' + nf(works * q.each) + ' ' + ones + ' a second. ' + nf(q.peak) + ' arrive.' }),
          part(c[5] + ', only ' + nf(q.quiet) + ' ' + ones + ' arrive every second, and all the computers work again.', [[
            num('fewest computers that leave nothing over now', q.few, [[q.few - 1, 'Now: is anything left over at the end of each second?'], [q.few + 1, 'Now: would one computer less do as well?'], [round(q.quiet / q.each), 'Now: you cannot rent a part of a computer.']]),
            num('computers that can be given back', q.n + q.spare - q.few, [[q.n - q.few, 'Given back: how many were rented in all?'], [q.few, 'Given back: those are the ones that stay.'], [works - q.few, 'Given back: all of them work again.'], [q.n + q.spare, 'Given back: some must stay.']])
          ]], { why: 'Rented were ' + (q.spare ? q.n + ' + ' + q.spare + ' = ' + (q.n + q.spare) : q.n) + ' computers, and ' + (q.n + q.spare) + ' \u2212 ' + q.few + ' = ' + (q.n + q.spare - q.few) + '. Computers that somebody has bought cannot be given back.' })
        ]
      };
    }
  });

  // ---------- question 4: one list in two places, and a cable that is cut ----------
  // [the scene, one ticket, several, the head of the column of places, the two places, what a ticket is good for, several of them, the rule while the cable is cut]
  var PAIRS = [
    ['A small steam train runs through a park and stops at two stations. Every ticket has a number, and it is good for one ride from either station.', 'ticket', 'tickets', 'station', ['Lake', 'Hill'], 'second rides', 'nobody gets on'],
    ['Every visitor of a book fair wears a badge with a number. It is good for one free poster, at either of two stands.', 'badge', 'badges', 'stand', ['left', 'right'], 'second posters', 'nobody gets a poster'],
    ['An observation tower has a door to the north and a door to the south. Every ticket has a number, and it is good for one visit through either door.', 'ticket', 'tickets', 'door', ['north', 'south'], 'second visits', 'nobody gets in'],
    ['Every child at a winter market wears a wristband with a number. It is good for one hot chocolate, at either of two huts.', 'wristband', 'wristbands', 'hut', ['red', 'blue'], 'second cups', 'nobody gets a cup']
  ];
  // Of the 60, rule 1 gives nothing away twice in 10, one thing in 20, two in 20 and three in 10. All six visits while the cable is
  // cut have a good number only in the last 10
  kind('A2.1.2', {
    id: 'apart', q: 4, land: 2, form: 'Sabo', bug: true, tag: 'two lists that cannot talk', keeps: 'one number, one turn', list: range(0, 60),
    make: function (r, item) {
      var s = PAIRS[(item + Math.floor(item / 6)) % 4], want = [0, 1, 2, 1, 2, 3][item % 6], gone = Math.min(1 + Math.floor(item / 6) % 3, want === 3 ? 2 : 3);
      var q = until(function () {
        var codes = r.sample(range(11, 98), 8), t = 120 + r.int(1, 8), visits = [], i;
        for (i = 0; i < 9; i++) { visits.push([t, r.int(0, 1), r.pick(codes)]); t += r.int(3, 8); }
        var from = Math.floor((visits[1][0] + visits[2][0]) / 2), to = Math.floor((visits[7][0] + visits[8][0]) / 2), known = [[], []], used = [], start = null, second = 0, away = 0, good = 0;
        visits.forEach(function (v) {
          var cut = v[0] > from && v[0] < to, at = v[1], n = v[2];
          if (cut && !start) start = used.slice();
          if (v[0] > to) known = [used.slice(), used.slice()];
          if (cut && start.indexOf(n) < 0) good += 1;
          if (known[at].indexOf(n) >= 0) { away += 1; return; }
          if (used.indexOf(n) >= 0) second += 1; else used.push(n);
          known[at].push(n);
          if (!cut) known[1 - at].push(n);
        });
        return second === want && away === gone && good >= 3 && (good <= 5 || want === 3) && good !== second && used.length !== good && { visits: visits, from: from, to: to, second: second, away: away, good: good, all: used.length, served: 9 - away };
      });
      var cable = clock(q.from) + ' to ' + clock(q.to), inCut = q.visits.filter(function (v) { return v[0] > q.from && v[0] < q.to; }).length;
      return {
        spec: { cut: [q.from, q.to], visits: q.visits },
        stem: [
          P(s[0] + ' Both places keep a list of the used numbers, and tell each other at once. From **' + cable + '** the cable between them is cut. In this time each place knows its old list and what it writes down itself.'),
          TABLE(['time', s[3], s[1]], q.visits.map(function (v) { return [clock(v[0]), s[4][v[1]], String(v[2])]; }))
        ],
        parts: [
          part('Rule 1: go on, and put the lists together when the cable is mended.', [[
            num(s[5] + ' that are given away', q.second, [0, 1, 2, 3, 4].map(function (n) { return [n, 'Given away: for each visit while the cable is cut, ask what this place can know.']; })),
            num('times that somebody is sent away', q.away, [[q.away + q.second, 'Sent away: some of them are not noticed.'], [0, 'Sent away: some numbers are on the list of the place where they are shown.']].concat([1, 2, 3, 4].map(function (n) { return [n, 'Sent away: at each line, is the number on the list of this place?']; })))
          ]], { why: 'While the cable is cut, a place cannot know what the other one writes down. Before and after, both know the same.' }),
          part('Rule 2: while the cable is cut, ' + s[6] + '.', [[
            num('times that a good ' + s[1] + ' is turned away, from ' + cable, q.good, [[inCut, 'Rule 2: are all the numbers in this time still good?'], [q.second, 'Rule 2: nobody is served in this time, so nothing is used up either.']].concat([1, 2, 3, 4, 5, 6].map(function (n) { return [n, 'Rule 2: take the visits while the cable is cut. Which numbers were used before the cut?']; })))
          ]], { why: 'Good is every number that was not used before the cut. Nobody is served in this time, so a good number stays good.' }),
          part('Back to rule 1. In the end, the two lists become one, and no number stands on it twice.', [[
            num('numbers on the list after the last visit', q.all, [[q.served, 'The list: some numbers were used twice.'], [9, 'The list: nine visits, but not nine numbers.'], [q.all + 1, 'The list: count every number once.'], [q.all - 1, 'The list: every number that was served is on it, and only once.']])
          ]])
        ]
      };
    }
  });

  // ---------- question 6: one mast and its crowd ----------
  var CROWD = [['A contest for sand castles fills a beach.', 'on the beach'], ['Thousands of people watch a parade of flowers.', 'at the parade'], ['At an airfield, a crowd has come to see old aeroplanes.', 'at the airfield'], ['A bicycle race ends in a small village in the hills.', 'at the finish']];
  // Of the 60, the friend with the weak signal is first in 40. The masts that are just enough have nothing to spare in 20. Where the
  // phones do not divide evenly, one mast has a phone more: it, too, gives each of them enough, so that there is one right answer
  kind('A2.1.2', {
    id: 'mast', q: 6, land: 3, form: 'Why like that?', tag: 'how many phones share one mast', keeps: 'masts of one kind', list: range(0, 60),
    make: function (r, item) {
      var c = CROWD[(item + Math.floor(item / 4)) % 4], friend = item % 3 !== 0, exact = item < 20;
      var q = until(function () {
        var R = r.pick([100, 200, 300, 400, 500, 600, 800, 1000]), N = r.pick(friend ? [200, 250, 400, 500, 800, 1000, 1200, 1500, 2000] : [40, 50, 60, 80, 100, 120, 200]), MB = r.pick([1, 1.5, 2, 2.5, 3, 4, 5]), few = r.pick(friend ? [4, 5, 8, 10, 16, 20, 25, 40] : [50, 60, 75, 80, 100, 120, 150, 200, 250]), aim = r.pick([0.5, 1, 2, 3, 4, 5, 8, 10, 20]);
        var share = R / N, theirs = R / few / 2, secs = 8 * MB / share, masts = Math.ceil(N * aim / R - 1e-9);
        return two(share) && two(theirs) && whole(secs) && secs >= 2 && secs <= 400 && (theirs > share) === friend && (friend ? theirs >= 1.5 * share : share >= 1.5 * theirs) && masts >= 2 && masts <= 15 && whole(N * aim / R) === exact && Math.ceil(N / masts) * aim <= R && few !== N && share !== secs && { R: R, N: N, MB: MB, few: few, aim: aim, share: round(share), theirs: round(theirs), secs: Math.round(secs), masts: masts };
      });
      var WHO = ['yours', 'your friend\u2019s'], bits = 8 * q.MB;
      return {
        spec: { rate: q.R, phones: q.N, megabytes: q.MB, few: q.few, aim: q.aim },
        stem: [P(c[0] + ' One mast serves the cell there. It carries **' + nf(q.R) + ' megabits** a second for all phones together, and every phone that is sending gets the same share. Your photo is ' + q.MB + ' MB, which is ' + bits + ' megabits.')],
        parts: [
          part(nf(q.N) + ' phones are sending at the same time, and yours is one of them.', [[
            num('your share, in megabits a second', q.share, [[round(q.N / q.R), 'Your share: divide what the mast carries by the phones.'], [q.R, 'Your share: that is for all phones together.'], [round(q.share / 8), 'Your share: in megabits, not in megabytes.']]),
            num('seconds until your photo is sent', q.secs, [[round(q.MB / q.share), 'The time: the photo has more megabits than megabytes.'], [round(bits * q.share), 'The time: how many times does your share fit into the photo?'], [round(bits / q.R), 'The time: you do not have the mast to yourself.'], [round(q.share / bits), 'The time: how many times does your share fit into the photo?']])
          ]], { why: nf(q.R) + ' \u00f7 ' + nf(q.N) + ' = ' + q.share + ', and ' + bits + ' \u00f7 ' + q.share + ' = ' + q.secs + '.' }),
          part('You stand close to the mast, and your phone shows all its bars. At the same moment, a friend some kilometres away sends a photo of the same size. That phone shows one bar of four. The mast there is of the same kind, and **' + q.few + '** phones are sending, your friend\u2019s among them. With a weak signal, a phone gets only half of a full share.', [[
            num('your friend\u2019s share, in megabits a second', q.theirs, [[round(q.R / q.few), 'Your friend: the signal there is weak.'], [round(q.share / 2), 'Your friend: another mast, and another number of phones.'], [round(2 * q.R / q.few), 'Your friend: half of a full share, not twice as much.'], [round(q.R / 2), 'Your friend: how many phones share that mast?']]),
            pick('the photo that is sent first', WHO, WHO[friend ? 1 : 0], WHO.map(function (w) { return [w, 'First: compare the two shares, not the bars.']; }))
          ]], { why: 'The bars show how strong the signal is. They do not show how many phones share the mast.' }),
          part('The provider wants to give every phone ' + c[1] + ' at least ' + q.aim + ' ' + (q.aim === 1 ? 'megabit' : 'megabits') + ' a second. More masts of this kind are put up, and the phones are spread evenly over them.', [[
            num('fewest masts that are enough, the first one among them', q.masts, [[q.masts - 1, 'The masts: does every phone get what the provider wants?'], [q.masts + 1, 'The masts: would one mast less do as well?'], [round(q.N * q.aim / q.R), 'The masts: nobody can put up a part of a mast.'], [nfree(q.N * q.aim), 'The masts: that is what all the phones need together. How much does one mast carry?']])
          ]], { why: 'All phones together need ' + nf(q.N) + ' \u00d7 ' + q.aim + ' = ' + nf(round(q.N * q.aim)) + ' megabits a second. ' + q.masts + ' masts carry ' + nf(q.masts * q.R) + ', and ' + (q.masts === 2 ? 'one carries' : q.masts - 1 + ' carry') + ' ' + nf((q.masts - 1) * q.R) + '.' })
        ]
      };
    }
  });
  function nfree(x) { return round(x); }

  // ---------- question 7: from what people notice to the kind ----------
  var FIVE = ['cloud computing', 'edge computing', 'the internet', 'a distributed system', 'a mobile network'];
  // for each of the five: five things that go well, five that go wrong, five that somebody needs
  var LINES = [
    [['A firm that plans bridges rents 400 computers for two nights, and gives them back on the third day.', 'Two people start a firm in a kitchen. On the first day they rent 50 computers, and not one of them stands in the kitchen.', 'A shop on the web rents twenty more computers within ten minutes, and nobody has to carry one in.', 'A tablet is stolen from a car. The drawings are safe, on storage that its owner rents from a firm far away.', 'A small museum has no server room any more. It pays another firm for every hour on its machines.'],
      ['A firm works on rented computers far away. Its line is cut, and everybody goes home.', 'A firm that rents out storage doubles its prices, and it would take months to move forty years of photos.', 'Somebody has forgotten to give back 60 rented computers. The bill comes at the end of the month.', 'A doctor keeps letters on rented storage in another country, and the patients ask who may read them there.', 'The firm that rents out the computers closes down in spring. Its customers have six weeks to move.'],
      ['For one week of the year, a tax office wants to rent ten times as many computers as in the other weeks.', 'A researcher needs 900 computers for one afternoon only, and wants to pay for that afternoon and no more.', 'A young firm cannot say whether it will have a hundred customers or a million. It does not want to buy machines for a million.', 'A school wants to keep its films safe, and it would rather pay somebody than look after a server.', 'A shop wants to pay for its computers only in the hours in which they have work.']],
    [['A box on a pole looks at its own photos of a power line, and sends only one word: ice.', 'A small computer in a tractor sees the stones in front of the plough, and lifts it in time. It needs no line for that.', 'A toy parrot knows the voice of its child, and the sound never leaves the toy.', 'A camera in a forest counts deer on its own chip. Once a week it sends a single number.', 'A small computer under the counter counts the people who come into a shop, and no picture of them leaves the shop.'],
      ['The small computer on the spot needs a minute for a photo that a data centre would check in a moment.', 'A small computer hangs on each of 300 poles, and somebody has to climb up to every one that stops.', 'A thief unscrews the camera from the wall. The chip that did all the thinking is in it.', 'The chip in the camera is too weak for the new program, so all 50 cameras have to be changed.', 'The small computer stands beside the oven that it watches, in the same heat, and it does not last long.'],
      ['A robot arm must stop within 5 ms when a hand comes near. There is no time to ask a data centre.', 'A ship measures its engine a thousand times a second, and must notice a fault at once. Its line by satellite is far too slow for all these numbers.', 'In a tunnel without any line, a machine must tell a cracked wall from a wet one.', 'A family wants a lamp that obeys a spoken word, but no word may leave the house.', 'At night a snow plough must see a parked car in time, also where no data centre can be reached.']],
    [['A letter from an office in Peru crosses the networks of seven owners, and is in Norway a moment later.', 'One owner switches a network off, and the messages go round it, through the networks of others.', 'An island joins its own network to that of a neighbour, and from that day it can write to the whole world.', 'A library in Kenya and a reader in Iceland have different providers, and still the e-book arrives.', 'No one person is in charge of it. Every network in it keeps to the same rules, and that is enough.'],
      ['Strangers on other continents try the password of your server every few seconds.', 'Your message passes the networks of many owners, and you have chosen none of them.', 'A film stops again and again. The fault is in a network far away, and nobody is in charge of the whole way.', 'False bills come from all over the world, because any network may join.', 'Nobody can promise when a message arrives, because it passes the networks of many owners.'],
      ['Two firms have networks of their own and different providers, and they want to write to each other.', 'A village has its own network, and wants to reach the networks of everybody else.', 'A message must get through, even if one of the networks on its way is switched off.', 'A poet in a small town wants to be read on every continent, whatever provider the readers have.', 'The networks of many owners are built in different ways, and still they must be able to pass messages on to each other.']],
    [['Forty computers work out one weather map, each for its own square.', 'Computers in three cities keep one list of the seats of a railway. To a traveller they look like a single one.', 'One of 60 computers breaks down in the middle of a long sum. The others take over its share, and nobody outside notices.', 'Each of 200 computers draws one second of a cartoon, and in the morning there is one film.', 'Volunteers lend a project their computers at home. Each one tests other numbers, and together they hunt for one large prime number.'],
      ['A seat is sold twice, because two of the computers that share the list could not talk for a minute.', 'Thirty-nine computers have done their part of the sum, and all of them wait for the slowest one.', 'The clocks of the 30 computers that share the job do not agree, so nobody knows which of two changes came first.', 'Twice as many computers share the job now, but it still takes more than half of the old time. They have to talk to each other too much.', 'The mistake comes only when three of the computers that share the list answer in one special order. It takes weeks to find.'],
      ['A list is too long for any single computer, but to its users it must look like one list.', 'One computer would need 30 years for a sum. It can be cut into pieces, one for each of many computers.', 'A list must go on answering when any one of its computers breaks down, and no user may notice.', 'A radio telescope delivers more numbers in an hour than one computer can read in a year, so many of them must share the job.', 'A huge map must be ready by tomorrow. Many computers are there, and each of them can draw one square of it.']],
    [['On a long ride to the coast, a passenger keeps the same call for 40 km, and one mast after the other takes it over.', 'A painter on a hillside sends a photo of the valley. There is no cable for miles, but there is a mast on the next hill.', 'A flood has torn away the cables of a valley. A van with a mast brings the phones back.', 'A stolen bicycle tells its owner where it stands, in every street that a mast can reach.', 'A lorry sends its place every minute, on all the roads between two countries, from one cell to the next.'],
      ['In a cellar with thick walls, the last bar on the phone is gone.', 'At midnight, a square full of people writes at once, and the only mast cannot serve them all.', 'Behind the mountain no mast can be reached, and the call breaks off.', 'The next mast is far away. The phone has to send with all its power, and its battery is empty by noon.', 'The new masts stand only in the towns. In the villages the phones are as slow as before.'],
      ['A walker who breaks a leg in the hills must be able to call for help.', 'A firm wants to hear from each of its 80 lorries every minute, wherever they drive.', 'A camera team walks through a market without any cable, and its pictures must be on television at once.', 'People who wear an alarm button round the neck must be able to call for help from the park, too.', 'A screen in a moving coach has to show the news of the last minute, and no cable can follow a coach.']]
  ];
  var ASK = [
    'cloud computing means that you rent computers or storage from a firm that runs them in a data centre. Is that so here?',
    'edge computing means that a small computer works close to the place where the data is made. Is that so here?',
    'the internet joins the networks of many owners. Is that so here?',
    'in a distributed system, many computers share one job, and they look like one. Is that so here?',
    'a mobile network joins phones and other things by radio, cell by cell. Is that so here?'
  ];
  // Six lines in each question. Of the 60, 20 have all five kinds, 20 have four of them and 20 have three. Each kind is right 72 times
  kind('A2.1.2', {
    id: 'kind', q: 7, land: 3, form: 'Gostan', tag: 'from what people notice to the kind', keeps: 'the five kinds', list: range(0, 60),
    make: function (r, item) {
      var a = Math.floor(item / 3) % 5, step = 1 + Math.floor(item / 15), k = [0, 1, 2, 3, 4].map(function (i) { return (a + i * step) % 5; });
      var six = [[0, 1, 2, 3, 4, 0], [0, 1, 2, 0, 3, 1], [0, 1, 2, 0, 1, 2]][item % 3].map(function (i) { return k[i]; });
      var lines = six.map(function (which, i) { return LINES[which][Math.floor(i / 2)][r.int(0, 4)]; });
      function ask(i) { return pick(i + 1 + ': ' + lines[i], FIVE, FIVE[six[i]], FIVE.map(function (f, j) { return [f, 'Line ' + (i + 1) + ': ' + ASK[j]]; })); }
      return {
        spec: { lines: lines },
        stem: [P('Each line is about one of five kinds of infrastructure. Which one? A kind may come up twice, or not at all.')],
        parts: [
          part('Something goes well', [[ask(0), ask(1)]]),
          part('Something goes wrong', [[ask(2), ask(3)]]),
          part('Somebody needs something', [[ask(4), ask(5)]])
        ]
      };
    }
  });
});
