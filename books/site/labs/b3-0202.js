/* The lab of B3.2.2 (Blk 6 #02-02): who answers for the digger? The round of the flat, with a new machine at the end of the
   row. The learner says which class the new one is built on, and which classes write a press() of their own. The pages have
   no digger, so no setting of this lab is a question of the book. */
(function (root) {
  'use strict';
  var node = typeof module !== 'undefined' && module.exports;
  var K = node ? require('../labkit.js') : root.SSBD_LABKIT.kit;

  var KINDS = ['Ride', 'Claw', 'Digger'];                                         // the classes that may write a press(), in the order of the taps
  var ROW = [['plain', 'Machine', 'M0'], ['rocket', 'Ride', 'M1'], ['claw', 'Claw', 'M2'], ['digger', 'Digger', 'M16']];
  var GIVES = { Machine: 'nothing', Ride: 'Rasa Sayang', Claw: 'slip', Digger: 'digs' };   // what each press() gives after the first coin
  function tick(x) { return '`' + x + '`'; }
  function writes(S, cls) { return cls === 'Machine' || S.own[KINDS.indexOf(cls)] === 1; }
  function parent(S, cls) { return cls === 'Digger' ? S.kind : 'Machine'; }

  // one round: for each machine, the classes that are asked for a press(), from its own class up to the one that has it
  function run(S) {
    var turns = ROW.map(function (m) {
      var way = [m[1]];
      while (!writes(S, way[way.length - 1])) way.push(parent(S, way[way.length - 1]));
      return { m: m[0], way: way, line: m[2] + ' ' + GIVES[way[way.length - 1]] };
    });
    var who = turns.map(function (t) { return t.way[t.way.length - 1]; });
    return { turns: turns, digger: who[3], classes: who.filter(function (c, i) { return who.indexOf(c) === i; }).length };
  }
  function own(S) { return KINDS.filter(function (c) { return writes(S, c); }); }
  function differ(a, b) { return a.filter(function (x, i) { return x !== b[i]; }).length; }

  function family(ui, S, who) { // the class diagram. who: the class whose press() stands on a tint
    var boxes = {}, opts = {}, low = S.kind !== 'Machine', pic;
    ['Machine'].concat(KINDS).forEach(function (c) { boxes[c] = { name: c, abstract: false, attrs: [], ops: writes(S, c) ? [{ sign: '+', text: 'press()', 'static': false }] : [] }; });
    if (who) opts[who] = { mark: ['o1'] };
    pic = ui.block({ t: 'uml', items: [{ k: 'diagram', cap: 'The family of classes',
      rows: low ? [['Machine'], ['Ride', 'Claw'], ['Digger']] : [['Machine'], ['Ride', 'Claw', 'Digger']], boxes: boxes, opts: opts,
      links: KINDS.map(function (c) { return { kind: 'inherits', from: c, to: parent(S, c) }; }) }] });
    // three boxes beside each other have to fit on a phone
    function all(q, css) { [].forEach.call(pic.querySelectorAll(q), function (e) { Object.keys(css).forEach(function (k) { e.style[k] = css[k]; }); }); }
    all('.urow', { columnGap: 'clamp(0.5rem, 3vw, 2rem)' });
    all('.uhead', { minWidth: 'clamp(5.2rem, 24vw, 7.5rem)', paddingLeft: '0.3rem', paddingRight: '0.3rem' });
    all('.um', { paddingLeft: '0.35rem', paddingRight: '0.35rem' });
    all('.umt', { paddingLeft: '0', textIndent: '0' });
    return [pic, ui.el('p', 'soft', ui.rich(who ? 'Of all methods, the boxes show only `press()`. The marked one ran for the digger.'
      : 'Of all methods, the boxes show only `press()`. `Machine` has one in every run: it says “nothing”.'))];
  }
  function round(ui) {
    return ui.block({ t: 'code', lang: 'python', cap: 'The round. It is the same in every run', mark: [4], lines: ['row = [plain, rocket, claw, digger]', 'for m in row:', '    m.insert_coin()', '    print(m.get_label(), m.press())'],
      java: { mark: [4], lines: ['Machine[] row = {plain, rocket, claw, digger};', 'for (Machine m : row) {', '    m.insertCoin();', '    System.out.println(m.getLabel() + " " + m.press());', '}'] } });
  }

  var LAB = {
    code: 'B3.2.2', name: 'Lab: who answers the press?', title: 'Who answers the press?',
    how: 'Coin machines stand in a row, and one loop presses them all. Now a digger joins them: a child sits in it and moves the shovel. Choose what `Digger` is built on, and which classes write a `press()` of their own. Then say whose lines run for the digger.',
    start: { kind: 'Ride', own: [1, 1, 0] },
    controls: [
      { c: 'kind', is: 'pick', label: 'The digger is a kind of', options: [['Machine', 'Machine'], ['Ride', 'Ride'], ['Claw', 'Claw']] },
      { c: 'own', is: 'taps', label: 'Classes with a press of their own', n: 3, mark: function (on, i) { return '\u00A0' + (on ? '\u2713' : '\u00A0') + ' ' + KINDS[i] + '\u00A0'; }, tell: function (i) { return KINDS[i] + ' writes a press() of its own'; } }
    ],
    run: run,
    ask: function () { return { q: 'In turn 4, `m` names the digger. Which class holds the lines that `m.press()` runs?', options: [['Machine', '`Machine`'], ['Ride', '`Ride`'], ['Claw', '`Claw`'], ['Digger', '`Digger`']] }; },
    of: function (R) { return R.digger; },
    before: function (S, ui) { return family(ui, S, null).concat([round(ui)]); },
    after: function (S, R, ui) {
      return family(ui, S, R.digger).concat([round(ui),
        ui.table(['turn', '`m` names', 'asked for `press()`', 'line 4 prints'], R.turns.map(function (t, i) {
          return [String(i + 1), tick(t.m), t.way.map(function (c, j) { return (j ? 'then ' : '') + (j === t.way.length - 1 ? '**' + c + '**' : c); }).join(', '), tick(t.line)];
        }))]);
    },
    say: function (S, R) {
      var way = R.turns[3].way;
      return (way.length === 1 ? '`Digger` has a `press()` of its own, so its lines run. What stands above it is not asked.'
        : way.length === 2 ? '`Digger` has no `press()` of its own, so the class above it is asked. ' + tick(R.digger) + ' has one, and its lines run.'
        : '`Digger` has no `press()` of its own, and ' + tick(way[1]) + ' above it has none either. So `Machine` is asked, and its lines run.') +
        ' In the whole round the same call runs the lines of ' + (R.classes === 1 ? 'one class only.' : R.classes + ' classes.');
    },
    head: ['built on', 'with a `press()`', 'for the digger', 'classes that ran'],
    row: function (S, R) { return [S.kind, own(S).join(', ') || 'none', R.digger, R.classes]; },
    goals: [
      { ask: 'Four machines, and four different classes answer.',
        hit: function (S, R) { return R.classes === 4; },
        then: 'One call, four forms: that is polymorphism. The new class brought its own answer, and the loop did not change.',
        by: [{ kind: 'Ride', own: [1, 1, 1] }] },
      { ask: '`Digger` is built on `Ride` or on `Claw`, and still the digger says “nothing”.',
        hit: function (S, R) { return S.kind !== 'Machine' && R.digger === 'Machine'; },
        then: 'Neither `Digger` nor the class above it has a `press()` of its own. Nothing stops: the way up goes on to `Machine`, which has one.',
        by: [{ kind: 'Claw', own: [1, 0, 0] }] },
      { ask: 'Four machines, and one single class answers for all of them.',
        hit: function (S, R) { return R.classes === 1; },
        then: 'Three of the four classes write no `press()`, so `Machine` answers for them too. One call with one form is no polymorphism.',
        by: [{ kind: 'Machine', own: [0, 0, 0] }] },
      { ask: 'Two runs that differ in the `press()` of one class, and the digger answers as before.',
        hit: function (S, R, all) { return all.some(function (t) { return t.S.kind === S.kind && differ(t.S.own, S.own) === 1 && t.R.digger === R.digger; }); },
        then: 'The way up from the digger does not come to that class, or it ends before. So what stands in it makes no difference here.',
        by: [{ kind: 'Claw', own: [1, 1, 0] }, { kind: 'Claw', own: [0, 1, 0] }] },
      { ask: 'Two runs that differ only in what `Digger` is built on, and another class answers for the digger.',
        hit: function (S, R, all) { return all.some(function (t) { return t.S.kind !== S.kind && !differ(t.S.own, S.own) && t.R.digger !== R.digger; }); },
        then: 'One word changed, in the head of the class `Digger`. No method changed, and the loop did not change either.',
        by: [{ kind: 'Machine', own: [1, 1, 0] }, { kind: 'Claw', own: [1, 1, 0] }] }
    ],
    more: 'At home somebody calls: “We are leaving!” Who does what then? And who should do something else from tomorrow on?',
    samples: function () {
      var out = [];
      ['Machine', 'Ride', 'Claw'].forEach(function (kind) { [0, 1].forEach(function (a) { [0, 1].forEach(function (b) { [0, 1].forEach(function (c) { out.push({ kind: kind, own: [a, b, c] }); }); }); }); });
      return out;
    }
  };
  if (node) module.exports = LAB; else root.SSBD_LAB = LAB;
})(typeof window === 'undefined' ? globalThis : window);
