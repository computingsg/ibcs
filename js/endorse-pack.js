/* Evidence pack builder for the Endorsement Desk.
   Gathers what the learner already sees in My journey, plus what they add at the desk, into one zip:
   a readable report (index.html), machine-readable records, code files, media, a declaration and a manifest
   that lists a SHA-256 fingerprint for every file. Everything here runs in the browser; nothing is sent anywhere. */
(function () {
  'use strict';
  const { Store, Progress, esc } = window.Q;
  const PACK_V = 1;
  const enc = new TextEncoder();
  const LP = window.LEARNER_PROFILE || {};

  /* ---------- small helpers ---------- */
  const pad = n => String(n).padStart(2, '0');
  const iso = t => (t ? new Date(t).toISOString() : null);
  const day = t => { const d = new Date(t); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  const when = t => { if (!t) return ''; const d = new Date(t); return day(t) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()); };
  const tzName = () => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { return ''; } };
  const safeName = s => String(s || 'file').normalize('NFKD').replace(/[^A-Za-z0-9._-]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 60) || 'file';
  const httpsUrl = u => { try { const x = new URL(String(u).trim()); return x.protocol === 'https:' ? x.href : ''; } catch (e) { return ''; } };
  const sha = async bytes => [...new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))].map(b => b.toString(16).padStart(2, '0')).join('');

  const caseTitles = (() => {
    const m = {};
    (window.MODULES || []).forEach(mod => mod.quests.forEach(q => q.cases.forEach(c => { m[c[0]] = c[1]; })));
    return m;
  })();
  const caseOf = id => String(id).split('/')[0];

  /* ---------- how strong each finished activity is as evidence ---------- */
  const KINDS = { checked: 'marked by the site', shown: 'reviewed after seeing the answer', output: 'passed on printed output alone', explored: 'explored', self: 'in the learner’s own words' };
  const CHECKED = new Set((window.HOW || {}).checked || []), OWN = new Set((window.HOW || {}).self || []);
  const LABS = new Set((window.HOW || {}).labs || []);
  function howDone(id) {
    if (id.startsWith('X1.')) return /^X1\.(sabotage|bit)\//.test(id) ? 'checked' : id.startsWith('X1.portfolio') ? 'self' : 'explored';
    if (LABS.has(id)) { const s = Store.db.state[id] || {}; return s.checked ? 'checked' : s.passed ? 'output' : 'explored'; }
    return CHECKED.has(id) ? (Store.assisted(id) ? 'shown' : 'checked') : OWN.has(id) ? 'self' : 'explored';
  }
  const kindLine = by => Object.keys(KINDS).filter(k => by[k]).map(k => by[k] + ' ' + KINDS[k]).join(', ');

  /* ---------- what can be claimed ---------- */
  const WS_TOTAL = 9;
  function claimList() {
    const hl = Store.db.path !== 'SL';
    const out = (window.MODULES || []).map(mod => {
      const cases = Progress.moduleCases(mod, hl), s = Progress.sum(cases);
      return { key: mod.id, kind: 'land', icon: mod.emoji || '📘', title: mod.id + ' ' + mod.title, sub: mod.land || '', total: s.total, done: s.done, parked: s.parked };
    });
    const wsDone = Object.keys(Store.db.done).filter(k => k.startsWith('X1.') && !k.startsWith('X1.portfolio')).length;
    out.push({ key: 'X1', kind: 'workshop', icon: '🛠️', title: 'The Maker’s Workshop', sub: 'Testing and precise instructions', total: WS_TOTAL, done: Math.min(wsDone, WS_TOTAL), unit: 'missions done' });
    const pf = portfolio();
    const shipped = pf ? pf.projects.filter(p => p.status === 'shipped').length : 0;
    out.push({ key: 'impact', kind: 'impact', icon: '🌍', title: 'Impact project', sub: 'Something you built for a real person', total: Math.max(1, pf ? pf.projects.length : 0), done: shipped, unit: 'projects shipped' });
    return out;
  }
  function portfolio() {
    try {
      const raw = localStorage.getItem('ibcs.portfolio.v1');
      if (!raw || !window.Portfolio) return null;
      const d = window.Portfolio._clean(JSON.parse(raw));
      return d.projects.length ? d : null;
    } catch (e) { return null; }
  }

  /* ---------- how the work was done: a summary of the process trail ---------- */
  function trailSummary(done, labs) {
    const tracked = done.filter(d => d.o), secs = tracked.map(d => d.s).filter(x => x != null).sort((a, b) => a - b);
    const times = done.map(d => d.at).sort((a, b) => a - b);
    let burst = 0;
    for (let i = 0, j = 0; i < times.length; i++) { while (times[i] - times[j] > 180000) j++; burst = Math.max(burst, i - j + 1); }
    return {
      activities: done.length, tracked: tracked.length,
      medianSeconds: secs.length ? secs[Math.floor((secs.length - 1) / 2)] : null,
      withWrongTries: tracked.filter(d => d.w > 0).length, wrongTries: tracked.reduce((n, d) => n + d.w, 0),
      answersShown: done.filter(d => d.shown).length,
      resets: done.reduce((n, d) => n + d.r, 0), automated: done.filter(d => d.a).length,
      mostInThreeMinutes: burst,
      labsWithSizes: labs.filter(l => l.sizes.length).length, pastes: labs.reduce((n, l) => n + l.pastes.length, 0)
    };
  }
  /* the code kept for each language, each with its own time and run. `run` is null for code saved before 1 January 2027, when that was not noted. */
  function versionsOf(v) {
    const num = x => (typeof x === 'number' && isFinite(x) && x > 0 ? Math.round(x) : null), pass = v.passCode || {};
    return ['py', 'java'].filter(k => typeof Object.assign({}, v.code, pass)[k] === 'string').map(k => {
      const same = v.passLang === k && v.runs === v.passRun;   /* nothing has run since the first pass, so it must be that one */
      if (typeof pass[k] === 'string' || (v.passed && !v.passCode && same)) {
        const m = (v.passAt || {})[k] || (same ? { at: v.passed, run: v.passRun, other: !!v.checked } : {});
        return { lang: k, passed: true, at: num(m.at), run: num(m.run), other: m.other === true };
      }
      const m = (v.codeAt || {})[k] || {};
      /* passed long ago and run again since, before passing code was kept apart: nobody can tell whether this is the code that passed */
      return { lang: k, passed: false, unsure: !!v.passed && v.passLang === k, at: num(m.at), run: num(m.run), other: false };
    });
  }
  const versionLine = x => (x.lang === 'java' ? 'Java' : 'Python') + ': ' + (x.passed ? 'the latest version that completed the mission' : x.unsure ? 'the last run, which may differ from the code that completed the mission' : 'the last run, mission not completed in this language') + (x.run ? ', run ' + x.run + (x.at ? ', ' + when(x.at) : '') : ', run not noted') + (x.passed && x.other ? ', also worked with other data' : '');
  const span = s => (s == null ? '' : s < 90 ? s + ' s' : s < 5400 ? Math.round(s / 60) + ' min' : Math.round(s / 360) / 10 + ' h');

  /* ---------- gather the evidence for the chosen claims ---------- */
  function collect(st) {
    const db = Store.db, claims = st.claims || [], skip = st.skip || {};
    const lands = claims.filter(c => /^[AB]\d$/.test(c));
    const inScope = id => lands.some(l => String(id).startsWith(l + '.')) || (claims.includes('X1') && String(id).startsWith('X1.'));
    const tr = (db.trail && typeof db.trail === 'object') ? db.trail : {};
    const num = v => (typeof v === 'number' && isFinite(v) && v >= 0 ? Math.round(v) : null);
    const done = Object.keys(db.done).filter(inScope).map(id => { const t = tr[id] || {}; return { id, at: db.done[id], o: num(t.o), s: num(t.s), w: num(t.w) || 0, r: num(t.r) || 0, a: t.a === 1, shown: !!t.p || Store.assisted(id), fresh: !!t.i, how: howDone(id) }; }).sort((a, b) => a.at - b.at);
    const parked = Object.keys(db.parked || {}).filter(id => inScope(id) && Store.isParked(id)).map(id => ({ id, at: db.parked[id] })).sort((a, b) => a.at - b.at);
    const byKind = {}; done.forEach(d => { byKind[d.how] = (byKind[d.how] || 0) + 1; });
    const labs = [], workshop = { missions: [], terrain: null, sabotage: {}, bit: {} };
    Object.keys(db.state).forEach(id => {
      const v = db.state[id];
      if (!v || typeof v !== 'object') return;
      if (v.code && v.runs && lands.some(l => id.startsWith(l + '.'))) {
        labs.push({ id, title: v.title || caseTitles[caseOf(id)] || id, code: Object.assign({}, v.code, v.passCode), runs: v.runs || 0, errs: v.errs || 0, checks: num(v.checks), misses: num(v.misses) || 0, versions: versionsOf(v), first: v.first || null, last: v.last || null, passed: v.passed || null, passLang: v.passLang || null, passRun: v.passRun || null, checked: v.checked || null, parked: Store.isParked(id),
          sizes: Array.isArray(v.sizes) ? v.sizes.map(num).filter(x => x != null).slice(-40) : [], base: (v.base && typeof v.base === 'object') ? { py: num(v.base.py), java: num(v.base.java) } : {},
          pastes: Array.isArray(v.pastes) ? v.pastes.filter(x => x && num(x.n)).map(x => ({ n: num(x.n), r: num(x.r) || 1 })).slice(-20) : [] });
      }
    });
    /* SQL that solved a case, or the last SQL that showed rows in a sandbox with no right answer. Never a draft, and not the starting SQL run as it was given. */
    const sql = Object.keys(db.state).filter(id => /^A3\./.test(id) && inScope(id) && Store.isDone(id)).map(id => [id, db.state[id]]).filter(([, v]) => v && typeof v === 'object' && typeof v.pass === 'string' && v.pass.trim() && !v.given)
      .map(([id, v]) => ({ id, title: typeof v.title === 'string' && v.title ? v.title : caseTitles[caseOf(id)] || id, sql: v.pass, at: num(v.passAt), marked: CHECKED.has(id) })).sort((a, b) => a.id.localeCompare(b.id));
    labs.sort((a, b) => a.id.localeCompare(b.id));
    if (claims.includes('X1')) {
      workshop.missions = done.filter(d => d.id.startsWith('X1.') && !d.id.startsWith('X1.portfolio'));
      const t = db.state['X1.terrain']; if (t && t.o) workshop.terrain = t.o;
      ['r1', 'r2', 'r3'].forEach(r => { const s = db.state['X1.sabotage/' + r]; if (s && Array.isArray(s.tests) && s.tests.length) workshop.sabotage[r] = s.tests.slice(0, 6); });
      ['l1', 'l2', 'l3'].forEach(l => { const s = db.state['X1.bit/' + l]; if (s && Array.isArray(s.prog) && s.prog.length) workshop.bit[l] = s.prog.slice(0, 12); });
    }
    const reflections = Object.keys(db.journal).filter(inScope).map(id => { const j = db.journal[id]; return { id, title: j.title || caseTitles[caseOf(id)] || id, lp: j.lp || '', text: j.text, at: j.ts || null }; }).sort((a, b) => (a.at || 0) - (b.at || 0));
    const wisdom = Object.keys(db.wisdom).filter(inScope).map(id => { const w = db.wisdom[id]; return { id, title: w.title || '', text: w.text, at: w.ts || null }; }).sort((a, b) => (a.at || 0) - (b.at || 0));
    const all = claimList();
    const summary = claims.map(k => all.find(c => c.key === k)).filter(Boolean).map(c => {
      const mine = c.kind === 'land' ? done.filter(d => d.id.startsWith(c.key + '.')) : c.kind === 'workshop' ? workshop.missions : [];
      return { key: c.key, kind: c.kind, title: c.title, done: c.done, total: c.total, parked: c.parked || 0, unit: c.unit || 'activities done', first: mine.length ? mine[0].at : null, last: mine.length ? mine[mine.length - 1].at : null };
    });
    const pf = claims.includes('impact') && !skip.portfolio ? portfolio() : null;
    const perDay = {};
    done.forEach(d => { const k = day(d.at); perDay[k] = (perDay[k] || 0) + 1; });
    return {
      trail: trailSummary(done, skip.code ? [] : labs),
      path: db.path === 'SL' ? 'SL' : 'HL', summary, done, parked, byKind,
      labs: skip.code ? [] : labs, sql: skip.code ? [] : sql, reflections: skip.reflections ? [] : reflections, wisdom: skip.wisdom ? [] : wisdom,
      workshop: skip.workshop ? { missions: workshop.missions, terrain: null, sabotage: {}, bit: {} } : workshop,
      portfolio: pf, perDay, activeDays: Object.keys(perDay).length,
      counts: { activities: done.length, labs: labs.length, sql: sql.length, reflections: reflections.length, wisdom: wisdom.length, workshop: workshop.missions.length, projects: (portfolio() || { projects: [] }).projects.length }
    };
  }

  /* ---------- a small zip writer (stored, no compression: photos and recordings are compressed already) ---------- */
  const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  const crc32 = u8 => { let c = 0xFFFFFFFF; for (let i = 0; i < u8.length; i++) c = CRC[(c ^ u8[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
  function zip(files, date) {
    const parts = [], central = []; let off = 0;
    const dt = ((date.getFullYear() - 1980) << 9) | ((date.getMonth() + 1) << 5) | date.getDate();
    const tm = (date.getHours() << 11) | (date.getMinutes() << 5) | (date.getSeconds() >> 1);
    for (const f of files) {
      const name = enc.encode(f.path), crc = crc32(f.bytes), n = f.bytes.length;
      const lh = new DataView(new ArrayBuffer(30));
      lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, 0x0800, true); lh.setUint16(8, 0, true);
      lh.setUint16(10, tm, true); lh.setUint16(12, dt, true); lh.setUint32(14, crc, true); lh.setUint32(18, n, true); lh.setUint32(22, n, true);
      lh.setUint16(26, name.length, true); lh.setUint16(28, 0, true);
      parts.push(new Uint8Array(lh.buffer), name, f.bytes);
      const ch = new DataView(new ArrayBuffer(46));
      ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint16(8, 0x0800, true); ch.setUint16(10, 0, true);
      ch.setUint16(12, tm, true); ch.setUint16(14, dt, true); ch.setUint32(16, crc, true); ch.setUint32(20, n, true); ch.setUint32(24, n, true);
      ch.setUint16(28, name.length, true); ch.setUint32(42, off, true);
      central.push(new Uint8Array(ch.buffer), name);
      off += 30 + name.length + n;
    }
    const csize = central.reduce((a, p) => a + p.length, 0);
    const end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true); end.setUint32(12, csize, true); end.setUint32(16, off, true);
    return new Blob([...parts, ...central, new Uint8Array(end.buffer)], { type: 'application/zip' });
  }

  /* ---------- the readable report ---------- */
  const REPORT_CSS = `
*{box-sizing:border-box}body{font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#24213a;background:#fffdf8;line-height:1.55;margin:0;padding:24px 18px 60px}
main{max-width:860px;margin:0 auto}h1{font-size:1.7rem;margin:0 0 4px}h2{font-size:1.2rem;margin:34px 0 8px;padding-top:14px;border-top:2px solid #ece6d8}h3{font-size:1rem;margin:18px 0 4px}
p{margin:6px 0}small,.q{color:#625e80}table{border-collapse:collapse;width:100%;margin:8px 0;font-size:.92rem}th,td{border:1px solid #e3dccb;padding:6px 8px;text-align:left;vertical-align:top;overflow-wrap:anywhere}
th{background:#f6f1e4}pre{background:#221f33;color:#f4f1ff;padding:12px;border-radius:10px;overflow:auto;font-size:.82rem;line-height:1.45;white-space:pre-wrap;overflow-wrap:anywhere}
.card{border:1px solid #e3dccb;border-radius:12px;padding:12px 14px;margin:10px 0;background:#fff;break-inside:avoid}.meta{font-size:.84rem;color:#625e80}
.banner{border-radius:12px;padding:12px 14px;margin:12px 0;font-weight:700}.ok{background:#ecfdf3;border:1px solid #9bd8b1}.warn{background:#fff7e0;border:1px solid #f0cf73}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px}.tile{border:1px solid #e3dccb;border-radius:12px;padding:10px;background:#fff}.tile b{display:block;font-size:1.3rem}
figure{margin:12px 0}figure img,figure video{max-width:100%;border-radius:10px;border:1px solid #e3dccb}audio{width:100%}figcaption{font-size:.88rem;color:#625e80}
.bar{height:8px;border-radius:8px;background:#ece6d8;overflow:hidden;margin-top:4px}.bar i{display:block;height:100%;background:#7c5cff}
ul{margin:6px 0;padding-left:20px}blockquote{margin:8px 0;padding:8px 12px;border-left:4px solid #7c5cff;background:#f5f2ff;border-radius:0 10px 10px 0}
@media print{body{background:#fff;padding:0}pre{white-space:pre-wrap}}`;

  const SHARE = { none: 'None of it', ideas: 'Ideas only', some: 'Some parts', most: 'Most of it' };
  const BIT = { fwd: 'Move forward', left: 'Turn left', right: 'Turn right', grab: 'Pick up', drop: 'Put down', open: 'Open the door' };
  const ROUND = { r1: 'Round 1: the grade machine', r2: 'Round 2: the biggest number', r3: 'Round 3: the leap year judge' };
  const LEVEL = { l1: 'Level 1: fetch the atlas', l2: 'Level 2: the closed door', l3: 'Level 3: one plan, three rooms' };
  const row = cells => '<tr>' + cells.map(c => '<td>' + c + '</td>').join('') + '</tr>';
  const table = (heads, rows) => rows.length ? '<table><thead><tr>' + heads.map(x => '<th>' + esc(x) + '</th>').join('') + '</tr></thead><tbody>' + rows.join('') + '</tbody></table>' : '';
  const para = t => esc(t).replace(/\n/g, '<br>');

  function reportHTML(ev, st, media, meta, urlOf) {
    const o = [];
    const claimsTxt = ev.summary.map(s => s.title).join(', ') || 'nothing yet';
    o.push(`<h1>Evidence pack</h1><p class="q">Mira’s Code Quest · IB Computer Science (first assessment 2027) · ${esc(ev.path)} path</p>`);
    o.push(meta.signed
      ? `<div class="banner ok">Signed submission pack ${esc(meta.id)} · built ${esc(when(meta.at))} (${esc(meta.tz || 'local time')}). The learner’s name and contact details are in identity.json; the signed pledge is in declaration.json.</div>`
      : `<div class="banner warn">Personal record ${esc(meta.id)} · built ${esc(when(meta.at))}. This pack is not signed, so it is a backup and not a submission.</div>`);
    if (meta.previous && meta.previous.length) o.push(`<p class="meta">Earlier packs from this browser: ${meta.previous.map(esc).join(', ')}</p>`);

    o.push('<h2>At a glance</h2>');
    o.push(`<p><b>Claiming:</b> ${esc(claimsTxt)}</p>`);
    o.push('<div class="grid">' + [[ev.counts.activities, 'activities completed'], [ev.activeDays, 'days active'], [ev.labs.length, 'code labs with saved code'], [ev.sql.length, 'SQL answers'], [ev.reflections.length, 'reflections'], [ev.wisdom.length, 'wisdom gems'], [media.length, 'photos, recordings and files']].map(t => `<div class="tile"><b>${t[0]}</b>${esc(t[1])}</div>`).join('') + '</div>');
    o.push(table(['Claim', 'Progress', 'First activity', 'Latest activity'], ev.summary.map(s => row([esc(s.title), `${s.done} of ${s.total} ${esc(s.unit)}${s.parked ? ', ' + s.parked + ' parked' : ''}<div class="bar"><i style="width:${Math.round(100 * Math.min(1, s.total ? s.done / s.total : 0))}%"></i></div>`, esc(when(s.first)), esc(when(s.last))]))));

    if (ev.done.length) o.push(`<p class="meta"><b>How the activities were finished:</b> ${esc(kindLine(ev.byKind))}. Only work marked by the site shows that an answer was right.</p>`);
    if (ev.parked.length) o.push(`<p class="meta"><b>Parked for later, and not counted as done:</b> ${ev.parked.map(p => esc(p.id)).join(', ')}</p>`);

    if (st.strengths && st.strengths.length) {
      o.push('<h2>Strengths I want noticed</h2><p class="q">The learner picked these learner profile attributes and pointed to their own evidence.</p>');
      st.strengths.forEach(s => { const lp = LP[s.lp]; if (lp) o.push(`<div class="card"><b>${esc(lp.icon + ' ' + lp.name)}</b><p>${para(s.why)}</p></div>`); });
    }

    const days = Object.keys(ev.perDay).sort();
    if (days.length) {
      o.push('<h2>When the work happened</h2><p class="q">Times come from the learner’s device clock. Each row is one day.</p>');
      o.push(table(['Day', 'Activities completed'], days.slice(-150).map(d => row([esc(d), String(ev.perDay[d])]))));
    }

    if (ev.done.length) {
      const byCase = {};
      ev.done.forEach(d => { const c = caseOf(d.id); (byCase[c] = byCase[c] || []).push(d); });
      o.push('<h2>Activity record</h2>');
      o.push(table(['Case', 'Title', 'Activities done', 'Last completed'], Object.keys(byCase).sort().map(c => { const t = Progress.caseTotal(c); return row([esc(c), esc(caseTitles[c] || (c.startsWith('X1.') ? 'Maker’s Workshop' : '')), byCase[c].length + (t ? ' of ' + t : ''), esc(when(byCase[c][byCase[c].length - 1].at))]); })));
    }

    const T = ev.trail;
    if (T && T.activities) {
      o.push('<h2>How I worked</h2><p class="q">The site noted this in the learner’s browser while they worked: when the case of each activity was opened, tries that were not right yet, answers that were shown, how the code grew from run to run, and the size of anything pasted into a code editor. It is a set of hints, not proof. Messy is good: wrong tries and reruns are what learning looks like.</p>');
      if (!T.tracked) o.push('<p class="meta">These activities were finished before the site began noting how they were done, so only the finish times above are known.</p>');
      else {
        o.push('<div class="grid">' + [[T.tracked + ' of ' + T.activities, 'activities with notes on how they were done'], [span(T.medianSeconds) || '–', 'typical time from opening a case to finishing an activity in it, reading and breaks included'], [T.withWrongTries, 'activities that took more than one try'], [T.wrongTries, 'tries that were not right yet'], [T.answersShown, 'activities where the answer was shown first'], [T.mostInThreeMinutes, 'most activities finished within three minutes']].map(t => `<div class="tile"><b>${esc(String(t[0]))}</b>${esc(t[1])}</div>`).join('') + '</div>');
        if (T.resets) o.push(`<p class="meta">Activities were reset ${T.resets} time${T.resets === 1 ? '' : 's'} to try again from the start.</p>`);
      }
      if (T.automated) o.push(`<p class="meta">For ${T.automated} activit${T.automated === 1 ? 'y' : 'ies'} the browser reported that software, not a person, was controlling it.</p>`);
      const lt = ev.labs.filter(l => l.sizes.length || l.pastes.length);
      if (lt.length) o.push(table(['Code lab', 'Starting code', 'Code size at each run (characters)', 'Pasted into the editor'], lt.map(l => row([esc(l.id), esc([l.base.py != null ? 'Python ' + l.base.py : '', l.base.java != null ? 'Java ' + l.base.java : ''].filter(Boolean).join(', ')), esc(l.sizes.join(' → ')), esc(l.pastes.length ? l.pastes.map(x => x.n + ' characters before run ' + x.r).join('; ') : 'Nothing')]))));
    }

    if (ev.labs.length) {
      o.push('<h2>Code I wrote</h2><p class="q">The learner’s own code: the latest version that completed the mission, or the last run if it is not complete yet, each with its own run number, with the run history the site recorded. The same code is in record/code/ as files that can be run.</p>');
      ev.labs.forEach(l => {
        const langs = Object.keys(l.code).filter(k => typeof l.code[k] === 'string' && l.code[k].trim());
        o.push(`<div class="card"><h3>${esc(l.id)} · ${esc(l.title)}</h3><p class="meta">${l.runs} run${l.runs === 1 ? '' : 's'}, ${l.errs} with an error · first run ${esc(when(l.first))}${l.checks != null ? ' · ' + l.checks + ' check' + (l.checks === 1 ? '' : 's') + ' of the mission, ' + l.misses + ' not right yet' : ''}${l.passed ? ' · mission first completed ' + esc(when(l.passed)) + ' on run ' + (l.passRun || '?') + ' (' + (l.passLang === 'java' ? 'Java' : 'Python') + ')' + (l.checked ? ' · also worked when the site ran it with other data' : ' · output matched, not tried with other data') : l.parked ? ' · parked for later, mission not complete' : ' · mission not complete yet'}</p>` + langs.map(k => `<p class="meta"><b>${esc(versionLine(l.versions.find(x => x.lang === k) || { lang: k }))}</b></p><pre>${esc(l.code[k])}</pre>`).join('') + '</div>');
      });
    }

    if (ev.sql.length) {
      o.push('<h2>SQL I wrote</h2><p class="q">The latest SQL that solved each case. A sandbox with no right answer shows the last SQL that gave a result. Unfinished SQL is left out.</p>');
      ev.sql.forEach(s => o.push(`<div class="card"><h3>${esc(s.id)} · ${esc(s.title)}</h3><p class="meta">${s.marked ? 'Marked right by the site' : 'Explored, not marked'}${s.at ? ' · ' + esc(when(s.at)) : ''}</p><pre>${esc(s.sql)}</pre></div>`));
    }

    const ws = ev.workshop;
    if (ws.missions.length || ws.terrain || Object.keys(ws.sabotage).length || Object.keys(ws.bit).length) {
      o.push('<h2>Maker’s Workshop</h2>');
      if (ws.missions.length) o.push(table(['Mission', 'Completed'], ws.missions.map(m => row([esc(m.id), esc(when(m.at))]))));
      Object.keys(ws.sabotage).forEach(r => { o.push(`<h3>Tests written for ${esc(ROUND[r] || r)}</h3>` + table(['Input', 'Answer the learner expects'], ws.sabotage[r].map(t => row([esc(Array.isArray(t.in) ? t.in.join(', ') : String(t.in)), esc(String(t.ex))])))); });
      Object.keys(ws.bit).forEach(l => { o.push(`<h3>Instructions written for Literal Bit, ${esc(LEVEL[l] || l)}</h3><ol>` + ws.bit[l].map(c => `<li>${esc(BIT[c.cmd] || String(c.cmd))}${c.cmd === 'fwd' ? (c.n === 'wall' ? ' until something blocks you' : ' ' + esc(String(c.n)) + ' square' + (c.n === 1 ? '' : 's')) : ''}</li>`).join('') + '</ol>'); });
      if (ws.terrain) o.push(`<h3>Terrain lab settings</h3><p class="meta">Seed ${esc(String(ws.terrain.seed))} · zoom ${esc(String(ws.terrain.zoom))} · layers ${esc(String(ws.terrain.layers))} · sea level ${Math.round(100 * (Number(ws.terrain.sea) || 0))}%. These settings rebuild the same world on the site.</p>`);
    }

    if (ev.reflections.length) {
      o.push('<h2>Reflections</h2>');
      ev.reflections.forEach(r => { const lp = LP[r.lp]; o.push(`<div class="card"><p class="meta">${esc(r.id)} · ${esc(r.title)}${lp ? ' · ' + esc(lp.icon + ' ' + lp.name) : ''} · ${esc(when(r.at))}</p><p>${para(r.text)}</p></div>`); });
    }
    if (ev.wisdom.length) {
      o.push('<h2>Wisdom earned from mistakes</h2>');
      o.push(table(['When', 'Where', 'What I learned'], ev.wisdom.map(w => row([esc(when(w.at)), esc(w.id), para(w.text)]))));
    }

    if (ev.portfolio) {
      o.push('<h2>Impact projects</h2><p class="q">The full showcase page is in portfolio/index.html.</p>');
      ev.portfolio.projects.forEach(p => {
        const impact = (p.impact || []).filter(i => i.label && (i.before || i.after));
        o.push(`<div class="card"><h3>${esc(p.title || 'Untitled project')}</h3><p class="meta">${esc(p.status)}${p.forWho ? ' · for ' + esc(p.forWho) : ''}${p.people ? ' · ' + esc(String(p.people)) + ' people helped' : ''}</p>`
          + (p.problem ? `<p><b>The problem.</b> ${para(p.problem)}</p>` : '') + (p.built ? `<p><b>What I built.</b> ${para(p.built)}</p>` : '')
          + (impact.length ? table(['Measure', 'Before', 'After'], impact.map(i => row([esc(i.label), esc(i.before + (i.unit ? ' ' + i.unit : '')), esc(i.after + (i.unit ? ' ' + i.unit : ''))]))) : '')
          + ((p.signs || []).filter(s => s.t).length ? '<p><b>My honest check.</b></p><ul>' + p.signs.filter(s => s.t).map(s => `<li>${esc(s.t)} <span class="q">(${esc(s.met || 'not judged yet')})</span></li>`).join('') + '</ul>' : '')
          + (p.tests ? `<p><b>How I tested it.</b> ${para(p.tests)}</p>` : '') + (p.learned ? `<p><b>What I learned.</b> ${para(p.learned)}</p>` : '')
          + (p.quote && p.quote.ok && p.quote.text ? `<blockquote>“${para(p.quote.text)}”${p.quote.by ? '<br><small>' + esc(p.quote.by) + '</small>' : ''}</blockquote>` : '')
          + (httpsUrl(p.link) ? `<p class="meta">Link: ${esc(httpsUrl(p.link))}</p>` : '') + '</div>');
      });
    }

    if (media.length) {
      o.push('<h2>Photos, recordings and files</h2>');
      media.forEach((m, i) => {
        const src = esc(urlOf(m, i)), cap = `<figcaption><b>${esc(m.note || 'No caption')}</b> · ${esc(m.name)} · added ${esc(when(m.at))}</figcaption>`;
        if (/^image\//.test(m.type)) o.push(`<figure><img src="${src}" alt="${esc(m.note || m.name)}">${cap}</figure>`);
        else if (/^audio\//.test(m.type)) o.push(`<figure><audio controls src="${src}"></audio>${cap}</figure>`);
        else if (/^video\//.test(m.type)) o.push(`<figure><video controls src="${src}"></video>${cap}</figure>`);
        else o.push(`<figure><p>📎 <a href="${src}">${esc(m.name)}</a></p>${cap}</figure>`);
      });
    }

    const links = (st.links || []).filter(l => httpsUrl(l.url));
    if (links.length) o.push('<h2>Links</h2><ul>' + links.map(l => `<li>${esc(l.label || 'Link')}: <a href="${esc(httpsUrl(l.url))}" rel="noopener noreferrer">${esc(httpsUrl(l.url))}</a></li>`).join('') + '</ul>');

    const wit = (st.witness || []).filter(w => w.name && w.saw && w.ok);
    if (wit.length) {
      o.push('<h2>Witness notes</h2><p class="q">Each person agreed to be named. Their contact details are in identity.json.</p>');
      wit.forEach(w => o.push(`<div class="card"><p class="meta">${esc(w.name)}${w.role ? ' · ' + esc(w.role) : ''}</p><p>${para(w.saw)}</p></div>`));
    }

    o.push('<h2>Help I had, including AI</h2>');
    if (st.ai.used === 'no') o.push('<p><b>AI tools:</b> the learner declares that no AI tools were used for this submission.</p>');
    else if (st.ai.used === 'yes') {
      o.push('<p><b>AI tools:</b> the learner declares every use below.</p>');
      st.ai.uses.forEach((u, i) => o.push(`<div class="card"><p class="meta">AI use ${i + 1} · ${esc(u.tool)} · on ${esc(u.work)}</p>` + table(['', ''], [row(['What I asked it to do', para(u.asked)]), row(['What it produced that I used', para(u.used)]), row(['What I changed, checked or rejected', para(u.changed)]), row(['How much of the final work is AI’s', esc(SHARE[u.share] || 'Not stated')])].concat(u.excerpt ? [row(['Prompt or chat excerpt', para(u.excerpt)])] : [])) + '</div>'));
    } else o.push('<p class="q">No position on AI use has been declared yet.</p>');
    const help = (st.help || []).filter(x => x.who && x.what);
    if (help.length) o.push('<h3>Other help</h3>' + table(['Who or what', 'What it helped with'], help.map(x => row([esc(x.who), para(x.what)]))));
    else o.push('<p class="meta">Other help from people, websites or books: none declared.</p>');

    o.push('<h2>Academic integrity pledge</h2>');
    if (meta.signed) o.push(`<p>Pledge wording version ${esc(meta.pledgeV)}. Every statement was ticked, and the learner signed by typing their full name on ${esc(when(meta.at))}.</p><ol>` + meta.statements.map(s => `<li>✔ ${esc(s)}</li>`).join('') + '</ol>');
    else o.push('<p class="q">Not signed. The pledge is made at the Endorsement Desk before a pack is submitted.</p>');

    o.push(`<p class="meta" style="margin-top:36px">Pack format ${PACK_V} · site version ${esc(meta.site || '')} · manifest.json lists a SHA-256 fingerprint for every file in this pack.</p>`);
    return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Evidence pack ${esc(meta.id)}</title><style>${REPORT_CSS}</style></head><body><main>${o.join('\n')}</main></body></html>`;
  }

  function readme(ev, meta, files) {
    return ['# Evidence pack ' + meta.id, '',
      (meta.signed ? 'Signed submission pack' : 'Personal record (not signed, not a submission)') + ', built ' + when(meta.at) + ' ' + (meta.tz || '') + '.', '',
      'Open `index.html` to read the full report.', '',
      '## Claim', '', ...ev.summary.map(s => '- ' + s.title + ': ' + s.done + ' of ' + s.total + ' ' + s.unit), '',
      '## Contents', '', '- Activities completed: ' + ev.counts.activities, '- Days active: ' + ev.activeDays, '- Code labs with saved code: ' + ev.labs.length, '- SQL answers: ' + ev.sql.length, '- Reflections: ' + ev.reflections.length, '- Wisdom gems: ' + ev.wisdom.length, '- Files in this pack: ' + (files + 2), '',
      '`manifest.json` lists every file with its size and SHA-256 fingerprint.', ''].join('\n');
  }

  /* ---------- build the pack ---------- */
  async function build(st, media, opts) {
    const now = new Date(), ev = collect(st), signed = !!opts.signed;
    const files = [];
    const add = (path, data) => files.push({ path, bytes: typeof data === 'string' ? enc.encode(data) : data });
    const json = x => JSON.stringify(x, null, 2);

    add('record/progress.json', json({ path: ev.path, claims: ev.summary.map(s => ({ key: s.key, title: s.title, done: s.done, total: s.total, parked: s.parked, first: iso(s.first), last: iso(s.last) })), activeDays: ev.activeDays, perDay: ev.perDay, byKind: ev.byKind, parked: ev.parked.map(p => ({ id: p.id, parked: iso(p.at) })), activities: ev.done.map(d => { const x = { id: d.id, completed: iso(d.at), how: d.how }; if (d.o) { x.firstShown = iso(d.o); x.secondsToFinish = d.s; x.triesNotRightYet = d.w; } if (d.shown) { x.answerShown = true; x.solvedFreshQuestion = d.fresh; } if (d.r) x.resets = d.r; if (d.a) x.automatedBrowser = true; return x; }),
      /* kept in this file because the receiver accepts only the paths it knows */
      sql: ev.sql.map(s => ({ id: s.id, title: s.title, markedBySite: s.marked, ran: iso(s.at), sql: s.sql })),
      trail: Object.assign({ note: 'Noted by the site in the learner’s browser. A set of hints for a reviewer, not proof. Times run from when the case was opened, so they include reading and breaks: they do not show speed or effort.' }, ev.trail) }));
    if (ev.labs.length) {
      add('record/labs.json', json(ev.labs.map(l => ({ id: l.id, title: l.title, runs: l.runs, runsWithError: l.errs, firstRun: iso(l.first), lastRun: iso(l.last), missionComplete: iso(l.passed), workedWithOtherData: iso(l.checked), parked: l.parked, passedIn: l.passLang, passedOnRun: l.passRun, missionChecks: l.checks, checksNotRightYet: l.checks == null ? null : l.misses, codeVersions: l.versions.map(x => ({ language: x.lang, missionComplete: x.passed, run: x.run, ran: iso(x.at), workedWithOtherData: x.other })), starterSize: l.base, codeSizeAtEachRun: l.sizes, pastes: l.pastes.map(x => ({ characters: x.n, beforeRun: x.r })) }))));
      ev.labs.forEach(l => Object.keys(l.code).forEach(k => { if ((k === 'py' || k === 'java') && typeof l.code[k] === 'string' && l.code[k].trim()) add('record/code/' + safeName(l.id) + (k === 'java' ? '/Main.java' : '.py'), l.code[k]); }));
    }
    if (ev.reflections.length) add('record/reflections.json', json(ev.reflections.map(r => ({ id: r.id, title: r.title, attribute: r.lp, text: r.text, written: iso(r.at) }))));
    if (ev.wisdom.length) add('record/wisdom.json', json(ev.wisdom.map(w => ({ id: w.id, title: w.title, text: w.text, earned: iso(w.at) }))));
    if (st.claims.includes('X1')) add('record/workshop.json', json({ missions: ev.workshop.missions.map(m => ({ id: m.id, completed: iso(m.at) })), terrain: ev.workshop.terrain, sabotageTests: ev.workshop.sabotage, bitInstructions: ev.workshop.bit }));
    const extras = { strengths: (st.strengths || []).filter(s => LP[s.lp]), links: (st.links || []).filter(l => httpsUrl(l.url)).map(l => ({ label: l.label, url: httpsUrl(l.url) })) };
    if (extras.strengths.length || extras.links.length) add('record/extras.json', json(extras));
    if (ev.portfolio) {
      add('portfolio/portfolio.json', json(ev.portfolio));
      try { add('portfolio/index.html', window.Portfolio._page(ev.portfolio)); } catch (e) { /* the JSON is still in the pack */ }
    }
    const names = [];
    for (let i = 0; i < media.length; i++) {
      const m = media[i], p = 'media/' + pad(i + 1) + '-' + safeName(m.name);
      names.push(p); add(p, new Uint8Array(await m.blob.arrayBuffer()));
    }
    if (media.length) add('media/captions.json', json(media.map((m, i) => ({ file: names[i], caption: m.note || '', type: m.type, added: iso(m.at) }))));

    const statements = opts.statements || [];
    const decl = {
      signed, pledgeVersion: opts.pledgeV, signedAt: signed ? now.toISOString() : null,
      statements: signed ? statements.map(s => ({ statement: s, agreed: true })) : [],
      ai: { used: st.ai.used || 'not stated', uses: st.ai.used === 'yes' ? st.ai.uses : [] },
      otherHelp: (st.help || []).filter(x => x.who && x.what)
    };
    if (signed) decl.signedName = st.pledge.name.trim();
    add('declaration.json', json(decl));
    if (signed) {
      add('identity.json', json({
        name: st.id.name.trim(), email: st.id.email.trim(), age: Number(st.id.age), ageAsAt: day(now), school: st.id.indie ? 'Independent learner' : st.id.school.trim(), remarks: st.id.remarks.trim(),
        guardian: Number(st.id.age) < 13 ? { name: st.id.guardian.trim(), consent: !!st.id.guardianOk } : null, consent: !!st.id.consent,
        publicPermissions: { nameOnCertificatePage: !!st.id.showName, showcaseWork: !!st.id.showcase },
        witnesses: (st.witness || []).filter(w => w.name && w.saw && w.ok).map(w => ({ name: w.name, role: w.role, contact: w.contact, saw: w.saw, agreedToBeNamed: true }))
      }));
    }

    const list = [];
    for (const f of files) list.push({ path: f.path, bytes: f.bytes.length, sha256: await sha(f.bytes) });
    const stamp = now.getFullYear() + pad(now.getMonth() + 1) + pad(now.getDate());
    const id = 'EP-' + stamp + '-' + (await sha(enc.encode(list.map(x => x.sha256).join('') + now.toISOString()))).slice(0, 8).toUpperCase();
    const previous = (st.packs || []).map(p => p.id);
    const meta = { id, at: now.getTime(), tz: tzName(), signed, previous, pledgeV: opts.pledgeV, statements, site: opts.site || '' };

    const report = reportHTML(ev, st, media, meta, (m, i) => names[i]);
    add('index.html', report); add('README.md', readme(ev, meta, files.length));
    for (const f of files.slice(-2)) list.push({ path: f.path, bytes: f.bytes.length, sha256: await sha(f.bytes) });
    add('manifest.json', json({
      format: 'ibcs-evidence-pack', formatVersion: PACK_V, packId: id, built: now.toISOString(), timeZone: meta.tz, clock: 'learner device',
      site: 'https://computing.sg/ibcs/', siteVersion: meta.site, signed, path: ev.path, claims: ev.summary.map(s => s.key), previousPacks: previous, counts: ev.counts, files: list
    }));
    const blob = zip(files, now);
    const zsha = await sha(await blob.arrayBuffer());
    return { blob, id, at: now.getTime(), sha256: zsha, bytes: blob.size, signed, claims: ev.summary.map(s => s.key), files: files.map(f => ({ path: f.path, bytes: f.bytes.length })) };
  }

  window.EvidencePack = { claimList, kindLine, collect, build, reportHTML, when, httpsUrl, _zip: zip, _crc32: crc32 };
})();
