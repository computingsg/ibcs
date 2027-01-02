/* The fresh questions of unit A2.2.4, network segmentation. Only the page of this unit loads this script: see "Fresh questions" in site/README.md.
   This unit prints no code. tools/fresh/a2_0204.py answers each question again: with code/first_bits.py, the model that the unit's pages were
   made from, where it can, and else with Python's ipaddress or by writing every number out. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, seq = K.seq, text = K.text, P = K.P, TABLE = K.TABLE, nf = K.nf, many = K.many, range = K.range;
  K.listings('A2.2.4', {}, {});
  function until(f) { var tries = 0, x; do { x = f(); tries += 1; if (tries > 60000) throw new Error('no question after 60,000 tries'); } while (!x); return x; }
  function has(a, x) { return a.indexOf(x) >= 0; }
  function and(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function setOf(l, a, wrong) { var f = seq(l, a, wrong); f.set = true; return f; }   // a list whose order does not count
  function inShort(a) {   // [1, 2, 3, 7] as 1 to 3 and 7
    var out = [], i = 0, j;
    while (i < a.length) { j = i; while (a[j + 1] === a[j] + 1) j += 1; if (j - i > 1) out.push(a[i] + ' to ' + a[j]); else out.push.apply(out, a.slice(i, j + 1)); i = j + 1; }
    return and(out.map(String));
  }
  function big(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
  function bits(v, n) { var s = v.toString(2); while (s.length < n) s = '0' + s; return s; }
  function pow(n) { return Math.pow(2, n); }
  function yesNo(l, right, say) { return pick(l, ['yes', 'no'], right ? 'yes' : 'no', [[right ? 'no' : 'yes', say]]); }
  function v4(l, a, wrong) {   // one address, typed
    var f = { k: 'text', l: l, a: [a], v4: true }, seen = [a], t = [];
    wrong.forEach(function (w) { if (w && !has(seen, w[0])) { seen.push(w[0]); t.push({ v: w[0], say: w[1] }); } });
    if (t.length) f.t = t;
    return f;
  }
  function pic(items) { return { t: 'network', items: [].concat(items) }; }
  var WORD = ['none', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'];

  // ---------- question 1: a number of 64, and the part that begins with its first bits ----------
  // [what there is, one of them, all of them, what keeps a part together, and who asks]
  var STORES = [
    { at: 'A velodrome has 64 lockers, numbered 0 to 63.', one: 'locker', all: 'lockers', by: 'One key opens every locker', ask: 'Your locker is number ', which: 'Which of these other lockers does the same key open?' },
    { at: 'A pencil maker numbers its 64 colours from 0 to 63.', one: 'colour', all: 'colours', by: 'One drawer holds every colour', ask: 'You look for colour ', which: 'Which of these other colours are in the same drawer?' },
    { at: 'An incense maker numbers its 64 kinds of wood from 0 to 63.', one: 'wood', all: 'kinds of wood', by: 'One shelf holds every kind of wood', ask: 'You need wood ', which: 'Which of these other kinds of wood are on the same shelf?' },
    { at: 'A mint keeps 64 old coins, numbered 0 to 63.', one: 'coin', all: 'coins', by: 'One tray holds every coin', ask: 'You want to see coin ', which: 'Which of these other coins are on the same tray?' }
  ];
  // The prefix has 2, 3 and 4 bits, 20 times each. The number is below 8 in 12 of the 60, from 8 to 31 in 12, and 32 or more in 36
  kind('A2.2.4', {
    id: 'part', q: 1, land: 1, form: 'Trace', tag: 'the number', keeps: '64 numbers with six bits', list: range(0, 60),
    make: function (r, item) {
      var S = STORES[Math.floor(item / 3) % 4], p = 2 + item % 3, size = pow(6 - p), low = Math.floor(item / 3) % 5;
      var x = low === 0 ? r.int(1, 7) : low === 1 ? r.int(8, 31) : r.int(32, 63), own = bits(x, 6), first = own.slice(0, p), from = x - x % size;
      var bare = x.toString(2), part6 = range(from, from + size), names = part6.map(String);
      // other numbers to sort: near ones on the far side of a border, ones with the same last bits, and ones that begin the same without their zeros
      var tempt = [from - 1, from + size, x - size, x + size, x ^ 32, x ^ 1, (x >> 1), x * 2, x + 1, x - 1, from, from + size - 1, from + 1, from + 2, 63 - x].filter(function (v, i, a) { return v >= 0 && v < 64 && v !== x && a.indexOf(v) === i; });
      var four = until(function () {
        var c = r.sample(tempt, 4), inside = c.filter(function (v) { return has(part6, v); }).length;
        return inside >= 1 && inside <= 3 && inside === [1, 2, 3, 2][item % 4] && c;
      });
      var same = four.filter(function (v) { return has(part6, v); }), near = four.filter(function (v) { return Math.abs(v - x) < size; });
      var M = big(S.one) + ' ' + x + ': ', line = [S.ask + x + '.'];
      function shown(list) { return list.length === size ? range(0, size).every(function (i) { return list[i] === list[0] + i; }) ? list[0] + ' to ' + list[size - 1] : '' : ''; }
      var wrongParts = [
        [range(x, x + size), M + 'does a part have to begin at ' + x + '?'],
        [range(from - size, from), M + 'that is the part before. With which bits do its numbers begin?'],
        [range(from + size, from + 2 * size), M + 'that is the part after. With which bits do its numbers begin?'],
        [p > 2 ? range(x - x % (2 * size), x - x % (2 * size) + 2 * size) : null, M + 'these numbers share ' + WORD[p - 1] + ' bits with ' + x + '. How many must they share?'],
        [range(from, from + size / 2), M + 'these numbers share more than ' + WORD[p] + ' bits. How many must they share?'],
        [range(from + size / 2, from + size), M + 'these numbers share more than ' + WORD[p] + ' bits. How many must they share?'],
        [range(x - size / 2, x + size / 2), M + 'a part does not lie round its number. With which bits do its numbers begin?']
      ].filter(function (w) { return w[0] && w[0].every(function (v) { return v >= 0 && v < 64; }) && w[0].join() !== part6.join(); });
      var nest = { k: 'seq', set: true, l: 'the ' + S.all + ' of its part', nest: { p: 'nest', n: 64, high: 8 }, a: names, d: shown(part6), t: [] }, seen = [names.join()];
      wrongParts.forEach(function (w) { var key = w[0].slice().sort(function (a, b) { return a - b; }).join(); if (!has(seen, key)) { seen.push(key); nest.t.push({ v: w[0].map(String), say: w[1] }); } });
      return {
        spec: { number: x, prefix: p, others: four },
        stem: [
          P(S.at + ' A number is written with six bits. ' + S.by + ' whose number begins with the same **' + WORD[p] + ' bits**: that is one part. ' + S.ask + x + '.')
        ],
        parts: [
          part('Write ' + x + ' with six bits. Which bits are the same in its whole part?', [[
            text(S.one + ' ' + x + ' with six bits', [own], [[bare, M + 'it needs six bits. What stands in front?'], [bits(x ^ 1, 6), M + 'that is ' + (x ^ 1) + '.'], [own.split('').reverse().join(''), M + 'which end stands for 32?'], [bits(x - 1, 6), M + 'that is ' + (x - 1) + '.'], x < 63 ? [bits(x + 1, 6), M + 'that is ' + (x + 1) + '.'] : null]),
            text('the bits of the part', [first], [[bare.slice(0, p), M + 'write it with six bits first. Which ' + WORD[p] + ' stand first now?'], [own.slice(6 - p), M + 'is it the first bits or the last ones?'], [own.slice(0, p + 1), M + 'that is one bit more than the part has in common.'], [own.slice(0, p - 1), M + 'that is one bit less than the part has in common.']])
          ]]),
          part('Choose all ' + S.all + ' of its part, ' + x + ' among them.', [[nest]]),
          part('How big is such a part, and how many of them are there?', [[
            num(S.all + ' in one part', size, [[6 - p, 'One part: that is how many bits are free. How many numbers can they make?'], [pow(p), 'One part: that is how many parts there are.'], [2 * (6 - p), 'One part: each free bit can be 0 or 1. So you double, and double again.'], [size - 1, 'One part: count both ends.'], [size + 1, 'One part: count both ends once.']]),
            num('parts in all', pow(p), [[p, 'In all: that is how many bits are fixed. How many beginnings can they make?'], [size, 'In all: that is how many ' + S.all + ' one part has.'], [2 * p, 'In all: each fixed bit can be 0 or 1. So you double, and double again.'], [pow(p) - 1, 'In all: count the part that begins with zeros too.'], [64, 'In all: that is how many ' + S.all + ' there are.']])
          ]], { why: (6 - p === 1 ? 'One bit is free' : big(WORD[6 - p]) + ' bits are free') + ', so a part has ' + range(0, 6 - p).map(function () { return '2'; }).join(' × ') + ' = ' + size + ' numbers, and 64 ÷ ' + size + ' = ' + pow(p) + ' parts.' }),
          part(S.which + ' ' + four.join(', ') + '. Type their numbers.', [[
            setOf('the same part', same, [
              [four, 'Write each of the four with six bits. Do all of them begin with the bits of ' + x + '?'],
              [near.length ? near : null, 'Numbers that are close to ' + x + ' can lie on the other side of a border. Write each with six bits.'],
              [four.filter(function (v) { return !has(same, v); }), 'Those are the others. Look at the first bits once more.'],
              [same.length > 1 ? same.slice(0, -1) : null, 'Write each of the four with six bits. Is there one more?'],
              [same.length > 1 ? same.slice(1) : null, 'Write each of the four with six bits. Is there one more?']
            ].filter(function (w) { return w[0]; }))
          ]], { show: [TABLE(['number', 'six bits', 'part of ' + x], [x].concat(four).map(function (v) { return [String(v), bits(v, 6), has(part6, v) ? 'yes' : 'no']; })), pic({ p: 'nest', n: 64, high: 8, cap: 'The part of ' + x + ', ' + shown(part6), parts: [[from, size]], mark: [x] })] })
        ]
      };
    }
  });

  // ---------- question 3: one call from each, in one, two, four or eight subnets ----------
  var HALLS = [['A laser tag hall has ', 'vest', 'vests'], ['A driving range has ', 'mat', 'mats with a sensor'], ['A paintball park has ', 'target', 'targets']];
  // the fewest subnets that are enough: one in 6 of the 60, two, four and eight in 18 each. The limit is met exactly in 27 of them
  var ENOUGH = [2, 4, 8, 2, 4, 8, 2, 4, 8, 1, 2, 4, 8, 2, 4, 8, 2, 4, 8, 1];
  kind('A2.2.4', {
    id: 'calls', q: 3, land: 2, form: 'Compare', tag: 'how many parts', keeps: 'devices that each call to all in their subnet', list: range(0, 60),
    make: function (r, item) {
      var H = HALLS[item % 3], one = H[1], all = one + 's', want = ENOUGH[item % 20];
      var n = until(function () { var v = 8 * r.int(2, 12); return v / want >= 3 && v; }), other = r.pick([2, 4, 8].filter(function (k) { return k !== want && n / k >= 2; }));
      var top = want === 1 ? n + 5 : n / (want / 2) - 2, low = n / want - 1, most = item % 3 === 0 ? low : r.int(low, Math.max(low, Math.min(top, low + 12)));
      var K8 = [1, 2, 4, 8].filter(function (k) { return n / k >= 2; });
      function inAll(k) { return n * (n / k - 1); }
      function how(k) { return k === 1 ? 'one subnet' : WORD[k] + ' equal subnets'; }
      function count(k) {
        var M = big(how(k)) + ': ', g = n / k;
        return num(how(k), inAll(k), [
          [n * g, M + 'does a ' + one + ' get its own call?'], [g - 1, M + 'that is what arrives at one ' + one + '. How many ' + all + ' are there?'], [k > 1 ? g * (g - 1) : null, M + 'that is one subnet. How many subnets are there?'],
          [inAll(k) / 2, M + one + ' 1 calls ' + one + ' 2, and ' + one + ' 2 calls ' + one + ' 1. How many calls is that?'], [k > 1 ? n * (n - 1) / k : null, M + 'how many others are in one subnet?'], [n, M + 'how many others hear one call?'], [k > 1 ? inAll(1) : null, M + 'a call stays in its own subnet.']
        ].filter(function (w) { return w[0] != null && w[0] !== inAll(k); }), { u: 'calls' });
      }
      return {
        spec: { devices: n, subnets: [1, other], limit: most },
        stem: [
          P(H[0] + nf(n) + ' ' + H[2] + ' in one network. Once a minute, each ' + one + ' calls to all others in its own subnet.')
        ],
        parts: [
          part('How many calls arrive in one minute, if you add up what each ' + one + ' gets?', [[count(1)], [count(other)]], { why: 'Each ' + one + ' gets one call from each of the others in its subnet: ' + nf(n) + ' × ' + nf(n - 1) + ' = ' + nf(inAll(1)) + ' with one subnet, and ' + nf(n) + ' × ' + nf(n / other - 1) + ' = ' + nf(inAll(other)) + ' with ' + how(other) + ', where each subnet has ' + nf(n) + ' ÷ ' + other + ' = ' + n / other + ' ' + all + '.' }),
          part('The owner wants at most ' + many(most, 'call', 'calls') + ' to arrive at each ' + one + ' in a minute. What is the smallest number of equal subnets that is enough?', [[
            pick('subnets', ['one', 'two', 'four', 'eight'], WORD[want], [1, 2, 4, 8].filter(function (k) { return k !== want; }).map(function (k) { return [WORD[k], k < want ? big(how(k)) + ': how many others are in the subnet of a ' + one + '?' : 'Is there a smaller number of subnets that keeps to the limit too?']; }))
          ]], { show: [TABLE(['subnets', all + ' in each', 'calls at each ' + one, 'calls in all'], K8.map(function (k) { return [String(k), nf(n / k), nf(n / k - 1), nf(inAll(k))]; }))] })
        ]
      };
    }
  });

  // ---------- question 4: one address and its prefix ----------
  var SHOPS = ['a lantern maker', 'a ballroom', 'a museum of buttons', 'a glove maker'], THINGS = ['The till', 'The label printer', 'The camera at the door', 'The laptop in the office', 'The screen in the window', 'The tablet in the store room'];
  // the first three numbers of an address that stands for nobody, long enough that every box for an address counts as one width
  function block(r, i) { return i === 0 ? '198.51.100.' : i === 1 ? '203.0.113.' : i === 2 ? '192.168.' + r.int(10, 250) + '.' : i === 3 ? '10.' + r.int(10, 99) + '.' + r.int(10, 250) + '.' : '172.' + r.int(16, 31) + '.' + r.int(10, 250) + '.'; }
  function row8(name, v) { return { value: v, name: name }; }
  // The prefix has every length from 25 to 30, ten times each. In 12 of the 60 the subnet is the first of its block, so that its address ends in 0
  kind('A2.2.4', {
    id: 'edges', q: 4, land: 2, form: 'Translate', tag: 'now with real addresses', keeps: 'one device and its address', list: range(0, 60),
    make: function (r, item) {
      var p = 25 + item % 6, size = pow(32 - p), free = 32 - p, zero = Math.floor(item / 6) % 5 === 0, at = THINGS[Math.floor(item / 6) % 6] + ' of ' + SHOPS[item % 4];
      var net = block(r, (item + Math.floor(item / 6)) % 5), start = zero ? 0 : size * r.int(1, 256 / size - 1), host = start + r.int(1, size - 2), last = start + size - 1;
      var first = (p - 24 > 0) ? Math.floor(host / (2 * size)) * 2 * size : 0;
      var NA = 'The network address: ', BA = 'The broadcast address: ';
      return {
        spec: { address: net + host, prefix: p },
        stem: [
          P(at + ' has the address `' + net + host + '/' + p + '`. Here is its last number in eight bits. The line stands behind the last bit of the prefix.'),
          pic({ p: 'bits', n: 8, prefix: p - 24, cap: 'The last number of the address', rows: [{ value: host }] })
        ],
        parts: [
          part('Which address is the network address, and which is the broadcast address of its subnet?', [
            [v4('the network address', net + start, [[net + host, NA + 'that is the device. What if all free bits are 0?'], [net + last, NA + 'that is the last address of the subnet.'], [net + (start + 1), NA + 'that is the first address for a device.'], [net + '0', NA + 'only the first subnet of a block begins at 0. What if all free bits are 0?'], [net + first, NA + 'one more bit of the prefix is fixed.'], [net + (start + size < 256 ? start + size : start), NA + 'there the next subnet begins.']])],
            [v4('the broadcast address', net + last, [[net + start, BA + 'that is the first address of the subnet.'], [net + host, BA + 'that is the device. What if all free bits are 1?'], [net + (last - 1), BA + 'that is the last address for a device.'], [net + (start + size < 256 ? start + size : last), BA + 'there the next subnet begins.'], [net + '255', BA + 'only the last subnet of a block ends at 255. What if all free bits are 1?'], [net + (start + size / 2 - 1), BA + 'one free bit more can be 1.']])]
          ], { show: [pic({ p: 'bits', n: 8, prefix: p - 24, cap: 'The free bits all 0, and all 1', rows: [row8('all 0', start), row8('all 1', last)] })] }),
          part('Which last numbers can devices have in this subnet, and how many devices fit?', [
            [num('from', start + 1, [[start, 'From: that is the network address. Which one comes after it?'], [host, 'From: that is this device. Is it the first one?'], [1, 'From: only the first subnet of a block has a device at 1.'], [start + 2, 'From: is there one before it?']]),
              num('to', last - 1, [[last, 'To: that is the broadcast address. Which one comes before it?'], [host, 'To: that is this device. Is it the last one?'], [last - 2, 'To: is there one after it?'], [last + 1, 'To: there the next subnet begins.']])],
            [num('devices', size - 2, [[size, 'The devices: which two addresses are not for devices?'], [size - 1, 'The devices: two addresses are not for devices, not one.'], [free, 'The devices: that is how many bits are free. How many addresses do they make?'], [size - 3, 'The devices: count the device of the question too.'], [2 * free, 'The devices: each free bit can be 0 or 1. So you double, and double again.'], [256 - size, 'The devices: that is the last number of the subnet mask.']])]
          ], { why: many(free, 'free bit makes ', 'free bits make ').replace(/^(\d+) /, '$1 ') + size + ' addresses. The first and the last are not for devices, so ' + size + ' − 2 = ' + (size - 2) + ' are left.' }),
          part('The subnet mask for /24 is `255.255.255.0`. What is the last number of the mask for /' + p + '?', [[
            num('255.255.255.', 256 - size, [[size, 'The mask: that is how many addresses the subnet has. The mask has ones in the prefix.'], [255 - size, 'The mask: count once more. What do the ones in the prefix add up to?'], [p, 'The mask: that is the prefix. Write its last eight bits: ones, then zeros.'], [start, 'The mask: that is the network address. The mask has ones in the whole prefix.'], [pow(p - 24) - 1, 'The mask: the ones stand on the left.'], [256 - size / 2, 'The mask: that is the mask for /' + (p + 1) + '.'], [256 - 2 * size, 'The mask: that is the mask for /' + (p - 1) + '.']])
          ]], { why: 'The last eight bits of the mask are ' + bits(256 - size, 8) + ': ' + many(p - 24, 'one', 'ones') + ' for the prefix, then zeros. That is ' + (256 - size) + '.' })
        ]
      };
    }
  });

  // ---------- question 5: where a subnet can begin ----------
  var GROUPS = ['tills', 'cameras', 'pumps', 'turnstiles', 'screens', 'lifeguards’ radios', 'lamps', 'loudspeakers'];
  var SIZES = [26, 27, 28, 29, 30];
  // how many of the four groups are planned wrongly: none in 6 of the 60, one in 18, two in 24, three in 12
  var WRONG = [2, 1, 3, 2, 1, 2, 0, 1, 2, 3];
  kind('A2.2.4', {
    id: 'begin', q: 5, land: 2, form: 'Sabo', tag: 'where a part begins', bug: true, keeps: 'the plan of a water park', list: range(0, 60),
    make: function (r, item) {
      var b = r.int(10, 99), c = r.int(10, 240), bad = WRONG[item % 10], marks = r.shuffle(range(0, 4).map(function (i) { return i < bad; }));
      var sizes = r.sample([26, 27, 28, 29, 30, 27, 28, 29], 4), names = r.sample(GROUPS, 4);
      function wrongStart(p) {   // a start that looks right: a round number, or right for a smaller subnet
        var s = pow(32 - p);
        return until(function () { var v = r.pick([10 * r.int(1, 24), (s / 2) * r.int(1, 2 * (256 / s) - 1), 4 * r.int(1, 62)]); return v % s !== 0 && v + s <= 256 && v; });
      }
      function rightStart(p) { var s = pow(32 - p); return until(function () { var v = s * r.int(0, 256 / s - 1); return (v || r.bool(0.3)) && v + s <= 256 && v; }) || 0; }
      var plan = names.map(function (g, i) { var p = sizes[i], v = marks[i] ? wrongStart(p) : rightStart(p); return { group: g, block: '10.' + b + '.' + (c + i) + '.', start: v, prefix: p }; });
      var gp = r.pick([26, 27, 28]), gs = pow(32 - gp), want = until(function () { var v = r.pick([10 * r.int(1, 24), 4 * r.int(3, 60) + r.int(1, 3)]); return v % gs !== 0 && v - v % gs + 2 * gs <= 256 && v; });
      var gnet = '10.' + b + '.' + (c + 4) + '.', floor = want - want % gs, next = floor + gs;
      function check(x) {
        var s = pow(32 - x.prefix), M = big(x.group) + ': ';
        return yesNo(x.group + ', /' + x.prefix, x.start % s === 0, x.start % s === 0
          ? M + (x.start ? 'a /' + x.prefix + ' has ' + s + ' addresses. Is ' + x.start + ' a multiple of ' + s + '?' : 'the first subnet of a block begins at 0.')
          : M + 'a /' + x.prefix + ' has ' + s + ' addresses. Where do such subnets begin, one after the other?');
      }
      return {
        spec: { plan: plan.map(function (x) { return { net: x.block + x.start, prefix: x.prefix }; }), guests: { address: gnet + want, prefix: gp } },
        stem: [
          P('A water park gives each group of its devices a subnet of its own, and each group has its own third number. The planner writes down where each subnet begins.'),
          TABLE(['group', 'planned subnet'], plan.map(function (x) { return [x.group, x.block + x.start + '/' + x.prefix]; }))
        ],
        parts: [
          part('Can a subnet of this size begin there?', [plan.map(check)], { show: [TABLE(['group', 'begins at a multiple of', 'planned'], plan.map(function (x) { var s = pow(32 - x.prefix), low = x.start - x.start % s; return [x.group, String(s), x.start % s ? '.' + x.start + ': between ' + low + ' and ' + (low + s) : '.' + x.start + ' = ' + x.start / s + ' × ' + s]; }))] }),
          part('For the phones of the guests, the planner writes `' + gnet + want + '/' + gp + '`. Where does the /' + gp + ' begin that holds this address, and where can the next /' + gp + ' begin?', [
            [v4('it begins at', gnet + floor, [[gnet + want, 'Begins at: a /' + gp + ' has ' + gs + ' addresses. Is ' + want + ' a multiple of ' + gs + '?'], [gnet + next, 'Begins at: that is where the next one can begin.'], [gnet + '0', 'Begins at: does the /' + gp + ' from 0 reach ' + want + '?'], [gnet + (floor + 1), 'Begins at: that is the first address for a device.'], [gnet + (floor - gs > 0 ? floor - gs : floor), 'Begins at: does the /' + gp + ' from there reach ' + want + '?']])],
            [v4('the next one can begin at', gnet + next, [[gnet + floor, 'The next one: that is where this one begins.'], [gnet + (want + gs), 'The next one: count from where this one begins, and not from ' + want + '.'], [gnet + (next - 1), 'The next one: that is the last address of this one.'], [gnet + (next + 1), 'The next one: that address is already inside the next one.'], [gnet + (next + gs < 256 ? next + gs : next), 'The next one: is there one before it?']])]
          ], { why: 'A /' + gp + ' has ' + gs + ' addresses, so it begins at a multiple of ' + gs + '. ' + want + ' ÷ ' + gs + ' is between ' + floor / gs + ' and ' + next / gs + ', so it begins at ' + floor / gs + ' × ' + gs + ' = ' + floor + ', and the next one at ' + next + '.' })
        ]
      };
    }
  });

  // ---------- question 6: the longest prefix that holds two devices ----------
  var TWOS = [['the camera', 'the recorder'], ['the till', 'the receipt printer'], ['the scales', 'the screen'], ['the laptop', 'the server'], ['the phone', 'the loudspeaker'], ['the tablet', 'the lamp']];
  function shared(a, b) { var n = 0; while (n < 8 && bits(a, 8)[n] === bits(b, 8)[n]) n += 1; return n; }   // how many of their eight bits are the same from the left
  function longest(a, b) { var p, s; for (p = 30; p > 24; p -= 1) { s = pow(32 - p); if (Math.floor(a / s) === Math.floor(b / s) && a % s && b % s && a % s !== s - 1 && b % s !== s - 1) return p; } return 24; }
  // the three prefixes of a question. Each length from 24 to 30 is an answer 24 to 30 times. Some pairs with a short prefix stand close
  // together, like 126 and 130. In 15 of the 60, one pair has a device
  // that would be the first or the last address of the subnet that the shared bits give
  var THREE = [[28, 26, 24], [30, 27, 25], [29, 26, 24], [28, 27, 25], [30, 28, 24], [29, 25, 26], [27, 24, 30], [26, 29, 28], [25, 28, 30], [24, 27, 29]];
  kind('A2.2.4', {
    id: 'both', q: 6, land: 2, form: 'Gostan', tag: 'from two devices to the prefix', keeps: 'no router between them', list: range(0, 60),
    make: function (r, item) {
      var place = ['A chalk maker', 'A ship chandler'][item % 2], net = block(r, (item * 3 + Math.floor(item / 6)) % 5), wants = r.shuffle(THREE[Math.floor(item / 6)]), trick = item % 4 === 0 ? r.pick([0, 1, 2].filter(function (i) { return wants[i] < 30; })) : -1;   // the two hosts of a /30 always share 6 bits
      var who = r.sample(TWOS, 3), pairs = wants.map(function (w, i) {
        var close = i !== trick && w < 27 && r.bool(0.4);   // close together, and a border between them
        return until(function () {
          var a = r.int(1, 254), b = close ? a + r.int(1, 9) * (r.bool() ? 1 : -1) : r.int(1, 254), n;
          if (b < 1 || b > 254) return false;
          n = shared(a, b);
          if (a === b || longest(a, b) !== w) return false;
          if (i === trick ? 24 + n <= w : 24 + n !== w) return false;
          return [a, b];
        });
      });
      function blank(i) {
        var a = pairs[i][0], b = pairs[i][1], n = shared(a, b), right = wants[i], M = big(who[i][0].replace('the ', '')) + ' and ' + who[i][1].replace('the ', '') + ': ', wrong = [[n, M + 'that is how many of the last eight bits they share. What about the first 24?'], [32 - right, M + 'that is how many bits are free. How many are fixed?'], [8 - n, M + 'how many bits are fixed, and not how many are free?']], k;
        for (k = 24; k <= 31; k += 1) if (k !== right) wrong.push([k, M + (k > 24 + n ? 'do the two share bit ' + k + '?' : k > right ? 'with this prefix, one of them would be the first or the last address of its subnet.' : 'is there a longer one that still holds both?')]);
        return num(who[i][0] + ' and ' + who[i][1] + ' /', right, wrong);
      }
      return {
        spec: { net: net + '0/24', pairs: pairs },
        stem: [
          P(place + ' has three pairs of devices in `' + net + '0/24`. The two devices of each pair reach each other without a router, so they are in one subnet. No device has the first or the last address of its subnet.'),
          TABLE(['devices', 'last number', 'in bits'], pairs.map(function (x, i) { return [who[i][0] + '\n' + who[i][1], x.map(function (v) { return '.' + v; }).join('\n'), x.map(function (v) { return bits(v, 8); }).join('\n')]; }))
        ],
        parts: [0, 1, 2].map(function (i) {
          var a = pairs[i][0], b = pairs[i][1], n = shared(a, b), s = pow(32 - wants[i]), from = Math.floor(a / s) * s;
          return part('What is the longest prefix that the subnet of ' + who[i][0] + ' and ' + who[i][1] + ' can have?', [[blank(i)]], { why: 'The two share ' + (n === 0 ? 'none of the eight bits, only the 24 before them' : (n === 1 ? 'the first' : 'the first ' + WORD[n]) + ' of the eight bits, and the 24 before them') + (24 + n > wants[i] ? '. But with ' + and(range(wants[i] + 1, 25 + n).reverse().map(function (k) { return '/' + k; })).replace(' and ', ' or ') + ' one of them would be the first or the last address. So the longest is /' + wants[i] : ', so the longest is /' + wants[i]) + ': `' + net + from + '/' + wants[i] + '`, from ' + from + ' to ' + (from + s - 1) + '.' });
        })
      };
    }
  });

  // ---------- question 8: the smallest subnet for a group ----------
  var KINDS8 = ['cameras', 'tills', 'scales', 'screens', 'printers', 'tablets', 'sensors', 'phones of buyers'];
  kind('A2.2.4', {
    id: 'fits', q: 8, land: 3, form: 'Zhng it', tag: 'how many devices', keeps: 'the smallest part that fits', list: range(0, 60),
    make: function (r, item) {
      var more = [1, 2, 3, 1, 4, 2][item % 6], names = r.sample(KINDS8, 4), L = ['A', 'B', 'C', 'D'];
      function room(p) { return pow(32 - p) - 2; }
      function longestFor(n) { var p = 30; while (room(p) < n) p -= 1; return p; }
      // one group exactly full, one a little over a border (15 or 16 devices, or 31 or 32 ...), one a little under, and one in between
      var counts = until(function () {
        var b = r.sample([2, 3, 4, 5, 6, 7], 3), still = item % 6 === 5;   // still: one in six, and nobody needs another prefix
        var k = r.shuffle([still ? r.int(2, 110) : pow(b[0]) - 2, pow(b[1]) - 2 + r.int(1, 2), Math.max(1, pow(b[2]) - 2 - r.int(1, 3)), r.int(2, 110)]);
        return k.every(function (n, i) { return n >= 2 && n <= 126 && k.indexOf(n) === i; }) && (still ? k.every(function (n) { return longestFor(n) === longestFor(n + more); }) : true) && k;
      });
      var P0 = counts.map(longestFor), P1 = counts.map(function (n) { return longestFor(n + more); }), change = L.filter(function (x, i) { return P0[i] !== P1[i]; });
      var g = r.pick(range(0, 4).filter(function (i) { return room(P0[i]) > counts[i]; })), left = room(P0[g]) - counts[g];
      function prefix(i) {
        var n = counts[i], p = P0[i], M = 'Group ' + L[i] + ': ', wrong = [[32 - p, M + 'that is how many bits are free. How many are fixed?'], [room(p), M + 'that is how many devices the subnet has room for.'], [pow(32 - p), M + 'that is how many addresses it has. How long is the prefix?']], k;
        for (k = 24; k <= 31; k += 1) if (k !== p) wrong.push([k, M + (k > p ? (pow(32 - k) >= n ? 'has it an address for each device? The first and the last are not for devices.' : 'are there enough addresses for ' + n + ' devices?') : 'is there a longer one with enough room?')]);
        return num('group ' + L[i] + ' /', p, wrong);
      }
      return {
        spec: { counts: counts, more: more, left: L[g] },
        stem: [
          P('A fish auction hall puts each group of its devices into a subnet of its own.'),
          TABLE(['group', 'devices'], names.map(function (x, i) { return [L[i] + ': ' + x, String(counts[i])]; }))
        ],
        parts: [
          part('Which is the longest prefix that still has an address for each device of the group?', [[prefix(0), prefix(1)], [prefix(2), prefix(3)]]),
          part('The hall buys ' + many(more, 'more device', 'more devices') + ' for each group. Which groups need another prefix now? Type their letters, or none.', [[
            setOf('these groups', change.length ? change : ['none'], [
              [change.length ? L : null, 'Is there a group that still has room?'],
              [change.length ? ['none'] : null, 'Add ' + more + ' to each group. Is there one that no longer fits?'],
              [change.length ? null : L, 'Add ' + more + ' to each group. Is there room for them in each subnet?'],
              [change.length > 1 ? change.slice(0, -1) : null, 'Add ' + more + ' to each group. Is there one more that no longer fits?'],
              [change.length && change.length < 4 ? L.filter(function (x) { return !has(change, x); }) : null, 'Those are the groups that still have room.'],
              [L.filter(function (x, i) { return counts[i] + more > pow(32 - P0[i]); }).concat(change.length ? [] : ['A']), 'Count the two addresses that are not for devices.']
            ].filter(function (w) { return w[0]; }))
          ]]),
          part('From the numbers in the table: how many devices can group ' + L[g] + ' still get before it needs another prefix?', [[
            num('devices', left, [[pow(32 - P0[g]) - counts[g], 'Which two addresses are not for devices?'], [left + 1, 'Then there would be one too many. Which two addresses are not for devices?'], [room(P0[g]), 'That is the room of the whole subnet. How many devices are there already?'], [pow(32 - P0[g]), 'That is how many addresses it has. How many are taken already?'], [left - 1, 'Is there room for one more?'], [room(P0[g] - 1) - counts[g], 'That is the room with the next shorter prefix.']])
          ]], { show: [TABLE(['group', 'devices', 'prefix', 'room', 'with ' + more + ' more'], names.map(function (x, i) { return [L[i], String(counts[i]), '/' + P0[i], String(room(P0[i])), P0[i] === P1[i] ? 'still fits' : 'needs /' + P1[i]]; }))] })
        ]
      };
    }
  });

  // ---------- question 9: one switch, two or three VLANs ----------
  var GEAR = ['camera', 'laptop', 'printer', 'screen', 'phone', 'speaker', 'tablet', 'server'];
  // 8, 10 and 12 ports; two VLANs in 40 of the 60 and three in 20; in 30 the ports of a VLAN stand in runs, in the others they are mixed
  kind('A2.2.4', {
    id: 'vlan', q: 9, land: 3, form: 'Compare', tag: 'which ports belong together', keeps: 'one switch', list: range(0, 60),
    make: function (r, item) {
      var n = [8, 10, 12][item % 3], groups = item % 3 === 1 ? 3 : 2, runs = Math.floor(item / 3) % 2 === 0, names = ['A', 'B', 'C'].slice(0, groups);
      var it = until(function () {
        var of = range(0, n).map(function () { return r.pick(names); });
        if (runs) { var cuts = groups === 2 ? [r.int(3, n - 3)] : (function () { var a = r.int(2, n - 5); return [a, r.int(a + 2, n - 2)]; })(); of = range(0, n).map(function (i) { return i < cuts[0] ? 'A' : cuts.length < 2 || i < cuts[1] ? 'B' : 'C'; }); }
        if (!runs && (of.indexOf('A') !== 0 || of.join('').match(/^A+B+C*$/))) return false;
        if (names.some(function (g) { return of.filter(function (x) { return x === g; }).length < 2; })) return false;
        var on = r.sample(range(0, n), n - r.int(1, 3)).sort(function (a, b) { return a - b; }), plugs = {};
        on.forEach(function (i) { plugs[i + 1] = r.pick(GEAR); });
        function others(port, list) { return Object.keys(plugs).map(Number).filter(function (q) { return q !== port && (list || of)[q - 1] === (list || of)[port - 1]; }); }
        var ports = on.map(function (i) { return i + 1; }), x = r.pick(ports), other = ports.filter(function (q) { return of[q - 1] !== of[x - 1]; });
        if (other.length < 2) return false;
        var y = r.pick(other), z = r.pick(other.filter(function (q) { return q !== y && (r.bool(0.7) ? of[q - 1] === of[y - 1] : true); }));   // the port that is moved leaves the VLAN of y more often than not
        if (!z || !others(x).length || others(x).length === others(y).length) return false;
        var moved = of.slice(); moved[z - 1] = of[x - 1];
        if (others(x, moved).length === others(y, moved).length) return false;
        var wish = null, tries = 0;   // three pairs of devices: one or two of them need a router
        while (!wish && tries < 60) {
          tries += 1;
          var w3 = range(0, 3).map(function () { return r.sample(ports, 2); }), keys = w3.map(function (w) { return Math.min(w[0], w[1]) + '-' + Math.max(w[0], w[1]); }), far = w3.filter(function (w) { return of[w[0] - 1] !== of[w[1] - 1]; }).length;
          if (far >= 1 && far <= 2 && keys[0] !== keys[1] && keys[1] !== keys[2] && keys[0] !== keys[2] && w3.every(function (w) { return plugs[w[0]] !== plugs[w[1]]; })) wish = w3;
        }
        if (!wish) return false;
        return { of: of, plugs: plugs, x: x, y: y, z: z, moved: moved, others: others, wish: wish };
      });
      function need2(w) { return it.of[w[0] - 1] !== it.of[w[1] - 1]; }
      function dev(p) { return 'the ' + it.plugs[p] + ' at port ' + p; }
      function named(p) { return it.plugs[p] + ' at port ' + p; }
      var hearX = it.others(it.x), hearY = it.others(it.y), total = Object.keys(it.plugs).length, afterX = it.others(it.x, it.moved).length, afterY = it.others(it.y, it.moved).length, Gx = it.of[it.x - 1], Gz = it.of[it.z - 1];
      var full = names.map(function (g) { return { name: g, ports: range(1, n + 1).filter(function (p) { return it.of[p - 1] === g; }) }; }), free = range(1, n + 1).filter(function (p) { return !it.plugs[p]; });
      function hears(l, port, c, M) {
        var own = it.of[port - 1], portsIn = it.of.filter(function (g) { return g === own; }).length;
        return num(l, c, [[c + 1, M + 'does the one that calls hear itself too?'], [portsIn - 1, M + 'is there a device at each port of its VLAN?'], [portsIn, M + 'count the devices, and not the ports.'], [total - 1, M + 'does the call leave its VLAN?'], [n - 1, M + 'does the call leave its VLAN?'], [c - 1, M + 'count once more: which devices are in its VLAN?']]);
      }
      return {
        spec: { ports: it.of, plugs: it.plugs, calls: [it.x, it.y], wishes: it.wish, move: [it.z, Gx] },
        stem: [
          P('A tram depot has one switch, set up as ' + WORD[groups] + ' VLANs. Each VLAN is a network of its own. ' + full.map(function (g) { return 'VLAN ' + g.name + ' has ' + (g.ports.length === 1 ? 'port ' : 'ports ') + inShort(g.ports); }).join('. ') + '. ' + (free.length === 1 ? 'Port ' + free[0] + ' has no device.' : 'Ports ' + inShort(free) + ' have no device.')),
          pic({ p: 'ports', n: n, cap: 'The switch of the depot', groups: full, plugs: it.plugs })
        ],
        parts: [
          part('A device sends a call to all. How many other devices hear it?', [[hears(named(it.x), it.x, hearX.length, big(named(it.x)) + ': '), hears(named(it.y), it.y, hearY.length, big(named(it.y)) + ': ')]]),
          part('At which ports are the devices that hear the call of ' + dev(it.x) + '?', [[
            setOf('the ports', hearX, [
              [hearX.concat([it.x]), 'Does the one that calls hear itself too?'],
              [range(1, n + 1).filter(function (p) { return p !== it.x && it.of[p - 1] === Gx; }), 'Is there a device at each of these ports?'],
              [Object.keys(it.plugs).map(Number).filter(function (p) { return p !== it.x; }), 'Does the call leave its VLAN?'],
              [hearY, 'Is that the VLAN of port ' + it.x + '?'],
              [hearX.length > 1 ? hearX.slice(1) : null, 'Look at the ports of VLAN ' + Gx + ' once more.']
            ].filter(function (w) { return w[0]; }))
          ]]),
          part('Which pairs need a router between them to reach each other?', [it.wish.map(function (w) {
            var need = it.of[w[0] - 1] !== it.of[w[1] - 1];
            return yesNo(named(w[0]) + ' and ' + named(w[1]), need, big(named(w[0])) + ' and ' + named(w[1]) + ': in which VLAN is each of the two?');
          })]),
          part('Port ' + it.z + ' is moved to VLAN ' + Gx + '. How many other devices hear a call of each of these two now?', [[
            num(named(it.x), afterX, [[hearX.length, big(named(it.x)) + ': who is new in its VLAN?'], [afterX + 1, big(named(it.x)) + ': does it hear itself?'], [total - 1, big(named(it.x)) + ': does a call leave its VLAN?'], [hearX.length - 1, big(named(it.x)) + ': did somebody leave its VLAN, or come in?']]),
            num(named(it.y), afterY, [[hearY.length, big(named(it.y)) + ': did somebody leave its VLAN, or come in?'], [afterY + 1, big(named(it.y)) + ': does it hear itself?'], [total - 1, big(named(it.y)) + ': does a call leave its VLAN?'], [afterX, big(named(it.y)) + ': in which VLAN is it?']])
          ]], { show: [pic({ p: 'ports', n: n, cap: 'Port ' + it.z + ' is in VLAN ' + Gx + ' now', groups: names.map(function (g) { return { name: g, ports: range(1, n + 1).filter(function (p) { return it.moved[p - 1] === g; }) }; }).filter(function (g) { return g.ports.length; }), plugs: it.plugs })] }),
          part('And how many hear a call of ' + dev(it.x) + ' if the switch has no VLANs at all?', [[
            num('devices', total - 1, [[total, 'Does it hear itself?'], [n - 1, 'Is there a device at each port?'], [hearX.length, 'Without VLANs, all ports belong to one network.'], [afterX, 'Without VLANs, all ports belong to one network.']])
          ]])
        ]
      };
    }
  });
});
