/* Marks SQL by running it. What a learner typed and the model both run on two sets of rows: the rows in the book and another
   set. So a query with the answers typed in, or with > in place of >=, is not right by luck. The names of the columns do not
   count, another order of the columns is forgiven with a note, and the order of the rows counts where the question asks for one.
   Nothing here knows the page: site/sql-worker.js runs it in the browser and tools/check-site.js in Node, both with SQLite
   (lib/sqljs).

   data  { create: [CREATE TABLE ...], cols: { Table: [its columns] }, print: { Table: [rows] }, second: { Table: [rows] } }
         site/data/db-<name>.json, made by tools/make-db.py from code/<name>.json
   task  { kind, lines: [the model, one clause to a line], order?, before?, then?, ask?, tries?, bad? }
         order   the columns, counted from 0, whose order of rows counts
         before  statements that run first, such as a view that the question asks
         then, ask   of a view: the view is asked, each statement of "then" changes the tables, and it is asked again
         tries   of a table: [a statement, whether it may go in, what it is in words]
         bad     [a wrong query, the code that it gets, a hint for it?]. The hint shows for every query that gives the same rows
   kind  query   rows to show
         change  rows to add, to change or to take out. All tables are compared afterwards
         whole   the same, and done together or not at all: the power goes after each statement in turn
         view    a question that is kept: it is asked, the tables change, and it is asked again
         table   a table to make, marked by the rows that it lets in and turns down

   judge(task, text, make)  { ok, code, say, note? }. The codes: ok, empty, error, nothing, columns, extra, missing, order,
                            second, tables, toomany, open, stale, half, refused, letin. "error" and "empty" are no wrong answers
   run(task, text, make)    what a learner sees who tries the SQL out on the rows in the book: { ok, say, shows: [...] }
   engine(SQL, data, task)  make(which), which gives a fresh database with one of the two sets of rows */
