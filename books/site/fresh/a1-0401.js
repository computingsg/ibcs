/* The fresh questions of unit A1.4.1, Interpreters, compilers, JIT and bytecode. Only the page of this unit loads this script: see "Fresh questions" in site/README.md.
   tools/fresh/a1_0401.py answers each question again: with code/rule_book.py, by counting every step and every photo one by one, and by running the small programs in Python. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, P = K.P, TABLE = K.TABLE, range = K.range, sum = K.sum, nf = K.nf;
  K.listings('A1.4.1', {}, {});

  function until(f) { var tries = 0, x; do { x = f(); tries += 1; if (tries > 60000) throw new Error('no question after 60,000 tries'); } while (!x); return x; }
  function ands(list) { return list.length < 2 ? list.join('') : list.slice(0, -1).join(', ') + ' and ' + list[list.length - 1]; }
  function turned(list, by) { return list.map(function (x, i) { return list[(i + by) % list.length]; }); }
  function mark(f, why) { return { f: f, why: why }; }

  // ---------- question 1: a big ball of paper, and steps that come again for each piece ----------
  // On the day, way C is done sooner in 30 of the 60, and way A in 30
  kind('A1.4.1', {
    id: 'paper', q: 1, land: 1, form: 'Trace', tag: 'the loop', keeps: 'the three ways', list: range(0, 60),
    make: function (r, item) {
      var it = until(function () {
        var lines = r.int(5, 8), top = r.int(2, 3), len = r.int(2, 4), n = r.pick([3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 20, 30]), say = r.pick([5, 6, 8, 10, 12, 15]), write = r.pick([20, 25, 30, 35, 40, 45, 50, 60]), fold = r.pick([10, 12, 15, 20, 25, 30]);
        if (top + len > lines || (n - 1) * say === write || ((n - 1) * say > write) !== (item % 2 === 0)) return null;
        return { lines: lines, top: top, end: top + len - 1, len: len, n: n, say: say, write: write, fold: fold };
      });
      var L = it.lines, n = it.n, rest = L - it.len, done = rest + it.len * n, A = done * (it.say + it.fold), B = done * it.fold, C = L * it.say + it.len * it.write + done * it.fold, loop = it.len === 2 ? 'Steps ' + it.top + ' and ' + it.end : 'Steps ' + it.top + ' to ' + it.end;
      return {
        spec: { lines: L, loop: [it.top, it.end], pieces: n, say: it.say, write: it.write, fold: it.fold },
        stem: [P('A club folds a big ball out of ' + n + ' equal pieces of paper. The page of instructions has ' + L + ' steps in Japanese, and only one member reads Japanese. ' + loop + ' are done for each of the ' + n + ' pieces, and the other steps only once. To say a step in English takes ' + it.say + ' seconds, to write it takes ' + it.write + ', and to fold it takes ' + it.fold + '.'),
          P('**Way A:** the member says each step when it is needed, every time.'), P('**Way B:** the evening before, the member writes every step of the page in English. On the day nobody has to say anything.'), P('**Way C:** the first time, a step is said, as in way A. The second time, the member writes it on a card in place of saying it. From then on everybody reads the card.')],
        parts: [
          part('Count for the whole ball. Reading a step in English takes no time.', [
            mark([num('steps folded, the same in all three ways', done, [[L, 'Folded: that is the number of steps on the page. Some of them come again for each piece.'], [L * n, 'Folded: do all the steps come again for each piece?'], [it.len * n, 'Folded: the steps outside the loop count as well.'], [it.len * (n - 1) + L + it.len, 'Folded: how often does the loop run?']])], rest + ' + ' + it.len + ' × ' + n + ' = ' + done + ' steps.'),
            mark([num('way A: steps said', done, [[L, 'Way A: nothing is written down. What happens when a step comes again?'], [it.len * n, 'Way A: the steps outside the loop are said as well.']]), num('way A: time on the day', A, [[done * it.say, 'Way A: that is the saying alone. The folding takes time too.'], [B, 'Way A: that is the folding alone. The saying takes time too.'], [L * (it.say + it.fold), 'Way A: that is every step of the page once.']], { u: 's' })], 'Way A: ' + done + ' × (' + it.say + ' + ' + it.fold + ') = ' + nf(A) + ' s.'),
            mark([num('way B: steps written', L, [[done, 'Way B: a step that comes again is on the paper already.'], [it.len, 'Way B: does the member know the evening before which steps are needed?'], [0, 'Way B: what does the member do the evening before?']]), num('way B: time on the day', B, [[B + L * it.write, 'Way B: the writing was done the evening before.'], [L * it.fold, 'Way B: that is every step of the page once.'], [A, 'Way B: that is way A. Who has to say anything on the day?']], { u: 's' })], 'Way B: ' + done + ' × ' + it.fold + ' = ' + nf(B) + ' s.'),
            mark([num('way C: steps said', L, [[done, 'Way C: that is way A. When does the member stop saying a step?'], [rest, 'Way C: how does a step of the loop go the first time?'], [it.len, 'Way C: the steps outside the loop are said as well.']]), num('way C: steps written', it.len, [[L, 'Way C: that is way B. When does a step get a card?'], [it.len * n, 'Way C: one card is enough for a step.'], [it.len * (n - 1), 'Way C: one card is enough for a step.'], [0, 'Way C: does no step come for a second time?']]),
              num('way C: time on the day', C, [[A, 'Way C: that is way A.'], [B, 'Way C: that is way B.'], [L * it.say + it.len * it.write, 'Way C: the folding takes time too.'], [L * it.say + B, 'Way C: the writing takes time on the day.'], [it.len * it.write + B, 'Way C: the saying takes time too.']], { u: 's' })], 'Way C: ' + L + ' × ' + it.say + ' + ' + it.len + ' × ' + it.write + ' + ' + done + ' × ' + it.fold + ' = ' + nf(C) + ' s.')]),
          part('Look at the card of step ' + it.top + ', and then at the whole day.', [[num('pieces that come after the second one, all with this card', n - 2, [[n - 1, 'The card: do not count the second piece, for which the card was written.'], [n, 'The card: that is the number of all the pieces.'], [1, 'The card: does nobody need it after the third piece?']]),
            pick('sooner done on the day', ['way A', 'way C'], C < A ? 'way C' : 'way A', [[C < A ? 'way A' : 'way C', 'The day: compare the two times from above.']])]], { why: 'In way A, each step of the loop is said another ' + (n - 1) + ' times, and that takes ' + (n - 1) + ' × ' + it.say + ' = ' + nf((n - 1) * it.say) + ' s. Way C writes it once in ' + it.write + ' s.' })
        ]
      };
    }
  });

  // ---------- question 2: photos of a glacier, and the number from which a compiler pays ----------
  // Each of the two jobs is for the interpreter in 30 and for the compiler in 30, in all four pairs. In 20 both versions are equal at the photo before
  kind('A1.4.1', {
    id: 'glacier', q: 2, land: 1, form: 'Compare', tag: 'the number of games', keeps: 'two ways, one program', list: range(0, 60),
    make: function (r, item) {
      var few = [item % 2 === 0, Math.floor(item / 2) % 2 === 0], tie = item % 3 === 0, it = until(function () {
        var a = r.int(6, 30), b = r.int(1, 5), c = r.pick([45, 60, 75, 90, 120, 150, 180, 200, 240, 300, 360, 400, 480, 600]), k = Math.floor(c / (a - b)) + 1, one = r.int(3, 160), day = r.pick([2, 3, 4, 6, 8]), days = r.int(3, 90), n = r.pick([5, 10, 15, 20, 30, 40, 50]);
        if (a - b < 4 || (c % (a - b) === 0) !== tie || k < 8 || k > 90 || n >= k + 5 || 4 * n < k || Math.abs(one - k) < 3 || Math.abs(day * days - k) < 3 || one > 4 * k || day * days > 8 * k) return null;
        return (one < k) === few[0] && (day * days < k) === few[1] ? { a: a, b: b, c: c, k: k, one: one, day: day, days: days, n: n } : null;
      });
      var a = it.a, b = it.b, c = it.c, k = it.k, save = a - b, WAYS = ['interpreted', 'compiled'];
      function two(name, f, wrong) { return [it.n, 2 * it.n].map(function (n) { return num(name + ', ' + n + ' photos', f(n), wrong(n), { u: 's' }); }); }
      function job(label, n) { var fast = n < k ? 0 : 1; return pick(label, WAYS, WAYS[fast], [[WAYS[1 - fast], 'This job: how many photos are there? Compare that number with the one from above.']]); }
      return {
        spec: { interpreted: a, compiled: b, compiler: c, photos: [it.n, 2 * it.n], jobs: [it.one, [it.day, it.days]] },
        stem: [P('A program measures in a photo how far a glacier has melted. An interpreter needs ' + a + ' seconds for each photo. A compiler needs ' + c + ' seconds to translate the program, once. After that, the compiled program takes ' + b + (b === 1 ? ' second' : ' seconds') + ' for each photo.')],
        parts: [
          part('How long do ' + it.n + ' and ' + 2 * it.n + ' photos take in all? The time of the compiler counts as well.', [
            mark(two('interpreted', function (n) { return n * a; }, function (n) { return [[c + n * a, 'Interpreted: nothing has to be translated before.'], [c + n * b, 'Interpreted: that is the compiled program.'], [n * b, 'Interpreted: that is the time of the compiled program for each photo.']]; }), it.n + ' × ' + a + ' = ' + nf(it.n * a) + ', and ' + 2 * it.n + ' × ' + a + ' = ' + nf(2 * it.n * a) + '.'),
            mark(two('compiled', function (n) { return c + n * b; }, function (n) { return [[n * b, 'Compiled: the compiler takes time as well.'], [n * (b + c), 'Compiled: how often is the program translated?'], [n * a, 'Compiled: that is the interpreter.'], [c + n * a, 'Compiled: how long does the compiled program take for a photo?']]; }), c + ' + ' + it.n + ' × ' + b + ' = ' + nf(c + it.n * b) + ', and ' + c + ' + ' + 2 * it.n + ' × ' + b + ' = ' + nf(c + 2 * it.n * b) + '.')]),
          part('With more and more photos, one way gets ahead of the other.', [[num('the compiled program needs less time in all from photo number', k, [[k - 1, tie ? 'The number: there both take the same time.' : 'The number: there the interpreter is still ahead. Try it.'], [Math.floor(c / a) + 1, 'The number: the compiled program takes time for each photo too.'], [k + 1, 'The number: is it not ahead one photo before?'], [c, 'The number: that is the time of the compiler. How much does each photo save?'], [save, 'The number: that is how many seconds each photo saves.']])]],
            { why: 'Each photo saves ' + a + ' \u2212 ' + b + ' = ' + save + ' s. So ' + (k - 1) + ' photos save ' + (k - 1) + ' × ' + save + ' = ' + nf((k - 1) * save) + ' s, and ' + k + ' save ' + k + ' × ' + save + ' = ' + nf(k * save) + ' s. The compiler takes ' + c + ' s.' }),
          part('Two other programs take just as long, and each one is written for one job only. Which way needs less time in all?', [[job('one flight over the glacier, ' + it.one + ' photos', it.one), job('a camera on a pole, ' + it.day + ' photos a day for ' + it.days + ' days', it.day * it.days)]],
            { why: 'The first job has ' + it.one + ' photos, and the second has ' + it.day + ' × ' + it.days + ' = ' + it.day * it.days + '.' })
        ]
      };
    }
  });

  // ---------- question 3: three faults in the program of a ghost train ----------
  // Five sorts of fault: of form, while it runs, of meaning, and the first two in a line that is not reached today (form2, run2). Twelve triples of sorts, 5 times each.
  // In 20 of the 60 there is no fault of form, so the compiled version starts, and gets as far as the interpreted one
  var FAULTS = {
    form: ['a bracket is opened and never shut', 'the word `else` is spelt `esle`', 'a quotation mark is missing', 'a comma is missing between two numbers'],
    run: ['it divides by the number of children, and that is 0', 'it opens a file that is not there', 'it asks for the fifth price, and the list has four', 'it turns a typed age into a number, and the age is `ten`'],
    sense: ['a minus stands where a plus should be', 'a child pays 12, and it should be 8', 'it asks for `age > 12`, and 12 should be let in too', 'it prints GOODBYE, and it should be WELCOME']
  };
  var WHEN = ['before it runs', 'while it runs', 'not at all'], TRIPLES = [['form', 'run', 'sense'], ['run', 'sense', 'run2'], ['form', 'run', 'form2'], ['form', 'run', 'run2'], ['run', 'run', 'sense'], ['form', 'sense', 'form2'], ['form', 'sense', 'run2'], ['run', 'sense', 'sense'], ['form', 'form2', 'run2'], ['run', 'sense', 'form2'], ['run', 'run', 'run2'], ['run', 'form2', 'run2']];
  kind('A1.4.1', {
    id: 'ghost', q: 3, land: 1, form: 'Sabo', bug: true, tag: 'the faults', keeps: 'the lines, and the day', list: range(0, 60),
    make: function (r, item) {
      var three = TRIPLES[item % 12], all = r.int(10, 14), off = r.int(3, all - 3), open = range(2, all + 1).filter(function (i) { return i !== off && i !== off + 1; });
      var faults = three.map(function (sort) { var shut = /2$/.test(sort), base = sort.replace('2', ''); return { base: base, shut: shut, say: null, line: 0 }; });
      var places = r.sample(open, 3), gone = r.shuffle([off, off + 1]), texts = {};
      faults.forEach(function (f) { f.line = f.shut ? gone.pop() : places.pop(); texts[f.base] = texts[f.base] || r.shuffle(FAULTS[f.base]); f.say = texts[f.base].pop(); });
      faults.sort(function (x, y) { return x.line - y.line; });
      function when(f, compiled) { return f.base === 'sense' ? 2 : compiled ? (f.base === 'form' ? 0 : f.shut ? 2 : 1) : f.shut ? 2 : 1; }
      function ran(line) { return range(1, line).filter(function (i) { return i !== off && i !== off + 1; }).length; }   // the lines that are done before this one
      var slow = faults.filter(function (f) { return when(f, false) === 1; })[0], stop = ran(slow.line), early = faults.some(function (f) { return when(f, true) === 0; }), quick = early ? 0 : stop, left = [true, false].map(function (c) { return faults.filter(function (f) { return when(f, c) === 2; }).length; });
      function told(f) {
        return [true, false].map(function (c) {
          var w = when(f, c), name = 'line ' + f.line + ', ' + (c ? 'compiled' : 'interpreted');
          return pick(name, WHEN, WHEN[w], WHEN.map(function (x) { return [x, 'Line ' + f.line + ', ' + (c ? 'compiled: can the compiler see this fault in the form of the line? If not, does the program get to this line today?' : 'interpreted: does the program get to this line today? If so, can the interpreter do what the line says?')]; }));
        });
      }
      var slips = [[slow.line, 'Interpreted: the line with the fault is not done.'], [slow.line - 1, 'Interpreted: two lines are left out today.'], [0, 'Interpreted: which lines are done before it gets to a fault?'], [all, 'Interpreted: does it get to the end?']];
      return {
        spec: { lines: all, skipped: [off, off + 1], faults: faults.map(function (f) { return [f.line, f.say]; }) },
        stem: [P('A program with ' + all + ' lines sells the tickets of a ghost train. The lines run one after the other, but lines ' + off + ' and ' + (off + 1) + ' are only for a full train, and today the train is never full. Three faults are in the program:'), TABLE(['line', 'the fault'], faults.map(function (f) { return [String(f.line), f.say]; })),
          P('There are two versions with the same lines. One is compiled: the compiler checks the form of every line before anything runs. The other one goes to an interpreter that takes one line at a time, and looks at the next line only when it gets there.')],
        parts: [
          part('When does a message about each fault come today? After each message, somebody mends this fault and starts the program again.', faults.map(told), { show: [TABLE(['line', 'compiled', 'interpreted'], faults.map(function (f) { return [String(f.line), WHEN[when(f, true)], WHEN[when(f, false)]]; }))] }),
          part('Back to the start: nothing has been mended yet. How many lines has each version done when its first message comes?', [
            [num('compiled: lines done', quick, [[slow.line - 1, early ? 'Compiled: has the program started at all?' : 'Compiled: two lines are left out today.'], [slow.line, early ? 'Compiled: has the program started at all?' : 'Compiled: the line with the fault is not done.'], [stop, 'Compiled: has the program started at all?'], [0, 'Compiled: does the compiler find a fault here?'], [all, 'Compiled: does it get to the end?']])],
            [num('interpreted: lines done', stop, slips)]]),
          part('In the end every fault with a message has been mended. How many of the three are still there?', [[num('compiled: faults left', left[0], [[3, 'Compiled: count the faults without a message in your table.'], [2, 'Compiled: count the faults without a message in your table.'], [1, 'Compiled: count the faults without a message in your table.'], [0, 'Compiled: has every one of the three given a message?']]), num('interpreted: faults left', left[1], [[3, 'Interpreted: count the faults without a message in your table.'], [2, 'Interpreted: count the faults without a message in your table.'], [1, 'Interpreted: count the faults without a message in your table.'], [0, 'Interpreted: has every one of the three given a message?']])]],
            { why: 'No message does not mean that there is no fault. A message about the meaning never comes, and a line that is not reached keeps its fault for another day.' })
        ]
      };
    }
  });

  // ---------- question 5: when is a part of a web page worth compiling? ----------
  // Each of the three rules is the best one for the page in 20 of the 60. For the other page it is "never" in 30 and "the first time" in 30
  var RULES = ['never', 'the first time', 'the second time'];
  kind('A1.4.1', {
    id: 'lights', q: 5, land: 2, form: 'Like that also can?', tag: 'the rule', keeps: 'translate again, or keep it', list: range(0, 60),
    make: function (r, item) {
      var want = item % 3, often = Math.floor(item / 3) % 2 ? 400 : 2, it = until(function () {
        var i = r.int(4, 12), b = r.int(1, 3), c = r.pick([15, 20, 24, 25, 30, 35, 40, 50, 60]), cold = r.int(2, 60), hot = r.int(3, 30), k = r.pick([3, 4, 5, 6, 8, 10, 12, 15, 20, 25, 30, 40, 50]), all = cold + hot * k;
        var t = [all * i, (cold + hot) * c + all * b, (cold + hot) * i + hot * c + hot * (k - 1) * b], best = t.indexOf(Math.min.apply(null, t)), rest = t.filter(function (x, j) { return j !== best; });
        return best === want && Math.min.apply(null, rest) - t[best] >= 20 && i - b > 1 && c + 2 * b > 2 * i + 1 && c + b > i + 1 ? { i: i, b: b, c: c, cold: cold, hot: hot, k: k, all: all, t: t } : null;
      });
      var i = it.i, b = it.b, c = it.c, cold = it.cold, hot = it.hot, k = it.k, all = it.all, t = it.t, parts = cold + hot, M = r.int(10, 80), other = often === 2 ? 0 : 1;
      function best(label, at, hint) { return pick(label, RULES, RULES[at], RULES.map(function (x) { return [x, hint]; })); }
      return {
        spec: { interpret: i, compile: c, run: b, parts: [[cold, 1], [hot, k]], other: [M, often] },
        stem: [P('A web page draws the northern lights. Its program has ' + parts + ' parts: ' + cold + ' of them run once, and ' + hot + ' run ' + k + ' times each. To interpret a part takes ' + i + ' ms each time. To compile a part takes ' + c + ' ms, once, and then it runs in ' + b + ' ms each time.'),
          P('When does the browser compile a part? It can follow one of three rules:'), P('**Never:** every part is interpreted, every time.'), P('**The first time:** a part is compiled before its first run.'), P('**The second time:** the first run of a part is interpreted. When the part comes again, it is compiled, and from then on the compiled part runs.')],
        parts: [
          part('How long does the page take in all with each rule? The compiling counts as well.', [
            mark([num('never', t[0], [[parts * i, 'Never: that is one run of each part.'], [all * b, 'Never: nothing is compiled here.'], [t[1], 'Never: that is the rule “the first time”.'], [t[2], 'Never: that is the rule “the second time”.']], { u: 'ms' })], cold + ' + ' + hot + ' × ' + k + ' = ' + nf(all) + ' runs, and ' + nf(all) + ' × ' + i + ' = ' + nf(t[0]) + ' ms.'),
            mark([num('the first time', t[1], [[parts * c, 'The first time: the compiled parts have to run as well.'], [all * b, 'The first time: the compiling takes time as well.'], [parts * (c + b), 'The first time: that is one run of each part.'], [all * (c + b), 'The first time: how often is a part compiled?'], [t[0], 'The first time: that is the rule “never”.'], [t[2], 'The first time: that is the rule “the second time”.']], { u: 'ms' })], parts + ' × ' + c + ' + ' + nf(all) + ' × ' + b + ' = ' + nf(t[1]) + ' ms.'),
            mark([num('the second time', t[2], [[t[0], 'The second time: that is the rule “never”.'], [t[1], 'The second time: that is the rule “the first time”.'], [cold * i + hot * (c + k * b), 'The second time: the first run of every part is interpreted.'], [parts * i + hot * (c + k * b), 'The second time: how many runs are left for a compiled part?'], [parts * i + hot * c, 'The second time: the compiled parts have to run as well.'], [parts * (i + c) + hot * (k - 1) * b, 'The second time: which parts never come again?']], { u: 'ms' })], parts + ' × ' + i + ' + ' + hot + ' × ' + c + ' + ' + hot + ' × ' + (k - 1) + ' × ' + b + ' = ' + nf(t[2]) + ' ms.')]),
          part('Which rule is the best one for this page? And which one for another page with ' + M + ' parts that all run ' + (often === 2 ? 'twice' : often + ' times') + '?', [[best('this page', want, 'This page: compare your three numbers.'), best('the other page', other, 'The other page: work out one part with each rule.')]],
            { why: often === 2 ? 'The other page, for each part: never 2 × ' + i + ' = ' + 2 * i + ' ms, the first time ' + c + ' + 2 × ' + b + ' = ' + (c + 2 * b) + ' ms, the second time ' + i + ' + ' + c + ' + ' + b + ' = ' + (i + c + b) + ' ms.'
              : 'The other page, for each part: never ' + often + ' × ' + i + ' = ' + nf(often * i) + ' ms, the first time ' + c + ' + ' + often + ' × ' + b + ' = ' + nf(c + often * b) + ' ms, the second time ' + i + ' + ' + c + ' + ' + (often - 1) + ' × ' + b + ' = ' + nf(i + c + (often - 1) * b) + ' ms.' }),
          part('Back to the first page, with the rule “the first time”. Some parts are compiled, and then they run only once.', [[num('the time for compiling these parts', cold * c, [[parts * c, 'These parts: that is the compiling of all the parts.'], [hot * c, 'These parts: that is the compiling of the parts that come again.'], [cold * (c + b), 'These parts: their run is not compiling.'], [cold * i, 'These parts: that is how long it takes to interpret them.']], { u: 'ms' })]],
            { why: cold + ' × ' + c + ' = ' + nf(cold * c) + ' ms. To interpret these parts would take ' + cold + ' × ' + i + ' = ' + nf(cold * i) + ' ms in all.' })
        ]
      };
    }
  });

  // ---------- question 6: three builds of a program, and only their times are left ----------
  // For the many pictures the JIT build is first in 30 and the one compiled before in 30. For the few it is the same build in 30, and the interpreted one in 30
  var BUILDS = ['build P', 'build Q', 'build R'], ORDERS = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
  kind('A1.4.1', {
    id: 'tunnel', q: 6, land: 2, form: 'Gostan', tag: 'backwards', keeps: 'one program, three ways', list: range(0, 60),
    make: function (r, item) {
      var order = ORDERS[(item + Math.floor(item / 6)) % 6], same = item % 2 === 0, jitMany = Math.floor(item / 2) % 2 === 0, many = r.pick([500, 1000, 2000, 5000]), it = until(function () {
        var a = r.int(12, 32) * 5, b = r.int(4, 20), before = r.int(6, 80) * 50, m = r.int(2, 5), own = r.int(6, 90) * 10, few = r.pick([6, 7, 8, 9, 10, 12, 15]);
        function total(n) { return [n * a, before + n * b, (m - 1) * a + own + (n - m + 1) * b]; }   // interpreted, compiled before, JIT
        var x = total(few), y = total(many), wy = jitMany ? 2 : 1, wx = same ? wy : 0;
        function clear(t, w) { return t.every(function (v, i) { return i === w || v - t[w] >= 30; }); }
        return clear(x, wx) && clear(y, wy) && own + b > a + 20 ? { a: a, b: b, before: before, m: m, own: own, few: few, x: x, y: y, wx: wx, wy: wy } : null;
      });
      var jit = range(1, 7).map(function (p) { return p < it.m ? it.a : p === it.m ? it.own + it.b : it.b; }), cols = [[0].concat(range(0, 6).map(function () { return it.a; })), [it.before].concat(range(0, 6).map(function () { return it.b; })), [0].concat(jit)];
      // order[i]: which of the three (interpreted, compiled before, JIT) build P, Q or R is
      var at = [0, 1, 2].map(function (w) { return order.indexOf(w); });
      function table(list) { return order.map(function (w) { return nf(list[w]); }); }
      function build(label, w, hint) { return pick(label, BUILDS, BUILDS[at[w]], BUILDS.map(function (x) { return [x, hint]; })); }
      return {
        spec: { before: order.map(function (w) { return cols[w][0]; }), times: order.map(function (w) { return cols[w].slice(1); }), ask: [it.few, many] },
        stem: [P('Three builds of one program draw the air in a wind tunnel, picture after picture. One is interpreted, one is compiled as a whole before it starts, and one has a JIT compiler. Nobody knows any more which is which. Only these times are left, in milliseconds (ms). After picture 6, each picture takes as long as picture 6.'),
          TABLE([''].concat(BUILDS), ['before the start'].concat(range(1, 7).map(function (p) { return 'picture ' + p; })).map(function (n, i) { return [n].concat(table([cols[0][i], cols[1][i], cols[2][i]])); }))],
        parts: [
          part('Which build is which?', [[build('compiled before it starts', 1, 'Compiled before: when does this build need the time for its compiler?')], [build('interpreted', 0, 'Interpreted: every line is translated again for each picture. What does that do to the times?'), build('with a JIT compiler', 2, 'JIT: it begins like an interpreter. What happens to a part that comes again and again?')]]),
          part('In one picture the JIT compiler is at work. It compiles first, and then the compiled program draws this picture already.', [[num('it is at work in picture', it.m, [[it.m - 1, 'The picture: here the times have not changed yet.'], [it.m + 1, 'The picture: here the compiled program draws already, and nothing else.'], [1, 'The picture: what comes again in the very first picture?'], [6, 'The picture: here the compiled program draws already, and nothing else.']]), num('the compiling takes', it.own, [[it.own + it.b, 'The compiling: the picture is drawn in this time as well.'], [it.own + it.b - it.a, 'The compiling: the compiled program draws this picture already.'], [it.before, 'The compiling: that is the compiler of another build.']], { u: 'ms' })]],
            { why: nf(it.own + it.b) + ' \u2212 ' + it.b + ' = ' + nf(it.own) + ' ms.' }),
          part('All three start at the same moment, and the build that is compiled as a whole has to compile first. Which build is done first?', [[pick(it.few + ' pictures', BUILDS, BUILDS[at[it.wx]], BUILDS.map(function (x) { return [x, 'The ' + it.few + ' pictures: add up what each build takes, with the time before the start.']; })), pick(nf(many) + ' pictures', BUILDS, BUILDS[at[it.wy]], BUILDS.map(function (x) { return [x, 'The ' + nf(many) + ' pictures: which builds are quick in the end, and what did each of them pay before?']; }))]],
            { show: [TABLE(['all in all, in ms'].concat(BUILDS), [[it.few + ' pictures'].concat(table(it.x)), [nf(many) + ' pictures'].concat(table(it.y))])] })
        ]
      };
    }
  });

  // ---------- question 7: four files, and the computers of four schools ----------
  // Each file, and "none", is the answer of 48 of the 240 blanks
  var FILES = ['file 1', 'file 2', 'file 3', 'file 4', 'none'], HAVE = ['nothing', 'virtual machine', 'interpreter'];
  kind('A1.4.1', {
    id: 'station', q: 7, land: 2, form: 'Can or not?', tag: 'the helpers', keeps: 'one program in four files', list: range(0, 60),
    make: function (r, item) {
      var pairs = r.shuffle([['K', 'S'], ['K', 'T'], ['M', 'S'], ['M', 'T']]), mine = pairs.slice(0, 2), free = pairs.slice(2), runs = r.shuffle(range(0, 5).filter(function (i) { return i !== item % 5; }));
      var schools = runs.map(function (f) { var p = f < 2 ? mine[f] : r.pick(free); return [p[0], p[1], HAVE[f === 2 ? 1 : f === 3 ? 2 : 0]]; }), procs = 2 + item % 4, sys = 2 + Math.floor(item / 4) % 4, all = procs * sys;
      function school(i) { return pick('school ' + (i + 1), FILES, FILES[runs[i]], FILES.map(function (x, f) { return [x, 'School ' + (i + 1) + ': ' + (f < 2 ? 'do the processor and the system both fit this file?' : f === 2 ? 'what has to be on a computer that runs bytecode?' : f === 3 ? 'what has to be on a computer that runs the source text?' : 'try the four files one by one.')]; })); }
      return {
        spec: { files: mine, schools: schools, kinds: procs, systems: sys },
        stem: [P('A program says when the space station flies over your school. It comes in four files. File 1 is machine code for a processor of kind ' + mine[0][0] + ' with the system ' + mine[0][1] + '. File 2 is machine code for a processor of kind ' + mine[1][0] + ' with the system ' + mine[1][1] + '. File 3 is bytecode, and file 4 is the source text. Four schools may use it, but nobody there is allowed to install anything:'),
          TABLE(['school', 'processor', 'system', 'installed'], schools.map(function (s, i) { return [String(i + 1)].concat(s); }))],
        parts: [
          part('Which file runs on the computers of each school?', [[school(0), school(1)], [school(2), school(3)]]),
          part('Later the program is for ' + procs + ' kinds of processor, and each kind comes with each of ' + sys + ' systems. It should run on all of them. What does that take?', [
            [num('files of machine code', all, [[procs + sys, 'Machine code: each kind of processor comes with each system.'], [procs, 'Machine code: one file is for one kind of processor with one system.'], [sys, 'Machine code: one file is for one kind of processor with one system.'], [1, 'Machine code: whose machine code would that be?']]), num('files of bytecode', 1, [[all, 'Bytecode: for which machine is bytecode written?'], [procs, 'Bytecode: for which machine is bytecode written?'], [sys, 'Bytecode: for which machine is bytecode written?'], [0, 'Bytecode: what does the virtual machine run?']])],
            [num('different virtual machines', all, [[1, 'Virtual machines: each one is a program in machine code itself.'], [procs, 'Virtual machines: each one is a program in machine code itself.'], [sys, 'Virtual machines: each one is a program in machine code itself.'], [procs + sys, 'Virtual machines: each kind of processor comes with each system.'], [0, 'Virtual machines: what runs the bytecode?']])]], { why: procs + ' × ' + sys + ' = ' + all + ' pairs of a processor and a system. Every virtual machine runs the same bytecode, so one file of it is enough.' }),
          part('Then one more kind of processor is sold, with the same ' + sys + ' systems. What is new?', [
            [num('new files of machine code', sys, [[1, 'New machine code: the new processor comes with each of the systems.'], [all + sys, 'New machine code: that is all of them, with the old ones.'], [all, 'New machine code: the old files still run.'], [0, 'New machine code: can the new processor run the old files?']]), num('new files of bytecode', 0, [[1, 'New bytecode: for which machine is bytecode written?'], [sys, 'New bytecode: for which machine is bytecode written?']])],
            [num('new virtual machines', sys, [[1, 'New virtual machines: the new processor comes with each of the systems.'], [all + sys, 'New virtual machines: that is all of them, with the old ones.'], [all, 'New virtual machines: the old ones still run.'], [0, 'New virtual machines: what runs the bytecode on the new processor?']])]], { why: 'Somebody has to write the new virtual machines once. After that, they run every program that comes as bytecode.' })
        ]
      };
    }
  });

  // ---------- question 9: what Python keeps, and what it does not ----------
  // The file that is changed is the one that was started in 21 of the 60. One, two or three imported files: 20 each
  var IMPORTS = ['scales.py', 'mail.py', 'weather.py'], FORMS = ['bytecode', 'machine code', 'source text', 'the results'];
  kind('A1.4.1', {
    id: 'bees', q: 9, land: 3, form: 'Why like that?', tag: 'the evidence', keeps: 'what Python stores', list: range(0, 60),
    make: function (r, item) {
      var n = 1 + item % 3, mods = IMPORTS.slice(0, n), own = r.int(4, 30) * 10, each = mods.map(function () { return r.int(3, 40) * 10; }), load = r.int(1, 5), loop = r.int(8, 90) * 100, changed = Math.floor(item / 3) % 3 === 0 ? -1 : (item + Math.floor(item / 9)) % n;
      var first = own + sum(each) + loop, second = own + n * load + loop, third = changed < 0 ? second : own + each[changed] + (n - 1) * load + loop, name = changed < 0 ? 'hives.py' : mods[changed], ticks = mods.map(function (m) { return '`' + m + '`'; });
      var files = ['hives.py'].concat(mods), times = [own].concat(each);
      return {
        spec: { files: files, times: times, load: load, loop: loop, changed: name },
        stem: [P('A beekeeper weighs the hives with a small computer. The program is started with `python3 hives.py`, and this file imports ' + ands(ticks) + '. Before a file can run, Python has to bring it into another form:'), TABLE(['file', 'this takes'], files.map(function (f, i) { return ['`' + f + '`', times[i] + ' ms']; })),
          P('Python keeps the new form of each imported file in a folder. Next time it loads this form in ' + load + ' ms, if the file has not been changed. It never keeps the new form of the file that was started. When all the forms are there, a loop over all the hives runs for ' + nf(loop) + ' ms.')],
        parts: [
          part('How long does the whole program take, from its start to the end of the loop? Nothing is changed between the two runs.', [
            mark([num('the first run ever', first, [[second, 'The first run: what is in the folder before it?'], [first - loop, 'The first run: the loop takes time as well.'], [first - own, 'The first run: `hives.py` needs its new form as well.'], [own + loop, 'The first run: the imported files need their new form as well.']], { u: 'ms' })], times.join(' + ') + ' + ' + nf(loop) + ' = ' + nf(first) + ' ms.'),
            mark([num('the second run', second, [[first, 'The second run: what is in the folder now?'], [n * load + loop, 'The second run: what does Python keep of the file that was started?'], [own + loop, 'The second run: it takes time to load a form from the folder.'], [(n + 1) * load + loop, 'The second run: what does Python keep of the file that was started?'], [second - loop, 'The second run: does the loop run again?'], [loop, 'The second run: is everything there at once?']], { u: 'ms' })], own + ' + ' + n + ' × ' + load + ' + ' + nf(loop) + ' = ' + nf(second) + ' ms.')]),
          part('Now the beekeeper changes one line of `' + name + '`. The loop takes as long as before.', [[num('the next run', third, [[first, 'The next run: which files have changed?'], [second, 'The next run: a changed file needs its new form again.'], [second + (changed < 0 ? own : each[changed]), changed < 0 ? 'The next run: how often does `hives.py` need a new form in one run?' : 'The next run: the old form of this file is not loaded any more.'], [second - own, 'The next run: `hives.py` needs its new form as well.']], { u: 'ms' })]],
            { why: changed < 0 ? 'Python brings `hives.py` into its new form in every run, changed or not. So nothing is different: ' + nf(third) + ' ms.' : own + ' + ' + each[changed] + (n > 1 ? ' + ' + (n - 1) + ' × ' + load : '') + ' + ' + nf(loop) + ' = ' + nf(third) + ' ms.' }),
          part('Look into the folder after the first run.', [[num('files in it', n, [[n + 1, 'The folder: is the file that was started there as well?'], [1, 'The folder: how many files were imported?'], [0, 'The folder: what does Python keep?']]), pick('each of them holds', FORMS, FORMS[0], [[FORMS[1], 'The form: which machine runs it, the processor or Python’s own one?'], [FORMS[2], 'The form: that is what the beekeeper writes.'], [FORMS[3], 'The form: was it made before the loop, or after it?']])]]),
          part('Somebody says: “The stored files make the loop quicker as well.” What do the times say?', [[num('the loop takes, in the second run', loop, [[loop - first + second, 'The loop: that would be right if the time was saved in the loop.'], [second, 'The loop: that is the whole second run.'], [0, 'The loop: does it run again?']], { u: 'ms' }), pick('saved by the folder in the second run', ['a part of the start', 'a part of the loop', 'a part of both'], 'a part of the start', [['a part of the loop', 'Saved: which numbers were different in the two runs?'], ['a part of both', 'Saved: which numbers were different in the two runs?']])]],
            { why: 'Python’s virtual machine interprets the same bytecode in both runs. Only ' + nf(first) + ' \u2212 ' + nf(second) + ' = ' + nf(first - second) + ' ms at the start are saved.' })
        ]
      };
    }
  });

  // ---------- question 10: one mistake in a line, and how far the program gets ----------
  // The misspelt name stands in the loop, in the if, in the line that is done only if it is too hot, or in the last line. That line is not reached in 15 of the 60
  var COMES = ['before the first line', 'after some of the lines', 'not at all'];
  kind('A1.4.1', {
    id: 'sauna', q: 10, land: 3, form: 'Predict', tag: 'the mistake', keeps: 'one mistake in one line', list: range(0, 60),
    make: function (r, item) {
      var way = item % 4, water = Math.floor(item / 4) % 2 === 1, wood = Math.floor(item / 8) % 2 === 1, hot = way === 2 ? false : way === 1 ? Math.floor(item / 4) % 2 === 0 : r.bool(), heats = until(function () { var n = r.int(2, 9), from = r.int(8, 13) * 5, step = r.int(3, 8), end = from + n * step, x = r.int(10, 30) * 5; return from > n * step && x > from && x !== end && (end > x) === hot && Math.abs(x - end) < 30 ? { n: n, from: from, step: step, end: end, x: x } : null; });
      var n = heats.n, from = heats.from, step = heats.step, end = heats.end, limit = heats.x;
      var lines = ['print("SAUNA OPEN")'].concat(water ? ['print("Bring water")'] : [], ['heat = ' + from, 'for minute in range(' + n + '):', '    heat = heat + ' + step, '    print(minute, heat)'], wood ? ['    print("More wood")'] : [], ['if heat > ' + limit + ':', '    print("HOT!", heat)', 'print("SAUNA SHUT", heat)']);
      var L = lines.length, first = water ? 2 : 1, each = wood ? 2 : 1, head = L - 2, body = L - 1, add = lines.indexOf('    heat = heat + ' + step) + 1, right = first + n * each + (hot ? 1 : 0) + 1;
      var bad = way === 0 ? r.pick([add, add + 1]) : way === 1 ? head : way === 2 ? body : L, got = way === 0 ? first : way === 1 ? first + n * each : way === 2 ? right : right - 1;
      var open = r.pick(range(1, L + 1).filter(function (i) { return i !== bad && /^ *print/.test(lines[i - 1]); })), ask = Math.floor(item / 2) % 2 + 1, cool = first + n * each + 1, when = way === 2 ? 2 : 1;
      function late(label, at, hint) { return pick(label, COMES, COMES[at], COMES.map(function (x) { return [x, hint]; })); }
      return {
        spec: { lines: lines, bracket: open, name: bad, minus: add, java: ask },
        stem: [P('This program is for a sauna. Count the lines that it prints itself. A message about a mistake is not one of them.'), K.LINES(lines)],
        parts: [
          part('The program as it stands', [[num('lines printed', right, [[right - 1, 'The program: go through it line by line. How often does the loop run, and is it too hot in the end?'], [right + 1, 'The program: go through it line by line. How often does the loop run, and is it too hot in the end?'], [L, 'The program: that is the number of its own lines.'], [lines.filter(function (x) { return /print/.test(x); }).length, 'The program: how often does the loop run?'], [n * each, 'The program: that is the loop alone.']])]], { why: first + ' before the loop, ' + n + ' × ' + each + ' = ' + n * each + ' in the loop, and ' + (hot ? 2 : 1) + ' after it.' }),
          part('In **version 1** the last bracket of line ' + open + ' is missing. In **version 2** line ' + bad + ' says `haet` in place of `heat`. Python runs both.', [
            [num('version 1: lines printed', 0, [[right, 'Version 1: does Python start to run a file with such a mistake in it?'], [right - 1, 'Version 1: does Python start to run a file with such a mistake in it?'], [first, 'Version 1: does Python start to run a file with such a mistake in it?'], [1, 'Version 1: does Python start to run a file with such a mistake in it?'], [got, 'Version 1: does Python start to run a file with such a mistake in it?']])],
            [num('version 2: lines printed', got, [[0, 'Version 2: `haet` could be a name. When does Python find out that it is none?'], [right, 'Version 2: does the program get to line ' + bad + '?'], [got + 1, 'Version 2: is the line with the mistake done?'], [got - 1, 'Version 2: count every line that is printed before line ' + bad + '.'], [n * each, 'Version 2: in which round of the loop is line ' + bad + ' done for the first time?']])],
            [late('the message about version 1 comes', 0, 'Version 1: Python reads the whole file before it runs the first line. What can it see there?'), late('the message about version 2 comes', when, 'Version 2: does Python get to line ' + bad + ' at all? If so, what was done before?')]],
            { why: 'Version 1 cannot be turned into bytecode, so nothing runs. ' + (way === 2 ? 'In version 2 the heat is ' + end + ' in the end, so line ' + bad + ' is never done, and nobody hears of the mistake.' : 'In version 2 Python looks for the name when it gets to line ' + bad + '.') }),
          part('Somebody writes the program in Java, line for line, with the same mistakes. In **version 3** line ' + add + ' has a minus in place of the plus.', [[num('version ' + ask + ' in Java: lines printed', 0, [[right, 'Version ' + ask + ' in Java: what does the compiler check, and when?'], [got, 'Version ' + ask + ' in Java: what does the compiler check, and when?'], [first, 'Version ' + ask + ' in Java: what does the compiler check, and when?']]), num('version 3 in Java: lines printed', cool, [[0, 'Version 3 in Java: is there anything in it that the compiler cannot read?'], [cool + 1, 'Version 3 in Java: is it too hot in the end?'], [cool - 1, 'Version 3 in Java: the last line is done in any case.']])]],
            { why: 'The compiler checks every bracket and every name before anything runs. But a minus is as good as a plus for it: the heat ends at ' + (from - n * step) + ', and no message comes.' })
        ]
      };
    }
  });
});
