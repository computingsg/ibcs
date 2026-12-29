/* Java in the browser: javac + TeaVM (compiler) in this worker; each program then runs in a worker of its own. */
/* Java classes TeaVM does not have yet: our own small versions (sources in lib/teavm). */
const SHIMS = ['java/io/FileDescriptor', 'java/util/InputMismatchException', 'java/util/Scanner$Parse', 'java/util/Scanner'], shims = {};
let compiler, ready = (async () => {
  const { load } = await import('../lib/teavm/compiler.wasm-runtime.js');
  const get = async f => { const r = await fetch('../lib/teavm/' + f); if (!r.ok) throw new Error('Could not load ' + f); return new Int8Array(await r.arrayBuffer()); };
  await Promise.all(SHIMS.map(async k => { const r = await fetch('../lib/teavm/' + k.split('/').pop().replace('$', '-') + '.class'); if (!r.ok) throw new Error('Could not load ' + k); shims[k] = new Int8Array(await r.arrayBuffer()); }));
  const [t, sdk, lib] = await Promise.all([load(new URL('../lib/teavm/compiler.wasm', location.href).href), get('compile-classlib-teavm.bin'), get('runtime-classlib-teavm.bin')]);
  compiler = t.exports.createCompiler(); compiler.setSdk(sdk); compiler.setTeaVMClasslib(lib);
  postMessage({ t: 'ready' });
})();
ready.catch(e => postMessage({ t: 'fatal', s: String(e && e.message || e) }));
/* A hidden class starts the student's program: it makes the /files folder and shows a crash the way Java does. */
const boot = cls => `public class Boot__ { public static void main(String[] a) throws Throwable {
 new java.io.File("/files").mkdirs();
 try { ${cls}.main(a); System.out.flush(); } catch (Throwable e) { System.out.flush(); System.err.print("Exception in thread \\"main\\" "); if (e instanceof ArithmeticException && e.getMessage() == null) System.err.println("java.lang.ArithmeticException: / by zero"); else System.err.println(e); for (StackTraceElement f : e.getStackTrace()) System.err.println("\\tat " + f); System.err.flush(); throw e; } } }`;
onmessage = async e => {
  const { id, src, cls, entry } = e.data;
  try {
    await ready;
    const diags = [];
    const reg = compiler.onDiagnostic(d => diags.push({ type: d.type, sev: d.severity, file: d.fileName, line: d.lineNumber, col: d.type === 'javac' ? d.columnNumber : -1, msg: d.message }));
    compiler.clearSourceFiles(); compiler.clearOutputFiles();
    compiler.addSourceFile(cls + '.java', src);
    compiler.addSourceFile('Boot__.java', boot(entry || cls));
    let ok = compiler.compile();
    if (ok) for (const k of SHIMS) compiler.addOutputClassFile(k + '.class', shims[k]);
    if (ok) ok = await compiler.generateWebAssembly({ outputName: 'app', mainClass: 'Boot__' });
    reg.destroy();
    const wasm = ok ? compiler.getWebAssemblyOutputFile('app.wasm').slice() : null;
    postMessage({ t: 'compiled', id, ok: !!ok, diags, wasm }, wasm ? [wasm.buffer] : []);
  } catch (x) { postMessage({ t: 'compiled', id, ok: false, crash: String(x && x.stack || x), diags: [] }); }
};
