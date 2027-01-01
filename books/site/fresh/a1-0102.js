/* The fresh questions of flat A1.1.2, the GPU. Only the page of this flat loads this script: see "Fresh questions"
   in site/README.md. tools/fresh/a1_0102.py answers each question again: it plays the job with code/pegs.py. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, seq = K.seq, P = K.P, TABLE = K.TABLE, range = K.range, many = K.many, nf = K.nf;
  var MINUS = '\u2212', FIRST = ['the champion', 'the forty', 'neither team'];
  K.listings('A1.1.2', {});   // the flat prints no code

  function up(a, b) { return Math.ceil(a / b); }
  function tenth(x) { return Math.round(x * 10) / 10; }   // as a learner would type it
  function first(champion, forty) { return champion < forty ? FIRST[0] : forty < champion ? FIRST[1] : FIRST[2]; }
  // the slips of a division that leaves something over: a piece of a whistle, and the whistle that is missing
  function over(work, rate, one, more, still) {
    return work % rate ? [[tenth(work / rate), 'A whistle that has begun counts as a whole one.'],
      [Math.floor(work / rate), 'After that many whistles, ' + many(work % rate, one, more) + ' ' + (work % rate === 1 ? 'is' : 'are') + ' still ' + still + '.']] : [];
  }
  function divided(a, b, unit) { // "96 ÷ 5 = 19.2, so 20 whistles"
    var q = a / b, whole = up(a, b);
    return nf(a) + ' ÷ ' + nf(b) + (a % b ? (Math.abs(q * 10 - Math.round(q * 10)) < 1e-9 ? ' = ' : ' is about ') + tenth(q) + ', so ' + many(whole, unit, unit + 's') : ' = ' + nf(whole));
  }

  // ----- question 1: a rule that looks back. How far back it looks says how many flags can go up at one whistle.
  // Done first with rule B, in 60 questions: the champion 21, the forty 25, neither team 14
  var WORDS = { 3: ['FUN', 'JOY'], 4: ['TEAM', 'PLAY'], 5: ['HAPPY', 'SMILE'], 6: ['ESTATE', 'FAMILY'], 7: ['WELCOME'], 8: ['TOGETHER'], 9: ['TELEMATCH'] };
  // [letters in the word, how many places the rule looks back, how many times the line spells the word]
  var RULES = [].concat.apply([], [[3, 1, 11], [4, 1, 10], [5, 1, 14], [6, 1, 4], [7, 1, 4], [3, 2, 4], [8, 1, 4], [4, 2, 3], [9, 1, 3], [5, 2, 3]].map(function (c) {
    var letters = c[0], back = letters * c[1], count = c[2], fit = range(Math.ceil(44 / letters), Math.floor(150 / letters) + 1).filter(function (times) {
      var n = times * letters, champion = up(n, 5), forty = up(n, back);
      return n % 40 !== 0 && (back < 5 ? champion < forty : back > 5 ? champion > forty : true);
    });
    return range(0, count).map(function (i) { return [letters, back, fit[Math.floor((i + 0.5) * fit.length / count)], i]; });   // spread over all that fit, and no line twice
  }));
  kind('A1.1.2', {
    id: 'rule', q: 1, land: 1, form: 'Compare', tag: 'what a flag waits for', keeps: 'the line, and both teams', list: RULES,
    make: function (r, item) {
      var letters = item[0], back = item[1], word = WORDS[letters][item[3] % WORDS[letters].length], flags = item[2] * letters;
      var champion = up(flags, 5), a = up(flags, 40), b = up(flags, back), who = first(champion, b);
      return {
        spec: { word: word, flags: flags, back: back },
        stem: [
          P('Before a telematch, ' + flags + ' small flags go up on a line, with one letter on each. They spell ' + word + ' again and again. At each whistle, each of forty children pegs one flag. A champion works alone and pegs 5 at each whistle, one after another.'),
          TABLE(['rule', 'where a letter comes from'], [
            ['A', 'A leaflet gives the letter for every place on the line.'],
            ['B', 'Copy the letter from the flag ' + back + ' places to the left. The leaflet gives only the first ' + back + ' letters.']])
        ],
        parts: [
          part('The forty, with each rule', [
            [num('rule A: whistles for the whole line', a, over(flags, 40, 'flag', 'flags', 'on the ground').concat([
              [b, 'With rule A, no flag waits for another. How many children can peg at each whistle?'],
              [flags, 'Then only one flag would go up at each whistle.'],
              [1, 'There are more flags than children.']]))],
            [num('rule B: flags that go up at the first whistle', back, [
              [40, 'To peg the flag at place ' + (back + 1) + ', a child must see the one at place 1. Is it there yet?'],
              [1, 'The leaflet gives more than one letter. Which flags need no other flag?'],
              [letters, 'Read the rule again. How far to the left does a child look?'],
              [40 - back, 'That is the number of children who wait.']]),
            num('rule B: whistles for the whole line', b, over(flags, back, 'flag', 'flags', 'on the ground').concat([
              [flags, 'Then only one flag would go up at each whistle. Do the first two flags have to wait for each other?'],
              [a, 'With rule B, a child cannot peg before the flag to copy is there.'],
              [b - 1, 'The flags from the leaflet need a whistle too.'],
              [up(flags, letters), 'How many flags go up at each whistle? Read how far to the left a child looks.']]))]
          ], { rule: 'One mark for each rule.',
            show: [TABLE(['rule', 'flags at a whistle', 'whistles'], [['A', '40', String(a)], ['B', String(back), String(b)]])],
            why: 'With rule A, no flag waits for another, and all forty peg at every whistle. With rule B, a flag waits for the one ' + back + ' places to its left. So only ' + back + ' flags go up at a whistle, and ' + (40 - back) + ' children stand by.' }),
          part('Both teams follow rule B', [[
            num('whistles: the champion', champion, over(flags, 5, 'flag', 'flags', 'on the ground').concat([
              [flags, 'The champion pegs 5 flags at each whistle.'],
              [b, 'The champion pegs from left to right. How many flags are that at each whistle?'],
              [5 * flags, 'Divide. Do not multiply.']])),
            pick('done first', FIRST, who, FIRST.map(function (f) { return [f, 'Put the two numbers of whistles for rule B side by side.']; }))
          ]], { why: divided(flags, 5, 'whistle') + ' for the champion, and ' + b + ' for the forty. The champion pegs one flag after another in any case, so rule B costs the champion nothing.' })
        ]
      };
    }
  });

  // ----- question 2: from the time back to the shape, and then another shape.
  // Done first with the new shape, in 60 questions: the champion 21, the forty 21, neither team 18. Each of the four changes 15 times
  function reshaped(how, tall, stacks, more) { // the shape after the change: [boxes, the tallest stack, stacks]
    return how === 'on' ? [tall * stacks, 2 * tall, stacks - 1] : how === 'wide' ? [tall * (stacks + more), tall, stacks + more]
      : how === 'row' ? [(tall + 1) * stacks, tall + 1, stacks] : [tall * stacks, tall / 2, 2 * stacks];
  }
  var SHAPES = (function () { // [the change, boxes in a stack, stacks, new stacks]
    var out = [];
    ['on', 'wide', 'row', 'half'].forEach(function (how) { FIRST.forEach(function (who) {
      var fit = [], count = how !== 'half' ? 5 : who === FIRST[2] ? 3 : 6, tall, stacks, more, n, now;
      for (tall = 3; tall <= (how === 'half' ? 22 : 12); tall += 1) for (stacks = how === 'on' ? 3 : 2; stacks <= 14; stacks += 1) for (more = how === 'wide' ? 2 : 0; more <= (how === 'wide' ? 6 : 0); more += 1) {
        if (how === 'half' && tall % 2) continue;
        n = tall * stacks; now = reshaped(how, tall, stacks, more);
        if (tall !== stacks && n !== 24 && n <= 110 && tall > up(n, 40) && now[2] <= 40 && first(up(now[0], 5), now[1]) === who && Math.abs(up(now[0], 5) - now[1]) <= 12) fit.push([how, tall, stacks, more]);
      }
      range(0, count).forEach(function (i) { out.push(fit[Math.floor((i + 0.5) * fit.length / count)]); });
    }); });
    return out;
  })();
  kind('A1.1.2', {
    id: 'shape', q: 2, land: 1, form: 'Gostan', tag: 'the shape', keeps: 'the boxes, and both teams', list: SHAPES,
    make: function (r, item) {
      var how = item[0], tall = item[1], stacks = item[2], more = item[3], n = tall * stacks;
      var now = reshaped(how, tall, stacks, more), forty = now[1], champion = up(now[0], 5);
      var say = how === 'on' ? 'Now each team uses the same boxes for another shape: two of the stacks become one, twice as tall'
        : how === 'wide' ? 'Now each team builds the same stacks, and ' + more + ' more of the same height'
          : how === 'row' ? 'Now each team builds the same stacks, with one more box on top of each'
            : 'Now each team uses the same boxes for another shape: each stack becomes two, half as tall';
      var slips = how === 'on' ? [[tall, 'The other stacks are ready by then. Is the tall one?'], [now[2], 'That is how many stacks there are now. How many boxes does the tallest have?']]
        : how === 'wide' ? [[tall + more, 'Does a new stack have to wait for an old one?'], [now[2], 'That is how many stacks there are now. How many boxes does each have?'], [2 * tall, 'The new stacks are built beside the old ones, at the same time.']]
          : how === 'row' ? [[tall, 'Each stack is taller than before.'], [tall + stacks, 'Can the top boxes of two stacks go up at the same whistle?'], [stacks, 'That is how many stacks there are. How many boxes does each have now?']]
            : [[tall, 'No stack is that tall now.'], [2 * tall, 'The stacks are lower than before.'], [now[2], 'That is how many stacks there are now. How many boxes does each have?']];
      return {
        spec: { boxes: n, whistles: tall, then: say },
        stem: [
          P('At a telematch, forty children build with boxes. At each whistle a child may put up one box, as soon as the box under it is there. They build separate stacks, all of the same height, and the ' + n + ' boxes are up after ' + tall + ' whistles.'),
          P('A champion works alone and puts up 5 boxes at each whistle, one after another.')
        ],
        parts: [
          part('The shape of the ' + n + ' boxes', [[
            num('boxes in each stack', tall, [
              [stacks, 'By how many boxes does a stack grow at each whistle?'],
              [n, 'A single stack of ' + n + ' boxes would take ' + n + ' whistles.'],
              [1, 'Then no box would wait for another, and the forty would be done sooner.'],
              [5, 'That is what the champion puts up at a whistle.']]),
            num('stacks', stacks, [
              [tall, 'Share out the ' + n + ' boxes: how many stacks do they make?'],
              [n, 'Then every box would stand on the ground.'],
              [40, 'There are forty children. That does not say how many stacks they build.'],
              [n - tall, 'Divide the boxes among the stacks. Do not subtract.']])
          ]], { why: 'At each whistle every stack grows by one box. So ' + tall + ' whistles make stacks of ' + tall + ', and ' + n + ' ÷ ' + tall + ' = ' + stacks + '.' }),
          part(say, [
            [num('whistles: the forty', forty, slips.concat([
              [now[0], 'Only a single stack of all the boxes would take that long.'],
              [up(now[0], 40), 'That would be right if no box waited for another.']]))],
            [num('whistles: the champion', champion, over(now[0], 5, 'box', 'boxes', 'on the ground').concat([
              [now[0], 'The champion puts up 5 boxes at each whistle.'],
              [now[0] === n ? null : up(n, 5), 'Count the boxes again. There are more than before.'],
              [forty, 'How many boxes are there in all, and how many does the champion put up at a whistle?']])),
            pick('done first', FIRST, first(champion, forty), FIRST.map(function (f) { return [f, 'Put your two numbers of whistles side by side.']; }))]
          ], { why: 'The tallest stack sets the time of the forty: ' + forty + ' boxes, one after another. The number of boxes sets the time of the champion: ' + divided(now[0], 5, 'whistle') + '.' })
        ]
      };
    }
  });

  // ----- question 3: crews of four sizes on one wall, or on paper chains. Up to a size of its own, a bigger crew is faster.
  // 40 more children save whistles in 30 of the 60 questions. In 30 the smallest crew of the shortest time stands in the table
  var CREWS = range(0, 60).map(function (i) { return [i % 2 ? 'chains' : 'wall', Math.floor(i / 2) % 2, Math.floor(i / 4) % 2]; });
  kind('A1.1.2', {
    id: 'crew', q: 3, land: 2, form: 'Predict', tag: 'how many children', keeps: 'one step for each child at a whistle', list: CREWS,
    make: function (r, item) {
      var wall = item[0] === 'wall', listed = item[1] === 1, gains = item[2] === 1, across, high, all, crews, times, join;
      function time(k) { return Math.max(high, up(all, k)); }
      do {
        across = r.int(5, 16); high = r.int(3, 9); all = across * high;
        crews = r.sample(range(2, across), 2).concat(listed ? [across, r.int(across + 1, 3 * across)] : [r.int(across + 1, 2 * across - 1), r.int(2 * across, 3 * across + 4)]);
        crews = K.sorted(crews); times = crews.map(time);
      } while (across === high || all === 24 || times[0] === times[1] || times[1] === high || (!listed && crews[1] === across - 1));
      join = crews[gains ? r.int(0, 1) : r.int(2, 3)];
      var one = wall ? 'box' : 'ring', more = wall ? 'boxes' : 'rings', saved = time(join) - high;
      function blank(k) {
        var t = time(k), small = k < across;
        return num('whistles with ' + k + ' children', t, small ? over(all, k, one, more, 'missing').concat([
          [high * up(across, k), wall ? 'Some children are free before the row is full. Can they begin the next row?' : 'Some children are free before every chain has its next ring. Can they go on with another chain?'],
          [high, wall ? 'Are there enough children to put up a whole row at each whistle?' : 'Are there enough children to give every chain a ring at each whistle?'],
          [all, 'Only one child alone would need that long.'],
          [up(across, k), wall ? 'That is enough for the lowest row alone.' : 'That gives each chain its first ring.']])
          : [[up(all, k), 'That would be right if no ' + one + ' waited for another.'],
            [1, wall ? 'Can a box of the second row go up at the first whistle?' : 'Can a chain get its second ring at the first whistle?'],
            [across, wall ? 'That is how many boxes stand in a row. How many rows are there?' : 'That is how many chains there are. How many rings has each?'],
            [all, 'Only one child alone would need that long.'],
            [tenth(all / k), 'That would be right if no ' + one + ' waited for another. And a whistle that has begun counts as a whole one.']]);
      }
      return {
        spec: wall ? { job: 'wall', rows: high, in_a_row: across, crews: crews, join: join } : { job: 'chains', chains: across, rings: high, crews: crews, join: join },
        stem: [
          P(wall ? 'At a telematch, children build a wall of boxes: ' + high + ' rows, with ' + across + ' boxes in each row. A box can go up as soon as the box under it is there. At each whistle, a child puts up one box.'
            : 'At a telematch, children make ' + across + ' paper chains, each of ' + high + ' rings. A new ring is looped through the last ring of its chain, so a chain grows by one ring at a time. At each whistle, a child makes one ring.'),
          P('Crews of ' + crews.slice(0, 3).join(', ') + ' and ' + crews[3] + ' children try it, each crew with ' + (wall ? 'a wall' : 'chains') + ' of its own. Nobody stands still while there is a ' + one + ' to ' + (wall ? 'put up' : 'make') + '.')
        ],
        parts: [
          part('The time of each crew', [[blank(crews[0]), blank(crews[1])], [blank(crews[2]), blank(crews[3])]], { rule: 'One mark for the two smaller crews, and one for the two bigger ones.',
            show: [TABLE(['children', 'whistles'], crews.map(function (k, i) { return [String(k), String(times[i])]; }))],
            why: 'The job has ' + all + ' ' + more + '. ' + divided(all, crews[0], 'whistle') + '. ' + divided(all, crews[1], 'whistle') + '. The two bigger crews ' + (wall ? 'put up a whole row at each whistle. The rows go up one after another, so ' + high + ' rows take ' + high + ' whistles.'
              : 'give every chain a ring at each whistle. The rings of a chain come one after another, so ' + high + ' rings take ' + high + ' whistles.') }),
          part('The smallest crew with the shortest time that is possible', [[
            num('children', across, [
              [crews[2], 'That crew is as fast as any. Is there a smaller crew that is just as fast?'],
              [crews[3], 'That crew is as fast as any. Is there a smaller crew that is just as fast?'],
              [crews[1], 'A bigger crew is faster. How many children can work at the same whistle?'],
              [across - 1, wall ? 'With that crew, one place in each row has to wait.' : 'With that crew, one chain has to wait at each whistle.'],
              [high, wall ? 'That is how many rows there are. How many children can put up a box at the same whistle?' : 'That is how many rings a chain has. How many children can make a ring at the same whistle?'],
              [all, 'Most of those children would stand and wait.']])
          ]], { why: wall ? 'A row has ' + across + ' places, so at most ' + across + ' boxes can go up at the same whistle. More children find nothing to do.' : 'There are ' + across + ' chains, so at most ' + across + ' rings can be made at the same whistle. More children find nothing to do.' }),
          part('40 more children join the crew of ' + join, [[
            num('whistles that they save', saved, (saved ? [
              [time(join) - 1, 'Can the job be done in a single whistle?'],
              [time(join) - up(all, join + 40), 'That would be right if no ' + one + ' waited for another.'],
              [0, 'How many ' + more + ' can be ' + (wall ? 'put up' : 'made') + ' at the same whistle? Is a crew of ' + join + ' big enough for that?'],
              [high, 'That is the new time. How much shorter is it than the time of ' + join + ' children?']]
              : [[high, 'That is the time of the bigger crew. How much shorter is it than the time of ' + join + ' children?'],
                [high - 1, 'What would the 40 new children do at the first whistle?'],
                [1, 'What would the 40 new children do at the first whistle?'],
                [up(all, join) - up(all, join + 40), 'That would be right if no ' + one + ' waited for another.']]))
          ]], { why: saved ? 'With ' + (join + 40) + ' children the job takes ' + high + ' whistles in place of ' + time(join) + ', so ' + many(saved, 'whistle is', 'whistles are') + ' saved.'
            : 'The crew of ' + join + ' already ' + (wall ? 'puts up a whole row' : 'gives every chain a ring') + ' at each whistle. The 40 new children only wait.' })
        ]
      };
    }
  });

  // ----- question 4: one total from many cards, in pairs, and by way of piles. More piles shorten the first half of the work and lengthen the second
  var CARDS = (function () { // [cards, piles in the first try, piles in the second]
    var out = [], n, a, b;
    for (n = 12; n <= 80; n += 1) for (a = 2; a < n / 2; a += 1) for (b = a + 1; b <= n / 2; b += 1) {
      if (n % a === 0 && n % b === 0 && Math.log2(n) % 1 !== 0) out.push([n, a, b]);
    }
    return out;
  })();
  function pilesTime(n, k) { return n / k - 1 + k - 1; }
  // Which try is faster, in 60 questions: fewer piles 20, more piles 30, the same time 10
  var DEALS = (function () {
    function some(test, count) { var fit = CARDS.filter(test); return range(0, count).map(function (i) { return fit[Math.floor((i + 0.5) * fit.length / count)]; }); }
    function gap(c) { return pilesTime(c[0], c[2]) - pilesTime(c[0], c[1]); }
    return some(function (c) { return gap(c) > 0; }, 20).concat(some(function (c) { return gap(c) < 0; }, 30), some(function (c) { return gap(c) === 0; }, 10));
  })();
  kind('A1.1.2', {
    id: 'pairs', q: 4, land: 2, form: 'Like that also can?', tag: 'the method', keeps: 'the cards and their total', list: DEALS,
    make: function (r, item) {
      var n = item[0], row = [], left = n, sums = [];
      while (left > 1) { row.push(left); sums.push(Math.floor(left / 2)); left = Math.ceil(left / 2); }
      function piles(k) {
        var size = n / k, t = pilesTime(n, k);
        return num('whistles with ' + k + ' piles', t, [
          [size - 1, 'Then there are ' + k + ' totals on the table. They are not added up yet.'],
          [size + k, 'To add up ' + size + ' cards, a child does one sum fewer than there are cards.'],
          [size - 1 + k, 'How many sums make one total out of ' + k + '?'],
          [size + k - 1, 'How many sums make one total out of ' + size + ' cards?'],
          [size, 'That is how many cards a pile has. What happens to the totals of the piles?'],
          [n - 1, 'That is how long one child alone would need. Here all the piles are added up at the same time.'],
          [size - 1 + Math.ceil(Math.log2(k)), 'The totals are added up by one child, one after another.']]);
      }
      var a = pilesTime(n, item[1]), b = pilesTime(n, item[2]);
      return {
        spec: { cards: n, piles: [item[1], item[2]] },
        stem: [
          P('At the end of a telematch, one total is wanted from ' + n + ' score cards. Forty children can help. One sum takes a child one whistle.'),
          P('**In pairs.** At each whistle, a child takes two cards and hands back one new card with their sum. A card that finds no partner waits for the next whistle.'),
          P('**In piles.** The cards are dealt into equal piles. One child adds up each pile, card after card. Then one child adds up the totals of the piles, one after another.')
        ],
        parts: [
          part('In pairs, until one card is left', [
            [seq('cards on the table before each whistle', row, [
              [row.concat([1]), 'When one card is left, the total is known. Nobody needs another whistle.'],
              [(function () { var out = [], m = n; while (m > 1) { out.push(m); m = Math.floor(m / 2); } return out; })(), 'When the number of cards is odd, one card finds no partner. Is it still on the table?'],
              [row.slice(1).concat([1]), 'Begin with the cards that lie there before the first whistle.'],
              [sums, 'Those are the sums done at each whistle. Write the cards.']])],
            [num('whistles', row.length, [
              [row.length + 1, 'When one card is left, the total is known.'],
              [row.length - 1, 'Are there still two cards on the table then?'],
              [up(n, 2), 'The first whistle does not leave one card. Go on until it does.'],
              [n - 1, 'That is how long one child alone would need.']]),
            num('sums in all', n - 1, [
              [n, 'Each sum turns two cards into one. How many sums take you from ' + n + ' cards to 1?'],
              [sums[0], 'That is the first whistle alone.'],
              [K.sum(row), 'Add up the sums, not the cards.'],
              [row.length, 'That is the number of whistles. Many children add at the same whistle.']])]
          ], { show: [TABLE(['whistle', 'cards before it', 'sums'], row.map(function (c, i) { return [String(i + 1), String(c), String(sums[i])]; }))],
            why: 'Each sum leaves one card fewer, so ' + n + ' cards need ' + (n - 1) + ' sums with any method. The pairs save no sums. They save waiting.' }),
          part('In piles: first with ' + item[1] + ' of them, and then again with ' + item[2], [
            [piles(item[1])], [piles(item[2])]
          ], { why: [item[1], item[2]].map(function (k) { return k + ' piles of ' + n / k + ': ' + (n / k - 1) + ' + ' + (k - 1) + ' = ' + pilesTime(n, k) + ' whistles.'; }).join(' ') + ' ' +
            (a < b ? 'More piles put more children to work, but one child must then add up more totals.' : a > b ? 'More piles put more children to work, and here that saves more than the longer adding at the end costs.' : 'What the smaller piles save at the start, the longer adding at the end costs again.') })
        ]
      };
    }
  });

  // ----- question 5: a screen in place of the court. In time at first and after the change, in 60 questions:
  // yes and yes 15, yes and no 15, no and yes 15, no and no 15
  // [pixels across, pixels down]: both can be halved
  var SCREENS = [[800, 600], [1000, 600], [1200, 600], [1200, 800], [1600, 800], [1600, 900], [1600, 1200], [2000, 1000], [2000, 1200], [2400, 1000], [2400, 1200], [2400, 1600], [3000, 2000]];
  var CHANGES = {   // the sentence, what becomes of the time of a picture, and the pictures a second that are wanted after it
    half: ['The player turns the picture down to half the width and half the height', 1 / 4],
    dbl: ['The player turns the picture up to twice the width and twice the height', 4],
    cores: ['The next phone has a GPU with twice as many cores of the same kind', 1 / 2],
    faster: ['The player asks for twice as many pictures a second', 1],
    slower: ['The player asks for only half as many pictures a second', 1]
  };
  var GAMES = (function () {
    var fits = { yy: [], yn: [], ny: [], nn: [] }, out = [];
    SCREENS.forEach(function (s, si) { [200, 400, 500, 800, 1000, 1200, 1600, 2000, 2400, 3000].forEach(function (cores) { [20, 25, 40, 50, 100, 200].forEach(function (speed) { [20, 25, 40, 50, 60, 100].forEach(function (rate) {
      var share = s[0] * s[1] / cores, t = share / speed;
      if (share % 1 || t % 4 || t < 4 || t > 80) return;
      Object.keys(CHANGES).forEach(function (how) {
        var t2 = t * CHANGES[how][1], rate2 = how === 'faster' ? 2 * rate : how === 'slower' ? rate / 2 : rate;
        if (rate2 % 1 || t * rate === 1000 || t2 * rate2 === 1000) return;
        fits[(t * rate < 1000 ? 'y' : 'n') + (t2 * rate2 < 1000 ? 'y' : 'n')].push([si, cores, speed, rate, how]);
      });
    }); }); }); });
    Object.keys(fits).forEach(function (key) {   // the five changes in turn, as far as they can give this outcome
      var by = {}, hows;
      fits[key].forEach(function (f) { (by[f[4]] = by[f[4]] || []).push(f); });
      hows = Object.keys(CHANGES).filter(function (how) { return by[how]; });
      range(0, 15).forEach(function (i) { var of = by[hows[i % hows.length]]; out.push(of[(i * 7919 + 101) % of.length]); });
    });
    return out;
  })();
  kind('A1.1.2', {
    id: 'pixels', q: 5, land: 2, form: 'Zhng it', tag: 'from the game to the machine', keeps: 'one worker, one pixel at a time', list: GAMES,
    make: function (r, item) {
      var wide = SCREENS[item[0]][0], high = SCREENS[item[0]][1], cores = item[1], speed = item[2], rate = item[3], how = item[4], all = wide * high, share = all / cores, t = share / speed;
      var after = t * CHANGES[how][1], rate2 = how === 'faster' ? 2 * rate : how === 'slower' ? rate / 2 : rate, OK = ['in time', 'too slow'];
      function can(x, per) { return x * per < 1000; }
      function verdict(l, x, per) {
        var right = can(x, per) ? OK[0] : OK[1];
        return pick(l, OK, right, OK.map(function (o) { return [o, 'Share out the 1,000 milliseconds of a second. How many can each of ' + per + ' pictures have?']; }));
      }
      function room(per) { var ms = 1000 / per; return (Math.abs(ms - tenth(ms)) > 1e-9 ? 'about ' : '') + nf(tenth(ms)); }
      var slips = how === 'half' ? [[t / 2, 'Half the width and half the height: what is left of the number of pixels?'], [t, 'Each core has fewer pixels now.'], [4 * t, 'Each core has fewer pixels now, not more.']]
        : how === 'dbl' ? [[2 * t, 'Twice the width and twice the height: what becomes of the number of pixels?'], [t, 'Each core has more pixels now.'], [t / 4, 'Each core has more pixels now, not fewer.']]
          : how === 'cores' ? [[2 * t, 'With more cores, does each one get more pixels or fewer?'], [t, 'The same pixels are shared out among more cores.'], [t / 4, 'The number of cores has changed, and nothing else.']]
            : [[t / 2, 'Does one picture have fewer pixels than before?'], [2 * t, 'Does one picture have more pixels than before?']];
      return {
        spec: { wide: wide, high: high, cores: cores, pixels_a_millisecond: speed, pictures_a_second: rate, then: CHANGES[how][0] },
        stem: [
          P('A game on a phone shows pictures of ' + nf(wide) + ' by ' + nf(high) + ' pixels. The GPU works out every pixel of each picture, and its ' + nf(cores) + ' cores share the pixels out equally. One core finishes ' + speed + ' pixels in a millisecond, and a second has 1,000 milliseconds. The player wants ' + rate + ' new pictures every second.')
        ],
        parts: [
          part('One picture, as it is now', [
            [num('pixels for each core', share, [
              [all, 'That is the whole picture. The cores share it.'],
              [10 * share, 'Count the zeros again: ' + nf(all) + ' ÷ ' + nf(cores) + '.'],
              [share / 10, 'Count the zeros again: ' + nf(all) + ' ÷ ' + nf(cores) + '.'],
              [tenth((wide + high) / cores), 'Multiply the two sides of the picture. Do not add them.'],
              [cores, 'That is how many cores there are. How many pixels does one of them get?']])],
            [num('milliseconds for the picture', t, [
              [share * speed, 'One core finishes ' + speed + ' pixels in every millisecond. Divide.'],
              [all / speed, 'That is the time of one single core for the whole picture.'],
              [10 * t, 'Count the zeros again.'],
              [share, 'That is the number of pixels. How many does a core finish in a millisecond?']]),
            verdict('for ' + rate + ' pictures a second', t, rate)]
          ], { why: nf(wide) + ' × ' + nf(high) + ' = ' + nf(all) + ' pixels, and ' + nf(all) + ' ÷ ' + nf(cores) + ' = ' + nf(share) + ' for each core. ' + nf(share) + ' ÷ ' + speed + ' = ' + nf(t) + ' milliseconds. At ' + rate + ' pictures a second, each picture can have ' + room(rate) + ' milliseconds.' }),
          part(CHANGES[how][0], [[
            num('milliseconds for one picture', after, slips.concat([10, 100].map(function (p) { return [rate2 === rate ? null : Math.round(p * 1000 / rate2) / p, 'That is the time that a picture can have. How long does the GPU need?']; }))),
            verdict('for ' + rate2 + ' pictures a second', after, rate2)
          ]], { why: (how === 'half' ? 'Half the width and half the height leave a quarter of the pixels, so the time is a quarter too: ' + nf(after) + ' milliseconds.'
            : how === 'dbl' ? 'Twice the width and twice the height make four times as many pixels, so the time is four times as long: ' + nf(after) + ' milliseconds.'
              : how === 'cores' ? 'Each core has half as many pixels, so the time is half as long: ' + nf(after) + ' milliseconds.'
                : 'One picture has as many pixels as before, so it still takes ' + nf(after) + ' milliseconds.') + ' At ' + rate2 + ' pictures a second, each picture can have ' + room(rate2) + ' milliseconds.' })
        ]
      };
    }
  });

  // ----- question 6: three jobs out of thirty. In 60 questions each of the three answers is right 60 times out of 180
  var WAYS = { all: 'all at the same time', group: 'group after group', one: 'one after another' }, WAY = [WAYS.all, WAYS.group, WAYS.one];
  // say: the job, with its number n (written out, with 10,000 more beside it for the one job that counts from there). item: one item of it. n: the numbers that it can have. not: a question for each of the two wrong answers.
  // why: what an item needs. rounds: the fewest rounds, for a job done group after group. traps: more slips with that number
  var JOBS = {
    all: [
      { say: function (n) { return 'A phone looks for faces in ' + n + ' photos.'; }, n: [300, 450, 800, 1200], item: 'one photo',
        not: { group: 'Which photo has to be finished before another one can begin?', one: 'To find the faces in photo 2, what do you need to know about photo 1?' }, why: 'No photo needs the result of another one.' },
      { say: function (n) { return 'A map app works out how far each of ' + n + ' bus stops is from your phone, in a straight line.'; }, n: [300, 500, 700, 900], item: 'one bus stop',
        not: { group: 'Which bus stop has to be finished before another one can begin?', one: 'To work out how far stop 2 is, do you need to know how far stop 1 is?' }, why: 'Each distance needs the place of the phone and the place of one stop, and nothing else.' },
      { say: function (n) { return 'A library turns the scans of ' + n + ' old pages into text.'; }, n: [200, 400, 600, 1000], item: 'one page',
        not: { group: 'Which page has to be finished before another one can begin?', one: 'To read the scan of page 2, do you need the text of page 1?' }, why: 'Each page is read from its own scan.' },
      { say: function (n) { return 'An office turns ' + n + ' exam marks into grades. One table says which marks get which grade.'; }, n: [250, 600, 900, 1500], item: 'one mark',
        not: { group: 'Which mark has to be finished before another one can begin?', one: 'To find the grade for one mark, do you need the grade of another?' }, why: 'Each grade needs one mark and the table, and nothing else.' },
      { say: function (n) { return 'A shop checks whether the totals on ' + n + ' receipts are right.'; }, n: [200, 350, 800, 1100], item: 'one receipt',
        not: { group: 'Which receipt has to be finished before another one can begin?', one: 'To check receipt 2, what do you need from receipt 1?' }, why: 'A total needs only the prices on its own receipt.' },
      { say: function (n) { return 'A school puts its logo into the corner of each of the ' + n + ' pictures of a film.'; }, n: [500, 750, 1800, 3000], item: 'one picture',
        not: { group: 'Which picture has to be finished before another one can begin?', one: 'To put the logo on picture 2, do you need the finished picture 1?' }, why: 'Every picture gets the same logo, whatever the other pictures show.' },
      { say: function (n) { return 'A studio draws the ' + n + ' pictures of a short film. Its plan says where every figure stands in each picture.'; }, n: [240, 480, 720, 1440], item: 'one picture',
        not: { group: 'Which picture has to be finished before another one can begin?', one: 'Where does the studio find out how the figures stand in picture 2?' }, why: 'The plan holds everything that a picture needs. No picture needs another one.' },
      { say: function (n, last) { return 'A program finds the prime numbers from 10,001 to ' + last + '. It tries to divide each number by smaller ones.'; }, n: [200, 400, 600, 800], item: 'one number',
        not: { group: 'Which number has to be finished before another one can begin?', one: 'To test 10,002, do you need to know whether 10,001 is prime?' }, why: 'The test of a number needs that number, and no result of another test.' },
      { say: function (n) { return 'A web shop turns ' + n + ' prices from dollars into yen. All of them use the rate of this morning.'; }, n: [150, 420, 950, 2000], item: 'one price',
        not: { group: 'Which price has to be finished before another one can begin?', one: 'To turn one price into yen, do you need another price?' }, why: 'Each price needs itself and the rate, and the rate is known from the start.' },
      { say: function (n) { return 'A website makes a small copy of each of ' + n + ' photos.'; }, n: [120, 350, 640, 1600], item: 'one photo',
        not: { group: 'Which photo has to be finished before another one can begin?', one: 'To make the small copy of photo 2, do you need the one of photo 1?' }, why: 'Each small copy is made from its own photo.' }
    ],
    one: [
      { say: function (n) { return 'A chatbot writes an answer of ' + n + ' words. Before it chooses a word, it reads all the words that are there already.'; }, n: [40, 60, 80, 120], item: 'one word',
        not: { all: 'What must the chatbot have read before it can choose word 5?', group: 'Which two words could be chosen in the same round?' }, why: 'Word 2 cannot be chosen before word 1 is there, and so on to the end.' },
      { say: function (n) { return 'A program reads the last of ' + n + ' records. Each record holds the address of the next, and only the address of the first is known.'; }, n: [20, 35, 50, 90], item: 'reading one record',
        not: { all: 'How does the program find out where record 2 is?', group: 'Which two records could be read in the same round?' }, why: 'The address of a record is known only when the record before it has been read.' },
      { say: function (n) { return 'A robot crosses loose stones in ' + n + ' steps. Before each step, its camera looks at how it stands after the last one.'; }, n: [12, 18, 25, 30], item: 'one step',
        not: { all: 'What must the camera see before step 2 can be planned?', group: 'Which two steps could be planned in the same round?' }, why: 'How the robot stands after a step is known only when the step is done.' },
      { say: function (n) { return 'A program shows a saved board game after turn ' + n + '. The file holds only the moves, so the program plays every turn from the start.'; }, n: [15, 24, 32, 45], item: 'one turn',
        not: { all: 'On which board is turn 2 played?', group: 'Which two turns could be played in the same round?' }, why: 'Each turn starts from the board that the turn before it has left.' },
      { say: function (n) { return 'A program starts with the number 27. It halves an even number, and it turns an odd number into 3 times the number plus 1. It does this ' + n + ' times, each time with the last result.'; }, n: [20, 40, 70, 100], item: 'one new number',
        not: { all: 'Which number does the second step start from?', group: 'Which two of the new numbers could be worked out in the same round?' }, why: 'Each new number is worked out from the last one.' },
      { say: function (n) { return 'A program looks for the best speed of a pump in ' + n + ' tests. It chooses the speed for a test from the result of the last test.'; }, n: [8, 12, 16, 22], item: 'one test',
        not: { all: 'How does the program choose the speed for test 2?', group: 'Which two tests could be run in the same round?' }, why: 'The speed for a test is not known before the last test has a result.' },
      { say: function (n) { return 'A program seals ' + n + ' records. The seal of a record is a number worked out from its text and from the seal of the record before it.'; }, n: [14, 28, 55, 75], item: 'one seal',
        not: { all: 'What goes into the seal of record 2, besides its text?', group: 'Which two seals could be worked out in the same round?' }, why: 'Each seal needs the seal before it.' },
      { say: function (n) { return 'A game works out where a ball is at ' + n + ' moments. It gets each place and speed from those of the moment before.'; }, n: [30, 48, 60, 110], item: 'one moment',
        not: { all: 'What does the game need for moment 2?', group: 'Which two moments could be worked out in the same round?' }, why: 'The place and speed at each moment come from the moment before.' },
      { say: function (n) { return 'A message is locked ' + n + ' times, each lock around the one before. A program opens all the locks.'; }, n: [5, 7, 9, 11], item: 'one lock',
        not: { all: 'Which lock can the program reach at the start?', group: 'Which two locks could be opened in the same round?' }, why: 'A lock can be reached only when the lock around it is open.' },
      { say: function (n) { return 'A website spreads a long list over ' + n + ' pages. Each page shows the address of the next one. A program downloads them all, and it knows only where page 1 is.'; }, n: [6, 13, 17, 26], item: 'one page',
        not: { all: 'How does the program find out where page 2 is?', group: 'Which two pages could be downloaded in the same round?' }, why: 'The address of a page is known only when the page before it is there.' }
    ],
    group: [
      { say: function (n) { return 'A photo app blurs a photo ' + n + ' times. Each time, a pixel gets its new colour from the pixels around it in the last version of the photo.'; }, n: [4, 6, 8, 10], item: 'one pixel in one blur', rounds: function (n) { return n; },
        not: { all: 'Where does the second blur get its colours from?', one: 'In one and the same blur, does a pixel need the new colour of another pixel?' }, why: 'In one blur, all the pixels can be done together. The next blur needs the photo that this one leaves.' },
      { say: function (n) { return 'A neural network of ' + n + ' layers looks at a photo. The first layer reads the photo. Each neuron of a later layer adds up results of the layer before.'; }, n: [5, 7, 12, 20], item: 'one neuron', rounds: function (n) { return n; },
        not: { all: 'What does a neuron of the second layer add up?', one: 'In one and the same layer, does a neuron need the result of another neuron?' }, why: 'The neurons of one layer do not need one another. The next layer needs them all.' },
      { say: function (n) { return 'A game moves the 300 birds of a flock ' + n + ' times. Before each move, a bird looks at where all the others are after the last move.'; }, n: [25, 40, 50, 90], item: 'one bird in one move', rounds: function (n) { return n; }, traps: function (n) { return [[300, 'That is how many birds there are. Can they move at the same time?'], [300 * n, 'That is how many items there are. How many can be done in the first round?']]; },
        not: { all: 'What must a bird see before it makes its second move?', one: 'In one and the same move, does a bird wait until another bird has moved?' }, why: 'In one move, all the birds can be done together. The next move needs all their new places.' },
      { say: function (n) { return 'A film studio works out how a flag moves in the wind: 2,500 points, for ' + n + ' pictures. Each point moves by where the points beside it were in the picture before.'; }, n: [24, 36, 48, 72], item: 'one point in one picture', rounds: function (n) { return n; }, traps: function (n) { return [[2500, 'That is how many points there are. Can they move at the same time?'], [2500 * n, 'That is how many items there are. How many can be done in the first round?']]; },
        not: { all: 'What does a point need before it can move in picture 2?', one: 'In one and the same picture, does a point wait for the new place of another point?' }, why: 'In one picture, all the points can be done together. The next picture needs them all.' },
      { say: function (n) { return 'A program is built from ' + n + ' files. Each file is translated without the others. Then one last step joins all the results.'; }, n: [12, 30, 45, 64], item: 'one file, or the last step', rounds: function () { return 2; }, traps: function (n) { return [[n + 1, 'That is how many items there are. How many of the files can be translated in the first round?'], [n, 'That is how many files there are. Does one of them wait for another?']]; },
        not: { all: 'What must be ready before the last step can begin?', one: 'Does a file have to wait until another file is translated?' }, why: 'All the files can be translated together. Only the last step has to wait for them.' },
      { say: function (n) { return 'A program has ' + n + ' sorted lists. It merges them two by two, and goes on with the longer lists in the same way until one list is left.'; }, n: [8, 16, 32, 64], item: 'one merge', rounds: function (n) { return Math.log2(n); }, traps: function (n) { return [[n, 'How many lists are left after the first round?'], [n - 1, 'That is how many merges there are. How many can be done in the first round?'], [n / 2, 'That is how many merges the first round has. What is left after it?'], [Math.log2(n) + 1, 'When one list is left, nothing is left to merge.']]; },
        not: { all: 'Two merged lists are merged again. When can that begin?', one: 'Does the merge of lists 3 and 4 wait for that of lists 1 and 2?' }, why: 'Each round halves the number of lists. A merge in the next round needs two results of this one.' },
      { say: function (n) { return 'A program fills ' + n + ' rows of a large table. Each number is the sum of two numbers in the row above, and the row above the first is given.'; }, n: [9, 15, 21, 34], item: 'one number', rounds: function (n) { return n; },
        not: { all: 'What must be there before a number of the second row can be worked out?', one: 'In one and the same row, does a number need another number?' }, why: 'The numbers of one row can be worked out together. The next row needs them.' },
      { say: function (n) { return 'A map app makes ' + n + ' smaller and smaller pictures of a map. Each pixel is the average of four pixels in the picture that is one size larger.'; }, n: [3, 5, 6, 7], item: 'one pixel', rounds: function (n) { return n; },
        not: { all: 'What is the smallest picture made from?', one: 'In one and the same picture, does a pixel need another pixel?' }, why: 'The pixels of one picture can be done together. The next smaller picture needs them.' },
      { say: function (n) { return 'A bank works out a total for each of its ' + n + ' branches. From these it works out a total for each of 9 towns, and from those the total for the whole country.'; }, n: [60, 90, 130, 180], item: 'one total', rounds: function () { return 3; }, traps: function (n) { return [[n + 10, 'That is how many totals there are. How many can be worked out in the first round?'], [2, 'Count the groups again: the branches, the towns, and then?'], [n, 'That is how many branches there are. Does one of them wait for another?']]; },
        not: { all: 'What is the total of a town worked out from?', one: 'Does the total of one branch wait for that of another?' }, why: 'The branches can be done together, then the towns together, and then the country.' },
      { say: function (n) { return 'A model of a forest fire has 900 squares and runs for ' + n + ' hours. Whether a square burns depends on the squares beside it an hour before.'; }, n: [10, 18, 24, 36], item: 'one square in one hour', rounds: function (n) { return n; }, traps: function (n) { return [[900, 'That is how many squares there are. Can they be done at the same time?'], [900 * n, 'That is how many items there are. How many can be done in the first round?']]; },
        not: { all: 'What must be known before the second hour can be worked out?', one: 'In one and the same hour, does a square wait for the result of another square?' }, why: 'In one hour, all the squares can be done together. The next hour needs them all.' }
    ]
  };
  var TRIOS = (function () { // for each question: three times [way, place in the bank, which of its four numbers]
    var all = ['all', 'group', 'one'], sets = [], used = { all: 0, group: 0, one: 0 };
    range(0, 24).forEach(function (i) { sets.push([0, 1, 2].map(function (k) { return all[(k * (i % 2 ? 1 : 2) + i) % 3]; })); });
    all.forEach(function (a) { all.forEach(function (b) { if (a !== b) range(0, 6).forEach(function (i) { var t = [a, a]; t.splice(i % 3, 0, b); sets.push(t); }); }); });
    return sets.map(function (t) { return t.map(function (way) { var n = used[way]++; return [way, (n * 3 + Math.floor(n / 10)) % 10, Math.floor(n / 10) % 4]; }); });
  })();
  kind('A1.1.2', {
    id: 'waits', q: 6, land: 3, form: 'Can or not?', tag: 'the job, and what one item of it is', keeps: 'the test: does an item wait?', list: TRIOS,
    make: function (r, item) {
      var jobs = item.map(function (t) { var job = JOBS[t[0]][t[1]]; var n = job.n[t[2]]; return { way: t[0], job: job, n: n, say: job.say(nf(n), nf(10000 + n)) }; });
      return {
        spec: { jobs: jobs.map(function (j) { return [j.say, j.job.item]; }) },
        stem: [
          P('Three jobs of real computers. For each one there are more cores than items. In one round a core finishes one item, and it can begin an item as soon as everything that the item needs is ready.'),
          TABLE(['job', 'what the computer does', 'one item is'], jobs.map(function (j, i) { return [String(i + 1), j.say, j.job.item]; }))
        ],
        parts: [
          part('How the items of each job can be done, and the fewest rounds that the job takes', jobs.map(function (j, i) {
            var n = j.n, job = j.job, rounds = j.way === 'all' ? 1 : j.way === 'one' ? n : job.rounds(n);
            return { f: [
              pick('job ' + (i + 1) + ': its items', WAY, WAYS[j.way], ['all', 'group', 'one'].map(function (w) { return job.not[w] ? [WAYS[w], job.not[w]] : null; })),
              num('job ' + (i + 1) + ': rounds', rounds, (job.traps ? job.traps(n) : []).concat(j.way === 'all' ? [
                [n, 'That is how many items there are. How many can be done in the first round?'],
                [0, 'Every item must still be done once.'],
                [2, 'What is left to do after the first round?']]
                : j.way === 'one' ? [
                  [1, 'Which items have everything that they need in the first round?'],
                  [n - 1, 'Each item takes a round of its own, the first one too.'],
                  [n + 1, 'Each item takes a round of its own. Count them again.']]
                  : [[1, 'Which items have everything that they need in the first round?'],
                    [rounds - 1, 'The first group takes a round too.'],
                    [rounds + 1, 'One round for each group. Count the groups again.']]))
            ], why: 'Job ' + (i + 1) + ': ' + job.why + ' ' + (rounds === 1 ? 'One round.' : nf(rounds) + ' rounds.') };
          }), { rule: 'One mark for each job.' })
        ]
      };
    }
  });
});
