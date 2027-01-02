/* The fresh questions of unit B1.1.3, Computational thinking in action. Only the page of this unit loads this script: see "Fresh
   questions" in site/README.md. This unit prints no code. Each answer comes from the few lines of JavaScript beside its kind, and
   tools/fresh_answers.py works it out again with code/report_page_model.py, the model that the unit's pages were made from. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, seq = K.seq, many = K.many, sum = K.sum, range = K.range, sameList = K.sameList,
    P = K.P, TABLE = K.TABLE, ESTATE111 = K.ESTATE111, two111 = K.two111, most111 = K.most111, and111 = K.and111, count113 = K.count113,
    once113 = K.once113;
  K.listings('B1.1.3', {}, {});

  function street113(block) { return Number(block) < 15 ? 'Jalan Satu' : 'Jalan Dua'; }   // Blk 11 to 14, and Blk 15 to 18
  // the eight ways of choosing among three things, as the options of a choice: "none of them", "A only", "B and C", "all three"
  function among113(ids, one, more) {
    var all = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1], [1, 1, 0], [1, 0, 1], [0, 1, 1], [1, 1, 1]];
    var name = function (flags) {
      var on = ids.filter(function (x, i) { return flags[i]; });
      return on.length === 0 ? 'none of them' : on.length === 3 ? 'all three' : on.length === 1 ? one + on[0] + ' only' : more + on.join(' and ');
    };
    return { name: name, options: all.map(name), all: all };
  }

  // ----- question 2: one street, typed in several ways, and a program that compares letter for letter
  function ways113(word) {   // six ways in which residents type "Jalan <word>"
    return { plain: 'Jalan ' + word, small: 'jalan ' + word.toLowerCase(), caps: 'JALAN ' + word.toUpperCase(), short: 'Jln ' + word, dot: 'Jln. ' + word, shortSmall: 'jln ' + word.toLowerCase() };
  }
  kind('B1.1.3', {
    id: 'street', q: 2, p: 'a', land: 1, form: 'Sabo', tag: 'the bug', keeps: 'the first table and its search', bug: true, of: 60,
    make: function (r) {
      var word = r.pick(['Satu', 'Dua']), otherWord = word === 'Satu' ? 'Dua' : 'Satu', name = 'Jalan ' + word, otherName = 'Jalan ' + otherWord;
      var mine = ways113(word), theirs = ways113(otherWord), key = r.bool(0.7) ? 'plain' : 'short';
      var near = key === 'plain' ? ['small', 'caps'] : ['shortSmall'];   // the same letters, with other capitals
      var far = key === 'plain' ? ['short', 'dot', 'shortSmall'] : ['plain', 'dot', 'small'];   // other letters, or a full stop
      var m = r.pick([4, 5, 5]), typed, others, kinds;
      do {
        typed = [key, r.pick(near), r.pick(far)];
        while (typed.length < m) typed.push(r.pick([key].concat(near, far)));
        kinds = once113(typed).length;
      } while (kinds < 3 || kinds > 4 || count113(typed, function (w) { return w === key; }) > 2);
      others = [key];   // a row of the other street, typed in the way of the search: only its last word differs
      while (others.length < 7 - m) others.push(r.pick(['plain', 'plain', 'short', 'small', 'dot']));
      var below = word === 'Satu' ? 10 : 14, otherBelow = 24 - below;   // the four blocks of a street are numbered from the next number on
      var rows = r.shuffle(typed.map(function (w) { return [String(below + r.int(1, 4)), mine[w], r.int(1, 9)]; })
        .concat(others.map(function (w) { return [String(otherBelow + r.int(1, 4)), theirs[w], r.int(1, 9)]; })));
      var asked = mine[key], low = function (t) { return t.toLowerCase(); }, code = function (t) { return '`' + t + '`'; };
      var isMine = function (x) { return street113(x[0]) === name; }, isTheirs = function (x) { return !isMine(x); }, typedAs = function (x) { return x[1]; };
      var found = count113(rows, function (x) { return x[1] === asked; });
      var meant = count113(rows, isMine);
      var mended = count113(rows, function (x) { return low(x[1]) === low(asked); });
      var start = asked.split(' ')[0] + ' ';
      var starts = count113(rows, function (x) { return x[1].indexOf(start) === 0; });   // the rows of both streets that begin as the search does
      var myWays = once113(rows.filter(isMine).map(typedAs)), theirWays = once113(rows.filter(isTheirs).map(typedAs));
      var missed = once113(rows.filter(function (x) { return isMine(x) && low(x[1]) !== low(asked); }).map(typedAs));
      var caught = once113(rows.filter(function (x) { return low(x[1]) === low(asked) && x[1] !== asked; }).map(typedAs));
      var each = 'To a program, a capital letter, a small letter and a full stop each make another way.';
      return {
        spec: { street: name, asked: asked, rows: rows },
        stem: [
          P('The first table of the report page keeps the street as each resident typed it, and many people write Jln for Jalan. Blk 11 to 14 stand on Jalan Satu, and Blk 15 to 18 on Jalan Dua. Here are seven reports of another evening.'),
          TABLE(['report', '`block`', '`street`', '`count`'], rows.map(function (x, i) { return [String(i + 1), x[0], code(x[1]), String(x[2])]; })),
          P('A program counts the rows whose `street` is exactly ' + code(asked) + '.')
        ],
        parts: [
          part('What the program finds, and what a person means', [[
            num('rows that the program finds', found, [
              [meant, 'A program compares letter for letter. To it, two ways of typing one street are two different streets.'],
              [mended, 'To a program, a capital letter and a small letter are two different characters.'],
              [starts, 'Read each street to its last letter. Is every one of those rows from ' + name + '?'],
              [7, 'The program counts only the rows whose street is exactly ' + code(asked) + '.']
            ]),
            num('reports from that street', meant, [
              [found, 'That is what the program finds. A person also reads the other ways of typing ' + name + '.'],
              [mended, 'A person reads `Jln` and `Jalan` as one word. Count every report whose block stands on ' + name + '.'],
              [7 - meant, 'Those are the reports from ' + otherName + '.'],
              [7, 'Not every report is from ' + name + '. Read the block of each row.']
            ])
          ]], { why: 'The program finds only the rows typed exactly as ' + code(asked) + '. A person reads ' + many(meant, 'report', 'reports') + ' from ' + name + ', however the street is typed.' }),
          part('The ways in which each street is typed', [[
            num('ways in which ' + name + ' is typed', myWays.length, [
              [meant, 'That is the number of reports from ' + name + '. Two of them may be typed in the same way: count each way once.'],
              [myWays.length + theirWays.length, 'That counts the ways of both streets. Count the ways of ' + name + ' alone.'],
              [myWays.length - 1, each],
              [1, 'To a person it is one street. Count the different strings that the program sees for it.']
            ]),
            num('ways in which ' + otherName + ' is typed', theirWays.length, [
              [7 - meant, 'That is the number of reports from ' + otherName + '. Two of them may be typed in the same way: count each way once.'],
              [myWays.length + theirWays.length, 'That counts the ways of both streets. Count the ways of ' + otherName + ' alone.'],
              theirWays.length > 1 ? [theirWays.length - 1, each] : null,
              [theirWays.length + 1, 'Count each way once, even when two reports use it.']
            ])
          ]], { why: name + ' is typed in ' + myWays.length + ' ways: ' + myWays.map(code).join(', ') + '. ' + otherName + ' is typed in ' + (theirWays.length === 1 ? 'one way' : theirWays.length + ' ways') + ': ' + theirWays.map(code).join(', ') + '.' }),
          part('The students mend the program: it now takes capital letters and small letters as the same', [[
            num('rows that the mended program finds', mended, [
              [found, 'The mend finds more: a way that differs only in its capital letters now counts as the same.'],
              [meant, 'The mend changes capital letters only. A way with other letters, or with a full stop, is still another string.'],
              [7, 'The mended program still looks for one street, and for one way of spelling its first word.']
            ]),
            num('reports from ' + name + ' that it still misses', meant - mended, [
              [meant - found, 'Those are the reports that the first program missed. The mend finds some of them.'],
              [mended, 'That is the number that it finds. How many reports from ' + name + ' are left?'],
              [0, 'The mend changes capital letters only. A way with other letters, or with a full stop, is still missed.']
            ])
          ]], {
            show: [TABLE(['report', 'street', 'first program', 'mended program'], rows.map(function (x, i) {
              return [String(i + 1), code(x[1]), isTheirs(x) ? 'other street' : x[1] === asked ? 'found' : 'missed', isTheirs(x) ? 'other street' : low(x[1]) === low(asked) ? 'found' : 'missed'];
            }))],
            why: 'The mend adds ' + caught.map(code).join(' and ') + ', and it still misses ' + missed.map(code).join(' and ') + '. A mend for every way of typing would never be finished. The form can stop asking for the street: a block stands on one street, and a table can keep that once.'
          })
        ]
      };
    }
  });

  // ----- question 3: three rules for the number that the list shows, and what the driver found
  var RULE113 = among113(['1', '2', '3'], 'rule ', 'rules ');
  function shows113(reports) { return [sum(reports), most111(reports), reports[reports.length - 1]]; }   // rule 1, rule 2, rule 3
  // the reports of one block, in the order in which they came. tie: the largest is also the latest. apart: it is not. one: a single report
  function reports113(r, shape) {
    var row;
    if (shape === 'one') return [r.int(2, 9)];
    do {
      row = range(0, r.bool(0.3) ? 4 : 3).map(function () { return r.int(1, 9); });
    } while ((shape === 'tie') !== (most111(row) === row[row.length - 1]) || (once113(row).length === 1 && r.bool(0.8)));
    return row;
  }
  kind('B1.1.3', {
    id: 'shown', q: 3, p: 'a', land: 1, form: 'Predict', tag: 'the rule', keeps: 'the three rules', of: 60,
    make: function (r) {
      var plan = r.shuffle(r.pick([['tie', 'apart'], ['tie', 'apart'], ['tie', 'apart'], ['tie', 'apart'], ['apart', 'apart'], ['tie', 'tie'], ['tie', 'tie'], ['one', 'apart'], ['one', 'tie']]));
      var names = r.sample(ESTATE111, 2), blocks, printed = function (row) { return sameList(row, [5, 5, 6]) || sameList(row, [4, 4, 1]); };
      do {
        blocks = plan.map(function (shape, i) { var reports = reports113(r, shape); return { block: names[i], reports: reports, found: reports[reports.length - 1], shape: shape }; });
      } while (sameList(blocks[0].reports, blocks[1].reports) || blocks.some(function (b) { return printed(b.reports); }));
      var shows = blocks.map(function (b) { return shows113(b.reports); });
      var fit = blocks.map(function (b, i) { return shows[i].map(function (v) { return v === b.found; }); });
      var both = fit[0].map(function (x, i) { return x && fit[1][i]; });
      var numbers = blocks.map(function (b, i) {
        var v = shows[i], here = 'Blk ' + b.block + ', ', first = b.reports[0];
        return [
          num('Blk ' + b.block + ': rule 1 shows', v[0], [[v[1], here + 'rule 1: that is the largest report. Rule 1 adds up all the reports of the block.'],
            [v[2], here + 'rule 1: that is the latest report. Rule 1 adds up all the reports of the block.']]),
          num('Blk ' + b.block + ': rule 2 shows', v[1], [[v[0], here + 'rule 2: that is the sum of the reports. Rule 2 takes one report, the largest.'],
            [v[2], here + 'rule 2: that is the latest report. Is an earlier report larger?'], [first, here + 'rule 2: that is the first report. Look along the whole row for the largest.']]),
          num('Blk ' + b.block + ': rule 3 shows', v[2], [[first, here + 'rule 3: that is the first report. The latest report is the last one of the row.'],
            [v[1], here + 'rule 3: that is the largest report. The latest report is the last one of the row.'], [v[0], here + 'rule 3: that is the sum of the reports. Rule 3 takes one report, the latest.']])
        ];
      });
      var fitField = function (b, f) {
        var here = 'Blk ' + b.block + ': ', wrong = [];
        if (b.shape === 'one') wrong.push(['rule 3 only', here + 'it has a single report. What does each of the three rules make of one number?'], ['rules 2 and 3', here + 'it has a single report. What does rule 1 make of one number?']);
        else if (f[1]) wrong.push(['rule 3 only', here + 'another rule shows the same number here. Compare each rule with what the driver found.'], ['rule 2 only', here + 'another rule shows the same number here. Compare each rule with what the driver found.']);
        else wrong.push(['rules 2 and 3', here + 'the largest report is not the latest one here. Which of the two did the driver find?'], ['rule 2 only', here + 'the largest report is not the latest one here. Which of the two did the driver find?']);
        RULE113.options.forEach(function (o) { wrong.push([o, here + 'compare what each rule shows with what the driver found.']); });
        return pick('at Blk ' + b.block, RULE113.options, RULE113.name(f), wrong);
      };
      var bothWrong = blocks.map(function (b, i) {
        return [RULE113.name(fit[i]), 'That is right for Blk ' + b.block + '. Which of those rules also shows what the driver found at Blk ' + blocks[1 - i].block + '?'];
      });
      RULE113.options.forEach(function (o) { bothWrong.push([o, 'A rule fits both blocks when it shows what the driver found at each of them. Go through the three rules, one at a time.']); });
      var one = blocks.filter(function (b) { return b.shape === 'one'; })[0], tie = blocks.filter(function (b) { return b.shape === 'tie'; }), apart = blocks.filter(function (b) { return b.shape === 'apart'; });
      var single = one ? 'Blk ' + one.block + ' has a single report, so every rule shows the same number there: it tests no rule. ' : '';
      var why = both[1]
        ? single + 'Rules 2 and 3 both fit. At ' + (tie.length === 2 ? 'these blocks' : 'Blk ' + tie[0].block) + ' the largest report is also the latest one, so the two blocks cannot tell these rules apart. A block whose latest report is smaller than an earlier one would.'
        : single + "Only rule 3 fits both blocks: the latest report is the one nearest in time to the driver's count. " + (apart.length === 2 ? 'At both blocks the latest report is smaller than an earlier one, so rule 2 shows too many there.'
          : 'At Blk ' + apart[0].block + ' the latest report is smaller than an earlier one, so rule 2 shows too many there.' + (tie.length ? ' Blk ' + tie[0].block + ' alone could not tell rules 2 and 3 apart: its largest report is also its latest.' : ''));
      var cell = function (b) { return 'Blk ' + b.block; };
      return {
        spec: { blocks: blocks.map(function (b) { return { block: b.block, reports: b.reports, found: b.found }; }) },
        stem: [
          P('Before the list of another morning, the page took these reports of two blocks. The students try three rules for the number that the list shows for a block. At 06:10 the driver counts the trolleys at each block.'),
          TABLE(['the row', cell(blocks[0]), cell(blocks[1])], [['the reports, in order', blocks[0].reports.join(', '), blocks[1].reports.join(', ')], ['the driver found, at 06:10', String(blocks[0].found), String(blocks[1].found)]]),
          TABLE(['rule', 'the number that the list shows for a block'], [['rule 1', 'add up its reports'], ['rule 2', 'take its largest report'], ['rule 3', 'take its latest report']])
        ],
        parts: [
          part('What each rule shows for the two blocks', [numbers[0], numbers[1]], {
            rule: 'One mark for each block.',
            show: [TABLE(['the row', cell(blocks[0]), cell(blocks[1])], [['the reports, in order', blocks[0].reports.join(', '), blocks[1].reports.join(', ')],
              ['rule 1: add them up', String(shows[0][0]), String(shows[1][0])], ['rule 2: take the largest', String(shows[0][1]), String(shows[1][1])],
              ['rule 3: take the latest', String(shows[0][2]), String(shows[1][2])], ['the driver found', String(blocks[0].found), String(blocks[1].found)]])],
            why: 'Rule 1 adds, so it shows more trolleys than any one report as soon as a block is reported twice. Rules 2 and 3 each take one of the reports.'
          }),
          part('The rules that show what the driver found', [[fitField(blocks[0], fit[0]), fitField(blocks[1], fit[1]), pick('at both blocks', RULE113.options, RULE113.name(both), bothWrong)]], { why: why })
        ]
      };
    }
  });

  // ----- question 4: the gate, report by report
  function clock113(s) { return two111(Math.floor(s / 3600)) + ':' + two111(Math.floor(s % 3600 / 60)) + ':' + two111(s % 60); }
  // for each report of a log in the order of time: n, the reports of its ticket in the last `window` seconds with this one, and whether it passes
  function gate113(log, most, window) {
    return log.map(function (x, i) {
      var n = count113(log.slice(0, i + 1), function (e) { return e.ticket === x.ticket && e.at > x.at - window; });
      return { n: n, ok: n <= most };
    });
  }
  function ticket113(r) { var L = 'ABCDEFGHJKLMNPQRSTUVWXYZ'.split(''), D = '23456789'.split(''); return r.pick(L) + r.pick(D) + r.pick(L) + r.pick(D); }
  kind('B1.1.3', {
    id: 'gate', q: 4, p: 'a', land: 2, form: 'Trace', tag: 'the sender', keeps: 'the three steps of the gate', of: 60,
    make: function (r) {
      var W, M, win, plot, codes, R1, R2, S, ev, burst, walk, t, i, j, c, ok, tries = 0;
      do {
        if (++tries > 5000) throw new Error('B1.1.3 gate: no log that keeps clear of the edge of the window in 5,000 tries');
        W = r.pick([5, 10, 10, 15]); M = r.pick([2, 3, 3]); win = 60 * W; plot = r.pick(['late', 'late', 'second', 'honest']);
        codes = [];
        while (codes.length < 3) {
          c = ticket113(r);
          if (['K7Q2', 'M3X9', 'P4T8'].indexOf(c) < 0 && codes.every(function (x) { return x.charAt(0) !== c.charAt(0); })) codes.push(c);
        }
        R1 = codes[0]; R2 = codes[1]; S = codes[2]; ev = []; burst = [];
        var t0 = 3600 * r.int(19, 22) + 60 * r.int(2, 20) + r.int(0, 59);
        var add = function (at, ticket) { ev.push({ at: at, ticket: ticket }); };
        if (plot === 'late') {   // a burst of the script, one report more than the gate lets pass. Then one more, when part of the burst has left the window
          c = r.pick(M === 3 ? ['aba', 'aab', 'abb', 'aaa'] : ['aba', 'aab', 'abb']);   // who sends the first three reports: all inside one window
          add(t0, R1);
          add(t0 + r.int(70, 200), c.charAt(1) === 'a' ? R1 : R2);
          add(t0 + r.int(Math.round(0.45 * win), win - 40), c.charAt(2) === 'a' ? R1 : R2);
          t = Math.max(ev[1].at, ev[2].at) + r.int(120, 420);
          for (i = 0; i <= M; i++) { burst.push(t); add(t, S); t += r.int(2, 7); }
          if (M === 2) add(burst[M] + r.int(60, 200), R2);
          j = r.int(1, burst.length);   // the reports of the burst that have left the window when the last report comes
          add(burst[j - 1] + win + (j < burst.length ? r.int(1, burst[j] - burst[j - 1] - 1) : r.int(5, 90)), S);
        } else if (plot === 'second') {   // two bursts of the script inside one window, and a last report when only the first burst has left it
          add(t0, R1);
          add(t0 + r.int(70, 200), R2);
          t = t0 + r.int(240, 500);
          for (i = 0; i < M; i++) { burst.push(t); add(t, S); t += r.int(2, 7); }
          t = burst[0] + r.int(Math.round(0.35 * win), Math.round(0.7 * win));
          add(t, S); add(t + r.int(2, 7), S);
          if (M === 2) add(t + r.int(40, 150), R1);
          add(r.int(burst[M - 1] + win + 2, t + win - 2), S);
        } else {   // a resident walks past the blocks and sends one true report more than the gate lets pass. The script sends three
          walk = [t0];
          for (i = 1; i <= M; i++) walk.push(walk[i - 1] + r.int(50, Math.floor((win - 40) / M)));
          walk.forEach(function (at) { add(at, R1); });
          j = r.int(0, M - 1);   // the script sends between two reports of the walk
          t = walk[j] + r.int(20, walk[j + 1] - walk[j] - 22);
          for (i = 0; i < 3; i++) { add(t, S); t += r.int(2, 7); }
          if (M === 2) add(walk[M] + r.int(40, 150), R2);
          j = r.int(1, walk.length);   // the reports of the walk that have left the window when the resident reports once more
          add(walk[j - 1] + win + (j < walk.length ? r.int(20, 25) : r.int(20, 200)), R1);
        }
        ev.sort(function (a, b) { return a.at - b.at; });
        ok = ev.length === 8 && ev[0].ticket === R1 && ev[7].at < 24 * 3600 && ev.every(function (x, k) {
          return ev.slice(0, k).every(function (e) {
            var apart = x.at - e.at;
            return apart > 0 && (e.ticket !== x.ticket || (apart !== win && (x.ticket === S || Math.abs(apart - win) >= 20)));
          });
        });
      } while (!ok);
      var three = count113(codes, function (code) { return ev.some(function (x) { return x.ticket === code; }); }) === 3;
      var from = r.int(0, 7), walked = 0, sent = 0;
      ev.forEach(function (x) {   // the script goes down the list of blocks, 40 trolleys at each. A resident who walks goes from block to block
        if (x.ticket === S) { x.block = ESTATE111[(from + sent++) % 8]; x.count = 40; }
        else if (plot === 'honest' && x.ticket === R1) { x.block = ESTATE111[(from + 3 + walked++) % 8]; x.count = r.int(1, 6); }
        else { x.block = r.pick(ESTATE111); x.count = r.int(1, 9); }
      });
      var traced = gate113(ev, M, win), strict = gate113(ev, M - 1, win);
      var nField = function (i) {
        var x = ev[i], here = 'Report ' + (i + 1) + ': ', inside = function (e) { return e.at > x.at - win; }, upTo = ev.slice(0, i + 1);
        var anyone = count113(upTo, inside), ever = count113(upTo, function (e) { return e.ticket === x.ticket; });
        var passed = count113(ev.slice(0, i), function (e, k) { return e.ticket === x.ticket && inside(e) && traced[k].ok; }) + 1;
        return num('report ' + (i + 1) + ': n', traced[i].n, [
          [ever, here + 'only the last ' + W + ' minutes count. Which reports of this ticket are older than that?'],
          [passed, here + 'a refused report has still been sent. Step 1 counts it.'],
          [anyone, here + 'count the reports of this ticket only.'],
          [traced[i].n - 1, here + 'n counts this report too.']
        ]);
      };
      var okField = function (i) {
        return pick('report ' + (i + 1) + ': accepted?', ['yes', 'no'], traced[i].ok ? 'yes' : 'no', [traced[i].ok
          ? ['no', 'Report ' + (i + 1) + ': compare its n with ' + M + '. Step 2 refuses a report only when its n is more than ' + M + ': an n of exactly ' + M + ' passes.']
          : ['yes', 'Report ' + (i + 1) + ': compare its n with ' + M + '. Step 2 refuses every report whose n is more than ' + M + ', whoever sends it.']]);
      };
      var rows = range(1, 8), ofScript = function (x) { return x.ticket === S; };
      var tally = function (trace) {
        return { script: count113(ev, function (x, k) { return ofScript(x) && trace[k].ok; }), residents: count113(ev, function (x, k) { return !ofScript(x) && !trace[k].ok; }) };
      };
      var was = tally(traced), now = tally(strict), scripts = count113(ev, ofScript), residents = 8 - scripts;
      var dropped = rows.filter(function (i) { return count113(ev.slice(0, i + 1), function (e) { return e.ticket === ev[i].ticket; }) > traced[i].n; }).pop();
      var gone = dropped == null ? 0 : count113(ev.slice(0, dropped + 1), function (e) { return e.ticket === ev[dropped].ticket; }) - traced[dropped].n;
      return {
        spec: { most: M, minutes: W, script: S, log: ev.map(function (x) { return [clock113(x.at), x.ticket, x.block, x.count]; }) },
        stem: [
          P('On another evening, ' + (three ? 'three' : 'two') + ' tickets send eight reports. Ticket `' + S + '` is a script. '
            + (plot !== 'honest' ? (three ? 'The other two tickets are residents.' : 'The other ticket is a resident.')
              : three ? 'The other two are residents: ticket `' + R1 + '` walks past the blocks and reports each one truly.' : 'Ticket `' + R1 + '` is a resident who walks past the blocks and reports each one truly.')),
          TABLE(['step', 'the gate'], [['1', 'Find n: the reports that this ticket has sent in the last ' + W + ' minutes, accepted or not, with this one.'],
            ['2', 'If n is more than ' + M + ', refuse the report.'], ['3', 'Otherwise accept it.']]),
          TABLE(['report', 'time', 'ticket', 'block', 'count'], ev.map(function (x, k) { return [String(k + 1), '`' + clock113(x.at) + '`', '`' + x.ticket + '`', x.block, String(x.count)]; })),
          P('Report 1 is done: its n is 1, and the gate accepts it.')
        ],
        parts: [
          part('The log: n, and yes or no, for reports 2 to 8', [rows.slice(0, 4).map(nField), rows.slice(4).map(nField), rows.map(okField)], {
            rule: 'One mark for n of reports 2 to 5, one for n of reports 6 to 8, and one for the seven answers of yes or no.',
            show: [TABLE(['report', 'time', 'ticket', 'n', 'accepted?'], ev.map(function (x, k) { return [String(k + 1), '`' + clock113(x.at) + '`', '`' + x.ticket + '`', String(traced[k].n), traced[k].ok ? 'yes' : 'no']; }))],
            why: (dropped == null ? 'Every earlier report of a ticket is still inside the ' + W + ' minutes when its next one comes. '
              : 'When report ' + (dropped + 1) + ' comes, ' + many(gone, 'earlier report', 'earlier reports') + ' of its ticket ' + (gone === 1 ? 'is' : 'are') + ' older than ' + W + ' minutes and no longer ' + (gone === 1 ? 'counts' : 'count') + '. ')
              + 'Step 1 counts the reports of one ticket only, and it counts the refused ones too.'
          }),
          part('What the gate did', [[
            num('reports of the script that the gate accepted', was.script, [
              [scripts, 'That is every report of the script. Did the gate accept them all?'],
              [scripts - was.script, 'Those are the reports of the script that the gate refused.'],
              [8 - (scripts - was.script) - was.residents, 'Count the accepted reports of ticket `' + S + '` only.']
            ]),
            num('reports of residents that the gate refused', was.residents, [
              [scripts - was.script, 'Those are refused reports of the script. Count the refused reports of the other tickets.'],
              [scripts - was.script + was.residents, 'That counts the refused reports of the script too.'],
              [residents - was.residents, 'Those are the reports of residents that the gate accepted.']
            ])
          ]], { why: 'The gate accepted ' + was.script + ' of the ' + scripts + ' reports of the script. ' + (was.residents ? 'It also refused ' + many(was.residents, 'report', 'reports') + ' of a resident: a gate counts reports, and it cannot see who sends them.' : 'It refused no report of a resident.') }),
          part('A stricter gate: step 2 refuses a report when n is more than ' + (M - 1), [[
            num('reports of the script that the stricter gate accepts', now.script, [
              [was.script, 'That is the gate as it was. Compare each n of the script with ' + (M - 1) + '.'],
              [scripts - now.script, 'Those are the reports of the script that it refuses.']
            ]),
            num('reports of residents that it refuses', now.residents, [
              [was.residents, 'That is the gate as it was. Is there a report of a resident whose n is more than ' + (M - 1) + '?'],
              [residents - now.residents, 'Those are the reports of residents that it accepts.']
            ])
          ]], {
            why: 'No n changes, because step 1 counts refused reports too. Only the test of step 2 changes. '
              + (now.residents > was.residents ? 'The stricter gate stops ' + many(was.script - now.script, 'more report', 'more reports') + ' of the script, and it refuses ' + many(now.residents - was.residents, 'more report of a resident', 'more reports of residents') + '. A gate counts reports: it cannot see who sends them.'
                : 'Here the stricter gate stops ' + many(was.script - now.script, 'more report', 'more reports') + ' of the script and refuses no more reports of residents.')
          })
        ]
      };
    }
  });

  // ----- question 5: three rules that fit the practice photos, and three photos sent later
  // What a photo shows: [what, wheels, a wire basket, an orange handle]. The key names the rules that are wrong for it.
  // None of these is one of the shop's trolleys:
  var THINGS113 = {
    none: [['a bicycle', 2, false, false], ['a kick scooter', 2, false, false], ['a wheelbarrow', 1, false, false], ['a market trolley on two wheels', 2, false, false]],
    A: [['a pram', 4, false, false], ['a suitcase on four wheels', 4, false, false], ['a skateboard', 4, false, false], ['a toy car', 4, false, false]],
    B: [['a bicycle with a wire basket', 2, true, false], ['a tricycle with a wire basket', 3, true, false]],
    C: [['a kick scooter with an orange handle', 2, false, true], ['a tricycle with an orange handle', 3, false, true]],
    AB: [["another shop's trolley, with a green handle", 4, true, false], ['a mobility scooter with a wire basket', 4, true, false]],
    AC: [['a toy wagon with an orange handle', 4, false, true], ['a flat trolley for boxes, with an orange handle', 4, false, true]],
    BC: [["one of the shop's hand baskets, of wire with an orange handle", 0, true, true]]
  };
  // and these are, as a photo may show them:
  var OWN113 = {
    none: [['a trolley of the shop by the bins', 4, true, true], ['a trolley of the shop in the car park', 4, true, true]],
    A: [['a trolley of the shop on its side, one wheel gone', 3, true, true], ['a trolley of the shop, half behind a pillar', 2, true, true]],
    B: [['a trolley of the shop, a raincoat over its basket', 4, false, true]],
    C: [['a trolley of the shop, its handle wrapped in a plastic bag', 4, true, false]]
  };
  var ABC113 = among113(['A', 'B', 'C'], '', ''), PHOTO113 = among113(['7', '8', '9'], 'photo ', 'photos ');
  var FEATURE113 = { A: 'four wheels', B: 'a wire basket', C: 'an orange handle' };
  function says113(rule, p) { return rule === 'A' ? p[1] === 4 : rule === 'B' ? p[2] : p[3]; }   // what a rule says of a photo: true for a trolley of the shop
  function right113(rule, photos) { return count113(photos, function (p) { return says113(rule, p) === p[4]; }); }
  kind('B1.1.3', {
    id: 'photos', q: 5, land: 2, form: 'Can or not?', tag: 'the test', keeps: 'the three rules of the program', of: 60,
    make: function (r) {
      var ABC = ['A', 'B', 'C'], yn = function (x) { return x ? 'yes' : 'no'; }, tries = 0;
      var target = r.pick([['B', 'C'], ['B', 'C'], ['A', 'C'], ['A', 'C'], ['A', 'B'], ['A', 'B'], ['A', 'B', 'C']]);   // the rules that are right for all six practice photos
      var broken = ABC.filter(function (x) { return target.indexOf(x) < 0; })[0];
      var few = r.pick([1, 1, 2]), others = broken ? r.sample(THINGS113[broken], few).concat(r.sample(THINGS113.none, 3 - few)) : r.sample(THINGS113.none, 3);
      var practice = range(0, 3).map(function () { return ['a trolley of the shop', 4, true, true, true]; }).concat(r.shuffle(others).map(function (t) { return t.concat([false]); }));
      var pool = [], later, scores, key;
      for (key in THINGS113) THINGS113[key].forEach(function (t) { if (others.indexOf(t) < 0 && key !== 'none') pool.push(t.concat([false])); });
      for (key in OWN113) OWN113[key].forEach(function (t) { pool.push(t.concat([true])); });
      do {   // three later photos that tell the rules of the target apart, with a trolley of the shop and a thing that is none among them
        if (++tries > 5000) throw new Error('B1.1.3 photos: no three later photos tell the rules apart in 5,000 tries');
        later = r.sample(pool, 3);
        scores = ABC.map(function (x) { return right113(x, later); });
      } while (once113(target.map(function (x) { return scores[ABC.indexOf(x)]; })).length < target.length
        || !later.some(function (p) { return p[4]; }) || !later.some(function (p) { return !p[4]; }));
      var fit = ABC.map(function (x) { return right113(x, practice) === 6; });
      var score = function (x) { return scores[ABC.indexOf(x)]; };
      var ranked = target.slice().sort(function (a, b) { return score(b) - score(a); }), best = ranked[0], worst = ranked[ranked.length - 1];
      var wrongOf = function (x) { return later.map(function (p) { return says113(x, p) !== p[4]; }); };
      var telling = 7 + range(0, 3).filter(function (i) { return wrongOf(worst)[i] && !wrongOf(best)[i]; })[0];   // a later photo that the weakest rule gets wrong and the best one gets right
      var fitWrong = ABC113.all.map(function (g, i) {
        var bad = ABC.filter(function (x, k) { return g[k] && !fit[k]; })[0], o = ABC113.options[i];
        return bad ? [o, 'Check rule ' + bad + ' against photos 4 to 6. A thing that is no trolley may still have ' + FEATURE113[bad] + '.']
          : i === 0 ? [o, 'A rule is right for a photo when it says yes for a trolley of the shop and no for anything else. Check each rule against all six.']
            : [o, 'Another rule is right for all six as well. Check each rule against photos 4 to 6.'];
      });
      var scoreField = function (x) {
        var said = count113(later, function (p) { return says113(x, p); });
        return num('rule ' + x + ': right out of 3', score(x), [[3 - score(x), 'Rule ' + x + ': that is the number of photos that it gets wrong.'],
          [said, 'Rule ' + x + ': that is the number of photos for which it says yes. A rule is right when it says the same as the last column, yes or no.']]);
      };
      var bestWrong = ABC.map(function (x) {
        return ['rule ' + x, fit[ABC.indexOf(x)] ? 'Among the rules that are right for all six, another one gets more of photos 7 to 9 right.'
          : 'Check rule ' + x + ' against the six practice photos first. The program keeps only a rule that is right for all six.'];
      });
      var missWrong = [[PHOTO113.name(wrongOf(best)), 'Those are the photos that the best of those rules gets wrong. Take the weakest one.'],
        [PHOTO113.name(wrongOf(worst).map(function (x) { return !x; })), 'Those are the photos that it gets right.']];
      PHOTO113.options.forEach(function (o) { missWrong.push([o, 'Take the rule that is right for all six and has the lowest score on photos 7 to 9. For which photos does it not say the same as the last column?']); });
      var head = ['photo', 'what it shows', 'wheels', 'wire basket', 'orange handle', "the shop's trolley?"];
      var line = function (no, p) { return [no, p[0], String(p[1]), yn(p[2]), yn(p[3]), yn(p[4])]; };
      return {
        spec: { practice: practice, later: later },
        stem: [
          P('In week 5 the program gets six other practice photos, which the students have labelled. It looks for a rule that is right for all six. Three rules that it could find: **A** four wheels, **B** a wire basket, **C** an orange handle. A rule says yes when the photo shows its feature. It is right when the last column says the same.'),
          TABLE(head, [line('1 to 3', ['three trolleys of the shop', 4, true, true, true])].concat(practice.slice(3).map(function (p, i) { return line(String(i + 4), p); })), 'The practice photos', true),
          P('Later, residents send photos 7 to 9. The last column says what each one really shows.'),
          TABLE(head, later.map(function (p, i) { return line(String(i + 7), p); }), 'Sent later by residents', true)
        ],
        parts: [
          part('The practice photos', [[pick('the rules that are right for all six', ABC113.options, ABC113.name(fit), fitWrong)]], {
            why: (broken ? 'Rule ' + broken + ' is wrong for ' + and111(practice.slice(3).filter(function (p) { return says113(broken, p); }).map(function (p) { return p[0]; })) + (few === 1 ? ': it has ' : ': each has ') + FEATURE113[broken] + ' too. ' : '')
              + (target.length === 3 ? 'All three rules are' : 'Rules ' + target.join(' and ') + ' are') + ' right for all six, so the practice photos cannot tell them apart.'
          }),
          part('Photos 7 to 9: how many each rule gets right', [[scoreField('A')], [scoreField('B')], [scoreField('C')]], {
            rule: 'One mark for each rule.',
            show: [TABLE(['photo', 'rule A says', 'rule B says', 'rule C says', "the shop's trolley?"], later.map(function (p, i) { return [String(i + 7)].concat(ABC.map(function (x) { return yn(says113(x, p)); }), [yn(p[4])]); }))],
            why: 'A rule is right for a photo when it says the same as the last column. Saying no to a thing that is no trolley is right too.'
          }),
          part('The rules that are right for all six, on photos 7 to 9', [[
            pick('the best rule on photos 7 to 9, among the rules that are right for all six', ['rule A', 'rule B', 'rule C'], 'rule ' + best, bestWrong),
            pick('the later photos that the weakest of those rules gets wrong', PHOTO113.options, PHOTO113.name(wrongOf(worst)), missWrong)
          ]], {
            why: 'Rule ' + best + ' gets ' + score(best) + ' of the 3 later photos right, and rule ' + worst + ' only ' + score(worst) + '. ' + (target.length === 3 ? 'All three rules' : 'Both') + ' are right for all six practice photos, so a program that stops at the first rule that fits may keep rule ' + worst
              + '. A practice photo like photo ' + telling + ' would have told the two apart.'
          })
        ]
      };
    }
  });

  // ----- question 7: two orders for the round of the van
  function round113(order, shop, load, next, change, how) {   // the minute at which each block is cleared, and the changes of street. how: a way of getting it wrong
    var now = 0, here = how === 'there' ? street113(order[0]) : shop, at = [], changes = 0;
    order.forEach(function (b) {
      var s = street113(b);
      if (s !== here) changes++;
      now += how === 'next' ? next : how === 'change' ? change : s === here ? next : change;
      if (how === 'arrive') at.push(now);
      now += how === 'noload' ? 0 : load;
      if (how !== 'arrive') at.push(now);
      here = s;
    });
    return { at: at, changes: changes };
  }
  kind('B1.1.3', {
    id: 'round', q: 7, p: 'a', land: 2, form: 'Like that also can?', tag: 'the order', keeps: 'the two rounds of the van', of: 60,
    make: function (r) {
      var stops, blocks, counts, shop, load, next, change, most, byStreet, r1, r2, onShop, chosen, nums, ok, tries = 0, far = r.bool(0.7);   // far: the block with the most trolleys is not on the shop's street
      var down = function (list) { return list.slice().sort(function (a, b) { return counts[b] - counts[a]; }); };
      var on = function (street) { return function (b) { return street113(b) === street; }; }, off = function (street) { return function (b) { return street113(b) !== street; }; };
      do {
        if (++tries > 5000) throw new Error('B1.1.3 round: no morning with two rounds that differ in 5,000 tries');
        stops = r.pick([5, 6, 6]);
        chosen = r.sample(ESTATE111, stops); nums = r.sample(range(1, 10), stops);
        blocks = ESTATE111.filter(function (b) { return chosen.indexOf(b) >= 0; });
        counts = {};
        blocks.forEach(function (b, i) { counts[b] = nums[i]; });
        shop = r.pick(['Jalan Satu', 'Jalan Dua']); load = r.pick([3, 4, 5]); next = r.pick([2, 3]); change = r.pick([5, 6, 7, 8]);
        most = down(blocks);
        byStreet = down(blocks.filter(on(shop))).concat(down(blocks.filter(off(shop))));
        r1 = round113(most, shop, load, next, change); r2 = round113(byStreet, shop, load, next, change);
        onShop = count113(blocks, on(shop));
        ok = onShop >= 2 && stops - onShop >= 2 && r1.changes >= 2 && r1.at[stops - 1] < 60 && (street113(most[0]) !== shop) === far
          && !(sameList(most, ['15', '13', '18', '16', '11', '14']) && load === 4 && next === 2 && change === 6);   // the last one is the printed morning
      } while (!ok);
      var end1 = r1.at[stops - 1], end2 = r2.at[stops - 1], top = most[0], place = byStreet.indexOf(top), waits = r2.at[place] - r1.at[0];
      var otherStreet = shop === 'Jalan Satu' ? 'Jalan Dua' : 'Jalan Satu';
      var up = function (list) { return down(list).reverse(); };
      var minutes = function (label, order, mine, theirs, other) {
        var go = function (how) { return round113(order, shop, load, next, change, how).at; };
        return seq(label, mine.at, [
          [go('next'), 'A drive to a block on the other street takes ' + change + ' minutes, not ' + next + '.'],
          [go('arrive'), 'Those are the minutes at which the van arrives. A block is cleared after ' + load + ' more minutes of loading.'],
          [go('noload'), 'Add the ' + load + ' minutes of loading at each block.'],
          [go('there'), 'The van starts at the shop, on ' + shop + '. Is the first block on that street?'],
          [go('change'), 'A drive to a block on the same street takes ' + next + ' minutes, not ' + change + '.'],
          [theirs.at, 'Those are the minutes of round ' + other + '.']
        ]);
      };
      var firstOff = street113(most[0]) !== shop;
      return {
        spec: { counts: counts, start: '06:00', shop_street: shop, load: load, next_block: next, change_street: change },
        stem: [
          P('The list of another morning has ' + stops + ' blocks. Blk 11 to 14 stand on Jalan Satu, and Blk 15 to 18 on Jalan Dua. The van leaves the shop, on ' + shop + ', at 06:00. It takes ' + next + ' minutes to reach a block on the same street, '
            + change + ' minutes to reach one on the other street, and ' + load + ' minutes to load at each block.'),
          TABLE(['block', 'trolleys'], blocks.map(function (b) { return ['Blk ' + b, String(counts[b])]; })),
          P("**Round 1:** the most trolleys first. **Round 2:** one street at a time, the shop's street first, and the most first on each street.")
        ],
        parts: [
          part('Round 1: the most trolleys first', [[
            seq('round 1: the ' + stops + ' blocks in order (type 15 for Blk 15)', most, [
              [byStreet, 'That is one street at a time. Round 1 goes to the block with the most trolleys next, on either street.'],
              [most.slice().reverse(), 'Round 1 begins with the most trolleys, not with the fewest.'],
              [blocks, 'That is the order of the table. Sort the blocks by their trolleys, the most first.']
            ]),
            minutes('round 1: cleared at, in minutes after 06:00 (type 10 for 06:10)', most, r1, r2, 2)
          ]], { show: [TABLE(['stop', 'block', 'trolleys', 'cleared at'], most.map(function (b, i) { return [String(i + 1), 'Blk ' + b, String(counts[b]), '06:' + two111(r1.at[i])]; }))],
            why: 'Each stop is a drive and then ' + load + ' minutes of loading: ' + next + ' + ' + load + ' = ' + (next + load) + ' minutes on the same street, and ' + change + ' + ' + load + ' = ' + (change + load) + ' minutes after a change of street.' }),
          part('Round 2: the blocks in order', [[
            seq('round 2: the ' + stops + ' blocks in order', byStreet, [
              [most, 'That is round 1 again. Round 2 clears one street, then the other.'],
              [down(blocks.filter(off(shop))).concat(down(blocks.filter(on(shop)))), "Round 2 begins on the shop's street, " + shop + '.'],
              [blocks.filter(on(shop)).concat(blocks.filter(off(shop))), 'On each street, the block with the most trolleys comes first.'],
              [up(blocks.filter(on(shop))).concat(up(blocks.filter(off(shop)))), 'On each street, the block with the most trolleys comes first.']
            ])
          ]], { why: 'First the blocks of ' + shop + ', the most trolleys first: ' + down(blocks.filter(on(shop))).join(', ') + '. Then the blocks of ' + otherStreet + ' in the same way: ' + down(blocks.filter(off(shop))).join(', ') + '.' }),
          part('Round 2: the minutes', [[minutes('round 2: cleared at, in minutes after 06:00', byStreet, r2, r1, 1)]],
            { show: [TABLE(['stop', 'block', 'trolleys', 'cleared at'], byStreet.map(function (b, i) { return [String(i + 1), 'Blk ' + b, String(counts[b]), '06:' + two111(r2.at[i])]; }))] }),
          part('The two rounds, side by side', [[
            num('changes of street in round 1', r1.changes, [
              firstOff ? [r1.changes - 1, 'The first drive is a change of street too, when the first block is not on the street of the shop.'] : [r1.changes + 1, 'The first block is on the street of the shop, so the first drive is no change.'],
              [stops - 1, 'Not every drive changes street. Count the drives that end on another street than they began.'],
              [stops, 'Not every drive changes street. Count the drives that end on another street than they began.']
            ]),
            num('changes of street in round 2', r2.changes, [
              [0, 'The van clears ' + shop + ' and then drives to ' + otherStreet + '. That drive is a change.'],
              [2, 'Round 2 ends on ' + otherStreet + '. It does not drive back.'],
              [r1.changes, 'That is round 1. Round 2 clears one street, then the other.']
            ]),
            num('minutes by which round 2 ends sooner', end1 - end2, [
              [end2, 'That is the minute at which round 2 ends. Take it away from the minute at which round 1 ends.'],
              [end1, 'That is the minute at which round 1 ends. Take away the minute at which round 2 ends.'],
              [change - next, 'That is what one change of street costs more than a drive on the same street. How many more changes has round 1?'],
              [r1.changes * (change - next), 'Round 2 changes street once too. Count only the changes that round 1 has more.']
            ])
          ]], { why: 'A change of street costs ' + change + ' minutes where a drive on the same street costs ' + next + ': ' + (change - next) + ' minutes more. Round 1 changes street ' + r1.changes + ' times and round 2 once: '
            + (r1.changes - 1) + ' × ' + (change - next) + ' = ' + (end1 - end2) + ' minutes.' }),
          part('Blk ' + top + ' has the most trolleys', [[
            num('minutes by which round 2 clears Blk ' + top + ' later than round 1 (type 0 if it is no later)', waits, waits > 0 ? [
              [r2.at[place], 'That is the minute at which round 2 clears Blk ' + top + '. Take away its minute in round 1.'],
              [0, 'In round 2 the blocks of ' + shop + ' come before Blk ' + top + '.'],
              [end1 - end2, 'That is the gain at the end of the round. Look at Blk ' + top + ' alone, in both rounds.']
            ] : [
              [end1 - end2, 'That is the gain at the end of the round. Look at Blk ' + top + ' alone, in both rounds.'],
              [r1.at[0], 'That is the minute at which round 1 clears it. At which minute does round 2 clear it?']
            ])
          ]], { why: waits > 0 ? 'Round 1 clears Blk ' + top + ' at 06:' + two111(r1.at[0]) + ', and round 2 only at 06:' + two111(r2.at[place]) + ', as stop ' + (place + 1) + '. Round 2 ends ' + (end1 - end2)
            + ' minutes sooner, and the block with the most trolleys waits ' + waits + ' minutes longer. Which round is better depends on what the students measure.'
            : 'Blk ' + top + ' stands on the street of the shop and has the most trolleys there, so both rounds clear it first. On this morning round 2 costs that block nothing, and it ends ' + (end1 - end2) + ' minutes sooner.' })
        ]
      };
    }
  });

  // ----- question 9: from a fault back to the one part to open
  var PARTS113 = [['A', 'Report screen', 'A resident picks a block, types a count, takes a photo and taps Send.'],
    ['B', 'Photo check', "Passes a report on only when its photo shows one of the shop's trolleys."],
    ['C', 'Gate', 'Passes a report on unless its ticket has sent more than 3 in the last 10 minutes.'],
    ['D', 'Tables', 'Keep every report that reaches them, and each block with its street.'],
    ['E', 'List', 'At 06:00, shows the driver the latest count of each block, the most first.'],
    ['F', 'Chart', 'On Mondays, shows the shop the reports of each block in the past week.']];
  // [the fault, the part to open, a hint for any other part, hints for the parts that tempt]
  var FAULTS113 = [
    ['The form takes a count of 0 and sends it.', 'A', 'which part does a resident type the count into?',
      { D: 'the tables keep what reaches them. Which part let a resident send that count?', C: 'the gate counts the reports of one ticket. It never reads the count of trolleys.' }],
    ['After a tap on Send, the form gives no sign. Residents tap it again and again.', 'A', 'no report is lost here. Which part should tell the resident that the report is sent?',
      { C: 'the gate may stop some of the extra reports, but it does not cause them. Which part leaves the resident unsure?' }],
    ['In sunlight, nobody can read the pale grey words of the form.', 'A', 'this fault comes before any report is sent. Which part does a resident see?', {}],
    ['The driver finds a pram at Blk 12. Its photo passed as a trolley.', 'B', 'which part looks at the photo of a report?',
      { E: 'the list shows what the tables hold. Which part should have stopped that report?', D: 'the tables keep what reaches them. Which part should have stopped that report?' }],
    ["The shop's new trolleys have blue handles. Every report of one is refused.", 'B', 'only one part cares what a trolley looks like.',
      { C: 'the gate refuses by counting the reports of a ticket. It never looks at a trolley.' }],
    ['A photo taken in heavy rain never passes, however clear the trolley is.', 'B', 'which part looks at the photo of a report?',
      { C: 'the gate refuses by counting the reports of a ticket. It never looks at a photo.' }],
    ["Another shop's green trolley is on the list. The driver may not take it.", 'B', 'which part should pass only the trolleys of this shop?',
      { E: 'the list shows what the tables hold. Which part should have stopped that report?', D: 'the tables keep what reaches them. Which part should have stopped that report?' }],
    ['A cleaner reports four blocks in six minutes. The fourth report is refused, though every one is true.', 'C', 'which part counts the reports that one ticket sends in a short time?',
      { B: 'nothing is said against the photo. Which part counts the reports of one ticket?' }],
    ['A ticket is refused once. After that it is refused all week.', 'C', 'which part decides by its ticket whether a report passes?',
      { B: 'the photo check looks at one photo at a time. Which part remembers what a ticket has sent?' }],
    ['On Monday the chart shows 400 reports that one ticket sent within a minute.', 'C', 'the chart shows what was kept. Which part should stop a ticket that sends so many reports?',
      { D: 'the tables keep what reaches them. Which part should stop a ticket that sends so many reports?' }],
    ['The list shows 40 trolleys at each of five blocks. One ticket sent all five reports in ten seconds.', 'C', 'the list shows what was kept. Which part should stop a ticket that sends reports so fast?',
      { D: 'the tables keep what reaches them. Which part should stop a ticket that sends reports so fast?' }],
    ['One report is kept twice, so the chart counts it twice.', 'D', 'the chart counts what it reads. Which part keeps each report?',
      { F: 'the chart counts what it reads, and it reads the report twice. Which part holds it twice?' }],
    ['Every screen spells the street of Blk 15 to 18 as Jalan Dau.', 'D', 'the same wrong street is on every screen. Where is the street of a block kept, once?',
      { A: 'residents no longer type the street: the form stopped asking for it. Where is the street of a block kept?' }],
    ['A report passes the gate. It is never on the list, and the chart does not count it.', 'D', 'the report passed the last test, and two screens miss it. Where should it have been kept?',
      { C: 'the report passed the gate, so the gate did its work. Which part comes next on the way down?' }],
    ['The list adds up the reports of a block. The chart is right.', 'E', 'the chart reads the same tables and is right. Which part works out the number of a block for the driver?',
      { D: 'the chart reads the same tables and is right, so the tables hold the right reports.' }],
    ['The list is ready only at 06:40, after the van has left.', 'E', 'which part must be ready when the van leaves?', {}],
    ['The list leaves out every block with one trolley. The chart counts the reports of those blocks.', 'E', 'the chart shows that the tables hold those reports. Which part leaves them out?', {}],
    ['The bars of the chart are right, but the names of the blocks under them are mixed up. The list is right.', 'F', 'the list reads the same tables and is right. Which part draws the bars and their names?',
      { D: 'the list reads the same tables and is right, so the tables hold each block with its reports.' }],
    ['On Monday the chart shows the week before last. The list is right every morning.', 'F', 'the list reads the same tables and is right. Which part chooses the week to show?', {}],
    ['The chart leaves out the reports of Sunday. The tables hold them.', 'F', 'the tables hold the reports, so they did their work. Which part reads them and leaves some out?', {}]
  ];
  kind('B1.1.3', {
    id: 'faults', q: 9, p: 'a', land: 3, form: 'Gostan', tag: 'the direction', keeps: 'the six parts of the page', of: 60,
    make: function (r) {
      var options = PARTS113.map(function (p) { return p[0] + ' ' + p[1]; }), option = function (letter) { return options['ABCDEF'.indexOf(letter)]; }, five, letters, tries = 0;
      do {   // five faults in at least four parts, and never three in one part
        if (++tries > 5000) throw new Error('B1.1.3 faults: no five faults in four parts in 5,000 tries');
        five = r.sample(FAULTS113, 5);
        letters = five.map(function (f) { return f[1]; });
      } while (once113(letters).length < 4);
      var fields = five.map(function (f, i) {
        var here = 'Fault ' + (i + 1) + ': ', wrong = [], key;
        for (key in f[3]) wrong.push([option(key), here + f[3][key]]);
        options.forEach(function (o) { wrong.push([o, here + f[2]]); });
        return pick('fault ' + (i + 1), options, option(f[1]), wrong);
      });
      var idle = 'ABCDEF'.split('').filter(function (x) { return letters.indexOf(x) < 0; });
      return {
        spec: { faults: five.map(function (f) { return f[0]; }) },
        stem: [
          P('In week 6 the page is in use, in six parts. A report passes from A to B to C to D. The list and the chart each read the tables.'),
          TABLE(['part', 'its one job'], PARTS113.map(function (p) { return ['**' + p[0] + '** ' + p[1], p[2]]; })),
          P('Five faults are reported. Work backwards from each fault to the one part to open. A part may hold two of the faults, or none.'),
          TABLE(['fault', 'what is reported'], five.map(function (f, i) { return [String(i + 1), f[0]]; }))
        ],
        parts: [part('The one part to open for each fault', [fields.slice(0, 3), fields.slice(3)], {
          rule: 'One mark for faults 1 to 3, and one for faults 4 and 5.',
          show: [TABLE(['fault', 'the part to open'], five.map(function (f, i) { return [String(i + 1), option(f[1])]; }))],
          why: 'Follow the report back along its way to the first part that could have caused the fault. A fault on one screen, while the other screen is right, is that screen\'s own. A fault on both screens lies in what both read. '
            + 'Nobody opens ' + (idle.length === 1 ? 'part ' + idle[0] : 'parts ' + and111(idle)) + ' here.'
        })]
      };
    }
  });
});
