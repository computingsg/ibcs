// The printed code of Blk 5, Level 4, written again for the browser. The marking pages use it for "a row of
// your own", the fresh questions use it for their answers, and the labs walk through its steps.
// tools/check-site.js runs every function here against the printed Python, on rows and numbers of its own.
// Two units without code are here too: the steps that B1.1.2 prints in words for loading a trolley, and the walk with a
// caller of A1.3.6. They are checked against code/moving_model.py and code/blind_walk.py, the models that
// made the numbers of those units' pages.
// The search tree of B4.1.4 is here for an order of the learner's own. It is checked against code/tree_model.py.
(function (root) {
  'use strict';
  function words(n, one, many) { return n + ' ' + (n === 1 ? one : many); }

  // ---------- B2.4.1: counting steps ----------
  function countDish(dishes, name) { // count_dish: one comparison for each dish
    var count = 0, looks = 0;
    for (var i = 0; i < dishes.length; i++) { looks++; if (dishes[i] === name) count = count + 1; }
    return { value: count, looks: looks };
  }
  function hasRepeat(dishes) { // has_repeat: it stops at the first pair that is the same
    var n = dishes.length, looks = 0;
    for (var i = 0; i < n; i++) {
      for (var j = i + 1; j < n; j++) { looks++; if (dishes[i] === dishes[j]) return { value: true, looks: looks, i: i, j: j }; }
    }
    return { value: false, looks: looks };
  }
  function loop(n, op, k) { // i = 1, and while i < n the loop adds k to i or multiplies i by k: the turns
    var i = 1, count = 0;
    while (i < n) { i = op === '*' ? i * k : i + k; count++; }
    return count;
  }
  function turns(n, twice) { return loop(n, twice ? '*' : '+', twice ? 2 : 1); } // the two loops of question 1

  // ---------- B2.4.2: the two searches ----------
  function linear(items, target) {
    var reads = [];
    for (var i = 0; i < items.length; i++) { reads.push(i); if (items[i] === target) return { index: i, reads: reads }; }
    return { index: -1, reads: reads };
  }
  // strict: the sabotaged loop of question 3, "while low < high". down: line 8 changed for doors that go down, "items[mid] > target"
  function binary(items, target, strict, down) {
    var low = 0, high = items.length - 1, reads = [], steps = [], mid;
    while (strict ? low < high : low <= high) {
      mid = Math.floor((low + high) / 2);
      reads.push(mid);
      if (items[mid] === target) { steps.push({ low: low, high: high, mid: mid, act: 'found' }); return { index: mid, reads: reads, steps: steps, low: low, high: high }; }
      if (down ? items[mid] > target : items[mid] < target) { steps.push({ low: low, high: high, mid: mid, act: 'right' }); low = mid + 1; }
      else { steps.push({ low: low, high: high, mid: mid, act: 'left' }); high = mid - 1; }
    }
    return { index: -1, reads: reads, steps: steps, low: low, high: high };
  }

  // ---------- B2.4.3: the sorts ----------
  // events: every look in order. For bubble sort a look compares places i and j = i + 1, and "yes" means swap.
  // For selection sort a look compares place i with the smallest so far at j, and "yes" means a new smallest;
  // an event of kind "end" closes the pass, and its "yes" means that places i and j swap.
  function bubble(row, passes) { // passes: stop after that many walks
    var a = row.slice(), n = a.length, swaps = 0, looks = 0, t, events = [], rows = [];
    var last = passes == null ? n - 1 : Math.min(passes, n - 1);
    for (var p = 0; p < last; p++) {
      for (var i = 0; i < n - 1 - p; i++) {
        looks++;
        var yes = a[i] > a[i + 1];
        events.push({ t: 'look', pass: p + 1, i: i, j: i + 1, yes: yes });
        if (yes) { t = a[i]; a[i] = a[i + 1]; a[i + 1] = t; swaps++; }
      }
      rows.push(a.slice());
    }
    return { row: a, swaps: swaps, looks: looks, events: events, rows: rows };
  }
  function selection(row, passes) {
    var a = row.slice(), n = a.length, swaps = 0, looks = 0, t, events = [], rows = [];
    var last = passes == null ? n - 1 : Math.min(passes, n - 1);
    for (var i = 0; i < last; i++) {
      var small = i;
      for (var j = i + 1; j < n; j++) {
        looks++;
        var yes = a[j] < a[small];
        events.push({ t: 'look', pass: i + 1, i: j, j: small, yes: yes });
        if (yes) small = j;
      }
      events.push({ t: 'end', pass: i + 1, i: i, j: small, yes: small !== i });
      if (small !== i) { t = a[i]; a[i] = a[small]; a[small] = t; swaps++; }
      rows.push(a.slice());
    }
    return { row: a, swaps: swaps, looks: looks, events: events, rows: rows };
  }
  function bubbleStop(row) { // bubble_sort_stop: it returns after a pass with no swap
    var a = row.slice(), n = a.length, swaps = 0, looks = 0, passes = 0, t;
    for (var p = 0; p < n - 1; p++) {
      var swapped = false;
      passes++;
      for (var i = 0; i < n - 1 - p; i++) {
        looks++;
        if (a[i] > a[i + 1]) { t = a[i]; a[i] = a[i + 1]; a[i + 1] = t; swaps++; swapped = true; }
      }
      if (!swapped) break;
    }
    return { row: a, swaps: swaps, looks: looks, passes: passes };
  }
  function inOrder(a) {
    for (var i = 1; i < a.length; i++) if (a[i - 1] > a[i]) return false;
    return true;
  }

  // ---------- B2.4.4: functions that call themselves ----------
  // Each returns the lines printed. A line knows which call printed it and the pile of calls at that moment.
  function sandwich(n, first, middle, last) { // the shape of lunch and wash: a line, the call, a line
    var lines = [], calls = 0, pile = [], tallest = 0;
    (function go(k) {
      calls++;
      pile.push(k);
      if (pile.length > tallest) tallest = pile.length;
      if (k === 0) { lines.push({ text: middle, by: k, pile: pile.slice() }); pile.pop(); return; }
      lines.push({ text: first + ' ' + k, by: k, pile: pile.slice() });
      go(k - 1);
      lines.push({ text: last + ' ' + k, by: k, pile: pile.slice() });
      pile.pop();
    })(n);
    return { lines: lines, calls: calls, pile: tallest };
  }
  function lunch(n) { return sandwich(n, 'take off tier', 'makan!', 'put back tier'); }
  function wash(n) { return sandwich(n, 'wash floor', 'water off', 'take sign'); }
  function off(n) { var out = []; (function go(k) { if (k === 0) return; out.push('off ' + k); go(k - 1); })(n); return out; }
  function back(n) { var out = []; (function go(k) { if (k === 0) return; go(k - 1); out.push('back ' + k); })(n); return out; }
  function echo(word) {
    var out = [], calls = 0;
    (function go(w) { calls++; if (w === '') return; out.push(w); go(w.slice(1)); })(word);
    return { lines: out, calls: calls };
  }

  // ---------- B2.4.5: recursion that returns a value ----------
  function more(empties, need) { // need: the second input of question 6. The printed code has 10
    var d = need || 10, calls = [];
    function go(e) {
      calls.push(e);
      if (e < d) return 0;
      var cans = Math.floor(e / d);
      return cans + go(cans + e % d);
    }
    var value = go(empties);
    return { value: value, calls: calls };
  }
  function side(a, b) {
    var calls = [];
    function go(x, y) { calls.push([x, y]); return y === 0 ? x : go(y, x % y); }
    var value = go(a, b);
    return { value: value, calls: calls };
  }
  function plates(dishes, take) {
    var calls = 0;
    function go(d, t) { calls++; if (t === 0 || t === d) return 1; return go(d - 1, t - 1) + go(d - 1, t); }
    var value = go(dishes, take);
    return { value: value, calls: calls };
  }

  // ---------- B1.1.2: the steps for loading the trolley, printed in words in question 5 ----------
  var TROLLEY = { plate: 120, boxes: [30, 50, 40, 60, 20, 70, 30, 40] }; // the plate, and the row of boxes at the lobby, in kg
  function asTheyCome(row, plate) { // a box goes on if the load stays within the plate. Otherwise the trip is sent up, and a new trip starts with this box
    var trips = [], trip = [], load = 0;
    for (var i = 0; i < row.length; i++) {
      if (load + row[i] <= plate) { trip.push(row[i]); load += row[i]; } else { trips.push(trip); trip = [row[i]]; load = row[i]; }
    }
    if (row.length) trips.push(trip);
    return trips;
  }

  // ---------- A1.3.6: a caller whose rule is a small table, question 6 ----------
  // calls[k - 1]: how many lanes the caller calls when the player is k lanes off lane 5. The lanes after each whistle
  function byTable(calls, start, whistles) {
    var lane = start, out = [], off;
    while (out.length < whistles) { off = lane - 5; if (off) lane += (off > 0 ? -1 : 1) * calls[Math.abs(off) - 1]; out.push(lane); }
    return out;
  }

  // ---------- B4.1.4: a search tree that grows, question 9 ----------
  var RACK = [20, 35, 46, 52, 64, 77, 90]; // the seven strips of the tidy rack
  // Door 3 of A4.3.1: how often somebody wakes up at five temperatures. The slope of the computer's line through points is
  // checked against code/straight_line.py.
  var AWAKE = { degrees: [18, 21, 24, 27, 30], times: [6, 3, 2, 3, 6] };
  function slope(xs, ys) {
    var mx = xs.reduce(function (a, b) { return a + b; }, 0) / xs.length, up = 0, down = 0;
    xs.forEach(function (x, i) { up += (x - mx) * ys[i]; down += (x - mx) * (x - mx); });
    return up / down;
  }
  function treeHeight(row) { // each key goes in as the printed insert puts it in: the links on the longest way down, and -1 for no key
    var root = null, most = -1;
    row.forEach(function (key) {
      var parent = null, here = root, links = 0, node = { key: key, left: null, right: null };
      while (here) { parent = here; here = key < here.key ? here.left : here.right; links++; }
      if (!parent) root = node; else if (key < parent.key) parent.left = node; else parent.right = node;
      most = Math.max(most, links);
    });
    return most;
  }

  var SIMS = {
    // for "a row of your own" on the marking pages
    swaps: function (row) { // the swaps that each sort makes on the row
      var b = bubble(row).swaps, s = selection(row).swaps;
      return { bubble: b, selection: s, bubbleSays: words(b, 'swap', 'swaps'), selectionSays: words(s, 'swap', 'swaps') };
    },
    short: function (row) { // bubble sort with one pass too few
      var out = bubble(row, row.length - 2).row, ok = inOrder(out);
      return { wrong: !ok, out: out.join(', '), says: ok ? 'in order' : 'not in order' };
    }
  };
  SIMS.chain = function (row) { // for "a first call of your own": what the calls of more(x) send back on the way up
    var x = row[0];
    if (!isFinite(x) || x < 0 || x > 1e9 || Math.floor(x) !== x) return { x: String(x), says: 'nothing, because that is not a whole number of empties' };
    var calls = more(x).calls, back = [0], i;
    for (i = calls.length - 2; i >= 0; i--) back.push(Math.floor(calls[i] / 10) + back[back.length - 1]);
    return { x: String(x), says: back.join(', ') };
  };
  SIMS.trolley = function (row) { // for "a loading of your own": the eight boxes of the row, in the order in which they go up
    var up = function (a, b) { return a - b; }, want = TROLLEY.boxes.slice().sort(up), got = row.slice().sort(up);
    if (got.length !== want.length || got.some(function (x, i) { return x !== want[i]; })) {
      return { same: false, trips: 0, says: 'These are not the eight boxes of the row: ' + TROLLEY.boxes.slice(0, -1).join(', ') + ' and ' + TROLLEY.boxes[TROLLEY.boxes.length - 1] + ', each of them once' };
    }
    var trips = asTheyCome(row, TROLLEY.plate);
    return { same: true, trips: trips.length, says: 'Loaded by the steps of question 5, your order goes up as ' + trips.map(function (t) { return t.join(' + '); }).join(', then ') + ': ' + words(trips.length, 'trip', 'trips') };
  };
  SIMS.callTable = function (row) { // for "a rule of your own": the lanes to call when the player is 1, 2, 3 and 4 lanes off
    var k, way;
    if (row.some(function (x) { return x !== 1 && x !== 2 && x !== 3; })) return { home: false, says: 'A call is for one, two or three lanes' };
    for (k = 1; k <= 4; k++) { // the two sides are alike, so the lanes 6 to 9 stand for all
      way = byTable(row, 5 + k, 2);
      if (way[1] !== 5) return { home: false, says: 'With your table, a player in lane ' + (5 + k) + ' goes to lane ' + way[0] + ' and then to lane ' + way[1] };
    }
    return { home: true, says: 'With your table, the player is in lane 5 after two whistles, from every lane' };
  };
  SIMS.rack = function (row) { // for "an order of your own": the seven strips go into an empty tree in this order
    var got = row.slice().sort(function (a, b) { return a - b; });
    if (got.join() !== RACK.join()) return { same: false, height: -1, says: 'These are not the seven strips of the rack: ' + RACK.slice(0, -1).join(', ') + ' and ' + RACK[RACK.length - 1] + ', each of them once' };
    var h = treeHeight(row);
    return { same: true, height: h, says: 'In your order the tree gets a height of ' + h };
  };
  SIMS.joined = function (row) { // for "two pairs of your own" in A4.2.3: the one number that each pair is joined to, its middle
    var first = (row[0] + row[1]) / 2, second = (row[2] + row[3]) / 2, two = row[0] !== row[2] || row[1] !== row[3];
    return { first: first, second: second, two: two, says: two ? 'Your first pair is joined to ' + first + ', and your second one to ' + second : 'This is one pair, written twice' };
  };
  SIMS.level = function (row) { // for "five other numbers" at door 3 of A4.3.1: the computer's line through them has to be level
    var m = slope(AWAKE.degrees, row), alike = row.every(function (x) { return x === row[0]; }), printed = row.join() === AWAKE.times.join();
    if (Math.abs(m) < 1e-9) m = 0;
    return { level: m === 0, other: !alike && !printed, says: alike ? 'All five numbers are the same' : printed ? 'These are the five numbers of the door' : 'On your five numbers the computer’s line has slope ' + String(Number(m.toPrecision(2))).replace('-', '\u2212') };
  };
  SIMS.walk = { byTable: byTable };
  SIMS.trees = { height: treeHeight, rack: RACK };
  SIMS.line = { slope: slope, awake: AWAKE };
  SIMS.steps = { asTheyCome: asTheyCome, trolley: TROLLEY };
  SIMS.sorts = { bubble: bubble, selection: selection, bubbleStop: bubbleStop, inOrder: inOrder };
  SIMS.count = { countDish: countDish, hasRepeat: hasRepeat, turns: turns, loop: loop };
  SIMS.search = { linear: linear, binary: binary };
  SIMS.calls = { lunch: lunch, wash: wash, off: off, back: back, echo: echo, more: more, side: side, plates: plates };
  if (typeof module !== 'undefined' && module.exports) module.exports = SIMS; else root.SSBD_SIMS = SIMS;
})(typeof window !== 'undefined' ? window : this);
