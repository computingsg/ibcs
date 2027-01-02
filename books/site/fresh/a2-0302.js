/* The fresh questions of unit A2.3.2, Transmission media. Only the page of this unit loads this script: see "Fresh questions" in site/README.md.
   This unit prints no code. tools/fresh/a2_0302.py answers each question again, with code/media.py, the model of the unit's pages, where it can. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, P = K.P, TABLE = K.TABLE, nf = K.nf, range = K.range;
  K.listings('A2.3.2', {}, {});
  function until(f) { var tries = 0, x; do { x = f(); tries += 1; if (tries > 60000) throw new Error('no question after 60,000 tries'); } while (!x); return x; }
  function round(x) { return Math.round(x * 1000000) / 1000000; }
  function whole(x) { return Math.abs(x - Math.round(x)) < 1e-9; }
  function two(x) { return whole(x * 100); }                                   // no more than two places behind the point
  function tenth(x) { return whole(x * 10); }
  function map(nodes, links) { return { t: 'network', items: [{ p: 'net', nodes: nodes, links: links }] }; }
  function far(m) { return m >= 1000 ? nf(m / 1000) + ' km' : m + ' m'; }
  function place(k, item) { return k.order.indexOf(item); }                    // which of the 60 it is for a learner: the kit mixes the list of a kind
  // Spreads scenes over the 60 in the order in which a learner meets them: each about as often as the others, none again soon, and no set twice.
  // choices(item) gives the sets that suit a question, each a list of numbers below size
  function spread(order, size, choices) {
    var used = range(0, size).map(function () { return 0; }), last = range(0, size).map(function () { return -99; }), done = [], plan = {};
    order.forEach(function (item, at) {
      var best = null, least = Infinity;
      choices(item).forEach(function (c) {
        var cost = c.reduce(function (s, i) { return 7 * s + i; }, item) % 13 / 20;
        c.forEach(function (i) { cost += used[i] * used[i] + 40 * Math.max(0, 5 - at + last[i]); });
        if (cost < least && (c.length < 2 || done.indexOf(c.slice().sort().join()) < 0)) { least = cost; best = c; }
      });
      best.forEach(function (i) { used[i] += 1; last[i] = at; });
      done.push(best.slice().sort().join());
      plan[item] = best;
    });
    return plan;
  }

  // ---------- question 1: three offers for one line, and two distances ----------
  var OFFERS = ['copper', 'glass fibre', 'radio'], CAN = ['can do the job', 'does not reach', 'carries too little'];
  // [the job, what sends, the near end, the far end and its shape, megabits in a second, metres from and to, what is different later, is there electricity for sure?]
  var JOBS = [
    ['Some rangers want to watch a family of beavers from their hut, by day and by night.', 'The camera', 'the rangers\u2019 hut', 'the beavers', 'camera', [4, 6, 8, 12], 40, 900, 'The beavers build a new home, **D m** from the hut.'],
    ['A mare will soon have a foal, and at night the farmer wants to see her from the farmhouse.', 'The camera', 'the farmhouse', 'the stable', 'camera', [4, 5, 8, 10], 20, 400, 'Next year the mare will be in another stable, **D m** from the house.'],
    ['A snow cannon stands on a ski slope. From the hut below, somebody wants to see when ice blocks its nozzle.', 'The camera', 'the hut', 'the snow cannon', 'camera', [3, 4, 6, 8], 50, 900, 'The cannon moves to another place on the slope, **D m** from the hut.', true],
    ['In a crash test, a camera films in slow motion, and its raw pictures go to the control room.', 'The camera', 'the control room', 'the crash', 'camera', [600, 800, 900, 1500, 2400], 20, 400, 'A new control room is built, **D m** from the crash.'],
    ['An animal hospital has an X-ray table. The vet wants to see each picture at once, in another room.', 'The table', 'the vet\u2019s room', 'the X-ray table', 'nic', [150, 200, 300, 400], 15, 350, 'The table moves to a new house, **D m** from the vet.', true],
    ['Nobody knows when the geyser will shoot up next. The guests of a restaurant want to see it on a screen.', 'The camera', 'the restaurant', 'the geyser', 'camera', [8, 12, 15, 20], 60, 900, 'A new restaurant opens, **D m** from the geyser.'],
    ['At a regatta, a camera films who crosses the finish first. The judges sit in a tent.', 'The camera', 'the judges\u2019 tent', 'the finish', 'camera', [20, 30, 50, 80], 40, 600, 'Next year the tent will stand **D m** from the finish.'],
    ['In the winter a family of hedgehogs sleeps in a box. A class wants to see them from its room.', 'The camera', 'the classroom', 'the hedgehogs', 'camera', [3, 4, 6, 8], 20, 300, 'The box moves to a quieter corner, **D m** from the room.']
  ];
  // The cheapest offer that can do the job is copper, glass and radio in 20 of the 60 each, and so it is at the second distance.
  // In 48 the second distance calls for another offer, in 12 for the same one.
  // [the cheapest at each distance, what is true of copper, glass and radio at the first one: 0 can do it, 1 does not reach, 2 carries too little]
  var TURN = [
    [[0, 1], ['002', '000', '001', '002']], [[1, 2], ['201', '101', '200', '100']], [[2, 0], ['100', '110', '000', '110']],
    [[0, 2], ['000', '001', '000', '001']], [[1, 0], ['102', '101', '100', '102']], [[2, 1], ['200', '110', '000', '200']]
  ], SAME = [[[0, 0], ['002', '001', '000', '002']], [[1, 1], ['202', '102', '201', '200']], [[2, 2], ['200', '110', '000', '200']]];
  function wanted(item) { var turn = item < 48 ? TURN[item % 6] : SAME[item % 3]; return { first: turn[0], state: turn[1][Math.floor(item / (item < 48 ? 6 : 3)) % 4] }; }
  var SCENES = null;                                                            // the job of each question
  function able(o, metres, need) { return o.reach < metres ? 1 : o.mbit < need ? 2 : 0; }
  function costs(o, metres, socket) { return o.metre * metres + o.boxes + (o.power ? 0 : socket); }
  function cheapest(list, metres, need, socket) { // the offers that can do the job, from the cheapest on
    return range(0, 3).filter(function (i) { return !able(list[i], metres, need); }).sort(function (a, b) { return costs(list[a], metres, socket) - costs(list[b], metres, socket); });
  }
  kind('A2.3.2', {
    id: 'offers', q: 1, land: 1, form: 'Compare', tag: 'the distance', keeps: 'the job and the three offers', list: range(0, 60),
    make: function (r, item) {
      SCENES = SCENES || spread(this.order, JOBS.length, function (i) { // the jobs in which copper can carry too little, and glass can be too short, if the question wants it
        var s = wanted(i).state;
        return range(0, JOBS.length).filter(function (j) { return (s[0] !== '2' || Math.max.apply(null, JOBS[j][5]) > 10) && (s[1] !== '1' || JOBS[j][7] > 300); }).map(function (j) { return [j]; });
      });
      var first = wanted(item).first, state = wanted(item).state, job = JOBS[SCENES[item][0]], none = !job[9] && item % 8 !== 3;
      var q = until(function () {
        var need = r.pick(job[5]), socket = none ? 10 * r.int(8, 40) : 0, near = [state[0] !== '1', state[0] === '2' || first[1] === 0];   // near: where copper must reach
        var D = near.map(function (n, k) { return 10 * r.int(!n && !k ? 11 : Math.ceil(job[6] / 10), n ? 9 : job[7] / 10); });
        function carries(i, all) { var some = all.filter(function (m) { return state[i] === '2' ? m < need : m > need; }); return some.length ? r.pick(some) : 0; }
        function reaches(i, all) { var some = all.filter(function (m) { return state[i] === '1' ? m < D[0] : m > D[0]; }); return some.length ? r.pick(some) : 0; }
        var air = reaches(2, [30, 40, 50, 80, 120, 150, 200, 300, 500, 1000]);
        var list = [
          { reach: reaches(0, [100]), mbit: carries(0, [10, 100, 1000, 2500, 10000]), metre: r.int(3, 18), boxes: 10 * r.int(0, 8), power: true },
          { reach: reaches(1, [300, 550, 2000, 10000]), mbit: carries(1, [1000, 10000]), metre: r.int(3, 18), boxes: 50 * r.int(4, 18), power: false },
          { reach: air, mbit: carries(2, [5, 10, 20, 40, 60, 120, 300, 600, 1200]), metre: 0, boxes: 10 * r.int(6, air < 200 ? 90 : 240), power: false }
        ];
        if (Math.abs(D[0] - D[1]) < 20 || list.some(function (o) { return !o.reach || !o.mbit || o.reach === D[1] || o.mbit < need && D.some(function (d) { return o.reach < d; }); })) return false;
        var best = D.map(function (d) { return cheapest(list, d, need, socket); });
        var clear = best.every(function (b, k) {
          return b.length && b[0] === first[k] && (b.length < 2 || costs(list[b[1]], D[k], socket) - costs(list[b[0]], D[k], socket) >= 30 &&
            (b[0] || !none || item % 2 || costs(list[b[1]], D[k], 0) < costs(list[b[0]], D[k], 0)));   // and now and then copper is the cheapest only because it brings electricity
        });
        return clear && { list: list, need: need, socket: socket, D: D, best: best };
      });
      function offer(k) { return pick('the cheapest that can do the job', OFFERS, OFFERS[q.best[k][0]], OFFERS.map(function (o) { return [o, 'The cheapest: first strike out, and then compare the whole prices.']; })); }
      function price(k) {
        var d = q.D[k], b = q.best[k][0], o = q.list[b], right = costs(o, d, q.socket);
        return num('its whole price, in dollars', right, [
          o.power ? [right + q.socket, 'The price: does this offer need a new socket?'] : [right - q.socket, 'The price: the camera needs electricity, too. Does this offer bring it?'],
          o.metre ? [o.metre * d, 'The price: what stands at the two ends?'] : null, [o.metre * d + (o.power ? 0 : q.socket), 'The price: the boxes at the two ends are missing.'], [o.boxes, 'The price: that is for the boxes alone.']
        ].concat(range(0, 3).filter(function (i) { return i !== b; }).map(function (i) { return [costs(q.list[i], d, q.socket), 'The price: that is what another offer costs.']; })));
      }
      function sums(k) { // the whole price of each offer that is left
        return range(0, 3).map(function (i) {
          var o = q.list[i], d = q.D[k], name = ['Copper', 'Glass', 'Radio'][i], all = [];
          if (able(o, d, q.need)) return name + ' is struck out: it ' + (able(o, d, q.need) === 1 ? 'reaches ' + far(o.reach) + '.' : 'carries ' + nf(o.mbit) + ' Mbit a second.');
          if (o.metre) all.push(d + ' \u00d7 ' + o.metre);
          if (o.boxes) all.push(nf(o.boxes));
          if (!o.power && q.socket) all.push(nf(q.socket));
          return name + ': ' + all.join(' + ') + (all.length > 1 || o.metre ? ' = ' : '') + (all.length > 1 || o.metre ? nf(costs(o, d, q.socket)) : '') + ' dollars.';
        }).join(' ');
      }
      function money(n) { return '$' + nf(n); }
      return {
        spec: { need: q.need, metres: q.D, socket: q.socket, offers: q.list.map(function (o, i) { return { medium: OFFERS[i], reach: o.reach, mbit: o.mbit, metre: o.metre, boxes: o.boxes, power: o.power }; }) },
        stem: [
          P(job[0] + ' ' + job[1] + ' sends **' + nf(q.need) + ' Mbit** a second. ' + (q.socket ? 'There is no electricity at the camera. If the line does not bring it, an electrician puts in a socket for **$' + q.socket + '**.' : 'Both ends have a socket already.')),
          map({ a: { at: [12, 12], kind: 'screen', name: job[2] }, b: { at: [66, 12], kind: job[4], name: job[3] } }, [{ a: 'a', b: 'b', say: q.D[0] + ' m' }]),
          TABLE(['', 'copper', 'glass fibre', 'radio'], [
            ['reaches at most'].concat(q.list.map(function (o) { return far(o.reach); })),
            ['carries, in Mbit a second'].concat(q.list.map(function (o) { return nf(o.mbit); })),
            ['a metre, with the work of laying it'].concat(q.list.map(function (o) { return money(o.metre); })),
            ['boxes for both ends'].concat(q.list.map(function (o) { return money(o.boxes); })),
            ['brings electricity'].concat(q.list.map(function (o) { return o.power ? 'yes' : 'no'; }))
          ])
        ],
        parts: [
          part('Over **' + q.D[0] + ' m**, what about each offer? Look at the distance first, and then at the load.', [q.list.map(function (o, i) {
            return pick(OFFERS[i], CAN, CAN[able(o, q.D[0], q.need)], CAN.map(function (c) { return [c, ['Copper', 'Glass', 'Radio'][i] + ': compare its first two rows with ' + q.D[0] + ' m and ' + nf(q.need) + ' Mbit.']; }));
          })]),
          part('Which offer do you take, and what does it cost?', [[offer(0), price(0)]], { why: sums(0) }),
          part(job[8].replace('D m', q.D[1] + ' m') + ' The offers stay the same. Which one do you take now?', [[offer(1), price(1)]], { why: sums(1) })
        ]
      };
    }
  });

  // ---------- question 2: many share one radio, and a second radio box ----------
  // [the room, what it has N of, one thing that runs there, several, its shape, megabits in a second that one needs]
  var ROOMS = [
    ['A hair salon has **N chairs**, and a screen beside each of them plays a film.', 'screens', 'film', 'films', 'screen', [4, 5, 6, 8]],
    ['A cafe for video games has **N seats**. The pictures of each game come from a data centre far away.', 'seats', 'game', 'games', 'laptop', [15, 20, 25]],
    ['In a class for the tango, each of **N pairs** has a tablet with a film of the steps.', 'tablets', 'film', 'films', 'tablet', [3, 4, 5]],
    ['An animal hospital has **N cages**. A camera at each of them sends a film to the vet.', 'cameras', 'film', 'films', 'camera', [2, 2.5, 4, 6]]
  ];
  var RUN = ['all of them run well', 'all of them stop again and again', 'the first ones run well, the others not at all'];
  // All films run well on one box in 20 of the 60. In 20 they run well as soon as a second box has a channel of its own, in 20 not even then
  kind('A2.3.2', {
    id: 'share', q: 2, land: 1, form: 'Predict', tag: 'how many share one line', keeps: 'what one of them needs', list: range(0, 60),
    make: function (r, item) {
      var sort = item % 3, room = ROOMS[place(this, item) % 4], even = Math.floor(item / 3) % 3 === 0;
      var q = until(function () {
        var R = r.pick([45, 48, 60, 72, 75, 80, 90, 100, 120, 150, 160, 180, 200, 240, 250, 300, 360, 400, 450, 480, 600]), x = r.pick(room[5]), n = 2 * r.int(3, 30), load = n * x / R;
        var fits = sort === 0 ? load >= 0.5 && load <= 0.95 : sort === 1 ? load >= 1.1 && load <= 1.9 : load >= 2.1 && load <= 5;
        return fits && two(R / n) && [1, 6, 11].indexOf(R / n) < 0 && [1, 6, 11].indexOf(2 * R / n) < 0 && whole(R / x) === even && R / x >= 2 && { R: R, x: x, n: n, each: round(R / n), most: Math.floor(R / x + 1e-9) };
      });
      var first = r.pick([1, 6, 11]), other = r.pick([1, 6, 11].filter(function (c) { return c !== first; })), well = q.each >= q.x, then = 2 * q.each >= q.x, B = room[3];
      function see(label, right, hint) { return pick(label, RUN, right ? RUN[0] : RUN[1], RUN.map(function (x) { return [x, hint]; })); }
      return {
        spec: { devices: q.n, needs: q.x, box: q.R, channels: [first, other] },
        stem: [
          P(room[0].replace('N ', q.n + ' ') + ' One ' + room[2] + ' needs **' + q.x + ' Mbit** a second. All of them use one radio box. It carries **' + q.R + ' Mbit** a second and gives each the same share.'),
          map({ a: { at: [12, 12], kind: 'ap', name: 'the radio box', sub: 'channel ' + first }, b: { at: [66, 12], kind: room[4], name: q.n + ' ' + room[1], sub: q.x + ' Mbit each' } }, [{ a: 'a', b: 'b', kind: 'radio', say: q.R + ' Mbit' }])
        ],
        parts: [
          part('All ' + q.n + ' are switched on.', [[
            num('the share of each, in Mbit a second', q.each, [[q.R, 'The share: that is for all of them together.'], [q.x, 'The share: that is what one needs. What does it get?'], [round(q.R / q.x), 'The share: how many take a part of it?'], [round(q.n * q.x), 'The share: that is what all of them need together.'], [round(q.each / 8), 'The share: in Mbit, and not in megabytes.']]),
            see('the ' + B, well, 'The ' + B + ': compare the share with what one needs.')
          ]]),
          part('How many ' + B + ' run well on this box at the same time?', [[
            num('at most', q.most, [[q.most + 1, 'At most: does each still get what it needs?'], [q.most - 1, 'At most: is there room for one more?'], [round(q.R / q.x), 'At most: a part of a ' + room[2] + ' does not help anybody.'], [q.n, 'At most: that is how many there are. How many would the box carry?']])
          ]], { why: q.most + ' \u00d7 ' + q.x + ' = ' + nf(round(q.most * q.x)) + ', and ' + (q.most + 1) + ' \u00d7 ' + q.x + ' = ' + nf(round((q.most + 1) * q.x)) + ' is more than ' + q.R + '.' }),
          part('A second box of the same sort goes up, and half of the ' + room[1] + ' move to it. The first box is on channel ' + first + '. Boxes on the same channel hear each other and must take turns. Channels 1, 6 and 11 do not disturb each other.', [[
            num('the share of each, if the second box is on channel ' + first + ' too', q.each, [[2 * q.each, 'Channel ' + first + ' for both: can the two boxes talk at the same moment?'], [q.each / 2, 'Channel ' + first + ' for both: how many share the channel now, and how many did before?'], [q.R, 'Channel ' + first + ' for both: that is for all of them together.']]),
            num('the share of each, if it is on channel ' + other, 2 * q.each, [[q.each, 'Channel ' + other + ': how many share each box now?'], [q.R, 'Channel ' + other + ': that is for half of them together.'], [4 * q.each, 'Channel ' + other + ': half of them are on each box.']]),
            see('the ' + B + ' in the second case', then, 'The second case: compare the new share with what one needs.')
          ]], { why: 'On one channel the two boxes take turns, so all ' + q.n + ' share ' + q.R + ' Mbit as before. On two channels, ' + q.n / 2 + ' share each box: ' + q.R + ' \u00f7 ' + q.n / 2 + ' = ' + 2 * q.each + '.' })
        ]
      };
    }
  });

  // ---------- question 3: from the fault to the line ----------
  var LINES = ['copper', 'glass fibre', 'radio'];
  var WHY = {
    mix: 'a foreign signal gets mixed in', far: 'the way is too long for its signal', metal: 'somebody can sell its metal', salt: 'salt water has eaten its metal', feeds: 'it brought the electricity, too',
    bend: 'light gets out at a tight bend', plug: 'light gets lost at its plug', none: 'it does not bring electricity', broken: 'its glass is broken in two',
    wall: 'its waves do not get through', share: 'too many share what it carries', open: 'anybody near it can listen'
  };
  // [what is known, the line, the reason, a hint for the line, a hint for the reason]
  var FAULTS = [
    ['A cable runs up beside the motor of a lift. Whenever the lift moves, many messages arrive with errors.', 0, 'mix', 'what does a strong motor disturb, electricity or light?', 'when do the errors come?'],
    ['The till of a bakery hangs on a cable. While the dough is kneaded next door, its screen shows nonsense.', 0, 'mix', 'a big motor runs next door. Which cable does it disturb?', 'what happens at the same time as the nonsense?'],
    ['A cable lies beside the rails of a tram. When a tram starts, sparks fly, and some bits arrive wrong.', 0, 'mix', 'what do sparks disturb, electricity or light?', 'what happens at the same time as the wrong bits?'],
    ['A cable was made longer, from 90 m to 140 m. It is whole, and nothing disturbs it. Since then no message has arrived.', 0, 'far', 'for which cable are 140 m a long way?', 'what has changed?'],
    ['A straight cable of 170 m lies on the roof of a shopping centre. No motor is near it. Nothing arrives at its end.', 0, 'far', 'for which cable are 170 m a long way?', 'nothing disturbs the cable. What is left?'],
    ['At night, thieves pulled an old cable out of the ground. The data in it did not interest them.', 0, 'metal', 'what is the inside of each cable made of?', 'what did the thieves want?'],
    ['The pins of a plug at a jetty have gone green. The line has been dead since the last storm.', 0, 'salt', 'which material goes green?', 'what does a storm bring to a jetty?'],
    ['Somebody switched off the box in the cellar. The telephone in the attic went dark at once, for it has no plug but the one of its data cable.', 0, 'feeds', 'which line can bring more than data?', 'what does a telephone need to light up?'],
    ['A cupboard was pushed against the wall. The cable behind it now turns like a hairpin, and hardly anything arrives.', 1, 'bend', 'which cable must not turn so sharply?', 'what goes through this cable, and what does it do in a hairpin?'],
    ['To be tidy, somebody wound the rest of a cable round a pencil. The line has been dead since then.', 1, 'bend', 'which cable must not turn so sharply?', 'what goes through this cable, and what does it do round a pencil?'],
    ['A repairer sends red light in at one end of a cable. A point in the middle of it glows through the carpet.', 1, 'bend', 'through which cable can light go?', 'should the light be seen there?'],
    ['A repairer wipes the end of a cable with a clean cloth and puts it back into its box. Now everything works.', 1, 'plug', 'for which cable does a grain of dust matter?', 'where was the grain of dust?'],
    ['A plug is not in all the way. The gap is as thin as paper, and only a faint glow gets to the other side.', 1, 'plug', 'what glows, electricity or light?', 'where is the gap?'],
    ['A new cable of 2 km brings the data to a gatehouse, but the box there stays dark until a second cable is laid.', 1, 'none', 'which cable goes on for 2 km?', 'the data are there. What does the box still need?'],
    ['A camera on a mast has a cable without any metal in it. Its films arrive, and still it needs a battery.', 1, 'none', 'which cable has no metal in it?', 'what is the battery for?'],
    ['A spade went through a cable. To mend it, a repairer melts the two ends, thin as hairs, into one.', 1, 'broken', 'what is as thin as a hair?', 'what did the spade do?'],
    ['New shelves of steel stand in a store. Since then the tablets at the back have had no link.', 2, 'wall', 'do the tablets hang on a cable?', 'what is new in the store?'],
    ['Each time the doors of a lift close, the call of somebody in it breaks off.', 2, 'wall', 'does a phone in a lift hang on a cable?', 'what are the doors made of?'],
    ['When a lorry parks between two houses, the link between them is gone. Nobody has touched a box.', 2, 'wall', 'would a lorry matter to a cable in the ground?', 'what is different while the lorry is there?'],
    ['The link to a garden house gets weaker each spring, when the trees on the way have their leaves again.', 2, 'wall', 'would a cable notice the spring?', 'what do the leaves do?'],
    ['In a cafe the first guests have enough. When all 40 tables are taken, the films of all guests stop again and again.', 2, 'share', 'do the guests of a cafe get a cable each?', 'what is different when the cafe is full?'],
    ['At a concert, 20,000 people want to send a film in the same minute. Hardly anybody gets it out.', 2, 'share', 'do the people hang on a cable?', 'what would be different with ten people?'],
    ['Somebody in a parked car reads what an office sends, and nobody has been inside the house.', 2, 'open', 'which line does not end at the wall of the house?', 'how can somebody read it from the street?'],
    ['A neighbour sees on a tablet what the camera at our door sends. No cable goes from house to house.', 2, 'open', 'how do the pictures get through the wall?', 'who can pick up what the camera sends?'],
    ['Each time the microwave oven runs, the music from the speaker on the kitchen table breaks up. The speaker has a battery and no cable.', 2, 'mix', 'how does the music get to the speaker?', 'what does a microwave oven make?'],
    ['A tablet works well at the door, badly at the gate and not at all at the far end of the meadow. Nothing stands in between.', 2, 'far', 'does somebody with a tablet on a meadow hang on a cable?', 'what is different at the gate and at the far end?']
  ];
  // reasons that could be argued about beside each other
  var CLASH = [['bend', 'broken'], ['mix', 'share'], ['far', 'wall'], ['bend', 'plug'], ['salt', 'mix'], ['salt', 'far'], ['share', 'wall'], ['feeds', 'none']];
  function friends(keys) { return CLASH.every(function (c) { return keys.indexOf(c[0]) < 0 || keys.indexOf(c[1]) < 0; }); }
  // Each line once in 24 of the 60. In 36 one of them comes twice, and another not at all. Every line is right 60 times
  var THREE = [[0, 1, 2], [0, 0, 1], [1, 1, 2], [0, 1, 2], [2, 2, 0]], TURNS = [[0, 1, 2], [0, 0, 2], [1, 1, 0], [0, 1, 2], [2, 2, 1]];
  var REPORTS = null;                                                           // the three reports of each question
  function threes(item) { // three reports of the three lines that question item wants, with three reasons that do not clash
    var want = (item % 10 < 5 ? THREE : TURNS)[item % 5], sets = [];
    function of(line) { return range(0, FAULTS.length).filter(function (i) { return FAULTS[i][1] === line; }); }
    of(want[0]).forEach(function (a) { of(want[1]).forEach(function (b) { of(want[2]).forEach(function (c) {
      var keys = [a, b, c].map(function (i) { return FAULTS[i][2]; });
      if (keys[0] !== keys[1] && keys[0] !== keys[2] && keys[1] !== keys[2] && friends(keys)) sets.push([a, b, c]);
    }); }); });
    return sets;
  }
  kind('A2.3.2', {
    id: 'fault', q: 3, land: 2, form: 'Gostan', tag: 'from the fault to the line', keeps: 'three lines, and one fault for each', list: range(0, 60),
    make: function (r, item) {
      REPORTS = REPORTS || spread(this.order, FAULTS.length, threes);
      var three = r.shuffle(REPORTS[item]).map(function (i) { return FAULTS[i]; }), right = three.map(function (f) { return f[2]; });
      var q = { three: three, keys: until(function () {
        var keys = right.concat(r.sample(Object.keys(WHY).filter(function (k) { return right.indexOf(k) < 0; }), 2));
        return friends(keys) && r.shuffle(keys);
      }) };
      var reasons = q.keys.map(function (k) { return WHY[k]; });
      return {
        spec: { reports: q.three.map(function (f) { return f[0]; }), reasons: reasons },
        stem: [
          P('Each of three lines has a fault. One kind of line may come up twice, and another not at all.'),
          TABLE(['', 'what is known'], q.three.map(function (f, i) { return ['**' + (i + 1) + '**', f[0]]; }))
        ],
        parts: [
          part('What kind of line is it, and what is the reason for the fault?', q.three.map(function (f, i) {
            return [
              pick('line ' + (i + 1), LINES, LINES[f[1]], LINES.map(function (x) { return [x, 'Line ' + (i + 1) + ': ' + f[3]]; })),
              pick('the reason for line ' + (i + 1), reasons, WHY[f[2]], reasons.map(function (x) { return [x, 'The reason for line ' + (i + 1) + ': ' + f[4]]; }))
            ];
          }))
        ]
      };
    }
  });

  // ---------- question 4: a line, or somebody with a disk ----------
  // [what is to go where, who carries it, the unit of time, minutes from and to, megabits of the line, gigabytes at most]
  var TRIPS = [
    ['A ship has looked for a wreck with sonar. The map of the sea floor, **D GB**, is to go to the harbour.', 'the motor boat', 'minutes', 20, 90, [10, 20, 25, 40, 50, 100, 200], 2000],
    ['An old aqueduct has been measured with a laser, stone by stone. The **D GB** are to go to an office in the town.', 'the motorbike', 'minutes', 20, 80, [10, 20, 40, 50, 100, 200, 250], 2000],
    ['A band has made a music video in a mountain village. The **D GB** are to go to the studio in the valley.', 'the post bus', 'hours', 120, 480, [10, 20, 25, 40, 50, 100, 200], 4000],
    ['A ski race has been filmed from eight sides. The **D GB** are to go from the top of the slope to the village.', 'the chair lift', 'minutes', 15, 45, [50, 100, 200, 250, 400, 500], 1500],
    ['On an island, forty cameras have filmed hedgehogs for a year. The **D GB** are to go to the mainland.', 'the seaplane', 'hours', 60, 360, [20, 40, 50, 80, 100, 200], 6000],
    ['A television station wants the films of a tango contest. The **D GB** are to go from the hall to the other end of the town.', 'the bicycle', 'minutes', 15, 60, [100, 200, 250, 400, 500, 1000], 2000]
  ];
  function amount(x, units) { return nf(x) + ' ' + (x === 1 ? units.slice(0, -1) : units); }   // 1 hour, 2 hours
  var NOTES = ['A short message is to go there, too: “We need more batteries.”', 'A warning is to go there, too: “Storm in ten minutes.”', 'A question is to go there, too: “Is everybody well?”'];
  var WORDS = ['bandwidth', 'latency', 'attenuation', 'interference'];
  // The line brings all of it sooner in 30 of the 60, and the carrier in 30. Then a few words go in 30, ten times as much in 20, a tenth in 10.
  // For these last 30 the line is faster in 13, and in 18 the winner is another one than before
  kind('A2.3.2', {
    id: 'carry', q: 4, land: 2, form: 'Like that also can?', tag: 'who carries', keeps: 'the data and the way', list: range(0, 60),
    make: function (r, item) {
      var trip = TRIPS[place(this, item) % 6], who = trip[1], hours = trip[2] === 'hours', line = item % 2 === 0, set = Math.floor(item / 4) % 6;
      var next = item % 4 < 2 ? 'note' : item % 4 === 3 && set % 3 ? 'tenth' : 'ten', after = next === 'note' ? 0 : next === 'ten' ? +(!line || set % 3 > 0) : +(set === 5);   // after: who is faster then, the line (0) or the carrier (1)
      var ONE = hours ? 3600 : 60, both = ['the line', who], Who = who.charAt(0).toUpperCase() + who.slice(1);
      var q = until(function () {
        var M = r.pick(trip[5]), T = (hours ? 30 : 5) * r.int(trip[3] / (hours ? 30 : 5), trip[4] / (hours ? 30 : 5)), D = r.pick([3, 5, 10, 20]) * r.int(1, 120), secs = D * 8000 / M, even = M * T * 60 / 8000;
        var t = secs / ONE, rate = D * 8000 / (T * 60);
        if (D > trip[6] || D < 6 || !tenth(t) || t < (hours ? 0.2 : 1) || t > (hours ? 60 : 900) || !whole(rate) || !whole(even) || even < 5 || !tenth(T * 60 / ONE)) return false;
        if (line ? secs > 0.8 * T * 60 : secs < 1.25 * T * 60) return false;
        var then = secs * (next === 'ten' ? 10 : 0.1) / (T * 60);                // the time of the line next time, in trips
        if (next === 'tenth' && D % 10 || next !== 'note' && (Math.abs(then - 1) < 0.25 || then > 1 !== !!after)) return false;
        return { M: M, T: T, D: D, t: round(t), rate: round(rate), even: round(even), time: round(T * 60 / ONE) };
      });
      var D2 = next === 'ten' ? 10 * q.D : q.D / 10, wins = both[after], note = r.pick(NOTES), u = trip[2];
      function first(label, right, hint) { return pick(label, both, right, both.map(function (x) { return [x, hint]; })); }
      return {
        spec: { gigabytes: q.D, line: q.M, trip: q.time, unit: u, carrier: who, next: next === 'note' ? note : D2 },
        stem: [
          P(trip[0].replace('D GB', nf(q.D) + ' GB')),
          P('A line is there. It carries **' + nf(q.M) + ' Mbit** a second. Or ' + who + ' takes a disk there. That needs **' + amount(q.time, u) + '** in all, with the copying at both ends. 1 GB is 8,000 Mbit.')
        ],
        parts: [
          part('How long does the line need, and how much does ' + who + ' carry?', [[
            num('the line, in ' + u, q.t, [[round(q.t / 8), 'The line: 1 GB is 8,000 Mbit, and not 1,000.'], [round(q.t * ONE), 'The line: that is in seconds.'], hours ? [round(q.t * 60), 'The line: that is in minutes.'] : [round(q.t / 60), 'The line: that is in hours.'], [round(q.D / q.M), 'The line: first turn GB into Mbit.'], [round(q.M / q.D), 'The line: how many times does one second of it fit into the data?']]),
            num(who + ', in Mbit a second', q.rate, [[round(q.rate / 8), Who + ': 1 GB is 8,000 Mbit, and not 1,000.'], [round(q.rate * 60), Who + ': that is in a minute.'], [round(q.rate * 3600), Who + ': that is in an hour.'], [round(q.D / q.time), Who + ': in Mbit, and for each second.']])
          ]], { why: nf(q.D) + ' GB are ' + nf(q.D * 8000) + ' Mbit. The line: ' + nf(q.D * 8000) + ' \u00f7 ' + nf(q.M) + ' = ' + nf(round(q.t * ONE)) + ' seconds, or ' + amount(q.t, u) + '. ' + Who + ': ' + nf(q.D * 8000) + ' \u00f7 ' + nf(q.T * 60) + ' seconds = ' + nf(q.rate) + ' Mbit a second.' }),
          part('Who is faster with all of it?', [[
            first('all of it is there sooner with', line ? both[0] : who, 'All of it: compare the two times.'),
            num('GB for which both need the same time', q.even, [[q.even * 8, 'The same time: 1 GB is 8 Gbit, and not 1.'], [round(q.even / 8), 'The same time: divide by 8 only once.'], [q.D, 'The same time: that is how much there is now.'], [round(q.M * q.T * 60), 'The same time: that is in Mbit.'], [round(q.even / 60), 'The same time: how many seconds does the trip take?']])
          ]], { why: 'In ' + amount(q.time, u) + ' the line carries ' + nf(q.M) + ' \u00d7 ' + nf(q.T * 60) + ' = ' + nf(q.M * q.T * 60) + ' Mbit, and that is ' + nf(q.even) + ' GB.' }),
          part(next === 'note' ? note : 'Next time there are **' + nf(D2) + ' GB**. ' + Who + ' needs as long as before.', [[
            first('sooner there with', wins, next === 'note' ? 'Sooner: how long are so few words on their way?' : 'Sooner: compare the new amount with the one for which both need the same time.'),
            pick('the word that decides it', WORDS, next === 'note' ? 'latency' : 'bandwidth', WORDS.map(function (w) { return [w, 'The word: what counts here, how much gets through in a second or how soon the first bit is there?']; }))
          ]], { why: next === 'note' ? 'So few words are sent in no time. What counts is how long they are on their way.' : 'For so many bits it counts how many get through in a second.' + (next === 'ten' ? ' The line now needs ' + amount(round(10 * q.t), u) + '.' : ' The line now needs ' + amount(round(q.t / 10), u) + '.') })
        ]
      };
    }
  });

  // ---------- question 5: from what people say to the word ----------
  // [what somebody says, the word]
  var SAYINGS = [
    ['Ten films at the same time run well, and the eleventh is one too many.', 0], ['For the same film the old line needed ten minutes, and the new one needs one.', 0], ['We pay for 300 million bits a second.', 0],
    ['From eight in the evening everybody watches something, and there is not enough left for my film.', 0], ['Only the small version of the film gets through without a stop.', 0], ['The copy of all our files used to be ready at six in the morning. Now it is ready before midnight.', 0],
    ['No more than 25 calls fit into the line at the same time.', 0], ['From Monday on, four times as many pictures go through in an hour.', 0], ['Fifty guests use it, so each of them has a fiftieth of it.', 0], ['It is like a wider pipe. The water does not come sooner, but more of it comes out each second.', 0],
    ['My question is short, but the answer begins a whole second later.', 1], ['In the game I press the key, and my hero jumps a moment later.', 1], ['We all clap at once, and the others hear it 80 thousandths of a second later.', 1],
    ['The new cable takes a straighter way. It carries as much as the old one, but the first bit is there a little earlier.', 1], ['A message of one letter takes almost as long as one of a thousand letters.', 1], ['After my click nothing happens for half a second. Then the whole page is there at once.', 1],
    ['The robot on the Moon stops more than a second after I let go of the lever.', 1], ['The picture is sharp, but she always hears me a little too late, and then we both talk at once.', 1], ['The satellite is so high up that each word arrives a quarter of a second after it was said.', 1], ['Their order is always there before ours, though both lines carry the same number of bits a second.', 1],
    ['After 80 m only a tenth of the signal is left.', 2], ['Every so many kilometres, a machine on the sea floor makes the light strong again.', 2], ['Beside the box my phone shows four bars, and two rooms further on it shows one.', 2],
    ['The light that comes out at the end is fainter than the light that went in.', 2], ['The further I row out on the lake, the fainter your voice gets in the radio.', 2], ['Each wall on the way takes away half of what is left.', 2],
    ['Over the same distance, the thin cable loses more of the signal than the thick one.', 2], ['Halfway we need a box that takes the signal in and sends it on at full strength.', 2], ['With 60 m of cable all was well. With 160 m, hardly anything of the signal gets to the end.', 2], ['Near the house the walkie-talkie is loud, and at the edge of the wood it only whispers.', 2],
    ['Whenever somebody uses the vacuum cleaner, the line to the printer is full of errors.', 3], ['There is a hum in our loudspeakers. It comes from the cable of the cooker, which lies beside ours.', 3], ['Two stations send on one channel, and the receiver hears both at once.', 3],
    ['Our film stops whenever the child next door plays with a radio-controlled car.', 3], ['The wires are twisted round each other, so that signals from outside do less harm.', 3], ['In the middle of the play, a taxi driver spoke out of our loudspeakers.', 3],
    ['Lightning flashes far away, and at that moment our radio crackles.', 3], ['We have laid our cable further away from the big motor, and the errors are gone.', 3], ['A coat of metal foil goes round the wires, to keep the sparks of the machines out.', 3], ['In our own baby monitor we suddenly hear the baby from next door.', 3]
  ];
  var LOST = {
    bandwidth: 'bandwidth is how much a line can carry each second. Is that what somebody noticed here?', latency: 'latency is how long a bit is on its way. Is that what somebody noticed here?',
    attenuation: 'attenuation says that a signal gets weaker on its way. Is that what somebody noticed here?', interference: 'interference says that a foreign signal gets mixed in. Is there one here?'
  };
  // All four words in 20 of the 60, three of them in 24, two in 16. Every word is right 60 times
  kind('A2.3.2', {
    id: 'word', q: 5, land: 2, form: 'Translate', tag: 'from what people say to the word', keeps: 'a line that carries a signal', list: range(0, 60),
    make: function (r, item) {
      function words(n) { // the words of question n
        var a = n % 4, sort = Math.floor(n / 4) % 15;
        return sort < 5 ? [0, 1, 2, 3] : sort < 11 ? [a, a, (a + 1) % 4, (a + 2) % 4] : [a, a, (a + 1 + sort % 3) % 4, (a + 1 + sort % 3) % 4];
      }
      var gone = [0, 0, 0, 0];                                                    // how often each word has been right before this question
      this.order.slice(0, place(this, item)).forEach(function (n) { words(n).forEach(function (w) { gone[w] += 1; }); });
      var lines = r.shuffle(words(item).map(function (w) {
        var n = gone[w]++;
        return SAYINGS.filter(function (x) { return x[1] === w; })[[3, 7, 1, 9][w] * (n + Math.floor(n / 10)) % 10];   // each of its ten sentences comes up six times, and not again soon
      }));
      return {
        spec: { lines: lines.map(function (s) { return s[0]; }) },
        stem: [
          P('Each sentence is about a line that carries a signal, by cable or by radio. Which word does it mean: bandwidth, latency, attenuation or interference? A word may come up twice, or not at all.'),
          TABLE(['', 'what somebody says'], lines.map(function (s, i) { return ['**' + (i + 1) + '**', s[0]]; }))
        ],
        parts: [
          part('Choose the word for each sentence.', lines.map(function (s, i) { return [pick('sentence ' + (i + 1), WORDS, WORDS[s[1]], WORDS.map(function (w) { return [w, 'Sentence ' + (i + 1) + ': ' + LOST[w]]; }))]; }))
        ]
      };
    }
  });

  // ---------- question 6: a way in glass, and a way through space ----------
  // [who talks to whom, the two ends with their shapes, what goes there and back]
  var ENDS = [
    ['A computer at one stock exchange sends orders to another stock exchange far away.', ['server', 'one exchange'], ['server', 'the other one'], 'An order goes there, and the answer starts at once.'],
    ['Two players of a string quartet sit here, and the other two on another continent.', ['speaker', 'two players'], ['speaker', 'the other two'], 'Somebody here plays a note, and somebody there plays the next one as soon as it arrives.'],
    ['A robot crawls through the pipes of a power station. Its pilot sits on another continent.', ['laptop', 'the pilot'], ['camera', 'the robot'], 'The pilot moves a lever, and the camera of the robot shows at once what happens.'],
    ['The video referee of a match sits in another country.', ['screen', 'the referee'], ['camera', 'the match'], 'The referee asks for another camera, and its picture starts at once.'],
    ['A teacher of the tango looks at a pair on another continent, and corrects their steps.', ['tablet', 'the teacher'], ['camera', 'the pair'], 'The teacher says “Stop!”, and the pair stops as soon as the word arrives. The teacher sees that.'],
    ['During a transplant, a surgeon asks somebody in a hospital far away for advice.', ['tablet', 'the surgeon'], ['screen', 'the adviser'], 'The surgeon asks for a yes or no, and the answer starts at once.']
  ];
  // The way through space is shorter in time in 30 of the 60, the way in glass in 30. Space is a row of low satellites in 30, one of middle height in 20, one at 36,000 km or more in 10.
  // Then a way carries more bits and nothing else changes in 30, and a way gets shorter in 30
  kind('A2.3.2', {
    id: 'way', q: 6, land: 3, form: 'Why like that?', tag: 'the way', keeps: 'two places, and what goes from one to the other', list: range(0, 60),
    make: function (r, item) {
      var ends = ENDS[place(this, item) % 6], sort = item % 6 < 3 ? 'row' : item % 6 < 5 ? 'middle' : 'high', space = item % 6 === 0 || item % 6 === 1 || item % 6 === 3, turn = Math.floor(item / 6) % 2, where = sort === 'high' ? 'glass' : Math.floor(item / 12) % 2 ? 'glass' : 'space';
      var q = until(function () {
        var up = sort === 'high' ? 1500 * r.int(24, 27) : sort === 'middle' ? 150 * r.int(20, 90) : 50 * r.int(6, 24), glass = 100 * r.int(12, sort === 'row' && !space ? 50 : 200), along = sort === 'row' ? 50 * r.int(Math.ceil(0.6 * glass / 50), Math.floor(0.95 * glass / 50)) : 0, sky = 2 * up + along;
        var g = glass / 200, s = sky / 300, save = 100 * r.int(3, 40), low = sort === 'row' ? up / 2 : up - 150 * r.int(5, 20);
        function seen(km, d) { return d >= 1.05 * 6371 * Math.tan(0.7 * km / 2 / 6371); }   // a satellite that is nearer stands below the horizon of one end
        if (sort === 'middle' && !(seen(glass, up) && seen(glass, low)) || sort === 'high' && glass > 15000) return false;
        if (!tenth(g) || !tenth(s) || space !== s < g || Math.abs(g - s) < 2 || Math.max(g, s) > 300) return false;
        var then = !turn ? (where === 'glass' ? g : s) : where === 'glass' ? (glass - save) / 200 : (2 * low + along) / 300;
        if (turn && (where === 'glass' ? glass - save < (along || 0.7 * glass) : low < 250) || !tenth(then)) return false;
        return { up: up, along: along, glass: glass, sky: sky, g: round(g), s: round(s), save: save, low: low, then: round(then) };
      });
      var names = ['the way in glass', 'the way through space'], best = Math.min(q.g, q.s), more = r.pick([4, 5, 10]), GAIN = ['only the bandwidth', 'only the latency', 'both'];
      var news = !turn ? (where === 'glass' ? 'A new glass fibre lies beside the old one. It carries **' + more + ' times** as many bits a second.' : 'New satellites carry **' + more + ' times** as many bits a second. They are where the old ones were.').replace('New satellites carry', sort === 'row' ? 'New satellites carry' : 'A new satellite carries').replace('They are where the old ones were.', sort === 'row' ? 'They are where the old ones were.' : 'It is where the old one was.')
        : where === 'glass' ? 'A new glass fibre takes a straighter way. It is **' + nf(q.save) + ' km shorter**, and it carries as many bits a second as the old one.'
          : (sort === 'row' ? 'New satellites fly at a height of **' + nf(q.low) + ' km**. The way along stays as long as before, and they carry as many bits a second as the old ones.' : 'A new satellite flies lower. It is **' + nf(q.low) + ' km** away from each of the two places, and it carries as many bits a second as the old one.');
      var nodes = { a: { at: [10, 34], kind: ends[1][0], name: ends[1][1] }, b: { at: [67, 34], kind: ends[2][0], name: ends[2][1] } }, links = [{ a: 'a', b: 'b', say: nf(q.glass) + ' km' }];
      if (sort === 'row') { nodes.s = { at: [24, 6], kind: 'dot', 'in': 'S' }; nodes.t = { at: [53, 6], kind: 'dot', 'in': 'S' }; links.push({ a: 'a', b: 's', kind: 'radio', say: nf(q.up) + ' km' }, { a: 's', b: 't', kind: 'radio', say: nf(q.along) + ' km' }, { a: 't', b: 'b', kind: 'radio', say: nf(q.up) + ' km' }); }
      else { nodes.s = { at: [38.5, 6], kind: 'dot', 'in': 'S' }; links.push({ a: 'a', b: 's', kind: 'radio', say: nf(q.up) + ' km' }, { a: 's', b: 'b', kind: 'radio', say: nf(q.up) + ' km' }); }
      return {
        spec: { glass: q.glass, up: q.up, along: q.along, change: { way: where, times: turn ? 1 : more, glass: turn && where === 'glass' ? q.glass - q.save : q.glass, up: turn && where === 'space' ? q.low : q.up } },
        stem: [
          P(ends[0] + ' There are two ways: through **' + nf(q.glass) + ' km** of glass, or by ' + (sort === 'row' ? 'satellites: **' + nf(q.up) + ' km** up, **' + nf(q.along) + ' km** along from satellite to satellite, and **' + nf(q.up) + ' km** down.' : 'a satellite that is **' + nf(q.up) + ' km** away from each of the two places.')),
          map(nodes, links),
          P('In glass, light goes 200 km in a thousandth of a second (1 ms). Through space, radio waves go 300 km in 1 ms. Leave out everything but the way.')
        ],
        parts: [
          part('How long is a bit on its way, in ms?', [[
            num('in glass', q.g, [[round(q.glass / 300), 'In glass: that would be the speed in space.'], [round(q.glass / 100), 'In glass: once, and not there and back.'], [round(200 / q.glass), 'In glass: how many times do 200 km fit into the way?'], [q.glass * 5, 'In glass: that is in millionths of a second.']]),
            num('through space', q.s, [[round(q.sky / 200), 'Through space: that would be the speed in glass.'], [round(q.up / 300), 'Through space: that is only the way up.'], q.along ? [round(q.along / 300), 'Through space: that is only the way from satellite to satellite.'] : null, q.along ? [round((q.up + q.along) / 300), 'Through space: what goes up must come down.'] : null, q.along ? [round(2 * q.up / 300), 'Through space: that is only the way up and down.'] : [round(4 * q.up / 300), 'Through space: once, and not there and back.']])
          ]], { why: 'Glass: ' + nf(q.glass) + ' \u00f7 200 = ' + q.g + ' ms. Space: ' + nf(q.sky) + ' km \u00f7 300 = ' + q.s + ' ms.' }),
          part(ends[3] + ' There and back, everything goes the quicker way.', [[
            pick('the quicker way', names, names[q.g < q.s ? 0 : 1], names.map(function (x) { return [x, 'The quicker way: compare the two times, and not the kilometres.']; })),
            num('from the start to the answer, in ms', round(2 * best), [[best, 'The answer: that is only the way there.'], [round(q.g + q.s), 'The answer: it goes the quicker way, too.'], [round(2 * Math.max(q.g, q.s)), 'The answer: is that the quicker way?'], [round(4 * best), 'The answer: once there and once back.']])
          ]]),
          part(news, [[
            pick('what gets better on this way', GAIN, GAIN[turn], GAIN.map(function (x) { return [x, 'What gets better: does more get through in a second, or is the first bit there sooner?']; })),
            num('a bit is now on this way, in ms', q.then, [turn ? null : [round((where === 'glass' ? q.g : q.s) / more), 'Now: does each bit travel faster when there are more of them?'], [where === 'glass' ? q.g : q.s, 'Now: has the way changed?'], turn && where === 'glass' ? [round(q.save / 200), 'Now: that is the time that is saved.'] : null, turn && where === 'space' ? [round(q.low / 300), 'Now: that is only the way up.'] : null, [where === 'glass' ? q.s : q.g, 'Now: that is the other way.']])
          ]], { why: turn ? (where === 'glass' ? nf(q.glass) + ' \u2212 ' + nf(q.save) + ' = ' + nf(q.glass - q.save) + ' km, and that \u00f7 200 is ' + q.then + ' ms.' : nf(2 * q.low + q.along) + ' km \u00f7 300 = ' + q.then + ' ms.') : 'The way is as long as before, and each bit is as fast as before. More of them go at the same time.' })
        ]
      };
    }
  });
});
