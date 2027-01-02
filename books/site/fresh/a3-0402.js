/* The fresh questions of unit A3.4.2, data warehouses. Only the page of this unit loads this script: see "Fresh questions" in site/README.md.
   This unit prints no program. tools/fresh/a3_0402.py answers each question again: days with Python's own calendar, a list cleaned with
   SQLite, and every count once more in its own way. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, seq = K.seq, text = K.text, P = K.P, TABLE = K.TABLE, range = K.range, total = K.sum;
  K.listings('A3.4.2', {}, {});

  function until(f) { var tries = 0, x; do { x = f(); tries += 1; if (tries > 60000) throw new Error('no question after 60,000 tries'); } while (!x); return x; }
  function has(a, x) { return a.indexOf(x) >= 0; }
  function uniq(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }); }
  function others(all, right) { return all.filter(function (x) { return x !== right; }); }
  function and(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function tick(s) { return '`' + s + '`'; }
  function DB(items) { return { t: 'db', items: items }; }
  function setOf(label, right, wrong) { var f = seq(label, right, wrong); f.set = true; return f; }   // a row of letters whose order does not count

  // ---------- days ----------
  var WEEK = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function iso(y, m, d) { return y + '-' + pad(m) + '-' + pad(d); }
  function days(y, m) { return m === 2 ? (y % 4 === 0 ? 29 : 28) : has([4, 6, 9, 11], m) ? 30 : 31; }
  function there(y, m, d) { return m >= 1 && m <= 12 && d >= 1 && d <= days(y, m); }
  function weekday(y, m, d) { return WEEK[new Date(Date.UTC(y, m - 1, d)).getUTCDay()]; }
  function later(x, n) { var t = new Date(Date.UTC(x[0], x[1] - 1, x[2] + n)); return [t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate()]; }
  function long(x) { return x[2] + ' ' + MONTHS[x[1] - 1] + ' ' + x[0]; }
  // the ways to write a day. first: what stands first
  var WAYS = {
    dmy: { say: 'day/month/year', first: 'the day', put: function (y, m, d) { return d + '/' + m + '/' + y % 100; } },
    DMY: { say: 'day.month.year', first: 'the day', put: function (y, m, d) { return pad(d) + '.' + pad(m) + '.' + y; } },
    mdy: { say: 'month/day/year', first: 'the month', put: function (y, m, d) { return pad(m) + '/' + pad(d) + '/' + y; } },
    MDY: { say: 'month-day-year', first: 'the month', put: function (y, m, d) { return m + '-' + d + '-' + y % 100; } },
    ymd: { say: 'year-month-day', first: 'the year', put: iso }
  };
  var FIGURES = 'the store writes four figures for the year, two for the month and two for the day.';
  function same(blanks) { K.sameWidth(blanks.filter(function (f) { return f.k === 'text'; })); return blanks; }   // all the boxes for a day have one width

  // ---------- question 1: five lines from three lists ----------
  // Three teams, each with its own way to write a day and the weather. Out of five lines one or two stay out, each for one reason
  var SAYS = [['dry', 'damp', 'wet'], ['1', '2', '3'], ['3', '2', '1'], ['0', '1', '2'], ['dr', 'da', 'we'], ['no rain', 'drizzle', 'rain']], SKY = ['dry', 'damp', 'wet'];
  var OUT = { day: 'no such day', number: 'no number', there: 'there already' }, OUTS = [['day'], ['number'], ['there'], ['day', 'number'], ['day', 'there'], ['number', 'there']];
  kind('A3.4.2', {
    id: 'clean', q: 1, land: 1, form: 'Trace', tag: 'five more lines', keeps: 'three lists with three habits', list: range(0, 60),
    make: function (r, item) {
      var reasons = OUTS[item % 6], year = Math.floor(item / 6) % 2 ? 2032 : 2031;
      var it = until(function () {
        var two = [r.pick(['dmy', 'DMY']), r.pick(['mdy', 'MDY'])], ways = r.shuffle(two.concat(r.pick(['dmy', 'DMY', 'mdy', 'MDY', 'ymd', 'ymd'].filter(function (w) { return !has(two, w); })))), says = r.sample(SAYS, 3);
        var habits = range(0, 3).map(function (i) { return { team: 'ABC'.charAt(i), way: ways[i], says: says[i] }; });
        var boxes = r.sample(range(1, 41), 7).map(function (n) { return '0' + pad(n); });
        function day() { var m = r.pick([2, 3, 3, 3, 4, 4]); return [year, m, m === 2 ? r.int(20, 28) : m === 3 ? r.int(1, 31) : r.int(1, 20)]; }
        function line(g, box, x, s) { return { g: g, box: box, day: x, sky: s }; }
        var store = range(0, 3).map(function (i) { return line(i, boxes[i], day(), r.int(0, 2)); });
        var lines = reasons.map(function (why) {
          var g = r.int(0, 2), l = line(g, r.pick(boxes.slice(3)), day(), r.int(0, 2));
          if (why === 'there') { var old = r.pick(store); l = line(old.g, old.box, old.day, old.sky); }
          if (why === 'number') l.box = '';
          if (why === 'day') l.day = r.pick(year === 2031 ? [[year, 2, 29], [year, 2, 30], [year, 4, 31]] : [[year, 2, 30], [year, 2, 31], [year, 4, 31]]);
          l.out = why;
          return l;
        });
        while (lines.length < 5) lines.push(line(r.int(0, 2), r.pick(boxes.slice(3)), day(), r.int(0, 2)));
        var good = lines.filter(function (l) { return !l.out; }), old = r.pick(store);
        good[0].box = old.box;                                        // a bucket that the store knows, on another day
        if (year === 2032 && item % 4 === 2) good[1].day = [year, 2, 29];
        lines = r.shuffle(lines);
        var rows = store.concat(good).map(function (l) { return [l.box, iso.apply(null, l.day)].join(); });
        if (uniq(rows).length < rows.length || uniq(lines.map(function (l) { return l.g; })).length < 3) return null;
        var turns = good.filter(function (l) { return l.day[2] <= 12 && l.day[2] !== l.day[1]; });
        if (turns.length < 2 || uniq(turns.map(function (l) { return WAYS[habits[l.g].way].first; })).length < 2 || uniq(good.map(function (l) { return l.sky; })).length < 2) return null;
        if (!good.some(function (l) { return habits[l.g].says[l.sky] !== SKY[l.sky]; })) return null;
        return { habits: habits, store: store, lines: lines };
      });
      var wayOf = function (l) { return WAYS[it.habits[l.g].way]; }, ALL = SKY.concat(OUT.day, OUT.number, OUT.there);
      var mark = function (i) {
        var l = it.lines[i], lead = 'Line ' + (i + 1) + ': ', y = l.day[0], m = l.day[1], d = l.day[2], real = iso(y, m, d), team = 'team ' + it.habits[l.g].team;
        var every = lead + 'does the day exist, is anything missing, and is the row in the store? Look at all three.', read = lead + 'which of the three numbers does ' + team + ' write for the month?';
        var month = lead + 'how many days does that month have?', bucket = lead + 'look at the column of the bucket.', twice = lead + 'compare the whole row with the rows in the store.';
        var day, sky, right = l.out ? OUT[l.out] : SKY[l.sky];
        if (l.out) day = text((i + 1) + ': day', ['out'], [[real, { day: month, number: bucket, there: twice }[l.out]], [iso(y, m, days(y, m)), month], [iso(y, m + 1, 1), month], [iso(y, m + 1, d - days(y, m) > 0 ? d - days(y, m) : 1), month], d <= 12 && [iso(y, d, m), read]], 'out');
        else day = text((i + 1) + ': day', [real], [d <= 12 && d !== m && [iso(y, d, m), read], [y + '-' + m + '-' + d, lead + FIGURES], [iso(y % 100, m, d), lead + FIGURES], [wayOf(l).put(y, m, d).toLowerCase(), lead + 'write the day as the store does.'], ['out', every]], real);
        sky = pick((i + 1) + ': weather, or why it stays out', ALL, right, others(ALL, right).map(function (o) {
          if (o === OUT.day) return [o, month];
          if (o === OUT.number) return [o, bucket];
          if (o === OUT.there) return [o, twice];
          return [o, l.out ? every : lead + 'what does ' + team + ' write for each kind of night? Look in its own row.'];
        }));
        return [day, sky];
      };
      var boxes = range(0, 5).map(mark);
      same([].concat.apply([], boxes));
      return {
        spec: { year: year, habits: it.habits.map(function (h) { return [h.team, WAYS[h.way].say].concat(h.says); }), store: it.store.map(function (l) { return [l.box, iso.apply(null, l.day), SKY[l.sky], it.habits[l.g].team]; }), lines: it.lines.map(function (l) { return [it.habits[l.g].team, l.box, wayOf(l).put.apply(null, l.day), it.habits[l.g].says[l.sky]]; }) },
        stem: [
          P('In spring, toads cross a road to get to their pond. Three teams of helpers carry them over in buckets, and their lists go into one store. Each team has its own way to write a day and the weather.'),
          TABLE(['team', 'writes a day as', 'dry, damp, wet'], it.habits.map(function (h) { return [h.team, WAYS[h.way].say, h.says.map(tick).join(' ')]; }), 'The habits of the teams'),   // the three words in one column, so that a phone shows them all
          DB([{ p: 'table', name: 'Night', sub: 'in the store', cols: ['bucket', 'day', 'weather', 'team'], rows: it.store.map(function (l) { return [l.box, iso.apply(null, l.day), SKY[l.sky], it.habits[l.g].team]; }) }]),
          TABLE(['line', 'team', 'bucket', 'day', 'weather'], it.lines.map(function (l, i) { return [String(i + 1), it.habits[l.g].team, l.box || '(none)', tick(wayOf(l).put.apply(null, l.day)), tick(it.habits[l.g].says[l.sky])]; }), 'Five lines come in'),
          P('The year is ' + year + (year === 2032 ? ', a leap year.' : ', which is no leap year.') + ' A line stays out when there is no such day, when its bucket has no number, or when the store has the same row already.')
        ],
        parts: [part('Clean the five lines. Write each day as the store does, or ' + tick('out') + ' for a line that stays out. One mark each for lines 1, 2 and 3, and one for lines 4 and 5.', [boxes[0], boxes[1], boxes[2], boxes[3].concat(boxes[4])], {
          show: [TABLE(['line', 'the row for the store, or the reason'], it.lines.map(function (l, i) {
            var g = it.habits[l.g].team;
            return [String(i + 1), l.out === 'day' ? 'Stays out: ' + MONTHS[l.day[1] - 1] + ' ' + year + ' has ' + days(year, l.day[1]) + ' days.' : l.out === 'number' ? 'Stays out: nobody can tell which bucket it was.' : l.out === 'there' ? 'Stays out: the store has bucket ' + l.box + ' on ' + iso.apply(null, l.day) + ' already.' : [l.box, iso.apply(null, l.day), SKY[l.sky], g].join(' · ')];
          }))]
        })]
      };
    }
  });

  // ---------- question 2: one rule reads the days the wrong way round ----------
  // w+ a wrong day after the day of the list, w- a wrong day before it, o no such month, r the same day in both ways
  var TURNS = [['w-', 'w-', 'o', 'r'], ['w+', 'w-', 'o', 'o'], ['w+', 'w+', 'w-', 'o'], ['w+', 'w+', 'w+', 'o'], ['w-', 'o', 'o', 'r'], ['w+', 'w-', 'o', 'r'], ['w+', 'w+', 'o', 'r'], ['w-', 'w-', 'w-', 'o'], ['w+', 'w-', 'w-', 'r'], ['w+', 'w+', 'o', 'o'], ['w+', 'o', 'o', 'r'], ['w+', 'w-', 'w-', 'o']];
  var DOES = ['the right day goes in', 'a wrong day goes in', 'the line stays out'];
  kind('A3.4.2', {
    id: 'turned', q: 2, land: 1, form: 'Sabo', tag: 'one rule about days', keeps: 'lines from one place', bug: true, list: range(0, 60),
    make: function (r, item) {
      var plan = r.shuffle(TURNS[item % 12]), north = Math.floor(item / 12) % 2 ? WAYS.DMY : WAYS.mdy, first = north !== WAYS.mdy, reads = first ? 'month.day.year' : 'day/month/year';   // first: rule 1 takes the first number for the month
      var it = until(function () {
        var came = [2031, r.int(5, 9), r.int(3, 28)], list = iso.apply(null, came);
        var make = function (what) {
          var m = r.int(1, came[1]), d = what === 'r' ? m : what === 'o' ? r.int(13, days(2031, m)) : r.int(1, 12), wrong = iso(2031, d, m);
          if (iso(2031, m, d) >= list) return null;
          if (what.charAt(0) === 'w' && (d === m || wrong === list || (wrong > list) !== (what === 'w+'))) return null;
          return [2031, m, d];
        };
        var lines = plan.map(make), more = make(r.pick(['w+', 'w-']));
        if (!more || lines.some(function (x) { return !x; })) return null;
        var all = lines.concat([more]).map(function (x) { return iso.apply(null, x); });
        return uniq(all).length === 5 && uniq(lines.map(function (x) { return x[1]; })).length > 2 && { came: came, lines: lines, more: more, ships: r.sample(range(21, 99), 5) };
      });
      var put = function (x) { return north.put.apply(null, x); }, list = iso.apply(null, it.came), turned = function (x) { return iso(x[0], x[2], x[1]); };
      var does = plan.map(function (p) { return p === 'o' ? DOES[2] : p === 'r' ? DOES[0] : DOES[1]; }), found = plan.filter(function (p) { return p === 'w+'; }).length, wrong = plan.filter(function (p) { return p.charAt(0) === 'w'; }).length;
      var box = function (i) {
        var lead = 'Line ' + (i + 1) + ': ';
        return pick('line ' + (i + 1), DOES, does[i], others(DOES, does[i]).map(function (o) {
          return [o, lead + (does[i] === DOES[0] ? 'read it both ways, and compare the two days.' : o === DOES[2] ? 'which number is the month for rule 1? Is there such a month?' : does[i] === DOES[1] ? 'which day is meant, and which day does rule 1 read?' : 'which number is the month for rule 1? What does rule 3 say?')];
        }));
      };
      var why = 'Compare the day that the store has for each line with ' + list + '.';
      return {
        spec: { north: north.say, reads: reads, lines: it.lines.map(put), more: put(it.more), came: list },
        stem: [
          P('Ships go into a dry dock when something below the water must be mended. A firm has one dock in the north and one in the south, and both send their lists to one store. The store writes days as year-month-day.'),
          P('**The dock in the north writes ' + north.say + '.** Somebody has written these rules for the program:'),
          TABLE(['rule', 'what the program does'], [['1', 'It reads a day from the north as ' + reads + '.'], ['2', 'It reads a day from the south as year-month-day.'], ['3', 'If there is no such day, the line stays out.']]),
          TABLE(['line', 'ship', 'came in on'], it.lines.map(function (x, i) { return [String(i + 1), String(it.ships[i]), tick(put(x))]; }), 'Four lines from the north')
        ],
        parts: [
          part('What does this program do with each line?', [[box(0), box(1)], [box(2), box(3)]], { show: [TABLE(['line', 'meant', 'read by rule 1'], it.lines.map(function (x, i) { return [String(i + 1), long(x), does[i] === DOES[2] ? 'There is no month ' + x[2] + ', so it stays out.' : long([x[0], x[2], x[1]])]; }))] }),
          part('One more line from the north goes in: ship ' + it.ships[4] + ', ' + tick(put(it.more)) + '. Which day does the store have for it? Write it as the store does.', [[text('day in the store', [turned(it.more)], [[iso.apply(null, it.more), 'That is the day that is meant. Which day does rule 1 read?'], ['2031-' + it.more[2] + '-' + it.more[1], FIGURES.charAt(0).toUpperCase() + FIGURES.slice(1)], [put(it.more), 'Write the day as the store does.']], turned(it.more))]], { why: 'Meant is ' + long(it.more) + '. Rule 1 takes the ' + (first ? 'first' : 'second') + ' number for the month.' }),
          part('The four lines came on ' + long(it.came) + '. A new rule says: a day later than this one stays out. How many of the wrong days in the four lines does it find?', [[num('wrong days found', found, [[wrong, 'Is each of the wrong days later than the day of the list?']].concat(range(0, 5).map(function (n) { return [n, why]; })))]], {
            why: wrong === found ? 'It finds ' + (found === 1 ? 'the only one.' : 'all ' + found + '.') + ' That is luck: a wrong day can also be an earlier one.' : 'Of ' + wrong + ' wrong ' + (wrong === 1 ? 'day, ' : 'days, ') + found + (found === 1 ? ' is' : ' are') + ' later than the day of the list. ' + (wrong - found === 1 ? 'One stays' : (wrong - found) + ' stay') + ' in the store, and nobody is told.'
          })
        ]
      };
    }
  });

  // ---------- question 3: a fourth list, which needs rules that no other needs ----------
  var UNITS = { cm: ['cm', function (c) { return String(c); }], m: ['m', function (c) { return (c / 100).toFixed(2); }], mm: ['mm', function (c) { return String(c * 10); }], in: ['in', function (c) { return String(c / 2.5); }] };
  var RULES = [['m', 'Multiply the depth by 100.'], ['mm', 'Divide the depth by 10.'], ['in', 'Multiply the depth by 2.5.'], ['mdy', 'Read the first number of the day as the month.'], ['bare', 'Add the year.'], ['name', 'Put a number for the name of the month.']];
  kind('A3.4.2', {
    id: 'fourth', q: 3, land: 2, form: 'Zhng it', tag: 'a fourth list, with its own habits', keeps: 'one form for all', list: range(0, 60),
    make: function (r, item) {
      var turn = item % 3 === 0, fits = Math.floor(item / 3) % 3 === 1, unit = ['in', 'm', 'mm'][Math.floor(item / 9) % 3], rule = RULES[item % 6];
      var it = until(function () {
        var year = r.pick([2031, 2032, 2033]), came = turn ? [year, 1, r.int(7, 12)] : [year, 3, r.int(8, 14)], one = turn ? [year - 1, 12, r.int(14, 29)] : [year, 2, r.int(14, 25)], two = later(one, r.int(2, 9));
        var posts = ['A', 'B', 'C'].map(function () { return { way: r.pick(['DMY', 'mdy', 'ymd', 'bare']), unit: r.pick(['cm', 'm', 'mm', 'in']), day: later(one, -r.int(0, one[2] - 13)), deep: 10 * r.int(4, 16) }; }).concat({ way: 'week', unit: unit, day: one, deep: 10 * r.int(4, 16) });
        var word = has(['bare', 'name'], rule[0]), need = range(0, 4).filter(function (i) { return word ? has(['bare', 'week'], posts[i].way) : posts[i].unit === rule[0] || posts[i].way === rule[0]; });   // 14 Feb and Mon 14 Feb have a name and no year
        if (need.length < 1 || need.length > (word ? 3 : 2) || uniq(posts.map(function (p) { return p.way; })).length < 3 || uniq(posts.map(function (p) { return p.unit; })).length < 3) return null;
        if (uniq(posts.map(function (p) { return p.deep; })).length < 4) return null;
        return { came: came, one: one, two: two, posts: posts, need: need, gap: fits ? 0 : r.pick([-2, -1, 1, 2, 3]), deep: 10 * r.int(4, 16) };
      });
      var depth = function (c, u) { return UNITS[u][1](c) + ' ' + UNITS[u][0]; }, short = function (x, gap) { return WEEK[(WEEK.indexOf(weekday.apply(null, x)) + 7 + (gap || 0)) % 7].slice(0, 3) + ' ' + x[2] + ' ' + MONTHS[x[1] - 1].slice(0, 3); };
      var write = function (p) { return (p.way === 'week' ? short(p.day) : p.way === 'bare' ? p.day[2] + ' ' + MONTHS[p.day[1] - 1].slice(0, 3) : WAYS[p.way].put.apply(null, p.day)) + ' · ' + depth(p.deep, p.unit); };
      var d = it.posts[3], lines = it.posts.map(write), second = short(it.two, it.gap) + ' · ' + depth(it.deep, d.unit), right = weekday.apply(null, it.two), said = WEEK[(WEEK.indexOf(right) + 7 + it.gap) % 7], need = it.need.map(function (i) { return 'ABCD'.charAt(i); });
      var shown = Number(UNITS[d.unit][1](d.deep)), STAYS = ['goes in', 'stays out, and the post is asked'], is = fits ? STAYS[0] : STAYS[1], word = long(it.two).replace(/ \d+$/, '');
      var wrong = [];
      range(0, 4).forEach(function (i) {
        var L = 'ABCD'.charAt(i), say = 'Post ' + L + ': ' + (has(['m', 'mm', 'in'], rule[0]) ? 'in which unit does it write the depth?' : 'how does it write a day?');
        wrong.push([(has(need, L) ? others(need, L) : need.concat(L)).slice().sort(), say]);
      });
      ['A', 'B', 'C', 'D'].forEach(function (L) { wrong.push([[L], 'Go through the four posts one by one: does it need this rule?']); });
      return {
        spec: { came: iso.apply(null, it.came), lines: lines, second: second, rule: rule[1] },
        stem: [
          P('Four posts on a mountain pass measure the snow every morning, and their lists go into one store. The store writes a day as year-month-day and the depth in centimetres. One inch (in) is 2.5 cm.'),
          TABLE(['post', 'one of its lines'], lines.map(function (l, i) { return ['ABCD'.charAt(i), tick(l)]; }), 'One line of each post'),
          P('The list of post D came on ' + long(it.came) + ', and it has the days of the winter before. Its line above is right.')
        ],
        parts: [
          part('Bring the line of post D into the form of the store.', [same([
            text('day', [iso.apply(null, d.day)], [[iso(it.came[0] - (turn ? 0 : 1), d.day[1], d.day[2]), turn ? 'Day: is that day before the day on which the list came?' : 'Day: is that the last such day before the list came?'], [iso(d.day[0], d.day[2], d.day[1]), 'Day: in the store, which number stands in the middle?'], [d.day[0] + '-' + d.day[1] + '-' + d.day[2], 'Day: ' + FIGURES], [iso(d.day[0] % 100, d.day[1], d.day[2]), 'Day: ' + FIGURES]], iso.apply(null, d.day)),
            num('depth in cm', d.deep, [[shown, 'Depth: which unit does post D use?'], [Math.round(d.deep * 100) / 10, 'Depth: how many of the small ones make a large one?'], [d.deep / 10, 'Depth: how many of the small ones make a large one?'], d.unit === 'in' && [shown / 2.5, 'Depth: is a centimetre longer or shorter than an inch?'], d.unit === 'in' && [Math.round(shown * 2.54 * 10) / 10, 'Depth: take 2.5 cm for an inch.'], d.unit === 'mm' && [shown * 10, 'Depth: is a centimetre longer or shorter than a millimetre?']])
          ])], { why: (d.day[0] < it.came[0] ? 'The list came in January, so its December is that of the year before. ' : 'The year is that of the list. ') + { in: shown + ' × 2.5 = ' + d.deep + '.', m: shown.toFixed(2) + ' × 100 = ' + d.deep + '.', mm: shown + ' ÷ 10 = ' + d.deep + '.' }[d.unit] }),
          part('The program has this rule: “' + rule[1] + '” Which posts need it? Write their letters.', [[setOf('posts', need, wrong)]], { why: (need.length === 1 ? 'Only post ' + need[0] + ' needs it.' : 'Posts ' + and(need) + ' need it.') }),
          part('The next line of post D says ' + tick(second) + '. What becomes of it?', [[
            pick(word + ' is a', WEEK.slice(1).concat(WEEK[0]), right, others(WEEK, right).map(function (w) { return [w, 'Day of the week: count on from the line that is right.']; })),
            pick('the line', STAYS, is, [[STAYS[fits ? 1 : 0], 'The line: compare your day of the week with the word in the line.']])
          ]], { why: short(d.day).split(' ')[0] === short(it.two).split(' ')[0] && !it.gap ? '' : 'From ' + long(d.day).replace(/ \d+$/, '') + ', a ' + weekday.apply(null, d.day) + ', it is ' + gapOf(d.day, it.two) + ' days to ' + word + ', a ' + right + '. ' + (fits ? 'The word and the number agree.' : 'The line says ' + said + '. Nobody knows which of the two is wrong.') })
        ]
      };
    }
  });
  // ---------- question 4: somebody who moves, and the rows that stay ----------
  var PARTS = ['North', 'East', 'South', 'West', 'Centre'];
  kind('A3.4.2', {
    id: 'moves', q: 4, land: 2, form: 'Why like that?', tag: 'somebody who moves', keeps: 'a few weeks of rows', list: range(0, 60),
    make: function (r, item) {
      var more = item % 2 === 0, two = item % 3 === 0, again = Math.floor(item / 6) % 3;   // more: the daily database counts more than the store. two: a second person has moved. again: 0 the last move changes nothing there
      var it = until(function () {
        var who = r.sample(range(11, 40), 4).sort(), home = who.map(function () { return r.pick(PARTS.slice(0, 4)); }), day = 2, moved = r.sample([0, 1, 2, 3], two ? 2 : 1), at = moved.map(function () { return r.int(3, 7); }), to = moved.map(function (w) { return r.pick(others(PARTS.slice(0, 4), home[w])); });
        var rows = range(0, 9).map(function (i) {
          var w = r.int(0, 3), k = moved.indexOf(w), x = later([2031, 5, 1], day);
          day += r.int(1, 4);
          return [iso.apply(null, x), who[w], r.int(2, 6), k >= 0 && i >= at[k] ? to[k] : home[w]];
        });
        var now = who.map(function (w, i) { var k = moved.indexOf(i); return [w, k >= 0 ? to[k] : home[i]]; }), ask = r.pick(PARTS.slice(0, 4));
        var count = function (now) { return total(rows.filter(function (x) { return now.some(function (n) { return n[0] === x[1] && n[1] === ask; }); }).map(function (x) { return x[2]; })); };
        var store = total(rows.filter(function (x) { return x[3] === ask; }).map(function (x) { return x[2]; })), daily = count(now);
        if (moved.some(function (w, k) { var mine = rows.filter(function (x) { return x[1] === who[w]; }); return uniq(mine.map(function (x) { return x[3]; })).length < 2; })) return null;
        if (who.some(function (w) { return !rows.some(function (x) { return x[1] === w; }); }) || store === 0 || daily === 0 || daily === store || (daily > store) !== more) return null;
        var i = r.int(0, 3), goal = r.pick(others(PARTS, now[i][1])), after = count(now.map(function (n, k) { return k === i ? [n[0], goal] : n; }));
        if ((after === daily) !== (again === 0) || after === store) return null;
        return { rows: rows, now: now, ask: ask, store: store, daily: daily, then: [who[i], goal], after: after, last: later([2031, 5, 1], day + 1) };
      });
      var D = 'In the daily database: ', S = 'In the store: ', own = 'which midwives belong to ' + it.ask + ' today? Take all their rows.', stands = 'which rows say ' + it.ask + ' themselves?';
      var counts = range(0, 9).map(function (i) { return it.rows[i][3] === it.ask ? 1 : 0; });
      function daily(label, right, lead) { return num(label, right, [[it.store, lead + own], [it.daily, lead + 'who belongs to ' + it.ask + ' after this move?'], [it.after, lead + own], [total(it.rows.map(function (x) { return x[2]; })), lead + 'those are all the babies.']]); }
      function store(label, lead) { return num(label, it.store, [[it.daily, lead + stands], [it.after, lead + stands], [total(counts), lead + 'add the babies, not the rows.'], [total(it.rows.map(function (x) { return x[2]; })), lead + 'those are all the babies.']]); }
      return {
        spec: { rows: it.rows, now: it.now, ask: it.ask, then: it.then },
        stem: [
          P('Midwives visit newborn babies at home. Each midwife belongs to one district at a time. The daily database has one row for each midwife, with the district of today. In the store, each row of visits has the district of that day.'),
          DB([{ p: 'table', name: 'Visit', sub: 'in the store', cols: ['day', 'midwife', 'babies', 'district'], rows: it.rows }]),
          DB([{ p: 'table', name: 'Midwife', sub: 'in the daily database', cols: ['_midwife', 'district'], rows: it.now }])
        ],
        parts: [
          part('How many babies were visited in the district ' + it.ask + '? The daily database has the same visits, and it finds the district of each midwife in its table Midwife.', [[daily('the daily database says', it.daily, D)], [store('the store says', S)]], {
            why: 'Today ' + and(it.now.filter(function (n) { return n[1] === it.ask; }).map(function (n) { return 'midwife ' + n[0]; })) + (it.now.filter(function (n) { return n[1] === it.ask; }).length === 1 ? ' belongs to ' : ' belong to ') + it.ask + ', so the daily database adds all those visits: ' + it.daily + '. In the store ' + total(counts) + (total(counts) === 1 ? ' row says ' : ' rows say ') + it.ask + ': ' + it.store + '.'
          }),
          part('On ' + long(it.last) + ' midwife ' + it.then[0] + ' moves to the district ' + it.then[1] + '. There are no new visits yet. What does each of them say now about ' + it.ask + '?', [[daily('the daily database', it.after, D), store('the store', S)]], { why: 'In the store no old row changes, so it still says ' + it.store + '. The daily database says ' + it.after + (it.after === it.daily ? ' as before, because this move has nothing to do with ' + it.ask + '.' : ', though nobody has visited a baby since.') })
        ]
      };
    }
  });

  // ---------- question 5: two places to ask, and the nights between them ----------
  var DAILY = 'the daily database', HOUSE = 'the warehouse';
  var FIRMS = [
    { say: 'A firm lends out tools in 30 towns. Each shop has a daily database. One warehouse gets the rows of all the shops, and it has those of nine years.', at: 'a shop',
      now: ['Is a drill free in the shop on the hill at the moment?', 'Who has ladder 0415 now?', 'When must the customer at the counter bring the saw back?', 'Which tools come back to this shop today?', 'Has the customer at the counter paid for last week?', 'On which shelf does sander 0288 lie?'],
      years: ['In which month are most ladders lent out, over all the years?', 'Do drills break sooner in large towns than in small ones?', 'Which tool has been lent out less every year?', 'After how many loans does a saw need a new blade, in all the shops?', 'Which of the 30 shops lends out most in December, year after year?', 'How many customers come back within a year, in each town?'] },
    { say: 'A firm lends out skips, large boxes for rubbish, in 12 cities. Each city has a daily database. One warehouse gets the rows of all the cities, and it has those of seven years.', at: 'a city',
      now: ['Where does skip 88 stand at the moment?', 'Which skips must be emptied today?', 'Is a small skip free for tomorrow?', 'Has the customer on the telephone paid yet?', 'Which lorry goes to the school this afternoon?', 'When does the customer on the telephone want the skip?'],
      years: ['In which week of the year are most skips ordered, over all the years?', 'In which of the 12 cities do people keep a skip longest?', 'Has the average skip got heavier since the first year?', 'Which size is ordered less every year?', 'Where do full skips wait longest, in which city and in which month?', 'How many skips were too full, year by year, in all the cities?'] },
    { say: 'A firm cuts trees in 16 cities. Each city has a daily database. One warehouse gets the rows of all the cities, and it has those of twelve years.', at: 'a city',
      now: ['Which team cuts the tree at the station today?', 'At what time does the team come to the customer on the telephone?', 'Which trees are still on the list for this afternoon?', 'Which team is nearest to the tree that has just fallen?', 'Has the customer on the telephone signed?', 'Who has the long saw at the moment?'],
      years: ['In which month do most branches break, over all the years?', 'How many years pass before a tree must be cut again, in all the cities?', 'Which kind of tree falls most often in a storm, in all 16 cities?', 'Does the work on one tree take longer than twelve years ago?', 'In which city are more trees felled every year?', 'Do trees near a road live shorter lives than others, in all the cities?'] }
  ];
  var LOADS = [['every day', range(0, 7)], ['every Sunday', [0]], ['every Monday and every Thursday', [1, 4]], ['every Wednesday', [3]], ['every Tuesday and every Saturday', [2, 6]]];
  kind('A3.4.2', {
    id: 'ask', q: 5, land: 3, form: 'Compare', tag: 'two databases, and who answers', keeps: 'one firm in many towns', list: range(0, 60),
    make: function (r, item) {
      var firm = FIRMS[item % 3], load = LOADS[Math.floor(item / 3) % 5], few = [2, 2, 1, 3][Math.floor(item / 15)], today = (item * 3 + Math.floor(item / 7)) % 7;
      var it = until(function () {
        var asks = r.shuffle(r.sample(firm.now, few).map(function (x) { return [x, DAILY]; }).concat(r.sample(firm.years, 4 - few).map(function (x) { return [x, HOUSE]; })));
        var rows = range(0, 7).map(function (i) { return [(today + 1 + i) % 7, r.int(4, 29)]; });      // the last seven days, and today is the seventh
        if (uniq(rows.map(function (x) { return x[1]; })).length < 7 || (few === 2 && asks[0][1] !== asks[1][1] && asks[1][1] !== asks[2][1] && asks[2][1] !== asks[3][1])) return null;   // no question and answer by turns
        return { asks: asks, rows: rows };
      });
      var last = 6; while (!has(load[1], it.rows[last][0])) last -= 1;                                 // the last load was early on this day
      var inside = total(it.rows.slice(0, last).map(function (x) { return x[1]; })), all = total(it.rows.map(function (x) { return x[1]; }));
      var next = 1; while (!has(load[1], (today + next) % 7)) next += 1;
      var wrong = range(0, 7).map(function (i) { return total(it.rows.slice(0, i).map(function (x) { return x[1]; })); });
      var ask = function (i) { var q = it.asks[i]; return pick('question ' + (i + 1), [DAILY, HOUSE], q[1], [[q[1] === DAILY ? HOUSE : DAILY, 'Question ' + (i + 1) + ': does the answer stand in a few rows of today, or in very many rows?']]); };
      return {
        spec: { asks: it.asks.map(function (x) { return x[0]; }), load: load[0], today: WEEK[today], rows: it.rows.map(function (x) { return [WEEK[x[0]], x[1]]; }) },
        stem: [P(firm.say), TABLE(['', 'question'], it.asks.map(function (x, i) { return [String(i + 1), x[0]]; }), 'Four questions'), TABLE(['day', 'new rows'], it.rows.map(function (x, i) { return [WEEK[x[0]] + (i === 6 ? ' (today)' : ''), String(x[1])]; }), 'The rows that ' + firm.at + ' has written in seven days')],
        parts: [
          part('Which one do you ask? One mark for questions 1 and 2, and one for 3 and 4.', [[ask(0), ask(1)], [ask(2), ask(3)]], { why: 'The daily database knows what is true now in ' + firm.at + '. The warehouse has the rows of all of them and of all the years.' }),
          part('The new rows go into the warehouse **' + load[0] + '** at two in the morning. Nobody writes rows at night. Now it is ' + WEEK[today] + ', 15:00. How many of the rows of these seven days does the warehouse have?', [[num('rows in the warehouse', inside, [[all, 'When were rows loaded for the last time?'], [all - it.rows[6][1], 'When were rows loaded for the last time?'], [inside + it.rows[last][1], 'At two in the morning, had anybody written the rows of ' + WEEK[it.rows[last][0]] + '?']].concat(wrong.map(function (w) { return [w, 'When were rows loaded for the last time? Add the days before that.']; })))]], {
            show: [TABLE(['day', 'rows', 'in the warehouse'], it.rows.map(function (x, i) { return [WEEK[x[0]], String(x[1]), i < last ? 'yes' : 'not yet']; }))]
          }),
          part('One more row is written now. On which day does it go into the warehouse?', [[pick('on', WEEK.slice(1).concat(WEEK[0]), WEEK[(today + next) % 7], others(WEEK, WEEK[(today + next) % 7]).map(function (w) { return [w, w === WEEK[today] ? 'At two this morning, was the row there?' : 'Go on from today, day by day. Which is the first day with a load?']; }))]])
        ]
      };
    }
  });

  // ---------- question 7: from the report back to a ruler ----------
  var RULERS = { mm: ['millimetres', 10], in: ['inches', 1 / 2.5], m: ['metres', 1 / 100] }, NAMES = ['millimetres', 'inches', 'metres'];
  var CHECKS = ['Show every eel of more than 150 cm.', 'Show every eel of less than 30 cm.', 'Count the rows of each trap.', 'Show every row without a length.'];
  kind('A3.4.2', {
    id: 'ruler', q: 7, land: 3, form: 'Gostan', tag: 'backwards', keeps: 'an average, year by year', list: range(0, 60),
    make: function (r, item) {
      var unit = ['mm', 'in', 'mm', 'in', 'm'][item % 5], trap = Math.floor(item / 5) % 3, size = 2 + Math.floor(item / 15) % 2;
      var it = until(function () {
        var real = range(0, 3).map(function () { return range(0, size).map(function () { return r.int(38, 72); }); });
        if (unit === 'in') real[trap] = real[trap].map(function () { return 2.5 * r.int(16, 28); });   // a whole number of inches
        var sent = real.map(function (row, i) { return row.map(function (c) { return i !== trap ? c : unit === 'mm' ? c * 10 : unit === 'in' ? c / 2.5 : c / 100; }); });
        var flat = [].concat.apply([], real), mean = total(flat) / flat.length, shown = total([].concat.apply([], sent)) / flat.length;
        if (uniq(flat).length < flat.length - 1 || Math.abs(mean - Math.round(mean)) > 0.34 || Math.abs(shown - Math.round(shown)) > 0.34) return null;
        var before = [Math.round(mean) + r.pick([-4, -3, 3, 4]), Math.round(mean) + r.pick([-5, -4, -3, 3, 4, 5])];
        return before[0] !== before[1] && { real: real, sent: sent, mean: Math.round(mean), shown: Math.round(shown), before: before };
      });
      var letter = 'ABC'.charAt(trap), word = RULERS[unit][0], right = unit === 'mm' ? CHECKS[0] : CHECKS[1], cut = it.sent.map(function (row) { return row.map(function (x) { return unit === 'm' && x < 1 ? x.toFixed(2) : String(x); }); });
      return {
        spec: { report: [[2029, it.before[0]], [2030, it.before[1]], [2031, it.shown]], traps: cut, checks: CHECKS },
        stem: [
          P('Eels are measured at three traps in a river, and the store has their lengths in centimetres. Early in 2031 one trap got a new ruler. Its numbers went into the store as they were, and no program showed an error.'),
          TABLE(['year', 'average length in cm'], [['2029', String(it.before[0])], ['2030', String(it.before[1])], ['2031', String(it.shown)]], 'The report'),
          TABLE(['trap', 'the lengths of 2031 in the store'], cut.map(function (row, i) { return ['ABC'.charAt(i), row.join(', ')]; }), 'The rows behind the last average'),
          P('Ten millimetres are one centimetre, one inch is 2.5 cm, and one metre is 100 cm.')
        ],
        parts: [
          part('Which trap got the new ruler, and what does the ruler show?', [[
            pick('the trap', ['A', 'B', 'C'], letter, others(['A', 'B', 'C'], letter).map(function (x) { return [x, 'The trap: which row of numbers does not fit the other two?']; })),
            pick('the ruler shows', NAMES, word, others(NAMES, word).map(function (x) { return [x, 'The ruler: turn one number of that trap into centimetres. Is it as long as the other eels?']; }))
          ]], { why: 'In centimetres, the eels of trap ' + letter + ' are ' + and(it.real[trap].map(String)) + ', like the others.' }),
          part('How long was the average eel of 2031 really, to the nearest centimetre?', [[num('about, in cm', it.mean, [[it.shown, 'That is what the report says.'], [it.before[0], 'That is the average of 2029.'], [it.before[1], 'That is the average of 2030.']], { lo: it.mean - 1, hi: it.mean + 1, about: true, d: 'about ' + it.mean })]], { why: 'All the lengths in centimetres make ' + total([].concat.apply([], it.real)) + ', and there are ' + 3 * size + ' eels.' }),
          part('A check runs in the night, before the rows go in. Which of these would have shown the eels of the new ruler, and no others?', [[pick('the check', CHECKS, right, others(CHECKS, right).map(function (x) { return [x, x === CHECKS[0] || x === CHECKS[1] ? 'Look at the numbers as the trap sends them. Are they too large or too small?' : 'Was a row missing, or was a length?']; }))]], { why: 'The numbers of trap ' + letter + ' run from ' + ends(cut[trap]).join(' to ') + '. All the others lie between ' + ends([].concat.apply([], cut.filter(function (x, i) { return i !== trap; }))).join(' and ') + '.' })
        ]
      };
    }
  });
  function ends(a) { var s = a.slice().sort(function (x, y) { return x - y; }); return [s[0], s[s.length - 1]]; }
  function gapOf(a, b) { return Math.round((Date.UTC(b[0], b[1] - 1, b[2]) - Date.UTC(a[0], a[1] - 1, a[2])) / 86400000); }
});
