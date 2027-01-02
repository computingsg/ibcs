/* The fresh questions of unit B2.2.3, Stacks: last in, first out. Only the page of this unit loads this script: see "Fresh questions"
   in site/README.md. Each answer comes from the few lines of JavaScript beside its kind, and tools/fresh_answers.py works it out again
   by running the printed Python. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, seq = K.seq, said = K.said, held = K.held, many = K.many, range = K.range, P = K.P,
    TABLE = K.TABLE, edited = K.edited, LINES = K.LINES, QS = K.QS, pyList = K.pyList, andAll = K.andAll, longBoxes = K.longBoxes,
    callOrders = K.callOrders, lineRun = K.lineRun, capital = K.capital, CAN = K.CAN;

  // the listings that the unit prints: tools/check-site.js compares each with typeset/gen/b2-0203.json. The last line gives the names there, where they differ
  var PY = {
    stools: ['leaving = ["07", "02", "11", "05"]', 'pile = []', 'for door in leaving:', '    pile.append(door)', 'print(pile[-1], len(pile))', 'while len(pile) > 0:', '    door = pile.pop()', '    print("return to", door)'],
    pile_trace: ['pile = []', 'pile.append("07")', 'pile.append("02")', 'print(pile.pop())', 'pile.append("11")', 'pile.append("05")', 'print(pile.pop())', 'print(pile.pop())', 'print(pile[-1])'],
    two: ['a = ["07", "02", "11", "05"]', 'b = []', 'while len(a) > 0:', '    b.append(a.pop())', 'print(b)'],
    typed: ['keys = "stoo<<ack"', 'text = []', 'for key in keys:', '    if key == "<":', '        text.pop()', '    else:', '        text.append(key)', 'print("".join(text))']
  };
  var CODE = K.listings('B2.2.3', PY, {}, { py: { pile_trace: 'py_trace', typed: 'py_back' }, jv: {} });

  var DOORS = ['02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', '14'];   // a stool is named by the door that lent it
  var ZERO = 'A door number is text here. Write it as the program shows it, with its 0: ';
  function noZero(d) { return String(Number(d)); }
  function door(l, d, wrong) { return held(l, d, (wrong || []).concat(d.charAt(0) === '0' ? [[noZero(d), ZERO + d + '.']] : [])); }
  function doorRow(l, row, wrong) {
    var plain = row.map(noZero), first = row.filter(function (d) { return d.charAt(0) === '0'; })[0];
    return seq(l, row, (wrong || []).concat(first ? [[plain, ZERO + first + '.']] : []));
  }

  kind('B2.2.3', {
    id: 'calls', q: 1, land: 1, form: 'Trace', tag: 'the calls', keeps: 'the stools and the four calls', of: 60,
    make: function (r) {
      var order = r.pick(callOrders(4, 3, 1).concat(callOrders(5, 3, 1))), names = r.sample(DOORS, order.split('A').length - 1), T = PY.pile_trace, next = 0;
      var lines = [T[0]].concat(order.split('').map(function (c) { return c === 'A' ? T[1].replace('07', names[next++]) : T[3]; }), [T[8]]);
      var run = lineRun(order, names, false), last = lines.length, left = run.left, top = left[left.length - 1];
      var rows = run.takes.map(function (t) {
        var n = t.at + 2, before = t.left.concat([t.gives]), under = t.left[t.left.length - 1];
        return [
          doorRow('after line ' + n + ': the pile, bottom first', t.left, [
            [before, 'Line ' + n + ' pops the top stool. It is no longer on the pile.'],
            [t.left.slice().reverse(), 'Write the pile from the bottom up, as Python shows a list: the last stool on is at the right.'],
            [before.slice(1), 'A pop takes the top stool, at the right end of the list.']]),
          door('after line ' + n + ': printed', t.gives, [
            [before[0], 'A pop takes the top stool: the one that went on last.'],
            [under, 'That stool is on top now. Line ' + n + ' printed the stool that came off.'],
            ['nothing', 'Line ' + n + ' prints what the pop gives back.']])
        ];
      });
      var end = [
        door('line ' + last + ' prints', top, [[left[0], '`pile[-1]` is the top: the last item of the list.'], [run.takes[2].gives, 'That stool has been popped. Which one is on top now?']]),
        num('`len(pile)` after it', left.length, [[left.length - 1, 'A peek takes nothing off.'], [names.length, 'Three stools have gone home.']])
      ];
      longBoxes([].concat.apply([], rows).concat(end));
      return {
        spec: { lines: lines },
        stem: [P('Another evening. The helper takes stools home while guests are still leaving. Trace the program.'), LINES(lines)],
        parts: [part('The pile and the screen after each pop', rows), part('The last line, a peek', [end], { why: 'A peek gives the top item and leaves it on the pile.' })]
      };
    }
  });

  var PEEK = { L: 'pile[-1]', T: 'pile.pop()' };
  kind('B2.2.3', {
    id: 'look', q: 2, land: 1, form: 'Compare', tag: 'the call', keeps: 'one pile and two lines', of: 60,
    make: function (r) {
      var n = r.int(3, 4), pile = r.sample(DOORS, n), pairs = r.sample(['LL', 'LT', 'TL', 'TT'], 2), top = pile[n - 1], under = pile[n - 2];
      var helper = function (name, pair) {
        var takes = pair.split('T').length - 1, took = pair.charAt(0) === 'T', who = 'helper ' + name + ': ', only = 'Count again: does `pile[-1]` take a stool off?';
        return {
          lines: ['x = ' + PEEK[pair.charAt(0)], 'y = ' + PEEK[pair.charAt(1)]],
          blanks: [
            door(who + '`x`', top, [[pile[0], 'The top of the pile is the last item of the list.']]),
            door(who + '`y`', took ? under : top, took
              ? [[top, 'The first line took that stool off. Which one is on top then?'], [pile[0], 'Both lines work at the top of the pile: the right-hand end of the list.']]
              : [[under, 'A look takes nothing off.'], [pile[0], 'Both lines work at the top of the pile: the right-hand end of the list.']]),
            num(who + '`len(pile)` after', n - takes, takes === 0 ? [[n - 1, only], [n - 2, only]]
              : takes === 1 ? [[n, 'One of the two lines is a pop, which takes a stool off.'], [n - 2, 'Only one of the two lines is a pop. The other one only looks.']]
              : [[n, 'Each pop takes a stool off.'], [n - 1, 'There are two pops.']])
          ]
        };
      };
      var A = helper('A', pairs[0]), B = helper('B', pairs[1]), code = function (h) { return ['`' + h.lines[0] + '`', '`' + h.lines[1] + '`']; };
      longBoxes(A.blanks.concat(B.blanks));
      return {
        spec: { pile: 'pile = ' + pyList(pile), a: A.lines, b: B.lines },
        stem: [P('Two helpers start with the same pile, `pile = ' + pyList(pile) + '`. Each runs two lines. `pile[-1]` looks at the top stool, and `pile.pop()` takes it off.'),
          TABLE(['helper', 'first line', 'second line'], [['A'].concat(code(A)), ['B'].concat(code(B))])],
        parts: [part('Helper A', [A.blanks]), part('Helper B', [B.blanks], { why: 'A peek gives the top item and leaves it there. A pop gives the top item and takes it off.' })]
      };
    }
  });

  var ENDS = ['ends with no error', 'stops with an IndexError'];
  kind('B2.2.3', {
    id: 'sabo', q: 3, land: 1, form: 'Sabo', tag: 'one pop too many', keeps: 'the worked program', bug: true, of: 60,
    make: function (r) {
      var n = r.int(3, 5), leaving = r.sample(DOORS, n), count = r.pick([n - 1, n + 1, n + 1, n + 2]), S = PY.stools, stops = count > n;
      var edits = [[S[0], 'leaving = ' + pyList(leaving)], [S[5], 'for i in range(' + count + '):']], home = Math.min(count, n), bottom = leaving[0];
      return {
        spec: { lines: edited(S, edits).lines },
        stem: [P('The gecko has changed line 6 of the worked program: the loop counts now. Tonight ' + n + ' stools went out.'), CODE('stools', { edits: edits, mark: [6] })],
        parts: [
          part('What the program prints after its first line', [[
            num('lines of `return to`', home, stops
              ? [[count, 'How many stools does the pile hold? A pop that finds it empty prints nothing.'], [n - 1, 'Every stool that was pushed comes off. Count the pushes.']]
              : [[n, 'How many times does the loop run? Each time it pops one stool.']]),
            pick('then the program', ENDS, ENDS[stops ? 1 : 0], stops
              ? [[ENDS[0], 'The loop asks for ' + count + ' stools, and the pile holds ' + n + '. A pop from an empty list stops the program.']]
              : [[ENDS[1], 'The loop pops ' + count + ' times and the pile holds ' + n + ' stools, so no pop finds it empty.']])
          ]]),
          part('The pile when the program ends or stops', [[
            num('stools still on the pile', stops ? 0 : n - count, stops
              ? [[n, 'How many stools were popped before the program stopped?']]
              : [[0, 'The loop runs only ' + count + ' times. Is every stool popped?']])
          ]], { why: stops ? 'In Java the same call, `pile.pop()`, stops with a `NoSuchElementException`. The test of the worked program, `len(pile) > 0`, ends the loop in time.'
            : 'There is no error message, and the stool of door ' + bottom + ' never goes home. The test of the worked program, `len(pile) > 0`, cannot count wrongly.' })
        ]
      };
    }
  });

  kind('B2.2.3', {
    id: 'two', q: 4, land: 2, form: 'Predict', tag: 'the piles', keeps: 'the four stools and the calls', of: 60,
    make: function (r) {
      var a = r.sample(DOORS, 4), keep = r.int(0, 2), W = PY.two, edits = [[W[0], 'a = ' + pyList(a)]].concat(keep ? [[W[2], 'while len(a) > ' + keep + ':']] : []);
      var b = a.slice(keep).reverse(), back = a.slice(0, keep).concat(b);
      return {
        spec: { lines: edited(W, edits).lines },
        stem: [P('Two piles. Line 4 takes the top stool of `a` and puts it on `b`.' + (keep ? ' Line 3 stops the loop early.' : '')), CODE('two', { edits: edits })],
        parts: [
          part('What line 5 prints', [[doorRow('line 5 prints', b, [
            [a.slice(keep), 'Each stool comes off the top of `a` and goes on `b`, so the order turns round.'],
            keep ? [a.slice().reverse(), 'The loop ends when `a` holds ' + many(keep, 'stool', 'stools') + '. Not every stool moves.'] : null])]]),
          part('After the loop', [longBoxes([
            door('on top of `b` is', a[keep], [[a[3], 'The ' + a[3] + ' went onto `b` first, so it is at the bottom of `b`.']]),
            num('`len(a)`', keep, keep ? [[0, 'The loop ends as soon as `len(a) > ' + keep + '` is false. How many stools does `a` hold then?'], [4 - keep, 'That is how many stools moved. Count the stools left in `a`.']]
              : [[4, 'Every stool has moved to `b`.'], [1, 'The loop goes on while `a` holds any stool at all.']])
          ])]),
          part('Then the stools of `b` go back onto `a` in the same way, until `b` is empty', [[doorRow('`a` is now', a, [
            [back, 'Each stool comes off the top of `b`, so the order turns round again.'],
            [a.slice().reverse(), 'That would be one move of every stool. Two moves put the order back.']])]],
            { why: 'One move from pile to pile turns the order round, and two moves put it back.' })
        ]
      };
    }
  });

  // the orders in which n stools can come home when the top one may go home at any time, each with its calls
  function homeOrders(n) {
    var out = {};
    (function go(calls, pile, next, home) {
      if (home.length === n) { out[home.join('')] = calls; return; }
      if (next < n) go(calls.concat('push'), pile.concat(next), next + 1, home);
      if (pile.length) go(calls.concat('pop'), pile.slice(0, -1), next, home.concat(pile[pile.length - 1]));
    })([], [], 0, []);
    return out;
  }
  var HOME4 = homeOrders(4);   // 14 of the 24 orders
  function allOrders(n) { return n === 1 ? [[0]] : [].concat.apply([], allOrders(n - 1).map(function (p) { return range(0, n).map(function (i) { return p.slice(0, i).concat(n - 1, p.slice(i)); }); })); }
  var TIMES = ['', '', ' twice', ' three times', ' four times'];
  function tellCalls(calls, pushed) { // "push 02 and 05, pop, push 07, pop twice"
    var out = [], next = 0, i = 0, j;
    while (i < calls.length) {
      for (j = i; j < calls.length && calls[j] === calls[i]; j++);
      if (calls[i] === 'push') { out.push('push ' + andAll(pushed.slice(next, next + j - i))); next += j - i; } else out.push('pop' + TIMES[j - i]);
      i = j;
    }
    return out.join(', ');
  }

  kind('B2.2.3', {
    id: 'gostan', q: 5, p: 'b', land: 2, form: 'Gostan', tag: 'the direction', keeps: 'the stools and their doors', of: 60,
    make: function (r) {
      var leaving = r.sample(DOORS, 4), key = r.pick(Object.keys(HOME4).filter(function (k) { return k !== '0123' && k !== '3210'; })), calls = HOME4[key];
      var home = key.split('').map(function (i) { return leaving[Number(i)]; }), depth = 0, on = 0, early = calls.slice(0, 4).filter(function (c) { return c === 'push'; }).length;
      calls.forEach(function (c) { on += c === 'push' ? 1 : -1; depth = Math.max(depth, on); });
      var PUSH4 = ['push', 'push', 'push', 'push'], POP4 = ['pop', 'pop', 'pop', 'pop'];
      return {
        spec: { leaving: leaving, home: home },
        stem: [P('Work back from the order in which the stools came home. One evening the guests left in the order ' + leaving.join(', ') + ', and each stool went on the pile when its guest left. The stools came home in the order ' + home.join(', ') + '. Write the eight calls: `push` or `pop`.')],
        parts: [
          part('The eight calls', [
            [seq('calls 1 to 4', calls.slice(0, 4), [
              [PUSH4, 'After four pushes the stools can only come home as ' + leaving.slice().reverse().join(', ') + '. Which stool came home first here?'],
              [['push', 'pop', 'push', 'pop'], 'That sends ' + leaving[0] + ' home first, and ' + leaving[1] + ' second.']])],
            [seq('calls 5 to 8', calls.slice(4), [
              [POP4, 'By call 5 only ' + many(early, 'stool has', 'stools have') + ' been pushed. The ' + leaving[early] + ' still has to go on.']])]
          ], { why: capital(tellCalls(calls, leaving)) + '.' }),
          part('The pile on that evening', [[num('the most stools on the pile at one time', depth, [
            [4, 'A stool went home before the last one came, so the four were never on the pile together.'],
            [depth - 1, 'Count the stools on the pile after each call. The highest count is asked for.'],
            [depth + 1, 'Count the stools on the pile after each call. The highest count is asked for.']])]])
        ]
      };
    }
  });
  kind('B2.2.3', {
    id: 'orders', q: 6, land: 2, form: 'Can or not?', tag: 'the order asked for', keeps: 'stools pushed in one order', of: 60,
    make: function (r) {
      var pushed = r.sample(DOORS, 4), all = allOrders(4).map(function (p) { return p.join(''); });
      var yes = r.sample(all.filter(function (k) { return HOME4[k] && k !== '0123' && k !== '3210'; }), 2), no = r.sample(all.filter(function (k) { return !HOME4[k]; }), 2);
      var D = function (i) { return pushed[Number(i)]; };
      var blank = function (key) {
        var h = key.split(''), label = h.map(D).join(', '), p, q, s;
        if (HOME4[key]) return pick(label, CAN, 'can', [['cannot', 'It can: ' + tellCalls(HOME4[key], pushed) + '.']]);
        for (p = 0; p < 4; p++) for (q = p + 1; q < 4; q++) for (s = q + 1; s < 4; s++) if (h[q] < h[s] && h[s] < h[p]) {
          return pick(label, CAN, 'cannot', [['can', 'When ' + D(h[p]) + ' comes home, ' + D(h[q]) + ' and ' + D(h[s]) + ' must both be on the pile, and ' + D(h[s]) + ' lies above ' + D(h[q]) + '. So ' + D(h[q]) + ' cannot come home before ' + D(h[s]) + '.']]);
        }
        throw new Error('no stool is in the way in ' + key);
      };
      var four = r.shuffle(yes.concat(no)).map(blank);
      return {
        spec: { pushed: pushed, orders: four.map(function (f) { return f.l.split(', '); }) },
        stem: [P('Four stools this time. They go on the pile in the order ' + pushed.join(', ') + '. The helper may take the top stool home at any time, also between two pushes. Can the stools come home in each of these orders?')],
        parts: [part('Choose for each order', [four.slice(0, 2), four.slice(2)],
          { why: 'An order cannot happen when a stool would have to come out from under another one. With four stools, 14 of the 24 orders can happen.' })]
      };
    }
  });

  var KEYED = ['stack', 'queue', 'array', 'index', 'trace', 'deque', 'python', 'string', 'output', 'record'], SLIPS = 'aeiou'.split('');
  var RUDE = /nud|cok|cuk|die|poo|pee/;   // strings that a slip must not make
  function typedRun(keys) { // the eight lines: what is printed, or the number of the key at which the program stops
    var text = [], i;
    for (i = 0; i < keys.length; i++) {
      if (keys.charAt(i) !== '<') text.push(keys.charAt(i));
      else if (text.length) text.pop();
      else return { stops: i + 1 };
    }
    return { says: text.join('') };
  }
  kind('B2.2.3', {
    id: 'keys', q: 8, land: 3, form: 'Zhng it', tag: 'the setting', keeps: 'push and pop', of: 60,
    make: function (r) {
      var word, at, k, wrong, back, keys, run, i;
      var slip = function (c) { return c !== word.charAt(at) && c !== wrong.slice(-1); };
      do {
        word = r.pick(KEYED); at = r.int(2, word.length - 1); k = r.int(1, 2); wrong = '';
        for (i = 0; i < k; i++) wrong += r.pick(SLIPS.filter(slip));
        back = r.pick(k === 2 ? [2, 2, 3, 1] : [1, 1, 2]);               // as many backspaces as wrong letters, or one more, or one fewer
        keys = word.slice(0, at) + wrong + new Array(back + 1).join('<') + word.slice(at);
        run = typedRun(keys);
      } while (RUDE.test(keys.replace(/</g, '')) || RUDE.test(run.says));
      var once = keys.replace(/<+/g, '<'), one = typedRun(once).says;   // what a reader gets who takes a run of backspaces for one
      var m1 = r.int(1, 2), j = r.int(0, m1), m2 = r.int(0, 1), deep = m1 - j + m2, letters = r.shuffle('ghkmqvxz'.split(''));
      var second = letters.slice(0, m1).join('') + new Array(j + 1).join('<') + letters.slice(m1, m1 + m2).join('') + new Array(deep + 2).join('<') + letters[3], stop = typedRun(second).stops;
      var T = PY.typed, edits = [[T[0], 'keys = ' + QS(keys)]];
      return {
        spec: { lines: edited(T, edits).lines, second: 'keys = ' + QS(second) },
        stem: [P('A text box keeps the letters of one line in a stack. In `keys`, the sign `<` stands for the backspace key. Line 8 joins the letters of the list into one string.'), CODE('typed', { edits: edits })],
        parts: [
          part('What the program prints', [[said('it prints', run.says, [
            [keys.replace(/</g, ''), 'A `<` is not a letter. It pops the last letter off the stack.'],
            [keys, 'A `<` is not kept. It pops the last letter off the stack.'],
            back > 1 ? [one, 'Each `<` takes one letter off, and there are ' + back + ' in a row.'] : null,
            run.says !== word ? [word, 'That is the word that was meant. Count the `<` signs: there ' + (back === 1 ? 'is' : 'are') + ' ' + back + ', for ' + many(k, 'wrong letter', 'wrong letters') + '.'] : null])]]),
          part('The same program with `keys = ' + QS(second) + '`. Count the keys from 1', [[num('it stops at key number', stop, [
            [second.length, 'The loop does not reach the last key. It stops at the first `<` that finds the stack empty.'],
            [stop - 1, 'Key ' + (stop - 1) + ' is a `<` that still finds a letter on the stack.'],
            [second.indexOf('<') + 1, 'The first `<` finds a letter on the stack and pops it. Go on until a `<` finds the stack empty.']])]],
            { why: 'Line 5 pops from an empty list, and Python stops with an `IndexError`. A test above line 5, `if len(text) > 0:`, lets a backspace in an empty box do nothing.' })
        ]
      };
    }
  });
});
