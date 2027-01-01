/* The labs of Level 4 of Blk 5: the corridor (B2.4.2) and rows of four (B2.4.3).
   A lab follows a printed listing one step at a time, and the learner says what the code does next.
   Every step comes from site/sims.js, which tools/check-site.js checks against the printed Python, so a lab
   cannot go another way than the listing. The listings themselves are the ones in site/fresh.js.
   A lab keeps nothing: it starts afresh each time, and nothing is sent anywhere. */
(function (root) {
  'use strict';
  var SIMS = root.SSBD_SIMS, FRESH = root.SSBD_FRESH;
  if (!SIMS || !FRESH) return;
  var MINUS = '\u2212';

  // ---------- small helpers ----------
  function pickOne(list) { return list[Math.floor(Math.random() * list.length)]; }
  function shuffled(list) {
    var b = list.slice();
    for (var i = b.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = b[i]; b[i] = b[j]; b[j] = t; }
    return b;
  }
  function sameList(a, b) { return a.length === b.length && a.every(function (x, i) { return x === b[i]; }); }
  function inOrder(a) { return a.every(function (x, i) { return i === 0 || a[i - 1] <= x; }); }
  function many(n, one, more) { return n + ' ' + (n === 1 ? one : more); }
  function shown(n) { return String(n).replace('-', MINUS); }
  function linesWith(lines, needles) { // the numbers of the lines that hold one of the needles
    var out = [];
    lines.forEach(function (line, i) { if (needles.some(function (n) { return line.indexOf(n) >= 0; })) out.push(i + 1); });
    return out;
  }
  // the printed listing in Python and in Java, with the lines in play marked
  function listing(ui, name, needles, cap) {
    var py = FRESH.code.py[name], jv = FRESH.code.jv[name];
    var b = { t: 'code', lang: 'python', lines: py, java: { lines: jv }, cap: cap };
    var a = linesWith(py, needles), c = linesWith(jv, needles);
    if (a.length && c.length) { b.mark = a; b.java.mark = c; }
    return ui.block(b);
  }
  function button(ui, cls, text, onPress) {
    var b = ui.el('button', cls, typeof text === 'string' ? ui.rich(text) : text);
    b.type = 'button';
    b.addEventListener('click', onPress);
    return b;
  }
  // a small group of buttons of which one is pressed
  function choice(ui, label, options, now, onPick) {
    var g = ui.el('div', 'seg');
    g.setAttribute('role', 'group');
    g.setAttribute('aria-label', label);
    ui.add(g, ui.el('span', 'seglab', label));
    options.forEach(function (o) {
      var b = button(ui, 'lang', o[1], function () { if (o[0] !== now) onPick(o[0]); });
      b.setAttribute('aria-pressed', o[0] === now ? 'true' : 'false');
      b.setAttribute('data-pick', String(o[0]));
      ui.add(g, b);
    });
    return g;
  }
  function focusOn(box, selector) {
    var e = selector && box.querySelector(selector);
    if (e) e.focus();
  }
  // the lab draws itself again after every tap, so its words are also put in a place that stays: a screen reader hears them there
  function voice(box, ui) {
    var live = ui.el('p', 'vh');
    live.setAttribute('role', 'status');
    box.parentNode.insertBefore(live, box.nextSibling);
    return function (text) { live.textContent = String(text).replace(/[`*]/g, ''); };
  }

  // ===================== B2.4.2: the corridor =====================
  var SEARCHES = { binary: 'binary search', linear: 'linear search' };
  var ORDERS = { up: 'doors in order', jumbled: 'the same doors, jumbled' };
  function corridor(box, ui) {
    var S = { size: 8, search: 'binary', order: 'up', doors: [], jumbled: [], target: 0, done: {} };
    var run = null, speak = voice(box, ui);

    function freshDoors() { // flat numbers that go up, with some missing. None holds a 4 and none ends in 13, as on the book's corridor
      var base = pickOne([1, 2, 3, 5, 6, 7, 8, 9]) * 100, pool = [], gaps = [], x;
      for (x = base + 1; x < base + 100 && pool.length < S.size + 8; x++) if (String(x).indexOf('4') < 0 && x % 100 !== 13) pool.push(x);
      S.doors = shuffled(pool).slice(0, S.size).sort(function (a, b) { return a - b; });
      do { S.jumbled = shuffled(S.doors); } while (inOrder(S.jumbled));
      pool.forEach(function (v) { if (S.doors.indexOf(v) < 0 && v > S.doors[0] && v < S.doors[S.size - 1]) gaps.push(v); });
      S.target = gaps.length && Math.random() < 0.25 ? pickOne(gaps) : pickOne(S.doors);   // three times in four, the flat is there
      S.done = {};
    }
    function begin(focus) {
      var items = S.order === 'up' ? S.doors : S.jumbled;
      var res = S.search === 'binary' ? SIMS.search.binary(items, S.target) : SIMS.search.linear(items, S.target);
      run = { items: items, res: res, k: 0, phase: 'read', open: {}, low: 0, high: items.length - 1, mid: -1, slips: 0, tries: 0, rows: [], over: false, tone: '',
        say: 'You are looking for flat **' + S.target + '**. ' + (S.search === 'binary' ? '`low` is 0 and `high` is ' + (items.length - 1) + '. Tap the door that the code reads first.' : 'Tap the door that the code reads first.') };
      box.textContent = '';   // a new walk: the corridor starts at its first door again
      draw(focus);
    }
    function finish() {
      var res = run.res, reads = res.reads.length, at = run.items.indexOf(S.target);
      run.over = true;
      run.phase = 'over';
      S.done[S.search + '/' + S.order] = { index: res.index, reads: reads, at: at };
      run.tone = 'good';
      if (res.index >= 0) run.say = 'Found. The code returns **' + res.index + '** after ' + many(reads, 'read', 'reads') + '.' + (S.search === 'binary' && S.order === 'jumbled' ? ' That was luck: every door that it read happened to send it the right way.' : '');
      else if (at >= 0) { run.tone = 'notyet'; run.say = 'The code returns **' + MINUS + '1** after ' + many(reads, 'read', 'reads') + '. But flat ' + S.target + ' is on this corridor, at index ' + at + '. Binary search threw away the half that held it. It may do that only when the doors are in order.'; }
      else run.say = 'The code returns **' + MINUS + '1** after ' + many(reads, 'read', 'reads') + '. Flat ' + S.target + ' is not on this corridor, so that is right.';
    }
    function tapDoor(i) {
      if (run.over || run.phase !== 'read') return;
      var want = run.res.reads[run.k];
      if (i !== want) {
        run.slips++;
        run.tries++;
        run.tone = 'notyet';
        if (S.search === 'linear') run.say = 'Linear search reads the doors in order from the left. The next one is index ' + want + '.';
        else if (i < run.low || i > run.high) run.say = 'That door is out of play. The code now looks only from index ' + run.low + ' to index ' + run.high + '.';
        else if (run.tries < 2) run.say = 'Not that one. Work out `(low + high) // 2` with `low` = ' + run.low + ' and `high` = ' + run.high + '.';
        else run.say = '`(' + run.low + ' + ' + run.high + ') // 2` is ' + want + '. The code reads index ' + want + '.';
        draw('[data-door="' + i + '"]');
        return;
      }
      run.tries = 0;
      run.open[i] = true;
      run.mid = i;
      run.tone = '';
      if (S.search === 'linear') { // the code decides by itself: it returns, or it goes on to the next door
        run.rows.push([String(run.k + 1), String(i), String(run.items[i]), run.items[i] === S.target ? 'found: return ' + i : 'not ' + S.target + ': go on']);
        run.k++;
        if (run.items[i] === S.target || run.k >= run.res.reads.length) { finish(); draw('.labsay'); return; }
        run.say = 'Index ' + i + ' holds flat **' + run.items[i] + '**, not ' + S.target + '. Tap the next door that the code reads.';
        draw('[data-door="' + i + '"]');
        return;
      }
      run.phase = 'decide';
      run.say = 'Index ' + i + ' holds flat **' + run.items[i] + '**. You are looking for ' + S.target + '. What does the code do next?';
      draw('[data-act]');
    }
    function decide(act) {
      if (run.over || run.phase !== 'decide') return;
      var st = run.res.steps[run.k], v = run.items[st.mid], t = S.target;
      if (act !== st.act) {
        run.slips++;
        run.tone = 'notyet';
        if (st.act === 'found') run.say = 'This door holds ' + v + ', the flat that you are looking for. Line 6 is true, so the code returns.';
        else if (act === 'found') run.say = v + ' is not ' + t + ', so line 6 is false. The code goes on.';
        else if (st.act === 'right') run.say = v + ' is smaller than ' + t + ', so line 8 is true: `low = mid + 1`.';
        else run.say = v + ' is bigger than ' + t + '. Line 8 is false, so the code takes the `else`: `high = mid - 1`.';
        draw('[data-act="' + act + '"]');
        return;
      }
      run.rows.push([String(run.k + 1), String(st.low), String(st.high), String(st.mid), String(v), st.act === 'found' ? 'found: return ' + st.mid : st.act === 'right' ? 'too small: go right' : 'too big: go left']);   // the words of the book's own trace
      run.k++;
      run.tone = '';
      if (st.act === 'found') { finish(); draw('.labsay'); return; }
      if (st.act === 'right') run.low = st.mid + 1; else run.high = st.mid - 1;
      if (run.k >= run.res.steps.length) {
        run.rows.push(['', String(run.low), String(run.high), '', '', '`low` is above `high`: return ' + MINUS + '1']);
        finish();
        draw('.labsay');
        return;
      }
      run.phase = 'read';
      run.say = (st.act === 'right' ? v + ' is smaller than ' + t + ', so the code goes right.' : v + ' is bigger than ' + t + ', so the code goes left.') + ' Now `low` is ' + run.low + ' and `high` is ' + run.high + '. Tap the door that the code reads next.';
      draw('.labsay');
    }

    function draw(focus) {
      var el = ui.el, add = ui.add, items = run.items, binary = S.search === 'binary';
      var before = box.querySelector('.stripwrap'), slid = before ? before.scrollLeft : 0;   // on a narrow screen a long corridor slides: keep its place
      box.textContent = '';
      add(box, el('div', 'how', [el('h2', '', 'The corridor'), el('p', '', 'Your friend has moved to a new block. You can read a number only when you stand at that door. Follow the code: tap the door that it reads, then say what it does next.')]));
      add(box, el('div', 'ctrl', [
        choice(ui, 'Search', [['binary', 'Binary'], ['linear', 'Linear']], S.search, function (v) { S.search = v; begin('.labsay'); }),
        choice(ui, 'Doors', [['up', 'In order'], ['jumbled', 'Jumbled']], S.order, function (v) { S.order = v; begin('.labsay'); }),
        choice(ui, 'Corridor', [[8, '8 doors'], [16, '16 doors']], S.size, function (v) { S.size = v; freshDoors(); begin('.labsay'); }),
        button(ui, 'btn ghost small', 'Fresh corridor', function () { freshDoors(); begin('.labsay'); })
      ]));
      var say = el('p', 'labsay ' + run.tone, ui.rich(run.say));
      say.tabIndex = -1;
      add(box, say);
      speak(run.say);

      // the doors
      var row = el('ol', 'doors');
      items.forEach(function (v, i) {
        var open = !!run.open[i], out = binary && !run.over && (i < run.low || i > run.high);
        var real = run.over && run.res.index < 0 && v === S.target;   // the flat that the code missed
        var b = button(ui, 'door' + (open || real ? ' open' : '') + (out ? ' out' : '') + (i === run.mid && !run.over ? ' at' : '') + (real ? ' real' : '') + (run.over && run.res.index === i ? ' found' : ''),
          open || real ? String(v) : '', function () { tapDoor(i); });
        b.setAttribute('data-door', String(i));
        b.setAttribute('aria-label', 'Door at index ' + i + (open || real ? ', flat ' + v : ', closed') + (out ? ', out of play' : ''));
        if (run.over) b.disabled = true;
        var marks = [];
        if (binary && !run.over) { if (i === run.low) marks.push('low'); if (i === run.high) marks.push('high'); }
        add(row, el('li', '', [b, el('span', 'i', String(i)), el('span', 'lh', marks.join(' '))]));
      });
      var wrap = el('div', 'stripwrap', row);
      wrap.tabIndex = 0;
      wrap.setAttribute('role', 'group');
      wrap.setAttribute('aria-label', 'The corridor: ' + items.length + ' doors, ' + (S.order === 'up' ? 'in order' : 'jumbled') + '. The index of each door is below it');
      add(box, wrap);
      if (wrap.scrollWidth > wrap.clientWidth + 2) {
        wrap.scrollLeft = slid;
        add(box, el('p', 'soft slide', 'This corridor is longer than your screen. Slide it to see all ' + items.length + ' doors.'));
      }

      // what the code does next: only binary search asks
      if (run.phase === 'decide') {
        var acts = el('div', 'acts');
        [['found', 'found: `return ' + run.mid + '`'], ['left', 'go left: `high = mid - 1`'], ['right', 'go right: `low = mid + 1`']].forEach(function (a) {
          var b = button(ui, 'btn ghost', a[1], function () { decide(a[0]); });
          b.setAttribute('data-act', a[0]);
          add(acts, b);
        });
        add(box, acts);
      }
      if (run.over) {
        var other = binary ? 'linear' : 'binary';
        add(box, el('div', 'acts', [
          button(ui, 'btn', 'Same corridor, ' + SEARCHES[other], function () { S.search = other; begin('.labsay'); }),
          button(ui, 'btn ghost', S.order === 'up' ? 'Jumble these doors' : 'Put these doors in order', function () { S.order = S.order === 'up' ? 'jumbled' : 'up'; begin('.labsay'); }),
          button(ui, 'btn ghost', 'Fresh corridor', function () { freshDoors(); begin('.labsay'); })
        ]));
      }

      // the trace and the listing, side by side where there is room
      var cols = el('div', 'labcols');
      var left = el('div', 'labcol');
      var trace = run.rows.slice();
      if (run.phase === 'decide') trace.push([String(run.k + 1), String(run.low), String(run.high), String(run.mid), String(items[run.mid]), '?']);   // the door is open: this read has been made
      add(left, el('p', 'cap', 'Your trace: ' + many(trace.filter(function (r) { return r[0]; }).length, 'read', 'reads') + (run.slips ? ', ' + many(run.slips, 'slip', 'slips') : '')));
      if (trace.length) add(left, ui.table(binary ? ['read', '`low`', '`high`', '`mid`', '`items[mid]`', 'then'] : ['read', 'index', 'flat', 'then'], trace));
      else add(left, el('p', 'soft', 'Nothing read yet.'));
      add(cols, left);
      var needles = run.over ? [run.res.index >= 0 ? (binary ? 'return mid' : 'return i') : 'return -1'] : !binary ? ['items[i] == target'] : run.phase === 'read' ? ['mid = (low + high)'] : ['items[mid]'];
      add(cols, el('div', 'labcol code', listing(ui, binary ? 'binary_search' : 'linear_search', needles, 'The code, as the book prints it. The lines in play are marked')));
      add(box, cols);

      // this corridor so far: the two searches on the doors in order and jumbled
      var head = [''].concat(['up', 'jumbled'].map(function (o) { return ORDERS[o]; }));
      var t = el('table', 't sofar');
      add(t, el('thead', '', el('tr', '', head.map(function (h) { return el('th', '', h); }))));
      var body = el('tbody');
      ['linear', 'binary'].forEach(function (s) {
        var tr = el('tr', '', el('th', '', SEARCHES[s]));
        ['up', 'jumbled'].forEach(function (o) {
          var d = S.done[s + '/' + o], td = el('td');
          if (d) add(td, [ui.rich('returns **' + shown(d.index) + '** after ' + many(d.reads, 'read', 'reads')), d.index < 0 && d.at >= 0 ? el('span', 'wrongly', ' (the flat is at index ' + d.at + ')') : null]);
          else if (s === S.search && o === S.order) add(td, el('span', 'soft', 'in play'));
          else add(td, button(ui, 'btn link', 'try it', function () { S.search = s; S.order = o; begin('.labsay'); }));
          add(tr, td);
        });
        add(body, tr);
      });
      add(t, body);
      add(box, el('div', 'sofarbox', [el('p', 'cap', 'This corridor so far, looking for flat ' + S.target), el('div', 'tbl', t), closing()]));
      add(box, el('p', 'soft kindfoot', [ui.link(ui.fresh, 'Fresh questions on searching'), ' · ', ui.link(ui.back, 'Back to marking my book')]));
      focusOn(box, focus);
    }
    function closing() { // what the four walks show, once all four are done
      var d = S.done, all = ['linear/up', 'binary/up', 'linear/jumbled', 'binary/jumbled'].every(function (k) { return d[k]; });
      if (!all) return ui.el('p', 'soft', 'Walk all four to compare them.');
      var bj = d['binary/jumbled'], text = 'In order, linear search read ' + many(d['linear/up'].reads, 'door', 'doors') + ' and binary search read ' + d['binary/up'].reads + '. ';
      if (bj.at < 0) text += 'The flat is not on the corridor, so every search returned ' + MINUS + '1. Take a fresh corridor to see what jumbled doors do to binary search.';
      else if (bj.index < 0) text += 'Jumbled, linear search still found the flat, and binary search returned ' + MINUS + '1 with the flat at index ' + bj.at + '. Binary search needs the doors in order.';
      else text += 'Jumbled, binary search found the flat by luck this time. It cannot be trusted there: it needs the doors in order.';
      return ui.el('p', 'hand', text);
    }
    freshDoors();
    begin(null);
  }

  // ===================== B2.4.3: rows of four =====================
  var SORTS = { bubble: 'bubble sort', selection: 'selection sort' };
  function rows(box, ui) {
    var S = { size: 4, sort: 'bubble', row: [], done: {} };
    var run = null, speak = voice(box, ui);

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

  root.SSBD_LABS = {
    'B2.4.2': { name: 'Lab: the corridor', mount: corridor },
    'B2.4.3': { name: 'Lab: rows of four', mount: rows }
  };
})(window);
