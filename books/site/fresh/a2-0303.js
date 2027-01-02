/* The fresh questions of unit A2.3.3, packet switching. Only the page of this unit loads this script: see "Fresh questions" in site/README.md.
   This unit prints no code. tools/fresh/a2_0303.py answers each question again: it lets the packets run millisecond by millisecond,
   and reads the lists with code/long_letter.py, the model of the unit's pages, where it can. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, pick = K.pick, seq = K.seq, P = K.P, TABLE = K.TABLE, nf = K.nf, range = K.range, sum = K.sum;
  K.listings('A2.3.3', {}, {});
  function until(f) { var tries = 0, x; do { x = f(); tries += 1; if (tries > 60000) throw new Error('no question after 60,000 tries'); } while (!x); return x; }
  function num(l, a, wrong) { return K.num(l, a, wrong.filter(function (t) { return t && t[1]; })); }   // a wrong number without a hint is left out
  function scene(list, item) { return list[(item + Math.floor(item / list.length)) % list.length]; }   // each story as often as the others, and next to other numbers each time
  function most(a) { return Math.max.apply(null, a); }
  function differ(a) { return a.every(function (x, i) { return a.indexOf(x) === i; }); }
  function and(a) { return a.length < 2 ? String(a[0]) : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function picture(it) { return { t: 'network', items: [it] }; }
  var ROUTES = ['A', 'B', 'C'];

  // three routes from one device to another, each with its time
  function roads(from, to, ms) {
    function way(i, y) { return { a: 'p', b: 'q', via: y ? [[29, 16 + y], [60, 16 + y]] : undefined, say: 'route ' + ROUTES[i] + ': ' + ms[i] + ' ms' }; }
    var links = [{ a: 'a', b: 'p' }, way(0, -11), way(1, 0), way(2, 11), { a: 'q', b: 'b' }];
    links.forEach(function (l) { if (!l.via) delete l.via; });
    return picture({
      p: 'net', nodes: { a: { at: [8, 16], kind: from[0], name: from[1] }, p: { at: [22, 16], kind: 'router' }, q: { at: [67, 16], kind: 'router' }, b: { at: [81, 16], kind: to[0], name: to[1] } }, links: links
    });
  }
  // the packets over one scale of ms: from leaving to arriving. rows: [name, leaves, arrives, the word in the bar, lost]
  function strip(rows, rule) {
    var end = most(rows.map(function (x) { return x[2]; })), least = Math.min.apply(null, rows.map(function (x) { return x[2] - x[1]; })), it = {
      p: 'minutes', unit: 'ms', from: 0, to: end, every: end > 24 ? 10 : end > 12 ? 5 : 2, u: Math.round(Math.max(Math.min(5, 65 / end), 4.1 / least) * 100) / 100, head: 14.5,
      rows: rows.map(function (x) { var b = { from: x[1], to: x[2], say: x[3] }; if (x[4]) b.lost = true; return { name: x[0], bars: [b] }; })
    };
    if (rule) it.rule = [rule];
    return picture(it);
  }

  // ---------- question 1: six packets on three routes ----------
  // [the story, the device that sends, the device that gets it, the receiver in a sentence, the message in one word]
  var SENT = [
    ['A vet on a mountain farm sends the X-ray of a horse\u2019s leg to a clinic.', ['laptop', 'the vet'], ['screen', 'the clinic'], 'the clinic', 'X-ray'],
    ['A conductor sends the score of a new song to a choir.', ['tablet', 'the conductor'], ['laptop', 'the choir'], 'the choir', 'score'],
    ['A restorer sends the scan of an old painting to a museum.', ['laptop', 'the restorer'], ['server', 'the museum'], 'the museum', 'scan'],
    ['A village doctor sends a close-up of a mole to a skin clinic.', ['laptop', 'the doctor'], ['screen', 'the clinic'], 'the clinic', 'picture'],
    ['A shoe shop sends the scan of a foot to a workshop.', ['tablet', 'the shop'], ['laptop', 'the workshop'], 'the workshop', 'scan'],
    ['A cave explorer sends the map of a new cave to a rescue team.', ['tablet', 'the explorer'], ['laptop', 'the team'], 'the team', 'map']
  ];
  // The third part asks 20 times from when on the first few packets are all there, 20 times how many can be used at a given ms, and 20 times
  // how many have to wait. In 6 of the 60 the packets arrive in the order in which they left
  kind('A2.3.3', {
    id: 'ways', q: 1, land: 1, form: 'Trace', tag: 'the way of each part', keeps: 'six packets, and three routes', list: range(0, 60),
    make: function (r, item) {
      var s = scene(SENT, item), sort = item % 3, calm = item % 10 === 4, n = 6, all = range(1, n + 1);
      var q = until(function () {
        var gap = r.int(2, 5), ms = [r.int(3, 9), r.int(6, 16), r.int(10, 24)], takes = range(0, n).map(function () { return r.int(0, 2); });
        if (!differ(ms) || ms[1] <= ms[0] + 1 || ms[2] <= ms[1] + 1 || !ROUTES.every(function (x, i) { return takes.indexOf(i) >= 0; })) return null;
        ms = r.shuffle(ms);
        var at = takes.map(function (w, i) { return i * gap + ms[w]; }), order = all.slice().sort(function (a, b) { return at[a - 1] - at[b - 1]; });
        if (!differ(at) || order.every(function (x, i) { return x === i + 1; }) !== calm) return null;
        var x = { gap: gap, ms: ms, takes: takes, at: at, order: order }, k, there, upTo;
        if (sort === 0) {                                              // from when on are packets 1 to k there? Mostly it is not packet k that comes last
          x.k = k = r.int(3, 5); x.a = most(at.slice(0, k));
          return (x.a !== at[k - 1]) === (!calm && item % 4 !== 0) && x.a !== most(at) && x;
        }
        if (sort === 1) {                                              // how many can be used at T ms? Mostly more are there
          x.T = r.int(1, most(at)); there = all.filter(function (i) { return at[i - 1] <= x.T; }); upTo = 0;
          while (there.indexOf(upTo + 1) >= 0) upTo += 1;
          x.a = upTo; x.there = there;
          return at.indexOf(x.T) < 0 && there.length > 1 && there.length < n && (upTo < there.length) === (!calm && item % 4 !== 1) && (upTo === 0) === ([7, 28, 58].indexOf(item) >= 0) && x;
        }
        x.wait = all.filter(function (i) { return at.slice(0, i - 1).some(function (t) { return t > at[i - 1]; }); }); x.a = x.wait.length;
        return x;
      });
      function arrival(i) {
        var c = 'Packet ' + (i + 1) + ': ', leaves = i * q.gap, own = q.ms[q.takes[i]];
        return num('packet ' + (i + 1), q.at[i], [
          i ? [own, c + 'that is how long its route takes. When does the packet leave?'] : null, [leaves, c + 'that is when it leaves.'], [leaves + q.gap + own, c + 'packet 1 leaves at 0 ms. When does this one leave?'],
          i > 1 ? [leaves - q.gap + own, c + 'when does this one leave?'] : null
        ].concat(q.ms.map(function (m) { return [leaves + m, c + 'which route does it take?']; })));
      }
      var back = q.order.slice().reverse(), last = [
        function () {
          return part('From which ms on are packets 1 to ' + q.k + ' all there?', [[num('from ms', q.a, [
            [q.at[q.k - 1], 'Packets 1 to ' + q.k + ': that is when packet ' + q.k + ' comes. Are the others there by then?'], [most(q.at), 'Packets 1 to ' + q.k + ': nobody waits for the packets after them here.']
          ].concat(q.at.map(function (t) { return [t, 'Packets 1 to ' + q.k + ': which of them comes last?']; })))]], { why: 'Of these ' + ['three', 'four', 'five'][q.k - 3] + ', packet ' + (q.at.indexOf(q.a) + 1) + ' comes last.' });
        },
        function () {
          var miss = q.a + 1;
          return part('At **' + q.T + ' ms**, ' + s[3] + ' looks at what has come. It can use the packets from packet 1 on, up to the first gap.', [[num('packets that it can use', q.a, [
            [q.there.length, 'To use: that is how many are there. Is there a gap between them?'], [most(q.there), 'To use: are all the packets before that one there?']
          ].concat(range(0, n + 1).map(function (x) { return [x, 'To use: go through the numbers in order. Which is the first that is not there?']; })))]], {
            why: (q.there.length === 1 ? 'Packet ' + q.there[0] + ' is there' : 'Packets ' + and(q.there) + ' are there') + ', and packet ' + miss + ' is not.' + (q.a ? '' : ' Without it nothing can be used.')
          });
        },
        function () {
          return part('A packet has to wait in the memory of ' + s[3] + ' while one with a smaller number is still on its way.', [[num('packets that have to wait', q.a, range(0, n + 1).map(function (x) {
            return [x, 'To wait: go through the packets in the order in which they arrive. Is a smaller number still missing then?'];
          }))]], { why: q.a ? (q.a === 1 ? 'Packet ' + q.wait[0] + ' comes' : 'Packets ' + and(q.wait) + ' come') + ' before one with a smaller number.' : 'Each packet comes after all those with smaller numbers.' });
        }
      ][sort]();
      return {
        spec: { gap: q.gap, routes: { A: q.ms[0], B: q.ms[1], C: q.ms[2] }, takes: q.takes.map(function (w) { return ROUTES[w]; }).join(''), ask: sort === 0 ? { all: q.k } : sort === 1 ? { at: q.T } : { wait: true } },
        stem: [
          P(s[0] + ' The ' + s[4] + ' is cut into **six packets**. Packet 1 leaves at 0 ms, and then one leaves every **' + q.gap + ' ms**. There are three routes, and the map says how long a packet takes on each.'), roads(s[1], s[2], q.ms),
          TABLE(['packet'].concat(all.map(String)), [['route'].concat(q.takes.map(function (w) { return ROUTES[w]; }))])
        ],
        parts: [
          part('When does each packet arrive, in ms?', [range(0, 3).map(arrival), range(3, 6).map(arrival)], { show: [strip(q.at.map(function (t, i) { return ['packet ' + (i + 1), i * q.gap, t, ROUTES[q.takes[i]]]; }))] }),
          part('In which order do they arrive?', [[seq('from the first to the last', q.order, [
            calm ? null : [all, 'The order: does the packet that leaves first also arrive first here?'], [back, 'The order: begin with the one that arrives first.']
          ])]]),
          last
        ]
      };
    }
  });

  // ---------- question 2: a message over links one behind the other ----------
  // [the story, the message in one word, the device that sends, the device that gets it, the receiver in a sentence]
  var ROWS = [
    ['A camera on a suspension bridge sends the picture of a cable to the engineers.', 'picture', ['camera', 'bridge'], ['laptop', 'engineers'], 'the engineers'],
    ['A hall for crash tests sends the film of a test to a car maker.', 'film', ['server', 'hall'], ['laptop', 'car maker'], 'the car maker'],
    ['A tablet at a salt lake sends a map of the salt to the office.', 'map', ['tablet', 'salt lake'], ['laptop', 'office'], 'the office'],
    ['An oil rig sends the log of its drill to an office on land.', 'log', ['server', 'rig'], ['laptop', 'office'], 'the office'],
    ['A sensor at an old water wheel sends the log of a month to the owner.', 'log', ['sensor', 'wheel'], ['laptop', 'owner'], 'the owner'],
    ['A robot in an old aqueduct sends the picture of a crack to the builders.', 'picture', ['camera', 'robot'], ['laptop', 'builders'], 'the builders']
  ];
  function row(from, to, ms) {                                         // the devices in a row, with the ms of a packet on each link
    var nodes = {}, links = [], n = ms.length, far = n > 3 ? 20.5 : 25;
    range(0, n + 1).forEach(function (i) { nodes['n' + i] = { at: [8 + i * far, 8], kind: i === 0 ? from[0] : i === n ? to[0] : 'router', name: i === 0 ? from[1] : i === n ? to[1] : 'router ' + i }; });
    ms.forEach(function (m, i) { links.push({ a: 'n' + i, b: 'n' + (i + 1), say: m + ' ms' }); });
    return picture({ p: 'net', nodes: nodes, links: links });
  }
  // when each packet has come over each link, if a router sends it on as soon as it has it: there[link][packet]
  function over(ms, n) {
    var before = range(0, n).map(function () { return 0; });
    return ms.map(function (m) { var free = 0; before = before.map(function (t) { free = Math.max(free, t) + m; return free; }); return before; });
  }
  // All links are equally fast in 45 of the 60, and one is slower in 15. The first blank of the second part asks 15 times for a packet at a
  // router, 15 times how many packets are there at a given ms, and 30 times for the first packet, 15 of them with the slower link
  kind('A2.3.3', {
    id: 'relay', q: 2, land: 1, form: 'Compare', tag: 'as a whole, or part by part', keeps: 'links and routers in a row', list: range(0, 60),
    make: function (r, item) {
      var s = scene(ROWS, item), sort = item % 4, slow = sort === 3, what = s[1], n = 3 + (item + Math.floor(item / 4)) % (slow ? 3 : 4);
      var q = until(function () {
        var L = slow ? r.int(3, 4) : r.int(2, 4), t = slow ? r.int(2, 5) : r.pick([2, 3, 4, 5, 6, 8, 10, 12]), ms = range(0, L).map(function () { return t; }), x = { L: L, t: t, ms: ms, s: t };
        if (slow) { x.s = t + r.int(1, 2 * t); x.at = r.int(0, L - 1); ms[x.at] = x.s; }
        x.there = over(ms, n); x.one = sum(ms); x.whole = n * x.one; x.last = x.there[L - 1][n - 1];
        if (sort === 0) { x.k = r.int(2, n); x.j = r.int(1, L - 1); x.a = x.there[x.j - 1][x.k - 1]; if (x.a === x.last || L < 3) return null; }
        if (sort === 1) { x.T = r.int(x.one + 1, x.last - 1); x.a = x.there[L - 1].filter(function (v) { return v <= x.T; }).length; if (x.there[L - 1].indexOf(x.T) >= 0) return null; }
        x.N = 10 * r.int(1, 5); x.M = slow ? L : r.int(L + 1, 8);
        if (L === 4 && most(ms) > 9) return null;
        x.big = slow ? x.N * x.one : x.N * x.M * t; x.by = slow ? x.one + (x.N - 1) * x.s : (x.N + x.M - 1) * t;
        return x;
      }), L = q.L, t = q.t, name = s[4], others = q.N - 1;
      var first = sort === 0 ? num('packet ' + q.k + ' is at router ' + q.j + ' after, in ms', q.a, [
        [q.j * t, 'At router ' + q.j + ': that is when packet 1 is there.'], [q.k * t, q.j > 1 ? 'At router ' + q.j + ': that is for one link alone.' : null], [n * q.j * t, 'At router ' + q.j + ': does a router wait for the whole ' + what + ' here?'],
        [(q.k + q.j) * t, 'At router ' + q.j + ': draw the links under each other. When does each packet begin?'], [q.last, 'At router ' + q.j + ': is it asked when the last packet has come?']
      ]) : sort === 1 ? num('packets that are there at ' + q.T + ' ms', q.a, range(0, n + 1).map(function (x) { return [x, 'At ' + q.T + ' ms: when has the first packet come, and what has come since then?']; }))
        : num('the first packet is there after, in ms', q.one, [[t, 'The first packet: that is one link.'], [q.one - q.ms[L - 1], 'The first packet: that is when it is at the last router.'], [q.whole, 'The first packet: does it wait for the others here?'], [n * t, 'The first packet: how many packets is it?'], [L * t, slow ? 'The first packet: are all the links equally fast?' : null], [(L + 1) * t, 'The first packet: count the links once more.']]);
      var links = q.ms.map(function (m) { return n + ' \u00d7 ' + m; }), each = q.ms.map(function (m) { return n * m; }), w = Math.max(65 / q.last, 4.6 / t);
      return {
        spec: { links: q.ms, packets: n, ask: sort === 0 ? { packet: q.k, router: q.j } : sort === 1 ? { at: q.T } : { first: true }, more: slow ? [q.N, q.ms] : [q.N, range(0, q.M).map(function () { return t; })] },
        stem: [
          P(s[0] + ' The ' + what + ' is cut into **' + n + ' packets**. They go over **' + L + ' links**, one behind the other, with a router between ' + (L === 2 ? 'the two' : 'each two') + '.'),
          row(s[2], s[3], q.ms), P('On each link stands the time that **one packet** takes there.' + (slow ? ' One of the links is slower than the others.' : ''))
        ],
        parts: [
          part((L === 2 ? 'The router' : 'Each router') + ' waits until it has the **whole ' + what + '**. Only then does it send the ' + what + ' on.', [[num('the ' + what + ' is there after, in ms', q.whole, [
            [n * t, slow ? null : 'The whole ' + what + ': that is one link. How many are there?'], [q.one, 'The whole ' + what + ': that is one packet. How many are there?'], [q.last, 'The whole ' + what + ': does a router send a packet on here before it has all of them?'],
            [n * (L - 1) * t, 'The whole ' + what + ': count the links, and not the routers.'], [n * L * t, slow ? 'The whole ' + what + ': are all the links equally fast?' : null], [n * (L + 1) * t, 'The whole ' + what + ': count the links once more.']
          ])]], { why: slow ? 'The links take ' + and(links) + ' ms: ' + each.join(' + ') + ' = ' + q.whole + '.' : 'Each link takes ' + n + ' \u00d7 ' + t + ' = ' + n * t + ' ms, and there are ' + L + ' of them: ' + L + ' \u00d7 ' + n * t + ' = ' + q.whole + '.' }),
          part('**Packet by packet:** now ' + (L === 2 ? 'the' : 'each') + ' router sends a packet on as soon as it has the whole packet.', [[first], [num('all packets are there after, in ms', q.last, [
            [q.one, 'All packets: that is when the first one is there. What comes behind it?'], [q.whole, 'All packets: does a router wait for the whole ' + what + ' here?'], [n * t, 'All packets: that is when the last one has left. Where is it then?'],
            [q.one + (n - 1) * t, slow ? 'All packets: where does a queue build up?' : null], [q.last + q.s, 'All packets: how many come after the first one?'], [q.last - q.s, 'All packets: how many come after the first one?']
          ])]], {
            why: 'The first packet is there after ' + (slow ? q.ms.join(' + ') : L + ' \u00d7 ' + t) + ' = ' + q.one + ' ms. After it, one more comes every ' + q.s + ' ms' + (slow ? ', because all of them wait for the slow link.' : '.'),
            show: [picture({ p: 'minutes', unit: 'ms', from: 0, to: q.last, every: q.last > 24 ? 10 : q.last > 12 ? 5 : 2, u: Math.round(w * 100) / 100, head: 14.5, rows: q.there.map(function (a, i) { return { name: 'link ' + (i + 1), bars: a.map(function (v, k) { return { from: v - q.ms[i], to: v, say: String(k + 1) }; }) }; }) })]
          }),
          part(slow ? 'The next ' + what + ' has **' + q.N + ' packets**, and it goes over the same ' + L + ' links.' : 'The next ' + what + ' has **' + q.N + ' packets**, and it goes over **' + q.M + ' links** of ' + t + ' ms each.', [[num('as a whole, in ms', q.big, [
            [q.N * t, slow ? null : 'As a whole: that is one link.'], [q.by, 'As a whole: does a router send a packet on before it has all of them?'], [slow ? q.one : q.M * t, 'As a whole: that is one packet.'], [q.N * (slow ? L : q.M) * t, slow ? 'As a whole: are all the links equally fast?' : null], [q.N * (q.M - 1) * t, slow ? null : 'As a whole: count the links, and not the routers.']
          ])], [num('packet by packet, in ms', q.by, [
            [q.big, 'Packet by packet: does a router wait for all of them here?'], [q.by + q.s, 'Packet by packet: how many come after the first one?'], [q.by - q.s, 'Packet by packet: how many come after the first one?'], [q.N * t, 'Packet by packet: that is when the last one has left. Where is it then?'],
            [slow ? q.one : q.M * t, 'Packet by packet: that is when the first one is there.'], [slow ? q.one + others * t : 0, slow ? 'Packet by packet: where does a queue build up?' : null]
          ])]], {
            why: 'As a whole: ' + q.N + ' \u00d7 ' + (slow ? q.one : t) + (slow ? ' = ' + nf(q.big) + ' ms.' : ' = ' + q.N * t + ' ms for each link, and ' + q.M + ' \u00d7 ' + q.N * t + ' = ' + nf(q.big) + '.') + ' Packet by packet: the first one needs ' + (slow ? q.one : q.M * t) + ' ms, and the other ' + others + ' come ' + q.s + ' ms apart: ' + (slow ? q.one : q.M * t) + ' + ' + others + ' \u00d7 ' + q.s + ' = ' + nf(q.by) + '.'
          })
        ]
      };
    }
  });

  // ---------- question 3: from the arrivals back to the routes ----------
  // as the stories of question 1, with the receiver at the beginning of a sentence
  var GOT = [
    ['A radio station gets a radio play from its writer.', ['laptop', 'the writer'], ['server', 'the station'], 'The station', 'play'],
    ['A lawyer gets the record of a trial from a court.', ['server', 'the court'], ['laptop', 'the lawyer'], 'The lawyer', 'record'],
    ['An opera house gets the text of a song in English from a translator.', ['laptop', 'the translator'], ['screen', 'the opera'], 'The opera house', 'text'],
    ['A theatre for marionettes gets the music of its new play from a studio.', ['server', 'the studio'], ['speaker', 'the theatre'], 'The theatre', 'music'],
    ['A home for seal pups gets the results of a blood test from a laboratory.', ['laptop', 'the laboratory'], ['tablet', 'the home'], 'The home', 'message'],
    ['A stonemason gets the drawing of a sundial from an astronomer.', ['laptop', 'the astronomer'], ['tablet', 'the stonemason'], 'The stonemason', 'drawing']
  ];
  // The packet that is missing is the first of the seven in 10 of the 60, the last one in 10, and one between them in 40. Each of the three routes
  // is the right one 40 times. In 30 the packet could still be on its way when the last one on the list has come
  kind('A2.3.3', {
    id: 'arrivals', q: 3, land: 1, form: 'Gostan', tag: 'backwards', keeps: 'seven packets, one after the other', list: range(0, 60),
    make: function (r, item) {
      var s = scene(GOT, item), n = 7, gone = item % 6 === 1 ? 1 : item % 6 === 4 ? n : 2 + (item + Math.floor(item / 6)) % 5, want = [item % 3, (item + 1 + Math.floor(item / 30)) % 3], late = item % 2 === 0;
      var q = until(function () {
        var gap = r.int(2, 6), ms = r.sample(range(3, 31), 3), takes = range(0, n).map(function () { return r.int(0, 2); }), at = takes.map(function (w, i) { return i * gap + ms[w]; });
        var here = range(1, n + 1).filter(function (i) { return i !== gone; }).sort(function (a, b) { return at[a - 1] - at[b - 1]; }), times = here.map(function (i) { return at[i - 1]; });
        var sorted = ms.slice().sort(function (a, b) { return a - b; }), sure = (gone - 1) * gap + sorted[2];
        if (!differ(times) || sorted[1] - sorted[0] < 2 || sorted[2] - sorted[1] < 2 || here.every(function (x, i) { return !i || x > here[i - 1]; })) return null;
        if (!ROUTES.every(function (x, i) { return here.some(function (k) { return takes[k - 1] === i; }); }) || times.indexOf(sure) >= 0 || (sure > times[n - 2]) !== (gone === n ? true : gone === 1 ? false : late)) return null;
        var a = here.filter(function (i) { return takes[i - 1] === want[0] && i > 1; }), b = here.filter(function (i) { return takes[i - 1] === want[1] && i > 1; });
        if (!a.length || !b.length) return null;
        var two = [r.pick(a), r.pick(b)];
        return two[0] !== two[1] && { gap: gap, ms: ms, takes: takes, at: at, here: here, times: times, two: two, sure: sure, slow: sorted[2] };
      }), names = ROUTES.map(function (x) { return 'route ' + x; }), two = q.two.slice().sort(function (a, b) { return a - b; });
      function took(i) {
        return [pick('packet ' + i, names, names[q.takes[i - 1]], names.map(function (x, w) {
          return [x, 'Packet ' + i + (q.ms[w] === q.at[i - 1] ? ': that is when it came. When did it leave?' : ': when did it leave, and when did it come?')];
        }))];
      }
      var left = (gone - 1) * q.gap;
      return {
        spec: { gap: q.gap, routes: { A: q.ms[0], B: q.ms[1], C: q.ms[2] }, packets: n, list: q.here.map(function (i) { return [q.at[i - 1], i]; }), ask: two },
        stem: [
          P(s[0] + ' The ' + s[4] + ' is cut into **7 packets**. Packet 1 leaves at 0 ms, and then one leaves every **' + q.gap + ' ms**. Each takes one of three routes, and the map says how long that takes.'), roads(s[1], s[2], q.ms),
          P('The header of each packet says its number, and that there are 7. ' + s[3] + ' writes down what comes.'),
          TABLE(['there at, in ms'].concat(q.times.map(String)), [['packet'].concat(q.here.map(String))])
        ],
        parts: [
          part('Which route did they take?', [took(two[0]), took(two[1])], { why: two.map(function (i) { return 'Packet ' + i + ' left at ' + (i - 1) * q.gap + ' ms and came at ' + q.at[i - 1] + ' ms: ' + q.ms[q.takes[i - 1]] + ' ms on the way.'; }).join(' ') }),
          part('One packet is not there.', [[num('its number', gone, [[n + 1, 'The missing one: how many packets are there?'], [0, 'The missing one: which number has the first packet?']].concat(range(1, n + 1).map(function (x) { return [x, 'The missing one: is this number on the list?']; })))]]),
          part('It could be on any of the three routes. After which ms is it certain that it will not come any more?', [[num('after ms', q.sure, [
            [q.slow, 'Certain: that is how long the slowest route takes. When did the packet leave?'], [left, 'Certain: that is when it left.'], [q.times[n - 2], 'Certain: that is when the last packet on the list came. What does this packet have to do with it?'],
            [q.sure + q.gap, 'Certain: when did this packet leave?'], [q.sure - q.gap, 'Certain: when did this packet leave?']
          ].concat(q.ms.map(function (m) { return [left + m, 'Certain: could it be on a slower route?']; })))]], {
            why: 'Packet ' + gone + ' left at ' + left + ' ms, and the slowest route takes ' + q.slow + ' ms: ' + left + ' + ' + q.slow + ' = ' + q.sure + '.',
            show: [strip(range(1, n + 1).map(function (i) { return i === gone ? ['packet ' + i, left, q.sure, 'at the latest', true] : ['packet ' + i, (i - 1) * q.gap, q.at[i - 1], ROUTES[q.takes[i - 1]]]; }))]
          })
        ]
      };
    }
  });

  // ---------- question 5: one line, and who waits for whom ----------
  // [the story, then three messages, each with its name, its letter in the picture and what it is]
  var WAITS = [
    ['A lifeboat house has one line to the coast guard.', ['film', 'F', 'the film of an exercise'], ['call', 'C', 'a call for a doctor'], ['list', 'L', 'the list of the crew']],
    ['A tugboat has one radio link to the harbour.', ['map', 'M', 'a map of the sea floor'], ['warning', 'W', 'a warning of fog'], ['log', 'L', 'the log of its engine']],
    ['The judge of a balloon race has one line to the office.', ['film', 'F', 'the film of the start'], ['warning', 'W', 'a warning of wind'], ['list', 'L', 'the list of the pilots']],
    ['A school for trapeze artists has one line to the internet.', ['film', 'F', 'the film of a jump'], ['order', 'O', 'an order for a new net'], ['timetable', 'T', 'the timetable of next week']],
    ['A wig maker has one line to the internet.', ['catalogue', 'C', 'the catalogue of the wigs'], ['order', 'O', 'an order for hair'], ['bill', 'B', 'a bill for a theatre']],
    ['An animal hospital has one line to the internet.', ['scan', 'S', 'the scan of a lion\u2019s tooth'], ['question', 'Q', 'a question about a dose'], ['list', 'L', 'the list of its patients']]
  ];
  // who leaves with each packet: one message after the other, or one packet of each in turn
  function queue(sizes, turns) {
    var left = sizes.slice(), out = [], i, k;
    while (sum(left)) for (i = 0; i < left.length; i++) for (k = turns ? Math.min(1, left[i]) : left[i]; k > 0; k--) { out.push(i); left[i] -= 1; }
    return out;
  }
  function done(line, who) { return line.lastIndexOf(who) + 1; }       // with which packet on the line a message is complete
  // Of the 60, a message of one packet waits behind a longer one in 20, a message of two to five packets in 16, and a longer message behind a
  // short one in 12: there turns gain nothing. Three messages wait in 12
  kind('A2.3.3', {
    id: 'turns', q: 5, land: 2, form: 'Predict', tag: 'what else wants to go', keeps: 'one line, and one packet after the other', list: range(0, 60),
    make: function (r, item) {
      var s = scene(WAITS, item), place = item % 15, sort = place < 5 ? 0 : place < 9 ? 1 : place < 12 ? 2 : 3, t = r.pick([2, 3, 4, 5, 8, 10, 12, 15, 20]);
      var n = until(function () {
        var a = sort === 2 ? r.int(1, 5) : r.int(sort === 3 ? 4 : 5, sort === 3 ? 8 : 13), b = sort === 0 ? 1 : sort === 1 ? r.int(2, 5) : sort === 2 ? r.int(a + 2, 9) : r.int(2, 5), c = sort === 3 ? r.int(1, 3) : 0;
        return a + b + c < 15 && (sort !== 1 || b < a) && (sort !== 3 || c < b && b < a) && (c ? [a, b, c] : [a, b]);
      });
      var all = sort === 2 ? [s[2], s[1]] : s.slice(1, 1 + n.length), line = [queue(n, false), queue(n, true)], end = n.length - 1, last = all[end][0], first = all[0][0], A = n.map(function (x, i) { return done(line[0], i) * t; }), B = n.map(function (x, i) { return done(line[1], i) * t; });
      function wait(i, turns) {
        var name = all[i][0], c = (turns ? 'In turns, the ' : 'The ') + name + ': ';
        return num('the ' + name + ' has left after, in ms', turns ? B[i] : A[i], [
          [turns ? A[i] : B[i], turns ? c + 'that is when nobody takes turns.' : c + 'do they take turns here already?'], [n[i] * t, c + 'does nothing else go over the line before its last packet?'],
          [(turns ? B[i] : A[i]) / t, c + 'that is a number of packets. How long does each of them take?'], [(turns ? B[i] : A[i]) - t, c + 'the last packet needs its ' + t + ' ms, too.'], [(turns ? B[i] : A[i]) + t, c + 'count the packets that go before its last one.'],
          [(A[i] - n[i] * t) || null, turns ? null : c + 'that is when its first packet can go.']
        ]);
      }
      var less = A[end] - B[end], more = B[0] - A[0];
      return {
        spec: { ms: t, line: all.map(function (m, i) { return [m[0], n[i]]; }) },
        stem: [P(s[0] + ' One packet takes **' + t + ' ms**. ' + (end === 1 ? 'Two messages' : 'Three messages') + ' are waiting, one behind the other.'), TABLE(['place', 'message', 'packets'], all.map(function (m, i) { return [String(i + 1), m[2], String(n[i])]; }))],
        parts: [
          part('**First come, first served:** ' + (end === 1 ? 'the second message waits until the first one has left.' : 'each message waits until those before it have left.'), [[wait(end, false)]], { why: n.join(' + ') + ' = ' + sum(n) + ' packets, and each takes ' + t + ' ms.' }),
          part('**In turns:** one packet of each message, again and again, and the ' + first + ' begins. ' + (end === 1 ? 'When one of the two has no packet left, the other goes on without it.' : 'When a message has no packet left, the others go on without it.'), [[wait(end, true)], [wait(0, true)]], {
            show: [picture({ p: 'minutes', unit: 'packet', from: 1, to: sum(n), u: 4.4, head: 18.5, rows: line.map(function (x, i) { return { name: i ? 'in turns' : 'first come', cells: x.map(function (w) { return all[w][1]; }) }; }) })],
            why: 'The last packet of the ' + last + ' is number ' + done(line[1], end) + ' on the line: ' + done(line[1], end) + ' \u00d7 ' + t + ' = ' + B[end] + ' ms. That of the ' + first + ' is number ' + done(line[1], 0) + ': ' + done(line[1], 0) + ' \u00d7 ' + t + ' = ' + B[0] + ' ms.'
          }),
          part('What changes with turns?', [[
            num('the ' + last + ' leaves earlier, in ms', less, [[B[end], 'The ' + last + ': compare its two times.'], [A[end], 'The ' + last + ': compare its two times.'], [more, 'The ' + last + ': compare its two times.'], [less + t, 'The ' + last + ': compare its two times.'], [less - t, 'The ' + last + ': compare its two times.']]),
            num('the ' + first + ' leaves later, in ms', more, [[B[0], 'The ' + first + ': when does it leave without turns?'], [A[0], 'The ' + first + ': when does it leave with turns?'], [less, 'The ' + first + ': compare its two times.'], [0, 'The ' + first + ': does it have the line for itself in both cases?'], [more + t, 'The ' + first + ': compare its two times.'], [more - t, 'The ' + first + ': compare its two times.']])
          ]], { why: 'The ' + last + ': ' + A[end] + ' \u2212 ' + B[end] + ' = ' + less + '. The ' + first + ': ' + B[0] + ' \u2212 ' + A[0] + ' = ' + more + '.' })
        ]
      };
    }
  });

  // ---------- question 6: small packets or large ones ----------
  var SIZES = [
    ['A glove maker orders leather.', 'order'], ['A pearl diver sends the log of a week to the harbour.', 'log'], ['A glazier sends the list of all the panes of a church window.', 'list'],
    ['A blacksmith sends the price list of the forge.', 'list'], ['A maker of cuckoo clocks sends the plan of a new clock.', 'plan'], ['A chimney sweep sends the report on a house.', 'report']
  ];
  // The size with the fewest bytes in all is the smallest of the five in 12 of the 60, the second in 18, the third in 18 and the fourth in 12.
  // One packet gets lost in 40 of them, and two in 20
  kind('A2.3.3', {
    id: 'size', q: 6, land: 2, form: 'Zhng it', tag: 'the size of a part', keeps: 'one message, and the header of a packet', list: range(0, 60),
    make: function (r, item) {
      var s = scene(SIZES, item), best = [1, 2, 0, 1, 2, 3, 1, 2, 0, 3][item % 10], lost = item % 3 === 2 ? 2 : 1;
      var q = until(function () {
        var H = r.pick([20, 28, 40, 48, 60]), M = r.pick([480, 600, 720, 840, 900, 960, 1080, 1200, 1260, 1320, 1440]), all = range(20, M / lost + 1).filter(function (x) { return M % x === 0; });
        if (all.length < 5) return null;
        var size = r.sample(all, 5).sort(function (a, b) { return a - b; }), rows = size.map(function (S) { var n = M / S, first = M + n * H, again = lost * (S + H); return [S, n, first, again, first + again]; });
        var sums = rows.map(function (x) { return x[4]; }), least = Math.min.apply(null, sums), rest = sums.slice().sort(function (a, b) { return a - b; });
        if (sums.indexOf(least) !== best || rest[1] - least < 10 || lost === 1 && size[4] !== M || lost === 2 && M / size[4] > 4) return null;
        return { H: H, M: M, rows: rows, least: least };
      });
      var two = [[0, 2], [1, 3], [0, 3], [1, 4], [2, 4]][(item + Math.floor(item / 5)) % 5], LOST = lost === 1 ? 'One packet' : 'Two packets', them = lost === 1 ? 'the lost one' : 'the two that got lost';
      function fill(i) {
        var x = q.rows[i], S = x[0], n = x[1], c = nf(S) + ' bytes, ';
        return part('The row for **' + nf(S) + ' bytes** in a packet', [[
          num('packets', n, [[n + lost, c + 'packets: count them without ' + them + '.'], [q.M % q.H ? 0 : q.M / q.H, c + 'packets: how many times ' + nf(S) + ' bytes are in the ' + s[1] + '?'], [n - 1, c + 'packets: how many times ' + nf(S) + ' bytes are in the ' + s[1] + '?'], [n + 1, c + 'packets: how many times ' + nf(S) + ' bytes are in the ' + s[1] + '?']]),
          num('bytes with headers', x[2], [[q.M, c + 'with headers: that is the ' + s[1] + ' alone.'], [q.M + q.H, n > 1 ? c + 'with headers: does only one packet have a header?' : null], [x[4], c + 'with headers: ' + them + ' does not count here yet.'.replace('does', lost === 1 ? 'does' : 'do')], [n * q.H, c + 'with headers: those are the headers alone.']]),
          num('sent again', x[3], [[lost * S, c + 'sent again: does ' + (lost === 1 ? 'it' : 'each of them') + ' have no header this time?'], [lost * q.H, c + 'sent again: is it only the header?'], [lost === 2 ? S + q.H : 0, lost === 2 ? c + 'sent again: how many packets got lost?' : c + 'sent again: one packet got lost. How large is it?'], [lost * S + q.H, lost === 2 ? c + 'sent again: does only one of them have a header?' : null]]),
          num('in all', x[4], [[x[2], c + 'in all: ' + them + (lost === 1 ? ' is' : ' are') + ' sent again.'], [x[4] - lost * q.H, c + 'in all: what about the headers of those that are sent again?'], [q.M + x[3], c + 'in all: where are the headers of the first sending?'], [x[2] + S + q.H, lost === 2 ? c + 'in all: how many packets got lost?' : null]])
        ]], { why: nf(q.M) + ' \u00f7 ' + nf(S) + ' = ' + n + '. With headers: ' + nf(q.M) + ' + ' + n + ' \u00d7 ' + q.H + ' = ' + nf(x[2]) + '. Again: ' + (lost === 2 ? '2 \u00d7 (' + nf(S) + ' + ' + q.H + ')' : nf(S) + ' + ' + q.H) + ' = ' + nf(x[3]) + '.' });
      }
      var head = ['bytes of the ' + s[1] + ' in a packet', 'packets', 'bytes with headers', 'sent again', 'in all'], small = q.rows[0], large = q.rows[4];
      function headers(x, c) {
        var a = (x[1] + lost) * q.H;
        return num('with ' + nf(x[0]) + ' bytes in a packet', a, [[x[1] * q.H, c + 'do those that are sent again have no header?'], [x[1] + lost, c + 'that is the number of headers. How many bytes has each?'], [q.H, c + 'that is one header. How many are there?'], [x[4], c + 'that is everything. Which part of it are headers?'], [(x[1] + 2 * lost) * q.H, c + 'count each packet once, and each that is sent again once more.']]);
      }
      return {
        spec: { bytes: q.M, header: q.H, lost: lost, sizes: q.rows.map(function (x) { return x[0]; }), fill: two },
        stem: [
          P(s[0] + ' The ' + s[1] + ' has **' + nf(q.M) + ' bytes**, and it is cut into packets. Each packet gets a header of **' + q.H + ' bytes** besides. ' + LOST + (lost === 1 ? ' gets lost on the way and is sent again, with its header.' : ' get lost on the way and are sent again, with their headers.') + ' Which size needs the fewest bytes?'),
          TABLE(head, q.rows.map(function (x, i) { return two.indexOf(i) >= 0 ? [nf(x[0]), '?', '?', '?', '?'] : x.map(nf); }))
        ],
        parts: [
          fill(two[0]), fill(two[1]),
          part('The fewest bytes in all', [[pick('bytes in a packet', q.rows.map(function (x) { return nf(x[0]); }), nf(q.rows[best][0]), q.rows.map(function (x, i) {
            return [nf(x[0]), i === 0 ? 'The fewest: the lost one is small here. But how many headers are there?' : i === 4 ? 'The fewest: there are few headers here. But what has to be sent again?' : 'The fewest: compare the last column once more.'];
          }))]], { show: [TABLE(head, q.rows.map(function (x) { return x.map(nf); }))] }),
          part('How many of the bytes in the last column are headers?', [[headers(small, 'Small packets: ')], [headers(large, 'Large packets: ')]], {
            why: 'The small packets have ' + small[1] + ' + ' + lost + ' headers, and the large ones ' + large[1] + ' + ' + lost + '. Small packets carry many headers, and a large one costs much when it gets lost.'
          })
        ]
      };
    }
  });

  // ---------- question 7: which part of a packet ----------
  var PARTS = ['sequence number', 'source address', 'destination address', 'checksum', 'payload'];
  // what a router or a receiver asks, for each of the five parts
  var ASKS = [
    ['Which piece of the message is this?', 'Does this packet belong before or after the last one that came?', 'Is there a gap between these two packets?', 'Have I got this packet already?', 'In which order do I put the pieces together?', 'Is this the first piece of the song, or one from the middle?', 'Which packet do I have to ask for once more?', 'Up to which piece have I got everything?', 'Has this packet overtaken another one?'],
    ['Who has sent this packet?', 'From which computer does this request come?', 'Whom do I tell that a packet is missing?', 'Two computers write to me at the same time. Which of them has sent this packet?', 'Who asks for the same page a thousand times in a minute?', 'This packet asks for a web page. Whom do I send the page to?', 'Who gets my acknowledgement for this packet?', 'Does this packet come from the colleague whom I expect, or from a stranger?'],
    ['Through which of my exits does this packet go on?', 'Is this packet meant for me?', 'In which network does the way of this packet end?', 'Which line of my table of networks fits this packet?', 'Who is to get this packet in the end?', 'Do I hand this packet on, or is it already where it should be?', 'Which router is a good next stop for this packet?', 'Does this packet stay in our network, or does it have to leave it?'],
    ['Is every bit still as it was when the packet left?', 'Has the noise on the line spoilt something?', 'Can I use these bytes, or are some of them wrong?', 'Has a 0 turned into a 1 somewhere?', 'Has the packet come here undamaged?', 'Do I throw this packet away because something in it is damaged?', 'I add up the bytes of this packet. Which number should come out?', 'Is this 8 the one that was sent, or was it a 3?'],
    ['How does the melody go on?', 'What colour is this corner of the picture?', 'What do I hand to the program when the header is off?', 'What does the sender want to say?', 'How much is a room in this hotel?', 'Is my friend coming tonight?', 'Which words do I show on the screen?', 'How many eggs does the recipe need?']
  ];
  // what goes wrong when the packets are sent without this part
  var LACKS = [
    ['The packets of a film overtake each other, and its end is shown before its beginning.', 'One packet gets lost, and nobody notices the gap in the text.', 'A packet comes twice, and the same sentence stands in the letter twice.', 'All the pieces of a map arrive undamaged, and nobody knows how they belong together.', 'The receiver can say that a packet is missing, but not which one.', 'All the notes of a song arrive, and the second verse is heard before the first.'],
    ['A web server gets a request and does not know where to send the page.', 'The receiver sees that packet 4 is missing, and it does not know whom to tell.', 'Somebody floods a server with packets, and the log cannot say which computer it is.', 'A question arrives, and it cannot be answered, because nobody knows who has asked.', 'Two people write to one server at the same time, and it cannot keep their packets apart.', 'An order comes in, and the shop cannot send a receipt back to the computer that it came from.'],
    ['The first router gets the packets, and it cannot choose a way for them.', 'The packets get as far as the first router, and no further.', 'The packets come into an office, and no computer there can tell whether they are meant for it.', 'A router looks into its table of networks, and it does not know what to look for.', 'The packets leave undamaged and in good order, but nobody on the way knows for whom they are.', 'Each router on the way would have to ask: where to?'],
    ['Noise on the line turns a 7 into a 3, and the receiver believes it.', 'Lightning strikes near the cable. Some bits change, and nobody notices.', 'A stripe of a picture has the wrong colours, and the receiver takes them for the right ones.', 'An order for 10 chairs arrives as an order for 90, and it is carried out.', 'A damaged packet is put into the message, as if nothing had happened to it.', 'A weak radio link spoils every tenth packet, and the receiver uses them all.'],
    ['The packets arrive undamaged and in order, and they bring nothing.', 'The envelope is perfect, and there is no letter in it.', 'The receiver takes off the header, and nothing is left.', 'Every packet has come, and the program still has nothing to show.', 'The sender has forgotten to put the pieces of the song into the packets.', 'The packets have come past twelve routers in good order, and the reader has not got a single word.']
  ];
  var FIELDHINTS = [
    { 1: 'do two packets of one message differ in this?', 2: 'do two packets of one message differ in this?', 3: 'that shows whether a packet has changed. Is it about that here?', 4: 'does a piece of a song or of a text say by itself which piece it is?' },
    { 0: 'which two of the five name a computer?', 2: 'whose address is that?', 3: 'which two of the five name a computer?', 4: 'which two of the five name a computer?' },
    { 0: 'which two of the five name a computer?', 1: 'is that where the packet goes, or where it comes from?', 3: 'which two of the five name a computer?', 4: 'which two of the five name a computer?' },
    { 0: 'that shows when a packet is missing. Does it show when one has changed?', 1: 'would this address look different if a bit of the message had changed?', 2: 'would this address look different if a bit of the message had changed?', 4: 'with what can the receiver compare it, to see whether it has changed?' },
    { 0: 'is that what somebody wants to send, or what the network needs to carry it?', 1: 'is that what somebody wants to send, or what the network needs to carry it?', 2: 'is that what somebody wants to send, or what the network needs to carry it?', 3: 'is that what somebody wants to send, or what the network needs to carry it?' }
  ];
  // Each of the five is the right one 36 times in a question and 24 times in a trouble. In 30 of the 60 each of them is right once. In the
  // other 30 one is right twice, and one not at all
  kind('A2.3.3', {
    id: 'field', q: 7, land: 3, form: 'Translate', tag: 'from the question to the field', keeps: 'a header and a payload', list: range(0, 60),
    make: function (r, item) {
      var a = item % 5, step = 1 + Math.floor(item / 5) % 2, once = item < 30, of = range(0, 5).map(function (i) { return (a + i * step) % 5; });
      var asks = r.shuffle(of.slice(0, 3)), lacks = r.shuffle(once ? of.slice(3) : [of[Math.floor(item / 10) % 3], of[3]]);
      var says = asks.map(function (f) { return r.pick(ASKS[f]); }).concat(lacks.map(function (f) { return r.pick(LACKS[f]); }));
      function choose(f, i) {
        var c = (i < 3 ? 'Question ' : 'Trouble ') + (i + 1);
        return [pick(c.toLowerCase(), PARTS, PARTS[f], PARTS.map(function (x, w) { return w === f ? null : [x, c + ': ' + FIELDHINTS[f][w]]; }))];
      }
      return {
        spec: { asks: says.slice(0, 3), lacks: says.slice(3) },
        stem: [P('Take packets with five parts. In the header stand the **sequence number**, the **source address**, the **destination address** and a **checksum**. Behind the header comes the **payload**.'), TABLE(['question', 'what a router or a receiver asks'], says.slice(0, 3).map(function (x, i) { return [String(i + 1), x]; })), TABLE(['trouble', 'what goes wrong'], says.slice(3).map(function (x, i) { return [String(i + 4), x]; }))],
        parts: [
          part('Which part of the packet answers questions 1 to 3?', asks.map(choose)),
          part('In 4 and in 5, the packets were sent **without** one of the five parts. Which one is it?', lacks.map(function (f, i) { return choose(f, i + 3); }))
        ]
      };
    }
  });

  // ---------- question 10: who does it ----------
  var WHO = ['a switch', 'a router', 'the receiver', 'none of them'];
  // W the message in one word, N its packets, K one of them, L the one after it
  var JOBS = [
    ['joins the computers of one office into one network', 'reads the MAC address of each frame, and sends one copy out at the right port', 'notes behind which of its ports each MAC address is', 'hands packets on inside one network, and never into another one', 'finds the right one of forty computers in the same room by its MAC address', 'has one port for each cable of the office, and finds the right port by the MAC address', 'brings each packet from the sender to the router in the same house', 'picks the next device by a MAC address, and does not read the IP addresses', 'joins the cables of one floor, and keeps a table of MAC addresses'],
    ['stands between two networks, and hands packets from one into the other', 'reads the destination IP address, and chooses the next stretch of the way', 'sends packet L over another line than packet K', 'takes another way for the packets that follow, because a line has been cut', 'keeps a table of networks, with the way to each of them', 'puts the packet into a new frame, for the next network', 'sends the packets from the house out into the internet', 'chooses between two ways to the same network', 'looks up in which direction the network of the receiver lies'],
    ['puts the packets back into order', 'notices that packet K has not come', 'keeps packet L until packet K is there', 'tells the sender which packets have come', 'takes the payloads out, and puts the whole W together again', 'throws packet K away, because it has come before', 'hands the whole W to the program that has asked for it', 'knows when all N packets are there', 'sees from the sequence numbers that two packets have changed places'],
    ['keeps one line free for the W until its last packet is through', 'waits on the way until all N packets are there, and then sends them on together', 'makes sure that all N packets take the same way', 'promises, before packet 1 leaves, that all N packets will arrive', 'knows, when packet 1 leaves, which way packet N will take', 'finds packet K, which got lost, and brings it back', 'stops all other messages on the way until the W has come', 'takes care that no packet overtakes another one on the way', 'keeps a copy of the whole W on the way, in case a packet gets lost']
  ];
  var WHOHINTS = [
    { 1: 'does this job need a second network?', 2: 'are the packets at the end of their way there?', 3: 'think of the devices in one house. Does none of them do this?' },
    { 0: 'does a switch look beyond its own network?', 2: 'is this done on the way, or at its end?', 3: 'what stands where two networks meet?' },
    { 0: 'does a switch know which packets belong together?', 1: 'does a router wait for other packets, or look into them?', 3: 'who needs the packets of the whole message together?' },
    { 0: 'each packet travels by itself. Does a switch know the whole message?', 1: 'each packet travels by itself. Does a router know the whole message?', 2: 'can the receiver do anything about the way of the packets?' }
  ];
  var THINGS = [['A song', 'song'], ['A map of the stars', 'map'], ['A newspaper', 'newspaper'], ['A book', 'book'], ['A film about bats', 'film'], ['The plan of a ship', 'plan']];
  var PAIRS = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]];
  // Each of the four is the right one in 60 of the 240 lines. In 24 of the 60 all four are right once, in 24 one is right twice and one not at all,
  // and in 12 two are right twice
  kind('A2.3.3', {
    id: 'who', q: 10, land: 3, form: 'Can or not?', tag: 'who does it', keeps: 'one message in many packets', list: range(0, 60),
    make: function (r, item) {
      var s = THINGS[(item + Math.floor(item / 6)) % 6], g = Math.floor(item / 5), h = item % 5, m = 2 * g + h - 2, two = PAIRS[g % 6], not = (m % 4 + 1 + Math.floor(m / 4) % 3) % 4;
      var right = r.shuffle(h < 2 ? [0, 1, 2, 3] : h < 4 ? [m % 4].concat([0, 1, 2, 3].filter(function (x) { return x !== not; })) : two.concat(two));
      var n = 10 * r.int(12, 95), k = r.int(21, n - 11), seen = {};
      var lines = right.map(function (w) {
        var x = until(function () { var t = r.pick(JOBS[w]); return !seen[t] && (seen[t] = true) && t; });
        return x.replace(/\bW\b/g, s[1]).replace(/\bN\b/g, nf(n)).replace(/\bK\b/g, String(k)).replace(/\bL\b/g, String(k + 1));
      });
      return {
        spec: { packets: n, lines: lines },
        stem: [P(s[0] + ' travels over the internet in **' + nf(n) + ' packets**. On the way stand switches and routers.'), TABLE(['line', 'somebody'], lines.map(function (x, i) { return [String(i + 1), x]; }))],
        parts: [part('Which of the three can do this, a switch, a router or the receiver?', right.map(function (w, i) {
          return [pick('line ' + (i + 1), WHO, WHO[w], WHO.map(function (x, v) { return v === w ? null : [x, 'Line ' + (i + 1) + ': ' + WHOHINTS[w][v]]; }))];
        }))]
      };
    }
  });
});
