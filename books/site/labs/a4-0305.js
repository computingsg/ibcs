/* The lab of A4.3.5 (Blk 4 #03-05): wind and knocks. The learner fills in a list of eight nights and says what a rule of it
   tells about tonight. The pages have twelve nights and no wind, and none of their lists has eight rows, so no setting is a
   question of the book. */
(function (root) {
  'use strict';
  var node = typeof module !== 'undefined' && module.exports;
  var K = node ? require('../labkit.js') : root.SSBD_LABKIT.kit;

  var N = 8;
  function sum(list) { return list.reduce(function (s, x) { return s + x; }, 0); }
  function two(x) { return String(Math.round(x * 100) / 100); }       // two digits after the point at most, as on the pages
  function whole(text) { return text.replace(/ /g, '\u00a0'); }        // on one line, on a phone too
  // left: nights with what the rule knows, right: nights with what it wants to know, both: nights with both
  function run(S) {
    var wind = sum(S.wind), knock = sum(S.knock), both = sum(S.wind.map(function (x, i) { return x && S.knock[i]; }));
    var left = S.rule === 'wk' ? wind : knock, right = S.rule === 'wk' ? knock : wind, more = N * both - left * right;
    return { left: left, right: right, both: both, confidence: left ? both / left : null, usual: right / N, lift: left && right ? N * both / (left * right) : null,
      tells: !left ? 'nobody' : more > 0 ? 'more' : more < 0 ? 'less' : 'same' };
  }

  // the two ways to read the list: in words
  var RULE = {
    wk: { rule: 'wind → knocks', know: 'the wind blows', ask: 'whether it knocks', one: 'windy night', more: 'windy nights', did: 'it knocked', not: 'it did not knock', tells: 'the wind tells', never: 'It did not knock on any night, windy or not',
      nobody: 'No night of your list was windy', every: 'Every night of your list was windy. So the windy nights are simply all nights' },
    kw: { rule: 'knocks → wind', know: 'it knocks', ask: 'whether the wind blows', one: 'night with knocks', more: 'nights with knocks', did: 'the wind blew', not: 'the wind did not blow', tells: 'the knocks tell', never: 'The wind did not blow on any night, with knocks or without',
      nobody: 'It knocked on no night of your list', every: 'It knocked on every night of your list. So the nights with knocks are simply all nights' }
  };
  function up(text) { return text.charAt(0).toUpperCase() + text.slice(1); }
  function say(S, R) {
    var w = RULE[S.rule], nothing = w.tells + ' you nothing', every = R.left === 1 ? 'the only ' + w.one : R.left === 2 ? 'both ' + w.more : 'all ' + R.left + ' ' + w.more, first;
    if (!R.left) return w.nobody + ', so nobody can say what happens on such a night. Press a cell in that row.';
    if (!R.right) return w.never + '. So ' + nothing + '. There is no lift, because the usual is 0.';
    if (R.left === N) return w.every + ', and ' + nothing + '. Lift: **1**.';
    if (R.right === N) return up(w.did) + ' on ' + every + '. But it was the same on all the other nights, so ' + nothing + '. Lift: **1**.';
    first = R.both === 0 ? up(w.not) + ' on ' + (R.left === 1 ? every : R.left === 2 ? 'either of the 2 ' + w.more : 'any of the ' + R.left + ' ' + w.more) + '. Over all ' + N + ' nights, ' + w.did + ' on ' + R.right + '. '
      : up(w.did) + ' on ' + (R.both === R.left ? every : R.both + ' of the ' + R.left + ' ' + w.more) + ', and on ' + R.right + ' of all ' + N + ' nights. ';
    return first + (R.tells === 'same' ? 'That is just as often, so ' + nothing : R.tells === 'more' ? 'That is more often than usual' : 'That is less often than usual') + '. Lift: **' + two(R.lift) + '**.';
  }

  function sameRows(a, b) { return K.sameList(a.wind, b.wind) && K.sameList(a.knock, b.knock); }
  function cellsApart(a, b) { return sum(['wind', 'knock'].map(function (c) { return a[c].filter(function (x, i) { return x !== b[c][i]; }).length; })); }
  function opposite(R, Q) { return (R.tells === 'more' && Q.tells === 'less') || (R.tells === 'less' && Q.tells === 'more'); }
  function nights(list) { return list.length ? K.words(list.map(String)) : 'none'; }

  var WIND = [0, 1, 1, 0, 1, 1, 0, 0], KNOCK = [1, 1, 1, 1, 0, 1, 1, 0];
  function mark(on, i) { return String(i + 1); }

  var LAB = {
    code: 'A4.3.5', name: 'Lab: wind and knocks', title: 'Wind and knocks',
    how: 'You write down eight nights. A filled cell means that the wind blew that night, or that it knocked in the ceiling. Press a cell to change it. Then read a rule from your list: does the left side tell you anything about the right side? “Usual” means counted over all eight nights.',
    start: { wind: WIND, knock: KNOCK, rule: 'wk' },
    controls: [
      { c: 'wind', is: 'taps', label: 'Nights with wind', n: N, wide: N, mark: mark, tell: function (i) { return 'Night ' + (i + 1) + ', wind'; } },
      { c: 'knock', is: 'taps', label: 'Nights with knocks', n: N, wide: N, mark: mark, tell: function (i) { return 'Night ' + (i + 1) + ', knocks'; } },
      { c: 'rule', is: 'pick', label: 'The rule', options: [['wk', 'wind → knocks'], ['kw', 'knocks → wind']] }
    ],
    run: run,
    ask: function (S) {
      if (!run(S).left) return null;                                 // no night with the left side: there is nothing to ask
      return { q: S.rule === 'wk' ? 'Tonight the wind blows. Going by your list, are knocks more or less likely than usual?' : 'Tonight it knocks. Going by your list, is wind more or less likely than usual?',
        options: [['more', 'more likely'], ['less', 'less likely'], ['same', 'as usual']] };
    },
    of: function (R) { return R.tells; },
    before: function (S, ui) {
      var w = RULE[S.rule];
      return [ui.el('p', 'soft', ui.rich('**' + w.rule + ':** you know that ' + w.know + ', and you want to know ' + w.ask + '.'))];
    },
    after: function (S, R, ui, kit) {
      var w = RULE[S.rule], know = S.rule === 'wk' ? S.wind : S.knock, want = S.rule === 'wk' ? S.knock : S.wind, all = know.map(function (x, i) { return i; });
      var on = function (list, v) { return nights(list.filter(function (i) { return want[i] === v; }).map(function (i) { return i + 1; })); }, left = all.filter(function (i) { return know[i]; });
      var cell = function (i) { return want[i] ? { t: '●', k: 4 } : { t: '○', k: 1 }; };
      var out = [kit.grid({ cap: '● ' + w.did + ', ○ ' + w.not, head: ['night'].concat(all.map(function (i) { return String(i + 1); })), key: 'nights',
        says: w.more + ': ' + w.did + ' on ' + on(left, 1) + ', not on ' + on(left, 0) + '. All nights: ' + w.did + ' on ' + on(all, 1) + ', not on ' + on(all, 0),
        rows: [{ name: w.more, cells: all.map(function (i) { return know[i] ? cell(i) : null; }) }, { name: 'all nights', cells: all.map(cell) }] })];
      if (!R.left) return out;
      out.push(kit.bars([{ name: w.more.replace(' ', '\u00a0'), v: R.confidence, says: R.both + ' of ' + R.left }, { name: 'all\u00a0nights', v: R.usual, says: R.right + ' of ' + N, k: 2 }], 1, 'How often ' + w.did));
      out.push(ui.table(['measure', 'here'], [
        ['**support:** nights with both ÷ all nights', whole(R.both + ' ÷ ' + N + ' = ' + two(R.both / N))],
        ['**confidence:** nights with both ÷ ' + w.more, whole(R.both + ' ÷ ' + R.left + ' = ' + two(R.confidence))],
        ['**usual:** how often ' + w.did + ' on all nights', whole(R.right + ' ÷ ' + N + ' = ' + two(R.usual))],
        ['**lift:** confidence ÷ usual', R.lift === null ? 'none' : two(R.lift)]]));
      return out;
    },
    say: say,
    head: ['rule', 'confidence', 'usual', 'lift'],
    row: function (S, R) { return [RULE[S.rule].rule, R.confidence === null ? 'none' : two(R.confidence), two(R.usual), R.lift === null ? 'none' : two(R.lift)]; },
    goals: [
      { ask: 'A rule that was right every time, and still tells you nothing.',
        hit: function (S, R) { return R.left > 0 && R.both === R.left && R.tells === 'same'; },
        then: 'The right side came every night, so it also came on every night with the left side. A confidence of 1 can come from the right side alone.',
        by: [{ wind: WIND, knock: [1, 1, 1, 1, 1, 1, 1, 1], rule: 'wk' }] },
      { ask: 'Turn a rule round: its confidence changes, and its lift stays the same.',
        hit: function (S, R, all) { return R.both > 0 && all.some(function (t) { return t.S.rule !== S.rule && sameRows(t.S, S) && t.R.left !== R.left; }); },
        then: 'Each confidence is counted out of other nights: once out of the windy ones, once out of those with knocks. The lift compares with the usual, and it is the same both ways.',
        by: [{ wind: WIND, knock: KNOCK, rule: 'wk' }, { wind: WIND, knock: KNOCK, rule: 'kw' }] },
      { ask: 'Two tries with the same confidence: once more likely than usual, once less likely.',
        hit: function (S, R, all) { return all.some(function (t) { return R.left * t.R.both === t.R.left * R.both && opposite(R, t.R); }); },
        then: 'The confidence alone does not tell you whether the left side helps. You also need to know how often the right side comes anyway.',
        by: [{ wind: WIND, knock: [0, 1, 1, 0, 0, 1, 1, 0], rule: 'wk' }, { wind: WIND, knock: [1, 1, 1, 1, 0, 1, 1, 1], rule: 'wk' }] },
      { ask: 'The highest lift that eight nights can give.',
        hit: function (S, R) { return R.lift === N; },
        then: 'Both came on one night, and neither came on any other. It looks like a perfect rule, but it comes from one night only.',
        by: [{ wind: [0, 0, 1, 0, 0, 0, 0, 0], knock: [0, 0, 1, 0, 0, 0, 0, 0], rule: 'wk' }] },
      { ask: 'Two tries that differ in one single cell: once more likely than usual, once less likely.',
        hit: function (S, R, all) { return all.some(function (t) { return t.S.rule === S.rule && cellsApart(t.S, S) === 1 && opposite(R, t.R); }); },
        then: 'One night has turned the answer round. In a list this short, one night more or less can make a rule or break it.',
        by: [{ wind: [1, 1, 1, 0, 0, 0, 0, 0], knock: [1, 0, 0, 1, 0, 0, 0, 0], rule: 'wk' }, { wind: [1, 1, 1, 0, 0, 0, 0, 0], knock: [1, 0, 0, 1, 1, 0, 0, 0], rule: 'wk' }] }
    ],
    more: 'Which rule do people around you believe, such as “it rains whenever I hang out the washing”? How would you find out whether it beats the usual, and how many days would you need?',
    // every way in which eight nights can share out to both, only wind, only knocks and neither, once for each rule. The order of the nights is drawn by prepared luck
    samples: function () {
      var out = [], both, wind, knock, n = 0;
      for (both = 0; both <= N; both++) for (wind = 0; both + wind <= N; wind++) for (knock = 0; both + wind + knock <= N; knock++) {
        var luck = K.chance(++n), list = [], i, j, t;
        for (i = 0; i < N; i++) list.push(i < both ? [1, 1] : i < both + wind ? [1, 0] : i < both + wind + knock ? [0, 1] : [0, 0]);
        for (i = N - 1; i > 0; i--) { j = Math.floor(luck() * (i + 1)); t = list[i]; list[i] = list[j]; list[j] = t; }
        ['wk', 'kw'].forEach(function (rule) { out.push({ wind: list.map(function (x) { return x[0]; }), knock: list.map(function (x) { return x[1]; }), rule: rule }); });
      }
      return out;
    }
  };
  if (node) module.exports = LAB; else root.SSBD_LAB = LAB;
})(typeof window === 'undefined' ? globalThis : window);
