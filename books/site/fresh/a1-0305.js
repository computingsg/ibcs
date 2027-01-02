/* The fresh questions of flat A1.3.5, Multitasking, resource contention and deadlock. Only the page of this flat loads this
   script: see "Fresh questions" in site/README.md. This flat prints no code. tools/fresh/a1_0305.py answers each question
   again with code/banner_table.py, the model that the flat's pages were made from. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, pick = K.pick, P = K.P, TABLE = K.TABLE, nf = K.nf, range = K.range, sum = K.sum;
  // a wrong number without a hint is one that cannot be meant in this question
  function num(label, right, wrong, unit) { return K.num(label, right, wrong.filter(function (t) { return t && t[0] != null && t[1]; }), unit ? { u: unit } : null); }
  // a choice with one hint for every wrong option, or with a hint for each: hints is a text or a function of the option
  function choose(label, options, right, hints) { return pick(label, options, right, options.map(function (o) { return o === right ? null : [o, typeof hints === 'function' ? hints(o) : hints]; })); }
  function and(list) { return list.length < 2 ? list.join('') : list.slice(0, -1).join(', ') + ' and ' + list[list.length - 1]; }
  function flat(lists) { return [].concat.apply([], lists); }
  K.listings('A1.3.5', {}, {});

  // ---------- hands: everybody takes things one at a time, keeps them while waiting, and brings them back after the work ----------
  // wants: [[the things of one, in the order in which they are taken], ...]. A state says how many things each has taken; one more means that the work is done
  function held(wants, state, k) { return state[k] > wants[k].length ? [] : wants[k].slice(0, state[k]); }
  function turn(wants, state, k) {
    var w = wants[k], s = state[k], next = state.slice(), gone = flat(wants.map(function (x, i) { return held(wants, state, i); }));
    if (s === w.length || (s < w.length && gone.indexOf(w[s]) < 0)) next[k]++;
    return next;
  }
  // every state in which nothing can happen any more, over all the orders in which the turns can come
  function ends(wants, state) {
    var seen = {}, todo = [state], out = [], s, news;
    function other(x) { return x.join() !== s.join(); }
    while (todo.length) {
      s = todo.pop();
      if (seen[s.join()]) continue;
      seen[s.join()] = true;
      news = wants.map(function (w, k) { return turn(wants, s, k); }).filter(other);
      if (news.length) todo = todo.concat(news); else out.push(s);
    }
    return out;
  }
  function ready(wants, state) { return state.filter(function (s, k) { return s > wants[k].length; }).length; }
  function zeros(wants) { return wants.map(function () { return 0; }); }
  function canStick(wants) { return ends(wants, zeros(wants)).some(function (s) { return ready(wants, s) < wants.length; }); }

  // ---------- question 1: two days, the same turns, and other orders of the hands ----------
  // On one of the two days both begin with the same thing, and both windows get clean. On the other day the orders are opposite: in 36 of the 60 questions
  // the turns lead into a deadlock, and in 24 one of the two has both things in time
  var THINGS = ['ladder', 'squeegee'], CLEANERS = ['P', 'Q'], DAYS = ['Monday', 'Tuesday'];
  var STUCK = ['PQ', 'QP', 'PQP', 'QPQ', 'PQQ', 'QPP', 'PQPQ', 'PQQP', 'QPQP', 'QPPQ'], QUICK = ['PP', 'QQ', 'PPQ', 'QQP', 'PPQQ', 'QQPP'];
  var HAS = ['nothing', 'only the ladder', 'only the squeegee', 'both things'], WAITS = ['nobody', 'P, for the ladder', 'P, for the squeegee', 'Q, for the ladder', 'Q, for the squeegee', 'both of them'];
  kind('A1.3.5', {
    id: 'order', q: 1, land: 1, form: 'Trace', tag: 'who takes what first', keeps: 'two hands, and two things', list: range(0, 60),
    make: function (r, item) {
      var bad = item % 5 < 3, list = bad ? STUCK : QUICK, at = Math.floor(item / 5) * (bad ? 3 : 2) + item % 5 - (bad ? 0 : 3), more = Math.floor(at / list.length);   // no two questions alike
      var turns = list[at % list.length], odd = item % 2, begin = more % 2, one = Math.floor(more / 2), days;
      function both(first) { return [THINGS[first], THINGS[1 - first]]; }
      days = [[both(begin), both(begin)], [both(one), both(1 - one)]];
      if (odd) days.reverse();
      function day(wants, d) {
        var state = [0, 0], waits = {}, rows = [], i, k, next, opposite = wants[0][0] !== wants[1][0];
        function has(j) { var h = held(wants, state, j); return h.length === 2 ? HAS[3] : h.length ? 'only the ' + h[0] : HAS[0]; }
        function who() { var w = Object.keys(waits); return w.length === 2 ? WAITS[5] : w.length ? CLEANERS[w[0]] + ', for the ' + waits[w[0]] : WAITS[0]; }
        for (i = 0; i < turns.length; i++) {
          k = CLEANERS.indexOf(turns[i]); next = turn(wants, state, k);
          if (next.join() === state.join()) waits[k] = wants[k][state[k]]; else delete waits[k];
          state = next; rows.push([turns[i], has(0), has(1), who().split(',')[0].replace(' of them', '')]);   // short, for a small screen
        }
        var clean = ready(wants, ends(wants, state)[0]), lead = held(wants, state, 0).length === 2 ? 0 : 1;
        var why = clean === 0 ? 'P has the ' + wants[0][0] + ' and needs the ' + wants[0][1] + '. Q has the ' + wants[1][0] + ' and needs the ' + wants[1][1] + '. Neither of them puts anything back, so no window gets clean: that is a deadlock.'
          : opposite ? CLEANERS[lead] + ' has both things before ' + CLEANERS[1 - lead] + ' has any. ' + CLEANERS[lead] + ' cleans a window and puts them back, and then ' + CLEANERS[1 - lead] + ' can take them.'
          : 'Both begin with the ' + wants[0][0] + '. Whoever has it finds the ' + wants[0][1] + ' free, because the other one has empty hands. So both windows get clean, one after the other.';
        return part(DAYS[d] + ', after the turns ' + turns.split('').join(', '), [
          { f: CLEANERS.map(function (c, j) { return choose(c + ' has', HAS, has(j), c + ': which of the turns are turns of ' + c + ', and was the next thing still there?'); })
              .concat([choose('who waits', WAITS, who(), function (o) { return o === WAITS[0] ? 'Who had a turn and found the next thing gone?' : o === WAITS[5] ? 'Did each of the two have a turn in which the next thing was gone?' : who() === WAITS[5] ? 'Is this the only one who waits?' : 'Did this cleaner have a turn in which this thing was gone?'; })]),
            why: 'Play the turns one by one, as in the table.' },
          { f: [num('windows that get clean in the end', clean, [[2 - clean, clean ? 'Who has both things, or can still get them?' : 'Who of the two can still get a second thing?'], [1, clean ? 'Where are the two things when the first window is clean?' : 'Does one of the two ever have both things?']])], why: why }
        ], { show: [TABLE(['turn', 'P has', 'Q has', 'who waits'], rows)] });
      }
      return {
        spec: { turns: turns, days: days },
        stem: [
          P('Two window cleaners, P and Q, share one ladder and one squeegee. Each of them has one window to clean and needs both things for it. In a turn, a cleaner takes the next thing. If it is gone, the cleaner waits and keeps what they already have.'),
          P('A cleaner who has both things cleans the window in the next turn and puts both things back. The table shows who takes what first on two days.'),
          TABLE(['day', 'P takes', 'Q takes'], days.map(function (w, d) { return [DAYS[d]].concat(w.map(function (x) { return 'the ' + x[0] + ', then the ' + x[1]; })); })),
          P('On both days, the turns begin in this order: ' + turns.split('').join(', ') + '. After that, they can come in any order.')
        ],
        parts: days.map(day)
      };
    }
  });

  // ---------- question 2: four scenes, and what kind of wait each of them is ----------
  // Each of the three kinds comes at least once in every question, and each comes twice in 20 of the 60
  var KINDS = ['contention', 'starvation', 'deadlock'];
  var SCENES = [
    ['pump', 0, 'Five cyclists reach the only air pump of a rest stop at the same time. Each of them needs it for a minute and then passes it on.'],
    ['sounds', 0, 'Two apps want to play a sound at the same moment. The second sound begins when the first one is over.'],
    ['trolley', 0, 'Three crews want the one trolley for their boats. Each crew brings it back as soon as its boat is on the water.'],
    ['log', 0, 'Two programs want to write into the same log file. The operating system lets one of them write its line, and then the other.'],
    ['plotter', 0, 'Two people in an office send a poster to the same plotter. It draws the second poster after the first one.'],
    ['packets', 0, 'Three processes want the network card. Each of them may send one packet, and then it is the turn of the next one.'],
    ['needle', 0, 'Two dancers have to mend a shoe, and there is one needle. One of them sews, and the other one waits for the needle.'],
    ['tap', 0, 'A whole school class arrives at the only tap of a campsite. The line is long, but it moves.'],
    ['core', 1, 'A process with a low priority is ready. New processes with a higher priority come all the time, and the core always goes to them.'],
    ['ferry', 1, 'On a ferry, cars with a booking drive on first. They keep coming, and a van without a booking has been on the quay since the morning.'],
    ['violins', 1, 'A violin maker always takes the shortest repair next. Short ones come in every day, and a broken double bass has been there for a year.'],
    ['disk', 1, 'A disk always serves the request that is nearest to its head. Requests for the same corner keep coming, and one for the far edge is passed over every time.'],
    ['oven', 1, 'A bakery bakes the largest order first. Large orders come in every hour, and the order for one small loaf is never next.'],
    ['translator', 1, 'A translation service serves those who pay first. There are always some of them, and a free request has been waiting for a week.'],
    ['telescope', 1, 'A telescope turns to every sudden flash at once. There is a flash every night, and the photo of a quiet moon is put off again and again.'],
    ['tow', 1, 'At a tow rope for sledges, children with a season ticket go first. They come back after every ride, and a child with a single ticket is still at the bottom.'],
    ['tractors', 2, 'Two tractors meet in the middle of a bridge with one lane. Each driver waits until the other one has left the bridge.'],
    ['prices', 2, 'Process A has locked the file of the customers and asks for the prices. Process B has locked the prices and asks for the customers.'],
    ['brush', 2, 'One painter has the brush and waits for the paint. The other one has the paint and waits for the brush. Both hold on to what they have.'],
    ['scores', 2, 'Three musicians want to swap their scores. Each of them gives a score away only after the next one has given theirs.'],
    ['game', 2, 'In a game, one thread has locked the map and needs the list of players. Another one has locked the list and needs the map.'],
    ['stamp', 2, 'A seller sends a rare stamp only when the money is there. The buyer sends the money only when the stamp is there.'],
    ['backup', 2, 'The backup has locked the disk and waits for the database. The database waits for the disk and does not unlock its own files before that.'],
    ['messages', 2, 'Two programs talk over a network. Each of them waits for a message of the other one before it sends its own.']
  ];
  kind('A1.3.5', {
    id: 'wait', q: 2, land: 1, form: 'Compare', tag: 'the wait', keeps: 'somebody has to wait', list: range(0, 60),
    make: function (r, item) {
      var four = r.shuffle(flat([0, 1, 2].map(function (k) { return r.sample(SCENES.filter(function (s) { return s[1] === k; }), k === item % 3 ? 2 : 1); })));
      var ASK = [[null, 'When does the wait end?', 'How could this wait end by itself?'], ['Does everybody get a turn in the end?', null, 'Is there somebody here who is served all the time?'], ['Does the one who has the thing wait for somebody as well?', 'Do the others have to wait as well, and for whom?', null]];
      function hint(s, o) { return ASK[KINDS.indexOf(o)][s[1]]; }
      var WHY = ['Somebody has to wait, and the wait ends: the thing is passed on.', 'Others are always served first, so for one of them the wait does not end. The others go on.', 'Each of them keeps what another one of them needs, so nobody can go on.'];
      return {
        spec: { scenes: four.map(function (s) { return s[0]; }) },
        stem: [
          P('In each scene, somebody has to wait. Call it contention if more than one wants a thing and everybody gets it in the end. If not, it is starvation or a deadlock.'),
          TABLE(['scene', 'what happens'], four.map(function (s, i) { return [String(i + 1), s[2]]; }))
        ],
        parts: [part('What is it?', four.map(function (s, i) {
          return { f: [choose('scene ' + (i + 1), KINDS, KINDS[s[1]], function (o) { return 'Scene ' + (i + 1) + ': ' + hint(s, o).charAt(0).toLowerCase() + hint(s, o).slice(1); })], why: 'Scene ' + (i + 1) + ': ' + WHY[s[1]].charAt(0).toLowerCase() + WHY[s[1]].slice(1) };
        }))]
      };
    }
  });

  // ---------- question 3: the order of the turns that gets everybody stuck ----------
  // Three of the four groups can close a ring. In 30 questions the fourth one begins with a thing that the ring needs, and in 30 with the thing that nobody in the ring needs
  var TOOLS = ['balance', 'burner', 'stopwatch', 'thermometer'], GROUPS = ['K', 'L', 'M', 'N'];
  var CAN = ['yes, with some orders of the turns', 'no, with no order of the turns'];
  kind('A1.3.5', {
    id: 'three', q: 3, land: 2, form: 'Sabo', tag: 'the number of teams', keeps: 'things taken in turns', bug: true, list: range(0, 60),
    make: function (r, item) {
      var t, g, wants, ring, fourth, ok, trios, holder, changes, x;
      function turned(w) { return w.slice().reverse(); }
      function with_(set) { return wants.map(function (w, k) { return set.indexOf(k) >= 0 ? turned(w) : w; }); }
      function afterTurns(order) { return order.reduce(function (s, k) { return turn(wants, s, k); }, zeros(wants)); }
      function lost(order) { return ends(wants, afterTurns(order)).every(function (s) { return ready(wants, s) === 0; }); }
      do {
        t = r.shuffle(TOOLS); g = r.shuffle(range(0, 4)); ring = g.slice(0, 3); fourth = g[3]; wants = [];
        ring.forEach(function (k, i) { wants[k] = [t[i], t[(i + 1) % 3]]; });
        x = t[r.int(0, 2)]; wants[fourth] = item % 2 ? [t[3], x] : [x, t[3]];
        trios = {};
        range(0, 4).forEach(function (a) { range(0, 4).forEach(function (b) { range(0, 4).forEach(function (c) { if (a !== b && b !== c && a !== c && lost([a, b, c])) { var key = [a, b, c].sort().join(''); trios[key] = (trios[key] || 0) + 1; } }); }); });
        ok = Object.keys(trios).length === 1 && trios[ring.slice().sort().join('')] === 6;
        var inAlphabet = wants.map(function (w) { return w.slice().sort(); });
        var pool = GROUPS.map(function (n, k) { return ['only group ' + n + ' turns its order round', with_([k]), k === fourth ? 'the ring of ' + and(ring.slice().sort().map(function (j) { return GROUPS[j]; })) + ' is still there.'
          : n + ' and ' + GROUPS[ring[(ring.indexOf(k) + 1) % 3]] + ' now begin with the same thing, so one of them waits with empty hands, and the ring is open.'];
        }).concat([['all four groups turn their orders round', with_([0, 1, 2, 3]), 'the ring now runs the other way round, but it is still a ring.'],
          ['every group first takes the thing that comes first in the alphabet', inAlphabet, 'nobody who has the later thing of a pair waits for the earlier one, so no ring can close.']]);
        changes = r.sample(pool, 4).map(function (c) { return { say: c[0], yes: canStick(c[1]), why: c[2] }; });
        ok = ok && changes.some(function (c) { return c.yes; }) && changes.some(function (c) { return !c.yes; });
      } while (!ok);
      holder = {}; ring.forEach(function (k) { holder[wants[k][0]] = k; });
      var waitsFor = wants.map(function (w, k) { return ring.indexOf(k) >= 0 ? holder[w[1]] : holder[x]; }), names = ring.slice().sort().map(function (k) { return GROUPS[k]; });
      function ask(c) { return choose(c.say, CAN, CAN[c.yes ? 0 : 1], 'Write down the four new orders. Are there groups that form a ring, so that each of them begins with what another one needs second?'); }
      return {
        spec: { wants: wants, changes: changes.map(function (c) { return c.say; }) },
        stem: [
          P('In a science lesson, four groups share one balance, one burner, one stopwatch and one thermometer. Each group needs two of these things at the same time. In a turn, a group takes its next thing. If that thing is gone, the group keeps what it has and waits. It brings its two things back after the experiment.'),
          TABLE(['group', 'takes first', 'takes then'], wants.map(function (w, k) { return [GROUPS[k], w[0], w[1]]; }))
        ],
        parts: [
          part('The worst start: the first three turns go to three groups, and after that no group can ever finish', [{ f: [(function () {
            var f = K.seq('the three groups, in any order', names, range(0, 4).filter(function (k) { return ring.indexOf(k) >= 0; }).map(function (k) {
              var has = names.filter(function (n) { return n !== GROUPS[k]; }).concat(GROUPS[fourth]).sort(), open = ring[(ring.indexOf(k) + 2) % 3];
              return [has, wants[fourth][0] === t[3] ? 'After these three turns, is there a group whose second thing is still there?' : 'Which of these groups finds its second thing still there?'];
            }));
            f.set = true; return f;
          })()], why: and(ring.map(function (k) { return GROUPS[k] + ' has the ' + wants[k][0]; })) + '. Each of them needs next what another one of them has.' }]),
          part('Now every group tries to go on. Who has the thing that it waits for?', [GROUPS.map(function (n, k) {
            return choose('the thing that ' + n + ' waits for is with', GROUPS.filter(function (m) { return m !== n; }), GROUPS[waitsFor[k]], n + ': which thing does it need next, and which group took that one first?');
          })], { why: GROUPS.map(function (n, k) { return n + ' waits for the ' + (ring.indexOf(k) >= 0 ? wants[k][1] : x) + ', which ' + GROUPS[waitsFor[k]] + ' has.'; }).join(' ') }),
          part('One change, and the lesson begins again. Can groups still get stuck?', [[ask(changes[0]), ask(changes[1])], [ask(changes[2]), ask(changes[3])]], {
            show: [TABLE(['the change', 'stuck?', 'why'], changes.map(function (c) { return [c.say, c.yes ? 'yes' : 'no', c.why]; }))], why: 'A deadlock needs a ring. Look for it in the new orders.' })
        ]
      };
    }
  });

  // ---------- question 4: one question at a time, or all at once ----------
  // The answers take different times. In 30 of the 60 questions the last answer in plan B belongs to the last question, and in 30 to an earlier one
  var ABOUT = ['the sunset', 'the bridges', 'the ferries', 'the tides', 'the storms', 'the locks'];
  kind('A1.3.5', {
    id: 'plan', q: 4, land: 2, form: 'Why like that?', tag: 'the plan', keeps: 'one core, and work that waits', list: range(0, 60),
    make: function (r, item) {
      var n = 3 + item % 3, last = Math.floor(item / 3) % 2 === 0, c, w, asks, starts, there, end, ok, names = r.sample(ABOUT, n), most;
      do {
        c = r.pick([2, 3, 4, 5, 6, 8, 10]); w = range(0, n).map(function () { return 5 * r.int(4, 30); });
        starts = range(0, n).map(function (k) { return k * c; }); there = starts.map(function (s, k) { return s + c + w[k]; }); end = Math.max.apply(null, there); most = Math.max.apply(null, w);
        ok = there.filter(function (x) { return x === end; }).length === 1 && (there[n - 1] === end) === last && w.every(function (x, k) { return w.indexOf(x) === k; }) && w[n - 1] > c;
      } while (!ok);
      var total = n * c + sum(w), onePlan = range(0, n).map(function (k) { return k * c + sum(w.slice(0, k)); }), slow = there.indexOf(end);
      asks = names.map(function (x, k) { return [x, w[k]]; });
      return {
        spec: { ask: c, answers: asks },
        stem: [
          P('An app of a rowing club asks ' + ['three', 'four', 'five'][n - 3] + ' servers. The only core needs ' + c + ' ms to prepare each question. Then the answer takes its time, and the core is not needed for it. Reading an answer takes no time here.'),
          TABLE(['the question about', 'the answer takes'], asks.map(function (a) { return [a[0], a[1] + ' ms']; })),
          P('Plan A: the core prepares the next question only when the answer to the one before is there. Plan B: the core prepares all the questions one right after the other. Both plans keep the order of the table.')
        ],
        parts: [
          part('Plan B, in ms from the start', [
            { f: [K.seq('the core begins with each question at', starts, [[onePlan, 'Those are the times of plan A. Does the core wait for an answer in plan B?'], [starts.map(function (s) { return s + c; }), 'That is when each question is ready. When does the core begin with it?']])], why: 'Each question takes ' + c + ' ms of the core, and the next one begins at once.' },
            { f: [K.seq('the answers are there at, in the order of the table', there, [[starts.map(function (s, k) { return s + w[k]; }), 'How long does the core need before a question is on its way?'], [w, 'That is how long each answer takes. From which moment on?'], [onePlan.map(function (s, k) { return s + c + w[k]; }), 'Those are the times of plan A.'],
              [there.slice().sort(function (a, b) { return a - b; }), 'Keep the order of the table.']])], why: there.map(function (x, k) { return starts[k] + ' + ' + c + ' + ' + w[k] + ' = ' + x; }).join(', ') + '.' }]),
          part('When all the answers are there', [[
            choose('plan B: the last answer is the one about', names, names[slow], 'Compare the times in your second list.'),
            num('plan B: all the answers are there after', end, [[there[n - 1], 'That is the answer to the last question. Does one come later?'], [n * c + most, 'The slowest answer: when was its question ready?'], [total, 'That is plan A.'], [n * c + sum(w) - c * (n - 1), 'In plan B, several servers work at the same time.']], 'ms'),
            num('plan A: all the answers are there after', total, [[sum(w), 'How long does the core need for its questions?'], [c + sum(w), 'How many questions does the core prepare?'], [end, 'That is plan B.'], [n * c + most, 'In plan A, does the core go on while a server works?']], 'ms')]],
            { why: 'Plan B: the largest number of the second list is ' + end + '. Plan A: ' + n + ' × ' + c + ' + ' + w.join(' + ') + ' = ' + total + '.' }),
          part('The time in which the core has nothing to do, until all the answers are there', [[
            num('plan A: the core waits for', sum(w), [[total, 'That is the whole time. How long does the core work?'], [n * c, 'That is how long the core works.'], [end - n * c, 'That is plan B.'], [total - c, 'How many questions does the core prepare?']], 'ms'),
            num('plan B: the core waits for', end - n * c, [[end, 'That is the whole time. How long does the core work?'], [n * c, 'That is how long the core works.'], [0, 'Which answers are missing when the last question is ready?'], [sum(w), 'That is plan A.'], [end - c, 'How many questions does the core prepare?']], 'ms')]],
            { why: 'In both plans the core works for ' + n + ' × ' + c + ' = ' + n * c + ' ms. Plan B puts the waits for the servers on top of one another: ' + total + ' \u2212 ' + end + ' = ' + (total - end) + ' ms are saved.' })
        ]
      };
    }
  });

  // ---------- question 5: four rules, and the condition that each of them breaks ----------
  // The four rules break four different conditions in 20 questions, three in 20 and two in 20
  var NEEDS = ['mutual exclusion', 'hold and wait', 'no pre-emption', 'circular wait'];
  var ACTS = [
    ['pricelist', 0, 'All programs may read the price list at the same time.'],
    ['lamp', 0, 'One big lamp takes the place of the hand lamp, and it lights all the benches at once.'],
    ['settings', 0, 'Any number of apps may look into the settings at the same moment.'],
    ['speaker', 0, 'The studio puts up a loudspeaker in place of its headphones, so that everybody hears the song at once.'],
    ['wallmap', 0, 'The map hangs on the wall, and all the guides can look at it together.'],
    ['lyrics', 0, 'The words of the song are on a screen that the whole choir can see.'],
    ['pipe', 1, 'A glassblower takes the pipe and the mould together, or neither of them.'],
    ['names', 1, 'A process names all the files that it needs, and it gets all of them in one step or none.'],
    ['secondtool', 1, 'Whoever wants another tool first has to bring back the one that they have.'],
    ['oars', 1, 'The boathouse hands out oars and life jackets only together.'],
    ['memory', 1, 'A program may ask for memory only while it has none.'],
    ['tables', 1, 'A program begins only when all the tables that it needs are free, and then it locks them in one step.'],
    ['fiveseconds', 2, 'After five seconds, the operating system takes a lock away and gives it to the next process.'],
    ['cutter', 2, 'Anyone who has the laser cutter and does not cut loses it to the next in the line.'],
    ['urgent', 2, 'A more urgent process may take a lock away from a less urgent one.'],
    ['swap', 2, 'The operating system may take memory away from a waiting process and give it back later.'],
    ['glue', 2, 'The teacher may take the glue from a table that is only waiting and hand it to another table.'],
    ['rollback', 2, 'If a program waits too long, the database takes its locks away, and the program has to begin again.'],
    ['alphabet', 3, 'Every process locks its files in the order of the alphabet.'],
    ['numbers', 3, 'The tools have numbers, and nobody may ask for a smaller number than one that they have.'],
    ['saw', 3, 'Everybody in the workshop takes the saw before the plane.'],
    ['customers', 3, 'Every program locks the table of customers before the table of orders.'],
    ['scale', 3, 'In the bakery, everybody takes the scale before the mixer.'],
    ['floors', 3, 'Every guard takes the keys of the museum in the same order, from the cellar to the roof.']
  ];
  kind('A1.3.5', {
    id: 'cards', q: 5, land: 2, form: 'Zhng it', tag: 'the rule of the desk', keeps: 'four conditions', list: range(0, 60),
    make: function (r, item) {
      var order = r.shuffle(range(0, 4)), of = [[0, 1, 2, 3], [0, 0, 1, 2], [0, 0, 1, 1]][item % 3].map(function (k) { return order[k]; }), used = [], four;
      four = r.shuffle(of.map(function (k) { var a = r.pick(ACTS.filter(function (x) { return x[1] === k && used.indexOf(x) < 0; })); used.push(a); return a; }));
      var ASK = ['can two use the thing at the same moment under this rule?', 'does the rule stop somebody from having one thing while they wait for another?', 'is a thing taken away from somebody who still has it?', 'does the rule fix which thing comes first and which comes later?'];
      var WHY = ['more than one can use the thing at the same moment.', 'nobody has one thing and waits for another.', 'a thing can be taken away from the one who has it.', 'everybody takes the things in the same order, so no ring can close.'];
      return {
        spec: { rules: four.map(function (a) { return a[0]; }) },
        stem: [
          P('A deadlock needs four conditions at the same time: mutual exclusion, hold and wait, no pre-emption and circular wait. Each of these rules makes one of them impossible. The same condition can come more than once.'),
          TABLE(['rule', 'what it says'], four.map(function (a, i) { return [String(i + 1), a[2]]; }))
        ],
        parts: [part('The condition that each rule breaks', four.map(function (a, i) {
          return { f: [choose('rule ' + (i + 1), NEEDS, NEEDS[a[1]], function (o) { return 'Rule ' + (i + 1) + ': ' + ASK[NEEDS.indexOf(o)]; })], why: 'Rule ' + (i + 1) + ': ' + WHY[a[1]] };
        }))]
      };
    }
  });

  // ---------- question 7: a list of files ----------
  // The ring has 2 processes in 20 questions, 3 in 20 and 4 in 20. One process is stuck behind it, and one waits for a process that can work
  var JOBS = ['Check', 'Copy', 'Costs', 'Export', 'Mail', 'Print', 'Render', 'Viewer'], FILES = ['cellar', 'colours', 'garden', 'heating', 'kitchen', 'plan', 'prices', 'roof', 'walls', 'windows'];
  var YESNO = ['yes', 'no'];
  kind('A1.3.5', {
    id: 'list', q: 7, land: 2, form: 'Translate', tag: 'the picture', keeps: 'who has what, and who waits', list: range(0, 60),
    make: function (r, item) {
      var size = 2 + item % 3, n = [5, 6, 7][item % 3] + (size === 2 ? r.int(0, 1) : 0), who = r.sample(JOBS, n), files = r.shuffle(FILES), has = {}, waits = {}, ring = who.slice(0, size), behind = who[size], later = who[size + 1], free = who[size + 2];
      who.forEach(function (p) { has[p] = [files.pop()]; });
      ring.forEach(function (p, i) { waits[p] = has[ring[(i + 1) % size]][0]; });
      waits[behind] = has[r.pick(ring)][0]; waits[later] = has[free][0];
      // two or three of them have a second file, for which nobody waits
      r.sample(who, Math.min(files.length, r.int(2, 3))).forEach(function (p) { has[p] = r.shuffle(has[p].concat(files.pop())); });
      var rows = who.slice().sort(), holder = {}; who.forEach(function (p) { has[p].forEach(function (f) { holder[f] = p; }); });
      var asked = r.shuffle([r.pick(ring), behind, later]), twice = r.shuffle([[r.pick(ring), r.pick([behind, later, free])], [r.pick(ring), behind], [behind, free], r.sample(ring, 2)][item % 4]);
      var sorted = ring.slice().sort();
      function helps(p) { return ring.indexOf(p) >= 0; }
      var set = K.seq('the processes of the ring, in any order', sorted, [[sorted.concat(behind).sort(), 'Does somebody in the ring wait for each of these processes?'], [sorted.concat(later).sort(), 'Follow each wait: whose file is it, and what does that process wait for?']]);
      set.set = true;
      return {
        spec: { rows: rows.map(function (p) { return [p, has[p], waits[p] || null]; }), asked: asked, ended: twice },
        stem: [
          P('In the office of an architect, ' + ['five', 'six', 'seven'][n - 5] + ' processes work on the files of one house. This list shows which files each process has locked, and for which file it waits. A process that does not wait goes on, and it unlocks its files when it is done.'),
          TABLE(['process', 'has locked', 'waits for'], rows.map(function (p) { return [p, has[p].join(', '), waits[p] || 'nothing']; }))
        ],
        parts: [
          part('Who has the file that this process waits for?', [asked.map(function (p) { return choose(p + ' waits for a file that is with', rows.filter(function (x) { return x !== p; }), holder[waits[p]], p + ': which file does it wait for, and in which row is that file locked?'); })],
            { why: asked.map(function (p) { return p + ' waits for ' + waits[p] + ', which ' + holder[waits[p]] + ' has locked.'; }).join(' ') }),
          part('The processes that wait for one another in a ring', [[set]], { why: ring.map(function (p) { return p + ' waits for ' + holder[waits[p]]; }).join(', ') + '. That closes the ring.' }),
          part('Two more processes wait', [
            { f: [choose('stuck for ever, and not in the ring', rows, behind, function (o) { return ring.indexOf(o) >= 0 ? 'That one is stuck. Does somebody in the ring wait for it?' : o === later ? 'Who has the file, and does that process wait as well?' : 'Does this process wait for anything?'; })], why: behind + ' waits for ' + holder[waits[behind]] + ', which is in the ring.' },
            { f: [choose('waits, and the wait will end', rows, later, function (o) { return ring.indexOf(o) >= 0 || o === behind ? 'Who has the file, and can that process finish?' : 'Does this process wait for anything?'; })], why: later + ' waits for ' + free + ', which does not wait and unlocks its files when it is done.' }]),
          part('The operating system ends one process and frees its files. Can all the others go on in the end?', [twice.map(function (p) { return choose('it ends only ' + p, YESNO, YESNO[helps(p) ? 0 : 1], helps(p) ? 'Who waits for a file of ' + p + '? Follow the waits from there.' : 'Is the ring open when ' + p + ' is gone?'); })],
            { why: twice.map(function (p) { return p + (helps(p) ? ' is in the ring: its files are free, and the others go on one after another.' : ' is not in the ring, so the ring stays as it is.'); }).join(' ') })
        ]
      };
    }
  });

  // ---------- question 9: every order of the steps ----------
  // In 30 questions the two processes lock the files in opposite orders. In 10 there is a harmless step as well, in 10 both keep to one order, and in 10 one of them unlocks before it asks again
  var SAIL = ['customers', 'sails'], ENDS = ['a deadlock', 'both finish'], EVER = ['in no order of the steps', 'in some orders, but not in all', 'in every order of the steps'];
  kind('A1.3.5', {
    id: 'steps', q: 9, land: 3, form: 'Can or not?', tag: 'the proof', keeps: 'two processes and two files', list: range(0, 60),
    make: function (r, item) {
      var way = ['opposite', 'opposite', 'opposite', 'harmless', 'same', 'early'][item % 6], a = r.int(0, 1), b = way === 'same' ? a : 1 - a, lazy = r.int(0, 1);
      // a process: its steps, each a list of what it does: +file locks, -file unlocks. An empty step touches no file
      function plan(first, kind) {
        var x = SAIL[first], y = SAIL[1 - first];
        return kind === 'early' ? [['+' + x, '-' + x], ['+' + y, '-' + y]] : (kind === 'harmless' ? [[]] : []).concat([['+' + x], ['+' + y, '-' + x, '-' + y]]);
      }
      function two(f, g, h) { return [plan(f, h === 0 ? way : ''), plan(g, h === 1 ? way : '')]; }
      var now = two(a, b, way === 'harmless' || way === 'early' ? lazy : -1);
      function orders(p) {   // every way to lay the steps of Q between those of P
        function lay(i, j) { return i === p[0].length && j === p[1].length ? [''] : (i < p[0].length ? lay(i + 1, j).map(function (t) { return 'P' + t; }) : []).concat(j < p[1].length ? lay(i, j + 1).map(function (t) { return 'Q' + t; }) : []); }
        return lay(0, 0);
      }
      function stuck(p, order) {   // plays one order. A step that finds its file locked waits, and the later steps of that process wait with it
        var lock = {}, at = [0, 0], due = [0, 0];
        function go() {
          var moved = false;
          [0, 1].forEach(function (k) {
            if (at[k] >= due[k]) return;
            var s = p[k][at[k]], f = s.length && s[0].charAt(0) === '+' ? s[0].slice(1) : null;
            if (f && lock[f] != null && lock[f] !== k) return;
            s.forEach(function (x) { lock[x.slice(1)] = x.charAt(0) === '+' ? k : null; }); at[k]++; moved = true;
          });
          if (moved) go();
        }
        order.split('').forEach(function (l) { due[l === 'P' ? 0 : 1]++; go(); });
        return at[0] < p[0].length || at[1] < p[1].length;
      }
      var all = orders(now), bad = all.filter(function (o) { return stuck(now, o); }), good = all.filter(function (o) { return !stuck(now, o); });
      var runs = r.shuffle(bad.length ? r.sample(bad, item % 4 < 2 ? 2 : 1).concat(r.sample(good, item % 4 < 2 ? 1 : 2)) : r.sample(good, 3));
      var fourth = all.filter(function (o) { return runs.indexOf(o) < 0; }); runs = r.shuffle(runs.concat(r.pick(fourth)));
      function names(o) { var c = { P: 0, Q: 0 }; return o.split('').map(function (l) { c[l]++; return l + c[l]; }).join(', '); }
      function step(k, i) {
        var s = now[k][i], x = s.length ? 'the file `' + s[0].slice(1) + '`' : '';
        return s.length === 0 ? 'reads the clock and touches no file' : s.length === 1 ? 'locks ' + x + ' and reads it' : s.length === 2 ? 'locks ' + x + ', ' + (i ? 'writes into it' : 'reads it') + ', and unlocks it' : 'locks ' + x + ' too, writes, and unlocks both files';
      }
      // the changes, and what becomes of the program after each of them
      var early = way === 'early', CH = [
        ['only P turns its order round', two(1 - a, b, way === 'harmless' || early ? lazy : -1)], ['only Q turns its order round', two(a, 1 - b, way === 'harmless' || early ? lazy : -1)], ['both turn their orders round', two(1 - a, 1 - b, way === 'harmless' || early ? lazy : -1)],
        ['Q unlocks its first file before it asks for the second one', [now[0], plan(b, 'early')]], ['P unlocks its first file before it asks for the second one', [plan(a, 'early'), now[1]]]
      ].filter(function (c, i) { return !early || (i < 3 ? true : i === 3 ? lazy === 0 : lazy === 1); });
      CH = CH.map(function (c) { var o = orders(c[1]), m = o.filter(function (x) { return stuck(c[1], x); }).length; return { say: c[0], k: m === 0 ? 0 : m < o.length ? 1 : 2 }; });
      var never = CH.filter(function (c) { return c.k === 0; }), some = CH.filter(function (c) { return c.k > 0; });
      var two_ = some.length && item % 4 ? r.shuffle([r.pick(never), r.pick(some)]) : r.sample(CH, 2);   // most questions have a change that mends nothing, or spoils something
      var count = bad.length, holds = early ? (lazy ? 'Q' : 'P') + ' never has one file while it asks for the other one, so it cannot be part of a ring.' : way === 'same' ? 'Both processes lock the same file first. Whoever is second waits with empty hands.' : null;
      return {
        spec: { p: now[0], q: now[1], runs: runs, changes: two_.map(function (c) { return c.say; }) },
        stem: [
          P('The program of a sailmaker keeps two files, `customers` and `sails`. Two of its processes, P and Q, can run at the same time. These are their steps:'),
          TABLE(['step', 'what the process does'], flat(['P', 'Q'].map(function (l, k) { return now[k].map(function (s, i) { return [l + (i + 1), l + ' ' + step(k, i)]; }); }))),
          P('The operating system can switch between the two after every step. If a file is locked by the other process, the step waits until the file is free, and the later steps of that process wait with it.')
        ],
        parts: [
          part('Four test runs. How do they end?', [[0, 1], [2, 3]].map(function (pair) {
            return { f: pair.map(function (i) { return choose(names(runs[i]), ENDS, ENDS[stuck(now, runs[i]) ? 0 : 1], names(runs[i]) + ': which files does each process have after the first two steps, and what does it ask for next?'); }),
              why: pair.map(function (i) { return names(runs[i]) + ': ' + (stuck(now, runs[i]) ? 'each process has one file and asks for the other one.' : count ? 'one process is done with its files before the other one locks any.' : 'nobody waits for ever.'); }).join(' ') };
          })),
          part('Each process does its own steps in order. So there are ' + all.length + ' possible orders in all', [[num('orders that end in a deadlock', count, [[all.length, 'Is there an order in which one process is done before the other one begins?'], [0, count ? 'What if both have their first file before either asks for the second one?' : null], [good.length, count ? 'Those are the orders in which both finish.' : null], [count ? 1 : 2, count ? 'After both have locked a file, the next steps can come in more than one order.' : 'Write down who has which file after each step. Does each of the two ever keep a file that the other one waits for?'], [count ? 2 : 4, count ? 'Which of the two locks its file first? That can be either of them.' : 'Play one of these orders to its end. Does a process wait for ever?']])]],
            { why: count ? 'Both finish only if one process is done with its files before the other one locks any. That is so in ' + good.length + ' of the ' + all.length + ' orders. The other ' + count + ' end in a deadlock, so a few good test runs are no proof.' : holds + ' So no order can end in a deadlock.' }),
          part('One change in the steps above. When can P and Q get stuck then?', [two_.map(function (c) { return choose(c.say, EVER, EVER[c.k], 'Write down the new steps. Does each process have a file when it asks for the one that the other has?'); })],
            { why: two_.map(function (c) { return 'If ' + c.say + ': ' + (c.k === 0 ? 'the two can never wait for each other.' : 'each of them can have the file that the other one asks for next.'); }).join(' ') })
        ]
      };
    }
  });
});
