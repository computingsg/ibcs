/* The fresh questions of unit A1.2.1, Binary and hexadecimal. Only the page of this unit loads this script: see "Fresh questions" in site/README.md.
   This unit prints no code. tools/fresh/a1_0201.py answers each question again with code/hands.py, the model that the unit's pages were made from. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, words = K.words, P = K.P, TABLE = K.TABLE, ROW = K.ROW, nf = K.nf, range = K.range;
  K.listings('A1.2.1', {}, {});

  // ---------- rows of bits and signs ----------
  var SIGNS = '0123456789ABCDEF';
  function pow(n) { return Math.pow(2, n); }
  function bits(n, wide) { return range(0, wide).map(function (i) { return Math.floor(n / pow(wide - 1 - i)) % 2; }).join(''); }
  function value(row) { return row.split('').reduce(function (n, b) { return 2 * n + Number(b); }, 0); }
  function signs(n, wide) { var s = ''; while (n > 0 || s.length < (wide || 1)) { s = SIGNS.charAt(n % 16) + s; n = Math.floor(n / 16); } return s; }
  function turned(row) { return row.split('').reverse().join(''); }
  function ones(row) { return row.split('1').length - 1; }
  function flip(row) { return row.replace(/[01]/g, function (b) { return b === '1' ? '0' : '1'; }); }
  function until(f) { var tries = 0, x; do { x = f(); tries += 1; if (tries > 60000) throw new Error('no question after 60,000 tries'); } while (!x); return x; }
  function spread(list, n) { return range(0, n).map(function (i) { return list[Math.floor(i * list.length / n)]; }); }   // n items of a list, evenly spaced

  // ---------- question 1: one strip of lamps, seen from both sides of the glass ----------
  // A row in which every lamp is like the one at the same distance from the other end, but for one pair. In 30 of the 60 rows the
  // dark lamp of that pair is on the left for the spectators, and in 30 on the right. 5, 6 or 7 lamps in 12, 18 and 30 of them
  function odd(row) { return range(0, Math.floor(row.length / 2)).filter(function (i) { return row.charAt(i) !== row.charAt(row.length - 1 - i); }); }
  var LAMPS = [].concat.apply([], [[5, 12], [6, 18], [7, 30]].map(function (x) {
    var all = range(0, pow(x[0])).map(function (v) { return bits(v, x[0]); }).filter(function (row) { return odd(row).length === 1 && ones(row) >= 2; });
    return [].concat.apply([], ['0', '1'].map(function (b) { return spread(all.filter(function (row) { return row.charAt(odd(row)[0]) === b; }), x[1] / 2); }));
  }));
  kind('A1.2.1', {
    id: 'sides', q: 1, land: 1, form: 'Compare', tag: 'the side', keeps: 'the lamps, and which of them are on', list: LAMPS,
    make: function (r, row) {
      var n = row.length, back = turned(row), i = odd(row)[0], dark = row.charAt(i) === '0' ? i : n - 1 - i, lit = n - 1 - dark;
      var both = row.slice(0, dark) + '1' + row.slice(dark + 1), a = value(row), b = value(back), c = value(both);
      return {
        spec: { row: row },
        stem: [P('The back wall of a squash court is made of glass. A strip of ' + n + ' lamps on it shows in binary how many rallies have been played. A lamp that is on is a 1. The strip is meant for the spectators outside: for them, the lamp on the far left is worth the most. The players inside the court see the same lamps from behind.'),
          ROW(row.split('').map(function (x) { return x === '1' ? '\u25cf' : '\u25cb'; }), 'what the spectators see: \u25cf is on, \u25cb is off', 'letters')],
        parts: [
          part('Read from outside', [[num('rallies', a, [[b, 'Rallies: for the spectators, the biggest worth is on the left.'], [ones(row), 'Rallies: that is the number of lamps that are on. What is each of them worth?'], [value(flip(row)), 'Rallies: a lamp that is on is a 1, and a lamp that is off counts nothing.']])]],
            { why: 'The row is `' + row + '`: ' + sumOf(row) + '.' }),
          part('A player inside the court reads the strip, and also starts on the left.', [[
            words('the player sees, as 1s and 0s', [back], [[row, 'The player: that is what the spectators see. Which lamp is on the left from behind?'], [flip(row), 'The player: a lamp that is on is a 1, also from behind.'], [flip(back), 'The player: a lamp that is on is a 1, also from behind.'], [String(Number(back)), 'The player: keep the 0s in front. Each lamp has a place, also when it is off.']], back),
            num('the player reads the number', b, [[a, 'The number: that is what the spectators read.'], [ones(row), 'The number: that is how many lamps are on. What is each of them worth for the player?']])]],
            { why: 'From behind, the row is `' + back + '`: ' + sumOf(back) + '.' }),
          part('One more lamp goes on, and now both sides read the same number.', [[
            num('for the spectators, this lamp is worth', pow(n - 1 - dark), [[pow(n - 1 - lit), 'The lamp: that one is on already. Which lamp is its partner at the other end?'], [dark + 1, 'The lamp: that is its place. What is that place worth?'], [lit + 1, 'The lamp: that is a place. What is that place worth?']]),
            num('both sides read', c, [[a, 'Both sides: that is the number before the lamp goes on.'], [b, 'Both sides: that is the player’s number before the lamp goes on.']])]],
            { show: [TABLE(['', 'the row', 'number'], [['outside', '`' + both + '`', String(c)], ['inside', '`' + turned(both) + '`', String(value(turned(both)))]])],
              why: 'A row reads the same from both sides when every lamp is like its partner at the other end. One pair was not alike.' })
        ]
      };
    }
  });
  function sumOf(row) {   // 8 + 2 + 1 = 11, or 8 for a single 1
    var parts = range(0, row.length).filter(function (i) { return row.charAt(i) === '1'; }).map(function (i) { return pow(row.length - 1 - i); });
    return parts.length > 1 ? parts.map(nf).join(' + ') + ' = ' + nf(value(row)) : 'one place, worth ' + nf(value(row));
  }

  // ---------- question 2: a display with more places than the sensor has bits ----------
  // Each of the three sensors has 20 of the 60 questions, and each way to fill the empty places is the one to find in 15
  var SENSORS = [
    [6, 17, 45, 'A sensor on a rowing machine counts the strokes in a minute, and sends the number as 6 bits.'],
    [7, 35, 92, 'A sensor in the workshop of a violin maker measures how damp the air is, in percent. It sends the number as 7 bits.'],
    [5, 3, 29, 'A sensor on a canal boat counts the free seats, and sends the number as 5 bits.']];
  kind('A1.2.1', {
    id: 'fill', q: 2, land: 1, form: 'Predict', tag: 'the end', keeps: 'the bits that the sensor sends', list: range(0, 60),
    make: function (r, item) {
      var s = SENSORS[item % 3], k = 8 - s[0], f = pow(k), want = Math.floor(item / 3) % 4, some = r.sample(range(s[1], s[2] + 1), 3), n = some[0], m = some[1], y = some[2];
      var fills = k === 1 ? ['a 0 in front', 'a 0 behind', 'a 1 in front', 'a 1 behind'] : ['0s in front', '0s behind', '1s in front', '1s behind'];
      function shown(x, way) { return [x, x * f, x + 256 - pow(s[0]), x * f + f - 1][way]; }
      var third = shown(m, want);
      return {
        spec: { bits: s[0], first: bits(n, s[0]), then: bits(m, s[0]), third: third, behind: y * f },
        stem: [P(s[3] + ' The displays have room for 8 bits. So ' + (k === 1 ? 'one place stays' : k + ' places stay') + ' empty, and every maker of displays fills ' + (k === 1 ? 'it' : 'them') + ' in its own way.')],
        parts: [
          part('The sensor sends `' + bits(n, s[0]) + '`. Two displays fill up with ' + (k === 1 ? 'a 0' : '0s') + '.', [[
            num('with ' + fills[0] + ', the display shows', n, [[n * f, 'In front: does any bit that was there get another worth?'], [value(turned(bits(n, s[0]))), 'In front: the bit on the far right is worth 1.'], [ones(bits(n, s[0])), 'In front: that is the number of 1s. What is each of them worth?']]),
            num('with ' + fills[1] + ', the display shows', n * f, [[n, 'Behind: every bit that was there stands in a new place.'], [k > 1 ? n * 2 : null, 'Behind: that is one new place. There are more.'], [n * 10, 'Behind: a new place makes a number ten times as large in denary. And in binary?'], [n * k, 'Behind: what does one new place do to the number? Then do it again for the next one.']])]],
            { why: 'In front, a 0 adds nothing. Behind, ' + (k === 1 ? 'it moves every bit to a place worth twice as much: ' : 'each 0 moves every bit to a place worth twice as much: ') + n + ' \u00d7 ' + f + ' = ' + n * f + '.' }),
          part('Later the sensor sends `' + bits(m, s[0]) + '`, and the display of a third maker shows ' + third + '.', [[pick('this maker puts', fills, fills[want], fills.map(function (x, i) { return [x, 'Work out the number that the sensor has sent. Then try each way to fill the ' + (k === 1 ? 'empty place' : 'empty places') + '.']; }))]],
            { show: [TABLE(['', '8 bits', 'number'], fills.map(function (x, i) { return [x, '`' + bits(shown(m, i), 8) + '`', String(shown(m, i))]; }))], why: 'The sensor has sent ' + m + '.' }),
          part('On another day, a display that puts ' + fills[1] + ' shows ' + y * f + '.', [[num('the sensor has sent the number', y, [[y * f * f, 'The number: that is further away. Which way does the display change it?'], [y * f, 'The number: that is what the display shows.'], [k > 1 && y * f % 2 === 0 ? y * f / 2 : null, 'The number: that takes back one place. There are more.']])]],
            { why: nf(y * f) + ' \u00f7 ' + f + ' = ' + y + '.' })
        ]
      };
    }
  });

  // ---------- question 3: a count in hexadecimal goes up by one, and down by one ----------
  // After a 9 comes A, after an F the sign in front goes up, and before a 0 stands an F: each of them once in every question
  kind('A1.2.1', {
    id: 'next', q: 3, land: 1, form: 'Trace', tag: 'the value', keeps: 'one turn at a time', list: range(0, 60),
    make: function (r, item) {
      var a = 16 * (1 + item % 14) + 9, b = 16 * (1 + Math.floor(item / 4) % 14) + 15, c = 16 * r.pick(range(2, 16).filter(function (x) { return x !== Math.floor(b / 16) + 1; }));
      var from = 10 * r.int(1, 4) + r.int(0, 9), to = 10 * r.int(Math.floor(from / 10) + 1, 9) + r.int(0, 9);   // two counts without a letter: the eye takes them for denary
      var day = value4(String(to)) - value4(String(from)), asked = r.shuffle([a, b]);
      function blank(n) {
        var s = signs(n), up = signs(n + 1);
        return words('the count after ' + s, [up], n % 16 === 9 ? [[signs(n + 7), 'After ' + s + ': is 9 the last sign of this base?'], [s.charAt(0) + '10', 'After ' + s + ': ten has a sign of its own here.']] : [[s.charAt(0) + 'G', 'After ' + s + ': F is the last sign of this base. What happens in denary after a 9 on the right?'], [s.charAt(0) + '0', 'After ' + s + ': the sign on the right starts again. What about the other one?'], [s.charAt(0) + '10', 'After ' + s + ': F is the last sign of this base. What happens in denary after a 9 on the right?']], up);
      }
      return {
        spec: { after: asked.map(function (n) { return signs(n); }), before: signs(c), morning: String(from), evening: String(to) },
        stem: [P('A big wheel counts its turns. Its service screen shows the count in hexadecimal, and every turn adds 1.')],
        parts: [
          part('One turn later', [asked.map(blank)], { why: asked.map(function (n) { return 'After `' + signs(n) + '` (' + n + ') comes `' + signs(n + 1) + '` (' + (n + 1) + ').'; }).join(' ') }),
          part('One turn earlier', [[words('the count before ' + signs(c), [signs(c - 1)], [[signs(c - 7), 'Before ' + signs(c) + ': is 9 the biggest sign of this base?'], [signs(c + 1), 'Before ' + signs(c) + ': that is one turn later.'], [signs(c - 16), 'Before ' + signs(c) + ': that is sixteen turns earlier.']], signs(c - 1))]], { why: '`' + signs(c) + '` is ' + c + ', and `' + signs(c - 1) + '` is ' + (c - 1) + '.' }),
          part('In the morning the screen shows `' + from + '`, and in the evening `' + to + '`.', [[num('turns on this day', day, [[to - from, 'Turns: the two counts look like denary. In which base are they?'], [value4(String(to)), 'Turns: that is the count in the evening.']])]],
            { why: 'In denary the counts are ' + value4(String(from)) + ' and ' + value4(String(to)) + ': ' + value4(String(to)) + ' \u2212 ' + value4(String(from)) + ' = ' + day + '.' })
        ]
      };
    }
  });
  function value4(s) { return s.split('').reduce(function (n, x) { return 16 * n + SIGNS.indexOf(x); }, 0); }   // signs to a number

  // ---------- question 4: a pattern of holes for every bale ----------
  // The number of bales is a power of two in 30 of the 60, so that the pattern without a hole is missed, and it is not in 30.
  // Next year the tags need as many places as now in 20, one more in 20 and two more in 20
  function places(things) { var p = 0; while (pow(p) < things) p += 1; return p; }
  kind('A1.2.1', {
    id: 'tags', q: 4, land: 2, form: 'Zhng it', tag: 'the width', keeps: 'a pattern of its own for every bale', list: range(0, 60),
    make: function (r, item) {
      var exact = item % 2 === 0, more = Math.floor(item / 2) % 3, p = 3 + Math.floor(item / 6) % 5, n = exact ? pow(p) : r.int(pow(p - 1) + 2, pow(p) - 2);
      var now = places(n + 1), top = pow(now) - 1;   // without the pattern that has no hole
      var next = more === 0 ? r.int(n + 1, top) : more === 1 ? r.int(pow(now) + 1, pow(now + 1) - 2) : r.int(pow(now + 1) + 1, pow(now + 2) - 2), then = places(next + 1);
      return {
        spec: { bales: n, next: next },
        stem: [P('At a wool auction, every bale gets a tin tag, and no two tags are alike. A tag has a row of places, and each place either has a hole or has none. So a hand can read it in a dark store. All tags are equally long, and there are ' + n + ' bales.')],
        parts: [
          part('A pattern for every bale', [[
            num('places on a tag, at least', p, [[n, 'Places: one place is not one bale. How many patterns do two places give, and three?'], [p + 1, 'Places: that is more than it takes.'], [p - 1, 'Places: count the patterns that so many places give. Are there enough?'], [n / 2, 'Places: one place more gives twice as many patterns, and not two patterns more.']]),
            num('patterns that stay unused', pow(p) - n, [[pow(p), 'Unused: that is the number of all patterns.'], [pow(p) - 1 - n >= 0 ? pow(p) - 1 - n : null, 'Unused: the tag with no hole is a pattern too.']])]],
            { why: p + ' places give ' + pow(p) + ' patterns, and ' + (p - 1) + ' give only ' + pow(p - 1) + '.' }),
          part('A tag without any hole is taken for a piece of scrap. So this pattern is no longer used.', [[num('places on a tag, at least', now, [[p, 'Places: how many patterns are left now? Is there one for every bale?'], [p + 1, 'Places: how many patterns are left now? Are they too few?'], [n, 'Places: one place is not one bale.']])]],
            { why: p + ' places now give ' + (pow(p) - 1) + ' patterns. ' + (now > p ? 'That is one too few for ' + n + ' bales.' : 'That is enough for ' + n + ' bales.') }),
          part('Next year there are ' + nf(next) + ' bales. The tag without any hole is still not used.', [[num('places on a tag, at least', then, [[now, 'Next year: how many patterns do the tags of this year give?'], [now + 1, 'Next year: how many patterns does one place more or fewer give?'], [now + 2, 'Next year: that is more than it takes.'], [next - n + now, 'Next year: one more place does not mean one more bale.']])]],
            { why: then + ' places give ' + nf(pow(then)) + ' \u2212 1 = ' + nf(pow(then) - 1) + ' patterns' + (then > now ? ', and ' + (then - 1) + ' places give ' + nf(pow(then - 1) - 1) + '.' : ', as this year.') })
        ]
      };
    }
  });

  // ---------- question 5: the cut that starts at the wrong end ----------
  // The music box has 5, 6, 7, 9, 10 or 11 notes, each in 10 of the 60. The first sign is never a 0, so nobody has to ask if it is written
  function cut(row, left) {
    var out = [], i, first = left ? 4 : row.length % 4 || 4;
    for (i = 0; i < row.length; i = out.join('').length) out.push(row.slice(i, i === 0 ? first : i + 4));
    return out;
  }
  function inSigns(groups) { return groups.map(function (g) { return SIGNS.charAt(value(g)); }).join(''); }
  kind('A1.2.1', {
    id: 'cut', q: 5, land: 2, form: 'Sabo', bug: true, tag: 'the cut', keeps: 'the holes of one beat', list: range(0, 60),
    make: function (r, item) {
      var w = [5, 6, 7, 9, 10, 11][item % 6], row = until(function () {
        var x = bits(r.int(1, pow(w) - 1), w), g = cut(x);
        return value(g[0]) > 0 && ones(x) > 2 && ones(x) < w && inSigns(g) !== inSigns(cut(x, true)) && g.some(function (y) { return value(y) > 9; }) ? x : null;
      });
      var right = cut(row), wrong = cut(row, true), n = value(row), m = value4(inSigns(wrong)), even = r.pick([8, 12, 16, 20]), others = r.sample([10, 14, 15, 18, 22, 25, 30], 3), sizes = [even].concat(others).sort(function (a, b) { return a - b; });
      return {
        spec: { row: row, helper: inSigns(wrong), sizes: sizes },
        stem: [P('A music box plays a strip of card. Each beat on it is a row of ' + w + ' places, one for each note: a hole is a 1, and no hole is a 0. In the workshop, every beat is also written down in hexadecimal.'),
          ROW(row.split(''), 'one beat', 'letters'), P('A new helper cuts this row in fours from the left, and writes `' + inSigns(wrong) + '`.')],
        parts: [
          part('The right cut', [[words('the signs', [inSigns(right)], [[inSigns(wrong), 'The signs: that is what the helper wrote.'], [right.map(value).join(''), 'The signs: each group gets one sign, also from ten on.'], [turned(inSigns(right)), 'The signs: the group on the left stands first.'], [inSigns(cut(turned(row))), 'The signs: start the cut on the right, but read each group from the left.']], inSigns(right))]],
            { why: 'From the right, the groups are ' + right.map(function (g) { return '`' + g + '`'; }).join(', ') + '.' }),
          part('In denary', [[
            num('the row is worth', n, [[m, 'The row: that is what the helper’s signs are worth.'], [value(turned(row)), 'The row: the place on the far right is worth 1.']]),
            num('the helper’s signs are too big by', m - n, [[m, 'Too big by: that is what the helper’s signs are worth. How far is that from the right number?'], [n, 'Too big by: that is the right number.']])]],
            { why: 'The signs `' + inSigns(wrong) + '` stand for ' + nf(m) + ', and ' + nf(m) + ' \u2212 ' + nf(n) + ' = ' + nf(m - n) + '.' }),
          part('On some music boxes, the helper’s way to cut does no harm.', [[pick('such as on one with', sizes.map(function (x) { return x + ' notes'; }), even + ' notes', others.map(function (x) { return [x + ' notes', 'Cut a row of ' + x + ' from both ends. Do the cuts fall in the same places?']; }))]],
            { why: 'In a row of ' + even + ' places, the fours come out even. Then it makes no difference where the cut starts.' })
        ]
      };
    }
  });

  // ---------- question 6: from the signs back to the stops, with one sign hidden ----------
  // The hidden sign is the first one in 30 of the 60, and the second one in 30. One stop is remembered, or two where one is not enough
  function told(stops, row) {   // stop 6 was in and stop 7 was out, or: stops 6 and 7 were in
    var how = stops.map(function (i) { return row.charAt(i) === '1' ? 'out' : 'in'; });
    if (stops.length === 2 && how[0] === how[1]) return 'stops ' + (stops[0] + 1) + ' and ' + (stops[1] + 1) + ' were ' + how[0];
    return stops.map(function (i, at) { return 'stop ' + (i + 1) + ' was ' + how[at]; }).join(' and ');
  }
  kind('A1.2.1', {
    id: 'worn', q: 6, land: 2, form: 'Gostan', tag: 'the direction', keeps: 'eight stops, two signs', list: range(0, 60),
    make: function (r, item) {
      var first = item % 2 === 0, it = until(function () {
        var n = r.int(17, 254), row = bits(n, 8), at = first ? [0, 1, 2, 3] : [4, 5, 6, 7], under = at.map(function (i) { return row.charAt(i); }).join(''), k = ones(under), known = [];
        if (k < 1 || k > 3 || ones(row) - k < 1 || row.slice(0, 4) === row.slice(4)) return null;
        function fits() { return range(0, 16).map(function (v) { return bits(v, 4); }).filter(function (x) { return ones(x) === k && known.every(function (i) { return x.charAt(i) === under.charAt(i); }); }); }
        r.shuffle([0, 1, 2, 3]).some(function (i) { if (fits().length === 1) return true; known.push(i); return false; });
        return known.length <= 2 && known.length >= 1 ? { n: n, row: row, under: under, k: k, known: known.sort().map(function (i) { return at[i]; }) } : null;
      });
      var s = signs(it.n, 2), hidden = s.charAt(first ? 0 : 1), seen = s.charAt(first ? 1 : 0), out = ones(it.row);
      var others = range(0, 16).filter(function (v) { return ones(bits(v, 4)) === it.k && SIGNS.charAt(v) !== hidden; });
      return {
        spec: { shown: first ? '?' + seen : seen + '?', out: out, stops: it.known.map(function (i) { return [i + 1, it.row.charAt(i) === '1' ? 'out' : 'in']; }) },
        stem: [P('An organ has eight stops in a row. A stop is pulled out (1) or pushed in (0), and the one on the far left is worth the most. For every piece of music, the organist writes the row as two signs of hexadecimal. Now a drop of wax hides one of them.'),
          ROW(first ? ['?', seen] : [seen, '?'], 'the note of the organist', 'letters'),
          P('The organist still knows that ' + out + ' of the eight stops were out. Counted from the left, ' + told(it.known, it.row) + '.')],
        parts: [
          part('The four stops under the wax', [[
            num('stops that were out', it.k, [[out, 'Stops that were out: that is the number for all eight.'], [out - it.k, 'Stops that were out: that is the number for the other four.']]),
            words('the hidden sign', [hidden], others.map(function (v) { return [SIGNS.charAt(v), 'The hidden sign: that many stops could be out. But look again at the stops that the organist still knows.']; }).concat([[String(it.k), 'The hidden sign: that is how many stops were out. What is each of them worth?']]), hidden)]],
            { why: '`' + seen + '` is `' + bits(SIGNS.indexOf(seen), 4) + '`, with ' + (out - it.k) + ' out. So ' + it.k + ' of the other four ' + (it.k === 1 ? 'was' : 'were') + ' out, and only `' + it.under + '` fits what the organist knows.' }),
          part('The whole row', [[
            words('the eight stops, as 1s and 0s', [it.row], [[it.row.slice(4) + it.row.slice(0, 4), 'The eight stops: the first sign stands for the four on the left.'], [flip(it.row), 'The eight stops: a stop that is out is a 1.']], it.row),
            num('in denary', it.n, [[value(it.row.slice(4) + it.row.slice(0, 4)), 'In denary: the first sign counts sixteens.'], [value(it.row.slice(0, 4)) + value(it.row.slice(4)), 'In denary: the two signs are not worth the same. What does the first one count?']])]],
            { why: SIGNS.indexOf(s.charAt(0)) + ' \u00d7 16 + ' + SIGNS.indexOf(s.charAt(1)) + ' = ' + it.n + '.' })
        ]
      };
    }
  });

  // ---------- question 7: one number in three bases, and one report is wrong ----------
  // The mistake is in the binary report in 20 of the 60, in the denary one in 20 and in the hexadecimal one in 20
  var BASES = ['binary', 'denary', 'hexadecimal'];
  kind('A1.2.1', {
    id: 'odd', q: 7, land: 2, form: 'Translate', tag: 'the base', keeps: 'the lemons in the crate', list: range(0, 60),
    make: function (r, item) {
      var bad = item % 3, order = r.shuffle([0, 1, 2]), it = until(function () {
        var n = r.int(35, 249), row = bits(n, 8), i, x = row, m;
        if (bad === 0) { i = r.int(0, 6); x = row.slice(0, i) + row.charAt(i + 1) + row.charAt(i) + row.slice(i + 2); m = value(x); }                       // two neighbours have changed places
        else if (bad === 1) { if (n % 10 === 0) return null; m = Number(String(n).split('').reverse().join('')); if (r.bool() || n > 99) m = n + r.pick([-10, 10, -1, 1]); }   // two digits have changed places, or one is off by 1
        else { m = value4(turned(signs(n, 2))); if (r.bool()) m = n + r.pick([-16, 16, -1, 1]); }
        return m !== n && m > 20 && m < 256 && Math.abs(m - n) < 130 && signs(n).length === 2 && signs(m).length === 2 && /[A-F]/.test(signs(n) + signs(m)) ? { n: n, m: m } : null;
      });
      function say(v, base) { return base === 0 ? bits(v, 8) : base === 1 ? String(v) : signs(v); }
      var reports = order.map(function (b) { return say(b === bad ? it.m : it.n, b); }), robots = ['robot 1', 'robot 2', 'robot 3'], who = order.indexOf(bad), right = say(it.n, bad);
      return {
        spec: { reports: order.map(function (b, i) { return [BASES[b], reports[i]]; }) },
        stem: [P('Three robots count the lemons in the same crate, and each reports the number in a base of its own. Two of them are right. One has made a mistake.'),
          TABLE(['', 'base', 'says'], order.map(function (b, i) { return [robots[i], BASES[b], '`' + reports[i] + '`']; }))],
        parts: [
          part('The mistake', [[
            pick('it was made by', robots, robots[who], robots.map(function (x) { return [x, 'Write all three reports in denary. Which two agree?']; })),
            num('lemons too many or too few', Math.abs(it.m - it.n), [[it.m, 'Too many or too few: that is the whole number of the wrong report. How far is it from the right one?'], [it.n, 'Too many or too few: that is the right number. How far is the wrong one from it?']])]],
            { show: [TABLE(['', 'says', 'in denary'], order.map(function (b, i) { return [robots[i], '`' + reports[i] + '`', String(b === bad ? it.m : it.n)]; }))] }),
          part('What this robot should have said', [[words('in its own base', right.charAt(0) === '0' ? [right, String(Number(right))] : [right], [[reports[who], 'What it should have said: that is its wrong report.']].concat([0, 1, 2].filter(function (b) { return b !== bad; }).map(function (b) { return [say(it.n, b), 'What it should have said: that is the right number. Is it in the base of this robot?']; })), right)]],
            { why: it.n + ' is `' + bits(it.n, 8) + '` in binary and `' + signs(it.n) + '` in hexadecimal.' })
        ]
      };
    }
  });

  // ---------- question 10: the same two bytes, read from the other end ----------
  // The bytes that both programs read alike stand in each of the four places in 15 of the 60
  kind('A1.2.1', {
    id: 'swap', q: 10, land: 3, form: 'Why like that?', tag: 'the order', keeps: 'the two bytes in the file', list: range(0, 60),
    make: function (r, item) {
      var it = until(function () { var n = r.int(300, 2900), s = signs(n, 4); return n % 256 > 15 && s.slice(0, 2) !== s.slice(2) && s.slice(0, 2) !== turned(s.slice(2)) ? { n: n, s: s } : null; });
      var back = it.s.slice(2) + it.s.slice(0, 2), m = value4(back), same = r.int(1, 9), twin = '0' + same + '0' + same, a = r.pick(range(1, 10).filter(function (x) { return x !== same; }));
      var wrong = r.shuffle(['0' + a + a + '0', '00' + same + same, '0' + same + '0' + a]), sets = range(0, 4).map(function (i) { return i === item % 4 ? twin : wrong.pop(); });
      function pair(s) { return s.slice(0, 2) + ' ' + s.slice(2); }
      return {
        spec: { bytes: it.s, sets: sets },
        stem: [P('The instrument of a glider stores the height in metres as two bytes. The byte on the left counts 256s. For one moment of a flight, the file holds `' + pair(it.s) + '`. A program on a laptop takes the two bytes the other way round.')],
        parts: [
          part('What the program reads', [[words('the four signs', [back], [[it.s, 'The four signs: that is the order in the file.'], [turned(it.s), 'The four signs: the bytes change places. Does anything change inside a byte?'], [back.slice(0, 2) + turned(back.slice(2)), 'The four signs: the bytes change places. Does anything change inside a byte?']], pair(back))]],
            { why: 'Two signs are one byte. The bytes change places, and each byte stays as it is.' }),
          part('In metres', [[
            num('the glider was at', it.n, [[m, 'The glider: that is the height that the program shows.'], [value4(it.s.slice(0, 2)) + value4(it.s.slice(2)), 'The glider: the byte on the left counts 256s.']]),
            num('the program shows', m, [[it.n, 'The program: for the program, which byte counts 256s?'], [value4(it.s.slice(0, 2)) + value4(it.s.slice(2)), 'The program: one of the bytes counts 256s.']])]],
            { why: 'The glider: ' + value4(it.s.slice(0, 2)) + ' \u00d7 256 + ' + value4(it.s.slice(2)) + ' = ' + nf(it.n) + '. The program: ' + value4(it.s.slice(2)) + ' \u00d7 256 + ' + value4(it.s.slice(0, 2)) + ' = ' + nf(m) + '.' }),
          part('At one moment the program shows the right height all the same.', [[pick('the file then holds', sets.map(pair), pair(twin), sets.map(function (s) { return [pair(s), 'Let the two bytes change places. Is it still the same row of signs?']; }))]],
            { why: 'Both bytes are alike, so nobody can tell that they have changed places.' })
        ]
      };
    }
  });
});
