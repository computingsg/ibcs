/* The reviewer page: opens an evidence pack safely.
   An evidence pack is a zip built on the learner's own device, and anyone can send one, so everything in it is untrusted.
   Rules this file keeps:
     1. The web pages inside a pack (index.html, portfolio/index.html) are never opened or shown.
     2. The report is rebuilt here from the pack's data files. Every word goes in with textContent; this file never uses innerHTML.
     3. Every file is checked against the fingerprint (SHA-256) written in the pack's manifest.
     4. Pictures, sound and video are shown only when their first bytes say what they are; anything else is listed by name and size.
     5. Links are shown as text. Nothing is fetched: the page's security policy allows no network access at all. */
(() => {
  'use strict';
  const MAX_ZIP = 30 * 1024 * 1024, MAX_ENTRIES = 400, MAX_TEXT = 60000, MAX_NODES = 1500;
  const SITE = 'https://computing.sg/ibcs/';
  /* Process-trail thresholds. They only decide what a reviewer is asked to look at; none of them is proof of anything. */
  const TRAIL = { burst: 12, cleanRun: 25, bigPaste: 200, cleanLabs: 4 };
  const LANDS = ['A1', 'A2', 'A3', 'A4', 'B1', 'B2', 'B3', 'B4'];
  const $ = s => document.querySelector(s);

  /* ---------- building the page without innerHTML ---------- */
  function el(tag, attrs, ...kids) {
    const e = document.createElement(tag);
    for (const k in (attrs || {})) {
      const v = attrs[k];
      if (v == null || v === false) continue;
      if (k === 'class') e.className = v;
      else if (k === 'text') e.textContent = v;
      else if (k === 'on') for (const ev in v) e.addEventListener(ev, v[ev]);
      else e.setAttribute(k, v === true ? '' : v);
    }
    for (const c of kids.flat(Infinity)) if (c != null && c !== false) e.append(c.nodeType ? c : document.createTextNode(String(c)));
    return e;
  }
  const str = v => (v == null ? '' : typeof v === 'string' ? v : typeof v === 'number' || typeof v === 'boolean' ? String(v) : '');
  const arr = v => (Array.isArray(v) ? v : []);
  const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
  const yes = v => (v === true ? 'Yes' : v === false ? 'No' : 'Not answered');
  const mb = n => (n >= 1048576 ? (n / 1048576).toFixed(1) + ' MB' : n >= 1024 ? Math.round(n / 1024) + ' KB' : n + ' bytes');
  const norm = s => str(s).trim().replace(/\s+/g, ' ').toLowerCase();
  const sgt = new Intl.DateTimeFormat('en-SG', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Singapore' });
  function when(v) {
    const s = str(v); if (!s) return 'Not given';
    const d = new Date(s);
    return isNaN(d) ? s : sgt.format(d) + ' SGT';
  }
  const hex = buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
  const sha = async bytes => hex(await crypto.subtle.digest('SHA-256', bytes));
  const utf8 = new TextDecoder('utf-8');
  const textOf = bytes => utf8.decode(bytes);
  const clip = (s, n) => (s.length > n ? s.slice(0, n) + '\n… (' + (s.length - n) + ' more characters not shown)' : s);

  /* ---------- reading the zip ---------- */
  /* A real pack stores its files without compression, so only stored entries are opened. */
  function readZip(buf) {
    const u8 = new Uint8Array(buf), dv = new DataView(buf);
    if (u8.length < 22) throw new Error('That file is too small to be an evidence pack.');
    let e = -1;
    for (let i = u8.length - 22, stop = Math.max(0, u8.length - 22 - 65535); i >= stop; i--) if (dv.getUint32(i, true) === 0x06054b50) { e = i; break; }
    if (e < 0) throw new Error('That file is not a zip, so it is not an evidence pack.');
    const n = dv.getUint16(e + 10, true), csize = dv.getUint32(e + 12, true), coff = dv.getUint32(e + 16, true);
    if (n > MAX_ENTRIES) throw new Error('That zip holds ' + n + ' files. A real pack holds far fewer, so it was not opened.');
    if (coff + csize > e) throw new Error('That zip is damaged: its file list does not fit inside the file.');
    const out = []; let p = coff;
    for (let k = 0; k < n; k++) {
      if (p + 46 > e || dv.getUint32(p, true) !== 0x02014b50) throw new Error('That zip is damaged: its file list cannot be read.');
      const method = dv.getUint16(p + 10, true), csz = dv.getUint32(p + 20, true), usz = dv.getUint32(p + 24, true);
      const nl = dv.getUint16(p + 28, true), xl = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), lo = dv.getUint32(p + 42, true);
      if (p + 46 + nl > e) throw new Error('That zip is damaged: a file name runs past the end.');
      const name = textOf(u8.subarray(p + 46, p + 46 + nl));
      p += 46 + nl + xl + cl;
      let bytes = null, problem = '';
      if (lo + 30 > coff || dv.getUint32(lo, true) !== 0x04034b50) problem = 'damaged';
      else {
        const start = lo + 30 + dv.getUint16(lo + 26, true) + dv.getUint16(lo + 28, true);
        if (method !== 0) problem = 'compressed';
        else if (csz !== usz || start + usz > coff) problem = 'damaged';
        else bytes = u8.subarray(start, start + usz);
      }
      out.push({ name, bytes, size: usz, problem });
    }
    return out;
  }
  const safePath = n => n.length > 0 && n.length <= 200 && !/[\u0000-\u001f\\]/.test(n) && !n.startsWith('/') && !n.split('/').some(s => s === '..' || s === '.' || s === '');

  /* ---------- what a file really is, from its first bytes ---------- */
  function sniff(b) {
    const at = (i, s) => { for (let k = 0; k < s.length; k++) if (b[i + k] !== s.charCodeAt(k)) return false; return true; };
    if (!b || b.length < 12) return null;
    if (b[0] === 0x89 && at(1, 'PNG')) return { kind: 'image', mime: 'image/png' };
    if (b[0] === 0xFF && b[1] === 0xD8 && b[2] === 0xFF) return { kind: 'image', mime: 'image/jpeg' };
    if (at(0, 'GIF8')) return { kind: 'image', mime: 'image/gif' };
    if (at(0, 'RIFF') && at(8, 'WEBP')) return { kind: 'image', mime: 'image/webp' };
    if (at(0, 'RIFF') && at(8, 'WAVE')) return { kind: 'audio', mime: 'audio/wav' };
    if (b[0] === 0x1A && b[1] === 0x45 && b[2] === 0xDF && b[3] === 0xA3) return { kind: 'av', mime: 'webm' };
    if (at(4, 'ftyp')) return { kind: 'av', mime: 'mp4' };
    if (at(0, 'OggS')) return { kind: 'av', mime: 'ogg' };
    if (at(0, 'ID3') || (b[0] === 0xFF && (b[1] & 0xE0) === 0xE0)) return { kind: 'audio', mime: 'audio/mpeg' };
    return null;
  }

  /* a picture embedded in data as a base64 data: URL, turned back into bytes (or null) */
  function dataUrlBytes(u) {
    const m = /^data:image\/[a-z0-9.+-]+;base64,([A-Za-z0-9+/=]+)$/.exec(str(u));
    if (!m || m[1].length > 12 * 1024 * 1024) return null;
    try { const bin = atob(m[1]), b = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) b[i] = bin.charCodeAt(i); return b; } catch (e) { return null; }
  }

  /* ---------- small display helpers ---------- */
  const section = (title, ...kids) => el('section', { class: 'rv-sec' }, el('h2', { text: title }), kids);
  const note = (text, cls) => el('p', { class: 'rv-note' + (cls ? ' ' + cls : ''), text });
  function kv(rows) {
    const dl = el('dl', { class: 'rv-kv' });
    rows.forEach(([k, v]) => { if (v == null || v === '') return; dl.append(el('dt', { text: k }), el('dd', {}, v)); });
    return dl;
  }
  function table(heads, rows) {
    if (!rows.length) return null;
    return el('div', { class: 'rv-scroll' }, el('table', {},
      el('thead', {}, el('tr', {}, heads.map(h => el('th', { text: h })))),
      el('tbody', {}, rows.map(r => el('tr', {}, r.map(c => el('td', {}, c == null ? '' : c)))))));
  }
  const quote = t => el('blockquote', { class: 'rv-q', text: str(t) });
  /* a link is shown as text only, and only when it is https */
  function linkText(u) {
    const s = str(u).trim();
    let ok = false;
    try { ok = new URL(s).protocol === 'https:'; } catch (e) {}
    return ok ? el('code', { class: 'rv-url', text: s, title: 'Shown as text on purpose. Copy it only if you choose to visit it.' }) : el('span', { class: 'rv-muted', text: s ? '(not an https link, so not shown)' : 'Not given' });
  }
  /* any JSON value, shown as plain text in nested lists */
  function tree(v, budget, depth) {
    budget = budget || { n: 0 }; depth = depth || 0;
    if (++budget.n > MAX_NODES) return el('span', { class: 'rv-muted', text: '… (more not shown)' });
    if (v == null || v === '') return el('span', { class: 'rv-muted', text: 'Not given' });
    if (typeof v === 'string') return el('span', { text: v.length > 600 ? v.slice(0, 600) + '… (' + (v.length - 600) + ' more characters)' : v });
    if (typeof v !== 'object') return el('span', { text: String(v) });
    if (depth > 7) return el('span', { class: 'rv-muted', text: '… (nested too deeply to show)' });
    if (Array.isArray(v)) {
      if (!v.length) return el('span', { class: 'rv-muted', text: 'none' });
      if (v.every(x => x == null || typeof x !== 'object')) return el('span', { text: v.map(x => String(x)).join(', ') });
      return el('ol', { class: 'rv-tree' }, v.map(x => el('li', {}, tree(x, budget, depth + 1))));
    }
    const keys = Object.keys(v);
    if (!keys.length) return el('span', { class: 'rv-muted', text: 'none' });
    return el('ul', { class: 'rv-tree' }, keys.map(k => el('li', {}, el('b', { text: k + ': ' }), tree(v[k], budget, depth + 1))));
  }

  /* ---------- opening a pack ---------- */
  let urls = [];
  const out = () => $('#rv-out');
  function fail(msg) { out().replaceChildren(el('div', { class: 'rv-flag bad', role: 'alert' }, el('b', { text: 'This file was not opened. ' }), msg)); }

  async function open(file) {
    urls.forEach(u => URL.revokeObjectURL(u)); urls = [];
    out().replaceChildren(el('p', { class: 'rv-note', text: 'Checking ' + file.name + ' …' }));
    if (!crypto.subtle) return fail('This browser cannot check fingerprints here. Open this page over https in a current browser.');
    if (file.size > MAX_ZIP) return fail('It is ' + mb(file.size) + '. A pack is never larger than about 24 MB.');
    let buf, entries;
    try { buf = await file.arrayBuffer(); entries = readZip(buf); } catch (e) { return fail(e.message || 'It could not be read.'); }
    const zipSha = await sha(buf);

    const flags = [];
    const flag = (level, text) => flags.push({ level, text });
    const files = new Map();
    for (const en of entries) {
      if (en.name.endsWith('/')) continue;
      if (!safePath(en.name)) { flag('bad', 'A file has an unsafe name and was not opened: ' + en.name.slice(0, 120)); continue; }
      if (files.has(en.name)) { flag('bad', 'Two files share the name ' + en.name + '. Only the first was read.'); continue; }
      files.set(en.name, en);
    }
    const some = list => list.slice(0, 3).join(', ') + (list.length > 3 ? ' and ' + (list.length - 3) + ' more' : '');
    const squeezed = [...files.values()].filter(f => f.problem === 'compressed').map(f => f.name), broken = [...files.values()].filter(f => f.problem === 'damaged').map(f => f.name);
    if (squeezed.length) flag('bad', squeezed.length + ' file(s) are compressed and were not opened: ' + some(squeezed) + '. A pack built by the site is never compressed, so this zip was repacked by someone. Ask for the original file.');
    if (broken.length) flag('bad', broken.length + ' file(s) are damaged and were not opened: ' + some(broken) + '.');
    const bytesOf = p => { const f = files.get(p); return f && f.bytes ? f.bytes : null; };
    const json = p => { const b = bytesOf(p); if (!b) return null; try { return JSON.parse(textOf(b)); } catch (e) { flag('bad', p + ' is not valid data and could not be read.'); return null; } };

    /* fingerprints */
    const man = obj(json('manifest.json'));
    const listed = arr(man.files).map(obj);
    const checks = [];
    if (!files.has('manifest.json')) flag('bad', 'There is no manifest.json, so this is not a pack built by the site and nothing in it can be verified.');
    else if (man.format !== 'ibcs-evidence-pack') flag('bad', 'The manifest does not describe an evidence pack.');
    const seen = new Set(['manifest.json']);
    for (const f of listed) {
      const p = str(f.path); seen.add(p);
      const b = bytesOf(p);
      let state = 'ok';
      if (!files.has(p)) state = 'missing';
      else if (!b) state = 'unreadable';
      else if (b.length !== f.bytes || (await sha(b)) !== str(f.sha256).toLowerCase()) state = 'changed';
      checks.push({ path: p, bytes: b ? b.length : f.bytes, state });
    }
    for (const p of files.keys()) if (!seen.has(p)) checks.push({ path: p, bytes: files.get(p).size, state: 'extra' });
    const count = s => checks.filter(c => c.state === s).length;
    if (count('changed')) flag('bad', count('changed') + ' file(s) do not match their fingerprint. The pack was changed after it was built.');
    if (count('missing')) flag('bad', count('missing') + ' file(s) named in the manifest are missing from the zip.');
    if (count('extra')) flag('warn', count('extra') + ' file(s) are in the zip but not in the manifest. They were added after the pack was built and are not shown.');
    const trusted = p => { const c = checks.find(x => x.path === p); return !!c && c.state === 'ok'; };
    const data = p => (trusted(p) ? json(p) : null);

    const decl = obj(data('declaration.json')), id = obj(data('identity.json')), hasId = trusted('identity.json');
    const signed = man.signed === true;
    if (files.has('manifest.json') && man.format === 'ibcs-evidence-pack') {
      if (str(man.site) !== SITE) flag('warn', 'The pack says it was built on a different site: ' + (str(man.site) || 'none given') + '.');
      const built = new Date(str(man.built));
      if (isNaN(built)) flag('warn', 'The pack has no readable build time.');
      else if (built.getTime() > Date.now() + 864e5) flag('warn', 'The build time is in the future. The learner’s device clock may be wrong.');
      if (!signed) flag('warn', 'This is a personal record, not a signed pack. Only a signed pack can be endorsed.');
      else {
        if (!hasId) flag('bad', 'The pack says it is signed but has no readable identity details.');
        if (decl.signed !== true) flag('bad', 'The pack says it is signed but the declaration is not.');
        const st = arr(decl.statements);
        if (!st.length || !st.every(s => obj(s).agreed === true)) flag('bad', 'Not every integrity statement is marked as agreed.');
        if (hasId && norm(decl.signedName) !== norm(id.name)) flag('warn', 'The signature (“' + str(decl.signedName) + '”) is not the same as the name given (“' + str(id.name) + '”).');
        if (hasId && id.consent !== true) flag('bad', 'The learner did not tick the consent box for ComputingSG to use these details.');
        const age = Number(id.age);
        if (hasId && !(age >= 5 && age <= 99)) flag('warn', 'The age given is not a sensible number.');
        if (hasId && age < 13 && !(obj(id.guardian).consent === true && str(obj(id.guardian).name).trim())) flag('bad', 'The learner is under 13 and there is no parent or guardian consent.');
        const sa = new Date(str(decl.signedAt));
        if (!isNaN(sa) && !isNaN(built) && Math.abs(sa - built) > 10 * 60000) flag('warn', 'The pledge was signed at a different time from when the pack was built.');
      }
      const ai = obj(decl.ai), uses = arr(ai.uses).map(obj);
      if (ai.used === 'yes' && !uses.length) flag('warn', 'The learner says AI was used but declared no details.');
      if (ai.used !== 'yes' && ai.used !== 'no') flag('warn', 'The learner did not say whether AI was used.');
      if (uses.some(u => u.share === 'most')) flag('warn', 'The learner declares that AI produced most of at least one piece of work. Ask them to explain that work in their own words.');
    }
    /* ---------- the process trail: hints for the reviewer, never proof ---------- */
    const num = v => (typeof v === 'number' && isFinite(v) && v >= 0 ? v : null);
    const span = n => (n < 90 ? Math.round(n) + ' seconds' : n < 5400 ? Math.round(n / 60) + ' minutes' : (n / 3600).toFixed(1) + ' hours');
    const tActs = arr(obj(data('record/progress.json')).activities).map(obj), tLabs = arr(data('record/labs.json')).map(obj);
    const tracked = tActs.filter(a => num(a.secondsToFinish) !== null);
    const secs = tracked.map(a => a.secondsToFinish).sort((a, b) => a - b);
    const median = secs.length ? secs[Math.floor((secs.length - 1) / 2)] : null;
    const wrongTotal = tracked.reduce((n, a) => n + (num(a.triesNotRightYet) || 0), 0);
    const retried = tracked.filter(a => (num(a.triesNotRightYet) || 0) > 0).length;
    const doneAt = tActs.map(a => new Date(str(a.completed)).getTime()).filter(t => !isNaN(t)).sort((a, b) => a - b);
    let burst = 0;
    for (let i = 0, j = 0; i < doneAt.length; i++) { while (doneAt[i] - doneAt[j] > 180000) j++; burst = Math.max(burst, i - j + 1); }
    const autoN = tActs.filter(a => a.automatedBrowser === true).length;
    const resetN = tActs.reduce((n, a) => n + (num(a.resets) || 0), 0);
    const odd = tracked.filter(a => { const o = new Date(str(a.firstShown)).getTime(), c = new Date(str(a.completed)).getTime(); return isNaN(o) || isNaN(c) || c < o || Math.abs((c - o) / 1000 - a.secondsToFinish) > 5; }).length;
    const labTrail = tLabs.map(l => {
      const sizes = arr(l.codeSizeAtEachRun).map(num).filter(n => n !== null), base = obj(l.starterSize);
      const pastes = arr(l.pastes).map(obj).map(x => ({ n: num(x.characters) || 0, r: num(x.beforeRun) || 0 }));
      const start = [base[str(l.passedIn)], base.py, base.java].map(num).find(n => n !== null);
      /* a paste can be tried with Run before it is checked: it still counts as "just before the pass" when the code kept its size in between */
      const firstRun = (num(l.runs) || sizes.length) - sizes.length + 1;
      const sameSince = (a, b) => { if (a === b) return true; const s = sizes.slice(a - firstRun, b - firstRun + 1); return a >= firstRun && s.length === b - a + 1 && s.every(x => x === s[0]); };
      const passRun = num(l.passedOnRun), big = pastes.filter(x => x.n >= TRAIL.bigPaste);
      return { l, sizes, pastes, start: start === undefined ? null : start, passRun, passed: !!str(l.missionComplete), pastePass: passRun ? big.filter(x => x.r <= passRun && sameSince(x.r, passRun)).sort((a, b) => b.n - a.n)[0] || null : null, has: sizes.length > 0 || pastes.length > 0 };
    });
    const labName = l => str(l.title) || str(l.id);
    const trailFlags = [];
    const tflag = text => { trailFlags.push(text); flag('warn', text); };
    const plural = (n, one, many) => n + ' ' + (n === 1 ? one : many);
    if (autoN) tflag(plural(autoN, 'activity was', 'activities were') + ' finished in a browser that said software was driving it. Ordinary browsers and screen readers do not say this.');
    if (odd) tflag('The timings in the process trail do not agree with each other for ' + plural(odd, 'activity', 'activities') + '. The record may have been edited by hand.');
    if (burst >= TRAIL.burst) tflag('At the fastest point, ' + burst + ' activities were finished within three minutes.');
    if (tracked.length >= TRAIL.cleanRun && wrongTotal === 0) tflag('None of ' + tracked.length + ' tracked activities had a single try that was not right. A careful learner manages that for a few activities; across this many it is unusual.');
    const pasted = labTrail.filter(x => x.pastePass);
    if (pasted.length) tflag('In ' + plural(pasted.length, 'code lab', 'code labs') + ', a large block was pasted in just before the run that passed: ' + some(pasted.map(x => labName(x.l) + ' (about ' + x.pastePass.n + ' characters)')) + '.');
    const passedLabs = labTrail.filter(x => x.passed);
    if (passedLabs.length >= TRAIL.cleanLabs && passedLabs.every(x => x.passRun === 1 && !(num(x.l.runsWithError) > 0))) tflag('All ' + passedLabs.length + ' completed code labs passed on the very first run, with no error along the way.');

    /* which certificate this pack can reach */
    const claimKeys = arr(man.claims).map(str), okPack = files.has('manifest.json') && man.format === 'ibcs-evidence-pack';
    const aiUses = arr(obj(decl.ai).uses).map(obj);
    const liveWhy = [];
    if (claimKeys.some(k => /impact/i.test(k))) liveWhy.push('The claim includes an impact project.');
    if (LANDS.every(k => claimKeys.some(c => c === k || c.startsWith(k + ' ')))) liveWhy.push('The claim covers all eight lands.');
    if (aiUses.some(u => u.share === 'most')) liveWhy.push('The learner declares that AI produced most of a piece of work.');
    if (trailFlags.length) liveWhy.push('The process trail raised ' + plural(trailFlags.length, 'point', 'points') + ' to ask about.');
    const hasBad = flags.some(f => f.level === 'bad');
    const level = !okPack || hasBad ? 'None yet. Settle the points marked in red first.'
      : !signed ? 'Record of learning only. Endorsement needs a signed pack.'
      : liveWhy.length ? 'Endorsed with live check, once the email is confirmed, the explain-back is answered and a ten-minute call is done.'
      : 'Endorsed, once the email is confirmed and the explain-back is answered.';

    const worst = flags.some(f => f.level === 'bad') ? 'bad' : flags.length ? 'warn' : 'ok';

    const picture = u => {
      const b = dataUrlBytes(u), k = b && sniff(b);
      if (!k || k.kind !== 'image') return 'A picture is attached to this project but it is not a type this page shows.';
      const url = URL.createObjectURL(new Blob([b], { type: k.mime })); urls.push(url);
      return el('img', { class: 'rv-pic', src: url, alt: 'Project picture from the portfolio' });
    };

    /* ---------- the rebuilt report ---------- */
    const kids = [];
    const head = el('section', { class: 'rv-sec rv-top ' + worst },
      el('h2', { text: worst === 'bad' ? 'Do not rely on this pack yet' : worst === 'warn' ? 'Opened, with points to check' : 'Opened. Every file matches its fingerprint' }),
      flags.length ? el('ul', { class: 'rv-flags' }, flags.map(f => el('li', { class: 'rv-flag ' + f.level, text: f.text }))) : note('No problems were found by the automatic checks. They cannot tell you whether the work is the learner’s own.'),
      kv([
        ['File', file.name + ' (' + mb(file.size) + ')'],
        ['Pack fingerprint', el('code', { class: 'rv-sha', text: zipSha })],
        ['', el('span', { class: 'rv-muted', text: 'This must equal the SHA-256 column on the submissions dashboard for the same receipt. If it differs, this is not the file the learner sent.' })],
        ['Pack ID', str(man.packId)],
        ['Kind', files.has('manifest.json') ? (signed ? 'Signed pack' : 'Personal record (unsigned)') : ''],
        ['Built', str(man.built) ? when(man.built) + ' by the learner’s device clock' + (str(man.timeZone) ? ' (device time zone ' + str(man.timeZone) + ')' : '') : ''],
        ['Path', str(man.path)],
        ['Claims', arr(man.claims).map(str).join(', ')],
        ['Can reach', okPack ? level : ''],
        ['Earlier packs', arr(man.previousPacks).map(str).join(', ')],
        ['Site version', str(man.siteVersion)]
      ]));
    kids.push(head);

    if (hasId) {
      const g = obj(id.guardian), pp = obj(id.publicPermissions), wit = arr(id.witnesses).map(obj);
      kids.push(section('About the learner',
        kv([
          ['Name', str(id.name)], ['Email', str(id.email)],
          ['Age', str(id.age) + (str(id.ageAsAt) ? ' (as at ' + str(id.ageAsAt) + ')' : '')],
          ['School', str(id.school)], ['Remarks', str(id.remarks) ? quote(id.remarks) : ''],
          ['Parent or guardian', id.guardian ? str(g.name) + ' · consent: ' + yes(g.consent) : ''],
          ['Agreed to use of details', yes(id.consent)],
          ['Name may be shown publicly', yes(pp.nameOnCertificatePage)],
          ['Work may be showcased', yes(pp.showcaseWork)]
        ]),
        wit.length ? el('div', {}, el('h3', { text: 'Witness notes' }), table(['Witness', 'Role', 'Contact', 'What they saw'], wit.map(w => [str(w.name), str(w.role), str(w.contact), str(w.saw)]))) : null));
    }

    if (trusted('declaration.json')) {
      const ai = obj(decl.ai), uses = arr(ai.uses).map(obj), help = arr(decl.otherHelp).map(obj), st = arr(decl.statements).map(obj);
      const SHARE = { none: 'None of it', ideas: 'Ideas only', some: 'Some parts', most: 'Most of it' };
      kids.push(section('Integrity pledge and AI declaration',
        kv([
          ['Signed', yes(decl.signed)], ['Signature', str(decl.signedName)], ['Signed at', str(decl.signedAt) ? when(decl.signedAt) : ''], ['Pledge wording', str(decl.pledgeVersion)],
          ['AI used', ai.used === 'yes' ? 'Yes, declared below' : ai.used === 'no' ? 'No' : 'Not stated']
        ]),
        st.length ? el('div', {}, el('h3', { text: 'Statements agreed' }), el('ol', { class: 'rv-list' }, st.map(s => el('li', { text: (s.agreed === true ? '✓ ' : '✗ ') + str(s.statement) })))) : null,
        uses.length ? el('div', {}, el('h3', { text: 'Each use of AI' }), uses.map((u, i) => el('div', { class: 'rv-card' },
          el('h4', { text: (i + 1) + '. ' + (str(u.tool) || 'Tool not named') + (str(u.work) ? ' · for ' + str(u.work) : '') }),
          kv([['Asked', str(u.asked)], ['Used from it', str(u.used)], ['Changed by the learner', str(u.changed)], ['How much was AI’s', SHARE[u.share] || 'Not stated'], ['Excerpt', str(u.excerpt) ? el('pre', { class: 'rv-pre', text: clip(str(u.excerpt), 4000) }) : '']])))) : null,
        help.length ? el('div', {}, el('h3', { text: 'Other help' }), table(['Who', 'What they helped with'], help.map(x => [str(x.who), str(x.what)]))) : null));
    }

    const prog = obj(data('record/progress.json'));
    if (trusted('record/progress.json')) {
      const perDay = obj(prog.perDay), days = Object.keys(perDay).sort();
      const busiest = days.reduce((m, d) => Math.max(m, Number(perDay[d]) || 0), 0);
      const by = obj(prog.byKind), KIND = { checked: 'marked by the site', shown: 'reviewed after seeing the answer', output: 'passed on printed output alone', explored: 'explored', self: 'in the learner’s own words' };
      const kinds = Object.keys(KIND).filter(k => num(by[k])).map(k => num(by[k]) + ' ' + KIND[k]).join(', ');
      const doneIds = new Set(arr(prog.activities).map(obj).map(a => str(a.id)));
      const loose = arr(data('record/labs.json')).map(obj).filter(l => !l.missionComplete && doneIds.has(str(l.id))).map(l => str(l.id));
      kids.push(section('Progress',
        table(['Claim', 'Done', 'First activity', 'Last activity'], arr(prog.claims).map(obj).map(c => [str(c.key) + ' · ' + str(c.title), str(c.done) + ' of ' + str(c.total) + (num(c.parked) ? ', ' + num(c.parked) + ' parked' : ''), when(c.first), when(c.last)])),
        kv([['Activities recorded', String(arr(prog.activities).length)], ['Days active', str(prog.activeDays)], ['Busiest day', busiest ? busiest + ' activities' : ''],
          ['How they were finished', kinds], ['Parked, not counted', arr(prog.parked).map(obj).map(p => str(p.id)).join(', ')]]),
        kinds ? note('Only “marked by the site” means that an answer was right. “Reviewed after seeing the answer” means that the learner pressed Show me and has not solved a fresh question since. “Passed on printed output alone” is a code lab from before the site also tried the code with other data. “Explored” means that the learner tried things out, and the learner’s own words are for you to judge.', 'rv-muted') : null,
        loose.length ? note((kinds ? 'These code labs were run but their mission was never completed: ' : 'This pack was built before parked labs were kept apart. These code labs are counted as done above, but their mission was never completed: ') + loose.join(', ') + '.') : null,
        days.length ? el('div', {}, el('h3', { text: 'Activities per day' }), table(['Day', 'Activities'], days.map(d => [d, str(perDay[d])]))) : null,
        note('Times come from the learner’s own device and can be wrong or altered. Treat them as hints.', 'rv-muted')));
    }

    const labs = arr(data('record/labs.json')).map(obj);
    const code = [...files.keys()].filter(p => p.startsWith('record/code/') && trusted(p)).sort();
    /* which run a code file comes from: record/code/<lab id with odd characters replaced>.py or /Main.java */
    const versionOf = p => {
      const java = /\/Main\.java$/.test(p), name = p.replace('record/code/', '').replace(java ? /\/Main\.java$/ : /\.py$/, '');
      const l = labs.find(x => str(x.id).replace(/[^\w.]/g, '') === name.replace(/[^\w.]/g, '').replace(/[_-]/g, ''));
      const v = l && arr(l.codeVersions).map(obj).find(x => str(x.language) === (java ? 'java' : 'py'));
      if (!v) return l && l.missionComplete ? ' · run not noted, and it may be later than the first pass' : '';
      return ' · ' + (v.missionComplete ? 'latest version that completed the mission' : 'last run, mission not completed in this language') + (num(v.run) ? ', run ' + num(v.run) + ', ' + when(v.ran) : ', run not noted');
    };
    if (labs.length || code.length) {
      kids.push(section('Code labs',
        table(['Lab', 'Runs', 'With an error', 'First run', 'Last run', 'Mission checks', 'Not right yet', 'Mission first completed', 'First passed in', 'On run', 'Also worked with other data'],
          labs.map(l => [str(l.id) + ' · ' + str(l.title), str(l.runs), str(l.runsWithError), when(l.firstRun), when(l.lastRun), num(l.missionChecks) === null ? 'Not noted' : str(l.missionChecks), num(l.checksNotRightYet) === null ? '' : str(l.checksNotRightYet), l.missionComplete ? when(l.missionComplete) : l.parked === true ? 'Parked' : 'Not yet', str(l.passedIn), str(l.passedOnRun), !l.missionComplete ? '' : l.workedWithOtherData ? 'Yes' : 'Not tried'])),
        code.map(p => el('details', { class: 'rv-card' }, el('summary', { text: p + ' (' + mb(files.get(p).size) + ')' + versionOf(p) }), el('pre', { class: 'rv-pre', text: clip(textOf(bytesOf(p)), MAX_TEXT) }))),
        code.length ? note('Code is shown as text and is not run. To see it run, paste it into the same lab on the learning site.', 'rv-muted') : null));
    }

    const sql = arr(prog.sql).map(obj).filter(s => str(s.sql).trim());
    if (sql.length && trusted('record/progress.json')) {
      kids.push(section('SQL',
        sql.map(s => el('details', { class: 'rv-card' }, el('summary', { text: str(s.id) + ' · ' + str(s.title) + ' · ' + (s.markedBySite === true ? 'marked right by the site' : 'explored, not marked') + (when(s.ran) ? ', ' + when(s.ran) : '') }), el('pre', { class: 'rv-pre', text: clip(str(s.sql), MAX_TEXT) }))),
        note('This is the latest SQL that solved each case. It is shown as text and is not run. SQL solved before 1 January 2027 was not saved, so a solved case can be missing here.', 'rv-muted')));
    }

    const refl = arr(data('record/reflections.json')).map(obj);
    if (refl.length) kids.push(section('Reflections', refl.map(r => el('div', { class: 'rv-card' }, el('h4', { text: str(r.title) + (str(r.attribute) ? ' · ' + str(r.attribute) : '') }), quote(r.text), el('p', { class: 'rv-muted', text: str(r.id) + ' · written ' + when(r.written) })))));
    const wis = arr(data('record/wisdom.json')).map(obj);
    if (wis.length) kids.push(section('Wisdom gems (learning from mistakes)', wis.map(w => el('div', { class: 'rv-card' }, el('h4', { text: str(w.title) }), quote(w.text), el('p', { class: 'rv-muted', text: str(w.id) + ' · earned ' + when(w.earned) })))));

    if (trusted('record/extras.json')) {
      const ex = obj(data('record/extras.json')), sts = arr(ex.strengths).map(obj), links = arr(ex.links).map(obj);
      kids.push(section('Strengths and links',
        sts.length ? table(['Learner profile attribute', 'Why the learner chose it'], sts.map(s => [str(s.lp), str(s.why)])) : null,
        links.length ? table(['Label', 'Link (text only)'], links.map(l => [str(l.label), linkText(l.url)])) : null));
    }
    if (trusted('record/workshop.json')) {
      const ws = obj(data('record/workshop.json'));
      kids.push(section('Maker’s Workshop',
        table(['Mission', 'Completed'], arr(ws.missions).map(obj).map(m => [str(m.id), when(m.completed)])),
        el('h3', { text: 'Terrain lab settings' }), tree(ws.terrain),
        el('h3', { text: 'Tests written in the sabotage arena' }), tree(ws.sabotageTests),
        el('h3', { text: 'Instructions written for Literal Bit' }), tree(ws.bitInstructions)));
    }
    if (trusted('portfolio/portfolio.json')) {
      const pf = obj(data('portfolio/portfolio.json')), me = obj(pf.me);
      kids.push(section('Impact portfolio',
        kv([['Name shown', str(me.name)], ['Tagline', str(me.tagline)], ['About', str(me.about)]]),
        arr(pf.projects).map(obj).map(p => {
          const q = obj(p.quote), drop = new Set(['id', 'title', 'emoji', 'quote', 'link', 'demo', 'photo', 'updated', 'featured']);
          const rest = {}; Object.keys(p).forEach(k => { if (!drop.has(k)) rest[k] = p[k]; });
          return el('div', { class: 'rv-card' }, el('h4', { text: str(p.title) || 'Untitled project' }),
            kv([['Link', str(p.link) ? linkText(p.link) : ''], ['Demo', str(p.demo) ? linkText(p.demo) : ''],
              ['Quote', str(q.text) ? el('span', {}, quote(q.text), el('span', { class: 'rv-muted', text: 'by ' + (str(q.by) || 'not named') + ' · permission given: ' + yes(q.ok) })) : ''],
              ['Picture', str(p.photo) ? picture(p.photo) : '']]),
            tree(rest));
        })));
    }

    /* media: shown only when the first bytes say what the file is */
    const caps = arr(data('media/captions.json')).map(obj);
    const media = [...files.keys()].filter(p => p.startsWith('media/') && p !== 'media/captions.json' && trusted(p)).sort();
    if (media.length) {
      kids.push(section('Photos, recordings and files', media.map(p => {
        const b = bytesOf(p), c = caps.find(x => str(x.file) === p) || {}, hint = str(c.type), s = sniff(b);
        const box = el('figure', { class: 'rv-card rv-media' });
        if (s) {
          let kind = s.kind, mime = s.mime;
          if (kind === 'av') { kind = hint.startsWith('audio/') ? 'audio' : 'video'; mime = kind + '/' + s.mime; }
          const u = URL.createObjectURL(new Blob([b], { type: mime })); urls.push(u);
          if (kind === 'image') box.append(el('img', { src: u, alt: 'Picture from the pack: ' + p }));
          else box.append(el(kind, { src: u, controls: true, preload: 'metadata' }));
        } else box.append(note('This file type is not opened here. Preview it in Google Drive if you need to see it.', 'rv-muted'));
        box.append(el('figcaption', {}, el('b', { text: p }), ' · ' + mb(b.length) + (str(c.added) ? ' · added ' + when(c.added) : ''), str(c.caption) ? quote(c.caption) : null));
        return box;
      })));
    }

    /* how the learner worked */
    if (trusted('record/progress.json') || labTrail.some(x => x.has)) {
      const most = tracked.filter(a => (num(a.triesNotRightYet) || 0) > 0).sort((a, b) => b.triesNotRightYet - a.triesNotRightYet).slice(0, 8);
      const withTrail = labTrail.filter(x => x.has);
      kids.push(section('How the learner worked',
        trailFlags.length ? el('ul', { class: 'rv-flags' }, trailFlags.map(t => el('li', { class: 'rv-flag warn', text: t }))) : null,
        tracked.length ? kv([
          ['Activities with a trail', tracked.length + ' of ' + tActs.length],
          ['From opening a case to finishing an activity in it', 'typically ' + span(median) + ' (quickest ' + span(secs[0]) + ', slowest ' + span(secs[secs.length - 1]) + ')'],
          ['Answer shown first', String(tActs.filter(a => a.answerShown === true).length) + ' (' + tActs.filter(a => a.answerShown === true && a.solvedFreshQuestion === true).length + ' of them then solved a fresh question)'],
          ['Needed more than one try', retried + ' of ' + tracked.length],
          ['Tries that were not right yet', String(wrongTotal)],
          ['Most finished within three minutes', String(burst)],
          ['Activities started again after a reset', resetN ? String(resetN) : ''],
          ['Finished in a software-driven browser', autoN ? String(autoN) : '']
        ]) : note(tActs.length ? 'This pack has no process trail for its activities. They were finished before the site began keeping one (22 December 2026), so there is nothing to read here and nothing to hold against the learner.' : 'No activities are recorded in this pack.', 'rv-muted'),
        most.length ? el('div', {}, el('h3', { text: 'Where the learner had to try again' }), table(['Activity', 'Tries not right yet', 'From opening the case to finishing'], most.map(a => [str(a.id), str(a.triesNotRightYet), span(a.secondsToFinish)]))) : null,
        withTrail.length ? el('div', {}, el('h3', { text: 'How the code grew' }), table(['Lab', 'Starter size', 'Code size at each run (characters)', 'Pastes'],
          withTrail.map(x => [labName(x.l), x.start === null ? '' : String(x.start), x.sizes.join(' → '), x.pastes.length ? x.pastes.map(q => q.n + ' before run ' + q.r).join('; ') : 'None recorded']))) : null,
        note('Times start when the case is opened, so they include reading and breaks. Do not read speed, effort or independence from them. Packs built before 1 January 2027 count a shown answer as one of the tries that were not right yet.', 'rv-muted'),
        note('Read this as a set of hints, never as proof. The trail is written by the learner’s own browser, so it can be missing, wrong or altered, and a quick, tidy record can be honest work. Messy trails with wrong tries and reruns are what learning usually looks like. Anything that puzzles you belongs in the explain-back, as a friendly question.', 'rv-muted')));
    }

    /* the explain-back: prompts written from this pack */
    if (okPack) {
      const safe = (t, n) => { const c = str(t).replace(/https?:\/\/\S+|www\.\S+/gi, '[link removed]').replace(/\s+/g, ' ').trim(); return c.length > n ? c.slice(0, n).trimEnd() + '…' : c.replace(/[.。]+$/, ''); };
      const prompts = [];
      const ask = (from, text) => { if (prompts.length < 10 && !prompts.some(q => q.text === text)) prompts.push({ from, text, on: false }); };
      const most = aiUses.filter(u => u.share === 'most')[0], other = aiUses.filter(u => u.share !== 'most' && u.share !== 'none')[0];
      if (most) ask('AI declared: most of it', 'You told us that ' + (safe(most.tool, 40) || 'an AI tool') + ' produced most of ' + (safe(most.work, 80) ? '“' + safe(most.work, 80) + '”' : 'one piece of work') + '. Without the tool open, explain how that piece works, and tell us one thing you changed or would change in it.');
      pasted.slice(0, 1).forEach(x => ask('Process trail: paste before a pass', 'In the lab “' + safe(labName(x.l), 80) + '”, a block of about ' + x.pastePass.n + ' characters was pasted in just before the run that passed. Pasting is fine when you say where it came from. Where did it come from, and what does each part of it do?'));
      const bumpy = labTrail.filter(x => x.passed && num(x.l.runsWithError) > 0).sort((a, b) => b.l.runsWithError - a.l.runsWithError)[0];
      if (bumpy) ask('Code lab with errors on the way', 'In the lab “' + safe(labName(bumpy.l), 80) + '” you pressed Run ' + plural(num(bumpy.l.runs) || 0, 'time', 'times') + ', and ' + plural(bumpy.l.runsWithError, 'run', 'runs') + ' ended in an error before the mission passed. Pick one of those errors. What was it telling you, and what did you change?');
      const gem = arr(data('record/wisdom.json')).map(obj).filter(w => str(w.title)).sort((a, b) => str(b.text).length - str(a.text).length)[0];
      if (gem) ask('Wisdom gem', 'You earned the wisdom gem “' + safe(gem.title, 80) + '”' + (safe(gem.text, 160) ? ' and wrote: “' + safe(gem.text, 160) + '”' : '') + '. Tell us the story of the mistake behind it. What do you do differently now?');
      const proj = arr(obj(data('portfolio/portfolio.json')).projects).map(obj).filter(x => str(x.title))[0];
      if (proj) ask('Impact project', 'About your project “' + safe(proj.title, 80) + '”: who used it, what did they say, and what would you build differently in version two?');
      const ws = obj(data('record/workshop.json'));
      if (Object.keys(obj(ws.sabotageTests)).length) ask('Sabotage arena', 'In the sabotage arena you wrote tests to catch a saboteur. Pick one of your tests. Which bug does it catch, and why would a simpler test miss it?');
      if (Object.keys(obj(ws.bitInstructions)).length) ask('Literal Bit', 'You wrote instructions for Literal Bit. Where did Bit first misunderstand you, and how did you fix your instructions?');
      const sticky = tracked.filter(a => (num(a.triesNotRightYet) || 0) >= 2).sort((a, b) => b.triesNotRightYet - a.triesNotRightYet)[0];
      if (sticky) ask('Process trail: several tries', 'One activity in case ' + safe(str(sticky.id).split('/')[0], 20) + ' took you ' + (sticky.triesNotRightYet + 1) + ' tries. What was tricking you, and how would you explain the right idea to Bit now?');
      if (other) ask('AI declared', 'You used ' + (safe(other.tool, 40) || 'an AI tool') + (safe(other.work, 80) ? ' for “' + safe(other.work, 80) + '”' : '') + '. What did it get wrong or leave out, and how did you check its answer?');
      const refl = arr(data('record/reflections.json')).map(obj).filter(r => str(r.text).trim().length > 20).sort((a, b) => str(b.text).length - str(a.text).length)[0];
      if (refl) ask('Reflection', 'In your reflection “' + safe(refl.title, 80) + '” you wrote: “' + safe(refl.text, 160) + '”. Give us one real example of that from your own learning.');
      const clean = labTrail.filter(x => x.passed && x.passRun === 1)[0];
      if (clean) ask('Code lab passed first time', 'Your code for “' + safe(labName(clean.l), 80) + '” passed on the first run. How did you plan it before pressing Run, and what input would break it?');
      const land = safe(arr(obj(data('record/progress.json')).claims).map(obj).filter(c => Number(c.done) > 0).map(c => str(c.title))[0], 60);
      ask('For any pack', 'Pick the idea you found hardest' + (land ? ' in ' + land : '') + '. Teach it to Bit in two minutes, with an example of your own.');
      ask('For any pack', 'What is one mistake from this journey that you are glad you made? What did it teach you?');
      prompts.slice(0, 2).forEach(q => { q.on = true; });

      const first = safe(str(id.name).replace(/\s+/g, ' ').trim(), 60), minor = hasId && Number(id.age) < 18;
      const ta = el('textarea', { class: 'rv-draft', rows: '16', readonly: true, 'aria-label': 'Draft email to the learner' });
      const draft = () => {
        const picked = prompts.filter(q => q.on);
        ta.value = ['Subject: [IBCS] ' + (picked.length === 2 ? 'Two short questions' : 'A few short questions') + ' about your evidence pack', '',
          'Hello ' + (first || 'there') + ',', '',
          'Thank you for sending your evidence pack' + (str(man.packId) ? ' (' + safe(man.packId, 40) + ')' : '') + '. We have read it.', '',
          'There is one more friendly step, called the explain-back. Please answer the question' + (picked.length === 1 ? '' : 's') + ' below out loud, about two minutes each, as if you were teaching Bit. A voice recording from a phone is perfect. There is no script and there are no marks for polish: we would simply like to hear how you think. If you would rather write your answers, that is fine too.', '',
          picked.map((q, i) => (i + 1) + '. ' + q.text).join('\n\n') || '(Tick at least one question above.)', '',
          'When you are ready, reply to this email with your recordings, or with a link to them.',
          liveWhy.length ? '\nFor this pack we would also like a friendly ten-minute video call, where you show us your work and change one small thing in it. Please reply with two times that suit you.' + (minor ? ' Please have a parent, guardian or teacher with you on the call.' : '') : null, '',
          'Thank you, and well done for getting this far.', '', 'ComputingSG'].filter(x => x !== null).join('\n');
      };
      const said = el('span', { class: 'rv-muted', role: 'status' });
      const copy = () => { ta.focus(); ta.select(); const done = () => { said.textContent = ' Copied. Paste it into a new email to the learner.'; }, byHand = () => { let ok = false; try { ok = document.execCommand('copy'); } catch (e) {} if (ok) done(); else said.textContent = ' Press Ctrl+C to copy the selected text.'; }; if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(ta.value).then(done, byHand); else byHand(); };
      draft();
      kids.push(section('Explain-back and certificate level',
        kv([['This pack can reach', level]]),
        liveWhy.length && signed && !hasBad ? el('div', {}, el('h3', { text: 'Why a live check is asked for' }), el('ul', { class: 'rv-list' }, liveWhy.map(t => el('li', { text: t })))) : null,
        signed && !hasBad ? [
          el('h3', { text: 'Questions written from this pack' }),
          note('Two are ticked to start with. Change the ticks to suit what you read. The learner answers each one out loud in about two minutes, as if teaching Bit, or in writing if they ask.', 'rv-muted'),
          el('div', { class: 'rv-prompts' }, prompts.map(q => { const cb = el('input', { type: 'checkbox', on: { change: () => { q.on = cb.checked; draft(); said.textContent = ''; } } }); cb.checked = q.on; return el('label', { class: 'rv-prompt' }, cb, el('span', {}, el('b', { text: q.from }), el('span', { text: q.text }))); })),
          el('h3', { text: 'Draft email to the learner' }),
          ta,
          el('p', {}, el('button', { type: 'button', class: 'rv-btn', on: { click: copy } }, 'Copy the draft'), said),
          note('Read the draft before you send it. Words inside quotation marks come from the learner’s pack, and links in them are removed. Send it from the ComputingSG mailbox to the address in “About the learner”, after the dashboard shows the email as confirmed.', 'rv-muted')
        ] : note(hasBad ? 'No questions are offered while the pack has points marked in red.' : 'A personal record is the learner’s own copy. It is not reviewed, so there is no explain-back.', 'rv-muted')));
    }

    /* every file and its check */
    const WORD = { ok: '✓ matches', changed: '✗ changed after the pack was built', missing: '✗ missing', unreadable: '✗ not opened', extra: '! not in the manifest' };
    const NOTSHOWN = p => (/\.html?$/i.test(p) ? 'A web page from the sender. Never opened here.' : '');
    kids.push(section('Every file in the pack',
      table(['File', 'Size', 'Fingerprint check', 'Note'], checks.map(c => [c.path, mb(c.bytes || 0), el('span', { class: c.state === 'ok' ? 'rv-ok' : 'rv-bad', text: WORD[c.state] }), NOTSHOWN(c.path)])),
      note(checks.filter(c => c.state === 'ok').length + ' of ' + checks.length + ' files match. The manifest itself is covered by the pack fingerprint at the top.', 'rv-muted')));

    out().replaceChildren(...kids);
    out().focus();
  }

  /* ---------- the drop zone ---------- */
  document.addEventListener('DOMContentLoaded', () => {
    const drop = $('#rv-drop'), input = $('#rv-file');
    const take = list => { const f = list && list[0]; if (f) open(f).catch(e => fail('Something went wrong while reading it: ' + (e && e.message ? e.message : 'unknown error'))); };
    input.addEventListener('change', () => { take(input.files); input.value = ''; });
    ['dragenter', 'dragover'].forEach(t => drop.addEventListener(t, e => { e.preventDefault(); drop.classList.add('over'); }));
    ['dragleave', 'drop'].forEach(t => drop.addEventListener(t, e => { e.preventDefault(); drop.classList.remove('over'); }));
    drop.addEventListener('drop', e => take(e.dataTransfer && e.dataTransfer.files));
    /* a file dropped anywhere else on the page must not make the browser open it */
    ['dragover', 'drop'].forEach(t => window.addEventListener(t, e => e.preventDefault()));
  });
  window.Review = { _readZip: readZip, _sniff: sniff, _safePath: safePath };
})();
