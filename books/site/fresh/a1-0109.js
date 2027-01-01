/* The fresh questions of flat A1.1.9, Cloud services: IaaS, PaaS, SaaS. Only the page of this flat loads this script: see "Fresh questions" in site/README.md.
   This flat prints no code. tools/fresh/a1_0109.py answers each question again with code/rent.py, the model that the flat's pages were made from. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, P = K.P, TABLE = K.TABLE, nf = K.nf, range = K.range;
  K.listings('A1.1.9', {}, {});

  // ---------- the four layers, and how many of them the cloud company looks after ----------
  // 0: servers, storage, networks   1: operating system, runtime   2: the application   3: the data, and who may see it
  var LAYER = ['servers, storage, networks', 'operating system, runtime', 'the application', 'the data, and who may see it'];
  var MODELS = ['IaaS', 'PaaS', 'SaaS'], STOP = { IaaS: 1, PaaS: 2, SaaS: 3 };
  function yours(layer, model) { return layer >= STOP[model]; }
  function until(f) { var tries = 0, x; do { x = f(); tries += 1; if (tries > 60000) throw new Error('no question after 60,000 tries'); } while (!x); return x; }
  function count(list, f) { return list.filter(f).length; }
  function words(n) { return ['none', 'one', 'two', 'three', 'four'][n]; }

  // ---------- question 1: a page with four jobs, and two of the three models ----------
  // Two models are compared: IaaS and PaaS in 20 questions, PaaS and SaaS in 20, IaaS and SaaS in 20. The jobs that the second model takes away: none in 6, one in 36, two in 12, three in 6
  var JOBS = [
    ['swap a power supply that has burnt out', 'cool the room with the servers', 'keep strangers out of the building with the servers', 'lay a new cable between two servers', 'keep the servers running in a power cut'],
    ['move to the next version of the operating system', 'start the operating system again after an update', 'switch on the firewall of the operating system', 'delete old log files of the operating system', 'install Python, so that the program can run'],
    ['write the next version of the program', 'test the program before it goes live', 'add a button to the program'],
    ['choose a strong password for the committee']
  ];
  // [the page, a mistake in its program, two jobs with its data]
  var PAGES = [
    ['shows the scores of the telematch', 'mend the program: it counts the points of one team twice', ['correct a score that was typed wrongly', 'decide who may type in scores']],
    ['shares out the hours of the helpers', 'mend the program: it gives one hour to two helpers', ['take away the login of a helper who has left', 'delete the phone numbers after the telematch']],
    ['shows the photos of the telematch', 'mend the program: it turns some photos upside down', ['take down a photo when a parent asks for it', 'decide who may open the photos']],
    ['says who has borrowed which tent', 'mend the program: it counts one tent twice', ['enter a tent that came back', 'decide who may change the list of tents']],
    ['runs the lucky draw', 'mend the program: it draws the same ticket twice', ['type in the numbers of the tickets', 'decide who may see the names of the winners']],
    ['takes the food orders of the helpers', 'mend the program: it forgets the chilli', ['correct an order that was typed wrongly', 'decide who may read the orders']]
  ];
  var IS = { IaaS: 'your own program on rented servers (IaaS)', PaaS: 'your own program on a platform that runs it (PaaS)', SaaS: 'a ready-made app (SaaS)' };
  // [yours on both, yours on the first only, the company's on both]
  var MIX = [[1, 1, 2], [2, 1, 1], [1, 2, 1], [1, 1, 2], [2, 0, 2], [1, 3, 0], [2, 1, 1], [1, 1, 2], [0, 2, 2], [2, 1, 1]];
  kind('A1.1.9', {
    id: 'jobs', q: 1, land: 1, form: 'Compare', tag: 'the model', keeps: 'a page and its jobs', list: range(0, 60),
    make: function (r, item) {
      var two = [['IaaS', 'PaaS'], ['PaaS', 'SaaS'], ['IaaS', 'SaaS']][item % 3], a = two[0], b = two[1], mix = MIX[Math.floor(item / 3) % 10], page = PAGES[(item + Math.floor(item / 6)) % 6];
      var bank = JOBS.map(function (list, layer) { return (layer === 2 ? list.concat([page[1]]) : layer === 3 ? list.concat(page[2]) : list).map(function (job) { return { job: job, layer: layer }; }); });
      function sort(x) { return yours(x.layer, b) ? 0 : yours(x.layer, a) ? 1 : 2; }
      var all = [].concat.apply([], bank), four = r.shuffle([].concat.apply([], mix.map(function (n, s) { return r.sample(all.filter(function (x) { return sort(x) === s; }), n); })));
      var WHOSE = ['yours on both', 'yours on ' + a + ' only', 'yours on ' + b + ' only', 'the company\u2019s on both'];
      function ask(x, i) {
        var label = 'Job ' + (i + 1) + ': ';
        return pick(i + 1 + ': ' + x.job, WHOSE, WHOSE[[0, 1, 3][sort(x)]], [
          [WHOSE[0], label + 'to which layer does it belong? Who looks after this layer on ' + b + '?'],
          [WHOSE[1], sort(x) === 0 ? label + 'to which layer does it belong? Does the company have this layer on ' + b + '?' : label + 'to which layer does it belong? Do you have this layer on ' + a + '?'],
          [WHOSE[2], label + 'on which of the two does the company look after more layers?'],
          [WHOSE[3], label + 'to which layer does it belong? Who looks after this layer on ' + a + '?']]);
      }
      var gone = mix[1];
      return {
        spec: { models: two, jobs: four.map(function (x) { return x.job; }) },
        stem: [
          P('The committee needs a page that ' + page[0] + '. It can be ' + IS[a] + ', or ' + IS[b] + '. You are on the committee. Is each of these jobs yours, or the cloud company\u2019s?')
        ],
        parts: [
          part('Four jobs', [[ask(four[0], 0), ask(four[1], 1)], [ask(four[2], 2), ask(four[3], 3)]], {
            show: [TABLE(['job', 'its layer', 'on ' + a, 'on ' + b], four.map(function (x, i) { return [String(i + 1), LAYER[x.layer]].concat(two.map(function (m) { return yours(x.layer, m) ? 'you' : 'the company'; })); }))]
          }),
          part('You choose ' + b + ' and not ' + a, [[num('of the four jobs, the company takes over from you', gone, [
            mix[0] ? [mix[0], 'So many stay yours. Which ones change hands?'] : null, mix[2] ? [mix[2], 'So many were never yours. Which ones change hands?'] : null, mix[2] ? [mix[1] + mix[2], 'Some of these were never yours.'] : null, [4, 'Is there a job that nobody can take over from you?'],
            [gone + 1, 'Which jobs are yours on ' + a + ', and the company\u2019s on ' + b + '?'], gone > 0 ? [gone - 1, 'Which jobs are yours on ' + a + ', and the company\u2019s on ' + b + '?'] : null])]], {
            why: (STOP[b] - STOP[a] > 1 ? 'These layers change hands: ' : 'This layer changes hands: ') + LAYER.slice(STOP[a], STOP[b]).join('; ') + '.' + (gone ? '' : ' None of the four jobs belongs to ' + (STOP[b] - STOP[a] > 1 ? 'them.' : 'it.'))
          })
        ]
      };
    }
  });

  // ---------- question 2: four wishes, and all three models ----------
  // WISHES: what must be true for the wish. Of the 60, IaaS is the answer of part 2 in 20, PaaS in 20 and SaaS in 20
  var APPS = ['to keep track of lost water bottles', 'to call the next team to the start', 'to share out the T-shirts', 'to show the way to every game', 'to collect ideas for the next telematch', 'to lend out the tents'];
  var WISHES = {
    'all three': ['type in the names by yourselves', 'delete a name from the list', 'decide who may see the names', 'correct a name that was typed wrongly', 'decide when the names are deleted', 'take away the login of a helper who has left'],
    'IaaS and PaaS': ['add a rule that no ready-made app has', 'mend a mistake in the program by yourselves', 'use a program that one of you wrote at school', 'change any line of the program'],
    'IaaS only': ['log in to the server as its administrator', 'install your own virus scanner on the server', 'install another operating system', 'take out a part of the operating system', 'install a driver in the operating system'],
    'SaaS only': ['start today, although nobody writes a program', 'have an app although none of you can program', 'get new functions that none of you has to write', 'leave every mistake in the program to the company'],
    'none of them': ['put your own disk into the server', 'choose the shelf on which the server stands', 'take the server home after the telematch', 'swap a network cable by yourselves', 'sit beside the server when it starts']
  };
  var WITH = ['all three', 'IaaS and PaaS', 'IaaS only', 'SaaS only', 'none of them'];
  var NEEDS = { 'all three': 'the data is yours', 'IaaS and PaaS': 'the program is yours', 'IaaS only': 'the operating system is yours', 'SaaS only': 'the program is the company\u2019s', 'none of them': 'the building is yours' };
  // the question that leads on from each wrong answer, in the order of WITH
  var DATA = 'which layer is this? Who has it with SaaS?', SYSTEM = 'which layer is this? Who has it with PaaS?', PLACE = 'where do the servers stand, and who may go there?';
  var ASK = {
    'all three': ['', DATA, DATA, 'which layer is this? Who has it with IaaS and PaaS?', 'think of a ready-made app that you use. Can you do this there?'],
    'IaaS and PaaS': ['whose program is a ready-made app?', '', 'who writes the program that runs on PaaS?', 'whose program is a ready-made app?', 'who writes the program that runs on a rented server?'],
    'IaaS only': ['which layer is this? Who has it with PaaS, and who with SaaS?', SYSTEM, '', 'which layer is this? Who has it with SaaS?', 'which layer is this? How many layers does the company have with IaaS?'],
    'SaaS only': ['who writes the program that runs on PaaS?', 'who writes the program that runs on PaaS?', 'who writes the program that runs on a rented server?', '', 'what is already there when you open a ready-made app?'],
    'none of them': [PLACE, PLACE, 'with IaaS you rent the server. Who may go to the place where it stands?', PLACE, '']
  };
  // the two wishes that the committee needs, and the two others
  var NEED = { IaaS: [[2, 1], [2, 0], [1, 2], [0, 2]], PaaS: [[1, 0], [1, 1], [0, 1], [1, 1]], SaaS: [[3, 0], [0, 3], [3, 3], [0, 3]] }, REST = { IaaS: [[4, 3], [3, 4], [4, 1], [3, 0]], PaaS: [[2, 4], [3, 2], [4, 3], [2, 3]], SaaS: [[4, 2], [1, 4], [2, 4], [2, 1]] };
  kind('A1.1.9', {
    id: 'gives', q: 2, land: 1, form: 'Can or not?', tag: 'the model', keeps: 'the committee and its wishes', list: range(0, 60),
    make: function (r, item) {
      var model = MODELS[item % 3], way = Math.floor(item / 3) % 4, need = NEED[model][way], rest = REST[model][way], app = APPS[(item + Math.floor(item / 6)) % 6], used = [];
      function wish(c, needed) { var w = r.pick(WISHES[WITH[c]].filter(function (x) { return used.indexOf(x) < 0; })); used.push(w); return { text: w, right: WITH[c], needed: needed }; }
      var four = r.shuffle(need.map(function (c) { return wish(c, true); }).concat(rest.map(function (c) { return wish(c, false); })));
      var wanted = four.map(function (x, i) { return x.needed ? i + 1 : 0; }).filter(Boolean), others = [1, 2, 3, 4].filter(function (n) { return wanted.indexOf(n) < 0; });
      function ask(x, i) {
        var n = i + 1;
        return pick(n + ': ' + x.text, WITH, x.right, WITH.map(function (o) { return [o, 'Wish ' + n + ': ' + ASK[x.right][WITH.indexOf(o)]]; }));
      }
      return {
        spec: { wishes: four.map(function (x) { return x.text; }), need: wanted },
        stem: [
          P('The committee wants an app ' + app + '. It can be the committee\u2019s own program on rented servers (IaaS), its own program on a platform that runs it (PaaS), or a ready-made app (SaaS). With which of the three can each wish come true?')
        ],
        parts: [
          part('Four wishes of the committee', [[ask(four[0], 0), ask(four[1], 1)], [ask(four[2], 2), ask(four[3], 3)]], {
            show: [TABLE(['wish', 'what it needs', 'it comes true with'], four.map(function (x, i) { return [String(i + 1), NEEDS[x.right], x.right]; }))]
          }),
          part('The committee gives up wishes ' + others.join(' and ') + ', but not ' + wanted.join(' and '), [[pick('the model with the least work', MODELS, model, MODELS.map(function (m) {
            return [m, STOP[m] > STOP[model] ? 'Look at wishes ' + wanted.join(' and ') + ' again. Do both of them come true with ' + m + '?' : 'Does a model with less work grant both wishes too?'];
          }))]], { why: 'From IaaS to PaaS to SaaS, the company does more and you can change less. Take the last one that still grants both wishes.' })
        ]
      };
    }
  });

  // ---------- question 3: a page with a rush every day, for some days or for many ----------
  // Of the 60, renting is cheaper in 30 and buying in 30. In 30 the rush fills its servers exactly, and in 30 the last one is only partly full
  var RUSH = [
    ['On this page, the estate votes for the song of the telematch', 8, 2, 'p.m.'], ['This page shows the heats live', 5, 3, 'p.m.'], ['On this page, people book the hard court', 7, 2, 'a.m.'],
    ['This page has a new riddle about the estate every day', 6, 4, 'p.m.'], ['This page shows how to train for the relay', 7, 3, 'p.m.'], ['On this page, teams look for players', 9, 2, 'p.m.']
  ];
  kind('A1.1.9', {
    id: 'rent', q: 3, land: 2, form: 'Predict', tag: 'the scale', keeps: 'one server and its two prices', list: range(0, 60),
    make: function (r, item) {
      var toRent = item % 2 === 0, exact = Math.floor(item / 2) % 2 === 0, page = RUSH[(item + Math.floor(item / 6)) % 6], h = page[2], it = until(function () {
        var each = r.pick([100, 200, 250, 400, 500]), n = r.int(4, 9), m = r.int(1, 2), busy = exact ? n * each : (n - 1) * each + each / 50 * r.int(5, 35), quiet = each / 50 * (m === 1 ? r.int(3, 40) : r.int(55, 95));
        var cents = r.pick([20, 25, 40, 50]), price = 100 * r.int(6, 18), hours = n * h + m * (24 - h), day = hours * cents / 100, days = r.pick(toRent ? [7, 10, 14, 20, 30, 40, 50, 60] : [200, 250, 300, 350, 400, 500]), rent = day * days, buy = n * price;
        return day === Math.floor(day) && busy === Math.floor(busy) && quiet === Math.floor(quiet) && (toRent ? rent <= 0.75 * buy && rent >= 0.03 * buy : buy <= 0.75 * rent) && { each: each, n: n, m: m, busy: busy, quiet: quiet, cents: cents, price: price, hours: hours, day: day, days: days, rent: rent, buy: buy };
      });
      var n = it.n, m = it.m, from = page[1], to = from + h, money = '$' + (it.cents / 100).toFixed(2);
      return {
        spec: { busy: it.busy, quiet: it.quiet, rush: h, each: it.each, cents: it.cents, price: it.price, days: it.days },
        stem: [
          P(page[0] + '. Every day from ' + from + ' to ' + to + ' ' + page[3] + ', ' + nf(it.busy) + ' people are there at once, and in every other hour ' + nf(it.quiet) + '. One server can serve ' + it.each + ' people at once. To rent it costs ' + money + ' an hour, and to buy it costs $' + nf(it.price) + ' (all invented).')
        ],
        parts: [
          part('The servers that the page needs', [[
            num('from ' + from + ' to ' + to + ' ' + page[3], n, [[n - 1, 'The rush: how many people can so many servers serve?'], [it.busy / it.each, 'The rush: you cannot rent a part of a server.'], [n + 1, 'The rush: would the last of them have anybody to serve?'], [it.busy, 'The rush: those are people. How many can one server serve?'], [1, 'The rush: how many people can one server serve?'], [n + m, 'The rush: the other hours have a blank of their own.']]),
            num('in every other hour', m, [[0, 'The other hours: what do the people see when no server runs?'], [it.quiet / it.each, 'The other hours: you cannot rent a part of a server.'], [n, 'The other hours: how many people are there at once now?'], [3 - m, 'The other hours: how many people can so many servers serve?'], [n - m, 'The other hours: that is how many stop after the rush.']])
          ]], { why: nf(it.busy) + ' \u00f7 ' + it.each + ' is ' + (exact ? n : 'more than ' + (n - 1)) + ', so the rush needs ' + n + '. ' + (m === 1 ? 'One is enough for ' + nf(it.quiet) + ' people.' : 'For ' + nf(it.quiet) + ' people, one is not enough.') }),
          part('One day of renting, with no server more than needed', [[
            num('hours \u00d7 servers', it.hours, [[n * 24, 'Hours \u00d7 servers: do all of them run all day?'], [n * h, 'Hours \u00d7 servers: that is the rush alone.'], [m * (24 - h), 'Hours \u00d7 servers: that is without the rush.'], [n * h + m * 24, 'Hours \u00d7 servers: the rush takes ' + h + ' of the 24 hours.'], [(n + m) * 24, 'Hours \u00d7 servers: count the rush and the other hours each on its own.'], [n + m, 'Hours \u00d7 servers: for how many hours does each of them run?'], [m * 24, 'Hours \u00d7 servers: what does the rush need?']]),
            num('the rent, in dollars', it.day, [[it.hours, 'The rent: that is how many hours of a server you pay for. What does one of them cost?'], [it.hours * 100 / it.cents, 'The rent: multiply by the ' + money + '. Do not divide by it.'], [n * 24 * it.cents / 100, 'The rent: do all of them run all day?'], [n * h * it.cents / 100, 'The rent: that is the rush alone.'], [it.hours * it.cents, 'The rent: that is in cents.']])
          ]], { why: n + ' \u00d7 ' + h + ' + ' + m + ' \u00d7 ' + (24 - h) + ' = ' + it.hours + ', and ' + it.hours + ' \u00d7 ' + money + ' = $' + it.day + '.' }),
          part('The page is needed for ' + it.days + ' days. Leave out the cost of power.', [
            [num('the rent for all the days, in dollars', it.rent, [[it.day, 'The rent: that is one day.'], [it.hours * it.days, 'The rent: those are hours of a server. What does one of them cost?'], [n * 24 * it.cents / 100 * it.days, 'The rent: do all of them run all day?'], [it.day * (it.days - 1), 'The rent: that is one day less.'], [it.buy, 'The rent: that is the price to buy.']]),
             num('servers to buy instead, in dollars', it.buy, [[it.price, 'To buy: that is one server.'], [m * it.price, 'To buy: how many does the rush need?'], [(n + m) * it.price, 'To buy: can the servers of the rush work in the other hours too?'], [(n - 1) * it.price, 'To buy: how many does the rush need?'], [it.price * it.days, 'To buy: do you buy a server again every day?'], [it.rent, 'To buy: that is the rent.']])],
            [pick('cheaper for all these days', ['to rent', 'to buy'], toRent ? 'to rent' : 'to buy', [['to rent', 'Compare the two sums for all the days.'], ['to buy', 'Compare the two sums for all the days.']]),
             num('bought servers that are idle outside the rush', n - m, [[n, 'Idle: who serves the people in the other hours?'], [m, 'Idle: those still have work.'], [0, 'Idle: how many do the other hours need?'], [n - m + 1, 'Idle: how many does the page need in the rush, and how many after it?'], [n - m - 1, 'Idle: how many does the page need in the rush, and how many after it?']])]
          ], { why: 'The rent: ' + it.days + ' \u00d7 $' + it.day + ' = $' + nf(it.rent) + '. To buy: ' + n + ' \u00d7 $' + nf(it.price) + ' = $' + nf(it.buy) + '. ' + (toRent ? 'The page is needed only for a short time, so the idle servers would cost too much.' : 'After so many days, the rent has cost more than the servers, although some of them stand idle outside the rush.') })
        ]
      };
    }
  });

  // ---------- question 4: reasons without their model, and then something changes ----------
  // Of the 240 reasons, 80 belong to each model. After the change, each model is right in 20 questions
  var REASON = {
    SaaS: ['Nobody here can program, and we need it tomorrow.', 'A calendar like everybody has is enough for us.', 'We type in the names, and that is all we want to do.', 'When the app has a mistake, somebody else must mend it.', 'We tried six ready-made apps, and one of them was perfect.', 'We do not want a program of our own.', 'New functions must come without any work for us.'],
    PaaS: ['We wrote the program, but nobody here wants to look after an operating system.', 'All the time of our one programmer must go into our program.', 'Our program is finished. We only need a place that runs it.', 'We write in Python, and what lies below it may stay hidden.', 'We made our own app, and its operating system must get its updates without us.', 'We upload our code, and nothing below it is our job.', 'We want to change every line of our app, but nothing under it.'],
    IaaS: ['Our program needs a driver, and we must install it in the operating system.', 'Our old program runs on one old operating system only.', 'We must be able to log in to the server as its administrator.', 'We test operating systems, and every test needs a fresh server.', 'We want our own virus scanner on the server.', 'We set up every operating system in our own way.', 'We need empty servers, and we choose all that is installed on them.']
  };
  var CHANGE = {
    'SaaS PaaS': ['The estate with SaaS now wants a rule that no ready-made app has. Two people there can program, but nobody knows operating systems.', 'The estate with SaaS has written its own app. Nobody there wants to look after an operating system.'],
    'SaaS IaaS': ['The estate with SaaS has written its own app. It needs a driver that must be installed in the operating system.', 'The estate with SaaS now has a program of its own, and somebody who wants to set up its operating system too.'],
    'PaaS IaaS': ['The program of the estate with PaaS now needs a driver that must be installed in the operating system.', 'The estate with PaaS must now log in to the server as its administrator, or its program cannot be tested.'],
    'PaaS SaaS': ['The estate with PaaS has found a ready-made app that does the same as its own program. Nobody there wants to program any more.', 'The only programmer of the estate with PaaS has left. A ready-made app can do all that it needs.'],
    'IaaS PaaS': ['The person who looked after the servers of the estate with IaaS has left. Its own program stays, and it can run anywhere.', 'The estate with IaaS keeps its own program, but it no longer wants to look after an operating system.'],
    'IaaS SaaS': ['The estate with IaaS gives up its own program. A ready-made app can do all that it needs.', 'Nobody in the estate with IaaS wants to program or to look after a server any more, and there is a ready-made app.']
  }, TURNS = ['SaaS PaaS', 'PaaS SaaS', 'IaaS PaaS', 'SaaS IaaS', 'PaaS IaaS', 'IaaS SaaS'];
  kind('A1.1.9', {
    id: 'facts', q: 4, land: 2, form: 'Gostan', tag: 'who decides', keeps: 'three right choices', list: range(0, 60),
    make: function (r, item) {
      var twice = MODELS[item % 3], turn = TURNS[item % 6], now = turn.split(' ')[1], was = turn.split(' ')[0], change = CHANGE[turn][Math.floor(item / 6) % 2], used = [];
      var four = r.shuffle(MODELS.concat([twice])).map(function (m) { var t = r.pick(REASON[m].filter(function (x) { return used.indexOf(x) < 0; })); used.push(t); return { text: t, model: m }; });
      function ask(x, i) {
        var label = 'Reason ' + (i + 1) + ': ';
        return pick(i + 1 + ': \u201c' + x.text + '\u201d', MODELS, x.model, MODELS.map(function (m) {
          return [m, label + (m === 'SaaS' ? 'do they have a program of their own?' : x.model === 'SaaS' ? 'who writes the program with ' + m + '?' : 'who looks after the operating system with ' + m + '? Do they want that?')];
        }));
      }
      var more = STOP[now] < STOP[was], GETS = ['more control and more work', 'less control and less work'];
      return {
        spec: { reasons: four.map(function (x) { return x.text; }), was: was, change: change },
        stem: [
          P('Three estates needed an app for their telematch. One chose IaaS, one PaaS and one SaaS, and each of them was right. Here are some of their reasons, without the names of the models. Which model does each reason speak for?')
        ],
        parts: [
          part('The reasons', [[ask(four[0], 0), ask(four[1], 1)], [ask(four[2], 2), ask(four[3], 3)]], {
            show: [TABLE(['reason', 'who looks after the program', 'and the operating system', 'so'], four.map(function (x, i) { return [String(i + 1), yours(2, x.model) ? 'the estate' : 'the company', yours(1, x.model) ? 'the estate' : 'the company', x.model]; }))]
          }),
          part('A year later. ' + change, [[
            pick('this estate should now choose', MODELS, now, MODELS.map(function (m) { return [m, m === was ? 'The model: that is what it has. Does it still fit?' : m === 'SaaS' ? 'The model: does this estate have a program of its own now?' : now === 'SaaS' ? 'The model: who would write the program?' : 'The model: who should look after the operating system now?']; })),
            pick('then it has', GETS, GETS[more ? 0 : 1], GETS.map(function (g) { return [g, 'Control and work: how many of the four layers did it look after before, and how many now?']; }))
          ]], { why: 'Of the four layers, it looked after ' + words(4 - STOP[was]) + ' with ' + was + '. With ' + now + ', it looks after ' + words(4 - STOP[now]) + '.' })
        ]
      };
    }
  });

  // ---------- question 6: a bad year, and whose job it was ----------
  // TROUBLE: what went wrong, by layer. In each question the firm had 1, 2 or 3 of the four jobs. Of the 240, 120 were the firm's and 120 the cloud company's
  var FIRMS = [['A pet hotel', 'booking'], ['A bouncy castle firm', 'booking'], ['A climbing wall', 'booking'], ['A firm that hires out wedding clothes', 'order'], ['A firm that tunes pianos', 'booking'], ['A shop for second-hand school books', 'order']];
  var TROUBLE = [
    ['The cooling of the data centre failed, and the servers switched off.', 'Water ran into the room with the servers.', 'A network switch in the data centre broke, and there was no second one.', 'A power cut lasted longer than the batteries of the data centre.', 'A thief carried two servers out of the data centre.'],
    ['The operating system had not been updated for a year, and an attacker came in through a known hole.', 'Old log files of the operating system filled the disk, and everything stopped.', 'The firewall of the operating system was switched off, and an attacker came in.', 'The runtime had a known hole, and nobody had replaced it.', 'After an update, nobody had started the operating system again, so an old hole stayed open.'],
    ['The program showed one customer the # of another.', 'The program took a price of \u2212$10, and paid a customer.', 'A new version of the program went live without a test, and no # got through.', 'The program added the tax twice.', 'The program lost every # of 29 February.'],
    ['The manager\u2019s password was on a note beside the screen, and a visitor read it.', 'Somebody who had left the firm could still log in for a month.', 'The firm had chosen a setting that let anybody with the link open the list of customers.', 'Somebody at the firm sent the list of customers to a stranger by mistake.', 'Somebody at the firm typed a wrong date for 40 customers.']
  ];
  var RUNS = { IaaS: 'its own # program runs on virtual servers that it rents (IaaS)', PaaS: 'its own # program runs on a platform that it rents (PaaS)', SaaS: 'it uses a ready-made # app (SaaS)' };
  kind('A1.1.9', {
    id: 'story', q: 6, land: 3, form: 'Sabo', tag: 'what went wrong, and where', keeps: 'two who share the work', list: range(0, 60),
    make: function (r, item) {
      var model = MODELS[item % 3], other = MODELS.filter(function (m) { return m !== model; })[Math.floor(item / 3) % 2], firm = FIRMS[(item + Math.floor(item / 6)) % 6], own = 1 + (item + Math.floor(item / 3)) % 3, it = until(function () {
        var four = r.sample([].concat.apply([], TROUBLE.map(function (list, layer) { return list.map(function (t) { return { text: t.replace('#', firm[1]), layer: layer }; }); })), 4);
        return count(four, function (x) { return yours(x.layer, model); }) === own && count(four, function (x) { return x.layer === 1 || x.layer === 2; }) >= 1 && four;
      });
      var WHO = ['the firm', 'the cloud company'], then = count(it, function (x) { return yours(x.layer, other); });
      function has(layer) { return it.some(function (x) { return x.layer === layer; }); }
      function ask(x, i) {
        var label = 'Story ' + (i + 1) + ': ';
        return pick(i + 1 + ': ' + x.text, WHO, yours(x.layer, model) ? WHO[0] : WHO[1], [
          [WHO[0], x.layer === 0 ? label + 'can somebody from the firm walk into that building?' : label + 'which layer is this? Who looks after it with ' + model + '?'],
          [WHO[1], x.layer === 3 ? label + 'whose data is it, and who may open it?' : label + 'which layer is this? Who looks after it with ' + model + '?']]);
      }
      return {
        spec: { model: model, other: other, stories: it.map(function (x) { return x.text; }) },
        stem: [
          P(firm[0] + ' has all its ' + firm[1] + 's in the cloud: ' + RUNS[model].replace('#', firm[1]) + '. In one bad year, four things went wrong. Whose job was it to prevent each of them?')
        ],
        parts: [
          part('Four short stories', [[ask(it[0], 0), ask(it[1], 1)], [ask(it[2], 2), ask(it[3], 3)]], {
            show: [TABLE(['story', 'the layer', 'whose job with ' + model], it.map(function (x, i) { return [String(i + 1), LAYER[x.layer], yours(x.layer, model) ? WHO[0] : WHO[1]]; }))]
          }),
          part('The same four stories, if the firm had chosen ' + other, [[num('so many would be the job of the firm', then, [
            [own, 'That is with ' + model + '. Which of the four change sides?'], [4 - then, 'So many would be the job of the cloud company.'], [0, has(3) ? 'Is there something in the cloud that always stays the job of the firm?' : 'Which layers does the firm have with ' + other + '?'], [4, has(0) ? 'Is there something that the firm cannot do, because it cannot go there?' : 'Which layers does the cloud company have with ' + other + '?'], [then + 1, 'Go through the four again: who has this layer with ' + other + '?'], then > 0 ? [then - 1, 'Go through the four again: who has this layer with ' + other + '?'] : null])]], {
            why: 'With ' + other + ', the cloud company looks after ' + LAYER.slice(0, STOP[other]).join('; ') + '.'
          })
        ]
      };
    }
  });

  // ---------- question 7: copies, each with a building and an account ----------
  // Two cases in each question. Of the 120 cases, the service runs on in 31, only a backup is left in 46, and nothing is left in 43.
  // Everything is lost with one building in 15 questions, with one account in 15, with either of the two in 15, and with neither in 15
  var OWNERS = ['A theatre sells its tickets', 'A bus company plans its trips', 'A language school keeps its lessons', 'A vet keeps the files of the animals', 'A choir keeps its songs', 'A toy library keeps its lists'];
  var FIRE = ['Building # burns down.', 'Water destroys all that stands in building #.', 'Lightning destroys all that stands in building #.'];
  var GONE = ['By mistake, the cloud company deletes account # and all that is in it.', 'A thief logs in to account # and deletes all that is in it.', 'Nobody has paid for account #, so all that is in it is deleted.'];
  var WRONG = ['Somebody types a wrong command, and the service deletes all its data.', 'The service has a mistake, and it writes zeros over all its data.'];
  var NOW = ['the service runs on', 'only a backup is left', 'nothing is left'], RISK = ['the building of row 1', 'the account of row 1', 'either of the two', 'neither of them'];
  kind('A1.1.9', {
    id: 'apart', q: 7, land: 3, form: 'Why like that?', tag: 'the risk', keeps: 'what was paid for', list: range(0, 60),
    make: function (r, item) {
      var risk = item % 4, size = risk === 2 ? 3 : 3 + Math.floor(item / 4) % 2, plan = Math.floor(item / 8) % 4, home = 1 + Math.floor(item / 4) % 3, other = home % 3 + 1, mine = 'AB'.charAt(Math.floor(item / 12) % 2), theirs = mine === 'A' ? 'B' : 'A', it;
      function lives(row, e) { return e.kind === 'building' ? row.place !== e.at : e.kind === 'account' ? row.account !== e.at : row.what === 'backup'; }
      function state(rows, e) { var left = rows.filter(function (x) { return lives(x, e); }); return left.some(function (x) { return x.what !== 'backup'; }) ? 0 : left.length ? 1 : 2; }
      it = until(function () {
        var rows = [{ what: 'service', place: home, account: mine }], seen = {}, x;
        while (rows.length < size) {
          x = { what: r.pick(['copy', 'backup']), place: r.pick([home, other]), account: r.pick([mine, theirs]) };
          if (!seen[x.what + x.place + x.account]) { seen[x.what + x.place + x.account] = 1; rows.push(x); }
        }
        var here = rows.every(function (x) { return x.place === home; }), same = rows.every(function (x) { return x.account === mine; });
        if ((here && same ? 2 : here ? 0 : same ? 1 : 3) !== risk) return null;
        var fire = { kind: 'building', at: r.bool(0.8) ? home : other }, gone = { kind: 'account', at: r.bool(0.8) ? mine : theirs }, wrong = { kind: 'command' };
        var two = r.shuffle([[fire, gone], [fire, wrong], [gone, wrong], [gone, fire]][risk === 2 ? 1 + plan % 2 : plan]);
        // a case that touches no row asks nothing
        return two.every(function (e) { return e.kind === 'command' || rows.some(function (x) { return !lives(x, e); }); }) && { rows: rows, two: two };
      });
      var rows = it.rows, NAME = { service: 'the service itself', copy: 'a running copy', backup: 'a backup' };
      function tell(e) { return e.kind === 'building' ? r.pick(FIRE).replace('#', e.at) : e.kind === 'account' ? r.pick(GONE).replace('#', e.at) : r.pick(WRONG); }
      function ask(e, i) {
        var left = count(rows, function (x) { return lives(x, e); }), s = state(rows, e);
        var look = e.kind === 'building' ? 'Which rows stand in another building?' : e.kind === 'account' ? 'Which rows are in the other account?' : 'What does a running copy do with every change?';
        return part((i === 0 ? 'First case. ' : 'Another case, with all the rows still there. ') + tell(e), [[
          num('rows that still have the data', left, [[rows.length - left, 'Rows: that is how many have lost it.'], [rows.length, 'Rows: does this case touch no row at all?'], [0, 'Rows: ' + look.charAt(0).toLowerCase() + look.slice(1)], [left + 1, 'Rows: ' + look.charAt(0).toLowerCase() + look.slice(1)], left > 0 ? [left - 1, 'Rows: ' + look.charAt(0).toLowerCase() + look.slice(1)] : null]),
          pick('now', NOW, NOW[s], [[NOW[0], 'Now: does a row that can serve people still have the data?'], [NOW[1], 'Now: what are the rows that are left?'], [NOW[2], 'Now: ' + look.charAt(0).toLowerCase() + look.slice(1)]])
        ]], {
          show: [TABLE(['row', 'what it is', 'the data'], rows.map(function (x, k) { return [String(k + 1), NAME[x.what], lives(x, e) ? 'still there' : 'lost']; }))],
          why: s === 0 ? 'A row that can serve people still has the data.' : s === 1 ? 'The data of last night is safe, but somebody must set up the service again.' : 'Every row was hit.'
        });
      }
      return {
        spec: { rows: rows.map(function (x) { return [x.what, x.place, x.account]; }), cases: it.two.map(function (e) { return e.kind === 'command' ? ['command'] : [e.kind, e.at]; }) },
        stem: [
          P(OWNERS[(item + Math.floor(item / 6)) % 6] + ' in the cloud, and pays for copies. A running copy takes over when the service fails, and it gets every change at once. A backup keeps only the data, as it was last night.'),
          TABLE(['row', 'what it is', 'building', 'account'], rows.map(function (x, i) { return [String(i + 1), NAME[x.what], String(x.place), x.account]; }))
        ],
        parts: [
          ask(it.two[0], 0), ask(it.two[1], 1),
          part('The loss of one building or of one account can be enough to lose every row', [[pick('here, it is enough to lose', RISK, RISK[risk], [
            [RISK[0], 'Go down the two columns. Is there another building, or another account?'], [RISK[1], 'Go down the two columns. Is there another building, or another account?'],
            [RISK[2], 'Look for a row in another building, and for a row in another account.'], [RISK[3], 'In which column do all the rows say the same?']])]], {
            why: ['All the rows stand in building ' + home + ', but not all are in account ' + mine + '.', 'All the rows are in account ' + mine + ', but not all stand in building ' + home + '.', 'All the rows stand in building ' + home + ', and all are in account ' + mine + '.', 'There is a row in another building, and there is a row in another account.'][risk]
          })
        ]
      };
    }
  });
});
