/* The fresh questions of unit A2.1.4, protocols. Only the page of this unit loads this script: see "Fresh questions" in site/README.md.
   This unit prints no code. tools/fresh/a2_0104.py answers each question again: it plays what travels with code/cards.py, and for the rest
   it goes by lists of its own. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, seq = K.seq, P = K.P, TABLE = K.TABLE, nf = K.nf, many = K.many, range = K.range;
  K.listings('A2.1.4', {}, {});
  function until(f) { var tries = 0, x; do { x = f(); tries += 1; if (tries > 60000) throw new Error('no question after 60,000 tries'); } while (!x); return x; }
  function spread(all, k) { return range(0, k).map(function (i) { return all[Math.floor((i + 0.5) * all.length / k)]; }); }   // k of them, from the first to the last
  function setOf(l, a, wrong) { var f = seq(l, a, wrong); f.set = true; return f; }   // a list whose order does not count
  function and(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }

  // ---------- question 1: photos from a pipe, one at a time, and something gets lost ----------
  // second by second. lost: 'photo 2' is photo 2 when it goes for the first time, and 'tick 2.2' is the second tick for it
  function exchange(n, wait, lost) {
    var log = [], at = 0, no, turn, ticks, there, back;
    function gone(what, k) { return lost.indexOf(what + ' ' + no + (k > 1 ? '.' + k : '')) >= 0; }
    for (no = 1; no <= n; no += 1) {
      turn = 0; ticks = 0; back = false;
      while (!back) {
        turn += 1;
        there = !gone('photo', turn);
        log.push({ at: at, what: 'photo', no: no, there: there });
        if (there) { ticks += 1; back = !gone('tick', ticks); log.push({ at: at + 1, what: 'tick', no: no, there: back }); }
        at += back ? 2 : wait;
      }
    }
    return { log: log, end: at };
  }
  function ladder(log, wait, rows) {
    var steps = [];
    log.forEach(function (s) {
      var photo = s.what === 'photo', left = photo ? s.at : s.at - 1, q = { from: photo ? 0 : 1, to: photo ? 1 : 0, kind: photo ? 'card' : 'tick', at: s.at, takes: 1, say: s.what + ' ' + s.no };
      if (!s.there) { q.lost = true; steps.push({ wait: 0, at: left, to: left + wait, say: 'no tick' }); }
      steps.push(q);
    });
    return { t: 'network', items: [{ p: 'ladder', who: [{ name: 'the robot', kind: 'camera' }, { name: 'the laptop', kind: 'laptop' }], row: 5.8, gap: 33, steps: steps, rows: rows + 0.3, clock: range(0, rows + 1).map(function (i) { return [i, i + ' s']; }) }] };
  }
  // Of the 60, a tick gets lost in 20, a photo in 10, both for different photos in 14, two ticks for one photo in 6, a photo and then its tick in 10
  var PIPE = (function () {
    var one = [], two = [];
    [3, 4].forEach(function (n) { [3, 4, 5, 6].forEach(function (wait) { range(1, n + 1).forEach(function (p) { one.push([n, wait, p]); range(1, n + 1).forEach(function (q) { if (q !== p) two.push([n, wait, p, q]); }); }); }); });
    function set(how, all, k) { return spread(all, k).map(function (x) { return [how].concat(x); }); }
    return [].concat(set('tick', one, 20), set('photo', one.slice().reverse(), 10), set('both', two, 14), set('twice', one, 6), set('same', one, 10));
  })();
  kind('A2.1.4', {
    id: 'tick', q: 1, land: 1, form: 'Trace', tag: 'what gets lost', keeps: 'numbered pieces, one at a time, with ticks', list: PIPE,
    make: function (r, item) {
      var how = item[0], n = item[1], wait = item[2], p = item[3], q = item[4], FIRST = 'photo ' + p + ' gets lost when it goes for the first time';
      var lost = { tick: ['tick ' + p], photo: ['photo ' + p], both: ['photo ' + p, 'tick ' + q], twice: ['tick ' + p, 'tick ' + p + '.2'], same: ['photo ' + p, 'tick ' + p] }[how];
      var says = {
        tick: 'the first tick for photo ' + p + ' gets lost. Nothing else does.', photo: FIRST + '. Nothing else does.',
        both: (p < q ? FIRST + ', and the first tick for photo ' + q + ' gets lost too' : 'the first tick for photo ' + q + ' gets lost, and photo ' + p + ' gets lost when it goes for the first time') + '. Nothing else does.',
        twice: 'the first two ticks for photo ' + p + ' get lost. Nothing else does.', same: FIRST + ', and so does the first tick for photo ' + p + '. Nothing else gets lost.'
      }[how];
      var all = exchange(n, wait, lost), log = all.log, sent = log.filter(function (s) { return s.what === 'photo'; }), came = sent.filter(function (s) { return s.there; }), ticks = log.filter(function (s) { return s.what === 'tick'; });
      function no(s) { return s.no; }
      var ask = how === 'both' && r.bool() ? q : p, mine = sent.filter(function (s) { return s.no === ask; }), had = mine[0].there, last = came.filter(function (s) { return s.no === n; })[0].at + 1;
      var bad = log.filter(function (s) { return !s.there; }), stop = (bad[0].what === 'photo' ? bad[0].at : bad[0].at - 1) + wait, before = bad.filter(function (s) { return s.at < last; }).length, plain = range(1, n + 1), W = 'Photo ' + ask + ': ';
      var YES = ['yes', 'no'], losses = sent.length - n;
      return {
        spec: { n: n, wait: wait, lost: lost, ask: ask },
        stem: [
          P('A robot drives through an old sewer pipe. One at a time, it sends ' + n + ' numbered photos to a laptop in the van above. A photo is on its way for one second, and so is a tick.'),
          P('The laptop answers every photo that arrives with a tick, also a copy. Then the next photo goes. Is no tick back ' + wait + ' seconds after a photo left? Then the same photo goes again.'),
          P('**This time,** ' + says + ' The picture shows how it begins. Draw the rest on paper.'),
          ladder(log.filter(function (s) { return s.at < stop; }), wait, stop)
        ],
        parts: [
          part('What arrives', [
            [seq('the photos that the laptop gets, in order', came.map(no), [[plain, 'The photos: write down every arrival. Can one photo arrive more than once?'], [sent.map(no), 'The photos: one that gets lost does not arrive.'], [plain.filter(function (x) { return x !== p; }), 'The photos: what does the robot do when no tick comes?']])],
            [num('times that the robot sends photo ' + ask, mine.length, [[1, W + 'what does the robot do when no tick is back in time?'], [mine.length + 1, W + 'how many of its tries stay without a tick?'], [mine.length - 1, W + 'how many of its tries stay without a tick?']]),
             pick('when photo ' + ask + ' goes for the second time, the laptop has it already', YES, had ? 'yes' : 'no', YES.map(function (y) { return [y, W + 'what got lost at the first try, the photo or its tick?']; }))]
          ]),
          part('Count all that goes out, until the last tick is back. What gets lost counts too.', [
            [num('photos', sent.length, [[n, 'The photos: count a photo each time it goes out.'], [came.length, 'The photos: one that gets lost went out too.'], [sent.length + 1, 'The photos: how often does no tick come back?']])],
            [num('ticks', ticks.length, [[n, 'The ticks: what does the laptop do when a copy arrives?'], [sent.length, 'The ticks: who answers a photo that never came?'], [ticks.length - 1, 'The ticks: one that gets lost went out too.'], [ticks.length + 1, 'The ticks: how many photos arrive, copies too?']])]
          ], { why: 'Every loss costs one more photo: ' + n + ' + ' + losses + ' = ' + sent.length + '. ' + (came.length === sent.length ? 'All of them arrive' : 'Of these, ' + came.length + ' arrive') + ', and each one that arrives gets a tick.' }),
          part('The first photo leaves at second 0.', [
            [num('photo ' + n + ', the last one, arrives for the first time at second', last, [[2 * n - 1, 'The last photo: how long does the robot wait after a loss?'], [last + 1, 'The last photo: count the way of the photo, and not that of its tick.'], [last - 1, 'The last photo: how long is it on its way?'],
              before ? [last + before, 'The last photo: the ' + wait + ' seconds begin when a photo leaves, and not when it arrives.'] : null, before ? [last - 2 * before, 'The last photo: after a loss, count from the moment when the photo left.'] : null, how !== 'photo' && p === n ? [last + wait, 'The last photo: when does it arrive for the first time?'] : null])]
          ], { show: [ladder(log, wait, all.end)] })
        ]
      };
    }
  });

  // ---------- question 2: a map in packets, by both rules ----------
  // Of the 60, packets and ACKs get lost in 36, only packets in 12, only ACKs in 12
  kind('A2.1.4', {
    id: 'rules', q: 2, land: 1, form: 'Compare', tag: 'the losses', keeps: 'the two rules', list: range(0, 60),
    make: function (r, item) {
      var sort = item % 5, n = r.int(25, 480), k = sort === 4 ? 0 : r.int(1, 12), j = sort === 3 ? 0 : until(function () { var x = r.int(1, 9); return x !== k && x; });
      var N = until(function () { var x = r.int(30, 400); return Math.abs(x - n) > 9 && x; }), one = until(function () { var a = r.int(0, 9), b = r.int(0, 9); return a !== b && (item % 4 ? a && b : !a !== !b) && [a, b]; });
      var S = N + one[0] + one[1], A = N + one[1], x = r.int(1, 5), y = until(function () { var t = r.int(1, 5); return t !== x && t; });
      function got(c, a, b) { return c === 0 ? 'no ' + a : many(c, a, b); }
      function gets(c) { return c === 1 || c === 0 ? 'gets' : 'get'; }
      function ONCE(c) { return c === 1 ? 'once' : 'once each'; }
      var U = 'By UDP, ', T = 'By TCP, ';
      return {
        spec: { n: n, packets: k, acks: j, night: [N, S, A], more: [x, y] },
        stem: [
          P('An icebreaker sends its map of the ice to the shore by satellite. The map is cut into **' + nf(n) + ' numbered packets**.'),
          P('**By TCP,** the shore answers every packet that arrives with an ACK, also a copy. A packet without an ACK goes again. **By UDP,** each packet goes once, and nobody answers.'),
          P(k ? 'Tonight **' + got(k, 'packet', 'packets') + '** ' + gets(k) + ' lost, ' + ONCE(k) + ', by TCP and by UDP alike. ' + (j ? 'By TCP, **' + got(j, 'ACK', 'ACKs') + '** ' + gets(j) + ' lost as well' + (j > 1 ? ', once each' : ', once') + '.' : 'By TCP, **no ACK** gets lost.') : 'Tonight **no packet** gets lost, by TCP or by UDP. But by TCP, **' + got(j, 'ACK', 'ACKs') + '** ' + gets(j) + ' lost, ' + ONCE(j) + '.')
        ],
        parts: [
          part('By TCP. What gets lost was sent too.', [
            [num('packets that the ship sends', n + k + j, [[n, T + 'packets: what happens when no ACK comes?'], j ? [n + k, T + 'packets: what does the ship do when only the ACK gets lost?'] : null, k ? [n + j, T + 'packets: what does the ship do when a packet gets lost?'] : null, k ? [n - k, T + 'packets: one that gets lost was sent too.'] : null]),
             num('ACKs that the shore sends', n + j, [j ? [n, T + 'ACKs: what does the shore do when a copy arrives?'] : null, k ? [n + k + j, T + 'ACKs: who answers a packet that never came?'] : null, k ? [n + k, T + 'ACKs: which kind of loss makes a copy arrive?'] : null, j ? [n - j, T + 'ACKs: one that gets lost was sent too.'] : null, k ? [n - k, T + 'ACKs: does a packet that goes again arrive in the end?'] : null]),
             num('different packets that the shore has in the end', n, [k ? [n - k, T + 'in the end: what happens to a packet that got lost?'] : null, j ? [n + j, T + 'in the end: count a packet and its copy as one.'] : null, [n + k + j, T + 'in the end: count a packet and its copy as one.']])]
          ], { why: nf(n) + ' + ' + (k + j) + ' = ' + nf(n + k + j) + ' packets, because every loss makes one packet go again. ' + (k ? nf(n + k + j) + ' \u2212 ' + k + ' = ' + nf(n + j) + ' of them arrive, and each of these gets an ACK.' : 'All of them arrive, and each one gets an ACK.') }),
          part('By UDP', [
            [num('packets that the ship sends', n, [[n + k, U + 'packets: does anything go again?'], [n + k + j, U + 'packets: does anything go again?'], k ? [n - k, U + 'packets: one that gets lost was sent too.'] : null]),
             num('different packets that the shore has in the end', n - k, [[n, U + 'in the end: does a packet that got lost go again?'], j ? [n - k - j, U + 'in the end: who sends an ACK by this rule?'] : null])]
          ]),
          part('Another night, by TCP: the map has ' + nf(N) + ' packets. The ship sends ' + nf(S) + ', and the shore sends ' + nf(A) + ' ACKs.', [
            [num('packets that got lost', S - A, [[A - N, 'Packets lost: each packet that arrives gets an ACK. So how many arrived?'], [S - N, 'Packets lost: that is how many went again. Did all of these really get lost?']]),
             num('ACKs that got lost', A - N, [[S - A, 'ACKs lost: compare the ACKs with the packets of the map.'], [S - N, 'ACKs lost: that is how many packets went again. Not all of them went again for the same reason.']])]
          ], { why: 'Each packet that arrives gets an ACK. So ' + nf(A) + ' packets arrived, and ' + nf(S) + ' \u2212 ' + nf(A) + ' = ' + (S - A) + ' got lost. ' + (A === N ? 'None of the ' + nf(A) + ' was a copy' : 'Of the ' + nf(A) + ', ' + nf(A) + ' \u2212 ' + nf(N) + ' = ' + (A - N) + (A - N === 1 ? ' was a copy' : ' were copies')) + ', and a copy comes only when an ACK got lost.' }),
          part('A map has n packets. By TCP, ' + many(x, 'packet', 'packets') + ' and ' + many(y, 'ACK', 'ACKs') + ' get lost, once each. Write with the letter n, as short as you can.', [
            [K.text('packets that the ship sends', ['n+' + (x + y), (x + y) + '+n'], [['n', 'With n, packets: what goes again?'], ['n+' + x, 'With n, packets: which losses make a packet go again?'], ['n+' + y, 'With n, packets: which losses make a packet go again?']], 'n + ' + (x + y)),
             K.text('ACKs that the shore sends', ['n+' + y, y + '+n'], [['n', 'With n, ACKs: does a copy get an ACK?'], ['n+' + x, 'With n, ACKs: which kind of loss makes a copy arrive?'], ['n+' + (x + y), 'With n, ACKs: who answers a packet that never came?']], 'n + ' + y)]
          ])
        ]
      };
    }
  });

  // ---------- question 3: frost in a vineyard, and two lists ----------
  function rows(n, packets, acks) { // packets[i], acks[i]: how often packet i + 1 gets lost, and how often its ACK does
    var out = [], came = [];
    range(0, n).forEach(function (i) { range(0, 1 + packets[i] + acks[i]).forEach(function () { out.push(i + 1); }); range(0, 1 + acks[i]).forEach(function () { came.push(i + 1); }); });
    return { out: out, came: came };
  }
  function at(n, i, v) { return range(0, n).map(function (x) { return x === i - 1 ? v : 0; }); }
  var NIGHT3 = [[2, 1], [1, 2], [0, 2], [3, 1], [1, 3], [2, 0], [2, 3], [3, 2], [0, 3], [3, 0]];
  // On nights 1 and 2, a packet and an ACK get lost in 40 of the 60 (the same number in half of these), two packets in 10, two ACKs in 10.
  // On night 4 the list from the vines is left in 30, and the list from the cellar in 30
  kind('A2.1.4', {
    id: 'lists', q: 3, land: 1, form: 'Gostan', tag: 'backwards', keeps: 'two lists, with ticks', list: range(0, 60),
    make: function (r, item) {
      var n = r.pick([3, 3, 4]), sort = [[0, 1], [1, 0], [0, 1], [1, 0], [0, 0], [1, 1]][item % 6], a = r.int(1, n), b = sort[0] !== sort[1] && item % 12 < 6 ? a : until(function () { var x = r.int(1, n); return x !== a && x; });
      function single(s, i) { return s ? rows(n, at(n, 0, 0), at(n, i, 1)) : rows(n, at(n, i, 1), at(n, 0, 0)); }
      var one = single(sort[0], a), two = single(sort[1], b), want = NIGHT3[(item + Math.floor(item / 10)) % 10];
      function share(c) { var out = range(0, n).map(function () { return 0; }); range(0, c).forEach(function () { out[r.int(0, n - 1)] += 1; }); return out; }
      var three = rows(n, share(want[0]), share(want[1])), x = r.int(1, 3), vines = item % 2 === 0, four = until(function () { var s = share(x); return Math.max.apply(null, s) < 3 && s; }), left = vines ? rows(n, four, at(n, 0, 0)).out : rows(n, at(n, 0, 0), four).came;
      var WHAT = range(1, n + 1).map(function (i) { return 'packet ' + i; }).concat(range(1, n + 1).map(function (i) { return 'the ACK for packet ' + i; }));
      function name(s, i) { return WHAT[i - 1 + (s ? n : 0)]; }
      function night(no, s, i) { return pick('night ' + no, WHAT, name(s, i), WHAT.map(function (w) { var k = Number(w.slice(-1)); return [w, 'Night ' + no + ': ' + (k !== i ? 'which packet left twice?' : 'how often did packet ' + i + ' arrive?')]; })); }
      var SAYS = [(x === 1 ? '1 packet' : x + ' packets') + ' got lost, and certainly no ACK', (x === 1 ? '1 ACK' : x + ' ACKs') + ' got lost, and perhaps packets too', x === 1 ? '1 thing got lost: a packet or an ACK' : x + ' things got lost: packets, ACKs or both', 'nothing, because one log is missing'];
      var hint = vines ? 'Night 4: a packet went again. What are the two reasons for that?' : 'Night 4: a packet arrived again. What must have happened after it came for the first time?', lost3 = three.out.length - three.came.length, acks3 = three.came.length - n;
      return {
        spec: { n: n, one: [one.out, one.came], two: [two.out, two.came], three: [three.out, three.came], four: left, side: vines ? 'vines' : 'cellar', says: SAYS },
        stem: [
          P('On cold nights a thermometer among the vines of a vineyard sends ' + n + ' numbered packets to a computer in the cellar, one at a time. The cellar answers every packet that arrives with an ACK, also a copy. If no ACK comes, the same packet goes again. An ACK that does not get lost is always back in time.'),
          TABLE(['', 'left the vines', 'came to the cellar'], [['night 1', one.out.join(' '), one.came.join(' ')], ['night 2', two.out.join(' '), two.came.join(' ')], ['night 3', three.out.join(' '), three.came.join(' ')], ['night 4', vines ? left.join(' ') : '(this log is damaged)', vines ? '(this log is damaged)' : left.join(' ')]], 'The numbers of the packets, in the logs of both sides')
        ],
        parts: [
          part('On night 1 just one thing got lost, and on night 2 as well. What was it?', [[night(1, sort[0], a)], [night(2, sort[1], b)]]),
          part('On night 3, more got lost. How many?', [
            [num('packets', lost3, [[three.out.length - n, 'Night 3, packets: that is how many went again. How many of these were in the cellar already?'], [acks3, 'Night 3, packets: compare how many left with how many came.'], [three.came.length, 'Night 3, packets: that is how many came.']])],
            [num('ACKs', acks3, [[three.out.length - n, 'Night 3, ACKs: that is how many packets went again. How many of these had not come before?'], [lost3, 'Night 3, ACKs: how many packets came although the cellar had them?'], [three.came.length, 'Night 3, ACKs: that is how many came. For how many of them did the ACK get lost?']])]
          ], { why: three.out.length + ' packets left and ' + three.came.length + ' came: ' + three.out.length + ' \u2212 ' + three.came.length + ' = ' + (lost3 === 1 ? '1 packet' : lost3 + ' packets') + ' got lost. ' + (acks3 ? 'The cellar got ' + three.came.length + ' for ' + n + ' different numbers: ' + three.came.length + ' \u2212 ' + n + ' = ' + many(acks3, 'copy', 'copies') + (acks3 === 1 ? ', and it came because an ACK got lost.' : ', and each of them came because an ACK got lost.') : 'No number came twice, so no ACK got lost.') }),
          part('Of night 4, only the log from the ' + (vines ? 'vines' : 'cellar') + ' is left.', [
            [pick('what it tells for sure', SAYS, SAYS[vines ? 2 : 1], SAYS.map(function (s) { return [s, hint]; }))]
          ], { why: vines ? 'A packet goes again when no ACK comes. The log does not say if the packet got lost or its ACK.' : 'A copy can only come when the packet was there and its ACK got lost. A packet that got lost is not in this log.' })
        ]
      };
    }
  });

  // ---------- question 6: a race of lawnmowers, live, and one second of it comes late ----------
  // Of the 60, the promise of time is kept by both ways in 30 and only by UDP in 30. What is said in one piece is heard by both ways in 30 and only by TCP in 30
  kind('A2.1.4', {
    id: 'late', q: 6, land: 2, form: 'Predict', tag: 'the time', keeps: 'the two rules, one piece lost', list: range(0, 60),
    make: function (r, item) {
      var pair = (item * 11 + Math.floor(item / 28) * 3) % 28, k = 2 + pair % 7, d = 2 + Math.floor(pair / 7);   // each lost piece with each delay, two or three times
      var a = Math.max(1, d === 5 ? k - 1 : k - r.int(1, 2)), secs = range(a, a + 7), slow = item % 2 === 0, same = item % 4 < 2;
      var wheel = item % 5 === 0 && k > 3 ? r.int(1, k - 2) : 16 + item * 7 % 25, limit = slow ? r.int(d + 1, d + 3) : r.int(1, d - 1), prize = same ? k : until(function () { var x = r.int(1, 45); return Math.abs(x - k) > 1 && x !== wheel && x; });
      function tcp(s) { return s < k ? s : s < k + d ? 0 : s - d; }
      var udpRow = secs.map(function (s) { return s === k ? 0 : s; }), tcpRow = secs.map(tcp), after = wheel > k ? d : 0, WAYS = ['both', 'only TCP', 'only UDP', 'neither'];
      return {
        spec: { lost: k, late: d, from: a, seconds: 7, wheel: wheel, limit: limit, prize: prize },
        stem: [
          P('At a race of lawnmowers, an announcer tells live how it goes. A listener at home hears it over the internet, in pieces of one second. If nothing gets lost, piece 1 is heard in second 1, piece 2 in second 2, and so on.'),
          P('**Piece ' + k + ' gets lost.** By TCP it goes again and comes **' + d + ' seconds late**, and the pieces are played in order. By UDP nothing goes again. No other piece gets lost.')
        ],
        parts: [
          part('What is heard in seconds ' + a + ' to ' + (a + 6) + '? Write the number of the piece for each second, and 0 for a second without sound.', [
            [seq('by UDP', udpRow, [[secs, 'By UDP: which piece got lost?'], [tcpRow, 'By UDP: does anything go again?'], [secs.filter(function (s) { return s !== k; }).concat([a + 7]), 'By UDP: what is heard in second ' + k + '?'], [secs.filter(function (s) { return s !== k; }), 'By UDP: write one number for each of the seven seconds.']])],
            [seq('by TCP', tcpRow, [[secs, 'By TCP: what is heard while piece ' + k + ' goes again?'], [udpRow, 'By TCP: does piece ' + k + ' go again?'], [secs.map(function (s) { return s >= k && s < k + d ? 0 : s; }), 'By TCP: may a later piece be played before piece ' + k + '?'], [secs.map(function (s) { return s < k ? s : s < k + d - 1 ? 0 : s - d + 1; }), 'By TCP: in which second would piece ' + k + ' have been heard, and how late is it?']])]
          ], { why: 'By UDP, second ' + k + ' stays without sound, and the rest is in time. By TCP, piece ' + k + ' is heard in second ' + k + ' + ' + d + ' = ' + (k + d) + ', and all the pieces behind it wait.' }),
          part('In piece ' + wheel + ', one of the lawnmowers loses a wheel. In which second does the listener hear it?', [
            [num('by UDP', wheel, [[wheel + d, 'By UDP: who waits for piece ' + k + ' by this rule?'], [wheel - 1, 'By UDP: does a gap move the pieces behind it?']]),
             num('by TCP', wheel + after, [after ? [wheel, 'By TCP: piece ' + wheel + ' comes after the one that got lost. Does it wait?'] : [wheel + d, 'By TCP: piece ' + wheel + ' comes before the one that got lost. Does it wait?'], after ? [wheel + 1, 'By TCP: how late is piece ' + k + '?'] : null, after ? [wheel - d, 'By TCP: is the sound late, or early?'] : null])]
          ]),
          part('Two promises to the listener. Which way keeps each of them?', [
            [pick('at the end, the listener is at most ' + many(limit, 'second', 'seconds') + ' behind the race', WAYS, slow ? 'both' : 'only UDP', WAYS.map(function (w) { return [w, 'The time: how far behind is each way at the end?']; }))],
            [pick('the listener hears what the prize is, which is said in piece ' + prize, WAYS, same ? 'only TCP' : 'both', WAYS.map(function (w) { return [w, 'The prize: is piece ' + prize + ' ever heard by TCP? And by UDP?']; }))]
          ], { why: 'At the end, UDP is not behind at all, and TCP is ' + d + ' seconds behind. By TCP every piece is heard in the end. By UDP all are heard but piece ' + k + '.' })
        ]
      };
    }
  });

  // ---------- question 7: tree houses by the hour, and addresses for some hours ----------
  var NET77 = '192.168.77.', CALLS = ['discover', 'offer', 'request', 'acknowledge'];
  function clock(h) { return Math.floor(h) + (h % 1 ? '.30' : '.00'); }
  // Of the 60, one address can be lent again in 30 and two in 30. The guest who left gave no notice, and the time of that loan is over already in 30
  kind('A2.1.4', {
    id: 'lease', q: 7, land: 3, form: 'Why like that?', tag: 'the address', keeps: 'messages that go to and fro', list: range(0, 60),
    make: function (r, item) {
      var L = [4, 6, 8][(item + Math.floor(item / 3)) % 3], over = 1 + item % 2, past = item % 4 < 2, order = until(function () { var s = r.shuffle([0, 1, 2, 3]); return !K.sameList(s, [0, 1, 2, 3]) && s; });
      // a phone renews its loan when half of the time is over, as long as it is there
      var it = until(function () {
        var now = r.int(13, 19) + 0.5, gone = 0, list = r.shuffle(['here', 'here', 'left', 'left', 'left']).map(function (what) {
          var first = r.int(6, 17), out = what === 'left' ? first + r.int(1, 8) - 0.5 : 0, last = first + Math.floor(((out || now) - first) / (L / 2)) * (L / 2);
          if (first >= now || out >= now) return null;
          if (out && last + L < now) gone += 1;
          return { first: first, again: last > first ? last : 0, last: last, end: last + L, out: out };
        });
        if (list.some(function (x) { return !x || x.end > 23; }) || gone !== over) return null;
        if (!list.some(function (x) { return x.out === 0 && x.again; }) || new Set(list.map(function (x) { return x.first; })).size < 4) return null;
        var left = range(0, 5).filter(function (i) { return list[i].out && (list[i].end < now) === past; }), stay = range(0, 5).filter(function (i) { return !list[i].out; });
        return left.length && { now: now, list: list, left: r.pick(left), stay: r.pick(stay), gone: range(0, 5).filter(function (i) { return list[i].out && list[i].end < now; }) };
      });
      var mine = 11 + r.int(0, 4), SAYS = ['\u201cIs there a server here that lends addresses?\u201d', '\u201cYou can have ' + NET77 + mine + '.\u201d', '\u201cI would like to take ' + NET77 + mine + '.\u201d', '\u201cThen it is yours for ' + L + ' hours.\u201d'];
      var two = [NET77 + r.int(31, 49), NET77 + r.int(51, 69)], take = r.int(0, 1), WHICH = two.concat(['both', 'neither']), g = it.list[it.left], s = it.list[it.stay], G = 'The guest who left: ', S = 'The guest who stays: ';
      var outOf = range(0, 5).filter(function (i) { return it.list[i].out; }), byFirst = range(0, 5).filter(function (i) { return it.list[i].first + L < it.now; }), line = range(0, 4).map(function (k) { return order.indexOf(k) + 1; });
      function tail(a) { return a.map(function (i) { return 11 + i; }); }
      var HINT = { discover: 'who looks for a server?', offer: 'who has something to give, and has not given it yet?', request: 'who asks for one certain address?', acknowledge: 'who has the last word?' };
      return {
        spec: { messages: order.map(function (k) { return SAYS[k]; }), two: two, takes: two[take], hours: L, now: it.now, list: it.list.map(function (x, i) { return [11 + i, x.first, x.again, x.out]; }), left: 11 + it.left, stays: 11 + it.stay },
        stem: [
          P('Five tree houses in a forest can be rented by the hour. A DHCP server lends an IP address to the phone of each guest, **for ' + L + ' hours**. Here are the four messages by which one phone got its address, but not in order.'),
          TABLE(['line', 'message'], order.map(function (k, i) { return [String(i + 1), SAYS[k]]; })),
          TABLE(['last number', 'lent at', 'last renewed at', 'the guest'], it.list.map(function (x, i) { return [String(11 + i), clock(x.first), x.again ? clock(x.again) : 'not renewed', x.out ? 'left at ' + clock(x.out) : 'is still here']; }), 'The addresses ' + NET77 + '11 to ' + NET77 + '15 at ' + clock(it.now) + '. No phone said goodbye')
        ],
        parts: [
          part('The four messages', [
            [seq('their lines in the right order', line, [[[1, 2, 3, 4], 'The order: which line can be said before anybody has answered?'], [[line[0], line[2], line[1], line[3]], 'The order: can a phone ask for one certain address before it has heard of it?'], [line.slice().reverse(), 'The order: begin with the phone, which knows nobody.']])],
            order.map(function (k, i) { return pick('line ' + (i + 1), CALLS, CALLS[k], CALLS.map(function (c) { return [c, 'Line ' + (i + 1) + ': ' + (HINT[CALLS[k]])]; })); })
          ]),
          part('At the entrance of the forest there are two DHCP servers. One offers a phone ' + two[0] + ', and the other one offers ' + two[1] + '. The phone tells everybody: \u201cI would like to take ' + two[take] + '.\u201d', [
            [pick('this can now be offered to the next phone', WHICH, two[1 - take], WHICH.map(function (w) { return [w, 'The two servers: both of them hear the message. What does each of them learn from it?']; }))]
          ]),
          part('The five addresses. Write hours as whole numbers.', [
            [setOf('free for a new guest at ' + clock(it.now) + ': write the last number of each address', tail(it.gone), [[tail(outOf), 'Free: does the server know that a phone has left?'], [tail(byFirst), 'Free: what does a renewal do?'], [tail(outOf.filter(function (i) { return it.gone.indexOf(i) < 0; })), 'Free: these are the ones whose time is not over yet.']])],
            [num(NET77 + (11 + it.left) + ' can be lent again from this hour on', g.end, [[Math.floor(g.out), G + 'nobody tells the server about it.'], [Math.ceil(g.out), G + 'nobody tells the server about it.'], g.again ? [g.first + L, G + 'the time began again. When?'] : null, [g.last, G + 'that is when the time began.']])],
            [num('the phone with ' + NET77 + (11 + it.stay) + ' must renew before this hour', s.end, [s.again ? [s.first + L, S + 'this phone has renewed already. When?'] : null, [s.last, S + 'that is when the time began.'], [s.last + L / 2, S + 'by then, half of the time is over. Until when may the phone keep the address?'], [Math.ceil(it.now), S + 'that is the next hour. How long may the phone keep the address?']])]
          ], { why: 'The server does not know who has left. It only looks at its clock: a loan ends ' + L + ' hours after it began or was last renewed. For ' + NET77 + (11 + it.left) + ' that is ' + clock(g.last) + ' + ' + L + ' hours = ' + clock(g.end) + ', and for ' + NET77 + (11 + it.stay) + ' it is ' + clock(s.last) + ' + ' + L + ' hours = ' + clock(s.end) + '. At ' + clock(it.now) + ', the time is over for ' + and(tail(it.gone).map(function (x) { return NET77 + x; })) + '.' })
        ]
      };
    }
  });

  // ---------- question 9: a page on somebody else's Wi-Fi, open or under the seal ----------
  // what is sent under the seal: the site, what the person does there, and what only the two ends may read
  var PAGES = [
    ['cakes.example', 'orders a cake', ['the words that go on the cake', 'for how many people the cake is', 'the telephone number in the order']], ['trains.example', 'books a trip', ['the town where the trip ends', 'how many tickets are booked', 'the name on the tickets']],
    ['jobs.example', 'answers an advertisement', ['for which job the person asks', 'the letter to the firm', 'the wage that the person would like']], ['books.example', 'writes what a book is like', ['the title of the book', 'how many stars the book gets', 'the words about the book']],
    ['pets.example', 'asks for help with a cat', ['the name of the cat', 'what the cat has eaten', 'the answer about the cat']], ['rooms.example', 'looks for a room', ['the street that is searched for', 'the highest rent that is typed in', 'the photos of the rooms on the page']],
    ['songs.example', 'asks for a song on the radio', ['the title of the song', 'for whom the song is', 'the message that is read out with it']], ['chess.example', 'plays chess', ['the move of the white queen', 'the password', 'the name of the other player']]
  ];
  var OUTSIDE = ['the IP address of the server', 'at what time the page is asked for', 'about how many bytes come back', 'the IP address of the phone'];
  var UNSENT = ['a photo that stays on the phone', 'an old message that is kept on the phone', 'a list on paper in the person\u2019s bag', 'the names of the games on the phone'];
  var SHOPS = [['tents', 'a tent', 'tent-sale'], ['lamps', 'a lamp', 'old-lamps'], ['hats', 'a hat', 'hat-house'], ['kites', 'a kite', 'kite-shop'], ['drums', 'a drum', 'drum-store'], ['vases', 'a vase', 'vase-shop']];
  var GOOD = ['sends what was paid for', 'is small, slow and honest', 'gives the money back if something is broken'], CHEATS = ['takes the money and sends nothing', 'sends an empty box', 'sells things that it does not have'];
  // Of the 240 facts, 100 can be found out by both ways, 100 only by HTTP, 40 by neither. Of the 180 rows, 120 show a lock, and half of these shops cheat
  kind('A2.1.4', {
    id: 'sees', q: 9, land: 3, form: 'Can or not?', tag: 'the seal', keeps: 'one page, asked for and sent', list: range(0, 60),
    make: function (r, item) {
      var page = PAGES[(item + Math.floor(item / 8)) % 8], mix = [[2, 2, 0], [2, 1, 1], [1, 2, 1]][item % 3], facts = r.shuffle([].concat(r.sample(OUTSIDE, mix[0]), r.sample(page[2], mix[1]), r.sample(UNSENT, mix[2])));
      var HOW = ['by both ways', 'only by HTTP', 'by neither way'];
      function can(f) { return HOW[OUTSIDE.indexOf(f) >= 0 ? 0 : UNSENT.indexOf(f) >= 0 ? 2 : 1]; }
      function ask(f, i) { var c = can(f); return pick((i + 1) + ': ' + f, HOW, c, HOW.map(function (h) { return [h, 'Fact ' + (i + 1) + ': ' + (c === HOW[0] ? 'could the packets travel without it, or hide it?' : c === HOW[1] ? 'it travels inside the message. Which of the two ways puts a seal on that?' : 'does it ever leave the phone or the bag?')]; })); }
      var shop = SHOPS[(item + Math.floor(item / 6)) % 6], sorts = r.shuffle([['good', 'cheats', 'other'], ['good', 'cheats', 'other'], ['good', 'cheats', 'cheats'], ['good', 'good', 'other'], ['good', 'cheats', 'other']][item % 5]);
      var names = r.shuffle([shop[0] + '.example', shop[2] + '.example', 'my-' + shop[0] + '.example']), good = r.shuffle(GOOD), cheats = r.shuffle(CHEATS);
      var table = sorts.map(function (s, i) { return [names[i], s === 'other' ? r.pick(['web7.example', 'host-12.example', 'mail.example', 'test.example']) : names[i], s === 'cheats' ? cheats[i] : good[i]]; });
      var SHOW = ['a lock', 'a warning'], lock = table.map(function (x) { return x[0] === x[1]; }), ok = range(0, 3).filter(function (i) { return sorts[i] === 'good'; }), locks = range(0, 3).filter(function (i) { return lock[i]; });
      function plus(a) { return a.map(function (i) { return i + 1; }); }
      return {
        spec: { site: page[0], facts: facts, shops: table },
        stem: [
          P('Somebody waits at a garage for new tyres and uses its free Wi-Fi. On the page of ' + page[0] + ', this person ' + page[1] + '. Everything passes through the box of the garage.'),
          P('Later, the person wants to buy ' + shop[1] + ' and tries three shops, all of them by HTTPS. The certificates are not too old, and a firm that the browser trusts has signed them.'),
          TABLE(['', 'in the address bar', 'on the certificate'], table.map(function (x, i) { return [String(i + 1), x[0], x[1]]; })),
          TABLE(['', 'what the shop is like, as other customers say'], table.map(function (x, i) { return [String(i + 1), x[2]]; }))
        ],
        parts: [
          part('What can the owner of the garage find out from what passes through the box, if the page comes by HTTP, and if it comes by HTTPS?', [[ask(facts[0], 0), ask(facts[1], 1)], [ask(facts[2], 2), ask(facts[3], 3)]], { why: 'The seal of HTTPS hides what is said. It cannot hide which two machines talk, when, and about how much. What is never sent, nobody on the way can see.' }),
          part('What does the browser show for each shop?', [
            [0, 1, 2].map(function (i) { return pick('shop ' + (i + 1), SHOW, SHOW[lock[i] ? 0 : 1], SHOW.map(function (w) { return [w, 'Shop ' + (i + 1) + ': the browser compares two names, and knows nothing else about the shop.']; })); })
          ]),
          part('On which of the three pages is your money safe?', [
            [setOf('their numbers', plus(ok), [[plus(locks), 'The money: what does a lock say about the shop itself?'], [[1, 2, 3], 'The money: look at the names, and then at what the shop does.'], [plus(range(0, 3).filter(function (i) { return sorts[i] !== 'cheats'; })), 'The money: if the browser warns you, do you know with whom you are talking?']])]
          ], { why: 'A lock means: this is really the server with this name, and nobody on the way can read or change what is sent. Whether the shop is honest, it does not say.' })
        ]
      };
    }
  });

  // ---------- question 10: lost or late? ----------
  // [the name for the blank, the job]
  var SURE = [
    ['the knitting pattern', 'A knitting machine gets a pattern of 600 rows. It starts when it has them all.'], ['the hearing aid', 'A hearing aid gets a new version of its program during the night.'],
    ['the symphony', 'An orchestra gets the notes of a new symphony. Nobody plays them before Monday.'], ['the will', 'A lawyer gets a will of four pages, which says who will own a house.'],
    ['the old map', 'A museum sends the scan of an old map to a printing firm. It may take an hour.'], ['the robot cook', 'A robot cook gets a recipe of 14 steps before it turns on the stove.'],
    ['the copy of the photos', 'A phone puts a copy of all its photos on a server while its owner sleeps.'], ['the list of the library', 'A library sends the list of its 90,000 books to another library, once a year.']
  ], QUICK = [
    ['the pointer', 'A teacher points at a map that is shared on ten screens. The place of the pointer is sent 30 times a second.'], ['the two bands', 'Two bands in two towns play one song together, live.'],
    ['the hook of the crane', 'A crane driver looks at live pictures from a camera on the hook, 25 a second.'], ['the video call', 'A grandfather and a grandchild see and hear each other, live.'],
    ['the lamps', 'At a concert, 400 lamps over a river change their colours with the music, 40 times a second.'], ['the interpreter', 'The voice of an interpreter goes to 200 headsets while the guest is still speaking.'],
    ['the tennis ball', 'Cameras follow a tennis ball and send its place to a screen 100 times a second.'], ['the digger', 'Somebody steers a digger from far away. The position of the stick is sent 50 times a second.']
  ];
  // Of the 240 jobs, 120 are for TCP and 120 for UDP: two and two in 30 questions, one and three in 15, three and one in 15
  kind('A2.1.4', {
    id: 'job', q: 10, land: 3, form: 'Like that also can?', tag: 'the job', keeps: 'the choice, TCP or UDP', list: range(0, 60),
    make: function (r, item) {
      var sure = [2, 1, 2, 3][item % 4], jobs = r.shuffle(r.sample(SURE, sure).concat(r.sample(QUICK, 4 - sure))), TWO = ['TCP', 'UDP'], BAD = ['a gap would stay', 'the new would wait for the old'];
      var a = item % 6 === 0 ? 0 : r.int(1, 4), b = item % 6 === 3 ? 0 : until(function () { var x = r.int(1, 4); return x !== a && x; }), sent = a + b + 1;
      function times(c, what, one) { return c === 0 ? what + ' does not get lost' : what + ' gets lost ' + (c === 1 ? 'once' : c === 2 ? 'twice' : c + ' times') + (one || ''); }
      return {
        spec: { jobs: jobs.map(function (j) { return j[1]; }), commands: a, answers: b },
        stem: [P('Here are four jobs. Each of them sends its data over a network in many small pieces.'), TABLE(['', 'the job'], jobs.map(function (j, i) { return [String(i + 1), j[1]]; }))],
        parts: [
          part('What hurts more in each job, something that is lost or something that is late? Choose the better protocol, and say what would go wrong with the other one.', jobs.map(function (j, i) {
            var s = SURE.indexOf(j) >= 0, N = 'Job ' + (i + 1) + ', ' + j[0] + ': ';
            return [pick((i + 1) + ', ' + j[0], TWO, TWO[s ? 0 : 1], TWO.map(function (t) { return [t, N + (s ? 'what is it worth if one piece is missing?' : 'a lost piece comes again, but late. What has to wait for it?')]; })), pick((i + 1) + ', with the other one', BAD, BAD[s ? 0 : 1], BAD.map(function (t) { return [t, N + 'what does the protocol that you did not choose do when a piece gets lost?']; }))];
          }), { why: 'If every piece is needed and there is time, TCP is better: it sends a lost piece again. If each piece is soon followed by a newer one, or must be heard at once, UDP is better: nothing waits for an old piece.' }),
          part('A cannon on a stage understands UDP only. For each command that arrives, it shoots confetti once and answers \u201cdone\u201d. The app sends the command again until an answer is back. This evening, ' + times(a, 'the command') + (a && b ? ', and after that ' : ', and ') + times(b, 'the answer') + '.', [
            [num('commands that the app sends', sent, [[1, 'The commands: what does the app do when no answer comes?'], [a + 1, 'The commands: does the app know that it was only the answer that got lost?'], [b + 1, 'The commands: one that gets lost was sent too.'], [a + b, 'The commands: after the last loss, one more goes out.']]),
             num('times that the cannon shoots', b + 1, [[1, 'The cannon: does it know that a command is a copy?'], [sent, 'The cannon: how many commands arrive?'], [b, 'The cannon: does it shoot at the command whose answer gets through?'], [a + 1, 'The cannon: which loss makes it shoot once more, that of a command or that of an answer?']])]
          ], { why: 'The app itself makes sure that the command arrives. But ' + (b ? 'without numbers the cannon cannot tell a copy from a new command.' : 'if an answer gets lost one day, the cannon will shoot twice, because the commands have no numbers.') })
        ]
      };
    }
  });
});
