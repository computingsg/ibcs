/* The fresh questions of unit A2.2.2, Servers. Only the page of this unit loads this script: see "Fresh questions" in site/README.md.
   This unit prints no code. tools/fresh/a2_0202.py answers each question again, with code/servers.py, the model of the unit's pages, where it can. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, seq = K.seq, P = K.P, TABLE = K.TABLE, nf = K.nf, range = K.range, sum = K.sum;
  K.listings('A2.2.2', {}, {});
  function until(f) { var tries = 0, x; do { x = f(); tries += 1; if (tries > 60000) throw new Error('no question after 60,000 tries'); } while (!x); return x; }
  function setOf(l, a, wrong) { var f = seq(l, a, wrong); f.set = true; return f; }                       // a row whose order does not count
  function and(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function clock(m) { return Math.floor(m / 60) + ':' + (m % 60 < 10 ? '0' : '') + m % 60; }
  function differ(a) { return a.every(function (x, i) { return a.indexOf(x) === i; }); }
  function picture(it) { return { t: 'network', items: [it] }; }

  // ---------- question 1: a page moves to another server, and a DNS server still has the old address ----------
  // [whose page, its name, where the people sit]
  var MOVES = [
    ['The web page of a hedge maze', 'maze.example', 'an office'], ['The web page of a school for clowns', 'clown.example', 'a hotel'], ['The web page of a race of snails', 'snail.example', 'a college'],
    ['The web page of an organ builder', 'organ.example', 'a town hall'], ['The web page of a toboggan run', 'toboggan.example', 'a hospital'], ['The web page of a choir that yodels', 'yodel.example', 'a bank']
  ];
  // people: how many open the page at 9, 10, 11 ... moved: the first full hour after the move
  function day(people, keep, moved) {
    var good = 0, old = false;
    return people.map(function (n, i) {
      var h = 9 + i, asks = n > 0 && h >= good;
      if (asks) { good = h + keep; old = h < moved; }
      return { h: h, n: n, asks: asks, wrong: n > 0 && old && h >= moved };
    });
  }
  function asked(log) { return log.filter(function (e) { return e.asks; }).map(function (e) { return e.h; }); }
  function lost(log) { return sum(log.map(function (e) { return e.wrong ? e.n : 0; })); }
  // Nobody gets the old address in part 1 in 15 of the 60. Beside the 1, these times to live are harmless. No day with one to three empty hours has 3 and 4 alone
  var HARMLESS = [[2, 3, 4], [2], [2, 4], [3], [2, 3], [4]];
  kind('A2.2.2', {
    id: 'old', q: 1, land: 1, form: 'Trace', tag: 'the time to live', keeps: 'a page that moves, and eight hours of one day', list: range(0, 60),
    make: function (r, item) {
      var m = MOVES[(item + Math.floor(item / 6)) % 6], none = item % 4 === 0, turn = Math.floor(item / 4);
      var fine = none ? HARMLESS[turn % 6] : HARMLESS.slice(1).concat([[]])[(item - turn - 1) % 6], bad = [2, 3, 4].filter(function (k) { return fine.indexOf(k) < 0; }), keep = r.pick(none ? fine : bad), other = r.pick([2, 3, 4].filter(function (k) { return k !== keep; }));
      var q = until(function () {
        var people = range(0, 8).map(function () { return r.pick([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]) * (r.int(1, 5) > 1 ? 1 : 0); }), moved = r.int(11, 14), empty = people.filter(function (n) { return !n; }).length;
        var before = people.slice(0, moved - 9), after = people.slice(moved - 9), logs = [1, 2, 3, 4].map(function (k) { return day(people, k, moved); });
        return empty >= 1 && empty <= 3 && sum(before) > 0 && after.filter(Boolean).length >= 2 && [2, 3, 4].every(function (k) { return (lost(logs[k - 1]) === 0) === (fine.indexOf(k) >= 0); }) &&
          asked(logs[keep - 1]).length >= 2 && asked(logs[keep - 1]).length <= 4 && { people: people, moved: moved, logs: logs };
      });
      var log = q.logs[keep - 1], log2 = q.logs[other - 1], hours = asked(log), hours2 = asked(log2), w = lost(log), w2 = lost(log2), later = sum(q.people.slice(q.moved - 9)), first = hours[0];
      function told(n, where, l) {                    // the hints for the people with the old address
        return [[later, where + ': at some hour this DNS server asks again. What does it hear then?'], [0, where + ': who tells this DNS server that the page has moved? It only learns it when it asks.'],
          [l.filter(function (e) { return e.wrong; }).length, where + ': are these hours, or people?'], [sum(q.people), where + ': before the move the address was right.']].filter(function (t) { return t[0] !== n; });
      }
      function why(l, h, n) {
        var late = l.filter(function (e) { return e.wrong; });
        if (!n) return 'It asks at ' + and(h) + '. The first time that somebody comes after the move, its old answer has run out, so it asks and hears the new address.';
        var from = h.filter(function (x) { return x < q.moved; }).pop();
        return 'It asks at ' + and(h) + '. At ' + and(late.map(function (e) { return e.h; })) + ' it still uses the answer of ' + from + ', with the old address. That is ' + (late.length > 1 ? late.map(function (e) { return e.n; }).join(' + ') + ' = ' : '') + K.many(n, 'person', 'people') + '.';
      }
      var every = range(0, 8).filter(function (i) { return q.people[i]; }).map(function (i) { return 9 + i; }), regular = range(0, 8).filter(function (i) { return i % keep === 0; }).map(function (i) { return 9 + i; });
      var right = [1].concat(fine);
      return {
        spec: { people: q.people, moved: q.moved, keep: keep, other: other },
        stem: [
          P(m[0] + ' is at **www.' + m[1] + '**. At **' + (q.moved - 1) + ':30** it moves to another server with another IP address. From that moment on, the DNS server of ' + m[1] + ' gives the new address to everybody who asks.'),
          P('People in ' + m[2] + ' open the page on this day, always on the full hour:'),
          picture({ p: 'minutes', from: 9, to: 16, unit: 'hour', u: 8.6, head: 15, rows: [{ name: 'people', cells: q.people.map(String) }], rule: [[q.moved - 0.5, 'the move']], cap: 'How many people open the page at each hour' }),
          P('All of them ask the DNS server of the ' + m[2].replace(/^an? /, '') + '. In the morning its cache is empty. It keeps every answer for the same number of hours. Nobody else keeps an answer.')
        ],
        parts: [
          part('An answer is good for **' + keep + ' hours**: an answer of 9 o’clock is still good at ' + and(range(10, 9 + keep)) + ', but not at ' + (9 + keep) + '.', [
            [seq('hours at which it asks, in order', hours, [[every, 'The hours: it asks only when it has no answer that is still good.'], [regular, 'The hours: does it ask when nobody comes?'], [asked(day(q.people, keep + 1, q.moved)), 'The hours: count again how long an answer is good. The hour of the question is the first one.'],
              [asked(q.logs[keep - 1]).filter(function (h) { return h < q.moved; }).concat(asked(day(q.people.map(function (n, i) { return 9 + i < q.moved ? 0 : n; }), keep, 9))), 'The hours: who tells this DNS server that the page has moved?'], [hours.slice(1), 'The hours: its cache is empty in the morning.']])],
            [num('people who get the old address after the move', w, told(w, 'The people', log))]
          ], { show: [TABLE(['hour', 'people', 'the DNS server', 'the address'], log.map(function (e) { return [String(e.h), String(e.n), e.asks ? 'asks' : e.n ? 'has an answer' : 'nobody comes', !e.n ? 'none' : e.h < q.moved ? 'right' : e.wrong ? 'the old one' : 'the new one']; }))], why: first > 9 ? 'The first question comes at ' + first + ', because nobody opens the page before.' : 'What counts is when somebody comes and no answer is good any more.' }),
          part('Now an answer is good for **' + other + ' hours**. Nothing else changes.', [[
            num('times that it asks on this day', hours2.length, [[every.length, 'The times: it asks only when it has no answer that is still good.'], [Math.ceil(8 / other), 'The times: go through the day, hour by hour. At some hours nobody comes.'], [hours.length, 'The times: that is the number from before. The answer is good for another time now.']]),
            num('people who get the old address after the move', w2, [[w, 'The people: go through the day again. It asks at other hours now.']].concat(told(w2, 'The people', log2)))
          ]], { why: why(log2, hours2, w2) }),
          part('An answer could be good for 1, 2, 3 or 4 hours. With which of them does nobody get the old address after the move?', [[
            setOf('the hours, in any order', right, [[[1], 'Nobody: with 1 hour it is always right. Is there another one? Try each of them.'], [[1, 2], 'Nobody: try each of the four on this day.'], [[1, 2, 3, 4], 'Nobody: with some of them, an old answer is still good when people come after the move.'], [fine, 'Nobody: what about a DNS server that asks at every hour at which people come?']])
          ]], { show: [TABLE(['good for', 'asks at', 'people with the old address'], q.logs.map(function (l, i) { return [i ? i + 1 + ' hours' : '1 hour', and(asked(l)), String(lost(l))]; }))] })
        ]
      };
    }
  });

  // ---------- question 2: names, one after the other, and a cache that fills ----------
  var ZONES = ['pebble', 'tulip', 'gravel', 'walnut', 'copper', 'thimble', 'feather', 'acorn', 'turnip', 'pillow'], HOSTS = ['www', 'maps', 'shop', 'mail', 'news', 'photos', 'tickets', 'help', 'radio'];
  function zoneOf(name) { return name.slice(name.indexOf('.') + 1); }
  function topOf(name) { return name.slice(name.lastIndexOf('.') + 1); }
  // the servers that are asked for each name of the row, if the cache is empty before the first one
  function ways(names) {
    var seen = [], zones = [], tops = [];
    return names.map(function (name) {
      var z = zoneOf(name), t = topOf(name), out = [];
      if (seen.indexOf(name) >= 0) return out;
      if (zones.indexOf(z) < 0) { if (tops.indexOf(t) < 0) { out.push('root'); tops.push(t); } out.push(t); zones.push(z); }
      out.push(z); seen.push(name);
      return out;
    });
  }
  // After the first name come 4, 5 or 6 more, 20 times each. One name ending (.example) in 24 of the 60, two in 24, three in 12. A name comes again in 42
  kind('A2.2.2', {
    id: 'cache', q: 2, land: 1, form: 'Trace', tag: 'what the cache holds already', keeps: 'a way of three questions, and a cache that is empty at first', list: range(0, 60),
    make: function (r, item) {
      var more = 4 + item % 3, ends = [1, 2, 1, 2, 3][item % 5], again = Math.min([1, 2, 1, 0][Math.floor(item / 5) % 4], more - 1 - ends);
      var q = until(function () {
        var zones = r.sample(ZONES, r.int(1, 4)).map(function (z) { return z + '.example'; }).concat(r.sample(['example.com', 'example.net', 'example.org'], ends - 1)), names = [];
        while (names.length < more + 1) names.push(names.length && r.int(1, 4) === 1 ? r.pick(names) : r.pick(HOSTS) + '.' + r.pick(zones));
        var way = ways(names), cost = way.map(function (w) { return w.length; });
        function times(n) { return cost.filter(function (c) { return c === n; }).length; }
        return names[0].indexOf('www.') === 0 && times(3) === ends && times(0) === again && times(1) >= 1 && (ends > 1 || times(2) >= 1) && way.some(function (w) { return w.indexOf('example') >= 0; }) && differ(names.filter(function (n, i) { return cost[i]; })) && names.every(function (n, i) { return !i || n !== names[i - 1]; }) && { names: names, way: way, cost: cost };
      });
      var first = q.names[0], z = zoneOf(first), t = topOf(first), all = q.names.length, total = sum(q.cost);
      function count(x) { return q.way.filter(function (w) { return w.indexOf(x) >= 0; }).length; }
      function box(i) {
        var name = q.names[i], back = q.names.indexOf(name) < i, say = back ? name + ': what is in the cache since the first time?' : name + ': read it from the right. Which servers does the cache know already?';
        return num(name + (back ? ' again' : ''), q.cost[i], [0, 1, 2, 3].map(function (n) { return [n, say]; }));
      }
      var half = Math.ceil(more / 2), roots = count('root'), ex = count('example');
      return {
        spec: { names: q.names },
        stem: [
          P('You open **' + first + '**. Your DNS server has an empty cache. So it asks three other DNS servers, one after the other: a root server, the server of .' + t + ' and the server of ' + z + '.'),
          picture({ p: 'ladder', gap: 23, row: 8.6, who: ['your server', 'a root server', '.' + t, z].map(function (n) { return { name: n }; }), steps: [
            { from: 0, to: 1, say: '.' + t + '?' }, { from: 1, to: 0, say: 'ask this server', kind: 'tick' }, { from: 0, to: 2, at: 2.25, say: z + '?', t: 0.27 }, { from: 2, to: 0, say: 'ask this server', kind: 'tick', t: 0.27 },
            { from: 0, to: 3, say: first + '?' }, { from: 3, to: 0, say: 'the address', kind: 'tick' }
          ], cap: 'Three questions for the first name' }),
          P('It keeps every answer, and none runs out here. Then these names are opened, one after the other:'),
          TABLE(['', 'name'], q.names.slice(1).map(function (n, i) { return [String(i + 2), n]; }))
        ],
        parts: [
          part('How many questions does your DNS server ask for each of these names?', [range(1, 1 + half).map(box), range(1 + half, all).map(box)], {
            show: [TABLE(['', 'whom it asks', 'questions'], q.names.map(function (n, i) { return [String(i + 1), q.way[i].length ? and(q.way[i].map(function (x) { return x === 'root' ? 'a root server' : x === topOf(n) ? '.' + x : x; })) : 'nobody', String(q.cost[i])]; }))]
          }),
          part('Without a cache, it would ask its way from the start for every name.', [[
            num('questions for all ' + all + ' names, the first one too', 3 * all, [[3 * more, 'Without a cache: the first name counts, too.'], [total, 'Without a cache: that is the number with a cache.'], [all, 'Without a cache: how many questions does one name need, if nothing is known?']]),
            num('questions that the cache saves', 3 * all - total, [[total, 'The cache: that is how many it still asks. How many does it not have to ask?'], [total - 3, 'The cache: compare the whole row with a cache and without one.'], [3 * more - total, 'The cache: count the first name on both sides, or on neither.']])
          ]], { why: 'Without a cache: ' + all + ' \u00d7 3 = ' + 3 * all + '. With it: ' + q.cost.join(' + ') + ' = ' + total + '. It saves ' + 3 * all + ' \u2212 ' + total + ' = ' + (3 * all - total) + '.' }),
          part('Now count over all ' + all + ' names, with the cache.', [[
            num('questions to a root server', roots, [[all, 'The root: it is asked only when the server of an ending, such as .example, is not known yet.'], [0, 'The root: look at the picture.'], [ex, 'The root: is that the server of .example?']].concat(roots === 1 ? [[2, 'The root: how many different endings do the names have?']] : [[1, 'The root: do all the names have the same ending?']])),
            num('questions to the server of .example', ex, [[all, 'The server of .example: it is asked only when a name before the ending is new.'], [roots, 'The server of .example: is that the root?']].concat([1, 2, 3, 4].map(function (n) { return [n, 'The server of .example: how many different names stand right before .example?']; })))
          ]], { why: 'A root server is asked once for each ending: ' + roots + '. The server of .example is asked once for each name that stands right before it: ' + ex + '.' })
        ]
      };
    }
  });

  // ---------- question 4: one proxy server between some devices and the internet ----------
  // [the place, the devices, one of them, its pages]
  var LINES = [
    ['At a camp where people watch the stars, some tablets share one slow line to the internet.', 'tablet', ['the moon tonight', 'a map of the stars', 'the clouds', 'bright planets', 'the way to the camp']],
    ['At a camp where people build igloos, some laptops share one slow line to the internet.', 'laptop', ['how to cut snow', 'a plan of a dome', 'the wind', 'a map of the valley', 'forty old igloos']],
    ['In a sewing class, some tablets share one slow line to the internet.', 'tablet', ['a pattern for a hat', 'a pattern for a bag', 'how to sew a zip', 'the price of wool', 'twelve stitches']],
    ['In a course on how to draw cartoons, some laptops share one slow line to the internet.', 'laptop', ['how to draw a nose', 'a cat that yawns', 'forty faces', 'how to draw hands', 'a page of shoes']],
    ['In a course on how to dye silk, some tablets share one slow line to the internet.', 'tablet', ['colours from onions', 'how hot, how long', 'a chart of blues', 'colours from tea', 'how to tie a knot']]
  ];
  // The copies get lost on the way in 20 of the 60. The request of the last part comes to the web server in 30, and does not in 30
  kind('A2.2.2', {
    id: 'proxy', q: 4, land: 2, form: 'Zhng it', tag: 'who asks', keeps: 'some devices, one line, and pages that are wanted again', list: range(0, 60),
    make: function (r, item) {
      var l = LINES[(item + Math.floor(item / 5)) % 5], dev = l[1], lose = item % 3 === 2, comes = Math.floor(item / 3) % 2 === 0, n = 6 + Math.floor(item / 6) % 3;
      var q = until(function () {
        var pages = r.sample(l[2], r.int(3, 4)), size = pages.map(function () { return r.int(2, 40); }), cut = lose ? r.int(3, n - 2) : 0, kept = [], rows = [];
        range(0, n).forEach(function (i) { var p = r.int(0, pages.length - 1); if (i === cut) kept = []; rows.push({ who: r.int(1, 5), page: p, copy: kept.indexOf(p) >= 0 }); kept.push(p); });
        var copies = rows.filter(function (x) { return x.copy; }).length, at = r.int(1, n - 1);
        var twice = rows.some(function (x, i) { return rows.some(function (y, j) { return j < i && y.page === x.page && y.who === x.who; }); });   // the same device and the same page: then the device may have a copy of its own
        return !twice && differ(size) && copies >= 1 && copies <= n - 2 && range(0, pages.length).every(function (p) { return rows.some(function (x) { return x.page === p; }); }) && rows[at].copy !== comes &&
          (!lose || rows.some(function (x, i) { return i >= cut && !x.copy && rows.slice(0, cut).some(function (y) { return y.page === x.page; }); })) && { pages: pages, size: size, rows: rows, cut: cut, at: at, copies: copies };
      });
      function mb(rows) { return sum(rows.map(function (x) { return q.size[x.page]; })); }
      var out = q.rows.filter(function (x) { return !x.copy; }), all = mb(q.rows), some = mb(out), now = q.rows[q.at], who = dev + ' ' + now.who, SELF = who + ' itself', NONE = 'nobody at all', every = range(0, q.pages.length);
      function numbers(f) { return q.rows.map(function (x, i) { return f(x, i) ? i + 1 : 0; }).filter(Boolean); }
      var fromCopy = numbers(function (x) { return x.copy; }), again = numbers(function (x, i) { return q.rows.slice(0, i).some(function (y) { return y.page === x.page; }); });
      return {
        spec: { rows: q.rows.map(function (x) { return [dev + ' ' + x.who, q.pages[x.page], q.size[x.page]]; }), cut: q.cut, at: q.at + 1 },
        stem: [
          P(l[0] + ' Now a **proxy server** stands between them and the line. It fetches every page for them and keeps a copy. If the page is wanted again, it answers from its copy. No page changes on this day.'),
          TABLE(['request', 'from', 'page', 'MB'], q.rows.map(function (x, i) { return [String(i + 1), dev + ' ' + x.who, q.pages[x.page], String(q.size[x.page])]; }))
        ].concat(lose ? [P('Between request ' + q.cut + ' and request ' + (q.cut + 1) + ', the proxy server is switched off and on again, and **its copies are gone**.')] : []),
        parts: [
          part('Which requests does the proxy server answer from its copies?', [[
            setOf('numbers of the requests', fromCopy, [lose && [again, 'The copies: something happened in the middle of the row.'], [numbers(function (x) { return !x.copy; }), 'The copies: those are the requests that it has to pass on.'], [numbers(function (x) { return q.rows.filter(function (y) { return y.page === x.page; }).length > 1; }), 'The copies: where does the first copy of a page come from?']])
          ]]),
          part('How much goes over the line to the internet?', [[
            num('requests without the proxy server', n, [[out.length, 'Without the proxy server: who keeps a copy then?'], [q.copies, 'Without the proxy server: every device asks for itself.']]),
            num('requests with the proxy server', out.length, [[n, 'With the proxy server: some answers do not come over the line.'], [q.copies, 'With the proxy server: those are the requests that do not go out.'], lose && [q.pages.length, 'With the proxy server: something happened in the middle of the row.']])
          ], [
            num('MB without the proxy server', all, [[some, 'MB without the proxy server: every request brings its page over the line.']]),
            num('MB with the proxy server', some, [[all, 'MB with the proxy server: a page that is there as a copy does not come over the line.'], [all - some, 'MB with the proxy server: that is what it saves.'], lose && [sum(every.map(function (p) { return q.size[p]; })), 'MB with the proxy server: some page has to come over the line a second time.']])
          ]], { why: 'Without it: ' + q.rows.map(function (x) { return q.size[x.page]; }).join(' + ') + ' = ' + all + '. With it, only requests ' + and(numbers(function (x) { return !x.copy; })) + ' go out: ' + out.map(function (x) { return q.size[x.page]; }).join(' + ') + ' = ' + some + '.' }),
          part('Every web server notes who sent it a request. With the proxy server in between, whom does the web server with the page “' + q.pages[now.page] + '” note for request ' + (q.at + 1) + '? If this request never comes to it, it notes nobody at all.', [[
            pick('it notes', [SELF, 'the proxy server', NONE], comes ? 'the proxy server' : NONE, [[SELF, 'The web server: who sends it a request, if anybody does?'], [comes ? NONE : 'the proxy server', 'The web server: is there a copy of this page at request ' + (q.at + 1) + '?']])
          ]], { why: comes ? 'The proxy server has no copy of this page at that moment, so it sends a request of its own. The web server does not see ' + who + '.' : 'The proxy server has a copy of this page, and answers by itself.' })
        ]
      };
    }
  });

  // ---------- question 5: two DHCP servers, and lists that share addresses ----------
  var FAIRS = ['At a flower show', 'At a boat show', 'At a kite festival', 'At a meeting of organ players'];
  // Both lists begin with the same address in 12 of the 60. The list of A begins lower in 24, and the list of B in 24. Server A stops in 30, server B in 30
  kind('A2.2.2', {
    id: 'lists', q: 5, land: 2, form: 'Sabo', tag: 'who gives out numbers', bug: true, keeps: 'two DHCP servers that do not know of each other', list: range(0, 60),
    make: function (r, item) {
      var at = FAIRS[(item + Math.floor(item / 4)) % 4], sort = [0, 1, 2, 1, 2][item % 5], stops = Math.floor(item / 5) % 2;
      var q = until(function () {
        var net = r.int(2, 89), low = r.int(11, 90), gap = sort ? r.int(3, 15) : 0, A = sort === 2 ? low + gap : low, B = sort === 1 ? low + gap : low, a = r.int(20, 50), b = r.int(20, 50);
        var g1 = r.int(4, 30), came = 2 * r.int(6, 14), both = Math.min(A + a, B + b) - Math.max(A, B), left = (stops ? a : b) - came / 2;
        return a !== b && both >= 5 && both < Math.min(a, b) + (sort ? 0 : 1) && A + a + b - 1 <= 250 && g1 !== 2 * gap + 1 && g1 !== 2 * gap + 2 && left > 3 && (g1 % 2 ? A : B) + Math.ceil(g1 / 2) - 1 !== g1 && both !== g1 && { net: net, A: A, B: B, a: a, b: b, gap: gap, guest: g1, both: both, came: came, left: left };
      });
      var head = '192.168.' + q.net + '.', lastA = q.A + q.a - 1, lastB = q.B + q.b - 1, g = q.guest, odd = g % 2 === 1, mine = (odd ? q.A : q.B) + Math.ceil(g / 2) - 1, clash = !q.gap ? 2 : 2 * q.gap + (q.A < q.B ? 1 : 2), shared = Math.max(q.A, q.B), begin = lastA + 1;
      var stop = stops ? 'B' : 'A', stays = stops ? 'A' : 'B', more = q.left, rest = stops ? q.a : q.b;
      return {
        spec: { lists: [[q.A, lastA], [q.B, lastB]], guest: g, came: q.came, stops: stop },
        stem: [
          P(at + ', somebody has plugged in a second **DHCP server**. Neither of the two knows of the other. Each one lends the lowest address of its own list that it has not lent yet.'),
          TABLE(['DHCP server', 'its list of addresses'], [['A', head + q.A + ' to ' + head + lastA], ['B', head + q.B + ' to ' + head + lastB]]),
          P('New devices come one after the other. A serves the first device, B the second, A the third, and so on by turns. No device leaves. Of an address, write only the last of its four numbers.')
        ],
        parts: [
          part('With the two lists as they are:', [
            [num('addresses that are on both lists', q.both, [[q.both - 1, 'Both lists: count the first address and the last one, too.'], [q.both + 1, 'Both lists: that is one too many. Count from the first address that both have to the last one.'], [Math.abs(q.A - q.B), 'Both lists: that is how far the two beginnings lie apart.'], [0, 'Both lists: compare where one list begins with where the other one ends.']])],
            [num('the address of device ' + g + ' (last number)', mine, [[(odd ? q.A : q.B) + g - 1, 'Device ' + g + ': its server does not serve every device.'], [mine + 1, 'Device ' + g + ': the first device of a server gets the first address of its list.'], [(odd ? q.B : q.A) + Math.ceil(g / 2) - 1, 'Device ' + g + ': which of the two servers has its turn?'], [mine - 1, 'Device ' + g + ': how many devices has its server served before?']])],
            [num('the first device that gets an address which another device has already', clash, [[shared, 'The first clash: that is an address. Which device gets it as the second one?'], [q.gap + 1, 'The first clash: one server alone has lent so many addresses. The other one has had its turns, too.'], [clash - 1, 'The first clash: which server comes to an address that the other one has lent?'], [clash + 1, 'The first clash: which server comes to an address that the other one has lent?'], [2 * q.gap, 'The first clash: count the turns of both servers, one by one.'], [1, 'The first clash: who could have an address before the first device?']])]
          ], { show: [picture({ p: 'minutes', from: 10 * Math.floor(Math.min(q.A, q.B) / 10), to: 10 * Math.ceil(Math.max(lastA, lastB) / 10), every: 10, unit: 'address', u: 65 / (10 * Math.ceil(Math.max(lastA, lastB) / 10) - 10 * Math.floor(Math.min(q.A, q.B) / 10)), head: 14, rows: [{ name: 'list of A', bars: [{ from: q.A, to: lastA, say: q.A + ' to ' + lastA }] }, { name: 'list of B', bars: [{ from: q.B, to: lastB, say: q.B + ' to ' + lastB }] }], cap: 'The two lists, over the last number of the address' }), TABLE(['device', 'served by', 'address'], (clash <= 6 ? range(1, clash + 1) : [1, 2, 3, 4, clash - 1, clash]).map(function (d) { return [String(d), d % 2 ? 'A' : 'B', head + ((d % 2 ? q.A : q.B) + Math.ceil(d / 2) - 1)]; }))],
            why: 'Both lists hold the addresses from ' + shared + ' to ' + Math.min(lastA, lastB) + '. Device ' + clash + ' gets ' + shared + ', and device ' + (clash % 2 ? 2 : 1) + ' has had it since the beginning.' }),
          part('Server B gets a new list. It is as long as before and begins right after the last address of A. Everything begins anew: **' + q.came + ' devices** come, by turns as before. Then server ' + stop + ' stops.', [[
            num('the new first address of B (last number)', begin, [[lastA, 'The new list: that address is still on the list of A.'], [lastB + 1, 'The new list: it begins after the list of A, and not after the old list of B.'], [q.A + q.a + q.b - 1, 'The new list: that is its last address.']]),
            num('new devices that server ' + stays + ' can still serve', more, [[rest - q.came, 'New devices: the other server has served half of them.'], [rest, 'New devices: it has lent some of its addresses already.'], [q.a + q.b - q.came, 'New devices: the addresses of a server that has stopped help nobody.'], [(stops ? q.b : q.a) - q.came / 2, 'New devices: that is the list of the server that has stopped.']])
          ]], { why: 'The list of A ends with ' + lastA + ', so the new list of B begins with ' + begin + '. Server ' + stays + ' has ' + rest + ' addresses and has lent ' + q.came / 2 + ' of them: ' + rest + ' \u2212 ' + q.came / 2 + ' = ' + more + '.' })
        ]
      };
    }
  });

  // ---------- question 7: two people change one file ----------
  // [the firm, what the file holds, the three lines, two people]
  var FILES = [
    ['A maker of lampshades', 'how many lampshades are in stock', ['silk', 'paper', 'linen'], ['The clerk', 'The packer']],
    ['A maker of rocking horses', 'how many horses are ready', ['black', 'brown', 'white'], ['The painter', 'The carpenter']],
    ['A maker of ladders', 'how many ladders are in stock', ['5 steps', '7 steps', '9 steps'], ['The driver', 'The clerk']],
    ['A garden with tulips', 'how many bulbs go into one bed', ['red', 'white', 'yellow'], ['The gardener', 'The owner']],
    ['A gravel works', 'how many tonnes lie in the yard', ['fine', 'medium', 'coarse'], ['The digger driver', 'The seller']]
  ];
  // Two different lines in 20 of the 60, one line for both in 20 (each time one change gets lost), and 20 times nothing is lost, because the second copy is made after the first save.
  // Of the 40 losses, the person who opens first loses in 20, and the person who opens second loses in 20
  kind('A2.2.2', {
    id: 'file', q: 7, land: 3, form: 'Predict', tag: 'two people at one file', keeps: 'one file with three numbers, and two changes', list: range(0, 60),
    make: function (r, item) {
      var f = FILES[(item + Math.floor(item / 5)) % 5], sort = item % 3, inner = Math.floor(item / 3) % 2 === 1, hour = r.int(8, 16);   // inner: the second person saves before the first one
      var q = until(function () {
        var start = range(0, 3).map(function () { return 5 * r.int(6, 40); }), lines = sort === 1 || (sort === 2 && inner) ? [r.int(0, 2)] : r.sample([0, 1, 2], 2), by = [r.int(3, 28), r.int(3, 28)], up = [r.bool(), r.bool()];
        if (lines.length === 1) lines.push(lines[0]);
        var t = [r.int(1, 12), 0, 0, 0], cut = [r.int(4, 12), r.int(4, 12), r.int(4, 12)];
        t[1] = t[0] + cut[0]; t[2] = t[1] + cut[1]; t[3] = t[2] + cut[2];
        // [open, save] of the first person and of the second one
        var times = sort === 2 ? [[t[0], t[1]], [t[2], t[3]]] : inner ? [[t[0], t[3]], [t[1], t[2]]] : [[t[0], t[2]], [t[1], t[3]]], d = [up[0] ? by[0] : -by[0], up[1] ? by[1] : -by[1]];
        return t[3] <= 40 && by[0] !== by[1] && d[0] + d[1] !== 0 && differ(start) && { start: start, lines: lines, d: d, times: times };
      });
      function change(file, i) { var out = file.slice(); out[q.lines[i]] += q.d[i]; return out; }
      var late = q.times[0][1] > q.times[1][1] ? 0 : 1, both = change(change(q.start, 0), 1), after = sort === 2 ? both : change(q.start, late), loser = sort === 2 ? 2 : 1 - late, who = f[3], low = who.map(function (w) { return w[0].toLowerCase() + w.slice(1); });
      var says = ['the change of ' + low[0], 'the change of ' + low[1], 'neither of them'], same = q.lines[0] === q.lines[1];
      function does(i) { return (q.d[i] > 0 ? 'raises' : 'lowers') + ' “' + f[2][q.lines[i]] + '” by **' + Math.abs(q.d[i]) + '**'; }
      function at(m) { return clock(60 * hour + m); }
      function boxes(right, where, traps) {
        return f[2].map(function (l, i) {
          return num(l, right[i], traps.map(function (t) { return [t[0][i], where + ', ' + l + ': ' + t[1]]; }));
        });
      }
      var wrongA = [[both, 'whose copy is on the server at the end? What did it hold?'], [change(q.start, 1 - late), 'who saves last?'], [q.start, 'somebody has saved a change of this line.'], [change(q.start, late), 'when was this copy made?']];
      var wrongB = [[change(q.start, 0), 'the other person comes, too.'], [change(q.start, 1), 'the other person comes, too.'], [q.start, 'somebody changes this line.']];
      return {
        spec: { start: q.start, names: f[2], people: [0, 1].map(function (i) { return { who: low[i], opens: 60 * hour + q.times[i][0], saves: 60 * hour + q.times[i][1], line: f[2][q.lines[i]], by: q.d[i] }; }) },
        stem: [
          P(f[0] + ' keeps one file on a **file server**. It says ' + f[1] + '. At ' + at(0) + ' it holds these three numbers:'),
          TABLE(f[2], [q.start.map(String)]),
          P('A program copies the whole file when somebody opens it. When somebody saves, the whole copy takes the place of the file on the server.'),
          P([0, 1].map(function (i) { return '**' + who[i] + '** opens the file at ' + at(q.times[i][0]) + ', ' + does(i) + ' and saves at ' + at(q.times[i][1]) + '.'; }).join(' ')),
          picture({ p: 'minutes', from: 0, to: 40, every: 10, scale: [0, 10, 20, 30, 40].map(function (m) { return [m, at(m)]; }), unit: 'time', u: 1.6, head: 23, rows: [0, 1].map(function (i) { return { name: low[i].replace('the ', ''), bars: [{ from: q.times[i][0], to: q.times[i][1], say: '' }] }; }), cap: 'Who has the file open, and when' })
        ],
        parts: [
          part('What does the file hold at the end?', [boxes(after, 'The end', wrongA)]),
          part('Which change is lost?', [[
            pick('lost', says, says[loser], [[says[0], 'Lost: which numbers did the copy hold that was saved last?'], [says[1], 'Lost: which numbers did the copy hold that was saved last?'], [says[2], 'Lost: when was the copy made that was saved last? Was the other change in it?']])
          ]], { why: sort === 2 ? who[1] + ' opens the file after ' + low[0] + ' has saved, so that change is in the second copy already.' : who[late] + ' saves last. That copy was made at ' + at(q.times[late][0]) + ', before the other change was saved at ' + at(q.times[1 - late][1]) + '.' }),
          part('Now the server **locks** the file: while one person has it open, nobody else can open it. Whoever has to wait opens it as soon as the other one has saved, and makes the same change. What does the file hold at the end?', [boxes(both, 'With a lock', wrongB)], {
            why: same ? q.start[q.lines[0]] + (q.d[0] > 0 ? ' + ' : ' \u2212 ') + Math.abs(q.d[0]) + (q.d[1] > 0 ? ' + ' : ' \u2212 ') + Math.abs(q.d[1]) + ' = ' + both[q.lines[0]] + ', in whatever order the two come.' : 'Each copy is made after the other change was saved, so both changes stay.'
          })
        ]
      };
    }
  });

  // ---------- question 8: from reports back to the servers ----------
  var FIRMS = ['A firm makes garden gnomes.', 'A firm makes tents.', 'A firm makes wallpaper.', 'A firm makes rocking chairs.'];
  var SIX = ['DHCP', 'DNS', 'file', 'mail', 'proxy', 'web'];
  // what somebody says when a server works, and when it is out of order. One report speaks of one server
  var SAYS = {
    DHCP: [['I have switched on a new tablet, and it got an IP address at once.', 'The phone of a visitor has just been given an IP address by our network.'],
      ['My laptop is on our Wi-Fi, but nobody gives it an IP address.', 'The phone of a visitor asks for an IP address, and no answer comes.']],
    DNS: [['I asked for the IP addresses of three sites by their names, and every answer came at once.', 'A test program finds the IP address of every name that I type.'],
      ['Whatever name of a site I type, the browser says that it finds no IP address for it.', 'A test program finds no IP address, whatever name I type.']],
    file: [['I have just saved my drawing in the folder that we all share.', 'The price list in our shared folder opens as it always does.'],
      ['I cannot save my drawing in the folder that we all share.', 'The price list in our shared folder does not open for anybody.']],
    mail: [['A mail from a customer came a minute ago.', 'I have sent an order by mail, and the answer is here already.'],
      ['No mail has come all morning, and I cannot send any.', 'I cannot send an order by mail. My program gets no answer from its server.']],
    proxy: [['I typed the IP address of a site outside, and its page opened. I did not try the name.', 'The page of our bank opens if I type its IP address. I did not try its name.'],
      ['I typed the IP addresses of three sites outside, and none of their pages opened.', 'No page from outside opens, not even if I type its IP address.']],
    web: [['A customer typed the IP address of our own site, and our page opened.', 'Our own site opens if I type its IP address. I did not try its name.'],
      ['A customer typed the IP address of our own site, and nothing came.', 'Our own site does not open, not even if I type its IP address.']]
  };
  // one report that speaks of two servers: [DNS works?, the other server], which works
  var BOTH = {
    'on proxy': ['I typed the name of a site outside for the first time, and its page opened at once.', 'On a new laptop I typed the name of our bank, and its page opened.'], 'on web': ['On a new laptop I typed the name of our own site, and our page opened at once.', 'I typed the name of our own site for the first time, and our page opened.'],
    'off proxy': ['The page of our bank opens if I type its IP address. If I type its name, it does not.', 'I can read the page of a railway if I type its IP address. With its name, nothing comes.'],
    'off web': ['Our own site opens if I type its IP address. If I type its name, it does not.', 'I can open our own site by its IP address, but not by its name.']
  };
  var ASKS = { DHCP: 'who gives a device its IP address?', DNS: 'in which report does a name matter?', file: 'where do the drawings and the lists lie that everybody uses?', mail: 'which report speaks of mail?', proxy: 'on which way does a page from outside come?', web: 'who answers when somebody opens the site of the firm itself?' };
  // One server is out of order in 20 of the 60, two in 20, three in 20. Six reports in 12. In the other 48, five reports, and one of them shows two servers: 12 for each of the four pairs
  kind('A2.2.2', {
    id: 'reports', q: 8, land: 3, form: 'Gostan', tag: 'backwards', keeps: 'six servers, and a few reports', list: range(0, 60),
    make: function (r, item) {
      var down = 1 + item % 3, pair = ['', 'on proxy', 'off proxy', 'on web', 'off web'][Math.floor(item / 3) % 5], two = pair.split(' '), firm = FIRMS[(item + Math.floor(item / 4)) % 4];
      var broken = until(function () {
        var b = r.sample(SIX, down);
        return (!pair || (b.indexOf('DNS') >= 0 === (two[0] === 'off') && b.indexOf(two[1]) < 0)) && SIX.filter(function (x) { return b.indexOf(x) >= 0; });
      });
      function off(x) { return broken.indexOf(x) >= 0; }
      var list = SIX.filter(function (x) { return !pair || (x !== 'DNS' && x !== two[1]); }).map(function (x) { return { of: [x], say: r.pick(SAYS[x][off(x) ? 1 : 0]) }; }).concat(pair ? [{ of: ['DNS', two[1]], say: r.pick(BOTH[pair]) }] : []);
      list = r.shuffle(list);
      var letters = list.map(function (x, i) { return 'ABCDEF'[i]; }), STATE = ['works', 'is out of order'];
      function shown(x) { return letters[list.map(function (y) { return y.of.indexOf(x) >= 0; }).indexOf(true)]; }
      return {
        spec: { reports: list.map(function (x) { return x.say; }) },
        stem: [
          P(firm + ' It has six servers, and at least one of them is out of order. The web server holds the site of the firm itself. Every web page **from outside** comes through the proxy server. The programs for mail and files know their servers by IP address.'),
          P('These reports come in. Nothing else is wrong.'),
          TABLE(['', 'report'], list.map(function (x, i) { return [letters[i], x.say]; }))
        ],
        parts: [
          part('Which servers work, which are out of order, and which report shows it?' + (pair ? ' One report shows it for two servers.' : ''), SIX.map(function (x) {
            return { f: [
              pick(x + ' server', STATE, STATE[off(x) ? 1 : 0], [[STATE[off(x) ? 0 : 1], x + ' server: ' + ASKS[x]]]),
              pick('shown by report', letters, shown(x), letters.map(function (l) { return [l, x + ' server: ' + ASKS[x]]; }))
            ] };
          }), { why: pair ? 'Report ' + shown('DNS') + ' speaks of two servers. ' + { 'on proxy': 'A page from outside that opens by its name needs the DNS server and the proxy server.', 'on web': 'The firm\u2019s own site, opened by its name, needs the DNS server and the web server.', 'off proxy': 'By its IP address the page comes, so the proxy server works. Only the name fails, and names are the work of the DNS server.', 'off web': 'By its IP address the site opens, so the web server works. Only the name fails, and names are the work of the DNS server.' }[pair] : 'Somebody who types an IP address does not need the DNS server. So these reports speak of the proxy server or of the web server alone.' })
        ]
      };
    }
  });

  // ---------- question 9: several web servers behind one name ----------
  // [what the site shows, when many people want it]
  var CROWDS = [['A site shows where the cherry trees are in flower.', 'On the first warm Sunday'], ['A site shows where a storm is at the moment.', 'On a stormy evening'], ['A site shows which beaches have jellyfish.', 'On a hot Saturday'], ['A site shows which roads are under snow.', 'On a winter morning']];
  // The requests are an exact number of servers in 20 of the 60. One server stops in 42 and two in 18. Nothing is left over after that in 20
  kind('A2.2.2', {
    id: 'share', q: 9, land: 3, form: 'Like that also can?', tag: 'how many servers share one name', keeps: 'one name, and a few equal web servers', list: range(0, 60),
    make: function (r, item) {
      var c = CROWDS[(item + Math.floor(item / 4)) % 4], exact = item % 3 === 0, stop = Math.floor(item / 3) % 3 === 2 ? 2 : 1, calm = Math.floor(item / 2) % 3 === 0, low = item % 2 === 0;
      var q = until(function () {
        var one = 10 * r.int(6, 45), n = r.int(3, 9), R = exact ? n * one : 10 * r.int((n - 1) * one / 10 + 1, n * one / 10 - 1), rent = calm ? n + stop : n + r.int(0, stop - 1), asked = r.int(4, 30) * rent + r.int(1, rent - 1), k = r.int(1, rent), left = Math.max(0, R - (rent - stop) * one);
        var from = 60 * r.int(10, 19) + 5 * r.int(0, 7), last = from + r.int(14, 19), good = r.pick([30, 45, 60, 90, 120]);
        return rent - stop >= 2 && asked <= 240 && (k <= asked % rent) === low && (left === 0) === calm && { one: one, n: n, R: R, rent: rent, asked: asked, k: k, left: left, from: from, last: last, good: good };
      });
      var rest = q.rent - stop, can = rest * q.one, round = Math.floor(q.asked / q.rent), have = round + (q.k <= q.asked % q.rent ? 1 : 0), end = q.last + q.good, safe = q.n + stop;
      function typed(m) { var h = Math.floor(m / 60), mm = (m % 60 < 10 ? '0' : '') + m % 60; return [h + ':' + mm, h + '.' + mm, h + mm]; }
      return {
        spec: { requests: q.R, one: q.one, rent: q.rent, stop: stop, asked: q.asked, server: q.k, down: q.from + 20, last: q.last, good: q.good },
        stem: [P(c[0] + ' ' + c[1] + ', up to **' + nf(q.R) + ' requests** come in a second. One web server can answer **' + q.one + '** of them in a second, and all the servers are alike.')],
        parts: [
          part('How many servers?', [
            [num('fewest servers that can answer all requests', q.n, [[q.n - 1, 'Fewest servers: together they answer only ' + nf((q.n - 1) * q.one) + ' requests in a second.'], [q.n + 1, 'Fewest servers: could it be done with fewer?']])],
            [num('fewest servers, if all requests must be answered even when any ' + (stop === 1 ? 'one of them stops' : 'two of them stop'), safe, [[q.n, 'With a stop: what is left when ' + (stop === 1 ? 'one' : 'two') + ' of them cannot answer?'], [q.n + 3 - stop, 'With a stop: how many of them stop?'], [2 * q.n, 'With a stop: does every server need a second one?']])]
          ], { why: nf(q.R) + ' \u00f7 ' + q.one + (exact ? ' = ' + q.n + '.' : ' is more than ' + (q.n - 1) + ', and no more than ' + q.n + '.') + ' When ' + (stop === 1 ? 'one stops' : 'two stop') + ', ' + q.n + ' must be left: ' + q.n + ' + ' + stop + ' = ' + safe + '.' }),
          part('The firm behind the site rents **' + q.rent + ' servers**. In the busiest second, ' + (stop === 1 ? 'one of them stops' : 'two of them stop') + '.', [[
            num('requests that the others can answer in a second', can, [[q.rent * q.one, 'The others: ' + (stop === 1 ? 'one server does' : 'two servers do') + ' not answer any more.'], [q.R, 'The others: that is how many come. How many can they answer?'], [(q.rent - 1) * q.one, 'The others: how many servers are left?']]),
            num('requests that get no answer in this second', q.left, [[q.one, 'No answer: compare what comes with what the others can answer.'], [stop * q.one, 'No answer: compare what comes with what the others can answer.'], [can - q.R, 'No answer: can the others do more than is needed?'], [0, 'No answer: compare what comes with what the others can answer.']])
          ]], { why: rest + ' \u00d7 ' + q.one + ' = ' + nf(can) + '. ' + (q.left ? nf(q.R) + ' \u2212 ' + nf(can) + ' = ' + nf(q.left) + '.' : 'That is enough for ' + nf(q.R) + ' requests.') }),
          part('All ' + q.rent + ' servers share one name, and each has an IP address of its own. The DNS server gives out the addresses by turns: server 1, server 2, and so on up to server ' + q.rent + ', and then server 1 again. From ' + clock(q.from) + ' to ' + clock(q.from + 20) + ', **' + q.asked + ' computers** ask for the name, each of them once.', [[
            num('computers that get the address of server ' + q.k, have, [[round + (have === round ? 1 : 0), 'The turns: does the last round get as far as server ' + q.k + '?'], [q.asked, 'The turns: how many of them get this one server?'], [q.rent, 'The turns: that is the number of servers.'], [have + 1, 'The turns: count the full rounds first, and then the last one.'], [have - 1, 'The turns: count the full rounds first, and then the last one.']])
          ]], { why: q.asked + ' = ' + round + ' \u00d7 ' + q.rent + ' + ' + q.asked % q.rent + ', so there are ' + round + ' full rounds, and the last one gets as far as server ' + q.asked % q.rent + '.' }),
          part('At ' + clock(q.from + 20) + ', server ' + q.k + ' stops, and the DNS server does not give out its address any more. The last computer with this address asked at ' + clock(q.last) + '. An answer is good for ' + q.good + ' minutes. Until when can this computer go on using the address?', [[
            K.text('until (write it like ' + clock(q.last) + ')', typed(end), typed(q.from + 20 + q.good).map(function (v) { return [v, 'Until when: count from the minute when this computer got its answer.']; }).concat(typed(q.last).map(function (v) { return [v, 'Until when: an answer stays good for a while.']; }), typed(q.from + 20).map(function (v) { return [v, 'Until when: who tells the computer that the server has stopped?']; })), clock(end))
          ]], { why: clock(q.last) + ' and ' + q.good + ' minutes are ' + clock(end) + '. Until then, the computer uses an address where nobody answers.' })
        ]
      };
    }
  });
});
