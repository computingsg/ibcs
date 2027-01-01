#!/usr/bin/env node
/* Checks every code lab that has a mission (an `expect` value):
     1. the starter code must run, and must NOT already complete the mission;
     2. the reference solution must complete it, in Python and in Java, and must also pass the lab's second check (js/labtests.js);
     4. programs listed under `wrong` in the solutions file ({ py: [edits, …], java: [edits, …] }) print the right answer
        for the wrong reason, and must fail the second check;
     3. the answers alone, and the starter with the answers typed in, must fail that second check.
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
function runJava(src, entry) {
  const cls = (src.match(/public\s+class\s+(\w+)/) || [0, 'Main'])[1];
  const d = fs.mkdtempSync(path.join(tmp, 'j-')); fs.writeFileSync(path.join(d, cls + '.java'), src.replace(/\/files\//g, d + '/'));
  const c = spawnSync('javac', ['--release', '8', '-nowarn', '-Xlint:-options', cls + '.java'], { cwd: d, encoding: 'utf8', timeout: 60000 });
  if (c.status !== 0) return { ok: false, out: 'COMPILE: ' + c.stderr };
  const r = spawnSync('java', ['-Dfile.encoding=UTF-8', '-cp', d, entry || cls], { cwd: d, encoding: 'utf8', timeout: 20000 });
  return { ok: r.status === 0, out: r.status === 0 ? (r.stdout || '') : (r.stdout || '') + (r.stderr || '') };
}
const LT = require(path.join(root, 'js/labtests.js'));
const mainOf = src => (src.match(/public\s+class\s+(\w+)/) || [0, 'Main'])[1];
/* the first test of a lab that this program fails, or null */
function slip(key, lang, src, stdin) {
  for (const t of LT.tests[key] || []) {
    const b = LT.build(t, lang, src, mainOf(src));
    if (b.missing) return { t, missing: b.missing };
    const r = lang === 'py' ? runPy(b.src, b.stdin == null ? stdin : b.stdin) : runJava(b.src, b.entry), j = LT.judge(t, r.out);
    if (j || !r.ok) return Object.assign({ t, out: r.out.replace(/^.*JAVA_TOOL_OPTIONS.*\n/m, '').slice(0, 600) }, j || {});
  }
  return null;
}
/* "cheats": only the expected text, and the starter with the expected text printed at the end */
function cheats(lang, starter, expect) {
  const e = [].concat(expect), q = JSON.stringify;
  if (lang === 'py') { const p = e.map(x => 'print(' + q(x) + ')').join('\n'); return [p, starter + '\n' + p]; }
  const p = e.map(x => 'System.out.println(' + q(x) + ');').join(' ');
  return [`public class Main { public static void main(String[] args) { ${p} } }`, starter.replace(/(static\s+void\s+main\s*\([^)]*\)[^{]*\{)/, '$1 ' + p)];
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
    const id = lab.key.replace('_', '/');
    if (!LT.tests[id]) { fail(lab.key, 'no second check in js/labtests.js'); continue; }
    const s2 = slip(id, lang, sol, lab.stdin);
    if (s2) fail(lab.key, lang + ' solution fails the second check with ' + s2.t.with + ': ' + JSON.stringify(Object.assign({}, s2, { t: undefined })));
    for (const edits of (SOL[lab.key].wrong || {})[lang] || []) {
      let src = lab[lang];
      for (const [f, rep] of edits) { if (!src.includes(f)) fail(lab.key, lang + ' wrong version: edit target not found: ' + f); src = src.replace(f, rep); }
      if (!has(run(src).out, lab.expect)) fail(lab.key, lang + ' wrong version no longer gets past the first check, so it tests nothing');
      if (!slip(id, lang, src, lab.stdin)) fail(lab.key, lang + ' wrong version passes the second check: ' + JSON.stringify(edits));
    }
    cheats(lang, lab[lang], lab.expect).forEach((src, i) => { if (!slip(id, lang, src, lab.stdin)) fail(lab.key, lang + (i ? ' starter with typed-in answers' : ' answers alone') + ' pass the second check'); });
  }
}
console.log(bad ? `${bad} problem(s) in ${n} labs` : `All ${n} labs pass`);
process.exit(bad ? 1 : 0);
