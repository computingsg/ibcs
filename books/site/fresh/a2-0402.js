/* The fresh questions of unit A2.4.2, vulnerabilities and attacks. Only the page of this unit loads this script: see "Fresh questions" in site/README.md.
   This unit prints no code. tools/fresh/a2_0402.py answers each question again: with code/spoilers.py, the model of the unit's pages, where it can,
   and else by playing what the question tells. An attack is told by what people see, what goes wrong and who is hurt. No question shows how one is made. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, seq = K.seq, P = K.P, TABLE = K.TABLE, nf = K.nf, many = K.many, range = K.range;
  K.listings('A2.4.2', {}, {});
  function until(f) { var tries = 0, x; do { x = f(); tries += 1; if (tries > 60000) throw new Error('no question after 60,000 tries'); } while (!x); return x; }
  function setOf(l, a, wrong) { var f = seq(l, a.length ? a : ['none'], wrong); f.set = true; return f; }   // a list whose order does not count, or the word none
  function and(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function has(a, x) { return a.indexOf(x) >= 0; }
  function cap(x) { return x.charAt(0).toUpperCase() + x.slice(1); }
  function sum(a) { return a.reduce(function (s, x) { return s + x; }, 0); }
  function fill(t, o) { return t.replace(/\{(\w+)\}/g, function (m, k) { if (!(k in o)) throw new Error('nothing for {' + k + '}'); return o[k]; }); }
  function place(k, item) { return k.order.indexOf(item); }   // which of the 60 it is for a learner: the kit mixes the list of a kind, and settings are dealt out along this order
  function times(k) { return k === 2 ? 'twice' : k + ' times'; }
  function tidy(wrong) { return wrong.filter(function (t) { return t && t[0] >= 0 && Math.abs(t[0] * 10 - Math.round(t[0] * 10)) < 1e-9; }); }   // wrong numbers that somebody would type: none below 0, and at most one decimal
  function whole(l, a, wrong, more) { return num(l, a, tidy(wrong), more); }
  var L = ['A', 'B', 'C', 'D', 'E'];

  // ---------- question 1: useless ones among the real ones, and where they come from ----------
  // x: the numbers of a small place, or a hundred times as many. good, bad: the two sorts of things that come in. from: one sender, several. taken: what the place does with them
  var PLACES = [
    { x: 1, open: 'A telephone line for hurt wild animals can take **{R} calls a day**. On Monday, **{N} people** call about an animal, and **{E} silent calls** come in: nobody speaks.', on: 'on Monday', then: 'On Tuesday', take: 'take', who: 'the line', things: 'calls', good: 'calls about an animal', bad: 'silent calls', from: ['number', 'numbers'], taken: 'taken' },
    { x: 100, open: 'The ticket page of a ferry line can answer **{R} requests a minute**. At 9:00, **{N} requests** come from people who want a ticket, and **{E} useless ones** ask for the same large picture, again and again.', on: 'at 9:00', then: 'At 9:05', take: 'answer', who: 'the page', things: 'requests', good: 'requests for a ticket', bad: 'useless requests', from: ['address', 'addresses'], taken: 'answered' },
    { x: 1, open: 'A firm that hires out tents can read **{R} mails a day**. On Monday, **{N} mails** come from people who want a tent, and **{E} useless ones** hold nothing but rows of letters.', on: 'on Monday', then: 'On Tuesday', take: 'read', who: 'the firm', things: 'mails', good: 'mails about a tent', bad: 'useless mails', from: ['sender', 'senders'], taken: 'read' },
    { x: 100, open: 'A page that warns farmers of hail can answer **{R} requests a minute**. At 14:10 a storm comes up. **{N} requests** come from farmers, and **{E} useless ones** ask for words that are on no page.', on: 'at 14:10', then: 'At 14:15', take: 'answer', who: 'the page', things: 'requests', good: 'requests of farmers', bad: 'useless requests', from: ['address', 'addresses'], taken: 'answered' },
    { x: 1, open: 'A van that sells ice cream can fill **{R} orders a day**. On Saturday, **{N} real orders** come in, and **{E} false ones**, for streets where nobody waits.', on: 'on Saturday', then: 'On Sunday', take: 'fill', who: 'the van', things: 'orders', good: 'real orders', bad: 'false orders', from: ['number', 'numbers'], taken: 'filled' },
    { x: 100, open: 'The page with the results of a dog show can answer **{R} requests a minute**. At 16:00, **{N} requests** come from people who want to know who has won, and **{E} useless ones** ask for the same film, again and again.', on: 'at 16:00', then: 'At 16:05', take: 'answer', who: 'the page', things: 'requests', good: 'requests for the results', bad: 'useless requests', from: ['address', 'addresses'], taken: 'answered' },
    { x: 1, open: 'A telephone line for drivers whose car has broken down can take **{R} calls an hour**. From 8 to 9, **{N} drivers** call, and **{E} silent calls** come in: nobody speaks.', on: 'from 8 to 9', then: 'From 9 to 10', take: 'take', who: 'the line', things: 'calls', good: 'calls of drivers', bad: 'silent calls', from: ['number', 'numbers'], taken: 'taken' },
    { x: 100, open: 'A page tells hang gliders how strong the wind is on their hill, and it can answer **{R} requests a minute**. At 10:20, **{N} requests** come from people who want to fly, and **{E} useless ones** ask for the same map, again and again.', on: 'at 10:20', then: 'At 10:25', take: 'answer', who: 'the page', things: 'requests', good: 'requests for the wind', bad: 'useless requests', from: ['address', 'addresses'], taken: 'answered' },
    { x: 1, open: 'A shop that hires out ball gowns can answer **{R} chats a day**. On Monday, **{N} people** ask for a gown in the chat, and in **{E} empty chats** nobody writes a word.', on: 'on Monday', then: 'On Tuesday', take: 'answer', who: 'the shop', things: 'chats', good: 'chats about a gown', bad: 'empty chats', from: ['address', 'addresses'], taken: 'answered' },
    { x: 100, open: 'A school for tap dance shows its lessons as films. Its server can answer **{R} requests a minute**. At 18:00, **{N} requests** come from people who want to dance, and **{E} useless ones** ask for a film that does not exist.', on: 'at 18:00', then: 'At 18:05', take: 'answer', who: 'the server', things: 'requests', good: 'requests for a lesson', bad: 'useless requests', from: ['address', 'addresses'], taken: 'answered' }
  ];
  var PARTS = [['all of them', 1, 1], ['three quarters', 3, 4], ['two thirds', 2, 3], ['half', 1, 2], ['a third', 1, 3], ['a quarter', 1, 4], ['a fifth', 1, 5], ['a sixth', 1, 6]];
  var DEAL = [0, 3, 1, 5, 4, 2, 6, 3, 7, 4];   // of ten questions in a row, one each has the part 1, 3/4, 2/3, 1/4, 1/5 and 1/6, and two each have 1/2 and 1/3
  var FROM = [1, 3, 2, 0, 2, 1, 3, 1, 0, 3, 2, 2, 1, 0, 3];   // 0: one sender (12 of 60), 1: a few big ones (16), 2: many small ones (16), 3: one big one and many small ones (16)
  // [real ones, useless ones, what the place can do, how many times as many useless ones later], for each part. Everything comes out whole
  var FLOODS = PARTS.map(function (p) {
    var out = [];
    [40, 50, 60, 70, 80, 90, 100, 110, 120, 130, 140, 150, 160, 180, 200, 210, 220, 240, 250, 270, 280, 300, 320, 360, 400].forEach(function (R) {
      [10, 12, 15, 16, 20, 24, 25, 30, 32, 35, 36, 40, 45, 48, 50, 55, 60, 65, 70, 72, 75, 80, 90, 96, 100, 110, 120, 140, 150, 160, 180, 200, 210].forEach(function (N) {
        if (N > R - 10 || N * p[1] % p[2]) return;
        (p[2] === 1 ? [10, 15, 20, 30, 40, 50, 60, 80, 100].filter(function (E) { return N + E <= R; }) : [R * p[2] / p[1] - N]).forEach(function (E) {
          if (E < 10 || E % 5) return;
          [2, 3, 4, 5, 6, 8, 10].forEach(function (k) {
            var left = N * R / (N + k * E);
            if (left % 1 || left < 2 || left >= N * p[1] / p[2] || k * E > 2400 || k * E < Math.max(80, R - N + 10)) return;
            out.push([N, E, R, k]);
          });
        });
      });
    });
    return out;
  });
  function rulesFor(groups, most) { // groups: [[how many senders, things from each], ...]. How many of the biggest senders have to go until at most `most` things are left?
    var rest = sum(groups.map(function (g) { return g[0] * g[1]; })), n = 0;
    groups.slice().sort(function (a, b) { return b[1] - a[1]; }).forEach(function (g) {
      var need = Math.max(0, Math.min(g[0], Math.ceil((rest - most) / g[1])));
      n += need; rest -= need * g[1];
    });
    return n;
  }
  function partAt(at) { return PARTS[DEAL[(3 * (at % 10) + Math.floor(at / 10)) % 10]]; }
  function floods(order) { // the numbers of each question: those that have come least often so far
    var used = {}, out = {};
    function often(v) { return used[v] || 0; }
    order.forEach(function (item, at) {
      var best = null, least = Infinity;
      FLOODS[PARTS.indexOf(partAt(at))].forEach(function (c, i) {
        var keys = ['N' + c[0], 'E' + c[1], 'R' + c[2], 'k' + c[3]], cost = 2 * often(keys[0]) + 2 * often(keys[1]) + 2 * often(keys[2]) + often(keys[3]) / 2 + 50 * often(c.slice(0, 3)) + (i * 31 + item * 17) % 97 / 97;
        if (cost < least) { least = cost; best = c; }
      });
      ['N' + best[0], 'E' + best[1], 'R' + best[2], 'k' + best[3], best.slice(0, 3)].forEach(function (v) { used[v] = often(v) + 1; });
      out[item] = best;
    });
    return out;
  }
  var FLOODED = null;
  kind('A2.4.2', {
    id: 'flood', q: 1, land: 1, form: 'Trace', tag: 'the size of the flood', keeps: 'real ones and useless ones, mixed', list: range(0, 60),
    make: function (r, item) {
      var at = place(this, item), s = PLACES[at % 10], which = partAt(at), type = FROM[at % 15], x = s.x;
      var one = (FLOODED = FLOODED || floods(this.order))[item];
      var N = one[0] * x, E = one[1] * x, R = one[2] * x, k = one[3], bad = k * E, room = R - N, gone = bad - room, wide = 5 * x;
      var groups = until(function () {
        var g, big, e, few, small, want;
        if (type === 0) return [[1, bad]];
        if (type === 1) {   // two small ones that may stay, or one of them, so that two rules or three are enough
          if (at % 2 && room >= 15 * x) {
            small = [r.int(1, Math.floor((room - 5 * x) / wide)) * wide, r.int(1, Math.floor((room - 5 * x) / wide)) * wide];
            big = r.int(Math.ceil(bad * 0.3 / wide), Math.floor(bad * 0.6 / wide)) * wide;
            g = small.concat([big, bad - big - sum(small)]);
            want = 2;
          } else {
            g = [0, 1, 2].map(function () { return r.int(1, Math.floor(bad / wide / 2)) * wide; });
            g.push(bad - sum(g));
            want = 3;
          }
          if (g.some(function (v, i) { return v < wide || g.indexOf(v) < i; })) return null;
          g = r.shuffle(g).map(function (v) { return [1, v]; });
          return rulesFor(g, room) === want ? g : null;
        }
        e = r.pick([1, 2]);
        if (type === 2) return bad % e ? null : [[bad / e, e]];
        few = at % 2 === 0 || bad / 2 <= room + 2 * wide;
        big = r.int(Math.floor(bad / 2 / wide) + 1, Math.ceil(bad / wide) - 1) * wide;
        if ((bad - big) % e || bad - big < 10 * x) return null;
        g = [[1, big], [(bad - big) / e, e]];
        return (rulesFor(g, room) === 1) === few ? g : null;
      });
      var all = N + E, later = N + bad, done = N * which[1] / which[2], left = N * R / later, rules = rulesFor(groups, room), single = groups.filter(function (g) { return g[0] === 1; }), crowd = groups.filter(function (g) { return g[0] > 1; })[0];
      var o = { R: nf(R), N: nf(N), E: nf(E), k: k }, u = s.from[0], us = s.from[1];
      var top = single.slice().sort(function (a, b) { return b[1] - a[1]; }), name = function (g) { return L[single.indexOf(g)]; };
      var rows = single.map(function (g, i) { return [u + ' ' + L[i], nf(g[1])]; }).concat(crowd ? [[nf(crowd[0]) + (single.length ? ' other ' : ' ') + us, crowd[1] + ' each']] : []);
      return {
        spec: { room: R, real: N, useless: E, times: k, senders: groups },
        stem: [
          P(fill(s.open, o) + ' The two sorts come well mixed, and what ' + s.who + ' cannot ' + s.take + ' is lost.'),
          P(s.then + ' there are again ' + nf(N) + ' ' + s.good + ', but **' + times(k) + ' as many ' + s.bad + '**. The ' + s.bad + ' come from ' + (type === 0 ? 'one ' + u : 'these ' + us) + ':'),
          TABLE([u, s.bad], rows)
        ],
        parts: [
          part(cap(s.on) + ': how many ' + s.things + ' come in, which part of them is ' + s.taken + ', and how many ' + s.good + ' are ' + s.taken + '?', [[
            whole('all ' + s.things, all, [[E, 'All ' + s.things + ': the ' + s.good + ' come in too.'], [R, 'All ' + s.things + ': that is how many ' + s.who + ' can ' + s.take + '. How many come in?'], [N + bad, 'All ' + s.things + ': that is later. How many come in ' + s.on + '?'], [N, 'All ' + s.things + ': the useless ones come in too.']]),
            pick('the part that is ' + s.taken, PARTS.map(function (p) { return p[0]; }), which[0], PARTS.filter(function (p) { return p !== which; }).map(function (p) { return [p[0], p[1] / p[2] > which[1] / which[2] ? 'The part: that is too much. How often does ' + nf(R) + ' go into all ' + s.things + '?' : 'The part: that is too little. Divide what ' + s.who + ' can ' + s.take + ' by all ' + s.things + '.']; }))
          ], [
            whole(s.good + ' that are ' + s.taken, done, [[N, cap(s.good) + ': do all of them get through, when only a part of all ' + s.things + ' does?'], [R, cap(s.good) + ': that is everything that is ' + s.taken + ', with the useless ones in it.'], [N - done, cap(s.good) + ': that is how many are lost.'], [R - E, cap(s.good) + ': ' + s.who + ' does not ' + s.take + ' the ' + s.bad + ' first. The two sorts are mixed.']])
          ]], { why: nf(N) + ' + ' + nf(E) + ' = ' + nf(all) + '. ' + (which[2] === 1 ? cap(s.who) + ' can ' + s.take + ' ' + nf(R) + ', so nothing is lost: all ' + nf(N) + ' ' + s.good + ' are ' + s.taken + '.' : 'Of these, ' + nf(R) + ' can be ' + s.taken + ': ' + which[0] + '. The two sorts are well mixed, so the same part of the ' + s.good + ' is ' + s.taken + ': ' + nf(done) + ' of ' + nf(N) + '.') }),
          part(cap(s.then) + ': how many of the ' + nf(N) + ' ' + s.good + ' are ' + s.taken + '?', [[
            whole(s.good + ' that are ' + s.taken, left, [[done, 'That is the number of the first time. How many ' + s.things + ' come in now?'], [done / k, cap(times(k)) + ' as many ' + s.bad + '. But are there ' + times(k) + ' as many ' + s.things + ' in all?'], [N - left, 'That is how many are lost.'], [N, 'Do all of them get through?'], [0, 'Some get through: the two sorts are mixed.'], [R, 'That is everything that is ' + s.taken + '.']])
          ]], { why: 'Now ' + nf(N) + ' + ' + nf(bad) + ' = ' + nf(later) + ' ' + s.things + ' come in, and ' + nf(R) + ' of them are ' + s.taken + '. Of the ' + nf(N) + ' ' + s.good + ' that is ' + nf(N) + ' × ' + nf(R) + ' ÷ ' + nf(later) + ' = ' + nf(left) + '. Nobody has read or changed anything, and yet ' + nf(N - left) + ' are lost.' }),
          part('One rule shuts out one ' + u + '. ' + cap(s.then) + ', all ' + nf(N) + ' ' + s.good + ' are to be ' + s.taken + '. How many ' + s.bad + ' may still come in, and how many rules does that take, at least?', [[
            whole(s.bad + ' that may still come', room, [[R, 'Still come: leave room for the ' + s.good + '.'], [0, 'Still come: must really every one of them stay out? How much can ' + s.who + ' ' + s.take + '?'], [gone, 'Still come: that is how many have to stay out.'], [N, 'Still come: that is how many ' + s.good + ' there are.']])
          ], [
            whole('rules, at least', rules, [[single.length + (crowd ? crowd[0] : 0), 'Rules: must every ' + u + ' be shut out? Some ' + s.bad + ' may still come.'], [1, 'Rules: how many ' + s.bad + ' still come after this one rule?'], [2, 'Rules: how many ' + s.bad + ' still come after two rules, against the biggest ones?'], [3, 'Rules: begin with the biggest ' + u + '. When is it enough?'], [0, 'Rules: without a rule all ' + nf(bad) + ' come.'], crowd && single.length ? [Math.ceil((bad - single[0][1] - room) / crowd[1]), 'Rules: count the rule against ' + L[0] + ' too.'] : null, [gone, 'Rules: that is how many ' + s.bad + ' have to stay out. How many does one rule stop?'], [room, 'Rules: that is how many ' + s.bad + ' may still come.']])
          ]], { why: nf(R) + ' − ' + nf(N) + ' = ' + nf(room) + ' may still come, so ' + nf(gone) + ' have to stay out. ' + (type === 0 ? 'All of them come from one ' + u + ', and one rule is enough.'
            : type === 1 ? 'The biggest ' + us + ' are ' + and(top.slice(0, rules).map(name)) + ': ' + top.slice(0, rules).map(function (g) { return nf(g[1]); }).join(' + ') + ' = ' + nf(sum(top.slice(0, rules).map(function (g) { return g[1]; }))) + '. Without ' + name(top[rules - 1]) + ' it would not be enough.'
              : type === 2 ? 'One rule stops only ' + crowd[1] + ', so it takes ' + nf(rules) + ' of them. Against so many ' + us + ', a rule for one of them hardly helps.'
                : rules === 1 ? 'The rule against ' + L[0] + ' stops ' + nf(single[0][1]) + '. The others bring only ' + nf(bad - single[0][1]) + ', and that many may come.' : 'The rule against ' + L[0] + ' stops ' + nf(single[0][1]) + '. The others still bring ' + nf(bad - single[0][1]) + ', and each further rule stops only ' + crowd[1] + ': ' + nf(rules - 1) + ' more.') })
        ]
      };
    }
  });

  // ---------- question 2: a lock that somebody tries out, one place more, or a pause ----------
  // s: how many signs there are for each place, w: how many places, t: seconds for a try, more: the same lock with one place more
  var LOCKS = [
    { s: 10, w: 3, t: [3, 6, 9, 12], open: 'The door of a rehearsal room opens with a code of **three digits**.', more: 'one digit more', now: 'Now the code gets **one digit more**.' },
    { s: 6, w: 3, t: [5, 10, 15, 20, 25], open: 'The wardrobe with the ball gowns of a theatre has a lock with **three wheels**. On each wheel stand the letters A to F.', more: 'one wheel more', now: 'Now the lock gets **one wheel more**, with the same six letters.' },
    { s: 10, w: 4, t: [3, 6, 9], open: 'The safe in a hotel room opens with a code of **four digits**.', more: 'one digit more', now: 'Now the code gets **one digit more**.' },
    { s: 5, w: 4, t: [12, 24], open: 'The cellar for a wine tasting has a lock with **four wheels**. On each wheel are five pictures: a leaf, a glass, a cork, a barrel and a key.', more: 'one wheel more', now: 'Now the lock gets **one wheel more**, with the same five pictures.' },
    { s: 10, w: 2, t: [3, 6, 9, 12, 15], open: 'A ventriloquist keeps the puppet in a case. Its lock has **two wheels** with ten digits each.', more: 'one wheel more', now: 'Now the lock gets **one wheel more**, with ten digits again.' },
    { s: 8, w: 3, t: [15, 30], open: 'The cap on the fuel tank of a farm has a lock with **three wheels**. On each wheel stand the digits 1 to 8.', more: 'one wheel more', now: 'Now the lock gets **one wheel more**, with the same eight digits.' },
    { s: 4, w: 4, t: [15, 30], open: 'The gate of a kennel for huskies has a lock with **four wheels**. On each wheel are four colours.', more: 'one wheel more', now: 'Now the lock gets **one wheel more**, with the same four colours.' },
    { s: 12, w: 3, t: [5, 10, 25], open: 'A course for gold panning keeps its gold dust in a box. The lock has **three wheels** with twelve signs each.', more: 'one wheel more', now: 'Now the lock gets **one wheel more**, with the same twelve signs.' },
    { s: 6, w: 4, t: [5, 10, 25], open: 'The shed for some hang gliders has a lock with **four wheels**. On each wheel stand the digits 1 to 6.', more: 'one wheel more', now: 'Now the lock gets **one wheel more**, with the same six digits.' },
    { s: 5, w: 3, t: [12, 24], open: 'An abseiling school locks its ropes away. The lock has **three wheels**, and on each of them stand the vowels A, E, I, O and U.', more: 'one wheel more', now: 'Now the lock gets **one wheel more**, with the same five vowels.' }
  ];
  var RESTS = [1, 0, 2, 0, 1, 5, 0, 1, 3, 1, 2, 0, 4, 1, 0, 2, 1, 6, 0, 1];   // how many pauses come before the lock opens, for twenty questions in a row: none in 6, one in 7, two or three in 4, more in 3
  function ord(k) { return k + (k === 3 ? 'rd' : 'th'); }
  function longer(s, t, k, rest) { // all codes one after another: [with one place more, with a pause after every k-th wrong code], in minutes
    var n = Math.pow(s.s, s.w);
    return [n * s.s * t / 60, n * t / 60 + Math.floor((n - 1) / k) * rest];
  }
  kind('A2.4.2', {
    id: 'lock', q: 2, land: 1, form: 'Predict', tag: 'one place more, or a pause', keeps: 'somebody tries every code', list: range(0, 60),
    make: function (r, item) {
      var at = place(this, item), s = LOCKS[at % 10], round = Math.floor(at / 10), t = s.t[round % s.t.length], n = Math.pow(s.s, s.w), T = n * t / 60;
      var pauses = (at * 7 + round) % 10 < 5, rests = RESTS[at % 20];
      var all = [], set;
      [3, 4, 5, 6, 7, 8, 10].forEach(function (k) {
        if (n % k) [1, 2, 3, 4, 5, 10, 15, 20, 30].forEach(function (rest) { var l = longer(s, t, k, rest); if (pauses ? l[1] >= 1.2 * l[0] && l[1] <= 6 * l[0] : l[0] >= 1.2 * l[1]) all.push([k, rest]); });
      });
      set = r.pick(all);
      var k = set[0], rest = set[1], l = longer(s, t, k, rest), extra = Math.floor((n - 1) / k) * rest;
      var p = rests * k + (at % 3 === 0 ? k : r.int(rests ? 1 : 2, k - 1)), hours = l[0] % 30 === 0 && l[0] >= 120, big = hours ? l[0] / 60 : l[0];
      return {
        spec: { signs: s.s, places: s.w, seconds: t, after: k, minutes: rest, number: p, unit: hours ? 'h' : 'min' },
        stem: [P(s.open + ' Somebody who does not know the code tries one after the other, and each try takes **' + t + ' seconds**.')],
        parts: [
          part('How many codes are there, and how long does it take to try them all?', [[
            whole('codes', n, [[s.s * s.w, 'Codes: with each sign in the first place, every sign of the second can stand, and so on.'], [Math.pow(s.w, s.s), 'Codes: how many signs can stand in the first place? And in the second?'], [n - 1, 'Codes: the first one counts too.'], [s.s, 'Codes: that is one place alone.']])
          ], [
            whole('time', T, [[n * t, 'Time: that is in seconds.'], [s.s * s.w * t / 60, 'Time: how many codes are there really?'], [T / 60, 'Time: that is in hours.'], [n, 'Time: one try takes ' + t + ' seconds.']], { u: 'min' })
          ]], { why: 'Each place has ' + s.s + ' signs: ' + range(0, s.w).map(function () { return s.s; }).join(' × ') + ' = ' + nf(n) + ' codes. ' + nf(n) + ' × ' + t + ' s = ' + nf(n * t) + ' s = ' + nf(T) + ' min.' }),
          part(s.now + ' How long does it take to try all codes?', [[
            whole('time', big, [[T, 'That is the old lock.'], [(hours ? 1 / 60 : 1) * T * (s.w + 1) / s.w, 'Does the time only grow like the number of places? For each old code there are now ' + s.s + ' new ones.'], [(hours ? 1 / 60 : 1) * T * 2, 'Only twice as long? For each old code there are now ' + s.s + ' new ones.'], [hours ? l[0] : l[0] / 60, 'The number fits, but not its unit.'], [(hours ? 1 / 60 : 1) * (T + s.s * t / 60), 'The new place does not stand alone. It goes with every old code.']], { u: hours ? 'h' : 'min' })
          ]], { why: 'For each old code there are now ' + s.s + ' new ones, so it takes ' + s.s + ' times as long: ' + nf(T) + ' min × ' + s.s + ' = ' + nf(l[0]) + ' min' + (hours ? ' = ' + nf(big) + ' h' : '') + '.' }),
          part('Back to the old lock. But now it rests for **' + many(rest, 'minute', 'minutes') + '** after every **' + ord(k) + '** wrong code. How much longer does it take to try all codes, and which change holds somebody off for a longer time?', [[
            whole('longer by', extra, [[rest, 'Longer: the lock does not rest only once.'], [n * rest, 'Longer: it does not rest after every code.'], [extra * 60, 'Longer: that is in seconds.'], [extra + T, 'Longer: that is the whole time. How much of it are pauses?'], [Math.floor((n - 1) / k), 'Longer: that is the number of pauses. How long is each?'], [(Math.floor(n / k) + 1) * rest, 'Longer: after the last code the lock need not rest.']], { u: 'min' }),
            pick('it takes longer with', [s.more, 'the pauses'], pauses ? 'the pauses' : s.more, [[s.more, 'Longer with: compare ' + nf(l[0]) + ' min with the whole time with pauses.'], ['the pauses', 'Longer with: how long does it take in all, pauses and tries together?']])
          ]], { why: nf(n) + ' ÷ ' + k + ' gives ' + nf(Math.floor(n / k)) + ' pauses: ' + nf(extra) + ' min more, so ' + nf(l[1]) + ' min in all. With ' + s.more + ' it is ' + nf(l[0]) + ' min.' }),
          part('The owner has picked a code that is easy to remember: it is number **' + p + '** on a list of the codes that most people pick. Whoever tries begins with this list. How many minutes does the lock rest in all before it opens?', [[
            whole('all pauses together', rests * rest, [[Math.floor(p / k) * rest, 'The last of these codes is the right one. Does the lock rest after it?'], [extra, 'Must really all codes be tried now?'], [p * rest, 'It does not rest after every code.'], [rests, 'That is the number of pauses. How long are they?'], [(rests + 1) * rest, 'Only the pauses before the right code count.'], [rest, 'How many pauses come before code number ' + p + '?'], [0, 'How many wrong codes come first, and after how many does the lock rest?']], { u: 'min' })
          ]], { why: many(p - 1, 'wrong code comes', 'wrong codes come') + ' first, and the lock rests after every ' + ord(k) + ': ' + (rests ? many(rests, 'pause', 'pauses') + ', ' + many(rests * rest, 'minute', 'minutes') : 'not once') + '. A pause helps little when the code is easy to guess.' })
        ]
      };
    }
  });

  // ---------- question 3: an order that passes through somebody's hands ----------
  // who: the one who orders, and the one who sends. it: what is ordered, in words and on the arrows. say: [the order, the answer], v: pairs of numbers, as written and as changed
  var ORDERS = [
    { who: ['the harbour', 'the rope maker'], open: 'A harbour orders rope by message, and the rope maker confirms the order.', it: 'metres of rope', say: ['send # m', 'yes, # m'], does: 'send', v: [[40, 400], [25, 52], [60, 90], [75, 15], [120, 20]] },
    { who: ['the camp', 'the tent firm'], open: 'A summer camp hires its tents by message, and the firm confirms the order.', it: 'tents', say: ['bring # tents', 'yes, # tents'], does: 'bring', v: [[18, 81], [45, 54], [30, 3], [24, 240], [36, 30]] },
    { who: ['the sculptor', 'the cold store'], open: 'A sculptor works in ice. The blocks come from a cold store, which confirms each order.', it: 'blocks of ice', say: ['send # blocks', 'yes, # blocks'], does: 'send', v: [[12, 21], [8, 80], [15, 5], [20, 2], [16, 61]] },
    { who: ['the hotel', 'the wine grower'], open: 'A hotel plans a wine tasting. It orders the bottles by message, and the wine grower confirms the order.', it: 'bottles', say: ['send # bottles', 'yes, # bottles'], does: 'send', v: [[60, 600], [48, 84], [36, 63], [72, 27], [90, 9]] },
    { who: ['the kennel', 'the butcher'], open: 'A kennel for huskies orders meat by message, and the butcher confirms the order.', it: 'kilograms of meat', say: ['send # kg', 'yes, # kg'], does: 'send', v: [[35, 53], [50, 5], [28, 82], [65, 650], [42, 24]] },
    { who: ['the van', 'the dairy'], open: 'A van sells ice cream. Each evening it orders tubs for the next day, and the dairy confirms the order.', it: 'tubs', say: ['bring # tubs', 'yes, # tubs'], does: 'bring', v: [[25, 250], [14, 41], [30, 10], [19, 91], [22, 2]] },
    { who: ['the shop', 'the customer'], open: 'A shop has repaired a phone. It writes what this costs, and the customer confirms and pays.', it: 'dollars', what: 'bill', say: ['pay # dollars', 'yes, # dollars'], does: 'pay', v: [[80, 180], [95, 59], [120, 210], [65, 165], [140, 410]] },
    { who: ['the farm', 'the fuel firm'], open: 'A farm orders fuel for its tank by message, and the fuel firm confirms the order.', it: 'litres of fuel', say: ['send # litres', 'yes, # litres'], does: 'send', v: [[800, 80], [650, 560], [900, 90], [450, 540], [700, 970]] },
    { who: ['the theatre', 'the gown shop'], open: 'A theatre hires ball gowns for an evening. It orders them by message, and the shop confirms the order.', it: 'gowns', say: ['send # gowns', 'yes, # gowns'], does: 'send', v: [[16, 6], [27, 72], [32, 23], [13, 31], [21, 12]] },
    { who: ['the rodeo', 'the hay farm'], open: 'A rodeo orders hay for its horses by message, and the farm confirms the order.', it: 'bales', say: ['bring # bales', 'yes, # bales'], does: 'bring', v: [[90, 19], [56, 65], [70, 7], [38, 83], [110, 11]] },
    { who: ['the course', 'the smith'], open: 'A course in gold panning needs pans. It orders them by message, and the smith confirms the order.', it: 'pans', say: ['send # pans', 'yes, # pans'], does: 'send', v: [[17, 71], [26, 62], [34, 43], [40, 4], [29, 92]] },
    { who: ['the school', 'the shop'], open: 'An abseiling school orders helmets by message, and the shop confirms the order.', it: 'helmets', say: ['send # helmets', 'yes, # helmets'], does: 'send', v: [[23, 32], [15, 51], [45, 5], [20, 200], [37, 73]] }
  ];
  // what somebody on the way does. Each of the twelve orders meets each of the five once
  var HANDS = ['reads', 'there', 'both', 'back', 'holds'], FIRST = [0, 3, 1, 4, 2, 2, 0, 3, 1, 4, 3, 1];
  kind('A2.4.2', {
    id: 'middle', q: 3, land: 1, form: 'Compare', tag: 'what somebody on the way does', keeps: 'an order, an answer and a way', list: range(0, 60),
    make: function (r, item) {
      var at = place(this, item), s = ORDERS[at % 12], round = Math.floor(at / 12), does = HANDS[(FIRST[at % 12] + round) % 5], v = s.v[round][0], w = s.v[round][1], a = s.who[0], b = s.who[1];
      var read = does === 'holds' ? 0 : does === 'there' || does === 'both' ? w : v, heard = does === 'there' || does === 'back' ? w : v;
      function ask(x) { return s.say[0].replace('#', nf(x)); }
      function yes(x) { return s.say[1].replace('#', nf(x)); }
      var steps = does === 'holds' ? [{ from: 0, to: 1, say: ask(v) }, { from: 1, to: 0, say: yes(v) }]
        : [{ from: 0, to: 1, say: ask(v) }, { from: 1, to: 2, say: ask(read) }, { from: 2, to: 1, say: yes(read) }, { from: 1, to: 0, say: yes(heard) }];
      var shown = read === w || heard === w, sees = heard !== v, calls = does !== 'reads', lost = { reads: 'nothing else', there: 'integrity', both: 'integrity', back: 'nothing else', holds: 'availability' }[does];
      var verb = s.does + 's', what = s.what || 'order';
      return {
        spec: { written: v, arrows: steps.map(function (x) { return [x.from, x.to, x.say]; }) },
        stem: [
          P(s.open + ' This time somebody else stands on the way. Time runs downwards.'),
          { t: 'network', items: [{ p: 'ladder', gap: 26, row: 8, who: [{ name: a }, { name: 'somebody' }, { name: b }], steps: steps }] }
        ],
        parts: [
          part('How many ' + s.it + ' does ' + b + ' ' + s.does + ', and how many stand in the answer that ' + a + ' reads?', [[
            num(b + ' ' + verb, read, [[v, cap(b) + ': which number has reached ' + b + ', if any?'], shown ? [w, cap(b) + ': follow the arrows to the line of ' + b + '.'] : null])
          ], [
            num(a + ' reads', heard, [[v, cap(a) + ' reads: look at the last arrow.'], shown ? [w, cap(a) + ' reads: look at the last arrow.'] : null, [0, cap(a) + ' reads: an answer has come. Who has written it?']])
          ]], { why: { reads: 'Nothing has been changed: ' + nf(v) + ' goes there and comes back.', there: 'On the way there ' + nf(v) + ' has become ' + nf(w) + '. ' + cap(b) + ' answers with the same number, and it comes back as it is.', both: 'On the way there ' + nf(v) + ' has become ' + nf(w) + ', and on the way back ' + nf(w) + ' has become ' + nf(v) + ' again.', back: 'The ' + what + ' arrives as it was written. Only on the way back ' + nf(v) + ' has become ' + nf(w) + '.', holds: 'No arrow reaches ' + b + '. So ' + b + ' knows of no ' + what + ' and ' + verb + ' nothing. Somebody else has made up the answer.' }[does] }),
          part('Can ' + a + ' find out that something is wrong?', [[
            pick('from the answer alone', ['yes', 'no'], sees ? 'yes' : 'no', [[sees ? 'no' : 'yes', 'From the answer: which number does ' + a + ' expect, and which one comes?']])
          ], [
            pick('by a call to ' + b + ', at a number known for years', ['yes', 'no'], calls ? 'yes' : 'no', [[calls ? 'no' : 'yes', 'By a call: what does each of the two read out, the ' + what + ' and the answer?']])
          ]], { why: { reads: 'All numbers agree, in the messages and on the telephone. Whoever only reads leaves no trace.', there: cap(a) + ' has written ' + nf(v) + ' and reads ' + nf(w) + '. That shows it, and a call makes it sure.', both: 'The answer shows the right number, ' + nf(v) + '. Only a call brings the two numbers together, ' + nf(v) + ' and ' + nf(w) + '.', back: cap(a) + ' has written ' + nf(v) + ' and reads ' + nf(w) + '. On the telephone it comes out that the ' + what + ' was right, and the answer wrong.', holds: 'The answer looks as it should. On the telephone ' + b + ' knows nothing of any ' + what + '.' }[does] }),
          part('Somebody else has read the ' + what + ', so its **confidentiality** is lost. What else is lost of the ' + what + ' itself? Leave the answer aside.', [[
            pick('the ' + what, ['nothing else', 'integrity', 'availability'], lost, [['nothing else', does === 'holds' ? 'Does the ' + what + ' arrive?' : 'Does the ' + what + ' arrive as it was written?'], ['integrity', does === 'holds' ? 'Nobody has changed the ' + what + '. But where is it now?' : 'Integrity is lost when the ' + what + ' is changed. Compare the first arrow with the second.'], ['availability', 'Availability is lost when the ' + what + ' is not there for ' + b + '. Does it arrive?']])
          ]], { why: 'The ' + what + ' ' + { reads: 'arrives, and as it was written.', there: 'arrives, but with another number: integrity.', both: 'arrives, but with another number: integrity.', back: 'arrives as it was written. It is the answer that was changed.', holds: 'never arrives: availability.' }[does] })
        ]
      };
    }
  });

  // ---------- question 6: a message in a name that you trust ----------
  // it: what comes. push: lines that want to make you hurry, be afraid or keep silent. calm: lines that do nothing of the kind. ask: lines that ask for a secret of yours.
  // can: ways to the sender that you knew before. An attack is only told about here: no line is the text of a message
  var SENDERS = [
    { it: 'mail', open: 'A **mail** comes to you from “your library”, or so it seems.', name: 'the library', logo: 'the library',
      push: ['It threatens to block your card at midnight.', 'It promises a book to the first twenty who answer.', 'It forbids you to speak about it at the desk.', 'It names a fine that comes tomorrow, unless you answer today.'],
      calm: ['It names the hours of the library on Sundays.', 'It says that you have borrowed three books.', 'It tells you about the new chairs in the reading room.', 'It invites children to a reading on Saturday.'],
      ask: ['It asks for the password of your account.', 'It asks for the password of your mail.'],
      can: ['You ask at the desk of the library', 'You open the page of the library with your own bookmark, and look there', 'You call the number on your library card'] },
    { it: 'text message', open: 'A **text message** comes to you from “your bank”, or so it seems.', name: 'the bank', logo: 'the bank', thread: true,
      push: ['It says that somebody is taking money from your account at this moment.', 'It gives you ten minutes to answer.', 'It forbids you to speak with anybody until all is over.', 'It threatens to close your account tonight.'],
      calm: ['It says that the branch at the station has moved.', 'It names the hours of the bank.', 'It says that the new cards show a bridge.', 'It thanks you for ten years as a customer.'],
      ask: ['It asks for the PIN of your card.', 'It asks for the code that has just come to your phone.'],
      can: ['You call the number on the back of your bank card', 'You go to the bank and ask', 'You open the page of the bank with your own bookmark, and look there'] },
    { it: 'mail', open: 'A **mail** comes to you from “the head of your tap dance club”, or so it seems.', name: 'the head of the club', logo: 'the club',
      push: ['It wants a birthday gift to be bought within the hour.', 'It says that it is a surprise, and that you are to tell nobody.', 'It says that everybody waits for you, and that time is running out.'],
      calm: ['It says that next week practice begins at seven.', 'It praises the last show.', 'It asks who can bring a cake.', 'It names the hall for the next show.'],
      ask: ['It asks for the password of your mail.', 'It asks for the code that has just come to your phone.'],
      can: ['You ask at the next practice', 'You call the number that hangs on the wall of your hall'] },
    { it: 'mail', open: 'A **mail** comes to you from “your internet provider”, or so it seems.', name: 'the provider', logo: 'the provider',
      push: ['It threatens to cut your line at noon.', 'It promises half the price to whoever answers within the hour.', 'It says that the police wait for your answer today.'],
      calm: ['It says that the cables in your street were renewed in May.', 'It says how long your contract runs.', 'It describes the lamps on the new router.', 'It thanks you for three years as a customer.'],
      ask: ['It asks for the password of your Wi-Fi.', 'It asks for the password of your mail.'],
      can: ['You call the number on your last paper bill', 'You open the page of the provider with your own bookmark, and look there', 'You ask in the shop of the provider'] },
    { it: 'chat message', open: 'A **chat message** comes to you from “your friend”, who is travelling far away, or so it seems.', name: 'your friend', thread: true, voice: true,
      push: ['It says that money must arrive within the hour.', 'It begs you to tell nobody at home.', 'It says that the last ship leaves in ten minutes, with your friend or without.'],
      calm: ['It says that it has been raining for a week.', 'It asks how your cat is.', 'It tells you about a museum that was closed.', 'It sends greetings from the harbour.'],
      ask: ['It asks for the code that has just come to your phone.', 'It asks for the PIN of your bank card.'],
      can: ['You call your friend at the number that you have used for years, and talk', 'You ask your friend face to face, back at home'] },
    { it: 'mail', open: 'A **mail** comes to you from “your teacher”, or so it seems.', name: 'the teacher', logo: 'the school',
      push: ['It threatens everybody with a zero who has not answered by six o’clock.', 'It forbids you to speak about it with the class.', 'It says that only your answer is missing, and that it is almost too late.'],
      calm: ['It names the room of the next lesson.', 'It reminds you of the trip on Friday.', 'It says that the test went better than the last one.', 'It praises the class for its play.'],
      ask: ['It asks for your password to the network of the school.', 'It asks for the password of your mail.'],
      can: ['You ask the teacher in the next lesson', 'You call the school at the number on its letters'] },
    { it: 'text message', open: 'You have booked a trip by sea. A **text message** comes to you from “the ferry line”, or so it seems.', name: 'the ferry line', logo: 'the ferry line', thread: true,
      push: ['It says that your seat goes to somebody else in ten minutes.', 'It promises a cabin to the first five who answer.', 'It threatens you with a fee, unless you answer before noon.'],
      calm: ['It says from which pier the ferry leaves.', 'It says that dogs travel free.', 'It describes the breakfast on board.', 'It says how long the crossing takes.'],
      ask: ['It asks for the PIN of your bank card.', 'It asks for the password of your mail.'],
      can: ['You call the number on your paper ticket', 'You ask at the counter in the harbour', 'You open the page of the ferry line with your own bookmark, and look there'] },
    { it: 'mail', open: 'Your phone is being repaired. A **mail** comes to you from “the repair shop”, or so it seems.', name: 'the shop', logo: 'the shop',
      push: ['It says that the price doubles at six o’clock.', 'It threatens to throw the phone away tonight.', 'It says that somebody else wants the phone, and that you must answer at once.'],
      calm: ['It says that the new screen has come.', 'It names the hours of the shop.', 'It says which part was broken.', 'It says that the repair takes two days.'],
      ask: ['It asks for the password of your mail.', 'It asks for the PIN of your bank card.'],
      can: ['You ask at the counter of the shop', 'You call the number on the slip that you got at the counter'] }
  ];
  // things that anybody can copy or make up: [what you see or do, the hint for whoever trusts it, where it can happen]
  var COPIED = [
    ['The name at its top is right', 'The name at the top: who can write a name there?'],
    ['It shows the logo of {logo}', 'The logo: who can copy it?', 'logo'],
    ['It calls you by your full name', 'Your full name: how many people know it?'],
    ['It knows which school you go to', 'Your school: who else knows it?'],
    ['There is not one spelling mistake in it', 'No spelling mistake: can only {name} write without mistakes?'],
    ['You answer it, and a friendly answer comes back', 'The friendly answer: who reads what you write back?'],
    ['You call the number that stands in it, and a calm voice says that all is well', 'The calm voice: who has chosen this number?'],
    ['Its link opens a page that looks like the one you know', 'The page: who can copy how it looks?', 'page'],
    ['Its link opens a page whose address begins with https', 'https: it seals the way to a page. Does it say whose page it is?', 'page'],
    ['It stands right under older messages that were real', 'The older messages: does the new one come from the same hand?', 'thread'],
    ['A voice in it sounds like your friend', 'The voice: can a voice be copied?', 'voice']
  ];
  var PUSHES = [1, 2, 2, 1, 0, 2, 3, 1, 2, 1, 2, 1, 3, 2, 0], WAYS = [1, 2, 1, 0, 2];   // of the 60: no line that pushes in 8, one in 20, two in 24, three in 8. No way that tells you who it was in 11, one in 24, two in 25
  kind('A2.4.2', {
    id: 'who', q: 6, land: 2, form: 'Can or not?', tag: 'what tells you who wrote it', keeps: 'a message in a name that you trust', list: range(0, 60),
    make: function (r, item) {
      var at = place(this, item), s = SENDERS[at % 8], pushes = PUSHES[at % 15], secret = at % 4 !== 2, ways = WAYS[(at + Math.floor(at / 8)) % 5];
      var lines = r.shuffle(r.sample(s.push, pushes).map(function (x) { return [x, 'push']; }).concat(secret ? [[r.pick(s.ask), 'ask']] : [], r.sample(s.calm, 4 - pushes - (secret ? 1 : 0)).map(function (x) { return [x, 'calm']; })));
      var copied = COPIED.filter(function (c) { return !c[2] || (c[2] === 'page' ? !s.voice : s[c[2]]); });
      var rows = r.shuffle(r.sample(s.can, ways).map(function (x) { return [x, true]; }).concat(r.sample(copied, 4 - ways).map(function (c) { return [fill(c[0], { name: s.name, logo: s.logo }), false, fill(c[1], { name: s.name })]; })));
      var push = range(0, 4).filter(function (i) { return lines[i][1] === 'push'; }).map(function (i) { return String(i + 1); }), ask = lines.map(function (l) { return l[1]; }).indexOf('ask');
      var OPT = range(1, 5).map(function (i) { return 'line ' + i; }).concat(['none']);
      function check(row) { return pick(row[0], ['can', 'cannot'], row[1] ? 'can' : 'cannot', [row[1] ? ['cannot', 'Did you know this way before the ' + s.it + ' came? Then who is at its other end?'] : ['can', row[2]]]); }
      return {
        spec: { lines: lines.map(function (l) { return l[0]; }), ways: rows.map(function (x) { return x[0]; }) },
        stem: [P(s.open + ' This is what stands in it:'), TABLE(['line', 'what stands there'], lines.map(function (l, i) { return [String(i + 1), l[0]]; }))],
        parts: [
          part('Which lines want to make you hurry, be afraid or keep silent? Type their numbers, or none. And which line asks for a secret that belongs to you alone?', [[
            setOf('lines that push you', push, [[['none'], 'Lines that push you: look for a time, a threat, a prize or a ban.'], [range(1, 5).map(String), 'Lines that push you: does every line do that?']].concat(ask >= 0 ? [[push.concat([String(ask + 1)]).sort(), 'Lines that push you: one of these only asks for something. Does it also hurry you or frighten you?']] : [], push.length > 1 ? push.map(function (p) { return [push.filter(function (x) { return x !== p; }), 'Lines that push you: there is one more.']; }) : []))
          ], [
            pick('the line that asks for a secret', OPT, ask < 0 ? 'none' : 'line ' + (ask + 1), (ask < 0 ? [] : [['none', 'A secret: what would you never say aloud in a shop?']]).concat(lines.map(function (l, i) { return l[1] === 'ask' ? null : ['line ' + (i + 1), 'A secret: is that something which only you know?']; })))
          ]], { why: (push.length ? (push.length === 1 ? 'Line ' + push[0] + ' pushes' : 'Lines ' + and(push) + ' push') + ' you: whoever hurries, is afraid or may ask nobody does not think.' : 'No line pushes you.') + ' ' + (ask < 0 ? 'No line asks for a secret. That alone does not make the ' + s.it + ' real.' : 'Line ' + (ask + 1) + ' asks for a secret, and nobody honest needs it from you.') }),
          part('You want to know whether ' + s.name + ' has really written this. What can tell you, and what cannot?', [[check(rows[0]), check(rows[1])], [check(rows[2]), check(rows[3])]],
            { why: 'Names, pictures and a good tone can be copied, and whoever wrote the ' + s.it + ' also answers it. ' + (ways ? 'Only a way that you knew before leads to ' + s.name + ' for sure.' : 'None of the four leads to ' + s.name + ' for sure. For that it takes a way that you knew before the ' + s.it + ' came.') })
        ]
      };
    }
  });

  // ---------- question 7: a scene, its word, and what is lost ----------
  // For each word: five scenes, each with what is lost (C: others know something, I: something is not true any more, A: something is not there when it is needed)
  var WORDS = [
    ['DDoS', [
      ['When the tickets for a rodeo go on sale, 30,000 cameras and lamps in many countries call the page at once. No visitor gets through.', 'A'],
      ['A page that warns of hail is asked for the same large map by 50,000 devices, again and again. Farmers wait for an answer that does not come.', 'A'],
      ['On the day of the exam results, thousands of fridges and printers keep the server of a school busy. Nobody can look up a result.', 'A'],
      ['A line for hurt animals takes its calls over the internet. For an hour 9,000 devices call and say nothing. Whoever has found an owl only hears that the line is busy.', 'A'],
      ['For two days nobody can open the page of a shop for ball gowns. Its server is well, but it has its hands full with requests from 80,000 addresses.', 'A']]],
    ['insecure protocol', [
      ['The address of a ticket page for ferries begins with http. In a café, what the travellers type goes through the air as plain text, and the next table reads it.', 'C'],
      ['An old forum sends each password just as it was typed. Every device on the way can read it.', 'C'],
      ['The camera in a kennel for huskies sends its pictures without any encryption. The neighbours look on.', 'C'],
      ['The mail program of a firm for tents fetches its letters in plain text. Whoever looks after a router on the way can read the orders.', 'C'],
      ['A form for the number of a bank account sends its lines over HTTP. At an airport somebody listens in.', 'C']]],
    ['phishing', [
      ['A mail looks like one from the bank, and so does the page behind its link. A customer types the password there, and now a stranger has it.', 'C'],
      ['“The boss” writes from a train and needs the password for the list of wages at once. A new colleague sends it, and a stranger reads the list.', 'C'],
      ['A message in the name of a friend asks for the code that has just arrived. Whoever passes it on lets a stranger read all chats.', 'C'],
      ['A mail from “the school” asks all parents for their password. Twelve of them send it, and a stranger reads the marks of their children.', 'C'],
      ['A card from “the customs office” asks for the number of a credit card, for a fee of one dollar. The number lands with somebody who works in no office.', 'C']]],
    ['SQL injection', [
      ['In the search box of a shop for used bicycles, somebody writes a piece of the language of its database. The page shows the addresses of all customers.', 'C'],
      ['A form asks for the number of your ticket. Somebody types more than a number, and the database hands over the tickets of everybody.', 'C'],
      ['Somebody hides an order to the database in the booking form of a guest house. From then on every room costs 1 dollar.', 'I'],
      ['After a strange entry in the search box, every dog of a show has the first prize. The database did what stood in the box.', 'I'],
      ['In a field for a name, somebody types an order to the database. Now the table with all concerts of the year is gone.', 'A']]],
    ['cross-site scripting', [
      ['Somebody leaves a comment with a small script in it. Whoever opens the page has a browser that runs it, and sees another price than the shop has set.', 'I'],
      ['Among the greetings in the guest book of a hotel stands a script. In each visitor’s browser it puts a wrong telephone number on the page.', 'I'],
      ['A review of a tent holds a script. In the browser of each reader it turns five stars into one.', 'I'],
      ['Somebody hides a script in a post of a forum. In the browser of each reader it passes on to a stranger what that reader types.', 'C'],
      ['A song wish on the page of a radio station is really a script. It runs in the browsers of the listeners and sends their names to a stranger.', 'C']]],
    ['man in the middle', [
      ['A builder sends a bill by mail. Somebody between the two changes the number of the account and passes the mail on.', 'I'],
      ['A hall orders 40 chairs. On the way the order passes through somebody’s hands, and the factory reads 400.', 'I'],
      ['A thermometer in a wine cellar sends 19 degrees. Somebody in between passes on 12, and nobody turns on the cooling.', 'I'],
      ['The free Wi-Fi in a station belongs to somebody who passes all data on and reads along.', 'C'],
      ['Two firms write to each other through a device that somebody has put between them. Every letter arrives unchanged, and the stranger knows each one.', 'C']]],
    ['ransomware', [
      ['A wedding photographer opens a file. An hour later no picture can be opened any more, and a window wants 900 dollars for the key.', 'A'],
      ['In a town hall no file can be opened any more. A note on every screen asks for money.', 'A'],
      ['The plans of a boat builder are all still there, but locked. Whoever has locked them wants to be paid within a week.', 'A'],
      ['A dentist can no longer open the list of who comes when. A message names the price for the key.', 'A'],
      ['The list of all paintings of a museum is locked with a key that only a stranger has, and the stranger sends a bill.', 'A']]],
    ['spyware', [
      ['A program on the laptop of a journalist writes down each key that is pressed, and sends the list away. Nothing looks different.', 'C'],
      ['For months a hidden program on a phone has told a stranger where its owner is.', 'C'],
      ['A hidden program takes a picture of the screen of an engineer every minute, and sends it to another firm.', 'C'],
      ['On the computer in the lobby of a hotel, a hidden program notes the passwords of the guests and passes them on.', 'C'],
      ['A program that nobody has asked for turns on the microphone in a rehearsal room, and sends a stranger what it hears.', 'C']]],
    ['worm', [
      ['Nobody has clicked on anything. In ten minutes a program has copied itself to 300 computers of a supermarket, and by evening no till works.', 'A'],
      ['A program goes from machine to machine in a factory, without any help. It makes so many copies of itself that the network stands still.', 'A'],
      ['A laptop comes back from a trip. By noon a program has copied itself from it to every computer of a hospital, and no X-ray picture can be opened.', 'A'],
      ['A program finds the next computer by itself and copies itself there. In the evening all screens of a ferry port are dark.', 'A'],
      ['A program copies itself from office to office, without any help. From each of them it sends the address book to a stranger.', 'C']]],
    ['Trojan horse', [
      ['Somebody installs a free program for tuning guitars, and it tunes them well. It also copies the address book and sends it off.', 'C'],
      ['A game with huskies is fun to play. What it does not say: it lets a stranger look through all files of the player.', 'C'],
      ['Somebody installs a program that makes photos look old. It does so, and meanwhile it sends off all other photos.', 'C'],
      ['An office installs a free program for wages, and it counts well. What nobody sees: it also changes the number of an account in another file.', 'I'],
      ['A game runs well for a week, and everybody recommends it to others. On the eighth day it deletes the files of whoever plays it.', 'A']]],
    ['weak authentication', [
      ['The camera in a stable still has the password with which it was sold, 1234. Strangers watch who goes in and out.', 'C'],
      ['A mailbox opens at the third try. Its password is the name of a dog that is in every photo of its owner. Now somebody else has read the letters.', 'C'],
      ['A sign over the motorway can be changed from afar, and its password is 0000. One morning in July it warns of snow.', 'I'],
      ['All teachers of a school for tap dance share one password, and it hangs on a note by the till. Somebody enters lessons that never took place.', 'I'],
      ['The page of a clinic only asks for your birthday. Whoever knows it reads the letters of your doctor.', 'C']]],
    ['unpatched software', [
      ['The update has been out since March. In June a travel agent has still not installed it. Somebody gets in through the old hole and copies all bookings.', 'C'],
      ['A radio station runs the version of last year. Its maker closed the hole long ago, but here it is still open, and one night somebody writes another list of songs.', 'I'],
      ['For half a year nobody in a clinic has pressed “install”. Somebody gets in through a hole that the maker closed in winter, and reads the files.', 'C'],
      ['The results page of a dog show has waited for its update since spring. Through a hole that everybody can read about, somebody changes the winner.', 'I'],
      ['The maker has sent the update twice, but a cinema has not installed it. Through the known hole somebody switches off all its tills.', 'A']]],
    ['zero-day', [
      ['The mail server of a publisher has every update. Somebody reads the letters all the same, through a hole of which not even its maker knows.', 'C'],
      ['For weeks somebody copies the plans of engines. Only then does the maker of the firewall hear that it has a hole. Until now there has been no update.', 'C'],
      ['Every update is installed. Yet somebody has changed the list of winners of a contest, through a hole that its maker has never heard of.', 'I'],
      ['All machines of a bakery stand still, though every update was installed. Somebody has used a hole of which the maker hears only today.', 'A'],
      ['A program for doctors is as new as can be. Through a hole that is unknown to its maker, somebody reads who comes, and why.', 'C']]]
  ];
  var LOSS = { C: 'confidentiality', I: 'integrity', A: 'availability' };
  // words that one scene could both be called: they never stand on one list
  var RIVALS = [['insecure protocol', 'man in the middle'], ['spyware', 'Trojan horse'], ['ransomware', 'Trojan horse'], ['worm', 'Trojan horse'], ['worm', 'ransomware'], ['unpatched software', 'zero-day'], ['phishing', 'weak authentication'], ['SQL injection', 'cross-site scripting']];
  function rivals(a, b) { return RIVALS.some(function (x) { return has(x, a) && has(x, b); }); }
  var SAID = {
    'DDoS': 'How many devices take part, and does anybody get in?', 'insecure protocol': 'Is something sent so that everybody on the way can read it?', 'phishing': 'Does somebody borrow a name and ask for something?', 'SQL injection': 'Does a database obey what stands in a field?',
    'cross-site scripting': 'Does a script run in the browsers of other visitors?', 'man in the middle': 'Does somebody stand between two and pass things on?', 'ransomware': 'Are files locked, and is money wanted for the key?', 'spyware': 'Does a hidden program watch somebody and report it?',
    'worm': 'Does a program copy itself from one computer to the next?', 'Trojan horse': 'Does a program do something useful, and something else behind it?', 'weak authentication': 'Is it the proof of who you are that is too easy?', 'unpatched software': 'Was there an update that nobody had installed?', 'zero-day': 'Is there a hole that its maker did not know?'
  };
  function longest(w, all) { return w.length > 11 && w.length > 1.3 * Math.max.apply(null, all.map(function (x) { return x === w ? 0 : x.length; })); }
  var TABLES = null;
  function tables(order) { // four scenes for each question: scenes and words that were used least, none again before six other questions, with at least two different losses
    var used = {}, last = {}, left = {}, out = {}, seed = 7, all = [];
    function next(n) { seed = (seed * 48271) % 2147483647; return seed % n; }
    function spare(four) { // the two words that are left over: no rival of a right one, used least, and so that no right word stands out as the longest
      var right = four.map(function (x) { return WORDS[x[0]][0]; }), best = null, least = Infinity, cost;
      var free = WORDS.map(function (w) { return w[0]; }).filter(function (w) { return right.every(function (x) { return x !== w && !rivals(x, w); }); });
      free.forEach(function (v, i) {
        free.forEach(function (w, j) {
          if (j <= i || rivals(v, w) || right.some(function (x) { return longest(x, right.concat([v, w])); })) return;
          cost = Math.pow(left[v] || 0, 2) + Math.pow(left[w] || 0, 2) + (i * 7 + j * 3) % 11 / 20;
          if (cost < least) { least = cost; best = [v, w]; }
        });
      });
      return best;
    }
    WORDS.forEach(function (w, i) { w[1].forEach(function (x, j) { all.push([i, j, x[1]]); }); });
    order.forEach(function (item, at) {
      var best = null, least = Infinity, t, four, cost, losses;
      function key(x) { return x[0] + '.' + x[1]; }
      function tried(x) { return 4 * (used[key(x)] || 0) + (used[x[0]] || 0) / 3 + (key(x) in last && at - last[key(x)] < 7 ? 60 : 0); }
      for (t = 0; t < 900; t += 1) {
        four = [next(65), next(65), next(65), next(65)].map(function (i) { return all[i]; });
        if (four.some(function (a, i) { return four.some(function (b, j) { return j < i && (a[0] === b[0] || rivals(WORDS[a[0]][0], WORDS[b[0]][0])); }); })) continue;
        losses = four.map(function (x) { return x[2]; }).filter(function (x, i, l) { return l.indexOf(x) === i; }).length;
        cost = (losses === 3 ? 0 : 3) + sum(four.map(tried)) + next(100) / 100;
        if (losses > 1 && cost < least && spare(four)) { least = cost; best = four; }
      }
      out[item] = [best, spare(best)];
      best.forEach(function (x) { used[key(x)] = (used[key(x)] || 0) + 1; used[x[0]] = (used[x[0]] || 0) + 1; last[key(x)] = at; });
      out[item][1].forEach(function (w) { left[w] = (left[w] || 0) + 1; });
    });
    return out;
  }
  kind('A2.4.2', {
    id: 'name', q: 7, land: 3, form: 'Translate', tag: 'from the story to the word', keeps: 'one word and one loss for each scene', list: range(0, 60),
    make: function (r, item) {
      var it = (TABLES = TABLES || tables(this.order))[item], four = it[0].map(function (x) { return { word: WORDS[x[0]][0], say: WORDS[x[0]][1][x[1]][0], loss: LOSS[x[2]] }; });
      var words = four.map(function (x) { return x.word; }).concat(it[1]).sort(function (a, b) { return a.toLowerCase() < b.toLowerCase() ? -1 : 1; }), losses = ['C', 'I', 'A'].map(function (x) { return LOSS[x]; });
      function word(i) { return pick(L[i], words, four[i].word, words.map(function (w) { return [w, L[i] + ': ' + SAID[w].charAt(0).toLowerCase() + SAID[w].slice(1)]; })); }
      function lost(i) {
        return pick(L[i], losses, four[i].loss, [['confidentiality', L[i] + ': does somebody know something now who should not?'], ['integrity', L[i] + ': does something stand there now that is not true?'], ['availability', L[i] + ': is something missing now when it is needed?']]);
      }
      return {
        spec: { words: words, scenes: four.map(function (x) { return x.say; }) },
        stem: [P('In each of these four scenes something goes wrong.'), TABLE(['', 'what happens'], four.map(function (x, i) { return [L[i], x.say]; }))],
        parts: [
          part('Which word belongs to which scene? Two words are left over.', [[word(0), word(1)], [word(2), word(3)]], { why: 'Left over: ' + it[1].join(' and ') + '.' }),
          part('What is lost first in each scene?', [[lost(0), lost(1)], [lost(2), lost(3)]], { why: four.map(function (x, i) { return L[i] + ': ' + ({ confidentiality: 'others know it now', integrity: 'something is not true any more', availability: 'something is not there when it is needed' })[x.loss]; }).join('. ') + '.' })
        ]
      };
    }
  });

  // ---------- question 9: four minutes of a log, and what happened in them ----------
  // good: what people want on a good day. staff: the name that somebody tries out. big: what a flood asks for
  var LOGS = [
    { open: 'A cheese farm sells its cheese on a page.', good: ['the new summer cheese, then the basket', 'the box for the holidays, then the way to pay'], staff: 'the farmer', big: ['only the largest picture of a cow, again and again', 'a cheese called XQZZ, which nobody sells'] },
    { open: 'A rodeo sells its tickets on a page.', good: ['seats for Saturday, then the way to pay', 'the list of riders, then the tickets'], staff: 'the head of the rodeo', big: ['only the map of all seats, again and again', 'seats in row 9999, which does not exist'] },
    { open: 'A firm hires out tents on a page.', good: ['tents for the long weekend, then the order form', 'the small tents, then the way to pay'], staff: 'the owner', big: ['only the largest film about tents, again and again', 'a tent for 9999 people, which does not exist'] },
    { open: 'A school for tap dance shows its lessons on a page.', good: ['the new lesson, and then the one before it', 'lesson 1, then the form for new pupils'], staff: 'the teacher', big: ['only the longest film, again and again, and nobody watches it', 'lesson 9999, which does not exist'] },
    { open: 'A ferry line sells its tickets on a page.', good: ['the first ferry of the summer, then the way to pay', 'the price for a car, then the tickets'], staff: 'the captain', big: ['only the large map of the sea, again and again', 'a ferry to a harbour that does not exist'] },
    { open: 'A dog show puts its results on a page.', good: ['the winner, then the other places', 'the winner, then the pictures of the day'], staff: 'the judge', big: ['only the largest picture, again and again', 'the results of dog number 9999, which does not exist'] },
    { open: 'A wine grower takes bookings for a tasting on a page.', good: ['the evenings in May, then the booking form', 'the list of wines, then the way to pay'], staff: 'the wine grower', big: ['only the largest picture of the cellar, again and again', 'a wine called XQZZ, which nobody sells'] },
    { open: 'A shop hires out ball gowns on a page.', good: ['gowns for the spring ball, then the order form', 'the list of sizes, then the way to pay'], staff: 'the tailor', big: ['only the longest film of a ball, again and again', 'a gown in size 9999, which does not exist'] },
    { open: 'A course for gold panning takes bookings on a page.', good: ['the days in July, then the booking form', 'the way to the river, then the booking form'], staff: 'the guide', big: ['only the large map of the river, again and again', 'a course on day 99, which does not exist'] },
    { open: 'A page tells hang gliders how strong the wind is.', good: ['the wind on the next hill, then the weather for tomorrow', 'the wind at noon, then the picture from the hill'], staff: 'the head of the club', big: ['only the same large map, again and again', 'the wind on a hill that does not exist'] }
  ];
  var CAUSES = ['flood', 'guess', 'good day'];
  // the four minutes: F and G come from one address each, f and g from many, d is a good day. In 6 questions of 60 no minute comes from one address, in 25 one does, in 22 two do, in 7 three do
  var MINUTES = ['Fgdf', 'GFdf', 'dfgd', 'GfdF', 'Fdgd', 'FGdG', 'Gdfg', 'FGdd', 'Gdfd', 'FGgd', 'Fddg', 'fdgf', 'FGfd', 'Gfdd', 'FGFd', 'Gdgf', 'FFdg', 'GGfd'];
  kind('A2.4.2', {
    id: 'log', q: 9, land: 3, form: 'Gostan', tag: 'backwards', keeps: 'four minutes of a log', list: range(0, 60),
    make: function (r, item) {
      var at = place(this, item), s = LOGS[at % 10], types = r.shuffle(MINUTES[(at * 5 + Math.floor(at / 18)) % 18].split('')), good = r.shuffle(s.good), big = r.shuffle(s.big), guess = r.shuffle(['to be let in as ' + s.staff + ', each time with another password', 'the door for staff: always the name of ' + s.staff + ', never the same password']);
      var seen = { d: 0, f: 0, g: 0 };
      var rows = types.map(function (t) {
        var one = t === 'F' || t === 'G', sort = t.toLowerCase(), per, from;
        if (one) { from = 1; per = t === 'F' ? r.int(8, 60) * 1000 : r.int(3, 90) * 100; } else if (t === 'g') { from = r.int(4, 40) * 100; per = r.int(1, 4); } else { from = r.int(5, 40) * 500; per = r.int(2, 8); }
        seen[sort] += 1;
        return { type: sort, from: from, per: per, n: from * per, say: (sort === 'd' ? good : sort === 'f' ? big : guess)[(seen[sort] - 1) % 2] };
      });
      var alone = range(0, 4).filter(function (i) { return rows[i].from === 1; }).map(function (i) { return String(i + 1); }), bad = range(0, 4).filter(function (i) { return rows[i].type !== 'd'; }).map(function (i) { return String(i + 1); });
      var others = bad.filter(function (b) { return !has(alone, b); });
      var what = { f: 'flood', g: 'guess', d: 'good day' };
      function each(i) { var x = rows[i], m = 'Minute ' + (i + 1) + ': '; return whole('minute ' + (i + 1), x.per, [[x.n, m + 'that is the number of all requests.'], [x.from, m + (x.from === 1 ? 'this one address has sent all of them.' : 'that is the number of addresses.')], [x.n - x.from, m + 'share the requests out among the addresses.'], [x.per * 10, m + 'look at the zeros again.'], [x.per / 10, m + 'look at the zeros again.'], [x.n / 1000, m + 'are these thousands?']]); }
      function cause(i) {
        var x = rows[i], m = 'Minute ' + (i + 1) + ': ';
        return pick('minute ' + (i + 1), CAUSES, what[x.type], [['flood', m + (x.type === 'd' ? 'do these people want what the page is there for?' : 'is the server only to be kept busy, or does somebody want to get in?')], ['guess', m + 'is a password tried out here?'], ['good day', m + (x.type === 'f' ? 'does anybody need what is asked for here?' : 'does a visitor who means well need so many passwords?')]]);
      }
      return {
        spec: { rows: rows.map(function (x) { return [x.n, x.from, x.say]; }) },
        stem: [
          P(s.open + ' Here are four minutes from its log. Each of them is a **flood**, a **guess** (somebody tries out passwords) or a **good day** for the page.'),
          TABLE(['minute', 'requests', 'addresses', 'what they ask for'], rows.map(function (x, i) { return [String(i + 1), nf(x.n), nf(x.from), x.say]; }), null, true)
        ],
        parts: [
          part('How many requests come from each address, on average?', [[each(0), each(1)], [each(2), each(3)]], { why: rows.map(function (x, i) { return 'Minute ' + (i + 1) + ': ' + nf(x.n) + ' ÷ ' + nf(x.from) + ' = ' + nf(x.per); }).join('. ') + '.' }),
          part('What was it in each minute?', [[cause(0), cause(1)], [cause(2), cause(3)]], { why: rows.map(function (x, i) { return 'Minute ' + (i + 1) + ': ' + what[x.type]; }).join('. ') + '. ' + (rows.some(function (x) { return x.type === 'd'; }) && rows.some(function (x) { return x.type === 'f' && x.from > 1; }) ? 'The numbers alone do not tell a flood from a good day. What they ask for does.' : 'What they ask for tells them apart.') }),
          part('In which minutes would it be enough to shut out one address? Type their numbers, or none.', [[
            setOf('one address is enough', alone, [[['none'], 'Is there a minute in which all requests come from one address?'], [bad, 'How many addresses would you have to shut out in each of these minutes?'], [range(0, 4).filter(function (i) { return rows[i].type === 'f'; }).map(function (i) { return String(i + 1); }), 'Look at the addresses, and not at what they ask for.'], [range(0, 4).filter(function (i) { return rows[i].type === 'g'; }).map(function (i) { return String(i + 1); }), 'Look at the addresses, and not at what they ask for.'], [range(1, 5).map(String), 'How many addresses would you have to shut out in each of these minutes?']].concat(alone.length > 1 ? alone.map(function (a) { return [[a], 'There is one more.'.replace('one more', alone.length === 2 ? 'one more' : 'more than this one')]; }) : []))
          ]], { why: (alone.length ? (alone.length === 1 ? 'In minute ' : 'In minutes ') + and(alone) + ' everything comes from one address.' : 'In no minute does everything come from one address.') + (others.length ? (others.length === 1 ? ' In minute ' : ' In minutes ') + and(others) + ' there are so many that the next one takes over at once.' : '') })
        ]
      };
    }
  });

  // ---------- question 10: one hole, one update, and four who install it ----------
  var USERS = [
    ['hotel', 'Four hotels open their doors with cards, and all four use the same program for it.'],
    ['van', 'Four vans sell ice cream and take bank cards, all with the same program.'],
    ['camp', 'Four summer camps hire their tents through the same program.'],
    ['farm', 'Four farms watch their fuel tanks with the same program.'],
    ['theatre', 'Four theatres lend each other ball gowns, and all four use the same program for it.'],
    ['ferry line', 'Four ferry lines sell their tickets with the same program.'],
    ['kennel', 'Four kennels for huskies take their bookings with the same program.'],
    ['school', 'Four schools for abseiling keep the names of their guests in the same program.'],
    ['cellar', 'Four wine cellars are kept cool by the same program.'],
    ['rodeo', 'Four rodeos count their prizes with the same program.']
  ];
  var LEFT = [1, 2, 0, 3, 1, 2, 4, 2, 1, 3, 0, 2, 3, 1, 4, 2, 0, 1, 3, 2];   // how many of the four can still be got into on the day that is asked for: none in 9 of 60, one in 15, two in 18, three in 12, four in 6
  var KINDS = ['zero-day', 'unpatched software', 'not through this hole'];
  kind('A2.4.2', {
    id: 'days', q: 10, land: 3, form: 'Why like that?', tag: 'who knows of the hole, and when', keeps: 'one hole, one update, four users', list: range(0, 60),
    make: function (r, item) {
      var at = place(this, item), s = USERS[at % 10], u = s[0], quiet = at % 3 === 1, still = LEFT[at % 20], late = at % 5 < 2 && still > 0;   // quiet: the finder tells the maker and nobody else
      var it = until(function () {
        var a = r.int(1, 12), b = quiet ? a : a + r.int(3, 20), c = b + r.int(3, 14), d, D, days;
        d = range(0, 4).map(function () { return c + r.int(1, 34); });
        if (d.some(function (x, i) { return d.indexOf(x) < i || x > 58; })) return null;
        if (late) d[r.int(0, 3)] = null;
        D = still ? c + r.int(1, 36) : Math.max.apply(null, d) + r.int(1, 8);
        if (D > 59 || has(d, D) || d.filter(function (x) { return x === null || x > D; }).length !== still) return null;
        // the break-ins: [day, which one, how]
        days = range(0, 4).map(function (i) {
          var end = d[i] === null ? 60 : d[i], out = [];
          if (!quiet) out.push([r.int(a + 1, c - 1), i, 0]);
          if (end - c > 2) out.push([r.int(c + 1, end - 1), i, 1]);
          if (d[i] !== null && d[i] < 56) out.push([r.int(d[i] + 1, 59), i, 2]);
          if (a > 4) out.push([r.int(1, a - 1), i, 2]);
          return out;
        });
        return { a: a, b: b, c: c, d: d, D: D, days: [].concat.apply([], days) };
      });
      var two = until(function () { var x = r.sample(it.days, 2); return x[0][2] !== x[1][2] && x[0][1] !== x[1][1] && x[0][0] !== x[1][0] ? x : null; }).sort(function (x, y) { return x[0] - y[0]; });
      var a = it.a, b = it.b, c = it.c, d = it.d, D = it.D, one = r.pick(range(0, 4).filter(function (i) { return d[i] !== null && d[i] - c > 1; }).concat(d[0] === null ? [1] : [0]));
      if (d[one] === null) one = d.findIndex(function (x) { return x !== null; });
      var open = range(0, 4).filter(function (i) { return d[i] === null || d[i] > D; });
      var story = quiet ? 'On day ' + a + ' somebody finds a hole in it and tells its maker, and nobody else. On **day ' + c + '** the update is out. From then on everybody can read about the hole, and some begin to use it.'
        : 'On **day ' + a + '** somebody finds a hole in it, tells nobody and begins to use it. On day ' + b + ' the maker hears of it, and on **day ' + c + '** the update is out.';
      function how(x) {
        var i = x[1], day = x[0], name = u + ' ' + L[i];
        return pick('day ' + day + ', ' + name, KINDS, KINDS[x[2]], [['zero-day', cap(name) + ': was there no update yet on day ' + day + '?' + (quiet && day < c ? ' And who knew of the hole?' : '')], ['unpatched software', cap(name) + ': on day ' + day + ', was there an update that was not installed?'], ['not through this hole', cap(name) + ': on day ' + day + ', had it installed the update, or did nobody know of the hole yet?']]);
      }
      var strip = { p: 'minutes', from: 0, to: 60, every: 10, unit: 'day', u: 0.92, head: 6, row: 5.4, rule: [[c, 'the update is out']], rows: range(0, 4).map(function (i) {
        var bars = [], end = d[i] === null ? 60 : d[i];
        if (!quiet) bars.push({ from: a, to: c, say: (c - a) * 0.92 > 13.2 ? 'zero-day' : '' });
        bars.push({ from: c, to: end, say: (end - c) * 0.92 > 16 ? 'unpatched' : '' });
        return { name: L[i], bars: bars };
      }), cap: 'When somebody can get through the hole' };
      return {
        spec: { found: a, told: b, update: c, silent: quiet, installed: d, ask: one, day: D, breaks: two.map(function (x) { return [x[0], x[1]]; }) },
        stem: [P(s[1] + ' ' + story), TABLE([u, 'installs the update'], d.map(function (x, i) { return [L[i], x === null ? 'not before day 60' : 'on day ' + x]; }))],
        parts: [
          part('For how many days was this hole in use before there was an update?', [[
            whole('days', quiet ? 0 : c - a, [[b - a, quiet ? 'Who used the hole before the update was out?' : 'Did it stop when the maker heard of it?'], [c - b, quiet ? 'Who used the hole before the update was out?' : 'Did it begin only when the maker heard of it?'], [c, quiet ? 'Who used the hole before the update was out?' : 'Count from the day on which somebody began to use it.'], [0, 'Somebody used it from day ' + a + ' on. When did the update come?']])
          ]], { why: quiet ? 'Until day ' + c + ' only the finder and the maker knew of it, and nobody used it: 0 days. So there was no zero-day attack.' : 'From day ' + a + ' to day ' + c + ': ' + c + ' − ' + a + ' = ' + (c - a) + '. Whether the maker knows of the hole changes nothing for the ' + u + 's.' }),
          part('For how many days did ' + u + ' ' + L[one] + ' leave the update lying?', [[
            whole('days', d[one] - c, [[d[one] - b, 'Could it have been installed when the maker heard of the hole?'], [d[one] - a, 'Count from the day on which the update was out.'], [d[one], 'Count from the day on which the update was out.'], [c - a, 'In those days there was nothing to install.']])
          ]], { why: 'The update was there from day ' + c + ' on, and was installed on day ' + d[one] + ': ' + d[one] + ' − ' + c + ' = ' + (d[one] - c) + '.' }),
          part('Into how many of the four can somebody get through this hole on day ' + D + '?', [[
            whole(u + 's whose hole is open', open.length, [[4 - open.length, 'These have installed it by then. How many have not?'], [4, 'Who has installed the update before day ' + D + '?'], [0, 'Who installs the update only after day ' + D + '?'], [late ? open.length - 1 : null, 'What about the one that has not installed it at all?']].filter(function (t) { return t[0] !== null; }))
          ]], { why: open.length ? (open.length === 4 ? 'None of them has installed it by day ' + D + '.' : and(open.map(function (i) { return L[i]; })) + (open.length === 1 ? ' has' : ' have') + ' not installed it by day ' + D + '.') : 'By day ' + D + ' all four have installed it.' }),
          part('Somebody breaks in, on day ' + two[0][0] + ' into ' + u + ' ' + L[two[0][1]] + ', and on day ' + two[1][0] + ' into ' + u + ' ' + L[two[1][1]] + '. What did they use?', [[how(two[0])], [how(two[1])]], { why: two.map(function (x) {
            return 'Day ' + x[0] + ', ' + L[x[1]] + ': ' + (x[2] === 0 ? 'there was no update yet, and somebody knew of the hole.' : x[2] === 1 ? 'the update had been out since day ' + c + ', and was not installed.' : x[0] < a ? 'nobody had found the hole yet.' : 'the update had been installed on day ' + d[x[1]] + ', so the hole was closed.');
          }).join(' '), show: [{ t: 'network', items: [strip] }] })
        ]
      };
    }
  });
});
