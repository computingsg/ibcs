/* The fresh questions of unit A2.1.3, network devices. Only the page of this unit loads this script: see "Fresh questions" in site/README.md.
   This unit prints no code. tools/fresh/a2_0103.py answers each question again: with code/six_helpers.py, the model that the unit's pages
   were made from, where it can, and else by following a message from device to device. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, seq = K.seq, P = K.P, TABLE = K.TABLE, nf = K.nf, many = K.many, range = K.range;
  K.listings('A2.1.3', {}, {});
  function until(f) { var tries = 0, x; do { x = f(); tries += 1; if (tries > 60000) throw new Error('no question after 60,000 tries'); } while (!x); return x; }
  function setOf(l, a, wrong) { var f = seq(l, a, wrong); f.set = true; return f; }   // a list whose order does not count
  function and(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function has(a, x) { return a.indexOf(x) >= 0; }
  function others(all, x) { return all.filter(function (y) { return y !== x; }); }
  // the last two digits of some MAC addresses: one digit and one letter each, so that no one takes them for a number
  function codes(r, k) {
    var out = [];
    while (out.length < k) { var d = String(r.int(1, 9)), l = r.pick(['A', 'B', 'C', 'D', 'E', 'F']), c = r.bool() ? d + l : l + d; if (!has(out, c)) out.push(c); }
    return out;
  }
  function map(nodes, links, zones, cap) { return { t: 'network', items: [{ p: 'net', cap: cap, nodes: nodes, links: links, zones: zones }] }; }
  var LOOK = { laptop: 'laptop', printer: 'printer', camera: 'camera', till: 'tablet', screen: 'screen', server: 'server', tablet: 'tablet', phone: 'phone', speaker: 'speaker' };   // the shape of each device
  var MADE = 'Every MAC address here begins with `00-00-5E-00-53`, so the table shows only its last two digits.';

  // ---------- question 1: two rooms, two networks, and a router between them ----------
  var ROOMS = [
    ['A hospital for dolls', 'workshop', 'shop'], ['A maker of rattan chairs', 'workshop', 'showroom'], ['A maker of neon signs', 'workshop', 'office'],
    ['A soap maker', 'kitchen', 'shop'], ['A mushroom farm', 'packing room', 'office'], ['A maker of parasols', 'attic', 'shop']
  ];
  // Of the 60, one message stays in the network and one leaves it in 40 (each of them first in 20), both leave it in 10, both stay in 10
  var LEAVES = [[0, 1], [1, 0], [1, 1], [0, 1], [1, 0], [0, 0]];
  kind('A2.1.3', {
    id: 'way', q: 1, land: 1, form: 'Trace', tag: 'the address', keeps: 'the sender, two switches and a router', list: range(0, 60),
    make: function (r, item) {
      var place = ROOMS[(item + Math.floor(item / 6)) % 6], out = LEAVES[item % 6], left = Math.floor(item / 6) % 2 === 0, rooms = left ? [place[1], place[2]] : [place[2], place[1]];   // rooms[0] is where the sender stands
      var third = until(function () { var a = r.int(42, 69), b = r.int(42, 69); return a !== b && [a, b]; }), tags = codes(r, 7), names = r.sample(['laptop', 'printer', 'camera', 'till', 'screen', 'server'], 5), hosts = r.sample(range(11, 99), 5);
      function device(i) { var n = i < 3 ? 0 : 1; return { name: names[i], net: n, ip: '192.168.' + third[n] + '.' + hosts[i], mac: tags[i] }; }
      var D = range(0, 5).map(device), card = [tags[5], tags[6]], me = D[0], near = r.shuffle([D[1], D[2]]), far = r.shuffle([D[3], D[4]]), to = out.map(function (o) { return (o ? far : near).shift(); });
      // the three devices round the sender and the two others, each with its switch; the sender's network stands on the left or on the right
      var X = left ? [6.5, 18.5, 30.5, 54.5, 66.5, 18.5, 42.5, 60.5] : [66.5, 54.5, 42.5, 18.5, 6.5, 54.5, 30.5, 12.5], nodes = {}, one = left ? '1' : '2', two = left ? '2' : '1';
      D.forEach(function (d, i) { nodes['d' + i] = { at: [X[i], 10], kind: LOOK[d.name], name: d.name, side: 'above' }; });
      nodes.S = { at: [X[5], 27], kind: 'switch', name: 'switch ' + one }; nodes.R = { at: [X[6], 27], kind: 'router', name: 'router' }; nodes.T = { at: [X[7], 27], kind: 'switch', name: 'switch ' + two };
      var links = range(0, 5).map(function (i) { return { a: 'd' + i, b: i < 3 ? 'S' : 'T' }; }).concat([{ a: 'S', b: 'R' }, { a: 'R', b: 'T' }]);
      function rows(n) { return D.filter(function (d) { return d.net === n; }).map(function (d) { return [d.name, d.ip, d.mac]; }).concat([['router, card in the ' + rooms[n], '192.168.' + third[n] + '.1', card[n]]]); }
      var ALL = tags.slice().sort(), AB = ['A', 'B'], the = 'the ' + me.name, WHICH = ['both of them', 'only A', 'only B', 'neither of them'], sees = out[0] ? (out[1] ? 0 : 1) : (out[1] ? 2 : 3);
      function named(c) { return c === card[0] ? 'near' : c === card[1] ? 'far' : D.filter(function (d) { return d.mac === c; })[0]; }
      function leaving(i) {
        var M = 'Message ' + AB[i] + ', when it leaves: ', right = out[i] ? card[0] : to[i].mac;
        return pick('message ' + AB[i], ALL, right, ALL.map(function (c) {
          var w = named(c);
          return [c, M + (w === me ? 'that is the card of ' + the + ' itself. Who takes the message next?'
            : w === to[i] ? 'is the ' + w.name + ' in the same network as ' + the + '? Compare the first three numbers of the two IP addresses.'
            : w === 'near' || (w === 'far' && !out[i]) ? 'does this message have to leave the network? Compare the first three numbers of the two IP addresses.'
            : w === 'far' ? 'the router has two cards. With which one is it in the ' + rooms[0] + '?'
            : 'that is the card of the ' + w.name + '. Has the ' + w.name + ' anything to do with this message?')];
        }));
      }
      function path(i) {
        var M = 'Message ' + AB[i] + ': ', right = out[i] ? [one, 'R', two] : [one];
        return seq('message ' + AB[i], right, out[i]
          ? [[[one], M + 'is the ' + to[i].name + ' on the same switch as ' + the + '?'], [[one, two], M + 'who knows the way from one network to the other?'], [[one, 'R'], M + 'who hands it to the ' + to[i].name + '?'], [['R', two], M + 'who gets it first from ' + the + '?'], [['R'], M + 'who stands between the router and each device?'], [[two, 'R', one], M + 'begin at ' + the + '.']]
          : [[[one, 'R', two], M + 'does it have to leave the network?'], [[one, 'R'], M + 'does it have to leave the network?'], [[one, 'R', one], M + 'does it have to leave the network?'], [['R'], M + 'does it have to leave the network?'], [[two], M + 'on which switch are these two devices?']]);
      }
      function arriving(i) {
        var M = 'Message ' + AB[i] + ', when it arrives: ';
        return pick('message ' + AB[i], ALL, to[i].mac, ALL.map(function (c) {
          var w = named(c);
          return [c, M + (w === me ? 'that is the card of ' + the + ', which sent it.' : w === 'near' || w === 'far' ? 'that is a card of the router. Who takes the message at the end of its way?' : 'that is the card of the ' + w.name + '. Look for the IP address of this message in the table.')];
        }));
      }
      function steps(i) { return out[i] ? [[AB[i], me.name + ' to router', card[0]], [AB[i], 'router to ' + to[i].name, to[i].mac]] : [[AB[i], me.name + ' to ' + to[i].name, to[i].mac]]; }
      function reason(i) { return 'Message ' + AB[i] + (out[i] ? ' is for another network, 192.168.' + third[1] + ', so the router gets it first, at its card in the ' + rooms[0] + '.' : ' stays in the network 192.168.' + third[0] + ', so it goes straight to the ' + to[i].name + '.'); }
      return {
        spec: { nets: [0, 1].map(function (n) { return { switch: n ? two : one, router: card[n], devices: D.filter(function (d) { return d.net === n; }).map(function (d) { return [d.name, d.ip, d.mac]; }) }; }), from: me.ip, to: to.map(function (d) { return d.ip; }) },
        stem: [
          P(place[0] + ' has two small networks, one in the ' + place[1] + ' and one in the ' + place[2] + '. A router joins them, with a network interface card in each. The first three numbers of an IP address name the network.'),
          map(nodes, links, [{ around: ['d0', 'd1', 'd2', 'S'], name: rooms[0] }, { around: ['d3', 'd4', 'T'], name: rooms[1] }], 'The two networks'),
          P(MADE),
          TABLE(['device', 'IP address', 'MAC address'], left ? rows(0).concat(rows(1)) : rows(1).concat(rows(0))),
          P('The ' + me.name + ' sends two messages: **A** to ' + to[0].ip + ' and **B** to ' + to[1].ip + '.')
        ],
        parts: [
          part('Each message carries the MAC address of the card that takes it next. A switch only passes it on, and changes nothing. Which MAC address is on it when it leaves the ' + me.name + '?', [[leaving(0), leaving(1)]], { why: reason(0) + ' ' + reason(1) }),
          part('Who passes it on, in order? Type 1 and 2 for the switches, and R for the router.', [[path(0), path(1)]]),
          part('Which one is on it when it arrives?', [[arriving(0), arriving(1)]], { show: [TABLE(['message', 'part of the way', 'MAC address on it'], steps(0).concat(steps(1)))] }),
          part('Which of the two does the router pass on?', [[pick('the router passes on', WHICH, WHICH[sees], WHICH.map(function (w) { return [w, 'The router: which of the two messages has to leave its network?']; }))]])
        ]
      };
    }
  });

  // ---------- question 2: a switch that is new, and its table fills ----------
  var FARMS = ['A frog farm', 'A quail farm', 'A koi farm', 'A snail farm', 'A candle maker'], ON = ['camera', 'till', 'laptop', 'printer', 'screen', 'server'];
  // [devices, the message after which the table is complete, 0 if it is not complete]: 60 in all, and in 20 of them an address is still missing at the end
  var FILLS = [[4, 4], [4, 5], [4, 6], [5, 5], [5, 6], [6, 6], [4, 0], [5, 0], [6, 0], [4, 5], [5, 6], [5, 0]];
  kind('A2.1.3', {
    id: 'learn', q: 2, land: 1, form: 'Predict', tag: 'the helper', keeps: 'one switch and its two rules', list: range(0, 60),
    make: function (r, item) {
      var n = FILLS[item % 12][0], want = FILLS[item % 12][1], farm = FARMS[(item + Math.floor(item / 5)) % 5], names = r.shuffle(r.sample(ON, n - 1).concat(['router'])), tags = codes(r, n);
      function play(list) {
        var table = [], done = 0, rows = list.map(function (m, i) { var fresh = !has(table, m[0]), before = table.slice(); if (fresh) table.push(m[0]); if (!done && table.length === n) done = i + 1; return { from: m[0], to: m[1], before: before, known: has(table, m[1]), copies: has(table, m[1]) ? 1 : n - 1, fresh: fresh }; });
        return { rows: rows, done: done, missing: tags.filter(function (t) { return !has(table, t); }) };
      }
      var it = until(function () {
        var list = range(0, 6).map(function () { var two = r.sample(tags, 2); return [two[0], two[1]]; }), p = play(list), one = p.rows.filter(function (x) { return x.known; }).length;
        return p.done === want && one >= 2 && one <= 4 && p.rows.some(function (x) { return !x.fresh; }) === (want !== 6 || n !== 6) && !list.some(function (m, i) { return i && m.join() === list[i - 1].join(); }) && Object.assign(p, { list: list });
      });
      function copies(i) {
        var x = it.rows[i], M = 'Message ' + (i + 1) + ': ';
        return num('message ' + (i + 1), x.copies, x.known
          ? [[n - 1, M + 'is ' + x.to + ' in the table by now?'], [n, M + 'is ' + x.to + ' in the table by now?'], [0, M + 'the switch knows the port. What does it do with the message?'], [2, M + 'how many copies go out at one port?']]
          : [[1, M + 'has ' + x.to + ' sent a message yet? Only then is it in the table.'], [n, M + 'does a copy go back to the sender?'], [n - 2, M + 'the port of the sender is the only one without a copy.'], [0, M + 'the switch does not know the port. What does the second rule say then?']]);
      }
      var fresh = it.rows.map(function (x) { return x.fresh ? x.from : 'none'; }), seen = [], got = it.rows.map(function (x) { if (has(seen, x.to)) return 'none'; seen.push(x.to); return x.to; });
      return {
        spec: { ports: tags, messages: it.list },
        stem: [
          P(farm + ' gets a new switch with ' + n + ' ports, and its table is still empty. ' + MADE),
          TABLE(['port', 'device', 'MAC address'], names.map(function (x, i) { return [String(i + 1), x, tags[i]]; })),
          P('For every message, the switch follows two rules. **1** It writes down the MAC address of the **sender**, and the port from which the message came. **2** Is the MAC address of the receiver in its table? Then one copy goes out, at that port. If not, one copy goes out at each of the other ' + (n - 1) + ' ports.'),
          TABLE(['message', 'from', 'to'], it.list.map(function (m, i) { return [String(i + 1), m[0], m[1]]; }))
        ],
        parts: [
          part('How many copies does the switch send out?', [[0, 1, 2].map(copies), [3, 4, 5].map(copies)]),
          part('What is new in the table after each message? Type six entries: a MAC address, or none.', [
            [seq('new in the table', fresh, [[got, 'New in the table: does the first rule write down the sender or the receiver?'], [it.rows.map(function (x) { return x.from; }), 'New in the table: if a sender is there already, nothing is new.'], [it.rows.map(function (x) { return x.to; }), 'New in the table: does the first rule write down the sender or the receiver?'], [fresh.filter(function (x) { return x !== 'none'; }), 'New in the table: type one entry for each of the six messages.']])]
          ], { show: [TABLE(['message', 'in the table before it', 'copies', 'new'], it.rows.map(function (x, i) { return [String(i + 1), x.before.length ? x.before.join(', ') : 'nothing', String(x.copies), fresh[i]]; }))] }),
          part('After which message is the table complete? Type 0 if an address is still missing after message 6.', [
            [num('complete after message', it.done, range(0, 7).filter(function (k) { return k !== it.done; }).map(function (k) { return [k, 'Complete: ' + (k ? 'has every device sent a message by then, and not before?' : 'which devices have sent a message, and which have not?')]; }))]
          ], { why: it.done ? 'A device gets into the table when it sends a message. The last one to do so is ' + it.rows[it.done - 1].from + ', with message ' + it.done + '.' : 'A device gets into the table when it sends a message, and ' + and(it.missing) + (it.missing.length === 1 ? ' has' : ' have') + ' sent none.' })
        ]
      };
    }
  });

  // ---------- question 3: a big file, by a hub and by a switch ----------
  // [the place, what is sent, its size in MB, from and to, in steps of]
  var FILES = [
    ['a studio that dubs films', 'the sound of a film', [150, 900], 10], ['a studio for audiobooks', 'a chapter of a novel', [40, 150], 5], ['a museum', 'the scan of a mummy', [400, 3000], 100],
    ['an office that plans rope bridges', 'the drawing of a bridge', [20, 120], 5], ['an archive of accordion music', 'the recording of an old accordion', [30, 200], 10]
  ];
  kind('A2.1.3', {
    id: 'copies', q: 3, land: 1, form: 'Compare', tag: 'the box', keeps: 'the computers and what they send', list: range(0, 60),
    make: function (r, item) {
      var f = FILES[item % 5], n = r.int(5, 32), size = f[3] * r.int(f[2][0] / f[3], f[2][1] / f[3]), m = until(function () { var x = r.int(3, 20); return x !== n - 1 && x !== n && x; }), n2 = until(function () { var x = r.int(5, 32); return Math.abs(x - n) > 2 && x; }), hub2 = (n2 - 1) * size;
      var H = 'The hub: ', S = 'The switch: ', hub = (n - 1) * size;
      return {
        spec: { computers: n, size: size, messages: m, left: hub2 },
        stem: [
          P('In ' + f[0] + ', ' + n + ' computers are connected to one box. One of them sends another one ' + f[1] + ', a file of ' + nf(size) + ' MB.'),
          P('**Is the box a hub?** Then it keeps no table, and always sends a copy to each of the others. **Is it a switch?** Then it has a table, and here all ' + n + ' computers are in it already.')
        ],
        parts: [
          part('How many MB leave the box for this file?', [
            [num('a hub', hub, [[n * size, H + 'does the computer that sends the file get a copy too?'], [size, H + 'how many computers get a copy?'], [n - 1, H + 'that is how many computers get a copy. How big is each copy?'], [(n - 2) * size, H + 'the computer that the file is for gets a copy as well.']], { u: 'MB' })],
            [num('a switch', size, [[hub, S + 'does it need a copy for everybody?'], [n * size, S + 'does it need a copy for everybody?'], [0, S + 'how does the file get to the other computer?'], [2 * size, S + 'count what leaves the box, and not what comes in.']], { u: 'MB' })]
          ], { why: 'The hub sends out ' + (n - 1) + ' × ' + nf(size) + ' = ' + nf(hub) + ' MB. The switch sends the file out once.' }),
          part('How many computers get a copy of the file although it is not for them?', [
            [num('a hub', n - 2, [[n - 1, H + 'for one of these computers the file is meant.'], [n, H + 'leave out the sender, and the one that the file is for.'], [0, H + 'does it look for whom the file is?']]), num('a switch', 0, [[n - 2, S + 'at how many ports does it send the file out?'], [1, S + 'who sits at the port where the copy goes out?'], [n - 1, S + 'at how many ports does it send the file out?']])]
          ]),
          part('Then come ' + m + ' short messages, each from one computer to one other. How many copies leave the box for them?', [
            [num('a hub', m * (n - 1), [[m, H + 'does one copy for each message do?'], [m * n, H + 'does a copy go back to the sender?'], [n - 1, H + 'that is for one message.'], [m + n - 1, H + 'each of the messages goes to all the others.']]), num('a switch', m, [[m * (n - 1), S + 'does it send a copy to all the others?'], [1, S + 'that is for one message.'], [0, S + 'how do the messages get to the others?']])]
          ], { why: 'The hub makes ' + (n - 1) + ' copies of each message, and ' + m + ' × ' + (n - 1) + ' = ' + nf(m * (n - 1)) + '.' }),
          part('In another room, a hub sends out ' + nf(hub2) + ' MB in all when a file of the same size goes from one computer to another.', [
            [num('computers on this hub', n2, [[n2 - 1, 'The other room: that is how many get a copy. Who is missing?'], [n2 - 2, 'The other room: count the sender too, and the one that the file is for.'], [n2 + 1, 'The other room: divide first. Who gets no copy?']])]
          ], { why: nf(hub2) + ' ÷ ' + nf(size) + ' = ' + (n2 - 1) + ' copies. The computer that sends the file gets none, so there are ' + (n2 - 1) + ' + 1 = ' + n2 + '.' })
        ]
      };
    }
  });

  // ---------- question 6: lines from seven logs, and nobody has signed ----------
  var SEVEN = ['firewall', 'gateway', 'modem', 'network interface card', 'router', 'switch', 'wireless access point'];
  // M is the end of a MAC address, p a port, H an address of a network of the house, O one from outside
  var LINES = {
    'switch': ['MAC address M is behind port p. One copy, out at port p.', 'MAC address M is not in my table yet. One copy out at each of the other ports.', 'New in my table: MAC address M, at port p.', 'The cable at port p is out. I take MAC address M off my table.'],
    router: ['For H. That is my other network, so it goes out there, with a new MAC address.', 'For O. That is none of my networks. On to the next router.', 'Two ways lead to the network of O. I take the better one.', 'For O, but I know no way there. I send it no further.'],
    'wireless access point': ['A phone wants to join by radio, and its password is right.', 'Two tablets sent at the same moment, on the same radio channel. I understood neither.', 'A laptop went down to the cellar. I do not hear it any more.', 'Too many neighbours on my radio channel. I change to another one.'],
    firewall: ['From O, and nobody in here asked for it. Stopped.', 'From O: an answer to a question from in here. Let in.', 'For the web server, and rule 2 allows that. Let in.', 'None of my rules lets this in. Stopped.'],
    modem: ['In: light from the line of the provider. Out: electrical signals.', 'In: 0s and 1s. Out: tones for the telephone line.', 'What does it say? No idea. I only put it onto another signal.', 'The line crackles today. I still get every 0 and 1 out of it.'],
    gateway: ['The lamps obey another protocol. I read the order, and wrote it again in theirs.', 'In: a text message from a phone. Out: the same words as an email.', 'The lift has a protocol of its own. I translated its answer for the computers.', 'I read the whole message, and wrote it again in the protocol of the other side.'],
    'network interface card': ['For MAC address M. That is me, so I take it.', 'For MAC address M. That is not me, so I leave it.', 'My computer sends something. I put my own MAC address on it as the sender.', 'I listen for MAC address M. When something comes for it, I tell my computer.']
  };
  var ASKS = {   // what leads to the device, for a line that is not understood
    'switch': 'which address does it read, and where does the copy go?', router: 'which address does it read, and what does it choose?', 'wireless access point': 'how do these devices reach it?', firewall: 'what does it decide here?',
    modem: 'what has changed, the words or the signal?', gateway: 'did it only pass the message on, or what else did it do?', 'network interface card': 'is this a device of its own, or a part of a computer?'
  };
  var JOBS = {
    'switch': 'keeps a table of MAC addresses and ports', router: 'reads the IP address to find the way to another network', 'wireless access point': 'lets devices join the network without a cable', firewall: 'holds each message against a list of rules',
    modem: 'changes the form of a signal and reads no address', gateway: 'has to understand the whole message, and two protocols', 'network interface card': 'sits inside each computer that joins the network'
  };
  var HOUSES = ['a thermal bath', 'a ballet school', 'a flower auction', 'a perfume factory', 'a maker of umbrellas'];
  // Of the 60, six different kinds of device wrote in 20, one kind wrote twice in 20, two kinds wrote twice in 20
  kind('A2.1.3', {
    id: 'log', q: 6, land: 2, form: 'Gostan', tag: 'backwards', keeps: 'seven devices, one job each', list: range(0, 60),
    make: function (r, item) {
      var order = r.shuffle(SEVEN), twice = item % 3, who = order.slice(0, 6 - twice).concat(order.slice(0, twice)), used = {}, turned = r.shuffle(who);
      var M = codes(r, 6), lines = turned.map(function (d, i) {
        var k = until(function () { var x = r.int(0, 3); return !(used[d] || []).some(function (y) { return y === x; }) && [x]; })[0];
        (used[d] = used[d] || []).push(k);
        return LINES[d][k].replace(/\bM\b/g, M[i]).replace(/\bport p\b/g, 'port ' + r.int(2, 8) + '').replace(/\bH\b/, '192.168.' + r.int(42, 69) + '.' + r.int(11, 98)).replace(/\bO\b/, r.pick(['192.0.2.', '198.51.100.', '203.0.113.']) + r.int(11, 98));
      });
      lines = lines.map(function (x) { var p = / port (\d)/.exec(x); return p ? x.replace(/ port \d/g, ' port ' + p[1]) : x; });   // the same port in both halves of a line
      var job = item % 2 ? r.pick(order.slice(6 - twice)) : r.pick(who);
      function line(i) { return pick('line ' + (i + 1), SEVEN, turned[i], SEVEN.map(function (d) { return [d, 'Line ' + (i + 1) + ': ' + ASKS[turned[i]]]; })); }
      return {
        spec: { lines: lines, job: JOBS[job] },
        stem: [
          P('In the network of ' + HOUSES[(item + Math.floor(item / 5)) % 5] + ' there are devices of seven kinds, and each one writes down what it does. Here are six lines, and nobody has signed. Some kinds of device may have written two of them, and some none. Every MAC address here begins with `00-00-5E-00-53`, so a line shows only its last two digits.'),
          TABLE(['', 'the line'], lines.map(function (x, i) { return [String(i + 1), x]; }))
        ],
        parts: [
          part('Which kind of device wrote it?', [[line(0), line(1)], [line(2), line(3)], [line(4), line(5)]]),
          part('And which kind of device does this?', [[pick(JOBS[job], SEVEN, job, SEVEN.map(function (d) { return [d, 'This job: what does each device read, what does it decide, and what does it change?']; }))]])
        ]
      };
    }
  });
  // ---------- question 7: the rules of a firewall, from the top ----------
  var HOLDERS = ['An archive of old maps', 'A folk dance club', 'A maker of brooms', 'An ice hotel', 'A chess museum'];
  function ruleText(q) { return q.k === 'ask' ? 'answers a question from inside' : q.k === 'web' ? 'is for the web server' : q.k === 'mail' ? 'is for the mail server' : q.k === 'from' ? 'comes from ' + q.x : q.k === 'net' ? 'comes from the network ' + q.x : 'anything else'; }
  function fits(q, m) { return q.k === 'ask' ? m.asked : q.k === 'web' ? m.to === 'web server' : q.k === 'mail' ? m.to === 'mail server' : q.k === 'from' ? m.from === q.x : q.k === 'net' ? m.from.indexOf(q.x + '.') === 0 : true; }
  function decides(rules, m) { for (var i = 0; i < rules.length; i++) if (fits(rules[i], m)) return i; }
  // how many of the four messages the new rule changes: none in 20 of the 60, one in 25, two in 15
  var TURNS = [0, 1, 2, 1, 0, 1, 2, 1, 0, 1, 0, 2];
  // how many rules stand above the first one that can let in something from the address of the new rule: 0 in 20, 1 in 25, 2 in 15
  var ABOVE = [0, 1, 1, 2, 0, 1, 1, 2, 0, 1, 0, 2, 1, 0, 2];
  kind('A2.1.3', {
    id: 'rules', q: 7, land: 2, form: 'Zhng it', tag: 'the guard', keeps: 'one list, and the first rule that fits', list: range(0, 60),
    make: function (r, item) {
      var it = until(function () {
        var nets = r.shuffle(['192.0.2', '198.51.100', '203.0.113']), tail = r.sample(range(11, 99), 4), X = nets[0] + '.' + tail[0], Y = nets[1] + '.' + tail[1], N = nets[2], Z = N + '.' + tail[2], O = nets[0] + '.' + tail[3];
        var extra = r.pick([['from', 'net'], ['from', 'mail'], ['net', 'mail']]).map(function (k) { return k === 'from' ? { k: k, x: X, lets: false } : k === 'net' ? { k: k, x: N, lets: extraLets(r) } : { k: k, lets: true }; });
        if (!extra.some(function (q) { return !q.lets; })) return null;
        var rules = r.shuffle([{ k: 'ask', lets: true }, { k: 'web', lets: true }].concat(extra)).concat([{ k: 'rest', lets: false }]);
        var froms = r.shuffle([Y, r.pick([Y, O]), r.pick([X, Z]), r.pick([X, Z, Y])]), M = froms.map(function (f) { var to = r.pick(['web server', 'web server', 'mail server', 'laptop', 'laptop', 'printer']); return { from: f, to: to, asked: to === 'laptop' && r.bool(0.7) }; });
        if (range(0, 4).some(function (i) { return range(0, i).some(function (j) { return M[i].from === M[j].from && M[i].to === M[j].to && M[i].asked === M[j].asked; }); })) return null;
        var by = M.map(function (m) { return decides(rules, m); }), inside = by.map(function (i) { return rules[i].lets; });
        if (!has(inside, true) || !has(inside, false) || by.filter(function (b, i) { return by.indexOf(b) === i; }).length < 3) return null;
        // the order has to matter: some message fits two rules above the last one, of which one lets it in and the other does not
        if (!M.some(function (m) { var f = rules.slice(0, 4).filter(function (q) { return fits(q, m); }); return f.some(function (q) { return q.lets; }) && f.some(function (q) { return !q.lets; }); })) return null;
        var top = range(0, 5).filter(function (i) { var q = rules[i]; return q.lets && !(q.k === 'net'); })[0];
        if (top !== ABOVE[item % 15]) return null;
        var at = r.int(1, 6), now = rules.slice(0, at - 1).concat([{ k: 'from', x: Y, lets: false }], rules.slice(at - 1)), turned = range(0, 4).filter(function (i) { return now[decides(now, M[i])].lets !== inside[i]; });
        if (turned.length !== TURNS[(item + Math.floor(item / 12)) % 12] || !M.some(function (m, i) { return m.from === Y && inside[i]; })) return null;
        return { rules: rules, M: M, by: by, inside: inside, Y: Y, at: at, turned: turned, top: top + 1, now: now };
      });
      function verdict(i) { return pick('message ' + (i + 1), ['let in', 'stopped'], it.inside[i] ? 'let in' : 'stopped', [[it.inside[i] ? 'stopped' : 'let in', 'Message ' + (i + 1) + ': go through the rules from the top. Which is the first one that fits?']]); }
      function number(i) {
        var S = 'Message ' + (i + 1) + ', the rule: ', b = it.by[i];
        return num('message ' + (i + 1) + ', by rule', b + 1, range(0, 5).filter(function (k) { return k !== b; }).map(function (k) { return [k + 1, S + (fits(it.rules[k], it.M[i]) ? 'this one fits too. Does one above it fit already?' : 'does this one fit? Look at all three columns of the message.')]; }));
      }
      var NEW = '**It comes from ' + it.Y + ': stop.**', names = it.turned.map(function (i) { return String(i + 1); }), ys = range(0, 4).filter(function (i) { return it.M[i].from === it.Y; }).map(function (i) { return String(i + 1); });
      return {
        spec: { rules: it.rules.map(function (q) { return [ruleText(q), q.lets ? 'let in' : 'stop']; }), messages: it.M.map(function (m) { return [m.from, m.to, m.asked ? 'yes' : 'no']; }), address: it.Y, at: it.at },
        stem: [
          P(HOLDERS[(item + Math.floor(item / 5)) % 5] + ' has a web server and a mail server of its own. Its firewall holds each message from outside against a list of rules, from the top. The first rule that fits counts. The first three numbers of an address name the network.'),
          TABLE(['rule', 'the message', 'then'], it.rules.map(function (q, i) { return [String(i + 1), ruleText(q), q.lets ? 'let in' : 'stop']; })),
          P('Four messages come. The last column tells which of them answer a question from inside.'),
          TABLE(['', 'from', 'for', 'answer?'], it.M.map(function (m, i) { return ['**' + (i + 1) + '**', m.from, m.to, m.asked ? 'yes' : 'no']; }))
        ],
        parts: [
          part('What happens to each message, and which rule decides it?', [[verdict(0), number(0), verdict(1), number(1)], [verdict(2), number(2), verdict(3), number(3)]], { show: [TABLE(['message', 'rules that fit', 'the first', 'result'], it.M.map(function (m, i) { return [String(i + 1), and(range(0, 5).filter(function (k) { return fits(it.rules[k], m); }).map(function (k) { return String(k + 1); })), String(it.by[i] + 1), it.inside[i] ? 'let in' : 'stopped']; }))] }),
          part('The list gets one more rule: ' + NEW + ' It comes in as number ' + it.at + (it.at < 6 ? ', and the rules from there on move down by one' : ', at the end of the list') + '. The same four messages come again. For which of them is the result different now? Type their numbers, or none.', [
            [setOf('a different result for', names.length ? names : ['none'], [names.length ? [['none'], 'The new rule: go through the longer list with the messages from ' + it.Y + '.'] : [ys, 'The new rule: for these messages, does a rule above it fit already?']].concat(names.length && ys.length > names.length ? [[ys, 'The new rule: does one of the rules above it fit one of these messages already?']] : []))]
          ], { why: it.turned.length ? 'In the longer list, the new rule is the first one that fits ' + (names.length === 1 ? 'message ' : 'the messages ') + and(names) + '.' : 'Every message from ' + it.Y + ' meets another rule first, and that one decides.' }),
          part('From now on, the new rule has to stop **everything** that comes from ' + it.Y + ', whoever it is for, and even if it is an answer. What is the highest number that the rule can have?', [
            [num('highest number', it.top, range(1, 7).filter(function (k) { return k !== it.top; }).map(function (k) { return [k, k < it.top ? 'The highest number: that works. Could the rule stand further down as well?' : 'The highest number: could a rule above it let in something from ' + it.Y + '?']; }))]
          ], { why: 'Rule ' + it.top + ' of the first list is the first one that can let in something from ' + it.Y + '. The new rule has to stand above it, so it gets this number itself.' })
        ]
      };
    }
  });
  function extraLets(r) { return r.bool(0.4); }

  // ---------- question 9: one box that is four devices, and the modem in front of it ----------
  var SHOPS = ['a tattoo studio', 'a piano tuner', 'a calligrapher', 'an upholsterer', 'a sign painter'];
  var PARTS = ['modem', 'firewall', 'router', 'switch', 'ap'];   // from the line of the provider inwards
  var ROLE = { modem: 'changes the signals of the long line into those of a computer, and back', firewall: 'checks what comes in from outside', router: 'reads the IP address, and finds the way to other networks', 'switch': 'reads the MAC address, and hands a message on at the right port', ap: 'lets devices join without a cable' };
  kind('A2.1.3', {
    id: 'parts', q: 9, land: 3, form: 'Why like that?', tag: 'the box', keeps: 'the four parts in one box', list: range(0, 60),
    make: function (r, item) {
      var mark = {}; r.shuffle(['1', '2', '3', '4', '5']).forEach(function (m, i) { mark[PARTS[i]] = m; });
      var wired = r.pick([['laptop', 'printer'], ['camera', 'laptop'], ['laptop', 'screen']]), radio = r.pick([['tablet', 'phone'], ['phone', 'speaker'], ['tablet', 'speaker']]);
      var P1 = wired[0], P2 = wired[1], R1 = radio[0], R2 = radio[1], IN = ['firewall', 'router', 'switch'];
      function up(x) { return x === 'out' ? ['modem', 'firewall', 'router', 'switch'] : has(radio, x) ? ['ap', 'switch'] : ['switch']; }   // the parts from a place to the switch. "out" is the other side of the long line
      function way(a, b) {   // the parts between two places, in order
        if (has(radio, a) && has(radio, b)) return ['ap'];
        return up(a).concat(up(b).slice(0, -1).reverse());
      }
      var inside = [[P1, P2], [R1, R2], [R1, P2], [P1, R2], [R2, P1]], asks = [wired.filter(function (x) { return x === 'laptop'; })[0], R1];
      var IDEA = [
        function () { var e = inside[Math.floor(item / 2) % 5]; return { say: 'The ' + e[0] + ' sends something to the ' + e[1] + '.', a: e[0], b: e[1] }; },
        function () { var d = asks[item % 2]; return { say: 'The ' + d + ' asks a website for a page.', a: d, b: 'out' }; },
        function () { var d = asks[(item + 1) % 2]; return { say: 'The answer of a website comes to the ' + d + '.', a: 'out', b: d }; },
        function () { var d = r.pick(wired.concat(radio)); return { say: 'Somebody outside tries to reach the ' + d + '. Nobody in here asked for that, and no rule allows it.', a: 'out', b: d, stops: true }; }
      ];
      var three = r.shuffle([IDEA[0](), IDEA[item % 4 < 2 ? 1 : 2](), IDEA[item % 2 ? 3 : item % 4 ? 1 : 2]()]);
      three.forEach(function (t) { t.way = t.stops ? ['modem', 'firewall'] : way(t.a, t.b); });
      function nums(w) { return w.map(function (p) { return mark[p]; }); }
      function blank(t, i) {
        var S = 'Message ' + 'ABC'.charAt(i) + ': ', full = way(t.a, t.b), local = !t.stops && t.a !== 'out' && t.b !== 'out', wrong;
        if (t.stops) wrong = [[nums(full), S + 'does it get that far? One of the parts holds it against its rules.'], [[mark.modem], S + 'does the first part read anything?'], [nums(['firewall']), S + 'what does it pass before it gets to the rules?'], [nums(['modem', 'firewall', 'router']), S + 'which part stops it, and what comes after that part?']];
        else if (local) {
          var NET = S + 'does it have to leave the network?', CABLE = full.length === 1 ? S + 'do both devices have a cable, or none?' : S + 'one of the two devices has a cable, and the other one has none.', ROUTE = up(t.a).concat(['router']);
          wrong = [[nums(ROUTE.concat(up(t.b).reverse())), NET], [nums(ROUTE), NET], [nums(['router']), NET], [nums(full.slice(0, 1).concat(['router'], full.slice(1))), NET], [nums(full).reverse(), S + 'begin at the sender.']]
            .concat([['ap'], ['switch'], ['ap', 'switch'], ['switch', 'ap'], ['ap', 'switch', 'ap'], ['switch', 'ap', 'switch']].filter(function (w) { return nums(w).join() !== nums(full).reverse().join(); }).map(function (w) { return [nums(w), CABLE]; }));
        }
        else wrong = [[nums(full).reverse(), S + 'begin at the sender.'], [nums(full.filter(function (p) { return p !== 'modem'; })), S + 'it passes every part between the two, also one that reads nothing.'], [nums(full.filter(function (p) { return p !== 'switch'; })), S + 'follow the lines on the map. No part may be left out.'], [nums(full.filter(function (p) { return p !== 'ap'; })), S + 'does the ' + (t.a === 'out' ? t.b : t.a) + ' have a cable?'], [nums(full.filter(function (p) { return p !== 'firewall'; })), S + 'follow the lines on the map. No part may be left out.']];
        return seq('message ' + 'ABC'.charAt(i), nums(t.way), wrong);
      }
      var dead = PARTS[(item + Math.floor(item / 5)) % 5], prints = wired[1] === 'printer';
      var EVENTS = [
        { say: 'the ' + P1 + ' sends something to the ' + P2, a: P1, b: P2 }, { say: 'the ' + R1 + ' sends something to the ' + P2, a: R1, b: P2 }, { say: 'the ' + R1 + ' sends something to the ' + R2, a: R1, b: R2 },
        { say: 'the laptop opens a page of a website', a: 'laptop', b: 'out' }, { say: 'the ' + R1 + ' opens a page of a website', a: R1, b: 'out' }
      ];
      var four = r.sample(EVENTS, 4); four.forEach(function (e) { e.works = !has(way(e.a, e.b), dead); });
      var YN = ['works', 'does not work'];
      var nodes = {
        I: { at: [7, 12], kind: 'cloud', name: 'internet' }, modem: { at: [20.5, 12], kind: 'modem', mark: mark.modem }, firewall: { at: [35.5, 12], kind: 'firewall', mark: mark.firewall }, router: { at: [49.5, 12], kind: 'router', mark: mark.router }, 'switch': { at: [64, 12], kind: 'switch', mark: mark['switch'] }, ap: { at: [45.5, 33], kind: 'ap', mark: mark.ap },
        r1: { at: [32, 56], kind: LOOK[R1], name: R1 }, r2: { at: [44.5, 56], kind: LOOK[R2], name: R2 }, w1: { at: [56.5, 56], kind: LOOK[P1], name: P1 }, w2: { at: [68, 56], kind: LOOK[P2], name: P2 }
      };
      var links = [['I', 'modem'], ['modem', 'firewall'], ['firewall', 'router'], ['router', 'switch'], ['switch', 'ap'], ['switch', 'w1'], ['switch', 'w2']].map(function (l) { return { a: l[0], b: l[1] }; }).concat([{ a: 'ap', b: 'r1', kind: 'radio' }, { a: 'ap', b: 'r2', kind: 'radio' }]);
      return {
        spec: { parts: mark, wired: wired, radio: radio, messages: three.map(function (t) { return [t.a, t.b, !!t.stops]; }), dead: ROLE[dead], events: four.map(function (e) { return [e.a, e.b]; }) },
        stem: [
          P('This is the network of ' + SHOPS[(item + Math.floor(item / 5)) % 5] + '. Four of the parts 1 to 5 are in one box. The fifth one stands between this box and the line of the provider.'),
          map(nodes, links, [{ around: ['firewall', 'router', 'switch', 'ap'], name: 'one box', side: 'bottom' }], 'The network'),
          { t: 'p', x: three.map(function (t, i) { return '**' + 'ABC'.charAt(i) + '** ' + t.say; }).join(' ') }
        ],
        parts: [
          part('Which of the parts does each message pass, in order? If a part stops a message, end with that part.', three.map(function (t, i) { return [blank(t, i)]; })),
          part('One day, one part is out of order, and nothing gets through it any more. It is the one that ' + ROLE[dead] + '.', [
            [num('its number', +mark[dead], PARTS.filter(function (p) { return p !== dead; }).map(function (p) { return [+mark[p], 'The broken part: this one ' + ROLE[p] + '.']; }))]
          ]),
          part('What still works in the next minute?', [
            four.map(function (e) { return pick(e.say, YN, e.works ? YN[0] : YN[1], [[e.works ? YN[1] : YN[0], capital(e.say) + ': which parts does this message pass?']]); })
          ], { show: [TABLE(['what', 'the parts on its way', 'result'], four.map(function (e) { return [e.say, nums(way(e.a, e.b)).join(', '), e.works ? YN[0] : YN[1]]; }))] })
        ]
      };
    }
  });
  function capital(t) { return t.charAt(0).toUpperCase() + t.slice(1); }

  // ---------- question 10: blocks of MAC addresses ----------
  var THINGS = ['smart plugs', 'desk fans', 'coffee grinders', 'electric blankets', 'air purifiers', 'window blinds', 'radiator valves', 'foot baths', 'shoe dryers', 'ceiling lamps', 'rain barrels'];
  // the three sizes that the IEEE hands out: [bits that are the same in the whole block, devices in a year from, to, in steps of, and the same where one block is enough]
  var BLOCKS = [[24, 18, 120, 1000000, 9, 17], [28, 12, 96, 100000, 3, 11], [36, 45, 400, 100, 9, 41]];
  var HEX = '0123456789ABCDEF'.split(''), SELF = ['2', '6', 'A', 'E'];
  // how many of the four addresses are made up: none in 10 of the 60, one in 15, two in 15, three in 15, all four in 5
  var FAKES = [1, 2, 3, 0, 2, 1, 3, 2, 4, 1, 3, 0];
  kind('A2.1.3', {
    id: 'mac', q: 10, land: 3, form: 'Can or not?', tag: 'the label', keeps: 'twelve hexadecimal digits', list: range(0, 60),
    make: function (r, item) {
      var b = BLOCKS[item % 3], same = b[0], one = item % 5 === 4, size = Math.pow(2, 48 - same), made = until(function () { var x = b[3] * (one ? r.int(b[4], b[5]) : r.int(b[1], b[2])), over = (x / size) % 1; return over > 0.06 && over < 0.95 && x; }), need = Math.ceil(made / size), thing = THINGS[(item + Math.floor(item / 11)) % 11];
      var fakes = FAKES[item % 12], own = r.shuffle(range(0, 4).map(function (i) { return i < fakes; }));
      var list = until(function () {
        var l = own.map(function (f) { return f ? [r.pick(HEX) + r.pick(SELF)].concat(range(0, 5).map(function () { return r.pick(HEX) + r.pick(HEX); })).join('-') : '00-00-5E-00-53-' + r.pick(HEX) + r.pick(HEX); });
        // a look at the first or at the last digit, in place of the second one, has to lead to another answer
        function by(at) { return l.filter(function (m) { return has(SELF, m.charAt(at)); }).join(); }
        return l.filter(function (m, i) { return l.indexOf(m) === i; }).length === 4 && by(16) !== by(1) && (!fakes || (by(0) !== by(1) && by(0) !== by(16))) && l;
      });
      var at = r.int(0, 3), L = 'abcd';
      function letters(f) { var x = list.map(function (m, i) { return f(m) ? L.charAt(i) : ''; }).filter(Boolean); return x.length ? x : ['none']; }
      function second(m) { return has(SELF, m.charAt(1)); }
      var CAN = ['who made its card', 'in which town it is', 'whose it is', 'none of these'], A = 'Address ' + L.charAt(at) + ': ', right = own[at] ? CAN[3] : CAN[0];
      return {
        spec: { same: same, made: made, addresses: list, asked: L.charAt(at) },
        stem: [
          P('A factory makes ' + nf(made) + ' ' + thing + ' a year, and each of them joins the network of a home. So each one needs a MAC address of its own: 48 bits, written as twelve hexadecimal digits. The factory gets its addresses in blocks. In one block the first ' + same + ' bits are always the same, and the others are different in each address.'),
          P('An access point in another home has heard these four addresses:'),
          TABLE(['', 'MAC address'], list.map(function (m, i) { return ['**' + L.charAt(i) + '**', m]; }))
        ],
        parts: [
          part('One block:', [
            [num('bits that are different', 48 - same, [[same, 'The bits: those are the ones that stay the same.'], [48, 'The bits: that is the whole address.'], [(48 - same) / 4, 'The bits: that is how many hexadecimal digits they are.']]), num('addresses in it', size, [[48 - same, 'The addresses: that is how many bits are different. How many addresses can they make?'], [(48 - same) * 2, 'The addresses: every bit more makes twice as many, and not two more.'], [size - 1, 'The addresses: count the one with only 0s too.'], [Math.pow(48 - same, 2), 'The addresses: every bit more makes twice as many.'], [size / 2, 'The addresses: one bit makes two addresses, and two bits make four.'], [Math.pow(2, same), 'The addresses: take the bits that are different, and not those that stay the same.']])]
          ], { why: '48 − ' + same + ' = ' + (48 - same) + ' bits, and ' + { 12: '2¹²', 20: '2²⁰', 24: '2²⁴' }[48 - same] + ' = ' + nf(size) + '.' }),
          part('How many blocks does the factory need for the ' + thing + ' of one year?', [
            [num('at least', need, [[need - 1, 'The blocks: then some of the ' + thing + ' have no address.'], [need + 1, 'The blocks: do fewer do as well?'], [made, 'The blocks: one block holds many addresses, and not one.']])]
          ], { why: nf(made) + ' ÷ ' + nf(size) + ' is ' + about(made / size) + '. So ' + (need === 1 ? 'one block is enough.' : need + ' blocks are enough, and ' + (need - 1) + (need === 2 ? ' is' : ' are') + ' not.') }),
          part('How many of the twelve digits are the same in the whole block?', [
            [num('digits', same / 4, [[12 - same / 4, 'The digits: those are the ones that are different.'], [same, 'The digits: that is how many bits are the same. One hexadecimal digit stands for how many bits?'], [same / 8, 'The digits: that is how many pairs of digits are the same.']])]
          ], { why: 'One hexadecimal digit stands for four bits, and ' + same + ' ÷ 4 = ' + same / 4 + '.' }),
          part('Some devices make up a MAC address for themselves. Its second digit is then 2, 6, A or E. Which of the addresses a to d are made up? Type their letters, or none.', [
            [setOf('made up', letters(second), [[['none'], 'Made up: read the second digit of each address once more.']].concat([
              [letters(function (m) { return has(SELF, m.charAt(16)); }), 'Made up: you went by the last digit. Which digit tells it?'], [letters(function (m) { return has(SELF, m.charAt(0)); }), 'Made up: you went by the first digit. Which digit tells it?'], [letters(function (m) { return !second(m); }), 'Made up: those are the ones that come from a maker.']
            ].filter(function (t) { return t[0][0] !== 'none'; })))]
          ]),
          part('What can you find out from address ' + L.charAt(at) + ', with the public list of all makers?', [
            [pick('address ' + L.charAt(at), CAN, right, [
              [CAN[0], A + 'does it come from a maker at all?'], [CAN[1], A + 'does a MAC address change when the device moves to another town?'], [CAN[2], A + 'does the maker know who will buy the device?'], [CAN[3], A + 'did the device make it up? If not, what do the first digits stand for?']
            ])]
          ])
        ]
      };
    }
  });
  function about(x) { var t = (Math.round(x * 10) / 10).toFixed(1); return 'about ' + (t.slice(-2) === '.0' ? t.slice(0, -2) : t); }
});
