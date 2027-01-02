/* The fresh questions of unit A2.4.4, encryption and digital certificates. Only the page of this unit loads this script: see "Fresh questions"
   in site/README.md. This unit prints no code. tools/fresh/a2_0404.py answers each question again: with code/two_keys.py, the model that the
   unit's pages were made from, where it can, and else by writing out every key, every film part, every day or everybody who has a key. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, seq = K.seq, P = K.P, TABLE = K.TABLE, nf = K.nf, range = K.range;
  K.listings('A2.4.4', {}, {});
  function until(f) { var tries = 0, x; do { x = f(); tries += 1; if (tries > 60000) throw new Error('no question after 60,000 tries'); } while (!x); return x; }
  function has(a, x) { return a.indexOf(x) >= 0; }
  function and(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function setOf(l, a, wrong) { var f = seq(l, a, wrong); f.set = true; return f; }   // a list whose order does not count
  function big(t) { return t.charAt(0).toUpperCase() + t.slice(1); }

  // ---------- the lock of the unit: times a key, and only the remainder after dividing by 31 stays ----------
  var M = 31, ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  function numbers(w) { return w.split('').map(function (c) { return ABC.indexOf(c) + 1; }); }
  function word(a) { return a.every(function (n) { return n >= 1 && n <= 26; }) ? a.map(function (n) { return ABC.charAt(n - 1); }).join('') : ''; }
  function times(a, k) { return a.map(function (n) { return n * k; }); }
  function plus(a, k) { return a.map(function (n) { return n + k; }); }
  function left(a) { return a.map(function (n) { return n % M; }); }
  function whole(a) { return a.map(function (n) { return Math.floor(n / M); }); }
  function partner(k) { return range(1, M).filter(function (n) { return n * k % M === 1; })[0]; }
  var SMALL = range(2, 22).filter(function (k) { return partner(k) <= 21; });   // both numbers of the pair are 21 or less, so every product fits the printed multiples
  var MULTIPLES = P('**Multiples of 31:** ' + range(1, 21).map(function (n) { return n * M; }).join(', '));
  var LETTERS = P(ABC.split('').map(function (c, i) { return '**' + c + '**\u00a0' + (i + 1); }).join(', '));

  // ---------- question 1: a word is opened with one key and closed with another ----------
  var HELD = { 4: ['RING', 'COIN', 'COMB', 'BOOK', 'SHOE', 'BELT', 'LENS', 'SOCK', 'MINT', 'DICE', 'TAPE', 'CARD', 'WOOL', 'LEAF', 'SALT', 'NOTE'], 3: ['FAN', 'HAT', 'PEN', 'CAP', 'MAP', 'GUM', 'TIE', 'BAG', 'PIN', 'NUT', 'JAR', 'TIN'] };
  var BRING = { 4: ['ROPE', 'DOVE', 'MASK', 'BELL', 'SILK', 'CAGE', 'FLAG', 'DRUM', 'VASE', 'CAPE', 'ROSE', 'HOOP', 'WAND', 'LAMP', 'FROG', 'HARP'], 3: ['BOX', 'CUP', 'EGG', 'TOP', 'WIG', 'OWL', 'JUG', 'NET', 'HEN', 'AXE', 'POT', 'SAW'] };
  // In 30 of the 60 the word that is opened has four letters, and in 30 the word that is closed
  kind('A2.4.4', {
    id: 'word', q: 1, land: 1, form: 'Trace', tag: 'another pair of keys', keeps: 'letters as numbers, and the 31', list: range(0, 60),
    make: function (r, item) {
      var open = r.pick(SMALL), own = partner(open), other = r.pick(SMALL.filter(function (k) { return k !== open && k !== own; }));
      var held = r.pick(HELD[item % 2 ? 3 : 4]), bring = r.pick(BRING[item % 2 ? 4 : 3]);
      var plain = numbers(held), heard = left(times(plain, open)), back = times(heard, own), mine = numbers(bring), made = times(mine, other), called = left(made);
      function who(k) { return 'this is times ' + k + '. Who could open the word then?'; }
      return {
        spec: { open: open, own: own, other: other, heard: heard, bring: bring },
        stem: [
          P('You are a magician. You stand on the stage with your eyes covered, and your helper walks through the hall. A guest holds something up. The helper closes its name for you and calls out the numbers. All guests hear them, and the public numbers stand in the programme.'),
          TABLE(['who', 'public number', 'private number'], [['you', String(open), String(own)], ['your helper', String(other), 'only the helper knows it']]),
          P('Each letter is a number. To close or to open, multiply by a key, divide by 31 and keep only the remainder.'),
          LETTERS, MULTIPLES
        ],
        parts: [
          part('The helper calls out **' + heard.join(', ') + '**. What does the guest hold up?', [
            [seq('the letters as numbers', plain, [
              [left(times(heard, open)), 'The letters: this is times ' + open + ', the key that closed the word. Which key undoes it?'],
              [left(times(heard, other)), 'The letters: this is times ' + other + '. Whose key is that?'],
              [back, 'The letters: these are the products. What is left of each when you divide by 31?'],
              [heard, 'The letters: these are the numbers that you heard. Now open them.'],
              [plus(heard, own), 'The letters: here the key is added. This lock multiplies.'],
              [left(plus(heard, own)), 'The letters: here the key is added. This lock multiplies.'],
              [whole(back), 'The letters: that is how often 31 goes into each product. What is left over?']
            ])],
            [K.said('the word', held, [
              [word(heard), 'The word: these are the letters of the numbers that you heard. Open the numbers first.'],
              [word(plus(plain, 1)), 'The word: A is 1, and not 0.'],
              [word(plus(plain, -1)), 'The word: look up each number in the table of letters once more.'],
              [held.split('').reverse().join(''), 'The word: which number did the helper call out first?']
            ])]
          ], {
            why: 'The word was closed with your public number, ' + open + '. Your private number, ' + own + ', undoes it: ' + open + ' × ' + own + ' = ' + open * own + ', and that is ' + (open * own - 1) / M + ' × 31 and 1 more.',
            show: [TABLE(['you hear', 'times ' + own, 'remainder', 'letter'], heard.map(function (n, i) { return [String(n), String(back[i]), String(plain[i]), held.charAt(i)]; }))]
          }),
          part('Now the helper has to bring you something from behind the curtain: **' + bring + '**. Close this word for the helper.', [
            [seq('the products', made, [
              [times(mine, open), 'The products: ' + who(open)], [times(mine, own), 'The products: ' + who(own)],
              [mine, 'The products: these are the letters as numbers. Now multiply.'],
              [plus(mine, other), 'The products: here the key is added. This lock multiplies.']
            ])],
            [seq('the remainders', called, [
              [left(times(mine, open)), 'The remainders: ' + who(open)], [left(times(mine, own)), 'The remainders: ' + who(own)],
              [made, 'The remainders: what is left of each when you divide by 31?'],
              [whole(made), 'The remainders: that is how often 31 goes into each product. What is left over?'],
              [left(plus(mine, other)), 'The remainders: here the key is added. This lock multiplies.']
            ])]
          ], {
            why: 'You close with the public number of the helper, ' + other + '. The helper has the private number that undoes it.',
            show: [TABLE(['letter', 'number', 'times ' + other, 'you call out'], bring.split('').map(function (c, i) { return [c, String(mine[i]), String(made[i]), String(called[i])]; }))]
          })
        ]
      };
    }
  });

  // ---------- question 2: one key for two, or two keys for one ----------
  // all: each two write to each other. star: all of them write to one. two: everybody of one group writes to everybody of the other
  var ALL = [3, 12, 6, 20, 5, 9, 15, 4, 24, 7, 11, 30, 8, 18, 5, 13, 40, 10, 21, 14, 25, 16, 19, 17];
  var STAR = [4, 20, 8, 36, 12, 50, 6, 24, 15, 45, 18, 30];
  var GROUPS = [[2, 5], [4, 9], [3, 6], [6, 7], [3, 4], [5, 12], [4, 4], [3, 8], [2, 9], [8, 12], [5, 3], [4, 6], [6, 3], [3, 10], [2, 7], [5, 5], [4, 3], [7, 9], [2, 12], [6, 10], [3, 5], [5, 8], [10, 15], [9, 4]];
  kind('A2.4.4', {
    id: 'count', q: 2, land: 1, form: 'Compare', tag: 'a key for two, or two keys for one', keeps: 'a group that writes in secret', list: range(0, 60),
    make: function (r, item) {
      var round = Math.floor(item / 5), at = item % 5, n, a, b, s, c = {};   // in each round of five: all, two, all, two, star
      if (at === 4) {
        n = STAR[round]; s = { shape: 'star', n: n };
        c = {
          one: n, knows: 1, all: n + 1, fresh: 1, who: 'one family', joins: 'One more family joins.', have: 'each family, and the toy maker too, has',
          stem: 'A toy maker sends its new toys to **' + n + ' families**, who try them out at home. Each family writes to the toy maker in secret, and the toy maker answers. The families do not write to one another.',
          why: ['The toy maker shares one key with each of the ' + n + ' families.', 'The ' + n + ' families and the toy maker are ' + (n + 1) + ', and ' + (n + 1) + ' × 2 = ' + 2 * (n + 1) + '.', 'In Way 1 only the new family and the toy maker need a new key.'],
          t1: [[n * (n + 1) / 2, 'do the families write to one another?'], [n + 1, 'does the toy maker need a key to write to itself?'], [1, 'with one key for all, each family could read what the others write.'], [2 * n, 'the same key serves for the question and for the answer.'], [2 * n + 2, 'the same key serves for the question and for the answer.']],
          t2: [[n, 'does a family need the keys of the other families?'], [n - 1, 'does a family need the keys of the other families?'], [2, 'the same key serves for the question and for the answer.'], [0, 'how does the family open the answer?']],
          t3: [[2 * n, 'and the toy maker?'], [n + 1, 'how many keys does each of them have?'], [n, 'how many keys does each of them have?']],
          t4: [[n, 'and the toy maker?'], [1, 'that is the toy maker alone. And the families?']],
          t5: [[n + 1, 'that is all of them. How many are new?'], [n, 'will the new family write to the other families?'], [2, 'the same key serves for the question and for the answer.'], [0, 'how do the new family and the toy maker get the same key?']]
        };
      } else if (at % 2 === 0) {
        n = ALL[2 * round + at / 2]; s = { shape: 'all', n: n };
        c = {
          one: n * (n - 1) / 2, knows: n - 1, all: n, fresh: n, who: 'one reporter', joins: 'One more reporter joins them.', have: 'each reporter has',
          stem: 'For one big story, **' + n + ' reporters** in ' + n + ' countries work together. Each of them writes to all the others, and all of it must stay secret.',
          why: ['Each of the ' + n + ' reporters shares a key with ' + (n - 1) + ' others. That counts each key twice, so ' + n + ' × ' + (n - 1) + ' ÷ 2 = ' + n * (n - 1) / 2 + '.', n + ' × 2 = ' + 2 * n + '.', 'In Way 1 the new reporter needs a key with each of the ' + n + ' others.'],
          t1: [[n * (n - 1), 'here each key is counted twice, once at each end.'], [n * (n + 1) / 2, 'here each reporter also has a key alone. Who would share it?'], [n * n, 'each key belongs to two reporters. Is it counted twice here?'], [n - 1, 'and the keys between the others?'], [n, 'is one key for each reporter enough? Each two of them need their own.'], [2 * n, 'in Way 1 a key belongs to two reporters, and not to one.']],
          t2: [[n, 'to how many others does this reporter write?'], [1, 'if the same key served for everybody, who could read the notes?'], [2, 'to how many others does this reporter write?']],
          t3: [[n, 'how many keys does each reporter have?'], [n * (n - 1), 'in Way 2 a reporter uses the same two keys for all the others.'], [n * (n - 1) / 2, 'how many keys does each reporter have?']],
          t4: [[1, 'that is one reporter. And the others?'], [n - 1, 'every reporter has one. Who is missing?']],
          t5: [[1, 'to how many others will the new reporter write?'], [n + 1, 'with how many others does the new reporter share a key?'], [n - 1, 'how many were there before the new one came?'], [n * (n + 1) / 2, 'that is all of them. How many are new?'], [0, 'how do two reporters get the same key?']]
        };
      } else {
        a = GROUPS[2 * round + (at - 1) / 2][0]; b = GROUPS[2 * round + (at - 1) / 2][1];
        var studio = r.bool(), mine = studio ? b : a, came = studio ? a : b;   // who is asked about, and who joins: never the same group, so the two answers differ
        s = { shape: 'two', studios: a, actors: b, asked: studio ? 'studio' : 'actor' };
        c = {
          one: a * b, knows: mine, all: a + b, fresh: came, who: studio ? 'one studio' : 'one actor', joins: 'One more ' + (studio ? 'actor' : 'studio') + ' joins them.', have: 'each studio and each actor has',
          stem: '**' + a + ' game studios** look for voices, and **' + b + ' voice actors** look for work. Each studio writes to each actor in secret, and gets an answer. The studios do not write to one another, and neither do the actors.',
          why: ['Each of the ' + a + ' studios shares a key with each of the ' + b + ' actors: ' + a + ' × ' + b + ' = ' + a * b + '.', a + ' studios and ' + b + ' actors are ' + (a + b) + ', and ' + (a + b) + ' × 2 = ' + 2 * (a + b) + '.', studio ? 'In Way 1 the new actor needs a key with each of the ' + a + ' studios.' : 'In Way 1 the new studio needs a key with each of the ' + b + ' actors.'],
          t1: [[(a + b) * (a + b - 1) / 2, 'do the actors write to one another?'], [a + b, 'each studio needs another key for each actor.'], [2 * a * b, 'the same key serves for the question and for the answer.'], [2 * (a + b), 'in Way 1 a key belongs to two of them, and not to one.']],
          t2: [[studio ? a : b, studio ? 'does a studio write to studios or to actors?' : 'does an actor write to actors or to studios?'], [a + b - 1, studio ? 'does a studio write to the other studios?' : 'does an actor write to the other actors?'], [1, 'if the same key served for everybody, who could read the notes?'], [2, 'to how many others does ' + (studio ? 'this studio' : 'this actor') + ' write?'], [2 * mine, 'the same key serves for the question and for the answer.']],
          t3: [[a + b, 'how many keys does each of them have?'], [2 * a * b, 'in Way 2 the same two keys serve for all the others.'], [2 * a, 'and the actors?'], [2 * b, 'and the studios?']],
          t4: [[a, 'and the actors?'], [b, 'and the studios?'], [1, 'that is one of them. And the others?'], [2, 'how many of them are there?']],
          t5: [[1, studio ? 'to how many studios will the new actor write?' : 'to how many actors will the new studio write?'], [studio ? a * (b + 1) : (a + 1) * b, 'that is all of them. How many are new?'], [studio ? b : a, studio ? 'will the new actor write to other actors?' : 'will the new studio write to other studios?'], [studio ? b + 1 : a + 1, studio ? 'will the new actor write to other actors?' : 'will the new studio write to other studios?'], [0, 'how do two of them get the same key?']]
        };
      }
      var two = 2 * c.all, ways = ['Way 1', 'Way 2', 'neither'], less = c.one < two ? ways[0] : c.one > two ? ways[1] : ways[2];
      function say(box, list) { return list.map(function (t) { return [t[0], box + ': ' + t[1]]; }); }
      return {
        spec: s,
        stem: [
          P(c.stem),
          P('**Way 1:** each two who write to each other share a secret key of their own. Nobody else has it. **Way 2:** ' + c.have + ' a public key and a private key.')
        ],
        parts: [
          part('Way 1: how many keys are there in all, and how many of them does ' + c.who + ' have?', [[
            num('keys in all', c.one, say('Keys in all', c.t1)), num('keys of ' + c.who, c.knows, say('Keys of ' + c.who, c.t2))
          ]], { why: c.why[0] }),
          part('Way 2: how many keys are there in all, and how many of them must stay secret?', [[
            num('keys in all', two, say('Keys in all', c.t3)),
            num('secret keys', c.all, say('Secret keys', c.t4.concat([[two, 'which of the two keys may everybody read?'], [0, 'which of the two keys must nobody else read?']])))
          ]], { why: c.why[1] + ' The ' + c.all + ' private keys stay secret, and everybody may read the public ones.' }),
          part('Which way has fewer keys in all?', [[pick('fewer keys', ways, less, ways.map(function (w) { return [w, 'Compare the two numbers of keys in all.']; }))]], { why: 'Way 1 has ' + nf(c.one) + ', and Way 2 has ' + nf(two) + '.' }),
          part(c.joins + ' How many new keys does somebody have to hand over in secret?', [[
            num('with Way 1', c.fresh, say('Way 1', c.t5)),
            num('with Way 2', 0, [[1, 'Way 2: which new key do the others need? May a stranger read it?'], [2, 'Way 2: two new keys are made. Which of them has to travel in secret?'], [c.fresh, 'Way 2: which new key do the others need? May a stranger read it?'], [c.all, 'Way 2: which new key do the others need? May a stranger read it?']])
          ]], { why: c.why[2] + ' In Way 2 the new public key may be read by everybody, and the private key does not travel at all.' })
        ]
      };
    }
  });

  // ---------- question 3: a plan with the wrong keys ----------
  var TWO = [
    { a: 'designer', b: 'workshop', say: 'A fashion designer sends a sewing workshop a note about a new dress, and the workshop answers.' },
    { a: 'songwriter', b: 'singer', say: 'A songwriter sends a singer a note with the words of a new song, and the singer answers.' },
    { a: 'author', b: 'newspaper', say: 'The author of a crossword sends a newspaper a note with the solution, and the newspaper answers.' },
    { a: 'inventor', b: 'printer', say: 'The inventor of a board game sends a printer a note with the rules, and the printer answers.' }
  ];
  // the four jobs for one text that goes from X to Y: [the job, who does it, whose key it takes, which one]
  var JOBS = { sign: ['x', 'x', 'private'], encrypt: ['x', 'y', 'public'], decrypt: ['y', 'y', 'private'], check: ['y', 'x', 'public'] }, ORDER = ['sign', 'encrypt', 'decrypt', 'check'];
  // One, two or three of the four keys are wrong, 20 times each. The step that encrypts has the right key in 20 questions, the public key
  // of the writer in 20 and the private key of the writer in 20. In 30 questions all four steps are about one text, and in 30 they are about both
  kind('A2.4.4', {
    id: 'whose', q: 3, land: 1, form: 'Sabo', bug: true, tag: 'whose key closes the note', keeps: 'two who write to each other', list: range(0, 60),
    make: function (r, item) {
      var T = TWO[item % 4], both = (item + Math.floor(item / 4)) % 2 === 1, first = r.bool(0.6), wrong = 1 + item % 3, state = (item + Math.floor(item / 3)) % 3;   // state: 0 the right key, 1 the writer's public one, 2 the writer's private one
      function step(job, text) { var x = text === 'note' ? T.a : T.b, y = text === 'note' ? T.b : T.a; return { job: job, text: text, x: x, y: y, who: JOBS[job][0] === 'x' ? x : y, right: JOBS[job][2] + ' key of the ' + (JOBS[job][1] === 'x' ? x : y) }; }
      var steps = !both ? ORDER.map(function (j) { return step(j, first ? 'note' : 'answer'); }) : until(function () {
        var p = r.sample(ORDER, 2), q = r.sample(ORDER, 2);
        return (has(p, 'encrypt') || has(q, 'encrypt')) && ORDER.filter(function (j) { return has(p, j); }).map(function (j) { return step(j, 'note'); }).concat(ORDER.filter(function (j) { return has(q, j); }).map(function (j) { return step(j, 'answer'); }));
      });
      var closing = range(0, 4).filter(function (i) { return steps[i].job === 'encrypt'; }), at = r.pick(closing), S = steps[at];
      var keys = ['public key of the ' + T.a, 'private key of the ' + T.a, 'public key of the ' + T.b, 'private key of the ' + T.b];
      var bad = (state ? [at] : []).concat(r.sample(range(0, 4).filter(function (i) { return i !== at; }), wrong - (state ? 1 : 0))).sort();
      steps.forEach(function (s, i) {
        s.key = s.right;
        if (!has(bad, i)) return;
        if (i === at) s.key = (state === 1 ? 'public' : 'private') + ' key of the ' + s.x;
        else if (s.job === 'encrypt') s.key = r.pick(['public', 'private']) + ' key of the ' + s.x;
        else s.key = r.pick(keys.filter(function (k) { return k !== s.right; }));
      });
      function of(k) { return k.slice(k.lastIndexOf(' ') + 1); }
      function open(k) { return k.indexOf('public') === 0; }
      function hint(s, i, k) {   // a wrong key for a step
        var mine = of(k) === s.who;
        if (!open(k) && !mine) return 'does the ' + s.who + ' have this key?';
        if (s.job === 'encrypt') return open(k) ? 'who could open the ' + s.text + ' then?' : 'everybody may have the key that opens it then. Who may read the ' + s.text + '?';
        if (s.job === 'sign') return 'everybody may have this key. Could everybody sign in the same way then?';
        if (s.job === 'decrypt') return 'everybody may have this key. Could everybody read the ' + s.text + ' then?';
        return 'whose signature is it?';
      }
      var options = ['only the ' + T.a, 'only the ' + T.b, 'everybody'], reads = !has(bad, at) ? 'only the ' + S.y : state === 1 ? 'only the ' + S.x : options[2];
      var names = bad.map(function (i) { return i + 1; }), seen = [];
      function wrongSets() {
        var out = [[[1, 2, 3, 4], 'Steps: not all four are wrong.']];
        range(1, 5).forEach(function (i) { out.push(has(names, i) ? [names.filter(function (x) { return x !== i; }), 'Steps: there is one more.'] : [names.concat(i).sort(), 'Steps: one of these has the right key.']); });
        return out.filter(function (w) { var key = w[0].join(); if (!w[0].length || has(seen, key)) return false; seen.push(key); return true; });
      }
      return {
        spec: { a: T.a, b: T.b, steps: steps.map(function (s) { return [s.job, s.text, s.key]; }), closes: at + 1 },
        stem: [
          P(T.say + ' Nobody else may read the note or the answer, and each of the two wants to be sure who wrote it. The ' + T.a + ' has a public key and a private key, and so has the ' + T.b + '. ' + (both ? 'Here are four steps of their plan.' : 'This is their plan for the ' + S.text + '.')),
          TABLE(['step', 'who does what', 'with which key'], steps.map(function (s, i) { return [String(i + 1), 'The ' + s.who + ' ' + { sign: 'signs the ', encrypt: 'encrypts the ', decrypt: 'decrypts the ', check: 'checks the signature of the ' }[s.job] + s.text + '.', s.key]; }))
        ],
        parts: [
          part('Somebody has mixed up the keys. In which steps is the key wrong? Type their numbers.', [[setOf('the steps', names, wrongSets())]]),
          part('Which key does each step need? Choose it for all four, also where the plan is right.', [[0, 1], [2, 3]].map(function (two) {
            return two.map(function (i) { return pick('step ' + (i + 1), keys, steps[i].right, keys.map(function (k) { return [k, 'Step ' + (i + 1) + ': ' + hint(steps[i], i, k)]; })); });
          }), { why: 'You encrypt with the public key of the reader, and the reader decrypts with the private key of the same pair. You sign with your own private key, and everybody can check it with your public key.' }),
          part('Nobody corrects the plan. The ' + S.x + ' does step ' + (at + 1) + ' as it stands in the table. Who can read the ' + S.text + ' then?', [[
            pick('who can read it', options, reads, [
              [options[2], 'Who can read it: everybody may have the key that closed it. Does the same key open it?'],
              ['only the ' + S.y, 'Who can read it: which key was used in step ' + (at + 1) + '? Which key undoes it, and who has that one?'],
              ['only the ' + S.x, 'Who can read it: which key was used in step ' + (at + 1) + '? Which key undoes it, and who has that one?']
            ])
          ]], { why: !has(bad, at) ? 'Step ' + (at + 1) + ' has the right key. Only the private key of the ' + S.y + ' opens the ' + S.text + ', and nobody else has it.'
            : state === 1 ? 'What the public key of the ' + S.x + ' closes, only the private key of the ' + S.x + ' opens. The ' + S.y + ' cannot read the ' + S.text + '.'
              : 'What the private key of the ' + S.x + ' closes, the public key of the ' + S.x + ' opens, and everybody may have that one. So the ' + S.text + ' is not secret at all.' })
        ]
      };
    }
  });

  // ---------- question 5: a film is long, and a session key is short ----------
  var STEPS = [
    'The studio makes a session key and encrypts the film with it.',
    'The studio encrypts the session key with the public key of the cinema.',
    'The cinema decrypts the session key with its private key.',
    'The cinema decrypts the film with the session key.'
  ];
  var NOT = [   // a step that does not belong to Way 2, and a hint for somebody who takes it
    ['The cinema sends its private key to the studio.', 'a private key never leaves its owner. Which step does that?'],
    ['The studio sends the session key without encrypting it.', 'who could open the film if the session key travelled open?'],
    ['The cinema decrypts the film with its private key.', 'with which key was the film encrypted?'],
    ['The cinema makes another session key.', 'who makes the session key in Way 2?']
  ];
  var ASK = [   // [the question, the right answer, and the wrong ones with their hints]
    ['Why does the studio not encrypt the whole film with the public key?', 'It would take much longer.', [
      ['A public key must not be used for films.', 'Look at the two times for one part.'], ['Everybody could open the film then.', 'Which key opens what a public key has closed? Who has it?'], ['The cinema could not open it.', 'Which key opens what a public key has closed? Who has it?']]],
    ['Why does the session key not travel open, without being encrypted?', 'A stranger could read it and open the film.', [
      ['The key would take longer on its way then.', 'Is there more to send when nothing is encrypted?'], ['The cinema could not open the film with it.', 'Which key closed the film? Is it still the same one?'], ['The key would no longer fit the film.', 'Does a key change when somebody reads it?']]],
    ['A stranger copies all that the studio sends to the cinema. What can the stranger see of the film?', 'nothing, without the private key of the cinema', [
      ['all of it, with the public key of the cinema', 'Does a public key open what it has closed?'], ['the first part, because it is the key', 'With what is the session key itself closed?'], ['all of it, because the session key is among the copies', 'With what is the session key itself closed?']]],
    ['The studio also sends each cinema a short code, as long as one part, that opens the door of its film room. Which way is faster for the code alone?', 'Way 1, because one part is all there is', [
      ['Way 2, because one secret key is faster', 'Which two things would have to be encrypted in Way 2?'], ['Way 2, because a code is a secret', 'Is a code less secret in Way 1? Work out both times for one part.'], ['both take the same time', 'Work out both times for one part.']]]
  ];
  kind('A2.4.4', {
    id: 'long', q: 5, land: 2, form: 'Zhng it', tag: 'a long message', keeps: 'one writer, and readers it has never met', list: range(0, 60),
    make: function (r, item) {
      var n = r.int(3, 24) * 5, slow = r.pick([20, 24, 30, 32, 36, 40, 45, 48, 50, 60]), fast = r.int(1, 4), places = r.int(3, 15);
      var one = n * slow, both = n * fast + slow, many = n * fast + places * slow, odd = NOT[(item + Math.floor(item / 4)) % 4], ask = ASK[item % 4];
      var deck = r.shuffle(STEPS.concat(odd[0])), letter = function (t) { return 'ABCDE'.charAt(deck.indexOf(t)); }, right = STEPS.map(letter), x = letter(odd[0]);
      function take(i) { return right.map(function (l, k) { return k === i ? x : l; }); }
      function swap(i) { var out = right.slice(), t = out[i]; out[i] = out[i + 1]; out[i + 1] = t; return out; }
      return {
        spec: { parts: n, slow: slow, fast: fast, cinemas: places, deck: deck, ask: item % 4 },
        stem: [
          P('A film studio sends a new film to cinemas over the internet. Nobody may see it on its way, so it is encrypted. The film has **' + n + ' parts**. Say that it takes **' + slow + ' seconds** to encrypt one part with a public key, and **' + (fast === 1 ? '1 second' : fast + ' seconds') + '** with a secret key that closes and opens.'),
          P('**Way 1:** the whole film is encrypted with the public key of the cinema. **Way 2:** the studio makes a secret key for this film, the session key, and encrypts the film with it. The session key is as long as one part. It is encrypted with the public key of the cinema and goes along with the film.'),
          TABLE(['letter', 'step'], deck.map(function (t, i) { return ['ABCDE'.charAt(i), t]; }), 'Four steps of Way 2, mixed up, and one step that does not belong to it')
        ],
        parts: [
          part('The film goes to one cinema. How many seconds does the studio need to encrypt everything?', [
            [num('Way 1', one, [
              [n * fast, 'Way 1: that is the time with the secret key. Which key does Way 1 use?'], [n + slow, 'Way 1: every part takes this time. How many parts are there?'],
              [(n + 1) * slow, 'Way 1: is there a session key in Way 1?'], [slow, 'Way 1: that is one part. How many parts are there?']], { u: 'seconds' })],
            [num('Way 2', both, [
              [n * fast, 'Way 2: that is the film alone. What else is encrypted?'], [(n + 1) * fast, 'Way 2: with which key is the session key itself encrypted?'], [slow, 'Way 2: that is the session key alone. And the film?'],
              [n * (fast + slow), 'Way 2: how many parts are encrypted with the public key?'], [fast + slow, 'Way 2: how many parts does the film have?'], [one, 'Way 2: which key closes the film in Way 2?']], { u: 'seconds' })]
          ], { why: 'Way 1: ' + n + ' × ' + slow + ' = ' + nf(one) + '. Way 2: ' + n + ' × ' + fast + ' = ' + nf(n * fast) + ' for the film, and ' + slow + ' more for the session key.' }),
          part('The same film goes to **' + places + ' cinemas**. Each has a pair of keys of its own. The studio works in Way 2, and one session key is enough for the film. How many seconds does it need to encrypt everything?', [[
            num('Way 2, ' + places + ' cinemas', many, [
              [places * both, 'Does the film have to be encrypted again for each cinema?'], [both, 'How does each of the other cinemas get the session key?'], [n * fast, 'How does each cinema get the session key?'],
              [places * slow, 'Those are the session keys. And the film?'], [(n + places) * fast, 'With which key is the session key encrypted for each cinema?'], [places * one, 'Which key closes the film in Way 2?'], [places * n * fast + slow, 'What has to be done for each cinema: the film, or the session key?']], { u: 'seconds' })
          ]], { why: 'The film is encrypted once: ' + n + ' × ' + fast + ' = ' + nf(n * fast) + '. The session key is encrypted once for each cinema: ' + places + ' × ' + slow + ' = ' + nf(places * slow) + '. Digital cinemas really get their films in this way.' }),
          part('Look at the table. Four of the five steps belong to Way 2, for one cinema. Type their letters in the right order.', [[
            seq('four letters', right, [
              [swap(2), 'Four letters: what does the cinema need before it can open the film?'], [swap(1), 'Four letters: what does the studio have to do before the cinema can open anything?'], [swap(0), 'Four letters: the session key has to be there before it can be encrypted.'],
              [right.slice().reverse(), 'Four letters: who begins, the studio or the cinema?']
            ].concat(range(0, 4).map(function (i) { return [take(i), 'Four letters: ' + odd[1]]; })))
          ]]),
          part(ask[0], [[pick('the answer', r.shuffle([ask[1]].concat(ask[2].map(function (w) { return w[0]; }))), ask[1], ask[2])]])
        ]
      };
    }
  });

  // ---------- question 6: a signature, and back from it to the one who signed ----------
  var VETS = ['the vet at the harbour', 'the vet at the station', 'the vet at the market'];
  var TELLS = [   // what a signature does: [the question, the right answer, the wrong ones with their hints]
    ['A buyer checks a paper, and the signature fits. What does the buyer know now?', 'The vet signed this age.', [
      ['The puppy is healthy.', 'Which number was signed? Does it say anything else?'], ['The seller is honest.', 'Who signed the paper, the vet or the seller?'], ['Nobody else can read the age.', 'Can a stranger read the number on the paper?']]],
    ['Who can read the age on a signed paper?', 'everybody, because a signature hides nothing', [
      ['only somebody who has the private number', 'Does the age stand on the paper as it is, or closed?'], ['only somebody who has the public number', 'For what do you need the public number: to read the age, or to check it?'], ['only the vet who signed it', 'Does the age stand on the paper as it is, or closed?']]],
    ['A seller copies a real signature from one paper to another paper with another age. What does a buyer find?', 'The signature does not fit the other age.', [
      ['It fits, because a vet made it.', 'From which age did the vet work out this signature?'], ['It fits, if the seller knows the public number.', 'What can you do with a public number: sign, or check?'], ['Nobody can find out.', 'What does a buyer get from the signature times the public number?']]],
    ['What does a buyer need to check a signature?', 'the public number of the vet', [
      ['the private number of the vet', 'Everybody who has the private number could sign. Who should have it?'], ['both numbers of the vet', 'Everybody who has the private number could sign. Who should have it?'], ['a private number of their own', 'Look at the rule once more: signature times which number?']]]
  ];
  // One or two of the three papers fit, 30 times each. The fourth paper comes from each of the three vets 15 times, and from none of them 15 times
  kind('A2.4.4', {
    id: 'stamp', q: 6, land: 2, form: 'Gostan', tag: 'backwards', keeps: 'a public and a private number', list: range(0, 60),
    make: function (r, item) {
      var q = until(function () {
        var open = r.sample(SMALL, 3), own = open.map(partner), home = r.int(0, 2), ok = 1 + (item + Math.floor(item / 4)) % 2, fits = r.sample([0, 1, 2], ok);
        if (open.some(function (k) { return has(own, k); })) return null;   // three different pairs
        var signed = r.sample(range(4, 15), 3), ages = signed.map(function (a, i) { return has(fits, i) ? a : a + r.int(2, 6); });
        if (ages.some(function (a, i) { return ages.indexOf(a) !== i; })) return null;
        var marks = signed.map(function (a) { return a * own[home] % M; }), by = item % 4, age = r.int(5, 18), mark;
        if (by < 3) mark = age * own[by] % M; else { mark = r.int(1, 30); if (open.some(function (k) { return mark * k % M === age; })) return null; }
        var signer = (home + 1 + r.int(0, 1)) % 3, mine = r.int(5, 18), sign = mine * own[signer] % M;
        if (has(ages, age) || has(ages, mine) || mine === age || marks.some(function (m, i) { return m === ages[i]; }) || sign === mine || mark === age || mine * own[signer] < M) return null;
        return { open: open, own: own, home: home, ages: ages, marks: marks, signed: signed, by: by, age: age, mark: mark, signer: signer, mine: mine, sign: sign };
      });
      var pub = q.open[q.home], fits = range(0, 3).filter(function (i) { return q.signed[i] === q.ages[i]; }), names = fits.map(function (i) { return 'ABC'.charAt(i); }), bad = range(0, 3).filter(function (i) { return !has(fits, i); })[0];
      var who = VETS.concat('none of the three'), ask = TELLS[(item + Math.floor(item / 4)) % 4], pub2 = q.open[q.signer], own2 = q.own[q.signer], sets = [['A'], ['B'], ['C'], ['A', 'B'], ['A', 'C'], ['B', 'C'], ['A', 'B', 'C']];
      return {
        spec: { open: q.open, home: q.home, papers: q.ages.map(function (a, i) { return [a, q.marks[i]]; }), fourth: [q.age, q.mark], signer: q.signer, own: own2, age: q.mine, ask: TELLS.indexOf(ask) },
        stem: [
          P('With a puppy comes a paper that says how many weeks old it is. A vet signs this number. **To sign:** multiply the age by the private number of the vet, divide by 31 and keep only the remainder. That is the signature. **To check:** multiply the signature by the public number, divide by 31 and keep only the remainder. It must be the age again.'),
          TABLE(['who signs', 'public number'], VETS.map(function (v, i) { return [v, String(q.open[i])]; })),
          TABLE(['paper', 'age in weeks', 'signature'], q.ages.map(function (a, i) { return ['ABC'.charAt(i), String(a), String(q.marks[i])]; }), 'Three papers that come from ' + VETS[q.home]),
          MULTIPLES
        ],
        parts: [
          part('On which of the papers A, B and C does the signature fit the age? Type their letters.', [[
            setOf('papers that fit', names, sets.filter(function (s) { return s.join() !== names.join(); }).map(function (s) {
              return [s, s.length > names.length && names.every(function (n) { return has(s, n); }) ? 'For each paper, work out the signature times ' + pub + '. Is the remainder the age on the paper?' : 'Check each paper again: signature times ' + pub + ', and then the remainder.'];
            }))
          ]], { show: [TABLE(['paper', 'signature times ' + pub, 'remainder', 'age on the paper'], q.ages.map(function (a, i) { return ['ABC'.charAt(i), String(q.marks[i] * pub), String(q.signed[i]), String(a)]; }))] }),
          part('Take the first paper that does not fit. Its signature is real, but somebody has changed the age. How many weeks did the vet write?', [[
            num('the age that was signed', q.signed[bad], [
              [q.ages[bad], 'That is the new age. Somebody has written it there.'], [q.marks[bad], 'That is the signature. What do you get when you check it?'], [q.marks[bad] * pub, 'That is the product. What is left when you divide by 31?'],
              [q.ages[bad] * pub % M, 'Work with the signature, and not with the age on the paper.']], { u: 'weeks' })
          ]], { why: 'Paper ' + 'ABC'.charAt(bad) + ': ' + q.marks[bad] + ' × ' + pub + ' = ' + q.marks[bad] * pub + ', and the remainder is ' + q.signed[bad] + '.' }),
          part('A fourth paper does not say which vet signed it. The age is **' + q.age + ' weeks**, and the signature is **' + q.mark + '**. Whose signature is it?', [[
            pick('signed by', who, who[q.by], who.map(function (w, i) { return [w, i < 3 ? 'Work out ' + q.mark + ' times ' + q.open[i] + ', and then the remainder. Is it ' + q.age + '?' : 'Try the public number of each vet. One of them gives ' + q.age + '.']; }))
          ]], { show: [TABLE(['who signs', q.mark + ' times the public number', 'remainder'], VETS.map(function (v, i) { return [v, String(q.mark * q.open[i]), String(q.mark * q.open[i] % M)]; }))] }),
          part('Now you are **' + VETS[q.signer] + '**, and your private number is **' + own2 + '**. You sign a paper for a puppy of **' + q.mine + ' weeks**. What is the signature?', [[
            num('your signature', q.sign, [
              [q.mine * pub2 % M, 'This is times ' + pub2 + ', and everybody knows that number. Could everybody sign then?'], [q.mine * own2, 'That is the product. What is left when you divide by 31?'], [(q.mine + own2) % M, 'Here the numbers are added. The rule multiplies.'],
              [q.mine + own2, 'Here the numbers are added. The rule multiplies.'], [Math.floor(q.mine * own2 / M), 'That is how often 31 goes into the product. What is left over?'], [own2, 'That is your private number. Nobody else may see it.'], [q.mine, 'That is the age. What does the rule do with it?']])
          ]], { why: q.mine + ' × ' + own2 + ' = ' + q.mine * own2 + ', and the remainder is ' + q.sign + '. The check: ' + q.sign + ' × ' + pub2 + ' = ' + q.sign * pub2 + ', and the remainder is ' + q.mine + ' again.' }),
          part(ask[0], [[pick('the answer', r.shuffle([ask[1]].concat(ask[2].map(function (w) { return w[0]; }))), ask[1], ask[2])]])
        ]
      };
    }
  });

  // ---------- question 8: five certificates and a day ----------
  var DAY = 86400000, MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function day(y, m, d) { return Math.round(Date.UTC(y, m - 1, d) / DAY); }   // days as whole numbers
  function date(n) { var t = new Date(n * DAY); return t.getUTCDate() + ' ' + MONTHS[t.getUTCMonth()] + ' ' + t.getUTCFullYear(); }
  function iso(n) { return new Date(n * DAY).toISOString().slice(0, 10); }
  function longest(start) { return start >= day(2029, 3, 15) ? 47 : start >= day(2027, 3, 15) ? 100 : start >= day(2026, 3, 15) ? 200 : 398; }   // the most days a certificate may have
  var SHOPS = ['kites', 'tents', 'honey', 'drums', 'hats', 'lamps', 'masks', 'mugs', 'rugs', 'seeds', 'socks', 'tiles', 'wool', 'dolls', 'soap', 'yarn', 'chess', 'tea', 'bells', 'boots', 'beads', 'combs', 'fans', 'jam', 'kilts', 'maps', 'pens', 'ropes', 'sleds', 'vases', 'wigs', 'hooks', 'rings', 'corks', 'herbs', 'ink'];
  var TRUST = 'a trusted authority', STRANGE = 'an authority that the browser does not know', ITSELF = 'the shop itself';
  var SAYS = ['goes on', 'warns: the name', 'warns: the dates', 'warns: the signer', 'warns: called back'];
  // Two of the five open without a warning in 30 questions, and three in 30. The other shops have one fault each, never two of the same kind.
  // In 15 questions today is the last day of a good certificate, and in 15 others the first day of one
  kind('A2.4.4', {
    id: 'cert', q: 8, land: 3, form: 'Why like that?', tag: 'one line of the certificate', keeps: 'one browser, one day', list: range(0, 60),
    make: function (r, item) {
      var fine = 2 + item % 2, edge = (item + Math.floor(item / 4)) % 4, q = until(function () {
        var today = day(2027, 1, 20) + r.int(0, 690), faults = r.shuffle([1, 2, 3, 4]).slice(0, 5 - fine), kinds = r.shuffle(faults.concat(range(0, fine).map(function () { return 0; }))), names = r.sample(SHOPS, 5);
        var rows = kinds.map(function (k, i) {
          var at = k === 0 && kinds.indexOf(0) === i ? edge : 3;   // 0: it ends today, 1: it begins today
          var start, life, end, late = k === 2 && r.bool(0.6), name = names[i], address = name + '.example', on = address, signer = TRUST, called = null;
          life = r.pick([60, 90, 90, 100, 180, 200]);
          if (k === 2) start = late ? today - life - r.int(0, 25) : today + r.int(1, 12); else start = at === 0 ? today - life + 1 : at === 1 ? today : today - r.int(k === 4 ? 12 : 1, life - 2);
          end = start + life - 1;
          if (life > longest(start)) return null;
          if (k === 1) on = r.pick(['www.', 'mail.', 'my-', 'the-']) + name + '.example';
          if (k === 3) signer = r.bool() ? ITSELF : STRANGE;
          if (k === 4) called = today - r.int(0, 9);
          return { address: address, name: on, start: start, end: end, signer: signer, called: called, kind: k };
        });
        if (rows.some(function (x) { return !x; })) return null;
        function opens(x, t) { return x.address === x.name && x.signer === TRUST && x.start <= t && t <= x.end && !(x.called !== null && x.called <= t); }
        var now = range(0, 5).filter(function (i) { return opens(rows[i], today); }), then = today + (r.bool() ? -1 : 1) * r.int(10, 70), other = range(0, 5).filter(function (i) { return opens(rows[i], then); });
        var ends = now.map(function (i) { return rows[i].end; }), next = Math.min.apply(null, ends);
        if (now.length !== fine || !other.length || other.join() === now.join() || ends.filter(function (e) { return e === next; }).length !== 1) return null;
        if (new Set(rows.map(function (x) { return x.end; })).size < 5) return null;
        return { today: today, rows: rows, now: now, then: then, other: other, next: now[ends.indexOf(next)], end: next };
      });
      var called = q.rows.filter(function (x) { return x.called !== null; })[0], first = q.end + 1, days = [first];
      [q.end].concat(r.shuffle(q.rows.filter(function (x) { return x.end !== q.end && x.end > q.today; }).map(function (x) { return x.end + 1; })), [q.end + 31, q.end + 8]).forEach(function (d) { if (days.length < 4 && !has(days, d)) days.push(d); });
      days.sort(function (a, b) { return a - b; });
      function verdict(x, i) {
        var at = 'Shop ' + (i + 1) + ': ';
        return pick('shop ' + (i + 1), SAYS, SAYS[x.kind], [
          [SAYS[0], at + 'something is wrong. Check the name, the two days, the signer and the line below the tables.'], [SAYS[1], at + 'compare the address with the name in the certificate, letter by letter.'],
          [SAYS[2], at + 'is today before the first day, or after the last day?'], [SAYS[3], at + 'who has signed it?'], [SAYS[4], at + 'which certificate was called back, and when?']]);
      }
      function what(x, t) {   // what the browser does with a shop on a day, in words
        var out = [x.address !== x.name ? 'the name' : '', x.start > t ? 'the dates, not valid yet' : x.end < t ? 'the dates, no longer valid' : '', x.signer !== TRUST ? 'the signer' : '', x.called !== null && x.called <= t ? 'called back' : ''].filter(Boolean);
        return out.length ? 'warns: ' + and(out) : 'goes on';
      }
      var tag = q.rows.map(function (x, i) { return i + 1; }), nowSet = q.now.map(function (i) { return i + 1; }), thenSet = q.other.map(function (i) { return i + 1; });
      var clean = tag.filter(function (n) { var x = q.rows[n - 1]; return x.start <= q.then && q.then <= x.end; });   // those that look only at the dates
      return {
        spec: { today: iso(q.today), then: iso(q.then), shops: q.rows.map(function (x) { return [x.address, x.name, iso(x.start), iso(x.end), x.signer, x.called === null ? null : iso(x.called)]; }), days: days.map(iso) },
        stem: [
          P('Today is **' + date(q.today) + '**. Somebody opens five small shops in a browser, one after the other. The tables show the address of each shop and what its certificate says. A certificate holds from its first day to its last day, and both of these days count.'),
          TABLE(['shop', 'address', 'name in the certificate'], q.rows.map(function (x, i) { return [String(i + 1), x.address, x.name]; })),
          TABLE(['shop', 'first day', 'last day', 'signed by'], q.rows.map(function (x, i) { return [String(i + 1), date(x.start), date(x.end), x.signer]; })),
          P(called ? 'On ' + date(called.called) + ', the authority called back the certificate of shop ' + (q.rows.indexOf(called) + 1) + '.' : 'No certificate has been called back.')
        ],
        parts: [
          part('What does the browser do today? If it warns, choose the reason.', [[0, 1], [2, 3], [4]].map(function (two) { return two.map(function (i) { return verdict(q.rows[i], i); }); }), {
            why: 'The browser goes on only if everything is right: the name, the dates and the signer, and nobody has called the certificate back.'
          }),
          part('Now take **' + date(q.then) + '**, with the same five certificates. Which shops open without a warning on that day? Type their numbers.', [[
            setOf('the shops', thenSet, [
              [nowSet, 'What is different on ' + date(q.then) + '? Look at the first days, the last days and the line below the tables.'], [clean, 'You have looked at the dates. What else does a browser check?'],
              [tag, 'Check each shop again: the name, the two days, the signer and the line below the tables.']
            ].concat(tag.map(function (n) { return has(thenSet, n) ? [thenSet.filter(function (x) { return x !== n; }), 'There is one more.'] : [thenSet.concat(n).sort(), 'One of these brings a warning on that day.']; })).filter(function (w) { return w[0].length; }))
          ]], { show: [TABLE(['shop', 'on ' + date(q.then)], q.rows.map(function (x, i) { return [String(i + 1), what(x, q.then)]; }))] }),
          part('Go back to today, and look at the shops that open without a warning. Nobody does anything for them from now on. Which of them is the first to bring a warning, and on which day?', [[
            num('shop', q.next + 1, tag.map(function (n) { return [n, has(nowSet, n) ? 'Shop: does the certificate of shop ' + n + ' end first?' : 'Shop: does shop ' + n + ' open without a warning today?']; })),
            pick('the day', days.map(date), date(first), days.map(function (d) { return [date(d), d === q.end ? 'The day: does the last day still count?' : 'The day: what is the last day of this certificate, and what comes after it?']; }))
          ]], { why: 'The last day is ' + date(q.end) + ', and it still counts. The next day is ' + date(first) + '.' })
        ]
      };
    }
  });

  // ---------- question 10: how much lies open when one key gets out ----------
  var KEEPS = [
    { one: 'list', all: 'lists', who: 'the maker of safes', say: 'Every evening a maker of safes encrypts a list of the safes that were sold that day, and to whom. The list goes into an online backup.' },
    { one: 'page', all: 'pages', who: 'the ghostwriter', say: 'A ghostwriter works on the life story of a famous person. Every evening the page of that day is encrypted and goes into an online backup.' },
    { one: 'list', all: 'lists', who: 'the park', say: 'Every evening a wildlife park encrypts a list of the places where its rhinos were seen. The list goes into an online backup.' }
  ];
  // In 20 questions the days go into the lives of the keys without a rest. In 20 the key that gets out is the last one, with fewer days, and in 20 the key that is lost
  kind('A2.4.4', {
    id: 'life', q: 10, land: 3, form: 'Like that also can?', tag: 'how long one key lives', keeps: 'an encrypted text for every day', list: range(0, 60),
    make: function (r, item) {
      var S = KEEPS[item % 3], sort = (item + Math.floor(item / 3)) % 3, q = until(function () {
        var k = r.pick([5, 6, 7, 8, 9, 10, 12, 14, 15, 20, 30]), n = r.int(30, 120), rest = n % k, last = Math.ceil(n / k);
        if ((sort === 0) !== (rest === 0) || last < 3 || n === 60 || rest === 1) return null;
        var d = sort === 1 ? r.int((last - 1) * k + 1, n) : r.int(1, (last - 1) * k), e = sort === 2 ? r.int((last - 1) * k + 1, n) : r.int(1, (last - 1) * k);
        if (Math.ceil(d / k) === Math.ceil(e / k) || (sort === 0 && d % k === 0) || d === 1 || e === 1) return null;
        return { n: n, k: k, d: d, e: e };
      });
      var n = q.n, k = q.k, d = q.d, e = q.e, g = Math.ceil(d / k), first = (g - 1) * k + 1, last = Math.min(g * k, n), keys = Math.ceil(n / k), h = Math.ceil(e / k), from = (h - 1) * k + 1, to = Math.min(h * k, n), lost = to - from + 1;
      return {
        spec: { days: n, every: k, out: d, lost: e },
        stem: [P(S.say + ' The key that closes a ' + S.one + ' also opens it. After **' + n + ' days**, ' + n + ' ' + S.all + ' lie in the backup, and then one key gets out. A stranger has it now, and has also copied the whole backup.')],
        parts: [
          part('How many ' + S.all + ' can the stranger read?', [[
            num('one key for all days', n, [[1, 'One key for all days: how many ' + S.all + ' does this key open?'], [n - 1, 'One key for all days: is there a day with another key?']]),
            num('a new key every day', 1, [[n, 'A new key every day: how many ' + S.all + ' does one key open then?'], [0, 'A new key every day: the key of one day is out. What does it open?'], [n - 1, 'A new key every day: how many ' + S.all + ' does one key open then?']])
          ]]),
          part('Now there is a new key **every ' + k + ' days**: the first one for days 1 to ' + k + ', the second one from day ' + (k + 1) + ' on, and so on. The key of day **' + d + '** gets out. Which days can the stranger read, and how many keys are there for all ' + n + ' days?', [
            [num('from day', first, [
              [d, 'From day: since when has this key been in use?'], [1, 'From day: does the same key open day 1?'], [first - 1, 'From day: this day still has the key before.'], [first + 1, 'From day: is there one more day before this one with the same key?'], [d >= k ? d - k + 1 : null, 'From day: on which day did this key begin? Count from day 1 in steps of ' + k + '.']]),
            num('to day', last, [
              [d, 'To day: how long does this key stay in use?'], [n, 'To day: does the same key open day ' + n + '?'], [last + 1, last === n ? 'To day: how many days are there?' : 'To day: this day has the next key.'], [last - 1, 'To day: is there one more day with the same key?'], [g * k, 'To day: how many days are there?'], [d + k - 1, 'To day: on which day did this key begin? Count from day 1 in steps of ' + k + '.']])],
            [num('keys in all', keys, [[Math.floor(n / k), 'Keys: which key closes day ' + n + '?'], [k, 'Keys: that is how many days one key lives.'], [n, 'Keys: that would be a new key every day.'], [keys + 1, 'Keys: the first key closes days 1 to ' + k + '. Count on from there.']])]
          ], { why: 'Key ' + g + ' closes days ' + first + ' to ' + last + '. ' + (n % k ? n + ' ÷ ' + k + ' is ' + Math.floor(n / k) + ', and ' + n % k + ' days are left over. They need a key too.' : n + ' ÷ ' + k + ' = ' + keys + '.') }),
          part('The keys still change every ' + k + ' days. This time no key gets out, but ' + S.who + ' loses the only copy of the key of day **' + e + '**. How many ' + S.all + ' can nobody read any more?', [[
            num(S.all + ' that are lost', lost, [
              [1, 'For how many days was this key in use?'], [lost === k ? null : k, 'Does this key close as many days as the others?'], [n, 'Which ' + S.all + ' did this key close?'], [n - lost, 'Those can still be read. How many cannot?'], [0, 'What opens a ' + S.one + ' when its key is gone?'], [lost - 1, 'Count the first day and the last day too.'], [lost + 1, 'Count the days of this key once more.']])
          ]], { why: 'The key of day ' + e + ' closes days ' + from + ' to ' + to + ': ' + lost + ' days' + (lost === k ? '' : ', because day ' + n + ' is the last one so far') + '. Without the key, a ' + S.one + ' stays closed for its owner too.' }),
          part('Another day somebody copies the whole backup, and has nothing else. How many ' + S.all + ' can they read?', [[
            num('all keys lie in the backup too', n, [[k, 'Keys in the backup: how many keys are among the copies?'], [1, 'Keys in the backup: how many keys are among the copies?'], [0, 'Keys in the backup: what does somebody need to open a ' + S.one + '?'], [keys, 'Keys in the backup: that is the number of keys. How many ' + S.all + ' do they open?']]),
            num('the keys lie in another place', 0, [[n, 'Keys in another place: what does somebody need to open a ' + S.one + '?'], [k, 'Keys in another place: what does somebody need to open a ' + S.one + '?'], [1, 'Keys in another place: what does somebody need to open a ' + S.one + '?']])
          ]], { why: 'A key beside the ' + S.all + ' is like a key that hangs beside the door.' })
        ]
      };
    }
  });
});
