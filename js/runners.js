/* Code runners: Python (Pyodide in a worker), Java (CheerpJ + javac), SQL (sql.js). */
(function () {
  'use strict';
  const base = new URL('.', document.currentScript ? document.currentScript.src.replace(/js\/runners\.js.*$/, '') : location.href).href;

  /* ---------------- Python ---------------- */
  let worker = null, workerReady = null;
  function startWorker() {
    worker = new Worker(base + 'js/pyworker.js');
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

  /* ---------------- Java (CheerpJ) ---------------- */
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
  function runJava(src, onOut) {
    const job = javaBusy.then(async () => {
      onOut('muted', '☕ Warming up the Java engine (the first run takes a little while)…');
      await ensureJava();
      const cons = document.getElementById('console');
      const n = ++runCount;
      const cls = javaMainClass(src);
      const dir = `/files/run${n}/`;
      const tools = '/app' + new URL(base + 'java/tools.jar').pathname;
      window.cheerpjAddStringFile(`/str/run${n}/${cls}.java`, new TextEncoder().encode(src));
      cons.textContent = '';
      onOut('muted', '🔨 Compiling…');
      const code = await window.cheerpjRunMain('com.sun.tools.javac.Main', tools + ':' + dir, `/str/run${n}/${cls}.java`, '-d', dir, '-encoding', 'UTF-8');
      const compileText = cons.textContent; cons.textContent = '';
      if (code !== 0) { onOut('err', compileText || 'Compilation failed.'); return false; }
      if (compileText.trim()) onOut('muted', compileText);
      onOut('muted', '▶ Running ' + cls + '…');
      await window.cheerpjRunMain(cls, tools + ':' + dir);
      await new Promise(r => setTimeout(r, 60));
      onOut('out', cons.textContent.replace(/\n$/, ''));
      cons.textContent = '';
      return true;
    }).catch(e => { onOut('err', 'Java could not start: ' + e.message + '\nCheck your internet connection and try again.'); return false; });
    javaBusy = job.catch(() => {});
    return job;
  }

  /* ---------------- SQL ---------------- */
  let sqlP = null;
  function sqlEngine() {
    if (!sqlP) sqlP = loadScript(base + 'lib/sqljs/sql-wasm.js').then(() => window.initSqlJs({ locateFile: f => base + 'lib/sqljs/' + f }));
    return sqlP;
  }

  window.Runners = { runPython, stopPython, runJava, sqlEngine, base };
})();
