/* The fresh questions of unit B1.1.4, Tracing flowcharts. Only the page of this unit loads this script: see "Fresh questions" in
   site/README.md. This unit prints no code. Its charts are data: site/chart.js walks and draws them, and tools/fresh_answers.py walks
   each one again with code/flowchart_model.py, the model that walked them for the pages. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var CHART = typeof module !== 'undefined' && module.exports ? require('../chart.js') : window.SSBD_CHART;
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, seq = K.seq, MINUS = K.MINUS, nf = K.nf, many = K.many, sum = K.sum,
    range = K.range, sameList = K.sameList, P = K.P, TABLE = K.TABLE, most111 = K.most111, count113 = K.count113, once113 = K.once113;
  K.listings('B1.1.4', {}, {});

  // flowcharts side by side: each is { d: the chart as data, cap: its name }. site/chart.js draws them
  function CHARTS(list) { return { t: 'chart', charts: list }; }
  function walk114(chart, inputs, limit) { return CHART.walk(chart, inputs || [], null, limit || 1200); }
  // the chart of the count, as the unit prints it: one pass for each form, and a form for scheme A adds 1 to votes
  function count114() {
    return {
      n: { 1: [0, 0, 'end', 'START'], 2: [0, 1, 'box', 'forms ← 0'], 3: [0, 2, 'box', 'votes ← 0'], 4: [0, 3, 'ask', 'a form is left ?'], 5: [0, 4, 'io', 'INPUT choice'],
        6: [0, 5, 'box', 'forms ← forms + 1'], 7: [0, 6, 'ask', 'choice = "A" ?'], 8: [0, 7, 'box', 'votes ← votes + 1'], 9: [4.6, 3, 'io', 'OUTPUT votes, forms'], 10: [4.6, 4, 'end', 'END'] },
      e: [['1', '2', ''], ['2', '3', ''], ['3', '4', ''], ['4', '5', 'yes'], ['4', '9', 'no'], ['5', '6', ''], ['6', '7', ''], ['7', '8', 'yes'], ['7', '4', 'no', { join: [-2.25, 6] }],
        ['8', '4', '', { via: [[0, 7.5], [-2.25, 7.5], [-2.25, 2.5]], join: [0, 2.5] }], ['9', '10', '']],
      run: { 4: 'MORE() ?' }, gap: { 2: 4.8 }
    };
  }
  var HEAD114 = ['`choice`', '`forms`', '`votes`', 'OUTPUT'];
  // the trace table of the count: one row before the loop, then one row for each form
  function counted114(pile) {
    var w = walk114(count114(), pile);
    return { walk: w, rows: CHART.table(w, '4', ['choice', 'forms', 'votes']).map(function (x) { return [String(x.choice), String(x.forms), String(x.votes), x.OUTPUT]; }) };
  }
  function pile114(r, n, votes) {   // n forms, of which `votes` say A, in a shuffled order
    return r.shuffle(range(0, n).map(function (i) { return i < votes ? 'A' : r.pick(['B', 'C', 'D']); }));
  }
  // the piles that the unit prints: a fresh question never repeats one
  var PRINTED114 = [['C', 'A', 'A', 'D', 'A'], ['A', 'D', 'A', 'A', 'C'], ['B', 'A', 'A', 'C', 'D', 'A'], ['A', 'A', 'C'], ['C', 'B', 'D']];
  function printed114(pile) { return PRINTED114.some(function (p) { return sameList(p, pile); }); }

  // ----- question 1: the same forms, counted in another order
  kind('B1.1.4', {
    id: 'order', q: 1, land: 1, form: 'Predict', tag: 'the order', keeps: 'the chart of the count', of: 60,
    make: function (r) {
      var n, votes, first, second, t1, t2, v1, v2, alike, tries = 0;
      var column = function (rows) { return rows.slice(1).map(function (x) { return Number(x[2]); }); };
      do {
        if (++tries > 5000) throw new Error('B1.1.4 order: no two orders that differ in two rows in 5,000 tries');
        n = r.pick([5, 5, 6]); votes = r.int(2, n - 2);
        first = pile114(r, n, votes); second = r.shuffle(first);
        t1 = counted114(first).rows; t2 = counted114(second).rows;
        v1 = column(t1); v2 = column(t2);
        alike = count113(v1, function (v, i) { return v === v2[i]; });
      } while (alike > n - 2 || printed114(first) || printed114(second));
      var others = second.map(function (c, i) { return count113(second.slice(0, i + 1), function (x) { return x !== 'A'; }); });
      return {
        spec: { chart: count114(), first: first, second: second },
        stem: [
          P('The chart counts the votes for scheme A. In the morning a pile of ' + n + ' forms is counted in this order: ' + first.join(', ') + '. The table shows that count. In the afternoon the same forms are counted again, in another order: ' + second.join(', ') + '.'),
          CHARTS([{ d: count114(), cap: 'The count' }]),
          TABLE(HEAD114, t1, 'The count of the morning')
        ],
        parts: [
          part('Before you trace: what the afternoon count writes', [[
            num('OUTPUT of the afternoon: `votes`', votes, [
              [n - votes, 'That is the number of forms that are not for A. `votes` counts the forms that say A.'],
              [n, 'That is the number of forms. `votes` counts only the forms that say A.']
            ]),
            num('OUTPUT of the afternoon: `forms`', n, [
              [votes, 'That is `votes`. `forms` counts every form of the pile.'],
              [n + 1, 'Box 4 is asked once more than there are forms, but box 6 runs once for each form.']
            ])
          ]], { why: 'Box 6 adds 1 for every form, and box 8 adds 1 for every form that says A. Neither box asks where in the pile a form lies, so the same forms give the same output in any order.' }),
          part('Trace the afternoon count', [[
            seq('the `votes` column after each form, from top to bottom', v2, [
              [v1, 'That is the column of the morning. Take the forms in the order of the afternoon.'],
              [range(1, n + 1), 'That is the `forms` column. `votes` grows only in a pass where the choice is A.'],
              [[0].concat(v2.slice(0, n - 1)), 'That column starts with the row before the loop. Start with the row of the first form.'],
              [others, 'Box 7 asks for A. Count the forms that say A.']
            ])
          ]], { show: [TABLE(HEAD114, t2, 'The count of the afternoon')] }),
          part('The two tables, row by row', [[
            num('how many of the ' + n + ' rows with a form have the same `votes` in both tables', alike, [
              [n, '`votes` ends the same, but on the way it differs. Compare the two columns row by row.'],
              [n - alike, 'Those are the rows in which `votes` differs.'],
              [alike + 1, 'Leave out the first row, before the loop. Count only the rows of the ' + n + ' forms.']
            ]),
            pick('the column that is the same in both tables, in every row', ['choice', 'forms', 'votes'], 'forms', [
              ['votes', 'Set the two `votes` columns side by side. Do all the rows agree?'],
              ['choice', 'The forms come in another order, so the choices differ.']
            ])
          ]], { why: '`forms` grows by 1 in every pass, whatever the form says. `votes` depends on which forms have come so far, so the two columns differ on the way and agree at the end.' })
        ]
      };
    }
  });

  // ----- question 2: three charts of one rule that look alike and are not
  function rule114(test, yes) {   // one question about support. yes: the output that the yes arrow leads down to
    var no = yes === 'pass' ? 'fail' : 'pass';
    return { n: { 1: [0, 0, 'end', 'START'], 2: [0, 1, 'io', 'INPUT support'], 3: [0, 2, 'ask', test + ' ?'], 4: [0, 3, 'io', 'OUTPUT "' + yes + '"'], 5: [3.1, 3, 'io', 'OUTPUT "' + no + '"'], 6: [0, 4, 'end', 'END'] },
      e: [['1', '2', ''], ['2', '3', ''], ['3', '4', 'yes'], ['3', '5', 'no', { via: [[3.1, 2]] }], ['4', '6', ''], ['5', '6', '', { via: [[3.1, 4]] }]] };
  }
  kind('B1.1.4', {
    id: 'rule', q: 2, land: 1, form: 'Like that also can?', tag: 'the diamond', keeps: 'the rule of 75%', of: 60,
    make: function (r) {
      var H = r.pick([64, 80, 88, 104, 112, 120, 136, 144, 152, 160]), N = H * 3 / 4, names = ['X', 'Y', 'Z'], tries = [N - 1, N, N + 1];
      // four ways of drawing the rule, and five ways of getting it wrong for one of the three numbers: [the question, where yes leads, what is wrong]
      var right = [['support ≥ ' + N, 'pass'], ['support < ' + N, 'fail'], ['support > ' + (N - 1), 'pass'], ['support ≤ ' + (N - 1), 'fail']];
      var wrong = [
        ['support > ' + N, 'pass', 'asks whether `support` is more than ' + N + '. With exactly ' + N + ' the answer is no, and it writes "fail". But "at least ' + N + '" lets ' + N + ' itself pass.'],
        ['support ≤ ' + N, 'fail', 'asks whether `support` is ' + N + ' or less, and its yes leads to "fail". So exactly ' + N + ' fails. But "at least ' + N + '" lets ' + N + ' itself pass.'],
        ['support ≥ ' + (N - 1), 'pass', 'lets a support of ' + (N - 1) + ' pass, which is one household too few.'],
        ['support < ' + (N - 1), 'fail', 'fails only a support under ' + (N - 1) + '. So ' + (N - 1) + ' itself passes, which is one household too few.'],
        ['support = ' + N, 'pass', 'passes only a support of exactly ' + N + '. With ' + (N + 1) + ' the answer is no, and it writes "fail", though ' + (N + 1) + ' is more than enough.']
      ];
      var two, bad = r.pick(wrong), three, charts, says, should, breaks, at;
      do { two = r.sample(right, 2); } while (two[0][1] === two[1][1] && r.bool(0.6));   // most often one of the right charts leads down to "pass" and the other to "fail"
      three = r.shuffle(two.concat([bad]));
      charts = three.map(function (v) { return rule114(v[0], v[1]); });
      says = charts.map(function (c) { return tries.map(function (s) { return walk114(c, [s]).outputs[0]; }); });
      should = tries.map(function (s) { return s >= N ? 'pass' : 'fail'; });
      breaks = range(0, 3).filter(function (i) { return !sameList(says[i], should); });
      at = tries.filter(function (s, k) { return says[breaks[0]][k] !== should[k]; });
      if (breaks.length !== 1 || at.length !== 1 || three[breaks[0]] !== bad) throw new Error('B1.1.4 rule: one chart breaks the rule, for one number');
      var cell = function (i, k) {
        return pick('chart ' + names[i] + ': `support` = ' + tries[k], ['pass', 'fail'], says[i][k], [[says[i][k] === 'pass' ? 'fail' : 'pass',
          'Chart ' + names[i] + ', `support` = ' + tries[k] + ': answer the question of the diamond, then follow the arrow that carries your answer. Read the output at its end.']]);
      };
      var keepers = range(0, 3).filter(function (i) { return i !== breaks[0]; }), B = names[breaks[0]];
      return {
        spec: { households: H, needed: N, tries: tries, charts: charts },
        stem: [
          P('HDB upgrades the flats of a block only if at least 75% of its eligible households vote yes. A block has ' + H + ' eligible households, so ' + N + ' must vote yes. `support` is the number that did. Three residents draw the rule as charts X, Y and Z.'),
          CHARTS(charts.map(function (c, i) { return { d: c, cap: 'Chart ' + names[i] }; }))
        ],
        parts: [
          part('What each chart writes', [0, 1, 2].map(function (i) { return [0, 1, 2].map(function (k) { return cell(i, k); }); }), {
            rule: 'One mark for each chart.',
            show: [TABLE(['`support`', 'the rule says', 'chart X', 'chart Y', 'chart Z'], tries.map(function (s, k) { return [String(s), should[k], says[0][k], says[1][k], says[2][k]]; }))],
            why: 'The arrow that goes down leads to "pass" in one chart and to "fail" in another. Read the question and both labels before you follow an arrow.'
          }),
          part('The chart that breaks the rule', [[
            pick('the chart that breaks the rule', ['chart X', 'chart Y', 'chart Z'], 'chart ' + B, keepers.map(function (i) {
              return ['chart ' + names[i], 'Chart ' + names[i] + ' writes what the rule says for all three numbers. Compare each chart with the rule, number by number.'];
            })),
            num('of the three numbers of part (a), the one for which it writes the wrong word', at[0], tries.filter(function (s) { return s !== at[0]; }).map(function (s) {
              return [s, 'For ' + s + ' the chart writes "' + says[breaks[0]][tries.indexOf(s)] + '", as the rule says.'];
            }))
          ]], { why: 'Chart ' + B + ' ' + bad[2] + ' Charts ' + names[keepers[0]] + ' and ' + names[keepers[1]] + ' ask in different ways and both keep the rule.' })
        ]
      };
    }
  });

  // ----- questions 3 and 4: a loop that counts, its two boxes changed over, and one box taken out
  function stamp114(a, test, writeFirst) {   // writeFirst: the box that writes n comes before the box that adds
    var add = ['box', 'n ← n + 1'], out = ['io', 'OUTPUT n'], four = writeFirst ? out : add, five = writeFirst ? add : out;
    return { n: { 1: [0, 0, 'end', 'START'], 2: [0, 1, 'box', 'n ← ' + a], 3: [0, 2, 'ask', test + ' ?'], 4: [0, 3, four[0], four[1]], 5: [0, 4, five[0], five[1]], 6: [2.9, 2, 'end', 'END'] },
      e: [['1', '2', ''], ['2', '3', ''], ['3', '4', 'yes'], ['3', '6', 'no'], ['4', '5', ''], ['5', '3', '', { via: [[0, 4.5], [-1.7, 4.5], [-1.7, 1.5]], join: [0, 1.5] }]], gap: { 1: 4.8 } };
  }
  // every start with every way of asking: 60 loops, each a different chart
  var LOOPS114 = (function () {
    var out = [];
    [0, 1, 4, 7, 10, 12, 15, 18, 20, 24, 27, 30, 36, 40, 45, 50, 58, 60, 72, 88].forEach(function (a) { ['<', '≤', '≠'].forEach(function (sign) { out.push([a, sign]); }); });
    return out;
  })();
  function loop114(r, item) {   // three or four passes. Never the chart of the page, which counts from 0 while n < 3
    var a = item[0], sign = item[1], passes = a === 0 && sign === '<' ? 4 : r.pick([3, 3, 4]), end = a + passes;
    return { a: a, passes: passes, test: 'n ' + sign + ' ' + (sign === '≤' ? end - 1 : end), end: end, last: end - 1 };
  }
  kind('B1.1.4', {
    id: 'stamp', q: 3, land: 1, form: 'Compare', tag: 'two boxes', keeps: 'a loop that counts in ones', list: LOOPS114,
    make: function (r, item) {
      var L = loop114(r, item), P1 = stamp114(L.a, L.test, false), R1 = stamp114(L.a, L.test, true);
      var outP = walk114(P1).outputs.map(Number), outR = walk114(R1).outputs.map(Number);
      if (outP.length !== L.passes || outR.length !== L.passes) throw new Error('B1.1.4 stamp: the loop makes ' + L.passes + ' passes');
      return {
        spec: { P: P1, R: R1 },
        stem: [
          P('A stamp prints a running number on each form. The counters try it out with chart P. Chart R is the same chart with boxes 4 and 5 in each other\'s place.'),
          CHARTS([{ d: P1, cap: 'Chart P' }, { d: R1, cap: 'Chart R' }])
        ],
        parts: [
          part('Chart P', [[seq('the outputs of chart P, in order', outP, [
            [outR, 'Which comes first in a pass of chart P: adding 1 or writing?'],
            [outP.slice(0, -1), 'With `n` = ' + L.last + ' the question of box 3 still says yes, so there is one more pass.'],
            [outP.concat([L.end + 1]), 'After each output, ask box 3 again with the new `n`. When does it say no?'],
            [[L.a].concat(outP), 'Box 4 adds before box 5 writes. Is the start ever written?']
          ])]]),
          part('Chart R', [[seq('the outputs of chart R, in order', outR, [
            [outP, 'Which comes first in a pass of chart R: adding 1 or writing?'],
            [outR.concat([L.end]), 'After the last pass the question of box 3 says no. Does chart R write again?'],
            [outR.slice(1), 'Chart R writes before it adds. What does its first pass write?']
          ])]]),
          part('The two charts, side by side', [[
            num('the number that chart R writes and chart P never does', L.a, [
              [L.end, 'Is that number in your row of chart R?'],
              [L.a + 1, 'Both charts write that number.'],
              [L.last, 'Both charts write that number.']
            ]),
            num('the number that chart P writes and chart R never does', L.end, [
              [L.a, 'Is that number in your row of chart P?'],
              [L.last, 'Both charts write that number.'],
              [L.a + 1, 'Both charts write that number.']
            ])
          ]], { why: 'Both charts make the same ' + L.passes + ' passes and reach END with `n` = ' + L.end + '. Chart P adds first, so it never writes the start, ' + L.a + '. Chart R writes first, so it never writes the last value, ' + L.end + '.' })
        ]
      };
    }
  });
  kind('B1.1.4', {
    id: 'out', q: 4, land: 1, form: 'Why like that?', tag: 'one box', keeps: 'the other boxes of the chart', list: LOOPS114,
    make: function (r, item) {
      var L = loop114(r, item), writeFirst = r.bool(), chart = stamp114(L.a, L.test, writeFirst), adds = writeFirst ? '5' : '4';
      var options = ['it writes ' + many(L.passes, 'number', 'numbers') + ' and reaches END', 'it writes nothing and reaches END', 'it writes ' + L.a + ' again and again, without end', 'it writes larger and larger numbers, without end'];
      var without = function (box) {   // the chart without one box: what it does, and n when box 3 is asked for the fourth time
        var w = walk114(CHART.withoutBox(chart, box), [], 400), asked = 0, n = null, fourth = null;
        w.steps.forEach(function (s) {
          if (s.set.n != null) n = s.set.n;
          if (s.box === '3' && ++asked === 4) fourth = n;
        });
        return { does: !w.ended ? options[2] : w.outputs.length ? options[0] : options[1], fourth: fourth };
      };
      var field = function (box, name) {
        var d = without(box), here = 'Chart ' + name + ': ', wrong = [];
        if (box === adds) wrong.push([options[3], here + 'which box makes `n` larger? Look for it in chart ' + name + '.'], [options[0], here + 'look at the question of box 3. Which box could ever make it say no?']);
        else wrong.push([options[0], here + 'which box writes a number? Look for it in chart ' + name + '.'], [options[2], here + 'the box that adds is still there, so `n` grows in every pass. And which box writes?']);
        options.forEach(function (o) { wrong.push([o, here + 'follow three passes with a finger. What is written, and does `n` change?']); });
        return [
          pick('what chart ' + name + ' does', options, d.does, wrong),
          num('chart ' + name + ': `n` when box 3 is asked for the fourth time', d.fourth, box === adds
            ? [[L.a + 3, here + 'is the box that adds still in the chart?'], [L.a + 1, here + 'is the box that adds still in the chart?'], [L.a + 4, here + 'is the box that adds still in the chart?']]
            : [[L.a, here + 'the box that adds is still there. How many passes are done when box 3 is asked for the fourth time?'], [L.a + 4, here + 'box 3 is asked once before the first pass. How many passes are done at the fourth asking?'],
              [L.a + 2, here + 'box 3 is asked once before the first pass. How many passes are done at the fourth asking?']])
        ];
      };
      var whyOf = function (box) {
        return box === adds ? 'Without the box that adds, `n` stays at ' + L.a + '. The question of box 3 says yes every time, so the flow never reaches END.'
          : 'Without the OUTPUT box nothing is written. `n` still grows, so the loop ends after ' + many(L.passes, 'pass', 'passes') + ', as in chart P.';
      };
      return {
        spec: { chart: chart },
        stem: [
          P('The counters try a numbering stamp with chart P. Then they take one box out. The arrow that led to that box now leads to the box after it.'),
          CHARTS([{ d: chart, cap: 'Chart P' }])
        ],
        parts: [
          part('Chart Q is chart P without box 4', [field('4', 'Q')], { why: whyOf('4') }),
          part('Chart U is chart P without box 5', [field('5', 'U')], { why: whyOf('5') })
        ]
      };
    }
  });

  // ----- question 5: the same loop with its question asked first, or asked last
  function slips114(test, askFirst, outFirst) {   // outFirst: the slip is written before the count goes down
    var out = ['io', 'OUTPUT "slip"'], down = ['box', 'left ← left − 1'], one = outFirst ? out : down, two = outFirst ? down : out;
    return askFirst
      ? { n: { 1: [0, 0, 'end', 'START'], 2: [0, 1, 'io', 'INPUT left'], 3: [0, 2, 'ask', test + ' ?'], 4: [0, 3, one[0], one[1]], 5: [0, 4, two[0], two[1]], 6: [2.9, 2, 'end', 'END'] },
        e: [['1', '2', ''], ['2', '3', ''], ['3', '4', 'yes'], ['3', '6', 'no'], ['4', '5', ''], ['5', '3', '', { via: [[0, 4.5], [-1.9, 4.5], [-1.9, 1.5]], join: [0, 1.5] }]], gap: { 1: 4.8 } }
      : { n: { 1: [0, 0, 'end', 'START'], 2: [0, 1, 'io', 'INPUT left'], 3: [0, 2, one[0], one[1]], 4: [0, 3, two[0], two[1]], 5: [0, 4, 'ask', test + ' ?'], 6: [2.9, 4, 'end', 'END'] },
        e: [['1', '2', ''], ['2', '3', ''], ['3', '4', ''], ['4', '5', ''], ['5', '6', 'no'], ['5', '3', 'yes', { via: [[0, 4.8], [-1.9, 4.8], [-1.9, 1.5]], join: [0, 1.5] }]], gap: { 1: 4.8 } };
  }
  kind('B1.1.4', {
    id: 'slips', q: 5, land: 1, form: 'Can or not?', tag: 'the place of the question', keeps: 'the slip and the count down',
    list: (function () {   // every way of asking, with 1 to 5 households left, and the two boxes of the loop in either order
      var out = [];
      ['left > 0', 'left ≠ 0', 'left ≥ 1'].forEach(function (test) { [1, 2, 3, 4, 5].forEach(function (left) { [true, false].forEach(function (outFirst) { out.push([test, left, outFirst]); }); }); });
      return out;
    })(),
    make: function (r, item) {
      var test = item[0], left = item[1], S = slips114(test, true, item[2]), T = slips114(test, false, item[2]);
      var s = walk114(S, [left], 300), t = walk114(T, [left], 300), s0 = walk114(S, [0], 300), t0 = walk114(T, [0], 300);
      var asked = function (w, box) { return CHART.visits(w)[box] || 0; };
      var three = ['it writes no slip', 'it writes 1 slip', 'it never ends'], zero = !t0.ended ? three[2] : three[t0.outputs.length];
      if (!s.ended || !t.ended || s.outputs.length !== left || t.outputs.length !== left || !s0.ended || s0.outputs.length !== 0 || (t0.ended && t0.outputs.length !== 1)) throw new Error('B1.1.4 slips: the charts differ only for 0');
      var hereS = 'Chart S, `left` = ' + left + ': ', hereT = 'Chart T, `left` = ' + left + ': ';
      return {
        spec: { S: S, T: T, left: left },
        stem: [
          P('A household that has not voted gets a reminder slip. `left` is the number of households that have not voted yet. Chart S asks before it writes a slip. Chart T asks after.'),
          CHARTS([{ d: S, cap: 'Chart S' }, { d: T, cap: 'Chart T' }])
        ],
        parts: [
          part('Chart S, which asks first, with ' + many(left, 'household', 'households') + ' left', [[
            num('chart S: slips written', left, [
              [left - 1, hereS + 'the pass in which `left` goes from 1 to 0 writes a slip too.'],
              [left + 1, hereS + 'when `left` is 0 the question says no, and the flow goes to END.']
            ]),
            num('chart S: times box 3 is asked', asked(s, '3'), [
              [left, hereS + 'is box 3 asked again after the last slip?'],
              [left + 2, hereS + 'count the answers of box 3. How often does it say yes, and how often no?']
            ])
          ]], { why: 'The loop makes ' + many(left, 'pass', 'passes') + ', with one slip in each. Box 3 is asked before each pass, and once more when `left` is 0.' }),
          part('Chart T, which asks last, with ' + many(left, 'household', 'households') + ' left', [[
            num('chart T: slips written', left, [
              [left - 1, hereT + 'the first slip is written before any question is asked.'],
              [left + 1, hereT + 'what is `left` after each slip? The loop ends when the question says no.']
            ]),
            num('chart T: times box 5 is asked', asked(t, '5'), [
              [left + 1, hereT + 'is box 5 asked before the first slip?'],
              [left - 1, hereT + 'is box 5 asked after the last slip too?']
            ])
          ]], { why: 'The loop makes ' + many(left, 'pass', 'passes') + ', with one slip in each. Box 5 is asked at the end of each pass, and never before the first.' }),
          part('The secretary wants chart T for every block. Find a block for which it goes wrong', [[
            num('the number of households left for which the two charts do different things', 0, [
              [left, 'You traced both charts for ' + left + ' already, and they wrote the same number of slips. Think of the smallest number that `left` can be.'],
              [1, 'For 1 both charts write a slip and then end. Think of the smallest number that `left` can be.']
            ]),
            pick('what chart T does for that number', three, zero, zero === three[2]
              ? [[three[1], 'After the first slip, `left` is ' + MINUS + '1. What does the question `' + test + ' ?` say for ' + MINUS + '1?'], [three[0], 'Chart T writes a slip before it asks anything.']]
              : [[three[0], 'Chart T writes a slip before it asks anything.'], [three[2], 'After the first slip, `left` is ' + MINUS + '1. What does the question `' + test + ' ?` say for ' + MINUS + '1?']])
          ]], { why: 'With `left` = 0, chart S asks first and writes no slip. Chart T writes a slip before it asks. '
            + (zero === three[2] ? 'Then `left` is ' + MINUS + '1, which is not 0, so its question says yes without end.' : 'So a block where everybody has voted still gets a slip.')
            + ' A loop that asks at the end always makes at least one pass.' })
        ]
      };
    }
  });

  // ----- question 6: trace a pile, then count the visits of a bigger pile without a trace
  kind('B1.1.4', {
    id: 'pile', q: 6, land: 2, form: 'Trace', tag: 'the pile', keeps: 'the chart of the count', of: 60,
    make: function (r) {
      var n, votes, pile, tries = 0;
      do {
        if (++tries > 5000) throw new Error('B1.1.4 pile: no new pile in 5,000 tries');
        n = r.pick([5, 6, 6, 7]); votes = r.int(1, n - 1); pile = pile114(r, n, votes);
      } while (printed114(pile));
      var t = counted114(pile), column = t.rows.slice(1).map(function (x) { return Number(x[2]); });
      var others = pile.map(function (c, i) { return count113(pile.slice(0, i + 1), function (x) { return x !== 'A'; }); });
      var big = r.int(24, 95), bigVotes = r.int(Math.ceil(big / 3), big - 4);
      var v = CHART.visits(walk114(count114(), range(0, big).map(function (i) { return i < bigVotes ? 'A' : 'C'; }), 3000));
      return {
        spec: { chart: count114(), pile: pile, forms: big, votes: bigVotes },
        stem: [
          P('The chart counts the votes for scheme A. The counters try it by hand with a pile of ' + n + ' forms, in this order: ' + pile.join(', ') + '.'),
          CHARTS([{ d: count114(), cap: 'The count' }])
        ],
        parts: [
          part('Trace the count of this pile', [
            [seq('the `votes` column after each form, from top to bottom', column, [
              [range(1, n + 1), 'That is the `forms` column. `votes` grows only in a pass where the choice is A.'],
              [[0].concat(column.slice(0, n - 1)), 'That column starts with the row before the loop. Start with the row of the first form.'],
              [others, 'Box 7 asks for A. Count the forms that say A.']
            ])],
            [num('OUTPUT: `votes`', votes, [
              [n - votes, 'That is the number of forms that are not for A.'],
              [n, 'That is the number of forms. `votes` counts only the forms that say A.']
            ]), num('OUTPUT: `forms`', n, [
              [votes, 'That is `votes`. `forms` counts every form of the pile.'],
              [n + 1, 'Box 4 is asked once more than there are forms, but box 6 runs once for each form.']
            ])]
          ], { show: [TABLE(HEAD114, t.rows)] }),
          part('A bigger pile, without a trace: ' + big + ' forms, of which ' + bigVotes + ' say A', [[
            num('times box 4 is asked', v['4'], [
              [big, 'Is box 4 asked again after the last form?'],
              [big + 2, 'Count the answers of box 4. How often does it say yes, and how often no?'],
              [bigVotes, 'Box 4 is asked for every form, whatever the form says.']
            ]),
            num('times box 6 runs', v['6'], [
              [big + 1, 'Box 6 runs only after box 4 says yes. How often is that?'],
              [bigVotes, 'Box 6 comes before the question about A. Does a form for B pass it too?']
            ]),
            num('times box 8 runs', v['8'], [
              [big, 'Box 8 runs only after box 7 says yes.'],
              [big - bigVotes, 'That is the number of forms that do not say A. Box 8 is on the yes arrow of box 7.'],
              [bigVotes + 1, 'Box 8 is on the yes arrow of box 7. How often does box 7 say yes?']
            ])
          ]], { why: 'Box 4 is asked before every form and once more when the pile is empty. That last time the answer is no. Box 6 is on the way of every form. Box 8 is only on the yes arrow of box 7.' })
        ]
      };
    }
  });

  // ----- question 7: from the output back to the pile
  function piles114(n, letters) {   // every pile of n forms
    var out = [[]];
    range(0, n).forEach(function () {
      var next = [];
      out.forEach(function (p) { letters.forEach(function (c) { next.push(p.concat([c])); }); });
      out = next;
    });
    return out;
  }
  function gives114(pile) { return walk114(count114(), pile).outputs[0]; }   // what the chart writes for a pile, such as "3, 5"
  var NTH114 = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth'], WORD114 = ['', 'One form', 'Two forms', 'Three forms', 'Four forms', 'Five forms', 'Six forms'];
  kind('B1.1.4', {
    id: 'back', q: 7, land: 2, form: 'Gostan', tag: 'the direction', keeps: 'the chart of the count', of: 60,
    make: function (r) {
      var n = r.pick([4, 5, 6]), at = r.int(1, n), other = r.pick(['B', 'C', 'D']);
      var pile = range(0, n).map(function (i) { return i === at - 1 ? other : 'A'; }), out = gives114(pile);
      // one output that no pile gives, among three that some pile gives
      var f0 = r.int(1, 4), cannot = (f0 + (f0 === 4 ? 2 : r.int(1, 2))) + ', ' + f0;   // never 5, 4: the page asks about that one
      var all, none, mixed, tries = 0;
      do {
        if (++tries > 5000) throw new Error('B1.1.4 back: no four outputs in 5,000 tries');
        all = r.int(2, 7); none = r.int(0, 6); mixed = [r.int(1, 5), 0]; mixed[1] = r.int(mixed[0] + 1, 7);
      } while (mixed.join(', ') === out);
      var can = [
        [all + ', ' + all, range(0, all).map(function () { return 'A'; }), 'A pile of ' + all + ' forms that all say A gives this output.'],
        ['0, ' + none, range(0, none).map(function (i) { return 'BCD'.charAt(i % 3); }), none ? 'A pile of ' + many(none, 'form', 'forms') + ' without a vote for A gives this output.' : 'The empty pile gives this output: box 4 says no at once.'],
        [mixed.join(', '), range(0, mixed[1]).map(function (i) { return i < mixed[0] ? 'A' : 'D'; }), 'A pile of ' + mixed[1] + ' forms, of which ' + (mixed[0] === 1 ? '1 says A' : mixed[0] + ' say A') + ', gives this output.']
      ];
      can.forEach(function (c) { if (gives114(c[1]) !== c[0]) throw new Error('B1.1.4 back: a pile gives ' + c[0]); });
      if (piles114(f0, ['A', 'C']).some(function (p) { return gives114(p) === cannot; })) throw new Error('B1.1.4 back: no pile gives ' + cannot);
      var options = r.shuffle(can.map(function (c) { return c[0]; }).concat([cannot]));
      // how many piles give an output
      var two = r.pick([[2, 0], [3, 0], [3, 1], [3, 2], [4, 3], [3, 1], [3, 2], [4, 3], [2, 2], [4, 4]]), m = two[0], a = two[1], wanted = a + ', ' + m;
      var ways = count113(piles114(m, ['A', 'B', 'C', 'D']), function (p) { return gives114(p) === wanted; });
      var places = count113(piles114(m, ['A', 'C']), function (p) { return gives114(p) === wanted; });   // the ways to place the forms for A
      var forA = a === 1 ? 'form for A' : a + ' forms for A', threes = range(0, m - a).map(function () { return '3'; }).join(' × ');
      return {
        spec: { chart: count114(), forms: n, out: out, at: at, other: other, options: options, two: wanted },
        stem: [
          P('Nobody kept these piles. Work back from the output of the chart.'),
          CHARTS([{ d: count114(), cap: 'The count' }])
        ],
        parts: [
          part(WORD114[n] + ' gave OUTPUT ' + out + '. The ' + NTH114[at] + ' form was a vote for ' + other, [[
            seq('the pile, from the first form to the last', pile, [
              [range(0, n).map(function () { return 'A'; }), 'A pile of ' + n + ' forms that all say A gives OUTPUT ' + n + ', ' + n + '.'],
              [pile.slice().reverse(), 'Count from the first form: the ' + NTH114[at] + ' form is the one for ' + other + '.'],
              [range(0, n).map(function (i) { return i === at - 1 ? 'A' : other; }), 'The output says that ' + (n - 1) + ' of the ' + n + ' forms were for A.']
            ])
          ]], { why: '`votes` is ' + (n - 1) + ' and `forms` is ' + n + ', so one form was not for A. The question names it: the ' + NTH114[at] + ' form, for ' + other + '. Every other form says A.' }),
          part('Someone reports four outputs. One of them comes from no pile at all', [[
            pick('the output that no pile gives', options, cannot, can.map(function (c) { return [c[0], c[2]]; }))
          ]], { why: 'Box 8 runs only in a pass in which box 6 has run. So `votes` is never more than `forms`, and no pile gives ' + cannot + '.' }),
          part(WORD114[m] + ' gave OUTPUT ' + wanted + '. Each form says A, B, C or D', [[
            num('the number of piles that it could have been', ways, (a === m ? [
              [m, 'Every form says A. Change two of them over: is that another pile?'],
              [Math.pow(4, m), 'That is every pile of ' + m + ' forms. Only some of them give ' + a + ' votes for A.']
            ] : a === 0 ? [
              [1, 'No form says A, but each form can still say B, C or D.'],
              [3 * m, 'The choices of the forms multiply: 3 for the first form, times 3 for the next.'],
              [Math.pow(4, m), 'That is every pile of ' + m + ' forms. Only some of them have no vote for A.']
            ] : [
              [places, 'That counts the ways to place the ' + forA + ' in the pile. Each other form can say B, C or D.'],
              [Math.pow(3, m - a), 'That counts what the other forms can say. The ' + forA + ' can also lie at different places.'],
              [Math.pow(4, m), 'That is every pile of ' + m + ' forms. Only some of them give ' + many(a, 'vote', 'votes') + ' for A.'],
              [m, 'Write the piles out, one under the other, and count them.']
            ]))
          ]], { why: a === m ? 'Every form must say A, so there is one pile only.'
            : a === 0 ? 'No form says A, so each of the ' + m + ' forms says B, C or D: ' + threes + ' = ' + ways + ' piles.'
              : 'There are ' + many(places, 'way', 'ways') + ' to place the ' + forA + ' in the pile. '
                + (m - a === 1 ? 'The other form says B, C or D: 3 ways.' : 'Each of the other ' + (m - a) + ' forms says B, C or D: ' + threes + ' = ' + Math.pow(3, m - a) + ' ways.')
                + ' ' + places + ' × ' + Math.pow(3, m - a) + ' = ' + ways + ' piles.' })
        ]
      };
    }
  });

  // ----- question 8: the arrow that goes back up joins the flow at the wrong place
  function joined114(box) {   // the chart of the count with both arrows that go back up joining above another box
    var c = count114();
    c.e = c.e.map(function (e) { return (e[0] === '7' || e[0] === '8') && e[1] === '4' ? [e[0], String(box), e[2]] : e; });
    return c;
  }
  function seen114(chart, pile) {   // what the counters see when they try a chart with a pile
    var w = walk114(chart, pile, 400), reads = count113(w.steps, function (s) { return Object.keys(s.read).length > 0; });
    if (w.ended) return { out: w.outputs[0] };
    if (w.why === 'no input') return { waits: reads };   // it has read every form and wants one more
    return { round: reads, forms: w.values.forms > pile.length ? 'grows' : 'stays', votes: w.values.votes > pile.length ? 'grows' : 'stays' };   // round and round without end
  }
  function says114(s, would) {   // the same, in words. would: as a guess of what a chart would do
    if (s.out != null) return (would ? 'give' : 'gives') + ' OUTPUT ' + s.out;
    if (s.waits != null) return would ? 'read every form and then wait for one more' : 'reads ' + (s.waits === 1 ? 'the form' : 'all ' + s.waits + ' forms') + '. Then it waits for one more form and writes nothing';
    if (would) return 'go round without end, with ' + (s.forms === 'grows' ? '`forms` growing and growing' : s.votes === 'grows' ? '`forms` at 1 and `votes` growing and growing' : '`forms` at 1 and `votes` at 0');
    return 'reads the first form and no other. It goes round without end: ' + (s.forms === 'grows' ? '`forms` grows and grows' : s.votes === 'grows' ? '`forms` stays at 1 while `votes` grows and grows' : '`forms` stays at 1 and `votes` at 0');
  }
  var JOINS114 = [2, 3, 5, 6, 7, 8];   // the boxes above which the arrow could join, other than box 4
  kind('B1.1.4', {
    id: 'joins', q: 8, land: 2, form: 'Sabo', tag: 'the bug', keeps: 'every box of the chart', bug: true, of: 60,
    make: function (r) {
      var box, n, pile, saw, alike, tries = 0;
      do {
        if (++tries > 5000) throw new Error('B1.1.4 joins: no pile that shows one fault only in 5,000 tries');
        box = r.pick([2, 2, 3, 3, 3, 5, 5, 6, 6, 7]); n = r.pick([3, 4, 4, 5]); pile = pile114(r, n, r.int(1, n - 1));
        saw = JSON.stringify(seen114(joined114(box), pile));
        alike = JOINS114.filter(function (b) { return JSON.stringify(seen114(joined114(b), pile)) === saw; });
      } while (printed114(pile) || alike.length !== 1 || saw === JSON.stringify(seen114(count114(), pile)));
      // a second pile: without a vote for A, or no form at all
      var empty = r.bool(0.25), n2, second;
      do { n2 = empty ? 0 : r.int(2, 4); second = range(0, n2).map(function () { return r.pick(['B', 'C', 'D']); }); } while (printed114(second));
      var right = seen114(count114(), second), copy = seen114(joined114(box), second), shows = JSON.stringify(right) !== JSON.stringify(copy);
      var does = function (s) { return s.out != null ? 'it writes ' + s.out : s.waits != null ? 'it waits for one more form' : 'it goes round without end'; };
      var options = (empty ? ['it writes 0, 0'] : ['it writes 0, ' + n2, 'it writes 0, 0']).concat(['it waits for one more form', 'it goes round without end']);
      var verdict = ['it shows the fault', 'it hides the fault'];
      var called = empty ? 'the empty pile: no form at all' : 'the pile ' + second.join(', ');
      var why = empty ? 'With the empty pile, box 4 says no at once. The flow never comes to the arrow that goes back up, so the copy does what the right chart does. A pile shows a fault only if it sends the flow through the faulty part.'
        : box === 3 ? 'The copy sets `votes` back to 0 after every form. In a pile without a vote for A, `votes` is 0 anyway, so both charts write ' + right.out + '. The fault stays hidden.'
          : box === 2 ? 'The copy sets both counts back to 0 after every form, so it writes 0, 0. The right chart writes ' + right.out + '. This pile shows the fault.'
            : box === 5 ? 'The copy never asks again whether a form is left. After the last form it waits for another one, with any pile that holds a form.'
              : box === 6 ? 'After the first form the copy never comes back to boxes 4 and 5. It counts that form again and again, with any pile that holds a form.'
                : 'After the first form the copy asks the question of box 7 again and again. With any pile that holds a form it never ends.';
      return {
        spec: { chart: count114(), pile: pile, seen: JSON.parse(saw), second: second },
        stem: [
          P('A copy of this chart goes on the notice board. Every box of the copy is right, but the arrow that goes back up joins the flow above another box, not above box 4.'),
          CHARTS([{ d: count114(), cap: 'The right chart' }]),
          P('With the pile ' + pile.join(', ') + ' the copy ' + says114(JSON.parse(saw)) + '.')
        ],
        parts: [
          part('Find the fault', [[
            num('the box above which the arrow joins the flow in the copy', box, [[4, 'That is where the arrow joins in the right chart. The copy does something else.']].concat(
              JOINS114.filter(function (b) { return b !== box; }).map(function (b) { return [b, 'If the arrow joined above box ' + b + ', the copy would ' + says114(seen114(joined114(b), pile), true) + '.']; })))
          ]], { why: box === 2 ? 'Both counts end at 0, though the pile holds ' + n + ' forms. So boxes 2 and 3 run again after every form: the arrow joins above box 2.'
            : box === 3 ? '`forms` is right, but `votes` ends at 0 though the pile holds a vote for A. So box 3 runs again after every form, and box 2 does not: the arrow joins above box 3.'
              : box === 5 ? 'The copy reads every form but never comes to the OUTPUT box. After each form it goes straight to INPUT and does not ask whether a form is left: the arrow joins above box 5, under the question of box 4.'
                : box === 6 ? 'No second form is read, so box 5 is not in the round. `forms` grows, so box 6 is: the arrow joins above box 6.'
                  : 'No second form is read and `forms` stays at 1, so boxes 5 and 6 are not in the round. `votes` stays at 0, so box 8 is not in it either. Only the question of box 7 is asked again and again: the arrow joins above box 7.' }),
          part('The counters also try the copy with ' + called, [[
            pick('what the copy does with this pile', options, does(copy), options.map(function (o) { return [o, 'Follow the copy with a finger, form by form, with the arrow where you found it.']; })),
            pick('what this pile does to the fault', verdict, verdict[shows ? 0 : 1], [[verdict[shows ? 1 : 0], 'Work out what the right chart does with this pile. Then compare the two.']])
          ]], { why: why })
        ]
      };
    }
  });

  // ----- question 10: the largest of four counts, and which scheme wins a tie
  function best114(sign) {
    return { n: { 1: [0, 0, 'end', 'START'], 2: [0, 1, 'box', 'best ← 0\ni ← 1'], 3: [0, 2, 'ask', 'i ≤ 4 ?'], 4: [0, 3, 'io', 'INPUT count'], 5: [0, 4, 'ask', 'count ' + sign + ' best ?'],
        6: [0, 5, 'box', 'best ← count\nwinner ← i'], 7: [0, 6, 'box', 'i ← i + 1'], 8: [3.7, 2, 'io', 'OUTPUT winner, best'], 9: [3.7, 3, 'end', 'END'] },
      e: [['1', '2', ''], ['2', '3', ''], ['3', '4', 'yes'], ['3', '8', 'no'], ['4', '5', ''], ['5', '6', 'yes'], ['5', '7', 'no', { via: [[1.95, 4], [1.95, 5.5]], join: [0, 5.5] }], ['6', '7', ''],
        ['7', '3', '', { via: [[0, 6.5], [-2.0, 6.5], [-2.0, 1.5]], join: [0, 1.5] }], ['8', '9', '']], gap: { 1: 4.8, 5: 4.6 } };
  }
  var BEST114 = ['i', 'count', 'best', 'winner'];
  kind('B1.1.4', {
    id: 'best', q: 10, land: 3, form: 'Trace', tag: 'the job', keeps: 'the chart of the winner', of: 60,
    make: function (r) {
      var counts, top, sort, tries = 0, tie;
      do {
        if (++tries > 5000) throw new Error('B1.1.4 best: no four counts in 5,000 tries');
        sort = r.pick(['top', 'top', 'top', 'under', 'none']);
        top = r.int(19, 36);
        if (sort === 'top') counts = r.shuffle([top, top, r.int(3, top - 2), r.int(3, top - 2)]);
        else if (sort === 'under') { tie = r.int(5, top - 3); counts = r.shuffle([top, tie, tie, r.int(3, top - 2)]); } else counts = r.shuffle([top, r.int(3, top - 2), r.int(3, top - 2), r.int(3, top - 2)]);
      } while (sum(counts) > 96 || sameList(counts, [31, 22, 31, 9]) || count113(counts, function (c) { return c === top; }) !== (sort === 'top' ? 2 : 1)
        || (sort === 'none' && once113(counts).length !== 4) || (sort === 'top' && counts[2] === counts[3] && counts[2] !== top && r.bool(0.8)));
      var w = walk114(best114('>'), counts), rows = CHART.table(w, '3', BEST114), w2 = walk114(best114('≥'), counts);
      var table = rows.map(function (x) { return [String(x.i), String(x.count), String(x.best), String(x.winner), x.OUTPUT]; });
      var bests = rows.slice(1).map(function (x) { return x.best; }), winners = rows.slice(1).map(function (x) { return x.winner; });
      var out = w.outputs[0].split(', ').map(Number), out2 = w2.outputs[0].split(', ').map(Number);
      var later = range(0, 4).map(function (i) { var m = most111(counts.slice(0, i + 1)); return counts.slice(0, i + 1).lastIndexOf(m) + 1; });   // the winner column if an equal count passed too
      var first = counts.indexOf(top) + 1, last = counts.lastIndexOf(top) + 1;
      var under = counts.filter(function (c) { return c !== top && counts.indexOf(c) !== counts.lastIndexOf(c); })[0];   // a count that two schemes share, under the largest
      return {
        spec: { chart: best114('>'), counts: counts },
        stem: [
          P('This chart takes the counts of schemes A to D in turn and names a winner. Scheme A is number 1. The counts are ' + counts.join(', ') + '.'),
          CHARTS([{ d: best114('>'), cap: 'The winner' }])
        ],
        parts: [
          part('Trace the chart for these four counts', [
            [seq('the `best` column after each count, from top to bottom', bests, [
              [counts, 'That is the `count` column. `best` changes only when box 5 says yes.'],
              [[0].concat(bests.slice(0, 3)), 'That column starts with the row before the loop. Start with the row of the first count.']
            ])],
            [seq('the `winner` column after each count, from top to bottom', winners, [
              [[1, 2, 3, 4], '`winner` takes the value of `i` only when box 5 says yes.'],
              [[2, 3, 4, 5], 'That is the `i` column. `winner` takes the value of `i` only when box 5 says yes.'],
              [later, 'Box 5 asks `count > best`. A count that is equal to `best` does not pass.']
            ])],
            [num('OUTPUT: `winner`', out[0], [
              [last, first !== last ? 'Two schemes have the largest count. Does box 5 let an equal count pass?' : null],
              [top, 'That is `best`. `winner` is the number of the scheme.'],
              [5, 'That is `i` at the end. `winner` is the scheme that holds the largest count.']
            ].filter(function (x) { return x[1]; })), num('OUTPUT: `best`', out[1], [
              [counts[3], 'That is the last count. `best` holds the largest count so far.'],
              [out[0], 'That is `winner`. `best` holds the largest count.']
            ])]
          ], { show: [TABLE(['`i`', '`count`', '`best`', '`winner`', 'OUTPUT'], table)] }),
          part('The same counts, with ≥ in place of > in box 5', [[
            num('OUTPUT: `winner`, with ≥', out2[0], [
              [first, first !== last ? 'With ≥, a count that is equal to `best` passes too. Look for a later scheme with the same count.' : null],
              [under ? counts.lastIndexOf(under) + 1 : null, 'Two schemes have ' + under + ', but `best` is larger by then. An equal count passes box 5 only if it is equal to `best`.'],
              [4, 'With ≥, a count passes only if it is at least as large as `best`. Is the last count that large?']
            ].filter(function (x) { return x[1]; })),
            num('OUTPUT: `best`, with ≥', out2[1], [[counts[3], 'That is the last count. `best` still holds the largest count.']])
          ]], { why: first !== last ? 'Schemes ' + first + ' and ' + last + ' both have ' + top + '. With >, the later one does not pass box 5, so scheme ' + first + ' stays. With ≥ it passes, so scheme ' + last + ' is named. `best` is ' + top + ' both ways.'
            : 'Only one scheme has the largest count, ' + top + '. An equal count passes box 5 only if it is equal to `best`, and no later count is. So the output stays the same.' })
        ]
      };
    }
  });

  // ----- question 11: a game that ends when one player is left
  function chairs114(test, step) {
    return { n: { 1: [0, 0, 'end', 'START'], 2: [0, 1, 'io', 'INPUT players'], 3: [0, 2, 'box', 'rounds ← 0'], 4: [0, 3, 'ask', test + ' ?'], 5: [0, 4, 'box', 'players ← players − ' + step],
        6: [0, 5, 'box', 'rounds ← rounds + 1'], 7: [0, 6, 'io', 'OUTPUT rounds'], 8: [0, 7, 'end', 'END'] },
      e: [['1', '2', ''], ['2', '3', ''], ['3', '4', ''], ['4', '5', 'yes'], ['4', '7', 'no', { via: [[2.6, 3], [2.6, 6]] }], ['5', '6', ''], ['6', '4', '', { via: [[0, 5.5], [-2.35, 5.5], [-2.35, 2.5]], join: [0, 2.5] }], ['7', '8', '']],
      gap: { 2: 4.8, 5: 4.4 } };
  }
  kind('B1.1.4', {
    id: 'chairs', q: 11, land: 3, form: 'Predict', tag: 'the game', keeps: 'the shape of the chart', of: 60,
    make: function (r) {
      var step, test, small, large, odd, chart, tries = 0;
      do {
        if (++tries > 5000) throw new Error('B1.1.4 chairs: no new game in 5,000 tries');
        step = r.pick([1, 2]); test = r.pick(['players ≠ 1', 'players > 1']);
        small = step === 1 ? r.int(3, 7) : r.pick([5, 7, 9]);
        large = step === 1 ? r.int(18, 60) : 2 * r.int(10, 30) + 1;
        odd = step === 1 ? 0 : r.pick([0, 4, 6, 8]);
      } while (step === 1 && test === 'players ≠ 1' && (small === 4 || large === 30));   // the game of the page, with its own numbers
      chart = chairs114(test, step);
      var a = walk114(chart, [small]), b = walk114(chart, [large], 2000), c = walk114(chart, [odd], 300);
      var w1 = Number(a.outputs[0]), w2 = Number(b.outputs[0]), asked = CHART.visits(a)['4'];
      var half = odd / step, options = odd === 0 ? ['it writes 0', 'it writes 1', 'it never ends'] : ['it writes ' + (half - 1), 'it writes ' + half, 'it never ends'];
      var does = c.ended ? 'it writes ' + c.outputs[0] : 'it never ends';
      var down = [], p = odd;
      while (down.length < 5 && (down.length === 0 || p + step > 1)) { down.push(nf(p)); p -= step; }   // the values that players takes on its way down
      if (!a.ended || !b.ended || options.indexOf(does) < 0) throw new Error('B1.1.4 chairs: the three runs');
      var story = step === 1 ? 'Musical chairs at the void deck. In every round the music stops, one player finds no chair, and that player is out. The game ends when one player is left.'
        : 'Musical chairs at the void deck, in a hurry: two chairs are taken away before every round. When the music stops, two players find no chair, and both are out. The game ends when one player is left.';
      return {
        spec: { chart: chart, small: small, large: large, odd: odd },
        stem: [
          P(story),
          CHARTS([{ d: chart, cap: 'Musical chairs' }])
        ],
        parts: [
          part('Trace the chart for ' + small + ' players', [[
            num('OUTPUT for ' + small + ' players', w1, [
              [w1 + 1, 'When `players` is 1 the question of box 4 says no, and the game is over. No round is counted for the last player.'],
              [small, 'That is the number of players. The chart writes `rounds`.'],
              [step === 2 ? small - 1 : null, 'Two players are out in every round.']
            ]),
            num('times box 4 is asked', asked, [
              [asked - 1, 'Is box 4 asked again after the last round?'],
              [asked + 1, 'Count the answers of box 4. How often does it say yes, and how often no?']
            ])
          ]], { why: '`players` goes ' + range(0, w1 + 1).map(function (i) { return small - i * step; }).join(', ') + ': ' + many(w1, 'round', 'rounds') + '. Box 4 is asked before each round, and once more when `players` is 1.' }),
          part('Without a trace', [[
            num('OUTPUT for ' + large + ' players', w2, [
              [large, 'The game ends when one player is left, not when none is left.'],
              [step === 2 ? large - 1 : null, 'Two players are out in every round.'],
              [w2 + 1, 'No round is counted for the last player.'],
              [w2 - 1, 'Try your rule with ' + small + ' players, which you traced.']
            ])
          ]], { why: (step === 1 ? 'Each round takes one player out, and one player stays: ' + large + ' ' + MINUS + ' 1 = ' + w2 + ' rounds.'
            : 'Each round takes two players out, and one player stays: (' + large + ' ' + MINUS + ' 1) ÷ 2 = ' + w2 + ' rounds.') + ' The chart works out the number of rounds in a game.' }),
          part('Someone types ' + odd + ' for `players`', [[
            pick('what the chart does for `players` = ' + odd, options, does, c.ended
              ? [['it never ends', odd === 0 ? 'The question is `' + test + ' ?`. Is 0 more than 1?' : 'Follow `players` down: ' + down.join(', ') + '. The question is `' + test + ' ?`.']]
                .concat(options.map(function (o) { return [o, 'Count one round for each time the question of box 4 says yes.']; }))
              : options.map(function (o) { return [o, odd === 0 ? 'The question is `' + test + ' ?`. 0 is not 1, so the answer is yes. What is `players` after that round?' : 'Follow `players` down: ' + down.join(', ') + '. Is it ever 1?']; }))
          ]], { why: c.ended ? (odd === 0 ? '0 is not more than 1, so the question says no at once. The chart writes 0 and ends.' : '`players` goes ' + down.join(', ') + '. With ' + down[down.length - 1] + ' the question `' + test + ' ?` says no, after ' + many(Number(c.outputs[0]), 'round', 'rounds') + '.')
              + ' With > the chart ends for every number, also for one that the game does not allow.'
            : (odd === 0 ? '0 is not 1, so the question says yes. Then `players` is ' + MINUS + step + ', then ' + MINUS + 2 * step + ': it gets further from 1 and never is 1.' : '`players` goes ' + down.join(', ') + ' and on down. It jumps over 1 and never is 1.')
              + ' A question with ≠ ends the loop only if the count lands on that one value. The question `players > 1 ?` would end it for every number.' })
        ]
      };
    }
  });

  // ----- question 12: two ways out of a game, and the calls that lead to each
  function wolf114(far) {
    return { n: { 1: [0, 0, 'end', 'START'], 2: [0, 1, 'box', 'steps ← 0'], 3: [0, 2, 'io', 'INPUT call'], 4: [0, 3, 'ask', 'call = 0 ?'], 5: [0, 4, 'box', 'steps ← steps + call'], 6: [0, 5, 'ask', 'steps ≥ ' + far + ' ?'],
        7: [3.6, 3, 'io', 'OUTPUT "run"'], 8: [3.6, 5, 'io', 'OUTPUT "tag"'], 9: [3.6, 6, 'end', 'END'] },
      e: [['1', '2', ''], ['2', '3', ''], ['3', '4', ''], ['4', '7', 'yes'], ['4', '5', 'no'], ['5', '6', ''], ['6', '8', 'yes'], ['6', '3', 'no', { via: [[0, 6], [-2.25, 6], [-2.25, 1.5]], join: [0, 1.5] }],
        ['7', '9', '', { via: [[5.3, 3], [5.3, 6]] }], ['8', '9', '']], gap: { 1: 4.8 } };
  }
  function calls114(r, far, tag) {   // the calls of one game. tag: the players reach the wolf. If not, a call of 0 comes first
    var calls = [], steps = 0, c;
    for (;;) {
      c = r.int(2, 9);
      if (steps + c >= far) { if (tag) { calls.push(c); break; } if (calls.length >= 2) break; continue; }
      calls.push(c); steps += c;
      if (!tag && calls.length >= 2 && (calls.length === 4 || r.bool(0.5))) break;
    }
    if (calls.length > 5) return calls114(r, far, tag);   // too long to follow by hand: once more
    if (tag && r.bool(0.4)) calls.push(r.int(2, 9));   // a call that nobody hears: the game is over
    return calls.concat([0]);
  }
  function short114(r, far, least, most) {   // calls that leave the players between least and most steps from the wolf, with the game still on
    var calls, s, tries = 0;
    do {
      if (++tries > 5000) throw new Error('B1.1.4 wolf: no calls in 5,000 tries');
      calls = range(0, r.int(2, 3)).map(function () { return r.int(2, 9); }); s = sum(calls);
    } while (far - s < least || far - s > most);
    return calls;
  }
  kind('B1.1.4', {
    id: 'wolf', q: 12, land: 3, form: 'Gostan', tag: 'the exits', keeps: 'the chart of the game', of: 60,
    make: function (r) {
      var far = r.pick([15, 18, 24, 25, 30]), chart = wolf114(far), games, tags, tries = 0;
      do {
        if (++tries > 5000) throw new Error('B1.1.4 wolf: no two games in 5,000 tries');
        tags = [r.bool(), r.bool()];
        games = [calls114(r, far, tags[0]), calls114(r, far, tags[1])];
      } while (sameList(games[0], games[1]) || (!tags[0] && !tags[1] && r.bool(0.8)));
      var played = games.map(function (g) {
        var w = walk114(chart, g);
        return { out: w.outputs[0], steps: w.values.steps, read: count113(w.steps, function (s) { return Object.keys(s.read).length > 0; }) };
      });
      var before = short114(r, far, 2, 9), close = short114(r, far, 3, 10);
      var hours = range(1, 13), tagAt = hours.filter(function (h) { var w = walk114(chart, before.concat([h])); return w.ended && w.outputs[0] === 'tag'; })[0];
      var still = hours.filter(function (h) { return !walk114(chart, close.concat([h])).ended; }), near = still[still.length - 1];
      var game = function (i) {
        var g = games[i], d = played[i], here = 'Game ' + (i + 1) + ': ', total = sum(g);
        return [
          pick('game ' + (i + 1) + ': OUTPUT', ['run', 'tag'], d.out, [[d.out === 'run' ? 'tag' : 'run', here + 'add the calls one by one. Which comes first: a call of 0, or `steps` of ' + far + ' or more?']]),
          num('game ' + (i + 1) + ': `steps` at the end', d.steps, [
            [total !== d.steps ? total : null, here + 'the game ends at the first exit. The calls after that are never read.'],
            [far, here + 'box 6 asks whether `steps` is ' + far + ' or more. Add the calls that were read.']
          ]),
          num('game ' + (i + 1) + ': calls read', d.read, [
            [g.length !== d.read ? g.length : null, here + 'the game ends at the first exit. The calls after that are never read.'],
            [d.read - 1, here + (d.out === 'run' ? 'the call of 0 is read too: box 3 reads it before box 4 asks about it.' : 'count every call that box 3 reads, also the one that takes the players to the wolf.')]
          ])
        ];
      };
      return {
        spec: { chart: chart, games: games, before: before, close: close },
        stem: [
          P('"What\'s the time, Mr Wolf?" The wolf stands ' + far + ' steps away and calls an hour. The players take that many steps. On "dinner time", a call of 0, they run. A player who reaches the wolf earlier tags it.'),
          CHARTS([{ d: chart, cap: 'Mr Wolf' }]),
          TABLE(['game', 'the calls, in order'], games.map(function (g, i) { return [String(i + 1), g.join(', ')]; }))
        ],
        parts: [
          part('Follow the two games', [game(0), game(1)], { rule: 'One mark for each game.',
            show: [TABLE(['game', 'OUTPUT', '`steps` at the end', 'calls read'], played.map(function (d, i) { return [String(i + 1), d.out, String(d.steps), String(d.read)]; }))],
            why: played.map(function (d, i) {
              var g = games[i], added = g.slice(0, d.out === 'tag' ? d.read : d.read - 1), unread = g.length - d.read;
              return 'Game ' + (i + 1) + ': ' + added.join(' + ') + ' = ' + d.steps + '. ' + (d.out === 'tag'
                ? 'That is ' + far + ' or more, so box 6 says yes: "tag" after ' + many(d.read, 'call', 'calls') + '. The ' + (unread === 1 ? 'last call is' : 'last ' + unread + ' calls are') + ' never read.'
                : 'That is under ' + far + '. Then the call of 0 is read, and box 4 says yes: "run". All ' + d.read + ' calls are read.');
            }).join(' ') }),
          part('After the calls ' + before.join(', ') + ', the next call ends the game with "tag"', [[
            num('the smallest hour that it can be', tagAt, [
              [tagAt - 1, 'With that hour the players are still one step short of the wolf.'],
              [tagAt + 1, 'A smaller hour takes the players to the wolf as well.'],
              [far, 'The players have taken some steps already. How many more do they need?']
            ])
          ]], { why: 'The players have taken ' + before.join(' + ') + ' = ' + sum(before) + ' steps. They need ' + far + ' ' + MINUS + ' ' + sum(before) + ' = ' + tagAt + ' more for box 6 to say yes.' }),
          part('After the calls ' + close.join(', ') + ', the wolf wants the players as near as possible, with the game still on', [[
            num('the hour that the wolf calls', near, [
              [near + 1, 'With that hour `steps` is ' + far + ', box 6 says yes, and the game ends with "tag".'],
              [near - 1, 'One hour more still leaves the players short of the wolf.'],
              [0, 'A call of 0 is dinner time: the game ends with "run".']
            ])
          ]], { why: 'The players have taken ' + close.join(' + ') + ' = ' + sum(close) + ' steps. A call of ' + (near + 1) + ' would make ' + far + ', and the game would end. So the wolf calls ' + near + ', and the players stand 1 step away.' })
        ]
      };
    }
  });
});
