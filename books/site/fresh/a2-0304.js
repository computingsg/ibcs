/* The fresh questions of unit A2.3.4, static and dynamic routing. Only the page of this unit loads this script: see "Fresh questions" in site/README.md.
   This unit prints no code. Here, every way through a map is written down, and the cheapest one is taken. tools/fresh/a2_0304.py answers each
   question again with code/six_tables.py, the model that the unit's pages were made from, which works out the whole table of each router. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, seq = K.seq, P = K.P, TABLE = K.TABLE, nf = K.nf, many = K.many, range = K.range;
  K.listings('A2.3.4', {}, {});
  function until(f) { var tries = 0, x; do { x = f(); tries += 1; if (tries > 60000) throw new Error('no question after 60,000 tries'); } while (!x); return x; }
  function setOf(l, a, wrong) { var f = seq(l, a, wrong); f.set = true; return f; }   // a list whose order does not count
  function and(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function has(a, x) { return a.indexOf(x) >= 0; }
  function others(all, x) { return all.filter(function (y) { return y !== x; }); }

  // ---------- maps of routers ----------
  // Where the routers of a map stand, in mm. A map is turned over from left to right and from top to bottom by chance, and its letters are
  // dealt out. None is wider than 65 mm with its circles, so that it does not slide on a small phone
  var ABC = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'], SIX = ABC.slice(0, 6), WIDE = 72, HIGH = 42;
  var STANDS = {
    6: [[[8, 21], [24, 5], [48, 5], [64, 21], [48, 37], [24, 37]], [[8, 5], [36, 5], [64, 5], [8, 37], [36, 37], [64, 37]], [[36, 21], [36, 4], [64, 15], [53, 38], [19, 38], [8, 15]],
      [[36, 4], [20, 20], [52, 20], [8, 38], [36, 38], [64, 38]], [[8, 8], [31, 4], [53, 11], [19, 34], [41, 30], [64, 37]]],
    7: [[[36, 21], [8, 21], [22, 4], [50, 4], [64, 21], [50, 38], [22, 38]], [[8, 14], [26, 4], [45, 4], [64, 13], [55, 35], [35, 24], [16, 37]], [[8, 5], [36, 5], [64, 5], [21, 21], [51, 21], [36, 37], [8, 37]]],
    8: [[[8, 5], [36, 5], [64, 5], [21, 21], [51, 21], [8, 37], [36, 37], [64, 37]], [[8, 12], [26, 4], [46, 4], [64, 12], [8, 32], [26, 38], [46, 38], [64, 32]], [[8, 22], [20, 5], [40, 4], [60, 9], [64, 30], [46, 38], [25, 37], [36, 20]]]
  };
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1]; }
  function less(a, b) { return [a[0] - b[0], a[1] - b[1]]; }
  function away(p, a, b) {                            // how far a point is from the line between two others
    var ab = less(b, a), t = Math.max(0, Math.min(1, dot(less(p, a), ab) / dot(ab, ab))), d = less(p, [a[0] + t * ab[0], a[1] + t * ab[1]]);
    return Math.sqrt(dot(d, d));
  }
  function turn(a, b, c) { var u = less(b, a), v = less(c, a); return u[0] * v[1] - u[1] * v[0]; }
  function cross(a, b, c, d) { return turn(a, b, c) * turn(a, b, d) < 0 && turn(c, d, a) * turn(c, d, b) < 0; }
  function middle(a, b) { return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; }
  // What a map may look like, worked out once for each way to stand: the pairs of places that a link may join (near enough to each other, and no third
  // place beside the line), and which two of them cannot be there together, because they cross or because the number on one would lie on the other
  var PLANS = {};
  function plan(n, stand) {
    var key = n + '/' + stand, S = STANDS[n][stand], two = [];
    if (PLANS[key]) return PLANS[key];
    S.forEach(function (a, i) { S.forEach(function (b, j) { var d = less(b, a); if (i < j && dot(d, d) <= 2400 && S.every(function (c, k) { return k === i || k === j || away(c, a, b) > 7; })) two.push([i, j]); }); });
    return (PLANS[key] = { S: S, two: two, clash: two.map(function (p) { return two.map(function (q) {
      var a = S[p[0]], b = S[p[1]], c = S[q[0]], d = S[q[1]];
      return p !== q && (cross(a, b, c, d) || away(middle(a, b), c, d) < 3.4 || away(middle(c, d), a, b) < 3.4);
    }); }) });
  }
  // a map of n routers with a number of links. Every router has two links at least
  function build(r, n, links, stand) {
    var at = plan(n, stand % STANDS[n].length), S = at.S, L = [], count = S.map(function () { return 0; }), names = r.shuffle(ABC.slice(0, n)), fx = r.bool(), fy = r.bool(), where = {};
    r.shuffle(range(0, at.two.length)).forEach(function (i) {
      if (L.length === links || L.some(function (j) { return at.clash[i][j]; })) return;
      L.push(i); count[at.two[i][0]] += 1; count[at.two[i][1]] += 1;
    });
    if (L.length < links || Math.min.apply(null, count) < 2) return null;
    S.forEach(function (s, i) { where[names[i]] = [fx ? WIDE - s[0] : s[0], fy ? HIGH - s[1] : s[1]]; });
    return { at: where, links: L.map(function (i) { return [names[at.two[i][0]], names[at.two[i][1]]].sort().concat([r.int(1, 9)]); }).sort() };
  }
  function named(l) { return l[0] + l[1]; }          // AB is the link between A and B
  // the picture. more: { cut: a link that is cut, on: links with a thick line, bare: without the costs }
  function map(M, cap, more) {
    var nodes = {};
    more = more || {};
    Object.keys(M.at).sort().forEach(function (k) { nodes[k] = { at: M.at[k], 'in': k }; });
    return { t: 'network', items: [{ p: 'net', cap: cap, nodes: nodes, links: M.links.map(function (l) {
      var x = { a: l[0], b: l[1] };
      if (!more.bare) x.say = String(l[2]);
      if (more.cut === named(l)) { x.cut = more.bare ? 0.5 : 0.25; }
      if (has(more.on || [], named(l))) x.on = true;
      return x;
    }) }] };
  }
  function without(links, name) { return links.filter(function (l) { return named(l) !== name; }); }
  function joins(way) { return way.slice(1).map(function (x, i) { return [way[i], x].sort().join(''); }); }   // the links of a way
  // every way from one router to another that visits no router twice: [{ way: ['C', 'A', 'B'], costs: [2, 5], cost: 7 }], the cheapest one first
  function ways(links, from, to) {
    var out = [];
    (function go(way, costs) {
      var here = way[way.length - 1];
      if (here === to) { out.push({ way: way, costs: costs, cost: costs.reduce(function (a, b) { return a + b; }, 0) }); return; }
      links.forEach(function (l) { var next = l[0] === here ? l[1] : l[1] === here ? l[0] : ''; if (next && !has(way, next)) go(way.concat([next]), costs.concat([l[2]])); });
    })([from], []);
    return out.sort(function (a, b) { return a.cost - b.cost || a.way.length - b.way.length; });
  }
  // the routing table of a router: { B: the cheapest way to B, ... }. Nothing, if a router cannot be reached or if two ways are equally cheap
  function table(links, me, all) {
    var near = {}, T = {}, second = {};
    all.forEach(function (x) { near[x] = []; });
    links.forEach(function (l) { near[l[0]].push([l[1], l[2]]); near[l[1]].push([l[0], l[2]]); });
    (function go(way, costs, cost) {
      near[way[way.length - 1]].forEach(function (n) {
        if (has(way, n[0])) return;
        var x = { way: way.concat([n[0]]), costs: costs.concat([n[1]]), cost: cost + n[1] }, old = T[n[0]];
        if (!old || x.cost < old.cost) { second[n[0]] = old ? old.cost : Infinity; T[n[0]] = x; } else second[n[0]] = Math.min(second[n[0]], x.cost);
        go(x.way, x.costs, x.cost);
      });
    })([me], [], 0);
    return others(all, me).every(function (to) { return T[to] && second[to] > T[to].cost; }) ? T : null;
  }
  function hop(w) { return w.way[1]; }
  function adds(w) { return w.costs.length > 1 ? w.costs.join(' + ') + ' = ' + w.cost : String(w.cost); }
  function linked(links, a, b) { return links.filter(function (l) { return named(l) === [a, b].sort().join(''); })[0] || null; }
  var COST = 'The number on a link is its **cost**: the faster the link, the lower the cost.';

  // ---------- question 1: three lines of a table, and the way of a packet ----------
  var HIDES = ['Six bird hides in a marsh have a router each, A to F.', 'Six mussel farms in a bay have a router each, A to F.', 'Six signal boxes of a mountain railway have a router each, A to F.', 'Six monasteries in the hills have a router each, A to F.'];
  // Of the 60: in half of them one of the three lines is for a neighbour that is reached faster by way of others, in half of them two are.
  // And in half of them one of the ways in the table has three links or more
  kind('A2.3.4', {
    id: 'table', q: 1, land: 1, form: 'Trace', tag: 'whose list it is', keeps: 'a map with costs, and the rule of the lowest cost', list: range(0, 60),
    make: function (r, item) {
      var round = 1 + item % 2, far = Math.floor(item / 2) % 2 === 0;
      var q = until(function () {
        var M = build(r, 6, r.int(8, 9), item % 5), me = r.pick(SIX), rest = others(SIX, me);
        if (!M || rest.filter(function (x) { return !linked(M.links, me, x); }).length < 3 - round) return null;
        var T = table(M.links, me, SIX);
        if (!T) return null;
        var beside = rest.filter(function (x) { return linked(M.links, me, x); }), detour = beside.filter(function (x) { return T[x].way.length > 2; }), apart = rest.filter(function (x) { return !has(beside, x); });
        if (detour.length < round || apart.length < 3 - round) return null;
        var ask = r.sample(detour, round).concat(r.sample(apart, 3 - round)).sort(), hops = ask.map(function (x) { return hop(T[x]); });
        if (hops[0] === hops[1] && hops[1] === hops[2]) return null;
        if (ask.some(function (x) { return T[x].way.length > 3; }) !== far) return null;
        // a packet that starts somewhere else, and its cheapest way has three links or more
        var W = null;
        r.shuffle(rest).some(function (from) { return r.shuffle(others(rest, from)).some(function (to) { var w = ways(M.links, from, to); W = w[0].way.length > 3 && w[1].cost > w[0].cost ? w : null; return !!W; }); });
        return W && { M: M, me: me, T: T, ask: ask, given: rest.filter(function (x) { return !has(ask, x); }), from: W[0].way[0], to: W[0].way[W[0].way.length - 1], W: W };
      });
      var L = q.M.links, me = q.me;
      function line(to) {
        var A = 'To ' + to + ': ', all = ways(L, me, to), right = q.T[to], straight = linked(L, me, to);
        return [
          pick('to ' + to + ': next hop', others(SIX, me), hop(right), others(SIX, me).map(function (x) {
            var by = all.filter(function (w) { return hop(w) === x; })[0];
            return [x, A + (!linked(L, me, x) ? 'is there a link between ' + me + ' and ' + x + '?' : x === to ? 'the straight link costs ' + straight[2] + '. Is there a cheaper way?' : by ? 'by way of ' + x + ', the cheapest way costs ' + by.cost + '. Is there a cheaper one?' : 'does a packet get from ' + x + ' to ' + to + ' without coming back to ' + me + '?')];
          })),
          num('to ' + to + ': cost', right.cost, [
            straight && [straight[2], A + 'that is the straight link. Is there a cheaper way?'],
            right.costs.length > 1 && [right.cost - right.costs[0], A + 'the first link has a cost, too.'],
            right.costs.length > 1 && [right.cost - right.costs[right.costs.length - 1], A + 'the last link has a cost, too.'],
            all[1] && [all[1].cost, A + 'is there a cheaper way?'], all[2] && [all[2].cost, A + 'is there a cheaper way?'],
            [right.costs.length, A + 'that is the number of links. Add up their costs.']
          ])
        ];
      }
      var go = q.W[0], short = q.W.slice().sort(function (a, b) { return a.way.length - b.way.length || a.cost - b.cost; })[0];
      function row(to) { return [to, hop(q.T[to]), String(q.T[to].cost)]; }
      return {
        spec: { links: L, me: me, ask: q.ask, from: q.from, to: q.to },
        stem: [P(HIDES[(item + Math.floor(item / 4)) % 4] + ' ' + COST + ' A packet always takes the way with the lowest cost in all.'), map(q.M, 'The links and their costs'), P('This is the routing table of router **' + me + '**. Three of its five lines are missing.'), TABLE(['destination', 'next hop', 'cost'], q.given.map(row))],
        parts: [
          part('Work out the three lines that are missing.', q.ask.map(line), { show: [TABLE(['destination', 'next hop', 'cost', 'the whole way'], others(SIX, me).map(function (to) { return row(to).concat([q.T[to].way.join(', ') + ': ' + adds(q.T[to])]); }), 'The table of router ' + me)] }),
          part('A packet goes from router ' + q.from + ' to router ' + q.to + '. Type the letters of all routers on its way in order, with ' + q.from + ' and ' + q.to + '.', [[seq('its way from ' + q.from + ' to ' + q.to, go.way, [
            [go.way.slice(1), 'Where does the packet start?'], [go.way.slice(0, -1), 'Where does the packet arrive?'], [go.way.slice().reverse(), 'In which direction does it go?'],
            [short.way, 'That way costs ' + short.cost + '. Is there a cheaper one?'], [q.W[1].way, 'That way costs ' + q.W[1].cost + '. Is there a cheaper one?'], q.W[2] && [q.W[2].way, 'That way costs ' + q.W[2].cost + '. Is there a cheaper one?']
          ])]], { why: 'It costs ' + adds(go) + '. The next best way is ' + q.W[1].way.join(', ') + ', and it costs ' + adds(q.W[1]) + '.', show: [map(q.M, 'The way of the packet', { on: joins(go.way) })] })
        ]
      };
    }
  });

  // ---------- question 2: two versions of one table, by hops and by costs ----------
  var SPRINGS = ['Six hot springs in a valley have a router each, A to F.', 'Six launch sites for paragliders have a router each, A to F.', 'Six smokehouses on a coast have a router each, A to F.', 'Six tree nurseries in a plain have a router each, A to F.'];
  // Of the 60: in 20 of them one line of the table changes, in 20 two and in 20 three
  kind('A2.3.4', {
    id: 'hops', q: 2, land: 1, form: 'Compare', tag: 'what counts', keeps: 'a map with costs, and one table in two versions', list: range(0, 60),
    make: function (r, item) {
      var want = 1 + item % 3;
      var q = until(function () {
        var M = build(r, 6, r.int(8, 9), item % 5), me = r.pick(SIX), T = M && table(M.links, me, SIX);
        if (!T) return null;
        var rest = others(SIX, me), by = {}, fair = rest.every(function (to) {     // by hops: one next hop for each destination
          var w = ways(M.links, me, to).sort(function (a, b) { return a.way.length - b.way.length || a.cost - b.cost; }), few = w.filter(function (x) { return x.way.length === w[0].way.length; });
          by[to] = few; return few.every(function (x) { return hop(x) === hop(few[0]); });
        });
        if (!fair) return null;
        var change = rest.filter(function (to) { return hop(by[to][0]) !== hop(T[to]); });
        if (change.length !== want || change.some(function (to) { return hop(by[to][0]) !== hop(by[change[0]][0]); })) return null;
        // the packet: one of the lines that change, with one single way of fewest hops, and not straight to a neighbour if there is another one
        var to = change.filter(function (x) { return by[x].length === 1; }).sort(function (a, b) { return by[b][0].way.length - by[a][0].way.length || (a < b ? -1 : 1); })[0];
        return to && by[to][0].cost - T[to].cost >= 2 && { M: M, me: me, T: T, by: by, change: change, to: to };
      });
      var L = q.M.links, me = q.me, rest = others(SIX, me), few = q.by[q.to][0], cheap = q.T[q.to], saved = few.cost - cheap.cost, now = hop(few), all = ways(L, me, q.to);
      function line(to) { return [to, hop(q.T[to]), hop(q.by[to][0])]; }
      function wrong(w, V, says) { return w && [w.way, V + says(w)]; }
      return {
        spec: { links: L, me: me, to: q.to },
        stem: [P(SPRINGS[item % 4] + ' ' + COST), map(q.M, 'The links and their costs'), P('The routers can work out their tables in two ways. **Version 1** takes the way with the fewest hops, and every link is one hop. **Version 2** takes the way with the lowest cost in all. A packet goes from router ' + me + ' to router ' + q.to + '. Type the letters of the routers on its way in order, with ' + me + ' and ' + q.to + '.')],
        parts: [
          part('By Version 1:', [[
            seq('the way with the fewest hops', few.way, [[cheap.way, 'The way: how many hops does that one have?'], [few.way.slice(1), 'The way: where does the packet start?']].concat(all.slice(1, 5).map(function (w) { return wrong(w, 'The way: ', function () { return 'is there one with fewer hops?'; }); }))),
            num('its cost', few.cost, [[few.costs.length, 'The cost: that is the number of hops. What do the links on this way cost?'], [cheap.cost, 'The cost: is that not the cost of another way?'], few.costs.length > 1 && [few.cost - few.costs[few.costs.length - 1], 'The cost: the last link has a cost, too.'], few.costs.length > 1 && [few.cost - few.costs[0], 'The cost: the first link has a cost, too.']])
          ]], { why: few.way.join(', ') + ': ' + (few.costs.length > 1 ? adds(few) : 'one link, and it costs ' + few.cost) + '.' }),
          part('By Version 2:', [[
            seq('the way with the lowest cost', cheap.way, [[few.way, 'The way: that is the one with the fewest hops. Is there a cheaper one?'], [cheap.way.slice(1), 'The way: where does the packet start?']].concat(all.slice(1, 5).map(function (w) { return wrong(w, 'The way: ', function (x) { return 'that one costs ' + x.cost + '. Is there a cheaper one?'; }); }))),
            num('its cost is lower by', saved, [[cheap.cost, 'Lower by: that is the whole cost of this way. How much is saved?'], [few.cost, 'Lower by: that is the whole cost of the other way. How much is saved?'], [Math.abs(cheap.costs.length - few.costs.length), 'Lower by: that is how many hops more it has. Compare the costs.']])
          ]], { why: cheap.way.join(', ') + ': ' + adds(cheap) + ', and ' + few.cost + ' \u2212 ' + cheap.cost + ' = ' + saved + '.' }),
          part('Router ' + me + ' has worked with Version 2 until now, and changes to Version 1. What changes in its table?', [
            [setOf('the destinations that get another next hop', q.change, [[rest, 'Is that so for every line? Compare the first link of both ways, for one destination after the other.'], [[q.to], 'Is that the only one? Compare the first link of both ways for the other four, too.']]
              .concat(q.change.length > 1 ? q.change.map(function (x) { return [others(q.change, x), 'Is that all of them? Compare the first link of both ways, for one destination after the other.']; }) : [])
              .concat(others(rest, q.to).filter(function (x) { return !has(q.change, x); }).map(function (x) { return [q.change.concat([x]), 'To ' + x + ': is the first link not the same in both versions?']; })))],
            [pick('their new next hop', rest, now, rest.map(function (x) { return [x, 'The next hop: ' + (!linked(L, me, x) ? 'is there a link between ' + me + ' and ' + x + '?' : x === hop(cheap) ? 'that is where the way of Version 2 goes first.' : 'look at the way of Version 1. Where does it go first?')]; }))]
          ], { show: [TABLE(['destination', 'next hop, Version 2', 'next hop, Version 1'], rest.map(line), 'The table of router ' + me)] })
        ]
      };
    }
  });

  // ---------- question 3: from the new lines of a table back to the link that is cut ----------
  var STAGES = ['Six stages of an open-air festival have a router each, A to F.', 'Six posts of the stewards at a racing circuit have a router each, A to F.', 'Six sugar houses in a maple forest have a router each, A to F.', 'Six geysers in a park have a router each, A to F, for the gauges beside them.'];
  // How many lines are new after the first night and after the second one. And the map has 7, 8 or 9 links, so 2, 3 or 4 of them may be cut without a new line
  var NEW = [[1, 2], [2, 1], [1, 3], [3, 1], [2, 3]];
  kind('A2.3.4', {
    id: 'cut', q: 3, land: 1, form: 'Gostan', tag: 'backwards', keeps: 'a map with costs, and one link that is cut', list: range(0, 60),
    make: function (r, item) {
      var size = NEW[item % 5], many9 = 7 + Math.floor(item / 5) % 3;
      var q = until(function () {
        var M = build(r, 6, many9, Math.floor(item / 15) + item), me = r.pick(SIX), T = M && table(M.links, me, SIX), used = {};
        if (!T) return null;
        others(SIX, me).forEach(function (to) { joins(T[to].way).forEach(function (n) { (used[n] = used[n] || []).push(to); }); });
        function night(n) { var c = r.shuffle(Object.keys(used).sort()).filter(function (x) { return used[x].length === n; })[0], t = c && table(without(M.links, c), me, SIX); return t && { cut: c, T: t }; }
        var one = night(size[0]), two = one && night(size[1]);
        return two && { M: M, me: me, T: T, used: used, nights: [one, two] };
      });
      var L = q.M.links, me = q.me, rest = others(SIX, me), all = L.map(named), free = all.filter(function (n) { return !q.used[n]; }), tree = all.filter(function (n) { return !!q.used[n]; });
      function cell(w) { return hop(w) + ', ' + w.cost; }
      function which(i) {
        var c = q.nights[i].cut, N = ['First night: ', 'Second night: '][i];
        return pick('the link that is cut', all, c, all.map(function (n) {
          if (!q.used[n]) return [n, N + 'which line used that link before?'];
          var more = q.used[n].filter(function (to) { return !has(q.used[c], to); })[0], less1 = q.used[c].filter(function (to) { return !has(q.used[n], to); })[0];
          return [n, N + (more ? 'packets to ' + more + ' used that link, too. Is the line for ' + more + ' new?' : 'the line for ' + less1 + ' is new as well. Did it use that link?')];
        }));
      }
      function why(i) {
        var c = q.nights[i].cut, u = q.used[c], old = rest.filter(function (to) { return !has(u, to); });
        return 'Before, only the ' + (u.length === 1 ? 'way' : 'ways') + ' to ' + and(u) + ' used the link ' + c + '. The ' + (old.length === 1 ? 'line' : 'lines') + ' for ' + and(old) + ' ' + (old.length === 1 ? 'is' : 'are') + ' as before.';
      }
      return {
        spec: { links: L, me: me, nights: q.nights.map(function (n) { return rest.map(function (to) { return [to, hop(n.T[to]), n.T[to].cost]; }); }) },
        stem: [
          P(STAGES[item % 4] + ' ' + COST + ' A link has the letters of its two ends as a name, in the order of the alphabet: XY is the link between X and Y.'), map(q.M, 'The links and their costs'),
          P('On each of three nights, one link is cut, and it is mended again the next day. The routers use dynamic routing, so their tables change by themselves. This is the table of router **' + me + '**. Each entry is the next hop and the cost of the whole way. New entries are bold.'),
          TABLE(['destination', 'before', 'first night', 'second night'], rest.map(function (to) { return [to, cell(q.T[to])].concat(q.nights.map(function (n) { var a = cell(n.T[to]); return a === cell(q.T[to]) ? a : '**' + a + '**'; })); }))
        ],
        parts: [
          part('Which link is cut on the first night?', [[which(0)]], { why: why(0) }),
          part('And on the second night?', [[which(1)]], { why: why(1) }),
          part('On the third night, no entry of this table is new.', [
            [num('links that it can have been', free.length, [[5, 'How many: five links are in use, one for each line. How many are not?'], [all.length, 'How many: would no line change, whichever link is cut?'], [free.length - 1, 'How many: follow all five ways on the map. Which links does none of them use?'], [free.length + 1, 'How many: follow all five ways on the map. Which links does none of them use?'], [0, 'How many: follow all five ways on the map. Is there a link that none of them uses?'], [all.length - 2, 'How many: follow all five ways on the map. Which links does none of them use?']])],
            [setOf('their names', free, [[tree, 'Their names: those are the links that the table uses.']].concat(free.length > 1 ? free.map(function (n) { return [others(free, n), 'Their names: is that all of them?']; }) : []).concat(tree.map(function (n) { return [free.concat([n]), 'Their names: which line uses ' + n + '?']; })))]
          ], { why: 'The five ways of router ' + me + ' use ' + and(tree) + '. ' + (free.length === 1 ? 'The other link' : 'The other ' + ['', '', 'two', 'three', 'four'][free.length]) + ' can be cut, and nothing changes for ' + me + '.', show: [map(q.M, 'The five links that the table uses', { on: tree })] })
        ]
      };
    }
  });

  // ---------- question 4: a packet between old and new tables ----------
  var CLUBS = ['Six surf clubs on a long beach have a router each, A to F.', 'Six suspension bridges over a gorge have a router each, A to F, for their lamps.', 'Six toll gates of a motorway have a router each, A to F.', 'Six weirs on a river have a router each, A to F.'];
  var NONE = 'no router';
  // Of the 60: in 30 the packet goes to and fro between two routers (in 15 it starts at one of the two), in 15 it is lost, and in 15 it arrives.
  // A circle through three routers cannot be made of old and new tables: a way costs as much in one direction as in the other
  var JOURNEY = ['in', 'out', 'lost', 'there'];
  // the routers that get a packet, one after the other, when each of them looks into its own table. next: { B: the next hop for this destination, ... }
  function walk(next, cut, from, to) {
    var way = [from], here = from;
    while (way.length < 16) {
      if (here === to) return { way: way, end: 0 };
      if ([here, next[here]].sort().join('') === cut) return { way: way, end: 2 };
      here = next[here]; way.push(here);
    }
    return { way: way, end: 1 };
  }
  kind('A2.3.4', {
    id: 'old', q: 4, land: 2, form: 'Sabo', tag: 'who knows of the change', keeps: 'a map with a link that is cut', bug: true, list: range(0, 60),
    make: function (r, item) {
      var want = JOURNEY[item % 4];
      var q = until(function () {
        var M = build(r, 6, r.int(7, 8), Math.floor(item / 20) + item), to = r.pick(SIX), rest = others(SIX, to), was = {}, now = {};
        if (!M) return null;
        function best(links, x) { var w = ways(links, x, to); return w.length && (w.length < 2 || w[1].cost > w[0].cost) ? w[0] : null; }
        if (!rest.every(function (x) { return !!(was[x] = best(M.links, x)); })) return null;
        var cut = r.pick(joins(was[r.pick(rest)].way)), left = without(M.links, cut);
        if (!rest.every(function (x) { return !!(now[x] = best(left, x)); })) return null;
        // who knows of it: both ends, or only one of them if the packet is to get lost, and then one or two others, each told by a neighbour that knows
        var ends = cut.split(''), lost = want === 'lost', heard = lost ? [r.pick(ends)] : ends.slice(), told = r.int(lost ? 1 : 0, 2);
        range(0, told).forEach(function () {
          var beside = rest.filter(function (x) { return !has(heard, x) && !has(ends, x) && heard.some(function (y) { return !!linked(left, x, y); }); });
          if (beside.length) heard.push(r.pick(beside));
        });
        var knows = others(heard, to).sort();
        if (knows.length < 1 || knows.length > 3) return null;
        function next(more) { var n = {}; rest.forEach(function (x) { n[x] = hop((has(knows, x) || x === more ? now : was)[x]); }); return n; }
        var from = r.pick(rest), W = walk(next(), cut, from, to), cures = others(rest, '').filter(function (x) { return !has(knows, x) && walk(next(x), cut, from, to).end === 0; });
        if (want === 'there' ? W.end !== 0 || W.way.length < 3 || W.way.length > 5 || !W.way.slice(0, -1).some(function (x) { return !has(knows, x); }) || W.way.join() === was[from].way.join() : lost ? W.end !== 2 || W.way.length < 2 || W.way.length > 4 : W.end !== 1 || W.way[14] !== W.way[12] || (W.way[2] === from) !== (want === 'in')) return null;
        if (want !== 'there' && cures.length !== 1) return null;
        return { M: M, to: to, rest: rest, was: was, now: now, cut: cut, knows: knows, from: from, W: W, next: next(), cure: want === 'there' ? '' : cures[0], after: want === 'there' ? null : walk(next(cures[0]), cut, from, to).way };
      });
      var life = q.W.end === 1 ? r.int(6, 11) : r.int(7, 11), got = q.W.way.slice(1), four = got.slice(0, 4), A = q.from, D = q.to, circle = q.W.end === 1;
      var gone = circle ? q.W.way[life] : NONE, cutEnds = q.cut.split(''), ENDS = ['it arrives at ' + D, 'it goes to and fro', 'it gets lost'];
      return {
        spec: { links: q.M.links, cut: cutEnds, to: D, from: A, knows: q.knows, life: life },
        stem: [
          P(CLUBS[(item + Math.floor(item / 4)) % 4] + ' ' + COST + ' The link between ' + cutEnds[0] + ' and ' + cutEnds[1] + ' has just been cut. Some routers know of it already and use a new table. The others still use the old one, because they have not noticed it, or because nobody has told them yet.'),
          map(q.M, 'The links and their costs, with the cut', { cut: q.cut }),
          TABLE(['router', 'its table', 'next hop for ' + D], q.rest.map(function (x) { return [x, has(q.knows, x) ? 'new' : 'old', q.next[x]]; })),
          P('A packet for router ' + D + ' starts at router **' + A + '**. Each router looks only into its own table, and a packet that is sent over the cut link gets lost.')
        ],
        parts: [
          part('Which routers get the packet next? Type their letters in order, but not more than four.', [[seq('after ' + A, four, [
            [[A].concat(four).slice(0, 4), 'Router ' + A + ' has it already. To whom does its table send it?'], [[A].concat(four), 'Router ' + A + ' has it already. To whom does its table send it?'],
            circle && [four.slice(0, 2), 'And then? Look into the table of the router that has the packet now.'], circle && [four.slice(0, 3), 'And then? Look into the table of the router that has the packet now.'],
            [q.was[A].way.slice(1), 'That is the way from before the cut. What does each table say now?'], [q.now[A].way.slice(1), 'That is the way with a new table in every router. Which of them have one?'],
            q.W.end === 2 && [four.concat([others(cutEnds, four[four.length - 1])[0]]), 'Which link does the last step use?'], four.length > 1 && [four.slice(0, 1), 'And then? Look into the table of the router that has the packet now.']
          ])]]),
          part('What happens to the packet in the end?', [[pick('in the end', ENDS, ENDS[q.W.end], [[ENDS[0], 'Does router ' + D + ' ever get it? Follow the tables, one step after the other.'], [ENDS[1], 'Does any router get it a second time?'], [ENDS[2], 'Does any router on its way send it over the cut link?']])]]),
          part('The packet starts with a **time to live** of ' + life + '. Each router that gets it from another one takes 1 away, and throws the packet away when nothing is left. Which router throws it away?', [[pick('the router', SIX.concat([NONE]), gone, SIX.map(function (x) {
            return [x, !circle ? 'How many routers get the packet before its journey ends?' : !has(q.W.way, x) ? 'Does the packet ever come to router ' + x + '?' : 'Count on: the first router that gets it leaves ' + (life - 1) + ', and the next one leaves ' + (life - 2) + '.'];
          }).concat([[NONE, 'Does this journey end by itself?']]))]], { why: circle ? 'The routers that get it, in order: ' + got.slice(0, life).join(', ') + '. The ' + ['', '', '', '', '', '', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh'][life] + ' one throws it away.' : 'Only ' + many(got.length, 'router gets', 'routers get') + ' it, so ' + (life - got.length) + ' of the ' + life + ' are left.' }),
          part('One more router hears the news now and gets its new table. Which one must it be, so that this packet arrives? (If it arrives already, choose “no router”.)', [[pick('the router', q.rest.concat([NONE]), q.cure || NONE, q.rest.map(function (x) {
            return [x, has(q.knows, x) ? 'Router ' + x + ' has the new table already.' : circle || q.W.end === 2 ? !has(q.W.way, x) ? 'Does this packet come to router ' + x + '?' : 'Where does router ' + x + ' send the packet with its new table, and who sends it on from there?' : 'Is there anything to mend for this packet?'];
          }).concat([[NONE, 'Look at part (b) again.']]))]], { why: q.cure ? 'With its new table, router ' + q.cure + ' sends the packet to ' + hop(q.now[q.cure]) + '. Its way is then ' + q.after.join(', ') + '.' : 'Its way is ' + q.W.way.join(', ') + '. The old tables on this way still point in a good direction.' })
        ]
      };
    }
  });

  // ---------- question 5: the news of a cut goes from router to router ----------
  var DECKS = ['platforms of a treetop walk', 'oases in a desert', 'cabins on a fjord'], COUNT = { 6: 'Six', 7: 'Seven', 8: 'Eight' };
  // [rounds until every router knows, routers, links, seconds between two rounds, and later]. Of the 60: in 10 all know after 1 round, in 20 after 2, in 20 after 3, in 10 after 4.
  // After 1 round, one of the four routers in (a) stands at the cut link, so that not all four answers are the same
  var TELLS = [[2, 7, 9, 30, 10], [3, 8, 9, 20, 60], [2, 8, 10, 60, 20], [3, 7, 8, 30, 90], [1, 6, 8, 90, 30], [4, 8, 9, 30, 15], [2, 7, 8, 20, 10], [3, 8, 10, 60, 30], [2, 6, 7, 30, 60], [3, 7, 8, 20, 5], [1, 7, 10, 60, 120], [4, 8, 9, 20, 40]];
  // after how many rounds each router knows of the cut: both ends at once, and then each of them from a neighbour
  function rounds(links, ends) {
    var when = {}, line = ends.slice(), x;
    ends.forEach(function (e) { when[e] = 0; });
    while (line.length) { x = line.shift(); links.forEach(function (l) { var y = l[0] === x ? l[1] : l[1] === x ? l[0] : ''; if (y && when[y] == null) { when[y] = when[x] + 1; line.push(y); } }); }
    return when;
  }
  kind('A2.3.4', {
    id: 'news', q: 5, land: 2, form: 'Predict', tag: 'how fast news travels', keeps: 'a map with a link that is cut', list: range(0, 60),
    make: function (r, item) {
      var t = TELLS[item % 12], n = t[1], every = t[3], later = t[4], all = ABC.slice(0, n);
      var q = until(function () {
        var M = build(r, n, t[2], Math.floor(item / 12) + item);
        if (!M) return null;
        var cut = named(r.pick(M.links)), left = without(M.links, cut), when = rounds(left, cut.split('')), last = 0;
        if (Object.keys(when).length < n) return null;
        all.forEach(function (x) { last = Math.max(last, when[x]); });
        if (last !== t[0]) return null;
        var rest = all.filter(function (x) { return !has(cut, x); }), late = r.pick(rest.filter(function (x) { return when[x] === last; })), own = last === 1 ? [r.pick(cut.split(''))] : [], ask = r.sample(others(rest, late), 3 - own.length).concat([late], own).sort();
        return ask.some(function (x) { return when[x] !== last; }) && { M: M, cut: cut, left: left, when: when, last: last, ask: ask };
      });
      var ends = q.cut.split(''), ways2 = q.left.length, round = 2 * ways2, hour = round * 3600 / every;
      function after(x) {
        var w = q.when[x], R = 'Router ' + x + ': ';
        return num('router ' + x + ': seconds', w * every, !w ? [[every, R + 'it stands at the cut link. Does it wait for a message?'], [2 * every, R + 'it stands at the cut link. Does it wait for a message?']] : [[0, R + 'does it stand at the cut link?'], [w, R + 'that is the number of rounds. How many seconds are they?'], [(w - 1) * every, R + 'since when do its neighbours know?'], [(w + 1) * every, R + 'which of its neighbours knows first, and when?'], [(w + 2) * every, R + 'which of its neighbours knows first, and when?']]);
      }
      function bar(x) { return { name: x, bars: [{ from: q.when[x] * every, to: (q.last + 1) * every, say: 'knows' }] }; }
      return {
        spec: { links: q.M.links.map(function (l) { return l.slice(0, 2); }), cut: ends, ask: q.ask, every: every, later: later },
        stem: [
          P(COUNT[n] + ' ' + DECKS[(item + Math.floor(item / 12)) % 3] + ' have a router each, A to ' + all[n - 1] + '. The link between ' + ends[0] + ' and ' + ends[1] + ' breaks, and the two routers at its ends notice it at once.'), map(q.M, 'The links', { cut: q.cut, bare: true }),
          P('Every **' + every + ' seconds**, all routers tell their neighbours at the same moment what they know. The first time is ' + every + ' seconds after the break.')
        ],
        parts: [
          part('How many seconds after the break does each of these routers know of it?', [q.ask.slice(0, 2).map(after), q.ask.slice(2).map(after)], { show: [{ t: 'network', items: [{ p: 'minutes', cap: 'Who knows of the break, and since when', from: 0, to: (q.last + 1) * every, unit: 'seconds', u: Math.min(14, 50 / (q.last + 1)) / every, head: 12, row: 5.8, scale: range(0, q.last + 2).map(function (i) { return [i * every, String(i * every)]; }), rows: all.map(bar) }] }] }),
          part('After how many seconds do all routers know of it? This is the **convergence**.', [[num('seconds', q.last * every, [[(q.last - 1) * every, 'Which router is the last to hear of it?'], [(q.last + 1) * every, 'Which router is the last to hear of it, and when?'], [n * every, 'Do they hear of it one after the other, or some at the same time?'], [q.last, 'That is the number of rounds. How many seconds are they?']])]]),
          part('The messages go over every link that still works, in both directions, and also when nothing is new. How many messages are that in an hour?', [[num('messages', hour, [[2 * q.M.links.length * 3600 / every, 'Does the link that is cut carry messages?'], [hour / 2, 'How many messages go over one link in each round?'], [q.M.links.length * 3600 / every, 'How many messages go over one link in each round, and how many links still work?'], [round, 'That is one round. How many rounds are there in an hour?'], [round * 60, 'How many seconds lie between two rounds?'], [round * every, 'How many rounds are there in an hour? An hour has 3,600 seconds.'], [round * 60 / every, 'That is a minute. How many are there in an hour?']])]], { why: 'There are 3,600 \u00f7 ' + every + ' = ' + nf(3600 / every) + ' rounds in an hour, and ' + ways2 + ' links \u00d7 2 directions \u00d7 ' + nf(3600 / every) + ' rounds = ' + nf(hour) + '.' }),
          part('Somebody changes the time between two rounds to ' + later + ' seconds. What do (b) and (c) give now?', [[
            num('seconds until all routers know', q.last * later, [[q.last * every, 'The seconds: that is as before. How long does a round take now?'], [q.last * every * every / later, 'The seconds: does the news travel faster or more slowly now?'], [later, 'The seconds: how many rounds does the news need?']]),
            num('messages in an hour', round * 3600 / later, [[hour, 'The messages: that is as before. How many rounds are there in an hour now?'], [hour * later / every, 'The messages: are there more rounds in an hour now, or fewer?'], [round, 'The messages: that is one round.']])
          ]], { why: q.last + ' \u00d7 ' + later + ' = ' + q.last * later + ' seconds, and ' + ways2 + ' \u00d7 2 \u00d7 ' + nf(3600 / later) + ' = ' + nf(round * 3600 / later) + ' messages. ' + (later < every ? 'Everybody knows sooner, and the links carry more messages.' : 'The links carry fewer messages, and everybody knows later.') })
        ]
      };
    }
  });

  // ---------- question 6: one line in place of many ----------
  var MAKERS = ['wallpaper', 'baskets', 'mirrors', 'lampshades', 'skylights'], THREE = ['A', 'B', 'C'];
  // [how many lines lead to each of the three next hops, new networks behind the first and the second of them].
  // The packet of (b): in 15 of the 60 each, its address is not one of the firm, or nobody in the table knows it, or it lies on a line that stays, or on one that goes
  var SPLIT = [[3, 2, 1, 2, 1], [4, 2, 1, 1, 2], [3, 2, 2, 3, 1], [4, 3, 1, 2, 0], [4, 2, 2, 1, 1], [5, 2, 1, 2, 2], [5, 3, 1, 1, 0], [5, 2, 2, 3, 2], [4, 3, 2, 2, 1], [3, 1, 1, 2, 2], [6, 2, 1, 1, 1], [4, 1, 1, 3, 0]];
  kind('A2.3.4', {
    id: 'default', q: 6, land: 2, form: 'Zhng it', tag: 'how long the list is', keeps: 'one router, and the next hops A, B and C', list: range(0, 60),
    make: function (r, item) {
      var c = SPLIT[item % 12], hops = r.shuffle(THREE), big = (item + Math.floor(item / 12)) % 2 === 1, size = c[0] + c[1] + c[2];
      var q = until(function () {
        var nets = r.sample(range(1, big ? 24 : 25), size).map(function (x) { return 10 * x; }).sort(function (a, b) { return a - b; }), to = r.shuffle([0, 1, 2].reduce(function (a, i) { return a.concat(range(0, c[i]).map(function () { return hops[i]; })); }, []));
        return to.some(function (x, i) { return i && x === hops[0] && to[i - 1] !== x; }) && { nets: nets, to: to };
      });
      function net(x) { return big ? '10.' + x + '.0.0/16' : '192.168.' + x + '.0/24'; }
      var most = hops[0], rows = q.nets.map(function (x, i) { return [net(x), q.to[i]]; }), stay = range(0, size).filter(function (i) { return q.to[i] !== most; }), gone = range(0, size).filter(function (i) { return q.to[i] === most; }), short = stay.length + 1;
      var sort = (item + Math.floor(item / 4)) % 4, line = sort < 2 ? -1 : r.pick(sort === 2 ? stay : gone), known = line >= 0;
      function within(x) { return big ? '10.' + x + '.' + r.int(1, 254) + '.' + r.int(1, 254) : '192.168.' + x + '.' + r.int(1, 254); }
      var address = sort === 0 ? '203.0.113.' + r.int(1, 254) : known ? within(q.nets[line]) : within(until(function () { var x = r.int(1, 254); return x % 10 && x; })), DO = THREE.map(function (x) { return 'sends it to ' + x; }).concat(['throws it away']);
      var more = [c[3], c[4]], news = more[0] + more[1], second = hops[1], WORDS = ['No', 'One more network is', 'Two more networks are', 'Three more networks are'], low = ['none', 'one', 'two', 'three'];
      function lines(h) { return q.to.filter(function (x) { return x === h; }).length; }
      function does(l, right, says) { return pick(l, DO, right, DO.map(function (d) { return [d, says(d)]; })); }
      var table2 = stay.map(function (i) { return [String(i + 1), rows[i][0], rows[i][1]]; }).concat([['new', 'all others', most]]);
      return {
        spec: { rows: rows, address: address, more: [[most, more[0]], [second, more[1]]] },
        stem: [
          P('A maker of ' + MAKERS[item % 5] + ' has ' + size + ' networks. This is the whole routing table of one of its routers. The next hops are the routers A, B and C.'),
          TABLE(['line', 'destination', 'next hop'], rows.map(function (x, i) { return [String(i + 1), x[0], x[1]]; })),
          P('A **default route** is a line for all destinations that no other line fits. The table gets one, and it takes the place of as many lines as possible.')
        ],
        parts: [
          part('Write the short table.', [
            [pick('the default route goes to', THREE, most, THREE.map(function (h) { return [h, 'The default route: ' + many(lines(h), 'line leads', 'lines lead') + ' to ' + h + '. Is there a next hop with more lines?']; })),
              num('lines of the table now', short, [[stay.length, 'The lines: is the default route not a line, too?'], [size - lines(second) + 1, 'The lines: is there a next hop that more of them lead to?'], [size + 1, 'The lines: which lines are not needed any more?'], [size - 1, 'The lines: how many lines does the default route take the place of?'], [1, 'The lines: do all packets go to the same next hop?'], [gone.length, 'The lines: that is how many of them go. How many stay?'], [size, 'The lines: which ones are not needed any more?']])],
            [setOf('the numbers of the lines that stay', stay.map(function (i) { return i + 1; }), [[gone.map(function (i) { return i + 1; }), 'The numbers: those are the lines that go.']].concat(stay.map(function (i) { return [others(stay, i).map(function (j) { return j + 1; }), 'The numbers: is that all of them?']; })).concat(gone.map(function (i) { return [stay.concat([i]).map(function (j) { return j + 1; }), 'The numbers: does line ' + (i + 1) + ' not lead where the default route leads?']; })))]
          ], { show: [TABLE(['line', 'destination', 'next hop'], table2, 'The short table')] }),
          part('A packet for ' + address + ' arrives. What does the router do with it?', [[
            does('by the long table', known ? DO[THREE.indexOf(q.to[line])] : DO[3], function (d) { return d === DO[3] ? 'The long table: is there really no line that fits this address?' : 'The long table: which of its lines fits this address?'; }),
            does('by the short table', DO[THREE.indexOf(known ? q.to[line] : most)], function (d) { return d === DO[3] ? 'The short table: what is the default route for?' : 'The short table: does one of the numbered lines fit, or only the default route?'; })
          ]], { why: !known ? 'No line of the long table fits ' + address + '. In the short one, the default route does.' : sort === 2 ? 'Line ' + (line + 1) + ' fits ' + address + ', and it stands in both tables.' : 'In the long table, line ' + (line + 1) + ' fits ' + address + '. In the short one, the default route does, and it leads to the same router.' }),
          part(WORDS[more[0]] + ' built behind ' + most + (more[1] ? ', and ' + low[more[1]] + ' behind ' + second : '') + '. Packets must reach them with either table. How many lines does each of the two tables need then?', [[
            num('the long table', size + news, [[size, 'The long table: is every new network in it?'], [size + more[0], 'The long table: ' + (more[1] ? 'what about the networks behind ' + second + '?' : 'count once more.')], [size + more[1], 'The long table: what about the networks behind ' + most + '?'], [size + 1, 'The long table: does one line do for all the new networks?'], [size + news + 1, 'The long table: does it have a default route?']]),
            num('the short table', short + more[1], [[short + news, 'The short table: does a network behind ' + most + ' need a line of its own?'], [short + more[0], 'The short table: does a network behind ' + most + ' need a line of its own?'], [short, 'The short table: where do the packets for the networks behind ' + second + ' go without a line?'], [stay.length + more[1], 'The short table: is the default route not a line, too?']])
          ]], { why: 'The long table gets a line for each new network: ' + size + ' + ' + news + ' = ' + (size + news) + '. In the short one, the default route covers all networks behind ' + most + (more[1] ? ', so it gets only ' + many(more[1], 'line', 'lines') + ' more: ' + short + ' + ' + more[1] + ' = ' + (short + more[1]) : ', so no line is added') + '.' })
        ]
      };
    }
  });

  // ---------- question 8: two lines fit, and then a wrong line comes in ----------
  var FIRMS = ['clogs', 'hats', 'corks', 'weathervanes', 'bathtubs'], FIVE = ABC.slice(0, 5);
  // In one half of the 60 the ranges differ in the last number of the address, in the other half in the third one.
  // In 20 of them one of the four packets goes wrong, in 20 two and in 20 three. In 30, one in the wrong range stays right, because a longer prefix fits
  kind('A2.3.4', {
    id: 'fits', q: 8, land: 3, form: 'Why like that?', tag: 'two lines fit', keeps: 'one routing table, and the longest prefix', list: range(0, 60),
    make: function (r, item) {
      var last = item % 2 === 0, base = last ? 24 : 16, amiss = 1 + Math.floor(item / 2) % 3, saved = Math.floor(item / 6) % 2 === 0, own = r.int(1, 24) * 10, next = own + r.pick([-3, -2, 2, 3]);
      function start(n, v) { return last ? '192.168.' + n + '.' + v : '10.' + n + '.' + v + '.0'; }
      function name(x) { return start(x.net, x.from) + '/' + (base + x.k); }
      function holds(x, a) { return x.net === a.net && a.v >= x.from && a.v < x.from + (256 >> x.k); }
      function inside(x, y) { return x.net === y.net && x.k > y.k && x.from >= y.from && x.from < y.from + (256 >> y.k); }   // x is a part of y
      function some(k, n) { return { net: n, k: k, from: r.int(0, Math.pow(2, k) - 1) * (256 >> k) }; }
      function best(lines, a) { return lines.filter(function (x) { return holds(x, a); }).sort(function (x, y) { return y.k - x.k; })[0] || null; }
      var q = until(function () {
        var whole = { net: own, k: 0, from: 0 }, part1 = some(r.int(1, 2), own), part2 = some(r.int(2, 3), own), far = { net: next, k: 0, from: 0 }, wrong = some(r.int(1, 3), own);
        if (part2.k <= part1.k || name(wrong) === name(part1) || name(wrong) === name(part2)) return null;
        var lines = r.shuffle([whole, part1, part2, far]), list = range(0, 4).map(function () { return { net: own, v: r.int(1, 254), last: r.int(1, 254) }; });
        if (amiss < 3 || !saved) list[r.int(0, 3)].net = r.bool() ? next : next + (next > own ? 1 : -1);   // one packet goes to another network, or to a place that only the default route knows
        if (last && list.some(function (a) { return a.v % 32 === 0 || a.v % 32 === 31; })) return null;   // the first and the last address of a small range are not for a device
        var goes = list.map(function (a) { return best(lines, a); }), bad = list.filter(function (a, i) { return holds(wrong, a) && goes[i] && goes[i].k < wrong.k; }), safe = list.some(function (a, i) { return holds(wrong, a) && goes[i] && goes[i].k > wrong.k; });
        var used = goes.filter(function (x, i) { return goes.indexOf(x) === i; }).length;
        return bad.length === amiss && safe === saved && used >= (amiss === 3 ? 2 : 3) && list.every(function (a, i) { return list.every(function (b, j) { return i === j || Math.abs(a.v - b.v) > 4; }); }) &&
          { lines: lines, part1: part1, part2: part2, whole: whole, wrong: wrong, list: list, goes: goes, bad: bad };
      });
      var hops = r.shuffle(FIVE), by = function (x) { return hops[x ? q.lines.indexOf(x) : 4]; }, W = q.wrong, cut = r.int(1, 3), many2 = Math.pow(2, cut), size = function (x) { return (last ? 256 : 65536) >> x.k; };
      var rows = q.lines.map(function (x, i) { return [name(x), hops[i]]; }).concat([['0.0.0.0/0', hops[4]]]), nr = function (x) { return x ? q.lines.indexOf(x) + 1 : 5; }, ask = [q.whole, r.bool() ? q.part1 : q.part2];
      function address(a) { return last ? '192.168.' + a.net + '.' + a.v : '10.' + a.net + '.' + a.v + '.' + a.last; }
      function to(x) { return start(x.net, x.from) + ' to ' + (last ? '192.168.' + x.net + '.' + (x.from + (256 >> x.k) - 1) : '10.' + x.net + '.' + (x.from + (256 >> x.k) - 1) + '.255'); }
      function goesTo(i) {
        var a = q.list[i], B = 'Packet ' + (i + 1) + ': ';
        return pick('packet ' + (i + 1) + ', for ' + address(a), FIVE, by(q.goes[i]), FIVE.map(function (h) {
          var j = hops.indexOf(h), x = q.lines[j];
          return [h, B + (!x ? 'line 5 fits every address. Does a line with a longer prefix fit as well?' : holds(x, a) ? 'line ' + (j + 1) + ' fits. Does a line with a longer prefix fit as well?' : 'line ' + (j + 1) + ' is for ' + to(x) + '.')];
        }));
      }
      function room(x) {
        var n = size(x), L = 'Line ' + nr(x) + ': ';
        return num('the range of line ' + nr(x), n, [[base + x.k, L + 'that is the prefix. How many bits are left for the rest of the address?'], [32 - base - x.k, L + 'so many bits are left. How many addresses do they make?'], [2 * n, L + 'the prefix /' + (base + x.k) + ' leaves ' + (32 - base - x.k) + ' bits.'], [n / 2, L + 'the prefix /' + (base + x.k) + ' leaves ' + (32 - base - x.k) + ' bits.'], [n - 2, L + 'count all its addresses here, the first and the last one, too.'], [256, L + 'how many bits does its prefix leave?'], [65536, L + 'how many bits does its prefix leave?']]);
      }
      var badNos = range(0, 4).filter(function (i) { return q.bad.indexOf(q.list[i]) >= 0; }), inW = range(0, 4).filter(function (i) { return holds(W, q.list[i]); }), safe = inW.filter(function (i) { return !has(badNos, i); });
      function plus(a) { return a.map(function (i) { return i + 1; }); }
      return {
        spec: { rows: rows, packets: q.list.map(address), sizes: ask.map(name), wrong: name(W), parts: base + W.k + cut },
        stem: [
          P('A maker of ' + FIRMS[Math.floor(item / 2) % 5] + ' has offices in many countries. This is the routing table of one of its routers. The next hops are the routers A to E.'),
          TABLE(['line', 'destination', 'next hop'], rows.map(function (x, i) { return [String(i + 1), x[0], x[1]]; })),
          P('Often, more than one line fits an address. Then the one with the **longest prefix** counts, wherever it stands in the table. Line 5 is the default route: it fits every address.')
        ],
        parts: [
          part('How many addresses do these two ranges have?', [ask.map(room)]),
          part('To which router does each of these packets go next?', [[goesTo(0), goesTo(1)], [goesTo(2), goesTo(3)]], { show: [TABLE(['packet', 'lines that fit', 'longest prefix', 'next hop'], q.list.map(function (a, i) {
            var fit = q.lines.filter(function (x) { return holds(x, a); }).map(nr).concat([5]).sort();
            return [String(i + 1), and(fit.map(String)), q.goes[i] ? '/' + (base + q.goes[i].k) : '/0', by(q.goes[i])];
          }))] }),
          part('In an office far away, somebody types a wrong line, and the routing protocol carries it to every router. Now this table has a line for ' + name(W) + ', and its next hop is router F. Which of the four packets go to F by mistake?', [[
            setOf('the numbers of these packets', plus(badNos), [inW.length && [plus(inW), 'Is there a packet among them that a line with a longer prefix fits?'], [[1, 2, 3, 4], 'Which of the addresses lie in the range of the new line?']]
              .concat(badNos.length > 1 ? badNos.map(function (i) { return [plus(others(badNos, i)), 'Is that all of them? Compare the prefixes of all lines that fit.']; }) : [])
              .concat(range(0, 4).filter(function (i) { return !has(badNos, i); }).map(function (i) { return [plus(badNos.concat([i]).sort()), 'Packet ' + (i + 1) + ': ' + (has(safe, i) ? 'does the new line have the longest prefix of all that fit?' : 'is its address in the range of the new line?')]; })))
          ]], { why: 'The new line is for ' + to(W) + '. ' + (safe.length ? 'Packet ' + (safe[0] + 1) + ' is for an address in this range as well, but line ' + nr(q.goes[safe[0]]) + ' has a longer prefix, /' + (base + q.goes[safe[0]].k) + '.' : 'For all addresses in it that no longer prefix fits, this line counts now.') }),
          part('Nobody in that office answers the telephone. So the right line has to win again: the firm announces the same range once more, cut into parts with the prefix /' + (base + W.k + cut) + '. How many such parts cover the whole range?', [[num('parts', many2, [[cut, 'So many bits the prefix is longer. Into how many parts does each bit cut the range?'], [2 * cut, 'Each bit more cuts every part into two again.'], [2 * many2, 'How many bits is the new prefix longer?'], [many2 / 2, 'How many bits is the new prefix longer?'], [1, 'Does one part of this size cover the whole range?'], [size(W) >> cut, 'That is how many addresses one part has.']])]], { why: 'The prefix is ' + many(cut, 'bit', 'bits') + ' longer, and each bit cuts every part into two: ' + (cut === 1 ? '2 parts' : range(0, cut).map(function () { return '2'; }).join(' \u00d7 ') + ' = ' + many2 + ' parts') + '. Each of them has a longer prefix than the wrong line, so the packets go the right way again.' })
        ]
      };
    }
  });
});
