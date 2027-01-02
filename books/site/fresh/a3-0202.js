/* The fresh questions of unit A3.2.2, entity relationship diagrams. Only the page of this unit loads this script: see "Fresh questions" in site/README.md.
   This unit prints no code. tools/fresh/a3_0202.py answers each question again: with code/er_lines.py, the model that the unit's diagrams
   were checked with, and with rules of its own. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, P = K.P, TABLE = K.TABLE, range = K.range;
  K.listings('A3.2.2', {}, {});

  function until(f) { var tries = 0, x; do { x = f(); tries += 1; if (tries > 60000) throw new Error('no question after 60,000 tries'); } while (!x); return x; }
  function others(all, right) { return all.filter(function (x) { return x !== right; }); }
  function has(a, x) { return a.indexOf(x) >= 0; }
  function uniq(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }); }
  function count(a, f) { return a.filter(f).length; }
  function and(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function mono(t) { return '`' + t + '`'; }
  function cap(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
  var NUMBER = ['no', 'one', 'two', 'three', 'four', 'five', 'six'];

  // ---------- the four signs: at the least, at the most (null: no end), and their parts in words ----------
  var SIGNS = ['one', 'none-one', 'many', 'none-many'];
  var LEAST = { one: 1, 'none-one': 0, many: 1, 'none-many': 0 }, MOST = { one: 1, 'none-one': 1, many: null, 'none-many': null };
  var PARTS = { one: 'two bars: one and only one', 'none-one': 'ring and bar: none or one', many: 'bar and toes: one or many', 'none-many': 'ring and toes: none or many' };
  var SHAPE = { one: 'two bars', 'none-one': 'ring and bar', many: 'bar and toes', 'none-many': 'ring and toes' }, WORDS = { one: 'one and only one', 'none-one': 'none or one', many: 'one or many', 'none-many': 'none or many' };
  function fits(sign, n) { return n >= LEAST[sign] && (MOST[sign] === null || n <= MOST[sign]); }
  function ER(boxes, links, more) { var d = { p: 'er', boxes: boxes, links: links }, k; for (k in more || {}) d[k] = more[k]; return { t: 'db', items: [d] }; }
  // one box in the middle and the others round it: left, right, below. A line is { box, say, back, out, mid }: out is the sign beside the
  // other box, mid the sign beside the middle, and back says that the verb begins in the middle
  function round(mid, lines, more, gap, down) {
    var boxes = {}, spots = [[0, 0], [2 * gap, 0], [gap, down]];
    boxes[lines[0].box] = { at: spots[0] }; boxes[mid] = { at: [gap, 0] };
    return ER(boxes, lines.map(function (l, i) {
      boxes[l.box] = { at: spots[i] };
      if (!l.out) return { a: l.box, b: mid, say: l.say };                            // both ends are left for the learner
      return l.back ? { a: mid, b: l.box, say: l.say, 'at-a': l.mid, 'at-b': l.out } : { a: l.box, b: mid, say: l.say, 'at-a': l.out, 'at-b': l.mid };
    }), more);
  }
  function plain(mid, lines) { return lines.map(function (l) { return [l.box, l.out, mid, l.mid]; }); }
  function signBlank(label, lead, right, least, most) {   // one of the four signs. A wrong one differs at the least or at the most
    return pick(label, SIGNS.map(function (s) { return PARTS[s]; }), PARTS[right], others(SIGNS, right).map(function (w) { return [PARTS[w], lead + (MOST[w] !== MOST[right] ? most : least)]; }));
  }

  // ---------- question 1: a drawing is read, one sentence for each line ----------
  // from the other box (out) and from the middle (mid): the question, and the two words of the box where it begins
  var GARGOYLES = [
    { box: 'Building', say: 'has', outs: ['one', 'none-one'], mids: ['many', 'none-many'], ask: ['How many gargoyles does one building have?', 'On how many buildings does one gargoyle stand?'] },
    { box: 'Carver', say: 'made', outs: SIGNS, mids: ['one', 'many', 'none-many'], ask: ['How many gargoyles did one carver make?', 'How many carvers made one gargoyle?'] },
    { box: 'Photo', say: 'shows', outs: SIGNS, mids: ['one', 'many', 'none-many'], ask: ['How many gargoyles does one photo show?', 'How many photos show one gargoyle?'] },
    { box: 'Repair', say: 'mends', outs: ['none-one', 'many', 'none-many'], mids: ['one', 'many'], ask: ['How many gargoyles does one repair mend?', 'How many repairs has one gargoyle had?'] }
  ];
  kind('A3.2.2', {
    id: 'read', q: 1, land: 1, form: 'Trace', tag: 'the line that is read', keeps: 'at least, at most', list: range(0, 60),
    make: function (r, item) {
      var mid = 'Gargoyle', leave = item % 4, atOut = Math.floor(item / 4) % 2 === 1;
      var it = until(function () {
        var lines = r.shuffle(GARGOYLES.filter(function (g, i) { return i !== leave; })).map(function (g) { return { box: g.box, say: g.say, out: r.pick(g.outs), mid: r.pick(g.mids), ask: g.ask }; });
        var begin = lines.map(function () { return r.bool() ? 'out' : 'mid'; });      // where each sentence begins
        if (uniq(begin).length < 2) return null;
        var far = lines.map(function (l, i) { return begin[i] === 'out' ? l.mid : l.out; }), near = lines.map(function (l, i) { return begin[i] === 'out' ? l.out : l.mid; });
        if (uniq(far).length < 3 || far.some(function (s, i) { return s === near[i]; })) return null;
        var keyed = range(0, 3).filter(function (i) { return (MOST[lines[i].out] === null) !== (MOST[lines[i].mid] === null) && (MOST[lines[i].out] === null) === atOut; });
        if (!keyed.length) return null;
        return { lines: lines, begin: begin, far: far, near: near, key: r.pick(keyed), order: r.shuffle([0, 1, 2]) };
      });
      var asked = it.order.map(function (i) {
        var l = it.lines[i], out = it.begin[i] === 'out';
        return { from: out ? l.box : mid, to: out ? mid : l.box, far: it.far[i], near: it.near[i], ask: l.ask[out ? 0 : 1] };
      });
      var MOSTS = ['0', '1', 'many'];
      function least(a, n) {
        var right = String(LEAST[a.far]);
        return pick(n + ': at least', MOSTS, right, others(MOSTS, right).map(function (w) {
          return [w, n + ': ' + (w === String(LEAST[a.near]) ? 'that is what the sign beside ' + a.from + ' says. You begin there, so read the sign at the other end.' : 'begin at ' + a.from + ' and look at the sign beside ' + a.to + '. Does it have a ring, or a bar in its place?')];
        }));
      }
      function most(a, n) {
        var right = MOST[a.far] === null ? 'many' : '1', close = MOST[a.near] === null ? 'many' : '1';
        return pick('at most', MOSTS, right, others(MOSTS, right).map(function (w) {
          return [w, n + ': ' + (w === '0' ? 'if none were the most, why would there be a line?' : w === close ? 'that is what the sign beside ' + a.from + ' says. You begin there, so read the sign at the other end.' : 'begin at ' + a.from + ' and look at the sign beside ' + a.to + '. What touches the box, toes or a bar?')];
        }));
      }
      var k = it.lines[it.key], home = MOST[k.out] === null ? k.box : mid, away = home === mid ? k.box : mid;
      return {
        spec: { lines: plain(mid, it.lines), asks: asked.map(function (a) { return a.ask; }), key: [k.box, mid] },
        stem: [
          P('A town keeps a list of the stone gargoyles on its old roofs. This is the drawing of the list.'),
          round(mid, it.lines, {}, 52, 27),
          TABLE(['number', 'question'], asked.map(function (a, i) { return [String(i + 1), a.ask]; }), 'Each question begins at one box')
        ],
        parts: [
          part('Read the answers from the drawing: at least how many, and at most how many?', asked.map(function (a, i) { return [least(a, i + 1), most(a, i + 1)]; }), {
            show: [TABLE(['number', 'you begin at', 'the sign at the other end', 'so it is'], asked.map(function (a, i) { return [String(i + 1), mono(a.from), SHAPE[a.far], WORDS[a.far]]; }))],
            why: 'You begin at one box and read the sign at the other end of the line.'
          }),
          part('Look at the line between ' + mono(k.box) + ' and ' + mono(mid) + '. In which of the two boxes is its foreign key?', [[pick('the foreign key is in', [k.box, mid], home, [[away, 'One row of ' + away + ' can have many rows of ' + home + '. Would all their numbers fit in one cell?']])]], {
            why: 'The foreign key is at the toes: each row of ' + mono(home) + ' names ' + (fits(home === mid ? k.out : k.mid, 0) ? 'one row of ' + mono(away) + ' at the most, or none.' : 'its one row of ' + mono(away) + '.')
          })
        ]
      };
    }
  });

  // ---------- question 2: a rule of the drawing, or only so today ----------
  var PAIRS = []; SIGNS.forEach(function (a) { SIGNS.forEach(function (b) { if (!(a === 'one' && b === 'one') && !(a === 'none-many' && b === 'none-many')) PAIRS.push([a, b]); }); });
  function holds(c, how, k) { return how === 'min' ? c.every(function (n) { return n >= k; }) : how === 'max' ? c.every(function (n) { return n <= k; }) : how === 'is' ? c.every(function (n) { return n === k; }) : c.some(function (n) { return n === k; }); }
  function promised(sign, how, k) { return how === 'min' ? LEAST[sign] >= k : how === 'max' ? MOST[sign] !== null && MOST[sign] <= k : how === 'is' ? LEAST[sign] === k && MOST[sign] === k : false; }
  var SAYS = {
    ship: { min: function (k, who) { return (who ? 'ship ' + who : 'each ship') + ' has a builder'; }, max: function (k) { return k === 1 ? 'no ship has two builders' : 'no ship has three builders'; }, is: function (k, who) { return (who ? 'ship ' + who : 'each ship') + ' has just one builder'; }, some: function (k) { return 'there is a ship ' + ['without a builder', 'with just one builder', 'with two builders'][k]; } },
    member: { min: function (k, who) { return (who ? 'member ' + who : 'each member') + ' has a ship'; }, max: function (k) { return 'no member has more than ' + NUMBER[k] + (k === 1 ? ' ship' : ' ships'); }, is: function (k, who) { return (who ? 'member ' + who : 'each member') + ' has just one ship'; }, some: function (k) { return 'there is a member ' + ['without a ship', 'with just one ship', 'with two ships'][k]; } },
    club: { size: function (k) { return 'the club has ' + NUMBER[k] + ' members'; }, more: function (k) { return 'there are ' + (k > 0 ? 'more ships than members' : k < 0 ? 'fewer ships than members' : 'as many ships as members'); } }
  };
  var NEVER = { ship: ['a ship without a builder', 'a ship with one builder', 'a ship with two builders', 'a ship with three builders'], member: ['a member without a ship', 'a member with one ship', 'a member with two ships', 'a member with six ships'] }, HOW = [0, 1, 2, 3], SIX = [0, 1, 2, 6];
  function goodFive(five, rules) {
    function some(f) { return five.some(f); }
    if (count(five, function (s) { return s.rule; }) !== rules || !some(function (s) { return s.of === 'ship'; }) || !some(function (s) { return s.of === 'member'; }) || count(five, function (s) { return s.how === 'some'; }) > 1) return false;
    if (!some(function (s) { return !s.rule && !s.who && (s.how === 'min' || s.how === 'is' || (s.how === 'max' && s.k === 1)); })) return false;      // one is so in every row today, and is no rule
    return ['ship', 'member'].every(function (o) { var h = five.filter(function (s) { return s.of === o; }).map(function (s) { return s.how; }); return uniq(h).length === h.length && !(has(h, 'is') && (has(h, 'min') || has(h, 'max'))); });   // no sentence says what another one says
  }
  kind('A3.2.2', {
    id: 'always', q: 2, land: 1, form: 'Can or not?', tag: 'a rule, or only today', keeps: 'one line, and the rows of one day', list: range(0, 60),
    make: function (r, item) {
      var sign = PAIRS[item % PAIRS.length], rules = [2, 3, 1, 2, 3][item % 5];
      var it = until(function () {
        if (r.int(0, 400) === 0) rules = r.int(1, 4);                                  // some drawings promise little: then another number of rules
        var names = ['A', 'B', 'C', 'D'], ships = range(11, 11 + r.int(3, 6)), by;
        if (r.bool()) by = ships.map(function () { return r.sample(names, r.pick(range(0, 4).filter(function (n) { return fits(sign[0], n); }))); });     // each ship takes its builders, or each member takes ships
        else { by = ships.map(function () { return []; }); names.forEach(function (m) { r.sample(range(0, ships.length), r.pick(range(0, 4).filter(function (n) { return fits(sign[1], n); }))).forEach(function (i) { by[i].push(m); }); }); }
        var ofShip = by.map(function (b) { return b.length; });
        if (!ofShip.every(function (n) { return fits(sign[0], n); })) return null;
        var ofMember = names.map(function (m) { return count(by, function (b) { return has(b, m); }); });
        if (!ofMember.every(function (n) { return fits(sign[1], n); }) || Math.max.apply(null, ofMember) > 4 || count(ofMember, function (n) { return n; }) < 2) return null;
        var all = r.pick([[], [], [{ of: 'club', how: 'size', k: names.length, rule: false }], [{ of: 'club', how: 'more', k: ships.length - names.length, rule: false }]]);   // no sign counts the whole list
        [['ship', ofShip, sign[0]], ['member', ofMember, sign[1]]].forEach(function (s) {
          var facts = [['min', 1], ['is', 1], ['some', 0], ['some', 2]].concat(s[2] === 'one' ? [] : [['some', 1]], s[0] === 'ship' ? [['max', 1], ['max', 2]] : [['max', Math.max.apply(null, s[1])]]);
          facts.forEach(function (x) { if (holds(s[1], x[0], x[1])) all.push({ of: s[0], how: x[0], k: x[1], rule: promised(s[2], x[0], x[1]) }); });
          var i = r.int(0, s[1].length - 1), who = (s[0] === 'ship' ? ships : names)[i];                                                     // the same said of one of them by name
          [['min', 1], ['is', 1]].forEach(function (x) { if (holds([s[1][i]], x[0], x[1])) all.push({ of: s[0], how: x[0], k: x[1], who: String(who), rule: promised(s[2], x[0], x[1]) }); });
        });
        if (all.length < 5) return null;
        var five = null;
        range(0, 60).some(function () { var x = r.sample(all, 5); if (goodFive(x, rules)) five = x; return five; });
        if (!five) return null;
        var can = [], cannot = [];
        ['ship', 'member'].forEach(function (o, side) { range(0, 4).forEach(function (i) { var n = (side ? SIX : HOW)[i]; (fits(sign[side], n) ? can : cannot).push([o, n, NEVER[o][i]]); }); });
        if (can.length < 3) return null;
        var right = r.pick(cannot);
        return { names: names, ships: ships, by: by, five: five, right: right, options: r.shuffle([right].concat(r.sample(can, 3))) };
      });
      function beside(o) { return o === 'ship' ? 'Member' : 'Ship'; }
      function mark(s) {
        var say = SAYS[s.of][s.how](s.k, s.who), right = s.rule ? 'every day' : 'only today';
        if (s.of === 'club') return pick(say, ['every day', 'only today'], right, [['every day', cap(say) + ': which sign of the drawing counts all the members or all the ships?']]);
        return pick(say, ['every day', 'only today'], right, [[s.rule ? 'only today' : 'every day', cap(say) + ': begin with one ' + s.of + ' and read the sign beside ' + beside(s.of) + '. Does it ' + (s.how === 'some' ? 'promise this, or only allow it?' : s.how === 'min' ? 'have a ring?' : 'let in more?')]]);
      }
      var five = it.five.map(mark);
      return {
        spec: { signs: sign, says: it.five.map(function (s) { return SAYS[s.of][s.how](s.k, s.who); }), rows: it.by.map(function (b) { return b.slice().sort(); }), never: it.options.map(function (o) { return o[2]; }) },
        stem: [
          P('In a club the members build ships in bottles. The drawing holds the rules of the club, and the table shows today.'),
          ER({ Member: { at: [0, 0] }, Ship: { at: [56, 0] } }, [{ a: 'Member', b: 'Ship', say: 'builds', 'at-a': sign[0], 'at-b': sign[1] }]),
          TABLE(['member', 'ships'], it.names.map(function (m) { var mine = it.ships.filter(function (s, i) { return has(it.by[i], m); }); return [m, mine.length ? and(mine.map(String)) : 'none']; }), 'Today'),
          P('The ships in the list are ' + and(it.ships.map(String)) + '.')
        ],
        parts: [
          part('These five are true today. Is each one true every day, because the drawing says so, or only today? One mark for the first two, one for the next two, one for the last.', [[five[0], five[1]], [five[2], five[3]], [five[4]]], {
            why: 'Beside ' + mono('Member') + ' stands “' + WORDS[sign[0]] + '”: that is the rule for each ship. Beside ' + mono('Ship') + ' stands “' + WORDS[sign[1]] + '”: that is the rule for each member. What neither of the two signs promises is only so today.'
          }),
          part('Which of these can never be in the list?', [[pick('never', it.options.map(function (o) { return o[2]; }), it.right[2], others(it.options, it.right).map(function (o) { return [o[2], cap(o[2]) + ': begin with one ' + o[0] + '. Does the sign beside ' + beside(o[0]) + ' let it in?']; }))]], {
            why: 'Begin with one ' + it.right[0] + ': beside ' + mono(beside(it.right[0])) + ' stands “' + WORDS[sign[it.right[0] === 'ship' ? 0 : 1]] + '”.'
          })
        ]
      };
    }
  });

  // ---------- question 4: from a text to four signs ----------
  // out: the sentence that begins at a painting, for each sign beside the other box. mid: the sentence that begins there, for each sign beside the painting
  var PAINTINGS = [
    { box: 'Church', say: 'has',
      out: { one: 'Each painting is in one church.', 'none-one': 'A painting is in one church, or it has gone to a museum and is in none.' },
      mid: { one: 'Each church in the list has one painting, never more.', many: 'A church is in the list only if it has a painting, and some have several.', 'none-many': 'Some churches have several paintings, and in others nobody has found any.' },
      hint: ['begin with one painting. Can it be in no church?', 'begin with one painting. Can it be in two churches?', 'begin with one church. Can it be in the list without a painting?', 'begin with one church. Can it have two paintings?'] },
    { box: 'Restorer', say: 'mends',
      out: { one: 'Each painting has one restorer.', 'none-one': 'A painting has one restorer at most, and some are still waiting for theirs.', many: 'Each painting has a restorer, and the big ones have two or three.', 'none-many': 'The big paintings have two or three restorers, and some paintings are still waiting for one.' },
      mid: { one: 'Every restorer works on one painting, no more and no less.', 'none-one': 'A restorer works on one painting at most, and a new one has none yet.', many: 'Every restorer has a painting to work on, and some have several.', 'none-many': 'Some restorers work on several paintings, and a new one has none yet.' },
      hint: ['begin with one painting. Can it be without a restorer?', 'begin with one painting. Can it have two restorers?', 'begin with one restorer. Can they be without a painting?', 'begin with one restorer. Can they have two paintings?'] },
    { box: 'Photo', say: 'shows',
      out: { one: 'There is one photo of each painting, and no second one.', 'none-one': 'There is one photo of a painting at most, and of some there is none.', many: 'There is a photo of each painting, and of some there are many.', 'none-many': 'There are many photos of some paintings, and none of others.' },
      mid: { one: 'Each photo shows one painting.', many: 'Each photo shows a painting, and some show two or three.' },
      hint: ['begin with one painting. Can there be no photo of it?', 'begin with one painting. Can there be two photos of it?', 'begin with one photo. Can it show no painting at all?', 'begin with one photo. Can it show two paintings?'] },
    { box: 'Donor', say: 'pays for',
      out: { one: 'For each painting one donor pays.', 'none-one': 'Some paintings have a donor who pays, but never two, and the others have none.', many: 'Each painting has a donor who pays, and some have several.', 'none-many': 'Some paintings have two or three donors who pay, and others have none.' },
      mid: { one: 'Each donor pays for one painting.', 'none-one': 'A donor pays for one painting at most, and some have not chosen theirs yet.', many: 'Each donor pays for a painting, and some pay for several.', 'none-many': 'Some donors pay for several paintings, and some have not chosen any yet.' },
      hint: ['begin with one painting. Can it be without a donor?', 'begin with one painting. Can it have two donors?', 'begin with one donor. Can they be without a painting?', 'begin with one donor. Can they pay for two paintings?'] }
  ];
  var TWO = []; range(0, 4).forEach(function (i) { range(0, 4).forEach(function (j) { if (i !== j) TWO.push([i, j]); }); });
  kind('A3.2.2', {
    id: 'signs', q: 4, land: 2, form: 'Zhng it', tag: 'two new boxes', keeps: 'the box in the middle', list: range(0, 60),
    make: function (r, item) {
      var mid = 'Painting', pair = TWO[item % 12];
      var it = until(function () {
        var lines = pair.map(function (i) { var g = PAINTINGS[i]; return { box: g.box, say: g.say, out: r.pick(Object.keys(g.out)), mid: r.pick(Object.keys(g.mid)), g: g }; });
        return uniq([lines[0].out, lines[0].mid, lines[1].mid, lines[1].out]).length < 3 || lines.some(function (l) { return l.out === l.mid; }) ? null : lines;
      });
      var texts = r.shuffle([0, 1]).map(function (i) { var l = it[i]; return r.shuffle([l.g.out[l.out], l.g.mid[l.mid]]); });
      var said = [].concat.apply([], texts);
      function out(l) { return signBlank('at ' + l.box, 'At ' + l.box + ': ', l.out, l.g.hint[0], l.g.hint[1]); }
      function middle(l) { return signBlank('at ' + mid + ', from ' + l.box, 'At ' + mid + ', from ' + l.box + ': ', l.mid, l.g.hint[2], l.g.hint[3]); }
      return {
        spec: { boxes: it.map(function (l) { return l.box; }), says: said },
        stem: [
          P('In old village churches people find paintings under the white paint on the walls. A list of these paintings gets two more boxes.'),
          P(texts[0].join(' ')), P(texts[1].join(' ')),
          round(mid, it.map(function (l) { return { box: l.box, say: l.say }; }), { ask: ['l1a', 'l1b', 'l2a', 'l2b'] }, 56, 27)
        ],
        parts: [part('Which sign stands at each of the four ends?', [[out(it[0])], [middle(it[0])], [middle(it[1])], [out(it[1])]], {
          show: [round(mid, it, {}, 56, 27)],
          why: 'Two questions give each sign. Begin with one row of the box at the other end: can it have none here, and can it have two?'
        })]
      };
    }
  });

  // ---------- question 6: from the drawing to the rows ----------
  // say: what to call the cases. out begins at the other box and reads the sign beside the twister, mid begins at the twister
  var TWISTERS = [
    { box: 'Listener', verb: 'sends', outs: SIGNS, mids: SIGNS, begin: ['One listener has sent', 'One twister comes from'], many: 'listener',
      out: [[0, 'a listener who has sent none'], [2, 'a listener who has sent two']], mid: [[0, 'a twister that no listener has sent'], [2, 'a twister from two listeners']] },
    { box: 'Language', verb: 'is in', back: true, outs: ['one', 'many'], mids: SIGNS, begin: ['One language has', 'One twister is in'], many: 'language',
      out: [[0, 'a language without a twister'], [5, 'a language with five twisters']], mid: [[2, 'a twister in two languages']] },
    { box: 'Show', verb: 'plays', outs: SIGNS, mids: SIGNS, begin: ['One show plays', 'One twister is played in'], many: 'show',
      out: [[0, 'a show without a twister'], [3, 'a show with three twisters']], mid: [[0, 'a twister that no show has played'], [4, 'a twister in four shows']] },
    { box: 'Speaker', verb: 'reads', outs: SIGNS, mids: SIGNS, begin: ['One speaker reads', 'One twister is read by'], many: 'speaker',
      out: [[0, 'a speaker who reads none'], [2, 'a speaker who reads two']], mid: [[0, 'a twister that nobody reads'], [2, 'a twister that two speakers read']] }
  ];
  kind('A3.2.2', {
    id: 'canbe', q: 6, land: 2, form: 'Gostan', tag: 'from the drawing to the rows', keeps: 'the four signs', list: range(0, 60),
    make: function (r, item) {
      var mid = 'Twister', leave = item % 4, no = 2 + Math.floor(item / 4) % 2;
      var it = until(function () {
        var lines = r.shuffle(TWISTERS.filter(function (g, i) { return i !== leave; })).map(function (g) { return { box: g.box, say: g.verb, back: !!g.back, out: r.pick(g.outs), mid: r.pick(g.mids), g: g }; });
        if (uniq([].concat.apply([], lines.map(function (l) { return [l.out, l.mid]; }))).length < 4) return null;    // all four signs are in the drawing
        var two = r.int(0, 2), all = [];
        if (lines[two].out === lines[two].mid) return null;
        lines.forEach(function (l, i) {
          l.g.out.forEach(function (c) { all.push({ line: i, from: l.box, to: mid, n: c[0], say: c[1], can: fits(l.mid, c[0]) }); });
          l.g.mid.forEach(function (c) { all.push({ line: i, from: mid, to: l.box, n: c[0], say: c[1], can: fits(l.out, c[0]) }); });
        });
        var five = r.sample(all, 5);
        if (count(five, function (c) { return !c.can; }) !== no || uniq(five.map(function (c) { return c.line; })).length < 3 || count(five, function (c) { return c.line === two; }) > 1 || uniq(five.map(function (c) { return c.n === 0; })).length < 2) return null;
        return { lines: lines, two: two, five: five };
      });
      function can(c) {
        var right = c.can ? 'yes' : 'no';
        return pick(c.say, ['yes', 'no'], right, [[c.can ? 'no' : 'yes', cap(c.say) + ': begin at ' + c.from + ' and read the sign beside ' + c.to + '. ' + (c.n ? 'How many does it let in at the most?' : 'Does it have a ring?')]]);
      }
      function sentence(l, out) {
        var sign = out ? l.mid : l.out, near = out ? l.out : l.mid, word = out ? 'twister' : l.g.many, from = out ? l.box : mid, to = out ? mid : l.box;
        function full(s) { return WORDS[s] + ' ' + word + (MOST[s] === null ? 's' : ''); }
        return pick(l.g.begin[out ? 0 : 1], SIGNS.map(full), full(sign), others(SIGNS, sign).map(function (w) {
          return [full(w), l.g.begin[out ? 0 : 1] + ': ' + (w === near ? 'that is the sign beside ' + from + ', where you begin. Read the sign at the other end.' : 'read the sign beside ' + to + '. ' + (MOST[w] !== MOST[sign] ? 'Does it end in toes, or in a bar?' : 'Does it have a ring?'))];
        }));
      }
      var five = it.five.map(can), line = it.lines[it.two];
      return {
        spec: { lines: plain(mid, it.lines), cases: it.five.map(function (c) { return c.say; }), line: [line.box, mid, line.g.many] },
        stem: [
          P('A radio station collects tongue twisters, short sentences that are hard to say fast. The drawing holds its rules.'),
          round(mid, it.lines, {}, 54, 27)
        ],
        parts: [
          part('Can it be? One mark for the first two, one for the next two, one for the last.', [[five[0], five[1]], [five[2], five[3]], [five[4]]], { why: 'Begin with the one thing and read the sign at the far end. A ring lets in none, and toes let in two or more.' }),
          part('Read the line between ' + mono(line.box) + ' and ' + mono(mid) + ' in both directions.', [[sentence(line, true)], [sentence(line, false)]], { why: 'One line gives two sentences. Each of them reads the sign at the end where it stops.' })
        ]
      };
    }
  });

  // ---------- question 7: another way of drawing ----------
  var DUNES = [
    { box: 'Team', say: 'follows', ends: [['one', 'one'], ['one', 'many'], ['many', 'one'], ['many', 'many']] },
    { box: 'Photo', say: 'shows', ends: [['many', 'one'], ['many', 'many'], ['one', 'one'], ['one', 'many']] },
    { box: 'Station', say: 'is near', ends: [['one', 'many'], ['many', 'many'], ['one', 'one'], ['many', 'one']] },
    { box: 'Road', say: 'ends at', ends: [['many', 'one'], ['many', 'many'], ['one', 'many']] }
  ];
  // two boxes, and what the signs say of them. first begins at the left box and reads the sign at the right one
  var CAMP = [
    { a: 'Team', say: 'drives', b: 'Jeep', as: SIGNS, bs: SIGNS,
      first: { one: 'a team has one jeep at the most', many: 'a team can have two jeeps', none: 'a team can be without a jeep', some: 'every team has a jeep' },
      second: { one: 'a jeep has one team at the most', many: 'two teams can share a jeep', none: 'a jeep can be without a team', some: 'every jeep has a team' } },
    { a: 'Student', say: 'sleeps in', b: 'Tent', as: SIGNS, bs: ['one', 'none-one'],
      first: { one: 'a student has one tent at the most', many: 'a student can have two tents', none: 'a student can be without a tent', some: 'every student has a tent' },
      second: { one: 'a tent is for one student at the most', many: 'two students can share a tent', none: 'a tent can stay empty', some: 'every tent has a student' } },
    { a: 'Mast', say: 'holds', b: 'Sensor', as: ['one', 'none-one'], bs: SIGNS,
      first: { one: 'a mast has one sensor at the most', many: 'a mast can have two sensors', none: 'a mast can be without a sensor', some: 'every mast has a sensor' },
      second: { one: 'a sensor is on one mast at the most', many: 'a sensor can be on two masts', none: 'a sensor can be without a mast', some: 'every sensor is on a mast' } }
  ];
  kind('A3.2.2', {
    id: 'diamond', q: 7, land: 3, form: 'Translate', tag: 'another way of drawing', keeps: 'the same facts', list: range(0, 60),
    make: function (r, item) {
      var mid = 'Dune', leave = item % 4, camp = CAMP[item % 3], LETTER = 'a letter, M or N';
      var it = until(function () {
        var lines = r.shuffle(DUNES.filter(function (g, i) { return i !== leave; })).map(function (g) { var e = r.pick(g.ends); return { box: g.box, say: g.say, out: e[0], mid: e[1] }; });
        if (uniq(lines.map(function (l) { return l.out + l.mid; })).length < 3) return null;                           // three different lines
        var a = r.pick(camp.as), b = r.pick(camp.bs);
        if (LEAST[a] === LEAST[b] && MOST[a] === MOST[b]) return null;
        return { lines: lines, a: a, b: b, first: r.bool() };
      });
      function end(l, out) {
        var sign = out ? l.out : l.mid, box = out ? l.box : mid, lead = l.box + ' and ' + mid, right = sign === 'one' ? 'a bar' : 'toes';
        return pick((out ? lead + ': ' : '') + 'at ' + box, ['a bar', 'toes'], right, [[right === 'toes' ? 'a bar' : 'toes', lead + ', at ' + box + ': what stands beside this box, 1 or a letter?']]);
      }
      function letter(sign, box, of) { var right = MOST[sign] === null ? LETTER : '1'; return pick('beside ' + box, ['1', LETTER], right, [[right === '1' ? LETTER : '1', 'Beside ' + box + ': how many can one ' + of + ' have at the most?']]); }
      var A = camp.a.toLowerCase(), B = camp.b.toLowerCase();
      // four facts: for one end what is so at the least and what is not so at the most, for the other end what is so at the most and what is not so at the least
      var mine = [camp.first, it.b], other = [camp.second, it.a], swap;
      if (!it.first) { swap = mine; mine = other; other = swap; }
      var right = mine[0][LEAST[mine[1]] ? 'some' : 'none'], close = other[0][MOST[other[1]] === null ? 'many' : 'one'];
      var facts = r.shuffle([right, close, mine[0][MOST[mine[1]] === null ? 'one' : 'many'], other[0][LEAST[other[1]] ? 'none' : 'some']]), ring = [camp.first.none, camp.first.some, camp.second.none, camp.second.some];
      var bars = it.lines.map(function (l) { return { box: l.box, say: l.say, out: l.out === 'one' ? 'bar' : 'foot', mid: l.mid === 'one' ? 'bar' : 'foot' }; });
      return {
        spec: { lines: plain(mid, it.lines), camp: [camp.a, it.a, camp.b, it.b], facts: facts },
        stem: [
          P('Scientists follow how sand dunes move in the wind. Their first plan has the verb in a diamond, and 1, M or N beside the line.'),
          round(mid, it.lines, { style: 'diamond', cap: 'The first plan' }, 58, 36),
          P('For the camp they draw a second plan, with crow’s feet.'),
          ER(function () { var o = {}; o[camp.a] = { at: [0, 0] }; o[camp.b] = { at: [60, 0] }; return o; }(), [{ a: camp.a, b: camp.b, say: camp.say, 'at-a': it.a, 'at-b': it.b }], { cap: 'The second plan' })
        ],
        parts: [
          part('Draw the first plan with two plain ends, a bar for one and toes for many. Which end stands at each box?', it.lines.map(function (l) { return [end(l, true), end(l, false)]; }), { show: [round(mid, bars, {}, 58, 27)], why: '1 becomes a bar. M and N become toes, for both mean many.' }),
          part('Now the other way round: what stands beside each box of the second plan, if the verb goes into a diamond?', [[letter(it.a, camp.a, B), letter(it.b, camp.b, A)]], { why: 'Only the part of the sign that touches the box counts: a bar becomes 1, and toes become a letter.' }),
          part('Which of these facts does the second plan show, though 1, M and N cannot say it?', [[pick('the fact', facts, right, others(facts, right).map(function (f) { return [f, cap(f) + ': ' + (f === close ? 'do 1, M and N say this too?' : 'is it so in the second plan? ' + (has(ring, f) ? 'Look for the ring.' : 'Look at what touches the box.'))]; }))]], { why: '1, M and N say how many there are at the most. Whether there can be none is in the other part of the sign, the ring or the bar.' })
        ]
      };
    }
  });

  // ---------- question 9: where a fact belongs ----------
  var FACTS = {
    Pupil: ['the year when the pupil came to the school', 'the phone number of the pupil', 'the hand that the pupil works with in every pattern', 'the birthday of the pupil'],
    Pattern: ['how many bobbins every pupil needs for the pattern', 'the country that the pattern comes from', 'how wide the lace of the pattern is', 'the name of the pattern'],
    Work: ['the colour that the pupil chose for the pattern', 'the day when the pupil began the pattern', 'the mark that the pupil got for the pattern', 'how many mistakes the pupil made in the pattern']
  };
  var SHORT = {
    'the year when the pupil came to the school': 'The year', 'the phone number of the pupil': 'The phone number', 'the hand that the pupil works with in every pattern': 'The hand', 'the birthday of the pupil': 'The birthday',
    'how many bobbins every pupil needs for the pattern': 'The bobbins', 'the country that the pattern comes from': 'The country', 'how wide the lace of the pattern is': 'The width', 'the name of the pattern': 'The name',
    'the colour that the pupil chose for the pattern': 'The colour', 'the day when the pupil began the pattern': 'The day', 'the mark that the pupil got for the pattern': 'The mark', 'how many mistakes the pupil made in the pattern': 'The mistakes'
  };
  var COLS = ['pupil_id', 'pattern_id', 'year', 'hours'];
  var KEYS = [
    { key: [0, 1], say: 'A pupil never makes the same pattern twice. In one year a pupil can make several patterns, and several pupils can make the same one.' },
    { key: [0, 1, 2], say: 'A pupil can make the same pattern again in another year, but not twice in one year. In one year a pupil can make several patterns, and several pupils can make the same one.' },
    { key: [0, 2], say: 'A pupil makes one pattern in a year and no second one. It can be the same one as in another year, and several pupils can make the same one in one year.' },
    { key: [1, 2], say: 'The school has one copy of each pattern, so in one year only one pupil makes it. In another year the same pupil or somebody else can have it, and a pupil can make several patterns in one year.' }
  ];
  function meets(x, y, cols) { return cols.every(function (c) { return x[c] === y[c]; }); }
  kind('A3.2.2', {
    id: 'middle', q: 9, land: 3, form: 'Why like that?', tag: 'where a fact belongs', keeps: 'many at both ends', list: range(0, 60),
    make: function (r, item) {
      var rule = KEYS[item % 4], homes = ['Pupil', 'Work', 'Pattern'];
      var facts = r.shuffle(['Pupil', 'Pattern', 'Work'].map(function (h) { return [h, r.pick(FACTS[h])]; }).concat([null])), more = ['Work', 'Pupil', 'Work', 'Pattern', 'Work'][item % 5];
      facts = facts.map(function (f) { return f || [more, r.pick(FACTS[more].filter(function (x) { return !facts.some(function (g) { return g && g[1] === x; }); }))]; });
      var it = until(function () {
        var pupils = r.sample(range(3, 30), 4), patterns = r.sample(range(41, 80), 4), years = [2023, 2024, 2025, 2026];
        function row() { return [r.pick(pupils), r.pick(patterns), r.pick(years), r.int(5, 40)]; }
        var old = range(0, 4).map(row);
        if (old.some(function (x, i) { return old.some(function (y, j) { return j > i && meets(x, y, rule.key); }); })) return null;
        if (uniq(old.map(function (x) { return x[0]; })).length > 3 || uniq(old.map(function (x) { return x[1]; })).length > 3 || uniq(old.map(function (x) { return x[3]; })).length < 4) return null;
        // four new rows. Each has some columns in common with one old row: one of them has all those of the key
        var same = [[0, 1], [0, 2], [1, 2], rule.key.length === 3 ? [0, 1, 2] : [r.int(0, 1)]];
        var fresh = same.map(function (cols) { var x = row(), base = r.pick(old); cols.forEach(function (c) { x[c] = base[c]; }); return x; });
        var hit = fresh.map(function (x) { return range(0, 4).filter(function (i) { return meets(x, old[i], rule.key); }); });
        if (count(hit, function (h) { return h.length; }) !== 1 || hit.some(function (h) { return h.length > 1; })) return null;
        // the two other pairs of columns are really in an old row, so that a key that is too short or the wrong one turns down something else
        if (same.some(function (cols, i) { return cols.length > 1 && !old.some(function (y) { return meets(fresh[i], y, cols); }); })) return null;
        if (fresh.some(function (x, i) { return old.some(function (y) { return x[3] === y[3]; }) || fresh.some(function (y, j) { return j > i && meets(x, y, [0, 1, 2]); }); })) return null;
        var order = r.shuffle([0, 1, 2, 3]);
        return { old: old, fresh: order.map(function (i) { return fresh[i]; }), hit: order.map(function (i) { return hit[i]; }) };
      });
      var bad = range(0, 4).filter(function (i) { return it.hit[i].length; })[0], meet = it.hit[bad][0] + 1, name = function (i) { return 'PQRS'.charAt(i); };
      function head(first) { return [first].concat(COLS.map(mono)); }
      function line(x) { return x.map(String); }
      function home(f) { var lead = SHORT[f[1]]; return pick(f[1], homes, f[0], others(homes, f[0]).map(function (w) { return [w, lead + ': does it change with the pupil, with the pattern, or only with the two together?']; })); }
      function inKey(c) {
        var yes = has(rule.key, c), say = ['can the same pattern', 'can the same pupil', 'can the same pupil', ''][c];
        return pick(mono(COLS[c]) + ' is in the key', ['yes', 'no'], yes ? 'yes' : 'no', [[yes ? 'no' : 'yes', COLS[c] + ': ' + (c === 3 ? 'does a row need its hours to be told from the other rows?' : yes ? 'leave it out. Can two rows that the rule allows look the same in the rest of the key?' : 'leave it out. Does the rest of the key still name one row only?')]]);
      }
      var four = facts.map(home), keys = range(0, 4).map(inKey);
      return {
        spec: { facts: facts.map(function (f) { return f[1]; }), rule: rule.say, rows: it.old, fresh: it.fresh },
        stem: [
          P('At a school for lace a pupil makes many patterns, and many pupils make the same pattern. So a table ' + mono('Work') + ' stands between ' + mono('Pupil') + ' and ' + mono('Pattern') + '.'),
          TABLE(head('row'), it.old.map(function (x, i) { return [String(i + 1)].concat(line(x)); }), 'The table Work today'),
          P(rule.say),
          TABLE(head('row'), it.fresh.map(function (x, i) { return [name(i)].concat(line(x)); }), 'Four new rows')
        ],
        parts: [
          part('Four more facts need a place. In which table is each one a column? One mark for the first two, one for the last two.', [[four[0], four[1]], [four[2], four[3]]], { why: 'A fact about the pupil alone goes to ' + mono('Pupil') + ', and one about the pattern alone to ' + mono('Pattern') + '. What needs both goes into the middle.' }),
          part('Which columns are in the primary key of ' + mono('Work') + '? Take none that it can do without. One mark for the first two, one for the last two.', [[keys[0], keys[1]], [keys[2], keys[3]]], { why: 'The key is ' + and(rule.key.map(function (c) { return mono(COLS[c]); })) + '. Two rows that the rule allows never have the same values there, and with one column less they could.' }),
          part('Each of the new rows P to S is tried alone with the four old rows. Which one does the key turn down, and which old row is in its way?', [[pick('turned down', ['P', 'Q', 'R', 'S'], name(bad), others([0, 1, 2, 3], bad).map(function (i) { return [name(i), 'Row ' + name(i) + ': does an old row have the same values in every column of the key?']; }))], [num('old row', meet, others([1, 2, 3, 4], meet).map(function (i) { return [i, 'Old row ' + i + ': compare the columns of the key only, and every one of them.']; }))]], {
            show: [TABLE(head('row'), [[String(meet)].concat(line(it.old[meet - 1])), [name(bad)].concat(line(it.fresh[bad]))], 'The two rows that meet')],
            why: 'Both have the same values in ' + and(rule.key.map(function (c) { return mono(COLS[c]); })) + '.'
          })
        ]
      };
    }
  });
});
