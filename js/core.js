/* Mira's Code Quest: core (progress store, layout chrome, celebrations, analytics) */
(function () {
  'use strict';
  const KEY = 'ibcs.quest.v1';
  /* The Endorsement Desk (endorse.html) is linked from My journey and the Portfolio only when this is true. */
  window.ENDORSE_OPEN = true;
  const PARKED_GEM = 'I parked this mission to come back to later';   /* the gem that parking used to leave behind */
  const PEEK_GEM = 'I asked to see these';   /* the gem that "Show me" leaves behind */
  const blank = () => ({ done: {}, parked: {}, journal: {}, wisdom: {}, state: {}, trail: {}, path: 'HL', visits: {}, streak: { last: '', days: 0 } });
  let db;
  try { db = Object.assign(blank(), splitParked(JSON.parse(localStorage.getItem(KEY) || '{}'))); } catch (e) { db = blank(); }
  /* Until 29 Dec 2026 parking a lab also marked it as done. Move those labs to `parked`, unless the learner went on to pass them. */
  function splitParked(d) {
    if (!d || typeof d !== 'object' || d.parked) return d || {};
    d.parked = {};
    Object.keys(d.wisdom || {}).forEach(id => {
      if (!String((d.wisdom[id] || {}).text).startsWith(PARKED_GEM) || !(d.done || {})[id] || ((d.state || {})[id] || {}).passed) return;
      d.parked[id] = d.done[id]; delete d.done[id];
    });
    return d;
  }
  /* Every change is saved at once. save() says whether that worked, and a bar on the page tells the learner when it did not. */
  let saveOk = true;
  const save = () => {
    let ok = true;
    try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { ok = false; }
    if (ok !== saveOk) { saveOk = ok; saveBar(); }
    return ok;
  };
  /* The process trail: how each activity was done (when its case was first opened, tries before the right answer, answers shown, resets).
     It stays in this browser, goes into an evidence pack only when the learner builds one, and is a hint for a reviewer, never proof. */
  let saveTimer = 0;
  const saveSoon = () => { clearTimeout(saveTimer); saveTimer = setTimeout(save, 500); };
  const trailOf = id => { if (!db.trail || typeof db.trail !== 'object') db.trail = {}; return db.trail[id] || (db.trail[id] = {}); };
  const automated = () => { try { return navigator.webdriver === true; } catch (e) { return false; } };
  const listeners = [];

  const Store = {
    get db() { return db; },
    isDone: id => !!db.done[id],
    markDone(id, title) {
      if (db.done[id]) return false;
      const now = Date.now(), t = trailOf(id);
      if (t.o) t.s = Math.max(0, Math.round((now - t.o) / 1000));
      if (automated()) t.a = 1;
      db.done[id] = now; delete db.parked[id];
      if (db.wisdom[id] && String(db.wisdom[id].text).startsWith(PARKED_GEM)) delete db.wisdom[id];
      touchStreak(); save(); emit();
      track('event/activity-done/' + id, title || id);
      return true;
    },
    /* set aside for later: never counts as done, but does not hold up the clue of its case */
    isParked: id => !!db.parked[id] && !db.done[id],
    park(id) { if (db.done[id]) return; db.parked[id] = Date.now(); save(); emit(); },
    get saved() { return saveOk; },
    trailOpen(id) { if (db.done[id]) return; const t = trailOf(id); if (!t.o) { t.o = Date.now(); saveSoon(); } },
    /* The learner pressed "Show me" before solving it (p), and later solved a fresh question of the same kind (i). A reset does not forget p. */
    trailPeek(id) { if (db.done[id]) return; const t = trailOf(id); if (!t.p) t.p = Date.now(); delete t.i; saveSoon(); },
    trailOwn(id) { trailOf(id).i = Date.now(); save(); emit(); },
    assisted(id) {
      const t = (db.trail || {})[id] || {}, g = db.wisdom[id];
      const old = g && String(g.text).startsWith(PEEK_GEM) && !(db.done[id] < g.ts);   /* seen before 1 Jan 2027, when only the gem noted it */
      return !!(t.p || old) && !t.i;
    },
    trailMiss(id) { if (db.done[id]) return; const t = trailOf(id); t.w = (t.w || 0) + 1; saveSoon(); },
    getState: id => db.state[id],
    setState(id, v) { db.state[id] = v; return save(); },
    journal: id => db.journal[id],
    setJournal(id, text, lp, title) {
      if (text && text.trim()) db.journal[id] = { text, lp, title, ts: Date.now() };
      else delete db.journal[id];
      const ok = save(); emit(); return ok;
    },
    addWisdom(id, title, text) {
      if (db.wisdom[id]) return false;
      db.wisdom[id] = { title, text, ts: Date.now() }; save(); emit();
      return true;
    },
    resetPrefix(prefix) {
      ['done', 'parked', 'journal', 'wisdom', 'state'].forEach(k => {
        Object.keys(db[k]).forEach(id => { if (id === prefix || id.startsWith(prefix)) delete db[k][id]; });
      });
      Object.keys(db.trail || {}).forEach(id => { if (id === prefix || id.startsWith(prefix)) { const t = db.trail[id] || {}; db.trail[id] = { r: (t.r || 0) + 1 }; if (t.p) db.trail[id].p = t.p; } });
      save(); emit();
      track('event/reset/' + prefix, 'Reset ' + prefix);
    },
    resetAll() { const p = db.path; db = blank(); db.path = p; save(); emit(); track('event/reset/all', 'Reset everything'); },
    /* a backup is the whole course record; it can be put back with readBackup() and then replaceAll() */
    backup: () => JSON.stringify({ format: BACKUP, version: 1, saved: new Date().toISOString(), data: db }),
    readBackup(text) {
      let b; try { b = JSON.parse(text); } catch (e) { throw new Error('That file is not a course backup.'); }
      if (!b || b.format !== BACKUP || !b.data || typeof b.data !== 'object') throw new Error('That file is not a course backup. Choose the one called ibcs-course-backup.');
      if (b.version !== 1) throw new Error('That backup was made by a newer version of the site. Refresh this page and try again.');
      return { data: cleanRecord(b.data), saved: Date.parse(b.saved) || null };
    },
    /* all or nothing: when the browser cannot store the backup, the record that was here stays */
    replaceAll(d) { const old = db; db = Object.assign(blank(), d); if (save()) { applyPath(); emit(); return true; } db = old; save(); return false; },
    get path() { return db.path; },
    setPath(p) { db.path = p; save(); applyPath(); emit(); },
    onChange(fn) { listeners.push(fn); },
    countDone(prefix) { return Object.keys(db.done).filter(id => id.startsWith(prefix)).length; }
  };
  const BACKUP = 'ibcs-course-backup';
  /* A backup file can come from anywhere, so keep only what this site writes: known fields, plain values, and gems with nothing but simple formatting. */
  function cleanRecord(d) {
    const obj = x => (x && typeof x === 'object' && !Array.isArray(x) ? x : {}), num = v => (typeof v === 'number' && isFinite(v) && v >= 0 ? v : 0), str = (v, n) => (typeof v === 'string' ? v.slice(0, n) : '');
    const ID = /^[A-Z]\d[\w.\/-]{0,60}$/;
    const each = (x, f) => { const out = {}; Object.keys(obj(x)).forEach(id => { if (!ID.test(id)) return; const v = f(x[id]); if (v != null) out[id] = v; }); return out; };
    const plain = (v, deep) => {
      if (typeof v === 'string') return v.slice(0, 20000);
      if (typeof v === 'number') return isFinite(v) ? v : 0;
      if (typeof v === 'boolean' || v === null) return v;
      if (deep > 6 || typeof v !== 'object') return null;
      if (Array.isArray(v)) return v.slice(0, 5000).map(x => plain(x, deep + 1));
      const out = {}; Object.keys(v).slice(0, 200).forEach(k => { if (/^[\w-]{1,40}$/.test(k) && k !== '__proto__') out[k] = plain(v[k], deep + 1); }); return out;
    };
    const gem = t => esc(str(t, 4000)).replace(/&lt;(\/?(?:b|i|em|strong|code|sup|sub)|br)&gt;/g, '<$1>').replace(/&amp;(#\d{1,6}|[a-zA-Z]{2,8});/g, '&$1;');
    const visits = {}; Object.keys(obj(d.visits)).forEach(k => { if (/^\d{4}-\d\d-\d\d$/.test(k)) visits[k] = num(d.visits[k]); });
    d = splitParked(d);
    return {
      done: each(d.done, v => num(v) || null), parked: each(d.parked, v => num(v) || null),
      journal: each(d.journal, v => ({ text: str(obj(v).text, 20000), lp: str(obj(v).lp, 20).replace(/\W/g, ''), title: str(obj(v).title, 200), ts: num(obj(v).ts) })),
      wisdom: each(d.wisdom, v => ({ title: str(obj(v).title, 200), text: gem(obj(v).text), ts: num(obj(v).ts) })),
      state: each(d.state, v => plain(v, 0)),
      trail: each(d.trail, v => { const t = {}; ['o', 's', 'w', 'r', 'a', 'p', 'i'].forEach(k => { if (typeof obj(v)[k] === 'number') t[k] = num(v[k]); }); return t; }),
      path: d.path === 'SL' ? 'SL' : 'HL', visits,
      streak: { last: /^\d{4}-\d\d-\d\d$/.test(obj(d.streak).last) ? d.streak.last : '', days: num(obj(d.streak).days) }
    };
  }
  function downloadBackup() {
    const a = h('a', { href: URL.createObjectURL(new Blob([Store.backup()], { type: 'application/json' })), download: 'ibcs-course-backup-' + new Date().toISOString().slice(0, 10) + '.json' });
    document.body.append(a); a.click(); a.remove();
  }
  function saveBar() {
    if (!document.body) return;
    const old = $('.savebar'); if (old) old.remove();
    document.body.classList.toggle('unsaved', !saveOk);
    if (saveOk) return;
    document.body.append(h('div', { class: 'savebar', role: 'alert' },
      h('p', { html: '<b>⚠️ Your latest work is not saved.</b> This browser refused to store it, perhaps because its storage is full or switched off. The work is still on this page, and will be lost if you leave it.' }),
      h('div', { class: 'row' }, h('button', { class: 'btn small', onclick: downloadBackup }, '⬇ Download a backup'), h('button', { class: 'btn soft small', onclick: () => { if (save()) toast('Saved again. Phew!'); else toast('Still not saved. Download a backup to be safe.'); } }, 'Try again'))));
  }
  window.addEventListener('beforeunload', e => { if (!saveOk) { e.preventDefault(); e.returnValue = ''; } });
  function emit() { listeners.forEach(f => { try { f(); } catch (e) { console.error(e); } }); }
  function touchStreak() {
    const today = new Date().toISOString().slice(0, 10);
    if (db.streak.last === today) return;
    const y = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
    db.streak.days = db.streak.last === y ? db.streak.days + 1 : 1;
    db.streak.last = today;
  }

  /* ---------- manifest helpers (activity counts per case) ---------- */
  const M = () => window.MANIFEST || {};
  const Progress = {
    caseIds(caseId) { return (M()[caseId] || []).map(a => caseId + '/' + a); },
    caseTotal(caseId) { return (M()[caseId] || []).length; },
    caseDone(caseId) { return Progress.caseIds(caseId).filter(Store.isDone).length; },
    caseComplete(caseId) { const t = Progress.caseTotal(caseId); return t > 0 && Progress.caseDone(caseId) >= t; },
    caseParked(caseId) { return Progress.caseIds(caseId).filter(Store.isParked).length; },
    /* nothing left to try here: every activity is done or parked. Enough for the clue of the case, not for calling it cracked. */
    caseClear(caseId) { const t = Progress.caseTotal(caseId); return t > 0 && Progress.caseDone(caseId) + Progress.caseParked(caseId) >= t; },
    sum(caseList) {
      let t = 0, d = 0, p = 0;
      caseList.forEach(c => { t += Progress.caseTotal(c); d += Progress.caseDone(c); p += Progress.caseParked(c); });
      return { total: t, done: d, parked: p, pct: t ? (d < t ? Math.min(99, Math.round(100 * d / t)) : 100) : 0 };
    },
    moduleCases(mod, includeHL) {
      const out = [];
      mod.quests.forEach(q => q.cases.forEach(c => { if (includeHL || !c[2]) out.push(c[0]); }));
      return out;
    }
  };

  /* ---------- small DOM helpers ---------- */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const h = (tag, attrs = {}, ...kids) => {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'html') el.innerHTML = v;
      else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? '' : v);
    }
    kids.flat().forEach(k => { if (k != null && k !== false) el.append(k.nodeType ? k : document.createTextNode(k)); });
    return el;
  };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const qs = k => new URLSearchParams(location.search).get(k);
  const modById = id => (window.MODULES || []).find(m => m.id === id);
  const questById = id => { for (const m of window.MODULES || []) for (const q of m.quests) if (q.id === id) return { m, q }; return null; };
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /* ---------- chrome ---------- */
  function topbar() {
    const bar = h('header', { class: 'topbar' },
      h('div', { class: 'wrap' },
        h('a', { class: 'brand', href: 'index.html' }, h('img', { src: charImg('mira.jpg'), 'data-ch': 'mira.jpg', alt: '' }),
          h('span', {}, "Mira's Code Quest", h('small', {}, 'IB Computer Science · 2027 syllabus'))),
        h('nav', { class: 'topnav', 'aria-label': 'Site' },
          pathSwitch(),
          h('a', { class: 'pill', href: 'index.html', title: 'Map', 'aria-label': 'Map' }, '🗺️', h('span', { class: 'lbl' }, 'Map')),
          h('a', { class: 'pill', href: 'glossary.html', title: 'Glossary', 'aria-label': 'Glossary' }, '🔤', h('span', { class: 'lbl' }, 'Glossary')),
          h('a', { class: 'pill', href: 'workshop.html', title: 'Workshop', 'aria-label': 'Workshop' }, '🛠️', h('span', { class: 'lbl' }, 'Workshop')),
          h('a', { class: 'pill', href: 'portfolio.html', title: 'Portfolio', 'aria-label': 'Portfolio' }, '🌍', h('span', { class: 'lbl' }, 'Portfolio')),
          h('a', { class: 'pill', href: 'journey.html', title: 'My journey', 'aria-label': 'My journey' }, '💎', h('span', { class: 'lbl' }, 'My journey')))));
    document.body.prepend(bar);
  }
  function pathSwitch() {
    const wrap = h('div', { class: 'pathswitch', role: 'group', 'aria-label': 'My course level' });
    ['SL', 'HL'].forEach(p => wrap.append(h('button', {
      'aria-pressed': String(Store.path === p), title: p === 'SL' ? 'Standard level: HL material is dimmed' : 'Higher level: everything is shown',
      onclick: () => { Store.setPath(p); $$('button', wrap).forEach(b => b.setAttribute('aria-pressed', String(b.textContent === p))); toast(p === 'SL' ? 'SL path: HL-only material is dimmed (you can still explore it!)' : 'HL path: the whole map is open'); }
    }, p)));
    return wrap;
  }
  function charImg(n) { return (Store.path === 'HL' ? 'img/hl/' : 'img/') + n; }
  function applyPath() { document.body.classList.toggle('sl-mode', Store.path === 'SL'); document.querySelectorAll('img[data-ch]').forEach(i => { const s = charImg(i.dataset.ch); if (i.getAttribute('src') !== s) i.src = s; }); }
  function footer() {
    const lp = window.LEARNER_PROFILE || {};
    document.body.append(h('footer', { class: 'footer' }, h('div', { class: 'wrap', html: `
      <p><b>Mira's Code Quest</b> is a free discovery-learning companion for the IB Diploma Programme Computer Science course (first assessment 2027). It is an independent learning resource, not an official IB publication.</p>
      <p>Your progress, journal and Wisdom Book are saved only in this browser. The site counts visits and finished activities, without names (<a href="terms.html#privacy">what is counted</a>). Python runs with <a href="https://pyodide.org" rel="noopener">Pyodide</a>, Java with <a href="https://github.com/konsoletyper/teavm-javac" rel="noopener">TeaVM</a>, or on older browsers with CheerpJ (<a href="https://cheerpj.com" rel="noopener">Built with CheerpJ</a>), SQL with <a href="https://sql.js.org" rel="noopener">sql.js</a>. Illustrations made with Canva.</p>
      ${window.ENDORSE_OPEN ? '<p><a href="endorse.html">🎓 Certificate (optional)</a>: submit your evidence to ComputingSG for a certificate of attainment.</p>' : ''}
      <p class="rights">© 2026 ComputingSG. Free to share and adapt for non-commercial use, with credit, under <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/" rel="license">CC BY-NC-SA 4.0</a>. <a href="terms.html">Terms of use</a></p>
      <div class="lp-strip">${Object.values(lp).map(a => `<span class="lp-chip">${a.icon} ${a.name}</span>`).join('')}</div>` })));
  }

  /* ---------- feedback ---------- */
  let toastT;
  function toast(msg) {
    let t = $('.toast'); if (!t) { t = h('div', { class: 'toast', role: 'status', 'aria-live': 'polite' }); document.body.append(t); }
    t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2600);
  }
  const cheers = ['Brilliant detective work! 🕵️', 'Case cracked! 🎉', 'Bit is doing a happy spin! 🤖', 'You’re on fire! 🔥', 'Nailed it! ✨', 'Mira high-fives you! 🙌', 'Big brain moment! 🧠', 'Another clue solved! 🔍'];
  const oops = ['Not quite, and that’s how detectives learn. 💎 Wisdom gem collected!', 'Plot twist! Read the clue, then try again. 💎', 'Mistakes are just data. 💎 A new wisdom gem for your book!'];
  const pick = a => a[Math.floor(Math.random() * a.length)];
  function confetti(n = 90) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const c = h('canvas', { class: 'confetti' }); document.body.append(c);
    const ctx = c.getContext('2d'); const W = c.width = innerWidth, H = c.height = innerHeight;
    const cols = ['#FF6B6B', '#3A9BFF', '#14B8A6', '#9B5DE5', '#F59E0B', '#EC4899', '#22C55E', '#6366F1'];
    const ps = Array.from({ length: n }, () => ({ x: W / 2 + (Math.random() - .5) * 200, y: H * .45, vx: (Math.random() - .5) * 14, vy: -Math.random() * 14 - 4, r: Math.random() * 6 + 4, c: pick(cols), a: Math.random() * 6, va: (Math.random() - .5) * .3 }));
    let f = 0;
    (function step() {
      ctx.clearRect(0, 0, W, H);
      ps.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += .45; p.vx *= .99; p.a += p.va; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.fillStyle = p.c; ctx.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); ctx.restore(); });
      if (++f < 110) requestAnimationFrame(step); else c.remove();
    })();
  }
  function celebrate(title, text, html) {
    let m = $('#celebrate');
    if (!m) {
      m = h('div', { class: 'modal', id: 'celebrate', role: 'dialog', 'aria-modal': 'true', onclick: e => { if (e.target === m) m.classList.remove('on'); } },
        h('div', { class: 'box' }, h('img', { src: charImg('celebrate.jpg'), 'data-ch': 'celebrate.jpg', alt: 'Mira jumping for joy' }), h('h2', {}), h('p', { class: 'msg' }),
          h('button', { class: 'btn', onclick: () => m.classList.remove('on') }, 'Onwards! 🚀')));
      document.body.append(m);
    }
    $('h2', m).textContent = title; if (html) $('p', m).innerHTML = html; else $('p', m).textContent = text;
    m.classList.add('on'); confetti(140); $('button', m).focus();
  }

  /* ---------- analytics (GoatCounter) ---------- */
  function track(path, title) {
    try { if (window.goatcounter && window.goatcounter.count) window.goatcounter.count({ path, title, event: true }); } catch (e) {}
  }
  function loadGoat() {
    if (location.protocol === 'file:') return;
    const s = document.createElement('script');
    s.async = true; s.src = 'lib/goatcounter/count.js';   /* our own copy (see lib/goatcounter/README.md), so no page loads a script from another company */
    s.setAttribute('data-goatcounter', 'https://ibcssg.goatcounter.com/count');
    document.head.append(s);
  }

  /* ---------- ring svg ---------- */
  function ring(pct, color) {
    const r = 21, C = 2 * Math.PI * r;
    return `<svg viewBox="0 0 50 50" aria-hidden="true"><circle cx="25" cy="25" r="${r}" fill="none" stroke="#eee" stroke-width="5"/><circle cx="25" cy="25" r="${r}" fill="none" stroke="${color}" stroke-width="5" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - pct / 100)}"/></svg><b>${pct}%</b>`;
  }

  function setModColors(el, mod) { el.style.setProperty('--c', mod.color); el.style.setProperty('--cs', mod.soft); el.style.setProperty('--mod', mod.color); el.style.setProperty('--cd', mod.dark || mod.color); }

  /* A box that scrolls needs a tab stop when nothing inside it can take the focus,
     or a keyboard user cannot reach the part that is cut off. Only a box that really scrolls gets one. */
  const SCROLLERS = 'figure.full, .tablewrap, .readout, .gantt, .editor, .out, code.snip, [style*="overflow-x:auto"]';
  function scrollStops() {
    $$(SCROLLERS).forEach(el => {
      if (!el.offsetParent) return;
      const scrolls = el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1;
      const ours = el.dataset.scrollStop === '1';
      if (scrolls && !ours && !el.hasAttribute('tabindex') && !el.querySelector('a[href], button, input, textarea, select, [tabindex]:not([tabindex="-1"])')) { el.tabIndex = 0; el.dataset.scrollStop = '1'; }
      else if (!scrolls && ours) { el.removeAttribute('tabindex'); delete el.dataset.scrollStop; }
    });
  }
  let stopsTimer = 0;
  const scrollStopsSoon = () => { clearTimeout(stopsTimer); stopsTimer = setTimeout(scrollStops, 300); };

  window.Q = { Store, Progress, downloadBackup, $, $$, h, esc, qs, modById, questById, shuffle, toast, celebrate, confetti, track, ring, pick, cheers, oops, setModColors, charImg };

  document.addEventListener('DOMContentLoaded', () => {
    topbar(); footer(); applyPath(); loadGoat(); saveBar();
    new MutationObserver(scrollStopsSoon).observe(document.body, { childList: true, subtree: true });
    window.addEventListener('resize', scrollStopsSoon); window.addEventListener('hashchange', scrollStopsSoon); scrollStopsSoon();
    const v = db.visits; const today = new Date().toISOString().slice(0, 10); v[today] = (v[today] || 0) + 1; save();
  });
})();
