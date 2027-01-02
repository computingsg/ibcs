/* The lab of B2.4.4 (Blk 5 #04-04): the pile of calls. lunch(n) as the book prints it, with the line that holds the call
   written once, twice or three times. The pages count the calls for 3, 4, 10 and 500 tiers, so these are left out here. */
(function (root) {
  'use strict';
  var node = typeof module !== 'undefined' && module.exports;
  var K = node ? require('../labkit.js') : root.SSBD_LABKIT.kit;
  var TIMES = { 1: 'once', 2: 'twice', 3: 'three times' };
  var PY = ['def lunch(n):', '    if n == 0:', '        print("makan!")', '        return', '    print("take off tier", n)', '    lunch(n - 1)', '    print("put back tier", n)'];
  var JV = ['static void lunch(int n) {', '    if (n == 0) {', '        System.out.println("makan!");', '        return;', '    }', '    System.out.println("take off tier " + n);', '    lunch(n - 1);', '    System.out.println("put back tier " + n);', '}'];

  function again(lines, times) { // the listing with the line of the call written once, twice or three times
    var out = [];
    lines.forEach(function (line) { for (var i = /^ +lunch\(/.test(line) ? times : 1; i > 0; i--) out.push(line); });
    return out;
  }
  function marks(lines) { var out = []; lines.forEach(function (line, i) { if (/^ +lunch\(/.test(line)) out.push(i + 1); }); return out; }
  function printed(n, times) { return n ? 2 + times * printed(n - 1, times) : 1; }   // the lines that lunch(n) prints, with all the calls in it
  // counts: how often lunch(n), lunch(n - 1) ... lunch(0) are called
  function run(S) {
    var counts = [1], calls = 1;
    while (counts.length <= S.n) { counts.push(counts[counts.length - 1] * S.times); calls += counts[counts.length - 1]; }
    return { counts: counts, calls: calls, pile: counts.length, lines: printed(S.n, S.times), py: again(PY, S.times), jv: again(JV, S.times) };
  }
  function answer(R, S) { return S.what === 'all' ? R.calls : R.pile; }
  function lunch(n) { return '`lunch(' + n + ')`'; }
  function other(S, what) { return function (t) { return t.S.what === what && t.S.n === S.n && t.S.times === S.times; }; }

  // where the calls of each size begin, counted in printed lines: first lunch(n), then each lunch(n - 1), down to lunch(0)
  function begins(S) {
    var out = [[0]];
    for (var m = S.n - 1; m >= 0; m--) {
      var row = [];
      out[out.length - 1].forEach(function (x) { for (var i = 0; i < S.times; i++) row.push(x + 1 + i * printed(m, S.times)); });
      out.push(row);
    }
    return out;
  }
  function drawn(length, wide) { return length - Math.min(length / 4, wide / 300); }   // a bar ends a little early, so that the next one can be told from it
  // where the line goes: through a lunch(0) near the middle of the run, and through the bars of all the calls that wait for it
  function middle(S, levels, wide) {
    var best = 0;
    levels[S.n].forEach(function (x, i) {
      var at = x + drawn(1, wide) / 2, all = levels.every(function (row, d) { return at < row[Math.floor(i / Math.pow(S.times, S.n - d))] + drawn(printed(S.n - d, S.times), wide); });
      if (all && Math.abs(at - 0.55 * wide) < Math.abs(best - 0.55 * wide)) best = at;
    });
    return best;
  }
  // one row of the picture: a bar for each call of lunch(m), for as long as it is in the pile. cut: where the line goes through
  function bars(starts, length, wide, cut) {
    var NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'), path = document.createElementNS(NS, 'path'), w = drawn(length, wide);
    svg.setAttribute('viewBox', '0 0 ' + wide + ' 10');
    svg.setAttribute('preserveAspectRatio', 'none');
    svg.setAttribute('aria-hidden', 'true');
    svg.style.display = 'block'; svg.style.width = '100%'; svg.style.height = '1.7rem'; svg.style.color = 'var(--deep)';
    path.setAttribute('d', starts.map(function (x) { return 'M' + x + ' 1.5h' + w.toFixed(2) + 'v7h-' + w.toFixed(2) + 'z'; }).join(''));
    path.setAttribute('fill', 'currentColor');
    svg.appendChild(path);
    if (cut) {
      var line = document.createElementNS(NS, 'path');
      line.setAttribute('d', 'M' + cut + ' 0V10');
      line.setAttribute('vector-effect', 'non-scaling-stroke');
      line.style.stroke = 'var(--ink)'; line.style.strokeWidth = '3px';
      svg.appendChild(line);
    }
    return svg;
  }

  var LAB = {
    code: 'B2.4.4', name: 'Lab: the pile of calls', title: 'The pile of calls',
    how: 'Lunch comes in a tingkat, a frame with metal tiers. `lunch(n)` takes off the top tier, has lunch from the tiers that are left, and puts the tier back. The calls stand in a pile: the top one runs, and those below wait until it has come back. Now write the line with the call twice, or three times.',
    start: { times: 1, n: 5, what: 'all' },
    controls: [
      { c: 'times', is: 'pick', label: 'In the code, the call is written', options: [[1, 'once'], [2, 'twice'], [3, 'three times']] },
      { c: 'n', is: 'pick', label: 'Tiers in the tingkat', options: [[1, '1'], [2, '2'], [5, '5'], [6, '6'], [7, '7']] },
      { c: 'what', is: 'pick', label: 'You count', options: [['all', 'all the calls'], ['pile', 'the tallest pile']] }
    ],
    run: run,
    ask: function (S) { return { q: 'You call ' + lunch(S.n) + '. How many calls are ' + (S.what === 'all' ? 'made in all, this one included?' : 'in the pile when it is tallest?') }; },
    of: answer,
    before: function (S, ui) {
      var py = again(PY, S.times), jv = again(JV, S.times);
      return [ui.block({ t: 'code', lang: 'python', lines: py, mark: marks(py), java: { lines: jv, mark: marks(jv) }, cap: '`lunch`, with the call written ' + TIMES[S.times] })];
    },
    after: function (S, R, ui) {
      var el = ui.el, add = ui.add, t = el('table', 'labbars'), rows = [], all = S.what === 'all', levels = begins(S), cut = all ? 0 : middle(S, levels, R.lines);
      R.counts.forEach(function (count, d) { // from the first call, at the bottom, up to lunch(0)
        var m = S.n - d, name = el('th', '', ui.rich(lunch(m))), cell = el('td', 'barcell', bars(levels[d], printed(m, S.times), R.lines, cut));
        name.scope = 'row';
        cell.style.padding = '0';
        rows.unshift(el('tr', '', [name, cell, el('td', 'barsays', all ? K.num(count) : '1')]));
      });
      add(t, el('caption', 'cap', ui.rich(all ? 'Each bar is a call, from the moment when it is made until it comes back. The number is how often that call is made' : 'Each bar is a call, for as long as it is in the pile. The line marks a moment when the pile is tallest. It crosses one bar in each row')));
      add(t, el('tbody', '', rows));
      return [t];
    },
    say: function (S, R) {
      var n = S.n, two = S.times > 1, first = lunch(n);
      if (S.what === 'all') {
        if (!two) return n === 1 ? first + ' calls ' + lunch(0) + ': **2** calls.' : first + ' calls ' + lunch(n - 1) + ', and so on down to ' + lunch(0) + ': **' + R.calls + '** calls, one of each size.';
        return first + ' makes ' + S.times + ' calls of ' + lunch(n - 1) + (n === 1 ? '' : ', and each of these makes ' + S.times + (n === 2 ? ' of ' + lunch(0) : ' more, down to ' + lunch(0))) + ': ' + R.counts.map(K.num).join(' + ') + ' = **' + K.num(R.calls) + '** calls.';
      }
      var wait = n === 1 ? first + ' waits below it' : 'one call of each size, from ' + lunch(1) + ' to ' + first + ', waits below it';
      if (!two) return 'While ' + lunch(0) + ' runs, ' + wait + ': **' + R.pile + '** in the pile.' + (n === 1 ? '' : ' No call comes back before that.');
      return 'While a ' + lunch(0) + ' runs, ' + wait + ': **' + R.pile + '** in the pile. The next ' + lunch(n - 1) + ' is called only when the one before it has come back.';
    },
    head: ['the call is written', 'tiers', 'you counted', 'how many'],
    row: function (S, R) { return [TIMES[S.times], S.n, S.what === 'all' ? 'all the calls' : 'the tallest pile', K.num(answer(R, S))]; },
    goals: [
      { ask: 'The same lunch, counted both ways, with the same number both times.',
        hit: function (S, R, all) { return R.calls === R.pile && all.some(other(S, S.what === 'all' ? 'pile' : 'all')); },
        then: 'Each call makes only one more, so no call comes back before ' + lunch(0) + ' has run. At that moment all the calls are in the pile.',
        by: [{ times: 1, n: 6, what: 'all' }, { times: 1, n: 6, what: 'pile' }] },
      { ask: 'The same lunch, counted both ways: more than 100 calls in all, and fewer than 10 in the pile.',
        hit: function (S, R, all) { return R.calls > 100 && R.pile < 10 && all.some(other(S, S.what === 'all' ? 'pile' : 'all')); },
        then: 'A call leaves the pile when it comes back, so the calls of one size are never there together. All the calls take time, and only the pile takes memory.',
        by: [{ times: 2, n: 6, what: 'all' }, { times: 2, n: 6, what: 'pile' }] },
      { ask: 'The same tallest pile in two runs, with the call written a different number of times.',
        hit: function (S, R, all) { return S.what === 'pile' && all.some(function (t) { return t.S.what === 'pile' && t.S.times !== S.times && t.R.pile === R.pile; }); },
        then: 'The tallest pile has one call more than the tingkat has tiers, however often the call is written.',
        by: [{ times: 2, n: 5, what: 'pile' }, { times: 3, n: 5, what: 'pile' }] },
      { ask: 'Two tingkats, one tier apart: the taller one makes twice as many calls as the other, and one more.',
        hit: function (S, R, all) { return S.what === 'all' && all.some(function (t) { return t.S.what === 'all' && t.S.times === S.times && Math.abs(t.S.n - S.n) === 1 && Math.max(R.calls, t.R.calls) === 2 * Math.min(R.calls, t.R.calls) + 1; }); },
        then: 'The taller lunch is one new call with two whole lunches of the smaller tingkat inside it.',
        by: [{ times: 2, n: 5, what: 'all' }, { times: 2, n: 6, what: 'all' }] }
    ],
    more: 'You stop your homework to look for a pen, and stop looking to answer the door. How many jobs can wait in your head before you forget the first one?',
    samples: function () {
      var out = [];
      [1, 2, 3].forEach(function (times) { [1, 2, 5, 6, 7].forEach(function (n) { ['all', 'pile'].forEach(function (what) { out.push({ times: times, n: n, what: what }); }); }); });
      return out;
    }
  };
  if (node) module.exports = LAB; else root.SSBD_LAB = LAB;
})(typeof window === 'undefined' ? globalThis : window);