(function (root) {
  'use strict';
  var MOST = 5000;   // rows of one answer. Above that a condition is missing

  // ---------- rows as bags ----------
  function val(v) { return v === null || v === undefined ? '\u2205' : typeof v === 'number' ? String(Math.round(v * 100) / 100) : String(v); }
  function key(row) { return row.map(val).join('\u001f'); }
  function bag(rows) { return rows.map(key).sort(); }
  function same(a, b) { return a.length === b.length && a.every(function (x, i) { return x === b[i]; }); }
  function minus(a, b) { // what a has and b has not, each thing as often as it is there
    var n = {};
    b.forEach(function (x) { n['k' + x] = (n['k' + x] || 0) + 1; });
    return a.filter(function (x) { if (n['k' + x]) { n['k' + x]--; return false; } return true; });
  }
  function some(n, word) { return n + ' ' + word + (n === 1 ? '' : 's'); }
  function last(results) { return results.filter(function (r) { return r.cols.length; }).pop(); }
  function orders(n) { // every order of n columns
    if (n === 1) return [[0]];
    var out = [];
    orders(n - 1).forEach(function (p) { for (var i = 0; i <= p.length; i++) out.push(p.slice(0, i).concat([n - 1], p.slice(i))); });
    return out;
  }

  // ---------- the text ----------
  // a phone types curly quotes, a long dash for two hyphens, and spaces that are no spaces
  function tidy(text) {
    return String(text).replace(/[\u2018\u2019\u201a\u2032]/g, "'").replace(/[\u201c\u201d\u201e\u2033]/g, '"').replace(/\u2014/g, '--').replace(/[\u2212\u2013]/g, '-').replace(/[\u00a0\u2002\u2003\u2007\u2009\u202f]/g, ' ');
  }
  function tokens(text) { // words, numbers, signs, 'texts' and "names", without comments
    return tidy(text).match(/--[^\n]*|\/\*[\s\S]*?(?:\*\/|$)|'(?:[^']|'')*'?|"(?:[^"]|"")*"?|[A-Za-z_]\w*|\d+(?:\.\d+)?|[^\s\w]/g) || [];
  }
  function code(text) { return tokens(text).filter(function (t) { return !/^(--|\/\*)/.test(t); }); }
  function isBlank(text) { return !code(text).some(function (t) { return t !== ';'; }); }
  function namesOf(data) {
    var out = {};
    Object.keys(data.cols).forEach(function (t) { out[t.toLowerCase()] = 1; data.cols[t].forEach(function (c) { out[c.toLowerCase()] = 1; }); });
    return out;
  }
  // SQLite takes two things that other databases refuse, and the learner hears of them, also beside a right answer
  function notes(text, data) {
    var t = code(text), up = t.map(function (x) { return x.toUpperCase(); }), out = [], names = namesOf(data), called = {};
    t.forEach(function (x, i) { if (up[i - 1] === 'AS') called[x.replace(/"/g, '').toLowerCase()] = 1; });
    if (t.some(function (x) { var n = x.replace(/"/g, '').toLowerCase(); return x.charAt(0) === '"' && !names[n] && !called[n]; })) out.push('SQLite takes a text in double quotes. Most databases want single quotes.');
    if (up.filter(function (x) { return x === 'SELECT'; }).length === 1 && up.indexOf('GROUP') > 0 && loose(t, up)) out.push('Some databases refuse a column after SELECT that GROUP BY does not name.');
    return out.join(' ');
  }
  function pieces(t, from, to) { // the tokens from one place to another, cut at the commas that stand outside brackets
    var out = [[]], deep = 0;
    for (var i = from; i < to; i++) {
      if (t[i] === '(') deep++;
      if (t[i] === ')') deep--;
      if (t[i] === ',' && !deep) out.push([]); else out[out.length - 1].push(t[i]);
    }
    return out;
  }
  function loose(t, up) { // does SELECT show a plain column that GROUP BY does not name?
    var at = up.indexOf('SELECT') + 1, from = up.indexOf('FROM'), by = up.indexOf('GROUP') + 2, end = by;
    if (from < at || by < from) return false;
    while (end < up.length && ['HAVING', 'ORDER', 'LIMIT', ';'].indexOf(up[end]) < 0) end++;
    var groups = pieces(up, by, end), named = function (p) { return p[p.length - 1]; };
    return pieces(up, at, from).some(function (p, i) {
      if (/^(DISTINCT|ALL)$/.test(p[0])) p = p.slice(1);
      var alias = p.length > 2 && p[p.length - 2] === 'AS' ? p[p.length - 1] : null;
      if (alias) p = p.slice(0, -2);
      if (!/^([A-Z_]\w*|[A-Z_]\w* \. ([A-Z_]\w*|\*)|\*)$/.test(p.join(' '))) return false;   // a count, a sum or a text
      return !groups.some(function (g) { return named(g) === named(p) || named(g) === alias || (g.length === 1 && g[0] === String(i + 1)); });
    });
  }

  // ---------- what the database says, in plain words, and then in its own ----------
  function inWords(e, text, data) {
    var raw = String((e && e.message) || e).replace(/^Error: /, ''), x, say = '', tables = Object.keys(data.cols);
    var word = function (y) { return '`' + y.replace(/`/g, "'") + '`'; };
    if (e && e.most) return 'That is more than ' + String(MOST).replace(/(\d)(\d{3})$/, '$1,$2') + ' rows, so it was stopped. Is a condition missing?';
    if ((x = /^near "([\s\S]*)": syntax error$/.exec(raw))) {
      if (/^(GRANT|REVOKE|TRUNCATE)$/i.test(x[1])) say = 'SQLite has no ' + word(x[1].toUpperCase()) + '.';
      else if (/^START$/i.test(x[1])) say = 'SQLite writes ' + word('BEGIN TRANSACTION') + ', not ' + word('START TRANSACTION') + '.';
      else {
        var lines = tidy(text).split('\n'), on = lines.map(function (l, i) { return code(l).indexOf(x[1]) >= 0 ? i + 1 : 0; }).filter(Boolean);
        say = 'The database cannot read on at ' + word(x[1]) + (lines.length > 1 && on.length === 1 ? ' in line ' + on[0] : '') + '. Look there, and just before it.';
      }
    } else if (/^incomplete input$/.test(raw)) say = 'The statement stops too early. Is a bracket still open, or a word missing at the end?';
    else if ((x = /^unrecognized token: "([\s\S]*)"$/.exec(raw))) say = /^['"]/.test(x[1]) ? 'A text is not closed. Count your quotes.' : 'The database cannot read ' + word(x[1]) + '.';
    else if ((x = /^no such column: ([\s\S]*)$/.exec(raw))) {
      var bare = x[1].split('.').pop().toLowerCase();
      say = tables.some(function (t) { return data.cols[t].some(function (c) { return c.toLowerCase() === bare; }); }) ? 'The table that you ask has no column ' + word(x[1]) + '. Another table has it.' : 'There is no column ' + word(x[1]) + '. If it is a text, put it in single quotes.';
    } else if ((x = /^no such table: (?:main\.)?([\s\S]*)$/.exec(raw))) say = 'There is no table ' + word(x[1]) + '. Here the tables are called ' + tables.join(', ') + '.';
    else if ((x = /^ambiguous column name: ([\s\S]*)$/.exec(raw))) say = 'More than one of your tables has a column ' + word(x[1]) + '. Say which one you mean, as in `Table.column`.';
    else if ((x = /^misuse of aggregate(?: function)?:? (\w+)/.exec(raw))) say = word(x[1]) + ' cannot stand there. That place looks at one row at a time, before any group is made.';
    else if (/GROUP BY clause is required before HAVING|^HAVING clause on a non-aggregate query$/.test(raw)) say = '`HAVING` chooses between groups, and your query makes none.';
    else if ((x = /^UNIQUE constraint failed: ([\s\S]*)$/.exec(raw))) say = 'Turned down. There is a row with the same ' + x[1].split(', ').map(function (y) { return word(y.split('.').pop()); }).join(' and ') + ' already.';
    else if (/^FOREIGN KEY constraint failed$/.test(raw)) say = 'Turned down by a foreign key. It would point at a row that is not there.';
    else if ((x = /^NOT NULL constraint failed: ([\s\S]*)$/.exec(raw))) say = 'Turned down. ' + word(x[1].split('.').pop()) + ' may not be empty.';
    else if ((x = /^CHECK constraint failed: ([\s\S]*)$/.exec(raw))) say = 'Turned down. A value breaks the rule ' + word(x[1]) + '.';
    else if ((x = /^table ([\s\S]+) has (\d+) columns but (\d+) values were supplied$/.exec(raw))) say = word(x[1]) + ' has ' + some(+x[2], 'column') + ', and you give ' + some(+x[3], 'value') + '.';
    else if ((x = /^(\d+) values for (\d+) columns$/.exec(raw))) say = 'You name ' + some(+x[2], 'column') + ' and give ' + some(+x[1], 'value') + '.';
    else if (/^datatype mismatch$/.test(raw)) say = 'A value does not fit the type of its column.';
    else if (/^cannot start a transaction within a transaction$/.test(raw)) say = 'A transaction is open already.';
    else if ((x = /^cannot (commit|rollback) - no transaction is active$/.exec(raw))) say = 'No transaction is open here.';
    else if ((x = /^(?:table|view) ([\s\S]+) already exists$/.exec(raw))) say = 'There is something called ' + word(x[1]) + ' already.';
    else if ((x = /^cannot modify ([\s\S]+) because it is a view$/.exec(raw))) say = word(x[1]) + ' is a view. SQLite does not change rows through a view.';
    var nth = e && e.count > 1 ? ' That is statement ' + e.at + ' of yours.' : '';
    return (say || 'The database cannot run this.') + nth + ' SQLite says: ' + word(raw) + '.';
  }

  function unasked(e) { // why a view cannot be asked
    var raw = String((e && e.message) || e), x;
    if ((x = /no such table: (?:main\.)?([\s\S]*)$/.exec(raw))) return 'is nothing called `' + x[1] + '`';
    if ((x = /no such column: (?:[^.]*\.)?([\s\S]*)$/.exec(raw))) return 'is no column `' + x[1] + '` in it';
    return 'came the message `' + raw + '`';
  }

  // ---------- the database ----------
  function engine(SQL, data, task) {
    var kept = {};
    function first(which) { // the tables with their rows, made once for each set and then copied
      var db = new SQL.Database();
      db.run('PRAGMA foreign_keys = ON');
      data.create.forEach(function (c) { db.run(c); });
      Object.keys(data.cols).forEach(function (t) { data[which][t].forEach(function (r) { db.run('INSERT INTO ' + t + ' VALUES (' + r.map(function () { return '?'; }).join(', ') + ')', r); }); });
      ((task && task.before) || []).forEach(function (s) { db.run(s); });
      var bytes = db['export']();
      db.close();
      return bytes;
    }
    return function (which) {
      var db = new SQL.Database(kept[which] || (kept[which] = first(which)));
      db.run('PRAGMA foreign_keys = ON');
      return {
        data: data,
        run: function (text, stop) { // what each statement gives: { cols, rows }. "stop": only so many statements
          var out = [], it = db.iterateStatements(tidy(text)), step;
          try {
            while (!(step = it.next()).done) {
              var st = step.value, cols = st.getColumnNames(), rows = [];
              while (st.step()) {
                rows.push(st.get());
                if (rows.length > MOST) { var big = new Error('too many rows'); big.most = true; throw big; }
              }
              out.push({ cols: cols, rows: rows });
              if (out.length === stop) { st.free(); break; }
            }
          } catch (e) { e.at = out.length + 1; e.count = code(text).join(' ').split(/ ?; ?/).filter(Boolean).length; throw e; }
          return out;
        },
        dump: function () {
          var o = {};
          Object.keys(data.cols).forEach(function (t) { try { var r = db.exec('SELECT * FROM ' + t)[0]; o[t] = r ? r.values : []; } catch (e) { o[t] = []; } });
          return o;
        },
        made: function () { // tables and views that the data does not have
          var r = db.exec("SELECT type, name FROM sqlite_master WHERE type IN ('table', 'view') ORDER BY rowid")[0];
          return (r ? r.values : []).filter(function (x) { return !data.cols[x[1]]; });
        },
        columns: function (name) { var r = db.exec('PRAGMA table_info("' + name.replace(/"/g, '""') + '")')[0]; return (r ? r.values : []).map(function (x) { return [x[1], x[2]]; }); },
        settle: function () { // a transaction that is still open at the end goes, as it does when a program stops. True when there was one
          try { db.run('BEGIN'); } catch (e) { try { db.run('ROLLBACK'); } catch (e2) { /* nothing was open after all */ } return true; }
          db.run('ROLLBACK');
          return false;
        },
        close: function () { db.close(); }
      };
    };
  }

  // ---------- comparing ----------
  function compare(want, got, order, other, it) {
    it = it || 'Your query';
    if (!got) return { ok: false, code: 'nothing', say: 'The statement ran, and it shows no table. A question starts with `SELECT`.' };
    if (got.cols.length !== want.cols.length) return { ok: false, code: 'columns', say: 'The question asks for ' + some(want.cols.length, 'column') + ', and ' + it.toLowerCase() + ' shows ' + got.cols.length + '.' };
    var note = '', rows = got.rows, n = want.cols.length;
    if (!same(bag(want.rows), bag(rows)) && n > 1 && n < 6) {
      var turned = function (q) { return got.rows.map(function (r) { return q.map(function (i) { return r[i]; }); }); };
      var p = orders(n).filter(function (q) { return same(bag(want.rows), bag(turned(q))); })[0];
      if (p) { rows = turned(p); note = 'Your columns stand in another order than the question names them. Here that does not matter.'; }
    }
    var more = minus(rows.map(key), want.rows.map(key)).length, less = minus(want.rows.map(key), rows.map(key)).length;
    if (more || less) {
      var lead = other ? it + ' is right for the rows in your book. On another set of rows it ' : it + ' ', say = '';
      if (!rows.length) say = lead + 'shows no rows.';
      else if (!other && more === less && rows.length === want.rows.length && n > 1) {
        var off = want.cols.map(function (c, i) { var one = function (r) { return [r[i]]; }; return same(bag(want.rows.map(one)), bag(rows.map(one))) ? 0 : i + 1; }).filter(Boolean);
        if (off.length && off.length < n) say = 'The number of rows is right. Column ' + off.join(' and ') + (off.length > 1 ? ' do' : ' does') + ' not hold what the question asks for.';
        if (!off.length) say = 'Each column by itself is right, and the values stand beside the wrong ones.';
      }
      return { ok: false, code: other ? 'second' : more ? 'extra' : 'missing', say: say || lead + [more ? 'shows ' + some(more, 'row') + ' too many' : '', less ? 'misses ' + some(less, 'row') : ''].filter(Boolean).join(' and ') + '.' };
    }
    var inOrder = function (list) { return list.map(function (r) { return key(order.map(function (i) { return r[i]; })); }); };
    if (order && !same(inOrder(want.rows), inOrder(rows))) return { ok: false, code: other ? 'second' : 'order', say: other ? 'The rows in your book stand in the right order by luck. On another set of rows they do not.' : 'These are the right rows, and not in the order that the question asks for.' };
    return { ok: true, code: 'ok', say: '', note: note };
  }
  function sameTables(want, got, before, other) {
    var names = Object.keys(want);
    for (var i = 0; i < names.length; i++) {
      var t = names[i], w = bag(want[t]), g = bag(got[t] || []);
      if (same(w, g)) continue;
      var o = bag(before[t]), must = minus(o, w), did = minus(o, g), lead = other ? 'Right for the rows in your book. On another set of rows, ' : 'In `' + t + '`, ';
      if (did.length > must.length) return { ok: false, code: other ? 'second' : 'toomany', say: lead + some(did.length, 'row') + ' changed or went, and it should be ' + must.length + '.' };
      if (same(o, g)) return { ok: false, code: other ? 'second' : 'tables', say: (other ? lead + 'nothing' : 'Nothing') + ' changed in `' + t + '`.' };
      if (!other && must.length && same(must, did)) return { ok: false, code: 'tables', say: 'You changed the right ' + (must.length > 1 ? 'rows' : 'row') + ' of `' + t + '`, and not to what the question asks for.' };
      return { ok: false, code: other ? 'second' : 'tables', say: (other ? lead + 'the' : 'The') + ' table `' + t + '` does not hold what the question asks for.' };
    }
    return { ok: true, code: 'ok', say: '' };
  }
  // what a text gives on both sets of rows, as one string: two wrong queries with the same rows get the same hint
  function gives(task, text, make) {
    try {
      return JSON.stringify((task.kind === 'table' ? ['print'] : ['print', 'second']).map(function (which) {
        var b = make(which);
        try {
          var results = b.run(text), r = last(results);
          if (task.kind === 'query') return r ? [r.cols.length, task.order ? r.rows.map(key) : bag(r.rows)] : null;
          if (task.kind === 'view') return [''].concat(task.then).map(function (s) { if (s) b.run(s); return bag(last(b.run(task.ask)).rows); });
          if (task.kind === 'table') return task.tries.map(function (x) { return lets(b, x[0]); });
          b.settle();
          var d = b.dump();
          return Object.keys(d).map(function (t) { return bag(d[t]); });
        } finally { b.close(); }
      }));
    } catch (e) { return null; }
  }
  function lets(b, statement) { try { b.run(statement); return true; } catch (e) { return false; } }

  function judge(task, text, make) {
    if (isBlank(text)) return { ok: false, code: 'empty', say: 'Type your SQL first.' };
    var r = tried(task, text, make);
    if (r.ok) { r.note = [r.note, r.notes].filter(Boolean).join(' '); delete r.notes; if (!r.note) delete r.note; return r; }
    delete r.notes; delete r.note;
    var hints = (task.bad || []).filter(function (x) { return x[2]; });
    if (r.code !== 'error' && hints.length) {
      var mine = gives(task, text, make), hit = mine && hints.filter(function (x) { return gives(task, x[0], make) === mine; })[0];
      if (hit) r.say += ' ' + hit[2];
    }
    return r;
  }
  function tried(task, text, make) {
    var model = task.lines.join('\n'), sets = task.kind === 'table' ? ['print'] : ['print', 'second'], r = null, said = '';
    for (var s = 0; s < sets.length; s++) {
      var which = sets[s], other = s > 0, a = make(which), b = make(which);
      try {
        var before = a.dump(), ours = a.run(model), mine;
        try { mine = b.run(text); } catch (e) { return { ok: false, code: 'error', say: inWords(e, text, b.data) }; }
        said = notes(text, b.data);
        if (task.kind === 'query') {
          r = compare(last(ours), last(mine), task.order, other);
          var after = b.dump();
          if (r.ok && Object.keys(before).some(function (t) { return !same(bag(before[t]), bag(after[t])); })) r = { ok: false, code: 'tables', say: 'The rows are right, and your SQL also changed a table.' };
        } else if (task.kind === 'change' || task.kind === 'whole') {
          var open = b.settle(), end = a.dump();
          r = sameTables(end, b.dump(), before, other);
          if (!r.ok && open) r = { ok: false, code: 'open', say: 'Your transaction is still open at the end, so nothing of it stays.' };
          for (var k = 1; task.kind === 'whole' && r.ok && k < mine.length; k++) {   // the power goes: only the old tables or the new ones may be found
            var c = make(which);
            try {
              c.run(text, k); c.settle();
              var d = c.dump(), is = function (x) { return Object.keys(x).every(function (t) { return same(bag(x[t]), bag(d[t])); }); };
              if (!is(before) && !is(end)) r = { ok: false, code: 'half', say: 'If the power goes after your statement ' + k + ', only a part of it is done.' };
            } finally { c.close(); }
          }
        } else if (task.kind === 'view') {
          var steps = [''].concat(task.then);
          for (var i = 0; i < steps.length && (!r || r.ok); i++) {
            if (steps[i]) { a.run(steps[i]); b.run(steps[i]); }
            var got;
            try { got = last(b.run(task.ask)); } catch (e) { return { ok: false, code: 'error', say: 'Your SQL ran. Then the page asked `' + task.ask + '`, and there ' + unasked(e) + '.' }; }
            r = compare(last(a.run(task.ask)), got, null, other && !i, 'Your view');
            if (!r.ok && i) r = { ok: false, code: 'stale', say: 'It is right at first. After a change in the tables it still shows the old rows.' };
          }
        } else if (task.kind === 'table') {
          var name = /^\s*INSERT\s+INTO\s+(\w+)/i.exec(task.tries[0][0]);
          if (name) lets(b, 'DELETE FROM ' + name[1]);   // rows that the learner put in to try the table out
          r = { ok: true, code: 'ok', say: '' };
          for (var j = 0; j < task.tries.length && r.ok; j++) {
            var x = task.tries[j];
            if (lets(b, x[0]) !== x[1]) r = { ok: false, code: x[1] ? 'refused' : 'letin', say: (x[1] ? 'Your table turns down a good row: ' : 'Your table lets this in: ') + x[2] + '.' };
          }
        }
        r.notes = said;
        if (!r.ok) return r;
      } finally { a.close(); b.close(); }
    }
    return r;
  }

  // ---------- trying it out on the rows in the book ----------
  // shows: { t: 'rows', cols, rows }, { t: 'change', table, cols, gone, came }, { t: 'made', what, name, cols }, { t: 'say', x }
  function run(task, text, make) {
    if (isBlank(text)) return { ok: false, code: 'empty', say: 'Type your SQL first.' };
    var b = make('print'), shows = [];
    try {
      var before = b.dump(), had = b.made().map(key), results;
      try { results = b.run(text); } catch (e) { return { ok: false, code: 'error', say: inWords(e, text, b.data) }; }
      results.forEach(function (r) { if (r.cols.length) shows.push({ t: 'rows', cols: r.cols, rows: r.rows }); });
      if (b.settle()) shows.push({ t: 'say', x: 'Your transaction is still open at the end, so nothing of it stays.' });
      var after = b.dump();
      Object.keys(before).forEach(function (t) {
        var o = before[t], n = after[t], gone = minus(o.map(key), n.map(key)), came = minus(n.map(key), o.map(key));
        var rows = function (from, keys) { var left = keys.slice(); return from.filter(function (r) { var i = left.indexOf(key(r)); if (i < 0) return false; left.splice(i, 1); return true; }); };
        if (gone.length || came.length) shows.push({ t: 'change', table: t, cols: b.data.cols[t], gone: rows(o, gone), came: rows(n, came) });
      });
      b.made().forEach(function (m) {
        if (had.indexOf(key(m)) >= 0) return;
        shows.push({ t: 'made', what: m[0], name: m[1], cols: b.columns(m[1]) });
        if (m[0] === 'view') { var v = b.run('SELECT * FROM "' + m[1].replace(/"/g, '""') + '"')[0]; shows.push({ t: 'rows', of: m[1], cols: v.cols, rows: v.rows }); }
      });
      if (!shows.length) shows.push({ t: 'say', x: 'It ran, and no row changed.' });
      var said = notes(text, b.data);
      if (said) shows.push({ t: 'say', x: said });
      return { ok: true, code: 'ok', say: '', shows: shows };
    } catch (e) {
      return { ok: false, code: 'error', say: inWords(e, text, b.data) };
    } finally { b.close(); }
  }

  root.SSBD_SQLJUDGE = { judge: judge, run: run, engine: engine, gives: gives, tidy: tidy, isBlank: isBlank, bag: bag, key: key };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.SSBD_SQLJUDGE;
})(typeof self !== 'undefined' ? self : globalThis);
