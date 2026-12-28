/* Mira's Code Quest: interactive picture glossary.
   Needs window.GLOSSARY (content/glossary.js), window.MODULES and Q (js/core.js). */
(function () {
  'use strict';
  const DATA = (window.GLOSSARY || []).slice();
  const MODS = window.MODULES || [];
  const SEEN_KEY = 'ibcs.glossary.seen.v1';
  let seen = {};
  try { seen = JSON.parse(localStorage.getItem(SEEN_KEY) || '{}'); } catch (e) {}
  const saveSeen = () => { try { localStorage.setItem(SEEN_KEY, JSON.stringify(seen)); } catch (e) {} };

  // where each term lives in the syllabus map, and whether it is HL only
  const caseInfo = {};
  MODS.forEach(m => m.quests.forEach(q => q.cases.forEach(c => {
    caseInfo[c[0]] = { m, q, title: c[1], hl: !!(m.hl || q.hl || c[2]) };
  })));
  const byId = {};
  DATA.forEach(e => {
    const ci = caseInfo[e.c] || {};
    e.mod = ci.m || { id: e.c.slice(0, 2), color: '#7c5cff', soft: '#efeaff', title: '' };
    e.quest = ci.q; e.caseTitle = ci.title || ''; e.hl = !!ci.hl;
    e.text = (e.t + ' ' + strip(e.d) + ' ' + strip(e.x) + ' ' + strip(e.e)).toLowerCase();
    byId[e.id] = e;
  });
  DATA.sort((a, b) => a.t.localeCompare(b.t, 'en', { sensitivity: 'base' }));

  function strip(s) { return String(s || '').replace(/<[^>]+>/g, ''); }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function initials(t) { return t.replace(/\(.*?\)/g, '').split(/[\s–-]+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase(); }
  function pic(e, cls) {
    const ph = `<span class="${cls} gl-ph" aria-hidden="true"><b>${esc(e.mod.emoji || '')}</b><i>${esc(initials(e.t))}</i></span>`;
    return e.p ? `<img class="${cls}" src="img/glossary/${e.id}.webp" alt="" width="480" height="480" loading="lazy" decoding="async">` : ph;
  }
  function modStyle(e) { return `--c:${e.mod.color};--cs:${e.mod.soft}`; }
  function lessonHref(e) { return e.quest ? `lesson.html?q=${e.quest.id}#${e.c}` : 'index.html'; }

  const state = { q: '', mod: 'all', hl: 'all', letter: '' };
  let shown = [], current = null, quiz = null;

  function mount() {
    const app = document.getElementById('app');
    app.innerHTML = `
    <section class="gl-hero wrap">
      <div class="gl-hero-text">
        <small class="gl-kicker">📖 Mira's field notebook</small>
        <h1>Picture <span>glossary</span></h1>
        <p>${DATA.length} key terms from the 2027 IB Computer Science course, each with its own picture. Guess what a term means, select its card to check, then jump straight to the case where Mira investigates it.</p>
        <ul class="gl-steps"><li>👆 Pick a card</li><li>💡 Reveal its meaning</li><li>⚡ Test yourself</li></ul>
        <div class="gl-progress" id="gl-progress"></div>
      </div>
      <div class="gl-hero-art" aria-hidden="true" id="gl-hero-art"></div>
    </section>
    <section class="wrap gl" id="glossary-app">
      <div class="gl-tools">
        <label class="gl-search"><span aria-hidden="true">🔍</span><span class="sr">Search the glossary</span>
          <input type="search" id="gl-q" placeholder="Search ${DATA.length} terms, for example cache" autocomplete="off" spellcheck="false"></label>
        <button type="button" class="btn gl-quizbtn" id="gl-quiz">⚡ Test yourself</button>
      </div>
      <div class="gl-chips" role="group" aria-label="Filter by module" id="gl-mods"></div>
      <div class="gl-row2">
        <div class="gl-level" role="group" aria-label="Filter by level" id="gl-level">
          <button type="button" data-hl="all" aria-pressed="true">All levels</button>
          <button type="button" data-hl="sl" aria-pressed="false">SL terms</button>
          <button type="button" data-hl="hl" aria-pressed="false"><span class="hl">HL</span> only</button>
        </div>
        <nav class="gl-letters" aria-label="Jump to a letter" id="gl-letters"></nav>
      </div>
      <p class="gl-status" id="gl-status" aria-live="polite"></p>
      <div class="gl-grid" id="gl-grid"></div>
      <dialog class="gl-dialog" id="gl-dialog" aria-labelledby="gl-title"><div class="gl-dialog-in" id="gl-dialog-in"></div></dialog>
    </section>`;
    // a few pictures for the hero
    const withPic = DATA.filter(e => e.p);
    const heroPicks = (withPic.length >= 4 ? Q.shuffle(withPic) : Q.shuffle(DATA)).slice(0, 4);
    document.getElementById('gl-hero-art').innerHTML = heroPicks.map(e => `<div style="${modStyle(e)}">${pic(e, 'gl-hero-img')}</div>`).join('');

    const mods = document.getElementById('gl-mods');
    const chip = (key, label, n, style) => `<button type="button" class="gl-chip" data-mod="${key}" aria-pressed="${key === 'all'}" style="${style || ''}">${label} <span>${n}</span></button>`;
    mods.innerHTML = chip('all', 'All modules', DATA.length) + MODS.map(m =>
      chip(m.id, `<b>${m.id}</b> ${esc(m.title)}`, DATA.filter(e => e.mod.id === m.id).length, `--c:${m.color};--cs:${m.soft};--cd:${m.dark || m.color}`)).join('');
    const letters = [...new Set(DATA.map(e => e.t[0].toUpperCase()))];
    document.getElementById('gl-letters').innerHTML = letters.map(l => `<button type="button" data-letter="${l}">${l}</button>`).join('');

    const input = document.getElementById('gl-q');
    input.addEventListener('input', () => { state.q = input.value; state.letter = ''; render(); });
    mods.addEventListener('click', ev => {
      const b = ev.target.closest('[data-mod]'); if (!b) return;
      state.mod = b.dataset.mod;
      mods.querySelectorAll('[data-mod]').forEach(c => c.setAttribute('aria-pressed', String(c === b)));
      render();
    });
    document.getElementById('gl-level').addEventListener('click', ev => {
      const b = ev.target.closest('[data-hl]'); if (!b) return;
      state.hl = b.dataset.hl;
      ev.currentTarget.querySelectorAll('[data-hl]').forEach(c => c.setAttribute('aria-pressed', String(c === b)));
      render();
    });
    document.getElementById('gl-letters').addEventListener('click', ev => {
      const b = ev.target.closest('[data-letter]'); if (!b) return;
      const card = [...document.querySelectorAll('#gl-grid .gl-card')].find(c => c.dataset.letter === b.dataset.letter);
      if (card) { card.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }); card.focus({ preventScroll: true }); }
      else Q.toast(`No ${b.dataset.letter} terms with the current filters`);
    });
    document.getElementById('gl-grid').addEventListener('click', ev => {
      const b = ev.target.closest('[data-id]'); if (b) openTerm(byId[b.dataset.id]);
    });
    document.getElementById('gl-quiz').addEventListener('click', startQuiz);
    wireDialog();
    render();
    fromHash();
    window.addEventListener('hashchange', fromHash);
  }

  /* ---------- grid ---------- */
  function matches() {
    const q = state.q.trim().toLowerCase();
    let list = DATA.filter(e => (state.mod === 'all' || e.mod.id === state.mod) &&
      (state.hl === 'all' || (state.hl === 'hl') === e.hl) && (!q || e.text.includes(q)));
    if (q) {
      const rank = e => { const t = e.t.toLowerCase(); return t.startsWith(q) ? 0 : t.includes(q) ? 1 : 2; };
      list = list.sort((a, b) => rank(a) - rank(b) || a.t.localeCompare(b.t));
    }
    return list;
  }
  function render() {
    shown = matches();
    const grid = document.getElementById('gl-grid');
    grid.innerHTML = shown.map(e => `
      <button type="button" class="gl-card${e.hl ? ' hl-item' : ''}${seen[e.id] ? ' seen' : ''}" data-id="${e.id}" data-letter="${e.t[0].toUpperCase()}" style="${modStyle(e)}">
        ${pic(e, 'gl-card-img')}
        <span class="gl-card-body">
          <span class="gl-card-term">${esc(e.t)}</span>
          <span class="gl-card-meta"><span class="gl-mod">${e.mod.id}</span>${e.hl ? '<span class="hl">HL</span>' : ''}<span class="gl-card-hint">${seen[e.id] ? '✓ Seen' : 'Reveal'}</span></span>
        </span>
      </button>`).join('');
    const st = document.getElementById('gl-status');
    st.textContent = shown.length
      ? `${shown.length} ${shown.length === 1 ? 'term' : 'terms'}${state.q.trim() ? '' : ', A to Z'}. Select a card to reveal its meaning.`
      : `No terms match "${state.q.trim()}". Try a shorter word, or choose All modules.`;
    const have = new Set(shown.map(e => e.t[0].toUpperCase()));
    document.querySelectorAll('#gl-letters [data-letter]').forEach(b => { b.disabled = !have.has(b.dataset.letter) || !!state.q.trim(); });
    drawProgress();
  }
  function drawProgress() {
    const n = DATA.filter(e => seen[e.id]).length, pct = Math.round(100 * n / DATA.length);
    document.getElementById('gl-progress').innerHTML =
      `<div class="gl-bar"><i style="width:${pct}%"></i></div><span>You have revealed <b>${n}</b> of ${DATA.length} terms (${pct}%).</span>` +
      (n ? ' <button type="button" class="gl-reset" id="gl-reset">Reset</button>' : '');
    const r = document.getElementById('gl-reset');
    if (r) r.onclick = () => { if (confirm('Clear the record of which glossary terms you have revealed?')) { seen = {}; saveSeen(); Q.track('event/glossary/reset', 'Glossary reset'); render(); } };
  }

  /* ---------- term dialog ---------- */
  let dialog, body;
  function wireDialog() {
    dialog = document.getElementById('gl-dialog'); body = document.getElementById('gl-dialog-in');
    dialog.addEventListener('click', ev => {
      if (ev.target === dialog) { shut(); return; }
      const b = ev.target.closest('button'); if (!b) return;
      const act = b.dataset.act;
      if (act === 'close') shut();
      else if (act === 'prev') step(-1);
      else if (act === 'next') step(1);
      else if (act === 'quiz-next') nextQuestion();
      else if (b.dataset.goto) openTerm(byId[b.dataset.goto]);
      else if (b.dataset.pick) pick(b.dataset.pick);
    });
    dialog.addEventListener('keydown', ev => {
      if (ev.target.closest && ev.target.closest('input,textarea')) return;
      if (ev.key === 'ArrowLeft') step(-1); else if (ev.key === 'ArrowRight') step(1);
    });
    dialog.addEventListener('close', () => { if (!dialog.open) shut(); });
  }
  const closeBtn = () => '<button type="button" class="gl-close" data-act="close" aria-label="Close">✕</button>';
  function show() { if (dialog.open) return; if (dialog.showModal) dialog.showModal(); else dialog.setAttribute('open', ''); }
  function setHash(id) { try { history.replaceState(null, '', id ? '#term-' + id : location.pathname + location.search); } catch (e) {} }

  function openTerm(e) {
    if (!e) return;
    quiz = null; current = e;
    if (!seen[e.id]) { seen[e.id] = Date.now(); saveSeen(); Q.track('event/glossary/' + e.id, 'Glossary: ' + e.t); }
    const list = shown.includes(e) ? shown : DATA, i = list.indexOf(e);
    const related = DATA.filter(o => o !== e && o.c === e.c).concat(DATA.filter(o => o !== e && o.c !== e.c && o.quest && e.quest && o.quest.id === e.quest.id)).slice(0, 6);
    body.setAttribute('style', modStyle(e));
    body.className = 'gl-dialog-in';
    body.innerHTML = closeBtn() + `<div class="gl-body">
      <div class="gl-term">
        <div class="gl-term-pic">${pic(e, 'gl-term-img')}</div>
        <div class="gl-term-text">
          <span class="gl-tag"><span class="gl-mod">${e.mod.id}</span> ${esc(e.mod.title)} · ${e.c}${e.hl ? ' <span class="hl">HL</span>' : ''}</span>
          <h2 id="gl-title">${esc(e.t)}</h2>
          <p class="gl-def">${e.d}</p>
          <p class="gl-expl">${e.x}</p>
          <div class="gl-ex"><span>💡 Example</span><p>${e.e}</p></div>
          <a class="btn gl-go" href="${lessonHref(e)}">🔍 Investigate it in case ${e.c}${e.caseTitle ? ': ' + esc(e.caseTitle) : ''}</a>
        </div>
      </div>
      ${related.length ? `<div class="gl-related"><span>Related terms</span>${related.map(o => `<button type="button" data-goto="${o.id}">${esc(o.t)}</button>`).join('')}</div>` : ''}
    </div>
    <div class="gl-nav">
      <button type="button" data-act="prev"${i <= 0 ? ' disabled' : ''}>← Previous</button>
      <span>${i + 1} of ${list.length}</span>
      <button type="button" data-act="next"${i >= list.length - 1 ? ' disabled' : ''}>Next →</button>
    </div>`;
    show(); setHash(e.id);
    const card = document.querySelector(`#gl-grid [data-id="${e.id}"]`);
    if (card && !card.classList.contains('seen')) { card.classList.add('seen'); const h = card.querySelector('.gl-card-hint'); if (h) h.textContent = '✓ Seen'; drawProgress(); }
  }
  function step(d) {
    if (!current || quiz) return;
    const list = shown.includes(current) ? shown : DATA;
    const e = list[list.indexOf(current) + d]; if (e) openTerm(e);
  }
  function shut() {
    const id = current && current.id;
    current = null; quiz = null;
    if (dialog.open) dialog.close();
    if (/^#term-/.test(location.hash)) setHash('');
    const card = id && document.querySelector(`#gl-grid [data-id="${id}"]`); if (card) card.focus();
  }

  /* ---------- test yourself ---------- */
  function startQuiz() { quiz = { right: 0, asked: 0, streak: 0, seen: {} }; current = null; nextQuestion(); show(); setHash(''); Q.track('event/glossary/quiz', 'Glossary quiz started'); }
  function pool() { return (shown.length >= 4 ? shown : DATA).filter(e => !e.nq); }
  function nextQuestion() {
    const p = pool();
    let fresh = p.filter(e => !quiz.seen[e.id]); if (!fresh.length) { quiz.seen = {}; fresh = p; }
    const e = fresh[Math.floor(Math.random() * fresh.length)];
    quiz.seen[e.id] = 1; quiz.answer = e; quiz.done = false;
    // believable wrong options: same case first, then same quest, then same module
    const same = Q.shuffle(DATA.filter(o => o !== e && o.c === e.c));
    const quest = Q.shuffle(DATA.filter(o => o !== e && o.c !== e.c && o.quest && e.quest && o.quest.id === e.quest.id));
    const mod = Q.shuffle(DATA.filter(o => o !== e && o.mod.id === e.mod.id && !(o.quest && e.quest && o.quest.id === e.quest.id)));
    const options = Q.shuffle([e].concat(same.concat(quest, mod).slice(0, 3)));
    body.setAttribute('style', modStyle(e));
    body.className = 'gl-dialog-in gl-quiz';
    body.innerHTML = closeBtn() + `<div class="gl-body">
      <div class="gl-quiz-head"><span class="gl-tag">⚡ Test yourself · ${state.mod === 'all' ? 'all modules' : state.mod}${state.q.trim() ? ' · matching "' + esc(state.q.trim()) + '"' : ''}</span>
        <span class="gl-score" id="gl-score">Score ${quiz.right} of ${quiz.asked}</span></div>
      <div class="gl-term">
        <div class="gl-term-pic">${pic(e, 'gl-term-img')}</div>
        <div class="gl-term-text">
          <h2 id="gl-title">Which term is this?</h2>
          <p class="gl-def">${e.d}</p>
          <div class="gl-options">${options.map(o => `<button type="button" class="chip" data-pick="${o.id}">${esc(o.t)}</button>`).join('')}</div>
          <div class="gl-feedback" id="gl-feedback" aria-live="polite"></div>
        </div>
      </div></div>
    <div class="gl-nav"><span></span><span></span><button type="button" data-act="quiz-next" id="gl-quiz-next" hidden>Next question →</button></div>`;
  }
  function pick(id) {
    if (!quiz || quiz.done) return;
    quiz.done = true; quiz.asked++;
    const a = quiz.answer, ok = id === a.id;
    if (ok) { quiz.right++; quiz.streak++; } else quiz.streak = 0;
    body.querySelectorAll('[data-pick]').forEach(b => { b.disabled = true; if (b.dataset.pick === a.id) b.classList.add('ok'); else if (b.dataset.pick === id) b.classList.add('no'); });
    const f = body.querySelector('#gl-feedback');
    f.className = 'gl-feedback ' + (ok ? 'ok' : 'no');
    f.innerHTML = `<strong>${ok ? Q.pick(Q.cheers) : 'Not quite: it is ' + esc(a.t) + '. Every wrong guess is a clue! 💎'}</strong> ${a.x} <button type="button" class="gl-linkbtn" data-goto="${a.id}">Open the card</button>`;
    if (!seen[a.id]) { seen[a.id] = Date.now(); saveSeen(); }
    body.querySelector('#gl-score').textContent = `Score ${quiz.right} of ${quiz.asked}`;
    if (ok && quiz.streak > 0 && quiz.streak % 5 === 0) { Q.confetti(80); Q.toast(`${quiz.streak} in a row! 🔥`); }
    const n = body.querySelector('#gl-quiz-next'); n.hidden = false; n.focus();
  }

  function fromHash() {
    const m = /^#term-([a-z0-9-]+)$/.exec(location.hash);
    if (m && byId[m[1]]) openTerm(byId[m[1]]);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
