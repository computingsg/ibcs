/* My impact portfolio: things a learner built for real people, the difference they made, and a page to show it.
   Everything stays in this browser (localStorage 'ibcs.portfolio.v1') until the learner shares it.
   Showcase can be shared three ways with no server: a link that carries the words, a printed page / PDF, and a web page file. */
(function () {
  'use strict';
  const { Store, Progress, $, $$, h, esc, toast, celebrate, track } = window.Q;
  const KEY = 'ibcs.portfolio.v1';
  const MODS = () => window.MODULES || [];
  const LP = () => window.LEARNER_PROFILE || {};

  /* ---------- fixed lists ---------- */
  const GOALS = [[1, '🤝', 'No poverty'], [2, '🍚', 'Zero hunger'], [3, '❤️', 'Good health and well-being'], [4, '📚', 'Quality education'], [5, '⚖️', 'Gender equality'], [6, '💧', 'Clean water and sanitation'], [7, '⚡', 'Affordable and clean energy'], [8, '💼', 'Decent work and economic growth'], [9, '🏗️', 'Industry, innovation and infrastructure'], [10, '🧩', 'Reduced inequalities'], [11, '🏙️', 'Sustainable cities and communities'], [12, '♻️', 'Responsible consumption and production'], [13, '🌍', 'Climate action'], [14, '🐠', 'Life below water'], [15, '🌳', 'Life on land'], [16, '🕊️', 'Peace, justice and strong institutions'], [17, '🤲', 'Partnerships for the goals']];
  const AVATARS = ['🚀', '🌱', '🦊', '🐼', '🦉', '🐙', '🌈', '⭐', '🎧', '🛠️', '🧠', '🎨'];
  const ICONS = ['💡', '📚', '🍜', '🚌', '💧', '🌳', '🏥', '🎮', '🧓', '🐾', '♻️', '📊', '🔐', '🎵', '🏀', '🧮'];
  const THEMES = [['sunrise', 'Sunrise'], ['ocean', 'Ocean'], ['forest', 'Forest'], ['cosmos', 'Cosmos']];
  const STATUS = [['idea', '💭 Idea'], ['building', '🔨 Building'], ['shipped', '🚀 Shipped']];
  const MET = [['yes', '✅ Met'], ['partly', '🟡 Partly'], ['no', '🔁 Not yet']];
  const SPARK_WHO = ['a grandparent', 'a classmate', 'a hawker stall owner', 'your CCA', 'a younger sibling', 'a teacher', 'a neighbour', 'a local charity', 'the school library', 'your sports team', 'a new student', 'a small shop near you'];
  const SPARK_PAIN = [['keeps forgetting something important', 'B2'], ['waits in a long queue every day', 'B1'], ['loses track of money or stock', 'A3'], ['cannot find the information they need quickly', 'A3'], ['wastes food, paper or energy', 'A4'], ['does the same boring task every week', 'B2'], ['struggles to read small text or tricky websites', 'B3'], ['keeps important records in scattered notebooks', 'A3'], ['worries about scams and weak passwords', 'A2'], ['cannot tell which of many choices is best', 'A4'], ['needs to practise something but gets no feedback', 'B3'], ['shares one resource that is always double-booked', 'B4']];

  /* ---------- data: load, clean, save ---------- */
  const S = (v, n) => (typeof v === 'string' ? v : '').slice(0, n);
  const B = v => v === true;
  const safeUrl = v => { v = S(v, 300).trim(); return /^https:\/\/[^\s<>"'`]+$/i.test(v) ? v : ''; };
  const safePhoto = v => (typeof v === 'string' && v.length < 420000 && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(v)) ? v : '';
  const arr = (v, n) => (Array.isArray(v) ? v : []).slice(0, n);
  const oneOf = (v, list, d) => list.includes(v) ? v : d;
  const blankProject = () => ({ id: 'p' + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36), title: '', emoji: '💡', forWho: '', problem: '', signs: [], sdg: [], plan: [], how: '', tests: '', photo: '', built: '', link: '', demo: '', lands: [], status: 'idea', impact: [], people: 0, quote: { text: '', by: '', ok: false }, learned: '', next: '', lp: [], featured: false, updated: Date.now() });
  function cleanProject(p) {
    p = p && typeof p === 'object' ? p : {};
    const q = p.quote && typeof p.quote === 'object' ? p.quote : {};
    return {
      id: /^[a-z0-9]{3,24}$/.test(p.id) ? p.id : blankProject().id,
      title: S(p.title, 80), emoji: oneOf(p.emoji, ICONS, '💡'), forWho: S(p.forWho, 120), problem: S(p.problem, 600),
      signs: arr(p.signs, 4).map(s => ({ t: S(s && s.t, 140), met: oneOf(s && s.met, ['yes', 'partly', 'no'], '') })),
      sdg: arr(p.sdg, 3).map(Number).filter(n => Number.isInteger(n) && n >= 1 && n <= 17),
      plan: arr(p.plan, 12).map(s => ({ t: S(s && s.t, 140), done: B(s && s.done) })),
      how: S(p.how, 900), tests: S(p.tests, 600), photo: safePhoto(p.photo),
      built: S(p.built, 900), link: safeUrl(p.link), demo: safeUrl(p.demo),
      lands: arr(p.lands, 8).filter(id => MODS().some(m => m.id === id)), status: oneOf(p.status, STATUS.map(s => s[0]), 'idea'),
      impact: arr(p.impact, 4).map(i => ({ label: S(i && i.label, 60), before: S(i && i.before, 20), after: S(i && i.after, 20), unit: S(i && i.unit, 20) })),
      people: Math.max(0, Math.min(1e6, Math.floor(Number(p.people) || 0))),
      quote: { text: S(q.text, 300), by: S(q.by, 60), ok: B(q.ok) },
      learned: S(p.learned, 600), next: S(p.next, 400), lp: arr(p.lp, 3).filter(k => LP()[k]),
      featured: B(p.featured), updated: Number(p.updated) || Date.now()
    };
  }
  function clean(d) {
    d = d && typeof d === 'object' ? d : {};
    const me = d.me && typeof d.me === 'object' ? d.me : {}, picks = d.picks && typeof d.picks === 'object' ? d.picks : {}, q = d.quest && typeof d.quest === 'object' ? d.quest : null;
    const num = v => Math.max(0, Math.min(9999, Math.floor(Number(v) || 0)));
    return {
      v: 1,
      me: { name: S(me.name, 40), tagline: S(me.tagline, 120), about: S(me.about, 400), theme: oneOf(me.theme, THEMES.map(t => t[0]), 'sunrise'), avatar: oneOf(me.avatar, AVATARS, '🚀') },
      projects: arr(d.projects, 12).map(cleanProject),
      picks: { gems: arr(picks.gems, 3).map(g => ({ title: S(g && g.title, 120), text: S(g && g.text, 320) })), showQuest: picks.showQuest !== false },
      quest: q ? { cases: num(q.cases), mysteries: num(q.mysteries), missions: num(q.missions) } : null
    };
  }
  let db;
  try { db = clean(JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { db = clean({}); }
  let saveT, dirty = false;
  function saveNow() {
    try { localStorage.setItem(KEY, JSON.stringify(db)); dirty = false; return true; }
    catch (e) { toast('This browser’s storage is full. Remove a photo and try again.'); return false; }
  }
  const save = () => { dirty = true; clearTimeout(saveT); saveT = setTimeout(saveNow, 250); };
  /* only write on the way out when this tab has unsaved edits, so a second open tab cannot overwrite newer work */
  window.addEventListener('pagehide', () => { if (dirty) saveNow(); });

  /* ---------- small helpers ---------- */
  const filled = s => !!(s && String(s).trim());
  // five chapters of a project story; the meter counts how many are told
  function chapters(p) {
    return [
      filled(p.title) && filled(p.forWho) && filled(p.problem) && p.signs.some(s => filled(s.t)),
      p.plan.filter(s => filled(s.t)).length >= 2,
      filled(p.how),
      filled(p.built),
      (p.impact.some(i => filled(i.label) && filled(i.after)) || filled(p.quote.text) || p.people > 0) && filled(p.learned)
    ];
  }
  const strength = p => chapters(p).filter(Boolean).length;
  function questSnapshot() {
    let cases = 0, mysteries = 0;
    MODS().forEach(m => { m.quests.forEach(q => q.cases.forEach(c => { if (Progress.caseComplete(c[0])) cases++; })); const st = Store.getState(m.id + '.mystery'); if (st && st.solved) mysteries++; });
    return { cases, mysteries, missions: Store.countDone('X1.') };
  }
  const para = t => esc(t).replace(/\n{2,}/g, '</p><p>').replace(/\n/g, '<br>');
  const numOf = v => { const m = /-?\d+(?:[.,]\d+)?/.exec(String(v).replace(/,(?=\d{3}\b)/g, '')); return m ? parseFloat(m[0].replace(',', '.')) : null; };
  function changeBadge(i) {
    const a = numOf(i.before), b = numOf(i.after);
    if (a == null || b == null || a === b || a === 0) return '';
    const pct = Math.round(Math.abs(b - a) / Math.abs(a) * 100);
    return `<span class="pf-chg">${b < a ? '↓' : '↑'} ${pct}%</span>`;
  }

  /* ---------- the showcase (one renderer for the page, the shared link, print and the web page file) ---------- */
  const SHOW_CSS = `
.pf-show{--p1:#ff8a5c;--p2:#ffc24b;--pa:#c2410c;--ps:#fff3e6;font-family:'Nunito',system-ui,-apple-system,'Segoe UI',sans-serif;color:#24213a;line-height:1.6;max-width:1080px;margin:0 auto;padding:0 clamp(12px,3vw,24px) 40px}
.pf-show.pf-t-ocean{--p1:#0ea5b7;--p2:#4f7cff;--pa:#0b6b83;--ps:#e6f7fb}
.pf-show.pf-t-forest{--p1:#2f9e63;--p2:#a3d65c;--pa:#1f6b45;--ps:#ecf8ee}
.pf-show.pf-t-cosmos{--p1:#4c2fb3;--p2:#d04fd6;--pa:#5b33c9;--ps:#f2ecff}
.pf-show *{box-sizing:border-box}
.pf-show h1,.pf-show h2,.pf-show h3{font-family:'Baloo 2','Nunito',system-ui,sans-serif;line-height:1.15;margin:0}
.pf-hero{display:flex;gap:clamp(14px,3vw,28px);align-items:center;padding:clamp(22px,5vw,44px);border-radius:30px;background:linear-gradient(135deg,var(--p1),var(--p2));color:#fff;margin-top:18px;box-shadow:0 24px 60px -24px rgba(40,30,90,.45);position:relative;overflow:hidden}
.pf-hero:after{content:'';position:absolute;right:-60px;top:-60px;width:240px;height:240px;border-radius:50%;background:rgba(255,255,255,.14)}
.pf-av{flex:none;width:clamp(78px,16vw,128px);height:clamp(78px,16vw,128px);border-radius:50%;background:#fff;display:grid;place-items:center;font-size:clamp(2.4rem,8vw,4rem);box-shadow:0 10px 30px -10px rgba(0,0,0,.35);position:relative;z-index:1}
.pf-hero>div:last-child{position:relative;z-index:1;min-width:0}
.pf-hero h1{font-size:clamp(1.8rem,5vw,3rem);overflow-wrap:anywhere}
.pf-hero .pf-kicker{font-weight:800;text-transform:uppercase;letter-spacing:.08em;font-size:.78rem;opacity:.92;margin:0 0 2px}
.pf-tag{font-size:clamp(1.05rem,2.4vw,1.35rem);font-weight:800;margin:.25em 0 0}
.pf-about{margin:.5em 0 0;max-width:60ch;opacity:.96}
.pf-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(132px,1fr));gap:12px;margin:18px 0 6px}
.pf-stat{background:#fff;border:1.5px solid #ece6da;border-radius:20px;padding:14px 12px;text-align:center}
.pf-stat b{display:block;font-family:'Baloo 2','Nunito',system-ui,sans-serif;font-size:2rem;line-height:1;color:var(--pa)}
.pf-stat span{font-size:.82rem;font-weight:700;color:#4b4766}
.pf-h{font-size:clamp(1.3rem,3vw,1.8rem);margin:30px 0 12px!important}
.pf-card{background:#fff;border:1.5px solid #ece6da;border-radius:26px;overflow:hidden;margin:0 0 22px;box-shadow:0 10px 30px -18px rgba(40,30,90,.3);break-inside:avoid}
.pf-card.pf-feat{border-color:var(--p1);box-shadow:0 14px 36px -16px rgba(40,30,90,.4)}
.pf-photo{display:block;width:100%;max-height:420px;object-fit:cover;background:var(--ps)}
.pf-body{padding:clamp(16px,3vw,26px)}
.pf-top{display:flex;gap:12px;align-items:flex-start}
.pf-ico{flex:none;width:54px;height:54px;border-radius:16px;background:var(--ps);display:grid;place-items:center;font-size:1.8rem}
.pf-top h3{font-size:clamp(1.25rem,3vw,1.6rem);overflow-wrap:anywhere}
.pf-for{margin:2px 0 0;font-weight:700;color:#4b4766}
.pf-badge{display:inline-block;border-radius:999px;padding:2px 10px;font-size:.74rem;font-weight:800;background:var(--ps);color:var(--pa);margin:0 6px 4px 0;white-space:nowrap}
.pf-badge.star{background:#fff3c4;color:#7a5200}
.pf-sec{margin:16px 0 0}
.pf-sec h4{font-family:'Baloo 2','Nunito',system-ui,sans-serif;margin:0 0 2px;font-size:.82rem;text-transform:uppercase;letter-spacing:.06em;color:var(--pa)}
.pf-sec p{margin:0 0 .5em;overflow-wrap:anywhere}
.pf-tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-top:6px}
.pf-tile{background:var(--ps);border-radius:16px;padding:12px}
.pf-tile small{display:block;font-weight:800;color:#4b4766;font-size:.8rem;overflow-wrap:anywhere}
.pf-tile .pf-ba{font-family:'Baloo 2','Nunito',system-ui,sans-serif;font-size:1.45rem;line-height:1.2;color:#24213a;overflow-wrap:anywhere}
.pf-tile .pf-ba s{color:#625e80;font-size:1.2rem;text-decoration-thickness:2px}
.pf-chg{display:inline-block;margin-left:6px;font-family:'Nunito',system-ui,sans-serif;font-size:.78rem;font-weight:900;background:#fff;border-radius:999px;padding:1px 8px;color:var(--pa);vertical-align:middle}
.pf-signs{list-style:none;margin:4px 0 0;padding:0}
.pf-signs li{display:flex;gap:8px;align-items:baseline;padding:3px 0;overflow-wrap:anywhere}
.pf-signs li span:first-child{flex:none}
.pf-quote{margin:16px 0 0;padding:14px 18px;border-left:6px solid var(--p1);background:var(--ps);border-radius:0 16px 16px 0;font-size:1.08rem;font-style:italic;overflow-wrap:anywhere}
.pf-quote footer{font-style:normal;font-weight:800;font-size:.86rem;margin-top:4px;color:#4b4766}
.pf-links a{display:inline-block;margin:6px 8px 0 0;padding:6px 14px;border-radius:999px;background:var(--pa);color:#fff;font-weight:800;text-decoration:none;font-size:.88rem}
.pf-chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:14px}
.pf-chip{border:1.5px solid #ece6da;border-radius:999px;padding:2px 10px;font-size:.78rem;font-weight:700;background:#fff}
.pf-gems{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr));gap:12px}
.pf-gem{background:#fffbea;border:1.5px solid #f3d98a;border-radius:18px;padding:12px 14px}
.pf-gem b{display:block;font-size:.84rem;color:#7a5200}
.pf-empty{text-align:center;padding:36px 16px;border:2px dashed #ddd5c6;border-radius:24px;color:#4b4766;margin-top:20px}
.pf-foot{margin-top:30px;text-align:center;font-size:.84rem;color:#625e80}
.pf-foot a{color:var(--pa);font-weight:800}
@media (max-width:560px){.pf-hero{flex-direction:column;text-align:center}.pf-about{margin-left:auto;margin-right:auto}}
@media print{.pf-show{padding:0;max-width:none}.pf-hero,.pf-card,.pf-tile,.pf-quote,.pf-stat,.pf-badge,.pf-ico,.pf-gem{-webkit-print-color-adjust:exact;print-color-adjust:exact}.pf-hero{box-shadow:none;margin-top:0}.pf-card{box-shadow:none}}
`;
  function projectHTML(p) {
    const goals = p.sdg.map(n => GOALS.find(g => g[0] === n)).filter(Boolean);
    const lands = p.lands.map(id => MODS().find(m => m.id === id)).filter(Boolean);
    const signs = p.signs.filter(s => filled(s.t)), tiles = p.impact.filter(i => filled(i.label) && (filled(i.before) || filled(i.after)));
    const st = STATUS.find(s => s[0] === p.status);
    const sec = (title, text) => filled(text) ? `<div class="pf-sec"><h4>${title}</h4><p>${para(text)}</p></div>` : '';
    return `<article class="pf-card${p.featured ? ' pf-feat' : ''}">
      ${p.photo ? `<img class="pf-photo" src="${p.photo}" alt="A picture of ${esc(p.title || 'the project')}">` : ''}
      <div class="pf-body">
        <div class="pf-top"><div class="pf-ico" aria-hidden="true">${p.emoji}</div><div>
          <div>${p.featured ? '<span class="pf-badge star">★ Proudest work</span>' : ''}<span class="pf-badge">${st[1]}</span>${p.people > 0 ? `<span class="pf-badge">👥 ${p.people.toLocaleString('en')} ${p.people === 1 ? 'person' : 'people'} helped</span>` : ''}</div>
          <h3>${esc(p.title || 'Untitled project')}</h3>${filled(p.forWho) ? `<p class="pf-for">For ${esc(p.forWho)}</p>` : ''}</div></div>
        ${sec('The problem', p.problem)}
        ${sec('What I built', p.built)}
        ${p.link || p.demo ? `<div class="pf-links">${p.link ? `<a href="${esc(p.link)}" rel="noopener nofollow">Open the project ↗</a>` : ''}${p.demo ? `<a href="${esc(p.demo)}" rel="noopener nofollow">Watch the demo ↗</a>` : ''}</div>` : ''}
        ${tiles.length ? `<div class="pf-sec"><h4>The difference it made</h4><div class="pf-tiles">${tiles.map(i => `<div class="pf-tile"><small>${esc(i.label)}</small><div class="pf-ba">${filled(i.before) && filled(i.after) ? `<s>${esc(i.before)}</s> → ` : ''}${esc(filled(i.after) ? i.after : i.before)}${filled(i.unit) ? ' ' + esc(i.unit) : ''}${changeBadge(i)}</div></div>`).join('')}</div></div>` : ''}
        ${signs.length ? `<div class="pf-sec"><h4>Did it work? My honest check</h4><ul class="pf-signs">${signs.map(s => `<li><span aria-hidden="true">${s.met === 'yes' ? '✅' : s.met === 'partly' ? '🟡' : s.met === 'no' ? '🔁' : '▫️'}</span><span>${esc(s.t)}${s.met ? ` <i>(${s.met === 'yes' ? 'met' : s.met === 'partly' ? 'partly met' : 'not yet'})</i>` : ''}</span></li>`).join('')}</ul></div>` : ''}
        ${filled(p.quote.text) && p.quote.ok ? `<blockquote class="pf-quote">“${esc(p.quote.text)}”${filled(p.quote.by) ? `<footer>${esc(p.quote.by)}</footer>` : ''}</blockquote>` : ''}
        ${sec('How it works', p.how)}
        ${sec('How I tested it', p.tests)}
        ${sec('What I learned', p.learned)}
        ${sec('What I would do next', p.next)}
        ${goals.length || lands.length || p.lp.length ? `<div class="pf-chips">${goals.map(g => `<span class="pf-chip" title="UN Global Goal ${g[0]}">${g[1]} ${g[2]}</span>`).join('')}${lands.map(m => `<span class="pf-chip">${m.emoji} ${esc(m.title)}</span>`).join('')}${p.lp.map(k => `<span class="pf-chip">${LP()[k].icon} ${LP()[k].name}</span>`).join('')}</div>` : ''}
      </div></article>`;
  }
  function showHTML(d, opts) {
    opts = opts || {};
    const ps = d.projects.filter(p => filled(p.title)).sort((a, b) => (b.featured - a.featured) || (b.status === 'shipped') - (a.status === 'shipped') || b.updated - a.updated);
    const people = ps.reduce((s, p) => s + p.people, 0), shipped = ps.filter(p => p.status === 'shipped').length, goals = new Set(ps.flatMap(p => p.sdg)).size;
    const q = d.picks.showQuest ? d.quest : null;
    const stat = (n, label) => `<div class="pf-stat"><b>${Number(n).toLocaleString('en')}</b><span>${label}</span></div>`;
    const stats = [ps.length ? stat(ps.length, ps.length === 1 ? 'impact project' : 'impact projects') : '', shipped ? stat(shipped, 'shipped to real people') : '', people ? stat(people, people === 1 ? 'person helped' : 'people helped') : '', goals ? stat(goals, goals === 1 ? 'global goal touched' : 'global goals touched') : '', q && q.cases ? stat(q.cases, 'Code Quest cases cracked') : '', q && q.mysteries ? stat(q.mysteries, q.mysteries === 1 ? 'mystery solved' : 'mysteries solved') : ''].filter(Boolean).join('');
    return `<div class="pf-show pf-t-${d.me.theme}">
      <header class="pf-hero"><div class="pf-av" aria-hidden="true">${d.me.avatar}</div><div><p class="pf-kicker">Impact portfolio</p><h1>${esc(d.me.name || 'A young maker')}</h1>${filled(d.me.tagline) ? `<p class="pf-tag">${esc(d.me.tagline)}</p>` : ''}${filled(d.me.about) ? `<p class="pf-about">${para(d.me.about)}</p>` : ''}</div></header>
      ${stats ? `<section class="pf-stats" aria-label="At a glance">${stats}</section>` : ''}
      ${ps.length ? `<h2 class="pf-h">What I built, and who it helped</h2>${ps.map(projectHTML).join('')}` : `<div class="pf-empty"><h2>The first project is on its way 🌱</h2><p>Every portfolio starts with one person worth helping.</p></div>`}
      ${d.picks.gems.length ? `<h2 class="pf-h">Wisdom I earned from my mistakes</h2><div class="pf-gems">${d.picks.gems.map(g => `<div class="pf-gem"><b>💎 ${esc(g.title)}</b>${esc(g.text)}</div>`).join('')}</div>` : ''}
      <footer class="pf-foot">Made with <a href="${opts.abs || ''}index.html">Mira’s Code Quest</a>${opts.date ? ' · ' + esc(opts.date) : ''}</footer>
    </div>`;
  }
  const today = () => new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  const withQuest = d => Object.assign({}, d, { quest: questSnapshot() });

  /* ---------- sharing without a server ---------- */
  const b64u = bytes => { let s = ''; bytes.forEach(b => { s += String.fromCharCode(b); }); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  const unb64u = str => { const s = atob(str.replace(/-/g, '+').replace(/_/g, '/')); const out = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i); return out; };
  async function pipe(bytes, stream) { const r = new Response(new Blob([bytes]).stream().pipeThrough(stream)); return new Uint8Array(await r.arrayBuffer()); }
  async function encodeShare(d) {
    const slim = Object.assign({}, d, { projects: d.projects.filter(p => filled(p.title)).map(p => Object.assign({}, p, { photo: '' })) });
    const raw = new TextEncoder().encode(JSON.stringify(slim));
    if (window.CompressionStream) { try { return 'z.' + b64u(await pipe(raw, new CompressionStream('deflate-raw'))); } catch (e) {} }
    return 'j.' + b64u(raw);
  }
  async function decodeShare(str) {
    const kind = str.slice(0, 2), bytes = unb64u(str.slice(2));
    const raw = kind === 'z.' ? await pipe(bytes, new DecompressionStream('deflate-raw')) : bytes;
    if (raw.length > 400000) throw new Error('too big');
    return clean(JSON.parse(new TextDecoder().decode(raw)));
  }
  function download(name, text, type) {
    const a = h('a', { href: URL.createObjectURL(new Blob([text], { type })), download: name }); document.body.append(a); a.click(); a.remove();
  }
  const fileName = d => (d.me.name || 'my').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'my';
  function pageFile(d) {
    const abs = 'https://computing.sg/ibcs/';
    return `<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>${esc(d.me.name || 'My')} · impact portfolio</title>\n<link href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@600;700;800&family=Nunito:ital,wght@0,400;0,700;0,800;0,900;1,400&display=swap" rel="stylesheet">\n<style>body{margin:0;background:#fffdf8}${SHOW_CSS}</style>\n</head>\n<body>\n${showHTML(d, { abs, date: today() })}\n</body>\n</html>\n`;
  }

  /* ---------- page: showcase ---------- */
  function ensureCss() { if (!$('#pf-css')) document.head.append(h('style', { id: 'pf-css' }, SHOW_CSS)); }
  function drawShow(root) {
    const d = withQuest(db);
    root.innerHTML = `<div class="wrap"><p class="crumbs"><a href="index.html">🗺️ Map</a> › <a href="workshop.html">🛠️ Maker’s Workshop</a> › <a href="portfolio.html">My impact portfolio</a> › Showcase</p>
      <div class="pf-tools" role="toolbar" aria-label="Share my portfolio"><a class="btn soft small" href="portfolio.html">✏️ Edit</a><button class="btn small" id="pf-link">🔗 Copy a share link</button><button class="btn soft small" id="pf-print">🖨️ Print or save as PDF</button><button class="btn soft small" id="pf-file">⬇ Download as a web page</button></div>
      <p class="pf-note" id="pf-linkout" hidden></p></div>${showHTML(d, { date: today() })}`;
    $('#pf-print').onclick = () => { track('event/portfolio/print', 'Portfolio: print'); window.print(); };
    $('#pf-file').onclick = () => { download(fileName(d) + '-impact-portfolio.html', pageFile(d), 'text/html'); track('event/portfolio/file', 'Portfolio: web page file'); toast('Saved! Open the file, or host it anywhere you like 🌍'); };
    $('#pf-link').onclick = async () => {
      const url = location.origin + location.pathname + '#s=' + await encodeShare(d), out = $('#pf-linkout');
      out.hidden = false; out.innerHTML = 'Anyone with this link sees your portfolio words (photos stay on your device, so download the web page if you want them included). <input class="inp" readonly aria-label="Share link" style="width:100%;margin-top:6px">';
      $('input', out).value = url; $('input', out).onfocus = e => e.target.select();
      try { await navigator.clipboard.writeText(url); toast('Link copied 🔗'); } catch (e) { $('input', out).focus(); toast('Copy the link from the box'); }
      track('event/portfolio/share-link', 'Portfolio: share link');
    };
  }
  async function drawShared(root, code) {
    let d;
    try { d = await decodeShare(code); } catch (e) { root.innerHTML = `<div class="wrap"><div class="pf-empty" style="margin-top:40px"><h2>This portfolio link looks broken 🧩</h2><p>Ask the owner to copy the link again.</p><a class="btn" href="portfolio.html">Make your own portfolio</a></div></div>`; return; }
    root.innerHTML = `<div class="wrap"><div class="pf-shared"><span>✨ You are looking at a portfolio that <b>${esc(d.me.name || 'a young maker')}</b> chose to share.</span><a class="btn small" href="portfolio.html">Make your own</a></div></div>${showHTML(d, {})}`;
    document.title = (d.me.name || 'A young maker') + ' · impact portfolio';
    track('event/portfolio/shared-view', 'Portfolio: shared view opened');
  }

  /* ---------- page: builder ---------- */
  const field = (label, control, hint) => h('label', { class: 'pfe-f' }, h('span', { class: 'pfe-l' }, label), control, hint ? h('small', { html: hint }) : null);
  const text = (obj, key, max, ph, after) => { const i = h('input', { class: 'inp', type: 'text', maxlength: max, placeholder: ph || '', value: obj[key] || '' }); i.oninput = () => { obj[key] = i.value; touch(); after && after(); }; return i; };
  const area = (obj, key, max, ph, after) => { const t = h('textarea', { class: 'inp', maxlength: max, placeholder: ph || '', rows: 3 }); t.value = obj[key] || ''; t.oninput = () => { obj[key] = t.value; touch(); after && after(); }; return t; };
  let current = null, step = 0, afterTouch = null;
  function touch() { if (current) current.updated = Date.now(); save(); afterTouch && afterTouch(); }
  function chipset(options, selected, max, onchange, label) {
    const wrap = h('div', { class: 'chips', role: 'group', 'aria-label': label });
    options.forEach(([val, txt]) => {
      const b = h('button', { type: 'button', class: 'chip' + (selected.includes(val) ? ' sel' : ''), 'aria-pressed': String(selected.includes(val)) }, txt);
      b.onclick = () => {
        const i = selected.indexOf(val);
        if (i >= 0) selected.splice(i, 1); else if (selected.length >= max) { toast('Pick up to ' + max + '. Tap one to swap it out.'); return; } else selected.push(val);
        b.classList.toggle('sel', i < 0); b.setAttribute('aria-pressed', String(i < 0)); onchange && onchange(); touch();
      };
      wrap.append(b);
    });
    return wrap;
  }
  // a list of rows the learner can add to and remove from
  function rows(list, max, make, blank, addLabel) {
    const box = h('div', { class: 'pfe-rows' });
    const draw = () => {
      box.innerHTML = '';
      list.forEach((item, i) => { const r = make(item, i); r.append(h('button', { type: 'button', class: 'pfe-x', 'aria-label': 'Remove this row', onclick: () => { list.splice(i, 1); touch(); draw(); } }, '✕')); box.append(r); });
      if (list.length < max) box.append(h('button', { type: 'button', class: 'btn soft small', onclick: () => { list.push(blank()); touch(); draw(); const last = $$('.pfe-row', box).pop(), inp = last && $('input.inp', last); inp && inp.focus(); } }, '＋ ' + addLabel));
    };
    draw();
    return box;
  }
  function photoField(p, redraw) {
    const box = h('div', { class: 'pfe-photo' });
    const draw = () => {
      box.innerHTML = '';
      if (p.photo) box.append(h('img', { src: p.photo, alt: 'Your project picture' }), h('button', { type: 'button', class: 'btn soft small', onclick: () => { p.photo = ''; touch(); draw(); } }, 'Remove picture'));
      else {
        const inp = h('input', { type: 'file', accept: 'image/*', class: 'inp', 'aria-label': 'Choose a picture' });
        inp.onchange = () => { const f = inp.files[0]; if (f) shrink(f).then(url => { p.photo = url; touch(); if (!saveNow()) p.photo = ''; draw(); }).catch(() => toast('That picture could not be read. Try a JPG or PNG.')); };
        box.append(inp);
      }
    };
    draw();
    return box;
  }
  function shrink(file) {
    return new Promise((res, rej) => {
      const img = new Image(), url = URL.createObjectURL(file);
      img.onload = () => {
        const k = Math.min(1, 900 / Math.max(img.width, img.height)), c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(img.width * k)); c.height = Math.max(1, Math.round(img.height * k));
        const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        let q = .78, out = c.toDataURL('image/jpeg', q);
        while (out.length > 300000 && q > .4) { q -= .1; out = c.toDataURL('image/jpeg', q); }
        out.length < 420000 ? res(out) : rej(new Error('too big'));
      };
      img.onerror = rej; img.src = url;
    });
  }

  const STEPS = [
    ['🔍', 'Spot', 'Who needs help, and how will you know it worked?'],
    ['🧩', 'Plan', 'Break the big idea into bite-sized pieces.'],
    ['✏️', 'Design', 'Explain it so clearly that a stranger could rebuild it.'],
    ['🔨', 'Build', 'Make it, test it, break it, fix it.'],
    ['🌍', 'Impact', 'What changed for a real person? Be honest and proud.']
  ];
  function stepBody(p, i, refresh) {
    const box = h('div', { class: 'pfe-step' });
    if (i === 0) {
      const icons = h('div', { class: 'pfe-icons', role: 'group', 'aria-label': 'Project icon' });
      ICONS.forEach(e => icons.append(h('button', { type: 'button', class: p.emoji === e ? 'sel' : '', 'aria-pressed': String(p.emoji === e), 'aria-label': 'Icon ' + e, onclick: ev => { p.emoji = e; $$('button', icons).forEach(b => { b.classList.remove('sel'); b.setAttribute('aria-pressed', 'false'); }); ev.currentTarget.classList.add('sel'); ev.currentTarget.setAttribute('aria-pressed', 'true'); touch(); refresh(); } }, e)));
      box.append(
        field('Give your project a name', text(p, 'title', 80, 'e.g. Ah Ma’s pill reminder', refresh)), field('Pick an icon', icons),
        field('Who is it for?', text(p, 'forWho', 120, 'e.g. my grandmother, who takes five pills a day'), 'One real person beats “everyone”. A first name or a role is enough.'),
        field('What is hard for them right now?', area(p, 'problem', 600, 'Describe one ordinary day for them, and where it goes wrong.')),
        field('How will you know it worked? (your success signs)', rows(p.signs, 4, s => h('div', { class: 'pfe-row' }, text(s, 't', 140, 'e.g. She misses fewer than 1 pill a week')), () => ({ t: '', met: '' }), 'Add a success sign'), 'A number beats a feeling: “queue under 5 minutes” is stronger than “faster”.'),
        field('Which global goals does it touch? (up to 3)', chipset(GOALS.map(g => [g[0], g[1] + ' ' + g[2]]), p.sdg, 3, null, 'UN Global Goals'), 'These are the 17 United Nations Global Goals for a better world by 2030.'));
    } else if (i === 1) {
      box.append(field('Break it into small pieces you can finish one at a time', rows(p.plan, 12, s => { const cb = h('input', { type: 'checkbox', 'aria-label': 'Done' }); cb.checked = s.done; cb.onchange = () => { s.done = cb.checked; touch(); }; return h('div', { class: 'pfe-row' }, cb, text(s, 't', 140, 'e.g. Store the pill times in a list')); }, () => ({ t: '', done: false }), 'Add a piece'), 'Tick each piece when it is done. A plan that changes along the way is a healthy plan.'));
    } else if (i === 2) {
      box.append(
        field('How does it work?', area(p, 'how', 900, 'The parts, how they talk to each other, and the clever bit. Could a stranger rebuild it from this?')),
        field('How will you test it?', area(p, 'tests', 600, 'What will you try, including the awkward cases: empty input, huge numbers, a user who taps everything?')),
        field('Add a picture (a sketch, a diagram or a screenshot)', photoField(p), 'The picture stays on this device. It is included when you print or download your page.'));
    } else if (i === 3) {
      const st = h('div', { class: 'chips', role: 'group', 'aria-label': 'Status' });
      STATUS.forEach(([val, txt]) => st.append(h('button', { type: 'button', class: 'chip' + (p.status === val ? ' sel' : ''), 'aria-pressed': String(p.status === val), onclick: ev => { const was = p.status; p.status = val; $$('button', st).forEach(b => { b.classList.remove('sel'); b.setAttribute('aria-pressed', 'false'); }); ev.currentTarget.classList.add('sel'); ev.currentTarget.setAttribute('aria-pressed', 'true'); touch(); refresh(); if (val === 'shipped' && was !== 'shipped') shipped(p); } }, txt)));
      const link = (key, ph) => { const inp = text(p, key, 300, ph); inp.type = 'url'; inp.onblur = () => { if (inp.value && !safeUrl(inp.value)) { toast('Links need to start with https://'); inp.classList.add('no'); } else inp.classList.remove('no'); }; return inp; };
      box.append(
        field('What did you make?', area(p, 'built', 900, 'What it does, in plain words. What are you proudest of?')),
        field('Where is it now?', st, 'Shipped means a real person has used it, even if it is tiny.'),
        field('Link to the project (optional)', link('link', 'https://…')), field('Link to a short demo video (optional)', link('demo', 'https://…')),
        field('Which lands’ ideas did you use?', chipset(MODS().map(m => [m.id, m.emoji + ' ' + m.title]), p.lands, 8, null, 'Lands used')));
    } else {
      const ppl = h('input', { class: 'inp', type: 'number', min: 0, max: 1000000, inputmode: 'numeric', value: p.people || '' }); ppl.oninput = () => { p.people = Math.max(0, Math.min(1e6, Math.floor(Number(ppl.value) || 0))); touch(); refresh(); };
      const ok = h('input', { type: 'checkbox' }); ok.checked = p.quote.ok; ok.onchange = () => { p.quote.ok = ok.checked; touch(); };
      const signs = p.signs.filter(s => filled(s.t));
      box.append(
        field('Show the difference with numbers', rows(p.impact, 4, m => h('div', { class: 'pfe-row pfe-imp' }, text(m, 'label', 60, 'What changed? e.g. Pills missed per week'), text(m, 'before', 20, 'Before'), text(m, 'after', 20, 'After'), text(m, 'unit', 20, 'Unit')), () => ({ label: '', before: '', after: '', unit: '' }), 'Add a measure'), 'Measure before and after, even roughly. “4 → 1 pills missed” tells the whole story.'),
        field('How many people has it helped so far?', ppl),
        signs.length ? field('Check each success sign honestly', h('div', { class: 'pfe-rows' }, ...signs.map(s => { const g = h('div', { class: 'chips', role: 'group', 'aria-label': s.t }); MET.forEach(([val, txt]) => g.append(h('button', { type: 'button', class: 'chip' + (s.met === val ? ' sel' : ''), 'aria-pressed': String(s.met === val), onclick: ev => { s.met = s.met === val ? '' : val; $$('button', g).forEach(b => { b.classList.remove('sel'); b.setAttribute('aria-pressed', 'false'); }); if (s.met) { ev.currentTarget.classList.add('sel'); ev.currentTarget.setAttribute('aria-pressed', 'true'); } touch(); } }, txt))); return h('div', { class: 'pfe-sign' }, h('b', {}, s.t), g); })), '“Not yet” is a fine answer. It shows you measure honestly, and it gives you a next step.') : field('Check each success sign honestly', h('p', { class: 'pfe-hint' }, 'Add success signs in the Spot step first, then judge them here.')),
        field('What did the person say?', area(p.quote, 'text', 300, 'Their words, as close as you can remember.')),
        field('Who said it?', text(p.quote, 'by', 60, 'e.g. Ah Ma, age 78')),
        h('label', { class: 'pfe-check' }, ok, h('span', {}, 'They said I may share their words. (The quote stays private until you tick this.)')),
        field('What did you learn, and what surprised you?', area(p, 'learned', 600, 'About code, about people, about yourself.', refresh)),
        field('What would you improve next?', area(p, 'next', 400, 'And why would it matter to the person you built it for?')),
        field('Which learner strengths did you grow? (up to 3)', chipset(Object.entries(LP()).map(([k, a]) => [k, a.icon + ' ' + a.name]), p.lp, 3, null, 'Learner profile')));
    }
    return box;
  }
  function shipped(p) {
    Store.markDone('X1.portfolio/shipped', 'Portfolio: first project shipped');
    celebrate('You shipped it! 🌍', `“${p.title || 'Your project'}” is out in the world, helping a real person. That is what code is for.`);
    track('event/portfolio/shipped', 'Portfolio: project marked shipped');
  }
  function drawEditor(root, p) {
    current = p;
    root.innerHTML = `<div class="wrap pfe"><p class="crumbs"><a href="index.html">🗺️ Map</a> › <a href="workshop.html">🛠️ Maker’s Workshop</a> › <a href="portfolio.html" id="pfe-back">My impact portfolio</a> › Project</p>
      <div class="pfe-head"><h1><span id="pfe-emoji">${p.emoji}</span> <span id="pfe-title"></span></h1><div class="pfe-meter" id="pfe-meter" aria-live="polite"></div></div>
      <div class="pfe-tabs" role="tablist" aria-label="Project chapters"></div><div id="pfe-body"></div>
      <div class="row pfe-nav"><button class="btn soft" id="pfe-prev">← Back</button><span class="sp"></span><button class="btn soft" id="pfe-list">Save and close</button><button class="btn" id="pfe-next">Next →</button></div></div>`;
    const tabs = $('.pfe-tabs', root), body = $('#pfe-body', root);
    const refresh = () => {
      $('#pfe-title').textContent = p.title || 'New impact project'; $('#pfe-emoji').textContent = p.emoji;
      const ch = chapters(p), n = ch.filter(Boolean).length;
      $('#pfe-meter').innerHTML = `<span>Story strength</span>${ch.map(c => `<i class="${c ? 'on' : ''}"></i>`).join('')}<b>${n} of 5 chapters told</b>`;
      $$('button', tabs).forEach((b, i) => b.classList.toggle('told', ch[i]));
    };
    const go = i => {
      step = Math.max(0, Math.min(STEPS.length - 1, i));
      $$('button', tabs).forEach((b, k) => { b.setAttribute('aria-selected', String(k === step)); b.tabIndex = k === step ? 0 : -1; });
      body.innerHTML = ''; body.append(h('p', { class: 'pfe-lead' }, STEPS[step][0] + ' ' + STEPS[step][2]), stepBody(p, step, refresh));
      $('#pfe-prev').disabled = step === 0; $('#pfe-next').textContent = step === STEPS.length - 1 ? 'Finish ✓' : 'Next →';
      refresh();
    };
    STEPS.forEach((s, i) => tabs.append(h('button', { type: 'button', role: 'tab', onclick: () => go(i) }, h('span', { 'aria-hidden': 'true' }, s[0]), ' ' + s[1])));
    afterTouch = refresh;
    const close = () => { saveNow(); afterTouch = null; current = null; if (!filled(p.title) && strength(p) === 0 && !filled(p.forWho) && !filled(p.problem)) db.projects = db.projects.filter(x => x !== p); saveNow(); location.hash = ''; drawHome(root); window.scrollTo(0, 0); };
    $('#pfe-prev').onclick = () => { go(step - 1); tabs.scrollIntoView({ block: 'start' }); };
    $('#pfe-next').onclick = () => { if (step === STEPS.length - 1) { const n = strength(p); close(); toast(n >= 5 ? 'A complete story. Be proud! 🌟' : 'Saved. Come back whenever there is more to tell.'); } else { go(step + 1); tabs.scrollIntoView({ block: 'start' }); } };
    $('#pfe-list').onclick = close; $('#pfe-back').onclick = e => { e.preventDefault(); close(); };
    go(step);
  }
  function drawHome(root) {
    const gemsAll = Object.entries(Store.db.wisdom || {}).map(([id, g]) => ({ title: String(g.title || id).replace(/<[^>]+>/g, ''), text: String(g.text || '').replace(/<[^>]+>/g, '') })).filter(g => g.text);
    root.innerHTML = `<div class="wrap pfe">
      <section class="pfe-hero"><div><p class="crumbs"><a href="index.html">🗺️ Map</a> › <a href="workshop.html">🛠️ Maker’s Workshop</a> › My impact portfolio</p>
        <h1>My impact portfolio</h1>
        <p class="lead">Code becomes a superpower the moment it helps someone. Collect the things you build for real people, show the difference they made, and share a page you are proud of.</p>
        <div class="row"><button class="btn" id="pf-new">＋ New impact project</button><a class="btn soft" href="#show" id="pf-see">👀 See my showcase</a></div>
        <p class="pf-note">🔒 Everything here stays in this browser until <b>you</b> choose to share it. Use a first name or nickname, and ask before you name or quote someone.</p></div>
        <img src="${window.Q.charImg('workshop.jpg')}" data-ch="workshop.jpg" alt="Mira proudly holds a small glowing globe in her maker’s workshop while Bit cheers" id="pfe-img"></section>
      <h2>🧑‍🚀 About me</h2><div class="panel pfe-me" id="pfe-me"></div>
      <h2>🌍 My impact projects</h2><div id="pfe-list"></div>
      <div class="panel pfe-spark"><h3>🎲 Need a spark?</h3><p id="pfe-sparktxt">Great projects start with one person and one everyday annoyance.</p><div class="row"><button class="btn soft small" id="pfe-roll">Spark an idea</button><button class="btn small" id="pfe-use" hidden>Start a project from this spark</button></div></div>
      <h2>💎 Wisdom to show off</h2><p>Mistakes you learned from are worth showing. Pick up to three gems from your <a href="journey.html">Wisdom Book</a>.</p><div id="pfe-gems"></div>
      <label class="pfe-check"><input type="checkbox" id="pfe-quest"> <span>Show my Code Quest progress (cases cracked, mysteries solved) on my showcase</span></label>
      <h2>🧰 Keep it safe</h2><p>Your portfolio lives in this browser only. Download a backup now and then, especially before changing device.</p>
      <div class="row"><button class="btn soft small" id="pf-backup">⬇ Download a backup</button><label class="btn soft small" style="cursor:pointer">⬆ Restore a backup<input type="file" id="pf-restore" accept="application/json,.json" hidden></label><button class="btn danger small" id="pf-wipe">Delete my portfolio</button></div>
      ${window.ENDORSE_OPEN ? `<p class="pfe-hint" style="margin-top:14px">🎓 Would you like your work endorsed with a certificate? It is optional, and it starts at <a href="endorse.html">the Endorsement Desk</a>.</p>` : ''}
    </div>`;
    $('#pfe-img').addEventListener('error', e => e.target.remove());
    // about me
    const me = $('#pfe-me');
    const av = h('div', { class: 'pfe-icons', role: 'group', 'aria-label': 'My avatar' });
    AVATARS.forEach(e => av.append(h('button', { type: 'button', class: db.me.avatar === e ? 'sel' : '', 'aria-pressed': String(db.me.avatar === e), 'aria-label': 'Avatar ' + e, onclick: ev => { db.me.avatar = e; $$('button', av).forEach(b => { b.classList.remove('sel'); b.setAttribute('aria-pressed', 'false'); }); ev.currentTarget.classList.add('sel'); ev.currentTarget.setAttribute('aria-pressed', 'true'); save(); } }, e)));
    const th = h('div', { class: 'pfe-themes', role: 'group', 'aria-label': 'Colour theme' });
    THEMES.forEach(([val, name]) => th.append(h('button', { type: 'button', class: 'pf-sw pf-t-' + val + (db.me.theme === val ? ' sel' : ''), 'aria-pressed': String(db.me.theme === val), onclick: ev => { db.me.theme = val; $$('button', th).forEach(b => { b.classList.remove('sel'); b.setAttribute('aria-pressed', 'false'); }); ev.currentTarget.classList.add('sel'); ev.currentTarget.setAttribute('aria-pressed', 'true'); save(); } }, name)));
    me.append(field('My name or nickname', text(db.me, 'name', 40, 'e.g. Mira')), field('I use code to…', text(db.me, 'tagline', 120, 'e.g. I use code to make everyday life easier for older people')),
      field('A few lines about me', area(db.me, 'about', 400, 'What do you care about? What kind of problems do you love solving?')), field('My avatar', av), field('My colours', th));
    // projects
    const list = $('#pfe-list');
    const drawList = () => {
      list.innerHTML = '';
      if (!db.projects.length) { list.append(h('div', { class: 'pf-empty', html: '<h3>No projects yet. That changes today 🌱</h3><p>Think of one person whose day you could make a little easier, then press <b>New impact project</b>.</p>' })); return; }
      db.projects.forEach((p, i) => {
        const ch = chapters(p), st = STATUS.find(s => s[0] === p.status);
        const card = h('div', { class: 'pfe-card' + (p.featured ? ' feat' : '') });
        card.innerHTML = `<div class="pfe-ci" aria-hidden="true">${p.emoji}</div><div class="pfe-cb"><h3>${esc(p.title || 'Untitled project')}</h3><p>${filled(p.forWho) ? 'For ' + esc(p.forWho) + ' · ' : ''}${st[1]}</p><div class="pfe-meter small">${ch.map(c => `<i class="${c ? 'on' : ''}"></i>`).join('')}<b>${ch.filter(Boolean).length} of 5 chapters told</b></div></div>`;
        const acts = h('div', { class: 'pfe-ca' },
          h('button', { class: 'btn small', onclick: () => { step = Math.min(4, ch.indexOf(false) < 0 ? 0 : ch.indexOf(false)); drawEditor(root, p); window.scrollTo(0, 0); } }, '✏️ Edit'),
          h('button', { class: 'btn soft small', 'aria-pressed': String(p.featured), title: 'Show this one first, as your proudest work', onclick: () => { const v = !p.featured; db.projects.forEach(x => { x.featured = false; }); p.featured = v; saveNow(); drawList(); } }, p.featured ? '★ Proudest' : '☆ Make proudest'),
          h('button', { class: 'btn soft small', onclick: () => { if (confirm('Delete “' + (p.title || 'Untitled project') + '”? This cannot be undone.')) { db.projects.splice(i, 1); saveNow(); drawList(); } } }, '🗑 Delete'));
        card.append(acts); list.append(card);
      });
    };
    drawList();
    const start = seed => { if (db.projects.length >= 12) { toast('Twelve projects is the limit. Delete one to add another.'); return; } const p = Object.assign(blankProject(), seed || {}); db.projects.unshift(p); saveNow(); step = 0; track('event/portfolio/new', 'Portfolio: new project'); drawEditor(root, p); window.scrollTo(0, 0); };
    $('#pf-new').onclick = () => start();
    // spark
    let spark = null;
    $('#pfe-roll').onclick = () => {
      const who = SPARK_WHO[Math.floor(Math.random() * SPARK_WHO.length)], pain = SPARK_PAIN[Math.floor(Math.random() * SPARK_PAIN.length)], m = MODS().find(x => x.id === pain[1]);
      spark = { forWho: who, problem: 'This person ' + pain[0] + '.', lands: m ? [m.id] : [] };
      $('#pfe-sparktxt').innerHTML = `Could you help <b>${esc(who)}</b> who <b>${esc(pain[0])}</b>?${m ? ` Ideas from <a href="module.html?m=${m.id}">${m.emoji} ${esc(m.land)}</a> might come in handy.` : ''} Go and ask them about it first: the real problem is often a surprise.`;
      $('#pfe-use').hidden = false;
    };
    $('#pfe-use').onclick = () => spark && start(spark);
    // gems
    const gems = $('#pfe-gems');
    if (!gemsAll.length) gems.append(h('p', { class: 'pfe-hint' }, 'No gems yet. Every slip in a Code Quest activity becomes one, so go and make some glorious mistakes.'));
    else {
      const isSel = g => db.picks.gems.some(x => x.text === g.text);
      const wrap = h('div', { class: 'pfe-gemlist' });
      gemsAll.slice(-40).reverse().forEach(g => {
        const b = h('button', { type: 'button', class: 'pfe-gem' + (isSel(g) ? ' sel' : ''), 'aria-pressed': String(isSel(g)) }, h('b', {}, '💎 ' + g.title), g.text);
        b.onclick = () => { const i = db.picks.gems.findIndex(x => x.text === g.text); if (i >= 0) db.picks.gems.splice(i, 1); else if (db.picks.gems.length >= 3) { toast('Three gems at most. Tap one to swap it out.'); return; } else db.picks.gems.push({ title: g.title.slice(0, 120), text: g.text.slice(0, 320) }); b.classList.toggle('sel', i < 0); b.setAttribute('aria-pressed', String(i < 0)); save(); };
        wrap.append(b);
      });
      gems.append(wrap);
    }
    const qc = $('#pfe-quest'); qc.checked = db.picks.showQuest; qc.onchange = () => { db.picks.showQuest = qc.checked; save(); };
    // backup
    $('#pf-backup').onclick = () => { download(fileName(db) + '-portfolio-backup.json', JSON.stringify(db), 'application/json'); toast('Backup saved'); };
    $('#pf-restore').onchange = e => { const f = e.target.files[0]; if (!f) return; f.text().then(t => { const d = clean(JSON.parse(t)); if (!d.projects.length && !filled(d.me.name)) throw new Error('empty'); if (db.projects.length && !confirm('Replace the portfolio in this browser with the backup?')) return; db = d; db.quest = null; saveNow(); drawHome(root); toast('Portfolio restored 🎉'); }).catch(() => toast('That file is not a portfolio backup.')); };
    $('#pf-wipe').onclick = () => { if (confirm('Delete your whole portfolio from this browser? This cannot be undone.')) { db = clean({}); saveNow(); drawHome(root); toast('Portfolio deleted'); } };
  }

  /* ---------- start ---------- */
  function route() {
    const root = $('#app'); ensureCss(); saveNow();
    const hash = location.hash.slice(1);
    document.body.classList.toggle('pf-viewing', hash === 'show' || hash.startsWith('s='));
    if (hash.startsWith('s=')) drawShared(root, hash.slice(2));
    else if (hash === 'show') drawShow(root);
    else drawHome(root);
    window.scrollTo(0, 0);
  }
  window.Portfolio = { init() { route(); window.addEventListener('hashchange', route); }, _clean: clean, _show: showHTML, _encode: encodeShare, _decode: decodeShare, _page: pageFile, get db() { return db; } };
})();
