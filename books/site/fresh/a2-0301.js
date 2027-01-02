/* The fresh questions of unit A2.3.1, IP addresses. Only the page of this unit loads this script: see "Fresh questions" in site/README.md.
   This unit prints no code. tools/fresh/a2_0301.py answers each question again: with code/one_postbox.py, the model that the unit's pages were
   made from, with Python's own reader of addresses, and with rules of its own.
   Every public address here is one of those that are kept for examples (RFC 5737 and RFC 3849), so it belongs to nobody. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, seq = K.seq, P = K.P, TABLE = K.TABLE, nf = K.nf, range = K.range;
  K.listings('A2.3.1', {}, {});

  function until(f) { var tries = 0, x; do { x = f(); tries += 1; if (tries > 60000) throw new Error('no question after 60,000 tries'); } while (!x); return x; }
  function others(all, right) { return all.filter(function (x) { return x !== right; }); }
  function mono(t) { return '`' + t + '`'; }
  function MAP(cap, nodes, links, zones) { var it = { p: 'net', cap: cap, nodes: nodes, links: links }; if (zones) it.zones = zones; return { t: 'network', items: [it] }; }
  function v4(label, right, wrong) { var f = K.text(label, [right], wrong); f.v4 = true; return f; }
  function v6(label, right, form, wrong) { var f = K.text(label, [right], wrong); f.v6 = form; return f; }
  // letters whose order does not count. about: what to ask about each letter, when it is too many or missing
  function letters(label, right, all, about) {
    var wrong = [];
    others(all, null).forEach(function (x) {
      if (right.indexOf(x) < 0) wrong.push([right.concat(x).sort(), about(x)]);
      else if (right.length > 1) wrong.push([others(right, x), about(x)]);
    });
    wrong.push([all.filter(function (x) { return right.indexOf(x) < 0; }), 'Those are the others. Read the question once more.']);
    var f = seq(label, right, wrong);
    f.set = true;
    return f;
  }
  var OUTSIDE = ['192.0.2.', '198.51.100.', '203.0.113.'];
  function outside(r, n) { var all = []; return until(function () { var a = r.pick(OUTSIDE) + r.int(5, 99); if (all.indexOf(a) < 0) all.push(a); return all.length === n ? all : null; }); }
  function inside(r, which) { return which === 0 ? '10.' + r.pick([0, 1, 4, 8, 20]) + '.' + r.int(2, 40) + '.' : which === 1 ? '172.' + r.int(16, 31) + '.' + r.int(2, 60) + '.' : '192.168.' + r.int(20, 90) + '.'; }   // the three private ranges
  function hosts(r, n, lo, hi) { return r.sample(range(lo, hi + 1), n); }

  // ---------- question 1: three requests go out, and an answer comes back ----------
  var TRADE = ['An engraver', 'A basket maker', 'A gem cutter'], THINGS = ['laptop', 'printer', 'tablet', 'camera', 'phone', 'screen'];
  var SITES = ['tools', 'parcels', 'weather', 'photos', 'maps', 'music', 'clock', 'news'];
  kind('A2.3.1', {
    id: 'line', q: 1, land: 1, form: 'Trace', tag: 'who sends', keeps: 'one public address, and three requests', list: range(0, 60),
    make: function (r, item) {
      var type = item % 3, net = inside(r, Math.floor(item / 3) % 3), who = TRADE[Math.floor(item / 9) % 3], at = hosts(r, 3, 11, 99), out = outside(r, 4), first = r.int(49300, 60900);
      var things = r.sample(THINGS, 3).map(function (n, i) { return { name: n, at: net + at[i] }; }), pub = out[3];
      var sites = r.sample(SITES, type === 1 ? 2 : 3).map(function (n, i) { return { name: n + '.example', at: out[i] }; });
      // one device that asks twice, two devices that ask one site, or nothing in common: [device, site]
      var ways = r.shuffle([[[0, 0], [0, 1], [1, 2]], [[0, 0], [1, 0], [2, 1]], [[0, 0], [1, 1], [2, 2]]][type]);
      var twins = range(0, 3).filter(function (i) { return type < 2 && ways.some(function (w, j) { return i !== j && w[type] === ways[i][type]; }); });
      var ask = type < 2 && r.int(0, 3) ? others(range(0, 3), null).filter(function (i) { return twins.indexOf(i) < 0; }).concat(r.shuffle(twins)) : r.shuffle(range(0, 3));
      var from = function (i) { return things[ways[i][0]]; }, to = function (i) { return sites[ways[i][1]]; }, port = function (i) { return first + i; };
      var a = ask[0], b = ask[1], c = ask[2], nodes = {}, links = [];
      things.forEach(function (d, i) { nodes['d' + i] = { at: [10 + 24 * i, 0], kind: d.name, name: d.name, sub: d.at, side: 'above' }; links.push({ a: 'd' + i, b: 'r' }); });
      nodes.r = { at: [34, 19], kind: 'router', name: 'router', sub: pub, side: 'right' };
      sites.forEach(function (s, i) { nodes['s' + i] = { at: [(sites.length === 2 ? 20 : 10) + (sites.length === 2 ? 28 : 24) * i, 38], kind: 'server', name: s.name, sub: s.at }; links.push({ a: 'r', b: 's' + i }); });
      var device = function (lead, right) { return things.filter(function (d) { return d.at !== right; }).map(function (d) { return [d.at, lead]; }); };
      var site = function (lead, right) { return sites.filter(function (s) { return s.at !== right; }).map(function (s) { return [s.at, lead]; }); };
      var N = function (i) { return 'request ' + (i + 1); };
      return {
        spec: { devices: things.map(function (d) { return [d.name, d.at]; }), sites: sites.map(function (s) { return [s.name, s.at]; }), router: pub, first: first, requests: ways.map(function (w) { return [things[w[0]].name, sites[w[1]].name]; }), ask: [a + 1, b + 1], answer: port(c) },
        stem: [
          P(who + ' has a workshop with one public address. The router there does network address translation (NAT). Each request that goes out gets the next free port number, and the first free one is ' + mono(first) + '.'),
          MAP('The map', nodes, links, [{ around: ['d0', 'd1', 'd2', 'r'], name: 'the workshop', pad: 1.5 }]),
          TABLE(['request', 'from', 'to'], ways.map(function (w, i) { return [String(i + 1), things[w[0]].name, sites[w[1]].name]; }), 'Three requests go out, in this order')
        ],
        parts: [
          part('First, ' + N(a) + ' goes from the ' + from(a).name + ' to the router. Then it goes over the internet. Which source address does it carry each time?', [
            [v4('on the way to the router', from(a).at, [[pub, 'On the way to the router: has the router touched this request yet?'], [to(a).at, 'On the way to the router: that is where the request goes. Where does it come from?']].concat(device('On the way to the router: which device sends ' + N(a) + '?', from(a).at), site('On the way to the router: a site answers. Who asks?', to(a).at)))],
            [v4('on the internet', pub, [[from(a).at, 'On the internet: does a private address mean anything there?'], [to(a).at, 'On the internet: that is where the request goes. Where does it come from?']].concat(device('On the internet: does a private address mean anything there?', from(a).at), site('On the internet: a site answers. Who asks?', to(a).at)))]
          ]),
          part('The router keeps a line for ' + N(b) + '. What stands in it?', [[
            num('port number', port(b), range(0, 5).map(function (i) { return [first + i, 'Port number: the first free one goes to request 1. Count on from there.']; }), { d: String(port(b)) }),
            v4('address inside', from(b).at, [[pub, 'Address inside: this one is the same for the whole workshop. Would the router know where to send the answer?'], [to(b).at, 'Address inside: that is where the request went. For whom will the answer be?']].concat(device('Address inside: which device sent ' + N(b) + '?', from(b).at), site('Address inside: that is a site on the internet.', to(b).at)))
          ]], { show: [TABLE(['port', 'address inside', 'went to'], ways.map(function (w, i) { return [mono(port(i)), mono(from(i).at), to(i).name]; }), 'The lines of the router')] }),
          part('An answer comes in for port ' + mono(port(c)) + ', and the router sends it on into the workshop. Which addresses does it carry there?', [[
            v4('source', to(c).at, [[pub, 'Source: who wrote this answer?'], [from(c).at, 'Source: this device asked. Who answers?']].concat(site('Source: look for the line with this port. Where did that request go?', to(c).at), device('Source: who wrote this answer?', from(c).at))),
            v4('destination', from(c).at, [[pub, 'Destination: that is where the answer came in. Where does it go now?'], [to(c).at, 'Destination: that is who answers. For whom is the answer?']].concat(device('Destination: look for the line with this port. Who sent that request?', from(c).at), site('Destination: that is a site on the internet. Where does the answer go now?', to(c).at)))
          ]], { why: 'On the way out the router changes the source, and on the way back the destination. The address of the site stays as it is.', show: [TABLE(['where', 'source', 'destination'], [
            ['out, in the workshop', mono(from(c).at), mono(to(c).at)], ['out, on the internet', mono(pub), mono(to(c).at)], ['back, on the internet', mono(to(c).at), mono(pub)], ['back, in the workshop', mono(to(c).at), mono(from(c).at)]
          ], 'The whole way of ' + N(c) + ' and its answer')] })
        ]
      };
    }
  });

  // ---------- question 2: packets that come from outside ----------
  // what the three packets are: f and g fit a line of an asked site, x has the port of one line and the sender of the other, s the port of a line and a stranger as its sender,
  // n a port without a line, c the port of the camera and a stranger as its sender, d the port of the camera and an asked site as its sender
  var COMES = ['fxc', 'gnc', 'fgd', 'xnc', 'fsn', 'sxd'];
  kind('A2.3.1', {
    id: 'in', q: 2, land: 1, form: 'Compare', tag: 'who sends first', keeps: 'one router, and one fixed line', list: range(0, 60),
    make: function (r, item) {
      var set = COMES[item % 6].split(''), moves = Math.floor(item / 6) % 2 === 0, net = inside(r, Math.floor(item / 12) % 3), at = hosts(r, 4, 11, 99), out = outside(r, 5), pub = out[0], box = r.pick([8080, 8081, 8443, 8554]);
      var two = r.sample(['laptop', 'tablet', 'phone', 'printer', 'screen'], 2), low = r.int(49300, 60900), ports = r.shuffle([low, low + r.int(1, 3)]);
      var lines = [{ port: ports[0], name: two[0], at: net + at[0], site: out[1] }, { port: ports[1], name: two[1], at: net + at[1], site: out[2] }], camera = { port: box, name: 'camera', at: net + at[2], site: null };
      if (r.bool()) lines.reverse();
      var row = r.int(0, 2), rows = lines.slice(0, row).concat(camera, lines.slice(row)), none = until(function () { var p = low + r.int(-4, 7); return ports.indexOf(p) < 0 && p; }), turn = r.int(0, 1);
      var made = { f: [lines[0].site, lines[0].port], g: [lines[1].site, lines[1].port], x: [lines[turn].site, lines[1 - turn].port], s: [out[3], lines[1 - turn].port], n: [r.pick([out[3], lines[0].site]), none], c: [out[4], box], d: [lines[turn].site, box] };
      var packs = r.shuffle(set).map(function (k, i) { return { k: k, who: 'ABC'.charAt(i), from: made[k][0], port: made[k][1] }; });
      var fits = function (p) { return rows.filter(function (l) { return l.port === p.port && (!l.site || l.site === p.from); })[0]; };
      var WHO = r.shuffle(two).map(function (n) { return 'the ' + n; }).concat('the camera', 'nobody');
      var gets = function (p) {
        var l = fits(p), right = l ? 'the ' + l.name : 'nobody', same = rows.filter(function (x) { return x.port === p.port; })[0], lead = 'Packet ' + p.who + ': ';
        return pick('packet ' + p.who, WHO, right, others(WHO, right).map(function (w) {
          if (w === 'nobody') return [w, lead + (l === camera ? 'from which addresses does the line with this port take packets?' : 'look for the line with its port. Is the sender the one in this line?')];
          if (!same) return [w, lead + 'is there a line with this port?'];
          if (l) return [w, lead + 'look for the line with its port. Which device has the address in it?'];
          return [w, lead + (w === 'the ' + same.name ? 'the port fits a line. Does the sender fit it too?' : w === 'the camera' ? 'which port has the line of the camera?' : 'does any line have both this port and this sender?')];
        }));
      };
      var came = packs.filter(fits).length, left = packs.filter(function (p) { var l = fits(p); return l && l !== camera; }).length, nodes = {}, links = [];
      [lines[0], camera, lines[1]].forEach(function (d, i) { nodes['d' + i] = { at: [10 + 24 * i, 0], kind: d.name, name: d.name, sub: d.at, side: 'above' }; links.push({ a: 'd' + i, b: 'r' }); });
      nodes.r = { at: [34, 19], kind: 'router', name: 'router', sub: pub, side: 'right' };
      nodes.c = { at: [34, 38], kind: 'cloud', name: 'the internet', side: 'right' };
      links.push({ a: 'r', b: 'c' });
      var old = camera.at, next = net + at[3];
      return {
        spec: { router: pub, lines: rows.map(function (l) { return [l.port, l.at, l.site]; }), devices: rows.map(function (l) { return [l.name, l.at]; }), packets: packs.map(function (p) { return [p.from, p.port]; }), then: moves ? { camera: next } : { without: box } },
        stem: [
          P('A hut in the forest stands beside a beaver dam. A camera on its roof shows the beavers to anybody who wants to see them.'),
          MAP('The map', nodes, links, [{ around: ['d0', 'd1', 'd2', 'r'], name: 'the hut', pad: 1.5 }]),
          TABLE(['port', 'address inside', 'sender outside'], rows.map(function (l) { return [mono(l.port), mono(l.at), l.site ? mono(l.site) : 'anybody']; }), 'The lines of the router'),
          P('The line for port ' + mono(box) + ' is fixed. Each of the other two came into being when a device in the hut asked a site. The router lets a packet in only if its port and its sender fit one line.'),
          TABLE(['packet', 'sender', 'to port'], packs.map(function (p) { return [p.who, mono(p.from), mono(p.port)]; }), 'Three packets come from outside')
        ],
        parts: [
          part('Who gets each packet?', packs.map(function (p) { return [gets(p)]; }), { show: [TABLE(['packet', 'its port', 'its sender', 'goes to'], packs.map(function (p) { var l = fits(p), same = rows.some(function (x) { return x.port === p.port; }); return [p.who, same ? 'stands in a line' : 'stands in no line', !same ? 'does not matter' : l ? 'fits this line' : 'does not fit it', l ? 'the ' + l.name : 'nobody']; }))] }),
          moves ? part('At night the camera gets the address ' + mono(next) + ', and nobody changes the lines of the router. To which address does the router send the next packet for port ' + mono(box) + '?', [[
            v4('address', old, [[next, 'The router looks into its lines. What stands there?'], [pub, 'That is where the packet comes in. Where does the line send it?']].concat(lines.map(function (l) { return [l.at, 'Look for the line with port ' + box + '.']; })))
          ]], { why: 'The line still holds the old address, so nobody sees the beavers now. A device that others call first needs an address that stays.' })
            : part('Somebody takes the fixed line out. How many of the packets A to C does the router let in now?', [[
              num('packets', left, range(0, 4).map(function (v) { return [v, v === came && came !== left ? 'Look at the packets for port ' + box + ' once more. Which line is left for them?' : 'Go through the packets one by one. Which lines are left?']; }))
            ]], { why: 'Without the fixed line, the router lets in only what a device of the hut has asked for.' })
        ]
      };
    }
  });

  // ---------- question 5: addresses of version 6, short and in full ----------
  // an address is eight groups, each without the zeros at its front. 0 is a group of zeros
  function run6(g, than) {   // the longest run of zero groups, and the first of two that are as long: [where, how many]. than: another one than this
    var best = [-1, 0], i, j;
    for (i = 0; i < 8; i = j + 1) { for (j = i; j < 8 && g[j] === '0'; j += 1); if (j - i > best[1] && i !== than) best = [i, j - i]; }
    return best;
  }
  function pressed(g, at, size) { return g.slice(0, at).join(':') + '::' + g.slice(at + size).join(':'); }
  function short6(g) { var t = run6(g); return t[1] < 2 ? g.join(':') : pressed(g, t[0], t[1]); }
  function pad(x) { return ('000' + x).slice(-4); }
  function full6(g) { return g.map(pad).join(':'); }
  function inTwo(g) { var all = g.map(pad); return mono(all.slice(0, 4).join(':') + ':') + '\n' + mono(all.slice(4).join(':')); }   // for a table: 39 signs in two lines, so that no phone cuts a group
  function zeros(n) { return range(0, n).map(function () { return '0'; }); }
  function cut(x) { return x === '0' ? x : x.replace(/0+$/, ''); }
  function moved(g, by) { var t = run6(g), rest = g.slice(0, t[0]).concat(g.slice(t[0] + t[1])), at = t[0] + by; return at < 2 || at > rest.length ? null : rest.slice(0, at).concat(zeros(t[1]), rest.slice(at)); }   // the run stands one group further to one side
  var ONE = ['zzzzzx', 'xzzzzx', 'zzzzxx', 'xzzzxx', 'xxzzzx', 'zzzxxx', 'xxzzxx', 'zzxxxx', 'xzzxxx', 'xxxzzx'], TWICE = ['zxzzzx', 'xzzxzx', 'zxzzxx', 'zzzxzx', 'xzxzzx', 'zzxzxx'];
  var FOURTH = ['xzzzxx', 'xxzzzx', 'xzzxxx', 'xxzzxx', 'xzzzzx', 'xzzxzx', 'xzxzzx', 'zxzzzx', 'zxzzxx', 'zzzxxx', 'zzzzxx', 'zzxzxx'];
  var GROUPS = ['4', '7', '9', '12', '15', '30', '40', '60', '100', '500', 'a', 'b', 'c5', '1f', 'a0', 'd4', 'e', '2a0', '3b', 'f2', '90', 'b0', 'e10', '6c'];
  kind('A2.3.1', {
    id: 'six', q: 5, land: 2, form: 'Why like that?', tag: 'the writing', keeps: 'four addresses of version 6', list: range(0, 60),
    make: function (r, item) {
      var ends = function (g) { return g.slice(2).filter(function (x) { return /[^0]0+$/.test(x); }); };
      var address = function (shape, need) { return until(function () { var bag = r.sample(GROUPS, 6), g = ['2001', 'db8'].concat(shape.split('').map(function (c, i) { return c === 'z' ? '0' : bag[i]; })); return ends(g).length >= need && g; }); };
      var A = address(ONE[item % 10], item % 2), B = address(TWICE[item % 6], 1), small = function (shapes, which, need) { return until(function () { var g = address(shapes[which()], need); return short6(g).length < 23 && g; }); }, C = small(item % 3 ? ONE : TWICE, function () { return r.int(0, 5); }, 0), D = small(FOURTH, function () { return (item * 7 + Math.floor(item / 12)) % 12; }, 1), t = run6(D), gap = t[1];
      // the address of sensor 4, typed in other ways. A phone of 320 px shows 24 signs in a line of this table and 22 in the table of the sensors, so nothing is longer. Each entry: what is typed, what to ask about it, what is different
      var x = D[t[0] - 1], last = r.pick(ends(D)), swap = function (to) { var done = false; return pressed(D.map(function (y) { if (!done && y === last) { done = true; return to; } return y; }), t[0], gap); };
      var lone = run6(D, t[0]), side = moved(D, t[0] > 2 ? -1 : 1), over = t[0] > 2 ? x : D[t[0] + gap], turns = function (to) { return mono(last) + ' has become ' + mono(to); }, TWO = '`::` stands there twice';
      var wide = D.slice();
      r.shuffle(range(1, 8)).forEach(function (i) { var h = wide.slice(); h[i] = D[i] === '0' ? '0' : pad(D[i]); if (pressed(h, t[0], gap).length < 25) wide = h; });
      var good = r.shuffle([
        wide.join() === D.join() || wide.join() === D.join().replace('db8', '0db8') ? null : [pressed(wide, t[0], gap), 'may a group keep the zeros at its front?', 'zeros at the front are written out'],
        [pressed(D, t[0], gap).toUpperCase(), 'does it matter whether a letter is large or small?', 'the letters are large'],
        [pressed(D, t[0] + 1, gap - 1), 'one group of zeros is written out here. How many does the :: stand for then?', 'one group of zeros is written out'],
        [swap('0' + last), 'may a group keep a zero at its front?', turns('0' + last)]
      ].filter(Boolean));
      var bad = r.shuffle([
        [swap(cut(last)), 'compare it group by group. Which zeros of a group may go?', turns(cut(last))],
        last.length < 4 ? [swap(last + '0'), 'compare it group by group. Is each group worth as much as before?', turns(last + '0')] : null,
        side ? [pressed(side, run6(side)[0], gap), 'on which side of ' + over + ' do the zeros stand?', '`::` stands on the other side of ' + mono(over)] : null,
        lone[1] ? [(lone[0] < t[0] ? D.slice(0, lone[0]).join(':') + '::' + D.slice(lone[0] + lone[1], t[0]).join(':') + '::' + D.slice(t[0] + gap).join(':') : pressed(D, t[0], gap).replace(/:0:/, '::')), 'how often may :: stand in one address?', TWO]
          : [t[0] > 2 ? '2001:db8::' + D.slice(2, t[0]).join(':') + '::' + D.slice(t[0] + gap).join(':') : '2001:db8::' + D[t[0] + gap] + '::' + D.slice(t[0] + gap + 1).join(':'), 'how often may :: stand in one address?', TWO]
      ].filter(Boolean));
      var many6 = Math.floor(item / 2) % 3 + 1, typed = r.shuffle(good.slice(0, many6).map(function (y) { return [y[0], true, y[1], y[2]]; }).concat(bad.slice(0, 4 - many6).map(function (y) { return [y[0], false, y[1], y[2]]; }))), ALL = ['A', 'B', 'C', 'D'];
      var front = ': which zeros of a group may go, those at its front or those at its end?', sideOf = function (n, g) { var s = run6(g); return 'Sensor ' + n + ': on which side of ' + g[s[0] + s[1]] + ' do the zeros stand?'; };
      var cuts = function (n, g) { return [[short6(g.map(cut)), 'Sensor ' + n + front]].concat(range(2, 8).map(function (i) { return [short6(g.map(function (y, j) { return i === j ? cut(y) : y; })), 'Sensor ' + n + front]; })); };
      var b1 = run6(B), b2 = run6(B, b1[0]), lost = function (gone, grows) { var h = B.slice(), from = grows[0] > gone[0] ? grows[0] - gone[1] : grows[0]; h.splice(gone[0], gone[1]); return h.slice(0, from).concat(zeros(gone[1]), h.slice(from)); };
      var between = [Math.min(b1[0], b2[0]), Math.max(b1[0], b2[0])].map(function (i) { return [B[i - 1], B[i + (i === b1[0] ? b1[1] : b2[1])]]; });
      var fill = function (y) { return y === '0' ? y : (y + '000').slice(0, 4); }, readable = 8 - gap;
      return {
        spec: { one: full6(A), two: full6(B), three: short6(C), four: short6(D), lines: typed.map(function (y) { return y[0]; }) },
        stem: [
          P('Small sensors sit in a slope above a village, and they give an alarm if the ground begins to move. Each one has an address of version 6.'),
          TABLE(['sensor', 'address'], [['1', inTwo(A)], ['2', inTwo(B)], ['3', mono(short6(C))], ['4', mono(short6(D))]]),
          TABLE(['line', 'what was typed'], typed.map(function (y, i) { return [ALL[i], mono(y[0])]; }), 'The address of sensor 4, typed four times')
        ],
        parts: [
          part('Write the address of sensor 1 in the shortest way.', [[v6('sensor 1', short6(A), 'short', cuts(1, A).concat([1, -1].map(function (by) { var m = moved(A, by); return m && [short6(m), sideOf(1, A)]; })))]]),
          part('Write the address of sensor 2 in the shortest way.', [[v6('sensor 2', short6(B), 'short', cuts(2, B).concat([[short6(lost(b2, b1)), b2, b1], [short6(lost(b1, b2)), b1, b2]].map(function (y) {
            var p = between[y[1][0] < y[2][0] ? 0 : 1];
            return [y[0], 'Sensor 2: how many groups stand between ' + p[0] + ' and ' + p[1] + '?'];
          })))]], { why: 'The address has two runs of zero groups, and `::` may stand only once. It goes to the longer run.' }),
          part('Write the address of sensor 3 in full, with eight groups of four digits.', [[v6('sensor 3', full6(C), 'full', [[full6(C.map(fill)), 'Sensor 3: are the missing digits at the front of a group, or at its end?'], [full6(C.map(function (y, i) { return i < 2 ? y : fill(y); })), 'Sensor 3: are the missing digits at the front of a group, or at its end?']]
            .concat([1, -1].map(function (by) { var m = moved(C, by); return m && [full6(m), sideOf(3, C)]; })))]]),
          part('Look at the address of sensor 4 in the first table. How many groups does `::` stand for?', [[num('groups', gap, [[readable, 'So many groups can you read. How many has an address?'], [1, 'How many groups can you read, and how many has an address?'], [2, 'Count the groups that you can read. 0 is a group too.'], [gap + 1, 'Count the groups that you can read. ' + (lone[1] ? '0 is a group too.' : 'How many has an address?')], [gap - 1, 'Count the groups that you can read once more.'], [8, 'So many has the whole address. How many can you read?']])]]),
          part('Which of the lines A to D mean the address of sensor 4?', [[letters('letters', ALL.filter(function (y, i) { return typed[i][1]; }), ALL, function (y) { return 'Line ' + y + ': ' + typed[ALL.indexOf(y)][2]; })]], {
            show: [TABLE(['line', 'what is different', 'the same address?'], typed.map(function (y, i) { return [ALL[i], y[3], y[1] ? 'yes' : 'no']; }))],
            why: 'A group may keep the zeros at its front, but a zero at its end counts.' + (typed.some(function (y) { return y[3] === TWO; }) ? ' With `::` twice, nobody knows how many groups each one stands for.' : '')
          })
        ]
      };
    }
  });

  // ---------- question 6: from a message back to the one who sent it ----------
  var MONTHS = ['March', 'April', 'May', 'June', 'July', 'August', 'September', 'October'];
  function clock(m) { return Math.floor(m / 60) + ':' + ('0' + m % 60).slice(-2); }
  kind('A2.3.1', {
    id: 'back', q: 6, land: 2, form: 'Gostan', tag: 'backwards', keeps: 'one message, and the lines of one router', list: range(0, 60),
    make: function (r, item) {
      var pair = [[2, 3], [3, 2], [4, 2], [4, 3], [5, 2], [2, 4], [3, 4], [5, 3], [3, 2], [2, 3]][(item + 3 * Math.floor(item / 10)) % 10], open = pair[0], same = pair[1], twice = Math.floor(item / 2) % 3 === 0, when = item % 10 < 3 ? 'before' : item % 10 < 8 ? 'during' : 'after';
      var net = inside(r, Math.floor(item / 3) % 3), pub = outside(r, 1)[0], people = r.int(28, 95), family = r.int(3, 7), t = r.int(21 * 60 + 40, 22 * 60 + 40), low = r.int(49300, 60900), month = r.pick(MONTHS), number = r.pick([3, 4, 5, 6, 7, 8]);
      var d = until(function () {
        var at = hosts(r, 8, 11, 99).map(function (h) { return net + h; }), ports = r.shuffle(range(0, 7)).map(function (i) { return low + i; }), mine = ports[0], rows = [], a = t - r.int(2, 6), b = t + r.int(2, 6), up = b, down = a, i, who;
        function put(port, dev, from, to) { rows.push({ port: port, at: dev, from: from, to: to }); }
        put(mine, at[0], a, b);
        for (i = 1; i < same; i += 1) {       // other devices get the same port earlier or later
          if (r.bool()) { down -= r.int(2, 5); put(mine, at[i], down - r.int(3, 7), down); down = rows[rows.length - 1].from; } else { up += r.int(2, 5); put(mine, at[i], up, up + r.int(3, 7)); up = rows[rows.length - 1].to; }
        }
        for (i = 1; i < open; i += 1) put(ports[i], at[8 - i], t - r.int(1, 9), t + r.int(1, 9));
        if (twice) { who = rows.filter(function (x) { return x.from < t && t < x.to; }); put(ports[5], r.pick(who).at, t - r.int(1, 9), t + r.int(1, 9)); }
        if (rows.length < 7) { i = t + r.int(4, 14); put(ports[6], r.pick(at), i, i + r.int(3, 8)); }
        if (rows.length < 7) { i = t - r.int(4, 14); put(ports[4], r.pick(at), i - r.int(3, 8), i); }
        rows.sort(function (x, y) { return x.from - y.from || x.port - y.port; });
        var live = rows.filter(function (x) { return x.from < t && t < x.to; }), lent = rows.filter(function (x) { return x.port === mine; });
        var one = function (l) { return l.map(function (x) { return x.at; }).filter(function (x, j, all) { return all.indexOf(x) === j; }); };
        if (one(live).length === one(lent).length || rows.some(function (x) { return x.from === t || x.to === t; })) return null;
        return { rows: rows, port: mine, who: at[0], live: live, liveOf: one(live), lent: lent, lentOf: one(lent) };
      });
      var day = r.int(2, 8), change = day + r.int(5, 8), end = change + r.int(5, 9), ask = when === 'before' ? r.int(day + 2, change - 1) : when === 'during' ? r.int(change + 1, end - 1) : end + r.int(1, 3), on = function (x) { return x + ' ' + month; };
      var shut = when === 'before' ? people : when === 'during' ? family : 0, later = {};
      later[people] = when === 'during' ? 'Who has this address on ' + on(ask) + '?' : 'Until when does the site shut the address out?';
      later[family] = when === 'before' ? 'Who has this address on ' + on(ask) + '?' : 'Until when does the site shut the address out?';
      later[people + family] = 'Do two houses have this address on the same day?';
      later[people - 1] = when === 'before' ? 'Everybody who is shut out counts here.' : later[people];
      later[family - 1] = when === 'during' ? 'Everybody who is shut out counts here.' : later[family];
      later[1] = 'Does the site shut out one person, or an address?';
      later[0] = 'Is the address shut out on ' + on(ask) + '? Who has it then?';
      return {
        spec: { time: t, port: d.port, rows: d.rows.map(function (x) { return [x.port, x.at, x.from, x.to]; }), people: people, family: family, days: [day, change, end, ask] },
        stem: [
          P('A site counts fireflies, and people type in how many they have seen. At ' + clock(t) + ' a message said ' + nf(number * 1000) + ' in place of ' + number + '. The site noted that it came from ' + mono(pub) + ', port ' + mono(d.port) + '.'),
          P('This address belongs to a students\u2019 home, and ' + people + ' people live there. When a line of its router ends, another device can get the port number.'),
          TABLE(['port', 'address inside', 'from', 'until'], d.rows.map(function (x) { return [mono(x.port), mono(x.at), clock(x.from), clock(x.to)]; }), 'All lines of the router that led to the site on that evening')
        ],
        parts: [
          part('From which device did the message come?', [[v4('address inside', d.who, d.lent.map(function (x) { return [x.at, 'This device had the port too. Was that at ' + clock(t) + '?']; }).concat(d.live.map(function (x) { return [x.at, 'This device had a line at ' + clock(t) + '. Which port was it?']; }), [[pub, 'The whole home has this address on the internet. Look into the lines of the router.']], d.rows.map(function (x) { return [x.at, 'Look for a line with the right port and the right time.']; })))]]),
          part('Say that the site had noted the time, and no port number. How many devices could it have been?', [[num('devices', d.liveOf.length, [[d.live.length, 'One device has two lines here. Count the devices.'], [1, 'How many lines are open at ' + clock(t) + '?']].concat(range(2, 10).map(function (v) { return [v, 'Go through the lines one by one. Is the line open at ' + clock(t) + '?']; })))]]),
          part('Say that it had noted the port number, and no time. How many devices could it have been?', [[num('devices', d.lentOf.length, range(1, 10).map(function (v) { return [v, 'Go through the lines one by one. Which devices had this port on that evening?']; }))]], { why: 'Only the address, the port and the time together lead to one device. And even then nobody knows who held it.' }),
          part('The site now shuts out ' + mono(pub) + '. How many people in the home are shut out, although they made no mistake?', [[num('people', people - 1, [[people, 'Did all of them make no mistake?'], [1, 'How many people share this address?'], [people - 2, 'How many people made the mistake?'], [0, 'Does the site see who sits behind the address?'], [d.liveOf.length - 1, 'Does the site shut out devices, or an address?'], [d.lentOf.length - 1, 'Does the site shut out devices, or an address?']])]]),
          part('The message came on ' + on(day) + ', and the site shuts the address out until the end of ' + on(end) + '. But on ' + on(change) + ' the provider gives the home another address, and lends the old one to a family of ' + family + '. How many people are shut out on ' + on(ask) + '?', [[num('people', shut, Object.keys(later).map(function (v) { return [Number(v), later[v]]; }))]], { why: 'The site shuts out an address, and not a person. So it hits whoever has the address on that day.' })
        ]
      };
    }
  });

  // ---------- question 7: an address that stays, or one that is lent ----------
  // [what sort of thing it is, its name, what goes on between it and the others, do the others call it first?]
  var GEAR = [
    ['wind', 'a wind meter on the roof', 'Every ten seconds the screen in the tower asks it for the wind.', true], ['wind', 'a wind meter on the hill', 'Every minute it sends the wind to a website.', false],
    ['show', 'a display in the hall', 'The tower sends it the times of the next flights.', true], ['show', 'a display in the cafe', 'Every minute it fetches the times of the next flights from a website.', false],
    ['camera', 'a camera at the landing field', 'The screen in the cafe asks it for its picture.', true], ['camera', 'a camera above the gate', 'Every hour it sends one photo to a website.', false],
    ['print', 'a printer at the desk', 'All computers of the club send their forms to it.', true], ['print', 'a photo printer in the shop', 'It fetches its photos from a website, one after the other.', false],
    ['sound', 'a loudspeaker in the hangar', 'The tower sends it the calls for the next flight.', true], ['sound', 'a radio in the cafe', 'It fetches its music from a website.', false],
    ['scales', 'the scales in the packing room', 'The computer at the desk asks them for the weight of each rucksack.', true], ['watch', 'the watch of a jumper', 'After each jump it sends the height to a website.', false],
    ['gate', 'the gate to the airfield', 'The tower tells it when to open.', true], ['tablet', 'the tablet of a pilot', 'Before each flight it fetches the weather from a website.', false]
  ];
  var STAYS = [1, 2, 1, 2, 3];
  kind('A2.3.1', {
    id: 'stays', q: 7, land: 3, form: 'Compare', tag: 'the device', keeps: 'one network, and the addresses that its router lends', list: range(0, 60),
    make: function (r, item) {
      var fixed = STAYS[item % 5], net = inside(r, Math.floor(item / 5) % 3), minutes = 3 + Math.floor(item / 5) % 4, guests = r.int(24, 80), lo = r.pick([50, 60, 100, 120, 150]), hi = lo + r.pick([49, 79, 99]), till = r.int(11, 40);
      var set = until(function () {
        var s = r.sample(GEAR, 3);
        return s.filter(function (g) { return g[3]; }).length === fixed && s.every(function (g, i) { return s.every(function (h, j) { return i === j || g[0] !== h[0] || item % 2; }); }) && s;
      });
      var TWO = ['static', 'dynamic'], ABC = ['A', 'B', 'C'];
      var ours = net.split('.'), far = ours.slice(0, 2).concat(String(Number(ours[2]) + r.pick([1, 2, 3])), '').join('.'), free = until(function () { var h = r.bool() ? r.int(2, lo - 1) : r.int(hi + 1, 253); return h > 1 && h < 254 && h !== till && h; });
      var right = net + free, lent = net + r.int(lo, hi), taken = net + r.pick([1, till]), away = far + free, options = r.shuffle([right, lent, taken, away]);
      return {
        spec: { devices: set.map(function (g) { return g[1]; }), net: net, lends: [lo, hi], taken: [1, till], options: options, minutes: minutes, guests: guests },
        stem: [
          P('A parachute club sets up the network on its airfield. Each device has either a dynamic address, which the router lends to it, or a static one, which somebody types in by hand.'),
          TABLE(['', 'device', 'what goes on'], set.map(function (g, i) { return [ABC[i], g[1], g[2]]; })),
          P('The network has the addresses from ' + mono(net + '1') + ' to ' + mono(net + '254') + '. The router has the first one, and the till in the shop has ' + mono(net + till) + '. The router lends out those from ' + mono(net + lo) + ' to ' + mono(net + hi) + '.')
        ],
        parts: [
          part('Which kind of address suits each device?', set.map(function (g, i) {
            var say = g[3] ? 'the others look for it at its address. What happens if it has another one tomorrow?' : 'does any other device look for it?';
            return [pick('device ' + ABC[i], TWO, g[3] ? 'static' : 'dynamic', [[g[3] ? 'dynamic' : 'static', 'Device ' + ABC[i] + ': ' + say]])];
          }), { why: 'A device needs an address that stays if others call it first. If it only calls others itself, any address will do.' }),
          part('The club also gets a server for its films, with a static address that is typed in by hand. Which one of these can it get?', [[
            pick('address of the server', options, right, [[lent, 'Could the router lend this one to another device?'], [taken, 'Which device has this one already?'], [away, 'Is this one of the addresses of the network?']])
          ]]),
          part('Typing in an address takes ' + minutes + ' minutes for each device. How long does it take for those of A to C that need a static address? And how long for A to C and the phones of ' + guests + ' visitors?', [[
            num('only those that need one', fixed * minutes, [1, 2, 3].map(function (n) { return [n * minutes, 'Only those that need one: count them in the first answer.']; }).concat([1, 2, 3].map(function (n) { return [n, 'Only those that need one: that is a number of devices. How many minutes does each one take?']; })), { u: 'minutes' }),
            num('all of them', (3 + guests) * minutes, [[guests * minutes, 'All of them: are A to C in this number?'], [(fixed + guests) * minutes, 'All of them: A to C are three devices.'], [3 + guests, 'All of them: that is the number of devices. How many minutes does each one take?'], [guests + 3 * minutes, 'All of them: the phones take time too.']], { u: 'minutes' })
          ]], { why: 'The phones of visitors come and go, and nobody calls them first. So nobody types in an address for them.' })
        ]
      };
    }
  });

  // ---------- question 9: the same code, opened in several places ----------
  // where a visitor can be: [the words in the table, the words on the map]
  var PLACE = {
    wifi: ['beside the tree, in the Wi-Fi of the arboretum', 'in the Wi-Fi'], mobile: ['beside the tree, with mobile data', 'mobile data'], home: ['at home', 'at home'],
    vpn: ['at home, by VPN in the network of the arboretum', 'at home, VPN'], cafe: ['in the cafe next door, in its Wi-Fi', 'in the cafe']
  };
  // who opens which sign. o: the old one with the private address, n: the new one with the public address
  var OPENS = [
    ['wifi o', 'mobile o', 'home n'], ['wifi o', 'cafe o', 'mobile o'], ['vpn o', 'mobile o', 'home o'], ['mobile n', 'home o', 'wifi o'], ['cafe o', 'vpn o', 'mobile n'],
    ['home o', 'mobile o', 'cafe n'], ['wifi o', 'vpn o', 'home o'], ['mobile n', 'home n', 'cafe o'], ['cafe n', 'home o', 'mobile o'], ['wifi o', 'home n', 'vpn o'],
    ['vpn o', 'cafe o', 'home o'], ['home o', 'cafe o', 'mobile o']
  ];
  kind('A2.3.1', {
    id: 'reach', q: 9, land: 3, form: 'Can or not?', tag: 'where the device is', keeps: 'one server, and two kinds of signs', list: range(0, 60),
    make: function (r, item) {
      var who = r.shuffle(OPENS[item % 12]).map(function (x) { var p = x.split(' '); return { at: p[0], sign: p[1] === 'o' ? 'old' : 'new' }; }), turn = Math.floor(item / 12), net = inside(r, turn % 3), here = net + hosts(r, 1, 20, 99)[0], pub = outside(r, 1)[0];
      var gets = function (p) { return p.sign === 'new' || p.at === 'wifi' || p.at === 'vpn'; }, YES = 'opens', NO = 'does not open';
      var comes = (item + turn) % 2 === 0, thing = r.pick(['printer', 'camera', 'television', 'lamp']), ASKED = ['the server of the arboretum', 'the ' + thing + ' of visitor 4', 'both of them', 'none of them'], asked = ASKED[comes ? 0 : 1];
      var nodes = { s: { at: [9, 0], kind: 'server', name: 'server', sub: here }, r: { at: [35, 0], kind: 'router', name: 'router', side: 'above', sub: pub }, c: { at: [35, 24], kind: 'cloud', name: 'the internet', side: 'left' } }, links = [{ a: 's', b: 'r' }, { a: 'r', b: 'c' }], spots = { left: null, mid: null, right: null };
      who.forEach(function (p, i) { if (p.at !== 'wifi' && p.at !== 'cafe') spots[{ mobile: 'left', home: 'mid', vpn: 'right' }[p.at]] = i; });
      who.forEach(function (p, i) { if (p.at === 'cafe') spots[spots.right === null ? 'right' : spots.left === null ? 'left' : 'mid'] = i; });
      who.forEach(function (p, i) {
        var k = 'v' + i, x = { left: 9, mid: 35, right: 61 }[Object.keys(spots).filter(function (s) { return spots[s] === i; })[0]];
        nodes[k] = { at: p.at === 'wifi' ? [61, 0] : [x, 56], kind: p.at === 'home' || p.at === 'vpn' ? 'laptop' : 'phone', name: 'visitor ' + (i + 1), sub: PLACE[p.at][1] };
        if (p.at === 'wifi') links.push({ a: 'r', b: k, kind: 'radio' });
        else if (p.at === 'vpn') links.push({ a: k, b: 'r', kind: 'tunnel' });
        else if (p.at === 'home') links.push({ a: 'c', b: k });
        else { nodes['m' + i] = { at: [x, 39], kind: p.at === 'cafe' ? 'ap' : 'tower' }; links.push({ a: 'c', b: 'm' + i }, { a: 'm' + i, b: k, kind: 'radio' }); }
      });
      var ABCD = ['A', 'B', 'C', 'D'], closed = 1 + (item + Math.floor(item / 3)) % 3, list = until(function () {
        var inner = r.shuffle([0, 1, 2]).map(function (w) { return inside(r, w) + r.int(3, 99); }), outer = outside(r, 3);
        if (outer.indexOf(pub) >= 0 || inner.indexOf(here) >= 0) return null;
        return r.shuffle(inner.slice(0, closed).map(function (a) { return [a, true]; }).concat(outer.slice(0, 4 - closed).map(function (a) { return [a, false]; })));
      }), wide = item % 4 < 2, fit = ABCD.filter(function (x, i) { return list[i][1] !== wide; });
      var place = function (p) { return p.at === 'wifi' || p.at === 'vpn' ? 'in which network is this device?' : p.sign === 'old' ? 'which address is on this sign, and through which network does this device ask?' : 'which address is on this sign, and what does the router do with a packet for it?'; };
      return {
        spec: { server: here, router: pub, visitors: who.map(function (p) { return [p.at, p.sign]; }), fourth: comes ? 'wifi' : 'home', thing: thing, list: list.map(function (x) { return x[0]; }), wide: wide },
        stem: [
          P('An arboretum is a garden of trees. Beside each tree stands a sign with a code, and the code opens a page on the server of the arboretum. The codes on the old signs hold the address ' + mono(here) + '. Those on the new signs hold ' + mono(pub) + ', and the router has a fixed line that sends such a visitor on to the server.'),
          MAP('The map', nodes, links, [{ around: ['s', 'r'].concat(who.map(function (p, i) { return p.at === 'wifi' ? 'v' + i : ''; }).filter(Boolean)), name: 'the arboretum', pad: 1.5 }]),
          TABLE(['', 'where', 'the code of'], who.map(function (p, i) { return ['visitor ' + (i + 1), PLACE[p.at][0], p.sign === 'old' ? 'an old sign' : 'a new sign']; }), 'Each visitor has a photo of one sign'),
          TABLE(['', 'address'], list.map(function (x, i) { return [ABCD[i], mono(x[0])]; }), 'Four more addresses')
        ],
        parts: [
          part('Does the page open for each visitor?', who.map(function (p, i) { var ok = gets(p); return [pick('visitor ' + (i + 1), [YES, NO], ok ? YES : NO, [[ok ? NO : YES, 'Visitor ' + (i + 1) + ': ' + place(p)]])]; }), { why: 'It does not matter who stands beside the tree. It matters in which network a device is, and which address it asks for.' }),
          part('Visitor 4 has a ' + thing + ' at home, and it has the address ' + mono(here) + ' too. Visitor 4 opens the code of an old sign ' + (comes ? 'beside the tree, in the Wi-Fi of the arboretum' : 'at home, without a VPN') + '. Which device is asked?', [[
            pick('this device is asked', ASKED, asked, [[ASKED[comes ? 1 : 0], 'In which network is visitor 4 at that moment?'], [ASKED[2], 'In how many networks is visitor 4 at that moment?'], [ASKED[3], 'May two devices have the same private address, if they are in two networks?']])
          ]], { why: 'A private address counts only inside one network, so two networks may use the same one. The device of the network that visitor 4 is in gets the packet.' }),
          part(wide ? 'Which of the addresses A to D could be in a code that works from everywhere?' : 'Which of the addresses A to D work only inside one network?', [[
            letters('letters', fit, ABCD, function (x) { return 'Address ' + x + ': does it stand in one of the three private ranges?'; })
          ]], { why: 'The private ranges are `10.0.0.0` to `10.255.255.255`, `172.16.0.0` to `172.31.255.255` and `192.168.0.0` to `192.168.255.255`.' })
        ]
      };
    }
  });

  // ---------- question 10: two versions side by side ----------
  var ROOMS = ['an old radio', 'a kettle', 'a door lock', 'a game console', 'a robot vacuum', 'a heater', 'a television', 'a fridge', 'a doorbell', 'a bathroom scale'], NAMES = ['acorn', 'walnut', 'comet', 'thimble', 'feather', 'marble', 'pebble', 'clover', 'tulip', 'magnet'];
  var SPEAKS = { 4: 'version 4', 6: 'version 6', 46: 'both' };
  kind('A2.3.1', {
    id: 'version', q: 10, land: 3, form: 'Like that also can?', tag: 'the version', keeps: 'three devices, four sites, and no translator', list: range(0, 60),
    make: function (r, item) {
      var ABCD = ['A', 'B', 'C', 'D'], third = [46, 4, 6][item % 3], grows = Math.floor(item / 3) % 2 ? 4 : 6;      // grows: the version that one site learns later
      var devices = r.shuffle([4, 6, third]), sites = r.shuffle([4, 6, 46, [4, 6, 46, 4, 6][Math.floor(item / 6) % 5]]), rooms = r.sample(ROOMS, 3), names = r.sample(NAMES, 4);
      var talk = function (a, b) { return String(a).split('').some(function (v) { return String(b).indexOf(v) >= 0; }); };
      var pairs = function (s) { return devices.reduce(function (n, d) { return n + s.filter(function (x) { return talk(d, x); }).length; }, 0); };
      var one = devices.indexOf(4), six = devices.indexOf(6), asks = [one, six].sort(), learns = r.pick(range(0, 4).filter(function (i) { return sites[i] === (grows === 6 ? 4 : 6); })), after = sites.map(function (s, i) { return i === learns ? 46 : s; });
      var now = pairs(sites), then = pairs(after), the = function (i) { return rooms[i].replace(/^an? /, 'the '); };
      var bits = 2 + item % 7, times = Math.pow(2, bits), least = 3 + (item * 5 + Math.floor(item / 7)) % 6, wanted = until(function () { var w = r.int(Math.pow(2, least - 1) + 1, Math.pow(2, least)); return (item % 5 === 0 ? w === Math.pow(2, least) : w < Math.pow(2, least)) && w; });
      return {
        spec: { devices: devices.map(String), sites: sites.map(String), asks: asks, learns: [learns, String(grows)], bits: bits, wanted: wanted },
        stem: [
          P('A holiday cottage has Wi-Fi that carries version 4 and version 6 of IP. Three devices in the cottage ask four sites on the internet. Nothing on the way translates from one version into the other.'),
          TABLE(['device', 'speaks'], devices.map(function (d, i) { return [rooms[i], SPEAKS[d]]; })),
          TABLE(['', 'site', 'speaks'], sites.map(function (s, i) { return [ABCD[i], names[i] + '.example', SPEAKS[s]]; }))
        ],
        parts: [
          part('Which of the sites A to D can these two devices not reach?', asks.map(function (d) {
            var right = ABCD.filter(function (x, i) { return !talk(devices[d], sites[i]); }), Name = the(d).charAt(0).toUpperCase() + the(d).slice(1);
            return [letters(the(d), right, ABCD, function (x) { return Name + ', site ' + x + ': is there a version that both speak?'; })];
          })),
          part('Three devices and four sites make 12 pairs. In how many pairs can the two talk to each other?', [[
            num('pairs', now, [[12 - now, 'Is that the number of pairs that can talk, or of those that cannot?'], [12, 'Do all of them have a version in common?'], [then, 'Go through the devices one by one, and count the sites for each.']].concat(range(1, 12).map(function (v) { return [v, 'Go through the devices one by one, and count the sites for each.']; })))
          ]]),
          part('Later, site ' + ABCD[learns] + ' speaks version ' + grows + ' as well. In how many pairs can the two talk then?', [[
            num('pairs', then, [[now, 'Which devices can talk to site ' + ABCD[learns] + ' now, and could not before?'], [12, 'Can every device talk to every site now?']].concat(range(1, 12).map(function (v) { return [v, 'Only one row of the table has changed. Count the devices that reach site ' + ABCD[learns] + ' now.']; })))
          ]], { why: 'A server that speaks both versions is reached by every device, whichever version the device speaks.' }),
          part('An address of version 4 has 32 bits. Imagine addresses with ' + (32 + bits) + ' bits. How many times as many would there be?', [[
            num('times as many', times, [[bits, 'That is the number of extra bits. What does each one do to the number of addresses?'], [2 * bits, 'Each extra bit doubles the number. Does it add two, or multiply by two?'], [times / 2, 'Double it once for each extra bit. Count the steps.'], [times * 2, 'Double it once for each extra bit. Count the steps.'], [bits * bits, 'Is that 2 multiplied by itself, once for each extra bit?'], [32 + bits, 'That is the number of bits. How many addresses do they make?']])
          ]]),
          part('How many extra bits are enough, at least, for ' + nf(wanted) + ' times as many addresses as with 32 bits?', [[
            num('extra bits', least, [[least - 1, 'How many times as many do so many bits give? Is that enough?'], [least + 1, 'That is enough. Would fewer do?'], [wanted, 'Does one bit add one address, or double their number?'], [Math.ceil(wanted / 2), 'Does one bit add two addresses, or double their number?'], [32 + least, 'That is the length of the whole address. How many of them are extra?'], [1, 'How many times as many addresses does one bit give?'], [2, 'How many times as many addresses do two bits give?']])
          ]], { why: 'Each bit doubles the number of addresses. So ' + (least - 1) + ' extra bits give ' + nf(Math.pow(2, least - 1)) + ' times as many, and ' + least + ' give ' + nf(Math.pow(2, least)) + ' times as many.' })
        ]
      };
    }
  });
});
