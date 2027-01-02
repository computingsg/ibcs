/* Typed SQL, checked without a browser: tools/check-site.js hands over every blank of kind "sql" that the pages hold, and this
   file runs them in the same SQLite (lib/sqljs) and with the same judge (site/sql-judge.js) as the page does.
     fault(f, here)          what is wrong with the shape of a blank, or nothing
     run(blanks, fail)       runs them all, and promises the numbers for the last line
   A blank is { k: 'sql', l, db, kind, lines, order?, start?, before?, then?, ask?, tries?, bad? }: the head of site/sql-judge.js
   says what each is. Of every blank the model is right on both sets of rows. Its answer on the second set is another one than
   on the rows in the book, or else a wrong query of its list is caught there. Every wrong query gets its code, and every hint shows. */
'use strict';
const fs = require('fs');
const path = require('path');
const books = path.join(__dirname, '..'), lib = path.join(books, '..', 'lib', 'sqljs');
const JUDGE = require(path.join(books, 'site', 'sql-judge.js'));
const KINDS = { query: ['order'], change: [], whole: [], view: ['then', 'ask'], table: ['tries'] };
const CODES = ['error', 'nothing', 'columns', 'extra', 'missing', 'order', 'second', 'tables', 'toomany', 'open', 'stale', 'half', 'refused', 'letin'];
const list = (x, one) => Array.isArray(x) && x.length > 0 && x.every(one);
const text = x => typeof x === 'string' && x.trim() !== '';
const line = x => typeof x === 'string' && x === x.replace(/\s+$/, '') && !/[\t\u2013\u2014\u2018\u2019\u201c\u201d\u2212]/.test(x);

const dbs = {};
function database(name) {
  const file = path.join(books, 'site', 'data', 'db-' + name + '.json');
  if (!dbs[name]) dbs[name] = name === 'samples' ? samples().db : fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : null;
  return dbs[name];
}
function samples() { return JSON.parse(fs.readFileSync(path.join(__dirname, 'sql-samples.json'), 'utf8')); }

function fault(f) {
  const may = ['k', 'l', 'db', 'kind', 'lines', 'start', 'before', 'bad'].concat(KINDS[f.kind] || []), odd = Object.keys(f).find(k => !may.includes(k));
  if (!KINDS[f.kind]) return 'the kind of a blank for SQL is ' + Object.keys(KINDS).join(', ') + ', not "' + f.kind + '"';
  if (odd) return 'a blank for SQL of kind "' + f.kind + '" takes no "' + odd + '"';
  if (!/^[a-z][a-z0-9-]*$/.test(f.db || '') || !database(f.db)) return 'no file site/data/db-' + f.db + '.json';
  if (!list(f.lines, l => text(l) && line(l))) return 'the model is a list of lines, without dashes, curly quotes or spaces at the end';
  if (f.start && (!list(f.start, line) || f.start.join('\n') === f.lines.join('\n'))) return 'the text that stands in the box at the start is a list of lines, and not the answer';
  if (f.before && !list(f.before, text)) return '"before" is a list of statements';
  if (f.kind === 'view' && (!list(f.then, text) || !text(f.ask))) return 'a view needs "then" (statements that change the tables) and "ask" (the query that the page asks it)';
  if (f.kind === 'table' && (!list(f.tries, t => Array.isArray(t) && t.length === 3 && text(t[0]) && typeof t[1] === 'boolean' && text(t[2])) || !f.tries.some(t => t[1]) || f.tries.every(t => t[1]))) return '"tries" is a list of [statement, whether it may go in, what it is], with some of both';
  const sorts = /\bORDER\s+BY\b/i.test(f.lines.join('\n'));
  if (f.kind === 'query' && sorts !== !!f.order) return sorts ? 'the model sorts its rows, so the blank says which columns are in order (order)' : 'the blank asks for an order, and the model does not sort';
  if (f.order && !list(f.order, n => Number.isInteger(n) && n >= 0)) return '"order" is a list of columns, counted from 0';
  if (f.bad && !list(f.bad, b => Array.isArray(b) && (b.length === 2 || b.length === 3) && text(b[0]) && CODES.includes(b[1]) && (b.length === 2 || (text(b[2]) && b[1] !== 'error')))) return '"bad" is a list of [wrong SQL, its code, a hint for it], and SQL that does not run has no hint';
  return '';
}

