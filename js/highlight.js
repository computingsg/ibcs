/* Tiny syntax highlighter for Python, Java and SQL (no dependencies). */
(function () {
  const KW = {
    py: 'False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield match case self',
    java: 'abstract assert boolean break byte case catch char class const continue default do double else enum extends final finally float for goto if implements import instanceof int interface long native new null package private protected public return short static strictfp super switch synchronized this throw throws transient try void volatile while true false var',
    sql: 'SELECT FROM WHERE AND OR NOT INSERT INTO VALUES UPDATE SET DELETE CREATE TABLE DROP ALTER ADD PRIMARY KEY FOREIGN REFERENCES JOIN INNER LEFT RIGHT OUTER ON AS ORDER BY GROUP HAVING ASC DESC DISTINCT LIMIT VIEW BEGIN COMMIT ROLLBACK TRANSACTION GRANT REVOKE NULL IS IN LIKE BETWEEN UNIQUE DEFAULT CHECK CONSTRAINT INDEX IF EXISTS CASCADE INTEGER INT TEXT REAL VARCHAR CHAR DATE BOOLEAN DECIMAL NUMERIC FLOAT TIME TIMESTAMP AUTOINCREMENT ALL UNION CASE WHEN THEN ELSE END'
  };
  const BI = {
    py: 'print input len range int str float bool list dict set tuple open sum min max abs round sorted enumerate zip map filter type isinstance super append pop insert remove sort reverse upper lower strip split join find replace format keys values items',
    java: 'String System Math Integer Double Boolean Character ArrayList LinkedList HashMap HashSet Scanner List Map Set Arrays Collections Object Exception IOException FileWriter FileReader BufferedReader BufferedWriter PrintWriter File Random Iterator Override Comparable Queue Deque Stack',
    sql: 'COUNT SUM AVG MIN MAX ROUND UPPER LOWER LENGTH COALESCE'
  };
  const sets = {};
  for (const l of ['py', 'java', 'sql']) sets[l] = { kw: new Set(KW[l].split(' ').map(w => l === 'sql' ? w.toUpperCase() : w)), bi: new Set(BI[l].split(' ').map(w => l === 'sql' ? w.toUpperCase() : w)) };
  const esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  function highlight(src, lang) {
    lang = lang === 'python' ? 'py' : lang;
    const S = sets[lang] || sets.py;
    const re = lang === 'py'
      ? /("""[\s\S]*?(?:"""|$)|'''[\s\S]*?(?:'''|$)|[fFrRbB]?"(?:\\.|[^"\\\n])*"?|[fFrRbB]?'(?:\\.|[^'\\\n])*'?)|(#.*)|(@\w+)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_]\w*)|([+\-*/%=<>!&|^~]+)/g
      : lang === 'java'
        ? /("(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?)|(\/\/.*|\/\*[\s\S]*?(?:\*\/|$))|(@\w+)|(\b\d+(?:\.\d+)?[fFdDlL]?\b)|([A-Za-z_]\w*)|([+\-*/%=<>!&|^~?:]+)/g
        : /('(?:''|[^'])*'?|"(?:[^"])*"?)|(--.*)|(@@\w+)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_]\w*)|([+\-*/%=<>!]+)/g;
    let out = '', last = 0, m;
    while ((m = re.exec(src))) {
      out += esc(src.slice(last, m.index)); last = re.lastIndex;
      const [t, str, com, dec, num, word, op] = m;
      if (str) out += `<span class="tk-str">${esc(t)}</span>`;
      else if (com) out += `<span class="tk-com">${esc(t)}</span>`;
      else if (dec) out += `<span class="tk-dec">${esc(t)}</span>`;
      else if (num) out += `<span class="tk-num">${t}</span>`;
      else if (word) {
        const key = lang === 'sql' ? word.toUpperCase() : word;
        const next = src.slice(re.lastIndex).match(/^\s*\(/);
        if (S.kw.has(key)) out += `<span class="tk-kw">${t}</span>`;
        else if (S.bi.has(key)) out += `<span class="tk-bi">${t}</span>`;
        else if (next) out += `<span class="tk-fn">${t}</span>`;
        else if (lang === 'java' && /^[A-Z]/.test(word)) out += `<span class="tk-ty">${t}</span>`;
        else out += t;
      } else if (op) out += `<span class="tk-op">${esc(t)}</span>`;
      else out += esc(t);
      if (t === '') re.lastIndex++;
    }
    return out + esc(src.slice(last));
  }
  window.highlight = highlight;
})();
