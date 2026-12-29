/* Runs learner Python in a Web Worker so a runaway loop never freezes the page. */
importScripts('../lib/pyodide/pyodide.js');
let pyReady = loadPyodide({ indexURL: new URL('../lib/pyodide/', self.location.href).href });
/* Output is sent on a line at a time. Text still waiting when the program ends, because its last print() did not end the line, is sent then. */
function byLine(t) {
  const dec = new TextDecoder(); let wait = '';
  return {
    write(bytes) { const parts = (wait + dec.decode(bytes, { stream: true })).split('\n'); wait = parts.pop(); if (parts.length) self.postMessage({ t, s: parts.join('\n') }); return bytes.length; },
    end() { wait += dec.decode(); if (wait) self.postMessage({ t, s: wait }); wait = ''; }
  };
}
self.onmessage = async (e) => {
  const { code, stdin } = e.data;
  const out = byLine('out'), errs = byLine('err');
  let py;
  const flush = () => { if (py) { try { py.runPython('import sys as __s\n__s.stdout.flush()\n__s.stderr.flush()'); } catch (x) {} } out.end(); errs.end(); };
  try {
    py = await pyReady;
    py.setStdout({ write: out.write });
    py.setStderr({ write: errs.write });
    const lines = (stdin || '').split('\n');
    if (lines.length && lines[lines.length - 1] === '') lines.pop();
    py.globals.set('__stdin_lines', py.toPy(lines));
    await py.runPythonAsync(`
import builtins as __b
__lines = list(__stdin_lines)
def __input(prompt=''):
    if __lines:
        v = __lines.pop(0)
        print(str(prompt) + v)
        return v
    raise EOFError("This program wants more input. Type your input lines in the Input box, then press Run again.")
__b.input = __input
`);
    const g = py.globals.get('dict')();
    g.set('__name__', '__main__');
    await py.runPythonAsync(code, { globals: g });
    g.destroy();
    flush();
    self.postMessage({ t: 'done', ok: true });
  } catch (err) {
    flush();
    let msg = String(err && err.message || err);
    // keep only the useful tail of a Python traceback
    const i = msg.lastIndexOf('File "<exec>"');
    if (i > -1) msg = 'Traceback (most recent call last):\n  ' + msg.slice(i);
    self.postMessage({ t: 'err', s: msg });
    self.postMessage({ t: 'done', ok: false });
  }
};
self.postMessage({ t: 'boot' });
