/* The kit of the labs. In a lab a learner changes one thing, says what will happen, runs it and compares, as often as
   they like. A lab keeps nothing: it starts afresh each time, and nothing is sent anywhere.

   Each lab is a file of its own, site/labs/<old door code>.js, such as site/labs/a1-0106.js. The page loads this kit and
   that file when a learner opens the lab, and not before. The file hands over one object:

     code, name    'A1.1.6', 'Lab: the bucket lane'. The name stands on the tab. site/data/index.json holds it too
     title, how    the head of the lab, and two or three sentences: what there is, and what to do
     start         the setting at the start: a value for each control, such as { n: 5, k: 3 }
     controls      a list. Each has a key c, which names its value in the setting, and a label:
                     { c, is: 'dial', label, min, max, step, says: function (v) { return v + ' buckets'; } }          without says: the number
                     { c, is: 'pick', label, options: [[value, words], ...] }
                     { c, is: 'taps', label, n, wide, mark: function (on, i), tell: function (i) }   a row of cells that flip; its value is a list of 0 and 1
                     { c, is: 'order', label, items: function (S) { return [words, ...]; } }        a list to put in order; its value is a list of places
                     { c, is: 'next', label, of: 6, says: function (v) }                           the next of 6 prepared cases; its value is 1 to 6
                   and may have when: function (S), which says whether the control is there in this setting
     run(S)        what happens in this setting: numbers, words and lists only. The same setting always gives the same
                   result. tools/labs/<door with _>.py answers it a second way, and tools/check-site.js compares the two
     ask(S)        the question before the run: { q, unit } for a number, { q, options: [[value, words], ...] } for a choice.
                   null, or no ask at all: the lab shows what happens at once, after every change
     of(R, S)      the right answer to that question. A number has three decimals at most, or nobody could type it
     minus         true if an answer can be less than 0: the number pad of a phone has no minus sign, so the box asks for
                   the whole keyboard. tools/check-labs.js says when it is missing
     before(S, ui, K)       what stands on the page before the run, and after(S, R, ui, K) what stands there after it: a list of
                   nodes. ui has the page's own tools (el, add, rich, table, block for every picture that the site can draw), K the
                   ones below (grid, bars, frame, button). K.set(c, value) moves a control from the picture, such as a dot that
                   was pressed: make that button with K.button(class, words, press, key), and the focus comes back to it
     say(S, R, guess)       what happened, in one to three sentences. guess is null, or { v, right }
     head, row(S, R)        the table of what has been tried
     goals         [{ ask, hit: function (S, R, all), then, by: [settings that reach it] }]. all: every try so far, { S, R }, with
                   this one at the end. In a lab without a question: the tries that were kept in the table, and this one
     more          one question without an answer and without a mark, for two friends or for a walk home
     samples()     the settings that tools/check-site.js compares

   Everything but before and after works without a page, so that the checks can use it in node. */
