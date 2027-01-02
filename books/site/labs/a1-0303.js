/* The lab of A1.3.3 (Blk 1 #03-03): who waits? Four of the five teams of the unit, on a third court. The pages let five
   teams wait, or the teams T, W, C and S, so no setting of this lab is a question of the book. */
(function (root) {
  'use strict';
  var node = typeof module !== 'undefined' && module.exports;
  var K = node ? require('../labkit.js') : root.SSBD_LABKIT.kit, many = K.many, num = K.num;
  var TEAMS = [['C', 6], ['T', 3], ['S', 1], ['E', 2]];          // the letter of a team, and the minutes that it needs
  var SHADE = { C: 4, T: 2, S: 3, E: 1 };                        // each team keeps its shade in every picture
  var NB = '\u00A0';                                             // a space at which no line breaks

  // The game master goes along the line again and again, and gives each team a turn until nobody needs anything. First come,
  // first served is one such round with turns that never end. The row has a letter for each minute, and a dot for a change of team
  function run(S) {
    var turn = S.plan === 'turns' ? S.q : 1000, line = S.line.map(function (i) { return TEAMS[i]; });
    var left = {}, first = {}, waits = {}, row = '', last = '', changes = 0, sum = 0, busy = true;
    line.forEach(function (t) { left[t[0]] = t[1]; });
    function visit(t) {
      var l = t[0], n = Math.min(turn, left[l]);
      if (!n) return;
      if (last && last !== l) { changes += 1; if (S.walk) row += '.'; }
      if (first[l] === undefined) first[l] = row.length;
      for (left[l] -= n; n > 0; n -= 1) row += l;
      last = l;
      waits[l] = row.length - t[1];                              // the minutes until now, without those that it needs
      busy = true;
    }
    while (busy) { busy = false; line.forEach(visit); }
    line.forEach(function (t) { sum += waits[t[0]]; });
    return { row: row, first: first, waits: waits, mean: sum / 4, changes: changes, end: row.length };
  }
  function letters(S) { return S.line.map(function (i) { return TEAMS[i][0]; }); }
  function minutes(v) { return many(v, 'minute', 'minutes'); }
  function same(a, b) { return K.sameList(a.S.line, b.S.line) && a.S.walk === b.S.walk; }   // two tries that differ in the plan or in the turn alone
  // is there an earlier try that makes a pair with this one? f gets the two, the one with turns or with the longer turn first
  function pair(all, f) {
    var now = all[all.length - 1];
    return all.some(function (t) { return t !== now && same(t, now) && (f(t, now) || f(now, t)); });
  }
  function against(f) { // a try with turns, and the same line in the order in which it stands
    return function (S, R, all) { return pair(all, function (a, b) { return a.S.plan === 'turns' && b.S.plan === 'line' && f(a.R.waits, b.R.waits, a.S.walk); }); };
  }
  function lengths(f) { // two lengths of a turn, the longer one first
    return function (S, R, all) { return pair(all, function (a, b) { return a.S.plan === 'turns' && b.S.plan === 'turns' && a.S.q > b.S.q && f(a, b); }); };
  }

  var LAB = {
    code: 'A1.3.3', name: 'Lab: who waits?', title: 'Who waits?',
    how: 'Four teams wait for the rules of their games, and one game master explains them all. Team C needs 6 minutes, T needs 3, E needs 2 and S needs only 1. All four are there at minute 0. Choose a plan and the line, and say how long team S waits for its minute.',
    start: { plan: 'line', q: 2, line: [0, 1, 2, 3], walk: 0 },
    controls: [
      { c: 'plan', is: 'pick', label: 'Plan', options: [['line', 'First come, first served'], ['turns', 'Round robin: in turns']] },
      { c: 'q', is: 'dial', label: 'A turn (time slice) lasts', min: 1, max: 8, says: minutes, when: function (S) { return S.plan === 'turns'; } },
      { c: 'line', is: 'order', label: 'The line (ready queue), first team on top', items: function () { return TEAMS.map(function (t) { return 'Team ' + t[0] + ': ' + minutes(t[1]); }); } },
      { c: 'walk', is: 'pick', label: 'A change of team (context switch) takes', options: [[0, 'no time'], [1, '1 minute']] }
    ],
    run: run,
    ask: function () { return { q: 'How many minutes does team S wait?' }; },
    of: function (R) { return R.waits.S; },
    before: function (S, ui, kit) {
      return [kit.grid({ cap: 'The line at minute 0. Each cell is a minute that the team needs', says: 'What each team needs', key: 'line',
        rows: S.line.map(function (i) {
          var l = TEAMS[i][0], cells = [], m;
          for (m = 0; m < 6; m++) cells.push(m < TEAMS[i][1] ? { t: l, k: SHADE[l] } : null);
          return { name: 'team ' + l, cells: cells };
        }) }),
      ui.el('p', 'soft', S.plan === 'turns' ? 'Is the turn over? Then the team goes to the end of the line. Is a team done early? Then the next one starts at once.' : 'Each team stays with the game master until it has heard everything.')];
    },
    after: function (S, R, ui, kit) {
      var head = ['minute'], m, line = letters(S);
      for (m = 0; m < R.end; m++) head.push(String(m));
      function team(l) {
        var cells = [], n = 0;
        for (m = 0; m < R.end; m++) cells.push(R.row[m] === l ? { t: l, k: SHADE[l] } : m < R.row.lastIndexOf(l) ? { t: String(++n), k: 'w' } : null);
        return { name: 'team ' + l, cells: cells };
      }
      return [
        kit.grid({
          cap: 'Who has the game master in each minute', says: 'Who has the game master in each minute', key: 'row', head: head, mark: R.first.S + 1,
          rows: [{ name: 'game master', cells: R.row.split('').map(function (l) { return l === '.' ? { t: '\u00B7', k: 0 } : { t: l, k: SHADE[l] }; }) }].concat(line.map(team))
        }),
        ui.el('p', 'soft', 'A number in a cell counts the minutes for which the team has waited.' + (S.walk ? ' A dot is a change of team.' : '')),
        ui.table([''].concat(line, ['average']), [
          ['first turn at minute'].concat(line.map(function (l) { return String(R.first[l]); }), [num(line.reduce(function (n, l) { return n + R.first[l]; }, 0) / 4)]),
          ['waits, in minutes'].concat(line.map(function (l) { return String(R.waits[l]); }), ['**' + num(R.mean) + '**'])
        ])
      ];
    },
    say: function (S, R) {
      var line = letters(S), before = line.slice(0, line.indexOf('S')), turn = S.plan === 'turns' ? S.q : 1000;
      var parts = before.map(function (l) { return Math.min(turn, TEAMS[S.line[line.indexOf(l)]][1]); }), n = before.length, sum = parts.join(' + '), text;
      if (!n) text = 'Team S stands first in the line, so it waits **0** minutes.';
      else {
        text = S.plan === 'turns' ? 'Before the turn of team S, ' + (n === 1 ? 'team ' + before[0] + ' has one' : K.words(before) + ' have one each') + ': ' : 'Before team S, ' + (n === 1 ? 'team ' + before[0] + ' hears' : K.words(before) + ' hear') + ' everything: ';
        text += n === 1 && !S.walk ? '**' + minutes(parts[0]) + '**.' : sum + (S.walk ? ' + ' + n + ' for the ' + (n === 1 ? 'change' : 'changes') : '') + ' = **' + R.waits.S + '**.';
      }
      return text + ' Team C waits ' + R.waits.C + ', and the average of all four is ' + num(R.mean) + '.';
    },
    head: ['line', 'plan', 'a change', 'S waits', 'C waits', 'average', 'all done at'],
    row: function (S, R) { return [letters(S).join(NB), S.plan === 'line' ? 'first' + NB + 'come' : 'turns' + NB + 'of' + NB + S.q, S.walk + NB + 'min', R.waits.S, R.waits.C, num(R.mean), R.end]; },
    goals: [
      { ask: 'Team S needs the least time of all. Make it wait longer than every other team.',
        hit: function (S, R) { return R.waits.S > Math.max(R.waits.C, R.waits.T, R.waits.E); },
        then: 'The team that needs the least waits behind the team that needs the most. This is the convoy effect.',
        by: [{ plan: 'line', q: 2, line: [0, 1, 3, 2], walk: 0 }] },
      { ask: 'Two runs with the same line, one for each plan: in turns, team S waits less and team C waits longer.',
        hit: against(function (turns, line) { return turns.S < line.S && turns.C > line.C; }),
        then: 'Turns help the team that needs little, and the team that needs much pays for it. Neither plan is best for both.',
        by: [{ plan: 'line', q: 2, line: [0, 1, 2, 3], walk: 0 }, { plan: 'turns', q: 2, line: [0, 1, 2, 3], walk: 0 }] },
      { ask: 'Two runs in turns, with the same line: the turns differ in length, and the row of minutes stays exactly the same.',
        hit: lengths(function (a, b) { return a.R.row === b.R.row; }),
        then: 'Nobody is stopped while others wait, so a longer turn changes nothing. Compare this row with the other plan.',
        by: [{ plan: 'turns', q: 6, line: [1, 0, 2, 3], walk: 0 }, { plan: 'turns', q: 8, line: [1, 0, 2, 3], walk: 0 }] },
      { ask: 'Two runs in turns, with the same line, and each change takes 1 minute: the turns get shorter, and the average wait gets longer.',
        hit: lengths(function (a, b) { return a.S.walk === 1 && b.R.mean > a.R.mean; }),
        then: 'Shorter turns bring more changes, and everybody who is not done yet waits through each of them.',
        by: [{ plan: 'turns', q: 3, line: [0, 1, 2, 3], walk: 1 }, { plan: 'turns', q: 1, line: [0, 1, 2, 3], walk: 1 }] },
      { ask: 'Two runs with the same line, one for each plan, and changes take no time: in turns nobody waits less, and somebody waits longer.',
        hit: against(function (turns, line, walk) { var l = Object.keys(line); return !walk && l.every(function (x) { return turns[x] >= line[x]; }) && l.some(function (x) { return turns[x] > line[x]; }); }),
        then: 'Team C needs the most and stands last, so it holds up nobody. Turns can help only those who stand behind somebody who needs more.',
        by: [{ plan: 'line', q: 2, line: [2, 3, 1, 0], walk: 0 }, { plan: 'turns', q: 2, line: [2, 3, 1, 0], walk: 0 }] }
    ],
    more: 'In a supermarket, somebody with one bottle of water stands behind a full trolley. Who should decide whether they may go first: a rule, the cashier, or the people in the line?',
    samples: function () { // all of them
      var out = [], orders = [];
      (function put(done, rest) { if (!rest.length) orders.push(done); rest.forEach(function (x, i) { put(done.concat([x]), rest.slice(0, i).concat(rest.slice(i + 1))); }); })([], [0, 1, 2, 3]);
      orders.forEach(function (line) { [0, 1].forEach(function (walk) {
        out.push({ plan: 'line', q: 2, line: line, walk: walk });
        for (var q = 1; q <= 8; q++) out.push({ plan: 'turns', q: q, line: line, walk: walk });
      }); });
      return out;
    }
  };
  if (node) module.exports = LAB; else root.SSBD_LAB = LAB;
})(typeof window === 'undefined' ? globalThis : window);
