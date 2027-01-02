/* The fresh questions of unit B1.1.2, The four big ideas of computational thinking. Only the page of this unit loads this script: see
   "Fresh questions" in site/README.md. This unit prints no code. Each answer comes from the few lines of JavaScript beside its kind,
   and tools/fresh_answers.py works it out again with code/moving_model.py, the model that the unit's pages were made from. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var SIMS = typeof module !== 'undefined' && module.exports ? require('../sims.js') : window.SSBD_SIMS;
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, many = K.many, sum = K.sum, range = K.range, sameList = K.sameList, P = K.P,
    TABLE = K.TABLE;
  K.listings('B1.1.2', {}, {});

  var LETTERS112 = ['A', 'B', 'C', 'D', 'E', 'F'];
  function and112(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function two112(n) { return ('0' + n).slice(-2); }
  function count112(a, test) { return a.filter(test).length; }

  // ----- question 4: six parts and their waits
  // starts: the sentence that names the job. parts: A to F. waits: the parts that each part waits for. from, to: the fewest and the most minutes of each part
  var JOBS112 = [
    { starts: 'Another household moves into Blk 15. Its move has six parts, with their minutes.',
      parts: ['pack the kitchen', 'pack the bedrooms', 'collect the keys', 'clean the new flat', 'carry down and drive', 'carry up'],
      waits: { D: ['C'], E: ['A', 'B'], F: ['D', 'E'] }, from: [40, 40, 20, 30, 50, 60], to: [90, 90, 40, 90, 90, 90] },
    { starts: 'A household paints a bedroom of its new flat. The job has six parts, with their minutes.',
      parts: ['buy the paint', 'empty the room', 'cover the floor', 'mix the paint', 'paint the walls', 'wash the brushes and clear up'],
      waits: { C: ['B'], D: ['A'], E: ['C', 'D'], F: ['E'] }, from: [20, 20, 10, 10, 60, 20], to: [60, 50, 30, 20, 120, 50] },
    { starts: 'A household fits curtains in its new flat. The job has six parts, with their minutes.',
      parts: ['measure the windows', 'buy the curtains and the rods', 'hem the curtains', 'put up the rods', 'iron the curtains', 'hang the curtains'],
      waits: { B: ['A'], C: ['B'], D: ['B'], E: ['C'], F: ['D', 'E'] }, from: [10, 40, 40, 40, 20, 10], to: [30, 90, 90, 110, 40, 30] }
  ];
  function ends112(mins, waits) { // with enough hands: the minute at which each part ends. A part waits only for parts with earlier letters
    var end = {};
    LETTERS112.forEach(function (p) { end[p] = mins[p] + Math.max.apply(null, [0].concat((waits[p] || []).map(function (w) { return end[w]; }))); });
    return end;
  }
  function last112(end) { return Math.max.apply(null, LETTERS112.map(function (p) { return end[p]; })); }
  function spare112(mins, waits) { // how many minutes each part may end late before the whole job ends later
    var end = ends112(mins, waits), T = last112(end), latest = {}, out = {};
    LETTERS112.slice().reverse().forEach(function (p) {
      var after = LETTERS112.filter(function (s) { return (waits[s] || []).indexOf(p) >= 0; });
      latest[p] = Math.min.apply(null, [T].concat(after.map(function (s) { return latest[s] - mins[s]; })));
    });
    LETTERS112.forEach(function (p) { out[p] = latest[p] - end[p]; });
    return out;
  }
  kind('B1.1.2', {
    id: 'plan', q: 4, land: 2, form: 'Why like that?', tag: 'the helper', keeps: 'six parts and their waits', of: 60,
    make: function (r) {
      var at, job, waits, mins, end, T, spare, on, off, ok, tries = 0;
      do {
        if (++tries > 5000) throw new Error('B1.1.2 plan: no job with a longest chain and a part to spare in 5,000 tries');   // a fault in the lines above must not hang the page
        at = r.int(0, JOBS112.length - 1); job = JOBS112[at]; waits = job.waits; mins = {};
        LETTERS112.forEach(function (p, i) { mins[p] = 10 * r.int(job.from[i] / 10, job.to[i] / 10); });
        end = ends112(mins, waits); T = last112(end); spare = spare112(mins, waits);
        on = LETTERS112.filter(function (p) { return spare[p] === 0; }); off = LETTERS112.filter(function (p) { return spare[p] > 0; });
        ok = LETTERS112.every(function (p) { var w = waits[p] || []; return w.length < 2 || end[w[0]] !== end[w[1]]; })   // no two parts end together where a third waits for both
          && off.length >= 1 && on.length >= 2
          && !(at === 0 && sameList(LETTERS112.map(function (p) { return mins[p]; }), [60, 90, 30, 50, 70, 80]));   // the last one is the printed plan
      } while (!ok);
      var alone = sum(LETTERS112.map(function (p) { return mins[p]; }));
      var halve = function (p) { var m = {}; LETTERS112.forEach(function (x) { m[x] = x === p ? mins[x] / 2 : mins[x]; }); return last112(ends112(m, waits)); };
      // the part that may start late is never one of the two halved parts: it would say that halving it changes nothing
      var Z = r.pick(off), others = off.filter(function (p) { return p !== Z; });
      var capped = on.filter(function (p) { return T - halve(p) < mins[p] / 2; });   // on the longest chain, and yet the job gains less than the part does
      var X = capped.length && r.bool(0.75) ? r.pick(capped) : r.pick(on);
      var Y = others.length && r.bool(0.65) ? r.pick(others) : r.pick(on.filter(function (p) { return p !== X; }));
      var two = [X, Y].sort();
      var chain = ['F'], q = 'F';   // every part leads to F, so F ends last
      while ((waits[q] || []).length) { q = waits[q].slice().sort(function (a, b) { return end[b] - end[a]; })[0]; chain.unshift(q); }
      var endField = function (p) {
        var w = waits[p] || [], wrong = [];
        if (w.length) wrong.push([mins[p], p + ' waits for ' + and112(w) + ', so it cannot start at minute 0.']);
        if (w.length === 2) {
          wrong.push([mins[p] + Math.min(end[w[0]], end[w[1]]), p + ' waits for two parts. It starts only when both of them are done.']);
          wrong.push([mins[p] + end[w[0]] + end[w[1]], w[0] + ' and ' + w[1] + ' go on side by side. ' + p + ' starts when the later of the two is done.']);
        }
        if (!w.length) wrong.push([sum(LETTERS112.slice(0, LETTERS112.indexOf(p) + 1).map(function (x) { return mins[x]; })), p + ' waits for nothing. With enough hands, it starts at minute 0.']);
        if (p === 'F') wrong.push([alone, 'That is one person alone. With enough hands, parts that do not wait for each other go on side by side.']);
        return num(p + ' ends at minute', end[p], wrong);
      };
      var halfField = function (p) {
        var half = mins[p] / 2, now = halve(p), saved = T - now, wrong = [];
        if (saved === 0) wrong.push([T - half, p + ' is done ' + half + ' minutes sooner. Does any part after it start sooner? Look at what else that part waits for.']);
        else if (saved < half) {
          wrong.push([T - half, p + ' is done ' + half + ' minutes sooner. A part after it still waits for another part: when is that one done?']);
          wrong.push([T, p + ' is on the longest chain of waits. When ' + p + ' ends sooner, look at when the next part can start.']);
        } else wrong.push([T, p === 'F' ? 'F is the last part. Halved, it starts at the same minute as before and takes half as long.' : p + ' is on the longest chain of waits, so the parts after it start sooner too.']);
        return num('halve ' + p + ': the job ends at minute', now, wrong);
      };
      var tell = function (p) {
        var half = mins[p] / 2, saved = T - halve(p);
        return saved === 0 ? 'Halving ' + p + ' changes nothing: ' + p + ' is not on the longest chain of waits.'
          : saved < half ? 'With ' + p + ' halved, the job ends only ' + saved + ' minutes sooner: then another part is the one that everything waits for.'
            : p === 'F' ? 'F is the last part. With F halved, the job ends ' + half + ' minutes sooner.'
              : 'With ' + p + ' halved, every part after it starts ' + half + ' minutes sooner, and the job ends ' + half + ' minutes sooner.';
      };
      return {
        spec: { job: at, mins: mins, waits: waits, halve: two, late: Z },
        stem: [
          P(job.starts + ' With enough hands, a part starts as soon as every part that it waits for is done.'),
          TABLE(['part', 'minutes', 'waits for'], LETTERS112.map(function (p, i) { return [p + ': ' + job.parts[i], String(mins[p]), (waits[p] || []).length ? and112(waits[p]) : 'nothing']; }))
        ],
        parts: [
          part('One person alone, and the minute at which each part ends with enough hands', [[
            num('one person alone', alone, [[T, 'That is the end of the job with enough hands. One person does the six parts one after another.']], { u: 'minutes' })
          ].concat(['A', 'B', 'C'].map(endField)), ['D', 'E', 'F'].map(endField)], {
            rule: 'One mark for one person alone and parts A to C, and one for parts D to F.',
            show: [TABLE(['part', 'starts at minute', 'ends at minute'], LETTERS112.map(function (p) { return [p, String(end[p] - mins[p]), String(end[p])]; }))],
            why: 'With enough hands the job takes ' + T + ' minutes. Its longest chain of waits is ' + chain.join(', then ') + '.'
          }),
          part('A helper can halve one part. The minute at which the job then ends', [two.map(halfField)], { why: tell(two[0]) + ' ' + tell(two[1]) }),
          part('Part ' + Z + ' starts late. The longest delay that leaves the end of the whole job where it is', [[
            num(Z + ' can start late by at most', spare[Z], [[0, Z + ' is not on the longest chain of waits. A part after it waits for another part as well, so ' + Z + ' has time to spare.'],
              [T - end[Z], 'That is the time from the end of ' + Z + ' to the end of the job. The parts that wait for ' + Z + ' need their minutes too.'],
              [mins[Z], 'That is how long ' + Z + ' takes. Ask when the part after ' + Z + ' could start anyway.']], { u: 'minutes' })
          ]], { why: 'With ' + Z + ' ' + spare[Z] + ' minutes late, the job still ends at the same minute. One minute more, and ' + Z + ' is on the longest chain of waits.' })
        ]
      };
    }
  });

  // ----- question 5: the steps for loading the trolley
  function loaded112(row, plate) { // one record for each box, as the five printed steps make it
    var load = 0, sent = 0;
    return row.map(function (box) {
      var before = load, fits = load + box <= plate;
      if (fits) load += box; else { sent += 1; load = box; }
      return { box: box, before: before, fits: fits, sent: sent, after: load };
    });
  }
  kind('B1.1.2', {
    id: 'trips', q: 5, p: 'a', land: 2, form: 'Trace', tag: 'the boxes', keeps: 'the trolley and its steps', of: 60,
    make: function (r) {
      var plate, row, recs, noes, exact, ok;
      do {
        plate = r.pick([100, 120, 150]);
        row = range(0, 8).map(function () { return 10 * r.int(1, 7); });
        recs = loaded112(row, plate);
        noes = count112(recs.slice(2), function (x) { return !x.fits; });
        exact = count112(recs.slice(2), function (x) { return x.before + x.box === plate; });   // a load that reaches the plate exactly: "at most" lets it on
        ok = noes >= 2 && noes <= 4 && (exact >= 1 || r.bool(0.35)) && !sameList(row, SIMS.steps.trolley.boxes);   // the last one is the printed row
      } while (!ok);
      var trips = SIMS.steps.asTheyCome(row, plate), all = recs[recs.length - 1].sent + 1;
      if (trips.length !== all) throw new Error('B1.1.2 trips: the steps of site/sims.js give ' + trips.length + ' trips, and the lines beside the kind give ' + all);
      var yn = function (x) { return x.fits ? 'yes' : 'no'; };
      var fields = recs.slice(2).map(function (x, j) {
        var i = j + 3, here = 'Box ' + i + ': ', total = x.before + x.box;
        return [
          pick('box ' + i + ' (' + x.box + ' kg): fits?', ['yes', 'no'], yn(x), [[x.fits ? 'no' : 'yes',
            here + (total === plate ? 'the load and the box together are exactly ' + plate + ' kg. Read step 3 again, word by word: which sums does it allow?'
              : 'add its ' + x.box + ' kg to the load before it, and compare the sum with the plate.')]]),
          num('box ' + i + ': trips sent', x.sent, [[x.fits ? x.sent + 1 : x.sent - 1, here + 'the number of trips sent goes up only when step 4 runs. Did it run for this box?'],
            [x.fits ? null : x.sent + 1, here + 'step 4 sends one trip up. The new trip, with this box on it, has not gone up yet.']]),
          num('box ' + i + ': load after', x.after, x.fits ? [[x.box, here + 'was the trolley empty when this box came? Look at the load before it.']]
            : [[total, here + 'compare this load with the plate. What do the steps do with a box that would take the load over it?'],
              [0, here + 'the load after a box is never 0. The box itself is on the trolley.'], [x.before, here + 'that load went up with the trip. Which box starts the new trip?']], { u: 'kg' })
        ];
      });
      var flat = function (a) { return [].concat.apply([], a); };
      var line = function (x) { return [String(x.box), String(x.before), yn(x), String(x.sent), String(x.after)]; };
      return {
        spec: { plate: plate, row: row },
        stem: [
          P('The next household brings eight boxes. They stand in a row at the lobby, in kg: ' + row.join(', ') + '. The plate of the trolley says: max ' + plate + ' kg. The cousins follow the five steps exactly.'),
          TABLE(['step', 'what it says'], [['1', 'Start a trip with a load of 0 kg.'], ['2', 'Take the next box in the row.'],
            ['3', 'If the load and the box together are at most ' + plate + ' kg, put the box on and go to step 5.'], ['4', 'Otherwise send the trip up. Start a new trip with this box.'],
            ['5', 'If boxes are left in the row, go to step 2. Otherwise send the trip up.']]),
          P('The first two rows of the table are filled in. The loads are in kg.'),
          TABLE(['box', 'load before', 'fits?', 'trips sent', 'load after'], recs.slice(0, 2).map(line))
        ],
        parts: [part('The table for boxes 3 to 8, and the trips in all', [flat(fields.slice(0, 2)), flat(fields.slice(2, 4)), flat(fields.slice(4)).concat([
          num('trips in all, with the last one', all, [[all - 1, 'The last trip goes up too: step 5 sends it when no box is left in the row.'],
            [all + 1, 'Count the trips that step 4 sent, and add the one that step 5 sends at the end.']])
        ])], {
          rule: 'One mark for boxes 3 and 4, one for boxes 5 and 6, and one for boxes 7 and 8 with the trips in all.',
          show: [TABLE(['box', 'load before', 'fits?', 'trips sent', 'load after'], recs.map(line))],
          why: 'The boxes go up as ' + trips.map(function (t) { return t.join(' + '); }).join(', then ') + ': ' + many(all, 'trip', 'trips') + '.'
        })]
      };
    }
  });

  // ----- question 8: neighbours in a grid of flats
  function door112(f, u) { return '#' + two112(f) + '-' + two112(u); }
  function notes112(f, u, F, U) { return (f < F ? 1 : 0) + (f > 1 ? 1 : 0) + (u > 1 ? 1 : 0) + (u < U ? 1 : 0); }
  kind('B1.1.2', {
    id: 'grid', q: 8, land: 3, form: 'Translate', tag: 'the setting', keeps: 'a pattern, then a rule', of: 60,
    make: function (r) {
      var F, U, pair;
      do { F = r.pick([9, 10, 11, 12, 13, 14, 15, 16]); U = r.pick([5, 6, 7, 8, 9, 10, 12]); } while (F === 12 && U === 8);   // the printed block
      var name = 'Blk ' + r.pick(['11', '12', '13', '14', '16', '17', '18']);
      var f, u;
      do { f = r.int(2, F - 1); u = r.int(2, U - 1); } while (f === 10 && u === 7);   // a flat inside the block, and not the door of the page
      var corner = function () { return [r.pick([1, F]), r.pick([1, U])]; };
      var edge = function () { return r.bool() ? [r.pick([1, F]), r.int(2, U - 1)] : [r.int(2, F - 1), r.pick([1, U])]; };
      var near = function () { return r.bool() ? [r.pick([2, F - 1]), r.int(2, U - 1)] : [r.int(2, F - 1), r.pick([2, U - 1])]; };   // one step from an edge: all four notes
      do {
        pair = r.shuffle(r.pick([[corner, edge], [corner, edge], [edge, near], [corner, near], [edge, edge]]).map(function (make) { return make(); }));
      } while ((pair[0][0] === pair[1][0] && pair[0][1] === pair[1][1]) || pair.some(function (g) { return g[0] === f && g[1] === u; }));
      var edgeField = function (g) {
        var n = notes112(g[0], g[1], F, U), d = door112(g[0], g[1]), gone = [];
        if (g[0] === F) gone.push('a floor ' + (F + 1));
        if (g[0] === 1) gone.push('a floor 0');
        if (g[1] === 1) gone.push('a flat 0 in a row');
        if (g[1] === U) gone.push('a flat ' + (U + 1) + ' in a row');
        var where = (g[0] === F ? 'at the top of the block' : 'at the bottom of the block') + ' and at the ' + (g[1] === 1 ? 'start' : 'end') + ' of its row';
        return num('notes that ' + d + ' writes', n, n === 2 ? [[4, 'The rule gives four flats. Check each one: is there ' + gone.join(', or ') + '?'], [3, d + ' is ' + where + '. Check each of the four flats that the rule gives.']]
          : n === 3 ? [[4, 'The rule gives four flats. Check each one: is there ' + gone[0] + '?'], [2, 'Only one of the four flats that the rule gives is missing for ' + d + '. Which one?']]
            : [[3, d + ' is next to an edge of the block, not at it. All four flats that the rule gives are there.'], [2, d + ' is next to an edge of the block, not at it. All four flats that the rule gives are there.']]);
      };
      var three = 2 * (F - 2) + 2 * (U - 2), four = (F - 2) * (U - 2);
      return {
        spec: { floors: F, units: U, flat: [f, u], edge: pair },
        stem: [
          P(name + ' has ' + F + ' floors, with ' + U + ' flats in a row on each. Its doors are numbered as in Blk 15: ' + door112(3, 2) + ' is the second flat on floor 3. Before it drills, a household writes a note to every flat that shares a wall, a floor or a ceiling with it.')
        ],
        parts: [
          part('The four notes of ' + door112(f, u), [[
            num('above it: on floor', f + 1, [[f - 1, 'That is the floor below it. Floors are numbered from the ground up.'], [f, 'That is its own floor. The flat above is on another floor.']]),
            num('below it: on floor', f - 1, [[f + 1, 'That is the floor above it. Floors are numbered from the ground up.'], [f, 'That is its own floor. The flat below is on another floor.']]),
            num('beside it: the flat before it in the row', u - 1, [[u + 1, 'That flat comes after it in the row. Count along the row the other way.'], [f - 1, 'The first number of a door is its floor. The second number counts along the row.']]),
            num('beside it: the flat after it in the row', u + 1, [[u - 1, 'That flat comes before it in the row. Count along the row the other way.'], [f + 1, 'The first number of a door is its floor. The second number counts along the row.']])
          ]], { why: 'One floor up and one floor down with the same second number, and one step each way along the row: ' + door112(f + 1, u) + ', ' + door112(f - 1, u) + ', ' + door112(f, u - 1) + ' and ' + door112(f, u + 1) + '.' }),
          part('At the edges of the block, some of these flats do not exist', [pair.map(edgeField)], { why: 'A corner flat writes two notes, a flat at one edge writes three, and every other flat writes four. A rule needs a line for its edges.' }),
          part('In the whole block', [[
            num('flats that write exactly three notes', three, [[three + 4, 'That counts the four corner flats too. A corner flat writes only two notes.'],
              [2 * F + 2 * U, 'That counts each corner flat twice, and a corner flat writes only two notes.'], [four, 'Those flats are inside the block, and they write four notes.']]),
            num('flats that write four notes', four, [[F * U, 'That is every flat of the block. The flats at its edges write fewer notes.'],
              [(F - 1) * (U - 1), 'Leave out the top floor and the bottom floor, and the first flat and the last flat of each row.'], [F * U - 4, 'That leaves out only the four corner flats. The other flats at the edges write three notes.']])
          ]], { why: 'The ' + F + ' floors of ' + U + ' flats make ' + F * U + ' flats: 4 corner flats with two notes, ' + three + ' more flats at an edge with three, and ' + four + ' inside with four.' })
        ]
      };
    }
  });
});
