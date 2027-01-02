/* The lab of B2.4.3 (Blk 5 #04-03): rows of four.
   It follows a printed listing one step at a time, and the learner says what the code does next. Every step comes from
   site/sims.js, which tools/check-site.js checks against the printed Python, so the lab cannot go another way than the
   listing. The listings themselves are the ones in site/fresh/b2-0403.js. */
(function (root) {
  'use strict';
  var node = typeof module !== 'undefined' && module.exports;
  var SIMS = node ? require('../sims.js') : root.SSBD_SIMS, FRESH = node ? null : root.SSBD_FRESH, K = node ? require('../labkit.js') : root.SSBD_LABKIT.kit;
  var many = K.many, shown = K.shown, pickOne = K.pickOne, shuffled = K.shuffled, sameList = K.sameList, MINUS = K.MINUS;
  function inOrder(a) { return a.every(function (x, i) { return i === 0 || a[i - 1] <= x; }); }
  function linesWith(lines, needles) { // the numbers of the lines that hold one of the needles
    var out = [];
    lines.forEach(function (line, i) { if (needles.some(function (n) { return line.indexOf(n) >= 0; })) out.push(i + 1); });
    return out;
  }
  // the printed listing in Python and in Java, with the lines in play marked
  function listing(ui, name, needles, cap) {
    var own = FRESH.own['B2.4.3'], py = own.py[name], jv = own.jv[name];
    var b = { t: 'code', lang: 'python', lines: py, java: { lines: jv }, cap: cap };
    var a = linesWith(py, needles), c = linesWith(jv, needles);
    if (a.length && c.length) { b.mark = a; b.java.mark = c; }
    return ui.block(b);
  }

  var SORTS = { bubble: 'bubble sort', selection: 'selection sort' };
  function mount(box, ui, kit) {
    var button = function (ui, cls, text, go) { return kit.button(cls, text, go); }, choice = function (ui, label, options, now, go) { return kit.choice(label, options, now, go); }, focusOn = function (box, s) { kit.focusOn(s); };
    var S = { size: 4, sort: 'bubble', row: [], done: {} };
    var run = null, speak = kit.voice();

    function freshRow() {
      var sizes = [], x;
      for (x = 24; x <= 45; x++) sizes.push(x);
      do { S.row = shuffled(sizes).slice(0, S.size); } while (inOrder(S.row));
      S.done = {};
    }
    function ask() { // the words for the event in play
      var e = run.res.events[run.k], a = run.a;
      if (S.sort === 'bubble') return 'Pass ' + e.pass + ': the code looks at places ' + e.i + ' and ' + e.j + ', sizes **' + a[e.i] + '** and **' + a[e.j] + '**. What does it do?';
      if (e.t === 'look') return 'Pass ' + e.pass + ': the smallest so far is size **' + a[e.j] + '**, at place ' + e.j + '. The code looks at place ' + e.i + ', size **' + a[e.i] + '**. What does it do?';
      return 'End of pass ' + e.pass + ': the smallest pair that is left is size **' + a[e.j] + '**, at place ' + e.j + '. The pass began at place ' + e.i + '. What does the code do?';
    }
    function begin(focus) {
      run = { res: SIMS.sorts[S.sort](S.row), a: S.row.slice(), k: 0, looks: 0, swaps: 0, slips: 0, after: [], over: false, tone: '', note: '' };
      run.say = ask();
      draw(focus);
    }
    function passEnds(e) { // the row after a pass, and what to say about it
      run.after.push(run.a.slice());
      var passes = run.res.rows.length;
      if (!sameList(run.a, run.res.rows[e.pass - 1])) throw new Error('the lab and site/sims.js differ after pass ' + e.pass);
      run.note = 'After pass ' + e.pass + ' the row is ' + run.a.join(', ') + '.' + (e.pass < passes && inOrder(run.a) ? ' It is in order already, but the code does not know that. It walks on.' : '');
    }
    function answer(yes) {
      if (run.over) return;
      var e = run.res.events[run.k], a = run.a, t;
      if (yes !== e.yes) {
        run.slips++;
        run.tone = 'notyet';
        if (S.sort === 'bubble') run.say = e.yes ? a[e.i] + ' is bigger than ' + a[e.j] + ', so `a[i] > a[i + 1]` is true. The code swaps them.' : a[e.i] + ' is not bigger than ' + a[e.j] + ', so the code leaves them where they are.';
        else if (e.t === 'look') run.say = e.yes ? a[e.i] + ' is smaller than ' + a[e.j] + ', so place ' + e.i + ' holds the new smallest: `small = j`.' : a[e.i] + ' is not smaller than ' + a[e.j] + ', so `small` stays at place ' + e.j + '.';
        else run.say = e.yes ? '`small` is ' + e.j + ' and `i` is ' + e.i + '. They differ, so the code swaps the two pairs.' : 'The smallest pair already stands at place ' + e.i + ': `small` equals `i`, so the code swaps nothing.';
        draw('[data-yes="' + (yes ? 1 : 0) + '"]');
        return;
      }
      run.tone = '';
      run.note = '';
      if (e.t === 'look') run.looks++;
      if (e.yes && (S.sort === 'bubble' || e.t === 'end')) { t = a[e.i]; a[e.i] = a[e.j]; a[e.j] = t; run.swaps++; }
      var next = run.res.events[run.k + 1];
      if (S.sort === 'bubble' ? !next || next.pass !== e.pass : e.t === 'end') passEnds(e);
      run.k++;
      if (!next) {
        run.over = true;
        run.tone = 'good';
        S.done[S.sort] = { looks: run.looks, swaps: run.swaps };
        run.say = 'In order: ' + a.join(', ') + '. This ' + SORTS[S.sort] + ' made ' + many(run.looks, 'look', 'looks') + ' and ' + many(run.swaps, 'swap', 'swaps') + ' in ' + many(run.res.rows.length, 'pass', 'passes') + '.';
        run.note = '';
        draw('.labsay');
        return;
      }
      run.say = (run.note ? run.note + ' ' : '') + ask();
      draw('[data-yes]');
    }

    function draw(focus) {
      var el = ui.el, add = ui.add, e = run.over ? null : run.res.events[run.k], bubble = S.sort === 'bubble';
      box.textContent = '';
      add(box, el('div', 'how', [el('h2', '', 'Rows of four'), el('p', '', 'A computer cannot see the whole row at once. It can compare two pairs of slippers, which we call one look, and it can swap two pairs. Follow the code: one tap for each look.')]));
      add(box, el('div', 'ctrl', [
        choice(ui, 'Sort', [['bubble', 'Bubble'], ['selection', 'Selection']], S.sort, function (v) { S.sort = v; begin('.labsay'); }),
        choice(ui, 'Row', [[4, '4 pairs'], [6, '6 pairs']], S.size, function (v) { S.size = v; freshRow(); begin('.labsay'); }),
        button(ui, 'btn ghost small', 'Fresh row', function () { freshRow(); begin('.labsay'); })
      ]));
      var say = el('p', 'labsay ' + run.tone, ui.rich(run.say));
      say.tabIndex = -1;
      add(box, say);
      speak(run.say);

      // the row: the pairs in play stand out, and the pairs that are in their place are shaded
      var done = run.after.length, n = run.a.length;
      var row = el('ol', 'pairs');
      run.a.forEach(function (v, i) {
        var placed = run.over || (bubble ? i >= n - done : i < done);
        var cls = (placed ? ' placed' : '') + (e && (i === e.i || i === e.j) ? ' look' : '') + (e && !bubble && i === e.j ? ' small' : '');
        var tag = e && !bubble ? (i === e.j ? 'small' : i === e.i ? (e.t === 'end' ? 'i' : 'j') : '') : e && bubble ? (i === e.i ? 'i' : i === e.j ? 'i + 1' : '') : '';
        add(row, el('li', cls.trim(), [el('span', 'v', String(v)), el('span', 'i', [el('span', 'vh', ', place '), String(i)]), el('span', 'lh', tag)]));
      });
      var wrap = el('div', 'stripwrap', row);
      wrap.tabIndex = 0;
      wrap.setAttribute('role', 'group');
      wrap.setAttribute('aria-label', 'The row of ' + n + ' pairs, from left to right. The place of each pair is below it');
      add(box, wrap);

      if (e) {
        var words = bubble ? ['swap them', 'leave them'] : e.t === 'look' ? ['new smallest', 'no change'] : ['swap them', 'no swap needed'];
        var acts = el('div', 'acts');
        [true, false].forEach(function (yes, i) {
          var b = button(ui, 'btn ghost', words[i], function () { answer(yes); });
          b.setAttribute('data-yes', yes ? '1' : '0');
          add(acts, b);
        });
        add(box, acts);
      } else {
        var other = bubble ? 'selection' : 'bubble';
        add(box, el('div', 'acts', [
          button(ui, 'btn', 'Same row, ' + SORTS[other], function () { S.sort = other; begin('.labsay'); }),
          button(ui, 'btn ghost', 'Fresh row', function () { freshRow(); begin('.labsay'); })
        ]));
      }

      var cols = el('div', 'labcols');
      var left = el('div', 'labcol');
      add(left, el('p', 'cap', 'So far: ' + many(run.looks, 'look', 'looks') + ', ' + many(run.swaps, 'swap', 'swaps') + (run.slips ? ', ' + many(run.slips, 'slip', 'slips') + ' of yours' : '')));
      add(left, ui.table(['', 'the row'], [['at the start', S.row.join(' ')]].concat(run.after.map(function (r, i) { return ['after pass ' + (i + 1), r.join(' ')]; }))));
      add(cols, left);
      var needles = !e ? [] : bubble ? ['a[i] > a[i + 1]'] : e.t === 'look' ? ['a[j] < a[small]'] : ['small != i'];
      add(cols, el('div', 'labcol code', listing(ui, bubble ? 'bubble_sort' : 'selection_sort', needles, 'The code, as the book prints it. The line in play is marked')));
      add(box, cols);

      // this row so far: the two sorts
      var t = el('table', 't sofar');
      add(t, el('thead', '', el('tr', '', ['', 'looks', 'swaps'].map(function (h) { return el('th', '', h); }))));
      var body = el('tbody');
      ['bubble', 'selection'].forEach(function (s) {
        var d = S.done[s], tr = el('tr', '', el('th', '', SORTS[s]));
        if (d) add(tr, [el('td', 'num', String(d.looks)), el('td', 'num', String(d.swaps))]);
        else {
          var td = el('td');
          td.colSpan = 2;
          if (s === S.sort) add(td, el('span', 'soft', 'in play')); else add(td, button(ui, 'btn link', 'try it', function () { S.sort = s; begin('.labsay'); }));
          add(tr, td);
        }
        add(body, tr);
      });
      add(t, body);
      var b = S.done.bubble, s = S.done.selection, close;
      if (b && s) close = el('p', 'hand', 'The same row: ' + (b.looks === s.looks ? 'both sorts made ' + many(b.looks, 'look', 'looks') : 'the looks differ') + '. Bubble sort made ' + many(b.swaps, 'swap', 'swaps') + ' and selection sort ' + s.swaps + '.' +
        (b.swaps > s.swaps ? ' Selection sort swaps at most once in a pass.' : ''));
      else close = el('p', 'soft', 'Walk both sorts on this row to compare them.');
      add(box, el('div', 'sofarbox', [el('p', 'cap', 'This row so far: ' + S.row.join(', ')), el('div', 'tbl', t), close]));
      add(box, el('p', 'soft kindfoot', [ui.link(ui.fresh, 'Fresh questions on sorting'), ' · ', ui.link(ui.back, 'Back to marking my book')]));
      focusOn(box, focus);
    }
    freshRow();
    begin(null);
  }

  // what tools/labs/b2_0403.py works out again: the row at the end, the looks and the swaps. tools/check-site.js compares the row after each pass
  function run(S) { var r = SIMS.sorts[S.sort](S.row); return { row: r.row, looks: r.looks, swaps: r.swaps }; }
  function samples() {
    var out = [], luck = K.chance(5);
    for (var i = 0; i < 30; i++) {
      var row = [], n = i % 2 ? 6 : 4;
      while (row.length < n) { var v = 24 + Math.floor(luck() * 22); if (row.indexOf(v) < 0) row.push(v); }
      ['bubble', 'selection'].forEach(function (s) { out.push({ sort: s, row: row }); });
    }
    return out;
  }

  var LAB = { code: 'B2.4.3', name: 'Lab: rows of four', mount: mount, samples: samples, run: run };
  if (node) module.exports = LAB; else root.SSBD_LAB = LAB;
})(typeof window === 'undefined' ? globalThis : window);
