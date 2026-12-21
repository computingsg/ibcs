#!/usr/bin/env node
/* Checks every code lab that has a mission (an `expect` value):
     1. the starter code must run, and must NOT already complete the mission;
     2. the reference solution must complete it, in Python and in Java.
        The solutions file is kept OUT of this public repository, so the answers are not published with the site.
        It is read from $IBCS_SOLUTIONS, or from /mnt/project-files/ibcs-private/solutions.js.
        A solution is either a whole program (a string) or a list of [find, replace] edits to the starter.
   Usage: node tools/check-labs.js [idPrefix]     e.g. node tools/check-labs.js B2
   Needs python3 and a JDK (javac --release 8, to match the Java 8 compiler used in the browser). */
const fs = require('fs'), path = require('path'), os = require('os'), { spawnSync } = require('child_process');
const root = path.join(__dirname, '..');
global.window = global;
require(path.join(root, 'content/helpers.js'));
const labs = [];
global.CASE = (id, blocks) => blocks.forEach(b => { if (b && b.w === 'code' && (b.py || b.java)) labs.push(Object.assign({ key: id + '_' + b.id }, b)); });
for (const m of ['A1', 'A2', 'A3', 'A4', 'B1', 'B2', 'B3', 'B4']) eval(fs.readFileSync(path.join(root, 'content', m + '.js'), 'utf8').replace(/^(const|let) /gm, 'var '));

const SOL_PATH = process.env.IBCS_SOLUTIONS || '/mnt/project-files/ibcs-private/solutions.js';
if (!fs.existsSync(SOL_PATH)) {
  console.error('Solutions file not found at ' + SOL_PATH + '.\nIt is private on purpose. Set IBCS_SOLUTIONS to its path and run again.');
  process.exit(2);
}
const SOL = require(SOL_PATH);
function solve(key, lang, starter) {
  const sol = (SOL[key] || {})[lang];
  if (sol == null) return null;
  if (typeof sol === 'string') return sol;
  let src = starter;
  for (const [find, rep] of sol) { if (!src.includes(find)) throw new Error(key + ' ' + lang + ': edit target not found: ' + find); src = src.replace(find, rep); }
  return src;
}
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'labs-'));
function runPy(src, stdin) {
  const f = path.join(tmp, 'lab.py'); fs.writeFileSync(f, src);
  const r = spawnSync('python3', ['-I', f], { input: stdin || '', encoding: 'utf8', timeout: 20000, cwd: tmp });
  return { ok: r.status === 0, out: r.status === 0 ? (r.stdout || '') : (r.stdout || '') + (r.stderr || '') };
}
function runJava(src) {
  const cls = (src.match(/public\s+class\s+(\w+)/) || [0, 'Main'])[1];
  const d = fs.mkdtempSync(path.join(tmp, 'j-')); fs.writeFileSync(path.join(d, cls + '.java'), src.replace(/\/files\//g, d + '/'));
  const c = spawnSync('javac', ['--release', '8', '-nowarn', '-Xlint:-options', cls + '.java'], { cwd: d, encoding: 'utf8', timeout: 60000 });
  if (c.status !== 0) return { ok: false, out: 'COMPILE: ' + c.stderr };
  const r = spawnSync('java', ['-cp', d, cls], { cwd: d, encoding: 'utf8', timeout: 20000 });
  return { ok: r.status === 0, out: r.status === 0 ? (r.stdout || '') : (r.stdout || '') + (r.stderr || '') };
}
const has = (out, want) => [].concat(want).every(x => out.includes(x));
const prefix = process.argv[2] || '';
let bad = 0, n = 0;
const fail = (k, msg) => { bad++; console.log('✗ ' + k + ': ' + msg); };
for (const lab of labs.filter(l => l.key.startsWith(prefix))) {
  n++;
  for (const lang of ['py', 'java']) {
    if (!lab[lang]) continue;
    const run = src => lang === 'py' ? runPy(src, lab.stdin) : runJava(src);
    const s = run(lab[lang]);
    if (!s.ok && !lab.crashOk) { fail(lab.key, lang + ' starter does not run: ' + s.out.slice(0, 300)); continue; }
    if (!lab.expect) continue;
    if (has(s.out, lab.expect)) fail(lab.key, lang + ' starter already completes the mission');
    let sol; try { sol = solve(lab.key, lang, lab[lang]); } catch (e) { fail(lab.key, e.message); continue; }
    if (sol == null) { fail(lab.key, 'no reference ' + lang + ' solution'); continue; }
    const r = run(sol);
    if (!r.ok || !has(r.out, lab.expect)) fail(lab.key, lang + ' solution misses ' + JSON.stringify(lab.expect) + ': ' + r.out.slice(0, 300));
  }
}
console.log(bad ? `${bad} problem(s) in ${n} labs` : `All ${n} labs pass`);
process.exit(bad ? 1 : 0);
