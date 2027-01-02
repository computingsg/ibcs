/* The fresh questions of unit A2.1.5, the TCP/IP model. Only the page of this unit loads this script: see "Fresh questions" in site/README.md.
   This unit prints no code. tools/fresh/a2_0105.py answers each question again: it sends the packets device by device, and takes the sizes
   from code/labels.py, the model that the unit's pages were made from. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, seq = K.seq, P = K.P, TABLE = K.TABLE, nf = K.nf, range = K.range;
  K.listings('A2.1.5', {}, {});

  var LAYERS = ['the application layer', 'the transport layer', 'the internet layer', 'the network interface layer'];   // from the program down to the cable
  var APP = 0, TRANSPORT = 1, INTERNET = 2, LINK = 3;
  var FRONT = 14, CHECK = 4, IP = 20, TCP = 20, UDP = 8, LEAST = 46;      // bytes: the two parts of a frame, the smallest headers, and the least that a frame carries
  function until(f) { var tries = 0, x; do { x = f(); tries += 1; if (tries > 60000) throw new Error('no question after 60,000 tries'); } while (!x); return x; }
  function setOf(l, a, wrong) { var f = seq(l, a, wrong); f.set = true; return f; }   // a list whose order does not count
  function word(n) { return ['no', 'one', 'two', 'three', 'four', 'five'][n]; }
  // devices in a row, as [shape, name, second line]: near enough to each other that five of them fit on a phone
  function ROWMAP(list, cap) {
    var nodes = {}, links = [], far = list.length > 4 ? 20 : 23;
    list.forEach(function (d, i) { nodes['n' + i] = { at: [8 + i * far, 8], kind: d[0], name: d[1] }; if (d[2]) nodes['n' + i].sub = d[2]; if (i) links.push({ a: 'n' + (i - 1), b: 'n' + i }); });
    return { t: 'network', items: [{ p: 'net', cap: cap, nodes: nodes, links: links }] };
  }
  // network cards, each with the last two digits of its MAC address: one for each end, and two for each router between them
  function cards(r, routers) {
    var out = [], used = [];
    function card() { return until(function () { var x = r.int(16, 255).toString(16).toUpperCase(); return /[A-F]/.test(x) && used.indexOf(x) < 0 && used.push(x) && x; }); }
    out.push([card()]);
    range(0, routers).forEach(function () { out.push([card(), card()]); });
    out.push([card()]);
    return out;
  }
  function ends(r) { return r.sample(['192.0.2.', '198.51.100.', '203.0.113.'], 2).map(function (n) { return n + (n.length < 10 ? r.int(101, 240) : r.int(20, 99)); }); }   // two addresses in two networks, about equally long
  function right(c) { return c[c.length - 1]; }                        // the card on the side of the server
  function flat(list) { return [].concat.apply([], list); }
  function named(list, dev) { return list.map(function (c, i) { return i === 0 ? [dev, dev, c[0]] : i === list.length - 1 ? ['server', 'server', c[0]] : ['router', 'router ' + i, c.join(' | ')]; }); }
  var TWO = 'Under each device stand the last two digits of its MAC address. A router has a network card on each side, and each card has an address of its own.';

  // ---------- question 1: the way back of an answer ----------
  // [who asks, the device, what for]
  var ASKS = [
    ['A goldsmith\u2019s laptop', 'laptop', 'the price of gold'], ['The tablet of a fossil hunter', 'tablet', 'the picture of a jaw'], ['The phone of a reindeer herder', 'phone', 'the place of the herd'],
    ['The laptop on a dredger', 'laptop', 'the depth of a river'], ['The tablet of an avalanche observer', 'tablet', 'the wind on a ridge'], ['The phone of a collector of fountain pens', 'phone', 'the age of a pen']
  ];
  // Of the 60, the way goes past one router in 18, past two in 30 and past three in 12
  kind('A2.1.5', {
    id: 'back', q: 1, land: 1, form: 'Trace', tag: 'the direction', keeps: 'the way, its devices and the wrappers', list: range(0, 60),
    make: function (r, item) {
      var s = ASKS[(item + Math.floor(item / 6)) % 6], dev = s[1], routers = [1, 2, 2, 3, 2, 1, 2, 2, 3, 1][item % 10], C = cards(r, routers), ip = ends(r), n = routers + 1, MAC = flat(C).sort();
      var frames = range(0, n).map(function (i) { var near = n - i; return [C[near][0], right(C[near - 1])]; });   // frame i + 1 of the answer: from the card on the left of one device to the card on the right of the next
      var two = r.sample(range(0, n), 2).sort(), other = r.pick(n > 2 ? range(0, n).filter(function (i) { return two.indexOf(i) < 0; }) : [1]), on = frames[other], IPS = r.shuffle(ip.concat(on));
      function owner(x) { return range(0, C.length).filter(function (i) { return C[i].indexOf(x) >= 0; })[0]; }
      function mac(f, k) {                                              // k: 0 from, 1 to
        var here = frames[f], say = 'Frame ' + (f + 1) + ', ' + ['from', 'to'][k] + ': ', a = here[k], i = owner(a);
        return pick('frame ' + (f + 1) + ': MAC address, ' + ['from', 'to'][k], MAC, a, MAC.filter(function (x) { return x !== a; }).map(function (x) {
          var j = owner(x);
          return [x, say + (x === here[1 - k] ? 'which way does the answer go?' : j === i ? 'this router has two cards. On which side of it lies this part of the way?' : j === 0 || j === C.length - 1 ? 'does one frame go the whole way?' : 'which two devices does this part of the way join?')];
        }));
      }
      function addr(k) {
        var a = ip[1 - k], say = 'The packet, ' + ['from', 'to'][k] + ': ';
        return pick('IP address, ' + ['from', 'to'][k], IPS, a, IPS.filter(function (x) { return x !== a; }).map(function (x) { return [x, say + (x === ip[k] ? 'who sends the answer, and who gets it?' : 'does a MAC address stand on a packet?')]; }));
      }
      function place(f) { return f === 0 ? 'leaves the server' : f === n - 1 ? 'comes to the ' + dev : 'goes from router ' + (n - f) + ' to router ' + (n - f - 1); }
      return {
        spec: { cards: C, ip: ip, two: two, packet: other },
        stem: [
          P(s[0] + ' has asked a server for ' + s[2] + '. The request went through ' + word(routers) + ' router' + (routers > 1 ? 's' : '') + '. Now the answer comes back the same way.'),
          P('The ' + dev + ' has the IP address ' + ip[0] + ', and the server has ' + ip[1] + '. ' + TWO),
          ROWMAP(named(C, dev), 'The way')
        ],
        parts: [
          part('Two frames of the answer. Frame ' + (two[0] + 1) + ' ' + place(two[0]) + ', and frame ' + (two[1] + 1) + ' ' + place(two[1]) + '.', two.map(function (f) { return [mac(f, 0), mac(f, 1)]; }),
            { show: [TABLE(['frame', 'from', 'to'], frames.map(function (f, i) { return [String(i + 1), f[0], f[1]]; }), 'All the frames of the answer')] }),
          part('The packet that lies in frame ' + (other + 1), [[addr(0), addr(1)]], { why: 'No router changes the two IP addresses, so they are the same in every frame of the answer.' }),
          part('The request and the answer together. Each of them fits into one packet.', [
            [num('frames', 2 * n, [[n, 'The frames: that is one way. How many ways are there?'], [2 * routers, 'The frames: how many parts does one way have?'], [routers, 'The frames: how many parts does one way have?'], [2, 'The frames: does one frame go the whole way?']]),
             num('packets', 2, [[2 * n, 'The packets: what does a router do with the packet that it takes out of a frame?'], [1, 'The packets: how many messages are there?'], [n, 'The packets: what does a router do with the packet that it takes out of a frame?']])]
          ], { why: 'One way has ' + n + ' parts, and each part gets a frame of its own: 2 \u00d7 ' + n + ' = ' + 2 * n + '.' })
        ]
      };
    }
  });

  // ---------- question 2: one part of the way gets another link ----------
  // [the scene, the sender, its shape, one message, its plural]
  var SENDERS = [
    ['A camera at a waterhole sends pictures to the server of a nature park.', 'camera', 'camera', 'picture', 'pictures'], ['A microphone under water listens for whales. It sends recordings to the server of a laboratory.', 'microphone', 'sensor', 'recording', 'recordings'],
    ['A snow gauge on a mountain pass sends readings to the server of the road office.', 'gauge', 'sensor', 'reading', 'readings'], ['A camera over a stork\u2019s nest sends pictures to the server of a school.', 'camera', 'camera', 'picture', 'pictures']
  ];
  // [the old link, the new one, and both for two parts]
  var LINKS = [['the cable', 'a radio link', 'the cables', 'radio links'], ['the radio link', 'a fibre', 'the radio links', 'fibres'], ['the old telephone line', 'a fibre', 'the old telephone lines', 'fibres'], ['the fibre', 'a radio link', 'the fibres', 'radio links'], ['the radio link', 'a cable', 'the radio links', 'cables']];
  // Of the 60, one part changes in 36 and two parts in 24. The later change belongs to the application layer in 18, to transport in 18, to internet in 12, to the network interface in 12
  var LATER = [APP, TRANSPORT, INTERNET, APP, LINK, TRANSPORT, APP, TRANSPORT, INTERNET, LINK], ONE = ['3 0', '4 1', '3 2', '4 3', '3 1', '4 0', '4 2'], BOTH = ['4 02', '3 01', '4 12', '4 13', '3 12', '4 01', '4 03', '3 02', '4 23'];
  // each way once with the same change: [the layer of the later change, its variant, the parts of the way, the ones that change first, the one that changes later]
  var CHANGES = (function () {
    var used = {};
    return range(0, 60).map(function (i) {
      var layer = LATER[i % 10], list = i % 5 === 1 || i % 5 === 3 ? BOTH : ONE, j = i, way, variant, key;
      do { way = list[j % list.length]; variant = (i + Math.floor(j / list.length)) % 2; key = [layer, way, variant].join(); j += 1; } while (used[key]);
      used[key] = true;
      var n = +way[0], changed = way.slice(2).split('').map(Number), rest = range(0, n).filter(function (x) { return changed.indexOf(x) < 0; });
      return [layer, variant, n, changed, rest[i % rest.length], i];
    });
  })();
  kind('A2.1.5', {
    id: 'link', q: 2, land: 1, form: 'Compare', tag: 'one part of the way', keeps: 'the other parts, and what is sent', list: CHANGES,
    make: function (r, item) {
      var layer = item[0], n = item[2], changed = item[3], last = item[4], i = item[5], two = changed.length > 1, s = SENDERS[(i + Math.floor(i / 4)) % 4], L = 'ABCDEFG'.slice(0, n + 1).split(''), l = LINKS[(i + Math.floor(i / 5)) % 5];
      function pair(i) { return 'between ' + L[i] + ' and ' + L[i + 1]; }
      function at(list) { return L.filter(function (x, i) { return list.indexOf(i) >= 0 || list.indexOf(i - 1) >= 0; }); }   // the devices at the ends of these parts
      var touch = at(changed), ends = [L[0], L[n]], event = [
        ['The ' + s[1] + ' sends its ' + s[4] + ' in another format.', 'The server now asks for the time of each ' + s[3] + ', and the ' + s[1] + ' writes it into the message.'],
        ['The ' + s[1] + ' and the server use TCP instead of UDP.', 'The program on the server now takes the ' + s[4] + ' at another port.'],
        ['The whole way uses version 6 of IP instead of version 4, with longer addresses.', 'The whole way goes over to IP addresses of version 6, and the header that holds them looks different.'],
        ['The frames ' + pair(last) + ' get a longer check at their end.', 'The frames ' + pair(last) + ' get a new kind of header.']
      ][layer][item[1]], must = layer === LINK ? at([last]) : layer === INTERNET ? L : ends;
      function sets(a, hints) { var seen = [a.join()]; return hints.filter(function (h) { var x = h[0].join(); return seen.indexOf(x) < 0 && seen.push(x); }); }
      return {
        spec: { devices: n + 1, changed: changed, event: event },
        stem: [
          P(s[0] + ' ' + (n === 3 ? 'Two' : 'Three') + ' routers stand on the way.'),
          ROWMAP(L.map(function (x, i) { return [i === 0 ? s[2] : i === n ? 'server' : 'router', x, i === 0 ? s[1] : i === n ? 'server' : 'router']; }), 'The way'),
          P('Now ' + (two ? l[3] + ' take the place of ' + l[2] + ' ' + pair(changed[0]) + ' and ' + pair(changed[1]) : l[1] + ' takes the place of ' + l[0] + ' ' + pair(changed[0])) + '.')
        ],
        parts: [
          part('Which devices need a new network card for this?', [
            [setOf('letters, in any order', touch, sets(touch, [
              [touch.slice(0, -1), 'The cards: a link has two ends. Is anybody missing?'], [touch.slice(1), 'The cards: a link has two ends. Is anybody missing?'], [ends, 'The cards: do the two ends of the way notice what every part of it is made of?'],
              [L, 'The cards: which devices does ' + (two ? 'a' : 'the') + ' new link touch?'], [L.slice(1, -1), 'The cards: which devices does ' + (two ? 'a' : 'the') + ' new link touch?']]))]
          ]),
          part('The ' + s[1] + ' sends the same ' + s[3] + ' as before the change, and it fits into one packet. Compare the two journeys.', [
            [num('frames that look different from before', changed.length, [[n, 'The frames: each part of the way has a frame of its own. On how many parts is the link new?'], [0, 'The frames: what was new on the way?'], [1, 'The frames: count every part with a new link.'], [touch.length, 'The frames: those are the devices. On how many parts is the link new?']]),
             pick('new inside these frames', ['the IP addresses', 'the ports', 'the message', 'nothing'], 'nothing', [['the IP addresses', 'Inside: for how much of the way are the IP addresses?'], ['the ports', 'Inside: which devices read the ports?'], ['the message', 'Inside: does the program know what the way is made of?']])]
          ], { why: 'The packet goes into ' + (two ? 'each new kind of frame' : 'the new kind of frame') + ' just as it went into the old one.' }),
          part('A year later something else changes. ' + event, [
            [pick('the layer to which this belongs', LAYERS, LAYERS[layer], LAYERS.map(function (x) { return [x, 'The layer: ' + ['which layer knows what a message means?', 'which layer writes the ports, and decides whether anything is sent again?', 'which layer writes the two IP addresses?', 'which layer writes the front and the end of a frame?'][layer]]; }))],
            [setOf('the devices that must learn it: letters', must, sets(must, [
              [L, 'The devices: who of them reads so far?'], [ends, 'The devices: ' + (layer === INTERNET ? 'what does a router read?' : 'how far does a frame go?')], [L.slice(1, -1), 'The devices: ' + (layer === LINK ? 'which devices does this part join?' : layer === INTERNET ? 'do only the routers read this header?' : 'does a router read so far?')],
              [[L[0]], 'The devices: who must understand what this one sends?'], [[L[n]], 'The devices: who sends to this one?'], [touch, layer === LINK ? 'The devices: which part is it this time?' : 'The devices: is this change about a link?']]))]
          ], { why: ['Only the two ends read the message.', 'Only the two ends read the header of the transport layer.', 'Both ends and every router read the header of the internet layer.', 'A frame is for one part of the way, so only its two ends read it.'][layer] })
        ]
      };
    }
  });

  // ---------- question 3: small messages and a long one, in bytes ----------
  // [the sender, what it sends at once, its plural, its bytes, when the long one goes, what the long one is]
  var SMALL = [
    ['An electronic chessboard', 'move', 'moves', 'After the game', 'a picture of the board'], ['A sewing machine in a factory', 'broken thread', 'broken threads', 'In the evening', 'a report on the day'],
    ['A metal detector on a beach', 'find', 'finds', 'In the evening', 'a map of the beach'], ['A target for archers', 'arrow', 'arrows', 'After the contest', 'a picture of the target'], ['A sensor beside a ski jump', 'landing', 'landings', 'After the contest', 'a list with names']
  ];
  // Of the 60, the small message is so small that its frame is filled up in 20. A frame carries at most 1,500 bytes in 30 and less in 30. The last frame of the long message is full in 10
  kind('A2.1.5', {
    id: 'sizes', q: 3, land: 1, form: 'Predict', tag: 'the size', keeps: 'the wrappers: 20, 20 and 18 bytes', list: range(0, 60),
    make: function (r, item) {
      var s = SMALL[(item + Math.floor(item / 5)) % 5], tiny = item % 3 === 0, most = item % 2 ? 1500 : r.pick([1000, 1200, 1280, 1400, 1480]), room = most - IP - TCP, full = item % 6 === 1, own = FRONT + CHECK + IP + TCP;
      var k = tiny ? r.int(1, 5) : r.int(6, 40), fill = Math.max(0, LEAST - IP - TCP - k), count = r.int(2, 5), long = full ? count * room : until(function () { var x = 10 * Math.round(r.int((count - 1) * room + 40, count * room - 10) / 10); return Math.ceil(x / room) === count && (x - 1) % room > 30 && x; });
      var m = until(function () { var x = r.pick([20, 25, 30, 40, 50, 60, 80, 100, 120, 150, 200]); return (x * k - 1) % room >= LEAST - IP - TCP - 1 && x; });   // no last piece that is too short for its frame
      var all = m * k, some = Math.ceil(all / room), one = all + some * own, sum = m * (k + own + fill), small = k + own + fill, longer = long + count * own;
      var SAY = s[1].charAt(0).toUpperCase() + s[1].slice(1), BESIDE = SAY + ', not the message: ', INSIDE = SAY + ', its frame: ';
      return {
        spec: { most: most, small: k, long: long, many: m },
        stem: [
          P(s[0] + ' reports each ' + s[1] + ' to a server at once, in a message of ' + (k === 1 ? '1 byte' : k + ' bytes') + '. ' + s[3] + ' it sends ' + s[4] + ', ' + nf(long) + ' bytes. All of it goes by TCP.'),
          P('TCP and IP write 20 bytes each. On this line a frame carries at most ' + nf(most) + ' bytes between its own two parts, and at least 46. If a packet is shorter than that, the network card fills up what is missing.'),
          { t: 'network', items: [{ p: 'wrap', cap: 'One frame', style: 'bar', wide: 92, layers: [{ name: 'frame', bytes: FRONT, tail: CHECK }, { name: 'IP', bytes: IP }, { name: 'TCP', bytes: TCP }, { name: 'message' }] }] }
        ],
        parts: [
          part('The room in one frame', [[num('bytes of a message, at most', room, [[most, 'The room: what else lies between the two parts of the frame?'], [most - 20, 'The room: how many headers lie between the two parts of the frame?'], [most - own, 'The room: do the two parts of the frame count here as well?'], [LEAST, 'The room: that is the least that a frame carries.']])]]),
          part('One ' + s[1] + ', and the long message', [
            [num('one ' + s[1] + ': bytes that are not the message', own + fill, [[own, BESIDE + 'is the packet long enough for the frame?'], [IP + TCP, BESIDE + 'does the frame itself add nothing?'], [own - CHECK, BESIDE + 'what stands at the end of the frame?'], [small, BESIDE + 'does that count the message as well?'], [fill, BESIDE + 'that is the filling. What else is not the message?']].filter(function (t) { return t[0] !== 0; })),
             num('one ' + s[1] + ': bytes in its frame', small, [[k + own, INSIDE + 'is the packet long enough for the frame?'], [k + IP + TCP, INSIDE + 'that is the packet. What does the frame add?'], [LEAST, INSIDE + 'that is the least between the two parts. What do these two parts add?'], [own + fill, INSIDE + 'does a frame not carry the message as well?']])],
            [num('the long message: frames', count, [[Math.ceil(long / most), 'The long one, frames: how many bytes of it fit into one frame?'], [count - 1, 'The long one, frames: is a piece of it left over?'], [count + 1, 'The long one, frames: is there anything left for the last one?'], [1, 'The long one, frames: how many bytes of it fit into one frame?']]),
             num('bytes that are not the message', count * own, [[own, 'The long one, not the message: how many frames bring headers of their own?'], [count * (own - CHECK), 'The long one, not the message: what stands at the end of each frame?'], [longer, 'The long one, not the message: does that count the message as well?'], [count * (IP + TCP), 'The long one, not the message: does a frame itself add nothing?']]),
             num('bytes in all its frames', longer, [[long + own, 'The long one, all its frames: how many frames bring headers of their own?'], [count * own, 'The long one, all its frames: do the frames not carry the message as well?'], [long + count * (own - CHECK), 'The long one, all its frames: what stands at the end of each frame?'], [long + count * (IP + TCP), 'The long one, all its frames: does a frame itself add nothing?']])]
          ], { why: (fill ? 'The packet has ' + k + ' + 40 = ' + (k + 40) + ' bytes, so the card adds ' + fill + ': 20 + 20 + 18 + ' + fill + ' = ' + (own + fill) : 'One frame: 20 + 20 + 18 = ' + own) + '. The long message needs ' + count + ' frames, and ' + count + ' \u00d7 ' + own + ' = ' + count * own + '.' }),
          part('The program could also wait, and report ' + m + ' ' + s[2] + ' in one message of ' + nf(all) + ' bytes.', [
            [num('bytes for ' + m + ' small messages, in all their frames', sum, [[all, 'The small ones: what does each frame add?'], [all + own, 'The small ones: how many frames do they need?'], [m * (k + own), 'The small ones: is each packet long enough for its frame?'], [m * (k + IP + TCP), 'The small ones: does a frame itself add nothing?']])],
            [num('bytes that the one message saves', sum - one, [[sum - all, 'Saved: does the one message need no frame?'], [one, 'Saved: that is what the one message takes. How much less is it?'], [(m - 1) * own, 'Saved: take the bytes for the one message away from those for the small ones.'], [sum - all - own, 'Saved: how many frames does the one message need?']])]
          ], { why: m + ' \u00d7 ' + small + ' = ' + nf(sum) + '. The one message takes ' + nf(all) + ' + ' + (some > 1 ? some + ' \u00d7 ' + own : own) + ' = ' + nf(one) + ' bytes, in ' + some + ' frame' + (some > 1 ? 's' : '') + '. It saves ' + nf(sum - one) + '. But the server hears of the first ' + s[1] + ' later.' })
        ]
      };
    }
  });

  // ---------- question 4: one wrong entry in a list of frames ----------
  var ENTRY = ['MAC from', 'MAC to', 'IP from', 'IP to'];
  var RULES = ['new MAC addresses on each part', 'the same IP addresses all the way', 'the server\u2019s MAC address all the way', 'a new IP address at each router'];   // the first two hold, the others do not
  // Of the 60, ten each: the first frame names the server too early; a later one does; a frame keeps the card of the sender; the card on the wrong side of a router; an IP address of a router as the sender; one as the receiver
  kind('A2.1.5', {
    id: 'slip', q: 4, land: 2, form: 'Sabo', tag: 'one address', keeps: 'the way and all the other entries', bug: true, list: range(0, 60),
    make: function (r, item) {
      var sort = item % 6, C = cards(r, 2), ip = ends(r), MAC = flat(C).sort(), rows = range(0, 3).map(function (i) { return [right(C[i]), C[i + 1][0], ip[0], ip[1]]; });
      var mine = ip[0].replace(/\d+$/, '1'), far = ip[1].replace(/\d+$/, '1');   // the addresses of the two routers, each in the network of its neighbour
      var it = [[0, 1, C[3][0]], [1, 1, C[3][0]], [r.int(1, 2), 0, C[0][0]], r.pick([[1, 0, C[1][0]], [2, 0, C[2][0]], [0, 1, C[1][1]], [1, 1, C[2][1]]]), r.pick([[1, 2, mine], [2, 2, far]]), r.pick([[0, 3, mine], [1, 3, far]])][sort];
      var f = it[0], e = it[1], good = rows[f][e], shown = rows.map(function (row) { return row.slice(); }), ipWrong = e > 1;
      shown[f][e] = it[2];
      var ALL = MAC.concat(ip, [mine, far]);
      return {
        spec: { cards: C, ip: ip, shown: shown },
        stem: [
          P('The ticket desk of a wax museum sends a request to the server, through two routers. A trainee writes down the three frames. **One entry is wrong.**'),
          P('The desk has the IP address ' + ip[0] + ', and the server has ' + ip[1] + '. ' + TWO),
          ROWMAP([['screen', 'desk', C[0][0]], ['router', 'router 1', C[1].join(' | ')], ['router', 'router 2', C[2].join(' | ')], ['server', 'server', C[3][0]]], 'The way'),
          TABLE(['frame', ENTRY[0], ENTRY[1], ENTRY[2], ENTRY[3]], shown.map(function (row, i) { return [String(i + 1)].concat(row); }), 'The list of the trainee: the addresses in each frame')
        ],
        parts: [
          part('Where is the slip?', [
            [num('in frame', f + 1, range(1, 4).filter(function (x) { return x !== f + 1; }).map(function (x) { return [x, 'The frame: put a finger on part ' + x + ' of the way. Does each entry of this frame fit?']; })),
             pick('the entry', ENTRY, ENTRY[e], ENTRY.map(function (x, i) { return [x, 'The entry: ' + (i < 2 ? 'compare it with the cards at the two ends of this part.' : 'compare it with the two ends of the whole way.')]; }))]
          ]),
          part('Mend it.', [
            [pick('it has to be', ALL, good, ALL.filter(function (x) { return x !== good; }).map(function (x) {
              return [x, x === it[2] ? 'Mended: that is what the trainee wrote.' : ipWrong ? (ip.indexOf(x) >= 0 ? 'Mended: which end of the way is it, the one that sends or the one that gets?' : x === mine || x === far ? 'Mended: does a router write an address of its own on a packet?' : 'Mended: does a MAC address belong in this column?')
                : ALL.indexOf(x) >= 6 ? 'Mended: does an IP address belong in this column?' : x === rows[f][1 - e] ? 'Mended: that is the other end of this part.' : 'Mended: which card lies at this end of the part?'];
            }))]
          ]),
          part('Which rule does the slip break?', [
            [pick('the rule', RULES, RULES[ipWrong ? 1 : 0], [[RULES[0], 'The rule: is the wrong entry a MAC address?'], [RULES[1], 'The rule: is the wrong entry an IP address?'], [RULES[2], 'The rule: does one frame go the whole way?'], [RULES[3], 'The rule: what would the server then know about the sender?']])]
          ], { show: [TABLE(['frame', ENTRY[0], ENTRY[1], ENTRY[2], ENTRY[3]], rows.map(function (row, i) { return [String(i + 1)].concat(row); }), 'The list, mended')] })
        ]
      };
    }
  });

  // ---------- question 6: from a recorded frame back to its message ----------
  var HOME = ['a talking doll', 'a bathroom scale', 'an electric blanket', 'a night light for children', 'a metal detector'];
  // Of the 60, the frame is filled up in 20, and the third part is UDP in 30. The second record is made behind a switch in 21, behind the next router in 28 and behind the second one in 11
  // [filled, UDP, where the second record is made, the message of a small TCP segment: there are only five sizes, so each goes with another place]
  var RECORDS = range(0, 60).map(function (i) {
    var g = i % 6, j = Math.floor(i / 6);
    return g === 5 ? [true, false, [0, 1, 1, 0, 1, 2, 0, 0, 1, 2][j], 1 + j % 5] : [g === 2, g % 2 === 0, [0, 1, 1, 2, 0, 1][(j + g) % 6], 0];
  });
  kind('A2.1.5', {
    id: 'record', q: 6, land: 2, form: 'Gostan', tag: 'backwards', keeps: 'a frame, a packet, a message', list: RECORDS,
    make: function (r, item) {
      var s = r.pick(HOME), filled = item[0], udp = item[1], head = udp ? UDP : TCP, where = item[2], ip = ends(r);
      var msg = item[3] || (filled ? r.int(1, LEAST - IP - head - 1) : r.int(Math.max(6, LEAST - IP - head + 2), 400)), packet = msg + head + IP, fill = Math.max(0, LEAST - packet), all = packet + fill + FRONT + CHECK, port = udp ? r.pick([123, 5060, 5683]) : r.pick([80, 1883, 8080]);
      var place = ['behind a switch', 'behind the next router', 'behind the second router from here'][where], SAME = ['same', 'new'], T = 'The ' + ['switch', 'router', 'routers'][where];
      function picture(solved) {
        var third = { name: '', ask: 'name', say: 'to port ' + port, bytes: head, wide: 17 }, core = { name: 'message', ask: 'bytes' };
        if (solved) { third = { name: udp ? 'UDP' : 'TCP', say: 'to port ' + port, bytes: head, wide: 17 }; core = { name: 'message', bytes: msg }; }
        return { t: 'network', items: [{ p: 'wrap', cap: solved ? 'The record, read' : 'The record', style: 'bar', wide: 92, layers: [{ name: 'frame', bytes: FRONT, tail: CHECK }, { name: 'IP', say: 'to ' + ip[1], bytes: IP, wide: 24 }, third, core] }] };
      }
      function compare(l, a, hint) { return pick(l, SAME, a, SAME.map(function (x) { return [x, hint]; })); }
      return {
        spec: { all: all, packet: filled ? packet : null, head: head, where: place },
        stem: [
          P('A magazine tests ' + s + ' with an app: what does it send, and to whom? This frame was recorded on a cable. It has ' + all + ' bytes in all.' + (filled ? ' Its IP header says that the packet has ' + packet + ' bytes. That is too short for a frame, so the network card has filled it up. The picture leaves the filling out.' : '')),
          picture(false)
        ],
        parts: [
          part('The sizes', [
            [filled ? num('the filling, in bytes', fill, [[LEAST, 'The filling: that is the least that a frame carries. How much of it does the packet fill?'], [all - packet, 'The filling: do the two parts of the frame itself count as well?'], [0, 'The filling: how many bytes does a frame carry at least?'], [all - packet - FRONT, 'The filling: what stands at the end of the frame?']])
              : num('the packet, in bytes', packet, [[all, 'The packet: that is the whole frame. What does the frame add?'], [all - FRONT, 'The packet: what stands at the end of the frame?'], [msg + head, 'The packet: does its own header not count?']]),
             num('the message, in bytes', msg, [[packet, 'The message: which two headers does the packet have?'], [packet - IP, 'The message: is the third part a piece of the message?'], [packet - head, 'The message: does the header of IP belong to the message?'], [msg + CHECK, 'The message: what stands at the end of the frame?'], filled ? [msg + fill, 'The message: is the filling a piece of it?'] : null, filled ? [all - FRONT - CHECK - IP - head, 'The message: is the filling a piece of it?'] : null])]
          ], { why: filled ? '46 \u2212 ' + packet + ' = ' + fill + ', and ' + packet + ' \u2212 20 \u2212 ' + head + ' = ' + msg + '.' : all + ' \u2212 14 \u2212 4 = ' + packet + ', and ' + packet + ' \u2212 20 \u2212 ' + head + ' = ' + msg + '.' }),
          part('The third part', [
            [pick('it is the header of', ['TCP', 'UDP'], udp ? 'UDP' : 'TCP', [['TCP', 'The third part: how many bytes does the header of TCP have at least?'], ['UDP', 'The third part: how many bytes does the header of UDP have?']]),
             pick('if this frame gets lost, the transport layer', ['sends it again', 'does not send it again'], udp ? 'does not send it again' : 'sends it again', [['sends it again', 'Lost: does this protocol check whether each piece arrives?'], ['does not send it again', 'Lost: does this protocol check whether each piece arrives?']])]
          ]),
          part('The same message is recorded once more, ' + place + '. What is the same as in the first record, and what is new?', [
            [compare('MAC addresses', where ? 'new' : 'same', 'MAC addresses: ' + (where ? 'for how much of the way is a frame made?' : 'does a switch make a new frame, or does it pass on the one that came?')), compare('IP addresses', 'same', 'IP addresses: do they stand for a part of the way, or for its two ends?')],
            [compare('ports', 'same', 'Ports: ' + (where ? 'how far up does a router read?' : 'how far up does a switch read?')), compare('message', 'same', 'The message: ' + (where ? 'how far up does a router read?' : 'how far up does a switch read?'))]
          ], { show: [picture(true)], why: where ? 'A router takes the packet out of its frame and puts it into a new one. The two IP addresses stay, and so does all that lies in the packet.' : 'A switch reads the MAC address and passes the frame on as it came.' })
        ]
      };
    }
  });

  // ---------- question 9: three boxes in a cellar, and how far each of them reads ----------
  // what stands on the note of a box, by the highest layer that it reads. Nobody has to know the word router or switch
  var NOTES = {};
  NOTES[LINK] = ['I read for which MAC address a frame is, and send it out at the right socket.', 'I let a till into the Wi-Fi only if its MAC address is on my list.', 'I count the frames of every network card in the house.', 'I ring a bell when a frame comes from a network card that nobody knows.', 'I wake a till as soon as a frame for its MAC address comes.'];
  NOTES[INTERNET] = ['I send each packet on to the network of its IP address.', 'I throw away all packets from the network 198.51.100.0/24.', 'I add up how many bytes go to each IP address.', 'I send packets for the warehouse, network 10.4.0.0/16, by radio, and all others by fibre.', 'I write a list of all IP addresses that have sent us a packet today.'];
  NOTES[TRANSPORT] = ['I let in only what is for port 8080.', 'I add up how many bytes come for each port.', 'I send what is for port 80 to one computer, and what is for port 25 to another.', 'I ring a bell when somebody tries many ports of one computer.', 'I let all that is for port 5060, the calls of the staff, go first.'];
  NOTES[APP] = ['I stop mails that contain the word \u201cprize\u201d.', 'I look for viruses in the files that come with mails.', 'I keep web pages that many people ask for, and hand them out myself.', 'I count how often somebody searches our web shop for umbrellas.', 'I make the pictures on web pages smaller for old tills.'];
  // Of the 60, no box reads the message in 15, one box does in 30 and two do in 15
  var TRIPLES = (function () {
    var none = [[LINK, INTERNET, TRANSPORT], [INTERNET, TRANSPORT, LINK], [TRANSPORT, LINK, INTERNET], [LINK, TRANSPORT, LINK], [INTERNET, LINK, INTERNET]], one = [[APP, LINK, INTERNET], [TRANSPORT, APP, LINK], [INTERNET, TRANSPORT, APP], [LINK, APP, TRANSPORT], [APP, INTERNET, TRANSPORT], [LINK, INTERNET, APP]], two = [[APP, TRANSPORT, APP], [LINK, APP, APP], [APP, APP, INTERNET]], out = [];
    range(0, 15).forEach(function (i) { out.push(none[i % 5], one[i % 6], one[(i + 3) % 6], two[i % 3]); });
    return out.map(function (t, i) { return [t, i]; });
  })();
  kind('A2.1.5', {
    id: 'boxes', q: 9, land: 3, form: 'Compare', tag: 'the devices', keeps: 'four layers, and the same messages', list: TRIPLES,
    make: function (r, item) {
      var t = item[0], used = [], notes = t.map(function (l) { return until(function () { var x = r.pick(NOTES[l]); return used.indexOf(x) < 0 && used.push(x) && x; }); }), still = t.filter(function (l) { return l !== APP; }).length;
      function ask(l, i) {
        var me = 'Box ' + (i + 1) + ': ';
        return pick('box ' + (i + 1), LAYERS, LAYERS[l], LAYERS.map(function (x, j) {
          return [x, me + [['does a header say what is in a mail, a file or a page?'], ['in which header does the port stand?'], ['which header holds the IP addresses?'], ['which header holds the MAC addresses, and does this box need any other one?']][l][0] + (j < l && l !== LINK ? ' Does this job need more than that?' : '')];
        }));
      }
      return {
        spec: { notes: notes },
        stem: [
          P('In the cellar of a department store stand three grey boxes. All the messages of the house go through them. On each box somebody has stuck a note that says what it does.'),
          TABLE(['box', 'its note'], notes.map(function (x, i) { return [String(i + 1), x]; })),
          P('A box begins at the lowest layer, and it reads only as far up as its job needs.')
        ],
        parts: [
          part('The highest layer that each box reads', t.map(function (l, i) { return [ask(l, i)]; })),
          part('From now on, every program encrypts its messages before it hands them to the layer below. HTTPS does the same.', [
            [num('boxes that can still do their job', still, range(0, 4).filter(function (n) { return n !== still; }).map(function (n) { return [n, 'Encrypted: which headers can a box still read? And which boxes need the message itself?']; }))]
          ], { why: 'The three lower layers write their headers after that, so everybody can still read these. Only the message is encrypted.' })
        ]
      };
    }
  });

  // ---------- question 10: machines that get nothing new, and the layer of each fault ----------
  // [the scene, one machine, its plural, what it fetches]
  var PLACES = [
    ['In a covered market every stall has an electronic price board. All of them fetch the prices of the day from one server.', 'price board', 'price boards', 'prices'], ['Along a road stand electronic billboards. All of them fetch their pictures from one server.', 'billboard', 'billboards', 'pictures'],
    ['In a care home every room has a photo frame. All of them fetch new photos of the families from one server.', 'photo frame', 'photo frames', 'photos'], ['In some hotels a piano plays by itself. All these pianos fetch their pieces from one server.', 'piano', 'pianos', 'pieces']
  ];
  var FOUND = {};   // # is the machine, * what it fetches
  FOUND[LINK] = ['The plug of its network cable has come out.', 'A mouse has bitten through its network cable.', 'Its network card is broken, and sends nothing at all.', 'It uses Wi-Fi, and a new wall of concrete stands in the way of the radio waves.', 'Its network cable is far too long, so every frame arrives damaged.'];
  FOUND[INTERNET] = ['Its IP address belongs to another network.', 'Another device uses the same IP address, and gets its packets.', 'It has a wrong IP address for its router, so no packet leaves its own network.', 'A router on the way sends its packets to the wrong network.'];
  FOUND[TRANSPORT] = ['It reaches the server, but it asks at port 8080, and the program waits at port 80.', 'The program on the server has moved to another port, and nobody has told the #.', 'A firewall lets its packets through to all ports but the one that it needs.', 'A segment got lost on the way, and nobody has sent it again.', 'The segments came in the wrong order, and nobody has put them right.'];
  FOUND[APP] = ['The server answers: \u201cWrong password\u201d.', 'The server answers: \u201c500 Internal Server Error\u201d.', 'The answer comes, but in a format that the # cannot read.', 'The answer comes, but it holds the * of last week.', 'It asks for the wrong list of *, and gets it.'];
  // how far a fifth one comes, by the number of layers that have surely done their work
  var REACH = [
    ['its lamp for the network stays dark.', 'not even the nearest device hears anything from it.'], ['the first router gets its frames, but its packets come no further.', 'its frames come to the first router. Behind that router, nobody has seen a packet from it.'],
    ['its packets reach the server, but they do not come to the right program.', 'its packets come to the server, but there they arrive at a port where no program waits.'], ['the program on the server gets its request, and answers that it does not know the #.', 'the program on the server gets its request and answers, but the answer is an empty list.']
  ];
  // Of the 60, all four layers are hit in 20, three of them in 40. A fifth one comes past no layer in 9, past one in 15, past two in 21 and past three in 15
  var DONE = [0, 1, 2, 3, 2, 1, 3, 2, 0, 1, 2, 3, 2, 1, 3, 2, 0, 1, 2, 3];
  kind('A2.1.5', {
    id: 'fault', q: 10, land: 3, form: 'Why like that?', tag: 'the fault', keeps: 'four layers, one server', list: range(0, 60),
    make: function (r, item) {
      var s = PLACES[(item + Math.floor(item / 4)) % 4], which = r.shuffle([APP, TRANSPORT, INTERNET, LINK]), used = [], done = DONE[item % 20], minutes = r.pick([3, 4, 5, 6, 8, 10, 12]), k = r.int(0, 3), next = LAYERS[3 - done];
      if (item % 3) { which[3] = which[r.int(0, 2)]; which = r.shuffle(which); }
      function fit(x) { return x.replace('#', s[1]).replace('*', s[3]); }
      var found = which.map(function (l) { return until(function () { var x = fit(r.pick(FOUND[l])); return used.indexOf(x) < 0 && used.push(x) && x; }); }), steps = 4 - which[k], reach = fit(r.pick(REACH[done]));
      function ask(i) {
        var l = which[i];
        return pick('number ' + (i + 1), LAYERS, LAYERS[l], LAYERS.map(function (x) { return [x, 'Number ' + (i + 1) + ': ' + ['did the program on the server get the request? What does that say about the layers below it?', 'do the packets come to the right device? Then what is still missing?', 'do the frames travel? And do the packets come to the right device?', 'does any frame get through to the next device?'][l]]; }));
      }
      return {
        spec: { found: found, minutes: minutes, which: k, reach: reach },
        stem: [
          P(s[0] + ' This morning four ' + s[2] + ' got nothing new. A technician looks at each of them.'),
          TABLE(['number', 'what the technician finds'], found.map(function (x, i) { return [String(i + 1), x]; }))
        ],
        parts: [
          part('In which layer is each fault?', [[ask(0), ask(1)], [ask(2), ask(3)]]),
          part('The technician checks one layer after the other, from the lowest one up, and stops at the fault. One check takes ' + minutes + ' minutes.', [
            [num('minutes until the fault of number ' + (k + 1) + ' is found', steps * minutes, [[(5 - steps) * minutes, 'The minutes: is the lowest layer the one of the program, or the one of the cable?'], [(steps - 1) * minutes, 'The minutes: the check that finds the fault takes time as well.'], [4 * minutes, 'The minutes: does the technician go on behind the fault?'], [steps, 'The minutes: that is the number of checks. How long does each of them take?'], [minutes, 'The minutes: how many layers come first?']])]
          ], { why: steps + ' \u00d7 ' + minutes + ' = ' + steps * minutes + '. A layer can work only if all the layers below it work, so the lowest one comes first.' }),
          part('A fifth ' + s[1] + ' gets nothing new either. The technician knows only this: ' + reach, [
            [num('layers that have surely done their work', done, range(0, 5).filter(function (n) { return n !== done; }).map(function (n) { return [n, 'The layers: count from the lowest one up. How far did its message come?']; }))],
            [pick('the next layer to check', LAYERS, next, LAYERS.map(function (x) { return [x, 'The next layer: how far did the message come, and which layer takes over there?']; }))]
          ])
        ]
      };
    }
  });
});
