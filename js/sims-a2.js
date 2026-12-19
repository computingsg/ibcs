/* Simulators for A2 Networks */
(function () {
  'use strict';
  const { h, $, $$, esc, toast, shuffle } = window.Q;
  const R = window.W.register;
  const btn = (label, fn, cls) => h('button', { class: 'btn small ' + (cls || 'soft'), onclick: fn }, label);

  /* ---------- Packet switching ---------- */
  R('packets', {
    kind: 'Packet journey',
    render(body, c, api) {
      const msg = c.message || 'MEET AT THE HAWKER CENTRE 7PM';
      let size = 6, lossy = false;
      if (c.q) body.append(h('p', { class: 'prompt', html: c.q }));
      const stage = h('div', { class: 'readout', style: 'font-family:var(--font-body);white-space:normal' });
      const ctl = h('div', { class: 'controls' },
        h('label', {}, 'Payload size: ', h('input', { type: 'range', min: 3, max: 12, value: 6, oninput: e => { size = +e.target.value; e.target.nextSibling.textContent = ' ' + size + ' chars'; } }), ' 6 chars'),
        h('label', {}, h('input', { type: 'checkbox', onchange: e => lossy = e.target.checked }), ' Unreliable network (packets can get lost)'),
        h('button', { class: 'btn small mod', onclick: () => send() }, 'Send message 📨'));
      const routes = ['via Router A → C', 'via Router B → D → C', 'via Router A → B → C', 'via Router D → C'];
      async function send() {
        const pk = []; for (let i = 0; i < msg.length; i += size) pk.push({ seq: pk.length + 1, data: msg.slice(i, i + size) });
        const total = pk.length;
        const arrivals = shuffle(pk).map(p => ({ ...p, route: routes[Math.floor(Math.random() * routes.length)], lost: lossy && Math.random() < .25 }));
        let html = `<p><b>1. Segment:</b> “${esc(msg)}” is split into <b>${total}</b> packets. Each gets a header with source IP, destination IP and a sequence number.</p><div class="chips">${pk.map(p => `<span class="chip">#${p.seq}/${total} “${esc(p.data)}”</span>`).join('')}</div>`;
        html += `<p><b>2. Route independently:</b> routers forward each packet along whichever path looks best right now, so packets arrive out of order:</p><div class="chips">${arrivals.map(p => `<span class="chip ${p.lost ? 'no' : ''}" title="${p.route}">#${p.seq} ${p.lost ? '💥 lost' : '✓'} <small>${p.route}</small></span>`).join('')}</div>`;
        const lost = arrivals.filter(p => p.lost);
        if (lost.length) html += `<p><b>3. Detect and resend:</b> the receiver notices sequence numbers ${lost.map(p => '#' + p.seq).join(', ')} are missing and asks for them again (TCP retransmission). They arrive on the second try.</p>`;
        html += `<p><b>${lost.length ? 4 : 3}. Reassemble:</b> packets are put back in order using their sequence numbers:</p><p style="font-family:var(--font-mono);font-size:1.1em;background:#fff;border-radius:10px;padding:8px">${pk.map(p => esc(p.data)).join('')}</p>`;
        stage.innerHTML = html;
        api.done(lost.length ? 'Delivered despite losses: thanks, TCP! 📦' : 'Message delivered and reassembled! 📦');
      }
      body.append(ctl, stage);
      stage.innerHTML = '<span style="color:var(--ink-3)">Press “Send message” and watch the packets travel.</span>';
    }
  });

  /* ---------- Routing: static vs dynamic ---------- */
  R('routing', {
    kind: 'Routing simulator',
    render(body, c, api) {
      const N = { A: [80, 60], B: [250, 30], C: [430, 70], D: [170, 190], E: [360, 200], F: [540, 150] };
      const links = c.links || [['A', 'B', 2], ['B', 'C', 3], ['A', 'D', 4], ['D', 'E', 2], ['E', 'C', 1], ['C', 'F', 2], ['E', 'F', 5], ['B', 'E', 6]];
      const down = new Set(); let mode = 'dynamic'; let broke = false, tested = new Set();
      const staticPath = c.staticPath || ['A', 'B', 'C', 'F'];
      if (c.q) body.append(h('p', { class: 'prompt', html: c.q }));
      const svgBox = h('div'); const info = h('div', { class: 'readout', style: 'font-family:var(--font-body);white-space:normal' });
      const key = (a, b) => [a, b].sort().join('');
      function dijkstra(s, t) {
        const dist = {}, prev = {}, Q = new Set(Object.keys(N)); Object.keys(N).forEach(n => dist[n] = Infinity); dist[s] = 0;
        while (Q.size) { let u = [...Q].sort((a, b) => dist[a] - dist[b])[0]; Q.delete(u); if (dist[u] === Infinity) break;
          links.forEach(([a, b, w]) => { if (down.has(key(a, b))) return; const v = a === u ? b : b === u ? a : null; if (v && Q.has(v) && dist[u] + w < dist[v]) { dist[v] = dist[u] + w; prev[v] = u; } }); }
        if (dist[t] === Infinity) return null; const p = [t]; while (p[0] !== s) p.unshift(prev[p[0]]); return { p, d: dist[t] };
      }
      function draw() {
        let path, ok = true, cost = 0;
        if (mode === 'dynamic') { const r = dijkstra('A', 'F'); path = r ? r.p : []; ok = !!r; cost = r ? r.d : 0; }
        else { path = staticPath; for (let i = 0; i < path.length - 1; i++) { const l = links.find(l => key(l[0], l[1]) === key(path[i], path[i + 1])); cost += l[2]; if (down.has(key(path[i], path[i + 1]))) ok = false; } }
        const onPath = new Set(); for (let i = 0; i < path.length - 1; i++) onPath.add(key(path[i], path[i + 1]));
        svgBox.innerHTML = `<svg viewBox="0 0 620 240" class="canvas">${links.map(([a, b, w]) => { const k = key(a, b), d = down.has(k); const [x1, y1] = N[a], [x2, y2] = N[b]; return `<g data-k="${k}" style="cursor:pointer"><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="transparent" stroke-width="22"/><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${d ? '#e0475b' : onPath.has(k) ? (ok ? '#22c55e' : '#f59e0b') : '#c7c2dd'}" stroke-width="${onPath.has(k) ? 7 : 4}" stroke-dasharray="${d ? '8 6' : ''}"/><rect x="${(x1 + x2) / 2 - 12}" y="${(y1 + y2) / 2 - 11}" width="24" height="20" rx="6" fill="#fff" stroke="#ddd"/><text x="${(x1 + x2) / 2}" y="${(y1 + y2) / 2 + 4}" text-anchor="middle" font-size="12" font-weight="800">${d ? '✂' : w}</text></g>`; }).join('')}${Object.entries(N).map(([n, [x, y]]) => `<g><circle cx="${x}" cy="${y}" r="20" fill="${n === 'A' || n === 'F' ? '#3A9BFF' : '#fff'}" stroke="#24213a" stroke-width="3"/><text x="${x}" y="${y + 5}" text-anchor="middle" font-weight="900" fill="${n === 'A' || n === 'F' ? '#fff' : '#24213a'}">${n}</text></g>`).join('')}</svg>`;
        $$('g[data-k]', svgBox).forEach(g => g.addEventListener('click', () => { const k = g.dataset.k; down.has(k) ? down.delete(k) : down.add(k); broke = true; draw(); }));
        info.innerHTML = `<b>${mode === 'dynamic' ? 'Dynamic routing' : 'Static routing'}</b> from A to F: ${ok ? `${path.join(' → ')} (total cost ${cost}) ✅` : mode === 'static' ? `the fixed route ${path.join(' → ')} uses a broken link. ❌ Packets are dropped until an administrator edits the routing table by hand.` : 'no route exists at all! ❌'}`;
        tested.add(mode + (down.size ? '-broken' : ''));
        if (broke && tested.has('static-broken') && tested.has('dynamic-broken')) api.done('You saw dynamic routing heal the network! 🛠️');
      }
      body.append(h('div', { class: 'row' }, btn('Static routing', () => { mode = 'static'; draw(); }), btn('Dynamic routing', () => { mode = 'dynamic'; draw(); }, 'mod'), btn('Repair all links', () => { down.clear(); draw(); })), h('p', { style: 'font-size:.85rem;color:var(--ink-3);margin:.3em 0' }, 'Tap a link to cut it (or repair it). Numbers are link costs. Try cutting B–C in both modes.'), svgBox, info);
      draw();
    }
  });

  /* ---------- Subnet / CIDR calculator ---------- */
  R('cidr', {
    kind: 'CIDR calculator',
    render(body, c, api) {
      if (c.q) body.append(h('p', { class: 'prompt', html: c.q }));
      const inp = h('input', { class: 'inp', value: c.start || '192.168.10.77/26', style: 'font-family:var(--font-mono);width:min(260px,100%)' });
      const out = h('div', { class: 'readout' }); let uses = 0;
      const ip2n = s => s.split('.').reduce((a, b) => a * 256 + (+b), 0), n2ip = n => [24, 16, 8, 0].map(s => (n >>> s) & 255).join('.');
      const bin = n => [24, 16, 8, 0].map(s => ((n >>> s) & 255).toString(2).padStart(8, '0')).join('.');
      const draw = () => {
        const m = inp.value.trim().match(/^(\d{1,3}(?:\.\d{1,3}){3})\/(\d{1,2})$/);
        if (!m || m[1].split('.').some(x => +x > 255) || +m[2] > 32) { inp.classList.add('no'); out.textContent = 'Type an address like 10.0.5.9/24'; return; }
        inp.classList.remove('no');
        const ip = ip2n(m[1]), p = +m[2], mask = p ? (0xFFFFFFFF << (32 - p)) >>> 0 : 0, net = (ip & mask) >>> 0, bc = (net | (~mask >>> 0)) >>> 0;
        const hosts = p >= 31 ? (p === 32 ? 1 : 2) : 2 ** (32 - p) - 2;
        out.textContent = `Address      ${m[1].padEnd(16)} ${bin(ip)}\nSubnet mask  ${n2ip(mask).padEnd(16)} ${bin(mask)}\n             ${''.padEnd(16)} ${'^'.repeat(Math.min(p, 8)).padEnd(8, ' ')}  (${p} network bits, ${32 - p} host bits)\nNetwork      ${n2ip(net)}\nBroadcast    ${n2ip(bc)}\nUsable hosts ${p < 31 ? n2ip(net + 1) + ' – ' + n2ip(bc - 1) : '(special case)'}  →  ${hosts.toLocaleString()} devices`;
        if (++uses >= 4) api.done('CIDR decoded! 🧮');
      };
      inp.addEventListener('input', draw);
      body.append(inp, h('div', { class: 'row' }, ...['10.0.0.0/8', '172.16.4.20/20', '192.168.1.130/25', '203.0.113.9/30'].map(s => btn(s, () => { inp.value = s; draw(); }))), out);
      draw();
    }
  });

  /* ---------- Firewall rules ---------- */
  R('firewall', {
    kind: 'Firewall challenge',
    render(body, c, api) {
      const traffic = c.traffic || [
        { d: 'Student laptop → school web portal (HTTPS, port 443)', port: 443, src: 'inside', want: 'allow' },
        { d: 'Unknown IP → school database server (port 3306)', port: 3306, src: 'outside', want: 'block' },
        { d: 'Teacher → email server (port 587)', port: 587, src: 'inside', want: 'allow' },
        { d: 'Unknown IP → remote desktop on admin PC (port 3389)', port: 3389, src: 'outside', want: 'block' },
        { d: 'Library PC → web (HTTP, port 80)', port: 80, src: 'inside', want: 'allow' },
        { d: 'Outside → old file-sharing service (port 21, FTP)', port: 21, src: 'outside', want: 'block' }
      ];
      const ports = [...new Set(traffic.map(t => t.port))];
      const rules = {}; ports.forEach(p => rules[p] = 'block');
      let defIn = 'allow';
      if (c.q) body.append(h('p', { class: 'prompt', html: c.q }));
      const rb = h('div'); const res = h('div');
      const draw = () => {
        rb.innerHTML = window.table(['Port', 'Rule for traffic coming from the internet'], ports.map(p => [p, `<button class="chip ${rules[p] === 'allow' ? 'ok' : 'no'}" data-p="${p}">${rules[p] === 'allow' ? '✅ ALLOW' : '⛔ BLOCK'}</button>`]));
        $$('button[data-p]', rb).forEach(b => b.onclick = () => { rules[b.dataset.p] = rules[b.dataset.p] === 'allow' ? 'block' : 'allow'; draw(); });
        let good = 0;
        res.innerHTML = traffic.map(t => { const got = t.src === 'inside' ? (defIn === 'allow' ? 'allow' : rules[t.port]) : rules[t.port]; const ok = got === t.want; if (ok) good++; return `<div style="display:flex;gap:8px;padding:6px 10px;border-radius:10px;margin:4px 0;background:${ok ? '#ecfdf3' : '#fff1f2'}"><span>${got === 'allow' ? '✅' : '⛔'}</span><span style="flex:1">${t.d}</span><span>${ok ? 'as intended' : 'oops!'}</span></div>`; }).join('');
        if (good === traffic.length) api.done('Network secured, nothing important blocked! 🛡️');
      };
      body.append(h('p', { style: 'font-size:.85rem;color:var(--ink-3)' }, 'Outgoing traffic from inside the school is allowed by a stateful rule (replies are let back in). Set the rules for traffic arriving from the internet so the school stays safe but useful.'), rb, h('p', { style: 'font-weight:800;margin:.8em 0 .2em' }, 'Traffic test'), res);
      draw();
    }
  });

  /* ---------- Cryptography lab: Caesar + toy RSA ---------- */
  R('crypto', {
    kind: 'Cipher lab',
    render(body, c, api) {
      const mode = c.mode || 'both'; const did = new Set();
      if (c.q) body.append(h('p', { class: 'prompt', html: c.q }));
      if (mode !== 'rsa') {
        const t = h('input', { class: 'inp', value: 'MEET ME AT THE LIBRARY', style: 'width:100%' });
        let k = 3; const o = h('div', { class: 'readout' });
        const enc = (s, k) => s.toUpperCase().replace(/[A-Z]/g, ch => String.fromCharCode((ch.charCodeAt(0) - 65 + k + 26 * 10) % 26 + 65));
        const draw = () => { o.textContent = `Shared secret key: ${k}\nEncrypted: ${enc(t.value, k)}\nDecrypted with the SAME key: ${enc(enc(t.value, k), -k)}`; did.add('sym'); check(); };
        t.addEventListener('input', draw);
        body.append(h('h4', { style: 'margin:.2em 0' }, '🔑 Symmetric: one shared key'), t, h('div', { class: 'controls' }, h('label', {}, 'Key: ', h('input', { type: 'range', min: 1, max: 25, value: 3, oninput: e => { k = +e.target.value; draw(); } }))), o);
        draw();
      }
      if (mode !== 'caesar') {
        const pr = [[3, 11], [5, 11], [7, 13], [11, 17]]; let pi = 2;
        const box = h('div', { class: 'readout' }); const m = h('input', { class: 'inp', type: 'number', value: 42, min: 2, style: 'width:120px' });
        const gcd = (a, b) => b ? gcd(b, a % b) : a, modpow = (b, e, n) => { let r = 1n; b = BigInt(b) % BigInt(n); e = BigInt(e); n = BigInt(n); while (e > 0n) { if (e & 1n) r = r * b % n; b = b * b % n; e >>= 1n; } return Number(r); };
        const draw = () => {
          const [p, q] = pr[pi], n = p * q, phi = (p - 1) * (q - 1); let e = 3; while (gcd(e, phi) !== 1) e += 2; let d = 1; while ((d * e) % phi !== 1) d++;
          const msg = Math.max(2, Math.min(n - 1, +m.value || 2)); const ct = modpow(msg, e, n), back = modpow(ct, d, n);
          box.textContent = `Secret primes: p = ${p}, q = ${q}  (kept private)\nn = p × q = ${n}\nPUBLIC key (share with anyone):  (e = ${e}, n = ${n})\nPRIVATE key (never share):       (d = ${d}, n = ${n})\n\nMessage number m = ${msg}\nEncrypt with PUBLIC key:  c = m^e mod n = ${ct}\nDecrypt with PRIVATE key: m = c^d mod n = ${back} ${back === msg ? '✅' : ''}`;
          did.add('rsa'); check();
        };
        m.addEventListener('input', draw);
        body.append(h('h4', { style: 'margin:.8em 0 .2em' }, '🔐 Asymmetric: a public and a private key (toy RSA with tiny primes)'), h('div', { class: 'controls' }, h('label', {}, 'Message number: ', m), btn('New key pair', () => { pi = (pi + 1) % pr.length; draw(); })), box);
        draw();
      }
      function check() { if ((mode === 'both' && did.size === 2) || mode !== 'both') api.done('Encryption mastered: secrets are safe with you! 🔏'); }
    }
  });

  /* ---------- Topology resilience ---------- */
  R('topology', {
    kind: 'Topology lab',
    render(body, c, api) {
      const T = {
        star: { n: { H: [300, 120], a: [150, 40], b: [450, 40], c: [120, 200], d: [480, 200], e: [300, 230] }, l: [['H', 'a'], ['H', 'b'], ['H', 'c'], ['H', 'd'], ['H', 'e']] },
        mesh: { n: { a: [150, 50], b: [450, 50], c: [520, 170], d: [300, 230], e: [80, 170] }, l: [['a', 'b'], ['a', 'c'], ['a', 'd'], ['a', 'e'], ['b', 'c'], ['b', 'd'], ['b', 'e'], ['c', 'd'], ['c', 'e'], ['d', 'e']] },
        hybrid: { n: { H: [180, 130], a: [70, 50], b: [70, 210], G: [420, 130], c: [520, 50], d: [520, 210], e: [300, 40] }, l: [['H', 'a'], ['H', 'b'], ['G', 'c'], ['G', 'd'], ['H', 'G'], ['H', 'e'], ['e', 'G']] }
      };
      let t = 'star'; const dead = new Set(); const tried = new Set();
      if (c.q) body.append(h('p', { class: 'prompt', html: c.q }));
      const box = h('div'); const info = h('div', { class: 'readout', style: 'font-family:var(--font-body)' });
      function draw() {
        const { n, l } = T[t];
        const alive = Object.keys(n).filter(x => !dead.has(x));
        const adj = {}; alive.forEach(x => adj[x] = []); l.forEach(([a, b]) => { if (!dead.has(a) && !dead.has(b)) { adj[a].push(b); adj[b].push(a); } });
        const ends = alive.filter(x => x.toLowerCase() === x);
        let comps = 0; const seen = new Set();
        ends.forEach(s => { if (seen.has(s)) return; comps++; const st = [s]; while (st.length) { const u = st.pop(); if (seen.has(u)) continue; seen.add(u); adj[u].forEach(v => st.push(v)); } });
        const reach = comps <= 1;
        box.innerHTML = `<svg viewBox="0 0 600 260" class="canvas">${l.map(([a, b]) => `<line x1="${n[a][0]}" y1="${n[a][1]}" x2="${n[b][0]}" y2="${n[b][1]}" stroke="${dead.has(a) || dead.has(b) ? '#eee' : '#3A9BFF'}" stroke-width="4"/>`).join('')}${Object.entries(n).map(([k, [x, y]]) => `<g data-n="${k}" style="cursor:pointer"><circle cx="${x}" cy="${y}" r="${k.toUpperCase() === k ? 24 : 18}" fill="${dead.has(k) ? '#fee2e2' : k.toUpperCase() === k ? '#24213a' : '#fff'}" stroke="#24213a" stroke-width="3"/><text x="${x}" y="${y + 5}" text-anchor="middle" font-weight="900" font-size="13" fill="${k.toUpperCase() === k && !dead.has(k) ? '#fff' : '#24213a'}">${dead.has(k) ? '💥' : k.toUpperCase() === k ? 'SW' : '💻'}</text></g>`).join('')}</svg>`;
        $$('g[data-n]', box).forEach(g => g.onclick = () => { const k = g.dataset.n; dead.has(k) ? dead.delete(k) : dead.add(k); if (dead.size) tried.add(t); draw(); });
        info.textContent = `${t.toUpperCase()}: ${l.length} cables for ${Object.keys(n).length} devices. ${dead.size ? (reach ? 'All working computers can still reach each other ✅' : 'The network has split. Some computers are cut off ❌') : 'Tap a device or switch to make it fail.'}`;
        if (tried.size >= 2) api.done('Resilience tested! 🧪');
      }
      body.append(h('div', { class: 'row' }, ...Object.keys(T).map(k => btn(k[0].toUpperCase() + k.slice(1), () => { t = k; dead.clear(); draw(); }))), box, info);
      draw();
    }
  });
})();
