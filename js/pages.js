/* Page renderers: home, module map, quest (lesson) and journey pages */
(function () {
  'use strict';
  const { Store, Progress, $, $$, h, esc, qs, modById, questById, toast, celebrate, ring, setModColors } = window.Q;
  const MODS = () => window.MODULES;
  const LP = () => window.LEARNER_PROFILE;
  const includeHL = () => Store.path === 'HL';
  const VQ = ((document.currentScript && document.currentScript.src.match(/\?v=[\w.-]+/)) || [''])[0];
  const PLOT = id => (window.PLOT || {})[id];
  const solved = id => !!(Store.getState(id + '.mystery') || {}).solved;
  /* the cases of a land, flat, with what the mystery needs to know about each */
  const landCases = m => { const out = []; m.quests.forEach(q => q.cases.forEach(c => out.push({ id: c[0], title: c[1], hl: !!c[2], q: q.id }))); return out; };
  /* every case of the course in map order */
  const course = () => { const out = []; MODS().forEach(m => m.quests.forEach(q => q.cases.forEach(c => out.push({ id: c[0], title: c[1], hl: !!c[2], q, m })))); return out; };
  const onPath = c => includeHL() || !c.hl;
  const caseHref = c => `lesson.html?q=${c.q.id || c.q}#${c.id}`;
  const HLTAG = '<span class="hl">HL</span>';
  /* a land with nothing but HL cases is optional on the SL path: it is counted on its own, never in the SL totals */
  const isExtra = m => !includeHL() && !Progress.moduleCases(m, false).length;
  const landSum = m => Progress.sum(Progress.moduleCases(m, includeHL() || isExtra(m)));
  /* where to go on: the first case with something left to try, or else the first one with a parked lab */
  const nextOpen = list => list.find(c => !Progress.caseClear(c.id)) || list.find(c => !Progress.caseComplete(c.id));
  /* clues a learner must find before naming the culprit: the non-HL ones on the SL path (when the land has any), otherwise all */
  const cluesNeeded = m => { const all = landCases(m); const core = all.some(c => !c.hl); return all.filter(c => includeHL() || !c.hl || !core); };

  /* ================= HOME ================= */
  function home() {
    const root = $('#app');
    root.innerHTML = `
    <section class="hero">
      <img src="${Q.charImg('hero.jpg')}" data-ch="hero.jpg" alt="Mira, a young student with a backpack, walks along a glowing path toward a city of computer chips, with her floating robot friend Bit" fetchpriority="high">
      <div class="copy"><div class="card">
        <h1>Mira’s <span class="grad">Code Quest</span></h1>
        <p class="lead">Join Mira and her pocket robot <b>Bit</b> on a two-year adventure through <b>IB Computer Science</b>. Crack cases, run real code, build tiny machines, and collect wisdom from every mistake.</p>
        <div class="row"><a class="btn" id="cont" href="module.html?m=A1">Start the adventure 🚀</a><a class="btn soft" href="#map">See the map</a></div>
      </div></div>
    </section>
    <div class="wrap">
      <div class="stats" id="stats"></div>
      <div id="map"></div>
      <section class="ws-door"><img src="${Q.charImg('workshop.jpg')}" data-ch="workshop.jpg" alt="Mira holds up a small glowing globe in her workshop while Bit hovers beside her" loading="lazy">
        <div><span class="tag">Bonus land</span><h2>🛠️ The Maker’s Workshop</h2>
        <p>Ready to use what you know for someone else? Grow worlds from a single number, catch saboteurs with clever tests, boss around a very literal robot, then build an <b>impact portfolio</b> of things you made for real people.</p>
        <div class="row"><a class="btn" href="workshop.html">Enter the workshop</a><a class="btn soft" href="portfolio.html">🌍 My impact portfolio</a></div></div></section>
      <section style="margin-top:46px" class="twocol">
        <div class="panel" style="padding:20px">
          <h3>🕵️ How a case works</h3>
          <p>Every syllabus idea is a <b>case</b>. You meet a real-world mystery, investigate the clues, try something hands-on, and finish by reflecting. There are no exams here, just curiosity, experiments and lots of “aha!” moments.</p>
          <p>Every land also hides a bigger <b>mystery</b>. Each case you crack uncovers one clue for the land’s case file, and when you have enough, you name the culprit.</p>
          <p>Got something wrong? Brilliant. Each slip becomes a <b>💎 wisdom gem</b> in your <a href="journey.html">Wisdom Book</a>, because great computer scientists learn the most from their bugs.</p>
        </div>
        <div class="panel" style="padding:20px">
          <h3>🌟 The learner Mira wants to be</h3>
          <p>The ten IB learner profile attributes are stars in Mira’s sky. Reflections light them up on your <a href="journey.html">journey page</a>.</p>
          <div class="lp-strip">${Object.values(LP()).map(a => `<span class="lp-chip" title="${esc(a.blurb)}">${a.icon} ${a.name}</span>`).join('')}</div>
        </div>
      </section>
      <section class="gl-door" id="glossary" aria-labelledby="gl-h">
        <div class="gl-head">
          <div><h2 id="gl-h">📖 Glossary</h2>
          <p>Met a word that sounds like robot-speak? Every key word of the course has a picture, a plain meaning and an example. Look one up, or pick a card and see if you can explain it before you peek.</p></div>
          <a class="btn" href="glossary.html">Open the glossary</a>
        </div>
        <div class="gl-tools">
          <input class="inp" type="search" id="gl-q" placeholder="Look up a word, such as recursion" aria-label="Look up a word in the glossary" autocomplete="off">
          <button type="button" class="btn soft small" id="gl-more">🎲 Show other words</button>
        </div>
        <div class="gl-grid" id="gl-grid"></div>
        <p class="gl-note" id="gl-note" role="status"></p>
      </section>
    </div>`;
    drawMap(); drawStats(); drawGlossary();
    let path = Store.path;
    Store.onChange(() => { drawMap(); drawStats(); if (path !== Store.path) { path = Store.path; if (redrawWords) redrawWords(); } });
  }
  let redrawWords = null;

  /* Home page glossary section: a handful of picture cards, a look-up box, and a door to the full glossary. */
  function drawGlossary() {
    const grid = $('#gl-grid'), note = $('#gl-note'), box = $('#gl-q'), more = $('#gl-more');
    if (!grid) return;
    const start = () => {
      const G = window.GLOSSARY || [];
      if (!G.length) { more.hidden = true; box.hidden = true; return; }
      const hlCases = new Set(); MODS().forEach(m => m.quests.forEach(q => q.cases.forEach(c => { if (c[2] || m.hl) hlCases.add(c[0]); })));
      const count = () => (window.innerWidth < 560 ? 6 : 8);
      const card = e => h('a', { class: 'gl-card', href: 'glossary.html#term-' + e.id },
        h('img', { src: 'img/glossary/' + e.id + '.webp', alt: '', width: 96, height: 96, loading: 'lazy' }),
        h('span', {}, e.t), h('small', {}, e.c + (hlCases.has(e.c) ? ' · HL' : '')));
      const show = (list, text) => { grid.innerHTML = ''; list.forEach(e => grid.append(card(e))); note.textContent = text; };
      const lucky = () => {
        const pool = includeHL() ? G : G.filter(e => !hlCases.has(e.c));
        show(Q.shuffle(pool.slice()).slice(0, count()), count() + ' of ' + pool.length + (includeHL() ? '' : ' SL') + ' words. Tap a card to open it.');
      };
      const find = () => {
        const q = box.value.trim().toLowerCase();
        if (!q) { lucky(); return; }
        const hits = G.filter(e => e.t.toLowerCase().includes(q)).sort((a, b) => (b.t.toLowerCase().startsWith(q) - a.t.toLowerCase().startsWith(q)) || a.t.localeCompare(b.t));
        if (!hits.length) show([], 'No word matches “' + box.value.trim() + '” yet. Try a shorter spelling, or browse the full glossary.');
        else show(hits.slice(0, count()), hits.length > count() ? 'Showing ' + count() + ' of ' + hits.length + ' matches. The full glossary has them all.' : hits.length + (hits.length === 1 ? ' match.' : ' matches.'));
      };
      box.addEventListener('input', find);
      more.addEventListener('click', () => { box.value = ''; lucky(); });
      redrawWords = () => { if (!box.value.trim()) lucky(); };   /* the sample follows the SL/HL path; a search stays as it is */
      lucky();
    };
    if (window.GLOSSARY) { start(); return; }
    const sc = document.createElement('script'); sc.src = 'content/glossary.js' + VQ; sc.onload = start;
    sc.onerror = () => { more.hidden = true; box.hidden = true; };
    document.head.append(sc);
  }

  function drawStats() {
    const all = []; MODS().forEach(m => all.push(...Progress.moduleCases(m, includeHL())));
    const s = Progress.sum(all);
    const casesDone = all.filter(Progress.caseComplete).length;
    const mine = MODS().filter(m => !isExtra(m)), extra = MODS().filter(isExtra), bonus = extra.filter(m => solved(m.id)).length;
    const gems = Object.keys(Store.db.wisdom).length, refl = Object.keys(Store.db.journal).length;
    $('#stats').innerHTML = [
      ['🧭', s.pct + '%', 'of your ' + Store.path + ' journey'],
      ['🕵️', casesDone + '/' + all.length, 'cases cracked'],
      ['🗂️', mine.filter(m => solved(m.id)).length + '/' + mine.length, 'land mysteries solved' + (extra.length ? (bonus ? ', plus ' + bonus + ' HL bonus' : ' (' + extra.length + ' more on HL)') : '')],
      ...(s.parked ? [['🅿️', s.parked, s.parked === 1 ? 'lab parked for later' : 'labs parked for later', 'journey.html#parked']] : []),
      ['💎', gems, 'wisdom gems collected'],
      ['🪞', refl, 'reflections written'],
      ['🔥', Store.db.streak.days || 0, 'day learning streak']
    ].map(([i, b, t, to]) => `<div class="stat"><span class="ico">${i}</span><div><b>${b}</b><br>${to ? `<a href="${to}">${t}</a>` : `<span>${t}</span>`}</div></div>`).join('');
    // continue link: first unfinished case
    const go = nextOpen(course().filter(onPath)), a = $('#cont');
    if (go && a && s.done) { a.href = caseHref(go); a.textContent = 'Continue: ' + go.id + ' →'; }
  }

  function drawMap() {
    const map = $('#map'); map.innerHTML = '';
    [['A', 'Theme A · Concepts of computer science', 'How computing systems work'], ['B', 'Theme B · Computational thinking and problem-solving', 'How we use computing to solve real problems']].forEach(([t, title, sub]) => {
      map.append(h('div', { class: 'theme-head' }, h('h2', {}, title), h('p', {}, sub)));
      const g = h('div', { class: 'grid8', style: 'grid-template-columns:repeat(auto-fit,minmax(min(100%,250px),1fr))' });
      MODS().filter(m => m.theme === t).forEach(m => g.append(moduleCard(m)));
      map.append(g);
    });
    map.append(h('p', { class: 'legend', html: '<span><span class="hl">HL</span> = Additional Higher Level material</span><span>● filled dot = quest complete</span><span>Switch <b>SL / HL</b> at the top to set your path.</span>' }));
  }

  function moduleCard(m) {
    const p = landSum(m);
    const a = h('a', { class: 'mcard' + (m.hl ? ' hlonly hl-item' : ''), href: 'module.html?m=' + m.id, 'aria-label': `${m.id} ${m.title}, ${p.pct}% explored` });
    setModColors(a, m);
    a.innerHTML = `
      <div class="pic"><img src="${Q.charImg(m.id.toLowerCase() + '.jpg')}" data-ch="${m.id.toLowerCase()}.jpg" alt="" loading="lazy"><span class="mcode">${m.id}</span><span class="ring">${ring(p.pct, m.color)}</span></div>
      <div class="body">
        <span class="land">${m.emoji} ${m.land}</span>
        <h3>${m.title} ${m.hl ? '<span class="hl big">HL only</span>' : ''}</h3>
        <p class="q">${m.question}</p>
        ${PLOT(m.id) ? `<p class="mys">${PLOT(m.id).icon} <b>Mystery:</b> ${PLOT(m.id).title}${solved(m.id) ? ' <span class="ok">solved ✓</span>' : ''}</p>` : ''}
        <ul>${m.quests.map(q => {
          const cs = q.cases.filter(c => includeHL() || !c[2]).map(c => c[0]);
          const done = cs.length && cs.every(Progress.caseComplete);
          const hlCount = q.cases.filter(c => c[2]).length;
          const tag = q.hl ? ' <span class="hl">HL</span>' : hlCount ? ` <span class="hl" title="${hlCount} HL case${hlCount > 1 ? 's' : ''} inside">+${hlCount} HL</span>` : '';
          return `<li class="${done ? 'done' : ''} ${q.hl ? 'hl-item' : ''}"><span class="dot"></span><span><b>${q.id}</b> ${q.title}${tag}</span></li>`;
        }).join('')}</ul>
      </div>`;
    return a;
  }

  /* ================= MODULE ================= */
  function module() {
    const m = modById(qs('m')) || MODS()[0];
    document.title = `${m.id} ${m.title} · Mira's Code Quest`;
    const root = $('#app'); setModColors(document.body, m);
    root.innerHTML = `
      <section class="mhero" style="--c:${m.color};--cs:${m.soft};--cd:${m.dark}"><div class="wrap"><div class="inner">
        <div>
          <p class="crumbs"><a href="index.html">🗺️ Map</a> › ${m.id}</p>
          <span class="badge">${m.id}</span> ${m.hl ? '<span class="hl big">HL only</span>' : ''}
          <h1>${m.title}</h1>
          <p style="font-size:1.1em"><b>${m.emoji} ${m.land}.</b> ${m.question}</p>
          <div class="progressbar" aria-hidden="true"><i id="pbar" style="width:0"></i></div>
          <p id="ptext" style="font-size:.9rem;color:var(--ink-2)"></p>
          <div class="row"><a class="btn mod" id="mgo" href="lesson.html?q=${m.quests[0].id}">Begin 🚀</a>
          <button class="btn soft small" id="mreset">↺ Reset ${m.id} progress</button></div>
        </div>
        <img src="${Q.charImg(m.id.toLowerCase() + '.jpg')}" data-ch="${m.id.toLowerCase()}.jpg" alt="Illustration: Mira exploring ${esc(m.land)}">
      </div></div></section>
      <div class="wrap"><section class="casefile" id="casefile" aria-label="The mystery of this land" hidden></section><div class="trail" id="trail"></div></div>`;
    $('#mreset').onclick = () => { if (confirm(`Reset ${m.id}? This clears its progress, saved code, reflections and wisdom gems. It cannot be undone.`)) { Store.resetPrefix(m.id + '.'); toast(m.id + ' reset. A fresh adventure awaits!'); } };
    const plot = PLOT(m.id), key = m.id + '.mystery';
    let wrong = null;
    const caseTime = id => Math.max(0, ...Progress.caseIds(id).map(a => Store.db.done[a] || 0));
    const drawFile = () => {
      const sec = $('#casefile'); if (!plot) return;
      const all = landCases(m), need = cluesNeeded(m);
      const found = all.filter(c => Progress.caseClear(c.id) && plot.clues[c.id]);
      const left = need.filter(c => !Progress.caseClear(c.id));
      const locked = all.filter(c => !Progress.caseClear(c.id));
      const voice = includeHL() ? 'hl' : 'sl', done = solved(m.id);
      const old = $('.cf-board', sec), open = old ? old.open : location.hash === '#casefile';
      const latest = found.slice().sort((a, b) => caseTime(b.id) - caseTime(a.id))[0];
      const hlTag = c => c.hl ? ' <span class="hl">HL</span>' : '';
      const link = c => `lesson.html?q=${c.q}#${c.id}`;
      let end;
      if (done) end = `<div class="cf-finale"><h3>🎉 Mystery solved</h3>${plot.finale.all}${plot.finale[voice]}</div>`;
      else if (left.length) end = `<p class="cf-wait">🔍 <b>${left.length} more clue${left.length > 1 ? 's' : ''}</b> to find ${isExtra(m) ? 'in this HL land' : 'on your ' + Store.path + ' path'} before you can name the culprit. Each case you crack uncovers one. <a class="btn mod small" href="${link(left[0])}">Hunt the next clue →</a></p>`;
      else end = `<div class="cf-accuse"><h3>⚖️ Name the culprit</h3><p class="prompt">${plot.accuse.q}</p><div class="opts">${plot.accuse.options.map((o, i) => `<button class="opt${wrong && wrong.i === i ? ' wrong' : ''}" data-i="${i}"><span class="k">${'ABCD'[i]}</span><span>${o[0]}</span></button>`).join('')}</div>${wrong ? `<div class="feedback show bad" role="status"><b>Not quite, detective.</b> ${wrong.hint}<br><span class="gem">💎 Saved to your Wisdom Book. Check the evidence board and try again.</span></div>` : ''}</div>`;
      sec.hidden = false;
      sec.innerHTML = `
        <header class="cf-head"><span class="ico" aria-hidden="true">${plot.icon}</span><div><small>The mystery of ${esc(m.land)}</small><h2>${plot.title}</h2></div><span class="cf-count">${done ? 'Solved ✓' : found.length + ' of ' + all.length + ' clues'}</span></header>
        <div class="cf-premise">${plot.premise[voice]}</div>
        ${latest && !done ? `<a class="cf-clue latest" href="${link(latest)}"><small>🧩 Latest clue · ${latest.id}${hlTag(latest)} · ${esc(latest.title)}</small><span>${plot.clues[latest.id]}</span></a>` : ''}
        <details class="cf-board"${open ? ' open' : ''}><summary>🗂️ Evidence board <small>${found.length} found${locked.length ? ', ' + locked.length + ' still hidden' : ''}</small></summary>
          ${found.length ? `<div class="cf-clues">${found.map(c => `<a class="cf-clue" href="${link(c)}"><small>🧩 ${c.id}${hlTag(c)} · ${esc(c.title)}</small><span>${plot.clues[c.id]}</span></a>`).join('')}</div>` : '<p class="empty">No clues yet. Crack your first case and the board starts to fill.</p>'}
          ${locked.length ? `<p class="cf-locked"><b>Still hidden:</b> ${locked.map(c => `<a href="${link(c)}" class="${c.hl ? 'hl-item' : ''}" title="${esc(c.title)}">🔒 ${c.id}</a>`).join(' ')}</p>` : ''}
          ${!includeHL() && all.some(c => c.hl) && need.length < all.length ? '<p class="cf-note">Clues from HL cases are a bonus on the SL path: nice to have, never needed to solve the mystery.</p>' : ''}
        </details>${end}`;
      $$('.cf-accuse .opt', sec).forEach(b => b.onclick = () => {
        const i = +b.dataset.i, o = plot.accuse.options[i];
        if (i === plot.accuse.answer) {
          wrong = null; Store.setState(key, { solved: Date.now() }); Q.track('event/mystery-solved/' + m.id, plot.title);
          draw(); celebrate('Mystery solved!', '', `You cracked <b>${plot.title}</b>. Every clue came from a case you worked through yourself. The ending is waiting in the case file.`);
        } else { wrong = { i, hint: o[1] }; Store.addWisdom(key + '/' + i, plot.title, `<b>Not “${o[0]}”</b> ${o[1]}`); draw(); }
      });
    };
    const draw = () => {
      drawFile();
      const p = landSum(m);
      $('#pbar').style.width = p.pct + '%';
      $('#ptext').textContent = `${p.done} of ${p.total} activities done (${p.pct}%)` + (isExtra(m) ? '. This land is an HL extension: explore it if you like, your SL path does not need it.' : ` on your ${Store.path} path`) + (p.parked ? `, ${p.parked} parked for later.` : isExtra(m) ? '' : '.');
      const trail = $('#trail'); trail.innerHTML = '';
      m.quests.forEach((q, qi) => {
        const qp = Progress.sum(q.cases.filter(c => includeHL() || !c[2]).map(c => c[0]));
        const sec = h('section', { class: 'quest' + (q.hl ? ' hl-item' : '') });
        sec.innerHTML = `<div class="quest-head"><span class="num">${q.id}</span><div><small style="color:var(--ink-3);font-weight:800">QUEST ${qi + 1} · ${qp.pct}% explored</small><h2>${q.title} ${q.hl ? '<span class="hl big">HL</span>' : ''}</h2></div><a class="btn mod small go" href="lesson.html?q=${q.id}">${qp.done ? 'Continue' : 'Start'} →</a></div>`;
        const cases = h('div', { class: 'cases' });
        q.cases.forEach(c => {
          const done = Progress.caseComplete(c[0]);
          const parked = !done && Progress.caseClear(c[0]);
          cases.append(h('a', { class: 'casechip' + (done ? ' done' : '') + (c[2] ? ' hl-item' : ''), href: `lesson.html?q=${q.id}#${c[0]}`, html: `<span class="st"${parked ? ' title="A lab in this case is parked for later"' : ''}>${done ? '✓' : parked ? '🅿️' : '🔍'}</span><span><small>${c[0]} ${c[2] ? '<span class="hl">HL</span>' : ''}</small>${c[1]}</span>` }));
        });
        sec.append(cases); trail.append(sec);
      });
      const next = nextOpen(landCases(m).filter(c => onPath(c) || isExtra(m)));
      if (next) $('#mgo').href = caseHref(next);
    };
    draw(); Store.onChange(draw);
    if (location.hash === '#casefile' && plot) setTimeout(() => $('#casefile').scrollIntoView(), 60);
  }

  /* ================= QUEST / LESSON ================= */
  function lesson() {
    const found = questById(qs('q')) || questById('A1.1');
    const { m, q } = found;
    document.title = `${q.id} ${q.title} · Mira's Code Quest`;
    setModColors(document.body, m);
    const root = $('#app');
    const all = course();
    root.innerHTML = `<div class="wrap">
      <p class="crumbs"><a href="index.html">🗺️ Map</a> › <a href="module.html?m=${m.id}">${m.id} ${m.title}</a> › ${q.id}</p>
      <div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap"><img src="${Q.charImg(m.id.toLowerCase() + '.jpg')}" data-ch="${m.id.toLowerCase()}.jpg" alt="" style="width:110px;aspect-ratio:16/10;object-fit:cover;border-radius:14px;box-shadow:var(--shadow)"><div><small style="font-weight:800;color:${m.dark}">${m.emoji} ${m.land.toUpperCase()} · QUEST ${q.id}</small><h1 style="margin:0">${q.title} ${q.hl ? '<span class="hl big">HL</span>' : ''}</h1></div></div>
      <div class="lesson-layout"><aside class="toc" aria-label="Cases in this quest"><h2 class="toc-h">Cases in this quest</h2><nav id="toc"></nav>
        <div style="margin-top:10px;border-top:1px dashed var(--line);padding-top:10px;display:flex;flex-direction:column;gap:6px">
        <button class="btn soft small" id="qreset">↺ Reset this quest</button></div></aside>
      <div id="cases"></div></div>
      <nav class="row" id="questnav" aria-label="Previous and next quest" style="justify-content:space-between;margin-top:10px"></nav>
    </div>`;
    $('#qreset').onclick = () => { if (confirm(`Reset quest ${q.id}? This clears its progress, saved code, reflections and wisdom gems. It cannot be undone.`)) { q.cases.forEach(c => Store.resetPrefix(c[0] + '/')); location.reload(); } };
    const main = $('#cases');
    const content = (window.CONTENT || {});
    const arts = {}; let current = null;
    const plot = PLOT(m.id), clueIds = plot ? landCases(m).map(c => c.id).filter(id => plot.clues[id]) : [];
    const decorate = (id, body) => {
      // the story: Mira's picture follows the SL/HL path, and some stories have an older voice on the HL path
      const st = $('.story', body);
      if (st) {
        $$('.story img', body).forEach(i => { i.dataset.ch = 'mira.jpg'; i.src = Q.charImg('mira.jpg'); });
        const alt = (window.HLSTORY || {})[id];
        if (alt) {
          const hv = st.cloneNode(true), box = hv.children[1], who = $('.who', box);
          box.innerHTML = ''; if (who) box.append(who); box.insertAdjacentHTML('beforeend', alt);
          st.classList.add('v-sl'); hv.classList.add('v-hl'); st.after(hv);
        }
      }
      // a real, named event that shows the idea mattering outside the story
      const ev = (window.EVIDENCE || {})[id];
      if (ev) {
        const box = h('div', { class: 'world real', html: `<b class="rt">${ev.t}</b><p>${ev.h}</p><p class="src">Source: <a href="${ev.src[1]}" target="_blank" rel="noopener">${esc(ev.src[0])}</a></p>` });
        const slots = $$('.slot', body).filter(x => x.parentNode === body), last = slots[slots.length - 1];
        if (last && $('.act.reflect', last)) last.before(box); else body.append(box);
      }
      // picture words: this case's glossary pictures after the story, and the first mention of each term becomes tappable
      if (window.Lex) {
        const pw = window.Lex.strip(id), sts = $$('.story', body).filter(x => x.parentNode === body);
        if (pw) { if (sts.length) sts[sts.length - 1].after(pw); else body.prepend(pw); }
        window.Lex.link(body, id);
      }
      // the land's running mystery: a strip on top, and the clue this case unlocks at the bottom
      if (plot && plot.clues[id]) {
        body.prepend(h('aside', { class: 'mystrip', html: `<span class="ico" aria-hidden="true">${plot.icon}</span><div><small>The mystery of ${esc(m.land)} · clue ${clueIds.indexOf(id) + 1} of ${clueIds.length}</small><b>${plot.title}</b></div><a href="module.html?m=${m.id}#casefile">Case file →</a>` }));
        arts[id].clue = h('section', { class: 'cluecard', 'aria-live': 'polite' }); body.append(arts[id].clue);
      }
    };
    const drawClue = (c, t, d) => {
      const el = arts[c[0]].clue; if (!el) return;
      const n = clueIds.indexOf(c[0]) + 1, bonus = c[2] && !includeHL() && cluesNeeded(m).every(x => x.id !== c[0]);
      const done = Progress.caseClear(c[0]), parked = Progress.caseParked(c[0]);
      const state = done ? 'found' : 'locked', key = [state, t, d, parked, bonus].join(); if (el.dataset.state === key) return; el.dataset.state = key;
      el.className = 'cluecard ' + state;
      el.innerHTML = done
        ? `<div class="ch"><span class="ico" aria-hidden="true">🧩</span><div><small>${bonus ? 'Bonus clue' : 'Clue'} ${n} of ${clueIds.length} · ${plot.title}</small><b>Clue uncovered!</b></div></div><p>${plot.clues[c[0]]}</p>${parked ? '<p class="pk">🅿️ ' + (parked === 1 ? 'One lab here is' : parked + ' labs here are') + ' still parked. The clue is yours, and the case counts as cracked once you finish ' + (parked === 1 ? 'it' : 'them') + '.</p>' : ''}<a class="btn soft small" href="module.html?m=${m.id}#casefile">${plot.icon} Add it up in the case file</a>`
        : `<div class="ch"><span class="ico" aria-hidden="true">🔒</span><div><small>${bonus ? 'Bonus clue' : 'Clue'} ${n} of ${clueIds.length} · ${plot.title}</small><b>A clue is hidden in this case</b></div></div><p>Finish the activities above (${t - d - parked} to go) and it is yours.</p>`;
    };
    q.cases.forEach(c => {
      const art = h('article', { class: 'case' + (c[2] ? ' hl-item' : ''), id: c[0], tabindex: -1 });
      art.hidden = true;
      art.innerHTML = `<header><span class="tag">${c[0]}</span><h2>${c[1]}</h2>${c[2] ? '<span class="hl big">HL</span>' : ''}<div class="casetrail" role="navigation" aria-label="Your trail through this quest"><span class="where"></span><span class="dots"></span></div></header>`;
      const body = h('div', { class: 'content' });
      const foot = h('footer');
      foot.innerHTML = `<div class="meter"><div class="progressbar"><i style="width:0"></i></div><small></small></div><button class="btn soft small">↺ Reset case</button>`;
      $('button', foot).onclick = () => { if (confirm('Reset case ' + c[0] + '? This clears its progress, saved code, reflections and wisdom gems. It cannot be undone.')) { Store.resetPrefix(c[0] + '/'); location.hash = c[0]; location.reload(); } };
      const nav = h('nav', { class: 'casenav', 'aria-label': 'Previous and next case' });
      art.append(body, foot, nav); main.append(art);
      arts[c[0]] = { art, body, rendered: false };
    });
    /* Previous and next follow the learner's path. On the SL path an HL case that comes next on the map is offered beside the main button, by name. */
    const link = x => x.q === q ? '#' + x.id : caseHref(x);
    let navFor = null;
    const drawNav = () => {
      if (navFor === Store.path) return;
      navFor = Store.path;
      const mine = q.cases.filter(c => includeHL() || !c[2]);
      q.cases.forEach(c => {
        const at = all.findIndex(x => x.id === c[0]), art = arts[c[0]].art, n = mine.indexOf(c);
        const p = all.slice(0, at).reverse().find(onPath), next = all.slice(at + 1).find(onPath), side = all[at + 1];
        const tag = x => x.hl ? ' ' + HLTAG : '';
        const lead = !next ? '' : n < 0 ? 'Back on your SL path · ' + next.id : next.q === q ? 'Next case · ' + next.id : 'Quest complete? Next quest · ' + next.q.id;
        $('.casenav', art).innerHTML = (p ? `<a class="btn soft" href="${link(p)}"><span aria-hidden="true">←</span> <span><small>Back to ${p.id}${tag(p)}</small>${p.title}</span></a>` : '<span></span>')
          + (side && !onPath(side) ? `<a class="btn soft ext" href="${link(side)}"><span><small>Optional HL extension · ${side.id} ${HLTAG}</small>${side.title}</span></a>` : '')
          + (next ? `<a class="btn mod next" href="${link(next)}"><span><small>${lead}${tag(next)}</small>${next.q === q || n < 0 ? next.title : next.q.title}</span> <span aria-hidden="true">→</span></a>`
            : `<a class="btn mod next" href="journey.html"><span><small>${includeHL() ? 'The last case!' : 'The last case on your SL path!'}</small>See my journey</span> <span aria-hidden="true">→</span></a>`);
        $('.where', art).textContent = n < 0 ? 'HL extension' : 'Case ' + (n + 1) + ' of ' + mine.length;
      });
      const first = all.findIndex(x => x.q === q), last = first + q.cases.length - 1;
      const pq = all.slice(0, first).reverse().find(onPath), nq = all.slice(last + 1).find(onPath);
      const qlink = (x, cls, a, b) => `<a class="btn ${cls}" href="lesson.html?q=${x.q.id}">${a}${x.q.id} ${x.q.title}${x.q.hl ? ' ' + HLTAG : ''}${b}</a>`;
      $('#questnav').innerHTML = (pq ? qlink(pq, 'soft', '← ', '') : '<span></span>') + (nq ? qlink(nq, 'mod', '', ' →') : '');
    };
    const drawToc = () => {
      drawNav();
      const toc = $('#toc'); toc.innerHTML = '';
      q.cases.forEach(c => {
        const t = Progress.caseTotal(c[0]), d = Progress.caseDone(c[0]), done = Progress.caseComplete(c[0]);
        const pk = Progress.caseParked(c[0]);
        const a = h('a', { href: '#' + c[0], class: (done ? 'done' : '') + (c[2] ? ' hl-item' : '') + (c[0] === current ? ' active' : ''), html: `<span class="st"></span><span><b>${c[0]}</b> ${c[2] ? HLTAG + ' ' : ''}${c[1]}<br><small style="color:var(--ink-3)">${d}/${t} activities${pk ? ' · ' + pk + ' parked' : ''}</small></span>` });
        if (c[0] === current) a.setAttribute('aria-current', 'step');
        toc.append(a);
        const art = arts[c[0]].art;
        const pct = t ? Math.round(100 * d / t) : 0; $('.progressbar i', art).style.width = pct + '%'; $('footer small', art).textContent = `${d} of ${t} activities complete${pk ? ` · 🅿️ ${pk} parked for later` : ''}${done ? ' · Case cracked! 🎉' : ''}`;
        $('.casenav .next', art).classList.toggle('ready', Progress.caseClear(c[0]));
        drawClue(c, t, d);
        $('.dots', art).innerHTML = q.cases.map(x => `<a href="#${x[0]}" class="${Progress.caseComplete(x[0]) ? 'done' : ''}${x[0] === c[0] ? ' here' : ''}${x[2] ? ' hl-item' : ''}" title="${x[0]} ${esc(x[1])}${x[2] ? ' (HL)' : ''}" aria-label="${x[0]} ${esc(x[1])}${x[2] ? ', HL' : ''}${Progress.caseComplete(x[0]) ? ' (cracked)' : ''}"></a>`).join('');
      });
      const act = $('#toc a.active'); if (act && act.scrollIntoView && getComputedStyle($('#toc')).display === 'flex') act.scrollIntoView({ block: 'nearest', inline: 'center' });
    };
    // one case per screen: only the current case is shown, and a case is built the first time it is opened
    const show = (id, moved) => {
      if (!arts[id]) id = q.cases[0][0];
      current = id;
      q.cases.forEach(c => { arts[c[0]].art.hidden = c[0] !== id; });
      const a = arts[id];
      if (!a.rendered) {
        a.rendered = true;
        if (content[id]) { window.W.renderBlocks(a.body, content[id], id); decorate(id, a.body); }
        else a.body.innerHTML = '<p class="empty">Mira is still mapping this case. Check back soon!</p>';
      }
      drawToc();
      if (moved) { a.art.scrollIntoView(); a.art.focus({ preventScroll: true }); }
    };
    Store.onChange(drawToc);
    document.addEventListener('act:done', e => {
      const cid = e.detail.caseId;
      if (Progress.caseComplete(cid)) {
        const c = q.cases.find(x => x[0] === cid);
        const clue = plot && plot.clues[cid];
        const last = clue && !solved(m.id) && cluesNeeded(m).every(x => Progress.caseClear(x.id));
        const landDone = window.ENDORSE_OPEN && landSum(m).pct === 100;
        setTimeout(() => celebrate('Case ' + cid + ' cracked!', '', `“${esc(c ? c[1] : cid)}” solved, and Mira and Bit are doing a victory dance.` + (clue ? `<span class="newclue"><b>🧩 New clue for ${plot.title}</b>${clue}</span>` : '') + (last ? `<a class="btn mod small" href="module.html?m=${m.id}#casefile">That was the last clue. Name the culprit ⚖️</a>` : '')
          + (landDone ? `<span class="newclue"><b>🎓 ${esc(m.land || m.title)} is complete!</b>Every case in this land is done. Want this endorsed? <a href="endorse.html">Visit the Endorsement Desk</a>. It is optional.</span>` : '')), 500);
      }
    });
    window.addEventListener('hashchange', () => show(location.hash.slice(1), true));
    const wanted = location.hash.slice(1);
    const here = all.filter(c => c.q === q), mine = here.some(onPath) ? here.filter(onPath) : here, start = nextOpen(mine) || mine[0];
    show(arts[wanted] ? wanted : start.id, !!arts[wanted]);
  }

  /* ================= JOURNEY ================= */
  function journey() {
    const root = $('#app');
    root.innerHTML = `<div class="wrap">
      <section class="twocol" style="align-items:center;margin-top:24px">
        <div><p class="crumbs"><a href="index.html">🗺️ Map</a> › My journey</p><h1>My journey</h1>
        <p>Look back, celebrate, and notice how much wisdom you’ve gathered. Everything here is saved only in this browser, so <a href="#safe">keep a backup</a> now and then.</p></div>
        <img src="${Q.charImg('wisdom.jpg')}" data-ch="wisdom.jpg" alt="Mira writing in her glowing Wisdom Book" style="width:min(100%,340px);justify-self:center;border-radius:50%">
      </section>
      <section id="parked" hidden><h2 style="margin-top:30px">🅿️ Parked for later</h2><p>You set these labs aside. They do not count as done, and they are ready when you are.</p><div class="cases" id="parklist"></div></section>
      <h2 style="margin-top:30px">🧭 Progress by land</h2><div class="grid8" id="mods" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr))"></div>
      <div class="panel ws-jrow" style="margin-top:18px;padding:16px 18px"><h3 style="margin:0 0 4px">🛠️ The Maker’s Workshop</h3><p style="margin:0 0 8px"><b>${Store.countDone('X1.')}</b> of 10 workshop missions done. Your impact portfolio is where the things you build for real people live.</p><div class="row" style="margin:0"><a class="btn soft small" href="workshop.html">Open the workshop</a><a class="btn soft small" href="portfolio.html">🌍 My impact portfolio</a></div></div>
      ${window.ENDORSE_OPEN ? `<div class="panel ed-jrow" style="margin-top:12px;padding:16px 18px"><h3 style="margin:0 0 4px">🎓 The Endorsement Desk <small style="font-weight:700;color:var(--ink-3)">· optional</small></h3><p style="margin:0 0 8px">Would you like a certificate of attainment? Pack your evidence and ComputingSG can look it over. It also makes a handy backup of your work.</p><div class="row" style="margin:0"><a class="btn soft small" href="endorse.html">Visit the desk</a></div></div>` : ''}
      <h2 style="margin-top:36px">🌟 My learner profile sky</h2><p>Each reflection lights up a star. Which attributes are shining? Which would you like to grow next?</p><div class="constellation" id="sky"></div>
      <h2 style="margin-top:36px">💎 Wisdom Book</h2><p>Every mistake you made became one of these. Read them again, they are hard-won treasure.</p><div class="gems" id="gems"></div>
      <h2 style="margin-top:36px">🪞 Journal</h2><div class="gems" id="journal"></div>
      <section class="panel" id="safe" style="margin-top:40px;padding:20px">
        <h3>💾 Keep your work safe</h3>
        <p>Your work lives only in this browser. It goes if the browser’s data is cleared, and it does not follow you to another device. A <b>course backup</b> is a file with your progress, saved code, journal and Wisdom Book. You can put it back here, or in another browser.</p>
        <div class="row"><button class="btn soft small" id="backup">⬇ Download a course backup</button><button class="btn soft small" id="restore">⬆ Restore a course backup</button><input type="file" id="restorefile" accept="application/json,.json" aria-label="Choose a course backup file" hidden><button class="btn soft small" id="export">📄 Download my journal to read</button></div>
        <p id="safenote" role="status"></p>
        <p><small>The journal file is for reading or printing, and cannot be restored. Your impact portfolio has its own backup on the <a href="portfolio.html">portfolio page</a>.</small></p>
      </section>
      <section class="panel" id="fresh" style="margin-top:18px;padding:20px;border-color:#ffd0d6">
        <h3>↺ Start fresh</h3><p>Reset a single activity with its ↺ button, a case or quest on its page, or a whole land here.</p>
        <div class="row" id="resets"></div>
        <h4 style="margin:18px 0 4px">Reset the whole course</h4>
        <p>This clears your progress in all eight lands and the Maker’s Workshop, with your saved code, parked labs, journal, Wisdom Book and learning streak.</p>
        <p><b>These stay</b> until you clear them yourself:</p>
        <ul>
          <li>your impact portfolio (use <b>Delete my portfolio</b> on the <a href="portfolio.html">portfolio page</a>)</li>
          <li>your details, uploads and list of packs at the Endorsement Desk (use <b>Clear my desk</b> in the last step of the <a href="endorse.html">desk</a>)</li>
          <li>the list of glossary words you have opened, and your SL or HL choice</li>
        </ul>
        <p>Sharing this computer? Anyone who uses the same browser profile can open what is saved here. To remove every trace, clear all three, or clear this site’s data in your browser’s settings.</p>
        <div class="row"><button class="btn soft small" id="backup2">⬇ Back up first</button><button class="btn danger small" id="resetall">↺ Reset course progress, journal and Wisdom Book</button></div>
      </section></div>`;
    const all = course();
    const draw = () => {
      const mods = $('#mods'); mods.innerHTML = '';
      MODS().forEach(m => {
        const p = landSum(m);
        const d = h('a', { class: 'panel', href: 'module.html?m=' + m.id, style: `text-decoration:none;display:flex;gap:12px;align-items:center;border-color:${m.soft}` });
        d.innerHTML = `<span class="ring" style="position:relative;width:58px;height:58px;display:grid;place-items:center;flex:none">${ring(p.pct, m.color).replace('<svg', '<svg style="position:absolute;inset:0;width:58px;height:58px;transform:rotate(-90deg)"')}</span><span><b style="color:${m.dark}">${m.id}</b> ${m.title}<br><small style="color:var(--ink-3)">${p.done}/${p.total} activities${isExtra(m) ? ' · optional ' + HLTAG : ''}${p.parked ? ' · ' + p.parked + ' parked' : ''}${solved(m.id) ? ' · 🗂️ mystery solved' : ''}</small></span>`;
        mods.append(d);
      });
      const parked = Object.keys(Store.db.parked).filter(Store.isParked).sort((a, b) => Store.db.parked[a] - Store.db.parked[b]);
      $('#parked').hidden = !parked.length;
      $('#parklist').innerHTML = parked.map(id => { const c = all.find(x => x.id === id.split('/')[0]), st = Store.getState(id) || {}; return `<a class="casechip" href="${caseLink(id)}"><span class="st">🅿️</span><span><small>${esc(id.split('/')[0])} ${c && c.hl ? HLTAG : ''} · parked ${new Date(Store.db.parked[id]).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</small>${esc(st.title || (c && c.title) || 'Code lab')}</span></a>`; }).join('');
      const counts = {}; Object.values(Store.db.journal).forEach(j => { counts[j.lp] = (counts[j.lp] || 0) + 1; });
      $('#sky').innerHTML = Object.entries(LP()).map(([k, a]) => { const n = counts[k] || 0; return `<div class="star"><div class="ic">${a.icon}</div><b>${a.name}</b><small>${a.blurb}</small><div class="lvl">${[1, 3, 6, 10, 15].map(t => `<i class="${n >= t ? 'on' : ''}"></i>`).join('')}</div><small>${n} reflection${n === 1 ? '' : 's'}</small></div>`; }).join('');
      const gems = Object.entries(Store.db.wisdom).sort((a, b) => b[1].ts - a[1].ts);
      $('#gems').innerHTML = gems.length ? gems.map(([id, g]) => `<div class="gemcard"><small>${esc(id.split('/')[0])} · ${esc(g.title)}</small><p>${g.text}</p><a href="${caseLink(id)}">Revisit →</a></div>`).join('') : '<p class="empty">No gems yet. Be brave and have a go at the activities. Every slip earns wisdom!</p>';
      const js = Object.entries(Store.db.journal).sort((a, b) => b[1].ts - a[1].ts);
      $('#journal').innerHTML = js.length ? js.map(([id, j]) => `<div class="gemcard" style="border-color:#f6e3c2"><small>${(LP()[j.lp] || {}).icon || '🪞'} ${esc(id.split('/')[0])} · ${esc(j.title || '')}</small><p style="white-space:pre-wrap">${esc(j.text)}</p><a href="${caseLink(id)}">Open case →</a></div>`).join('') : '<p class="empty">Your reflections will appear here.</p>';
    };
    const caseLink = id => { const c = id.split('/')[0]; if (c.endsWith('.mystery')) return `module.html?m=${c.split('.')[0]}#casefile`; const q = c.split('.').slice(0, 2).join('.'); return `lesson.html?q=${q}#${c}`; };
    const rs = $('#resets');
    MODS().forEach(m => rs.append(h('button', { class: 'btn soft small', onclick: () => { if (confirm(`Reset ${m.id} ${m.title}? This clears its progress, saved code, reflections and wisdom gems. It cannot be undone.`)) { Store.resetPrefix(m.id + '.'); toast(m.id + ' reset'); } } }, '↺ ' + m.id)));
    $('#resetall').onclick = () => { if (confirm('Reset all course progress, saved code, your journal and your Wisdom Book? This cannot be undone.\n\nYour portfolio and your Endorsement Desk details stay.')) { Store.resetAll(); toast('Course reset. A brand-new adventure begins! 🌅'); } };
    $('#backup').onclick = $('#backup2').onclick = () => { Q.downloadBackup(); $('#safenote').textContent = 'Backup downloaded. Keep the file somewhere safe: it holds your journal and your code.'; toast('Backup downloaded'); };
    const pick = $('#restorefile'), say = t => { $('#safenote').textContent = t; };
    $('#restore').onclick = () => pick.click();
    pick.onchange = async () => {
      const f = pick.files[0]; pick.value = ''; if (!f) return;
      if (f.size > 8e6) return say('That file is too big to be a course backup.');
      let b; try { b = Store.readBackup(await f.text()); } catch (e) { return say(e.message); }
      const many = (o, one, more) => { const n = Object.keys(o).length; return n + ' ' + (n === 1 ? one : more); };
      const count = d => many(d.done, 'finished activity', 'finished activities') + ', ' + many(d.journal, 'journal entry', 'journal entries') + ' and ' + many(d.wisdom, 'wisdom gem', 'wisdom gems');
      if (!confirm(`This backup${b.saved ? ' from ' + new Date(b.saved).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' }) : ''} has ${count(b.data)}.\n\nRestoring it replaces what is in this browser now: ${count(Store.db)}. Go ahead?`)) return say('Nothing was changed.');
      if (!Store.replaceAll(b.data)) return say('This browser could not store the backup, so nothing was changed. Its storage may be full or switched off.');
      say('Restored: ' + count(b.data) + '.'); toast('Welcome back! Your work is restored. 🎒');
      $$('.pathswitch button').forEach(x => x.setAttribute('aria-pressed', String(x.textContent === Store.path)));
    };
    $('#export').onclick = () => {
      const lines = ['# My IB CS journey (Mira’s Code Quest)', '', '## Journal'];
      Object.entries(Store.db.journal).forEach(([id, j]) => lines.push(`### ${id} (${(LP()[j.lp] || {}).name || ''})`, j.text, ''));
      lines.push('## Wisdom Book'); Object.entries(Store.db.wisdom).forEach(([id, g]) => lines.push(`- **${id}**: ${g.text.replace(/<[^>]+>/g, '')}`));
      const a = h('a', { href: URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/markdown' })), download: 'my-ibcs-journey.md' }); document.body.append(a); a.click(); a.remove();
    };
    draw(); Store.onChange(draw);
    if (/^#(parked|safe|fresh)$/.test(location.hash)) setTimeout(() => $(location.hash).scrollIntoView(), 60);
  }

  window.Pages = { home, module, lesson, journey };
})();
