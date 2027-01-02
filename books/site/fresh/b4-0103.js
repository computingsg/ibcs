/* The fresh questions of unit B4.1.3, Singly, doubly and circular linked lists. Only the page of this unit loads this script: see
   "Fresh questions" in site/README.md. tools/fresh/b4_0103.py answers each question again by running the printed classes. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, seq = K.seq, P = K.P, TABLE = K.TABLE, ROW = K.ROW, LINES = K.LINES, many = K.many, range = K.range;

  // ---------- the printed methods ----------
  var PY = {
    insert_singly: ['def insert_after(self, before, data):', '    node = Node(data)', '    node.next = before.next', '    before.next = node'],
    insert_doubly: ['def insert_after(self, before, data):', '    node = Node(data)', '    after = before.next', '    node.prev = before', '    node.next = after', '    before.next = node', '    if after is None:', '        self.tail = node', '    else:', '        after.prev = node'],
    add_end: ['def add_end(self, data):', '    node = Node(data)', '    if self.head is None:', '        self.head = node', '        self.tail = node', '    node.next = self.head', '    self.tail.next = node', '    self.tail = node'],
    shop_add: ['def add_end(self, data):', '    node = Node(data)', '    if self.head is None:', '        self.head = node', '    else:', '        self.tail.next = node', '    self.tail = node'],
    take_front: ['def take_front(self):', '    first = self.head', '    self.head = first.next', '    if self.head is None:', '        self.tail = None', '    return first.data']
  };
  var JV = {
    insert_singly: ['void insertAfter(Node before,', '                 String data) {', '    Node node = new Node(data);', '    node.next = before.next;', '    before.next = node;', '}'],
    insert_doubly: ['void insertAfter(Node before,', '                 String data) {', '    Node node = new Node(data);', '    Node after = before.next;', '    node.prev = before;', '    node.next = after;', '    before.next = node;', '    if (after == null) {', '        tail = node;', '    } else {', '        after.prev = node;', '    }', '}'],
    add_end: ['void addEnd(String data) {', '    Node node = new Node(data);', '    if (head == null) {', '        head = node;', '        tail = node;', '    }', '    node.next = head;', '    tail.next = node;', '    tail = node;', '}'],
    shop_add: ['void addEnd(String data) {', '    Node node = new Node(data);', '    if (head == null) {', '        head = node;', '    } else {', '        tail.next = node;', '    }', '    tail = node;', '}'],
    take_front: ['String takeFront() {', '    Node first = head;', '    head = first.next;', '    if (head == null) {', '        tail = null;', '    }', '    return first.data;', '}']
  };
  var CODE = K.listings('B4.1.3', PY, JV);

  // ---------- what several kinds share ----------
  function mix(rows) { var out = []; rows.forEach(function (x) { range(0, x[1]).forEach(function () { out.push(x[0]); }); }); return out; }   // [[item, how many], ...]
  function DRAWN(items) { return { t: 'adt', items: Array.isArray(items) ? items : [items] }; }
  function word(n) { return ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'][n]; }
  function of(ref, name) { return ref + ' of ' + name; }
  function row(names) { return names.join(', '); }
  function and(names) { return names.length < 2 ? names.join('') : names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1]; }
  function q(name) { return '`' + name + '`'; }
  var COUNT = 'Count `next`, `prev`, `head` and `tail`. A new node arrives with `None` in its own references.';
  var NEW_TOO = 'The new node has a `next` of its own. Is it still `None` afterwards?';
  var STAYS = 'The new node arrives with `None` in its references. Which of them still hold `None` afterwards?';
  var NAMES = 'This list keeps two names of its own, `head` and `tail`. Does one of them change?';

  // ---------- question 1: an insert, line by line ----------
  // 18 singly linked lists, 24 doubly linked ones and 18 rings. The new node comes in after the first node, in the middle or after the last
  // one. The walk of the first part misses the new node in about half of the questions, because the line that leads to it has not run yet
  var SPEAKERS = ['uncle', 'bride', 'groom', 'aunt', 'cousin', 'sister', 'boss', 'friend', 'teacher', 'mother'];
  var CREW = ['captain', 'mate', 'cook', 'doctor', 'painter', 'diver', 'writer', 'nurse'];
  // a doubly linked list as a picture: `head` before the first node, `tail` under the last one. A row with `tail` at its end cannot show `None`.
  // at: [i, j] puts `head` under node i and `tail` under node j. wrong: one reference that leads elsewhere, as [ref, from, to] with `to` null
  // for None. It is drawn round the boxes between
  function two(names, cap, o) {
    o = o || {};
    var w = Math.max(13, 4 + Math.ceil(1.62 * Math.max.apply(null, names.map(function (x) { return x.length; })))), gap = 8, bad = o.wrong || [], over = bad[0] === 'next' && bad[2] !== null;
    var y = over ? 5 : 0, x0 = o.head === false || o.at ? 0 : 16.4, n = names.length, boxes = [], arrows = [], end = 0, deep = y + 7;
    function left(i) { return x0 + i * (w + gap); }
    function under(name, i) {
      var x = left(i) + w / 2;
      boxes.push({ id: name, holds: name, x: x - 5, y: y + 13, w: 10, h: 7, kind: 'start' });
      arrows.push({ from: name, to: String(i), ref: name, path: [[x, y + 12.5], [x, y + 7.5]] });
      deep = y + 20;
    }
    if (x0) { boxes.push({ id: 'head', holds: 'head', x: 0, y: y, w: 10, h: 7, kind: 'start' }); arrows.push({ from: 'head', to: '0', ref: 'head', path: [[10.5, y + 3.5], [x0 - 0.5, y + 3.5]] }); }
    names.forEach(function (name, i) { boxes.push({ id: String(i), holds: name, x: left(i), y: y, w: w, h: 7, kind: 'node' }); });
    range(0, n).forEach(function (i) {
      if (i + 1 < n && !(bad[0] === 'next' && bad[1] === i)) arrows.push({ from: String(i), to: String(i + 1), ref: 'next', path: [[left(i) + w + 0.5, y + 2.1], [left(i + 1) - 0.5, y + 2.1]] });
      if (i && !(bad[0] === 'prev' && bad[1] === i)) arrows.push({ from: String(i), to: String(i - 1), ref: 'prev', path: [[left(i) - 0.5, y + 4.9], [left(i - 1) + w + 0.5, y + 4.9]] });
    });
    if (o.end === false) end = left(n) - gap;
    else {
      end = left(n) + 11;
      boxes.push({ id: 'end', holds: 'None', x: left(n), y: y, w: 11, h: 7, kind: 'end' });
      arrows.push({ from: String(n - 1), to: 'end', ref: 'next', path: [[left(n) - gap + 0.5, y + 3.5], [left(n) - 0.5, y + 3.5]] });
    }
    if (bad.length && bad[2] !== null) {
      var side = over ? 0 : 3, a = left(bad[1]) + w / 2 - side, b = left(bad[2]) + w / 2 + side, edge = over ? y - 0.5 : y + 7.5, turn = over ? y - 4 : y + 10.5;
      arrows.push({ from: String(bad[1]), to: String(bad[2]), ref: bad[0], strong: true, path: [[a, edge], [a, turn], [b, turn], [b, edge]] });
      if (!over) deep = y + 12;
    }
    if (o.at) { under('head', o.at[0]); under('tail', o.at[1]); } else if (o.tail !== false) under('tail', n - 1);
    return { p: 'list', cap: cap, size: [end, deep], boxes: boxes, arrows: arrows };
  }
  kind('B4.1.3', {
    id: 'lines', q: 1, land: 1, form: 'Trace', tag: 'the kind of list', keeps: 'the insert, line by line',
    list: mix([[['singly', 'first'], 4], [['singly', 'middle'], 8], [['singly', 'last'], 6], [['doubly', 'first'], 6], [['doubly', 'middle'], 9], [['doubly', 'last'], 9], [['ring', 1], 3], [['ring', 2], 4], [['ring', 3], 4], [['ring', 4], 4], [['ring', 5], 3]]),
    make: function (r, item) {
      var what = item[0], ring = what === 'ring', both = what === 'doubly', n = ring ? item[1] : r.int(item[1] === 'middle' ? 3 : 2, 5);
      var at = ring || item[1] === 'last' ? n - 1 : item[1] === 'first' ? 0 : r.int(1, n - 2);
      var all = r.sample(ring ? CREW : SPEAKERS, n + 1), x = all[n], old = all.slice(0, n), b = old[at], a = ring ? old[0] : old[at + 1] || null;
      var now = old.slice(0, at + 1).concat([x], old.slice(at + 1)), list = 'tail of the list';
      // the lines that set a reference: the line as Python has it, the reference, what it then holds, and the node on the left of the sign =
      var does = what === 'singly' ? [['node.next = before.next', of('next', x), a, 'node'], ['before.next = node', of('next', b), x, 'before']]
        : both ? [['node.prev = before', of('prev', x), b, 'node'], ['node.next = after', of('next', x), a, 'node'], ['before.next = node', of('next', b), x, 'before'], a ? ['after.prev = node', of('prev', a), x, 'after'] : ['self.tail = node', list, x, '']]
        : [['node.next = self.head', of('next', x), a, 'node'], ['self.tail.next = node', of('next', b), x, 'self.tail'], ['self.tail = node', list, x, '']];
      var makes = 'node = Node(data)', joins = does[both ? 2 : 1][0], before = both || ring ? does.slice(0, both ? 2 : 1) : does.slice(0, 1), near = a || old[0];
      var stop = r.bool() ? joins : r.pick([makes].concat(before.map(function (d) { return d[0]; }))), there = stop === joins;
      var rows = [old, now, now.slice(0, at + 2), [x].concat(old), [x]].map(row).filter(function (t, i, s) { return s.indexOf(t) === i; }).slice(0, 4);
      var sets = [];
      [b, x, near].forEach(function (who) { ['next', 'prev'].forEach(function (ref) { if ((ref === 'next' || both) && sets.indexOf(of(ref, who)) < 0) sets.push(of(ref, who)); }); });
      sets.push('head of the list');
      if (what !== 'singly') sets.push(list);
      var holds = now.concat(['None']);
      function set(d, label) {
        var right = d[1], ref = right.split(' ')[0];
        return pick(label, sets, right, sets.map(function (o) {
          return [o, o.split(' ')[0] !== ref ? 'Read the last word on the left of the sign =.' : 'A line sets what stands on the left of the sign =. Here that is a reference of ' + (d[3] === 'self.tail' ? 'the node that `tail` holds' : q(d[3])) + '. Which node is it?'];
        }));
      }
      function hold(d) {
        var right = d[2] || 'None';
        return pick('which then holds', holds, right, holds.map(function (o) {
          return [o, right === 'None' ? 'What does `before.next` hold before the insert? Look at the end of the list.'
            : right === x ? 'The name on the right of the sign = is `node`. Which node has this name in the method?'
            : o === 'None' ? 'The name on the right of the sign = holds a node already. Which one?' : 'Read the right side of the sign =. Which node has that name here?'];
        }));
      }
      var changed = what === 'singly' ? [of('next', b)].concat(a ? [of('next', x)] : []) : both ? [of('next', b), of('prev', x)].concat(a ? [of('next', x), of('prev', a)] : ['tail']) : [of('next', b), of('next', x), 'tail'];
      var ask = both ? r.pick([[0, 1], [0, 2], [1, 2]]).map(function (i) { return does[i]; }) : does, last = does[does.length - 1], other = a ? 'self.tail = node' : 'after.prev = node', lost = n - 1 - at;
      var marks = ask.map(function (d, i) { return [set(d, (ring && i === 2 ? 'the last line sets' : q(d[0]) + ' sets')), hold(d)]; });
      if (both) marks.push([pick('after the `if`, this line runs', ['self.tail = node', 'after.prev = node'], last[0], [[other, 'The `if` asks whether `after` is `None`. Does a node come after the ' + b + ' here?']]), set(last, 'it sets')]);
      var names = ring ? 'The crew of a sailing ship take turns at the wheel, and after the last one it is the turn of the first again. A program keeps the turns in a ring that is singly linked, with `head` and `tail`. Now the ' + x + ' takes turns too, so the program calls `add_end("' + x + '")`.'
        : 'Guests give speeches at a wedding dinner. A program keeps them in a ' + what + ' linked list' + (both ? ' with `head` and `tail`' : '') + ', by who speaks. Now the ' + x + ' wants to speak right after the ' + b + ', so the program calls `insert_after` with the node of ' + q(b) + ' as `before` and "' + x + '" as `data`.';
      var parts = [
        part('The line ' + q(stop) + ' has just run, and the method waits there for a moment', [[pick(ring ? 'a walk once round from `head` prints' : 'a walk from `head` prints', r.shuffle(rows), row(there ? now : old), [
          [row(there ? old : now), there ? 'Follow the arrows from `head`. Where does `next` of ' + q(b) + ' lead after this line?' : 'The new node is there. Does any arrow lead to it yet?'],
          [row(now.slice(0, at + 2)), there ? 'Where does `next` of ' + q(x) + ' lead? An earlier line has set it.' : 'The new node is there. Does any arrow lead to it yet?'],
          [row([x].concat(old)), 'A walk starts at `head`. Which node does `head` hold?'],
          [row([x]), 'A walk starts at `head`. Which node does `head` hold?']
        ])]], { why: there ? 'This line makes `next` of ' + q(b) + ' lead to the new node, so the walk comes to it.' : 'The new node exists, and no arrow leads to it yet. That is the work of the line ' + q(joins) + '.' }),
        part('Each line sets one reference. Which one is it, and what does it then hold?', marks)
      ];
      if (what === 'singly') parts.push(part('With the last two lines in the other order', [[
        pick('`next` of ' + q(x) + ' would hold', holds, x, holds.map(function (o) { return [o, 'The line `before.next = node` would run first. What does `before.next` hold then, when the other line reads it?']; })),
        num('old nodes that no walk would reach any more', lost, [
          [lost + 1, 'A walk still comes to the ' + b + '. Count the nodes behind it.'], [n, 'A walk still starts at `head`. How far does it come?'], [0, 'Which arrow led to the nodes behind the ' + b + ' before?'], [lost - 1 > 0 ? lost - 1 : null, 'Count all the nodes that stand behind the ' + b + ' in the picture.'], [1, 'Count the nodes that stand behind the ' + b + ' in the picture.']
        ])
      ]], { why: 'The first of the two would write over the only reference to the rest of the list. The other one would then read the new node itself.' }));
      parts.push(part('After the whole call. ' + COUNT, [[num('references that are different', changed.length, both ? [
        [a ? 2 : 4, a ? 'That is the number for a singly linked list. Which references does a `prev` add?' : STAYS], [a ? 3 : 2, a ? 'Look at the new node and at both of its neighbours.' : NAMES], [1, NEW_TOO], [5, a ? 'Does `head` or `tail` change when a node comes in between both others?' : STAYS], [6, 'Only the new node, its neighbours and the ends of the list can change. Which of these references are different?']
      ] : ring ? [[2, NAMES], [1, NEW_TOO], [4, 'Does `head` change when a node comes in at the end?'], [n + 1, 'Most nodes of the ring keep their `next`. Which ones do not?']]
        : [[a ? 1 : 2, a ? NEW_TOO : STAYS], [a ? 3 : 0, a ? 'Does the node after the new one change?' : 'Where does `next` of ' + q(b) + ' lead now?'], [4, 'A node of a singly linked list uses `next` only.']])]], { why: 'They are ' + and(changed.map(function (c) { return q(c.split(' ')[0]) + (c.length > 5 ? ' of ' + q(c.slice(8)) : ''); })) + '.' + (a || ring ? '' : ' `next` of ' + q(x) + ' is set to `None`, which it held already.') }));
      var picture = both ? two(old, 'The list before the call') : { p: 'list', values: old, ring: ring, head: true, tail: ring ? true : null, cap: (ring ? 'The ring' : 'The list') + ' before the call' };
      return {
        spec: { what: what, old: old, before: b, add: x, stop: stop, ask: ask.map(function (d) { return d[0]; }) },
        stem: [P(names), ring && n === 1 ? P('So far the ' + b + ' is the only one in the ring.') : DRAWN(picture), CODE(what === 'singly' ? 'insert_singly' : both ? 'insert_doubly' : 'add_end', { cap: ring ? 'The method `add_end` of the ring' : 'The method `insert_after` of the ' + what + ' linked list' })],
        parts: parts
      };
    }
  });

  // ---------- question 2: what one node can reach in each kind of list ----------
  // The place of the shot that is wanted: the one before (16), further back (12), the first (12), further on (12) and the last (8). The ring
  // is singly linked in half of the questions. The three pictures stand in any order, so that the arrows have to be read
  var SHOTS = ['door', 'street', 'tree', 'rain', 'bridge', 'beach', 'window', 'lamp', 'clock', 'stairs', 'boat', 'garden'];
  var KINDS = ['singly linked', 'doubly linked', 'ring, singly linked', 'ring, doubly linked'];
  kind('B4.1.3', {
    id: 'before', q: 2, land: 1, form: 'Compare', tag: 'the kind of list', keeps: 'one list of names, and the node that is taken out',
    list: mix([[['one', 2], 8], [['one', 3], 8], [['back', 2], 6], [['back', 3], 6], [['first', 2], 6], [['first', 3], 6], [['on', 2], 6], [['on', 3], 6], [['last', 2], 4], [['last', 3], 4]]),
    make: function (r, item) {
      var n = r.int(5, 6), to = item[0];
      var at = to === 'one' ? r.int(2, n - 2) : to === 'back' ? r.int(3, n - 2) : to === 'first' ? r.int(2, n - 2) : to === 'on' ? r.int(1, n - 4) : r.int(1, n - 3);
      var goal = to === 'one' ? at - 1 : to === 'back' ? r.int(1, at - 2) : to === 'first' ? 0 : to === 'on' ? r.int(at + 2, n - 2) : n - 1;
      var names = r.sample(SHOTS, n), x = names[at], want = names[goal], order = r.shuffle([0, 1, item[1]]), far = goal - at;
      function steps(k) { var round = (far + n) % n; return k === 0 ? (far > 0 ? far : null) : k === 1 ? Math.abs(far) : k === 2 ? round : Math.min(round, n - round); }
      var STEPS = ['no way'].concat(range(1, n).map(String));
      function picture(k, i) {
        var cap = 'List ' + (i + 1);
        return k === 1 ? two(names, cap, { head: false, tail: false }) : { p: 'list', values: names, double: k === 3, ring: k > 1, head: null, cap: cap };
      }
      function row2(k, i) {
        var right = steps(k), says = right === null ? 'no way' : String(right);
        return [
          pick('list ' + (i + 1) + ' is', KINDS, KINDS[k], KINDS.map(function (o, j) {
            var ends = (j > 1) !== (k > 1), ways = j % 2 !== k % 2;
            return [o, (ends ? 'Does an arrow lead from the last box back to the first one?' : '') + (ends && ways ? ' ' : '') + (ways ? 'Look between two neighbours. Do the arrows lead one way or both ways?' : '')];
          })),
          pick('references to follow', STEPS, says, STEPS.map(function (o) {
            return [o, right === null ? 'Every arrow of this list leads to the right, and the last one leads to `None`.'
              : o === 'no way' ? 'Follow the arrows from ' + q(x) + ', one by one. Do they come to ' + q(want) + ' at some time?'
              : Number(o) < right ? 'Count every arrow on the way, also the one that leaves ' + q(x) + '.'
              : k === 3 ? 'This list goes both ways. Which way is shorter?' : k === 1 && Number(o) > right ? 'Each arrow on the way counts once.' : 'Count the arrows on the way, not the boxes.'];
          }))
        ];
      }
      var a = names[at - 1], c = names[at + 1];
      return {
        spec: { names: names, from: x, to: want, lists: order.map(function (k) { return KINDS[k]; }), shown: order.map(picture) },
        stem: [P('An editor cuts a short film. A program keeps its shots in a linked list, and the pictures show three ways to do that. The shot ' + q(x) + ' is on the screen. The program holds only the node of ' + q(x) + ', with no `head` and no `tail`.'), DRAWN(order.map(picture))],
        parts: [
          part('The kind of each list, and the fewest references to follow from ' + q(x) + ' to ' + q(want), order.map(row2), { why: order.map(function (k, i) {
            var s = steps(k);
            return 'List ' + (i + 1) + ': ' + (s === null ? 'no arrow leads back, so there is no way.' : k === 0 ? 'its arrows lead there in ' + many(s, 'step', 'steps') + '.' : k === 1 ? many(s, 'step', 'steps') + ' along `' + (far < 0 ? 'prev' : 'next') + '`.' : k === 2 ? (far < 0 ? 'only once round, past the last shot: ' : '') + many(s, 'step', 'steps') + ' along `next`.' : many(s, 'step', 'steps') + ' along `' + ((far + n) % n === s ? 'next' : 'prev') + '`' + (Math.abs(far) === s ? '.' : ', round the end.'));
          }).join(' ') }),
          part('Then ' + q(x) + ' is taken out of a doubly linked list with the same shots, which is no ring. Two references are set', [[
            pick('a `next` is set, the one of', names, a, names.map(function (o) { return [o, o === x ? 'That shot goes out. Which shot led to it along `next`?' : 'Which shot led to ' + q(x) + ' along `next`?']; })),
            pick('which then holds', names.concat(['None']), c, names.concat(['None']).map(function (o) { return [o, o === x ? 'That shot is out of the list now.' : 'This arrow passes ' + q(x) + ' by. To which shot does it lead now?']; })),
            pick('a `prev` is set, the one of', names, c, names.map(function (o) { return [o, o === x ? 'That shot goes out. Which shot led to it along `prev`?' : 'Which shot led to ' + q(x) + ' along `prev`?']; })),
            pick('which then holds', names.concat(['None']), a, names.concat(['None']).map(function (o) { return [o, o === x ? 'That shot is out of the list now.' : 'This arrow passes ' + q(x) + ' by. To which shot does it lead now?']; }))
          ]], { why: 'The two neighbours of ' + q(x) + ' now hold each other. Nothing else has to change.' })
        ]
      };
    }
  });

  // ---------- question 3: the gecko and the insert into a doubly linked list ----------
  // Eight mistakes in one line of the printed method. Each leaves two walks that end. `forms`: every line of names, `next` and `prev` that
  // mends the method for each list and each place (tools/fresh/b4_0103.py tries them all)
  var ACTS = ['rope', 'hoops', 'fire', 'plates', 'swings', 'knives', 'bikes', 'cards', 'trapeze', 'ladder', 'drums', 'jokes', 'magic'];
  var SLIPS = {
    after: { py: ['after = before.next', 'after = before.prev'], forms: ['after = before.next'], java: ['Node after = before.next;'], at: 'first' },
    far: { py: ['node.prev = before', 'node.prev = before.prev'], forms: ['node.prev = before'], java: [], at: 'any' },
    turned: { py: ['node.prev = before', 'before.prev = node'], forms: ['node.prev = before'], java: [], at: 'any' },
    other: { py: ['node.next = after', 'after = node.next'], forms: ['node.next = after', 'node.next = before.next', 'node.next = node.prev.next'], java: [], at: 'inner' },
    jump: { py: ['node.next = after', 'node.next = after.next'], forms: ['node.next = after', 'node.next = before.next', 'node.next = node.prev.next'], java: [], at: 'inner' },
    same: { py: ['before.next = node', 'before.next = after'], forms: ['before.next = node', 'node.prev.next = node'], java: [], at: 'any' },
    tail: { py: ['self.tail = node', 'self.tail = before'], forms: ['self.tail = node', 'self.tail = before.next', 'self.tail = self.tail.next', 'self.tail = node.prev.next'], java: ['tail = node;', 'this.tail = node;', 'tail = before.next;', 'this.tail = before.next;', 'tail = tail.next;', 'this.tail = this.tail.next;', 'tail = node.prev.next;', 'this.tail = node.prev.next;'], at: 'last' },
    name: { py: ['self.tail = node', 'node = self.tail'], forms: ['self.tail = node', 'self.tail = before.next', 'self.tail = self.tail.next', 'self.tail = node.prev.next'], java: ['tail = node;', 'this.tail = node;', 'tail = before.next;', 'this.tail = before.next;', 'tail = tail.next;', 'this.tail = this.tail.next;', 'tail = node.prev.next;', 'this.tail = node.prev.next;'], at: 'last' }
  };
  function inserted(names, at, x, slip) {   // the printed insert on nodes of its own, with one line as the gecko has it
    var nodes = names.map(function (d) { return { data: d, next: null, prev: null }; }), L = { head: nodes[0], tail: nodes[nodes.length - 1] };
    nodes.forEach(function (d, i) { d.next = nodes[i + 1] || null; d.prev = nodes[i - 1] || null; });
    var before = nodes[at], node = { data: x, next: null, prev: null }, after = slip === 'after' ? before.prev : before.next;
    if (slip === 'turned') before.prev = node; else node.prev = slip === 'far' ? before.prev : before;
    if (slip === 'other') after = node.next; else node.next = slip === 'jump' ? after.next : after;
    before.next = slip === 'same' ? after : node;
    if (after !== null) after.prev = node; else if (slip === 'tail') L.tail = before; else if (slip !== 'name') L.tail = node;
    function walk(here, ref) { var out = []; while (here !== null) { if (out.length > 20) throw new Error('a walk without an end: ' + slip); out.push(here.data); here = here[ref]; } return out; }
    var held = [['tail', '', L.tail]]; nodes.concat([node]).forEach(function (d) { held.push(['next', d.data, d.next], ['prev', d.data, d.prev]); });
    return { there: walk(L.head, 'next'), back: walk(L.tail, 'prev'), held: held.map(function (h) { return [h[0], h[1], h[2] ? h[2].data : 'None']; }) };
  }
  kind('B4.1.3', {
    id: 'gecko', q: 3, land: 1, form: 'Sabo', tag: 'one insert method', keeps: 'the two walks, and the line that goes wrong', bug: true,
    list: mix([['after', 6], ['far', 10], ['turned', 8], ['other', 8], ['jump', 8], ['same', 8], ['tail', 6], ['name', 6]]),
    make: function (r, slip) {
      var S = SLIPS[slip], n = S.at === 'first' || S.at === 'inner' ? r.int(3, 4) : r.int(2, 4);
      var at = S.at === 'first' ? 0 : S.at === 'last' ? n - 1 : S.at === 'inner' ? r.int(0, n - 2) : r.int(0, n - 1);
      var all = r.sample(ACTS, n + 1), x = all[n], old = all.slice(0, n), b = old[at];
      var did = inserted(old, at, x, slip), right = inserted(old, at, x, ''), turn = right.there.slice().reverse();
      var wrong = did.held.filter(function (h, i) { return h[2] !== right.held[i][2]; }), many2 = wrong.length;
      var py = K.edited(PY.insert_doubly, [S.py]).lines, edit = [S.java[0] || S.py[0] + ';', { 'self.tail = before': 'tail = before;', 'node = self.tail': 'node = tail;', 'after = before.prev': 'Node after = before.prev;' }[S.py[1]] || S.py[1] + ';'], jv = K.edited(JV.insert_doubly, [edit]).lines;
      var good = S.forms.concat(S.java.length ? S.java : S.forms.map(function (f) { return f + ';'; }));
      function printed(ref) {
        var goes = ref === 'next' ? did.there : did.back, should = ref === 'next' ? right.there : turn, first = goes.map(function (w) { return w.charAt(0); });
        var start = ref === 'next' ? '`head`' : '`tail`', f = seq('it prints', goes, [
          [should, 'That is what the walk should print. Go through the ten lines and write down what each reference holds.'],
          [old, 'Does `next` or `prev` of any node lead to ' + q(x) + ' now?'], [old.slice().reverse(), 'Does `next` or `prev` of any node lead to ' + q(x) + ' now?'],
          [goes.slice().reverse(), 'This walk starts at ' + start + '.']
        ].filter(function (t) { return t[0].join() !== goes.join(); }));
        f.d = row(goes); f.or = [first];
        f.t = (f.t || []).concat((f.t || []).map(function (t) { return { v: t.v.map(function (w) { return w.charAt(0); }), say: t.say }; }));
        if (!f.t.length) delete f.t;
        return [f];
      }
      var say = function (h) { return h[0] === 'tail' ? '`tail`' : q(h[0]) + ' of ' + q(h[1]); };
      return {
        spec: { slip: slip, old: old, before: b, add: x, py: py, java: jv },
        stem: [
          P('A circus keeps the acts of an evening in a doubly linked list. From `head` to `tail` they stand in this order:'), ROW(old, null, 'items'),
          P('Now the act ' + q(x) + ' goes in after ' + q(b) + '. The gecko has changed one line of `insert_after`:'),
          (function () { var c = LINES(py, 'The method, with one line that the gecko changed'); c.java = { lines: jv }; return c; })()
        ],
        parts: [
          part('`walk()` starts at `head` and follows `next`. Write the names in order. First letters will do', [printed('next')]),
          part('`walk_back()` starts at `tail` and follows `prev`', [printed('prev')]),
          part('Compare this list with the one that the right method makes: every `next` and `prev`, `head` and `tail`', [[num('references that hold something else', many2, [
            [0, 'Compare the two walks with what they should print.'], [1, many2 === 1 ? '' : 'There is more than one. Look at `next`, `prev` and `tail`, also where no walk comes by.'], [2, many2 > 2 ? 'There is one more. Look at `tail` too.' : 'Write down what `next` and `prev` of each node hold, and compare them one by one.'], [3, 'Write down what `next` and `prev` of each node hold, and compare them one by one.'], [4, 'Write down what `next` and `prev` of each node hold, and compare them one by one.']
          ].filter(function (t) { return t[1]; }))]], {
            show: [TABLE(['reference', 'holds', 'should hold'], wrong.map(function (h) { return [say(h), h[2], right.held.filter(function (g) { return g[0] === h[0] && g[1] === h[1]; })[0][2]]; }), 'What holds something else')]
          }),
          part('Mend the method: write the changed line as it should be', [[K.typedCode('the line', good, [
            [S.py[1], 'That is the line as it stands. What should it set?'], [edit[1], 'That is the line as it stands. What should it set?']
          ].concat(PY.insert_doubly.slice(1).map(function (l) { return [l.trim(), 'That line is right in the method already. Which line gives a reference the wrong node?']; }).filter(function (t) { return good.indexOf(t[0]) < 0 && /=/.test(t[0]); })), 'Python: ' + S.forms[0] + ' · Java: ' + (S.java[0] || S.forms[0] + ';'))]])
        ]
      };
    }
  });

  // ---------- question 6: a string that becomes a wreath ----------
  // 22 singly and 14 doubly linked lists that are closed with one to three new nodes, 12 rings that are cut open (3 of them at their joint),
  // and 12 times two rings that become one. Then a walk of so many steps, often more than once round
  var FLOWERS = ['rose', 'lily', 'tulip', 'daisy', 'poppy', 'iris', 'aster', 'orchid', 'violet', 'fern', 'lotus', 'peony'];
  kind('B4.1.3', {
    id: 'ring', q: 6, land: 2, form: 'Predict', tag: 'the ends of the list', keeps: 'the nodes, the counting and a walk round',
    list: mix([[['close', 1, 1], 8], [['close', 1, 2], 8], [['close', 1, 3], 6], [['close', 2, 1], 5], [['close', 2, 2], 5], [['close', 2, 3], 4], [['cut', 1, 0], 9], [['cut', 1, 1], 3], [['join', 1, 0], 12]]),
    make: function (r, item) {
      var what = item[0], ways = item[1], k = item[2], both = ways === 2, kindOf = both ? 'doubly' : 'singly';
      var n = what === 'close' ? r.int(3, 4) : what === 'cut' ? r.int(5, 6) : r.int(3, 4), m = what === 'join' ? r.int(2, 4) : 0;
      var all = r.sample(FLOWERS, n + (what === 'close' ? k : m)), old = all.slice(0, n), more = all.slice(n), blanks, count, ring, start, hop, pictures, text, why, counted, wrongs;
      var ends = ' with `head` and `tail`', first = old[0], last = old[n - 1];
      function choose(ref, name, right, says) { return pick('`' + ref + '` of ' + q(name) + ' then holds', all.concat(['None']), right, all.concat(['None']).map(function (o) { return [o, says(o)]; })); }
      if (what === 'close') {
        var fresh = more[k - 1];
        ring = all;
        text = 'A florist ties paper flowers to a string. A program keeps them in a ' + kindOf + ' linked list' + ends + '. Then ' + (k === 1 ? 'one more flower comes' : word(k) + ' more flowers come') + ' on at the end: ' + and(more.map(q)) + (k === 1 ? '' : ', in this order') + '. Last, the florist closes the string to a wreath, so the list becomes a ring.';
        blanks = both ? [choose('next', fresh, first, function (o) { return o === 'None' ? 'In a ring, does any `next` hold `None`?' : 'The string is closed. Which flower comes after the last one now?'; }),
          choose('prev', first, fresh, function (o) { return o === 'None' ? 'In a ring that is doubly linked, does any `prev` hold `None`?' : o === last ? 'That was the last flower before. Which one is the last now?' : 'The string is closed. Which flower stands before the first one now?'; })]
          : [choose('next', last, more[0], function (o) { return o === first ? 'Other flowers come on before the string is closed.' : o === 'None' ? 'So it was before. Which flower comes after it now?' : 'Which flower comes on first?'; }),
            choose('next', fresh, first, function (o) { return o === 'None' ? 'In a ring, does any `next` hold `None`?' : 'The string is closed. Which flower comes after the last one now?'; })];
        count = both ? 2 * k + 3 : k + 2;
        wrongs = both ? [[2 * k + 2, NAMES], [2 * k + 1, 'The old last flower and the first one get new neighbours too.'], [k + 2, 'Each node has a `prev` as well.'], [2 * k, 'Those are the references of the new nodes. Which others are different?'], [2 * k + 4, 'The list still starts at the same flower. Does `head` change?']]
          : [[k + 1, NAMES], [k, 'Those are the references of the new nodes. Which others are different?'], [k + 3, 'The list still starts at the same flower. Does `head` change?'], [1, 'Look at each new node, at the old last one and at the two names of the list.'], [2 * k + 3, 'A node of a singly linked list uses `next` only.']];
        pictures = [both ? two(old, 'The list before') : { p: 'list', values: old, head: true, cap: 'The list before' }];
        counted = (both ? '`next` and `prev` of ' + and(more.map(q)) + ', `next` of ' + q(last) + ', `prev` of ' + q(first) : '`next` of ' + and([last].concat(more).map(q))) + ', and `tail`';
        start = r.int(0, ring.length - 1);
      } else if (what === 'cut') {
        var at = k ? n - 1 : r.int(0, n - 2), a = old[at], b = old[(at + 1) % n];
        ring = old.slice(at + 1).concat(old.slice(0, at + 1));
        text = 'A program keeps the paper flowers of a wreath in a ring that is singly linked,' + ends + '. The florist cuts the wreath open between ' + q(a) + ' and ' + q(b) + ' and hangs it up as a string. Now ' + q(b) + ' is the first flower, and ' + q(a) + ' is the last.';
        var still = k ? b : last;
        blanks = [choose('next', a, null || 'None', function (o) { return o === b ? 'The string is cut just there.' : 'The string ends at ' + q(a) + ' now. What does the last node of an open list hold?'; }),
          choose('next', still, k ? old[1] : first, function (o) { return o === 'None' ? 'The string is cut somewhere else. Is ' + q(still) + ' at its end?' : 'The string is cut at one place only. Does this arrow change?'; })];
        count = k ? 1 : 3;
        wrongs = k ? [[3, 'Do `head` and `tail` change? Look at what they hold already.'], [2, 'Do `head` and `tail` change? Look at what they hold already.'], [0, 'The string is open now. Which arrow is gone?']]
          : [[1, NAMES], [2, NAMES], [4, 'The string is cut at one place only. How many arrows are gone?'], [0, 'The string is open now. Which arrow is gone?']];
        pictures = [{ p: 'list', values: old, ring: true, head: true, tail: true, cap: 'The wreath before' }];
        counted = k ? '`next` of ' + q(a) + ' only. `head` and `tail` hold the right flowers already' : '`next` of ' + q(a) + ', `head` and `tail`';
        start = r.int(0, 2);
      } else {
        ring = all;
        text = 'A program keeps two wreaths of paper flowers, each in a ring that is singly linked,' + ends + '. The florist makes one large wreath of them: the flowers of the second one come after the last flower of the first one. The first list keeps its `head` and holds them all. The second list is thrown away.';
        blanks = [choose('next', last, more[0], function (o) { return o === first ? 'So it was before. Which flower comes after it now?' : o === 'None' ? 'In a ring, does any `next` hold `None`?' : 'The second wreath comes here. Which flower is its first?'; }),
          choose('next', more[m - 1], first, function (o) { return o === more[0] ? 'So it was before. Is the small wreath still closed?' : o === 'None' ? 'In a ring, does any `next` hold `None`?' : 'This is the last flower of the large wreath. Which one comes after it?'; })];
        count = 3;
        wrongs = [[2, NAMES], [4, 'Does the first list start at another flower now?'], [1, 'Both wreaths are opened at their ends. How many arrows lead elsewhere now?'], [n + m, 'Most flowers keep their neighbour. Which ones do not?'], [5, 'Most flowers keep their neighbour. Which ones do not?']];
        pictures = [{ p: 'list', values: old, ring: true, head: true, tail: true, cap: 'The first wreath before' }, { p: 'list', values: more, ring: true, head: true, tail: true, cap: 'The second wreath before' }];
        counted = '`next` of ' + q(last) + ', `next` of ' + q(more[m - 1]) + ', and `tail` of the first list';
        start = r.int(0, ring.length - 1);
      }
      var size = ring.length, open = what === 'cut';
      if (open) hop = r.bool(0.3) ? size - start : r.int(2, size - start - 1);
      else do { hop = r.pick([r.int(size - 1, size + 3), r.int(2 * size, 3 * size), 10 * r.int(2, 6)]); } while (hop % size === 0);
      var lands = open ? (start + hop < size ? ring[start + hop] : 'None') : ring[(start + hop) % size];
      var after = open ? { p: 'list', values: ring, head: true, cap: 'The string afterwards' } : { p: 'list', values: ring, ring: true, double: both, head: true, tail: true, cap: 'The ring afterwards' };
      return {
        spec: { what: what, both: both, old: old, more: more, cut: open ? [a, b] : [], from: ring[start], hops: hop },
        stem: [P(text), DRAWN(pictures)],
        parts: [
          part('Two references ' + (open ? 'of the string' : 'of the ' + (what === 'join' ? 'large wreath' : 'wreath')), [blanks]),
          part('Compare ' + (what === 'join' ? 'the first list and all the nodes' : 'the list and its nodes') + ' before and after. Count every `next`, ' + (both ? '`prev`, ' : '') + '`head` and `tail`' + (what === 'close' ? '. A new node arrives with `None` in its own references.' : ''),
            [[num('references that are different', count, wrongs)]], { why: 'They are ' + counted + '.' }),
          part('A walk ' + (open ? 'along the string' : 'round the ' + (what === 'join' ? 'large wreath' : 'wreath')) + ' starts at ' + q(ring[start]) + ' and follows `next` ' + hop + ' times', [[
            pick('it then holds', all.concat(['None']), lands, all.concat(['None']).map(function (o) {
              return [o, o === 'None' ? (open ? 'How many flowers come after ' + q(ring[start]) + '? Compare that with the number of steps.' : 'In a ring, does any `next` hold `None`?')
                : o === ring[(start + hop - 1) % size] || o === ring[(start + hop + 1) % size] ? 'Count the arrows, not the flowers. The first step leaves ' + q(ring[start]) + '.'
                : open ? 'Go along the string from ' + q(ring[start]) + ', one arrow for each step.' : 'Once round takes ' + size + ' steps. Take away the full rounds, and walk the rest.'];
            }))
          ]], { why: open ? 'From ' + q(ring[start]) + ' there are ' + (size - 1 - start) + ' more flowers' + (lands === 'None' ? ', and the step after the last of them leads to `None`.' : ', so the walk does not come to the end.') : hop < size ? 'The walk does not come round: it is shorter than the ' + size + ' steps of one round.' : 'Once round takes ' + size + ' steps. ' + hop + ' steps are ' + many(Math.floor(hop / size), 'full round', 'full rounds') + ' and ' + many(hop % size, 'step', 'steps') + ' more.', show: [DRAWN(after)] })
        ]
      };
    }
  });

  // ---------- question 7: a loop over a ring, and its test ----------
  // Six loops, ten times each, with three of four tests. `here is not None` is among them in 36 questions. `here is not self.tail` and
  // `here.next is not self.head` stop at the same node. One loop starts at `tail`, and one takes two steps at a time
  var DUTY = ['boss', 'clerk', 'driver', 'lawyer', 'guard', 'typist', 'trainee', 'cleaner', 'editor', 'porter'];
  var TESTS = { none: ['here is not None', 'here != null'], tail: ['here is not self.tail', 'here != tail'], head: ['here is not self.head', 'here != head'], next: ['here.next is not self.head', 'here.next != head'] };
  var GAP = '______';
  var LOOPS = {   // the lines, and the same as steps: where the walk starts, what it prints first, and the work of one round
    plain: { py: ['here = self.head', 'while ' + GAP + ':', '    print(here.data)', '    here = here.next'], jv: ['Node here = head;', 'while (' + GAP + ') {', '    System.out.println(here.data);', '    here = here.next;', '}'], from: 0, first: false, work: 'print step' },
    step: { py: ['here = self.head', 'while ' + GAP + ':', '    here = here.next', '    print(here.data)'], jv: ['Node here = head;', 'while (' + GAP + ') {', '    here = here.next;', '    System.out.println(here.data);', '}'], from: 0, first: false, work: 'step print' },
    first: { py: ['print(self.head.data)', 'here = self.head.next', 'while ' + GAP + ':', '    print(here.data)', '    here = here.next'], jv: ['System.out.println(head.data);', 'Node here = head.next;', 'while (' + GAP + ') {', '    System.out.println(here.data);', '    here = here.next;', '}'], from: 1, first: 0, work: 'print step' },
    begin: { py: ['here = self.head', 'print(here.data)', 'while ' + GAP + ':', '    here = here.next', '    print(here.data)'], jv: ['Node here = head;', 'System.out.println(here.data);', 'while (' + GAP + ') {', '    here = here.next;', '    System.out.println(here.data);', '}'], from: 0, first: 0, work: 'step print' },
    last: { py: ['here = self.tail', 'while ' + GAP + ':', '    here = here.next', '    print(here.data)'], jv: ['Node here = tail;', 'while (' + GAP + ') {', '    here = here.next;', '    System.out.println(here.data);', '}'], from: -1, first: false, work: 'step print' },
    pairs: { py: ['here = self.head', 'print(here.data)', 'while ' + GAP + ':', '    here = here.next.next', '    print(here.data)'], jv: ['Node here = head;', 'System.out.println(here.data);', 'while (' + GAP + ') {', '    here = here.next.next;', '    System.out.println(here.data);', '}'], from: 0, first: 0, work: 'step step print' }
  };
  function loop(what, test, n) {   // the places of the names that are printed, or null if it never ends
    var L = LOOPS[what], here = (L.from + n) % n, out = L.first === false ? [] : [L.first], rounds = 0;
    function goes() { return test === 'none' ? true : test === 'tail' ? here !== n - 1 : test === 'head' ? here !== 0 : (here + 1) % n !== 0; }
    while (goes()) {
      if (++rounds > 4 * n) return null;
      L.work.split(' ').forEach(function (w) { if (w === 'step') here = (here + 1) % n; else out.push(here); });
    }
    return out;
  }
  kind('B4.1.3', {
    id: 'stop', q: 7, land: 2, form: 'Why like that?', tag: 'the test of the loop', keeps: 'one ring, and the lines of the loop',
    list: [].concat.apply([], Object.keys(LOOPS).map(function (x) { return mix([[[x, 'none tail head'], 3], [[x, 'none head next'], 3], [[x, 'tail head next'], 4]]); })),
    make: function (r, item) {
      var what = item[0], L = LOOPS[what], n = r.int(4, 6), names = r.sample(DUTY, n), tests = r.shuffle(item[1].split(' '));
      var most = Math.max.apply(null, [n + 1].concat(tests.map(function (t) { var o = loop(what, t, n); return o === null ? 0 : o.length + 1; }))), options = range(0, most + 1).map(String).concat(['no end']);
      var ends = tests.filter(function (t) { var o = loop(what, t, n); return o !== null && o.length > 1; }), lone = ends.length === 0 || r.bool(), one = r.pick(tests), lastOf = ends.length ? r.pick(ends) : null;
      var lonely = loop(what, one, 1), printed = lastOf ? loop(what, lastOf, n) : [];
      function asks(t, i) {
        var o = loop(what, t, n), right = o === null ? 'no end' : String(o.length);
        return [pick('test ' + (i + 1) + ': lines printed', options, right, options.map(function (x) {
          return [x, right === 'no end' ? (t === 'none' ? 'The loop stops when `here` is `None`. At which node of a ring does that happen?' : 'Follow `here` from node to node. Does it ever stand where the loop would stop?')
            : x === 'no end' ? 'Follow `here` from node to node. Does it come to the place where the test is false?'
            : L.first !== false && x === '0' ? 'One line prints before the loop starts.'
            : 'The test is read before each round. Where is `here` when the test is false for the first time?'];
        }))];
      }
      var marks = tests.map(asks);
      if (lone) marks.push([pick('a ring of one node, with test ' + (tests.indexOf(one) + 1) + ': lines printed', options, lonely === null ? 'no end' : String(lonely.length), options.map(function (x) {
        return [x, lonely === null ? (one === 'none' ? 'In a ring of one, `next` of the node leads to the node itself. Is `here` ever `None`?' : 'Follow `here`. Does it ever stand where the loop would stop?') : L.first !== false && x === '0' ? 'One line prints before the loop starts.' : 'In a ring of one, `head` and `tail` hold the same node, and its `next` leads to itself. Is the test true at the start?'];
      }))]);
      else marks.push([pick('the last name printed with test ' + (tests.indexOf(lastOf) + 1), names, names[printed[printed.length - 1]], names.map(function (x) { return [x, 'Write down the names in the order in which the loop prints them.']; }))]);
      return {
        spec: { py: L.py, java: L.jv, names: names, tests: tests.map(function (t) { return TESTS[t].map(q); }), lone: lone ? tests.indexOf(one) : -1, last: lone ? -1 : tests.indexOf(lastOf) },
        stem: [
          P('In an office, somebody brings a cake every Friday, and after the last person it is the turn of the first again. A program keeps the turns in a ring that is singly linked, with `head` and `tail`.'),
          DRAWN({ p: 'list', values: names, ring: true, head: true, tail: true }),
          P('This loop should print the names. Somebody tries three tests in the gap:'),
          (function () { var c = LINES(L.py, 'The loop, with a gap'); c.java = { lines: L.jv }; return c; })(),
          TABLE(['test', 'Python', 'Java'], tests.map(function (t, i) { return [String(i + 1), q(TESTS[t][0]), q(TESTS[t][1])]; }))
        ],
        parts: [
          part('What each test makes of the loop', marks.slice(0, 3), { show: [TABLE(['test', 'the names that are printed'], tests.map(function (t, i) { var o = loop(what, t, n); return [String(i + 1), o === null ? 'no end' : o.length ? row(o.map(function (j) { return names[j]; })) : 'nothing']; }))] }),
          part(lone ? 'The same lines, when one person is left' : 'The end of one of these walks', [marks[3]])
        ]
      };
    }
  });

  // ---------- question 9: from two printed walks back to the wrong reference ----------
  // `next` or `prev` of one hut skips one hut (24) or two (8), or holds None too early (16). `head` leaves out the first hut (6), `tail` the
  // last (6). No wrong reference leads back, so both walks end
  var HUTS = ['Larch', 'Moss', 'Raven', 'Eagle', 'Pine', 'Stone', 'Cloud', 'Goat', 'Wolf', 'Fern', 'Bell', 'Snow'];
  kind('B4.1.3', {
    id: 'walks', q: 9, land: 2, form: 'Gostan', tag: 'the direction', keeps: 'a doubly linked list and its two walks',
    list: mix([[['next', 1], 12], [['next', 2], 4], [['next', 0], 8], [['prev', 1], 12], [['prev', 2], 4], [['prev', 0], 8], [['head', 1], 6], [['tail', 1], 6]]),
    make: function (r, item) {
      var ref = item[0], skips = item[1], n = r.int(5, 6), names = r.sample(HUTS, n), end = ref === 'head' || ref === 'tail';
      // the hut whose reference is wrong, counted in the direction of the walk, and the one that the reference holds
      var ahead = ref === 'next' || ref === 'head', line = ahead ? names : names.slice().reverse();
      var i = end ? -1 : skips ? r.int(0, n - 2 - skips) : r.int(1, n - 2), holds = end ? 1 : skips ? i + skips + 1 : null, misses = holds === null ? n - 1 - i : holds - i - 1;
      var faulty = holds === null ? line.slice(0, i + 1) : line.slice(0, i + 1).concat(line.slice(holds)), fine = line.slice().reverse();
      var walk = ahead ? faulty : fine, back = ahead ? fine : faulty, should = line[i + 1];
      var called = end ? ref : of(ref, line[i]), options = ['head', 'tail'].concat(names.map(function (x) { return of('next', x); }), names.map(function (x) { return of('prev', x); }));
      var place = function (x) { return names.indexOf(x); }, wrong = end ? null : [ref, place(line[i]), holds === null ? null : place(line[holds])], dir = ahead ? '`walk()`' : '`walk_back()`';
      var shown = end ? q(ref) : q(ref) + ' of ' + q(line[i]);
      return {
        spec: { names: names, walk: walk, back: back },
        stem: [
          P('A hikers\u2019 app keeps the huts of a mountain trail in a doubly linked list. The boxes show the huts in the right order, without their references:'),
          DRAWN({ p: 'list', values: names, head: null, end: null, arrows: false }),
          P('One reference in the list is wrong. `walk()` starts at `head` and follows `next`. `walk_back()` starts at `tail` and follows `prev`. The app prints:'),
          TABLE(['method', 'the huts that it prints'], [['`walk()`', row(walk)], ['`walk_back()`', row(back)]])
        ],
        parts: [
          part('Find the mistake', [
            [pick('the wrong reference', options, called, options.map(function (o) {
              var mine = o === 'head' ? 'next' : o === 'tail' ? 'prev' : o.split(' ')[0], other = ahead ? 'prev' : 'next';
              return [o, mine === other ? 'Compare each walk with the boxes. Which of the two walks leaves something out?'
                : o === 'head' || o === 'tail' ? 'This name decides where ' + dir + ' starts. Does it start at the right hut?'
                : end ? 'From hut to hut this walk goes well. At which hut does it start?' : 'This walk reads `' + ref + '` of each hut that it prints. After which hut does it go wrong?'];
            }))],
            [pick('it holds now', names.concat(['None']), holds === null ? 'None' : line[holds], names.concat(['None']).map(function (o) {
              return [o, holds === null ? 'Does this walk go on after the hut with the wrong reference?' : o === 'None' ? 'Does the walk end at this place, or does it go on?' : end ? 'Which hut does this walk print first?' : 'The walk shows it. Which hut comes right after the one with the wrong reference?'];
            })), pick('it should hold', names.concat(['None']), should, names.concat(['None']).map(function (o) {
              return [o, o === 'None' ? 'Is this the end of the trail?' : end ? 'Look at the boxes. Where should this walk start?' : 'Look at the boxes. Which hut is the next one in this direction?'];
            }))]
          ], { why: dir + (end ? ' starts one hut too late, so ' + shown + ' is wrong. ' : holds === null ? ' ends too early, at ' + q(line[i]) + ', so ' + shown + ' holds `None`. ' : ' goes from ' + q(line[i]) + ' straight to ' + q(line[holds]) + ', so ' + shown + ' is wrong. ') + 'The other walk is complete.',
            show: [DRAWN(two(names, 'The list as it is' + (holds === null ? ': no `' + ref + '` arrow leaves ' + line[i] : ''), { at: [ref === 'head' ? 1 : 0, ref === 'tail' ? n - 2 : n - 1], wrong: wrong || undefined }))] }),
          part('Each walk reads one reference of every hut that it prints, `next` or `prev`. Some are never read, so these walks could not show a mistake there', [[
            num('references of the huts that no walk reads', misses, [
              [0, 'Which huts does a walk not print?'], [misses + 1, 'Count the huts that are missing in one of the walks.'],
              [misses - 1 > 0 ? misses - 1 : null, 'Count all the huts that are missing in one of the walks.'], [2 * misses, 'The other walk does print these huts. Which of their two references does it read?'], [n, 'The huts that a walk prints are fine. Which ones are missing?'], [2 * n, 'That is every reference of the huts. Which of them did a walk read?']
            ])
          ]], { why: dir + ' never stands at ' + and(line.slice(i + 1, i + 1 + misses).map(q)) + ', so it never reads `' + (ahead ? 'next' : 'prev') + '` there.' })
        ]
      };
    }
  });

  // ---------- question 11: one kind for each job ----------
  // 28 jobs, seven for each kind: the order goes round or it ends, and it goes one way or both. In 24 questions the four jobs need four
  // kinds, in 24 two of them need the same, and in 12 each of two kinds is needed twice. Every kind is right 60 times
  var JOBS = [   // the sentence, the kind, the question about its end, the question about its way
    ['The names at the end of a film roll over the screen once, from the first to the last.', 0, 'What comes after the last name?', 'Does the screen ever go back to an earlier name?'],
    ['In an oral exam the questions come one after the other. Nobody goes back to an earlier one, and after the last one the exam is over.', 0, 'What comes after the last question?', 'Does anybody go back to an earlier question?'],
    ['A machine builds a cake from a list of {n} layers, from the lowest to the highest. Then the cake is ready.', 0, 'What comes after the highest layer?', 'Does the machine ever go back to a lower layer?'],
    ['A loudspeaker reads out the winners of a race once, from place {n} up to place 1.', 0, 'What comes after place 1?', 'Does the loudspeaker go back to an earlier name?'],
    ['Before a race a program reads out the swimmers once, from lane 1 to lane {n}.', 0, 'What comes after the last lane?', 'Does the program go back to an earlier lane?'],
    ['A machine embroiders a name on a towel, letter after letter, and stops after the last one.', 0, 'What comes after the last letter?', 'Does the machine ever go back to an earlier letter?'],
    ['A till prints a receipt line by line, from the name of the shop down to the total.', 0, 'What comes after the line with the total?', 'Does the till go back to an earlier line?'],
    ['The steps for building a wardrobe stand on a screen, one at a time, with a button for the next step and one for the step before. Nothing comes before step 1 or after step {n}.', 1, 'What comes after the last step?', 'What is the second button for?'],
    ['An interpreter listens to a recorded speech. One button goes on by a sentence, and the other goes back by a sentence, from the first sentence to the last.', 1, 'What comes after the last sentence?', 'What is the second button for?'],
    ['A library shows old newspapers on a screen. From each day the reader can go to the next day or to the day before, between the first paper and the last.', 1, 'What comes after the last paper?', 'Which two days can the reader go to?'],
    ['An actor learns a part from a screen and goes from line to line, on or back, between the first line and the last.', 1, 'What comes after the last line?', 'Which ways can the actor go?'],
    ['A poster on a screen shows the ages of the earth, from the oldest to the youngest. A visitor can go on by one age or back by one, and has to stop at both ends.', 1, 'What comes after the youngest age?', 'Which ways can the visitor go?'],
    ['A pianist reads the lines of a piece from a screen. One pedal goes on by a line, and the other goes back by a line. The piece has a first line and a last.', 1, 'What comes after the last line?', 'What is the second pedal for?'],
    ['A doctor looks at a scan slice by slice, up or down, from the lowest slice to the highest.', 1, 'What comes after the highest slice?', 'Which ways does the doctor go?'],
    ['{N} players sit round a table. The turn always passes to the player on the left, game after game.', 2, 'Whose turn is it after the last player?', 'Does the turn ever go back to the player on the right?'],
    ['A screen in a taxi shows {n} adverts, always in the same order. After the last one it starts again with the first.', 2, 'What comes after the last advert?', 'Does the screen ever go back to the advert before?'],
    ['{N} friends share a car. Each has it for a week, then the next one on the list, and after the last friend it is the first one\u2019s turn again.', 2, 'Who has the car after the last friend?', 'Does the car ever go back to the friend before?'],
    ['A factory works day and night in three shifts: early, late, night, and then early again.', 2, 'Which shift comes after the night shift?', 'Does the factory ever go back from the late shift to the early one?'],
    ['A carpet loom takes the {n} colours of its list in order. After the last one it starts again with the first, until the carpet is long enough.', 2, 'What comes after the last colour?', 'Does the loom ever go back to the colour before?'],
    ['{N} dancers stand in a circle, and a guest dances with each of them in turn, always on to the next one on the right, until the music ends.', 2, 'Who comes after the last dancer of the circle?', 'Does the guest ever go back to the dancer before?'],
    ['{N} figures live in a town clock. Every hour one of them comes out, in a fixed order, and after the last one the first comes out again.', 2, 'Which figure comes after the last one?', 'Does the clock ever go back to the figure before?'],
    ['A car radio has a button for the next channel and one for the channel before. From the last channel the first button leads to channel 1, and from channel 1 the second button leads to the last.', 3, 'What comes after the last channel?', 'What is the second button for?'],
    ['A round glass case holds {n} cakes. It turns to the left or to the right by one cake, as often as you like.', 3, 'What comes after the last cake?', 'Which ways does the case turn?'],
    ['A lamp has two buttons for its {n} colours. One goes on by a colour, and the other goes back by a colour. There is no first colour and no last.', 3, 'Does the row of colours end anywhere?', 'What is the second button for?'],
    ['{N} players sit round a table, and the turn goes from one to the next. One card of the game turns the direction round.', 3, 'Whose turn is it after the last player?', 'What does the special card change?'],
    ['The hour of an alarm clock is set with two buttons, one hour on or one hour back. After 23 comes 0, and one hour back from 0 is 23.', 3, 'What comes after 23?', 'What is the second button for?'],
    ['A microscope has {n} lenses on a wheel. The wheel turns both ways by one lens, and all the way round.', 3, 'What comes after the last lens?', 'Which ways does the wheel turn?'],
    ['A compass on a screen shows one of {n} directions. A tap on the left or on the right goes on by one direction, all the way round.', 3, 'Do the directions of a compass end anywhere?', 'What do the two sides of the screen do?']
  ];
  var WHY = ['one way, with an end.', 'both ways, with an end on each side.', 'round and round, one way only.', 'round and round, both ways.'];
  var FOURS = (function () {   // the kinds of the four jobs, and then the jobs: each of the 28 comes eight or nine times
    var out = [], all = [0, 1, 2, 3], used = [0, 0, 0, 0];
    range(0, 24).forEach(function () { out.push(all); });
    all.forEach(function (d) { all.forEach(function (m) { if (d !== m) range(0, 2).forEach(function () { out.push(all.filter(function (x) { return x !== m; }).concat([d])); }); }); });
    all.forEach(function (x) { all.forEach(function (y) { if (x < y) range(0, 2).forEach(function () { out.push([x, x, y, y]); }); }); });
    return out.map(function (four) { return four.map(function (k) { return 7 * k + used[k]++ % 7; }); });
  })();
  kind('B4.1.3', {
    id: 'jobs', q: 11, land: 3, form: 'Compare', tag: 'the job', keeps: 'the four kinds of list', list: FOURS,
    make: function (r, four) {
      var jobs = r.shuffle(four).map(function (i) {
        var j = JOBS[i], figures = /place 1|lane 1|step 1/.test(j[0]), n = /compass/.test(j[0]) ? r.pick([4, 8]) : figures ? r.int(6, 9) : r.int(4, 8), w = word(n);
        return { say: j[0].replace('{n}', figures ? n : w).replace('{N}', w.charAt(0).toUpperCase() + w.slice(1)), k: j[1], end: j[2], way: j[3] };
      });
      return {
        spec: { jobs: jobs.map(function (j) { return j.say; }) },
        stem: [P('Each job needs a list. Pick the one that has all the references the job needs, and no others. Every list keeps `head` and `tail`.')],
        parts: jobs.map(function (j) {
          return part(j.say, [[pick('the list', KINDS, KINDS[j.k], KINDS.map(function (o, i) {
            return [o, ((i > 1) !== (j.k > 1) ? j.end : '') + ((i > 1) !== (j.k > 1) && i % 2 !== j.k % 2 ? ' ' : '') + (i % 2 !== j.k % 2 ? j.way : '')];
          }))]], { why: 'The order goes ' + WHY[j.k] });
        })
      };
    }
  });

  // ---------- question 13: the two ends of a list, event by event ----------
  // [blades at the start, the events (A: one comes in at the end, T: one is taken from the front), the events that are asked, how often]
  var RUNS = [
    [0, 'AATTA', [3, 5], 4], [0, 'ATAAT', [2, 5], 4], [0, 'ATATAA', [3, 4], 3], [1, 'TAATA', [1, 4], 4], [1, 'ATTAA', [3, 5], 4], [1, 'AATTTA', [4, 6], 3], [2, 'TTAAT', [2, 4], 4], [2, 'TATTAA', [4, 6], 3], [2, 'ATTTA', [3, 4], 4],
    [0, 'AAATT', [2, 5], 4], [0, 'AATAT', [3, 5], 4], [1, 'AATTA', [2, 4], 4], [1, 'ATAAT', [2, 5], 3], [2, 'ATTAA', [3, 5], 4], [2, 'TATAT', [3, 5], 4], [2, 'TAATAT', [3, 6], 4]
  ];
  var BLADES = ['axe', 'saw', 'knife', 'chisel', 'sickle', 'shears', 'cleaver', 'scythe', 'razor', 'plane', 'hatchet', 'scissors'];
  kind('B4.1.3', {
    id: 'events', q: 13, land: 3, form: 'Trace', tag: 'the event', keeps: 'one list with `head` and `tail`',
    list: mix(RUNS.map(function (x) { return [x, x[3]]; })),
    make: function (r, run) {
      var names = r.sample(BLADES, run[0] + run[1].replace(/T/g, '').length), old = names.slice(0, run[0]), next = run[0], line = old.slice(), calls = [], java = [], states = [], took = [];
      function ends() { return [line.length ? line[0] : 'None', line.length ? line[line.length - 1] : 'None']; }
      var was = ends(), moves = [0, 0];
      run[1].split('').forEach(function (e) {
        var out = '';
        if (e === 'A') { var x = names[next++]; line = line.concat([x]); calls.push('add_end("' + x + '")'); java.push('addEnd("' + x + '");'); } else { out = line[0]; line = line.slice(1); calls.push('take_front()'); java.push('takeFront();'); }
        var now = ends();
        [0, 1].forEach(function (i) { if (now[i] !== was[i]) moves[i] += 1; });
        states.push(now); took.push(out); was = now;
      });
      var holds = names.concat(['None']), n = calls.length;
      function after(e) {
        var now = states[e - 1], gone = took.slice(0, e).filter(String), empty = now[0] === 'None', one = now[0] === now[1];
        return [0, 1].map(function (i) {
          return pick('after event ' + e + ', `' + (i ? 'tail' : 'head') + '` holds', holds, now[i], holds.map(function (o) {
            return [o, empty ? 'How many blades are left in the list? Read the `if` of `take_front`.' : o === 'None' ? 'At least one blade is in the list. Which one is ' + (i ? 'last' : 'first') + '?'
              : gone.indexOf(o) >= 0 ? 'That blade is out of the list by then.' : o === now[1 - i] && !one ? 'Which end of the list does `' + (i ? 'tail' : 'head') + '` hold?' : calls.slice(0, e).join().indexOf('"' + o + '"') < 0 && old.indexOf(o) < 0 ? 'That blade comes later.' : 'Write the list down after each event. Which blade is ' + (i ? 'last' : 'first') + '?'];
          }));
        });
      }
      var first = old.length ? 'At first ' + (old.length === 1 ? 'only ' + q(old[0]) + ' is' : q(old[0]) + ' and ' + q(old[1]) + ' are') + ' in the list' + (old.length === 1 ? '.' : ', with ' + q(old[0]) + ' at the front.') : 'At first the list is empty.';
      return {
        spec: { old: old, calls: calls, java: java, asks: run[2] },
        stem: [
          P('A knife grinder sharpens blades in the order in which they come. A program keeps them in a singly linked list with `head` and `tail`. ' + first),
          CODE('shop_add', { cap: 'A blade comes in' }), CODE('take_front', { cap: 'The next blade is taken out' }),
          TABLE(['event', 'call', 'in Java'], calls.map(function (c, i) { return [String(i + 1), '`' + c + '`', '`' + java[i] + '`']; }))
        ],
        parts: [
          part('What the two names of the list hold', run[2].map(after)),
          part('All ' + word(n) + ' events together', [[
            num('events that change `head`', moves[0], [[run[1].replace(/A/g, '').length, 'Look at the empty list too. What does `head` hold before and after a blade comes in there?'], [n, 'Which line of `add_end` sets `head`, and when does it run?'], [moves[0] + 1, 'Write down what `head` holds after each event, and compare.'], [moves[0] - 1, 'Write down what `head` holds after each event, and compare.']]),
            num('events that change `tail`', moves[1], [[run[1].replace(/T/g, '').length, 'Look at the last blade too. What does `tail` hold before and after it is taken out?'], [n, 'Which line of `take_front` sets `tail`, and when does it run?'], [moves[1] + 1, 'Write down what `tail` holds after each event, and compare.'], [moves[1] - 1, 'Write down what `tail` holds after each event, and compare.']])
          ]], { why: 'A blade that comes in always changes `tail`, and `head` only when the list was empty. A blade that is taken out always changes `head`, and `tail` only when it was the last one.',
            show: [TABLE(['event', 'call', '`head`', '`tail`'], [['start', 'none', old[0] || 'None', old[old.length - 1] || 'None']].concat(calls.map(function (c, i) { return [String(i + 1), '`' + c + '`', states[i][0], states[i][1]]; })), 'What the two names hold after each event')] })
        ]
      };
    }
  });
});
