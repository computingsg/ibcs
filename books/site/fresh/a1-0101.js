/* The fresh questions of flat A1.1.1, The CPU crew. Only the page of this flat loads this script: see "Fresh questions"
   in site/README.md. This flat prints no code. tools/fresh/a1_0101.py answers each question again with code/court_cpu.py,
   the model that the flat's pages were made from. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, pick = K.pick, said = K.said, P = K.P, TABLE = K.TABLE, nf = K.nf, range = K.range, sorted = K.sorted;
  // a wrong number without a hint is one that cannot be meant in this question
  function num(label, right, wrong, more) { return K.num(label, right, wrong.filter(function (t) { return t && t[0] != null && t[1]; }), more); }
  K.listings('A1.1.1', {}, {});

  // ---------- the court computer: the five boards, the pails, and the small steps of one card after the other ----------
  // pails: { 4: 'LOAD 12', 12: 32 }, changed as the cards are carried out. boards: what PC, MAR, MDR, IR and AC show, null for nothing.
  // stop(step, what, n) says true when a step of card n cannot be done: the game stops before it. slip: what the slip in a lane says when it
  // arrives, while the number of a card is fetched or stored. Gives back one state for each step that was done
  var BOARDS = ['PC', 'MAR', 'MDR', 'IR', 'AC'], PLACES = 16, CARD = /^(HALT|(LOAD|ADD|SUB|STORE) \d+)$/;
  function card(text) { var w = String(text).split(' '); return { does: w[0], pail: w.length > 1 ? Number(w[1]) : null }; }
  function court(pails, boards, cards, stop, slip) {
    var now = {}, seen = [], n = 0, what, halted = false;
    slip = slip || function (lane, says) { return says; };
    BOARDS.forEach(function (b) { now[b] = boards[b] === undefined ? null : boards[b]; });
    function step(name, job) {
      var stuck = name === 'came' ? !(typeof now.MAR === 'number' && now.MAR >= 0 && now.MAR < PLACES) : name === 'read' ? !CARD.test(now.IR)
        : name === 'done' && what.does !== 'HALT' && what.does !== 'STORE' ? typeof now.MDR !== 'number' || (what.does !== 'LOAD' && typeof now.AC !== 'number') : false;
      if (halted || stuck || (stop && stop(name, what, n))) { halted = true; return; }
      job();
      var s = { card: n, step: name };
      BOARDS.forEach(function (b) { s[b] = now[b]; });
      seen.push(s);
    }
    for (n = 1; n <= cards && !halted; n++) {
      what = null;
      step('copied', function () { now.MAR = now.PC; });
      step('came', function () { now.MDR = pails[now.MAR]; });
      step('held', function () { now.IR = now.MDR; });
      step('counted', function () { now.PC += 1; });
      step('read', function () { what = card(now.IR); });
      if (halted) break;
      if (what.does === 'HALT') { step('done', function () {}); break; }
      step('named', function () { now.MAR = what.pail; });
      if (what.does === 'STORE') {
        step('back', function () { now.MDR = now.AC; });
        step('done', function () { pails[slip('address', now.MAR)] = slip('data', now.MDR); });
      } else {
        step('back', function () { now.MDR = slip('data', pails[slip('address', now.MAR)]); });
        step('done', function () { now.AC = what.does === 'LOAD' ? now.MDR : what.does === 'ADD' ? now.AC + now.MDR : now.AC - now.MDR; });
      }
    }
    return seen;
  }
  var shown = function (x) { return x == null ? '' : typeof x === 'number' ? nf(x) : x; };
  function copy(pails) { var out = {}; Object.keys(pails).forEach(function (k) { out[k] = pails[k]; }); return out; }
  function PAILS(pails, cap) { return TABLE(['pail', 'what is in it'], sorted(Object.keys(pails).map(Number)).map(function (i) { return [String(i), shown(pails[i])]; }), cap); }
  function SHOWN(rows, cap) { return TABLE([''].concat(BOARDS), rows.map(function (x) { return [x[0]].concat(BOARDS.map(function (b) { return shown(x[1][b]); })); }), cap); }
  // numbers that cannot be taken for the number of a pail, and no two of them the same
  function apart(r, k, lo, hi) { return r.sample(range(lo, hi + 1), k); }

  // ---------- question 1: two photos of one card, each taken at another moment ----------
  // Four cards, and five moments of each. What the two photos mix: PC before or after it counts up, MAR with the pail of the card or the
  // pail in the card, MDR with the number before, the card or the new number, AC before or after the card
  var MOMENTS = ['copied', 'counted', 'named', 'back', 'done'];
  var PAIRS = [[0, 1], [0, 2], [0, 3], [0, 4], [1, 2], [1, 3], [1, 4], [2, 3], [2, 4], [3, 4], [0, 1], [1, 2], [1, 3], [1, 4], [2, 4]];
  function when(m, store) {
    return { copied: 'The holder of MAR has just copied PC.', counted: 'The fetch has just ended.', named: 'The caller has read the card, and the holder of MAR has just copied the number on it.',
      back: store ? 'The holder of MDR has just copied AC, and no runner has left yet.' : 'A runner has just come back from the pail with the number.', done: 'The card has just been carried out.' }[m];
  }
  kind('A1.1.1', {
    id: 'moment', q: 1, land: 1, form: 'Trace', tag: 'the moment', keeps: 'one card and its steps', list: range(0, 60),
    make: function (r, item) {
      var does = ['LOAD', 'ADD', 'SUB', 'STORE'][item % 4], pair = PAIRS[Math.floor(item / 4)], store = does === 'STORE';
      var p = r.int(2, 7), at = sorted(r.sample(range(10, 16), 3)), a = r.pick(at), old = r.pick(at.filter(function (x) { return x !== a; }));
      var first = r.pick(does === 'LOAD' ? ['STORE', 'ADD'] : store ? ['ADD', 'SUB'] : ['LOAD', 'LOAD', 'ADD']), n, start, before, pails, states, ok;
      do {   // the card before, and this one: every number on the boards is its own, and none of them could be the number of a pail
        n = apart(r, 4, 16, 99);
        start = {};
        start[p - 1] = first + ' ' + old; start[p] = does + ' ' + a; start[p + 1] = r.pick(['HALT', 'LOAD ' + at[0], 'STORE ' + at[2]].filter(function (x) { return x !== start[p]; }));
        at.forEach(function (x, i) { start[x] = n[i]; });
        pails = copy(start);
        before = court(pails, { PC: p - 1, AC: first === 'LOAD' ? null : n[3] }, 1).pop();
        states = {};
        court(copy(pails), before, 1).forEach(function (s) { states[s.step] = s; });
        ok = before.AC >= 16 && states.done.AC >= 16 && before.AC !== pails[a] && (does === 'LOAD' || states.done.AC !== pails[a]);
      } while (!ok);
      var now = {}, seen = {};
      BOARDS.forEach(function (b) { now[b] = before[b]; });
      [p, p + 1].concat(at).forEach(function (x) { seen[x] = pails[x]; });
      var number = pails[a], text = does + ' ' + a;
      function photo(m) {
        var s = states[m], i = MOMENTS.indexOf(m), fetched = i >= 1, named = i >= 2, came = i >= 3, done = i === 4;
        return [[
          num('PC', s.PC, fetched ? [[p, 'The fetch is over. What does the holder of PC do at the end of a fetch?'], [a, 'PC shows the pail of a card. What lies in that pail?'], [p + 2, 'PC counts up once for each card.']]
            : [[p + 1, 'When does PC count up: at the start of a fetch or at its end?'], [old, 'That is the pail of the card before. Which board showed it?'], [p - 1, 'Look at PC in the table. The card before is done.']]),
          num('MAR', s.MAR, named ? [[p, 'This card came from there. Which pail does the card itself name?'], [p + 1, 'The number that MAR takes now stands on the card, not on PC.'], [number, 'That is what lies in the pail. MAR holds the number of the pail.'], [old, 'The card before named that pail. What does this card say?']]
            : fetched ? [[p + 1, 'PC has counted up since. Did anybody copy PC to MAR again?'], [a, 'The caller has not read the card yet.'], [old, 'The card before used that pail. Which pail did the runner go to for this card?']]
              : [[old, 'That is what MAR showed before. What has its holder just copied?'], [a, 'Nobody has read this card yet.'], [p + 1, 'What did PC show when it was copied?']])
        ], [
          said('MDR', shown(s.MDR), came ? [[text, 'The card was there before. What has its holder written since?'], [String(a), 'That is the number of the pail. MDR holds what comes from a pail or goes to it.'],
            store ? [String(number), 'That is what lay in the pail. Which way does STORE carry a number?'] : does === 'LOAD' ? [String(now.AC), 'That number was there before this card. What does the runner bring?'] : [String(states.done.AC), 'The result goes on another board. What did the runner bring?']]
            : fetched ? [[String(number), 'That number is still in its pail. What was fetched?'], [String(a), 'MDR takes a copy of the whole card.'], [String(now.MDR), 'That was there before the fetch. What came back from the pail?']]
              : [[text, 'No runner has gone to the pails yet.'], [String(number), 'No runner has gone to the pails yet.'], [String(p), 'The number of a pail goes on another board. Has anything come back from the pails yet?']]),
          num('AC', s.AC, done ? (store ? [[number, 'That is what lay in the pail. Which way does STORE carry a number?'], [0, 'A slip is a copy. Does AC lose its number?'], [a, 'That is the number of a pail.']]
            : does === 'LOAD' ? [[now.AC, 'LOAD writes over what AC showed before.'], [now.AC + number, 'That is what ADD would give.'], [a, 'LOAD copies the number in the pail, not the number of the pail.']]
              : [[now.AC, 'That is the number before the card was carried out.'], [number, 'That came back from the pail. What does the calculator do with it?'], [does === 'ADD' ? now.AC - number : now.AC + number, 'Which sum does the card ask for?']])
            : [[states.done.AC, 'Has this card been carried out yet?'], [number, 'Has anybody put a new number on AC yet?'], [a, 'That is the number of a pail. AC holds results.']])
        ]];
      }
      var why = { copied: 'Only MAR has changed. Nothing has come back from the pails, and PC counts up at the end of the fetch.',
        counted: 'MDR and IR took a copy of the card, and PC moved on to the next pail. MAR still shows the pail of this card, because nobody has copied a new number to it.',
        named: 'MAR took the ' + a + ' from the card. MDR keeps its copy of the card until something else comes, and AC waits.',
        back: store ? 'For STORE the number goes the other way: from AC to MDR, and then to the pail.' : 'The number in pail ' + a + ' has come as far as MDR. AC changes in the next step.',
        done: store ? 'STORE changes a pail and not AC: a slip is always a copy.' : does === 'LOAD' ? 'AC took a copy of MDR. PC and MAR have not changed since the number was sent for.' : 'The calculator used AC and MDR: ' + nf(now.AC) + (does === 'ADD' ? ' + ' : ' \u2212 ') + nf(number) + ' = ' + nf(states.done.AC) + '. The result is on AC.' };
      function show(name, m) { return { show: [SHOWN([['before', now], [name, states[m]]])], why: why[m] }; }
      return {
        spec: { pails: start, from: p - 1, ac: first === 'LOAD' ? null : n[3], now: now, seen: seen, photos: [MOMENTS[pair[0]], MOMENTS[pair[1]]] },
        stem: [
          P('The crew is in the middle of another program. One card is done, and the next one is in pail ' + p + '. These are the boards, and some of the pails.'),
          TABLE(BOARDS, [BOARDS.map(function (b) { return shown(now[b]); })], 'the boards now'),
          PAILS(seen, 'the pails now'),
          P('The crew goes on. Two photos are taken of the boards while it deals with the card in pail ' + p + '.')
        ],
        parts: [
          part('Photo A. ' + when(MOMENTS[pair[0]], store), photo(MOMENTS[pair[0]]), show('photo A', MOMENTS[pair[0]])),
          part('Photo B. ' + when(MOMENTS[pair[1]], store), photo(MOMENTS[pair[1]]), show('photo B', MOMENTS[pair[1]]))
        ]
      };
    }
  });

  // ---------- question 2: one wrong slip, in the address lane and in the data lane ----------
  // Of the 60: in 12 the slip does no harm in the address lane (it names the right pail), in 12 it does none in the data lane (it says the
  // right number), and in 36 both games go wrong, in two ways
  var SLIPS = { address: 'address only', data: 'data only', either: 'address or data', control: 'control only' };
  var LANES = [SLIPS.address, SLIPS.data, SLIPS.either, SLIPS.control];
  kind('A1.1.1', {
    id: 'lane', q: 2, land: 1, form: 'Compare', tag: 'the lane in which the same slip runs', keeps: 'the card, the pails and the wrong slip', list: range(0, 60),
    make: function (r, item) {
      var does = ['LOAD', 'ADD', 'SUB', 'STORE'][item % 4], store = does === 'STORE', sort = ['both', 'both', 'both', 'address', 'data'][Math.floor(item / 4) % 5];
      var at = sorted(r.sample(range(8, 16), 3)), a = r.pick(at), says = sort === 'address' ? a : r.pick(at.filter(function (x) { return x !== a; }));
      var other = says !== a ? says : r.pick(at.filter(function (x) { return x !== a; })), pails, ac, ok;   // the second pail that the question looks at
      do {
        var n = apart(r, 4, 17, 48);
        pails = {};
        at.forEach(function (x, i) { pails[x] = n[i]; });
        ac = store ? n[3] : r.int(60, 95);
        if (sort === 'data') { if (store) ac = says; else pails[a] = says; }
        ok = !store || sort !== 'data' || at.every(function (x) { return pails[x] !== ac; });
      } while (!ok);
      var p = r.int(1, 5), all = copy(pails), sign = does === 'ADD' ? 1 : -1;
      all[p] = does + ' ' + a;
      function play(lane) { // the card with the wrong slip in this lane, or with none
        var end = copy(all), last = court(end, { PC: p, AC: ac }, 1, null, function (l, right) { return l === lane ? says : right; }).pop();
        return { MDR: last.MDR, AC: last.AC, a: end[a], b: end[other] };
      }
      var right = play(''), game = { address: play('address'), data: play('data') };
      function blanks(lane) {
        var g = game[lane], far = lane === 'address', twin = game[far ? 'data' : 'address'];
        if (store) return [[
          num('in pail ' + a, g.a, far ? [[ac, says === a ? null : 'That is the number that leaves the crew. In which pail does the runner put it?'], [says, 'In the address lane a slip does not say what to put in. What does it say?']]
            : [[ac, 'That is what AC shows. What does the slip say that arrives?'], [pails[a], 'The runner with the address finds the right pail. Something is put into it.']].concat(ac === says ? [[pails[says], 'Does a slip in the data lane name a pail?']] : [])),
          num('in pail ' + other, g.b, far ? [[pails[other], says === a ? null : 'Where does the slip in the address lane send the runner?'], [says === a ? ac : says, says === a ? 'Read the slip once more: which pail does it name?' : 'In the address lane a slip does not say what to put in. What does it say?'], [pails[a], 'That is what lay in pail ' + a + '. STORE takes its number from AC.']]
            : [[ac, 'The address is right in this game. Which pail does it name?'], [says, 'The address is right in this game. Which pail does it name?'], [pails[a], 'That lay in the other pail before the card.']])
        ]];
        return [[
          num('MDR', g.MDR, far ? [[says, 'That is what the slip says. In the address lane, what does a slip tell the runner?'], [pails[a], 'That lies in pail ' + a + '. To which pail does the slip send the runner?'], [a, 'That is the number on the card. What comes back to MDR?']]
            : [[pails[says], 'Does a slip in the data lane name a pail?'], [pails[a], 'That lies in the pail. What does the slip say that reaches MDR?'], [a, 'That is the number on the card. What comes back to MDR?']]),
          num('AC', g.AC, [[twin.AC, far ? 'That sum uses the ' + says + ' itself. In the address lane, what does a slip tell the runner?' : 'That uses what lies in pail ' + says + '. Does a slip in the data lane name a pail?'], [right.AC, 'That is AC without the mix-up. What is on MDR in this game?'], does === 'LOAD' ? [ac, 'LOAD writes over what AC showed before.'] : [g.MDR, 'That number came to MDR. What does the calculator do with it?'],
            does === 'LOAD' ? [ac + g.MDR, 'That is what ADD would give.'] : [ac - sign * g.MDR, 'Which sum does the card ask for?']])
        ]];
      }
      var harmless = { address: says === a, data: store ? says === ac : says === pails[a] };
      var why = {
        address: harmless.address ? 'The slip names pail ' + a + ', and the card names it too. By chance nothing goes wrong.'
          : store ? 'The runner takes the right number to the wrong pail. Pail ' + a + ' keeps what it had.' : 'The runner goes to pail ' + says + ' and brings back what lies there. MAR still shows ' + a + ', so nobody in the crew can see the mistake.',
        data: harmless.data ? 'The slip says the same number as the right one. By chance nothing goes wrong.'
          : store ? 'The right pail gets a wrong number. AC still shows ' + ac + ', because a slip is only a copy.' : 'The runner went to the right pail, and the number changed on the way back.'
      };
      function show(lane) {
        var g = game[lane], head = store ? ['', 'in pail ' + a, 'in pail ' + other, 'AC'] : ['', 'MDR', 'AC'];
        var row = function (name, x) { return store ? [name, nf(x.a), nf(x.b), nf(x.AC)] : [name, nf(x.MDR), nf(x.AC)]; };
        return { show: [TABLE(head, [row('with the right slip', right), row(lane === 'address' ? 'game 1' : 'game 2', g)])], why: why[lane] };
      }
      // two more slips from the ground, of two sorts
      var SORTS = [['either', function () { return String(r.pick([0, r.int(1, 9), r.int(10, 14), 15])); }], ['data', function () { return String(r.pick([16, r.int(17, 99), r.int(100, 400)])); }],
        ['data', function () { return r.pick(['LOAD ', 'ADD ', 'SUB ', 'STORE ']) + r.int(8, 15); }], ['control', function () { return r.pick(['read', 'write']); }]];
      var two = r.sample([0, 0, 1, 1, 2, 3], 2);
      while (two[0] === two[1]) two = r.sample([0, 0, 1, 1, 2, 3], 2);
      two = two.map(function (i) { return { sort: SORTS[i][0], text: SORTS[i][1]() }; });
      function lanePick(x) {
        var number = /^\d+$/.test(x.text), word = x.sort === 'control', instruction = !number && !word;
        return [pick('the slip that says “' + x.text + '”', LANES, SLIPS[x.sort], [
          [SLIPS.address, number ? (x.sort === 'either' ? 'Could ' + x.text + ' also be a number that comes from a pail?' : 'How many pails are there?') : word ? 'Is that the number of a pail?' : 'That is a whole card. What do runners in the address lane carry?'],
          [SLIPS.data, number ? 'How many pails are there? Could this be the number of one?' : 'That is neither a card nor a number from a pail. Who says it, and to whom?'],
          [SLIPS.either, number ? 'How many pails are there?' : word ? 'That is neither a number nor a card.' : 'That is a whole card. What do runners in the address lane carry?'],
          [SLIPS.control, number ? 'The control lane carries words of the caller, and the whistle.' : 'The caller reads this card when it has arrived. In which lane does it come?']])];
      }
      return {
        spec: { pails: pails, card: does + ' ' + a, ac: ac, says: says, other: other, slips: two.map(function (x) { return x.text; }) },
        stem: [
          P('The crew has fetched `' + does + ' ' + a + '`, and AC shows ' + ac + '. Three of the pails hold numbers.'),
          PAILS(pails),
          P('Two games go on from here, with the same boards and the same pails. In each game a runner drops a slip while the card is carried out, and picks up an old one by mistake. The old slip says ' + says + '. In game 1 this happens in the address lane, and in game 2 in the data lane.')
        ],
        parts: [
          part('Game 1, the address lane: after the card', blanks('address'), show('address')),
          part('Game 2, the data lane: after the card', blanks('data'), show('data')),
          part('Two more old slips lie on the ground. In which lanes could each of them run?', two.map(lanePick), { why: two.map(function (x) {
            return x.sort === 'control' ? '“' + x.text + '” is a word of the caller to the pails.' : x.sort === 'either' ? x.text + ' can be the number of a pail, or a number from a pail.' : /^\d+$/.test(x.text) ? 'The pails have the numbers 0 to 15, so ' + x.text + ' can only be a number from a pail.' : 'A card comes from its pail in the data lane.';
          }).join(' ') })
        ]
      };
    }
  });

  // ---------- question 3: one player goes off, at the start or after a card ----------
  // Game 1 asks how far the crew gets. Of the 60, the calculator is gone in 24 (the game then goes on to the first card that needs a sum, and
  // to its end if there is none), and the caller or the holder of MAR, MDR, IR or AC in 36. Game 2 goes the other way: from the boards to the player
  var HOLDERS = ['the holder of MAR', 'the holder of MDR', 'the holder of IR', 'the holder of AC'];
  var NEEDS = { copied: ['MAR'], came: ['caller', 'MAR', 'MDR'], held: ['MDR', 'IR'], counted: [], read: ['caller', 'IR'], named: ['IR', 'MAR'] };
  function hands(step, what) { // the players who take a hand in a step
    if (NEEDS[step]) return NEEDS[step];
    if (what.does === 'HALT') return [];
    if (what.does === 'STORE') return step === 'back' ? ['AC', 'MDR'] : ['caller', 'MAR', 'MDR'];
    return step === 'back' ? ['caller', 'MAR', 'MDR'] : what.does === 'LOAD' ? ['MDR', 'AC'] : ['calculator', 'MDR', 'AC'];
  }
  function player(who) { return who.replace('the holder of ', '').replace('the ', ''); }
  // a, b and c are pails with numbers. c is the pail that the question asks about: its first number is an old one
  var PROGRAMS = [
    ['LOAD a', 'ADD b', 'STORE c', 'HALT'], ['LOAD a', 'STORE c', 'ADD b', 'STORE a', 'HALT'], ['LOAD a', 'STORE c', 'LOAD b', 'STORE a', 'HALT'],
    ['LOAD a', 'STORE c', 'LOAD b', 'SUB a', 'STORE b', 'HALT'], ['LOAD b', 'SUB a', 'STORE c', 'LOAD a', 'HALT'], ['LOAD a', 'STORE b', 'STORE c', 'ADD b', 'HALT']
  ];
  kind('A1.1.1', {
    id: 'gone', q: 3, land: 2, form: 'Sabo', tag: 'remove a part', keeps: 'the cards and the other players', bug: true, list: range(0, 60),
    make: function (r, item) {
      var lines = PROGRAMS[item % 6], turn = Math.floor(item / 6);   // 0 to 9
      var who = ['the calculator', 'the caller', 'the calculator', 'the holder of AC', 'the calculator', 'the holder of MDR', 'the holder of IR', 'the calculator', 'the holder of MAR', 'the holder of IR'][turn];
      var sums = who === 'the calculator', p = r.int(1, 5), at = sorted(r.sample(range(11, 16), 3)), name = r.shuffle(at), key = { a: name[0], b: name[1], c: name[2] };
      var off = sums ? r.int(0, 1) : who === 'the holder of AC' && item % 6 % 3 === 0 ? lines.length - 1 : r.int(1, lines.length - 2);   // the number of cards that are done when the player goes
      var start = {}, n = apart(r, 3, 20, 99);
      if (/SUB/.test(lines.join())) { n = sorted(n); start[key.a] = n[0]; start[key.b] = n[2]; start[key.c] = n[1]; } else at.forEach(function (x, i) { start[x] = n[i]; });
      var texts = lines.map(function (l) { return l.replace(/[abc]$/, function (x) { return key[x]; }); });
      texts.forEach(function (t, i) { start[p + i] = t; });
      function play(gone, after) {
        var pails = copy(start), seen = court(pails, { PC: p }, texts.length, function (step, what, k) { return gone && k > after && hands(step, what).indexOf(player(gone)) >= 0; });
        return { pails: pails, seen: seen, done: seen.filter(function (s) { return s.step === 'done'; }), last: seen[seen.length - 1] };
      }
      var whole = play(null, 0), g = play(who, off), cards = g.done.length, pc = g.last.PC, ends = cards === texts.length, counted = ends || pc === p + cards + 1;
      var stuck = ends ? null : texts[cards], c = key.c;
      // game 2: one of four players goes off after a card. Each of them leaves other boards behind
      var late = r.int(1, texts.length - 2), next = texts[late], who2 = HOLDERS[(item + turn) % 4], g2 = play(who2, late);
      var b2 = g2.last, goes = function (k) { return k === 0 ? 'before the first card' : 'as soon as `' + texts[k - 1] + '` in pail ' + (p + k - 1) + ' is done'; };
      var rows = function (x) { return x.done.map(function (s) { return [texts[s.card - 1], s]; }).concat(x.last.step === 'done' ? [] : [['the game stops', x.last]]); };
      var why = ends ? (sums ? 'None of these cards needs a sum, so the calculator is not missed.' : 'Only HALT is left when the holder of AC goes, and HALT does not use AC.') : {
        'the calculator': '`' + stuck + '` is the first card that needs a sum' + (off ? ' after that' : '') + '. It is fetched, and its number comes to MDR, but nobody works out the result.',
        'the caller': 'A card is fetched only when the caller sends the word “read” to the pails.',
        'the holder of MAR': 'Nobody copies PC to MAR, so the runners do not learn which pail comes next.',
        'the holder of MDR': 'Every card arrives through MDR, so the next one cannot be fetched.',
        'the holder of IR': 'The next card comes as far as MDR. Nobody takes it to the caller, and PC does not count up.',
        'the holder of AC': '`' + stuck + '` is fetched and read, but it cannot be done without AC.' }[who];
      var why2 = { 'the holder of MAR': 'PC shows the next pail, and MAR still shows the pail of the card before. Nobody has copied PC.', 'the holder of MDR': 'MAR shows the next pail, so the runner went there. MDR has not taken the card.',
        'the holder of IR': 'The next card is on MDR, and IR still shows the card before. Nobody has copied it.', 'the holder of AC': '`' + next + '` is on IR, and PC has counted up, so the fetch is over. ' + (/STORE/.test(next) ? 'MDR still shows the card, because nobody gives it the number on AC.' : 'The number has come to MDR, and nothing new is on AC.') }[who2];
      return {
        spec: { pails: start, from: p, cards: texts.length, gone: who, after: off, pail: c, now: { PC: b2.PC, MAR: b2.MAR, MDR: b2.MDR, IR: b2.IR, AC: b2.AC }, later: late },
        stem: [
          P('The crew plays with these cards. The first card is in pail ' + p + '.'),
          PAILS(start, 'the pails at the start'),
          P('Two games are played with them. In each game one player goes off to buy a drink. The board stays behind, and nobody else may use it. The game stops at the first step that needs the missing player.'),
          P('**Game 1:** ' + who + ' goes off ' + goes(off) + '.'),
          P('**Game 2:** the caller, the calculator and the holder of PC stay. One of the others goes off ' + goes(late) + '. These are the boards when the game stops.'),
          TABLE(BOARDS, [BOARDS.map(function (b) { return shown(b2[b]); })], 'game 2, at the stop')
        ],
        parts: [
          part('Game 1, when it stops', [[
            num('how many of the ' + texts.length + ' cards are carried out', cards, [
              [texts.length, 'Follow the cards one by one. Which of them needs ' + who + '?'], [off, sums ? 'Does the next card need a sum?' : off ? 'Count the cards before ' + who + ' goes off as well.' : 'Which cards do not need ' + who + '?'],
              [cards + 1, ends ? 'How many cards does the table show?' : 'The last of these cards is begun. Is it carried out to its end?'], [cards - 1, cards <= off ? '`' + texts[cards - 1] + '` was done when ' + who + ' went off. Did you count it?' : 'Does `' + texts[Math.max(0, cards - 1)] + '` need ' + who + '?'], [0, 'Which cards can be done before ' + who + ' is needed?']]),
            num('PC when the game stops', pc, counted ? [[p + cards, ends ? 'That is the pail of the last card. What does PC do at the end of a fetch?' : 'The card in that pail has been fetched. What does PC do at the end of a fetch?'], [cards, 'PC shows the number of a pail. In which pail is the first card?'], [p, 'PC counts up once for every card that is fetched.']]
              : [[p + cards + 1, 'PC counts up at the end of a fetch. Does the next fetch get that far?'], [cards, 'PC shows the number of a pail. In which pail is the first card?'], [p, 'PC counts up once for every card that is fetched.']])
          ], [
            num('the number in pail ' + c + ' when the game stops', g.pails[c], [[whole.pails[c], 'That is what the whole program leaves there. Does the game get as far as `STORE ' + c + '`?'], [start[c], 'Which card writes to pail ' + c + '? Is it carried out?'],
              [start[key.a], 'That is the number in pail ' + key.a + '. Has it been copied to pail ' + c + '?'], [start[key.b], 'That is the number in pail ' + key.b + '. Which number does `STORE ' + c + '` copy?']])
          ]], { show: [SHOWN(rows(g), 'game 1')], why: why }),
          part('Game 2', [[
            pick('who is gone', HOLDERS, who2, HOLDERS.map(function (x) {
              return [x, { 'the holder of MAR': 'MAR takes a new number twice for each card. Has it taken its last one?', 'the holder of MDR': 'Which pail does MAR name? Look at what MDR shows: did it come from there?',
                'the holder of IR': 'Is the newest card on IR?', 'the holder of AC': 'How far did the crew get with the next card? Was AC needed yet?' }[x]];
            }))
          ]], { show: [SHOWN(rows(g2).slice(-2), 'game 2')], why: why2 })
        ]
      };
    }
  });

  // ---------- question 4: two things change places ----------
  // Three games: two numbers, then two lanes or two cards, then two boards between two cards. Each outcome comes about as often as the others:
  // the same result, another number, or no result, because the game stops before STORE (or HALT comes first) and the pail keeps its old number
  var FIRST = ['ab', 'ad', 'cd', 'ab', 'ad', 'de'], SECOND = ['lanes-ok', 'lanes-stop', 'early', 'late', 'lanes-ok', 'number'];
  var THIRD = [['PC', 'MAR', 1], ['MAR', 'MDR', 2], ['AC', 'MAR', 1], ['AC', 'MDR', 2], ['PC', 'MDR', 1], ['MDR', 'IR', 1], ['AC', 'MDR', 1], ['AC', 'MAR', 2], ['PC', 'IR', 2], ['MAR', 'IR', 1], ['PC', 'AC', 1], ['PC', 'MAR', 2]];
  kind('A1.1.1', {
    id: 'swap', q: 4, land: 2, form: 'Predict', tag: 'swap a part', keeps: 'the crew and everything that is not swapped', list: range(0, 60),
    make: function (r, item) {
      var one = FIRST[item % 6], two = SECOND[(item + Math.floor(item / 12)) % 6], three = THIRD[(item * 5 + Math.floor(item / 12)) % 12];
      var minus = one === 'ab' ? item % 5 < 3 : r.bool(), p = r.int(1, 7), at = sorted(r.sample(range(p + 4, 16), 5)), name = r.shuffle(at), a = name[0], b = name[1], c = name[2], d = name[3], e = name[4], n, start, plain, ok;
      var texts = ['LOAD ' + a, (minus ? 'SUB ' : 'ADD ') + b, 'STORE ' + c, 'HALT'];
      var swapped = function (pails, x, y) { var out = copy(pails), was = out[x]; out[x] = out[y]; out[y] = was; return out; };
      var end = function (seen, pails) { return { last: seen[seen.length - 1], pails: pails, cards: seen.filter(function (s) { return s.step === 'done'; }).length }; };
      function play(pails, boards, stop, k) { var mine = copy(pails); return end(court(mine, boards || { PC: p }, k || 4, stop), mine); }
      var oneway = function (step, what) { return step === 'came' || (step === 'back' && what.does !== 'STORE'); };   // the steps in which something comes back from a pail
      var games;
      do {
        n = apart(r, 5, 17, 79);
        start = {};
        texts.forEach(function (t, i) { start[p + i] = t; });
        [a, b, c, d, e].forEach(function (x, i) { start[x] = n[i]; });
        plain = play(start).pails[c];
        var g1 = play(one === 'ab' ? swapped(start, a, b) : one === 'ad' ? swapped(start, a, d) : one === 'cd' ? swapped(start, c, d) : swapped(start, d, e));
        var g2 = two === 'lanes-ok' ? play(start) : two === 'lanes-stop' ? play(start, null, oneway) : play(two === 'early' ? swapped(start, p + 1, p + 2) : two === 'late' ? swapped(start, p + 2, p + 3) : swapped(start, p + 1, d));
        var half = play(start, null, null, three[2]), boards = {};
        BOARDS.forEach(function (x) { boards[x] = half.last[x === three[0] ? three[1] : x === three[1] ? three[0] : x]; });
        var g3 = play(half.pails, boards, null, 4 - three[2]);
        games = [g1, g2, g3];
        ok = plain > 15 && plain < 130 && [n[0], n[1], n[2], n[3], n[4]].indexOf(plain) < 0 && games.every(function (g, i) { return n.slice(3).indexOf(g.pails[c]) < 0 && (g.pails[c] === n[2]) === (i === 1 ? ['lanes-stop', 'late', 'number'].indexOf(two) >= 0 : i === 2 && three[0] === 'PC'); });
      } while (!ok);
      var old = n[2], opposite = minus ? n[0] + n[1] : n[0] - n[1], when = '`' + texts[three[2] - 1] + '`';
      var say = [
        'Game 1. Before the start, the numbers in pails ' + sorted({ ab: [a, b], ad: [a, d], cd: [c, d], de: [d, e] }[one]).join(' and ') + ' change places.',
        'Game 2. Before the start, ' + { 'lanes-ok': 'the signs of the address lane and the control lane change places. Both lanes go only to the pails', 'lanes-stop': 'the signs of the data lane and the control lane change places. The control lane goes only to the pails',
          early: 'the cards in pails ' + (p + 1) + ' and ' + (p + 2) + ' change places', late: 'the cards in pails ' + (p + 2) + ' and ' + (p + 3) + ' change places', number: 'the card in pail ' + (p + 1) + ' and the number in pail ' + d + ' change places' }[two] + '.',
        'Game 3. As soon as ' + when + ' is done, the holders of ' + three[0] + ' and ' + three[1] + ' swap what their boards show.'
      ];
      var stops = function (g) { return g.pails[c] === old; };
      function blank(i) {
        var g = games[i], sets = three.slice(0, 2), pc = sets.indexOf('PC') >= 0;
        var again = i === 0 ? { ab: 'Write down AC after each card, with the new numbers.', ad: 'Which number does `' + texts[0] + '` bring now?', cd: '', de: '' }[one]
          : i === 1 ? { early: 'Which card comes second now?', late: 'Which card comes third now?', number: 'What lies in pail ' + (p + 1) + ' now, and who has to read it?', 'lanes-stop': 'How does a card get from its pail to the crew?', 'lanes-ok': '' }[two]
            : pc ? 'PC shows ' + (typeof boards.PC === 'number' ? nf(boards.PC) : 'a card') + ' now. What can the crew do with that?' : three[2] === 2 ? 'AC has taken over what ' + three[1] + ' showed. What does the next card do with that number?' : 'AC shows ' + nf(boards.AC || 0) + ' now. What do the next cards do with it?';
        var early = i === 0 ? (one === 'cd' ? 'That lay in pail ' + d + ' at first. STORE writes over what it finds.' : 'The game gets as far as `' + texts[2] + '`.') : i === 1 ? (two === 'lanes-ok' ? 'Can each slip still go the way that it has to go?' : two === 'early' ? 'STORE is carried out in this game. Which number is on AC then?' : 'Is anything wrong with the next card?')
          : 'Which boards take something new when the next card is fetched?';
        return num('in pail ' + c + ' at the end', g.pails[c], [
          [plain, again || 'Something else happens here.'], [old, early], [one === 'cd' && i === 0 ? n[3] : null, 'That is what pail ' + c + ' holds after the swap. Does any card write to pail ' + c + '?'],
          [n[0], 'That is the number in pail ' + a + '. Is it still on AC when STORE is carried out?'], [n[1], 'That is the number in pail ' + b + '. What is on AC when STORE is carried out?'],
          [opposite, minus ? 'The card says SUB.' : 'The card says ADD.'], [n[3], 'That is the number in pail ' + d + '. What is on AC when STORE is carried out?'], [0, 'A pail is never empty here. What was in it at the start?']
        ]);
      }
      var why = [
        { ab: minus ? 'LOAD brings ' + n[1] + ' now, and ' + n[0] + ' is taken away from it: ' + n[1] + ' \u2212 ' + n[0] + ' = ' + nf(g1.pails[c]) + '. For SUB the order matters.' : 'The sum has the same two numbers, the other way round: ' + n[1] + ' + ' + n[0] + ' = ' + plain + '.',
          ad: 'The card names the pail, not the number. LOAD brings ' + n[3] + ' now, and the result is ' + nf(g1.pails[c]) + '.', cd: 'The old number of pail ' + c + ' does not matter: `' + texts[2] + '` writes over it.', de: 'No card names pail ' + d + ' or pail ' + e + ', so nothing changes for the crew.' }[one],
        { 'lanes-ok': 'Addresses and the words of the caller both go to the pails, and both lanes go that way. Every trip can still be made.', 'lanes-stop': 'A card has to come back from its pail, and its new lane goes only to the pails. Not one card is fetched, so pail ' + c + ' keeps its ' + old + '.',
          early: 'STORE comes before the ' + (minus ? 'subtraction' : 'sum') + ' now. It copies the ' + n[0] + ' that LOAD has put on AC.', late: 'HALT comes before STORE now. The result is on AC, and it never gets to pail ' + c + '.', number: 'The second thing that is fetched is the number ' + n[3] + '. The caller cannot read it as a card, so the game stops.' }[two],
        three[0] === 'PC' ? (typeof boards.PC !== 'number' ? 'PC shows a card, and that is not the number of a pail. The next card cannot be fetched.' : boards.PC > 15 ? 'PC shows ' + boards.PC + ', and there is no such pail. The next card cannot be fetched.' : 'The next card is fetched from pail ' + boards.PC + '. A number lies there, and the caller cannot read it as a card.')
          : three[0] === 'AC' ? (boards.AC === half.last.AC ? 'After LOAD, both boards show ' + boards.AC + ', so the swap changes nothing.' : 'AC shows ' + boards.AC + ' now, and ' + (three[2] === 1 ? 'the next card works with it: ' + boards.AC + (minus ? ' \u2212 ' : ' + ') + n[1] + ' = ' + nf(g3.pails[c]) + '.' : 'STORE copies it to pail ' + c + '.'))
            : 'The next fetch writes new things on both boards. Between two cards only PC and AC matter.'
      ];
      function show(i) { var g = games[i]; return [TABLE(['', 'cards done', 'AC at the end', 'in pail ' + c], [['no swap', '4', nf(play(start).last.AC), nf(plain)], ['game ' + (i + 1), i === 2 ? String(three[2] + g.cards) : String(g.cards), g.last && g.last.AC != null ? nf(g.last.AC) : i === 2 ? nf(boards.AC) : 'nothing', nf(g.pails[c])]])]; }
      return {
        spec: { pails: start, from: p, pail: c, plain: plain, numbers: { ab: [a, b], ad: [a, d], cd: [c, d], de: [d, e] }[one], second: { 'lanes-ok': ['address', 'control'], 'lanes-stop': ['data', 'control'], early: [p + 1, p + 2], late: [p + 2, p + 3], number: [p + 1, d] }[two], boards: three.slice(0, 2), after: three[2] },
        stem: [
          P('The crew plays with these pails. The first card is in pail ' + p + '.'),
          PAILS(start, 'the pails at the start'),
          P('Without any change the game puts ' + plain + ' into pail ' + c + '. Three more games start from the same pails. In each of them two things change places, and nothing else is different. A game that cannot go on stops there.')
        ],
        parts: say.map(function (t, i) { return part(t, [[blank(i)]], { show: show(i), why: why[i] }); })
      };
    }
  });

  // ---------- question 5: one job of a real machine, and the part of its CPU that does it ----------
  // 21 jobs around one instruction, in eight machines. Each job has one part that can do it: see why
  var UNITS = ['control unit', 'ALU', 'address bus', 'data bus', 'control bus'], REGISTERS = ['PC', 'IR', 'MAR', 'MDR', 'AC'];
  // m: p the address of the instruction, a the address of its number, n the number, old and sum the accumulator before and after, top a limit
  var JOBS = [
    ['control unit', function (m) { return 'It works out that `' + m.ins + '` means: ' + (m.add ? 'add' : 'take away') + ' the number at address ' + m.a + '.'; }, 'Working out what an instruction means is called decoding, and the control unit does it.'],
    ['control unit', function (m) { return 'It tells another part: ' + (m.add ? 'add' : 'subtract') + ' now.'; }, 'The control unit gives the signals. The ALU does the sum.'],
    ['ALU', function (m) { return m.add ? 'It adds ' + nf(m.n) + ' to ' + nf(m.old) + '.' : 'It takes ' + nf(m.n) + ' away from ' + nf(m.old) + '.'; }, 'Sums are done in the ALU.'],
    ['ALU', function (m) { return 'It checks whether ' + nf(m.sum) + ' is ' + (m.add ? 'more' : 'less') + ' than ' + nf(m.top) + '.'; }, 'The ALU also compares numbers.'],
    ['address bus', function (m) { return 'It carries ' + m.p + ' to the memory, to ask for the instruction.'; }, 'The number of a place in memory travels on the address bus.'],
    ['address bus', function (m) { return 'It carries ' + m.a + ' to the memory, to ask for the number there.'; }, 'The number of a place in memory travels on the address bus.'],
    ['data bus', function (m) { return 'It carries `' + m.ins + '` from the memory to the CPU.'; }, 'What lies in memory travels on the data bus, and an instruction lies in memory.'],
    ['data bus', function (m) { return 'It carries ' + nf(m.n) + ' from the memory to the CPU.'; }, 'What lies in memory travels on the data bus.'],
    ['control bus', function () { return 'It carries the signal “read” to the memory.'; }, '“Read” and “write” travel on the control bus.'],
    ['control bus', function () { return 'It carries the beat of the clock, so that the parts take their steps together.'; }, 'The signal of the clock travels on the control bus.']
  ], HOLDS = [
    ['PC', function (m) { return 'It shows ' + (m.p + 1) + ' as soon as `' + m.ins + '` has been fetched.'; }, 'PC shows the address of the instruction that comes next.'],
    ['PC', function () { return 'It counts up once, at the end of the fetch.'; }, 'PC counts up so that the next fetch brings the next instruction.'],
    ['IR', function (m) { return 'The control unit reads `' + m.ins + '` from it.'; }, 'IR holds the instruction while the control unit decodes it.'],
    ['IR', function (m) { return 'It takes a copy of the whole instruction, `' + m.ins + '`, from another register.'; }, 'IR copies the instruction from MDR, where it arrived.'],
    ['MAR', function (m) { return 'It takes ' + m.a + ' from the instruction, and the address bus takes it from there.'; }, 'MAR holds the address that the CPU is using.'],
    ['MAR', function (m) { return 'It shows ' + m.p + ' at the start of the fetch, and ' + m.a + ' later.'; }, 'MAR holds the address in use: first that of the instruction, then that of the number.'],
    ['MDR', function (m) { return '`' + m.ins + '` arrives here from the memory.'; }, 'All that comes from the memory arrives in MDR: numbers and instructions.'],
    ['MDR', function (m) { return 'It shows `' + m.ins + '` first, and ' + nf(m.n) + ' later.'; }, 'MDR holds what has just come from the memory: first the instruction, then the number.'],
    ['MDR', function (m) { return 'When the result is stored, ' + nf(m.sum) + ' goes from here to the data bus.'; }, 'What goes to the memory leaves through MDR. AC keeps its copy.'],
    ['AC', function (m) { return 'It shows ' + nf(m.old) + ' before the instruction, and ' + nf(m.sum) + ' after it.'; }, 'AC holds the result so far.'],
    ['AC', function (m) { return 'The result of the ALU, ' + nf(m.sum) + ', goes straight into it.'; }, 'The ALU puts its result into AC.']
  ];
  var NOT = {   // what to ask when this part is picked and another one is right
    'control unit': { ALU: 'The control unit says what has to be done. Which part works it out?', other: 'The control unit gives orders. What carries this?' },
    ALU: { 'control unit': 'The ALU calculates and compares. Does this job need a sum?', other: 'Is anything calculated or compared here?' },
    'address bus': { 'data bus': 'Does this say where something lies, or is it the thing itself?', 'control bus': 'Is this the number of a place in memory?', other: 'A bus only carries. Is that all that happens here?' },
    'data bus': { 'address bus': 'Is this what lies in the memory, or does it say where to look?', 'control bus': 'Is this something that lies in the memory?', other: 'A bus only carries. Is that all that happens here?' },
    'control bus': { 'address bus': 'The control bus carries signals. Is a number of a place a signal?', 'data bus': 'The control bus carries signals. Is this one, or is it something from the memory?', other: 'A bus only carries. Who gives the signal, and who acts on it?' },
    PC: { other: 'PC holds the address of the next instruction. Is that what this is about?' },
    IR: { MDR: 'IR copies what another register has received. Where does it arrive?', other: 'IR holds an instruction, and nothing else. Does that fit?' },
    MAR: { PC: 'MAR is given its number. Which register counts?', other: 'MAR holds an address, and nothing else. Does that fit?' },
    MDR: { IR: 'It arrives in MDR. Where does it go from there?', AC: 'MDR faces the memory. Does this come from there, or go there?', other: 'MDR holds what comes from the memory or goes to it. Does that fit?' },
    AC: { MDR: 'AC does not meet the data bus. Which register does?', other: 'AC holds numbers to calculate with, and the result. Does that fit?' }
  };
  var MACHINES = [
    ['A bottle return machine adds the 10 cents for one more bottle to what it has to pay.', function (r) { return { n: 10, old: 10 * r.int(4, 48), top: 500, add: true }; }],
    ['A dishwasher takes 1 away from the minutes that are left.', function (r) { return { n: 1, old: r.int(12, 95), top: 10, add: false }; }],
    ['A water meter adds the litres of one shower to its total.', function (r) { return { n: r.int(35, 90), old: r.int(1200, 9400), top: 10000, add: true }; }],
    ['A copier takes the sheets of one job away from the sheets in its paper tray.', function (r) { return { n: r.int(12, 48), old: r.int(180, 500), top: 50, add: false }; }],
    ['A ticket barrier at a stadium adds the people of the last minute to the people inside.', function (r) { return { n: r.int(14, 38), old: r.int(2100, 9600), top: 10000, add: true }; }],
    ['A machine that packs eggs takes the cracked eggs of one tray away from the eggs on it.', function (r) { return { n: r.int(2, 5), old: 30, top: 24, add: false }; }],
    ['A blood pressure monitor adds its third reading to the sum of the first two.', function (r) { return { n: r.int(112, 138), old: r.int(228, 272), top: 420, add: true }; }],
    ['A hand dryer adds the seconds of one pair of hands to the seconds that its filter has worked.', function (r) { return { n: r.int(11, 24), old: r.int(3100, 8900), top: 9000, add: true }; }]
  ];
  kind('A1.1.1', {
    id: 'part', q: 5, land: 2, form: 'Can or not?', tag: 'from the game to the machine', keeps: 'the parts and their jobs', list: range(0, 60),
    make: function (r, item) {
      var it = MACHINES[item % 8], m = it[1](r), at = r.sample(range(110, 980), 2);
      m.p = at[0]; m.a = at[1]; m.sum = m.add ? m.old + m.n : m.old - m.n; m.ins = (m.add ? 'ADD ' : 'SUB ') + m.a;
      function two(bank, shift) { // two jobs of the bank, one after the other round the bank, so that each comes as often
        var i = (item + shift) % bank.length, j = (i + 1 + (Math.floor(item / bank.length) * 3 + item * 2) % (bank.length - 1)) % bank.length;
        return r.shuffle([bank[i], bank[j]]);
      }
      function ask(options, jobs) {
        return jobs.map(function (job, i) {
          return [pick((i ? 'second' : 'first') + ' job: ' + job[1](m).replace(/\.$/, ''), options, job[0], options.map(function (o) { return [o, NOT[o][job[0]] || NOT[o].other]; }))];
        });
      }
      var units = two(JOBS, 0), holds = two(HOLDS, 4);
      var reasons = function (jobs) { return jobs.map(function (job) { return job[2]; }).filter(function (x, i, all) { return all.indexOf(x) === i; }).join(' '); };
      return {
        spec: { p: m.p, a: m.a, n: m.n, old: m.old, top: m.top, ins: m.ins, jobs: units.concat(holds).map(function (job) { return job[1](m); }) },
        stem: [
          P(it[0]),
          P('The instruction `' + m.ins + '` stands at address ' + m.p + ' of its memory, and the number ' + nf(m.n) + ' at address ' + m.a + '. The accumulator shows ' + nf(m.old) + '.'),
          P('In the telematch game a person did each job. Which part of the machine can do it?')
        ],
        parts: [
          part('The two units and the three buses', ask(UNITS, units), { why: reasons(units) }),
          part('The five registers', ask(REGISTERS, holds), { why: reasons(holds) })
        ]
      };
    }
  });

  // ---------- question 6: part of the memory moves to new addresses ----------
  // What moves: the code (then no instruction changes, or only the JUMP), all the numbers, one number, or everything by the same step.
  // The places are ones that nobody can reach with a screwdriver, as in the question of the page
  var FAR = [
    ['A buoy far out at sea counts high waves.', 'waves'], ['A microphone on the sea floor counts the calls of whales.', 'calls'], ['A recorder at the top of a rainforest tree counts the songs of birds.', 'songs'],
    ['A sensor deep in a borehole counts small earthquakes.', 'quakes'], ['A station on the ice of Antarctica counts the cracks that it hears.', 'cracks'], ['A sensor inside the wall of a dam counts the knocks of driftwood.', 'knocks']
  ];
  // T: the total, N: the new ones, Z: a number that stays, S: a sum
  var CODES = [
    { code: ['LOAD T', 'ADD N', 'STORE T'], data: ['T', 'N'], does: 'adds the new {x} to the total' },
    { code: ['LOAD T', 'ADD N', 'STORE T', 'LOAD Z', 'STORE N'], data: ['T', 'N', 'Z'], does: 'adds the new {x} to the total, and then sets the new ones to 0' },
    { code: ['LOAD N', 'ADD M', 'ADD Z', 'STORE T'], data: ['T', 'N', 'M', 'Z'], does: 'adds up the {x} of the morning, the afternoon and the night' },
    { code: ['LOAD Z', 'SUB N', 'STORE T'], data: ['Z', 'N', 'T'], does: 'works out how many more {x} its memory has room for' }
  ];
  kind('A1.1.1', {
    id: 'address', q: 6, land: 3, form: 'Why like that?', tag: 'the address of the code', keeps: 'the registers and their jobs', list: range(0, 60),
    make: function (r, item) {
      var place = FAR[item % 6], plan = CODES[(item + Math.floor(item / 12)) % 4], what = ['code', 'numbers', 'code', 'one', 'all'][item % 5], jump = (item + Math.floor(item / 20)) % 2 === 0;
      var from = 10 * r.int(1, 3) + r.int(0, 3), texts = plan.code.concat([jump ? 'JUMP ' + from : 'HALT']), first = 10 * r.int(4, 5) + r.int(0, 4), at = {}, memory = {}, moved = {}, to, value = {};
      plan.data.forEach(function (x, i) { at[x] = first + i; });
      value = plan === CODES[3] ? { Z: 500, N: r.int(40, 460), T: 0 } : { T: plan === CODES[2] ? 0 : r.int(300, 980), N: r.int(3, 40), M: r.int(3, 40), Z: plan === CODES[1] ? 0 : r.int(3, 40) };
      texts = texts.map(function (t) { return t.replace(/ [TNMZ]$/, function (x) { return ' ' + at[x.trim()]; }); });
      texts.forEach(function (t, i) { memory[from + i] = t; });
      plan.data.forEach(function (x) { memory[at[x]] = value[x]; });
      to = 10 * r.int(6, 8) + r.int(0, 4);
      var named = texts.slice(0, -1).map(function (t) { return Number(t.split(' ')[1]); }), last = first + plan.data.length - 1, lost;
      if (what === 'one') { lost = r.pick(plan.data.map(function (x) { return at[x]; })); moved[lost] = to; } else Object.keys(memory).map(Number).forEach(function (x) {
        var code = x < first;
        if (what === 'all') moved[x] = code ? to + x - from : to + texts.length + x - first;
        else if (code === (what === 'code')) moved[x] = to + x - (code ? from : first);
      });
      var now = function (x) { return moved[x] === undefined ? x : moved[x]; };
      var fixed = texts.map(function (t) { return t.replace(/\d+$/, function (x) { return String(now(Number(x))); }); }), changed = fixed.filter(function (t, i) { return t !== texts[i]; }).length;
      var k = r.int(1, texts.length - 2), here = now(from + k), old = from + k, goal = now(named[k]), nth = ['first', 'second', 'third', 'fourth', 'fifth'][k];
      var span = function (x, n) { return x + (n === 2 ? ' and ' : ' to ') + (x + n - 1); };
      var moves = { code: 'The memory chip with addresses ' + span(from, texts.length) + ' fails. A copy of its instructions goes to addresses ' + span(to, texts.length) + ', in the same order. The numbers stay where they are.',
        numbers: 'The memory chip with addresses ' + span(first, plan.data.length) + ' fails. A copy of its numbers goes to addresses ' + span(to, plan.data.length) + ', in the same order. The instructions stay where they are.',
        one: 'One place in the memory fails: address ' + lost + '. Its number goes to address ' + to + '. Everything else stays where it is.',
        all: 'The whole memory chip fails. A copy of everything goes to a new chip: the instructions to addresses ' + span(to, texts.length) + ', and the numbers to addresses ' + span(to + texts.length, plan.data.length) + ', in the same order.' }[what];
      var those = named.filter(function (x) { return moved[x] !== undefined; }).length, kinds = plan.data.filter(function (x) { return moved[at[x]] !== undefined; }).length;
      return {
        spec: { memory: memory, from: from, moved: moved, turn: k + 1 },
        stem: [
          P(place[0] + ' Nobody can go there to repair it, so its memory is changed by radio. This program ' + plan.does.replace('{x}', place[1]) + '.'),
          TABLE(['address', 'what is there'], sorted(Object.keys(memory).map(Number)).map(function (x) { return [String(x), shown(memory[x])]; }), 'the memory before'),
          P((jump ? '`JUMP ' + from + '` writes ' + from + ' into PC, so that the program starts again. ' : '') + moves),
          P('Engineers change every instruction that would now look in the wrong place, and no other. Then the program runs from its first instruction.')
        ],
        parts: [
          part('The ' + nth + ' instruction has just been fetched', [[
            num('PC', here + 1, [[old + 1, 'Is that address still in use?'], [here, 'The fetch is over. What does PC do at the end of a fetch?'], [old, 'Where does this instruction stand now, and what does PC do at the end of a fetch?'], [goal, 'PC goes from instruction to instruction. What stands at that address?'], [to + k + 1, 'Have the instructions moved?']]),
            num('MAR', here, [[old, 'Is that address still in use?'], [here + 1, 'PC has counted up since. Did anything go to MAR after that?'], [goal, 'The control unit has not decoded the instruction yet.'], [named[k], 'The control unit has not decoded the instruction yet.'], [to + k, 'Have the instructions moved?']])
          ]], { why: what === 'numbers' || what === 'one' ? 'The instructions have not moved, so PC and MAR go through the same addresses as before.' : 'PC starts at ' + to + ' now, and MAR takes each address from it.' }),
          part('The same instruction has been carried out', [[
            num('MAR', goal, [[named[k], moved[named[k]] === undefined ? null : 'Which number did the engineers write into this instruction?'], [here, 'The instruction came from there. Where is the number that it needs?'], [what === 'code' ? to + named[k] - first : null, 'Has this number moved?'], [what === 'code' ? null : what === 'one' ? to : now(first), what === 'one' ? 'One number has moved there. Is it the one that this instruction needs?' : 'That is the first of the new addresses for numbers. Which number does this instruction need?'],
              [typeof memory[named[k]] === 'number' ? memory[named[k]] : null, 'That is the number itself. MAR holds its address.']])
          ]], { why: 'The ' + nth + ' instruction is `' + fixed[k] + '` now' + (fixed[k] === texts[k] ? ', as before' : '') + '. MAR takes the address from it.' }),
          part('The work of the engineers', [[
            num('instructions that had to be changed', changed, [[texts.length, 'An instruction can move without a change, like a card that goes to another pail. Which ones name a place that has moved?'], [named.length, what === 'code' ? 'These name the places of numbers. Have the numbers moved?' : 'Look at each instruction: does it name a place that has moved?'],
              [those, jump && moved[from] !== undefined ? 'Look at the last instruction as well. Where does it send PC?' : null], [kinds, 'Count the instructions, not the numbers. Two instructions can name the same place.'], [changed < texts.length ? changed + 1 : null, jump ? 'Where does the JUMP send PC? Has that place moved?' : 'HALT names no place.'], [0, 'Which instructions name a place that has moved?']], { u: 'of the ' + texts.length })
          ]], { show: [TABLE(['address now', 'instruction now', 'changed'], fixed.map(function (t, i) { return [String(now(from + i)), t, t === texts[i] ? 'no' : 'yes, from ' + texts[i]]; }))],
            why: { code: changed ? 'No number has moved, so the instructions that name numbers stay as they are. `JUMP ' + from + '` names the place of an instruction, and that one has moved.' : 'Every instruction names the place of a number, and no number has moved. Only PC has to start at another address.',
              numbers: 'Every instruction that names a number has to change. ' + (jump ? '`JUMP ' + from + '` names the place of an instruction, and that one has not moved.' : 'HALT names no place.'),
              one: 'Only the instructions that name address ' + lost + ' have to change.', all: jump ? 'Every instruction names a place, and every place has moved.' : 'Every place has moved, and only HALT names none.' }[what] })
        ]
      };
    }
  });
});
