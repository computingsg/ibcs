/* The fresh questions of unit A1.3.1, The operating system: the computer's stage manager. Only the page of this unit loads this script: see "Fresh questions" in site/README.md.
   This unit prints no code. tools/fresh/a1_0301.py answers each question again with code/ask_desk.py, the model that the unit's pages were made from. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, P = K.P, TABLE = K.TABLE, nf = K.nf, range = K.range;
  K.listings('A1.3.1', {}, {});
  function until(f) { var tries = 0, x; do { x = f(); tries += 1; if (tries > 60000) throw new Error('no question after 60,000 tries'); } while (!x); return x; }
  function low(s) { return s.charAt(0).toLowerCase() + s.slice(1); }

  // ---------- question 1: an old thing with one program, and an app that does the same ----------
  // name, what it does, its part, the app, [facts about the task], [facts about the part, for whoever works it], what the app asks for, [a change of the task, a change that no program sees]
  var OLD = [
    { a: 'a toy piano', it: 'toy piano', does: 'It plays a tune at the press of a button.', part: 'loudspeaker', app: 'plays the same tune', task: ['which notes the tune has', 'how long each note lasts'], own: ['how the chip of the loudspeaker takes a sound', 'how the chip of the loudspeaker is made louder'], ask: 'how to ask the operating system for a sound', change: 'From now on, both must play another tune.' },
    { a: 'a digital spirit level', it: 'spirit level', does: 'It shows whether a shelf is straight.', part: 'motion sensor', app: 'shows the same', task: ['from which tilt on a shelf counts as \u201cnot straight\u201d', 'whether the tilt is shown as a number or as a bubble'], own: ['in which form the motion sensor sends its numbers', 'how the motion sensor is woken up'], ask: 'how to ask the operating system for the tilt', change: 'From now on, both must show a green tick when the shelf is straight.' },
    { a: 'a light meter', it: 'light meter', does: 'It tells a photographer how bright a room is.', part: 'light sensor', app: 'does the same', task: ['which camera setting fits which brightness', 'from which brightness on it says \u201ctoo dark\u201d'], own: ['in which form the light sensor sends its numbers', 'how long the light sensor needs before its number is right'], ask: 'how to ask the operating system for the brightness', change: 'From now on, both must give the setting for a second kind of camera too.' },
    { a: 'a dictaphone', it: 'dictaphone', does: 'It records a voice.', part: 'microphone', app: 'does the same', task: ['after how many minutes a recording ends', 'what a new recording is called'], own: ['how the chip of the microphone sends a sound', 'how the chip of the microphone is switched on'], ask: 'how to ask the operating system for the sound of the microphone', change: 'From now on, both must end a recording after one minute of silence.' },
    { a: 'an electronic magnifier', it: 'magnifier', does: 'It shows small print in large letters.', part: 'camera', app: 'does the same', task: ['how many times larger the letters shall be', 'which colours are easy to read'], own: ['how the chip of the camera sends a picture', 'how the chip of the camera is told to look closer'], ask: 'how to ask the operating system for a picture', change: 'From now on, both must show white letters on black.' },
    { a: 'a pocket lamp for sailors', it: 'pocket lamp', does: 'It blinks SOS, a call for help.', part: 'lamp', app: 'blinks the same with the lamp of the phone', task: ['which flashes are long and which are short', 'how long the pause between two calls is'], own: ['how the chip of the lamp is switched on and off', 'how the chip of the lamp is told to shine more brightly'], ask: 'how to ask the operating system to switch the lamp on', change: 'From now on, both must blink twice as fast.' }
  ];
  var NOBODY = ['what the # costs', 'in which country the # was made', 'what the # weighs'], NO = 'what to do when the operating system says no';
  // how many of the four facts both programs need, only the old one, only the app, neither. Of the 60, the part changes in 20, the task in 20, nothing that a program sees in 20
  var NEEDS = [[1, 1, 1, 1], [1, 2, 1, 0], [2, 1, 1, 0], [1, 1, 2, 0], [0, 2, 1, 1], [1, 1, 1, 1], [2, 1, 0, 1], [0, 1, 2, 1], [1, 2, 0, 1], [2, 0, 1, 1]];
  kind('A1.3.1', {
    id: 'knows', q: 1, land: 1, form: 'Compare', tag: 'who fetches', keeps: 'the task, and the part that does it', list: range(0, 60),
    make: function (r, item) {
      var o = OLD[(item + Math.floor(item / 6)) % 6], mix = NEEDS[Math.floor(item / 6)], turn = item % 3, WHO = ['both programs', 'only the ' + o.it, 'only the phone app', 'neither of the two'];
      var banks = [o.task, o.own, [o.ask, NO], NOBODY.map(function (x) { return x.replace('#', o.part); })];
      var four = r.shuffle([].concat.apply([], mix.map(function (n, who) { return r.sample(banks[who], n).map(function (t) { return { t: t, who: who }; }); })));
      var ASK = [
        ['', 'the app does this task too. Does it get by without this?', 'the ' + o.it + ' does this task too. Does it get by without this?', 'think of the task. Who decides this, if not the program?'],
        ['in the phone, which software speaks to the ' + o.part + '?', '', 'in the phone, which software speaks to the ' + o.part + '?', 'who works the ' + o.part + ' in the ' + o.it + '?'],
        ['is there an operating system in the ' + o.it + '?', 'is there an operating system in the ' + o.it + '?', '', 'the app cannot reach the ' + o.part + ' by itself. What must it do?'],
        ['would any program work in another way if this were different?', 'would its program work in another way if this were different?', 'would the app work in another way if this were different?', '']
      ];
      function ask(x, i) { return pick(i + 1 + ': ' + x.t, WHO, WHO[x.who], WHO.map(function (w, j) { return [w, 'Fact ' + (i + 1) + ': ' + ASK[x.who][j]]; })); }
      var SAY = ['The next model of each is built with another make of ' + o.part + '.', o.change, 'The next model of each gets a case of another colour, with the same parts in it.'][turn];
      var OWN = ['its program', 'nothing'], APP = ['the app', 'the driver', 'nothing'], own = OWN[turn === 2 ? 1 : 0], app = APP[[1, 0, 2][turn]];
      return {
        spec: { thing: o.it, part: o.part, facts: four.map(function (x) { return x.t; }), change: SAY },
        stem: [
          P('Here is ' + o.a + '. ' + o.does + ' It has no operating system: its one program works the ' + o.part + ' itself. An app on a phone ' + o.app + ', and the phone has an operating system. Which of the two programs has to know each of these facts?')
        ],
        parts: [
          part('Four facts', [[ask(four[0], 0), ask(four[1], 1)], [ask(four[2], 2), ask(four[3], 3)]], { why: 'The task belongs to both. What the ' + o.part + ' needs is hidden from the app: the driver knows it. In return, the app must be able to ask, and to live with a \u201cno\u201d.' }),
          part(SAY + ' What must be changed in the software?', [
            [pick('on the ' + o.it, OWN, own, OWN.map(function (w) { return [w, 'On the ' + o.it + ': ' + (turn === 2 ? 'which program sees this?' : 'there is one program, and it does everything. Does this change reach it?')]; })),
             pick('on the phone', APP, app, [
               ['the app', turn === 0 ? 'On the phone: what does the app ask for? Does it name the make of the ' + o.part + '?' : 'On the phone: which program sees the colour of a case?'],
               ['the driver', turn === 1 ? 'On the phone: the ' + o.part + ' is the same as before. Who knows about the task?' : 'On the phone: which program sees the colour of a case?'],
               ['nothing', turn === 0 ? 'On the phone: who speaks to the ' + o.part + ', and in which language?' : 'On the phone: who knows about the task?']])]
          ])
        ]
      };
    }
  });

  // ---------- question 2: a desk, its list, and somebody who tells nobody ----------
  var DESKS = [
    ['a museum', 'audio guides', 'A guard', 'the cupboard'], ['a concert in a park', 'blankets', 'A musician', 'the chest'], ['a ski school', 'ski helmets', 'A trainer', 'the cupboard'],
    ['an old mine, now open for visits', 'head lamps', 'A guide', 'the chest'], ['a camp site', 'air pumps', 'A cook', 'the shed'], ['a car race', 'ear protectors', 'A mechanic', 'the box']
  ];
  var GROUPS = ['a family', 'a couple', 'a school class', 'a youth club', 'a group of tourists', 'a football team'];
  // Of the 60, the desk says yes and enough are there in 15, yes and too few are there in 15, no although enough are there in 15, no and too few are there in 15
  kind('A1.3.1', {
    id: 'list', q: 2, land: 1, form: 'Sabo', tag: 'one captain goes round the desk', keeps: 'a desk, its list and what it lends', list: range(0, 60),
    make: function (r, item) {
      var want = item % 4, d = DESKS[(item + Math.floor(item / 6)) % 6], took = want === 1 || (want !== 2 && Math.floor(item / 4) % 2 === 0), it = until(function () {
        var n = r.int(12, 40), list = n, there = n, lines = [], who = r.shuffle(GROUPS), secret = r.int(1, 2), i, k, back;
        for (i = 0; i < 4; i++) {
          back = i > 0 && i !== secret && r.bool(0.4); k = i === secret ? r.int(2, 6) : r.int(2, 9);
          if (i === secret) { if (took) { if (k > there) return null; there -= k; } else { if (there + k > n) return null; there += k; } lines.push({ what: took ? 'takes' : 'puts back', n: k, secret: true }); }
          else if (back) { if (list + k > n || there + k > n) return null; list += k; there += k; lines.push({ what: 'brings back', n: k, who: who[i] }); }
          else { if (k > list || k > there) return null; list -= k; there -= k; lines.push({ what: 'asks for', n: k, who: who[i] }); }
        }
        k = r.int(3, 20);
        var yes = k <= list, enough = k <= there;
        return there >= 1 && list >= 1 && list !== there && k !== list && k !== there && (yes ? (enough ? 0 : 1) : enough ? 2 : 3) === want && lines.filter(function (x) { return x.what === 'brings back'; }).length < 2 && { n: n, list: list, there: there, lines: lines, k: k, last: who[4] };
      });
      var THING = d[1], yes = it.k <= it.list, got = yes ? Math.min(it.k, it.there) : 0, secretN = it.lines.filter(function (x) { return x.secret; })[0].n, times = ['9.10', '9.20', '9.30', '9.40'];
      function tell(x) { return x.secret ? (took ? d[2] + ' is in a hurry, takes ' + x.n + ' out of ' + d[3] + ' and tells nobody.' : d[2] + ' finds ' + x.n + ' lying about, puts them into ' + d[3] + ' and tells nobody.') : x.who.charAt(0).toUpperCase() + x.who.slice(1) + (x.what === 'asks for' ? ' asks the desk for ' + x.n + ', and gets them.' : ' brings ' + x.n + ' back to the desk.'); }
      var EFFECT = ['two programs could write over each other\u2019s data', 'a free piece would never be given to a program', 'the other programs would get their turns later', 'the operating system would see it on its list'], effect = EFFECT[took ? 0 : 1];
      return {
        spec: { start: it.n, lines: it.lines.map(function (x) { return [x.what, x.n]; }), asks: it.k },
        stem: [
          P('At ' + d[0] + ', a desk lends ' + THING + '. They lie in ' + d[3].replace('the ', 'a ') + ', and the desk keeps a list of how many are in it. At 9.00 there are ' + it.n + ' on the list and ' + it.n + ' in ' + d[3] + '. The desk believes its list, and does not look.'),
          TABLE(['time', 'what happens'], it.lines.map(function (x, i) { return [times[i], tell(x)]; }))
        ],
        parts: [
          part('At 9.45', [
            [num('on the list', it.list, [[it.there, 'The list: who tells the desk, and who does not?'], [it.n, 'The list: start with ' + it.n + ', and follow the lines one by one.'], [it.list - secretN, 'The list: does the desk know about everybody in the table?'], [it.list + secretN, 'The list: does the desk know about everybody in the table?']]),
             num('in ' + d[3], it.there, [[it.list, 'In ' + d[3] + ': does a number change only when the desk hears of it?'], [it.n, 'In ' + d[3] + ': start with ' + it.n + ', and follow the lines one by one.'], [it.list + (took ? secretN : -secretN), 'In ' + d[3] + ': does this line of the table add some, or take some away?']])]
          ], { show: [TABLE(['time', 'on the list', 'in ' + d[3]], [['9.00', String(it.n), String(it.n)]].concat((function () { var a = it.n, b = it.n; return it.lines.map(function (x, i) { var s = x.what === 'takes' || x.what === 'asks for' ? -x.n : x.n; if (!x.secret) a += s; b += s; return [times[i], String(a), String(b)]; }); })()))] }),
          part('At 9.50, ' + it.last + ' asks the desk for ' + it.k + '.', [
            [pick('the desk says', ['yes', 'no'], yes ? 'yes' : 'no', [['yes', 'The desk: what does it look at before it answers?'], ['no', 'The desk: what does it look at before it answers?']]),
             num(THING + ' that ' + it.last.replace(/^an? /, 'the ') + ' gets', got, [[it.k, yes ? 'The group: that is what it asks for. How many are really there?' : 'The group: what did the desk say?'], [it.there, yes ? 'The group: would it take more than it asked for?' : 'The group: what did the desk say?'], [it.list, 'The group: that is the number on the list.'], [0, 'The group: what did the desk say, and is there nothing left at all?']])]
          ]),
          part('Now think of a computer. The desk is the operating system, and ' + d[3] + ' is main memory. Suppose a program could do what ' + d[2].replace(/^An? /, 'the ') + ' did.', [
            [pick('the trouble', EFFECT, effect, EFFECT.map(function (e, i) { return [e, i === 2 ? 'The trouble: is this about time, or about room?' : i === 3 ? 'The trouble: who writes on the list, if the program tells nobody?' : took ? 'The trouble: on the list this piece is still free. Who may get it next?' : 'The trouble: what does the list say about this piece, and what is true?']; }))]
          ])
        ]
      };
    }
  });

  // ---------- question 3: one thing in the middle, in other trades ----------
  // [the stem: # and @ are the two numbers of the first case, way 1, way 2, singular and plural of the two sides, what is counted, one of them]
  var TRADES = [
    { say: 'In a street of shops, customers pay with an app on the phone. There are two ways to build the links. **Way 1:** every shop has a link to every payment app. **Way 2:** all of them share one common QR label. Each shop is linked to it once, and so is each app.', A: ['shop', 'shops'], B: ['payment app', 'payment apps'], what: 'links', two: 'with the common label' },
    { say: 'A firm makes games for several makes of games console. There are two ways to do it. **Way 1:** for each game and each console, a program of its own is written. **Way 2:** the firm buys an engine, software that stands between the two. Each game is written once, for the engine, and the engine is fitted once to each console.', A: ['game', 'games'], B: ['console', 'consoles'], what: 'pieces of software', two: 'with the engine' },
    { say: 'A firm sells electric gadgets in countries whose wall sockets differ. There are two ways to do it. **Way 1:** for each gadget and each kind of socket, a charger of its own is designed. **Way 2:** there is one common plug. Each gadget gets one cable that ends in this plug, and each kind of socket gets one charger that takes it.', A: ['gadget', 'gadgets'], B: ['kind of socket', 'kinds of sockets'], what: 'designs', two: 'with the common plug' },
    { say: 'Hotels order bread for the morning from several bakeries. There are two ways to bring it. **Way 1:** every bakery sends a van to every hotel. **Way 2:** there is a hall in the middle. Each bakery sends one van to the hall, and from the hall one van goes to each hotel.', A: ['bakery', 'bakeries'], B: ['hotel', 'hotels'], what: 'trips of a van', two: 'with the hall' }
  ];
  // Of the 60, way 2 needs more in the second case in 25, as many as way 1 in 5, and fewer in 30
  var SMALL = { more: [[1, 3], [1, 4], [1, 5], [1, 6], [1, 8], [3, 1], [4, 1], [5, 1], [6, 1], [9, 1]], same: [[2, 2]], fewer: [[2, 3], [3, 2], [2, 4], [4, 2], [3, 3], [2, 5], [5, 2], [3, 4], [4, 3]] };
  kind('A1.3.1', {
    id: 'middle', q: 3, land: 2, form: 'Predict', tag: 'the scale', keeps: 'two ways to bring two sides together', list: range(0, 60),
    make: function (r, item) {
      var t = TRADES[(item + Math.floor(item / 4)) % 4], sort = item % 12 === 7 ? 'same' : item % 12 < 5 ? 'more' : 'fewer', two = r.pick(SMALL[sort]), one = [r.int(6, 40), r.int(5, 14)], side = r.int(0, 1), grow = side === 0 ? [one[0] + 1, one[1]] : [one[0], one[1] + 1];
      function size(s) { return nf(s[0]) + ' ' + t.A[s[0] === 1 ? 0 : 1] + ' and ' + nf(s[1]) + ' ' + t.B[s[1] === 1 ? 0 : 1]; }
      function pair(s, more) {
        var a = s[0] * s[1], b = s[0] + s[1], name = size(s) + ': ';
        return [num(name + 'way 1', a, [[b, 'Way 1: does one of them for each side do, or is there one for every pair?'], [s[0], 'Way 1: how many does a single ' + t.A[0] + ' need?'], [s[1], 'Way 1: that is for one ' + t.A[0] + '. How many are there?']]),
          num(name + 'way 2', b, [[a, 'Way 2: nobody has to reach everybody now. What does each of them need?'], [s[0], 'Way 2: that is one side. What does the other side need?'], [s[1], 'Way 2: that is one side. What does the other side need?'], [b + 1, 'Way 2: does the thing in the middle need one for itself?']])].concat(more || []);
      }
      var W = ['fewer than way 1', 'as many as way 1', 'more than way 1'], is = W[{ fewer: 0, same: 1, more: 2 }[sort]];
      return {
        spec: { sides: [t.A[1], t.B[1]], one: one, two: two, grow: side },
        stem: [P(t.say)],
        parts: [
          part('How many ' + t.what + ' does each way need?', [pair(one), pair(two, [pick('here, way 2 needs', W, is, W.map(function (w) { return [w, 'Compare your two numbers for ' + size(two) + '.']; }))])], {
            why: 'Way 1 needs one for every pair: ' + one[0] + ' \u00d7 ' + one[1] + ' = ' + nf(one[0] * one[1]) + ', and ' + two[0] + ' \u00d7 ' + two[1] + ' = ' + two[0] * two[1] + '. Way 2 needs one for each of them: ' + one[0] + ' + ' + one[1] + ' = ' + (one[0] + one[1]) + ', and ' + two[0] + ' + ' + two[1] + ' = ' + (two[0] + two[1]) + '.' }),
          part('Back to ' + size(one) + '. One more ' + (side ? t.B[0] : t.A[0]) + ' comes.', [
            [num('way 1 needs so many more', grow[0] * grow[1] - one[0] * one[1], [[1, 'Way 1: whom must the new ' + (side ? t.B[0] : t.A[0]) + ' reach?'], [grow[0] * grow[1], 'Way 1: that is all of them. How many are new?'], [one[side], 'Way 1: those are the ' + (side ? t.B[1] : t.A[1]) + ' that were there already. Whom must the new one reach?']]),
             num('way 2 needs so many more', 1, [[grow[0] * grow[1] - one[0] * one[1], 'Way 2: must the new ' + (side ? t.B[0] : t.A[0]) + ' reach everybody by itself?'], [grow[0] + grow[1], 'Way 2: that is all of them. How many are new?'], [0, 'Way 2: how does the new one reach the middle?'], [2, 'Way 2: must the other side do anything?']])]
          ], { why: 'This is why an operating system stands between programs and devices: a new device needs one driver, and not a change in every program.' })
        ]
      };
    }
  });

  // ---------- question 4: in turns, in a queue, in parts ----------
  var WAYS = ['in turns', 'in a queue', 'in parts'];
  var DAILY = [
    ['Three sisters and one window seat on a long train ride: they swap places at every station.', 'Three singers and one microphone: each sings one verse, then the next one sings, and so it goes round all evening.', 'Three babies and one grandmother: she rocks each of them for a minute, then the next, and begins again.', 'Three painters and one ladder: each goes up for a few strokes, then the next, until all three are done.', 'Three friends and one pair of skis: each goes down the hill once, then the next, all afternoon.', 'Three cooks and one sharp knife: each cuts a few onions and passes it on, again and again.'],
    ['Three cakes and one small oven: each cake is baked to the end before the next one goes in.', 'Three people and one machine for passport photos: the next one goes in when all photos of the last one are out.', 'Three guests and one pianist: the song of each guest is played to its end before the next one begins.', 'Three balloons and one pump: each is filled and tied before the next one is put on.', 'Three keys and one machine that copies keys: each copy is finished before the next key is put in.', 'Three long letters and one typist: each letter is typed to the end, in the order in which they came.'],
    ['Three families and one garden bed: a third of it belongs to each of them, all summer.', 'Three clubs and one large hall: curtains divide it, and all three train at the same time.', 'Three brothers and one wardrobe: each of them has two shelves of it.', 'Three firms and one floor of an office building: each has rooms of its own.', 'Three languages and one sign at a station: each has a line of it.', 'Three painters and one long wall: each paints a third of it, all on the same day.']
  ];
  var SEEN = [
    ['A song plays on while you type a letter, on a computer with one core.', 'A film and a clock both seem to move at the same time, on a computer with one core.', 'While a virus scanner works, every other program gets a little slower, on a computer with one core.', 'You play a game, and a download goes on meanwhile, on a computer with one core.', 'Two programs on one core both count to a million, and they are finished at almost the same moment.', 'The more programs are busy on one core, the longer each of them takes.'],
    ['Thirty pages of a friend come out of the printer, and then your one page.', 'Three people print at the same moment, and no page of one lies between the pages of another.', 'The window of the printer says: \u201cTwo documents before yours\u201d.', 'You send three models to a 3D printer at night. In the morning two are finished, and the third is half done.', 'A shop sends forty labels to one label printer. Each comes out whole, in the order in which they were sent.', 'You press \u201cprint\u201d twice by mistake, and the whole letter comes out two times, one after the other.'],
    ['Six programs are open, and each of them finds its data where it left it.', 'One program fills half of main memory, and the others must manage with the rest.', 'Two windows stand side by side on one screen.', 'Each pupil has 5 GB of the school\u2019s drive.', 'A program tries to read a place in main memory that belongs to another one, and is stopped.', 'A program closes, and its piece of main memory is given to a new one.']
  ];
  // what would be seen if it were shared in another way: [the thing, the other way, what happens, three things that do not, a question that leads]
  var WRONG = [
    ['the processor', 'in a queue: each program keeps it until it has finished', 'The music stops until a large file has been saved.', ['The pages of two letters lie mixed in the tray.', 'Every program becomes a little slower.', 'Two programs write over each other\u2019s data.'], 'One program saves a large file, and another one plays music. Who has the processor, and how long?'],
    ['a printer', 'in turns: one page for each letter, again and again', 'The pages of two letters lie mixed in the tray.', ['Your page comes out after all the pages of a friend.', 'Every sheet shows pieces of two letters.', 'The music stops while a letter is printed.'], 'Two people print a letter of three pages each. Write down whose page comes out first, second and third.'],
    ['a printer', 'in parts: each letter gets a piece of it all the time', 'Every sheet shows pieces of two letters.', ['The pages of two letters lie mixed in the tray.', 'Your page comes out after all the pages of a friend.', 'The second letter is lost.'], 'Two people print at the same moment, and nobody waits. What is then on the first sheet?'],
    ['main memory', 'in a queue: one program has all of it until it ends', 'You must close one program before you can open the next.', ['Two programs write over each other\u2019s data.', 'Every program has a little less room than now.', 'The data stays there when the power is off.'], 'One program is open, and you click on a second one. Where could its data go?'],
    ['the screen', 'in a queue: one program has all of it until it ends', 'You see your second window only after closing the first.', ['Two windows stand side by side.', 'You see one window for a moment, then the other, then the first one again.', 'Every window gets smaller.'], 'Two programs are open. Who has the screen, and how long?'],
    ['the screen', 'in turns: a second for each window, again and again', 'You see one window for a moment, then the other, then the first one again.', ['You see your second window only after closing the first.', 'Two windows stand side by side, and both are always there.', 'Every window gets smaller.'], 'Two programs are open. What is on the screen in the first second, and what in the next?']
  ];
  kind('A1.3.1', {
    id: 'share', q: 4, land: 2, form: 'Translate', tag: 'the thing that all three want', keeps: 'three ways to share it', list: range(0, 60),
    make: function (r, item) {
      var w = WRONG[item % 6], orders = [[0, 1, 2], [1, 1, 0], [2, 2, 1], [0, 0, 2], [1, 2, 0], [2, 0, 1], [0, 2, 0], [1, 0, 1], [2, 1, 2], [0, 1, 1]][Math.floor(item / 6)], turned = [[1, 2, 0], [0, 2, 2], [1, 0, 0], [2, 1, 1], [0, 1, 2], [1, 1, 0], [2, 2, 1], [0, 0, 2], [2, 0, 1], [0, 2, 1]][(Math.floor(item / 6) + item) % 10], used = [];
      function take(bank, s) { var x = r.pick(bank[s].filter(function (t) { return used.indexOf(t) < 0; })); used.push(x); return { t: x, s: s }; }
      var three = orders.map(function (s) { return take(DAILY, s); }), seen = turned.map(function (s) { return take(SEEN, s); });
      var HINT = [['', 'does one of them finish before the next one begins?', 'do all of them have it at the same moment?'], ['does anybody get a second go before the next one begins?', '', 'do all of them have it at the same moment?'], ['does anybody have to wait until it is free?', 'does anybody have to wait until it is free?', '']];
      function ask(x, i) { return pick(i + 1 + ': ' + x.t, WAYS, WAYS[x.s], WAYS.map(function (v, j) { return [v, 'Number ' + (i + 1) + ': ' + HINT[x.s][j]]; })); }
      var E = r.shuffle([w[2]].concat(w[3]));
      return {
        spec: { daily: three.map(function (x) { return x.t; }), seen: seen.map(function (x) { return x.t; }), thing: w[0], other: w[1], effects: E },
        stem: [P('Several want the same thing, and there is only one of it. They can share it in three ways. **In turns:** each has it for a short time, again and again. **In a queue:** each keeps it until the end, and then comes the next. **In parts:** each has a piece of its own, all the time.')],
        parts: [
          part('Three things in daily life. How are they shared?', [three.map(ask)]),
          part('Three things that somebody sees at a computer. How does the operating system share the hardware here?', [seen.map(ask)], { why: 'One core is shared in turns, a printer in a queue, and main memory, storage and the screen in parts.' }),
          part('Suppose the operating system shared ' + w[0] + ' ' + w[1] + '.', [
            [pick('then', E, w[2], E.map(function (e) { return [e, w[4]]; }))]
          ])
        ]
      };
    }
  });

  // ---------- question 6: does this machine need an operating system? ----------
  // class: 0 nothing to do, 1 only to share, 2 only to hide, 3 both. [the machine, what runs on its processor, its parts]
  var MACHINES = [
    [['an egg timer', 'one program, which counts down', 'the same buzzer and the same button in every one'], ['a tyre gauge', 'one program, which shows the pressure', 'the same sensor and the same display in every one'], ['a fridge alarm', 'one program, which beeps when the door stays open', 'the same switch and the same buzzer in every one'], ['a candle with a small lamp', 'one program, which lets the lamp flicker', 'the same lamp in every one'], ['a soap dispenser', 'one program, which starts a pump', 'the same sensor and the same pump in every one'], ['a door chime', 'one program, which plays three notes', 'the same loudspeaker in every one']],
    [['a bread maker', 'three programs at the same time: for the heat, for the motor and for the clock', 'the same parts in every one'], ['a toy dog that walks', 'three programs at the same time: for its legs, its voice and its ears', 'the same parts in every one'], ['an exercise bike', 'three programs at the same time: for the brake, the pulse and the map on its screen', 'the same parts in every one'], ['a robot that picks tomatoes', 'four programs at the same time: for the wheels, the arm, the camera and the battery', 'the same parts in every one'], ['a game for the back seat of a car', 'two programs at the same time: the game, and the sound', 'the same parts in every one'], ['a machine that folds shirts', 'two programs at the same time: for its left arm and its right arm', 'the same parts in every one']],
    [['a ticket machine for small cinemas', 'one program, which sells tickets', 'any printer and any screen: each cinema connects its own'], ['a sign for shop windows', 'one program, which shows pictures', 'any screen: each shop connects its own'], ['a box that reads texts aloud in museums', 'one program, which plays a text', 'any loudspeaker: each museum connects its own'], ['a cutter for paper patterns', 'one program, which moves a knife', 'any cutting table: each customer connects one'], ['a clock for church towers', 'one program, which moves the hands', 'any motor: each tower has another one'], ['a counter for visitors', 'one program, which counts', 'any sensor at the door: each customer buys one']],
    [['a computer in a travel agency', 'mail, maps and bookings at the same time', 'any printer and any screen'], ['a box for films under a television', 'several apps at the same time, from many firms', 'any television and any remote control'], ['a computer in a radio studio', 'five programs at the same time', 'any microphone and any mixing desk'], ['a tablet for doctors', 'several apps at the same time', 'any measuring instrument: new ones are connected every year'], ['a computer on a fishing boat', 'the map, the weather and the radio at the same time', 'any make of depth sounder and radio'], ['a computer in a workshop for bicycles', 'the shop, the repairs and the mail at the same time', 'any scanner and any till']]
  ];
  var THREE = [[0, 1, 3], [1, 2, 0], [2, 3, 1], [3, 0, 2], [0, 2, 2], [1, 1, 0], [2, 0, 1], [3, 1, 2], [0, 3, 1], [1, 0, 3], [2, 2, 3], [3, 3, 0]];   // the classes of the three machines: 9 of each in 12 questions
  // Of the 60, the program still fits beside an operating system in 30
  kind('A1.3.1', {
    id: 'need', q: 6, land: 3, form: 'Like that also can?', tag: 'one program at a time, or many', keeps: 'the two jobs of an operating system', list: range(0, 60),
    make: function (r, item) {
      var JOBS = ['neither', 'only to share', 'only to hide', 'both'], classes = r.shuffle(THREE[item % 12]), fits = Math.floor(item / 12 + item) % 2 === 0, used = [];
      var three = classes.map(function (c) { var m = r.pick(MACHINES[c].filter(function (x) { return used.indexOf(x) < 0; })); used.push(m); return { m: m, c: c }; });
      var it = until(function () {
        var all = r.pick([64, 128, 256, 512]), os = r.int(3, 20) * 8 + r.pick([0, 4]), own = r.int(4, 90) * 4, left = all - os, start = r.pick([0.2, 0.3, 0.4, 0.5, 0.6, 0.8]), times = r.pick([5, 6, 8, 10, 11, 12, 15, 20, 21]), more = Math.round((times - 1) * start * 10) / 10;
        return left > 20 && own < all && Math.abs(left - own) >= 8 && (own <= left) === fits && more === Math.floor(more) && more >= 2 && { all: all, os: os, own: own, left: left, start: start, more: more, ready: Math.round((more + start) * 10) / 10 };
      });
      function ask(x, i) {
        var label = 'Machine ' + (i + 1) + ': ', share = 'how many programs want its processor at the same time?', hide = 'can its program know the parts once and for all?';
        return pick(i + 1 + ': ' + x.m[0], JOBS, JOBS[x.c], JOBS.map(function (j, n) { return [j, label + ((n & 1) !== (x.c & 1) ? share : hide)]; }));
      }
      var FIT = ['fits into the rest', 'does not fit any more'];
      return {
        spec: { machines: three.map(function (x) { return x.m; }), memory: it.all, system: it.os, program: it.own, start: it.start, more: it.more },
        stem: [
          P('An operating system has two jobs: it shares the hardware among programs, and it hides how the parts differ. Here are three machines. Each has one processor with one core.'),
          TABLE(['', 'machine', 'what runs on it', 'its parts'], three.map(function (x, i) { return [String(i + 1)].concat(x.m); }), null, true)
        ],
        parts: [
          part('Which of the two jobs is there to do?', [[ask(three[0], 0), ask(three[1], 1)], [ask(three[2], 2)]], {
            show: [TABLE(['machine', 'more than one program at a time', 'parts that differ', 'what there is to do'], three.map(function (x, i) { return [String(i + 1), x.c & 1 ? 'yes' : 'no', x.c & 2 ? 'yes' : 'no', JOBS[x.c]]; }))] }),
          part('A fourth machine works without an operating system. It has ' + it.all + ' MB of main memory. Its program needs ' + it.own + ' MB of it and is ready ' + it.start + ' s after the machine is switched on. Now its maker thinks of an operating system that takes ' + it.os + ' MB and needs ' + it.more + ' s to start, before the program can.', [
            [num('left for the program, in MB', it.left, [[it.all, 'Left: does the operating system need no room itself?'], [it.os, 'Left: that is what the operating system takes.'], [it.all - it.own, 'Left: that is the room beside the program today.'], [it.all - it.own - it.os, 'Left: count the program itself later. What does the operating system leave?']]),
             pick('the program', FIT, FIT[fits ? 0 : 1], FIT.map(function (f) { return [f, 'The program: compare its ' + it.own + ' MB with what is left.']; }))],
            [num('ready after, in seconds', it.ready, [[it.more, 'Ready: then the program begins to start.'], [it.start, 'Ready: what has to start before the program?'], [Math.round((it.more - it.start) * 10) / 10, 'Ready: the two starts come one after the other.']])]
          ], { why: it.all + ' \u2212 ' + it.os + ' = ' + it.left + ' MB are left, and the program needs ' + it.own + '. ' + it.more + ' + ' + it.start + ' = ' + it.ready + ' s, and not ' + it.start + '. An operating system has a price, so a machine with neither job to do is better off without one.' })
        ]
      };
    }
  });

  // ---------- question 7: an app asks, for the first time or later ----------
  // [the app, the part, what the app gets]
  var ASKS = [
    ['An app that finds your parked car', 'position chip', 'position'], ['An app that shows the nearest drinking fountain', 'position chip', 'position'], ['An app that tells you which song is playing in a shop', 'microphone', 'sound'],
    ['An app that measures how loud a street is', 'microphone', 'sound'], ['An app that reads the price on a label aloud', 'camera', 'picture'], ['An app that counts your push-ups', 'motion sensor', 'number']
  ];
  // Of the 60, it is the first time in 30, and later in 30. The answer is yes in 30 and no in 30
  kind('A1.3.1', {
    id: 'steps', q: 7, land: 3, form: 'Trace', tag: 'a request that needs your yes', keeps: 'the way from the app to the part', list: range(0, 60),
    make: function (r, item) {
      var first = item % 2 === 0, yes = Math.floor(item / 2) % 2 === 0, a = ASKS[(item + Math.floor(item / 6)) % 6], the = 'the ' + a[1], row = ['asks', 'looks'].concat(first ? ['you'] : [], yes ? ['driver', 'gets'] : ['no']);
      var TEXT = { asks: 'The app asks the operating system for ' + the + '.', looks: 'The operating system looks up what you have said about this app.', you: 'The operating system asks you, and you answer.', driver: 'The driver starts ' + the + '.', gets: 'The app gets its first ' + a[2] + '.', no: 'The app gets a \u201cno\u201d.' };
      var order = r.shuffle(['asks', 'looks', 'you', 'driver', 'gets', 'no']);
      var WHY = {
        asks: 'who begins all this?', looks: 'when does the operating system need your earlier answer: before it does anything else, or after?', you: first ? 'when does the operating system find out that you have not answered yet?' : 'has it asked you before? Does it ask twice?',
        driver: yes ? 'what must be settled before a part may be started?' : 'may a part be started after this answer?', gets: yes ? 'what must run before there is one?' : 'does anything come from ' + the + ' after this answer?', no: yes ? 'was there a \u201cno\u201d?' : 'who decides, and when is it decided?'
      };
      function ask(s) { var at = row.indexOf(s) + 1, line = 'ABCDEF'.charAt(order.indexOf(s)); return num(line + ': ' + TEXT[s], at, range(0, 7).filter(function (n) { return n !== at; }).map(function (n) { return [n, 'Line ' + line + ': ' + WHY[s]]; })); }
      var NEXT = ['it gets its ' + a[2] + ' without a question', 'you are asked again', 'it gets a \u201cno\u201d without a question'], next = NEXT[yes ? 2 : 0];
      return {
        spec: { app: a[0], part: a[1], gets: a[2], first: first, yes: yes, steps: order.map(function (s) { return TEXT[s]; }) },
        stem: [
          P('On this phone, the operating system asks you once for each app and each part. It keeps your answer until you change it in the settings. ' + a[0] + ' wants to use ' + the + '. ' + (first ? 'It is the first time, and you tap \u201c' + (yes ? 'Allow' : 'Don\u2019t allow') + '\u201d.' : 'It is not the first time: last week you tapped \u201c' + (yes ? 'Allow' : 'Don\u2019t allow') + '\u201d.'))
        ],
        parts: [
          part('Number the steps from 1. Write 0 for a step that does not happen.', [order.slice(0, 3).map(ask), order.slice(3).map(ask)], {
            show: [TABLE(['', 'what happens'], row.map(function (s, i) { return [String(i + 1), TEXT[s]]; }))] }),
          part('Afterwards you change your answer in the settings, to \u201c' + (yes ? 'Don\u2019t allow' : 'Allow') + '\u201d. The app asks for ' + the + ' once more.', [
            [pick('now', NEXT, next, NEXT.map(function (x) { return [x, 'Who keeps your answer, and which one is kept now?']; }))]
          ], { why: 'The operating system stands between the app and ' + the + '. It keeps your last answer, and the app cannot go round it.' })
        ]
      };
    }
  });
});
