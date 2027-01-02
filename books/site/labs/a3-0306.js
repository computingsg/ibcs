/* The lab of A3.3.6 (Blk 3 #03-06): three boxes, one number. Three helpers of the book add their new cards to the same
   number, and each of them reads it before writing. The pages have two helpers who promise one gecko, and two votes that
   come to 121. Here three helpers change print_run in the table Card, so no setting of this lab is a question of the book. */
(function (root) {
  'use strict';
  var node = typeof module !== 'undefined' && module.exports;
  var K = node ? require('../labkit.js') : root.SSBD_LABKIT.kit, many = K.many, words = K.words;
  var WHO = ['A', 'B', 'C'], BOX = { A: 10, B: 20, C: 40 }, FIRST = 200, ALL = 270;   // 10, 20 and 40: each sum of them comes from one choice of boxes only

  function turns(S) { return S.order.map(function (i) { return WHO[i >> 1]; }); }    // the items 0 and 1 are helper A, 2 and 3 helper B, 4 and 5 helper C
  // what happens at each step: a helper reads (R), writes (W) or has to wait (?), and then the number stands in the book
  function run(S) {
    var book = FIRST, read = {}, steps = [], queue = [], late = {}, at = '';
    function step(h, d) { steps.push({ h: h, d: d, v: book }); }
    function look(h) { at = h; read[h] = book; step(h, 'R'); }
    function write(h) { book = read[h] + BOX[h]; at = ''; step(h, 'W'); }
    turns(S).forEach(function (h) {
      var knows = read[h] !== undefined;
      if (S.rule === 'free') { if (knows) write(h); else look(h); return; }
      if (knows) write(h);
      else if (queue.indexOf(h) >= 0) { late[h] = true; return; }        // this helper still waits, and writes as soon as the number is read
      else if (at) { queue.push(h); step(h, '?'); return; }
      else { look(h); return; }
      while (queue.length && !at) { var n = queue.shift(); look(n); if (late[n]) write(n); }   // the row is free again: whoever has waited longest is next
    });
    return { steps: steps, end: book, read: read, lost: WHO.filter(function (h) { return !holds(book, h); }) };
  }
  function holds(number, h) { return Math.floor((number - FIRST) / BOX[h]) % 2 === 1; }   // is this box in the number?
  function wrote(R) { return R.steps.filter(function (x) { return x.d === 'W'; }).map(function (x) { return x.h; }); }
  function waited(R) { return R.steps.filter(function (x) { return x.d === '?'; }).map(function (x) { return x.h; }); }
  function same(a, b) { return turns(a).join('') === turns(b).join(''); }

  var LAB = {
    code: 'A3.3.6', name: 'Lab: three boxes, one number', title: 'Three boxes, one number',
    how: 'The book says that 200 house geckos were printed. Now three more boxes of them come: helper A counts 10 cards, B counts 20 and C counts 40. Each helper reads the number in the book, and later writes it back with the new cards added. Change the order of the steps, and say which number stands there at the end.',
    start: { order: [0, 2, 4, 1, 3, 5], rule: 'free' },
    controls: [
      { c: 'order', is: 'order', label: 'The steps: each helper reads, then writes', items: function (S) {
        return [0, 1, 2, 3, 4, 5].map(function (i) { // of the two steps of a helper, the one that comes first is the reading
          var h = WHO[i >> 1], reads = S.order.indexOf(i) < S.order.indexOf(i ^ 1);
          return '**' + h + '** ' + (reads ? 'reads the number' : 'writes it, plus ' + BOX[h]);
        });
      } },
      { c: 'rule', is: 'pick', label: 'The row', options: [['free', 'free for everybody'], ['lock', 'locked by whoever reads it']] }
    ],
    run: run,
    ask: function () { return { q: 'Which number stands in the book at the end?' }; },
    of: function (R) { return R.end; },
    before: function (S, ui) {
      return [
        ui.block({ t: 'db', items: [{ p: 'table', name: 'Card', cols: ['_card_no', 'title', 'print_run'], rows: [['007', 'House gecko', FIRST]], cap: 'The row in the book, before the first step' }] }),
        ui.el('p', 'soft', ui.rich(S.rule === 'lock' ? 'Whoever reads the number begins a transaction and **locks** the row. It stays locked until COMMIT, right after the writing. Until then, the others wait.' : 'Nobody waits for anybody. What a helper has read, plus the new cards, goes into the book.'))
      ];
    },
    after: function (S, R, ui, kit) {
      var n = R.steps.length, head = ['step'], i, rows;
      for (i = 1; i <= n; i++) head.push(String(i));
      rows = WHO.map(function (h) {
        var cells = [], now = '';
        R.steps.forEach(function (x) {
          if (x.h === h) now = x.d;
          cells.push(x.h === h ? { t: x.d, k: x.d === 'R' ? 2 : x.d === 'W' ? 4 : 'w' } : now === 'R' ? { t: '\u00B7', k: 2 } : now === '?' ? { t: '?', k: 'w' } : null);
        });
        return { name: 'helper ' + h, cells: cells };
      });
      rows.push({ name: 'the book says', cells: R.steps.map(function (x) { return { t: String(x.v), k: 0 }; }) });
      rows.push({ name: 'boxes in it', cells: R.steps.map(function (x) { var t = WHO.filter(function (h) { return holds(x.v, h); }).join(''); return t ? { t: t, k: 0 } : null; }) });
      return [kit.grid({ cap: 'Step by step', head: head, rows: rows, says: 'What each helper did, step by step, and the number in the book' }),
        ui.el('p', 'soft', ui.rich('**R** reads, **W** writes' + (waited(R).length ? ', **?** waits' : '') + '. From R to W, a helper works with the number that was read.')),
        kit.bars([{ name: 'printed', v: ALL, says: String(ALL) }, { name: 'in the book', v: R.end, says: String(R.end), k: R.end < ALL ? 'w' : 0 }], ALL)];
    },
    say: function (S, R) {
      var order = wrote(R), last = order[2], wait = waited(R), sum = FIRST + ' + ' + order.map(function (h) { return BOX[h]; }).join(' + ') + ' = **' + R.end + '**';
      if (S.rule === 'lock') return wait.length ? (wait.length > 1 ? 'Helpers ' : 'Helper ') + words(wait) + ' had to wait until the row was free, and then read the new number. So no box is lost: ' + sum + '.'
        : 'Nobody came in between, so nobody had to wait: ' + sum + '.';
      if (!R.lost.length) return 'Each helper read what the one before had written, so no box is lost: ' + sum + '.';
      return 'Helper ' + last + ' wrote last and had read ' + R.read[last] + ', so the book says ' + R.read[last] + ' + ' + BOX[last] + ' = **' + R.end + '**. The ' + words(R.lost.map(function (h) { return BOX[h] + ' cards of ' + h; })) + ' are not in it.';
    },
    head: ['order', 'the row', 'in the book', 'box not in it'],
    row: function (S, R) { return [turns(S).join(' '), S.rule === 'lock' ? 'locked' : 'free', R.end, R.lost.length ? words(R.lost) : 'none']; },
    goals: [
      { ask: 'At the end, one box is missing from the number, and the other two are in it.',
        hit: function (S, R) { return R.lost.length === 1; },
        then: 'Somebody had read the number before that helper wrote, and wrote later. So the later number knows nothing of that box.',
        by: [{ order: [0, 2, 1, 3, 4, 5], rule: 'free' }] },
      { ask: 'Nobody locks the row, and still no box is lost.',
        hit: function (S, R) { return S.rule === 'free' && !R.lost.length; },
        then: 'Each helper had written before the next one read. That was luck: nothing made sure of it.',
        by: [{ order: [2, 3, 0, 1, 4, 5], rule: 'free' }] },
      { ask: 'The smallest number that can stand in the book at the end.',
        hit: function (S, R) { return R.end === FIRST + BOX.A; },
        then: 'Helper A read the number before anybody had written, and wrote last of all. So the book knows of the 10 cards only.',
        by: [{ order: [0, 2, 4, 3, 5, 1], rule: 'free' }] },
      { ask: 'The same order twice, once without the lock and once with it. Only one of the two numbers is right.',
        hit: function (S, R, all) { return all.some(function (t) { return same(t.S, S) && t.S.rule !== S.rule && (t.R.end === ALL) !== (R.end === ALL); }); },
        then: 'With the lock, a helper who came in between had to wait, and then read the new number. The wait ends. A box that is lost stays lost.',
        by: [{ order: [4, 0, 1, 5, 2, 3], rule: 'free' }, { order: [4, 0, 1, 5, 2, 3], rule: 'lock' }] }
    ],
    more: 'Two friends change a shared list at the same moment, such as who brings what to a picnic. How would they notice that something got lost?',
    samples: function () { // all 90 orders of the three pairs of steps, each with and without the lock
      var out = [];
      (function grow(order, left) {
        if (order.length === 6) { ['free', 'lock'].forEach(function (rule) { out.push({ order: order.slice(), rule: rule }); }); return; }
        [0, 1, 2].forEach(function (h) { if (left[h]) { left[h] -= 1; grow(order.concat(2 * h + 1 - left[h]), left); left[h] += 1; } });
      })([], [2, 2, 2]);
      return out;
    }
  };
  if (node) module.exports = LAB; else root.SSBD_LAB = LAB;
})(typeof window === 'undefined' ? globalThis : window);
