/* The fresh questions of unit B4.1.2, Evaluating linked lists. Only the page of this unit loads this script: see "Fresh questions"
   in site/README.md. tools/fresh/b4_0102.py answers each question again from the nodes of code/barber_queue.py. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, seq = K.seq, P = K.P, TABLE = K.TABLE, LINES = K.LINES, nf = K.nf, many = K.many, sum = K.sum, range = K.range;

  // the printed walk that takes the node at place k out of a list
  var AFTER = {
    py: ['before = None', 'here = first', 'for i in range(1, k):', '    before = here', '    here = here.next', 'before.next = here.next'],
    jv: ['Person before = null;', 'Person here = first;', 'for (int i = 1; i < k; i++) {', '    before = here;', '    here = here.next;', '}', 'before.next = here.next;']
  };
  var CODE = K.listings('B4.1.2', { after: AFTER.py }, { after: AFTER.jv });

  function mix(rows) { var out = []; rows.forEach(function (x) { range(0, x[1]).forEach(function () { out.push(x[0]); }); }); return out; }   // [[item, how many], ...]
  function BOTH(py, jv, cap) { var b = LINES(py, cap); b.java = { lines: jv }; return b; }
  function ADT(item) { return { t: 'adt', items: [item] }; }
  // a linked list as a row of boxes, narrow enough for a phone
  function ROWED(values, cap, more) {
    var it = { p: 'list', values: values, cells: true, w: 12.2, gap: 4.5, 'start-w': 9, 'end-w': 9.5, cap: cap }, key;
    for (key in more || {}) it[key] = more[key];
    return ADT(it);
  }
  function anyOrder(f) { f.set = true; return f; }
  function code(x) { return '`' + x + '`'; }
  function without(list, x) { return list.filter(function (y) { return y !== x; }); }

  // ---------- question 1: three events one after another ----------
  // Six sorts of event, each 30 times among the 180: the first, a middle or the last one is cut (F, M, L); a new one comes in front of
  // the first, in front of a later one, or to the end (f, m, e). No question has the same sort twice, and each has a cut and a newcomer
  var STUNTS = ['ramp', 'fire', 'wall', 'rope', 'bike', 'tyre', 'tank', 'pole', 'cage', 'hoop', 'boat', 'net'];
  var THREE = (function () {
    var sorts = 'FMLfme'.split(''), sets = [], turns = [[0, 1, 2], [1, 2, 0], [2, 0, 1], [0, 2, 1], [2, 1, 0], [1, 0, 2]], out = [];
    sorts.forEach(function (a, i) { sorts.slice(i + 1).forEach(function (b, j) { sorts.slice(i + j + 2).forEach(function (c) { var s = a + b + c; if (/[FML]/.test(s) && /[fme]/.test(s)) sets.push(s); }); }); });
    sets.forEach(function (s, i) { range(0, 3).forEach(function (round) { out.push([s, turns[(i + 2 * round) % 6]]); }); });
    ['FMf', 'MLm', 'LFe', 'Ffm', 'Mme', 'Lfe'].forEach(function (s, i) { out.push([s, turns[i]]); });
    return out.map(function (x) { return x[1].map(function (i) { return x[0].charAt(i); }).join(''); });
  })();
  kind('B4.1.2', {
    id: 'refs', q: 1, land: 1, form: 'Trace', tag: 'the event', keeps: 'one linked list, and its references',
    list: THREE,
    make: function (r, sorts) {
      var names = r.sample(STUNTS, 6), start = names.slice(0, 4), fresh = names.slice(4), now = start.slice(), events = [], parts = [];
      var all = r.shuffle(names.slice(0, 4 + sorts.replace(/[FML]/g, '').length)), from = ['head'].concat(all), to = all.concat(['None']);
      sorts.split('').forEach(function (s) {
        var n = now.length, cut = 'FML'.indexOf(s) >= 0, at = { F: 0, M: r.int(1, Math.max(1, n - 2)), L: n - 1, f: 0, m: r.int(1, n - 1), e: n }[s], old = now.slice();
        var before = at ? old[at - 1] : 'head', x = cut ? old[at] : fresh.shift(), after = (cut ? old[at + 1] : old[at]) || 'None', blanks, say;
        function gone(v) { return names.indexOf(v) >= 0 && old.indexOf(v) < 0 && v !== x; }
        function away(v) { return gone(v) ? [v, code(v) + ' is not in the list at this moment.'] : null; }
        if (cut) {
          now = old.slice(0, at).concat(old.slice(at + 1));
          say = 'The stunt ' + code(x) + ' is cut';
          events.push(['cut', x]);
          blanks = [
            pick('the reference that changes', from, before, [
              [x, 'The reference of ' + code(x) + ' goes away with it. Which reference led to ' + code(x) + '?'],
              ['head', code('head') + ' leads to the first stunt. Is ' + code(x) + ' the first one at this moment?'],
              after === 'None' ? null : [after, code(after) + ' comes after ' + code(x) + '. Which reference led to ' + code(x) + '?']
            ].concat(all.map(away), all.map(function (v) { return [v, 'Does ' + code(v) + ' lead to ' + code(x) + ' at this moment?']; }))),
            pick('it leads to', to, after, [
              [x, code(x) + ' has gone. What came after it?'],
              ['None', 'Then a walk would end too early. What came after ' + code(x) + '?'],
              before === 'head' ? null : [before, 'Then ' + code(before) + ' would lead to itself. What came after ' + code(x) + '?']
            ].concat(all.map(away), all.map(function (v) { return [v, after === 'None' ? 'Did anything come after ' + code(x) + '?' : 'Does ' + code(v) + ' come right after ' + code(x) + '?']; })))
          ];
        } else {
          now = old.slice(0, at).concat([x], old.slice(at));
          say = 'A new stunt ' + code(x) + (s === 'e' ? ' goes to the end' : ' goes right in front of ' + code(old[at]));
          events.push(s === 'e' ? ['end', x] : ['front', x, old[at]]);
          blanks = [
            pick('the reference that now leads to ' + code(x), from, before, [
              [x, 'Then ' + code(x) + ' would lead to itself. What stands in front of it?'],
              ['head', code('head') + ' leads to the first stunt. Does ' + code(x) + ' come first?'],
              after === 'None' ? null : [after, code(after) + ' comes after ' + code(x) + '. Which reference led to ' + code(after) + ' until now?']
            ].concat(all.map(away), all.map(function (v) { return [v, before === 'head' ? 'Is anything in front of ' + code(x) + '?' : 'Does ' + code(v) + ' stand right in front of ' + code(x) + '?']; }))),
            pick('the reference of ' + code(x) + ' leads to', to, after, [
              [x, 'Then a walk would never leave ' + code(x) + '. What comes after it?'],
              ['None', 'That fits the last node of a list. Is ' + code(x) + ' the last one?'],
              before === 'head' ? null : [before, 'A reference leads to what comes next, and not to what came before.']
            ].concat(all.map(away), all.map(function (v) { return [v, after === 'None' ? 'Does anything come after ' + code(x) + '?' : 'Does ' + code(v) + ' come right after ' + code(x) + '?']; })))
          ];
        }
        parts.push(part(say, [blanks], { why: cut ?
          (before === 'head' ? code('head') : 'The reference of ' + code(before)) + ' led to ' + code(x) + '. It now leads to ' + (after === 'None' ? '`None`, because nothing came after ' + code(x) : code(after) + ', which came after ' + code(x)) + '.' :
          (before === 'head' ? code('head') : 'The reference of ' + code(before)) + ' led to ' + code(after) + '. It now leads to ' + code(x) + ', and ' + code(x) + ' leads to ' + code(after) + '.' }));
      });
      var last = events[2], undone = last[0] === 'cut' ? now.concat([last[1]]) : without(now, last[1]);
      parts.push(part('A walk from `head`, after all three', [[seq('the stunts that it meets', now, [
        [start, 'That is the list at the start. Which stunts were cut, and which are new?'],
        [undone, 'Is the last event in your row?'],
        [now.concat(['None']), 'Write the stunts only. `None` is where the walk ends.'],
        [['head'].concat(now), 'Write the stunts only. The walk starts at `head`.'],
        [now.slice().reverse(), 'A reference leads to what comes next. Where does `head` lead?']
      ])]], { show: [ROWED(now, 'The list after the three events')] }));
      return {
        spec: { start: start, events: events },
        stem: [
          P('A program keeps the stunts of a show in a linked list. Each node holds a stunt and a reference to the next node, and `head` leads to the first one.'),
          ROWED(start, 'The list at the start'),
          P('Three things happen, one after another. A stunt that is cut takes its own reference with it, so that one is not asked for. `None` is `null` in Java.')
        ],
        parts: parts
      };
    }
  });

  // ---------- question 3: two lines of code ----------
  // B is the name of the node in front, N that of the new node, O that of the node that should go. Each fault: what the two lines say, and
  // what they should say. Nothing after B: no node is lost by a closed walk. The learner finds 0, 1, 2 or 3 lost nodes
  var SHAPES = ['egg', 'arch', 'gate', 'moon', 'bear', 'sail', 'knot', 'cube', 'wing', 'fish', 'swan', 'hand'];
  var JOIN = ['N.next = B.next', 'B.next = N'], TAKE = ['O = B.next', 'B.next = O.next'];
  var FAULTS = {
    swapped: { lines: ['B.next = N', 'N.next = B.next'], why: 'Line 1 gives `B.next` a new value, and the old one is gone. Line 2 reads `B.next` too late: it finds the new node there.' },
    back: { lines: ['N.next = B', 'B.next = N'], why: 'Line 1 sends the new node back to the node in front of it.' },
    name: { lines: ['N.next = B.next', 'B = N'], why: 'Line 2 gives the name `B` to another node. No reference inside a node changes, so nothing leads to the new node.' },
    other: { lines: ['N = B.next', 'B.next = N'], why: 'Line 1 gives the name `N` to the node that is there already. The new node gets no reference, and nothing leads to it.' },
    skip: { lines: ['N.next = B.next.next', 'B.next = N'], why: 'Line 1 goes one node too far, so the node that came after `B` is left out.' },
    own: { take: true, lines: ['O = B.next', 'O.next = B.next'], why: '`B.next` is the node `O` itself, so line 2 makes that node lead to itself.' },
    far: { take: true, lines: ['O = B.next', 'B.next = O.next.next'], why: 'Line 2 goes one node too far, so the node after `O` is left out as well.' },
    step: { take: true, lines: ['O = B.next', 'B = O.next'], why: 'Line 2 gives the name `B` to another node. No reference inside a node changes, so the walk is the same as before.' },
    cut: { take: true, lines: ['O = B.next', 'O.next = None'], why: 'Line 2 changes the node that should go, and not the one in front of it. It stays in the tour, and nothing comes after it any more.' }
  };
  var NAMES = { join: [['before', 'added'], ['here', 'extra'], ['left', 'fresh'], ['spot', 'late']], take: [['before', 'gone'], ['here', 'old'], ['left', 'out'], ['spot', 'away']] };
  function worded(line, v) { return line.replace(/\bB\b/g, v[0]).replace(/\b[NO]\b/g, v[1]); }
  function toJava(line) { return line.replace('None', 'null') + ';'; }
  // what the two lines do to a list: next[i] is the place of the next node, or null. The new node has the place tour.length
  function run(lines, n, b, take) {
    var next = range(0, n).map(function (i) { return i + 1 < n ? i + 1 : null; }), names = { B: b, N: n, O: null };
    next.push(null);
    function value(x) { return x === 'None' ? null : x.split('.').slice(1).reduce(function (at) { return next[at]; }, names[x.charAt(0)]); }
    lines.forEach(function (line) {
      var side = line.split(' = '), v = value(side[1]), to = side[0].split('.');
      if (to.length === 2) next[names[to[0]]] = v; else names[to[0]] = v;
    });
    var met = [], at = 0;
    while (at !== null && met.indexOf(at) < 0) { met.push(at); at = next[at]; }
    return { next: next, met: met, back: at };   // back: the place to which a walk without an end returns, or null
  }
  function printed(run, who) {   // what a walk prints, in words
    var names = run.met.map(function (i) { return who[i]; });
    if (run.back === null) return names.join(', ') + ', and then it ends';
    var round = names.slice(run.met.indexOf(run.back));
    return names.concat(round.length === 1 ? [round[0], round[0]] : round).join(', ') + ' and so on, without an end';
  }
  kind('B4.1.2', {
    id: 'lines', q: 3, land: 1, form: 'Sabo', tag: 'two lines of code', keeps: 'the list and what the lines should do', bug: true,
    list: [].concat.apply([], [   // [fault, place of the node in front, from 0]
      ['swapped', 0, 3], ['swapped', 1, 3], ['swapped', 2, 2], ['swapped', 3, 2], ['back', 0, 3], ['back', 1, 3], ['back', 2, 2], ['back', 3, 2],
      ['name', 0, 1], ['name', 1, 2], ['name', 2, 1], ['name', 3, 1], ['other', 0, 2], ['other', 1, 1], ['other', 2, 2], ['skip', 0, 2], ['skip', 1, 2], ['skip', 2, 2],
      ['own', 0, 4], ['own', 1, 3], ['own', 2, 1], ['far', 0, 3], ['far', 1, 3], ['step', 0, 2], ['step', 1, 2], ['step', 2, 1], ['cut', 0, 3], ['cut', 1, 2]
    ].map(function (x) { return mix([[[x[0], x[1]], x[2]]]); })),
    make: function (r, item) {
      var g = FAULTS[item[0]], b = item[1], v = r.pick(NAMES[g.take ? 'take' : 'join']), who = r.sample(SHAPES, 5), tour = who.slice(0, 4), right = g.take ? TAKE : JOIN;
      if (g.take) who = tour;
      var end = run(g.lines, 4, b, g.take), other = g.take ? b + 1 : 4, B = who[b], X = who[other], wanted = run(right, 4, b, g.take).met;
      var lost = wanted.filter(function (i) { return end.met.indexOf(i) < 0; }), says = printed(end, who), opts = who.concat(['None']), into = function (i) { return end.next[i] === null ? 'None' : who[end.next[i]]; };
      var py = g.lines.map(function (x) { return worded(x, v); }), fine = right.map(function (x) { return worded(x, v); }), front = code(v[0] + '.next'), tell = function (t) { return t.replace(/`B\.next`/g, front).replace(/`B`/g, code(v[0])).replace(/`[NO]`/g, code(v[1])); };
      // four walks to choose from: the real one, the one that was wanted, and two that other faults give on the same list. Two of them have no
      // end when the real one has none, and one or two of them otherwise, so that neither the length nor the end of a walk tells the right one
      var endless = function (w) { return /without an end$/.test(w); }, other4 = [printed({ met: tour.map(function (x, i) { return i; }), back: 0 }, who)];
      r.shuffle(Object.keys(FAULTS)).forEach(function (key) {
        var f = FAULTS[key];
        if (!!f.take !== !!g.take || (b > 2 && key === 'skip') || (b > 1 && key === 'far')) return;
        other4.unshift(printed(run(f.lines, 4, b, g.take), who));
      });
      var few = [says, printed(run(right, 4, b, g.take), who)], rest = other4.filter(function (w, i) { return few.indexOf(w) < 0 && other4.indexOf(w) === i; });
      var closed = rest.filter(endless), open = rest.filter(function (w) { return !endless(w); });
      few = few.concat(closed.slice(0, 1), !endless(says) && closed.length > 1 && r.bool(0.6) ? closed.slice(1, 2) : open.slice(0, 1));
      if (few.length < 4) few.push(closed[1]);
      var reads = { swapped: 'Line 1 has changed ' + front + ' already. What does line 2 find there?', back: 'Which node does line 1 name after the sign `=`?', name: 'What does line 1 read from ' + front + '?', other: 'Line 1 gives the name ' + code(v[1]) + ' to another node. Does the node of ' + code(X) + ' get a new reference?', skip: 'How many times does line 1 say `.next` after the sign `=`?',
        own: 'Line 2 reads ' + front + '. Which node is that?', far: 'Does a line give ' + code(v[1] + '.next') + ' a new value?', step: 'Does a line give ' + code(v[1] + '.next') + ' a new value?', cut: 'What does line 2 say?' }[item[0]];
      var writes = { name: 'Line 2 gives the name ' + code(v[0]) + ' to another node. Does any line change a reference of ' + code(B) + '?', step: 'Line 2 gives the name ' + code(v[0]) + ' to another node. Does any line change a reference of ' + code(B) + '?', other: 'After line 1, which node does ' + code(v[1]) + ' stand for?',
        own: 'Does a line begin with ' + front + '?', cut: 'Does a line begin with ' + front + '?', far: 'Start at ' + code(X) + ' and go along two references.' }[item[0]] || 'Which line begins with ' + front + ', and what does it put there?';
      var mended = function (i) {   // the line, without and with Java's semicolon
        var all = [fine[i]].concat(g.take && i === 1 ? [worded('B.next = B.next.next', v)] : []);
        return all.concat(all.map(function (x) { return x + ';'; }));
      };
      var wrongs = function (i) {
        var t = [[py[i], item[0] === 'swapped' ? 'Each of the two lines is right by itself. Which one has to come first?' : 'That is the line as it stands. Does it do what it should?']];
        t.push(g.take ? [worded(['B.next = O', 'O = B'][i], v), 'Which node should ' + front + ' lead to at the end?'] : [worded(['N.next = B', 'B = N'][i], v), i ? 'That changes a name. Which reference has to lead to the new node?' : 'What should come after ' + code(X) + '?']);
        return t;
      };
      return {
        spec: { tour: tour, before: B, names: v, lines: py, java: py.map(toJava), 'new': g.take ? null : X },
        stem: [
          P('An app keeps the sculptures of a park in a linked list, in the order of a tour. The `next` of each node leads to the node after it.'),
          ROWED(tour, 'The tour before the two lines', { notes: tour.map(function (x, i) { return i === b ? v[0] : null; }) }),
          P(g.take ? 'The name ' + code(v[0]) + ' stands for the node of ' + code(B) + '. Two lines should take ' + code(X) + ' out of the tour. They have a bug.' :
            'The name ' + code(v[0]) + ' stands for the node of ' + code(B) + '. The name ' + code(v[1]) + ' stands for a new node. It holds ' + code(X) + ', and its `next` is `None` (`null` in Java). Two lines should put ' + code(X) + ' right after ' + code(B) + '. They have a bug.'),
          BOTH(py, py.map(toJava), 'The two lines')
        ],
        parts: [
          part('Two references after the two lines', [[
            pick('the `next` of ' + code(B) + ' leads to', opts, into(b), [[into(other), writes]].concat(opts.map(function (o) { return [o, writes]; }))),
            pick('the `next` of ' + code(X) + ' leads to', opts, into(other), opts.map(function (o) { return [o, reads]; }))
          ]], { why: tell(g.why), show: [TABLE(['node', 'its `next` leads to'], who.map(function (x, i) { return [code(x), into(i)]; }), 'After the two lines')] }),
          part('A walk from `head`', [[pick('it prints', r.shuffle(few), says, few.map(function (w) {
            return [w, endless(w) && !endless(says) ? 'Does any reference lead back to a node that the walk has met?' : !endless(w) && endless(says) ? 'Follow the references after the last of these names. Do they lead to `None`?' : 'Start at ' + code(tour[0]) + ', and follow the references as they are after the two lines.'];
          }))]]),
          part('Sculptures that should be on the tour, and that the walk does not meet', [[anyOrder(seq('their names, or none', lost.length ? lost.map(function (i) { return who[i]; }) : ['none'], [
            lost.length ? [['none'], 'Write down the tour that was wanted. Does the walk meet every one of them?'] : null,
            [[X], g.take ? code(X) + ' should go. Which of the others are lost?' : lost.length ? 'Does the walk meet ' + code(X) + '? Which others should it meet?' : 'Does the walk meet ' + code(X) + '?'],
            lost.length > 1 ? [[who[lost[0]]], 'One more, at least. What came after ' + code(who[lost[0]]) + '?'] : null
          ]))]]),
          part(g.take ? 'Line 1 is right. Line 2, mended so that it works at every place of a list' : 'The two lines, mended: change as little as you can, and let them work at every place of a list', [K.sameWidth([0, 1].slice(g.take ? 1 : 0).map(function (i) { return K.typedCode('line ' + (i + 1), mended(i), wrongs(i), fine[i]); }))], {
            why: g.take ? 'The node in front has to lead to the node that came after ' + code(X) + '.' : 'The new node first learns what comes after ' + code(B) + '. Only then does ' + code(B) + ' lead to the new node.'
          })
        ]
      };
    }
  });

  // ---------- question 4: the place ----------
  // Of the 180 events, 116 happen somewhere in the middle (an item is taken out, or a new one put in), and 64 at one of the two ends. The last part
  // has n items: the place is counted from the front in 30 questions and from the end in 30
  var KEPT = [['the poems of a reading evening', 'poem', 'poems'], ['the dives of a diving show', 'dive', 'dives'], ['the slides of a talk', 'slide', 'slides'], ['the hats of a fashion show', 'hat', 'hats'], ['the scenes of a puppet play', 'scene', 'scenes'], ['the stories of a campfire evening', 'story', 'stories']];
  var NUMBER = ['', 'one', 'two', 'three', 'four', 'five', 'six'];
  var NTH = ['', '', 'second', 'third', 'fourth', 'fifth', 'sixth'];
  var PLACES = (function () {   // [the three events, the rule, what is kept]. o, i: out of or into the middle; F, L: the first or the last leaves; f, e: in at the front or at the end
    var three = ['oio', 'oiF', 'oLi', 'eoi', 'foo', 'ioo', 'Loi', 'oie', 'iFo', 'ofi', 'oeL', 'ioL', 'Foe', 'iof', 'Lfo'], out = [];
    range(0, 60).forEach(function (i) { out.push([three[i % 15], 'ABCD'.charAt((i + Math.floor(i / 12)) % 4), (i * 7 + Math.floor(i / 6)) % 6]); });
    return out;
  })();
  function less(c) { return c ? ['n-' + c, '(n-' + c + ')', '-' + c + '+n'] : ['n', '(n)']; }   // ways to type n − c
  kind('B4.1.2', {
    id: 'place', q: 4, land: 2, form: 'Predict', tag: 'the place', keeps: 'the items, and the two ways to keep them',
    list: PLACES,
    make: function (r, item) {
      var it = KEPT[item[2]], one = it[1], more = it[2], n = r.int(14, 60), spec = [], parts = [], used = [];
      function free(lo, hi) { var k; do { k = r.int(lo, hi); } while (used.indexOf(k) >= 0); used.push(k); return k; }
      var middle = item[0].replace(/[^oi]/g, '').length, turn = r.int(0, 1);
      function counts(into, k, shape) {   // the two counts of one event, with what goes wrong
        var moved = into ? n - k + 1 : n - k, seen = k - 1, end = shape === 'e', front = k === 1;
        return [
          num('array: ' + more + ' that move', moved, [
            into ? [n - k + 2, 'The new ' + one + ' does not count: it has no old place.'] : [n - k + 1, 'The ' + one + ' that is taken out does not move to another place.'],
            into && !end ? [n - k, 'The ' + one + ' that is at this place now has to move as well.'] : null,
            end ? [n, 'Does any ' + one + ' stand behind the new one?'] : [k - 1, front ? 'Which ' + more + ' stand behind this place?' : 'The ' + more + ' in front stay where they are. Which ones have to move?'],
            end || front ? null : [n, 'Do the ' + more + ' in front of the place move too?'], end || front ? null : [n - 1, 'Do the ' + more + ' in front of the place move too?'],
            front ? null : [k, 'That is the place. Which ' + more + ' stand behind it?'], into || end || k === n ? null : [n - k - 1, 'Count the last ' + one + ' as well.']
          ]),
          num('linked list: nodes looked at', seen, [
            front ? [1, 'Is there a node in front of the first one?'] : end ? [1, 'The program keeps only `head`. How does it find the last node?'] : [1, 'Is there a jump to that place? Where does the program have to start?'],
            [end ? n + 1 : k, end ? 'The new node is not looked at on the way.' : 'The program stops at the node in front of the place.'],
            end ? [n - 1, 'Which node will be in front of the new one? Count that one too.'] : front ? [n, 'Is there a node in front of the first one?'] : [k - 2, 'Count the first node as well.'],
            [moved, 'The program starts at the first node, and not at the last one.'], [n, end ? null : 'The program stops at the node in front of the place.'], [0, end ? 'The program keeps only `head`. How does it find the last node?' : 'The program keeps only `head`. Does `head` lead to this place?']
          ].filter(function (x) { return x[1]; }))
        ];
      }
      item[0].split('').forEach(function (s) {
        var into = s === 'i' || s === 'f' || s === 'e', k;
        if (s === 'o' || s === 'i') { k = turn % 2 || middle < 2 && r.bool() ? free(3, Math.floor(n / 3)) : free(Math.ceil(2 * n / 3), n - 2); turn += 1; } else k = { F: 1, L: n, f: 1, e: n + 1 }[s];
        spec.push([into ? 'in' : 'out', k]);
        parts.push(part({ o: 'The ' + one + ' at place ' + k + ' is taken out', i: 'A new ' + one + ' is put in at place ' + k, F: 'The first ' + one + ' is taken out', L: 'The last ' + one + ' is taken out', f: 'A new ' + one + ' is put in at the front', e: 'A new ' + one + ' is put in at the end' }[s], [counts(into, k, s)], {
          why: 'In the array, ' + (s === 'L' || s === 'e' ? 'no ' + one + ' stands behind it, so none moves.' : into ? 'the ' + more + ' from place ' + k + ' to place ' + n + ' go one place on.' : 'the ' + more + ' from place ' + (k + 1) + ' to place ' + n + ' move up.') +
            ' In the linked list, ' + (k === 1 ? 'only `head` changes, and no node has to be looked at.' : 'the program looks at ' + (k === 2 ? 'the first node' : 'the nodes 1 to ' + (k - 1)) + ', and changes the last of these.')
        }));
      });
      // the rule: A the one at place k leaves, B the one that is j-th from the end leaves, C a new one comes in at place k, D a new one comes in right in front of the last j
      var w = item[1], k = free(5, 13), j = r.int(w === 'B' ? 3 : 2, 6), fixed = w === 'A' || w === 'C' ? k - 1 : w === 'B' ? j - 1 : j, off = w === 'A' ? k : w === 'C' ? k - 1 : j;
      var nice = function (c) { return c ? 'n \u2212 ' + c : 'n'; }, test = 'Try your rule with n = 20, and count for yourself.';
      var rule = function (label) { return K.text(label, less(off), [off > 1 ? ['n-' + (off - 1), test] : null, ['n-' + (off + 1), test], ['n-1', test], ['n', test]], nice(off)); };
      var plain = function (label) { return num(label, fixed, [[fixed + 1, test], [fixed - 1, test]]); };
      var A = 'array: ' + more + ' that move', B = 'linked list: nodes looked at';
      parts.push(part('Now there are n ' + more + '. ' + { A: 'The one at place ' + k + ' is taken out', B: 'The ' + NTH[j] + ' one from the end is taken out', C: 'A new one is put in at place ' + k, D: 'A new one is put in right in front of the last ' + NUMBER[j] }[w], [
        w === 'A' || w === 'C' ? [rule(A), plain(B)] : [plain(A), rule(B)]
      ], { why: { A: 'Behind place ' + k + ' stand n \u2212 ' + k + ' ' + more + ', and ' + (k - 1) + ' nodes are in front of it.', B: 'Behind it stand ' + (j - 1) + ' ' + more + ', and n \u2212 ' + j + ' nodes are in front of it.',
        C: 'The ' + more + ' in front of place ' + k + ' stay, and all others move: n \u2212 ' + (k - 1) + '. The nodes in front of it are ' + (k - 1) + '.', D: 'The last ' + NUMBER[j] + ' move, and n \u2212 ' + j + ' nodes are in front of the new one.' }[w] }));
      return {
        spec: { n: n, events: spec, rule: [w, w === 'A' || w === 'C' ? k : j] },
        stem: [
          P('A program keeps ' + it[0] + ' in order. There are ' + n + ' of them, and the first is at place 1. Compare an array with a linked list that keeps only `head`. Each time, the program starts again with all ' + n + '.'),
          P('**Array:** count the ' + more + ' that move to another place. One that is taken out does not count, and neither does a new one.'),
          P('**Linked list:** count the nodes that the program looks at, from the first one up to the node in front of the place.'),
          CODE('after', { fold: 'The code of the book that takes out the node at place k. There, `first` is the head' })
        ],
        parts: parts
      };
    }
  });

  // ---------- question 5: one more reference ----------
  // Three jobs, and then several in a row. The new reference saves steps in two jobs: to put a piece at the end and to read the last one. It saves none
  // for the last piece when it is taken out, which 44 questions ask for. Steps, and not nodes: with `last` the program stands at the last node at once
  var LASTS = (function () {
    var three = ['eLp', 'Lep', 'rLo', 'Loe', 'eoL', 'pLe', 'Lrf', 'eLF', 'oLr', 'Lpe', 'fLe', 'eop', 'roF', 'per', 'oef'], out = [];
    range(0, 60).forEach(function (i) { out.push([three[i % 15], 'JRX'.charAt((i + Math.floor(i / 15)) % 3)]); });
    return out;
  })();
  kind('B4.1.2', {
    id: 'last', q: 5, land: 2, form: 'Zhng it', tag: 'one more reference', keeps: 'the list, and the way to count',
    list: LASTS,   // at least 11 pieces: the booklet has 10, and two places in the middle fit
    make: function (r, item) {
      var n = r.int(11, 30), used = [], events = [], A = '`head` only: steps', B = '`head` and `last`: steps', parts = [];
      function place() { var p; do { p = r.int(4, n - 2); } while (used.some(function (x) { return Math.abs(x - p) < 2; })); used.push(p); return p; }
      var far = 'Count from the first node: it is reached with no step.', stand = 'The program has to stand at the node whose reference changes. Which one is that?';
      item[0].split('').forEach(function (s) {
        var p = s === 'p' || s === 'o' ? place() : 0, a = { e: n - 1, r: n - 1, L: n - 2, p: p - 1, o: p - 2, f: 0, F: 0 }[s], b = s === 'e' || s === 'r' ? 0 : a;
        events.push(p ? [s, p] : [s]);
        var say = { e: 'A new piece goes to the end', r: 'The program reads the last piece', L: 'The last piece is taken out', p: 'The program reads the piece at place ' + p, o: 'The piece at place ' + p + ' is taken out', f: 'A new piece goes to the front', F: 'The first piece is taken out' }[s];
        var without = [
          s === 'f' || s === 'F' ? [1, 'Does a reference inside a node have to change, or only `head`?'] : null,
          s === 'e' || s === 'r' ? [n, far] : s === 'L' ? [n - 1, stand] : s === 'p' ? [p, far] : s === 'o' ? [p - 1, stand] : [n - 1, 'Which reference leads to the first node?'],
          s === 'L' ? [n, stand] : s === 'o' ? [p, stand] : s === 'p' ? [p - 2, 'To read a piece, the program has to stand at its node.'] : null,
          a ? [0, 'Where does `head` lead? The program has to walk on from there.'] : [n, 'Which reference leads to the first node?'],
          a && s !== 'p' && s !== 'o' ? [1, 'Is there a jump from the first node to this one?'] : null
        ];
        var withLast = b === a && a ? [
          [0, s === 'L' ? '`last` leads to the last node. But in which node does a reference have to change?' : 'Does `last` lead to the node that the program needs?'],
          [1, s === 'L' ? 'Can the program go from the last node to the one in front of it?' : 'Does `last` lead to the node that the program needs?'],
          s === 'L' ? [n - 1, stand] : s === 'p' ? [p, far] : [p - 1, stand],
          s === 'p' || s === 'o' ? [n - p, 'The references lead from the front to the end. Can the program walk back from the last node?'] : null
        ] : a ? [[a, 'Does the program still have to start at the first node?'], [1, 'Reading `last` is no step.'], [n, 'Does the program still have to start at the first node?']] : [[1, 'Does a reference inside a node have to change, or only `head`?'], [n - 1, 'Which reference leads to the first node?']];
        parts.push(part(say, [[num(A, a, without), num(B, b, withLast)]], { why: {
          e: 'The reference of the last node changes. `last` leads to that node at once. Afterwards `last` leads to the new node.', r: '`last` leads to the last node at once.',
          L: 'The reference of the node in front of the last one changes, the node at place ' + (n - 1) + '. `last` does not lead there, and no reference leads back.',
          p: 'The walk starts at the first node. `last` is of no use: no reference leads back.', o: 'The reference of the node at place ' + (p - 1) + ' changes. The walk to it starts at the first node.',
          f: 'The new node leads to the old first one, and `head` leads to the new node. No walk is needed.', F: 'Only `head` changes. No walk is needed.' }[s] }));
      });
      var w = item[1], k = r.int(2, 4), ups = range(0, k).map(function (i) { return n - 1 + i; }), downs = range(0, k).map(function (i) { return n - 2 - i; });
      var more = { J: ups, R: downs, X: ups.concat([n + k - 2]) }[w], a = sum(more), b = w === 'J' ? 0 : w === 'R' ? a : n + k - 2;
      parts.push(part({ J: 'One after another, ' + NUMBER[k] + ' new pieces go to the end', R: 'One after another, the last ' + NUMBER[k] + ' pieces are taken out', X: 'One after another, ' + NUMBER[k] + ' new pieces go to the end. Then the last one is taken out again' }[w], [[
        num('`head` only: steps in all', a, [
          [w === 'X' ? k * (n - 1) + n - 2 : k * more[0], 'The list ' + (w === 'R' ? 'is one piece shorter' : 'is one piece longer') + ' each time. Does the number of steps stay the same?'],
          w === 'X' ? [sum(ups), 'That is without the piece that is taken out at the end.'] : [more[0], 'That is for the first of them alone.'],
          w === 'X' ? [sum(ups) + n + k - 1, 'To take out the last piece, which node has to change?'] : w === 'R' ? [a + k, stand] : [a + k, far], w === 'X' ? [more[0], 'That is for the first of them alone.'] : null
        ]),
        num('`head` and `last`: steps in all', b, w === 'J' ? [[a, 'Does the program need a walk for each of them?'], [k, 'Reading `last` is no step.'], [k - 1, 'Reading `last` is no step.']] :
          [[0, w === 'R' ? 'Does `last` lead to the node that has to change?' : 'That is right for the new pieces. What about the one that is taken out?'], w === 'X' ? [a, 'Do the new pieces still need a walk?'] : [more[0], 'That is for the first of them alone.'], w === 'X' ? [n - 2, 'How many pieces are in the list when the last one is taken out?'] : [k, 'Does `last` lead to the node that has to change?'], w === 'X' ? [n + k - 1, stand] : [a + k, stand]])
      ]], { why: w === 'X' ? 'With `head` only, the new pieces take ' + ups.join(' + ') + ' steps, and the last one takes ' + (n + k - 2) + '. With `last`, the new pieces take none.' : 'With `head` only: ' + more.join(' + ') + ' = ' + nf(a) + '. ' + (w === 'J' ? 'With `last`, each new piece goes in at once.' : '`last` saves nothing: each time, the node in front of the last one has to change.') }));
      return {
        spec: { n: n, events: events, row: [w, k] },
        stem: [
          P('A drill brings up ice from a glacier, piece by piece. A program keeps the pieces in a linked list, and the deepest one is at the end. So far the list has a `head` only. Now it also gets `last`, a reference to the last node. In the picture, the dots stand for all pieces in between.'),
          ROWED(['1', '2', '\u2026', String(n)], 'The list with both references', { w: 11, tail: 'last', end: null }),
          P('**Count the steps.** One step goes from a node to the node after it. Following `head` or `last` is no step. The program stops at the node that it reads, or at the node whose reference has to change. Each time, it starts again with ' + n + ' pieces.')
        ],
        parts: parts
      };
    }
  });

  // ---------- question 6: the way of searching ----------
  // Lists of 15, 31 and 63 trees, so the middle is always one place. 12 targets take three looks, 23 take four and 25 take five
  function looksFor(n, goal) {
    var lo = 1, hi = n, out = [], mid;
    do { mid = (lo + hi) / 2; out.push([lo, hi, mid]); if (goal < mid) hi = mid - 1; else lo = mid + 1; } while (mid !== goal);
    return out;
  }
  var GOALS = (function () {
    var by = { 3: [], 4: [], 5: [] };
    [15, 31, 63].forEach(function (n) { range(1, n + 1).forEach(function (p) { var k = looksFor(n, p).length; if (by[k] && !(n === 15 && p === 15)) by[k].push([n, p]); }); });   // the booklet has place 15 of 15
    return by[3].concat(by[4], by[5].filter(function (x, i) { return i % 4 !== 2 || i === 2; }));
  })();
  kind('B4.1.2', {
    id: 'halving', q: 6, land: 2, form: 'Why like that?', tag: 'the way of searching', keeps: 'a linked list in order',
    list: GOALS,
    make: function (r, item) {
      var n = item[0], goal = item[1], looks = looksFor(n, goal), at = looks.map(function (x) { return x[2]; }), walked = at.map(function (x) { return x - 1; }), k = at.length, later = at.slice(1), ways = walked.slice(1), total = sum(walked);
      var jumps = at.slice(1).map(function (x, i) { return Math.abs(x - at[i]); });
      var off = at.slice(1).map(function (x, i) { var q = looks[i + 1]; return q[1] > q[0] ? x + 1 : x; });   // somebody who takes the place right after the middle
      var which = 'look' + (k === 3 ? 's 2 and 3' : 's 2 to ' + k);
      return {
        spec: { n: n, goal: goal },
        stem: [
          P('A program keeps the ' + n + ' oldest trees of a park in a linked list, in the order of their ages. The youngest of them is at place 1. The program looks for a tree by its age, and that tree is at place ' + goal + '.'),
          P('**Way 1** is a binary search. Look 1 is at the middle place, place ' + at[0] + '. Half of the other places can\u2019t hold the tree, and the next look is in the middle of those that are left. **Way 2** is a plain walk from the first node.'),
          P('**Count the steps.** One step goes from a node to the node after it. Every look starts at the first node again, so look 1 takes ' + nf(walked[0]) + ' steps.')
        ],
        parts: [
          part('The places of ' + which, [[seq(NUMBER[k - 1] + ' places', later, [
            [ways, 'Those are numbers of steps. At which places does the program look?'], [at, 'Leave out look 1: it is given.'], [off, 'Which places are left after each look? Take the middle one of them.'],
            [later.slice(0, -1), 'The last look finds the tree. Where is it?'], [[goal], 'That is the last look. Which places come before it?']
          ])]], { show: [TABLE(['look', 'places left', 'middle'], looks.map(function (x, i) { return [String(i + 1), x[0] === x[1] ? 'only ' + x[0] : x[0] + ' to ' + x[1], String(x[2])]; }), 'The looks of the binary search')] }),
          part('The steps of ' + which, [[seq(NUMBER[k - 1] + ' numbers of steps', ways, [
            [later, 'Compare with look 1: place ' + at[0] + ', and ' + walked[0] + ' steps.'], [jumps, 'Every look starts at the first node again, and not at the place of the look before.'], [walked, 'Leave out look 1: it is given.']
          ])]]),
          part('All the steps', [[
            num('way 1: all ' + k + ' looks', total, [[total - walked[0], 'Count the steps of look 1 as well.'], [sum(at), 'That is the sum of the places. Add up the steps.'], [k, 'That is the number of looks. How many steps do they take?'], [walked[k - 1], 'Every look takes steps of its own. Add them all up.'], [walked[0] + sum(jumps), 'Every look starts at the first node again.']]),
            num('way 2: the plain walk', goal - 1, [[goal, 'Compare with look 1: place ' + at[0] + ', and ' + walked[0] + ' steps.'], [total, 'A plain walk goes along the list once.'], [goal + 1, 'Compare with look 1: place ' + at[0] + ', and ' + walked[0] + ' steps.'], [n - 1, 'The walk stops when it has found the tree.'], [n, 'The walk stops when it has found the tree.']])
          ]], { why: 'Way 1: ' + walked.join(' + ') + ' = ' + total + '. Way 2 goes along the list once, from place 1 to place ' + goal + '.' }),
          part('How many ages the program reads, with the age of the tree that it looks for', [[
            num('way 1', k, [[k - 1, 'Count the look that finds the tree as well.'], [total, 'The program reads no age on the way to a look. At how many places does it read one?'], [k + 1, 'One look reads one age. How many looks are there?'], [n, 'Does a binary search read every age?']]),
            num('way 2', goal, [[goal - 1, 'The age of the first tree is read as well.'], [1, 'Does the program know at the start where the tree is?'], [n, 'The walk stops when it has found the tree.'], [k, 'A plain walk reads the age at every node that it meets.']])
          ]], { why: 'The binary search reads ' + k + ' ages and the plain walk ' + goal + '. ' + (goal > k ? 'It saves looks. It does not save steps, because a linked list has no jump to the middle.' : 'The tree is near the front, so here the binary search saves nothing at all.') })
        ]
      };
    }
  });

  // ---------- question 7: the size of an item ----------
  // In the last part the array has free places: it takes fewer bytes than the linked list in 30 questions, and more in 30. Small and large items are
  // in both halves, so the size alone does not tell it
  var OWNERS = [['A collector', 'minerals', 'mineral'], ['A museum', 'beetles', 'beetle'], ['A zoo', 'feathers', 'feather'], ['A garden', 'kinds of seed', 'kind of seed']];
  kind('B4.1.2', {
    id: 'bytes', q: 7, land: 2, form: 'Predict', tag: 'the size of an item', keeps: 'the number of items',
    list: (function () { var out = []; range(0, 60).forEach(function (i) { out.push([['small less', 'small more', 'large less', 'large more'][i % 4], (i + Math.floor(i / 4)) % 4, i % 3 === 0 ? 4 : 8]); }); return out; })(),
    make: function (r, item) {
      var o = OWNERS[item[1]], ref = item[2], what = item[0].split(' '), goal = what[1];
      var n = r.pick([120, 150, 200, 250, 300, 400, 500, 600, 800, 2000, 3000, 5000]), small = r.pick([1, 2, 4, 8]), large = r.pick([40, 50, 60, 80, 100, 120, 150, 200, 300, 500].filter(function (b) { return item[0] !== 'large less' || n * ref / b >= 16; }));
      var b = what[0] === 'small' ? small : large, each = b + ref, equal = n * each / b, spots;   // with `equal` places both ways take the same number of bytes
      if (item[0] === 'large less') spots = n + [10, 20, 50, 100, 200, 500].filter(function (d) { return d < 0.7 * (equal - n); }).pop();
      else spots = r.pick([1.1, 1.2, 1.25, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10, 12, 15].map(function (x) { return Math.round(n * x); }).filter(function (p) { return p % 10 === 0 && (goal === 'less' ? p < 0.95 * equal : p > 1.05 * equal && p < 2.2 * equal); }));
      function row(x) {
        return [
          num('the array', n * x, [[n * (x + ref), 'Does a place of an array hold a reference?'], [x, 'That is one place. How many are there?'], [n * ref, 'That is the size of a reference. What does a place of the array hold?'], [n + x, 'Every one of the places takes ' + many(x, 'byte', 'bytes') + '.']], { unit: 'bytes' }),
          num('the linked list', n * (x + ref), [[n * x, 'A node holds its item and one more thing. Count both.'], [n * ref, 'Those are the references alone. What else does a node hold?'], [x + ref, 'That is one node. How many are there?'], [n * x + ref, 'Is there only one reference? How many nodes are there?'], [n * (x + 2 * ref), 'A node of this list has one reference: to the next node.']], { unit: 'bytes' })
        ];
      }
      var mine = spots * b, other = n * each, right = mine < other ? 'the array' : 'the linked list';
      return {
        spec: { n: n, sizes: [small, large], ref: ref, spots: spots, holds: b },
        stem: [
          P(o[0] + ' has ' + nf(n) + ' ' + o[1] + ', and a program keeps one item for each of them, in order.'),
          P('**Array:** the items lie side by side. A place takes as many bytes as an item, even when it is empty.'),
          P('**Linked list:** a node holds an item and a reference to the next node. A reference takes ' + ref + ' bytes. Leave out `head`: it is only one reference.')
        ],
        parts: [
          part('An item is a short code for one ' + o[2] + ', ' + many(small, 'byte', 'bytes') + '. The array has ' + nf(n) + ' places', [row(small)], { why: 'A place takes ' + many(small, 'byte', 'bytes') + ', and a node takes ' + small + ' + ' + ref + ' = ' + (small + ref) + '.' }),
          part('An item is a text about one ' + o[2] + ', ' + large + ' bytes. The array has ' + nf(n) + ' places', [row(large)], { why: 'A place takes ' + large + ' bytes, and a node takes ' + large + ' + ' + ref + ' = ' + (large + ref) + '.' }),
          part('The items are the ' + (what[0] === 'small' ? 'codes' : 'texts') + '. The array has ' + nf(spots) + ' places, and only ' + nf(n) + ' are in use', [[
            num('the array', mine, [[n * b, 'How many bytes does an empty place take?'], [spots * each, 'Does a place of an array hold a reference?'], [other, 'That is the other way of keeping the items.'], [(spots - n) * b, 'Those are the empty places alone.']], { unit: 'bytes' }),
            pick('fewer bytes', ['the array', 'the linked list'], right, [[right === 'the array' ? 'the linked list' : 'the array', 'Compare this number with that of the other way, for the same items.']])
          ]], { why: 'The array takes ' + nf(spots) + ' \u00d7 ' + b + ' = ' + nf(mine) + ' bytes, and the linked list still takes ' + nf(other) + '. ' + (right === 'the array' ? 'The empty places cost less here than the references.' : 'The empty places cost more here than the references.') })
        ]
      };
    }
  });

  // ---------- question 8: from a table to arrows ----------
  // Twelve blocks with two shows and a few free blocks. In every question the chain goes back at least once, so a guess with the numbers in order fails
  kind('B4.1.2', {
    id: 'blocks', q: 8, land: 3, form: 'Translate', tag: 'the form', keeps: 'each one names the next',
    make: function (r) {
      var from = r.int(1, 7) * 10 + r.pick([0, 1, 2]), all = range(from, from + 12), mine, rest, len = r.int(5, 6), other = r.int(3, 4), says = {}, chain, second;
      do { mine = r.sample(all, len + other); chain = mine.slice(0, len); second = mine.slice(len); } while (chain.slice(1).filter(function (x, i) { return x < chain[i]; }).length < 2 || chain.slice(1).every(function (x, i) { return Math.abs(x - chain[i]) === 1; }));
      [chain, second].forEach(function (c) { c.forEach(function (x, i) { says[x] = i + 1 < c.length ? String(c[i + 1]) : 'end'; }); });
      all.forEach(function (x) { if (!(x in says)) says[x] = 'free'; });
      var k = r.int(3, len - 1), long = r.int(12, 90) * 10, far = r.int(5, long / 10 - 2) * 10 + 1, idx = r.pick(range(2, len).filter(function (i) { return i + 1 !== k; }).concat(len > 3 ? [] : [2])), ask = chain[idx], start = r.int(13, 60) * 10, side = r.int(3, 30) * 10 + 1;
      var others = all.filter(function (x) { return x !== ask && chain.indexOf(x) < 0; });
      return {
        spec: { table: all.map(function (x) { return [x, says[x]]; }), start: chain[0], near: k, long: long, far: far, ask: ask, side: [start, side] },
        stem: [
          P('The projector of a planetarium stores its shows in numbered blocks. A show takes several blocks, and they can lie anywhere. For every block, this table has one entry: the number of the block that comes after it in the same show. `end` marks the last block of a show, and `free` a block that is not used.'),
          TABLE(['block', 'entry', 'block', 'entry'], range(0, 6).map(function (i) { return [String(all[i]), says[all[i]], String(all[i + 6]), says[all[i + 6]]]; }), 'The table for 12 blocks'),
          P('One show starts at block ' + chain[0] + '.')
        ],
        parts: [
          part('The blocks of this show, from the first to the last', [[seq('the blocks', chain, [
            [chain.slice(1), 'With which block does the show start?'], [chain.slice(0, -1), 'What does the entry of your last block say?'], [range(0, len).map(function (i) { return chain[0] + i; }), 'The next block is not always the one beside this one. What does the entry of block ' + chain[0] + ' say?'],
            [chain.slice().sort(function (x, y) { return x - y; }), 'Those are the right blocks. In which order does the projector need them?'], [chain.concat(['end']), 'Write the blocks only.'], [second, 'Those blocks are of another show. Start at block ' + chain[0] + '.']
          ])]], { show: [ADT({ p: 'list', values: chain.map(String), cells: true, w: 8.8, gap: 3.2, head: null, end: 'end', 'end-w': 7.4, cap: 'The show as a linked list' })] }),
          part('Entries that the projector reads, one after another, to find a block', [[
            num('block number ' + k + ' of this show', k - 1, [[k, 'Does the projector need the entry of that block itself?'], [chain[k - 1], 'That is the block. How many entries lead to it?'], [1, 'Is there a jump to it?'], [len, 'The projector stops when it knows the block.'], [0, 'Which block does the projector know at the start?']]),
            num('block number ' + far + ' of a show with ' + long + ' blocks', far - 1, [[far, 'Does the projector need the entry of that block itself?'], [1, 'Is there a jump to it?'], [long, 'The projector stops when it knows the block.'], [long - 1, 'The projector stops when it knows the block.'], [long - far, 'The projector starts at the first block of the show.']])
          ]], { why: 'The first block is known. Every entry leads one block further.' }),
          part('Block ' + ask + ' in this show', [[
            num('it is block number \u2026 of the show', idx + 1, [[ask, 'That is where the block lies. Count along the show.'], [idx, 'The first block of the show is number 1.'], [all.indexOf(ask) + 1, 'That is its place in the table. Count along the show.']]),
            num('the block before it', chain[idx - 1], [[ask - 1, 'That block lies beside it. Which entry says ' + ask + '?'], [says[ask] === 'end' ? null : Number(says[ask]), 'That is the block after it. Which entry says ' + ask + '?'], [chain[0], 'Does the entry of that block say ' + ask + '?']].filter(function (x) { return x[0] !== null; }))
          ]], { why: 'The entry of block ' + chain[idx - 1] + ' says ' + ask + '. An entry names the next block. It says nothing about how far along the show a block is.' }),
          part('Another show lies side by side: its blocks are ' + start + ', ' + (start + 1) + ', ' + (start + 2) + ' and so on, and the projector knows that. It wants block number ' + side + ' of this show', [
            [num('the number of that block', start + side - 1, [[start + side, 'Block ' + start + ' is the first one. Which block is the second?'], [side, 'This show does not start at block 1.'], [start + side - 2, 'Block ' + start + ' is the first one. Which block is the second?'], [side - 1, 'This show does not start at block 1.']])],
            [num('entries that it reads', 0, [[side - 1, 'The blocks lie side by side. Does the projector need the table to find the next one?'], [side, 'The blocks lie side by side. Does the projector need the table to find the next one?'], [1, 'The projector can work the number out. Does it need the table?']])]
          ], { why: 'The projector works it out: ' + start + ' + ' + side + ' \u2212 1 = ' + (start + side - 1) + '. This is how an array finds a place.' })
        ]
      };
    },
    list: range(1, 61)
  });
});
