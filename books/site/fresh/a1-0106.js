/* The fresh questions of flat A1.1.6, Pipelining. Only the page of this flat loads this script: see "Fresh questions" in site/README.md.
   This flat prints no code. tools/fresh/a1_0106.py answers each question again with code/relay.py, the model that the flat's pages were made from. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, seq = K.seq, P = K.P, TABLE = K.TABLE, range = K.range;
  K.listings('A1.1.6', {}, {});

  // ---------- the relay, whistle by whistle ----------
  // row: the buckets in their order. o.lengths: whistles at each station. o.room: buckets that fit at each station. o.needs: { bucket: [the buckets whose marks its card needs] }.
  // o.turn: the bucket whose card sends the lane to the row o.other, which is known when it is poured. Gives back a row for each bucket: the whistle at which it is done,
  // and its cells { whistle: a station from 0 to 3, '.' for a wait, 'x' when it is poured out }
  function play(row, o) {
    o = o || {};
    var lengths = o.lengths || [1, 1, 1, 1], room = o.room || [1, 1, 1, 1], needs = o.needs || {}, queue = row.slice(), lane = [], all = [], marks = {}, w = 0;
    function at(place) { return lane.filter(function (b) { return b.place === place; }).length; }
    while (queue.length || lane.length) {
      w += 1;
      lane.forEach(function (b) {   // the front one moves first, so the place that it leaves is free for the next
        if (b.left > 0) return;
        var there = b.place + 1, unread = there === 1 && (needs[b.name] || []).some(function (n) { return !(marks[n] < w); });
        if (at(there) < room[there] && !unread) { b.place = there; b.left = lengths[there]; }
      });
      while (queue.length && at(0) < room[0]) { var b = { name: queue.shift(), place: 0, left: lengths[0], cells: {}, done: null }; lane.push(b); all.push(b); }
      var turned = -1;
      lane.forEach(function (b, i) {
        b.cells[w] = b.left > 0 ? b.place : '.';
        b.left = Math.max(0, b.left - 1);
        if (b.left === 0 && b.place === 3) b.done = marks[b.name] = w;
        if (b.left === 0 && b.place === 2 && b.name === o.turn && turned < 0) turned = i;
      });
      if (turned >= 0) { lane.slice(turned + 1).forEach(function (b) { b.cells[w + 1] = 'x'; }); lane = lane.slice(0, turned + 1); queue = o.other.slice(); o = { lengths: lengths, room: room, needs: needs }; }
      lane = lane.filter(function (b) { return b.done == null; });
    }
    return all;
  }
  function named(rows, name) { return rows.filter(function (b) { return b.name === name; })[0]; }
  function end(rows) { return Math.max.apply(null, rows.map(function (b) { return b.done || 0; })); }
  // the whistles at which a bucket is worked on, station by station
  function worked(b) { return Object.keys(b.cells).filter(function (w) { return typeof b.cells[w] === 'number'; }).map(Number).sort(function (x, y) { return x - y; }); }
  function GRID(rows, says, first, cap, label) {
    var wide = Math.max.apply(null, rows.map(function (b) { return Math.max.apply(null, Object.keys(b.cells).map(Number)); })), all = range(1, wide + 1);
    return TABLE([first].concat(all.map(String)), rows.map(function (b) {
      return [label ? label(b.name) : String(b.name)].concat(all.map(function (w) { var c = b.cells[w]; return c == null ? '' : c === '.' ? '\u00b7' : c === 'x' ? '\u00d7' : says.charAt(c); }));
    }), cap);
  }

  // ---------- question 3: two rounds, and in each of them one card needs an earlier mark ----------
  // FAR: how many places the nearest mark that the card needs is ahead of it, in round 1 and in round 2. 1 place ahead costs two whistles, 2 places one, 3 or more none.
  // Of the 60, round 2 ends before round 1 in 20, at the same whistle in 20 and after it in 20. In 24 the card of round 2 needs two marks, and the later one decides
  var FAR = [[[1, 2], [1, 3], [2, 3]], [[1, 1], [2, 2], [1, 1], [2, 2], [3, 3]], [[2, 1], [3, 1], [3, 2]]];
  var ONE = ['up to the mark of bucket {a}', 'up to twice the mark of bucket {a}', 'up to half the mark of bucket {a}', '1 cm above the mark of bucket {a}', '1 cm below the mark of bucket {a}'];
  var TWO = ['halfway between the marks of buckets {a} and {b}', 'up to the higher of the marks of buckets {a} and {b}', 'up to the lower of the marks of buckets {a} and {b}'];
  var ENDS = ['earlier than round 1', 'at the same whistle', 'later than round 1'];
  kind('A1.1.6', {
    id: 'wait', q: 3, land: 1, form: 'Compare', tag: 'one card', keeps: 'four stations, a whistle each', list: range(0, 60),
    make: function (r, item) {
      var far = FAR[item % 3], pair = far[Math.floor(item / 3) % far.length], two = item % 5 === 1 || item % 5 === 3, n, c, d, a, b, ok, tries = 0;
      do {
        n = r.int(4, 7); c = r.int(2, n - 1); d = r.int(2, n);
        a = c - (pair[0] === 3 ? r.int(3, 4) : pair[0]); b = d - (pair[1] === 3 ? r.int(3, 4) : pair[1]);
        ok = a >= 1 && b >= (two ? 2 : 1) && (c !== d || pair[0] !== pair[1]) && (c !== 2 || n > 4);
        tries += 1; if (tries > 60000) throw new Error('no two rounds');
      } while (!ok);
      var marks = two ? [r.int(1, b - 1), b] : [b], needs1 = {}, needs2 = {};
      needs1[c] = [a]; needs2[d] = marks;
      var one = play(range(1, n + 1), { needs: needs1 }), other = play(range(1, n + 1), { needs: needs2 }), e1 = end(one), e2 = end(other), w1 = e1 - n - 3, w2 = e2 - n - 3;
      var mine = worked(named(one, c)), next = worked(named(one, c + 1)), right = ENDS[e2 < e1 ? 0 : e2 === e1 ? 1 : 2];
      var says1 = r.pick(ONE).replace('{a}', a), says2 = (two ? r.pick(TWO).replace('{b}', b).replace('{a}', marks[0]) : r.pick(ONE).replace('{a}', b));
      function on(x) { return x + 3; }   // the whistle at which the mark of bucket x goes on the board
      function why(card, mark, wait, both) {
        return (both ? 'Card ' + card + ' needs both marks, and the later one is the mark of bucket ' + mark + '. It' : 'The mark of bucket ' + mark) + ' goes on the board at whistle ' + on(mark) + ', so the card can be read from whistle ' + (on(mark) + 1) + ' on. '
          + (wait ? 'Until then bucket ' + card + ' waits at the tap' + (card < n ? ', and bucket ' + (card + 1) + ' cannot be filled.' : '.') : 'Bucket ' + card + ' gets there at whistle ' + (card + 1) + ', so it does not wait.');
      }
      function plus(from, k) { return [from, from + 1 + k, from + 2 + k, from + 3 + k]; }
      return {
        spec: { n: n, one: { card: c, needs: [a] }, two: { card: d, needs: marks } },
        stem: [
          P('Two rounds of ' + n + ' buckets go through the four stations, one whistle at each. ' + (two ? 'In round 1 one card names a mark, and in round 2 one card names two. A card can be read only if every mark that it names went on the board at an earlier whistle.'
            : 'In each round one card names the mark of another bucket. It can be read only if that mark went on the board at an earlier whistle.') + ' A bucket that waits stays where it is and blocks that station.'),
          TABLE(['', 'the card of', 'says'], [['round 1', 'bucket ' + c, '\u201c' + says1 + '\u201d'], ['round 2', 'bucket ' + d, '\u201c' + says2 + '\u201d']])
        ],
        parts: [
          part('Round 1. For each bucket, type the whistles of its four stations: fill, read, pour, chalk.', [
            [seq('bucket ' + c, mine, [
              [plus(c, 0), 'Bucket ' + c + ': which mark does its card need, and when is it on the board?'],
              w1 ? [plus(c, w1 - 1), 'Bucket ' + c + ': the mark must be on the board at an earlier whistle.'] : null,
              [plus(c, w1 + 1), 'Bucket ' + c + ': at which whistle does the mark of bucket ' + a + ' go on the board?'],
              [plus(c + w1, 0), 'Bucket ' + c + ': is the tap free at whistle ' + c + '? Then where does the bucket wait?'],
              [plus(c, 2), 'Bucket ' + c + ': at which whistle does the mark of bucket ' + a + ' go on the board?']])],
            [seq('bucket ' + (c + 1), next, [
              [plus(c + 1, 0), 'Bucket ' + (c + 1) + ': which bucket stands at the tap at whistle ' + (c + 1) + '?'],
              [plus(c + 1, w1), 'Bucket ' + (c + 1) + ': which bucket stands at the tap at whistle ' + (c + 1) + '?'],
              [plus(c + w1 + 2, 0), 'Bucket ' + (c + 1) + ': the tap is free as soon as bucket ' + c + ' goes to the reading station. Which whistle is that?'],
              [plus(c + w1, 0), 'Bucket ' + (c + 1) + ': which bucket stands at the tap at that whistle?']])]
          ], { show: [GRID(one, 'FRPC', 'whistle', 'round 1: a row for each bucket')], why: why(c, a, w1) }),
          part('Round 2', [
            [num('whistles that bucket ' + d + ' waits', w2, [
              two && on(marks[0]) >= d + 1 ? [on(marks[0]) - d, 'Bucket ' + d + ': its card names two marks. Is the other one on the board by then?'] : two ? [0, 'Bucket ' + d + ': its card names two marks. When is each of them on the board?'] : null,
              [0, 'Bucket ' + d + ': when is the mark on the board, and when would the card be read without a wait?'],
              [w2 + 1, 'Bucket ' + d + ': at which whistle is the mark chalked? Count from the whistle after the tap.'],
              [w2 - 1, 'Bucket ' + d + ': can the card be read at the whistle at which the mark is chalked?'],
              [2, 'Bucket ' + d + ': how many places ahead of it is the bucket whose mark it needs?']]),
             num('all ' + n + ' buckets are done at whistle', e2, [
              [n + 3, 'All done: does any bucket wait in round 2?'],
              [n + w2, 'All done: at that whistle the last bucket is filled. Is it done?'],
              d < n ? [d + 3 + w2, 'All done: that is bucket ' + d + '. Is it the last one?'] : null,
              [e2 + 1, 'All done: count the whistles of waiting again.'], [n + 4, 'All done: does any bucket wait in round 2, and for how long?'], [n + 5, 'All done: does any bucket wait in round 2, and for how long?'],
              [4 * n, 'All done: that is one bucket at a time.']])],
            [pick('round 2 ends', ENDS, right, ENDS.map(function (x) { return [x, 'When is the last bucket of round 1 done? Go on from your last row of round 1.']; }))]
          ], { show: [GRID(other, 'FRPC', 'whistle', 'round 2: a row for each bucket')], why: why(d, b, w2, two) + (e1 === e2 ? ' Both rounds end at whistle ' + e1 + '.' : ' Round 1 ends at whistle ' + e1 + ', and round 2 at whistle ' + e2 + '.') })
        ]
      };
    }
  });

  // ---------- question 4: one station is slow, or two, and one more player joins somewhere ----------
  // Each row: the whistles at the stations (f, r, p, c) and the station of the new player. Of the 60, the new player brings the last bucket home sooner in 30 and changes nothing in 30:
  // at the one slow station (14), at the slower of two (10) or at a station of three whistles, where the pace is then uneven (6), against a place where no queue stands (14),
  // one of two stations that are equally slow (8) and the less slow of two (8)
  var PLACE = ['tap', 'reading station', 'tub', 'board'], WORK = ['filling', 'reading', 'pouring', 'chalking'];
  var SLOW = [['the tap runs in a thin stream', 'the hose of the tap has a knot'], ['the cards are in mirror writing', 'the cards are in very small print'], ['the tub has a narrow neck', 'every bucket is poured through a funnel'], ['the board hangs high and needs a ladder', 'the chalk is wet']];
  function slowDay(item, r) {   // gives back the lengths and the place of the new player
    var turn = Math.floor(item / 2), others, s, t, len = [1, 1, 1, 1];
    if (item % 2 === 0) {
      if (turn < 14) { s = turn % 4; len[s] = 2; return { len: len, at: s }; }
      if (turn < 24) { s = turn % 4; t = r.pick([0, 1, 2, 3].filter(function (x) { return x !== s; })); len[s] = 3; len[t] = 2; return { len: len, at: s }; }
      s = turn % 4; len[s] = 3; return { len: len, at: s };
    }
    s = turn % 4; others = [0, 1, 2, 3].filter(function (x) { return x !== s; }); t = r.pick(others);
    if (turn < 14) { len[s] = turn % 2 ? 3 : 2; return { len: len, at: t }; }
    if (turn < 22) { len[s] = len[t] = 2; return { len: len, at: s }; }
    len[s] = 3; len[t] = 2; return { len: len, at: t };
  }
  kind('A1.1.6', {
    id: 'slow', q: 4, land: 2, form: 'Zhng it', tag: 'one station', keeps: 'four stations in a line', list: range(0, 60),
    make: function (r, item) {
      var day = slowDay(item, r), len = day.len, at = day.at, k = Math.max.apply(null, len), slow = [0, 1, 2, 3].filter(function (i) { return len[i] === k; }), less = [0, 1, 2, 3].filter(function (i) { return len[i] > 1 && len[i] < k; });
      var room = [1, 1, 1, 1]; room[at] = 2;
      var n, was, now, first = len[0] + len[1] + len[2] + len[3];
      n = k === 3 && slow[0] === at && !less.length ? 2 * r.int(3, 7) + 1 : r.int(8, 24);
      was = play(range(1, n + 1), { lengths: len }); now = play(range(1, n + 1), { lengths: len, room: room });
      var three = was.slice(0, 3).map(function (b) { return b.done; }), last = end(was), then = end(now), helps = then < last, pace = Math.max.apply(null, len.map(function (x, i) { return i === at ? 1 : x; }));
      var odd = [0, 1, 2, 3].filter(function (i) { return len[i] > 1; }).map(function (i) { return { why: r.pick(SLOW[i]), what: WORK[i], k: len[i] }; }), queue = PLACE[slow[0]];
      function cap(x) { return x.charAt(0).toUpperCase() + x.slice(1); }
      var story = odd.length === 1 ? 'Today ' + odd[0].why + ', so ' + odd[0].what + ' takes ' + odd[0].k + ' whistles. The other stations take one whistle each.'
        : 'Today ' + odd[0].why + ', so ' + odd[0].what + ' takes ' + odd[0].k + ' whistles. ' + cap(odd[1].why) + ', so ' + odd[1].what + ' takes ' + odd[1].k + '. The other two stations take one whistle each.';
      var after = !helps ? (slow.length > 1 ? cap(WORK[slow[0] === at ? slow[1] : slow[0]]) + ' is as slow as ' + WORK[at] + ' was, and nobody has joined there.' : 'The queue stands at the ' + queue + ', and the new player is at the ' + PLACE[at] + '.') + ' So still one bucket is done every ' + k + ' whistles.'
        : less.length ? 'The queue stood at the ' + queue + '. Now ' + WORK[less[0]] + ' is the slowest, and one bucket is done every ' + len[less[0]] + ' whistles: ' + first + ' + ' + (n - 1) + ' \u00d7 ' + len[less[0]] + ' = ' + then + '.'
          : k === 2 ? 'The queue stood at the ' + queue + '. Two buckets fit there now, so one is done at every whistle: ' + first + ' + ' + (n - 1) + ' = ' + then + '.'
            : 'The queue stood at the ' + queue + '. Two buckets fit there now, for 3 whistles each, so two are done in every 3 whistles: ' + first + ' + ' + (n - 1) / 2 + ' \u00d7 3 = ' + then + '.';
      return {
        spec: { n: n, lengths: len, joins: at },
        stem: [
          P(story + ' A bucket moves on when the next station is free. Until then it waits where it is. There are ' + n + ' buckets in the round.')
        ],
        parts: [
          part('One player at each station', [
            [seq('buckets 1, 2 and 3 are done at whistles', three, [
              [[first, first + 1, first + 2], 'The first three: does every station take one whistle today?'],
              [[4, 5, 6], 'The first three: that is a day on which no station is slow.'],
              [[first, 2 * first, 3 * first], 'The first three: does bucket 2 wait until bucket 1 is done?'],
              [[4, 4 + k, 4 + 2 * k], 'The first three: does bucket 1 pass the slow station without losing time?'],
              less.length ? [[first, first + len[less[0]], first + 2 * len[less[0]]], 'The first three: which station is the slowest of the four?'] : null])],
            [num('bucket ' + n + ' is done at whistle', last, [
              [first + n - 1, 'Bucket ' + n + ': is one bucket done at every whistle? Look at the first three.'],
              [n + 3, 'Bucket ' + n + ': that is a day on which no station is slow.'],
              [n * first, 'Bucket ' + n + ': does each bucket wait until the one before it is done?'],
              [first + n * k, 'Bucket ' + n + ': how many buckets come after the first one?'],
              [n * k, 'Bucket ' + n + ': at which whistle is the first bucket done? Count on from there.'],
              less.length ? [first + (n - 1) * len[less[0]], 'Bucket ' + n + ': which station is the slowest of the four?'] : null])]
          ], { show: [GRID(was.slice(0, 3), 'FRPC', 'whistle', 'a row for each of the first three buckets')], why: 'The slowest station sets the pace: one bucket every ' + k + ' whistles. Bucket 1 is done at whistle ' + first + ', and ' + (n - 1) + ' more come after it: ' + first + ' + ' + (n - 1) + ' \u00d7 ' + k + ' = ' + last + '.' }),
          part('One more player joins at the ' + PLACE[at] + ', so that two buckets fit there. Each of them still takes ' + K.many(len[at], 'whistle', 'whistles') + ' there.', [
            [num('bucket 1 is then done at whistle', first, [
              [first - 1, 'Bucket 1: does it pass any station faster than before?'], [first - len[at] + 1, 'Bucket 1: does it pass any station faster than before?'], [4, 'Bucket 1: does it pass any station faster than before?'], [Math.ceil(first / 2), 'Bucket 1: two players do not make one bucket faster. What do they give room for?']])],
            [num('bucket ' + n + ' is then done at whistle', then, [
              helps ? [last, 'Bucket ' + n + ': where did the queue stand, and where does the new player stand?'] : [first + (n - 1), 'Bucket ' + n + ': where does the queue stand, and where does the new player stand?'],
              [first + n - 1, 'Bucket ' + n + ': with the new player, which station is the slowest now?'],
              !helps && len[at] > 1 ? [last - 1, 'Bucket ' + n + ': where does the queue stand now?'] : null,
              [Math.ceil(last / 2), 'Bucket ' + n + ': does one more player at one station make the whole round twice as fast?'],
              [n + 3, 'Bucket ' + n + ': that is a day on which no station is slow.'],
              helps && k === 3 && !less.length ? [first + 2 * (n - 1), 'Bucket ' + n + ': two buckets fit there. How many leave it in 3 whistles?'] : null,
              [first + n * pace, 'Bucket ' + n + ': how many buckets come after the first one?']])]
          ], { show: [GRID(now.slice(0, 3), 'FRPC', 'whistle', 'the same three buckets with the new player')], why: after })
        ]
      };
    }
  });

  // ---------- question 5: a card that can change the line, and a captain who guesses what it will say ----------
  // GUESS: what the captain guesses, and whether the tub is full. Of the 60, the guess is right in 30, and the tub is full in 30: each of the four pairs comes 15 times
  var GUESS = [['full', true], ['not full', true], ['not full', false], ['full', false]];
  kind('A1.1.6', {
    id: 'turn', q: 5, land: 2, form: 'Sabo', tag: 'the line', bug: true, keeps: 'four stations, a whistle each', list: range(0, 60),
    make: function (r, item) {
      var g = GUESS[item % 4], guess = g[0], full = g[1], right = (guess === 'full') === full, j = 2 + Math.floor(item / 4) % 5, m = j + r.int(3, 6), cards, good;
      do { cards = r.int(8, 40); good = r.int(Math.ceil(cards / 2), cards - 2); } while (good === cards - good);
      function line(colour, from, count) { return range(from, from + count).map(function (i) { return colour + ' ' + i; }); }
      var red = line('red', 1, j), card = 'red ' + j, more = line('red', j + 1, m - j), blue = line('blue', 1, m - j), wanted = full ? blue : more, taken = guess === 'full' ? blue : more;
      var game = play(red.concat(taken), right ? {} : { turn: card, other: wanted }), plain = m + 3, wet = game.filter(function (b) { return b.done == null; }), next = named(game, wanted[0]), filled = worked(next)[0], last = end(game);
      var shown = game.filter(function (b) { return red.indexOf(b.name) === j - 1 || wet.indexOf(b) >= 0 || wanted.indexOf(b.name) === 0 || (right && wanted.indexOf(b.name) === 1); });
      return {
        spec: { card: j, guess: guess, full: full, count: m, cards: cards, right: good },
        stem: [
          P('The gecko hangs a card on ' + card + ': \u201cIf this tub is full, go to the blue line. If not, stay with the red one.\u201d Nobody knows which before ' + card + ' is poured. The captain does not want to lose a whistle, and guesses. If the guess is wrong, the buckets behind ' + card + ' are poured out on the grass, and at the next whistle the right line goes on.'),
          P('In this round the captain guesses \u201c' + guess + '\u201d, so ' + (guess === 'full' ? 'blue 1 and blue 2' : 'red ' + (j + 1) + ' and red ' + (j + 2)) + ' follow right behind. In fact the tub is ' + (full ? 'full' : 'not full') + '.')
        ],
        parts: [
          part('This round', [
            [num('buckets on the grass', wet.length, [
              right ? [2, 'On the grass: which line does the card want now, and which buckets follow behind?'] : [0, 'On the grass: which line does the card want now, and which buckets follow behind?'],
              right ? [1, 'On the grass: which line does the card want now, and which buckets follow behind?'] : [1, 'On the grass: where are the players when ' + card + ' is poured? Look at the stations behind it.'],
              right ? null : [3, 'On the grass: how many stations stand before the tub?'], right ? null : [4, 'On the grass: how many stations stand before the tub?']])],
            [pick('the next bucket that counts', ['red ' + (j + 1), 'blue 1'], wanted[0], [[taken[0], 'The next bucket: is the tub full, and what does the card say then?'], [full ? more[0] : blue[0], 'The next bucket: is the tub full, and what does the card say then?']]),
             num('it is filled at whistle', filled, [
              [j + 1, 'Filled at: at which whistle do the players know that the guess was wrong?'],
              [j + 2, 'Filled at: at that whistle ' + card + ' is poured. Which bucket stands at the tap then?'],
              [j + 3, right ? 'Filled at: which line follows behind ' + card + ', and which one does the card want?' : 'Filled at: when is ' + card + ' poured? The right line goes on at the next whistle.'],
              [j + 4, 'Filled at: that is after ' + card + ' has its mark. Do the players know earlier?'],
              [j, 'Filled at: which bucket stands at the tap at that whistle?']])],
            [num('bucket number ' + m + ' that counts is done at whistle', last, [
              [right ? plain + 2 : plain, right ? 'Done at: is any whistle lost in this round?' : 'Done at: how many whistles did the wrong guess cost?'],
              [plain + 1, right ? 'Done at: is any whistle lost in this round?' : 'Done at: how many buckets are on the grass?'],
              [plain + 3, 'Done at: count the whistles that were lost at the tap.'], [plain + 4, 'Done at: count the whistles that were lost at the tap.'],
              [filled + m - j - 1, 'Done at: at that whistle the last bucket is filled. Is it done?'],
              [4 * m, 'Done at: that is one bucket at a time.']])]
          ], { show: [GRID(shown, 'FRPC', 'whistle', card + ' and the buckets behind it', function (x) { return x; })],
            why: right ? 'The guess was right, so no whistle is lost: ' + m + ' buckets are done at whistle 4 + ' + (m - 1) + ' = ' + last + '.'
              : card.charAt(0).toUpperCase() + card.slice(1) + ' is poured at whistle ' + (j + 2) + '. By then ' + wet[0].name + ' and ' + wet[1].name + ' are filled, and both are on the wrong line. ' + wanted[0].charAt(0).toUpperCase() + wanted[0].slice(1) + ' comes two whistles late: 4 + ' + (m - 1) + ' + 2 = ' + last + '.' }),
          part('In a long round, ' + cards + ' such cards hang far apart. The captain guesses ' + good + ' of them right.', [
            [num('whistles that the guesses cost', 2 * (cards - good), [
              [2 * good, 'Which guesses cost whistles: the right ones or the wrong ones?'], [2 * cards, 'Does a right guess cost a whistle?'], [cards - good, 'How many buckets go on the grass after one wrong guess?'],
              [good, 'Which guesses cost whistles, and how many does each of them cost?'], [3 * (cards - good), 'How many buckets go on the grass after one wrong guess?'], [4 * (cards - good), 'How many buckets go on the grass after one wrong guess?'], [cards, 'Which guesses cost whistles, and how many does each of them cost?']])]
          ], { why: 'Each of the ' + (cards - good) + ' wrong guesses costs two whistles, and a right guess costs none. A core guesses too, so that it need not wait at every `if`.' })
        ]
      };
    }
  });

  // ---------- question 7: lanes, taps and one change ----------
  // Each row: lanes, taps. Of the 60, one more lane helps in 20 (fewer lanes than taps), one more tap in 20 (fewer taps than lanes) and neither of them alone in 20 (as many taps as lanes)
  var COURT = [[[2, 3], [3, 4], [2, 4], [4, 5], [3, 5]], [[2, 1], [3, 1], [3, 2], [4, 2], [4, 3]], [[2, 2], [3, 3], [4, 4], [2, 2], [3, 3]]];
  var LIMIT = ['the number of lanes', 'the number of taps', 'both numbers'];
  function whole(n, by) { return by.every(function (x) { return n % x === 0; }); }
  kind('A1.1.6', {
    id: 'lanes', q: 7, land: 2, form: 'Can or not?', tag: 'the lanes', keeps: 'four stations, a whistle each', list: range(0, 60),
    make: function (r, item) {
      var sort = item % 3, way = COURT[sort][Math.floor(item / 3) % 5], lanes = way[0], taps = way[1], by = [lanes, lanes + 1, Math.min(taps, lanes), Math.min(taps + 1, lanes), Math.min(taps, lanes + 1)];
      var shares = range(12, 241).filter(function (x) { return whole(x, by); }).slice(0, 12), n = shares[Math.floor(item / 15) * Math.floor(shares.length / 4) + r.int(0, Math.floor(shares.length / 4) - 1)], at = function (l, t) { return n / Math.min(l, t) + 3; };
      var now = at(lanes, taps), lane = at(lanes + 1, taps), tap = at(lanes, taps + 1), rate = Math.min(lanes, taps);
      return {
        spec: { n: n, lanes: lanes, taps: taps },
        stem: [
          P('In the final, ' + n + ' buckets are shared evenly by ' + lanes + ' lanes. Each lane has four players of its own, one at each station. There ' + (taps === 1 ? 'is one tap' : 'are ' + taps + ' taps') + ', and a tap fills one bucket a whistle. If there are too few taps, the lanes take turns.'),
          P('The caller can pay for one change: one more lane with four players, which takes an even share of the buckets, or one more tap.')
        ],
        parts: [
          part('As it stands', [
            [num('all ' + n + ' buckets are done at whistle', now, [
              [n + 3, 'As it stands: how many buckets are filled at the first whistle?'],
              [n / lanes + 3, 'As it stands: can ' + lanes + ' lanes fill at the same whistle, with ' + (taps === 1 ? 'one tap' : taps + ' taps') + '?'],
              n % taps === 0 ? [n / taps + 3, 'As it stands: how many buckets can ' + lanes + ' lanes fill at one whistle?'] : null,
              [n / rate, 'As it stands: at that whistle the last buckets are filled. Are they done?'], [n / rate + 4, 'As it stands: the last buckets are filled. How many stations are left for them?'], [4 * n / lanes, 'As it stands: that is one bucket at a time in each lane.']])]
          ], { why: 'At every whistle ' + (rate === 1 ? 'one bucket is' : rate + ' buckets are') + ' filled, so the last ' + (rate === 1 ? 'one is' : 'ones are') + ' filled at whistle ' + n + (rate === 1 ? '' : ' \u00f7 ' + rate + ' = ' + n / rate) + '. ' + (rate === 1 ? 'It needs' : 'They need') + ' three whistles more: ' + n / rate + ' + 3 = ' + now + '.' }),
          part('After one change, all ' + n + ' buckets are done at whistle', [
            [num('with one more lane', lane, [
              [n / (lanes + 1) + 3, 'One more lane: can ' + (lanes + 1) + ' lanes fill at the same whistle?'], [now, 'One more lane: how many buckets are filled at a whistle now?'], [now - 1, 'One more lane: how many buckets are filled at a whistle now?'], [tap, 'One more lane: is a new lane a new tap?'],
              [n / Math.min(lanes + 1, taps), 'One more lane: at that whistle the last buckets are filled. Are they done?']])],
            [num('with one more tap', tap, [
              n % (taps + 1) === 0 ? [n / (taps + 1) + 3, 'One more tap: how many lanes are there to use it?'] : null, [now, 'One more tap: how many buckets are filled at a whistle now?'], [now - 1, 'One more tap: how many buckets are filled at a whistle now?'], [lane, 'One more tap: how many lanes are there to use it?'],
              [n / Math.min(lanes, taps + 1), 'One more tap: at that whistle the last buckets are filled. Are they done?']])]
          ], { show: [TABLE(['', 'lanes', 'taps', 'filled at a whistle', 'all done at whistle'], [['as it stands', String(lanes), String(taps), String(rate), String(now)], ['one more lane', String(lanes + 1), String(taps), String(Math.min(lanes + 1, taps)), String(lane)], ['one more tap', String(lanes), String(taps + 1), String(Math.min(lanes, taps + 1)), String(tap)]])],
            why: 'The smaller of the two numbers, lanes and taps, says how many buckets are filled at a whistle.' }),
          part('Before the change', [
            [pick('what holds the round back', LIMIT, LIMIT[sort], [[LIMIT[0], 'Compare your whistles. Did one more lane change anything?'], [LIMIT[1], 'Compare your whistles. Did one more tap change anything?'], [LIMIT[2], 'Compare your whistles. Did one of the two changes help on its own?']])]
          ], { why: sort === 0 ? 'A tap is free at every whistle, and nobody is there to use it.' : sort === 1 ? 'At every whistle a lane waits for a tap. Cores that wait for one RAM lose time in the same way.' : 'There are as many taps as lanes. One more lane finds no free tap, and one more tap finds no lane. Both together would help.' })
        ]
      };
    }
  });

  // ---------- question 9: instructions and registers, and two swaps to judge ----------
  // A program is a list of { d: the register that is written, a: one that is read, op, b: one that is read, or n: a whole number }
  var RULES = ['allowed, saves cycles', 'allowed, saves nothing', 'changes a result'];
  function says(i) { return 'R' + i.d + ' = R' + i.a + ' ' + i.op + ' ' + (i.b ? 'R' + i.b : i.n); }
  function reads(i) { return i.b ? [i.a, i.b] : [i.a]; }
  // for each instruction, the earlier ones whose results it uses: the last one that wrote each register that it reads
  function users(code) { return code.map(function (i, at) { var from = []; reads(i).forEach(function (reg) { for (var k = at - 1; k >= 0; k--) if (code[k].d === reg) { if (from.indexOf(k) < 0) from.push(k); break; } }); return from; }); }
  // what each instruction makes, and what every register holds at the end, written out in full. Two orders with the same texts have the same results
  function results(code) { var regs = {}, made = code.map(function (i) { var x = function (g) { return regs[g] || 'r' + g; }; var t = '(' + x(i.a) + i.op + (i.b ? x(i.b) : i.n) + ')'; return { i: i, t: t, set: regs[i.d] = t }; }); return { made: made, regs: regs }; }
  function run(code) { var from = users(code), needs = {}; from.forEach(function (f, k) { needs[k] = f; }); return play(range(0, code.length), { needs: needs }); }
  function swapped(code, x, y) { var c = code.slice(), t = c[x]; c[x] = c[y]; c[y] = t; return c; }
  function keeps(code, other) {
    var a = results(code), b = results(other);
    return a.made.every(function (m) { return b.made.filter(function (o) { return o.i === m.i; })[0].t === m.t; }) && range(1, 10).every(function (g) { return a.regs[g] === b.regs[g]; });
  }
  function judge(code, x, y) { var other = swapped(code, x, y), was = end(run(code)), now = end(run(other)); return { kept: keeps(code, other), was: was, now: now, says: !keeps(code, other) ? 2 : now < was ? 0 : now === was ? 1 : 3 }; }
  function program(r) {
    var regs = r.shuffle(range(1, 10)), code = [], written = [];
    range(0, 5).forEach(function () {
      var i = { d: 0, a: 0, op: r.pick(['+', '\u2212', '\u00d7']) }, free = regs.filter(function (g) { return written.indexOf(g) < 0; });
      i.a = written.length && r.bool(0.45) ? r.pick(written) : r.pick(free);
      if (r.bool(0.6)) { do { i.b = written.length && r.bool(0.3) ? r.pick(written) : r.pick(free); } while (i.b === i.a); } else i.n = r.int(1, 9);
      // now and then an instruction writes to a register that an earlier one reads
      var read = code.reduce(function (all, c) { return all.concat(reads(c)); }, []).filter(function (g) { return written.indexOf(g) < 0; });
      do { i.d = read.length && r.bool(0.35) ? r.pick(read) : r.pick(free); } while (reads(i).indexOf(i.d) >= 0 && free.length > 3);
      written.push(i.d); code.push(i);
    });
    return code;
  }
  // Each row: what the first swap does and what the second one does, as places in RULES. Of the 120 swaps, 40 save cycles, 40 are allowed but save nothing and 40 change a result
  var SWAPS = [[0, 1], [1, 2], [2, 0], [0, 2], [1, 0], [2, 1], [0, 0], [1, 1], [2, 2]];
  kind('A1.1.6', {
    id: 'core', q: 9, land: 3, form: 'Translate', tag: 'the setting', keeps: 'four stages, and waits', list: range(0, 60),
    make: function (r, item) {
      var want = item < 54 ? SWAPS[item % 9] : SWAPS[item - 54], code, from, lone, a, b, s1, s2, ok, tries = 0, rows;
      do {
        tries += 1; if (tries > 60000) throw new Error('no program');
        code = program(r); from = users(code); lone = range(0, 5).filter(function (k) { return from[k].length === 1; });
        ok = lone.length >= 2 && code.every(function (i) { return reads(i).indexOf(i.d) < 0; }) && code.every(function (i, k) { return code.slice(0, k).every(function (c) { return c.d !== i.d; }); });
        if (!ok) continue;
        a = r.int(0, 3); b = r.int(0, 3); s1 = judge(code, a, a + 1); s2 = judge(code, b, b + 1);
        ok = a < b && s1.says === want[0] && s2.says === want[1];
        // in half of the swaps that change a result, neither of the two uses the result of the other: one writes to a register that the other one still reads
        if (ok && item % 2 === 0) ok = [[s1, a], [s2, b]].every(function (x) { return x[0].says !== 2 || from[x[1] + 1].indexOf(x[1]) < 0; });
        // the first of the two that are asked about uses a result of instruction 1 in 24, of 2 in 24 and of 3 in 12
        if (ok) { lone = r.sample(lone, 2).sort(function (x, y) { return x - y; }); ok = from[lone[0]][0] === [0, 1, 0, 1, 2][item % 5]; }
      } while (!ok);
      rows = run(code); var last = end(rows);
      function name(k) { return 'instruction ' + (k + 1); }
      function whose(k) {
        var made = from[k][0], other = range(0, k).filter(function (x) { return x !== made && reads(code[x]).some(function (g) { return reads(code[k]).indexOf(g) >= 0; }); })[0];
        return num(name(k) + ' uses a result of instruction', made + 1, [[k + 1, 'Instruction ' + (k + 1) + ': which registers does it read, and who wrote to one of them before?'],
          other != null ? [other + 1, 'Instruction ' + (k + 1) + ': instruction ' + (other + 1) + ' only reads that register. Who writes to it?'] : null,
          made !== k - 1 ? [k, 'Instruction ' + (k + 1) + ': the one just before it need not be the one. Look at the registers.'] : null,
          made !== 0 && other !== 0 ? [1, 'Instruction ' + (k + 1) + ': which registers does it read, and who wrote to one of them before?'] : null]);
      }
      function verdict(x, s) {
        var label = 'swap ' + (x + 1) + ' and ' + (x + 2);
        return pick(label, RULES, RULES[s.says], [
          [RULES[2], 'Swap ' + (x + 1) + ' and ' + (x + 2) + ': does one of the two read a register that the other one writes?'],
          s.says === 2 ? [RULES[0], 'Swap ' + (x + 1) + ' and ' + (x + 2) + ': follow each register of the two. Who writes to it, and who reads it?'] : [RULES[0], 'Swap ' + (x + 1) + ' and ' + (x + 2) + ': draw the new grid. In which cycle is the last one finished?'],
          s.says === 2 ? [RULES[1], 'Swap ' + (x + 1) + ' and ' + (x + 2) + ': follow each register of the two. Who writes to it, and who reads it?'] : [RULES[1], 'Swap ' + (x + 1) + ' and ' + (x + 2) + ': draw the new grid. Does one stall become shorter?']]);
      }
      function reason(x, s) {
        var p = code[x], q = code[x + 1], uses = from[x + 1].indexOf(x) >= 0, both = 'Swap ' + (x + 1) + ' and ' + (x + 2) + ': ';
        if (s.says === 2) return both + (uses ? 'instruction ' + (x + 2) + ' uses `R' + p.d + '`, which instruction ' + (x + 1) + ' makes.' : 'instruction ' + (x + 2) + ' writes to `R' + q.d + '`, and instruction ' + (x + 1) + ' must read it before that.');
        return both + 'every result stays the same, and all five are finished in cycle ' + s.now + (s.says === 0 ? ' in place of ' + s.was : ', as before') + '.';
      }
      return {
        spec: { code: code.map(says), ask: lone.map(function (k) { return k + 1; }), swaps: [a + 1, b + 1] },
        stem: [
          P('Five instructions run in one core of four stages. `R1` to `R9` are registers. An instruction can be decoded only after every result that it uses has been written back, in an earlier cycle. Until then it stays in the fetch stage.'),
          TABLE(['', 'instruction'], code.map(function (i, k) { return [String(k + 1), '`' + says(i) + '`']; }))
        ],
        parts: [
          part('As the five instructions stand', [
            lone.map(whose),
            [num('all five are finished in cycle', last, [
              [8, 'Finished in cycle: that is without a stall.'], [20, 'Finished in cycle: that is one instruction at a time.'],
              [last - 1, 'Finished in cycle: a result can be used in the cycle after it is written back.'], [last + 1, 'Finished in cycle: count the cycles of each stall again.'], [last + 2, 'Finished in cycle: count the cycles of each stall again.'],
              [last - 2, 'Finished in cycle: which instructions have to wait for a result, and for how long?'], [worked(rows[4])[0], 'Finished in cycle: in that cycle the last one is fetched. Is it finished?']])]
          ], { show: [GRID(rows, 'FDEW', 'cycle', 'a row for each instruction', function (k) { return String(k + 1); })],
            why: from[lone[0]][0] === from[lone[1]][0] ? 'Instructions ' + (lone[0] + 1) + ' and ' + (lone[1] + 1) + ' both read `R' + code[from[lone[0]][0]].d + '`, which instruction ' + (from[lone[0]][0] + 1) + ' writes.'
              : lone.map(function (k) { return 'Instruction ' + (k + 1) + ' reads `R' + code[from[k][0]].d + '`, which instruction ' + (from[k][0] + 1) + ' writes.'; }).join(' ') }),
          part('A compiler may change the order if every result stays the same. Each of these swaps starts from the order above.', [
            [verdict(a, s1)], [verdict(b, s2)]
          ], { show: [s1, s2].map(function (s, i) { return s.says === 2 ? null : GRID(run(swapped(code, [a, b][i], [a, b][i] + 1)).map(function (row, k) { var at = [a, b][i]; return { name: k === at ? at + 1 : k === at + 1 ? at : k, cells: row.cells }; }), 'FDEW', 'cycle', 'with ' + ([a, b][i] + 1) + ' and ' + ([a, b][i] + 2) + ' swapped', function (k) { return String(k + 1); }); }).filter(Boolean),
            why: reason(a, s1) + ' ' + reason(b, s2) })
        ]
      };
    }
  });

  // ---------- question 10: two processors, and the threads of one program ----------
  // Each row: [GHz, cores] of the two processors, the first with the faster clock. Of the 60, the new version of the program finishes more a second on the faster clock in 20,
  // on the processor with more cores in 20 and the same on both in 20. In 30 questions the processor with the faster clock is called X, and in 30 it is called Y
  var CHIPS = [[[5, 4], [2.5, 8]], [[4, 2], [2.5, 8]], [[4, 4], [2, 8]], [[5, 6], [3, 10]], [[4, 6], [2, 12]], [[3, 4], [2, 6]], [[5, 2], [2.5, 6]], [[4, 3], [3, 4]], [[3.2, 5], [2, 8]], [[4, 8], [3.2, 10]]];
  var TASK = ['makes the frames of a cartoon film', 'sorts the photos of a whole school', 'plans the routes of 40 buses', 'looks for a word in a million letters', 'counts the cars in an hour of film', 'tries the next moves in a game of chess', 'adds up the results of an election', 'draws a map of the sea floor', 'mixes the sound of a concert', 'checks a dictionary for mistakes'];
  function round(x) { return Math.round(x * 1000) / 1000; }
  kind('A1.1.6', {
    id: 'clock', q: 10, land: 3, form: 'Why like that?', tag: 'the clock', keeps: 'at best one instruction a cycle in each core', list: range(0, 60),
    make: function (r, item) {
      var want = item % 3, x, y, t1, t2, sx, sy, ok, tries = 0;
      function speed(c, t) { return round(c[0] * Math.min(c[1], t)); }
      do {
        tries += 1; if (tries > 60000) throw new Error('no two processors');
        x = r.pick(CHIPS); y = x[1]; x = x[0]; t1 = r.int(1, 16); t2 = r.int(1, 16); sx = r.int(8, 20); sy = r.int(5, 14);
        var d = speed(x, t2) - speed(y, t2);
        // the faster clock has the longer pipeline. In 30 of the 60, one instruction takes longer there, and in 30 it does not
        ok = t1 !== t2 && sx > sy && (sx / x[0] > sy / y[0]) === (Math.floor(item / 3) % 2 === 0) && (want === 0 ? d > 0 : want === 1 ? d < 0 : d === 0) && whole(round(sx / x[0] * 100), [5]) && whole(round(sy / y[0] * 100), [5]) && (speed(x, t1) > speed(y, t1)) !== (want === 0 || r.bool(0.3));
      } while (!ok);
      var swap = item % 2 === 1, chips = swap ? [{ c: y, s: sy }, { c: x, s: sx }] : [{ c: x, s: sx }, { c: y, s: sy }], names = ['X', 'Y'];
      function one(i) { return round(chips[i].s / chips[i].c[0]); }
      function long(i) {
        var c = chips[i].c, s = chips[i].s, a = one(i);
        return num('on ' + names[i], a, [[round(1 / c[0]), 'On ' + names[i] + ': that is one cycle. How many stages does an instruction go through?'], [round(s * c[0]), 'On ' + names[i] + ': with ' + c[0] + ' billion cycles a second, one cycle is shorter than a nanosecond.'],
          [s, 'On ' + names[i] + ': that is the number of cycles. How long is one of them?'], [round(a / c[1]), 'On ' + names[i] + ': does one instruction run on several cores at once?'], [round(s / chips[1 - i].c[0]), 'On ' + names[i] + ': look at its own clock again.'], [c[0], 'On ' + names[i] + ': that is the number of cycles in a nanosecond.']], { u: 'ns' });
      }
      function rate(i, t) {
        var c = chips[i].c, a = speed(c, t);
        return num('on ' + names[i], a, [[round(c[0] * c[1]), 'On ' + names[i] + ': how many of its cores can ' + K.many(t, 'thread', 'threads') + ' use?'], [c[0], 'On ' + names[i] + ': that is one core. How many cores have a thread to run?'], [round(c[0] * t), 'On ' + names[i] + ': can a core finish more than one instruction in a cycle?'],
          [round(a / chips[i].s), 'On ' + names[i] + ': the instructions overlap. How many are finished in a cycle, at best?'], [Math.min(t, c[1]), 'On ' + names[i] + ': that is the number of cores at work. How many cycles has a second?']], { u: 'billion' });
      }
      var a2 = speed(chips[0].c, t2), b2 = speed(chips[1].c, t2), MORE = ['on processor X', 'on processor Y', 'on neither'], right = MORE[a2 > b2 ? 0 : a2 < b2 ? 1 : 2];
      function of(i, t) { var c = chips[i].c; return names[i] + ': ' + Math.min(t, c[1]) + ' \u00d7 ' + c[0] + ' = ' + speed(c, t); }
      var wrong = 'How many cores have a thread to run now, on X and on Y? Multiply by the clock of each.';
      return {
        spec: { chips: chips.map(function (c) { return { ghz: c.c[0], stages: c.s, cores: c.c[1] }; }), threads: [t1, t2] },
        stem: [
          P('There are two processors to choose from. In both, each core finishes one instruction in every cycle at best, and it runs one thread at a time.'),
          TABLE(['', 'clock', 'stages in a pipeline', 'cores'], chips.map(function (c, i) { return ['processor ' + names[i], c.c[0] + ' GHz', String(c.s), String(c.c[1])]; }))
        ],
        parts: [
          part('One instruction, from its first stage to its last', [[long(0)], [long(1)]], { why: names.map(function (x, i) { return x + ': ' + chips[i].s + ' \u00f7 ' + chips[i].c[0] + ' = ' + one(i) + ' ns'; }).join('. ') + '. ' + (one(swap ? 1 : 0) > one(swap ? 0 : 1) ? 'The faster clock has more stages to go through, so one instruction takes longer there.' : one(swap ? 1 : 0) === one(swap ? 0 : 1) ? 'The faster clock has more stages to go through, so one instruction takes just as long.' : 'The faster clock has more stages to go through, and one instruction is still faster there.') }),
          part('A program that ' + TASK[Math.floor(item / 2) % 10] + ' has ' + K.many(t1, 'thread', 'threads') + '. At best it finishes, in a second', [[rate(0, t1)], [rate(1, t1)]], { why: 'Cores that have a thread to run, times the clock. ' + of(0, t1) + '. ' + of(1, t1) + '.' }),
          part('Another version of the program has ' + K.many(t2, 'thread', 'threads') + '.', [[pick('it finishes more a second', MORE, right, MORE.map(function (x) { return [x, wrong]; }))]], { why: of(0, t2) + ' billion. ' + of(1, t2) + ' billion.' + (Math.min(t2, x[1]) === t2 && Math.min(t2, y[1]) === t2 ? ' Both have a core for every thread, so the faster clock decides.' : '') })
        ]
      };
    }
  });
});
