/* Page renderers: home, module map, quest (lesson) and journey pages */
(function () {
  'use strict';
  const { Store, Progress, $, $$, h, esc, qs, modById, questById, toast, celebrate, ring, setModColors } = window.Q;
  const MODS = () => window.MODULES;
  const LP = () => window.LEARNER_PROFILE;
  const includeHL = () => Store.path === 'HL';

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
      <section style="margin-top:46px" class="twocol">
        <div class="panel" style="padding:20px">
          <h3>🕵️ How a case works</h3>
          <p>Every syllabus idea is a <b>case</b>. You meet a real-world mystery, investigate the clues, try something hands-on, and finish by reflecting. There are no exams here, just curiosity, experiments and lots of “aha!” moments.</p>
          <p>Got something wrong? Brilliant. Each slip becomes a <b>💎 wisdom gem</b> in your <a href="journey.html">Wisdom Book</a>, because great computer scientists learn the most from their bugs.</p>
        </div>
        <div class="panel" style="padding:20px">
          <h3>🌟 The learner Mira wants to be</h3>
          <p>The ten IB learner profile attributes are stars in Mira’s sky. Reflections light them up on your <a href="journey.html">journey page</a>.</p>
          <div class="lp-strip">${Object.values(LP()).map(a => `<span class="lp-chip" title="${esc(a.blurb)}">${a.icon} ${a.name}</span>`).join('')}</div>
        </div>
      </section>
    </div>`;
    drawMap(); drawStats();
    Store.onChange(() => { drawMap(); drawStats(); });
  }

  function drawStats() {
    const all = []; MODS().forEach(m => all.push(...Progress.moduleCases(m, includeHL())));
    const s = Progress.sum(all);
    const casesDone = all.filter(Progress.caseComplete).length;
    const gems = Object.keys(Store.db.wisdom).length, refl = Object.keys(Store.db.journal).length;
    $('#stats').innerHTML = [
      ['🧭', s.pct + '%', 'of your ' + Store.path + ' journey'],
      ['🕵️', casesDone + '/' + all.length, 'cases cracked'],
      ['💎', gems, 'wisdom gems collected'],
      ['🪞', refl, 'reflections written'],
      ['🔥', Store.db.streak.days || 0, 'day learning streak']
    ].map(([i, b, t]) => `<div class="stat"><span class="ico">${i}</span><div><b>${b}</b><br><span>${t}</span></div></div>`).join('');
    // continue link: first unfinished case
    for (const m of MODS()) for (const q of m.quests) for (const c of q.cases) {
      if ((!c[2] || includeHL()) && !Progress.caseComplete(c[0])) { const a = $('#cont'); if (a && s.done) { a.href = `lesson.html?q=${q.id}#${c[0]}`; a.textContent = 'Continue: ' + c[0] + ' →'; } return; }
    }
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
    const p = Progress.sum(Progress.moduleCases(m, includeHL()));
    const a = h('a', { class: 'mcard' + (m.hl ? ' hlonly hl-item' : ''), href: 'module.html?m=' + m.id, 'aria-label': `${m.id} ${m.title}, ${p.pct}% explored` });
    setModColors(a, m);
    a.innerHTML = `
      <div class="pic"><img src="${Q.charImg(m.id.toLowerCase() + '.jpg')}" data-ch="${m.id.toLowerCase()}.jpg" alt="" loading="lazy"><span class="mcode">${m.id}</span><span class="ring">${ring(p.pct, m.color)}</span></div>
      <div class="body">
        <span class="land">${m.emoji} ${m.land}</span>
        <h3>${m.title} ${m.hl ? '<span class="hl big">HL only</span>' : ''}</h3>
        <p class="q">${m.question}</p>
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
          <div class="progressbar" aria-label="Module progress"><i id="pbar" style="width:0"></i></div>
          <p id="ptext" style="font-size:.9rem;color:var(--ink-2)"></p>
          <div class="row"><a class="btn mod" id="mgo" href="lesson.html?q=${m.quests[0].id}">Begin 🚀</a>
          <button class="btn soft small" id="mreset">↺ Reset ${m.id} progress</button></div>
        </div>
        <img src="${Q.charImg(m.id.toLowerCase() + '.jpg')}" data-ch="${m.id.toLowerCase()}.jpg" alt="Illustration: Mira exploring ${esc(m.land)}">
      </div></div></section>
      <div class="wrap"><div class="trail" id="trail"></div></div>`;
    $('#mreset').onclick = () => { if (confirm(`Reset all progress, reflections and wisdom gems for ${m.id}? This cannot be undone.`)) { Store.resetPrefix(m.id + '.'); toast(m.id + ' reset. A fresh adventure awaits!'); } };
    const draw = () => {
      const p = Progress.sum(Progress.moduleCases(m, includeHL()));
      $('#pbar').style.width = p.pct + '%';
      $('#ptext').textContent = `${p.done} of ${p.total} activities done (${p.pct}%) on your ${Store.path} path.`;
      const trail = $('#trail'); trail.innerHTML = '';
      let next = null;
      m.quests.forEach((q, qi) => {
        const qp = Progress.sum(q.cases.filter(c => includeHL() || !c[2]).map(c => c[0]));
        const sec = h('section', { class: 'quest' + (q.hl ? ' hl-item' : '') });
        sec.innerHTML = `<div class="quest-head"><span class="num">${q.id}</span><div><small style="color:var(--ink-3);font-weight:800">QUEST ${qi + 1} · ${qp.pct}% explored</small><h2>${q.title} ${q.hl ? '<span class="hl big">HL</span>' : ''}</h2></div><a class="btn mod small go" href="lesson.html?q=${q.id}">${qp.done ? 'Continue' : 'Start'} →</a></div>`;
        const cases = h('div', { class: 'cases' });
        q.cases.forEach(c => {
          const done = Progress.caseComplete(c[0]);
          if (!done && !next && (includeHL() || !c[2])) next = `lesson.html?q=${q.id}#${c[0]}`;
          cases.append(h('a', { class: 'casechip' + (done ? ' done' : '') + (c[2] ? ' hl-item' : ''), href: `lesson.html?q=${q.id}#${c[0]}`, html: `<span class="st">${done ? '✓' : '🔍'}</span><span><small>${c[0]} ${c[2] ? '<span class="hl">HL</span>' : ''}</small>${c[1]}</span>` }));
        });
        sec.append(cases); trail.append(sec);
      });
      if (next) $('#mgo').href = next;
    };
    draw(); Store.onChange(draw);
  }

  /* ================= QUEST / LESSON ================= */
  function lesson() {
    const found = questById(qs('q')) || questById('A1.1');
    const { m, q } = found;
    document.title = `${q.id} ${q.title} · Mira's Code Quest`;
    setModColors(document.body, m);
    const root = $('#app');
    const allQ = []; MODS().forEach(mm => mm.quests.forEach(qq => allQ.push({ m: mm, q: qq })));
    const qi = allQ.findIndex(x => x.q.id === q.id), prev = allQ[qi - 1], nxt = allQ[qi + 1];
    root.innerHTML = `<div class="wrap">
      <p class="crumbs"><a href="index.html">🗺️ Map</a> › <a href="module.html?m=${m.id}">${m.id} ${m.title}</a> › ${q.id}</p>
      <div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap"><img src="${Q.charImg(m.id.toLowerCase() + '.jpg')}" data-ch="${m.id.toLowerCase()}.jpg" alt="" style="width:110px;aspect-ratio:16/10;object-fit:cover;border-radius:14px;box-shadow:var(--shadow)"><div><small style="font-weight:800;color:${m.dark}">${m.emoji} ${m.land.toUpperCase()} · QUEST ${q.id}</small><h1 style="margin:0">${q.title} ${q.hl ? '<span class="hl big">HL</span>' : ''}</h1></div></div>
      <div class="lesson-layout"><aside class="toc" aria-label="Cases in this quest"><h2 class="toc-h">Cases in this quest</h2><nav id="toc"></nav>
        <div style="margin-top:10px;border-top:1px dashed var(--line);padding-top:10px;display:flex;flex-direction:column;gap:6px">
        <button class="btn soft small" id="qreset">↺ Reset this quest</button></div></aside>
      <div id="cases"></div></div>
      <div class="row" style="justify-content:space-between;margin-top:10px">${prev ? `<a class="btn soft" href="lesson.html?q=${prev.q.id}">← ${prev.q.id} ${prev.q.title}</a>` : '<span></span>'}${nxt ? `<a class="btn mod" href="lesson.html?q=${nxt.q.id}">${nxt.q.id} ${nxt.q.title} →</a>` : ''}</div>
    </div>`;
    $('#qreset').onclick = () => { if (confirm(`Reset everything in quest ${q.id}?`)) { q.cases.forEach(c => Store.resetPrefix(c[0] + '/')); location.reload(); } };
    const main = $('#cases');
    const content = (window.CONTENT || {});
    const arts = {}; let current = null;
    const N = q.cases.length;
    q.cases.forEach((c, i) => {
      const art = h('article', { class: 'case' + (c[2] ? ' hl-item' : ''), id: c[0], tabindex: -1 });
      art.hidden = true;
      art.innerHTML = `<header><span class="tag">${c[0]}</span><h2>${c[1]}</h2>${c[2] ? '<span class="hl big">HL</span>' : ''}<div class="casetrail" role="navigation" aria-label="Your trail through this quest"><span class="where">Case ${i + 1} of ${N}</span><span class="dots"></span></div></header>`;
      const body = h('div', { class: 'content' });
      const foot = h('footer');
      foot.innerHTML = `<div class="meter"><div class="progressbar"><i style="width:0"></i></div><small></small></div><button class="btn soft small">↺ Reset case</button>`;
      $('button', foot).onclick = () => { if (confirm('Reset all activities in case ' + c[0] + '?')) { Store.resetPrefix(c[0] + '/'); location.hash = c[0]; location.reload(); } };
      const p = q.cases[i - 1], n = q.cases[i + 1];
      const nav = h('nav', { class: 'casenav', 'aria-label': 'Previous and next case' });
      nav.innerHTML = (p ? `<a class="btn soft" href="#${p[0]}"><span aria-hidden="true">←</span> <span><small>Back to ${p[0]}</small>${p[1]}</span></a>` : '<span></span>')
        + (n ? `<a class="btn mod next" href="#${n[0]}"><span><small>Next case · ${n[0]}</small>${n[1]}</span> <span aria-hidden="true">→</span></a>`
          : nxt ? `<a class="btn mod next" href="lesson.html?q=${nxt.q.id}"><span><small>Quest complete? Next quest · ${nxt.q.id}</small>${nxt.q.title}</span> <span aria-hidden="true">→</span></a>`
            : `<a class="btn mod next" href="journey.html"><span><small>The last case!</small>See my journey</span> <span aria-hidden="true">→</span></a>`);
      art.append(body, foot, nav); main.append(art);
      arts[c[0]] = { art, body, rendered: false };
    });
    const drawToc = () => {
      const toc = $('#toc'); toc.innerHTML = '';
      q.cases.forEach(c => {
        const t = Progress.caseTotal(c[0]), d = Progress.caseDone(c[0]), done = Progress.caseComplete(c[0]);
        const a = h('a', { href: '#' + c[0], class: (done ? 'done' : '') + (c[2] ? ' hl-item' : '') + (c[0] === current ? ' active' : ''), html: `<span class="st"></span><span><b>${c[0]}</b> ${c[1]} ${c[2] ? '<span class="hl">HL</span>' : ''}<br><small style="color:var(--ink-3)">${d}/${t} activities</small></span>` });
        if (c[0] === current) a.setAttribute('aria-current', 'step');
        toc.append(a);
        const art = arts[c[0]].art;
        const pct = t ? Math.round(100 * d / t) : 0; $('.progressbar i', art).style.width = pct + '%'; $('footer small', art).textContent = `${d} of ${t} activities complete${pct === 100 ? ' · Case cracked! 🎉' : ''}`;
        $('.casenav .next', art).classList.toggle('ready', done);
        $('.dots', art).innerHTML = q.cases.map(x => `<a href="#${x[0]}" class="${Progress.caseComplete(x[0]) ? 'done' : ''}${x[0] === c[0] ? ' here' : ''}" title="${x[0]} ${esc(x[1])}" aria-label="${x[0]} ${esc(x[1])}${Progress.caseComplete(x[0]) ? ' (cracked)' : ''}"></a>`).join('');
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
        if (content[id]) window.W.renderBlocks(a.body, content[id], id);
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
        setTimeout(() => celebrate('Case ' + cid + ' cracked!', `“${c ? c[1] : cid}” solved. Mira and Bit are doing a victory dance. Ready for the next mystery?`), 500);
      }
    });
    window.addEventListener('hashchange', () => show(location.hash.slice(1), true));
    const wanted = location.hash.slice(1);
    const firstOpen = q.cases.find(c => (!c[2] || includeHL()) && !Progress.caseComplete(c[0]));
    show(arts[wanted] ? wanted : (firstOpen || q.cases[0])[0], !!arts[wanted]);
  }

  /* ================= JOURNEY ================= */
  function journey() {
    const root = $('#app');
    root.innerHTML = `<div class="wrap">
      <section class="twocol" style="align-items:center;margin-top:24px">
        <div><p class="crumbs"><a href="index.html">🗺️ Map</a> › My journey</p><h1>My journey</h1>
        <p>Everything here lives only in this browser, so it’s yours alone. Look back, celebrate, and notice how much wisdom you’ve gathered.</p>
        <div class="row"><button class="btn soft small" id="export">⬇ Download my journal</button></div></div>
        <img src="${Q.charImg('wisdom.jpg')}" data-ch="wisdom.jpg" alt="Mira writing in her glowing Wisdom Book" style="max-width:340px;justify-self:center;border-radius:50%">
      </section>
      <h2 style="margin-top:30px">🧭 Progress by land</h2><div class="grid8" id="mods" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr))"></div>
      <h2 style="margin-top:36px">🌟 My learner profile sky</h2><p>Each reflection lights up a star. Which attributes are shining? Which would you like to grow next?</p><div class="constellation" id="sky"></div>
      <h2 style="margin-top:36px">💎 Wisdom Book</h2><p>Every mistake you made became one of these. Read them again, they are hard-won treasure.</p><div class="gems" id="gems"></div>
      <h2 style="margin-top:36px">🪞 Journal</h2><div class="gems" id="journal"></div>
      <section class="panel" style="margin-top:40px;padding:20px;border-color:#ffd0d6">
        <h3>↺ Start fresh</h3><p>Reset a single activity with its ↺ button, a case or quest on its page, or a whole land here. Or wipe everything for a brand-new adventure.</p>
        <div class="row" id="resets"></div>
      </section></div>`;
    const draw = () => {
      const mods = $('#mods'); mods.innerHTML = '';
      MODS().forEach(m => {
        const p = Progress.sum(Progress.moduleCases(m, includeHL()));
        const d = h('a', { class: 'panel', href: 'module.html?m=' + m.id, style: `text-decoration:none;display:flex;gap:12px;align-items:center;border-color:${m.soft}` });
        d.innerHTML = `<span class="ring" style="position:relative;width:58px;height:58px;display:grid;place-items:center;flex:none">${ring(p.pct, m.color).replace('<svg', '<svg style="position:absolute;inset:0;width:58px;height:58px;transform:rotate(-90deg)"')}</span><span><b style="color:${m.dark}">${m.id}</b> ${m.title}<br><small style="color:var(--ink-3)">${p.done}/${p.total} activities</small></span>`;
        mods.append(d);
      });
      const counts = {}; Object.values(Store.db.journal).forEach(j => { counts[j.lp] = (counts[j.lp] || 0) + 1; });
      $('#sky').innerHTML = Object.entries(LP()).map(([k, a]) => { const n = counts[k] || 0; return `<div class="star"><div class="ic">${a.icon}</div><b>${a.name}</b><small>${a.blurb}</small><div class="lvl">${[1, 3, 6, 10, 15].map(t => `<i class="${n >= t ? 'on' : ''}"></i>`).join('')}</div><small>${n} reflection${n === 1 ? '' : 's'}</small></div>`; }).join('');
      const gems = Object.entries(Store.db.wisdom).sort((a, b) => b[1].ts - a[1].ts);
      $('#gems').innerHTML = gems.length ? gems.map(([id, g]) => `<div class="gemcard"><small>${esc(id.split('/')[0])} · ${esc(g.title)}</small><p>${g.text}</p><a href="${caseLink(id)}">Revisit →</a></div>`).join('') : '<p class="empty">No gems yet. Be brave and have a go at the activities. Every slip earns wisdom!</p>';
      const js = Object.entries(Store.db.journal).sort((a, b) => b[1].ts - a[1].ts);
      $('#journal').innerHTML = js.length ? js.map(([id, j]) => `<div class="gemcard" style="border-color:#f6e3c2"><small>${(LP()[j.lp] || {}).icon || '🪞'} ${esc(id.split('/')[0])} · ${esc(j.title || '')}</small><p style="white-space:pre-wrap">${esc(j.text)}</p><a href="${caseLink(id)}">Open case →</a></div>`).join('') : '<p class="empty">Your reflections will appear here.</p>';
    };
    const caseLink = id => { const c = id.split('/')[0]; const q = c.split('.').slice(0, 2).join('.'); return `lesson.html?q=${q}#${c}`; };
    const rs = $('#resets');
    MODS().forEach(m => rs.append(h('button', { class: 'btn soft small', onclick: () => { if (confirm(`Reset ${m.id} ${m.title}?`)) { Store.resetPrefix(m.id + '.'); toast(m.id + ' reset'); } } }, '↺ ' + m.id)));
    rs.append(h('button', { class: 'btn danger small', onclick: () => { if (confirm('Reset EVERYTHING: all progress, reflections and wisdom gems on this site? This cannot be undone.')) { Store.resetAll(); toast('Everything reset. A brand-new adventure begins! 🌅'); } } }, '⚠ Reset whole site'));
    $('#export').onclick = () => {
      const lines = ['# My IB CS journey (Mira’s Code Quest)', '', '## Journal'];
      Object.entries(Store.db.journal).forEach(([id, j]) => lines.push(`### ${id} (${(LP()[j.lp] || {}).name || ''})`, j.text, ''));
      lines.push('## Wisdom Book'); Object.entries(Store.db.wisdom).forEach(([id, g]) => lines.push(`- **${id}**: ${g.text.replace(/<[^>]+>/g, '')}`));
      const a = h('a', { href: URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/markdown' })), download: 'my-ibcs-journey.md' }); document.body.append(a); a.click(); a.remove();
    };
    draw(); Store.onChange(draw);
  }

  window.Pages = { home, module, lesson, journey };
})();
