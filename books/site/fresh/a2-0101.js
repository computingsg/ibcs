/* The fresh questions of unit A2.1.1, PAN, LAN, WAN and VPN. Only the page of this unit loads this script: see "Fresh questions" in site/README.md.
   This unit prints no code. tools/fresh/a2_0101.py answers each question again with code/four_ways.py, the model that the unit's pages were made from. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, pick = K.pick, num = K.num, P = K.P, range = K.range;
  K.listings('A2.1.1', {}, {});

  var NETS = ['PAN', 'LAN', 'WAN'], ONE = 'one LAN', TWO = 'two LANs, joined by a WAN';
  function fill(t, o) { return t.replace(/\{(\w+)\}/g, function (all, k) { return o[k]; }); }
  function big(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
  function others(all, right) { return all.filter(function (x) { return x !== right; }); }
  function NET(cap, d) { var it = { p: 'net', nodes: d.nodes, links: d.links }; if (d.zones) it.zones = d.zones; it.cap = cap; return { t: 'network', items: [it] }; }
  // a pick between two, with one hint for the wrong one
  function either(label, two, yes, hint) { return pick(label, two, two[yes ? 0 : 1], [[two[yes ? 1 : 0], hint]]); }

  // ---------- question 1: a message and the parts of its way ----------
  // a, b: the two sides. Each has a place and a person with a large device, and mostly a small one that belongs to the same person
  var STORY = [
    { a: { who: 'the designer', at: 'the shipyard', big: ['tablet', 'tablet'], small: ['camera', 'camera'], yard: 'across the yard' }, b: { who: 'the carpenter', at: 'the workshop', big: ['phone', 'phone'], small: ['watch', 'watch'] },
      with: 'At a shipyard, a boat designer takes a photo of a hull. The camera passes it by radio to the designer\u2019s own tablet.', without: 'At a shipyard, a boat designer takes a photo of a hull with a tablet.',
      comes: 'It is for a carpenter in a workshop, {far} km away, and it comes to the carpenter\u2019s own phone.', then: 'The phone makes the carpenter\u2019s watch buzz.' },
    { a: { who: 'the diver', at: 'the harbour', big: ['phone', 'phone'], small: ['watch', 'watch'], yard: 'along the pier' }, b: { who: 'the teacher', at: 'the school', big: ['laptop', 'laptop'], small: ['ear', 'headset'] },
      with: 'Back in the harbour, a diver\u2019s watch passes the times of the dive by radio to the diver\u2019s own phone.', without: 'Back in the harbour, a diver types the times of the dive into a phone.',
      comes: 'They are for a teacher in a dive school, {far} km away, and they come to the teacher\u2019s own laptop.', then: 'The laptop reads them out in the teacher\u2019s headset.' },
    { a: { who: 'the pupil', at: 'the farm', big: ['laptop', 'laptop'], small: ['sensor', 'sensor'], yard: 'past the barn' }, b: { who: 'the teacher', at: 'the school', big: ['tablet', 'tablet'], small: ['ear', 'hearing aids'] },
      with: 'On a farm, a pupil plays the bagpipes. A sensor on the bag passes the sound by radio to the pupil\u2019s own laptop.', without: 'On a farm, a pupil plays the bagpipes in front of a laptop.',
      comes: 'The sound is for a teacher in a music school, {far} km away, and it comes to the teacher\u2019s own tablet.', then: 'The tablet plays it in the teacher\u2019s hearing aids.' },
    { a: { who: 'the cartoonist', at: 'the guest house', big: ['phone', 'phone'], small: ['ear', 'headset'], yard: 'through the garden' }, b: { who: 'the editor', at: 'the newspaper', big: ['laptop', 'laptop'], small: ['speaker', 'speaker'] },
      with: 'In a guest house, a cartoonist speaks the words for a cartoon into a headset. It passes them by radio to the cartoonist\u2019s own phone.', without: 'In a guest house, a cartoonist types the words for a cartoon into a phone.',
      comes: 'They are for an editor in the house of a newspaper, {far} km away, and they come to the editor\u2019s own laptop.', then: 'The laptop reads them out on the editor\u2019s small wireless speaker.' },
    { a: { who: 'the geologist', at: 'the camp', big: ['tablet', 'tablet'], small: ['sensor', 'sensor'], yard: 'past the tents' }, b: { who: 'the professor', at: 'the university', big: ['phone', 'phone'], small: ['watch', 'watch'] },
      with: 'At a camp, a geologist holds a sensor to a rock. It passes its reading by radio to the geologist\u2019s own tablet.', without: 'At a camp, a geologist types the weight of a rock into a tablet.',
      comes: 'The number is for a professor in a university, {far} km away, and it comes to the professor\u2019s own phone.', then: 'The phone makes the professor\u2019s watch buzz.' },
    { a: { who: 'the conductor', at: 'the hotel', big: ['phone', 'phone'], small: ['watch', 'watch'], yard: 'along the corridors' }, b: { who: 'the drummer', at: 'the band room', big: ['tablet', 'tablet'], small: ['ear', 'earphones'] },
      with: 'In a hotel, the conductor of a brass band beats time. A watch feels the beat and passes it by radio to the conductor\u2019s own phone.', without: 'In a hotel, the conductor of a brass band taps the beat on a phone.',
      comes: 'The beat is for a drummer in the band room, {far} km away, and it comes to the drummer\u2019s own tablet.', then: 'The tablet plays it in the drummer\u2019s wireless earphones.' }
  ];
  // the parts of a way: s from the small device to the large one, w the Wi-Fi of the first place, y a cable of its own, m mobile data, l the line between the places,
  // v the Wi-Fi of the second place, t from the large device to the small one
  var WAY = ['swlvt', 'swlv', 'swylv', 'smlv', 'wlvt', 'mlvt'], ANSWER = { s: 'PAN', w: 'LAN', y: 'LAN', m: 'WAN', l: 'WAN', v: 'LAN', t: 'PAN' };
  function wayMap(s, way, far, says) {   // the sender\u2019s side above, the other side below it, and the provider at the right, between them
    var A = s.a, B = s.b, has = function (x) { return way.indexOf(x) >= 0; }, mobile = has('m'), nodes = {}, links = [], n = 0;
    function put(k, x, y, kindName) { nodes[k] = { at: [x, y], kind: kindName[0], name: kindName[1] }; }
    function join(a, b, radio, x) { var l = { a: a, b: b }; if (radio) l.kind = 'radio'; if (x) { n += 1; if (says) l.say = says[n - 1]; else l.mark = String(n); } links.push(l); }
    var x0 = has('s') ? 0 : -1, step = has('y') ? 19 : 24, at = function (i) { return (x0 && mobile ? 13 : 6) + step * (i + (x0 ? 0 : 1)); };
    if (has('s')) put('S', 6, 0, A.small);
    put('D', at(0), 0, A.big); put('W', at(1), 0, mobile ? ['tower', 'mast'] : ['ap', 'Wi-Fi']);
    if (has('y')) { put('Y', at(2), 0, ['router', 'router']); nodes.Y.side = 'above'; }
    put('C', 75.4, 17, ['cloud', 'a provider']); put('V', 54, 34, ['ap', 'Wi-Fi']); put('E', 32, 34, B.big);
    if (has('t')) put('F', 10, 34, B.small);
    if (has('s')) join('S', 'D', true, true);
    join('D', 'W', true, true);
    if (has('y')) join('W', 'Y', false, true);
    join(has('y') ? 'Y' : 'W', 'C', false, true); if (has('y')) links[n - 1].t = 0.62; join('C', 'V', false, false); join('V', 'E', true, true);
    if (has('t')) join('E', 'F', true, true);
    return NET('The way', { nodes: nodes, links: links, zones: [
      { around: (has('s') ? ['S'] : []).concat(['D'], mobile ? [] : ['W'], has('y') ? ['Y'] : []), name: 'at ' + A.at, kind: 'other', pad: 1.2 },
      { around: ['V', 'E'].concat(has('t') ? ['F'] : []), name: 'at ' + B.at + ', ' + far + ' km away', kind: 'other', pad: 1.2 }] });
  }
  kind('A2.1.1', {
    id: 'parts', q: 1, land: 1, form: 'Trace', tag: 'whose part of the way it is', keeps: 'one message, from the first device to the last', list: range(0, 60),
    make: function (r, item) {
      var s = STORY[(item + Math.floor(item / 6)) % 6], way = WAY[item % 6], A = s.a, B = s.b, far = r.pick([3, 12, 40, 90, 300, 2000]), yard = r.pick([80, 150, 250]), ps = way.split('');
      var has = function (x) { return way.indexOf(x) >= 0; }, wifi = 'the Wi-Fi';
      var WORDS = { s: ['the ' + A.small[1], 'the ' + A.big[1]], w: ['the ' + A.big[1], wifi], y: [wifi, 'the router'], m: ['the ' + A.big[1], 'the mast'], l: [has('m') ? 'the mast' : A.at, B.at], v: [wifi, 'the ' + B.big[1]], t: ['the ' + B.big[1], 'the ' + B.small[1]] };
      var OWNER = { s: A.who, w: A.at, y: A.at, m: 'the provider', l: 'the provider', v: B.at, t: B.who }, WHO = [A.who, A.at, 'the provider', B.at, B.who];
      var label = function (i) { return 'part ' + (i + 1) + ', from ' + WORDS[ps[i]][0] + ' to ' + WORDS[ps[i]][1]; };
      var HINT = {
        s: { LAN: 'whose are the two devices at its ends?', WAN: 'how long is this part?' }, t: { LAN: 'whose are the two devices at its ends?', WAN: 'it is far from ' + A.who + '. How long is this part itself?' },
        w: { PAN: 'who else at ' + A.at + ' can use this Wi-Fi?', WAN: 'does this part leave ' + A.at + '?' }, v: { PAN: 'who else at ' + B.at + ' can use this Wi-Fi?', WAN: 'it is far from ' + A.who + '. How long is this part itself?' },
        y: { PAN: 'do only the devices of one person use this cable?', WAN: yard + ' m is long for a cable. Whose cable is it?' }, m: { PAN: 'whose is the mast?', LAN: 'this is radio, and so is Wi-Fi. But whose is the mast?' }, l: { PAN: 'who owns the line between the two places?', LAN: 'who owns the line between the two places?' }
      };
      var net = function (i) { var p = ps[i], right = ANSWER[p]; return pick(label(i), NETS, right, others(NETS, right).map(function (x) { return [x, 'Part ' + (i + 1) + ': ' + HINT[p][x]]; })); };
      // two parts that break: of two owners, and the provider's line is one of them in two questions out of three
      var any = r.shuffle(range(0, ps.length)), first = item % 3 ? ps.indexOf('l') : any[0], second = any.filter(function (i) { return OWNER[ps[i]] !== OWNER[ps[first]]; })[0], broken = [first, second].sort();
      var mend = function (i) {
        var p = ps[i], right = OWNER[p], lead = 'Part ' + (i + 1) + ': ';
        return pick(label(i), WHO, right, others(WHO, right).map(function (x) { return [x, lead + (right === 'the provider' ? 'who is paid for this part, month after month?' : x === 'the provider' ? 'does anybody pay a provider for this part?' : right === A.who || right === B.who ? 'who uses both devices at its ends?' : 'whose ' + (p === 'y' ? 'cable' : 'Wi-Fi') + ' is it?')]; }));
      };
      var cut = ps.length === 5 ? 3 : 2, a = range(0, ps.length).map(net);
      var stem = (has('s') ? s['with'] : s.without) + ' ' + fill(s.comes, { far: far === 2000 ? '2,000' : far }) + (has('t') ? ' ' + s.then : '');
      var how = has('m') ? 'There is no Wi-Fi at ' + A.at + ', so the ' + A.big[1] + ' uses mobile data. The mast and the line belong to a provider.'
        : 'Both places have Wi-Fi of their own' + (has('y') ? ', and at ' + A.at + ' a cable of ' + yard + ' m goes ' + A.yard + ' to the router' : '') + '. A provider\u2019s line joins the two places.';
      return {
        spec: { ends: ps.map(function (p) { return { s: [A.who, A.who], w: [A.who, A.at], y: [A.at, A.at], m: [A.who, 'a provider'], l: ['a provider', B.at], v: [B.at, B.who], t: [B.who, B.who] }[p]; }), people: [A.who, B.who], broken: broken },
        stem: [P(stem), P(how), wayMap(s, way, far === 2000 ? '2,000' : far)],
        parts: [
          part('The network of each part', [a.slice(0, cut), a.slice(cut)], { rule: 'One mark for parts 1 ' + (cut === 3 ? 'to 3' : 'and 2') + ', and one for the others.', show: [wayMap(s, way, far === 2000 ? '2,000' : far, ps.map(function (p) { return ANSWER[p]; }))] }),
          part('If this part breaks, who can mend it?', [broken.map(mend)], { why: 'Whoever owns a part looks after it. Everybody else can only ask.' })
        ]
      };
    }
  });

  // ---------- question 2: two pairs of buildings, equally far apart ----------
  // [the owner, the two buildings, the cable, the job that they share]
  var OWN = [
    ['the vineyard', 'The press house and the cellar of a vineyard', 'on a cable under its own vines', 'A screen in the press house shows how warm the cellar is.'],
    ['the salt works', 'The office and the store of a salt works', 'on a cable beside its own ponds', 'The office reads the scales in the store.'],
    ['the sawmill', 'The saw hall and the drying hall of a sawmill', 'on a cable across its own yard', 'Both halls use one list of planks.'],
    ['the brickworks', 'The kiln and the gatehouse of a brickworks', 'on a cable along its own rails', 'The gatehouse sees how hot the kiln is.'],
    ['the tea estate', 'The factory and the tasting room of a tea estate', 'on a cable through its own fields', 'Both write into one book of harvests.'],
    ['the rope works', 'The long hall and the store of a rope works', 'on a cable in its own ditch', 'The store sees how many metres of rope are ready.'],
    ['the stud farm', 'The stables and the vet\u2019s room of a stud farm', 'on a cable under its own paddock', 'The vet\u2019s room sees the cameras in the stables.'],
    ['the cider maker', 'The apple store and the press of a cider maker', 'on a cable along the maker\u2019s own wall', 'The press sees how many crates are left.']
  ];
  // [the owner, the two houses, the job that they share, one of the two houses]
  var HIRED = [
    ['the dairy farm', 'Two cheese shops of one dairy farm', 'Both tills use one list of prices.', 'cheese shop'], ['the foundation', 'Two clock museums of one foundation', 'Both desks sell tickets from one plan of tours.', 'museum'],
    ['the music firm', 'Two piano shops of one music firm', 'Both see which pianos are lent out.', 'piano shop'], ['the neighbours', 'Two button shops of two neighbours', 'Both look into one list of buttons.', 'button shop'],
    ['the knitters', 'Two wool shops of four knitters', 'Both order from one list of colours.', 'wool shop'], ['the walking club', 'Two tea rooms of one walking club', 'Both use one book of guests.', 'tea room'],
    ['the partners', 'Two nail bars of three partners', 'Both use one book of appointments.', 'nail bar'], ['the brothers', 'Two saddle shops of three brothers', 'Both see which saddles are being mended.', 'saddle shop']
  ];
  kind('A2.1.1', {
    id: 'owner', q: 2, land: 1, form: 'Compare', tag: 'who owns the way between the buildings', keeps: 'the distance, and one shared job', list: range(0, 60),
    make: function (r, item) {
      var o = OWN[item % 8], h = HIRED[(item + Math.floor(item / 8)) % 8], change = Math.floor(item / 2) % 4, far = r.pick([90, 120, 200, 250, 400, 600, 800]), first = r.bool(), WHO = [o[0], h[0], 'a provider'];
      var A = { who: o[0], owner: o[0], say: '**' + o[1] + '**, ' + o[2] + '. ' + o[3] }, B = { who: h[0], owner: 'a provider', say: '**' + h[1] + '**, in two streets, on a line that a provider rents out. ' + h[2] }, rows = first ? [A, B] : [B, A];
      // what changes afterwards: [the pair, the sentence, the owner of the way, how many LANs]
      var C = [
        [A, 'The two buildings of ' + o[0] + ' get Wi-Fi, and it is joined to the cable.', o[0], 1],
        [B, 'Both ' + h[3] + 's get Wi-Fi.', 'a provider', 2],
        [A, 'A digger tears up the cable of ' + o[0] + '. In its place, the two buildings now use a line that is rented from a provider.', 'a provider', 2],
        [B, 'The second ' + h[3] + ' moves into the house beside the first one. The line is given up, and a cable of ' + h[0] + ' goes through the wall.', h[0], 1]
      ][change];
      var pairOf = function (x, n) {
        var mine = x === A;
        return [
          pick('pair ' + n + ': the way belongs to', WHO, x.owner, others(WHO, x.owner).map(function (w) { return [w, 'Pair ' + n + ': ' + (w === 'a provider' || w === x.who ? 'read on from \u201con a ' + (mine ? 'cable' : 'line') + '\u201d.' : 'is that the owner of this pair?')]; })),
          either('pair ' + n + ' is', [ONE, TWO], mine, 'Pair ' + n + ': ' + far + ' m is the distance of both pairs. What else decides?')];
      };
      return {
        spec: { pairs: rows.map(function (x) { return { who: x.who, line: x === A ? 'its own cable' : 'rented' }; }), change: { who: C[0].who, line: ['its own cable', 'rented', 'rented', 'its own cable'][change] } },
        stem: [P('Here are two pairs of buildings. In each pair, ' + far + ' m lie between them.'), P('Pair 1: ' + rows[0].say), P('Pair 2: ' + rows[1].say)],
        parts: [
          part('The same distance, and two owners', rows.map(function (x, i) { return pairOf(x, i + 1); }), { why: far + ' m lie between them both times. Whoever owns the way makes the difference: with one owner all the way it is one LAN, and with a provider between two LANs there is a WAN.' }),
          part('Later, something changes. ' + C[1], [[
            pick('the way between the two now belongs to', WHO, C[2], others(WHO, C[2]).map(function (w) { return [w, w !== C[0].who && w !== 'a provider' ? 'That is the owner of the other pair.' : change === 1 ? 'Does the Wi-Fi change anything on the street between the houses?' : change === 0 ? 'Does the Wi-Fi change anything on the way between the buildings?' : 'Read the change once more. What lies between them now?']; })),
            either('the number of LANs in this pair now', ['one', 'two'], C[3] === 1, change === 0 ? 'The Wi-Fi is joined to the cable. Is it a network apart from it?' : change === 1 ? 'Each house has its own Wi-Fi now. What lies between the houses?' : 'Walk in your mind from door to door. Do you meet another owner?')
          ]], { why: ['The Wi-Fi has the same owner, and it is joined to the same cable. Only the last few metres go by radio.', 'Wi-Fi reaches through a house, not through a town. Between the houses there is still the line of the provider.', 'The buildings are where they were. But now somebody else owns the way between them, so there is one LAN at each end and a WAN between them.', 'Now the whole way has one owner, so the two LANs have become one.'][change] })
        ]
      };
    }
  });

  // ---------- question 3: a VPN, and its settings ----------
  // [the maker, the place with the computer, the other place, what both work with, the same in one word]
  var CRAFT = [
    ['A thatcher', 'office', 'reed store', 'one list of roofs', 'the list'], ['A fan maker', 'workshop', 'shop', 'the drawings of next year\u2019s fans', 'the drawings'],
    ['A tannery', 'office', 'warehouse', 'one list of prices for leather', 'the list'], ['A drum maker', 'workshop', 'showroom', 'one book of orders', 'the book'],
    ['A mask maker', 'studio', 'shop', 'the photos of all the masks', 'the photos'], ['A mosaic maker', 'workshop', 'store', 'the plans of new mosaics', 'the plans']
  ];
  var FAULTS = {   // [how it is said, in two ways, whether the tunnel is up, encrypted (lock), and closed to strangers (door)]
    lock: [['the tunnel is there, but nothing in it is encrypted.', 'the encryption of the tunnel is switched off.'], { up: true, lock: false, door: true }],
    door: [['the tunnel is encrypted, but it lets in anybody who knows its address, without a password.', 'the tunnel is encrypted, but its password stands on the maker\u2019s website for everybody to read.'], { up: true, lock: true, door: false }],
    both: [['nothing in the tunnel is encrypted, and it lets in anybody who knows its address, without a password.', 'the encryption is switched off, and the password stands on the maker\u2019s website for everybody to read.'], { up: true, lock: false, door: false }],
    down: [['no tunnel comes up at all.', 'the tunnel is switched off.'], { up: false, lock: true, door: true }],
    fine: [['the tunnel is encrypted, and it lets in only those who have the password.', 'the encryption is switched on, and nobody gets in without the password.'], { up: true, lock: true, door: true }]
  };
  // what changes later, and into which state
  var LATER = {
    lock: [['the encryption is switched on', 'fine'], ['the password gets onto the maker\u2019s website', 'both']], door: [['the tunnel gets a new password that nobody outside knows', 'fine'], ['the encryption is switched off', 'both']],
    both: [['the encryption is switched on', 'door'], ['the tunnel gets a new password that nobody outside knows', 'lock']], down: [['the tunnel comes up, encrypted and with a secret password', 'fine'], ['the tunnel comes up with a secret password, but without encryption', 'lock']],
    fine: [['the password gets onto the maker\u2019s website', 'door'], ['the encryption is switched off', 'lock']]
  };
  var MAY = ['possible', 'not possible'];
  kind('A2.1.1', {
    id: 'lock', q: 3, land: 2, form: 'Sabo', tag: 'the lock', keeps: 'two places, and one line between them', list: range(0, 60),
    make: function (r, item) {
      var name = ['lock', 'door', 'both', 'down', 'fine'][item % 5], c = CRAFT[item % 6], f = FAULTS[name], s = f[1], turn = Math.floor(item / 30), L = LATER[name][(item + turn) % 2], t = FAULTS[L[1]][1], IT = c[4], there = 'the ' + c[2], far = r.pick([15, 30, 60, 120]);
      var readRow = function () { return 'somebody at the provider reads ' + IT + ' on the way'; }, strangerRow = 'a stranger who knows the address opens ' + IT + ' from home';
      // the dangers that no tunnel takes away
      var ALWAYS = [
        ['cut', 'a digger cuts the line between the two towns', 'does a tunnel protect the cable that it runs over?'],
        ['page', 'a page with ' + (IT === 'the list' ? 'a part of the list' : IT === 'the book' ? 'a part of the book' : IT === 'the photos' ? 'a photo' : IT === 'the plans' ? 'a plan' : 'a drawing') + ' is printed and left on a bus', 'does a tunnel protect what is on paper?'],
        ['thief', 'a thief carries the computer out of the ' + c[1], 'a thief comes to the computer itself. Is the tunnel needed for that?']
      ];
      var extra = r.pick(ALWAYS), rows = r.shuffle([
        ['use', there + ' works with ' + IT, s.up, s.up ? 'the tunnel is there. Does it still join the two LANs?' : 'the computer answers only to devices in its own LAN. Is ' + there + ' in it now?'],
        ['read', readRow(), s.up && !s.lock, !s.up ? (/s$/.test(IT) ? 'do ' : 'does ') + IT + ' travel at all now?' : s.lock ? 'the provider carries everything. But in which form?' : 'what hides ' + IT + ' on the line now?'],
        ['stranger', strangerRow, s.up && !s.door, !s.up ? 'is there a tunnel that a stranger could come in by?' : s.door ? 'the stranger finds the tunnel. What is still missing?' : 'what does the tunnel ask of somebody who wants to come in?'],
        [extra[0], extra[1], true, extra[2]]
      ]);
      var ask = function (x, i) { return either((i + 1) + ': ' + x[1], MAY, x[2], 'Row ' + (i + 1) + ': ' + x[3]); };
      var was = function (k) { return k ? 'possible' : 'not possible'; };
      return {
        spec: { who: c[0], now: s, rows: rows.map(function (x) { return x[0]; }), later: t, asked: s.up ? ['read', 'stranger'] : ['use', 'read'] },
        stem: [
          P(c[0] + ' has ' + (/^[aeiou]/.test(c[1]) ? 'an ' : 'a ') + c[1] + ' and ' + (/^[aeiou]/.test(c[2]) ? 'an ' : 'a ') + c[2] + ' in two towns, ' + far + ' km apart. Both work with ' + c[3] + ' on a computer in the ' + c[1] + '. It answers only to devices in its own LAN, and it does not encrypt anything itself. A VPN joins the two places over the line of a provider.'),
          P((name === 'fine' ? 'Today somebody has checked the settings of the VPN. All is well: ' : 'Today somebody has changed the settings of the VPN. ' + (name === 'both' ? 'Two things are' : 'One thing is') + ' wrong now: ') + f[0][turn])
        ],
        parts: [
          part('What is possible now?', [[ask(rows[0], 0), ask(rows[1], 1)], [ask(rows[2], 2), ask(rows[3], 3)]], { rule: 'One mark for rows 1 and 2, and one for rows 3 and 4.',
            why: name === 'down' ? 'Without a tunnel, ' + there + ' is outside the LAN of the ' + c[1] + '. This fault shows at once, and ' + IT + (/s$/.test(IT) ? ' do' : ' does') + ' not travel at all.' : name === 'fine' ? 'The encryption keeps the provider from reading, and the password keeps strangers out. Against the rest, a tunnel does not help.' : big(there) + ' works as always, so nobody there notices that something is wrong.' }),
          part('Later, ' + L[0] + ', and nothing else changes. What is possible then?', [[
            s.up ? null : either(there + ' works with ' + IT, MAY, t.up, 'The computer answers only to devices in its own LAN. Is ' + there + ' in it after the change?'),
            either(readRow(), MAY, t.up && !t.lock, 'Does the change touch the encryption' + (s.lock === t.lock && s.up ? '?' : '? What does the provider get to see on the line now?')),
            s.up ? either(strangerRow, MAY, t.up && !t.door, 'Who knows the password after the change, or is there none?') : null
          ].filter(Boolean)], { why: s.up ? 'Encryption keeps those on the way from reading. A password keeps strangers from coming in. They are two things, and a VPN needs both.' : 'The tunnel brings ' + there + ' into the LAN of the ' + c[1] + ' again. Whether somebody on the way can read along is another matter: that is decided by the encryption.' })
        ]
      };
    }
  });

  // ---------- question 4: a tunnel, and the place where it ends ----------
  // [who, two pages of the web, the person’s own place, what lies on the server there, where the VPN firm stands]
  var AWAY = [
    ['a wedding photographer', ['the page of a shop for lenses', 'a page with the tides for a beach'], 'the studio', 'the list of weddings', 'Norway'],
    ['a bassoon player', ['a page with the times of night trains', 'the page of a shop for reeds'], 'the theatre', 'the scores', 'Chile'],
    ['a truffle dealer', ['a page with the prices of other dealers', 'a page about truffle dogs'], 'the warehouse', 'the list of truffles', 'Iceland'],
    ['a painter of stained glass', ['the page of a shop for lead', 'a page about old church windows'], 'the workshop', 'the drawings', 'Ghana'],
    ['a lace maker', ['a page about old patterns', 'the page of a shop for thread'], 'the school', 'the patterns', 'Canada'],
    ['a judge of horse shows', ['a page with the results of other shows', 'a page about a rare breed of horse'], 'the stables', 'the list of horses', 'Peru']
  ];
  var PLACES = [['in a hotel', 'the hotel'], ['in a youth hostel', 'the hostel'], ['in a motorway café', 'the café'], ['at an airport', 'the airport'], ['in a library', 'the library'], ['in a bus station', 'the station'], ['at a spa', 'the spa'], ['in a ski lodge', 'the lodge']];
  var READ = ['can read it', 'cannot read it'], SEE = ['can see it', 'cannot see it'];
  // [where the tunnel ends, is it in use, is the page on the server of the person’s own place]. Every sixth question is of one of these
  var CASES = [['firm', true, false], ['own', true, false], ['firm', false, false], ['firm', true, false], ['own', true, true], ['own', false, false]];
  kind('A2.1.1', {
    id: 'ends', q: 4, land: 2, form: 'Predict', tag: 'where the tunnel ends', keeps: 'one laptop, one request, one map', list: range(0, 60),
    make: function (r, item) {
      var w = AWAY[(item + Math.floor(item / 6)) % 6], c = CASES[item % 6], own = c[0] === 'own', on = c[1], home = c[2], site = w[1][(Math.floor(item / 36) + (item % 6 === 3 ? 1 : 0)) % 2], at = PLACES[(item + Math.floor(item / 8) + 3 * Math.floor(item / 36)) % 8];
      var who = w[0] === 'a judge of horse shows' ? 'the judge' : w[0].replace(/^an? /, 'the '), end = own ? w[2] : 'the VPN firm', HERE = at[1], one = 'provider 1', two = 'provider 2', page = home ? 'file' : 'site';
      var map = function (marked) {
        var nodes = { L: { at: [6, 0], kind: 'laptop', name: 'laptop' }, W: { at: [27, 0], kind: 'ap', name: 'Wi-Fi' }, O: { at: [51, 0], kind: 'cloud', name: one, side: 'above' }, S: { at: [75, 0], kind: 'server', name: home ? 'a site' : 'the site', side: 'above' },
          X: { at: [51, 32], kind: 'server', name: end.replace('the ', '') }, T: { at: [75, 32], kind: 'cloud', name: two } };
        var go = on ? [{ a: 'L', b: 'W', kind: 'tunnel' }, { a: 'W', b: 'O', kind: 'tunnel' }, { a: 'O', b: 'X', kind: 'tunnel' }].concat(home ? [{ a: 'X', b: 'T' }, { a: 'T', b: 'S' }] : [{ a: 'X', b: 'T', on: true, arrow: 'to' }, { a: 'T', b: 'S', on: true, arrow: 'to' }], [{ a: 'O', b: 'S' }])
          : [{ a: 'L', b: 'W', kind: 'radio', on: true }, { a: 'W', b: 'O', on: true, arrow: 'to' }, { a: 'O', b: 'S', on: true, arrow: 'to' }, { a: 'O', b: 'X' }, { a: 'X', b: 'T' }, { a: 'T', b: 'S' }];
        return NET(marked ? 'The way of the request' : 'The map', { nodes: nodes, links: marked ? go : [{ a: 'L', b: 'W', kind: 'radio' }, { a: 'W', b: 'O' }, { a: 'O', b: 'X' }, { a: 'X', b: 'T' }, { a: 'T', b: 'S' }, { a: 'O', b: 'S' }], zones: [{ around: ['L', 'W'], name: HERE.replace('the ', 'at the '), kind: 'other', pad: 1.2 }] });
      };
      var reads = [!on, !on, on, on && !home];   // the place, provider 1, the end of the tunnel, provider 2
      var HINT = on ? ['does the request travel in the tunnel here, and who can open it?', 'does the request travel in the tunnel here, and who can open it?', 'where does the tunnel end, and who ' + (home ? 'answers the request?' : 'sends the request on?'), home ? 'where does the request want to go? Does it come past here?' : 'is the request still in the tunnel when it comes here?']
        : ['what hides the request here, with the VPN switched off?', 'what hides the request here, with the VPN switched off?', 'does the request come past here today?', 'does the request come past here today?'];
      var row = function (i, name) { return either(name, READ, reads[i], big(name) + ': ' + HINT[i]); };
      var FROM = [HERE, one, end], right = on ? end : HERE;
      return {
        spec: { who: w[0], opens: home ? w[3] : site, on: on, place: HERE, end: end, home: home },
        stem: [
          P(big(w[0]) + ' sits ' + at[0] + ' and opens ' + (home ? w[3] + ' on the server of ' + end : site) + '. The laptop uses the Wi-Fi of ' + HERE + '. The ' + (home ? 'server' : 'site') + ' has no encryption of its own.'),
          P('The laptop has a VPN, with an encrypted tunnel that ends ' + (own ? 'at ' + end + ', the place where ' + who + ' works' : 'at a VPN firm in ' + w[4]) + '. ' + (home ? 'The server answers only to devices in the LAN there.' : 'From there, requests go on to the web.') + ' ' + (on ? 'The VPN is switched on.' : 'Today the VPN is switched off.')),
          map(false)
        ],
        parts: [
          part('Who can read the request on its way?', [[row(0, HERE), row(1, one)], [row(2, end), row(3, two)]], { show: [map(true)],
            why: !on ? 'With the VPN switched off, the request takes the short way, and nothing hides it. ' + big(end) + ' and provider 2 never get it.' : home ? 'The request goes to ' + end + ' and no further, and the tunnel protects it all the way. Provider 2 never gets it.'
              : 'The encryption protects the request as far as the tunnel goes. ' + big(end) + ' opens the tunnel, and behind it the request travels like any other.' }),
          part('What do others see of it?', [[
            either('which ' + page + ' is opened: ' + HERE, SEE, !on, on ? 'What does ' + HERE + ' see outside on the tunnel: the ' + page + ', or the place where the tunnel ends?' : 'What hides the request on this Wi-Fi today?'),
            pick(home ? 'for the server, the laptop is in the network of' : 'for the site, the request comes from', FROM, right, others(FROM, right).map(function (x) {
              return [x, x === one ? (home ? 'A provider only carries the request. Where does it come out of the tunnel?' : 'A provider only carries the request. Who hands it to the web?') : !on ? 'Follow the request backwards from the site. Is the tunnel in use today?' : home ? 'Follow the request backwards from the server. Where does it come out of the tunnel?' : 'Follow the request backwards from the site. Who has sent it on, out of the tunnel?'];
            }))
          ]], { why: !on ? 'Without a tunnel, ' + HERE + ' sees where each request goes, and the site sees that it comes from ' + HERE + '.' : big(HERE) + ' sees only that the laptop talks to ' + end + '. ' + (home ? 'For the server, the laptop counts as a device in its own LAN, because the tunnel ends there.' : 'The site sees ' + end + ', because the request comes out of the tunnel there.') })
        ]
      };
    }
  });

  // ---------- question 6: a server that answers only to its own LAN ----------
  // [who keeps it, what, one of them, the place, a room, another room, outdoors, next door]
  var KEEPS = [
    ['A globe maker', 'the maps for its globes', 'a map', 'the workshop', 'the paint room', 'the store', 'the yard', 'the bakery'], ['A kite museum', 'the photos of its kites', 'a photo', 'the museum', 'the reading room', 'the ticket hall', 'the garden', 'the bank'],
    ['A pearl dealer', 'the prices of its pearls', 'a price', 'the shop', 'the back room', 'the cellar', 'the yard', 'the pharmacy'], ['A bell foundry', 'the drawings of its bells', 'a drawing', 'the foundry', 'the casting hall', 'the tuning room', 'the yard', 'the school'],
    ['A maker of glass eyes', 'the photos of 3,000 eyes', 'a photo', 'the studio', 'the waiting room', 'the furnace room', 'the garden', 'the restaurant'], ['A shoe museum', 'the stories of its shoes', 'a story', 'the museum', 'the lecture hall', 'the repair room', 'the courtyard', 'the theatre']
  ];
  var ANSWERS = ['it answers', 'it does not'];
  // [the words, the network that the device is on, the hint]. O: the place
  var INSIDE = [
    ['at a desk in {O}, by cable', 'to which network does this cable belong?'], ['in {room}, on the Wi-Fi of {O}', 'whose Wi-Fi is this?'], ['in {out}, {m} m from the server, on the Wi-Fi of {O}', 'it is a long way from the server. But whose Wi-Fi is this?'],
    ['at a desk in {O}, with a tablet from home, on the Wi-Fi of {O}', 'the server asks where a device is, not whose it is. Whose Wi-Fi is this?'], ['in {room2}, at the end of a cable of {O} that is {m} m long', 'the cable is long. Whose is it?']
  ], OUTSIDE = [
    ['in {next} next door, 10 m from the server, on the Wi-Fi of {next}', 'ten metres are near. Whose Wi-Fi is this?', 'next door'], ['at home, with a laptop of {O}, on the Wi-Fi at home', 'the laptop belongs to {O}. Whose Wi-Fi is it on?', 'home'],
    ['at a desk in {O}, with a phone on mobile data', 'the phone is in the building. Which network is it on?', 'a mobile network'], ['on a train, with a tablet of {O} on mobile data', 'the tablet belongs to {O}. Which network is it on?', 'a mobile network'], ['in a hotel abroad, on the Wi-Fi of the hotel', 'whose Wi-Fi is this?', 'the hotel']
  ];
  kind('A2.1.1', {
    id: 'place', q: 6, land: 3, form: 'Can or not?', tag: 'where the device is', keeps: 'one server with one rule', list: range(0, 60),
    make: function (r, item) {
      var k = KEEPS[(item + Math.floor(item / 6)) % 6], o = { O: k[3], room: k[4], room2: k[5], out: k[6], next: k[7] }, n = [2, 1, 3, 2, 1, 2][item % 6];
      var say = function (x, inside) { var f = { O: o.O, room: o.room, room2: o.room2, out: o.out, next: o.next, m: r.pick([60, 80, 90]) }; return { say: fill(x[0], f), hint: fill(x[1], f), net: inside ? k[3] : x[2], inside: inside }; };
      var rows = r.shuffle(r.sample(INSIDE, n).map(function (x) { return say(x, true); }).concat(r.sample(OUTSIDE, 4 - n).map(function (x) { return say(x, false); })));
      var outs = range(0, 4).filter(function (i) { return !rows[i].inside; }), who = r.pick(outs);
      // two tunnels for this person: [the words, the network where it ends]. In a third of the questions, neither ends in the right place
      var T = { in: ['in the network of ' + k[3], k[3]], firm: ['at a VPN firm', 'a VPN firm'], friend: ['at the home of a friend', 'the home of a friend'] }, two = [['in', 'firm'], ['friend', 'in'], ['firm', 'friend'], ['firm', 'in'], ['in', 'friend'], ['friend', 'firm']][(item + Math.floor(item / 6)) % 6].map(function (x) { return T[x]; });
      var ask = function (x, i) { return either((i + 1) + ': ' + x.say, ANSWERS, x.inside, 'Row ' + (i + 1) + ': ' + x.hint); };
      return {
        spec: { who: k[0], own: k[3], rows: rows.map(function (x) { return x.net; }), tunnels: two.map(function (t) { return t[1]; }) },
        stem: [P(k[0] + ' keeps ' + k[1] + ' on a server of its own. The server answers only to devices in the LAN of ' + k[3] + '. Four people who may see them ask for ' + k[2] + '. No VPN is switched on.')],
        parts: [
          part('Who gets an answer?', [[ask(rows[0], 0), ask(rows[1], 1)], [ask(rows[2], 2), ask(rows[3], 3)]], { rule: 'One mark for rows 1 and 2, and one for rows 3 and 4.', why: 'The server asks on which network a device is. It does not ask how near the device is, or who owns it.' }),
          part('The person of row ' + (who + 1) + ' switches on a VPN and asks again', [two.map(function (t) { return either('with a tunnel that ends ' + t[0], ANSWERS, t[1] === k[3], 'The far end of a tunnel counts as the place of the device. In which network is this end?'); })], {
            why: 'A device at the far end of a tunnel counts as a device of the network where the tunnel ends. ' + (two.some(function (t) { return t[1] === k[3]; }) ? 'So only the tunnel into the network of ' + k[3] + ' helps.' : 'Neither of these two ends in the network of ' + k[3] + '.') })
        ]
      };
    }
  });

  // ---------- question 7: four bad days, and one network each day ----------
  // [where, its short name, [what is joined inside, works, fails, as a sign] twice, who has the headset, whose files, where these are kept]
  var HOUSES = [
    ['at some dog kennels', 'the kennels', ['a printer', 'The laptop prints the plan for the feeding.', 'The laptop finds no printer.', 'the laptop prints a plan'], ['a camera above the puppies', 'The laptop shows the camera above the puppies.', 'The laptop gets no picture from the camera above the puppies.', 'the laptop shows the puppies'], 'the dog trainer', 'the vet', 'the practice of the vet'],
    ['on an ostrich farm', 'the farm', ['a sensor in the egg room', 'The laptop shows how warm the egg room is.', 'The laptop gets nothing from the sensor in the egg room.', 'the laptop shows how warm the egg room is'], ['a printer', 'The laptop prints labels for the eggs.', 'The laptop finds no printer.', 'the laptop prints labels'], 'the keeper', 'the laboratory', 'the laboratory'],
    ['in a toy museum', 'the museum', ['a screen at the door', 'The laptop sends the times of the tours to the screen at the door.', 'The laptop does not reach the screen at the door.', 'the laptop reaches the screen at the door'], ['a printer', 'The laptop prints the tickets.', 'The laptop finds no printer.', 'the laptop prints tickets'], 'the guide', 'the toy library', 'the toy library'],
    ['in a bonsai nursery', 'the nursery', ['a sensor in the greenhouse', 'The laptop shows how damp the greenhouse is.', 'The laptop gets nothing from the sensor in the greenhouse.', 'the laptop shows how damp the greenhouse is'], ['a printer', 'The laptop prints the price labels.', 'The laptop finds no printer.', 'the laptop prints price labels'], 'the gardener', 'the botanic garden', 'the botanic garden'],
    ['on a llama farm', 'the farm', ['a camera in the barn', 'The laptop shows the camera in the barn.', 'The laptop gets no picture from the camera in the barn.', 'the laptop shows the barn'], ['a printer', 'The laptop prints the list of the llamas.', 'The laptop finds no printer.', 'the laptop prints a list'], 'the shearer', 'the weaving mill', 'the weaving mill'],
    ['at an old watermill', 'the mill', ['a sensor at the wheel', 'The laptop shows how fast the wheel turns.', 'The laptop gets nothing from the sensor at the wheel.', 'the laptop shows how fast the wheel turns'], ['a printer', 'The laptop prints the labels for the flour.', 'The laptop finds no printer.', 'the laptop prints labels'], 'the miller', 'the bakery', 'the bakery']
  ];
  var DAYS = [['WAN', 'LAN', 'VPN', 'PAN'], ['WAN', 'WAN', 'LAN', 'VPN'], ['WAN', 'LAN', 'LAN', 'VPN'], ['WAN', 'LAN', 'VPN', 'VPN'], ['WAN', 'LAN', 'PAN', 'VPN'], ['WAN', 'WAN', 'LAN', 'PAN']];
  // what is seen on a day. in: a device in the same house, web: a web page, files: the files behind the VPN, there: the same files at their own place, pan: the headset, mobile: a phone on mobile data
  var SEEN = {
    WAN: [['web-', 'in+'], ['files-', 'web-', 'in+'], ['web-', 'mobile+', 'in+'], ['in+', 'files-', 'web-']],
    LAN: [['in-', 'mobile+'], ['web-', 'in-'], ['files-', 'web-', 'in-'], ['web-', 'mobile+', 'in-']],
    VPN: [['files-', 'web+'], ['files-', 'there+', 'web+'], ['web+', 'in+', 'files-'], ['in+', 'files-', 'web+']],
    PAN: [['pan-', 'web+'], ['pan-', 'in+'], ['web+', 'pan-'], ['pan-', 'files+']]
  };
  var FOUR = ['PAN', 'LAN', 'WAN', 'VPN'];
  kind('A2.1.1', {
    id: 'failed', q: 7, land: 3, form: 'Gostan', tag: 'which network has failed', keeps: 'one house and its devices', list: range(0, 60),
    make: function (r, item) {
      var h = HOUSES[(item + Math.floor(item / 6)) % 6], out = r.shuffle(DAYS[item % 6]), deck = {}, mobile = 'A phone on mobile data opens web pages.';
      FOUR.forEach(function (n) { deck[n] = r.shuffle(SEEN[n]); });
      var inside = function () { return r.bool() ? h[2] : h[3]; };
      var days = out.map(function (n) { var x = inside(); return { out: n, seen: deck[n].pop(), dev: x }; });
      var words = function (d, code) {
        return { 'in+': d.dev[1], 'in-': d.dev[2], 'web+': 'Web pages open on the laptop.', 'web-': 'No web page opens on the laptop.', 'files+': 'The laptop opens the files of ' + h[5] + '.', 'files-': 'The files of ' + h[5] + ' do not open.',
          'there+': 'In ' + h[6] + ' itself they open.', 'pan-': 'The headset of ' + h[4] + ' is silent, and the phone plays the song on its own.', 'mobile+': mobile }[code];
      };
      var HINT = function (d, x) {   // x: the network that was picked and has not failed
        var saw = function (c) { return d.seen.indexOf(c) >= 0; }, s;
        if (d.out === 'WAN') s = x === 'LAN' ? 'the laptop still reaches something in the same house. Over which network?' : x === 'VPN' ? 'is it only the files of ' + h[5] + ' that do not open?' : 'which two devices does a PAN join here? Is one of them in this report?';
        else if (d.out === 'LAN') s = x === 'WAN' ? 'what the laptop misses stands in the same house. Does the way to it lead over the line of the provider?' : x === 'VPN' ? 'what the laptop misses stands in the same house. Does it need the VPN for that?' : 'do these devices belong to one person, and are they linked directly?';
        else if (d.out === 'VPN') s = x === 'PAN' ? 'which two devices does a PAN join here? Is one of them in this report?' : 'web pages open on the laptop. Which networks must work for that?';
        else s = x === 'LAN' ? 'does the headset use the Wi-Fi of ' + h[1] + '?' : x === 'WAN' ? 'the song is stored on the phone. Does it come over the line of the provider?' : 'does the song come from ' + h[6] + '?';
        return s;
      };
      var ask = function (d, i) { return pick('day ' + (i + 1), FOUR, d.out, others(FOUR, d.out).map(function (x) { return [x, 'Day ' + (i + 1) + ': ' + HINT(d, x)]; })); }, q = days.map(ask);
      var calls = out.filter(function (n) { return n === 'WAN'; }).length, first = days.filter(function (d) { return d.out === 'WAN'; })[0], SIGN = [['in', first.dev[3]], ['mobile', 'a phone opens web pages on mobile data'], ['pan', 'the headset plays a song from the phone']], signs = r.shuffle(SIGN);
      return {
        spec: { days: days.map(function (d) { return d.seen; }), signs: signs },
        stem: [
          P('Here are four bad days ' + h[0] + '. Each day exactly one network has failed: PAN, LAN, WAN or VPN. One of them may fail twice. Everything else works.'),
          P('A laptop, ' + h[2][0] + ' and ' + h[3][0] + ' are joined by the cables and the Wi-Fi of ' + h[1] + '. The line of a provider goes from there to the web. Through a VPN, the laptop opens the files of ' + h[5] + '. ' + big(h[4]) + ' has a headset, linked by radio to the phone on which the songs are stored.')
        ].concat(days.map(function (d, i) { return P('**Day ' + (i + 1) + '.** ' + d.seen.map(function (c) { return words(d, c); }).join(' ')); })),
        parts: [
          part('Which network has failed?', [[q[0], q[1]], [q[2], q[3]]], { rule: 'One mark for days 1 and 2, and one for days 3 and 4.', why: 'A web page needs the network of ' + h[1] + ' and the line of the provider. ' + big(h[2][0]) + ' needs only the first of them. The files of ' + h[5] + ' need both, and the VPN as well.' }),
          part('When does a call to the provider help?', [[
            num('the number of days on which it helps', calls, range(0, 5).filter(function (n) { return n !== calls; }).map(function (n) { return [n, 'Days: whose network has to fail, so that a call to the provider is of use?']; })),
            pick('on such a day, one sign shows that the network of ' + h[1] + ' itself works', signs.map(function (x) { return x[1]; }), first.dev[3], signs.filter(function (x) { return x[0] !== 'in'; }).map(function (x) { return [x[1], 'The sign: does this go over the cables or the Wi-Fi of ' + h[1] + '?']; }))
          ]])
        ]
      };
    }
  });
});
