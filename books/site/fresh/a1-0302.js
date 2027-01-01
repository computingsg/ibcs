/* The fresh questions of unit A1.3.2, What an operating system does all day. Only the page of this unit loads this script: see "Fresh questions" in site/README.md.
   This unit prints no code. tools/fresh/a1_0302.py answers each question again, with code/desk_log.py, the model of the unit's pages, where it can. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, seq = K.seq, P = K.P, TABLE = K.TABLE, nf = K.nf, range = K.range;
  K.listings('A1.3.2', {}, {});
  function until(f) { var tries = 0, x; do { x = f(); tries += 1; if (tries > 60000) throw new Error('no question after 60,000 tries'); } while (!x); return x; }
  function sum(a) { return a.reduce(function (x, y) { return x + y; }, 0); }
  var TEN = ['memory management', 'device management', 'scheduling', 'file system', 'security', 'background operations', 'graphical user interface', 'virtualization', 'networking', 'accounting'];
  var MEMORY = 0, DEVICE = 1, TURNS = 2, FILES = 3, SAFE = 4, BEHIND = 5, WINDOWS = 6, MANY = 7, NET = 8, COUNTS = 9;

  // ---------- question 1: two lines about one thing ----------
  var THINGS = [
    ['A song', [[FILES, 'It lies in the folder Music, under the name night.mp3.'], [DEVICE, 'A driver passes it on to the loudspeaker.'], [TURNS, 'Its player gets the CPU for a short moment, many times a second.'], [MEMORY, 'The next seconds of it wait in a piece of RAM that belongs to the player alone.'], [NET, 'It comes in packets from a computer far away.'], [COUNTS, 'Its player has used 3% of the battery so far.']]],
    ['A game', [[TURNS, 'It must give the CPU back after a few thousandths of a second, and wait.'], [MEMORY, 'When it ends, its piece of RAM becomes free again.'], [SAFE, 'It is not allowed to open the folder with your letters.'], [WINDOWS, 'A double click on its icon starts it.'], [COUNTS, 'It has run for 14 hours so far this week.'], [BEHIND, 'It gets its newest version at night, by itself, and nobody has to ask for it.'], [NET, 'Each of your moves travels in packets to the computers of the other players.']]],
    ['A memory stick', [[DEVICE, 'When it is plugged in, the computer looks for the right driver.'], [FILES, 'A table on it says at which place each document begins.'], [SAFE, 'Without the password, nobody is allowed to read it.'], [WINDOWS, 'It appears on the screen as an icon, and a click opens its window.']]],
    ['A letter that you write', [[MEMORY, 'While you type, its text lies in RAM, where no other program can change it.'], [FILES, 'When you save it, it gets a name and a place in a folder.'], [DEVICE, 'A driver tells the printer how to print it.'], [BEHIND, 'Every night a copy of it is made by itself, and nobody has to ask for it.'], [WINDOWS, 'You pull at the edge of its window to make it wider.'], [NET, 'It is cut into packets and travels to a computer on the other side of the world.']]],
    ['A web browser', [[NET, 'It asks a computer far away for a page, and the answer comes in packets.'], [TURNS, 'It has to wait while another program has the CPU.'], [MEMORY, 'Each of its tabs gets a piece of RAM of its own.'], [SAFE, 'It is not allowed to know where you are until you have said yes.'], [COUNTS, 'It has used 4 GB of your mobile data so far this month.'], [WINDOWS, 'A click on the cross in the corner closes its window.']]],
    ['The camera of a laptop', [[DEVICE, 'A program wants a picture, and a driver turns this wish into commands for the camera.'], [SAFE, 'An app that is not allowed to use it gets no picture.'], [COUNTS, 'A list shows for how many minutes each app has used it so far today.']]],
    ['A virus scanner', [[BEHIND, 'It starts every night at three, by itself, and nobody has to ask for it.'], [TURNS, 'You start a film. The film gets the CPU first, and the scanner has to wait.'], [COUNTS, 'It has used 40 minutes of the CPU so far this week.'], [MEMORY, 'It needs more RAM than is free, so a piece of another program moves to the drive.'], [SAFE, 'It is allowed to read every folder, and the other programs are not.']]],
    ['A large computer in a firm', [[MANY, 'It acts as six computers, and each of them has an operating system of its own.'], [COUNTS, 'A list shows how many hours each department has used so far this month.'], [SAFE, 'Nobody is allowed to log in without a password.'], [TURNS, 'It has 200 processes, and many times a second it must choose which of them gets the CPU next.'], [FILES, 'Every document on it has a name and a place in a folder.']]],
    ['A video call', [[DEVICE, 'A driver brings your voice from the microphone to the program.'], [NET, 'Your picture is cut into packets, and each packet gets the address of a computer far away.'], [TURNS, 'It gets the CPU before the other programs do.'], [SAFE, 'The program is not allowed to hear you until you have said yes.'], [COUNTS, 'It has used 300 MB of your mobile data so far.'], [WINDOWS, 'You drag its small window into a corner of the screen.']]],
    ['An old program of 1995', [[MANY, 'It needs an old operating system. This one runs as a second computer, inside your new computer.'], [MEMORY, 'It may write only into the piece of RAM that it was given.'], [FILES, 'Its documents have names with eight letters at most, and all of them lie in one folder.']]]
  ];
  // what a function looks after, as a question, for a learner who has chosen it where it does not fit
  var LOOK = [
    'memory management gives out RAM and keeps programs apart in it. Is this line about a place in RAM?',
    'device management works the parts that are connected, through their drivers. Is this line about such a part?',
    'scheduling decides who gets the CPU, and when. Is this line about the next turn?',
    'the file system keeps names, folders and places on a drive. Is this line about where a file is kept?',
    'security decides who may do what. Is anybody allowed or refused anything in this line?',
    'background operations are jobs that nobody has to ask for. Is this line about such a job?',
    'the graphical user interface is what you see and click. Is this line about that?',
    'virtualization lets one computer act as several. Does this line speak of more than one in the same machine?',
    'networking carries data to other computers and back. Does anything travel in this line?',
    'accounting counts what has been used. Is anything counted in this line?'
  ];
  // the three things of a question, so that each of the ten comes up 18 times in 60
  kind('A1.3.2', {
    id: 'pairs', q: 1, land: 1, form: 'Compare', tag: 'the function, not the thing', keeps: 'one thing, and two functions that work on it', list: range(0, 60),
    make: function (r, item) {
      var a = item % 10, step = 1 + Math.floor(item / 10) % 4, trio = [a, (a + step) % 10, (a + step + 5) % 10 === a ? (a + step + 4) % 10 : (a + step + 5) % 10];
      var three = until(function () {
        var used = [], out = trio.map(function (t) {
          var free = THINGS[t][1].filter(function (x) { return used.indexOf(x[0]) < 0; });
          if (free.length < 2) return null;
          var two = r.sample(free, 2); used.push(two[0][0], two[1][0]);
          return { thing: THINGS[t][0], lines: two };
        });
        return out.every(Boolean) && out;
      });
      return {
        spec: { pairs: three.map(function (x) { return { thing: x.thing, lines: x.lines.map(function (l) { return l[1]; }) }; }) },
        stem: [P('In each part, both lines are about the same thing, but two functions of the operating system are at work. Name them.')],
        parts: three.map(function (x) {
          return part(x.thing, [x.lines.map(function (l, i) { return pick(i + 1 + ': ' + l[1], TEN, TEN[l[0]], TEN.map(function (t, j) { return [t, 'Line ' + (i + 1) + ': ' + LOOK[j]]; })); })]);
        })
      };
    }
  });

  // ---------- question 2: one function has stopped ----------
  var SIGNS = [
    ['Two programs are open, and one of them writes its numbers over those of the other.', 'A program was closed hours ago, but its piece of RAM is never given to another one.', 'In the middle of a song there is a loud crack: data of a spreadsheet has landed between the notes.', 'RAM is full. No piece of a program moves to the drive, and the next program cannot open.'],
    ['A new printer is connected and switched on, but the computer does not know how to speak to it.', 'A scanner is plugged in and works on other computers, but here no program gets a page from it.', 'A second screen has power and a good cable, but it stays black, while the first one shows everything.', 'Somebody plugs in a microphone that is in order, and the computer does not notice it.'],
    ['While one program works on a long sum, even the clock in the corner stands still.', 'Ten programs are open, and only the first one ever gets on with its work.', 'Music stops for seconds whenever another program is busy.', 'One program keeps the CPU to itself, and all the others wait for ever.'],
    ['Every word of a saved letter is still on the drive, but no folder shows the letter any more.', 'Two songs were saved at the same place on the drive, and each has lost a half.', 'The computer knows the names of all films, but not where on the drive they begin.', 'Nobody can make a new folder, although the drive is almost empty.'],
    ['Anybody can log in, with any password.', 'A guest without any rights reads the folder with the wages.', 'An app uses the camera although you have said no.', 'The account of a pupil can change the accounts of everybody else.'],
    ['A copy of all files should be made every night. The last one was made in March.', 'Updates come only when somebody asks for them by hand.', 'A virus scanner should start every night by itself, and it has not done so since spring.', 'The list for the search should grow while nobody works. New documents have been missing from it for weeks.'],
    ['There are no icons and nothing to click: the user must type a command for everything.', 'A click on an icon does nothing, but the same program starts when its name is typed.', 'The windows cannot be moved or made smaller any more, and everything inside them still works.', 'All programs run, but their windows have lost their buttons and menus.'],
    ['One large computer used to act as five. Now it can be only one.', 'A second operating system ran in a window. It does not start any more, and the first one works as before.', 'An old game needs an old operating system. It can no longer run beside the new one.', 'The twelve computers that exist only as software cannot be started, and the real one below them is well.'],
    ['Everything on the computer works, but no web page opens and no mail goes out.', 'Two computers are joined by a good cable, and neither can send a file to the other.', 'A film from the drive plays well, but a film from the internet does not begin.', 'You can write in the chat, but nothing of it reaches your friends, and nothing comes back.'],
    ['All apps run well, but the page that should show how much battery each of them has used is empty.', 'A firm rents out its computer by the hour. At the end of the month it cannot say who has used how much.', 'The phone cannot say any more how much mobile data has been used this month.', 'Forty programs have worked all day, and for each of them the list shows 0 minutes of CPU time.']
  ];
  var WITHOUT = [
    'without memory management, programs would get no RAM, or write over each other in it. Is that what the user sees?',
    'without device management, the computer could not work with a part that is connected. Is that what the user sees?',
    'without scheduling, the programs would not take turns on the CPU. Is that what the user sees?',
    'without a file system, nobody would know what lies where on the drive. Is that what the user sees?',
    'without security, everybody could do everything. Is that what the user sees?',
    'without background operations, no job would be done unless somebody asks for it. Is that what the user sees?',
    'without a graphical user interface, there would be nothing to click. Is that what the user sees?',
    'without virtualization, one computer could not act as several. Is that what the user sees?',
    'without networking, nothing would reach another computer. Is that what the user sees?',
    'without accounting, nobody would know who has used how much. Is that what the user sees?'
  ];
  var STOPS = [[0, 1, 2, 3, 4], [5, 6, 7, 8, 9], [0, 2, 4, 6, 8], [1, 3, 5, 7, 9], [0, 3, 5, 6, 9], [1, 2, 4, 7, 8], [0, 1, 6, 7, 9], [2, 3, 4, 5, 8], [0, 4, 7, 8, 9], [1, 2, 3, 5, 6], [0, 2, 5, 7, 9], [1, 3, 4, 6, 8]];   // in 12 questions, each of the ten comes up 6 times
  kind('A1.3.2', {
    id: 'broken', q: 2, land: 1, form: 'Sabo', tag: 'one function has stopped', keeps: 'one function that has stopped on each computer', bug: true, list: range(0, 60),
    make: function (r, item) {
      var five = r.shuffle(STOPS[item % 12]).map(function (f) { return { f: f, t: SIGNS[f][(Math.floor(item / 12) + f + r.int(0, 1)) % 4] }; });
      function ask(x, i) { return pick(i + 1 + ': ' + x.t, TEN, TEN[x.f], TEN.map(function (t, j) { return [t, 'Computer ' + (i + 1) + ': ' + WITHOUT[j]]; })); }
      return {
        spec: { signs: five.map(function (x) { return x.t; }) },
        stem: [P('Here are five computers. On each of them, one function of the operating system has stopped, and all the others work. This is what the user sees. Which function has stopped?')],
        parts: [part('The function that has stopped', [[ask(five[0], 0), ask(five[1], 1)], [ask(five[2], 2), ask(five[3], 3)], [ask(five[4], 4)]])]
      };
    }
  });

  // ---------- question 3: more programs than RAM has places ----------
  var DEVICES = ['An old laptop', 'A cheap tablet', 'A small phone', 'A used computer'];
  var PROGRAMS = ['the map', 'the mail', 'the camera', 'the notes', 'the radio', 'chess', 'a dictionary', 'the calendar'];
  // the list is the order of use: the program in front has not been used for longest
  function run(order, places) {
    var ram = [], rows = [];
    order.forEach(function (p) {
      var at = ram.indexOf(p), came = at < 0, left = came && ram.length === places ? ram[0] : null;
      if (at >= 0) ram.splice(at, 1); else if (left) ram.shift();
      ram.push(p); rows.push({ p: p, came: came, left: left, ram: ram.slice().sort() });
    });
    return rows;
  }
  function loads(rows) { return rows.filter(function (x) { return x.came; }).length; }
  // Of the 60, the last four clicks bring in 1, 2, 3 or 4 programs, 15 each. With one place more, more time still goes into the moving in 20; only without it in 20; never in 20
  kind('A1.3.2', {
    id: 'room', q: 3, land: 2, form: 'Trace', tag: 'one mat fewer', keeps: 'more programs than places in RAM', list: range(0, 60),
    make: function (r, item) {
      var want = 1 + item % 4, sort = Math.floor(item / 4) % 3;
      var it = until(function () {
        var n = r.int(4, 5), places = r.int(2, 3), order = [], i, all = 'ABCDE'.slice(0, n).split('');
        for (i = 0; i < 8; i++) order.push(r.pick(all.filter(function (p) { return p !== order[i - 1]; })));
        if (!all.every(function (p) { return order.indexOf(p) >= 0; })) return null;
        var rows = run(order, places), more = run(order, places + 1), late = rows.slice(4), a = loads(rows), b = loads(more), move = r.int(2, 9), work = r.int(1, 9);
        if (loads(late) !== want || a === b) return null;
        var slow = a * move > 8 * work, slow2 = b * move > 8 * work;
        if (a * move === 8 * work || b * move === 8 * work || (slow && slow2 ? 0 : slow ? 1 : 2) !== sort) return null;
        return { n: n, places: places, order: order, rows: rows, more: more, a: a, b: b, move: move, work: work, slow: slow, slow2: slow2 };
      });
      var names = r.sample(PROGRAMS, it.n), device = DEVICES[(item + Math.floor(item / 4)) % 4], late = it.rows.slice(4), first = it.rows.slice(0, 4);
      function shown(x) { return x || 'none'; }
      var came = late.map(function (x) { return x.came ? x.p : 'none'; }), left = late.map(function (x) { return shown(x.left); }), MORE = ['the moving', 'the work'];
      // who would go if the program that came first went first, or if the one used last went
      function other(rule) {
        var ram = [], out = [];
        it.order.forEach(function (p) { var gone = null; if (ram.indexOf(p) < 0) { if (ram.length === it.places) { gone = rule === 'first' ? ram.shift() : ram.pop(); } ram.push(p); } out.push(gone || 'none'); });
        return out.slice(4);
      }
      // one line for each click, so that the table is narrow enough for a phone
      function lines(upTo) { return it.rows.map(function (x, i) { return [String(i + 1), x.p, i < upTo ? (x.came ? x.p : 'none') : '', i < upTo ? shown(x.left) : '']; }); }
      return {
        spec: { places: it.places, clicks: it.order, move: it.move, work: it.work },
        stem: [
          P(device + ' has ' + it.n + ' programs: ' + names.map(function (x, i) { return 'ABCDE'.charAt(i) + ' is ' + x; }).join(', ') + '. In RAM there is room for ' + it.places + ' of them. At the start, RAM is empty. If the user clicks on a program that is not in RAM, it is brought in from the drive. If there is no place for it, the program that has not been used for longest is sent out to the drive.'),
          TABLE(['click', 'program', 'brought in', 'sent out'], lines(4))
        ],
        parts: [
          part('Clicks 5 to 8, in order. Write none where nothing moves.', [
            [seq('brought in', came, [[late.map(function (x) { return x.p; }), 'Brought in: is the program of this click perhaps in RAM already?'], [left, 'Brought in: those are sent out. Which one does the user want?']])],
            [seq('sent out', left, [[came, 'Sent out: those are brought in. Who must make room for them?'], [other('first'), 'Sent out: do not ask who came in first. Who has not been used for longest?'], [other('last'), 'Sent out: that one was used a moment ago. Who has not been used for longest?'], [left.map(function (x, i) { return x === 'none' ? late[i].ram[0] : x; }), 'Sent out: must anything go if the program is in RAM already, or if there is a free place?']])]
          ], { show: [TABLE(['click', 'program', 'brought in', 'sent out', 'in RAM after it'], lines(8).map(function (x, i) { return x.concat(it.rows[i].ram.join(' ')); }))] }),
          part('Each program that is brought in costs ' + it.move + ' s, with everything that must go out for it.', [
            [num('programs brought in at clicks 1 to 8', it.a, [[loads(late), 'Brought in: count the first four clicks too.'], [loads(first), 'Brought in: count the last four clicks too.'], [8, 'Brought in: is there a click that finds its program in RAM?'], [it.b, 'Brought in: in RAM there is room for ' + it.places + '. Look at the table again.']]),
             num('seconds for moving them', it.a * it.move, [[it.a, 'Seconds: that is the number of programs. How long does one take?'], [8 * it.move, 'Seconds: does every click bring a program in?'], [it.move, 'Seconds: that is for one program.']])]
          ]),
          part('After each click the user works for ' + it.work + ' s, so the work takes ' + 8 * it.work + ' s in all. Now think of RAM with room for ' + (it.places + 1) + ', empty at the start, and the same eight clicks.', [
            [num('programs brought in now', it.b, [[it.a, 'Now: that is with room for ' + it.places + '. Go through the clicks once more, with one place more.'], [it.b - 1, 'Now: start with an empty RAM. Go through the clicks once more.'], [it.b + 1, 'Now: who is still in RAM because nobody had to go? Go through the clicks once more.'], [it.n, 'Now: is there a program that has to come back a second time?'], [it.a - 1, 'Now: with one place more, more than one click can change. Go through them once more.']]),
             num('seconds for moving them now', it.b * it.move, [[it.a * it.move, 'Seconds now: that is with room for ' + it.places + '.'], [it.b, 'Seconds now: that is the number of programs. How long does one take?']])],
            [pick('with room for ' + it.places + ', more time goes into', MORE, MORE[it.slow ? 0 : 1], MORE.map(function (m) { return [m, 'Room for ' + it.places + ': compare your seconds for moving with the ' + 8 * it.work + ' s of work.']; })),
             pick('with room for ' + (it.places + 1) + ', more time goes into', MORE, MORE[it.slow2 ? 0 : 1], MORE.map(function (m) { return [m, 'Room for ' + (it.places + 1) + ': compare your seconds for moving with the ' + 8 * it.work + ' s of work.']; }))]
          ], {
            show: [TABLE(['click', 'program', 'in RAM after it, with room for ' + (it.places + 1)], it.more.map(function (x, i) { return [String(i + 1), x.p, x.ram.join(' ')]; }))],
            why: 'If more time goes into the moving than into the work, this is called thrashing. ' + (it.slow && it.slow2 ? 'One place more is not enough here.' : it.slow ? 'One place more ends it here.' : 'Here it does not happen, with either size of RAM.') })
        ]
      };
    }
  });

  // ---------- question 4: a list that forgets, and blocks that do not ----------
  var CARDS = [
    { what: 'An action camera', file: 'film', names: ['surf', 'bike', 'dive', 'climb', 'ski', 'run', 'river', 'snow'] },
    { what: 'A recorder for the sounds of nature', file: 'recording', names: ['owl', 'frogs', 'rain', 'storm', 'bees', 'waves', 'wolf', 'creek'] }
  ];
  function runs(list) { // 3, 4, 5, 9 as "3 to 5, 9"
    var out = [], i = 0, j;
    while (i < list.length) { j = i; while (j + 1 < list.length && list[j + 1] === list[j] + 1) j++; out.push(j === i ? String(list[i]) : list[i] + (j === i + 1 ? ', ' : ' to ') + list[j]); i = j + 1; }
    return out.join(', ');
  }
  var BACK = ['all of it', 'only a part', 'nothing'];
  // Of the 60, all of the deleted file can still be brought back in 20, a part of it in 20, nothing in 20
  kind('A1.3.2', {
    id: 'card', q: 4, land: 2, form: 'Predict', tag: 'one line of a list', keeps: 'a list, and what really lies there', list: range(0, 60),
    make: function (r, item) {
      var c = CARDS[Math.floor(item / 3) % 2], want = item % 3;
      var it = until(function () {
        var size = r.int(14, 20), names = r.sample(c.names, 5), at = 1, files = [], gap = [], k, i, n;
        for (i = 0; i < 4; i++) {
          if (r.bool(0.45)) { k = r.int(1, 3); gap = gap.concat(range(at, at + k)); at += k; }
          n = r.int(2, 5); files.push({ name: names[i], at: range(at, at + n) }); at += n;
        }
        if (at > size + 1) return null;
        gap = gap.concat(range(at, size + 1));
        var gone = r.int(0, 3), old = files[gone].at, free = gap.concat(old).sort(function (x, y) { return x - y; }), need = r.int(2, 6);
        if (!gap.length || old.length < 2 || need >= free.length) return null;
        var fresh = free.slice(0, need), rest = old.filter(function (b) { return fresh.indexOf(b) < 0; });
        var is = rest.length === old.length ? 0 : rest.length ? 1 : 2;
        return is === want && { size: size, files: files, gap: gap, gone: gone, old: old, free: free, need: need, fresh: fresh, rest: rest, is: is, name: names[4] };
      });
      var old = it.files[it.gone].name, X = '\u201c' + old + '\u201d', N = '\u201c' + it.name + '\u201d', now = it.free.length - it.need;
      return {
        spec: { size: it.size, files: it.files.map(function (f) { return { name: f.name, blocks: f.at }; }), deleted: old, saved: it.name, needs: it.need },
        stem: [
          P(c.what + ' has a card with ' + it.size + ' blocks. A list on the card says which ' + c.file + ' lies in which blocks. Each block that the list does not name counts as free.'),
          TABLE([c.file, 'blocks'], it.files.map(function (f) { return [f.name, runs(f.at)]; })),
          P('To delete a ' + c.file + ', its line is struck off the list. Nothing else happens. A new ' + c.file + ' goes into the first free blocks, from block 1 on, even if they do not lie side by side.')
        ],
        parts: [
          part('The ' + c.file + ' ' + X + ' is deleted.', [
            [num('free blocks now', it.free.length, [[it.gap.length, 'Free: those were free before. What does the list say now?'], [it.old.length, 'Free: those belonged to ' + X + '. Were there free blocks before?'], [it.size - it.free.length, 'Free: those are the blocks that the list names.'], [it.size, 'Free: are the other lines of the list still there?']]),
             num('blocks that still hold the data of ' + X, it.old.length, [[0, 'Still there: what does \u201cto delete\u201d do here? Is anything written into the blocks?'], [it.free.length, 'Still there: that counts all free blocks. Which of them were used for ' + X + '?']])]
          ]),
          part('Then a new ' + c.file + ', ' + N + ', is saved. It needs ' + it.need + ' blocks.', [
            [seq('its blocks, from the left', it.fresh, [[it.old.slice(0, it.need), 'Its blocks: does the place of ' + X + ' come first? Look for free blocks from the left.'], [it.gap.slice(0, it.need), 'Its blocks: the blocks of ' + X + ' are free now too.'], [range(it.fresh[0], it.fresh[0] + it.need), 'Its blocks: does the list name one of these for another ' + c.file + '?'], [range(it.size - it.need + 1, it.size + 1), 'Its blocks: is there nothing free further to the left?']])],
            [num('blocks that still hold the data of ' + X, it.rest.length, [[it.old.length, 'Still there: has nothing been written into the blocks of ' + X + '?'], [0, 'Still there: which blocks of ' + X + ' does ' + N + ' not use?'], [it.old.length - it.rest.length, 'Still there: that many are gone. How many are left?'], [now, 'Still there: that counts all blocks that are free now.']]),
             num('free blocks now', now, [[it.free.length, 'Free: that was before ' + N + ' came.'], [it.size - now, 'Free: those are the blocks that the list names.'], [it.free.length + it.need, 'Free: does a new ' + c.file + ' make more room, or less?']])]
          ], { show: [TABLE([c.file, 'blocks'], it.files.filter(function (f) { return f.name !== old; }).map(function (f) { return [f.name, runs(f.at)]; }).concat([[it.name, runs(it.fresh)]]))] }),
          part('A program reads every block of the card and looks for the old ' + c.file + ' ' + X + '.', [
            [pick('it can bring back', BACK, BACK[it.is], BACK.map(function (b) { return [b, 'The old ' + c.file + ': compare the blocks that ' + X + ' had with those that ' + N + ' has now.']; }))]
          ], { why: 'Deleting changes the list and leaves the data. The data goes only where something new is written over it.' })
        ]
      };
    }
  });

  // ---------- question 6: a hidden program, and who starts it ----------
  // the first folder is for everybody to read, the second is a box into which the staff put something, the third is private
  var PLACES = [
    { at: 'A garden centre', who: ['a gardener', 'a bookkeeper', 'the manager'], folders: [['Prices', 'read the prices', 'change a price'], ['Complaints', 'read a complaint', 'add a false complaint'], ['Wages', 'read the wages', 'change a wage']] },
    { at: 'The office of a film set', who: ['a driver', 'an assistant', 'the producer'], folders: [['Timetable', 'read the timetable', 'change the timetable'], ['Receipts', 'open a receipt', 'add a false receipt'], ['Costs', 'read the costs', 'change a cost']] },
    { at: 'A hotel kitchen', who: ['a waiter', 'a cook', 'the chef'], folders: [['Menu', 'read the menu', 'change the menu'], ['Orders', 'read the orders', 'delete an order'], ['Stock', 'read the stock list', 'change the stock list']] },
    { at: 'A riding school', who: ['a helper', 'a secretary', 'the owner'], folders: [['Feeding plan', 'read the feeding plan', 'change the feeding plan'], ['Accidents', 'read the reports on accidents', 'delete a report on an accident'], ['Bills', 'read the bills', 'change a bill']] }
  ];
  var GIVEN = [
    [['R', 'R', 'RW'], ['R', 'RW', 'RW'], ['R', 'RW', 'R'], ['', 'R', 'RW'], ['R', 'R', 'R']],
    [['W', 'R', 'RW'], ['W', 'W', 'RW'], ['W', 'RW', 'R'], ['', 'W', 'R'], ['W', '', 'R'], ['W', 'R', 'R'], ['RW', 'W', 'R'], ['W', 'W', 'R'], ['RW', 'RW', 'RW']],
    [['', '', 'RW'], ['', 'R', 'RW'], ['', 'RW', 'RW'], ['', 'RW', 'R'], ['', 'R', 'R'], ['', '', 'R']]
  ];
  var BAIT = ['a free clock for the screen', 'a free animal calendar', 'a free horoscope', 'a free program that turns faces into cartoons'];
  function setName(who, can) {
    if (can.length === 0) return 'nobody';
    if (can.length === 3) return 'all three';
    return can.length === 1 ? who[can[0]] + ' only' : who[can[0]] + ' and ' + who[can[1]];
  }
  var SETS = [[], [0], [1], [2], [0, 1], [0, 2], [1, 2], [0, 1, 2]];
  // Of the 60, the account with fewer rights still lets through none of the four in 8, one in 16, two in 15, three in 14, all four in 7
  kind('A1.3.2', {
    id: 'rights', q: 6, land: 3, form: 'Can or not?', tag: 'who starts the program', keeps: 'a hidden program, and the rights of whoever starts it', list: range(0, 60),
    make: function (r, item) {
      var pl = PLACES[(item + Math.floor(item / 8)) % 4], bait = BAIT[(item + Math.floor(item / 4)) % 4], low = item % 2, still = Math.floor(item / 2) % 4 + low;
      var it = until(function () {
        var table = GIVEN.map(function (g) { return r.pick(g); });
        var acts = r.sample(range(0, 6), 4).map(function (x) { var f = Math.floor(x / 2), need = x % 2 ? 'W' : 'R'; return { f: f, need: need, t: pl.folders[f][1 + x % 2], can: range(0, 3).filter(function (p) { return table[f][p].indexOf(need) >= 0; }) }; });
        var sizes = acts.map(function (a) { return a.can.length; }), names = acts.map(function (a) { return a.can.join(''); });
        if (new Set(names).size < 3 || acts.filter(function (a) { return a.need === 'W'; }).length < 1 || acts.filter(function (a) { return a.need === 'R'; }).length < 1) return null;
        if (acts.filter(function (a) { return a.can.indexOf(low) >= 0; }).length !== still) return null;
        return { table: table, acts: acts, sizes: sizes };
      });
      var WORD = { '': 'none', R: 'read', W: 'write', RW: 'read, write' }, OPTS = SETS.map(function (s) { return setName(pl.who, s); });
      var DO = { R: 'to read', W: 'to write' };
      function ask(a, i) {
        var F = '\u201c' + pl.folders[a.f][0] + '\u201d';
        return pick(i + 1 + ': ' + a.t, OPTS, setName(pl.who, a.can), SETS.map(function (s) {
          var more = s.filter(function (p) { return a.can.indexOf(p) < 0; }), less = a.can.filter(function (p) { return s.indexOf(p) < 0; });
          return [setName(pl.who, s), 'Action ' + (i + 1) + ': ' + (!s.length ? 'this needs the right ' + DO[a.need] + '. Is there really nobody in the line ' + F + ' who has it?' : more.length ? 'this needs the right ' + DO[a.need] + '. What does the table give ' + pl.who[more[0]] + ' at ' + F + '?' : less.length ? 'this needs the right ' + DO[a.need] + '. Is there anybody else in the line ' + F + ' who has it?' : '')];
        }));
      }
      var can4 = it.acts.filter(function (a) { return a.can.indexOf(low) >= 0; }).length, boss4 = it.acts.filter(function (a) { return a.can.indexOf(2) >= 0; }).length;
      return {
        spec: { who: pl.who, folders: pl.folders.map(function (f) { return f[0]; }), table: it.table, acts: it.acts.map(function (a) { return a.t; }), uses: pl.who[low] },
        stem: [
          P(pl.at + ' has a computer with three folders. The table says what each user may do there. The right to write means: to change, to add and to delete.'),
          TABLE(['folder'].concat(pl.who.map(function (w) { return w.replace(/^(an?|the) /, ''); })), pl.folders.map(function (f, i) { return [f[0]].concat(it.table[i].map(function (x) { return WORD[x]; })); })),
          P('On the internet, somebody finds ' + bait + ', and starts it on this computer. Hidden inside is a nasty program. It wants to do four things.')
        ],
        parts: [
          part('With which of the three does each action work, if this user starts the program?', [[ask(it.acts[0], 0), ask(it.acts[1], 1)], [ask(it.acts[2], 2), ask(it.acts[3], 3)]], {
            why: 'A program has the rights of the user who started it, no more and no less. It makes no difference that the user does not know what is hidden inside.' }),
          part(pl.who[2].charAt(0).toUpperCase() + pl.who[2].slice(1) + ' does the daily work with an account that has only the rights of ' + pl.who[low] + ', and starts the program there.', [
            [num('how many of the four still work', can4, [[boss4, 'How many: those work with the rights of ' + pl.who[2] + '. Which rights does this account have?'], [0, 'How many: may ' + pl.who[low] + ' do none of the four?'], [4, 'How many: may ' + pl.who[low] + ' do all of the four?'], [4 - can4, 'How many: that many do not work any more.']])]
          ])
        ]
      };
    }
  });

  // ---------- question 7: who has used the battery ----------
  var APPS = ['Chat', 'Radio', 'Map', 'Mail', 'News', 'Photos', 'Game', 'Shop', 'Diary', 'Compass', 'Calendar', 'Timetable'];
  // Of the 60, the app at the top has used most of it on the screen in 30, in the background in 30
  kind('A1.3.2', {
    id: 'battery', q: 7, land: 3, form: 'Why like that?', tag: 'nobody looks at the app', keeps: 'what each app has used of the battery', list: range(0, 60),
    make: function (r, item) {
      var hidden = item % 2 === 0;
      var it = until(function () {
        var k = r.pick([4, 5, 6, 8, 10, 12]), cut = [r.int(3, 60), r.int(3, 50), r.int(3, 40)], share = cut.concat(100 - sum(cut)), i, apps = [];
        if (share[3] < 3 || new Set(share).size < 4) return null;
        for (i = 0; i < 4; i++) {
          var units = share[i] * k, on = r.int(0, Math.floor(units / 10)), back = (units - 10 * on) / 4;
          if (back !== Math.floor(back) || on > 150 || back > 300) return null;
          apps.push({ on: on, back: back, units: units, share: share[i] });
        }
        var top = share.indexOf(Math.max.apply(null, share)), t = apps[top], look = apps.map(function (a) { return a.on; }), most = look.indexOf(Math.max.apply(null, look));
        if (Math.abs(t.on * 10 - t.back * 4) < 8 || (t.back * 4 > t.on * 10) !== hidden || t.back < 5) return null;
        if (hidden ? most === top : t.on === 0) return null;
        if (look.filter(function (x) { return x === look[most]; }).length > 1 || apps.filter(function (a) { return a.on === 0; }).length > 1) return null;
        var saved = t.back * 4 / k;
        return saved === Math.floor(saved) && { k: k, apps: apps, top: top, most: most, total: 100 * k, saved: saved };
      });
      var names = r.sample(APPS, 4), T = it.apps[it.top], others = range(0, 4).filter(function (i) { return i !== it.top; }), one = r.pick(others), WHERE = ['while it was on the screen', 'while it worked in the background'];
      function minutesShare(i) { var all = sum(it.apps.map(function (a) { return a.on + a.back; })); return Math.round(100 * (it.apps[i].on + it.apps[i].back) / all); }
      return {
        spec: { apps: names.map(function (n, i) { return [n, it.apps[i].on, it.apps[i].back]; }), asks: names[one] },
        stem: [
          P('A phone shows for how many minutes four apps have run today. A minute on the screen uses 10 units of the battery, and a minute in the background uses 4.'),
          TABLE(['app', 'minutes on the screen', 'minutes in the background'], names.map(function (n, i) { return [n, String(it.apps[i].on), String(it.apps[i].back)]; }))
        ],
        parts: [
          part('What have the apps used?', [
            [num('units, all four together', it.total, [[sum(it.apps.map(function (a) { return a.on + a.back; })), 'Units: those are minutes. What does a minute of each kind use?'], [10 * sum(it.apps.map(function (a) { return a.on; })), 'Units: that is for the screen only.'], [10 * sum(it.apps.map(function (a) { return a.on + a.back; })), 'Units: a minute in the background uses less.']]),
             num('percent of all units used by ' + names[one], it.apps[one].share, [[it.apps[one].units, 'Percent: those are its units. What part of all units is that?'], [minutesShare(one), 'Percent: count units, not minutes.'], [100 - it.apps[one].share, 'Percent: that is what the other three have used.']])],
            [pick('most units were used by', names, names[it.top], names.map(function (n) { return [n, 'Most units: work out the units of each app. The minutes on the screen are not enough.']; })),
             pick('and it used most of them', WHERE, WHERE[hidden ? 1 : 0], WHERE.map(function (w) { return [w, 'Where: compare its units for the screen with its units for the background.']; }))]
          ], { show: [TABLE(['app', 'units on the screen', 'units in the background', 'in all', '%'], names.map(function (n, i) { var a = it.apps[i]; return [n, nf(10 * a.on), nf(4 * a.back), nf(a.units), String(a.share)]; }))], why: 'The operating system can count all this because every app gets the CPU, the screen and the network from it.' }),
          part('In the settings, the owner of the phone stops all background work of ' + names[it.top] + '. Suppose that everything else had been the same today.', [
            [num('units used by all four together', it.total - 4 * T.back, [[4 * T.back, 'Units: that is what is saved. How many are still used?'], [it.total - T.units, 'Units: the app may still run on the screen.'], [it.total - T.back, 'Units: that takes the minutes away. What does a minute in the background use?'], [it.total, 'Units: that was with its work in the background.']]),
             num('percent of today\u2019s units that are saved', it.saved, [[100 - it.saved, 'Saved: that is what is still used.'], [T.share, 'Saved: that is all that the app has used. Does it stop on the screen too?'], [4 * T.back, 'Saved: those are units. What part of all units is that?']])]
          ])
        ]
      };
    }
  });
});
