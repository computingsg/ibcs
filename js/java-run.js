/* Runs one compiled Java program (see java-compile.js), then the page closes this worker. */
/* A program that uses threads or sleep goes on after main() returns, so count what is still scheduled. */
let pending = 0; const st = self.setTimeout, ct = self.clearTimeout, live = new Set(), idle = [];
const settle = () => { if (!pending) st(() => { if (!pending) idle.splice(0).forEach(f => f()); }, 0); };
self.setTimeout = (f, ms, ...a) => { pending++; const id = st(() => { live.delete(id); try { f(...a); } finally { pending--; settle(); } }, ms); live.add(id); return id; };
self.clearTimeout = id => { if (live.delete(id)) { ct(id); pending--; settle(); } };
let buf = [], last = 0;
const flush = () => { if (buf.length) { postMessage({ t: 'out', parts: buf }); buf = []; } last = performance.now(); };
const put = k => c => { const p = buf[buf.length - 1]; if (p && p[0] === k) p[1] += String.fromCharCode(c); else buf.push([k, String.fromCharCode(c)]); if (c === 10 && performance.now() - last > 50) flush(); };
onmessage = async e => {
  let ok = true, err = '';
  try {
    const { load } = await import('../lib/teavm/compiler.wasm-runtime.js');
    const app = await load(e.data.wasm, { stackDeobfuscator: { enabled: true, path: new URL('../lib/teavm/deobfuscator.wasm', location.href).href }, installImports(i) { i.teavmConsole.putcharStdout = put('out'); i.teavmConsole.putcharStderr = put('err'); } });
    await app.exports.main([]);
    if (pending) await new Promise(r => idle.push(r));
  } catch (x) { ok = !!x && x.exitCode === 0; if (!ok) err = String(x && x.message || x) + (x && x.name ? ' [' + x.name + ']' : ''); }
  flush(); postMessage({ t: 'done', ok, err });
};