// one blank: every sentence that says what is wrong with it
function tried(SQL, where, f) {
  const data = database(f.db), make = JUDGE.engine(SQL, data, f), model = f.lines.join('\n'), out = [], n = { wrong: 0, hints: 0 };
  const own = JUDGE.judge(f, model, make);
  if (!own.ok) return [[where + ': the page would turn down its own model (' + own.code + '): ' + own.say], n];
  if (own.note) out.push(where + ': the model itself gets the note "' + own.note + '"');
  if (f.start && JUDGE.judge(f, f.start.join('\n'), make).ok) out.push(where + ': the text that stands in the box at the start is right already');
  if (f.kind !== 'table') {
    const both = JSON.parse(JUDGE.gives(f, model, make)), same = JSON.stringify(both[0]) === JSON.stringify(both[1]);
    if (f.kind === 'query' && !both[0][1].length) out.push(where + ': the model shows no rows on the rows in the book');
    if (f.kind === 'query' && f.order && f.order.some(c => c >= both[0][0])) out.push(where + ': "order" names a column that the model does not show');
    if (f.kind === 'view' && both.some(b => b.slice(1).some((x, i) => JSON.stringify(x) === JSON.stringify(b[i])))) out.push(where + ': a statement of "then" does not change what the view shows');
    if ((f.kind === 'query' || f.kind === 'view') && same) out.push(where + ': the model gives the same answer on the second set of rows, so an answer with its values typed in would pass');
    if (f.kind === 'change' || f.kind === 'whole') for (const which of ['print', 'second']) {
      const a = make(which), before = a.dump(); a.run(model); a.settle();
      const after = a.dump(); a.close();
      if (Object.keys(before).every(t => JSON.stringify(JUDGE.bag(before[t])) === JSON.stringify(JUDGE.bag(after[t])))) out.push(where + ': the model changes nothing on the ' + (which === 'print' ? 'rows in the book' : 'second set of rows'));
    }
    if ((f.kind === 'change' || f.kind === 'whole') && !(f.bad || []).some(b => b[1] === 'second')) out.push(where + ': list a wrong answer that is right for the rows in the book and is caught on the second set (code "second"), or the second set proves nothing here');
  }
  (f.bad || []).forEach(b => {
    const r = JUDGE.judge(f, b[0], make);
    n.wrong++;
    if (r.code !== b[1]) out.push(where + ': the wrong answer "' + b[0].replace(/\s+/g, ' ') + '" gets the code "' + r.code + '" and not "' + b[1] + '": ' + r.say);
    if (b[2]) { n.hints++; if (!r.say.endsWith(' ' + b[2])) out.push(where + ': the hint for "' + b[0].replace(/\s+/g, ' ') + '" does not show. An earlier hint may fit the same rows'); }
  });
  return [out, n];
}

// blanks: [{ at, f, want? }]. want is the second answer to a fresh question: { print: rows, second: rows, order } or, for a change, { print: { Table: rows }, second: ... }.
// For a table to make it is { tries: [[statement, whether it may go in], ...] }, in the order of the blank's own list
function run(blanks, fail) {
  return require(path.join(lib, 'sql-wasm.js'))({ locateFile: f => path.join(lib, f) }).then(SQL => {
    const count = { blanks: blanks.length, wrong: 0, hints: 0, again: 0, samples: 0, codes: 0 };
    const S = samples(), codes = new Set(['ok']);
    S.samples.forEach(s => {
      const at = 'tools/sql-samples.json, "' + s.id + '"', no = fault(s.f), [bad] = no ? [[no]] : tried(SQL, at, s.f);
      if (bad.length) fail(bad[0]);
      const make = JUDGE.engine(SQL, S.db, s.f);
      s.f.bad.forEach(b => codes.add(b[1]));
      s.right.forEach(([t, note]) => { const r = JUDGE.judge(s.f, t, make); if (!r.ok || !(note ? (r.note || '').startsWith(note) : !r.note)) fail(at + ': the right answer "' + t + '" is ' + (r.ok ? 'taken with the note "' + r.note + '"' : 'turned down: ' + r.say)); });
      count.samples += 1 + s.f.bad.length + s.right.length;
    });
    const missed = CODES.filter(c => !codes.has(c));
    if (missed.length) fail('tools/sql-samples.json has no answer with the code ' + missed.join(', '));
    count.codes = codes.size;
    blanks.forEach(b => {
      const [bad, n] = tried(SQL, b.at, b.f);
      if (bad.length) fail(bad.join('\n  '));
      count.wrong += n.wrong; count.hints += n.hints;
      if (!b.want) return;
      const make = JUDGE.engine(SQL, database(b.f.db), b.f), w = b.want.sql || {}, order = b.want.order || null;
      if (b.f.kind === 'table') {   // a table to make shows no rows. The second answer says again, for each statement of "tries", whether it may go in
        const here = JSON.stringify(b.f.tries.map(t => [t[0], t[1]])), there = JSON.stringify(w.tries || null);
        if (here !== there) fail(b.at + ': the page and the second answer do not let in the same rows: ' + here.slice(0, 600) + ' and ' + there.slice(0, 600));
        count.again++;
        return;
      }
      if (JSON.stringify(order) !== JSON.stringify(b.f.order || null)) fail(b.at + ': the page asks for the order ' + JSON.stringify(b.f.order || null) + ', and the second answer for ' + JSON.stringify(order));
      for (const which of ['print', 'second']) {
        const a = make(which), out = a.run(b.f.lines.join('\n')), asked = b.f.kind === 'view' ? a.run(b.f.ask) : b.f.kind === 'query' ? out : null;   // a view is asked the page's question
        const rows = asked ? asked.filter(r => r.cols.length).pop().rows : (a.settle(), a.dump());
        a.close();
        const eq = (x, y) => JSON.stringify(JUDGE.bag(x)) === JSON.stringify(JUDGE.bag(y || []));
        const ok = asked ? eq(rows, w[which]) && (!order || JSON.stringify(rows.map(r => order.map(i => r[i]))) === JSON.stringify(w[which].map(r => order.map(i => r[i])))) : w[which] && Object.keys(rows).every(t => eq(rows[t], w[which][t]));
        if (!ok) fail(b.at + ': on the ' + (which === 'print' ? 'rows in the book' : 'second set of rows') + ' the model and the second answer differ: ' + JSON.stringify(rows).slice(0, 300) + ' and ' + JSON.stringify(w[which]).slice(0, 300));
      }
      count.again++;
    });
    return count;
  });
}
module.exports = { fault, run, samples, database };
if (require.main === module) run([], m => { console.error('FAILED: ' + m); process.exit(1); }).then(n => console.log(n.samples + ' sample answers, ' + n.codes + ' codes'));
