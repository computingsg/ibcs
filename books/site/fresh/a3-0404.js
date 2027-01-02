/* The fresh questions of unit A3.4.4, distributed databases. Only the page of this unit loads this script: see "Fresh questions" in site/README.md.
   This unit prints no program. tools/fresh/a3_0404.py answers each question again in its own way: it lays out every row, tries every
   set of machines and every minute, and sends each message one by one. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, seq = K.seq, P = K.P, TABLE = K.TABLE, range = K.range, nf = K.nf, total = K.sum;
  K.listings('A3.4.4', {}, {});

  function until(f) { var tries = 0, x; do { x = f(); tries += 1; if (tries > 60000) throw new Error('no question after 60,000 tries'); } while (!x); return x; }
  function has(a, x) { return a.indexOf(x) >= 0; }
  function uniq(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }); }
  function others(all, right) { return all.filter(function (x) { return x !== right; }); }
  function and(a, word) { a = a.map(String); return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' ' + (word || 'and') + ' ' + a[a.length - 1]; }
  function up(a) { return a.slice().sort(function (x, y) { return x - y; }); }
  function capital(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
  function code(t) { return '`' + t + '`'; }
  function clock(m) { return Math.floor(m / 60) + ':' + ('0' + m % 60).slice(-2); }
  function setOf(label, right, wrong) { var f = seq(label, right, wrong); f.set = true; return f; }   // a row whose order does not count
  var WORD = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];

  // ---------- question 2: three things that people ask, and the machines that they wake ----------
  // The rule by range wants the year, the rule by list wants the town, and the rule by hash wants the number of the plate
  var TOWNS = ['Basel', 'Bergen', 'Ghent', 'Graz', 'Lille', 'Malaga', 'Porto', 'Turin'];
  function homeOf(homes, x) { // the machine of a year or a town by rule 1. The last one of a list takes all other towns
    for (var i = 0; i < homes.length; i++) if (typeof x === 'number' ? homes[i][0] <= x && x <= homes[i][1] : has(homes[i], x)) return i;
    return homes.length - 1;
  }
  function wakes(ask, homes, m) { // [by rule 1, by rule 2], at worst
    var left = (ask.no || []).map(function (p) { return p % m; }), at = (ask.by || []).map(function (x) { return homeOf(homes, x); });
    return [ask.a === 'oldest' ? 1 : ask.a === 'span' ? at[1] - at[0] + 1 : at.length ? uniq(at).length : m, left.length ? uniq(left).length : m];
  }
  function asked(a) {
    return {
      no: 'What does plate ' + (a.no || [])[0] + ' show?', some: 'What do plates ' + and(a.no || []) + ' show?', all: 'How many photos are there in all?', oldest: 'From which year is the oldest photo?',
      one: 'Which photos are from ' + (a.by || [])[0] + '?', span: 'Which photos are from the years ' + (a.by || []).join(' to ') + '?', two: 'Which photos are from ' + and(a.by || [], 'or') + '?',
      both: 'Who took the photo from ' + (a.by || [])[0] + ' on plate ' + (a.no || [])[0] + '?'
    }[a.a];
  }
  function often(n) { return n === 1 ? 'once' : n === 2 ? 'twice' : n + ' times'; }
  kind('A3.4.4', {
    id: 'wake', q: 2, land: 1, form: 'Compare', tag: 'what people ask', keeps: 'the same rows, two rules', list: range(0, 60),
    make: function (r, item) {
      var m = [3, 4, 3, 5, 4][item % 5], years = item % 3 !== 2, less = item % 2;            // less: the rule that gives the machines less to do on this day, 0 or 1
      var it = until(function () {
        var homes, ends, all = m * 10 * r.int(Math.ceil(63 / m), Math.floor(95 / m)), even = all / m, parts, i;
        if (years) {
          ends = up(r.sample(range(1879, 1927), m - 1));
          homes = range(0, m).map(function (k) { return [k ? ends[k - 1] + 1 : 1868, k < m - 1 ? ends[k] : 1936]; });
          if (homes.some(function (h) { return h[1] - h[0] < 8; })) return null;
        } else {
          var names = r.shuffle(TOWNS), each = range(0, m - 1).map(function () { return r.int(1, 2); });
          if (total(each) > 5) return null;
          homes = each.map(function (n) { return names.splice(0, n).sort(); }).concat([[]]);
        }
        parts = range(0, m - 1).map(function () { return 10 * r.int(3, 45); });
        parts.push(all - total(parts));
        if (parts[m - 1] < 30 || Math.max.apply(null, parts) < 1.6 * even || uniq(parts).length < m) return null;
        var any = function () { return years ? r.int(1868, 1936) : r.pick(TOWNS); }, plate = function () { return r.int(101, all); };
        var make = {
          no: function () { return { a: 'no', no: [plate()] }; },
          some: function () { var a = up(uniq([plate(), plate(), plate()])), k = uniq(a.map(function (p) { return p % m; })).length; return a.length === 3 && k < m && { a: 'some', no: a }; },
          one: function () { return { a: 'one', by: [any()] }; },
          span: function () { var a = any(), b = a + r.int(6, 24); return years && b <= 1936 && { a: 'span', by: [a, b] }; },
          two: function () { var a = any(), b = any(); return !years && a !== b && { a: 'two', by: [a, b].sort() }; },
          oldest: function () { return years && { a: 'oldest' }; },
          all: function () { return { a: 'all' }; },
          both: function () { return { a: 'both', no: [plate()], by: [any()] }; }
        };
        var first = r.pick(years ? ['one', 'span', 'span', 'oldest'] : ['one', 'two', 'two']), second = r.pick(['no', 'some', 'some']), third = r.pick(['all', 'both', 'all', 'both', 'span', 'two', 'some', 'one'].filter(function (x) { return x !== first && x !== second; }));
        var asks = [make[first](), make[second](), make[third]()];
        if (asks.some(function (a) { return !a; })) return null;
        asks = r.shuffle(asks);
        var n = asks.map(function (a) { return wakes(a, homes, m); }), times = r.shuffle([10 * r.int(12, 30), 10 * r.int(1, 6), r.int(1, 9)]);
        var sums = [0, 1].map(function (k) { return total(n.map(function (w, j) { return w[k] * times[j]; })); });
        if (Math.abs(sums[0] - sums[1]) < 60 || (sums[0] < sums[1] ? 0 : 1) !== less || (first === 'span' && n[asks.indexOf(asks.filter(function (a) { return a.a === 'span'; })[0])][0] === m)) return null;
        if (uniq(n.map(String)).length < 2 || asks.filter(function (a) { return a.a === 'span'; }).some(function (a) { return wakes(a, homes, m)[0] === 1 && r.bool(0.6); })) return null;
        var fresh = { no: all + r.int(2, 29), by: any() };
        if (homeOf(homes, fresh.by) === fresh.no % m) return null;
        return { homes: homes, all: all, parts: parts, asks: asks, n: n, times: times, sums: sums, fresh: fresh };
      });
      var wants = years ? 'year' : 'town', f = it.fresh, one = homeOf(it.homes, f.by), two = f.no % m, mod = code('plate mod ' + m), last = range(0, m), W = function (i, rule) { return 'Question ' + (i + 1) + ', rule ' + rule + ': '; };
      var home = function (h, i) { return years ? h.join(' to ') : i === m - 1 ? 'all other towns' : h.join(', '); };
      var boxes = it.asks.map(function (a, i) {
        var right = it.n[i], t1 = [], t2 = [], know = 'what does the rule need, and what do you know?';
        last.forEach(function (k) {
          var v = k + 1;
          t1.push([v, W(i, 1) + (a.a === 'all' ? 'does one machine know what the others have?' : a.a === 'span' ? (v < right[0] ? 'do all these years lie there?' : 'which machines have none of these years?') : a.a === 'two' ? 'where does the table put each of the two towns?' : a.a === 'oldest' ? 'which years are the oldest, and where do they lie?' : a.a === 'both' ? 'this time you know both, the ' + wants + ' and the plate. What does the rule need?' : know)]);
          t2.push([v, W(i, 2) + (a.a === 'all' ? 'does one machine know what the others have?' : a.a === 'some' ? 'divide each of the three numbers by ' + m + '. What is left over each time?' : a.a === 'both' ? 'this time you know both, the ' + wants + ' and the plate. What does the rule need?' : know)]);
        });
        return [num((i + 1) + ', by rule 1', right[0], t1), num((i + 1) + ', by rule 2', right[1], t2)];
      });
      var because = function (a) {
        var at = (a.by || []).map(function (x) { return homeOf(it.homes, x); });
        return {
          no: 'Nobody knows the ' + wants + ' before the row is found.', some: 'Left over: ' + and((a.no || []).map(function (p) { return p % m; })) + '. Nobody knows the ' + wants + 's.', all: 'Each machine knows only its own rows.',
          oldest: 'The oldest years lie on machine 0.', one: a.by && a.by[0] + ' lies on machine ' + at[0] + '. Its plates can have any number.', span: at[0] === at[1] ? 'All these years lie on machine ' + at[0] + '.' : 'These years lie on machines ' + and(range(at[0], at[1] + 1)) + '.',
          two: at[0] === at[1] ? 'Both towns lie on machine ' + at[0] + '.' : 'The towns lie on machines ' + and(up(at)) + '.', both: 'Each rule gets what it needs.'
        }[a.a];
      };
      var count = function (k) {
        var right = it.sums[k], L = 'Requests by rule ' + (k + 1) + ': ';
        return num('requests by rule ' + (k + 1), right, [[total(it.times), L + 'so often people asked. How many machines does each question wake?'], [it.sums[1 - k], L + 'did you take the numbers of rule ' + (2 - k) + '?'], [m * total(it.times), L + 'does each question wake all the machines?'], [total(it.n.map(function (w) { return w[k]; })), L + 'and how often did people ask each question?']]);
      };
      return {
        spec: { m: m, by: wants, homes: it.homes, rows: it.parts, all: it.all, fresh: [it.fresh.no, it.fresh.by], asks: it.asks, times: it.times },
        stem: [
          P('An archive keeps ' + nf(it.all) + ' old photos on plates of glass. Each plate has a number of its own, and the archive knows ' + (years ? 'from which year' : 'from which town') + ' each photo is. The rows lie on ' + WORD[m] + ' machines. Two rules can say where.'),
          P('**Rule 1, by ' + (years ? 'range' : 'list') + ':** the ' + wants + ' says on which machine, as in the table. **Rule 2, by hash:** divide the number of the plate by ' + m + '. What is left over is the machine: ' + mod + '.'),
          TABLE(['machine', wants + 's, by rule 1', 'rows by rule 1', 'rows by rule 2'], it.homes.map(function (h, i) { return [String(i), home(h, i), String(it.parts[i]), String(it.all / m)]; })),
          TABLE(['', 'people ask', 'yesterday'], it.asks.map(function (a, i) { return [String(i + 1), asked(a), often(it.times[i])]; }), 'Three questions')
        ],
        parts: [
          part('Plate ' + f.no + ' comes in, with a photo from ' + f.by + '. On which machine does its row go?', [[
            num('by rule 1', one, last.map(function (k) { return [k, 'By rule 1: where does ' + f.by + ' stand in the table?']; })),
            num('by rule 2', two, [[Math.floor(f.no / m), 'By rule 2: that is how often ' + m + ' goes in. What is left over?'], years && [f.by % m, 'By rule 2: did you divide the number of the plate, or the year?']].concat(last.map(function (k) { return [k, 'By rule 2: divide ' + f.no + ' by ' + m + '. What is left over?']; })))
          ]], { why: (years ? f.by + ' is one of the years ' + it.homes[one].join(' to ') : has(it.homes[one], f.by) ? f.by + ' stands at machine ' + one : f.by + ' is one of the other towns') + '. By rule 2: ' + f.no + ' = ' + Math.floor(f.no / m) + ' × ' + m + ' + ' + two + '.' }),
          part('You know the rules, but not the rows. At worst, how many of the ' + WORD[m] + ' machines must you ask for each question? One mark for each question.', boxes, { show: [TABLE(['', 'rule 1', 'rule 2', 'because'], it.asks.map(function (a, i) { return [String(i + 1), String(it.n[i][0]), String(it.n[i][1]), because(a)]; }))] }),
          part('A machine that is asked gets one request each time. At worst, how many requests did all the machines get yesterday? Which rule gave them less to do?', [[count(0), count(1), pick('less to do by', ['rule 1', 'rule 2'], 'rule ' + (less + 1), [['rule 1', 'Less to do by: compare your two sums.'], ['rule 2', 'Less to do by: that rule spreads the rows more evenly. But which of your two sums is smaller?']])]], {
            show: [TABLE(['', 'rule 1', 'rule 2'], it.asks.map(function (a, i) { return [String(i + 1)].concat(it.n[i].map(function (w) { return it.times[i] + ' × ' + w + ' = ' + nf(it.times[i] * w); })); }).concat([['in all', nf(it.sums[0]), nf(it.sums[1])]]))]
          })
        ]
      };
    }
  });

  // ---------- question 3: a new machine, and the rows that have to move ----------
  var GROWS = [[2, 12], [3, 12], [4, 20], [2, 6], [3, 24], [4, 40]];                          // machines before, and slots
  kind('A3.4.4', {
    id: 'grow', q: 3, land: 1, form: 'Zhng it', tag: 'a new machine', keeps: 'the same rows, by their numbers', list: range(0, 60),
    make: function (r, item) {
      var n = GROWS[item % 6][0], S = GROWS[item % 6][1], each = S / n, k = S / (n * (n + 1));   // each: slots on a machine. k: how many of them it gives away
      var it = until(function () {
        var given = range(0, n).map(function (i) { return up(r.sample(range(i * each, (i + 1) * each), k)); }), flat = [].concat.apply([], given);
        var six = up(r.sample(range(101, 999), 6)), stay = six.filter(function (x) { return x % n === x % (n + 1); }), go = six.filter(function (x) { return has(flat, x % S); });
        if (stay.length < 1 || stay.length > 3 || go.length < 1 || go.length > 3) return null;
        if (!go.some(function (x) { return has(stay, x); }) && item % 2) return null;          // a picture that the first idea leaves in its place, and the second one moves
        if (!six.some(function (x) { return !has(stay, x) && !has(go, x); })) return null;
        var still = six.filter(function (x) { return !has(go, x); });
        return { given: given, flat: flat, six: six, stay: stay, go: go, ask: r.shuffle([r.pick(go), r.pick(still)]) };
      });
      var all = S * r.pick([50, 100, 150, 200, 250, 300, 500]), moveAll = all * n / (n + 1), moveSlots = all / S * it.flat.length, news = code('number mod ' + (n + 1)), olds = code('number mod ' + n), STAY = ['stays', 'has to move'];
      var box = function (x) { var right = has(it.stay, x) ? STAY[0] : STAY[1]; return pick(String(x), STAY, right, others(STAY, right).map(function (o) { return [o, x + ': what is left over by ' + n + ', and what by ' + (n + 1) + '?']; })); };
      var slot = function (x) { var L = 'The slot of ' + x + ': '; return num('the slot of ' + x, x % S, [[Math.floor(x / S), L + 'that is how often ' + S + ' goes in. What is left over?'], [x % n, L + 'divide by ' + S + ', not by ' + n + '.'], [x % (n + 1), L + 'divide by ' + S + ', not by ' + (n + 1) + '.'], [x % 10, L + 'divide ' + x + ' by ' + S + '. What is left over?']]); };
      var moves1 = it.six.filter(function (x) { return !has(it.stay, x); });
      return {
        spec: { n: n, slots: S, given: it.given, six: it.six, ask: it.ask, all: all },
        stem: [
          P('An online map of footpaths is made of small square pictures. Each picture has a number, and its row lies on one of ' + WORD[n] + ' machines: ' + olds + ' says on which. The map grows, and machine ' + n + ' joins machines ' + and(range(0, n)) + '.'),
          P('**First idea:** ' + news + ' in place of ' + olds + '. **Second idea:** the pictures go into ' + S + ' slots from the start, and the slot is ' + code('number mod ' + S) + '. When machine ' + n + ' joins, it gets ' + WORD[k] + (k === 1 ? ' slot' : ' slots') + ' from each of the others.'),
          TABLE(['machine', 'its slots', 'it gives away'], range(0, n).map(function (i) { return [String(i), i * each + ' to ' + ((i + 1) * each - 1), (k === 1 ? 'slot ' : 'slots ') + and(it.given[i])]; }), 'The second idea')
        ],
        parts: [
          part('With the first idea, which of these six pictures have to move to another machine? One mark for the first three, and one for the others.', [it.six.slice(0, 3).map(box), it.six.slice(3).map(box)], { show: [TABLE(['picture', 'by ' + n, 'by ' + (n + 1), ''], it.six.map(function (x) { return [String(x), String(x % n), String(x % (n + 1)), has(it.stay, x) ? 'stays' : 'moves']; }), 'What is left over')] }),
          part('Now take the second idea, and the same six pictures. In which slots are two of them? Which of the six move to machine ' + n + '? Write their numbers.', [
            it.ask.map(slot),
            [setOf('pictures that move', it.go, [[moves1, 'Those move with the first idea. Now only the slots count.'], [it.stay, 'Those stay with the first idea. Now only the slots count.'], [it.flat, 'Those are slots. Which of the six pictures are in them?'], [it.six.filter(function (x) { return !has(it.go, x); }), 'Those stay. Which ones move?']])]
          ], { show: [TABLE(['picture', 'slot', ''], it.six.map(function (x) { var g = has(it.flat, x % S); return [String(x), String(x % S), g ? 'moves' : 'stays']; }))] }),
          part('The map has ' + nf(all) + ' pictures, and each slot has as many of them as any other. With the first idea ' + n + ' of every ' + (n + 1) + ' pictures have to move. How many pictures move in all?', [[
            num('first idea', moveAll, [[all / (n + 1), 'First idea: one machine more does not mean that only its share moves. How many of every ' + (n + 1) + ' have to move?'], [all, 'First idea: does no picture stay?'], [all / n, 'First idea: take ' + n + ' of every ' + (n + 1) + ' pictures.']]),
            num('second idea', moveSlots, [[all / S, 'Second idea: that is one slot. How many slots go to machine ' + n + '?'], [all / n, 'Second idea: that is one machine as it was before. How many slots go to machine ' + n + '?'], [moveAll, 'Second idea: that is what the first idea moves. How many slots go to machine ' + n + '?'], [it.flat.length, 'Second idea: those are slots. How many pictures are in them?']])
          ]], { why: 'First idea: ' + nf(all) + ' ÷ ' + (n + 1) + ' × ' + n + ' = ' + nf(moveAll) + '. Second idea: one slot has ' + nf(all) + ' ÷ ' + S + ' = ' + nf(all / S) + ' pictures, and ' + it.flat.length + ' slots move, so ' + nf(moveSlots) + '.' })
        ]
      };
    }
  });

  // ---------- question 4: all towns or none of them, and one that falls silent ----------
  var ANSWERS = ['every town has said yes', 'a town has said no', 'an answer is missing'];
  kind('A3.4.4', {
    id: 'silent', q: 4, land: 2, form: 'Predict', tag: 'when somebody falls silent', keeps: 'all towns, or none of them', list: range(0, 60),
    make: function (r, item) {
      var day = ['yes', 'no', 'yes', 'silent', 'yes', 'late'][item % 6], n = 3 + Math.floor(item / 6) % 2, towns = 'ABCD'.slice(0, n).split(''), go = day === 'yes';
      var it = until(function () {
        var start = 60 * r.int(9, 16) + 5 * r.int(0, 9), at = r.sample(range(1, 10), n), odd = go ? [] : r.sample(range(0, n), day === 'no' && n === 4 && r.bool(0.4) ? 2 : 1);
        var says = towns.map(function (t, i) { return !has(odd, i) ? ['yes', start + at[i]] : day === 'no' ? ['no', start + at[i]] : day === 'late' ? ['yes', start + r.int(11, 15)] : null; });
        var quiet = up(r.sample(range(0, n), r.pick(n === 3 ? [1, 1, 2] : [1, 2, 2, 3])));      // the towns whose "done" does not come, on a day on which all say yes
        return { start: start, says: says, quiet: quiet, odd: odd };
      });
      var end = clock(it.start + 10), later = clock(it.start + 20), name = function (list) { return (list.length === 1 ? 'town ' : 'towns ') + and(list.map(function (i) { return towns[i]; })); }, loud = range(0, n).filter(function (i) { return !has(it.quiet, i); });
      var why = go ? ANSWERS[0] : day === 'no' ? ANSWERS[1] : ANSWERS[2], word = go ? 'do it' : 'leave it', day4 = go ? 4 * n : day === 'silent' ? 3 * n - 1 : 3 * n, more = r.pick(range(5, 10));
      var split = function (boxes) { return [boxes.slice(0, 2), boxes.slice(2)]; }, marks = ' One mark for towns A and B, and one for ' + name(range(2, n)) + '.';
      var SHUT = ['shut, for sure', 'not shut, for sure', 'it may be either'], MAY = ['may say yes', 'must wait for the desk'];
      var shut = towns.map(function (t, i) {
        var L = 'Town ' + t + ': ', q = has(it.quiet, i);
        return pick('town ' + t, SHUT, q ? SHUT[2] : SHUT[0], q ? [[SHUT[1], L + 'no “done” has come. Which two messages can be lost on the way?'], [SHUT[0], L + 'it has said yes. Has it said “done” too?']] : [[SHUT[1], L + 'what does its “done” mean?'], [SHUT[2], L + 'what does its “done” mean?']]);
      });
      var free = towns.map(function (t, i) {
        var L = 'Town ' + t + ': ', s = it.says[i], bound = s && s[0] === 'yes';
        return pick('town ' + t, MAY, bound ? MAY[1] : MAY[0], [[bound ? MAY[0] : MAY[1], L + (bound ? (day === 'late' && has(it.odd, i) ? 'does it know that its answer came late?' : 'nobody has told it what the desk has decided. What did it promise with its answer?') : 'has it promised the night to the desk?')]]);
      });
      var hopes = go ? [] : it.says.filter(function (s) { return s && s[0] === 'yes'; });
      var oneMore = 'tells ' + name(it.quiet) + ' once more: do it', NEXT = r.shuffle([oneMore, 'tells every town: leave it', 'asks every town again: ready?', 'counts ' + name(it.quiet) + ' as shut, and stops']);
      var answer = function (s) { return s ? s[0] : 'none, its computer is off'; };
      return {
        spec: { towns: n, start: it.start, wait: 10, says: it.says, quiet: go ? it.quiet : null, more: more },
        stem: [
          P('A steel bridge goes by road to its river. It needs one night, and it passes through towns ' + and(towns) + '. Each town has to shut its main street for that night: all of them, or none. Each town has its own database, and a program, **the desk**, asks them all.'),
          TABLE(['step', 'what happens'], [
            ['1', 'The desk asks every town: “ready?”'],
            ['2', 'Each town answers “yes” or “no”. A town that says yes keeps the night for the bridge until it hears more.'],
            ['3', 'If every town has said yes in time, the desk tells them all: “do it”. If not, it tells them all: “leave it”.'],
            ['4', 'A town that hears “do it” shuts its street in its database, and answers: “done”. Nobody answers “leave it”.']
          ], 'The rules'),
          TABLE(['town', 'its answer', 'it came at'], towns.map(function (t, i) { return [t, answer(it.says[i]), it.says[i] ? clock(it.says[i][1]) : 'never']; }), 'The desk asks at ' + clock(it.start) + ' and waits until ' + end)
        ],
        parts: [
          part('What does the desk tell every town at ' + end + ', and why?', [[
            pick('the desk says', ['do it', 'leave it'], word, [['do it', 'The desk says: has every town said yes by ' + end + '?'], ['leave it', 'The desk says: does any town say no, or nothing?']]),
            pick('because', ANSWERS, why, [[ANSWERS[0], 'Because: look at each answer, and at its time.'], [ANSWERS[1], 'Because: which town has said no?'], [ANSWERS[2], 'Because: which answer is not there at ' + end + '?']])
          ]])
        ].concat(go ? [
          part('At ' + later + ' the desk has “done” from ' + name(loud) + ', and nothing more from ' + name(it.quiet) + '. Is the street of each town shut in its database by now? Say what the desk can be sure of.' + marks, split(shut), { show: [TABLE(['town', 'its street', 'because'], towns.map(function (t, i) { return [t].concat(has(it.quiet, i) ? [SHUT[2], 'The “do it” may be lost, or its “done”.'] : [SHUT[0], 'Its “done” has come.']); }))] }),
          part('What does the desk do now?', [[pick('the desk', NEXT, oneMore, [['tells every town: leave it', 'What have the towns done that said “done”?'], ['asks every town again: ready?', 'Every town has answered that one already. Which word may be lost?'], ['counts ' + name(it.quiet) + ' as shut, and stops', 'Is it sure that the street is shut there?']])]], { why: 'All have said yes, so there is no way back. The desk says it again until “done” comes. A town that has done it already only answers once more.' })
        ] : [
          part('From ' + end + ' on, no town can hear the desk.' + (day === 'silent' ? ' The computer of ' + name(it.odd) + ' is on again, and it has never heard “ready?”.' : '') + ' A street market asks each town for its main street on the same night. May the town say yes to the market, or must it wait for the desk?' + marks, split(free), { show: [TABLE(['town', '', 'because'], towns.map(function (t, i) { var s = it.says[i]; return [t, s && s[0] === 'yes' ? MAY[1] : MAY[0], !s ? 'It has promised nothing.' : s[0] === 'no' ? 'Its own no stops the bridge.' : 'It has promised the night, and does not know what the desk has decided.']; }))] }),
          part('In how many of the ' + WORD[n] + ' databases is the main street shut for the bridge now?', [[num('databases', 0, [[hopes.length, 'So many towns have said yes. Which word must a town hear before it shuts its street?'], [n, 'Which word must a town hear before it shuts its street?'], [n - hopes.length, 'Which word must a town hear before it shuts its street?']])]], { why: 'A yes is only a promise. No town has heard “do it”.' })
        ]).concat([
          part('Count the messages from “ready?” to the last one, as if none of them gets lost. How many does this day take in all? And how many does a day take on which ' + WORD[more] + ' towns all say yes?', [[
            num('this day', day4, [[go ? 4 : 3, 'This day: one word to every town is as many messages as there are towns.'], [4 * n, 'This day: who answers “leave it”?'], [3 * n, go ? 'This day: does “done” count too?' : 'This day: has every town sent an answer?'], [2 * n, 'This day: count the words of the desk, and then the answers of the towns.'], [3 * n + 1, 'This day: count the words of the desk, and then the answers of the towns.']]),
            num(WORD[more] + ' towns', 4 * more, [[4, capital(WORD[more]) + ' towns: that is what one town gets and sends.'], [3 * more, capital(WORD[more]) + ' towns: does “done” count too?'], [2 * more, capital(WORD[more]) + ' towns: what does one town get, and what does it send?'], [more + 3, capital(WORD[more]) + ' towns: one word to every town is as many messages as there are towns.']])
          ]], { why: 'This day: ' + (go ? n + ' times “ready?”, “yes”, “do it” and “done”.' : n + ' times “ready?”, ' + (day === 'silent' ? n - 1 : n) + ' answers, and ' + n + ' times “leave it”.') + ' On a good day each town gets two messages and sends two.' })
        ])
      };
    }
  });

  // ---------- question 5: a rule for the time when the line between two gates is cut ----------
  var GATES = ['north', 'south'];
  function standsAt(cart) { return cart <= 6 ? 0 : 1; }
  kind('A3.4.4', {
    id: 'cut', q: 5, land: 2, form: 'Sabo', bug: true, tag: 'a rule for a cut line', keeps: 'one list, two gates', list: range(0, 60),
    make: function (r, item) {
      var doubles = [2, 1, 3, 2, 1, 3][item % 6], singles = doubles === 1 ? r.int(2, 3) : doubles === 2 ? r.int(1, 2) : 1;
      var it = until(function () {
        var start = 60 * r.int(9, 16) + 5 * r.int(0, 11), end = start + 5 * r.int(6, 9), carts = r.sample(range(1, 13), doubles + singles + 1), callers = r.sample(range(21, 90), 2 * doubles + singles + 1);
        var early = { at: start - r.int(3, 14), gate: r.int(0, 1), cart: carts[0], who: callers[0] }, calls = [];
        carts.slice(1).forEach(function (c, i) { if (i < doubles) { calls.push({ gate: 0, cart: c }, { gate: 1, cart: c }); } else calls.push({ gate: r.int(0, 1), cart: c }); });
        var times = up(r.sample(range(start + 2, end - 1), calls.length));
        if (times.some(function (t, i) { return i && t - times[i - 1] < 2; })) return null;
        calls = r.shuffle(calls).map(function (c, i) { return { at: times[i], gate: c.gate, cart: c.cart, who: callers[i + 1] }; });
        var two = carts.slice(1, 1 + doubles), away = calls.filter(function (c) { return standsAt(c.cart) !== c.gate; }).length, moment = r.int(times[1] + 1, end - 1);
        if (has(times, moment) || away < 1 || away === calls.length) return null;
        var list = function (gate, cart) { return calls.concat([early]).filter(function (c) { return c.cart === cart && c.at < moment && (c.gate === gate || c === early); })[0]; };
        var looks = [];
        carts.forEach(function (c) { GATES.forEach(function (g, i) { var x = list(i, c), y = list(1 - i, c); if (x || y) looks.push({ cart: c, gate: i, who: x ? x.who : null, trap: y && y !== x ? y.who : null, early: c === early.cart }); }); });
        var full = looks.filter(function (l) { return l.who && !l.early && l.trap; }), none = looks.filter(function (l) { return !l.who; }), old = looks.filter(function (l) { return l.early && l.gate !== early.gate; });
        var a = item % 3 === 0 ? old : full, b = item % 3 === 1 ? full : none;
        if (!a.length || !b.length) return null;
        a = r.pick(a); b = r.pick(b);
        if (a.cart === b.cart && a.gate === b.gate) return null;
        var end2 = function (cart) { return calls.filter(function (c) { return c.cart === cart; }).slice(-1)[0]; };
        var which = doubles === 1 ? [two[0], r.pick(carts.slice(2))] : r.sample(two, 2), x = r.pick(two);
        // the better rule changes who gets the cart in half of the questions
        var own = calls.filter(function (c) { return c.cart === x && c.gate === standsAt(x); })[0];
        if ((own === end2(x)) !== (Math.floor(item / 6) % 2 === 0)) return null;
        return { start: start, end: end, early: early, calls: calls, moment: moment, looks: r.shuffle([a, b]), which: r.shuffle(which), last: end2, two: up(two), x: x, own: own, away: away };
      });
      var who = function (n) { return n ? 'caller ' + n : 'nobody'; }, firstOf = function (cart) { return it.calls.filter(function (c) { return c.cart === cart; })[0]; };
      var look = function (l) {
        var L = 'Cart ' + l.cart + ', ' + GATES[l.gate] + ' gate: ', wrong = l.trap || r.pick(others(it.calls.map(function (c) { return c.who; }), l.who)), opts = up([l.who, wrong].filter(Boolean)), far = L + 'does this gate hear of a change at the other gate while the line is cut?';
        if (opts.length < 2) opts = up(opts.concat(r.pick(it.calls.map(function (c) { return c.who; }).concat(it.early.who).filter(function (w) { return !has(opts, w); }))));
        opts = opts.map(who).concat(['nobody']);
        return pick('cart ' + l.cart + ', ' + GATES[l.gate] + ' gate', opts, who(l.who), others(opts, who(l.who)).map(function (o) {
          return [o, l.early ? L + 'when was this cart promised? Was the line cut then?' : o === who(l.trap) ? far : o === 'nobody' ? L + 'which calls came to this gate before ' + clock(it.moment) + '?' : far];
        }));
      };
      var now = function (cart) { var a = firstOf(cart), b = it.last(cart), L = 'Cart ' + cart + ': '; return num('cart ' + cart, b.who, [[a.who, L + 'two callers have been promised it. What does the rule say about them?']].concat(it.calls.map(function (c) { return [c.who, L + 'find the lines with this cart.']; }), [[cart, L + 'the box wants the number of a caller.']])); };
      var lost = it.two.length;
      var rows = [it.early].concat(it.calls).map(function (c) { return [clock(c.at), GATES[c.gate], 'Cart ' + c.cart + ' goes to caller ' + c.who + '.']; });
      rows.splice(1, 0, [clock(it.start), 'both', 'The line is cut.']);
      rows.push([clock(it.end), 'both', 'The line is back.']);
      var X = 'Cart ' + it.x + ': ', own = it.own.who, rest = firstOf(it.x).who === own ? it.last(it.x).who : firstOf(it.x).who;
      return {
        spec: { cut: [it.start, it.end], calls: [it.early].concat(it.calls).map(function (c) { return [c.at, GATES[c.gate], c.cart, c.who]; }), moment: it.moment, looks: it.looks.map(function (l) { return [l.cart, GATES[l.gate]]; }), now: it.which, better: it.x },
        stem: [
          P('A zoo lends out handcarts at its two gates, and visitors book one by telephone for the next day. Carts 1 to 6 stand at the north gate, and carts 7 to 12 at the south gate. Each gate has the whole list, and sends each change to the other one.'),
          P('For the time when the line between the gates is cut, somebody has written this rule: **Each gate goes on as before. When the line is back, the later change counts.**'),
          TABLE(['time', 'gate', 'what happens'], rows, 'One day')
        ],
        parts: [
          part('It is ' + clock(it.moment) + '. Who has each of these carts in the list of that gate?', [it.looks.map(look)], { why: 'While the line is cut, a gate knows its own calls, and everything from before ' + clock(it.start) + '.' }),
          part('The line is back, and the rule has made both lists the same. Which caller has each of these carts now?', it.which.map(function (c) { return [now(c)]; }), { show: [TABLE(['cart', 'promised to', 'at last'], up(it.which).map(function (c) { var mine = it.calls.filter(function (x) { return x.cart === c; }); return [String(c), mine.map(function (x) { return x.who + ' at ' + clock(x.at); }).join(', '), String(it.last(c).who)]; }))] }),
          part('How many callers were promised a cart, and have none now?', [[num('callers', lost, [[2 * lost, 'Two callers were promised the same cart. Do both of them lose it?'], [it.calls.length, 'Those are all the calls while the line was cut. Who of them has lost a cart?'], [0, 'Look for a cart that was promised at both gates.']].concat(range(1, 6).map(function (k) { return [k, 'Look for carts that were promised at both gates. Who loses each of them?']; })))]], { why: (lost === 1 ? 'Cart ' + it.two[0] + ' was promised twice. The one' : 'Carts ' + and(up(it.two)) + ' were promised twice. Each time the one') + ' who called first loses it, and nobody tells them.' }),
          part('A better rule: as long as the line is cut, a gate promises only the carts that stand there. Whoever wants another cart hears: please call again later. Take the same calls once more. Who gets cart ' + it.x + '? How many callers hear “call again later”?', [[
            num('cart ' + it.x, own, [[rest, X + 'at which gate does it stand?']].concat(it.calls.map(function (c) { return [c.who, X + 'find the lines with this cart.']; }))),
            num('call again later', it.away, [[it.calls.length - it.away, 'Call again later: those callers get their cart at once.'], [it.away + 1, 'Call again later: the calls from before ' + clock(it.start) + ' do not count, because the line was working.'], [lost, 'Call again later: look at every call while the line was cut. Does the cart stand at that gate?'], [it.calls.length, 'Call again later: does no cart stand at the gate that was called?']])
          ]], { show: [TABLE(['time', 'gate', 'cart', 'answer'], it.calls.map(function (c) { return [clock(c.at), GATES[c.gate], String(c.cart), standsAt(c.cart) === c.gate ? 'caller ' + c.who : 'later']; }))] })
        ]
      };
    }
  });

  // ---------- question 6: so many machines must have a change, and so many must be asked ----------
  var SIZES = [[3, 2], [5, 3], [4, 3], [7, 4], [5, 4], [6, 4], [7, 5], [6, 5], [7, 6]], FLAGS = ['green', 'yellow', 'red'];
  function machines(n) { return n + (n === 1 ? ' machine' : ' machines'); }
  kind('A3.4.4', {
    id: 'heard', q: 6, land: 2, form: 'Why like that?', tag: 'how many machines must have heard', keeps: 'every row on every machine', list: range(0, 60),
    make: function (r, item) {
      var n = SIZES[item % 9][0], w = SIZES[item % 9][1], names = 'ABCDEFG'.slice(0, n).split(''), old = n - w;
      var it = until(function () {
        var top = r.int(9, 48), flag = {}, v;
        for (v = top - 3; v <= top; v++) flag[v] = r.pick(FLAGS.filter(function (f) { return f !== flag[v - 1]; }));
        var has1 = r.shuffle(range(0, n).map(function (i) { return i < w ? top : top - r.pick([1, 1, 2, 3]); }));
        var k = old >= 2 ? (old >= 3 && r.bool(0.3) ? 3 : 2) : 2, ask = up(r.sample(range(0, n), k)), got = ask.map(function (i) { return has1[i]; }), best = Math.max.apply(null, got);
        if (k >= n || uniq(got).length < 2) return null;                                          // the machines that answer do not say the same
        if (old >= 2 && (best < top) !== ((item + Math.floor(item / 9)) % 3 > 0)) return null;      // in two of three of these questions nobody who answers has the newest version
        return { top: top, flag: flag, rows: has1, ask: ask, best: best };
      });
      var need = old + 1, rule = function (miss) { var a, b; do { a = r.int(1, n); b = r.int(1, n); } while ((a + b <= n) !== miss || Math.abs(a + b - n - 0.5) > 1.6 || (a === w && b === need)); return [a, b]; };
      var two = [[true, false], [false, true], [true, true], [false, false], [false, true], [true, false]][Math.floor(item / 3) % 6], rules = until(function () { var x = two.map(rule); return String(x[0]) !== String(x[1]) && x; });
      var ASK = ['can miss it', 'never misses it'];
      var byRule = function (x, i) {
        var L = 'By rule ' + 'PQ'.charAt(i) + ': ', miss = x[0] + x[1] <= n;
        return pick('by rule ' + 'PQ'.charAt(i), ASK, miss ? ASK[0] : ASK[1], [[miss ? ASK[1] : ASK[0], L + x[0] + ' of ' + n + (x[0] === 1 ? ' has' : ' have') + ' the change. How many have not, and how many are asked?']]);
      };
      var say = names.map(function (t, i) { return [t, String(it.rows[i]), it.flag[it.rows[i]]]; }), asks = it.ask.map(function (i) { return names[i]; });
      return {
        spec: { n: n, heard: w, rows: it.rows, flags: it.rows.map(function (v) { return it.flag[v]; }), ask: it.ask, rules: rules },
        stem: [
          P('A flag at each beach says if it is safe to swim: green, yellow or red. Each beach is a row with a version number, and each row stands on all ' + WORD[n] + ' machines. A change counts as soon as ' + WORD[w] + ' machines have it. The others hear of it when they can.'),
          P('Somebody who asks several machines takes the answer with the highest version.'),
          TABLE(['machine', 'version', 'flag'], say, 'The row of one beach')
        ],
        parts: [
          part('Somebody asks only machines ' + and(asks) + '. Which version do they take, and which flag is that?', [[
            num('the version', it.best, [[it.top, 'The version: does one of these machines have it? A copy can be behind.']].concat(uniq(it.rows).map(function (v) { return [v, 'The version: compare the answers of machines ' + and(asks) + '.']; }))),
            pick('the flag', FLAGS, it.flag[it.best], others(FLAGS, it.flag[it.best]).map(function (f) { return [f, 'The flag: in the table, which flag belongs to your version?']; }))
          ]], { why: it.best < it.top ? 'The newest version is ' + it.top + ', but none of these machines has it. So the answer is old.' : 'This time one of them has the newest version.' }),
          part('At least how many machines must one ask, to be sure to meet the newest version, whichever machines answer?', [[num('machines', need, [[old, 'So many have not heard of the change. Could somebody meet just these?'], [w, 'So many have heard of the change. How many have not?'], [n, 'That is always enough. But is it the smallest number that is?'], [1, 'Could this one be a machine that has not heard of the change?'], [2, 'Could these two be machines that have not heard of the change?'], [3, 'Count the machines that have not heard of a change. Is this the smallest number that cannot miss it?']])]], { why: 'If ' + w + ' of ' + n + ' have the change, ' + old + (old === 1 ? ' has' : ' have') + ' not. Among any ' + need + ' machines, at least one has it.' }),
          part('Machines can break down. At most how many may be down at the same time, so that a change can still count? And at most how many, so that somebody who asks can still be sure?', [[
            num('for a change', old, [[w, 'For a change: so many must have it. How many can be missing?'], [w - 1, 'For a change: how many machines must be left, so that a change counts?'], [need, 'For a change: how many machines must be left, so that a change counts?'], [n - 1, 'For a change: is one machine enough, so that a change counts?'], [0, 'For a change: do all the machines have to hear of it?']]),
            num('for a sure answer', w - 1, [[need, 'For a sure answer: so many must answer. How many can be missing?'], [old, 'For a sure answer: how many machines must answer? Look at the part before.'], [w, 'For a sure answer: how many machines must be left to answer?'], [n - 1, 'For a sure answer: is the answer of one machine enough?'], [0, 'For a sure answer: do all the machines have to answer?']])
          ]], { why: 'A change needs ' + w + ' of ' + n + ', so ' + old + ' may be down. A sure answer needs ' + need + ' of ' + n + ', so ' + (w - 1) + ' may be down.' }),
          part('Two other rules for the same ' + WORD[n] + ' machines. By rule P a change counts with ' + machines(rules[0][0]) + ', and one asks ' + machines(rules[0][1]) + '. By rule Q a change counts with ' + machines(rules[1][0]) + ', and one asks ' + machines(rules[1][1]) + '. Can somebody who asks miss the newest version?', [rules.map(byRule)], {
            show: [TABLE(['rule', 'have it', 'have not', 'are asked', ''], rules.map(function (x, i) { return ['PQ'.charAt(i), String(x[0]), String(n - x[0]), String(x[1]), x[0] + x[1] <= n ? 'can miss it' : 'never misses it']; }))]
          })
        ]
      };
    }
  });

  // ---------- question 8: from what people saw, back to the machines ----------
  var MOVES = [['A concert', 'hall'], ['A chess final', 'room'], ['A show of old films', 'screen'], ['A talk about comets', 'room'], ['A tango class', 'hall'], ['A kite workshop', 'room'], ['A puppet play', 'stage'], ['A yoyo contest', 'hall'], ['A flower show', 'hall'], ['A choir evening', 'stage']];
  var PROMISES = ['strong', 'causal', 'eventual'];
  var NEEDS = {
    strong: ['the last ticket for a show, sold at two desks', 'the highest bid when an auction ends', 'the money on a card, before a payment', 'if a stolen key card still opens doors', 'the pills that a patient has had today', 'if somebody is still at work on a power line', 'if a track is free for the next train', 'the last place on a course, wanted by two people'],
    causal: ['a riddle, and its solution below it', 'the replies in a group chat', 'what people write below a photo', 'a recipe, and the corrections to it', 'an invitation, and who says yes to it', 'a lost cat, and “we have found it”', 'a puzzle, and the tips that follow', 'a plan for a trip, and the votes on it'],
    eventual: ['a song, and how often it has been played', 'a drawing, and how many people like it', 'the ten most read stories of a week', 'how many people have a game', 'a new picture on somebody’s page', 'the steps of a walking club in a month', 'the stars that readers give a book', 'how many people follow a cook']
  };
  kind('A3.4.4', {
    id: 'seen', q: 8, land: 3, form: 'Gostan', tag: 'backwards', keeps: 'one change, three copies', list: range(0, 60),
    make: function (r, item) {
      var what = MOVES[item % 10], word = what[1], first = item % 3, second = (first + 1 + Math.floor(item / 3) % 2) % 3, older = Math.floor(item / 6) % 3;      // the promises of the two cases, and how many old answers more than two
      var it = until(function () {
        var from = r.int(1, 9), to = r.int(1, 9), at = 60 * r.int(10, 19) + 5 * r.int(0, 11), t = function (lo, hi) { return at + r.int(lo, hi); };
        if (from === to) return null;
        var rows = [[t(-9, -1), r.pick(['A', 'B', 'C']), from], [t(1, 12), 'A', to]], late = {};
        ['B', 'C'].forEach(function (m) {
          var a = t(1, 9), b = a + r.int(2, 8);
          late[m] = [a, b];
          rows.push([a, m, from], [b, m, to]);
        });
        range(0, older).forEach(function () { var x = r.pick(['B', 'C']); rows.push([r.int(at + 1, late[x][0] - 1), x, from]); });     // more old answers after the change
        range(0, older === 2 ? 1 : r.int(1, 2)).forEach(function (k) { var x = r.pick(['B', 'C']); rows.push(r.bool() ? [late[x][1] + r.int(1, 5), x, to] : [t(-9, -1), r.pick(['A', 'B', 'C']), from]); });
        rows.sort(function (x, y) { return x[0] - y[0]; });
        if (uniq(rows.map(function (x) { return x[0]; })).length < rows.length || has(rows.map(function (x) { return x[0]; }), at) || rows[rows.length - 1][0] - rows[0][0] > 30) return null;
        if (rows.some(function (x) { return x[0] <= at && x[2] === to; }) || String(late.B) === String(late.C)) return null;
        var wrong = rows.filter(function (x) { return x[0] > at && x[2] === from; }).length, all = rows.filter(function (x) { return x[2] === from; }).length;
        return { from: from, to: to, at: at, rows: rows, late: late, wrong: wrong, all: all };
      });
      var times = it.rows.map(function (x) { return clock(x[0]); });
      var edge = function (m, k) {                                                    // k: 0 the last old answer, 1 the first new one
        var L = m + ', ' + (k ? 'and before' : 'after') + ': ', right = clock(it.late[m][k]), ask = k ? 'when does it show ' + word + ' ' + it.to + ' for the first time?' : 'when does it show ' + word + ' ' + it.from + ' for the last time?';
        return pick(m + (k ? ', and before' : ', after'), times, right, others(times, right).map(function (x) { var row = it.rows[times.indexOf(x)]; return [x, L + (row[1] !== m ? 'look only at the lines of machine ' + m + '.' : ask)]; }));
      };
      var pool = function (p) { return r.pick(NEEDS[p]); }, cases = [pool(PROMISES[first]), pool(PROMISES[second])], rights = [PROMISES[first], PROMISES[second]];
      var choose = function (c, i) {
        var L = 'Case ' + (i + 1) + ': ', right = rights[i];
        return [pick('case ' + (i + 1), PROMISES, right, others(PROMISES, right).map(function (o) {
          return [o, L + (o === 'strong' ? (right === 'eventual' ? 'this costs waiting each time. Does it harm anybody if the answer is some minutes old?' : 'is it about the newest answer, or about what comes after what?') : right === 'strong' ? 'what goes wrong if somebody gets an old answer?' : o === 'causal' ? 'is there something that answers something else?' : 'what would a reader think who sees only the second thing?')];
        }))];
      };
      return {
        spec: { at: it.at, rows: it.rows, was: it.from, is: it.to, cases: cases },
        stem: [
          P(what[0] + ' moves from ' + word + ' ' + it.from + ' to ' + word + ' ' + it.to + '. The page that names the ' + word + ' lies on three machines, A, B and C, and each visitor gets the answer of one of them. At ' + clock(it.at) + ' the change is made on machine A, and A sends it to B and C.'),
          TABLE(['time', 'machine', 'it shows'], it.rows.map(function (x) { return [clock(x[0]), x[1], word + ' ' + x[2]]; }), 'What ' + WORD[it.rows.length] + ' visitors saw'),
          TABLE(['promise', 'what it says'], [['strong', 'Whoever reads sees the last change.'], ['causal', 'Nobody sees an answer before its question.'], ['eventual', 'Every copy gets the change in the end, and nobody promises when.']], 'Three promises about copies'),
          TABLE(['case', 'what people look at'], cases.map(function (c, i) { return [String(i + 1), capital(c)]; }), 'Two other sites')
        ],
        parts: [
          part('Between which two of these times did the change reach machine B? And machine C? One mark for each machine.', ['B', 'C'].map(function (m) { return [edge(m, 0), edge(m, 1)]; }), { why: 'B shows the old ' + word + ' at ' + clock(it.late.B[0]) + ' for the last time, and the new one at ' + clock(it.late.B[1]) + ' for the first time. For C it is ' + clock(it.late.C[0]) + ' and ' + clock(it.late.C[1]) + '.' }),
          part('How many of these answers were out of date at the moment when they were given?', [[num('answers', it.wrong, [[it.all, 'When was the change made? Was the old answer wrong before that time?'], [it.rows.length - it.all, 'Those are the answers with the new ' + word + '.'], [0, 'Look for the old ' + word + ' after ' + clock(it.at) + '.'], [it.rows.length, 'Does no answer name the right ' + word + '?']].concat(range(1, 7).map(function (k) { return [k, 'Look for the old ' + word + ' after ' + clock(it.at) + ', on every machine.']; })))]], { why: 'Out of date: ' + and(it.rows.filter(function (x) { return x[0] > it.at && x[2] === it.from; }).map(function (x) { return clock(x[0]) + ' on ' + x[1]; })) + '. So this page does not keep the strong promise.' }),
          part('Which promise is enough in each of the two cases, and no more than needed? One mark for each.', cases.map(choose), { show: [TABLE(['case', 'promise', 'because'], rights.map(function (p, i) { return [String(i + 1), p, { strong: 'An old answer does harm.', causal: 'The order is what counts.', eventual: 'An old answer harms nobody.' }[p]]; }))] })
        ]
      };
    }
  });

  // ---------- question 10: versions, or a lock ----------
  kind('A3.4.4', {
    id: 'again', q: 10, land: 3, form: 'Like that also can?', tag: 'shut the door, or look again at the end', keeps: 'several people, two rows', list: range(0, 60),
    make: function (r, item) {
      var stubborn = item % 4 === 0, turns = stubborn ? 2 + Math.floor(item / 4) % 2 : 1 + item % 2;   // stubborn: somebody tries again without opening the piece again. turns: how many changes are refused
      var it = until(function () {
        var p = up(r.sample(range(11, 99), 2)), v = [r.int(2, 9), r.int(2, 9)], start = 60 * r.int(8, 15) + r.int(0, 30), at = start, who = ['P', 'Q', 'R'], open = {}, now = v.slice(), rows = [], out = 0, twice = false, other = false;
        if (v[0] === v[1]) return null;
        rows.push([at, 'P', 'o', 0]); open.P = [0, now[0]];
        while (rows.length < 10) {
          at += r.int(1, 5);
          var w = r.pick(who), o = open[w];
          if (!o || o[2] === 'saved' || (o[2] === 'out' && !(stubborn && !twice))) { var q = o ? (o[2] === 'out' ? o[0] : r.int(0, 1)) : r.bool(0.7) ? 0 : 1; open[w] = [q, now[q]]; rows.push([at, w, 'o', q]); continue; }
          if (o[2] === 'out') twice = true;
          var ok = o[1] === now[o[0]];
          if (ok) { if (rows.some(function (x) { return x[2] === 's' && x[3] !== o[0] && x[4]; })) other = true; now[o[0]] += 1; open[w] = [o[0], o[1], 'saved']; } else { out += 1; open[w] = [o[0], o[1], 'out']; }
          rows.push([at, w, 's', o[0], ok]);
          if (rows.filter(function (x) { return x[2] === 's'; }).length === 4) break;
        }
        var saves = rows.filter(function (x) { return x[2] === 's'; });
        if (saves.length !== 4 || out !== turns || twice !== stubborn || uniq(rows.map(function (x) { return x[1]; })).length < 3 || uniq(rows.map(function (x) { return x[3]; })).length < 2) return null;
        // somebody else wants a piece while the first one still has it
        var waits = [];
        rows.forEach(function (x, i) {
          if (x[2] !== 'o') return;
          var s = rows.slice(i).filter(function (y) { return y[2] === 's' && y[1] === x[1]; })[0];
          rows.slice(i + 1).forEach(function (y) { if (s && y[2] === 'o' && y[3] === x[3] && y[1] !== x[1] && y[0] < s[0]) waits.push([x, s, y]); });
        });
        // for the lock: only the first person who opens this piece, and the first one who comes after that
        var clean = waits.filter(function (x) { return rows.filter(function (y) { return y[3] === x[0][3]; })[0] === x[0] && rows.filter(function (y) { return y[3] === x[0][3] && y[2] === 'o' && y !== x[0]; })[0] === x[2]; });
        if (!clean.length) return null;
        var c = clean[0];
        if (c[1][0] - c[2][0] === c[2][0] - c[0][0]) return null;
        return { p: p, v: v, now: now, rows: rows, saves: saves, lock: c, start: start };
      });
      var IS = ['saved', 'refused'], seenAt = function (s) { var v = it.v.slice(), got = null; it.rows.forEach(function (x) { if (x[0] > s[0]) return; if (x === s) return; if (x[2] === 'o' && x[1] === s[1]) got = v[x[3]]; if (x[2] === 's' && x[4]) v[x[3]] += 1; }); return [got, v[s[3]]]; };
      var box = function (s) { var right = s[4] ? IS[0] : IS[1], name = clock(s[0]) + ', ' + s[1]; return pick(name, IS, right, [[others(IS, right)[0], capital(name) + ': which version of piece ' + it.p[s[3]] + ' did ' + s[1] + ' see, and which one does it have at ' + clock(s[0]) + '?']]); };
      var final = function (k) {
        var mine = it.saves.filter(function (s) { return s[3] === k; }), L = 'Piece ' + it.p[k] + ': ';
        return num('piece ' + it.p[k], it.now[k], [[it.v[k] + mine.length, L + 'does the version go up when a change is refused?'], [it.v[k], L + 'was no change of this piece saved?'], [it.v[k] + 4, L + 'each piece has a version of its own.'], [it.v[k] + it.saves.filter(function (s) { return s[4]; }).length, L + 'each piece has a version of its own.'], [it.now[1 - k], L + 'is that the version of the other piece?']].concat(range(1, 15).map(function (n) { return [n, L + 'it goes up by one with each change that is saved.']; })));
      };
      var A = it.lock[0], S = it.lock[1], B = it.lock[2], wait = S[0] - B[0];
      return {
        spec: { pieces: it.p, versions: it.v, rows: it.rows.map(function (x) { return [x[0], x[1], x[2] === 'o' ? 'opens' : 'sends', it.p[x[3]]]; }), lock: [A[0], S[0], B[0]] },
        stem: [
          P('Engineers plan a roller coaster together. Each piece of the track is a row with a version number, and whoever opens a piece sees its version. A change is saved only if the piece still has the version that its engineer saw. Then the version goes up by one. If not, the change is refused.'),
          P('At ' + clock(it.start - it.start % 60) + ' piece ' + it.p[0] + ' has version ' + it.v[0] + ', and piece ' + it.p[1] + ' has version ' + it.v[1] + '.'),
          TABLE(['time', 'engineer', 'what happens'], it.rows.map(function (x) { return [clock(x[0]), x[1], (x[2] === 'o' ? 'opens piece ' : 'sends a change of piece ') + it.p[x[3]]]; }), 'Three engineers')
        ],
        parts: [
          part('Which of the four changes are saved, and which are refused? One mark for the first two, and one for the others.', [it.saves.slice(0, 2).map(box), it.saves.slice(2).map(box)], { show: [TABLE(['', 'version seen', 'version then', ''], it.saves.map(function (s) { var a = seenAt(s); return [clock(s[0]) + ', ' + s[1], String(a[0]), String(a[1]), s[4] ? 'saved' : 'refused']; }))] }),
          part('Which version does each piece have at the end?', [[final(0), final(1)]]),
          part('Another way: whoever opens a piece locks it, and the lock goes when the change is saved. Engineer ' + A[1] + ' opens piece ' + it.p[A[3]] + ' at ' + clock(A[0]) + ', and sends the change at ' + clock(S[0]) + '. How many minutes does engineer ' + B[1] + ' wait, who wants to open it at ' + clock(B[0]) + '?', [[num('minutes', wait, [[S[0] - A[0], 'So long is the piece locked. When does engineer ' + B[1] + ' come?'], [B[0] - A[0], 'That is the time before engineer ' + B[1] + ' comes. When does the lock go?'], [0, 'Can two people open a piece that is locked?']])]], { why: 'From ' + clock(B[0]) + ' to ' + clock(S[0]) + '. With the lock nobody works in vain, but somebody waits.' })
        ]
      };
    }
  });
});
