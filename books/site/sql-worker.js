/* The worker that holds the database: SQLite as WebAssembly, from ../../lib/sqljs, the same files that the exercises of the
   site use. site/sql.js starts it when a learner first runs or checks SQL, and not before.
   The policy of the page allows no WebAssembly, and it stays as it is: a worker that comes from our own address has a policy
   of its own.
   First the worker says { ready: true }, or { ready: false } when SQLite cannot start. Then it takes one job at a time,
   { no, job: 'run' or 'judge', task, text, data }, and answers { no, r }. What it does is in site/sql-judge.js. */
'use strict';
var SQLITE = null, LIB = '../../lib/sqljs/';
self.onmessage = function (e) {
  var m = e.data, r;
  try { r = self.SSBD_SQLJUDGE[m.job](m.task, m.text, self.SSBD_SQLJUDGE.engine(SQLITE, m.data, m.task)); } catch (x) { r = { ok: false, code: 'broken', say: 'The database stopped. Press the button again. It says: `' + String((x && x.message) || x).replace(/`/g, "'") + '`.' }; }
  self.postMessage({ no: m.no, r: r });
};
try {
  importScripts(LIB + 'sql-wasm.js', 'sql-judge.js' + self.location.search);
  self.initSqlJs({ locateFile: function (f) { return LIB + f; } }).then(function (got) { SQLITE = got; self.postMessage({ ready: true }); }, function () { self.postMessage({ ready: false }); });
} catch (e) { self.postMessage({ ready: false }); }
