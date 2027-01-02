/* The fresh questions of unit A2.2.1, topologies. Only the page of this unit loads this script: see "Fresh questions" in site/README.md.
   This unit prints no code. tools/fresh/a2_0201.py answers each question again with code/three_plans.py, the model that the unit's pages
   were made from: it walks from device to device, tries every way to match two drawings, and sends files in every order. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, seq = K.seq, P = K.P, TABLE = K.TABLE, range = K.range;
  K.listings('A2.2.1', {}, {});
  function until(f) { var tries = 0, x; do { x = f(); tries += 1; if (tries > 60000) throw new Error('no question after 60,000 tries'); } while (!x); return x; }
  function setOf(l, a, wrong) { var f = seq(l, a, wrong); f.set = true; return f; }   // a list whose order does not count
  function has(a, x) { return a.indexOf(x) >= 0; }
  function and(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function sum(a) { return a.reduce(function (x, y) { return x + y; }, 0); }
  function most(a) { return Math.max.apply(null, a); }
  function flat(a) { return [].concat.apply([], a); }
  function word(n) { return ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'][n]; }
  function capital(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
  function letters(n) { return 'ABCDEFGHIJKL'.slice(0, n).split(''); }
  function pairs(list) { return flat(list.map(function (a, i) { return list.slice(i + 1).map(function (b) { return [a, b]; }); })); }
  function round(x) { return Math.round(x * 10) / 10; }

  // ---------- who still has a way to whom ----------
  function same(l, m) { return (l[0] === m[0] && l[1] === m[1]) || (l[0] === m[1] && l[1] === m[0]); }
  // the fewest links from start to each place that has a way. cut: links that are out of order; off: places that are
  function walk(links, start, cut, off) {
    var far = {}, line = [], i;
    cut = cut || []; off = off || [];
    if (!has(off, start)) { far[start] = 0; line.push(start); }
    for (i = 0; i < line.length; i += 1) links.forEach(function (l) {   // eslint-disable-line no-loop-func
      var here = line[i], to = l[0] === here ? l[1] : l[1] === here ? l[0] : null;
      if (to === null || to in far || has(off, to) || cut.some(function (c) { return same(c, l); })) return;
      far[to] = far[here] + 1; line.push(to);
    });
    return far;
  }

  // ---------- the pictures ----------
  function dot(at, name) { return { at: at, kind: 'dot', size: 0.78, 'in': String(name) }; }
  function MAPS(items) { return { t: 'network', items: items.map(function (m) { return Object.assign({ p: 'net' }, m); }) }; }
  function lines(links, more) { return links.map(function (l) { return Object.assign({ a: String(l[0]), b: String(l[1]) }, more ? more(l) : {}); }); }
  // two, three or four switches, each with its devices round it on the side that looks away from the others: [x, y, the side as an angle]
  var PLACES = { 2: [[20, 18, 180], [44, 18, 0]], 3: [[19, 30, 150], [43, 15, 270], [67, 30, 30]], 4: [[19, 19, 225], [45, 19, 315], [45, 39, 45], [19, 39, 135]] };
  function fans(groups, hub) {
    var nodes = {};
    groups.forEach(function (g, i) {
      var p = PLACES[groups.length][i];
      nodes['S' + (i + 1)] = hub([p[0], p[1]], 'S' + (i + 1));
      g.forEach(function (d, j) { var w = (p[2] + (j - (g.length - 1) / 2) * 34) * Math.PI / 180; nodes[d] = dot([round(p[0] + 14.5 * Math.cos(w)), round(p[1] + 14.5 * Math.sin(w))], d); });
    });
    return nodes;
  }
  function cables(groups, joins) { return flat(groups.map(function (g, i) { return g.map(function (d) { return [d, 'S' + (i + 1)]; }); })).concat(joins); }
  // n devices on the switches, each with at least low and at most high of them
  function shareOut(r, names, k, low, high) {
    var sizes = until(function () { var s = range(0, k).map(function () { return r.int(low, high); }); return sum(s) === names.length && s; }), at = 0;
    return sizes.map(function (s) { at += s; return names.slice(at - s, at); });
  }

  // ---------- question 1: the cables of three plans ----------
  function mesh(n) { return n * (n - 1) / 2; }
  var PARTIES = [
    ['wave machine', 'wave machines', function (n) { return 'A wave pool has ' + n + ' wave machines in one wall. They have to move in step, so each of them has to reach every other.'; }, 'Another wave pool'],
    ['computer', 'computers', function (n) { return 'The bells of a carillon are rung by ' + n + ' small computers. They have to keep time, so each of them has to reach every other.'; }, 'Another carillon'],
    ['phone', 'phones', function (n) { return 'An embassy has ' + n + ' phones, and each of them has to reach every other.'; }, 'Another embassy']
  ];
  var JOINS = {                                                         // the cables between two, three or four switches
    2: [[['S1', 'S2']]],
    3: [[['S1', 'S2'], ['S2', 'S3']], [['S1', 'S2'], ['S2', 'S3'], ['S1', 'S3']]],
    4: [[['S1', 'S2'], ['S2', 'S3'], ['S3', 'S4'], ['S1', 'S4']], [['S1', 'S2'], ['S2', 'S3'], ['S3', 'S4'], ['S1', 'S4'], ['S1', 'S3'], ['S2', 'S4']], [['S1', 'S2'], ['S2', 'S3'], ['S3', 'S4'], ['S1', 'S4'], ['S1', 'S3']]]
  };
  // Of the 60, plan C has two switches in 21, three in 21 and four in 18; one, two and three more devices join in 20 each; in part (c) cables are left over in 30
  kind('A2.2.1', {
    id: 'links', q: 1, land: 1, form: 'Trace', tag: 'the number of places', keeps: 'one middle, no middle, or several', list: range(0, 60),
    make: function (r, item) {
      var place = PARTIES[item % 3], one = place[0], more = place[1], k = 2 + Math.floor(item / 3) % 3, m = 1 + (item + Math.floor(item / 9)) % 3, spare = Math.floor(item / 2) % 2 === 1;
      var n = 6 + Math.floor(item / 9), groups = shareOut(r, letters(n), k, k === 4 ? 1 : 2, k === 2 ? 6 : k === 3 ? 5 : 3), joins = r.pick(JOINS[k]), between = joins.length;
      var far = until(function () { var x = r.int(5, 13); return x !== n && x !== n + m && x; }), lot = mesh(far) + (spare ? r.int(1, far - 1) : 0), twice = until((function (x) { return function () { x -= 1; return x * (x - 1) <= lot && x; }; })(lot + 2));
      var A = 'Plan A: ', B = 'Plan B: ', C = 'Plan C: ', AT = 'At the most: ', THEN = 'that is how many there are then. How many are new?', every = mesh(n + m) - mesh(n);
      return {
        spec: { devices: n, groups: groups, joins: joins, more: m, lot: lot },
        stem: [
          P(place[2](n) + ' There are three plans for the cables:'),
          TABLE(['plan', 'the cables'], [['A', 'one switch, and a cable from each ' + one + ' to it'], ['B', 'no switch, and a cable for every two ' + more], ['C', 'the ' + word(k) + ' switches of the drawing, with cables between them, and each ' + one + ' on one of them']]),
          MAPS([{ cap: 'Plan C', nodes: fans(groups, function (at) { return { at: at, kind: 'switch', size: 0.85 }; }), links: lines(cables(groups, joins)) }])
        ],
        parts: [
          part('How many cables does each plan need?', [[
            num('plan A', n, [[n - 1, A + 'which ' + one + ' has no cable to the switch?'], [n + 1, A + 'a cable for each ' + one + '. What is the last one for?'], [mesh(n), A + 'that is a cable for every two ' + more + '. Does a ' + one + ' need more than one when there is a switch?']]),
            num('plan B', mesh(n), [[n * (n - 1), B + 'does each cable count twice, once at each end?'], [n * n, B + 'does a ' + one + ' need a cable to itself?'], [n - 1, B + 'that is how many cables end at one ' + one + '.'], [n, B + 'with one cable, how many others does a ' + one + ' reach?'], [mesh(n + 1), B + 'does a ' + one + ' need a cable to itself?']]),
            num('plan C', n + between, [[n, C + 'how does a message get from one switch to another?'], [between, C + 'do the ' + more + ' need cables too?'], [n + k, C + 'count the cables between the switches on the drawing, not the switches.'], [mesh(n), C + 'that is plan B.']])
          ]], { why: 'Plan B: ' + (n - 1) + ' cables end at each of the ' + n + ' ' + more + ', and each cable has two ends, so ' + n + ' × ' + (n - 1) + ' ÷ 2 = ' + mesh(n) + '. Plan C: ' + n + ' + ' + between + ' = ' + (n + between) + '.' }),
          part((m === 1 ? 'One more ' + one + ' joins.' : capital(word(m)) + ' more ' + more + ' join.') + ' How many new cables does each plan need? Plan C keeps its ' + word(k) + ' switches.', [[
            num('new, plan A', m, [[n + m, 'New, plan A: ' + THEN], [m * n, 'New, plan A: to what does a new ' + one + ' need a cable when there is a switch?'], [m + 1, 'New, plan A: does the switch need another cable?'], [n, 'New, plan A: that is how many there are now. How many are new?']]),
            num('new, plan B', every, [[mesh(n + m), 'New, plan B: ' + THEN], [m * n, 'New, plan B: do the new ' + more + ' also reach each other?'], [m, 'New, plan B: with one cable, how many others does a new ' + one + ' reach?'], [m * (n + m - 1), 'New, plan B: is a cable between two new ' + more + ' counted twice?'], [m * (n + m), 'New, plan B: does a new ' + one + ' need a cable to itself?'], [m * (n - 1), 'New, plan B: how many ' + more + ' are there already?'], [mesh(n), 'New, plan B: that is how many there are now. How many are new?']]),
            num('new, plan C', m, [[n + between + m, 'New, plan C: ' + THEN], [m * k, 'New, plan C: on how many of the switches is a new ' + one + '?'], [m + between, 'New, plan C: are the cables between the switches new?'], [m + 1, 'New, plan C: which cable comes on top of those of the new ' + more + '?'], [m * n, 'New, plan C: to what does a new ' + one + ' need a cable when there is a switch?']])
          ]], { why: m === 1 ? 'Plan B: the new ' + one + ' needs a cable to each of the ' + n + ' others.' : 'Plan B: each new ' + one + ' needs a cable to each of the ' + n + ' old ones, ' + m + ' × ' + n + ' = ' + m * n + ', and the new ones need ' + (m === 2 ? 'one between them' : 'three among themselves') + '.' }),
          part(place[3] + ' has ' + lot + ' cables and no switch. How many ' + more + ' can it link as in plan B, at the most?', [[
            num('at the most', far, [[far - 1, AT + 'that leaves some cables over. Are they enough for one more?'], [far + 1, AT + 'how many cables does plan B need for ' + (far + 1) + ' ' + more + '?'], [twice, AT + 'does each cable count twice, once at each end?'], [lot, AT + 'with one cable for each, how many others does a ' + one + ' reach?'], [Math.floor(lot / 2), AT + 'two ' + more + ' share one cable. How many cables do three need?']])
          ]], { why: 'For ' + far + ' ' + more + ': ' + far + ' × ' + (far - 1) + ' ÷ 2 = ' + mesh(far) + ' cables. For ' + (far + 1) + ': ' + mesh(far + 1) + '.' })
        ]
      };
    }
  });

  // ---------- question 2: three drawings of two networks ----------
  var TWO = [['an abbey', 'a courthouse'], ['a repair shop for saxophones', 'the museum of a clock tower'], ['a boarding school', 'a bathhouse']];
  function near(links, d) { return links.filter(function (l) { return has(l, d); }).map(function (l) { return l[0] === d ? l[1] : l[0]; }).sort(); }
  function whole(links, names) { return Object.keys(walk(links, names[0])).length === names.length; }
  // one topology? Match the devices one by one, each with one that has as many links, and go back when a link does not fit
  function alike(one, other, names) {
    function ends(l, d) { return near(l, d).length; }
    function joined(l, a, b) { return l.some(function (x) { return same(x, [a, b]); }); }
    function go(done) {
      var d = names[done.length];
      return !d || names.some(function (e) { return !has(done, e) && ends(one, d) === ends(other, e) && done.every(function (x, i) { return joined(one, d, names[i]) === joined(other, e, x); }) && go(done.concat([e])); });
    }
    return one.length === other.length && go([]);
  }
  // where n devices can stand: in a ring, in two rows, or round one in the middle
  function spots(r, n, way) {
    var turn = r.int(0, 11) * 30, k = way === 'middle' ? n - 1 : n, across = Math.ceil(n / 2);
    if (way === 'rows') return range(0, n).map(function (i) { var low = i >= across, j = low ? i - across : i; return [round(4 + j * 12 + (low && n % 2 ? 6 : 0)), (low ? 21 : 4) + (j % 2 ? 7 : 0)]; });
    return (way === 'middle' ? [[16, 16]] : []).concat(range(0, k).map(function (i) { var w = (turn + i * 360 / k) * Math.PI / 180; return [round(16 + 14 * Math.cos(w)), round(16 + 14 * Math.sin(w))]; }));
  }
  function apart(p, a, b) {                             // from a place to the line between two others, in mm
    var dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy)));
    return Math.sqrt(Math.pow(a[0] + t * dx - p[0], 2) + Math.pow(a[1] + t * dy - p[1], 2));
  }
  function cross(a, b, c, d) { function side(p, q, s) { return (q[0] - p[0]) * (s[1] - p[1]) - (q[1] - p[1]) * (s[0] - p[0]) > 0; } return side(a, b, c) !== side(a, b, d) && side(c, d, a) !== side(c, d, b); }
  function crossings(links, at) { return pairs(links).filter(function (two) { return !has(two[1], two[0][0]) && !has(two[1], two[0][1]) && cross(at[two[0][0]], at[two[0][1]], at[two[1][0]], at[two[1][1]]); }).length; }
  function clear(links, at, names) { return links.every(function (l) { return names.every(function (d) { return has(l, d) || apart(at[d], at[l[0]], at[l[1]]) > 4; }); }); }
  function place(names, where) { var at = {}; names.forEach(function (d, i) { at[d] = where[i]; }); return at; }
  // In 30 of the 60 the largest number of links tells the third drawing, in 30 it is the same in all three. Each pair of drawings is the right one in 20
  kind('A2.2.1', {
    id: 'drawn', q: 2, land: 1, form: 'Compare', tag: 'how the network is drawn', keeps: 'three drawings of two networks', list: range(0, 60),
    make: function (r, item) {
      var two = TWO[(item + Math.floor(item / 3)) % 3], n = 5 + Math.floor(item / 2) % 3, names = letters(n), all = pairs(names), tells = item % 2 === 0, shape = Math.floor(item / 2) % 5, odd = item % 3;
      function largest(l) { return most(names.map(function (d) { return near(l, d).length; })); }
      function moved(l) {                               // one link of the network ends somewhere else
        var gone = r.pick(l), here = r.pick(gone), to = r.pick(names), rest = l.filter(function (x) { return x !== gone; }), now = [here, to].sort();
        return to !== here && !l.some(function (x) { return same(x, now); }) && rest.concat([now]);
      }
      var it = until(function () {
        var o = r.shuffle(names), links, other, ways, at, far, draw, like;
        if (tells && shape < 2) links = o.slice(1).map(function (d) { return [o[0], d].sort(); });                                 // a star
        else if (tells && shape === 2) links = o.map(function (d, i) { return [d, o[(i + 1) % n]].sort(); });                       // a ring
        else links = r.sample(all, n - 1 + r.int(0, 2));
        other = moved(links);
        if (!other || !whole(links, names) || !whole(other, names) || (largest(links) !== largest(other)) !== tells || alike(links, other, names)) return false;
        ways = r.shuffle(['ring', 'rows', 'middle']).slice(0, 2);
        function fit(l, more, way) { var p = place(r.shuffle(names), spots(r, n, way)); return l.concat(more).every(function (x) { return clear([x], p, names); }) && crossings(l, p) <= 1 && crossings(more, p) <= 2 && p; }
        at = fit(links, [], ways[0]); far = at && fit(links, other, ways[1]);                                                       // the third drawing stands like one of the two others
        if (!far) return false;
        draw = [[links, at], [links, far]]; if (r.bool()) draw.reverse();
        like = draw.slice(0, odd).concat([[other, far]], draw.slice(odd));
        return { draw: like, links: links, other: other };
      });
      var D = it.draw, PAIR = [[0, 1], [0, 2], [1, 2]], OPTIONS = PAIR.map(function (p) { return 'drawings ' + (p[0] + 1) + ' and ' + (p[1] + 1); }), right = PAIR.filter(function (p) { return !has(p, odd); })[0];
      var differ = names.filter(function (d) { return near(it.links, d).join() !== near(it.other, d).join(); }), count = differ.filter(function (d) { return near(it.links, d).length !== near(it.other, d).length; });
      function ask(p) { return capital('drawings ' + (p[0] + 1) + ' and ' + (p[1] + 1)) + ': ' + (count.length ? 'how many links end at ' + count[0] + ' in each of them?' : 'to whom is ' + differ[0] + ' linked in each of them?'); }
      return {
        spec: { devices: names, drawings: D.map(function (d) { return d[0].map(function (l) { return l.slice(); }); }) },
        stem: [
          P('A technician looks after two small networks, one in ' + two[0] + ' and one in ' + two[1] + '. Each has ' + word(n) + ' devices, ' + names[0] + ' to ' + names[n - 1] + '. On the desk lie three drawings without a title: one of the two networks was drawn twice, by two people.'),
          MAPS(D.map(function (d, i) { var nodes = {}; names.forEach(function (x) { nodes[x] = dot(d[1][x], x); }); return { cap: 'Drawing ' + (i + 1), nodes: nodes, links: lines(d[0]) }; }))
        ],
        parts: [
          part('Look for the device with the most links in each drawing. How many links end at it?', [D.map(function (d, i) {
            var L = 'Drawing ' + (i + 1) + ': ', x = largest(d[0]);
            return num('drawing ' + (i + 1), x, [[x - 1, L + 'one device has more links than that.'], [x + 1, L + 'count the ends of lines at one circle. A line that only passes by does not count.'], [d[0].length, L + 'that is how many links there are in all.'], [n, L + 'that is how many devices there are.'], [1, L + 'look at every circle.'], [2, L + 'look at every circle.']]);
          })]),
          part('Which two drawings show the same topology?', [[
            pick('the same topology', OPTIONS, OPTIONS[PAIR.indexOf(right)], PAIR.filter(function (p) { return p !== right; }).map(function (p) { return ['drawings ' + (p[0] + 1) + ' and ' + (p[1] + 1), ask(p)]; }))
          ]], { why: 'A topology says who is linked to whom, and not where the devices stand. In drawings ' + (right[0] + 1) + ' and ' + (right[1] + 1) + ' every device has the same links. Drawing ' + (odd + 1) + ' differs at ' + and(differ) + '.',
            show: [TABLE(['device', 'drawing 1', 'drawing 2', 'drawing 3'], names.map(function (d) { return [d].concat(D.map(function (x) { return near(x[0], d).join(', '); })); }), 'To whom each device is linked')] })
        ]
      };
    }
  });

  // ---------- question 3: one thing at a time is out of order ----------
  var SHAPES = [[['S1', 'S2']], [['S1', 'S2'], ['S2', 'S3']], [['S1', 'S2'], ['S2', 'S3'], ['S1', 'S3']]];   // two switches, three in a row, three in a ring
  var FIT = [2, 2, 1, 1, 2, 1, 2, 1, 2, 2, 1, 1];       // how many of the four rows explain what is seen in part (b): one in 30 of the 60, two in 30
  kind('A2.2.1', {
    id: 'closed', q: 3, land: 2, form: 'Predict', tag: 'which part is closed', keeps: 'an intercom with two or three switches', list: range(0, 60),
    make: function (r, item) {
      var joins = SHAPES[item % 3], k = item % 3 ? 3 : 2, ring = item % 3 === 2, n = r.int(7, 9), names = r.shuffle(letters(n)), fits = FIT[item % 12];
      var it = until(function () {
        var groups = shareOut(r, names, k, 2, k === 2 ? 5 : 4), links = cables(groups, joins), me = r.pick(names), home = until(function () { var i = r.int(0, k - 1); return has(groups[i], me) && i + 1; }), own = 'S' + home;
        var others = names.filter(function (d) { return d !== me; }), phone = r.pick(others), far = r.pick(range(1, k + 1).filter(function (i) { return i !== home; })), join = r.pick(joins);
        var ROWS = [
          { what: 'phone', say: 'the cable of ' + phone, cut: [links.filter(function (l) { return l[0] === phone; })[0]] },
          { what: 'join', say: 'the cable between ' + join[0] + ' and ' + join[1], cut: [join] },
          { what: 'far', say: 'switch S' + far, off: ['S' + far] }, { what: 'own', say: 'switch ' + own, off: [own] },
          { what: 'mine', say: 'the cable of ' + me, cut: [links.filter(function (l) { return l[0] === me; })[0]] }
        ];
        if (!ring && k === 3) { var second = joins.filter(function (j) { return j !== join; })[0]; ROWS.push({ what: 'join', say: 'the cable between ' + second[0] + ' and ' + second[1], cut: [second] }); }
        var rows = r.sample(ROWS, 4), none = rows.filter(function (x) { return x.what === 'own' || x.what === 'mine'; }).length;
        if (none > (ring && fits === 2 ? 2 : 1)) return false;
        rows.forEach(function (x) { var w = walk(links, me, x.cut, x.off); x.still = others.filter(function (d) { return d in w; }).sort(); });
        var seen = r.pick(rows).still, right = rows.filter(function (x) { return x.still.join() === seen.join(); }), values = rows.map(function (x) { return x.still.length; }).filter(function (v, i, a) { return a.indexOf(v) === i; });
        return right.length === fits && seen.length < others.length && (seen.length || fits === 2 || item % 4 === 3) && values.length >= 3 - (fits === 2 ? 1 : 0) && rows.some(function (x) { return x.what === 'join'; }) && rows.some(function (x) { return x.what === 'phone' || x.what === 'mine'; }) && { groups: groups, links: links, me: me, own: own, mates: groups[home - 1].length - 1, others: others, rows: rows, seen: seen, right: right };
      });
      var me = it.me, all = it.others.length, missing = it.others.filter(function (d) { return !has(it.seen, d); }).sort();
      function blank(x, i) {
        var R = 'Row ' + (i + 1) + ': ', v = x.still.length, SELF = [v + 1, R + 'count the other rooms, without ' + me + ' itself.'];
        var wrong = x.what === 'phone' ? [[all, R + 'can anyone still reach the phone at the end of this cable?'], [it.mates, R + 'do the other phones need this cable?'], [0, R + 'does every call of ' + me + ' need this cable?'], [all + 1, SELF[1]], [1, R + 'that is how many rooms are cut off. How many can ' + me + ' still call?']]
          : x.what === 'mine' ? [[all, R + 'is there another cable from ' + me + ' to a switch?'], [it.mates, R + 'how does a call get from ' + me + ' to its own switch?'], [all - 1, R + 'whose cable is it?'], [1, SELF[1]]]
          : x.what === 'own' ? [[it.mates, R + 'how do two phones on one switch reach each other?'], [all - it.mates, R + 'where does every call from ' + me + ' go first?'], [all, R + 'where does every call from ' + me + ' go first?'], [all - 1, R + 'how many phones have a cable to this switch?'], [1, SELF[1]]]
          : x.what === 'join' ? [[all, R + 'how does a call get from one of these switches to the other now?'], [it.mates, R + (v === all ? 'is there another way round?' : 'which of the switches can a call from ' + me + ' still reach?')], [all + 1, SELF[1]], SELF, [0, R + 'does a call to a room on the same switch need this cable?'], [all - v, R + 'that is how many rooms are cut off. How many can ' + me + ' still call?']]
          : [[all, R + 'what do the phones on this switch need for a call?'], SELF, [it.mates, R + 'which of the switches can a call from ' + me + ' still reach?'], [all - x.still.length, R + 'that is how many rooms are cut off. How many can ' + me + ' still call?'], [0, R + 'is the switch of ' + me + ' in order?'], [all - it.groups[+x.off[0].slice(1) - 1].length, R + 'is there a way to the switch behind it?']];
        return num((i + 1) + ': ' + x.say, v, wrong);
      }
      var right = it.right.map(function (x) { return String(it.rows.indexOf(x) + 1); }), ROW = ['1', '2', '3', '4'];
      var sets = ROW.map(function (x) { return [x]; }).concat(pairs(ROW), [['1', '2', '3'], ROW]).map(function (s) {
        var bad = s.filter(function (x) { return !has(right, x); });
        return [s, bad.length ? 'If it is row ' + bad[0] + ': whom can ' + me + ' still call then?' : 'Row ' + s[0] + ' fits. Does another row leave ' + me + ' with the same rooms?'];
      });
      function picture(cap, x) {
        var nodes = fans(it.groups, function (at, name) { var b = { at: at, kind: 'card', size: 1.3, 'in': name }; if (x && has(x.off || [], name)) b.off = true; return b; });
        return MAPS([{ cap: cap, nodes: nodes, links: lines(it.links, function (l) { return x && (x.cut || []).some(function (c) { return same(c, l); }) ? { cut: true } : {}; }) }]);
      }
      return {
        spec: { groups: it.groups, joins: joins, room: me, rows: it.rows.map(function (x) { return x.off ? { off: x.off[0] } : { cut: x.cut[0].slice() }; }), seen: it.seen },
        stem: [
          P('The ' + word(n) + ' rooms of a country house have an intercom. In each room stands a phone with a cable to a switch. The circles are the phones, and the boxes are the switches.'),
          picture('The intercom'),
          TABLE(['', 'out of order'], it.rows.map(function (x, i) { return ['**' + (i + 1) + '**', x.say]; }))
        ],
        parts: [
          part('Take the four rows one at a time: all the rest is in order. How many of the other rooms can room ' + me + ' still call?', [it.rows.slice(0, 2).map(blank), it.rows.slice(2).map(function (x, i) { return blank(x, i + 2); })]),
          part('One morning ' + me + ' can call ' + (!it.seen.length ? 'nobody' : missing.length <= 2 ? 'everybody but ' + and(missing) : 'only ' + and(it.seen)) + '. Just one thing is out of order. Which of the rows can it be? Type the numbers of all that fit.', [[
            setOf('rows that fit', right, sets)
          ]], { show: [TABLE(['', 'out of order', me + ' can still call'], it.rows.map(function (x, i) { return ['**' + (i + 1) + '**', x.say, x.still.length ? x.still.join(', ') : 'nobody']; })), picture('Row ' + right[0], it.right[0])] })
        ]
      };
    }
  });

  // ---------- question 4: one more cable ----------
  var LINES = [
    ['turbine', 'turbines', 'platform', 'Wind turbines stand in the sea, and cables join them to a platform. Each turbine also passes on the messages of the others.'],
    ['bollard', 'bollards', 'office', 'The bollards of an old town sink into the ground when a bus comes. Cables join them to an office, and each bollard also passes on the messages of the others.'],
    ['pump', 'pumps', 'office', 'A polder is land that lies lower than the sea, and pumps keep it dry. Cables join the pumps to an office, and each pump also passes on the messages of the others.']
  ];
  // Of the 60, part (c) ends with nobody cut off in 21, with one in 21 and with two or more in 18
  var CUTS = [2, 3, 1, 2, 4, 3, 2, 1, 3, 2];            // how many are cut off in part (a): one in 12, two in 24, three in 18, four in 6
  kind('A2.2.1', {
    id: 'onemore', q: 4, land: 2, form: 'Zhng it', tag: 'one more way', keeps: 'cables in strings, and one that often breaks', list: range(0, 60),
    make: function (r, item) {
      var place0 = LINES[item % 3], one = place0[0], more = place0[1], base = place0[2], want = Math.floor(item / 3) % 3, many = CUTS[item % 10], left = r.bool(), B = 'B';
      var it = until(function () {
        // two or three rows of devices. A row begins at the base, or it hangs on the row above it
        var k = r.int(2, 3), high = k === 2 ? 15 : 12, at = {}, links = [], names = [], rows = [], i, j, low, size, first, id, prev;
        for (i = 0; i < k; i += 1) {
          low = i === 2 && r.bool(0.6) ? r.int(1, 2) : 0;
          size = r.int(low ? 1 : 2, 5 - low); prev = null; first = [];
          for (j = low; j < low + size; j += 1) { id = String(names.length + 1); names.push(id); at[id] = [(left ? 1 : -1) * (17 + 12 * j), i * high]; first[j] = id; if (prev) links.push([prev, id]); else if (low) { if (!rows[i - 1][j]) return false; links.push([rows[i - 1][j], id]); } else links.push([B, id]); prev = id; }
          rows.push(first);
        }
        at[B] = [0, high * (k - 1) / 2];
        var n = names.length;
        if (n < 6 || n > 9) return false;
        if (r.bool(0.35)) { j = r.int(0, 1); if (!rows[0][j] || !rows[1][j]) return false; links.push([rows[0][j], rows[1][j]]); }                        // a cable between two strings is there already
        var broken = r.pick(links), w = walk(links, B, [broken]), cut = names.filter(function (d) { return !(d in w); });
        if (cut.length !== many || n - cut.length < 2) return false;
        function far(p) { return Math.sqrt(Math.pow(at[p[0]][0] - at[p[1]][0], 2) + Math.pow(at[p[0]][1] - at[p[1]][1], 2)); }
        var free = pairs([B].concat(names)).filter(function (p) { return !links.some(function (l) { return same(l, p); }) && far(p) < 31; }), joins = free.filter(function (p) { return has(cut, p[0]) !== has(cut, p[1]); }), useless = free.filter(function (p) { return !has(joins, p); });
        var good = joins.filter(function (p) { return p[0] !== B && clear([p], at, [B].concat(names)) && !links.some(function (l) { return !has(l, p[0]) && !has(l, p[1]) && cross(at[l[0]], at[l[1]], at[p[0]], at[p[1]]); }); });
        if (!good.length || useless.length < 3) return false;
        var extra = r.pick(good), wrong = r.sample(useless, 3), now = links.concat([extra]);
        if (cut.length > 2 && !wrong.some(function (p) { return has(cut, p[0]); })) return false;                                                       // one of the wrong cables stays among those that are cut off
        function lost(l, d) { var v = walk(l, B, [], [d]); return names.filter(function (e) { return e !== d && !(e in v); }); }
        var fails = r.pick(names), gone = lost(now, fails), before = lost(links, fails);
        return near(now, fails).length > 1 && (want === 2 ? gone.length >= 2 : gone.length === want) && (want !== 0 || before.length > 0) &&
          { at: at, links: links, names: names, broken: broken, cut: cut, extra: extra, options: wrong.slice(0, item % 4).concat([extra], wrong.slice(item % 4)), fails: fails, gone: gone, before: before };
      });
      var n = it.names.length;
      function end(d) { return d === B ? 'the ' + base : d; }
      function called(p) { return 'from ' + end(p[0]) + ' to ' + end(p[1]); }
      function picture(cap, extra, cut, off) {
        var nodes = { B: { at: it.at[B], kind: 'server', size: 0.9, name: base, side: left ? 'left' : 'right' } };
        it.names.forEach(function (d) { nodes[d] = dot(it.at[d], d); if (d === off) nodes[d].off = true; });
        return MAPS([{ cap: cap, nodes: nodes, links: lines(it.links, function (l) { return cut && same(l, it.broken) ? { cut: true } : {}; }).concat(extra ? [{ a: it.extra[0], b: it.extra[1], on: true }] : []) }]);
      }
      return {
        spec: { base: B, names: it.names, links: it.links, broken: it.broken, options: it.options, words: it.options.map(called), fails: it.fails },
        stem: [P(place0[3] + ' The cable between ' + end(it.broken[0]) + ' and ' + end(it.broken[1]) + ' often breaks.'), picture('The ' + more + ' and their cables')],
        parts: [
          part('How many ' + more + ' are cut off from the ' + base + ' when this cable breaks?', [[
            num(more + ' cut off', it.cut.length, [[it.cut.length - 1, 'Count every ' + one + ' whose messages need this cable, the last one too.'], [it.cut.length + 1, 'Which end of the broken cable still has a way to the ' + base + '?'], [n - it.cut.length, 'That is how many still have a way to the ' + base + '.'], [n, 'Which ' + more + ' have a way that does not need this cable?'], [1, 'Which other messages go through this cable?'], [0, 'Is there another way round?']])
          ]]),
          part('There is money for one more cable. Which of these gives every ' + one + ' a way to the ' + base + ' again?', [[
            pick('the new cable', it.options.map(called), called(it.extra), it.options.map(function (p) { return [called(p), capital(called(p)) + ': ' + (has(it.cut, p[0]) ? 'does either of its ends still have a way to the ' + base + '?' : 'which of its ends is cut off?')]; }))
          ]], { show: [picture('The new cable, and the broken one', true, true)] }),
          part('The old cable is mended, and the new one stays. Then ' + one + ' ' + it.fails + ' fails, and no message gets through it. How many of the other ' + more + ' are cut off now?', [[
            num('others cut off', it.gone.length, [[it.gone.length + 1, 'Count the others, without ' + one + ' ' + it.fails + ' itself.'], [it.before.length, 'Is there a way through the new cable now?'], [it.before.length + 1, 'Is there a way through the new cable now?'], [0, 'Which ' + more + ' have no way round ' + one + ' ' + it.fails + '?'], [1, 'Which ' + more + ' have no way round ' + one + ' ' + it.fails + '?'], [it.cut.length, 'Which cables end at ' + one + ' ' + it.fails + '?']])
          ]], { why: it.gone.length ? (it.gone.length === 1 ? capital(one) : capital(more)) + ' ' + and(it.gone) + ': every way ' + (it.gone.length === 1 ? 'from it' : 'from them') + ' to the ' + base + ' goes through ' + one + ' ' + it.fails + '.' : 'Every other ' + one + ' has a way that does not need ' + one + ' ' + it.fails + '.', show: [picture(capital(one) + ' ' + it.fails + ' has failed', true, false, it.fails)] })
        ]
      };
    }
  });

  // ---------- question 6: who shares a way ----------
  var DESKS = ['typefaces', 'book covers', 'labels for jam jars', 'postage stamps', 'toys'];
  // The busiest cable of plan B carries one drawing in 12 of the 60, two in 24, three in 18 and four in 6. Half of those with more than one are busy on
  // the way out, half on the way in. In 15, two drawings go from the same computer to the same other one, so plan C has to wait as well.
  // In part (c) plan B takes longer than before in 30, and as long as before in 30
  var BUSY = [2, 3, 1, 2, 3, 2, 4, 3, 2, 1];
  kind('A2.2.1', {
    id: 'shared', q: 6, land: 3, form: 'Compare', tag: 'who shares a way', keeps: 'a radio channel, a switch, or a cable for every two', list: range(0, 60),
    make: function (r, item) {
      var what = DESKS[(item + Math.floor(item / 5)) % 5], busy = BUSY[item % 10], out = Math.floor(item / 10) % 2 === 0, twin = item % 10 === 1 || item % 10 === 7 || (item % 10 === 6 && item % 20 < 10), longer = Math.floor(item / 2) % 2 === 0, t = r.int(2, 6);
      function load(list, k, d) { return list.filter(function (j) { return j[k] === d; }).length; }
      function largest(list, names) { return most(names.map(function (d) { return Math.max(load(list, 0, d), load(list, 1, d)); })); }
      function twice(list) { return most(list.map(function (j) { return list.filter(function (x) { return x.join() === j.join(); }).length; })); }
      // no drawing shares its way out with one and its way in with another, so the drawings can go in any order, and the last one arrives at the same moment
      function simple(list) { return !list.some(function (j) { return list.some(function (x) { return x[0] === j[0] && x[1] !== j[1]; }) && list.some(function (x) { return x[1] === j[1] && x[0] !== j[0]; }); }); }
      var it = until(function () {
        var n = r.int(5, 7), names = letters(n), all = flat(pairs(names).map(function (p) { return [p, [p[1], p[0]]]; })), k = r.int(Math.max(3, busy + 1), 6), mix = r.shuffle(names), hub = mix[0], list = [], next, now, i;
        if (busy > 1) for (i = 0; i < busy; i += 1) { next = mix[twin && i ? i : i + 1]; list.push(out ? [hub, next] : [next, hub]); }
        function may(j) { var l = list.concat([j]); return simple(l) && twice(l) <= (twin ? 2 : 1); }
        while (list.length < k) {                                      // every other cable carries less than the busiest one
          next = all.filter(function (j) { return may(j) && !list.some(function (x) { return x.join() === j.join(); }) && j.every(function (d, s) { return load(list, s, d) + 1 < busy || (busy === 1 && !load(list, s, d)); }); });   // eslint-disable-line no-loop-func
          if (!next.length) return false;
          list.push(r.pick(next));
        }
        if (!names.every(function (d) { return load(list, 0, d) + load(list, 1, d); }) || !names.some(function (d) { return load(list, 0, d) && load(list, 1, d); })) return false;   // every computer has something to do, and one sends and gets
        next = all.filter(function (j) { now = list.concat([j]); return simple(now) && !list.some(function (x) { return x.join() === j.join(); }) && (largest(now, names) > busy) === longer; });
        if (!next.length) return false;
        next = r.pick(next); list = r.shuffle(list);
        return { names: names, list: list, hub: busy > 1 ? hub : null, more: next, now: largest(list.concat([next]), names) };
      });
      var k = it.list.length, A = 'Plan A: ', B = 'Plan B: ', C = 'Plan C: ', two = twice(it.list), secs = { u: 's' }, NOBODY = 'none', both = most(it.names.map(function (d) { return load(it.list, 0, d) + load(it.list, 1, d); }));
      var ring = {}; it.names.forEach(function (d, i) { var w = (i * 360 / it.names.length - 90) * Math.PI / 180; ring[d] = dot([round(15 * Math.cos(w)), round(15 * Math.sin(w))], d); });
      function plan(cap, links, mid) { var nodes = Object.assign({}, ring); if (mid) nodes.M = { at: [0, 0], kind: mid, size: 0.8 }; return { cap: cap, nodes: nodes, links: links }; }
      function when(way) {                              // from and to, for every drawing: the first free moment, in the order of the table
        var ends = {};
        return it.list.map(function (j) { var need = way === 'A' ? ['all'] : way === 'B' ? ['out' + j[0], 'in' + j[1]] : [j.join()], from = most(need.map(function (x) { return ends[x] || 0; })); need.forEach(function (x) { ends[x] = from + t; }); return from + ' to ' + (from + t); });
      }
      var times = ['A', 'B', 'C'].map(when), stars = it.names.map(function (d) { return [d, 'M']; });
      function carry(d) { var a = load(it.list, 0, d), b = load(it.list, 1, d); return 'the cable of ' + d + ' carries ' + word(Math.max(a, b)) + ' drawings in one direction'; }
      return {
        spec: { computers: it.names, takes: t, jobs: it.list, one: it.more },
        stem: [
          P('In a studio that designs ' + what + ', ' + word(it.names.length) + ' computers send each other drawings. There are three plans for the network:'),
          MAPS([Object.assign(plan('Plan A: one radio channel for all', []), { zones: [{ around: it.names, name: 'one channel' }] }), plan('Plan B: a cable each, to a switch', lines(stars), 'switch'), plan('Plan C: a cable for every two', lines(pairs(it.names)))]),
          P('A drawing takes ' + t + ' seconds on a free way, through the switch as well. On the radio channel there is one drawing at a time, and every computer hears it. A cable carries one drawing at a time in each direction.'),
          P('These ' + word(k) + ' drawings are ready at the same moment:'),
          TABLE(['drawing', 'from', 'to'], it.list.map(function (j, i) { return [String(i + 1), j[0], j[1]]; }))
        ],
        parts: [
          part('After how many seconds has the last drawing arrived?', [
            [num('plan A', k * t, [[t, A + 'how many drawings can be on the one channel at the same moment?'], [k, A + 'that is how many drawings there are. How long does each of them take?'], [busy * t, A + 'do two drawings with other senders and receivers go at the same moment here?'], [2 * k * t, A + 'does a drawing take the channel twice?'], [(k - 1) * t, A + 'when is the last drawing on its way, and when has it arrived?']], secs)],
            [num('plan B', busy * t, [[k * t, B + 'do all the drawings need the same cable?'], [t, B + 'which cable has to carry more than one drawing in the same direction?'], [both * t, B + 'a cable carries one drawing in each direction at the same moment.'], [(busy + 1) * t, B + 'count the drawings that one cable carries in the same direction.'], [(busy - 1) * t, B + 'count the drawings that one cable carries in the same direction.'], [busy, B + 'how long does each drawing take?'], [two * t, B + 'how many cables does one computer have in this plan?']], secs),
              num('plan C', two * t, [[k * t, C + 'which drawings need the same cable?'], [t, C + 'do two drawings go from the same computer to the same other one?'], [busy * t, C + 'how many cables end at one computer in this plan?'], [2 * t, C + 'do two of the drawings need the same cable?'], [two, C + 'how long does each drawing take?']], secs)]
          ], { show: [TABLE(['drawing', 'plan A', 'plan B', 'plan C'], it.list.map(function (j, i) { return [j[0] + ' to ' + j[1]].concat(times.map(function (x) { return x[i]; })); }), 'One order in which they can go, in seconds')] }),
          part('Plan B: whose cable carries the most drawings in one direction? Choose none if no cable carries more than one.', [[
            pick('the cable of', it.names.concat([NOBODY]), it.hub || NOBODY, it.names.map(function (d) { return [d, 'The cable of ' + d + ': how many drawings go out on it, and how many come in?']; }).concat([[NOBODY, 'Is there a computer that sends two drawings, or gets two?']]))
          ]], { why: it.hub ? capital(carry(it.hub)) + ', one after the other, and ' + busy + ' × ' + t + ' = ' + busy * t + ' seconds.' : 'No computer sends two drawings, and none gets two, so all of them go at the same moment.' }),
          part('One more drawing is ready at the same moment, from ' + it.more[0] + ' to ' + it.more[1] + '. After how many seconds has the last of the ' + word(k + 1) + ' arrived in plan B?', [[
            num('plan B, one more', it.now * t, [[busy * t, 'One more: which two cables does the new drawing need, and how many drawings are there in the same direction already?'], [(busy + 1) * t, 'One more: does it need the cable that is busy for the longest time?'], [(k + 1) * t, 'One more: do all the drawings need the same cable?'], [t, 'One more: some of the drawings still have to wait for each other.']], secs)
          ]], { why: 'It needs the cable of ' + it.more[0] + ' on the way out and the cable of ' + it.more[1] + ' on the way in. ' + (longer ? 'One of them now carries ' + word(it.now) + ' drawings in that direction.' : 'Neither of them carries more than ' + word(busy) + ' in that direction, so nothing takes longer.') })
        ]
      };
    }
  });

  // ---------- question 7: sensors in a row ----------
  var ROWS = [
    ['a dyke', 'measure how wet the ground is'], ['a causeway, a road through the sea,', 'measure how high the water stands'],
    ['the embankment of a railway', 'feel whether the ground moves'], ['the retaining wall of a mountain road', 'feel whether the wall leans']
  ];
  // Of the 60, no sensor alone cuts the last one off in 20, one does in 20, and two do in 20. Of the four pairs in part (b), one, two or three still let a message through
  kind('A2.2.1', {
    id: 'row', q: 7, land: 3, form: 'Can or not?', tag: 'which devices are out', keeps: 'sensors in a row that pass messages on by radio', list: range(0, 60),
    make: function (r, item) {
      var where = ROWS[(item + Math.floor(item / 12)) % 4], critical = item % 3, open = 1 + Math.floor(item / 3) % (critical === 2 ? 2 : 3), n = item % 5 === 0 ? 6 : 7, second = Math.floor(item / 3) % 2 === 1, want = n === 7 && second ? [4, 3, 5][critical] : [3, 4, 4][critical];
      var it = until(function () {
        var reach = 10 * r.int(6, 12), at = [0], i, links, far, alone, two, cases;
        for (i = 1; i <= n; i += 1) at.push(at[i - 1] + 5 * r.int(3, Math.floor(reach / 5)));
        if (pairs(at).some(function (p) { return p[1] - p[0] === reach; })) return false;                                                            // no doubt about a sensor that stands just at the edge
        if (range(1, n).filter(function (d) { return at[d + 1] - at[d - 1] > reach; }).length !== critical) return false;                              // the same as alone below, and quicker
        links = pairs(range(0, n + 1)).filter(function (p) { return at[p[1]] - at[p[0]] < reach; });
        far = walk(links, n)[0];
        if (far !== want) return false;
        function gets(off) { return 0 in walk(links, n, [], off); }
        alone = range(1, n).filter(function (d) { return !gets([d]); });
        if (alone.length !== critical) return false;
        two = r.sample(pairs(range(1, n)), 4).map(function (p) { return { off: p, gets: gets(p) }; });
        cases = two.filter(function (c) { return c.gets; }).length;
        if (cases !== open) return false;
        // at least one pair is cut off although neither of the two would do it alone
        if (critical < 2 && !two.some(function (c) { return !c.gets && !c.off.some(function (d) { return has(alone, d); }); })) return false;
        return { at: at, reach: reach, links: links, far: far, alone: alone, two: two };
      });
      function stop(d) { return d === 0 ? 'the base' : 'sensor ' + d; }
      function picture(cap, way) {
        var nodes = { 0: { at: [5.5, 0], kind: 'gateway', size: 0.9, name: 'base', sub: '0 m' } }, links = [];
        range(1, n + 1).forEach(function (d) { nodes[d] = dot([round(16.5 + 10.3 * (d - 1)), 0], d); nodes[d].name = it.at[d] + ' m'; });
        (way || []).forEach(function (d, i) { if (i) links.push({ a: String(d), b: String(way[i - 1]), kind: 'radio', bend: way[i - 1] - d > 1 ? 2.6 + 1.6 * (way[i - 1] - d) : 0 }); });
        return MAPS([{ cap: cap, nodes: nodes, links: links }]);
      }
      var w = walk(it.links, 0), way = [n], here = n, L = 'Links: ', NAMES = range(1, n).map(String);
      while (here) { here = range(0, here).filter(function (d) { return w[d] === w[here] - 1 && it.links.some(function (l) { return same(l, [d, here]); }); })[0]; way.push(here); }   // eslint-disable-line no-loop-func
      function gap(off) {                               // the working sensors on the two sides of a pair that is out
        var up = range(1, n + 1).filter(function (d) { return d > off[0] && !has(off, d); })[0], low = range(0, off[0]).reverse().filter(function (d) { return !has(off, d); })[0];
        return off[1] - off[0] === 1 ? 'how far is it from ' + stop(up) + ' to ' + stop(low) + '?' : 'how far apart are the neighbours of each of them?';
      }
      var right = it.alone.length ? it.alone.map(String) : ['none'];
      var sets = [['none']].concat(NAMES.map(function (x) { return [x]; }), pairs(NAMES)).map(function (s) {
        var bad = s.filter(function (x) { return !has(right, x); });
        return [s, s[0] === 'none' ? 'Take each sensor out in turn: how far apart are its two neighbours?' : bad.length ? 'Sensor ' + bad[0] + ': how far is it from ' + stop(+bad[0] + 1) + ' to ' + stop(+bad[0] - 1) + '?' : 'Sensor ' + s[0] + ' fits. Is there another one?'];
      });
      return {
        spec: { metres: it.at, reach: it.reach, out: it.two.map(function (c) { return c.off; }) },
        stem: [
          P('Sensors along ' + where[0] + ' ' + where[1] + '. Each has a small radio that reaches up to ' + it.reach + ' m, and each also passes on the messages of the others. Sensor ' + n + ' has a message for the base. The drawing is not to scale: under each sensor stands how far it is from the base.'),
          picture('The base and the sensors')
        ],
        parts: [
          part('All sensors work. Over how many links does the message go, at the fewest?', [[
            num('links', it.far, [[n, L + 'does a radio reach only the next sensor?'], [it.far - 1, L + 'count the last one too, the one that ends at the base.'], [it.far + 1, L + 'count the links, and not the sensors. Does each hop go as far as it can?'], [Math.ceil(it.at[n] / it.reach), L + 'does a sensor stand at the end of each hop?'], [n - 1, L + 'does a radio reach only the next sensor?'], [it.far + 2, L + 'does each hop go as far as it can?'], [1, L + 'how far is it from sensor ' + n + ' to the base?']])
          ]], { show: [picture('One way with the fewest links', way)] }),
          part('Now two sensors at a time are out of order. Does a message from sensor ' + n + ' still get to the base?', [0, 2].map(function (i) {
            return it.two.slice(i, i + 2).map(function (c) { var say = 'sensors ' + and(c.off) + ' are out', YN = ['it gets there', 'it does not']; return pick(say, YN, c.gets ? YN[0] : YN[1], [[c.gets ? YN[1] : YN[0], capital(say) + ': ' + gap(c.off)]]); });
          })),
          part('Which of the sensors 1 to ' + (n - 1) + ' cut sensor ' + n + ' off from the base when they fail alone? Type all their numbers, or none.', [[
            setOf('one alone', right, sets)
          ]], { why: it.alone.length ? it.alone.map(function (d) { return 'Without sensor ' + d + ' it is ' + (it.at[d + 1] - it.at[d - 1]) + ' m from ' + stop(d + 1) + ' to ' + stop(d - 1) + '.'; }).join(' ') + ' That is too far.' : 'The two neighbours of each sensor are at most ' + most(range(1, n).map(function (d) { return it.at[d + 1] - it.at[d - 1]; })) + ' m apart, so they reach each other.' })
        ]
      };
    }
  });
});
