/* The lab of A4.3.4 (Blk 4 #03-04): the first places. Two or three centres start on sounds, and the learner says where they
   end. The nine sounds of each night are the lab's own: the pages have eight others, so no setting is a question of the book.
   The distances are compared in whole numbers, so nothing is rounded before the end. */
(function (root) {
  'use strict';
  var node = typeof module !== 'undefined' && module.exports;
  var K = node ? require('../labkit.js') : root.SSBD_LABKIT.kit;

  var LETTERS = 'ABCDEFGHJ', CLUMP = { A: 'l', B: 'l', C: 'l', D: 'r', E: 'r', F: 'r', G: 't', H: 't', J: 't' }, NAME = { l: 'left', r: 'right', t: 'top' };
  // knocks, and the gap between the first two in tenths of a second. On Tuesday the three clumps lie nearly as far from each
  // other, on Friday the left and the right one are close together. No sound is ever as far from one centre as from another.
  // side and over: where the letter of each dot stands, without and with a centre on the dot, so that nothing covers it in
  // any setting. null: the drawing finds the place
  var NIGHTS = {
    tue: { day: 'Tuesday', at: [[5, 3], [3, 5], [3, 2], [12, 2], [10, 5], [10, 2], [8, 9], [10, 12], [7, 12]],
      side: [null, [-1, 1], [-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [1, 1], [-1, 1]],
      over: [[2, 0], [0, 2.1], [2, 0], [2, 0], [0, 2.1], [-2, 0], [0, -2.1], [2, 0], [-2, 0]] },
    fri: { day: 'Friday', at: [[3, 2], [5, 5], [5, 2], [8, 4], [10, 2], [10, 5], [8, 12], [5, 12], [7, 10]],
      side: [[-1, -1], null, [1, -1], null, [1, -1], [1, 1], [1, 1], [-1, 1], [-1, -1]],
      over: [[0, 2.1], [0, 2.1], [2, 0], [-2, 0], [2, 0], [0, 2.1], [2, 0], [-2, 0], [0, -2.1]] }
  };
  function starts(S) { return [S.one, S.two].concat(S.three === 'no' ? [] : [S.three]); }
  // a centre is [sum of the knocks, sum of the gaps, number of sounds]: its place is the sums divided by the number
  function far(p, c) { var x = c[2] * p[0] - c[0], y = c[2] * p[1] - c[1]; return x * x + y * y; }   // the distance squared, times the number squared
  function place(c) { return [c[0] / c[2], c[1] / c[2]]; }

  function run(S) {
    var at = NIGHTS[S.night].at, centres = starts(S).map(function (x) { var p = at[LETTERS.indexOf(x)]; return [p[0], p[1], 1]; });
    var rounds = [], ways = [], old = null, left = 0, now;
    for (;;) {
      now = at.map(function (p) {                                  // step 1: every sound joins the nearest centre. No setting has a tie
        var best = 0;
        centres.forEach(function (c, i) { var b = centres[best]; if (far(p, c) * b[2] * b[2] < far(p, b) * c[2] * c[2]) best = i; });
        return best + 1;
      });
      if (old && K.sameList(now, old)) break;
      centres = centres.map(function (c, i) {                      // step 2: every centre moves to the mean of its sounds
        var mine = at.filter(function (p, j) { return now[j] === i + 1; });
        return [0, 1].map(function (k) { return mine.reduce(function (s, p) { return s + p[k]; }, 0); }).concat(mine.length);
      });
      old = now;
      rounds.push(now);
      ways.push(centres.map(place));
    }
    at.forEach(function (p, j) { var c = centres[old[j] - 1]; left += far(p, c) / (c[2] * c[2]); });
    var where = {};                                                // the centre of each clump at the end
    'lrt'.split('').forEach(function (k) { where[k] = old[LETTERS.split('').findIndex(function (x) { return CLUMP[x] === k; })]; });
    return { rounds: rounds, centres: ways, left: left, end: where.l === where.r ? 'lr' : where.l === where.t ? 'lt' : where.r === where.t ? 'rt' : 'none' };
  }

  var SHARE = { lr: 'left and right', lt: 'left and top', rt: 'right and top', none: 'none' };
  function alone(end) { return 'lrt'.split('').filter(function (k) { return end.indexOf(k) < 0; })[0]; }
  function member(k) { return LETTERS.split('').findIndex(function (x) { return CLUMP[x] === k; }); }
  function inside(R) { return Math.round(R.left * 10) / 10; }
  function two(S) { return S.three === 'no'; }

  function say(S, R) {
    var st = starts(S), from = st.map(function (x) { return CLUMP[x]; }), n = R.rounds.length, last = R.rounds[n - 1];
    var tail = ' After round ' + n + ' nothing changes. Left inside: **' + inside(R) + '**.';
    if (R.end === 'none') {
      var home = {}, moved = [];
      'lrt'.split('').forEach(function (k) { home[last[member(k)]] = k; });
      from.forEach(function (k, i) { if (home[i + 1] !== k) moved.push('centre ' + (i + 1) + (moved.length ? ' to the ' : ' is pulled over to the ') + NAME[home[i + 1]] + (moved.length ? ' one' : ' clump')); });
      if (!moved.length) return 'Each clump has a centre from the start, and no centre is pulled away from it. So none has to share.' + tail;
      return 'C' + moved.join(', and ').slice(1) + '. So in the end each clump has its own.' + tail;
    }
    var both = SHARE[R.end], one = alone(R.end), held = last[member(R.end.charAt(0))];
    if (!two(S)) return 'In the end the ' + NAME[one] + ' clump has two centres, and no other sound is nearer to either of them. So ' + both + ' share centre ' + held + '.' + tail;
    if (from[0] === from[1]) return 'Both centres start in the ' + NAME[from[0]] + ' clump and are pulled apart. In the end ' + both + ' share centre ' + held + ', and ' + NAME[one] + ' has centre ' + (3 - held) + ' alone.' + tail;
    // the centres start in two clumps. The third clump joins one of them, at once or after a round or two
    var third = 'lrt'.split('').filter(function (k) { return from.indexOf(k) < 0; })[0], mine = LETTERS.split('').filter(function (x) { return CLUMP[x] === third; });
    var took = last[member(third)], ends = ' So ' + both + ' share centre ' + held + '.' + tail;
    var joins = function (x, i) { return R.rounds[i][LETTERS.indexOf(x)]; }, odd = mine.filter(function (x) { return joins(x, 0) !== took; });
    if (n === 1) return 'The ' + NAME[third] + ' clump is nearer to ' + st[took - 1] + ' than to ' + st[2 - took] + '.' + ends;
    if (one !== third) return 'In round 1 ' + K.words(odd) + (odd.length === 1 ? ' joins' : ' join') + ' centre ' + (3 - took) + ', and the rest of the ' + NAME[third] + ' clump joins centre ' + took + '. Then the centres move, and centre ' + took + ' is nearer to ' + K.words(odd) + ' too.' + ends;
    var whole = R.rounds.findIndex(function (row, i) { return mine.every(function (x) { return joins(x, i) === took; }); }) + 1;
    return (whole === 1 ? 'In round 1 the ' + NAME[third] + ' clump joins' : 'By round ' + whole + ' the whole ' + NAME[third] + ' clump has joined') + ' centre ' + took + ' and pulls it away. Then the ' + NAME[from[took - 1]] + ' clump is nearer to centre ' + (3 - took) + '.' + ends;
  }

  var KNOCKS = 'knocks', GAP = 'gap';
  var CENTRES = { one: 'centre 1', two: 'centre 2', three: 'centre 3' };
  // the field of dots, as site/learning.js draws it
  function field(S, kinds, centres, cap) {
    var night = NIGHTS[S.night];
    return { t: 'ml', items: [{ p: 'dots', x: { name: KNOCKS, from: 2, to: 13 }, y: { name: GAP, from: 1, to: 13 }, unit: 5, cap: cap, words: CENTRES, centres: centres,
      dots: night.at.map(function (p, i) {
        var d = { at: p, no: LETTERS.charAt(i), is: kinds ? ['one', 'two', 'three'][kinds[i] - 1] : 'dot' };
        var on = centres.some(function (c) { return Math.abs(c.at[0] - p[0]) + Math.abs(c.at[1] - p[1]) < 1e-9; }), side = (on ? night.over : night.side)[i];
        if (side) d.side = side;
        return d;
      }) }] };
  }

  var LAB = {
    code: 'A4.3.4', name: 'Lab: the first places', title: 'The first places',
    how: 'Each dot is a sound in the ceiling: its knocks, and the gap between the first two in tenths of a second. There are three clumps: left (A, B, C), right (D, E, F) and top (G, H, J). Every sound joins the nearest centre, every centre moves to the mean of its sounds, and so on until nothing changes.',
    start: { one: 'A', two: 'E', three: 'no', night: 'tue' },
    controls: [
      { c: 'one', is: 'pick', label: 'Centre 1 starts on', options: [['A', 'A'], ['D', 'D'], ['G', 'G']] },
      { c: 'two', is: 'pick', label: 'Centre 2 starts on', options: [['B', 'B'], ['E', 'E'], ['H', 'H']] },
      { c: 'three', is: 'pick', label: 'Centre 3', options: [['no', 'not there'], ['C', 'C'], ['F', 'F'], ['J', 'J']] },
      { c: 'night', is: 'pick', label: 'The sounds of', options: [['tue', 'Tuesday night'], ['fri', 'Friday night']] }
    ],
    run: run,
    ask: function () { return { q: 'Which two clumps share one centre in the end?', options: [['lr', 'left and right'], ['lt', 'left and top'], ['rt', 'right and top'], ['none', 'none']] }; },
    of: function (R) { return R.end; },
    before: function (S, ui) {
      var at = NIGHTS[S.night].at;
      return [ui.block(field(S, null, starts(S).map(function (x, i) { return { at: at[LETTERS.indexOf(x)], name: i + 1 }; }), NIGHTS[S.night].day + ' night, before round 1'))];
    },
    after: function (S, R, ui, kit) {
      var at = NIGHTS[S.night].at, n = R.rounds.length;
      var centres = starts(S).map(function (x, i) {
        var way = [at[LETTERS.indexOf(x)]].concat(R.centres.map(function (c) { return c[i]; })).filter(function (p, j, l) { return !j || p[0] !== l[j - 1][0] || p[1] !== l[j - 1][1]; }), c = { at: way[way.length - 1], name: i + 1 };
        if (way.length > 1) c.path = way.slice(0, -1);
        return c;
      });
      return [
        ui.block(field(S, R.rounds[n - 1], centres, NIGHTS[S.night].day + ' night, after round ' + n)),
        kit.grid({ cap: 'Which centre each sound joins, round by round', head: ['round'].concat(LETTERS.split('')), says: 'Which centre each sound joins in each round',
          rows: R.rounds.map(function (row, i) { return { name: String(i + 1), cells: row.map(function (g) { return { t: String(g), k: [1, 2, 4][g - 1] }; }) }; }) }),
        ui.el('p', 'soft', ui.rich('**Dotted:** the way of each centre. **Left inside:** the distance squared from every sound to its own centre, all nine added up. For the same night and as many centres, less is better.'))
      ];
    },
    say: say,
    head: ['start', 'share a centre', 'rounds', 'left inside'],
    row: function (S, R) { return [NIGHTS[S.night].day.slice(0, 3) + ' ' + starts(S).join(',\u00a0'), SHARE[R.end].replace(' and', ','), R.rounds.length, inside(R)]; },
    goals: [
      { ask: 'Two centres, the same night, another start, and another ending.',
        hit: function (S, R, all) { return two(S) && all.some(function (t) { return two(t.S) && t.S.night === S.night && t.R.end !== R.end; }); },
        then: 'No sound has moved. Only the first places are different, and both times the centres come to rest.',
        by: [{ one: 'A', two: 'E', three: 'no', night: 'tue' }, { one: 'A', two: 'H', three: 'no', night: 'tue' }] },
      { ask: 'Two centres that need four rounds or more.',
        hit: function (S, R) { return two(S) && R.rounds.length >= 4; },
        then: 'It takes long, and still it ends like every other start with two centres on Friday: left and right lie close together there, and top lies far away. The first places do not always matter.',
        by: [{ one: 'D', two: 'B', three: 'no', night: 'fri' }] },
      { ask: 'Three centres, and two clumps still have to share one.',
        hit: function (S, R) { return !two(S) && R.end !== 'none'; },
        then: 'Two centres rest in the same clump. Each of them has moved to the mean of its own sounds, and that is all that a centre ever does.',
        by: [{ one: 'A', two: 'E', three: 'C', night: 'tue' }] },
      { ask: 'All three endings that two centres can have on Tuesday.',
        hit: function (S, R, all) { return two(S) && S.night === 'tue' && ['lr', 'lt', 'rt'].every(function (e) { return all.some(function (t) { return two(t.S) && t.S.night === 'tue' && t.R.end === e; }); }); },
        then: 'They leave 100.3, 130.8 and 147.5 inside, and each of them rests. From one run alone you cannot tell which of the three you have.',
        by: [{ one: 'A', two: 'E', three: 'no', night: 'tue' }, { one: 'A', two: 'H', three: 'no', night: 'tue' }, { one: 'D', two: 'B', three: 'no', night: 'tue' }] }
    ],
    more: 'Three ice cream carts start somewhere in your neighbourhood. Each month every cart moves to the middle of the people who came to it. Where would you let them start, and who would still have the longest way?',
    samples: function () {
      var out = [];
      ['tue', 'fri'].forEach(function (night) { ['no', 'C', 'F', 'J'].forEach(function (three) { ['A', 'D', 'G'].forEach(function (one) { ['B', 'E', 'H'].forEach(function (two) { out.push({ one: one, two: two, three: three, night: night }); }); }); }); });
      return out;
    }
  };
  if (node) module.exports = LAB; else root.SSBD_LAB = LAB;
})(typeof window === 'undefined' ? globalThis : window);
