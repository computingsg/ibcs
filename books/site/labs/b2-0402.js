/* The lab of B2.4.2 (Blk 5 #04-02): the corridor.
   It follows a printed listing one step at a time, and the learner says what the code does next. Every step comes from
   site/sims.js, which tools/check-site.js checks against the printed Python, so the lab cannot go another way than the
   listing. The listings themselves are the ones in site/fresh/b2-0402.js. */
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
    var own = FRESH.own['B2.4.2'], py = own.py[name], jv = own.jv[name];
    var b = { t: 'code', lang: 'python', lines: py, java: { lines: jv }, cap: cap };
    var a = linesWith(py, needles), c = linesWith(jv, needles);
    if (a.length && c.length) { b.mark = a; b.java.mark = c; }
    return ui.block(b);
  }

  var SEARCHES = { binary: 'binary search', linear: 'linear search' };
  var ORDERS = { up: 'doors in order', jumbled: 'the same doors, jumbled' };
  function mount(box, ui, kit) {
    var button = function (ui, cls, text, go) { return kit.button(cls, text, go); }, choice = function (ui, label, options, now, go) { return kit.choice(label, options, now, go); }, focusOn = function (box, s) { kit.focusOn(s); };
    var S = { size: 8, search: 'binary', order: 'up', doors: [], jumbled: [], target: 0, done: {} };
    var run = null, speak = kit.voice();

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

  // what tools/labs/b2_0402.py works out again: what each search reads, and what it returns
  function run(S) { var r = SIMS.search[S.search](S.items, S.target); return { index: r.index, reads: r.reads }; }
  function samples() {
    var out = [], luck = K.chance(4);
    for (var i = 0; i < 40; i++) {
      var n = i % 2 ? 16 : 8, pool = [], x;
      for (x = 501; pool.length < 24; x++) pool.push(x);
      var items = pool.filter(function () { return luck() < 0.8; }).slice(0, n);
      if (items.length < n) items = pool.slice(0, n);
      if (i % 4 > 1) items = items.map(function (v) { return [luck(), v]; }).sort(function (a, b) { return a[0] - b[0]; }).map(function (v) { return v[1]; });
      ['binary', 'linear'].forEach(function (s) { out.push({ search: s, items: items, target: i % 5 ? items[Math.floor(luck() * n)] : 499 }); });
    }
    return out;
  }

  var LAB = { code: 'B2.4.2', name: 'Lab: the corridor', mount: mount, samples: samples, run: run };
  if (node) module.exports = LAB; else root.SSBD_LAB = LAB;
})(typeof window === 'undefined' ? globalThis : window);
