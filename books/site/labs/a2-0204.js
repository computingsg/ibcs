/* The lab of A2.2.4 (Blk 2 #02-04): who needs a router? A laptop with the last number 97, a printer whose last number the
   learner sets bit by bit, and the prefix of the subnets, /25 to /30. The pages ask about the last numbers 77, 140 and three
   pairs, and none of them is 97, so no setting of this lab is a question of the book. */
(function (root) {
  'use strict';
  var node = typeof module !== 'undefined' && module.exports;
  var K = node ? require('../labkit.js') : root.SSBD_LABKIT.kit;
  var NET = '198.51.100.', LAPTOP = 97, WORTH = [128, 64, 32, 16, 8, 4, 2, 1];

  function bitsOf(n) { return WORTH.map(function (w) { return Math.floor(n / w) % 2; }); }
  function numberOf(bits) { return bits.reduce(function (sum, b, i) { return sum + b * WORTH[i]; }, 0); }
  function run(S) {
    var k = S.p - 24, mine = bitsOf(LAPTOP), n = numberOf(S.b), same = 0, free = S.b.slice(k), parts = [], i, size;
    while (same < 8 && mine[same] === S.b[same]) same++;                       // how many of the first bits are the same
    for (i = 0; i <= k; i++) { size = Math.pow(2, 8 - i); parts.push([24 + i, LAPTOP - LAPTOP % size, LAPTOP - LAPTOP % size + size - 1]); }   // the laptop's part, from the whole network down to this prefix
    return { n: n, apart: Math.abs(n - LAPTOP), same: same, parts: parts,
      is: n === LAPTOP ? 'taken' : free.indexOf(1) < 0 ? 'first' : free.indexOf(0) < 0 ? 'last' : same >= k ? 'one' : 'two' };
  }
  function answer(R) { return R.is === 'one' ? 'yes' : R.is === 'two' ? 'router' : 'none'; }
  function mine(R) { var p = R.parts[R.parts.length - 1]; return '.' + p[1] + ' to .' + p[2]; }
  function fixes(k) { return k === 1 ? 'the first bit' : 'the first ' + k + ' bits'; }
  function rows(R) { return [[LAPTOP, 'laptop'], [R.n, 'printer']].map(function (r) { return { value: r[0], name: r[1], number: true }; }); }
  function samePrinter(t, S) { return K.sameList(t.S.b, S.b); }

  var LAB = {
    code: 'A2.2.4', name: 'Lab: who needs a router?', title: 'Who needs a router?',
    how: 'The network `198.51.100.0/24` is cut into subnets of equal size. Its first three numbers take 24 bits, so a /27 fixes 3 bits more. A laptop has the last number 97. Set the prefix, and set the last number of a printer, bit by bit. Then say whether the laptop can reach the printer without a router.',
    start: { p: 27, b: [0, 1, 1, 0, 1, 1, 0, 1] },
    controls: [
      { c: 'p', is: 'dial', label: 'Prefix', min: 25, max: 30, says: function (v) { return '/' + v; } },
      { c: 'b', is: 'taps', label: 'The printer\u2019s last number in bits', n: 8, wide: 8, mark: function (on) { return on ? '1' : '0'; }, tell: function (i) { return 'the bit for ' + WORTH[i]; } }
    ],
    run: run,
    ask: function (S) { return { q: 'The laptop has `' + NET + LAPTOP + '/' + S.p + '`, and the printer gets `.' + numberOf(S.b) + '`. Can the laptop reach it without a router?', options: [['yes', 'Yes, both are in one subnet'], ['router', 'No, it needs a router'], ['none', 'The printer cannot have this number']] }; },
    of: answer,
    before: function (S, ui) {
      return [ui.block({ t: 'network', items: [{ p: 'bits', n: 8, cell: 5.4, weights: true, cap: 'The two last numbers', rows: rows(run(S)) }] })];
    },
    after: function (S, R, ui, kit) {
      var ladder = kit.bars(R.parts.map(function (p) { return { name: '/' + p[0], v: p[2] - p[1] + 1, says: '.' + p[1] + ' to .' + p[2], k: R.n < p[1] || R.n > p[2] ? '2' : '' }; }), 256, 'The subnet of the laptop. Each bit more in the prefix cuts it in half');
      [].forEach.call(ladder.querySelectorAll('.barcell'), function (cell, i) {   // each bar begins where the subnet begins, and a line stands at the number of the printer
        var line = ui.el('span'), p = R.parts[i];
        K.dress(cell, 'position:relative;z-index:0');
        K.dress(cell.firstChild, ';position:relative;z-index:1;margin-left:' + 100 * p[1] / 256 + '%');
        K.dress(line, 'position:absolute;z-index:' + (p[0] > 28 ? 0 : 2) + ';top:0;bottom:0;width:3px;margin-left:-1.5px;background:var(--ink);box-shadow:0 0 0 1.5px var(--paper);left:' + 100 * (R.n + 0.5) / 256 + '%');   // behind the smallest bars, which it would hide
        ui.add(cell, line);
      });
      return [ui.block({ t: 'network', items: [{ p: 'bits', n: 8, cell: 5.4, prefix: S.p - 24, weights: true, names: ['prefix', 'device'], cap: 'The two last numbers', rows: rows(R) }] }),
        ladder, ui.el('p', 'soft', 'The upright line is the printer, at .' + R.n + '. A bar that it does not cross is a subnet without the printer.')];
    },
    say: function (S, R) {
      var k = S.p - 24, left = 8 - k, his = S.b.slice(0, k).join(''), own = bitsOf(LAPTOP).slice(0, k).join(''), lead = 'A /' + S.p + ' fixes ' + fixes(k) + ' of the last number. ';
      if (R.is === 'taken') return 'The laptop has the number 97 already, and no two devices in a network may have the same address.';
      if (R.is === 'first') return 'A /' + S.p + ' leaves the last ' + left + ' bits for the device. In ' + R.n + ' they are all 0, so this is the network address of a subnet, and no device gets it.';
      if (R.is === 'last') return 'A /' + S.p + ' leaves the last ' + left + ' bits for the device. In ' + R.n + ' they are all 1, so this is the broadcast address of a subnet, and no device gets it.';
      if (R.is === 'one') return lead + 'Both numbers begin with `' + own + '`, so both devices are in the subnet from ' + mine(R) + '.' + (R.apart > 50 ? ' That the numbers are ' + R.apart + ' apart does not matter.' : '');
      return lead + 'The laptop has `' + own + '` there, and the printer has `' + his + '`. So they are in two subnets' + (R.apart < 9 ? ', although their numbers are only ' + R.apart + ' apart.' : '.');
    },
    head: ['prefix', 'printer', 'apart', 'they are in'],
    row: function (S, R) { return ['/' + S.p, '.' + R.n, R.apart, { one: 'one subnet', two: 'two subnets' }[R.is] || 'not possible']; },
    goals: [
      { ask: 'The same printer with two prefixes: with one the laptop reaches it without a router, and with a longer one it needs a router.',
        hit: function (S, R, all) { return all.some(function (a) { return samePrinter(a, S) && a.R.is === 'one' && all.some(function (b) { return samePrinter(b, S) && b.R.is === 'two'; }); }); },
        then: 'A longer prefix makes a smaller subnet. Each bit more cuts it in half, and the printer was in a half that was cut off.',
        by: [{ p: 26, b: [0, 1, 0, 1, 0, 0, 1, 0] }, { p: 27, b: [0, 1, 0, 1, 0, 0, 1, 0] }] },
      { ask: 'The two numbers are more than 90 apart, and the laptop still reaches the printer without a router.',
        hit: function (S, R) { return R.is === 'one' && R.apart > 90; },
        then: 'Both numbers begin with the bit 0, and a /25 looks at no other bit of the last number.',
        by: [{ p: 25, b: [0, 0, 0, 0, 0, 1, 0, 1] }] },
      { ask: 'The two numbers are only 3 apart, and the laptop needs a router.',
        hit: function (S, R) { return R.is === 'two' && R.apart === 3; },
        then: 'Between 94 and 97, one subnet ends and the next one begins. The two numbers at this border are not for devices, so no two devices on its two sides can be closer.',
        by: [{ p: 28, b: [0, 1, 0, 1, 1, 1, 1, 0] }] },
      { ask: 'A number that the printer cannot have with one prefix, and can have with another one.',
        hit: function (S, R, all) { return R.n !== LAPTOP && all.some(function (a) { return samePrinter(a, S) && answer(a.R) === 'none'; }) && all.some(function (a) { return samePrinter(a, S) && answer(a.R) !== 'none'; }); },
        then: 'The prefix decides which numbers are not for devices. A number at the edge of a small subnet can lie well inside a larger one.',
        by: [{ p: 27, b: [0, 1, 0, 1, 1, 1, 1, 1] }, { p: 26, b: [0, 1, 0, 1, 1, 1, 1, 1] }] },
      { ask: 'The laptop and the printer are in the smallest subnet that has room for both.',
        hit: function (S, R) { return S.p === 30 && R.is === 'one'; },
        then: 'A /30 has four numbers, and two of them are not for devices. So two devices fill it, and there is no room for a third.',
        by: [{ p: 30, b: [0, 1, 1, 0, 0, 0, 1, 0] }] }
    ],
    more: 'Your school puts the phones of visitors into one subnet and the printers of its office into another. What gets safer, and who will complain first?',
    samples: function () {
      var out = [];
      [25, 26, 27, 28, 29, 30].forEach(function (p) {
        [0, 1, 2, 31, 32, 63, 64, 65, 79, 80, 82, 90, 93, 94, 95, 96, 97, 98, 99, 100, 101, 102, 103, 104, 109, 111, 112, 126, 127, 128, 129, 160, 191, 192, 254, 255].forEach(function (n) { out.push({ p: p, b: bitsOf(n) }); });
      });
      return out;
    }
  };
  if (node) module.exports = LAB; else root.SSBD_LAB = LAB;
})(typeof window === 'undefined' ? globalThis : window);
