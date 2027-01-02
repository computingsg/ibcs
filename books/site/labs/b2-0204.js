/* The lab of B2.2.4 (Blk 5 #02-04): front or back. The line at the street soccer court, with eight steps that the
   learner sets, and the next team taken from either end. Team 1 is there before the first step, so a setting is a list
   of nine calls. No program of the pages has nine, and its teams have colours. */
(function (root) {
  'use strict';
  var node = typeof module !== 'undefined' && module.exports;
  var K = node ? require('../labkit.js') : root.SSBD_LABKIT.kit;
  var PLACES = ['front', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th'];

  // film: the line at the start and after each step, with its front first. on: who comes on court at each step that takes a team, 0 for nobody
  function run(S) {
    var line = [1], came = 1, film = [[1]], on = [];
    S.steps.forEach(function (joins) {
      if (joins) line.push(++came);
      else on.push(!line.length ? 0 : S.end === 'front' ? line.shift() : line.pop());
      film.push(line.slice());
    });
    var played = on.filter(Boolean);
    return { film: film, on: on, played: played, last: played.length ? played[played.length - 1] : 0 };
  }
  function left(R) { return R.film[R.film.length - 1]; }
  function empty(S, R) { // the steps at which nobody is waiting
    var k = 0, out = [];
    S.steps.forEach(function (joins, i) { if (!joins && !R.on[k++]) out.push(i + 1); });
    return out;
  }
  function words(S) { return S.steps.map(function (x) { return x ? 'in' : 'out'; }).join(' '); }
  function head(S) { return ['step', 'start'].concat(S.steps.map(function (x, i) { return String(i + 1); })); }
  function joining(S) { // the row that says which team joins at which step
    var n = 1;
    return { name: 'joins', cells: [{ t: '1', k: 1 }].concat(S.steps.map(function (x) { return x ? { t: String(++n), k: 1 } : null; })) };
  }

  var LAB = {
    code: 'B2.2.4', name: 'Lab: front or back', title: 'Front or back',
    how: 'Team 1 is waiting at the street soccer court. At each step a new team joins the line at the back (**in**), or one team leaves the line and comes on court (**out**). Tap a step to change it, and choose the end of the line from which the teams come on.',
    start: { steps: [1, 0, 0, 1, 1, 0, 1, 1], end: 'front' },
    controls: [
      { c: 'steps', is: 'taps', label: 'The eight steps', n: 8, wide: 8, mark: function (on) { return on ? 'in' : 'out'; }, tell: function (i) { return 'Step ' + (i + 1) + ': a team joins'; } },
      { c: 'end', is: 'pick', label: 'The next team on court comes from', options: [['front', 'the front: a queue'], ['back', 'the back: a stack']] }
    ],
    run: run,
    ask: function () { return { q: 'Which team is the last to come on court, or 0 if none does?' }; },
    of: function (R) { return R.last; },
    before: function (S, ui, kit) {
      return [kit.grid({
        cap: 'The teams get their numbers as they join', says: 'Who joins at each step', head: head(S),
        rows: [joining(S), { name: 'on court', cells: [null].concat(S.steps.map(function (x) { return x ? null : { t: '?', k: 2 }; })) }]
      })];
    },
    after: function (S, R, ui, kit) {
      var k = 0, last = 0, most = Math.max.apply(null, R.film.map(function (line) { return line.length; })), rows = [joining(S)];
      for (var p = 0; p < most; p++) (function (place) {
        rows.push({ name: PLACES[place], cells: R.film.map(function (line) {
          return place < line.length ? { t: String(line[place]), k: place === (S.end === 'front' ? 0 : line.length - 1) ? 2 : 1 } : null;
        }) });
      })(p);
      rows.push({ name: 'on court', cells: [null].concat(S.steps.map(function (x, i) {
        if (x) return null;
        var team = R.on[k++];
        if (team) last = i + 2;
        return team ? { t: String(team), k: 4 } : { t: '0', k: 'w' };
      })) });
      return [kit.grid({
        cap: 'The line after each step, with its front at the top. The shaded team is the next one to come on court', says: 'The line after each step', mark: last || undefined, head: head(S), rows: rows
      }), ui.el('p', 'soft', ui.rich(S.end === 'front' ? 'In code, each **out** is `queue.popleft()` in Python and `queue.poll()` in Java.' : 'In code, each **out** is `queue.pop()` in Python. A Java `Queue` has no call that takes from the back.'))];
    },
    say: function (S, R) {
      var none = empty(S, R), front = S.end === 'front';
      if (!R.played.length) return 'Every step is **in**. The line grows to nine teams, and none of them comes on court: **0**.';
      var text = R.played.length === 1 ? 'Only one team comes on court, the one at the ' + S.end + ': team **' + R.last + '**.'
        : (front ? 'From the front, the team that has waited longest comes on each time: ' : 'From the back, the newest team in the line comes on each time: ') + R.played.join(', ') + '. The last one is team **' + R.last + '**.';
      return text + (none.length ? ' At step' + (none.length > 1 ? 's ' : ' ') + K.words(none.map(String)) + ' nobody is waiting.' : '');
    },
    head: ['the eight steps', 'taken from', 'on court, in order', 'still waiting'],
    row: function (S, R) { return [words(S), 'the ' + S.end, R.played.join(', ') || 'nobody', left(R).join(', ') || 'nobody']; },
    goals: [
      { ask: 'A step at which a team should come on court, and nobody is waiting.',
        hit: function (S, R) { return R.on.indexOf(0) >= 0; },
        then: 'This is an **underflow**: a step takes a team, and there is none to take. A Python program would stop there with an error.',
        by: [{ steps: [0, 0, 1, 1, 0, 1, 1, 1], end: 'front' }] },
      { ask: 'From the front: two runs with different steps that bring the same teams on court in the same order, at least three of them.',
        hit: function (S, R, all) { return S.end === 'front' && R.played.length > 2 && all.some(function (t) { return t.S.end === 'front' && !K.sameList(t.S.steps, S.steps) && K.sameList(t.R.played, R.played); }); },
        then: 'From the front, the teams come on in the order in which they joined, whenever that is. The steps decide only how many of them.',
        by: [{ steps: [1, 0, 0, 1, 1, 0, 1, 1], end: 'front' }, { steps: [1, 1, 1, 1, 1, 0, 0, 0], end: 'front' }] },
      { ask: 'At least three teams come on court in the opposite order: the newest first, and team 1 last of all.',
        hit: function (S, R) { return R.played.length > 2 && R.last === 1 && R.played.every(function (x, i) { return !i || x < R.played[i - 1]; }); },
        then: 'All of them had joined before the first one left. Taken from the back, they come on the other way round.',
        by: [{ steps: [1, 1, 0, 0, 0, 1, 1, 1], end: 'back' }] },
      { ask: 'Team 1 still waits at the end, and at least three other teams have come on court.',
        hit: function (S, R) { return left(R).indexOf(1) >= 0 && R.played.length > 2; },
        then: 'From the back, the team that came first can wait until the court closes. From the front, nobody passes anybody.',
        by: [{ steps: [1, 0, 1, 0, 1, 0, 1, 1], end: 'back' }] },
      { ask: 'The same steps from the front and from the back, with the same teams on court in the same order, at least three of them.',
        hit: function (S, R, all) { return R.played.length > 2 && all.some(function (t) { return t.S.end !== S.end && K.sameList(t.S.steps, S.steps) && K.sameList(t.R.played, R.played); }); },
        then: 'No more than one team was waiting at any **out**. In a line of one, the team at the front is also the team at the back.',
        by: [{ steps: [0, 1, 0, 1, 0, 1, 1, 1], end: 'front' }, { steps: [0, 1, 0, 1, 0, 1, 1, 1], end: 'back' }] }
    ],
    more: 'Your phone shows the newest message at the top. Who waits longest for your answer, and would a queue be better?',
    samples: function () {
      var out = [];
      for (var k = 0; k < 256; k++) ['front', 'back'].forEach(function (end) { out.push({ steps: [7, 6, 5, 4, 3, 2, 1, 0].map(function (b) { return k >> b & 1; }), end: end }); });
      return out;
    }
  };
  if (node) module.exports = LAB; else root.SSBD_LAB = LAB;
})(typeof window === 'undefined' ? globalThis : window);
