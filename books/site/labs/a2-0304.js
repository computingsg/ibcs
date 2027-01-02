/* The lab of A2.3.4 (Blk 2 #03-04): a way is closed. The six tables of the unit, with the minutes of its map, and one letter
   from the Fern to the Mural. The pages ask about the lists of the Clock, the Kite and the Pond and about letters for the
   Bridge, the Kite and the Pond, so no setting of this lab is a question of the book. */
(function (root) {
  'use strict';
  var node = typeof module !== 'undefined' && module.exports;
  var K = node ? require('../labkit.js') : root.SSBD_LABKIT.kit;
  var FROM = 'Fern', GOAL = 'Mural', USUAL = 4;
  // the ways in the order of code/six_tables.py, with their minutes on foot
  var WAYS = [['Clock', 'Mural', 3], ['Clock', 'Pond', 1], ['Clock', 'Bridge', 7], ['Mural', 'Bridge', 2], ['Pond', 'Fern', 5], ['Bridge', 'Fern', 2], ['Bridge', 'Kite', 2], ['Fern', 'Kite', 2]];
  // the map of the unit, drawn so narrow that it fits on a phone, and where the letter lies beside each table
  var AT = { Clock: [7, 26], Mural: [23, 12], Pond: [23, 40], Bridge: [51, 12], Fern: [51, 40], Kite: [68.4, 26] }, ABOVE = ['Mural', 'Bridge'];
  var LETTER = { Clock: [16.5, 27], Mural: [13.5, 11], Pond: [13.5, 42], Bridge: [60.5, 11], Fern: [60.5, 42], Kite: [59.5, 26] };
  function short(w) { return w[0][0] + w[1][0]; }
  function between(a, b) { for (var i = 0; i < WAYS.length; i++) if (WAYS[i].indexOf(a) >= 0 && WAYS[i].indexOf(b) >= 0) return i; return -1; }
  function shut(S) { return WAYS.filter(function (w, i) { return S.cut[i]; }); }

  // does this table write a new list, and which closed ways does it then know of?
  function isNew(S, t) { return S.who === 'all' || (S.who === 'ends' && shut(S).some(function (w) { return w.indexOf(t) >= 0; })); }
  function knows(S, t) { return S.who === 'none' ? [] : shut(S).filter(function (w) { return S.who === 'all' || w.indexOf(t) >= 0; }); }
  // the quickest way from a table to the Mural on a map without the closed ways that it knows of: walk every way, and keep the shortest
  function best(t, closed) {
    var found = null;
    (function walk(here, way, min) {
      if (here === GOAL) { if (!found || min < found.min) found = { way: way, min: min }; return; }
      WAYS.forEach(function (w) {
        if (closed.indexOf(w) >= 0 || w.indexOf(here) < 0) return;
        var next = w[0] === here ? w[1] : w[0];
        if (way.indexOf(next) < 0) walk(next, way.concat(next), min + w[2]);
      });
    })(t, [t], 0);
    return found;
  }
  function run(S) {
    var way = [FROM], steps = [], min = 0, here = FROM, line, next, w;
    for (;;) {
      line = best(here, knows(S, here));
      if (!line) { steps.push({ at: here, fresh: isNew(S, here), to: '', min: min }); return { end: 'stuck', way: way, steps: steps, min: 0 }; }
      next = line.way[1]; w = between(here, next);
      if (S.cut[w]) { steps.push({ at: here, fresh: isNew(S, here), to: next, min: 0 }); return { end: 'stuck', way: way, steps: steps, min: 0 }; }
      min += WAYS[w][2];
      steps.push({ at: here, fresh: isNew(S, here), to: next, min: min });
      if (way.indexOf(next) >= 0) return { end: 'loop', way: way.concat(next), steps: steps, min: 0 };
      way.push(next); here = next;
      if (here === GOAL) return { end: min === USUAL ? 'usual' : 'late', way: way, steps: steps, min: min };
    }
  }

  function the(t) { return 'the ' + t; }
  function capital(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
  function sumOf(R) { return R.way.slice(1).map(function (t, i) { return WAYS[between(R.way[i], t)][2]; }).join(' + ') + ' = **' + R.min + '** minutes'; }
  function closedNow(S) { return shut(S).map(short).join(', ') || 'none'; }
  var NEW = { none: 'none', ends: 'at the closed ways', all: 'all six' };
  function sameCut(a, b) { return K.sameList(a.S.cut, b.S.cut); }
  function tried(all, S, who, good) { return all.some(function (t) { return sameCut(t, { S: S }) && t.S.who === who && good(t.R); }); }
  function arrives(R) { return R.min > 0; }

  // the map of the unit: closed ways are cut, the way of the letter is thick and has arrows, and the letter lies at the last table that it came to
  function map(S, way, cap) {
    var nodes = {};
    Object.keys(AT).forEach(function (t) { nodes[t] = { at: AT[t], kind: 'table', name: t, size: 0.8 }; if (ABOVE.indexOf(t) >= 0) nodes[t].side = 'above'; if (isNew(S, t)) nodes[t].sub = 'new'; });
    nodes.letter = { at: LETTER[way[way.length - 1]], kind: 'envelope', size: 0.8 };
    return { t: 'network', items: [{ p: 'net', cap: cap, nodes: nodes, links: WAYS.map(function (w, i) {
      var l = { a: w[0], b: w[1], say: String(w[2]) };
      if (short(w) === 'CB') l.t = 0.62;
      if (S.cut[i]) { l.cut = 0.26; l.t = 0.68; }
      way.forEach(function (t, j) { if (j && between(way[j - 1], t) === i) { l.on = true; l.arrow = l.arrow ? 'both' : t === w[1] ? 'to' : 'from'; } });
      return l;
    }) }] };
  }

  var LAB = {
    code: 'A2.3.4', name: 'Lab: a way is closed', title: 'A way is closed',
    how: 'Six tables pass letters on to each other, like routers. Each has a list that says which table gets a letter next, by the quickest way. This letter goes from the Fern to the Mural. Close some ways: MB is the way from the Mural to the Bridge. Choose which tables write a new list, and say what happens to the letter.',
    start: { cut: [0, 0, 0, 0, 0, 0, 0, 0], who: 'none' },
    controls: [
      { c: 'cut', is: 'taps', label: 'Closed ways', n: 8, wide: 8, mark: function (on, i) { return short(WAYS[i]); }, tell: function (i) { return 'The way from ' + the(WAYS[i][0]) + ' to ' + the(WAYS[i][1]) + ' is closed'; } },
      { c: 'who', is: 'pick', label: 'New lists', options: [['none', 'None'], ['ends', 'At the closed ways'], ['all', 'All six']] }
    ],
    run: run,
    ask: function () { return { q: 'The letter for the Mural is at the Fern. What happens to it?', options: [['usual', 'It takes its usual 4 minutes'], ['late', 'It arrives later'], ['stuck', 'It gets stuck at a table'], ['loop', 'It goes to and fro']] }; },
    of: function (R) { return R.end; },
    before: function (S, ui) {
      return [ui.block(map(S, [FROM], 'The six tables')), ui.el('p', 'soft', 'The numbers are minutes on foot. When all ways are open, this letter goes by the Bridge: 2 + 2 = 4 minutes.' + (WAYS.some(function (w) { return isNew(S, w[0]) || isNew(S, w[1]); }) ? ' A table marked “new” has a new list.' : ''))];
    },
    after: function (S, R, ui) {
      var rows = R.steps.map(function (s) { return [s.at, s.fresh ? 'new' : 'old', s.to || 'nobody', !s.to ? 'no way is left' : s.min ? String(s.min) : 'this way is closed']; });
      if (R.end === 'loop') rows.push(['and so on', '', '', '']);
      return [ui.block(map(S, R.way, R.way.length > 1 ? 'The way of the letter' : 'The six tables')), ui.table(['the letter is at', 'its list is', 'for the Mural: give it to', 'minutes in all'], rows)];
    },
    say: function (S, R) {
      var n = shut(S).length, last = R.steps[R.steps.length - 1], turn;
      if (R.end === 'usual') return 'The letter goes by the Bridge: ' + sumOf(R) + ', as always.' + (n ? n === 1 ? ' It does not need the way that is closed.' : ' It needs none of the ways that are closed.' : ' No way is closed.');
      if (R.end === 'stuck') return last.to ? 'The list of ' + the(last.at) + ' still says: give it to ' + the(last.to) + '. That way is closed, so the letter stays at ' + the(last.at) + '.'
        : 'No open way leads from the Fern to the Mural any more, so a new list cannot help. The letter stays at the Fern.';
      if (R.end === 'loop') return capital(the(last.at)) + ' gives the letter back to ' + the(last.to) + ', and ' + the(last.to) + ' gives it to ' + the(last.at) + ' again. Each list makes sense for what its own table knows, but the two do not fit together.';
      turn = R.way[1] === 'Bridge' ? 'The Fern sends the letter to the Bridge, as always. The Bridge has a new list and sends it on to ' + the(R.way[2]) + '. ' : 'The list of the Fern is new, and it sends the letter to ' + the(R.way[1]) + '. ';
      return turn + 'The whole way is ' + R.way.join(', ') + ': ' + sumOf(R) + '.';
    },
    head: ['closed', 'new lists', 'way taken', 'minutes'],
    row: function (S, R) { return [closedNow(S), NEW[S.who], R.way.map(function (t) { return t[0]; }).join('') + (R.end === 'loop' ? '\u2026' : ''), R.min || 'never there']; },
    goals: [
      { ask: 'One way is closed, no table has a new list, and the letter still takes its usual 4 minutes.',
        hit: function (S, R) { return shut(S).length === 1 && S.who === 'none' && R.end === 'usual'; },
        then: 'The lists on the way of this letter are still right. Lists that never change are good enough as long as nothing changes on the way.',
        by: [{ cut: [0, 0, 0, 0, 1, 0, 0, 0], who: 'none' }] },
      { ask: 'The same closed ways twice: the letter gets stuck without new lists, and arrives with six new ones.',
        hit: function (S, R, all) { return tried(all, S, 'none', function (r) { return r.end === 'stuck'; }) && tried(all, S, 'all', arrives); },
        then: 'Lists that nobody changes are static routing. With dynamic routing, the tables tell each other the news and write new lists.',
        by: [{ cut: [0, 0, 0, 0, 0, 1, 0, 0], who: 'none' }, { cut: [0, 0, 0, 0, 0, 1, 0, 0], who: 'all' }] },
      { ask: 'The same closed ways twice: the letter arrives when only the tables at the closed ways have new lists, and it arrives sooner when all six have one.',
        hit: function (S, R, all) { return all.some(function (t) { return sameCut(t, { S: S }) && t.S.who === 'ends' && arrives(t.R) && tried(all, S, 'all', function (r) { return arrives(r) && r.min < t.R.min; }); }); },
        then: 'MB is closed, and the Fern does not stand beside it. When the news has come to the Fern too, it sends the letter the shorter way round at once.',
        by: [{ cut: [0, 0, 0, 1, 0, 0, 0, 0], who: 'ends' }, { cut: [0, 0, 0, 1, 0, 0, 0, 0], who: 'all' }] },
      { ask: 'Close only two ways, so that the letter does not arrive although all six lists are new.',
        hit: function (S, R) { return shut(S).length === 2 && S.who === 'all' && R.end === 'stuck'; },
        then: 'Both ways of the Mural are closed. New lists find another way only if there is one.',
        by: [{ cut: [1, 0, 0, 1, 0, 0, 0, 0], who: 'all' }] },
      { ask: 'The letter goes to and fro between two tables.',
        hit: function (S, R) { return R.end === 'loop'; },
        then: 'This can happen only while the news has not come to every table. When all lists fit together again, the network has converged.',
        by: [{ cut: [0, 0, 1, 1, 0, 0, 0, 0], who: 'ends' }] }
    ],
    more: 'Which change on your way to school do you notice only when you stand in front of it, and who could have told you earlier?',
    samples: function () {
      var out = [], i, cut;
      for (i = 0; i < 256; i++) {
        cut = WAYS.map(function (w, j) { return i >> j & 1; });
        if (cut.reduce(function (a, b) { return a + b; }, 0) < 4 || i % 15 === 0) ['none', 'ends', 'all'].forEach(function (who) { out.push({ cut: cut.slice(), who: who }); });   // eslint-disable-line no-loop-func
      }
      return out;
    }
  };
  if (node) module.exports = LAB; else root.SSBD_LAB = LAB;
})(typeof window === 'undefined' ? globalThis : window);
