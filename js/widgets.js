/* Activity library + block renderer */
(function () {
  'use strict';
  const { Store, h, esc, shuffle, toast, pick, cheers, oops, $, $$ } = window.Q;
  const REG = {};
  const KIND = { quiz: 'Test your hunch', multi: 'Spot them all', order: 'Put it in order', match: 'Match up', bins: 'Sort the evidence', fill: 'Crack the code', reveal: 'Predict, then peek', reflect: 'Reflect', code: 'Code lab', sql: 'SQL sandbox', cards: 'Flip cards', bug: 'Find the bug', explore: 'Explore' };

  function register(type, def) { REG[type] = def; }

  /* An activity frame with header, done tick, reset button */
  function frame(cfg, caseId, rerender) {
    const fid = caseId + '/' + cfg.id;
    const def = REG[cfg.w];
    const kind = cfg.kind || def.kind || KIND[cfg.w] || 'Activity';
    const box = h('section', { class: 'act' + (cfg.w === 'reflect' ? ' reflect' : '') + (Store.isDone(fid) ? ' done' : Store.isParked(fid) ? ' parked' : ''), 'data-fid': fid, 'aria-label': cfg.title ? kind + ': ' + cfg.title : kind });
    const head = h('div', { class: 'ahead' },
      h('span', { class: 'check', 'aria-hidden': 'true' }, '✓'),
      h('span', { class: 'kind' }, kind),
      h('span', { class: 'title' }, cfg.title || ''),
      h('span', { class: 'ptag' }, 'Parked'),
      h('button', { class: 'reset', title: 'Reset this activity', 'aria-label': 'Reset this activity', onclick: () => { Store.resetPrefix(fid); rerender(); toast('Activity reset. Fresh start! ↺'); } }, '↺'));
    const body = h('div', { class: 'abody' });
    box.append(head, body);
    const api = {
      id: fid, cfg,
      done(msg) {
        const first = Store.markDone(fid, cfg.title || kind);
        box.classList.add('done'); box.classList.remove('parked');
        if (first) { toast(msg || pick(cheers)); window.Q.confetti(50); document.dispatchEvent(new CustomEvent('act:done', { detail: { fid, caseId } })); }
      },
      isDone: () => Store.isDone(fid),
      park(msg) { Store.park(fid); box.classList.add('parked'); toast(msg); },
      isParked: () => Store.isParked(fid),
      wisdom(text) { if (text && Store.addWisdom(fid, cfg.title || kind, text)) toast(pick(oops)); },
      state: () => Store.getState(fid),
      setState: v => Store.setState(fid, v)
    };
    try { def.render(body, cfg, api); } catch (e) { console.error(e); body.textContent = 'Oops, this activity could not load.'; }
    Store.trailOpen(fid);
    return box;
  }

  /* Render a list of blocks into container */
  function renderBlocks(container, blocks, caseId) {
    blocks.forEach(b => {
      if (b == null) return;
      if (typeof b === 'string') { const d = h('div'); d.innerHTML = b; while (d.firstChild) container.append(d.firstChild); return; }
      if (b.w === 'code' && !b.id) { container.append(codeBlock(b, null)); return; }
      if (!REG[b.w]) { console.warn('Unknown widget', b.w); return; }
      const slot = h('div', { class: 'slot' });
      const draw = () => { slot.innerHTML = ''; slot.append(frame(b, caseId, draw)); paintSnips(slot); };
      draw();
      container.append(slot);
    });
    paintSnips(container);
  }
  // short code samples written into questions and prose: <code class="snip" data-lang="py">…</code>, one statement per line
  function paintSnips(root) { $$('.code-static, code.snip', root).forEach(el => { if (el.dataset.done) return; el.dataset.done = '1'; el.innerHTML = window.highlight(el.textContent, el.dataset.lang || 'py'); }); }

  /* the little “saved” note: it shows only what really happened, and a failure stays on screen */
  const NOT_SAVED = 'Good thinking, but this browser could not save it. See the note at the bottom.';
  const flashSaved = (el, ok) => { el.textContent = ok ? '✓ saved' : '⚠ not saved'; el.classList.toggle('bad', !ok); el.classList.add('on'); clearTimeout(el._t); if (ok) el._t = setTimeout(() => el.classList.remove('on'), 1200); };
  const feedback = (body) => { const f = h('div', { class: 'feedback', role: 'status', 'aria-live': 'polite' }); body.append(f); return f; };
  /* good: true (right), false (a try that was not right yet, which is counted) or null (just information, not counted) */
  const say = (f, good, html) => {
    f.className = 'feedback show ' + (good ? 'good' : 'bad'); f.innerHTML = html;
    if (good === false) { const a = f.closest('.act'); if (a && a.dataset.fid) Store.trailMiss(a.dataset.fid); }   // a try that was not right yet
  };

  /* ---------- quiz (single answer) ---------- */
  register('quiz', {
    render(body, c, api) {
      body.append(h('p', { class: 'prompt', html: c.q }));
      const opts = h('div', { class: 'opts' }); body.append(opts);
      const f = feedback(body);
      const order = c.keep ? c.options.map((_, i) => i) : shuffle(c.options.map((_, i) => i));
      order.forEach((i, k) => {
        const b = h('button', { class: 'opt', onclick: () => {
          $$('.opt', opts).forEach(o => o.classList.remove('wrong'));
          if (i === c.answer) {
            b.classList.add('right'); say(f, true, '✅ ' + (c.yes || c.why || 'Yes!')); api.done();
          } else {
            b.classList.add('wrong');
            const hint = (c.hints && c.hints[i]) || c.hint || 'Have another look at the clues above.';
            say(f, false, '🤔 ' + hint + '<br><span class="gem">💎 Wisdom gem saved to your Wisdom Book</span>');
            api.wisdom((c.why || c.yes || '') + ' ' + (c.hints && c.hints[i] ? '(Trap to avoid: ' + c.hints[i] + ')' : ''));
          }
        } }, h('span', { class: 'k' }, 'ABCDEFG'[k]), h('span', { html: c.options[i] }));
        opts.append(b);
      });
      if (api.isDone()) { const r = $$('.opt', opts)[order.indexOf(c.answer)]; r.classList.add('right'); say(f, true, '✅ ' + (c.yes || c.why || 'Solved earlier.')); }
    }
  });

  /* ---------- multi (select all that apply) ---------- */
  const txt = x => String(x).replace(/<[^>]+>/g, '');
  const LATER = '<br><span class="gem">💎 Crack it and this slip becomes a wisdom gem</span>';
  register('multi', {
    render(body, c, api) {
      body.append(h('p', { class: 'prompt', html: c.q + ' <small>(choose all that apply)</small>' }));
      const chips = h('div', { class: 'chips' }); body.append(chips);
      const sel = new Set(); const slips = new Set();
      c.options.forEach((o, i) => chips.append(h('button', { class: 'chip', 'aria-pressed': 'false', onclick: e => { const b = e.currentTarget; sel.has(i) ? sel.delete(i) : sel.add(i); b.classList.toggle('sel'); b.setAttribute('aria-pressed', String(sel.has(i))); b.classList.remove('ok', 'no'); } , html: o })));
      const f = feedback(body);
      body.append(h('div', { class: 'row' }, h('button', { class: 'btn small mod', onclick: () => {
        const ans = new Set(c.answers); let right = 0, wrong = 0;
        $$('.chip', chips).forEach((b, i) => { b.classList.remove('ok', 'no'); if (sel.has(i)) { if (ans.has(i)) { b.classList.add('ok'); right++; } else { b.classList.add('no'); wrong++; } } });
        if (right === ans.size && !wrong) { say(f, true, '✅ ' + c.why); if (slips.size) api.wisdom('Red herrings I fell for: ' + [...slips].map(i => '“' + txt(c.options[i]) + '”').join(', ') + '. ' + txt(c.why)); api.done(); }
        else { sel.forEach(i => { if (!ans.has(i)) slips.add(i); }); say(f, false, `🔍 You found ${right} of ${ans.size}${wrong ? `, and ${wrong} ${wrong > 1 ? 'are' : 'is'} a red herring (red)` : ''}. ${c.hint || 'Keep investigating!'}${LATER}`); }
      } }, 'Check my picks')));
      if (api.isDone()) { c.answers.forEach(i => $$('.chip', chips)[i].classList.add('ok')); say(f, true, '✅ ' + c.why); }
    }
  });

  /* ---------- order ---------- */
  register('order', {
    render(body, c, api) {
      let tries = 0;
      if (c.q) body.append(h('p', { class: 'prompt', html: c.q }));
      let items = api.isDone() ? c.items.slice() : shuffle(c.items);
      if (!api.isDone()) while (items.length > 1 && items.every((x, i) => x === c.items[i])) items = shuffle(c.items);
      const ol = h('ol', { class: 'orderlist' }); body.append(ol);
      let picked = -1;
      const draw = () => {
        ol.innerHTML = '';
        items.forEach((t, i) => ol.append(h('li', { class: (api.isDone() ? 'ok' : '') + (picked === i ? ' sel' : '') },
          h('span', { class: 'n' }, i + 1), h('span', { class: 't', html: t, onclick: () => { if (picked < 0) picked = i; else { [items[picked], items[i]] = [items[i], items[picked]]; picked = -1; } draw(); } }),
          h('button', { 'aria-label': 'Move up', onclick: () => { if (i > 0) { [items[i - 1], items[i]] = [items[i], items[i - 1]]; picked = -1; draw(); } } }, '▲'),
          h('button', { 'aria-label': 'Move down', onclick: () => { if (i < items.length - 1) { [items[i + 1], items[i]] = [items[i], items[i + 1]]; picked = -1; draw(); } } }, '▼'))));
      };
      draw();
      const f = feedback(body);
      body.append(h('p', { class: 'row', style: 'font-size:.8rem;color:var(--ink-3)' }, 'Tip: use ▲▼, or tap two steps to swap them.'));
      body.append(h('div', { class: 'row' }, h('button', { class: 'btn small mod', onclick: () => {
        const lis = $$('li', ol); let ok = 0;
        items.forEach((t, i) => { const good = t === c.items[i]; lis[i].classList.toggle('ok', good); if (good) ok++; });
        if (ok === items.length) { say(f, true, '✅ ' + (c.why || 'Perfect sequence!')); if (tries) api.wisdom((c.why ? txt(c.why) + ' ' : '') + 'It took me ' + (tries + 1) + ' tries to find the order: ' + c.items.map(txt).join(' → ')); api.done(); }
        else { tries++; say(f, false, `🧩 ${ok} of ${items.length} are in the right spot (they turned green). ${c.hint || 'Ask yourself: what must already be true before each step can happen?'}${LATER}`); }
      } }, 'Check order')));
      if (api.isDone()) say(f, true, '✅ ' + (c.why || 'Perfect sequence!'));
    }
  });

  /* ---------- match pairs ---------- */
  register('match', {
    render(body, c, api) {
      if (c.q) body.append(h('p', { class: 'prompt', html: c.q }));
      const L = c.pairs.map((p, i) => ({ t: p[0], i })), R = shuffle(c.pairs.map((p, i) => ({ t: p[1], i })));
      const grid = h('div', { class: 'matchgrid' }), lc = h('div', { class: 'col' }), rc = h('div', { class: 'col' });
      grid.append(lc, rc); body.append(grid);
      const f = feedback(body);
      let selL = null, solved = new Set(), misses = 0; const slips = [];
      const finish = () => { if (solved.size === c.pairs.length) { say(f, true, '✅ ' + (c.why || 'All matched. Great memory and reasoning!')); if (slips.length) api.wisdom(slips.slice(0, 3).map(([l, r]) => '“' + txt(c.pairs[l][0]) + '” is ' + txt(c.pairs[l][1]) + ', not ' + txt(c.pairs[r][1])).join('. ') + '.' + (c.why ? ' ' + txt(c.why) : '')); api.done(); } };
      L.forEach(o => lc.append(h('button', { class: 'mitem', 'data-i': o.i, html: o.t, onclick: e => { if (solved.has(o.i)) return; $$('.mitem', lc).forEach(x => x.classList.remove('sel')); e.currentTarget.classList.add('sel'); selL = o.i; } })));
      R.forEach(o => rc.append(h('button', { class: 'mitem', 'data-i': o.i, html: o.t, onclick: e => {
        if (selL == null || solved.has(o.i)) { if (selL == null) toast('First tap an item on the left 👈'); return; }
        const b = e.currentTarget, lb = $(`.mitem[data-i="${selL}"]`, lc);
        if (o.i === selL) { solved.add(o.i); b.classList.add('ok'); lb.classList.add('ok'); lb.classList.remove('sel'); selL = null; f.className = 'feedback'; finish(); }
        else { misses++; b.classList.add('wrong'); setTimeout(() => b.classList.remove('wrong'), 400); if (!slips.some(x => x[0] === selL)) slips.push([selL, o.i]); say(f, false, '🤔 Not a match. ' + (c.hint || 'Think about what each one is <em>for</em>.') + LATER); }
      } })));
      if (api.isDone()) { $$('.mitem', grid).forEach(b => b.classList.add('ok')); c.pairs.forEach((_, i) => solved.add(i)); say(f, true, '✅ ' + (c.why || 'All matched.')); }
    }
  });

  /* ---------- sort into bins ---------- */
  register('bins', {
    render(body, c, api) {
      if (c.q) body.append(h('p', { class: 'prompt', html: c.q }));
      const pool = h('div', { class: 'chips' }); body.append(pool);
      const bins = h('div', { class: 'bins' }); body.append(bins);
      const f = feedback(body);
      let sel = null; const place = {}; const slips = {};
      const items = shuffle(c.items.map((it, i) => ({ t: it[0], b: it[1], i })));
      const chipFor = it => h('button', { class: 'chip', 'data-i': it.i, html: it.t, onclick: e => { e.stopPropagation(); $$('.chip', body).forEach(x => x.classList.remove('sel')); sel = it.i; e.currentTarget.classList.add('sel'); } });
      items.forEach(it => pool.append(chipFor(it)));
      c.bins.forEach((name, bi) => bins.append(h('div', { class: 'bin', role: 'button', tabindex: '0', onclick: e => {
        if (sel == null) return; const chip = $(`.chip[data-i="${sel}"]`, body); chip.classList.remove('sel', 'ok', 'no'); e.currentTarget.append(chip); place[sel] = bi; sel = null;
      }, onkeydown: e => { if (e.key === 'Enter') e.currentTarget.click(); } }, h('b', { html: name }))));
      body.append(h('div', { class: 'row' }, h('button', { class: 'btn small mod', onclick: () => {
        let ok = 0, wrong = [];
        c.items.forEach((it, i) => { const chip = $(`.chip[data-i="${i}"]`, body); chip.classList.remove('ok', 'no'); if (place[i] === undefined) return; if (place[i] === it[1]) { chip.classList.add('ok'); ok++; } else { chip.classList.add('no'); wrong.push(it); if (slips[i] === undefined) slips[i] = place[i]; } });
        if (ok === c.items.length) { say(f, true, '✅ ' + (c.why || 'Everything is in the right place!')); const ks = Object.keys(slips); if (ks.length) api.wisdom(ks.slice(0, 3).map(i => '“' + txt(c.items[i][0]) + '” belongs under ' + txt(c.bins[c.items[i][1]]) + ', not ' + txt(c.bins[slips[i]]) + (c.items[i][2] ? ' (' + txt(c.items[i][2]) + ')' : '')).join('. ') + '.' + (c.why ? ' ' + txt(c.why) : '')); api.done(); }
        else { const left = c.items.length - ok - wrong.length; say(f, false, `🔎 ${ok} correct${wrong.length ? `, ${wrong.length} in the wrong bin (red)` : ''}${left ? `, ${left} still to place` : ''}. Tap a chip, then a bin, to move it.${wrong.length && wrong[0][2] ? '<br>💡 Clue for “' + wrong[0][0] + '”: ' + wrong[0][2] : ''}${wrong.length ? LATER : ''}`); }
      } }, 'Check bins')));
      if (api.isDone()) { c.items.forEach((it, i) => { const chip = $(`.chip[data-i="${i}"]`, body); chip.classList.add('ok'); bins.children[it[1]].append(chip); }); say(f, true, '✅ ' + (c.why || 'Sorted!')); }
    }
  });

  /* ---------- fill in answers ---------- */
  const norm = (s, c) => { s = String(s).trim(); if (!c.caseSensitive) s = s.toLowerCase(); return s.replace(/\s+/g, c.keepSpaces ? ' ' : ''); };
  register('fill', {
    render(body, c, api) {
      const fresh = (window.FRESH || {})[api.id];
      /* one set of blanks with its Check button; `right` is called when every blank is correct */
      const round = (box, d, right) => {
        if (d.q) box.append(h('p', { class: 'prompt', html: d.q }));
        const grid = h('div', { class: 'fillgrid' }); box.append(grid);
        const inputs = d.blanks.map(b => { const inp = h('input', { class: 'inp', 'aria-label': b[0].replace(/<[^>]+>/g, ''), autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', inputmode: b[2] || 'text' }); grid.append(h('label', { html: b[0] }), inp); return inp; });
        const row = h('div', { class: 'row' }), f = feedback(box), slips = new Set(); f.before(row);
        const check = () => {
          let ok = 0; const near = [];
          /* a blank can carry hints for likely slips: [label, answers, input mode, { 'slip': 'hint' }] */
          d.blanks.forEach((b, i) => { const k = Object.keys(b[3] || {}).find(x => norm(x, d) === norm(inputs[i].value, d)); if (k) near.push(b[3][k]); });
          d.blanks.forEach((b, i) => { const ans = [].concat(b[1]).map(a => norm(a, d)); const good = ans.includes(norm(inputs[i].value, d)); inputs[i].classList.toggle('ok', good); inputs[i].classList.toggle('no', !good && inputs[i].value !== ''); if (good) ok++; else if (inputs[i].value !== '') slips.add(i); });
          if (ok === d.blanks.length) right(f, slips);
          else say(f, false, `🔐 ${ok} of ${d.blanks.length} correct (the red ones need another look). ${near.join(' ') || d.hint || 'Work it out on paper, one step at a time.'}${LATER}`);
        };
        inputs.forEach(i => i.addEventListener('keydown', e => { if (e.key === 'Enter') check(); }));
        row.append(h('button', { class: 'btn small mod', onclick: check }, 'Check'));
        return { f, row, show: cls => d.blanks.forEach((b, i) => { inputs[i].value = [].concat(b[1])[0]; inputs[i].classList.remove('no'); inputs[i].classList.toggle('ok', !!cls); }) };
      };
      const main = round(body, c, (f, slips) => {
        if (Store.assisted(api.id)) { reviewed(); return; }
        say(f, true, '✅ ' + (c.why || 'Cracked it!'));
        if (slips.size) api.wisdom('I slipped on: ' + [...slips].map(i => txt(c.blanks[i][0]) + ' = ' + [].concat(c.blanks[i][1])[0]).join('; ') + '.' + (c.why ? ' ' + txt(c.why) : ''));
        api.done();
      });
      /* After "Show me" the activity counts as taken part in, and its record says that the answer was shown.
         Solving a fresh question of the same kind is what makes it the learner's own. */
      let extra = null;
      function reviewed() {
        say(main.f, null, '👀 <b>Reviewed with the answer.</b> ' + (c.why || '') + (fresh ? ' Now make it yours: solve a fresh one without help, and your record will say so.' : ''));
        if (fresh) main.f.append(h('div', {}, h('button', { class: 'btn small mod', style: 'margin-top:8px', onclick: e => { e.target.remove(); another(); } }, 'Try a fresh one')));
      }
      function another() {
        if (extra) return;
        extra = h('div', { class: 'freshone', style: 'margin-top:16px;padding-top:14px;border-top:2px dashed var(--line)' }, h('b', {}, '🌱 A fresh one'));
        body.append(extra);
        round(extra, Object.assign({ hint: c.hint }, fresh), f => {
          Store.trailOwn(api.id); api.done();
          say(f, true, '✅ <b>Solved on your own!</b> ' + (fresh.why || ''));
          say(main.f, true, '✅ You looked at this answer first, then solved a fresh one by yourself.');
        });
        const first = $('input', extra); if (first) first.focus();
      }
      if (c.reveal !== false) main.row.append(h('button', { class: 'btn small soft', onclick: () => {
        main.show();
        if (api.isDone() && !Store.assisted(api.id)) { say(main.f, true, '✅ ' + (c.why || 'Cracked it!')); return; }
        Store.trailPeek(api.id);
        api.wisdom('I asked to see these: ' + c.blanks.map(b => txt(b[0]) + ' = ' + [].concat(b[1])[0]).join('; ') + '.' + (c.why ? ' ' + txt(c.why) : ''));
        api.done('Reviewed with the answer 👀');
        reviewed();
      } }, 'Show me'));
      if (api.isDone()) { main.show(true); if (Store.assisted(api.id)) reviewed(); else say(main.f, true, '✅ ' + (c.why || 'Cracked it!')); }
    }
  });

  /* ---------- predict then reveal ---------- */
  register('reveal', {
    render(body, c, api) {
      body.append(h('p', { class: 'prompt', html: c.q }));
      const ta = h('textarea', { class: 'inp', placeholder: c.placeholder || 'Write your prediction or idea here first…' });
      ta.value = api.state() || ''; ta.addEventListener('input', () => api.setState(ta.value));
      const ans = h('div', { class: 'feedback good', html: c.a });
      body.append(ta, h('div', { class: 'row' }, h('button', { class: 'btn small mod', onclick: () => {
        if (!ta.value.trim() && !api.isDone()) { toast('Have a go first! Even a wild guess helps your brain learn. 🧠'); ta.focus(); return; }
        ans.classList.add('show'); api.done('Prediction made and checked! 🔮');
      } }, 'Reveal Mira’s answer')), ans);
      if (api.isDone()) ans.classList.add('show');
    }
  });

  /* ---------- reflect (journal) ---------- */
  register('reflect', {
    kind: 'Reflect',
    render(body, c, api) {
      const lp = (window.LEARNER_PROFILE || {})[c.lp] || { icon: '🪞', name: 'Reflective' };
      body.append(h('p', {}, h('span', { class: 'lp' }, lp.icon + ' ' + lp.name)), h('p', { class: 'prompt', html: c.q }));
      const ta = h('textarea', { class: 'inp', placeholder: 'Your journal. It is saved in this browser and is not sent anywhere.' });
      const j = Store.journal(api.id); ta.value = j ? j.text : '';
      const saved = h('span', { class: 'saved' }, '✓ saved');
      let t; ta.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => { const ok = Store.setJournal(api.id, ta.value, c.lp, c.title || c.q.replace(/<[^>]+>/g, '').slice(0, 80)); flashSaved(saved, ok); if (ta.value.trim().length >= 15) api.done(ok ? lp.icon + ' Reflection saved. Your ' + lp.name + ' star grows!' : NOT_SAVED); }, 600); });
      body.append(ta, h('div', { class: 'row' }, saved));
    }
  });

  /* ---------- flip cards ---------- */
  register('cards', {
    render(body, c, api) {
      if (c.q) body.append(h('p', { class: 'prompt', html: c.q }));
      const seen = new Set(api.state() || []);
      const grid = h('div', { class: 'terms' }); body.append(grid);
      c.cards.forEach((cd, i) => {
        const b = h('button', { class: 'term', style: 'text-align:left;min-height:84px', 'aria-expanded': String(seen.has(i)) });
        const draw = () => { b.innerHTML = seen.has(i) ? `<b>${cd[0]}</b>${cd[1]}` : `<b>${cd[0]}</b><span style="color:var(--ink-3)">Tap to reveal 👆</span>`; };
        b.addEventListener('click', () => { seen.add(i); api.setState([...seen]); draw(); if (seen.size === c.cards.length) api.done('All cards explored! 🃏'); });
        draw(); grid.append(b);
      });
    }
  });

  /* ---------- find the bug (click a line) ---------- */
  register('bug', {
    render(body, c, api) {
      body.append(h('p', { class: 'prompt', html: c.q }));
      const lines = c.code.split('\n');
      const box = h('div', { class: 'code' }, h('div', { class: 'bar' }, h('span', { class: 'lang ' + c.lang }, c.lang === 'py' ? 'Python' : c.lang), h('span', {}, 'Tap the line with the bug')));
      const pre = h('pre'); box.append(pre); body.append(box);
      const f = feedback(body); const slips = [];
      lines.forEach((ln, i) => {
        const row = h('div', { style: 'cursor:pointer;border-radius:6px;padding:0 4px', html: `<span style="color:#7f78a8;user-select:none">${String(i + 1).padStart(2, ' ')}  </span>` + window.highlight(ln, c.lang) + '\n', onclick: () => {
          $$('div', pre).forEach(d => d.style.background = '');
          if (i === c.line) { row.style.background = 'rgba(34,197,94,.3)'; say(f, true, '✅ ' + c.why); if (slips.length) api.wisdom('I first suspected line ' + slips.join(' and line ') + ', but the bug was on line ' + (c.line + 1) + '. ' + txt(c.why)); api.done('Bug squashed! 🐞'); }
          else { if (!slips.includes(i + 1)) slips.push(i + 1); row.style.background = 'rgba(224,71,91,.3)'; say(f, false, '🐛 That line looks innocent. ' + (c.hint || 'Trace the program with a small example.') + LATER); }
        } });
        pre.append(row);
      });
      if (api.isDone()) { $$('div', pre)[c.line].style.background = 'rgba(34,197,94,.3)'; say(f, true, '✅ ' + c.why); }
    }
  });

  /* ---------- code (static or runnable, Python/Java tabs) ---------- */
  function editor(src, lang, editable) {
    const wrap = h('div', { class: 'editor' });
    const pre = h('pre', { 'aria-hidden': editable ? 'true' : 'false' });
    /* line numbers for Python and Java, so a learner can find the line an error message names */
    const nums = (lang === 'py' || lang === 'java') && (editable || /\n/.test(src.trimEnd())) ? h('div', { class: 'nums', 'aria-hidden': 'true' }) : null;
    if (nums) { wrap.classList.add('numbered'); wrap.append(nums); }
    wrap.append(pre);
    let ta = null, count = 0;
    const paint = v => {
      pre.innerHTML = window.highlight(v, lang) + '\n';
      if (!nums) return;
      const n = (editable ? v : v.trimEnd()).split('\n').length;
      if (n !== count) { count = n; nums.textContent = Array.from({ length: n }, (_, i) => i + 1).join('\n'); }
    };
    paint(src);
    if (editable) {
      ta = h('textarea', { spellcheck: 'false', autocapitalize: 'off', autocomplete: 'off', 'aria-label': 'Code editor' });
      ta.value = src;
      ta.addEventListener('input', () => paint(ta.value));
      ta.addEventListener('keydown', e => {
        if (e.key === 'Tab') { e.preventDefault(); const s = ta.selectionStart; ta.setRangeText('    ', s, ta.selectionEnd, 'end'); paint(ta.value); }
        if (e.key === 'Enter') { const s = ta.selectionStart; const line = ta.value.slice(0, s).split('\n').pop(); let ind = line.match(/^\s*/)[0]; if (/[:{]\s*$/.test(line)) ind += '    '; e.preventDefault(); ta.setRangeText('\n' + ind, s, ta.selectionEnd, 'end'); paint(ta.value); wrap.scrollLeft = 0; }
      });
      wrap.append(ta);
    }
    return { el: wrap, get value() { return ta ? ta.value : src; }, set value(v) { if (ta) ta.value = v; paint(v); } };
  }

  function codeBlock(c, api) {
    const langs = ['py', 'java'].filter(l => c[l] != null);
    if (c.src != null) { langs.push(c.lang || 'py'); c[c.lang || 'py'] = c.src; }
    const runnable = c.run !== false && (api || c.run);
    const box = h('div', { class: 'code full' });
    const bar = h('div', { class: 'bar' });
    const tabs = h('span', { class: 'tabs', style: 'display:flex;gap:6px' });
    const out = h('div', { class: 'out', 'aria-live': 'polite' });
    let ed, tries = 0, errs = 0; const runBtns = [];
    /* lab record: the learner's own code and run history, kept so it survives a reload and can go in an evidence pack */
    const rec = (api && c.edit !== false && api.state()) || {};
    /* Labs open in Python. A lab the learner last ran in Java reopens in Java, because their code is there. */
    let lang = langs.includes(rec.lang) ? rec.lang : langs[0];
    /* Three copies are kept for each language: `code` is the last run, `passCode` the last run that completed the mission (this is what an
       evidence pack shows), and `drafts` what is in the editor when it differs from the last run. A draft never counts as evidence. */
    const edits = runnable && c.edit !== false, CAP = 20000;
    const drafts = edits && rec.drafts && typeof rec.drafts === 'object' ? Object.assign({}, rec.drafts) : {};
    const lastRun = l => (edits && rec.code && typeof rec.code[l] === 'string') ? rec.code[l] : c[l];
    const mine = l => typeof drafts[l] === 'string' ? drafts[l] : lastRun(l);
    let draftTimer = 0;
    const storeDrafts = () => { if (!api) return; if (Object.keys(drafts).length) rec.drafts = Object.assign({}, drafts); else delete rec.drafts; api.setState(rec); };
    const saveDraft = () => {
      clearTimeout(draftTimer); draftTimer = 0;
      if (!edits || !ed || !box.isConnected) return;   /* a lab that was reset is no longer on the page, and must not write its old code back */
      const v = String(ed.value).slice(0, CAP), was = drafts[lang];
      if (v === lastRun(lang)) delete drafts[lang]; else drafts[lang] = v;
      if (drafts[lang] !== was) storeDrafts();
    };
    const draftSoon = () => { clearTimeout(draftTimer); draftTimer = setTimeout(saveDraft, 400); };
    if (edits) window.addEventListener('pagehide', () => { if (draftTimer) saveDraft(); });
    /* `lang` and `src` are what was run: the learner may have switched language or typed on while it was running */
    const keep = (ok, passed, lang, src, retried, checked) => {
      if (!api || c.edit === false) return;
      const now = Date.now();
      /* labs passed before passCode existed: save the passing code before this run replaces it */
      if (rec.passed && !rec.passCode && rec.runs === rec.passRun && rec.code && typeof rec.code[rec.passLang] === 'string') { rec.passCode = { [rec.passLang]: rec.code[rec.passLang] }; rec.passAt = { [rec.passLang]: { at: rec.passed, run: rec.passRun, other: !!rec.checked } }; }
      src = String(src).slice(0, CAP);
      rec.code = Object.assign({}, rec.code, { [lang]: src });
      rec.runs = (rec.runs || 0) + 1; if (!ok) rec.errs = (rec.errs || 0) + 1;
      /* every kept version carries the time and run it belongs to, so a reviewer never sees one run's number beside another run's code */
      rec.codeAt = Object.assign({}, rec.codeAt, { [lang]: { at: now, run: rec.runs } });
      if (passed) {
        rec.passCode = Object.assign({}, rec.passCode, { [lang]: src });
        rec.passAt = Object.assign({}, rec.passAt, { [lang]: { at: now, run: rec.runs, other: !!retried } });
      }
      /* practice runs, checks and checks that were not right yet are counted apart */
      if (checked) { rec.checks = (rec.checks || 0) + 1; if (!passed) rec.misses = (rec.misses || 0) + 1; }
      rec.lang = lang;
      /* process trail: how big the code was at each run, and how big the starting code was */
      rec.sizes = (rec.sizes || []).concat(src.length).slice(-40);
      rec.base = Object.assign({}, rec.base, { [lang]: String(c[lang]).length });
      rec.first = rec.first || now; rec.last = now;
      if (!rec.title) rec.title = txt(c.title || c.goal || 'Code lab').slice(0, 120);
      if (passed && !rec.passed) { rec.passed = now; rec.passLang = lang; rec.passRun = rec.runs; }
      if (passed && retried && !rec.checked) rec.checked = now;   /* it also worked on data the learner had not seen */
      if (drafts[lang] === src) delete drafts[lang];
      storeDrafts(); saveDraft();
    };
    const goalText = c.goal || ('make the output include ' + [].concat(c.expect || []).map(x => '<code>' + esc(x) + '</code>').join(' and '));
    const mission = (api && c.expect) ? h('div', { class: 'mission', 'aria-live': 'polite', html: '🎯 <b>Mission:</b> ' + goalText }) : null;
    /* A lab finished on an earlier visit says so, with the date, so the banner is not mistaken for the result of a run that has not happened yet. */
    if (mission && api.isDone()) {
      const at = Number(window.Q.Store.db.done[api.id]) || 0;
      const day = at ? new Date(at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '';
      mission.innerHTML = '✅ <b>Done' + (day ? ' on ' + day : ' on an earlier visit') + '.</b> ' + (c.learn || '') + '<span class="was">🎯 The mission was: ' + goalText + ' Press 🎯 Check mission to try it again, or ↺ at the top to start fresh.</span>';
    }
    if (mission && api.isDone()) mission.className = 'mission done';
    else if (mission && api.isParked()) mission.innerHTML = '🅿️ <b>Parked on ' + new Date(window.Q.Store.db.parked[api.id]).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) + '.</b> It is waiting for you, and does not count as done yet. 🎯 <b>Mission:</b> ' + goalText;
    /* The second check: the same program again with other data (see labtests.js). Gives '' when it works, or what to tell the learner. */
    const tests = (api && window.LabTests && window.LabTests.tests[api.id]) || [];
    const secondCheck = async (l, src) => {
      const head = '🧪 <b>Right output, but not solved yet.</b> ';
      for (const t of tests) {
        const b = window.LabTests.build(t, l, src, l === 'java' ? window.Runners.mainClass(src) : '');
        if (b.missing) return head + 'Bit wanted to run your program with ' + esc(t.with) + ', but could not find <code>' + esc(b.missing) + '</code> in it. Put that back, so Bit can swap in other data. (Reset code brings back the whole starting program.)';
        mission.className = 'mission'; mission.innerHTML = '🧪 <b>Right output!</b> Now Bit is running your program again with ' + esc(t.with) + '…';
        let text = '', errs = '';
        const quiet = (kind, s) => { if (kind === 'muted' || s == null) return; text += s + '\n'; if (kind === 'err') errs += s + '\n'; };
        const ok = l === 'py' ? await window.Runners.runPython(b.src, b.stdin != null ? b.stdin : c.stdin || '', quiet) : await window.Runners.runJava(b.src, quiet, b.entry);
        const slip = window.LabTests.judge(t, text);
        if (ok && !slip) continue;
        const lines = errs.split('\n').map(x => x.trim()).filter(Boolean), why = l === 'py' ? lines.pop() : (lines.find(x => /error:|Exception|Error/.test(x)) || lines[0]);
        return head + 'Bit ran your program again with ' + esc(t.with) + '. '
          + (why ? 'It stopped with <code>' + esc(why.slice(0, 200)) + '</code>. Check that the names match the mission.' : 'It should print <code>' + esc(slip ? slip.want : '') + '</code>' + (slip && slip.got ? ', but it printed <code>' + esc(slip.got.slice(0, 200)) + '</code>. ' : ', and that line never came. ') + (t.tip ? esc(t.tip) : 'Is the answer worked out by the code, or typed in?'));
      }
      return '';
    };
    const stdin = c.stdin != null ? h('textarea', { class: 'inp', style: 'min-height:52px;font-family:var(--font-mono);font-size:.82rem;background:#2a2640;color:#fff;border-color:#4b4470;border-radius:0', placeholder: 'Input lines for input(), one per line' }) : null;
    if (stdin) stdin.value = c.stdin;
    const stdinLabel = stdin ? h('div', { style: 'background:#2a2640;padding:4px 10px 0;font-size:.72rem;color:#bfb8e6;font-weight:800' }, 'INPUT') : null;
    const edHolder = h('div');
    const setLang = l => {
      saveDraft();
      lang = l; ed = editor(mine(l), l, runnable && c.edit !== false);
      edHolder.innerHTML = ''; edHolder.append(ed.el);
      const ta = $('textarea', ed.el);
      if (ta && edits) { ta.addEventListener('input', draftSoon); ta.addEventListener('keyup', draftSoon); ta.addEventListener('change', saveDraft); }
      if (ta && api && c.edit !== false) ta.addEventListener('paste', e => {
        /* process trail: a paste into the editor is noted by its size only; the pasted text itself is never kept */
        let n = 0; try { n = ((e.clipboardData || window.clipboardData).getData('text') || '').length; } catch (x) {}
        if (n < 20) return;
        rec.pastes = (rec.pastes || []).concat({ n, r: (rec.runs || 0) + 1 }).slice(-20);
        api.setState(rec);
      });
      $$('button', tabs).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.l === l)));
      langBadge.textContent = l === 'py' ? 'Python' : l === 'java' ? 'Java' : l.toUpperCase(); langBadge.className = 'lang ' + l;
      if (stdin) stdin.style.display = l === 'py' ? '' : 'none'; if (stdinLabel) stdinLabel.style.display = l === 'py' ? '' : 'none';
    };
    const langBadge = h('span', { class: 'lang' });
    bar.append(langBadge);
    if (langs.length > 1) langs.forEach(l => tabs.append(h('button', { 'data-l': l, onclick: () => setLang(l) }, l === 'py' ? 'Python' : 'Java')));
    bar.append(tabs, h('span', { class: 'sp' })); if (c.file) bar.append(h('span', { style: 'color:#bfb8e6' }, c.file));
    if (runnable) {
      const still = () => api.isDone() ? '<br><small>Your earlier pass still counts.</small>' : '';
      /* Run is for trying things out, with any input, and marks nothing. Check mission runs the program with the mission's own input and marks it.
         A lab without a mission has only Run, and is done when its code runs. */
      const go = async check => {
        saveDraft();
        const ran = lang, src = ed.value, unchanged = src.trim() === String(c[ran]).trim();
        runBtns.forEach(b => { b.disabled = true; }); out.classList.add('show'); out.innerHTML = '';
        const print = (t, s) => { if (s == null || s === '') return; out.append(h('span', { class: t === 'err' ? 'err' : t === 'muted' ? 'muted' : '' }, s + '\n')); out.scrollTop = out.scrollHeight; };
        let ok;
        if (ran === 'py') { print('muted', window.__pyWarm ? '' : '🐍 Waking up Python (first run downloads ~10 MB, then it’s instant)…'); window.__pyWarm = 1; ok = await window.Runners.runPython(src, !stdin ? '' : check ? c.stdin : stdin.value, print); }
        else ok = await window.Runners.runJava(src, print);
        $$('.muted', out).forEach(m => { if (/Waking|Warming|Compiling|Running/.test(m.textContent)) m.remove(); });
        if (!out.textContent.trim()) print('muted', '(no output)');
        const text = out.textContent;
        if (check && ran === 'py' && stdin && stdin.value.trim() !== c.stdin.trim()) print('muted', 'Checked with the mission’s own input: ' + c.stdin.trim().split('\n').join(', ') + '. Your INPUT box has not been changed.');
        const want = [].concat(c.expect || []), missing = want.filter(x => !text.includes(x));
        const tell = (cls, html) => { if (mission) { mission.className = 'mission' + (cls ? ' ' + cls : ''); mission.innerHTML = html; } };
        if (!api) { /* an example in the text: nothing to record */ }
        else if (mission && !check) {
          keep(ok, false, ran, src);
          if (!ok) { errs++; if (errs >= 2 && c.hint) tell('retry', '🐞 Errors are clues: read the <b>last line</b> of the message first.<br>💡 <b>Hint:</b> ' + c.hint); }
          else if (unchanged) tell('', '👀 <b>That’s the starting point.</b> Now change the code. 🎯 <b>Mission:</b> ' + goalText);
          else if (!missing.length) tell('', '👍 <b>That looks promising.</b> Press <b>🎯 Check mission</b> to have it marked.' + still());
          else tell('', '▶ <b>Practice run.</b> Nothing was marked, so try any input you like. Press <b>🎯 Check mission</b> when you are ready.' + (api.isDone() ? still() : ' 🎯 <b>Mission:</b> ' + goalText));
        } else if (!ok) {
          keep(false, false, ran, src, false, check); errs++;
          if (mission) { Store.trailMiss(api.id); tell('retry', '🐞 <b>It stopped with an error, so it could not be marked.</b> Read the <b>last line</b> of the message first.' + (errs >= 2 && c.hint ? '<br>💡 <b>Hint:</b> ' + c.hint : '') + still()); }
        } else {
          const slip = missing.length ? '' : await secondCheck(ran, src), passed = !missing.length && !slip;
          keep(true, passed, ran, src, tests.length > 0, check && !unchanged);
          if (passed) {
            tell('done', '✅ <b>Mission complete!</b> ' + (tests.length ? 'It also worked with ' + tests.map(t => esc(t.with)).join('; ') + '. ' : '') + (c.learn || ''));
            if (tries && c.learn) api.wisdom('Cracked on check ' + (tries + 1) + '. ' + txt(c.learn));
            api.done(c.cheer || (want.length ? '🎯 Mission complete! ' : '🎉 Your code ran! ') + pick(cheers));
          } else if (unchanged) tell('', '👀 <b>That’s the starting point.</b> Now change the code. 🎯 <b>Mission:</b> ' + goalText + still());
          else {
            tries++; Store.trailMiss(api.id);
            tell('retry', (slip || '🔧 <b>It ran, but the mission isn’t done yet.</b> Still missing from the output: ' + missing.map(x => '<code>' + esc(x) + '</code>').join(', ')) + (tries >= 2 && c.hint ? '<br>💡 <b>Hint:</b> ' + c.hint : '') + (tries === 1 && c.hint ? '<br><small>One more check and Bit will offer a hint.</small>' : '') + still());
            if (tries >= 4 && !api.isDone() && !api.isParked()) mission.append(h('div', {}, h('button', { class: 'btn small soft', onclick: () => { api.park('Parked for now. Come back when you’re ready! 🅿️'); mission.className = 'mission'; mission.innerHTML = '🅿️ <b>Parked.</b> It is on the “Parked for later” list in <a href="journey.html#parked">My journey</a>. It does not count as done, and you can crack it any time. 🎯 <b>Mission:</b> ' + goalText; } }, 'Park this mission for now')));
          }
        }
        runBtns.forEach(b => { b.disabled = false; });
      };
      runBtns.push(h('button', { class: 'run', onclick: () => go(false) }, '▶ Run'));
      if (mission) runBtns.push(h('button', { class: 'check-mission', onclick: () => go(true) }, '🎯 Check mission'));
      bar.append(...runBtns, h('button', { onclick: () => { clearTimeout(draftTimer); draftTimer = 0; ed.value = c[lang]; out.classList.remove('show'); delete drafts[lang]; if (rec.code) delete rec.code[lang]; if (rec.codeAt) delete rec.codeAt[lang]; if (edits) storeDrafts(); } }, 'Reset code'));
    } else {
      bar.append(h('button', { onclick: e => { navigator.clipboard && navigator.clipboard.writeText(ed.value); e.target.textContent = 'Copied!'; setTimeout(() => e.target.textContent = 'Copy', 1200); } }, 'Copy'));
    }
    box.append(bar, edHolder);
    if (stdin && runnable) box.append(stdinLabel, stdin);
    box.append(out);
    if (mission) box.append(mission);
    setLang(lang);
    return box;
  }
  register('code', { kind: 'Code lab', render(body, c, api) { if (c.q) body.append(h('p', { class: 'prompt', html: c.q })); body.append(codeBlock(c, api)); if (c.after) body.append(h('div', { html: c.after })); } });

  /* ---------- SQL sandbox ---------- */
  register('sql', {
    kind: 'SQL sandbox',
    render(body, c, api) {
      if (c.q) body.append(h('p', { class: 'prompt', html: c.q }));
      const box = h('div', { class: 'code full' });
      /* Saved apart: `pass`, the last SQL that solved it, and `draft`, what is in the editor when it differs. Neither is ever run by itself. */
      const rec = api.state() || {}, start = c.start || '', has = v => typeof v === 'string';
      const ed = editor(has(rec.draft) ? rec.draft : has(rec.pass) ? rec.pass : start, 'sql', true);
      let timer = 0, other = null;
      const saveDraft = () => {
        clearTimeout(timer); timer = 0;
        if (!box.isConnected) return;   /* an activity that was reset must not write its old SQL back */
        const v = String(ed.value).slice(0, 20000), was = rec.draft;
        if (v === (has(rec.pass) ? rec.pass : start)) delete rec.draft; else rec.draft = v;
        if (rec.draft !== was) api.setState(rec);
      };
      const savePass = sql => { rec.pass = String(sql).slice(0, 20000); rec.passAt = Date.now(); rec.title = txt(c.title || 'SQL sandbox').slice(0, 120); rec.given = sql.trim() === start.trim(); delete rec.draft; api.setState(rec); saveDraft(); passBtn.hidden = false; };
      ed.el.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(saveDraft, 400); });
      ed.el.addEventListener('change', saveDraft);
      window.addEventListener('pagehide', () => { if (timer) saveDraft(); });
      /* swaps between the unfinished SQL and the version that solved it, so neither is lost */
      const passBtn = h('button', { hidden: has(rec.pass) ? null : '', onclick: () => {
        if (other !== null) { ed.value = other; other = null; passBtn.textContent = 'My solved SQL'; saveDraft(); return; }
        if (ed.value === rec.pass) { toast('That is your solved SQL already.'); return; }
        saveDraft(); other = ed.value; ed.value = rec.pass; passBtn.textContent = 'Back to my draft';
      } }, 'My solved SQL');
      const out = h('div', { class: 'out show', style: 'background:#fff;color:var(--ink);font-family:var(--font-body)' });
      const tablesBtn = h('button', { onclick: () => run('SELECT name AS "table", sql AS "definition" FROM sqlite_master WHERE type IN (\'table\',\'view\')', true) }, 'Show tables');
      const runBtn = h('button', { class: 'run', onclick: () => { saveDraft(); run(ed.value); } }, '▶ Run SQL');
      box.append(h('div', { class: 'bar' }, h('span', { class: 'lang sql' }, 'SQL'), h('span', { class: 'sp' }), runBtn, tablesBtn, h('button', { onclick: () => { db = null; f.className = 'feedback'; f.innerHTML = ''; out.innerHTML = '<span style="color:var(--ink-3)">Database restored to its original state. Your SQL is still in the editor.</span>'; } }, 'Reset DB'), passBtn, h('button', { onclick: () => { ed.value = start; saveDraft(); } }, 'Starter SQL')), ed.el, out);
      if (has(rec.draft) || has(rec.pass)) out.innerHTML = '<span style="color:var(--ink-3)">Your saved SQL is back. The database is freshly set up, and nothing has been run on it yet.</span>';
      body.append(box);
      const f = feedback(body);
      let db = null;
      const table = res => {
        if (!res.length) return '<p style="color:var(--ink-3)">✔ Done. Statements like INSERT, UPDATE and CREATE change the database quietly, so there is no table to show. Run a SELECT to see the effect.</p>';
        return res.map(r => `<div class="tablewrap"><table class="t"><tr>${r.columns.map(x => `<th>${esc(x)}</th>`).join('')}</tr>${r.values.map(v => `<tr>${v.map(x => `<td>${x === null ? '<i style="color:#aaa">NULL</i>' : esc(x)}</td>`).join('')}</tr>`).join('')}</table></div><small style="color:var(--ink-3)">${r.values.length ? r.values.length + ' row' + (r.values.length === 1 ? '' : 's') : '0 rows. The query ran, but nothing in the tables matched it.'}</small>`).join('');
      };
      async function getDb() { if (db) return db; const SQL = await window.Runners.sqlEngine(); db = new SQL.Database(); db.run('PRAGMA foreign_keys = ON;'); db.exec(c.setup || ''); return db; }
      const fresh = async sql => { const SQL = await window.Runners.sqlEngine(), d = new SQL.Database(); d.exec(sql); return d; };
      /* Like exec(), but a SELECT that matches nothing still gives its columns back, so "no rows matched" is not mistaken for "nothing to show". */
      function runAll(d, sql) {
        const all = [];
        for (const st of d.iterateStatements(sql)) {
          try { const columns = st.getColumnNames(), values = []; while (st.step()) values.push(st.get()); if (columns.length) all.push({ columns, values }); } catch (e) { st.free(); throw e; }
        }
        return all;
      }
      async function run(sql, peek) {
        out.innerHTML = '<span style="color:var(--ink-3)">Running…</span>';
        try {
          const res = runAll(await getDb(), sql);
          out.innerHTML = table(res);
          if (peek) return;
          if (!c.check) { if (res.some(r => r.values.length)) { savePass(sql); api.done(); } return; }
          const wrong = c.checkDb ? await dbSlip() : await querySlip(sql, res);
          if (wrong) say(f, false, wrong);
          else { say(f, true, '✅ ' + (c.why || 'Your query returns exactly the right rows!')); savePass(sql); api.done('Query cracked! 🗝️'); }
        } catch (e) {
          const twice = /UNIQUE constraint failed/.test(e.message), there = /already exists/.test(e.message);
          out.innerHTML = `<span style="color:var(--bad)">⚠️ ${esc(e.message)}</span><br><small>${twice ? 'A row with that key is already in the table, perhaps from an earlier run. Press <b>Reset DB</b> to put the original data back (your SQL stays), then run again.' : there ? 'It was made by an earlier run. Press <b>Reset DB</b> to start from the original database (your SQL stays), then run again.' : 'SQL errors are clues: check spelling of table/column names, commas, and quotes around text.'}</small>`;
          api.wisdom('Common SQL slips: missing commas between columns, text values need single quotes, and table/column names must match exactly.');
        }
      }
      /* ---- checking a query: the same rows, in the order the task asks for (`order` is the column it sorts by; ties may come in any order) ---- */
      const rowsOf = r => { const x = r.find(y => y.values.length); return (x ? x.values : []).map(v => v.map(y => typeof y === 'number' ? Math.round(y * 100) / 100 : y)); };
      const sameRows = (a, b) => { const flat = r => JSON.stringify(r.map(v => JSON.stringify(v)).sort()); return flat(a) === flat(b); };
      const sameOrder = (a, b) => c.order == null || a.every((v, i) => v[c.order] === b[i][c.order]);
      async function querySlip(sql, res) {
        const tip = c.hint || 'Check your WHERE condition and which columns you SELECT.';
        const mine = rowsOf(res), want = rowsOf((await fresh(c.setup || '')).exec(c.check));
        if (!res.length) return '🔍 That ran, but it did not ask for any rows. This job needs a SELECT. ' + tip;
        if (!mine.length) return '🔍 Your query ran, but no rows matched. ' + tip;
        if (!sameRows(mine, want)) return '🔍 Close! Your result has different rows from the one Mira needs. ' + tip;
        if (!sameOrder(mine, want)) return '🔃 So close! These are the right rows in the wrong order. ' + (c.orderHint || 'Check your ORDER BY.');
        if (!c.more) return '';
        /* the same query on a bigger library: catches answers typed in by hand and conditions that made no difference the first time */
        let again;
        try { again = rowsOf(runAll(await fresh((c.setup || '') + c.more), sql)); } catch (e) {
          /* it leans on something made in an earlier run, such as a table of typed-in answers or a view: no credit until it stands alone */
          return '📚 Right for this library, but Bit could not repeat it on a bigger one: <code>' + esc(e.message) + '</code>. Your query has to work by itself, using only the library’s own tables. If it needs a view, create the view in the same script.';
        }
        const wantAgain = rowsOf((await fresh((c.setup || '') + c.more)).exec(c.check));
        return sameRows(again, wantAgain) && sameOrder(again, wantAgain) ? '' : '📚 Right for this library! Then Bit tried your query on a bigger library, and it gave the wrong rows. Is a condition missing, or an answer typed in by hand? ' + tip;
      }
      /* ---- checking a change: every row and column of every table. Returns the first difference in words, or '' ---- */
      async function dbSlip() {
        const mine = await getDb(), before = await fresh(c.setup || ''), want = await fresh((c.setup || '') + c.check);
        const show = v => v === null ? 'NULL' : typeof v === 'string' ? '“' + esc(v) + '”' : esc(v);
        const undone = [], harm = [];
        for (const [t] of want.exec("SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY rowid")[0].values) {
          const grab = d => { try { const r = d.exec(`SELECT * FROM "${t}"`)[0]; return new Map((r ? r.values : []).map(v => [v[0], v])); } catch (e) { return null; } };
          const names = d => { try { return d.exec(`SELECT name FROM pragma_table_info('${t}')`)[0].values.map(v => v[0]); } catch (e) { return []; } };
          const cols = names(want), m = grab(mine), b = grab(before) || new Map(), w = grab(want);
          if (!m || names(mine).join() !== cols.join()) { harm.push(`The <b>${t}</b> table no longer has its original columns.`); continue; }
          for (const [k, row] of w) {
            const have = m.get(k), old = b.get(k), name = `<b>${t} ${esc(k)}</b>`;
            if (!have) { if (old) harm.push(name + ' should still be there, but it has been deleted.'); else undone.push(name + ' is not in the table yet.'); continue; }
            row.forEach((v, i) => {
              if (have[i] === v) return;
              if (old && old[i] === v) harm.push(`${name} has changed: its <code>${cols[i]}</code> is now ${show(have[i])}, and the task did not ask for that.`);
              else if (old) undone.push(`${name} still needs a change: its <code>${cols[i]}</code> is ${show(have[i])}.`);
              else harm.push(`${name} is there, but its <code>${cols[i]}</code> is ${show(have[i])}. Check that against the task.`);
            });
          }
          for (const k of m.keys()) if (!w.has(k)) { if (b.has(k)) undone.push(`<b>${t} ${esc(k)}</b> is still there, and the task asks you to delete it.`); else harm.push(`<b>${t} ${esc(k)}</b> is an extra row that the task did not ask for.`); }
        }
        if (harm.length) return '🔍 Not quite. ' + harm[0] + ' Press <b>Reset DB</b> to put the original data back (your SQL stays), fix it and run it again.';
        return undone.length ? '🔍 Not finished yet. ' + undone[0] : '';
      }
      if (api.isDone()) say(f, true, '✅ ' + (c.why || 'Solved earlier. Feel free to experiment!'));
    }
  });

  window.W = { register, renderBlocks, codeBlock, frame, feedback, say, flashSaved, NOT_SAVED, REG };
})();
