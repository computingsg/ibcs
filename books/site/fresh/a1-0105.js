/* The fresh questions of flat A1.1.5, The fetch, decode and execute cycle. Only the page of this flat loads this script: see "Fresh questions"
   in site/README.md. This flat prints no code. tools/fresh/a1_0105.py answers each question again with code/court_cpu.py,
   the model that the flat's pages were made from. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, pick = K.pick, said = K.said, P = K.P, TABLE = K.TABLE, nf = K.nf, range = K.range, sorted = K.sorted;
  // a wrong number without a hint is one that cannot be meant in this question
  function num(label, right, wrong, more) { return K.num(label, right, wrong.filter(function (t) { return t && t[0] != null && t[1]; }), more); }
  K.listings('A1.1.5', {}, {});

  // ---------- the court computer: whole cards, one after the other ----------
  // pails: { 4: 'LOAD 12', 12: 32 }, changed as the cards are carried out. from: the pail of the first card. ac: what AC shows before, null for nothing.
  // rule: what PC shows after a fetch. Gives back one row for each card that was carried out, the boards at the end, and how the game ends:
  // 'HALT'; stuck in the 'fetch' stage (there is no such pail), 'decode' (that is no card) or 'execute' (a card in place of a number); 'busy' after 40 cards
  var PLACES = 16, CARD = /^(HALT|(LOAD|ADD|SUB|STORE) \d+)$/, BOARDS = ['PC', 'MAR', 'MDR', 'AC'];
  function play(pails, from, ac, rule) {
    var now = { PC: from, MAR: null, MDR: null, IR: null, AC: ac == null ? null : ac }, rows = [], end = 'busy', does, pail;
    while (rows.length < 40) {
      if (now.PC < 0 || now.PC >= PLACES) { end = 'fetch'; break; }
      now.MAR = now.PC; now.MDR = pails[now.MAR]; now.IR = now.MDR; now.PC = rule ? rule(now.PC) : now.PC + 1;
      if (!CARD.test(now.IR)) { end = 'decode'; break; }
      does = now.IR.split(' ')[0]; pail = Number(now.IR.split(' ')[1]);
      if (does !== 'HALT') now.MAR = pail;
      if (does === 'STORE') { now.MDR = now.AC; pails[pail] = now.MDR; }
      if (does === 'LOAD' || does === 'ADD' || does === 'SUB') {
        now.MDR = pails[pail];
        if (typeof now.MDR !== 'number' || (does !== 'LOAD' && now.AC === null)) { end = 'execute'; break; }
        now.AC = does === 'LOAD' ? now.MDR : does === 'ADD' ? now.AC + now.MDR : now.AC - now.MDR;
      }
      rows.push({ PC: now.PC, MAR: now.MAR, MDR: now.MDR, IR: now.IR, AC: now.AC });
      if (does === 'HALT') { end = 'HALT'; break; }
    }
    return { rows: rows, end: end, now: now, pails: pails };
  }
  var shown = function (x) { return x == null ? '' : typeof x === 'number' ? nf(x) : x; };
  function copy(pails) { var out = {}; Object.keys(pails).forEach(function (k) { out[k] = pails[k]; }); return out; }
  function PAILS(pails, cap) { return TABLE(['pail', 'what is in it'], sorted(Object.keys(pails).map(Number)).map(function (i) { return [String(i), shown(pails[i])]; }), cap); }
  function BY_CARD(rows, cap) { return TABLE(['the card'].concat(BOARDS), rows.map(function (x) { return [x.IR].concat(BOARDS.map(function (b) { return shown(x[b]); })); }), cap); }
  function code(text) { return '`' + text + '`'; }
  function unlike(list) { return list.every(function (x, i) { return list.indexOf(x) === i; }); }   // no two of them are the same
  function team(r) { return r.pick(['A', 'B']) + r.int(1, 4); }

  // ---------- question 1: one card of the program is not the usual one ----------
  // The usual program is LOAD, a sum, a sum, STORE, HALT. In each program here one card names a pail again, or reads or writes at an unusual time.
  // a to d are pails, and the plus-minus signs are drawn. odd: the place of that card, from 0. ends: the two pails that are looked at in the end
  var PROGRAMS = [
    { cards: ['LOAD a', 'ADD a', '1 b', 'STORE d', 'HALT'], odd: 1, ends: 'ad' },       // the same number twice
    { cards: ['LOAD a', '1 b', '1 b', 'STORE d', 'HALT'], odd: 2, ends: 'bd' },
    { cards: ['LOAD a', '1 b', 'LOAD c', 'STORE d', 'HALT'], odd: 2, ends: 'ad' },      // the sum is lost
    { cards: ['LOAD a', 'STORE b', '1 c', 'ADD b', 'HALT'], odd: 1, ends: 'ab' },       // a number is written over, and the new one is used
    { cards: ['LOAD a', '1 b', 'STORE b', 'ADD b', 'HALT'], odd: 2, ends: 'ab' },
    { cards: ['LOAD a', 'STORE d', '1 b', '2 c', 'HALT'], odd: 1, ends: 'bd' },         // the crew goes on after STORE
    { cards: ['LOAD a', '1 b', 'STORE d', '2 c', 'HALT'], odd: 2, ends: 'cd' },
    { cards: ['LOAD a', 'SUB a', 'ADD b', 'STORE d', 'HALT'], odd: 1, ends: 'ad' },     // a number is taken away from itself
    { cards: ['LOAD a', 'STORE d', 'LOAD b', '1 d', 'HALT'], odd: 2, ends: 'bd' },      // AC is needed for something else, and the pail keeps the number
    { cards: ['LOAD a', '1 b', '2 c', 'STORE a', 'HALT'], odd: 2, ends: 'ab' }          // the result goes back to the first pail
  ];
  kind('A1.1.5', {
    id: 'twice', q: 1, land: 1, form: 'Trace', tag: 'one card', keeps: 'the boards and the three stages', list: range(0, 60),
    make: function (r, item) {
      var it = PROGRAMS[item % 10], p, at, pail, n, start, texts, game, odd = it.odd, ok, name = team(r);
      do {
        p = r.int(1, 7); at = r.sample(range(p + 5, 16), 4); pail = { a: at[0], b: at[1], c: at[2], d: at[3] };
        n = r.sample(range(17, 90), 4);
        var sign = [r.pick(['ADD', 'SUB']), r.pick(['ADD', 'SUB'])];
        texts = it.cards.map(function (t) { var w = t.split(' '); return w.length < 2 ? w[0] : (sign[Number(w[0]) - 1] || w[0]) + ' ' + pail[w[1]]; });
        start = {};
        texts.forEach(function (t, i) { start[p + i] = t; });
        'abcd'.split('').forEach(function (x, i) { if (it.cards.some(function (t) { return t.split(' ')[1] === x; })) start[pail[x]] = n[i]; });
        game = play(copy(start), p);
        var acs = game.rows.slice(0, 4).map(function (x) { return x.AC; });
        ok = game.end === 'HALT' && acs.every(function (v, i) { return (v >= 17 && v < 200) || (v === 0 && /^SUB/.test(texts[i]) && texts[i - 1] === texts[i].replace('SUB', 'LOAD')); })
          && unlike(n.concat(acs.filter(function (v, i) { return n.indexOf(v) < 0 && acs.indexOf(v) === i; }))) && n.indexOf(game.rows[odd - 1].AC + game.rows[odd].MAR) < 0;
      } while (!ok);
      var rows = game.rows;
      function row(i) {   // the blanks for card i
        var s = rows[i], was = rows[i - 1], t = texts[i], w = t.split(' '), a = Number(w[1]), own = p + i, store = w[0] === 'STORE', load = w[0] === 'LOAD';
        return {
          PC: num('PC', s.PC, [[own, 'PC showed ' + own + ' before this card was fetched. What does PC do in each fetch?'], [a, 'That is the pail that the card names. PC holds the pail of the next card.'], [own + 2, 'PC counts up once for each card.']]),
          MAR: num('MAR', s.MAR, [[own, 'MAR showed ' + own + ' while the card was fetched. Which pail does this card ' + (store ? 'write to' : 'read') + ' after that?'], [own + 1, 'That is the pail of the next card. Which pail does this card name?'],
            [was.MAR, 'That was for the card before.'], [s.MDR, 'That goes on MDR. MAR holds the number of a pail.']]),
          MDR: num('MDR', s.MDR, [[a, 'That is the number of the pail. What ' + (store ? 'goes into it?' : 'is in it?')], store ? [was.MDR, 'That came back for the card before. What goes out to the pail?'] : [s.AC, 'That is the result. What came back from the pail?'],
            store ? [start[a], 'That was in the pail before. Which way does ' + code('STORE') + ' carry a number?'] : [start[a], 'That was in this pail at the start. Has a card written to it since then?'],
            !store && texts.slice(0, i).some(function (x) { return /^(LOAD|ADD|SUB) /.test(x) && x.split(' ')[1] === w[1]; }) ? [0, 'Reading a number copies it. The pail is not empty after that.'] : null,
            store ? null : [was.AC, 'That was on AC before this card. What comes back from the pail?'], store ? null : [was.MDR, 'That came back for the card before. What is in the pail that this card names?']]),
          AC: num('AC', s.AC, store ? [[0, code('STORE') + ' copies the number. What stays on AC?'], [a, 'That is the number of a pail.'], [start[a], 'That was in the pail. ' + code('STORE') + ' does not bring it back.'], [was.AC + a, code('STORE') + ' asks for no sum.']]
            : load ? [[was.AC + s.MDR, code('LOAD') + ' copies a number to AC. It does not add.'], [was.AC, 'That was on AC before this card. What does ' + code('LOAD') + ' do to it?'], [a, 'That is the number of the pail. What is in it?']]
              : [[was.AC, 'That was on AC before this card. What does ' + code(w[0]) + ' do to it?'], [w[0] === 'ADD' ? was.AC + a : was.AC - a, code(w[0]) + (w[0] === 'ADD' ? ' adds' : ' takes away') + ' the number in the pail, not the number of the pail.'],
                [w[0] === 'ADD' ? was.AC - s.MDR : was.AC + s.MDR, code(w[0]) + (w[0] === 'ADD' ? ' adds.' : ' takes away.')], [s.MDR, 'That came back from the pail. What does the calculator do with it?']])
        };
      }
      var first = row(odd), next = row(odd + 1), looked = it.ends.split('').map(function (x) { return pail[x]; }).sort(function (x, y) { return x - y; });
      function look(x) {
        var wrote = texts.map(function (t, i) { return t === 'STORE ' + x ? i : -1; }).filter(function (i) { return i >= 0; }), read = texts.filter(function (t) { return t.split(' ')[1] === String(x) && !/^STORE/.test(t); });
        return num('in pail ' + x, game.pails[x], wrote.length ? [[start[x], 'That was there at the start. Which card writes to pail ' + x + '?'], [rows[3].AC, 'That is on AC at the end. What was on AC when ' + code('STORE ' + x) + ' was carried out?'], [0, 'A card has written to this pail. What was on AC then?'],
          [wrote[0] > 1 ? rows[0].AC : null, 'That was on AC after the first card. Which cards come before ' + code('STORE ' + x) + '?']]
          : [[0, 'Reading a number copies it. Does any card write to this pail?'], [rows[3].AC, 'That is on AC. Which card would copy it to pail ' + x + '?'], read.length > 1 ? [2 * start[x], 'The crew has read this number twice. Has it changed in the pail?'] : [rows[1].AC, 'Does any card write to pail ' + x + '?']]);
      }
      function why(i) {
        var s = rows[i], w = texts[i].split(' '), before = rows[i - 1].AC, again = texts.slice(0, i).some(function (t) { return t.split(' ')[1] === w[1]; }), written = texts.slice(0, i).indexOf('STORE ' + w[1]) >= 0;
        if (w[0] === 'STORE') return code(texts[i]) + ' copies the ' + nf(s.AC) + ' on AC to pail ' + w[1] + '. AC keeps its number.' + (start[w[1]] != null && i === odd ? ' The ' + start[w[1]] + ' that was in the pail is gone.' : '');
        if (w[0] === 'LOAD') return code(texts[i]) + ' puts a copy of ' + s.MDR + ' on AC. What was there before, ' + nf(before) + ', is gone.';
        return (written ? 'Pail ' + w[1] + ' holds the ' + nf(s.MDR) + ' that ' + code('STORE ' + w[1]) + ' has written. ' : again ? 'Reading copies, so pail ' + w[1] + ' still holds ' + s.MDR + '. ' : '')
          + 'The calculator works with AC and MDR: ' + nf(before) + (w[0] === 'ADD' ? ' + ' : ' \u2212 ') + nf(s.MDR) + ' = ' + nf(s.AC) + '.';
      }
      var wrote = texts.filter(function (t) { return /^STORE/.test(t); });
      return {
        spec: { pails: start, from: p, cards: [odd + 1, odd + 2], ends: looked },
        stem: [
          P('The cards of team ' + name + ' were written in a hurry, and the crew carries them out as they are. The first card is in pail ' + p + '.'),
          PAILS(start, 'the pails of team ' + name + ' at the start')
        ],
        parts: [
          part('The boards when the card in pail ' + (p + odd) + ' has been carried out', [[first.PC, first.MAR], [first.MDR, first.AC]], { show: [BY_CARD(rows.slice(0, odd + 1))], why: why(odd) }),
          part('The boards when the card in pail ' + (p + odd + 1) + ' has been carried out', [[next.MDR, next.AC]], { show: [BY_CARD(rows.slice(odd, odd + 2))], why: why(odd + 1) }),
          part('The pails when the crew has stopped', [looked.map(look)], { show: [TABLE(['pail', 'at the start', 'at the end'], sorted(Object.keys(start).map(Number)).filter(function (x) { return x >= p + 5; }).map(function (x) { return [String(x), shown(start[x]), shown(game.pails[x])]; }))],
            why: 'Only ' + code('STORE') + ' changes a pail. Here ' + code(wrote[0]) + ' is the only card that does.' })
        ]
      };
    }
  });

  // ---------- question 2: the same five cards in two other orders ----------
  // Two programs. In the first the cards are LOAD, two sums, STORE and HALT; in the second, three sums that go on from the number on AC, STORE and HALT.
  // SAME: the other orders that leave the right number in the pail. OTHER: orders that do not, each with one thing out of place.
  // Of the 60, only order P is right in 15, only order Q in 15, both in 10 and neither in 20
  var SAME = { load: [[0, 2, 1, 3, 4]], on: [[0, 2, 1, 3, 4], [1, 0, 2, 3, 4], [1, 2, 0, 3, 4], [2, 0, 1, 3, 4], [2, 1, 0, 3, 4]] };
  var OTHER = {
    load: [[0, 1, 3, 2, 4], [1, 0, 2, 3, 4], [0, 1, 2, 4, 3], [0, 2, 3, 1, 4], [2, 0, 1, 3, 4], [0, 3, 1, 2, 4], [1, 2, 0, 3, 4], [0, 2, 1, 4, 3], [3, 0, 1, 2, 4], [0, 1, 4, 2, 3]],
    on: [[0, 1, 3, 2, 4], [0, 2, 1, 4, 3], [1, 2, 3, 0, 4], [0, 3, 1, 2, 4], [0, 1, 2, 4, 3], [3, 0, 1, 2, 4], [0, 2, 3, 1, 4], [1, 2, 4, 0, 3], [1, 3, 0, 2, 4], [0, 1, 4, 2, 3]]
  };
  var WHICH = ['only order P', 'only order Q', 'both orders', 'neither order'], TURNS = [0, 1, 3, 2, 3, 0, 1, 2, 3, 0, 1, 3];
  kind('A1.1.5', {
    id: 'order', q: 2, land: 1, form: 'Compare', tag: 'the order of the same five cards', keeps: 'the cards and all the numbers', list: range(0, 60),
    make: function (r, item) {
      var right = WHICH[TURNS[item % 12]], shape = right === 'both orders' ? 'on' : item % 2 ? 'on' : 'load', turn = Math.floor(item / 2), load = shape === 'load';
      var bad = OTHER[shape], good = r.sample(SAME[shape], right === 'both orders' ? 2 : 1), wrong = bad[turn % 10], second = bad[(turn + 3) % 10];
      var orders = { P: right === 'only order Q' || right === 'neither order' ? wrong : good[0], Q: right === 'only order Q' ? good[0] : right === 'both orders' ? good[1] : right === 'neither order' ? second : wrong };
      var p, at, a, b, c, d, n, ac, cards, start, plain, games, ok;
      do {
        p = r.int(1, 7); at = r.sample(range(p + 5, 16), 4); a = at[0]; b = at[1]; c = at[2]; d = at[3];
        n = r.sample(range(17, 80), 5); ac = n[4];
        var sign = [r.pick(['ADD', 'SUB']), r.pick(['ADD', 'SUB'])];
        cards = [(load ? 'LOAD ' : 'ADD ') + a, sign[0] + ' ' + b, sign[1] + ' ' + c, 'STORE ' + d, 'HALT'];
        start = {};
        [a, b, c, d].forEach(function (x, i) { start[x] = n[i]; });
        var lay = function (order) { var out = copy(start); order.forEach(function (i, place) { out[p + place] = cards[i]; }); return out; };
        plain = play(lay([0, 1, 2, 3, 4]), p, ac);
        games = { P: play(lay(orders.P), p, ac), Q: play(lay(orders.Q), p, ac) };
        ok = sign[0] !== sign[1] || r.int(0, 2) === 0;   // most often one sum of each sort
        ok = ok && [plain, games.P, games.Q].every(function (g) { return g.rows.every(function (x) { return x.AC >= 17 && x.AC < 200; }); });
        ok = ok && ['P', 'Q'].every(function (o) { return (games[o].pails[d] === plain.pails[d]) === (right === 'both orders' || right === 'only order ' + o); }) && plain.pails[d] !== n[3];
        ok = ok && unlike(n.concat(plain.rows.slice(load ? 1 : 0, 3).map(function (x) { return x.AC; })));
      } while (!ok);
      var R = plain.pails[d], put = code('STORE ' + d);
      function facts(o) {   // what is out of place in this order
        var order = orders[o], at = function (i) { return order.indexOf(i); }, sums = load ? [1, 2] : [0, 1, 2], stop = at(4);
        var done = order.slice(0, stop);
        return {
          lost: load ? done.slice(0, at(0)).filter(function (i) { return sums.indexOf(i) >= 0; }) : [],            // sums before LOAD
          late: at(3) < stop ? sums.filter(function (i) { return at(i) > at(3) && at(i) < stop; }) : [],            // sums between STORE and HALT
          never: order.slice(stop + 1), stored: at(3) < stop, blind: load && at(3) < at(0)                          // behind HALT; STORE before LOAD
        };
      }
      function names(list) { var t = list.map(function (i) { return code(cards[i]); }); return t.length > 1 ? t.slice(0, -1).join(', ') + ' and ' + t[t.length - 1] : t[0]; }
      function blanks(o) {
        var g = games[o], f = facts(o), rows = g.rows, last = rows[rows.length - 1].AC, got = g.pails[d];
        var stored = f.stored ? rows[orders[o].indexOf(3)].AC : null;
        var on = [[R, f.lost.length ? code('LOAD') + ' puts a new number on AC. What happens to the number that was there?' : f.never.length ? 'Which cards come after ' + code('HALT') + ' in this order?' : 'Is every sum carried out before the end?']];
        rows.slice(0, -1).reverse().forEach(function (x) { if (x.IR !== 'HALT') on.push([x.AC, 'That is on AC after ' + code(x.IR) + '. Which card comes next?']); });
        on.push([ac, 'That was on AC before the game. Which cards have changed it?'], [n[3], 'That was in pail ' + d + ' at the start. Does any card read pail ' + d + '?']);
        var inside = [[R, f.stored ? 'What is on AC when ' + put + ' is carried out in this order?' : 'Does the crew get as far as ' + put + '?'], [last, f.stored ? 'That is on AC at the end. Which cards come after ' + put + '?' : 'That is on AC at the end. Does the crew get as far as ' + put + '?'],
          [n[3], put + ' is carried out in this order. What is on AC then?'], [ac, f.stored ? 'That was on AC before the game. Which cards come before ' + put + '?' : 'That was on AC before the game. Has anything gone to pail ' + d + '?']];
        rows.forEach(function (x) { if (/^(LOAD|ADD|SUB)/.test(x.IR) && x.AC !== stored) inside.push([x.AC, 'That is on AC after ' + code(x.IR) + '. Where does ' + put + ' stand in this order?']); });
        return [[num('AC at the end', last, on), num('in pail ' + d + ' at the end', got, inside)]];
      }
      function why(o) {
        var f = facts(o), t = [];
        if (f.lost.length) t.push(code('LOAD ' + a) + ' writes over AC, so ' + names(f.lost) + (f.lost.length > 1 ? ' count' : ' counts') + ' for nothing.');
        if (f.stored && f.late.length) t.push(put + ' comes ' + (f.blind ? 'first, and copies the ' + ac + ' from before the game.' : 'before ' + names(f.late) + ', so pail ' + d + ' gets the ' + nf(games[o].pails[d]) + ' that is on AC by then.'));
        if (f.never.length) t.push('The crew stops at ' + code('HALT') + ', and ' + names(f.never) + (f.never.length > 1 ? ' are' : ' is') + ' never fetched.');
        return t.length ? t.join(' ') : 'The sums come in another order, and that changes only the numbers on the way. ' + put + ' still comes after all of them.';
      }
      function part2(o) { return part('Order ' + o, blanks(o), { show: [TABLE(['the card', 'AC'], [['before the game', String(ac)]].concat(games[o].rows.map(function (x) { return [x.IR, nf(x.AC)]; })))], why: why(o) }); }
      return {
        spec: { numbers: start, ac: ac, from: p, pail: d, first: cards, P: orders.P.map(function (i) { return cards[i]; }), Q: orders.Q.map(function (i) { return cards[i]; }) },
        stem: [
          P((load ? 'These five cards work out the score of a team, and leave ' : 'AC shows ' + ac + ', the score of a team after the first half. These five cards work out its score for the whole game, and leave ') + R + ' in pail ' + d + '. A game master drops them, and puts them back in order P for one game and in order Q for another.'),
          TABLE(['pail', 'at first', 'P', 'Q'], range(0, 5).map(function (i) { return [String(p + i), cards[i], cards[orders.P[i]], cards[orders.Q[i]]]; }), 'the cards at first, in order P and in order Q'),
          PAILS(start, 'the numbers before each game'),
          P('Before each game AC shows ' + ac + (load ? ', the score of another team.' : '.'))
        ],
        parts: [part2('P'), part2('Q'),
          part('The orders that the crew may use', [[pick('the right score, ' + R + ', gets into pail ' + d + ' with', WHICH, right, [
            ['only order P', right === 'both orders' ? 'Compare the cards before ' + put + ' in order Q with those at first.' : 'Which number has order P left in pail ' + d + '?'],
            ['only order Q', right === 'both orders' ? 'Compare the cards before ' + put + ' in order P with those at first.' : 'Which number has order Q left in pail ' + d + '?'],
            ['both orders', 'The pail counts, and not AC. Look at pail ' + d + ' after each game.'], ['neither order', 'Another order of the sums need not change the result. Look at pail ' + d + ' after each game.']])]],
            { why: (load ? code('LOAD') + ' has to come first. The sums can come in any order' : 'The three sums can come in any order') + ', as long as ' + code('STORE') + ' comes after them, and ' + code('HALT') + ' comes last.' })]
      };
    }
  });

  // ---------- question 3: two rules for PC on the same pails ----------
  // The cards lie side by side, in every second pail, or from the back to the front. A rule is not right or wrong in itself: it has to fit the places.
  // Of the 120 games 50 end at HALT (20 of them with every card carried out), 45 get stuck at a number, and 25 never end
  var RULES = { 0: 'stay as you are', 1: 'go up by 1', 2: 'go up by 2', 3: 'go up by 3', 4: 'go up by 4', '-1': 'go down by 1', '-2': 'go down by 2' };
  var LAYOUTS = { side: 1, second: 2, back: -1 };
  var GAMES = [['side', 2, 0], ['second', 1, 2], ['back', -1, 1], ['side', 3, 2], ['second', 4, 0], ['back', -2, -1], ['side', 0, -1], ['second', 2, 3], ['back', 0, -2], ['side', -1, 3], ['second', 1, 4], ['back', 1, 0]];
  var AFTER = ['has stopped at HALT', 'is stuck at a number', 'is still busy with cards'];
  kind('A1.1.5', {
    id: 'rule', q: 3, land: 2, form: 'Sabo', bug: true, tag: 'the rule for PC', keeps: 'the cards and the numbers', list: range(0, 60),
    make: function (r, item) {
      var it = GAMES[item % 12], gap = LAYOUTS[it[0]], rules = [it[1], it[2]], stores = [3, 2, 0][(item + Math.floor(item / 12)) % 3], ac, from, where, rest, a, b, c, d, n, cards, start, games, plain, ok;
      do {
        from = it[0] === 'side' ? r.int(1, 8) : it[0] === 'second' ? r.int(0, 7) : r.int(5, 13);
        where = range(0, 5).map(function (i) { return from + i * gap; });
        rest = range(0, 16).filter(function (x) { return where.indexOf(x) < 0; });
        var near = rules.map(function (x) { return [from + x, from + 2 * x]; }).reduce(function (x, y) { return x.concat(y); }, []).filter(function (x) { return rest.indexOf(x) >= 0; });   // pails that a rule may lead to must not be empty
        near = near.filter(function (x, i) { return near.indexOf(x) === i; }).slice(0, 4);
        if (it[0] === 'second') near = [from + 1, from + 3, from + 5, from + 7];
        var more = r.sample(rest.filter(function (x) { return near.indexOf(x) < 0 && x > 1; }), 4 - near.length), at = r.shuffle(near.concat(more));
        a = at[0]; b = at[1]; c = at[2]; d = at[3];
        n = r.sample(range(17, 80), 5); ac = n[4];
        cards = ['LOAD ' + a, r.pick(['ADD ', 'SUB ']) + b, r.pick(['ADD ', 'SUB ']) + c];
        cards.splice(stores, 0, 'STORE ' + d); cards.push('HALT');   // STORE comes after the sums, between them, or before everything else
        start = {};
        where.forEach(function (x, i) { start[x] = cards[i]; });
        at.forEach(function (x, i) { start[x] = n[i]; });
        plain = play(copy(start), from, ac, function (pc) { return pc + gap; });
        games = rules.map(function (x) { return play(copy(start), from, ac, function (pc) { return pc + x; }); });
        ok = plain.end === 'HALT' && [plain].concat(games).every(function (g) { return g.end !== 'fetch' && g.end !== 'execute' && g.now.IR !== undefined && g.rows.every(function (x) { return x.AC >= 17; }); });
        ok = ok && unlike(n.concat(plain.rows.filter(function (x) { return /^(ADD|SUB)/.test(x.IR); }).map(function (x) { return x.AC; }))) && plain.pails[d] !== n[3] && games.every(function (g) { return n.slice(1, 4).indexOf(g.now.AC) < 0; });
      } while (!ok);
      function blanks(i) {
        var g = games[i], x = rules[i], to = from + x, second = g.rows.length > 1 ? g.rows[1].IR : String(g.now.IR), put = 'STORE ' + d, stored = g.rows.some(function (y) { return y.IR === put; }), halt = where[4];
        var end = g.end === 'HALT' ? AFTER[0] : g.end === 'busy' ? AFTER[2] : AFTER[1];
        return [[
          said('the second thing that comes to IR', second, [[cards[0], 'That was the first card. Which pail does PC show after its fetch?'], [cards[1], x ? 'That card is in pail ' + where[1] + '. PC goes from ' + from + ' to ' + to + '.' : 'That card is in pail ' + where[1] + '. Does PC ever get there?'],
            [cards[2], 'That card is in pail ' + where[2] + '. ' + (x ? 'PC goes from ' + from + ' to ' + to + '.' : 'Does PC ever get there?')], [CARD.test(second) ? null : 'HALT', 'The runners bring back whatever lies in the pail. What is in pail ' + to + '?']].filter(function (t) { return t[0] !== null; })),
          pick('after ten minutes the crew', AFTER, end, [
            [AFTER[0], g.end === 'busy' ? '`HALT` is in pail ' + halt + '. Does PC ever show ' + halt + '?' : 'Follow PC from pail to pail. Can the caller read everything that comes?'],
            [AFTER[1], g.end === 'busy' ? 'Can the caller read the card that comes each time?' : 'Follow PC from pail to pail. Does each of them hold a card?'],
            [AFTER[2], g.end === 'HALT' ? 'Which card stops a crew, and does PC ever show its pail?' : 'Follow PC from pail to pail. Does each of them hold a card?']])
        ], [
          num('in pail ' + d + ' after ten minutes', g.pails[d], [
            [plain.pails[d], 'That needs every card in its turn. Which cards does this crew carry out?'], [n[3], code(put) + ' is carried out in this game. What is on AC then?'],
            [g.now.AC, stored ? 'That is on AC in the end. What was on AC when ' + code(put) + ' was carried out?' : 'That is on AC. Does the crew ever fetch ' + code(put) + '?'], [n[0], stored ? 'Which cards come before ' + code(put) + ' in this game?' : 'That is the number in pail ' + a + '. Which card would copy it to pail ' + d + '?'],
            [ac, 'That was on AC before the game. ' + (stored ? 'Which cards come before ' + code(put) + '?' : 'Does this crew ever fetch ' + code(put) + '?')],
            [0, 'Pail ' + d + ' is not empty at the start.']])
        ]];
      }
      function shows(i) {
        var g = games[i], x = rules[i], t = g.rows.slice(0, g.end === 'busy' ? 3 : 9).map(function (y, j) { return [String(from + j * x), y.IR, nf(y.AC)]; });
        if (g.end === 'decode') t.push([String(from + g.rows.length * x), nf(g.now.IR), nf(g.now.AC)]);
        if (g.end === 'busy') t.push(['\u2026', '\u2026', '\u2026']);
        return [TABLE(['fetched from pail', 'IR', 'AC'], t)];
      }
      function why(i) {
        var g = games[i], x = rules[i], put = code('STORE ' + d), stored = g.rows.some(function (y) { return y.IR === 'STORE ' + d; }), stop = from + g.rows.length * x;
        if (x === gap) return 'The cards lie ' + (gap === 2 ? 'in every second pail' : 'from the back to the front') + ', and this rule brings them one after the other. A rule for PC has to fit the places of the cards.';
        if (g.end === 'busy') return 'PC shows pail ' + from + ' for ever, so ' + code(cards[0]) + ' comes again and again. ' + (stored ? 'It copies the same ' + ac + ' each time.' : put + ' is never fetched.');
        if (g.end === 'HALT') return 'The crew carries out only ' + g.rows.slice(0, -1).map(function (y) { return code(y.IR); }).join(' and ') + ' before ' + code('HALT') + '. ' + (stored ? put + ' copies the ' + nf(g.pails[d]) + ' that is on AC by then.' : put + ' is skipped.');
        return 'PC brings the crew to pail ' + stop + ', where the number ' + nf(g.now.IR) + ' lies. The caller cannot read it as a card. ' + (stored ? put + ' came before that, and copied ' + nf(g.pails[d]) + '.' : put + ' is never fetched.');
      }
      function game(i) { return part('Game ' + (i + 1) + ': “' + RULES[rules[i]] + '”', blanks(i), { show: shows(i), why: why(i) }); }
      return {
        spec: { pails: start, from: from, ac: ac, pail: d, rules: rules },
        stem: [
          P('The first card of this program is in pail ' + from + ', and AC shows ' + ac + ' before each game.'),
          PAILS(start, 'the pails before each game'),
          P('The gecko keeps changing the rule on the back of the board PC. In each game the holder of PC follows the rule after every fetch, and the crew plays for ten minutes.')
        ],
        parts: [game(0), game(1)]
      };
    }
  });

  // ---------- question 4: things in the wrong pails ----------
  // The program is LOAD, two sums, STORE, HALT. What one mistake does to the game depends on what now lies where a card or a number is needed.
  // Of the 120 games 35 stop at HALT, 35 get stuck in the decode stage, 30 in the execute stage, and 20 in the fetch stage: there PC shows 16
  var MISTAKES = [['card late', 'card early'], ['numbers', 'card late'], ['spare', 'card early'], ['card early', 'cards'], ['halt late', 'numbers'], ['cards', 'spare'],
    ['card early', 'card late'], ['spare', 'numbers'], ['spare', 'card late'], ['cards', 'card early'], ['halt late', 'cards'], ['card early', 'spare']];
  var ENDS = { HALT: 'it stops at HALT', fetch: 'stuck in fetch', decode: 'stuck in decode', execute: 'stuck in execute' };
  kind('A1.1.5', {
    id: 'place', q: 4, land: 2, form: 'Predict', tag: 'where the cards are', keeps: 'the crew and its rules', list: range(0, 60),
    make: function (r, item) {
      var it = MISTAKES[item % 12], last = item % 12 !== 7 && it.indexOf('spare') >= 0, turn = Math.floor(item / 12), p, at, a, b, c, d, e, n, cards, start, plain, games, moves, ok;
      function mistake(sort, i) {   // the pails whose things change places, or a spare card in the place of HALT
        var k = r.pick([1, 2, 3]), need = [a, b, c];   // need[i]: the pail from which card i needs a number
        if (sort === 'card late') return { swap: [p + k, r.pick(need.slice(k).concat(e))] };                     // a number lies where a card is needed
        if (sort === 'card early') return { swap: [p + k, r.pick(need.slice(0, k))] };              // a card lies where an earlier card needs a number
        if (sort === 'halt late') return { swap: [p + 4, r.pick([d, e])] };
        if (sort === 'numbers') return { swap: [[a, b], [a, c], [b, e], [a, d], [c, e]][(turn + i) % 5] };
        if (sort === 'cards') return { swap: [[p + 2, p + 3], [p + 3, p + 4], [p + 1, p + 2], [p + 2, p + 4], [p + 1, p + 3]][(turn + 2 * i) % 5] };
        return { put: [p + 4, r.pick(['ADD ', 'SUB ']) + r.pick([b, c])] };
      }
      do {
        p = last ? 11 : r.int(0, 8); at = r.shuffle(r.sample(range(0, 16).filter(function (x) { return x < p || x > p + 5; }), last ? 5 : 4));
        if (!last) at.splice(r.int(0, 5), 0, p + 5);   // a number lies behind the program
        a = at[0]; b = at[1]; c = at[2]; d = at[3]; e = at[4];
        n = r.sample(range(17, 80), 5);
        cards = ['LOAD ' + a, r.pick(['ADD ', 'SUB ']) + b, r.pick(['ADD ', 'SUB ']) + c, 'STORE ' + d, 'HALT'];
        start = {};
        cards.forEach(function (t, i) { start[p + i] = t; });
        at.forEach(function (x, i) { start[x] = n[i]; });
        plain = play(copy(start), p);
        moves = it.map(mistake);
        games = moves.map(function (m) {
          var pails = copy(start);
          if (m.swap) { pails[m.swap[0]] = start[m.swap[1]]; pails[m.swap[1]] = start[m.swap[0]]; } else pails[m.put[0]] = m.put[1];
          var g = play(copy(pails), p);
          g.start = pails;
          return g;
        });
        ok = [plain].concat(games).every(function (g) { return g.rows.every(function (x) { return x.AC >= 17; }) && g.now.IR !== undefined; }) && unlike(n.concat([plain.rows[1].AC, plain.pails[d]]));
        ok = ok && games.every(function (g, i) { return g.end === { 'card late': 'decode', 'card early': 'execute', 'halt late': 'decode', numbers: 'HALT', cards: 'HALT', spare: last ? 'fetch' : 'decode' }[it[i]]; });
        ok = ok && !games.some(function (g, i) { return it[i] === 'numbers' && g.pails[d] === plain.pails[d] && cards[1].slice(0, 3) === 'SUB'; });
      } while (!ok);
      var R = plain.pails[d], put = 'STORE ' + d;
      function blanks(i) {
        var g = games[i], m = moves[i], done = g.rows.map(function (x) { return x.IR; }), ir = String(g.now.IR), stored = done.indexOf(put) >= 0, prev = g.end === 'fetch' ? done[done.length - 2] : done[g.end === 'HALT' ? done.length - 2 : done.length - 1];
        var gone = m.swap ? start[m.swap[0]] : 'HALT', place = m.swap ? m.swap[0] : m.put[0], other = m.swap ? m.swap[1] : null;
        var irs = [prev ? [prev, 'The crew can carry this card out. What does it fetch after it?'] : null];
        if (g.end === 'decode') irs.push(it[i] === 'spare' ? ['HALT', 'That card is lost. What comes after ' + code(ir === '' ? '' : m.put[1]) + ' in pail ' + (p + 4) + '?'] : [gone, 'That card is in pail ' + other + ' now. What lies in pail ' + place + '?'], [cards[Math.min(4, place - p + 1)], 'Does the crew get as far as this card?']);
        if (g.end === 'execute') irs.push([String(g.now.MDR), 'That has come to MDR. Which card is the crew busy with?'], ['HALT', 'Does every card before ' + code('HALT') + ' get the number that it needs?']);
        if (g.end === 'fetch') irs.push(['HALT', 'That card is lost. What lies in pail 15 in its place?']);
        if (g.end === 'HALT') irs.push([put, stored ? 'The crew goes on after this card. What does it fetch next?' : 'Two things have changed places. Does the crew still get as far as this card?'], it[i] === 'numbers' ? [String(g.start[m.swap[0]]), 'A number is never fetched in this game. Which card comes last?'] : null);
        var says = { HALT: { decode: 'Does the crew get as far as ' + code('HALT') + '?', execute: 'Does every card before ' + code('HALT') + ' find a number in its pail?', fetch: 'Where is ' + code('HALT') + ' in this game?' },
          fetch: { HALT: 'Is there a pail with each number that PC shows?', decode: 'The runners bring back whatever lies in the pail, and it goes on IR.', execute: 'The crew can fetch this card. What does the card need after that?' },
          decode: { HALT: 'Is there anything on IR that the caller cannot read?', execute: 'The caller can read the card. What comes back for the calculator?', fetch: 'The caller can read the last card. Which pail does PC show after it?' },
          execute: { HALT: 'Is there a card that does not get its number?', decode: 'Can the caller say what to do with the thing on IR?', fetch: 'The last card finds its number. Which pail does PC show after it?' } };
        return [[
          said('IR at the end', ir, irs),
          pick('the game', [ENDS.HALT, ENDS.fetch, ENDS.decode, ENDS.execute], ENDS[g.end], ['HALT', 'fetch', 'decode', 'execute'].filter(function (x) { return x !== g.end; }).map(function (x) { return [ENDS[x], says[x][g.end]]; }))
        ], [
          num('in pail ' + d + ' at the end', g.pails[d], [
            [R, stored ? 'That needs the numbers and the cards in their old places. What is different now?' : 'Is ' + code(put) + ' carried out in this game?'],
            [typeof g.start[d] === 'number' ? g.start[d] : null, stored ? code(put) + ' is carried out in this game. What is on AC then?' : 'Which things have changed places?'], [start[d], stored ? code(put) + ' writes over what it finds.' : 'What did the helpers put into pail ' + d + '?'],
            [g.now.AC, stored ? 'That is on AC at the end. What was on AC when ' + code(put) + ' was carried out?' : 'That is on AC. Is ' + code(put) + ' carried out in this game?'], [0, 'A pail is never empty here. What is in it before the game?'], stored ? [g.start[a], 'That is the first number. Which cards come before ' + code(put) + '?'] : null])
        ]];
      }
      function say(m, i) {
        return 'Game ' + (i + 1) + '. ' + (m.swap ? 'The things in pails ' + sorted(m.swap).join(' and ') + ' have changed places.' : 'The card ' + code('HALT') + ' is lost, and a spare card, ' + code(m.put[1]) + ', lies in pail ' + m.put[0] + ' in its place.');
      }
      function shows(i) {
        var g = games[i], t = g.rows.concat(g.end === 'decode' || g.end === 'execute' ? [g.now] : []);
        return [TABLE(['IR', 'PC', 'MDR', 'AC'], t.map(function (x) { return [shown(x.IR), String(x.PC), shown(x.MDR), shown(x.AC)]; }))];
      }
      function why(i) {
        var g = games[i], sort = it[i], m = moves[i], stored = g.rows.some(function (x) { return x.IR === put; });
        if (g.end === 'decode') return (sort === 'spare' ? code(m.put[1]) + ' is carried out like any other card, and PC goes on to pail ' + (p + 5) + '. A number lies there.' : 'The number ' + g.now.IR + ' lies where the crew looks for a card.') + ' The caller cannot decode it.' + (stored ? ' ' + code(put) + ' was carried out before that.' : '');
        if (g.end === 'execute') return code(g.now.IR) + ' looks for a number and finds the card ' + code(g.now.MDR) + '. The caller has decoded the card that was fetched, but it cannot be carried out.';
        if (g.end === 'fetch') return code(m.put[1]) + ' is carried out like any other card. Then PC shows 16, and the last pail has the number 15.';
        if (sort === 'numbers') return 'Every card still finds a number, so nothing stops the crew. ' + (g.pails[d] === R ? 'The result is the same, because the sum has the same numbers.' : 'The result is another one: ' + nf(g.pails[d]) + ', and not ' + R + '.');
        return 'The crew finds a card in every pail of the program, so nothing stops it before ' + code('HALT') + '. ' + (!stored ? 'But ' + code('HALT') + ' comes before ' + code(put) + ' now.' : g.pails[d] === R ? 'The two sums come in the other order, with the same result.' : code(put) + ' comes earlier now, and copies the ' + nf(g.pails[d]) + ' that is on AC by then.');
      }
      return {
        spec: { pails: start, from: p, pail: d, games: moves },
        stem: [
          P('After a shower of rain the helpers dry the pails and put everything back. This is how it should be, with the first card in pail ' + p + '. The game then leaves ' + R + ' in pail ' + d + '.'),
          PAILS(start, 'the right places'),
          P('In each of two games the helpers have made one mistake. The crew plays until ' + code('HALT') + ', or until it is stuck.')
        ],
        parts: moves.map(function (m, i) { return part(say(m, i), blanks(i), { show: shows(i), why: why(i) }); })
      };
    }
  });

  // ---------- question 6: from the registers back to the instructions, in a real device ----------
  // Three rows can be read in one way only. The last row has lost its signal. Of the 60, LOAD and STORE both fit it in 14, LOAD and ADD in 10 (AC was 0),
  // LOAD and SUB in 10 (AC was twice the number), ADD and SUB in 10 (the number is 0), and only one instruction in 16
  var DEVICES = [
    ['A silo weighs its grain, in kilograms.', 2100, 48000], ['A ski lift counts its passengers.', 140, 5200], ['A coffee roaster weighs its beans, in grams.', 900, 24000],
    ['A machine fills gas cylinders and weighs the gas, in grams.', 4300, 13900], ['A scale weighs horses, in kilograms.', 210, 980], ['A check-in desk weighs bags, in grams.', 3200, 31900]
  ];
  var FIT = { one: 'only one fits', LOADADD: 'LOAD or ADD', LOADSUB: 'LOAD or SUB', LOADSTORE: 'LOAD or STORE', ADDSUB: 'ADD or SUB' };
  var ROWS3 = [['LOAD', 'SUB', 'STORE'], ['STORE', 'LOAD', 'ADD'], ['ADD', 'STORE', 'LOAD'], ['LOAD', 'STORE', 'SUB'], ['SUB', 'LOAD', 'ADD'], ['ADD', 'SUB', 'STORE'], ['STORE', 'LOAD', 'SUB'], ['LOAD', 'ADD', 'STORE'], ['SUB', 'STORE', 'LOAD']];
  var TO_ZERO = [['LOAD', 'STORE', 'SUB'], ['STORE', 'LOAD', 'SUB'], ['LOAD', 'ADD', 'SUB'], ['ADD', 'STORE', 'SUB'], ['LOAD', 'SUB', 'SUB']];
  var CASES = ['LOADSTORE', 'one', 'LOADADD', 'LOADSUB', 'ADDSUB', 'one'];
  kind('A1.1.5', {
    id: 'back', q: 6, land: 3, form: 'Gostan', tag: 'the direction', keeps: 'LOAD, ADD, SUB and STORE', list: range(0, 60),
    make: function (r, item) {
      var it = DEVICES[(item + Math.floor(item / 6)) % 6], sort = item === 5 || item === 29 || item === 41 || item === 59 ? 'LOADSTORE' : CASES[item % 6], turn = Math.floor(item / 6), lo = it[1], hi = it[2], ins, at, rows, last, ok;
      var three = sort === 'LOADADD' ? TO_ZERO[turn % 5] : ROWS3[(turn * 2 + item) % 9], alone = ['ADD', 'SUB', 'LOAD'][turn % 3];
      function after(was, does, m) { return does === 'LOAD' ? { MDR: m, AC: m } : does === 'ADD' ? { MDR: m, AC: was + m } : does === 'SUB' ? { MDR: m, AC: was - m } : { MDR: was, AC: was }; }
      function fits(was, now) { return ['LOAD', 'ADD', 'SUB', 'STORE'].filter(function (does) { var x = after(was, does, now.MDR); return x.MDR === now.MDR && x.AC === now.AC; }); }
      do {
        ins = r.int(11, 89) * 10 + r.int(0, 5); at = sorted(r.sample(range(120, 990), 5)).filter(function (x) { return x < ins - 1 || x > ins + 5; });
        var old = r.int(lo, hi), ac = old, seen = [old];
        rows = [{ PC: ins, MAR: at[4], MDR: r.int(lo, hi), AC: old, signal: 'read' }];
        ok = at.length === 5;
        three.forEach(function (does, i) {
          var m = sort === 'LOADADD' && i === 2 ? ac : r.int(lo, hi), x = after(ac, does, m);
          rows.push({ PC: ins + i + 1, MAR: at[i], MDR: x.MDR, AC: x.AC, signal: does === 'STORE' ? 'write' : 'read', does: does });
          ok = ok && (does === 'STORE' || fits(ac, x).length === 1) && x.AC >= (sort === 'LOADADD' && i === 2 ? 0 : lo / 2) && x.AC <= 2 * hi && (does === 'STORE' || seen.indexOf(x.MDR) < 0 || (sort === 'LOADADD' && i === 2));
          ac = x.AC; seen.push(x.MDR, x.AC);
        });
        var does = { LOADSTORE: 'STORE', LOADADD: r.pick(['LOAD', 'ADD']), LOADSUB: r.pick(['LOAD', 'SUB']), ADDSUB: r.pick(['ADD', 'SUB']), one: alone }[sort];
        last = after(ac, does, sort === 'LOADSUB' ? ac / 2 : sort === 'ADDSUB' ? 0 : r.int(lo, hi));
        ok = ok && last.AC >= (sort === 'ADDSUB' ? 1 : lo / 2) && last.AC <= 2 * hi && last.AC === Math.round(last.AC) && fits(ac, last).join('') === (sort === 'one' ? alone : sort);
        ok = ok && rows[0].MDR !== rows[0].AC;
      } while (!ok);
      rows.push({ PC: ins + 4, MAR: at[3], MDR: last.MDR, AC: last.AC, signal: null, does: does });
      function blank(i) {
        var x = rows[i], was = rows[i - 1].AC, d = x.does, name = 'the instruction at address ' + (ins + i - 1), a = ' ' + x.MAR, sum = { ADD: nf(was) + ' and ' + nf(x.MDR) + ' make ' + nf(was + x.MDR) + '. What does AC show?', SUB: nf(was) + ' less ' + nf(x.MDR) + ' is ' + nf(was - x.MDR) + '. What does AC show?' };
        var traps = [[d + ' ' + x.MDR, 'An instruction names an address. Which register shows it?'], [d + ' ' + rows[i - 1].MAR, 'MAR showed that before this instruction. What does it show after it?']];
        if (d === 'LOAD') traps.push(['ADD' + a, sum.ADD], ['SUB' + a, sum.SUB], ['STORE' + a, '`STORE` leaves AC as it is. Has AC changed?']);
        if (d === 'ADD') traps.push(['SUB' + a, 'Has AC gone up or down?'], ['LOAD' + a, 'After a `LOAD`, AC and MDR show the same number. Do they here?'], ['STORE' + a, '`STORE` leaves AC as it is. Has AC changed?']);
        if (d === 'SUB') traps.push(['ADD' + a, 'Has AC gone up or down?'], ['LOAD' + a, 'After a `LOAD`, AC and MDR show the same number. Do they here?'], ['STORE' + a, '`STORE` leaves AC as it is. Has AC changed?']);
        if (d === 'STORE') traps.push(['LOAD' + a, 'The signal is “write”. Does a number leave the memory, or go there?'], ['ADD' + a, 'Has AC changed?'], ['SUB' + a, 'Has AC changed?']);
        return [said(name, d + a, traps)];
      }
      var was = rows[3].AC, fit = fits(was, last), right = FIT[sort], m = last.MDR, tell = {
        one: 'Try each of the four with the last two rows. Does a second one also lead to ' + nf(last.AC) + '?',
        LOADADD: fit.indexOf('LOAD') < 0 ? 'After a `LOAD`, AC and MDR show the same number. Do they here?' : 'Which number would `ADD` leave on AC?',
        LOADSUB: fit.indexOf('LOAD') < 0 ? 'After a `LOAD`, AC and MDR show the same number. Do they here?' : 'Which number would `SUB` leave on AC?',
        LOADSTORE: last.AC === was ? '`STORE` copies AC to MDR. Do the two show the same number here?' : '`STORE` leaves AC as it is. Has AC changed?',
        ADDSUB: fit.indexOf('ADD') >= 0 ? 'Which number would `SUB` leave on AC?' : 'Which number would `ADD` leave on AC?'
      };
      var steps = rows.slice(1, 4).map(function (x, i) {
        var w = nf(rows[i].AC);
        return [x.does + ' ' + x.MAR, x.does === 'LOAD' ? 'AC takes ' + nf(x.MDR) : x.does === 'STORE' ? 'AC keeps ' + w : w + (x.does === 'ADD' ? ' + ' : ' \u2212 ') + nf(x.MDR) + ' = ' + nf(x.AC)];
      });
      var why = {
        LOADSTORE: '`LOAD` copies MDR to AC, and `STORE` copies AC to MDR. After both, the two registers show ' + nf(m) + ' and AC has not changed. The lost signal would tell: “read” or “write”.',
        LOADADD: 'AC showed 0 before. `LOAD` leaves ' + nf(m) + ' on AC, and 0 + ' + nf(m) + ' is the same. The signal is “read” for both, so only IR could tell.',
        LOADSUB: 'AC showed ' + nf(was) + ' before, twice as much as MDR now. `LOAD` leaves ' + nf(m) + ' on AC, and ' + nf(was) + ' \u2212 ' + nf(m) + ' is the same. The signal is “read” for both, so only IR could tell.',
        ADDSUB: 'The number in MDR is 0, and adding it or taking it away leaves ' + nf(was) + ' on AC. The signal is “read” for both, so only IR could tell.',
        one: 'Only `' + does + ' ' + at[3] + '` leads from ' + nf(was) + ' to ' + nf(last.AC) + ' with ' + nf(m) + ' in MDR.'
      }[sort];
      return {
        spec: { rows: rows.map(function (x) { return { PC: x.PC, MAR: x.MAR, MDR: x.MDR, AC: x.AC, signal: x.signal }; }) },
        stem: [
          P(it[0] + ' Its program is lost. Only the registers are left, written down each time an instruction had been carried out. The signal is what the control bus told the memory to do with the number.'),
          TABLE(['PC', 'MAR', 'MDR', 'AC', 'signal'], rows.map(function (x) { return [String(x.PC), String(x.MAR), nf(x.MDR), nf(x.AC), x.signal || '?']; }), 'the registers, and the signal'),
          P('The first row was written down before the first of four instructions. Each of them is `LOAD`, `ADD`, `SUB` or `STORE`, with an address. One signal is missing.')
        ],
        parts: [
          part('The first three instructions', K.sameWidth([blank(1)[0], blank(2)[0], blank(3)[0]]).map(function (x) { return [x]; }), { show: [TABLE(['the instruction', 'what happens to AC'], steps)], why: 'MAR shows the address that the instruction names. MDR and AC show what it does.' }),
          part('The fourth instruction', [[pick('these instructions fit the last row', [FIT.one, FIT.LOADADD, FIT.LOADSUB, FIT.LOADSTORE, FIT.ADDSUB], right, Object.keys(FIT).map(function (x) { return [FIT[x], tell[x]]; }))]], { why: why })
        ]
      };
    }
  });

  // ---------- question 7: instructions of one, two or three bytes, in a real machine ----------
  // An operand is a number (one byte) or an address (two bytes). Only an instruction with an address needs one more trip, for the number itself.
  // broken: how far PC goes after the first fetch when its rule is broken. What lies there, over the 60: the second opcode 15 times, the third
  // opcode 15 times, a byte of the first operand 15 times and a byte of the second operand 15 times
  var MACHINES = ['a chess computer', 'a cash register', 'a hand-held game', 'a knitting machine', 'a telephone exchange', 'a sewing machine'];
  var OPENERS = { 1: ['set AC to 0'], 2: ['load the number #'], 3: ['load what is at address @'] };
  var MIDDLES = { 1: ['count AC up by 1', 'count AC down by 1', 'double AC'], 2: ['add the number #', 'take away the number #'], 3: ['add what is at address @', 'take away what is at address @', 'store AC at address @'] };
  var LANDS = ['the second opcode', 'the third opcode', 'a byte of the first operand', 'a byte of the second operand'];
  var SHAPES = [   // the lengths of the first two instructions, and how far PC goes
    [[1, 2, 1], [2, 3, 2], [3, 1, 3], [1, 3, 1], [3, 2, 3]], [[1, 1, 2], [1, 2, 3], [2, 1, 3], [1, 1, 2], [2, 1, 3]], [[2, 3, 1], [3, 1, 1], [3, 2, 2], [2, 1, 1], [3, 3, 2]], [[1, 3, 2], [1, 3, 3], [2, 2, 3], [2, 3, 3], [1, 2, 2]]
  ];
  kind('A1.1.5', {
    id: 'trips', q: 7, land: 3, form: 'Zhng it', tag: 'from the game to the machine', keeps: 'fetch, then count up', list: range(0, 60),
    make: function (r, item) {
      var name = MACHINES[(item + Math.floor(item / 12)) % 6], lands = LANDS[item % 4], shape = SHAPES[item % 4][Math.floor(item / 4) % 5], broken = shape[2], start = r.int(20, 89) * 10 + r.int(0, 9), ins, sizes, number, place, ok;
      function write(t) { return t.replace('#', String(/^take/.test(t) ? r.int(4, 30) : r.int(40, 90))).replace('@', String(r.pick(places))); }
      var first = shape[0] === 3 ? 1 : 0, second = shape[1] === 3 ? 1 : 0;   // the first two instructions may read a number whatever the rest does
      var goals = [[0, 1], [1, 1], [2, 0], [0, 2], [1, 0], [2, 1], [0, 0], [3, 0], [1, 2], [3, 1]].filter(function (x) { var more = x[0] - first; return more >= 0 && more <= second + 1 && more + x[1] >= second && more + x[1] <= second + 2; }), goal = goals[Math.floor(item / 4) % goals.length];
      do {
        var places = r.sample(range(1100, 3900), 2), third = r.int(1, 3);
        sizes = [shape[0], shape[1], third, r.pick([3, 1])];
        ins = [write(r.pick(OPENERS[sizes[0]])), write(r.pick(MIDDLES[sizes[1]])), write(r.pick(MIDDLES[sizes[2]])), sizes[3] === 3 ? write('store AC at address @') : 'stop'];
        if (sizes[0] === 1) ins[1] = ins[1].replace('take away', 'add').replace('down', 'up').replace('double AC', 'count AC up by 1');   // AC is 0 before it, and does not go below 0
        if (sizes[0] === 1 && !/^add/.test(ins[1])) ins[2] = ins[2].replace('take away', 'add').replace('down', 'up');
        ok = unlike(ins) && !(/^load what/.test(ins[0]) && ins.slice(1, 3).indexOf(ins[0].replace('load', 'take away')) >= 0) && !(ins.indexOf('count AC up by 1') > 0 && ins.indexOf('count AC down by 1') > 0) && ins.filter(function (t) { return /what is at address/.test(t); }).length === goal[0] && ins.filter(function (t) { return /^store/.test(t); }).length === goal[1];
        number = ins.map(function (t) { var w = / number (\d+)$/.exec(t); return w ? Number(w[1]) : null; }); place = ins.map(function (t) { var w = /address (\d+)$/.exec(t); return w ? Number(w[1]) : null; });
      } while (!ok);
      var at = [start]; sizes.forEach(function (x, i) { at.push(at[i] + x); });
      var fetched = at[4] - start, read = ins.filter(function (t) { return /what is at address/.test(t); }).length, written = ins.filter(function (t) { return /^store/.test(t); }).length, L = sizes[2];
      var words = ['', 'one byte', 'two bytes', 'three bytes'], own = number[2] != null ? number[2] : place[2];
      return {
        spec: { start: start, instructions: ins, third: 3, broken: broken },
        stem: [
          P('The CPU in ' + name + ' has instructions of one, two or three bytes: one byte for the opcode, and none, one or two for the operand. The data bus carries one byte at a time, and every number in the memory is one byte.'),
          TABLE(['instruction', 'bytes'], ins.map(function (t, i) { return [t, String(sizes[i])]; }), 'the program'),
          P('The first instruction begins at address ' + start + ', and the others follow without a gap. The program runs once, from the first instruction to the last.')
        ],
        parts: [
          part('The third instruction: ' + ins[2], [[
            num('it begins at address', at[2], [[start + 2, 'That counts the instructions. How many bytes do the first two have?'], [at[1], 'That is where the second instruction begins.'], [at[2] - 1, 'That is the last byte of the second instruction.'], [at[3], 'That is where the fourth instruction begins.'], [place[2], 'That is where the number is. Where in the memory does the instruction itself stand?']]),
            num('PC after its fetch', at[3], [[at[2] + 1, L === 1 ? null : 'PC goes up by 1 for a card of the crew. How many bytes does this instruction have?'], [at[2], 'PC has moved on by then. By how many bytes?'], [start + 3, 'That counts the instructions. PC counts bytes.'], [number[2] != null ? at[2] + number[2] : null, 'PC goes up by the bytes of the instruction, not by the number in it.'], [own, 'That is the operand. Where does the next instruction begin?'], [at[4], 'That is PC after one more fetch.']])
          ]], { show: [TABLE(['instruction', 'begins at', 'PC after its fetch'], ins.map(function (t, i) { return [t, String(at[i]), String(at[i + 1])]; }))], why: 'The third instruction has ' + words[L] + ', so PC goes from ' + at[2] + ' to ' + at[3] + '. Then it shows the address of the next opcode.' }),
          part('The bytes that travel on the data bus while the program runs', [[
            num('the instructions', fetched, [[4, 'That is the number of instructions. How many bytes do they have?'], [fetched - sizes[3], 'The last instruction is fetched too.'], [fetched + read + written, 'That counts the numbers from the memory too. Here only the instructions count.']], { u: 'bytes' })
          ], [
            num('numbers read', read, [[read + number.filter(function (x) { return x != null; }).length, 'A number that stands in the instruction has come with it. Which instructions look at another address?'], [read + written, 'Some of these numbers go into the memory. How many come out of it?'], [2 * read, 'The address has two bytes, and it came with the instruction. How long is the number?']]),
            num('numbers written', written, [[read + written, 'Which of the instructions put a number into the memory?'], [written ? 2 * written : 1, written ? 'The address has two bytes, and it came with the instruction. How long is the number?' : 'Does any instruction here store something?'], [written ? 0 : null, 'Where does the result of this program go?']])
          ]], { why: 'The four instructions have ' + sizes.join(' + ') + ' = ' + fetched + ' bytes. ' + (read + written ? 'Each instruction with an address needs one more trip, for the number at that address.' : 'No instruction names an address, so nothing else has to be read or written.') }),
          part('The rule for PC breaks: after the first fetch, PC goes up by ' + broken, [[pick('the CPU takes for the next opcode', LANDS, lands, [
            [LANDS[0], 'The second instruction begins at address ' + at[1] + '. What does PC show?'], [LANDS[1], 'The third instruction begins further on. What does PC show?'],
            [LANDS[2], 'How many bytes does the first instruction have? Is PC still inside it?'], [LANDS[3], 'PC shows ' + (start + broken) + '. Which instruction has a byte there, and is it the first of its bytes?']])]],
            { why: 'PC shows ' + (start + broken) + '. ' + { 'the second opcode': 'The first instruction has ' + words[sizes[0]] + ', so for this one the rule happens to be right.', 'the third opcode': 'The third instruction begins there, and the second one is skipped.',
              'a byte of the first operand': 'That byte still belongs to the first instruction, which ends at ' + (at[1] - 1) + '. Nothing in a byte says that it is not an opcode.', 'a byte of the second operand': 'That byte lies inside the second instruction, which begins at ' + at[1] + '. Nothing in a byte says that it is not an opcode.' }[lands] })
        ]
      };
    }
  });
});
