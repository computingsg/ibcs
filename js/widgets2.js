/* More kinds of activity: predict-then-test, take a stand (debate), design within limits,
   and reflections in several forms (journal, one line, rate it, teach a friend, then-and-now, sketch). */
(function () {
  'use strict';
  const { Store, h, esc, toast, $, $$ } = window.Q;
  const { register, say, feedback } = window.W;

  /* ---------- predict, then test ----------
     { w:'predict', q, options:[...], answer:i, bars:[[label, value, shownAs]], result:html, why:html, test:'label' }
     The learner commits first. Being wrong costs nothing: a surprise is the point. */
  register('predict', {
    kind: 'Predict, then test',
    render(body, c, api) {
      const st = api.state() || {};
      body.append(h('p', { class: 'prompt', html: c.q }));
      const opts = h('div', { class: 'opts' }); body.append(opts);
      const row = h('div', { class: 'row' }), out = h('div', { class: 'pt-out' });
      body.append(row, out);
      const lock = h('button', { class: 'btn small mod' }, '🔒 Lock in my prediction');
      const run = h('button', { class: 'btn small mod' }, '▶ ' + (c.test || 'Run the test'));
      const draw = () => {
        opts.innerHTML = '';
        c.options.forEach((o, i) => opts.append(h('button', { class: 'opt' + (st.pick === i ? ' sel' : '') + (st.tested && i === c.answer ? ' right' : ''), disabled: !!st.locked, 'aria-pressed': String(st.pick === i), onclick: () => { st.pick = i; api.setState(st); draw(); } }, h('span', { class: 'k' }, 'ABCDEF'[i]), h('span', { html: o }))));
        row.innerHTML = '';
        if (!st.locked) { lock.disabled = st.pick == null; row.append(lock, h('small', { class: 'pt-note' }, 'No marks lost for a wrong guess. Commit, then find out.')); }
        else if (!st.tested) row.append(run, h('small', { class: 'pt-note' }, 'Prediction locked: ' + 'ABCDEF'[st.pick] + '. Now test it.'));
        if (st.tested) result(false);
      };
      const result = animate => {
        out.innerHTML = '';
        if (c.bars) {
          const max = Math.max(...c.bars.map(b => b[1])) || 1;
          const g = h('div', { class: 'pt-bars' });
          c.bars.forEach(b => { const fill = h('i', { style: 'width:' + (animate ? 0 : Math.max(1.5, 100 * b[1] / max)) + '%' }); g.append(h('div', { class: 'pt-bar' }, h('span', { html: b[0] }), h('div', { class: 'track' }, fill), h('b', { html: b[2] != null ? b[2] : String(b[1]) }))); if (animate) setTimeout(() => { fill.style.width = Math.max(1.5, 100 * b[1] / max) + '%'; }, 60); });
          out.append(g);
        }
        if (c.result) out.append(h('div', { class: 'pt-result', html: c.result }));
        const hit = st.pick === c.answer;
        const f = feedback(out);
        say(f, true, (hit ? '🎯 <b>Spot on.</b> ' : '😮 <b>Surprised? Good.</b> You predicted ' + 'ABCDEF'[st.pick] + ', and the test says ' + 'ABCDEF'[c.answer] + '. That gap is exactly where learning happens. ') + (c.why || '') + (hit ? '' : '<br><span class="gem">💎 Saved to your Wisdom Book</span>'));
      };
      lock.onclick = () => { st.locked = true; api.setState(st); draw(); run.focus(); };
      run.onclick = () => { st.tested = true; api.setState(st); draw(); result(true); if (st.pick !== c.answer) api.wisdom(c.why || ''); api.done(st.pick === c.answer ? 'Prediction confirmed! 🎯' : 'Tested it and learned something new! 🔬'); };
      draw();
    }
  });

  /* ---------- take a stand ----------
     { w:'debate', claim, pro:[[headline, detail]...], con:[[headline, detail]...], verdict:html }
     Stand, hear both sides, stand again. Changing your mind and holding your ground are both fine. */
  const SCALE = ['Strongly disagree', 'Disagree', 'Not sure', 'Agree', 'Strongly agree'];
  register('debate', {
    kind: 'Take a stand',
    render(body, c, api) {
      const st = Object.assign({ seen: [] }, api.state() || {});
      const save = () => api.setState(st);
      const scale = (key, label, onpick) => {
        const w = h('div', { class: 'db-scale', role: 'group', 'aria-label': label });
        SCALE.forEach((s, i) => w.append(h('button', { class: 'db-pt' + (st[key] === i ? ' on' : ''), 'aria-pressed': String(st[key] === i), onclick: () => { st[key] = i; save(); onpick(); } }, h('i', {}, ['😠', '🙁', '🤔', '🙂', '😃'][i]), s)));
        return w;
      };
      const draw = () => {
        body.innerHTML = '';
        body.append(h('blockquote', { class: 'db-claim', html: '“' + c.claim + '”' }));
        body.append(h('p', { class: 'prompt' }, '1. Gut reaction. Where do you stand?'), scale('a', 'Your first stance', draw));
        if (st.a == null) return;
        const all = c.pro.map((x, i) => ['pro', i, x]).concat(c.con.map((x, i) => ['con', i, x]));
        const needed = Math.min(2, c.pro.length) + Math.min(2, c.con.length);
        body.append(h('p', { class: 'prompt' }, '2. Hear both sides. Open at least two arguments from each.'));
        const cols = h('div', { class: 'db-cols' });
        [['pro', '👍 For', c.pro], ['con', '👎 Against', c.con]].forEach(([side, label, list]) => {
          const col = h('div', { class: 'db-col ' + side }, h('h4', {}, label));
          list.forEach((x, i) => { const k = side + i, open = st.seen.includes(k); col.append(h('button', { class: 'db-arg' + (open ? ' open' : ''), 'aria-expanded': String(open), onclick: () => { if (!st.seen.includes(k)) { st.seen.push(k); save(); draw(); } }, html: `<b>${x[0]}</b>${open ? `<span>${x[1]}</span>` : '<span class="tap">Tap to hear it out</span>'}` })); });
          cols.append(col);
        });
        body.append(cols);
        const heard = side => st.seen.filter(k => k.startsWith(side)).length >= Math.min(2, c[side].length);
        if (!(heard('pro') && heard('con'))) { body.append(h('p', { class: 'pt-note' }, `${st.seen.length} of at least ${needed} arguments heard.`)); return; }
        body.append(h('p', { class: 'prompt' }, '3. Now where do you stand?'), scale('b', 'Your stance now', draw));
        if (st.b == null) return;
        body.append(h('p', { class: 'prompt' }, '4. Which argument carried the most weight for you?'));
        const pickw = h('div', { class: 'db-top' });
        all.filter(([s, i]) => st.seen.includes(s + i)).forEach(([s, i, x]) => pickw.append(h('button', { class: 'db-chip ' + s + (st.top === s + i ? ' on' : ''), 'aria-pressed': String(st.top === s + i), onclick: () => { st.top = s + i; save(); draw(); api.done('You weighed both sides. That is what thinkers do! ⚖️'); } }, x[0])));
        body.append(pickw);
        if (st.top == null) return;
        const move = st.b - st.a;
        const f = feedback(body);
        say(f, true, (move === 0 ? '🧭 <b>You held your ground.</b> That is a fine result, as long as you can answer the strongest argument on the other side.' : `🔄 <b>You moved ${Math.abs(move)} step${Math.abs(move) > 1 ? 's' : ''} towards “${move > 0 ? 'agree' : 'disagree'}”.</b> Changing your mind when the evidence is good is a strength, not a weakness.`) + ' ' + (c.verdict || ''));
      };
      draw();
    }
  });

  /* ---------- design within limits ----------
     { w:'design', q, budget:n, unit:'$', needs:[[key, label]], parts:[[name, cost, [keys], note]], why:html, over:'what the budget is called' }
     Many designs can pass. The check is: every need covered, inside the budget. */
  register('design', {
    kind: 'Design it',
    render(body, c, api) {
      const st = Object.assign({ on: [] }, api.state() || {});
      const unit = c.unit == null ? '$' : c.unit, money = n => (unit === '$' ? '$' + n : n + ' ' + unit);
      body.append(h('p', { class: 'prompt', html: c.q }));
      const meter = h('div', { class: 'ds-meter' }), needs = h('ul', { class: 'ds-needs' }), parts = h('div', { class: 'ds-parts' }), f = h('div', { class: 'feedback', role: 'status', 'aria-live': 'polite' });
      const go = h('button', { class: 'btn small mod' }, '🧪 Test my design');
      body.append(h('div', { class: 'ds-top' }, meter, needs), parts, h('div', { class: 'row' }, go), f);
      const cost = () => st.on.reduce((a, i) => a + c.parts[i][1], 0);
      const covered = k => st.on.some(i => (c.parts[i][2] || []).includes(k));
      const draw = () => {
        const sum = cost(), pct = Math.min(100, 100 * sum / c.budget);
        meter.innerHTML = `<small>${c.over || 'Budget'}</small><b class="${sum > c.budget ? 'over' : ''}">${money(sum)} <span>of ${money(c.budget)}</span></b><div class="track"><i class="${sum > c.budget ? 'over' : ''}" style="width:${pct}%"></i></div>`;
        needs.innerHTML = c.needs.map(([k, label]) => `<li class="${covered(k) ? 'ok' : ''}"><span aria-hidden="true">${covered(k) ? '✅' : '⬜'}</span> ${label}</li>`).join('');
        parts.innerHTML = '';
        c.parts.forEach((p, i) => { const on = st.on.includes(i); parts.append(h('button', { class: 'ds-part' + (on ? ' on' : ''), 'aria-pressed': String(on), onclick: () => { st.on = on ? st.on.filter(x => x !== i) : st.on.concat(i); api.setState(st); f.className = 'feedback'; draw(); }, html: `<b>${p[0]}</b><em>${money(p[1])}</em>${on && p[3] ? `<span>${p[3]}</span>` : ''}` })); });
      };
      go.onclick = () => {
        const sum = cost(), missing = c.needs.filter(([k]) => !covered(k)), wasted = st.on.filter(i => !(c.parts[i][2] || []).length);
        if (!st.on.length) { toast('Pick some parts first. Any first draft will do! 🧩'); return; }
        if (missing.length || sum > c.budget) {
          const msg = (missing.length ? `Not there yet: ${missing.length === 1 ? 'one need is' : missing.length + ' needs are'} still uncovered (${missing.map(m => m[1].replace(/<[^>]+>/g, '')).join('; ')}). ` : '') + (sum > c.budget ? `You are ${money(sum - c.budget)} over. What could you swap for something cheaper that still does the job? ` : '') + (wasted.length ? 'Tip: one of your picks covers none of the needs.' : '');
          say(f, false, '🛠️ ' + msg + '<br><span class="gem">💎 First drafts rarely pass. Saved to your Wisdom Book.</span>');
          api.wisdom('Designing means trading off: cover every need first, then trim the cost. ' + (c.why || ''));
        } else {
          say(f, true, `✅ <b>It works,</b> with ${money(c.budget - sum)} to spare. ` + (wasted.length ? 'One pick was not pulling its weight, though. Can you spot it? ' : '') + (c.why || '') + ' There is more than one design that passes. Can you find a cheaper one?');
          api.done('Design approved! 📐');
        }
      };
      draw();
      if (api.isDone()) say(f, true, '✅ Design approved earlier. ' + (c.why || ''));
    }
  });

  /* ---------- reflect, in several forms ---------- */
  const caseOf = fid => { const id = fid.split('/')[0]; for (const m of window.MODULES || []) for (const q of m.quests) for (const k of q.cases) if (k[0] === id) return { id, title: k[1] }; return { id, title: 'this case' }; };
  const FORM = {
    write: ['✍️', 'Journal'], line: ['💬', 'One line'], rate: ['🎚️', 'Rate it'],
    teach: ['🧑‍🏫', 'Teach a friend'], shift: ['🔄', 'Then and now'], sketch: ['✏️', 'Sketch it']
  };
  const RATES = [['🌱', 'Just met it'], ['🚶', 'Getting there'], ['🙂', 'Mostly got it'], ['💪', 'Could use it'], ['🧑‍🏫', 'Could teach it']];
  const RATE_ASK = ['What is the one thing that is still foggy? Naming it is half the job.', 'Which part would you like to see one more example of?', 'What would move you up one step?', 'Where could you use this outside class?', 'What made it click for you?'];
  register('reflect', {
    kind: 'Reflect',
    render(body, c, api) {
      const cs = caseOf(api.id), pick = (window.REFLECT_FORM || {})[cs.id] || [];
      const form = FORM[pick[0]] ? pick[0] : 'write', lpk = pick[1] || c.lp;
      const lp = (window.LEARNER_PROFILE || {})[lpk] || { icon: '🪞', name: 'Reflective' };
      const title = c.title || cs.title, st = Object.assign({}, api.state() || {});
      const saved = h('span', { class: 'saved' }, '✓ saved');
      const flash = () => { saved.classList.add('on'); setTimeout(() => saved.classList.remove('on'), 1200); };
      const keep = (text, ok) => { Store.setJournal(api.id, text, lpk, FORM[form][1] + ': ' + title); flash(); if (ok) api.done(lp.icon + ' Reflection saved. Your ' + lp.name + ' star grows!'); };
      let t; const later = fn => { clearTimeout(t); t = setTimeout(fn, 500); };
      body.append(h('p', {}, h('span', { class: 'lp' }, lp.icon + ' ' + lp.name), ' ', h('span', { class: 'lp form' }, FORM[form][0] + ' ' + FORM[form][1])));
      const hint = () => h('p', { class: 'rf-more', html: '<b>Something to chew on:</b> ' + c.q });
      const field = (label, key, ph, max) => { const i = h('input', { class: 'inp', type: 'text', placeholder: ph || '', maxlength: max || 200, 'aria-label': label.replace(/<[^>]+>/g, '') }); i.value = st[key] || ''; const w = h('label', { class: 'rf-field' }, h('span', { html: label }), i); return [w, i]; };

      if (form === 'write') {
        body.append(h('p', { class: 'prompt', html: c.q }));
        const ta = h('textarea', { class: 'inp', placeholder: 'Your private journal: only you can see this (it stays in this browser).' });
        const j = Store.journal(api.id); ta.value = j ? j.text : '';
        ta.addEventListener('input', () => later(() => keep(ta.value, ta.value.trim().length >= 15)));
        body.append(ta);
      } else if (form === 'line') {
        body.append(h('p', { class: 'prompt', html: c.q }), h('p', { class: 'pt-note' }, 'Answer in one line, 140 characters at most. Make every word earn its place.'));
        const i = h('input', { class: 'inp rf-line', type: 'text', maxlength: 140, placeholder: 'One line, just for you…', 'aria-label': 'Your one-line answer' });
        const count = h('small', { class: 'rf-count' });
        const j = Store.journal(api.id); i.value = j ? j.text : '';
        const upd = () => { count.textContent = (140 - i.value.length) + ' left'; };
        i.addEventListener('input', () => { upd(); later(() => keep(i.value, i.value.trim().length >= 15)); });
        upd(); body.append(i, count);
      } else if (form === 'rate') {
        body.append(h('p', { class: 'prompt', html: `How do you feel about <b>${esc(title)}</b> right now? Be honest: this is only for you.` }));
        const scale = h('div', { class: 'rf-rate', role: 'group', 'aria-label': 'How confident do you feel' }), more = h('div');
        const text = () => `${RATES[st.r][0]} ${RATES[st.r][1]} (${st.r + 1} of 5)` + (st.note ? '. ' + st.note : '');
        const draw = () => {
          scale.innerHTML = '';
          RATES.forEach((r, i) => scale.append(h('button', { class: 'rf-r' + (st.r === i ? ' on' : ''), 'aria-pressed': String(st.r === i), onclick: () => { st.r = i; api.setState(st); draw(); keep(text(), true); } }, h('i', {}, r[0]), r[1])));
          more.innerHTML = '';
          if (st.r != null) { const [w, inp] = field(RATE_ASK[st.r] + ' <small>(optional)</small>', 'note', 'A few words…'); inp.addEventListener('input', () => { st.note = inp.value; api.setState(st); later(() => keep(text(), true)); }); more.append(w, hint()); }
        };
        draw(); body.append(scale, more);
      } else if (form === 'teach') {
        body.append(h('p', { class: 'prompt', html: `A friend missed <b>${esc(title)}</b>. Teach it to them by finishing these starters. Use your own words, the way you would say it out loud.` }));
        const rows = [['The big idea is…', 'a'], ['It matters because…', 'b'], ['Watch out for…', 'c']].map(([l, k]) => field(l, k, 'Keep it simple…'));
        const upd = () => { rows.forEach(([, i], n) => { st['abc'[n]] = i.value; }); api.setState(st); const parts = ['The big idea is', 'It matters because', 'Watch out for'].map((l, n) => st['abc'[n]] && st['abc'[n]].trim() ? l + ' ' + st['abc'[n]].trim() : '').filter(Boolean); later(() => keep(parts.join('\n'), parts.filter(p => p.length > 24).length >= 2)); };
        rows.forEach(([w, i]) => { i.addEventListener('input', upd); body.append(w); });
        body.append(h('p', { class: 'pt-note' }, 'Two starters finished is enough. If you can teach it, you know it.'), hint());
      } else if (form === 'shift') {
        body.append(h('p', { class: 'prompt', html: `Think back to before you opened <b>${esc(title)}</b>. What has shifted?` }));
        const A = field('Before this case, I thought…', 'a', 'or: I had never thought about…'), B = field('Now I think…', 'b', '');
        const upd = () => { st.a = A[1].value; st.b = B[1].value; api.setState(st); const ok = st.a.trim().length >= 8 && st.b.trim().length >= 8; later(() => keep((st.a.trim() ? 'Before, I thought ' + st.a.trim() : '') + (st.b.trim() ? '\nNow I think ' + st.b.trim() : ''), ok)); };
        [A, B].forEach(([w, i]) => { i.addEventListener('input', upd); body.append(w); });
        body.append(hint());
      } else if (form === 'sketch') {
        body.append(h('p', { class: 'prompt', html: `Close your notes and draw <b>${esc(title)}</b> from memory: a diagram, a doodle, a mind map. No art skills needed. What you can draw, you understand.` }));
        const cv = h('canvas', { class: 'rf-pad', width: 600, height: 300, role: 'img', 'aria-label': 'Sketch pad' }), ctx = cv.getContext('2d');
        st.s = st.s || [];
        const pts = () => st.s.reduce((a, s) => a + s.length, 0);
        const paint = () => { ctx.clearRect(0, 0, 600, 300); ctx.lineWidth = 3; ctx.lineCap = ctx.lineJoin = 'round'; ctx.strokeStyle = '#1f2540'; st.s.forEach(s => { ctx.beginPath(); s.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); if (s.length === 1) ctx.lineTo(s[0][0] + .1, s[0][1]); ctx.stroke(); }); };
        const [capW, cap] = field('Give your sketch a title <small>(optional)</small>', 'cap', 'e.g. How a packet finds its way');
        const store = () => { api.setState(st); keep('Sketch' + (st.paper ? ' (on paper)' : '') + (st.cap ? ': ' + st.cap : ''), st.paper || pts() >= 25); };
        let cur = null;
        const at = e => { const r = cv.getBoundingClientRect(); return [Math.round((e.clientX - r.left) * 600 / r.width), Math.round((e.clientY - r.top) * 300 / r.height)]; };
        cv.addEventListener('pointerdown', e => { if (pts() > 3000) { toast('Your sketch pad is full. Clear it to draw more.'); return; } cv.setPointerCapture(e.pointerId); cur = [at(e)]; st.s.push(cur); paint(); e.preventDefault(); });
        cv.addEventListener('pointermove', e => { if (!cur) return; const p = at(e), l = cur[cur.length - 1]; if (Math.abs(p[0] - l[0]) + Math.abs(p[1] - l[1]) >= 4) { cur.push(p); paint(); } });
        const end = () => { if (cur) { cur = null; store(); } };
        cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
        cap.addEventListener('input', () => { st.cap = cap.value; later(store); });
        const paper = h('input', { type: 'checkbox' }); paper.checked = !!st.paper; paper.addEventListener('change', () => { st.paper = paper.checked; store(); });
        body.append(cv, h('div', { class: 'row' }, h('button', { class: 'btn soft small', onclick: () => { st.s = []; paint(); api.setState(st); } }, '🧽 Clear'), h('label', { class: 'rf-paper' }, paper, ' I drew it on paper instead')), capW, hint());
        paint();
      }
      body.append(h('div', { class: 'row' }, saved));
    }
  });
})();
