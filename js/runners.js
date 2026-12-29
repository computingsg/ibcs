/* Code runners: Python (Pyodide in a worker), Java (TeaVM, or CheerpJ + javac on older browsers), SQL (sql.js). */
(function () {
  'use strict';
  const base = new URL('.', document.currentScript ? document.currentScript.src.replace(/js\/runners\.js.*$/, '') : location.href).href;
  /* browsers keep these files for hours, so the workers carry the same ?v= as this script: page and worker must match */
  const VQ = ((document.currentScript && document.currentScript.src.match(/\?v=[\w.-]+/)) || [''])[0];

  /* ---------------- Python ---------------- */
  let worker = null, workerReady = null;
  function startWorker() {
    worker = new Worker(base + 'js/pyworker.js' + VQ);
    workerReady = new Promise(res => {
      const f = e => { if (e.data.t === 'boot') { worker.removeEventListener('message', f); res(); } };
      worker.addEventListener('message', f);
    });
  }
  let pyBusy = Promise.resolve();
  function runPython(code, stdin, onOut, timeoutMs) {
    const job = pyBusy.then(() => runPythonNow(code, stdin, onOut, timeoutMs));
    pyBusy = job.catch(() => {});
    return job;
  }
  async function runPythonNow(code, stdin, onOut, timeoutMs = 20000) {
    if (!worker) startWorker();
    await workerReady;
    return new Promise(resolve => {
      let finished = false;
      const timer = setTimeout(() => {
        if (finished) return;
        finished = true; worker.terminate(); worker = null;
        onOut('err', `⏱️ Stopped after ${timeoutMs / 1000} seconds. Is there a loop that never ends? (Bit hit the emergency brake.)`);
        resolve(false);
      }, timeoutMs);
      const handler = e => {
        const d = e.data;
        if (d.t === 'out' || d.t === 'err') onOut(d.t, d.s);
        if (d.t === 'done') { finished = true; clearTimeout(timer); worker.removeEventListener('message', handler); resolve(d.ok); }
      };
      worker.addEventListener('message', handler);
      worker.postMessage({ code, stdin });
    });
  }
  function stopPython() { if (worker) { worker.terminate(); worker = null; } }

  /* ---------------- Java (CheerpJ), for browsers that cannot run TeaVM ---------------- */
  let cjInit = null, runCount = 0, javaBusy = Promise.resolve();
  function loadScript(src) {
    return new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error('Could not load ' + src)); document.head.append(s); });
  }
  function ensureJava() {
    if (!cjInit) {
      cjInit = (async () => {
        let cons = document.getElementById('console');
        if (!cons) { cons = document.createElement('pre'); cons.id = 'console'; cons.style.display = 'none'; document.body.append(cons); }
        await loadScript('https://cjrtnc.leaningtech.com/5.0/loader.js');
        await window.cheerpjInit({ status: 'none' });
        const disp = document.createElement('div'); disp.style.cssText = 'position:fixed;width:1px;height:1px;left:-9999px;top:0;overflow:hidden'; document.body.append(disp);
        try { window.cheerpjCreateDisplay(-1, -1, disp); } catch (e) {}
      })();
    }
    return cjInit;
  }
  function javaMainClass(src) {
    const pub = src.match(/public\s+(?:final\s+)?class\s+(\w+)/);
    if (pub) return pub[1];
    const withMain = src.match(/class\s+(\w+)[^{]*\{[\s\S]*?static\s+void\s+main\s*\(/);
    if (withMain) return withMain[1];
    const any = src.match(/class\s+(\w+)/);
    return any ? any[1] : 'Main';
  }
  /* `entry` is the class whose main() starts the program, when that is not the learner's own (see labtests.js) */
  async function cheerpjNow(src, onOut, entry) {
    try {
      onOut('muted', '☕ Warming up the Java engine (the first run takes a little while)…');
      await ensureJava();
      const cons = document.getElementById('console');
      const n = ++runCount;
      const cls = javaMainClass(src);
      const dir = '/files/';
      const tools = '/app' + new URL(base + 'java/tools.jar').pathname;
      window.cheerpjAddStringFile(`/str/${cls}.java`, new TextEncoder().encode(src));
      cons.textContent = '';
      onOut('muted', '🔨 Compiling…');
      const code = await window.cheerpjRunMain('com.sun.tools.javac.Main', tools + ':' + dir, `/str/${cls}.java`, '-d', dir, '-encoding', 'UTF-8');
      const compileText = cons.textContent; cons.textContent = '';
      if (code !== 0) { onOut('err', compileText || 'Compilation failed.'); return false; }
      if (compileText.trim()) onOut('muted', compileText);
      onOut('muted', '▶ Running ' + cls + '…');
      await window.cheerpjRunMain(entry || cls, tools + ':' + dir);
      await new Promise(r => setTimeout(r, 60));
      onOut('out', cons.textContent.replace(/\n$/, ''));
      cons.textContent = '';
      return true;
    } catch (e) { onOut('err', 'Java could not start: ' + e.message + '\nCheck your internet connection and try again.'); return false; }
  }

  /* ---------------- Java (TeaVM) ----------------
     The usual engine. CheerpJ takes over when the browser is too old for it or it cannot start.
     For testing, ?java=cheerpj or ?java=teavm in the address picks one for the open tab. */
  let compiler = null, compilerReady = null, compileId = 0, teavmFailed = false;
  /* a tiny module with a struct type: valid only where WebAssembly has garbage collection */
  const hasWasmGC = () => { try { return WebAssembly.validate(new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 95, 1, 120, 0])); } catch (e) { return false; } };
  function useTeaVM() {
    let want = null;
    try {
      const q = new URLSearchParams(location.search).get('java');
      if (q === 'teavm' || q === 'cheerpj') sessionStorage.setItem('java-engine', q);
      want = q || sessionStorage.getItem('java-engine');
    } catch (e) {}
    if (want === 'teavm' || want === 'cheerpj') return want === 'teavm';
    return !teavmFailed && hasWasmGC();
  }
  function startCompiler() {
    compiler = new Worker(base + 'js/java-compile.js' + VQ);
    compilerReady = new Promise((res, rej) => {
      const fail = m => { if (compiler) compiler.terminate(); compiler = null; rej(new Error(m)); };
      compiler.onerror = () => fail('this browser could not start the Java engine');
      compiler.addEventListener('message', e => { if (e.data.t === 'ready') res(); if (e.data.t === 'fatal') fail(e.data.s); });
    });
  }
  /* The same layout as javac: file and line, the message, the line of code and a caret under the place. */
  function javacText(diags, src) {
    const lines = src.split('\n'); let n = 0;
    const text = diags.filter(d => d.sev === 'error').map(d => {
      n++;
      const [first, ...rest] = String(d.msg).replace(/\bjava\.lang\.(?=[A-Z])/g, '').split('\n');
      const code = d.line > 0 && lines[d.line - 1] != null ? '\n' + lines[d.line - 1] + '\n' + ' '.repeat(Math.max(0, d.col - 1)) + '^' : '';
      return (d.file || 'Main.java') + (d.line > 0 ? ':' + d.line : '') + ': error: ' + first + code + (rest.length ? '\n' + rest.join('\n') : '');
    }).join('\n');
    return text + '\n' + n + (n === 1 ? ' error' : ' errors');
  }
  async function teavmNow(src, onOut, entry, timeoutMs = 20000) {
    if (!compiler) { onOut('muted', '☕ Warming up the Java engine (the first run takes a little while)…'); startCompiler(); }
    try { await compilerReady; } catch (e) { teavmFailed = true; return cheerpjNow(src, onOut, entry); }
    const cls = javaMainClass(src), id = ++compileId;
    onOut('muted', '🔨 Compiling…');
    const c = await new Promise(res => {
      const f = e => { if (e.data.t === 'compiled' && e.data.id === id) { compiler.removeEventListener('message', f); res(e.data); } };
      compiler.addEventListener('message', f); compiler.postMessage({ id, src, cls, entry });
    });
    if (!c.ok) { if (c.crash) { compiler.terminate(); compiler = null; } onOut('err', c.crash ? 'The Java compiler stopped: ' + c.crash : javacText(c.diags, src)); return false; }
    onOut('muted', '▶ Running ' + cls + '…');
    const ok = await new Promise(res => {
      const w = new Worker(base + 'js/java-run.js' + VQ); let out = '', err = '', cut = false;
      const end = (ok, note) => {
        clearTimeout(timer); w.terminate();
        onOut('out', out.replace(/\n$/, '') + (cut ? '\n… (the rest is not shown)' : ''));
        /* leave out the engine's own lines from a crash report */
        err = err.split('\n').filter(l => !/^\s+at (Boot__|org\.teavm)\b/.test(l)).join('\n').replace(/\n$/, '');
        if (/Maximum call stack|too much recursion/.test(note || '')) { note = ''; err += 'Exception in thread "main" java.lang.StackOverflowError'; }
        onOut('err', err); if (note) onOut('err', note);
        res(ok);
      };
      const timer = setTimeout(() => end(false, `⏱️ Stopped after ${timeoutMs / 1000} seconds. Is there a loop that never ends? (Bit hit the emergency brake.)`), timeoutMs);
      w.onerror = e => end(false, 'Java could not run: ' + e.message);
      w.onmessage = e => {
        const d = e.data;
        if (d.t === 'done' && /\[(CompileError|LinkError)\]$/.test(d.err)) { clearTimeout(timer); w.terminate(); return res(null); }
        if (d.t === 'done') return end(true, /Maximum call stack|too much recursion/.test(d.err) ? d.err : '');
        for (const [k, s] of d.parts) { if (k === 'err') err = (err + s).slice(0, 20000); else if (out.length < 200000) out += s; else cut = true; }
      };
      w.postMessage({ wasm: c.wasm });
    });
    if (ok === null) { teavmFailed = true; return cheerpjNow(src, onOut, entry); }
    return ok;
  }
  function runJava(src, onOut, entry) {
    const job = javaBusy.then(() => useTeaVM() ? teavmNow(src, onOut, entry) : cheerpjNow(src, onOut, entry));
    javaBusy = job.catch(() => {});
    return job;
  }

  /* ---------------- SQL ---------------- */
  let sqlP = null;
  function sqlEngine() {
    if (!sqlP) sqlP = loadScript(base + 'lib/sqljs/sql-wasm.js').then(() => window.initSqlJs({ locateFile: f => base + 'lib/sqljs/' + f }));
    return sqlP;
  }

  window.Runners = { runPython, stopPython, runJava, mainClass: javaMainClass, sqlEngine, base };
})();
