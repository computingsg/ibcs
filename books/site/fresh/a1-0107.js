/* The fresh questions of flat A1.1.7, Secondary storage: where data sleeps. Only the page of this flat loads this script:
   see "Fresh questions" in site/README.md. tools/fresh/a1_0107.py answers each question again with code/film_store.py,
   the model that the flat's pages were made from, or step by step. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, P = K.P, TABLE = K.TABLE, nf = K.nf, range = K.range;
  K.listings('A1.1.7', {}, {});   // this flat prints no code

  function exact(x) { return Math.round(x * 1e7) / 1e7; }   // 0.1 + 0.2 is 0.3 again
  function places(x) { return (String(x).split('.')[1] || '').length; }   // digits after the point
  function some(f) { var tries = 0, x; do { x = f(); tries += 1; if (tries > 60000) throw new Error('A1.1.7: no question after 60,000 tries'); } while (!x); return x; }

  // ---------- question 1: many files of one size, on two drives ----------
  // On the HDD the waiting takes longer in 24 questions, the reading in 24, and both take as long in 12. So half the wait
  // saves more, or twice the speed does, or both save as much. The size of one file decides, together with the drive.
  var JOBS = [
    ['the sounds of a game', [0.25, 0.5, 1]], ['the pictures of a stop-motion film', [1, 1.5, 2, 3]], ['the scanned pages of a comic', [1, 2, 3]],
    ['the photos for a yearbook', [2, 4, 5]], ['the icons of an app', [0.2, 0.25, 0.4]], ['the clips of a dance video', [20, 40, 50]]
  ];
  var DISKS = [[0.01, 125], [0.01, 100], [0.012, 125], [0.01, 200], [0.008, 125], [0.015, 100]], CHIPS = [[0.0001, 500], [0.0001, 400], [0.0002, 500], [0.0001, 1000], [0.0002, 250]];
  kind('A1.1.7', {
    id: 'files', q: 1, land: 1, form: 'Compare', tag: 'the job', keeps: 'one wait for each place, and then the data', list: range(0, 60),
    make: function (r, item) {
      var want = ['wait', 'read', 'both', 'wait', 'read'][item % 5];
      var q = some(function () {
        var job = r.pick(JOBS), size = r.pick(job[1]), hdd = r.pick(DISKS), ssd = r.pick(CHIPS);
        var n = size >= 20 ? r.pick([20, 25, 30, 40, 50]) : r.pick([100, 200, 250, 300, 400, 500, 600, 800, 1000, 1200, 1500, 2000]);
        var mb = exact(n * size), on = [hdd, ssd].map(function (d) { var wait = exact(n * d[0]), read = exact(mb / d[1]); return { wait: wait, read: read, all: exact(wait + read) }; });
        var is = on[0].wait > on[0].read ? 'wait' : on[0].wait < on[0].read ? 'read' : 'both', most = Math.max(on[0].wait, on[0].read), least = Math.min(on[0].wait, on[0].read);
        if (is !== want || (is !== 'both' && most < 1.15 * least) || n === mb) return null;
        if (on.some(function (x) { return places(x.read) > 3 || places(x.all) > 4; }) || on[0].all > 120) return null;
        return { job: job[0], size: size, n: n, mb: mb, hdd: hdd, ssd: ssd, on: on };
      });
      var H = q.on[0], S = q.on[1], options = ['half the wait', 'twice the speed', 'both as much'], right = { wait: options[0], read: options[1], both: options[2] }[want];
      var one = exact(H.read + q.hdd[0]);
      function three(name, d, x) {
        return [
          num(name + ': waiting', x.wait, [[d[0], name + ': that is one wait. How many places are there?'], [exact(q.mb * d[0]), name + ': it waits once for each file, not once for each MB.'],
            [exact(x.wait * 10), name + ': check the decimal point of the waiting.'], [exact(x.wait / 10), name + ': check the decimal point of the waiting.']], { u: 's' }),
          num(name + ': reading', x.read, [[exact(q.size / d[1]), name + ': that is the data of one file.'], [exact(q.n / d[1]), name + ': divide the MB by the speed, not the number of files.'],
            [exact(d[1] / q.mb), name + ': divide the MB by the speed, not the speed by the MB.']], { u: 's' }),
          num(name + ': both together', x.all, [[exact(x.read + d[0]), name + ': there is more than one place.'], [exact(Math.abs(x.wait - x.read)), name + ': first it waits, and then it reads. Add the two times.'],
            [exact(x.wait * x.read), name + ': add the two times. Do not multiply them.']], { u: 's' })
        ];
      }
      function line(name, d, x) { return [name, nf(q.n) + ' × ' + d[0] + ' = ' + nf(x.wait) + ' s', nf(q.mb) + ' ÷ ' + nf(d[1]) + ' = ' + nf(x.read) + ' s', nf(x.all) + ' s']; }
      return {
        spec: { files: q.n, size: String(q.size), hdd: [String(q.hdd[0]), q.hdd[1]], ssd: [String(q.ssd[0]), q.ssd[1]] },
        stem: [P('A laptop must read ' + q.job + ': ' + nf(q.n) + ' files of ' + q.size + ' MB each. Every file is in a place of its own. Each place costs one wait, and then the data comes.'),
          TABLE(['', 'one wait', 'then'], [['an HDD', q.hdd[0] + ' s', nf(q.hdd[1]) + ' MB a second'], ['an SSD', q.ssd[0] + ' s', nf(q.ssd[1]) + ' MB a second']])],
        parts: [
          part('All the files from the HDD', [three('HDD', q.hdd, H)]),
          part('All the files from the SSD', [three('SSD', q.ssd, S)], { show: [TABLE(['', 'waiting', 'reading', 'together'], [line('HDD', q.hdd, H), line('SSD', q.ssd, S)])] }),
          part('A better HDD has half the wait, or twice the speed', [[pick('what saves more time with these files', options, right, [
            [options[0], want === 'both' ? 'Halve each of your two times for the HDD. What is saved each time?' : 'Which of your two times for the HDD gets shorter with this change? Is it the longer one?'],
            [options[1], want === 'both' ? 'Halve each of your two times for the HDD. What is saved each time?' : 'Which of your two times for the HDD gets shorter with this change? Is it the longer one?'],
            [options[2], 'Compare your two times for the HDD. Does half of each save as much?']])]],
            { why: 'Half the wait saves ' + nf(exact(H.wait / 2)) + ' s, and twice the speed saves ' + nf(exact(H.read / 2)) + ' s.' }),
          part('The same data is packed into one long file, in one place', [[num('from the HDD', one, [[H.read, 'One place still costs one wait.'], [H.all, 'That is with a place for each file.'],
            [exact(q.size / q.hdd[1] + q.hdd[0]), 'The long file holds the data of all the files.'], [q.hdd[0], 'That is the wait. The data must come too.']], { u: 's' })]],
            { why: 'One wait of ' + q.hdd[0] + ' s, and the same ' + nf(H.read) + ' s of reading.' })
        ]
      };
    }
  });

  // ---------- question 2: three copies, and three accidents ----------
  // First each accident happens on its own. Then all three happen in one month, and no copy is left: one change out of four
  // would have saved one. What decides is where a copy is, whether it is plugged in, and whether its drive has parts that move.
  // The right change moves a copy to the leader's home, the club room or the club bag (12 questions each), unplugs one (18) or
  // puts an SSD in place of an HDD (6).
  var ON = ['a portable HDD', 'a portable SSD', 'a flash drive', 'an optical disc'], AT = { bag: 'in the club bag', room: 'in the club room', home: 'at the leader’s home' };
  var ACCIDENTS = {
    fall: 'The laptop and every drive that is plugged in to it fall to the floor while they work.',
    bus: 'The club bag is left behind on a bus.',
    water: 'A pipe bursts, and the water ruins everything in the club room.',
    theft: 'Thieves take every drive and disc from the leader’s home.',
    virus: 'A virus scrambles every file that the laptop can reach.',
    dark: 'Nothing has any power for a month.'
  };
  var SHORT = { fall: 'the fall', bus: 'the bus', water: 'the water', theft: 'the thieves', virus: 'the virus', dark: 'the month without power' };
  var SETS = ['none', 'A', 'B', 'C', 'A and B', 'A and C', 'B and C', 'all three'], FILMS = ['the film of the sack race', 'the film of the tug of war', 'the film of the relay', 'the film of the prize giving', 'the film of the egg race', 'the film of the whole telematch'];
  function lost(accident, c) { // c: [on, at, plugged]
    return accident === 'fall' ? c[2] && c[0] === ON[0] : accident === 'bus' ? c[1] === 'bag' : accident === 'water' ? c[1] === 'room' : accident === 'theft' ? c[1] === 'home' : accident === 'virus' ? c[2] : false;
  }
  function named(letters) { return letters.length === 3 ? SETS[7] : letters.length ? letters.join(' and ') : SETS[0]; }
  function left(accident, plan) { return ['A', 'B', 'C'].filter(function (x) { return !lost(accident, plan[x]); }); }
  function copyPlan(plan, letter, to) { var p = { A: plan.A, B: plan.B, C: plan.C }; p[letter] = to; return p; }
  function changesOf(plan, laptop) {
    var all = [];
    ['A', 'B', 'C'].forEach(function (x) {
      var c = plan[x];
      ['home', 'room', 'bag'].forEach(function (at) { if (at !== c[1]) all.push({ copy: x, sort: at, to: [c[0], at, false], says: 'keep ' + x + ' ' + AT[at] }); });
      if (c[2]) all.push({ copy: x, sort: 'out', to: [c[0], c[1], false], says: 'unplug ' + x + ' after each use' });
      if (!c[2] && c[1] === laptop && c[0] !== ON[3]) all.push({ copy: x, sort: 'in', to: [c[0], c[1], true], says: 'leave ' + x + ' plugged in' });
      if (c[0] === ON[0]) all.push({ copy: x, sort: 'ssd', to: [ON[1], c[1], c[2]], says: 'buy an SSD in place of ' + x });
      if (c[0] === ON[1] || c[0] === ON[2]) all.push({ copy: x, sort: 'hdd', to: [ON[0], c[1], c[2]], says: 'buy an HDD in place of ' + x });
    });
    return all;
  }
  kind('A1.1.7', {
    id: 'copies', q: 2, land: 1, form: 'Sabo', tag: 'the accident', keeps: 'three copies of one film', list: range(0, 60),
    make: function (r, item) {
      var want = ['home', 'out', 'room', 'bag', 'out', 'ssd', 'home', 'out', 'room', 'bag'][item % 10];
      var q = some(function () {
        var laptop = r.pick(['room', 'bag', 'home']), plan = {};
        ['A', 'B', 'C'].forEach(function (x) {
          var on = r.pick([ON[0], ON[0], ON[1], ON[2], ON[3]]), at = r.pick([laptop, laptop, 'bag', 'room', 'home']);
          plan[x] = [on, at, at === laptop && on !== ON[3] && r.bool(0.6)];
        });
        var happens = Object.keys(ACCIDENTS).filter(function (a) { return a !== 'dark' || r.bool(0.4); });
        while (happens.length > 3) happens.splice(r.int(0, happens.length - 1), 1);
        function month(p) { return ['A', 'B', 'C'].filter(function (x) { return !happens.some(function (a) { return lost(a, p[x]); }); }); }
        var safe = happens.map(function (a) { return left(a, plan); }), sizes = safe.map(function (s) { return s.length; });
        if (month(plan).length || sizes.filter(function (n) { return n === 1 || n === 2; }).length < 2 || new Set(safe.map(named)).size < 3) return null;
        if (plan.A[0] === plan.B[0] && plan.B[0] === plan.C[0]) return null;
        var good = [], bad = [];
        changesOf(plan, laptop).forEach(function (c) { (month(copyPlan(plan, c.copy, c.to)).length ? good : bad).push(c); });
        good = good.filter(function (c) { return c.sort === want; });
        if (!good.length || bad.length < 3) return null;
        var right = r.pick(good), all = r.sample(bad, 3); all.splice(item % 4, 0, right);
        if (new Set(all.map(function (c) { return c.copy; })).size < 2 || new Set(all.map(function (c) { return c.sort; })).size < 3) return null;
        return { laptop: laptop, plan: plan, happens: happens, safe: safe, changes: all, right: right };
      });
      var why = {
        fall: 'Which drive has parts that move, and is at work when it falls?', bus: 'Where is each copy? Read the third column again.', water: 'Where is each copy? Read the third column again.', theft: 'Where is each copy? Read the third column again.',
        virus: 'The laptop reaches only what is plugged in. Read the last column again.', dark: 'Does any of these need power to keep its data?'
      };
      function hints(a) {
        var out = [];
        SETS.forEach(function (s) { out.push([s, why[a]]); });
        return out;
      }
      return {
        spec: { laptop: q.laptop, plan: q.plan, happens: q.happens, changes: q.changes.map(function (c) { return { copy: c.copy, to: c.to, says: c.says }; }) },
        stem: [P('The film club keeps ' + FILMS[item % FILMS.length] + ' three times. The laptop of the club is ' + AT[q.laptop] + '.'),
          TABLE(['copy', 'kept on', 'where', 'plugged in'], ['A', 'B', 'C'].map(function (x) { var c = q.plan[x]; return [x, c[0], AT[c[1]], c[2] ? 'yes' : 'no']; })),
          P('First each accident happens on its own, to the plan in this table.')],
        parts: q.happens.map(function (a, i) { return part(ACCIDENTS[a], [[pick('safe after ' + SHORT[a], SETS, named(q.safe[i]), hints(a))]]); }).concat([
          part('In one bad month all three happen, and no copy is left. Which change would have saved one?', [[pick('the change', q.changes.map(function (c) { return c.says; }), q.right.says, q.changes.filter(function (c) { return c !== q.right; }).map(function (c) {
            return [c.says, 'Play the whole month again with this change. Is a copy still left?'];
          }))]], { show: [TABLE(['safe after', 'A', 'B', 'C'], q.happens.map(function (a) { return [SHORT[a]].concat(['A', 'B', 'C'].map(function (x) { return lost(a, q.plan[x]) ? 'no' : 'yes'; })); }))] })
        ])
      };
    }
  });

  // ---------- question 3: more days of film, another price list, and a copy that must be ready in time ----------
  // With no hurry the cheapest is the disc in 24 questions, the hard disk in 18 and the flash drive in 18. With a limit of time
  // it is the hard disk, the SSD or the flash drive in 18 each and the disc in 6; in 18 of the 60 it stays the same device.
  // The disc is the slowest of the four, so where the disc is ready in time the limit rules out nothing.
  var KINDS = ['hard disk', 'SSD', 'flash drive', 'disc'], LETTERS = ['A', 'B', 'C', 'D'];
  var NAMES = { 'hard disk': 'portable hard disk', SSD: 'portable SSD', 'flash drive': 'flash drive', disc: 'Blu-ray disc' };
  var SHOP = { // room in GB, MB a second, price in cents
    'hard disk': [[1000, 125, 8000], [2000, 125, 10000], [2000, 100, 9000], [4000, 200, 16000]],
    SSD: [[500, 500, 9000], [1000, 500, 15000], [1000, 1000, 17000], [2000, 1000, 26000]],
    'flash drive': [[128, 100, 900], [128, 50, 800], [256, 100, 3000], [256, 200, 2000], [256, 50, 1700], [512, 250, 5000]],
    disc: [[25, 25, 150], [25, 20, 200], [25, 25, 300], [50, 25, 400], [50, 20, 600]]
  };
  var LIMITS = [10, 15, 20, 30, 40, 45, 50, 60, 75, 90, 120, 150, 180, 240, 300, 360, 480];
  function roomOf(gb) { return gb >= 1000 ? nf(gb / 1000) + ' TB' : gb + ' GB'; }
  function dollars(cents) { return '$' + (cents % 100 ? nf(Math.floor(cents / 100)) + '.' + String(100 + cents % 100).slice(1) : nf(cents / 100)); }
  function cheapest(list, field) { // the cheapest device, if it is clearly the cheapest
    var s = list.slice().sort(function (a, b) { return a[field] - b[field]; });
    return !s.length || s.length > 1 && s[1][field] < 1.06 * s[0][field] ? null : s[0];
  }
  var PAIRS = [['disc', 'hard disk'], ['hard disk', 'SSD'], ['flash drive', 'flash drive'], ['disc', 'SSD'], ['hard disk', 'hard disk'], ['flash drive', 'hard disk'], ['disc', 'flash drive'], ['hard disk', 'flash drive'], ['flash drive', 'SSD'], ['disc', 'disc']];
  kind('A1.1.7', {
    id: 'price', q: 3, land: 2, form: 'Predict', tag: 'the scale', keeps: 'four devices, and the two sums for each', list: range(0, 60),
    make: function (r, item) {
      var want = PAIRS[item % 10], letter = LETTERS[(item + Math.floor(item / 10)) % 4];
      var q = some(function () {
        var cams = r.int(1, 4), hours = r.int(2, 5), rate = r.pick([20, 30, 40, 50, 60]), days = r.int(2, 9), gb = cams * hours * rate * days;
        if (gb % 60 || gb > 9000 || cams + hours + rate + days === gb) return null;
        var list = KINDS.map(function (k) {
          var d = r.pick(SHOP[k]), n = Math.ceil(gb / d[0]);
          return { kind: k, room: d[0], speed: d[1], price: d[2], n: n, cost: n * d[2], minutes: exact(gb * 1000 / d[1] / 60) };
        });
        if (list.some(function (d) { return places(d.minutes) > 1; }) || list[2].n > 40) return null;
        var free = cheapest(list, 'cost');
        if (!free || free.kind !== want[0]) return null;
        var limit = r.pick(LIMITS), ready = list.filter(function (d) { return d.minutes <= limit; }), best = cheapest(ready, 'cost');
        if (!best || best.kind !== want[1] || ready.length === 4 && want[1] !== 'disc' || list.some(function (d) { return Math.abs(d.minutes - limit) < 0.08 * limit; })) return null;
        var rest = r.shuffle(LETTERS.filter(function (x) { return x !== letter; }));
        list.forEach(function (d) { d.letter = d === best ? letter : rest.pop(); });
        list.sort(function (a, b) { return a.letter < b.letter ? -1 : 1; });
        return { cams: cams, hours: hours, rate: rate, days: days, gb: gb, list: list, limit: limit, free: free, best: best, ready: ready };
      });
      var day = q.cams * q.hours * q.rate;
      return {
        spec: { cameras: q.cams, hours: q.hours, rate: q.rate, days: q.days, limit: q.limit, shop: q.list.map(function (d) { return { letter: d.letter, room: d.room, speed: d.speed, cents: d.price }; }) },
        stem: [P((q.cams === 1 ? 'One camera films' : ['', '', 'Two', 'Three', 'Four'][q.cams] + ' cameras film') + ' a telematch for ' + q.hours + ' hours, ' + (q.cams === 1 ? '' : 'each ') + 'at ' + q.rate + ' GB an hour. The film club wants to keep the films of ' + q.days + ' such days on one kind of device.'),
          TABLE(['', 'device', 'room', 'MB a second', 'one costs'], q.list.map(function (d) { return [d.letter, NAMES[d.kind], roomOf(d.room), nf(d.speed), dollars(d.price)]; })),
          P('Devices are sold whole, and a film may be split over them. 1 TB = 1,000 GB, and 1 GB = 1,000 MB.')],
        parts: [
          part('The films of all ' + q.days + ' days', [[num('together', q.gb, [[day, 'That is one day. How many days does the club keep?'], [q.hours * q.rate * q.days, 'That is one camera. How many cameras film?'],
            [q.cams * q.rate * q.days, 'That is one hour of each day. How long do the cameras film?'], [q.cams + q.hours + q.rate + q.days, 'Multiply the numbers. Do not add them.']], { u: 'GB' })]]),
          part('The price of enough devices, in dollars', [q.list.map(function (d) {
            var each = Math.ceil(day / d.room) * q.days;
            return num(d.letter, d.cost / 100, [[d.price / 100, d.letter + ': that is the price of one.'], [each * d.price / 100, d.letter + ': a device may hold the end of one film and the start of the next.'],
              d.n > 1 ? [(d.n - 1) * d.price / 100, d.letter + ': is there room for the last GB too?'] : null, [exact(q.gb / d.room * d.price / 100), d.letter + ': devices are sold whole.'],
              [Math.ceil(day / d.room) * d.price / 100, d.letter + ': that is for one day.']]);
          })]),
          part('There is no hurry', [[pick('the cheapest', LETTERS, q.free.letter, LETTERS.map(function (x) { return [x, 'Compare your four prices again.']; }))]]),
          part('All the films must be copied in ' + q.limit + ' minutes at most, one device after the other', [[pick('the cheapest that is ready in time', LETTERS, q.best.letter, q.list.map(function (d) {
            return [d.letter, d.minutes > q.limit ? d.letter + ': how many minutes does it need? Divide the MB by the speed, and then by 60.' : d.letter + ': it is ready in time. Look at the prices again.'];
          }))]], { show: [TABLE(['', 'how many', 'dollars', 'minutes'], q.list.map(function (d) { return [d.letter, nf(d.n), nf(d.n) + ' × ' + dollars(d.price) + ' = ' + dollars(d.cost), nf(d.minutes)]; }))] })
        ]
      };
    }
  });

  // ---------- question 4: three needs, and the one device that meets them all ----------
  // Each need lets some of five devices pass, and one letter passes all three. Then one need falls away, and more letters can
  // do the job. The letter that is left is the hard disk, the SSD, the flash drive, the disc or the NAS in 12 questions each.
  var FIVE = ['A', 'B', 'C', 'D', 'E'], SHELF = { // room in GB, MB a second, price in cents
    'hard disk': [[1000, 125, 8000], [2000, 125, 10000], [4000, 200, 16000]], SSD: [[500, 500, 9000], [1000, 500, 15000], [2000, 1000, 26000]],
    'flash drive': [[32, 100, 700], [64, 100, 900], [128, 100, 1400], [256, 200, 3000], [512, 250, 5500]], disc: [[25, 25, 150], [50, 25, 400], [100, 20, 900], [100, 25, 1200]],
    NAS: [[4000, 100, 50000], [8000, 100, 70000], [6000, 125, 60000]]
  };
  var CALLED = { 'hard disk': 'portable hard disk', SSD: 'portable SSD', 'flash drive': 'flash drive', disc: 'Blu-ray disc', NAS: 'NAS with two disks' };
  var WHO = ['The judges', 'The helpers at the first aid table', 'The cooks of the block', 'The families of floor 12', 'The people who sell the drinks', 'The committee of the block'];
  function kindIn(list) { return function (d) { return list.indexOf(d.kind) >= 0; }; }
  var NEEDS = { // what is asked, which device passes, two slips, each with where to look
    room: { say: function (x) { return 'all ' + nf(x.gb) + ' GB must fit on one device.'; }, ok: function (d, x) { return d.room >= x.gb; }, look: 'Compare each room with the GB that must fit.',
      slips: [[function (d, x) { return (d.room >= 1000 ? d.room / 1000 : d.room) >= x.gb; }, 'How many GB are 1 TB?'], [function (d, x) { return d.room <= x.gb; }, 'Those have less room, or just enough.']] },
    cost: { say: function (x) { return 'one device may cost ' + dollars(x.cents) + ' at most.'; }, ok: function (d, x) { return d.price <= x.cents; }, look: 'Compare each price with the limit.',
      slips: [[function (d, x) { return d.price >= x.cents; }, 'Those cost as much as the limit, or more.'], [function (d, x) { return d.price * Math.ceil(x.gb / d.room) <= x.cents; }, 'Here only the price of one device counts.']] },
    time: { say: function (x) { return 'the ' + nf(x.gb) + ' GB must be copied in ' + x.minutes + ' minutes at most.'; }, ok: function (d, x) { return x.gb * 1000 / d.speed / 60 <= x.minutes; }, look: 'How many seconds do the MB need at each speed?',
      slips: [[function (d, x) { return x.gb / d.speed <= x.minutes; }, 'How many MB are one GB? And how many seconds are in the minutes?'], [function (d, x) { return x.gb * 1000 / d.speed / 60 > x.minutes; }, 'Those need more time than that.']] },
    still: { say: function () { return 'nothing may turn while the film is read.'; }, ok: kindIn(['SSD', 'flash drive']), look: 'How does each of them read its data? Which ones need a motor?',
      slips: [[kindIn(['SSD', 'flash drive', 'disc']), 'What does a disc do while the laser reads it?'], [kindIn(['SSD', 'flash drive', 'disc', 'NAS']), 'What does a disc do while the laser reads it? And what is inside a NAS?'], [kindIn(['SSD']), 'The SSD is not the only one with flash memory.'], [kindIn(['hard disk', 'disc', 'NAS']), 'Those have parts that turn.']] },
    socket: { say: function () { return 'it must work in the USB socket of a television, with nothing in between.'; }, ok: kindIn(['hard disk', 'SSD', 'flash drive']), look: 'What does a disc go into? And how do you reach a NAS?',
      slips: [[kindIn(['hard disk', 'SSD', 'flash drive', 'NAS']), 'How does a laptop or a television reach a NAS?'], [kindIn(['hard disk', 'SSD', 'flash drive', 'disc']), 'What does a disc go into?'], [kindIn(['SSD', 'flash drive']), 'A hard disk in a case has a USB cable too.'], [kindIn(['flash drive']), 'A drive in a case has a USB cable too.']] },
    share: { say: function () { return 'four laptops must reach the files at the same time.'; }, ok: kindIn(['NAS']), look: 'Which of them is joined to a network?',
      slips: [[kindIn(['hard disk', 'SSD', 'flash drive', 'disc']), 'Each of those is in one laptop at a time.'], [kindIn(['hard disk', 'NAS']), 'A portable hard disk is plugged in to one laptop at a time.']] },
    tray: { say: function () { return 'it must play in a film player with a tray, no USB socket and no network.'; }, ok: kindIn(['disc']), look: 'What do you lay in a tray?',
      slips: [[kindIn(['hard disk', 'SSD', 'flash drive']), 'Those need a USB socket.'], [kindIn(['disc', 'NAS']), 'How would the player reach a NAS?'], [kindIn(['hard disk', 'disc']), 'A portable hard disk needs a USB socket.']] }
  };
  function letterSet(l, a, wrong) { var f = K.seq(l, a, wrong); f.set = true; return f; }
  kind('A1.1.7', {
    id: 'needs', q: 4, land: 2, form: 'Like that also can?', tag: 'who decides, and for what', keeps: 'five devices', list: range(0, 60),
    make: function (r, item) {
      var want = ['SSD', 'hard disk', 'disc', 'flash drive', 'NAS'][item % 5], letter = FIVE[(item + Math.floor(item / 5)) % 5];
      var q = some(function () {
        var x = { gb: r.pick([10, 15, 20, 30, 40, 60, 90, 120, 150, 200, 240, 300, 400, 600, 900, 1200, 1500, 3000, 5000]), cents: 100 * r.pick([5, 8, 10, 15, 20, 30, 50, 100, 120, 150, 200, 300, 600]), minutes: r.pick([5, 10, 15, 20, 30, 45, 60, 90, 120]) };
        var list = Object.keys(SHELF).map(function (k) { var d = r.pick(SHELF[k]); return { kind: k, room: d[0], speed: d[1], price: d[2] }; });
        var three = ['room'].concat(r.sample(['cost', 'time', 'still', 'socket', 'share', 'tray'], 2));
        if (three.indexOf('time') > 0 && list.some(function (d) { return Math.abs(x.gb * 1000 / d.speed / 60 - x.minutes) < 0.08 * x.minutes; })) return null;
        three = Object.keys(NEEDS).filter(function (n) { return three.indexOf(n) >= 0; });
        var pass = three.map(function (n) { return list.filter(function (d) { return NEEDS[n].ok(d, x); }); });
        function meet(sets) { return list.filter(function (d) { return sets.every(function (p) { return p.indexOf(d) >= 0; }); }); }
        var left = meet(pass), alone = pass.filter(function (p) { return p.length === 1; }).length;
        if (left.length !== 1 || left[0].kind !== want || pass.some(function (p) { return p.length === 5; }) || alone > 1 || (alone && want !== 'NAS' && want !== 'disc')) return null;
        var without = pass.map(function (p, i) { return meet(pass.filter(function (y, j) { return j !== i; })); });
        var drops = range(0, 3).filter(function (i) { return without[i].length > 1; });
        if (drops.length < (alone ? 1 : 2)) return null;
        var gone = r.pick(drops), rest = r.shuffle(FIVE.filter(function (y) { return y !== letter; }));
        list.forEach(function (d) { d.letter = d === left[0] ? letter : rest.pop(); });
        list.sort(function (a, b) { return a.letter < b.letter ? -1 : 1; });
        return { x: x, list: list, three: three, pass: pass, gone: gone, more: without[gone] };
      });
      function letters(ds) { return ds.map(function (d) { return d.letter; }).sort(); }
      function passing(f) { return letters(q.list.filter(function (d) { return f(d, q.x); })); }
      var ORDER = ['first', 'second', 'third'];
      var parts = q.three.map(function (name, i) {
        var n = NEEDS[name];
        return part('The ' + ORDER[i] + ' need: ' + n.say(q.x), [[letterSet('the letters that can do this', letters(q.pass[i]), n.slips.map(function (y) { return [passing(y[0]), y[1]]; }).concat([[FIVE, n.look]]))]]);
      });
      parts.push(part('All three needs', [[pick('the letter that is left', FIVE, letter, FIVE.map(function (y) { return [y, 'Is ' + y + ' in each of your three rows?']; }))]]));
      parts.push(part('The ' + ORDER[q.gone] + ' need falls away', [[letterSet('the letters that can do the job now', letters(q.more), [[[letter], 'With one need less, can another letter do it too?'],
        [letters(q.pass[q.gone]), 'That is the row of the need that falls away. Use the other two rows.']].concat(range(0, 3).filter(function (i) { return i !== q.gone; }).map(function (i) { return [letters(q.pass[i]), 'That is one row. Two needs are left.']; })))]],
        { show: [TABLE(['', 'first', 'second', 'third'], q.list.map(function (d) { return [d.letter].concat(q.pass.map(function (p) { return p.indexOf(d) >= 0 ? 'yes' : 'no'; })); }))] }));
      return {
        spec: { shop: q.list.map(function (d) { return { letter: d.letter, kind: d.kind, room: d.room, speed: d.speed, cents: d.price }; }), needs: q.three, gb: q.x.gb, cents: q.x.cents, minutes: q.x.minutes, gone: q.gone },
        stem: [P(WHO[item % WHO.length] + ' ask the film club for ' + nf(q.x.gb) + ' GB of films, on a device of their own. They have three needs. Type one letter or more for each need.'),
          TABLE(['', 'device', 'room', 'MB a second', 'one costs'], q.list.map(function (d) { return [d.letter, CALLED[d.kind], roomOf(d.room), nf(d.speed), dollars(d.price)]; }))],
        parts: parts
      };
    }
  });

  // ---------- question 6: from clues back to the kind of storage ----------
  // A bank of 24 clues, six for each kind of storage. Each clue comes up ten times in the 60 questions. A clue is in the bank
  // only if it fits one of the four kinds and no other. [name, clue, where to look]
  var SORTS = ['HDD (magnetic)', 'SSD (flash)', 'eMMC (flash)', 'optical disc'];
  var OUT = 'It is flash memory. Can it be taken out, or is it soldered in?', CLUES = {
    H: [['hum', 'An old laptop. You hear it hum, and a thousand small files take about ten seconds longer than one long file.', 'What must come round before each file can be read?'],
      ['arm', 'A desktop computer in a repair class. Under the lid of its drive, an arm reaches over three platters.', 'What spins under that arm?'],
      ['turns', 'A portable drive. Its label says 5,400 turns a minute, and nothing can be taken out of its case.', 'Two kinds turn. From which of them can you take the disc out?'],
      ['spots', 'A box under the television that records films. It keeps each bit as a magnetic spot.', 'A charge, a magnetic spot or a pit: which kind keeps its bits in which way?'],
      ['tidy', 'A desktop computer. Once a month a program puts the pieces of each file side by side, so that the head moves less.', 'For which kind does it matter where the pieces are?'],
      ['knock', 'A drive in a metal case with a USB cable. You feel it turn, and it must not be knocked while it works.', 'What turns in there, and can you take it out?']],
    S: [['swap', 'A thin laptop. Nothing in it turns. A shop took out its 500 GB of flash and put in 2 TB.', OUT],
      ['drop', 'A portable drive. It fell off a table while it copied a film. Nothing in it moves, and the copy went on.', 'Nothing moves, so it is flash. Is it soldered to a main board?'],
      ['screw', 'A desktop computer without a sound. Its drive is a small board of flash chips, held by one screw.', OUT],
      ['shape', 'An old laptop. Its noisy drive came out, and a silent one of the same shape went in. Small files now open 100 times faster.', 'The new drive is silent. What does that say about its parts, and how did it get in?'],
      ['plug', 'A drive with 1 TB of flash memory and a USB cable. It goes from one laptop to the next.', OUT],
      ['places', 'A drive that came out of a computer with two screws. In a test, 10,000 small files take one second longer than one long file.', 'How long is one wait? Then look at how it came out.']],
    E: [['reader', 'An e-book reader. Its 16 GB are one flash chip, soldered beside the processor.', OUT],
      ['board', 'A low-cost laptop with 64 GB of flash. For more room, a shop would have to change the whole main board.', OUT],
      ['bike', 'A bike computer. Its maps are in flash memory that is part of the main board.', OUT],
      ['label', 'A label printer. Its 4 GB of flash cannot be unplugged, because the chip is soldered in.', OUT],
      ['robot', 'A toy robot. Its main board broke, and no shop could take the flash chip with its songs off that board.', OUT],
      ['maps', 'The navigation system of an old car, with 8 GB of flash on its main board. For more maps it needs a memory card.', OUT]],
    O: [['scratch', 'The film of a wedding. A laser wrote it in 2009, and now a scratch spoils the end.', 'Which of the four is written by a laser?'],
      ['tray', 'A game for a dance mat. You lay it in a tray, and a laser reads its pits and lands.', 'A charge, a magnetic spot or a pit: which kind keeps its bits in which way?'],
      ['edge', 'The photos of a yearbook. You hold them by the edge, and the lower side shines in all colours.', 'Which of the four has a side that shines?'],
      ['slot', 'Fourteen songs for the radio of a car. The radio pulls them in through a slot, and a laser reads them.', 'Which of the four is read by a laser?'],
      ['covers', 'The films of a family, 25 GB at a time, in paper covers. A laser wrote each of them once.', 'Which of the four is written by a laser?'],
      ['button', 'The old films of a school. You press a button, a tray comes out, and you lay the film in.', 'What do you lay in a tray?']]
  };
  // Ten sets of four kinds, in which each kind comes ten times. The sets are used six times, each time with other clues. Of the
  // four, 0, 1, 2, 3 or 4 turn in 6, 12, 24, 12 and 6 questions, and 2, 3 or 4 can move to another machine in 18, 24 and 18.
  var FOURS = ['HOSE', 'SESE', 'HHOE', 'OSEE', 'HHSS', 'OHOH', 'HSSE', 'OOSE', 'HOOS', 'HOEE'], USED = (function () {
    var count = { H: 0, S: 0, E: 0, O: 0 }, out = [], i;
    for (i = 0; i < 60; i++) out.push(FOURS[i % 10].split('').map(function (k) { var n = count[k]; count[k] += 1; return [k, (n % 6 + Math.floor(n / 6)) % 6]; }));
    return out;
  })();
  kind('A1.1.7', {
    id: 'clues', q: 6, land: 3, form: 'Gostan', tag: 'the direction', keeps: 'the four kinds of storage', list: range(0, 60),
    make: function (r, item) {
      var rows = r.shuffle(USED[item]).map(function (x) { return { k: x[0], clue: CLUES[x[0]][x[1]] }; });
      function sort(x) { return SORTS['HSEO'.indexOf(x.k)]; }
      function count(of) { return rows.filter(function (x) { return of.indexOf(x.k) >= 0; }).length; }
      function blank(x, i) { return pick('number ' + (i + 1), SORTS, sort(x), SORTS.map(function (s) { return [s, 'Number ' + (i + 1) + ': ' + x.clue[2].charAt(0).toLowerCase() + x.clue[2].slice(1)]; })); }
      return {
        spec: { clues: rows.map(function (x) { return x.clue[0]; }) },
        stem: [P('Four people say where their data is. Each of them uses an HDD, an SSD, eMMC or an optical disc. The same kind may come up twice.'),
          TABLE(['', 'the clues'], rows.map(function (x, i) { return [String(i + 1), x.clue[1]]; }))],
        parts: [
          part('From the clues to the kind of storage', [rows.slice(0, 2).map(blank), rows.slice(2).map(function (x, i) { return blank(x, i + 2); })], { rule: 'One mark for numbers 1 and 2, and one for numbers 3 and 4.' }),
          part('Two counts, each out of four', [[num('these turn while the data is read', count('HO'), [[0, 'Look for a platter or a disc.'], [count('H'), 'A hard disk is not the only kind that turns.'], [count('O'), 'An optical disc is not the only kind that turns.'],
              [count('SE'), 'Is there a part that moves in flash memory?'], [4, 'Flash memory has no part that moves. How many of the four are flash?']]),
            num('these can be read in another machine, if their own one breaks', count('HSO'), [[4, 'Is one of them soldered to its main board?'], [count('E'), 'Those are the ones that cannot move to another machine.'],
              [count('HS'), 'A disc comes out of its machine too.'], [count('O'), 'A drive can be unplugged or unscrewed too.'], [count('SO'), 'A hard disk can be unplugged too.']])]],
            { show: [TABLE(['', 'kind', 'turns', 'can move to another machine'], rows.map(function (x, i) { return [String(i + 1), sort(x), 'HO'.indexOf(x.k) >= 0 ? 'yes' : 'no', x.k === 'E' ? 'no, it is soldered in' : 'yes']; }))] })
        ]
      };
    }
  });

  // ---------- question 7: one place that is written again and again ----------
  // The film goes round the whole card, and the date always goes to one place. The film wears out its part first in 24
  // questions, the place of the date is worn out first in 24, and both go on the same day in 12. So twice the room helps in
  // 24 questions, a new place for each date in 24, and neither of the two in 12.
  var RECORDERS = [ // what records, GB an hour, hours a day
    ['A camera in a nest box', [4, 6, 8, 10, 16], [10, 12, 14, 15, 16, 20]], ['A microphone in a bee hive', [2, 3, 4, 5], [10, 12, 15, 16, 18, 20]], ['The camera on a bicycle', [8, 16, 20, 32], [3, 4, 5, 6, 8]],
    ['A camera at the line of a badminton court', [16, 20, 32, 40], [4, 5, 6, 8, 10]], ['A camera above a boxing ring', [16, 20, 32, 40], [3, 4, 5, 6, 8]], ['The camera of a toy robot', [4, 6, 8, 10, 16, 20], [3, 4, 5, 6, 8]]
  ];
  var HELPS = ['a card with twice the room', 'a new place for each date', 'neither of the two'];
  kind('A1.1.7', {
    id: 'worn', q: 7, land: 3, form: 'Why like that?', tag: 'how often one place is written', keeps: 'a card that is filled again and again', list: range(0, 60),
    make: function (r, item) {
      var want = [0, 1, 2, 1, 0][item % 5], what = RECORDERS[(item + Math.floor(item / 6)) % 6];
      var q = some(function () {
        var card = r.pick([32, 64, 128, 256]), rate = r.pick(what[1]), hours = r.pick(what[2]), starts = r.pick([1, 2, 2, 3, 4, 4, 5, 6, 8]), writes = r.pick([500, 600, 1000, 1500, 2000, 3000]);
        var full = exact(card / rate), film = exact(full * writes / hours), date = exact(writes / starts);
        if (places(full) > 2 || places(film) > 1 || places(date) > 1 || full === card || film > 4000 || full < 1 || hours === starts || hours === rate) return null;
        if ((film < date ? 0 : film > date ? 1 : 2) !== want || (want !== 2 && Math.max(film, date) < 1.2 * Math.min(film, date))) return null;
        return { card: card, rate: rate, hours: hours, starts: starts, writes: writes, full: full, film: film, date: date };
      });
      var day = nf(q.film) + ' days', all = exact(q.full * q.writes / 24);
      return {
        spec: { card: q.card, per_hour: q.rate, hours: q.hours, starts: q.starts, writes: q.writes },
        stem: [P(what[0] + ' records ' + q.hours + ' hours a day, at ' + q.rate + ' GB an hour, on a memory card of ' + q.card + ' GB. When the card is full, it writes over its oldest recording.'),
          P('It is switched on ' + (q.starts === 1 ? 'once' : q.starts + ' times') + ' a day. Each time, it also writes the date into one fixed place of the card. Each part of this card can be written about ' + nf(q.writes) + ' times.')],
        parts: [
          part('The recordings, from an empty card', [[num('the card is full after', q.full, [[exact(q.card / q.hours), 'Divide by the GB of one hour, not by the hours of a day.'], [exact(q.rate / q.card), 'Divide the room of the card by the GB of one hour.'],
            [exact(q.card / q.rate / q.hours), 'That is in days. How many hours of recording are in it?'], [q.card * q.rate, 'Divide the room of the card by the GB of one hour.']], { u: 'hours' })]], { why: nf(q.card) + ' ÷ ' + q.rate + ' = ' + nf(q.full) + '.' }),
          part('The part of the card that holds the recordings', [[num('worn out after', q.film, [[exact(q.full * q.writes), 'That is in hours of recording. How many of them are in a day?'], [Math.round(all), 'That is for 24 hours a day. How long does it record each day?'], [Math.floor(all), 'That is for 24 hours a day. How long does it record each day?'],
            [q.writes, 'That is how often the card can be filled. How long does one filling take?'], [exact(q.writes / q.hours), 'How many hours does one filling take?']], { u: 'days' })]],
            { why: nf(q.writes) + ' fillings of ' + (q.full === 1 ? 'one hour' : nf(q.full) + ' hours') + ' are ' + nf(exact(q.full * q.writes)) + ' hours, at ' + q.hours + ' hours a day.' }),
          part('The one place that holds the date', [[num('worn out after', q.date, [[q.writes * q.starts, 'How many dates are written in one day? Divide by that number.'], [q.writes, 'That is with one date a day. How often is it switched on?'],
            [exact(q.writes / q.hours), 'The date is written each time it is switched on, not once an hour.'], [q.film, 'That is the part that holds the recordings. How often is this one place written in a day?']], { u: 'days' })]],
            { why: nf(q.writes) + ' writes, ' + (q.starts === 1 ? 'one' : q.starts) + ' a day.' }),
          part('The maker may change one thing', [[pick('this makes the card last longer', HELPS, HELPS[want], [[HELPS[0], 'Which part is worn out first? Does more room change how often that part is written?'],
            [HELPS[1], 'Which part is worn out first? Does this change help that part?'], [HELPS[2], 'Compare your two numbers of days. Which part is worn out first?']])]],
            { why: want === 0 ? 'The recordings wear out their part first. With twice the room, each part of the card is written half as often.'
              : want === 1 ? 'The place of the date is worn out first, and more room does not help it. With a new place for each date the card lasts ' + day + '. Real cards move their writes around for this reason.'
              : 'Both are worn out after ' + day + '. Each change helps one of them, and the other still ends the card.' })
        ]
      };
    }
  });
});
