/* The confirm page: a learner says whether an evidence pack sent with their email address is really theirs.
   The link in the confirmation email carries a one-time key after the # sign, so the key is never sent to this site's host.
   Everything shown here is set as text, never as HTML. */
(function () {
  'use strict';
  const RECEIVER = 'https://script.google.com/macros/s/AKfycbyO6LILLU542aubGdId8qV48_I1m9UgUpsnRsWt9-HfHp1gaBMg_tpIJestdvsjiMgw/exec';
  const out = document.getElementById('cf-out');
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const S = (v, n) => (typeof v === 'string' ? v.slice(0, n) : '');
  const show = (...kids) => { out.textContent = ''; kids.forEach(k => k && out.append(k)); };
  const key = (location.hash.match(/k=([0-9a-f]{64})/) || [])[1];
  const done = [];

  const ask = async (what, receipt) => {
    const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 60000);
    try {
      const res = await fetch(RECEIVER + '?kind=confirm&k=' + key + '&do=' + what + (receipt ? '&r=' + encodeURIComponent(receipt) : ''), { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: 'x', redirect: 'follow', signal: ctl.signal });
      const j = await res.json();
      if (j && j.ok === true) return j;
      return { ok: false, error: S(j && j.error, 300) || 'That could not be done just now. Please try again in a few minutes.' };
    } catch (e) {
      return { ok: false, error: (navigator.onLine === false ? 'You seem to be offline. ' : 'The answer did not get through. ') + 'Check your connection and try again.' };
    } finally { clearTimeout(timer); }
  };

  const draw = j => {
    const kids = [];
    done.forEach(d => kids.push(el('div', 'cf-good', d)));
    const waiting = Array.isArray(j.waiting) ? j.waiting.slice(0, 20) : [];
    if (!waiting.length) {
      kids.push(el('p', '', done.length ? 'Nothing else is waiting for this address. You can close this page.' : 'Nothing is waiting for this address. If you have already answered, you are all set and can close this page.'));
      return show(...kids);
    }
    kids.push(el('p', '', (waiting.length === 1 ? 'One pack is' : waiting.length + ' packs are') + ' waiting for ' + S(j.email, 80) + '.'));
    waiting.forEach(w => {
      const receipt = S(w.receipt, 20), card = el('div', 'cf-pack'), row = el('div', 'cf-row'), msg = el('p', 'cf-bad');
      msg.setAttribute('role', 'status');
      card.append(el('h2', '', 'Receipt ' + receipt), el('p', 'cf-meta', 'Received ' + S(w.receivedText, 60) + (w.claims ? ' · claims: ' + S(w.claims, 80) : '')));
      const act = async (what, btn, label) => {
        row.querySelectorAll('button').forEach(b => { b.disabled = true; }); btn.textContent = 'One moment…'; msg.textContent = '';
        const r = await ask(what, receipt);
        if (!r.ok) { msg.textContent = r.error; first(); return; }
        if (r.done && r.done.result === 'confirmed') done.push('Thank you. Receipt ' + receipt + ' is confirmed. Humans at ComputingSG will read your pack and reply' + (r.done.replyBy ? ' by ' + S(r.done.replyBy, 30) : ' within ' + (Number(r.replyDays) || 8) + ' days') + '.');
        else done.push('Done. The pack with receipt ' + receipt + ' has been removed, and you will not hear about it again. Sorry for the bother.');
        draw(r);
      };
      const first = () => {
        row.textContent = '';
        const yes = el('button', 'cf-btn', '✅ Yes, this was me'), no = el('button', 'cf-btn soft', '🚫 This was not me');
        yes.type = no.type = 'button';
        yes.addEventListener('click', () => act('yes', yes));
        no.addEventListener('click', second);
        row.append(yes, no);
      };
      const second = () => {
        row.textContent = '';
        const sure = el('button', 'cf-btn danger', 'Yes, remove this pack'), back = el('button', 'cf-btn soft', 'Go back');
        sure.type = back.type = 'button';
        sure.addEventListener('click', () => act('no', sure));
        back.addEventListener('click', first);
        msg.textContent = '';
        row.append(el('p', '', 'Remove this pack? It is deleted and cannot be brought back.'), sure, back);
        back.focus();
      };
      first();
      card.append(row, msg);
      kids.push(card);
    });
    show(...kids);
  };

  (async () => {
    if (!key) return show(el('p', '', 'This page opens from the link in a confirmation email from the ComputingSG Endorsement Desk. Please open that link again, and make sure the whole address was copied.'));
    const j = await ask('list');
    if (!j.ok) return show(el('p', 'cf-bad', j.error));
    draw(j);
  })();
})();
