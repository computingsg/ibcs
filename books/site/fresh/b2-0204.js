/* The fresh questions of unit B2.2.4, Queues: first in, first out. Only the page of this unit loads this script: see "Fresh questions"
   in site/README.md. Each answer comes from the few lines of JavaScript beside its kind, and tools/fresh_answers.py works it out again
   by running the printed Python. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, seq = K.seq, words = K.words, said = K.said, held = K.held, sameWidth = K.sameWidth, nf = K.nf,
    many = K.many, sum = K.sum, range = K.range, sameList = K.sameList, P = K.P, TABLE = K.TABLE, edited = K.edited, LINES = K.LINES, QS = K.QS,
    pyList = K.pyList, andAll = K.andAll, longBoxes = K.longBoxes, callOrders = K.callOrders, lineRun = K.lineRun;

  // the listings that the unit prints: tools/check-site.js compares each with typeset/gen/b2-0204.json. The last line gives the names there, where they differ
  var PY = {
    court: ['from collections import deque', 'teams = ["Red", "Blue", "Green", "White"]', 'queue = deque()', 'for team in teams:', '    queue.append(team)', 'print(queue[0], len(queue))', 'while len(queue) > 0:', '    team = queue.popleft()', '    print("on court:", team)'],
    queue_trace: ['from collections import deque', 'queue = deque()', 'queue.append("Red")', 'queue.append("Blue")', 'print(queue.popleft())', 'queue.append("Green")', 'queue.append("White")', 'print(queue.popleft())', 'print(queue.popleft())', 'print(queue[0])'],
    round: ['from collections import deque', 'queue = deque(["Green", "White", "Gold"])', 'stays = "Red"', 'comes = "Blue"', 'print(stays, "v", comes)', 'for winner in ["Blue", "Blue", "White"]:', '    if winner == stays:', '        queue.append(comes)', '    else:', '        queue.append(stays)', '        stays = winner', '    comes = queue.popleft()', '    print(stays, "v", comes)'],
    buffer: ['from collections import deque', 'frames = deque()', 'arrive = [2, 0, 0, 3, 0, 0]', 'for n in arrive:', '    for i in range(n):', '        frames.append("frame")', '    if len(frames) > 0:', '        frames.popleft()', '        print("show")', '    else:', '        print("wait")']
  };
  var CODE = K.listings('B2.2.4', PY, {}, { py: { queue_trace: 'py_trace' }, jv: {} });

  var BIBS = ['Red', 'Blue', 'Green', 'White', 'Gold', 'Pink', 'Black', 'Orange', 'Purple', 'Brown'];   // a team is named by the colour of its bibs

  kind('B2.2.4', {
    id: 'calls', q: 1, land: 1, form: 'Trace', tag: 'the calls', keeps: 'the teams and the four calls', of: 60,
    make: function (r) {
      var order = r.pick(callOrders(4, 3, 1).concat(callOrders(5, 3, 1))), names = r.sample(BIBS, order.split('A').length - 1), T = PY.queue_trace, next = 0;
      var lines = T.slice(0, 2).concat(order.split('').map(function (c) { return c === 'A' ? T[2].replace('Red', names[next++]) : T[4]; }), [T[9]]);
      var run = lineRun(order, names, true), last = lines.length, left = run.left;
      var rows = run.takes.map(function (t) {
        var n = t.at + 3, before = [t.gives].concat(t.left);
        return [
          seq('after line ' + n + ': the queue, front first', t.left, [
            [before, 'Line ' + n + ' takes a team off the queue and prints it.'],
            [t.left.slice().reverse(), 'Write the queue with its front on the left: the team that joined first.'],
            [before.slice(0, -1), 'A dequeue takes the team at the front. The newest team stays.']]),
          held('after line ' + n + ': printed', t.gives, [
            [before[before.length - 1], 'A dequeue gives the team at the front: the one that joined first.'],
            [t.left[0], 'That team is at the front now. Line ' + n + ' printed the team that left.'],
            ['nothing', 'Line ' + n + ' prints what the dequeue gives back.']])
        ];
      });
      var end = [
        held('line ' + last + ' prints', left[0], [[left[left.length - 1], '`queue[0]` is the front: the team that has waited longest.'], [run.takes[2].gives, 'That team has left the queue. Which one is at the front now?']]),
        num('`len(queue)` after it', left.length, [[left.length - 1, '`queue[0]` looks at the front team and leaves it in the queue.'], [names.length, 'Three teams have left the queue.']])
      ];
      longBoxes([].concat.apply([], rows).concat(end));
      return {
        spec: { lines: lines },
        stem: [P('Teams come to the court while matches go on. Trace the program.'), LINES(lines)],
        parts: [part('The queue and the screen after each dequeue', rows), part('The last line, which looks at the front', [end], { why: '`queue[0]` gives the front item and leaves it in the queue.' })]
      };
    }
  });

  kind('B2.2.4', {
    id: 'compare', q: 2, land: 1, form: 'Compare', tag: 'the structure', keeps: 'the same six calls', of: 60,
    make: function (r) {
      var orders = callOrders(3, 3, 0), order = r.pick(orders.concat(orders.filter(function (o) { return o !== 'ATATAT'; }))), names = r.sample(BIBS, 3), next = 0;
      var calls = order.split('').map(function (c) { return c === 'A' ? 'add ' + QS(names[next++]) : 'take'; });
      var gives = function (t) { return t.gives; }, a = lineRun(order, names, false).takes.map(gives), b = lineRun(order, names, true).takes.map(gives);
      var agree = range(0, 3).filter(function (i) { return a[i] === b[i]; }), same = agree.length, nth = ['first', 'second', 'third'];
      return {
        spec: { calls: calls },
        stem: [P('Two helpers run the same six calls: ' + calls.join(', ') + '. Both add at the back, with `append`.'),
          TABLE(['helper', 'keeps the teams in', 'takes with'], [['A', 'a list', '`pop()`'], ['B', 'a deque', '`popleft()`']])],
        parts: [
          part('Helper A', [[seq('helper A: the three takes', a, [
            [b, 'That is helper B. `pop()` takes the last item of the list: the team that came last.'],
            [names.slice().reverse(), 'Go through the six calls in order. Not every team has been added when the first take comes.']])]]),
          part('Helper B', [[seq('helper B: the three takes', b, [
            [a, 'That is helper A. `popleft()` takes the item at the front: the team that came first.'],
            [names.slice().reverse(), 'A queue serves the teams in the order in which they came.']])]]),
          part('Takes at which the two helpers serve the same team', [[num('takes that give the same team', same, [
            [3 - same, 'Count the takes where the two rows name the same team, not the takes where they differ.']])]],
            { why: 'Helper A is a stack: each take gives the newest team that waits. Helper B is a queue: each take gives the team that has waited longest. '
              + (same === 3 ? 'Here no more than one team waits at any take, so the two rules give the same team each time.'
                : same ? 'Here they name the same team at the ' + nth[agree[0]] + ' take only.' : 'Here they never name the same team.') })
        ]
      };
    }
  });

  kind('B2.2.4', {
    id: 'sabo', q: 3, land: 1, form: 'Sabo', tag: 'one call', keeps: 'the worked program', bug: true, of: 60,
    make: function (r) {
      var n = r.int(4, 5), teams = r.sample(BIBS, n), back = teams.slice().reverse(), C = PY.court, edits = [[C[1], 'teams = ' + pyList(teams)], ['queue.popleft()', 'queue.pop()']];
      return {
        spec: { lines: edited(C, edits).lines },
        stem: [P('The gecko has changed line 8 of the worked program: it takes with `pop()` now. Tonight ' + n + ' teams wait.'), CODE('court', { edits: edits, mark: [8] })],
        parts: [
          part('What the program prints', [[
            said('the first line of the screen', teams[0] + ' ' + n, [
              [back[0] + ' ' + n, 'Line 6 looks at `queue[0]`, the front of the queue. The changed call comes later.'],
              [teams[0], 'Line 6 prints two things: the front team, then the number of teams.']]),
            seq('then the order on court', back, [[teams, 'That is the order with `popleft()`. On a deque, `pop()` takes from the other end.']])
          ]]),
          part('No error message, and a wrong order', [longBoxes([
            words('the queue has become a', ['stack', 'a stack', 'LIFO'], [
              ['queue', 'A queue serves the team that came first. This one serves the newest team first.'],
              ['list', 'It is a deque still. Which structure serves the newest item first?'],
              ['deque', 'It is a deque still. Which structure serves the newest item first?']], 'stack'),
            held('the team that should complain', teams[0], [[back[0], 'Which team came first and now plays last?']])
          ])], { why: '`pop()` takes the newest team from the back. ' + teams[0] + ' came first and plays last. In Java, `queue.pop()` on a `Queue<String>` does not compile.' })
        ]
      };
    }
  });

  // winner stays, and the loser joins the back. stays, comes: the first match. line: the teams that wait, front first
  function roundRun(stays, comes, line, winners) {
    var q = line.slice(), says = [stays + ' v ' + comes], losers = [];
    winners.forEach(function (w) {
      if (w !== stays && w !== comes) throw new Error(w + ' is not on court');
      var loser = w === stays ? comes : stays;
      q.push(loser);
      losers.push(loser);
      stays = w;
      comes = q.shift();
      says.push(stays + ' v ' + comes);
    });
    return { says: says, line: q, stays: stays, comes: comes, losers: losers };
  }
  function evening(r, names, matches) { // winners drawn by chance for that many matches
    var winners = [], run, i;
    for (i = 0; i < matches; i++) { run = roundRun(names[0], names[1], names.slice(2), winners); winners.push(r.bool() ? run.stays : run.comes); }
    return winners;
  }
  kind('B2.2.4', {
    id: 'round', q: 4, land: 2, form: 'Predict', tag: 'the rule', keeps: 'the queue and its calls', of: 60,
    make: function (r) {
      var waits = r.int(2, 4), names = r.sample(BIBS, waits + 2), line = names.slice(2), minutes = r.pick([4, 5, 6, 8, 10]), winners = evening(r, names, 3);
      var run = roundRun(names[0], names[1], line, winners), R = PY.round, first = run.losers[0], nth = ['second line printed', 'third line', 'fourth line'];
      var edits = [[R[1], 'queue = deque(' + pyList(line) + ')'], [R[2], 'stays = ' + QS(names[0])], [R[3], 'comes = ' + QS(names[1])], [R[5], 'for winner in ' + pyList(winners) + ':']];
      var front = 'Count the teams in front of ' + first + ' when it joins the back: one comes on for each match.';
      var predicted = sameWidth(winners.map(function (w, k) {
        var m = run.says[k + 1].split(' v '), loser = run.losers[k];
        return said('the ' + nth[k], run.says[k + 1], [
          [m[1] + ' v ' + m[0], 'The match is right. Line 13 prints the team that stays on court first.'],
          [loser + ' v ' + m[1], 'The winner stays on. Line 6 holds the winners: who won match ' + (k + 1) + '?'],
          [m[0] + ' v ' + loser, 'The loser joins the back of the line, and the team at the front comes on.']]);
      }));
      return {
        spec: { lines: edited(R, edits).lines, minutes: minutes },
        stem: [P('The winner stays, and the loser joins the back of the line. `stays` is the team that stays on court, and `comes` is the team that comes on. Line 6 holds the winners of three matches. A match lasts ' + minutes + ' minutes.'), CODE('round', { edits: edits })],
        parts: [
          part('Line 5 prints `' + run.says[0] + '`. The next three lines', [predicted], { why: 'The winners are ' + andAll(winners) + '. Each loser joins the back, and the team at the front comes on.' }),
          part('The queue after the loop', [[seq('the queue, front first', run.line, [
            [run.line.slice().reverse(), 'Write the queue with its front on the left: the team that has waited longest.'],
            [[run.comes].concat(run.line), 'One of these teams came on for the last match that is printed: it is on court, not in the line.'],
            [line, 'That is the queue at the start. Each match takes one team from the front and puts one at the back.']])]]),
          part(first + ' loses match 1. How long it sits out', [[
            num('matches that ' + first + ' sits out', waits, [
              [waits + 1, front],
              [waits + 2, front],
              [waits - 1, front]]),
            num('minutes that it waits', waits * minutes, [
              [(waits + 1) * minutes, 'That would be ' + (waits + 1) + ' matches. ' + front],
              [(waits - 1) * minutes, 'That would be ' + many(waits - 1, 'match', 'matches') + '. ' + front],
              [waits, 'A match lasts ' + minutes + ' minutes.']])
          ]], { why: andAll(line) + ' are in front of ' + first + ', and one of them comes on for each match. ' + first + ' is at the front again after match ' + (waits + 1) + ', so it plays in match ' + (waits + 2) + '.' })
        ]
      };
    }
  });

  kind('B2.2.4', {
    id: 'back', q: 5, land: 2, form: 'Gostan', tag: 'the direction', keeps: 'the rule of question 4', of: 60,
    make: function (r) {
      var waits = r.int(2, 3), shown = r.int(5, 6), names = r.sample(BIBS, waits + 2), line = names.slice(2), winners = evening(r, names, shown);
      var run = roundRun(names[0], names[1], line, winners), matches = run.says.slice(0, shown), next = run.comes, lost = shown - waits, last = matches[shown - 1].split(' v ');
      var known = winners.slice(0, shown - 1), stayed = matches.slice(0, shown - 1).map(function (m) { return m.split(' v ')[0]; }), came = matches.slice(1).map(function (m) { return m.split(' v ')[1]; });
      if (run.losers.slice(0, shown - 1).lastIndexOf(next) !== lost - 1) throw new Error('the team that comes on did not lose match ' + lost);
      return {
        spec: { matches: matches, waits: waits },
        stem: [P('Work back from the matches. Another evening, ' + (waits + 2) + ' teams played by the same rule: the winner stays, and the loser joins the back of the line. From match 2 on, the team that stayed on court is named first.'),
          TABLE(['match', 'on court'], matches.map(function (m, i) { return [String(i + 1), m]; }))],
        parts: [
          part('The winners of matches 1 to ' + (shown - 1), [[seq('the winners', known, [
            [stayed, 'Those teams stayed on for each match. The winner of a match is the team that stays on for the next one.'],
            [came, 'Those teams came on from the line. The winner of a match is named first in the next match.']])]],
            { why: 'The team named first in the next match is the winner.' }),
          part('The line at the start', [[seq(waits + ' teams, front first', line, [
            [line.slice().reverse(), 'Front first. The team that came on for match 2 was at the front.'],
            [[names[1]].concat(line.slice(0, -1)), names[1] + ' played in match 1, so it was on court. ' + waits + ' other teams waited.']])]],
            { why: 'The teams that come on in matches 2 to ' + (waits + 1) + ' are the line at the start, front first.' }),
          part('The team that comes on for match ' + (shown + 1), [longBoxes([
            held('the team', next, [
              [last[0], last[0] + ' plays in match ' + shown + ', so it is on court. Which team has waited longest in the line?'],
              [last[1], last[1] + ' plays in match ' + shown + ', so it is on court. Which team has waited longest in the line?'],
              [run.losers[shown - 2], run.losers[shown - 2] + ' lost match ' + (shown - 1) + '. Another team has waited longer.']]),
            num('it has waited since it lost match', lost, [
              [shown, 'The loser of match ' + shown + ' joins the back of the line. The team that comes on is at the front.'],
              [lost + 1, run.losers[lost] + ' lost match ' + (lost + 1) + '. Did a team that is still in the line lose before that?'],
              lost > 1 ? [lost - 1, run.losers[lost - 2] + ' lost match ' + (lost - 1) + ', and it has come on again already, in match ' + shown + '.'] : null])
          ])], { why: 'A loser waits behind ' + waits + ' teams, so it sits out ' + waits + ' matches. The team that comes on for match ' + (shown + 1) + ' lost match ' + lost + '.' })
        ]
      };
    }
  });

  function bufferRun(arrive, late) { // one frame is shown at each tick that has one. late: the frames of a tick count only from the next tick
    var waiting = 0, says = [];
    arrive.forEach(function (n) {
      if (!late) waiting += n;
      if (waiting > 0) { waiting--; says.push('show'); } else says.push('wait');
      if (late) waiting += n;
    });
    return { says: says, left: waiting };
  }
  function showsNew(arrive) { return arrive.map(function (n) { return n > 0 ? 'show' : 'wait'; }); }   // the wrong reading: a frame is shown only at a tick that brings one
  // every evening of six ticks that starts with a frame, brings 3 to 7 frames, freezes at least once and is not read rightly by the wrong reading
  var BUFFERS = (function grow(head) {
    if (head.length === 6) { var t = sum(head), says = bufferRun(head).says; return head[0] > 0 && t >= 3 && t <= 7 && says.indexOf('wait') >= 0 && !sameList(showsNew(head), says) ? [head] : []; }
    return [].concat.apply([], [0, 1, 2, 3].map(function (n) { return grow(head.concat(n)); }));
  })([]);
  kind('B2.2.4', {
    id: 'buffer', q: 8, land: 3, form: 'Zhng it', tag: 'the setting', keeps: 'enqueue and dequeue', list: BUFFERS,
    make: function (r, arrive) {
      var run = bufferRun(arrive), naive = showsNew(arrive), total = sum(arrive);
      var freezes = run.says.filter(function (s) { return s === 'wait'; }).length, shows = 6 - freezes, zeros = arrive.filter(function (n) { return n === 0; }).length;
      var B = PY.buffer, edits = [[B[2], 'arrive = ' + pyList(arrive)]];
      return {
        spec: { lines: edited(B, edits).lines },
        stem: [P('A video arrives in frames, which wait in a queue. At each tick the player shows one frame, or the video freezes. `arrive` holds the number of frames that come in at each of six ticks.'), CODE('buffer', { edits: edits })],
        parts: [
          part('What the program prints', [[seq('the six lines of the screen', run.says, [
            [naive, 'A frame that came earlier waits in the queue. A tick with no new frame can still show one.'],
            [bufferRun(arrive, true).says, 'The frames of a tick arrive before the test of line 7.']])]]),
          part('Freezes, and frames that still wait', [[
            num('times that the video freezes', freezes, [
              [zeros, 'A tick with no new frame freezes only when the queue is empty too.'],
              [shows, 'That is how often a frame is shown. Count the lines that say `wait`.']]),
            num('frames in the queue at the end', run.left, [
              [total, 'One frame leaves the queue at each tick that shows one.'],
              total - 6 >= 0 ? [total - 6, 'A tick that freezes shows no frame, so fewer than six frames were shown.'] : null])
          ]], { why: many(total, 'frame', 'frames') + ' came, and ' + many(shows, 'was', 'were') + ' shown: one at each tick that did not freeze.' })
        ]
      };
    }
  });

  kind('B2.2.4', {
    id: 'moves', q: 9, land: 3, form: 'Why like that?', tag: 'the tools', keeps: 'a plain list, and `pop(0)`', of: 60,
    make: function (r) {
      var n = r.int(4, 6), teams = r.sample(BIBS, n), at = r.int(1, n - 1), team = teams[at], big = r.pick([100, 200, 500, 2000, 5000]), small = r.int(5, 8), all = small * (small - 1) / 2;
      return {
        spec: { teams: teams, team: team, many: big, small: small },
        stem: [P('A plain list can serve as a queue too. Take `teams = ' + pyList(teams) + '`, where `teams.pop(0)` takes out the front team.')],
        parts: [
          part('After one `teams.pop(0)`', [[
            num(QS(team) + ' is at index', at - 1, [[at, team + ' was at index ' + at + '. The front team has gone, and a list keeps no empty place at its front.']]),
            num('teams that have moved one place', n - 1, [
              [n, teams[0] + ' has left the list. Count the teams behind it.'],
              [1, 'Every team behind ' + teams[0] + ' moves up one place, not ' + teams[1] + ' alone.'],
              [0, 'A list keeps no empty place at its front, so the teams behind ' + teams[0] + ' all move up.']])
          ]]),
          part('With ' + nf(big) + ' teams in the list', [[num('teams that one `pop(0)` moves', big - 1, [
            [big, 'The team that leaves does not move up. The teams behind it do.'],
            [1, 'Every team behind the front one moves up one place.']])]]),
          part('To empty a list of ' + small + ' teams from the front, one `pop(0)` at a time', [[num('moves in all', all, [
            [small * (small - 1), 'The list gets shorter. The first call moves ' + (small - 1) + ' teams, the next one ' + (small - 2) + ', and so on.'],
            [small - 1, 'That is the first call alone. Add the moves of every call until the list is empty.'],
            [all + small, 'The team that leaves does not move. The first call moves ' + (small - 1) + ' teams, not ' + small + '.']])]],
            { why: range(0, small).reverse().join(' + ') + ' = ' + all + ' moves. A deque takes its front item off and moves none of the others.' })
        ]
      };
    }
  });
});
