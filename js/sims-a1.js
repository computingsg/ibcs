/* Simulators for A1 Computer fundamentals */
(function () {
  'use strict';
  const { h, $, $$, esc, toast } = window.Q;
  const R = window.W.register;
  const btn = (label, fn, cls) => h('button', { class: 'btn small ' + (cls || 'soft'), onclick: fn }, label);

  /* ---------- Binary bit flipper ---------- */
  R('binary', {
    kind: 'Bit lab',
    render(body, c, api) {
      const n = c.bits || 8; let bits = Array(n).fill(0);
      const targets = (c.targets || []).slice(); let ti = 0;
      if (c.q) body.append(h('p', { class: 'prompt', html: c.q }));
      const goal = h('div', { class: 'feedback show good', style: 'text-align:center;font-weight:800' });
      const row = h('div', { class: 'bits' }), read = h('div', { class: 'big-readout' });
      const val = () => bits.reduce((a, b) => a * 2 + b, 0);
      const draw = () => {
        row.innerHTML = '';
        bits.forEach((b, i) => row.append(h('div', { class: 'bitbox' }, h('small', {}, String(2 ** (n - 1 - i))), h('button', { class: 'bitbtn' + (b ? ' on' : ''), 'aria-label': `bit worth ${2 ** (n - 1 - i)}, currently ${b}`, onclick: () => { bits[i] ^= 1; draw(); check(); } }, String(b)))));
        const v = val();
        read.innerHTML = `<div><b>${v}</b><small>Denary</small></div><div><b>${v.toString(16).toUpperCase().padStart(Math.ceil(n / 4), '0')}</b><small>Hex</small></div><div><b>${bits.join('').replace(/(.{4})(?=.)/g, '$1 ')}</b><small>Binary</small></div>${n === 8 ? `<div><b>${v >= 32 && v < 127 ? esc(String.fromCharCode(v)) : '·'}</b><small>ASCII char</small></div>` : ''}`;
      };
      const showGoal = () => { goal.innerHTML = ti < targets.length ? `🎯 Mission ${ti + 1}/${targets.length}: make <span style="font-size:1.3em">${targets[ti]}</span>` : '🏆 All missions complete! Free play: explore any pattern you like.'; };
      const check = () => { if (ti < targets.length && val() === targets[ti]) { ti++; toast(ti < targets.length ? 'Correct! Next mission ➜' : 'All binary missions cracked!'); showGoal(); if (ti === targets.length) api.done(); } };
      body.append(targets.length ? goal : '', row, read, h('div', { class: 'row', style: 'justify-content:center' }, btn('All 0', () => { bits.fill(0); draw(); }), btn('All 1', () => { bits.fill(1); draw(); check(); }), btn('Shift left ⇐', () => { bits = bits.slice(1).concat(0); draw(); check(); }), btn('Shift right ⇒', () => { bits = [0].concat(bits.slice(0, -1)); draw(); check(); })));
      if (api.isDone()) ti = targets.length;
      showGoal(); draw();
      if (!targets.length) { let clicks = 0; row.addEventListener('click', () => { if (++clicks >= 6) api.done(); }); }
    }
  });

  /* ---------- Logic gates playground ---------- */
  const GATES = {
    AND: (a, b) => a & b, OR: (a, b) => a | b, NOT: a => 1 - a, NAND: (a, b) => 1 - (a & b), NOR: (a, b) => 1 - (a | b), XOR: (a, b) => a ^ b, XNOR: (a, b) => 1 - (a ^ b)
  };
  function gateSVG(g, a, b, o) {
    const on = '#22c55e', off = '#c7c2dd';
    const body = {
      AND: 'M60 20 H95 A40 40 0 0 1 95 100 H60 Z',
      NAND: 'M60 20 H95 A40 40 0 0 1 95 100 H60 Z',
      OR: 'M55 20 Q75 60 55 100 Q115 100 140 60 Q115 20 55 20 Z',
      NOR: 'M55 20 Q75 60 55 100 Q115 100 140 60 Q115 20 55 20 Z',
      XOR: 'M62 20 Q82 60 62 100 Q122 100 145 60 Q122 20 62 20 Z',
      XNOR: 'M62 20 Q82 60 62 100 Q122 100 145 60 Q122 20 62 20 Z',
      NOT: 'M60 25 L130 60 L60 95 Z'
    }[g];
    const bubble = /^(NAND|NOR|XNOR|NOT)$/.test(g);
    const outX = g === 'NOT' ? 130 : (g.startsWith('X') ? 145 : g.endsWith('OR') ? 140 : 135);
    const extra = g.startsWith('X') ? '<path d="M50 20 Q70 60 50 100" fill="none" stroke="#24213a" stroke-width="4"/>' : '';
    const inputs = g === 'NOT' ? `<line x1="10" y1="60" x2="60" y2="60" stroke="${a ? on : off}" stroke-width="6"/>` : `<line x1="10" y1="40" x2="70" y2="40" stroke="${a ? on : off}" stroke-width="6"/><line x1="10" y1="80" x2="70" y2="80" stroke="${b ? on : off}" stroke-width="6"/>`;
    const ox = outX + (bubble ? 12 : 0);
    return `<svg viewBox="0 0 230 120" role="img" aria-label="${g} gate"><g>${inputs}${extra}<path d="${body}" fill="#fff" stroke="#24213a" stroke-width="4"/>${bubble ? `<circle cx="${outX + 6}" cy="60" r="6" fill="#fff" stroke="#24213a" stroke-width="4"/>` : ''}<line x1="${ox}" y1="60" x2="200" y2="60" stroke="${o ? on : off}" stroke-width="6"/><circle cx="212" cy="60" r="11" fill="${o ? '#facc15' : '#eee'}" stroke="#24213a" stroke-width="3"/></g></svg>`;
  }
  R('gates', {
    kind: 'Logic lab',
    render(body, c, api) {
      let g = c.gate || 'AND', a = 0, b = 0; const tried = new Set();
      if (c.q) body.append(h('p', { class: 'prompt', html: c.q }));
      const sel = h('div', { class: 'chips' });
      const pic = h('div', { style: 'max-width:420px;margin:0 auto' });
      const tt = h('div');
      const ins = h('div', { class: 'row', style: 'justify-content:center' });
      const draw = () => {
        const f = GATES[g], o = g === 'NOT' ? f(a) : f(a, b);
        pic.innerHTML = gateSVG(g, a, b, o);
        ins.innerHTML = '';
        ins.append(h('button', { class: 'bitbtn' + (a ? ' on' : ''), onclick: () => { a ^= 1; mark(); draw(); } }, 'A=' + a));
        if (g !== 'NOT') ins.append(h('button', { class: 'bitbtn' + (b ? ' on' : ''), style: 'width:auto;padding:0 10px', onclick: () => { b ^= 1; mark(); draw(); } }, 'B=' + b));
        $$('.bitbtn', ins).forEach(x => { x.style.width = 'auto'; x.style.padding = '0 12px'; });
        const rows = g === 'NOT' ? [[0], [1]] : [[0, 0], [0, 1], [1, 0], [1, 1]];
        tt.innerHTML = window.table(g === 'NOT' ? ['A', 'Q'] : ['A', 'B', 'Q = A ' + g + ' B'], rows.map(r => { const q = g === 'NOT' ? f(r[0]) : f(r[0], r[1]); const cur = r[0] === a && (g === 'NOT' || r[1] === b); return r.concat(q).map(x => cur ? `<b style="color:var(--c)">${x}</b>` : x); }), 'center');
        $$('.chip', sel).forEach(x => x.classList.toggle('sel', x.textContent === g));
      };
      const mark = () => { tried.add(g); if (tried.size >= (c.need || 4)) api.done('You’ve tested ' + tried.size + ' different gates. Logic master! ⚡'); };
      Object.keys(GATES).forEach(k => sel.append(h('button', { class: 'chip', onclick: () => { g = k; draw(); } }, k)));
      body.append(sel, pic, ins, tt, h('p', { style: 'font-size:.85rem;color:var(--ink-3)' }, `Try at least ${c.need || 4} different gates and flip their inputs.`));
      draw();
    }
  });

  /* ---------- Boolean expression → truth table (+ target matching + K-map) ---------- */
  function compile(expr, vars) {
    let s = expr.toUpperCase().replace(/\s+/g, ' ');
    s = s.replace(/\bXNOR\b/g, ' ~^ ').replace(/\bNAND\b/g, ' !& ').replace(/\bNOR\b/g, ' !| ');
    s = s.replace(/\bAND\b|·|\./g, ' & ').replace(/\bOR\b|\+/g, ' | ').replace(/\bXOR\b|⊕/g, ' ^ ').replace(/\bNOT\b|¬/g, ' ! ');
    // tokenize
    const toks = s.match(/~\^|!&|!\||[A-Z]+|[01]|[()&|^!']/g) || [];
    let i = 0;
    const peek = () => toks[i], eat = t => { if (toks[i] === t) { i++; return true; } return false; };
    function primary() {
      let node;
      if (eat('(')) { node = orx(); if (!eat(')')) throw new Error('Missing )'); }
      else if (eat('!')) { const x = primary(); node = e => 1 - x(e); }
      else { const t = toks[i++]; if (t === '0' || t === '1') { const v = +t; node = () => v; } else if (t && vars.includes(t)) node = e => e[t]; else throw new Error('Unknown symbol: ' + (t || 'end of expression')); }
      while (eat("'")) { const x = node; node = e => 1 - x(e); }
      return node;
    }
    function andx() { let l = primary(); for (;;) { if (eat('&')) { const r = primary(), L = l; l = e => L(e) & r(e); } else if (eat('!&')) { const r = primary(), L = l; l = e => 1 - (L(e) & r(e)); } else if (peek() && (vars.includes(peek()) || peek() === '(' || peek() === '!')) { const r = primary(), L = l; l = e => L(e) & r(e); } else return l; } }
    function xorx() { let l = andx(); for (;;) { if (eat('^')) { const r = andx(), L = l; l = e => L(e) ^ r(e); } else if (eat('~^')) { const r = andx(), L = l; l = e => 1 - (L(e) ^ r(e)); } else return l; } }
    function orx() { let l = xorx(); for (;;) { if (eat('|')) { const r = xorx(), L = l; l = e => L(e) | r(e); } else if (eat('!|')) { const r = xorx(), L = l; l = e => 1 - (L(e) | r(e)); } else return l; } }
    const f = orx(); if (i < toks.length) throw new Error('Unexpected: ' + toks[i]);
    return f;
  }
  function rowsFor(vars) { const n = vars.length, out = []; for (let k = 0; k < 2 ** n; k++) { const e = {}; vars.forEach((v, j) => e[v] = (k >> (n - 1 - j)) & 1); out.push(e); } return out; }
  function kmap(vars, col) {
    if (vars.length < 2 || vars.length > 4) return '';
    const gray = [0, 1, 3, 2];
    const rv = vars.slice(0, Math.floor(vars.length / 2)), cv = vars.slice(Math.floor(vars.length / 2));
    const rn = 2 ** rv.length, cn = 2 ** cv.length;
    const lab = (vs, k, n) => vs.length === 1 ? String(k) : gray[k].toString(2).padStart(2, '0');
    let html = `<table class="t center" style="width:auto"><tr><th>${rv.join('')} \\ ${cv.join('')}</th>${Array.from({ length: cn }, (_, j) => `<th>${lab(cv, j)}</th>`).join('')}</tr>`;
    for (let r = 0; r < rn; r++) {
      html += `<tr><th>${lab(rv, r)}</th>`;
      for (let cI = 0; cI < cn; cI++) {
        const rbits = rv.length === 1 ? r : gray[r], cbits = cv.length === 1 ? cI : gray[cI];
        const idx = (rbits << cv.length) | cbits;
        html += `<td style="${col[idx] ? 'background:color-mix(in srgb,var(--c) 25%,#fff);font-weight:900' : ''}">${col[idx]}</td>`;
      }
      html += '</tr>';
    }
    return html + '</table>';
  }
  R('truth', {
    kind: 'Logic detective',
    render(body, c, api) {
      const vars = c.vars || ['A', 'B', 'C'];
      if (c.q) body.append(h('p', { class: 'prompt', html: c.q }));
      const inp = h('input', { class: 'inp', style: 'width:100%;font-family:var(--font-mono)', value: c.start || '', placeholder: 'e.g. (A AND B) OR NOT C', 'aria-label': 'Boolean expression' });
      const out = h('div', { class: 'twocol' }); const f = window.W.feedback(body);
      const target = c.target ? rowsFor(vars).map(e => compile(c.target, vars)(e)) : null;
      const draw = () => {
        let col;
        try { const fn = compile(inp.value || '0', vars); col = rowsFor(vars).map(e => fn(e)); inp.classList.remove('no'); }
        catch (e) { inp.classList.add('no'); out.innerHTML = `<p style="color:var(--bad)">${esc(e.message)}</p>`; return; }
        const rows = rowsFor(vars).map((e, k) => vars.map(v => e[v]).concat(col[k], target ? [target[k] === col[k] ? `<span style="color:var(--good)">${target[k]} ✓</span>` : `<span style="color:var(--bad)">${target[k]} ✗</span>`] : []));
        out.innerHTML = `<div>${window.table(vars.concat(['Q'], target ? ['Target'] : []), rows, 'center')}</div><div><p style="font-weight:800;margin-bottom:4px">Karnaugh map of Q</p>${kmap(vars, col)}<p style="font-size:.82rem;color:var(--ink-3)">Shaded cells are 1s. Rows and columns use Gray code (only one bit changes between neighbours), so adjacent 1s can be grouped in 1s, 2s, 4s or 8s.</p></div>`;
        if (target && col.every((x, k) => x === target[k]) && inp.value.trim()) {
          const len = inp.value.replace(/\s+/g, '').length;
          if (!c.maxLen || len <= c.maxLen) { window.W.say(f, true, '✅ ' + (c.why || 'Your expression produces exactly the target output!')); api.done(); }
          else window.W.say(f, false, `🧮 Correct output! But can you make it shorter? (Yours has ${len} characters; Mira managed ${c.maxLen} or fewer.)`);
        } else if (!target && inp.value.trim()) api.done();
      };
      inp.addEventListener('input', draw);
      body.append(h('label', { style: 'font-weight:800;font-size:.85rem' }, 'Your Boolean expression (use AND, OR, NOT, XOR, NAND, NOR, XNOR and brackets):'), inp, out);
      draw();
    }
  });

  /* ---------- Fetch–decode–execute CPU simulator ---------- */
  R('fde', {
    kind: 'CPU simulator',
    render(body, c, api) {
      const prog = c.program || [['LOAD', 5], ['ADD', 6], ['STORE', 7], ['HALT', 0], null, 12, 30, 0];
      let mem, reg, steps, si, halted;
      const fmt = x => x == null ? 'empty' : Array.isArray(x) ? x[0] + (x[0] === 'HALT' ? '' : ' ' + x[1]) : String(x);
      const reset = () => { mem = prog.map(x => Array.isArray(x) ? x.slice() : x); reg = { PC: 0, MAR: null, MDR: null, IR: null, ACC: 0 }; halted = false; plan(); draw([]); log.innerHTML = '<span class="muted">Press “Next micro-step” to start the cycle.</span>'; };
      let queue = [];
      function plan() { queue = []; }
      function nextSteps() {
        const s = [];
        s.push({ ph: 'FETCH', txt: 'Copy the Program Counter into the MAR. The address travels on the <b>address bus</b>.', do: () => { reg.MAR = reg.PC; return ['PC', 'MAR']; } });
        s.push({ ph: 'FETCH', txt: 'The control unit sends a <b>read</b> signal on the control bus. Memory sends the contents of that address along the <b>data bus</b> into the MDR.', do: () => { reg.MDR = mem[reg.MAR]; return ['MDR', 'm' + reg.MAR]; } });
        s.push({ ph: 'FETCH', txt: 'The instruction is copied from the MDR into the Instruction Register, and the PC is incremented so it points at the next instruction.', do: () => { reg.IR = reg.MDR; reg.PC++; return ['IR', 'PC']; } });
        s.push({ ph: 'DECODE', txt: () => `The Control Unit decodes <b>${fmt(reg.IR)}</b>: opcode <b>${reg.IR[0]}</b>${reg.IR[0] !== 'HALT' ? `, operand (address) <b>${reg.IR[1]}</b>` : ''}.`, do: () => ['IR'] });
        return s;
      }
      function execSteps() {
        const [op, ad] = reg.IR;
        if (op === 'LOAD') return [{ ph: 'EXECUTE', txt: `Put operand address ${ad} into the MAR, read memory, then copy the MDR value into the Accumulator.`, do: () => { reg.MAR = ad; reg.MDR = mem[ad]; reg.ACC = reg.MDR; return ['MAR', 'MDR', 'ACC', 'm' + ad]; } }];
        if (op === 'ADD') return [{ ph: 'EXECUTE', txt: `Fetch the value at address ${ad} into the MDR. The <b>ALU</b> adds it to the Accumulator.`, do: () => { reg.MAR = ad; reg.MDR = mem[ad]; reg.ACC = reg.ACC + reg.MDR; return ['MAR', 'MDR', 'ACC', 'm' + ad]; } }];
        if (op === 'SUB') return [{ ph: 'EXECUTE', txt: `Fetch the value at address ${ad}. The <b>ALU</b> subtracts it from the Accumulator.`, do: () => { reg.MAR = ad; reg.MDR = mem[ad]; reg.ACC = reg.ACC - reg.MDR; return ['MAR', 'MDR', 'ACC', 'm' + ad]; } }];
        if (op === 'STORE') return [{ ph: 'EXECUTE', txt: `Put address ${ad} in the MAR and the Accumulator value in the MDR. A <b>write</b> signal on the control bus stores it in memory.`, do: () => { reg.MAR = ad; reg.MDR = reg.ACC; mem[ad] = reg.ACC; return ['MAR', 'MDR', 'm' + ad]; } }];
        return [{ ph: 'EXECUTE', txt: 'HALT: the program stops. 🎉', do: () => { halted = true; return []; } }];
      }
      const regBox = h('div', { class: 'regs' }), memBox = h('div', { class: 'mem' }), log = h('div', { class: 'readout', style: 'font-family:var(--font-body);white-space:normal;min-height:60px' });
      const phase = h('div', { class: 'chips' }, ...['FETCH', 'DECODE', 'EXECUTE'].map(p => h('span', { class: 'chip', 'data-p': p }, p)));
      function draw(flash) {
        regBox.innerHTML = ''; Object.entries(reg).forEach(([k, v]) => regBox.append(h('div', { class: 'reg' + (flash.includes(k) ? ' flash' : '') }, h('small', {}, { PC: 'Program Counter', MAR: 'Mem Address Reg', MDR: 'Mem Data Reg', IR: 'Instruction Reg', ACC: 'Accumulator' }[k] + ' · ' + k), h('b', {}, fmt(v)))));
        memBox.innerHTML = ''; mem.forEach((v, i) => memBox.append(h('div', { class: flash.includes('m' + i) ? 'flash' : '', style: reg.PC === i && !halted ? 'box-shadow:0 0 0 2px var(--c) inset' : '' }, h('small', {}, 'addr ' + i + (reg.PC === i && !halted ? ' ◀ PC' : '')), fmt(v))));
      }
      const step = () => {
        if (halted) { toast('Program finished. Press Restart to run it again.'); return; }
        if (!queue.length) queue = reg.IR && reg._needExec ? execSteps() : nextSteps();
        const s = queue.shift();
        if (s.ph === 'DECODE') reg._needExec = true;
        if (s.ph === 'EXECUTE') reg._needExec = false;
        const fl = s.do();
        $$('.chip', phase).forEach(x => x.classList.toggle('sel', x.dataset.p === s.ph));
        draw(fl); delete reg._needExec_vis;
        log.innerHTML = `<b>${s.ph}:</b> ${typeof s.txt === 'function' ? s.txt() : s.txt}`;
        if (halted) api.done('The CPU ran your whole program! 🖥️');
      };
      const visibleReg = () => { const r = Object.assign({}, reg); delete r._needExec; return r; };
      const origDraw = draw; draw = fl => { const keep = reg; reg = visibleReg(); origDraw(fl); reg = keep; };
      if (c.q) body.append(h('p', { class: 'prompt', html: c.q }));
      body.append(phase, h('p', { style: 'margin:.2em 0;font-weight:800' }, 'CPU registers'), regBox, h('p', { style: 'margin:.2em 0;font-weight:800' }, 'Main memory (RAM)'), memBox, log,
        h('div', { class: 'row' }, h('button', { class: 'btn small mod', onclick: step }, 'Next micro-step ▶'), btn('Restart ↺', reset)));
      reset();
    }
  });

  /* ---------- Cache hit/miss simulator ---------- */
  R('cache', {
    kind: 'Cache experiment',
    render(body, c, api) {
      const seq = c.seq || [1, 2, 3, 1, 2, 4, 1, 2, 5, 1, 2, 3];
      let size = 2; const triedSizes = new Set();
      if (c.q) body.append(h('p', { class: 'prompt', html: c.q }));
      const out = h('div'); const ctl = h('label', {}, 'Cache slots: ', h('input', { type: 'range', min: 1, max: 5, value: 2, oninput: e => { size = +e.target.value; e.target.nextSibling.textContent = ' ' + size; run(); } }), ' 2');
      function run() {
        const cache = []; let hits = 0; const rows = [];
        seq.forEach(addr => {
          const hit = cache.includes(addr);
          if (hit) { hits++; cache.splice(cache.indexOf(addr), 1); cache.push(addr); }
          else { if (cache.length >= size) cache.shift(); cache.push(addr); }
          rows.push(`<div style="text-align:center;padding:6px;border-radius:10px;background:${hit ? '#dcfce7' : '#fee2e2'}"><b>${addr}</b><br><small>${hit ? 'HIT ⚡' : 'MISS 🐢'}</small><br><small style="font-family:var(--font-mono);font-size:.7rem">[${cache.join(',')}]</small></div>`);
        });
        const t = hits * 1 + (seq.length - hits) * 100;
        out.innerHTML = `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(64px,1fr));gap:6px">${rows.join('')}</div><div class="big-readout" style="margin-top:12px"><div><b>${hits}/${seq.length}</b><small>hit rate ${Math.round(100 * hits / seq.length)}%</small></div><div><b>${t} ns</b><small>total wait (1 ns hit, 100 ns miss)</small></div></div>`;
        triedSizes.add(size); if (triedSizes.size >= 3) api.done('Experiment complete: bigger cache, more hits! 🧪');
      }
      body.append(h('div', { class: 'controls' }, ctl), h('p', { style: 'font-size:.85rem;color:var(--ink-3);margin:.3em 0' }, 'Memory addresses the CPU asks for, in order. When the cache is full, the least recently used item is evicted.'), out);
      run();
    }
  });

  /* ---------- Run-length encoding ---------- */
  R('rle', {
    kind: 'Compression lab',
    render(body, c, api) {
      if (c.q) body.append(h('p', { class: 'prompt', html: c.q }));
      const inp = h('input', { class: 'inp', style: 'width:100%;font-family:var(--font-mono)', value: c.start || 'WWWWWWWWBBBWWWWWWWWWWWWBBBBBBBBB' });
      const out = h('div', { class: 'readout' }); let tries = new Set();
      const enc = s => { let o = '', i = 0; while (i < s.length) { let j = i; while (j < s.length && s[j] === s[i]) j++; o += (j - i) + s[i]; i = j; } return o; };
      const draw = () => {
        const s = inp.value, e = enc(s); const ratio = s.length ? Math.round(100 * e.length / s.length) : 0;
        out.innerHTML = `Original (${s.length} chars):   ${esc(s)}\nRLE encoded (${e.length} chars): ${esc(e)}\nSize after compression: ${ratio}% of original ${ratio < 100 ? '🎉 smaller!' : ratio > 100 ? '😬 BIGGER! RLE hates variety.' : ''}`;
        if (s.length > 3) tries.add(ratio < 100 ? 'win' : 'lose');
        if (tries.size === 2) api.done('You found strings RLE loves AND hates. That’s real insight! 🔍');
      };
      inp.addEventListener('input', draw);
      body.append(inp, out, h('div', { class: 'row' }, ...['AAAAAAAAAAAABBBBBBBBBBBBCCCCCCCC', 'HELLO WORLD', '0000000000000001111111111111111'].map(s => btn(s.length > 14 ? s.slice(0, 12) + '…' : s, () => { inp.value = s; draw(); }))),
        h('p', { style: 'font-size:.85rem;color:var(--ink-3)' }, 'Mission: find one string that shrinks and one that grows. What is the difference?'));
      draw();
    }
  });

  /* ---------- Pixel art: images in binary ---------- */
  R('pixels', {
    kind: 'Pixel lab',
    render(body, c, api) {
      const N = 8; let depth = 1; const pal = { 1: ['#ffffff', '#24213a'], 2: ['#ffffff', '#FF6B6B', '#3A9BFF', '#24213a'] };
      const grid = Array(N * N).fill(0); let cur = 1; let changed = 0;
      if (c.q) body.append(h('p', { class: 'prompt', html: c.q }));
      const g = h('div', { style: `display:grid;grid-template-columns:repeat(${N},1fr);gap:2px;width:min(280px,100%);aspect-ratio:1;background:var(--line);padding:2px;border-radius:10px;touch-action:none` });
      const codes = h('div', { class: 'readout' }); const palBox = h('div', { class: 'chips' }); const info = h('div', { class: 'big-readout' });
      const draw = () => {
        [...g.children].forEach((d, i) => d.style.background = pal[depth][grid[i] % pal[depth].length]);
        const bitsPer = depth; const rows = [];
        for (let r = 0; r < N; r++) rows.push(grid.slice(r * N, r * N + N).map(v => (v % pal[depth].length).toString(2).padStart(bitsPer, '0')).join(' '));
        codes.textContent = rows.join('\n');
        info.innerHTML = `<div><b>${N}×${N}</b><small>resolution</small></div><div><b>${depth} bit</b><small>colour depth (${2 ** depth} colours)</small></div><div><b>${N * N * depth} bits</b><small>= ${N * N * depth / 8} bytes</small></div>`;
        palBox.innerHTML = ''; pal[depth].forEach((col, i) => palBox.append(h('button', { class: 'chip' + (cur === i ? ' sel' : ''), onclick: () => { cur = i; draw(); } }, h('span', { style: `display:inline-block;width:14px;height:14px;border-radius:4px;border:1px solid #999;background:${col}` }), ' ' + i.toString(2).padStart(depth, '0'))));
      };
      let painting = false;
      for (let i = 0; i < N * N; i++) { const d = h('div', { style: 'cursor:pointer' }); d.addEventListener('pointerdown', e => { painting = true; grid[i] = cur; changed++; draw(); }); d.addEventListener('pointerenter', () => { if (painting) { grid[i] = cur; changed++; draw(); } }); g.append(d); }
      document.addEventListener('pointerup', () => { painting = false; if (changed > 8) api.done('Pixel artist! Every image is just numbers. 🎨'); });
      body.append(h('div', { class: 'twocol', style: 'align-items:start' }, h('div', {}, g, h('div', { class: 'row' }, h('span', { style: 'font-weight:800;font-size:.85rem' }, 'Colour depth:'), btn('1-bit', () => { depth = 1; cur = Math.min(cur, 1); draw(); }), btn('2-bit', () => { depth = 2; draw(); })), palBox), h('div', {}, h('p', { style: 'font-weight:800;margin:0' }, 'What the computer stores:'), codes, info)));
      draw();
    }
  });

  /* ---------- CPU scheduling simulator ---------- */
  R('sched', {
    kind: 'Scheduler simulator',
    render(body, c, api) {
      const procs = c.procs || [['Music', 0, 5, 2], ['Game', 1, 8, 1], ['Chat', 2, 2, 3], ['Backup', 3, 4, 4]];
      const colors = ['#FF6B6B', '#3A9BFF', '#22C55E', '#F59E0B', '#9B5DE5', '#EC4899'];
      let algo = 'FCFS', q = 2; const tried = new Set();
      if (c.q) body.append(h('p', { class: 'prompt', html: c.q }));
      const tbl = h('div', { html: window.table(['Process', 'Arrives at', 'CPU time needed', 'Priority (1 = highest)'], procs.map((p, i) => [`<span style="color:${colors[i]};font-weight:900">■</span> ${p[0]}`, p[1], p[2], p[3]]), 'center') });
      const gantt = h('div', { class: 'gantt' }); const stats = h('div', { class: 'readout' });
      const chips = h('div', { class: 'chips' });
      const qctl = h('label', {}, 'Round-robin time slice: ', h('input', { type: 'range', min: 1, max: 5, value: 2, oninput: e => { q = +e.target.value; e.target.nextSibling.textContent = ' ' + q; run(); } }), ' 2');
      function run() {
        const P = procs.map((p, i) => ({ n: p[0], at: p[1], bt: p[2], pr: p[3], rem: p[2], i, fin: 0 }));
        const segs = []; let t = 0; const add = (i, d) => { const last = segs[segs.length - 1]; if (last && last.i === i) last.d += d; else segs.push({ i, d, t }); t += d; };
        if (algo === 'RR') {
          const queue = []; let arrived = 0; const sorted = P.slice().sort((a, b) => a.at - b.at);
          const admit = () => { while (arrived < sorted.length && sorted[arrived].at <= t) queue.push(sorted[arrived++]); };
          admit();
          while (P.some(p => p.rem > 0)) {
            if (!queue.length) { add(-1, 1); admit(); continue; }
            const p = queue.shift(); const d = Math.min(q, p.rem); add(p.i, d); p.rem -= d; admit();
            if (p.rem > 0) queue.push(p); else p.fin = t;
          }
        } else {
          while (P.some(p => p.rem > 0)) {
            const ready = P.filter(p => p.at <= t && p.rem > 0);
            if (!ready.length) { add(-1, 1); continue; }
            const p = algo === 'FCFS' ? ready.sort((a, b) => a.at - b.at)[0] : ready.sort((a, b) => a.pr - b.pr || a.at - b.at)[0];
            add(p.i, p.rem); p.rem = 0; p.fin = t;
          }
        }
        gantt.innerHTML = segs.map(s => `<div style="width:${s.d * 34}px;background:${s.i < 0 ? '#ccc' : colors[s.i]}">${s.i < 0 ? 'idle' : P[s.i].n}<small>${s.t}</small></div>`).join('') + `<div style="width:2px;background:transparent"><small style="left:-2px">${t}</small></div>`;
        const waits = P.map(p => p.fin - p.at - p.bt), avg = (waits.reduce((a, b) => a + b, 0) / P.length).toFixed(2);
        stats.textContent = P.map((p, k) => `${p.n.padEnd(8)} finished at ${String(p.fin).padStart(2)}  waited ${waits[k]}`).join('\n') + `\nAverage waiting time: ${avg}   ·   Context switches: ${segs.filter(s => s.i >= 0).length - 1}`;
        tried.add(algo); if (tried.size >= 3) api.done('Three schedulers compared. You are now an OS architect! 🗓️');
      }
      [['FCFS', 'First come, first served'], ['RR', 'Round robin'], ['PRI', 'Priority']].forEach(([k, l]) => chips.append(h('button', { class: 'chip' + (k === algo ? ' sel' : ''), onclick: e => { algo = k; $$('.chip', chips).forEach(x => x.classList.remove('sel')); e.currentTarget.classList.add('sel'); run(); } }, l)));
      body.append(tbl, chips, h('div', { class: 'controls' }, qctl), gantt, h('div', { style: 'height:16px' }), stats);
      run();
    }
  });

  /* ---------- Polling vs interrupts ---------- */
  R('irq', {
    kind: 'Polling vs interrupts',
    render(body, c, api) {
      let interval = 5; const runs = new Set();
      if (c.q) body.append(h('p', { class: 'prompt', html: c.q }));
      const events = c.events || [3, 4, 17, 31, 32, 33, 58, 74, 90];
      const svg = h('div'); const out = h('div', { class: 'big-readout' });
      const ctl = h('label', {}, 'Polling: check every ', h('input', { type: 'range', min: 1, max: 20, value: 5, oninput: e => { interval = +e.target.value; e.target.nextSibling.textContent = ' ' + interval + ' ms'; draw(); } }), ' 5 ms');
      function draw() {
        const W = 600, T = 100; let checks = 0, lat = 0;
        let marks = '';
        for (let t = 0; t <= T; t += interval) { checks++; marks += `<line x1="${t * 6}" y1="20" x2="${t * 6}" y2="40" stroke="#3A9BFF" stroke-width="2"/>`; }
        let evm = ''; events.forEach(e => { const seen = Math.ceil(e / interval) * interval; lat += seen - e; evm += `<circle cx="${e * 6}" cy="62" r="6" fill="#FF6B6B"/><line x1="${e * 6}" y1="62" x2="${seen * 6}" y2="30" stroke="#FF6B6B" stroke-dasharray="3 3"/>`; });
        svg.innerHTML = `<svg viewBox="-10 0 ${W + 20} 90" class="canvas"><text x="0" y="14" font-size="11" fill="#3A9BFF">CPU polls (blue ticks)</text>${marks}<text x="0" y="86" font-size="11" fill="#FF6B6B">Key presses (red) and when the CPU notices them</text>${evm}<line x1="0" y1="62" x2="${W}" y2="62" stroke="#ddd"/></svg>`;
        out.innerHTML = `<div><b>${checks}</b><small>polling checks</small></div><div><b>${checks - events.length}</b><small>wasted checks</small></div><div><b>${(lat / events.length).toFixed(1)} ms</b><small>avg delay (polling)</small></div><div><b>${events.length}</b><small>interrupts needed</small></div><div><b>~0 ms</b><small>delay with interrupts</small></div>`;
        runs.add(interval); if (runs.size >= 3) api.done('Trade-off discovered: fast polling wastes CPU, slow polling adds delay! ⚖️');
      }
      body.append(h('div', { class: 'controls' }, ctl), svg, out); draw();
    }
  });

  /* ---------- Pipelining ---------- */
  R('pipeline', {
    kind: 'Pipeline visualizer',
    render(body, c, api) {
      let on = false; const seen = new Set(); const n = 5;
      const stages = ['F', 'D', 'E', 'W'], cols = ['#FF6B6B', '#F59E0B', '#22C55E', '#3A9BFF'];
      if (c.q) body.append(h('p', { class: 'prompt', html: c.q }));
      const out = h('div', { style: 'overflow-x:auto' }); const info = h('div', { class: 'readout' });
      function draw() {
        const total = on ? stages.length + n - 1 : stages.length * n;
        let html = `<table class="t center" style="width:auto"><tr><th>Instr</th>${Array.from({ length: total }, (_, i) => `<th>${i + 1}</th>`).join('')}</tr>`;
        for (let k = 0; k < n; k++) {
          html += `<tr><th>I${k + 1}</th>`;
          for (let t = 0; t < total; t++) { const s = on ? t - k : t - k * stages.length; html += `<td style="${s >= 0 && s < 4 ? `background:${cols[s]};color:#fff;font-weight:900` : ''}">${s >= 0 && s < 4 ? stages[s] : ''}</td>`; }
          html += '</tr>';
        }
        out.innerHTML = html + '</table>';
        info.textContent = `${on ? 'WITH' : 'WITHOUT'} pipelining: ${n} instructions take ${total} clock cycles.  (F = fetch, D = decode, E = execute, W = write back)`;
        seen.add(on); if (seen.size === 2) api.done('Pipelining speed-up spotted! 🏎️');
      }
      body.append(h('div', { class: 'row' }, btn('Without pipelining', () => { on = false; draw(); }), btn('With pipelining', () => { on = true; draw(); }, 'mod')), out, info); draw();
    }
  });

  /* ---------- Thermostat: open vs closed loop ---------- */
  R('thermo', {
    kind: 'Control system simulator',
    render(body, c, api) {
      let closed = true, target = 22; const seen = new Set();
      if (c.q) body.append(h('p', { class: 'prompt', html: c.q }));
      const cv = h('canvas', { width: 640, height: 240 });
      const ctl = h('div', { class: 'controls' },
        h('label', {}, 'Set point: ', h('input', { type: 'range', min: 16, max: 28, value: 22, oninput: e => { target = +e.target.value; e.target.nextSibling.textContent = ' ' + target + '°C'; sim(); } }), ' 22°C'),
        btn('Closed loop (with feedback)', () => { closed = true; sim(); }, 'mod'), btn('Open loop (timer only)', () => { closed = false; sim(); }));
      const info = h('div', { class: 'readout' });
      function sim() {
        const ctx = cv.getContext('2d'); const W = cv.width, H = cv.height; ctx.clearRect(0, 0, W, H);
        let T = 18; const pts = [], heat = []; let on = false;
        for (let t = 0; t < 120; t++) {
          const outside = 10 + 6 * Math.sin(t / 19) - (t > 60 && t < 80 ? 6 : 0);
          if (closed) { if (T < target - .5) on = true; else if (T > target + .5) on = false; }
          else on = (t % 20) < 11;
          T += (on ? 0.55 : 0) - 0.03 * (T - outside);
          pts.push(T); heat.push(on);
        }
        const y = v => H - 20 - (v - 8) * (H - 40) / 22;
        ctx.fillStyle = '#fff4e5'; heat.forEach((o, t) => { if (o) ctx.fillRect(t * W / 120, 0, W / 120 + 1, H); });
        ctx.strokeStyle = '#22c55e'; ctx.setLineDash([6, 4]); ctx.beginPath(); ctx.moveTo(0, y(target)); ctx.lineTo(W, y(target)); ctx.stroke(); ctx.setLineDash([]);
        ctx.strokeStyle = '#FF6B6B'; ctx.lineWidth = 3; ctx.beginPath(); pts.forEach((v, t) => t ? ctx.lineTo(t * W / 120, y(v)) : ctx.moveTo(0, y(v))); ctx.stroke(); ctx.lineWidth = 1;
        ctx.fillStyle = '#7a7697'; ctx.font = '12px Nunito'; ctx.fillText('Room temperature (red) vs set point (green). Shaded = heater on. A cold snap hits in the middle.', 8, 14);
        const err = pts.slice(20).reduce((a, v) => a + Math.abs(v - target), 0) / (pts.length - 20);
        info.textContent = `${closed ? 'CLOSED LOOP: the sensor measures temperature and the controller compares it with the set point (feedback).' : 'OPEN LOOP: the heater follows a timer and never checks the room.'}\nAverage distance from set point: ${err.toFixed(1)} °C`;
        seen.add(closed); if (seen.size === 2) api.done('You saw why feedback matters! 🌡️');
      }
      body.append(ctl, cv, info); sim();
    }
  });
})();
