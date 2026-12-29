/* Simulators for Theme B: tracing, data structures, algorithms, ADTs */
(function () {
  'use strict';
  const { h, $, $$, esc, toast, shuffle } = window.Q;
  const R = window.W.register;
  const btn = (label, fn, cls) => h('button', { class: 'btn small ' + (cls || 'soft'), onclick: fn }, label);

  /* ---------- Step-by-step tracer (code or flowchart SVG) ----------
     cfg: { code, lang } or { svg }, steps:[{ hl: line# or svg id, vars:{}, out:'', note:'' }], predict:{ at: stepIndex, var:'x', answer:'5' } */
  R('trace', {
    kind: 'Trace it',
    render(body, c, api) {
      let i = -1; let predicted = !c.predict;
      if (c.q) body.append(h('p', { class: 'prompt', html: c.q }));
      const view = h('div');
      let lines = [];
      if (c.code) {
        const box = h('div', { class: 'code' }, h('div', { class: 'bar' }, h('span', { class: 'lang ' + (c.lang || 'py') }, c.lang === 'java' ? 'Java' : 'Python')));
        const pre = h('pre'); box.append(pre);
        c.code.split('\n').forEach((ln, k) => { const d = h('div', { style: 'border-radius:4px;padding:0 4px;transition:background .2s', html: `<span style="color:#7f78a8;user-select:none">${String(k + 1).padStart(2, ' ')}  </span>` + window.highlight(ln, c.lang || 'py') + '\n' }); lines.push(d); pre.append(d); });
        view.append(box);
      } else if (c.svg) { view.innerHTML = c.svg; }
      const vars = h('div'); const out = h('div', { class: 'readout', style: 'min-height:36px' }); const note = h('div', { class: 'feedback show good', style: 'display:none' });
      const pq = c.predict ? h('div', { class: 'feedback show bad', style: 'display:none' }) : null;
      const names = [...new Set(c.steps.flatMap(s => Object.keys(s.vars || {})))];
      function draw() {
        const s = c.steps[i] || { vars: {} };
        lines.forEach((d, k) => d.style.background = s.hl === k + 1 ? 'rgba(250,204,21,.35)' : '');
        if (c.svg) { $$('[data-node]', view).forEach(n => n.classList.toggle('on', n.dataset.node === s.hl)); }
        const rows = c.steps.slice(0, i + 1).filter(x => x.vars).map((x, k) => names.map(n => x.vars[n] !== undefined ? esc(String(x.vars[n])) : ''));
        vars.innerHTML = names.length ? window.table(['step'].concat(names), rows.map((r, k) => [k + 1].concat(r)), 'center') : '';
        out.textContent = 'Output: ' + c.steps.slice(0, i + 1).map(x => x.out || '').filter(Boolean).join('\n        ');
        if (s.note) { note.style.display = ''; note.innerHTML = s.note; } else note.style.display = 'none';
      }
      const next = () => {
        if (c.predict && i + 1 === c.predict.at && !predicted) {
          pq.style.display = ''; pq.innerHTML = `🔮 Before you step on: what will <b>${c.predict.var}</b> be after the next step? `;
          const inp = h('input', { class: 'inp', style: 'width:110px' });
          pq.append(inp, h('button', { class: 'btn small mod', style: 'margin-left:6px', onclick: () => {
            const ok = inp.value.trim().replace(/\s/g, '').toLowerCase() === String(c.predict.answer).replace(/\s/g, '').toLowerCase();
            predicted = true; pq.className = 'feedback show ' + (ok ? 'good' : 'bad');
            pq.innerHTML = ok ? '✅ Spot on! Your mental model matches the computer.' : `🤔 It will be <b>${esc(c.predict.answer)}</b>. ${c.predict.why || ''} <span class="gem">💎 Wisdom gem saved</span>`;
            if (!ok) api.wisdom(c.predict.why || ('Tracing tip: update one variable at a time, exactly in the order the lines run.'));
            next();
          } }, 'Lock in'));
          inp.focus(); return;
        }
        if (i < c.steps.length - 1) { i++; draw(); if (i === c.steps.length - 1) api.done('Trace complete! You think like a computer now. 🧠'); }
      };
      body.append(view, h('div', { class: 'row' }, h('button', { class: 'btn small mod', onclick: next }, 'Step ▶'), btn('◀ Back', () => { if (i > -1) { i--; draw(); } }), btn('Restart', () => { i = -1; predicted = !c.predict; if (pq) pq.style.display = 'none'; draw(); })), pq || '', note, h('p', { style: 'font-weight:800;margin:.6em 0 .2em' }, 'Trace table'), vars, out);
      draw();
    }
  });

  /* ---------- Stack & queue ---------- */
  R('stackq', {
    kind: 'Stack & queue lab',
    render(body, c, api) {
      const type = c.type || 'stack'; let data = (c.start || []).slice(); let ops = 0; const max = c.max || 8;
      const pool = c.items || ['🍽️', '📘', '🎮', '🧁', '🎧', '🧩', '🪁', '🎨'];
      if (c.q) body.append(h('p', { class: 'prompt', html: c.q }));
      const vis = h('div', { style: 'display:flex;gap:6px;align-items:flex-end;min-height:80px;padding:10px;border-radius:12px;background:var(--cs);overflow-x:auto' + (type === 'stack' ? ';flex-direction:column-reverse;align-items:center;min-height:260px;justify-content:flex-start' : '') });
      const log = h('div', { class: 'readout' });
      const say = t => { log.textContent = t + `\n${type === 'stack' ? 'Stack' : 'Queue'}: [${data.join(', ')}]  size = ${data.length}  isEmpty() = ${!data.length}`; };
      const draw = () => { vis.innerHTML = ''; data.forEach((d, k) => vis.append(h('div', { style: `background:#fff;border:2px solid var(--c);border-radius:10px;padding:6px 14px;font-size:1.3rem;min-width:70px;text-align:center;${(type === 'stack' && k === data.length - 1) || (type === 'queue' && k === 0) ? 'box-shadow:0 0 0 3px #facc15' : ''}` }, d))); if (!data.length) vis.append(h('span', { style: 'color:var(--ink-3)' }, '(empty)')); };
      const did = op => { draw(); if (++ops >= 6) api.done((type === 'stack' ? 'LIFO' : 'FIFO') + ' mastered! 🥞'); };
      const add = () => { if (data.length >= max) { say(`⚠️ ${type === 'stack' ? 'Stack overflow' : 'Queue full'}: no space left (max ${max}).`); return; } const x = pool[(data.length + ops) % pool.length]; data.push(x); say(`${type === 'stack' ? 'push' : 'enqueue'}(${x})`); did(); };
      const rem = () => { if (!data.length) { say(`⚠️ ${type === 'stack' ? 'Stack underflow' : 'Queue empty'}: nothing to remove!`); return; } const x = type === 'stack' ? data.pop() : data.shift(); say(`${type === 'stack' ? 'pop()' : 'dequeue()'} → ${x}`); did(); };
      const peek = () => { say(data.length ? `peek() → ${type === 'stack' ? data[data.length - 1] : data[0]} (looked, didn’t remove)` : 'peek() on an empty structure → error!'); did(); };
      body.append(h('div', { class: 'row' }, h('button', { class: 'btn small mod', onclick: add }, type === 'stack' ? 'push' : 'enqueue'), h('button', { class: 'btn small mod', onclick: rem }, type === 'stack' ? 'pop' : 'dequeue'), btn('peek', peek), btn('isEmpty', () => { say('isEmpty() → ' + !data.length); did(); })),
        h('p', { style: 'font-size:.8rem;color:var(--ink-3);margin:.3em 0' }, type === 'stack' ? 'The highlighted plate is the TOP: the only one you can reach.' : 'Highlighted = FRONT (next to leave). New arrivals join at the back (right).'), vis, log);
      draw(); say('Ready.');
    }
  });

  /* ---------- Search race ---------- */
  R('search', {
    kind: 'Search race',
    render(body, c, api) {
      const n = c.n || 31; let arr = Array.from({ length: n }, (_, i) => i * 3 + 2 + (i % 4)); let target = arr[Math.floor(n * .7)];
      const done = new Set();
      if (c.q) body.append(h('p', { class: 'prompt', html: c.q }));
      const vis = h('div', { style: 'display:flex;flex-wrap:wrap;gap:3px' }); const log = h('div', { class: 'readout' });
      const tin = h('input', { class: 'inp', type: 'number', value: target, style: 'width:100px' });
      let timer = null;
      const paint = (cls) => { vis.innerHTML = ''; arr.forEach((v, i) => vis.append(h('div', { style: `width:34px;text-align:center;border-radius:8px;padding:4px 0;font-family:var(--font-mono);font-size:.78rem;border:2px solid var(--line);${cls[i] || ''}` }, String(v)))); };
      function run(kind) {
        clearInterval(timer); target = +tin.value; const steps = [];
        if (kind === 'linear') { for (let i = 0; i < arr.length; i++) { steps.push({ cur: i }); if (arr[i] === target) break; } }
        else { let lo = 0, hi = arr.length - 1; while (lo <= hi) { const mid = Math.floor((lo + hi) / 2); steps.push({ lo, hi, cur: mid }); if (arr[mid] === target) break; if (arr[mid] < target) lo = mid + 1; else hi = mid - 1; } }
        let k = 0;
        timer = setInterval(() => {
          const s = steps[k]; const cls = {};
          arr.forEach((_, i) => { if (s.lo !== undefined && (i < s.lo || i > s.hi)) cls[i] = 'opacity:.25'; });
          if (kind === 'linear') for (let j = 0; j < s.cur; j++) cls[j] = 'opacity:.35';
          cls[s.cur] = arr[s.cur] === target ? 'background:#22c55e;color:#fff;border-color:#22c55e' : 'background:#facc15;border-color:#f59e0b';
          paint(cls);
          const found = arr[s.cur] === target;
          log.textContent = `${kind === 'linear' ? 'Linear' : 'Binary'} search for ${target}: comparison ${k + 1}${s.lo !== undefined ? `  (low=${s.lo}, high=${s.hi}, mid=${s.cur})` : ''}  ${found ? '→ FOUND at index ' + s.cur + ' 🎯' : k === steps.length - 1 ? '→ not in the list' : ''}`;
          if (++k >= steps.length) { clearInterval(timer); done.add(kind); if (done.size === 2) api.done('Search race finished: binary search wins on sorted data! 🏁'); }
        }, kind === 'linear' ? 160 : 600);
      }
      body.append(h('div', { class: 'controls' }, h('label', {}, 'Find: ', tin), h('button', { class: 'btn small mod', onclick: () => run('linear') }, 'Linear search'), h('button', { class: 'btn small mod', onclick: () => run('binary') }, 'Binary search'), btn('Shuffle list (unsorted!)', () => { arr = shuffle(arr); paint({}); log.textContent = 'The list is now unsorted. Which search still works?'; }), btn('Sort list', () => { arr.sort((a, b) => a - b); paint({}); })), vis, log);
      paint({});
    }
  });

  /* ---------- Sorting visualizer ---------- */
  R('sorter', {
    kind: 'Sorting lab',
    render(body, c, api) {
      let arr = c.start ? c.start.slice() : shuffle([5, 9, 2, 7, 1, 8, 3, 6, 4]); const orig = arr.slice();
      let gen = null, algo = 'bubble', cmp = 0, swp = 0; const finished = new Set();
      if (c.q) body.append(h('p', { class: 'prompt', html: c.q }));
      const vis = h('div', { style: 'display:flex;gap:6px;align-items:flex-end;height:180px;padding:8px;background:var(--cs);border-radius:12px' }); const log = h('div', { class: 'readout' });
      function* bubble(a) { const n = a.length; for (let p = 0; p < n - 1; p++) { let sw = false; for (let i = 0; i < n - 1 - p; i++) { cmp++; yield { hi: [i, i + 1], sorted: n - p, msg: `Pass ${p + 1}: compare ${a[i]} and ${a[i + 1]}` }; if (a[i] > a[i + 1]) { [a[i], a[i + 1]] = [a[i + 1], a[i]]; swp++; sw = true; yield { hi: [i, i + 1], sorted: n - p, msg: `Swap! ${a[i + 1]} bubbles right` }; } } if (!sw) { yield { sorted: 0, msg: `No swaps in pass ${p + 1}, so the list is sorted (early exit).` }; return; } } }
      function* selection(a) { const n = a.length; for (let i = 0; i < n - 1; i++) { let m = i; for (let j = i + 1; j < n; j++) { cmp++; yield { hi: [m, j], min: m, done: i, msg: `Looking for the smallest from index ${i}: compare ${a[m]} with ${a[j]}` }; if (a[j] < a[m]) m = j; } if (m !== i) { [a[i], a[m]] = [a[m], a[i]]; swp++; } yield { hi: [i], done: i + 1, msg: `Put the smallest (${a[i]}) at index ${i}` }; } }
      function draw(s = {}) {
        const mx = Math.max(...arr); vis.innerHTML = '';
        arr.forEach((v, i) => { let bg = 'var(--c)'; if (s.hi && s.hi.includes(i)) bg = '#f59e0b'; if ((s.sorted !== undefined && i >= s.sorted) || (s.done !== undefined && i < s.done)) bg = '#22c55e'; if (s.min === i) bg = '#3A9BFF';
          vis.append(h('div', { style: `flex:1;height:${20 + v / mx * 140}px;background:${bg};border-radius:8px 8px 0 0;color:#fff;font-weight:900;display:flex;align-items:flex-end;justify-content:center;padding-bottom:4px;transition:height .2s` }, String(v))); });
        log.textContent = `${algo === 'bubble' ? 'Bubble' : 'Selection'} sort  ·  comparisons: ${cmp}  ·  swaps: ${swp}\n${s.msg || ''}`;
      }
      const start = a => { algo = a; arr = orig.slice(); cmp = 0; swp = 0; gen = (a === 'bubble' ? bubble : selection)(arr); draw({ msg: 'Ready. Press Step or Play.' }); };
      let timer = null;
      const step = () => { if (!gen) start(algo); const r = gen.next(); if (r.done) { clearInterval(timer); draw({ sorted: 0, done: arr.length, msg: '✅ Sorted!' }); finished.add(algo); if (finished.size === 2) api.done('Both sorts compared! 📊'); gen = null; return; } draw(r.value); };
      body.append(h('div', { class: 'row' }, btn('Bubble sort', () => start('bubble')), btn('Selection sort', () => start('selection')), h('button', { class: 'btn small mod', onclick: step }, 'Step ▶'), btn('Play ⏩', () => { clearInterval(timer); timer = setInterval(step, 350); }), btn('New list', () => { const s = shuffle(orig); orig.splice(0, orig.length, ...s); start(algo); })), vis, log);
      start('bubble');
    }
  });

  /* ---------- Big O growth ---------- */
  R('bigo', {
    kind: 'Growth explorer',
    render(body, c, api) {
      const cv = h('canvas', { width: 600, height: 300 }); let n = 16; let moves = 0;
      const F = [['O(1)', () => 1, '#22C55E'], ['O(log n)', x => Math.log2(Math.max(1, x)), '#3A9BFF'], ['O(n)', x => x, '#F59E0B'], ['O(n log n)', x => x * Math.log2(Math.max(1, x)), '#9B5DE5'], ['O(n²)', x => x * x, '#FF6B6B'], ['O(2ⁿ)', x => 2 ** x, '#24213a']];
      const out = h('div', { class: 'readout' });
      if (c.q) body.append(h('p', { class: 'prompt', html: c.q }));
      function draw() {
        const ctx = cv.getContext('2d'), W = cv.width, H = cv.height; ctx.clearRect(0, 0, W, H);
        const ymax = n * n; ctx.strokeStyle = '#ddd'; ctx.strokeRect(30, 10, W - 40, H - 35);
        F.forEach(([name, f, col]) => { ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.beginPath(); let off = null;
          for (let x = 1; x <= n; x += n / 200) { const px = 30 + (x / n) * (W - 40), y = f(x) / ymax; if (y > 1.001) { off = px; break; } const py = H - 25 - y * (H - 40); x === 1 ? ctx.moveTo(px, py) : ctx.lineTo(px, py); }
          ctx.stroke();
          /* a curve that leaves the top of the chart says so, instead of running along the edge like a plateau */
          if (off != null) { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(off - 6, 24); ctx.lineTo(off + 6, 24); ctx.lineTo(off, 12); ctx.fill(); ctx.font = '700 12px Nunito'; ctx.fillText(name + ' goes off the chart', off + 12, 26); } });
        ctx.lineWidth = 1; ctx.fillStyle = '#7a7697'; ctx.font = '12px Nunito'; ctx.fillText('input size n →', W - 100, H - 8); ctx.fillText('steps', 34, 24);
        out.textContent = F.map(([name, f]) => `${name.padEnd(10)} ${Math.round(f(n)).toLocaleString().padStart(16)} steps`).join('\n') + `\n(n = ${n})`;
        if (++moves > 5) api.done('You felt the difference between growth rates! 🚀');
      }
      body.append(h('div', { class: 'controls' }, h('label', {}, 'n = ', h('input', { type: 'range', min: 2, max: 40, value: 16, oninput: e => { n = +e.target.value; e.target.nextSibling.textContent = ' ' + n; draw(); } }), ' 16'), ...F.map(([nm, , col]) => h('span', { style: 'font-weight:900;font-size:.85rem' }, h('span', { style: `color:${col}`, 'aria-hidden': 'true' }, '■ '), nm))), cv, out);
      if (c.check) body.append(h('details', { class: 'clue' }, h('summary', { style: 'cursor:pointer;font-weight:800' }, 'Check my prediction'), h('div', { html: c.check })));
      draw();
    }
  });

  /* ---------- Recursion call tree ---------- */
  R('recur', {
    kind: 'Recursion explorer',
    render(body, c, api) {
      let fn = c.fn || 'fact', n = 4; const seen = new Set();
      if (c.q) body.append(h('p', { class: 'prompt', html: c.q }));
      const stackV = h('div', { class: 'readout' }); const tree = h('div', { style: 'overflow-x:auto' });
      function draw() {
        let calls = 0; const lines = [];
        const rec = (k, d) => { calls++; if (fn === 'fact') { lines.push('  '.repeat(d) + `factorial(${k})` + (k <= 1 ? '  ← base case, returns 1' : `  = ${k} × factorial(${k - 1})`)); const r = k <= 1 ? 1 : k * rec(k - 1, d + 1); lines.push('  '.repeat(d) + `↩ factorial(${k}) returns ${r}`); return r; }
          lines.push('  '.repeat(d) + `fib(${k})` + (k < 2 ? `  ← base case, returns ${k}` : '')); if (k < 2) return k; const r = rec(k - 1, d + 1) + rec(k - 2, d + 1); lines.push('  '.repeat(d) + `↩ fib(${k}) returns ${r}`); return r; };
        const res = rec(n, 0);
        stackV.textContent = lines.join('\n') + `\n\nResult: ${res}   ·   total calls: ${calls}`;
        seen.add(fn + n); if (seen.size >= 3) api.done('You followed the calls down AND back up! 🪆');
      }
      body.append(h('div', { class: 'controls' }, btn('factorial(n)', () => { fn = 'fact'; draw(); }), btn('fib(n)', () => { fn = 'fib'; draw(); }), h('label', {}, 'n = ', h('input', { type: 'range', min: 0, max: 7, value: 4, oninput: e => { n = +e.target.value; e.target.nextSibling.textContent = ' ' + n; draw(); } }), ' 4')), stackV);
      draw();
    }
  });

  /* ---------- Linked list visualizer ---------- */
  R('linked', {
    kind: 'Linked list lab',
    render(body, c, api) {
      let type = c.type || 'singly'; let list = ['Ali', 'Bea', 'Chen']; let ops = new Set();
      if (c.q) body.append(h('p', { class: 'prompt', html: c.q }));
      const vis = h('div', { style: 'overflow-x:auto' }); const log = h('div', { class: 'readout' }); const val = h('input', { class: 'inp', value: 'Dev', style: 'width:110px' });
      function draw(msg) {
        const n = list.length, W = Math.max(600, n * 130 + 120);
        let s = `<svg viewBox="0 0 ${W} 150" style="min-width:${W}px;width:100%;height:auto"><defs><marker id="ah" markerWidth="10" markerHeight="10" refX="8" refY="4" orient="auto"><path d="M0 0L9 4L0 8z" fill="#6366F1"/></marker></defs>`;
        s += `<text x="10" y="30" font-weight="900" fill="#6366F1">head</text><line x1="30" y1="38" x2="52" y2="62" stroke="#6366F1" stroke-width="2.5" marker-end="url(#ah)"/>`;
        list.forEach((v, i) => { const x = 50 + i * 130;
          s += `<rect x="${x}" y="55" width="${type === 'doubly' ? 100 : 86}" height="40" rx="8" fill="#fff" stroke="#24213a" stroke-width="2.5"/>`;
          if (type === 'doubly') s += `<line x1="${x + 16}" y1="55" x2="${x + 16}" y2="95" stroke="#24213a"/><text x="${x + 8}" y="80" font-size="10">◀</text>`;
          s += `<text x="${x + (type === 'doubly' ? 50 : 34)}" y="80" text-anchor="middle" font-weight="800">${esc(v)}</text><line x1="${x + (type === 'doubly' ? 84 : 70)}" y1="55" x2="${x + (type === 'doubly' ? 84 : 70)}" y2="95" stroke="#24213a"/>`;
          if (i < n - 1) { s += `<line x1="${x + (type === 'doubly' ? 94 : 80)}" y1="68" x2="${x + 128}" y2="68" stroke="#6366F1" stroke-width="2.5" marker-end="url(#ah)"/>`; if (type === 'doubly') s += `<line x1="${x + 140}" y1="84" x2="${x + 104}" y2="84" stroke="#EC4899" stroke-width="2.5" marker-end="url(#ah)"/>`; }
          else if (type === 'circular') s += `<path d="M${x + 78} 95 Q ${x + 78} 140 ${(x + 78) / 2 + 25} 140 Q 60 140 60 97" fill="none" stroke="#6366F1" stroke-width="2.5" marker-end="url(#ah)"/>`;
          else s += `<text x="${x + (type === 'doubly' ? 92 : 78)}" y="112" text-anchor="middle" font-size="11" fill="#7a7697">null</text>`;
        });
        if (!n) s += '<text x="60" y="80" fill="#7a7697">empty list: head = null</text>';
        vis.innerHTML = s + '</svg>';
        log.textContent = (msg || '') + `\nTraversal from head: ${list.join(' → ')}${type === 'circular' && n ? ' → (back to ' + list[0] + ')' : ' → null'}`;
      }
      const op = (name, f) => () => { const v = val.value.trim() || '?'; const m = f(v); ops.add(name); draw(m); if (ops.size >= 4) api.done('Pointers juggled like a pro! 🔗'); };
      body.append(h('div', { class: 'chips' }, ...['singly', 'doubly', 'circular'].map(t => h('button', { class: 'chip' + (t === type ? ' sel' : ''), onclick: e => { type = t; $$('.chip', e.target.parentNode).forEach(x => x.classList.toggle('sel', x === e.target)); draw('Switched to a ' + t + ' linked list.'); } }, t))),
        h('div', { class: 'controls' }, h('label', {}, 'Value: ', val),
          btn('Insert at head', op('ih', v => { list.unshift(v); return `insert ${v} at head: new node points to old head, head now points to ${v}. O(1)`; })),
          btn('Insert at tail', op('it', v => { list.push(v); return `insert ${v} at tail: walk to the last node (O(n), or O(1) with a tail pointer), link it to ${v}.`; })),
          btn('Delete value', op('d', v => { const i = list.indexOf(v); if (i < 0) return `${v} not found after traversing ${list.length} nodes.`; list.splice(i, 1); return `delete ${v}: the node before it now skips over it. Traversed ${i + 1} node(s).`; })),
          btn('Search', op('s', v => { const i = list.indexOf(v); return i < 0 ? `search ${v}: checked all ${list.length} nodes, not found.` : `search ${v}: found after visiting ${i + 1} node(s). No random access, so we must walk from the head.`; }))), vis, log);
      draw('Ready.');
    }
  });

  /* ---------- Binary search tree ---------- */
  R('bst', {
    kind: 'BST builder',
    render(body, c, api) {
      let root = null; const used = new Set();
      const ins = (n, v) => { if (!n) return { v, l: null, r: null }; if (v < n.v) n.l = ins(n.l, v); else if (v > n.v) n.r = ins(n.r, v); return n; };
      (c.start || [50, 30, 70, 20, 40, 60, 80]).forEach(v => root = ins(root, v));
      if (c.q) body.append(h('p', { class: 'prompt', html: c.q }));
      const vis = h('div', { style: 'overflow-x:auto' }); const log = h('div', { class: 'readout' }); const val = h('input', { class: 'inp', value: c.isText ? 'Kiwi' : 45, style: 'width:110px' });
      const parse = x => c.isText ? x.trim() : Number(x);
      const height = n => n ? 1 + Math.max(height(n.l), height(n.r)) : 0;
      function draw(path = [], msg = '') {
        const H = height(root), W = Math.max(600, 2 ** Math.max(0, H - 1) * 60); let s = `<svg viewBox="0 0 ${W} ${H * 70 + 20}" style="min-width:${Math.min(W, 900)}px;width:100%;height:auto">`;
        const walk = (n, x, y, dx) => { if (!n) return; [[n.l, -1], [n.r, 1]].forEach(([ch, d]) => { if (ch) { s += `<line x1="${x}" y1="${y}" x2="${x + d * dx}" y2="${y + 70}" stroke="#c7c2dd" stroke-width="3"/>`; walk(ch, x + d * dx, y + 70, dx / 2); } }); const on = path.includes(n.v); s += `<circle cx="${x}" cy="${y}" r="22" fill="${on ? '#facc15' : '#fff'}" stroke="#6366F1" stroke-width="3"/><text x="${x}" y="${y + 5}" text-anchor="middle" font-weight="900" font-size="${String(n.v).length > 3 ? 10 : 14}">${esc(n.v)}</text>`; };
        walk(root, W / 2, 30, W / 4);
        vis.innerHTML = s + '</svg>'; log.textContent = msg + `\nHeight: ${H}  ·  nodes: ${count(root)}`;
      }
      const count = n => n ? 1 + count(n.l) + count(n.r) : 0;
      const trav = (n, kind, out = []) => { if (!n) return out; if (kind === 'pre') out.push(n.v); trav(n.l, kind, out); if (kind === 'in') out.push(n.v); trav(n.r, kind, out); if (kind === 'post') out.push(n.v); return out; };
      const mark = k => { used.add(k); if (used.has('insert') && used.has('search') && used.size >= 4) api.done('Tree master: insert, search and traverse! 🌳'); };
      body.append(h('div', { class: 'controls' }, h('label', {}, 'Value: ', val),
        h('button', { class: 'btn small mod', onclick: () => { const v = parse(val.value); const p = []; let n = root; while (n) { p.push(n.v); if (v === n.v) break; n = v < n.v ? n.l : n.r; } root = ins(root, v); draw(p.concat(v), `insert ${v}: compare at each node, go left if smaller, right if bigger. Path: ${p.join(' → ')} → ${v}`); mark('insert'); } }, 'Insert'),
        btn('Search', () => { const v = parse(val.value); const p = []; let n = root, found = false; while (n) { p.push(n.v); if (v === n.v) { found = true; break; } n = v < n.v ? n.l : n.r; } draw(p, `search ${v}: ${found ? 'FOUND' : 'not found'} after ${p.length} comparison(s): ${p.join(' → ')}`); mark('search'); }),
        btn('In-order', () => { draw([], 'In-order (left, root, right): ' + trav(root, 'in').join(', ') + '   ← sorted!'); mark('in'); }),
        btn('Pre-order', () => { draw([], 'Pre-order (root, left, right): ' + trav(root, 'pre').join(', ')); mark('pre'); }),
        btn('Post-order', () => { draw([], 'Post-order (left, right, root): ' + trav(root, 'post').join(', ')); mark('post'); }),
        btn('Clear tree', () => { root = null; draw([], 'Empty tree.'); })), vis, log);
      draw([], 'Ready.');
    }
  });

  /* ---------- Sets ---------- */
  R('sets', {
    kind: 'Set lab',
    render(body, c, api) {
      const A = h('input', { class: 'inp', value: (c.a || ['chess', 'coding', 'robotics', 'debate']).join(', '), style: 'width:100%' });
      const B = h('input', { class: 'inp', value: (c.b || ['coding', 'music', 'robotics', 'art']).join(', '), style: 'width:100%' });
      const out = h('div', { class: 'readout' }); const venn = h('div'); const used = new Set();
      if (c.q) body.append(h('p', { class: 'prompt', html: c.q }));
      const S = inp => new Set(inp.value.split(',').map(s => s.trim()).filter(Boolean));
      function show(op) {
        const a = S(A), b = S(B); let r, label, shade;
        if (op === 'union') { r = new Set([...a, ...b]); label = 'A ∪ B (union)'; shade = [1, 1, 1]; }
        if (op === 'inter') { r = new Set([...a].filter(x => b.has(x))); label = 'A ∩ B (intersection)'; shade = [0, 1, 0]; }
        if (op === 'diff') { r = new Set([...a].filter(x => !b.has(x))); label = 'A − B (difference)'; shade = [1, 0, 0]; }
        if (op === 'sub') { const ok = [...a].every(x => b.has(x)); out.textContent = `Is A a subset of B? ${ok}  (every element of A must also be in B)\nIs B a subset of A? ${[...b].every(x => a.has(x))}`; shade = [0, 0, 0]; }
        if (r) out.textContent = `${label} = { ${[...r].join(', ')} }   size ${r.size}\nNote: sets ignore duplicates and order. Try typing the same item twice!`;
        const onlyA = [...a].filter(x => !b.has(x)), both = [...a].filter(x => b.has(x)), onlyB = [...b].filter(x => !a.has(x));
        venn.innerHTML = `<svg viewBox="0 0 420 200" class="canvas" style="background:#fff;max-width:520px"><circle cx="160" cy="100" r="85" fill="${shade[0] || shade[1] ? 'rgba(99,102,241,.18)' : 'none'}" stroke="#6366F1" stroke-width="3"/><circle cx="260" cy="100" r="85" fill="${shade[2] ? 'rgba(236,72,153,.15)' : 'none'}" stroke="#EC4899" stroke-width="3"/>${shade[1] && !shade[0] ? '<path d="M210 31 A85 85 0 0 1 210 169 A85 85 0 0 1 210 31" fill="rgba(250,204,21,.5)"/>' : ''}<text x="110" y="25" font-weight="900" fill="#6366F1">A</text><text x="300" y="25" font-weight="900" fill="#EC4899">B</text>${onlyA.map((x, i) => `<text x="120" y="${80 + i * 18}" text-anchor="middle" font-size="12">${esc(x)}</text>`).join('')}${both.map((x, i) => `<text x="210" y="${85 + i * 18}" text-anchor="middle" font-size="12" font-weight="800">${esc(x)}</text>`).join('')}${onlyB.map((x, i) => `<text x="300" y="${80 + i * 18}" text-anchor="middle" font-size="12">${esc(x)}</text>`).join('')}</svg>`;
        used.add(op); if (used.size >= 3) api.done('Set operations sorted! 🔵🔴');
      }
      body.append(h('label', { style: 'font-weight:800;font-size:.85rem' }, 'Set A (comma separated)'), A, h('label', { style: 'font-weight:800;font-size:.85rem' }, 'Set B'), B,
        h('div', { class: 'row' }, btn('Union', () => show('union')), btn('Intersection', () => show('inter')), btn('Difference A − B', () => show('diff')), btn('Subset?', () => show('sub'))), venn, out);
      show('union'); used.clear();
    }
  });

  /* ---------- Hash table ---------- */
  R('hash', {
    kind: 'Hash table lab',
    render(body, c, api) {
      let m = 7, mode = 'chain'; let keys = []; let collided = false;
      if (c.q) body.append(h('p', { class: 'prompt', html: c.q }));
      const val = h('input', { class: 'inp', value: 'mango', style: 'width:120px' }); const vis = h('div'); const log = h('div', { class: 'readout' });
      const hf = k => [...k].reduce((a, ch) => a + ch.charCodeAt(0), 0) % m;
      function build() {
        const t = Array.from({ length: m }, () => []); let msgs = [];
        if (mode === 'chain') keys.forEach(k => { const i = hf(k); if (t[i].length) collided = true; t[i].push(k); });
        else { const slot = Array(m).fill(null); keys.slice(0, m).forEach(k => { let i = hf(k), p = 0; while (slot[i] !== null) { i = (i + 1) % m; p++; collided = true; } slot[i] = k; if (p) msgs.push(`${k}: home slot ${hf(k)} taken, probed ${p} step(s) to slot ${i}`); }); slot.forEach((s, i) => { if (s) t[i].push(s); }); }
        vis.innerHTML = `<div style="display:grid;gap:4px">${t.map((b, i) => `<div style="display:flex;gap:6px;align-items:center"><b style="width:32px;font-family:var(--font-mono)">[${i}]</b><div style="flex:1;min-height:34px;border:2px solid var(--line);border-radius:10px;padding:4px;display:flex;gap:6px;flex-wrap:wrap;background:${b.length > 1 ? '#fff7ed' : '#fff'}">${b.map(k => `<span class="chip" style="padding:2px 10px">${esc(k)} <small>(h=${hf(k)})</small></span>`).join(mode === 'chain' ? ' → ' : '')}</div></div>`).join('')}</div>`;
        const lf = (Math.min(keys.length, mode === 'chain' ? keys.length : m) / m);
        log.textContent = `hash(key) = (sum of character codes) mod ${m}\nLoad factor = items ÷ slots = ${keys.length} ÷ ${m} = ${lf.toFixed(2)}${lf > .7 ? '  ⚠️ getting crowded: time to resize!' : ''}\n${msgs.join('\n')}`;
        if (collided && keys.length >= 5) api.done('Collisions handled like a pro! #️⃣');
      }
      body.append(h('div', { class: 'controls' }, h('label', {}, 'Key: ', val), h('button', { class: 'btn small mod', onclick: () => { const k = val.value.trim(); if (k && !keys.includes(k)) keys.push(k); build(); } }, 'Insert'),
        btn('Look up', () => { const k = val.value.trim(); const i = hf(k); log.textContent = `lookup("${k}"): hash → slot ${i}. ${keys.includes(k) ? 'Found it straight away (or after a short walk). Average O(1)!' : 'Not there.'}`; }),
        btn('Add 5 fruits', () => { ['apple', 'pear', 'kiwi', 'lime', 'plum', 'durian', 'grape'].forEach(k => { if (!keys.includes(k) && keys.length < 12) keys.push(k); }); build(); }),
        h('label', {}, h('select', { class: 'inp', onchange: e => { mode = e.target.value; build(); } }, h('option', { value: 'chain' }, 'Separate chaining'), h('option', { value: 'probe' }, 'Linear probing'))),
        h('label', {}, 'Slots m: ', h('input', { type: 'range', min: 5, max: 13, value: 7, oninput: e => { m = +e.target.value; e.target.nextSibling.textContent = ' ' + m; build(); } }), ' 7'), btn('Empty table', () => { keys = []; collided = false; build(); })), vis, log);
      build();
    }
  });

  /* ---------- Object factory (class vs instances, static counter) ---------- */
  R('objects', {
    kind: 'Object factory',
    render(body, c, api) {
      const cls = c.cls || { name: 'Bubble Tea', fields: [['flavour', ['taro', 'brown sugar', 'matcha', 'mango']], ['sugar', ['0%', '25%', '50%', '100%']], ['size', ['M', 'L']]] };
      let objs = [];
      if (c.q) body.append(h('p', { class: 'prompt', html: c.q }));
      const vis = h('div', { class: 'terms' }); const st = h('div', { class: 'readout' });
      const draw = () => {
        vis.innerHTML = objs.map((o, i) => `<div class="term" style="border-color:var(--c)"><b>order${i + 1} : ${cls.name.replace(/\s/g, '')}</b>${cls.fields.map(([f]) => `${f} = <code>${esc(o[f])}</code>`).join('<br>')}</div>`).join('') || '<p class="empty">No objects yet. The class is just a blueprint!</p>';
        st.textContent = `static int count = ${objs.length}   ← ONE variable shared by the whole class\nEach object has its OWN copy of: ${cls.fields.map(f => f[0]).join(', ')}`;
        if (objs.length >= 3) api.done('Three objects from one blueprint! 🧋');
      };
      body.append(h('div', { class: 'row' }, h('button', { class: 'btn small mod', onclick: () => { const o = {}; cls.fields.forEach(([f, opts]) => o[f] = opts[Math.floor(Math.random() * opts.length)]); objs.push(o); draw(); } }, `new ${cls.name.replace(/\s/g, '')}(…) ✨`), btn('Clear', () => { objs = []; draw(); })), vis, st);
      draw();
    }
  });
})();
