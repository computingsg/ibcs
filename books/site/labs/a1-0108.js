/* The lab of A1.1.8 (Blk 1 #01-08): shout it shorter. The caps of the flat, sixteen of them, to be changed one by one.
   Every printed row has 8 or 12 caps, or is one single run of another length, so no setting of this lab is a question of the book. */
(function (root) {
  'use strict';
  var node = typeof module !== 'undefined' && module.exports;
  var K = node ? require('../labkit.js') : root.SSBD_LABKIT.kit, many = K.many, N = 16;

  // the call, as a list of pieces: [how many, what]. A count is one digit, so it stops at 9
  function run(S) {
    var wide = S.way === 'pairs' ? 2 : 1, row = S.caps.map(function (on) { return on ? 'R' : 'W'; }).join(''), pieces = [], i, what, last;
    for (i = 0; i < N; i += wide) {
      what = row.substr(i, wide);
      last = pieces[pieces.length - 1];
      if (last && last[1] === what && last[0] < 9) last[0] += 1; else pieces.push([1, what]);
    }
    var call = pieces.map(function (p) { return p[0] + p[1]; }).join('');
    return { row: row, red: row.split('R').length - 1, pieces: pieces, call: call, shouts: call.length };
  }
  function longest(row) { return Math.max.apply(null, row.match(/R+|W+/g).map(function (x) { return x.length; })); }
  function apart(a, b) { return a.filter(function (x, i) { return x !== b[i]; }).length; }   // in how many places two rows differ

  function small(ui, text) { return ui.el('span', 'caps', text.split('').map(function (c) { return ui.el('span', c === 'R' ? 'cap1 red' : 'cap1', c); })); }
  function shape(text) { return text.split('').map(function (c) { return c === 'R' ? 1 : 0; }); }

  var LAB = {
    code: 'A1.1.8', name: 'Lab: shout it shorter', title: 'Shout it shorter',
    how: 'Sixteen players stand in two lines, in red or white caps. You call the caps to another team, which cannot see them and sets out the same row. One shout is one letter or one digit. Tap a cap to change its colour, and say how many shouts your call takes.',
    start: { caps: shape('RRRRRWWWWWWRRWWW'), way: 'caps' },
    controls: [
      { c: 'caps', is: 'taps', label: 'The caps. Read them like two lines of a book', n: N, wide: 8, mark: function (on) { return on ? 'R' : 'W'; }, tell: function (i) { return 'line ' + (i < 8 ? 1 : 2) + ', cap ' + (i % 8 + 1) + ', red'; } },
      { c: 'way', is: 'pick', label: 'You call', options: [['caps', 'Runs of caps'], ['pairs', 'Runs of pairs']] }
    ],
    run: run,
    ask: function () { return { q: 'How many shouts does your call take?', unit: 'shouts' }; },
    of: function (R) { return R.shouts; },
    before: function (S, ui) {
      var R = run(S);
      return S.way === 'caps'
        ? [ui.el('p', '', ui.rich('**Runs of caps:** a run is a line of equal caps. Call how many there are, and then the letter: `RRRW` is called `3R1W`. A count is one digit, so it stops at 9.'))]
        : [ui.el('p', '', ui.rich('**Runs of pairs:** the sixteen caps are cut into eight pairs. A run is a line of equal pairs. Call how many there are, and then the two letters: `RWRWWW` is called `2RW1WW`.')),
          ui.el('div', 'lab-a1-0108', R.row.match(/../g).map(function (p) { return ui.el('span', 'run1', small(ui, p)); }))];
    },
    after: function (S, R, ui, kit) {
      var box = ui.el('div', 'lab-a1-0108', R.pieces.map(function (p) {
        return ui.el('span', 'run1', [small(ui, new Array(p[0] + 1).join(p[1])), ui.el('span', 'called', p[0] + p[1])]);
      }));
      return [ui.el('p', 'cap', 'The caps, and what you call for them'), box,
        kit.bars([{ name: 'one\u00a0by\u00a0one', v: N, says: N + ' shouts', k: 2 }, { name: 'your\u00a0call', v: R.shouts, says: many(R.shouts, 'shout', 'shouts') }], 2 * N)];
    },
    say: function (S, R) {
      var n = R.pieces.length, more = R.shouts - N, long = S.way === 'caps' ? longest(R.row) : 0;
      return 'Your call is `' + R.call + '`: ' + (n === 1 ? '1 count with two letters, so **' + R.shouts + '** shouts. ' : n + ' counts, each with ' + (S.way === 'caps' ? 'a letter' : 'two letters') + ', so ' + n + ' × ' + R.shouts / n + ' = **' + R.shouts + '** shouts. ')
        + 'That is ' + (more < 0 ? -more + ' fewer than one by one.' : more > 0 ? more + ' more than one by one.' : 'as many as one by one.')
        + (long > 9 ? ' The run of ' + long + ' needs two counts, because a count stops at 9.' : '');
    },
    head: ['the caps', 'red', 'runs of', 'shouts'],
    row: function (S, R) { return ['`' + R.row.slice(0, 8) + '` `' + R.row.slice(8) + '`', R.red, S.way, R.shouts]; },
    goals: [
      { ask: 'A call that is longer than the caps one by one, which take 16 shouts.',
        hit: function (S, R) { return R.shouts > N; },
        then: 'Each run costs a count, however short the run is. With many short runs, the counts cost more than they save.',
        by: [{ caps: shape('RWRWRRWWRWRWWRRW'), way: 'caps' }] },
      { ask: 'Runs of caps: two rows with the same number of red caps. One takes 6 shouts or fewer, and the other takes 20 or more.',
        hit: function (S, R, all) { return S.way === 'caps' && all.some(function (t) { return t.S.way === 'caps' && t.R.red === R.red && Math.min(t.R.shouts, R.shouts) <= 6 && Math.max(t.R.shouts, R.shouts) >= 20; }); },
        then: 'The number of red caps does not decide it. What counts is how often the colour changes along the row.',
        by: [{ caps: shape('RRRRRRWWWWWWWWWW'), way: 'caps' }, { caps: shape('RWRWRWRWRWRWWWWW'), way: 'caps' }] },
      { ask: 'Runs of caps: change one single cap, so that the call gets 4 shouts shorter.',
        hit: function (S, R, all) { return S.way === 'caps' && all.some(function (t) { return t.S.way === 'caps' && apart(t.S.caps, S.caps) === 1 && t.R.shouts - R.shouts === 4; }); },
        then: 'One odd cap can cost 4 shouts: its own run, and the run that it cuts in two. Without it the call is shorter, but the other team sets out a different row. That would be lossy compression.',
        by: [{ caps: shape('RRRRWRRRWWWWWWWW'), way: 'caps' }, { caps: shape('RRRRRRRRWWWWWWWW'), way: 'caps' }] },
      { ask: 'The same row, called both ways: 32 shouts as runs of caps, and 3 shouts as runs of pairs.',
        hit: function (S, R, all) { return all.some(function (t) { return t.R.row === R.row && t.S.way !== S.way && Math.max(t.R.shouts, R.shouts) === 32 && Math.min(t.R.shouts, R.shouts) === 3; }); },
        then: 'Something repeats here all along the row, but no cap has an equal neighbour. A way of calling saves only what it looks for.',
        by: [{ caps: shape('RWRWRWRWRWRWRWRW'), way: 'caps' }, { caps: shape('RWRWRWRWRWRWRWRW'), way: 'pairs' }] }
    ],
    more: 'Ten friends order at a food stall, and one of them adds up the orders before calling them out. What gets lost on the way, and who would mind?',
    samples: function () {
      var rows = ['RRRRRRRRRRRRRRRR', 'WWWWWWWWWWWWWWWW', 'RWRWRWRWRWRWRWRW', 'WRWRWRWRWRWRWRWR', 'RRRRRRRRRWWWWWWW', 'RRRRRRRRRRWWWWWW', 'WRRRRRRRRRRRRRRW', 'RRWWRRWWRRWWRRWW', 'WWWWRRRRWWWWRRRR', 'RRRRRRRRWWWWWWWW',
        'RRRRWRRRWWWWWWWW', 'RRRRRRWWWWWWWWWW', 'RWRWRWRWRWRWWWWW', 'RWRWRRWWRWRWWRRW', 'RWWRRWWRRWWRRWWR', 'WWWWWWWWWWWWWWWR', 'RRRRRWWWWWWRRWWW'], out = [], i, k, now, next;
      for (i = 1; i <= 43; i++) { // prepared rows: in some of them the next cap is mostly like the one before, in others mostly not
        next = K.chance(i); now = next() < 0.5 ? 1 : 0; k = '';
        while (k.length < N) { k += now ? 'R' : 'W'; if (next() < (i % 4 + 1) / 5) now = 1 - now; }
        rows.push(k);
      }
      rows.forEach(function (r) { ['caps', 'pairs'].forEach(function (way) { out.push({ caps: shape(r), way: way }); }); });
      return out;
    }
  };
  if (node) module.exports = LAB; else root.SSBD_LAB = LAB;
})(typeof window === 'undefined' ? globalThis : window);
