/* The lab of A1.3.5 (Blk 1 #03-05): tape and scissors. The two teams of the flat, with minutes in place of turns. The pages
   play the first two turns in every order. Here one team begins so many minutes later, and it may take its things in the
   other order, so no setting of this lab is a question of the book. */
(function (root) {
  'use strict';
  var node = typeof module !== 'undefined' && module.exports;
  var K = node ? require('../labkit.js') : root.SSBD_LABKIT.kit, many = K.many;
  var BOTH = 3, TEAMS = ['A1', 'B1'], OTHER = { tape: 'scissors', scissors: 'tape' }, SIGN = { tape: 'T', scissors: 'S' };   // BOTH: so many minutes a team needs both things

  // the table, minute by minute. What stands in a cell: T, S or TS for what the team has, and ? if it waits
  function run(S) {
    var want = { A1: ['tape', 'scissors'], B1: [S.b, OTHER[S.b]] }, from = { A1: 1, B1: S.late + 1 };
    var who = {}, has = { A1: 0, B1: 0 }, busy = { A1: 0, B1: 0 }, rows = { A1: [], B1: [] }, waited = { A1: 0, B1: 0 }, over = {}, since = 0, t = 0;
    while (!(over.A1 && over.B1) && !(since && t >= since + 3)) {
      t += 1;
      var stands = 0, back = [];
      TEAMS.forEach(function (n) {                                       // A1 is served first
        if (t < from[n] || over[n]) { rows[n].push(''); return; }
        var next = want[n][has[n]], waits = false;
        if (!busy[n]) {
          if (who[next]) waits = true; else { who[next] = n; has[n] += 1; busy[n] = has[n] === 2 ? BOTH : S.alone; }
        }
        rows[n].push((has[n] === 2 ? 'TS' : has[n] ? SIGN[want[n][0]] : '') + (waits ? '?' : ''));
        if (waits) { waited[n] += 1; stands += 1; return; }
        busy[n] -= 1;
        if (has[n] === 2 && !busy[n]) back.push(n);
      });
      back.forEach(function (n) { over[n] = true; want[n].forEach(function (x) { delete who[x]; }); });   // at the end of the minute both things are free again
      if (stands === 2 && !since) since = t;                             // each waits for the other one: nothing can change any more
    }
    return { A1: rows.A1, B1: rows.B1, kind: since ? 'stuck' : waited.B1 ? 'wait' : 'none', waits: since ? 0 : waited.B1, since: since };
  }

  // ---------- pictures ----------
  function cell(x) { return x ? { t: x, k: /\?/.test(x) ? 'w' : x === 'TS' ? 4 : 2 } : null; }
  function lanes(kit, cap, rows, more) {
    var head = ['minute'], i, n = Math.max(rows.A1.length, rows.B1.length);
    for (i = 1; i <= n; i++) head.push(String(i));
    if (more) head.push('\u2026');
    return kit.grid({ cap: cap, head: head, says: cap, rows: TEAMS.map(function (name) {
      var cells = [];
      for (i = 0; i < n; i++) cells.push(cell(rows[name][i]));
      return { name: name, cells: more ? cells.concat([{ t: '\u2026', k: 'w' }]) : cells };
    }) });
  }
  function signs(ui) { return ui.el('p', 'soft', ui.rich('**T** has the tape, **S** has the scissors, **?** waits.')); }

  // who has what, and who waits for what, as on the pages: a full arrow from a thing to the team that has it, a dashed one from a team to what it waits for
  var SPOT = { A1: { x: 34, y: 62, r: 23 }, B1: { x: 286, y: 62, r: 23 }, tape: { x: 160, y: 20, w: 36, h: 16 }, scissors: { x: 160, y: 104, w: 46, h: 16 } };
  function arrows(ui, has, waits, cap) {
    var NS = 'http://www.w3.org/2000/svg', words = [];
    function s(tag, attrs, style) { var e = root.document.createElementNS(NS, tag), k; for (k in attrs) e.setAttribute(k, attrs[k]); for (k in style || {}) e.style[k] = style[k]; return e; }
    var pic = s('svg', { viewBox: '0 0 320 124', role: 'img' }, { display: 'block', width: '100%', maxWidth: '22rem' });
    function edge(a, b) { // the place where a line from a to b leaves a
      var dx = b.x - a.x, dy = b.y - a.y, l = Math.sqrt(dx * dx + dy * dy), ux = dx / l, uy = dy / l;
      var out = a.r ? a.r : Math.min(a.w / Math.abs(ux || 1e-9), a.h / Math.abs(uy || 1e-9));
      return [a.x + ux * (out + 3), a.y + uy * (out + 3), ux, uy];
    }
    function arrow(a, b, dashed) {
      var p = edge(a, b), q = edge(b, a), ux = p[2], uy = p[3], ex = q[0] - ux * 9, ey = q[1] - uy * 9;
      pic.appendChild(s('line', { x1: p[0], y1: p[1], x2: ex, y2: ey, 'stroke-width': 2.4, 'stroke-dasharray': dashed ? '6 5' : 'none' }, { stroke: 'var(--ink)' }));
      pic.appendChild(s('polygon', { points: [[q[0], q[1]], [ex - uy * 4.6, ey + ux * 4.6], [ex + uy * 4.6, ey - ux * 4.6]].map(function (x) { return x.join(','); }).join(' ') }, { fill: 'var(--ink)' }));
    }
    TEAMS.forEach(function (n) {
      has[n].forEach(function (x) { arrow(SPOT[x], SPOT[n], false); });
      if (waits[n]) arrow(SPOT[n], SPOT[waits[n]], true);
      words.push(n + ' has ' + (has[n].length ? 'the ' + has[n].join(' and the ') : 'nothing') + (waits[n] ? ' and waits for the ' + waits[n] : '') + '.');
    });
    Object.keys(SPOT).forEach(function (n) {
      var p = SPOT[n];
      pic.appendChild(p.r ? s('circle', { cx: p.x, cy: p.y, r: p.r, 'stroke-width': 2 }, { fill: 'var(--tint)', stroke: 'var(--ink)' })
        : s('rect', { x: p.x - p.w, y: p.y - p.h, width: 2 * p.w, height: 2 * p.h, rx: 3, 'stroke-width': 2 }, { fill: 'var(--card)', stroke: 'var(--ink)' }));
      var t = s('text', { x: p.x, y: p.y + 5.5, 'text-anchor': 'middle' }, { font: p.r ? '700 17px var(--cond)' : '500 15px var(--sans)', fill: 'var(--ink)' });
      t.textContent = n;
      pic.appendChild(t);
    });
    pic.setAttribute('aria-label', words.join(' '));
    return ui.el('div', '', [ui.el('p', 'cap', ui.rich(cap)), pic, ui.el('p', 'soft', 'A full arrow goes from a thing to the team that has it, a dashed one from a team to what it waits for.')]);
  }

  var LAB = {
    code: 'A1.3.5', name: 'Lab: tape and scissors', title: 'Tape and scissors',
    how: 'Teams A1 and B1 share one roll of tape and one pair of scissors. Each works with one thing alone for a while, then needs the other one as well, for 3 minutes, and then brings both back. If a thing is gone, a team waits and keeps what it has. A1 always takes the tape first.',
    start: { late: 7, b: 'scissors', alone: 3 },
    controls: [
      { c: 'late', is: 'dial', label: 'B1 begins', min: 0, max: 9, says: function (v) { return v ? many(v, 'minute', 'minutes') + ' after A1' : 'at the same time as A1'; } },
      { c: 'b', is: 'pick', label: 'B1 takes first', options: [['tape', 'the tape, like A1'], ['scissors', 'the scissors']] },
      { c: 'alone', is: 'dial', label: 'Each has its first thing alone for', min: 1, max: 5, says: function (v) { return many(v, 'minute', 'minutes'); } }
    ],
    run: run,
    ask: function () { return { q: 'What will happen?', options: [['none', 'Nobody waits'], ['wait', 'One waits for a while'], ['stuck', 'Both wait for ever']] }; },
    of: function (R) { return R.kind; },
    before: function (S, ui, kit) {
      function alone(from, first) { var a = [], i; for (i = 1; i < from + S.alone + BOTH; i++) a.push(i < from ? '' : i < from + S.alone ? SIGN[first] : 'TS'); return a; }
      return [lanes(kit, 'Each team, if the other one were not there', { A1: alone(1, 'tape'), B1: alone(S.late + 1, S.b) }),
        ui.el('p', 'soft', ui.rich('**T** tape, **S** scissors, **TS** both. If both teams want the same thing in the same minute, A1 gets it.'))];
    },
    after: function (S, R, ui, kit) {
      var out = [lanes(kit, 'What each team had in its hands', R, R.kind === 'stuck'), signs(ui)], at = S.late + 1;
      if (R.kind === 'stuck') out.push(arrows(ui, { A1: ['tape'], B1: ['scissors'] }, { A1: 'scissors', B1: 'tape' }, 'From minute ' + R.since + ' on: follow the arrows from A1. They come back to A1.'));
      if (R.kind === 'wait') out.push(arrows(ui, { A1: at > S.alone ? ['tape', 'scissors'] : ['tape'], B1: [] }, { B1: S.b }, 'Minute ' + at + ': follow the arrows from B1. They stop at A1.'));
      return out;
    },
    say: function (S, R) {
      var at = S.late + 1, both = S.alone + 1;
      if (R.kind === 'none') return 'A1 brings both things back after minute ' + (S.alone + BOTH) + ', and B1 begins in minute ' + at + '. **Nobody waits.**';
      if (R.kind === 'stuck') return 'B1 took the scissors in minute ' + at + ', and A1 wanted them in minute ' + both + '. In minute ' + R.since + ', B1 wanted the tape, and A1 still had it. Each keeps one thing and waits for the other one, so **both wait for ever**.';
      return (S.b === 'tape' ? 'Both begin with the tape. B1 finds it gone in minute ' + at : 'A1 has both things from minute ' + both + ' on. B1 finds the scissors gone in minute ' + at)
        + ' and **waits ' + many(R.waits, 'minute', 'minutes') + '** with empty hands. Nobody needs anything from B1, so A1 finishes, and then B1 can begin.';
    },
    head: ['B1 began', 'first thing alone', 'B1 took first', 'what happened'],
    row: function (S, R) { return [S.late ? S.late + '\u00A0min later' : 'with A1', S.alone + '\u00A0min', S.b, R.kind === 'none' ? 'no wait' : R.kind === 'wait' ? 'B1 waited ' + R.waits + '\u00A0min' : 'stuck']; },
    goals: [
      { ask: 'Both teams wait for ever.',
        hit: function (S, R) { return R.kind === 'stuck'; },
        then: 'Each team has one thing and waits for the other one. Nobody did anything wrong, and still nothing can move.',
        by: [{ late: 2, b: 'scissors', alone: 3 }] },
      { ask: 'The teams begin with different things, B1 has to wait, and both finish.',
        hit: function (S, R) { return S.b === 'scissors' && R.kind === 'wait'; },
        then: 'A1 had both things before B1 took its first one. That was luck: nothing in the rules makes sure of it.',
        by: [{ late: 4, b: 'scissors', alone: 3 }] },
      { ask: 'Two runs that differ only in when B1 begins, and only by one minute. In one of them both teams finish, in the other one both wait for ever.',
        hit: function (S, R, all) { return all.some(function (t) { return t.S.b === S.b && t.S.alone === S.alone && Math.abs(t.S.late - S.late) === 1 && (t.R.kind === 'stuck') !== (R.kind === 'stuck'); }); },
        then: 'One minute decided it. Somebody who tries it out once may meet the good minute, and think that all is well.',
        by: [{ late: 3, b: 'scissors', alone: 3 }, { late: 2, b: 'scissors', alone: 3 }] },
      { ask: 'The teams are quick, with one minute alone for the first thing, and still both wait for ever.',
        hit: function (S, R) { return S.alone === 1 && R.kind === 'stuck'; },
        then: 'For quick teams only one unlucky minute is left. One is enough.',
        by: [{ late: 0, b: 'scissors', alone: 1 }] },
      { ask: 'Three runs in which B1 begins 0, 1 and 2 minutes after A1, and nothing else changes. Both teams finish in all three.',
        hit: function (S, R, all) { return [0, 1, 2].every(function (n) { return all.some(function (t) { return t.S.late === n && t.S.b === S.b && t.S.alone === S.alone && t.R.kind !== 'stuck'; }); }); },
        then: 'Both begin with the tape. Whoever comes second waits with empty hands, so nobody waits for that team. No minute is unlucky any more.',
        by: [{ late: 0, b: 'tape', alone: 3 }, { late: 1, b: 'tape', alone: 3 }, { late: 2, b: 'tape', alone: 3 }] }
    ],
    more: 'Think of two things that people at home or in your class often need at the same time. Which rule would you agree on, and what would it cost each of you?',
    samples: function () {
      var out = [], late, alone;
      for (late = 0; late <= 9; late++) for (alone = 1; alone <= 5; alone++) { out.push({ late: late, b: 'tape', alone: alone }); out.push({ late: late, b: 'scissors', alone: alone }); }
      return out;
    }
  };
  if (node) module.exports = LAB; else root.SSBD_LAB = LAB;
})(typeof window === 'undefined' ? globalThis : window);
