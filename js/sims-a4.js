/* Simulators for A4 Machine learning */
(function () {
  'use strict';
  const { h, $, $$, esc, toast, shuffle } = window.Q;
  const R = window.W.register;
  const btn = (label, fn, cls) => h('button', { class: 'btn small ' + (cls || 'soft'), onclick: fn }, label);
  const COL = ['#FF6B6B', '#3A9BFF', '#22C55E', '#F59E0B', '#9B5DE5', '#EC4899'];
  function canvas(w, hgt) {
    const c = h('canvas', { width: w, height: hgt, tabindex: 0, role: 'application', 'aria-label': 'Interactive chart. Use the arrow keys to move the cursor and press Enter to place or select a point.' });
    // keyboard access: arrows move a cursor, Enter/Space acts like a tap at that spot
    let kx = w / 2, ky = hgt / 2, live = null, dot = null;
    const show = () => {
      if (!live) { live = h('div', { class: 'kbd-status', 'aria-live': 'polite' }); c.after(live); }
      if (!dot) { dot = h('div', { class: 'kbd-cursor', 'aria-hidden': 'true' }); c.parentNode.style.position = 'relative'; c.parentNode.append(dot); }
      const r = c.getBoundingClientRect(), pr = c.parentNode.getBoundingClientRect();
      dot.style.left = (r.left - pr.left + kx * r.width / w) + 'px'; dot.style.top = (r.top - pr.top + ky * r.height / hgt) + 'px'; dot.style.display = 'block';
      live.textContent = `Keyboard cursor at ${Math.round(kx / w * 100)}% across, ${Math.round((1 - ky / hgt) * 100)}% up. Press Enter to place a point here.`;
    };
    c.addEventListener('keydown', e => {
      const step = e.shiftKey ? 40 : 12;
      if (e.key === 'ArrowLeft') kx = Math.max(0, kx - step); else if (e.key === 'ArrowRight') kx = Math.min(w, kx + step);
      else if (e.key === 'ArrowUp') ky = Math.max(0, ky - step); else if (e.key === 'ArrowDown') ky = Math.min(hgt, ky + step);
      else if (e.key === 'Enter' || e.key === ' ') { const r = c.getBoundingClientRect(); c.dispatchEvent(new PointerEvent('pointerdown', { clientX: r.left + kx * r.width / w, clientY: r.top + ky * r.height / hgt, bubbles: true })); e.preventDefault(); show(); return; }
      else return;
      e.preventDefault(); show();
    });
    c.addEventListener('blur', () => { if (dot) dot.style.display = 'none'; });
    return c;
  }
  function pos(cv, e) { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * cv.width / r.width, (e.clientY - r.top) * cv.height / r.height]; }
  function axes(ctx, W, H, xl, yl) { ctx.strokeStyle = '#ccc'; ctx.beginPath(); ctx.moveTo(30, 10); ctx.lineTo(30, H - 25); ctx.lineTo(W - 10, H - 25); ctx.stroke(); ctx.fillStyle = '#7a7697'; ctx.font = '12px Nunito'; ctx.fillText(xl, W - 10 - ctx.measureText(xl).width, H - 8); ctx.save(); ctx.translate(14, 10 + ctx.measureText(yl).width); ctx.rotate(-Math.PI / 2); ctx.fillText(yl, 0, 0); ctx.restore(); }

  /* ---------- Linear regression ---------- */
  R('regress', {
    kind: 'Regression lab',
    render(body, c, api) {
      const W = 600, H = 320; const cv = canvas(W, H);
      let pts = (c.points || [[1, 2.2], [2, 2.9], [3, 3.1], [4, 4.4], [5, 4.6], [6, 5.8]]).map(([x, y]) => [x, y]);
      const X = v => 30 + v * (W - 50) / 10, Y = v => H - 25 - v * (H - 40) / 10, iX = px => (px - 30) * 10 / (W - 50), iY = py => (H - 25 - py) * 10 / (H - 40);
      const info = h('div', { class: 'readout' });
      if (c.q) body.append(h('p', { class: 'prompt', html: c.q }));
      function fit() { const n = pts.length; if (n < 2) return null; const mx = pts.reduce((a, p) => a + p[0], 0) / n, my = pts.reduce((a, p) => a + p[1], 0) / n; let sxy = 0, sxx = 0, sst = 0; pts.forEach(([x, y]) => { sxy += (x - mx) * (y - my); sxx += (x - mx) ** 2; sst += (y - my) ** 2; }); if (!sxx) return null; const m = sxy / sxx, b = my - m * mx; const sse = pts.reduce((a, [x, y]) => a + (y - (m * x + b)) ** 2, 0); return { m, b, r2: sst ? 1 - sse / sst : 1, mse: sse / n }; }
      function draw() {
        const ctx = cv.getContext('2d'); ctx.clearRect(0, 0, W, H); axes(ctx, W, H, c.xl || 'x (independent)', c.yl || 'y (dependent)');
        const f = fit();
        if (f) { ctx.strokeStyle = '#9B5DE5'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(X(0), Y(f.b)); ctx.lineTo(X(10), Y(f.m * 10 + f.b)); ctx.stroke(); ctx.lineWidth = 1;
          ctx.strokeStyle = 'rgba(255,107,107,.6)'; pts.forEach(([x, y]) => { ctx.beginPath(); ctx.moveTo(X(x), Y(y)); ctx.lineTo(X(x), Y(f.m * x + f.b)); ctx.stroke(); }); }
        pts.forEach(([x, y]) => { ctx.fillStyle = '#24213a'; ctx.beginPath(); ctx.arc(X(x), Y(y), 6, 0, 7); ctx.fill(); });
        info.textContent = f ? `Best-fit line:  y = ${f.m.toFixed(2)}x + ${f.b.toFixed(2)}\nSlope ${f.m.toFixed(2)}: each +1 in x changes the prediction by ${f.m.toFixed(2)}.\nIntercept ${f.b.toFixed(2)}: the prediction when x = 0.\nR² = ${f.r2.toFixed(3)} (1 = perfect fit)   ·   MSE = ${f.mse.toFixed(3)}\nPrediction for x = 8: ${(f.m * 8 + f.b).toFixed(2)}` : 'Add at least two points.';
      }
      let adds = 0;
      cv.addEventListener('pointerdown', e => { const [px, py] = pos(cv, e); const x = iX(px), y = iY(py); const near = pts.findIndex(p => Math.hypot(X(p[0]) - px, Y(p[1]) - py) < 12); if (near >= 0) pts.splice(near, 1); else if (x >= 0 && y >= 0) pts.push([x, y]); adds++; draw(); if (adds >= 4) api.done('You felt how each point tugs on the line! 📈'); });
      body.append(h('p', { style: 'font-size:.85rem;color:var(--ink-3);margin:0' }, 'Tap to add a data point, tap a point to remove it. Try adding an outlier far from the others!'), cv, h('div', { class: 'row' }, btn('Clear', () => { pts = []; draw(); }), btn('Reset data', () => { pts = (c.points || [[1, 2.2], [2, 2.9], [3, 3.1], [4, 4.4], [5, 4.6], [6, 5.8]]).map(p => p.slice()); draw(); })), info);
      draw();
    }
  });

  /* ---------- k-NN classifier ---------- */
  R('knn', {
    kind: 'k-NN classifier',
    render(body, c, api) {
      const W = 600, H = 340; const cv = canvas(W, H); let k = 3; let q = null; let queries = 0;
      const rnd = (cx, cy, n, cls) => Array.from({ length: n }, () => [cx + (Math.random() - .5) * 220, cy + (Math.random() - .5) * 180, cls]);
      let pts = rnd(180, 130, 14, 0).concat(rnd(400, 220, 14, 1)).concat(rnd(300, 170, 5, Math.random() < .5 ? 0 : 1));
      const labels = c.labels || ['🍎 Apple', '🍊 Orange'];
      const info = h('div', { class: 'readout' });
      if (c.q) body.append(h('p', { class: 'prompt', html: c.q }));
      function draw() {
        const ctx = cv.getContext('2d'); ctx.clearRect(0, 0, W, H); axes(ctx, W, H, c.xl || 'colour (green → orange)', c.yl || 'size');
        let near = [];
        if (q) { near = pts.map(p => [Math.hypot(p[0] - q[0], p[1] - q[1]), p]).sort((a, b) => a[0] - b[0]).slice(0, k);
          ctx.strokeStyle = 'rgba(155,93,229,.25)'; ctx.fillStyle = 'rgba(155,93,229,.06)'; ctx.beginPath(); ctx.arc(q[0], q[1], near[near.length - 1][0], 0, 7); ctx.fill(); ctx.stroke();
          near.forEach(([d, p]) => { ctx.strokeStyle = '#9B5DE5'; ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.lineTo(p[0], p[1]); ctx.stroke(); }); }
        pts.forEach(p => { ctx.fillStyle = COL[p[2]]; ctx.beginPath(); ctx.arc(p[0], p[1], 7, 0, 7); ctx.fill(); });
        if (q) { const votes = [0, 0]; near.forEach(([, p]) => votes[p[2]]++); const win = votes[0] > votes[1] ? 0 : votes[1] > votes[0] ? 1 : near[0][1][2];
          ctx.fillStyle = '#fff'; ctx.strokeStyle = COL[win]; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(q[0], q[1], 10, 0, 7); ctx.fill(); ctx.stroke(); ctx.lineWidth = 1;
          info.textContent = `k = ${k}. The ${k} nearest neighbours vote: ${labels[0]} ${votes[0]}, ${labels[1]} ${votes[1]}.\nPrediction: ${labels[win]}${votes[0] === votes[1] ? ' (a tie, so the single closest neighbour decides)' : ''}`; }
        else info.textContent = 'Tap anywhere to drop a mystery point and let its neighbours vote.';
      }
      cv.addEventListener('pointerdown', e => { q = pos(cv, e); draw(); if (++queries >= 3) api.done('Neighbours consulted, mystery solved! 🎉'); });
      body.append(h('div', { class: 'controls' }, h('label', {}, 'k = ', h('input', { type: 'range', min: 1, max: 15, step: 2, value: 3, oninput: e => { k = +e.target.value; e.target.nextSibling.textContent = ' ' + k; draw(); } }), ' 3'), h('span', { style: 'font-weight:800' }, h('span', { style: `color:${COL[0]}`, 'aria-hidden': 'true' }, '● '), labels[0]), h('span', { style: 'font-weight:800' }, h('span', { style: `color:${COL[1]}`, 'aria-hidden': 'true' }, '● '), labels[1])), cv, info);
      draw();
    }
  });

  /* ---------- k-means clustering ---------- */
  R('kmeans', {
    kind: 'Clustering lab',
    render(body, c, api) {
      const W = 600, H = 340; const cv = canvas(W, H); let k = 3, cents = [], assign = [], phase = 0, iters = 0;
      const blob = (cx, cy, n) => Array.from({ length: n }, () => [cx + (Math.random() + Math.random() - 1) * 90, cy + (Math.random() + Math.random() - 1) * 70]);
      let pts = blob(150, 100, 18).concat(blob(430, 110, 18), blob(300, 260, 18));
      const info = h('div', { class: 'readout' });
      if (c.q) body.append(h('p', { class: 'prompt', html: c.q }));
      const init = () => { cents = shuffle(pts).slice(0, k).map(p => p.slice()); assign = pts.map(() => -1); phase = 0; iters = 0; draw('Centroids placed at random customers. Press Step.'); };
      function step() {
        if (phase === 0) { let changed = 0; pts.forEach((p, i) => { let best = 0; cents.forEach((cc, j) => { if (Math.hypot(p[0] - cc[0], p[1] - cc[1]) < Math.hypot(p[0] - cents[best][0], p[1] - cents[best][1])) best = j; }); if (assign[i] !== best) changed++; assign[i] = best; }); phase = 1; iters++;
          draw(changed ? `Assign: every point joins its nearest centroid (${changed} changed group).` : 'Assign: nobody changed group, so the clusters have CONVERGED! 🎉'); if (!changed) api.done('Clusters converged! 🔵🟢🔴'); }
        else { cents = cents.map((cc, j) => { const mine = pts.filter((_, i) => assign[i] === j); return mine.length ? [mine.reduce((a, p) => a + p[0], 0) / mine.length, mine.reduce((a, p) => a + p[1], 0) / mine.length] : cc; }); phase = 0; draw('Update: each centroid moves to the average (mean) of its points.'); }
      }
      function draw(msg) {
        const ctx = cv.getContext('2d'); ctx.clearRect(0, 0, W, H); axes(ctx, W, H, c.xl || 'visits per month', c.yl || 'average spend');
        pts.forEach((p, i) => { ctx.fillStyle = assign[i] >= 0 ? COL[assign[i]] : '#bbb'; ctx.beginPath(); ctx.arc(p[0], p[1], 6, 0, 7); ctx.fill(); });
        cents.forEach((cc, j) => { ctx.fillStyle = '#fff'; ctx.strokeStyle = COL[j]; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(cc[0] - 10, cc[1] - 10); ctx.lineTo(cc[0] + 10, cc[1] + 10); ctx.moveTo(cc[0] + 10, cc[1] - 10); ctx.lineTo(cc[0] - 10, cc[1] + 10); ctx.stroke(); ctx.lineWidth = 1; });
        info.textContent = `k = ${k}, round ${iters}. ${msg || ''}`;
      }
      body.append(h('div', { class: 'controls' }, h('label', {}, 'k = ', h('input', { type: 'range', min: 2, max: 6, value: 3, oninput: e => { k = +e.target.value; e.target.nextSibling.textContent = ' ' + k; init(); } }), ' 3'), h('button', { class: 'btn small mod', onclick: step }, 'Step ▶'), btn('Restart with new centroids', init)), cv, info);
      init();
    }
  });

  /* ---------- Confusion matrix metrics ---------- */
  R('metrics', {
    kind: 'Metrics workbench',
    render(body, c, api) {
      const start = Object.assign({ TP: 40, FP: 10, FN: 5, TN: 45 }, c.start || {}), v = Object.assign({}, start); let moves = 0, fixed = true;
      const pos = c.pos || 'positive', neg = c.neg || 'negative', noun = c.noun || 'cases';
      const PAIR = { TP: 'FN', FN: 'TP', FP: 'TN', TN: 'FP' }, KEYS = ['TP', 'FP', 'FN', 'TN'], ui = {};
      const FREE = Math.max(100, ...KEYS.map(k => start[k])) > 100 ? 1000 : 100;
      const max = k => fixed ? v[k] + v[PAIR[k]] : FREE;   /* fixed group: a patient can only move to the other box of the same column */
      if (c.q) body.append(h('p', { class: 'prompt', html: c.q }));
      const out = h('div', { class: 'big-readout', role: 'status' }), total = h('p', { style: 'text-align:center;font-weight:700;margin:10px 0' });
      const num = n => n.toLocaleString('en-GB');
      const draw = () => {
        const { TP, FP, FN, TN } = v, tot = TP + FP + FN + TN;
        KEYS.forEach(k => { const m = max(k); ui[k].forEach(i => { i.max = m; if (i.value !== String(v[k])) i.value = v[k]; }); });
        total.textContent = `${num(tot)} ${noun} in all: ${num(TP + FN)} actually ${pos}, ${num(FP + TN)} actually ${neg}`;
        /* nothing to divide by is not the same as a score of zero */
        const pre = TP + FP ? TP / (TP + FP) : null, rec = TP + FN ? TP / (TP + FN) : null;
        const f1 = 2 * TP + FP + FN ? 2 * TP / (2 * TP + FP + FN) : null;   /* the count form: still 0, not undefined, when nobody is predicted positive but somebody is */
        out.innerHTML = [['Accuracy', tot ? (TP + TN) / tot : null, `there are no ${noun}`], ['Precision', pre, `nobody was predicted ${pos}, so TP + FP = 0`], ['Recall', rec, `nobody is actually ${pos}, so TP + FN = 0`], ['F1 score', f1, `nobody is ${pos} and nobody was predicted ${pos}`]]
          .map(([n, x, why]) => `<div${x === null ? ' style="max-width:190px"' : ''}><b${x === null ? ' style="font-size:1.05rem"' : ''}>${x === null ? 'undefined' : (x * 100).toFixed(1) + '%'}</b><small>${n}</small>${x === null ? `<span style="display:block;font-size:.75rem;line-height:1.25">${why}</span>` : ''}</div>`).join('');
      };
      const set = (k, raw) => {
        const n = Math.max(0, Math.min(max(k), Math.round(Number(raw)) || 0));
        if (fixed) v[PAIR[k]] += v[k] - n;
        v[k] = n; draw();
        if (++moves > 6) api.done('You can now read a confusion matrix like a pro! 🧮');
      };
      const cell = (k, label, bg) => {
        const n = h('input', { type: 'number', class: 'inp', min: 0, max: max(k), step: 1, value: v[k], inputmode: 'numeric', 'aria-label': label + ', number of ' + noun, style: 'width:100%;max-width:96px;text-align:center;font-weight:800;font-size:1.1rem' });
        const r = h('input', { type: 'range', min: 0, max: max(k), step: 1, value: v[k], 'aria-label': label + ', slider', style: 'width:100%;min-width:0' });
        ui[k] = [n, r];
        r.addEventListener('input', () => set(k, r.value));
        n.addEventListener('input', () => { if (n.value !== '') set(k, n.value); });
        n.addEventListener('change', () => { if (n.value === '') set(k, 0); });
        return h('div', { style: `background:${bg};border-radius:12px;padding:10px;text-align:center;min-width:0` }, h('small', { style: 'font-weight:800;display:block' }, label), n, r);
      };
      const head = t => h('b', { style: 'text-align:center' }, t);
      const grid = h('div', { class: 'cmgrid' },
        h('span', { class: 'corner' }), head(`Actually ${pos}`), head(`Actually ${neg}`),
        h('b', { class: 'row-h' }, 'Predicted ' + pos), cell('TP', 'True positive', '#dcfce7'), cell('FP', 'False positive', '#fee2e2'),
        h('b', { class: 'row-h' }, 'Predicted ' + neg), cell('FN', 'False negative', '#fee2e2'), cell('TN', 'True negative', '#dcfce7'));
      const lock = h('input', { type: 'checkbox' }); lock.checked = true;
      lock.addEventListener('change', () => { fixed = lock.checked; draw(); });
      body.append(grid, total, h('div', { class: 'controls' }, h('label', {}, lock, ` Keep the same ${noun}`), h('button', { class: 'btn small soft', onclick: () => { Object.assign(v, start); draw(); } }, '↺ Starting numbers')),
        h('p', { style: 'font-size:.85rem;color:var(--ink-3)' }, `Ticked: the model changes its mind about the same ${noun}, so each column keeps its total. Unticked: type any numbers you like.`),
        out, h('p', { style: 'font-size:.85rem;color:var(--ink-3)' }, 'Accuracy = (TP+TN)/all · Precision = TP/(TP+FP) · Recall = TP/(TP+FN) · F1 = 2·P·R/(P+R)'));
      draw();
    }
  });

  /* ---------- Perceptron ---------- */
  R('perceptron', {
    kind: 'Neuron tuner',
    render(body, c, api) {
      const targets = { AND: [0, 0, 0, 1], OR: [0, 1, 1, 1], XOR: [0, 1, 1, 0] };
      let w1 = 0.2, w2 = -0.4, b = 0.1, goal = 'AND'; const solved = new Set();
      if (c.q) body.append(h('p', { class: 'prompt', html: c.q }));
      const fig = h('div'); const tbl = h('div'); const msg = h('div', { class: 'feedback show good' });
      const sl = (name, get, set) => h('label', {}, name + ' ', h('input', { type: 'range', min: -2, max: 2, step: .1, value: get(), oninput: e => { set(+e.target.value); e.target.nextSibling.textContent = ' ' + (+e.target.value).toFixed(1); draw(); } }), ' ' + get().toFixed(1));
      function draw() {
        const ins = [[0, 0], [0, 1], [1, 0], [1, 1]]; const outs = ins.map(([x1, x2]) => (w1 * x1 + w2 * x2 + b) > 0 ? 1 : 0);
        fig.innerHTML = `<svg viewBox="0 0 420 150" class="canvas" style="background:#fff"><circle cx="50" cy="40" r="20" fill="#EEE3FB" stroke="#9B5DE5" stroke-width="3"/><text x="50" y="45" text-anchor="middle" font-weight="900">x₁</text><circle cx="50" cy="110" r="20" fill="#EEE3FB" stroke="#9B5DE5" stroke-width="3"/><text x="50" y="115" text-anchor="middle" font-weight="900">x₂</text><line x1="70" y1="40" x2="200" y2="75" stroke="#9B5DE5" stroke-width="${1 + Math.abs(w1) * 3}"/><line x1="70" y1="110" x2="200" y2="75" stroke="#9B5DE5" stroke-width="${1 + Math.abs(w2) * 3}"/><text x="120" y="45" font-size="13">w₁=${w1.toFixed(1)}</text><text x="120" y="120" font-size="13">w₂=${w2.toFixed(1)}</text><circle cx="230" cy="75" r="32" fill="#9B5DE5"/><text x="230" y="72" text-anchor="middle" fill="#fff" font-weight="900" font-size="13">Σ + b</text><text x="230" y="88" text-anchor="middle" fill="#fff" font-size="11">step</text><text x="230" y="125" text-anchor="middle" font-size="12">b=${b.toFixed(1)}</text><line x1="262" y1="75" x2="340" y2="75" stroke="#24213a" stroke-width="3" marker-end="url(#ar)"/><defs><marker id="ar" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0 0L8 4L0 8z" fill="#24213a"/></marker></defs><text x="360" y="80" font-weight="900">ŷ</text></svg>`;
        tbl.innerHTML = window.table(['x₁', 'x₂', 'w₁x₁ + w₂x₂ + b', 'Output ŷ', `Target (${goal})`], ins.map(([x1, x2], i) => [x1, x2, (w1 * x1 + w2 * x2 + b).toFixed(1), outs[i], outs[i] === targets[goal][i] ? `<span style="color:var(--good)">${targets[goal][i]} ✓</span>` : `<span style="color:var(--bad)">${targets[goal][i]} ✗</span>`]), 'center');
        const ok = outs.every((o, i) => o === targets[goal][i]);
        msg.innerHTML = ok ? `🎉 Your neuron has learned <b>${goal}</b>!` : goal === 'XOR' ? '🤯 Keep trying… is it even possible with ONE neuron? (Hint: can a single straight line separate the 1s from the 0s?)' : `Adjust the weights and bias until every row matches ${goal}.`;
        if (ok) { solved.add(goal); if (solved.has('AND') && solved.has('OR')) api.done('You trained a neuron by hand! 🧠'); }
      }
      body.append(h('div', { class: 'chips' }, ...Object.keys(targets).map(k => h('button', { class: 'chip', onclick: e => { goal = k; $$('.chip', e.target.parentNode).forEach(x => x.classList.toggle('sel', x === e.target)); draw(); } }, 'Target: ' + k))), fig,
        h('div', { class: 'controls' }, sl('w₁', () => w1, x => w1 = x), sl('w₂', () => w2, x => w2 = x), sl('bias', () => b, x => b = x)), tbl, msg);
      draw();
    }
  });

  /* ---------- Convolution ---------- */
  R('conv', {
    kind: 'Convolution lab',
    render(body, c, api) {
      const img = ['0000000', '0011100', '0100010', '0100010', '0100010', '0011100', '0000000'].map(r => r.split('').map(Number));
      const K = { 'Vertical edges': [[-1, 0, 1], [-1, 0, 1], [-1, 0, 1]], 'Horizontal edges': [[-1, -1, -1], [0, 0, 0], [1, 1, 1]], 'Blur': [[1, 1, 1], [1, 1, 1], [1, 1, 1]], 'Sharpen': [[0, -1, 0], [-1, 5, -1], [0, -1, 0]] };
      let kn = 'Vertical edges'; const used = new Set(); let stride = 1;
      if (c.q) body.append(h('p', { class: 'prompt', html: c.q }));
      const wrap = h('div', { class: 'threecol', style: 'align-items:start' });
      const cell = (v, max) => { const t = Math.max(-1, Math.min(1, v / (max || 1))); const col = t >= 0 ? `rgba(155,93,229,${t})` : `rgba(255,107,107,${-t})`; return `<div style="background:${col};color:${Math.abs(t) > .5 ? '#fff' : '#24213a'}">${Math.round(v * 10) / 10}</div>`; };
      function draw() {
        const k = K[kn]; const out = []; for (let i = 0; i + 3 <= 7; i += stride) { const row = []; for (let j = 0; j + 3 <= 7; j += stride) { let s = 0; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) s += img[i + a][j + b] * k[a][b]; row.push(kn === 'Blur' ? s / 9 : s); } out.push(row); }
        const max = Math.max(...out.flat().map(Math.abs));
        wrap.innerHTML = `<div><b>Input image (7×7)</b><div class="grid-cells" style="grid-template-columns:repeat(7,1fr)">${img.flat().map(v => `<div style="background:${v ? '#24213a' : '#fff'};color:${v ? '#fff' : '#aaa'}">${v}</div>`).join('')}</div></div><div><b>Kernel (3×3)</b><div class="grid-cells" style="grid-template-columns:repeat(3,1fr)">${k.flat().map(v => `<div>${v}</div>`).join('')}</div><p style="font-size:.8rem">Slide the kernel over the image ${stride} step${stride > 1 ? 's' : ''} at a time, multiply overlapping numbers and add them up.</p></div><div><b>Feature map (${out.length}×${out.length})</b><div class="grid-cells" style="grid-template-columns:repeat(${out.length},1fr)">${out.flat().map(v => cell(v, max)).join('')}</div></div>`;
        used.add(kn); if (used.size >= 2) api.done('You extracted features like a CNN layer! 👁️');
      }
      body.append(h('div', { class: 'chips' }, ...Object.keys(K).map(n => h('button', { class: 'chip', onclick: () => { kn = n; draw(); } }, n))), h('div', { class: 'controls' }, h('label', {}, 'Stride: ', h('input', { type: 'range', min: 1, max: 2, value: 1, oninput: e => { stride = +e.target.value; e.target.nextSibling.textContent = ' ' + stride; draw(); } }), ' 1')), wrap);
      draw();
    }
  });

  /* ---------- Reinforcement learning grid world (Q-learning) ---------- */
  R('qlearn', {
    kind: 'Reinforcement learning',
    render(body, c, api) {
      const G = ['S...#', '.##.#', '...#.', '.#..G', '...X.'];
      const Rr = G.length, Cc = G[0].length; const A = [[-1, 0], [1, 0], [0, -1], [0, 1]], arrow = ['↑', '↓', '←', '→'];
      let Q = {}, eps = 0.3, episodes = 0, lastSteps = [];
      const S = [0, 0];
      if (c.q) body.append(h('p', { class: 'prompt', html: c.q }));
      const grid = h('div'); const info = h('div', { class: 'readout' });
      const q = (r, cc) => Q[r + ',' + cc] || (Q[r + ',' + cc] = [0, 0, 0, 0]);
      function train(n) {
        for (let e = 0; e < n; e++) {
          let [r, cc] = S, steps = 0;
          while (steps++ < 60) {
            const a = Math.random() < eps ? Math.floor(Math.random() * 4) : q(r, cc).indexOf(Math.max(...q(r, cc)));
            let nr = r + A[a][0], nc = cc + A[a][1], rew = -1;
            if (nr < 0 || nc < 0 || nr >= Rr || nc >= Cc || G[nr][nc] === '#') { nr = r; nc = cc; rew = -3; }
            if (G[nr][nc] === 'X') rew = -20; if (G[nr][nc] === 'G') rew = 20;
            q(r, cc)[a] += 0.5 * (rew + 0.9 * Math.max(...q(nr, nc)) - q(r, cc)[a]);
            r = nr; cc = nc; if (G[r][cc] === 'G' || G[r][cc] === 'X') break;
          }
          episodes++; lastSteps.push(steps); if (lastSteps.length > 20) lastSteps.shift();
        }
        draw(); if (episodes >= 100) api.done('Your agent learned from rewards! 🤖🏆');
      }
      function draw() {
        let html = `<div class="grid-cells" style="grid-template-columns:repeat(${Cc},44px)">`;
        for (let r = 0; r < Rr; r++) for (let cc = 0; cc < Cc; cc++) { const t = G[r][cc]; const best = q(r, cc).indexOf(Math.max(...q(r, cc))); const v = Math.max(...q(r, cc));
          html += `<div style="height:44px;font-size:1.1rem;background:${t === '#' ? '#4b4766' : t === 'G' ? '#bbf7d0' : t === 'X' ? '#fecaca' : `rgba(155,93,229,${Math.max(0, Math.min(.5, v / 40))})`}">${t === '#' ? '' : t === 'G' ? '🍰' : t === 'X' ? '🕳️' : t === 'S' ? '🤖' : episodes ? arrow[best] : ''}</div>`; }
        grid.innerHTML = html + '</div>';
        const avg = lastSteps.length ? (lastSteps.reduce((a, b) => a + b, 0) / lastSteps.length).toFixed(1) : '–';
        info.textContent = `Episodes trained: ${episodes}   ·   exploration rate ε = ${eps}\nAverage steps per episode (last 20): ${avg}\nReward: +20 cake, −20 hole, −1 per move, −3 for bumping a wall.\nArrows show the action the agent currently thinks is best in each square.`;
      }
      body.append(h('div', { class: 'controls' }, h('label', {}, 'Exploration ε ', h('input', { type: 'range', min: 0, max: 1, step: .05, value: .3, oninput: e => { eps = +e.target.value; e.target.nextSibling.textContent = ' ' + eps; draw(); } }), ' 0.3'), h('button', { class: 'btn small mod', onclick: () => train(1) }, 'Train 1 episode'), btn('Train 50', () => train(50)), btn('Forget everything', () => { Q = {}; episodes = 0; lastSteps = []; draw(); })), grid, info);
      draw();
    }
  });

  /* ---------- Genetic algorithm: travelling salesperson ---------- */
  R('ga', {
    kind: 'Evolution lab',
    render(body, c, api) {
      const W = 600, H = 320; const cv = canvas(W, H);
      const names = c.cities || ['Jurong', 'Clementi', 'Bishan', 'Changi', 'Tampines', 'Woodlands', 'Sentosa', 'Bugis'];
      const pts = names.map((_, i) => [60 + ((i * 197) % 480) + (i % 3) * 13, 40 + ((i * 113) % 240)]);
      const dist = r => r.reduce((a, c, i) => a + Math.hypot(pts[c][0] - pts[r[(i + 1) % r.length]][0], pts[c][1] - pts[r[(i + 1) % r.length]][1]), 0);
      let pop, gen, mut = 0.2, hist = [];
      const init = () => { pop = Array.from({ length: 40 }, () => shuffle(names.map((_, i) => i))); gen = 0; hist = []; draw(); };
      const cross = (a, b) => { const s = Math.floor(Math.random() * a.length), e = s + Math.floor(Math.random() * (a.length - s)); const child = a.slice(s, e + 1); b.forEach(x => { if (!child.includes(x)) child.push(x); }); return child; };
      const mutate = r => { if (Math.random() < mut) { const i = Math.floor(Math.random() * r.length), j = Math.floor(Math.random() * r.length); [r[i], r[j]] = [r[j], r[i]]; } return r; };
      function evolve(n) { for (let g = 0; g < n; g++) { pop.sort((a, b) => dist(a) - dist(b)); const elite = pop.slice(0, 10); const next = elite.slice(0, 2); while (next.length < pop.length) { const p1 = elite[Math.floor(Math.random() * 10)], p2 = elite[Math.floor(Math.random() * 10)]; next.push(mutate(cross(p1, p2))); } pop = next; gen++; hist.push(dist(pop[0])); } draw(); if (gen >= 30) api.done('Survival of the fittest route! 🧬'); }
      const info = h('div', { class: 'readout' });
      function draw() {
        const best = pop.slice().sort((a, b) => dist(a) - dist(b))[0]; const ctx = cv.getContext('2d'); ctx.clearRect(0, 0, W, H);
        ctx.strokeStyle = '#9B5DE5'; ctx.lineWidth = 3; ctx.beginPath(); best.forEach((cI, i) => i ? ctx.lineTo(...pts[cI]) : ctx.moveTo(...pts[cI])); ctx.closePath(); ctx.stroke(); ctx.lineWidth = 1;
        pts.forEach(([x, y], i) => { ctx.fillStyle = '#24213a'; ctx.beginPath(); ctx.arc(x, y, 7, 0, 7); ctx.fill(); ctx.font = '12px Nunito'; ctx.fillText(names[i], x + 9, y - 6); });
        if (hist.length > 1) { const mx = Math.max(...hist), mn = Math.min(...hist); ctx.strokeStyle = '#22C55E'; ctx.beginPath(); hist.forEach((d, i) => { const x = W - 160 + i * 150 / Math.max(1, hist.length - 1), y = H - 15 - (d - mn) / (mx - mn || 1) * 50; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke(); ctx.fillStyle = '#7a7697'; ctx.fillText('best distance per generation', W - 170, H - 72); }
        info.textContent = `Generation ${gen}. Best route length: ${dist(best).toFixed(0)} units\nEach generation: keep the fittest 10 routes (selection), splice pairs together (crossover), and randomly swap two stops (mutation, rate ${mut}).`;
      }
      body.append(h('div', { class: 'controls' }, h('button', { class: 'btn small mod', onclick: () => evolve(1) }, 'Evolve 1 generation'), btn('Evolve 20', () => evolve(20)), h('label', {}, 'Mutation rate ', h('input', { type: 'range', min: 0, max: 1, step: .05, value: .2, oninput: e => { mut = +e.target.value; e.target.nextSibling.textContent = ' ' + mut; } }), ' 0.2'), btn('New random population', init)), cv, info);
      if (c.q) body.prepend(h('p', { class: 'prompt', html: c.q }));
      init();
    }
  });

  /* ---------- Association rules: support / confidence / lift ---------- */
  R('apriori', {
    kind: 'Basket detective',
    render(body, c, api) {
      const baskets = c.baskets || [['bread', 'kaya', 'eggs'], ['bread', 'kaya'], ['coffee', 'bread', 'kaya'], ['coffee', 'eggs'], ['bread', 'eggs'], ['coffee', 'bread', 'kaya', 'eggs'], ['coffee'], ['bread', 'kaya', 'coffee'], ['eggs', 'coffee'], ['bread', 'kaya']];
      const items = [...new Set(baskets.flat())]; let A = 'bread', B = 'kaya'; const tried = new Set();
      if (c.q) body.append(h('p', { class: 'prompt', html: c.q }));
      const list = h('div', { class: 'chips', html: baskets.map((b, i) => `<span class="chip" data-i="${i}">🧺 ${b.join(', ')}</span>`).join('') });
      const sel = (val, set) => { const s = h('select', { class: 'inp', onchange: e => { set(e.target.value); draw(); } }); items.forEach(it => s.append(h('option', { value: it, selected: it === val }, it))); return s; };
      const out = h('div', { class: 'big-readout' });
      function draw() {
        const n = baskets.length, a = baskets.filter(b => b.includes(A)).length, bb = baskets.filter(b => b.includes(B)).length, ab = baskets.filter(b => b.includes(A) && b.includes(B)).length;
        $$('.chip', list).forEach(ch => { const b = baskets[+ch.dataset.i]; ch.classList.toggle('ok', b.includes(A) && b.includes(B)); ch.classList.toggle('sel', b.includes(A) && !b.includes(B)); });
        const sup = ab / n, conf = a ? ab / a : 0, lift = bb ? conf / (bb / n) : 0;
        out.innerHTML = `<div><b>${(sup * 100).toFixed(0)}%</b><small>support {${A}, ${B}}</small></div><div><b>${(conf * 100).toFixed(0)}%</b><small>confidence ${A} → ${B}</small></div><div><b>${lift.toFixed(2)}</b><small>lift (&gt;1 = real link)</small></div>`;
        if (A !== B) tried.add(A + B); if (tried.size >= 3) api.done('Hidden shopping patterns uncovered! 🛒');
      }
      body.append(list, h('div', { class: 'controls' }, h('span', {}, 'Rule: IF a basket has '), sel(A, v => A = v), h('span', {}, ' THEN it also has '), sel(B, v => B = v)), out, h('p', { style: 'font-size:.85rem;color:var(--ink-3)' }, 'Green baskets contain both items. Highlighted (purple border) baskets have the IF item but not the THEN item.'));
      draw();
    }
  });

  /* ---------- Scaling: normalization vs standardization ---------- */
  R('scaler', {
    kind: 'Scaling lab',
    render(body, c, api) {
      const inp = h('input', { class: 'inp', style: 'width:100%;font-family:var(--font-mono)', value: c.start || '150, 162, 171, 158, 190, 145, 166' });
      const out = h('div'); let n = 0;
      if (c.q) body.append(h('p', { class: 'prompt', html: c.q }));
      const draw = () => {
        const xs = inp.value.split(/[ ,]+/).map(Number).filter(x => !isNaN(x)); if (xs.length < 2) return;
        const mn = Math.min(...xs), mx = Math.max(...xs), mean = xs.reduce((a, b) => a + b, 0) / xs.length, sd = Math.sqrt(xs.reduce((a, b) => a + (b - mean) ** 2, 0) / xs.length) || 1;
        out.innerHTML = window.table(['Original x', 'Min–max normalized (x−min)/(max−min)', 'Standardized z = (x−mean)/sd'], xs.map(x => [x, ((x - mx === 0 && mn === mx) ? 0 : (x - mn) / (mx - mn)).toFixed(2), ((x - mean) / sd).toFixed(2)]), 'center') + `<p style="font-size:.85rem">min ${mn}, max ${mx}, mean ${mean.toFixed(2)}, standard deviation ${sd.toFixed(2)}</p>`;
        if (++n >= 3) api.done('Scaling understood! ⚖️');
      };
      inp.addEventListener('input', draw);
      body.append(h('label', { style: 'font-weight:800;font-size:.85rem' }, 'Data (comma separated). Try adding an outlier like 400:'), inp, out); draw();
    }
  });
})();
