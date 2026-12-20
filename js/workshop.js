/* The Maker's Workshop: a bonus land about making things for real people.
   Three stations turn the driest parts of a project (success criteria, testing, clear instructions) into play,
   and the impact portfolio (portfolio.html) is where the learner's own projects live.
   Progress ids start with "X1." so the usual reset tools work. */
(function () {
  'use strict';
  const { Store, $, $$, h, esc, toast, celebrate, track } = window.Q;
  const done = id => Store.isDone('X1.' + id);
  const win = (id, title, big, text) => { if (Store.markDone('X1.' + id, 'Workshop: ' + title)) { big ? celebrate(big, text || '') : toast('Mission complete! ✨'); return true; } return false; };
  const gem = (id, title, text) => { if (Store.addWisdom('X1.' + id, title, text)) toast('💎 New wisdom gem: ' + title); };
  const paint = root => $$('code.snip', root).forEach(el => { if (!el.dataset.done && window.highlight) { el.dataset.done = '1'; el.innerHTML = window.highlight(el.textContent, el.dataset.lang || 'py'); } });
  const STATIONS = [
    { id: 'terrain', icon: '🏔️', title: 'The terrain lab', line: 'Grow whole worlds from one number, then prove your world-maker works.', missions: ['m1', 'm2', 'm3'] },
    { id: 'sabotage', icon: '🥷', title: 'The sabotage arena', line: 'Saboteurs are hiding in the code. Only good tests can catch them.', missions: ['r1', 'r2', 'r3'] },
    { id: 'bit', icon: '🤖', title: 'Literal Bit', line: 'Bit does exactly what you say. Exactly. That is the problem.', missions: ['l1', 'l2', 'l3'] }
  ];
  const TOTAL = 10;
  const countDone = () => STATIONS.reduce((n, s) => n + s.missions.filter(m => done(s.id + '/' + m)).length, 0) + (done('portfolio/shipped') ? 1 : 0);
  const missionList = (st, labels) => `<ol class="ws-missions">${st.missions.map((m, i) => `<li class="${done(st.id + '/' + m) ? 'on' : ''}" data-m="${m}"><span aria-hidden="true">${done(st.id + '/' + m) ? '✅' : '⬜'}</span> ${labels[i]}</li>`).join('')}</ol>`;
  const tick = (root, st) => $$('.ws-missions li', root).forEach(li => { const on = done(st.id + '/' + li.dataset.m); li.classList.toggle('on', on); $('span', li).textContent = on ? '✅' : '⬜'; });
  const frame = (st, intro) => `<div class="wrap ws"><p class="crumbs"><a href="index.html">🗺️ Map</a> › <a href="workshop.html">🛠️ Maker’s Workshop</a> › ${st.title}</p>
    <h1>${st.icon} ${st.title}</h1><div class="story ws-story"><img src="${window.Q.charImg('mira.jpg')}" data-ch="mira.jpg" alt=""><div><div class="who">In the workshop</div>${intro}</div></div><div id="ws-main"></div>
    <div class="row ws-next"><a class="btn soft" href="workshop.html">← Back to the workshop</a></div></div>`;

  /* =====================================================================
     Station 1: the terrain lab (Perlin noise, played instead of read)
     ===================================================================== */
  const fade = t => t * t * t * (t * (t * 6 - 15) + 10);
  const lerp = (t, a, b) => a + t * (b - a);
  const grad = (hash, x, y) => { const hh = hash & 3; return ((hh & 1) === 0 ? x : -x) + ((hh & 2) === 0 ? y : -y); };
  function rng(seed) { let a = (seed >>> 0) + 0x9e3779b9; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function makePerm(seed, seeded) {
    const r = seeded ? rng(seed) : Math.random, p = Array.from({ length: 256 }, (_, i) => i);
    for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); const t = p[i]; p[i] = p[j]; p[j] = t; }
    return p.concat(p);
  }
  function noise(x, y, p, o) {
    const fx = Math.floor(x), fy = Math.floor(y), xi = fx & 255, yi = fy & 255, xf = x - fx, yf = y - fy;
    let u = o.fade ? fade(xf) : xf, v = o.fade ? fade(yf) : yf;
    if (!o.blend) { u = xf < .5 ? 0 : 1; v = yf < .5 ? 0 : 1; }
    const n00 = grad(p[p[xi] + yi], xf, yf), n01 = grad(p[p[xi] + yi + 1], xf, yf - 1), n10 = grad(p[p[xi + 1] + yi], xf - 1, yf), n11 = grad(p[p[xi + 1] + yi + 1], xf - 1, yf - 1);
    return lerp(v, lerp(u, n00, n10), lerp(u, n01, n11));
  }
  function terrain(o, size) {
    const N = size || o.size, p = makePerm(o.seed, o.seeded), out = new Float32Array(N * N);
    let min = Infinity, max = -Infinity;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      let v = 0, amp = 1, f = o.zoom / N;
      for (let k = 0; k < o.layers; k++) { v += amp * noise(i * f + 11.3 * k, j * f + 7.7 * k, p, o); amp *= .5; f *= 2; }
      out[j * N + i] = v; if (v < min) min = v; if (v > max) max = v;
    }
    const span = (max - min) || 1;
    for (let k = 0; k < out.length; k++) out[k] = (out[k] - min) / span;
    return out;
  }
  const BANDS = [[-.18, [30, 77, 140], 'deep water'], [0, [66, 133, 200], 'shallows'], [.035, [240, 221, 160], 'beach'], [.2, [126, 190, 104], 'plains'], [.36, [66, 140, 82], 'forest'], [.5, [140, 130, 120], 'rock'], [9, [248, 248, 252], 'snow']];
  const bandOf = (v, sea) => { const d = v - sea; for (let k = 0; k < BANDS.length; k++) if (d < BANDS[k][0]) return k; return BANDS.length - 1; };
  function drawTerrain(canvas, t, N, sea) {
    canvas.width = N; canvas.height = N;
    const g = canvas.getContext('2d'), img = g.createImageData(N, N);
    let water = 0;
    for (let k = 0; k < t.length; k++) {
      const b = bandOf(t[k], sea), c = BANDS[b][1], shade = .86 + .28 * t[k];
      if (b < 2) water++;
      img.data[k * 4] = Math.min(255, c[0] * shade); img.data[k * 4 + 1] = Math.min(255, c[1] * shade); img.data[k * 4 + 2] = Math.min(255, c[2] * shade); img.data[k * 4 + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    return Math.round(water / t.length * 100);
  }
  const TESTS = [
    ['repro', 'Reproducible', 'The same seed must grow exactly the same world, every time.'],
    ['variety', 'Varied', 'A different seed must grow a clearly different world.'],
    ['speed', 'Efficient', 'A 256 × 256 world must appear in under 5 seconds.'],
    ['smooth', 'Smooth', 'Hills must roll gently: no sudden cliffs between neighbouring squares.'],
    ['clear', 'Clear picture', 'The map must show at least three kinds of land or water, so it actually tells you something.']
  ];
  function runTests(o) {
    const res = {};
    const a = terrain(o, 128), b = terrain(o, 128);
    let same = true; for (let k = 0; k < a.length; k++) if (a[k] !== b[k]) { same = false; break; }
    res.repro = { ok: same, note: same ? 'Grew the world twice with seed ' + o.seed + ': identical, square for square.' : 'Grew the world twice with the same settings and got two different worlds.' };
    const c = terrain(Object.assign({}, o, { seed: o.seed + 1 }), 128);
    let diff = 0; for (let k = 0; k < a.length; k++) if (Math.abs(a[k] - c[k]) > .05) diff++;
    const pd = Math.round(diff / a.length * 100);
    res.variety = { ok: pd >= 50, note: 'Seed ' + o.seed + ' and seed ' + (o.seed + 1) + ' differ on ' + pd + '% of squares (need at least 50%).' };
    const t0 = performance.now(); terrain(o, 256); const ms = Math.round(performance.now() - t0);
    res.speed = { ok: ms < 5000, note: 'A 256 × 256 world took ' + ms + ' ms (limit 5,000 ms).' };
    let jump = 0; for (let j = 0; j < 128; j++) for (let i = 1; i < 128; i++) { const d = Math.abs(a[j * 128 + i] - a[j * 128 + i - 1]); if (d > jump) jump = d; }
    res.smooth = { ok: jump < .3, note: 'Biggest step between two neighbouring squares: ' + jump.toFixed(2) + ' of the full height (limit 0.30).' };
    const counts = BANDS.map(() => 0); for (let k = 0; k < a.length; k++) counts[bandOf(a[k], o.sea)]++;
    const kinds = [counts[0] + counts[1], counts[2] + counts[3], counts[4], counts[5] + counts[6]].filter(n => n / a.length >= .05).length;
    res.clear = { ok: kinds >= 3, note: kinds + ' kinds of terrain each cover at least 5% of the map (need 3).' };
    return res;
  }
  function stationTerrain(root) {
    const st = STATIONS[0], saved = Store.getState('X1.terrain') || {};
    const o = Object.assign({ seed: 2027, size: 192, zoom: 5, layers: 3, sea: .42, fade: true, blend: true, seeded: true }, saved.o || {});
    root.innerHTML = frame(st, `<p>Mira’s cousin is building a game and wants a brand-new island every time you press Play. “Easy,” says Bit. “One number in, one whole world out.” The trick is called <b>Perlin noise</b>, invented by Ken Perlin to make computer-drawn textures look natural.</p><p>Before she writes a line of code, Mira writes down how she will <b>know</b> it works. Those are her success criteria, and in this lab you can run every one of them.</p>`);
    $('#ws-main', root).innerHTML = `
      <div class="ws-lab">
        <div class="ws-canvas"><canvas id="t-cv" aria-label="The generated terrain map" role="img"></canvas><p class="ws-read" id="t-read" aria-live="polite"></p>
          <div class="ws-legend">${[[1, 'water'], [2, 'beach'], [3, 'plains'], [4, 'forest'], [5, 'rock'], [6, 'snow']].map(([k, n]) => `<span><i style="background:rgb(${BANDS[k][1].join(',')})"></i>${n}</span>`).join('')}</div></div>
        <div class="ws-ctl">
          <label class="ws-f"><span>🌱 Seed <b id="t-seedv"></b></span><span class="row" style="margin:0"><input class="inp" id="t-seed" type="number" min="0" max="9999" inputmode="numeric" style="width:110px"><button class="btn soft small" id="t-dice">🎲 Surprise me</button></span></label>
          <label class="ws-f"><span>🔎 Zoom out <b id="t-zoomv"></b></span><input id="t-zoom" type="range" min="2" max="12" step="1"></label>
          <label class="ws-f"><span>🪶 Layers of detail <b id="t-layv"></b></span><input id="t-lay" type="range" min="1" max="4" step="1"></label>
          <label class="ws-f"><span>🌊 Sea level <b id="t-seav"></b></span><input id="t-sea" type="range" min="10" max="90" step="1"></label>
          <fieldset class="ws-sab"><legend>🧨 Break it on purpose</legend>
            <label><input type="checkbox" id="t-blend"> Smooth blending between grid points</label>
            <label><input type="checkbox" id="t-fade"> The fade curve (eases in and out of each grid square)</label>
            <label><input type="checkbox" id="t-seeded"> Use the seed to shuffle the numbers</label>
            <small>All three ticked is the working recipe. Untick one and see what the world does.</small></fieldset>
        </div>
      </div>
      <div class="ws-panel"><h2>🎯 Your missions</h2>${missionList(st, ['<b>Prove it works.</b> Run the five tests on a world you like and get five green ticks.', '<b>Call the break.</b> Predict which test will fail when one ingredient goes missing, then find out.', '<b>Island order.</b> Mira’s cousin asks for “a world that is 60% to 70% water”. Build one and check it.'])}</div>
      <div class="ws-panel" id="t-tests"><h2>✅ The five success tests</h2><p>These come straight from Mira’s plan. Each one is a promise she can <b>measure</b>, so nobody has to argue about whether the world-maker “feels good”.</p>
        <div class="ws-testrows" id="t-rows">${TESTS.map(t => `<div class="ws-test" data-t="${t[0]}"><span class="ico" aria-hidden="true">⚪</span><div><b>${t[1]}</b><p>${t[2]}</p><small></small></div></div>`).join('')}</div>
        <div class="row"><button class="btn" id="t-run">▶ Run the five tests</button></div></div>
      <div class="ws-panel"><h2>🔮 Call the break</h2><p>Detectives predict before they peek. Pick an ingredient to remove, then say which test you think will catch it.</p>
        <div class="ws-predict"><label class="ws-f"><span>Remove…</span><select class="inp" id="t-what"><option value="blend">the smooth blending</option><option value="seeded">the seed</option><option value="fade">the fade curve</option></select></label>
        <label class="ws-f"><span>…and this test will fail:</span><select class="inp" id="t-guess">${TESTS.map(t => `<option value="${t[0]}">${t[1]}</option>`).join('')}<option value="none">None of them</option></select></label></div>
        <div class="row"><button class="btn" id="t-try">Remove it and run the tests</button></div><p class="ws-fb" id="t-pfb" aria-live="polite"></p></div>
      <div class="ws-panel"><h2>🏝️ Island order</h2><p>“Make it nice” cannot be tested. “60% to 70% water” can. Slide the sea level (and anything else) until the world fits the order.</p><div class="row"><button class="btn" id="t-island">Check my world</button></div><p class="ws-fb" id="t-ifb" aria-live="polite"></p></div>
      <details class="deeper"><summary>🐍 Peek at the recipe in Python</summary><div><p>Three tiny helper functions do nearly all the work. The fade curve is the secret sauce: it makes the land flatten out gently as it reaches each grid point.</p>
<code class="snip" data-lang="py">def fade(t):
    return t * t * t * (t * (t * 6 - 15) + 10)

def lerp(t, a, b):
    return a + t * (b - a)

def grad(hash_value, x, y):
    h = hash_value & 3
    if h & 1 == 0:
        u = x
    else:
        u = -x
    if h & 2 == 0:
        v = y
    else:
        v = -y
    return u + v</code><p>For every square on the map, the recipe looks up four hidden arrows at the corners of its grid cell (that is <code>grad</code>), then blends them with <code>lerp</code>, using <code>fade</code> to decide how much of each corner to mix in.</p></div></details>`;
    const cv = $('#t-cv', root); let water = 0;
    const sync = () => {
      $('#t-seed').value = o.seed; $('#t-zoom').value = o.zoom; $('#t-lay').value = o.layers; $('#t-sea').value = Math.round(o.sea * 100);
      $('#t-blend').checked = o.blend; $('#t-fade').checked = o.fade; $('#t-seeded').checked = o.seeded;
      $('#t-zoomv').textContent = '×' + o.zoom; $('#t-layv').textContent = o.layers; $('#t-seav').textContent = Math.round(o.sea * 100) + '%'; $('#t-seedv').textContent = o.seeded ? '' : '(ignored!)';
    };
    const draw = () => { water = drawTerrain(cv, terrain(o), o.size, o.sea); $('#t-read').innerHTML = `Seed <b>${o.seed}</b> · <b>${water}%</b> water · ${100 - water}% land`; Store.setState('X1.terrain', { o }); sync(); };
    const clearTests = () => $$('.ws-test', root).forEach(r => { r.className = 'ws-test'; $('.ico', r).textContent = '⚪'; $('small', r).textContent = ''; });
    const change = () => { clearTests(); draw(); };
    $('#t-seed').oninput = e => { o.seed = Math.max(0, Math.min(9999, Math.floor(Number(e.target.value) || 0))); clearTests(); water = drawTerrain(cv, terrain(o), o.size, o.sea); $('#t-read').innerHTML = `Seed <b>${o.seed}</b> · <b>${water}%</b> water · ${100 - water}% land`; Store.setState('X1.terrain', { o }); };
    $('#t-dice').onclick = () => { o.seed = Math.floor(Math.random() * 10000); change(); };
    $('#t-zoom').oninput = e => { o.zoom = +e.target.value; change(); };
    $('#t-lay').oninput = e => { o.layers = +e.target.value; change(); };
    $('#t-sea').oninput = e => { o.sea = +e.target.value / 100; change(); };
    ['blend', 'fade', 'seeded'].forEach(k => { $('#t-' + k).onchange = e => { o[k] = e.target.checked; change(); }; });
    const show = res => { let pass = 0; TESTS.forEach(t => { const r = res[t[0]], row = $(`.ws-test[data-t="${t[0]}"]`, root); row.className = 'ws-test ' + (r.ok ? 'ok' : 'no'); $('.ico', row).textContent = r.ok ? '✅' : '❌'; $('small', row).textContent = r.note; if (r.ok) pass++; }); return pass; };
    $('#t-run').onclick = () => {
      const pass = show(runTests(o)); track('event/workshop/terrain-tests', 'Workshop: terrain tests run');
      if (pass === 5) { win('terrain/m1', 'terrain tests all pass', 'Five green ticks! ✅', 'Your world-maker keeps every promise in the plan, and you have the measurements to prove it.'); tick(root, st); }
      else toast(pass + ' of 5 pass. Read the red ones: each says exactly what it measured.');
    };
    const WHY = { blend: ['smooth', 'Without blending, every grid square snaps to one corner’s value, so the map turns into flat blocks with cliffs between them. Only the <b>Smooth</b> test measures steps between neighbours, so only it complains.'], seeded: ['repro', 'Without the seed, the shuffle uses fresh random numbers every time, so the same settings grow a different world on each run. The <b>Reproducible</b> test grows the world twice and compares, which is exactly what catches this.'], fade: ['none', 'A sneaky one: without the fade curve the hills get faint creases along the grid lines, and you can see them if you look closely, yet <b>no test fails</b>. A test only catches what it measures, and none of the five measures creases.'] };
    $('#t-try').onclick = () => {
      const what = $('#t-what').value, guess = $('#t-guess').value, o2 = Object.assign({}, o, { blend: true, fade: true, seeded: true, sea: Math.min(.6, Math.max(.3, o.sea)) }); o2[what] = false;
      Object.assign(o, o2); draw(); const res = runTests(o), pass = show(res), fb = $('#t-pfb');
      const failed = TESTS.filter(t => !res[t[0]].ok).map(t => t[1]);
      const right = guess === WHY[what][0];
      fb.className = 'ws-fb ' + (right ? 'ok' : 'no');
      fb.innerHTML = (right ? '🎯 <b>Called it!</b> ' : '🤔 <b>Not what you predicted.</b> ') + (failed.length ? 'Failed: ' + failed.join(', ') + '. ' : 'All ' + pass + ' tests still pass. ') + WHY[what][1] + ' <i>(The lab has left that ingredient out, so tick it again when you are ready.)</i>';
      if (right) { win('terrain/m2', 'predicted the failing test'); tick(root, st); } else gem('terrain/' + what, 'A test only catches what it measures', WHY[what][1].replace(/<[^>]+>/g, ''));
      track('event/workshop/terrain-predict', 'Workshop: terrain prediction');
    };
    $('#t-island').onclick = () => {
      const fb = $('#t-ifb'), ok = water >= 60 && water <= 70;
      fb.className = 'ws-fb ' + (ok ? 'ok' : 'no');
      fb.innerHTML = ok ? `🏝️ <b>Order filled:</b> ${water}% water. Because the order was a number, a two-second check settles it. No arguments, no “hmm, looks about right”.` : `This world is <b>${water}%</b> water, and the order says 60% to 70%. ${water < 60 ? 'Raise' : 'Lower'} the sea a little and check again.`;
      if (ok) { win('terrain/m3', 'island order', 'Island delivered! 🏝️', 'A measurable success sign turned “make it nice” into something you could check in seconds.'); tick(root, st); }
    };
    draw(); paint(root);
  }

  /* =====================================================================
     Station 2: the sabotage arena (tests that catch planted bugs)
     ===================================================================== */
  const ROUNDS = [
    { id: 'r1', title: 'Round 1: the grade machine', par: 3,
      spec: 'A score from 0 to 100 goes in. <b>70 or more</b> earns an A, <b>50 to 69</b> earns a B, and anything <b>below 50</b> earns a C.',
      code: 'def grade(score):\n    if score >= 70:\n        return "A"\n    if score >= 50:\n        return "B"\n    return "C"',
      input: { kind: 'int', label: 'Score', min: 0, max: 100, ph: 'e.g. 85' }, expect: { kind: 'choice', label: 'Should give', options: ['A', 'B', 'C'] },
      ref: s => s >= 70 ? 'A' : s >= 50 ? 'B' : 'C', call: v => `grade(${v})`,
      mutants: [
        ['wrote <code>score &gt; 70</code>, so a score of exactly 70 slips down to a B', s => s > 70 ? 'A' : s >= 50 ? 'B' : 'C'],
        ['wrote <code>score &gt; 50</code>, so a score of exactly 50 drops to a C', s => s >= 70 ? 'A' : s > 50 ? 'B' : 'C'],
        ['moved the A line up to 75', s => s >= 75 ? 'A' : s >= 50 ? 'B' : 'C'],
        ['deleted the C: everyone below 50 quietly gets a B', s => s >= 70 ? 'A' : 'B'],
        ['hands an A to everyone who passes (50 or more)', s => s >= 50 ? 'A' : 'C']
      ],
      moral: 'Bugs love the edges. Tests at <b>70, 50 and 49</b> sit right on the boundaries, and three of them catch all five saboteurs. A hundred tests at comfy values like 85 would catch almost none.' },
    { id: 'r2', title: 'Round 2: the biggest number', par: 3,
      spec: 'A list of whole numbers goes in (at least one). The <b>largest</b> number in the list comes out.',
      code: 'def biggest(numbers):\n    best = numbers[0]\n    for n in numbers:\n        if n > best:\n            best = n\n    return best',
      input: { kind: 'list', label: 'List', ph: 'e.g. 3, 9, 2' }, expect: { kind: 'int', label: 'Should give', ph: 'e.g. 9' },
      ref: a => Math.max.apply(null, a), call: v => `biggest([${v.join(', ')}])`,
      mutants: [
        ['started with <code>best = 0</code>, which is wrong whenever every number is negative', a => a.reduce((b, n) => n > b ? n : b, 0)],
        ['never looks at the last item in the list', a => a.length === 1 ? a[0] : Math.max.apply(null, a.slice(0, -1))],
        ['never looks at the first item in the list', a => { if (a.length < 2) throw new Error('crash'); return Math.max.apply(null, a.slice(1)); }],
        ['flipped <code>&gt;</code> to <code>&lt;</code>, so it returns the smallest', a => Math.min.apply(null, a)],
        ['stops at the first number that beats the first item', a => { for (const n of a) if (n > a[0]) return n; return a[0]; }]
      ],
      moral: 'Where the answer <b>sits</b> matters: put the biggest number first in one test and last in another, and try a list of all negatives. Position and sign are edges too.' },
    { id: 'r3', title: 'Round 3: the leap year judge', par: 3,
      spec: 'A year goes in. It is a leap year if it <b>divides by 4</b>, except that century years (1800, 1900, 2000…) are leap years only if they <b>divide by 400</b>.',
      code: 'def is_leap(year):\n    if year % 400 == 0:\n        return True\n    if year % 100 == 0:\n        return False\n    return year % 4 == 0',
      input: { kind: 'int', label: 'Year', min: 1, max: 9999, ph: 'e.g. 2024' }, expect: { kind: 'choice', label: 'Should be', options: ['Leap year', 'Not a leap year'] },
      ref: y => (y % 400 === 0 || (y % 4 === 0 && y % 100 !== 0)) ? 'Leap year' : 'Not a leap year', call: v => `is_leap(${v})`,
      mutants: [
        ['only checks “divides by 4”, so 1900 wrongly counts as a leap year', y => y % 4 === 0 ? 'Leap year' : 'Not a leap year'],
        ['forgot the 400 rule, so the year 2000 loses its leap day', y => (y % 4 === 0 && y % 100 !== 0) ? 'Leap year' : 'Not a leap year'],
        ['checks for even years instead of “divides by 4”', y => (y % 400 === 0 || (y % 2 === 0 && y % 100 !== 0)) ? 'Leap year' : 'Not a leap year'],
        ['typed 200 instead of 400, so 1800 and 2200 sneak through', y => (y % 200 === 0 || (y % 4 === 0 && y % 100 !== 0)) ? 'Leap year' : 'Not a leap year']
      ],
      moral: 'Every rule in the spec deserves a test that would <b>fail if that rule were missing</b>. The last saboteur survives the famous 1900 test, which is why one well-known example is never enough.' }
  ];
  function stationSabotage(root) {
    const st = STATIONS[1];
    root.innerHTML = frame(st, `<p>Overnight, someone crept into the workshop and swapped Mira’s programs for <b>sabotaged copies</b>. Each copy has one tiny change, and each one still runs without crashing.</p><p>“You cannot catch them by staring,” says Bit. “You catch them with <b>tests</b>: pick an input, say what the right answer should be, and see which copies give themselves away.” A test that no saboteur fails is a test that proves nothing.</p>`);
    const main = $('#ws-main', root);
    main.innerHTML = `<div class="ws-panel"><h2>🎯 Your missions</h2>${missionList(st, ROUNDS.map(r => `<b>${r.title}.</b> Catch every saboteur with at most 6 tests.`))}</div><div class="ws-tabs" role="tablist" aria-label="Rounds"></div><div id="s-round"></div>`;
    const tabs = $('.ws-tabs', main); let cur = Math.max(0, ROUNDS.findIndex(r => !done('sabotage/' + r.id))); if (cur < 0) cur = 0;
    const openRound = i => {
      cur = i; const R = ROUNDS[i], key = 'X1.sabotage/' + R.id, state = Store.getState(key) || { tests: [] };
      $$('button', tabs).forEach((b, k) => { b.setAttribute('aria-selected', String(k === i)); b.classList.toggle('told', done('sabotage/' + ROUNDS[k].id)); });
      const box = $('#s-round', main);
      box.innerHTML = `<div class="ws-panel"><h2>${R.title}</h2><div class="ws-two"><div><h3>📜 What it must do</h3><p>${R.spec}</p></div><div><h3>✍️ Mira’s original</h3><code class="snip" data-lang="py">${esc(R.code)}</code></div></div></div>
        <div class="ws-panel"><h3>🧪 My tests <small id="s-count"></small></h3><p class="pfe-hint">Each test is an input plus the answer the <b>spec</b> says is right. Work the answer out yourself: that is the whole point.</p>
          <div class="ws-addtest"><label class="ws-f"><span>${R.input.label}</span><input class="inp" id="s-in" ${R.input.kind === 'int' ? `type="number" inputmode="numeric" min="${R.input.min}" max="${R.input.max}"` : 'type="text"'} placeholder="${R.input.ph}"></label>
          <label class="ws-f"><span>${R.expect.label}</span>${R.expect.kind === 'choice' ? `<select class="inp" id="s-ex"><option value="">Choose…</option>${R.expect.options.map(x => `<option>${x}</option>`).join('')}</select>` : `<input class="inp" id="s-ex" type="number" inputmode="numeric" placeholder="${R.expect.ph}">`}</label>
          <button class="btn" id="s-add">＋ Add test</button></div>
          <div id="s-tests"></div><div class="row"><button class="btn" id="s-run">▶ Run my tests on every copy</button><button class="btn soft small" id="s-clear">Clear my tests</button></div><p class="ws-fb" id="s-fb" aria-live="polite"></p></div>
        <div class="ws-panel"><h3>🥷 The line-up</h3><div class="ws-lineup" id="s-line"></div></div>`;
      paint(box);
      const fmt = v => Array.isArray(v) ? '[' + v.join(', ') + ']' : String(v);
      const drawTests = res => {
        $('#s-count').textContent = `(${state.tests.length} of 6 used)`;
        const t = $('#s-tests');
        t.innerHTML = state.tests.length ? '' : '<p class="pfe-hint">No tests yet. Start with an ordinary value, then go hunting at the edges.</p>';
        state.tests.forEach((ts, k) => {
          const r = res && res.tests[k];
          const row = h('div', { class: 'ws-trow' + (r ? (r.bad ? ' no' : r.caught.length ? ' ok' : ' meh') : '') });
          row.innerHTML = `<code>${esc(R.call(ts.in))}</code><span>should give <b>${esc(String(ts.ex))}</b></span><small>${r ? (r.bad ? `⚠️ Mira’s original gives <b>${esc(String(r.real))}</b>. Check the spec again: this test has the wrong answer, so it was left out.` : r.caught.length ? `Caught ${r.caught.length} saboteur${r.caught.length > 1 ? 's' : ''} 🚨` : 'Every copy got this right, so it caught nobody.') : ''}</small>`;
          row.append(h('button', { class: 'pfe-x', 'aria-label': 'Remove this test', onclick: () => { state.tests.splice(k, 1); Store.setState(key, state); drawTests(); drawLine(); } }, '✕'));
          t.append(row);
        });
      };
      const drawLine = res => {
        $('#s-line').innerHTML = R.mutants.map((m, k) => { const c = res && res.caughtBy[k]; return `<div class="ws-mut ${c != null ? 'caught' : ''}"><span class="ico" aria-hidden="true">${c != null ? '🚨' : '🥷'}</span><div><b>Saboteur ${k + 1}</b><p>${c != null ? 'Caught by test ' + (c + 1) + ': it ' + m[0] + '.' : res ? 'Still hiding. None of your tests made this copy slip up.' : 'Hiding in plain sight…'}</p></div></div>`; }).join('');
      };
      const parse = () => {
        const raw = $('#s-in').value.trim(), exRaw = $('#s-ex').value;
        let v;
        if (R.input.kind === 'int') { if (!/^-?\d+$/.test(raw)) return toast('Type a whole number for the ' + R.input.label.toLowerCase() + '.'), null; v = parseInt(raw, 10); if (v < R.input.min || v > R.input.max) return toast(`The ${R.input.label.toLowerCase()} must be from ${R.input.min} to ${R.input.max}.`), null; }
        else { const parts = raw.split(/[\s,]+/).filter(Boolean); if (!parts.length || parts.length > 8 || !parts.every(x => /^-?\d{1,6}$/.test(x))) return toast('Type 1 to 8 whole numbers, separated by commas.'), null; v = parts.map(Number); }
        if (exRaw === '' || (R.expect.kind === 'int' && !/^-?\d+$/.test(exRaw.trim()))) return toast('Say what the right answer should be.'), null;
        return { in: v, ex: R.expect.kind === 'int' ? parseInt(exRaw, 10) : exRaw };
      };
      $('#s-add').onclick = () => {
        if (state.tests.length >= 6) return toast('Six tests is the limit. Remove a weak one to make room.');
        const ts = parse(); if (!ts) return;
        if (state.tests.some(x => fmt(x.in) === fmt(ts.in))) return toast('You already have a test with that input.');
        state.tests.push(ts); Store.setState(key, state); $('#s-in').value = ''; $('#s-ex').value = ''; drawTests(); drawLine(); $('#s-in').focus();
      };
      $('#s-in').onkeydown = $('#s-ex').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); $('#s-add').click(); } };
      $('#s-clear').onclick = () => { state.tests = []; Store.setState(key, state); drawTests(); drawLine(); $('#s-fb').textContent = ''; $('#s-fb').className = 'ws-fb'; };
      $('#s-run').onclick = () => {
        if (!state.tests.length) return toast('Add at least one test first.');
        const res = { tests: [], caughtBy: R.mutants.map(() => null) };
        state.tests.forEach((ts, k) => {
          const real = R.ref(ts.in), r = { bad: String(real) !== String(ts.ex), real, caught: [] };
          if (!r.bad) R.mutants.forEach((m, j) => { let out; try { out = m[1](ts.in); } catch (e) { out = '💥 crash'; } if (String(out) !== String(ts.ex)) { r.caught.push(j); if (res.caughtBy[j] == null) res.caughtBy[j] = k; } });
          res.tests.push(r);
        });
        drawTests(res); drawLine(res);
        const n = res.caughtBy.filter(x => x != null).length, bad = res.tests.filter(t => t.bad).length, valid = state.tests.length - bad, fb = $('#s-fb');
        if (bad) gem('sabotage/wrongtest', 'A wrong test is worse than no test', 'If the expected answer in a test is wrong, the test blames good code and trusts bad code. Work the answer out from the spec, not from what the program prints.');
        if (n === R.mutants.length) {
          fb.className = 'ws-fb ok';
          fb.innerHTML = `🚨 <b>All ${n} saboteurs caught</b> with ${valid} test${valid > 1 ? 's' : ''}${valid <= R.par ? '. That is sharp-shooter level: nobody does it with fewer ⭐' : `. Sharp-shooters manage it with ${R.par}. Fancy a rematch?`} ${R.moral}`;
          win('sabotage/' + R.id, R.title, i === ROUNDS.length - 1 ? 'Arena cleared! 🥷🚨' : 'Every saboteur caught! 🚨', 'Your tests earned their keep: each one can tell good code from bad.'); tick(root, st); $$('button', tabs).forEach((b, k) => b.classList.toggle('told', done('sabotage/' + ROUNDS[k].id)));
        } else {
          fb.className = 'ws-fb no';
          fb.innerHTML = `${n} of ${R.mutants.length} caught, so ${R.mutants.length - n} sabotaged cop${R.mutants.length - n > 1 ? 'ies' : 'y'} would have shipped. Passing tests feel great, but a test only earns its place when some wrong program would <b>fail</b> it. Where in the spec does the answer change? Aim there.`;
          gem('sabotage/' + R.id, 'Passing tests can still miss bugs', 'A sabotaged program passed my tests. Tests at the edges of the rules, where the answer changes, catch far more than tests at comfortable values.');
        }
        track('event/workshop/sabotage-run', 'Workshop: sabotage tests run');
      };
      drawTests(); drawLine();
    };
    ROUNDS.forEach((r, i) => tabs.append(h('button', { type: 'button', role: 'tab', onclick: () => openRound(i) }, r.title.replace(': the ', ' · '))));
    openRound(cur);
  }

  /* =====================================================================
     Station 3: Literal Bit (instructions followed with zero common sense)
     ===================================================================== */
  const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]], ARROW = ['▲', '▶', '▼', '◀'];
  const LEVELS = [
    { id: 'l1', title: 'Level 1: fetch the atlas', max: 8, goal: 'Bit must pick up the atlas 📕 and put it down on Mira’s desk 🎯.',
      rooms: [{ name: 'The workshop', map: ['#######', '#S..*.#', '#.....#', '#....G#', '#######'], dir: 1 }],
      moral: 'You had to say <b>every</b> step, in order, with exact numbers. A person would have just “got the book”. A computer needs the whole recipe.' },
    { id: 'l2', title: 'Level 2: the closed door', max: 9, goal: 'The desk is in the next room, and the door 🚪 is closed. Bit will not open it unless you say so.',
      rooms: [{ name: 'Two rooms', map: ['#########', '#...#..G#', '#S*.D...#', '#...#...#', '#########'], dir: 1 }],
      moral: 'A missing step that is obvious to you (open the door!) is invisible to whoever follows your instructions. Good plans write down the “obvious” parts too.' },
    { id: 'l3', title: 'Level 3: one plan, three rooms', max: 5, goal: 'The same instructions must work in three corridors of different lengths. Counting squares will not save you this time.',
      rooms: [{ name: 'Short corridor', map: ['#######', '#S*..G#', '#######'], dir: 1 }, { name: 'Medium corridor', map: ['#########', '#S*....G#', '#########'], dir: 1 }, { name: 'Long corridor', map: ['###########', '#S*......G#', '###########'], dir: 1 }],
      moral: 'Instructions that only work in one room are a <b>script</b>. Instructions that work in every room are an <b>algorithm</b>. “Until something blocks you” is what made yours general.' }
  ];
  const CMDS = { fwd: ['⬆️', 'Move forward'], left: ['↩️', 'Turn left'], right: ['↪️', 'Turn right'], grab: ['🤏', 'Pick up'], drop: ['📥', 'Put down'], open: ['🚪', 'Open the door'] };
  const say = (c) => c.cmd === 'fwd' ? (c.n === 'wall' ? 'Move forward until something blocks you.' : `Move forward ${c.n} square${c.n > 1 ? 's' : ''}.`) : ({ left: 'Turn left.', right: 'Turn right.', grab: 'Pick up what is on your square.', drop: 'Put down what you are holding.', open: 'Open the door in front of you.' })[c.cmd];
  function loadRoom(room) {
    const w = { W: room.map[0].length, H: room.map.length, cells: room.map.map(r => r.split('')), dir: room.dir, hold: false, item: null, goal: null, x: 0, y: 0, door: null };
    w.cells.forEach((row, y) => row.forEach((c, x) => { if (c === 'S') { w.x = x; w.y = y; row[x] = '.'; } if (c === '*') { w.item = [x, y]; row[x] = '.'; } if (c === 'G') { w.goal = [x, y]; row[x] = '.'; } if (c === 'D') w.door = [x, y]; }));
    return w;
  }
  // runs a program; returns the list of frames to animate and the verdict
  function simulate(room, prog) {
    const w = loadRoom(room), frames = [], snap = (msg, bad, line) => frames.push({ x: w.x, y: w.y, dir: w.dir, hold: w.hold, item: w.item && w.item.slice(), door: w.door && w.cells[w.door[1]][w.door[0]] === 'D', msg, bad, line });
    snap('Ready. I will do exactly what the list says.', false, -1);
    let fail = null;
    const blocked = () => { const nx = w.x + DIRS[w.dir][0], ny = w.y + DIRS[w.dir][1], c = (w.cells[ny] || [])[nx]; return c === '#' ? 'wall' : c === 'D' ? 'door' : c == null ? 'wall' : null; };
    for (let i = 0; i < prog.length && !fail; i++) {
      const c = prog[i];
      if (c.cmd === 'fwd') {
        if (c.n === 'wall') { let moved = 0; while (!blocked() && moved < 40) { w.x += DIRS[w.dir][0]; w.y += DIRS[w.dir][1]; moved++; snap(moved === 1 ? 'Moving until something blocks me.' : '', false, i); } if (!moved) snap('Something is already in my way, so I moved zero squares. As instructed.', false, i); }
        else for (let k = 0; k < c.n && !fail; k++) { const b = blocked(); if (b) { fail = b === 'door' ? 'bonk-door' : 'bonk'; snap(b === 'door' ? 'BONK. The door is closed. You said forward, so I walked into it.' : 'BONK. There is a wall here. You said forward, so I am now hugging the wall.', true, i); } else { w.x += DIRS[w.dir][0]; w.y += DIRS[w.dir][1]; snap('', false, i); } }
      } else if (c.cmd === 'left' || c.cmd === 'right') { w.dir = (w.dir + (c.cmd === 'left' ? 3 : 1)) % 4; snap('', false, i); }
      else if (c.cmd === 'grab') {
        if (w.hold) snap('My hands are already full. I picked up nothing new.', false, i);
        else if (w.item && w.item[0] === w.x && w.item[1] === w.y) { w.hold = true; w.item = null; snap('Got it.', false, i); }
        else { fail = 'air'; snap('I picked up… thin air. There is nothing on my square. You did not say to walk to the atlas first.', true, i); }
      } else if (c.cmd === 'drop') {
        if (!w.hold) { fail = 'nodrop'; snap('I am not holding anything, so I put down nothing. Very carefully.', true, i); }
        else { w.hold = false; w.item = [w.x, w.y]; snap(w.goal[0] === w.x && w.goal[1] === w.y ? 'Placed on the desk.' : 'I put it down right here on the floor. You did not say where.', false, i); }
      } else if (c.cmd === 'open') {
        if (blocked() === 'door') { w.cells[w.door[1]][w.door[0]] = '.'; snap('Door opened.', false, i); }
        else snap('There is no closed door in front of me. I opened nothing, with great enthusiasm.', false, i);
      }
    }
    const ok = !fail && !w.hold && w.item && w.item[0] === w.goal[0] && w.item[1] === w.goal[1];
    if (!fail && !ok) { fail = w.hold ? 'holding' : w.item && (w.item[0] !== loadRoom(room).item[0] || w.item[1] !== loadRoom(room).item[1]) ? 'floor' : 'short'; snap(w.hold ? 'The list is finished and I am still holding the atlas. Nobody told me to put it down.' : fail === 'floor' ? 'The list is finished. The atlas is on the floor, not on the desk.' : 'The list is finished. The atlas has not reached the desk.', true, prog.length - 1); }
    else if (ok) snap('Done. The atlas is on the desk. 🎉', false, prog.length - 1);
    return { frames, ok, fail, world: w };
  }
  const FAILGEM = { bonk: ['Computers do not look ahead', 'Bit walked into a wall because I told him to go forward too far. An instruction is followed exactly, even when it is obviously silly.'], 'bonk-door': ['The “obvious” step still has to be written', 'I never said to open the door, so Bit walked into it. Steps that feel too obvious to mention are the ones that get missed.'], air: ['Check where you are before you act', 'Bit grabbed thin air because he was not on the right square yet. Each step assumes the steps before it left things in the right state.'], nodrop: ['You cannot put down what you never picked up', 'Bit tried to put down the atlas before he had it. Order matters: the same steps in a different order give a different result.'], holding: ['Finished is not the same as done', 'My list ended with Bit still holding the atlas. The last step is part of the job too.'], floor: ['“Put it down” needs a where', 'Bit dropped the atlas on the floor because my instruction did not get him to the desk first.'], short: ['Finished is not the same as done', 'My list ran out before the job was done. Running without errors does not mean the goal was reached.'] };
  function stationBit(root) {
    const st = STATIONS[2];
    root.innerHTML = frame(st, `<p>Mira asks Bit to fetch the atlas. Bit rolls forward one square and stops. “You said <i>fetch</i>,” he beeps. “I do not know <i>fetch</i>. I know forward, turn, pick up, put down and open.”</p><p>Every plan you write for a project gets read by someone, or something, that cannot see inside your head. Here you write instructions for the most literal reader there is, and find out how much you were leaving out.</p>`);
    const main = $('#ws-main', root);
    main.innerHTML = `<div class="ws-panel"><h2>🎯 Your missions</h2>${missionList(st, LEVELS.map(l => `<b>${l.title}.</b> ${l.goal}`))}</div><div class="ws-tabs" role="tablist" aria-label="Levels"></div><div id="b-level"></div>`;
    const tabs = $('.ws-tabs', main); let timer = null;
    const openLevel = i => {
      clearInterval(timer);
      const L = LEVELS[i], key = 'X1.bit/' + L.id, prog = ((Store.getState(key) || {}).prog || []).filter(c => CMDS[c.cmd]);
      $$('button', tabs).forEach((b, k) => { b.setAttribute('aria-selected', String(k === i)); b.classList.toggle('told', done('bit/' + LEVELS[k].id)); });
      const box = $('#b-level', main);
      box.innerHTML = `<div class="ws-panel"><h2>${L.title}</h2><p>${L.goal} You may use at most <b>${L.max} instructions</b>.</p>
        <div class="ws-bit"><div><div class="ws-rooms" id="b-rooms"></div><p class="ws-speech" id="b-say" aria-live="polite"><span aria-hidden="true">🤖</span> <span>Waiting for instructions.</span></p></div>
        <div><h3>📋 Instructions for Bit <small id="b-count"></small></h3><ol class="ws-prog" id="b-prog"></ol>
          <div class="ws-pal" role="group" aria-label="Add an instruction">${Object.entries(CMDS).map(([k, v]) => `<button class="chip" data-c="${k}">${v[0]} ${v[1]}</button>`).join('')}</div>
          <div class="row"><button class="btn" id="b-run">▶ Run it</button><button class="btn soft small" id="b-reset">Clear the list</button></div></div></div>
        <p class="ws-fb" id="b-fb" aria-live="polite"></p></div>`;
      const roomsEl = $('#b-rooms', box);
      const drawRoom = (el, room, f) => {
        const w = loadRoom(room), s = f || { x: w.x, y: w.y, dir: w.dir, hold: false, item: w.item, door: !!w.door };
        el.style.gridTemplateColumns = `repeat(${w.W}, 1fr)`; el.innerHTML = '';
        for (let y = 0; y < w.H; y++) for (let x = 0; x < w.W; x++) {
          const c = w.cells[y][x], isGoal = w.goal[0] === x && w.goal[1] === y, hasItem = s.item && s.item[0] === x && s.item[1] === y, isBit = s.x === x && s.y === y;
          const cell = h('div', { class: 'c' + (c === '#' ? ' wall' : '') + (c === 'D' ? (s.door ? ' door' : ' door open') : '') + (isGoal ? ' goal' : '') });
          cell.innerHTML = (c === 'D' ? '<span class="d">🚪</span>' : '') + (isGoal && !hasItem ? '<span class="g">🎯</span>' : '') + (hasItem ? '<span class="it">📕</span>' : '') + (isBit ? `<span class="bot${f && f.bad ? ' bad' : ''}">🤖<i>${ARROW[s.dir]}</i>${s.hold ? '<b>📕</b>' : ''}</span>` : '');
          el.append(cell);
        }
      };
      const grids = L.rooms.map(room => { const wrapEl = h('div', { class: 'ws-room' }, h('small', {}, room.name + ' '), h('div', { class: 'ws-grid', role: 'img', 'aria-label': room.name + ': a grid with Bit, the atlas and the desk' })); roomsEl.append(wrapEl); drawRoom($('.ws-grid', wrapEl), room); return wrapEl; });
      const persist = () => Store.setState(key, { prog });
      const drawProg = hl => {
        $('#b-count').textContent = `(${prog.length} of ${L.max})`;
        const ol = $('#b-prog'); ol.innerHTML = prog.length ? '' : '<li class="empty">Tap an instruction below to add it to the list.</li>';
        prog.forEach((c, k) => {
          const li = h('li', { class: k === hl ? 'hl' : '' }, h('span', { class: 'lbl' }, CMDS[c.cmd][0] + ' ' + CMDS[c.cmd][1]));
          if (c.cmd === 'fwd') { const sel = h('select', { class: 'inp', 'aria-label': 'How far' }); [1, 2, 3, 4, 5, 6].forEach(n => sel.append(h('option', { value: n }, n + (n > 1 ? ' squares' : ' square')))); sel.append(h('option', { value: 'wall' }, 'until something blocks you')); sel.value = String(c.n); sel.onchange = () => { c.n = sel.value === 'wall' ? 'wall' : +sel.value; persist(); }; li.append(sel); }
          li.append(h('span', { class: 'sp' }), h('button', { class: 'pfe-x', 'aria-label': 'Move up', disabled: k === 0, onclick: () => { prog.splice(k - 1, 0, prog.splice(k, 1)[0]); persist(); drawProg(); } }, '↑'), h('button', { class: 'pfe-x', 'aria-label': 'Remove', onclick: () => { prog.splice(k, 1); persist(); drawProg(); } }, '✕'));
          ol.append(li);
        });
      };
      $$('.ws-pal button', box).forEach(b => { b.onclick = () => { if (prog.length >= L.max) return toast(`Only ${L.max} instructions fit on Bit’s list. Can one instruction do more work?`); prog.push(b.dataset.c === 'fwd' ? { cmd: 'fwd', n: 1 } : { cmd: b.dataset.c }); persist(); drawProg(); }; });
      $('#b-reset').onclick = () => { clearInterval(timer); prog.length = 0; persist(); drawProg(); grids.forEach((g, r) => { drawRoom($('.ws-grid', g), L.rooms[r]); $('small', g).textContent = L.rooms[r].name + ' '; }); $('#b-fb').textContent = ''; $('#b-fb').className = 'ws-fb'; };
      $('#b-run').onclick = () => {
        if (!prog.length) return toast('Bit needs at least one instruction.');
        clearInterval(timer);
        const runs = L.rooms.map(room => simulate(room, prog)), fb = $('#b-fb'), sayEl = $('#b-say span:last-child');
        fb.textContent = ''; fb.className = 'ws-fb';
        grids.forEach((g, r) => { $('small', g).textContent = L.rooms[r].name + ' '; });
        const quick = matchMedia('(prefers-reduced-motion: reduce)').matches;
        let r = 0, f = 0;
        const finish = () => {
          clearInterval(timer); drawProg();
          const allOk = runs.every(x => x.ok), firstBad = runs.find(x => !x.ok);
          if (allOk) {
            fb.className = 'ws-fb ok';
            fb.innerHTML = `🎉 <b>It works${L.rooms.length > 1 ? ' in all three rooms' : ''}!</b> ${L.moral}<br><b>Your algorithm, the way a plan would write it:</b><ol class="ws-algo">${prog.map(c => `<li>${say(c)}</li>`).join('')}</ol>`;
            win('bit/' + L.id, L.title, i === LEVELS.length - 1 ? 'Bit salutes you! 🤖' : 'Bit got it! 🤖', 'Your instructions left nothing to guess.'); tick(root, st); $$('button', tabs).forEach((b, k) => b.classList.toggle('told', done('bit/' + LEVELS[k].id)));
          } else {
            const g = FAILGEM[firstBad.fail] || FAILGEM.short;
            fb.className = 'ws-fb no';
            fb.innerHTML = `${L.rooms.length > 1 ? `It worked in ${runs.filter(x => x.ok).length} of ${L.rooms.length} rooms. ` : ''}<b>${g[0]}.</b> ${g[1]} Change the list and run it again: every failed run is a clue.`;
            gem('bit/' + firstBad.fail, g[0], g[1]);
          }
          track('event/workshop/bit-run', 'Workshop: Literal Bit run');
        };
        const step = () => {
          const run = runs[r], fr = run.frames[f];
          drawRoom($('.ws-grid', grids[r]), L.rooms[r], fr); if (fr.msg) sayEl.textContent = fr.msg; drawProg(fr.line);
          f++;
          if (f >= run.frames.length) { $('small', grids[r]).textContent = L.rooms[r].name + (run.ok ? ' ✅' : ' ❌'); r++; f = 0; if (r >= runs.length) finish(); }
        };
        if (quick) { while (r < runs.length) step(); } else { step(); timer = setInterval(step, 380); }
      };
      drawProg();
    };
    LEVELS.forEach((l, i) => tabs.append(h('button', { type: 'button', role: 'tab', onclick: () => openLevel(i) }, l.title.replace(': ', ' · '))));
    let cur = LEVELS.findIndex(l => !done('bit/' + l.id)); openLevel(cur < 0 ? 0 : cur);
    window.addEventListener('hashchange', () => clearInterval(timer), { once: true });
  }

  /* =====================================================================
     The hub
     ===================================================================== */
  function hub(root) {
    const n = countDone();
    root.innerHTML = `<div class="wrap ws">
      <section class="ws-hero"><div><p class="crumbs"><a href="index.html">🗺️ Map</a> › Maker’s Workshop</p><h1>🛠️ The Maker’s Workshop</h1>
        <p class="lead">The eight lands teach you how computers think. The workshop is where you use that to <b>make something for somebody</b>. No report to write, no examiner to impress: just a real person, a real problem, and you.</p>
        <div class="ws-prog-bar" role="img" aria-label="${n} of ${TOTAL} workshop missions done"><i style="width:${n / TOTAL * 100}%"></i></div><p class="ws-progtxt"><b>${n}</b> of ${TOTAL} missions done</p></div>
        <img src="${window.Q.charImg('workshop.jpg')}" data-ch="workshop.jpg" alt="Mira holds up a small glowing globe in a sunny workshop full of tools and sketches, while Bit hovers beside her with a tiny laptop"></section>
      <h2>Warm up at three stations</h2><p>Every good project needs three habits: say how you will know it worked, test it like a detective, and explain it so clearly that anyone could rebuild it. Each station turns one habit into a game.</p>
      <div class="ws-cards">${STATIONS.map(s => { const d = s.missions.filter(m => done(s.id + '/' + m)).length; return `<a class="ws-card" href="#${s.id}"><span class="ico" aria-hidden="true">${s.icon}</span><h3>${s.title}</h3><p>${s.line}</p><span class="ws-dots" aria-label="${d} of 3 missions done">${s.missions.map((m, i) => `<i class="${i < d ? 'on' : ''}"></i>`).join('')}<b>${d} of 3</b></span></a>`; }).join('')}</div>
      <section class="ws-port"><div><h2>🌍 Then build your impact portfolio</h2><p>Find one person whose day you could make a little easier. Build them something, measure the difference, and tell the story on a page you can share with family, teachers, universities or the whole world.</p>
        <div class="row"><a class="btn" href="portfolio.html">Open my impact portfolio</a><a class="btn soft" href="portfolio.html#show">See my showcase</a></div><p class="ws-progtxt">${done('portfolio/shipped') ? '✅ You have shipped a project to a real person.' : '⬜ Mission: ship your first project to a real person.'}</p></div>
        <div class="ws-steps">${[['🔍', 'Spot', 'someone to help'], ['🧩', 'Plan', 'in small pieces'], ['✏️', 'Design', 'so others could rebuild it'], ['🔨', 'Build', 'and test like a saboteur'], ['🌍', 'Impact', 'measured honestly']].map(s => `<div><span aria-hidden="true">${s[0]}</span><b>${s[1]}</b><small>${s[2]}</small></div>`).join('')}</div></section>
      <div class="row" style="margin:26px 0 10px"><button class="btn soft small" id="ws-reset">↺ Reset the workshop stations</button></div>
      <p class="pfe-hint">Resetting clears the station missions only. Your portfolio is never touched by a reset.</p></div>`;
    $('#ws-reset').onclick = () => { if (confirm('Reset all Maker’s Workshop missions? Your impact portfolio is not affected.')) { Store.resetPrefix('X1.'); hub(root); toast('Workshop reset'); } };
  }
  function route() {
    const root = $('#app'), id = location.hash.slice(1);
    if (id === 'terrain') stationTerrain(root); else if (id === 'sabotage') stationSabotage(root); else if (id === 'bit') stationBit(root); else hub(root);
    window.scrollTo(0, 0);
  }
  window.Workshop = { init() { route(); window.addEventListener('hashchange', route); }, STATIONS, TOTAL, countDone, _sim: simulate, _levels: LEVELS, _rounds: ROUNDS, _tests: runTests };
})();