(function (root) {
  'use strict';
  var MINUS = '\u2212', KEPT = 8;

  // ---------- small things that the labs share ----------
  function many(n, one, more) { return n + ' ' + (n === 1 ? one : more); }
  function shown(n) { return String(n).replace('-', MINUS); }
  function num(n) { // 12500 is 12,500 and -3 has a real minus sign
    var s = String(n).split('.');
    s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return shown(s.join('.'));
  }
  function pickOne(list) { return list[Math.floor(Math.random() * list.length)]; }
  function shuffled(list) {
    var b = list.slice();
    for (var i = b.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = b[i]; b[i] = b[j]; b[j] = t; }
    return b;
  }
  function sameList(a, b) { return a.length === b.length && a.every(function (x, i) { return x === b[i]; }); }
  function copy(S) { return JSON.parse(JSON.stringify(S)); }
  function plain(text) { return String(text).replace(/[`*]/g, ''); }   // as it is read out, without the marks for bold and for code
  function words(list, last) { // one, two and three
    return list.length < 2 ? list.join('') : list.slice(0, -1).join(', ') + ' ' + (last || 'and') + ' ' + list[list.length - 1];
  }
  // luck that comes out the same each time: chance(7)() gives numbers from 0 to 1, always the same ones. tools/labs/kit.py has it too
  function chance(seed) {
    var x = (seed * 7919 + 101) % 2147483647;
    return function () { x = x * 48271 % 2147483647; return x / 2147483647; };
  }
  function dress(node, styles) { // several styles at once: dress(row, 'display: flex; gap: 12px'). One by one, because the page's security policy may refuse a whole text
    styles.split(';').forEach(function (one) { var at = one.indexOf(':'); if (at > 0) node.style.setProperty(one.slice(0, at).trim(), one.slice(at + 1).trim()); });
    return node;
  }
  function right(lab, S, R, v) { // is this guess right?
    var want = lab.of(R, S);
    return typeof want === 'number' ? Math.abs(Number(v) - want) < 1e-9 : String(v) === String(want);
  }
  var KIT = { dress: dress, many: many, shown: shown, num: num, pickOne: pickOne, shuffled: shuffled, sameList: sameList, copy: copy, words: words, chance: chance, right: right, plain: plain, MINUS: MINUS };
  if (typeof module !== 'undefined' && module.exports) { module.exports = KIT; return; }

  // ---------- what a lab draws with ----------
  function helpers(box, ui) {
    var K = Object.create(KIT);
    K.button = function (cls, text, onPress, key) {
      var b = ui.el('button', cls, typeof text === 'string' ? ui.rich(text) : text);
      b.type = 'button';
      if (key) b.setAttribute('data-k', key);
      b.addEventListener('click', onPress);
      return b;
    };
    // a small group of buttons of which one is pressed
    K.choice = function (label, options, now, onPick) {
      var g = ui.el('div', 'seg');
      g.setAttribute('role', 'group');
      g.setAttribute('aria-label', label);
      ui.add(g, ui.el('span', 'seglab', label));
      options.forEach(function (o) {
        var b = K.button('lang', o[1], function () { if (b.getAttribute('aria-pressed') !== 'true') onPick(o[0]); });
        b.setAttribute('aria-pressed', o[0] === now ? 'true' : 'false');
        b.setAttribute('data-pick', String(o[0]));
        ui.add(g, b);
      });
      return g;
    };
    // the lab draws itself again after every press, so its words are also put in a place that stays: a screen reader hears them
    // there. It waits until a dial has come to rest, and says the same words only once
    K.voice = function () {
      var live = ui.el('p', 'vh'), rest = null;
      live.setAttribute('role', 'status');
      box.parentNode.insertBefore(live, box.nextSibling);
      return function (text) {
        clearTimeout(rest);
        rest = setTimeout(function () { if (live.textContent !== plain(text)) live.textContent = plain(text); }, 400);
      };
    };
    K.focusOn = function (selector) { var e = selector && box.querySelector(selector); if (e) e.focus(); };
    // a frame that slides when its content is wider than the page, and says so then
    K.frame = function (inside, label, key) {
      var f = ui.el('div', 'labframe', inside), what = f.querySelector('table') ? 'table' : 'picture';
      var all = ui.el('div', 'labslide', [f, ui.el('p', 'fcslide', 'Slide the ' + what + ' sideways to see the rest of it.')]);
      f.setAttribute('role', 'group');
      f.setAttribute('aria-label', label);
      if (key) f.setAttribute('data-slide', key);
      ui.watch(f);
      return all;
    };
    // a table of small cells, such as who stands where at each whistle.
    //   head   the words above the columns. rows: [{ name, cells: [null or { t: 'F', k: 1 }, ...] }]
    //   k      1 to 4: four shades from light to dark. 'x': thrown away. 'w': waits. 'on': a square that is filled
    var SAID = { x: ' thrown away', w: ' waits', on: ' filled' };       // for a reader who cannot see the shade
    K.grid = function (g) {
      var t = ui.el('table', 'labgrid');
      if (g.cap) ui.add(t, ui.el('caption', 'cap', ui.el('span', '', ui.rich(g.cap))));
      if (g.head) ui.add(t, ui.el('thead', '', ui.el('tr', '', g.head.map(function (h, i) { var th = ui.el('th', '', ui.rich(h)); th.scope = 'col'; if (i === g.mark) th.className = 'now'; return th; }))));
      ui.add(t, ui.el('tbody', '', g.rows.map(function (r) {
        var th = ui.el('th', '', ui.rich(r.name));
        th.scope = 'row';
        return ui.el('tr', '', [th].concat(r.cells.map(function (c) { return ui.el('td', c ? 'k-' + c.k : '', c ? [c.t, SAID[c.k] ? ui.el('span', 'vh', SAID[c.k]) : null] : ''); })));
      })));
      return K.frame(t, g.says || g.cap || 'The table', g.key || 'grid');
    };
    // bars beside each other: [{ name, v, says }]. The longest bar fills its line
    K.bars = function (list, most, cap) {
      var top = most || Math.max.apply(null, list.map(function (b) { return b.v; }).concat([1e-9]));
      var t = ui.el('table', 'labbars');
      if (cap) ui.add(t, ui.el('caption', 'cap', ui.rich(cap)));
      ui.add(t, ui.el('tbody', '', list.map(function (b) {
        var th = ui.el('th', '', ui.rich(b.name)), bar = ui.el('span', 'bar' + (b.k ? ' k-' + b.k : ''));
        th.scope = 'row';
        bar.style.width = Math.max(0, Math.min(100, 100 * b.v / top)) + '%';
        return ui.el('tr', '', [th, ui.el('td', 'barcell', bar), ui.el('td', 'barsays', ui.rich(b.says))]);
      })));
      return t;
    };
    return K;
  }

  // ---------- the controls: they stay on the page, so that a dial can be pulled while the picture changes ----------
  function control(K, ui, d, S, moved) {
    var el = ui.el, add = ui.add, now = S[d.c], box, say;
    if (d.is === 'dial') {
      var step = d.step || 1, top = Math.floor((d.max - d.min) / step + 1e-9), inp = el('input'), out = el('output'), id = 'dial-' + d.c, most = '';
      box = el('div', 'dial');
      say = function (v) { return d.says ? d.says(v) : num(v); };
      var at = function (n) { return Number((d.min + Math.max(0, Math.min(top, n)) * step).toFixed(6)); };                 // the value after n steps
      inp.type = 'range'; inp.min = d.min; inp.max = d.max; inp.step = step; inp.id = id;
      var lab = el('label', 'seglab', ui.rich(d.label));
      lab.htmlFor = id;
      for (var n = 0; n <= top; n++) if (plain(say(at(n))).length > most.length) most = plain(say(at(n)));
      out.setAttribute('data-most', most);        // the longest words keep their room, or the dial would jump while it is pulled
      out.setAttribute('aria-live', 'off');       // the slider says its value itself. Without this, a screen reader says it twice
      var show = function (v) {
        inp.value = v;
        inp.setAttribute('aria-valuetext', plain(say(v)));
        out.textContent = '';
        add(out, el('span', '', ui.rich(say(v))));
        var had = document.activeElement;         // a button that has come to its end goes dark, and the slider takes the focus
        less.disabled = v <= at(0); more.disabled = v >= at(top);
        if ((had === less && less.disabled) || (had === more && more.disabled)) inp.focus();
      };
      var go = function (v) { v = at(Math.round((v - d.min) / step)); if (v === S[d.c]) return; S[d.c] = v; show(v); moved(d.c); };
      var less = K.button('btn ghost small one', MINUS, function () { go(S[d.c] - step); }), more = K.button('btn ghost small one', '+', function () { go(S[d.c] + step); });
      less.setAttribute('aria-label', d.label + ': less');
      more.setAttribute('aria-label', d.label + ': more');
      inp.addEventListener('input', function () { go(Number(inp.value)); });
      out.htmlFor = id;
      add(box, [el('div', 'dialhead', [lab, out]), el('div', 'pull', [less, inp, more])]);
      show(now);
      box.show = function () { show(S[d.c]); };
    } else if (d.is === 'pick') {
      box = K.choice(d.label, d.options, now, function (v) { S[d.c] = v; box.show(); moved(d.c); });
      box.show = function () { [].forEach.call(box.querySelectorAll('.lang'), function (b, i) { b.setAttribute('aria-pressed', d.options[i][0] === S[d.c] ? 'true' : 'false'); }); };
    } else if (d.is === 'taps') {
      box = el('div', 'tapbox', [el('span', 'seglab', ui.rich(d.label)), el('span', 'soft keys', 'The arrow keys go from one to the next.')]);
      var row = el('div', 'taps' + (d.wide ? ' many' : '')), long = d.n > 12;   // more than twelve are one stop for the Tab key, or the way to the question would be long
      row.setAttribute('role', 'group');
      row.setAttribute('aria-label', d.label);
      if (d.wide) row.style.gridTemplateColumns = 'repeat(' + d.wide + ', minmax(0, 2.4rem))';
      var cells = [];
      var stop = function (at) { if (long) cells.forEach(function (b, i) { b.tabIndex = i === at ? 0 : -1; }); };
      row.addEventListener('keydown', function (e) {
        var by = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -(d.wide || 1), ArrowDown: d.wide || 1 }[e.key], from = cells.indexOf(document.activeElement);
        if (!by || from < 0 || e.altKey || e.ctrlKey || e.metaKey) return;
        e.preventDefault();
        if (cells[from + by]) { stop(from + by); cells[from + by].focus(); }
      });
      for (var i = 0; i < d.n; i++) (function (at) {
        var b = K.button('tap', '', function () { stop(at); S[d.c][at] = S[d.c][at] ? 0 : 1; box.show(); moved(d.c); });
        b.setAttribute('data-tap', String(at));
        b.setAttribute('aria-label', d.tell ? d.tell(at) : d.label + ' ' + (at + 1));
        cells.push(b);
        add(row, b);
      })(i);
      add(box, row);
      stop(0);
      box.show = function () { cells.forEach(function (b, at) { var on = S[d.c][at]; b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.textContent = d.mark ? d.mark(on, at) : ''; }); };
      box.show();
    } else if (d.is === 'order') {
      box = el('div', 'orderbox', el('span', 'seglab', ui.rich(d.label)));
      var list = el('ol', 'order'), drawn = '';
      add(box, list);
      var swap = function (a, b) { var v = S[d.c], t = v[a]; v[a] = v[b]; v[b] = t; moved(d.c); };
      box.show = function () { // drawn again only when it has changed. The thing that was moved keeps the focus, also at the end of its way
        var items = d.items(S), now = JSON.stringify([S[d.c], items]), had = document.activeElement, item = list.contains(had) ? had.parentNode.getAttribute('data-item') : null, way = had && had.hasAttribute('data-up') ? 'up' : 'down';
        if (now === drawn) return;
        drawn = now;
        list.textContent = '';
        S[d.c].forEach(function (place, at) {
          var up = K.button('btn ghost small one', '\u25B2', function () { swap(at, at - 1); }), down = K.button('btn ghost small one', '\u25BC', function () { swap(at, at + 1); });
          var stands = ', now in place ' + (at + 1) + ' of ' + S[d.c].length;
          up.setAttribute('data-up', String(at)); up.setAttribute('aria-label', plain(items[place]) + stands + ': one place up'); up.disabled = at === 0;
          down.setAttribute('data-down', String(at)); down.setAttribute('aria-label', plain(items[place]) + stands + ': one place down'); down.disabled = at === S[d.c].length - 1;
          var li = el('li', '', [el('span', 'what', ui.rich(items[place])), up, down]);
          li.setAttribute('data-item', String(place));
          add(list, li);
        });
        if (item !== null) { var li = list.querySelector('[data-item="' + item + '"]'), k = li.querySelector('[data-' + way + ']'); (k.disabled ? li.querySelector('button:not(:disabled)') : k).focus(); }
      };
      box.show();
    } else if (d.is === 'next') {
      var which = el('span', 'soft'), press = K.button('btn ghost small', d.label, function () { S[d.c] = S[d.c] % d.of + 1; moved(d.c); });
      which.id = 'which-' + d.c;
      press.setAttribute('aria-describedby', which.id);
      box = el('div', 'seg', [press, which]);
      box.show = function () { which.textContent = d.says ? d.says(S[d.c]) : S[d.c] + ' of ' + d.of; };
      box.show();
    } else throw new Error('a lab has no control of the kind ' + d.is);
    box.setAttribute('data-c', d.c);
    return box;
  }

  // ---------- the lab on the page ----------
  function mount(lab, box, ui) {
    var K = helpers(box, ui), el = ui.el, add = ui.add, speak = K.voice();
    var S = copy(lab.start), all = [], found = lab.goals.map(function () { return false; }), ran = false, rest = null;

    K.set = function (c, v) { S[c] = v; moved(c); };

    function open(text) { return el('div', 'how', [el('h2', '', lab.title), el('p', '', ui.rich(text))]); }
    var controls = el('div', 'ctrl'), parts = lab.controls.map(function (d) { var b = control(K, ui, d, S, moved); add(controls, b); return b; });
    var asks = el('div', 'labask'), say = el('p', 'labsay'), won = el('div', 'labwon'), stage = el('div', 'labstage'), hunt = el('ol', 'hunt'), tried = el('div', 'sofarbox');
    say.tabIndex = -1;
    add(box, [open(lab.how), controls, asks, say, won, stage,
      el('div', 'huntbox', [el('h2', '', 'Can you make it happen?'), hunt]), tried]);
    if (lab.more) add(box, el('div', 'labmore', [el('p', 'cap', 'No marks, no answer here'), el('p', '', ui.rich(lab.more))]));
    add(box, el('p', 'soft kindfoot', [ui.fresh ? [ui.link(ui.fresh, 'Fresh questions'), ' · '] : null, ui.link(ui.back, 'Back to marking my book')]));

    function question() { return lab.ask ? lab.ask(S) : null; }
    // the picture changes. What had the focus in it gets it back, a frame that was pulled keeps its place, and a picture that
    // was opened "in words" stays open
    function pulled() { return ['[data-slide], .fcpic', 'details', 'summary'].map(function (q) { return [].slice.call(stage.querySelectorAll(q)); }); }
    function put(nodes) {
      var was = document.activeElement, key = stage.contains(was) ? was.getAttribute('data-k') : null, old = pulled(), fold = old[2].indexOf(was);
      var slid = old[0].map(function (f) { return f.scrollLeft; }), open = old[1].map(function (d) { return d.open; });
      stage.textContent = '';
      add(stage, nodes);
      var now = pulled();
      now[1].forEach(function (d, i) { if (open[i]) d.open = true; });
      now[0].forEach(function (f, i) { if (slid[i]) f.scrollLeft = slid[i]; });
      var e = key ? stage.querySelector('[data-k="' + key + '"]') || say : fold >= 0 ? now[2][fold] || say : null;
      if (e) e.focus();
    }
    function tell(text, tone) {
      say.className = 'labsay' + (tone ? ' ' + tone : '');
      say.textContent = '';
      add(say, ui.rich(text));
    }
    function drawAsk() {
      var q = question(), had = asks.contains(document.activeElement);
      asks.textContent = '';
      if (!q) return;
      var asked = el('p', 'asks', ui.rich(q.q));
      asked.id = 'labq';
      add(asks, asked);
      var line = el('div', 'acts'), blind = K.button('btn link', 'Run without a guess', function () { go(null); });
      blind.setAttribute('data-blind', '1');
      if (q.options) {
        line.setAttribute('role', 'group');
        line.setAttribute('aria-labelledby', 'labq');
        q.options.forEach(function (o) {
          var b = K.button('btn ghost', o[1], function () { go(String(o[0])); });
          b.setAttribute('data-say', String(o[0]));
          add(line, b);
        });
        add(line, blind);
      } else {
        var inp = el('input', 'num'), run = K.button('btn', lab.go || 'Run it', function () {
          var v = ui.typed(inp.value), no = v === null ? 'Type a number first, or run it without a guess.' : !isFinite(v) ? 'That is not a number. Type it in digits, such as 12 or 2.5, or run it without a guess.' : '';
          if (no) { tell(no, 'notyet'); speak(no); inp.focus(); return; }
          go(v);
        });
        inp.type = 'text'; inp.inputMode = lab.minus ? 'text' : 'decimal'; inp.autocomplete = 'off'; inp.id = 'labguess';
        inp.setAttribute('aria-label', 'Your guess' + (q.unit ? ', in ' + plain(q.unit) : ''));
        inp.setAttribute('aria-describedby', 'labq');
        inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); run.click(); } });
        run.setAttribute('data-run', '1');
        add(line, [el('span', 'seglab', 'Your guess'), inp, q.unit ? el('span', 'unit', ui.rich(q.unit)) : null, run, blind]);
      }
      add(asks, line);
      if (had) { var e = asks.querySelector('input, button'); if (e) e.focus(); }
    }
    function drawHunt(fresh) {
      hunt.textContent = '';
      lab.goals.forEach(function (g, i) {
        var li = el('li', found[i] ? 'done' : '', [sign('tick', found[i] ? '\u2713' : '\u25CB'), el('span', 'vh', found[i] ? 'done: ' : 'to do: '), el('span', '', ui.rich(g.ask))]);
        if (found[i]) add(li, el('span', 'then' + (fresh.indexOf(i) >= 0 ? ' new' : ''), ui.rich(g.then)));
        li.setAttribute('data-goal', String(i));
        add(hunt, li);
      });
      // the list stands under the picture, which a phone does not show at once: so what was reached just now also stands beside the result
      won.textContent = '';
      fresh.forEach(function (i) { add(won, el('p', '', [sign('', '\u2713 '), el('strong', '', ui.rich(lab.goals[i].ask)), ' ', el('span', '', ui.rich(lab.goals[i].then))])); });
      won.hidden = !fresh.length;
    }
    function sign(cls, mark) { var e = el('span', cls, mark); e.setAttribute('aria-hidden', 'true'); return e; }   // a mark that is also said in words
    function drawTried() {
      var list = all.filter(function (t) { return t.kept; });
      tried.textContent = '';
      tried.hidden = !list.length;
      if (!list.length) return;
      var from = Math.max(0, list.length - KEPT), asked = list.some(function (t) { return t.g; });
      var t = el('table', 't tries');
      add(t, el('thead', '', el('tr', '', lab.head.concat(asked ? ['your guess'] : []).map(function (h) { var th = el('th', '', ui.rich(h)); th.scope = 'col'; return th; }))));
      add(t, el('tbody', '', list.slice(from).map(function (x) {
        return el('tr', '', lab.row(x.S, x.R).map(function (c) { return el('td', '', ui.rich(String(c))); }).concat(asked ? [el('td', x.g ? (x.g.right ? 'yes' : 'no') : '', x.g ? [ui.rich(x.g.words), sign('', x.g.right ? ' \u2713' : ' \u2717'), el('span', 'vh', x.g.right ? ' right' : ' not right')] : '')] : []));
      })));
      var clear = K.button('btn link', 'Clear the table', function () { all = []; drawTried(); say.focus(); });
      add(tried, [el('p', 'cap', from ? 'Your last ' + KEPT + ' tries' : 'What you have tried'), K.frame(t, 'What you have tried', 'tries'), el('p', '', clear)]);
    }
    function check(R) { // which goals does this try reach?
      var fresh = [];
      lab.goals.forEach(function (g, i) { if (!found[i] && g.hit(S, R, all.filter(function (t) { return t.kept || t === all[all.length - 1]; }))) { found[i] = true; fresh.push(i); } });
      drawHunt(fresh);
      return fresh;
    }
    function go(guess) {
      var R = lab.run(copy(S)), q = question(), g = null, text = '', tone = '';
      if (guess !== null) {
        var ok = right(lab, S, R, guess), named = q.options ? q.options.filter(function (o) { return String(o[0]) === guess; })[0][1] : num(guess);
        g = { v: guess, right: ok, words: named };
        tone = ok ? 'good' : 'notyet';
        text = ok ? 'Yes. ' : q.options ? 'Not this time. ' : 'You said ' + named + '. ';
      }
      ran = true;
      // the same run with the same guess once more, as after a double click: it is shown again, and the table keeps one row
      var last = all[all.length - 1], twice = last && last.kept && JSON.stringify(last.S) === JSON.stringify(S) && (last.g ? last.g.v : null) === guess;
      if (!twice) all.push({ S: copy(S), R: R, g: g, kept: true });
      var fresh = check(R);
      tell(text + lab.say(S, R, g), tone);
      speak(heard(fresh));                                       // the sentence gets the focus, so a screen reader reads it there
      put(lab.after(S, R, ui, K));
      drawTried();
      say.focus({ preventScroll: true });
      if (say.getBoundingClientRect().top < 0 || say.getBoundingClientRect().bottom > window.innerHeight) say.scrollIntoView({ block: 'nearest' });
    }
    function heard(fresh) { return fresh.length ? 'You made it happen. ' + fresh.map(function (i) { return lab.goals[i].then; }).join(' ') : ''; }
    function moved() { // a control was moved: the next run is a new one
      clearTimeout(rest);
      parts.forEach(function (b, i) { b.show(); var d = lab.controls[i]; if (d.when) b.hidden = !d.when(S); });
      drawAsk();
      if (!question()) { // a lab that shows at once what happens
        var R = lab.run(copy(S)), now = { S: copy(S), R: R, g: null };
        all = all.filter(function (t) { return t.kept; }).concat([now]);
        tell(lab.say(S, R, null), '');
        say.style.minHeight = Math.max(parseFloat(say.style.minHeight) || 0, say.offsetHeight) + 'px';   // the picture stays where it is while a dial is pulled
        speak(lab.say(S, R, null));
        put(lab.after(S, R, ui, K));
        drawHunt([]);
        rest = setTimeout(function () { // a goal counts when the dial has come to rest there, and not when it is pulled past
          var fresh = check(R);
          if (fresh.length) speak(lab.say(S, R, null) + ' ' + heard(fresh));
        }, 300);
        var keep = K.button('btn ghost small', 'Keep this one in the table', function () {
          if (now.kept) return;
          now.kept = true;
          if (all.indexOf(now) < 0) all.push(now);               // the table was cleared in the meantime
          drawTried();
          keep.textContent = 'It is in the table now';
          keep.setAttribute('aria-disabled', 'true');            // and not disabled: the keyboard would lose its place
        });
        keep.setAttribute('data-keep', '1');
        add(asks, el('div', 'acts', keep));
        return;
      }
      say.style.minHeight = '';
      drawHunt([]);
      var next = ran ? lab.again || 'You have changed something. What will happen now?' : lab.first || 'Say first what will happen. Then run it.';
      tell(next, '');
      speak(next);
      put(lab.before(S, ui, K));
    }
    drawHunt([]);
    drawTried();
    moved();
  }

  root.SSBD_LABKIT = { mount: mount, helpers: helpers, kit: KIT };
})(typeof window === 'undefined' ? globalThis : window);
