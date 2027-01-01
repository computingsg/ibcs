/* The Endorsement Desk: an optional place to gather evidence into one pack for ComputingSG.
   Draft answers live in localStorage 'ibcs.endorse.v1'; photos and recordings live in IndexedDB 'ibcs-endorse'.
   Personal details (name, email, age, school, remarks, guardian, witness names and contacts, signature) are kept apart, in
   sessionStorage 'ibcs.endorse.me.v1', so they last for the open tab only. They are copied to localStorage only when the learner
   ticks "Remember my details on this device". Reason: every site under computing.sg shares one localStorage.
   Nothing leaves this browser until the learner downloads or sends a pack. Progress resets never touch the desk. */
(function () {
  'use strict';
  const { Store, $, $$, h, esc, toast } = window.Q;
  const EP = window.EvidencePack, LP = window.LEARNER_PROFILE || {};
  const KEY = 'ibcs.endorse.v1', ME = 'ibcs.endorse.me.v1', PLEDGE_V = '2026-12-a';
  const SITE_V = ((document.currentScript && document.currentScript.src.match(/[?&]v=([\w.-]+)/)) || [])[1] || '';
  /* How a finished pack reaches ComputingSG. 'none' until a route is opened. 'script' sends it to the receiving web app at url
     (tools/submissions/Code.gs, run from ComputingSG's Google account), which answers with a receipt. 'form' (url) and 'email' are manual routes. */
  const SUBMIT = { mode: 'script', url: 'https://script.google.com/macros/s/AKfycbyO6LILLU542aubGdId8qV48_I1m9UgUpsnRsWt9-HfHp1gaBMg_tpIJestdvsjiMgw/exec', email: '' };
  const MAX_SEND = 18 * 1024 * 1024;
  /* Bot check at Send (Cloudflare Turnstile). The site key is public; the secret key lives only in the receiving script's own settings.
     With no site key the check is skipped, and the receiver has a reviewer confirm the email address by hand. */
  const BOTCHECK = { sitekey: '0x4AAAAAAG66c4GxFUvEOKsR' };
  const CONTACT = 'huatbigbig@computing.sg', REVIEW_DAYS = 8;
  const MAX_FILE = 10 * 1024 * 1024, MAX_ALL = 15 * 1024 * 1024, MAX_ITEMS = 12, REC_SECONDS = 90;

  const STATEMENTS = [
    'This is my own work. I did the activities, wrote the code and wrote the reflections myself.',
    'I have declared every use of AI tools in detail, and all other help from people, websites and books.',
    'I can explain every part of what I am submitting, including any part AI or another person helped with.',
    'I have not copied another learner’s answers or given mine to someone else to submit.',
    'Photos, quotes and names of other people are included with their permission.',
    'The details about me are true.',
    'I understand ComputingSG may ask me to explain or demonstrate any part of this work, and may withhold or withdraw a certificate if the work is not mine.'
  ];
  const SHARES = [['none', 'None of it'], ['ideas', 'Ideas only'], ['some', 'Some parts'], ['most', 'Most of it']];
  const STEPS = [['🎯', 'Claim'], ['🧺', 'Evidence'], ['🪪', 'About you'], ['🤝', 'Integrity'], ['📦', 'Pack']];

  /* ---------- saved draft ---------- */
  const S = (v, n) => (typeof v === 'string' ? v.slice(0, n) : '');
  const B = v => v === true;
  const arr = (v, n) => (Array.isArray(v) ? v.slice(0, n).map(x => (x && typeof x === 'object' ? x : {})) : []);
  function clean(d) {
    d = d && typeof d === 'object' ? d : {};
    const id = d.id || {}, ai = d.ai || {}, pl = d.pledge || {}, sk = d.skip || {};
    return {
      v: 1, step: Math.max(0, Math.min(4, d.step | 0)), remember: B(d.remember),
      claims: (Array.isArray(d.claims) ? d.claims : []).filter(k => typeof k === 'string' && /^([AB]\d|X1|impact)$/.test(k)).slice(0, 12),
      skip: { code: B(sk.code), reflections: B(sk.reflections), wisdom: B(sk.wisdom), workshop: B(sk.workshop), portfolio: B(sk.portfolio) },
      strengths: arr(d.strengths, 3).map(s => ({ lp: S(s.lp, 20), why: S(s.why, 300) })).filter(s => LP[s.lp]),
      links: arr(d.links, 6).map(l => ({ label: S(l.label, 80), url: S(l.url, 300) })),
      witness: arr(d.witness, 3).map(w => ({ name: S(w.name, 80), role: S(w.role, 80), contact: S(w.contact, 120), saw: S(w.saw, 500), ok: B(w.ok) })),
      id: { name: S(id.name, 80), email: S(id.email, 120), age: S(id.age == null ? '' : String(id.age), 3), school: S(id.school, 120), indie: B(id.indie), remarks: S(id.remarks, 600), guardian: S(id.guardian, 80), guardianOk: B(id.guardianOk), consent: B(id.consent), showName: B(id.showName), showcase: B(id.showcase) },
      ai: { used: ai.used === 'yes' || ai.used === 'no' ? ai.used : '', uses: arr(ai.uses, 12).map(u => ({ tool: S(u.tool, 80), work: S(u.work, 120), asked: S(u.asked, 400), used: S(u.used, 400), changed: S(u.changed, 400), share: SHARES.some(x => x[0] === u.share) ? u.share : '', excerpt: S(u.excerpt, 1500) })) },
      help: arr(d.help, 8).map(x => ({ who: S(x.who, 100), what: S(x.what, 300) })),
      pledge: { ticks: STATEMENTS.map((_, i) => B((Array.isArray(pl.ticks) ? pl.ticks : [])[i])), name: S(pl.name, 80) },
      packs: arr(d.packs, 50).map(p => ({ id: S(p.id, 40), at: Number(p.at) || 0, sha: S(p.sha, 64), bytes: Number(p.bytes) || 0, signed: B(p.signed), claims: (Array.isArray(p.claims) ? p.claims : []).map(c => S(c, 10)).slice(0, 12), receipt: S(p.receipt, 20), receivedText: S(p.receivedText, 60), replyBy: S(p.replyBy, 30), confirm: ['sent', 'already', 'hand', 'done'].indexOf(p.confirm) >= 0 ? p.confirm : '' }))
    };
  }
  /* personal details travel apart from the rest of the draft */
  const personalOf = d => ({ id: d.id, sig: d.pledge.name, wit: d.witness.map(w => [w.name, w.contact]) });
  const hasPersonal = d => !!(d.id.name || d.id.email || d.id.age || d.id.school || d.id.remarks || d.id.guardian || d.pledge.name || d.witness.some(w => w.name || w.contact));
  const withoutPersonal = d => Object.assign({}, d, { id: clean({}).id, pledge: { ticks: d.pledge.ticks, name: '' }, witness: d.witness.map(w => Object.assign({}, w, { name: '', contact: '' })) });
  const withPersonal = (d, me) => {
    me = me && typeof me === 'object' ? me : {};
    const wit = Array.isArray(me.wit) ? me.wit : [];
    return clean(Object.assign({}, d, { id: me.id, pledge: { ticks: d.pledge.ticks, name: me.sig }, witness: d.witness.map((w, i) => Object.assign({}, w, { name: (wit[i] || [])[0], contact: (wit[i] || [])[1] })) }));
  };
  const readJSON = (st, k) => { try { return JSON.parse(st.getItem(k) || 'null'); } catch (e) { return null; } };
  let db, movedOld = false;
  db = clean(readJSON(localStorage, KEY) || {});
  {
    const me = readJSON(sessionStorage, ME) || (db.remember ? readJSON(localStorage, ME) : null);
    if (me) db = withPersonal(db, me);
    else if (hasPersonal(db)) movedOld = true;   /* a draft saved before details were kept apart: move them out of shared storage now */
  }
  let saveT;
  const saveNow = () => {
    try { localStorage.setItem(KEY, JSON.stringify(withoutPersonal(db))); } catch (e) { toast('This browser’s storage is full, so the desk could not save.'); }
    const me = JSON.stringify(personalOf(db));
    try { sessionStorage.setItem(ME, me); } catch (e) {}
    try { if (db.remember) localStorage.setItem(ME, me); else localStorage.removeItem(ME); } catch (e) {}
  };
  if (movedOld) saveNow();
  const save = () => { clearTimeout(saveT); saveT = setTimeout(saveNow, 250); };

  /* ---------- photos, recordings and files (IndexedDB, because they are too big for localStorage) ---------- */
  const store = (() => {
    let p;
    const open = () => p || (p = new Promise((res, rej) => {
      const r = indexedDB.open('ibcs-endorse', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('media', { keyPath: 'id', autoIncrement: true });
      r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
    }));
    const tx = (mode, fn) => open().then(d => new Promise((res, rej) => { const t = d.transaction('media', mode), q = fn(t.objectStore('media')); t.oncomplete = () => res(q && q.result); t.onerror = () => rej(t.error); t.onabort = () => rej(t.error); }));
    return {
      all: () => tx('readonly', s => s.getAll()).then(a => a || []).catch(() => []),
      add: m => tx('readwrite', s => s.add(m)), put: m => tx('readwrite', s => s.put(m)),
      del: id => tx('readwrite', s => s.delete(id)), clear: () => tx('readwrite', s => s.clear()).catch(() => {})
    };
  })();
  let media = [];
  const mediaBytes = () => media.reduce((a, m) => a + (m.blob ? m.blob.size : 0), 0);
  const size = n => (n >= 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB');
  const shrink = file => new Promise(res => {
    if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size < 400 * 1024) return res(file);
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => {
      const k = Math.min(1, 1400 / Math.max(img.width, img.height)), c = document.createElement('canvas');
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
      c.toBlob(b => res(b && b.size < file.size ? new File([b], file.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' }) : file), 'image/jpeg', 0.82);
    };
    img.onerror = () => { URL.revokeObjectURL(url); res(file); };
    img.src = url;
  });
  async function addMedia(blob, name, note) {
    if (media.length >= MAX_ITEMS) { toast(MAX_ITEMS + ' items is the limit. Remove one to add another.'); return false; }
    if (blob.size > MAX_FILE) { toast('“' + name + '” is over ' + size(MAX_FILE) + '. A shorter clip or a link works better.'); return false; }
    if (mediaBytes() + blob.size > MAX_ALL) { toast('That would take the pack over ' + size(MAX_ALL) + '. Remove something first, or use a link.'); return false; }
    try { await store.add({ name: S(name, 80), type: blob.type || 'application/octet-stream', blob, note: note || '', at: Date.now() }); media = await store.all(); return true; }
    catch (e) { toast('This browser would not store the file. Private windows often block this.'); return false; }
  }

  /* ---------- what is still missing ---------- */
  const norm = s => String(s || '').trim().replace(/\s+/g, ' ').toLowerCase();
  function idProblems() {
    const i = db.id, out = [], a = Number(i.age), ageOk = /^\d{1,2}$/.test(i.age) && a >= 5;
    if (i.name.trim().length < 2) out.push('your full name');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(i.email.trim())) out.push('an email address that works');
    if (!ageOk) out.push('your age in whole years');
    if (!i.indie && i.school.trim().length < 2) out.push('your school, or tick independent learner');
    if (ageOk && a < 13 && (i.guardian.trim().length < 2 || !i.guardianOk)) out.push('a parent or guardian’s name and consent');
    if (!i.consent) out.push('your agreement to how your details are used');
    return out;
  }
  function aiProblems() {
    if (!db.ai.used) return ['say whether you used AI tools'];
    if (db.ai.used === 'yes') {
      if (!db.ai.uses.length) return ['add each use of AI'];
      const bad = db.ai.uses.findIndex(u => !(u.tool.trim() && u.work.trim() && u.asked.trim() && u.used.trim() && u.changed.trim() && u.share));
      if (bad >= 0) return ['finish the details of AI use ' + (bad + 1)];
    }
    return [];
  }
  function pledgeProblems() {
    const out = aiProblems();
    if (!db.pledge.ticks.every(Boolean)) out.push('tick each pledge statement');
    else if (!norm(db.pledge.name) || norm(db.pledge.name) !== norm(db.id.name)) out.push('type your full name as your signature, the same as in About you');
    return out;
  }
  const hasEvidence = () => { if (!db.claims.length) return false; const c = EP.collect(db); return c.counts.activities > 0 || !!c.portfolio; };
  const stepDone = i => [db.claims.length > 0, hasEvidence(), !idProblems().length, !pledgeProblems().length, db.packs.length > 0][i];

  /* ---------- form helpers ---------- */
  const field = (label, control, hint) => h('label', { class: 'pfe-f' }, h('span', { class: 'pfe-l' }, label), control, hint ? h('small', {}, hint) : null);
  const input = (o, k, max, ph, type, after) => { const e = h('input', { class: 'inp', type: type || 'text', maxlength: max, placeholder: ph || '', value: o[k] }); e.oninput = () => { o[k] = e.value; save(); if (after) after(e); }; return e; };
  const area = (o, k, max, ph, after) => { const e = h('textarea', { class: 'inp', maxlength: max, placeholder: ph || '' }); e.value = o[k]; e.oninput = () => { o[k] = e.value; save(); if (after) after(e); }; return e; };
  const check = (o, k, label, after) => { const cb = h('input', { type: 'checkbox' }); cb.checked = !!o[k]; cb.onchange = () => { o[k] = cb.checked; save(); if (after) after(); }; return h('label', { class: 'pfe-check' }, cb, h('span', { html: label })); };
  const xBtn = (label, fn) => h('button', { type: 'button', class: 'pfe-x', 'aria-label': label, onclick: fn }, '✕');

  /* ---------- the page ---------- */
  let root, body;
  function draw() {
    root.innerHTML = '';
    const wrap = h('div', { class: 'wrap ed' });
    wrap.append(
      h('nav', { class: 'crumbs', 'aria-label': 'Breadcrumb', html: '<a href="index.html">🗺️ Map</a> › <a href="journey.html">💎 My journey</a> › The Endorsement Desk' }),
      h('header', { class: 'ed-head' },
        h('h1', {}, '🎓 The Endorsement Desk'),
        h('p', { class: 'lead', html: 'Proud of what you have done? Submit your evidence for a <b>certificate of attainment</b>.' }),
        h('p', { class: 'ed-opt', html: '<b>Optional.</b> Every land, lab and mission is yours to enjoy without ever visiting this desk. None of your work or details leave your browser until you choose to download or send your pack.' })));
    const tabs = h('div', { class: 'pfe-tabs', role: 'tablist', 'aria-label': 'Steps' });
    STEPS.forEach((s, i) => tabs.append(h('button', { type: 'button', role: 'tab', 'aria-selected': String(db.step === i), class: stepDone(i) ? 'told' : '', onclick: () => go(i) }, s[0] + ' ' + (i + 1) + '. ' + s[1])));
    body = h('section', { class: 'ed-body' });
    const nav = h('div', { class: 'pfe-nav', style: 'display:flex;gap:10px;flex-wrap:wrap' },
      db.step > 0 ? h('button', { type: 'button', class: 'btn soft', onclick: () => go(db.step - 1) }, '← ' + STEPS[db.step - 1][1]) : null,
      h('span', { class: 'sp' }),
      db.step < 4 ? h('button', { type: 'button', class: 'btn', onclick: () => go(db.step + 1) }, 'Next: ' + STEPS[db.step + 1][1] + ' →') : null);
    wrap.append(tabs, body, nav);
    root.append(wrap);
    [stepClaim, stepEvidence, stepAbout, stepIntegrity, stepPack][db.step]();
  }
  const go = i => { db.step = i; saveNow(); draw(); window.scrollTo({ top: 0 }); };
  const retab = () => $$('.pfe-tabs button', root).forEach((b, i) => { b.className = stepDone(i) ? 'told' : ''; });

  /* the three kinds of record, and what happens after sending */
  function levels() {
    const card = (icon, name, what, how) => h('div', { class: 'ed-level' },
      h('span', { class: 'ed-ci', 'aria-hidden': 'true' }, icon),
      h('div', {}, h('b', {}, name), h('p', {}, what), h('small', {}, how)));
    return h('details', { class: 'panel ed-levels' },
      h('summary', {}, '🎓 What can I earn, and what happens after I send?'),
      h('div', { class: 'ed-levelgrid' },
        card('💾', 'Record of learning', 'Your own download: everything you did, stamped with the date.', 'Nothing is sent and nobody checks it. Yours to keep at any time.'),
        card('🎓', 'Endorsed', 'ComputingSG has read your pack and heard you explain your own work.', 'Send a signed pack, confirm your email, then answer two short explain-back questions.'),
        card('🌟', 'Endorsed with live check', 'The same, plus a friendly ten-minute call where you show and change your work.', 'Used for impact projects, whole-course claims and packs where AI did most of the work.')),
      h('h3', {}, '🤖 The explain-back: teach Bit'),
      h('p', {}, 'After reading your pack, a reviewer emails you two questions about your own work, such as “your third test caught the bug: why did the first two miss it?” You answer each one out loud in about two minutes, as if you were teaching Bit. No script, no trick questions and no marks for polish. If you would rather write your answers, just say so.'),
      h('p', { class: 'pfe-hint' }, 'Why do we ask? A certificate says a person can do something. Hearing you explain your own work, in your own words, is the kindest way we know to be sure of that.'));
  }

  /* step 1: what to claim */
  function stepClaim() {
    body.append(h('h2', {}, 'What would you like endorsed?'),
      h('p', { class: 'pfe-hint' }, 'Pick one land or several. Small claims are welcome, and you can come back for more: every pack is a new chapter, not a final exam.'));
    const grid = h('div', { class: 'ed-claims' });
    EP.claimList().forEach(c => {
      const on = db.claims.includes(c.key), pct = !c.total ? 0 : c.done >= c.total ? 100 : Math.min(99, Math.round(100 * c.done / c.total));
      const cb = h('input', { type: 'checkbox', 'aria-label': 'Claim ' + c.title }); cb.checked = on;
      const card = h('label', { class: 'ed-claim' + (on ? ' on' : '') }, cb,
        h('span', { class: 'ed-ci', 'aria-hidden': 'true' }, c.icon),
        h('span', { class: 'ed-cb' }, h('b', {}, c.title), h('small', {}, c.sub),
          h('span', { class: 'ed-bar' }, h('i', { style: 'width:' + pct + '%' })),
          h('small', {}, c.done + ' of ' + c.total + ' ' + (c.unit || 'activities done') + (c.parked ? ' · ' + c.parked + ' parked' : '') + (c.done === 0 ? ' · nothing here yet, and that is fine' : pct === 100 ? ' · complete 🎉' : ''))));
      cb.onchange = () => { db.claims = cb.checked ? db.claims.concat(c.key) : db.claims.filter(k => k !== c.key); card.classList.toggle('on', cb.checked); save(); retab(); };
      grid.append(card);
    });
    body.append(grid, levels(), h('p', { class: 'pfe-hint', html: 'Your path is <b>' + (Store.db.path === 'SL' ? 'SL' : 'HL') + '</b>, so progress is counted against the ' + (Store.db.path === 'SL' ? 'SL' : 'HL') + ' cases. Reviewers see exactly how far you got; they never see a land you did not claim.' }));
  }

  /* step 2: the evidence */
  function stepEvidence() {
    body.append(h('h2', {}, 'Your evidence'));
    if (!db.claims.length) { body.append(h('p', { class: 'ed-note' }, 'Pick what to claim in step 1 first, and your evidence will appear here.')); return; }
    const ev = EP.collect(Object.assign({}, db, { skip: {} }));
    body.append(h('p', { class: 'pfe-hint' }, 'This was collected as you learned. Untick anything you would rather keep to yourself.'));
    const list = h('div', { class: 'ed-auto' });
    const line = (icon, title, detail, key) => {
      const cb = h('input', { type: 'checkbox', 'aria-label': 'Include ' + title }); cb.checked = key ? !db.skip[key] : true; cb.disabled = !key;
      cb.onchange = () => { db.skip[key] = !cb.checked; save(); };
      list.append(h('label', { class: 'ed-line' }, cb, h('span', { class: 'ed-ci', 'aria-hidden': 'true' }, icon), h('span', {}, h('b', {}, title), h('small', {}, detail))));
    };
    line('🗓️', 'Activity record', ev.counts.activities + ' activities completed over ' + ev.activeDays + ' day' + (ev.activeDays === 1 ? '' : 's') + ', each with the time you finished it' + (ev.done.length ? ': ' + EP.kindLine(ev.byKind) : '') + '.' + (ev.parked.length ? ' ' + ev.parked.length + (ev.parked.length === 1 ? ' parked lab is' : ' parked labs are') + ' listed as parked, not as done.' : '') + ' Always included.', null);
    const tr = ev.trail || {};
    line('🧭', 'How I worked', (tr.tracked ? 'For ' + tr.tracked + ' activit' + (tr.tracked === 1 ? 'y' : 'ies') + ': when you opened its case and finished it, how many tries you needed and whether you looked at the answer first. ' : '') + 'For code labs: how your code grew from run to run, and the size of anything pasted in (never the pasted text itself). Messy is good here: wrong tries and reruns are what learning looks like. Always included, and you can read every line of it in the preview.', null);
    if (db.claims.some(k => /^[AB]\d$/.test(k))) {
      line('💻', 'Code I wrote', ev.counts.labs ? ev.counts.labs + ' lab' + (ev.counts.labs === 1 ? '' : 's') + ' with your own code and how many runs it took' + (ev.counts.sql ? ', and ' + ev.counts.sql + ' SQL answer' + (ev.counts.sql === 1 ? '' : 's') : '') + '.' : ev.counts.sql ? ev.counts.sql + ' SQL answer' + (ev.counts.sql === 1 ? '' : 's') + ' you wrote.' : 'No saved code yet. The site saves your code each time you press Run, so run a lab again and it will appear here.', 'code');
      line('🪞', 'Reflections', ev.counts.reflections + ' reflection' + (ev.counts.reflections === 1 ? '' : 's') + ' in your own words.', 'reflections');
      line('💎', 'Wisdom gems', ev.counts.wisdom + ' gem' + (ev.counts.wisdom === 1 ? '' : 's') + ' earned from mistakes. Reviewers love these: they show real learning.', 'wisdom');
    }
    if (db.claims.includes('X1')) line('🛠️', 'Workshop work', 'The tests you wrote for the saboteurs, your instructions for Bit and your terrain settings.', 'workshop');
    if (db.claims.includes('impact')) line('🌍', 'Impact portfolio', ev.counts.projects ? ev.counts.projects + ' project' + (ev.counts.projects === 1 ? '' : 's') + ' from your portfolio, with photos.' : 'No projects yet. Add one in your portfolio and it will appear here.', 'portfolio');
    body.append(list);

    body.append(h('h2', {}, 'Add more, if you like'), h('p', { class: 'pfe-hint' }, 'Everything below is optional. It helps a reviewer see the person behind the progress bar.'));

    /* media */
    const mBox = h('div', { class: 'panel ed-sec' });
    const drawMedia = () => {
      mBox.innerHTML = '';
      mBox.append(h('h3', {}, '📷 Photos, recordings and files'), h('p', { class: 'pfe-hint' }, 'A photo of your project in use, a screenshot, or 90 seconds of you explaining something you learned in your own voice. Up to ' + MAX_ITEMS + ' items, ' + size(MAX_FILE) + ' each and ' + size(MAX_ALL) + ' in all, so that your pack stays small enough to send. For anything longer, add a link.'));
      media.forEach(m => {
        const thumb = /^image\//.test(m.type) ? h('img', { src: URL.createObjectURL(m.blob), alt: '' }) : h('span', { class: 'ed-ci' }, /^audio\//.test(m.type) ? '🎙️' : /^video\//.test(m.type) ? '🎬' : '📎');
        const cap = h('input', { class: 'inp', type: 'text', maxlength: 160, placeholder: 'What does this show?', value: m.note || '', 'aria-label': 'Caption for ' + m.name });
        cap.onchange = () => { m.note = cap.value; store.put(m).catch(() => {}); };
        mBox.append(h('div', { class: 'ed-media' }, thumb, h('div', {}, h('small', {}, m.name + ' · ' + size(m.blob.size)), cap,
          /^audio\//.test(m.type) ? h('audio', { controls: true, src: URL.createObjectURL(m.blob) }) : null),
          xBtn('Remove ' + m.name, async () => { await store.del(m.id).catch(() => {}); media = await store.all(); drawMedia(); })));
      });
      const file = h('input', { type: 'file', accept: 'image/*,audio/*,video/*,application/pdf', multiple: true, hidden: true });
      file.onchange = async () => { for (const f of [...file.files]) { if (!/^(image|audio|video)\/|^application\/pdf$/.test(f.type)) { toast('Photos, audio, video and PDF files only.'); continue; } await addMedia(await shrink(f), f.name, ''); } drawMedia(); };
      const status = h('span', { class: 'pfe-hint', 'aria-live': 'polite' });
      const row = h('div', { class: 'ed-row' }, file, h('button', { type: 'button', class: 'btn soft small', onclick: () => file.click() }, '📎 Add a photo or file'));
      if (navigator.mediaDevices && window.MediaRecorder) {
        let rec = null;
        const btn = h('button', { type: 'button', class: 'btn soft small' }, '🎙️ Record me explaining');
        btn.onclick = async () => {
          if (rec) { rec.stop(); return; }
          try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true }), chunks = [], t0 = Date.now();
            rec = new MediaRecorder(stream);
            rec.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
            const tick = setInterval(() => { const s = Math.floor((Date.now() - t0) / 1000); status.textContent = 'Recording… ' + s + ' of ' + REC_SECONDS + ' seconds'; if (s >= REC_SECONDS && rec) rec.stop(); }, 500);
            rec.onstop = async () => {
              clearInterval(tick); stream.getTracks().forEach(t => t.stop());
              const type = (rec.mimeType || 'audio/webm').split(';')[0], ext = type.includes('mp4') ? 'm4a' : type.includes('ogg') ? 'ogg' : 'webm'; rec = null;
              await addMedia(new Blob(chunks, { type }), 'explain-' + (media.filter(m => /^explain-/.test(m.name)).length + 1) + '.' + ext, '');
              drawMedia(); toast('Recording saved. Add a caption so reviewers know what you are explaining.');
            };
            rec.start(); btn.textContent = '⏹ Stop recording';
          } catch (e) { toast('The microphone is not available here. You can upload a recording instead.'); }
        };
        row.append(btn);
      }
      mBox.append(row, status);
    };
    drawMedia();

    /* strengths */
    const sBox = h('div', { class: 'panel ed-sec' });
    const drawStrengths = () => {
      sBox.innerHTML = '';
      sBox.append(h('h3', {}, '🌟 Strengths I want noticed'), h('p', { class: 'pfe-hint' }, 'Learning is more than getting answers right. Pick up to three learner profile attributes and say where your evidence shows them.'));
      const chips = h('div', { class: 'ed-chips', role: 'group', 'aria-label': 'Learner profile attributes' });
      Object.keys(LP).forEach(k => {
        const on = db.strengths.some(s => s.lp === k);
        chips.append(h('button', { type: 'button', class: 'ed-chip' + (on ? ' on' : ''), 'aria-pressed': String(on), title: LP[k].blurb, onclick: () => {
          if (on) db.strengths = db.strengths.filter(s => s.lp !== k);
          else if (db.strengths.length >= 3) return toast('Three is the limit. Which three are most you?');
          else db.strengths.push({ lp: k, why: '' });
          save(); drawStrengths();
        } }, LP[k].icon + ' ' + LP[k].name));
      });
      sBox.append(chips);
      db.strengths.forEach(s => sBox.append(field(LP[s.lp].icon + ' ' + LP[s.lp].name + ': where does your evidence show this?', area(s, 'why', 300, 'For example: my wisdom gems in B2.4 show I kept going after four failed runs.'))));
    };
    drawStrengths();

    /* witness notes */
    const wBox = h('div', { class: 'panel ed-sec' });
    const drawWitness = () => {
      wBox.innerHTML = '';
      wBox.append(h('h3', {}, '🙋 A witness note'), h('p', { class: 'pfe-hint' }, 'A teacher, mentor or the person you built something for can confirm what they saw. Ask them first, then write their words here.'));
      db.witness.forEach((w, i) => wBox.append(h('div', { class: 'ed-card' },
        h('div', { class: 'ed-two' }, field('Their name', input(w, 'name', 80)), field('Who they are to you', input(w, 'role', 80, 'My CS teacher'))),
        field('How ComputingSG can reach them', input(w, 'contact', 120, 'Email or phone'), 'Only used to confirm this note.'),
        field('What they saw', area(w, 'saw', 500, 'In their words if you can.')),
        check(w, 'ok', 'They agreed to be named here and to be contacted about this note.'),
        h('button', { type: 'button', class: 'btn soft small', onclick: () => { db.witness.splice(i, 1); save(); drawWitness(); } }, 'Remove this note'))));
      if (db.witness.length < 3) wBox.append(h('button', { type: 'button', class: 'btn soft small', onclick: () => { db.witness.push({ name: '', role: '', contact: '', saw: '', ok: false }); save(); drawWitness(); } }, '+ Add a witness note'));
    };
    drawWitness();

    /* links */
    const lBox = h('div', { class: 'panel ed-sec' });
    const drawLinks = () => {
      lBox.innerHTML = '';
      lBox.append(h('h3', {}, '🔗 Links'), h('p', { class: 'pfe-hint' }, 'A demo video, a code repository or a live project. Links must start with https://'));
      db.links.forEach((l, i) => lBox.append(h('div', { class: 'ed-linkrow' }, input(l, 'label', 80, 'What it is'), input(l, 'url', 300, 'https://', 'url'), xBtn('Remove this link', () => { db.links.splice(i, 1); save(); drawLinks(); }))));
      if (db.links.length < 6) lBox.append(h('button', { type: 'button', class: 'btn soft small', onclick: () => { db.links.push({ label: '', url: '' }); save(); drawLinks(); } }, '+ Add a link'));
    };
    drawLinks();
    body.append(mBox, sBox, wBox, lBox);
  }

  /* step 3: identity */
  function stepAbout() {
    body.append(h('h2', {}, 'About you'),
      h('div', { class: 'ed-note', html: '<b>How these details are used.</b> Humans at ComputingSG review each submission by hand. They use your details only to review your work, to write to you about it, and to put your name on a certificate.<ul><li>Your details stay in this browser until you download or send a signed pack. They are never added to site statistics or share links.</li><li>They are kept for this open tab only and are forgotten when you close it, unless you tick “Remember my details on this device” below. Your claim, evidence and AI declaration stay saved either way.</li>' + (SUBMIT.mode === 'script' ? '<li>A pack you send is stored in ComputingSG’s private Google Drive, which only its reviewers can open.</li>' : '') + '<li>ComputingSG keeps a submission with no end date, so that it can always stand behind a certificate it gave.</li><li>You can ask for your submission to be deleted at any time by writing to <a href="mailto:' + CONTACT + '">' + CONTACT + '</a>. A certificate can no longer be confirmed once its evidence is deleted.</li><li>Nothing of yours is made public unless you tick a box below. Your email, age, remarks and your witnesses’ contact details are never made public.</li></ul>' }));
    const i = db.id, extra = h('div');
    const drawGuardian = () => {
      extra.innerHTML = '';
      const a = Number(i.age);
      if (/^\d{1,2}$/.test(i.age) && a >= 5 && a < 13) extra.append(h('div', { class: 'ed-card' },
        h('p', { class: 'pfe-hint' }, 'Because you are under 13, a parent or guardian needs to agree to this submission.'),
        field('Parent or guardian’s full name', input(i, 'guardian', 80, '', 'text', retab)),
        check(i, 'guardianOk', 'I am this learner’s parent or guardian, and I agree to ComputingSG using these details to review the submission.', retab)));
    };
    const school = input(i, 'school', 120, 'Your school’s name', 'text', retab);
    school.disabled = i.indie;
    body.append(h('div', { class: 'panel ed-sec' },
      field('Full name', input(i, 'name', 80, '', 'text', retab), 'Exactly as it should appear on a certificate.'),
      field('Email', input(i, 'email', 120, 'you@example.com', 'email', retab), 'For your receipt, any questions, and the certificate.'),
      field('Age today, in whole years', input(i, 'age', 2, '', 'text', () => { drawGuardian(); retab(); }), 'Your age on the day you submit. No birth date is needed.'),
      extra,
      field('School', school),
      check(i, 'indie', 'I am learning on my own, without a school.', () => { school.disabled = i.indie; retab(); }),
      field('Remarks (optional)', area(i, 'remarks', 600, 'Anything you would like the reviewer to know, such as how you studied or support you need.')),
      check(i, 'consent', 'I agree to ComputingSG using and keeping these details as described above.', retab),
      check(db, 'remember', 'Remember my details on this device. <small class="ed-small">Leave this off on a shared or school computer.</small>', saveNow)),
      h('div', { class: 'panel ed-sec' }, h('h3', {}, '🌐 Going public (optional)'),
        h('p', { class: 'pfe-hint' }, 'Both boxes start empty and you can leave them that way. Endorsement does not depend on them, and you can change your mind later by writing to ComputingSG. If you are under 13, ask your parent or guardian to decide.'),
        check(i, 'showName', 'Show my name beside my certificate on ComputingSG’s public confirmation page. Without this, the page shows only the certificate number, what was endorsed and the date.'),
        check(i, 'showcase', 'ComputingSG may show my work publicly as an example to encourage other learners: my report, code, reflections and portfolio, with my name.')));
    $('input[maxlength="2"]', body).setAttribute('inputmode', 'numeric');
    drawGuardian();
  }

  /* step 4: integrity */
  function stepIntegrity() {
    body.append(h('h2', {}, 'Academic integrity'),
      h('div', { class: 'ed-note', html: '<b>Honest work with gaps earns more trust than perfect work that is not yours.</b> Getting help is part of learning. Saying clearly what help you had is part of integrity.' }));

    const aBox = h('div', { class: 'panel ed-sec' });
    const drawAI = () => {
      aBox.innerHTML = '';
      aBox.append(h('h3', {}, '🤖 Did AI help with any of this work?'), h('p', { class: 'pfe-hint' }, 'Chatbots, code assistants, AI search, AI image or writing tools all count. Using AI to learn is fine. It must be declared, with details.'));
      const radio = (val, label) => { const r = h('input', { type: 'radio', name: 'ai-used', value: val }); r.checked = db.ai.used === val; r.onchange = () => { db.ai.used = val; save(); drawAI(); retab(); }; return h('label', { class: 'pfe-check' }, r, h('span', {}, label)); };
      aBox.append(radio('no', 'I did not use AI tools for this submission.'), radio('yes', 'I used AI tools, and I will declare every use below.'));
      if (db.ai.used === 'yes') {
        db.ai.uses.forEach((u, i) => {
          const sel = h('select', { class: 'inp', 'aria-label': 'How much of the final work is AI’s' }, h('option', { value: '' }, 'Choose…'), ...SHARES.map(s => { const o = h('option', { value: s[0] }, s[1]); o.selected = u.share === s[0]; return o; }));
          sel.onchange = () => { u.share = sel.value; save(); retab(); };
          aBox.append(h('div', { class: 'ed-card' }, h('b', {}, 'AI use ' + (i + 1)),
            h('div', { class: 'ed-two' }, field('Which tool?', input(u, 'tool', 80, 'Name and version, if you know it', 'text', retab)), field('Which work did it touch?', input(u, 'work', 120, 'B2.4 sorting lab, or my pill reminder project', 'text', retab))),
            field('What did you ask it to do?', area(u, 'asked', 400, 'Explain why my loop never ended.', retab)),
            field('What did it produce that you used?', area(u, 'used', 400, 'The corrected loop condition, two lines.', retab)),
            field('What did you change, check or reject?', area(u, 'changed', 400, 'I rewrote it my way and tested it with an empty list.', retab)),
            field('How much of the final work is AI’s?', sel),
            field('Prompt or chat excerpt (optional)', area(u, 'excerpt', 1500, 'Paste the important part of the chat.')),
            h('button', { type: 'button', class: 'btn soft small', onclick: () => { db.ai.uses.splice(i, 1); save(); drawAI(); retab(); } }, 'Remove this use')));
        });
        if (db.ai.uses.length < 12) aBox.append(h('button', { type: 'button', class: 'btn soft small', onclick: () => { db.ai.uses.push({ tool: '', work: '', asked: '', used: '', changed: '', share: '', excerpt: '' }); save(); drawAI(); retab(); } }, '+ Add ' + (db.ai.uses.length ? 'another' : 'a') + ' use of AI'));
      }
    };
    drawAI();

    const hBox = h('div', { class: 'panel ed-sec' });
    const drawHelp = () => {
      hBox.innerHTML = '';
      hBox.append(h('h3', {}, '🧑‍🤝‍🧑 Other help'), h('p', { class: 'pfe-hint' }, 'A friend who explained recursion, a teacher’s feedback, a video, a book, a website. Leave this empty if there was none.'));
      db.help.forEach((x, i) => hBox.append(h('div', { class: 'ed-linkrow' }, input(x, 'who', 100, 'Who or what'), input(x, 'what', 300, 'What it helped with'), xBtn('Remove this help', () => { db.help.splice(i, 1); save(); drawHelp(); }))));
      if (db.help.length < 8) hBox.append(h('button', { type: 'button', class: 'btn soft small', onclick: () => { db.help.push({ who: '', what: '' }); save(); drawHelp(); } }, '+ Add help I had'));
    };
    drawHelp();

    const pBox = h('div', { class: 'panel ed-sec ed-pledge' }, h('h3', {}, '✍️ My pledge'), h('p', { class: 'pfe-hint' }, 'Read each line and tick it yourself. A pack can only be signed when every line is ticked.'));
    STATEMENTS.forEach((s, i) => { const cb = h('input', { type: 'checkbox' }); cb.checked = db.pledge.ticks[i]; cb.onchange = () => { db.pledge.ticks[i] = cb.checked; save(); retab(); }; pBox.append(h('label', { class: 'pfe-check' }, cb, h('span', {}, s))); });
    pBox.append(field('Sign by typing your full name', input(db.pledge, 'name', 80, db.id.name || 'Your full name', 'text', retab), 'It must match the name in About you. The date and time are added when you build your pack.'));
    body.append(aBox, hBox, pBox);
  }

  /* step 5: preview and pack */
  let lastPack = null;
  function stepPack() {
    body.append(h('h2', {}, 'Preview and pack'));
    const todo = [];
    if (!db.claims.length) todo.push(['Choose what to claim', 0]);
    else if (!hasEvidence()) todo.push(['There is no evidence for this claim yet. Finish an activity or two first', 1]);
    const idP = idProblems(), plP = pledgeProblems();
    if (idP.length) todo.push(['About you still needs ' + idP.join(', '), 2]);
    if (plP.length) todo.push(['Integrity: ' + plP.join(', '), 3]);
    const ready = !todo.length;
    const status = h('div', { class: 'ed-note' + (ready ? ' good' : '') });
    if (ready) status.innerHTML = '<b>Everything is in place.</b> Read the preview below. It is exactly what a reviewer will see, apart from your contact details, which travel in a separate file.';
    else { status.append(h('b', {}, 'To sign a pack for submission, a few things are still needed:')); const ul = h('ul'); todo.forEach(t => ul.append(h('li', {}, t[0] + '. ', h('button', { type: 'button', class: 'ed-jump', onclick: () => go(t[1]) }, 'Go to ' + STEPS[t[1]][1])))); status.append(ul, h('p', { class: 'pfe-hint' }, 'You can still download a personal record at any time. It is a handy backup of your work.')); }
    body.append(status);

    const frame = h('iframe', { class: 'ed-frame', title: 'Preview of your evidence report', sandbox: 'allow-same-origin' });
    const urls = [];
    const preview = () => {
      urls.splice(0).forEach(u => URL.revokeObjectURL(u));
      const ev = EP.collect(db);
      frame.srcdoc = EP.reportHTML(ev, db, media, { id: 'preview', at: Date.now(), tz: '', signed: ready, previous: db.packs.map(p => p.id), pledgeV: PLEDGE_V, statements: STATEMENTS, site: SITE_V }, m => { const u = URL.createObjectURL(m.blob); urls.push(u); return u; });
    };
    body.append(h('h3', {}, '👀 What a reviewer will see'), frame);
    if (db.claims.length) preview(); else frame.srcdoc = '<p style="font-family:system-ui;padding:20px;color:#625e80">Choose what to claim and your report will appear here.</p>';

    const canSend = SUBMIT.mode === 'script' && /^https:\/\//.test(SUBMIT.url);
    const b64 = blob => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(',')[1] || ''); r.onerror = () => rej(r.error); r.readAsDataURL(blob); });
    /* Ask Cloudflare for a one-time token that says a person pressed Send. It never blocks a learner: if the check cannot load or
       takes too long (a school network may block it), the pack is sent without a token and a reviewer confirms the address by hand. */
    const botToken = (holder, onAsk) => new Promise(done => {
      if (!BOTCHECK.sitekey) return done('');
      let finished = false, wid;
      const end = t => { if (finished) return; finished = true; clearTimeout(timer); try { if (wid !== undefined) window.turnstile.remove(wid); } catch (e) {} done(typeof t === 'string' ? t.slice(0, 2048) : ''); };
      let timer = setTimeout(() => end(''), 25000);
      const run = () => {
        try {
          holder.innerHTML = '';
          const box = h('div'); holder.append(box);
          wid = window.turnstile.render(box, { sitekey: BOTCHECK.sitekey, action: 'send-pack', appearance: 'interaction-only', callback: end, 'before-interactive-callback': () => { clearTimeout(timer); timer = setTimeout(() => end(''), 120000); if (onAsk) onAsk(); }, 'error-callback': () => end(''), 'timeout-callback': () => end(''), 'unsupported-callback': () => end('') });
        } catch (e) { console.error(e); end(''); }
      };
      if (window.turnstile) return run();
      const sc = document.createElement('script');
      sc.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'; sc.async = true;
      sc.onload = () => (window.turnstile ? run() : end('')); sc.onerror = () => end('');
      document.head.append(sc);
    });
    /* Upload one pack. The answer is always { ok, ... }: a receipt, or a sentence the learner can act on. */
    const sendPack = async (blob, sha, token) => {
      if (blob.size > MAX_SEND) return { ok: false, error: 'This pack is ' + size(blob.size) + ', and the most that can be sent is ' + size(MAX_SEND) + '. Swap a long recording for a link, build the pack again and send that one.' };
      const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 300000);
      try {
        const res = await fetch(SUBMIT.url + '?kind=ibcs-evidence-pack&sha256=' + encodeURIComponent(sha) + (token ? '&ts=' + encodeURIComponent(token) : ''), { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: await b64(blob), redirect: 'follow', signal: ctl.signal });
        const j = await res.json();
        if (j && j.ok === true && typeof j.receipt === 'string') return { ok: true, receipt: S(j.receipt, 20), receivedText: S(j.receivedText, 60), replyBy: S(j.replyBy, 30), packId: S(j.packId, 40), duplicate: j.duplicate === true, confirm: ['sent', 'already', 'hand', 'done'].indexOf(j.confirm) >= 0 ? j.confirm : '' };
        return { ok: false, error: S(j && j.error, 300) || 'The desk could not take the pack just now. Please try again in a few minutes.' };
      } catch (e) {
        console.error(e);
        return { ok: false, error: (navigator.onLine === false ? 'You seem to be offline. ' : 'The pack did not get through. ') + 'Check your connection and press Send again. Your pack is safe on this device, and sending the same pack twice never makes two submissions.' };
      } finally { clearTimeout(timer); }
    };
    const keepReceipt = (sha, bytes, r) => {
      let e = db.packs.find(x => x.sha === sha);
      if (!e) { e = { id: r.packId || 'Sent pack', at: 0, sha, bytes, signed: true, claims: [] }; db.packs.push(e); }
      e.receipt = r.receipt; e.receivedText = r.receivedText; e.replyBy = r.replyBy; e.confirm = r.confirm || ''; saveNow();
      Q.track('endorse-sent');
      return e;
    };
    const waitsForEmail = e => e && (e.confirm === 'sent' || e.confirm === 'already');
    const receiptBox = e => {
      const to = db.id.email || 'your email address', keep = ' Keep the receipt number: it is how you ask about this submission.';
      const next = e.confirm === 'sent' ? h('p', { class: 'ed-next' }, h('b', {}, 'One more step: check your email. '), 'We sent a message to ' + to + '. Open it and press “Yes, this was me”. A reviewer starts when you confirm, and replies within ' + REVIEW_DAYS + ' days of that.')
        : e.confirm === 'already' ? h('p', { class: 'ed-next' }, h('b', {}, 'One more step: confirm with the email you already have. '), 'No new email was sent this time, because the desk sends one confirmation email to an address each day. Open the one we sent to ' + to + ' earlier today and press its link again: the page lists this pack too, even if you have already confirmed another. A reviewer starts when you confirm, and replies within ' + REVIEW_DAYS + ' days of that.')
        : e.confirm === 'hand' ? h('p', {}, 'A reviewer will first write to ' + to + ' to check that the address is yours. Then humans at ComputingSG will read your pack and reply' + (e.replyBy ? ' by ' + e.replyBy : ' within ' + REVIEW_DAYS + ' days') + '.')
        : h('p', {}, 'Humans at ComputingSG will read your pack and reply to ' + to + (e.replyBy ? ' by ' + e.replyBy : ' within ' + REVIEW_DAYS + ' days') + '.');
      return h('div', { class: 'ed-receipt' },
        h('b', {}, '📮 Received by ComputingSG'),
        h('p', {}, 'Receipt number ', h('strong', { class: 'ed-rno' }, e.receipt), e.receivedText ? ' · received ' + e.receivedText : ''),
        next,
        h('p', { class: 'ed-small' }, 'What comes next: the reviewer’s reply will carry two short explain-back questions about your own work. Answer each out loud in about two minutes, as if teaching Bit, or in writing if you prefer.'),
        waitsForEmail(e) ? h('p', { class: 'ed-small' }, (e.confirm === 'already' ? 'Cannot find that earlier email? Look in your spam folder. From tomorrow' : 'No email after a few minutes? Look in your spam folder. From tomorrow') + ' you can ask for a fresh one: choose this pack under “Send a pack you built earlier” and send it again. An unconfirmed pack is deleted after 14 days.' + keep) : h('p', { class: 'ed-small' }, keep.trim()));
    };
    const sendRow = (getBlob, sha, after) => {
      const msg = h('p', { class: 'ed-sendmsg', role: 'status' });
      const btn = h('button', { type: 'button', class: 'btn' }, '📮 Send to ComputingSG');
      const check = h('div', { class: 'ed-botcheck' });
      btn.onclick = async () => {
        btn.disabled = true; msg.textContent = ''; msg.classList.remove('bad');
        if (BOTCHECK.sitekey) btn.textContent = 'Checking that a person is sending…';
        const token = await botToken(check, () => { btn.textContent = 'One quick check: please answer it below'; }); check.innerHTML = '';
        btn.textContent = 'Sending… keep this page open';
        const blob = getBlob(), r = await sendPack(blob, sha, token);
        if (r.ok) { keepReceipt(sha, blob.size, r); Q.confetti && Q.confetti(); after(r); return; }
        btn.disabled = false; btn.textContent = '📮 Send to ComputingSG'; msg.textContent = r.error; msg.classList.add('bad');
      };
      return h('div', {}, h('div', { class: 'ed-row' }, btn), check, msg);
    };

    const out = h('div', { 'aria-live': 'polite' });
    const make = async (signed, btn) => {
      const old = btn.textContent; btn.disabled = true; btn.textContent = 'Packing…';
      try {
        const p = await EP.build(db, media, { signed, pledgeV: PLEDGE_V, statements: STATEMENTS, site: SITE_V });
        db.packs.push({ id: p.id, at: p.at, sha: p.sha256, bytes: p.bytes, signed, claims: p.claims }); saveNow();
        lastPack = p; download(p); drawOut(); drawHistory(); retab();
      } catch (e) { console.error(e); toast('The pack could not be built. Try removing the largest file and packing again.'); }
      btn.disabled = false; btn.textContent = old;
    };
    const download = p => { const a = h('a', { href: URL.createObjectURL(p.blob), download: 'ibcs-evidence-' + p.id + '.zip' }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); };
    const signBtn = h('button', { type: 'button', class: 'btn', disabled: !ready }, '📦 Build my signed pack');
    signBtn.onclick = () => make(true, signBtn);
    const recBtn = h('button', { type: 'button', class: 'btn soft', disabled: !db.claims.length }, '💾 Download a personal record');
    recBtn.onclick = () => make(false, recBtn);
    body.append(h('div', { class: 'ed-row', style: 'margin-top:14px' }, signBtn, recBtn), out);

    const drawOut = () => {
      out.innerHTML = '';
      if (!lastPack) return;
      const p = lastPack;
      const card = h('div', { class: 'ed-note good' },
        h('b', {}, (p.signed ? '🎉 Your signed pack is ready: ' : '💾 Personal record saved: ') + p.id),
        h('p', { html: 'Built ' + esc(EP.when(p.at)) + ' · ' + p.files.length + ' files · ' + size(p.bytes) + '<br><small>Fingerprint (SHA-256): <code class="ed-sha">' + esc(p.sha256) + '</code></small>' }),
        h('p', { class: 'pfe-hint' }, 'The fingerprint is like a wax seal: if a single letter in the file changes, the fingerprint changes too. Keep the file safe.'),
        h('button', { type: 'button', class: 'btn soft small', onclick: () => download(p) }, '⬇️ Download it again'));
      if (p.signed) {
        const sent = db.packs.find(x => x.sha === p.sha256 && x.receipt);
        if (canSend && sent) card.append(receiptBox(sent));
        else if (canSend) card.append(
          h('p', { html: '<b>Last step: send it.</b> Sending uploads this pack, with your name, email, age and school, to ComputingSG’s private storage, where only its reviewers can open it.' }),
          sendRow(() => p.blob, p.sha256, () => { drawOut(); drawHistory(); }));
        else if (SUBMIT.mode === 'form' && SUBMIT.url) card.append(h('p', { html: '<b>Last step:</b> upload this file to ComputingSG.' }), h('a', { class: 'btn', href: SUBMIT.url, target: '_blank', rel: 'noopener' }, 'Open the submission form ↗'));
        else if (SUBMIT.mode === 'email' && SUBMIT.email) card.append(h('p', { html: '<b>Last step:</b> email this file to <a href="mailto:' + esc(SUBMIT.email) + '?subject=' + encodeURIComponent('Evidence pack ' + p.id) + '">' + esc(SUBMIT.email) + '</a>.' }));
        else card.append(h('p', { html: '<b>Sending opens soon.</b> ComputingSG is setting up how packs are received. Keep this file: it is already stamped with today’s date and your pledge, and you will be able to send it as it is.' }));
        card.append(h('p', { class: 'pfe-hint', html: 'Humans at ComputingSG review every pack, and they aim to reply within ' + REVIEW_DAYS + ' days of receiving it. Questions? Write to <a href="mailto:' + CONTACT + '">' + CONTACT + '</a>.' }));
      }
      out.append(card);
    };
    drawOut();

    const hist = h('div');
    const drawHistory = () => {
      hist.innerHTML = '';
      if (!db.packs.length) return;
      hist.append(h('h3', {}, '🗂️ Packs built in this browser'), h('p', { class: 'pfe-hint' }, 'You can build a new pack whenever you have grown. Each one lists the packs before it, so the series tells the story of your progress.'));
      const t = h('table', { class: 'ed-table' }, h('thead', {}, h('tr', {}, h('th', {}, 'Pack'), h('th', {}, 'Built'), h('th', {}, 'Kind'), h('th', {}, 'Claims'), h('th', {}, 'Fingerprint'), h('th', {}, 'Sent'))));
      const tb = h('tbody');
      db.packs.slice().reverse().forEach(p => tb.append(h('tr', {}, h('td', {}, p.id), h('td', {}, p.at ? EP.when(p.at) : 'On another device'), h('td', {}, p.signed ? 'Signed' : 'Personal record'), h('td', {}, p.claims.join(', ')), h('td', {}, h('code', { title: p.sha }, p.sha.slice(0, 12) + '…')), h('td', {}, p.receipt ? '📮 ' + p.receipt + (p.receivedText ? ', ' + p.receivedText.replace(/ \(.*$/, '') : '') : p.signed ? 'Not sent' : '–'))));
      t.append(tb); hist.append(h('div', { class: 'ed-scroll' }, t));
    };
    /* A signed pack that was downloaded earlier can be sent from its file. */
    const later = h('div');
    if (canSend) {
      const res = h('div', { 'aria-live': 'polite' });
      const file = h('input', { type: 'file', accept: '.zip,application/zip', hidden: true });
      const pick = h('button', { type: 'button', class: 'btn soft small', onclick: () => file.click() }, '📂 Choose a pack file…');
      file.onchange = async () => {
        const f = file.files[0]; file.value = ''; res.innerHTML = '';
        if (!f) return;
        const say = t => res.append(h('p', { class: 'ed-sendmsg bad' }, t));
        if (!/\.zip$/i.test(f.name) || f.size < 200) { say('That does not look like an evidence pack. Choose the file named ibcs-evidence-….zip that you downloaded.'); return; }
        if (f.size > MAX_SEND) { say('That pack is ' + size(f.size) + ', and the most that can be sent is ' + size(MAX_SEND) + '.'); return; }
        const sha = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', await f.arrayBuffer())), b => b.toString(16).padStart(2, '0')).join('');
        const known = db.packs.find(x => x.sha === sha);
        if (known && !known.signed) { say('That file is a personal record. Only a signed pack can be sent.'); return; }
        if (known && known.receipt && !waitsForEmail(known)) { res.append(receiptBox(known)); return; }
        if (known && known.receipt) res.append(receiptBox(known));
        res.append(h('p', {}, 'Ready to send ', h('b', {}, f.name), ' (' + size(f.size) + '). It goes to ComputingSG’s private storage with the name, email, age and school inside it.'),
          sendRow(() => f, sha, () => { res.innerHTML = ''; res.append(receiptBox(db.packs.find(x => x.sha === sha))); drawOut(); drawHistory(); }));
      };
      later.append(h('h3', {}, '📮 Send a pack you built earlier'), h('p', { class: 'pfe-hint' }, 'Built a signed pack on another day or another device? Choose the downloaded file and send it as it is.'), h('div', { class: 'ed-row' }, pick, file), res);
    }
    drawHistory();
    body.append(hist, later, h('div', { class: 'ed-row', style: 'margin-top:26px' }, h('button', { type: 'button', class: 'btn soft small', onclick: async () => {
      if (!confirm('Clear the desk? This removes your draft details, pledge, uploaded files and the list of packs from this browser. Your learning progress and downloaded packs are not touched.')) return;
      await store.clear(); media = []; db = clean({}); saveNow(); try { sessionStorage.removeItem(ME); } catch (e) {} lastPack = null; draw();
    } }, '🧹 Clear my desk')));
  }

  window.Endorse = {
    async init() { root = $('#app'); media = await store.all(); draw(); window.addEventListener('pagehide', saveNow); },
    _clean: clean, get db() { return db; }
  };
  /* started from here, not from a script written into the page, so the page's security policy can forbid inline scripts */
  if (document.currentScript && document.currentScript.hasAttribute('data-init')) document.addEventListener('DOMContentLoaded', () => window.Endorse.init());
})();
