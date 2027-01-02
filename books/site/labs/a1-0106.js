/* The lab of A1.1.6 (Blk 1 #01-06): the bucket lane. The relay of the flat, with 2, 3, 5 or 6 stations. The pages
   have four, so no setting of this lab is a question of the book. */
(function (root) {
  'use strict';
  var node = typeof module !== 'undefined' && module.exports;
  var K = node ? require('../labkit.js') : root.SSBD_LABKIT.kit, many = K.many;

  // where each bucket stands at each whistle. A bucket that waits stays at its station, and the one behind it cannot come in
  function run(S) {
    var rows = [], free = [], s, b, t;
    for (s = 0; s < S.k; s++) free.push(1);                       // the first whistle at which each station is free
    for (b = 1; b <= S.n; b++) {
      var cells = {}, at = S.lane === 'one' ? (b - 1) * S.k + 1 : free[0], left = [];
      for (s = 0; s < S.k; s++) {
        var stay = 1 + (S.lane === 'over' && b === 2 && s === 0 ? S.wait : 0), out = at + stay;
        if (S.lane === 'over' && s + 1 < S.k) out = Math.max(out, free[s + 1]);   // the next station is still taken
        for (t = at; t < out; t++) cells[t] = t === at ? s + 1 : 0;              // 0: it waits where it is
        left.push(out);
        at = out;
      }
      free = left;
      rows.push(cells);
    }
    var end = Math.max.apply(null, Object.keys(rows[S.n - 1]).map(Number));
    return { rows: rows, end: end, alone: S.n * S.k };
  }
  function times(S, R) { return Math.round(100 * R.alone / R.end) / 100; }
  function waits(S) { return S.lane === 'over' && S.n > 1 ? S.wait : 0; }

  var LAB = {
    code: 'A1.1.6', name: 'Lab: the bucket lane', title: 'The bucket lane',
    how: 'A bucket goes through the stations in order and takes one whistle at each. Change the lane, and say at which whistle the last bucket is done.',
    start: { n: 5, k: 3, lane: 'over', wait: 0 },
    controls: [
      { c: 'n', is: 'dial', label: 'Buckets', min: 1, max: 12, says: function (v) { return many(v, 'bucket', 'buckets'); } },
      { c: 'k', is: 'pick', label: 'Stations', options: [[2, '2'], [3, '3'], [5, '5'], [6, '6']] },
      { c: 'lane', is: 'pick', label: 'Lane', options: [['one', 'One at a time'], ['over', 'Overlapped']] },
      { c: 'wait', is: 'dial', label: 'Bucket 2 waits at its first station', min: 0, max: 3, says: function (v) { return v ? many(v, 'whistle', 'whistles') : 'not at all'; }, when: function (S) { return S.lane === 'over' && S.n > 1; } }
    ],
    run: run,
    ask: function () { return { q: 'At which whistle is the last bucket done?' }; },
    of: function (R) { return R.end; },
    before: function (S, ui, kit) {
      var head = ['whistle'], cells = [], i;
      for (i = 1; i <= S.k; i++) { head.push(String(i)); cells.push({ t: String(i), k: (i - 1) % 4 + 1 }); }
      return [kit.grid({ cap: 'Bucket 1 on its way: the number is the station', head: head, rows: [{ name: 'bucket 1', cells: cells }], says: 'Bucket 1 on its way' })];
    },
    after: function (S, R, ui, kit) {
      var head = ['whistle'], i;
      for (i = 1; i <= R.end; i++) head.push(String(i));
      return [kit.grid({
        cap: 'Each row is a bucket, and the number is the station', head: head, mark: R.end, says: 'Where each bucket stands at each whistle',
        rows: R.rows.map(function (row, b) {
          var cells = [];
          for (i = 1; i <= R.end; i++) cells.push(row[i] === undefined ? null : row[i] === 0 ? { t: '\u00B7', k: 'w' } : { t: String(row[i]), k: (row[i] - 1) % 4 + 1 });
          return { name: 'bucket ' + (b + 1), cells: cells };
        })
      })];
    },
    say: function (S, R) {
      if (S.lane === 'one') return S.n === 1 ? 'One bucket goes through ' + S.k + ' stations, so it is done at whistle **' + R.end + '**.'
        : 'Each bucket goes through all ' + S.k + ' stations before the next one is filled: ' + S.n + ' × ' + S.k + ' = **' + R.end + '**.';
      if (S.n === 1) return 'One bucket goes through ' + S.k + ' stations, so it is done at whistle **' + R.end + '**. Nothing follows it, so nothing overlaps.';
      return 'The first bucket is done at whistle ' + S.k + ', and ' + (waits(S) ? 'bucket 2 should follow one whistle later. It waits ' + many(S.wait, 'whistle', 'whistles') + (S.n > 2 ? ', and every bucket behind it waits too: the last one' : ', so it') + ' is done at whistle **' + R.end + '**.'
        : 'then one more at every whistle: ' + S.k + ' + ' + (S.n - 1) + ' = **' + R.end + '**.');
    },
    head: ['buckets', 'stations', 'lane', 'wait', 'done at', 'times as fast'],
    row: function (S, R) { return [S.n, S.k, S.lane === 'one' ? 'one at a time' : 'overlapped', waits(S), R.end, times(S, R)]; },
    goals: [
      { ask: 'An overlapped round that is no faster than one at a time, with nobody waiting.',
        hit: function (S, R) { return S.lane === 'over' && !waits(S) && R.end === R.alone; },
        then: 'With one bucket there is nothing to overlap. The overlap helps only when more buckets follow.',
        by: [{ n: 1, k: 3, lane: 'over', wait: 0 }] },
      { ask: 'An overlapped round that is exactly twice as fast, with nobody waiting.',
        hit: function (S, R) { return S.lane === 'over' && !waits(S) && R.alone === 2 * R.end; },
        then: 'It takes 3 stations and 4 buckets. A longer round of 3 stations is faster still, but never quite 3 times as fast.',
        by: [{ n: 4, k: 3, lane: 'over', wait: 0 }] },
      { ask: 'An overlapped round that is more than four times as fast.',
        hit: function (S, R) { return S.lane === 'over' && R.alone > 4 * R.end; },
        then: 'That takes many stations and a long row of buckets. At best, a lane with 6 stations comes close to 6 times as fast.',
        by: [{ n: 12, k: 6, lane: 'over', wait: 0 }] },
      { ask: 'Two rounds that differ only in the wait of bucket 2. How much later is the last bucket done?',
        hit: function (S, R, all) { return S.lane === 'over' && S.n > 2 && all.some(function (t) { return t.S.lane === 'over' && t.S.n === S.n && t.S.k === S.k && t.S.wait !== S.wait; }); },
        then: 'The last bucket is late by the whole wait. One bucket that waits holds up every bucket behind it.',
        by: [{ n: 6, k: 5, lane: 'over', wait: 0 }, { n: 6, k: 5, lane: 'over', wait: 3 }] }
    ],
    more: 'Think of a queue that you stand in every week. Which station in it is the slowest, and would one more helper there make the whole queue faster?',
    samples: function () {
      var out = [];
      [1, 2, 3, 4, 7, 12].forEach(function (n) { [2, 3, 5, 6].forEach(function (k) { ['one', 'over'].forEach(function (lane) { [0, 1, 3].forEach(function (wait) { out.push({ n: n, k: k, lane: lane, wait: wait }); }); }); }); });
      return out;
    }
  };
  if (node) module.exports = LAB; else root.SSBD_LAB = LAB;
})(typeof window === 'undefined' ? globalThis : window);
