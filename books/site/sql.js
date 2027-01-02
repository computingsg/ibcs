/* The page's half of typed SQL: window.SSBD_SQL. site/sql-worker.js holds the database, and nothing of it is loaded before a
   learner first runs or checks SQL. run(f, text) and judge(f, text) each promise an answer and never fail:
     { ok, code, say, ... } as site/sql-judge.js gives it, or with one of two codes of this file:
     slow  the SQL ran for LIMIT milliseconds without an end. The worker is stopped, and the next question starts a new one
     off   the database is not to be had: an old browser, or no connection. "say" tells which
   f is the blank: f.db names the rows, site/data/db-<name>.json. Nothing that a learner types leaves the browser. */
(function () {
  'use strict';
  var me = document.currentScript, HERE = me.src.replace(/[^\/]*$/, ''), V = (me.src.match(/\?[^#]*/) || [''])[0];
  var LIMIT = 3000, START = 30000;
  var OLD = 'This browser is too old to run SQL on the page.', GONE = 'The database did not load. Check the connection.';
  var worker = null, opened = null, wait = null, no = 0, books = {}, line = Promise.resolve();

  function shut() { if (worker) worker.terminate(); worker = null; opened = null; }
  function open() { // promises a worker whose database is ready
    if (opened) return opened;
    opened = new Promise(function (ok, fail) {
      var late = setTimeout(function () { fail(GONE); }, START);
      var end = function (f, x) { clearTimeout(late); f(x); };
      if (!window.Worker || !window.WebAssembly) { end(fail, OLD); return; }
      try { worker = new Worker(HERE + 'sql-worker.js' + V); } catch (e) { end(fail, OLD); return; }
      worker.onerror = function (e) { if (e && e.preventDefault) e.preventDefault(); end(fail, GONE); if (wait) wait.done(null); };
      worker.onmessage = function (e) {
        if (e.data.ready === true) end(ok);
        else if (e.data.ready === false) end(fail, GONE);
        else if (wait && e.data.no === wait.no) wait.done(e.data.r);
      };
    });
    opened.catch(shut);
    return opened;
  }
  function rows(name) { // the tables and both sets of rows, fetched once
    return books[name] || (books[name] = fetch(HERE + 'data/db-' + name + '.json' + V, { credentials: 'same-origin' }).then(function (r) { if (!r.ok) throw GONE; return r.json(); }).catch(function () { delete books[name]; throw GONE; }));
  }
  function one(job, f, text) {
    return Promise.all([open(), rows(f.db)]).then(function (got) {
      return new Promise(function (done) {
        var mine = ++no, late = setTimeout(function () { shut(); wait.done({ ok: false, code: 'slow', say: 'It ran for ' + LIMIT / 1000 + ' seconds without an end, so the page stopped it. Is a condition missing?' }); }, LIMIT);
        wait = { no: mine, done: function (r) { clearTimeout(late); wait = null; if (!r) shut(); done(r || { ok: false, code: 'off', say: GONE }); } };
        worker.postMessage({ no: mine, job: job, text: text, data: got[1],
          task: { kind: f.kind, lines: f.lines, order: f.order, before: f.before, then: f.then, ask: f.ask, tries: f.tries, bad: f.bad } });
      });
    }).catch(function (why) { return { ok: false, code: 'off', say: typeof why === 'string' ? why : GONE }; });
  }
  function ask(job) { // one job at a time, so that a job waits for no other while its clock runs
    return function (f, text) { var mine = line.then(function () { return one(job, f, text); }); line = mine; return mine; };
  }
  window.SSBD_SQL = { run: ask('run'), judge: ask('judge') };
})();
