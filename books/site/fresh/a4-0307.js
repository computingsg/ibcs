/* The fresh questions of unit A4.3.7, genetic algorithms. Only the page of this unit loads this script: see "Fresh questions" in site/README.md.
   Here each answer comes from the rule that the question prints. tools/fresh/a4_0307.py answers each question again by another way: it tries
   every string, every cut and every flip, and never reads this script. Bits are counted from the left, and the first one is bit 1. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, seq = K.seq, words = K.words, P = K.P, TABLE = K.TABLE, range = K.range, sum = K.sum, nf = K.nf;
  K.listings('A4.3.7', {}, {});

  function until(f) { var tries = 0, x; do { x = f(); tries += 1; if (tries > 60000) throw new Error('no question after 60,000 tries'); } while (!x); return x; }
  function has(a, x) { return a.indexOf(x) >= 0; }
  function uniq(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }); }
  function and(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function code(t) { return '`' + t + '`'; }
  function cap(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
  function setOf(l, a, wrong) { var f = seq(l, a, wrong); f.set = true; return f; }   // a row whose order does not count
  function bits(l, right, wrong) { return words(l, [right], wrong, right); }           // a string of bits: spaces do not count
  function ones(s) { return s.split('1').length - 1; }
  function flip(s, at) { return s.slice(0, at - 1) + (s.charAt(at - 1) === '1' ? '0' : '1') + s.slice(at); }
  function cross(a, b, cut) { return a.slice(0, cut) + b.slice(cut); }
  function best(list, f) { var top = Math.max.apply(null, list.map(f)); return list.filter(function (x) { return f(x) === top; }); }   // all that share the first place
  function strings(n) { return range(0, Math.pow(2, n)).map(function (v) { return ('0000000' + v.toString(2)).slice(-n); }); }

  // ---------- question 1: one round of breeding, with a cut and two flips ----------
  // a hawk keeps the gulls away from its own table and from the tables beside it: 2 points for a safe table, 1 off for a hawk
  function safe(s) { return range(0, 8).filter(function (i) { return s.slice(Math.max(i - 1, 0), i + 2).indexOf('1') >= 0; }).length; }
  function worth(s) { return 2 * safe(s) - ones(s); }
  function slips(s, name) { // what comes out when one line of the rule is read wrongly
    var c = ones(s), twice = sum(range(0, 8).filter(function (i) { return s.charAt(i) === '1'; }).map(function (i) { return i === 0 || i === 7 ? 2 : 3; }));
    return [[2 * safe(s), name + 'what does a hawk cost?'], [c, name + 'which tables does a hawk keep safe?'], [2 * twice - c, name + 'a table that two hawks keep safe is still one table.'],
      [5 * c, name + 'how many tables are beside the first one, and beside the last one?'], [safe(s) - c, name + 'how many points is a safe table?'], [safe(s), name + 'that is the number of safe tables. What are they worth?']];
  }
  kind('A4.3.7', {
    id: 'round', q: 1, land: 1, form: 'Trace', tag: 'other cuts, other flips', keeps: 'the points, and how we choose', list: range(0, 60),
    make: function (r, item) {
      var first = ['child 1', 'parent 1', 'child 2', 'parent 1', 'child 1', 'child 2', 'parent 1', 'child 1', 'parent 1', 'child 2'][item % 10];
      var it = until(function () {
        var four = range(0, 4).map(function () { return range(0, 8).map(function () { return r.bool(0.34) ? '1' : '0'; }).join(''); });
        if (uniq(four).length < 4 || four.some(function (s) { return ones(s) < 1 || ones(s) > 4; })) return null;
        var rank = four.slice().sort(function (a, b) { return worth(b) - worth(a); }), p = rank[0], q = rank[1], cut = r.int(2, 6);
        if (worth(p) === worth(q) || worth(q) === worth(rank[2]) || uniq(four.map(worth)).length < 3) return null;
        var c1 = cross(p, q, cut), c2 = cross(q, p, cut), f1 = r.int(1, 8), f2 = r.int(1, 8), d1 = flip(c1, f1), d2 = flip(c2, f2);
        if (uniq([p, q, c1, c2]).length < 4 || uniq([p, q, d1, d2]).length < 4 || has(four, c1) || has(four, c2) || f1 === f2 || ones(c1) < 1 || ones(c2) < 1) return null;
        var pool = { 'parent 1': p, 'parent 2': q, 'child 1': d1, 'child 2': d2 }, top = best(Object.keys(pool), function (k) { return worth(pool[k]); });
        return top.length === 1 && top[0] === first ? { four: four, p: p, q: q, cut: cut, c1: c1, c2: c2, f1: f1, f2: f2, d1: d1, d2: d2 } : null;
      });
      var N = ['A', 'B', 'C', 'D'], name = function (s) { return N[it.four.indexOf(s)]; }, p = it.p, q = it.q, cut = it.cut;
      var cuts = function (l, a, b, mine, other) {
        return bits(l, cross(a, b, cut), [[cross(b, a, cut), cap(l) + ': whose front does this child get?'], [a, cap(l) + ': this is ' + mine + '. Where does the end of ' + other + ' begin?'], [b, cap(l) + ': this is ' + other + '. Whose front does this child get?'],
          [cross(a, b, cut + 1), cap(l) + ': count the bits of the front once more.'], [cross(a, b, cut - 1), cap(l) + ': count the bits of the front once more.'], [cross(a, b, 8 - cut), cap(l) + ': bits are counted from the left.']]);
      };
      var flips = function (l, c, at) {
        return bits(l, flip(c, at), [[c, cap(l) + ': this is the child after the cut. Which bit does chance name?'], [flip(c, 9 - at), cap(l) + ': bits are counted from the left.'], at < 8 ? [flip(c, at + 1), cap(l) + ': the first bit is bit 1.'] : null, at > 1 ? [flip(c, at - 1), cap(l) + ': count the bits once more.'] : null]);
      };
      var line = function (n, s) { return [n, code(s), String(safe(s)), String(ones(s)), String(worth(s))]; };
      return {
        spec: { four: it.four, cut: cut, flips: [it.f1, it.f2] },
        stem: [
          P('Gulls steal chips from the eight tables of a café by the sea. A wooden hawk on a table keeps this table safe, and the tables beside it too.'),
          P('A program breeds plans for the hawks. In a string of eight bits, 1 is a table with a hawk. **Points:** 2 for each table that is safe, and 1 off for each hawk.'),
          TABLE(['', 'string'], it.four.map(function (s, i) { return [N[i], code(s)]; }), 'Four strings'),
          TABLE(['chance says', ''], [['cut after bit', String(cut)], ['flip in child 1: bit', String(it.f1)], ['flip in child 2: bit', String(it.f2)]])
        ],
        parts: [
          part('How many points does each string get?', [it.four.map(function (s, i) { return num(N[i], worth(s), slips(s, N[i] + ': ')); })], { show: [TABLE(['', 'string', 'safe', 'hawks', 'points'], it.four.map(function (s, i) { return line(N[i], s); }))] }),
          part('The two best strings become the parents, and parent 1 is the better one. Cut both as chance says. Child 1 gets the front of parent 1 and the end of parent 2. Child 2 gets the rest.', [
            [pick('parent 1', N, name(p), N.map(function (n) { return [n, n === name(q) ? 'Parent 1: the better one comes first.' : 'Parent 1: which two strings have the most points?']; })),
              pick('parent 2', N, name(q), N.map(function (n) { return [n, n === name(p) ? 'Parent 2: the better one comes first.' : 'Parent 2: which two strings have the most points?']; }))],
            [cuts('child 1, cut', p, q, 'parent 1', 'parent 2'), cuts('child 2, cut', q, p, 'parent 2', 'parent 1')]
          ]),
          part('Now one bit flips in each child, as chance says. What are the children now, and how many points do they get?', [
            [flips('child 1, flip', it.c1, it.f1), num('points of child 1', worth(it.d1), slips(it.d1, 'Points of child 1: ').concat([[worth(it.c1), 'Points of child 1: that is the child before the flip.']]))],
            [flips('child 2, flip', it.c2, it.f2), num('points of child 2', worth(it.d2), slips(it.d2, 'Points of child 2: ').concat([[worth(it.c2), 'Points of child 2: that is the child before the flip.']]))]
          ], { show: [TABLE(['', 'string', 'safe', 'hawks', 'points'], [line('1', it.d1), line('2', it.d2)], 'The two children')] }),
          part('The parents stay for the next round, and the children join them. Which of the four is the best now?', [[pick('the best', ['parent 1', 'parent 2', 'child 1', 'child 2'], first, ['parent 1', 'parent 2', 'child 1', 'child 2'].map(function (n) { return [n, (n.charAt(0) === 'c' ? 'A child is not better only because it is a child.' : 'A parent is not better only because it was chosen.') + ' Compare the points of all four.']; }))]],
            { why: 'Parents: ' + worth(p) + ' and ' + worth(q) + ' points. Children: ' + worth(it.d1) + ' and ' + worth(it.d2) + '. A child may be better than its parents, or worse.' })
        ]
      };
    }
  });

  // ---------- question 3: what can come out when nothing flips ----------
  var COLOURS = ['r', 'g', 'w', 'y'];
  // how many different letters stand at the six places
  var SPREAD = [[1, 2, 2, 2, 2, 2], [1, 1, 2, 2, 2, 3], [1, 2, 2, 2, 2, 3], [1, 1, 2, 2, 3, 3], [1, 1, 2, 2, 2, 2], [1, 1, 2, 3, 3, 3], [1, 2, 2, 2, 3, 3], [1, 1, 2, 2, 3, 4], [1, 1, 2, 2, 2, 4], [1, 1, 3, 3, 2, 4]];
  kind('A4.3.7', {
    id: 'noflip', q: 3, land: 1, form: 'Predict', tag: 'no flips any more', keeps: 'the four strings of the start', list: range(0, 60),
    make: function (r, item) {
      var can = [2, 1, 3, 2, 1, 3][item % 6];
      var it = until(function () {
        var size = r.shuffle(SPREAD[item % 10]), cols = size.map(function (n) { // the letters of one place, from string A to string D
          var use = r.sample(COLOURS, n), col = use.slice();
          while (col.length < 4) col.push(r.pick(use));
          return r.shuffle(col);
        });
        var four = range(0, 4).map(function (i) { return cols.map(function (c) { return c[i]; }).join(''); });
        if (uniq(four).length < 4) return null;
        var mixed = function () { return cols.map(function (c) { return r.pick(c); }).join(''); }, yes = [], no = [], tries = 0;
        while (yes.length < can && tries < 400) { var s = mixed(); tries += 1; if (!has(four, s) && !has(yes, s)) yes.push(s); }
        while (no.length < 4 - can && tries < 800) { // one letter stands where none of the four has it
          var t = mixed(), at = r.int(0, 5), out = COLOURS.filter(function (x) { return !has(cols[at], x); }); tries += 1;
          if (out.length) { t = t.slice(0, at) + r.pick(out) + t.slice(at + 1); if (!has(no, t)) no.push(t); }
        }
        if (yes.length < can || no.length < 4 - can) return null;
        var open = range(0, 6).filter(function (i) { return size[i] > 1; }), two = r.sample(open, 2).sort();
        if (size[two[0]] === size[two[1]] && uniq(open.map(function (i) { return size[i]; })).length > 1) return null;
        return { size: size, cols: cols, four: four, yes: yes, ask: r.shuffle(yes.concat(no)), two: two };
      });
      var N = ['A', 'B', 'C', 'D'], alone = range(1, 7).filter(function (i) { return it.size[i - 1] === 1; }), all = it.size.reduce(function (a, b) { return a * b; }, 1);
      var judge = function (s) { return pick(s, ['yes', 'no'], has(it.yes, s) ? 'yes' : 'no', [['yes', s + ': take one place after the other. Which letters can stand there?'], ['no', s + ': take one place after the other. Which letters can stand there?']]); };
      var near = range(1, 7).filter(function (i) { return it.size[i - 1] === 2; });
      return {
        spec: { four: it.four, places: it.two.map(function (i) { return i + 1; }), ask: it.ask },
        stem: [
          P('A program breeds patterns for sticks of candy. A string has six letters, one for each stripe: r is red, g is green, w is white, y is yellow. These are the four strings of the start.'),
          TABLE(['', '1', '2', '3', '4', '5', '6'], it.four.map(function (s, i) { return [N[i]].concat(s.split('')); }), 'The places are counted from 1 to 6'),
          P('**The flips are off:** no letter changes by chance. The program only cuts two strings at the same place and joins them anew, round after round. Any two strings may be the parents, old ones or new ones, and the cut may be anywhere.')
        ],
        parts: [
          part('At which places do all four strings have the same letter? There may be one place or more.', [[setOf('places', alone, [[near.length ? near.slice(0, 1) : [], 'Look down each column of the table. Are all four letters the same?'], alone.length > 1 ? [alone.slice(0, 1), 'There is one more.'] : null, alone.length > 1 ? [alone.slice(1), 'There is one more.'] : null].concat(alone.map(function (x) { return [[x - 1], 'The first place is place 1.']; })))]]),
          part('How many different letters can ever stand at these places?', [it.two.map(function (i) { return num('place ' + (i + 1), it.size[i], [[4, 'Place ' + (i + 1) + ': there are four colours and four strings. Which letters stand in this column?'], [1, 'Place ' + (i + 1) + ': is it the same letter in all four strings?'], [2, 'Place ' + (i + 1) + ': look down the column once more. How many different letters do you see?'], [3, 'Place ' + (i + 1) + ': look down the column once more. Is a letter there twice?']]); })], {
            show: [TABLE(['place', 'letters in the column'], it.two.map(function (i) { return [String(i + 1), uniq(it.cols[i]).sort().join(', ')]; }))]
          }),
          part('Can these strings come out one day?', [it.ask.slice(0, 2).map(judge), it.ask.slice(2).map(judge)], {
            show: [TABLE(['string', 'why'], it.ask.map(function (s) {
              var bad = range(0, 6).filter(function (i) { return !has(it.cols[i], s.charAt(i)); });
              return [code(s), bad.length ? 'No string has ' + s.charAt(bad[0]) + ' at place ' + (bad[0] + 1) + ', and a cut never moves a letter to another place.' : 'Each letter stands at its place in one of the four.'];
            }))]
          }),
          part('With four colours there are 4 × 4 × 4 × 4 × 4 × 4 = 4,096 strings. How many of them can come out without flips?', [[num('strings', all, [[sum(it.size), 'Do the choices add up, or do they multiply?'], [4096, 'That is all of them. But cuts alone bring no new letter to a place. Which letters can stand at each one?'], [4, 'These are the strings of the start. Cuts make new ones.'], [Math.pow(4, 6 - alone.length), 'Can each of the four letters stand at the other places?'], [Math.pow(2, 6 - alone.length), 'Are there two letters at each of the other places?'], [16, 'Take one place after the other. How many letters can stand there?'], [24, 'Take one place after the other. How many letters can stand there?']])]], {
            why: it.size.join(' × ') + ' = ' + all + '. Only a flip can bring in the other ' + nf(4096 - all) + '.'
          })
        ]
      };
    }
  });

  // ---------- question 4: one of three lines is gone ----------
  function pairs(s) { return range(1, s.length).filter(function (i) { return s.slice(i - 1, i + 1) === '11'; }).length; }
  function stands(s) { return range(0, s.length).filter(function (i) { return s.charAt(i) === '1'; }); }
  // gone: 0 when all three lines are there
  function takes(s, t, gone) { return gone !== 3 && ones(s) > t.most ? 0 : (gone === 1 ? 0 : sum(stands(s).map(function (i) { return t.row[i]; }))) - (gone === 2 ? 0 : t.off * pairs(s)); }
  var ALL7 = strings(7), COUNTS = { 3: 'three', 4: 'four' };
  kind('A4.3.7', {
    id: 'line', q: 4, land: 2, form: 'Sabo', bug: true, tag: 'one line of the points is gone', keeps: 'the breeding itself', list: range(0, 60),
    make: function (r, item) {
      var gone = item % 3 + 1, most = item % 2 ? 3 : 4, wins = [0, 1, 2, 3][Math.floor(item / 3) % 4];
      var it = until(function () {
        var t = { row: r.sample(range(2, 13), 7), off: r.int(3, 6), most: most }, left = function (s) { return takes(s, t, gone); }, full = function (s) { return takes(s, t, 0); };
        var tops = best(ALL7, left), s;
        if (gone === 1) { s = r.pick(tops.filter(function (x) { return ones(x) >= 2 && ones(x) <= most; })); }
        else { if (tops.length > 1) return null; s = tops[0]; }
        if (gone === 2 && !pairs(s)) return null;                                             // nobody would miss the line
        if (gone === 3 && (ones(s) <= most || ones(s) > 6)) return null;
        var near = ALL7.filter(function (x) { return x !== s && ones(x) >= 2 && ones(x) <= most && full(x) > 4; }), over = ALL7.filter(function (x) { return x !== s && ones(x) === most + 1; });
        var three = r.sample(near, r.bool(0.5) ? 3 : 2); if (three.length < 3) three.push(r.pick(over));
        if (wins && gone !== 3 || gone === 3) { var top = best(ALL7, full); if (top.length > 1) return null; if (!has(three, top[0]) && top[0] !== s) three[0] = top[0]; }
        three = r.shuffle(three);
        var four = [s].concat(three), top4 = best(four, full);
        if (uniq(four).length < 4 || top4.length > 1 || uniq(three.map(full)).length < 3) return null;
        var place = four.indexOf(top4[0]);
        if (gone === 3 ? place !== (wins || 1) : place !== wins) return null;
        return { t: t, s: s, three: three, points: left(s), place: place };
      });
      var t = it.t, N = ['S', 'T', 'U', 'V'], four = [it.s].concat(it.three), now = function (s) { return takes(s, t, 0); }, plain = function (s) { return sum(stands(s).map(function (i) { return t.row[i]; })); };
      var blank = function (l, s) {
        return num(l, now(s), [[plain(s), ones(s) > most ? l + ': how many stands are there?' : l + ': are there stands side by side?'], [plain(s) - t.off * pairs(s), l + ': how many stands are there?'], [plain(s) - t.off, l + ': count the pairs of stands side by side once more.'], [plain(s) - t.off * (pairs(s) + 1), l + ': count the pairs of stands side by side once more.'], [plain(s) - t.off * ones(s), l + ': line 2 takes nothing off for a stand that is alone.'], [-t.off * pairs(s), l + ': which customers does line 1 add?'], s === it.s ? [it.points, l + ': these are the points without the line.'] : null, [0, l + ': count the stands once more.']]);
      };
      var lines = ['Add the customers of each place with a stand.', 'Take ' + t.off + ' off for each pair of stands side by side. They share their customers. Three in a row are two pairs.', 'More than ' + COUNTS[most] + ' stands: 0 points in all. The firm owns only ' + COUNTS[most] + '.'];
      return {
        spec: { row: t.row, off: t.off, most: most, s: it.s, points: it.points, three: it.three },
        stem: [
          P('In winter a firm sells hot chestnuts in a long street. There are seven places for a stand, in a row. In a string of seven bits, 1 is a place with a stand.'),
          TABLE(['place', '1', '2', '3', '4', '5', '6', '7'], [['customers'].concat(t.row.map(String))], 'Customers in ten minutes'),
          TABLE(['line', 'the fitness function'], lines.map(function (x, i) { return [String(i + 1), x]; }), 'It should have three lines'),
          P('**One line is gone, and the program runs without it.** The breeding went on until nothing got better. It ends with string S, ' + code(it.s) + ', and gives it **' + it.points + ' points**. No string gets more.'),
          TABLE(['', 'string'], it.three.map(function (s, i) { return [N[i + 1], code(s)]; }), 'Three other strings')
        ],
        parts: [
          part('Which line is gone?', [[pick('gone', ['line 1', 'line 2', 'line 3'], 'line ' + gone, [['line 1', 'Without line 1, no customer counts. Can S have ' + nf(it.points) + ' points then?'], ['line 2', 'Are two stands side by side in S? Add its customers yourself, with line 2 and without it.'], ['line 3', 'Count the stands in S. What does line 3 say about so many?']])]], {
            why: gone === 1 ? 'S has customers, and it gets 0 points. So nobody adds them.' : gone === 2 ? 'The customers of S: ' + stands(it.s).map(function (i) { return t.row[i]; }).join(' + ') + ' = ' + it.points + '. Stands are side by side in S, and nothing is taken off.' : 'S has ' + ones(it.s) + ' stands. With line 3 it would get 0 points.'
          }),
          part('The line is back. How many points does S get now?', [[blank('S', it.s)]], { why: ones(it.s) > most ? 'More than ' + COUNTS[most] + ' stands: 0 points.' : sumline(it.s, t) }),
          part('And how many do the other three get, with all three lines?', [it.three.map(function (s, i) { return blank(N[i + 1], s); })], {
            show: [TABLE(['', 'points'], it.three.map(function (s, i) { return [N[i + 1], ones(s) > most ? ones(s) + ' stands: 0' : sumline(s, t)]; }))]
          }),
          part('Which of the four is the best now?', [[pick('the best', N, N[it.place], N.map(function (n) { return [n, 'Compare the points of all four, with all three lines.']; }))]], { why: 'The breeding did its work both times. It looks for points, and it cannot know that a line of them is gone.' })
        ]
      };
    }
  });
  function sumline(s, t) { var n = pairs(s); return stands(s).map(function (i) { return t.row[i]; }).join(' + ') + (n ? ' \u2212 ' + (n > 1 ? n + ' × ' : '') + t.off : '') + ' = ' + nf(takes(s, t, 0)); }

  // ---------- question 5: an order, a cut, and a better way to join ----------
  var HUTS = ['A', 'B', 'C', 'D', 'E'];
  function forms(s) { return [s, s.split('').join(','), s.split('').join('-')]; }          // C A D, C,A,D or C-A-D
  function order(l, right, wrong) { return words(l, forms(right), wrong, right.split('').join(' ')); }
  function swap(s, a, b) { var x = s.split(''), y = x[a]; x[a] = x[b]; x[b] = y; return x.join(''); }
  function fill(p, q, cut) { var front = p.slice(0, cut); return front + q.split('').filter(function (x) { return front.indexOf(x) < 0; }).join(''); }
  var TH = { 1: 'first', 2: 'second', 3: 'third', 4: 'fourth', 5: 'fifth' };
  kind('A4.3.7', {
    id: 'order', q: 5, land: 2, form: 'Zhng it', tag: 'an order in place of bits', keeps: 'two parents, one cut', list: range(0, 60),
    make: function (r, item) {
      var two = item % 3 === 2, cut = item % 2 ? 3 : 2, want = [0, 1, 2, 0, 1][item % 5];   // want: how many of the two parents are shorter than the child
      var it = until(function () {
        var at = [[0, 0]].concat(range(0, 5).map(function () { return [r.int(-16, 16), r.int(-16, 16)]; }));
        var min = at.map(function (a) { return at.map(function (b) { var d = Math.sqrt(Math.pow(a[0] - b[0], 2) + Math.pow(a[1] - b[1], 2)); return a === b ? 0 : Math.round(d) + 2; }); });
        if (min.some(function (row, i) { return row.some(function (m, j) { return i !== j && (m < 6 || m > 30); }); })) return null;
        var p = r.shuffle(HUTS).join(''), q = r.shuffle(HUTS).join(''), child = cross(p, q, cut), twice = HUTS.filter(function (x) { return child.split(x).length > 2; }), none = HUTS.filter(function (x) { return child.indexOf(x) < 0; });
        if (twice.length !== (two ? 2 : 1)) return null;
        var good = fill(p, q, cut), spots = r.sample(range(0, 5), 2).sort(), then = swap(good, spots[0], spots[1]);
        var long = function (s) { var w = [0].concat(s.split('').map(function (x) { return HUTS.indexOf(x) + 1; }), [0]); return range(1, 7).map(function (i) { return min[w[i - 1]][w[i]]; }); };
        if (good === p || good === q || then === p || then === q || uniq([p, q, good].map(function (s) { return sum(long(s)); })).length < 3) return null;
        if ([p, q].filter(function (s) { return sum(long(s)) < sum(long(good)); }).length !== want) return null;
        return { min: min, p: p, q: q, child: child, twice: twice, none: none, good: good, spots: spots, then: then, long: long };
      });
      var p = it.p, q = it.q, L = it.long, way = L(it.good), all = sum(way), say = function (s) { return s.split('').join(' '); }, V = ['V'].concat(HUTS);
      return {
        spec: { min: it.min, p: p, q: q, cut: cut, swap: it.spots.map(function (i) { return i + 1; }) },
        stem: [
          P('Every morning a snowmobile brings bread to five ski huts, A to E. It starts in the village V and comes back to V. An order of the huts is a string of five letters, and a shorter trip is better.'),
          TABLE([''].concat(V), it.min.map(function (row, i) { return [V[i]].concat(row.map(function (m, j) { return i === j ? '' : String(m); })); }), 'Minutes from place to place'),
          TABLE(['', 'order'], [['P', code(say(p))], ['Q', code(say(q))]], 'Two parents. Both are cut after the ' + TH[cut] + ' hut')
        ],
        parts: [
          part('Only cut and join: the child gets the front of P and the end of Q. What is the child? Which hut comes twice in it, and which one is missing? There may be two of each.', [
            [order('the child', it.child, [[cross(q, p, cut), 'The child: whose front does it have?'], [it.good, 'The child: here you only cut and join. What stands after the cut in Q?'], [cross(p, q, cut + 1), 'The child: count the huts of the front once more.'], [cross(p, q, cut - 1), 'The child: count the huts of the front once more.']])],
            [setOf('twice', it.twice, [[it.none, 'Twice: go through the child. Is this hut in it?'], it.twice.length > 1 ? [it.twice.slice(0, 1), 'Twice: there is one more.'] : null, it.twice.length > 1 ? [it.twice.slice(1), 'Twice: there is one more.'] : null]),
              setOf('missing', it.none, [[it.twice, 'Missing: go through the child. Is this hut in it?'], it.none.length > 1 ? [it.none.slice(0, 1), 'Missing: there is one more.'] : null, it.none.length > 1 ? [it.none.slice(1), 'Missing: there is one more.'] : null])]
          ]),
          part('A better way to join: keep the front of P. Then go through the whole of Q from the left, and add each hut that is not there yet.', [[order('the order', it.good, [[it.child, 'The order: two good orders, cut and joined, need not be an order. Is each hut in it once?'], [fill(q, p, cut), 'The order: whose front do you keep?'], [p, 'The order: this is P itself. In which order do you look for the huts to add?'], [q, 'The order: this is Q itself. Whose front do you keep?'], [p.slice(0, cut) + q.split('').filter(function (x) { return p.slice(0, cut).indexOf(x) < 0; }).reverse().join(''), 'The order: you go through Q from the left.']])]]),
          part('How long is the trip in this order, from V to V? Type the minutes of its six pieces, and then their sum.', [
            [seq('the pieces', way, [[way.slice(0, 5), 'The pieces: where does the trip end?'], [way.slice(1), 'The pieces: where does the trip begin?'], [way.slice(1, 5), 'The pieces: where does the trip begin, and where does it end?'], [L(p), 'The pieces: these belong to P. Which order did you just make?'], [L(q), 'The pieces: these belong to Q. Which order did you just make?']])],
            [num('the sum', all, [[all - way[5], 'The sum: is the way back to V in it?'], [all - way[0], 'The sum: is the way to the first hut in it?'], [all - way[0] - way[5], 'The sum: where does the trip begin, and where does it end?'], [sum(L(p)), 'The sum: P takes as long as that. How long is the new order?'], [sum(L(q)), 'The sum: Q takes as long as that. How long is the new order?']])]
          ], { why: way.join(' + ') + ' = ' + all + ' minutes. P takes ' + sum(L(p)) + ', and Q takes ' + sum(L(q)) + '.' + [' The child is better than both.', ' The child is better than one of them.', ' This child is worse than both.'][[p, q].filter(function (s) { return sum(L(s)) < all; }).length] }),
          part('An order has no bits to flip. Here is a small change by chance: in the order that you have just measured, the ' + TH[it.spots[0] + 1] + ' and the ' + TH[it.spots[1] + 1] + ' hut change places. What is the order now?', [[order('the new order', it.then, [[it.good, 'The new order: nothing has changed places yet.'], [swap(p, it.spots[0], it.spots[1]), 'The new order: this was P. Which order did you measure?'], [swap(it.child, it.spots[0], it.spots[1]), 'The new order: begin with the order that has each hut once.']].concat(it.spots[1] < 4 ? [[swap(it.good, it.spots[0] + 1, it.spots[1] + 1), 'The new order: count the places from the left, and begin with 1.']] : []))]], { why: 'Each hut is still there once, so this change always gives an order that works.' })
        ]
      };
    }
  });

  // ---------- question 6: from the child back to the cut and the flip ----------
  // every way in which a child can come from two parents, with one cut and one flip: [front, cut, flip]
  function ways(e, f, child) {
    var out = [];
    [['E', e, f], ['F', f, e]].forEach(function (x) { range(1, 8).forEach(function (cut) { var c = cross(x[1], x[2], cut); range(1, 9).forEach(function (at) { if (flip(c, at) === child) out.push([x[0], cut, at]); }); }); });
    return out;
  }
  kind('A4.3.7', {
    id: 'back', q: 6, land: 2, form: 'Gostan', tag: 'from the child back to the cut', keeps: 'one cut and one flip', list: range(0, 60),
    make: function (r, item) {
      var front = item % 2 ? 'F' : 'E', near = item % 4 > 1;
      var it = until(function () {
        var e = range(0, 8).map(function () { return r.pick(['0', '1']); }).join(''), f = range(0, 8).map(function () { return r.pick(['0', '1']); }).join('');
        var far = range(0, 8).filter(function (i) { return e.charAt(i) !== f.charAt(i); });
        if (far.length < 4 || far.length > 6) return null;
        var a = front === 'E' ? e : f, b = front === 'E' ? f : e, cut = r.int(2, 6), at = r.int(1, 8);
        if (near !== (Math.abs(at - cut - 0.5) < 2)) return null;                       // half of the time the flip is close to the cut
        var one = flip(cross(a, b, cut), at), w1 = ways(e, f, one);
        if (w1.length !== 1 || one === e || one === f) return null;
        var c2 = r.int(1, 6), at2 = r.int(1, 8), two = flip(cross(e, f, c2), at2), w2 = ways(e, f, two);
        if (w2.length !== 2 || w2.some(function (w) { return w[0] !== 'E'; }) || w2[0][2] !== w2[1][2] || w2[1][1] !== w2[0][1] + 1 || two === one || two === e || two === f) return null;
        return { e: e, f: f, one: one, two: two, w1: w1[0], w2: w2 };
      });
      var w = it.w1, cuts = [it.w2[0][1], it.w2[1][1]], at2 = it.w2[0][2], other = w[0] === 'E' ? 'F' : 'E', same = cuts[1];
      var cutTraps = range(1, 8).filter(function (c) { return Math.abs(c - w[1]) < 3; }).map(function (c) { return [c, 'The cut: compare the child with both parents, bit by bit. Where does it change from one to the other?']; });
      var flipTraps = function (l, at, cut, a, b) {
        return [[9 - at, l + 'bits are counted from the left.'], [at - 1, l + 'the first bit is bit 1.'], [at + 1, l + 'count the bits once more.'], [cut, l + 'that is the cut. Which bit of the child comes from neither side?']];
      };
      return {
        spec: { e: it.e, f: it.f, one: it.one, two: it.two },
        stem: [
          P('A program breeds tricks with a skipping rope. A string stands for eight jumps: 1 is a jump with your arms crossed, and 0 is a jump with your arms open.'),
          TABLE(['', '1', '2', '3', '4', '5', '6', '7', '8'], [['E'].concat(it.e.split('')), ['F'].concat(it.f.split(''))], 'The parents'),
          TABLE(['', '1', '2', '3', '4', '5', '6', '7', '8'], [['1'].concat(it.one.split('')), ['2'].concat(it.two.split(''))], 'Child 1 and child 2'),
          P('Each child has the front of one parent and the end of the other, with a cut of its own. Then **exactly one** of its bits flipped.')
        ],
        parts: [
          part('Child 1: whose front does it have? After which bit was the cut? And which bit flipped?', [
            [pick('child 1, front of', ['E', 'F'], w[0], [[other, 'The front: compare the first bits of the child with E and with F. One flip can change one bit, and no more.']]), num('child 1, cut after bit', w[1], cutTraps)],
            [num('child 1, flipped bit', w[2], flipTraps('The flip: ', w[2], w[1]))]
          ], { why: 'The front of ' + w[0] + ' up to bit ' + w[1] + ' and the end of ' + other + ' make ' + code(cross(w[0] === 'E' ? it.e : it.f, w[0] === 'E' ? it.f : it.e, w[1])) + '. The child differs from it in bit ' + w[2] + ' alone.' }),
          part('Child 2 has the front of E. There are two places where its cut may have been. After which two bits? And which bit flipped?', [
            [setOf('child 2, cut after bit', cuts, [[[cuts[0]], 'That is one of the two.'], [[cuts[1]], 'That is one of the two.'], [[cuts[0] - 1, cuts[0]], 'The cut: compare bit ' + cuts[0] + ' of the child with E and with F.'], [[cuts[1], cuts[1] + 1], 'The cut: compare bit ' + (cuts[1] + 1) + ' of the child with E and with F.']])],
            [num('child 2, flipped bit', at2, flipTraps('The flip: ', at2, cuts[0]).concat([[same, 'The flip: E and F have the same bit there. Does the child have another one?']]))]
          ], { why: 'E and F have the same bit at place ' + same + '. So nobody can see from whom the child has it.' })
        ]
      };
    }
  });

  // ---------- question 9: one program, two runs ----------
  var ROUNDS = [0, 100, 200, 300, 400, 500, 600];
  // sentences about the two runs. b: the shortest way in the table, first: the run that was ahead at the time that is asked for
  var SAID = [
    ['may', true, function (b) { return 'There may be an order with less than ' + b + ' km.'; }, 'nobody has measured all orders', 'has the program measured every order?'],
    ['third', true, function () { return 'A third run may end with another number.'; }, 'chance plays a part in each run', 'who says where to cut, and what changes?'],
    ['never', true, function () { return 'If we add a third run, our shortest way cannot get longer.'; }, 'we keep the best of all runs', 'which way do we drive when the third run ends with a longer one?'],
    ['known', true, function (b) { return 'Of all the orders that the program has measured, none has less than ' + b + ' km.'; }, 'the table keeps the shortest way so far', 'what do the numbers in the table stand for?'],
    ['none', false, function (b) { return 'No order of the 24 containers has less than ' + b + ' km.'; }, 'the program has not measured all orders', 'is the best so far the best of all?'],
    ['again', false, function (b) { return 'The next run ends with ' + b + ' km too, because it is the same program.'; }, 'chance plays a part in each run', 'who says where to cut, and what changes?'],
    ['learnt', false, function () { return 'The next run is better than both, because the program has learned from them.'; }, 'each run begins anew', 'with which orders does a new run begin?'],
    ['all', false, function () { return 'After 600 rounds the program has tried every order.'; }, 'there are far too many orders', 'how many orders do 24 containers have?']
  ];
  kind('A4.3.7', {
    id: 'twice', q: 9, land: 3, form: 'Like that also can?', tag: 'the same program, started twice', keeps: 'one map, one program', list: range(0, 60),
    make: function (r, item) {
      var turn = item % 2 === 0, lose = item % 4 !== 3;     // turn: the run that is ahead changes. lose: to stop early costs something
      var it = until(function () {
        var run = function () { // the shortest way so far: it gets shorter, or it stays
          var km = r.int(300, 420), out = [km], stay = r.sample([2, 3, 4, 5, 6], r.int(1, 3));
          range(1, 7).forEach(function (i) { if (!has(stay, i)) km -= Math.max(3, Math.round(r.int(24, 90) / (1 + 0.55 * (i - 1)))); out.push(km); });
          return out;
        };
        var a = run(), b = run(), stop = function (x) { return range(1, 7).filter(function (i) { return x[i] === x[i - 1]; })[0]; };
        var sa = stop(a), sb = stop(b), i = r.int(1, 3), j = r.int(4, 6);
        if (!sa || !sb || sa === sb || range(0, 7).some(function (k) { return a[k] === b[k]; }) || a[6] < 120 || b[6] < 120) return null;
        if (((a[i] < b[i]) !== (a[j] < b[j])) !== turn) return null;
        var end = Math.min(a[6], b[6]), got = Math.min(a[sa], b[sb]);
        if ((got > end) !== lose || (lose && got - end < 3)) return null;
        return { a: a, b: b, sa: sa, sb: sb, i: i, j: j, end: end, got: got };
      });
      var truths = r.sample(SAID.filter(function (x) { return x[1]; }), 2), lies = r.sample(SAID.filter(function (x) { return !x[1]; }), 2);
      var said = [[truths[0], lies[0]], [lies[0], truths[0]], [truths[0], truths[1]], [lies[0], lies[1]], [lies[1], truths[1]], [truths[1], lies[1]]][item % 6];
      var ahead = function (k) { return it.a[k] < it.b[k] ? 'run 1' : 'run 2'; }, runs = ['run 1', 'run 2'];
      var who = function (k) { var l = 'after ' + ROUNDS[k] + ' rounds'; return pick(l, runs, ahead(k), runs.map(function (x) { return [x, 'After ' + ROUNDS[k] + ' rounds: is a longer way better, or a shorter one?']; })); };
      var halt = function (l, x, s, y) { return num(l, ROUNDS[s], [[ROUNDS[s - 1], cap(l) + ': the program sees it only at the next line.'], [ROUNDS[y], cap(l) + ': that is the other run.'], [600, cap(l) + ': is there an earlier line with the same number as the line above it?'], [x[s], cap(l) + ': these are km. How many rounds?']]); };
      return {
        spec: { a: it.a, b: it.b, asked: [it.i, it.j], said: said.map(function (x) { return x[0]; }) },
        stem: [
          P('A lorry empties 24 containers for old clothes, all over a town, and comes back to its yard. A program breeds the order of the containers. It was started twice, with the same map. The table shows the shortest way of each run so far.'),
          TABLE(['rounds', 'run 1, km', 'run 2, km'], ROUNDS.map(function (n, k) { return [String(n), String(it.a[k]), String(it.b[k])]; }))
        ],
        parts: [
          part('Which run is ahead?', [[who(it.i), who(it.j)]]),
          part('Here is a rule to stop. Every 100 rounds the program compares its line of the table with the line above. It stops when the way has not become shorter. After how many rounds does each run stop?', [[halt('run 1', it.a, it.sa, it.sb), halt('run 2', it.b, it.sb, it.sa)]], { why: 'Run 1 stops with ' + it.a[it.sa] + ' km, and run 2 with ' + it.b[it.sb] + ' km.' }),
          part('With this rule, the lorry takes the shorter of the two ways. How many km longer is it than the shortest way in the table?', [[num('km longer', it.got - it.end, [[0, 'Does the way get shorter again later, in one of the two runs?'], [Math.max(it.a[it.sa], it.b[it.sb]) - it.end, 'Which of the two ways does the lorry take?'], [it.got, 'That is the whole way. How much longer is it?'], [it.end, 'That is the shortest way in the table. Compare the two.'], [it.a[it.sa] - it.a[6], 'Compare with the shortest way of both runs.'], [it.b[it.sb] - it.b[6], 'Compare with the shortest way of both runs.'], [Math.abs(it.a[it.sa] - it.b[it.sb]), 'That is how far the two runs are apart when they stop.']])]], { why: it.got + ' \u2212 ' + it.end + ' = ' + (it.got - it.end) + '. ' + (it.got > it.end ? 'The rule saves rounds, and it can miss something.' : 'This time the rule costs nothing.') }),
          part('Two people write about the runs. Are these sentences right?', [said.map(function (x, k) { return pick((k + 1) + ': ' + x[2](it.end), ['right', 'wrong'], x[1] ? 'right' : 'wrong', ['right', 'wrong'].map(function (w) { return [w, 'Sentence ' + (k + 1) + ': ' + x[4]]; })); })], {
            show: [TABLE(['', 'why'], said.map(function (x, k) { return [String(k + 1), (x[1] ? 'Right: ' : 'Wrong: ') + x[3] + '.']; }))]
          })
        ]
      };
    }
  });

  // ---------- question 10: a wheel, a tournament, and the two best ----------
  // the points of four catapults: 10, 20, 25 or 50 in all, so that 100 turns give whole numbers
  var THROWS = [[4, 3, 2, 1], [9, 5, 4, 2], [7, 6, 4, 3], [10, 5, 3, 2], [8, 7, 3, 2], [9, 6, 4, 1], [11, 4, 3, 2], [8, 5, 4, 3], [7, 6, 5, 2], [10, 7, 5, 3], [9, 8, 6, 2], [12, 6, 4, 3], [11, 8, 4, 2], [10, 8, 6, 1], [9, 7, 5, 4], [13, 7, 3, 2], [20, 14, 10, 6], [18, 15, 12, 5], [21, 13, 9, 7], [17, 15, 10, 8], [19, 16, 11, 4], [22, 12, 13, 3], [16, 14, 11, 9], [23, 11, 10, 6]];
  kind('A4.3.7', {
    id: 'wheel', q: 10, land: 3, form: 'Compare', tag: 'three ways to choose the parents', keeps: 'four candidates, their points', list: range(0, 60),
    make: function (r, item) {
      var N = ['A', 'B', 'C', 'D'], rank = [3, 2, 4, 3, 2, 4, 3, 4][item % 8];
      var it = until(function () {
        var pts = r.shuffle(THROWS[item % 24]), all = sum(pts), sorted = pts.slice().sort(function (a, b) { return b - a; }), x = r.int(1, all), y = r.int(1, all);
        var ends = pts.map(function (p, i) { return sum(pts.slice(0, i + 1)); }), who = function (f) { return ends.filter(function (e) { return e < f; }).length; };
        if (who(x) === who(y) || x > y && r.bool(0.5)) return null;
        if (who(x) + who(y) === 1 && r.bool(0.7)) return null;
        var draws = [r.sample([0, 1, 2, 3], 2), r.sample([0, 1, 2, 3], 2)], win = draws.map(function (d) { return pts[d[0]] > pts[d[1]] ? d[0] : d[1]; });
        if (win[0] === win[1] || (win.every(function (w) { return sorted.indexOf(pts[w]) < 2; }) && r.bool(0.8))) return null;
        return { pts: pts, all: all, ends: ends, x: x, y: y, who: who, draws: draws, win: win, ask: pts.indexOf(sorted[rank - 1]) };
      });
      var turns = 100 / it.all, one = function (i) { return num(N[i], it.pts[i] * turns, [[it.pts[i], N[i] + ': that is its number of fields. How often does one field come up in 100 turns?'], [25, N[i] + ': do all four have the same number of fields?'], [it.pts[i] * 10, N[i] + ': how often does one field come up in 100 turns?'], [it.pts[i] * it.all, N[i] + ': how often does one field come up in 100 turns?']]); };
      var owner = function (f) { return pick('field ' + f, N, N[it.who(f)], N.map(function (n) { return [n, 'Field ' + f + ': write down the first and the last field of each catapult.']; })); };
      var match = function (d, w, k) { var two = d.slice().sort().map(function (i) { return N[i]; }); return pick('draw ' + k, N, N[w], N.map(function (n) { return [n, has(two, n) ? 'Draw ' + k + ': which of the two throws farther?' : 'Draw ' + k + ': this one is not in the draw.']; })); };
      var C = N[it.ask], may = function (l, yes, say) { return pick(l, ['yes', 'no'], yes ? 'yes' : 'no', [['yes', say], ['no', say]]); }, names = function (d) { return and(d.slice().sort().map(function (i) { return N[i]; })); };
      return {
        spec: { points: it.pts, fields: [it.x, it.y], draws: it.draws.map(function (d) { return d.map(function (i) { return N[i]; }).sort(); }), ask: C },
        stem: [
          P('A club breeds catapults on a computer. The points are the metres that a ball flies.'),
          TABLE(['catapult'].concat(N), [['points'].concat(it.pts.map(String))]),
          TABLE(['way', 'who becomes a parent?'], [['the two best', 'The two catapults with the most points.'], ['a wheel', 'Each catapult has as many fields as points, ' + it.all + ' in all. The first fields belong to A, the next ones to B, then C, then D. Each field comes up equally often.'], ['a tournament', 'Chance draws two of the four, and the better one becomes a parent.']], 'Three ways to choose')
        ],
        parts: [
          part('The wheel turns 100 times. About how often does each catapult come up?', [[one(0), one(1)], [one(2), one(3)]], { why: 'Each field comes up about 100 ÷ ' + it.all + ' = ' + turns + (turns === 1 ? ' time.' : ' times.') }),
          part('The wheel stops at field ' + it.x + ', and then at field ' + it.y + '. Who are the parents?', [[owner(it.x), owner(it.y)]], { show: [TABLE(['catapult', 'fields'], N.map(function (n, i) { var from = it.ends[i] - it.pts[i] + 1; return [n, from === it.ends[i] ? String(from) : from + ' to ' + it.ends[i]]; }))] }),
          part('Two tournaments. Draw 1: ' + names(it.draws[0]) + '. Draw 2: ' + names(it.draws[1]) + '. Who are the parents?', [[match(it.draws[0], it.win[0], 1), match(it.draws[1], it.win[1], 2)]]),
          part('Now the club chooses again from the same four, with new turns and new draws. Can catapult ' + C + ' become a parent?', [[may('by the two best', rank < 3, 'The two best: how many catapults have more points than ' + C + '?'), may('by the wheel', true, 'The wheel: must a parent be one of the best? How many fields does ' + C + ' have?'), may('by a tournament', rank < 4, 'The tournament: whom can ' + C + ' meet? Does it win against one of them?')]], {
            why: rank === 4 ? 'It has the fewest points, so it loses against each of the others. On the wheel it still has ' + (it.pts[it.ask] === 1 ? '1 field.' : it.pts[it.ask] + ' fields.') : rank === 3 ? 'It is not one of the two best. It wins when it meets the weakest one, and on the wheel it has ' + it.pts[it.ask] + ' fields.' : 'It is the second best. It wins against the two weaker ones, and on the wheel it has ' + it.pts[it.ask] + ' fields.'
          })
        ]
      };
    }
  });
});
