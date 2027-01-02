/* The fresh questions of unit A4.3.6, reinforcement learning. Only the page of this unit loads this script: see "Fresh questions" in
   site/README.md. This unit prints no program. tools/fresh/a4_0306.py answers each question again in its own way: a value as a sum over
   all the runs before it, a tray by going over its squares until no number moves, a fine by trying one fine after the other, a machine by
   letting it work for an hour and then play its trick for an hour. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, P = K.P, TABLE = K.TABLE, range = K.range, total = K.sum, nf = K.nf;
  K.listings('A4.3.6', {}, {});

  function until(f) { var tries = 0, x; do { x = f(); tries += 1; if (tries > 60000) throw new Error('no question after 60,000 tries'); } while (!x); return x; }
  function has(a, x) { return a.indexOf(x) >= 0; }
  function uniq(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }); }
  function others(all, right) { return all.filter(function (x) { return x !== right; }); }
  function and(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function capital(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
  function tidy(x) { return Math.round(x * 1e6) / 1e6; }                                   // without the dust of 0.1 + 0.2
  function short(x) { return Math.round(tidy(x) * 100) / 100 === tidy(x); }                // at most two places after the point
  function typed(t) { return t && short(t[0]) ? [tidy(t[0]), t[1]] : null; }               // a trap that somebody can type
  function box(label, a, wrong, more) { return num(label, tidy(a), (wrong || []).map(typed), more); }
  function times(n) { return n === 1 ? 'once' : n === 2 ? 'twice' : n + ' times'; }
  function pts(n) { return n === 1 ? '1 point' : nf(n) + ' points'; }
  var OF = { '1/4': 0.25, '1/2': 0.5, '3/4': 0.75, '4/5': 0.8, '9/10': 0.9, '1': 1 };

  // ---------- the rule of the page: after a move the old value goes towards what the move has brought ----------
  // a run of three moves from the values v. pays: what the last move brings. later: how much of the next value counts. rate: the learning rate
  function run(v, pays, later, rate) {
    return v.map(function (old, i) { var aim = i === v.length - 1 ? pays : later * v[i + 1]; return tidy(old + rate * (aim - old)); });
  }
  function runs(pays, later, rate, n) { var v = [0, 0, 0], out = []; range(0, n).forEach(function () { v = run(v, pays, later, rate); out.push(v); }); return out; }

  // ---------- question 1: a second robot with another learning rate, and one egg that goes wrong ----------
  // [points, how much of the next value counts, the learning rates that give short numbers]
  var EGGS = [[64, '1/2', ['1/4', '1/2', '3/4', '1']], [128, '1/2', ['1/4', '1/2', '3/4', '1']], [256, '1/2', ['1/4', '1/2', '3/4', '1']], [256, '3/4', ['1/4', '1/2', '3/4', '1']], [320, '4/5', ['1/4', '1/2', '3/4', '1']], [256, '1/4', ['1/4', '1/2', '3/4', '1']],
    [80, '4/5', ['1/2', '1']], [160, '4/5', ['1/2', '1']], [200, '4/5', ['1/2', '1']], [80, '1/2', ['1/2', '1']], [96, '1/2', ['1/2', '1']], [160, '1/2', ['1/2', '1']], [80, '9/10', ['1/2', '1']], [160, '9/10', ['1/2', '1']], [64, '3/4', ['1/2', '1']], [192, '3/4', ['1/2', '1']]];
  var PAIRS = [['1/4', '1/2'], ['1/2', '1/4'], ['1/4', '1'], ['3/4', '1/2'], ['1', '1/4'], ['1/2', '3/4'], ['1/4', '3/4'], ['1', '3/4'], ['3/4', '1/4'], ['3/4', '1'], ['1', '1/2'], ['1/2', '1']];
  kind('A4.3.6', {
    id: 'rate', q: 1, land: 1, form: 'Predict', tag: 'the learning rate', keeps: 'three moves, and points only for the last one', list: range(0, 60),
    make: function (r, item) {
      var chanceCase = item % 2 === 0, h = Math.floor(item / 2), c = Math.floor(h / 3), e, pair;
      if (h % 3 === 2) { e = EGGS[6 + c]; pair = c % 2 === (chanceCase ? 0 : 1) ? ['1/2', '1'] : ['1', '1/2']; }
      else { c = 2 * c + h % 3; e = EGGS[c % 6]; pair = PAIRS[(c + Math.floor(c / 6) + (chanceCase ? 0 : 5)) % 12]; }
      var R = e[0], g = e[1], G = OF[g], A = OF[pair[0]], B = OF[pair[1]], one = runs(R, G, A, 3), two = runs(R, G, B, 3), L = one[2][2], M = two[2][2];
      var WHERE = 'where does the way begin this time?', FAR = 'that is the number towards which it goes. How much of the way does it go?', FIRST = 'that is the value of the first robot.';
      function at(k, m) { return 'Run ' + k + ', move ' + m + ': '; }
      function last(k) {                                                                     // move 3 after run k
        var old = k > 1 ? two[k - 2][2] : 0, a = two[k - 1][2], s = at(k, 3);
        return box('run ' + k + ', move 3', a, [B < 1 ? [R, s + FAR] : null, [one[k - 1][2], s + FIRST], k > 1 ? [B * R, s + WHERE] : null, k > 1 ? [old, s + 'it is paid in this run too. What does that do to the value?'] : null, [0, s + 'this move has just brought points.'],
          [old + (1 - B) * (R - old), s + 'how much of the way does it go, and how much is left?'], [R * G, s + 'what has this move itself brought?'], [old + B * R, s + 'does the value go past the points that the move brings?']]);
      }
      function before(k, m) {                                                                // move m after run k: it looks at the next move, as that was before this run
        var i = m - 1, old = two[k - 2][i], nxt = two[k - 2][m], a = two[k - 1][i], s = at(k, m), go = function (aim) { return old + B * (aim - old); };
        return box('run ' + k + ', move ' + m, a, [[0, s + 'this move itself brings no points. What does the robot look at instead?'], B < 1 ? [G * nxt, s + FAR] : null, [one[k - 1][i], s + FIRST], [go(G * two[k - 1][m]), s + 'what was move ' + (m + 1) + ' worth before this run came to it?'], [go(nxt), s + 'does all of the next value count?'],
          old ? [B * G * nxt, s + WHERE] : null, [go(R), s + 'it is not paid itself. What does the robot look at instead?'], [old, s + 'the next move is worth something by now. What does that do here?'], [nxt, s + 'that is the next move. What becomes of it here?'], [G * two[k - 1][m], s + 'what was move ' + (m + 1) + ' worth before this run came to it?']]);
      }
      function bad(label, v, rate, other) { return box(label, v * (1 - rate), [[0, capital(label) + ': does it go the whole way to 0?'], [v, capital(label) + ': this run has brought 0 points. Does the value stay?'], [v * rate, capital(label) + ': is that what it loses, or what is left?'], [other, capital(label) + ': that belongs to the other robot.'], [v + rate * (R - v), capital(label) + ': in this run the move brings 0 points.']]); }
      // after very many good runs both robots have the same value, whatever their learning rate: the points themselves
      var S = R, now = until(function () { var x = 20 * r.int(1, 11); return Math.abs(x - S) >= 40 ? x : null; }), slow = A < B ? 0 : 1, WHO = ['the first robot', 'the second robot'], right = WHO[chanceCase ? slow : 1 - slow], wrong = WHO[chanceCase ? 1 - slow : slow];
      function after(aim) { return [A, B].map(function (x) { return nf(tidy(S + x * (aim - S))); }); }
      var end = after(chanceCase ? 0 : now), rates = ' (learning rate ' + pair[0] + ')', rates2 = ' (learning rate ' + pair[1] + ')';
      var third = chanceCase
        ? part('After very many good runs move 3 is worth **' + S + '** for both robots. Then one egg is bad, by chance: 0 points. For which robot does move 3 stay closer to ' + S + '?', [[pick('closer to ' + S, WHO, right, [[wrong, 'How much of the way to 0 does this robot go after a single bad egg?']])]], { why: 'The first robot' + rates + ' comes to ' + end[0] + ', the second one' + rates2 + ' to ' + end[1] + '. A small learning rate forgets less after bad luck.' })
        : part('After very many good runs move 3 is worth **' + S + '** for both robots. From then on a good egg brings **' + now + '** points, and it stays like that. For which robot is move 3 closer to ' + now + ' after the next run?', [[pick('closer to ' + now, WHO, right, [[wrong, 'How much of the way to ' + now + ' does this robot go in one run?']])]], { why: 'The first robot' + rates + ' comes to ' + end[0] + ', the second one' + rates2 + ' to ' + end[1] + '. When something really changes, a large learning rate follows sooner.' });
      return {
        spec: { pays: R, later: g, rates: pair, then: chanceCase ? 'one bad egg' : now },
        stem: [
          P('A robot learns to crack eggs over a bowl. Every run has the same three moves: lift the egg, hit it on the edge, pull the shell apart. Only move 3 brings points: **' + R + '** if no shell falls into the bowl, and 0 if some does.'),
          P('At first every move is worth 0. After a move the robot looks at what it has brought: move 3 its points, and each other move **' + g + '** of what the next move is worth so far. Then the old value goes towards this number. The learning rate says how much of the way: with 1/2 it goes half of the way.'),
          P('The first robot has a learning rate of **' + pair[0] + '**. Three good runs:'),
          TABLE(['after', 'move 1', 'move 2', 'move 3'], one.map(function (v, k) { return ['run ' + (k + 1)].concat(v.map(nf)); }))
        ],
        parts: [
          part('A second robot has a learning rate of **' + pair[1] + '**. It starts at 0 and has three good runs too. What are its moves worth?', [[last(1)], [before(2, 2), last(2)], [before(3, 1), before(3, 2), last(3)]], {
            rule: 'One mark for each run.',
            show: [TABLE(['after', 'move 1', 'move 2', 'move 3'], two.map(function (v, k) { return ['run ' + (k + 1)].concat(v.map(nf)); }))]
          }),
          part('In run 4 of both robots a piece of shell falls into the bowl. What is move 3 worth after that?', [[bad('first robot', L, A, M * (1 - B)), bad('second robot', M, B, L * (1 - A))]], { why: 'The value goes ' + [L, M].map(function (v, i) { return (pair[i] === '1' ? 'the whole way' : pair[i] + ' of the way') + ' from ' + nf(v) + ' to 0'; }).join(' for the first robot, and ') + ' for the second.' }),
          third
        ]
      };
    }
  });

  // ---------- question 2: the same moves once more, and how far the news has come ----------
  // [points, how much of the next value counts, the runs before]: with a learning rate of 1/2 these give short numbers
  var LACES = [[64, '1/2', 3], [64, '1/2', 4], [64, '1/2', 5], [64, '1/2', 2], [128, '1/2', 3], [128, '1/2', 4], [128, '1/2', 5], [80, '1/2', 2], [80, '1/2', 3], [96, '1/2', 4], [160, '1/2', 3], [160, '1/2', 4], [32, '1/2', 3], [64, '3/4', 2], [64, '3/4', 3], [128, '3/4', 3], [128, '3/4', 4], [256, '3/4', 4], [64, '1/4', 3], [128, '1/4', 3], [256, '1/4', 4], [80, '4/5', 2], [80, '4/5', 3], [200, '4/5', 3], [200, '4/5', 2], [160, '4/5', 3], [160, '4/5', 4], [400, '4/5', 4], [160, '9/10', 2], [80, '9/10', 2]];
  kind('A4.3.6', {
    id: 'run', q: 2, land: 1, form: 'Trace', tag: 'one run more', keeps: 'a learning rate of 1/2, and points only for the last move', list: range(0, 60),
    make: function (r, item) {
      var c = LACES[item % 30], R = c[0], g = c[1], G = OF[g], k = c[2], fails = (item + Math.floor(item / 30)) % 3 === 2, n = r.int(Math.max(6, k + 2), 12), ask = Math.floor(item / 2) % 3;
      var old = runs(R, G, 0.5, k)[k - 1], pays = fails ? 0 : R, now = run(old, pays, G, 0.5), names = [n - 2, n - 1, n].map(function (m) { return 'move ' + m; });
      function one(i) {
        var s = capital(names[i]) + ': ', aim = i === 2 ? pays : G * old[i + 1], go = function (x) { return old[i] + 0.5 * (x - old[i]); }, w = [];
        if (i === 2) w = [[fails ? go(R) : go(0), s + 'what has this move brought in this run?'], [R, s + 'the value goes only half of the way.'], [0, s + (fails ? 'the value goes only half of the way.' : 'what has this move brought in this run?')], [old[2], s + 'one run more has changed it. Which way does it go?'], [0.5 * R, s + 'where does the way begin this time?'], [old[2] + 0.5 * R, s + 'the value goes towards the points, and not past them.']];
        else w = [[aim, s + 'that is the number towards which it goes. How much of the way does it go?'], [0.5 * aim, s + 'where does the way begin this time?'], [go(G * now[i + 1]), s + 'what was ' + names[i + 1] + ' worth before this run came to it?'], [go(old[i + 1]), s + 'does all of the next value count?'], [go(pays), s + 'this move itself brings no points. What does the hand look at instead?'], [go(0), s + 'it brings no points itself, and still it is worth something. What does the hand look at?'],
          [old[i], s + 'the next move has a value too. What does that do here?'], [0, s + 'this move itself brings no points. What does the hand look at instead?'], [old[i] + 0.5 * aim, s + 'is the whole number added, or only a part of the difference?'], [old[i] + aim, s + 'is the whole number added, or only a part of the difference?']];
        return box(names[i], now[i], w);
      }
      var later = until(function () { var x = r.int(2, n - 2); return x === k ? null : x; }), second;
      if (ask === 0) second = part('After which run is the very first move worth more than 0?', [[num('after run', n, [[1, 'Which moves have a value above 0 after one run?'], [n - 1, 'After run 1 only the last move has a value. Go on from there.'], [n + 1, 'After run 1 only the last move has a value. Go on from there.'], [k, 'The table shows the last three moves. How many moves come before them?'], [k + 1, 'The table shows the last three moves. How many moves come before them?'], [3, 'How many moves does a run have?']])]], { why: 'In every run the news goes one move back. After run 1 it has reached move ' + n + ', after run 2 move ' + (n - 1) + ', and after run ' + n + ' move 1.' });
      else if (ask === 1) second = part('How many of the ' + n + ' moves are still worth 0 after run ' + later + '?', [[num('moves', n - later, [[later, 'Those are the moves with a value. How many have none?'], [n - later + 1, 'After run 1 only the last move has a value. Go on from there.'], [n - later - 1, 'After run 1 only the last move has a value. Go on from there.'], [n - 1, 'In how many runs has the news gone back?'], [0, 'Do all moves get a value at once?']])]], { why: 'In every run the news goes one move back, so after run ' + later + ' the last ' + later + ' moves have a value.' });
      else second = part('After run ' + later + ', which is the first of the ' + n + ' moves that is worth more than 0?', [[num('move', n - later + 1, [[n - later, 'After run 1 it is the last move. Go on from there.'], [n - later + 2, 'After run 1 it is the last move. Go on from there.'], [later, 'From which end does the news come?'], [1, 'Do all moves get a value at once?'], [n, 'That was so after run 1. How far has the news come since then?']])]], { why: 'In every run the news goes one move back. After run 1 it has reached move ' + n + ', and after run ' + later + ' move ' + (n - later + 1) + '.' });
      return {
        spec: { pays: R, later: g, runs: k, moves: n, fails: fails, ask: ['first', 'zero', 'from'][ask], after: ask ? later : null },
        stem: [
          P('A robot hand learns to tie a shoelace. Every run has the same **' + n + ' moves** in the same order. Only the last one brings points: **' + R + '** if the bow holds, and 0 if it comes undone.'),
          P('At first every move is worth 0. After a move the hand looks at what it has brought: the last move its points, and each other move **' + g + '** of what the next move is worth so far. Then the old value goes **half of the way** towards this number.'),
          TABLE(['after'].concat(names), [['run ' + k].concat(old.map(nf))], 'The last three moves')
        ],
        parts: [
          part((fails ? 'In run ' + (k + 1) + ' the bow comes undone.' : 'In run ' + (k + 1) + ' the bow holds again.') + ' What are these three moves worth after it?', [[one(0)], [one(1)], [one(2)]], {
            show: [TABLE(['move', 'goes from', 'half of the way to'], names.map(function (m, i) { return [m, nf(old[i]), i === 2 ? nf(pays) : g + ' of ' + nf(old[i + 1]) + ' = ' + nf(tidy(G * old[i + 1]))]; }))]
          }),
          second
        ]
      };
    }
  });

  // ---------- question 3: a tray with numbers, and the arrows that they make ----------
  var WAY = { N: [-1, 0], E: [0, 1], S: [1, 0], W: [0, -1] }, TO = { N: 'up', E: 'right', S: 'down', W: 'left' }, TURNS = ['up', 'right', 'down', 'left'], THE_BOOKS = '.....|.o#o.|S.#.G';
  // [points for the last step, how much of the next number counts]: up to nine steps these numbers can be worked out one from the other
  var SCALES = [[100, '4/5'], [256, '1/2'], [100, '9/10']];
  function cells(T, f) { T.forEach(function (row, i) { row.forEach(function (v, j) { f(v, i, j); }); }); }
  function steps(T) {                                                                       // how many steps each square is away from the goal
    var d = T.map(function (row) { return row.map(function () { return null; }); }), line = [];
    cells(T, function (v, i, j) { if (v === 'G') { d[i][j] = 0; line.push([i, j]); } });
    while (line.length) beside(T, line.shift()).forEach(function (q) { var p = q.from, to = q.at; if (q.free && d[to[0]][to[1]] === null) { d[to[0]][to[1]] = d[p[0]][p[1]] + 1; line.push(to); } });
    return d;
  }
  function beside(T, at) {                                                                  // the four neighbours of a square
    return 'NESW'.split('').map(function (k) { var i = at[0] + WAY[k][0], j = at[1] + WAY[k][1], v = T[i] && T[i][j]; return { from: at, way: k, at: [i, j], on: v || null, free: !!v && v !== '#' && v !== 'o' }; });
  }
  function bestWays(T, d, at) { return beside(T, at).filter(function (q) { return q.free && d[q.at[0]][q.at[1]] === d[at[0]][at[1]] - 1; }).map(function (q) { return q.way; }); }
  kind('A4.3.6', {
    id: 'arrows', q: 3, land: 1, form: 'Translate', tag: 'from numbers to arrows', keeps: 'a tray with walls and holes', list: range(0, 60),
    make: function (r, item) {
      var size = [[3, 5], [4, 4], [4, 5]][item % 3], scale = SCALES[Math.floor(item / 3) % 3], R = scale[0], g = scale[1], changes = item % 4 !== 3;
      function worth(d) { return Math.round(R * Math.pow(OF[g], d - 1) + 1e-9); }
      var t = until(function () {
        var T = range(0, size[0]).map(function () { return range(0, size[1]).map(function () { return '.'; }); }), spots = [];
        cells(T, function (v, i, j) { spots.push([i, j]); });
        spots = r.shuffle(spots);
        ['S', 'G', 'o', 'o', '#', '#'].concat(size[0] * size[1] > 16 ? ['#'] : []).forEach(function (v, k) { T[spots[k][0]][spots[k][1]] = v; });
        var d = steps(T), S = spots[0], G = spots[1], single = [], away = [], near = [], ok = true, top = 0;
        if (T.map(function (row) { return row.join(''); }).join('|') === THE_BOOKS) return null;
        cells(T, function (v, i, j) {
          if (v === '#' || v === 'o' || v === 'G') return;
          if (d[i][j] === null) { ok = false; return; }
          top = Math.max(top, d[i][j]); if (d[i][j] < 3) near.push([i, j]);
          var b = bestWays(T, d, [i, j]), q;
          if (b.length !== 1) return;
          single.push([i, j]); q = [i + WAY[b[0]][0], j + WAY[b[0]][1]];
          if (Math.abs(q[0] - G[0]) + Math.abs(q[1] - G[1]) > Math.abs(i - G[0]) + Math.abs(j - G[1])) away.push([i, j]);
        });
        if (!ok || top > 9 || d[S[0]][S[1]] < 5 || !away.length || single.length < 7) return null;
        var one = near.filter(function (q) { return d[q[0]][q[1]] === 1; }), two = near.filter(function (q) { return d[q[0]][q[1]] === 2; });
        if (one.length !== 1 || two.length !== 1 || T[one[0][0]][one[0][1]] === 'S' || T[two[0][0]][two[0][1]] === 'S') return null;
        // what becomes of the start when a wall goes or a hole gets a lid
        var gone = spots.slice(2, size[0] * size[1] > 16 ? 7 : 6).map(function (q) { var U = T.map(function (row) { return row.slice(); }); U[q[0]][q[1]] = '.'; return { at: q, on: T[q[0]][q[1]], d: steps(U)[S[0]][S[1]] }; }).filter(function (x) { return (x.d < d[S[0]][S[1]]) === changes; });
        if (!gone.length) return null;
        var same = function (a, b) { return a[0] === b[0] && a[1] === b[1]; }, hidden = [one[0], two[0]];
        var far = single.filter(function (q) { return d[q[0]][q[1]] >= 4 && !same(q, S); });
        if (!far.length) return null;
        hidden.push(r.pick(far));
        var turn = r.pick(away), rest = r.shuffle(single.filter(function (q) { return !same(q, turn) && !same(q, one[0]); })), chosen = [turn];
        rest.forEach(function (q) { if (chosen.length < 4 && !chosen.some(function (c) { return bestWays(T, d, c)[0] === bestWays(T, d, q)[0]; })) chosen.push(q); });
        rest.forEach(function (q) { if (chosen.length < 4 && !chosen.some(function (c) { return same(c, q); })) chosen.push(q); });
        if (chosen.length < 4) return null;
        chosen.sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
        return { T: T, d: d, S: S, G: G, hidden: hidden, chosen: chosen, gone: r.pick(gone) };
      });
      var T = t.T, d = t.d, rows = T.map(function (row) { return row.join(''); }), dS = d[t.S[0]][t.S[1]], air = Math.abs(t.S[0] - t.G[0]) + Math.abs(t.S[1] - t.G[1]);
      function name(q) { return 'row ' + (q[0] + 1) + ', column ' + (q[1] + 1); }
      function D(q) { return d[q[0]][q[1]]; }
      var values = T.map(function (row, i) { return row.map(function (v, j) { return d[i][j] ? worth(d[i][j]) : null; }); });
      var open = values.map(function (row, i) { return row.map(function (v, j) { return t.hidden.some(function (q) { return q[0] === i && q[1] === j; }) ? null : v; }); });
      var arrows = T.map(function (row, i) { return row.map(function (v, j) { if (!d[i][j]) return null; var b = bestWays(T, d, [i, j]); return b.length === 1 ? b[0] : null; }); });
      var twoWays = T.some(function (row, i) { return row.some(function (v, j) { return d[i][j] && bestWays(T, d, [i, j]).length > 1; }); });
      function missing(q) {
        var s = capital(name(q)) + ': ', n = D(q), wrong = [];
        if (n === 1) wrong = [[worth(2), s + 'one step from here leads to the leaf. What does it bring?'], [0, s + 'what does the step to the leaf bring?']];
        else {
          beside(T, q).forEach(function (b) { if (b.free && b.on !== 'G') { var v = D(b.at); if (v > n) wrong.push([worth(v + 1), s + 'which number beside it is the largest?']); } });
          wrong.push([worth(n - 1), s + 'that is the number beside it. What becomes of it here?'], [worth(n + 1), s + 'which number beside it is the largest?'], [worth(1), s + 'does the next step already lead to the leaf?']);
        }
        return num(name(q), worth(n), wrong);
      }
      function arrow(q) {
        var s = capital(name(q)) + ': ', right = bestWays(T, d, q)[0];
        return pick(name(q), TURNS, TO[right], beside(T, q).filter(function (b) { return b.way !== right; }).map(function (b) {
          var closer = b.on && Math.abs(b.at[0] - t.G[0]) + Math.abs(b.at[1] - t.G[1]) < Math.abs(q[0] - t.G[0]) + Math.abs(q[1] - t.G[1]);
          return [TO[b.way], s + (!b.on ? 'there the tray ends.' : b.on === '#' ? 'there is a wall. Look at the numbers.' : b.on === 'o' ? 'there is a hole.' : closer ? 'that is nearer to the goal. Is the number there the largest, too?' : 'is the number there the largest?')];
        }));
      }
      var what = t.gone.on === '#' ? 'The wall in ' + name(t.gone.at) + ' is taken away' : 'The hole in ' + name(t.gone.at) + ' gets a lid', d2 = t.gone.d, short2 = range(0, d2).map(function (i) { return nf(worth(i + 1)); });
      return {
        spec: { rows: rows, pays: R, later: g, hidden: t.hidden.map(function (q) { return [q[0] + 1, q[1] + 1]; }), arrows: t.chosen.map(function (q) { return [q[0] + 1, q[1] + 1]; }), gone: [t.gone.at[0] + 1, t.gone.at[1] + 1] },
        stem: [
          P('A toy tortoise learns its way through a tray. Striped squares are walls, and dark circles are holes. It starts at the small ring, and at the goal there is a leaf of lettuce. One step leads up, right, down or left.'),
          P('After very many runs each square shows what its best step is worth: **' + R + '** for the step to the leaf, and for any other step **' + g + '** of the number in the square to which it leads' + (g === '1/2' ? '.' : ', rounded to a whole number.')),
          { t: 'nn', items: [{ p: 'tray', rows: rows, values: open, ask: t.hidden.map(function (q) { return 'r' + (q[0] + 1) + 'c' + (q[1] + 1); }), index: true }] }
        ],
        parts: [
          part('Which numbers are missing? Begin near the leaf.', [[missing(t.hidden[0]), missing(t.hidden[1])], [missing(t.hidden[2])]], { rule: 'One mark for the two squares near the leaf, one for the third square.' }),
          part('In each square the best step leads to the largest number beside it. Which way is that?', [[arrow(t.chosen[0]), arrow(t.chosen[1])], [arrow(t.chosen[2]), arrow(t.chosen[3])]], {
            rule: 'One mark for the first two squares, one for the other two.',
            show: [{ t: 'nn', items: [{ p: 'tray', rows: rows, values: values, arrows: arrows, index: true }] }],
            why: 'All the arrows together are the policy of the tortoise.' + (twoWays ? ' A square with two equally good steps has no arrow here.' : '')
          }),
          part('How many steps does the tortoise need from the start to the leaf?', [[num('steps', dS, [air !== dS ? [air, 'Is that way free? Follow the largest numbers.'] : null, [dS - 1, 'Does the step to the leaf count too?'], [dS + 1, 'Count the steps, and not the squares.']])]], { why: 'In the start square stands ' + nf(worth(dS)) + '. Each step leads to a larger number.' }),
          part(what + ', and the tortoise learns again. Which number stands in the start square then?', [[num('at the start', worth(d2), [[worth(dS), 'Is there a shorter way now?'], [worth(Math.max(1, d2 - 1)), 'Count the steps of the new way again, with the step to the leaf.'], [worth(d2 + 1), 'Count the steps of the new way again.'], air < d2 ? [worth(air), 'Is that way free? Look for walls and holes.'] : null])]], {
            why: d2 < dS ? 'Now ' + d2 + ' steps are enough. From the leaf back to the start: ' + short2.join(', ') + '.' : 'No shorter way opens, so the number stays as it is.'
          })
        ]
      };
    }
  });

  // ---------- question 4: two ways, a point off for every metre, and a fine ----------
  kind('A4.3.6', {
    id: 'cost', q: 4, land: 2, form: 'Zhng it', tag: 'every step costs a point', keeps: 'two ways to the same place, and a fine', list: range(0, 60),
    make: function (r, item) {
      var enough = item % 5 === 1 || item % 5 === 3, ask = Math.floor(item / 2) % 3;
      var it = until(function () {
        var across = r.int(11, 28), round = across + r.int(7, 24), fine = enough ? round - across + r.int(1, 9) : r.int(2, round - across - 1), pays = 10 * r.int(6, 12);
        return pays - across - fine < 5 || pays - round < 5 ? null : { across: across, round: round, fine: fine, pays: pays };
      });
      var R = it.pays, n = it.round, m = it.across, f = it.fine, a = R - n, b = R - m - f, gap = n - m, WAYS = ['round the court', 'across the court'], best = WAYS[a > b ? 0 : 1], other = WAYS[a > b ? 1 : 0], third, more, n2, m2;
      if (ask === 0) {
        more = r.pick([2, 3]);
        third = part('The robot is to hurry, so every metre now costs **' + more + ' points**. What is the smallest fine now, in whole points, with which the way round brings more?', [[num('points', more * gap + 1, [[gap + 1, 'What does each metre cost now?'], [more * gap, 'With this fine both ways bring the same.'], [more * (gap + 1), 'Work out first how many points the way round costs more.'], [more * gap - 1, 'With this fine the way across still brings more.'], [more * n + 1, 'Going across costs points for its metres, too.']])]], { why: 'The way round is ' + gap + ' m longer and costs ' + more + ' × ' + gap + ' = ' + more * gap + ' points more.' });
      } else if (ask === 1) {
        more = R + 10 * r.int(5, 12);
        third = part('Somebody raises the points for arriving from ' + R + ' to **' + more + '**. A metre costs 1 point as before. What is the smallest fine now, in whole points, with which the way round brings more?', [[num('points', gap + 1, [[gap + 1 + more - R, 'Which of the two ways gets the new points?'], [more - n + 1, 'Compare the two ways. What does each of them bring without a fine?'], [gap, 'With this fine both ways bring the same.'], [more - R + 1, 'Which of the two ways gets the new points?'], [more - R, 'Which of the two ways gets the new points?'], [gap - 1, 'With this fine the way across still brings more.']])]], { why: 'Both ways bring ' + (more - R) + ' points more, so nothing changes between them.' });
      } else {
        m2 = 2 * m + r.int(2, 6); n2 = m2 + r.int(9, 31);
        third = part('On another day two courts lie side by side. Round both it is **' + n2 + ' m**, straight across both **' + m2 + ' m**, and the fine is due for each court. A metre costs 1 point. What is the smallest fine for one court now, in whole points, with which the way round brings more?', [[num('points', Math.floor((n2 - m2) / 2) + 1, [[n2 - m2 + 1, 'How often does the robot pay this fine on its way?'], [n2 - m2, 'How often does the robot pay this fine on its way?'], [gap + 1, 'Work with the metres of this day.'], [Math.floor((n2 - m2) / 2), 'Two fines of this size: does the way round bring more then?'], [Math.floor((n2 - m2) / 2) + 2, 'Would a smaller one do?']])]], { why: 'Round both courts it is ' + (n2 - m2) + ' m more. Two fines of ' + (Math.floor((n2 - m2) / 2) + 1) + ' are ' + 2 * (Math.floor((n2 - m2) / 2) + 1) + ' points, and two fines of ' + Math.floor((n2 - m2) / 2) + ' are only ' + 2 * Math.floor((n2 - m2) / 2) + '.' });
      }
      return {
        spec: { pays: R, round: n, across: m, fine: f, then: ask === 0 ? { metre: more } : ask === 1 ? { pays: more } : { round: n2, across: m2, courts: 2 } },
        stem: [
          P('A robot brings tennis balls back to the players, who are at the other side of a court. People are playing there, so the robot is to go round the court. It learns from points:'),
          TABLE(['what happens', 'points'], [['it arrives with the balls', String(R)], ['each metre', '−1'], ['it runs across the court', '−' + f]]),
          P('Round the court it is **' + n + ' m**, straight across it is **' + m + ' m**.')
        ],
        parts: [
          part('How many points does a run bring?', [
            [num('round the court', a, [[R, 'Round: what do the metres cost?'], [a - f, 'Round: is the fine due here?'], [R + n, 'Round: do the metres bring points, or cost them?'], [b, 'Round: that is the other way.'], [R - m, 'Round: how long is this way?']])],
            [num('across the court', b, [[R - m, 'Across: what else does this way cost?'], [R - f, 'Across: what do the metres cost?'], [R - n - f, 'Across: how long is this way?'], [a, 'Across: that is the other way.'], [R - m + f, 'Across: does the fine bring points, or cost them?']])]]),
          part('Which way does the robot take after many runs, and by how many points is this way better?', [[pick('it goes', WAYS, best, [[other, best === WAYS[1] ? 'People want it to go there. What do the points say?' : 'That way is shorter. Is it better, too, with the fine?']]), num('better by', Math.abs(a - b), [[gap, 'The metres are not all that it pays for.'], [f, 'The fine is not all that it pays for.'], [a + b, 'How far are the two numbers apart?'], [a > b ? a : b, 'How far are the two numbers apart?']])]], {
            why: a > b ? nf(a) + ' is more than ' + nf(b) + '. This fine is large enough.' : nf(b) + ' is more than ' + nf(a) + '. The robot looks for the most points, and nothing else tells it what the players want.'
          }),
          part('What is the smallest fine, in whole points, with which the way round brings more?', [[num('points', gap + 1, [[gap, 'With this fine both ways bring the same.'], [f + 1, a > b ? 'Would a smaller fine do, too?' : 'Work it out once more: what does the way across bring then?'], [f, a > b ? 'Would a smaller fine do, too?' : 'With this fine, which way did it take?'], [gap - 1, 'With this fine the way across still brings more.'], [gap + 2, 'Would a smaller fine do, too?'], [n + 1, 'Going across costs points for its metres, too.']])]], { why: 'The way round is ' + n + ' − ' + m + ' = ' + gap + ' m longer. With a fine of ' + gap + ' both ways bring the same.' }),
          third
        ]
      };
    }
  });

  // ---------- question 6: always the best so far, or two days to try another kind ----------
  var MUSIC = ['jazz', 'harp', 'rock', 'waltz', 'choir', 'flute', 'march', 'blues'];
  function mean(a) { return total(a) / a.length; }
  function topOf(heard) {                                                                   // the kind with the highest mean. null if two are level
    var m = heard.map(mean), top = Math.max.apply(null, m), at = range(0, 3).filter(function (i) { return m[i] === top; });
    return at.length === 1 ? at[0] : null;
  }
  // ten days: on a day in tries this kind is played, on any other day the best so far. Gives the kind of each day, or null if two are ever level
  function tenDays(table, tries) {
    var heard = [[], [], []], played = [];
    for (var day = 0; day < 10; day++) {
      var k = tries[day] != null ? tries[day] : topOf(heard);
      if (k === null) return null;
      played.push(k); heard[k].push(table[day][k]);
      if (day >= 2 && topOf(heard) === null) return null;
    }
    return { played: played, brings: total(played.map(function (k, d) { return table[d][k]; })) };
  }
  function until5(table, played, n) { return range(0, 3).map(function (k) { return range(0, n).filter(function (d) { return played[d] === k; }).map(function (d) { return table[d][k]; }); }); }   // what the program has seen of each kind after n days
  kind('A4.3.6', {
    id: 'tries', q: 6, land: 2, form: 'Compare', tag: 'two more tries', keeps: 'three kinds and ten days', list: range(0, 60),
    make: function (r, item) {
      var turns = item % 2 === 0, lucky = item % 3 === 1, late = item % 4 === 3 && lucky, names = r.sample(MUSIC, 3);
      var it = until(function () {
        var level = [r.int(1, 7), r.int(1, 7), r.int(1, 7)], table = range(0, 10).map(function () { return level.map(function (l) { return Math.max(0, Math.min(9, l + r.int(-3, 3))); }); });
        var one = tenDays(table, { 0: 0, 1: 1, 2: 2 });
        if (!one) return null;
        var A = one.played[3];
        if (one.played.slice(3).some(function (k) { return k !== A; })) return null;
        var left = others([0, 1, 2], A), B = r.pick(left), C = left[0] === B ? left[1] : left[0];
        var two = tenDays(table, { 0: 0, 1: 1, 2: 2, 4: B, 7: C });
        if (!two) return null;
        var p = two.played, X = p[5], d = table[7][C] - table[7][X];
        if (p[3] !== A || p[6] !== X || X === C || (X === B) !== turns || d === 0 || (d > 0) !== lucky || Math.abs(d) > 7 || one.brings === two.brings) return null;
        if (late && p[8] !== C) return null;
        return { table: table, one: one, two: two, A: A, B: B, C: C, X: X, d: d };
      });
      var t = it.table, seen5 = until5(t, it.two.played, 5), seen8 = until5(t, it.two.played, 8), means = seen5.map(mean), meanC = mean(seen8[it.C]), N = function (k) { return names[k]; }, column = function (k, from) { return total(t.slice(from).map(function (row) { return row[k]; })); };
      function choose(label, right, hint) { return pick(label, names, N(right), others([0, 1, 2], right).map(function (k) { return [N(k), hint]; })); }
      function meanBox(k) {
        var s = capital(N(k)) + ': ', got = seen5[k], all = t.slice(0, 5).map(function (row) { return row[k]; });
        return box(N(k), means[k], [[total(got), s + 'that is the sum. What is the mean?'], [mean(all), s + 'on which days has way 2 played it?'], [got[0], s + 'on which days has way 2 played it?'], [got[got.length - 1], s + 'on which days has way 2 played it?'], [total(all), s + 'on which days has way 2 played it?']]);
      }
      var X = it.X, C = it.C, D9 = it.two.played[8], fewer = it.d < 0, first3 = t[0][0] + t[1][1] + t[2][2];
      return {
        spec: { kinds: names, table: t, tries: { 5: N(it.B), 8: N(C) } },
        stem: [
          P('Cows are milked while music plays. Each day a program chooses one of three kinds, and its points are the litres of milk above the usual amount. The table shows what each kind would bring on each day, but the program sees only the number of the kind that it plays.'),
          TABLE(['day'].concat(names), t.map(function (row, d) { return [String(d + 1)].concat(row.map(String)); })),
          P('**Way 1:** on days 1 to 3 each kind once, from left to right, and after that always the kind with the highest mean so far.'),
          P('**Way 2** does the same, but uses two days to try another kind: day 5 for ' + N(it.B) + ' and day 8 for ' + N(C) + '.')
        ],
        parts: [
          part('Way 1. Which kind does the program play on day 4? This kind keeps the highest mean to the end. How many litres do all ten days bring?', [
            [choose('on day 4', it.A, 'Day 4: what did each kind bring on its one day?')],
            [num('litres in all', it.one.brings, [[column(it.A, 3), 'Do the first three days count, too?'], [column(it.A, 0), 'In all: what does it play on days 1 to 3?'], [it.two.brings, 'In all: that is way 2.'], [column(it.A, 4) + first3, 'In all: with which day does it begin to play ' + N(it.A) + ' again?'], [7 * t[it.A][it.A] + first3, 'In all: every day brings its own number.']])]
          ], { why: 'Days 1 to 3 bring ' + [0, 1, 2].map(function (k) { return t[k][k]; }).join(' + ') + ' = ' + first3 + ', and days 4 to 10 with ' + N(it.A) + ' bring ' + column(it.A, 3) + '.' }),
          part('Way 2. What are the means after day 5, and which kind does the program play on day 6?', [[meanBox(0), meanBox(1), meanBox(2)], [choose('on day 6', X, 'Day 6: compare the three means.')]], {
            rule: 'One mark for the three means, one for the kind.',
            why: seen5.map(function (got, k) { return capital(N(k)) + ': ' + (got.length > 1 ? '(' + got.join(' + ') + ') ÷ ' + got.length + ' = ' + nf(means[k]) : got[0] + ', from one day'); }).join('. ') + '.'
          }),
          part('Way 2 plays ' + N(C) + ' on day 8. Does this bring more or fewer litres than the kind that has been best so far would bring on this day, and by how many? What is the mean of ' + N(C) + ' after that, and which kind comes on day 9?', [
            [pick('on day 8', ['more', 'fewer'], fewer ? 'fewer' : 'more', [[fewer ? 'more' : 'fewer', 'Day 8: compare two numbers in the row of this day.']]), num('litres', Math.abs(it.d), [[t[7][C], 'Litres: how far are the two numbers of this day apart?'], [t[7][X], 'Litres: how far are the two numbers of this day apart?'], [t[7][C] + t[7][X], 'Litres: how far are the two numbers of this day apart?']])],
            [box('mean of ' + N(C), meanC, [[total(seen8[C]), 'Mean: that is the sum.'], [t[7][C], 'Mean: has the program played it only on this day?'], [t[C][C], 'Mean: what has day 8 added?'], [mean(t.slice(0, 8).map(function (row) { return row[C]; })), 'Mean: on which days has way 2 played it?']]), choose('on day 9', D9, 'Day 9: which mean is the highest now?')]
          ], { rule: 'One mark for the first two answers, one for the other two.', why: capital(N(X)) + ' has a mean of ' + nf(mean(seen8[X])) + ' by then. In ten days way 1 brings ' + it.one.brings + ' litres, and way 2 brings ' + it.two.brings + '. ' + (it.two.brings > it.one.brings ? 'This time the tries have paid for themselves.' : 'This time the tries have cost more than they brought. Before it has tried, the program cannot know this.') })
        ]
      };
    }
  });

  // ---------- question 7: six words in another job, trying against using, and the points of a run ----------
  var SIX = ['agent', 'environment', 'state', 'action', 'reward', 'policy'];
  // say: the job. Then a line for the agent, the environment, the state, the action and one case of the policy. plus and minus: what is paid, [points to draw from, for
  // what]. run: one run in words, n of the one and m of the other, from these ranges. ways: another way, and the way that has brought the most so far
  var JOBS = [
    { say: 'A small robot on skis learns to get down a slalom.', agent: 'the program that moves its knees', world: 'the slope, the snow and the gates', state: 'how fast it goes, and on which side the next gate stands', act: 'lean to the left, lean to the right, or brake', rule: 'next gate on the left: lean to the left', plus: [[4, 5, 6], 'for each gate'], minus: [[1, 2], 'for each second'], n: [14, 24], m: [18, 26], run: function (n, m) { return 'It goes through ' + n + ' gates in ' + m + ' seconds.'; }, ways: ['brakes before each gate', 'leans early'] },
    { say: 'A robot learns to ride a unicycle.', agent: 'the program that turns its pedals', world: 'the unicycle, the road and the wind', state: 'how far it leans, and how fast it rolls', act: 'pedal forwards or backwards, faster or more slowly', rule: 'it leans forwards: pedal faster', plus: [[2, 3], 'for each metre'], minus: [[10, 15], 'for each fall'], n: [31, 58], m: [1, 4], run: function (n, m) { return 'It rides ' + n + ' metres and falls ' + times(m) + '.'; }, ways: ['starts with a push from the wall', 'starts slowly'] },
    { say: 'A robot learns to keep a hoop turning round its hips.', agent: 'the program that moves its hips', world: 'the hoop, the floor and the air', state: 'how high the hoop is, and how fast it turns', act: 'push the hips to the front, to the back or to a side', rule: 'the hoop is low and slow: push to the front', plus: [[1, 2], 'for each turn of the hoop'], minus: [[5, 10], 'for each time that the hoop falls down'], n: [41, 78], m: [1, 4], run: function (n, m) { return 'The hoop turns ' + n + ' times and falls down ' + times(m) + '.'; }, ways: ['pushes to a side', 'pushes to the front'] },
    { say: 'A robot learns to roll golf balls into a hole.', agent: 'the program that swings the club', world: 'the grass, the ball, the hole and the wind', state: 'how far away the hole is, and how the ground slopes', act: 'hit harder or more softly, more to the left or more to the right', rule: 'the hole is far away and higher up: hit harder', plus: [[10, 12, 15], 'for each ball in the hole'], minus: [[1, 2], 'for each stroke'], n: [4, 9], m: [13, 19], run: function (n, m) { return 'It gets ' + n + ' balls into the hole with ' + m + ' strokes.'; }, ways: ['hits softly', 'hits hard'] },
    { say: 'A robot learns to skate on ice.', agent: 'the program that moves its legs', world: 'the ice, the skates and the boards round the ice', state: 'how fast it slides, and how far it leans', act: 'take a step to the left, take a step to the right, or slide on', rule: 'it leans to the left: take a step to the left', plus: [[10, 12, 15], 'for each round on the ice'], minus: [[4, 5], 'for each fall'], n: [5, 9], m: [2, 7], run: function (n, m) { return 'It skates ' + n + ' rounds and falls ' + times(m) + '.'; }, ways: ['takes long steps', 'takes short steps'] },
    { say: 'A robot arm learns to iron shirts.', agent: 'the program that moves the arm', world: 'the iron, the shirt and the board', state: 'where the iron is, and how many creases are left', act: 'push the iron on, pull it back, or lift it', rule: 'no crease is left under the iron: lift it', plus: [[2, 3], 'for each crease that goes away'], minus: [[20, 25], 'for each burn'], n: [32, 54], m: [1, 3], run: function (n, m) { return 'It gets rid of ' + n + ' creases and burns the cloth ' + times(m) + '.'; }, ways: ['begins at a sleeve', 'begins at the collar'] },
    { say: 'A robot learns to make the beds of a hotel.', agent: 'the program that moves its two arms', world: 'the bed, the sheets and the pillows', state: 'which corners of the sheet are already tucked in', act: 'pull a corner, tuck it in, or go to the next corner', rule: 'this corner is tucked in: go to the next corner', plus: [[10, 12], 'for each smooth bed'], minus: [[1, 2], 'for each minute'], n: [7, 12], m: [21, 33], run: function (n, m) { return 'It makes ' + n + ' smooth beds in ' + m + ' minutes.'; }, ways: ['begins at the feet', 'begins at the pillow'] },
    { say: 'A robot learns to push an empty swing.', agent: 'the program that moves its arm', world: 'the swing, its ropes and the wind', state: 'where the swing is, and which way it moves', act: 'push now, or wait', rule: 'the swing is on its way to the robot: wait', plus: [[2, 3], 'for each push that helps the swing'], minus: [[1, 4], 'for each push that slows it down'], n: [18, 35], m: [3, 9], run: function (n, m) { return 'There are ' + n + ' pushes that help the swing and ' + m + ' that slow it down.'; }, ways: ['pushes late', 'pushes early'] },
    { say: 'A robot arm learns to throw flat stones so that they jump over a lake.', agent: 'the program that moves the arm', world: 'the lake, its waves and the wind', state: 'how heavy the next stone is, and how high the waves are', act: 'throw faster or more slowly, higher or lower', rule: 'a light stone and small waves: throw lower', plus: [[2, 3], 'for each jump of a stone'], minus: [[4, 5], 'for each stone that sinks at once'], n: [24, 42], m: [2, 7], run: function (n, m) { return 'Its stones make ' + n + ' jumps, and ' + m + ' other stones sink at once.'; }, ways: ['throws high', 'throws low'] },
    { say: 'A robot learns to rake leaves into a heap.', agent: 'the program that moves the rake', world: 'the leaves, the grass and the wind', state: 'where the leaves lie, and where the wind comes from', act: 'rake to the left, rake to the right, or wait', rule: 'wind from the left: rake to the right', plus: [[3, 4, 5], 'for each kilo on the heap'], minus: [[1, 2], 'for each minute'], n: [14, 26], m: [15, 20], run: function (n, m) { return 'It gets ' + n + ' kilos onto the heap in ' + m + ' minutes.'; }, ways: ['begins near the wall', 'begins near the tree'] },
    { say: 'A robot learns to play the drum in a band.', agent: 'the program that moves the two sticks', world: 'the drum and the other players', state: 'how fast the others play, and how long ago the last beat was', act: 'hit the drum now, or wait', rule: 'the others are slow, and the last beat was just now: wait', plus: [[1, 2], 'for each beat at the right time'], minus: [[2, 3], 'for each beat at the wrong time'], n: [48, 83], m: [4, 12], run: function (n, m) { return 'It plays ' + n + ' beats at the right time and ' + m + ' at the wrong time.'; }, ways: ['hits with one stick only', 'hits with both sticks in turn'] },
    { say: 'A robot learns to open jam jars.', agent: 'the program that moves its two hands', world: 'the jars, their lids and the table', state: 'how tight the lid is, and how much the jar slips', act: 'turn harder, hold tighter, or let go', rule: 'the jar slips: hold tighter', plus: [[3, 4, 5], 'for each open jar'], minus: [[10, 12], 'for each broken jar'], n: [13, 27], m: [1, 3], run: function (n, m) { return 'It opens ' + n + ' jars and breaks ' + m + '.'; }, ways: ['turns the lid in small steps', 'turns the lid in one go'] },
    { say: 'A robot learns to blow up balloons.', agent: 'the program that turns the pump on and off', world: 'the balloons, the pump and the air', state: 'how big the balloon is, and how tight its skin is', act: 'pump more air in, or stop', rule: 'the balloon is big and tight: stop', plus: [[4, 5, 6], 'for each full balloon'], minus: [[7, 8], 'for each balloon that bursts'], n: [12, 24], m: [2, 6], run: function (n, m) { return 'There are ' + n + ' full balloons, and ' + m + ' more have burst.'; }, ways: ['pumps with long breaks', 'pumps without a break'] },
    { say: 'A robot cat learns to land on its feet.', agent: 'the program that bends its back', world: 'the air and a soft mat on the floor', state: 'how far away the mat is, and where the feet point', act: 'turn to the left, turn to the right, or stretch the legs', rule: 'the feet point down and the mat is close: stretch the legs', plus: [[5, 6], 'for each landing on its feet'], minus: [[2, 4], 'for each landing on its back'], n: [9, 18], m: [3, 8], run: function (n, m) { return 'It lands on its feet ' + n + ' times and on its back ' + m + ' times.'; }, ways: ['turns its tail first', 'turns its head first'] },
    { say: 'A kitchen machine learns to whip cream.', agent: 'the program that turns the whisk', world: 'the bowl, the cream and the warm kitchen', state: 'how stiff the cream is, and how warm it is', act: 'turn faster, turn more slowly, or stop', rule: 'the cream is stiff: stop', plus: [[7, 8, 9], 'for each bowl of stiff cream'], minus: [[10, 12], 'for each bowl that turns into butter'], n: [7, 14], m: [1, 4], run: function (n, m) { return 'It makes ' + n + ' bowls of stiff cream, and ' + (m === 1 ? '1 more bowl turns' : m + ' more bowls turn') + ' into butter.'; }, ways: ['starts fast', 'starts slowly'] },
    { say: 'A machine in a zoo learns to throw fish to penguins.', agent: 'the program that aims and throws', world: 'the pool, the fish and the penguins', state: 'where the penguins stand, and which of them have eaten', act: 'throw to the left, to the middle or to the right', rule: 'hungry penguins on the left: throw to the left', plus: [[2, 3], 'for each fish that is caught'], minus: [[1, 2], 'for each fish that sinks'], n: [25, 44], m: [6, 13], run: function (n, m) { return 'The penguins catch ' + n + ' fish, and ' + m + ' sink.'; }, ways: ['throws far out', 'throws close to the edge'] },
    { say: 'A robot learns to throw paper balls into a bin.', agent: 'the program that moves the throwing arm', world: 'the bin, the paper balls and the floor', state: 'how far away the bin is, and how big the next ball is', act: 'throw harder or more softly, higher or lower', rule: 'the bin is far away and the ball is big: throw harder', plus: [[3, 4], 'for each ball in the bin'], minus: [[1, 2], 'for each ball on the floor'], n: [18, 33], m: [5, 16], run: function (n, m) { return 'There are ' + n + ' balls in the bin and ' + m + ' on the floor.'; }, ways: ['throws from below', 'throws from above'] },
    { say: 'A robot learns to climb a rope.', agent: 'the program that moves its arms and legs', world: 'the rope and the beam from which it hangs', state: 'which hand is higher, and how much the rope swings', act: 'hold on, reach up with the left hand, or reach up with the right hand', rule: 'the left hand is higher: reach up with the right hand', plus: [[8, 10, 12], 'for each metre up'], minus: [[3, 4], 'for each time that a hand slips'], n: [6, 11], m: [2, 8], run: function (n, m) { return 'It climbs ' + n + ' metres up, and a hand slips ' + times(m) + '.'; }, ways: ['holds the rope between its knees', 'holds the rope between its feet'] },
    { say: 'A robot learns to close suitcases that are too full.', agent: 'the program that moves its fingers', world: 'the suitcase, its zip and the clothes', state: 'how far the zip is closed, and where something sticks out', act: 'pull the zip, press on the lid, or push something in', rule: 'a sleeve sticks out: push it in', plus: [[10, 12], 'for each closed suitcase'], minus: [[1, 2], 'for each minute'], n: [7, 12], m: [22, 33], run: function (n, m) { return 'It closes ' + n + ' suitcases in ' + m + ' minutes.'; }, ways: ['starts at the left end of the zip', 'starts at the right end of the zip'] },
    { say: 'A robot learns to walk over a rope bridge.', agent: 'the program that moves its feet', world: 'the bridge, its ropes and the wind', state: 'how much the bridge swings, and which foot is in front', act: 'take a step, or stand still', rule: 'the bridge swings a lot: stand still', plus: [[2, 3], 'for each metre'], minus: [[20, 25], 'for each fall into the net'], n: [38, 62], m: [1, 3], run: function (n, m) { return 'It walks ' + n + ' metres and falls into the net ' + times(m) + '.'; }, ways: ['walks close to one of the ropes', 'walks in the middle'] }
  ];
  // what the word means that somebody has chosen wrongly. It does not say which word is right
  var MEANS = {
    agent: 'an agent chooses what to do. Does this line name something that chooses?', environment: 'the environment is the world round the agent. Is this line a list of what is in that world?', state: 'a state says how things are at this moment. Does this line do that, and nothing more?',
    action: 'an action is what the agent can do in one step. Does this line say that, and nothing more?', reward: 'a reward is a number that comes back after an action. Is there a number in this line?', policy: 'a policy says what to do in every state. Does this line do that?'
  };
  // what a robot does in one run, and what that is called
  var DOES = [
    ['exploration', function (w) { return w[0] + ', to find out what that brings.'; }], ['exploitation', function (w) { return w[1] + ', because this has brought the most points so far.'; }],
    ['exploration', function (w) { return w[0] + ', although another way has brought more points so far.'; }], ['exploitation', function (w) { return w[1] + ' again, as in its best run so far.'; }]
  ];
  kind('A4.3.6', {
    id: 'words', q: 7, land: 3, form: 'Like that also can?', tag: 'another job', keeps: 'the same six words', list: range(0, 60),
    make: function (r, item) {
      var j = JOBS[(item * 7) % 20], g = r.pick(j.plus[0]), l = r.pick(others(j.minus[0], g)), n, m, two = [[0, 1], [3, 2], [0, 2], [1, 2], [0, 3], [1, 3]][(item + Math.floor(item / 20)) % 6];
      until(function () { n = r.int(j.n[0], j.n[1]); m = r.int(j.m[0], j.m[1]); return g * n - l * m >= 10; });
      var pays = pts(g) + ' ' + j.plus[1] + ', ' + pts(l) + ' off ' + j.minus[1];
      var lines = r.shuffle([[j.agent, 0], [j.world, 1], [j.state, 2], [j.act, 3], [pays, 4], [j.rule + '; and a line like this for every other case', 5]]), at = r.int(150, 480), runsAt = [at, at + r.int(1, 9)];
      function word(i) { var right = SIX[lines[i][1]]; return pick('line ' + (i + 1), SIX, right, others(SIX, right).map(function (w) { return [w, 'Line ' + (i + 1) + ': ' + MEANS[w]]; })); }
      function called(i) { var d = DOES[two[i]][0], not = d === 'exploration' ? 'exploitation' : 'exploration'; return pick('run ' + runsAt[i], ['exploration', 'exploitation'], d, [[not, 'Run ' + runsAt[i] + ': does it do what has been best so far, or something else?']]); }
      var does = two.map(function (t, i) { return 'In run ' + runsAt[i] + ' it ' + DOES[t][1](j.ways); });
      return {
        spec: { lines: lines.map(function (x) { return x[0]; }), does: does, run: j.run(n, m) },
        stem: [
          P(j.say + ' It learns from points, over hundreds of runs.'),
          TABLE(['line', 'in this job'], lines.map(function (x, i) { return [String(i + 1), x[0]]; }))
        ],
        parts: [
          part('Which word stands behind each line?', [[word(0), word(1)], [word(2), word(3)], [word(4), word(5)]], { rule: 'One mark for lines 1 and 2, one for lines 3 and 4, one for lines 5 and 6.' }),
          part(does.join(' ') + ' What is each of these called?', [[called(0), called(1)]], { why: 'Exploration tries something whose value is not well known yet. Exploitation takes what has been best so far.' }),
          part('One run: ' + j.run(n, m).replace(/^[A-Z]/, function (c) { return c.toLowerCase(); }) + ' What is the cumulative reward of this run?', [[num('points', g * n - l * m, [[g * n, 'What is taken off?'], [g * n + l * m, 'Are the second points added, or taken off?'], [n - m, 'How many points is each of them worth?'], [g * n - m, 'How many points are taken off each time?'], [n - l * m, 'How many points does each of them bring?'], [g * n - l, 'How often are points taken off?'], [l * n - g * m, 'Which of the two numbers of points belongs to which thing?'], [g - l, 'That is for one of each. What is it for the whole run?']])]], { why: g + ' × ' + n + ' − ' + l + ' × ' + m + ' = ' + g * n + ' − ' + l * m + ' = ' + (g * n - l * m) + '.' })
        ]
      };
    }
  });

  // ---------- question 9: from a trick back to the points that pay for it ----------
  // is: the work. trick: what it does instead. pay: what it gets points for. want: what people want. less: a reward that the trick does not raise.
  // also: another reward that the trick raises. work and trick2: what happens in the same time, # is the number. w, t: the range of both numbers
  var PAID = [
    { name: 'the toy robot', is: 'is to put the toys of a playroom into a box.', trick: 'It throws one ball into the box, takes it out and throws it in again, all day.', pay: 'each time that something falls into the box', want: 'each toy in the box in the evening', less: 'each new toy that it finds', also: 'each toy that it picks up', work: 'In an hour of work it throws # toys into the box.', trick2: 'In an hour with its trick it throws a ball in # times.', w: [11, 19], t: [60, 120, 5] },
    { name: 'the mirror robot', is: 'is to carry mirrors from a workshop to a van.', trick: 'It stands still all day and holds one mirror.', pay: 'each hour in which no mirror breaks', want: 'each whole mirror in the van', less: 'each metre that it carries a mirror', also: 'each hour in which it does not hit a door', work: 'In ten hours of work there are # hours in which no mirror breaks.', trick2: 'In ten hours with its trick there are #.', w: [5, 8], t: [10, 10, 1] },
    { name: 'the café robot', is: 'is to wash the dirty glasses of a café.', trick: 'It hides the dirty glasses behind a curtain.', pay: 'each evening on which its camera sees no dirty glass', want: 'each clean glass on the shelf in the evening', less: 'each glass that it has held under hot water', also: 'each evening on which the sink is empty', work: 'In 30 days of work there are # evenings on which its camera sees no dirty glass.', trick2: 'In 30 days with its trick there are #.', w: [9, 19], t: [30, 30, 1] },
    { name: 'the bird camera', is: 'is to take photos of many kinds of birds in a garden.', trick: 'It takes photos of one pigeon that sleeps on the fence, again and again.', pay: 'each photo with a bird in it', want: 'each new kind of bird', less: 'each photo of a bird in the air', also: 'each sharp photo of a bird', work: 'In an hour of work it takes # photos with a bird in them.', trick2: 'In an hour with its trick it takes #.', w: [7, 15], t: [200, 400, 20] },
    { name: 'the snow robot', is: 'is to clear a long path of snow.', trick: 'It pushes the same heap of snow to and fro.', pay: 'each metre that it pushes snow', want: 'each metre of free path in the evening', less: 'each house that people can reach again', also: 'each minute in which it pushes snow', work: 'In an hour of work it pushes snow for # metres.', trick2: 'In an hour with its trick it is # metres.', w: [60, 140, 10], t: [300, 600, 50] },
    { name: 'the mushroom robot', is: 'is to pick mushrooms in a wood.', trick: 'It fills its basket with stones.', pay: 'each kilo in its basket', want: 'each kilo of good mushrooms', less: 'each kind of mushroom', also: 'each basket that it fills to the top', work: 'In a morning of work it gets # kilos into its basket.', trick2: 'In a morning with its trick it is # kilos.', w: [3, 8], t: [30, 60, 5] },
    { name: 'the castle robot', is: 'is to show visitors the rooms of a castle.', trick: 'It leads each group in at the front door and straight out at the back door.', pay: 'each group that it has brought to the back door', want: 'each room that a group has seen', less: 'each question of a visitor that it has answered', also: 'each group that it leads in at the front door', work: 'On a day of work it brings # groups to the back door.', trick2: 'On a day with its trick it brings # groups there.', w: [5, 9], t: [60, 110, 10] },
    { name: 'the cherry drone', is: 'is to visit the flowers of a cherry tree, as bees do.', trick: 'It lands on the same flower again and again.', pay: 'each landing on a flower', want: 'each flower that becomes a cherry', less: 'each branch that it reaches', also: 'each time that it flies up from a flower', work: 'In an hour of work it lands on a flower # times.', trick2: 'In an hour with its trick it is # times.', w: [60, 110, 5], t: [300, 600, 50] },
    { name: 'the fence robot', is: 'is to paint a long fence white.', trick: 'It paints the same board over and over.', pay: 'each litre of paint that it uses', want: 'each board that is white', less: 'each metre along the fence that it has come', also: 'each time that it dips its brush into the paint', work: 'On a day of work it uses # litres of paint.', trick2: 'On a day with its trick it uses # litres.', w: [6, 14], t: [30, 60, 5] },
    { name: 'the seal drone', is: 'is to count the seals on a beach.', trick: 'It flies in circles and counts the same seals each time.', pay: 'each seal that it counts', want: 'each day on which its number is right', less: 'each beach that it has visited', also: 'each photo with a seal in it', work: 'On a day of work it counts # seals.', trick2: 'On a day with its trick it counts # seals.', w: [35, 75, 5], t: [400, 900, 50] },
    { name: 'the present machine', is: 'is to wrap the presents that people have bought in a shop.', trick: 'It wraps empty boxes.', pay: 'each box with a ribbon round it', want: 'each customer with a wrapped present', less: 'each box with something in it', also: 'each metre of ribbon that it uses', work: 'In an hour of work it puts a ribbon round # boxes.', trick2: 'In an hour with its trick it is # boxes.', w: [12, 20], t: [40, 75, 5] },
    { name: 'the torch robot', is: 'is to find the broken torches among the new ones of a factory.', trick: 'It drops good torches on the floor and hands them in.', pay: 'each broken torch that it hands in', want: 'each customer whose torch works', less: 'each torch that it has switched on and off', also: 'each piece of broken glass that it sweeps up', work: 'In an hour of work it hands in # broken torches.', trick2: 'In an hour with its trick it hands in #.', w: [2, 6], t: [30, 60, 5] },
    { name: 'the beach robot', is: 'is to keep a long beach clean.', trick: 'It tips over a full bin and picks everything up again, all day.', pay: 'each piece of litter that it picks up', want: 'each metre of clean beach in the evening', less: 'each metre that it has searched', also: 'each bag that it fills with litter', work: 'In an hour of work it picks up # pieces of litter.', trick2: 'In an hour with its trick it picks up #.', w: [18, 45], t: [200, 400, 20] },
    { name: 'the word app', is: 'is to teach people new words of a foreign language.', trick: 'It asks for the same easy word again and again.', pay: 'each question that gets the right answer', want: 'each new word that somebody knows a month later', less: 'each word that it asks for the first time', also: 'each minute without a wrong answer', work: 'In a lesson of work there are # right answers.', trick2: 'In a lesson with its trick there are #.', w: [14, 28], t: [80, 140, 10] },
    { name: 'the hotel program', is: 'is to answer the questions that guests write to a hotel.', trick: 'It gives only half of each answer, so that the guests have to ask again.', pay: 'each answer that it sends to a guest', want: 'each guest who need not ask again', less: 'each guest who writes to it for the first time', also: 'each message that the guests write', work: 'On a day of work it sends # answers.', trick2: 'On a day with its trick it sends #.', w: [25, 45], t: [90, 160, 10] },
    { name: 'the goose robot', is: 'is to keep wild geese away from a field.', trick: 'It lets the geese come back, and chases them away again.', pay: 'each goose that it chases away from the field', want: 'each hour without a goose on the field', less: 'each plant that no goose has eaten', also: 'each time that a goose flies up from the field', work: 'On a day of work it chases away # geese.', trick2: 'On a day with its trick it is # geese.', w: [12, 28], t: [150, 300, 10] },
    { name: 'the heater', is: 'is to keep a large tent warm for a party.', trick: 'It blows warm air at its own thermometer and nowhere else.', pay: 'each minute in which its thermometer shows 20 °C', want: 'each minute in which nobody is cold', less: 'each guest who can take off a coat', also: 'each minute in which the air beside its thermometer is warm', work: 'In an hour of work its thermometer shows 20 °C for # minutes.', trick2: 'In an hour with its trick it is # minutes.', w: [32, 48], t: [60, 60, 1] },
    { name: 'the night robot', is: 'is to look for open windows in an office at night.', trick: 'It opens windows itself and then reports them.', pay: 'each open window that it reports', want: 'each morning on which all windows are shut', less: 'each room that it has searched', also: 'each photo of an open window', work: 'In a night of work it reports # open windows.', trick2: 'In a night with its trick it reports #.', w: [2, 6], t: [50, 90, 5] },
    { name: 'the garden machine', is: 'is to water all the flowers of a large bed.', trick: 'It waters only the spot in which its sensor is.', pay: 'each hour in which its sensor says “wet”', want: 'each flower that is not dry in the evening', less: 'each metre of the bed that gets water', also: 'each litre of water that falls on its sensor', work: 'In 12 hours of work its sensor says “wet” for # hours.', trick2: 'In 12 hours with its trick it is # hours.', w: [5, 9], t: [12, 12, 1] },
    { name: 'the tram', is: 'is to take people to town on time, without a driver.', trick: 'It drives past all the stops and lets nobody in.', pay: 'each stop that it passes on time', want: 'each person who comes to town on time', less: 'each ticket that somebody buys on board', also: 'each minute in which it is not late', work: 'On a day of work it passes # stops on time.', trick2: 'On a day with its trick it is # stops.', w: [40, 70], t: [90, 90, 1] }
  ];
  kind('A4.3.6', {
    id: 'paid', q: 9, land: 3, form: 'Gostan', tag: 'from what it did back to the reward', keeps: 'machines that look for the most points', list: range(0, 60),
    make: function (r, item) {
      // every machine comes three times in the last part, and the three above it are others
      var M = PAID[item % 20], three = [1, 2, 3].map(function (k) { return PAID[(item + k * (3 + 2 * Math.floor(item / 20))) % 20]; }), p = r.pick([2, 3, 4, 5]), w, t;
      function some(span) { var step = span[2] || 1; return span[0] + step * r.int(0, Math.floor((span[1] - span[0]) / step)); }
      w = some(M.w); t = some(M.t);
      function forEach(x) { return 'points for ' + x; }
      function paid(x, offers) {
        return pick(x.name, offers, forEach(x.pay), [[forEach(x.want), capital(x.name) + ': that is what people want. How much of it does the trick bring?'], [forEach(x.less), capital(x.name) + ': how much of that does the trick bring?']]);
      }
      var offered = three.map(function (x) { return r.shuffle([x.pay, x.want, x.less].map(forEach)); });
      var big = p * r.pick([5, 10]), louder = big + ' points for ' + M.pay, want = forEach(M.want), also = forEach(M.also), offers = r.shuffle([want, also, louder]);
      return {
        spec: { three: three.map(function (x, i) { return [x.name, x.trick, offered[i]]; }), fourth: M.name, pays: p, happens: [M.work.replace('#', w), M.trick2.replace('#', t)], offers: offers },
        stem: [P('Each of these four machines has learned by trying. It has found a trick that brings it more points than its work.')].concat(three.map(function (x) { return P('**' + capital(x.name) + '** ' + x.is + ' ' + x.trick); }),
          P('**' + capital(M.name) + '** ' + M.is + ' It gets **' + p + ' points** for ' + M.pay + '. ' + M.work.replace('#', w) + ' Then it finds its trick. ' + M.trick + ' ' + M.trick2.replace('#', t))),
        parts: [
          part('Go back from the trick to the reward. What did the first three machines get their points for?', three.map(function (x, i) { return [paid(x, offered[i])]; }), { rule: 'One mark for each machine.', why: 'With each of the other rewards the trick does not bring more than the work.' }),
          part(capital(M.name) + ': how many points does the work bring in this time, and how many the trick? With which new reward does the work bring more than the trick?', [
            [num('the work', p * w, [[w, 'The work: how many points does it get each time?'], [p * t, 'The work: that is the trick.']]), num('the trick', p * t, [[t, 'The trick: how many points does it get each time?'], [p * w, 'The trick: that is the work.'], [p * (t - w), 'The trick: that is how much more it brings.']])],
            [pick('a new reward', offers, want, [[louder, 'A new reward: does a larger number change which of the two is ahead?'], [also, 'A new reward: how much of that does the trick bring?']])]
          ], { rule: 'One mark for both numbers, one for the new reward.', why: p + ' × ' + w + ' = ' + nf(p * w) + ' and ' + p + ' × ' + t + ' = ' + nf(p * t) + '. The trick stops when people pay for what they want, and not for something that only looks like it.' })
        ]
      };
    }
  });
});
