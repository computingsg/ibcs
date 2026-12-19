/* Authoring helpers used by the content files. Each returns an HTML string or a widget object. */
(function (G) {
  G.CONTENT = G.CONTENT || {};
  G.CASE = (id, blocks) => { G.CONTENT[id] = blocks; };
  G.story = (html, who) => `<div class="story"><img src="img/mira.jpg" alt=""><div><div class="who">${who || 'The case'}</div>${html}</div></div>`;
  G.bit = html => `<div class="bit"><p><b>Bit’s tip:</b> ${html}</p></div>`;
  G.clue = (title, html) => `<div class="clue"><b>${title}</b>${html}</div>`;
  G.terms = list => `<div class="terms">${list.map(([t, d]) => `<div class="term"><b>${t}</b>${d}</div>`).join('')}</div>`;
  G.world = html => `<div class="world">${html}</div>`;
  G.tok = html => `<div class="tok">${html}</div>`;
  G.fig = (svg, cap) => `<figure class="full">${svg}${cap ? `<figcaption>${cap}</figcaption>` : ''}</figure>`;
  G.deeper = (title, html) => `<details class="deeper"><summary>${title}</summary><div>${html}</div></details>`;
  G.table = (head, rows, cls) => `<div class="tablewrap"><table class="t ${cls || ''}"><tr>${head.map(x => `<th>${x}</th>`).join('')}</tr>${rows.map(r => `<tr>${r.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</table></div>`;
  G.panels = list => `<div class="${list.length === 3 ? 'threecol' : 'twocol'}">${list.map(([t, b]) => `<div class="panel"><h4>${t}</h4>${b}</div>`).join('')}</div>`;
})(typeof window !== 'undefined' ? window : globalThis);
