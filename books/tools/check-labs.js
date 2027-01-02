/* The labs of the site: site/labs/<door>.js, drawn by site/labkit.js. tools/check-site.js calls this script, and it also runs alone:

     node books/tools/check-labs.js                     every lab
     node books/tools/check-labs.js A1.1.6              one lab, while it is being written
     node books/tools/check-labs.js A1.1.6 say [n]      prints what that lab says for every setting of samples(), or for n of them
     node books/tools/check-labs.js more 2000           2,000 settings by luck for each lab, in place of 100

   For every lab: its file is named after its unit, and site/data/index.json has its name. What it shows in every setting of
   samples() is what tools/labs/<door>.py works out without the lab's code. The same setting gives the same result twice, and
   the lab leaves the setting as it was. For a lab that site/labkit.js draws, also:
     - the same holds for every value of every control, and for settings that luck puts together: a learner gets there too
     - the controls can reach every setting of samples(), and the one at the start
     - the question has one right answer each time, which can be typed, and with choices each choice is right in some setting
     - a goal is not reached at the start, and the settings that it names do reach it, one after the other
     - no sentence holds an undefined value, two spaces, a dash, "a 8", "the 3th" or a word twice in a row, and none is
       longer than a phone can show well. Where a one seems to stand before a plural ("1 buckets"), the script prints the
       sentence and goes on: somebody has to read it */
'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const books = path.join(__dirname, '..');
const KIT = require(path.join(books, 'site', 'labkit.js'));
const folder = path.join(books, 'site', 'labs');

