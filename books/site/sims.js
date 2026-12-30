// The printed sorts, for a row that a learner makes up. The marking pages call these when a question asks
// for "a row of your own". tools/check-site.js runs each one against the printed Python.
(function (root) {
  'use strict';
  function words(n, one, many) { return n + ' ' + (n === 1 ? one : many); }
  function bubble(row, passes) { // the printed bubble sort. passes: stop after that many walks
    var a = row.slice(), n = a.length, swaps = 0, looks = 0, t;
    for (var p = 0; p < (passes == null ? n - 1 : passes); p++) {
      for (var i = 0; i < n - 1 - p; i++) {
        looks++;
        if (a[i] > a[i + 1]) { t = a[i]; a[i] = a[i + 1]; a[i + 1] = t; swaps++; }
      }
    }
    return { row: a, swaps: swaps, looks: looks };
  }
  function selection(row) { // the printed selection sort
    var a = row.slice(), n = a.length, swaps = 0, looks = 0, t;
    for (var i = 0; i < n - 1; i++) {
      var small = i;
      for (var j = i + 1; j < n; j++) { looks++; if (a[j] < a[small]) small = j; }
      if (small !== i) { t = a[i]; a[i] = a[small]; a[small] = t; swaps++; }
    }
    return { row: a, swaps: swaps, looks: looks };
  }
  function inOrder(a) {
    for (var i = 1; i < a.length; i++) if (a[i - 1] > a[i]) return false;
    return true;
  }
  var SIMS = {
    // the swaps that each sort makes on the row
    swaps: function (row) {
      var b = bubble(row).swaps, s = selection(row).swaps;
      return { bubble: b, selection: s, bubbleSays: words(b, 'swap', 'swaps'), selectionSays: words(s, 'swap', 'swaps') };
    },
    // bubble sort with one pass too few
    short: function (row) {
      var out = bubble(row, row.length - 2).row, ok = inOrder(out);
      return { wrong: !ok, out: out.join(', '), says: ok ? 'in order' : 'not in order' };
    }
  };
  SIMS.sorts = { bubble: bubble, selection: selection };
  if (typeof module !== 'undefined' && module.exports) module.exports = SIMS; else root.SSBD_SIMS = SIMS;
})(typeof window !== 'undefined' ? window : this);
