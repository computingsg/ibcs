/* The fresh questions of unit A1.2.2, Text, images, sound and video as binary. Only the page of this unit loads this script: see "Fresh questions" in site/README.md.
   This unit prints no code. tools/fresh/a1_0202.py answers each question again with code/desks.py, the model that the unit's pages were made from. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, seq = K.seq, words = K.words, P = K.P, TABLE = K.TABLE, ROW = K.ROW, nf = K.nf, range = K.range;
  K.listings('A1.2.2', {}, {});

  // ---------- bits and sizes ----------
  function pow(n) { return Math.pow(2, n); }
  function bits(n, wide) { return range(0, wide).map(function (i) { return Math.floor(n / pow(wide - 1 - i)) % 2; }).join(''); }
  function value(row) { return row.split('').reduce(function (n, b) { return 2 * n + Number(b); }, 0); }
  function ones(row) { return row.split('1').length - 1; }
  function flip(row) { return row.replace(/[01]/g, function (b) { return b === '1' ? '0' : '1'; }); }
  function bitsFor(things) { var b = 0; while (pow(b) < things) b += 1; return b; }   // the fewest bits that give so many things a pattern each
  function most(a) { return Math.max.apply(null, a); }
  function until(f) { var tries = 0, x; do { x = f(); tries += 1; if (tries > 60000) throw new Error('no question after 60,000 tries'); } while (!x); return x; }

  // ---------- question 1: one byte, read as a number, as a character and as dots ----------
  // The second byte is a small letter in 20 of the 60, a later capital letter in 10 and an earlier one in 30. So each byte is the louder one in 30
  kind('A1.2.2', {
    id: 'dots', q: 1, land: 1, form: 'Translate', tag: 'the desk', keeps: 'the bytes that the till sends', list: range(0, 60),
    make: function (r, item) {
      var way = item % 6, a = way < 3 ? r.int(66, 90) : r.int(65, 89), b = way < 3 ? r.int(65, a - 1) : way === 3 ? r.int(a + 1, 90) : r.int(97, 122);
      var A = bits(a, 8), B = bits(b, 8), letter = String.fromCharCode(b), BYTES = ['the first byte', 'the second byte', 'neither, they are alike'];
      return {
        spec: { first: A, letter: letter },
        stem: [P('The printer of a till takes every byte in one of two ways. In text mode it prints one character: in its list A is 65, B is 66 and so on, and a is 97. In picture mode it prints a line of eight dots: a 1 is a black dot, and a 0 is a white one.')],
        parts: [
          part('The byte `' + A + '` arrives.', [[
            num('as a number', a, [[value(A.split('').reverse().join('')), 'As a number: the bit on the far right is worth 1.'], [ones(A), 'As a number: that is how many 1s there are. What is each of them worth?']]),
            words('in text mode, the character', [String.fromCharCode(a)], [[String.fromCharCode(a + 1), 'The character: count again. Which number does A have?'], [String.fromCharCode(a - 1), 'The character: count again. Which number does A have?'], [String(a), 'The character: that is its number. Which sign has this number in the list?']], String.fromCharCode(a), true),
            num('in picture mode, black dots', ones(A), [[8 - ones(A), 'Black dots: which of the two signs is black?'], [8, 'Black dots: eight is the number of all the dots.']])]],
            { why: 'The 1s are worth ' + range(0, 8).filter(function (i) { return A.charAt(i) === '1'; }).map(function (i) { return pow(7 - i); }).join(' + ') + ' = ' + a + ', and ' + a + ' is ' + (a - 65) + ' after A.' }),
          part('Another byte prints the letter `' + letter + '` in text mode.', [[
            words('its eight bits', [B], [[bits(b > 96 ? b - 32 : b + 32, 8), 'Its eight bits: a small letter and a capital letter have different numbers.'], [flip(B), 'Its eight bits: a place whose worth counts gets a 1.'], [B.slice(1), 'Its eight bits: a byte has eight, also when the first one is 0.']], B),
            num('in picture mode, black dots', ones(B), [[8 - ones(B), 'Black dots of the letter: which of the two signs is black?']])]],
            { why: 'The letter `' + letter + '` is number ' + b + ' in the list' + (b === 97 || b === 65 ? '.' : b > 96 ? ', ' + (b - 97) + ' after a.' : ', ' + (b - 65) + ' after A.') }),
          part('The till sends both bytes to its loudspeaker as well. There a byte is a loudness, from 0 for silence up to 255.', [[pick('the louder one is', BYTES, BYTES[a > b ? 0 : 1], [[BYTES[a > b ? 1 : 0], 'Compare the two bytes as numbers.'], [BYTES[2], 'Compare the two bytes as numbers.']])]],
            { why: 'The first byte is ' + a + ', and the second is ' + b + '. Nothing in a byte says how it is meant to be read.' })
        ]
      };
    }
  });

  // ---------- question 2: a label stored as characters, or as a number ----------
  // As a number, the label takes 1, 2 or 3 bytes, 20 of the 60 each. It loses no 0 in 14 of them, and 1, 2 or 3 in the others
  kind('A1.2.2', {
    id: 'zeros', q: 2, land: 1, form: 'Compare', tag: 'the 7', keeps: 'the label on the bag', list: range(0, 60),
    make: function (r, item) {
      var bytes = 1 + item % 3, front = bytes === 1 ? 1 + Math.floor(item / 3) % 3 : Math.floor(item / 3) % 3, n = until(function () {
        var x = bytes === 1 ? r.int(102, 255) : bytes === 2 ? r.int(260, 9899) : r.int(66000, 98999), d = String(x).split('');
        return x % 10 && d[d.length - 2] !== d[d.length - 1] && (front + d.length <= 7) ? x : null;
      });
      var s = String(n), label = '000'.slice(0, front) + s, twin = (front === 0 ? '0' : front === 1 ? '00' : '0') + s, e = s.length;
      var wrong = [(front === 1 ? '0' : '') + s + '0', s.slice(0, 1) + '0' + s.slice(1), label.slice(0, -2) + s.charAt(e - 1) + s.charAt(e - 2)], sets = r.shuffle([twin].concat(wrong));
      return {
        spec: { label: label, labels: sets },
        stem: [P('A seed bank keeps every kind of seed in a bag with a number. The label of this bag says `' + label + '`. Program A stores the label sign by sign, as characters of 1 byte each. Program B stores it as one whole number, in as few whole bytes as that takes.')],
        parts: [
          part('Room in the memory', [[
            num('program A: bytes', label.length, [[bytes, 'Program A: that is enough for the number. But this program stores every sign.'], [s.length, 'Program A: is a 0 in front a sign as well?'], [8 * label.length, 'Program A: that is the number of bits.']]),
            num('program B: bytes', bytes, [[label.length, 'Program B: it does not store the signs one by one. How far does one byte count, and two?'], [bitsFor(n + 1), 'Program B: that is the number of bits. How many whole bytes are they?'], [s.length, 'Program B: it does not store the signs one by one. How far does one byte count, and two?'], [bytes - 1, 'Program B: how far do so many bytes count?'], [bytes + 1, 'Program B: would fewer bytes do as well?']])]],
            { why: nf(n) + ' needs ' + bitsFor(n + 1) + ' bits, and 8 bits are a byte.' }),
          part('Later, both programs print a new label from what they have stored.', [[
            words('program B prints', [s], [[label, front ? 'Program B prints: does a number know how many 0s stood in front of it?' : 'Program B prints: look again.'], [s.replace(/0/g, ''), 'Program B prints: a zero inside a number stays.']], s),
            num('signs that are missing on its label', front, [[label.length, 'Missing signs: that is the number of all the signs.'], [s.length, 'Missing signs: that is how many it prints.'], [label.split('0').length - 1, 'Missing signs: are all the 0s lost, also those inside?']])]],
            { why: 'A number has no 0s in front. Program B knows that the number is ' + nf(n) + ', and no more.' }),
          part('For program B, another label of the seed bank is the same as this one.', [[pick('it is the label', sets, twin, sets.map(function (x) { return [x, 'Read both labels as numbers. Are they equal?']; }))]],
            { why: 'Both are the number ' + nf(n) + '. Stored as characters, the two labels differ.' })
        ]
      };
    }
  });

  // ---------- question 3: a line of tiles without its width ----------
  // A capital letter, drawn with the strokes a (on top), then clockwise b to f, and g in the middle. In 30 of the 60 it is higher than
  // wide, so the smaller width is the right one, and in 30 it is wider than high. With the other width there is no letter to see
  var LETTERS = { L: 'def', U: 'bcdef', H: 'bcefg', C: 'adef', E: 'adefg', F: 'aefg', P: 'abefg' };
  function drawn(letter, w, h) {
    var mid = Math.floor((h - 1) / 2), has = function (x) { return LETTERS[letter].indexOf(x) >= 0; };
    return range(0, h).map(function (y) {
      return range(0, w).map(function (x) {
        return (has('a') && y === 0) || (has('g') && y === mid) || (has('d') && y === h - 1) || (x === 0 && has(y <= mid ? 'f' : 'e')) || (x === w - 1 && ((has('b') && y <= mid) || (has('c') && y >= mid))) ? '1' : '0';
      }).join('');
    });
  }
  function every(sizes) {   // the letters that can be drawn in these sizes. E, F and P need five rows
    return [].concat.apply([], sizes.map(function (z) { return (z[1] < 5 ? ['L', 'U', 'H', 'C'] : Object.keys(LETTERS)).map(function (x) { return [x, z[0], z[1]]; }); }));
  }
  function spread(list, n) { return range(0, n).map(function (i) { return list[Math.floor(i * list.length / n)]; }); }   // n items of a list, evenly spaced
  var MOSAICS = spread(every([[3, 5], [3, 7], [4, 5], [4, 7], [5, 6]]), 30).concat(spread(every([[5, 3], [6, 3], [7, 3], [8, 3], [5, 4], [7, 4], [6, 5]]), 30));
  kind('A1.2.2', {
    id: 'mosaic', q: 3, land: 1, form: 'Sabo', bug: true, tag: 'the width', keeps: 'the line of tiles', list: MOSAICS,
    make: function (r, item) {
      var letter = item[0], w = item[1], h = item[2], rows = drawn(letter, w, h), line = rows.join(''), n = w * h, a = Math.min(w, h), b = Math.max(w, h);
      var short = r.pick(range(4, 10).filter(function (x) { return n % x > 0 && n > x; })), rest = n % short, full = Math.floor(n / short);
      return {
        spec: { line: line, tries: [a, b], third: short },
        stem: [P('A tiler has a small mosaic as one line of ' + n + ' bits: a 1 is a coloured tile, and a 0 is a plain one. The tiles are laid row after row, each row from the left. But the note with the width has got lost.'), P('`' + line + '`')],
        parts: [
          part('The tiler tries ' + a + ' tiles in a row, and then ' + b + '.', [[
            num('rows, with ' + a + ' in a row', b, [[n - a, 'Rows with ' + a + ': how often does such a row fit into ' + n + ' tiles?']]),
            num('rows, with ' + b + ' in a row', a, [[n - b, 'Rows with ' + b + ': how often does such a row fit into ' + n + ' tiles?']])]], { why: a + ' \u00d7 ' + b + ' = ' + n + ', so both widths fill every row.' }),
          part('Only one of these widths shows a capital letter in the coloured tiles.', [[
            num('tiles in a row', w, [[h, 'Tiles in a row: lay out both widths on squared paper. Which one makes a letter?']]),
            words('the letter', [letter.toLowerCase()], Object.keys(LETTERS).filter(function (x) { return x !== letter; }).map(function (x) { return [x, 'The letter: lay the tiles row after row, and look again.']; }), letter)]],
            { show: [{ t: 'grid', rows: rows.map(function (x) { return x.replace(/1/g, '#').replace(/0/g, '.'); }) }], why: 'The bits are the same for every width. Only the width says where a new row begins.' }),
          part('A helper tries ' + short + ' in a row. Then the last row is not full.', [[num('tiles in the last row', rest, [[short - rest, 'The last row: that is how many are missing.'], [full, 'The last row: that is the number of full rows.'], [short, 'The last row: then it would be full.']])]],
            { why: full + (full === 1 ? ' row takes ' : ' rows take ') + full * short + ' tiles. ' + n + ' \u2212 ' + full * short + ' = ' + rest + '.' })
        ]
      };
    }
  });

  // ---------- question 4: more colours, with or without more bits ----------
  // The new colours need no more bits in 20 of the 60, one more in 20 and two more in 20
  var PANELS = [[32, 16], [40, 16], [48, 16], [64, 16], [32, 24], [48, 24], [64, 32], [80, 16]];
  kind('A1.2.2', {
    id: 'sign', q: 4, land: 2, form: 'Predict', tag: 'the bits for one mat', keeps: 'the lamps of the sign', list: range(0, 60),
    make: function (r, item) {
      var more = item % 3, size = r.pick(PANELS), lamps = size[0] * size[1], b1 = more === 0 ? r.int(2, 5) : r.int(1, 4), b2 = b1 + more;
      var c1 = b1 === 1 ? 2 : r.int(pow(b1 - 1) + 1, pow(b1) - (more ? 0 : 1)), c2 = more === 0 ? r.int(c1 + 1, pow(b1)) : r.int(pow(b2 - 1) + 1, pow(b2));
      return {
        spec: { size: size, first: c1, then: c2 },
        stem: [P('The sign on a food truck has ' + size[0] + ' by ' + size[1] + ' lamps. For every lamp, the same number of bits says which colour it shows, and dark counts as a colour too.')],
        parts: [
          part('At first, a lamp can show ' + c1 + ' colours.', [[
            num('bits for one lamp, at least', b1, [[c1, 'Bits for one lamp: two bits have more than two patterns. How many do they have?'], [b1 + 1, 'Bits for one lamp: that is more than it takes.'], [b1 - 1, 'Bits for one lamp: count the patterns that so many bits have. Are there enough?']]),
            num('bytes for one picture', lamps * b1 / 8, [[lamps * b1, 'One picture: that is the number of bits.'], [lamps * c1 / 8, 'One picture: each lamp takes its bits once, and not once for each colour.'], [b1 > 1 ? lamps / 8 : null, 'One picture: that is one bit for each lamp.']])]],
            { why: nf(size[0]) + ' \u00d7 ' + size[1] + ' \u00d7 ' + b1 + ' = ' + nf(lamps * b1) + ' bits, and ' + nf(lamps * b1) + ' \u00f7 8 = ' + nf(lamps * b1 / 8) + '.' }),
          part('Now the cook wants ' + c2 + ' colours.', [[
            num('bits for one lamp, at least', b2, [[c2, 'Bits with the new colours: two bits have more than two patterns. How many do they have?'], [b2 + 1, 'Bits with the new colours: that is more than it takes.'], [b1, 'Bits with the new colours: how many patterns do the old bits have?'], [b1 + c2 - c1, 'Bits with the new colours: does every new colour need a bit of its own?']]),
            num('more bytes for one picture than before', lamps * more / 8, [[lamps * b2 / 8, 'More bytes: that is the whole picture. How much is new?'], [lamps * more, 'More bytes: that is the number of bits.'], [lamps * (c2 - c1) / 8, 'More bytes: count the new bits of each lamp, and not the new colours.'], [lamps / 8, 'More bytes: has each lamp one more bit now? Count its bits before and after.']])]],
            { why: b2 + ' ' + (b2 === 1 ? 'bit has ' : 'bits have ') + pow(b2) + ' patterns. ' + (more === 0 ? 'So the bits from before are enough.' : 'With ' + (b2 - 1) + ' there are only ' + pow(b2 - 1) + '.') }),
          part('From now on, the number of bits for a lamp stays as it is.', [[num('colours that could still be added', pow(b2) - c2, [[pow(b2), 'Still to add: that is the number of all patterns.'], [pow(b2 + 1) - c2, 'Still to add: that is with one bit more for each lamp.']])]],
            { why: pow(b2) + ' \u2212 ' + c2 + ' = ' + (pow(b2) - c2) + '.' })
        ]
      };
    }
  });

  // ---------- question 5: what the samples catch ----------
  // The loudest sample is as loud as the drum really was in 20 of the 60, 1 to 3 too low in 20, and 4 or more too low in 20
  var ORDINAL = { 2: 'second', 3: 'third', 4: 'fourth' };
  kind('A1.2.2', {
    id: 'level', q: 5, land: 2, form: 'Trace', tag: 'the samples', keeps: 'the same hits on the drum', list: range(0, 60),
    make: function (r, item) {
      var want = item % 3, top = Math.floor(item / 3) % 2 ? 9 : 7, step = 2 + Math.floor(item / 6) % 3, deep = top === 7 ? 3 : 4, all = until(function () {
        var a = range(0, 12).map(function () { return r.int(0, 2); });
        r.sample(range(1, 10), 3).forEach(function (at) { a[at] = r.int(3, top); a[at + 1] = Math.max(a[at + 1], Math.floor(a[at] / 2)); });
        var some = a.filter(function (x, i) { return i % step === 0; }), gap = most(a) - most(some);
        return most(a) > top / 2 && most(some) > 0 && a.filter(function (x) { return x === most(a); }).length === 1 && (want === 0 ? gap === 0 : want === 1 ? gap >= 1 && gap <= 3 : gap >= 4) ? a : null;
      });
      var some = all.filter(function (x, i) { return i % step === 0; }), k = some.length;
      return {
        spec: { levels: all, every: step, top: top },
        stem: [P('At a sound check, somebody hits a drum. The row shows how loud the drum really is, tenth of a second by tenth of a second, on a scale from 0 to ' + top + '.'), ROW(all, 'the drum', 'letters'),
          P('A recorder does not catch all of it. It takes the first number of the row, and then every ' + ORDINAL[step] + ' number after it.')],
        parts: [
          part('What the recorder stores', [[seq('the samples', some, [[all.filter(function (x, i) { return i % step === step - 1; }), 'The samples: the first number of the row is one of them.'], [all.slice(0, k), 'The samples: the recorder does not take all the numbers.'], [all.filter(function (x, i) { return i % (step + 1) === 0; }), 'The samples: from one sample to the next, count again.']])]],
            { why: 'There ' + (step === 2 ? 'is 1 number' : 'are ' + (step - 1) + ' numbers') + ' between two samples, and the recorder knows nothing of ' + (step === 2 ? 'it' : 'them') + '.' }),
          part('The loudest hit', [[
            num('the loudest sample', most(some), [[most(all), 'The loudest sample: does the recorder take this number?']]),
            num('the drum was really louder by', most(all) - most(some), [[most(all), 'Really louder by: that is the loudest level itself.'], [most(some), 'Really louder by: that is the loudest sample.']])]],
            { why: 'In truth the loudest level is ' + most(all) + '. ' + (most(all) === most(some) ? 'The recorder happens to measure at that moment.' : 'It falls between two samples.') }),
          part('Every sample gets the same number of bits, and any level from 0 to ' + top + ' must fit.', [[
            num('bits for one sample, at least', deep, [[top, 'Bits for one sample: how many patterns do so many bits have?'], [deep + 1, 'Bits for one sample: that is more than it takes.'], [deep - 1, 'Bits for one sample: count the levels, and do not forget 0.']]),
            num('bits for all the samples', k * deep, [[12 * deep, 'All the samples: that is the whole row. How many numbers does the recorder take?'], [k * top, 'All the samples: how many bits does one sample take?'], [k, 'All the samples: that is how many samples there are.']])]],
            { why: top + 1 + ' levels need ' + deep + ' bits, and ' + k + ' \u00d7 ' + deep + ' = ' + k * deep + '.' })
        ]
      };
    }
  });

  // ---------- question 7: one number goes down until the sound fits ----------
  // Each of the three numbers goes down in 20 of the 60, and the question asks what is lost with it
  var LOST = ['quick changes, such as high tones', 'small differences in loudness', 'the end of the announcement'], LESS = ['fewer samples a second', 'fewer bits for each sample', 'fewer seconds'];
  kind('A1.2.2', {
    id: 'fit', q: 7, land: 2, form: 'Like that also can?', tag: 'one number of the sound', keeps: 'the announcement', list: range(0, 60),
    make: function (r, item) {
      var it = until(function () {
        var rate = r.pick([4000, 5000, 6000, 8000, 10000]), deep = r.pick([8, 10, 12, 16]), time = r.int(5, 12), all = rate * deep * time, limit = 50 * r.int(20, 180) * deep * time;
        return all < 1000000 && limit % 10000 === 0 && limit > 0.45 * all && limit < 0.92 * all && Math.floor(limit / rate / time) >= 3 ? { rate: rate, deep: deep, time: time, all: all, limit: limit } : null;
      });
      var way = item % 3, rate = it.limit / it.deep / it.time, deep = Math.floor(it.limit / it.rate / it.time), time = Math.floor(it.limit / it.rate / it.deep), over = it.all - it.limit;
      return {
        spec: { rate: it.rate, bits: it.deep, seconds: it.time, limit: it.limit, less: LESS[way] },
        stem: [P('The station of a model railway plays one announcement from a small chip. It lasts ' + it.time + ' seconds, and it was recorded with ' + nf(it.rate) + ' samples a second and ' + it.deep + ' bits for each sample. The chip holds ' + nf(it.limit) + ' bits.')],
        parts: [
          part('As it was recorded', [[num('bits in all', it.all, [[it.rate * it.deep, 'Bits in all: that is one second.'], [it.rate * it.time, 'Bits in all: that is the number of samples.'], [it.all / 8, 'Bits in all: that is the number of bytes.']])]],
            { why: nf(it.rate) + ' \u00d7 ' + it.deep + ' \u00d7 ' + it.time + ' = ' + nf(it.all) + ', and that is ' + nf(over) + ' too many.' }),
          part('So that it fits, one of the three numbers goes down, and the other two stay. Find the biggest whole number that fits, for each of the three ways.', [
            { f: [num('samples a second', rate, [[it.rate, 'Samples a second: that is how it was recorded.'], [it.limit / it.deep, 'Samples a second: that is the number of samples in all the seconds.'], [it.limit / it.time, 'Samples a second: that is the number of bits in a second.']])], why: nf(it.limit) + ' \u00f7 (' + it.deep + ' \u00d7 ' + it.time + ') = ' + nf(rate) + '.' },
            { f: [num('or bits for each sample', deep, [[it.deep, 'Bits for each sample: that is how it was recorded.'], [deep + 1, 'Bits for each sample: multiply again. Is it still too much?'], [deep - 1, 'Bits for each sample: would one more still fit?']])], why: 'With ' + deep + ' bits the chip has to hold ' + nf(it.rate * deep * it.time) + ', and with ' + (deep + 1) + ' it would be ' + nf(it.rate * (deep + 1) * it.time) + '.' },
            { f: [num('or seconds', time, [[it.time, 'Seconds: that is how long it lasts now.'], [time + 1, 'Seconds: multiply again. Is it still too much?'], [time - 1, 'Seconds: would one more still fit?']])], why: 'One second takes ' + nf(it.rate * it.deep) + ' bits. ' + (time * it.rate * it.deep === it.limit ? time + ' of them fill the chip.' : time + ' of them fit, and ' + (time + 1) + ' do not.') }]),
          part('The owner chooses ' + LESS[way] + '.', [[pick('this gets lost', LOST, LOST[way], LOST.map(function (x, i) { return [x, ['That is what goes when the samples lie further apart.', 'That is what goes when there are fewer levels to choose from.', 'That is what goes when the recording is cut off.'][i]]; }))]],
            { why: ['Nobody knows what happens between two samples, and now they lie further apart.', 'With fewer bits there are fewer levels, so levels that were different become the same.', 'What is left sounds as before, but it stops too early.'][way] })
        ]
      };
    }
  });

  // ---------- question 9: names of cities in their own scripts, and not enough bytes ----------
  // After the cut, 0, 1 or 2 bytes of a broken character are left over, 20 of the 60 each. In every question one name of three is too long
  var TWO = [['Athens', 'Αθήνα'], ['Kalamata', 'Καλαμάτα'], ['Patras', 'Πάτρα'], ['Sofia', 'София'], ['Plovdiv', 'Пловдив'], ['Belgrade', 'Београд'], ['Darkhan', 'Дархан'], ['Almaty', 'Алматы'], ['Bishkek', 'Бишкек'], ['Yerevan', 'Երևան'], ['Gyumri', 'Գյումրի'], ['Heraklion', 'Ηράκλειο'], ['Skopje', 'Скопје']];
  var THREE = [['Tokyo', '東京'], ['Kagoshima', '鹿児島'], ['Nagoya', '名古屋'], ['Harbin', '哈尔滨'], ['Seoul', '서울'], ['Seogwipo', '서귀포'], ['Tbilisi', 'თბილისი'], ['Batumi', 'ბათუმი'], ['Kutaisi', 'ქუთაისი'], ['Gondar', 'ጎንደር'], ['Qiqihar', '齐齐哈尔']];
  var ONE = [['Valletta', 'Valletta'], ['Nairobi', 'Nairobi'], ['Wellington', 'Wellington'], ['Montevideo', 'Montevideo'], ['Jakarta', 'Jakarta'], ['Lisbon', 'Lisboa'], ['Rome', 'Roma'], ['Ljubljana', 'Ljubljana'], ['Kuching', 'Kuching']];
  function each(x) { return TWO.indexOf(x) >= 0 ? 2 : THREE.indexOf(x) >= 0 ? 3 : 1; }
  kind('A1.2.2', {
    id: 'city', q: 9, land: 3, form: 'Can or not?', tag: 'the script', keeps: 'one app, one rule for all scripts', list: range(0, 60),
    make: function (r, item) {
      var left = item % 3, it = until(function () {
        var three = r.shuffle([r.pick(ONE), r.pick(TWO), r.pick(THREE)]), size = three.map(function (x) { return x[1].length * each(x); }), room = r.int(7, 20);
        var long = range(0, 3).filter(function (i) { return size[i] > room; });
        return long.length === 1 && each(three[long[0]]) > 1 && room % each(three[long[0]]) === left ? { three: three, size: size, room: room, long: long[0] } : null;
      });
      var cities = it.three.map(function (x) { return x[0]; }), bad = it.three[it.long], e = each(bad), whole = Math.floor(it.room / e);
      return {
        spec: { names: it.three, room: it.room },
        stem: [P('An app for travellers keeps the name of every city in its own script, in UTF-8. For each name there is room for ' + it.room + ' bytes. What does not fit is cut off. In the table, the name that is kept stands after the English one.'),
          TABLE(['city', 'characters', 'bytes for each'], it.three.map(function (x) { return [x[0] + ': ' + x[1], String(x[1].length), String(each(x))]; }))],
        parts: [
          part('The size of each name, in bytes', [it.three.map(function (x, i) { return num(x[0], it.size[i], [[each(x) > 1 ? x[1].length : null, x[0] + ': that is the number of characters. How many bytes does each of them take?'], [8 * it.size[i], x[0] + ': that is the number of bits.']]); })],
            { why: it.three.map(function (x, i) { return x[0] + ': ' + x[1].length + ' \u00d7 ' + each(x) + ' = ' + it.size[i] + '.'; }).join(' ') }),
          part('One of the names is too long, and the app cuts it off after ' + it.room + ' bytes.', [[
            pick('it is the name of', cities, bad[0], cities.map(function (x) { return [x, 'Compare the size of each name with the room.']; })),
            num('whole characters that stay', whole, [[it.room, 'Whole characters: that is the number of bytes.'], [bad[1].length, 'Whole characters: that is the whole name.'], [whole + 1, 'Whole characters: does the last one fit with all its bytes?'], [it.size[it.long] - it.room, 'Whole characters: that is how many bytes are cut off.']]),
            num('bytes at the end that are no whole character', left, [[e, 'Bytes at the end: then they would be a whole character.'], [e - left, 'Bytes at the end: that is how many are missing to make a whole one.']])]],
            { why: it.room + ' \u00f7 ' + e + ' is ' + (left ? whole + ', and ' + (left === 1 ? '1 byte is' : left + ' bytes are') + ' left over. A reader of UTF-8 cannot make a character of ' + (left === 1 ? 'it' : 'them') + '.' : whole + ', with nothing left over. So the name is cut between two characters.') })
        ]
      };
    }
  });

  // ---------- question 10: a moving picture that is too big ----------
  // With half the width and half the height, it fits in 30 of the 60
  kind('A1.2.2', {
    id: 'watch', q: 10, land: 3, form: 'Zhng it', tag: 'a real sticker, and its limit', keeps: 'multiply, then compare', list: range(0, 60),
    make: function (r, item) {
      var fits = item % 2 === 0, FIT = ['it fits', 'it does not fit'], it = until(function () {
        var side = r.pick([160, 200, 240, 280, 320, 360, 400]), tall = r.pick([side, side + 40, side + 80]), bytes = r.pick([2, 3]), n = r.int(6, 30), one = side * tall * bytes, kb = 100 * r.int(2, 30), room = 1000 * kb;
        var small = one * n / 4;
        return one * n < 10000000 && one * n > 1.5 * room && room > 1.2 * one && room % one !== 0 && (fits ? small <= 0.96 * room && small > 0.5 * room : small >= 1.04 * room && small < 2 * room) ? { w: side, h: tall, b: bytes, n: n, one: one, room: room, kb: kb } : null;
      });
      var all = it.one * it.n, small = all / 4, some = Math.floor(it.room / it.one);
      return {
        spec: { size: [it.w, it.h], bytes: it.b, pictures: it.n, room: it.room },
        stem: [P('A moving face for a smart watch is a short film without sound. It has ' + it.n + ' pictures of ' + it.w + ' by ' + it.h + ' pixels, with ' + it.b + ' bytes for each pixel. Nothing is compressed. The watch has room for ' + nf(it.kb) + ' kB, and 1 kB is 1,000 bytes.')],
        parts: [
          part('As it was made', [[
            num('bytes for one picture', it.one, [[it.w * it.h, 'One picture: that is the number of pixels.'], [8 * it.one, 'One picture: that is the number of bits.']]),
            num('bytes for the whole face', all, [[it.w * it.h * it.n, 'The whole face: how many bytes does each pixel take?'], [it.one, 'The whole face: that is one picture.']])]],
            { why: it.w + ' \u00d7 ' + it.h + ' \u00d7 ' + it.b + ' = ' + nf(it.one) + ', and ' + nf(it.one) + ' \u00d7 ' + it.n + ' = ' + nf(all) + '.' }),
          part('The pictures keep their size, and some of them are left out.', [[num('pictures that fit, at most', some, [[some + 1, 'Pictures that fit: does the last one fit as a whole?'], [it.n, 'Pictures that fit: that is how many there are now.'], [it.n - some, 'Pictures that fit: that is how many are left out.']])]],
            { why: some + (some === 1 ? ' picture takes ' : ' pictures take ') + nf(some * it.one) + ' bytes, and ' + (some + 1) + ' would take ' + nf((some + 1) * it.one) + '.' }),
          part('All ' + it.n + ' pictures stay, but each gets half the width and half the height.', [[
            num('bytes for this face', small, [[all / 2, 'This face: that is with half the width only.'], [small / it.n, 'This face: that is one picture.'], [all, 'This face: that is the old size.']]),
            pick('on the watch', FIT, FIT[fits ? 0 : 1], FIT.map(function (x) { return [x, 'On the watch: compare this face with the room, both in bytes.']; }))]],
            { why: it.w / 2 + ' \u00d7 ' + it.h / 2 + ' \u00d7 ' + it.b + ' \u00d7 ' + it.n + ' = ' + nf(small) + '. Half the sides make a quarter of the pixels.' })
        ]
      };
    }
  });
});
