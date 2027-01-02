/* The fresh questions of unit A3.4.3, OLAP and data mining. Only the page of this unit loads this script: see "Fresh questions" in site/README.md.
   This unit prints no program. tools/fresh/a3_0403.py answers each question again in its own way: a cube as a table of SQLite, a rule as sets
   of pools, a hidden number by trying every number that it could be. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, seq = K.seq, P = K.P, TABLE = K.TABLE, range = K.range, total = K.sum;
  K.listings('A3.4.3', {}, {});

  function until(f) { var tries = 0, x; do { x = f(); tries += 1; if (tries > 60000) throw new Error('no question after 60,000 tries'); } while (!x); return x; }
  function has(a, x) { return a.indexOf(x) >= 0; }
  function uniq(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }); }
  function others(all, right) { return all.filter(function (x) { return x !== right; }); }
  function and(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function capital(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
  function tick(s) { return '`' + s + '`'; }
  function setOf(label, right, wrong) { var f = seq(label, right, wrong); f.set = true; return f; }   // a row whose order does not count
  function most(list, f) { var top = Math.max.apply(null, list.map(f)), at = list.filter(function (x) { return f(x) === top; }); return at.length === 1 ? at[0] : null; }
  function whole(v, hint) { return Math.round(v) === v ? [v, hint] : null; }   // a trap that somebody can type
  // a share in percent. When it is no whole number, the rounded one is right, and so is the one that is cut off behind the point
  function share(top, of) { return Math.round(100 * top / of); }
  function percent(label, top, of, wrong) {
    var low = Math.floor(100 * top / of), rest = 100 * top - low * of, a = 2 * rest >= of ? low + 1 : low;
    return num(label, a, wrong, rest ? { lo: low, hi: a > low ? a : low + 0.5, d: String(a), about: true } : null);
  }

  // ---------- question 1: one side of a small cube is added up ----------
  var CITIES = ['Oslo', 'Cork', 'Bonn', 'Riga', 'Bari', 'Kobe', 'Perth', 'Turin', 'Ghent', 'Lyon'], SORTS = ['folding', 'long', 'golf'], TWO = [['March', 'April'], ['April', 'May'], ['September', 'October'], ['October', 'November'], ['November', 'December']];
  kind('A3.4.3', {
    id: 'roll', q: 1, land: 1, form: 'Trace', tag: 'the side that you add up', keeps: 'a cube of 18 numbers', list: range(0, 60),
    make: function (r, item) {
      var away = ['city', 'month', 'kind'][item % 3], level = Math.floor(item / 3) % 2 === 1, shape = Math.floor(item / 6) % 3;
      var cities = r.sample(CITIES, 3), months = r.pick(TWO), sides = { kind: SORTS, city: cities, month: months };
      var cell, sum = function (w) { return total(months.map(function (m, i) { return total(SORTS.map(function (k, j) { return total(cities.map(function (c, l) { return has(w.month, m) && has(w.kind, k) && has(w.city, c) ? cell[i][j][l] : 0; })); })); })); };
      function only(w) { return sum({ kind: w.kind || SORTS, city: w.city || cities, month: w.month || months }); }
      var city = r.pick(cities), lead, best;
      until(function () {
        cell = months.map(function () { return SORTS.map(function () { return cities.map(function () { return r.int(1, 9); }); }); });
        var all = SORTS.map(function (k) { return only({ kind: [k] }); });
        if (!level) return uniq(all).length === 3;
        lead = most(SORTS, function (k) { return only({ kind: [k] }); });
        best = most(SORTS, function (k) { return only({ kind: [k], city: [city] }); });
        return lead && best && (lead === best) === (shape === 0) && Math.max.apply(null, all) - Math.min.apply(null, all) <= 3;
      });
      // the sums that stay: one row for each value of the first side, one box for each value of the second
      var rows = away === 'kind' ? 'city' : 'kind', cols = away === 'month' ? 'city' : 'month', NAME = { kind: 'kind', city: 'city', month: 'month' };
      var LEFT = away === 'month' ? 'have both months come in?' : 'has every ' + NAME[away] + ' come in?';
      var box = function (a, b) {
        var w = {}, say = capital(a + ', ' + b) + ': ', wrong = [];
        w[rows] = [a]; w[cols] = [b];
        var left = function (key, v) { var x = { kind: w.kind, city: w.city, month: w.month }; x[key] = v; return only(x); };
        sides[away].forEach(function (x) { wrong.push([away === 'month' ? left(away, [x]) : left(away, others(sides[away], x)), say + LEFT]); });
        sides[away].forEach(function (x) {
          [rows, cols].forEach(function (key) { var y = left(away, [x]), z = { kind: w.kind, city: w.city, month: w.month }; z[away] = [x]; z[key] = null; wrong.push([only(z), say + 'that adds up another side. Which side is to go away?']); wrong.push([y, say + 'that is one number of the cube. Which ones belong together?']); });
        });
        [rows, cols].forEach(function (key) { wrong.push([left(key, null), say + 'that is more than this box asks for. Which two names does it carry?']); });
        return num(a + ', ' + b, only(w), wrong);
      };
      var SAY = { city: 'Add up the three cities, and keep the kinds and the months. One mark for each kind.', month: 'Add up the two months, and keep the kinds and the cities. One mark for each kind.', kind: 'Add up the three kinds, and keep the cities and the months. One mark for each city.' };
      var second;
      if (level) {
        var inCity = SORTS.map(function (k) { return only({ kind: [k], city: [city] }); });
        second = part('In all, ' + and(SORTS.map(function (k) { return only({ kind: [k] }) + ' boxes of ' + k; })) + ' umbrellas were sold, so the three kinds are nearly level. Which kind was sold most in ' + city + '?', [[pick('sold most in ' + city, SORTS, best, others(SORTS, best).map(function (k) { return [k, k === lead ? 'That kind leads in all cities together. If the sums are level, are the parts level too?' : 'Add up both months for ' + city + ' alone.']; }))]], {
          why: 'In ' + city + ' it was ' + and(SORTS.map(function (k, i) { return k + ' ' + inCity[i]; })) + (lead === best ? '. This time the same kind leads in all cities together.' : '. The sum of all cities hides this.')
        });
      } else {
        var w = [{ kind: r.sample(SORTS, 2), city: r.sample(cities, 2), month: [r.pick(months)] }, { kind: r.sample(SORTS, 2), city: [r.pick(cities)], month: months }, { kind: [r.pick(SORTS)], city: r.sample(cities, 2), month: months }][shape];
        w.kind = SORTS.filter(function (k) { return has(w.kind, k); }); w.city = cities.filter(function (c) { return has(w.city, c); });
        var change = function (key, v, hint) { var x = { kind: w.kind, city: w.city, month: w.month }; x[key] = v; return [only(x), hint]; };
        var addends = [];
        months.forEach(function (m, i) { SORTS.forEach(function (k, j) { cities.forEach(function (c, l) { if (has(w.month, m) && has(w.kind, k) && has(w.city, c)) addends.push(cell[i][j][l]); }); }); });
        second = part('Only ' + and(w.kind) + ' umbrellas, only ' + and(w.city) + ', ' + (w.month.length === 1 ? 'only ' + w.month[0] : 'both months') + ': how many boxes is that?', [[num('boxes', total(addends), [
          w.month.length === 1 ? change('month', others(months, w.month[0]), 'Which month is asked for?') : change('month', [months[0]], 'Have both months come in?'), w.month.length === 1 ? change('month', months, 'Which month is asked for?') : change('month', [months[1]], 'Have both months come in?'),
          change('city', cities, 'Which cities are asked for?'), change('kind', SORTS, 'Which kinds are asked for?')
        ].concat(w.city.length === 2 ? w.city.map(function (c) { return change('city', [c], 'Have both cities come in?'); }) : [], w.kind.length === 2 ? w.kind.map(function (k) { return change('kind', [k], 'Have both kinds come in?'); }) : [], [[only({}), 'That is the whole cube. Which part of it is asked for?']]))]], { why: addends.join(' + ') + '. Such a cut-out is called a dice.' });
      }
      return {
        spec: { cities: cities, months: months, cell: cell, away: away, ask: level ? { best: city } : { cut: [w.kind, w.city, w.month] } },
        stem: [P('A maker of umbrellas sells three kinds in three cities. The tables show how many boxes were sold in two months.')].concat(months.map(function (m, i) { return TABLE([m].concat(cities), SORTS.map(function (k, j) { return [k].concat(cell[i][j].map(String)); })); })),
        parts: [
          part(SAY[away], sides[rows].map(function (a) { return sides[cols].map(function (b) { return box(a, b); }); }), {
            show: [TABLE(['added up'].concat(sides[cols]), sides[rows].map(function (a) { return [a].concat(sides[cols].map(function (b) { var x = {}; x[rows] = [a]; x[cols] = [b]; return String(only(x)); })); }))],
            why: 'The ' + { city: 'cities', month: 'months', kind: 'kinds' }[away] + ' are gone, and the two other sides are still there. This move is a roll-up.'
          }),
          second
        ]
      };
    }
  });

  // ---------- question 2: wishes, and the move or the line of SQL that grants each of them ----------
  // a side of the cube: its column, its values, and how a wish names one value or two
  function named(before, after, two) { return { one: function (v) { return before + v + after; }, two: function (a) { return two[0] + and(a) + two[1]; } }; }
  function side(col, vals, say) { return { col: col, vals: vals, one: say.one, two: say.two }; }
  function time(vals) { return side('month', vals, named('', '', ['', ''])); }
  function sort(col, vals, what) { return side(col, vals, named('', ' ' + what, ['', ' ' + what])); }
  function place(col, vals) { return side(col, vals, named('the ', ' ' + col, ['the ', ' ' + col + 's'])); }
  var CUBES = [
    { say: 'A mountain sells ski passes at three desks. It counts them by kind, by month and by desk.', table: 'Passes', sum: 'sold', whole: 'the whole winter', each: 'at each desk', sides: [sort('kind', ['morning', 'day', 'week'], 'passes'), time(['December', 'January', 'February', 'March']), place('desk', ['valley', 'middle', 'summit'])] },
    { say: 'A factory makes zips on four machines. It counts them by kind, by month and by machine.', table: 'Zips', sum: 'made', whole: 'the whole quarter', each: 'on each machine', sides: [sort('kind', ['metal', 'plastic', 'hidden'], 'zips'), time(['April', 'May', 'June']), side('machine', ['A', 'B', 'C', 'D'], named('machine ', '', ['machines ', '']))] },
    { say: 'A firm sells sun cream in three shops. It counts the tubes by size, by month and by shop.', table: 'Tubes', sum: 'sold', whole: 'the whole summer', each: 'in each shop', sides: [sort('size', ['small', 'medium', 'large'], 'tubes'), time(['June', 'July', 'August', 'September']), place('shop', ['beach', 'airport', 'station'])] },
    { say: 'Salmon swim up four rivers from the sea, and a camera in each river counts them: by size, by month and by river.', table: 'Salmon', sum: 'seen', whole: 'the whole autumn', each: 'in each river', sides: [sort('size', ['small', 'medium', 'large'], 'salmon'), time(['September', 'October', 'November']), place('river', ['north', 'east', 'south', 'west'])] },
    { say: 'An airline counts the meals that it serves: by kind, by month and by route.', table: 'Meals', sum: 'served', whole: 'the whole quarter', each: 'on each route', sides: [sort('kind', ['hot', 'cold', 'vegan'], 'meals'), time(['January', 'February', 'March']), place('route', ['coast', 'island', 'desert'])] },
    { say: 'A bus full of books goes to four villages. It counts the books that it lends: by kind, by month and by village.', table: 'Loans', sum: 'lent', whole: 'the whole summer', each: 'in each village', sides: [sort('kind', ['travel', 'cookery', 'history'], 'books'), time(['May', 'June', 'July', 'August', 'September']), place('village', ['hill', 'lake', 'forest', 'bridge'])] }
  ];
  var MOVES = ['roll-up', 'drill-down', 'slice', 'dice', 'pivot'];
  // four wishes out of five moves. In every second question one move is asked for twice, so that nobody can count them off
  var FOUR = [[0, 1, 2, 3], [2, 2, 1, 4], [0, 1, 2, 4], [3, 3, 0, 2], [0, 2, 3, 4], [0, 0, 1, 3], [1, 2, 3, 4], [1, 1, 2, 4], [0, 1, 3, 4], [2, 2, 3, 0]];
  var BECAUSE = { slice: 'One value of one side stays.', dice: 'A part of every side stays.', pivot: 'The numbers stay, and their places change.', 'roll-up': 'The months are added up.', 'drill-down': 'It goes from a sum back to its parts.' };
  kind('A3.4.3', {
    id: 'wish', q: 2, land: 1, form: 'Translate', tag: 'from a wish to a move, and to SQL', keeps: 'one cube, and its table', list: range(0, 60),
    make: function (r, item) {
      var c = CUBES[item % 6], A = c.sides[0], B = c.sides[1], C = c.sides[2], moves = r.shuffle(FOUR[Math.floor(item / 6)]).map(function (i) { return MOVES[i]; }), used = [];
      function inOrder(s, n) { var got = r.sample(s.vals, n); return s.vals.filter(function (v) { return has(got, v); }); }
      var make = {
        slice: function () { var s = r.pick(c.sides), what = s.one(r.pick(s.vals)); return r.pick(['Only ' + what + ', please.', 'I need nothing but ' + what + '.', 'Show me ' + what + ' and nothing else.']); },
        dice: function () { return 'Only ' + A.two(inOrder(A, 2)) + ', only ' + B.two(inOrder(B, 2)) + ', only ' + C.two(inOrder(C, 2)) + '.'; },
        pivot: function () { return r.pick(['The months are the columns. I want them as rows.', 'The same numbers, please, but with the months down the side.', 'Can the months go down the side, and the ' + A.col + 's across the top?']); },
        'roll-up': function () { return r.pick(['Single months are too much for me. One number for ' + c.whole + ', please.', 'I do not look at months, only at ' + c.whole + '.', 'No single months, please. I need ' + c.whole + ' in one number.']); },
        'drill-down': function () { return 10 * r.int(12, 98) + ' ' + A.one(r.pick(A.vals)) + ' in ' + r.pick(B.vals) + ': how many of them ' + c.each + '?'; }
      };
      var wishes = moves.map(function (m) { return until(function () { var w = make[m](); if (has(used, w)) return null; used.push(w); return w; }); });
      var CUT = 'from how many sides does this person take something away?', MORE = 'does this person want more detail than the table has, or less?', ASK = { slice: CUT, dice: CUT, pivot: 'does this person want other numbers, or another place for them?', 'roll-up': MORE, 'drill-down': MORE };
      var one = function (i) { return pick('wish ' + (i + 1), MOVES, moves[i], others(MOVES, moves[i]).map(function (o) { return [o, 'Wish ' + (i + 1) + ': ' + ASK[moves[i]]]; })); };

      // the same cube as a table: one sum for each value of a side, or for each pair of values of two sides
      var keep = [[0, 2], [1, 2], [0], [0, 1], [2], [1]][(item + Math.floor(item / 6)) % 6], gone = [0, 1, 2].filter(function (i) { return !has(keep, i); }), cols = c.sides.map(function (s) { return s.col; }), sizes = c.sides.map(function (s) { return s.vals.length; });
      var names = keep.map(function (i) { return cols[i]; }), pair = names.length === 2, rows = keep.reduce(function (n, i) { return n * sizes[i]; }, 1), again = 'Count the values of each side again.';
      var set = setOf('after GROUP BY', names, [
        [cols, 'Which side is added up? Its name does not stand there.'], [gone.map(function (i) { return cols[i]; }), 'One sum for each what? Name that, and not what is added up.'], [names.concat(c.sum), tick(c.sum) + ' is what the query adds up. What makes the groups?']
      ].concat(pair ? names.map(function (n) { return [[n], 'One sum for each what? Name all of it.']; }) : others(cols, names[0]).map(function (n) { return [[names[0], n], 'How many sides does this person name?']; })));
      var count = num('rows', rows, [[sizes[0] * sizes[1] * sizes[2], 'That is every row of the table. How many sums are left?'], pair && [sizes[keep[0]] + sizes[keep[1]], 'Each ' + names[0] + ' meets each ' + names[1] + '. How many pairs is that?']]
        .concat(pair ? keep.map(function (i) { return [sizes[i], 'Is there only one sum for each ' + cols[i] + '?']; }) : gone.map(function (i) { return [sizes[i], 'The values of which side make the groups?']; }), [[rows - 1, again], [rows + 1, again]]));

      // one line more: a choice among the rows, or a choice among the sums
      var sums = Math.floor(item / 2) % 2 === 1, s = r.pick(c.sides), v = r.pick(s.vals), over = 100 * r.int(3, 9), PLACE = ['right under SELECT', 'right under FROM', 'right under GROUP BY'], word = s.col + " = '" + v + "'", big = c.sum + ') > ' + over, line, where, third;
      if (sums) {
        line = pick('the line', r.shuffle(['HAVING SUM(' + big, 'WHERE SUM(' + big, 'WHERE ' + c.sum + ' > ' + over, 'GROUP BY SUM(' + big]), 'HAVING SUM(' + big, [
          ['WHERE SUM(' + big, 'The line: WHERE looks at single rows. Is there a sum at that point?'], ['WHERE ' + c.sum + ' > ' + over, 'The line: is a single row meant, or the sum of a whole ' + s.col + '?'], ['GROUP BY SUM(' + big, 'The line: GROUP BY makes the groups. Which word turns some of them away?']]);
        where = pick('its place', PLACE, PLACE[2], [[PLACE[0], 'The place: are there any groups by then?'], [PLACE[1], 'The place: are there any groups by then?']]);
        third = part('Another query has one sum for each ' + s.col + '. Somebody wants to see only those with more than ' + over + ' in all. Which line is missing, and where does it stand?', [[line, where]], { why: 'The groups are made first. Then HAVING looks at the sum of each group.' });
      } else {
        line = pick('the line', r.shuffle(['WHERE ' + word, 'WHERE ' + v + " = '" + s.col + "'", 'SELECT ' + word, 'GROUP BY ' + word]), 'WHERE ' + word, [
          ['WHERE ' + v + " = '" + s.col + "'", 'The line: which of the two words is the name of a column?'], ['SELECT ' + word, 'The line: which word lets only some rows through?'], ['GROUP BY ' + word, 'The line: which word lets only some rows through?']]);
        where = pick('its place', PLACE, PLACE[1], [[PLACE[0], 'The place: is the table named by then?'], [PLACE[2], 'The place: are the rows chosen before they are added up, or after?']]);
        third = part('Another query is to add up only the numbers for ' + s.one(v) + '. Which line does it need for that, and where does the line stand?', [[line, where]], { why: 'The rows are chosen first, and added up after that.' });
      }
      return {
        spec: { cube: c.table, sides: c.sides.map(function (x) { return [x.col, x.vals]; }), sum: c.sum, wishes: wishes, groups: names, line: sums ? { more: over, by: s.col } : { only: [s.col, v] } },
        stem: [
          P(c.say + ' Everybody first gets the same table: the ' + A.col + 's are the rows, the months are the columns, and the ' + C.col + 's are added up.'),
          TABLE(['wish', 'what somebody wants then'], wishes.map(function (w, i) { return [String(i + 1), '“' + w + '”']; })),
          P('In the warehouse the cube is a table too. It has one row for each number:'),
          { t: 'db', items: [{ p: 'rel', name: c.table, cols: cols.map(function (n) { return '_' + n; }).concat(c.sum) }] },
          TABLE(['side', 'its values'], c.sides.map(function (x) { return [x.col, x.vals.join(', ')]; }))
        ],
        parts: [
          part('Which move answers which wish? One mark for wishes 1 and 2, and one for wishes 3 and 4.', [[one(0), one(1)], [one(2), one(3)]], { show: [TABLE(['wish', 'move', 'because'], moves.map(function (m, i) { return [String(i + 1), m, BECAUSE[m]]; }))] }),
          part('A query adds up ' + tick(c.sum) + '. Somebody wants one sum for each ' + names.join(' and each ') + '. What stands after GROUP BY, and how many rows come out?', [[set], [count]], {
            why: (pair ? sizes[keep[0]] + ' × ' + sizes[keep[1]] + ' rows.' : 'One row for each ' + names[0] + '.') + ' ' + capital(and(gone.map(function (i) { return 'the ' + cols[i]; }))) + (pair ? ' is not named, so it is added up.' : ' are not named, so they are added up.')
          }),
          third
        ]
      };
    }
  });

  // ---------- question 5: a rule from ten cases, and one case more ----------
  var LIVES = ['crab', 'shrimp', 'snail', 'anemone', 'starfish', 'mussel', 'sponge'];
  function a(x) { return (/^[aeiou]/.test(x) ? 'an ' : 'a ') + x; }
  function rule(x, y) { return 'where there is ' + a(x) + ', there is also ' + a(y); }
  kind('A3.4.3', {
    id: 'rule', q: 5, land: 2, form: 'Predict', tag: 'one case more', keeps: 'ten cases and one rule', list: range(0, 60),
    make: function (r, item) {
      var comes = item % 3, last = Math.floor(item / 3) % 3, sure = Math.floor(item / 9) % 2 ? 3 : 2;    // comes: the new pool has both, only the first, or not the first
      var it = until(function () {
        var all = r.sample(LIVES, 6), x = all[0], y = all[1], u = all[2], v = r.pick([all[1], all[3], all[0]]);
        var pools = range(0, 10).map(function () { var n = r.pick([2, 2, 3, 3, 4]); return all.filter(function (k) { return has(r.sample(all, n), k); }); });
        if (pools.some(function (p) { return p.length < 1 || p.length > 4; })) return null;
        var n = function () { var want = [].slice.call(arguments); return pools.filter(function (p) { return want.every(function (k) { return has(p, k); }); }).length; };
        var m = n(x), both = n(x, y);
        if (m < 4 || m > 8 || both < 2 || both >= m || n(y) === both || n(u) !== sure || n(u, v) !== sure || n(v) < sure + 2 || n(v) > 8) return null;
        if (share(both, m) === 10 * n(y)) return null;
        var rest = r.sample(all.slice(3), 1), more = comes === 0 ? [x, y] : comes === 1 ? [x].concat(rest) : [y].concat(rest);
        if (has(rest, y)) return null;
        return { all: all, pools: pools, x: x, y: y, u: u, v: v, m: m, both: both, ny: n(y), nv: n(v), more: all.filter(function (k) { return has(more, k); }) };
      });
      var both2 = it.both + (comes === 0 ? 1 : 0), m2 = it.m + (comes < 2 ? 1 : 0), S = 'Support: ', C = 'Confidence: ', third, U = a(it.u), V = a(it.v);
      var rests = num('pools on which it rests', sure, [[it.nv, 'The pools: the rule speaks of pools with ' + U + '. In how many is there one?'], [10, 'The pools: are all ten pools meant, or only some of them?'], [1, 'The pools: go down the list once more.'], [sure === 2 ? 3 : 2, 'The pools: go down the list once more.']]);
      if (last === 0) {
        var SAYS = ['so far, each pool with ' + U + ' had ' + V + ' too', 'the next pool with ' + U + ' will have ' + V + ' too', 'each of the ten pools has ' + U + ' and ' + V, U + ' brings ' + V + ' into its pool'];
        third = part('The program proposes another rule from the ten pools: ' + rule(it.u, it.v) + ', with a confidence of 100%. On how many pools does it rest, and what does the 100% say?', [[rests, pick('the 100% says', r.shuffle(SAYS), SAYS[0], [[SAYS[1], 'The 100%: it counts pools that somebody has seen. Is it certain for the others?'], [SAYS[2], 'The 100%: of which pools is it a share?'], [SAYS[3], 'The 100%: does a count know a reason?']])]], { why: 'The next pool with ' + U + ' can break this rule.' });
      } else if (last === 1) {
        var BREAKS = [[it.u, it.v, 'and no '], [it.v, it.u, 'and no ']].map(function (t) { return 'a pool with ' + a(t[0]) + ' and no ' + t[1]; }).concat('a pool with ' + U + ' and ' + V, 'a pool with neither of them');
        third = part('The program proposes another rule from the ten pools: ' + rule(it.u, it.v) + ', with a confidence of 100%. On how many pools does it rest, and which new pool would break the 100%?', [[rests, pick('it breaks at', r.shuffle(BREAKS), BREAKS[0], [[BREAKS[1], 'It breaks at: does the rule say anything about a pool without ' + U + '?'], [BREAKS[2], 'It breaks at: is that pool against the rule, or for it?'], [BREAKS[3], 'It breaks at: does the rule say anything about a pool without ' + U + '?']])]], { why: '100% means so far, and not for certain.' });
      } else {
        third = part('The program proposes another rule from the ten pools: ' + rule(it.u, it.v) + ', with a confidence of 100%. On how many pools does it rest? Now turn the rule round: ' + rule(it.v, it.u) + '. How many pools with ' + V + ' are there, and how many of them have ' + U + '?', [[rests, num('pools with ' + V, it.nv, [[sure, 'Pools with ' + V + ': do they all have ' + U + '?'], [10, 'Pools with ' + V + ': go down the list once more.']]), num('with both', sure, [[it.nv, 'With both: is the rule as sure when it is turned round?'], [10, 'With both: go down the list once more.']])]], { why: 'One way round it is 100%, and the other way round ' + share(sure, it.nv) + '%. The two rules are not the same.' });
      }
      var nums = function (f) { return and(it.pools.map(function (p, i) { return f(p) ? String(i + 1) : ''; }).filter(Boolean)); };
      return {
        spec: { pools: it.pools.map(function (p) { return p.join(', '); }), rule: [it.x, it.y], more: it.more.join(', '), other: [it.u, it.v], ask: last },
        stem: [
          P('At low tide a class looks into ten pools between the rocks and writes down what lives in them.'),
          TABLE(['pool', 'what lives there'], it.pools.map(function (p, i) { return [String(i + 1), p.join(', ')]; })),
          P('A program proposes a rule: **' + rule(it.x, it.y) + '**.')
        ],
        parts: [
          part('Work out the support and the confidence of this rule. Round a percentage to a whole number.', [
            [num('Support, pools', it.both, [[it.m, S + 'which pools have both?'], [it.ny, S + 'which pools have both?'], [it.both - 1, S + 'does a pool with a third animal count too?']]), num('of', 10, [[it.m, 'Support, of: are all pools meant, or only some of them?'], [it.both, 'Support, of: are all pools meant, or only some of them?']]), percent('%', it.both, 10, [[share(it.both, it.m), 'Support, %: of which pools is this a share?'], [10 * it.m, 'Support, %: which pools have both?'], [it.both, 'Support, %: how many is that of a hundred?']])],
            [num('Confidence, pools', it.both, [[it.m, C + 'how many of the pools with ' + a(it.x) + ' have ' + a(it.y) + ' as well?'], [it.ny, C + 'do pools without ' + a(it.x) + ' count here?']]), num('of', it.m, [[10, 'Confidence, of: do the pools without ' + a(it.x) + ' count here?'], [it.ny, 'Confidence, of: which of the two animals stands first in the rule?'], [it.both, 'Confidence, of: how many pools have ' + a(it.x) + '?']]), percent('%', it.both, it.m, [[10 * it.both, 'Confidence, %: do the pools without ' + a(it.x) + ' count here?'], [share(it.both, it.ny), 'Confidence, %: which of the two animals stands first in the rule?'], [10 * it.m, 'Confidence, %: of which pools is this a share?']])]
          ], { why: capital(a(it.x)) + ' and ' + a(it.y) + ' are in pools ' + nums(function (p) { return has(p, it.x) && has(p, it.y); }) + '. ' + capital(a(it.x)) + ' is in pools ' + nums(function (p) { return has(p, it.x); }) + '.' }),
          part('The class finds one pool more, with ' + and(it.more.map(a)) + '. What is the confidence of the first rule now? Round a percentage to a whole number.', [[
            num('pools', both2, [[it.both + 1, 'Pools: does the new one have both?'], [it.both, 'Pools: does the new one have both?']]), num('of', m2, [[it.m, 'Of: is there ' + a(it.x) + ' in the new pool?'], [it.m + 1, 'Of: is there ' + a(it.x) + ' in the new pool?'], [11, 'Of: do the pools without ' + a(it.x) + ' count here?']]),
            percent('%', both2, m2, [[share(it.both, it.m), '%: what has changed with the new pool?'], [share(it.both + 1, it.m + 1), '%: does the new pool have both?'], [share(it.both, it.m + 1), '%: is there ' + a(it.x) + ' in the new pool, and ' + a(it.y) + '?'], [share(both2, 11), '%: do the pools without ' + a(it.x) + ' count here?']].filter(function (t) { return t[0] !== share(both2, m2); }))
          ]], { why: ['The new pool has both, so the two counts go up by one.', 'The new pool has ' + a(it.x) + ' and no ' + it.y + '. Only the second count goes up.', 'There is no ' + it.x + ' in the new pool, so this rule says nothing about it.'][comes] }),
          third
        ]
      };
    }
  });

  // ---------- question 6: a sign, and what its number has to be compared with ----------
  var GREENS = ['leeks', 'potatoes', 'parsnips', 'lemons', 'plums', 'pears', 'radishes', 'beans', 'turnips', 'figs', 'limes', 'onions', 'peas', 'carrots', 'grapes'];
  var SIGNS = [
    { say: function (x, y, n) { return 'Buyers of ' + x + ' want ' + y + ': ' + n + '%!'; }, words: function (x, y) { return ['Buyers', x, 'want', y]; }, bad: 2, hint: 'What can you see on a receipt, and what not?', why: 'A receipt shows what somebody has bought, and not what anybody wants.' },
    { say: function (x, y, n) { return capital(x) + ' make you buy ' + y + ': ' + n + '%!'; }, words: function (x, y) { return [capital(x), 'make', 'buy', y]; }, bad: 1, hint: 'Which word says more than that two things stand on one receipt?', why: 'The two stand on one receipt. That is no reason why.' },
    { say: function (x, y, n) { return 'Buyers of ' + x + ' always take ' + y + ': ' + n + '%!'; }, words: function (x, y) { return ['Buyers', 'always', 'take', y]; }, bad: 1, hint: 'Which word does the number on the sign itself not allow?', why: 'It would be true only with 100%, and even then only of these receipts.' }
  ];
  kind('A3.4.3', {
    id: 'base', q: 6, land: 2, form: 'Sabo', tag: 'what the number is compared with', keeps: 'one sign above a shelf', bug: true, list: range(0, 60),
    make: function (r, item) {
      var way = item % 3, sign = SIGNS[Math.floor(item / 3) % 3], HOW = ['more often than on all receipts', 'as often as on all receipts', 'less often than on all receipts'];
      var it = until(function () {
        var n = 100 * r.pick([1, 2, 3, 4, 5]), x = 20 * r.int(1, 8), conf = r.pick([60, 65, 70, 75, 80, 85]), base = way === 1 ? conf : way === 0 ? conf - r.pick([5, 10, 15, 20, 25, 30]) : conf + r.pick([5, 10]);
        if (x > n * 0.6 || x * conf % 100 || base > 95) return null;
        var both = x * conf / 100, y = n * base / 100;
        if (y < both || y - both > n - x) return null;
        // the three wrong sentences must be wrong
        if (both * 100 === conf * y || both * 100 === conf * n || (y - both) * 100 === (100 - conf) * (n - x)) return null;
        return { n: n, x: x, y: y, both: both, conf: conf, base: base };
      });
      var two = r.sample(GREENS, 2), X = two[0], Y = two[1], words = sign.words(X, Y), bad = words[sign.bad];
      var TRUE = ['Of 100 receipts with ' + X + ', ' + it.conf + ' have ' + Y + ' too.', 'Of 100 receipts with ' + Y + ', ' + it.conf + ' have ' + X + ' too.', 'Of 100 receipts, ' + it.conf + ' have ' + X + ' and ' + Y + '.', 'Of 100 receipts without ' + X + ', ' + (100 - it.conf) + ' have ' + Y + '.'];
      return {
        spec: { n: it.n, x: it.x, y: it.y, both: it.both, goods: two, sign: sign.say(X, Y, it.conf) },
        stem: [
          P('A shop for fruit and vegetables has counted its receipts of one week. A program has found a rule in them, and now this sign hangs above the ' + X + ':'),
          P('**“' + sign.say(X, Y, it.conf) + '”**'),
          TABLE(['receipts', 'how many'], [['all', String(it.n)], ['with ' + X, String(it.x)], ['with ' + X + ' and ' + Y, String(it.both)], ['with ' + Y, String(it.y)]])
        ],
        parts: [
          part('Of all receipts, with ' + X + ' or without, how many in a hundred have ' + Y + '?', [[num('of 100 receipts', it.base, [[it.conf, 'That is the share of the receipts with ' + X + '. What is the share of all?'], [it.y, 'That is out of ' + it.n + ' receipts. How many is that of 100?'], whole(100 * it.both / it.n, 'Those have both. Do the others with ' + Y + ' count here?'), whole(100 * it.x / it.n, 'That is the share of the ' + X + '.')])]], { why: it.y + ' of ' + it.n + '.' }),
          part('Compare this with the number on the sign. How often do ' + Y + ' stand on a receipt with ' + X + ', and how far are the two shares apart?', [[
            pick('with ' + X, HOW, HOW[way], others(HOW, HOW[way]).map(function (o) { return [o, 'With ' + X + ': a high number alone tells little. Which of the two shares is higher?']; })),
            num('apart, of 100 receipts', Math.abs(it.conf - it.base), [[it.conf, 'Apart: that is the number on the sign. What do you take from it?'], [it.base, 'Apart: that is the share of all receipts. What do you compare it with?'], [100 - it.conf, 'Apart: is 100 one of the two shares?']])
          ]], { why: 'On a receipt with ' + X + ' it is ' + it.conf + ' of 100, and on any receipt ' + it.base + ' of 100. ' + ['So ' + Y + ' come more often with ' + X + '.', 'So ' + X + ' say nothing about ' + Y + '.', 'So ' + Y + ' come less often with ' + X + ', whatever the sign says.'][way] }),
          part('Which word on the sign does not fit what has been counted?', [[pick('the word', words, bad, others(words, bad).map(function (o) { return [o, sign.hint]; }))]], { why: sign.why }),
          part('Which of these may stand on a new sign?', [[pick('the new sign', r.shuffle(TRUE), TRUE[0], [[TRUE[1], 'Which receipts were counted for the number on the sign: those with the first thing, or those with the second?'], [TRUE[2], 'How many receipts have both, out of all ' + it.n + '?'], [TRUE[3], 'Has the sign counted anything on the receipts without ' + X + '?']])]])
        ]
      };
    }
  });

  // ---------- question 7: six jobs, and the technique that somebody has chosen for each ----------
  // ask: what the job asks for. so: why this technique can do it
  var WAYS = {
    classification: { does: 'puts each new row into a known class', ask: 'what does each old row carry, and what will the new one get?', so: 'Every old row carries one of the names, and the new one gets one of them.', not: ['clustering', 'regression', 'anomaly detection'] },
    clustering: { does: 'makes new groups of rows that are alike', ask: 'has anybody given these groups a name before the program starts?', so: 'Nobody has named the groups yet.', not: ['classification', 'regression', 'association rules'] },
    regression: { does: 'works out a number', ask: 'what does the answer look like: a name, a group or a number?', so: 'What is asked for is a number.', not: ['classification', 'clustering', 'association rules'] },
    'association rules': { does: 'say what comes together', ask: 'would the answer change, if the things came in another order?', so: 'The things stand together, in no order.', not: ['sequential patterns', 'regression', 'classification'] },
    'sequential patterns': { does: 'say what comes after what', ask: 'would the answer change, if the things came in another order?', so: 'The order is what counts.', not: ['association rules', 'clustering', 'regression'] },
    'anomaly detection': { does: 'finds the row that does not fit', ask: 'is the question about all of them, or about the one that is not like the others?', so: 'It looks for the one that is not like the rest.', not: ['association rules', 'regression', 'sequential patterns'] }
  };
  var TECH = Object.keys(WAYS);
  var JOBS = {
    classification: [
      '9,000 photos of clouds are each marked with the type of the cloud. Of which type is the cloud on a new photo?',
      '4,000 recordings of a cough are each marked as a cold or as asthma. Which of the two is it in a new recording?',
      '7,000 loaves were each marked as pale, right or burnt. Which of the three is the next loaf from the oven?',
      '12,000 old postcards are each marked with their language. In which language is the card that came in today?',
      'Of 30,000 photos from a plane, each roof is marked as tile, tin or straw. What is the roof on a new photo made of?',
      'Each of 5,000 letters to a town hall was marked as praise, a question or a complaint. Which of the three is a new letter?',
      '2,000 recordings of engines are each marked as healthy or worn. Is the engine in a new recording worn?',
      'Each of 6,000 mushrooms in photos is marked as safe to eat or not. Is the one on a new photo safe?',
      '8,000 cracked and whole eggs went past a camera, each with its mark. Is the next egg cracked?'
    ],
    clustering: [
      'An astronomer has the light of 50,000 galaxies. Are there kinds of galaxies that nobody has described yet?',
      'A city knows hour by hour how much water 40,000 homes use. Do the homes fall into groups that have no name yet?',
      'A country has 300 dialects on tape, and nobody has grouped them. Which of them are alike?',
      'A clinic has the sleep curves of 5,000 people. Are there kinds of sleepers that no book describes?',
      'A maker of perfume has 700 smells as numbers. Which smell alike? Nobody has sorted them so far.',
      'A museum has 3,000 broken pots without any labels. Which are alike, so that they may come from one workshop?',
      'A railway wonders if its travellers fall into groups by the hours of their journeys. So far it has no such groups.',
      'A choir school has recorded 900 voices. Do they form other groups than the four that everybody knows?',
      'A town has measured 600 puddles after the rain. Are there kinds of puddles? Nobody has ever asked.'
    ],
    regression: [
      'How many minutes does a ferry need for the crossing when the wind blows at 60 km/h?',
      'How heavy is an elephant that measures 4 metres round the chest?',
      'How tall will a child of three be as an adult?',
      'How much electricity will a school use on a day of 35 degrees?',
      'How many kilograms of rice does a canteen need for 640 guests?',
      'For how much money will a tractor sell when it is ten years old?',
      'How many hours does a torch shine when its battery is three years old?',
      'How old is a tree whose trunk is 80 cm thick?',
      'How many litres of water will a football field need in a week without rain?'
    ],
    'association rules': [
      'Which toppings do guests order on the same pizza?',
      'Which subjects do students choose together for their last two years?',
      'Which faults do mechanics find in the same car?',
      'Which two medicines stand on the same prescription again and again?',
      'Which herbs stand together in the recipes of an old cookery book?',
      'What else do people hire who hire a surfboard?',
      'Which instruments play together in the same piece of music?',
      'Which things do people pack into the same suitcase?',
      'Which two words stand in the same advertisement again and again?'
    ],
    'sequential patterns': [
      'What do guests of a buffet take first, what next, and what after that?',
      'Which cities do people visit, one after the other, on a journey through a whole continent?',
      'What do patients with a certain illness notice first, what next, and what last?',
      'Which warnings does a lift give, one after the other, in the weeks before it stops?',
      'Which buttons of a coffee machine do people press, one after the other, before they give up?',
      'Which posts does somebody hold, one after another, until they lead a hospital?',
      'What does a family buy first for a baby, what next, and what after that?',
      'Which exercises do people do in a gym, one after the other, before they hurt themselves?',
      'Which pages of a newspaper do readers open first, next and last?'
    ],
    'anomaly detection': [
      'One of 300 beehives has hummed in a way of its own since Sunday. Which one?',
      'One of 90 tugboats burns more fuel than any boat of its size should. Which one?',
      'Which of 20,000 telephone bills does not look like any other bill?',
      'One of 120 sensors in the wall of a dam shows what no other shows. Which one?',
      'Which of 10,000 screws from one machine is not like the rest?',
      'A heart beats in the same way for hours. In which minute did it not?',
      'On which night of the year did a tide gauge write numbers that fit no other night?',
      'One of 700 parking meters has taken far fewer coins than it ever did. Which one?',
      'Which of 5,000 exam papers was written in a way that fits no other paper?'
    ]
  };
  // how often each technique is the right one, in six jobs: once each, or one of them twice and one not at all
  kind('A3.4.3', {
    id: 'job', q: 7, land: 3, form: 'Can or not?', tag: 'the technique for the job', keeps: 'six jobs, one office', list: range(0, 60),
    make: function (r, item) {
      var right = TECH.slice(), can = [2, 3, 4, 3][item % 4];
      if (item % 3) { var out = r.int(0, 5), twice = r.pick(others(range(0, 6), out)); right[out] = TECH[twice]; }
      right = r.shuffle(right);
      var fits = r.shuffle(range(0, 6)).slice(0, can), used = [];
      var jobs = right.map(function (t, i) {
        var say = until(function () { var j = r.pick(JOBS[t]); if (has(used, j)) return null; used.push(j); return j; });
        return { say: say, right: t, chosen: has(fits, i) ? t : r.pick(WAYS[t].not) };
      });
      var ALL = ['it can'].concat(TECH.map(function (t) { return 'cannot: ' + t; }));
      var box = function (j, i) {
        var lead = 'Job ' + (i + 1) + ': ', good = j.chosen === j.right ? ALL[0] : 'cannot: ' + j.right;
        return [pick('job ' + (i + 1), ALL, good, others(ALL, good).map(function (o) { return [o, lead + (o === 'cannot: ' + j.chosen ? 'that is the one that somebody has chosen already.' : WAYS[j.right].ask)]; }))];
      };
      return {
        spec: { jobs: jobs.map(function (j) { return [j.say, j.chosen]; }) },
        stem: [
          P('An office works with the data of other people. Six jobs have come in, and somebody has chosen a technique for each of them.'),
          TABLE(['technique', 'what it does'], TECH.map(function (t) { return [t, WAYS[t].does]; })),
          TABLE(['job', 'what is asked', 'chosen'], jobs.map(function (j, i) { return [String(i + 1), j.say, j.chosen]; }))
        ],
        parts: [part('Can the chosen technique do the job? If it cannot, pick the one that can. One mark for each job.', jobs.map(box), {
          show: [TABLE(['job', 'the technique', 'why'], jobs.map(function (j, i) { return [String(i + 1), j.right, WAYS[j.right].so]; }))]
        })]
      };
    }
  });

  // ---------- question 8: reports from an app, and how many people have it ----------
  // one, many: what is reported. where: what a place is called, and its names. see: how somebody comes to report it
  var WATCH = [
    { say: 'Swifts nest under old roofs. An app asks people to report each nest that they see, so that no builder closes it.', one: 'nest', many: 'nests', place: 'village', names: ['Upper Mill', 'Long Bridge', 'Three Oaks', 'Green Hill', 'Sand End'], from: 'walks past', same: 'there are as many nests as before' },
    { say: 'Hares come out at dusk. An app asks people to report each hare that they see, so that drivers can be warned.', one: 'hare', many: 'hares', place: 'valley', names: ['East Valley', 'Deep Valley', 'Mill Valley', 'Stone Valley', 'Wide Valley'], from: 'is out at dusk', same: 'there are as many hares as before' },
    { say: 'A storm has thrown trees across the paths of a park. An app asks walkers to report each fallen tree that they come to.', one: 'fallen tree', many: 'fallen trees', place: 'part', names: ['the north', 'the east', 'the south', 'the west', 'the middle'], from: 'walks', same: 'the trees still lie there' }
  ];
  kind('A3.4.3', {
    id: 'rate', q: 8, land: 3, form: 'Compare', tag: 'who sends the data', keeps: 'one app, three places', list: range(0, 60),
    make: function (r, item) {
      var w = WATCH[item % 3], turns = Math.floor(item / 3) % 3 !== 2, last = Math.floor(item / 9) % 4, names = r.sample(w.names, 4), fourth = names.pop();
      var it = until(function () {
        var phones = names.map(function () { return 50 * r.int(2, 24); }), per = names.map(function () { return r.int(2, 24) * (r.bool(0.5) ? 1 : 2); }), sent = phones.map(function (p, i) { return p * per[i] / 100; });
        if (sent.some(function (n) { return n !== Math.round(n) || n < 6; }) || uniq(phones).length < 3 || uniq(per).length < 3 || uniq(sent).length < 3) return null;
        var idx = [0, 1, 2], top = most(idx, function (i) { return sent[i]; }), best = most(idx, function (i) { return per[i]; });
        if ((top !== best) !== turns || phones.some(function (p) { return p === 100; })) return null;
        // the one that sends most must have many phones where the order turns, and the rates lie clearly apart
        var rates = per.slice().sort(function (x, y) { return y - x; });
        return rates[0] - rates[1] >= 4 && { phones: phones, per: per, sent: sent, top: top, best: best };
      });
      var big = function (p) { return K.nf(p); };
      var per = function (i) {
        var lead = capital(names[i]) + ': ', p = it.phones[i], s = it.sent[i];
        return num(names[i], it.per[i], [[s, lead + 'that is from ' + big(p) + ' phones. How many is that from 100?'], whole(p / s, lead + 'that is phones for each report. How many reports come from 100 phones?'), [s / p, lead + 'that is for one phone.'], [it.per[i] * 10, lead + 'how many hundreds are there in ' + big(p) + '?'], [it.per[i] / 10, lead + 'how many hundreds are there in ' + big(p) + '?']].concat(names.map(function (n, j) { return j !== i && [it.per[j], lead + 'is that the row of another ' + w.place + '?']; })));
      };
      var lines = [
        function () {
          var right = 'Nothing yet. Perhaps nobody there has the app.';
          return part(capital(fourth) + ' has not sent a single report. What does that tell about the ' + w.many + ' there?', [[pick('it tells', r.shuffle([right, 'There is not one ' + w.one + ' there, or hardly any.', 'There are fewer ' + w.many + ' than in the three others.', 'The people there have seen no ' + w.one + '.']), right, [['There is not one ' + w.one + ' there, or hardly any.', 'What do you not know about the phones there?'], ['There are fewer ' + w.many + ' than in the three others.', 'What do you not know about the phones there?'], ['The people there have seen no ' + w.one + '.', 'Would you know it, if they had seen one?']])]]);
        },
        function () {
          var right = 'those where nobody with the app ' + w.from;
          return part('Which ' + w.many + ' are missing both from the reports and from your numbers?', [[pick('missing', r.shuffle([right, 'those in the ' + w.place + ' with the fewest phones', 'those that two people have reported', 'those that are far from the other ' + w.many]), right, [['those in the ' + w.place + ' with the fewest phones', 'Do no reports come from there?'], ['those that two people have reported', 'Is such a one missing, or is it there twice?'], ['those that are far from the other ' + w.many, 'Who would report such a one, and who would not?']])]]);
        },
        function () {
          return part('In ' + names[0] + ', five people have reported the same ' + w.one + '. Which numbers are too high because of this?', [[pick('too high', ['only the reports', 'only your number', 'both of them', 'none of them'], 'both of them', [['only the reports', 'From what did you work out your number?'], ['only your number', 'From what did you work out your number?'], ['none of them', 'How many rows does the app have for this one ' + w.one + '?']])]], { why: 'Your number is made from the reports, and a report is not yet ' + a(w.one) + '.' });
        },
        function () {
          var OPT = ['more reports, and about the same number from 100 phones', 'more reports, and more of them from 100 phones', 'as many reports, and about the same number from 100 phones', 'as many reports, and fewer of them from 100 phones'];
          return part('A month later twice as many people in ' + names[0] + ' have the app, and ' + w.same + '. What do you expect?', [[pick('expected', r.shuffle(OPT), OPT[0], [[OPT[1], 'Each phone reports as before. What does that do to your number?'], [OPT[2], 'Who sends the reports, and how many of them are there now?'], [OPT[3], 'Who sends the reports, and how many of them are there now?']])]]);
        }
      ];
      var two = names.slice(1), first = function (label, right, hint) { return pick(label, names, right, others(names, right).map(function (n) { return [n, hint]; })); };
      return {
        spec: { rows: names.map(function (n, i) { return [n, it.phones[i], it.sent[i]]; }), what: w.many, ask: last },
        stem: [P(w.say), TABLE([w.place, 'phones with the app', 'reports in a month'], names.map(function (n, i) { return [n, big(it.phones[i]), big(it.sent[i])]; }))],
        parts: [
          part('Work out how many reports come from 100 phones. One mark for ' + names[0] + ', and one for the two others.', [[per(0)], [per(1), per(2)]], { show: [TABLE([w.place, 'reports from 100 phones'], names.map(function (n, i) { return [n, String(it.per[i])]; }))] }),
          part('Where do the most ' + w.many + ' seem to be?', [[first('by the reports alone', names[it.top], 'The reports: which row has the most of them?'), first('by your numbers', names[it.best], 'Your numbers: do more reports mean more ' + w.many + ', or more phones?')]], {
            why: it.top === it.best ? 'This time both say the same. They need not: many phones send many reports, even when each phone meets few ' + w.many + '.' : capital(names[it.top]) + ' has ' + big(it.phones[it.top]) + ' phones and ' + names[it.best] + ' only ' + big(it.phones[it.best]) + '. So more reports come in, though each phone meets fewer ' + w.many + '.'
          }),
          lines[last]()
        ]
      };
    }
  });

  // ---------- question 9: a number that is hidden, and what the sums still tell ----------
  // yes: the column. ask: what somebody would like to know about one person. small: the team with fewer than five people
  var STAFF = [
    { say: 'A ferry company has asked its people whether they get seasick.', yes: 'get seasick', ask: 'Does this person get seasick?', small: 'bridge', teams: ['deck', 'engine room', 'kitchen', 'tickets'] },
    { say: 'A firm that paints high bridges has asked its people whether they are afraid of heights.', yes: 'are afraid', ask: 'Is this person afraid of heights?', small: 'ropes', teams: ['brushes', 'sand', 'lorries', 'office'] },
    { say: 'A zoo has asked its people whether they are afraid of snakes.', yes: 'are afraid', ask: 'Is this person afraid of snakes?', small: 'snake house', teams: ['big cats', 'birds', 'gardens', 'kitchen'] },
    { say: 'A chocolate factory has asked its people whether they dislike chocolate.', yes: 'dislike it', ask: 'Does this person dislike chocolate?', small: 'tasters', teams: ['melting', 'moulds', 'packing', 'office'] },
    { say: 'A driving school has asked its people whether they ever failed a driving test themselves.', yes: 'failed one', ask: 'Has this person ever failed a driving test?', small: 'lorries', teams: ['cars', 'motorcycles', 'theory', 'office'] },
    { say: 'A firm of night guards has asked its people whether they are afraid of the dark.', yes: 'are afraid', ask: 'Is this person afraid of the dark?', small: 'museum', teams: ['harbour', 'car parks', 'factories', 'office'] }
  ];
  kind('A3.4.3', {
    id: 'hidden', q: 9, land: 3, form: 'Zhng it', tag: 'what the report may show', keeps: 'one small team', list: range(0, 60),
    make: function (r, item) {
      var f = STAFF[item % 6], sort = Math.floor(item / 6) % 5, tight = Math.floor(item / 3) % 2 === 1, size, x;
      var it = until(function () {
        size = r.int(3, 4); x = sort === 0 ? 0 : sort === 1 ? size : r.int(1, size - 1);
        var names = r.sample(f.teams, 3), n = names.map(function () { return r.int(6, 40); }), y = n.map(function (k) { return r.int(2, Math.min(k - 1, 18)); });
        if (uniq(n).length < 3 || uniq(y).length < 3) return null;
        // the second number that is hidden is that of names[1]. tight: the two together still narrow the small team down
        var both = x + y[1], low = Math.max(0, both - n[1]), high = Math.min(size, both);
        if ((low > 0 || high < size) !== tight || low === high) return null;
        return { names: names, n: n, y: y, both: both, low: low, high: high };
      });
      var small = f.small, second = it.names[1], friend = it.names[0], all = total(it.n) + size, yes = total(it.y) + x, others2 = it.y[0] + it.y[2];
      var order = r.shuffle([0, 1, 2, 3]), rows = order.map(function (i) { return i === 3 ? [small, String(size), 'hidden'] : [it.names[i], String(it.n[i]), String(it.y[i])]; }).concat([['**all**', '**' + all + '**', '**' + yes + '**']]);
      var KNOW = ['yes, for certain', 'no, for certain', 'it may be so, or not'], know = x === size ? 0 : x === 0 ? 1 : 2;
      return {
        spec: { small: [small, size], rows: it.names.map(function (n, i) { return [n, it.n[i], it.y[i]]; }), all: [all, yes], second: second, friend: friend },
        stem: [
          P(f.say + ' No name is in the report, and a team with fewer than five people has its number hidden.'),
          TABLE(['team', 'people', f.yes], rows)
        ],
        parts: [
          part('Which number did the firm want to hide?', [[num('the hidden number', x, [[size, 'That is how many people the team has.'], [yes - total(it.y.slice(0, 2)), 'Has every other team been taken off?'], [yes - it.y[1] - it.y[2], 'Has every other team been taken off?'], [yes - it.y[0] - it.y[2], 'Has every other team been taken off?'], [total(it.y), 'That is what the three others come to.']].concat(range(0, 5).map(function (n) { return [n, 'What do the three others come to, and what does the last row say?']; })))]], { why: yes + ' − ' + it.y.join(' − ') + '. The sum gives it away.' }),
          part('Somebody knows a person from the team “' + small + '”. ' + f.ask + ' Pick what the report and your number tell.', [[pick('this person', KNOW, KNOW[know], others(KNOW, KNOW[know]).map(function (o) { return [o, 'Without a name nobody can be hurt? Compare your number with the ' + size + ' people of the team.']; }))]], {
            why: ['All ' + size + ' have said yes. Without any name, everybody knows it of each of them.', 'Nobody in this team has said yes.', (x === 1 ? 'One' : String(x)) + ' of ' + size + ' ' + (x === 1 ? 'has' : 'have') + ' said yes. In such a small team people begin to guess who.'][know]
          }),
          part('Now the number of the team “' + second + '” is hidden as well. What can you still work out?', [
            [num('the two hidden numbers together', it.both, [[x, 'That was when “' + second + '” stood in the table.'], [it.y[1], 'That was “' + second + '” alone.'], [others2, 'Those are the two teams that still stand there. What is missing to the sum?'], [yes, 'That is the sum of all four teams.']])],
            [num('“' + small + '” at least', it.low, [[it.high, 'At least: could it be fewer?'], [x, 'At least: that is what it was. What can a reader be sure of now?'], [0, 'At least: if it were 0, how many would the other team have? How many people are in it?'], [1, 'At least: try the smallest number. Does the other team have enough people?']]), num('“' + small + '” at most', it.high, [[size, 'At most: do the two together allow so many?'], [it.both, 'At most: how many people has the team?'], [x, 'At most: that is what it was. What can a reader be sure of now?']])]
          ], { why: 'Together they are ' + yes + ' − ' + it.y[0] + ' − ' + it.y[2] + ' = ' + it.both + '. How the ' + it.both + ' are shared out, the sums do not tell.' + (it.low > 0 ? ' But “' + second + '” has only ' + it.n[1] + ' people, so at least ' + it.low + ' must be in “' + small + '”.' : '') + (it.high < size ? ' More than ' + it.high + ' cannot be in “' + small + '”.' : '') }),
          part('There is another way: nothing is hidden, and “' + small + '” and “' + friend + '” become one row. What stands in this row?', [[num('people', size + it.n[0], [[it.n[0], 'People: have both teams come in?'], [size + it.n[1], 'People: which two teams become one row?'], [size + it.n[2], 'People: which two teams become one row?']]), num('“' + f.yes + '”', x + it.y[0], [[it.y[0], 'Second number: have both teams come in?'], [it.both, 'Second number: which two teams become one row?'], [x + it.y[2], 'Second number: which two teams become one row?']])]], { why: 'Nobody can take this row apart again, because neither of the two teams stands in the table alone.' })
        ]
      };
    }
  });
});
