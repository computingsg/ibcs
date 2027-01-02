/* The fresh questions of unit A3.2.4, building tables with keys. Only the page of this unit loads this script: see "Fresh questions" in site/README.md.
   A row arrives at a table, and every rule of the plan looks at it. Here that is worked out straight from the rows. tools/fresh/a3_0204.py makes the same
   tables in a real SQLite, sends them the same rows, and takes one rule after the other out of a plan to see which of them turned a row down.
   The tables that learners write themselves are marked by the rows that they let in (site/sql-judge.js). The tables round them are in code/rockets.json,
   code/parrots.json, code/volcanoes.json, code/clocks.json and code/insects.json. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, seq = K.seq, P = K.P, TABLE = K.TABLE, range = K.range, nf = K.nf, many = K.many;
  K.listings('A3.2.4', {}, {});

  function until(f) { var tries = 0, x; do { x = f(); tries += 1; if (tries > 60000) throw new Error('no question after 60,000 tries'); } while (!x); return x; }
  function others(all, right) { return all.filter(function (x) { return x !== right; }); }
  function has(a, x) { return a.indexOf(x) >= 0; }
  function uniq(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }); }
  function and(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function mono(t) { return '`' + t + '`'; }
  function letter(i) { return 'ABCDEF'.charAt(i); }
  function an(w) { return (/^[aeiou]/.test(w) ? 'an ' : 'a ') + w; }
  function setOf(label, right, wrong) { var f = seq(label, right, wrong.map(function (w) { return [w[0].map(String).slice().sort(), w[1]]; })); f.set = true; return f; }   // a list whose order does not count
  function SQL(lines, cap) { var b = { t: 'code', lang: 'file', lines: lines }; if (cap) b.cap = cap; return b; }   // the lines of a plan, each with its number
  function REL(name, cols) { return { t: 'db', items: [{ p: 'rel', name: name, cols: cols }] }; }
  function place(k, item) { return k.order.indexOf(item); }   // neighbours on the page take turns with the scenes

  // ---------- question 1: six rows arrive at a table ----------
  // a, b: the two halves of the key. c: what a row says. as, bs: the numbers that there are. last: what the rule for c may ask for
  var KNOCKS = [
    { t: 'Score', a: 'costume', b: 'judge', c: 'points', say: 'points', as: [11, 18], bs: [1, 4], open: 'At a contest for costumes, judges give points. Each row of this table holds the points that one judge gives to one costume.', last: [['<=', 10], ['>=', 1], ['<=', 20]] },
    { t: 'Run', a: 'player', b: 'game', c: 'minutes', say: 'minutes', as: [31, 37], bs: [1, 5], open: 'Some players run through video games as fast as they can. Each row of this table holds one run: who played, which game, and how many minutes it took.', last: [['>=', 5], ['<=', 90], ['>=', 1]] },
    { t: 'Found', a: 'sample', b: 'metal', c: 'mg', say: 'milligrams', as: [201, 209], bs: [1, 4], open: 'A laboratory looks for metals in the soil of gardens. Each row of this table says how many milligrams of one metal there are in one sample.', last: [['>=', 1], ['<=', 400], ['>=', 5]] }
  ];
  kind('A3.2.4', {
    id: 'knock', q: 1, land: 1, form: 'Trace', tag: 'the table', keeps: 'a key, two stars, a check', list: range(0, 60),
    make: function (r, item) {
      var at = place(this, item), s = KNOCKS[at % 3], turn = Math.floor(at / 3), stay = 2 + (at + turn) % 3, last = s.last[Math.floor(turn / 3) % 3], op = last[0], L = last[1], twin = at % 5 !== 4, after = at % 2 === 0;
      var rules = r.shuffle(['key', 'fa', 'fb', 'check']), line = { empty: 4 }, A = s.a + '_no', B = s.b + '_no';
      rules.forEach(function (x, i) { line[x] = 5 + i; });
      var big = function (n) { return n.charAt(0).toUpperCase() + n.slice(1); }, fits = function (v) { return op === '<=' ? v <= L : v >= L; };
      var good = op === '<=' ? L > 50 ? [L, L - 5, L - 12, L - 25, L - 38, L - 47] : [L, L - 1, L - 2, L - 3, L - 5, L - 6] : [L, L + 1, L + 3, L + 4, L + 7, L + 12].filter(function (v) { return s.c !== 'points' || v <= 10; });
      var bad = op === '<=' ? [L + 1, L + 2, L + 5] : L > 1 ? [L - 1, L - 2, 0] : [0];
      var it = until(function () {
        var as = r.sample(range(s.as[0], s.as[1] + 1), 3), bs = r.sample(range(s.bs[0], s.bs[1] + 1), 2), inside = [], rows = [], fate = [], sort = [], i, x, mate, old, no;
        for (i = 0; i < 6; i++) {
          x = [r.pick(as), r.pick(bs), r.pick(good)];
          if (r.bool((6 - stay) / 7)) r.pick([function () { x[0] = s.as[1] + r.int(1, 2); }, function () { x[1] = s.bs[1] + r.int(1, 2); }, function () { x[2] = null; }, function () { x[2] = r.pick(bad); }, function () { if (rows.length) { mate = r.pick(rows); x[0] = mate[0]; x[1] = mate[1]; } }])();
          no = [x[2] === null ? 'empty' : fits(x[2]) ? '' : 'check', x[0] > s.as[1] ? 'fa' : '', x[1] > s.bs[1] ? 'fb' : ''].filter(Boolean);
          mate = -1; old = -1;
          rows.forEach(function (y, j) { if (y[0] === x[0] && y[1] === x[1]) { if (has(inside, j)) mate = j; else if (old < 0) old = j; } });
          if (mate >= 0) no.push('key');
          if (no.length > 1) return null;
          fate.push(no[0] || 'in');
          sort.push(mate >= 0 ? { k: 'twin', of: mate } : no.length ? { k: 'broken' } : old >= 0 ? { k: 'after', of: old } : { k: inside.some(function (j) { return rows[j][0] === x[0]; }) ? 'halfa' : inside.some(function (j) { return rows[j][1] === x[1]; }) ? 'halfb' : 'free' });
          rows.push(x);
          if (!no.length) inside.push(i);
        }
        var out = fate.filter(function (f) { return f !== 'in'; }), kinds = sort.map(function (z) { return z.k; });
        if (inside.length !== stay || has(kinds, 'twin') !== twin || has(kinds, 'after') !== after || !(has(kinds, 'halfa') || has(kinds, 'halfb')) || uniq(out).length < 2 || (out.length === 4 && uniq(out).length < 3) || fate[0] === 'key') return null;
        if (kinds.filter(function (k) { return k === 'twin'; }).length > 2) return null;
        return { rows: rows, fate: fate, sort: sort, inside: inside };
      });
      var all = ['gets in'].concat(range(4, 9).map(function (n) { return 'line ' + n; }));
      function right(i) { return it.fate[i] === 'in' ? 'gets in' : 'line ' + line[it.fate[i]]; }
      function blank(i) {
        var x = it.rows[i], z = it.sort[i], R = 'Row ' + letter(i) + ': ', f = it.fate[i], ask = {
          empty: 'is one of its cells empty?',
          key: z.k === 'after' ? 'did row ' + letter(z.of) + ' get in?' : 'which row in the table has both of its numbers?',
          fa: 'which ' + s.a + 's are there?', fb: 'which ' + s.b + 's are there?',
          check: 'what does line ' + line.check + ' say about ' + (x[2] === null ? 'an empty cell' : x[2]) + '?'
        }, in_ = f === 'key' ? 'compare its first two numbers with the rows that got in.' : 'hold it against the lines 4 to 8, one after the other.';
        if (x[2] === null) ask.check = 'line ' + line.check + ' compares two numbers. Is there one in this cell?';
        return pick('row ' + letter(i), all, right(i), [['gets in', R + in_]].concat(['empty', 'key', 'fa', 'fb', 'check'].map(function (k) { return ['line ' + line[k], R + ask[k]]; })));
      }
      function because(i) {
        var x = it.rows[i], z = it.sort[i], f = it.fate[i], R = letter(i) + ': ';
        if (f === 'empty') return R + 'the ' + s.say + ' are missing.';
        if (f === 'check') return R + x[2] + ' is ' + (op === '<=' ? 'more' : 'less') + ' than ' + L + '.';
        if (f === 'fa') return R + 'there is no ' + s.a + ' ' + x[0] + '.';
        if (f === 'fb') return R + 'there is no ' + s.b + ' ' + x[1] + '.';
        if (f === 'key') return R + 'both numbers of row ' + letter(z.of) + ' again.';
        if (z.k === 'after') return R + 'the numbers of row ' + letter(z.of) + ', but that row never got in.';
        if (z.k === 'halfa') return R + s.a + ' ' + x[0] + ' again, with another ' + s.b + '.';
        if (z.k === 'halfb') return R + s.b + ' ' + x[1] + ' again, with another ' + s.a + '.';
        return R + 'nothing stops it.';
      }
      var once = 0, seen = [];      // how many rows would stay if each column might hold a number only once
      it.rows.forEach(function (x, i) { if (has(['in', 'key'], it.fate[i]) && !seen.some(function (y) { return y[0] === x[0] || y[1] === x[1]; })) { seen.push(x); once += 1; } });
      var late = it.sort.filter(function (z) { return z.k === 'after'; }).length;
      var plan = ['CREATE TABLE ' + s.t + ' (', '  ' + A + ' INT,', '  ' + B + ' INT,', '  ' + s.c + ' INT NOT NULL,'].concat(rules.map(function (x, i) {
        return '  ' + { key: 'PRIMARY KEY (' + A + ', ' + B + ')', fa: 'FOREIGN KEY (' + A + ') REFERENCES ' + big(s.a) + '(' + A + ')', fb: 'FOREIGN KEY (' + B + ') REFERENCES ' + big(s.b) + '(' + B + ')', check: 'CHECK (' + s.c + ' ' + op + ' ' + L + ')' }[x] + (i < 3 ? ',' : '');
      }), [');']);
      return {
        spec: { plan: plan, parents: [[big(s.a), A, s.as], [big(s.b), B, s.bs]], rows: it.rows },
        stem: [
          P(s.open + ' There are ' + s.a + 's ' + s.as[0] + ' to ' + s.as[1] + ', and ' + s.b + 's ' + s.bs[0] + ' to ' + s.bs[1] + '.'),
          SQL(plan),
          { t: 'db', items: [{ p: 'table', name: 'Six rows arrive', cols: [A, B, s.c], rows: it.rows, letters: true, keys: false }] }
        ],
        parts: [
          part('The table is empty, and the rows arrive one after the other, from A to F. Does each of them get in? If not, which line turns it down?', [0, 2, 4].map(function (i) { return { f: [blank(i), blank(i + 1)], why: because(i) + ' ' + because(i + 1) }; })),
          part('How many rows stand in the table at the end?', [[num('rows', stay, [[6, 'Which of the six rows were turned down?'], [stay - late, 'Does a row that was turned down leave anything behind?'], [once, 'May a ' + s.a + ' come again, with another ' + s.b + '?'], [stay + 1, 'Count only the rows that get in.'], [stay - 1, 'Count all the rows that get in.'], [6 - stay, 'Those are the rows that were turned down.']])]],
            { why: 'They are ' + and(it.inside.map(letter)) + '.' })
        ]
      };
    }
  });

  // ---------- question 2: three ideas for the key ----------
  var IDEAS = [
    { t: 'Learns', who: 'The theatre', a: 'actor', b: 'role', open: 'In a theatre, actors learn a second role in case somebody falls ill. One row is one actor with one role.',
      says: { pair: 'An actor may learn several roles, and has one row for each.', a: 'Each actor learns one role only.', b: 'Each role is learnt by one actor only.', own: 'The same actor may stand there twice with the same role.' } },
    { t: 'Walks', who: 'The film team', a: 'person', b: 'scene', open: 'A film needs people who walk past in the background. One row is one person in one scene.',
      says: { pair: 'A person may be in several scenes, and has one row for each.', a: 'Each person is in one scene only.', b: 'Each scene has one person only.', own: 'The same person may stand there twice with the same scene.' } },
    { t: 'Tries', who: 'The writer', a: 'person', b: 'recipe', open: 'Before a cookbook is printed, people at home try its recipes. One row is one person with one recipe.',
      says: { pair: 'A person may try several recipes, and has one row for each.', a: 'Each person tries one recipe only.', b: 'Each recipe is tried by one person only.', own: 'The same person may stand there twice with the same recipe.' } }
  ];
  function lets(rows, key) { // the letters of the rows that get in when the key is made of these columns. null: each row has a number of its own
    var seen = [], out = [];
    rows.forEach(function (x, i) { var k = key ? key.map(function (c) { return x[c]; }).join('|') : 'row ' + i; if (!has(seen, k)) { seen.push(k); out.push(letter(i)); } });
    return out;
  }
  kind('A3.2.4', {
    id: 'ideas', q: 2, land: 1, form: 'Compare', tag: 'the key', keeps: 'the same four rows', list: range(0, 60),
    make: function (r, item) {
      var at = place(this, item), s = IDEAS[at % 3], miss = ['b', 'a', 'own', 'pair'][at % 4], twin = miss === 'pair' || at % 5 !== 3, A = s.a + '_no', B = s.b + '_no', KEY = { pair: [0, 1], a: [0], b: [1], own: null };
      var it = until(function () {
        var as = r.sample(range(1, 10), 3), bs = r.sample(range(1, 10), 3), rows = range(0, 4).map(function () { return [r.pick(as), r.pick(bs)]; }), L = {};
        ['pair', 'a', 'b', 'own'].forEach(function (k) { L[k] = lets(rows, KEY[k]); });
        if (L.pair.length !== (twin ? 3 : 4) || L.a.length >= L.pair.length || L.b.length >= L.pair.length || L.a.length + L.b.length < 4 || L.a.join() === L.b.join()) return null;
        if (rows.some(function (x) { return x[0] === x[1]; }) || uniq(rows.map(function (x) { return x[0]; })).some(function (v) { return rows.some(function (x) { return x[1] === v; }); })) return null;      // the two columns hold different numbers, so nobody mixes them up
        return { rows: rows, L: L };
      });
      var ideas = r.shuffle(others(['pair', 'a', 'b', 'own'], miss)), all = range(0, 4).map(letter);
      var line = { pair: mono('PRIMARY KEY (' + A + ', ' + B + ')'), a: mono('PRIMARY KEY (' + A + ')'), b: mono('PRIMARY KEY (' + B + ')'), own: mono('PRIMARY KEY (row_no)') + ', one more column: 1, 2, 3 and so on' };
      function alone(key) { return all.filter(function (l, i) { var k = function (x) { return key.map(function (c) { return x[c]; }).join('|'); }; return it.rows.filter(function (y) { return k(y) === k(it.rows[i]); }).length === 1; }); }
      function blank(k, n) {
        var I = 'Idea ' + n + ': ', right = it.L[k], t = [];
        if (k === 'pair') t = [[all, I + 'do two rows agree in both numbers?'], [alone([0, 1]), I + 'the first of two equal rows finds an empty place.'], [it.L.a, I + 'may ' + an(s.a) + ' come again, with another ' + s.b + '?'], [it.L.b, I + 'may ' + an(s.b) + ' come again, with another ' + s.a + '?']];
        else if (k === 'own') t = [[it.L.pair, I + 'what does this key compare? Every row has a new number there.'], [it.L.a, I + 'which column does this key look at?'], [it.L.b, I + 'which column does this key look at?']];
        else t = [[all, I + 'does a number come twice in ' + mono(k === 'a' ? A : B) + '?'], [it.L.pair, I + 'this key does not look at ' + mono(k === 'a' ? B : A) + '.'], [it.L[k === 'a' ? 'b' : 'a'], I + 'which column does this key look at?'], [alone(KEY[k]), I + 'the first row with a number finds nothing in its way.']];
        return { f: [setOf('idea ' + n, right, t.filter(function (w) { return w[0].length && w[0].join() !== right.join(); }))], why: reason(k) };
      }
      function reason(k) {
        var out = others(all, null).filter(function (l) { return !has(it.L[k], l); });
        if (k === 'own') return 'Every row gets a new number, so nothing comes twice.';
        if (!out.length) return 'No two rows agree in both numbers.';
        var mates = out.map(function (l) { return letter(it.rows.findIndex(function (y) { return KEY[k].every(function (c) { return y[c] === it.rows[all.indexOf(l)][c]; }); })); });
        return uniq(mates).map(function (m) { var l = out.filter(function (x, i) { return mates[i] === m; }); return (l.length > 1 ? 'Rows ' + and(l) + ' have ' : 'Row ' + l[0] + ' has ') + (k === 'pair' ? 'both numbers' : 'the ' + (k === 'a' ? s.a : s.b)) + ' of row ' + m + '.'; }).join(' ');
      }
      var order = r.shuffle(ideas), opts = ['idea 1', 'idea 2', 'idea 3'], names = ['P', 'Q', 'R'];
      return {
        spec: { keys: ideas.map(function (k) { return KEY[k] ? KEY[k].map(function (c) { return [A, B][c]; }) : ['row_no']; }), cols: [A, B], rows: it.rows, says: order.map(function (k) { return s.says[k]; }) },
        stem: [
          P(s.open),
          { t: 'db', items: [{ p: 'table', name: 'Four rows arrive', cols: [A, B], rows: it.rows, letters: true, keys: false }] },
          P(s.who + ' has three ideas for the key of the table ' + mono(s.t) + '. It is the only rule.'),
          TABLE(['idea', 'the key'], ideas.map(function (k, i) { return [String(i + 1), line[k]]; })),
          TABLE(['', 'what an idea means'], order.map(function (k, i) { return [names[i], '“' + s.says[k] + '”']; }), 'One sentence for each idea')
        ],
        parts: [
          part('Each time the table is empty, and the rows A to D arrive again, from the top. Which of them get in?', ideas.map(function (k, i) { return blank(k, i + 1); }), { rule: 'Type the letters with a comma between them.' }),
          part('Which idea does each of the three sentences belong to?', [order.map(function (k, i) {
            return pick('sentence ' + names[i], opts, 'idea ' + (ideas.indexOf(k) + 1), opts.map(function (o) { return [o, 'Sentence ' + names[i] + ': with ' + o + ', what may come again, and what may not?']; }));
          })], { why: 'Read each key as “this may come only once”.' })
        ]
      };
    }
  });

  // ---------- question 3: three ways to number a thing ----------
  var HERDS = [
    { group: 'pack', one: 'wolf', many: 'wolves', T: 'Wolf', R: 'Seen', own: 'wolf_no', third: 'born', thirds: [2021, 2025], open: 'Rangers number the wolves of a forest. Every wolf belongs to a pack. The table `Seen` has a row for each time that somebody saw a wolf.', rows: 'Seen: which wolf it was',
      moves: 'Wolf {x} leaves pack {a} and joins pack {b}.', extra: 'born in {y}', after: 'Wolf {x} gets a collar in another colour.', about: 'the collar' },
    { group: 'wall', one: 'stone', many: 'stones', T: 'Stone', R: 'Photo', own: 'stone_no', third: 'layer', thirds: [2, 9], open: 'An old tower is taken apart, to be built again somewhere else. Every stone belongs to a wall. The table `Photo` has a row for each photo of a stone.', rows: 'Photo: which stone it shows',
      moves: 'Stone {x} was written down for the wrong wall. It belongs to wall {b}, and this is put right.', extra: 'layer {y}', after: 'Stone {x} is washed, and now it is white.', about: 'the colour' }
  ];
  kind('A3.2.4', {
    id: 'ways', q: 3, land: 2, form: 'Predict', tag: 'three ways to number a thing', keeps: 'one thing, one key', list: range(0, 60),
    make: function (r, item) {
      var at = place(this, item), s = HERDS[at % 2], long = at % 3 === 1, event = ['moves', 'after', 'moves'][(at + Math.floor(at / 6)) % 3], G = s.group + '_no';
      var it = until(function () {
        var groups = r.sample(range(11, 30), 3), a = groups[0], things = [], id = r.int(40, 90), n = 8, rows;
        groups.forEach(function (g, gi) { range(0, gi ? 2 : 3).forEach(function () { things.push([g].concat(long ? [r.int(s.thirds[0], s.thirds[1])] : [], [r.int(1, 9)])); }); });
        if (uniq(things.map(function (x) { return x.join('-'); })).length < things.length || (long && uniq(things.slice(0, 3).map(function (x) { return x[1]; })).length < 2)) return null;
        rows = range(0, n).map(function () { return r.pick(things); });
        var star = r.pick(things.slice(0, 3)), pack = rows.filter(function (x) { return x[0] === a; }).length, mine = rows.filter(function (x) { return x === star; }).length;
        if (mine < 2 || pack <= mine || pack > 6 || pack === n - pack) return null;
        var to = r.pick(range(30, 61)), goes = groups[1], last = r.int(1, 9);
        if (things.some(function (x) { return x[0] === goes && x[x.length - 1] === last; })) return null;
        return { rows: rows, star: star, a: a, pack: pack, mine: mine, id: id, to: to, goes: goes };
      });
      var ways = r.shuffle(['cols', 'text', 'own']), x = it.star, join = function (y) { return y.join('-'); }, names = long ? [G, s.third, 'nth'] : [G, 'nth'], width = names.length, N = nf;
      var hold = { cols: and(names.map(function (c, i) { return mono(c) + ' ' + x[i]; })), text: mono(s.one) + ' ' + join(x), own: mono(s.own) + ' ' + it.id + ', and ' + mono(G) + ' ' + it.a };
      var key = { cols: 'the ' + ['', '', 'two', 'three'][width] + ' columns together', text: 'this one text', own: mono(s.own) + ' alone' };
      function row(f) { return ways.map(function (w, i) { return f(w, 'way ' + (i + 1), 'Way ' + (i + 1) + ': '); }); }
      var event2 = event === 'moves' ? it.mine : 0, story = s[event].replace('{x}', join(x)).replace('{a}', it.a).replace('{b}', it.goes);
      return {
        spec: { ways: ways.map(function (w) { return w === 'cols' ? names : w === 'text' ? ['text'] : [s.own]; }), names: names, rows: it.rows, star: x, to: it.to, goes: event === 'moves' ? it.goes : null },
        stem: [
          P(s.open),
          P('There are three ideas for the key of the table ' + mono(s.T) + '. Here they are for ' + s.one + ' ' + x[x.length - 1] + ' of ' + s.group + ' ' + it.a + (long ? ', ' + s.extra.replace('{y}', x[1]) : '') + ':'),
          TABLE(['way', 'what stands in ' + mono(s.T), 'the key'], ways.map(function (w, i) { return [String(i + 1), hold[w], key[w]]; })),
          TABLE(['row', 'the ' + s.one], it.rows.map(function (y, i) { return [String(i + 1), join(y)]; }), s.rows + ', in the words of way ' + (ways.indexOf('text') + 1))
        ],
        parts: [
          part('In each row, ' + mono(s.R) + ' points at a ' + s.one + '. How many columns does it need for this, in each way?', [row(function (w, l, W) {
            return num(l, w === 'cols' ? width : 1, w === 'cols' ? [[1, W + 'does ' + mono('nth') + ' alone say which ' + s.one + ' it is?'], [width - 1, W + 'which columns make the key?'], [width + 1, W + 'which columns make the key?']] : w === 'text' ? [[width, W + 'how many columns does this text fill?'], [2, W + 'how many columns does this text fill?']] : [[2, W + 'is ' + mono(G) + ' part of the key?'], [width, W + 'is ' + mono(G) + ' part of the key?']]);
          })], { why: 'A foreign key holds the whole primary key, and nothing else.' }),
          part(s.group.charAt(0).toUpperCase() + s.group.slice(1) + ' ' + it.a + ' gets a new number, ' + it.to + '. How many rows of ' + mono(s.R) + ' have to change, in each way?', [row(function (w, l, W) {
            return num(l, w === 'own' ? 0 : it.pack, w === 'own' ? [[it.pack, W + 'does the number of the ' + s.group + ' stand in ' + mono(s.R) + '?'], [1, W + 'which table holds the number of the ' + s.group + '?'], [it.mine, W + 'does the number of the ' + s.group + ' stand in ' + mono(s.R) + '?']] : [[0, W + 'what does ' + mono(s.R) + ' hold in this way?'], [it.mine, W + 'does only one ' + s.one + ' belong to this ' + s.group + '?'], [1, W + 'count the rows that hold the old number.'], [8, W + 'do all rows hold the number ' + it.a + '?']]);
          })], { why: many(it.pack, 'row shows', 'rows show') + ' a ' + s.one + ' of ' + s.group + ' ' + it.a + '.' }),
          part(story + ' Begin again with the rows above. How many rows of ' + mono(s.R) + ' have to change, in each way?', [row(function (w, l, W) {
            return num(l, w === 'own' ? 0 : event2, event2 === 0 ? [it.mine, 1, it.pack].map(function (v) { return [v, W + 'does the key say anything about ' + s.about + '?']; }) : w === 'own' ? [[it.mine, W + 'does the number of the ' + s.group + ' stand in ' + mono(s.R) + '?'], [1, W + 'which table holds the number of the ' + s.group + '?']] : [[it.pack, W + 'this is about one ' + s.one + ', and not about the whole ' + s.group + '.'], [0, W + 'what does ' + mono(s.R) + ' hold in this way?'], [1, W + 'in how many rows does this ' + s.one + ' stand?']]);
          })], { why: event2 ? many(it.mine, 'row shows', 'rows show') + ' this ' + s.one + '. A number that says nothing about the ' + s.one + ' can stay.' : 'No key says anything about this, so no key has to change.' }),
          part('Somebody wants all ' + s.many + ' of ' + s.group + ' ' + it.a + '. In which way must the machine take a text apart to find them?', [[pick('the way', ['way 1', 'way 2', 'way 3'], 'way ' + (ways.indexOf('text') + 1), ways.map(function (w, i) { return w === 'text' ? null : ['way ' + (i + 1), 'Does the number of the ' + s.group + ' have a column of its own there?']; }))]])
        ]
      };
    }
  });

  // ---------- question 5: five more wishes ----------
  // wishes: the sentence, and the kind of rule that takes care of it. uniques: a sentence, the right line, wrong lines with what they would do, and the
  // wish above that says the same, so that a question never asks it twice
  var RULES = ['NOT NULL', 'CHECK', 'UNIQUE', 'FOREIGN KEY', 'no rule can'];
  var WISHES = [
    { t: 'Sitting', who: 'The studio', cols: ['_sitting_no', 'person_no', 'painter_no', 'day', 'starts', 'price'], open: 'In a studio, people sit still for an hour while somebody paints their portrait. One row is one sitting. There are also the tables `Person` and `Painter`.',
      wishes: [['The cell with the price is never left empty.', 0], ['Nobody may leave out the day of a sitting.', 0], ['No sitting costs less than 50 dollars.', 1], ['No sitting begins before 9 o’clock.', 1], ['Nobody sits twice on the same day.', 2], ['A painter never begins two sittings at the same time of the same day.', 2],
        ['Every painter of a sitting stands in the table `Painter`.', 3], ['Nobody gets a sitting who is not in the table `Person`.', 3], ['The price is the one that the painter promised on the telephone.', 4], ['The person in the row is the person who really comes.', 4]],
      uniques: [['No painter paints the same person twice.', 'UNIQUE (painter_no, person_no)', [['UNIQUE (painter_no)', 'With this line, how many sittings could one painter have?'], ['UNIQUE (person_no, day)', 'Which columns does the wish speak of?'], ['UNIQUE (painter_no, person_no, day)', 'With this line, could the painter paint this person again on another day?']]],
        ['A person never has two sittings on one day.', 'UNIQUE (person_no, day)', [['UNIQUE (day)', 'With this line, how many people could come on one day?'], ['UNIQUE (person_no)', 'With this line, could a person ever come again?'], ['UNIQUE (person_no, day, starts)', 'With this line, could a person come at 9 and at 14 on one day?']], 'Nobody sits twice on the same day.'],
        ['At one time of one day, a painter begins one sitting at most.', 'UNIQUE (painter_no, day, starts)', [['UNIQUE (day, starts)', 'With this line, could two painters begin at the same time?'], ['UNIQUE (painter_no, day)', 'With this line, how many sittings could a painter have on one day?'], ['UNIQUE (person_no, day, starts)', 'With this line, could two people sit for one painter at the same time?']], 'A painter never begins two sittings at the same time of the same day.']] },
    { t: 'Greeting', who: 'The radio station', cols: ['_greeting_no', 'listener_no', 'song_no', 'day', 'seconds', 'words'], open: 'A radio station reads out birthday greetings, and plays a song after each. One row is one greeting. There are also the tables `Listener` and `Song`.',
      wishes: [['The cell with the words is never left empty.', 0], ['Nobody may leave out the day of a greeting.', 0], ['No greeting takes more than 30 seconds.', 1], ['Every greeting takes at least 5 seconds.', 1], ['No song is played twice on the same day.', 2], ['No listener gets two greetings on the same day.', 2],
        ['Every song in this table also stands in the table `Song`.', 3], ['Greetings are only for people in the table `Listener`.', 3], ['The listener really has a birthday on that day.', 4], ['The words make the listener happy.', 4]],
      uniques: [['No listener gets the same song twice.', 'UNIQUE (listener_no, song_no)', [['UNIQUE (song_no)', 'With this line, could another listener get this song?'], ['UNIQUE (song_no, day)', 'Which columns does the wish speak of?'], ['UNIQUE (listener_no, song_no, day)', 'With this line, could the listener get this song again on another day?']]],
        ['On one day, each song is played once at most.', 'UNIQUE (song_no, day)', [['UNIQUE (song_no)', 'With this line, could the song ever be played again?'], ['UNIQUE (day)', 'With this line, how many greetings could there be on one day?'], ['UNIQUE (song_no, day, listener_no)', 'With this line, could two listeners get the same song on one day?']], 'No song is played twice on the same day.'],
        ['On one day, a listener gets one greeting at most.', 'UNIQUE (listener_no, day)', [['UNIQUE (listener_no)', 'With this line, could the listener get a greeting next year?'], ['UNIQUE (day)', 'With this line, how many greetings could there be on one day?'], ['UNIQUE (listener_no, song_no)', 'Which columns does the wish speak of?']], 'No listener gets two greetings on the same day.']] },
    { t: 'Repair', who: 'The shop', cols: ['_repair_no', 'customer_no', 'mender_no', 'hook_no', 'brought_on', 'price'], open: 'A shop mends broken umbrellas. Until somebody has time for it, an umbrella hangs on a hook with a number. One row is one umbrella on its hook. There are also the tables `Customer` and `Mender`.',
      wishes: [['The cell with the hook is never left empty.', 0], ['Nobody may leave out the day when an umbrella was brought.', 0], ['No repair costs more than 40 dollars.', 1], ['The hooks have the numbers 1 to 60, and there are no others.', 1], ['No hook holds two umbrellas.', 2], ['Nobody brings two umbrellas on the same day.', 2],
        ['Every mender in this table also stands in the table `Mender`.', 3], ['No umbrella comes from somebody who is not in the table `Customer`.', 3], ['The umbrella on the hook is the one that the customer brought.', 4], ['The customer number is the number of the person at the counter.', 4]],
      uniques: [['A mender gets one umbrella of each customer at most.', 'UNIQUE (mender_no, customer_no)', [['UNIQUE (mender_no)', 'With this line, how many umbrellas could one mender get?'], ['UNIQUE (customer_no)', 'With this line, could a customer bring a second umbrella to somebody else?'], ['UNIQUE (customer_no, brought_on)', 'Which columns does the wish speak of?']]],
        ['On one day, a customer brings one umbrella at most.', 'UNIQUE (customer_no, brought_on)', [['UNIQUE (customer_no)', 'With this line, could a customer ever come again?'], ['UNIQUE (brought_on)', 'With this line, how many customers could come on one day?'], ['UNIQUE (customer_no, brought_on, hook_no)', 'With this line, could a customer bring two umbrellas for two hooks?']], 'Nobody brings two umbrellas on the same day.'],
        ['On one day, a mender gets one new umbrella at most.', 'UNIQUE (mender_no, brought_on)', [['UNIQUE (mender_no)', 'With this line, how many umbrellas could one mender get?'], ['UNIQUE (brought_on)', 'With this line, how many umbrellas could come on one day?'], ['UNIQUE (mender_no, customer_no)', 'Which columns does the wish speak of?']]]] }
  ];
  // how many wishes of the five belong to each rule
  var SPLITS = [[1, 1, 1, 1, 1], [1, 1, 2, 1, 0], [0, 1, 1, 1, 2], [1, 0, 1, 2, 1], [1, 2, 1, 0, 1], [2, 1, 0, 1, 1], [0, 1, 2, 1, 1], [1, 1, 0, 1, 2], [1, 1, 1, 2, 0], [0, 2, 1, 1, 1]];
  kind('A3.2.4', {
    id: 'wishes', q: 5, land: 2, form: 'Zhng it', tag: 'five more wishes', keeps: 'one table', list: range(0, 60),
    make: function (r, item) {
      var at = place(this, item), s = WISHES[at % 3], turn = Math.floor(at / 3), split = SPLITS[at % 10];
      var five = r.shuffle([].concat.apply([], split.map(function (n, i) { return r.sample(s.wishes.filter(function (w) { return w[1] === i; }), n); })));
      var may = s.uniques.filter(function (u) { return !five.some(function (w) { return w[0] === u[3]; }); }), last = may[turn % may.length];
      var ask = ['is it about an empty cell?', 'CHECK sees one row alone. Is that enough here?', 'UNIQUE compares a row with the other rows of the table. Does the wish need that?', 'FOREIGN KEY looks into another table. Does the wish need one?', 'could the machine see in its tables that this wish is broken?'];
      function lead(w, o) { // what to ask when somebody takes rule number o for this wish
        if (w[1] === 4) return o === 3 ? 'it finds out that such a number exists. Does the wish ask for that?' : 'think of two rows that look the same. Could one be true and the other not?';
        return o === 1 && w[1] === 0 ? 'CHECK looks at the value in a cell. What if there is none?' : ask[o];
      }
      var names = five.map(function (w, i) { return letter(i); });
      function blank(w, i) { return pick('wish ' + names[i], RULES, RULES[w[1]], others(RULES, RULES[w[1]]).map(function (o) { return [o, 'Wish ' + names[i] + ': ' + lead(w, RULES.indexOf(o))]; })); }
      var lines = r.shuffle([last[1]].concat(last[2].map(function (x) { return x[0]; })));
      return {
        spec: { table: s.t, cols: s.cols, wishes: five.map(function (w) { return w[0]; }), more: last[0], lines: lines },
        stem: [
          P(s.open),
          REL(s.t, s.cols),
          P('So far, the primary key is the only rule. ' + s.who + ' has five more wishes.'),
          TABLE(['', 'the wish'], five.map(function (w, i) { return [names[i], w[0]]; }))
        ],
        parts: [
          part('Which kind of rule takes care of each wish?', five.map(function (w, i) { return [blank(w, i)]; }), { why: 'NOT NULL looks at one cell, and CHECK at one row. UNIQUE compares the rows of the table, and FOREIGN KEY looks into another table.' }),
          part('One more: “' + last[0] + '” Which line takes care of it?', [[pick('the line', lines, last[1], last[2])]], { why: 'The columns in the brackets may come only once together.' })
        ]
      };
    }
  });

  // ---------- question 6: which key has done this? ----------
  // says: what the people wish, for each pair of columns
  var BACKS = [
    { t: 'Show', cols: ['evening', 'village', 'film'], open: 'A firm sends trucks with a big screen to villages that have no cinema. One row is one film in one village on one evening.', vals: [['6 May', '7 May', '8 May', '9 May'], ['Hill', 'Lake', 'Mill', 'Moor'], ['Storm', 'Gold', 'Moon', 'Salt']],
      says: { '0,1': 'No village gets two films on one evening.', '0,2': 'No film runs in two villages on one evening.', '1,2': 'No village gets the same film twice.' } },
    { t: 'Visit', cols: ['day', 'ward', 'clown'], open: 'Clown doctors visit the children in a hospital. One row is one clown in one ward on one day.', vals: [['3 June', '4 June', '5 June', '6 June'], ['A', 'B', 'C', 'D'], [1, 2, 3, 4]],
      says: { '0,1': 'No ward gets two clowns on one day.', '0,2': 'No clown visits two wards on one day.', '1,2': 'No ward sees the same clown twice.' } },
    { t: 'Haunt', cols: ['night', 'tower', 'actor'], open: 'At an old castle, actors play the ghosts for the guests. One row is one actor in one tower on one night.', vals: [['1 Oct', '2 Oct', '3 Oct', '4 Oct'], ['north', 'east', 'west', 'south'], [1, 2, 3, 4]],
      says: { '0,1': 'No tower has two ghosts on one night.', '0,2': 'No actor plays in two towers on one night.', '1,2': 'No actor comes back to the same tower.' } }
  ], GROUPS = [[0], [1], [2], [0, 1], [0, 2], [1, 2], [0, 1, 2]], PAIRS = [[0, 1], [0, 2], [1, 2]];
  // which rows get in when the key is made of these columns
  function fates(rows, key) { var seen = []; return rows.map(function (x) { var k = key.map(function (c) { return x[c]; }).join('|'), ok = !has(seen, k); if (ok) seen.push(k); return ok; }); }
  var KEYS = [[0, 1], [0, 2], [1, 2], [0], [0, 1], [0, 2], [1, 2], [1], [0, 1], [0, 1, 2], [0, 2], [1, 2], [2], [0, 1], [0, 2], [1, 2], [0, 1, 2], [0, 1], [0, 2], [1, 2]];
  kind('A3.2.4', {
    id: 'back', q: 6, land: 2, form: 'Gostan', tag: 'from five answers back to the key', keeps: 'a table and its key', list: range(0, 60),
    make: function (r, item) {
      var at = place(this, item), s = BACKS[at % 3], key = KEYS[at % 20], e = (at + Math.floor(at / 20)) % 4, ends = [[true, false], [false, true], [true, key.length > 1], [false, false]][e], n = s.cols;
      var same = function (a, b, g) { return g.every(function (c) { return a[c] === b[c]; }); };
      var it = until(function () {
        var rows = range(0, 7).map(function () { return s.vals.map(function (v) { return r.pick(v.slice(0, key.length === 1 ? 4 : 3)); }); }), f = fates(rows, key), five = rows.slice(0, 5), seen = f.slice(0, 5), out = seen.filter(function (x) { return !x; }).length;
        if (out < 1 || out > 3 || f[5] !== ends[0] || f[6] !== ends[1]) return null;
        if (GROUPS.filter(function (g) { return fates(five, g).join() === seen.join(); }).length !== 1) return null;
        var inside = range(0, 5).filter(function (i) { return f[i]; }), wish = r.pick(PAIRS.filter(function (p) { return p.join() !== key.join(); })), two = [];
        inside.forEach(function (i) { inside.forEach(function (j) { if (i < j && same(rows[i], rows[j], wish)) two.push([i, j]); }); });
        if (two.length !== 1 || inside.length < 3) return null;
        // a row that gets in has something in common with one that stands there, so the key has to be used
        if ([5, 6].some(function (i) { return f[i] && !range(0, i).some(function (j) { return f[j] && GROUPS.slice(0, 6).some(function (g) { return same(rows[i], rows[j], g); }); }); })) return null;
        if (uniq(rows.map(function (x) { return x.join('|'); })).length < (key.length === 3 ? 3 : 6)) return null;
        return { rows: rows, f: f, wish: wish, two: two[0] };
      });
      var name = function (g) { return g.length === 3 ? 'all three together' : g.length === 1 ? n[g[0]] + ' alone' : n[g[0]] + ' and ' + n[g[1]]; }, seen = it.f.slice(0, 5), five = it.rows.slice(0, 5);
      var wrong = GROUPS.filter(function (g) { return g !== key && g.join() !== key.join(); }).map(function (g) {
        var q = fates(five, g), i = q.findIndex(function (x, j) { return x !== seen[j]; });
        return [name(g), 'With this key, would row ' + (i + 1) + ' get in?'];
      });
      function later(i) {
        var mate = range(0, i).filter(function (j) { return it.f[j] && same(it.rows[j], it.rows[i], key); })[0];
        return pick('row ' + (i + 1), ['gets in', 'is turned down'], it.f[i] ? 'gets in' : 'is turned down', [[it.f[i] ? 'is turned down' : 'gets in', 'Row ' + (i + 1) + ': look only at the columns of the key. Which rows stand in the table so far?']].filter(function () { return mate !== undefined || it.f[i]; }));
      }
      function told(i) {
        var mate = range(0, i).filter(function (j) { return it.f[j] && same(it.rows[j], it.rows[i], key); })[0];
        return 'Row ' + (i + 1) + (it.f[i] ? ' is new in the key.' : ' has the key of row ' + (mate + 1) + '.');
      }
      var other = PAIRS.filter(function (p) { return p.join() !== it.wish.join() && p.join() !== key.join(); }), sql = function (g) { return 'UNIQUE (' + g.map(function (c) { return n[c]; }).join(', ') + ')'; }, right = sql(it.wish);
      var lines = r.shuffle([right, sql([it.wish[at % 2]]), sql(other[0]), sql([0, 1, 2])]), L = it.two.map(function (i) { return i + 1; });
      var table = function (from, to, cap, with_) { return TABLE([''].concat(n, with_ ? ['what happens'] : []), range(from, to).map(function (i) { return [String(i + 1)].concat(it.rows[i].map(String), with_ ? [it.f[i] ? 'gets in' : '**turned down**'] : []); }), cap); };
      return {
        spec: { cols: n, rows: it.rows, seen: seen, wish: s.says[it.wish.join()], lines: lines },
        stem: [
          P(s.open),
          P('You do not see the plan of this table. Its only rule is the primary key. Five rows arrive, from the top:'),
          table(0, 5, 'The first five rows', true),
          table(5, 7, 'Two more rows, for later', false)
        ],
        parts: [
          part('Which columns make the primary key?', [[pick('the key', GROUPS.map(name), name(key), wrong)]], { why: told(seen.indexOf(false)) + (key.length < 3 ? '' : ' Each of the others is new in at least one column.') }),
          part('Now the other two rows arrive, first row 6 and then row 7. What happens to them?', [[later(5), later(6)]], { why: told(5) + ' ' + told(6) }),
          part('One more wish: “' + s.says[it.wish.join()] + '” Which two of the first five rows got in and break it together? And which line of SQL would take care of it?', [
            [setOf('the two rows', L, [[[it.two[0] + 1], 'Two rows are needed: one of them alone breaks nothing.'], [[it.two[1] + 1], 'Two rows are needed: one of them alone breaks nothing.']].concat([].concat.apply([], range(0, 5).map(function (i) { return range(i + 1, 5).map(function (j) { return [[i + 1, j + 1], it.f[i] && it.f[j] ? 'What do these two rows have in common? Read the wish again.' : 'Did both of these rows get in?']; }); })).filter(function (w) { return w[0].join() !== L.join(); })))],
            [pick('the line', lines, right, [[sql([it.wish[0]]), 'With this line, how often may one ' + n[it.wish[0]] + ' stand in the whole table?'], [sql([it.wish[1]]), 'With this line, how often may one ' + n[it.wish[1]] + ' stand in the whole table?'], [sql(other[0]), 'Which columns does the wish speak of?'], [sql([0, 1, 2]), 'With this line, would the second of your two rows be turned down?']])]
          ], { rule: 'Type the numbers of the two rows with a comma between them.' })
        ]
      };
    }
  });

  // ---------- question 8: three sentences, and the third table in SQL ----------
  // of a third table: t its name, say the sentence, cols its columns, v what it notes, kinds the values that it may hold, a and b a thing and what it is called with its number
  var CLUBS = [
    { db: 'rockets', open: 'A club for water rockets says: ', one: 'Member', A: 'member', two: 'Rocket', B: 'rocket', cols: 'colour', A_says: 'Every member has a number of their own and a name.', B_says: 'Every rocket has a number of its own, belongs to one member, and has a colour.',
      day: { t: 'Launch', v: 'height', each: 'launch', say: 'A rocket flies once a day at most, and we note how many metres high it flew.' }, nth: { t: 'Launch', v: 'height', each: 'launch', say: 'We count the launches of each rocket: 1, 2, 3 and so on. For each launch we note the height in metres.' },
      link: { t: 'Vote', v: 'points', each: 'vote', say: 'Every member may give points to every rocket, but only once.' }, own: { t: 'Launch', v: 'height', each: 'launch', say: 'Every launch has a number of its own. It belongs to one rocket, and we note the height in metres.' } },
    { db: 'parrots', open: 'A home for old parrots says: ', one: 'Keeper', A: 'keeper', two: 'Parrot', B: 'parrot', cols: 'colour', A_says: 'Every keeper has a number of their own and a name.', B_says: 'Every parrot has a number of its own, one keeper looks after it, and it has a colour.',
      day: { t: 'Talk', v: 'words', each: 'day', say: 'Once a day we note how many words a parrot has said.' }, nth: { t: 'Word', v: 'days', each: 'word', say: 'We count the words that a parrot learns: 1, 2, 3 and so on. For each word we note how many days it took.' },
      link: { t: 'Vote', v: 'points', each: 'vote', say: 'Every keeper may give points to every parrot for its voice, but only once.' }, own: { t: 'Recording', v: 'seconds', each: 'recording', say: 'Every recording has a number of its own. We hear one parrot on it, and we note how many seconds it lasts.' } },
    { db: 'volcanoes', open: 'A university with sensors on some volcanoes says: ', one: 'Student', A: 'student', two: 'Sensor', B: 'sensor', cols: 'volcano', A_says: 'Every student has a number of their own and a name.', B_says: 'Every sensor has a number of its own, one student looks after it, and it stands on a volcano.',
      day: { t: 'Shake', v: 'times', each: 'day', say: 'Once a day we note how many times a sensor has felt the ground shake.' }, nth: { t: 'Battery', v: 'days', each: 'battery', say: 'We count the batteries of each sensor: 1, 2, 3 and so on. For each battery we note how many days it lasted.' },
      link: { t: 'Climb', v: 'minutes', each: 'climb', say: 'Every student may climb up to every sensor, but only once, and we note how many minutes it took.' }, own: { t: 'Alarm', v: 'seconds', each: 'alarm', say: 'Every alarm has a number of its own. It comes from one sensor, and we note how many seconds it lasted.' } },
    { db: 'clocks', open: 'A workshop for old clocks says: ', one: 'Owner', A: 'owner', two: 'Clock', B: 'clock', cols: 'made_in', A_says: 'Every owner has a number of their own and a name.', B_says: 'Every clock has a number of its own, belongs to one owner, and was made in some year.',
      day: { t: 'Test', v: 'seconds', each: 'test', say: 'Once a day we note by how many seconds a clock is wrong.' }, nth: { t: 'Repair', v: 'price', each: 'repair', say: 'We count the repairs of each clock: 1, 2, 3 and so on. For each repair we note the price in dollars.' },
      link: { t: 'Offer', v: 'dollars', each: 'offer', say: 'Every owner may make an offer for every clock, but only once, and we note how many dollars.' }, own: { t: 'Part', v: 'price', each: 'part', say: 'Every new part has a number of its own. It goes into one clock, and we note the price in dollars.' } },
    { db: 'insects', open: 'A school club for stick insects says: ', one: 'Pupil', A: 'pupil', two: 'Box', B: 'box', cols: 'plant', A_says: 'Every pupil has a number of their own and a name.', B_says: 'Every glass box has a number of its own, one pupil looks after it, and one kind of plant grows in it.',
      day: { t: 'Tally', v: 'insects', each: 'day', say: 'Once a day we note how many insects there are in a box.' }, nth: { t: 'Meal', v: 'grams', each: 'meal', say: 'We count the meals of each box: 1, 2, 3 and so on. For each meal we note how many grams of leaves it was.' },
      link: { t: 'Guess', v: 'eggs', each: 'guess', say: 'Every pupil may guess for every box how many eggs there will be, but only once.' }, own: { t: 'Photo', v: 'insects', each: 'photo', say: 'Every photo has a number of its own. It shows one box, and we note how many insects are on it.' } }
  ], IDS = { rockets: [[1, 2, 3], [11, 12, 14]], parrots: [[1, 2, 3], [31, 32, 35]], volcanoes: [[1, 2, 3], [51, 52, 56]], clocks: [[1, 2, 3], [71, 72, 77]], insects: [[1, 2, 3], [21, 22, 25]] };
  kind('A3.2.4', {
    id: 'make', q: 8, land: 3, form: 'Translate', tag: 'from three sentences to three tables', keeps: 'keys and stars', list: range(0, 60),
    make: function (r, item) {
      var at = place(this, item), s = CLUBS[at % 5], how = ['day', 'nth', 'link', 'own'][at % 4], c = s[how], a = s.A + '_no', b = s.B + '_no', rule = ['more', 'most', 'least'][at % 3], own = c.each + '_no';
      var L = rule === 'more' ? 0 : rule === 'most' ? (has(['points'], c.v) ? r.pick([10, 20]) : r.pick([60, 90, 120, 200, 300])) : r.pick([2, 3, 5]), sign = { more: '>', most: '<=', least: '>=' }[rule], good = rule === 'most' ? [L, L - 1, L - 4] : [L + 1, L + 3, L + 6].map(function (v) { return rule === 'least' ? v - 1 : v; }), bad = rule === 'most' ? L + 1 : rule === 'least' ? L - 1 : 0;
      var cols = { day: [b, 'day'], nth: [b, 'nth'], link: [a, b], own: [own, b] }[how].concat([c.v]), key = how === 'own' ? [own] : cols.slice(0, 2), star = how === 'link' ? [a, b] : [b], J = function (l) { return l.join(' and '); };
      var A = r.shuffle(IDS[s.db][0]), B = r.shuffle(IDS[s.db][1]), day = function (n) { return "'2027-03-0" + n + "'"; }, second = { day: [day(4), day(5)], nth: [1, 2] }[how], none = B.concat([99]).slice(-1)[0];
      var put = function (row) { return 'INSERT INTO ' + c.t + ' (' + cols.join(', ') + ') VALUES (' + row.map(function (v) { return v === null ? 'NULL' : v; }).join(', ') + ')'; }, one = s.B, rows;
      if (how === 'day') rows = [[[B[0], second[0], good[0]], true, 'a first ' + one + ' on a first day'], [[B[0], second[1], good[1]], true, 'the same ' + one + ' on another day'], [[B[1], second[0], good[2]], true, 'another ' + one + ' on the same day'], [[B[0], second[0], good[1]], false, 'the same ' + one + ' twice on one day']];
      if (how === 'nth') rows = [[[B[0], 1, good[0]], true, c.each + ' 1 of a first ' + one], [[B[0], 2, good[1]], true, c.each + ' 2 of the same ' + one], [[B[1], 1, good[2]], true, c.each + ' 1 of another ' + one], [[B[0], 1, good[1]], false, c.each + ' 1 of the same ' + one + ' twice']];
      if (how === 'link') rows = [[[A[0], B[0], good[0]], true, 'a first ' + s.A + ' with a first ' + one], [[A[0], B[1], good[1]], true, 'the same ' + s.A + ' with another ' + one], [[A[1], B[0], good[2]], true, 'another ' + s.A + ' with the same ' + one], [[A[0], B[0], good[1]], false, 'the same ' + s.A + ' twice with the same ' + one]];
      if (how === 'own') rows = [[[1, B[0], good[0]], true, 'a first ' + c.each], [[2, B[0], good[1]], true, 'another ' + c.each + ' of the same ' + one], [[3, B[1], good[2]], true, an(c.each) + ' of another ' + one], [[1, B[1], good[1]], false, 'two rows with the same `' + own + '`']];
      var free = { day: [B[2], day(7)], nth: [B[2], 1], link: [A[2], B[2]], own: [7, B[2]] }[how], lost = free.slice(); lost[cols.indexOf(b)] = none;
      rows.push([lost.concat([good[0]]), false, an(one) + ' that is not in `' + s.two + '`']);
      if (how === 'link') rows.push([[none, B[2], good[0]], false, an(s.A) + ' who is not in `' + s.one + '`']);
      if (how === 'own') rows.push([[8, null, good[0]], false, 'a row without ' + an(one)]);
      rows.push([free.concat([null]), false, 'a row with an empty cell in `' + c.v + '`'], [free.concat([bad]), false, 'a row with ' + bad + ' in `' + c.v + '`']);
      var type = { day: 'DATE' }, fk = function (col, table) { return 'FOREIGN KEY (' + col + ') REFERENCES ' + table + '(' + col + ')'; };
      var body = cols.map(function (x, i) { return x + ' ' + (type[x] || 'INT') + (i === 2 || (how === 'own' && i === 1) ? ' NOT NULL' : ''); }), keyline = 'PRIMARY KEY (' + key.join(', ') + ')', stars = (how === 'link' ? [fk(a, s.one)] : []).concat([fk(b, s.two)]), check = 'CHECK (' + c.v + ' ' + sign + ' ' + L + ')';
      function make(parts) { return ['CREATE TABLE ' + c.t + ' ('].concat(parts.map(function (x, i) { return '  ' + x + (i < parts.length - 1 ? ',' : ''); }), [');']); }
      var lines = make(body.concat([keyline], stars, [check])), sql = function (parts) { return make(parts).join('\n'); }, B_ = 'PRIMARY KEY (' + b + ')';
      var wrong = [[sql(body.concat([keyline], [check])), 'letin', 'Which line looks into the other table?']];
      if (how === 'link') wrong.push([sql(body.concat([keyline], [stars[1]], [check])), 'letin', 'How many stars does this table have?']);
      if (how === 'own') wrong.push([sql([body[0], b + ' INT', body[2], keyline].concat(stars, [check])), 'letin', 'May this cell be empty?'], [sql(body.concat([B_], stars, [check])), 'refused', 'May a ' + one + ' stand in this table once only?']);
      else wrong.push([sql(body.concat([B_], stars, [check])), 'refused', 'What tells two rows of the same ' + one + ' apart?'], [sql(body.concat(['PRIMARY KEY (' + others(key, b)[0] + ')'], stars, [check])), 'refused', 'One column alone is not enough for this key.']);
      wrong.push([sql(body.concat(stars, [check])), 'letin', 'Which line keeps the same key from coming twice?'], [sql(body.slice(0, 2).concat([c.v + ' INT', keyline], stars, [check])), 'letin', 'Which two words keep a cell from staying empty?'], [sql(body.concat([keyline], stars)), 'letin', 'Which line looks at the value itself?'], [sql(body.concat([keyline], stars, [check])).replace('INT,', 'INT'), 'error']);
      var order = r.shuffle([b, a, s.cols]), third = r.shuffle(cols), two = J(cols.slice(0, 2)), sure = { more: 'more than 0', most: nf(L) + ' at most', least: L + ' at least' }[rule];
      var keys = [cols[0], cols[1], two, and(cols)], right = J(key), starred = J(star);
      function why(k) { // what to ask about a wrong key of the third table
        if (k === and(cols)) return 'could you leave a column out, and still tell all rows apart?';
        if (how === 'own') return k === b ? 'may a ' + one + ' stand in this table once only?' : 'which column is new in every row already?';
        return 'could two rows have the same ' + mono(k) + '?';
      }
      return {
        spec: { db: s.db, table: c.t, cols: cols, says: c.say, second: order, shown: third, last: [c.v, sure], rows: rows.map(function (x) { return x[0]; }) },
        stem: [
          P(s.open + '“' + s.A_says + ' ' + s.B_says + ' ' + c.say + '”'),
          P('This makes three tables. The keys of the first one are shown, and those of the other two are missing.'),
          { t: 'db', items: [{ p: 'rel', name: s.one, cols: ['_' + a, 'called'] }, { p: 'rel', name: s.two, cols: order }, { p: 'rel', name: c.t, cols: third }] }
        ],
        parts: [
          part('The table ' + mono(s.two) + ': which column is its primary key, and which one is a foreign key?', [[
            pick('primary key', order, b, [[a, 'Primary key: may ' + an(s.A) + ' have several ' + one + (/x$/.test(one) ? 'es' : 's') + '?'], [s.cols, 'Primary key: could two of them have the same ' + mono(s.cols) + '?']]),
            pick('foreign key', order, a, [[b, 'Foreign key: which column holds the key of another table?'], [s.cols, 'Foreign key: which column holds the key of another table?']])
          ]]),
          part('The table ' + mono(c.t) + ': what is its primary key, and what gets a star as a foreign key?', [[
            pick('primary key', keys, right, others(keys, right).map(function (k) { return [k, 'Primary key: ' + why(k)]; })),
            pick('foreign key', keys, starred, others(keys, starred).map(function (k) { return [k, 'Foreign key: take the columns one by one. Does it hold the key of another table?']; }))
          ]]),
          part('Write the table ' + mono(c.t) + ' in SQL, with its keys. ' + (how === 'own' ? 'No row may leave out its ' + one + '. ' : '') + 'A cell in ' + mono(c.v) + ' is never empty, and its number is ' + sure + '. ' + (how === 'day' ? 'A day is a `DATE`, and all the rest is `INT`.' : 'All columns are `INT`.'), [[K.SQL('your SQL', lines, { db: s.db, kind: 'table', start: ['CREATE TABLE ' + c.t + ' ('], tries: rows.map(function (x) { return [put(x[0]), x[1], x[2]]; }), bad: wrong })]])
        ]
      };
    }
  });

  // ---------- question 10: a number that begins again ----------
  // days: how long the table keeps its rows. a: how many things a day
  var COUNTS = [
    { open: 'A bicycle park at a station gives everybody a slip with a number.', does: 'It gives out', things: 'slips', one: 'slip', days: 365, span: 'a year, 365 days' },
    { open: 'A maker of roof tiles presses a number into every tile.', does: 'It makes', things: 'tiles', one: 'tile', days: 250, span: 'a year, which has 250 days of work' },
    { open: 'In spring, the farms of a valley put a tag with a number on the ear of every lamb.', does: 'They need', things: 'tags', one: 'lamb', days: 60, span: 'one spring, 60 days' }
  ];
  function digits(d, n) { var t = String(n); while (t.length < d) t = '0' + t; return t; }
  kind('A3.2.4', {
    id: 'again', q: 10, land: 3, form: 'Why like that?', tag: 'a number that begins again', keeps: 'one thing, one number', list: range(0, 60),
    make: function (r, item) {
      var at = place(this, item), s = COUNTS[at % 3], sort = ['turns', 'turns', 'fast', 'turns', 'long'][at % 5], lettered = at % 4 === 1;
      var it = until(function () {
        var d = r.int(2, 5), l = lettered ? r.int(3, 9) : 1, N = l * Math.pow(10, d), a = 100 * (2 * r.int(0, 4) + Math.floor(at / 30)) + [10, 50, 90, 30, 70, 20, 60, 25, 40, 80][(Math.floor(at / 3) * 3 + at % 3 * 4) % 10], all = a * s.days;
        if (sort === 'fast' ? !(a > N && a < 6 * N && a % N) : sort === 'long' ? !(N >= all && N < 40 * all) : !(N >= 2 * a && N < 60 * a && N < all)) return null;
        var need = 1; while (l * Math.pow(10, need) < all) need += 1;
        if (need > 6 || (sort !== 'long' && need <= d)) return null;
        return { d: d, l: l, N: N, a: a, all: all, need: need, back: Math.floor(N / a) + 1 };
      });
      var top = 'ABCDEFGHI'.charAt(it.l - 1), zero = (lettered ? 'A' : '') + digits(it.d, 0), end = (lettered ? top : '') + digits(it.d, Math.pow(10, it.d) - 1), ten = Math.pow(10, it.d), word = ['', 'one digit', 'two digits', 'three digits', 'four digits', 'five digits'][it.d];
      var yes = it.N >= it.all, both = it.N >= it.a, full = Math.floor(it.N / it.a), left = it.N - full * it.a;
      return {
        spec: { first: zero, last: end, letters: it.l, a_day: it.a, days: s.days },
        stem: [
          P(s.open + ' ' + (lettered ? 'The number is made of a letter from A to ' + top + ' and ' + word + '. The count begins on day 1 with ' + zero + '. After A' + digits(it.d, ten - 1) + ' comes B' + digits(it.d, 0) + ', and after ' + end + ' it begins again.' : 'The number has ' + word + '. The count begins on day 1 with ' + zero + ', and after ' + end + ' it begins again.')),
          P(s.does + ' ' + nf(it.a) + ' ' + s.things + ' a day.')
        ],
        parts: [
          part('How many different numbers are there?', [[num('numbers', it.N, [[it.N - 1, 'Does ' + zero + ' count as well?'], lettered && [ten, 'That is for one letter.'], lettered && [ten - 1, 'That is for one letter, and ' + zero + ' counts as well.'], lettered && [it.l + ten, 'Each letter comes with all the numbers from ' + digits(it.d, 0) + ' to ' + digits(it.d, ten - 1) + '.'], lettered && [26 * ten, 'Which letters are used?'], [10 * it.d * it.l, 'How many numbers are there from ' + digits(it.d, 0) + ' to ' + digits(it.d, ten - 1) + '?']])]],
            { why: lettered ? it.l + ' letters × ' + nf(ten) + ' = ' + nf(it.N) + '.' : 'From ' + zero + ' to ' + end + '.' }),
          part('It goes on like this, day after day. On which day does ' + zero + ' come back?', [[num('day', it.back, [[full, full ? 'When day ' + full + ' is over, have all the numbers been used?' : 'There is no day 0.'], [it.back + 1, it.back === 1 ? 'Are there enough numbers for one whole day?' : 'Are there still new numbers on the day before?'], [it.N, 'That many numbers there are. How many does one day need?']])]],
            { why: full ? many(full, 'day uses', 'days use') + ' ' + nf(full * it.a) + ' numbers.' + (left ? ' On day ' + it.back + ', only ' + nf(left) + ' are left.' : ' Then none is left.') : 'One day needs ' + nf(it.a) + ' numbers, and there are only ' + nf(it.N) + '.' }),
          part('A table keeps one row for each ' + s.one + ' of ' + s.span + '. Its key must tell all rows apart. Would these columns do that?', [[
            pick('the number', ['yes', 'no'], yes ? 'yes' : 'no', [[yes ? 'no' : 'yes', 'The number: ' + (yes ? 'how many ' + s.things + ' are there in all this time?' : 'does it come back in all this time?')]]),
            pick('day and number', ['yes', 'no'], both ? 'yes' : 'no', [[both ? 'no' : 'yes', 'Day and number: how many ' + s.things + ' does one day need, and how many numbers are there?']])
          ]], { why: yes ? 'There are ' + nf(it.all) + ' ' + s.things + ' in this time, and ' + nf(it.N) + ' numbers.' : both ? 'The number comes back, but never on the same day.' : 'The number comes back on the same day.' }),
          part((lettered ? 'How many digits must follow the letter, at least, so that no number' : 'How many digits does the number need, at least, so that none') + ' comes twice in this time?', [[num('digits', it.need, [[it.need - 1, 'How many numbers would that give, and how many ' + s.things + ' are there?'], [it.need + 1, 'Would one digit less do?'], [it.d, 'How many ' + s.things + ' are there in all this time?']])]],
            { why: nf(it.a) + ' × ' + s.days + ' = ' + nf(it.all) + '. With ' + it.need + ' digits there are ' + nf(it.l * Math.pow(10, it.need)) + ' numbers.' })
        ]
      };
    }
  });
});