function near(a, b) { // the same result, and numbers that differ only in their last digits count as the same
  if (typeof a === 'number' && typeof b === 'number') return a === b || Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));
  if (Array.isArray(a)) return Array.isArray(b) && a.length === b.length && a.every((x, i) => near(x, b[i]));
  if (a && typeof a === 'object') return !!b && typeof b === 'object' && !Array.isArray(b) && Object.keys(a).sort().join() === Object.keys(b).sort().join() && Object.keys(a).every(k => near(a[k], b[k]));
  return a === b;
}
function all() {
  return fs.readdirSync(folder).filter(f => /^[a-d]\d-\d{4}\.js$/.test(f)).sort().map(f => ({ door: f.slice(0, -3), lab: require(path.join(folder, f)) }));
}
// can the controls of this lab make this setting?
function odd(lab, S) {
  const keys = lab.controls.map(d => d.c).sort(), have = Object.keys(S).sort();
  if (keys.join() !== have.join()) return 'its values are ' + have.join(', ') + ', and the controls are ' + keys.join(', ');
  for (const d of lab.controls) {
    const v = S[d.c];
    if (d.is === 'dial' && !(typeof v === 'number' && v >= d.min && v <= d.max && Math.abs((v - d.min) / (d.step || 1) - Math.round((v - d.min) / (d.step || 1))) < 1e-9)) return d.c + ' = ' + v + ' is not on its dial';
    if (d.is === 'pick' && !d.options.some(o => o[0] === v)) return d.c + ' = ' + v + ' is not one of its choices';
    if (d.is === 'taps' && !(Array.isArray(v) && v.length === d.n && v.every(x => x === 0 || x === 1))) return d.c + ' is not a row of ' + d.n + ' cells';
    if (d.is === 'order' && !(Array.isArray(v) && v.slice().sort((a, b) => a - b).every((x, i) => x === i) && d.items(S).length === v.length)) return d.c + ' is not an order of its items';
    if (d.is === 'next' && !(Number.isInteger(v) && v >= 1 && v <= d.of)) return d.c + ' = ' + v + ' is not one of its ' + d.of + ' cases';
    if (!['dial', 'pick', 'taps', 'order', 'next'].includes(d.is)) return 'there is no control of the kind ' + d.is;
  }
  return '';
}
// every value of every control, one at a time from the start, and then settings that luck puts together
function wider(lab, luckily) {
  const values = d => d.is === 'dial' ? Array.from({ length: Math.floor((d.max - d.min) / (d.step || 1) + 1e-9) + 1 }, (x, i) => Number((d.min + i * (d.step || 1)).toFixed(6)))
    : d.is === 'pick' ? d.options.map(o => o[0]) : d.is === 'next' ? Array.from({ length: d.of }, (x, i) => i + 1)
    : d.is === 'taps' ? [0, 1].map(x => Array(d.n).fill(x)) : [lab.start[d.c].slice().reverse()];
  const out = [], luck = KIT.chance(lab.code.split('').reduce((a, c) => a * 31 % 9973 + c.charCodeAt(0), 7)), one = list => list[Math.floor(luck() * list.length)];
  lab.controls.forEach(d => values(d).forEach(v => { const S = KIT.copy(lab.start); S[d.c] = KIT.copy(v); out.push(S); }));
  for (let n = 0; n < luckily; n++) {
    const S = {};
    lab.controls.forEach(d => {
      if (d.is === 'taps') { const dense = luck(); S[d.c] = Array.from({ length: d.n }, () => luck() < dense ? 1 : 0); }
      else if (d.is === 'order') { const v = lab.start[d.c].slice(); for (let i = v.length - 1; i > 0; i--) { const j = Math.floor(luck() * (i + 1)); [v[i], v[j]] = [v[j], v[i]]; } S[d.c] = v; }
      else S[d.c] = one(values(d));
    });
    out.push(S);
  }
  return out;
}
const NOT_MANY = /^(is|was|has|does|its|this|thus|as|us|plus|minus|less|times|across|always|class|pass|loss|process|address|access|bus|gas|guess|yes|versus|perhaps|goes|comes|stays|stands|waits|gets|makes|takes|needs|holds|gives|leaves|counts|means|says|sends|asks|starts|ends|runs|stops|moves|falls|rises|turns|wins|keeps|lets|meets|reads|writes|arrives|becomes|equals|beats|costs|finds|loses|misses|passes|prints|returns|shows|uses|works|sits|sees|calls|brings|tells|lies|fits)$/;
function oneMany(t) { // "1 buckets", or a one before another plural. Not "B1 begins", and not "2 and 1 knocks"
  return (t.replace(/\*\*|`[^`]*`/g, '').replace(/\d+ and 1 /g, '').match(/(?:^|[^\w.,:#\u2212\/\u00d7-])1 [a-z]+s\b/g) || []).filter(x => !NOT_MANY.test(x.split(' ').pop()));
}
function twice(t) { // "the the", but not the "and" after the name AND
  const w = t.split(' ');
  return w.some((x, i) => i && /^[A-Za-z]{2,}$/.test(w[i - 1]) && w[i - 1] !== w[i - 1].toUpperCase() && x.replace(/[^A-Za-z]+$/, '').toLowerCase() === w[i - 1].toLowerCase());
}
function badText(t, most) {
  if (typeof t !== 'string' || !t.trim()) return 'it is empty';
  if (/undefined|NaN|\[object|\bnull\b|Infinity/.test(t.replace(/`[^`]*`/g, ''))) return 'it holds a value that is missing';
  if (/[\u2013\u2014]/.test(t)) return 'it has a dash';
  if (/ {2}|\n|^ | $/.test(t)) return 'it has a space too many';
  const bare = t.replace(/`[^`]*`/g, '').replace(/\*\*/g, '');
  if (/\ba (8\d*|11|18)\b|\ban (?!8|11\b|18\b)\d/i.test(bare)) return 'it has "a" where "an" belongs, or the other way round';
  if (/\b(\d*[02-9])?(1(?!st\b)|2(?!nd\b)|3(?!rd\b))(st|nd|rd|th)\b|\b\d*1[123](st|nd|rd)\b/.test(bare.replace(/\b\d*1[123]th\b/g, ''))) return 'it has a wrong ending on a number, such as 3th';
  if (/[.?!]$/.test(bare) && twice(bare)) return 'it has a word twice in a row';
  if (/-\d/.test(t.replace(/`[^`]*`/g, '')) && /(^|[\s(=])-\d/.test(t.replace(/`[^`]*`/g, ''))) return 'its minus sign is a hyphen';
  if ((t.match(/\*\*/g) || []).length % 2 || (t.match(/`/g) || []).length % 2) return 'its bold letters or its code do not end';
  if (most && t.replace(/\*\*|`/g, '').length > most) return 'it has ' + t.length + ' characters, and ' + most + ' is the most';
  return '';
}

function check(codes, fail, index, luckily) {
  const labs = all().filter(x => !codes.length || codes.includes(x.lab.code)), count = { labs: 0, settings: 0, goals: 0, look: [] };
  const open = index.open.filter(o => o.lab).map(o => o.code + ' ' + o.lab).sort(), have = all().map(x => x.lab.code + ' ' + x.lab.name).sort();
  if (!codes.length && open.join('|') !== have.join('|')) fail('site/labs/ has ' + (have.join(', ') || 'no lab') + ', and the index names ' + (open.join(', ') || 'none'));
  const ask = [];
  for (const { door, lab } of labs) {
    const o = index.open.find(x => x.code === lab.code), at = 'site/labs/' + door + '.js';
    if (!o || o.door.toLowerCase() !== door) fail(at + ' is the lab of ' + lab.code + ', which has another door');
    if (!/^Lab: /.test(lab.name) || lab.name.length > 34) fail(at + ': its name, "' + lab.name + '", does not begin with Lab:, or is too long for a tab');
    const mine = lab.samples(), settings = lab.mount ? mine : mine.concat(wider(lab, luckily === undefined ? 100 : luckily));
    if (mine.length < 12) fail(at + ': samples() has ' + mine.length + ' settings. Give at least 12');
    if (!fs.existsSync(path.join(__dirname, 'labs', door.replace(/-/g, '_') + '.py'))) fail(at + ' has no second way in tools/labs/');
    ask.push({ door, lab, at, settings, got: settings.map(S => {
      const was = JSON.stringify(S), R = lab.run(S), again = lab.run(KIT.copy(S));
      if (JSON.stringify(S) !== was) fail(at + ': run() changes the setting ' + was);
      if (JSON.stringify(R) !== JSON.stringify(again)) fail(at + ': the setting ' + was + ' gives two results');
      return JSON.parse(JSON.stringify(R));
    }) });
    count.labs++; count.settings += settings.length;
  }
  if (!ask.length) return count;
  const want = JSON.parse(execFileSync('python3', ['-B', path.join(__dirname, 'lab_answers.py')], { input: JSON.stringify(ask.map(a => [a.door, a.settings])), encoding: 'utf8', maxBuffer: 1 << 28 }));
  ask.forEach((a, n) => a.settings.forEach((S, i) => {
    if (!near(a.got[i], want[n][i])) fail(a.at + ': with ' + JSON.stringify(S) + ' the lab gives ' + JSON.stringify(a.got[i]).slice(0, 400) + ', and tools/labs gives ' + JSON.stringify(want[n][i]).slice(0, 400));
  }));
  for (const { lab, at, settings } of ask) {
    if (lab.mount) continue;
    const say = (what, t, most) => { const bad = badText(t, most); if (bad) fail(at + ', ' + what + ': ' + bad + ': ' + JSON.stringify(t)); if (oneMany(String(t)).length && !count.look.some(l => l.includes(oneMany(t)[0]) && l.startsWith(at))) count.look.push(at + ', ' + what + ': ' + t); };
    say('title', lab.title, 48); say('how', lab.how, 330); if (lab.more) say('more', lab.more, 260);
    ['go', 'first', 'again'].forEach(k => { if (k in lab) say(k, lab[k], k === 'go' ? 24 : 120); });
    lab.head.forEach((h, i) => say('the head ' + (i + 1) + ' of the table', h, 30));
    lab.controls.forEach(d => {
      say('the label of ' + d.c, d.label, 44);
      if (d.is === 'dial') {
        const step = d.step || 1, top = (d.max - d.min) / step;
        if (Math.abs(top - Math.round(top)) > 1e-6) fail(at + ': the dial ' + d.c + ' goes from ' + d.min + ' to ' + d.max + ', which is no whole number of steps of ' + step);
        for (let i = 0; i <= Math.min(1000, Math.round(top)); i++) { const v = Number((d.min + i * step).toFixed(6)); say('the dial ' + d.c + ' at ' + v, d.says ? d.says(v) : KIT.num(v), 40); }
      }
      if (d.is === 'pick') d.options.forEach(x => say('a choice of ' + d.c, x[1], 44));
      if (d.is === 'next') for (let v = 1; v <= d.of; v++) if (d.says) say('what stands beside ' + d.c, d.says(v), 90);
      if (d.is === 'taps') for (let i = 0; i < d.n; i++) if (d.tell) say('the name of cell ' + (i + 1) + ' of ' + d.c, d.tell(i), 60);
      if (d.is === 'order') d.items(lab.start).forEach(t => say('an item of ' + d.c, t, 90));
    });
    const wrong = odd(lab, lab.start);
    if (wrong) fail(at + ': the setting at the start: ' + wrong);
    const right = new Set(), options = new Map();
    settings.concat([lab.start]).forEach(S => {
      const bad = odd(lab, S), R = lab.run(S), key = JSON.stringify(S);
      if (bad) fail(at + ': the setting ' + key + ': ' + bad);
      say('what it says with ' + key, lab.say(S, R, null), 330);
      const row = lab.row(S, R);
      lab.controls.forEach(d => { // a control that this setting hides must not change what happens
        if (!d.when || d.when(S)) return;
        const T = KIT.copy(S);
        T[d.c] = d.is === 'dial' ? (S[d.c] === d.min ? d.max : d.min) : d.is === 'pick' ? d.options.find(x => x[0] !== S[d.c])[0] : d.is === 'taps' ? S[d.c].map(x => 1 - x) : d.is === 'order' ? S[d.c].slice().reverse() : S[d.c] % d.of + 1;
        const Q = lab.run(T);
        if (lab.say(T, Q, null) !== lab.say(S, R, null) || JSON.stringify(lab.row(T, Q)) !== JSON.stringify(row) || (lab.ask && lab.ask(S) && lab.of(Q, T) !== lab.of(R, S))) fail(at + ': with ' + key + ' the control ' + d.c + ' is hidden, and its value still changes what happens');
      });
      if (row.length !== lab.head.length) fail(at + ': the table has ' + lab.head.length + ' heads and a row of ' + row.length);
      row.forEach((c, i) => { if (String(c) !== '') say('the cell under ' + lab.head[i] + ' with ' + key, String(c), 60); });
      const q = lab.ask ? lab.ask(S) : null;
      if (!q) return;
      say('the question with ' + key, q.q, 200);
      if (!/\?$/.test(q.q)) fail(at + ': the question "' + q.q + '" has no question mark at its end');
      const a = lab.of(R, S);
      if (q.options) {
        q.options.forEach(x => { say('a choice', x[1], 90); options.set(String(x[0]), x[1]); });
        if (q.options.filter(x => String(x[0]) === String(a)).length !== 1) fail(at + ': with ' + key + ' the answer ' + JSON.stringify(a) + ' is not one of the choices');
      } else if (typeof a !== 'number' || !isFinite(a)) fail(at + ': with ' + key + ' the answer is ' + JSON.stringify(a) + ', and the question asks for a number');
      else {
        if (Math.abs(a * 1000 - Math.round(a * 1000)) > 1e-6) fail(at + ': with ' + key + ' the answer is ' + a + ', which nobody can type. Let of() round it, and let the question say how');
        if (a < 0 && !lab.minus) fail(at + ': with ' + key + ' the answer is ' + a + '. The number pad of a phone has no minus sign: give the lab minus: true');
        if (q.unit) say('the unit with ' + key, q.unit, 30);
      }
      right.add(String(a));
    });
    if (lab.ask && right.size < 2) fail(at + ': every setting has the same answer');
    options.forEach((words, key) => { if (!right.has(key)) fail(at + ': the choice "' + words + '" is never right'); });
    if (lab.goals.length < 3 || lab.goals.length > 5) fail(at + ': it has ' + lab.goals.length + ' goals. Give 3 to 5');
    lab.goals.forEach((g, i) => {
      const where = 'goal ' + (i + 1);
      say(where, g.ask, 200); say(where + ', what it shows', g.then, 260);
      const tries = [], first = { S: lab.start, R: lab.run(lab.start), g: null };
      if (g.hit(first.S, first.R, [first])) fail(at + ', ' + where + ' is reached before anything was changed');
      if (!g.by || !g.by.length) fail(at + ', ' + where + ' names no setting that reaches it');
      const hits = g.by.map(S => { const bad = odd(lab, S); if (bad) fail(at + ', ' + where + ': ' + bad); const R = lab.run(S); tries.push({ S, R, g: null }); return !!g.hit(S, R, tries); });
      if (!hits[hits.length - 1] || hits.slice(0, -1).some(Boolean)) fail(at + ', ' + where + ': the settings that it names ' + (hits[hits.length - 1] ? 'reach it too early' : 'do not reach it'));
      count.goals++;
    });
  }
  return count;
}
module.exports = { check, all };

if (require.main === module) {
  const args = process.argv.slice(2), codes = args.filter(a => /^[A-Da-d]\d\.\d+\.\d+$/.test(a)).map(a => a.toUpperCase()), at = args.indexOf('say'), more = args.indexOf('more');
  const index = JSON.parse(fs.readFileSync(path.join(books, 'site', 'data', 'index.json'), 'utf8')), stop = m => { console.error('FAILED: ' + m); process.exit(1); };
  const n = check(codes, stop, index, more >= 0 ? Number(args[more + 1]) || 2000 : undefined);
  if (at >= 0) for (const { lab } of all().filter(x => codes.includes(x.lab.code) && !x.lab.mount)) {
    let list = lab.samples();
    const most = Number(args[at + 1]) || list.length, step = Math.max(1, Math.floor(list.length / most));
    list = [lab.start].concat(list.filter((x, i) => i % step === 0).slice(0, most));
    console.log(lab.name + '\n' + lab.how + '\n');
    for (const S of list) {
      const R = lab.run(S), q = lab.ask && lab.ask(S);
      console.log(JSON.stringify(S));
      if (q) console.log('  ' + q.q + (q.options ? ' [' + q.options.map(o => o[1]).join(' | ') + ']' : q.unit ? ' (' + q.unit + ')' : '') + ' -> ' + lab.of(R, S));
      console.log('  ' + lab.say(S, R, null) + '\n  ' + lab.head.map((h, i) => h + ': ' + lab.row(S, R)[i]).join(' · '));
    }
    const lucky = wider(lab, 300).slice(-300).map(S => ({ S, R: lab.run(S), g: null }));
    lab.goals.forEach((g, i) => console.log('\ngoal ' + (i + 1) + ': ' + g.ask + '\n  ' + g.then + '\n  ' + g.by.map(x => JSON.stringify(x)).join(' then ') + (g.by.length === 1 ? '\n  ' + lucky.filter(t => g.hit(t.S, t.R, [t])).length + ' of 300 settings by luck reach it' : '')));
    if (lab.more) console.log('\n' + lab.more);
  }
  n.look.forEach(l => console.log('a one before a plural? ' + l));
  console.log(`site/labs: ${n.labs} labs, ${n.settings} settings worked out again in tools/labs, ${n.goals} goals that can be reached`);
}
