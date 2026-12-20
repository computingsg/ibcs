/* Brings the picture glossary into the lessons.
   - Lex.strip(caseId): a row of "picture words", the glossary terms that belong to a case, each with its picture
   - Lex.link(root, caseId): turns the first mention of a glossary term in the case's prose into a tappable word
   - a pop-up card with the picture, meaning and an example, so nobody has to leave the lesson
   Needs window.GLOSSARY (content/glossary.js) and Q (js/core.js). */
(function () {
  'use strict';
  const { h, esc, $, track } = window.Q;
  const DATA = window.GLOSSARY || [];
  const byId = {}, byCase = {};
  DATA.forEach(e => { byId[e.id] = e; (byCase[e.c] = byCase[e.c] || []).push(e); });

  /* cases with no glossary terms of their own borrow the pictures that matter most to them */
  const BORROW = {
    'A1.1.3': ['central-processing-unit', 'graphics-processing-unit'],
    'A3.2.6': ['unnormalized-form', 'first-normal-form', 'second-normal-form', 'third-normal-form'],
    'A4.3.10': ['linear-regression', 'classification', 'overfitting', 'accuracy'],
    'A4.4.2': ['privacy', 'transparency', 'accountability'],
    'B1.1.3': ['decomposition', 'pattern-recognition', 'abstraction', 'algorithmic-design'],
    'B2.3.1': ['variable', 'flowchart', 'trace-table'],
    'B2.4.5': ['recursion', 'base-case', 'trace-table']
  };
  const termsOf = id => (byCase[id] || []).concat((BORROW[id] || []).map(k => byId[k]).filter(Boolean));
  const img = (e, cls) => e.p ? `<img class="${cls}" src="img/glossary/${e.id}.webp" alt="" width="480" height="480" loading="lazy" decoding="async">` : `<span class="${cls} ph" aria-hidden="true">🔤</span>`;

  /* ---------- the pop-up card ---------- */
  const SEEN = 'ibcs.glossary.seen.v1';
  let back = null;
  function open(id, from) {
    const e = byId[id]; if (!e) return;
    try { const s = JSON.parse(localStorage.getItem(SEEN) || '{}'); if (!s[id]) { s[id] = Date.now(); localStorage.setItem(SEEN, JSON.stringify(s)); track('event/glossary/' + id, 'Glossary (in lesson): ' + e.t); } } catch (x) {}
    let m = $('#lex');
    if (!m) {
      m = h('div', { class: 'modal lex', id: 'lex', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'lex-t', onclick: ev => { if (ev.target === m) close(); } }, h('div', { class: 'box' }));
      document.body.append(m);
      document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && m.classList.contains('on')) close(); });
    }
    back = from || document.activeElement;
    $('.box', m).innerHTML = `${img(e, 'lex-pic')}<div class="lex-txt"><small>Picture glossary · ${esc(e.c)}</small><h2 id="lex-t">${esc(e.t)}</h2><p class="lex-d">${e.d}</p>${e.x ? `<p>${e.x}</p>` : ''}${e.e ? `<p class="lex-e"><b>For example:</b> ${e.e}</p>` : ''}</div>
      <div class="row lex-row"><a class="btn soft small" href="glossary.html#term-${e.id}">Open in the glossary →</a><button class="btn small" type="button">Got it 👍</button></div>`;
    $('button', m).onclick = close;
    m.classList.add('on'); $('button', m).focus();
  }
  function close() { const m = $('#lex'); if (m) m.classList.remove('on'); if (back && back.focus) back.focus(); }

  /* ---------- picture words for one case ---------- */
  function strip(caseId) {
    const list = termsOf(caseId); if (!list.length) return null;
    const own = (byCase[caseId] || []).length;
    const sec = h('section', { class: 'picwords', 'aria-label': 'Picture words for this case' });
    sec.innerHTML = `<h3>🖼️ Picture words <small>${own ? 'the key words of this case' : 'words this case leans on'}. Tap one to see what it means.</small></h3><div class="pw-row">${list.map(e => `<button type="button" class="pw" data-term="${e.id}">${img(e, 'pw-img')}<span>${esc(e.t)}</span></button>`).join('')}</div>`;
    sec.addEventListener('click', ev => { const b = ev.target.closest('.pw'); if (b) open(b.dataset.term, b); });
    return sec;
  }

  /* ---------- tappable words in the prose ---------- */
  // everyday words that are also glossary terms: only linked inside their own case
  const COMMON = new Set('agent array attribute bit byte casting class collision commit composition constraint difference durability function gateway library list method node object parameter peek pop push precision privacy process recall replication portability selection sensor set stack starvation string switch table union view variable accuracy transparency sampling anomaly entity intersection modality queue subset packet accountability'.split(' '));
  // single words that mean the same thing in every land: linked anywhere
  const SAFE = new Set('ascii https unicode hexadecimal compiler interpreter bytecode encryption firewall malware phishing router modem bandwidth overfitting underfitting backpropagation perceptron flowchart debugging breakpoint subnetting polymorphism recursion quicksort pipelining multitasking deadlock thrashing denormalization concatenation instantiation'.split(' '));
  const ANYWHERE2 = new Set(['OS', 'ML']);   // two-letter short forms that are safe outside their own quest
  const esc1 = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/-|–/g, '[–-]');
  const reEsc = s => s.split(/\s+/).map(esc1).join('\\s+');                                   // keeps capitals as written
  const ci = s => s.split(/\s+/).map(w => esc1(w).replace(/[a-zA-Z]/g, c => '[' + c.toLowerCase() + c.toUpperCase() + ']')).join('\\s+');
  const firstCi = s => s.replace(/^[a-zA-Z]/, c => '[' + c.toLowerCase() + c.toUpperCase() + ']');
  const baseCount = {};
  const parts = DATA.map(e => {
    const m = /^(.*?)\s*\(([^)]+)\)\s*(.*)$/.exec(e.t);
    const abbr = m && /^[A-Za-z0-9-]{2,6}$/.test(m[2]) && /[A-Z]/.test(m[2]) ? m[2] : null;
    const base = (m ? (m[1] + ' ' + m[3]).trim() : e.t).trim(), k = base.toLowerCase();
    baseCount[k] = (baseCount[k] || 0) + 1;
    return { e, base, k, abbr, tail: m && abbr ? m[3].trim() : '' };
  });
  const forms = [];
  parts.forEach(p => {
    const caps = /^[A-Z0-9 ]+$/.test(p.base), single = !/[\s–-]/.test(p.base), mod = p.e.c.slice(0, 2), quest = p.e.c.split('.').slice(0, 2).join('.');
    const common = COMMON.has(p.k), dup = baseCount[p.k] > 1;
    // where may this term be linked when the case is not its own?  'all' | 'mod' | 'quest' | 'own'
    const reach = common ? 'own' : dup ? 'mod' : caps ? (SAFE.has(p.k) ? 'all' : 'mod') : single ? (SAFE.has(p.k) ? 'all' : 'mod') : 'all';
    const add = (re, reach, len, extra) => forms.push(Object.assign({ e: p.e, re, reach, len, mod, quest, common }, extra || {}));
    add(caps ? reEsc(p.base) : single ? firstCi(reEsc(p.base.toLowerCase())) + '(?:s|es)?' : ci(p.base) + '(?:s|es)?', reach, p.base.length);
    if (p.abbr) {
      const two = p.abbr.length === 2, r = two ? (ANYWHERE2.has(p.abbr) ? 'all' : 'quest') : 'all';
      if (p.tail) add(reEsc(p.abbr) + '\\s+' + ci(p.tail) + '(?:s|es)?', 'all', p.abbr.length + p.tail.length + 1);
      add(reEsc(p.abbr) + (two ? '' : 's?'), r, p.abbr.length);
    }
  });
  forms.sort((a, b) => b.len - a.len);
  const SKIP = '.act, .slot, .mystrip, .cluecard, .picwords, a, code, pre, button, h1, h2, h3, h4, svg, summary, .who, th, .rt, .src, .lp, textarea, input, label';
  const EMPH = 'b, strong, dt, dfn, em';
  const skip = el => !!el.closest(SKIP) || el.matches('.clue > b:first-child');

  function link(root, caseId) {
    const mod = caseId.slice(0, 2), quest = caseId.split('.').slice(0, 2).join('.'), borrowed = BORROW[caseId] || [];
    const isOwn = f => f.e.c === caseId || borrowed.includes(f.e.id);
    const pats = forms.filter(f => isOwn(f) || f.reach === 'all' || (f.reach === 'mod' && f.mod === mod) || (f.reach === 'quest' && f.quest === quest));
    if (!pats.length) return 0;
    const big = new RegExp(pats.map(p => '(' + p.re + ')').join('|'), 'g');
    const sets = { body: new Set(), sl: new Set(), hl: new Set() };
    let other = 0, made = 0;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => (n.nodeValue.trim().length > 1 && n.parentElement && !skip(n.parentElement)) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT });
    const all = []; while (walker.nextNode()) all.push(walker.currentNode);
    const emph = n => !!n.parentElement.closest(EMPH);
    // words in bold are where a term is introduced, so they get first pick
    const run = (node, strong) => {
      const pe = node.parentElement, where = pe.closest('.v-hl') ? 'hl' : pe.closest('.v-sl') ? 'sl' : 'body', set = sets[where];
      const text = node.nodeValue; let last = 0, frag = null, m;
      big.lastIndex = 0;
      while ((m = big.exec(text))) {
        let k = 1; while (m[k] == null) k++;
        const p = pats[k - 1], id = p.e.id, own = isOwn(p);
        const before = text[m.index - 1], after = text[m.index + m[0].length];
        if ((before && /[\w’'–-]/.test(before)) || (after && /\w/.test(after))) continue;
        if (set.has(id) || (!own && where === 'body' && other >= 8)) continue;
        // an everyday word with a capital ("Bit", "Set up…") is only the term when it is in bold
        if (p.common && /^[A-Z]/.test(m[0]) && (!strong || id === 'bit')) continue;
        set.add(id); if (!own && where === 'body') other++;
        frag = frag || document.createDocumentFragment();
        frag.append(text.slice(last, m.index), h('a', { class: 'gl', href: 'glossary.html#term-' + id, 'data-term': id, title: 'What does this mean?' }, m[0]));
        last = m.index + m[0].length; made++;
      }
      if (frag) { frag.append(text.slice(last)); node.replaceWith(frag); }
    };
    const bold = all.filter(emph), plain = all.filter(n => !emph(n));
    bold.forEach(n => run(n, true)); plain.forEach(n => run(n, false));
    if (!root.dataset.lex) { root.dataset.lex = '1'; root.addEventListener('click', ev => { const a = ev.target.closest('a.gl'); if (a && byId[a.dataset.term]) { ev.preventDefault(); open(a.dataset.term, a); } }); }
    return made;
  }

  window.Lex = { strip, link, open, termsOf };
})();
