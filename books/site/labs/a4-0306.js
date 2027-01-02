/* The lab of A4.3.6 (Blk 4 #03-06): try another room? The box of question 6 and its two ways, in five other homes with other
   counts, so no setting of this lab is a question of the book. */
(function (root) {
  'use strict';
  var node = typeof module !== 'undefined' && module.exports;
  var K = node ? require('../labkit.js') : root.SSBD_LABKIT.kit, many = K.many, words = K.words;
  var ROOMS = ['hall', 'bathroom', 'bedroom'], NIGHTS = 12;
  // what each room would count on the twelve nights. Made for this lab: whatever is marked, two rooms never share the highest mean
  var HOMES = [
    [[4, 9, 10, 10, 10, 11, 9, 10, 11, 9, 10, 11], [3, 6, 5, 6, 7, 5, 6, 7, 5, 6, 6, 6], [1, 2, 2, 0, 1, 3, 0, 2, 1, 0, 2, 1]],   // the best room has a bad first night
    [[4, 5, 4, 3, 5, 4, 5, 4, 3, 5, 4, 5], [2, 3, 4, 2, 3, 4, 3, 2, 4, 3, 2, 3], [8, 9, 9, 10, 8, 9, 10, 9, 8, 10, 9, 9]],      // the first three nights tell the truth
    [[9, 2, 3, 2, 1, 2, 3, 2, 1, 3, 2, 2], [7, 6, 8, 7, 9, 8, 7, 8, 9, 7, 8, 8], [3, 4, 2, 5, 3, 4, 3, 5, 4, 3, 4, 3]],         // a bad room has a lucky first night
    [[5, 4, 6, 5, 4, 6, 5, 4, 5, 6, 5, 4], [2, 3, 2, 1, 2, 3, 1, 2, 3, 2, 1, 2], [11, 10, 2, 11, 12, 10, 11, 12, 10, 11, 12, 11]], // the first try leads to the wrong room
    [[3, 2, 1, 2, 1, 1, 12, 11, 12, 12, 11, 11], [5, 6, 7, 6, 6, 6, 7, 6, 6, 6, 7, 6], [2, 1, 2, 0, 1, 3, 1, 2, 0, 1, 2, 1]]    // one room gets loud from night 7 on
  ];

  function total(list) { return list.reduce(function (a, b) { return a + b; }, 0); }
  function bestOf(list) { return list.indexOf(Math.max.apply(null, list)); }
  function marked(S) { var out = []; S.tries.forEach(function (on, i) { if (on) out.push(i + 4); }); return out; }

  // where the box hangs on each night, what it hears, and the mean of each room before nights 4 to 12 and after the last one
  function run(S) {
    var rows = HOMES[S.home - 1], sum = [0, 0, 0], n = [0, 0, 0], last = [0, 0, 0], where = [], heard = [], means = [], looks = [], t, r, now, top;
    for (t = 1; t <= NIGHTS + 1; t++) {
      if (t > 3) {
        now = sum.map(function (s, i) { return s / n[i]; });
        top = bestOf(now);
        means.push(now); looks.push(top);
        if (t > NIGHTS) break;
        r = S.tries[t - 4] ? [0, 1, 2].filter(function (i) { return i !== top; }).sort(function (a, b) { return last[a] - last[b]; })[0] : top;
      } else r = t - 1;
      where.push(r); heard.push(rows[r][t - 1]);
      sum[r] += rows[r][t - 1]; n[r]++; last[r] = t;
    }
    var best = bestOf(rows.map(total));
    return { best: best, where: where, heard: heard, means: means, looks: looks, nights: where.filter(function (x) { return x === best; }).length, total: total(heard) };
  }
  // from this night on the best room also looks best to the box. null: never, or not before the last night is over
  function since(R) { var t = NIGHTS + 1; while (t > 4 && R.looks[t - 5] === R.best) t--; return t > NIGHTS ? null : t; }
  function pays(a, b) { return a.R.total > b.R.total; }
  function inHome(all, S, test) { return all.filter(function (t) { return t.S.home === S.home && test(marked(t.S)); }); }

  function say(S, R) {
    var marks = marked(S), B = ROOMS[R.best], from = since(R), heard = function (t) { return R.heard[t - 1]; }, more;
    var end = 'It hangs in the ' + B + ' on **' + many(R.nights, 'night', 'nights') + '** and hears ' + R.total + ' knocks in all.';
    if (from === 4) return 'After three nights the ' + B + ' looks best to the box, and it is. ' + (!marks.length ? 'Nothing is marked, so it stays there.' : marks.length === 1 ? 'The marked night leads to a worse room.' : 'Each of the ' + marks.length + ' marked nights leads to a worse room.') + ' ' + end;
    var start = 'After three nights the ' + ROOMS[R.looks[0]] + ' looks best to the box. ';
    if (from) {
      more = marks.filter(function (t) { return t >= from; }).length;
      return start + (R.where[from - 2] === R.best ? 'On night ' + (from - 1) + ' it tries the ' + B + ' and hears ' + many(heard(from - 1), 'knock', 'knocks') + ', so from night ' + from + ' on the ' + B + ' looks best.'
        : 'But the mean of the ' + ROOMS[R.looks[from - 5]] + ' falls, and from night ' + from + ' on the ' + B + ' looks best.') +
        (more ? ' After that ' + (more === 1 ? 'one marked night leads' : more + ' marked nights lead') + ' away from it.' : '') + ' ' + end;
    }
    var again = [];
    R.where.forEach(function (r, i) { if (i > 2 && r === R.best) again.push(i + 1); });
    if (!again.length) return start + (marks.length ? 'The ' + (marks.length === 1 ? 'marked night leads' : 'marked nights lead') + ' to another room, and nothing leads back to the ' + B + ', where it heard ' + many(heard(R.best + 1), 'knock', 'knocks') + ' on night ' + (R.best + 1) + '. '
      : 'It stays there and never goes back to the ' + B + ', where it heard ' + many(heard(R.best + 1), 'knock', 'knocks') + ' on night ' + (R.best + 1) + '. ') + end;
    if (R.looks[9] === R.best) return start + 'It hears ' + many(heard(12), 'knock', 'knocks') + ' in the ' + B + ' on night 12, and then no night is left to use that. ' + end;
    return start + 'It tries the ' + B + ' on ' + (again.length === 1 ? 'night ' : 'nights ') + words(again) + ' and hears ' + words(again.map(heard)) + (again.length === 1 && heard(again[0]) === 1 ? ' knock' : ' knocks') + ', and in the end the ' + ROOMS[R.looks[8]] + ' still looks best. ' + end;
  }

  // the table of the home. Before the run: what each room would count. After it: where the box hung, and what it knew
  function sheet(S, R, ui, kit) {
    var el = ui.el, rows = HOMES[S.home - 1], nights = rows[0].map(function (x, i) { return i + 1; }), on = function (t) { return t > 3 && S.tries[t - 4]; };
    function th(text, scope, cls) { var e = el('th', cls || '', text); e.scope = scope; return e; }
    function td(cls, text, told) { return el('td', cls, [text, told ? el('span', 'vh', ' ' + told) : null]); }
    function line(name, cells) { return el('tr', '', [th(name, 'row')].concat(cells)); }
    var t = el('table', 'labgrid', [
      el('thead', '', [el('tr', '', [th('night', 'col')].concat(nights.map(function (n) { return th(String(n), 'col', on(n) ? 'now' : ''); }))),
        el('tr', '', [th('plan', 'row')].concat(nights.map(function (n) { return el('th', on(n) ? 'now' : '', on(n) ? 'try' : ''); })))]),
      el('tbody', '', rows.map(function (row, r) {
        return line(ROOMS[r], row.map(function (x, i) {
          var first = i < 3 && i === r, here = R ? R.where[i] === r : first;
          return td(!here ? '' : first ? 'k-1' : on(i + 1) ? 'k-w' : 'k-4', String(x), !here ? '' : R ? 'the box hung here' : 'the box hangs here');
        }));
      }))]);
    if (R) {
      var head = th('mean so far, before each night', 'colgroup');
      head.colSpan = NIGHTS + 1;
      head.style.paddingTop = '0.6rem';
      ui.add(t, el('tbody', '', [el('tr', '', head)].concat(ROOMS.map(function (name, r) {
        return line(name, nights.map(function (n) { return n < 4 ? td('', '') : td(R.looks[n - 4] === r ? 'k-2' : '', String(Math.round(R.means[n - 4][r] * 10) / 10), R.looks[n - 4] === r ? 'the highest' : ''); }));
      }))));
    }
    return [el('p', 'cap', R ? 'Where the box hung, what it heard there, and the means that it knew' : 'What each room would count. You see all of it. The box hears only the room where it hangs.'),
      kit.frame(t, R ? 'Where the box hung on each night, and the means that it knew' : 'What each room would count on each night', 'home')];
  }
  function legend(ui, list) { // what the fillings of the cells mean
    return ui.el('p', 'soft', list.map(function (q) {
      var box = ui.el('span', ''), s = ui.el('span', '', [box, q[2]]);
      [['display', 'inline-block'], ['width', '0.9em'], ['height', '0.9em'], ['marginRight', '0.35em'], ['verticalAlign', '-0.1em'], ['background', q[0]], ['boxShadow', 'inset 0 0 0 1px ' + q[1]]].forEach(function (p) { box.style[p[0]] = p[1]; });
      s.style.display = 'inline-block'; s.style.marginRight = '1.1em';
      return s;
    }));
  }
  var FIRST = ['var(--card)', 'var(--ink)', 'one night in each room'], BEST = ['var(--deep)', 'var(--deep)', 'the room that looks best'], TRY = ['var(--notyet-bg)', 'var(--notyet)', 'a try'];

  var LAB = {
    code: 'A4.3.6', name: 'Lab: try another room?', title: 'Try another room?',
    how: 'Kaypoh, a small box, counts the knocks in the room where it hangs, and it should count as many as it can. Nights 1 to 3: one night in each room. After that it goes to the room with the highest mean so far. On a night that you mark, it tries one of the other two: the one where it has not been for longer.',
    start: { tries: [0, 0, 0, 0, 1, 0, 0, 0, 0], home: 1 },
    controls: [
      { c: 'tries', is: 'taps', label: 'Nights for trying another room', n: 9, mark: function (on, i) { return String(i + 4); }, tell: function (i) { return 'Night ' + (i + 4) + ': try another room'; } },
      { c: 'home', is: 'next', label: 'Another home', of: HOMES.length, says: function (v) { return 'home ' + v + ' of ' + HOMES.length; } }
    ],
    run: run,
    ask: function (S) { return { q: 'In this home the ' + ROOMS[bestOf(HOMES[S.home - 1].map(total))] + ' is the best room. On how many of the 12 nights does the box hang there?', unit: 'nights' }; },
    of: function (R) { return R.nights; },
    before: function (S, ui, kit) { return sheet(S, null, ui, kit).concat(legend(ui, [FIRST])); },
    after: function (S, R, ui, kit) { return sheet(S, R, ui, kit).concat(legend(ui, marked(S).length ? [FIRST, BEST, TRY] : [FIRST, BEST])); },
    say: say,
    head: ['home', 'marked nights', 'nights in the best room', 'knocks'],
    row: function (S, R) { var m = marked(S); return [S.home, !m.length ? 'none' : m.length === 9 ? '4 to 12' : m.join(', '), R.nights + ' in the ' + ROOMS[R.best], R.total]; },
    goals: [
      { ask: 'No night marked, and only one night in the best room.',
        hit: function (S, R) { return !marked(S).length && R.nights === 1; },
        then: 'The best room had a bad first night, and the box never goes back to it. After night 3 this plan is all exploitation, and nothing that the box hears tells it what it is missing.',
        by: [{ tries: [0, 0, 0, 0, 0, 0, 0, 0, 0], home: 1 }] },
      { ask: 'No night marked, and ten nights in the best room.',
        hit: function (S, R) { return !marked(S).length && R.nights === 10; },
        then: 'Here the first three nights told the truth, so every try would cost knocks. But only you can know that. The box does not see the whole table.',
        by: [{ tries: [0, 0, 0, 0, 0, 0, 0, 0, 0], home: 2 }] },
      { ask: 'One home, three plans: no marked night, one late marked night, one early marked night. Each plan counts more knocks than the one before.',
        hit: function (S, R, all) {
          var none = inHome(all, S, function (m) { return !m.length; })[0], one = inHome(all, S, function (m) { return m.length === 1; });
          return !!none && one.some(function (a) { return pays(a, none) && one.some(function (b) { return marked(b.S)[0] < marked(a.S)[0] && pays(b, a); }); });
        },
        then: 'A try costs one night, and what it finds is used on every night after it. After an early try there are more of them.',
        by: [{ tries: [0, 0, 0, 0, 0, 0, 0, 0, 0], home: 1 }, { tries: [0, 0, 0, 0, 0, 0, 1, 0, 0], home: 1 }, { tries: [1, 0, 0, 0, 0, 0, 0, 0, 0], home: 1 }] },
      { ask: 'One home in which an early try finds nothing better, and a late one does.',
        hit: function (S, R, all) {
          var one = inHome(all, S, function (m) { return m.length === 1; });
          return one.some(function (a) { return since(a.R) > 4 && one.some(function (b) { return marked(b.S)[0] < marked(a.S)[0] && since(b.R) === null; }); });
        },
        then: 'In this home the best room gets loud only from night 7 on. Things change, so a plan should still try now and then when one room has been the best for long.',
        by: [{ tries: [0, 1, 0, 0, 0, 0, 0, 0, 0], home: 5 }, { tries: [0, 0, 0, 1, 0, 0, 0, 0, 0], home: 5 }] },
      { ask: 'One home in which some marked nights bring more knocks than none, and too many bring fewer than none.',
        hit: function (S, R, all) {
          var none = inHome(all, S, function (m) { return !m.length; })[0], some = inHome(all, S, function (m) { return m.length; });
          return !!none && some.some(function (a) { return pays(a, none) && some.some(function (b) { return marked(b.S).length > marked(a.S).length && pays(none, b); }); });
        },
        then: 'Each try gives up a night in the room that looks best. A plan that is all exploration never uses what its tries have found.',
        by: [{ tries: [0, 0, 0, 0, 0, 0, 0, 0, 0], home: 1 }, { tries: [1, 0, 0, 0, 0, 0, 0, 0, 0], home: 1 }, { tries: [1, 1, 1, 1, 1, 1, 1, 1, 1], home: 1 }] }
    ],
    more: 'Think of something that you always choose in the same way, such as your stall at the food centre. When did you last try another one, and how often would be often enough?',
    samples: function () {
      var out = [], plans = ['000000000', '111111111', '110000000', '010001000', '000110000', '101010101', '000000011', '111000000', '000111000', '000000111', '100000001', '011011011', '111110000', '000011111', '100100100'];
      for (var i = 0; i < 9; i++) plans.push('000000000'.slice(0, i) + '1' + '000000000'.slice(i + 1));
      HOMES.forEach(function (x, h) { plans.forEach(function (p) { out.push({ tries: p.split('').map(Number), home: h + 1 }); }); });
      return out;
    }
  };
  if (node) module.exports = LAB; else root.SSBD_LAB = LAB;
})(typeof window === 'undefined' ? globalThis : window);
